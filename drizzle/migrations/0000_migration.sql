-- الأدوار
create type public.app_role as enum ('platform_owner', 'store_manager', 'customer');

-- الملفات الشخصية
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Users read own profile" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update to authenticated using (auth.uid() = id);
create policy "Users insert own profile" on public.profiles for insert to authenticated with check (auth.uid() = id);

-- أدوار المستخدمين
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (auth.uid() = user_id);

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  )
$$;

-- إنشاء الملف الشخصي ودور العميل تلقائياً عند التسجيل
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)));
  insert into public.user_roles (user_id, role) values (new.id, 'customer');
  return new;
end;
$$;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- الأقسام
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  icon text,
  sort_order integer not null default 0
);
grant select on public.categories to anon, authenticated;
grant all on public.categories to service_role;
alter table public.categories enable row level security;
create policy "Anyone reads categories" on public.categories for select to anon, authenticated using (true);
create policy "Managers manage categories" on public.categories for all to authenticated
  using (public.has_role(auth.uid(), 'store_manager') or public.has_role(auth.uid(), 'platform_owner'));

-- المنتجات
create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  unit_type text not null default 'حبة',
  price_yer integer not null check (price_yer >= 0),
  stock integer not null default 0,
  sales_count integer not null default 0,
  image_url text,
  is_offer boolean not null default false,
  is_active boolean not null default true,
  low_stock_threshold integer not null default 10,
  created_at timestamptz not null default now()
);
grant select on public.products to anon, authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "Anyone reads active products" on public.products for select to anon using (is_active = true);
create policy "Managers read all products" on public.products for select to authenticated
  using (public.has_role(auth.uid(), 'store_manager') or public.has_role(auth.uid(), 'platform_owner'));
create policy "Managers manage products" on public.products for all to authenticated
  using (public.has_role(auth.uid(), 'store_manager') or public.has_role(auth.uid(), 'platform_owner'));

-- ترقيم الفواتير التسلسلي الذري
create sequence public.invoice_number_seq start 1;

-- الطلبات
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  invoice_number text not null unique,
  user_id uuid,
  customer_name text not null,
  customer_phone text not null,
  neighborhood text not null,
  street text,
  address_notes text,
  payment_method text not null,
  status text not null default 'pending_payment',
  subtotal_yer integer not null,
  commission_rate numeric not null,
  commission_yer integer not null,
  merchant_net_yer integer not null,
  total_yer integer not null,
  courier_name text,
  courier_phone text,
  created_at timestamptz not null default now()
);
grant select, insert on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;
create policy "Customers read own orders" on public.orders for select to authenticated using (auth.uid() = user_id);
create policy "Customers create own orders" on public.orders for insert to authenticated with check (auth.uid() = user_id);
create policy "Managers read all orders" on public.orders for select to authenticated
  using (public.has_role(auth.uid(), 'store_manager') or public.has_role(auth.uid(), 'platform_owner'));
create policy "Managers update orders" on public.orders for update to authenticated
  using (public.has_role(auth.uid(), 'store_manager') or public.has_role(auth.uid(), 'platform_owner'));

