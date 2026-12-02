#!/usr/bin/env bash
set -euo pipefail

# NexusLink v1.0.0 Official Server Installer & `nexus` CLI Provisioner
# Closed-Source Binary Distribution: https://github.com/sami001230/nexus

REPO="sami001230/nexus"
BIN_PATH="/usr/local/bin/nexuslink-server"
NEXUS_CMD="/usr/local/bin/nexus"
CONF_DIR="/etc/nexuslink"
CONF_FILE="${CONF_DIR}/config.json"
SERVICE_FILE="/etc/systemd/system/nexuslink.service"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'

log_info()  { echo -e "${CYAN}[INFO]${NC} $*"; }
log_ok()    { echo -e "${GREEN}[OK]${NC} $*"; }
log_warn()  { echo -e "${YELLOW}[WARN]${NC} $*"; }
log_err()   { echo -e "${RED}[ERROR]${NC} $*"; }

if [[ "${EUID}" -ne 0 ]]; then
  log_err "Please run as root (e.g. sudo bash install.sh)"
  exit 1
fi

ARCH="$(uname -m)"
if [[ "${ARCH}" != "x86_64" && "${ARCH}" != "amd64" ]]; then
  log_err "Unsupported architecture: ${ARCH}. Linux x86_64 (amd64) is required."
  exit 1
fi

echo -e "${CYAN}${BOLD}"
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║            NexusLink v1.0.0 Server Installer                 ║"
echo "║      Web Panel Wizard • Real SSL • 'nexus' Core CLI          ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo -e "${NC}"

log_info "Installing system prerequisites..."
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq curl ca-certificates openssl jq python3 certbot dnsutils iproute2 >/dev/null

log_info "Downloading latest NexusLink Server binary from GitHub Releases..."
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "${TMP_DIR}"' EXIT

BIN_URL="https://github.com/${REPO}/releases/latest/download/nexuslink-server-linux-amd64"
SUM_URL="https://github.com/${REPO}/releases/latest/download/SHA256SUMS.txt"

curl -fsSL --retry 3 -o "${TMP_DIR}/nexuslink-server" "${BIN_URL}"
if curl -fsSL --retry 2 -o "${TMP_DIR}/SHA256SUMS.txt" "${SUM_URL}" 2>/dev/null; then
  EXPECTED_HASH="$(grep -E 'nexuslink-server-linux-amd64$' "${TMP_DIR}/SHA256SUMS.txt" | awk '{print $1}' || true)"
  if [[ -n "${EXPECTED_HASH}" ]]; then
    ACTUAL_HASH="$(sha256sum "${TMP_DIR}/nexuslink-server" | awk '{print $1}')"
    if [[ "${EXPECTED_HASH}" != "${ACTUAL_HASH}" ]]; then
      log_err "SHA-256 verification failed! Expected ${EXPECTED_HASH}, got ${ACTUAL_HASH}"
      exit 1
    fi
    log_ok "SHA-256 checksum verified: ${ACTUAL_HASH}"
  fi
fi

mkdir -p "${CONF_DIR}"
install -m 0755 "${TMP_DIR}/nexuslink-server" "${BIN_PATH}"
log_ok "Installed ${BIN_PATH}: $(${BIN_PATH} --version | head -n 1)"

# Detect server public IP
PUBLIC_IP="$(curl -4 -fsSL --max-time 5 https://api.ipify.org 2>/dev/null || hostname -I | awk '{print $1}')"

echo ""
echo -e "${BOLD}--- Web Panel Setup Wizard (Default Management Interface) ---${NC}"

read -r -p "1) Web Panel Port [default: 8443]: " PANEL_PORT </dev/tty
PANEL_PORT="${PANEL_PORT:-8443}"
if ! [[ "${PANEL_PORT}" =~ ^[0-9]+$ ]] || (( PANEL_PORT < 1 || PANEL_PORT > 65535 )); then
  log_err "Invalid port: ${PANEL_PORT}"
  exit 1
fi

read -r -p "2) Web Panel URL Path [default: /]: " PANEL_PATH </dev/tty
PANEL_PATH="${PANEL_PATH:-/}"
[[ "${PANEL_PATH}" != /* ]] && PANEL_PATH="/${PANEL_PATH}"
[[ "${PANEL_PATH}" != */ && "${PANEL_PATH}" != "/" ]] && PANEL_PATH="${PANEL_PATH}/"

read -r -p "3) Web Panel Admin Username [default: admin]: " ADMIN_USER </dev/tty
ADMIN_USER="${ADMIN_USER:-admin}"

read -r -s -p "4) Web Panel Admin Password (leave empty to auto-generate): " ADMIN_PASS </dev/tty
echo ""
if [[ -z "${ADMIN_PASS}" ]]; then
  ADMIN_PASS="$(openssl rand -base64 14 | tr -dc 'A-Za-z0-9' | head -c 16)"
  log_info "Generated strong admin password."
