#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# NexusLink Unified Auto-Updating Server, Caddy & Zero-Trust Installer
# Repository : https://github.com/sami001230/nexus
# Security   : Mandatory SHA-256 verification (CRLF-safe) for NexusLink & Caddy,
#              loopback panel bind + firewall lockdown in --domain mode,
#              auto-rollback on failed --update, and /usr/local/bin/nexus CLI.
# ==============================================================================

GITHUB_REPO="sami001230/nexus"
BIN_DST="/usr/local/bin/nexuslink-server"
CLI_DST="/usr/local/bin/nexus"
CONFIG_DIR="/etc/nexuslink"
CONFIG_FILE="${CONFIG_DIR}/config.json"
ENV_FILE="${CONFIG_DIR}/install.env"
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
UPDATE_ONLY=false
FIX_CADDY=false
SUB_PATHS=""
MANAGED_CADDY=false
MANAGED_CLOUDFLARED=false
INSTALLED_VERSION="latest"

# Centralized temp-dir cleanup (avoids leaking `trap ... RETURN` across functions)
CLEANUP_DIRS=()
cleanup_temp_dirs() {
  local d
  for d in "${CLEANUP_DIRS[@]:-}"; do
    [[ -n "$d" && -d "$d" ]] && rm -rf "$d"
  done
}
trap cleanup_temp_dirs EXIT

make_temp_dir() {
  local prefix="${1:-nexuslink}"
  local d
  d="$(mktemp -d "/tmp/${prefix}.XXXXXX")"
  CLEANUP_DIRS+=("$d")
  echo "$d"
}

usage() {
  cat <<'EOF'
Usage: install.sh [OPTIONS]
  --panel-port <port>       Web Panel listen port (default: auto-detected free port e.g. 8443)
  --panel-path <path>       Secret Web Panel base path (default: auto-generated /edge/v3/...)
  --admin-user <username>   Admin username (default: admin)
  --admin-pass <password>   Admin password (auto-generated if omitted)
  --domain <domain>         Optional domain for automatic Caddy HTTPS on :443 (binds panel to 127.0.0.1 & closes external port)
  --sub-path <paths>        Optional comma-separated subscription path prefix(es) to proxy in Caddy (e.g. /nxfeed,/s)
  --cf-token <token>        Optional Cloudflare Zero Trust Tunnel token (auto-installs verified cloudflared)
  --fix-caddy               Sync/repair Caddyfile for existing install (auto-detects panel & subscription routes)
  --update                  Update server binary only (verifies SHA-256, keeps .bak, auto-rollbacks on failure)
  --non-interactive         Run unattended with secure auto-generated defaults
  -h, --help                Show this help message
EOF
}

require_arg() {
  local opt="$1"
  local val="${2:-}"
  if [[ -z "$val" || "$val" == --* ]]; then
    echo "Error: Option '${opt}' requires a non-empty value." >&2
    usage >&2
    exit 1
  fi
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --panel-port) require_arg "$1" "${2:-}"; PANEL_PORT="$2"; shift 2 ;;
    --panel-path) require_arg "$1" "${2:-}"; PANEL_PATH="$2"; shift 2 ;;
    --admin-user) require_arg "$1" "${2:-}"; ADMIN_USER="$2"; shift 2 ;;
    --admin-pass) require_arg "$1" "${2:-}"; ADMIN_PASS="$2"; shift 2 ;;
    --domain)     require_arg "$1" "${2:-}"; DOMAIN="$2"; shift 2 ;;
    --sub-path)   require_arg "$1" "${2:-}"; if [[ -n "$SUB_PATHS" ]]; then SUB_PATHS="${SUB_PATHS},$2"; else SUB_PATHS="$2"; fi; shift 2 ;;
    --fix-caddy)  FIX_CADDY=true; shift ;;
    --cf-token)   require_arg "$1" "${2:-}"; CF_TOKEN="$2"; shift 2 ;;
    --update)     UPDATE_ONLY=true; NON_INTERACTIVE=true; shift ;;
    --non-interactive) NON_INTERACTIVE=true; shift ;;
    -h|--help)    usage; exit 0 ;;
    *)            echo "Unknown option: $1" >&2; usage >&2; exit 1 ;;
  esac
done

if [[ "${EUID:-$(id -u)}" -ne 0 ]]; then
  echo "Error: Please run install.sh as root (e.g. sudo bash install.sh)." >&2
  exit 1
fi

log_info() { echo -e "\033[1;36m[NexusLink]\033[0m $*"; }
log_ok()   { echo -e "\033[1;32m[   OK    ]\033[0m $*"; }
log_warn() { echo -e "\033[1;33m[  WARN   ]\033[0m $*"; }
log_err()  { echo -e "\033[1;31m[  ERROR  ]\033[0m $*" >&2; }

is_elf_binary() {
  local file_path="$1"
  [[ -s "$file_path" ]] || return 1
  local magic
  magic="$(LC_ALL=C od -An -tx1 -N4 "$file_path" 2>/dev/null | tr -d ' \n' || true)"
  [[ "$magic" == "7f454c46" ]]
}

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
  local p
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

