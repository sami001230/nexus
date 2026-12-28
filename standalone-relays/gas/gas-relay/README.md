# Google Apps Script Relay Setup Guide — `gas_relay_code.gs`

رله مستقل HTTP/HTTPS روی **Google Apps Script** (`UrlFetchApp`) بدون نیاز به VPS.

Standalone, zero-cost HTTP/HTTPS relay on **Google Apps Script**.

## فایل این پوشه
- `gas_relay_code.gs`

## مراحل نصب در `script.google.com`

1. وارد [script.google.com](https://script.google.com) شوید و **New project** بزنید.
2. کل محتوای `gas_relay_code.gs` را داخل `Code.gs` جایگذاری کنید.
3. ثابت `AUTH_KEY` در بالای کد را با یک کلید تصادفی قوی (حداقل ۳۲ کاراکتر) جایگزین کنید:
   ```javascript
   const AUTH_KEY = "YOUR_RANDOM_256BIT_SECRET_HERE";
   ```
   *(اگر خالی یا مقدار پیش‌فرض بماند، اسکریپت fail-closed عمل می‌کند و `500` برمی‌گرداند.)*
4. تابع **`authorizeUrlFetch`** (یا `authorizeGAS`) را انتخاب کرده و یک‌بار **Run** بزنید تا مجوز `UrlFetchApp` تایید شود.
5. از **Deploy → New deployment**:
   - **Type:** `Web app`
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
6. روی **Deploy** بزنید و URL خروجی با پسوند `/exec` را به همراه `AUTH_KEY` در پنل یا کلاینت NexusLink (بخش `GAS`) وارد کنید.
