<div align="center">

<img src="./assets/social-preview.png" alt="NexusLink" width="100%" />

# NexusLink

**High-Performance Multi-Core Encrypted Tunnel, P2P Mesh & Enterprise Panel Platform**

[![Latest Release](https://img.shields.io/github/v/release/sami001230/nexus?style=for-the-badge&color=008771)](https://github.com/sami001230/nexus/releases/latest)
[![Platforms](https://img.shields.io/badge/Platforms-Linux%20%7C%20Windows%20%7C%20Android-0ea5e9?style=for-the-badge)](https://github.com/sami001230/nexus/releases/latest)
[![Checksum Verified](https://img.shields.io/badge/SHA--256-Verified-22c55e?style=for-the-badge)](./SECURITY.md)

**English** · [فارسی](./README.fa.md) · [Русский](./README.ru.md) · [中文](./README.zh.md) · [العربية](./README.ar.md)

</div>

---

## Quick Server Installation (Linux VPS)

One command installs the SHA-256 verified server binary, BBR sysctl tuning, Caddy HTTPS reverse proxy, and the `nexus` management CLI:

```bash
curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh | sudo bash
```

### Common Install & Repair Modes

| Mode | Command |
| :--- | :--- |
| **Domain + Automatic Caddy HTTPS** *(recommended)* | `curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh \| sudo bash -s -- --domain panel.example.com` |
| **Domain + Custom Subscription Prefix** | `curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh \| sudo bash -s -- --domain panel.example.com --sub-path /nxfeed,/s` |
| **Fix Subscription `404` Behind Caddy** | `sudo nexus caddy-sync --sub-path /your-sub-prefix` |
| **Cloudflare Zero Trust Tunnel** | `curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh \| sudo bash -s -- --cf-token <TOKEN>` |
| **Unattended Defaults** | `curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh \| sudo bash -s -- --non-interactive` |
| **Update Server Binary (with auto-rollback)** | `sudo nexus update` |

### Fixing Subscription `404` Behind Caddy

By design, **Zero-Exposure Routing** proxies only your secret panel path and configured subscription prefixes to `127.0.0.1:<PANEL_PORT>`; bare `/api/*`, `/admin`, and `/login` hit a decoy status page to prevent active probing.

If a subscription URL returns `404` after installing with `--domain`, sync your active subscription prefix into Caddy:

```bash
sudo nexus caddy-sync --sub-path /nxfeed,/your-prefix
```

`nexus caddy-sync` reads `/etc/nexuslink/config.json`, auto-detects HTTP vs. HTTPS backend mode (preventing `502 Bad Gateway`), validates `/etc/caddy/Caddyfile`, and reloads Caddy cleanly.

### Management CLI (`nexus`)

```bash
nexus info        # Panel URL, active domain, subscription prefixes & service status
nexus status      # systemd status for nexuslink.service
nexus logs        # Live journalctl logs
nexus caddy-sync  # Repair/sync Caddy panel & subscription routes
nexus restart     # Restart nexuslink cleanly
nexus update      # SHA-256 verified update with automatic .bak rollback
nexus uninstall   # Clean removal of service, binaries & managed configs
```

---

## What's New in `v3.2.0`

- **Security & Cryptography:** Upgraded Zeron DNS Pico/Nano framing to ChaCha20 with 64-bit HMAC-SHA256 authentication and random-seeded nonces; fail-closed SSH host-key verification by default; hardened `nexusnaive` with bounded GCM nonce replay cache, cached AEAD, uTLS Chrome handshake, and mux mutex guards.
- **Core & Mesh Stability:** Fixed `singboxengine` UDP/QUIC cleanup and TUIC IPv4/IPv6/domain address framing; fixed Mesh LAN E2E file transfer discovery and chunk fanout fallback; capped `mierustream` handshake concurrency and `stealthstream` accept channel wait.
- **Android & Windows:** Android `targetSdkVersion=35`, 16KB page-aligned native libraries, APK Signature Scheme v2+v3, legacy native library extraction (`extractNativeLibs="true"`), and IPv6 TUN blackhole prevention; Windows GUI manifest updated to `asInvoker` (no forced UAC for proxy mode).
- **Flutter Client:** Non-destructive atomic subscription updates (parse/validate before database transaction), 5 MiB subscription body cap, `http`/`https` allowlist for notice URLs, improved light-mode contrast, and protocol-switch state cleanup.
- **Standalone Relays & Web Panel:** Mandatory `ts`+`nonce` replay protection, benign HTML `doGet` decoys, IPv6 SSRF guards, and 2 MiB XDrive chunk caps; synced `Chrome/134` worker UA; fixed Anti-DPI visual preset persistence, plaintext `socks`/`http` scoring, 24h IP ban duration, cookie-only auth, CSPRNG secrets, FA/RTL translations, and toast positioning.

---

## Downloads (`v3.2.0`)

All release assets are published on **[GitHub Releases](https://github.com/sami001230/nexus/releases/latest)** with mandatory integrity files:

| Platform | Architecture | Asset |
| :--- | :--- | :--- |
| **Android** *(Recommended)* | `arm64-v8a` | [`nexuslink-android-arm64-v8a.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-arm64-v8a.apk) |
| **Android** *(32-bit ARM)* | `armeabi-v7a` | [`nexuslink-android-armeabi-v7a.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-armeabi-v7a.apk) |
| **Android** *(x86_64)* | `x86_64` | [`nexuslink-android-x86_64.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-x86_64.apk) |
| **Android** *(All Devices)* | `Universal` | [`nexuslink-android-universal.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-universal.apk) |
| **Windows Desktop** | `x64` | [`nexuslink-windows-x64.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-windows-x64.zip) |
| **Windows CLI Client** | `amd64` | [`nexuslink-client-windows-amd64.exe`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-client-windows-amd64.exe) |
| **Linux Server** | `amd64` | [`nexuslink-server-linux-amd64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-amd64.gz) |
| **Linux Server** | `arm64` | [`nexuslink-server-linux-arm64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-arm64.gz) |
| **Linux CLI Client** | `amd64` | [`nexuslink-client-linux-amd64`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-client-linux-amd64) |
| **OTA Manifest & Checksums** | All | [`core-manifest.json`](https://github.com/sami001230/nexus/releases/latest/download/core-manifest.json) · [`SHA256SUMS.txt`](https://github.com/sami001230/nexus/releases/latest/download/SHA256SUMS.txt) |

### Verify SHA-256 Checksums

```bash
# Linux / macOS
sha256sum -c SHA256SUMS.txt --ignore-missing

# Windows PowerShell
Get-FileHash .\nexuslink-windows-x64.zip -Algorithm SHA256
```

---

## Standalone Free Relays (`standalone-relays/`)

Ready-to-deploy, zero-dependency relay scripts that run without the full server binary:

- **PHP / WordPress (`NL-WP-v2`)**: [`standalone-relays/php/`](./standalone-relays/php/README.md) (`wp-bridge.php`)
- **Cloudflare & ArvanCloud JS Workers**: [`standalone-relays/workers/`](./standalone-relays/workers/README.md) (`cloudflare-worker.js`, `arvancloud-worker.js`)
- **Google Apps Script (GAS & XDrive)**: [`standalone-relays/gas/`](./standalone-relays/gas/README.md) (`gas_relay_code.gs`, `xdrive_bridge_code.gs`)

---

## Security, Privacy & Changelog

- **Security Policy:** [SECURITY.md](./SECURITY.md)
- **Privacy Policy:** [PRIVACY.md](./PRIVACY.md)
- **Release Notes:** [CHANGELOG.md](./CHANGELOG.md)
- **Support & Bug Reports:** [GitHub Issues](https://github.com/sami001230/nexus/issues)
