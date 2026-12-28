# cPanel Setup Guide — `wp-bridge.php` (Standalone NL-WP-v2)

پکیج آماده آپلود در **cPanel** (بدون نیاز به VPS یا نصب هسته سرور `nexuslink-server`).

Ready-to-upload **cPanel** bundle implementing standalone **NL-WP-v2** over PHP 8.1+.

## فایل‌های این پوشه / Included Files
- `wp-bridge.php` — اسکریپت اصلی رله (بدون وابستگی خارجی)
- `wp-bridge-config.php.example` — فایل نمونه تنظیمات (تغییر نام دهید به `wp-bridge-config.php`)
- `.htaccess` — مسدودسازی دسترسی مستقیم وب به فایل‌های تنظیمات و لاگ

## مراحل نصب گام‌به‌گام در cPanel

1. **ورود به File Manager:**
   - در **cPanel** به بخش **Files → File Manager** بروید و وارد `public_html` شوید.
   - یک پوشه جدید با نام غیرحساس بسازید (مثلاً `+ Folder` → `assets-sync`).
2. **آپلود فایل‌ها:**
   - فایل‌های `wp-bridge.php`، `wp-bridge-config.php.example` و `.htaccess` را در `public_html/assets-sync/` آپلود کنید.
   - روی `wp-bridge.php` کلیک راست → **Change Permissions** → مقدار **`0644`**.
3. **تنظیم کلید مخفی (`wp-bridge-config.php`):**
   - فایل `wp-bridge-config.php.example` را به **`wp-bridge-config.php`** تغییر نام دهید.
   - روی آن کلیک راست → **Edit** بزنید و `NL_WP_SECRET` را با یک رشته تصادفی حداقل ۳۲ کاراکتری عوض کنید.
   - دسترسی `wp-bridge-config.php` را روی **`0640`** یا **`0600`** قرار دهید.
4. **تنظیم نسخه PHP:**
   - از **Software → Select PHP Version** (یا **MultiPHP Manager**) نسخه **PHP 8.1** یا **8.2+** را انتخاب کنید.
   - مطمئن شوید افزونه‌های **`openssl`**، **`json`** و **`hash`** فعال هستند.
5. **تست صفحه Decoy:**
   - آدرس `https://yourdomain.com/assets-sync/wp-bridge.php` را در مرورگر باز کنید؛ باید یک صفحه عادی HTML/WordPress بدون هیچ هدر تونل نمایش داده شود.
6. **اتصال کلاینت NexusLink:**
   ```json
   {
     "configured": true,
     "security": { "psk": "YOUR_SECRET" },
     "client": {
       "server_addr": "yourdomain.com:443",
       "psk": "YOUR_SECRET",
       "tunnel_mode": "phpbridge",
       "socks_port": 10818,
       "http_port": 10819,
       "vnic_mode": "off"
     },
     "transport": {
       "enabled": ["phpbridge"],
       "phpbridge": {
         "enabled": true,
         "mode": "standalone",
         "endpoint_url": "https://yourdomain.com/assets-sync/wp-bridge.php",
         "psk": "YOUR_SECRET",
         "channel": "wp-node-1",
         "mimic_mode": "auto",
         "max_chunk_bytes": 16384
       }
     }
   }
   ```
   ```powershell
   .\nexuslink-client.exe connect -c php-standalone.json -non-interactive -no-admin-prompt
   ```
