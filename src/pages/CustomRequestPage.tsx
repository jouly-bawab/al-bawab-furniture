import { useState } from 'react';
import { CheckCircle2, ImagePlus, Loader2 } from 'lucide-react';
import { CUSTOM_FURNITURE_SERVICES, WORKSHOP_IMAGE } from '../data/demoCatalog';
import { useStore } from '../context/StoreContext';
import { getText } from '../lib/i18n';
import { submitCustomRequest, uploadImageToStorage } from '../lib/storeService';
import { customRequestSchema, JORDAN_CITIES, sanitizeImageUrl } from '../lib/validation';

export function CustomRequestPage() {
  const { locale, showToast, navigate } = useStore();
  const t = getText(locale);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState<string>(locale === 'ar' ? 'إربد' : 'Irbid');
  const [furnitureType, setFurnitureType] = useState(
    locale === 'ar'
      ? CUSTOM_FURNITURE_SERVICES[0].titleAr
      : CUSTOM_FURNITURE_SERVICES[0].titleEn,
  );
  const [description, setDescription] = useState('');
  const [dimensions, setDimensions] = useState('');
  const [budgetRange, setBudgetRange] = useState('');
  const [referenceImageUrl, setReferenceImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadNote, setUploadNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const furnitureOptions = CUSTOM_FURNITURE_SERVICES.map((srv) => ({
    ar: srv.titleAr,
    en: srv.titleEn,
  }));

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadNote('');
    try {
      const url = await uploadImageToStorage(file, 'custom-requests');
      setReferenceImageUrl(url);
      setUploadNote(
        locale === 'ar' ? 'تم رفع الصورة المرجعية بنجاح.' : 'Reference image uploaded.',
      );
    } catch {
      setUploadNote(
        locale === 'ar'
          ? 'تعذر الرفع المباشر إلى مساحة التخزين حالياً. يمكنك لصق رابط الصورة (HTTPS) بدلاً من ذلك.'
          : 'Direct upload requires Firebase Storage rules enabled. You may paste an HTTPS image link instead.',
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const parsed = customRequestSchema.safeParse({
      customerName,
      phone,
      city,
      furnitureType,
      description,
      dimensions,
      budgetRange,
      referenceImageUrl: sanitizeImageUrl(referenceImageUrl),
    });

    if (!parsed.success) {
      setErrorMsg(
        locale === 'ar'
          ? 'يرجى التأكد من الاسم ورقم الهاتف الصحيح ووصف التصميم (10 أحرف على الأقل).'
          : 'Please check your name, valid Jordan phone number, and design description (min 10 chars).',
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitCustomRequest(parsed.data);
      setConfirmation(res.referenceCode);
      showToast(
        locale === 'ar'
          ? `تم حفظ طلب التصميم الخاص برقم ${res.referenceCode}`
          : `Custom request ${res.referenceCode} saved`,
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
            {locale === 'ar' ? 'تم استلام طلب التصميم الخاص بنجاح' : 'Custom Request Received'}
          </h1>
          <p className="text-sm text-[#6A5B4E] leading-relaxed">
            {locale === 'ar'
              ? 'حُفظ طلبك في قاعدة البيانات وسيقوم فريق منجرة البواب بدراسته والتواصل معك خلال 24 ساعة عمل لتحديد السعر والقياسات.'
              : 'Your request is saved in our database. Our craftsmen will review it and reach out within 24 business hours.'}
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <h1 className="font-display-editorial text-4xl sm:text-5xl font-bold text-[#241B15] leading-tight">
              {locale === 'ar' ? 'اطلب تصميمًا خاصًا' : 'Request Custom Furniture'}
            </h1>
            <p className="text-sm sm:text-base text-[#5A4B3E] leading-relaxed">
              {locale === 'ar'
                ? 'أخبرنا بتفاصيل القطعة التي تحلم بها: نوع الخشب، المقاسات التقريبية، الألوان، وأرفق صورة مرجعية إن وجدت لنعدّ لك عرض سعر دقيق.'
                : 'Share your vision — wood preference, approximate dimensions, finish, and an optional reference image — for a tailored quote.'}
            </p>
          </div>
          <div className="border border-[#E5DCCD] bg-white overflow-hidden">
            <img
              src={WORKSHOP_IMAGE}
              alt="Custom carpentry"
              referrerPolicy="no-referrer"
              className="w-full aspect-[4/3] object-cover"
            />
            <div className="p-5 space-y-1.5 text-xs text-[#6A5B4E]">
              <p className="font-semibold text-[#241B15] text-sm">
                {locale === 'ar' ? 'أخشاب متوفرة للتفصيل' : 'Available Timber Species'}
              </p>
              <p>
                {locale === 'ar'
                  ? 'جوز أمريكي صلب · بلوط أبيض طبيعي · خشب زان مبخّر · دردار طبيعي · قشور خشبية فاخرة'
                  : 'Solid American Walnut · White Oak · Steamed Beech · Natural Ash · Fine Book-matched Veneers'}
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-7 bg-white border border-[#E5DCCD] p-6 sm:p-8 space-y-5">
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
                {locale === 'ar' ? 'نوع الأثاث المطلوب *' : 'Furniture Type *'}
              </label>
              <select
                value={furnitureType}
                onChange={(e) => setFurnitureType(e.target.value)}
                className="w-full h-11 px-3.5 bg-[#FAF7F2] border border-[#D8CEBF] text-sm focus:outline-none focus:border-[#9C7847]"
              >
                {furnitureOptions.map((opt) => (
                  <option key={opt.en} value={locale === 'ar' ? opt.ar : opt.en}>
                    {locale === 'ar' ? opt.ar : opt.en}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3E2A1E] block">
              {locale === 'ar' ? 'وصف التصميم المطلوب بالتفصيل *' : 'Design Description *'}
            </label>
            <textarea
              required
              minLength={10}
              maxLength={2000}
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                locale === 'ar'
                  ? 'اشرح نوع الخشب المفضل، اللون، عدد الأبواب أو الأدراج، أو أي تفاصيل معمارية...'
                  : 'Describe wood species, color tone, door/drawer layout, or architectural details...'
              }
              className="w-full p-3.5 bg-[#FAF7F2] border border-[#D8CEBF] text-sm focus:outline-none focus:border-[#9C7847]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#3E2A1E] block">
                {locale === 'ar' ? 'الأبعاد التقريبية' : 'Approximate Dimensions'}
              </label>
              <input
                type="text"
                maxLength={200}
                value={dimensions}
                onChange={(e) => setDimensions(e.target.value)}
                placeholder={locale === 'ar' ? 'مثال: 320 × 60 × 270 سم' : 'e.g., 320 x 60 x 270 cm'}
                className="w-full h-11 px-3.5 bg-[#FAF7F2] border border-[#D8CEBF] text-sm focus:outline-none focus:border-[#9C7847]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#3E2A1E] block">
                {locale === 'ar' ? 'الميزانية التقديرية (اختياري)' : 'Budget Range in JOD (Optional)'}
              </label>
              <input
                type="text"
                maxLength={120}
                value={budgetRange}
                onChange={(e) => setBudgetRange(e.target.value)}
                placeholder={locale === 'ar' ? 'مثال: 800 – 1,200 د.أ' : 'e.g., 800 – 1,200 JOD'}
                className="w-full h-11 px-3.5 bg-[#FAF7F2] border border-[#D8CEBF] text-sm focus:outline-none focus:border-[#9C7847]"
              />
            </div>
          </div>

          {/* Reference Image */}
          <div className="space-y-2.5 pt-2 border-t border-[#F0EAE0]">
            <label className="text-xs font-semibold text-[#3E2A1E] block">
              {locale === 'ar' ? 'صورة مرجعية للتصميم (اختياري)' : 'Reference Image (Optional)'}
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <label className="inline-flex items-center justify-center gap-2 px-4 h-11 bg-[#F2ECE3] border border-[#D8CEBF] text-xs font-semibold text-[#3E2A1E] hover:bg-[#E8DFD1] cursor-pointer whitespace-nowrap">
                {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
                <span>{locale === 'ar' ? 'رفع صورة من جهازك' : 'Upload Image'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
              <input
                type="url"
                dir="ltr"
                value={referenceImageUrl}
                onChange={(e) => setReferenceImageUrl(e.target.value)}
                placeholder="https://..."
                className="flex-1 h-11 px-3.5 bg-[#FAF7F2] border border-[#D8CEBF] text-sm text-start focus:outline-none focus:border-[#9C7847]"
              />
            </div>
            {uploadNote && <p className="text-xs text-[#6A5B4E]">{uploadNote}</p>}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-12 bg-[#3E2A1E] text-[#FAF7F2] text-sm font-bold hover:bg-[#5C402E] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{locale === 'ar' ? 'إرسال طلب التصميم الخاص' : 'Submit Custom Request'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