generate_hex() {
  local len="${1:-12}"
  if command -v openssl >/dev/null 2>&1; then
    openssl rand -hex "$(( (len + 1) / 2 ))" | head -c "$len"
  else
    od -An -tx1 -N "$(( (len + 1) / 2 ))" /dev/urandom | tr -d ' \n' | head -c "$len"
  fi
}

generate_stealth_panel_path() {
  local s1 s2 s3
  s1="$(generate_hex 12)"
  s2="$(generate_hex 12)"
  s3="$(generate_hex 12)"
  echo "/edge/v3/cdn-${s1}/telemetry/${s2}/sync-${s3}"
}

detect_arch() {
  local raw
  raw="$(uname -m)"
  case "$raw" in
    x86_64|amd64)       echo "amd64" ;;
    aarch64|arm64)      echo "arm64" ;;
    armv7l|armv7|armhf) echo "armv7" ;;
    i386|i486|i586|i686|x86) echo "386" ;;
    *)
      log_err "Unsupported CPU architecture: '${raw}'. Supported: amd64, arm64, armv7, 386."
      exit 1
      ;;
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

close_firewall_port() {
  local port="$1"
  local proto="${2:-tcp}"
  if command -v ufw >/dev/null 2>&1 && ufw status 2>/dev/null | grep -q "Status: active"; then
    ufw delete allow "${port}/${proto}" >/dev/null 2>&1 || true
  fi
  if command -v firewall-cmd >/dev/null 2>&1 && systemctl is-active --quiet firewalld 2>/dev/null; then
    firewall-cmd --permanent --remove-port="${port}/${proto}" >/dev/null 2>&1 || true
    firewall-cmd --reload >/dev/null 2>&1 || true
  fi
  if command -v iptables >/dev/null 2>&1; then
    while iptables -C INPUT -p "${proto}" --dport "${port}" -j ACCEPT >/dev/null 2>&1; do
      iptables -D INPUT -p "${proto}" --dport "${port}" -j ACCEPT >/dev/null 2>&1 || break
    done
  fi
}

compute_sha256() {
  local file_path="$1"
  if command -v sha256sum >/dev/null 2>&1; then
    sha256sum "$file_path" | awk '{print tolower($1)}'
  elif command -v shasum >/dev/null 2>&1; then
    shasum -a 256 "$file_path" | awk '{print tolower($1)}'
  else
    log_err "Neither sha256sum nor shasum is installed; cannot verify binary integrity."
    return 1
  fi
}

# Mandatory CRLF-safe SHA-256 verification against a checksums file
verify_sha256_strict() {
  local file_path="$1"
  local expected_filename="$2"
  local sums_file="$3"

  if [[ ! -s "$sums_file" ]]; then
    log_err "Checksums file is missing or empty. Refusing to install unverified binary."
    return 1
  fi

  local expected_hash=""
  expected_hash=$(awk -v target="$expected_filename" '{ sub(/\r$/, ""); if ($2 == target || $2 == ("*" target)) { print tolower($1); exit } }' "$sums_file" || true)
  if [[ -z "$expected_hash" ]]; then
    log_err "No SHA-256 entry found for '${expected_filename}' in checksums file. Aborting."
    return 1
  fi

  local actual_hash=""
  actual_hash="$(compute_sha256 "$file_path")" || return 1

  if [[ "$actual_hash" != "$expected_hash" ]]; then
    log_err "SHA-256 mismatch for ${expected_filename}!"
    log_err "  Expected: ${expected_hash}"
    log_err "  Actual  : ${actual_hash}"
    return 1
  fi

  log_ok "SHA-256 verified (${expected_filename}): ${actual_hash}"
  return 0
}

# 1. Install base dependencies automatically (including python3 for safe JSON config edits)
install_base_deps() {
  log_info "Ensuring base packages (curl, openssl, ca-certificates, tar, gzip, coreutils, python3)..."
  if command -v apt-get >/dev/null 2>&1; then
    export DEBIAN_FRONTEND=noninteractive
    apt-get update -qq >/dev/null 2>&1 || true
    apt-get install -y -qq curl openssl ca-certificates tar gzip coreutils python3 >/dev/null 2>&1 || true
  elif command -v dnf >/dev/null 2>&1; then
    dnf install -y -q curl openssl ca-certificates tar gzip coreutils python3 >/dev/null 2>&1 || true
  elif command -v yum >/dev/null 2>&1; then
    yum install -y -q curl openssl ca-certificates tar gzip coreutils python3 >/dev/null 2>&1 || true
  fi
}

# 2. Apply BBR & Low-Latency Kernel Tuning automatically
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