fi

echo ""
read -r -p "5) Do you have a Domain pointed to ${PUBLIC_IP} for real SSL? [Y/n]: " USE_DOMAIN </dev/tty
USE_DOMAIN="${USE_DOMAIN:-Y}"

DOMAIN=""
SSL_CERT=""
SSL_KEY=""
TLS_ARGS=()
SCHEME="http"
DISPLAY_HOST="${PUBLIC_IP}"

if [[ "${USE_DOMAIN}" =~ ^[Yy]$ ]]; then
  read -r -p "   Enter your Domain (e.g. panel.example.com): " DOMAIN </dev/tty
  DOMAIN="$(echo "${DOMAIN}" | xargs)"
  if [[ -n "${DOMAIN}" ]]; then
    RESOLVED_IP="$(dig +short A "${DOMAIN}" @1.1.1.1 | tail -n 1 || true)"
    if [[ -n "${RESOLVED_IP}" && "${RESOLVED_IP}" != "${PUBLIC_IP}" ]]; then
      log_warn "DNS for ${DOMAIN} resolves to '${RESOLVED_IP}', while this server IP is '${PUBLIC_IP}'."
      read -r -p "   Continue Let's Encrypt SSL attempt anyway? [y/N]: " CONT_SSL </dev/tty
      CONT_SSL="${CONT_SSL:-N}"
    else
      CONT_SSL="Y"
      log_ok "DNS verified: ${DOMAIN} -> ${PUBLIC_IP}"
    fi

    if [[ "${CONT_SSL}" =~ ^[Yy]$ ]]; then
      read -r -p "   Email for Let's Encrypt SSL notifications (optional): " SSL_EMAIL </dev/tty
      EMAIL_ARG=(--register-unsafely-without-email)
      if [[ -n "${SSL_EMAIL}" ]]; then
        EMAIL_ARG=(--email "${SSL_EMAIL}")
      fi

      log_info "Issuing real SSL certificate via Let's Encrypt (port 80 must be free)..."
      systemctl stop nginx caddy apache2 nexuslink 2>/dev/null || true
      if certbot certonly --standalone --non-interactive --agree-tos "${EMAIL_ARG[@]}" -d "${DOMAIN}"; then
        SSL_CERT="/etc/letsencrypt/live/${DOMAIN}/fullchain.pem"
        SSL_KEY="/etc/letsencrypt/live/${DOMAIN}/privkey.pem"
        TLS_ARGS=(--panel-tls --panel-cert "${SSL_CERT}" --panel-key "${SSL_KEY}")
        SCHEME="https"
        DISPLAY_HOST="${DOMAIN}"
        log_ok "Valid SSL certificate obtained for ${DOMAIN}!"
      else
        log_warn "Certbot SSL issuance failed. Falling back to HTTP; you can retry later with: nexus ssl"
      fi
    fi
  fi
fi

# Initialize config if missing or update panel settings
log_info "Configuring NexusLink Web Panel in ${CONF_FILE}..."
"${BIN_PATH}" -c "${CONF_FILE}" --init-panel \
  --panel-port "${PANEL_PORT}" \
  --panel-path "${PANEL_PATH}" \
  --admin-user "${ADMIN_USER}" \
  --admin-pass "${ADMIN_PASS}" \
  "${TLS_ARGS[@]}"

# Ensure server.public_addr and server.domain are populated in config.json
python3 - <<PY
import json
from pathlib import Path
p = Path("${CONF_FILE}")
if p.exists():
    cfg = json.loads(p.read_text(encoding="utf-8"))
    srv = cfg.setdefault("server", {})
    if "${PUBLIC_IP}" and not srv.get("public_addr"):
        srv["public_addr"] = "${PUBLIC_IP}"
    if "${DOMAIN}":
        srv["domain"] = "${DOMAIN}"
    p.write_text(json.dumps(cfg, indent=2), encoding="utf-8")
PY

# Create systemd service
cat > "${SERVICE_FILE}" <<EOF
[Unit]
Description=NexusLink Core & Web Control Panel Service
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=root
WorkingDirectory=${CONF_DIR}
ExecStart=${BIN_PATH} -c ${CONF_FILE} -daemon
Restart=on-failure
RestartSec=3
LimitNOFILE=1048576

[Install]
WantedBy=multi-user.target
EOF

# Install `nexus` global management CLI
cat > "${NEXUS_CMD}" <<'NEXUSEOF'
#!/usr/bin/env bash
set -euo pipefail

REPO="sami001230/nexus"
BIN_PATH="/usr/local/bin/nexuslink-server"
CONF_FILE="/etc/nexuslink/config.json"

