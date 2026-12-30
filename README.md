<div align="center">

<img src="./assets/social-preview.png" alt="NexusLink" width="100%" />

# NexusLink

**High-Performance Multi-Core Encrypted Tunnel, P2P Mesh & Enterprise Panel Platform**

[![Latest Release](https://img.shields.io/github/v/release/sami001230/nexus?style=for-the-badge&color=008771)](https://github.com/sami001230/nexus/releases/latest)
[![Platforms](https://img.shields.io/badge/Platforms-Linux%20%7C%20Windows%20%7C%20Android-0ea5e9?style=for-the-badge)](https://github.com/sami001230/nexus/releases/latest)
[![Checksum Verified](https://img.shields.io/badge/SHA--256-Verified-22c55e?style=for-the-badge)](./SECURITY.md)

**English** · [فارسی](./README.fa.md) · [Русский](./README.ru.md) · [中文](./README.zh.md) · [العربية](./README.ar.md)

**[Web Panel Visual Guide (EN / FA) →](./docs/PANEL_GUIDE.md)**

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

## What's New in `v3.2.2`

- **Zeron Apocalypse National-Intranet (NIN) Resilience:** Hardened mid-stream failover and poisoned-resolver quarantine so tunnels stay alive when primary resolvers are killed mid-transfer, public DNS is blocked, and recursive resolvers enforce strict `A`-only `512B` limits with `0x20` case scrambling, packet loss, and sinkhole injection. Fixed `promoteResolverToPrimary`, E2E AEAD validation on local stub resolvers, adaptive cooldown recovery, and `BackupResolvers` loopback isolation.
- **Zeron All-Iran CIDR Scanner & Automatic Direct-IP Fallback:** Sweeps all 91 deduplicated Iran IPv4 CIDR ranges (`TargetASN: "all"`, `PhaseMode: "both"`) excluding blocked foreign public DNS (`8.8.8.8`, `1.1.1.1`, etc.); automatically falls back to direct IP (Stealth L7 zero-SNI TLS, then UDP/TCP `:53`) when recursive DNS fails outside blackout mode; verified end-to-end across all 7 record types (`a`, `aaaa`, `txt`, `cname`, `mx`, `srv`, `auto`).
- **ShiroKhorshid Double-Verified Clean-IP Scanner:** Added a second TLS confirmation handshake inside `ScanUntilTarget` to eliminate transient/flaky edges (**100.0%** re-dial success rate across 3 live rounds) and expanded `IsDomesticOrBanned` to exclude `217.218.0.0/16` and additional domestic ISP prefixes so only genuine international CDN edge IPs are selected.
- **Proprietary XHTTP Over CDN & Zero-Env Edge Workers:** Full streaming XHTTP transport support behind CDNs (flush-safe, post-quantum E2E option), plus simplified zero-environment-variable `WORKER_CONFIG` deployment for standalone Cloudflare and ArvanCloud workers.
- **Cross-Platform Integrity:** Android `targetSdkVersion=35`, 16KB page-aligned native libraries, APK Signature Scheme v2+v3; Windows x64 desktop bundle & CLI; Linux `amd64`/`arm64` server binaries with LF-normalized `SHA256SUMS.txt` and `core-manifest.json`.

---

## Downloads (`v3.2.2`)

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
