import React, { useState, useMemo } from "react";
import {
  ShoppingBag,
  ShoppingCart,
  UserCheck,
  Search,
  Plus,
  Minus,
  Trash2,
  PhoneCall,
  MapPin,
  Truck,
  CheckCircle,
  LogOut,
  X,
  MessageSquare,
  Apple,
  Home,
  User
} from "lucide-react";
import logoAsset from "@/assets/biqalat-alhalima-logo.jpg.asset.json";

// --- الأقسام الرئيسية المعتمدة لبقالة الحالمة (أسلوب كيو) ---
const INITIAL_CATEGORIES = [
  { id: "staples", name: "المواد الغذائية والتموينية", icon: "🌾", desc: "الحبوب، الدقيق، المعلبات، الشاي والقهوة" },
  { id: "dairy_cold", name: "الألبان والمبردات واللحوم", icon: "🥛", desc: "أجبان، حليب نادك/الصافي، دجاج وحافظات خيرات عدن" },
  { id: "drinks", name: "المشروبات والعصائر", icon: "🧃", desc: "عصائر الربيع، مشروبات غازية، كود رد ومياه" },
  { id: "snacks", name: "الحلويات والمقرمشات", icon: "🍪", desc: "بسكويت وشوكولاتة، كيك بالحبة، ومقرمشات" },
  { id: "baby", name: "مستلزمات وأغذية الأطفال", icon: "👶", desc: "حفاضات بيبي لايف، برنس بيبي، وحليب الأطفال" },
  { id: "personal_clean", name: "المنظفات والعناية الشخصية", icon: "🧼", desc: "مساحيق غسيل، مناديل لورفا، ومستحضرات نيفيا" }
];

