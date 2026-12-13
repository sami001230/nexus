<div align="center">

<img src="./assets/social-preview.png" alt="NexusLink — Self-Hosted Low-Latency Tunnel Suite" width="100%" />

# NexusLink

**Самостоятельный (Self-Hosted) пакет туннелирования и оптимизации сетевой задержки для Linux (`amd64` / `arm64`), Windows и Android.**

Установка одной командой с обязательной проверкой `SHA-256`, автоматическим HTTPS от Caddy, поддержкой Cloudflare Zero Trust, SSH-туннелей и игрового DNS с минимальным джиттером.

[English](./README.md) · [فارسی](./README.fa.md) · **Русский** · [中文](./README.zh.md) · [العربية](./README.ar.md)

</div>

---

<div align="center">
  <img src="./assets/demo.gif" alt="Демо NexusLink: установка, панель и подключение" width="90%" />
  <br /><br />
  <img src="./assets/panel-showcase.png" alt="Веб-панель и клиент NexusLink" width="90%" />
</div>

---

## Быстрая установка на Linux (`amd64` / `arm64`)

```bash
curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh | sudo bash
```

- С автоматическим HTTPS через Caddy (внешний порт панели закрывается): `--domain edge.example.com`
- С Cloudflare Zero Trust: `--cf-token <TOKEN>`
- Управление сервером: команда **`nexus`** (`status`, `info`, `logs`, `restart`, `update`, `uninstall`).

## Загрузка бинарных файлов (`v1.0.3`)

| Платформа | Архитектура | Файл |
| :--- | :--- | :--- |
| **Linux Server** | `amd64` | [`nexuslink-server-linux-amd64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-amd64.gz) |
| **Linux Server** | `arm64` | [`nexuslink-server-linux-arm64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-arm64.gz) |
| **Windows** | `x64` | [`nexuslink-windows-x64.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-windows-x64.zip) |
| **Android** | `arm64-v8a` | [`nexuslink-android-arm64-v8a.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-arm64-v8a.apk) |
| **Android** | `Universal` | [`nexuslink-android-universal.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-universal.apk) |
| **Контрольные суммы** | `Все` | [`SHA256SUMS.txt`](https://github.com/sami001230/nexus/releases/latest/download/SHA256SUMS.txt) |

## Безопасность и конфиденциальность

- [SECURITY.md](./SECURITY.md) — Проверка `SHA-256` и ссылки VirusTotal для каждого релиза.
- [PRIVACY.md](./PRIVACY.md) — Нулевая телеметрия и полное владение сервером.
- [CHANGELOG.md](./CHANGELOG.md) · [GitHub Discussions](https://github.com/sami001230/nexus/discussions)
