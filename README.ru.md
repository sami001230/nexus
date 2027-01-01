<div align="center">

<img src="./assets/social-preview.png" alt="NexusLink — Мультипротокольный зашифрованный туннель, P2P Mesh и веб-панель" width="100%" />

# NexusLink

### Мультипротокольный зашифрованный туннель, P2P Mesh-сеть и корпоративная веб-панель

**Создан для максимальной устойчивости к DPI и жёстким ограничениям, минимального пинга в играх, работы за CDN и на бесплатных облачных релеях — для Linux, Windows и Android.**

[![Latest Release](https://img.shields.io/github/v/release/sami001230/nexus?style=for-the-badge&color=008771)](https://github.com/sami001230/nexus/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/sami001230/nexus/total?style=for-the-badge&color=2563eb)](https://github.com/sami001230/nexus/releases)
[![Platforms](https://img.shields.io/badge/Platforms-Linux%20%7C%20Windows%20%7C%20Android-0ea5e9?style=for-the-badge)](https://github.com/sami001230/nexus/releases/latest)
[![Android Delta OTA](https://img.shields.io/badge/Android%20OTA-NXDELTA1%20Smart%20Patch-f59e0b?style=for-the-badge)](https://github.com/sami001230/nexus/releases/latest)
[![SHA-256 Verified](https://img.shields.io/badge/Integrity-SHA--256%20Verified-22c55e?style=for-the-badge)](./SECURITY.md)

[English](./README.md) · [فارسی](./README.fa.md) · [العربية](./README.ar.md) · **Русский** · [中文](./README.zh.md)

**[Скачать `v3.2.4` →](https://github.com/sami001230/nexus/releases/latest)** &nbsp;|&nbsp; **[Визуальное руководство панели →](./docs/PANEL_GUIDE.md)** &nbsp;|&nbsp; **[Бесплатные релеи →](./standalone-relays/README.md)**

</div>

---

## Ключевые преимущества (`v3.2.4`)

| Возможность | Описание |
| :--- | :--- |
| **Мультипротокольное ядро** | **XHTTP за CDN** (с постквантовым E2E), **StealthWG**, **StealthTCP**, **ShadowTLS** (Go TLS 1.3 donor pool), **MieruStream**, **OLCRTC**, **H2MASQUE** и **ShiroKhorshid**. |
| **DNS-туннель при блэкауте (`Zeron`)** | Встроенный CIDR-сканер, быстрый автопереход на **DNS-over-TCP** при потерях UDP, выборочное дублирование критичных пакетов и совместимость с `A`-only `512B`. |
| **Бесплатные релеи (`XDrive Mux v5`)** | Туннель через **Google Drive** с упаковкой малых пакетов в метаданные, а также скрипты для **Cloudflare/ArvanCloud Workers**, **Google Apps Script** и **PHP/WordPress**. |
| **P2P-сеть `NexusMesh`** | Виртуальная LAN (`100.64.0.0/10`), обход Symmetric NAT, батчинг **Split-HTTP DERP**, DTLS-маскировка UDP-релея, бесцикловая многошаговая маршрутизация и живая телеметрия. |
| **Дельта-обновления Android (`NXDELTA1`)** | Инкрементальные бинарные патчи на **33%–39% меньше** полного APK, с проверкой `SHA-256` и подписью `v2 + v3`. |

## Быстрая установка сервера (Linux VPS)

```bash
curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh | sudo bash
```

## Загрузки (`v3.2.4`)

| Платформа | Архитектура | Прямая ссылка |
| :--- | :--- | :--- |
| **Android** *(Рекомендуется)* | `arm64-v8a` | [`nexuslink-android-arm64-v8a.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-arm64-v8a.apk) |
| **Android** *(Универсальный)* | `Universal` | [`nexuslink-android-universal.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-universal.apk) |
| **Windows Desktop** | `x64` | [`nexuslink-windows-x64.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-windows-x64.zip) |
| **Linux Server** | `amd64` / `arm64` | [`amd64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-amd64.gz) · [`arm64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-arm64.gz) |
| **Контрольные суммы и OTA** | Все | [`SHA256SUMS.txt`](https://github.com/sami001230/nexus/releases/latest/download/SHA256SUMS.txt) · [`core-manifest.json`](https://github.com/sami001230/nexus/releases/latest/download/core-manifest.json) |
