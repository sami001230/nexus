#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# NexusLink Unified Auto-Updating Server, Caddy & Zero-Trust Installer
# Repository : https://github.com/sami001230/nexus
# Features   : Always fetches latest GitHub release, auto-installs & configures
#              Caddy + BBR + Firewall + optional Cloudflare Zero Trust, and only
#              prompts for security-sensitive credentials.
# ==============================================================================

GITHUB_REPO="sami001230/nexus"
BIN_DST="/usr/local/bin/nexuslink-server"
CONFIG_DIR="/etc/nexuslink"
CONFIG_FILE="${CONFIG_DIR}/config.json"
CERT_DIR="${CONFIG_DIR}/certs"
DECOY_DIR="/var/www/nexus-decoy"
SERVICE_FILE="/etc/systemd/system/nexuslink.service"

PANEL_PORT=""
PANEL_PATH=""
ADMIN_USER=""
ADMIN_PASS=""
DOMAIN=""
CF_TOKEN=""
NON_INTERACTIVE=false

usage() {
  cat <<'EOF'
Usage: install.sh [OPTIONS]
  --panel-port <port>       Web Panel listen port (default: auto-detected free port e.g. 8443)
  --panel-path <path>       Secret Web Panel base path (default: auto-generated /nx-xxxxxxxx)
  --admin-user <username>   Admin username (default: admin)
  --admin-pass <password>   Admin password (auto-generated if omitted)
  --domain <domain>         Optional domain for automatic Caddy HTTPS + decoy site on :443
  --cf-token <token>        Optional Cloudflare Zero Trust Tunnel token (auto-installs cloudflared)
  --non-interactive         Run unattended with secure auto-generated defaults
  -h, --help                Show this help message
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --panel-port) PANEL_PORT="$2"; shift 2 ;;
    --panel-path) PANEL_PATH="$2"; shift 2 ;;
    --admin-user) ADMIN_USER="$2"; shift 2 ;;
    --admin-pass) ADMIN_PASS="$2"; shift 2 ;;
    --domain) DOMAIN="$2"; shift 2 ;;
    --cf-token) CF_TOKEN="$2"; shift 2 ;;
    --non-interactive) NON_INTERACTIVE=true; shift ;;
    -h|--help) usage; exit 0 ;;
    *) echo "Unknown option: $1" >&2; usage; exit 1 ;;
  esac
done

if [[ "${EUID:-$(id -u)}" -ne 0 ]]; then
  echo "Error: Please run install.sh as root (e.g. sudo bash install.sh)." >&2
  exit 1
fi

log_info() { echo -e "\033[1;36m[NexusLink]\033[0m $*"; }
log_ok()   { echo -e "\033[1;32m[   OK    ]\033[0m $*"; }
log_warn() { echo -e "\033[1;33m[  WARN   ]\033[0m $*"; }

is_port_in_use() {
  local p="$1"
  if command -v ss >/dev/null 2>&1; then
    ss -tuln 2>/dev/null | grep -qE "[:.]${p}[[:space:]]" && return 0
  elif command -v lsof >/dev/null 2>&1; then
    lsof -i ":${p}" >/dev/null 2>&1 && return 0
  fi
  return 1
}

suggest_free_port() {
  local candidates=(8443 2053 2083 2087 2096 9443)
  for p in "${candidates[@]}"; do
    if ! is_port_in_use "$p"; then
      echo "$p"
      return
    fi
  done
  echo $(( (RANDOM % 20000) + 20000 ))
}

generate_secret() {
  local len="${1:-16}"
  if command -v openssl >/dev/null 2>&1; then
    openssl rand -base64 24 | tr -dc 'A-Za-z0-9' | head -c "$len"
  else
    tr -dc 'A-Za-z0-9' </dev/urandom | head -c "$len"
  fi
}

detect_arch() {
  case "$(uname -m)" in
    x86_64|amd64) echo "amd64" ;;
    aarch64|arm64) echo "arm64" ;;
    *) echo "amd64" ;;
  esac
}

