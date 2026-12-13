<div align="center" dir="rtl">

<img src="./assets/social-preview.png" alt="NexusLink — حزمة الأنفاق منخفضة الكمون" width="100%" />

# NexusLink

**حزمة أنفاق مشفّرة ذاتية الاستضافة (Self-Hosted) منخفضة الكمون للألعاب والشبكات على Linux (`amd64` / `arm64`) و Windows و Android.**

تثبيت بأمر واحد مع تحقق إلزامي عبر `SHA-256`، وشهادة HTTPS تلقائية من Caddy، ودعم Cloudflare Zero Trust، وأنفاق SSH، ومحرك DNS منخفض التذبذب للألعاب.

[English](./README.md) · [فارسی](./README.fa.md) · [Русский](./README.ru.md) · [中文](./README.zh.md) · **العربية**

</div>

---

<div align="center">
  <img src="./assets/demo.gif" alt="عرض NexusLink خلال 60 ثانية" width="90%" />
  <br /><br />
  <img src="./assets/panel-showcase.png" alt="لوحة التحكم وتطبيقات NexusLink" width="90%" />
</div>

---

<div dir="rtl">

## التثبيت السريع على خادم Linux (`amd64` / `arm64`)

</div>

```bash
curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh | sudo bash
```

<div dir="rtl">

- HTTPS تلقائي مع إغلاق المنفذ المباشر للوحة: `--domain edge.example.com`
- تفعيل Cloudflare Zero Trust: `--cf-token <TOKEN>`
- أداة الإدارة عبر الطرفية: **`nexus`** (`status`, `info`, `logs`, `restart`, `update`, `uninstall`).

## تحميل الإصدارات (`v1.0.3`)

| المنصة | المعمارية | الملف |
| :--- | :--- | :--- |
| **خادم Linux** | `amd64` | [`nexuslink-server-linux-amd64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-amd64.gz) |
| **خادم Linux** | `arm64` | [`nexuslink-server-linux-arm64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-arm64.gz) |
| **تطبيق Windows** | `x64` | [`nexuslink-windows-x64.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-windows-x64.zip) |
| **تطبيق Android** | `arm64-v8a` | [`nexuslink-android-arm64-v8a.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-arm64-v8a.apk) |
| **تطبيق Android** | `Universal` | [`nexuslink-android-universal.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-universal.apk) |
| **ملف التحقق** | `الكل` | [`SHA256SUMS.txt`](https://github.com/sami001230/nexus/releases/latest/download/SHA256SUMS.txt) |

## الأمان والخصوصية

- [SECURITY.md](./SECURITY.md) — التحقق الإلزامي بـ `SHA-256` وروابط VirusTotal.
- [PRIVACY.md](./PRIVACY.md) — صفر تتبّع وملكية كاملة للخادم.
- [CHANGELOG.md](./CHANGELOG.md) · [GitHub Discussions](https://github.com/sami001230/nexus/discussions)

</div>
