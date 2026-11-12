import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { isUsableBankAccount, normalizeBankReference } from './payment';

type CartItemInput = { productId: string; quantity: number };

type CreateOrderInput = {
  items: CartItemInput[];
  customerName: string;
  customerPhone: string;
  neighborhood: string;
  street?: string | undefined;
  addressNotes?: string | undefined;
  paymentMethod: "haseb" | "kuraimi_account";
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function assertRole(
  supabase: any,
  userId: string,
  roles: Array<"platform_owner" | "store_manager">,
) {
  for (const role of roles) {
    const { data } = await supabase.rpc("has_role", { _user_id: userId, _role: role });
    if (data === true) return role;
  }
  throw new Error("Forbidden: insufficient role");
}

// إنشاء الطلب: كل الأسعار والإجماليات والعمولة تُحسب من الخادم فقط
export const createOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: CreateOrderInput) => input)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    if (!data.items?.length) throw new Error("السلة فارغة");
    if (!['haseb', 'kuraimi_account'].includes(data.paymentMethod)) throw new Error('طريقة سداد غير صالحة');
    if (data.paymentMethod === 'kuraimi_account') {
      const { data: destination, error } = await supabase.from('store_settings').select('value').eq('key', 'bank_account_number').single();
      if (error || !destination || !isUsableBankAccount(destination.value)) throw new Error('الحساب البنكي غير مفعّل حالياً؛ اختر حاسب');
    }
    if (!data.customerName?.trim() || !data.customerPhone?.trim() || !data.neighborhood?.trim()) {
      throw new Error("بيانات العميل والعنوان مطلوبة");
    }

    const productIds = data.items.map((i) => i.productId);
    const { data: products, error: prodErr } = await supabase
      .from("products")
      .select("id, name, unit_type, price_yer, stock, sales_count, is_active")
      .in("id", productIds);
    if (prodErr) throw new Error(prodErr.message);

    const lines: Array<{
      product_id: string;
      name: string;
      unit_type: string;
      price_yer: number;
      quantity: number;
      line_total_yer: number;
    }> = [];

    for (const item of data.items) {
      const product = products?.find((p) => p.id === item.productId);
      if (!product || !product.is_active) throw new Error("منتج غير متاح");
      const qty = Number(item.quantity);
      if (!Number.isFinite(qty) || qty <= 0) throw new Error("كمية غير صالحة");
      if (qty > product.stock) throw new Error(`الكمية المتاحة من «${product.name}» هي ${product.stock} فقط`);
      lines.push({
        product_id: product.id,
        name: product.name,
        unit_type: product.unit_type,
        price_yer: product.price_yer,
        quantity: qty,
        line_total_yer: Math.round(product.price_yer * qty),
      });
    }

    const subtotal = lines.reduce((sum, l) => sum + l.line_total_yer, 0);
    const { data: commissionRows, error: commErr } = await supabase.rpc("compute_commission", {
      _total_yer: subtotal,
    });
    if (commErr) throw new Error(commErr.message);
    const commission = Array.isArray(commissionRows) ? commissionRows[0] : commissionRows;
    if (!commission) throw new Error("تعذر حساب العمولة");
    const total = subtotal; // التوصيل مجاني داخل أحياء تعز

    const { data: invoiceNumber, error: invErr } = await supabase.rpc("next_invoice_number");
    if (invErr) throw new Error(invErr.message);

    const { data: order, error: orderErr } = await supabase
      .from("orders")
      .insert({
        invoice_number: invoiceNumber as string,
        user_id: userId,
        customer_name: data.customerName.trim(),
        customer_phone: data.customerPhone.trim(),
        neighborhood: data.neighborhood.trim(),
        street: data.street?.trim() || null,
        address_notes: data.addressNotes?.trim() || null,
        payment_method: data.paymentMethod,
        status: "pending_payment",
        subtotal_yer: subtotal,
        commission_rate: commission.rate,
        commission_yer: commission.commission_yer,
        merchant_net_yer: commission.merchant_net_yer,
        total_yer: total,
      })
      .select("id, invoice_number, total_yer, status")
      .single();
    if (orderErr) throw new Error(orderErr.message);

    const { error: itemsErr } = await supabase
      .from("order_items")
      .insert(lines.map((l) => ({ ...l, order_id: order.id })));
    if (itemsErr) throw new Error(itemsErr.message);

    // خصم المخزون وتحديث المبيعات بصلاحيات الخادم
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    for (const line of lines) {
      const product = products?.find((p) => p.id === line.product_id);
      if (!product) throw new Error('منتج غير متاح');
      await supabaseAdmin
        .from("products")
        .update({
          stock: Math.max(0, product.stock - line.quantity),
          sales_count: product.sales_count + line.quantity,
        })
        .eq("id", line.product_id);
    }

    // تسجيل إشعارات واتساب (تُرسل عند ربط قناة واتساب)
    const { data: settings } = await supabaseAdmin
      .from("store_settings")
      .select("key, value")
      .in("key", ["merchant_phone"]);
    const merchantPhone = settings?.find((s) => s.key === "merchant_phone")?.value;
    const payTitle = data.paymentMethod === "haseb" ? "حاسب / بنك الكريمي" : "حساب بالريال اليمني / بنك الكريمي";
    const logs = [
      {
        order_id: order.id,
        template: "halima_order_invoice",
        parameters: [data.customerName.trim(), order.invoice_number, String(total), payTitle],
        recipient: data.customerPhone.trim(),
        body: `مرحباً ${data.customerName.trim()} 👋\nشكراً لطلبك من متجر بقالة الحالمة.\n📄 رقم الفاتورة: ${order.invoice_number}\n💰 إجمالي المبلغ: ${total.toLocaleString()} ريال\n💳 طريقة السداد: ${payTitle}\nيرجى رفع سند التحويل من صفحة طلباتك فور السداد ليتم تأكيد طلبك والبدء بتجهيزه.`,
      },
    ];
    if (merchantPhone) {
      logs.push({
        order_id: order.id,
        template: "halima_merchant_order_alert",
        parameters: [order.invoice_number, data.customerName.trim(), String(total)],
        recipient: merchantPhone,
        body: `🔔 تنبيه: طلب جديد في المتجر!\n📄 رقم الفاتورة: ${order.invoice_number}\n👤 اسم العميل: ${data.customerName.trim()}\n💰 المبلغ المطلوب: ${total.toLocaleString()} ريال\n📌 حالة الدفع: بانتظار السند\nيرجى مطابقة التحويل مع حسابك البنكي قبل اعتماد الطلب من لوحة التحكم.`,
      });
    }
    const { recordNotifications } = await import('./whatsapp.server');
    await recordNotifications(logs);

    return order;
  });