detect_public_ip() {
  local ip=""
  ip=$(curl -fsS --max-time 4 https://api.ipify.org 2>/dev/null || curl -fsS --max-time 4 https://ifconfig.me 2>/dev/null || true)
  if [[ -z "$ip" ]]; then
    ip=$(hostname -I 2>/dev/null | awk '{print $1}' || echo "127.0.0.1")
  fi
  echo "$ip"
}

open_firewall_port() {
  local port="$1"
  local proto="${2:-tcp}"
  if command -v ufw >/dev/null 2>&1 && ufw status 2>/dev/null | grep -q "Status: active"; then
    ufw allow "${port}/${proto}" >/dev/null 2>&1 || true
  fi
  if command -v firewall-cmd >/dev/null 2>&1 && systemctl is-active --quiet firewalld 2>/dev/null; then
    firewall-cmd --permanent --add-port="${port}/${proto}" >/dev/null 2>&1 || true
    firewall-cmd --reload >/dev/null 2>&1 || true
  fi
  if command -v iptables >/dev/null 2>&1; then
    if ! iptables -C INPUT -p "${proto}" --dport "${port}" -j ACCEPT >/dev/null 2>&1; then
      iptables -I INPUT -p "${proto}" --dport "${port}" -j ACCEPT >/dev/null 2>&1 || true
    fi
  fi
}

# 1. Install base dependencies automatically (silent, idempotent)
install_base_deps() {
  log_info "Ensuring base packages (curl, openssl, ca-certificates, tar)..."
  if command -v apt-get >/dev/null 2>&1; then
    export DEBIAN_FRONTEND=noninteractive
    apt-get update -qq >/dev/null 2>&1 || true
    apt-get install -y -qq curl openssl ca-certificates tar git >/dev/null 2>&1 || true
  elif command -v dnf >/dev/null 2>&1; then
    dnf install -y -q curl openssl ca-certificates tar git >/dev/null 2>&1 || true
  elif command -v yum >/dev/null 2>&1; then
    yum install -y -q curl openssl ca-certificates tar git >/dev/null 2>&1 || true
  fi
}

# 2. Apply BBR & Low-Latency Gaming/VPN Kernel Tuning automatically
apply_sysctl_tuning() {
  cat > /etc/sysctl.d/99-nexuslink.conf <<'EOF'
net.core.default_qdisc=fq
net.ipv4.tcp_congestion_control=bbr
net.ipv4.tcp_fastopen=3
net.core.rmem_max=16777216
net.core.wmem_max=16777216
net.ipv4.tcp_mtu_probing=1
EOF
  sysctl --system >/dev/null 2>&1 || true
}

# 3. Always check & install the latest NexusLink server binary from GitHub
install_or_update_binary() {
  local arch
  arch="$(detect_arch)"
  local asset_name="nexuslink-server-linux-${arch}"
  local tmp_bin="/tmp/nexuslink-server.new.$$"
  local latest_tag=""

  log_info "Checking latest release on github.com/${GITHUB_REPO} (${arch})..."
  local api_json=""
  api_json=$(curl -fsSL --max-time 10 "https://api.github.com/repos/${GITHUB_REPO}/releases/latest" 2>/dev/null || true)
  if [[ -n "$api_json" ]]; then
    latest_tag=$(echo "$api_json" | grep -m1 '"tag_name"' | sed -E 's/.*"tag_name":[[:space:]]*"([^"]+)".*/\1/' || true)
  fi

  local base_dl=""
  if [[ -n "$latest_tag" ]]; then
    log_info "Latest GitHub release detected: ${latest_tag}"
    base_dl="https://github.com/${GITHUB_REPO}/releases/download/${latest_tag}"
  else
    base_dl="https://github.com/${GITHUB_REPO}/releases/latest/download"
  fi

  # Try gzipped release asset first (.gz), then raw binary
  if curl -fSL --max-time 60 -o "${tmp_bin}.gz" "${base_dl}/${asset_name}.gz" 2>/dev/null && [[ -s "${tmp_bin}.gz" ]]; then
    if gzip -dc "${tmp_bin}.gz" > "$tmp_bin" 2>/dev/null && [[ -s "$tmp_bin" ]] && head -c 4 "$tmp_bin" | grep -q $'\x7fELF'; then
      rm -f "${tmp_bin}.gz"
      install -m 755 "$tmp_bin" "$BIN_DST"
      rm -f "$tmp_bin"
      log_ok "Installed latest ${asset_name}.gz (${latest_tag:-latest}) from GitHub Releases."
      return 0
    fi
    rm -f "${tmp_bin}.gz" "$tmp_bin"
  fi

  if curl -fSL --max-time 60 -o "$tmp_bin" "${base_dl}/${asset_name}" 2>/dev/null && [[ -s "$tmp_bin" ]] && head -c 4 "$tmp_bin" | grep -q $'\x7fELF'; then
    install -m 755 "$tmp_bin" "$BIN_DST"
    rm -f "$tmp_bin"
    log_ok "Installed latest ${asset_name} (${latest_tag:-latest}) from GitHub Releases."
    return 0
  fi
  rm -f "$tmp_bin"

  # Fallback 1: Local prebuilt binary next to install.sh (use install -m 755 to unlink running binary safely)
  local script_dir
  script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
  if [[ -f "${script_dir}/${asset_name}" ]] && head -c 4 "${script_dir}/${asset_name}" | grep -q $'\x7fELF'; then
    install -m 755 "${script_dir}/${asset_name}" "$BIN_DST"
    log_ok "Installed local ${asset_name}."
    return 0
  fi

  # Fallback 2: Auto-clone latest main from GitHub and build from source (requires Go)
  log_warn "Prebuilt release asset not found; building latest main from GitHub source..."
  if ! command -v go >/dev/null 2>&1; then
    log_info "Installing Go toolchain automatically..."
    local go_tar="go1.24.2.linux-${arch}.tar.gz"
    curl -fSL --max-time 90 "https://go.dev/dl/${go_tar}" -o "/tmp/${go_tar}"
    rm -rf /usr/local/go
    tar -C /usr/local -xzf "/tmp/${go_tar}"
    rm -f "/tmp/${go_tar}"
    export PATH="/usr/local/go/bin:${PATH}"
  fi

  local build_dir="/tmp/nexuslink-src.$$"
  rm -rf "$build_dir"
  git clone --depth 1 "https://github.com/${GITHUB_REPO}.git" "$build_dir"
  pushd "${build_dir}/go-core" >/dev/null
  CGO_ENABLED=0 go build -mod=vendor -ldflags="-s -w" -o "$BIN_DST" ./cmd/server
  popd >/dev/null
  rm -rf "$build_dir"
  chmod 755 "$BIN_DST"
  log_ok "Built and installed latest nexuslink-server from GitHub main."
}

# 4. Fully automated Caddy installation & reverse-proxy/decoy configuration
install_and_configure_caddy() {
  log_info "Ensuring Caddy web server & automatic HTTPS reverse proxy..."
  if ! command -v caddy >/dev/null 2>&1; then
    local arch
    arch="$(detect_arch)"
    local caddy_url="https://caddyserver.com/api/download?os=linux&arch=${arch}"
    if curl -fSL --max-time 60 -o /usr/local/bin/caddy "$caddy_url" 2>/dev/null && [[ -s /usr/local/bin/caddy ]]; then
      chmod 755 /usr/local/bin/caddy
    elif command -v apt-get >/dev/null 2>&1; then
      apt-get install -y -qq caddy >/dev/null 2>&1 || true
    fi
  fi

  if ! command -v caddy >/dev/null 2>&1; then
    log_warn "Caddy could not be installed; NexusLink Web Panel will serve directly on port ${PANEL_PORT}."
    return 0
  fi

  mkdir -p /etc/caddy "$DECOY_DIR"
  cat > "${DECOY_DIR}/index.html" <<'EOF'
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cloud Edge Status</title><style>body{font-family:system-ui,sans-serif;background:#0b0d12;color:#e2e8f0;display:grid;place-items:center;min-height:100vh;margin:0}.box{padding:2rem 2.5rem;border:1px solid #1e293b;border-radius:12px;background:#131722}h1{margin:0 0 .5rem;font-size:1.25rem}p{margin:0;color:#94a3b8;font-size:.9rem}</style></head><body><div class="box"><h1>Edge Node Operational</h1><p>All regional services are healthy.</p></div></body></html>
EOF

  local caddy_bin
  caddy_bin="$(command -v caddy)"

  if [[ -n "$DOMAIN" ]]; then
    cat > /etc/caddy/Caddyfile <<EOF
${DOMAIN} {
    encode zstd gzip
    handle_path ${PANEL_PATH}* {
        reverse_proxy 127.0.0.1:${PANEL_PORT}
    }
    handle {
        root * ${DECOY_DIR}
        file_server
    }
}
EOF
    open_firewall_port 80 tcp
    open_firewall_port 443 tcp
    open_firewall_port 443 udp
  else
    cat > /etc/caddy/Caddyfile <<EOF
:80 {
    root * ${DECOY_DIR}
    file_server
}
EOF
    open_firewall_port 80 tcp
  fi

  cat > /etc/systemd/system/caddy.service <<EOF
[Unit]
Description=Caddy Automatic HTTPS & Decoy Server
After=network-online.target
Wants=network-online.target

[Service]
Type=notify
ExecStart=${caddy_bin} run --environ --config /etc/caddy/Caddyfile
ExecReload=${caddy_bin} reload --config /etc/caddy/Caddyfile --force
TimeoutStopSec=5s
LimitNOFILE=1048576
AmbientCapabilities=CAP_NET_BIND_SERVICE
Restart=on-failure

[Install]
WantedBy=multi-user.target
EOF

  if "$caddy_bin" validate --config /etc/caddy/Caddyfile >/dev/null 2>&1; then
    systemctl daemon-reload
    systemctl enable caddy >/dev/null 2>&1 || true
    systemctl restart caddy >/dev/null 2>&1 || log_warn "Caddy service could not bind (port 80/443 may be in use); continuing."
    log_ok "Caddy configured and validated cleanly."
  else
    log_warn "Caddyfile validation warning; skipped Caddy restart."
  fi
}

# 5. Optional Cloudflare Zero Trust (cloudflared) automatic setup
install_cloudflared_if_requested() {
  if [[ -z "$CF_TOKEN" ]]; then
    return 0
  fi
  log_info "Setting up Cloudflare Zero Trust Tunnel (cloudflared)..."
  local arch
  arch="$(detect_arch)"
  if ! command -v cloudflared >/dev/null 2>&1; then
    curl -fSL --max-time 60 "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-${arch}" -o /usr/local/bin/cloudflared
    chmod 755 /usr/local/bin/cloudflared
  fi
  cloudflared service uninstall >/dev/null 2>&1 || true
  cloudflared service install "$CF_TOKEN" >/dev/null 2>&1 || true
  systemctl enable cloudflared >/dev/null 2>&1 || true
  systemctl restart cloudflared >/dev/null 2>&1 || true
  log_ok "Cloudflare Zero Trust Tunnel (cloudflared) active."
}

echo "============================================================"
echo "   NexusLink v45 Auto-Updating Server & Zero-Trust Installer"
echo "============================================================"

# Security-Only Interactive Prompts (everything else is 100% automatic)
if [[ -z "$PANEL_PORT" ]]; then
  DEFAULT_PORT="$(suggest_free_port)"
  if [[ "$NON_INTERACTIVE" == true ]]; then
    PANEL_PORT="$DEFAULT_PORT"
  else
    read -rp "Web Panel Port [default: ${DEFAULT_PORT}]: " input_port
    PANEL_PORT="${input_port:-$DEFAULT_PORT}"
  fi
fi

if [[ -z "$PANEL_PATH" ]]; then
  DEFAULT_PATH="/nx-$(generate_secret 8)"
  if [[ "$NON_INTERACTIVE" == true ]]; then
    PANEL_PATH="$DEFAULT_PATH"
  else
    read -rp "Secret Panel Base Path [default: ${DEFAULT_PATH}]: " input_path
    PANEL_PATH="${input_path:-$DEFAULT_PATH}"
  fi
fi
[[ "${PANEL_PATH:0:1}" != "/" ]] && PANEL_PATH="/${PANEL_PATH}"

if [[ -z "$ADMIN_USER" ]]; then
  if [[ "$NON_INTERACTIVE" == true ]]; then
    ADMIN_USER="admin"
  else
    read -rp "Admin Username [default: admin]: " input_user
    ADMIN_USER="${input_user:-admin}"
  fi
fi

GENERATED_PASS=false
if [[ -z "$ADMIN_PASS" ]]; then
  if [[ "$NON_INTERACTIVE" == true ]]; then
    ADMIN_PASS="$(generate_secret 16)"
    GENERATED_PASS=true
  else
    read -rsp "Admin Password (leave empty to auto-generate): " input_pass
    echo ""
    if [[ -z "$input_pass" ]]; then
      ADMIN_PASS="$(generate_secret 16)"
      GENERATED_PASS=true
    else
      ADMIN_PASS="$input_pass"
    fi
  fi
fi

if [[ -z "$DOMAIN" && "$NON_INTERACTIVE" == false ]]; then
  read -rp "Optional Domain for Automatic Caddy HTTPS (leave empty to skip): " input_domain
  DOMAIN="${input_domain:-}"
fi

if [[ -z "$CF_TOKEN" && "$NON_INTERACTIVE" == false ]]; then
  read -rp "Optional Cloudflare Zero Trust Tunnel Token (leave empty to skip): " input_cf
  CF_TOKEN="${input_cf:-}"
fi

install_base_deps
apply_sysctl_tuning
install_or_update_binary

mkdir -p "$CONFIG_DIR" "$CERT_DIR"
OLD_UMASK="$(umask)"
umask 077

# Auto self-signed TLS cert for direct panel access when no domain/Caddy HTTPS is used
TLS_CERT="${CERT_DIR}/panel_cert.pem"
TLS_KEY="${CERT_DIR}/panel_key.pem"
if [[ ! -f "$TLS_CERT" || ! -f "$TLS_KEY" ]]; then
  openssl ecparam -genkey -name prime256v1 -out "$TLS_KEY" 2>/dev/null
  openssl req -new -x509 -sha256 -key "$TLS_KEY" -out "$TLS_CERT" -days 3650 \
    -subj "/CN=$(detect_public_ip)" >/dev/null 2>&1
  chmod 600 "$TLS_KEY"
fi

INIT_ARGS=(
  --config "$CONFIG_FILE"
  --init-panel
  --panel-port "$PANEL_PORT"
  --panel-path "$PANEL_PATH"
  --admin-user "$ADMIN_USER"
  --admin-pass "$ADMIN_PASS"
)
if [[ -z "$DOMAIN" ]]; then
  INIT_ARGS+=(--panel-tls --panel-cert "$TLS_CERT" --panel-key "$TLS_KEY")
fi

"$BIN_DST" "${INIT_ARGS[@]}"
chmod 600 "$CONFIG_FILE"
umask "$OLD_UMASK"

open_firewall_port "$PANEL_PORT" tcp

cat > "$SERVICE_FILE" <<EOF
[Unit]
Description=NexusLink VPN Core & Web Control Panel
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
WorkingDirectory=${CONFIG_DIR}
ExecStart=${BIN_DST} --config ${CONFIG_FILE} --daemon
Restart=on-failure
RestartSec=3
LimitNOFILE=1048576
NoNewPrivileges=true
PrivateTmp=true
ProtectHome=true

[Install]
WantedBy=multi-user.target
EOF

systemctl stop nexuslink-server >/dev/null 2>&1 || true
systemctl disable nexuslink-server >/dev/null 2>&1 || true
systemctl daemon-reload
systemctl enable nexuslink >/dev/null 2>&1
systemctl restart nexuslink

sleep 1
if ! systemctl is-active --quiet nexuslink; then
  echo "Error: nexuslink service failed to start. Check: journalctl -u nexuslink -n 50" >&2
  exit 1
fi

install_and_configure_caddy
install_cloudflared_if_requested

PUBLIC_IP="$(detect_public_ip)"
URL_PATH="${PANEL_PATH%/}/"
echo ""
echo "============================================================"
echo "  NexusLink Installed & Running Successfully!"
echo "============================================================"
if [[ -n "$DOMAIN" ]]; then
  echo "  Web Panel URL  : https://${DOMAIN}${URL_PATH}"
else
  echo "  Web Panel URL  : https://${PUBLIC_IP}:${PANEL_PORT}${URL_PATH}"
fi
echo "  Admin Username : ${ADMIN_USER}"
if [[ "$GENERATED_PASS" == true ]]; then
  echo "  Admin Password : ${ADMIN_PASS} (auto-generated; save it now)"
else
  echo "  Admin Password : (as entered)"
fi
echo "  Config File    : ${CONFIG_FILE}"
echo "  Core Status    : $(systemctl is-active nexuslink)"
echo "  Caddy Status   : $(systemctl is-active caddy 2>/dev/null || echo 'not-active')"
echo "============================================================"
