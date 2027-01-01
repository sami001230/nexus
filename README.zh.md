<div align="center">

<img src="./assets/social-preview.png" alt="NexusLink — 多传输加密隧道、P2P Mesh 组网与企业级管理面板" width="100%" />

# NexusLink

### 新一代多传输加密隧道、P2P Mesh 组网与企业级 Web 管理面板

**专为极端网络环境抗封锁、低延迟游戏、CDN 与无服务器免费中继、以及零配置 P2P 虚拟局域网打造 — 支持 Linux、Windows 与 Android。**

[![Latest Release](https://img.shields.io/github/v/release/sami001230/nexus?style=for-the-badge&color=008771)](https://github.com/sami001230/nexus/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/sami001230/nexus/total?style=for-the-badge&color=2563eb)](https://github.com/sami001230/nexus/releases)
[![Platforms](https://img.shields.io/badge/Platforms-Linux%20%7C%20Windows%20%7C%20Android-0ea5e9?style=for-the-badge)](https://github.com/sami001230/nexus/releases/latest)
[![Android Delta OTA](https://img.shields.io/badge/Android%20OTA-NXDELTA1%20Smart%20Patch-f59e0b?style=for-the-badge)](https://github.com/sami001230/nexus/releases/latest)
[![SHA-256 Verified](https://img.shields.io/badge/Integrity-SHA--256%20Verified-22c55e?style=for-the-badge)](./SECURITY.md)

[English](./README.md) · [فارسی](./README.fa.md) · [العربية](./README.ar.md) · [Русский](./README.ru.md) · **中文**

**[下载 `v3.2.4` →](https://github.com/sami001230/nexus/releases/latest)** &nbsp;|&nbsp; **[可视化面板指南 →](./docs/PANEL_GUIDE.md)** &nbsp;|&nbsp; **[免费独立中继 →](./standalone-relays/README.md)**

</div>

---

## 核心特性 (`v3.2.4`)

| 模块 | 亮点 |
| :--- | :--- |
| **多传输加密内核** | 支持 **CDN XHTTP**（可选后量子端到端加密）、**StealthWG**、**StealthTCP**、**ShadowTLS**（优先 Go TLS 1.3 伪装源）、**MieruStream**、**OLCRTC**、**H2MASQUE** 与 **ShiroKhorshid**。 |
| **极端断网 DNS 隧道 (`Zeron`)** | 内置 CIDR 解析器扫描器，高 UDP 丢包下自动切换 **DNS-over-TCP**，关键控制包选择性双发，完整兼容 `A`-only `512B` 限制。 |
| **无服务器免费中继 (`XDrive Mux v5`)** | 基于 **Google Drive** 的元数据内联小包隧道，同时提供 **Cloudflare/ArvanCloud Workers**、**Google Apps Script** 与 **PHP/WordPress** 零依赖脚本。 |
| **`NexusMesh` P2P 组网** | 虚拟局域网 (`100.64.0.0/10`)，对称 NAT 打洞、**Split-HTTP DERP** 批量中继、DTLS 伪装中继、无环多跳路由与实时双 STUN 诊断。 |
| **Android 增量更新 (`NXDELTA1`)** | 应用内 `SHA-256` 校验增量补丁，体积减少 **33%–39%**，支持 APK `v2 + v3` 签名与 16KB 页对齐。 |

## 一键部署服务端 (Linux VPS)

```bash
curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh | sudo bash
```

## 官方下载 (`v3.2.4`)

| 平台 | 架构 | 下载链接 |
| :--- | :--- | :--- |
| **Android** *(推荐)* | `arm64-v8a` | [`nexuslink-android-arm64-v8a.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-arm64-v8a.apk) |
| **Android** *(通用)* | `Universal` | [`nexuslink-android-universal.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-universal.apk) |
| **Windows 桌面版** | `x64` | [`nexuslink-windows-x64.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-windows-x64.zip) |
| **Linux 服务端** | `amd64` / `arm64` | [`amd64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-amd64.gz) · [`arm64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-arm64.gz) |
| **校验与 OTA 清单** | 全部 | [`SHA256SUMS.txt`](https://github.com/sami001230/nexus/releases/latest/download/SHA256SUMS.txt) · [`core-manifest.json`](https://github.com/sami001230/nexus/releases/latest/download/core-manifest.json) |
