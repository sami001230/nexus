# WordPress / PHP Bridge Relay (`wp-bridge.php`)

اسکریپت مستقل و بدون وابستگی خارجی برای پیاده‌سازی پروتکل رمزنگاری‌شده **NL-WP-v2** روی هاست‌های اشتراکی PHP 8.x (cPanel، DirectAdmin، LiteSpeed، Nginx/PHP-FPM و سایت‌های وردپرس).

Standalone, zero-dependency PHP 8.x implementation of **NL-WP-v2** (AES-256-GCM + HKDF-SHA256 + blinded `keyTag` + anti-replay + multi-frame batching + ARQ) with realistic WordPress HTML/REST JSON decoy responses for unauthenticated probes.

## پیش‌نیازها / Requirements
- PHP `8.0+` (توصیه: `8.1+` یا `8.2+`) با افزونه‌های استاندارد `openssl`, `hash`, `json`
- دسترسی نوشتن در دایرکتوری موقت (`sys_get_temp_dir()` یا `NL_WP_SPOOL_DIR`)

## آموزش گام‌به‌گام نصب در cPanel (بدون نیاز به VPS یا هسته سرور)

1. **ورود به File Manager:**
   - وارد **cPanel** شوید و از بخش **Files** روی **File Manager** کلیک کنید.
   - وارد پوشه `public_html` شوید (توصیه می‌شود یک پوشه غیرتداخلی و عادی بسازید، مثلاً `+ Folder` → نام `assets-sync`).
2. **آپلود `wp-bridge.php`:**
   - داخل همان پوشه روی **Upload** کلیک کرده و فایل `wp-bridge.php` را آپلود کنید.
   - روی `wp-bridge.php` کلیک راست → **Change Permissions** را بزنید و دسترسی را روی **`0644`** قرار دهید.
3. **ساخت فایل تنظیمات `wp-bridge-config.php`:**
   - در همان پوشه کنار `wp-bridge.php` روی **`+ File`** کلیک کنید و نام آن را دقیقاً `wp-bridge-config.php` بگذارید.
   - روی `wp-bridge-config.php` کلیک راست → **Edit** بزنید و کد زیر را قرار دهید (حتماً کلید را عوض کنید):
     ```php
     <?php
     define('NL_WP_SECRET', 'REPLACE_WITH_STRONG_RANDOM_32_PLUS_BYTES_SECRET');
     define('NL_WP_RELAY_ID', 'wp-node-1');
     define('NL_WP_ALLOW_LEGACY_V1', false);
     define('NL_WP_DECOY_MODE', 'auto');
     define('NL_WP_MAX_CHUNK', 16384);
     define('NL_WP_MAX_SOCKETS', 16);
     ```
   - دسترسی `wp-bridge-config.php` را روی **`0640`** یا **`0600`** بگذارید.
4. **محافظت با `.htaccess` (بسیار مهم):**
   - یک فایل `.htaccess` در همان پوشه بسازید (یا در انتهای `.htaccess` موجود اضافه کنید) تا دسترسی مستقیم وب به فایل تنظیمات بسته شود:
     ```apache
     <Files "wp-bridge-config.php">
         Require all denied
     </Files>
     ```
5. **تنظیم نسخه PHP و افزونه‌ها:**
   - در cPanel به بخش **Software → Select PHP Version** (یا **MultiPHP Manager**) بروید.
   - نسخه **PHP 8.1** یا **8.2+** را انتخاب کنید و از فعال بودن افزونه‌های **`openssl`**, **`json`** و **`hash`** مطمئن شوید.
6. **تست Decoy و اتصال کلاینت:**
   - آدرس `https://yourdomain.com/assets-sync/wp-bridge.php` را در مرورگر باز کنید؛ باید یک صفحه عادی وردپرسی/HTML (بدون هدر تونل) نمایش داده شود.
   - سپس با `nexuslink-client.exe connect -c php-standalone.json -non-interactive -no-admin-prompt` (یا Import همین JSON در اپ ویندوز/اندروید) متصل شوید.

## راه‌اندازی روی DirectAdmin / WordPress

1. فایل `wp-bridge.php` را در یک مسیر مناسب آپلود کنید (مثلاً در ریشه سایت یا مسیر غیرتداخلی مانند `/wp-content/uploads/cache-sync.php` یا `/assets/sync.php`).
2. **بهترین روش تنظیم کلید (بدون دستکاری کد اصلی):** کنار `wp-bridge.php` یک فایل به نام `wp-bridge-config.php` بسازید (یا متغیرهای محیطی زیر را در پنل هاست تنظیم کنید):

