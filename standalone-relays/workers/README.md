# JS Edge Workers (`cloudflare-worker.js` & `arvancloud-worker.js`)

اسکریپت‌های آماده دیپلوی بدون وابستگی (ES Module) برای اجرای پروتکل **NL-WP-v2** روی **Cloudflare Workers** و **ArvanCloud Edge Compute**.

Zero-dependency ES Module bundles implementing **NL-WP-v2** for **Cloudflare Workers** (with Durable Objects + `cloudflare:sockets`) and **ArvanCloud Edge Compute** (Direct/Chained/Reverse topologies).

## فایل‌ها / Files
- `cloudflare-worker.js` — نسخه کامل و آماده Cloudflare Worker (شامل `PHPBridgeSessionDO` Durable Object و egress مستقیم TCP با `cloudflare:sockets`).
- `arvancloud-worker.js` — نسخه کامل و آماده ArvanCloud Edge Worker (پشتیبانی از حالت مستقیم به سرور، زنجیره‌ای **ایران → آروان → کلادفلر** و Reverse Tunnel).
- `wrangler.toml.example` — فایل نمونه تنظیمات `wrangler.toml` برای دیپلوی Cloudflare Worker.

## توپولوژی‌های پشتیبانی‌شده / Supported Topologies

### 1. Cloudflare Direct (بدون سرور واسط)
`Client → Cloudflare Worker (PHPBridgeSessionDO + cloudflare:sockets) → Internet`
- نیازی به تنظیم `UPSTREAM_URL` نیست.

### 2. ArvanCloud Direct (ورکر آروان به سرور HTTPS)
`Client → ArvanCloud Worker → HTTPS NexusLink Server`
- `UPSTREAM_URL` را روی آدرس HTTPS سرور تنظیم کنید.

### 3. Chained 2-Hop: **ایران → ArvanCloud Worker → Cloudflare Worker → اینترنت**
این بهترین حالت برای شرایط اختلال شدید اینترنت بین‌الملل است (کاربر با IP ایران به ورکر آروان وصل می‌شود و ترافیک از ورکر کلادفلر خارج می‌شود):
1. ابتدا `cloudflare-worker.js` را روی یک ساب‌دامنه اختصاصی کلادفلر (مثلاً `edge-cdn.example.com`) دیپلوی کنید تا با مسیرهای اصلی سایت تداخل نداشته باشد.
2. سپس `arvancloud-worker.js` را روی ورکر آروان‌کلود دیپلوی کنید و این متغیرها را در آروان تنظیم نمایید:
   - `UPSTREAM_URL=https://edge-cdn.example.com`
   - `UPSTREAM_RELAY_ID=cf-edge-1` (مطابق `RELAY_ID` در کلادفلر)
   - `UPSTREAM_SECRET=<کلید مخفی ورکر کلادفلر>` (اگر متفاوت است)
   - `RELAY_SECRET=<کلید مخفی ورکر آروان برای کلاینت>`
3. کلاینت NexusLink را با آدرس ورکر آروان و `RELAY_SECRET` تنظیم کنید.

### 4. Reverse Tunnel
سرور با کنترل رمزنگاری‌شده (`CTRL 0x03=REVERSE_REGISTER`) در ورکر ثبت می‌شود و کلاینت با `CTRL 0x04=REVERSE_DIAL` بدون هدر یا پارامتر متنی آشکار به آن متصل می‌شود.

## دیپلوی Cloudflare Worker (Wrangler)

```bash
cp wrangler.toml.example wrangler.toml
# در wrangler.toml مسیر main را روی "cloudflare-worker.js" قرار دهید
# و routes را روی ساب‌دامنه اختصاصی خود تنظیم کنید (مثلاً edge-cdn.example.com/*)
npx wrangler secret put RELAY_SECRET
# اختیاری در حالت زنجیره‌ای:
# npx wrangler secret put UPSTREAM_SECRET
npx wrangler deploy
```

## متغیرهای محیطی / Environment Variables

| متغیر / Variable | ضروری؟ | پیش‌فرض | توضیح / Description |
| :--- | :---: | :--- | :--- |
| `RELAY_SECRET` | بله (یا `RELAY_KEYS`) | `""` | کلید مشترک (حداقل ۱۶–۳۲ کاراکتر تصادفی) |
| `RELAY_KEYS` | اختیاری | `""` | آرایه JSON چندکاربره: `[{"relayID":"u1","secret":"..."}]` |
| `RELAY_ID` | اختیاری | `default` | شناسه رله (در کلیدسازی HKDF استفاده می‌شود) |
| `MAX_CHUNK_BYTES` | اختیاری | `32768` | سقف اندازه چانک (بایت، حداکثر `65536`) |
| `DOWNLINK_WAIT_MS` | اختیاری | `25` | تاخیر تجمیع دانلینک (میلی‌ثانیه) |
| `SITE_NAME` | اختیاری | `Editorial Journal & Studio Archive` | عنوان صفحه فریبنده (Decoy HTML) |
| `UPSTREAM_URL` | در حالت زنجیره‌ای | `""` | آدرس هاپ دوم (مثل آدرس ورکر کلادفلر یا سرور اصلی) |
| `UPSTREAM_RELAY_ID` | در حالت زنجیره‌ای | `""` | شناسه رله در هاپ دوم |
| `UPSTREAM_SECRET` | در حالت زنجیره‌ای | `""` | کلید هاپ دوم (در صورت تفاوت با `RELAY_SECRET`) |

## نکات ضد-تعلیق و امنیت CDN / Anti-Suspension Hygiene
- **جلوگیری از تداخل مسیر (Route Collision):** هرگز ورکر کلادفلر را روی مسیرهایی که سرور اصلی PHP Bridge یا سایت وردپرس سرو می‌کند (`/wp-admin/*` و ...) قرار ندهید؛ از ساب‌دامنه مجزا (`edge-cdn.example.com/*`) یا پیشوند جدا (`/cf-worker-sync/*`) استفاده کنید.
- از قرار دادن کلید در کد منبع خودداری کنید و در کلادفلر فقط از `wrangler secret put` استفاده نمایید.
- درخواست‌های `GET` و درخواست‌های بدون امضا/تکراری به صورت خودکار پاسخ Decoy کاملاً عادی (HTML / REST JSON) دریافت می‌کنند و هیچ هدر یا مسیر تونل افشا نمی‌شود.
- قابلیت **SSRF Guard** (بستن رنج‌های خصوصی IPv4/IPv6 و CGNAT) به صورت داخلی فعال است.
