# WordPress / PHP Bridge (`wp-bridge.php`) — پوشه‌های تفکیک‌شده بر اساس پنل

برای هر پنل میزبانی یک پوشه مستقل و آماده آپلود (شامل `wp-bridge.php`، `wp-bridge-config.php.example`، `.htaccess` و راهنمای گام‌به‌گام فارسی/انگلیسی) قرار داده شده است:

| پنل / پلتفرم | پوشه | فایل‌های داخل پوشه |
| :--- | :--- | :--- |
| **cPanel** | [cpanel/](./cpanel/README.md) | `wp-bridge.php`, `wp-bridge-config.php.example`, `.htaccess`, `README.md` |
| **DirectAdmin** | [directadmin/](./directadmin/README.md) | `wp-bridge.php`, `wp-bridge-config.php.example`, `.htaccess`, `README.md` |
| **Plesk** | [plesk/](./plesk/README.md) | `wp-bridge.php`, `wp-bridge-config.php.example`, `.htaccess`, `README.md` |
| **سایت وردپرس فعال** | [wordpress-site/](./wordpress-site/README.md) | `wp-bridge.php`, `wp-bridge-config.php.example`, `.htaccess`, `README.md` |
| **VPS (Nginx / Caddy + PHP-FPM)** | [nginx-caddy-vps/](./nginx-caddy-vps/README.md) | `wp-bridge.php`, `wp-bridge-config.php.example`, `.htaccess`, `nginx-snippet.conf`, `caddy-snippet.Caddyfile`, `README.md` |

## پیش‌نیازها / Requirements
- PHP `8.0+` (توصیه: `8.1+` یا `8.2+`) با افزونه‌های `openssl`, `hash`, `json`
- جایگزینی `NL_WP_SECRET` در `wp-bridge-config.php` با کلید تصادفی حداقل ۳۲ کاراکتری

> فایل خام `wp-bridge.php` در ریشه این پوشه نیز برای سازگاری با اسکریپت‌های قبلی نگه داشته شده است.