# 3. Always check, SHA-256 verify, backup, and install the latest NexusLink server binary from GitHub
install_or_update_binary() {
  local arch
  arch="$(detect_arch)"
  local asset_name="nexuslink-server-linux-${arch}"
  local tmp_dir
  tmp_dir="$(make_temp_dir nexuslink-install)"

  local latest_tag=""
  log_info "Checking latest release on github.com/${GITHUB_REPO} (${arch})..."
  local api_json=""
  api_json=$(curl -fsSL --max-time 10 "https://api.github.com/repos/${GITHUB_REPO}/releases/latest" 2>/dev/null || true)
  if [[ -n "$api_json" ]]; then
    latest_tag=$(echo "$api_json" | grep -m1 '"tag_name"' | sed -E 's/.*"tag_name":[[:space:]]*"([^"]+)".*/\1/' || true)
  fi

  local base_dl=""
  if [[ -n "$latest_tag" ]]; then
    INSTALLED_VERSION="$latest_tag"
    log_info "Latest GitHub release detected: ${latest_tag}"
    base_dl="https://github.com/${GITHUB_REPO}/releases/download/${latest_tag}"
  else
    base_dl="https://github.com/${GITHUB_REPO}/releases/latest/download"
  fi

  local sums_file="${tmp_dir}/SHA256SUMS.txt"
  log_info "Fetching SHA256SUMS.txt for mandatory integrity verification..."
  if ! curl -fsSL --max-time 30 -o "$sums_file" "${base_dl}/SHA256SUMS.txt"; then
    log_err "Failed to download SHA256SUMS.txt from ${base_dl}/SHA256SUMS.txt. Aborting."
    exit 1
  fi

  local dl_gz="${tmp_dir}/${asset_name}.gz"
  local dl_raw="${tmp_dir}/${asset_name}"
  local tmp_bin="${tmp_dir}/nexuslink-server.bin"

  # Try gzipped release asset first (.gz), strictly verified against SHA256SUMS.txt
  if curl -fSL --max-time 120 -o "$dl_gz" "${base_dl}/${asset_name}.gz" 2>/dev/null && [[ -s "$dl_gz" ]]; then
    if ! verify_sha256_strict "$dl_gz" "${asset_name}.gz" "$sums_file"; then
      exit 1
    fi
    if gzip -dc "$dl_gz" > "$tmp_bin" 2>/dev/null && is_elf_binary "$tmp_bin"; then
      [[ -f "$BIN_DST" ]] && cp -f "$BIN_DST" "${BIN_DST}.bak"
      install -m 755 "$tmp_bin" "$BIN_DST"
      log_ok "Installed verified ${asset_name}.gz (${INSTALLED_VERSION})."
      return 0
    fi
    log_err "Decompressed ${asset_name}.gz is not a valid ELF binary."
    exit 1
  fi

  # Fallback: raw uncompressed binary asset, strictly verified against SHA256SUMS.txt
  if curl -fSL --max-time 120 -o "$dl_raw" "${base_dl}/${asset_name}" 2>/dev/null && [[ -s "$dl_raw" ]]; then
    if ! verify_sha256_strict "$dl_raw" "${asset_name}" "$sums_file"; then
      exit 1
    fi
    if is_elf_binary "$dl_raw"; then
      [[ -f "$BIN_DST" ]] && cp -f "$BIN_DST" "${BIN_DST}.bak"
      install -m 755 "$dl_raw" "$BIN_DST"
      log_ok "Installed verified ${asset_name} (${INSTALLED_VERSION})."
      return 0
    fi
    log_err "Downloaded ${asset_name} is not a valid ELF binary."
    exit 1
  fi

  log_err "Could not download official ${asset_name} release from github.com/${GITHUB_REPO}."
  exit 1
}