// رفع سند الدفع مع فحوصات مكافحة الاحتيال
export const submitReceipt = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { orderId: string; referenceNumber: string; amountYer: number; imagePath?: string | undefined }) => input)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const reference = normalizeBankReference(data.referenceNumber ?? '');
    if (!reference) throw new Error("رقم المرجع البنكي مطلوب");
    if (!data.imagePath?.startsWith(`${userId}/`)) throw new Error('صورة سند السداد مطلوبة');

    const { data: order, error: orderErr } = await supabase
      .from("orders")
      .select("id, user_id, total_yer, status, created_at")
      .eq("id", data.orderId)
      .single();
    if (orderErr || !order) throw new Error("الطلب غير موجود");
    if (order.user_id !== userId) throw new Error("هذا الطلب لا يخصك");
    if (order.status !== "pending_payment") throw new Error("تم استلام سند لهذا الطلب مسبقاً");

    // 1) منع تكرار رقم المرجع نهائياً
    const { data: existing } = await supabase
      .from("payment_receipts")
      .select("id")
      .eq("reference_number", reference)
      .maybeSingle();
    if (existing) throw new Error("رقم المرجع البنكي مستخدم مسبقاً في سند آخر");

    // 2) مطابقة المبلغ بدقة مع إجمالي الفاتورة
    const amount = Number(data.amountYer);
    if (!Number.isFinite(amount) || amount !== order.total_yer) {
      throw new Error(`مبلغ السند يجب أن يطابق إجمالي الفاتورة بالضبط (${order.total_yer.toLocaleString()} ريال يمني)`);
    }

    const { error: insertErr } = await supabase.from("payment_receipts").insert({
      order_id: order.id,
      reference_number: reference,
      amount_yer: amount,
      image_path: data.imagePath || null,
      status: "pending",
    });
    if (insertErr) {
      if (insertErr.message.includes("unique")) throw new Error("رقم المرجع البنكي مستخدم مسبقاً في سند آخر");
      throw new Error(insertErr.message);
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("orders").update({ status: "receipt_submitted" }).eq("id", order.id);

    return { ok: true };
  });

