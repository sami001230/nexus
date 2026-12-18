# NexusLink

**High-Performance, Multi-Core Encrypted Tunnel, P2P Mesh & Enterprise Panel Platform**

[![Latest Release](https://img.shields.io/github/v/release/sami001230/nexus?style=flat-square&color=008771)](https://github.com/sami001230/nexus/releases/latest)
[![Platforms](https://img.shields.io/badge/Platforms-Windows%20%7C%20Android%20%7C%20Linux%20%7C%20macOS%20%7C%20Router-0ea5e9?style=flat-square)](https://github.com/sami001230/nexus/releases/latest)
[![Checksum Verified](https://img.shields.io/badge/SHA256-Verified-22c55e?style=flat-square)](https://github.com/sami001230/nexus/releases/latest)

---

## Overview

**NexusLink** is a unified, cross-platform networking suite combining a single-binary multi-engine server & client core, a modern **4-language Web Panel (`EN` / `FA` / `AR` / `RU`)**, a **multilingual Telegram Admin Bot**, and native **Windows, Android, Linux, and macOS** desktop/mobile clients.

> **Note:** This public repository distributes **verified, official release binaries, checksums (`SHA256SUMS.txt`), OTA core manifests (`core-manifest.json`), and user documentation**.

---

## Key Highlights (`v2.0.0`)

### 1. Unified 5-Engine Multi-Core Architecture (Single Binary)
- **Native NexusLink Core:** Low-latency multiplexed transport suite (`nexus://`, `opulent://`, `stealthtcp://`, `stealthwg://`, `stealthstream://`, `h2masque://`, `shadowtls://`, `xhttp://`, `zeron://`, `ssh://`, `ssh-tls://`, `ssh-cf://`).
- **Embedded Xray-core (`26.3.27`):** Full native support for `VLESS`, `VMess`, `Trojan`, `Shadowsocks-2022`, `REALITY`, `XHTTP`, `gRPC`, `WebSocket`, `HTTPUpgrade`, and raw Xray JSON configs with tuned TCP keepalive and zero-stall routing.
- **In-Process Sing-box Engine:** Native support for `Hysteria2` (`hy2://` + Salamander), `TUIC v5` (`tuic://` + BBR/0-RTT), `AnyTLS` (`anytls://`), and Sing-box JSON profiles.
- **Userspace WireGuard & AmneziaWG `v1.5+`:** Zero-driver userspace execution for `wg://`, `wireguard://`, `awg://`, `amneziawg://`, and standard `.conf` profiles.
- **Userspace OpenVPN `2.6`:** Modern `.ovpn` profiles (`AES-256-GCM` / `CHACHA20-POLY1305` / `TLS-Crypt`) over TCP & UDP.
- **Multi-Connection SSH Pool:** Eliminates single-connection head-of-line blocking with isolated per-slot health supervision and live upload/download telemetry.
- **Tailscale-Style P2P Mesh:** Built-in `100.64.0.0/10` overlay, MagicDNS, and exit-node routing.

### 2. Enterprise Web Panel v4 (`EN` / `FA` / `AR` / `RU`)
- Full RTL/LTR support, live bandwidth charts, SSL Certificate Vault, and Protocol Advisor (`/10`).
- **Marzban-Style Dynamic Subscription Remarks & Status Info Nodes:** Live variable studio (`{USERNAME}`, `{EXPIRE_DATE}`, `{DAYS_LEFT}`, `{USED_TRAFFIC}`, `{DATA_LIMIT}`, `{REMAINING_TRAFFIC}`, `{PROTOCOL}`, `{STATUS_EMOJI}`) with real-time client preview.
- **In-App Announcements:** Send broadcast or per-user messages from the Web Panel or Telegram Bot directly into client apps.
- **Zero-Fingerprint Randomized Endpoints:** Cryptographically random subscription paths, 192-bit opaque user tokens, one-click hot rotation, and per-IP rate limiting.
- **Subscription Portal v4:** One-click deep-link import (`nexuslink://import`), Clash YAML, Sing-box JSON, and Base64/plain exports.

### 3. Multilingual Interactive Telegram Admin Bot (`EN` / `FA` / `AR` / `RU`)
- Manage server status, users (create, toggle, renew +30d, add quota, reset traffic, rotate token), inbounds, stealth audits, in-app broadcasts, and instant/scheduled config backups directly from Telegram.

### 4. Modern Cross-Platform Client App (Android, Windows, Linux, macOS)
- Live download progress bar with SHA-256 verification and automatic Android `Install unknown apps` permission resume.
- Independent OTA core updates via `core-manifest.json`.
- Android Home Widget, Quick Settings Tile, Kill Switch, and universal clipboard/QR/deep-link importer.

---

## Quick Server Installation (Linux VPS)

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh)
```

### Server Management CLI (`nexus`)
After installation, manage your server with:

```bash
nexus status      # Service health & active ports
nexus info        # Panel URL, credentials & domains
nexus logs        # Live systemd journal logs
nexus update      # SHA-256 verified update to latest release
nexus backup      # Create a clean configuration backup
nexus ssl         # Manage SSL certificates
nexus restart     # Restart nexuslink.service cleanly
nexus menu        # Interactive management menu
```

---

## Supported Platforms & Downloads

Download the latest release from **[Releases](https://github.com/sami001230/nexus/releases/latest)**:

| Platform | Architecture | Artifact |
| :--- | :--- | :--- |
| **Android** | ARM64 (`arm64-v8a`) | `nexuslink-android-arm64-v8a.apk` |
| **Android** | Universal / ARMv7 / x86_64 | `nexuslink-android-*.apk` |
| **Windows** | `x86_64` | `nexuslink-windows-x64.zip` / `nexuslink-windows-setup.exe` |
| **Linux Server & Client** | `amd64`, `arm64`, `armv7`, `386`, `mips*` | `nexuslink-server-linux-*`, `nexuslink-client-linux-*` |
| **macOS** | Apple Silicon (`arm64`) & Intel (`amd64`) | `nexuslink-client-darwin-*` |
| **Checksums & OTA** | All | `SHA256SUMS.txt`, `core-manifest.json` |

### Verifying Downloads (SHA-256)

```bash
# Linux / macOS
sha256sum -c SHA256SUMS.txt --ignore-missing

# Windows PowerShell
Get-FileHash .\nexuslink-windows-x64.zip -Algorithm SHA256
```

---

## Security & Support

- All official binaries are reproducibly built via automated CI and signed with `SHA256SUMS.txt`.
- Report issues or download questions via [GitHub Issues](https://github.com/sami001230/nexus/issues).