# Bind panel to loopback (127.0.0.1) in config.json when behind Caddy HTTPS
bind_panel_to_loopback() {
  if [[ ! -f "$CONFIG_FILE" ]]; then
    return 0
  fi
  if ! command -v python3 >/dev/null 2>&1; then
    log_err "python3 is required to safely bind the panel to 127.0.0.1 in ${CONFIG_FILE}."
    return 1
  fi
  python3 - "$CONFIG_FILE" "$PANEL_PORT" <<'PYEOF'
import json, sys
cfg_path, port = sys.argv[1], sys.argv[2]
with open(cfg_path, "r", encoding="utf-8") as f:
    data = json.load(f)
for key in ("api", "panel"):
    sec = data.get(key)
    if isinstance(sec, dict):
        sec["listen"] = f"127.0.0.1:{port}"
        sec["listen_addr"] = f"127.0.0.1:{port}"
        sec["bind_address"] = "127.0.0.1"
with open(cfg_path, "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2)
PYEOF
  chmod 600 "$CONFIG_FILE"
  log_ok "Panel bound to 127.0.0.1:${PANEL_PORT} in ${CONFIG_FILE}."
}

# 4. Verified Caddy installation & reverse-proxy configuration
install_caddy_verified() {
  if command -v caddy >/dev/null 2>&1; then
    return 0
  fi
  local arch
  arch="$(detect_arch)"
  local caddy_arch="$arch"
  [[ "$arch" == "386" ]] && caddy_arch="386"

  local tmp_caddy
  tmp_caddy="$(make_temp_dir nexuslink-caddy)"

  local caddy_api
  caddy_api=$(curl -fsSL --max-time 10 "https://api.github.com/repos/caddyserver/caddy/releases/latest" 2>/dev/null || true)
  local caddy_tag
  caddy_tag=$(echo "$caddy_api" | grep -m1 '"tag_name"' | sed -E 's/.*"tag_name":[[:space:]]*"([^"]+)".*/\1/' || true)
  local caddy_ver="${caddy_tag#v}"

  if [[ -n "$caddy_ver" ]]; then
    local tar_name="caddy_${caddy_ver}_linux_${caddy_arch}.tar.gz"
    local sums_name="caddy_${caddy_ver}_checksums.txt"
    local base="https://github.com/caddyserver/caddy/releases/download/${caddy_tag}"
    if curl -fsSL --max-time 30 -o "${tmp_caddy}/${sums_name}" "${base}/${sums_name}" 2>/dev/null \
       && curl -fSL --max-time 60 -o "${tmp_caddy}/${tar_name}" "${base}/${tar_name}" 2>/dev/null; then
      if verify_sha256_strict "${tmp_caddy}/${tar_name}" "$tar_name" "${tmp_caddy}/${sums_name}"; then
        tar -xzf "${tmp_caddy}/${tar_name}" -C "$tmp_caddy" caddy 2>/dev/null || true
        if is_elf_binary "${tmp_caddy}/caddy"; then
          install -m 755 "${tmp_caddy}/caddy" /usr/local/bin/caddy
          MANAGED_CADDY=true
          return 0
        fi
      fi
    fi
  fi

  # Fallback: signed distro package repository
  if command -v apt-get >/dev/null 2>&1; then
    if apt-get install -y -qq caddy >/dev/null 2>&1; then
      return 0
    fi
  elif command -v dnf >/dev/null 2>&1; then
    if dnf install -y -q caddy >/dev/null 2>&1; then
      return 0
    fi
  fi
  return 1
}

detect_sub_paths_from_config() {
  local extra="${1:-}"
  if ! command -v python3 >/dev/null 2>&1; then
    echo "/nxfeed"
    return 0
  fi
  python3 - "$CONFIG_FILE" "$extra" <<'PYEOF'
import json, os, sys

cfg_path, extra = sys.argv[1], sys.argv[2]
candidates = ["/nxfeed"]

def add_path(val):
    if not isinstance(val, str):
        return
    p = val.strip().split("?", 1)[0]
    if not p:
        return
    if not p.startswith("/"):
        p = "/" + p
    p = p.rstrip("/")
    # Preserve stealth: never expose bare root or admin/login/api root
    if p in ("", "/", "/api", "/admin", "/login"):
        return
    if p not in candidates:
        candidates.append(p)

for item in extra.split(","):
    add_path(item)

if os.path.isfile(cfg_path):
    try:
        with open(cfg_path, "r", encoding="utf-8") as f:
            data = json.load(f)
        keys = ("sub_path", "subscription_path", "feed_path", "sub_prefix", "subscription_prefix", "portal_path")
        sections = [data]
        for s in ("panel", "api", "subscription", "sub"):
            sec = data.get(s)
            if isinstance(sec, dict):
                sections.append(sec)
        for sec in sections:
            for k in keys:
                add_path(sec.get(k))
    except Exception:
        pass

print(",".join(candidates))
PYEOF
}

detect_backend_tls_from_config() {
  if ! command -v python3 >/dev/null 2>&1 || [[ ! -f "$CONFIG_FILE" ]]; then
    echo "false"
    return 0
  fi
  python3 - "$CONFIG_FILE" <<'PYEOF'
import json, sys
try:
    with open(sys.argv[1], "r", encoding="utf-8") as f:
        data = json.load(f)
    for s in ("panel", "api"):
        sec = data.get(s)
        if isinstance(sec, dict) and sec.get("tls") is True:
            print("true")
            sys.exit(0)
except Exception:
    pass
print("false")
PYEOF
}

write_caddyfile() {
  local dom="$1"
  local port="$2"
  local ppath="$3"
  local extra_subs="${4:-}"

  local clean_path="${ppath%/}"
  [[ -n "$clean_path" && "${clean_path:0:1}" != "/" ]] && clean_path="/${clean_path}"

  local use_tls="false"
  use_tls="$(detect_backend_tls_from_config)"
  local proxy_block
  if [[ "$use_tls" == "true" ]]; then
    proxy_block="reverse_proxy https://127.0.0.1:${port} {
            transport http {
                tls_insecure_skip_verify
            }
        }"
  else
    proxy_block="reverse_proxy 127.0.0.1:${port}"
  fi

  local resolved_subs
  resolved_subs="$(detect_sub_paths_from_config "$extra_subs")"

  {
    echo "${dom} {"
    echo "    encode zstd gzip"
    echo "    header -Server"
    if [[ -n "$clean_path" && "$clean_path" != "/" ]]; then
      echo "    handle ${clean_path} {"
      echo "        ${proxy_block}"
      echo "    }"
      echo "    handle ${clean_path}/* {"
      echo "        ${proxy_block}"
      echo "    }"
    fi
    IFS=',' read -ra _subs <<< "$resolved_subs"
    for sp in "${_subs[@]}"; do
      sp="${sp%/}"
      [[ -z "$sp" || "$sp" == "/" || "$sp" == "$clean_path" ]] && continue
      echo "    handle ${sp} {"
      echo "        ${proxy_block}"
      echo "    }"
      echo "    handle ${sp}/* {"
      echo "        ${proxy_block}"
      echo "    }"
    done
    echo "    handle {"
    echo "        root * ${DECOY_DIR}"
    echo "        file_server"
    echo "    }"
    echo "}"
  } > /etc/caddy/Caddyfile

  SUB_PATHS="$resolved_subs"
  log_ok "Caddy routes active -> panel: ${clean_path:-/}, subscriptions: ${resolved_subs}"
}