// طلبات العميل الحالي
export const getMyOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*), payment_receipts(id, reference_number, amount_yer, status, rejection_reason, created_at)")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data;
  });

// بيانات لوحة التحكم (مدير المتجر ومالك المنصة)
export const getAdminData = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const role = await assertRole(supabase, userId, ["platform_owner", "store_manager"]);

    const [{ data: orders, error: oErr }, { data: products, error: pErr }, { data: categories }] = await Promise.all([
      supabase
        .from("orders")
        .select("*, order_items(*), payment_receipts(*)")
        .order("created_at", { ascending: false }),
      supabase.from("products").select("*").order("created_at", { ascending: false }),
      supabase.from("categories").select("*").order("sort_order"),
    ]);
    if (oErr) throw new Error(oErr.message);
    if (pErr) throw new Error(pErr.message);

    let settings: Array<{ key: string; value: string; is_public: boolean }> = [];
    let whatsappLogs: Array<{
      id: string;
      template: string;
      recipient: string;
      body: string;
      status: string;
      created_at: string;
    }> = [];
    if (role === "platform_owner") {
      const { data: s } = await supabase.from("store_settings").select("*");
      settings = s ?? [];
      const { data: w } = await supabase
        .from("whatsapp_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);
      whatsappLogs = w ?? [];
    }

    return { role, orders: orders ?? [], products: products ?? [], categories: categories ?? [], settings, whatsappLogs };
  });

// تحديث حالة الطلب وإسناد المندوب
export const updateOrderStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { orderId: string; status: string; courierName?: string | undefined; courierPhone?: string | undefined }) => input)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await assertRole(supabase, userId, ["platform_owner", "store_manager"]);

    const allowed = ["confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"];
    if (!allowed.includes(data.status)) throw new Error("حالة غير صالحة");

    const { data: order, error } = await supabase
      .from("orders")
      .update({
        status: data.status,
        courier_name: data.courierName?.trim() || null,
        courier_phone: data.courierPhone?.trim() || null,
      })
      .eq("id", data.orderId)
      .select("id, invoice_number, customer_name, customer_phone")
      .single();
    if (error) throw new Error(error.message);

    const statusLabels: Record<string, string> = {
      confirmed: "تم تأكيد الطلب",
      preparing: "قيد التجهيز",
      out_for_delivery: "في الطريق إليك",
      delivered: "تم التسليم",
      cancelled: "ملغي",
    };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { recordNotifications } = await import('./whatsapp.server');
    await recordNotifications([{
      order_id: order.id,
      template: "halima_order_status_update",
      parameters: [order.customer_name, order.invoice_number, statusLabels[data.status] ?? data.status, data.courierName?.trim() || 'يُحدد لاحقاً'],
      recipient: order.customer_phone,
      body: `مرحباً ${order.customer_name} 👋\nتم تحديث حالة طلبك رقم ${order.invoice_number} في متجر بقالة الحالمة:\n📦 الحالة الحالية: ${statusLabels[data.status]}\n🙍🏻‍♂️ مندوب التوصيل: ${data.courierName?.trim() || "يُحدد لاحقاً"}\nشكراً لتسوقك معنا، ويسعدنا دائماً خدمتك.`,
    }]);

    return { ok: true };
  });

