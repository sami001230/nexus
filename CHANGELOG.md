# Changelog

All notable binary releases of **NexusLink** are documented in this file.

## [v1.0.5] - 2026-12-14

### Added
- **Full Cross-Platform Server + Client Matrix (20 Binaries + SHA256SUMS):**
  - **Linux:** Server & CLI Client for `amd64`, `arm64`, `armv7`, `386` + Full Linux Desktop GUI (`nexuslink-linux-x64.tar.gz`).
  - **Windows:** Clean Desktop GUI (`nexuslink-windows-x64.zip` with single root `NexusLink.exe` launcher and all DLLs neatly organized in `app/`) + Server & CLI Client for `amd64`, `arm64`, `386`.
  - **Android:** All ABI splits (`arm64-v8a`, `armeabi-v7a`, `x86_64`) + `universal` APK.
- **Android Experience Upgrade:** Home screen toggle widget, rich disconnect/reconnect notification actions, Quick Settings tile sync, and QR smart import sheet.
- **P2P Mesh & MagicDNS:** Local `.nexus.ts.net` / `.nexus.local` hostname resolution and low-latency encrypted mesh networking.
- **Glassmorphism Web Panel:** Redesigned executive dashboard, hardened security headers, and automated setup wizard.
- **Synchronized Version Stamping:** Consistent version metadata across Windows, Linux, Android, and Web Panel.

---

## [v1.0.3] - 2026-12-14

### Added
- **Full Cross-Platform Release Matrix:** Published `linux-amd64`, `linux-arm64`, `windows-x64`, `android-arm64-v8a`, and `android-universal` binaries together in a single verified release.
- **Mandatory SHA-256 Verification in `install.sh`:** The installer now fetches `SHA256SUMS.txt` and aborts installation if any binary checksum is missing or mismatched.
- **`nexus` Management CLI (`/usr/local/bin/nexus`):** Restored interactive and subcommand CLI (`status`, `info`, `logs`, `restart`, `start`, `stop`, `update`, `uninstall`).
- **SSH & Cloudflare Zero Trust Tunnel Suite:** Full support for `ssh://` (password, Ed25519/RSA/ECDSA key, key+password MFA) and `ssh-cf://` (SSH over Cloudflare Zero Trust WebSocket).
- **Low-Jitter Gaming DNS Engine:** EWMA jitter-aware resolver selection with sticky pinning for stable gaming latency.
- **Security & Privacy Documentation:** Added `SECURITY.md`, `PRIVACY.md`, and per-artifact VirusTotal verification links.

### Security & Fixes
- **Firewall Lockdown in Domain Mode:** `install.sh` now closes the external panel port in UFW/firewalld/iptables when `--domain` is set, exposing the Web Panel exclusively over Caddy HTTPS (`:443`).
- **Improved Edge Scanner & Auto-Connect:** Higher default latency tolerance, zero backward progress jumps, and faster single-click tunnel establishment.
- **Redesigned Desktop/Mobile Profile Editor:** Cleaner visual configuration view alongside URI & raw JSON inspection.

---

## [v1.0.2] - 2026-12-13

### Added
- Automated Caddy HTTPS reverse proxy and optional Cloudflare Zero Trust (`--cf-token`) setup in `install.sh`.
- Atomic binary replacement (`install -m 755`) and `.gz` release asset support.

---

## [v1.0.1] - 2026-12-08

### Added
- Initial multi-platform release pipeline and Web Control Panel improvements.

---

## [v1.0.0] - 2026-12-02

### Added
- Initial closed-source release of NexusLink server, Web Control Panel, Windows client, and Android APK.