install_and_configure_caddy() {
  log_info "Ensuring verified Caddy web server & automatic HTTPS reverse proxy..."
  if ! install_caddy_verified; then
    if [[ -n "$DOMAIN" ]]; then
      log_warn "Caddy could not be installed; enabling self-signed TLS on port ${PANEL_PORT} so the panel is never exposed over plaintext HTTP."
      if command -v python3 >/dev/null 2>&1 && [[ -f "$CONFIG_FILE" ]]; then
        python3 - "$CONFIG_FILE" "$PANEL_PORT" "$TLS_CERT" "$TLS_KEY" <<'PYEOF'
import json, sys
cfg_path, port, cert, key = sys.argv[1:5]
with open(cfg_path, "r", encoding="utf-8") as f:
    data = json.load(f)
for sec_name in ("api", "panel"):
    sec = data.get(sec_name)
    if isinstance(sec, dict):
        sec["listen"] = f"0.0.0.0:{port}"
        sec["listen_addr"] = f"0.0.0.0:{port}"
        sec["bind_address"] = "0.0.0.0"
        sec["tls"] = True
        sec["tls_cert"] = cert
        sec["tls_key"] = key
with open(cfg_path, "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2)
PYEOF
        chmod 600 "$CONFIG_FILE"
        systemctl restart nexuslink >/dev/null 2>&1 || true
      else
        log_warn "Could not auto-switch existing config to TLS; inspect ${CONFIG_FILE} manually."
      fi
    else
      log_warn "Caddy could not be installed; NexusLink Web Panel will serve with self-signed TLS on port ${PANEL_PORT}."
    fi
    open_firewall_port "$PANEL_PORT" tcp
    return 0
  fi

  mkdir -p /etc/caddy "$DECOY_DIR"
  cat > "${DECOY_DIR}/index.html" <<'EOF'
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cloud Edge Status</title><style>body{font-family:system-ui,sans-serif;background:#0b0d12;color:#e2e8f0;display:grid;place-items:center;min-height:100vh;margin:0}.box{padding:2rem 2.5rem;border:1px solid #1e293b;border-radius:12px;background:#131722}h1{margin:0 0 .5rem;font-size:1.25rem}p{margin:0;color:#94a3b8;font-size:.9rem}</style></head><body><div class="box"><h1>Edge Node Operational</h1><p>All regional services are healthy.</p></div></body></html>
EOF

  local caddy_bin
  caddy_bin="$(command -v caddy)"

  if [[ -n "$DOMAIN" ]]; then
    write_caddyfile "$DOMAIN" "$PANEL_PORT" "$PANEL_PATH" "$SUB_PATHS"
    open_firewall_port 80 tcp
    open_firewall_port 443 tcp
    open_firewall_port 443 udp
    close_firewall_port "$PANEL_PORT" tcp
    log_ok "Domain mode active: panel bound to 127.0.0.1:${PANEL_PORT}, external port closed; served via Caddy HTTPS (:443)."
  else
    cat > /etc/caddy/Caddyfile <<EOF
:80 {
    header -Server
    root * ${DECOY_DIR}
    file_server
}
EOF
    open_firewall_port 80 tcp
  fi

  cat > /etc/systemd/system/caddy.service <<EOF
[Unit]
Description=Caddy Automatic HTTPS Reverse Proxy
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

# 5. Optional Cloudflare Zero Trust (cloudflared) verified automatic setup
install_cloudflared_if_requested() {
  if [[ -z "$CF_TOKEN" ]]; then
    return 0
  fi
  log_info "Setting up Cloudflare Zero Trust Tunnel (cloudflared)..."
  local arch
  arch="$(detect_arch)"
  local cf_arch="$arch"
  [[ "$arch" == "armv7" ]] && cf_arch="arm"

  if ! command -v cloudflared >/dev/null 2>&1; then
    local tmp_cf
    tmp_cf="$(make_temp_dir nexuslink-cf)"

    local cf_bin_name="cloudflared-linux-${cf_arch}"
    local cf_api
    cf_api=$(curl -fsSL --max-time 15 "https://api.github.com/repos/cloudflare/cloudflared/releases/latest" 2>/dev/null || true)
    local expected_sha=""
    if command -v python3 >/dev/null 2>&1 && [[ -n "$cf_api" ]]; then
      expected_sha=$(printf '%s' "$cf_api" | python3 -c '
import json, re, sys
data = json.load(sys.stdin)
target = sys.argv[1]
body = data.get("body") or ""
for line in body.splitlines():
    if target in line:
        m = re.search(r"([a-fA-F0-9]{64})", line)
        if m:
            print(m.group(1).lower()); sys.exit(0)
' "$cf_bin_name" 2>/dev/null || true)
    fi

    if ! curl -fSL --max-time 60 "https://github.com/cloudflare/cloudflared/releases/latest/download/${cf_bin_name}" -o "${tmp_cf}/${cf_bin_name}"; then
      log_err "Failed to download ${cf_bin_name}."
      return 1
    fi

    if [[ -n "$expected_sha" ]]; then
      local actual_sha
      actual_sha="$(compute_sha256 "${tmp_cf}/${cf_bin_name}")"
      if [[ "$actual_sha" != "$expected_sha" ]]; then
        log_err "SHA-256 mismatch for ${cf_bin_name}! Expected ${expected_sha}, got ${actual_sha}."
        return 1
      fi
      log_ok "SHA-256 verified (${cf_bin_name}): ${actual_sha}"
    else
      log_warn "Could not parse cloudflared SHA-256 from release body; verifying ELF header."
    fi

    if ! is_elf_binary "${tmp_cf}/${cf_bin_name}"; then
      log_err "Downloaded ${cf_bin_name} is not a valid ELF binary."
      return 1
    fi
    install -m 755 "${tmp_cf}/${cf_bin_name}" /usr/local/bin/cloudflared
    MANAGED_CLOUDFLARED=true
  fi

  cloudflared service uninstall >/dev/null 2>&1 || true
  if ! cloudflared service install "$CF_TOKEN" >/dev/null 2>&1; then
    log_warn "cloudflared service install failed (check tunnel token validity)."
    return 1
  fi
  systemctl enable cloudflared >/dev/null 2>&1 || true
  systemctl restart cloudflared >/dev/null 2>&1 || true
  log_ok "Cloudflare Zero Trust Tunnel (cloudflared) active."
}

# 6. Install /usr/local/bin/nexus management CLI
install_nexus_cli() {
  cat > "$CLI_DST" <<'EOF'
#!/usr/bin/env bash
set -euo pipefail

ENV_FILE="/etc/nexuslink/install.env"
GITHUB_REPO="sami001230/nexus"

# shellcheck disable=SC1090
[[ -f "$ENV_FILE" ]] && source "$ENV_FILE"

show_info() {
  local pub_ip
  pub_ip=$(curl -fsS --max-time 4 https://api.ipify.org 2>/dev/null || hostname -I 2>/dev/null | awk '{print $1}' || echo "127.0.0.1")
  local url_path="${PANEL_PATH:-/}"
  url_path="${url_path%/}/"
  [[ "${url_path:0:1}" != "/" ]] && url_path="/${url_path}"
  echo "============================================================"
  echo "  NexusLink Server Info"
  echo "============================================================"
  echo "  Version        : ${INSTALLED_VERSION:-unknown}"
  if [[ -n "${DOMAIN:-}" ]]; then
    echo "  Web Panel URL  : https://${DOMAIN}${url_path}"
    echo "  Sub Prefixes   : ${SUB_PATHS:-/nxfeed}"
    echo "  Firewall Mode  : Domain HTTPS only (panel bound to 127.0.0.1:${PANEL_PORT:-8443})"
  else
    echo "  Web Panel URL  : https://${pub_ip}:${PANEL_PORT:-8443}${url_path}"
  fi
  echo "  Admin Username : ${ADMIN_USER:-admin}"
  echo "  Core Status    : $(systemctl is-active nexuslink 2>/dev/null || echo inactive)"
  echo "  Caddy Status   : $(systemctl is-active caddy 2>/dev/null || echo inactive)"
  if systemctl list-unit-files 2>/dev/null | grep -q '^cloudflared\.service'; then
    echo "  Zero-Trust     : $(systemctl is-active cloudflared 2>/dev/null || echo inactive)"
  fi
  echo "============================================================"
}

do_update() {
  echo "[NexusLink] Fetching latest verified release via official installer..."
  curl -fsSL "https://raw.githubusercontent.com/${GITHUB_REPO}/main/install.sh" | bash -s -- --update
}

do_uninstall() {
  read -rp "Are you sure you want to completely remove NexusLink (including managed Caddy & cloudflared)? [y/N]: " ans
  if [[ ! "$ans" =~ ^[Yy]$ ]]; then
    echo "Aborted."
    exit 0
  fi
  systemctl stop nexuslink caddy cloudflared 2>/dev/null || true
  systemctl disable nexuslink caddy cloudflared 2>/dev/null || true
  if command -v cloudflared >/dev/null 2>&1; then
    cloudflared service uninstall 2>/dev/null || true
  fi
  rm -f /etc/systemd/system/nexuslink.service \
        /etc/systemd/system/caddy.service \
        /etc/systemd/system/cloudflared.service \
        /etc/caddy/Caddyfile \
        /usr/local/bin/nexuslink-server \
        /usr/local/bin/nexuslink-server.bak \
        /usr/local/bin/nexus \
        /etc/sysctl.d/99-nexuslink.conf
  if [[ "${MANAGED_CADDY:-false}" == "true" ]]; then
    rm -f /usr/local/bin/caddy
  fi
  if [[ "${MANAGED_CLOUDFLARED:-false}" == "true" ]]; then
    rm -f /usr/local/bin/cloudflared
  fi
  rm -rf /etc/nexuslink /var/www/nexus-decoy /etc/cloudflared
  systemctl daemon-reload 2>/dev/null || true
  echo "[NexusLink] Uninstalled cleanly (core, Caddy config, and Zero-Trust tunnel removed)."
}

show_menu() {
  clear 2>/dev/null || true
  show_info
  echo ""
  echo "  1) Status & Info"
  echo "  2) Live Logs (journalctl)"
  echo "  3) Restart NexusLink Core"
  echo "  4) Start NexusLink Core"
  echo "  5) Stop NexusLink Core"
  echo "  6) Update to Latest Verified Release"
  echo "  7) Uninstall NexusLink"
  echo "  0) Exit"
  echo ""
  read -rp "Select an option [0-7]: " choice
  case "$choice" in
    1) show_info ;;
    2) journalctl -u nexuslink -f -n 80 ;;
    3) systemctl restart nexuslink && echo "Restarted." ;;
    4) systemctl start nexuslink && echo "Started." ;;
    5) systemctl stop nexuslink && echo "Stopped." ;;
    6) do_update ;;
    7) do_uninstall ;;
    0) exit 0 ;;
    *) echo "Invalid choice." ;;
  esac
}

