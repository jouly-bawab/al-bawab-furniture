import { useEffect, useState } from 'react';
import { Loader2, RotateCcw, Save, Star } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { DEFAULT_HOMEPAGE_CONTENT } from '../../data/demoCatalog';
import {
  saveHomepageContentAdmin,
  toggleProductFeaturedAdmin,
} from '../../lib/storeService';
import { ButtonTarget, HomepageContent, Product } from '../../types/store';
import { FurnitureArtwork } from '../FurnitureArtwork';
import { ConfirmModal } from './ConfirmModal';
import { SingleImageField } from './ImageManager';

const TARGET_OPTIONS: { value: ButtonTarget; ar: string; en: string }[] = [
  { value: 'custom-request', ar: 'صفحة طلب تفصيل خاص', en: 'Custom Request Page' },
  { value: 'appointments', ar: 'صفحة حجز موعد', en: 'Book Appointment Page' },
  { value: 'shop', ar: 'المتجر (المنتجات الجاهزة)', en: 'Ready-to-Buy Shop' },
  { value: 'about', ar: 'صفحة من نحن', en: 'About Us Page' },
  { value: 'contact', ar: 'صفحة تواصل معنا', en: 'Contact Page' },
];

export function AdminHomepagePanel({
  products,
  onRefresh,
}: {
  products: Product[];
  onRefresh: () => Promise<void>;
}) {
  const { locale, homepage, refreshCatalog, showToast } = useStore();
  const isAr = locale === 'ar';

  const [form, setForm] = useState<HomepageContent>(() => ({
    ...DEFAULT_HOMEPAGE_CONTENT,
    ...(homepage || {}),
  }));
  const [saving, setSaving] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  useEffect(() => {
    setForm({
      ...DEFAULT_HOMEPAGE_CONTENT,
      ...(homepage || {}),
    });
  }, [homepage]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveHomepageContentAdmin(form);
      await refreshCatalog();
      showToast(
        isAr
          ? 'تم حفظ محتوى الصفحة الرئيسية وتحديث الموقع مباشرة'
          : 'Homepage content saved and published live',
        'success',
      );
    } catch {
      showToast(
        isAr ? 'تعذر حفظ محتوى الصفحة الرئيسية.' : 'Failed to save homepage content.',
        'error',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFeatured = async (p: Product) => {
    setTogglingId(p.id);
    try {
      await toggleProductFeaturedAdmin(p.id, !p.isFeatured);
      await onRefresh();
      await refreshCatalog();
      showToast(
        isAr
          ? !p.isFeatured
            ? 'تمت إضافة المنتج إلى المميزة'
            : 'تمت إزالة المنتج من المميزة'
          : !p.isFeatured
            ? 'Product marked as featured'
            : 'Removed from featured',
        'success',
      );
    } catch {
      showToast(isAr ? 'تعذر التحديث' : 'Update failed', 'error');
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Top Action Bar */}
      <div className="bg-white border border-[#E5DCCD] p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-[#241B15]">
            {isAr ? 'محرر محتوى الصفحة الرئيسية المباشر' : 'Live Homepage Content Editor'}
          </h3>
          <p className="text-xs text-[#6A5B4E]">
            {isAr
              ? 'أي تعديل هنا يُحفظ في قاعدة البيانات (Firestore) وينعكس مباشرة على الموقع باللغتين العربية والإنجليزية. يمكنك لصق رابط صورة مباشر (https://) مع معاينة فورية أو الاختيار من مكتبة الصور.'
              : 'Changes persist directly in Firestore for both Arabic and English views. Paste any direct https:// image URL to preview instantly, or pick from the built-in Workshop Library.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="h-9 px-3.5 border border-[#C9BBAA] text-xs font-semibold text-[#3E2A1E] hover:bg-[#F4EEE4] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isAr ? 'استعادة الافتراضي' : 'Load Defaults'}</span>
          </button>
          <button
            type="submit"
            disabled={saving}
            className="h-9 px-5 bg-[#3E2A1E] text-[#FAF7F2] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#523929] cursor-pointer disabled:opacity-60"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>{isAr ? 'حفظ ونشر التعديلات' : 'Save & Publish'}</span>
          </button>
        </div>
      </div>

      {/* 1. Hero Section */}
      <section className="bg-white border border-[#E5DCCD] p-5 space-y-4">
        <h4 className="text-sm font-bold text-[#241B15] border-b border-[#EFE8DC] pb-2">
          {isAr ? '1. الواجهة الرئيسية (Hero)' : '1. Hero Section'}
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#3E2A1E] mb-1">
              {isAr ? 'العنوان الرئيسي (عربي)' : 'Hero Title (Arabic)'}
            </label>
            <input
              value={form.heroTitleAr}
              onChange={(e) => setForm({ ...form, heroTitleAr: e.target.value })}
              className="w-full h-10 px-3 border border-[#D8CEBF] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3E2A1E] mb-1">
              {isAr ? 'العنوان الرئيسي (إنجليزي)' : 'Hero Title (English)'}
            </label>
            <input
              dir="ltr"
              value={form.heroTitleEn}
              onChange={(e) => setForm({ ...form, heroTitleEn: e.target.value })}
              className="w-full h-10 px-3 border border-[#D8CEBF] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3E2A1E] mb-1">
              {isAr ? 'الوصف الفرعي (عربي)' : 'Hero Subtitle (Arabic)'}
            </label>
            <textarea
              rows={3}
              value={form.heroSubtitleAr}
              onChange={(e) => setForm({ ...form, heroSubtitleAr: e.target.value })}
              className="w-full p-3 border border-[#D8CEBF] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3E2A1E] mb-1">
              {isAr ? 'الوصف الفرعي (إنجليزي)' : 'Hero Subtitle (English)'}
            </label>
            <textarea
              rows={3}
              dir="ltr"
              value={form.heroSubtitleEn}
              onChange={(e) => setForm({ ...form, heroSubtitleEn: e.target.value })}
              className="w-full p-3 border border-[#D8CEBF] text-xs"
            />
          </div>
        </div>

        <SingleImageField
          label={isAr ? 'صورة الواجهة الرئيسية (Hero)' : 'Hero Background Image'}
          value={form.heroImageUrl}
          onChange={(url) => setForm({ ...form, heroImageUrl: url })}
          folder="homepage"
          artworkFallback="sofa-living"
          allowFileUpload={false}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#EFE8DC]">
          <div>
            <label className="block text-[11px] font-semibold text-[#3E2A1E] mb-1">
              {isAr ? 'الزر الأساسي (عربي)' : 'Primary Button (AR)'}
            </label>
            <input
              value={form.heroPrimaryBtnAr}
              onChange={(e) => setForm({ ...form, heroPrimaryBtnAr: e.target.value })}
              className="w-full h-9 px-3 border border-[#D8CEBF] text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#3E2A1E] mb-1">
              {isAr ? 'الزر الأساسي (إنجليزي)' : 'Primary Button (EN)'}
            </label>
            <input
              dir="ltr"
              value={form.heroPrimaryBtnEn}
              onChange={(e) => setForm({ ...form, heroPrimaryBtnEn: e.target.value })}
              className="w-full h-9 px-3 border border-[#D8CEBF] text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#3E2A1E] mb-1">
              {isAr ? 'وجهة الزر الأساسي' : 'Primary Target'}
            </label>
            <select
              value={form.heroPrimaryTarget}
              onChange={(e) =>
                setForm({ ...form, heroPrimaryTarget: e.target.value as ButtonTarget })
              }
              className="w-full h-9 px-2.5 border border-[#D8CEBF] text-xs bg-white"
            >
              {TARGET_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {isAr ? opt.ar : opt.en}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#3E2A1E] mb-1">
              {isAr ? 'الزر الثانوي (عربي)' : 'Secondary Button (AR)'}
            </label>
            <input
              value={form.heroSecondaryBtnAr}
              onChange={(e) => setForm({ ...form, heroSecondaryBtnAr: e.target.value })}
              className="w-full h-9 px-3 border border-[#D8CEBF] text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#3E2A1E] mb-1">
              {isAr ? 'الزر الثانوي (إنجليزي)' : 'Secondary Button (EN)'}
            </label>
            <input
              dir="ltr"
              value={form.heroSecondaryBtnEn}
              onChange={(e) => setForm({ ...form, heroSecondaryBtnEn: e.target.value })}
              className="w-full h-9 px-3 border border-[#D8CEBF] text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#3E2A1E] mb-1">
              {isAr ? 'وجهة الزر الثانوي' : 'Secondary Target'}
            </label>
            <select
              value={form.heroSecondaryTarget}
              onChange={(e) =>
                setForm({ ...form, heroSecondaryTarget: e.target.value as ButtonTarget })
              }
              className="w-full h-9 px-2.5 border border-[#D8CEBF] text-xs bg-white"
            >
              {TARGET_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {isAr ? opt.ar : opt.en}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* 2. Promotional Banner */}
      <section className="bg-white border border-[#E5DCCD] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE8DC] pb-2">
          <h4 className="text-sm font-bold text-[#241B15]">
            {isAr ? '2. البنر الترويجي' : '2. Promotional Banner'}
          </h4>
          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#3E2A1E] cursor-pointer">
            <input
              type="checkbox"
              checked={form.promoBannerEnabled}
              onChange={(e) => setForm({ ...form, promoBannerEnabled: e.target.checked })}
              className="accent-[#3E2A1E]"
            />
            <span>{isAr ? 'تفعيل وإظهار البنر في الصفحة الرئيسية' : 'Show Promo Banner'}</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            placeholder={isAr ? 'عنوان البنر (عربي)' : 'Banner Title (AR)'}
            value={form.promoBannerTitleAr}
            onChange={(e) => setForm({ ...form, promoBannerTitleAr: e.target.value })}
            className="h-10 px-3 border border-[#D8CEBF] text-xs"
          />
          <input
            dir="ltr"
            placeholder={isAr ? 'عنوان البنر (إنجليزي)' : 'Banner Title (EN)'}
            value={form.promoBannerTitleEn}
            onChange={(e) => setForm({ ...form, promoBannerTitleEn: e.target.value })}
            className="h-10 px-3 border border-[#D8CEBF] text-xs"
          />
          <textarea
            rows={2}
            placeholder={isAr ? 'وصف البنر (عربي)' : 'Banner Description (AR)'}
            value={form.promoBannerDescAr}
            onChange={(e) => setForm({ ...form, promoBannerDescAr: e.target.value })}
            className="p-3 border border-[#D8CEBF] text-xs"
          />
          <textarea
            rows={2}
            dir="ltr"
            placeholder={isAr ? 'وصف البنر (إنجليزي)' : 'Banner Description (EN)'}
            value={form.promoBannerDescEn}
            onChange={(e) => setForm({ ...form, promoBannerDescEn: e.target.value })}
            className="p-3 border border-[#D8CEBF] text-xs"
          />
        </div>

        <SingleImageField
          label={isAr ? 'صورة البنر الترويجي' : 'Promo Banner Image'}
          value={form.promoBannerImageUrl}
          onChange={(url) => setForm({ ...form, promoBannerImageUrl: url })}
          folder="homepage"
          artworkFallback="gift-birdhouse"
          allowFileUpload={false}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            placeholder={isAr ? 'نص الزر (عربي)' : 'Button Label (AR)'}
            value={form.promoBannerBtnAr}
            onChange={(e) => setForm({ ...form, promoBannerBtnAr: e.target.value })}
            className="h-9 px-3 border border-[#D8CEBF] text-xs"
          />
          <input
            dir="ltr"
            placeholder={isAr ? 'نص الزر (إنجليزي)' : 'Button Label (EN)'}
            value={form.promoBannerBtnEn}
            onChange={(e) => setForm({ ...form, promoBannerBtnEn: e.target.value })}
            className="h-9 px-3 border border-[#D8CEBF] text-xs"
          />
          <select
            value={form.promoBannerTarget}
            onChange={(e) =>
              setForm({ ...form, promoBannerTarget: e.target.value as ButtonTarget })
            }
            className="h-9 px-2.5 border border-[#D8CEBF] text-xs bg-white"
          >
            {TARGET_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {isAr ? opt.ar : opt.en}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* 3. Custom & Ready-to-Buy Sections */}
      <section className="bg-white border border-[#E5DCCD] p-5 space-y-4">
        <h4 className="text-sm font-bold text-[#241B15] border-b border-[#EFE8DC] pb-2">
          {isAr
            ? '3. نصوص قسمي التفصيل والمنتجات الجاهزة'
            : '3. Custom Furniture & Ready-to-Buy Sections'}
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            placeholder={isAr ? 'عنوان فرعي لقسم التفصيل (عربي)' : 'Custom Eyebrow (AR)'}
            value={form.customSectionEyebrowAr}
            onChange={(e) => setForm({ ...form, customSectionEyebrowAr: e.target.value })}
            className="h-9 px-3 border border-[#D8CEBF] text-xs"
          />
          <input
            dir="ltr"
            placeholder={isAr ? 'عنوان فرعي لقسم التفصيل (إنجليزي)' : 'Custom Eyebrow (EN)'}
            value={form.customSectionEyebrowEn}
            onChange={(e) => setForm({ ...form, customSectionEyebrowEn: e.target.value })}
            className="h-9 px-3 border border-[#D8CEBF] text-xs"
          />
          <input
            placeholder={isAr ? 'عنوان قسم التفصيل (عربي)' : 'Custom Title (AR)'}
            value={form.customSectionTitleAr}
            onChange={(e) => setForm({ ...form, customSectionTitleAr: e.target.value })}
            className="h-9 px-3 border border-[#D8CEBF] text-xs"
          />
          <input
            dir="ltr"
            placeholder={isAr ? 'عنوان قسم التفصيل (إنجليزي)' : 'Custom Title (EN)'}
            value={form.customSectionTitleEn}
            onChange={(e) => setForm({ ...form, customSectionTitleEn: e.target.value })}
            className="h-9 px-3 border border-[#D8CEBF] text-xs"
          />
          <textarea
            rows={2}
            placeholder={isAr ? 'وصف قسم التفصيل (عربي)' : 'Custom Desc (AR)'}
            value={form.customSectionDescAr}
            onChange={(e) => setForm({ ...form, customSectionDescAr: e.target.value })}
            className="p-3 border border-[#D8CEBF] text-xs"
          />
          <textarea
            rows={2}
            dir="ltr"
            placeholder={isAr ? 'وصف قسم التفصيل (إنجليزي)' : 'Custom Desc (EN)'}
            value={form.customSectionDescEn}
            onChange={(e) => setForm({ ...form, customSectionDescEn: e.target.value })}
            className="p-3 border border-[#D8CEBF] text-xs"
          />
        </div>

        <SingleImageField
          label={
            isAr
              ? 'صورة عرض اختيارية لقسم التفصيل حسب الطلب'
              : 'Optional Banner Image for Custom Furniture Section'
          }
          value={form.customSectionImageUrl}
          onChange={(url) => setForm({ ...form, customSectionImageUrl: url })}
          folder="homepage"
          artworkFallback="kitchen-walnut"
          allowFileUpload={false}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#EFE8DC]">
          <input
            placeholder={isAr ? 'عنوان فرعي للمنتجات الجاهزة (عربي)' : 'Ready Eyebrow (AR)'}
            value={form.readySectionEyebrowAr}
            onChange={(e) => setForm({ ...form, readySectionEyebrowAr: e.target.value })}
            className="h-9 px-3 border border-[#D8CEBF] text-xs"
          />
          <input
            dir="ltr"
            placeholder={isAr ? 'عنوان فرعي للمنتجات الجاهزة (إنجليزي)' : 'Ready Eyebrow (EN)'}
            value={form.readySectionEyebrowEn}
            onChange={(e) => setForm({ ...form, readySectionEyebrowEn: e.target.value })}
            className="h-9 px-3 border border-[#D8CEBF] text-xs"
          />
          <input
            placeholder={isAr ? 'عنوان قسم المنتجات الجاهزة (عربي)' : 'Ready Title (AR)'}
            value={form.readySectionTitleAr}
            onChange={(e) => setForm({ ...form, readySectionTitleAr: e.target.value })}
            className="h-9 px-3 border border-[#D8CEBF] text-xs"
          />
          <input
            dir="ltr"
            placeholder={isAr ? 'عنوان قسم المنتجات الجاهزة (إنجليزي)' : 'Ready Title (EN)'}
            value={form.readySectionTitleEn}
            onChange={(e) => setForm({ ...form, readySectionTitleEn: e.target.value })}
            className="h-9 px-3 border border-[#D8CEBF] text-xs"
          />
          <textarea
            rows={2}
            placeholder={isAr ? 'وصف قسم المنتجات الجاهزة (عربي)' : 'Ready Desc (AR)'}
            value={form.readySectionDescAr}
            onChange={(e) => setForm({ ...form, readySectionDescAr: e.target.value })}
            className="p-3 border border-[#D8CEBF] text-xs"
          />
          <textarea
            rows={2}
            dir="ltr"
            placeholder={isAr ? 'وصف قسم المنتجات الجاهزة (إنجليزي)' : 'Ready Desc (EN)'}
            value={form.readySectionDescEn}
            onChange={(e) => setForm({ ...form, readySectionDescEn: e.target.value })}
            className="p-3 border border-[#D8CEBF] text-xs"
          />
        </div>
      </section>

      {/* 4. About Section & Contact Strip */}
      <section className="bg-white border border-[#E5DCCD] p-5 space-y-4">
        <h4 className="text-sm font-bold text-[#241B15] border-b border-[#EFE8DC] pb-2">
          {isAr ? '4. قسم من نحن وشريط التواصل' : '4. About Section & Contact Strip'}
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            placeholder={isAr ? 'عنوان فرعي (عربي)' : 'About Eyebrow (AR)'}
            value={form.aboutEyebrowAr}
            onChange={(e) => setForm({ ...form, aboutEyebrowAr: e.target.value })}
            className="h-9 px-3 border border-[#D8CEBF] text-xs"
          />
          <input
            dir="ltr"
            placeholder={isAr ? 'عنوان فرعي (إنجليزي)' : 'About Eyebrow (EN)'}
            value={form.aboutEyebrowEn}
            onChange={(e) => setForm({ ...form, aboutEyebrowEn: e.target.value })}
            className="h-9 px-3 border border-[#D8CEBF] text-xs"
          />
          <input
            placeholder={isAr ? 'عنوان من نحن (عربي)' : 'About Title (AR)'}
            value={form.aboutTitleAr}
            onChange={(e) => setForm({ ...form, aboutTitleAr: e.target.value })}
            className="h-9 px-3 border border-[#D8CEBF] text-xs"
          />
          <input
            dir="ltr"
            placeholder={isAr ? 'عنوان من نحن (إنجليزي)' : 'About Title (EN)'}
            value={form.aboutTitleEn}
            onChange={(e) => setForm({ ...form, aboutTitleEn: e.target.value })}
            className="h-9 px-3 border border-[#D8CEBF] text-xs"
          />
          <textarea
            rows={3}
            placeholder={isAr ? 'نص من نحن (عربي)' : 'About Description (AR)'}
            value={form.aboutDescAr}
            onChange={(e) => setForm({ ...form, aboutDescAr: e.target.value })}
            className="p-3 border border-[#D8CEBF] text-xs"
          />
          <textarea
            rows={3}
            dir="ltr"
            placeholder={isAr ? 'نص من نحن (إنجليزي)' : 'About Description (EN)'}
            value={form.aboutDescEn}
            onChange={(e) => setForm({ ...form, aboutDescEn: e.target.value })}
            className="p-3 border border-[#D8CEBF] text-xs"
          />
        </div>

        <SingleImageField
          label={isAr ? 'صورة قسم من نحن / الورشة' : 'About / Workshop Image'}
          value={form.aboutImageUrl}
          onChange={(url) => setForm({ ...form, aboutImageUrl: url })}
          folder="homepage"
          artworkFallback="coffee-table"
          allowFileUpload={false}
        />

        {/* Quality Section (About Page) */}
        <div className="pt-5 mt-2 border-t border-[#E5DCCD] space-y-4">
          <div>
            <h5 className="text-xs font-bold text-[#241B15]">
              {isAr
                ? 'قسم الجودة في صفحة من نحن (الجودة تبدأ من التفاصيل)'
                : 'About Page — Quality Section'}
            </h5>
            <p className="text-[11px] text-[#6A5B4E] mt-0.5">
              {isAr
                ? 'يتحكم هذا القسم بالكتلة المميزة لعرض جودة الخامات والتصنيع والتشطيب داخل صفحة عن منجرة البواب.'
                : 'Controls the dedicated woodworking craftsmanship and quality showcase on the About page.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-[#3E2A1E] mb-1">
                {isAr ? 'العنوان الفرعي للجودة (عربي)' : 'Quality Eyebrow (Arabic)'}
              </label>
              <input
                value={form.qualityEyebrowAr ?? ''}
                onChange={(e) => setForm({ ...form, qualityEyebrowAr: e.target.value })}
                className="w-full h-9 px-3 border border-[#D8CEBF] text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#3E2A1E] mb-1">
                {isAr ? 'العنوان الفرعي للجودة (إنجليزي)' : 'Quality Eyebrow (English)'}
              </label>
              <input
                dir="ltr"
                value={form.qualityEyebrowEn ?? ''}
                onChange={(e) => setForm({ ...form, qualityEyebrowEn: e.target.value })}
                className="w-full h-9 px-3 border border-[#D8CEBF] text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#3E2A1E] mb-1">
                {isAr ? 'عنوان قسم الجودة (عربي)' : 'Quality Heading (Arabic)'}
              </label>
              <input
                value={form.qualityTitleAr ?? ''}
                onChange={(e) => setForm({ ...form, qualityTitleAr: e.target.value })}
                className="w-full h-9 px-3 border border-[#D8CEBF] text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#3E2A1E] mb-1">
                {isAr ? 'عنوان قسم الجودة (إنجليزي)' : 'Quality Heading (English)'}
              </label>
              <input
                dir="ltr"
                value={form.qualityTitleEn ?? ''}
                onChange={(e) => setForm({ ...form, qualityTitleEn: e.target.value })}
                className="w-full h-9 px-3 border border-[#D8CEBF] text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#3E2A1E] mb-1">
                {isAr ? 'نص قسم الجودة (عربي)' : 'Quality Description (Arabic)'}
              </label>
              <textarea
                rows={4}
                value={form.qualityDescAr ?? ''}
                onChange={(e) => setForm({ ...form, qualityDescAr: e.target.value })}
                className="w-full p-3 border border-[#D8CEBF] text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#3E2A1E] mb-1">
                {isAr ? 'نص قسم الجودة (إنجليزي)' : 'Quality Description (English)'}
              </label>
              <textarea
                rows={4}
                dir="ltr"
                value={form.qualityDescEn ?? ''}
                onChange={(e) => setForm({ ...form, qualityDescEn: e.target.value })}
                className="w-full p-3 border border-[#D8CEBF] text-xs"
              />
            </div>
          </div>

          <SingleImageField
            label={
              isAr
                ? 'صورة تفاصيل النجارة والجودة (صفحة من نحن)'
                : 'Quality Craftsmanship Photography (About Page)'
            }
            value={form.qualityImageUrl ?? ''}
            onChange={(url) => setForm({ ...form, qualityImageUrl: url })}
            folder="homepage"
            artworkFallback="coffee-table"
            allowFileUpload={false}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#EFE8DC]">
          <input
            placeholder={isAr ? 'عنوان شريط التواصل (عربي)' : 'Contact Strip Title (AR)'}
            value={form.contactStripTitleAr}
            onChange={(e) => setForm({ ...form, contactStripTitleAr: e.target.value })}
            className="h-9 px-3 border border-[#D8CEBF] text-xs"
          />
          <input
            dir="ltr"
            placeholder={isAr ? 'عنوان شريط التواصل (إنجليزي)' : 'Contact Strip Title (EN)'}
            value={form.contactStripTitleEn}
            onChange={(e) => setForm({ ...form, contactStripTitleEn: e.target.value })}
            className="h-9 px-3 border border-[#D8CEBF] text-xs"
          />
          <input
            placeholder={isAr ? 'وصف شريط التواصل (عربي)' : 'Contact Strip Desc (AR)'}
            value={form.contactStripDescAr}
            onChange={(e) => setForm({ ...form, contactStripDescAr: e.target.value })}
            className="h-9 px-3 border border-[#D8CEBF] text-xs"
          />
          <input
            dir="ltr"
            placeholder={isAr ? 'وصف شريط التواصل (إنجليزي)' : 'Contact Strip Desc (EN)'}
            value={form.contactStripDescEn}
            onChange={(e) => setForm({ ...form, contactStripDescEn: e.target.value })}
            className="h-9 px-3 border border-[#D8CEBF] text-xs"
          />
        </div>
      </section>

      {/* 5. Featured Products Quick Toggle */}
      <section className="bg-white border border-[#E5DCCD] p-5 space-y-4">
        <div className="border-b border-[#EFE8DC] pb-2">
          <h4 className="text-sm font-bold text-[#241B15]">
            {isAr ? '5. المنتجات المميزة في الصفحة الرئيسية' : '5. Featured Homepage Products'}
          </h4>
          <p className="text-xs text-[#6A5B4E]">
            {isAr
              ? 'اضغط على أي منتج لتفعيل أو إلغاء ظهوره ضمن المنتجات المميزة في الصفحة الرئيسية.'
              : 'Click any product below to toggle its featured status on the homepage.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {products
            .filter((p) => p.isActive)
            .slice(0, 30)
            .map((p) => (
              <button
                key={p.id}
                type="button"
                disabled={togglingId === p.id}
                onClick={() => handleToggleFeatured(p)}
                className={`p-2.5 border text-start flex items-center gap-3 transition-colors cursor-pointer disabled:opacity-50 ${
                  p.isFeatured
                    ? 'bg-[#F8F1E5] border-[#9C7847]'
                    : 'bg-[#FAF7F2] border-[#E5DCCD] hover:border-[#C9BBAA]'
                }`}
              >
                <div className="w-11 h-11 shrink-0 overflow-hidden bg-[#EFE8DC] border border-[#E5DCCD]">
                  <FurnitureArtwork
                    artworkKey={p.artworkKey}
                    imageUrl={p.images?.[0]}
                    alt={isAr ? p.nameAr : p.nameEn}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#241B15] truncate">
                    {isAr ? p.nameAr : p.nameEn}
                  </p>
                  <p className="text-[11px] text-[#7D6C5D] truncate">{p.categoryNameAr}</p>
                </div>
                <Star
                  className={`w-4 h-4 shrink-0 ${
                    p.isFeatured ? 'fill-[#9C7847] text-[#9C7847]' : 'text-[#C9BBAA]'
                  }`}
                />
              </button>
            ))}
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="h-11 px-7 bg-[#3E2A1E] text-[#FAF7F2] text-sm font-bold inline-flex items-center gap-2 hover:bg-[#523929] cursor-pointer disabled:opacity-60"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{isAr ? 'حفظ ونشر الصفحة الرئيسية' : 'Save & Publish Homepage'}</span>
        </button>
      </div>

      <ConfirmModal
        open={resetOpen}
        title={isAr ? 'استعادة النصوص الافتراضية' : 'Restore Default Content'}
        message={
          isAr
            ? 'سيتم ملء الحقول بالنصوص والصور الافتراضية لمنجرة البواب (تأسست منجرة البواب عام 2006.). لن تُحفظ في الموقع إلا بعد الضغط على زر "حفظ ونشر".'
            : 'This loads the default Al-Bawab Furniture (Established in 2006.) copy and photos into the form. Changes are not published until you click Save & Publish.'
        }
        variant="primary"
        confirmLabel={isAr ? 'تعبئة الافتراضي' : 'Load Defaults'}
        onCancel={() => setResetOpen(false)}
        onConfirm={() => {
          setForm(DEFAULT_HOMEPAGE_CONTENT);
          setResetOpen(false);
        }}
      />
    </form>
  );
}
