# Google Apps Script Relays (`gas_relay_code.gs` & `xdrive_bridge_code.gs`)

دو اسکریپت مستقل و رایگان برای استفاده روی زیرساخت گوگل (**Google Apps Script**) بدون نیاز به سرور VPS مستقیم:
1. **`gas_relay_code.gs`** — رله HTTP/HTTPS (پروتکل **GAS Relay v122**) مبتنی بر `UrlFetchApp`.
2. **`xdrive_bridge_code.gs`** — پل بدون OAuth روی **Google Drive** (پروتکل **XDrive Zero-OAuth Bridge**) مبتنی بر `DriveApp`.

Two zero-cost, standalone Google Apps Script deployments for censorship-resistant serverless relaying via Google infrastructure.

---

## 1. راه‌اندازی `gas_relay_code.gs` (GAS Relay)

1. به [script.google.com](https://script.google.com) بروید و یک پروژه جدید (**New project**) بسازید.
2. محتوای کامل فایل `gas_relay_code.gs` را در `Code.gs` جایگذاری کنید.
3. مقدار خط `AUTH_KEY` را با یک کلید تصادفی قدرتمند (حداقل ۳۲ کاراکتر) جایگزین کنید:
   ```javascript
   const AUTH_KEY = "YOUR_RANDOM_256BIT_SECRET_HERE";
   ```
   > اسکریپت به صورت fail-closed عمل می‌کند؛ اگر `AUTH_KEY` خالی یا پیش‌فرض بماند، درخواست‌ها با کد `500 auth_key_not_configured` رد می‌شوند.
4. از منوی انتخاب تابع در بالا، `authorizeUrlFetch` (یا `authorizeGAS`) را انتخاب کنید و یک‌بار **Run** بزنید تا مجوز دسترسی `UrlFetchApp` صادر شود.
5. روی **Deploy → New deployment** کلیک کنید:
   - **Select type:** `Web app`
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
6. روی **Deploy** بزنید و آدرس خروجی با پسوند `/exec` (مثل `https://script.google.com/macros/s/.../exec`) را کپی کنید.
7. آدرس `/exec` و همان `AUTH_KEY` را در پنل یا کلاینت NexusLink (بخش `GAS`) وارد کنید.

### نکات مهم GAS Relay
- دارای مقایسه کلید در زمان ثابت (`SHA-256` constant-time)، محافظت در برابر حلقه (`loop_detected`)، فشرده‌سازی خودکار `gzip` روی پاسخ‌های بزرگ‌تر از `512B` و شمارنده کوئوتای روزانه (`PropertiesService`).
- برای استفاده‌های سنگین، کوئوتای روزانه حساب‌های رایگان گوگل را در نظر بگیرید (مناسب مرور وب، پیام‌رسان و شرایط اضطراری؛ نامناسب برای استریم HD سنگین).

---

## 2. راه‌اندازی `xdrive_bridge_code.gs` (XDrive Zero-OAuth Bridge)

این اسکریپت اجازه می‌دهد بدون ساخت پروژه Google Cloud یا گرفتن توکن OAuth، از یک پوشه Google Drive به عنوان کانال تبادل چانک رمزنگاری‌شده استفاده کنید.

1. در Google Drive یک پوشه جدید بسازید و **Folder ID** را از انتهای URL مرورگر کپی کنید:
   `https://drive.google.com/drive/folders/<FOLDER_ID>`
2. در [script.google.com](https://script.google.com) یک پروژه جدید بسازید و محتوای `xdrive_bridge_code.gs` را در `Code.gs` قرار دهید.
3. کلید احراز هویت را به یکی از دو روش زیر تنظیم کنید:
   - ویرایش ثابت `AUTH_KEY` در بالای کد، **یا**
   - اجرای تابع `setupAuthKey("YOUR_RANDOM_256BIT_SECRET_HERE")` در ادیتور (کلید در `Script Properties` با نام `XDRIVE_AUTH_KEY` ذخیره می‌شود).
4. تابع `authorizeDrive` را انتخاب و یک‌بار **Run** بزنید تا مجوز خواندن/نوشتن روی Google Drive تایید شود.
5. (توصیه‌شده) برای تست کامل آپلود/لیست/دانلود/حذف، تابع `testBridgeSelfCheck("<FOLDER_ID>")` را اجرا کنید و مطمئن شوید لاگ `PASS` نمایش داده می‌شود.
6. از طریق **Deploy → New deployment → Web app**:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
7. آدرس `/exec`، `FOLDER_ID` و `AUTH_KEY` را در کلاینت یا پنل NexusLink (بخش `XDrive`) وارد کنید.

### پاک‌سازی خودکار / Automatic Cleanup
- چانک‌های موقت `xdrive_*_c2s_*` و `xdrive_*_s2c_*` قدیمی‌تر از **۱۵ دقیقه** (`STALE_CHUNK_TTL_MS`) به صورت خودکار هنگام لیست‌گیری به سطل زباله منتقل می‌شوند تا فضای Drive پر نشود.