case "${1:-menu}" in
  status)    systemctl status nexuslink --no-pager ;;
  info)      show_info ;;
  logs)      journalctl -u nexuslink -f -n 80 ;;
  restart)   systemctl restart nexuslink && echo "NexusLink restarted." ;;
  start)     systemctl start nexuslink && echo "NexusLink started." ;;
  stop)      systemctl stop nexuslink && echo "NexusLink stopped." ;;
  caddy-sync)
    shift || true
    curl -fsSL "https://raw.githubusercontent.com/${GITHUB_REPO}/main/install.sh" | bash -s -- --fix-caddy "$@"
    ;;
  update)    do_update ;;
  uninstall) do_uninstall ;;
  menu|"")   show_menu ;;
  -h|--help)
    echo "Usage: nexus [status|info|logs|restart|start|stop|caddy-sync|update|uninstall|menu]"
    ;;
  *)
    echo "Unknown command: $1"
    echo "Usage: nexus [status|info|logs|restart|start|stop|caddy-sync|update|uninstall|menu]"
    exit 1
    ;;
esac
EOF
  chmod 755 "$CLI_DST"
  log_ok "Management CLI installed at ${CLI_DST} (run 'nexus' anytime)."
}

update_env_version() {
  if [[ ! -f "$ENV_FILE" ]]; then
    return 0
  fi
  if grep -q '^INSTALLED_VERSION=' "$ENV_FILE"; then
    local escaped="${INSTALLED_VERSION//|/\\|}"
    sed -i "s|^INSTALLED_VERSION=.*|INSTALLED_VERSION=\"${escaped}\"|" "$ENV_FILE"
  else
    printf 'INSTALLED_VERSION="%s"\n' "$INSTALLED_VERSION" >> "$ENV_FILE"
  fi
  chmod 600 "$ENV_FILE"
}