```php
<?php
// wp-bridge-config.php — کنار wp-bridge.php قرار گیرد
define('NL_WP_SECRET', 'REPLACE_WITH_STRONG_RANDOM_32_PLUS_BYTES_SECRET');
define('NL_WP_RELAY_ID', 'wp-node-1');
define('NL_WP_ALLOW_LEGACY_V1', false);
define('NL_WP_DECOY_MODE', 'auto'); // auto | html | json
// اختیاری: محدودیت چانک و سوکت روی هاست‌های اشتراکی ضعیف
define('NL_WP_MAX_CHUNK', 16384);
define('NL_WP_MAX_SOCKETS', 16);
define('NL_WP_MAX_GLOBAL_SOCKETS', 64);
define('NL_WP_HOLDER_TTL', 60);
```

3. **بررسی حالت Decoy:** آدرس فایل را در مرورگر باز کنید؛ باید یک صفحه عادی HTML/JSON (بدون هیچ هدر `X-Nexus-Relay` یا `X-Powered-By`) برگردد.

## متغیرهای محیطی / Configuration Reference

| نام متغیر / Env Var | نام ثابت / PHP Constant | مقدار پیش‌فرض | توضیح / Description |
| :--- | :--- | :--- | :--- |
| `NL_WP_SECRET` (یا `NEXUS_PHP_KEY`) | `NL_WP_SECRET` / `NEXUS_PHP_PSK` | `CHANGE_ME_32_BYTE_SECRET` | کلید مشترک (حتماً تغییر دهید؛ حداقل ۳۲ بایت) |
| `NL_WP_RELAY_ID` | `NL_WP_RELAY_ID` / `NEXUS_RELAY_ID` | `default` | شناسه رله برای جداسازی کلیدهای HKDF |
| `NL_WP_SPOOL_DIR` | `NL_WP_SPOOL_DIR` / `NEXUS_SPOOL_DIR` | `temp/nl_wp_spool_*` | مسیر نگهداری صف موقت ARQ و وضعیت سشن |
| `NL_WP_MAX_CHUNK` | `NL_WP_MAX_CHUNK` / `NEXUS_MAX_CHUNK` | `32768` | سقف اندازه هر چانک (بایت، به صورت خودکار با `post_max_size` محدود می‌شود) |
| `NL_WP_MAX_SOCKETS` | `NL_WP_MAX_SOCKETS` | `32` | سقف سوکت هم‌زمان هر سشن |
| `NL_WP_MAX_GLOBAL_SOCKETS` | `NL_WP_MAX_GLOBAL_SOCKETS` | `128` | سقف کل سوکت‌های هم‌زمان |
| `NL_WP_DECOY_MODE` | `NL_WP_DECOY_MODE` | `auto` | نوع پاسخ فریبنده (`auto`, `html`, `json`) |
| `NL_WP_ALLOW_LEGACY_V1` | `NL_WP_ALLOW_LEGACY_V1` | `true` | سازگاری با نسخه قدیمی v1 (توصیه: `false` در استقرار جدید) |
| `NL_WP_HOLDER_TTL` | `NL_WP_HOLDER_TTL` | `120` | زمان بیکاری socket-holder (ثانیه) |

## محدودیت‌های هاست اشتراکی (LiteSpeed / Nginx / ModSecurity)
- در هاست‌های اشتراکی با `max_execution_time` کوتاه (`30s`) یا قوانین سخت‌گیرانه ModSecurity، مقدار `NL_WP_MAX_CHUNK` را روی `16384` یا `8192` و `NL_WP_MAX_SOCKETS` را روی `8–16` بگذارید.
- این اسکریپت به صورت خودکار `post_max_size` را می‌خواند و سقف چانک را کوچک‌تر از آن نگه می‌دارد تا درخواست‌ها قطع نشوند.
- در صورت استفاده از **Nginx / PHP-FPM**، `fastcgi_finish_request()` به صورت خودکار برای نگه داشتن سوکت در پس‌زمینه استفاده می‌شود؛ روی CLI یا سرورهای بدون `fastcgi_finish_request` حالت `--holder` فعال است.
- این اسکریپت دارای **محافظت SSRF** کامل (بستن IPهای خصوصی IPv4/IPv6، CGNAT و DNS-rebinding) است.
- در تولید، حتماً `NL_WP_ALLOW_LOOPBACK_TEST` را روی `false` نگه دارید.
- برای اتصال **Cloudflare/Arvan** با پروکسی روشن (ابر نارنجی)، URL کامل HTTPS را در کلاینت یا پنل NexusLink ثبت کنید و از مسیر غیرتداخلی استفاده نمایید.
