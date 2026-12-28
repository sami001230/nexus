# Plesk Setup Guide — `wp-bridge.php` (Standalone NL-WP-v2)

پکیج آماده آپلود در **Plesk** (بدون نیاز به VPS یا هسته سرور `nexuslink-server`).

Ready-to-upload **Plesk** bundle implementing standalone **NL-WP-v2** over PHP 8.1+ FPM.

## فایل‌های این پوشه / Included Files
- `wp-bridge.php`
- `wp-bridge-config.php.example`
- `.htaccess` (برای حالت Apache / Proxy)

## مراحل نصب گام‌به‌گام در Plesk

1. در **Plesk → Websites & Domains → Files** وارد پوشه `httpdocs/` شوید.
2. پوشه‌ای مانند `assets-sync` بسازید و هر سه فایل این پوشه را آپلود کنید.
3. فایل `wp-bridge-config.php.example` را به **`wp-bridge-config.php`** تغییر نام داده و `NL_WP_SECRET` را جایگزین کنید (`0600` یا `0640`).
4. در **PHP Settings** دامنه:
   - نسخه **PHP 8.1+** (`FPM application served by nginx` یا `Apache`) را انتخاب کنید.
   - اگر **Proxy mode** در Nginx غیرفعال است (Pure Nginx)، این قانون را در **Apache & nginx Settings → Additional nginx directives** اضافه کنید تا کسی به فایل کانفیگ دسترسی نداشته باشد:
     ```nginx
     location ~* /assets-sync/(wp-bridge-config\.php|\.htaccess) {
         deny all;
     }
     ```
5. آدرس `https://yourdomain.com/assets-sync/wp-bridge.php` را در مرورگر باز کنید (باید صفحه Decoy عادی برگردد) و با کلاینت NexusLink (حالت `standalone`) متصل شوید.
