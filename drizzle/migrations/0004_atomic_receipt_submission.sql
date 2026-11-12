CREATE UNIQUE INDEX payment_receipts_normalized_reference_idx ON public.payment_receipts (upper(btrim(translate(reference_number,'٠١٢٣٤٥٦٧٨٩','0123456789'))));
CREATE OR REPLACE FUNCTION public.validate_receipt_submission() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o public.orders;
BEGIN
 SELECT * INTO o FROM public.orders WHERE id=NEW.order_id FOR UPDATE;
 IF NOT FOUND OR o.user_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'الطلب لا يخصك'; END IF;
 IF o.status<>'pending_payment' THEN RAISE EXCEPTION 'تم استلام سند لهذا الطلب مسبقاً'; END IF;
 IF NEW.amount_yer<>o.total_yer THEN RAISE EXCEPTION 'مبلغ السند لا يطابق إجمالي الفاتورة'; END IF;
 IF NEW.image_path IS NULL OR NEW.image_path NOT LIKE auth.uid()::text || '/%' THEN RAISE EXCEPTION 'صورة سند السداد مطلوبة'; END IF;
 NEW.reference_number:=upper(btrim(translate(NEW.reference_number,'٠١٢٣٤٥٦٧٨٩','0123456789')));
 IF NEW.reference_number='' THEN RAISE EXCEPTION 'رقم المرجع البنكي مطلوب'; END IF;
 NEW.status:='pending'; NEW.rejection_reason:=NULL;
 UPDATE public.orders SET status='receipt_submitted' WHERE id=o.id;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.validate_receipt_submission() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER validate_receipt_submission BEFORE INSERT ON public.payment_receipts FOR EACH ROW EXECUTE FUNCTION public.validate_receipt_submission();