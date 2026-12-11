# سرب — منصة دفعة التمريض 45 (جامعة أم القرى)

منصة طلابية شاملة لدفعة التمريض 45 بجامعة أم القرى، مدمجة بالكامل مع **Firebase (Firestore + Storage)** و**OneSignal Web Push (PWA)** وجاهزة للنشر التلقائي على **Netlify**.

## متغيرات البيئة المطلوبة في Netlify (Environment Variables)
أضف المتغيرات التالية من **Site configuration → Environment variables** ثم أعد النشر (**Clear cache and deploy site**):

- `FIREBASE_API_KEY`
- `FIREBASE_AUTH_DOMAIN`
- `FIREBASE_PROJECT_ID`
- `FIREBASE_STORAGE_BUCKET`
- `FIREBASE_MESSAGING_SENDER_ID`
- `FIREBASE_APP_ID`
- `ONESIGNAL_APP_ID`
- `ONESIGNAL_REST_API_KEY`
