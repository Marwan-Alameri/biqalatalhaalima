# خطة تحويل «بقالة الحالمة» إلى «بقالة شادي»

الخطة مبنية على فحص فعلي لملفات المشروع. القيم الجديدة غير المعروفة (رقم حاسب، اسم صاحب الحساب، الألوان، البادئة) موضوعة كـ `<<...>>` لتعبئتها.

## 0. قبل البدء
1. انسخ المشروع إلى مجلد/مستودع جديد (لا تعدّل نسخة الحالمة نفسها) واحذف مجلد `.git` من النسخة إن أردت تاريخاً جديداً.
2. أنشئ قاعدة بيانات/مشروع Cloud جديداً لبقالة شادي؛ لا تشارك قاعدة الحالمة (الطلبات والسندات والمخزون ستختلط).
3. حدّث ملف `.env` بقيم المشروع الجديد: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_PROJECT_ID`.
4. ثبّت الحزم: `bun install`.

## 1. الملفات المستهدفة (من الأسهل للأعمق)

| # | الملف | ما يتغير |
|---|---|---|
| 1 | `package.json`, `README.md` | اسم المشروع ووصفه |
| 2 | `src/styles.css` | ألوان الهوية |
| 3 | `public/favicon.png`, `src/assets/biqalat-alhalima-logo.jpg.asset.json` | الشعار والأيقونة |
| 4 | `src/routes/__root.tsx` | العنوان والوصف الافتراضي |
| 5 | `src/routes/index.tsx`, `src/routes/orders.tsx`, `src/routes/admin.tsx` | وسوم الصفحات والعناوين |
| 6 | `src/components/StoreApp.tsx` | الترويسة، الشعار، نصوص السداد |
| 7 | `src/components/FirstVisitGuide.tsx`, `src/components/ReceiptGuide.tsx` | دليل الزيارة الأولى |
| 8 | `src/lib/receipt-rules.ts`, `src/lib/payment.ts` | اسم/رقم المستلم في فحص السند |
| 9 | `src/lib/store.functions.ts`, `src/lib/whatsapp.server.ts` | نصوص الفواتير ورسائل البوت وأسماء القوالب |
| 10 | `drizzle/migrations/*.sql` | البيانات الأولية وبادئة الفاتورة وأسماء الدوال |
| 11 | `src/integrations/supabase/types.ts` | يُعاد توليده تلقائياً، لا تعدّله يدوياً |
| 12 | `src/test/*` | قيم الاختبارات |
| 13 | `AGENTS.md`, `roadmap.md` | توثيق المشروع |

## 2. جدول الاستبدالات (قديم ← جديد)

### أ. النصوص والأسماء
| القديم | الجديد | الأماكن |
|---|---|---|
| `بقالة الحالمة` | `بقالة شادي` | __root, index, orders, admin, StoreApp (السطر 204، 208، 290)، FirstVisitGuide (8، 17، 23)، receipt-rules (14)، store.functions (54) |
| `بقالة الحالمه` (بالهاء، اسم نقطة حاسب) | `<<اسم نقطة حاسب كما في الكريمي>>` | بيانات `store_settings`، receipt-rules، الاختبارات |
| `بقالة الحالمة للتجارة والتجزئة` | `بقالة شادي للتجارة والتجزئة` | `0000_migration.sql` السطر 252 |
| `مرحباً بك في متجر بقالة الحالمة للتجزئة` | `مرحباً بك في متجر بقالة شادي للتجزئة` | FirstVisitGuide |
| `شعار بقالة الحالمة` (alt) | `شعار بقالة شادي` | StoreApp |
| `لوحة تحكم بقالة الحالمة` | `لوحة تحكم بقالة شادي` | admin السطر 697 |
| `biqalat-alhalima-logo.jpg.asset.json` | `biqalat-shadi-logo.jpg.asset.json` | الاستيراد في StoreApp السطر 24 |

### ب. المعرّفات البرمجية
| القديم | الجديد | ملاحظة |
|---|---|---|
| `halima:first-visit-guide:v1` | `shadi:first-visit-guide:v1` | مفتاح التخزين المحلي |
| `HLM-` | `<<مثلاً SHD->>` | `0001_migration.sql` (دالة رقم الفاتورة)، FirstVisitGuide (22)، StoreApp (557) |
| `place_halima_order`, `expire_halima_orders`, `review_halima_receipt`, `transition_halima_order` | `place_shadi_order`… إلخ | migration 0005 + `store.functions.ts` + `order-database-rules.sql`. اختياري؛ إن غيّرتها غيّرها في كل الأماكن معاً |
| `halima_order_invoice` وبقية قوالب `halima_*` | `shadi_order_invoice`… | store.functions / whatsapp.server؛ يجب إنشاؤها واعتمادها من Meta من جديد |
| `halima-expire-reservations` (مهمة cron) | `shadi-expire-reservations` | migration 0006 |

### ج. أرقام وبيانات الدفع والتواصل
| القديم | الجديد |
|---|---|
| نقطة حاسب `537353` | `<<رقم نقطة شادي>>` (بيانات store_settings + payment.test + receipt-rules.test + order-database-rules.sql) |
| صاحب الحساب `محمد عادل` | `<<اسم صاحب الحساب>>` (store_settings فقط؛ يُعدّل من لوحة التحكم) |
| حساب بنكي `000000` | يبقى مرفوضاً تلقائياً حتى إدخال رقم حقيقي |
| رقم هاتف التاجر في `store_settings` (خاص) | `<<رقم شادي>>` — يبقى سرياً ولا يظهر للعميل |
| دعم تكسيب `967734370578` | يبقى كما هو إن كانت تكسيب هي المشغّل لبقالة شادي أيضاً |
| «تعز» والتوصيل المجاني | تبقى إن كان المتجر في تعز، وإلا عدّلها في index و FirstVisitGuide |

## 3. الهوية البصرية
1. في `src/styles.css` أضف رموز الهوية داخل `:root` بصيغة oklch (حوّل الـ Hex عبر oklch.com):
   ```css
   --brand: oklch(<<اللون الرئيسي>>);
   --brand-dark: oklch(<<الداكن>>);
   --brand-accent: oklch(<<الثانوي>>);
   ```
   وسجّلها في `@theme inline`: `--color-brand: var(--brand);` إلخ.
2. اجعل `--primary` = اللون الرئيسي، و`--primary-foreground` أبيض، و`--ring` قريب منه.
3. استبدل الألوان المكتوبة مباشرة في المكونات:
   - `text-[#15803D]`, `bg-[#15803D]`, `from-[#15803D]` ← `text-brand`, `bg-brand`, `from-brand` (StoreApp 208، 277، 401، 593؛ admin 697).
   - `emerald-50/100/700/800` ← `brand/10`, `brand/20`, `brand-dark` (StoreApp 246، 285، 318، 485، 591؛ admin 279-381؛ orders 29-34، 240).
   - البرتقالي `#F97316` / `orange-*` ← `brand-accent`.
4. ألوان دليل تكسيب (`--guide-*`) تبقى كما هي لأنها هوية المنصة لا المتجر.
5. ابحث للتأكد: `rg "#15803D|#047857|#F97316|emerald-|orange-" src`.

## 4. خطوات التنفيذ بالترتيب
1. **الإعدادات العامة**: package.json، README، `.env` الجديد. شغّل `bun run dev` وتأكد أن الصفحة تفتح.
2. **الألوان**: styles.css ثم استبدال الألوان في المكونات. تحقق بصرياً.
3. **الشعار**: ضع شعار شادي و favicon جديدين، أنشئ ملف asset جديد أو استورد صورة محلية من `src/assets`، وحدّث الاستيراد في StoreApp.
4. **العناوين ووسوم الصفحات**: __root، index، orders، admin (title, description, og:title, og:description).
5. **الواجهات**: StoreApp ثم FirstVisitGuide (مع مفتاح التخزين) ثم ReceiptGuide (صور شرح الكريمي تبقى صالحة).
6. **قواعد السند**: receipt-rules.ts (اسم المستلم) ثم الاختبارات؛ شغّل `bunx vitest run`.
7. **الفواتير ورسائل البوت**: نصوص store.functions.ts و whatsapp.server.ts وأسماء القوالب.
8. **قاعدة البيانات**: عدّل ملفات الترحيل 0000–0006 (البيانات الأولية، البادئة، أسماء الدوال، cron) قبل تطبيقها على القاعدة الجديدة، ثم طبّقها بالترتيب، ثم أعد توليد `types.ts`.
9. **الحسابات والأدوار**: سجّل حساب المالك ثم أضف دوره في `user_roles` (`platform_owner`)، وأدخل بيانات الدفع من لوحة التحكم.
10. **واتساب**: اربط حساب WhatsApp Business، أنشئ قوالب `shadi_*` وانتظر اعتماد Meta، وحدّد عنوان استقبال الإشعارات للموقع الجديد.
11. **الفحص النهائي**: `rg -n "الحالمة|الحالمه|halima|HLM|537353" src drizzle` يجب ألا يُرجع شيئاً (عدا ما قررت إبقاءه)، ثم جرّب طلباً كاملاً: إضافة للسلة، تأكيد الطلب، رفع سند، اعتماد من لوحة التحكم.

## ملاحظات مهمة
- لا تعدّل يدوياً: `src/integrations/supabase/client.ts`, `types.ts`, `routeTree.gen.ts`.
- العمولة 1% وقواعد الحجز 30 دقيقة ومراجعة السند اليدوية تبقى كما هي ما لم تقرر غير ذلك.
- صورة السند الحقيقي للحالمة لا تُستخدم في مشروع شادي.
