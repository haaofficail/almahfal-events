import { useState, useMemo } from "react";
import { useParams, useLocation, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  ArrowLeft, Flower2, ShoppingBag, Heart, Star, Clock,
  Truck, Gift, CreditCard, Plus, Minus, X, Check,
  ChevronDown, Loader2, MapPin, Phone, AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const toArabicNumber = (num: number): string => {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toString().replace(/\d/g, (d) => arabicDigits[parseInt(d)]);
};

const SIZES = [
  { id: "small", label: "صغير", icon: "🌸" },
  { id: "medium", label: "متوسط", icon: "💐" },
  { id: "large", label: "كبير", icon: "🌺" },
];

const MOODS = [
  { id: "romantic", label: "رومانسي", color: "#E91E63" },
  { id: "elegant", label: "أنيق", color: "var(--color-border-muted)" },
  { id: "cheerful", label: "مبهج", color: "#FF9800" },
  { id: "calm", label: "هادئ", color: "var(--color-primary)" },
  { id: "luxurious", label: "فاخر", color: "var(--color-primary-hover)" },
];

type CartItem = {
  type: "bouquet" | "custom" | "daily_offer";
  id?: number;
  name: string;
  price: number;
  quantity: number;
  size?: string;
  mood?: string;
  vase?: boolean;
  gifts: number[];
  giftCard?: number;
  giftCardText?: string;
};

export default function FlowerShopPage() {
  const { id } = useParams();
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const facilityId = parseInt(id || "0");

  const [activeTab, setActiveTab] = useState<"bouquets" | "custom" | "daily">("bouquets");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [showCustomBuilder, setShowCustomBuilder] = useState(false);

  // Custom bouquet state
  const [customSize, setCustomSize] = useState("medium");
  const [customMood, setCustomMood] = useState("elegant");
  const [customFlowerPref, setCustomFlowerPref] = useState("");
  const [selectedVase, setSelectedVase] = useState(false);
  const [selectedGifts, setSelectedGifts] = useState<number[]>([]);
  const [giftCardText, setGiftCardText] = useState("");
  const [selectedGiftCard, setSelectedGiftCard] = useState<number | null>(null);

  // Delivery state
  const [deliveryZone, setDeliveryZone] = useState("");
  const [showDeliverySelect, setShowDeliverySelect] = useState(false);

  // Fetch data
  const { data: facility } = trpc.facilities.getById.useQuery(
    { facilityId },
    { enabled: !!facilityId }
  );

  const { data: bouquets, isLoading: loadingBouquets } = trpc.flowers.bouquets.published.useQuery(
    { facilityId },
    { enabled: !!facilityId }
  );

  const { data: gifts } = trpc.flowers.giftAddons.available.useQuery(
    { facilityId },
    { enabled: !!facilityId }
  );

  const { data: vases } = trpc.flowers.vases.available.useQuery(
    { facilityId },
    { enabled: !!facilityId }
  );

  const { data: giftCards } = trpc.flowers.giftCards.list.useQuery(
    { facilityId },
    { enabled: !!facilityId }
  );

  const { data: deliveryZones } = trpc.flowers.delivery.active.useQuery(
    { facilityId },
    { enabled: !!facilityId }
  );

  const { data: rules } = trpc.flowers.rules.get.useQuery(
    { facilityId },
    { enabled: !!facilityId }
  );

  const { data: dailyOfferItems } = trpc.flowers.bouquets.dailyOffers.useQuery(
    { facilityId },
    { enabled: !!facilityId }
  );

  const isRushMode = !!rules?.rushModeEnabled;

  const addBouquetToCart = (bouquet: any) => {
    const existing = cart.find(c => c.type === "bouquet" && c.id === bouquet.id);
    if (existing) {
      setCart(cart.map(c => c.type === "bouquet" && c.id === bouquet.id ? { ...c, quantity: c.quantity + 1 } : c));
    } else {
      setCart([...cart, {
        type: "bouquet", id: bouquet.id, name: bouquet.name,
        price: bouquet.price || 0, quantity: 1, gifts: [], vase: false,
      }]);
    }
    toast.success(`تمت إضافة "${bouquet.name}" للسلة`);
  };

  const addCustomToCart = () => {
    const basePrice = customSize === "small" ? 80 : customSize === "medium" ? 150 : 250;
    const vasePrice = selectedVase ? 30 : 0;
    const giftsPrice = selectedGifts.reduce((sum, gId) => {
      const g = gifts?.find((gi: any) => gi.id === gId);
      return sum + (Number(g?.price) || 0);
    }, 0);
    const giftCardPrice = selectedGiftCard ? (Number((giftCards?.find((gc: any) => gc.id === selectedGiftCard) as any)?.price) || 0) : 0;

    setCart([...cart, {
      type: "custom",
      name: `باقة مخصصة (${SIZES.find(s => s.id === customSize)?.label} - ${MOODS.find(m => m.id === customMood)?.label})`,
      price: basePrice + vasePrice + giftsPrice + giftCardPrice,
      quantity: 1,
      size: customSize,
      mood: customMood,
      vase: selectedVase,
      gifts: selectedGifts,
      giftCard: selectedGiftCard || undefined,
      giftCardText: giftCardText || undefined,
    }]);
    setShowCustomBuilder(false);
    toast.success("تمت إضافة الباقة المخصصة للسلة");
  };

  const removeFromCart = (index: number) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  const updateQuantity = (index: number, delta: number) => {
    setCart(cart.map((item, i) => {
      if (i !== index) return item;
      const newQty = item.quantity + delta;
      return newQty > 0 ? { ...item, quantity: newQty } : item;
    }));
  };

  const cartTotal = useMemo(() => {
    const itemsTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const zone = deliveryZones?.find((z: any) => z.id === parseInt(deliveryZone));
    const deliveryPrice = zone?.price || 0;
    // @ts-expect-error auto-fix
    return itemsTotal + deliveryPrice;
  }, [cart, deliveryZone, deliveryZones]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (!facilityId) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-foreground mb-2">المحل غير موجود</h2>
          <Link href="/souq"><Button>العودة للسوق</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/80" dir="rtl">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100">
        <div className="px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => window.history.back() as any} className="p-2 hover:bg-gray-100 rounded-xl">
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-foreground">{facility?.name || "محل ورد"}</h1>
              {facility?.city && <p className="text-xs text-gray-500 flex items-center gap-1"><MapPin className="w-3 h-3" />{facility.city}</p>}
            </div>
          </div>
          <button onClick={() => setShowCart(true)} className="relative p-2 hover:bg-gray-100 rounded-xl">
            <ShoppingBag className="w-6 h-6 text-pink-600" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-pink-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                {toArabicNumber(cartCount)}
              </span>
            )}
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 pb-2 flex gap-2">
          {[
            { id: "bouquets" as const, label: "الباقات", icon: Flower2 },
            ...(!isRushMode ? [{ id: "custom" as const, label: "مخصصة", icon: Star }] : []),
            ...(rules?.dailyOfferEnabled ? [{ id: "daily" as const, label: "عرض اليوم", icon: Gift }] : []),
          ].map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeTab === tab.id ? 'bg-pink-500 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <main className="px-5 py-4 pb-24">
        {/* Rush Mode Banner */}
        {isRushMode && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-red-500 shrink-0" />
            <p className="text-sm text-red-700 font-medium">وضع الزحمة مفعّل — الخيارات محدودة لتسريع الطلبات</p>
          </div>
        )}

        {/* Bouquets Tab */}
        {activeTab === "bouquets" && (
          <div className="space-y-4">
            {loadingBouquets ? (
              <div className="flex items-center justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-pink-400" /></div>
            ) : !bouquets || bouquets.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
                <Flower2 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <h3 className="font-bold text-foreground mb-1">لا توجد باقات متاحة حالياً</h3>
                <p className="text-sm text-gray-500">يرجى المحاولة لاحقاً</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {bouquets.filter((b: any) => !isRushMode || b.suitableForRush).map((bouquet: any) => (
                  <div key={bouquet.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden group">
                    <div className="h-32 bg-gradient-to-br from-pink-100 to-rose-50 flex items-center justify-center">
                      <Flower2 className="w-12 h-12 text-pink-300 group-hover:scale-110 transition-transform" />
                    </div>
                    <div className="p-3">
                      <h4 className="font-bold text-foreground text-sm mb-1">{bouquet.name}</h4>
                      <p className="text-xs text-gray-500 line-clamp-2 mb-2">{bouquet.description || `${bouquet.size || "متوسط"} - ${bouquet.mood || "أنيق"}`}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-pink-600 font-bold text-sm">{toArabicNumber(bouquet.price || 0)} ر.س</span>
                        <button onClick={() => addBouquetToCart(bouquet)}
                          className="w-8 h-8 bg-pink-500 text-white rounded-full flex items-center justify-center hover:bg-pink-600 transition-colors">
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Custom Tab */}
        {activeTab === "custom" && !isRushMode && (
          <div className="space-y-4">
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-5 border border-purple-200">
              <h3 className="text-lg font-bold text-foreground mb-2">صمّم باقتك</h3>
              <p className="text-sm text-gray-600 mb-4">اختر الحجم والطابع وسنبني لك باقة مميزة</p>

              {/* Size */}
              <div className="mb-4">
                <label className="text-sm font-bold text-gray-700 mb-2 block">الحجم</label>
                <div className="flex gap-2">
                  {SIZES.map((s) => (
                    <button key={s.id} onClick={() => setCustomSize(s.id)}
                      className={`flex-1 py-3 rounded-xl text-center transition-all ${customSize === s.id ? 'bg-purple-500 text-white shadow-md' : 'bg-white text-gray-600 border border-gray-200'}`}>
                      <span className="text-lg block mb-1">{s.icon}</span>
                      <span className="text-xs font-medium">{s.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Mood */}
              <div className="mb-4">
                <label className="text-sm font-bold text-gray-700 mb-2 block">الطابع</label>
                <div className="flex flex-wrap gap-2">
                  {MOODS.map((m) => (
                    <button key={m.id} onClick={() => setCustomMood(m.id)}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${customMood === m.id ? 'text-white shadow-md' : 'bg-white text-gray-600 border border-gray-200'}`}
                      style={customMood === m.id ? { backgroundColor: m.color } : {}}>
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Flower preference */}
              <div className="mb-4">
                <label className="text-sm font-bold text-gray-700 mb-1 block">نوع مفضّل (اختياري)</label>
                <Input placeholder="مثال: ورد جوري أحمر" value={customFlowerPref} onChange={(e) => setCustomFlowerPref(e.target.value)} className="rounded-xl bg-white" />
              </div>

              {/* Vase */}
              {vases && vases.length > 0 && (
                <div className="mb-4">
                  <label className="text-sm font-bold text-gray-700 mb-2 block">فازة</label>
                  <button onClick={() => setSelectedVase(!selectedVase)}
                    className={`w-full py-3 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2 ${selectedVase ? 'bg-green-500 text-white' : 'bg-white text-gray-600 border border-gray-200'}`}>
                    {selectedVase ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    {selectedVase ? "فازة مضافة (+٣٠ ر.س)" : "إضافة فازة (+٣٠ ر.س)"}
                  </button>
                </div>
              )}

              {/* Gifts */}
              {gifts && gifts.length > 0 && !isRushMode && (
                <div className="mb-4">
                  <label className="text-sm font-bold text-gray-700 mb-2 block">هدايا إضافية</label>
                  <div className="flex flex-wrap gap-2">
                    {gifts.map((g: any) => {
                      const isSelected = selectedGifts.includes(g.id);
                      return (
                        <button key={g.id} onClick={() => setSelectedGifts(isSelected ? selectedGifts.filter(id => id !== g.id) : [...selectedGifts, g.id])}
                          className={`px-3 py-2 rounded-xl text-xs font-medium transition-all ${isSelected ? 'bg-pink-500 text-white' : 'bg-white text-gray-600 border border-gray-200'}`}>
                          {g.name} {g.price > 0 ? `(+${toArabicNumber(g.price)} ر.س)` : "(مجاني)"}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Gift Card */}
              {giftCards && giftCards.length > 0 && (
                <div className="mb-4">
                  <label className="text-sm font-bold text-gray-700 mb-2 block">كرت إهداء</label>
                  <div className="flex gap-2 mb-2">
                    {giftCards.map((gc: any) => (
                      <button key={gc.id} onClick={() => setSelectedGiftCard(selectedGiftCard === gc.id ? null : gc.id)}
                        className={`flex-1 py-2 rounded-xl text-xs font-medium transition-all ${selectedGiftCard === gc.id ? 'bg-pink-500 text-white' : 'bg-white text-gray-600 border border-gray-200'}`}>
                        {gc.name} {gc.price > 0 ? `(+${toArabicNumber(gc.price)})` : "(مجاني)"}
                      </button>
                    ))}
                  </div>
                  {selectedGiftCard && (
                    <Input placeholder="نص الإهداء..." value={giftCardText} onChange={(e) => setGiftCardText(e.target.value)} className="rounded-xl bg-white" />
                  )}
                </div>
              )}

              <Button className="w-full h-12 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-base font-bold" onClick={addCustomToCart}>
                <ShoppingBag className="w-5 h-5 ml-2" />
                أضف للسلة — {toArabicNumber(customSize === "small" ? 80 : customSize === "medium" ? 150 : 250)} ر.س+
              </Button>
            </div>
          </div>
        )}

        {/* Daily Offer Tab */}
        {activeTab === "daily" && rules?.dailyOfferEnabled && (
          <div className="space-y-4">
            <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl p-4 border border-yellow-200">
              <div className="flex items-center gap-2 mb-3">
                <Gift className="w-5 h-5 text-yellow-600" />
                <h3 className="font-bold text-foreground">عرض اليوم</h3>
                <Badge className="bg-yellow-100 text-yellow-700 text-xs">كمية محدودة</Badge>
              </div>
              <p className="text-xs text-gray-600 mb-4">تنسيق جاهز من ورد مختار بعناية — بسعر مخفّض</p>

              {!dailyOfferItems || dailyOfferItems.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">لا يوجد عرض اليوم حالياً</p>
              ) : (
                <div className="space-y-3">
                  {dailyOfferItems.map((item: any) => (
                    <div key={item.id} className="bg-white rounded-xl p-4 flex items-center gap-3">
                      <div className="w-16 h-16 rounded-xl bg-yellow-100 flex items-center justify-center shrink-0">
                        <Flower2 className="w-8 h-8 text-yellow-500" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-foreground text-sm">{item.name}</h4>
                        <p className="text-xs text-gray-500">تنسيق اليوم — طازج</p>
                      </div>
                      <button onClick={() => {
                        setCart([...cart, { type: "daily_offer", id: item.id, name: `عرض اليوم: ${item.name}`, price: item.price || 50, quantity: 1, gifts: [] }]);
                        toast.success("تمت الإضافة للسلة");
                      }} className="w-10 h-10 bg-yellow-500 text-white rounded-full flex items-center justify-center hover:bg-yellow-600">
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Floating Cart Button */}
      {cartCount > 0 && !showCart && (
        <div className="fixed bottom-6 left-5 right-5 z-40">
          <button onClick={() => setShowCart(true)}
            className="w-full bg-pink-600 text-white py-4 rounded-2xl shadow-lg flex items-center justify-between px-5 hover:bg-pink-700 transition-colors">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5" />
              <span className="font-bold">عرض السلة ({toArabicNumber(cartCount)})</span>
            </div>
            <span className="font-bold">{toArabicNumber(cartTotal)} ر.س</span>
          </button>
        </div>
      )}

      {/* Cart Sheet */}
      {showCart && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end">
          <div className="bg-white w-full rounded-t-3xl max-h-[90vh] overflow-y-auto animate-slide-up">
            <div className="sticky top-0 bg-white px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-foreground">السلة ({toArabicNumber(cartCount)})</h3>
              <button onClick={() => setShowCart(false)} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="px-5 py-4 space-y-3">
              {cart.length === 0 ? (
                <div className="text-center py-8">
                  <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">السلة فارغة</p>
                </div>
              ) : (
                <>
                  {cart.map((item, index) => (
                    <div key={index} className="bg-gray-50 rounded-xl p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h4 className="font-bold text-foreground text-sm">{item.name}</h4>
                          <p className="text-xs text-gray-500">{toArabicNumber(item.price)} ر.س</p>
                        </div>
                        <button onClick={() => removeFromCart(index)} className="p-1 hover:bg-red-50 rounded-lg">
                          <X className="w-4 h-4 text-red-400" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <button onClick={() => updateQuantity(index, -1)} className="w-7 h-7 bg-white rounded-lg border flex items-center justify-center">
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-sm font-bold w-6 text-center">{toArabicNumber(item.quantity)}</span>
                          <button onClick={() => updateQuantity(index, 1)} className="w-7 h-7 bg-white rounded-lg border flex items-center justify-center">
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="font-bold text-pink-600 text-sm">{toArabicNumber(item.price * item.quantity)} ر.س</span>
                      </div>
                    </div>
                  ))}

                  {/* Delivery Zone */}
                  <div className="bg-gray-50 rounded-xl p-4">
                    <label className="text-sm font-bold text-gray-700 mb-2 block flex items-center gap-2">
                      <Truck className="w-4 h-4 text-gray-500" />
                      منطقة التوصيل
                    </label>
                    <select value={deliveryZone} onChange={(e) => setDeliveryZone(e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm">
                      <option value="">اختر المنطقة</option>
                      {deliveryZones?.map((z: any) => (
                        <option key={z.id} value={z.id}>{z.zoneName} — {toArabicNumber(z.price)} ر.س ({z.estimatedTime})</option>
                      ))}
                    </select>
                  </div>

                  {/* Total */}
                  <div className="bg-pink-50 rounded-xl p-4 border border-pink-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">المنتجات</span>
                      <span className="text-sm font-medium">{toArabicNumber(cart.reduce((s, i) => s + i.price * i.quantity, 0))} ر.س</span>
                    </div>
                    {deliveryZone && (
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-600">التوصيل</span>
                        <span className="text-sm font-medium">{toArabicNumber(Number(deliveryZones?.find((z: any) => z.id === parseInt(deliveryZone))?.price) || 0)} ر.س</span>
                      </div>
                    )}
                    <div className="border-t border-pink-200 pt-2 mt-2 flex items-center justify-between">
                      <span className="font-bold text-foreground">الإجمالي</span>
                      <span className="font-bold text-pink-600 text-lg">{toArabicNumber(cartTotal)} ر.س</span>
                    </div>
                  </div>

                  <Button className="w-full h-14 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-base font-bold"
                    onClick={() => toast.success("تم إرسال الطلب بنجاح! سيتم التواصل معك قريباً")}>
                    <CreditCard className="w-5 h-5 ml-2" />
                    إتمام الطلب — {toArabicNumber(cartTotal)} ر.س
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slide-up { from { transform: translateY(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        .animate-slide-up { animation: slide-up 0.3s ease-out; }
      `}</style>
    </div>
  );
}
