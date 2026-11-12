-- دالة توليد رقم الفاتورة التسلسلي الذري HLM-N
create or replace function public.next_invoice_number()
returns text
language sql
volatile
as $$
  select 'HLM-' || nextval('public.invoice_number_seq')::text
$$;

-- سياسات التخزين: العميل يرفع ويقرأ سنداته، والمدراء يقرأون الكل
create policy "Customers upload own receipts" on storage.objects for insert to authenticated
  with check (bucket_id = 'receipts' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Customers read own receipts" on storage.objects for select to authenticated
  using (bucket_id = 'receipts' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Managers read all receipts" on storage.objects for select to authenticated
  using (bucket_id = 'receipts' and (public.has_role(auth.uid(), 'store_manager') or public.has_role(auth.uid(), 'platform_owner')));