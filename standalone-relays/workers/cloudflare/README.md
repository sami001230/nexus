# Cloudflare Workers Setup Guide — `cloudflare-worker.js`

دیپلوی مستقل **NL-WP-v2** روی **Cloudflare Workers** با `Durable Objects` (`PHPBridgeSessionDO`) و خروج مستقیم TCP از طریق `cloudflare:sockets`.

Standalone **NL-WP-v2** Worker for **Cloudflare Workers** using Durable Objects + `cloudflare:sockets`.

## فایل‌های این پوشه / Included Files
- `cloudflare-worker.js` — باندل آماده دیپلوی بدون وابستگی
- `wrangler.toml.example` — نمونه تنظیمات `wrangler.toml`

## روش ۱: دیپلوی با Wrangler CLI (پیشنهادی)

```bash
cp wrangler.toml.example wrangler.toml
# در wrangler.toml دامنه routes را روی یک ساب‌دامنه اختصاصی (مثل edge-cdn.example.com/*) تنظیم کنید
npx wrangler secret put RELAY_SECRET
# اختیاری (در حالت زنجیره‌ای):
# npx wrangler secret put UPSTREAM_SECRET
npx wrangler deploy
```

## روش ۲: داشبورد کلادفلر (Workers & Pages)

1. وارد **Cloudflare Dashboard → Workers & Pages → Create → Create Worker** شوید.
2. محتوای `cloudflare-worker.js` را در ادیتور قرار دهید و **Deploy** بزنید.
3. از **Settings → Variables and Secrets**:
   - **Secret:** `RELAY_SECRET` (کلید تصادفی حداقل ۳۲ کاراکتری)
   - **Variable:** `RELAY_ID` (مثلاً `cf-edge-1`)
   - **Variable (اختیاری):** `MAX_CHUNK_BYTES = 32768`, `DOWNLINK_WAIT_MS = 25`
4. در **Settings → Bindings → Durable Object**: یک Binding با نام `PHPBRIDGE_DO` و کلاس `PHPBridgeSessionDO` اضافه کنید.
5. در **Domains & Routes** یک ساب‌دامنه اختصاصی (مثل `edge-cdn.example.com/*`) متصل کنید تا با مسیرهای سایت اصلی (`/wp-admin/*`) تداخل نداشته باشد.

## حالت‌های پشتیبانی‌شده
- **Direct (مستقیم):** نیازی به `UPSTREAM_URL` نیست؛ ترافیک از `cloudflare:sockets` خارج می‌شود.
- **Reverse Tunnel:** سرور با کنترل رمزنگاری‌شده (`CTRL 0x03`) ثبت می‌شود و کلاینت با `CTRL 0x04` بدون هدر آشکار متصل می‌شود.
