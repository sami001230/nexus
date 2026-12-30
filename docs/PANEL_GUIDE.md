# NexusLink Web Panel — User Guide & Feature Tour (راهنمای کامل پنل وب)

**[English](#english-guide) · [فارسی](#راهنمای-فارسی)**

---

<a id="راهنمای-فارسی"></a>
<div dir="rtl">

## راهنمای فارسی پنل مدیریت وب NexusLink

این راهنما بر اساس **اسکرین‌شات‌های واقعی و پاک‌سازی‌شده** از پنل زنده NexusLink تهیه شده و بخش‌های اصلی پنل و قابلیت‌های جدید مدیریت SSL، زیرون و ممیز خودکار ضد-DPI را به‌صورت قدم‌به‌قدم آموزش می‌دهد.

### ۱. داشبورد و پایش زنده (`System Overview`)

در صفحه اول پنل می‌توانید وضعیت لحظه‌ای هسته، مصرف حافظه و CPU، تعداد گوروتین‌ها، کاربران آنلاین، ترافیک زنده و سلامت موتورهای فعال (Xray، StealthWG، Zeron، Caddy و Cloudflare Zero Trust) را یک‌جا ببینید.

</div>

![NexusLink System Overview Dashboard](../assets/screenshots/01-dashboard.png)

<div dir="rtl">

- نوار **Live Bandwidth Matrix** ترافیک ورودی و خروجی را با بازه انتخابی (`2s` / `5s` / `10s`) نمایش می‌دهد.
- کارت **Core Engines Status** وضعیت دقیق هر پروتکل و سرویس جانبی را با نشانگر `Running` / `External` / `Stopped` نشان می‌دهد.

---

### ۲. مدیریت اینباندها، انتخاب‌گرهای زیرون و بانک SSL (`Inbounds`)

در مودال **ویرایش و افزودن اینباند**، تنظیمات **Zeron Authoritative DNS** به شکل کامل یکپارچه شده‌اند:

1. **فیلدهای گزینه‌ای (بدون تایپ دستی):**
   - `record_type` به‌صورت منوی کشویی شامل `auto` (چرخش هوشمند)، `a` (بهترین برای نت ملی)، `aaaa`، `txt`، `cname`، `mx` و `srv`.
   - `subdomain_style` به‌صورت منوی کشویی شامل `base36-var` (پیشنهادی ضد-DPI)، `cdn-hyphen`، `pico-mtu` (MTU ۵۱۲ بایتی)، `base36-cdn`، `cloud-words` و `omni`.
2. **انتخاب‌گر و صدور SSL برای زیرون (Zeron SSL Vault & Issue SSL):**
   - در تب `Security / TLS` هم در مودال **Edit Inbound** و هم در مودال **Add Inbound** می‌توانید از **بانک SSL (`SSL Vault`)** گواهی آماده انتخاب کنید، مسیر فایل وارد کنید (`File Path`)، متن PEM بچسبانید (`Paste PEM`)، سلامت گواهی را بررسی کنید (`Verify SSL Health`) یا مستقیماً گواهی جدید Let's Encrypt / Self-Signed صادر و متصل کنید (`Issue & Bind SSL`).
3. **حذف ایمن گواهی SSL با جایگزینی خودکار (Auto-Fallback):**
   - هنگام حذف یک گواهی از بانک SSL (چه داخل مودال اینباند و چه از صفحه `Security & SSL`)، تمام اینباندها و API پنلی که به آن گواهی متصل بودند **به‌صورت خودکار** به یکی از گواهی‌های باقی‌مانده در بانک (یا در صورت خالی شدن بانک به `/etc/nexuslink/certs/server-auto.crt`) منتقل می‌شوند، `CertPinSHA256` دوباره محاسبه می‌شود و پیام اطلاع‌رسانی دقیق فهرست اینباندهای منتقل‌شده را به شما نمایش می‌دهد.
4. **دسته‌بندی Anti-DPI:**
   - استراتژی‌های پیشنهادی (`fibonacci_split`، `adaptive`، `carrier_auto`، `split_first_byte`) در ابتدای لیست، گزینه‌های پیشرفته اپراتورها در میانه و گزینه‌های قدیمی (Legacy) در انتهای لیست قرار گرفته‌اند.

</div>

![Zeron Edit Inbound Security & SSL Vault Modal](../assets/screenshots/02-inbounds-zeron-ssl.png)

<div dir="rtl">

---

### ۳. امنیت، بانک SSL و ممیز خودکار ضد-DPI (`Security & SSL`)

در صفحه **Security & SSL** علاوه بر مدیریت گواهی‌های ذخیره‌شده (`Verify` / `Delete` / `Issue & Save`) و `AuthJail`، کارت **DPI Stealth Self-Auditor (/100)** به‌صورت **خودکار** عمل می‌کند:

- به‌محض باز کردن صفحه، ممیزی به‌صورت خودکار اجرا می‌شود و امتیاز واقعی از `100` همراه با برچسب وضعیت (`GHOST_TIER` / `HARDENED` / `MODERATE_RISK` / `HIGH_RISK`) نمایش داده می‌شود.
- دکمه **`Auto (30s): ON`** (به‌صورت پیش‌فرض روشن) هر ۳۰ ثانیه امتیاز و بررسی‌ها را تازه می‌کند.
- دکمه **`Copy Report`** خلاصه متنی کامل امتیاز و پیشنهادهای اصلاحی را در کلیپ‌بورد کپی می‌کند.
- بخش‌های بررسی‌شده شامل **Panel & OpSec**، **TLS & PKI**، **Anti-ML & Rotation** و **Fingerprint Hygiene** هستند و هر کارت راهکار دقیق بهبود را زیر آن نمایش می‌دهد.

</div>

![Security & SSL Vault and Auto DPI Stealth Self-Auditor](../assets/screenshots/03-security-auto-audit.png)

<div dir="rtl">

---

### ۴. کاربران و لینک‌های اشتراک (`Clients`)

در صفحه **Clients** می‌توانید کاربران را مدیریت کنید، سهمیه ترافیک و تاریخ انقضا تعیین کنید، محدودیت IP/HWID بگذارید، با یک کلیک **لینک اتصال و QR (`Links`)** دریافت کنید یا سهمیه (`+GB`) اضافه نمایید.

</div>

![Clients and Multi-Transport URIs](../assets/screenshots/04-clients-subscriptions.png)

---

<a id="english-guide"></a>

## English Guide — NexusLink Web Control Panel

This guide walks through the live NexusLink web panel using **real, sanitized screenshots** (`example.com`, `example.org`, `203.0.113.x`, `node-eu-01`).

### 1. System Overview Dashboard

Monitor real-time bandwidth (`2s` / `5s` / `10s`), CPU/goroutines, memory/anti-OOM headroom, active sessions, and per-engine health (`NexusLink Core`, `Xray-core`, `StealthWG`, `Zeron v4 DNS`, `Cloudflare Zero Trust`, and `Caddy HTTPS / Decoy`) from a single screen.

*(See screenshot above: `01-dashboard.png`.)*

### 2. Inbounds, Zeron Dropdowns & SSL Vault

In both the **Edit Inbound** and **Add Inbound** modals:

- **Dropdowns instead of manual typing for Zeron:**
  - `record_type`: `auto`, `a` (recommended for strict NIN), `aaaa`, `txt`, `cname`, `mx`, `srv`.
  - `subdomain_style`: `base36-var`, `cdn-hyphen`, `pico-mtu` (512B strict MTU), `base36-cdn`, `cloud-words`, `omni`.
- **Zeron SSL Vault & Issue SSL:** Under `Security / TLS`, pick a reusable certificate from the **SSL Vault**, provide a **File Path**, paste raw **PEM**, run **Verify SSL Health**, or issue a new Let's Encrypt / Self-Signed certificate via **Issue & Bind SSL**.
- **Safe SSL Deletion with Automatic Fallback:** Deleting a certificate from the SSL Vault automatically reassigns any referencing transports (`stealth-tcp`, `xhttp`, `wss`, `h2masque`, `zeron`) and the panel API to another remaining certificate in the vault (or `/etc/nexuslink/certs/server-auto.{crt,key}` if none remain), recomputes `CertPinSHA256`, saves `config.json`, and displays a clear notice listing every affected transport and its new fallback certificate.
- **Organized Anti-DPI Presets:** Recommended safe L4 strategies (`fibonacci_split`, `adaptive`, `carrier_auto`, `split_first_byte`) appear at the top; ISP-specific options in the middle; legacy presets at the bottom.

*(See screenshot above: `02-inbounds-zeron-ssl.png`.)*

### 3. Security, SSL Vault & Auto DPI Stealth Self-Auditor (`/100`)

The **DPI Stealth Self-Auditor (/100)** card runs automatically when you open **Security & SSL**:

- **`Auto (30s): ON`** toggle (enabled by default) refreshes the score every 30 seconds.
- **`Copy Report`** exports a clean plain-text summary of the score, verdict, and per-check recommendations.
- Individual cards cover **Panel & OpSec**, **TLS & PKI**, **Anti-ML & Rotation**, and **Fingerprint Hygiene**.

*(See screenshot above: `03-security-auto-audit.png`.)*

### 4. Clients & Multi-Transport Subscriptions

Manage client quotas, expiry, max concurrent IPs/HWIDs, one-click **`+GB`** top-ups, and multi-transport connection URIs / QR codes (**`Links`**).

*(See screenshot above: `04-clients-subscriptions.png`.)*
