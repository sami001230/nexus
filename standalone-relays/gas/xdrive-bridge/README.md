# XDrive Zero-OAuth Bridge Setup Guide — `xdrive_bridge_code.gs`

پل تبادل چانک رمزنگاری‌شده روی **Google Drive** از طریق **Google Apps Script** (بدون نیاز به Google Cloud Project یا توکن OAuth).

Zero-OAuth encrypted chunk bridge over **Google Drive** powered by **Google Apps Script** (`DriveApp`).

## فایل این پوشه
- `xdrive_bridge_code.gs`

## مراحل نصب در Google Drive + `script.google.com`

1. در Google Drive یک پوشه جدید بسازید و **Folder ID** را از انتهای URL کپی کنید:
   `https://drive.google.com/drive/folders/<FOLDER_ID>`
2. وارد [script.google.com](https://script.google.com) شوید، **New project** بزنید و کل محتوای `xdrive_bridge_code.gs` را در `Code.gs` جایگذاری کنید.
3. کلید احراز هویت را تنظیم کنید (یکی از دو روش):
   - تغییر مقدار ثابت `AUTH_KEY` در بالای کد، **یا**
   - اجرای تابع `setupAuthKey("YOUR_RANDOM_256BIT_SECRET_HERE")` در ادیتور (ذخیره در Script Property `XDRIVE_AUTH_KEY`).
4. تابع **`authorizeDrive`** را انتخاب و یک‌بار **Run** بزنید تا مجوز خواندن/نوشتن روی Google Drive صادر شود.
5. (توصیه‌شده) تابع **`testBridgeSelfCheck("<FOLDER_ID>")`** را اجرا کنید و در Execution Log پیام `PASS` را ببینید.
6. از **Deploy → New deployment → Web app**:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
7. آدرس `/exec`، `FOLDER_ID` و `AUTH_KEY` را در کلاینت یا پنل NexusLink (بخش `XDrive`) وارد کنید.

*(چانک‌های قدیمی‌تر از ۱۵ دقیقه به‌طور خودکار به سطل زباله منتقل می‌شوند.)*