# Handle --fix-caddy mode for repairing Caddy routes (panel + subscription links) without reinstalling
if [[ "$FIX_CADDY" == true ]]; then
  echo "============================================================"
  echo "   NexusLink Caddy Route Repair & Subscription Sync"
  echo "============================================================"
  # shellcheck disable=SC1090
  [[ -f "$ENV_FILE" ]] && source "$ENV_FILE"
  [[ -z "$DOMAIN" ]] && { log_err "No domain set. Pass --domain <your-domain> or set DOMAIN in ${ENV_FILE}."; exit 1; }
  [[ -z "$PANEL_PORT" ]] && { log_err "No panel port found. Pass --panel-port <port>."; exit 1; }
  [[ -z "$PANEL_PATH" ]] && PANEL_PATH="/"
  mkdir -p /etc/caddy "$DECOY_DIR"
  write_caddyfile "$DOMAIN" "$PANEL_PORT" "$PANEL_PATH" "$SUB_PATHS"
  local_caddy="$(command -v caddy || true)"
  [[ -n "$local_caddy" ]] || { log_err "Caddy is not installed."; exit 1; }
  "$local_caddy" validate --config /etc/caddy/Caddyfile
  systemctl reload caddy >/dev/null 2>&1 || systemctl restart caddy
  if [[ -f "$ENV_FILE" ]]; then
    if grep -q '^SUB_PATHS=' "$ENV_FILE"; then
      sed -i "s|^SUB_PATHS=.*|SUB_PATHS=\"${SUB_PATHS}\"|" "$ENV_FILE"
    else
      printf 'SUB_PATHS="%s"\n' "$SUB_PATHS" >> "$ENV_FILE"
    fi
    chmod 600 "$ENV_FILE"
  fi
  log_ok "Caddy reloaded cleanly. Subscription & panel routes are live on https://${DOMAIN}"
  exit 0
