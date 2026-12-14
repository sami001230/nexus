# Changelog

All notable binary releases of **NexusLink** are documented in this file.

## [v1.0.6] - 2026-12-14

### Added
- **Core-Only OTA Update System (`core-manifest.json`):** Update only the NexusLink Go core binary inside Windows and Linux desktop clients with mandatory SHA-256 verification — no full app reinstall required.
- **Standalone Android Core Packages:** Published `.so.gz` core archives (`arm64`, `armv7`, `x86_64`) alongside all 4 signed APKs.
- **Docker & Docker Compose Support:** Added multi-arch `Dockerfile` (`amd64`, `arm64`, `armv7`, `386`) and `docker-compose.yml` for self-hosted deployments.
- **Reproducible Benchmark Suite:** Added [`benchmarks/run_benchmark.sh`](./benchmarks/run_benchmark.sh) and [`benchmarks/METHODOLOGY.md`](./benchmarks/METHODOLOGY.md).
- **Public QA CI & Issue Templates:** Added GitHub Actions ShellCheck, `docker-compose` validation, and release-link verification workflows.

### Fixed
- **Synchronized Version Stamping:** Fixed remaining `v1.0.0` version badges in the desktop Home header and Go core startup logs (`-X main.Version`).
- **`install.sh` Hardening:** Added full `armv7` and `386` architecture detection, strict flag argument validation, `handle` (preserving panel path) in Caddy, `127.0.0.1` loopback panel binding + TLS fallback in `--domain` mode, SHA-256 verified Caddy/`cloudflared` downloads, and complete `nexus uninstall` cleanup.

---

## [v1.0.5] - 2026-12-14

### Added
- **Full Cross-Platform Server + Client Matrix (20 Binaries + `SHA256SUMS.txt`):**
  - **Linux:** Server & CLI Client for `amd64`, `arm64`, `armv7`, `386` + Linux x64 Desktop GUI (`nexuslink-linux-x64.tar.gz`).
  - **Windows:** Clean Desktop GUI (`nexuslink-windows-x64.zip` with single root `NexusLink.exe` launcher and all DLLs neatly organized inside `app/`) + Server & CLI Client for `amd64`, `arm64`, `386`.
  - **Android:** All ABI splits (`arm64-v8a`, `armeabi-v7a`, `x86_64`) + `universal` APK.
- **Android Experience Upgrade:** Home screen toggle widget, rich notification disconnect/reconnect controls, Quick Settings tile sync, and QR smart import sheet.

---

## [v1.0.4] - 2026-12-14

### Added
- **P2P Mesh & MagicDNS:** Local `.nexus.ts.net` and `.nexus.local` hostname resolution with Tailscale LocalAPI compatibility (`/localapi/v0/status`, `/whois`, `/prefs`).
- **Glassmorphism Web Panel:** Redesigned executive dashboard, OWASP security headers, and automated setup wizard.

---

## [v1.0.3] - 2026-12-14

### Added
- **Mandatory SHA-256 Verification in `install.sh`** and restored **`/usr/local/bin/nexus` Management CLI**.
- **SSH & Cloudflare Zero Trust Tunnel Suite (`ssh://`, `ssh-cf://`)** and **Low-Jitter EWMA Gaming DNS Engine**.
- **Security & Privacy Documentation:** Added `SECURITY.md`, `PRIVACY.md`, and multilingual READMEs.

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
