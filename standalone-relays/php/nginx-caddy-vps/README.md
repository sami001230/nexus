# Nginx / Caddy + PHP-FPM VPS Setup Guide — `wp-bridge.php`

راه‌اندازی مستقل **`wp-bridge.php`** روی سرور لینوکس (Ubuntu/Debian) با **PHP 8.1+ FPM** و وب‌سرور **Nginx** یا **Caddy** (بدون نیاز به نصب `nexuslink-server`).

Self-hosted Linux VPS setup running **`wp-bridge.php`** behind **Nginx** or **Caddy** with **PHP 8.1+ FPM** (`fastcgi_finish_request` enabled for optimal performance).

## فایل‌های این پوشه / Included Files
- `wp-bridge.php`
- `wp-bridge-config.php.example`
- `.htaccess`
- `nginx-snippet.conf` — بلوک آماده Nginx
- `caddy-snippet.Caddyfile` — بلوک آماده Caddy

## نصب سریع روی Ubuntu / Debian

```bash
sudo apt update && sudo apt install -y php8.1-fpm php8.1-cli php8.1-mbstring php8.1-curl
sudo mkdir -p /var/www/nl-php-relay /var/lib/nl-php-spool
sudo cp wp-bridge.php /var/www/nl-php-relay/wp-bridge.php
sudo cp wp-bridge-config.php.example /var/www/nl-php-relay/wp-bridge-config.php
sudo chown -R www-data:www-data /var/www/nl-php-relay /var/lib/nl-php-spool
sudo chmod 0644 /var/www/nl-php-relay/wp-bridge.php
sudo chmod 0600 /var/www/nl-php-relay/wp-bridge-config.php
```

سپس مقدار `NL_WP_SECRET` را در `/var/www/nl-php-relay/wp-bridge-config.php` با کلید تصادفی جایگزین کنید (و روی سرور اختصاصی می‌توانید `NL_WP_MAX_CHUNK` را تا `32768` و `NL_WP_MAX_SOCKETS` را تا `32` افزایش دهید).

- **برای Caddy:** محتوای `caddy-snippet.Caddyfile` را در `/etc/caddy/Caddyfile` قرار دهید و `sudo systemctl reload caddy` بزنید.
- **برای Nginx:** محتوای `nginx-snippet.conf` را داخل بلوک `server { ... }` قرار دهید و `sudo nginx -t && sudo systemctl reload nginx` بزنید.

تست نهایی: `curl -i https://yourdomain.com/assets-sync/wp-bridge.php` باید کد `200 OK` با صفحه Decoy برگرداند.
