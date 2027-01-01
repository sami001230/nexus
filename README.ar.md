<div align="center" dir="rtl">

<img src="./assets/social-preview.png" alt="NexusLink — منصة الأنفاق المشفرة متعددة البروتوكولات وشبكة P2P Mesh" width="100%" />

# NexusLink

### الجيل الجديد من الأنفاق المشفرة متعددة البروتوكولات، شبكة P2P Mesh ولوحة التحكم المؤسسية

**مصمم لأقصى درجات الصمود تحت القيود الشديدة، ألعاب منخفضة الكمون، التشغيل خلف CDN والوسائط السحابية المجانية، وشبكة P2P بدون إعدادات معقدة — على Linux وWindows وAndroid.**

[![أحدث إصدار](https://img.shields.io/github/v/release/sami001230/nexus?style=for-the-badge&color=008771)](https://github.com/sami001230/nexus/releases/latest)
[![إجمالي التنزيلات](https://img.shields.io/github/downloads/sami001230/nexus/total?style=for-the-badge&color=2563eb)](https://github.com/sami001230/nexus/releases)
[![المنصات](https://img.shields.io/badge/Platforms-Linux%20%7C%20Windows%20%7C%20Android-0ea5e9?style=for-the-badge)](https://github.com/sami001230/nexus/releases/latest)
[![تحديثات Delta](https://img.shields.io/badge/Android%20OTA-NXDELTA1%20Smart%20Patch-f59e0b?style=for-the-badge)](https://github.com/sami001230/nexus/releases/latest)
[![SHA-256](https://img.shields.io/badge/Integrity-SHA--256%20Verified-22c5e9?style=for-the-badge)](./SECURITY.md)

[English](./README.md) · [فارسی](./README.fa.md) · **العربية** · [Русский](./README.ru.md) · [中文](./README.zh.md)

**[تنزيل الإصدار `v3.2.4` ←](https://github.com/sami001230/nexus/releases/latest)** &nbsp;|&nbsp; **[دليل لوحة التحكم المصور ←](./docs/PANEL_GUIDE.md)** &nbsp;|&nbsp; **[الوسائط المجانية المستقلة ←](./standalone-relays/README.md)**

</div>

---

<div dir="rtl">

## لماذا NexusLink؟

| الميزة | التفاصيل |
| :--- | :--- |
| **نواة متعددة البروتوكولات** | دعم **XHTTP خلف CDN** (مع تشفير ما بعد الكم)، **StealthWG**، **StealthTCP**، **ShadowTLS**، **MieruStream**، **OLCRTC**، **H2MASQUE** و**ShiroKhorshid**. |
| **نفق DNS لحالات الانقطاع (`Zeron`)** | ماسح CIDR مدمج، ترقية تلقائية سريعة إلى **DNS-over-TCP** عند فقدان حزم UDP، تكرار انتقائي للحزم الحرجة، وتوافق `A`-only `512B`. |
| **وسائط سحابية مجانية (`XDrive Mux v5`)** | نفق عبر **Google Drive** مع تضمين الحزم الصغيرة في البيانات الوصفية، بالإضافة إلى سكربتات جاهزة لـ **Cloudflare/ArvanCloud Workers** و**Google Apps Script** و**PHP/WordPress**. |
| **شبكة `NexusMesh` P2P** | شبكة LAN افتراضية مشفرة (`100.64.0.0/10`) مع اختراق Symmetric NAT، وتجميع حزم **Split-HTTP DERP**، وتغليف DTLS، وتوجيه متعدد القفزات، وتشخيص فوري. |
| **تحديثات Android Delta (`NXDELTA1`)** | رقع ثنائية أصغر بنسبة **33%–39%** ومحققة بـ `SHA-256` مع توقيع `v2 + v3`. |

## التثبيت السريع للخادم (Linux VPS)

</div>

```bash
curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh | sudo bash
```

<div dir="rtl">

## التنزيلات الرسمية (`v3.2.4`)

| المنصة | المعمارية | الرابط المباشر |
| :--- | :--- | :--- |
| **Android** *(موصى به)* | `arm64-v8a` | [`nexuslink-android-arm64-v8a.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-arm64-v8a.apk) |
| **Android** *(شامل)* | `Universal` | [`nexuslink-android-universal.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-universal.apk) |
| **Windows Desktop** | `x64` | [`nexuslink-windows-x64.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-windows-x64.zip) |
| **Linux Server** | `amd64` / `arm64` | [`amd64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-amd64.gz) · [`arm64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-arm64.gz) |
| **التحقق وOTA** | الكل | [`SHA256SUMS.txt`](https://github.com/sami001230/nexus/releases/latest/download/SHA256SUMS.txt) · [`core-manifest.json`](https://github.com/sami001230/nexus/releases/latest/download/core-manifest.json) |

</div>
