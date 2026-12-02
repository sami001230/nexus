<div align="center">

# NexusLink `v1.0.0`

**Next-Generation Multi-Transport Anti-DPI VPN, Zeron DNS Tunnel & P2P Mesh Platform**

[![Release](https://img.shields.io/badge/Release-v1.0.0-10B981?style=for-the-badge&logo=github)](https://github.com/sami001230/nexus/releases/tag/v1.0.0)
[![License](https://img.shields.io/badge/License-Closed--Source%20Proprietary-EF4444?style=for-the-badge)](LICENSE)
[![Platforms](https://img.shields.io/badge/Platforms-Windows%20%7C%20Android%20%7C%20Linux-3B82F6?style=for-the-badge)](https://github.com/sami001230/nexus/releases)
[![Changelog](https://img.shields.io/badge/Changelog-v1.0.0-6366F1?style=for-the-badge)](CHANGELOG.md)

**Languages:** **English** | [فارسی (Persian)](README.fa.md) | [Русский (Russian)](README.ru.md)

</div>

---

## Downloads (`v1.0.0`)

> All release binaries are hosted on **[GitHub Releases](https://github.com/sami001230/nexus/releases/tag/v1.0.0)** (clean repository with zero source files).

| Platform | Package | Download |
| :--- | :--- | :--- |
| **Windows x64 (GUI + Core)** | Portable App + `nexuslink-client.exe` | [![Download Windows](https://img.shields.io/badge/Download-Windows_x64_.zip-0078D6?style=flat-square&logo=windows)](https://github.com/sami001230/nexus/releases/download/v1.0.0/NexusLink-Windows-x64-v1.0.0.zip) |
| **Android (Signed Release)** | Universal APK (`arm64-v8a`, `armeabi-v7a`, `x86_64`) | [![Download Android](https://img.shields.io/badge/Download-Android_.apk-3DDC84?style=flat-square&logo=android&logoColor=white)](https://github.com/sami001230/nexus/releases/download/v1.0.0/NexusLink-Android-v1.0.0.apk) |
| **Windows CLI** | Standalone CLI Client (`amd64`) | [![Download Windows CLI](https://img.shields.io/badge/Download-CLI_.exe-4B5563?style=flat-square)](https://github.com/sami001230/nexus/releases/download/v1.0.0/nexuslink-client-windows-amd64.exe) |
| **Linux Server** | Standalone Server + Embedded Web Panel (`amd64`) | [![Download Linux Server](https://img.shields.io/badge/Download-Linux_Server-F59E0B?style=flat-square&logo=linux&logoColor=white)](https://github.com/sami001230/nexus/releases/download/v1.0.0/nexuslink-server-linux-amd64) |
| **Checksums** | SHA-256 Verification Hashes | [![SHA256](https://img.shields.io/badge/Verify-SHA256SUMS.txt-111827?style=flat-square)](https://github.com/sami001230/nexus/releases/download/v1.0.0/SHA256SUMS.txt) |

View full release notes in **[CHANGELOG.md](CHANGELOG.md)** or visit **[GitHub Releases](https://github.com/sami001230/nexus/releases)**.

---

## Key Capabilities

- **Web Control Panel (Default Management Interface)**: Built-in native Go Web Panel with role-based access, live traffic telemetry, inbound toggles, user/subscription management, and custom URL path + Let's Encrypt HTTPS.
- **Anti-DPI Multi-Transport Engine**: `StealthWG`, `StealthTCP`, `Opulent (Hybrid TCP+UDP)`, `XHTTP`, `WSS`, `ShadowTLS v3`, `H2MASQUE`, `OLCRTC`, and **Zeron DNS Tunnel**.
- **Low-Jitter Pacing**: Hardware-friendly packet pacing enabled by default for stable upload/download throughput.
- **P2P Mesh & Gaming Bridge**: Direct encrypted P2P rooms, chat, file transfer, and L3/L2 gaming LAN bridge.
- **Hardened Subscriptions**: High-entropy `/sub/<sub_id>` endpoints exposing only active, enabled transports.

---

## Server Quick Install (One-Line Installer)

Run as `root` on Ubuntu / Debian (`x86_64` / `amd64`):

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh)
```

### What the Installer Wizard Configures Automatically
1. **Downloads & Verifies** `nexuslink-server-linux-amd64` against `SHA256SUMS.txt` from GitHub Releases.
2. **Interactive Web Panel Wizard** (Default control plane):
   - **Panel Port** (e.g. `8443`)
   - **Panel URL Path** (e.g. `/` or `/panel/`)
   - **Admin Username & Password** (auto-generates a strong password if left blank)
   - **Domain & Real Valid SSL**: Verifies DNS `A` record against your server IP and automatically obtains a valid **Let's Encrypt** TLS certificate via `certbot`.
3. **Systemd Service (`nexuslink.service`)** & **Live Health Check**: Starts the core daemon, checks listening sockets, verifies SSL expiry, and probes the Web Panel endpoint.
4. **Installs Global `nexus` Command**: Manage your server anytime by simply typing `nexus`!

---

## Server Management with `nexus`

After installation, type `nexus` anywhere in your terminal to open the interactive control menu:

```bash
nexus
```

Or run direct subcommands:

| Command | Description |
| :--- | :--- |
| `nexus status` | Check service health, Web Panel URL, SSL expiry, and open ports |
| `nexus restart` | Restart the NexusLink core service |
| `nexus logs` | Stream live systemd logs (`journalctl -u nexuslink -f`) |
| `nexus panel` | Reconfigure Web Panel Port, URL Path, or Admin credentials |
| `nexus ssl` | Issue or renew a Let's Encrypt SSL certificate for your domain |
| `nexus update` | Download and apply the latest `v1.x` binary from GitHub Releases |

> **Default Workflow:** Open your configured Web Panel URL (`https://your-domain:8443/your-path/`) in any browser to manage inbounds, users, quotas, and subscription links.

---

## Client Setup (Windows & Android)

### Windows
1. Download **[NexusLink-Windows-x64-v1.0.0.zip](https://github.com/sami001230/nexus/releases/download/v1.0.0/NexusLink-Windows-x64-v1.0.0.zip)** and extract it.
2. Launch `nexuslink.exe` (use **Run as Administrator** for Full-Device TUN mode).
3. Copy your subscription URL or connection link (`vless://`, `stealthwg://`, `opulent://`, `zeron://`, etc.) and click **Paste** in Home or Profiles.

### Android
1. Download and install **[NexusLink-Android-v1.0.0.apk](https://github.com/sami001230/nexus/releases/download/v1.0.0/NexusLink-Android-v1.0.0.apk)**.
2. Import your subscription URL or node link and tap the NexusLink shield button to connect.

---

## License & Copyright

**Copyright (c) 2026 NexusLink. All Rights Reserved.**  
This software is distributed strictly as **closed-source proprietary binaries**. Reverse engineering, decompilation, modification, or unauthorized redistribution is prohibited. See **[LICENSE](LICENSE)** for full legal terms.
