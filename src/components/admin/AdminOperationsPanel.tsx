import { useState } from 'react';
import { ExternalLink, Loader2, Search } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  APPOINTMENT_STATUS_LABELS,
  CUSTOM_REQUEST_STATUS_LABELS,
  getText,
} from '../../lib/i18n';
import {
  updateAppointmentAdmin,
  updateCustomRequestAdmin,
} from '../../lib/storeService';
import { formatDateTime, formatJOD, sanitizeImageUrl } from '../../lib/validation';
import {
  AppointmentRecord,
  AppointmentStatus,
  CustomerRecord,
  CustomRequestRecord,
  CustomRequestStatus,
  OrderRecord,
} from '../../types/store';

export function AdminAppointmentsPanel({
  appointments,
  onRefresh,
}: {
  appointments: AppointmentRecord[];
  onRefresh: () => Promise<void>;
}) {
  const { locale, showToast } = useStore();
  const t = getText(locale);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, { status: AppointmentStatus; preferredDate: string; preferredTime: string; internalNote: string }>>({});

  const getDraft = (a: AppointmentRecord) =>
    drafts[a.id] || {
      status: a.status,
      preferredDate: a.preferredDate,
      preferredTime: a.preferredTime,
      internalNote: a.internalNote,
    };

  const handleSave = async (a: AppointmentRecord) => {
    setSavingId(a.id);
    try {
      await updateAppointmentAdmin(a.id, getDraft(a));
      await onRefresh();
      showToast(locale === 'ar' ? 'تم تحديث الموعد' : 'Appointment updated', 'success');
    } catch {
      showToast(t.errors.generic, 'error');
    } finally {
      setSavingId(null);
    }
  };

  if (appointments.length === 0) {
    return (
      <div className="bg-white border border-[#E5DCCD] p-10 text-center text-sm text-[#6A5B4E]">
        {locale === 'ar' ? 'لا توجد طلبات مواعيد حتى الآن.' : 'No appointment requests yet.'}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {appointments.map((a) => {
        const d = getDraft(a);
        return (
          <div key={a.id} className="bg-white border border-[#E5DCCD] p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#9C7847] tabular-nums" dir="ltr">
                  {a.referenceCode}
                </p>
                <h3 className="text-base font-bold text-[#241B15]">{a.customerName}</h3>
                <p className="text-xs text-[#6A5B4E]">
                  <span dir="ltr">{a.phone}</span> · {a.city} ·{' '}
                  {a.visitType === 'HOME_MEASUREMENT'
                    ? locale === 'ar' ? 'قياس منزلي' : 'Home Measurement'
                    : locale === 'ar' ? 'زيارة المعرض' : 'Workshop Visit'}
                </p>
                {a.address && <p className="text-xs text-[#5A4B3E] mt-1">{a.address}</p>}
                {a.notes && (() => {
                  const match = a.notes.match(/^\[(الخدمة المطلوبة|Requested Service):\s*([^\]]+)\]\s*([\s\S]*)$/);
                  if (!match) {
                    return <p className="text-xs text-[#4D3F33] mt-1 bg-[#FAF7F2] p-2 whitespace-pre-line">{a.notes}</p>;
                  }
                  return (
                    <div className="mt-2 space-y-1">
                      <p className="inline-block text-[11px] font-semibold text-[#3E2A1E] bg-[#EFE6D8] border border-[#DACBB4] px-2 py-0.5">
                        {locale === 'ar' ? `الخدمة: ${match[2]}` : `Service: ${match[2]}`}
                      </p>
                      {match[3].trim() && (
                        <p className="text-xs text-[#4D3F33] bg-[#FAF7F2] p-2 whitespace-pre-line">{match[3].trim()}</p>
                      )}
                    </div>
                  );
                })()}
              </div>
              <span className={`px-2.5 py-1 text-[11px] font-semibold border ${APPOINTMENT_STATUS_LABELS[a.status].color}`}>
                {locale === 'ar' ? APPOINTMENT_STATUS_LABELS[a.status].ar : APPOINTMENT_STATUS_LABELS[a.status].en}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-3 border-t border-[#EFE8DC]">
              <select
                value={d.status}
                onChange={(e) => setDrafts({ ...drafts, [a.id]: { ...d, status: e.target.value as AppointmentStatus } })}
                className="h-9 px-2.5 border border-[#D8CEBF] text-xs bg-white"
              >
                {(['NEW', 'CONFIRMED', 'RESCHEDULED', 'COMPLETED', 'CANCELLED'] as AppointmentStatus[]).map((st) => (
                  <option key={st} value={st}>
                    {locale === 'ar' ? APPOINTMENT_STATUS_LABELS[st].ar : APPOINTMENT_STATUS_LABELS[st].en}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={d.preferredDate}
                onChange={(e) => setDrafts({ ...drafts, [a.id]: { ...d, preferredDate: e.target.value } })}
                className="h-9 px-2.5 border border-[#D8CEBF] text-xs"
              />
              <input
                type="text"
                value={d.preferredTime}
                placeholder={locale === 'ar' ? 'الوقت المفضل' : 'Time slot'}
                onChange={(e) => setDrafts({ ...drafts, [a.id]: { ...d, preferredTime: e.target.value } })}
                className="h-9 px-2.5 border border-[#D8CEBF] text-xs"
              />
              <input
                placeholder={locale === 'ar' ? 'ملاحظة داخلية...' : 'Internal note...'}
                value={d.internalNote}
                onChange={(e) => setDrafts({ ...drafts, [a.id]: { ...d, internalNote: e.target.value } })}
                className="h-9 px-2.5 border border-[#D8CEBF] text-xs"
              />
              <button
                type="button"
                disabled={savingId === a.id}
                onClick={() => handleSave(a)}
                className="h-9 bg-[#3E2A1E] text-[#FAF7F2] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {savingId === a.id && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{t.actions.save}</span>
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function AdminCustomRequestsPanel({
  requests,
  onRefresh,
}: {
  requests: CustomRequestRecord[];
  onRefresh: () => Promise<void>;
}) {
  const { locale, showToast } = useStore();
  const t = getText(locale);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, { status: CustomRequestStatus; estimatedQuote: number; internalNote: string }>>({});

  const getDraft = (r: CustomRequestRecord) =>
    drafts[r.id] || {
      status: r.status,
      estimatedQuote: r.estimatedQuote || 0,
      internalNote: r.internalNote || '',
    };

  const handleSave = async (r: CustomRequestRecord) => {
    setSavingId(r.id);
    try {
      await updateCustomRequestAdmin(r.id, getDraft(r));
      await onRefresh();
      showToast(locale === 'ar' ? 'تم تحديث طلب التصميم الخاص' : 'Custom request updated', 'success');
    } catch {
      showToast(t.errors.generic, 'error');
    } finally {
      setSavingId(null);
    }
  };

  if (requests.length === 0) {
    return (
      <div className="bg-white border border-[#E5DCCD] p-10 text-center text-sm text-[#6A5B4E]">
        {locale === 'ar' ? 'لا توجد طلبات تصميم خاص حتى الآن.' : 'No custom design requests yet.'}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {requests.map((r) => {
        const d = getDraft(r);
        const safeRefImg = sanitizeImageUrl(r.referenceImageUrl);
        return (
          <div key={r.id} className="bg-white border border-[#E5DCCD] p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1 max-w-2xl">
                <p className="text-xs font-bold text-[#9C7847] tabular-nums" dir="ltr">
                  {r.referenceCode}
                </p>
                <h3 className="text-base font-bold text-[#241B15]">
                  {r.furnitureType} — {r.customerName}
                </h3>
                <p className="text-xs text-[#6A5B4E]">
                  <span dir="ltr">{r.phone}</span> · {r.city}
                  {r.dimensions ? ` · ${r.dimensions}` : ''}
                  {r.budgetRange ? ` · ${r.budgetRange}` : ''}
                </p>
                <p className="text-sm text-[#3E2A1E] pt-1 leading-relaxed">{r.description}</p>
                {safeRefImg && (
                  <div className="pt-2 flex items-center gap-3">
                    <a
                      href={safeRefImg}
                      target="_blank"
                      rel="noreferrer"
                      className="w-20 h-20 border border-[#E5DCCD] overflow-hidden bg-[#F4EEE4] shrink-0 block"
                    >
                      <img
                        src={safeRefImg}
                        alt={r.furnitureType}
                        className="w-full h-full object-cover"
                      />
                    </a>
                    <a
                      href={safeRefImg}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9C7847] hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{locale === 'ar' ? 'عرض الصورة بالحجم الكامل' : 'Open Full Reference Image'}</span>
                    </a>
                  </div>
                )}
              </div>
              <span className={`px-2.5 py-1 text-[11px] font-semibold border ${CUSTOM_REQUEST_STATUS_LABELS[r.status].color}`}>
                {locale === 'ar' ? CUSTOM_REQUEST_STATUS_LABELS[r.status].ar : CUSTOM_REQUEST_STATUS_LABELS[r.status].en}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-3 border-t border-[#EFE8DC]">
              <select
                value={d.status}
                onChange={(e) => setDrafts({ ...drafts, [r.id]: { ...d, status: e.target.value as CustomRequestStatus } })}
                className="h-9 px-2.5 border border-[#D8CEBF] text-xs"
              >
                {(['NEW', 'REVIEWING', 'QUOTED', 'IN_PRODUCTION', 'COMPLETED', 'CANCELLED'] as CustomRequestStatus[]).map((st) => (
                  <option key={st} value={st}>
                    {locale === 'ar' ? CUSTOM_REQUEST_STATUS_LABELS[st].ar : CUSTOM_REQUEST_STATUS_LABELS[st].en}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={0}
                placeholder={locale === 'ar' ? 'السعر المقترح (د.أ)' : 'Quote (JOD)'}
                value={d.estimatedQuote}
                onChange={(e) => setDrafts({ ...drafts, [r.id]: { ...d, estimatedQuote: Number(e.target.value) } })}
                className="h-9 px-2.5 border border-[#D8CEBF] text-xs tabular-nums"
              />
              <input
                placeholder={locale === 'ar' ? 'ملاحظة داخلية...' : 'Internal note...'}
                value={d.internalNote}
                onChange={(e) => setDrafts({ ...drafts, [r.id]: { ...d, internalNote: e.target.value } })}
                className="h-9 px-2.5 border border-[#D8CEBF] text-xs"
              />
              <button
                type="button"
                disabled={savingId === r.id}
                onClick={() => handleSave(r)}
                className="h-9 bg-[#3E2A1E] text-[#FAF7F2] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {savingId === r.id && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{t.actions.save}</span>
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function AdminCustomersPanel({
  customers,
  orders,
}: {
  customers: CustomerRecord[];
  orders: OrderRecord[];
}) {
  const { locale } = useStore();
  const [search, setSearch] = useState('');

  const filtered = customers.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${c.fullName} ${c.phone} ${c.city} ${c.lastOrderNumber}`.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-4">
      <div className="relative w-full sm:w-72">
        <Search className="w-4 h-4 text-[#8C7B6B] absolute top-1/2 -translate-y-1/2 start-3" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={locale === 'ar' ? 'بحث باسم العميل أو الهاتف...' : 'Search customer name or phone...'}
          className="w-full h-10 ps-9 pe-3 bg-white border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#9C7847]"
        />
      </div>
      <div className="bg-white border border-[#E5DCCD] overflow-x-auto">
        <table className="w-full text-sm text-start">
          <thead className="bg-[#F4EEE4] border-b border-[#E5DCCD] text-xs text-[#5A4B3E]">
            <tr>
              <th className="p-3 text-start font-semibold">{locale === 'ar' ? 'الاسم' : 'Name'}</th>
              <th className="p-3 text-start font-semibold">{locale === 'ar' ? 'الهاتف' : 'Phone'}</th>
              <th className="p-3 text-start font-semibold">{locale === 'ar' ? 'المدينة' : 'City'}</th>
              <th className="p-3 text-start font-semibold">{locale === 'ar' ? 'آخر طلب' : 'Last Order'}</th>
              <th className="p-3 text-start font-semibold">{locale === 'ar' ? 'إجمالي المشتريات' : 'Total Spent'}</th>
              <th className="p-3 text-start font-semibold">{locale === 'ar' ? 'التسجيل' : 'Date'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE8DC]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-sm text-[#6A5B4E]">
                  {locale === 'ar' ? 'لا توجد سجلات عملاء بعد.' : 'No customer records yet.'}
                </td>
              </tr>
            ) : (
              filtered.map((c) => {
                const customerSpent = orders
                  .filter((o) => o.customerPhone === c.phone)
                  .reduce((sum, o) => sum + o.total, 0);
                return (
                  <tr key={c.id} className="hover:bg-[#FAF7F2]">
                    <td className="p-3 text-xs font-semibold text-[#241B15]">{c.fullName}</td>
                    <td className="p-3 text-xs tabular-nums" dir="ltr">
                      {c.phone}
                    </td>
                    <td className="p-3 text-xs text-[#5A4B3E]">{c.city}</td>
                    <td className="p-3 text-xs tabular-nums text-[#3E2A1E]" dir="ltr">
                      {c.lastOrderNumber}
                    </td>
                    <td className="p-3 text-xs font-bold tabular-nums text-[#3E2A1E]">
                      {formatJOD(customerSpent, locale)}
                    </td>
                    <td className="p-3 text-[11px] text-[#7D6C5D] tabular-nums">
                      {formatDateTime(c.createdAt, locale)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
