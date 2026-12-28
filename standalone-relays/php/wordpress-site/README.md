# WordPress Site Setup Guide — `wp-bridge.php` (Non-Colliding Path)

راهنمای نصب ایمن کنار یک **سایت واقعی وردپرس** بدون هیچ تداخلی با `/wp-admin/` یا افزونه‌ها.

Safe deployment guide alongside a **live WordPress installation** without colliding with `/wp-admin/` or plugins.

## فایل‌های این پوشه / Included Files
- `wp-bridge.php`
- `wp-bridge-config.php.example`
- `.htaccess`

## مراحل نصب

1. یک مسیر غیرتداخلی داخل سایت وردپرس انتخاب کنید؛ پیشنهاد: **`/wp-content/uploads/cache-sync/`** (هرگز فایل‌های اصلی وردپرس مثل `index.php` یا `wp-admin/admin-ajax.php` را جایگزین نکنید).
2. فایل‌های `wp-bridge.php`، `wp-bridge-config.php.example` و `.htaccess` را در همان پوشه آپلود کنید.
3. فایل `wp-bridge-config.php.example` را به `wp-bridge-config.php` تغییر نام داده و `NL_WP_SECRET` و `NL_WP_RELAY_ID` را تنظیم کنید.
4. **سازگاری با Cloudflare / ArvanCloud (ابر نارنجی روشن):**
   - آدرس `https://yourdomain.com/wp-content/uploads/cache-sync/wp-bridge.php` را با HTTPS کامل در کلاینت قرار دهید.
   - برای جلوگیری از بلاک شدن توسط ModSecurity / WAF، مقادیر پیش‌فرض امن زیر را حفظ کنید:
     - `NL_WP_MAX_CHUNK = 16384` (یا `8192` در هاست خیلی محدود)
     - `NL_WP_MAX_SOCKETS = 16`
     - `NL_WP_DECOY_MODE = 'auto'` (یا `'wp_blog'`)
   - اگر کش CDN فعال است، یک Cache Rule روی این مسیر با حالت **Bypass Cache** تعریف کنید.
5. آدرس فایل را در مرورگر باز کنید؛ باید پاسخ Decoy عادی وردپرس برگردد. سپس با `nexuslink-client` (حالت `standalone`) متصل شوید.
