# NexusLink Standalone Relays — رله‌های مستقل بر اساس پنل

تمام رله‌های مستقل و رایگان در پوشه‌های مجزا متناسب با هر پنل و پلتفرم مرتب شده‌اند تا مستقیم آپلود و دیپلوی شوند.

All standalone, zero-dependency relay scripts are organized into per-panel folders ready for direct upload and deployment.

## ساختار پوشه‌ها / Directory Tree

### ۱. PHP / WordPress (`php/`)
| پنل / پلتفرم | پوشه آماده آپلود | محتویات |
| :--- | :--- | :--- |
| **cPanel** | [php/cpanel/](./php/cpanel/README.md) | `wp-bridge.php`, `wp-bridge-config.php.example`, `.htaccess`, `README.md` |
| **DirectAdmin** | [php/directadmin/](./php/directadmin/README.md) | `wp-bridge.php`, `wp-bridge-config.php.example`, `.htaccess`, `README.md` |
| **Plesk** | [php/plesk/](./php/plesk/README.md) | `wp-bridge.php`, `wp-bridge-config.php.example`, `.htaccess`, `README.md` |
| **WordPress (کنار سایت فعال)** | [php/wordpress-site/](./php/wordpress-site/README.md) | `wp-bridge.php`, `wp-bridge-config.php.example`, `.htaccess`, `README.md` |
| **VPS (Nginx / Caddy + PHP-FPM)** | [php/nginx-caddy-vps/](./php/nginx-caddy-vps/README.md) | `wp-bridge.php`, `wp-bridge-config.php.example`, `.htaccess`, `nginx-snippet.conf`, `caddy-snippet.Caddyfile`, `README.md` |

### ۲. JS Edge Workers (`workers/`)
| پلتفرم | پوشه آماده دیپلوی | محتویات |
| :--- | :--- | :--- |
| **Cloudflare Workers** | [workers/cloudflare/](./workers/cloudflare/README.md) | `cloudflare-worker.js`, `wrangler.toml.example`, `README.md` |
| **ArvanCloud Edge Compute** | [workers/arvancloud/](./workers/arvancloud/README.md) | `arvancloud-worker.js`, `README.md` |

### ۳. Google Apps Script (`gas/`)
| سرویس | پوشه آماده دیپلوی | محتویات |
| :--- | :--- | :--- |
| **GAS Relay (`UrlFetchApp`)** | [gas/gas-relay/](./gas/gas-relay/README.md) | `gas_relay_code.gs`, `README.md` |
| **XDrive Bridge (`DriveApp`)** | [gas/xdrive-bridge/](./gas/xdrive-bridge/README.md) | `xdrive_bridge_code.gs`, `README.md` |

## نکات امنیتی مهم / Security Notes
- قبل از دیپلوی حتماً `NL_WP_SECRET` / `RELAY_SECRET` / `AUTH_KEY` را با یک کلید تصادفی حداقل ۳۲ کاراکتری جایگزین کنید.
- در هاست‌های PHP فایل `.htaccess` برای مسدودسازی دسترسی مستقیم وب به `wp-bridge-config.php` داخل هر پوشه قرار دارد.
- برای اتصال **ایران → آروان → کلادفلر (۲ هاپ)** راهنمای [workers/arvancloud/README.md](./workers/arvancloud/README.md) را ببینید.
