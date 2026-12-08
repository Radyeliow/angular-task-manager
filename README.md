# 📋 Angular Task Manager

تطبيق ويب متكامل وحديث لإدارة المهام اليومية، مبني باستخدام **Angular (Standalone Components & Signals)** و **Tailwind CSS**، مع نظام مصادقة وعزل بيانات لكل مستخدم.

## ✨ المميزات الرئيسية (Features)

- **🔐 نظام مصادقة وحماية متكامل (Authentication & Route Guards):**
  - إنشاء حساب جديد وتسجيل الدخول مع تحقق فوري من صحة البيانات (`Reactive Forms`).
  - حماية مسارات المهام باستخدام `authGuard` ومنع المسجلين من العودة لصفحة الدخول باستخدام `guestGuard`.
- **👤 عزل كامل للبيانات (Multi-User Data Isolation):**
  - مساحة عمل مستقلة لكل مستخدم محفوظة في `localStorage` مرتبطة بمعرّف المستخدم الخاص به.
- **⚡ إدارة تفاعلية للمهام (Full CRUD + Signals):**
  - **إضافة وعرض:** جلب مهام مبدئية حية من API خارجي (`JSONPlaceholder`) وإضافة مهام جديدة.
  - **تعديل وتحديث:** تعديل عنوان ووصف أي مهمة من صفحة التفاصيل، وتبديل حالتها (مكتملة / قيد التنفيذ) مع شريط نسبة إنجاز حي.
  - **بحث وفلترة فورية:** بحث نصي لحظي مدمج مع أزرار تصفية الحالة باستخدام `computed()` Signals.
- **🌓 الوضع الليلي والنهاري (Dark / Light Mode):**
  - زر تبديل سلس للمظهر يحفظ اختيار المستخدم تلقائياً في المتصفح.

## 🛠️ التقنيات المستخدمة (Tech Stack)

- **Framework:** Angular (Standalone Architecture, Signals, Functional Guards, Router)
- **Styling:** Tailwind CSS, SCSS Variables, Heroicons (`@ng-icons/heroicons`)
- **HTTP & State:** `HttpClient`, `computed()` & `signal()`, `localStorage`

## 🚀 طريقة التشغيل محلياً (Run Locally)

1. استنساخ المستودع:
   ```bash
   git clone https://github.com
   ```
2. الدخول لمجلد المشروع وتثبيت الحزم:
   ```bash
   cd angular-task-manager
   npm install
   ```
3. تشغيل سيرفر التطوير:
   ```bash
   ng serve
   ```
4. افتح المتصفح على الرابط: `http://localhost:4200/`
