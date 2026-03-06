## 📚 دليل إعداد Firebase خطوة بخطوة

هذا الدليل سيساعدك على إعداد Firebase للحصول على قاعدة بيانات حقيقية مع تحديثات فورية.

---

## الخطوة 1: إنشء حساب Firebase

1. **اذهب إلى Firebase:**
   - ادخل على https://firebase.google.com
   - اضغط **"ابدأ الآن"** أو **"Get Started"**

2. **سجل دخول بحسابك Google:**
   - استخدم حسابك على Google
   - أو أنشئ حسابًا جديدًا

3. **اقبل الشروط:**
   - اقرأ ووافق على شروط الخدمة

---

## الخطوة 2: إنشاء مشروع جديد

1. **اضغط على "إنشاء مشروع":**
   - اختر زر **"Create a project"** أو **"إنشاء مشروع"**

2. **أدخل اسم المشروع:**
   ```
   Gaming Accounts Store
   ```

3. **تقبل شروط Google:**
   - اضغط المربع بجانب "أوافق على شروط معالجة البيانات في Firebase"

4. **اختر البيانات التحليلية (اختياري):**
   - يمكنك اختيار "تعطيل Google Analytics" للبساطة

5. **اضغط "إنشاء مشروع":**
   - انتظر قليلاً ليتم إنشاء المشروع

---

## الخطوة 3: إنشاء قاعدة بيانات Realtime Database

1. **انتقل إلى Console:**
   - بعد إنشاء المشروع، ستصل إلى Firebase Console

2. **اختر "Realtime Database":**
   - من القائمة اليسرى، ابحث عن **"Realtime Database"**
   - أو انقر على **"Build"** ثم **"Realtime Database"**

3. **اضغط "Create Database":**
   - اختر المنطقة (Region): **us-central1** أو **europe-west1**
   - اختر **"Test mode"** للبدء (هذا يسمح بالقراءة والكتابة)

4. **اضغط "Enable":**
   - انتظر ليتم إنشاء قاعدة البيانات

---

## الخطوة 4: إضافة تطبيق ويب (Web App)

1. **انتقل إلى Project Settings:**
   - في الأعلى اليسار، اضغط على رمز **الترس (⚙️)**
   - اختر **"Project Settings"**

2. **اختر تبويب "Your apps":**
   - في أسفل الصفحة، اختر **"Your apps"** أو **"التطبيقات"**

3. **أضف تطبيق جديد:**
   - اضغط على رمز **الويب `</>`**

4. **أدخل اسم التطبيق:**
   ```
   Gaming Store Web App
   ```

5. **استخدم Firebase Hosting:**
   - يمكنك تركه بدون اختيار (اختياري)

6. **انسخ بيانات الاتصال:**
   - ستظهر نافذة بها الكود التالي:
   ```javascript
   const firebaseConfig = {
     apiKey: "AIza...",
     authDomain: "your-project.firebaseapp.com",
     databaseURL: "https://your-project.firebaseio.com",
     projectId: "your-project",
     storageBucket: "your-project.appspot.com",
     messagingSenderId: "123456789",
     appId: "1:123..."
   };
   ```

---

## الخطوة 5: حدّث firebase-config.js

1. **افتح ملف `firebase-config.js`** في محرر الأكواد

2. **ابحث عن هذا السطر:**
   ```javascript
   const firebaseConfig = {
   ```

3. **استبدل البيانات بالكاملة:**
   - احذف جميع "YOUR_..." 
   - الصق البيانات من Firebase Console

4. **تأكد من وجود `databaseURL`:**
   - هذا مهم جداً! إذا لم تره، اتبع الخطوة بعدها

---

## الخطوة 6: الحصول على Database URL (إذا لم تجده)

1. **انتقل إلى Realtime Database:**
   - من القائمة اليسرى -> **Realtime Database**

2. **انسخ الرابط:**
   - في الأعلى اليسار، ستجد رابط مثل:
   ```
   https://your-project.firebaseio.com
   ```

3. **أضفه إلى firebase-config.js:**
   ```javascript
   databaseURL: "https://your-project.firebaseio.com"
   ```

---

## الخطوة 7: تفعيل Firebase Storage (لرفع الصور)

1. **انتقل إلى Storage:**
   - من القائمة اليسرى -> **Storage**