// مراجعة سند الدفع (اعتماد / رفض)
export const reviewReceipt = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { receiptId: string; decision: "approved" | "rejected"; reason?: string | undefined }) => input)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await assertRole(supabase, userId, ["platform_owner", "store_manager"]);

    const { data: receipt, error } = await supabase
      .from("payment_receipts")
      .update({
        status: data.decision,
        rejection_reason: data.decision === "rejected" ? data.reason?.trim() || "سند غير مطابق" : null,
      })
      .eq("id", data.receiptId)
      .select("order_id")
      .single();
    if (error) throw new Error(error.message);

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin
      .from("orders")
      .update({ status: data.decision === "approved" ? "confirmed" : "pending_payment" })
      .eq("id", receipt.order_id);

    return { ok: true };
  });

// إضافة / تعديل منتج
export const upsertProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      id?: string | undefined;
      name: string;
      categoryId?: string | null | undefined;
      unitType: string;
      priceYer: number;
      stock: number;
      imageUrl?: string | undefined;
      isOffer?: boolean | undefined;
      isActive?: boolean | undefined;
      lowStockThreshold?: number | undefined;
    }) => input,
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await assertRole(supabase, userId, ["platform_owner", "store_manager"]);
    if (!data.name?.trim() || !(Number(data.priceYer) >= 0)) throw new Error("بيانات المنتج غير مكتملة");

    const row = {
      name: data.name.trim(),
      category_id: data.categoryId || null,
      unit_type: data.unitType?.trim() || "حبة",
      price_yer: Math.round(Number(data.priceYer)),
      stock: Math.max(0, Math.round(Number(data.stock) || 0)),
      image_url: data.imageUrl?.trim() || null,
      is_offer: !!data.isOffer,
      is_active: data.isActive !== false,
      low_stock_threshold: Math.max(0, Math.round(Number(data.lowStockThreshold) || 10)),
    };

    const { error } = data.id
      ? await supabase.from("products").update(row).eq("id", data.id)
      : await supabase.from("products").insert(row);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// حذف منتج نهائياً
export const deleteProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => input)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await assertRole(supabase, userId, ["platform_owner", "store_manager"]);
    const { error } = await supabase.from("products").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// تحديث إعدادات المتجر (مالك المنصة فقط)
export const updateStoreSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { settings: Array<{ key: string; value: string }> }) => input)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await assertRole(supabase, userId, ["platform_owner"]);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    for (const s of data.settings) {
      if (!['haseb_point_number','haseb_point_name','bank_account_number','account_holder_name','merchant_phone'].includes(s.key)) throw new Error('إعداد غير مسموح');
      const { error } = await supabaseAdmin
        .from("store_settings")
        .upsert({ key: s.key, value: s.value.trim(), is_public: s.key !== 'merchant_phone' });
      if (error) throw new Error(error.message);
    }
    return { ok: true };
  });

// التقارير المالية والعمولات (مالك المنصة فقط)
export const getFinancialReport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { from?: string | undefined; to?: string | undefined }) => input)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await assertRole(supabase, userId, ["platform_owner"]);

    let query = supabase
      .from("orders")
      .select("invoice_number, total_yer, commission_rate, commission_yer, merchant_net_yer, status, created_at")
      .not("status", "eq", "cancelled")
      .order("created_at", { ascending: false });
    if (data.from) query = query.gte("created_at", data.from);
    if (data.to) query = query.lte("created_at", data.to);

    const { data: rows, error } = await query;
    if (error) throw new Error(error.message);

    const totals = (rows ?? []).reduce(
      (acc, r) => ({
        sales: acc.sales + r.total_yer,
        commission: acc.commission + r.commission_yer,
        merchantNet: acc.merchantNet + r.merchant_net_yer,
        count: acc.count + 1,
      }),
      { sales: 0, commission: 0, merchantNet: 0, count: 0 },
    );

    return { rows: rows ?? [], totals };
  });
