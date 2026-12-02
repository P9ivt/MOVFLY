# MOVFLY — بناء ملف APK

## الطريقة الأسهل (بدون تثبيت أي شيء): GitHub Actions
1. أنشئ مستودعاً جديداً على github.com (يمكن أن يكون خاصاً).
2. ارفع محتويات هذا المجلد كلها إليه (تأكد من رفع مجلد `.github`). من الطرفية:
   ```
   git init && git add . && git commit -m "MOVFLY"
   git branch -M main
   git remote add origin <رابط-المستودع>
   git push -u origin main
   ```
3. افتح تبويب **Actions** ← **Build MOVFLY APK** ← **Run workflow** (يبدأ تلقائياً مع كل push).
4. بعد 6–10 دقائق نزّل **MOVFLY-apk** من أسفل صفحة التشغيل، فك الضغط، وثبّت `app-debug.apk` على هاتفك (اسمح بالتثبيت من مصدر غير معروف).

## البناء على جهازك
المتطلبات: Node 20، JDK 17، Android SDK (Android Studio).
```
npm install
npx cap add android
node scripts/prepare-android.js
npx capacitor-assets generate --android
npx cap sync android
cd android && ./gradlew assembleDebug
```
الناتج: `android/app/build/outputs/apk/debug/app-debug.apk`

## ملاحظات
- لتحديث التطبيق عدّل `www/index.html` ثم أعد البناء.
- النسخة موقّعة بمفتاح تجريبي (debug) وتصلح للتثبيت المباشر. للنشر في Google Play يلزم مفتاح توقيع خاص.
- `CapacitorHttp` مفعّل لتجاوز قيود CORS عند الاتصال بخوادم الإضافات.
