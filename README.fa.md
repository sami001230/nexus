<div align="center" dir="rtl">

<img src="./assets/social-preview.png" alt="NexusLink — پلتفرم چندپروتکله تونل رمزنگاری‌شده، مش P2P و پنل مدیریت وب" width="100%" />

# NexusLink (نکسوس‌لینک)

### نسل جدید پلتفرم تونل رمزنگاری‌شده چندپروتکله، شبکه مش P2P و پنل مدیریت حرفه‌ای

**طراحی‌شده برای پایداری حداکثری در شرایط اختلال شدید و نت ملی، گیمینگ کم‌تأخیر، عبور از CDN و رله‌های رایگان، و اتصال مستقیم P2P روی لینوکس، ویندوز و اندروید.**

[![آخرین نسخه](https://img.shields.io/github/v/release/sami001230/nexus?style=for-the-badge&color=008771&label=%D8%A2%D8%AE%D8%B1%DB%8C%D9%86%20%D9%86%D8%B3%D8%AE%D9%87)](https://github.com/sami001230/nexus/releases/latest)
[![تعداد دانلود](https://img.shields.io/github/downloads/sami001230/nexus/total?style=for-the-badge&color=2563eb&label=%D8%AF%D8%A7%D9%86%D9%84%D9%88%D8%AF%D9%87%D8%A7)](https://github.com/sami001230/nexus/releases)
[![پلتفرم‌ها](https://img.shields.io/badge/Platform-Linux%20%7C%20Windows%20%7C%20Android-0ea5e9?style=for-the-badge)](https://github.com/sami001230/nexus/releases/latest)
[![آپدیت دلتا](https://img.shields.io/badge/Android%20OTA-NXDELTA1%20%DA%A9%D9%85%E2%80%8C%D8%AD%D8%AC%D9%85-f59e0b?style=for-the-badge)](https://github.com/sami001230/nexus/releases/latest)
[![تاییدیه امنیتی](https://img.shields.io/badge/Integrity-SHA--256%20Verified-22c55e?style=for-the-badge)](./SECURITY.md)

[English](./README.md) · **فارسی** · [العربية](./README.ar.md) · [Русский](./README.ru.md) · [中文](./README.zh.md)

**[دانلود نسخه `v3.2.4` ←](https://github.com/sami001230/nexus/releases/latest)** &nbsp;|&nbsp; **[راهنمای تصویری پنل وب ←](./docs/PANEL_GUIDE.md)** &nbsp;|&nbsp; **[رله‌های رایگان مستقل ←](./standalone-relays/README.md)**

</div>

---

<div dir="rtl">

## چرا NexusLink؟

ابزارهای معمولی به یک پروتکل تکی وابسته‌اند و با کوچک‌ترین تغییر در شبکه از کار می‌افتند. **NexusLink** یک هسته چندپروتکله قدرتمند (Go)، کلاینت بومی ویندوز و اندروید (Flutter)، پنل وب ضدشناسایی و شبکه مش P2P را در **یک پلتفرم یکپارچه** جمع کرده است:

| ویژگی کلیدی | چه چیزی دریافت می‌کنید؟ |
| :--- | :--- |
| **هسته چندپروتکله (Multi-Transport)** | پشتیبانی از **XHTTP اختصاصی پشت CDN** (با رمزنگاری پساکوانتومی E2E)، **StealthWG**، **StealthTCP**، **ShadowTLS**، **MieruStream**، **OLCRTC**، **H2MASQUE** و **شیر و خورشید (ShiroKhorshid)** با اسکنر IP تمیز دو‌مرحله‌ای. |
| **مقاومت در قطعی شدید و نت ملی (`Zeron`)** | تونل DNS اختصاصی با اسکنر داخلی کل رنج IPها، ارتقای خودکار و سریع به **DNS-over-TCP** زیر پکت‌لاس شدید UDP، تکرار انتخابی بسته‌های حیاتی، کنترل حجم پایدار و فالبک خودکار روی IP مستقیم. |
| **اتصال بدون سرور و رله‌های رایگان (`XDrive` + Relays)** | تونل از بستر **گوگل درایو (`XDrive Mux v5`)** با بسته‌بندی متادیتا برای حذف تأخیر اضافه، و اسکریپت‌های آماده برای **ورکرهای کلادفلر و آروان‌کلود**، **Google Apps Script** و **هاست PHP/وردپرس**. |
| **شبکه مش P2P (`NexusMesh`)** | شبکه داخلی رمزنگاری‌شده (`100.64.0.0/10`) سازگار با Tailscale، عبور از **Symmetric NAT**، رله **Split-HTTP DERP** با بچینگ فریم، پوشش DTLS روی رله UDP، مسیریابی چندگامی بدون حلقه، Exit Node و عیب‌یابی لحظه‌ای. |
| **آپدیت کم‌حجم اندروید (`NXDELTA1`)** | دریافت پچ‌های دلتای تاییدشده با `SHA-256` درون برنامه (**۳۳٪ تا ۳۹٪ کم‌حجم‌تر** از APK کامل)، با امضای **v2 + v3** و پشتیبانی کامل از `targetSdkVersion=35` و صفحات ۱۶ کیلوبایتی. |
| **پنل وب ضدشناسایی و نصب تک‌دستوری** | دریافت خودکار SSL با **Caddy**، بهینه‌سازی کرنل **BBR**، همگام‌سازی خودکار لینک ساب، پشتیبانی از **Cloudflare Zero Trust**، صفحه پوششی (Decoy) واقعی و ابزار امتیازدهی امنیتی `/100`. |

---

## کدام حالت برای شرایط شما مناسب‌تر است؟

| شرایط شبکه | پروتکل پیشنهادی | مزایا |
| :--- | :--- | :--- |
| **استفاده روزمره و سرور پشت CDN** | **XHTTP (CDN)** | سرعت بالا، استریم واقعی HTTP/2، رمزنگاری پساکوانتومی و مخفی ماندن IP اصلی سرور. |
| **گیمینگ کم‌پینگ و اتصال مستقیم** | **StealthWG / StealthTCP** | چندپورتی هم‌زمان، محافظت Strict SNI در برابر پروب فعال، پایداری بالا روی موبایل و دسکتاپ. |
| **قطعی کامل بین‌الملل / نت ملی** | **Zeron (تونل DNS)** | اسکنر داخلی رزالور سالم، ارتقای خودکار به DNS-over-TCP و سازگاری کامل با رکورد `A`-only و سقف `512B`. |
| **بدون سرور VPS / هاست رایگان** | **XDrive / Workers / PHPBridge** | اجرا روی گوگل درایو (`Mux v5`)، ورکر کلادفلر/آروان (بدون نیاز به Env) یا هاست وردپرس. |
| **شبکه خصوصی تیمی و گیم LAN** | **NexusMesh (P2P)** | اتصال مستقیم دستگاه‌به‌دستگاه، اشتراک فایل، گیم LAN و مسیریابی از طریق Exit Node. |

---

## نصب تک‌دستوری روی سرور لینوکس (`amd64` و `arm64`)

با یک دستور، هسته سرور با تاییدیه `SHA-256`، پنل وب، تنظیمات BBR، وب‌سرور Caddy و ابزار مدیریتی `nexus` به‌صورت کامل نصب می‌شوند:

</div>

```bash
curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh | sudo bash
```

<div dir="rtl">

### حالت‌های پرکاربرد نصب و مدیریت

| حالت | دستور اجرا |
| :--- | :--- |
| **نصب با دامنه و HTTPS خودکار** *(پیشنهادی)* | `curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh \| sudo bash -s -- --domain panel.example.com` |
| **نصب با دامنه + پیشوند ساب سفارشی** | `curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh \| sudo bash -s -- --domain panel.example.com --sub-path /nxfeed,/s` |
| **رفع خطای `404` لینک اشتراک پشت Caddy** | `sudo nexus caddy-sync --sub-path /your-sub-prefix` |
| **نصب با Cloudflare Zero Trust** | `curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh \| sudo bash -s -- --cf-token <TOKEN>` |
| **نصب خودکار بدون سوال** | `curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh \| sudo bash -s -- --non-interactive` |
| **آپدیت هسته سرور (با Rollback خودکار)** | `sudo nexus update` |

<details>
<summary><b>مشاهده دستورهای ابزار <code>nexus</code> و مسیریابی امن Caddy</b></summary>

</div>

```bash
nexus info        # نمایش آدرس پنل، دامنه فعال، پیشوندهای اشتراک و وضعیت سرویس‌ها
nexus status      # وضعیت سرویس nexuslink
nexus logs        # مشاهده لاگ زنده سرور
nexus caddy-sync  # همگام‌سازی و تعمیر مسیرهای Caddy برای پنل و لینک اشتراک
nexus restart     # راه‌اندازی مجدد سرویس
nexus update      # آپدیت هسته با بررسی SHA-256 و بازگشت خودکار در صورت خطا
nexus uninstall   # حذف کامل سرویس و فایل‌های مدیریت‌شده
```

<div dir="rtl">

برای حداکثر مخفی‌سازی (**Zero-Exposure**)، Caddy فقط مسیر مخفی پنل و پیشوندهای اشتراک تعریف‌شده را به پنل هدایت می‌کند و هرگونه درخواست به `/api/*`، `/admin` یا `/login` یک صفحه وب عادی (Decoy) دریافت می‌کند.

</details>

---

## تغییرات مهم نسخه `v3.2.4`

- **ارتقای XDrive به `Mux v5`:** بسته‌بندی فریم‌های کوچک در متادیتای گوگل درایو (`inline_small_objects`) برای کاهش تأخیر، جداسازی چنددستگاهی `clientID + runID`، کلیدهای رمزنگاری وابسته به نسل، ارسال بایت‌های اولیه همراه با بازشدن استریم، پاک‌سازی غیرمسدودکننده در پس‌زمینه و پولینگ تطبیقی با کنترل `429`/`503`.
- **مقاوم‌سازی Zeron بدون افت قابلیت‌های قبلی (Zero-Regression):** ارتقای سریع‌تر به **DNS-over-TCP** زیر پکت‌لاس شدید UDP با ریکاوری خودکار UDP، تکرار انتخابی بسته‌های حیاتی روی رزالورهای سالم، کنترل حجم پایدار (Volume Pacing) و حذف قفل روی I/O.
- **بازطراحی و ارتقای NexusMesh P2P:** بچینگ آپلینک Split-HTTP DERP (`X-Edge-Batch: 1`) و مسیریابی یونیکست `X-Edge-Target`، پوشش DTLS برای رله UDP (`NXDR`)، بایندینگ سوکت برنده (`bestConn`) در Symmetric NAT، پخش کنترل‌شده Punchy، مسیریابی چندگامی `SelectForwardNextHop`، مدیریت هوشمند همتاهای بیکار (`LazyPeerManager`) و تله‌متری لحظه‌ای + عیب‌یابی دو‌سروره STUN.
- **پایداری و ضد-DPI سایر ترنسپورت‌ها:** ارتقای `ShadowTLS` (اولویت سرورهای اهداکننده Go TLS 1.3 + نرم‌سازی کول‌داون)، `PHPBridge` (پشتیبانی `WriteDeadline` + پاک‌سازی سشن‌های رهاشده)، `MieruStream` (Keepalive ۲۰ ثانیه‌ای NAT + رفع قفل HoL + `ControlSocketProtect`)، `OLCRTC` (بیدارباش فوری ددلاین + تایم‌اوت ۱۵/۳۵ ثانیه‌ای ICE)، `StealthStream`، `Opulent` و `StealthWG`.
- **پچ‌های دلتای اندروید (`NXDELTA1`):** شامل ۴ پچ تاییدشده ارتقا از `v3.2.3` به `v3.2.4` با **۳۳.۷٪ تا ۳۹.۴٪ کاهش حجم**.

---

## دانلود فایل‌های رسمی (`v3.2.4`)

تمام **۲۰ فایل تاییدشده** در **[صفحه ریلیز `v3.2.4`](https://github.com/sami001230/nexus/releases/tag/v3.2.4)** همراه با `SHA256SUMS.txt` و `core-manifest.json` قرار دارند:

| پلتفرم | معماری / نسخه | دانلود مستقیم | پچ دلتا (`v3.2.3 → v3.2.4`) |
| :--- | :--- | :--- | :--- |
| **اندروید** *(پیشنهادی)* | `arm64-v8a` | [`nexuslink-android-arm64-v8a.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-arm64-v8a.apk) | [`arm64-v8a.nxdelta`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-arm64-v8a-v3.2.3-to-v3.2.4.nxdelta) *(۳۹.۴٪ کم‌حجم‌تر)* |
| **اندروید** *(۳۲ بیتی)* | `armeabi-v7a` | [`nexuslink-android-armeabi-v7a.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-armeabi-v7a.apk) | [`armeabi-v7a.nxdelta`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-armeabi-v7a-v3.2.3-to-v3.2.4.nxdelta) *(۳۸.۴٪ کم‌حجم‌تر)* |
| **اندروید** *(x86_64)* | `x86_64` | [`nexuslink-android-x86_64.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-x86_64.apk) | [`x86_64.nxdelta`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-x86_64-v3.2.3-to-v3.2.4.nxdelta) *(۳۸.۱٪ کم‌حجم‌تر)* |
| **اندروید** *(یونیورسال)* | `Universal` | [`nexuslink-android-universal.apk`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-universal.apk) | [`universal.nxdelta`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-android-universal-v3.2.3-to-v3.2.4.nxdelta) *(۳۳.۷٪ کم‌حجم‌تر)* |
| **دسکتاپ ویندوز** | `x64` | [`nexuslink-windows-x64.zip`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-windows-x64.zip) | — |
| **کلاینت CLI ویندوز** | `amd64` | [`nexuslink-client-windows-amd64.exe`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-client-windows-amd64.exe) | — |
| **سرور لینوکس** | `amd64` | [`nexuslink-server-linux-amd64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-amd64.gz) | — |
| **سرور لینوکس** | `arm64` | [`nexuslink-server-linux-arm64.gz`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-server-linux-arm64.gz) | — |
| **کلاینت CLI لینوکس** | `amd64` | [`nexuslink-client-linux-amd64`](https://github.com/sami001230/nexus/releases/latest/download/nexuslink-client-linux-amd64) | — |
| **مانیفست OTA و هش‌ها** | همه | [`core-manifest.json`](https://github.com/sami001230/nexus/releases/latest/download/core-manifest.json) · [`SHA256SUMS.txt`](https://github.com/sami001230/nexus/releases/latest/download/SHA256SUMS.txt) | ۱۰۰٪ تاییدشده |

### بررسی صحت فایل‌ها (SHA-256)

</div>

```bash
# لینوکس / macOS
sha256sum -c SHA256SUMS.txt --ignore-missing

# ویندوز (PowerShell)
Get-FileHash .\nexuslink-windows-x64.zip -Algorithm SHA256
```

<div dir="rtl">

---

## رله‌های رایگان و مستقل (`standalone-relays/`)

اسکریپت‌های آماده دیپلوی بدون نیاز به باینری سرور، قابل اجرا روی هاست‌های رایگان و اشتراکی:

- **PHP / WordPress (`NL-WP-v2`)**: [`standalone-relays/php/`](./standalone-relays/php/README.md) (`wp-bridge.php` — سی‌پنل، دایرکت‌ادمین، پلسک، وردپرس و Nginx/Caddy)
- **ورکرهای کلادفلر و آروان‌کلود**: [`standalone-relays/workers/`](./standalone-relays/workers/README.md) (`cloudflare-worker.js`, `arvancloud-worker.js` — بدون نیاز به متغیر محیطی)
- **Google Apps Script (GAS و XDrive)**: [`standalone-relays/gas/`](./standalone-relays/gas/README.md) (`gas_relay_code.gs`, `xdrive_bridge_code.gs`)

---

## امنیت، مستندات و پشتیبانی

- **راهنمای تصویری پنل وب:** [docs/PANEL_GUIDE.md](./docs/PANEL_GUIDE.md)
- **سیاست امنیتی:** [SECURITY.md](./SECURITY.md)
- **سیاست حریم خصوصی:** [PRIVACY.md](./PRIVACY.md)
- **گزارش تغییرات نسخه‌ها:** [CHANGELOG.md](./CHANGELOG.md)
- **گزارش باگ یا پیشنهاد:** [GitHub Issues](https://github.com/sami001230/nexus/issues)

<div align="center">

**اگر NexusLink به شما کمک کرد، با دادن یک ⭐ Star از توسعه پروژه حمایت کنید!**

</div>

</div>