CYAN='\033[0;36m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BOLD='\033[1m'
NC='\033[0m'

get_panel_info() {
  python3 - <<PY
import json
from pathlib import Path
p = Path("${CONF_FILE}")
if not p.exists():
    print("http|127.0.0.1|8443|/|admin|false")
    raise SystemExit(0)
cfg = json.loads(p.read_text(encoding="utf-8"))
api = cfg.get("api", {})
srv = cfg.get("server", {})
listen = api.get("listen_addr", "0.0.0.0:8443")
port = listen.rsplit(":", 1)[-1] if ":" in listen else "8443"
tls = bool(api.get("tls_enabled") and api.get("tls_cert_file"))
scheme = "https" if tls else "http"
host = srv.get("domain") or srv.get("public_addr") or "127.0.0.1"
path = api.get("panel_path", "/") or "/"
user = api.get("admin_username", "admin") or "admin"
print(f"{scheme}|{host}|{port}|{path}|{user}|{str(tls).lower()}")
PY
}

show_status() {
  IFS='|' read -r SCHEME HOST PORT PATH_URL ADMIN_USER TLS_ON <<< "$(get_panel_info)"
  STATE="$(systemctl is-active nexuslink 2>/dev/null || echo 'inactive')"
  echo -e "${CYAN}${BOLD}=== NexusLink Core Status ===${NC}"
  echo -e "Service     : ${GREEN}${STATE}${NC}"
  echo -e "Version     : $(${BIN_PATH} --version | head -n 1)"
  echo -e "Web Panel   : ${BOLD}${SCHEME}://${HOST}:${PORT}${PATH_URL}${NC}"
  echo -e "Admin User  : ${ADMIN_USER}"
  echo -e "Config File : ${CONF_FILE}"
  if [[ "${TLS_ON}" == "true" ]]; then
    CERT_FILE="$(python3 -c "import json; print(json.load(open('${CONF_FILE}')).get('api',{}).get('tls_cert_file',''))")"
    if [[ -f "${CERT_FILE}" ]]; then
      EXPIRY="$(openssl x509 -enddate -noout -in "${CERT_FILE}" 2>/dev/null | cut -d= -f2 || true)"
      echo -e "SSL Status  : ${GREEN}Valid${NC} (Expires: ${EXPIRY})"
    fi
  else
    echo -e "SSL Status  : ${YELLOW}HTTP (No TLS)${NC}"
  fi
  echo -e "\n${CYAN}Listening Sockets:${NC}"
  ss -tulpn | grep -E "nexuslink|:${PORT}\b" || true
  PROBE_CODE="$(curl -k -s -o /dev/null -w '%{http_code}' --max-time 4 "${SCHEME}://127.0.0.1:${PORT}${PATH_URL}" || echo '000')"
  echo -e "\nPanel Probe : HTTP ${PROBE_CODE}"
}

reconfigure_panel() {
  read -r -p "New Panel Port [8443]: " NP </dev/tty
  NP="${NP:-8443}"
  read -r -p "New Panel Path [/]: " NPATH </dev/tty
  NPATH="${NPATH:-/}"
  read -r -p "Admin Username [admin]: " NU </dev/tty
  NU="${NU:-admin}"
  read -r -s -p "New Admin Password (leave empty to keep unchanged): " NPASS </dev/tty
  echo ""
  ARGS=(--init-panel --panel-port "${NP}" --panel-path "${NPATH}" --admin-user "${NU}")
  [[ -n "${NPASS}" ]] && ARGS+=(--admin-pass "${NPASS}")
  "${BIN_PATH}" -c "${CONF_FILE}" "${ARGS[@]}"
  systemctl restart nexuslink
  show_status
}

issue_ssl() {
  read -r -p "Domain for Let's Encrypt SSL: " DOM </dev/tty
  DOM="$(echo "${DOM}" | xargs)"
  [[ -z "${DOM}" ]] && { echo "Domain is required."; return 1; }
  read -r -p "Email (optional): " EM </dev/tty
  EMAIL_ARG=(--register-unsafely-without-email)
  [[ -n "${EM}" ]] && EMAIL_ARG=(--email "${EM}")
  systemctl stop nexuslink
  if certbot certonly --standalone --non-interactive --agree-tos "${EMAIL_ARG[@]}" -d "${DOM}"; then
    IFS='|' read -r _ _ PORT PATH_URL ADMIN_USER _ <<< "$(get_panel_info)"
    "${BIN_PATH}" -c "${CONF_FILE}" --init-panel \
      --panel-port "${PORT}" \
      --panel-path "${PATH_URL}" \
      --admin-user "${ADMIN_USER}" \
      --panel-tls \
      --panel-cert "/etc/letsencrypt/live/${DOM}/fullchain.pem" \
      --panel-key "/etc/letsencrypt/live/${DOM}/privkey.pem"
    python3 - <<PY
import json
from pathlib import Path
p = Path("${CONF_FILE}")
cfg = json.loads(p.read_text(encoding="utf-8"))
cfg.setdefault("server", {})["domain"] = "${DOM}"
p.write_text(json.dumps(cfg, indent=2), encoding="utf-8")
PY
    systemctl start nexuslink
    echo -e "${GREEN}SSL issued and Web Panel updated!${NC}"
  else
    systemctl start nexuslink
    echo -e "${RED}SSL issuance failed.${NC}"
  fi
}

update_core() {
  TMP="$(mktemp -d)"
  curl -fsSL -o "${TMP}/nexuslink-server" "https://github.com/${REPO}/releases/latest/download/nexuslink-server-linux-amd64"
  install -m 0755 "${TMP}/nexuslink-server" "${BIN_PATH}"
  rm -rf "${TMP}"
  systemctl restart nexuslink
  echo -e "${GREEN}Updated to: $(${BIN_PATH} --version | head -n 1)${NC}"
}

case "${1:-}" in
  status)  show_status; exit 0 ;;
  start)   systemctl start nexuslink; show_status; exit 0 ;;
  stop)    systemctl stop nexuslink; exit 0 ;;
  restart) systemctl restart nexuslink; show_status; exit 0 ;;
  logs)    journalctl -u nexuslink -n 80 -f; exit 0 ;;
  ssl)     issue_ssl; exit 0 ;;
  panel)   reconfigure_panel; exit 0 ;;
  update)  update_core; exit 0 ;;
