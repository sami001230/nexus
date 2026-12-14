<div align="center">

<img src="./assets/social-preview.png" alt="NexusLink — 自托管低延迟网络、P2P Mesh 与隧道套件" width="100%" />

# NexusLink

**面向 Linux (`amd64`/`arm64`/`armv7`/`386`)、Windows 与 Android 的自托管低延迟游戏网络、P2P Mesh (`MagicDNS` + Tailscale LocalAPI) 与加密隧道套件。**

支持一键脚本或 Docker Compose 部署，内置强制 `SHA-256` 校验、Caddy 自动 HTTPS、Cloudflare Zero Trust、SSH 隧道、低抖动游戏 DNS 引擎以及核心独立 OTA 更新 (`core-manifest.json`)。

[English](./README.md) · [فارسی](./README.fa.md) · [Русский](./README.ru.md) · **中文** · [العربية](./README.ar.md)

</div>

---

## Linux 一键安装 (`amd64`/`arm64`/`armv7`/`386`) 或 Docker

```bash
# 一键安装（强制 SHA-256 校验）
curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh | sudo bash

# 或使用 Docker Compose
docker compose up -d
```

- 启用自动域名 HTTPS（面板绑定 `127.0.0.1` 并自动关闭外网直连端口）：`--domain edge.example.com`
- 启用 Cloudflare Zero Trust：`--cf-token <TOKEN>`
- 终端管理命令：**`nexus`**（支持 `status` / `info` / `logs` / `restart` / `update` / `uninstall`）。

## 下载预编译版本 (`v1.0.6`)

全部 25 个发布包（Linux 服务端/CLI/桌面端、Windows 桌面端/服务端/CLI、Android 全架构 APK、`core-manifest.json` 与 `SHA256SUMS.txt`）均位于 [v1.0.6 发布页](https://github.com/sami001230/nexus/releases/latest)：

| 平台 | 架构 | 文件 |
| :--- | :--- | :--- |
| **Linux 服务端** | `amd64` / `arm64` / `armv7` / `386` | [`nexuslink-server-linux-amd64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-amd64.gz) · [`arm64`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-arm64.gz) · [`armv7`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-armv7.gz) · [`386`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-386.gz) |
| **Linux 桌面端** | `x64` | [`nexuslink-linux-x64.tar.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-linux-x64.tar.gz) |
| **Windows 桌面端** | `x64` (`NexusLink.exe` + `app/`) | [`nexuslink-windows-x64.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-windows-x64.zip) |
| **Android** | `arm64-v8a` / `Universal` | [`nexuslink-android-arm64-v8a.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-arm64-v8a.apk) · [`universal`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-universal.apk) |
| **核心 OTA 与校验** | `全部` | [`core-manifest.json`](https://github.com/sami001230/nexus/releases/latest/download/core-manifest.json) · [`SHA256SUMS.txt`](https://github.com/sami001230/nexus/releases/latest/download/SHA256SUMS.txt) |

## 安全、基准测试与社区

- [SECURITY.md](./SECURITY.md) · [PRIVACY.md](./PRIVACY.md) · [CHANGELOG.md](./CHANGELOG.md)
- 可复现延迟与抖动基准测试脚本：[`benchmarks/run_benchmark.sh`](./benchmarks/run_benchmark.sh)
- 讨论区与反馈：[GitHub Discussions](https://github.com/sami001230/nexus/discussions)
