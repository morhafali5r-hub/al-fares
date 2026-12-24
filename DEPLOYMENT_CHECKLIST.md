# دليل النشر والتشغيل — شركة الفارس (AL FARES)

## 1. نشر Worker الذكاء الاصطناعي المستقل (`alfares-ai-worker.js`)

1. أنشئ Worker جديداً ومنفصلاً على Cloudflare (مثلاً: `alfares-ai-worker`).
2. ارفع الملف `workers/alfares-ai-worker.js` (أو انشره عبر Wrangler باستخدام `workers/wrangler.toml`).
3. أضف المتغيرات والأسرار التالية في إعدادات الـ Worker (**Settings → Variables and Secrets**):

| الاسم | النوع | القيمة الموصى بها |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | **Secret** (مطلوب) | مفتاح API من Google AI Studio |
| `STORE_API_URL` | Plaintext | `https://alfares.morhaf-ali-5r.workers.dev/api/all` |
| `ALLOWED_ORIGINS` | Plaintext | `https://alfares-company.com,https://www.alfares-company.com` |
| `SHAMCASH_RECIPIENT_HINT` | Plaintext (اختياري) | `شركة الفارس,عبدالملك الفارس,AL FARES` |

4. بعد النشر، اختبر المسار `GET https://<your-ai-worker>.workers.dev/api/health` وتأكد أنه يرجع `{ "status": "ok" }`.
5. انسخ رابط الـ Worker الجديد وضعه في السطر 7 من ملف `ai-assistant.js`:
   ```js
   const AI_WORKER_URL = "https://<your-ai-worker>.workers.dev";
   ```

## 2. تحديث الـ Worker الأساسي (`alfares_worker_v2.3.js`)

1. استبدل كود Worker المتجر الأساسي (`https://alfares.morhaf-ali-5r.workers.dev`) بمحتوى `workers/alfares_worker_v2.3.js`.
2. تأكد من الإبقاء على الربط الحالي:
   - **KV Namespace Binding:** `ALFARES_KV`
   - **Secret:** `ADMIN_SECRET`
   - **Plaintext (اختياري):** `ADMIN_ORIGIN` في حال استضافة لوحة الأدمن على دومين منفصل.
3. يمكنك الآن حذف أي متغيرات/أسرار قديمة خاصة بـ `GROQ_API_KEY` من الـ Worker الأساسي.

## 3. رفع ملفات المتجر المحدثة إلى GitHub Pages

استبدل محتويات مستودع `alfares-company.com` بملفات الحزمة المرفقة:
- `index.html`، `styles.css`، `app.js`، `commerce.js`، `ai-assistant.js`
- `ALFARES-logo.jpg`، `CNAME`، `robots.txt`، `sitemap.xml`
- مجلد `assets/` الكامل (`night-window.mp3`، `shamcash-qr.webp`، `favicon-192.jpg`، ومجلد `fallback/*.webp`)

*(لا ترفع مجلد `workers/` إلى GitHub Pages إن لم ترغب بذلك — يكفي نشره على Cloudflare).*

## 4. فحص سريع بعد النشر

- افتح `https://alfares-company.com/?watch=AF-901` للتأكد من عمل الروابط العميقة وزر «نسخ رابط الساعة».
- اضغط زر «مستشار الساعات» أسفل اليمين وتأكد من عدم تداخله مع زر الصوت «Night Window» أسفل اليسار.
- جرّب طلب ساعة عبر المستشار ورفع صورة غير صالحة أولاً للتأكد من حظرها، ثم صورة إشعار شام كاش حقيقية للتأكد من التحقق بالذكاء الاصطناعي وتوليد رسالة الواتساب مع رابط الإيصال.
