<p align="center">
  <img src="assets/banner.jpg" alt="NexusLink Banner" width="100%" />
</p>

<div align="center">

# NexusLink `v1.0.0`

**Next-Generation Unified Platform for Fast, Resilient & Private Connectivity**

[![Release](https://img.shields.io/badge/Release-v1.0.0-10B981?style=flat-square)](https://github.com/sami001230/nexus/releases/tag/v1.0.0)
[![License](https://img.shields.io/badge/License-EULA%20%7C%20All%20Rights%20Reserved-1E293B?style=flat-square)](LICENSE)
[![Platforms](https://img.shields.io/badge/Platforms-Windows%20%7C%20Android%20%7C%20Linux-0EA5E9?style=flat-square)](https://github.com/sami001230/nexus/releases)
[![Changelog](https://img.shields.io/badge/Changelog-v1.0.0-6366F1?style=flat-square)](CHANGELOG.md)

**Languages:** [فارسی (Persian)](README.md) · **English** · [Русский](README.ru.md)

</div>

---

## ✨ About NexusLink

**NexusLink** is a unified, end-to-end connectivity ecosystem engineered from the ground up so your server, web control plane, and client apps work together seamlessly under demanding network conditions.

Unlike standalone cores that leave operators juggling raw JSON files, third-party panels, and inconsistent client apps, NexusLink delivers a cohesive experience out of the box:

- **Consistent Throughput & Low Latency**: Built for smooth upload/download performance and minimal jitter.
- **Adaptive Routing**: Automatically adapts to network conditions without requiring complex manual tuning.
- **Integrated Web Panel (Default)**: Manage users, quotas, and subscription links directly through the built-in Web Control Panel.
- **Official Cross-Platform Apps**: Native desktop and mobile clients for Windows and Android with one-tap connection.

---

## 📥 Downloads (`v1.0.0`)

All official binaries are published on **[GitHub Releases](https://github.com/sami001230/nexus/releases/tag/v1.0.0)**:

| Platform | Package | Download |
| :--- | :--- | :--- |
| **Windows x64 (GUI)** | Portable Desktop App + Core | [Download ZIP](https://github.com/sami001230/nexus/releases/download/v1.0.0/NexusLink-Windows-x64-v1.0.0.zip) |
| **Android** | Signed Universal APK | [Download APK](https://github.com/sami001230/nexus/releases/download/v1.0.0/NexusLink-Android-v1.0.0.apk) |
| **Windows CLI** | Standalone Console Client | [Download EXE](https://github.com/sami001230/nexus/releases/download/v1.0.0/nexuslink-client-windows-amd64.exe) |
| **Linux Server** | Server + Built-in Web Panel | [Download Linux](https://github.com/sami001230/nexus/releases/download/v1.0.0/nexuslink-server-linux-amd64) |
| **Verification** | SHA-256 Checksums | [SHA256SUMS](https://github.com/sami001230/nexus/releases/download/v1.0.0/SHA256SUMS.txt) |

> 📋 See **[CHANGELOG.md](CHANGELOG.md)** or **[GitHub Releases](https://github.com/sami001230/nexus/releases)** for release notes.

---

## ⚡ NexusLink vs Xray vs Sing-box

| Feature | NexusLink | Xray | Sing-box |
| :--- | :---: | :---: | :---: |
| **Built-in Web Panel (Default)** | ✅ Native | ❌ 3rd-party | ❌ 3rd-party |
| **1-Line Installer + Auto SSL** | ✅ Guided Wizard | ❌ Manual | ❌ Manual |
| **Server CLI (`nexus`)** | ✅ Built-in | ❌ None | ❌ None |
| **Official Windows & Android Apps** | ✅ Native | ❌ 3rd-party | ⚠️ Basic |
| **Bandwidth & Latency Tuning** | ✅ Automatic | ⚠️ Manual | ⚠️ Manual |
| **End-User Simplicity** | ✅ One-Tap | ❌ Complex | ❌ Complex |

---

## 🚀 One-Line Server Installer

Run as `root` on Ubuntu / Debian (`x86_64`):

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh)
```

The interactive wizard configures your **Panel Port**, **URL Path**, **Admin Credentials**, **Domain & Let's Encrypt SSL**, sets up `nexuslink.service`, verifies live health, and installs the global `nexus` CLI (`nexus status`, `nexus restart`, `nexus logs`, `nexus panel`, `nexus ssl`, `nexus update`).

---

## 📄 License

**Copyright (c) 2026 NexusLink. All Rights Reserved.**  
Use of compiled binaries is governed by the official **[End-User License Agreement (EULA)](LICENSE)**.
