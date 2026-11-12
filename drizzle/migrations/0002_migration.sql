-- السماح للعملاء المسجلين بقراءة المنتجات النشطة (كانت القراءة للزوار فقط)
drop policy "Anyone reads active products" on public.products;
create policy "Anyone reads active products" on public.products for select to anon, authenticated using (is_active = true);