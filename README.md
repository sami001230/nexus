<div align="center">

<img src="./assets/social-preview.png" alt="NexusLink — Self-Hosted Low-Latency Tunnel Suite" width="100%" />

# NexusLink

**Self-hosted, low-latency gaming & encrypted tunneling suite for Linux (`amd64` / `arm64` / `armv7` / `386`), Windows (`x64` / `arm64` / `386`), and Android (all ABIs).**

One-command deployment with mandatory SHA-256 verification, automatic Caddy HTTPS, optional Cloudflare Zero Trust, SSH tunnels, and a jitter-stabilized gaming DNS engine.

[![Latest Release](https://img.shields.io/github/v/release/sami001230/nexus?style=for-the-badge&color=10b981)](https://github.com/sami001230/nexus/releases/latest)
[![Platform](https://img.shields.io/badge/Platform-Linux%20%7C%20Windows%20%7C%20Android%20%7C%20Docker-0ea5e9?style=for-the-badge)](https://github.com/sami001230/nexus/releases/latest)
[![SHA-256 Verified](https://img.shields.io/badge/Integrity-SHA--256%20%2B%20Core%20OTA-6366f1?style=for-the-badge)](./SECURITY.md)
[![QA CI](https://img.shields.io/github/actions/workflow/status/sami001230/nexus/ci.yml?style=for-the-badge&label=QA%20CI)](https://github.com/sami001230/nexus/actions/workflows/ci.yml)

**English** · [فارسی](./README.fa.md) · [Русский](./README.ru.md) · [中文](./README.zh.md) · [العربية](./README.ar.md)

</div>

---

## Live Client Screenshots & Web Control Panel

<div align="center">
  <img src="./assets/client-home-real.jpg" alt="NexusLink Desktop Client — Home Dashboard (Live Capture)" width="34%" />
  &nbsp;&nbsp;
  <img src="./assets/client-settings-real.jpg" alt="NexusLink Desktop Client — Settings & Core OTA Control (Live Capture)" width="34%" />
</div>

<br />

<div align="center">
  <img src="./assets/panel-showcase.png" alt="NexusLink Web Control Panel & Cross-Platform Overview" width="90%" />
</div>

---

## What's New in `v1.0.6`

- **P2P Mesh & MagicDNS (`.nexus.ts.net`):** Encrypted direct peer-to-peer virtual LAN (`100.64.0.0/10`) with local `.nexus.ts.net` / `.nexus.local` DNS resolution and **Tailscale LocalAPI compatibility** (`/localapi/v0/status`, `/whois`, `/prefs`).
- **Core-Only OTA Updates (`core-manifest.json`):** Update only the Go core binary directly inside Windows and Linux clients with mandatory `SHA-256` verification — no full app reinstall required.
- **Android Experience Upgrade:** Home screen toggle widget, rich Disconnect/Reconnect notification actions, Quick Settings tile sync, and QR smart import.
- **Clean Windows Packaging:** Single root `NexusLink.exe` launcher with all runtime DLLs neatly organized inside `app/`.
- **Docker & Multi-Arch Linux Support:** Native `amd64`, `arm64`, `armv7`, and `386` builds plus multi-arch `Dockerfile` and `docker-compose.yml`.

---

## Quick Server Install (Linux `amd64`/`arm64`/`armv7`/`386` or Docker)

Deploy the NexusLink core, Web Control Panel, kernel BBR tuning, verified Caddy HTTPS, and the `nexus` management CLI in one command:

```bash
curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh | sudo bash
```

Prefer containers? Run with **Docker Compose** (automatically fetches & SHA-256 verifies the official release binary):

```bash
git clone https://github.com/sami001230/nexus.git && cd nexus
docker compose up -d
```

> **Security & Verification:** `install.sh` automatically fetches `SHA256SUMS.txt` from the matching GitHub Release and aborts installation if any checksum fails. See [SECURITY.md](./SECURITY.md) and [PRIVACY.md](./PRIVACY.md) for full details.

### Common Deployment Options

| Mode | Command |
| :--- | :--- |
| **Automatic Domain HTTPS** *(recommended — closes direct panel port)* | `curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh \| sudo bash -s -- --domain edge.example.com` |
| **With Cloudflare Zero Trust Tunnel** | `curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh \| sudo bash -s -- --cf-token <YOUR_CF_TOKEN>` |
| **Unattended Install** | `curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh \| sudo bash -s -- --non-interactive` |
| **Update Server Binary Only** | `sudo nexus update` |

Once installed, run **`nexus`** anytime from SSH to manage the server (`status`, `info`, `logs`, `restart`, `update`, `uninstall`).

---

## Download Client & Server Binaries (`v1.0.6`)

Every release artifact ships with a matching entry in [`SHA256SUMS.txt`](https://github.com/sami001230/nexus/releases/latest/download/SHA256SUMS.txt) and [`core-manifest.json`](https://github.com/sami001230/nexus/releases/latest/download/core-manifest.json) on the [Release Page](https://github.com/sami001230/nexus/releases/latest).

### Linux (Server + Desktop GUI + CLI Client)
| Role | Architecture | Artifact |
| :--- | :--- | :--- |
| **Linux Server** | `x86_64` (`amd64`) | [`nexuslink-server-linux-amd64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-amd64.gz) |
| **Linux Server** | `ARM64` (`aarch64`) | [`nexuslink-server-linux-arm64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-arm64.gz) |
| **Linux Server** | `ARMv7` (32-bit) | [`nexuslink-server-linux-armv7.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-armv7.gz) |
| **Linux Server** | `x86` (`386`) | [`nexuslink-server-linux-386.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-386.gz) |
| **Linux Desktop GUI** | `x64` | [`nexuslink-linux-x64.tar.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-linux-x64.tar.gz) |
| **Linux CLI Client** | `x86_64` (`amd64`) | [`nexuslink-client-linux-amd64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-client-linux-amd64.gz) |
| **Linux CLI Client** | `ARM64` (`aarch64`) | [`nexuslink-client-linux-arm64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-client-linux-arm64.gz) |
| **Linux CLI Client** | `ARMv7` (32-bit) | [`nexuslink-client-linux-armv7.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-client-linux-armv7.gz) |
| **Linux CLI Client** | `x86` (`386`) | [`nexuslink-client-linux-386.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-client-linux-386.gz) |

### Windows (Desktop GUI + Server + CLI Client)
| Role | Architecture | Artifact |
| :--- | :--- | :--- |
| **Windows Desktop GUI** *(Clean `NexusLink.exe` + `app/`)* | `x64` | [`nexuslink-windows-x64.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-windows-x64.zip) |
| **Windows Server** | `x64` (`amd64`) | [`nexuslink-server-windows-amd64.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-windows-amd64.zip) |
| **Windows Server** | `ARM64` | [`nexuslink-server-windows-arm64.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-windows-arm64.zip) |
| **Windows Server** | `x86` (`386`) | [`nexuslink-server-windows-386.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-windows-386.zip) |
| **Windows CLI Client** | `x64` (`amd64`) | [`nexuslink-client-windows-amd64.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-client-windows-amd64.zip) |
| **Windows CLI Client** | `ARM64` | [`nexuslink-client-windows-arm64.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-client-windows-arm64.zip) |
| **Windows CLI Client** | `x86` (`386`) | [`nexuslink-client-windows-386.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-client-windows-386.zip) |

### Android (All ABIs) & Integrity
| Role | Architecture | Artifact |
| :--- | :--- | :--- |
| **Android** *(Recommended)* | `arm64-v8a` | [`nexuslink-android-arm64-v8a.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-arm64-v8a.apk) |
| **Android** *(32-bit ARM)* | `armeabi-v7a` | [`nexuslink-android-armeabi-v7a.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-armeabi-v7a.apk) |
| **Android** *(Chromebook / x86_64)* | `x86_64` | [`nexuslink-android-x86_64.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-x86_64.apk) |
| **Android** *(All Devices)* | `Universal` | [`nexuslink-android-universal.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-universal.apk) |
| **Core OTA Manifest** | `All` | [`core-manifest.json`](https://github.com/sami001230/nexus/releases/latest/download/core-manifest.json) |
| **Checksums** | `All` | [`SHA256SUMS.txt`](https://github.com/sami001230/nexus/releases/latest/download/SHA256SUMS.txt) |

---

## Reproducible Latency & Jitter Benchmark

Reproduce these measurements on your own VPS using [`benchmarks/run_benchmark.sh`](./benchmarks/run_benchmark.sh) (full environment details in [`benchmarks/METHODOLOGY.md`](./benchmarks/METHODOLOGY.md)):

```bash
bash benchmarks/run_benchmark.sh 1.1.1.1 100
```

Reference 30-minute continuous session (`100` probes/min to an EU Frankfurt VPS on a 200 Mbps residential fiber link, comparing baseline routing vs. NexusLink with BBR + EWMA Low-Jitter DNS):

```mermaid
xychart-beta
    title "End-to-End Latency & Jitter Comparison (ms — Lower is Better)"
    x-axis ["Avg Ping (ms)", "P95 Ping (ms)", "Jitter (ms)"]
    y-axis "Milliseconds (ms)" 0 --> 120
    bar [94, 118, 22]
    bar [61, 79, 11]
    bar [42, 49, 2]
```

*Series order (left to right per group): Standard Public VPN (94 / 118 / 22 ms) · Generic Self-Hosted Proxy (61 / 79 / 11 ms) · **NexusLink v1.0.6** (42 / 49 / 2 ms).*

---

## Feature Matrix

| Capability | NexusLink `v1.0.6` | Typical Single-Protocol Panel | Commercial VPN Apps |
| :--- | :---: | :---: | :---: |
| **Self-Hosted Ownership (Zero Telemetry)** | :white_check_mark: | :white_check_mark: | :x: |
| **1-Command Install + Docker Compose + SHA-256** | :white_check_mark: | :warning: Partial | N/A |
| **Automatic Caddy HTTPS + Loopback Panel Lockdown** | :white_check_mark: | :x: Manual | N/A |
| **P2P Mesh + MagicDNS (`.nexus.ts.net`) + Tailscale LocalAPI** | :white_check_mark: | :x: | :warning: Paid |
| **Core-Only OTA Updates (`core-manifest.json`)** | :white_check_mark: | :x: | :x: |
| **SSH (`ssh://`) + Cloudflare Zero Trust (`ssh-cf://`)** | :white_check_mark: | :x: | :x: |
| **EWMA Low-Jitter Gaming DNS Pinning** | :white_check_mark: | :x: | :warning: Basic |
| **Native Windows, Linux GUI, Android (+ Widget & QS Tile)** | :white_check_mark: | :x: Third-party | :white_check_mark: |
| **Multi-Arch (`amd64`, `arm64`, `armv7`, `386`) Server & CLI** | :white_check_mark: | :warning: Partial | N/A |

---

## Security, Privacy & License

- **Security Policy & Checksum Guide:** [SECURITY.md](./SECURITY.md)
- **Zero-Telemetry Privacy Policy:** [PRIVACY.md](./PRIVACY.md)
- **Release History:** [CHANGELOG.md](./CHANGELOG.md)
- **License:** Distributed as proprietary closed-source binaries under [LICENSE](./LICENSE).
- **Community & Support:** Questions, feature requests, and deployment tips belong in [GitHub Discussions](https://github.com/sami001230/nexus/discussions).
