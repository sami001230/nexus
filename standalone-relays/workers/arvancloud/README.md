# ArvanCloud Edge Worker Setup Guide — `arvancloud-worker.js`

دیپلوی **NL-WP-v2** روی **ArvanCloud Edge Compute** با پشتیبانی از حالت مستقیم به سرور HTTPS و **حالت زنجیره‌ای ۲ هاپ (ایران → آروان → کلادفلر)**.

Ready-to-deploy **NL-WP-v2** bundle for **ArvanCloud Edge Compute** supporting Direct, **Chained (Iran → Arvan → Cloudflare)**, and Reverse topologies.

## فایل‌های این پوشه / Included Files
- `arvancloud-worker.js` — باندل آماده دیپلوی بدون وابستگی

## مراحل نصب در پنل آروان‌کلود

1. وارد پنل **ArvanCloud → Edge Compute (محاسبات ابری لبه) → Create Worker** شوید.
2. محتوای `arvancloud-worker.js` را در ادیتور قرار دهید و **Save & Deploy** کنید.
3. در بخش **Environment Variables / Secrets** مقادیر زیر را تنظیم کنید:

### حالت A: زنجیره‌ای ۲ هاپ (پیشنهادی برای اختلال شدید اینترنت)
`Client (Iran) → ArvanCloud Worker → Cloudflare Worker → Internet`
- `RELAY_SECRET`: کلید مخفی بین کلاینت و ورکر آروان
- `RELAY_ID`: مثلاً `arvan-edge-1`
- `UPSTREAM_URL`: آدرس کامل ورکر کلادفلر (مثلاً `https://edge-cdn.example.com`)
- `UPSTREAM_RELAY_ID`: مقدار `RELAY_ID` تنظیم‌شده در ورکر کلادفلر (مثلاً `cf-edge-1`)
- `UPSTREAM_SECRET`: مقدار `RELAY_SECRET` تنظیم‌شده در ورکر کلادفلر (در صورت متفاوت بودن)

### حالت B: مستقیم به سرور HTTPS
`Client → ArvanCloud Worker → HTTPS NexusLink Server`
- `RELAY_SECRET`: کلید مشترک
- `UPSTREAM_URL`: آدرس HTTPS سرور اصلی

## نکات مهم ضد-تعلیق
- کلیدها را فقط در **Secrets/Environment Variables** پنل وارد کنید، نه داخل سورس‌کد.
- درخواست‌های `GET` و اسکنرهای بدون امضا به‌طور خودکار صفحه Decoy عادی (HTML / JSON) می‌گیرند.
