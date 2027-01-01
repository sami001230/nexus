<div align="center">

<img src="./assets/social-preview.png" alt="NexusLink — Multi-Transport Encrypted Tunnel, P2P Mesh & Enterprise Panel" width="100%" />

# NexusLink

### Next-Generation Multi-Transport Encrypted Tunnel, P2P Mesh & Enterprise Web Panel

**Built for extreme network resilience, low-latency gaming, CDN & serverless survivability, and zero-config P2P meshing — across Linux, Windows, and Android.**

[![Latest Release](https://img.shields.io/github/v/release/sami001230/nexus?style=for-the-badge&color=008771&label=Latest%20Release)](https://github.com/sami001230/nexus/releases/latest)
[![Total Downloads](https://img.shields.io/github/downloads/sami001230/nexus/total?style=for-the-badge&color=2563eb&label=Downloads)](https://github.com/sami001230/nexus/releases)
[![Platforms](https://img.shields.io/badge/Platforms-Linux%20%7C%20Windows%20%7C%20Android-0ea5e9?style=for-the-badge)](https://github.com/sami001230/nexus/releases/latest)
[![Android Delta OTA](https://img.shields.io/badge/Android%20OTA-NXDELTA1%20Smart%20Patch-f59e0b?style=for-the-badge)](https://github.com/sami001230/nexus/releases/latest)
[![SHA-256 Verified](https://img.shields.io/badge/Integrity-SHA--256%20Verified-22c55e?style=for-the-badge)](./SECURITY.md)

**English** · [فارسی](./README.fa.md) · [العربية](./README.ar.md) · [Русский](./README.ru.md) · [中文](./README.zh.md)

**[Download `v3.2.4` →](https://github.com/sami001230/nexus/releases/latest)** &nbsp;|&nbsp; **[Visual Web Panel Guide (EN / FA) →](./docs/PANEL_GUIDE.md)** &nbsp;|&nbsp; **[Standalone Free Relays →](./standalone-relays/README.md)**

</div>

---

## Why Choose NexusLink?

Most tunnel tools rely on a single protocol that breaks the moment a network changes. **NexusLink** combines a full multi-transport Go core, a native Flutter client (Windows & Android), a zero-exposure web panel, and a Tailscale-compatible P2P Mesh into **one unified platform**:

| Pillar | What You Get |
| :--- | :--- |
| **Multi-Transport Core** | **XHTTP over CDN** (with optional Post-Quantum E2E), **StealthWG**, **StealthTCP**, **ShadowTLS**, **MieruStream**, **OLCRTC**, **H2MASQUE**, and **ShiroKhorshid** Clean-IP Edge — switch transports without changing apps. |
| **Blackout & DNS Survival (`Zeron`)** | Authoritative DNS tunnel with built-in CIDR scanner, automatic **DNS-over-TCP promotion** under heavy UDP loss, selective packet duplication, sustained volume pacing, and direct-IP fallback. |
| **Serverless & Free Relays (`XDrive` + Relays)** | Tunnel over **Google Drive (`XDrive Mux v5`)** with inline small-object metadata packing, or deploy zero-dependency scripts on **Cloudflare Workers**, **ArvanCloud Workers**, **Google Apps Script**, and **PHP/WordPress**. |
| **NexusMesh P2P Overlay** | Private virtual LAN (`100.64.0.0/10`) with **Symmetric NAT hole-punching**, batched **Split-HTTP DERP** fallback, DTLS-cloaked UDP relay, loop-free multi-hop forwarding, exit-node routing, and real-time diagnostics. |
| **Smart Android Delta OTA (`NXDELTA1`)** | In-app incremental binary patches (**33%–39% smaller** than full APKs), SHA-256 verified before install, signed with **APK Signature Scheme v2 + v3** (`targetSdkVersion=35`, 16KB page-aligned). |
| **Zero-Exposure Panel & 1-Command Deploy** | Automatic **Caddy HTTPS**, BBR kernel tuning, subscription link sync, Cloudflare Zero Trust support, decoy frontpage protection, and a built-in `/100` Stealth Self-Auditor. |

---

## Which Mode Fits Your Network?

| Scenario | Recommended Transport | Highlights |
| :--- | :--- | :--- |
| **Everyday Speed & Behind CDN** | **XHTTP (CDN)** | Streaming HTTP/2 behind CDN, Post-Quantum E2E option, high throughput & low detection. |
| **Low-Latency Gaming & Direct VPS** | **StealthWG / StealthTCP** | Multi-port UDP/TCP resilience, Strict SNI protection, fast keepalive & reconnect. |
| **Severe Disruption / Blackout** | **Zeron (DNS Tunnel)** | Built-in resolver scanner, auto DNS-over-TCP promotion, `A`-only `512B` compatibility. |
| **No VPS / Free Cloud Relay** | **XDrive / Workers / PHPBridge** | Zero-VPS operation via Google Drive (`Mux v5`), Cloudflare/ArvanCloud Workers, or WordPress. |
| **Private Team LAN / Remote Access** | **NexusMesh (P2P)** | Encrypted device-to-device mesh, NAT traversal, exit nodes, and LAN gaming/file sharing. |

---

## Quick Server Installation (Linux VPS — `amd64` & `arm64`)

Install the SHA-256 verified server binary, BBR sysctl optimization, Caddy automatic HTTPS, and the `nexus` CLI with **one command**:

```bash
curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh | sudo bash
```

### Common Install & Management Modes

| Mode | Command |
| :--- | :--- |
| **Domain + Automatic Caddy HTTPS** *(Recommended)* | `curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh \| sudo bash -s -- --domain panel.example.com` |
| **Domain + Custom Subscription Prefix** | `curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh \| sudo bash -s -- --domain panel.example.com --sub-path /nxfeed,/s` |
| **Fix Subscription `404` Behind Caddy** | `sudo nexus caddy-sync --sub-path /your-sub-prefix` |
| **Cloudflare Zero Trust Tunnel** | `curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh \| sudo bash -s -- --cf-token <TOKEN>` |
| **Unattended Defaults** | `curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh \| sudo bash -s -- --non-interactive` |
| **Update Server (SHA-256 + Auto-Rollback)** | `sudo nexus update` |

<details>
<summary><b>View <code>nexus</code> Management CLI &amp; Zero-Exposure Caddy Routing</b></summary>

```bash
nexus info        # Panel URL, active domain, subscription prefixes & service status
nexus status      # systemd status for nexuslink.service
nexus logs        # Live journalctl logs
nexus caddy-sync  # Repair/sync Caddy panel & subscription routes (prevents 404 / 502)
nexus restart     # Restart nexuslink cleanly
nexus update      # SHA-256 verified update with automatic .bak rollback
nexus uninstall   # Clean removal of service, binaries & managed configs
```

By design, **Zero-Exposure Routing** proxies only your secret panel path and configured subscription prefixes to `127.0.0.1:<PANEL_PORT>`; unauthenticated probes to `/api/*`, `/admin`, or `/login` receive a realistic static decoy page.

</details>

---

## What's New in `v3.2.4`

- **XDrive `Mux v5` Upgrade:** Inline small-object metadata packing (eliminates extra Drive download RTTs), per-device `clientID + runID` downlink isolation, generation-bound HKDF AEAD keys, embedded first-bytes on stream open, deferred non-blocking cleanup, and adaptive polling with `429`/`503` backoff.
- **Zeron DNS Tunnel Hardening (Zero-Regression):** Faster automatic **DNS-over-TCP** promotion under severe UDP packet loss with periodic UDP recovery probing, selective packet duplication for critical small control/retransmit frames, gentle sustained-volume pacing, and mutex-free hot-path I/O.
- **NexusMesh P2P Overlay Overhaul:** Batched Split-HTTP DERP uplink (`X-Edge-Batch: 1`), unicast `X-Edge-Target` routing, DTLS-cloaked `NXDR` UDP relay framing, winning-socket `bestConn` binding for symmetric NAT pinholes, paced Punchy spray waves, loop-free multi-hop `SelectForwardNextHop`, `LazyPeerManager` idle throttling, and dual-STUN diagnostics + live telemetry.
- **Core Transport Stability & Anti-DPI Hardening:** Upgraded `ShadowTLS` (Go TLS 1.3 donor pool + 3-strike cooldown softening), `PHPBridge` (`WriteDeadline` wakeup + idle session reaper), `MieruStream` (20s UDP NAT keepalive + HoL stall fix + `ControlSocketProtect`), `OLCRTC` (instant deadline wakeup + 15s/35s ICE timeouts), `StealthStream` (2.5s handshake + strict ASCII low-entropy validation), `Opulent`, and `StealthWG` (RFC 7983 DTLS record-length preservation).
- **Android Delta Patches (`NXDELTA1`):** Verified `v3.2.3 → v3.2.4` binary patches (**33.7%–39.4% smaller**) for all 4 Android APK variants.

---

## Downloads (`v3.2.4`)

All **20 verified release assets** are hosted on **[GitHub Releases (`v3.2.4`)](https://github.com/sami001230/nexus/releases/tag/v3.2.4)** with mandatory SHA-256 verification:

| Platform | Variant / Arch | Direct Download | Delta Patch (`v3.2.3 → v3.2.4`) |
| :--- | :--- | :--- | :--- |
| **Android** *(Recommended)* | `arm64-v8a` | [`nexuslink-android-arm64-v8a.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-arm64-v8a.apk) | [`arm64-v8a.nxdelta`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-arm64-v8a-v3.2.3-to-v3.2.4.nxdelta) *(39.4% smaller)* |
| **Android** *(32-bit ARM)* | `armeabi-v7a` | [`nexuslink-android-armeabi-v7a.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-armeabi-v7a.apk) | [`armeabi-v7a.nxdelta`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-armeabi-v7a-v3.2.3-to-v3.2.4.nxdelta) *(38.4% smaller)* |
| **Android** *(x86_64)* | `x86_64` | [`nexuslink-android-x86_64.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-x86_64.apk) | [`x86_64.nxdelta`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-x86_64-v3.2.3-to-v3.2.4.nxdelta) *(38.1% smaller)* |
| **Android** *(All Devices)* | `Universal` | [`nexuslink-android-universal.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-universal.apk) | [`universal.nxdelta`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-universal-v3.2.3-to-v3.2.4.nxdelta) *(33.7% smaller)* |
| **Windows Desktop** | `x64` | [`nexuslink-windows-x64.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-windows-x64.zip) | — |
| **Windows CLI Client** | `amd64` | [`nexuslink-client-windows-amd64.exe`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-client-windows-amd64.exe) | — |
| **Linux Server** | `amd64` | [`nexuslink-server-linux-amd64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-amd64.gz) | — |
| **Linux Server** | `arm64` | [`nexuslink-server-linux-arm64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-arm64.gz) | — |
| **Linux CLI Client** | `amd64` | [`nexuslink-client-linux-amd64`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-client-linux-amd64) | — |
| **OTA Manifest & Checksums** | All | [`core-manifest.json`](https://github.com/sami001230/nexus/releases/latest/download/core-manifest.json) · [`SHA256SUMS.txt`](https://github.com/sami001230/nexus/releases/latest/download/SHA256SUMS.txt) | LF-normalized, 100% verified |

### Verify SHA-256 Checksums

```bash
# Linux / macOS
sha256sum -c SHA256SUMS.txt --ignore-missing

# Windows PowerShell
Get-FileHash .\nexuslink-windows-x64.zip -Algorithm SHA256
```

---

## Standalone Free Relays (`standalone-relays/`)

Deploy zero-dependency relays on free or shared hosting without needing the full server binary:

- **PHP / WordPress (`NL-WP-v2`)**: [`standalone-relays/php/`](./standalone-relays/php/README.md) (`wp-bridge.php` — cPanel, DirectAdmin, Plesk, WordPress, Nginx/Caddy)
- **Cloudflare & ArvanCloud Edge Workers**: [`standalone-relays/workers/`](./standalone-relays/workers/README.md) (`cloudflare-worker.js`, `arvancloud-worker.js` — zero env vars required)
- **Google Apps Script (GAS & XDrive)**: [`standalone-relays/gas/`](./standalone-relays/gas/README.md) (`gas_relay_code.gs`, `xdrive_bridge_code.gs`)

---

## Security, Documentation & Community

- **Web Panel Visual Guide:** [docs/PANEL_GUIDE.md](./docs/PANEL_GUIDE.md)
- **Security Policy:** [SECURITY.md](./SECURITY.md)
- **Privacy Policy:** [PRIVACY.md](./PRIVACY.md)
- **Full Changelog:** [CHANGELOG.md](./CHANGELOG.md)
- **Bug Reports & Feature Requests:** [GitHub Issues](https://github.com/sami001230/nexus/issues)

<div align="center">

**If NexusLink helps keep you connected, consider giving this repository a ⭐ Star!**

</div>
