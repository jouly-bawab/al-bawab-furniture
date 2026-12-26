import { useState } from 'react';
import { CalendarDays, CheckCircle2, Home, Loader2, Store } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CUSTOM_FURNITURE_SERVICES } from '../data/demoCatalog';
import { getText } from '../lib/i18n';
import { submitAppointment } from '../lib/storeService';
import { appointmentSchema, JORDAN_CITIES } from '../lib/validation';
import { VisitType } from '../types/store';

export function AppointmentsPage() {
  const { locale, showToast, navigate, settings } = useStore();
  const t = getText(locale);

  const [visitType, setVisitType] = useState<VisitType>('HOME_MEASUREMENT');
  const [requestedService, setRequestedService] = useState<string>(
    locale === 'ar'
      ? CUSTOM_FURNITURE_SERVICES[0].titleAr
      : CUSTOM_FURNITURE_SERVICES[0].titleEn,
  );
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState<string>(locale === 'ar' ? 'إربد' : 'Irbid');
  const [address, setAddress] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('11:00 AM');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const servicePrefix = locale === 'ar'
      ? `[الخدمة المطلوبة: ${requestedService}]`
      : `[Requested Service: ${requestedService}]`;
    const combinedNotes = [servicePrefix, notes.trim()]
      .filter(Boolean)
      .join('\n')
      .slice(0, 800);

    const parsed = appointmentSchema.safeParse({
      visitType,
      customerName,
      phone,
      city,
      address,
      preferredDate,
      preferredTime,
      notes: combinedNotes,
    });

    if (!parsed.success) {
      setErrorMsg(
        locale === 'ar'
          ? 'يرجى تعبئة الاسم ورقم الهاتف الأردني الصحيح بشكل دقيق.'
          : 'Please enter a valid full name and Jordan phone number.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitAppointment(parsed.data);
      setConfirmation(res.referenceCode);
      showToast(
        locale === 'ar'
          ? `تم حفظ طلب الموعد برقم ${res.referenceCode}`
          : `Appointment request ${res.referenceCode} saved`,
        'success',
      );
    } catch {
      setErrorMsg(t.errors.generic);
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 md:py-24">
        <div className="bg-white border border-[#E5DCCD] p-8 sm:p-12 text-center space-y-6">
          <div className="w-16 h-16 mx-auto bg-[#EAF4EE] text-[#24573D] flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="font-display-editorial text-3xl font-bold text-[#241B15]">
            {locale === 'ar' ? 'تم تسجيل طلب الموعد بنجاح' : 'Appointment Request Saved'}
          </h1>
          <p className="text-sm text-[#6A5B4E] leading-relaxed">
            {locale === 'ar'
              ? 'طلبك الآن بحالة (جديد). سيتواصل معك فريق منجرة البواب لتأكيد الموعد النهائي.'
              : 'Your request is logged with status NEW. Our team will contact you to confirm the final slot.'}
          </p>
          <div className="bg-[#FAF7F2] border border-[#E5DCCD] p-4 text-sm">
            <span className="text-[#6A5B4E]">{locale === 'ar' ? 'الرقم المرجعي: ' : 'Reference: '}</span>
            <strong className="text-[#3E2A1E] tabular-nums" dir="ltr">
              {confirmation}
            </strong>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'home' })}
            className="px-7 py-3 bg-[#3E2A1E] text-[#FAF7F2] text-sm font-bold cursor-pointer"
          >
            {locale === 'ar' ? 'العودة إلى الرئيسية' : 'Back to Home'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-10">
      <div className="space-y-2 border-b border-[#E5DCCD] pb-6">
        <h1 className="font-display-editorial text-4xl font-bold text-[#241B15]">
          {locale === 'ar' ? 'حجز موعد زيارة أو قياس' : 'Book a Workshop Visit or Measurement'}
        </h1>
        <p className="text-sm text-[#6A5B4E]">
          {locale === 'ar'
            ? `أوقات العمل: ${settings.hoursAr} — نؤكد جميع المواعيد هاتفياً بعد الحجز.`
            : `Hours: ${settings.hoursEn} — All requests are confirmed by phone after submission.`}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-[#E5DCCD] p-6 sm:p-8 space-y-6">
        {errorMsg && (
          <div className="p-4 bg-[#FBECEC] border border-[#E6C5C5] text-sm text-[#8C2D2D]" role="alert">
            {errorMsg}
          </div>
        )}

        {/* Visit Type Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setVisitType('HOME_MEASUREMENT')}
            className={`p-5 border text-start transition-colors flex items-start gap-3.5 cursor-pointer ${
              visitType === 'HOME_MEASUREMENT'
                ? 'border-[#3E2A1E] bg-[#F4ECE3]'
                : 'border-[#E0D6C6] bg-[#FAF7F2] hover:border-[#9C7847]'
            }`}
          >
            <Home className="w-5 h-5 text-[#9C7847] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-[#241B15]">
                {locale === 'ar' ? 'زيارة قياس منزلية' : 'On-Site Measurement'}
              </p>
              <p className="text-xs text-[#6A5B4E] mt-1">
                {locale === 'ar'
                  ? 'يزورك مختص القياس في منزلك مع عينات الخشب والألوان.'
                  : 'Our specialist visits your home with wood and finish samples.'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setVisitType('WORKSHOP_VISIT')}
            className={`p-5 border text-start transition-colors flex items-start gap-3.5 cursor-pointer ${
              visitType === 'WORKSHOP_VISIT'
                ? 'border-[#3E2A1E] bg-[#F4ECE3]'
                : 'border-[#E0D6C6] bg-[#FAF7F2] hover:border-[#9C7847]'
            }`}
          >
            <Store className="w-5 h-5 text-[#9C7847] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-[#241B15]">
                {locale === 'ar' ? 'زيارة المعرض والمنجرة' : 'Showroom & Workshop Visit'}
              </p>
              <p className="text-xs text-[#6A5B4E] mt-1">
                {locale === 'ar'
                  ? `شاهد الأخشاب الطبيعية والتشطيبات مباشرة في ${settings.addressAr}.`
                  : `Inspect timber and finishes firsthand in ${settings.addressEn}.`}
              </p>
            </div>
          </button>
        </div>

        {/* Requested Service */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#3E2A1E] block">
            {locale === 'ar' ? 'الخدمة المطلوبة *' : 'Requested Service *'}
          </label>
          <select
            value={requestedService}
            onChange={(e) => setRequestedService(e.target.value)}
            className="w-full h-11 px-3.5 bg-[#FAF7F2] border border-[#D8CEBF] text-sm focus:outline-none focus:border-[#9C7847]"
          >
            {CUSTOM_FURNITURE_SERVICES.map((srv) => (
              <option key={srv.id} value={locale === 'ar' ? srv.titleAr : srv.titleEn}>
                {locale === 'ar' ? srv.titleAr : srv.titleEn}
              </option>
            ))}
            <option value={locale === 'ar' ? 'استشارة عامة / مشروع مخصص' : 'General Consultation / Custom Project'}>
              {locale === 'ar' ? 'استشارة عامة / مشروع مخصص' : 'General Consultation / Custom Project'}
            </option>
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3E2A1E] block">
              {locale === 'ar' ? 'الاسم الكامل *' : 'Full Name *'}
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full h-11 px-3.5 bg-[#FAF7F2] border border-[#D8CEBF] text-sm focus:outline-none focus:border-[#9C7847]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3E2A1E] block">
              {locale === 'ar' ? 'رقم الهاتف *' : 'Phone Number *'}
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
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3E2A1E] block">
              {locale === 'ar' ? 'المدينة *' : 'City *'}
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
              {locale === 'ar' ? 'العنوان (للمعاينة المنزلية)' : 'Address (for home visits)'}
            </label>
            <input
              type="text"
              maxLength={400}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={locale === 'ar' ? 'المنطقة والشارع' : 'Area & street'}
              className="w-full h-11 px-3.5 bg-[#FAF7F2] border border-[#D8CEBF] text-sm focus:outline-none focus:border-[#9C7847]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3E2A1E] block">
              {locale === 'ar' ? 'التاريخ المفضل (اختياري)' : 'Preferred Date (Optional)'}
            </label>
            <input
              type="date"
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              className="w-full h-11 px-3.5 bg-[#FAF7F2] border border-[#D8CEBF] text-sm focus:outline-none focus:border-[#9C7847]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3E2A1E] block">
              {locale === 'ar' ? 'الفترة المفضلة' : 'Preferred Time Window'}
            </label>
            <select
              value={preferredTime}
              onChange={(e) => setPreferredTime(e.target.value)}
              className="w-full h-11 px-3.5 bg-[#FAF7F2] border border-[#D8CEBF] text-sm focus:outline-none focus:border-[#9C7847]"
            >
              <option value="09:30 AM - 12:00 PM">
                {locale === 'ar' ? 'صباحاً (9:30 – 12:00)' : 'Morning (9:30 AM – 12:00 PM)'}
              </option>
              <option value="12:00 PM - 03:30 PM">
                {locale === 'ar' ? 'ظهراً (12:00 – 3:30)' : 'Midday (12:00 PM – 3:30 PM)'}
              </option>
              <option value="03:30 PM - 06:30 PM">
                {locale === 'ar' ? 'مساءً (3:30 – 6:30)' : 'Afternoon (3:30 PM – 6:30 PM)'}
              </option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#3E2A1E] block">
            {locale === 'ar' ? 'ملاحظات إضافية' : 'Notes'}
          </label>
          <textarea
            rows={3}
            maxLength={800}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={
              locale === 'ar'
                ? 'نوع الغرف أو القطع المطلوب قياسها...'
                : 'Rooms or pieces you would like measured...'
            }
            className="w-full p-3.5 bg-[#FAF7F2] border border-[#D8CEBF] text-sm focus:outline-none focus:border-[#9C7847]"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full h-12 bg-[#3E2A1E] text-[#FAF7F2] text-sm font-bold hover:bg-[#5C402E] disabled:opacity-60 inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CalendarDays className="w-4 h-4" />}
          <span>{locale === 'ar' ? 'إرسال طلب الموعد' : 'Submit Appointment Request'}</span>
        </button>
      </form>
    </div>
  );
}
