<p align="center">
  <img src="assets/banner.jpg" alt="NexusLink Banner" width="100%" />
</p>

<div align="center">

# NexusLink (`v1.0.2`)

**低抖动、高稳定、一体化安全连接平台 — 专为高速体验与极简运维打造**

[![Release](https://img.shields.io/badge/版本-v1.0.2-10B981?style=flat-square)](https://github.com/sami001230/nexus/releases/tag/v1.0.2)
[![License](https://img.shields.io/badge/License-Closed%20Source%20%7C%20EULA-1E293B?style=flat-square)](LICENSE)
[![Platforms](https://img.shields.io/badge/支持平台-Windows%20%7C%20Android%20%7C%20Linux-0EA5E9?style=flat-square)](https://github.com/sami001230/nexus/releases/latest)

**语言:** [فارسی](README.md) · [English](README.en.md) · [Русский](README.ru.md) · **简体中文** · [العربية](README.ar.md)

</div>

---

## 核心优势

**NexusLink** 是一套闭源、全栈整合的安全网络套件，将高性能服务端、Web 管理面板以及 Windows / Android 原生客户端无缝融合。

- **游戏级低抖动延迟**：智能锁定最低抖动路径，有效消除延迟突增，适合在线游戏与语音通话。
- **一键自动安装与更新**：自动检测最新正式版、自动部署 Caddy HTTPS 与 BBR 内核调优，仅询问安全凭据。
- **完整 SSH 与云隧道支持**：原生支持 SSH 密码、私钥、密钥+密码双重认证及 Cloudflare Zero Trust 隧道。
- **全新可视化配置工作室**：清晰的视觉层次与协议表单，告别杂乱的手动配置。

---

## 延迟稳定性对比（毫秒 — 越低越平稳越好）

```mermaid
xychart-beta
    title "60秒连接延迟稳定性对比 (ms)"
    x-axis ["0s", "10s", "20s", "30s", "40s", "50s", "60s"]
    y-axis "延迟 (ms)" 0 --> 220
    line "NexusLink v1.0.2" [44, 46, 45, 47, 45, 46, 44]
    line "传统方案" [52, 138, 64, 192, 78, 155, 68]
```

---

## 综合体验评分

| 评估维度 | NexusLink v1.0.2 | 传统方案 | 综合评分 |
| :--- | :--- | :--- | :---: |
| **延迟与抖动稳定性** | 低抖动智能锁定，适合实时游戏 | 高峰期延迟波动明显 | **9.4 / 10** |
| **服务端部署与升级** | 一键脚本自动更新 + 自动 Caddy HTTPS | 需手动配置反向代理与证书 | **9.6 / 10** |
| **客户端界面与配置编辑** | 统一可视化配置工作室 | 界面割裂，依赖手动编辑 | **9.2 / 10** |
| **SSH 与零信任集成** | 密码 / 密钥 / 双重认证 + Zero Trust | 需额外安装第三方工具 | **9.3 / 10** |

> **综合体验评分：** **9.3 / 10**

---

## Linux 服务端一键安装

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh)
```

官方发行包请前往 **[GitHub Releases](https://github.com/sami001230/nexus/releases/tag/v1.0.2)** 下载。
本软件为**闭源专有软件**，使用需遵守 [LICENSE](LICENSE)。
