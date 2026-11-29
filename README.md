# 🛒 بقالة الحالمة | منصة تكسيب (Biqalat Al-Halima)

> **نظام تجارة إلكترونية وبوابة إدارة طلبات متكاملة مهيأة للأسواق المحلية واليمنية، مبنية كقالب أساسي معياري (Master Boilerplate) فائق الأداء.**

[![React 19](https://img.shields.io/badge/React-19.2-blue?logo=react)](https://react.dev/)
[![TanStack Start](https://img.shields.io/badge/TanStack-Start%20v1-orange?logo=tanstack)](https://tanstack.com/start)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind-CSS%20v4-38bdf8?logo=tailwindcss)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?logo=vite)](https://vitejs.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL%20%2B%20RLS-4169E1?logo=postgresql)](https://www.postgresql.org/)

---

## 📌 نبذة عن المشروع (About The Project)

**بقالة الحالمة** هو تطبيق تجارة إلكترونية متطور مخصص لمبيعات التجزئة والجملة، تم بناؤه بهندسة كاملة (Full-Stack) تدعم معايير التوافق العربي (RTL-First)، وتوفر حلولا عملية للتحديات النقدية واللوجستية في السوق اليمني (محافظة تعز).

يعمل المشروع كـ **قالب أساسي (Master Boilerplate)** قابل لإعادة الاستخدام لإطلاق متاجر متعددة في غضون ساعات عبر تعديل إعدادات الهوية والبصريات وحسابات السداد.

### 🌐 المعاينة الحية

- **المتجر المباشر:** [https://biqalatalhaalima.lovable.app](https://biqalatalhaalima.lovable.app)

---

## ⚡ أبرز الميزات التقنية والوظيفية (Key Features)

### 1. تجربة تسوق ذكية وسلسة (Customer Experience)

- **واجهة مستخدم حديثة وسريعة:** تدعم الهواتف المحمولة بالكامل مع واجهة عربية أصيلة وهوية بصرية موحدة.
- **تنوع خيارات الأسعار والأوزان:** دعم بيع المنتجات بأسعار متعددة أو أوزان مختلفة (كيلو، نصف كيلو، ربع كيلو، فئات نقدية) ضمن كارت المنتج نفسه.
- **تحديث صامت وفوري:** تحديث بيانات السلة والمنتجات والطلبات كل 5 ثوانٍ دون إخراج العميل أو مقاطعة تجربة الشراء.
- **دليل الزيارة الأولى:** نافذة توجيهية ترحيبية تظهر للعميل الجديد وتحفظ إقراره تلقائيا.

### 2. محرك الأمان المالي وفحص السندات (Anti-Fraud Receipt Engine)

- **قفل ذري للمخزون (Atomic Reservation):** حجز الكميات فور تقديم الطلب لمدة 30 دقيقة، مع وظيفة مجدولة تلقائيا لإلغاء الحجز حال عدم السداد.
- **فحص السندات البنكية (حاسب / بنك الكريمي):**
  - توليد بصمة رقمية مشفرة (SHA-256) لكل صورة سند لمنع إعادة استخدام السند نهائيا.
  - قراءة سحابية آلية للسندات لمطابقة المبلغ بالريال، الحالة (PAID)، الحساب المستلم، والتوقيت الزمني.
  - تخزين السندات في مستودع سحابي خاص (Private Bucket) وتوليد روابط استعراض مؤقتة بمدة صلاحية محدودة (Signed URLs).

### 3. نظام الحسابات الآجلة ودفتر الأستاذ (Credit System & Append-Only Ledger)

- **ترقية العملاء للآجل:** إمكانية شراء العملاء المعتمدين بالآجل بسقوف ائتمانية محددة دون الحاجة لرفع سند فوري.
- **دفتر أستاذ محمي (Credit Ledger):** جدول مالي مسجل بقيود غير قابلة للتعديل أو الحذف (Append-Only) لضمان النزاهة المحاسبية.

### 4. لوحة تحكم إدارية وصلاحيات دقيقة (RBAC)

- **هيكل صلاحيات متدرج:**
  - `platform_owner`: إدارة المنصة بالكامل، اعتماد السقوف الائتمانية، والاطلاع على أرقام الهواتف.
  - `store_owner`: إدارة المنتجات والأسعار، فحص السندات، ومتابعة التقارير المالية.
  - `store_manager`: إدارة العمليات والتجهيز والتسليم فقط دون الوصول للسندات المالية.
- **تقارير مالية وتصدير PDF:** كشف حركة مبيعات وعمولات فوري مع زر تصدير مباشر لملفات PDF جاهزة للطباعة.

### 5. حماية البيانات والهوية

- **عزل أرقام الهواتف:** حجب بيانات هوية واتصال العملاء عن واجهة المتجر ومديري العمليات، وقصرها على بوت الإشعارات الرسمي ومسؤولي المنصة.
- **ترقيم متسلسل معزول:** معرفات عملاء تبدأ من `1`، وفواتير بنظام `HLM-1` مع فحص ذاتي لمنع تضارب الأرقام.

---

## 🛠️ المتطلبات والتقنيات المستخدمة (Tech Stack)

| المجال | التقنية | الوصف |
| :--- | :--- | :--- |
| **Framework** | [TanStack Start v1](https://tanstack.com/start) + [React 19](https://react.dev/) | معمارية SSR و Server Functions حديثة |
| **Routing** | [TanStack Router](https://tanstack.com/router) | توجيه مسارات متقدم آمن برمجيا (Type-Safe) |
| **State & Data Fetching** | [TanStack Query v5](https://tanstack.com/query) | إدارة المزامنة والبيانات والتحديث الدوري |
| **Styling & UI** | [Tailwind CSS v4](https://tailwindcss.com/) + [Radix UI](https://www.radix-ui.com/) | تصميم عصري، ثيمات مرنة، مكونات تفاعلية |
| **Icons** | [Lucide React](https://lucide.dev/) | حزمة أيقونات خفيفة وشاملة |
| **Backend & Database** | Lovable Cloud / PostgreSQL | سياسات حماية متقدمة (RLS)، دوال خادمة (RPCs)، ومستودع ملفات خاص |
| **Testing** | [Vitest](https://vitest.dev/) + React Testing Library | اختبارات تكاملية وقواعد الأمان المالي |
| **Package Manager** | Bun / Node.js (npm / pnpm) | إدارة حزم سريعة |

---

## 🚀 التثبيت والتشغيل المحلي (Getting Started)

### المتطلبات المسبقة

- تثبيت **Node.js** (الإصدار 20 فما فوق) أو **Bun** (الإصدار 1.1 فما فوق).
- أداة **Git** مثبتة على جهازك.

### 1. استنساخ المستودع (Clone Repository)

```bash
git clone https://github.com/Marwan-Alameri/biqalatalhaalima.git
cd biqalatalhaalima
```

### 2. تثبيت الحزم (Install Dependencies)

باستخدام Bun (مستحسن):

```bash
bun install
```

أو باستخدام npm:

```bash
npm install
```

### 3. إعداد متغيرات البيئة (Environment Variables)

أنشئ ملفا باسم `.env` في المجلد الرئيسي للمشروع، وأضف متغيرات الاتصال بقاعدة البيانات السحابية:

```env
VITE_SUPABASE_URL=https://<your-project-id>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<your-anon-publishable-key>
VITE_SUPABASE_PROJECT_ID=<your-project-id>
```

> **تنبيه أمني:** لا تشارك أو ترفع مفاتيح الإدارة السرية (`service_role`) داخل المستودع؛ فالمشروع يعتمد بالكامل على سياسات الأمان الخادمي (Row Level Security - RLS).

### 4. تشغيل خادم التطوير (Run Development Server)

```bash
npm run dev
# أو
bun run dev
```

افتح المتصفح وتوجه إلى: `http://localhost:8080`

### 5. تشغيل الاختبارات البرمجية (Run Tests)

```bash
npm run test
```

---

## 📂 هيكل المجلدات الرئيسي (Project Structure)

```text
├── src/
│   ├── assets/              # الشعارات والأدلة البصرية
│   ├── components/          # المكونات التفاعلية (السندات، الآجل، المستخدمين، الدليل)
│   ├── hooks/               # خطافات مخصصة (Responsive, Device)
│   ├── integrations/        # عميل الاتصال بقاعدة البيانات والتوثيق
│   ├── lib/                 # المحركات الخادمة والمنطق المالي (Receipts, Anti-Fraud, Orders)
│   ├── routes/              # صفحات ومسارات التطبيق (Store, Admin, Orders, Sitemap)
│   ├── test/                # اختبارات الأمان وتكامل قواعد البيانات
│   ├── router.tsx           # تهيئة TanStack Router
│   ├── server.ts            # إعدادات الخادم والـ SSR
│   └── styles.css           # تعريفات Tailwind CSS v4 وهوية الألوان
├── public/                  # أيقونات المتصفح وملف robots.txt
├── package.json             # الحزم والأوامر التشغيلية
└── README.md                # دليل التوثيق والتشغيل
```

---

## 🤝 كيفية المساهمة في التطوير (Contributing)

نرحب بأي مساهمات لتطوير وتحسين المتجر أو القالب الأساسي:

1. قم بعمل **Fork** للمشروع.
2. أنشئ فرعا لميزتك الجديدة (`git checkout -b feature/AmazingFeature`).
3. احفظ التعديلات برسائل واضحة (`git commit -m 'feat: Add new payment gateway support'`).
4. ارفع الفرع الخاص بك (`git push origin feature/AmazingFeature`).
5. افتح طلب دمج (**Pull Request**) للمراجعة.

---

## 📞 الدعم والتواصل (Support & Contact)

- **الجهة المطورة والمشرفة:** منصة تكسيب (Taksib Platform)
- **دعم المنصة عبر واتساب:** <https://wa.me/967734370578>
- **الموقع الإلكتروني:**<https://biqalatalhaalima.lovable.app>

## فريق العمل والتواصل

- **المؤسس والمطور الرئيسي لمنصة تكسيب:** مروان صادق أحمد محمد (Marwan Sadeq)
  - **البريد الإلكتروني:** [msadq2130@gmail.com]
  - **رقم التواصل / واتساب:** [+967 736 520 627]
  - **حساب GitHub:** [https://github.com/Marwan-Alameri]
  - **حساب LinkedIn:** [www.linkedin.com/in/marwan-sadeq-572638306]

- **الجهة المطورة:** منصة تكسيب للحلول الرقمية (Taksib Digital Solutions)
- **العميل التجاري:** محلات علي صادق للتجارة العامة — تعز، اليمن
- **دعم المنصة عبر واتساب:** <https://wa.me/967734370578>

---

## 📄 الترخيص (License)

جميع الحقوق محفوظة © 2026 **منصة تكسيب** و**بقالة الحالمة**.
