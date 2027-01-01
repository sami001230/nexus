# Changelog

All notable binary releases of **NexusLink** are documented in this file.

## [v3.2.4] - 2027-01-01

### Added & Upgraded
- **XDrive `Mux v5`:** Added `inline_small_objects` Drive metadata packing, per-device `clientID + runID` downlink namespacing, generation-bound HKDF AEAD keys, embedded first-bytes on stream open, deferred non-blocking cleanup loop, and adaptive polling window with `429`/`503` backoff.
- **Zeron DNS Tunnel Hardening (Zero-Regression):** Faster DNS-over-TCP promotion under heavy UDP loss with automatic UDP recovery probing, selective packet duplication for critical small control/retransmit frames, sustained-volume pacing, and mutex-free hot-path I/O.
- **NexusMesh P2P Overlay Overhaul:** Batched Split-HTTP DERP uplink (`X-Edge-Batch: 1`), unicast `X-Edge-Target` forwarding, DTLS-cloaked `NXDR` UDP relay framing, winning-socket `bestConn` binding for symmetric NAT, paced Punchy spray waves, loop-free multi-hop `SelectForwardNextHop`, `LazyPeerManager` idle throttling, and dual-STUN diagnostics + live telemetry.
- **Core Transport Stability & Anti-DPI Hardening:** Upgraded `ShadowTLS` (Go TLS 1.3 donor pool + 3-strike cooldown softening), `PHPBridge` (`WriteDeadline` wakeup + idle session reaper), `MieruStream` (20s UDP NAT keepalive + HoL stall fix + `ControlSocketProtect`), `OLCRTC` (instant deadline wakeup + 15s/35s ICE timeouts), `StealthStream` (2.5s handshake + strict ASCII low-entropy validation), `Opulent`, and `StealthWG` (RFC 7983 DTLS record-length preservation).
- **Android Delta Patches (`NXDELTA1`):** Verified `v3.2.3 → v3.2.4` binary patches (**33.7%–39.4% smaller**) for all 4 Android APK variants.

---

## [v3.2.3] - 2027-01-01

### Added & Fixed
- **Strict SNI Rejection (`GetCertificate`):** Active probing with direct IP or mismatched SNI on StealthTCP, XHTTP, WSS, and H2MASQUE is rejected with zero certificate leak.
- **Core Transport Stability:** Hardened StealthWG UDP keepalives & port rotation, XHTTP HTTP/2 recovery & zombie reaper, StealthTCP idle keepalive, ShadowTLS handshake semaphore DoS protection, and CDN anti-filtering hardening.
- **Android Delta OTA (`NXDELTA1`):** Introduced verified incremental APK binary patching (`v3.2.2 → v3.2.3`).

---

## [v2.1.1] - 2026-12-22

### Added
- **Smart Caddy Subscription Routing (`--sub-path` & `--fix-caddy`):** Automatically reads configured subscription prefixes from `/etc/nexuslink/config.json` (plus optional `--sub-path /prefix1,/prefix2`) and proxies them alongside the secret panel path while keeping bare `/api/*`, `/admin`, and `/login` behind the decoy page.
- **`nexus caddy-sync` CLI Command:** One-command repair/sync for Caddy routes on existing servers with automatic backend HTTP/HTTPS detection (eliminates subscription `404` and backend TLS `502` errors).
- **Automatic Update Rollback:** `--update` now preserves `${BIN_DST}.bak` and restores it automatically if `nexuslink.service` fails to restart.

### Fixed
- **`install.sh` Reliability & Safety:** Replaced leaking `trap RETURN` with centralized `EXIT` cleanup, made SHA-256 verification CRLF-safe, replaced binary `grep` with `LC_ALL=C od` ELF detection, enforced `python3` for safe loopback binding, normalized `PANEL_PATH`, suppressed Caddy `Server` header, and reported `cloudflared service install` errors.
- **`Dockerfile` & Benchmarks:** Made Dockerfile SHA-256 lookup CRLF-safe; guarded `ping` under `set -e` in `benchmarks/run_benchmark.sh` and removed unused `math` import.
- **Documentation Sync:** Updated `README.md`, `README.fa.md`, and multilingual READMEs to `v2.1.1` with exact release download links and Caddy troubleshooting.

---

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
