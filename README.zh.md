<div align="center">

<img src="./assets/social-preview.png" alt="NexusLink — 自托管低延迟网络与隧道套件" width="100%" />

# NexusLink

**面向 Linux (`amd64` / `arm64`)、Windows 与 Android 的自托管低延迟游戏与加密隧道套件。**

一键部署，内置强制 `SHA-256` 校验、Caddy 自动 HTTPS、Cloudflare Zero Trust、SSH 隧道以及低抖动游戏 DNS 引擎。

[English](./README.md) · [فارسی](./README.fa.md) · [Русский](./README.ru.md) · **中文** · [العربية](./README.ar.md)

</div>

---

<div align="center">
  <img src="./assets/demo.gif" alt="NexusLink 60秒安装与一键连接演示" width="90%" />
  <br /><br />
  <img src="./assets/panel-showcase.png" alt="NexusLink 面板与多端客户端界面" width="90%" />
</div>

---

## Linux 服务器一键安装 (`amd64` / `arm64`)

```bash
curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh | sudo bash
```

- 启用自动域名 HTTPS（自动关闭面板直连端口）：`--domain edge.example.com`
- 启用 Cloudflare Zero Trust：`--cf-token <TOKEN>`
- 终端管理命令：**`nexus`**（支持 `status` / `info` / `logs` / `restart` / `update` / `uninstall`）。

## 下载预编译版本 (`v1.0.3`)

| 平台 | 架构 | 文件 |
| :--- | :--- | :--- |
| **Linux 服务端** | `amd64` | [`nexuslink-server-linux-amd64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-amd64.gz) |
| **Linux 服务端** | `arm64` | [`nexuslink-server-linux-arm64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-arm64.gz) |
| **Windows 桌面端** | `x64` | [`nexuslink-windows-x64.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-windows-x64.zip) |
| **Android** | `arm64-v8a` | [`nexuslink-android-arm64-v8a.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-arm64-v8a.apk) |
| **Android** | `Universal` | [`nexuslink-android-universal.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-universal.apk) |
| **校验文件** | `全部` | [`SHA256SUMS.txt`](https://github.com/sami001230/nexus/releases/latest/download/SHA256SUMS.txt) |

## 安全与隐私

- [SECURITY.md](./SECURITY.md) — 强制 `SHA-256` 校验与 VirusTotal 验证链接。
- [PRIVACY.md](./PRIVACY.md) — 零遥测、零日志收集、完全自托管。
- [CHANGELOG.md](./CHANGELOG.md) · [GitHub Discussions](https://github.com/sami001230/nexus/discussions)
