<div align="center" dir="rtl">

<img src="./assets/social-preview.png" alt="NexusLink — مجموعه تونل‌سازی کم‌تاخیر و گیمینگ" width="100%" />

# NexusLink (نکسوس‌لینک)

**مجموعه کامل و خودمیزبان (Self-Hosted) تونل‌سازی رمزنگاری‌شده، پنل وب چندزبانه و بهینه‌سازی شبکه برای لینوکس، ویندوز و اندروید.**

نصب خودکار تک‌دستوری با بررسی اجباری `SHA-256`، Rollback خودکار در آپدیت، گواهی HTTPS خودکار Caddy، مسیریابی امن لینک اشتراک (Subscription) و پشتیبانی از Cloudflare Zero Trust.

[![آخرین نسخه](https://img.shields.io/github/v/release/sami001230/nexus?style=for-the-badge&color=10b981)](https://github.com/sami001230/nexus/releases/latest)
[![پلتفرم‌ها](https://img.shields.io/badge/Platform-Linux%20%7C%20Windows%20%7C%20Android-0ea5e9?style=for-the-badge)](https://github.com/sami001230/nexus/releases/latest)
[![تاییدیه امنیتی](https://img.shields.io/badge/Integrity-SHA--256%20Verified-6366f1?style=for-the-badge)](./SECURITY.md)

[English](./README.md) · **فارسی** · [Русский](./README.ru.md) · [中文](./README.zh.md) · [العربية](./README.ar.md)

**[راهنمای تصویری پنل وب (فارسی / انگلیسی) ←](./docs/PANEL_GUIDE.md)**

</div>

---

<div dir="rtl">

## نصب تک‌دستوری روی سرور لینوکس (`amd64` و `arm64`)

با یک دستور، هسته سرور، پنل مدیریت وب، تنظیمات کرنل BBR، وب‌سرور Caddy و ابزار مدیریتی `nexus` به‌صورت خودکار نصب می‌شوند:

</div>

```bash
curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh | sudo bash
```

<div dir="rtl">

### حالت‌های پرکاربرد نصب و تعمیر

| حالت | دستور اجرا |
| :--- | :--- |
| **نصب با دامنه و HTTPS خودکار** *(پیشنهادی)* | `curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh \| sudo bash -s -- --domain panel.example.com` |
| **نصب با دامنه + مسیر اشتراک سفارشی** | `curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh \| sudo bash -s -- --domain panel.example.com --sub-path /nxfeed,/s` |
| **رفع خطای `404` لینک اشتراک پشت Caddy** | `sudo nexus caddy-sync --sub-path /your-sub-prefix` |
| **نصب با Cloudflare Zero Trust** | `curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh \| sudo bash -s -- --cf-token <YOUR_CF_TOKEN>` |
| **نصب بدون سوال با مقادیر امن تصادفی** | `curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh \| sudo bash -s -- --non-interactive` |
| **به‌روزرسانی هسته سرور (با Rollback خودکار)** | `sudo nexus update` |

### چرا لینک‌های اشتراک (Subscription) پشت Caddy خطای `404` می‌دهند و راه حل آن

برای حفظ حداکثر **مخفی‌سازی و ضد-شناسایی (Zero-Exposure)**، Caddy به‌صورت پیش‌فرض فقط مسیر مخفی پنل و پیشوندهای اشتراک تعریف‌شده را به `127.0.0.1:<PANEL_PORT>` فوروارد می‌کند و مسیرهای حساس مثل `/api/*`، `/admin` و `/login` به صفحه پوششی (Decoy) می‌روند.

اگر بعد از نصب یا تغییر مسیر ساب در پنل، لینک اشتراک `404` داد، فقط کافی است دستور زیر را روی سرور اجرا کنید:

</div>

```bash
# همگام‌سازی خودکار از config.json:
sudo nexus caddy-sync

# یا با معرفی دستی پیشوند ساب (چند مسیر با کاما):
sudo nexus caddy-sync --sub-path /nxfeed,/your-prefix
```

<div dir="rtl">

این دستور علاوه بر رفع `404`، به‌صورت خودکار حالت HTTP یا HTTPS بک‌اند را تشخیص می‌دهد تا خطای `502 Bad Gateway` هم رخ ندهد و قبل از ری‌لود، فایل `/etc/caddy/Caddyfile` را اعتبارسنجی می‌کند.

### دستورهای ابزار مدیریت `nexus`

</div>

```bash
nexus info        # نمایش آدرس پنل، پیشوندهای فعال اشتراک و وضعیت سرویس‌ها
nexus status      # وضعیت سرویس nexuslink
nexus logs        # مشاهده لاگ زنده
nexus caddy-sync  # همگام‌سازی و تعمیر مسیرهای Caddy برای پنل و لینک ساب
nexus restart     # راه‌اندازی مجدد سرویس
nexus update      # آپدیت هسته با بررسی SHA-256 و بازگشت خودکار در صورت خطا
nexus uninstall   # حذف کامل سرویس و فایل‌های مدیریت‌شده
```

---

<div dir="rtl">

## دانلود فایل‌های رسمی (`v2.1.1`)

تمام فایل‌ها همراه با هش تاییدیه [`SHA256SUMS.txt`](https://github.com/sami001230/nexus/releases/latest/download/SHA256SUMS.txt) و مانیفست آپدیت هسته [`core-manifest.json`](https://github.com/sami001230/nexus/releases/latest/download/core-manifest.json) در [صفحه ریلیز](https://github.com/sami001230/nexus/releases/latest) قرار دارند.

### اندروید (APK)
| نسخه | معماری | لینک دانلود |
| :--- | :--- | :--- |
| **پیشنهادی (گوشی‌های جدید)** | `arm64-v8a` | [`nexuslink-android-arm64-v8a.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-arm64-v8a.apk) |
| **ARM ۳۲ بیتی (گوشی‌های قدیمی)** | `armeabi-v7a` | [`nexuslink-android-armeabi-v7a.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-armeabi-v7a.apk) |
| **x86_64 (کروم‌بوک / شبیه‌ساز)** | `x86_64` | [`nexuslink-android-x86_64.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-x86_64.apk) |
| **یونیورسال (همه دستگاه‌ها)** | `Universal` | [`nexuslink-android-universal.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-universal.apk) |

### لینوکس و ویندوز
| نقش | معماری | لینک دانلود |
| :--- | :--- | :--- |
| **کلاینت دسکتاپ ویندوز** | `x64` | [`nexuslink-windows-x64.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-windows-x64.zip) |
| **کلاینت CLI ویندوز** | `amd64` | [`nexuslink-client-windows-amd64.exe`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-client-windows-amd64.exe) |
| **سرور لینوکس** | `amd64` | [`nexuslink-server-linux-amd64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-amd64.gz) |
| **سرور لینوکس** | `arm64` | [`nexuslink-server-linux-arm64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-arm64.gz) |
| **کلاینت CLI لینوکس** | `amd64` | [`nexuslink-client-linux-amd64`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-client-linux-amd64) |
| **مانیفست آپدیت هسته (OTA)** | `همه` | [`core-manifest.json`](https://github.com/sami001230/nexus/releases/latest/download/core-manifest.json) |
| **هش‌های تاییدیه** | `همه` | [`SHA256SUMS.txt`](https://github.com/sami001230/nexus/releases/latest/download/SHA256SUMS.txt) |

---

## رله‌های مستقل و رایگان (`standalone-relays/`)

اسکریپت‌های آماده دیپلوی بدون وابستگی برای اجرا روی هاست‌های رایگان یا اشتراکی (به‌صورت مستقل یا هاپ کمکی):

- **PHP / WordPress (`NL-WP-v2`)**: [`standalone-relays/php/`](./standalone-relays/php/README.md) (`wp-bridge.php`)
- **ورکرهای JS کلادفلر و آروان‌کلود**: [`standalone-relays/workers/`](./standalone-relays/workers/README.md) (`cloudflare-worker.js`, `arvancloud-worker.js`)
- **Google Apps Script (GAS و XDrive)**: [`standalone-relays/gas/`](./standalone-relays/gas/README.md) (`gas_relay_code.gs`, `xdrive_bridge_code.gs`)

---

## بررسی صحت فایل‌ها (SHA-256)

</div>

```bash
# لینوکس / macOS
sha256sum -c SHA256SUMS.txt --ignore-missing

# ویندوز (PowerShell)
Get-FileHash .\nexuslink-windows-x64.zip -Algorithm SHA256
```

<div dir="rtl">

---

## امنیت، حریم خصوصی و تغییرات

- **سیاست امنیتی:** [SECURITY.md](./SECURITY.md)
- **سیاست حریم خصوصی:** [PRIVACY.md](./PRIVACY.md)
- **گزارش تغییرات نسخه‌ها:** [CHANGELOG.md](./CHANGELOG.md)
- **گزارش مشکل یا سوال:** [GitHub Issues](https://github.com/sami001230/nexus/issues)

</div>