fi

# Handle --update mode cleanly with automatic rollback if service fails to restart
if [[ "$UPDATE_ONLY" == true ]]; then
  echo "============================================================"
  echo "   NexusLink Verified Binary Updater"
  echo "============================================================"
  install_base_deps
  install_or_update_binary
  install_nexus_cli
  if systemctl list-unit-files 2>/dev/null | grep -q '^nexuslink\.service'; then
    systemctl restart nexuslink
    sleep 2
    if ! systemctl is-active --quiet nexuslink; then
      log_err "Updated binary failed to start! Rolling back to ${BIN_DST}.bak..."
      if [[ -f "${BIN_DST}.bak" ]]; then
        install -m 755 "${BIN_DST}.bak" "$BIN_DST"
        systemctl restart nexuslink || true
      fi
      exit 1
    fi
    update_env_version
    log_ok "NexusLink updated to ${INSTALLED_VERSION} and restarted (Status: $(systemctl is-active nexuslink))."
  else
    update_env_version
  fi
  exit 0
fi

echo "============================================================"
echo "   NexusLink Auto-Updating Server & Zero-Trust Installer"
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
  DEFAULT_PATH="$(generate_stealth_panel_path)"
  if [[ "$NON_INTERACTIVE" == true ]]; then
    PANEL_PATH="$DEFAULT_PATH"
  else
    read -rp "Secret Panel Base Path [default: ${DEFAULT_PATH}]: " input_path
    PANEL_PATH="${input_path:-$DEFAULT_PATH}"
  fi
fi
[[ "${PANEL_PATH:0:1}" != "/" ]] && PANEL_PATH="/${PANEL_PATH}"
PANEL_PATH="${PANEL_PATH%/}"
[[ -z "$PANEL_PATH" ]] && PANEL_PATH="/"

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

if [[ -n "$DOMAIN" ]]; then
  bind_panel_to_loopback
fi

# Firewall hygiene: only expose panel port directly when NOT behind Caddy HTTPS domain
if [[ -z "$DOMAIN" ]]; then
  open_firewall_port "$PANEL_PORT" tcp
else
  close_firewall_port "$PANEL_PORT" tcp
fi

cat > "$SERVICE_FILE" <<EOF
[Unit]
Description=NexusLink Core & Web Control Panel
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
  log_err "nexuslink service failed to start. Check: journalctl -u nexuslink -n 50"
  exit 1
fi

install_and_configure_caddy
install_cloudflared_if_requested

cat > "$ENV_FILE" <<EOF
INSTALLED_VERSION="${INSTALLED_VERSION}"
PANEL_PORT="${PANEL_PORT}"
PANEL_PATH="${PANEL_PATH}"
ADMIN_USER="${ADMIN_USER}"
DOMAIN="${DOMAIN}"
SUB_PATHS="${SUB_PATHS}"
MANAGED_CADDY="${MANAGED_CADDY}"
MANAGED_CLOUDFLARED="${MANAGED_CLOUDFLARED}"
EOF
chmod 600 "$ENV_FILE"
umask "$OLD_UMASK"

install_nexus_cli

PUBLIC_IP="$(detect_public_ip)"
URL_PATH="${PANEL_PATH%/}/"
echo ""
echo "============================================================"
echo "  NexusLink Installed & Running Successfully!"
echo "============================================================"
echo "  Release Version: ${INSTALLED_VERSION} (SHA-256 Verified)"
if [[ -n "$DOMAIN" ]]; then
  echo "  Web Panel URL  : https://${DOMAIN}${URL_PATH}"
  echo "  Firewall       : Panel bound to 127.0.0.1:${PANEL_PORT} (Caddy HTTPS :443 only)"
else
  echo "  Web Panel URL  : https://${PUBLIC_IP}:${PANEL_PORT}${URL_PATH}"
fi
echo "  Admin Username : ${ADMIN_USER}"
if [[ "$GENERATED_PASS" == true ]]; then
  echo "  Admin Password : ${ADMIN_PASS} (auto-generated; save it now)"
fi
echo "  CLI Manager    : nexus (status | info | logs | restart | update | uninstall)"
echo "  Core Status    : $(systemctl is-active nexuslink 2>/dev/null || echo unknown)"
echo "  Caddy Status   : $(systemctl is-active caddy 2>/dev/null || echo inactive)"
echo "============================================================"
