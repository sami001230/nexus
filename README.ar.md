<div align="center" dir="rtl">

<img src="./assets/social-preview.png" alt="NexusLink — حزمة الأنفاق المشفّرة وشبكة P2P Mesh منخفضة الكمون" width="100%" />

# NexusLink

**حزمة أنفاق مشفّرة ذاتية الاستضافة (Self-Hosted) وشبكة P2P Mesh (`MagicDNS` + توافق Tailscale LocalAPI) منخفضة الكمون للألعاب والشبكات على Linux (`amd64`/`arm64`/`armv7`/`386`) و Windows و Android.**

تثبيت بأمر واحد أو عبر Docker Compose مع تحقق إلزامي عبر `SHA-256`، وشهادة HTTPS تلقائية من Caddy، ودعم Cloudflare Zero Trust، وأنفاق SSH، وتحديث مستقل للنواة (`core-manifest.json`)، ومحرك DNS منخفض التذبذب للألعاب.

[English](./README.md) · [فارسی](./README.fa.md) · [Русский](./README.ru.md) · [中文](./README.zh.md) · **العربية**

</div>

---

<div dir="rtl">

## التثبيت السريع على Linux (`amd64`/`arm64`/`armv7`/`386`) أو Docker

</div>

```bash
# التثبيت السريع مع التحقق الإلزامي عبر SHA-256
curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh | sudo bash

# أو التشغيل عبر Docker Compose
docker compose up -d
```

<div dir="rtl">

- HTTPS تلقائي مع ربط اللوحة بـ `127.0.0.1` وإغلاق المنفذ المباشر: `--domain edge.example.com`
- تفعيل Cloudflare Zero Trust: `--cf-token <TOKEN>`
- أداة الإدارة عبر الطرفية: **`nexus`** (`status`, `info`, `logs`, `restart`, `update`, `uninstall`).

## تحميل الإصدارات (`v2.1.1`)

جميع الملفات الـ 25 متوفرة على [صفحة الإصدار v2.1.1](https://github.com/sami001230/nexus/releases/latest):

| المنصة | المعمارية | الملف |
| :--- | :--- | :--- |
| **خادم Linux** | `amd64` / `arm64` / `armv7` / `386` | [`nexuslink-server-linux-amd64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-amd64.gz) · [`arm64`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-arm64.gz) · [`armv7`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-armv7.gz) · [`386`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-386.gz) |
| **تطبيق سطح المكتب Linux** | `x64` | [`nexuslink-linux-x64.tar.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-linux-x64.tar.gz) |
| **تطبيق Windows** | `x64` (`NexusLink.exe` + `app/`) | [`nexuslink-windows-x64.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-windows-x64.zip) |
| **تطبيق Android** | `arm64-v8a` / `Universal` | [`nexuslink-android-arm64-v8a.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-arm64-v8a.apk) · [`universal`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-universal.apk) |
| **تحديث النواة والتحقق** | `الكل` | [`core-manifest.json`](https://github.com/sami001230/nexus/releases/latest/download/core-manifest.json) · [`SHA256SUMS.txt`](https://github.com/sami001230/nexus/releases/latest/download/SHA256SUMS.txt) |

## الأمان والاختبارات والمجتمع

- [SECURITY.md](./SECURITY.md) · [PRIVACY.md](./PRIVACY.md) · [CHANGELOG.md](./CHANGELOG.md)
- أداة قياس الكمون والتذبذب القابلة لإعادة الإنتاج: [`benchmarks/run_benchmark.sh`](./benchmarks/run_benchmark.sh)
- النقاشات والدعم: [GitHub Discussions](https://github.com/sami001230/nexus/discussions)

</div>
