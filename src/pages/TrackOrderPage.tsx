import { useEffect, useState } from 'react';
import { Check, Loader2, PackageSearch, XCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getOrderFlow, getText, ORDER_STATUS_LABELS } from '../lib/i18n';
import { trackOrderByNumberAndPhone } from '../lib/storeService';
import { formatDateTime, formatJOD } from '../lib/validation';
import { OrderTrackingRecord } from '../types/store';

interface TrackOrderPageProps {
  initialOrderNumber?: string;
  initialPhone?: string;
}

export function TrackOrderPage({ initialOrderNumber = '', initialPhone = '' }: TrackOrderPageProps) {
  const { locale } = useStore();
  const t = getText(locale);

  const [orderNumber, setOrderNumber] = useState(initialOrderNumber);
  const [phone, setPhone] = useState(initialPhone);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState<OrderTrackingRecord | null>(null);
  const [searched, setSearched] = useState(false);

  const runSearch = async (ordNo: string, ph: string) => {
    const cleanOrd = ordNo.trim().toUpperCase();
    const cleanPhone = ph.trim();
    if (!cleanOrd || !cleanPhone) {
      setErrorMsg(t.errors.required);
      return;
    }
    setLoading(true);
    setErrorMsg('');
    setSearched(true);
    try {
      const record = await trackOrderByNumberAndPhone(cleanOrd, cleanPhone);
      setResult(record);
      if (!record) {
        setErrorMsg(t.errors.notFoundOrder);
      }
    } catch {
      setResult(null);
      setErrorMsg(t.errors.notFoundOrder);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderNumber && initialPhone) {
      runSearch(initialOrderNumber, initialPhone);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialOrderNumber, initialPhone]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(orderNumber, phone);
  };

  const flow = getOrderFlow();
  const currentStepIndex = result ? flow.indexOf(result.status) : -1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-10">
      <div className="space-y-2 border-b border-[#E5DCCD] pb-6">
        <h1 className="font-display-editorial text-4xl font-bold text-[#241B15]">
          {locale === 'ar' ? 'تتبع حالة الطلب' : 'Track Your Order'}
        </h1>
        <p className="text-sm text-[#6A5B4E]">
          {locale === 'ar'
            ? 'أدخل رقم الطلب ورقم الهاتف المستخدم عند الشراء للتحقق من الحالة الفعلية في قاعدة البيانات.'
            : 'Enter your order number and checkout phone number to check live fulfillment status.'}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#E5DCCD] p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-12 gap-4 items-end"
      >
        <div className="sm:col-span-5 space-y-1.5">
          <label className="text-xs font-semibold text-[#3E2A1E] block">
            {locale === 'ar' ? 'رقم الطلب' : 'Order Number'}
          </label>
          <input
            type="text"
            required
            dir="ltr"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="ABW-2026-XXXXXX"
            className="w-full h-11 px-3.5 bg-[#FAF7F2] border border-[#D8CEBF] text-sm text-start focus:outline-none focus:border-[#9C7847] uppercase tabular-nums"
          />
        </div>
        <div className="sm:col-span-4 space-y-1.5">
          <label className="text-xs font-semibold text-[#3E2A1E] block">
            {locale === 'ar' ? 'رقم الهاتف' : 'Phone Number'}
          </label>
          <input
            type="tel"
            required
            dir="ltr"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="0791234567"
            className="w-full h-11 px-3.5 bg-[#FAF7F2] border border-[#D8CEBF] text-sm text-start focus:outline-none focus:border-[#9C7847]"
          />
        </div>
        <div className="sm:col-span-3">
          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 bg-[#3E2A1E] text-[#FAF7F2] text-sm font-bold hover:bg-[#5C402E] disabled:opacity-60 inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <PackageSearch className="w-4 h-4" />}
            <span>{locale === 'ar' ? 'بحث' : 'Track'}</span>
          </button>
        </div>
      </form>

      {errorMsg && searched && !loading && (
        <div className="p-5 bg-[#FBECEC] border border-[#E6C5C5] text-sm text-[#8C2D2D]" role="alert">
          {errorMsg}
        </div>
      )}

      {result && (
        <div className="bg-white border border-[#E5DCCD] p-6 sm:p-8 space-y-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F0EAE0] pb-5">
            <div className="space-y-1">
              <p className="text-xs text-[#7D6C5D]">{locale === 'ar' ? 'رقم الطلب' : 'Order Reference'}</p>
              <h2 className="text-2xl font-bold text-[#241B15] tabular-nums" dir="ltr">
                {result.orderNumber}
              </h2>
              <p className="text-xs text-[#6A5B4E]">
                {result.city} · {t.cart.itemsCount(result.itemCount)} ·{' '}
                <span className="tabular-nums font-semibold text-[#3E2A1E]">
                  {formatJOD(result.total, locale)}
                </span>
              </p>
            </div>
            <span className={`px-3.5 py-1.5 text-xs font-bold border ${ORDER_STATUS_LABELS[result.status].color}`}>
              {locale === 'ar'
                ? ORDER_STATUS_LABELS[result.status].ar
                : ORDER_STATUS_LABELS[result.status].en}
            </span>
          </div>

          {/* Stepper */}
          {result.status === 'CANCELLED' ? (
            <div className="p-4 bg-[#FBECEC] border border-[#E6C5C5] flex items-center gap-3 text-sm text-[#8C2D2D]">
              <XCircle className="w-5 h-5 shrink-0" />
              <span>
                {locale === 'ar'
                  ? 'تم إلغاء هذا الطلب. يرجى التواصل مع المنجرة لأي استفسار.'
                  : 'This order has been cancelled. Please contact the workshop for details.'}
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {flow.map((step, idx) => {
                const done = idx <= currentStepIndex;
                const active = idx === currentStepIndex;
                return (
                  <div
                    key={step}
                    className={`p-3 border text-center space-y-2 ${
                      active
                        ? 'border-[#3E2A1E] bg-[#F4ECE3]'
                        : done
                        ? 'border-[#C8D8C2] bg-[#EEF3EC]'
                        : 'border-[#EAE2D6] bg-[#FAF7F2] opacity-65'
                    }`}
                  >
                    <div
                      className={`w-7 h-7 mx-auto flex items-center justify-center text-xs font-bold ${
                        done ? 'bg-[#3E2A1E] text-[#FAF7F2]' : 'bg-[#E5DCCD] text-[#6A5B4E]'
                      }`}
                    >
                      {done ? <Check className="w-4 h-4" /> : idx + 1}
                    </div>
                    <p className="text-xs font-semibold text-[#241B15]">
                      {locale === 'ar' ? ORDER_STATUS_LABELS[step].ar : ORDER_STATUS_LABELS[step].en}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Status History Log */}
          <div className="space-y-4 pt-4 border-t border-[#F0EAE0]">
            <h3 className="text-sm font-bold text-[#241B15]">
              {locale === 'ar' ? 'سجل التحديثات' : 'Status Timeline'}
            </h3>
            <ul className="space-y-3">
              {[...(result.statusHistory || [])].reverse().map((entry, idx) => (
                <li key={idx} className="pb-3 border-b border-[#F2ECE3] last:border-b-0 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div>
                    <p className="text-sm font-semibold text-[#241B15]">
                      {locale === 'ar'
                        ? ORDER_STATUS_LABELS[entry.status]?.ar || entry.status
                        : ORDER_STATUS_LABELS[entry.status]?.en || entry.status}
                    </p>
                    {(entry.noteAr || entry.noteEn) && (
                      <p className="text-xs text-[#6A5B4E] mt-0.5">
                        {locale === 'ar' ? entry.noteAr || entry.noteEn : entry.noteEn || entry.noteAr}
                      </p>
                    )}
                  </div>
                  <span className="text-xs text-[#7D6C5D] tabular-nums shrink-0">
                    {formatDateTime(entry.at, locale)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