-- بنود الطلب
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete cascade not null,
  product_id uuid references public.products(id) on delete set null,
  name text not null,
  unit_type text not null,
  price_yer integer not null,
  quantity numeric not null check (quantity > 0),
  line_total_yer integer not null
);
grant select, insert on public.order_items to authenticated;
grant all on public.order_items to service_role;
alter table public.order_items enable row level security;
create policy "Customers read own items" on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
create policy "Customers insert own items" on public.order_items for insert to authenticated
  with check (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
create policy "Managers read all items" on public.order_items for select to authenticated
  using (public.has_role(auth.uid(), 'store_manager') or public.has_role(auth.uid(), 'platform_owner'));

-- سندات الدفع
create table public.payment_receipts (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete cascade not null,
  reference_number text not null unique,
  image_path text,
  amount_yer integer not null,
  status text not null default 'pending',
  rejection_reason text,
  created_at timestamptz not null default now()
);
grant select, insert on public.payment_receipts to authenticated;
grant all on public.payment_receipts to service_role;
alter table public.payment_receipts enable row level security;
create policy "Customers read own receipts" on public.payment_receipts for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
create policy "Customers insert own receipts" on public.payment_receipts for insert to authenticated
  with check (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
create policy "Managers read all receipts" on public.payment_receipts for select to authenticated
  using (public.has_role(auth.uid(), 'store_manager') or public.has_role(auth.uid(), 'platform_owner'));
create policy "Managers update receipts" on public.payment_receipts for update to authenticated
  using (public.has_role(auth.uid(), 'store_manager') or public.has_role(auth.uid(), 'platform_owner'));

-- إعدادات المتجر (العامة تظهر للجميع، والخاصة للخادم فقط)
create table public.store_settings (
  key text primary key,
  value text not null,
  is_public boolean not null default false
);
grant select on public.store_settings to anon, authenticated;
grant all on public.store_settings to service_role;
alter table public.store_settings enable row level security;
create policy "Anyone reads public settings" on public.store_settings for select to anon, authenticated using (is_public = true);
create policy "Owners manage settings" on public.store_settings for all to authenticated
  using (public.has_role(auth.uid(), 'platform_owner'));

-- سجل رسائل واتساب
create table public.whatsapp_logs (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete set null,
  template text not null,
  recipient text not null,
  body text not null,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);
grant select on public.whatsapp_logs to authenticated;
grant all on public.whatsapp_logs to service_role;
alter table public.whatsapp_logs enable row level security;
create policy "Owners read whatsapp logs" on public.whatsapp_logs for select to authenticated
  using (public.has_role(auth.uid(), 'platform_owner'));

-- دالة العمولة: 1% عادي، 0.5% للفواتير >= 100,000 ريال
create or replace function public.compute_commission(_total_yer integer)
returns table(rate numeric, commission_yer integer, merchant_net_yer integer)
language sql
immutable
as $$
  select
    case when _total_yer >= 100000 then 0.005 else 0.01 end,
    floor(_total_yer * case when _total_yer >= 100000 then 0.005 else 0.01 end)::integer,
    (_total_yer - floor(_total_yer * case when _total_yer >= 100000 then 0.005 else 0.01 end))::integer
$$;

-- ===== البيانات الأولية =====
insert into public.categories (name, icon, sort_order) values
  ('المواد الغذائية والتموينية', '🌾', 1),
  ('الألبان والمبردات واللحوم', '🥛', 2),
  ('المشروبات والعصائر', '🧃', 3),
  ('الحلويات والمقرمشات', '🍪', 4),
  ('مستلزمات وأغذية الأطفال', '👶', 5),
  ('المنظفات والعناية الشخصية', '🧼', 6);

insert into public.products (category_id, name, unit_type, price_yer, stock, sales_count, image_url, is_offer) values
  ((select id from public.categories where name = 'مستلزمات وأغذية الأطفال'), 'حفاضات بيبي لايف (مقاس 1 و 2)', 'باكيت', 12200, 35, 140, 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&q=80&w=400', false),
  ((select id from public.categories where name = 'مستلزمات وأغذية الأطفال'), 'حفاضات بيبي لايف كلوت (مع بطانية هدية)', 'باكيت + هدية', 12400, 20, 210, 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=400', true),
  ((select id from public.categories where name = 'مستلزمات وأغذية الأطفال'), 'حفاضات برنس بيبي (جميع المقاسات)', 'باكيت', 10300, 15, 95, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&q=80&w=400', false),
  ((select id from public.categories where name = 'مستلزمات وأغذية الأطفال'), 'حفاضات بيبي ماكس المضغوطة (مقاسات 2-6)', 'باكيت', 11600, 40, 180, 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=80&w=400', false),
  ((select id from public.categories where name = 'المواد الغذائية والتموينية'), 'دقيق السنابل فاخر (كيلو صافي)', 'كيلو', 1200, 150, 520, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=400', false),
  ((select id from public.categories where name = 'المواد الغذائية والتموينية'), 'روتي طازج بلدي (بالطلب أو المبلغ)', '500 ريال / حبات', 500, 300, 980, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=400', false),
  ((select id from public.categories where name = 'المواد الغذائية والتموينية'), 'طاحونية/خبز بلدي (وجبة طازجة)', '1000 ريال', 1000, 100, 430, 'https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&q=80&w=400', false),
  ((select id from public.categories where name = 'المواد الغذائية والتموينية'), 'فاصوليا الهناء معلبة', 'علبة', 700, 85, 310, 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&q=80&w=400', false),
  ((select id from public.categories where name = 'المواد الغذائية والتموينية'), 'شاي الممتاز أحمر فاخر', 'باكيت', 900, 60, 270, 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=400', false),
  ((select id from public.categories where name = 'الألبان والمبردات واللحوم'), 'حليب الصافي طازج (1 لتر)', 'حبة', 1800, 25, 340, 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&q=80&w=400', false),
  ((select id from public.categories where name = 'الألبان والمبردات واللحوم'), 'أجبان كيري مربع (8 قطع)', 'باكيت', 1400, 30, 220, 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&q=80&w=400', false),
  ((select id from public.categories where name = 'الألبان والمبردات واللحوم'), 'دجاج الصفاء مجمد (خيرات عدن 900جم)', 'حبة', 4200, 18, 160, 'https://images.unsplash.com/photo-1587593810167-a84920ea0781?auto=format&fit=crop&q=80&w=400', false),
  ((select id from public.categories where name = 'المشروبات والعصائر'), 'عصير الربيع مشكل (250 مل)', 'حبة', 400, 120, 450, 'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&q=80&w=400', false),
  ((select id from public.categories where name = 'المشروبات والعصائر'), 'مشروب الطاقة كود رد (Code Red)', 'علبة', 1200, 45, 290, 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&q=80&w=400', false),
  ((select id from public.categories where name = 'المشروبات والعصائر'), 'قارورة ماء معدني نقية (صغيرة)', 'حبة', 250, 200, 890, 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&q=80&w=400', false),
  ((select id from public.categories where name = 'الحلويات والمقرمشات'), 'حبه كيك مغلف طازج', 'حبة', 200, 80, 600, 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=400', false),
  ((select id from public.categories where name = 'الحلويات والمقرمشات'), 'بسكويت أبو ولد الأصلي', 'باكيت', 300, 110, 510, 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&q=80&w=400', false),
  ((select id from public.categories where name = 'المنظفات والعناية الشخصية'), 'مناديل لورفا فاخرة (شدة 3 حبات)', 'شدة', 1500, 25, 130, 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=400', false),
  ((select id from public.categories where name = 'المنظفات والعناية الشخصية'), 'مزيل عرق نيفيا (بخاخ 150 مل)', 'حبة', 3500, 5, 14, 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&q=80&w=400', false);

-- إعدادات الدفع العامة + هاتف التاجر (خاص بالخادم فقط)
insert into public.store_settings (key, value, is_public) values
  ('haseb_point_number', '736520627', true),
  ('bank_account_number', '3040506070', true),
  ('account_holder_name', 'بقالة الحالمة للتجارة والتجزئة', true),
  ('merchant_phone', '776203550', false);