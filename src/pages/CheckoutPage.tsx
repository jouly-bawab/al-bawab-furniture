import { useState } from 'react';
import { Banknote, CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import { FurnitureArtwork } from '../components/FurnitureArtwork';
import { useStore } from '../context/StoreContext';
import { getText } from '../lib/i18n';
import { submitOrder } from '../lib/storeService';
import { checkoutSchema, formatJOD, JORDAN_CITIES } from '../lib/validation';

export function CheckoutPage() {
  const { locale, cart, cartSubtotal, settings, clearCart, navigate, showToast } = useStore();
  const t = getText(locale);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [city, setCity] = useState<string>(locale === 'ar' ? 'إربد' : 'Irbid');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const deliveryFee =
    cartSubtotal === 0 || cartSubtotal >= settings.freeDeliveryThreshold
      ? 0
      : settings.deliveryFee;
  const total = cartSubtotal + deliveryFee;

  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-5">
        <h1 className="font-display-editorial text-3xl font-bold text-[#241B15]">
          {t.cart.empty}
        </h1>
        <p className="text-sm text-[#6A5B4E]">{t.cart.emptySub}</p>
        <button
          type="button"
          onClick={() => navigate({ page: 'shop' })}
          className="px-7 py-3 bg-[#3E2A1E] text-[#FAF7F2] text-sm font-semibold cursor-pointer"
        >
          {t.actions.shopNow}
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const parsed = checkoutSchema.safeParse({
      customerName,
      customerPhone,
      city,
      address,
      notes,
    });

    if (!parsed.success) {
      setErrorMsg(
        locale === 'ar'
          ? 'يرجى التأكد من تعبئة الاسم الكامل، رقم هاتف أردني صحيح، المدينة، والعنوان التفصيلي.'
          : 'Please verify your full name, valid Jordan phone number, city, and full delivery address.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitOrder({
        ...parsed.data,
        items: cart,
        deliveryFee: settings.deliveryFee,
        freeDeliveryThreshold: settings.freeDeliveryThreshold,
      });

      clearCart();
      showToast(
        locale === 'ar'
          ? `تم حفظ طلبك رقم ${result.orderNumber} بنجاح.`
          : `Order ${result.orderNumber} saved successfully.`,
        'success',
      );
      navigate({
        page: 'order-confirmation',
        orderNumber: result.orderNumber,
        phone: parsed.data.customerPhone,
        total: result.total,
      });
    } catch (err) {
      console.error('Order submit failed:', err);
      setErrorMsg(t.errors.orderSaveFailed);
      showToast(t.errors.orderSaveFailed, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-10">
      <div className="border-b border-[#E5DCCD] pb-5 space-y-1">
        <h1 className="font-display-editorial text-4xl font-bold text-[#241B15]">
          {locale === 'ar' ? 'إتمام الطلب' : 'Checkout'}
        </h1>
        <p className="text-sm text-[#6A5B4E]">
          {locale === 'ar'
            ? 'أدخل بيانات التوصيل لتأكيد طلبك بالدفع عند الاستلام داخل الأردن.'
            : 'Enter your delivery details to confirm your Cash on Delivery order across Jordan.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Form */}
        <div className="lg:col-span-7 bg-white border border-[#E5DCCD] p-6 sm:p-8 space-y-6">
          <h2 className="text-lg font-bold text-[#241B15] border-b border-[#F0EAE0] pb-3">
            {locale === 'ar' ? 'بيانات العميل والتوصيل' : 'Customer & Delivery Details'}
          </h2>

          {errorMsg && (
            <div className="p-4 bg-[#FBECEC] border border-[#E6C5C5] text-sm text-[#8C2D2D]" role="alert">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#3E2A1E] block">
                {locale === 'ar' ? 'الاسم الكامل *' : 'Full Name *'}
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={120}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder={locale === 'ar' ? 'مثال: أحمد خليل العلي' : 'e.g., Ahmad Khalil'}
                className="w-full h-11 px-3.5 bg-[#FAF7F2] border border-[#D8CEBF] text-sm focus:outline-none focus:border-[#9C7847]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#3E2A1E] block">
                {locale === 'ar' ? 'رقم الهاتف (الأردن) *' : 'Phone Number (Jordan) *'}
              </label>
              <input
                type="tel"
                required
                dir="ltr"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="0791234567"
                className="w-full h-11 px-3.5 bg-[#FAF7F2] border border-[#D8CEBF] text-sm focus:outline-none focus:border-[#9C7847] text-start"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3E2A1E] block">
              {locale === 'ar' ? 'المدينة / المحافظة *' : 'City / Governorate *'}
            </label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full h-11 px-3.5 bg-[#FAF7F2] border border-[#D8CEBF] text-sm focus:outline-none focus:border-[#9C7847]"
            >
              {JORDAN_CITIES.map((c) => (
                <option key={c.id} value={locale === 'ar' ? c.ar : c.en}>
                  {locale === 'ar' ? c.ar : c.en}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3E2A1E] block">
              {locale === 'ar' ? 'عنوان التوصيل بالتفصيل *' : 'Detailed Delivery Address *'}
            </label>
            <input
              type="text"
              required
              minLength={5}
              maxLength={400}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={
                locale === 'ar'
                  ? 'الحي، الشارع، رقم البناية، الطابق'
                  : 'District, street, building number, floor'
              }
              className="w-full h-11 px-3.5 bg-[#FAF7F2] border border-[#D8CEBF] text-sm focus:outline-none focus:border-[#9C7847]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3E2A1E] block">
              {locale === 'ar' ? 'ملاحظات الطلب (اختياري)' : 'Order Notes (Optional)'}
            </label>
            <textarea
              rows={3}
              maxLength={600}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                locale === 'ar'
                  ? 'أوقات التواصل المفضلة أو تفاصيل إضافية للتركيب...'
                  : 'Preferred delivery time or assembly notes...'
              }
              className="w-full p-3.5 bg-[#FAF7F2] border border-[#D8CEBF] text-sm focus:outline-none focus:border-[#9C7847]"
            />
          </div>

          {/* Payment Method */}
          <div className="pt-4 border-t border-[#F0EAE0] space-y-3">
            <h3 className="text-sm font-bold text-[#241B15]">
              {locale === 'ar' ? 'طريقة الدفع' : 'Payment Method'}
            </h3>
            <div className="p-4 bg-[#FAF7F2] border border-[#9C7847] flex items-start gap-3">
              <Banknote className="w-5 h-5 text-[#9C7847] mt-0.5 shrink-0" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-[#241B15]">{t.badges.cod}</p>
                <p className="text-xs text-[#6A5B4E]">
                  {locale === 'ar'
                    ? 'ادفع نقداً عند استلام طلبك ومعاينة القطع في موقعك. لا يلزم بطاقة ائتمان.'
                    : 'Pay in cash upon delivery and inspection at your home. No card required.'}
                </p>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-13 bg-[#3E2A1E] text-[#FAF7F2] text-sm font-bold hover:bg-[#5C402E] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{locale === 'ar' ? 'جارٍ حفظ الطلب في قاعدة البيانات...' : 'Saving order to database...'}</span>
              </>
            ) : (
              <span>
                {locale === 'ar'
                  ? `تأكيد الطلب (${formatJOD(total, locale)})`
                  : `Confirm Order (${formatJOD(total, locale)})`}
              </span>
            )}
          </button>

          <p className="text-xs text-[#7D6C5D] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#9C7847] shrink-0" />
            <span>
              {locale === 'ar'
                ? 'يتم حفظ كل طلب مباشرة في قاعدة البيانات وتوليد رقم طلب فريد للتتبع.'
                : 'Every order is persisted directly in Firestore with a unique tracking number.'}
            </span>
          </p>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5 bg-white border border-[#E5DCCD] p-6 sm:p-8 space-y-5 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold text-[#241B15] border-b border-[#F0EAE0] pb-3">
            {locale === 'ar' ? 'ملخص الطلب' : 'Order Summary'}
          </h2>
          <div className="space-y-4 max-h-96 overflow-y-auto pe-1">
            {cart.map((item) => (
              <div key={`${item.productId}-${item.selectedColor}`} className="flex gap-3">
                <div className="w-16 shrink-0">
                  <FurnitureArtwork
                    imageUrl={item.imageUrl}
                    artworkKey={item.artworkKey}
                    alt={locale === 'ar' ? item.nameAr : item.nameEn}
                    aspectClassName="aspect-square"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#241B15] line-clamp-1">
                    {locale === 'ar' ? item.nameAr : item.nameEn}
                  </p>
                  <p className="text-xs text-[#6A5B4E] mt-0.5 truncate">
                    {item.selectedColor} · ×{item.quantity}
                  </p>
                  <p className="text-xs font-bold text-[#3E2A1E] tabular-nums mt-1">
                    {formatJOD(item.unitPrice * item.quantity, locale)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2.5 pt-4 border-t border-[#F0EAE0] text-sm">
            <div className="flex justify-between text-[#5A4B3E]">
              <span>{t.cart.subtotal}</span>
              <span className="tabular-nums font-medium">{formatJOD(cartSubtotal, locale)}</span>
            </div>
            <div className="flex justify-between text-[#5A4B3E]">
              <span>{t.cart.delivery}</span>
              <span className="tabular-nums font-medium">
                {deliveryFee === 0 ? t.cart.freeDelivery : formatJOD(deliveryFee, locale)}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold text-[#241B15] pt-3 border-t border-[#E5DCCD]">
              <span>{t.cart.total}</span>
              <span className="tabular-nums">{formatJOD(total, locale)}</span>
            </div>
          </div>
          <p className="text-xs text-[#7D6C5D] leading-relaxed">
            {locale === 'ar' ? settings.deliveryNoteAr : settings.deliveryNoteEn}
          </p>
        </aside>
      </form>
    </div>
  );
}

export function OrderConfirmationPage({
  orderNumber,
  phone,
  total,
}: {
  orderNumber: string;
  phone: string;
  total: number;
}) {
  const { locale, navigate } = useStore();
  const t = getText(locale);

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 md:py-24">
      <div className="bg-white border border-[#E5DCCD] p-8 sm:p-12 text-center space-y-6">
        <div className="w-16 h-16 mx-auto bg-[#EAF4EE] text-[#24573D] flex items-center justify-center">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h1 className="font-display-editorial text-3xl sm:text-4xl font-bold text-[#241B15]">
            {locale === 'ar' ? 'تم استلام وحفظ طلبك بنجاح' : 'Your Order Has Been Saved'}
          </h1>
          <p className="text-sm text-[#6A5B4E] leading-relaxed">
            {locale === 'ar'
              ? 'شكراً لاختيارك منجرة البواب. سيتواصل معك فريقنا قريباً لتأكيد موعد التوصيل والتركيب.'
              : 'Thank you for choosing Al-Bawab Furniture. Our team will reach out shortly to confirm delivery and assembly.'}
          </p>
        </div>

        <div className="bg-[#FAF7F2] border border-[#E5DCCD] p-5 space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-[#6A5B4E]">{locale === 'ar' ? 'رقم الطلب' : 'Order Number'}</span>
            <span className="font-bold text-[#3E2A1E] tabular-nums" dir="ltr">
              {orderNumber}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6A5B4E]">{locale === 'ar' ? 'الإجمالي عند الاستلام' : 'Total Due (COD)'}</span>
            <span className="font-bold text-[#3E2A1E] tabular-nums">{formatJOD(total, locale)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6A5B4E]">{locale === 'ar' ? 'طريقة الدفع' : 'Payment'}</span>
            <span className="font-medium text-[#241B15]">{t.badges.cod}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate({ page: 'track', orderNumber, phone })}
            className="px-6 py-3 bg-[#3E2A1E] text-[#FAF7F2] text-sm font-bold hover:bg-[#5C402E] cursor-pointer"
          >
            {locale === 'ar' ? 'تتبع حالة الطلب' : 'Track This Order'}
          </button>
          <button
            type="button"
            onClick={() => navigate({ page: 'home' })}
            className="px-6 py-3 border border-[#3E2A1E] text-[#3E2A1E] text-sm font-semibold hover:bg-[#F2ECE3] cursor-pointer"
          >
            {t.actions.continueShopping}
          </button>
        </div>
      </div>
    </div>
  );
}