// --- قائمة الأصناف الأولية بالتجزئة ---
const INITIAL_PRODUCTS = [
  // مستلزمات الأطفال
  { id: 1, name: "حفاضات بيبي لايف (مقاس 1 و 2)", category: "baby", unitType: "باكيت", priceYER: 12200, stock: 35, salesCount: 140, imageUrl: "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&q=80&w=400", expiryDate: "2027-05-01" },
  { id: 2, name: "حفاضات بيبي لايف كلوت (مع بطانية هدية)", category: "baby", unitType: "باكيت + هدية", priceYER: 12400, stock: 20, salesCount: 210, isOffer: true, imageUrl: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=400", expiryDate: "2027-06-01" },
  { id: 3, name: "حفاضات برنس بيبي (جميع المقاسات)", category: "baby", unitType: "باكيت", priceYER: 10300, stock: 15, salesCount: 95, imageUrl: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&q=80&w=400", expiryDate: "2027-04-12" },
  { id: 4, name: "حفاضات بيبي ماكس المضغوطة (مقاسات 2-6)", category: "baby", unitType: "باكيت", priceYER: 11600, stock: 40, salesCount: 180, imageUrl: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=80&w=400", expiryDate: "2027-08-20" },

  // التموين والمخبوزات
  { id: 5, name: "دقيق السنابل فاخر (كيلو صافي)", category: "staples", unitType: "كيلو", priceYER: 1200, stock: 150, salesCount: 520, imageUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=400", expiryDate: "2026-12-01" },
  { id: 6, name: "روتي طازج بلدي (بالطلب أو المبلغ)", category: "staples", unitType: "500 ريال / حبات", priceYER: 500, stock: 300, salesCount: 980, isPopular: true, imageUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=400", expiryDate: "اليوم" },
  { id: 7, name: "طاحونية/خبز بلدي (وجبة طازجة)", category: "staples", unitType: "1000 ريال", priceYER: 1000, stock: 100, salesCount: 430, isPopular: true, imageUrl: "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&q=80&w=400", expiryDate: "اليوم" },
  { id: 8, name: "فاصوليا الهناء معلبة", category: "staples", unitType: "علبة", priceYER: 700, stock: 85, salesCount: 310, imageUrl: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&q=80&w=400", expiryDate: "2026-11-10" },
  { id: 9, name: "شاي الممتاز أحمر فاخر", category: "staples", unitType: "باكيت", priceYER: 900, stock: 60, salesCount: 270, imageUrl: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=400", expiryDate: "2027-02-01" },

  // الألبان والمبردات
  { id: 10, name: "حليب الصافي طازج (1 لتر)", category: "dairy_cold", unitType: "حبة", priceYER: 1800, stock: 25, salesCount: 340, isPopular: true, imageUrl: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&q=80&w=400", expiryDate: "2026-11-15" },
  { id: 11, name: "أجبان كيري مربع (8 قطع)", category: "dairy_cold", unitType: "باكيت", priceYER: 1400, stock: 30, salesCount: 220, imageUrl: "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&q=80&w=400", expiryDate: "2026-12-20" },
  { id: 12, name: "دجاج الصفاء مجمد (خيرات عدن 900جم)", category: "dairy_cold", unitType: "حبة", priceYER: 4200, stock: 18, salesCount: 160, imageUrl: "https://images.unsplash.com/photo-1587593810167-a84920ea0781?auto=format&fit=crop&q=80&w=400", expiryDate: "2027-01-10" },

  // المشروبات
  { id: 13, name: "عصير الربيع مشكل (250 مل)", category: "drinks", unitType: "حبة", priceYER: 400, stock: 120, salesCount: 450, imageUrl: "https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&q=80&w=400", expiryDate: "2026-12-30" },
  { id: 14, name: "مشروب الطاقة كود رد (Code Red)", category: "drinks", unitType: "علبة", priceYER: 1200, stock: 45, salesCount: 290, isPopular: true, imageUrl: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&q=80&w=400", expiryDate: "2027-03-01" },
  { id: 15, name: "قارورة ماء معدني نقية (صغيرة)", category: "drinks", unitType: "حبة", priceYER: 250, stock: 200, salesCount: 890, imageUrl: "https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&q=80&w=400", expiryDate: "2027-10-01" },

  // الحلويات والمقرمشات
  { id: 16, name: "حبه كيك مغلف طازج", category: "snacks", unitType: "حبة", priceYER: 200, stock: 80, salesCount: 600, isPopular: true, imageUrl: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=400", expiryDate: "2026-11-30" },
  { id: 17, name: "بسكويت أبو ولد الأصلي", category: "snacks", unitType: "باكيت", priceYER: 300, stock: 110, salesCount: 510, imageUrl: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&q=80&w=400", expiryDate: "2027-01-01" },

  // المنظفات والعناية
  { id: 18, name: "مناديل لورفا فاخرة (شدة 3 حبات)", category: "personal_clean", unitType: "شدة", priceYER: 1500, stock: 25, salesCount: 130, imageUrl: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=400", expiryDate: "2028-01-01" },
  { id: 19, name: "مزيل عرق نيفيا (بخاخ 150 مل)", category: "personal_clean", unitType: "حبة", priceYER: 3500, stock: 5, salesCount: 14, imageUrl: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&q=80&w=400", expiryDate: "2027-09-01" }
];

const LOCAL_COURIERS = [
  { id: 1, name: "مروان العامري (دليفري الحارة)", phone: "+967736520627", zone: "حارة عمار بن ياسر والمدرسة" },
  { id: 2, name: "أحمد الفخري", phone: "+967771122334", zone: "مربع شبكة الرحال وحارة القرية" }
];

const APPROVED_CREDIT_CLIENTS = [
  { email: "marwan@alhalima.com", name: "البيت الكريمة (حارة عمار بن ياسر)", approved: true },
  { email: "neighbor@alhalima.com", name: "منزل الأستاذ فخر الدين", approved: true },
  { email: "newclient@alhalima.com", name: "بيت عادل (حارة القرية)", approved: false }
];

export default function App() {
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [cart, setCart] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeBottomNav, setActiveBottomNav] = useState("home");

  // المستخدم وتسجيل الدخول
  const [user, setUser] = useState(null);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // حالات الدفع والتوصيل
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("haseb");
  const [selectedLandmark, setSelectedLandmark] = useState("حارة عمار بن ياسر (طريق مدرسة الوحدة)");
  const [customAddress, setCustomAddress] = useState("");
  const [clientNotes, setClientNotes] = useState("");
  const [completedOrder, setCompletedOrder] = useState(null);

  // لوحة تحكم الأدمن
  const [activeTab, setActiveTab] = useState("store");
  const [approvedClients, setApprovedClients] = useState(APPROVED_CREDIT_CLIENTS);
  const [newProd, setNewProd] = useState({
    name: "",
    category: "staples",
    unitType: "حبة",
    priceYER: "",
    stock: "",
    expiryDate: "",
    imageUrl: ""
  });
  const [editingProductId, setEditingProductId] = useState(null);

  // الإجمالي بالحساب اليمني
  const totalYER = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.priceYER * item.quantity, 0);
  }, [cart]);

  // تسجيل الدخول
  const handleLogin = (e) => {
    e.preventDefault();
    setLoginError("");

    if (loginEmail === "admin" || loginEmail === "admin@alhalima.com") {
      if (loginPassword === "admin" || loginPassword === "123456") {
        setUser({ email: "admin@alhalima.com", role: "admin", name: "مدير البقالة (محمد عادل)" });
        setLoginModalOpen(false);
        setActiveTab("admin");
        return;
      } else {
        setLoginError("كلمة المرور غير صحيحة للأدمن!");
        return;
      }
    }

    const creditUser = approvedClients.find((u) => u.email.toLowerCase() === loginEmail.toLowerCase());
    if (creditUser) {
      if (loginPassword === "123456") {
        setUser({ email: creditUser.email, role: creditUser.approved ? "credit" : "guest", name: creditUser.name });
        setLoginModalOpen(false);
        return;
      } else {
        setLoginError("كلمة المرور خاطئة للعميل!");
        return;
      }
    }

    setUser({ email: loginEmail, role: "guest", name: loginEmail.split("@")[0] || "زبون البقالة" });
    setLoginModalOpen(false);
  };

  // إضافة للتجزئة بالسلة
  const addToCart = (product) => {
    if (product.stock <= 0) return;

    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          alert(`الكمية المتاحة بالبقالة هي ${product.stock} فقط`);
          return prev;
        }
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateCartQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  // تصفية المنتجات
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCategory = selectedCategory === "all" || p.category === selectedCategory;
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  // إحصائيات للأدمن
  const topSellers = useMemo(() => [...products].sort((a, b) => b.salesCount - a.salesCount).slice(0, 5), [products]);
  const staleProducts = useMemo(() => [...products].filter((p) => p.salesCount < 20 || p.stock < 10), [products]);

  // إتمام الطلب وتوليد بطاقة المندوب
  const handleCheckout = () => {
    if (cart.length === 0) return;
    const courier = LOCAL_COURIERS[Math.floor(Math.random() * LOCAL_COURIERS.length)];

    const orderData = {
      orderId: "HALIMA-" + Math.floor(1000 + Math.random() * 9000),
      items: [...cart],
      totalYER,
      paymentMethod,
      selectedLandmark,
      customAddress,
      courier,
      clientName: user ? user.name : "زبون البقالة",
      clientNotes
    };

    setProducts((prev) =>
      prev.map((prod) => {
        const itemInCart = cart.find((c) => c.id === prod.id);
        if (itemInCart) {
          return {
            ...prod,
            stock: Math.max(0, prod.stock - itemInCart.quantity),
            salesCount: prod.salesCount + itemInCart.quantity
          };
        }
        return prod;
      })
    );

    setCompletedOrder(orderData);
    setCart([]);
    setIsCartOpen(false);
  };

  // إرسال للواتساب لمحمد عادل (+967736520627)
  const sendWhatsAppOrder = () => {
    if (!completedOrder) return;
    const payTitle =
      completedOrder.paymentMethod === "haseb"
        ? "سداد عبر خدمة حاسب / بنك الكريمي 💳"
        : completedOrder.paymentMethod === "credit"
        ? "طلب بالأجل (دفتر البقالة) 📝"
        : "سداد نقد / عند الاستلام 💵";

    let text = `🍏 *طلب مقاضي جديد - بقالة الحالمة للتجزئة*\n`;
    text += `----------------------------------------\n`;
    text += `📌 *رقم الفاتورة:* ${completedOrder.orderId}\n`;
    text += `👤 *الزبون:* ${completedOrder.clientName}\n`;
    text += `📍 *الموقع:* ${completedOrder.selectedLandmark} ${completedOrder.customAddress ? `(${completedOrder.customAddress})` : ""}\n`;
    text += `💳 *طريقة الدفع:* ${payTitle}\n\n`;
    text += `🛍️ *الأغراض والمقاضي المطلوبة:*\n`;

    completedOrder.items.forEach((item, idx) => {
      text += `${idx + 1}. ${item.name} (${item.unitType}) × ${item.quantity} = ${(item.priceYER * item.quantity).toLocaleString()} YER\n`;
    });

    text += `\n----------------------------------------\n`;
    text += `💰 *الإجمالي النهائي:* ${completedOrder.totalYER.toLocaleString()} ريال يمني\n`;
    text += `🛵 *مندوب توصيل الحارة:* ${completedOrder.courier.name} (${completedOrder.courier.phone})\n`;
    if (completedOrder.clientNotes) text += `📝 *ملاحظة:* ${completedOrder.clientNotes}\n`;
    text += `----------------------------------------\n`;
    text += `يرجى التجهيز والتوصيل فوراً عبر مبيعات البقالة.`;

    const encoded = encodeURIComponent(text);
    window.open(`https://wa.me/967736520627?text=${encoded}`, "_blank");
  };

  const handleSaveProduct = (e) => {
    e.preventDefault();
    if (!newProd.name || !newProd.priceYER) return;

    if (editingProductId) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editingProductId
            ? {
                ...p,
                name: newProd.name,
                category: newProd.category,
                unitType: newProd.unitType,
                priceYER: Number(newProd.priceYER),
                stock: Number(newProd.stock),
                expiryDate: newProd.expiryDate || "2027-01-01",
                imageUrl: newProd.imageUrl || "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400"
              }
            : p
        )
      );
      setEditingProductId(null);
    } else {
      setProducts([
        {
          id: Date.now(),
          name: newProd.name,
          category: newProd.category,
          unitType: newProd.unitType,
          priceYER: Number(newProd.priceYER),
          stock: Number(newProd.stock) || 10,
          salesCount: 0,
          expiryDate: newProd.expiryDate || "2027-01-01",
          imageUrl: newProd.imageUrl || "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400"
        },
        ...products
      ]);
    }

    setNewProd({ name: "", category: "staples", unitType: "حبة", priceYER: "", stock: "", expiryDate: "", imageUrl: "" });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#15803D] font-sans dir-rtl pb-20 md:pb-6" dir="rtl">
      {/* HEADER */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md shadow-sm border-b border-[#15803D]/10">
        <div className="max-w-md mx-auto md:max-w-6xl px-4 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setActiveTab("store")}>
            <div className="w-11 h-11 rounded-2xl bg-white flex items-center justify-center shadow-md border border-[#15803D]/20 overflow-hidden">
              <img src={logoAsset.url} alt="شعار بقالة الحالمة" className="w-full h-full object-cover" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-base md:text-lg font-black text-[#15803D]">بقالة الحالمة</h1>
                <span className="bg-[#F97316] text-white text-[9px] font-extrabold px-1.5 py-0.2 rounded-full">
                  تجزئة الحارة
                </span>
              </div>
              <p className="text-[10px] text-gray-500 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-[#F97316]" />
                حارة عمار بن ياسر - طريق مدرسة الوحدة
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user ? (
              <div className="flex items-center gap-1 bg-[#15803D]/10 text-[#15803D] text-xs px-2.5 py-1 rounded-full font-bold">
                <UserCheck className="w-3.5 h-3.5" />
                <span className="max-w-[70px] truncate">{user.name}</span>
                <button onClick={() => setUser(null)} className="text-red-500 mr-1">
                  <LogOut className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setLoginModalOpen(true)}
                className="text-xs font-bold text-[#15803D] hover:bg-[#15803D]/10 px-2.5 py-1.5 rounded-xl transition"
              >
                دخول / أدمن
              </button>
            )}

            {user && user.role === "admin" && (
              <button
                onClick={() => setActiveTab(activeTab === "store" ? "admin" : "store")}
                className="bg-[#0F2137] text-white text-xs font-bold px-2.5 py-1.5 rounded-xl"
              >
                {activeTab === "store" ? "لوحة التحكم" : "المتجر"}
              </button>
            )}

            <button
              onClick={() => setIsCartOpen(true)}
              className="relative bg-[#15803D] text-white p-2 rounded-xl shadow-md hover:bg-emerald-800 transition"
            >
              <ShoppingCart className="w-5 h-5" />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#F97316] text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center animate-bounce">
                  {cart.reduce((a, c) => a + c.quantity, 0)}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="bg-[#15803D]/5 border-t border-b border-[#15803D]/10 py-1.5 px-4 text-xs">
          <div className="max-w-md mx-auto md:max-w-6xl flex items-center justify-between text-gray-700">
            <span className="flex items-center gap-1 text-[11px] font-semibold">
              <Truck className="w-3.5 h-3.5 text-[#F97316]" />
              توصيل مجاني ومباشر لمربع الحارة والمناطق المجاورة
            </span>
            <span className="text-[#15803D] font-bold text-[10px]">📞 محمد عادل: 736520627</span>
          </div>
        </div>
      </header>

      {/* BODY CONTENT */}
      <main className="max-w-md mx-auto md:max-w-6xl px-3 pt-3">
        {activeTab === "store" ? (
          <>
            {/* HERO SLIDER */}
            <div className="relative rounded-2xl bg-gradient-to-r from-[#15803D] via-emerald-700 to-[#15803D] text-white p-4 mb-4 shadow-md overflow-hidden">
              <div className="absolute right-0 top-0 w-32 h-32 bg-[#F97316]/20 rounded-full blur-2xl"></div>
              <div className="relative z-10 flex items-center justify-between gap-2">
                <div className="space-y-1 max-w-[70%]">
                  <span className="bg-[#F97316] text-white text-[9px] font-black px-2 py-0.5 rounded-full inline-block">
                    مقاضي البيت الطازجة 🍏
                  </span>
                  <h2 className="text-base md:text-xl font-black">أسعار ما تلاقيها إلا بحارتنا!</h2>
                  <p className="text-[11px] text-emerald-100 leading-tight">
                    اطلب بالحبة، الكيلو، أو بالمبلغ (روتي وطاحونية) وتوصلك فوراً للمنزل.
                  </p>
                </div>
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center p-1 border border-white/20 overflow-hidden shadow-lg">
                  <img src={logoAsset.url} alt="شعار بقالة الحالمة" className="w-full h-full object-cover rounded-xl" />
                </div>
              </div>
            </div>

            {/* SEARCH BAR */}
            <div className="relative mb-4">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث عن أغراضك (روتي، حفاضات، حليب، كيك، بيبي لايف...)"
                className="w-full pr-9 pl-4 py-2.5 bg-white rounded-2xl border border-gray-200 text-xs text-gray-800 focus:border-[#15803D] focus:ring-2 focus:ring-[#15803D]/20 outline-none shadow-sm transition"
              />
            </div>

            {/* CATEGORIES SCROLL */}
            <div className="mb-5 overflow-x-auto scrollbar-none pb-1">
              <div className="flex items-center gap-3 min-w-max">
                <button
                  onClick={() => setSelectedCategory("all")}
                  className={`flex flex-col items-center gap-1 p-2 rounded-2xl text-xs font-bold transition-all w-20 ${
                    selectedCategory === "all"
                      ? "bg-[#15803D] text-white shadow-md scale-105"
                      : "bg-white text-gray-700 border border-gray-100 hover:bg-gray-50"
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-lg">
                    🏬
                  </div>
                  <span className="text-[11px] truncate w-full text-center">الكل</span>
                </button>

                {INITIAL_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`flex flex-col items-center gap-1 p-2 rounded-2xl text-xs font-bold transition-all w-24 ${
                      selectedCategory === cat.id
                        ? "bg-[#15803D] text-white shadow-md scale-105"
                        : "bg-white text-gray-700 border border-gray-100 hover:bg-gray-50"
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-[#F97316]/10 flex items-center justify-center text-lg">
                      {cat.icon}
                    </div>
                    <span className="text-[10px] truncate w-full text-center">{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* PRODUCTS LIST */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {filteredProducts.map((product) => {
                const isOutOfStock = product.stock <= 0;
                const inCart = cart.find((c) => c.id === product.id);

                return (
                  <div
                    key={product.id}
                    className="bg-white rounded-2xl p-3 border border-gray-100 shadow-sm hover:shadow-md transition flex flex-col justify-between relative group"
                  >
                    <div className="absolute top-2 right-2 z-10 flex flex-col gap-1">
                      {isOutOfStock ? (
                        <span className="bg-red-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full">
                          نفدت الكمية
                        </span>
                      ) : product.isOffer ? (
                        <span className="bg-[#F97316] text-white text-[8px] font-black px-1.5 py-0.5 rounded-full">
                          عرض خاص 🎁
                        </span>
                      ) : null}
                    </div>

                    <div>
                      <div className="relative h-28 bg-gray-50 rounded-xl overflow-hidden mb-2">
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                      </div>

                      <h3 className="font-bold text-xs text-gray-800 leading-tight line-clamp-2 min-h-[32px]">
                        {product.name}
                      </h3>
                      <p className="text-[10px] text-gray-400 mt-0.5 font-semibold">
                        الوحدة: {product.unitType}
                      </p>
                    </div>

                    <div className="mt-2 pt-2 border-t border-gray-50 flex items-center justify-between">
                      <div>
                        <span className="text-xs font-black text-[#15803D]">
                          {product.priceYER.toLocaleString()}
                        </span>
                        <span className="text-[9px] text-gray-400 mr-0.5">ريال</span>
                      </div>

                      {inCart ? (
                        <div className="flex items-center gap-1 bg-[#15803D]/10 p-1 rounded-xl">
                          <button
                            onClick={() => updateCartQty(product.id, -1)}
                            className="w-5 h-5 bg-white text-[#15803D] rounded-lg font-bold text-xs flex items-center justify-center shadow-xs"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-bold px-1 text-[#15803D]">{inCart.quantity}</span>
                          <button
                            onClick={() => updateCartQty(product.id, 1)}
                            className="w-5 h-5 bg-[#15803D] text-white rounded-lg font-bold text-xs flex items-center justify-center shadow-xs"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => addToCart(product)}
                          disabled={isOutOfStock}
                          className={`w-7 h-7 rounded-xl flex items-center justify-center transition ${
                            isOutOfStock
                              ? "bg-gray-100 text-gray-300 cursor-not-allowed"
                              : "bg-[#15803D] text-white hover:bg-emerald-800 active:scale-95 shadow-xs"
                          }`}
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          /* ADMIN DASHBOARD */
          <div className="space-y-6">
            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-sm text-gray-800">لوحة تحكم بقالة الحالمة</h3>
                <p className="text-xs text-gray-500">مراقبة المخزون، المبيعات والعملاء بالأجل</p>
              </div>
              <span className="bg-[#15803D] text-white text-xs font-bold px-2.5 py-1 rounded-xl">
                المدير: محمد عادل
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-100">
                <span className="text-xs text-emerald-800 font-bold block">الأصناف الأكثر طلباً</span>
                <span className="text-lg font-black text-[#15803D]">{topSellers.length} منتجات</span>
              </div>
              <div className="bg-amber-50 p-3 rounded-2xl border border-amber-100">
                <span className="text-xs text-amber-800 font-bold block">أصناف راكدة / مخزون منخفض</span>
                <span className="text-lg font-black text-amber-700">{staleProducts.length} أصناف</span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-gray-200 space-y-3">
              <h4 className="font-bold text-xs text-gray-800 border-b pb-2">
                {editingProductId ? "تعديل صنف" : "إضافة صنف جديد للبقالة"}
              </h4>
              <form onSubmit={handleSaveProduct} className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <input
                  type="text"
                  required
                  placeholder="اسم الصنف (مثال: كيلو طماط / حبه كيك / 500 روتي)"
                  value={newProd.name}
                  onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                  className="p-2 border rounded-xl"
                />
                <select
                  value={newProd.category}
                  onChange={(e) => setNewProd({ ...newProd, category: e.target.value })}
                  className="p-2 border rounded-xl bg-white"
                >
                  {INITIAL_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="وحدة البيع (كيلو / حبة / علبة / مبلغ)"
                  value={newProd.unitType}
                  onChange={(e) => setNewProd({ ...newProd, unitType: e.target.value })}
                  className="p-2 border rounded-xl"
                />
                <input
                  type="number"
                  required
                  placeholder="السعر بالريال اليمني (YER)"
                  value={newProd.priceYER}
                  onChange={(e) => setNewProd({ ...newProd, priceYER: e.target.value })}
                  className="p-2 border rounded-xl"
                />
                <input
                  type="number"
                  required
                  placeholder="كمية المخزون بالبقالة"
                  value={newProd.stock}
                  onChange={(e) => setNewProd({ ...newProd, stock: e.target.value })}
                  className="p-2 border rounded-xl"
                />
                <input
                  type="text"
                  placeholder="رابط الصورة"
                  value={newProd.imageUrl}
                  onChange={(e) => setNewProd({ ...newProd, imageUrl: e.target.value })}
                  className="p-2 border rounded-xl"
                />
                <button
                  type="submit"
                  className="md:col-span-2 py-2 bg-[#15803D] text-white font-bold rounded-xl hover:bg-emerald-800"
                >
                  {editingProductId ? "تحديث الصنف" : "إضافة الصنف للمخزون"}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* BOTTOM NAVIGATION */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200 py-1.5 px-6 md:hidden">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <button
            onClick={() => {
              setActiveBottomNav("home");
              setActiveTab("store");
            }}
            className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
              activeBottomNav === "home" ? "text-[#15803D]" : "text-gray-400"
            }`}
          >
            <Home className="w-5 h-5" />
            <span>الرئيسية</span>
          </button>

          <button
            onClick={() => setIsCartOpen(true)}
            className="relative flex flex-col items-center gap-0.5 text-[10px] font-bold text-gray-400"
          >
            <ShoppingCart className="w-5 h-5 text-[#15803D]" />
            <span>السلة</span>
            {cart.length > 0 && (
              <span className="absolute -top-1 right-2 bg-[#F97316] text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {cart.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setLoginModalOpen(true)}
            className="flex flex-col items-center gap-0.5 text-[10px] font-bold text-gray-400"
          >
            <User className="w-5 h-5" />
            <span>حسابي</span>
          </button>
        </div>
      </div>

      {/* MODAL CART */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-md bg-white h-full flex flex-col justify-between shadow-2xl animate-in slide-in-from-left duration-200">
            <div className="bg-[#15803D] text-white p-4 flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <ShoppingCart className="w-4 h-4" />
                مقاضي السلة (بقالة الحالمة)
              </h3>
              <button onClick={() => setIsCartOpen(false)} className="text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto flex-1 space-y-3 text-xs">
              {cart.length === 0 ? (
                <div className="text-center py-12 text-gray-400">السلة فارغة حالياً</div>
              ) : (
                <>
                  {cart.map((item) => (
                    <div key={item.id} className="bg-gray-50 p-2.5 rounded-xl flex items-center justify-between border">
                      <div>
                        <h4 className="font-bold text-gray-800">{item.name}</h4>
                        <span className="text-[10px] text-gray-500">
                          {item.quantity} × {item.priceYER.toLocaleString()} YER
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 bg-white px-2 py-1 rounded-lg border">
                        <button onClick={() => updateCartQty(item.id, -1)} className="font-bold">-</button>
                        <span className="font-bold">{item.quantity}</span>
                        <button onClick={() => updateCartQty(item.id, 1)} className="font-bold">+</button>
                      </div>
                    </div>
                  ))}

                  <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100 space-y-2">
                    <h4 className="font-bold text-gray-800">موقع التسليم بالحارة:</h4>
                    <select
                      value={selectedLandmark}
                      onChange={(e) => setSelectedLandmark(e.target.value)}
                      className="w-full p-2 rounded-lg border bg-white text-xs font-bold"
                    >
                      <option value="حارة عمار بن ياسر (طريق مدرسة الوحدة)">حارة عمار بن ياسر (مدرسة الوحدة)</option>
                      <option value="مربع شبكة الرحال">مربع شبكة الرحال</option>
                      <option value="حارة مروان العامري">حارة مروان العامري</option>
                      <option value="حارة العاقل فخر الدين">حارة العاقل فخر الدين</option>
                      <option value="حارة القرية">حارة القرية</option>
                      <option value="حارة السلام">حارة السلام</option>
                    </select>

                    <h4 className="font-bold text-gray-800 pt-1">طريقة السداد:</h4>
                    <div className="space-y-1">
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="pay"
                          checked={paymentMethod === "haseb"}
                          onChange={() => setPaymentMethod("haseb")}
                        />
                        <span>خدمة حاسب / بنك الكريمي 💳</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="pay"
                          checked={paymentMethod === "cash"}
                          onChange={() => setPaymentMethod("cash")}
                        />
                        <span>دفع نقدي عند التوصيل 💵</span>
                      </label>
                      {user && user.role === "credit" && (
                        <label className="flex items-center gap-2 text-[#15803D] font-bold">
                          <input
                            type="radio"
                            name="pay"
                            checked={paymentMethod === "credit"}
                            onChange={() => setPaymentMethod("credit")}
                          />
                          <span>تسجيل بالدفتر (طلب بالأجل) 📝</span>
                        </label>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-4 bg-gray-50 border-t space-y-2">
                <div className="flex justify-between font-bold text-sm">
                  <span>الإجمالي:</span>
                  <span className="text-[#15803D] font-black">{totalYER.toLocaleString()} YER</span>
                </div>
                <button
                  onClick={handleCheckout}
                  className="w-full py-3 bg-[#15803D] text-white font-black rounded-xl shadow-md text-xs"
                >
                  تأكيد المقاضي وتوليد بطاقة الدليفري
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL SUCCESS & COURIER CARD */}
      {completedOrder && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl border border-emerald-100 text-xs">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 bg-emerald-100 text-[#15803D] rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h3 className="font-black text-base text-gray-800">تم تجهيز مقاضيك بنجاح!</h3>
              <p className="text-gray-500">الفاتورة: {completedOrder.orderId}</p>
            </div>

            <div className="bg-[#15803D]/10 p-3 rounded-2xl border border-[#15803D]/20 space-y-1">
              <div className="flex justify-between font-bold text-[#15803D]">
                <span>دليفري الحارة المخصص:</span>
                <span>{completedOrder.courier.name}</span>
              </div>
              <p className="text-[10px] text-gray-600">الهاتف: {completedOrder.courier.phone}</p>
            </div>

            <div className="bg-gray-50 p-3 rounded-xl justify-between flex font-bold">
              <span>المبلغ الإجمالي:</span>
              <span className="text-[#15803D]">{completedOrder.totalYER.toLocaleString()} YER</span>
            </div>

            <button
              onClick={sendWhatsAppOrder}
              className="w-full py-3 bg-[#15803D] text-white font-black rounded-xl shadow-md flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-4 h-4" />
              إرسال المقاضي للواتساب (+967736520627)
            </button>
            <button
              onClick={() => setCompletedOrder(null)}
              className="w-full py-1.5 bg-gray-100 text-gray-500 rounded-xl"
            >
              إغلاق
            </button>
          </div>
        </div>
      )}

      {/* MODAL LOGIN */}
      {loginModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xs w-full p-5 space-y-3 shadow-2xl text-xs relative">
            <button onClick={() => setLoginModalOpen(false)} className="absolute top-3 left-3 text-gray-400">
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-extrabold text-sm text-[#15803D] text-center">دخول بقالة الحالمة / الأدمن</h3>

            {loginError && <p className="text-red-500 font-bold text-center">{loginError}</p>}

            <form onSubmit={handleLogin} className="space-y-3">
              <input
                type="text"
                required
                placeholder="البريد أو admin"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full p-2.5 border rounded-xl"
              />
              <input
                type="password"
                required
                placeholder="كلمة المرور"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full p-2.5 border rounded-xl"
              />
              <button type="submit" className="w-full py-2.5 bg-[#15803D] text-white font-bold rounded-xl">
                دخول
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
