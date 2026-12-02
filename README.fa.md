<div dir="rtl" align="center">

# نکسوس‌لینک نسخه ۱ (`NexusLink v1.0.0`)

**پلتفرم چندپروتکلی ضدسانسور، تانل DNS زیرون و شبکه مش P2P**

[![Release](https://img.shields.io/badge/Release-v1.0.0-10B981?style=for-the-badge&logo=github)](https://github.com/sami001230/nexus/releases/tag/v1.0.0)
[![License](https://img.shields.io/badge/License-Closed--Source%20Proprietary-EF4444?style=for-the-badge)](LICENSE)
[![Platforms](https://img.shields.io/badge/Platforms-Windows%20%7C%20Android%20%7C%20Linux-3B82F6?style=for-the-badge)](https://github.com/sami001230/nexus/releases)
[![Changelog](https://img.shields.io/badge/Changelog-v1.0.0-6366F1?style=for-the-badge)](CHANGELOG.md)

**زبان‌ها:** [English](README.md) | **فارسی** | [Русский (روسی)](README.ru.md)

</div>

---

<div dir="rtl">

## دانلود نسخه `v1.0.0`

> تمامی فایل‌های اجرایی در بخش **[GitHub Releases](https://github.com/sami001230/nexus/releases/tag/v1.0.0)** قرار دارند و مخزن کاملاً **کلوزسورس** و بدون سورس‌کد است.

</div>

| پلتفرم | بسته انتشار | لینک دانلود مستقیم |
| :--- | :--- | :--- |
| **ویندوز ۶۴ بیتی (گرافیکی + هسته)** | نسخه پرتابل ویندوز + `nexuslink-client.exe` | [![Download Windows](https://img.shields.io/badge/Download-Windows_x64_.zip-0078D6?style=flat-square&logo=windows)](https://github.com/sami001230/nexus/releases/download/v1.0.0/NexusLink-Windows-x64-v1.0.0.zip) |
| **اندروید (نسخه امضاشده Release)** | فایل APK یونیورسال (`arm64-v8a`, `armeabi-v7a`, `x86_64`) | [![Download Android](https://img.shields.io/badge/Download-Android_.apk-3DDC84?style=flat-square&logo=android&logoColor=white)](https://github.com/sami001230/nexus/releases/download/v1.0.0/NexusLink-Android-v1.0.0.apk) |
| **کلاینت خط فرمان ویندوز (CLI)** | باینری مستقل ویندوز (`amd64`) | [![Download Windows CLI](https://img.shields.io/badge/Download-CLI_.exe-4B5563?style=flat-square)](https://github.com/sami001230/nexus/releases/download/v1.0.0/nexuslink-client-windows-amd64.exe) |
| **سرور لینوکس** | باینری سرور + پنل وب داخلی (`amd64`) | [![Download Linux Server](https://img.shields.io/badge/Download-Linux_Server-F59E0B?style=flat-square&logo=linux&logoColor=white)](https://github.com/sami001230/nexus/releases/download/v1.0.0/nexuslink-server-linux-amd64) |
| **اعتبارسنجی فایل‌ها** | هش‌های امنیتی SHA-256 | [![SHA256](https://img.shields.io/badge/Verify-SHA256SUMS.txt-111827?style=flat-square)](https://github.com/sami001230/nexus/releases/download/v1.0.0/SHA256SUMS.txt) |

<div dir="rtl">

برای مشاهده جزئیات کامل تغییرات، **[CHANGELOG.md](CHANGELOG.md)** یا صفحه **[Releases](https://github.com/sami001230/nexus/releases)** را ببینید.

---

## نصب سریع سرور (تک‌خطی + ویزارد پنل تحت وب)

روی سرور Ubuntu / Debian (`amd64`) با دسترسی `root` دستور زیر را اجرا کنید:

</div>

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh)
```

<div dir="rtl">

### امکانات ویزارد نصب خودکار (`install.sh`)
1. **دانلود و بررسی اصالت**: دریافت آخرین نسخه `nexuslink-server-linux-amd64` از GitHub Releases و تطبیق خودکار `SHA-256`.
2. **ویزارد راه‌اندازی پنل تحت وب (رابط پیش‌فرض مدیریت)**:
   - تعیین **پورت پنل** (پیش‌فرض: `8443`)
   - تعیین **مسیر آدرس پنل (`Path`)** (مثلاً `/` یا `/panel/`)
   - تعیین **نام کاربری و رمز عبور ادمین** (در صورت خالی گذاشتن رمز، به‌صورت خودکار رمز امن ساخته می‌شود)
   - **اتصال دامنه و دریافت گواهی SSL واقعی و معتبر (Let's Encrypt)**: بررسی تطابق DNS دامنه با آی‌پی سرور و دریافت خودکار گواهی SSL معتبر از طریق `certbot`.
3. **راه‌اندازی سرویس `systemd` و بررسی وضعیت زنده**: فعال‌سازی سرویس `nexuslink`، چک کردن پورت‌های باز، بررسی تاریخ انقضای SSL و تست اتصال به پنل وب.
4. **نصب دستور سراسری `nexus`**: پس از نصب، فقط کافی است دستور `nexus` را بزنید!

---

## مدیریت هسته با دستور `nexus`

در هر زمان با اجرای دستور `nexus` منوی کامل مدیریت سرور باز می‌شود:

</div>

```bash
nexus
```

<div dir="rtl">

یا می‌توانید مستقیماً از زیر‌دستورها استفاده کنید:

| دستور | عملکرد |
| :--- | :--- |
| `nexus status` | بررسی وضعیت سرویس، آدرس پنل وب، اعتبار SSL و پورت‌های باز |
| `nexus restart` | ریستارت هسته و پنل وب |
| `nexus logs` | مشاهده لاگ‌های زنده سرور (`journalctl`) |
| `nexus panel` | تغییر پورت، Path یا رمز عبور پنل وب |
| `nexus ssl` | دریافت یا تمدید گواهی SSL واقعی (Let's Encrypt) برای دامنه |
| `nexus update` | آپدیت خودکار هسته به آخرین نسخه در GitHub Releases |

> **نکته مهم:** از این پس مدیریت کاربران، اینباندها، ترافیک و لینک‌های اشتراک به‌صورت پیش‌فرض از طریق **پنل تحت وب** (`https://your-domain:port/path/`) انجام می‌شود.

---

## راه‌اندازی کلاینت (ویندوز و اندروید)

1. **ویندوز**: فایل `NexusLink-Windows-x64-v1.0.0.zip` را استخراج و `nexuslink.exe` را اجرا کنید (برای حالت TUN کامل با دسترسی Administrator اجرا شود).
2. **اندروید**: فایل امضاشده `NexusLink-Android-v1.0.0.apk` را نصب کنید، لینک ساب یا کانفیگ خود را ایمپورت کرده و متصل شوید.

---

## لایسنس و کپی‌رایت

**تمامی حقوق برای NexusLink محفوظ است (Copyright © 2026).**  
این نرم‌افزار به‌صورت کاملاً **کلوزسورس (Closed-Source)** و صرفاً در قالب باینری‌های کامپایل‌شده منتشر می‌شود. هرگونه مهندسی معکوس، دیکامپایل، تغییر یا بازنشر غیرمجاز ممنوع است. متن کامل حقوقی در فایل **[LICENSE](LICENSE)** موجود است.

</div>
