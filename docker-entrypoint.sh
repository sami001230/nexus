#!/usr/bin/env bash
set -euo pipefail

CONFIG_FILE="/etc/nexuslink/config.json"
CERT_DIR="/etc/nexuslink/certs"
TLS_CERT="${CERT_DIR}/panel_cert.pem"
TLS_KEY="${CERT_DIR}/panel_key.pem"

mkdir -p /etc/nexuslink "$CERT_DIR"

if [[ ! -f "$CONFIG_FILE" ]]; then
  PASS="${ADMIN_PASS:-}"
  if [[ -z "$PASS" ]]; then
    PASS="$(openssl rand -base64 24 | tr -dc 'A-Za-z0-9' | head -c 16)"
    echo "[NexusLink Docker] Generated Admin Password: ${PASS}"
  fi
  if [[ ! -f "$TLS_CERT" || ! -f "$TLS_KEY" ]]; then
    openssl ecparam -genkey -name prime256v1 -out "$TLS_KEY" 2>/dev/null
    openssl req -new -x509 -sha256 -key "$TLS_KEY" -out "$TLS_CERT" -days 3650 \
      -subj "/CN=nexuslink.local" >/dev/null 2>&1
    chmod 600 "$TLS_KEY"
  fi
  /usr/local/bin/nexuslink-server \
    --config "$CONFIG_FILE" \
    --init-panel \
    --panel-port "${PANEL_PORT:-8443}" \
    --panel-path "${PANEL_PATH:-/nx-panel}" \
    --admin-user "${ADMIN_USER:-admin}" \
    --admin-pass "$PASS" \
    --panel-tls --panel-cert "$TLS_CERT" --panel-key "$TLS_KEY"
  chmod 600 "$CONFIG_FILE"
fi

exec /usr/local/bin/nexuslink-server --config "$CONFIG_FILE" --daemon
