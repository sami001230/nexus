# NexusLink Standalone Relays — رله‌های مستقل و رایگان

این پوشه شامل اسکریپت‌های مستقل و رایگان برای راه‌اندازی رله‌های مقاوم در برابر فیلترینگ بدون نیاز به باینری کامل سرور (یا به عنوان هاپ کمکی) است.

This folder bundles standalone, zero-dependency relay scripts that can run on free or shared hosting platforms as independent relays or chained hops for NexusLink.

## ساختار پوشه‌ها / Directory Structure

| پوشه / Folder | پلتفرم / Platform | فایل‌ها / Files | راهنما / Guide |
| :--- | :--- | :--- | :--- |
| `php/` | هاست اشتراکی PHP / cPanel / DirectAdmin / WordPress | `wp-bridge.php` | [php/README.md](./php/README.md) |
| `workers/` | Cloudflare Workers & ArvanCloud Edge Compute | `cloudflare-worker.js`, `arvancloud-worker.js`, `wrangler.toml.example` | [workers/README.md](./workers/README.md) |
| `gas/` | Google Apps Script (GAS Relay & XDrive Zero-OAuth Bridge) | `gas_relay_code.gs`, `xdrive_bridge_code.gs` | [gas/README.md](./gas/README.md) |

## نکات امنیتی مهم / Security Notes

- **هرگز کلید پیش‌فرض را نگه ندارید:** قبل از دیپلوی، مقدار `NL_WP_SECRET` / `RELAY_SECRET` / `AUTH_KEY` را با یک رشته تصادفی حداقل ۳۲ کاراکتری (۲۵۶ بیت) جایگزین کنید.
- **Never ship default secrets:** Always replace placeholder keys (`CHANGE_ME_*`) with a cryptographically random 32+ character secret before deploying.
- **مسیرهای غیرتداخلی:** اگر سرور اصلی روی دامنه شما فعال است، Worker یا PHP Bridge را روی ساب‌دامنه یا مسیر جداگانه قرار دهید.
- در سرورهای دارای چند کاربر یا پلن اشتراکی، محدودیت‌های حافظه/زمان اجرا (مثل `max_execution_time` در هاست اشتراکی و کوئوتای روزانه GAS) را مطابق راهنمای هر پوشه رعایت کنید.
