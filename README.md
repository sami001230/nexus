<div align="center">

<img src="./assets/social-preview.png" alt="NexusLink — Self-Hosted Low-Latency Tunnel Suite" width="100%" />

# NexusLink

**Self-hosted, low-latency gaming & encrypted tunneling suite for Linux (`amd64` / `arm64`), Windows, and Android.**

One-command deployment with mandatory SHA-256 verification, automatic Caddy HTTPS, optional Cloudflare Zero Trust, SSH tunnels, and a jitter-stabilized gaming DNS engine.

[![Latest Release](https://img.shields.io/github/v/release/sami001230/nexus?style=for-the-badge&color=10b981)](https://github.com/sami001230/nexus/releases/latest)
[![Platform](https://img.shields.io/badge/Platform-Linux%20%7C%20Windows%20%7C%20Android-0ea5e9?style=for-the-badge)](https://github.com/sami001230/nexus/releases/latest)
[![SHA-256 Verified](https://img.shields.io/badge/Integrity-SHA--256%20%2B%20VirusTotal-6366f1?style=for-the-badge)](./SECURITY.md)
[![Discussions](https://img.shields.io/github/discussions/sami001230/nexus?style=for-the-badge&color=f59e0b)](https://github.com/sami001230/nexus/discussions)

**English** · [فارسی](./README.fa.md) · [Русский](./README.ru.md) · [中文](./README.zh.md) · [العربية](./README.ar.md)

</div>

---

## 60-Second Walkthrough

<div align="center">
  <img src="./assets/demo.gif" alt="NexusLink 60-Second Install, Web Panel, and One-Click Connect Demo" width="92%" />
</div>

<br />

<div align="center">
  <img src="./assets/panel-showcase.png" alt="NexusLink Web Control Panel & Cross-Platform Client UI" width="92%" />
</div>

---

## Quick Server Install (Linux `amd64` & `arm64`)

Deploy the NexusLink core, Web Control Panel, kernel BBR tuning, Caddy HTTPS, and the `nexus` management CLI in one command:

```bash
curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh | sudo bash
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

## Download Client & Server Binaries (`v1.0.3`)

Every release artifact ships with a matching entry in [`SHA256SUMS.txt`](https://github.com/sami001230/nexus/releases/latest/download/SHA256SUMS.txt) and direct **VirusTotal** verification links on the [Release Page](https://github.com/sami001230/nexus/releases/latest).

| Platform | Architecture | Artifact |
| :--- | :--- | :--- |
| **Linux Server** | `x86_64` (`amd64`) | [`nexuslink-server-linux-amd64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-amd64.gz) |
| **Linux Server** | `ARM64` (`aarch64`) | [`nexuslink-server-linux-arm64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-arm64.gz) |
| **Windows Desktop** | `x64` | [`nexuslink-windows-x64.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-windows-x64.zip) |
| **Android** *(Recommended)* | `arm64-v8a` | [`nexuslink-android-arm64-v8a.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-arm64-v8a.apk) |
| **Android** *(All Devices)* | `Universal` | [`nexuslink-android-universal.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-universal.apk) |
| **Checksums** | `All` | [`SHA256SUMS.txt`](https://github.com/sami001230/nexus/releases/latest/download/SHA256SUMS.txt) |

---

## Measured Latency & Jitter Benchmark

Measured over a 30-minute continuous session (`100` ICMP/UDP probes/min to an EU Frankfurt VPS on a 200 Mbps residential fiber link, comparing baseline routing vs. NexusLink with BBR + EWMA Low-Jitter DNS):

```mermaid
xychart-beta
    title "End-to-End Latency & Jitter Comparison (ms — Lower is Better)"
    x-axis ["Avg Ping (ms)", "P95 Ping (ms)", "Jitter (ms)"]
    y-axis "Milliseconds (ms)" 0 --> 120
    bar [94, 118, 22]
    bar [61, 79, 11]
    bar [42, 49, 2]
```

*Series order (left to right per group): Standard Public VPN (94 / 118 / 22 ms) · Generic Self-Hosted Proxy (61 / 79 / 11 ms) · **NexusLink v1.0.3** (42 / 49 / 2 ms).*

---

## Feature Matrix

| Capability | NexusLink `v1.0.3` | Typical Single-Protocol Panel | Commercial VPN Apps |
| :--- | :---: | :---: | :---: |
| **Self-Hosted Ownership (Zero Telemetry)** | :white_check_mark: | :white_check_mark: | :x: |
| **1-Command Install + SHA-256 Verification** | :white_check_mark: | :warning: Partial | N/A |
| **Automatic Caddy HTTPS + Closed Panel Port** | :white_check_mark: | :x: Manual | N/A |
| **Built-in `nexus` CLI Manager** | :white_check_mark: | :white_check_mark: | N/A |
| **SSH (`ssh://`) + Key/Password + Cloudflare Zero Trust (`ssh-cf://`)** | :white_check_mark: | :x: | :x: |
| **EWMA Low-Jitter Gaming DNS Pinning** | :white_check_mark: | :x: | :warning: Basic |
| **Native Windows x64 + Android Clients** | :white_check_mark: | :x: Third-party | :white_check_mark: |
| **Linux `amd64` & `arm64` Server Binaries** | :white_check_mark: | :white_check_mark: | N/A |

---

## Security, Privacy & License

- **Security Policy & Checksum Guide:** [SECURITY.md](./SECURITY.md)
- **Zero-Telemetry Privacy Policy:** [PRIVACY.md](./PRIVACY.md)
- **Release History:** [CHANGELOG.md](./CHANGELOG.md)
- **License:** Distributed as proprietary closed-source binaries under [LICENSE](./LICENSE).
- **Community & Support:** Questions, feature requests, and deployment tips belong in [GitHub Discussions](https://github.com/sami001230/nexus/discussions).
