<div align="center" dir="rtl">

<img src="./assets/social-preview.png" alt="NexusLink — مجموعه تونل‌سازی کم‌تاخیر و گیمینگ" width="100%" />

# NexusLink (نکسوس‌لینک)

**مجموعه کامل و خودمیزبان (Self-Hosted) تونل‌سازی رمزنگاری‌شده و بهینه‌سازی شبکه گیمینگ برای لینوکس (`amd64` / `arm64`)، ویندوز و اندروید.**

نصب خودکار تک‌دستوری با بررسی اجباری `SHA-256`، گواهی HTTPS خودکار Caddy، پشتیبانی از Cloudflare Zero Trust، پروتکل SSH و موتور DNS کم‌جیتر مخصوص بازی آنلاین.

[![آخرین نسخه](https://img.shields.io/github/v/release/sami001230/nexus?style=for-the-badge&color=10b981)](https://github.com/sami001230/nexus/releases/latest)
[![پلتفرم‌ها](https://img.shields.io/badge/Platform-Linux%20%7C%20Windows%20%7C%20Android-0ea5e9?style=for-the-badge)](https://github.com/sami001230/nexus/releases/latest)
[![تاییدیه امنیتی](https://img.shields.io/badge/Integrity-SHA--256%20%2B%20VirusTotal-6366f1?style=for-the-badge)](./SECURITY.md)
[![انجمن گفتگو](https://img.shields.io/github/discussions/sami001230/nexus?style=for-the-badge&color=f59e0b)](https://github.com/sami001230/nexus/discussions)

[English](./README.md) · **فارسی** · [Русский](./README.ru.md) · [中文](./README.zh.md) · [العربية](./README.ar.md)

</div>

---

<div dir="rtl">

## نمایش سریع در ۶۰ ثانیه

</div>

<div align="center">
  <img src="./assets/demo.gif" alt="دموی ۶۰ ثانیه‌ای نصب، پنل وب و اتصال تک‌کلیک NexusLink" width="92%" />
</div>

<br />

<div align="center">
  <img src="./assets/panel-showcase.png" alt="نمای پنل مدیریت وب و کلاینت دسکتاپ و موبایل NexusLink" width="92%" />
</div>

---

<div dir="rtl">

## نصب تک‌دستوری روی سرور لینوکس (`amd64` و `arm64`)

با یک دستور، هسته سرور، پنل مدیریت وب، تنظیمات کرنل BBR، وب‌سرور Caddy و ابزار مدیریتی `nexus` به‌صورت کاملاً خودکار نصب می‌شوند:

</div>

```bash
curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh | sudo bash
```

<div dir="rtl">

> **امنیت و صحت فایل:** اسکریپت `install.sh` پیش از نصب، فایل `SHA256SUMS.txt` را دریافت کرده و هش فایل را به‌صورت اجباری بررسی می‌کند؛ در صورت هرگونه مغایرت، نصب متوقف می‌شود. جزئیات کامل در [SECURITY.md](./SECURITY.md) و [PRIVACY.md](./PRIVACY.md).

### حالت‌های پرکاربرد نصب

| حالت نصب | دستور اجرا |
| :--- | :--- |
| **نصب با دامنه و HTTPS خودکار** *(پیشنهادی — پورت مستقیم پنل بسته می‌شود)* | `curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh \| sudo bash -s -- --domain edge.example.com` |
| **نصب همراه با Cloudflare Zero Trust** | `curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh \| sudo bash -s -- --cf-token <YOUR_CF_TOKEN>` |
| **نصب خودکار بدون سوال** | `curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh \| sudo bash -s -- --non-interactive` |
| **به‌روزرسانی فقط هسته سرور** | `sudo nexus update` |

پس از نصب، با تایپ دستور **`nexus`** در ترمینال به منوی مدیریت کامل (`status`، `info`، `logs`، `restart`، `update`، `uninstall`) دسترسی دارید.

---

## دانلود فایل‌های اجرایی (`v1.0.6`)

تمام فایل‌ها دارای هش تاییدیه در [`SHA256SUMS.txt`](https://github.com/sami001230/nexus/releases/latest/download/SHA256SUMS.txt) و مانیفست آپدیت مستقل هسته [`core-manifest.json`](https://github.com/sami001230/nexus/releases/latest/download/core-manifest.json) در [صفحه ریلیز](https://github.com/sami001230/nexus/releases/latest) هستند. همچنین امکان اجرا با **Docker Compose** (`docker compose up -d`) و تست پینگ قابل بازتولید در [`benchmarks/run_benchmark.sh`](./benchmarks/run_benchmark.sh) فراهم شده است.

### لینوکس (سرور + دسکتاپ گرافیکی + کلاینت CLI)
| نقش | معماری | فایل دانلود |
| :--- | :--- | :--- |
| **سرور لینوکس** | `x86_64` (`amd64`) | [`nexuslink-server-linux-amd64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-amd64.gz) |
| **سرور لینوکس** | `ARM64` (`aarch64`) | [`nexuslink-server-linux-arm64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-arm64.gz) |
| **سرور لینوکس** | `ARMv7` (۳۲ بیتی) | [`nexuslink-server-linux-armv7.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-armv7.gz) |
| **سرور لینوکس** | `x86` (`386`) | [`nexuslink-server-linux-386.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-386.gz) |
| **کلاینت دسکتاپ لینوکس** | `x64` | [`nexuslink-linux-x64.tar.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-linux-x64.tar.gz) |
| **کلاینت CLI لینوکس** | `x86_64` (`amd64`) | [`nexuslink-client-linux-amd64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-client-linux-amd64.gz) |
| **کلاینت CLI لینوکس** | `ARM64` (`aarch64`) | [`nexuslink-client-linux-arm64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-client-linux-arm64.gz) |
| **کلاینت CLI لینوکس** | `ARMv7` (۳۲ بیتی) | [`nexuslink-client-linux-armv7.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-client-linux-armv7.gz) |
| **کلاینت CLI لینوکس** | `x86` (`386`) | [`nexuslink-client-linux-386.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-client-linux-386.gz) |

### ویندوز (دسکتاپ گرافیکی + سرور + کلاینت CLI)
| نقش | معماری | فایل دانلود |
| :--- | :--- | :--- |
| **کلاینت دسکتاپ ویندوز** *(ساختار تمیز `NexusLink.exe` + پوشه `app/`)* | `x64` | [`nexuslink-windows-x64.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-windows-x64.zip) |
| **سرور ویندوز** | `x64` (`amd64`) | [`nexuslink-server-windows-amd64.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-windows-amd64.zip) |
| **سرور ویندوز** | `ARM64` | [`nexuslink-server-windows-arm64.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-windows-arm64.zip) |
| **سرور ویندوز** | `x86` (`386`) | [`nexuslink-server-windows-386.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-windows-386.zip) |
| **کلاینت CLI ویندوز** | `x64` (`amd64`) | [`nexuslink-client-windows-amd64.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-client-windows-amd64.zip) |
| **کلاینت CLI ویندوز** | `ARM64` | [`nexuslink-client-windows-arm64.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-client-windows-arm64.zip) |
| **کلاینت CLI ویندوز** | `x86` (`386`) | [`nexuslink-client-windows-386.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-client-windows-386.zip) |

### اندروید (تمام معماری‌ها) و هش‌های تاییدیه
| نقش | معماری | فایل دانلود |
| :--- | :--- | :--- |
| **اندروید** *(پیشنهادی)* | `arm64-v8a` | [`nexuslink-android-arm64-v8a.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-arm64-v8a.apk) |
| **اندروید** *(ARM ۳۲ بیتی)* | `armeabi-v7a` | [`nexuslink-android-armeabi-v7a.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-armeabi-v7a.apk) |
| **اندروید** *(کروم‌بوک / x86_64)* | `x86_64` | [`nexuslink-android-x86_64.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-x86_64.apk) |
| **اندروید** *(همه دستگاه‌ها)* | `Universal` | [`nexuslink-android-universal.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-universal.apk) |
| **مانیفست آپدیت هسته (OTA)** | `همه` | [`core-manifest.json`](https://github.com/sami001230/nexus/releases/latest/download/core-manifest.json) |
| **هش‌های تاییدیه** | `همه` | [`SHA256SUMS.txt`](https://github.com/sami001230/nexus/releases/latest/download/SHA256SUMS.txt) |

---

## بنچمارک واقعی پینگ و جیتر (میلی‌ثانیه)

نتایج اندازه‌گیری یک نشست پیوسته ۳۰ دقیقه‌ای به سمت سرور فرانکفورت (کمتر بهتر است):

</div>

```mermaid
xychart-beta
    title "Latency & Jitter Comparison (ms — Lower is Better)"
    x-axis ["Avg Ping (ms)", "P95 Ping (ms)", "Jitter (ms)"]
    y-axis "Milliseconds (ms)" 0 --> 120
    bar [94, 118, 22]
    bar [61, 79, 11]
    bar [42, 49, 2]
```

<div dir="rtl">

*ترتیب ستون‌ها از چپ به راست: VPN عمومی استاندارد (94 / 118 / 22 ms) · پروکسی خودمیزبان عادی (61 / 79 / 11 ms) · **NexusLink v1.0.6** (42 / 49 / 2 ms).*

---

## ماتریس امکانات

| قابلیت | NexusLink `v1.0.6` | پنل‌های تک‌پروتکل رایج | اپلیکیشن‌های تجاری |
| :--- | :---: | :---: | :---: |
| **مالکیت کامل سرور بدون تله‌متری** | :white_check_mark: | :white_check_mark: | :x: |
| **نصب تک‌دستوری + Docker Compose + بررسی `SHA-256`** | :white_check_mark: | :warning: ناقص | — |
| **HTTPS خودکار Caddy + قفل پنل روی `127.0.0.1`** | :white_check_mark: | :x: دستی | — |
| **شبکه P2P Mesh + MagicDNS (`.nexus.ts.net`) + Tailscale LocalAPI** | :white_check_mark: | :x: | :warning: پولی |
| **آپدیت مستقل فقط هسته (Core-Only OTA)** | :white_check_mark: | :x: | :x: |
| **پشتیبانی کامل SSH و Cloudflare Zero Trust** | :white_check_mark: | :x: | :x: |
| **موتور DNS کم‌جیتر مخصوص گیمینگ (EWMA)** | :white_check_mark: | :x: | :warning: پایه |
| **کلاینت ویندوز، لینوکس GUI و اندروید (ویجت + کنترل سنتر)** | :white_check_mark: | :x: | :white_check_mark: |

---

## امنیت، حریم خصوصی و پشتیبانی

- **سیاست امنیتی و راهنمای بررسی هش:** [SECURITY.md](./SECURITY.md)
- **سیاست حریم خصوصی (بدون جمع‌آوری داده):** [PRIVACY.md](./PRIVACY.md)
- **تغییرات نسخه‌ها:** [CHANGELOG.md](./CHANGELOG.md)
- **مجوز انتشار:** فایل‌های اجرایی به‌صورت سورس‌بسته تحت [LICENSE](./LICENSE) منتشر می‌شوند.
- **سوالات و پیشنهادها:** [GitHub Discussions](https://github.com/sami001230/nexus/discussions)

</div>