esac

while true; do
  echo ""
  echo -e "${CYAN}${BOLD}╔══════════════════════════════════════════════╗${NC}"
  echo -e "${CYAN}${BOLD}║         NexusLink Core Manager (nexus)       ║${NC}"
  echo -e "${CYAN}${BOLD}╚══════════════════════════════════════════════╝${NC}"
  echo "  1) Check Status, Web Panel URL & SSL Health"
  echo "  2) Start Core"
  echo "  3) Stop Core"
  echo "  4) Restart Core"
  echo "  5) Live Logs (journalctl)"
  echo "  6) Reconfigure Web Panel (Port / Path / Password)"
  echo "  7) Issue / Renew Real SSL Certificate (Let's Encrypt)"
  echo "  8) Open Core TUI Menu"
  echo "  9) Update Core Binary (Latest GitHub Release)"
  echo " 10) Uninstall NexusLink"
  echo "  0) Exit"
  read -r -p "Select an option [0-10]: " CHOICE </dev/tty
  case "${CHOICE}" in
    1) show_status ;;
    2) systemctl start nexuslink && echo -e "${GREEN}Started.${NC}" ;;
    3) systemctl stop nexuslink && echo -e "${YELLOW}Stopped.${NC}" ;;
    4) systemctl restart nexuslink && echo -e "${GREEN}Restarted.${NC}" ;;
    5) journalctl -u nexuslink -n 80 -f ;;
    6) reconfigure_panel ;;
    7) issue_ssl ;;
    8) "${BIN_PATH}" -c "${CONF_FILE}" -menu ;;
    9) update_core ;;
    10)
      read -r -p "Are you sure you want to uninstall NexusLink? [y/N]: " CONFIRM </dev/tty
      if [[ "${CONFIRM}" =~ ^[Yy]$ ]]; then
        systemctl disable --now nexuslink 2>/dev/null || true
        rm -f /etc/systemd/system/nexuslink.service "${BIN_PATH}" "${NEXUS_CMD:-/usr/local/bin/nexus}"
        systemctl daemon-reload
        echo "Uninstalled binary and service (config preserved in /etc/nexuslink)."
        exit 0
      fi
      ;;
    0) exit 0 ;;
    *) echo "Invalid selection." ;;
  esac
done
NEXUSEOF
chmod +x "${NEXUS_CMD}"

systemctl daemon-reload
systemctl enable --now nexuslink
sleep 2

echo ""
echo -e "${GREEN}${BOLD}✓ NexusLink v1.0.0 Installed & Running!${NC}"
echo -e "──────────────────────────────────────────────────────────"
echo -e " Web Panel URL  : ${BOLD}${SCHEME}://${DISPLAY_HOST}:${PANEL_PORT}${PANEL_PATH}${NC}"
echo -e " Admin Username : ${BOLD}${ADMIN_USER}${NC}"
echo -e " Admin Password : ${BOLD}${ADMIN_PASS}${NC}"
echo -e " Management CLI : Run '${BOLD}nexus${NC}' anytime"
echo -e "──────────────────────────────────────────────────────────"
"${NEXUS_CMD}" status
