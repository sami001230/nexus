<div align="center">

<img src="./assets/social-preview.png" alt="NexusLink — Self-Hosted Low-Latency Tunnel & P2P Mesh Suite" width="100%" />

# NexusLink

**Самостоятельный (Self-Hosted) пакет шифрованного туннелирования, P2P Mesh (`MagicDNS` + Tailscale LocalAPI) и оптимизации сетевой задержки для Linux (`amd64`/`arm64`/`armv7`/`386`), Windows и Android.**

Установка одной командой или через Docker с обязательной проверкой `SHA-256`, автоматическим HTTPS от Caddy, поддержкой Cloudflare Zero Trust, SSH-туннелей, игрового DNS с минимальным джиттером и независимым OTA-обновлением ядра (`core-manifest.json`).

[English](./README.md) · [فارسی](./README.fa.md) · **Русский** · [中文](./README.zh.md) · [العربية](./README.ar.md)

</div>

---

## Быстрая установка на Linux (`amd64` / `arm64` / `armv7` / `386`) или Docker

```bash
# Скрипт с обязательной проверкой SHA-256
curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh | sudo bash

# Или через Docker Compose
docker compose up -d
```

- С автоматическим HTTPS через Caddy (панель привязана к `127.0.0.1`, внешний порт закрывается): `--domain edge.example.com`
- С Cloudflare Zero Trust: `--cf-token <TOKEN>`
- Управление сервером: команда **`nexus`** (`status`, `info`, `logs`, `restart`, `update`, `uninstall`).

## Загрузка бинарных файлов (`v2.1.1`)

Все 25 артефактов (Linux Server/CLI/Desktop, Windows GUI/Server/CLI, Android `arm64-v8a`/`armeabi-v7a`/`x86_64`/`universal`, `core-manifest.json` и `SHA256SUMS.txt`) доступны на [странице релиза v2.1.1](https://github.com/sami001230/nexus/releases/latest):

| Платформа | Архитектура | Файл |
| :--- | :--- | :--- |
| **Linux Server** | `amd64` / `arm64` / `armv7` / `386` | [`nexuslink-server-linux-amd64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-amd64.gz) · [`arm64`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-arm64.gz) · [`armv7`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-armv7.gz) · [`386`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-386.gz) |
| **Linux Desktop GUI** | `x64` | [`nexuslink-linux-x64.tar.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-linux-x64.tar.gz) |
| **Windows Desktop GUI** | `x64` (`NexusLink.exe` + `app/`) | [`nexuslink-windows-x64.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-windows-x64.zip) |
| **Android** | `arm64-v8a` / `Universal` | [`nexuslink-android-arm64-v8a.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-arm64-v8a.apk) · [`universal`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-universal.apk) |
| **OTA-манифест и хеши** | `Все` | [`core-manifest.json`](https://github.com/sami001230/nexus/releases/latest/download/core-manifest.json) · [`SHA256SUMS.txt`](https://github.com/sami001230/nexus/releases/latest/download/SHA256SUMS.txt) |

## Безопасность, бенчмарк и сообщество

- [SECURITY.md](./SECURITY.md) · [PRIVACY.md](./PRIVACY.md) · [CHANGELOG.md](./CHANGELOG.md)
- Воспроизводимый бенчмарк задержки и джиттера: [`benchmarks/run_benchmark.sh`](./benchmarks/run_benchmark.sh)
- Обсуждения и поддержка: [GitHub Discussions](https://github.com/sami001230/nexus/discussions)