2. **اضغط "Get Started":**
   - اختر **"Test mode"** (للبدء)
   - اختر المنطقة مثل **us-central1**
   - اضغط **"Done"**

3. **انسخ Storage Bucket:**
   - في أعلى الصفحة، ستجد شيء مثل:
   ```
   your-project.appspot.com
   ```
   - هذا موجود بالفعل في firebase-config.js تحت `storageBucket`

---

## الخطوة 8: اختبر الموقع

1. **افتح `index.html` في المتصفح:**
   - استخدم Live Server أو افتح الملف مباشرة

2. **افتح Developer Console:**
   - اضغط **F12** أو **Ctrl+Shift+I**

3. **تحقق من الرسالة:**
   - يجب أن ترى: **✅ Firebase initialized successfully!**
   - أو: **✅ Firebase متصل**

4. **جرب إضافة حساب:**
   - انتقل إلى "بيع حسابك"
   - ملء النموذج
   - اضغط "إضافة الحساب"
   - انتقل إلى سوق الحسابات
   - يجب أن ترى الحساب الجديد مباشرة! 🎉

---

## 🔒 قواعد الأمان (Security Rules)

### للتطوير (Test Mode - الحالي):
```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

### للإنتاج (Production):
```json
{
  "rules": {
    "accounts": {
      ".read": true,
      ".write": "auth != null",
      "$uid": {
        ".validate": "newData.hasChildren(['gameName', 'price'])"
      }
    }
  }
}
```

---

## 🆘 استكشاف الأخطاء

### "Firebase not initialized"

**الحل:**
1. تحقق من أن firebase-config.js يحتوي على البيانات الصحيحة
2. تأكد من وجود `databaseURL` و `storageBucket`
3. أعد تحميل الصفحة (Ctrl+R أو Cmd+R)

### "Permission denied"

**الحل:**
1. تأكد من استخدام "Test mode" في Realtime Database
2. تحقق من قواعد الأمان (Security Rules)
3. أعد تحميل الصفحة

### الصور لا تُرفع

**الحل:**
1. تأكد من تفعيل Firebase Storage
2. تحقق من `storageBucket` في firebase-config.js
3. تأكد من استخدام "Test mode" في Storage

### البيانات لا تظهر

**الحل:**
1. افتح Firebase Console
2. انتقل إلى Realtime Database
3. تحقق من أن البيانات موجودة تحت `accounts`
4. تأكد من أن وضع المتصفح ليس "Incognito"

---

## 📊 مراقبة البيانات

### في Firebase Console:

1. **انتقل إلى Realtime Database**
2. **انظر إلى البيانات المرسلة:**
   ```
   accounts
   └── account_id_1
       ├── gameName: "Roblox"
       ├── price: 150
       ├── status: "pending"
       └── ...
   ```

3. **في Developer Tools (F12):**
   - افتح **Console**
   - يجب أن ترى الرسائل: "✅ Account added to database"

---

## 🚀 نصائح إضافية

✅ **استخدم اسم مشروع واضح:**
- مثل: `gaming-store-firebase`

✅ **احفظ بيانات الاتصال:**
- احفظ firebase-config.js في مكان آمن
- استخدمها في جميع الصفحات

✅ **اختبر الوظائف:**
- أضف حسابات من صفحات مختلفة
- تأكد من أنها تظهر فوراً للجميع

✅ **راقب الحدود المجانية:**
- Firebase Free: 100 اتصال متزامن
- 1 GB تخزين قاعدة بيانات
- 5 GB تخزين ملفات

✅ **للإنتاج:**
- غيّر من "Test mode" إلى قواعد أمان حقيقية
- استخدم مصادقة Firebase Auth
- راقب استخدام قاعدة البيانات

---

## ✅ اختبار سريع

**بعد الانتهاء من كل الخطوات:**

1. **افتح صفحة البيع**
2. **أضف حساب تجريبي:**
   - الاسم: "Roblox"
   - المستوى: "Level 100"
   - الوصف: "حساب تجريبي"
   - السعر: "99"

3. **انتقل لسوق الحسابات**
4. **يجب أن ترى الحساب الجديد!** ✨

إذا رأيت الحساب، فهذا يعني أن كل شيء يعمل بشكل صحيح. 🎉

---

**استمتع ببناء متجرك للألعاب!** 🎮
