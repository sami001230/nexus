# DirectAdmin Setup Guide — `wp-bridge.php` (Standalone NL-WP-v2)

پکیج آماده آپلود در **DirectAdmin** (بدون نیاز به VPS یا هسته سرور `nexuslink-server`).

Ready-to-upload **DirectAdmin** bundle implementing standalone **NL-WP-v2** over PHP 8.1+.

## فایل‌های این پوشه / Included Files
- `wp-bridge.php` — اسکریپت اصلی رله
- `wp-bridge-config.php.example` — فایل نمونه تنظیمات
- `.htaccess` — مسدودسازی دسترسی مستقیم به `wp-bridge-config.php`

## مراحل نصب گام‌به‌گام در DirectAdmin

1. وارد **DirectAdmin** شوید و از **System Info & Files → File Manager** به مسیر `domains/<yourdomain>/public_html/` بروید.
2. یک پوشه عادی مثل `assets-sync` بسازید و فایل‌های `wp-bridge.php`، `wp-bridge-config.php.example` و `.htaccess` را داخل آن آپلود کنید.
3. دسترسی `wp-bridge.php` را روی **`644`** تنظیم کنید.
4. فایل `wp-bridge-config.php.example` را به **`wp-bridge-config.php`** تغییر نام داده، ویرایش کنید و `NL_WP_SECRET` را با کلید تصادفی حداقل ۳۲ کاراکتری جایگزین نمایید (دسترسی **`600`** یا **`640`**).
5. از بخش **Account Manager → Domain Setup → PHP Version Selector** نسخه **PHP 8.1+** (ترجیحاً `8.2`) را انتخاب کنید و از فعال بودن `openssl`، `json` و `hash` مطمئن شوید.
   *(اگر هاست روی OpenLiteSpeed/LiteSpeed است، مقدار `NL_WP_MAX_CHUNK` را روی `16384` یا `8192` نگه دارید.)*
6. آدرس `https://yourdomain.com/assets-sync/wp-bridge.php` را در مرورگر باز کنید تا صفحه Decoy عادی نمایش داده شود، سپس با `nexuslink-client.exe connect -c php-standalone.json -non-interactive -no-admin-prompt` (یا Import فایل JSON در اپ) متصل شوید.
