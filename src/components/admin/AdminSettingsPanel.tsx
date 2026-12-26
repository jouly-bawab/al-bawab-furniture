import { useEffect, useState } from 'react';
import { Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { OFFICIAL_ESTABLISHED_YEAR } from '../../data/demoCatalog';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../../lib/firebase';
import { getText } from '../../lib/i18n';
import {
  addAdminUserRecord,
  removeAdminUserRecord,
  saveStoreSettingsAdmin,
} from '../../lib/storeService';
import { AdminUserRecord, StoreSettings } from '../../types/store';
import { ConfirmModal } from './ConfirmModal';

export function AdminSettingsPanel({
  settings,
  admins,
  onRefresh,
}: {
  settings: StoreSettings;
  admins: AdminUserRecord[];
  onRefresh: () => Promise<void>;
}) {
  const { locale, refreshCatalog, showToast } = useStore();
  const isAr = locale === 'ar';
  const t = getText(locale);

  const [form, setForm] = useState<StoreSettings>({
    ...settings,
    establishedYear: settings.establishedYear || OFFICIAL_ESTABLISHED_YEAR,
    facebookUrl: settings.facebookUrl || '',
    instagramUrl: settings.instagramUrl || '',
    tiktokUrl: settings.tiktokUrl || '',
    footerNoteAr: settings.footerNoteAr || '',
    footerNoteEn: settings.footerNoteEn || '',
  });
  const [saving, setSaving] = useState(false);

  const [newUid, setNewUid] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [removeAdminTarget, setRemoveAdminTarget] = useState<AdminUserRecord | null>(null);
  const [removingAdmin, setRemovingAdmin] = useState(false);

  useEffect(() => {
    setForm({
      ...settings,
      establishedYear: settings.establishedYear || OFFICIAL_ESTABLISHED_YEAR,
      facebookUrl: settings.facebookUrl || '',
      instagramUrl: settings.instagramUrl || '',
      tiktokUrl: settings.tiktokUrl || '',
      footerNoteAr: settings.footerNoteAr || '',
      footerNoteEn: settings.footerNoteEn || '',
    });
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveStoreSettingsAdmin(form);
      await Promise.all([onRefresh(), refreshCatalog()]);
      showToast(
        isAr ? 'تم حفظ إعدادات المتجر بنجاح' : 'Store settings saved',
        'success',
      );
    } catch {
      showToast(t.errors.generic, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUid.trim() || !newEmail.trim()) return;
    try {
      await addAdminUserRecord({
        uid: newUid.trim(),
        email: newEmail.trim(),
        displayName: newName.trim() || newEmail.trim(),
        role: 'ADMIN',
      });
      setNewUid('');
      setNewEmail('');
      setNewName('');
      await onRefresh();
      showToast(isAr ? 'تمت إضافة المشرف بنجاح' : 'Admin added', 'success');
    } catch {
      showToast(t.errors.generic, 'error');
    }
  };

  const handleConfirmRemoveAdmin = async () => {
    if (!removeAdminTarget) return;
    setRemovingAdmin(true);
    try {
      await removeAdminUserRecord(removeAdminTarget.id);
      await onRefresh();
      showToast(isAr ? 'تمت إزالة صلاحية المشرف' : 'Admin removed', 'success');
      setRemoveAdminTarget(null);
    } catch {
      showToast(t.errors.generic, 'error');
    } finally {
      setRemovingAdmin(false);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSave} className="space-y-6">
        {/* 1. Identity & Contact */}
        <section className="bg-white border border-[#E5DCCD] p-6 space-y-4">
          <h3 className="text-base font-bold text-[#241B15] border-b border-[#EFE8DC] pb-3">
            {isAr ? 'الهوية ومعلومات التواصل الرسمية' : 'Official Business Identity & Contact'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold block mb-1">
                {isAr ? 'اسم المنجرة (عربي)' : 'Business Name (AR)'}
              </label>
              <input
                value={form.storeNameAr}
                onChange={(e) => setForm({ ...form, storeNameAr: e.target.value })}
                className="w-full h-10 px-3 border border-[#D8CEBF] text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">
                {isAr ? 'اسم المنجرة (إنجليزي)' : 'Business Name (EN)'}
              </label>
              <input
                dir="ltr"
                value={form.storeNameEn}
                onChange={(e) => setForm({ ...form, storeNameEn: e.target.value })}
                className="w-full h-10 px-3 border border-[#D8CEBF] text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">
                {isAr ? 'سنة التأسيس' : 'Established Year'}
              </label>
              <input
                dir="ltr"
                value={form.establishedYear || '2006'}
                onChange={(e) => setForm({ ...form, establishedYear: e.target.value })}
                className="w-full h-10 px-3 border border-[#D8CEBF] text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">
                {isAr ? 'رقم الهاتف الرسمي' : 'Official Phone'}
              </label>
              <input
                dir="ltr"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full h-10 px-3 border border-[#D8CEBF] text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">
                {isAr ? 'رقم واتساب' : 'WhatsApp'}
              </label>
              <input
                dir="ltr"
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                className="w-full h-10 px-3 border border-[#D8CEBF] text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">
                {isAr ? 'البريد الإلكتروني' : 'Email'}
              </label>
              <input
                type="email"
                dir="ltr"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full h-10 px-3 border border-[#D8CEBF] text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">
                {isAr ? 'الموقع / العنوان (عربي)' : 'Location (AR)'}
              </label>
              <input
                value={form.addressAr}
                onChange={(e) => setForm({ ...form, addressAr: e.target.value })}
                className="w-full h-10 px-3 border border-[#D8CEBF] text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">
                {isAr ? 'الموقع / العنوان (إنجليزي)' : 'Location (EN)'}
              </label>
              <input
                dir="ltr"
                value={form.addressEn}
                onChange={(e) => setForm({ ...form, addressEn: e.target.value })}
                className="w-full h-10 px-3 border border-[#D8CEBF] text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">
                {isAr ? 'ساعات العمل (عربي)' : 'Working Hours (AR)'}
              </label>
              <input
                value={form.hoursAr}
                onChange={(e) => setForm({ ...form, hoursAr: e.target.value })}
                className="w-full h-10 px-3 border border-[#D8CEBF] text-xs"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="text-xs font-semibold block mb-1">
                {isAr ? 'ساعات العمل (إنجليزي)' : 'Working Hours (EN)'}
              </label>
              <input
                dir="ltr"
                value={form.hoursEn}
                onChange={(e) => setForm({ ...form, hoursEn: e.target.value })}
                className="w-full h-10 px-3 border border-[#D8CEBF] text-xs"
              />
            </div>
          </div>
        </section>

        {/* 2. Delivery & Footer */}
        <section className="bg-white border border-[#E5DCCD] p-6 space-y-4">
          <h3 className="text-base font-bold text-[#241B15] border-b border-[#EFE8DC] pb-3">
            {isAr ? 'إعدادات التوصيل والتذييل (Footer)' : 'Delivery & Footer Settings'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold block mb-1">
                {isAr ? 'رسوم التوصيل (د.أ)' : 'Delivery Fee (JOD)'}
              </label>
              <input
                type="number"
                min={0}
                value={form.deliveryFee}
                onChange={(e) => setForm({ ...form, deliveryFee: Number(e.target.value) })}
                className="w-full h-10 px-3 border border-[#D8CEBF] text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">
                {isAr ? 'حد التوصيل المجاني (د.أ)' : 'Free Delivery Threshold (JOD)'}
              </label>
              <input
                type="number"
                min={0}
                value={form.freeDeliveryThreshold}
                onChange={(e) =>
                  setForm({ ...form, freeDeliveryThreshold: Number(e.target.value) })
                }
                className="w-full h-10 px-3 border border-[#D8CEBF] text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">
                {isAr ? 'ملاحظة التوصيل (عربي)' : 'Delivery Note (AR)'}
              </label>
              <textarea
                rows={2}
                value={form.deliveryNoteAr}
                onChange={(e) => setForm({ ...form, deliveryNoteAr: e.target.value })}
                className="w-full p-2.5 border border-[#D8CEBF] text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">
                {isAr ? 'ملاحظة التوصيل (إنجليزي)' : 'Delivery Note (EN)'}
              </label>
              <textarea
                rows={2}
                dir="ltr"
                value={form.deliveryNoteEn}
                onChange={(e) => setForm({ ...form, deliveryNoteEn: e.target.value })}
                className="w-full p-2.5 border border-[#D8CEBF] text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">
                {isAr ? 'نص التذييل (عربي)' : 'Footer Text (AR)'}
              </label>
              <textarea
                rows={2}
                value={form.footerNoteAr || ''}
                onChange={(e) => setForm({ ...form, footerNoteAr: e.target.value })}
                placeholder="تأسست منجرة البواب عام 2006."
                className="w-full p-2.5 border border-[#D8CEBF] text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">
                {isAr ? 'نص التذييل (إنجليزي)' : 'Footer Text (EN)'}
              </label>
              <textarea
                rows={2}
                dir="ltr"
                value={form.footerNoteEn || ''}
                onChange={(e) => setForm({ ...form, footerNoteEn: e.target.value })}
                placeholder="Established in 2006."
                className="w-full p-2.5 border border-[#D8CEBF] text-xs"
              />
            </div>
          </div>
        </section>

        {/* 3. Social Media Links */}
        <section className="bg-white border border-[#E5DCCD] p-6 space-y-4">
          <h3 className="text-base font-bold text-[#241B15] border-b border-[#EFE8DC] pb-3">
            {isAr ? 'روابط التواصل الاجتماعي (HTTPS)' : 'Social Media Links (HTTPS)'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold block mb-1">Facebook</label>
              <input
                type="url"
                dir="ltr"
                placeholder="https://facebook.com/..."
                value={form.facebookUrl || ''}
                onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
                className="w-full h-10 px-3 border border-[#D8CEBF] text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Instagram</label>
              <input
                type="url"
                dir="ltr"
                placeholder="https://instagram.com/..."
                value={form.instagramUrl || ''}
                onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
                className="w-full h-10 px-3 border border-[#D8CEBF] text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">TikTok</label>
              <input
                type="url"
                dir="ltr"
                placeholder="https://tiktok.com/@..."
                value={form.tiktokUrl || ''}
                onChange={(e) => setForm({ ...form, tiktokUrl: e.target.value })}
                className="w-full h-10 px-3 border border-[#D8CEBF] text-xs"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="h-10 px-6 bg-[#3E2A1E] text-[#FAF7F2] text-xs font-bold inline-flex items-center gap-2 hover:bg-[#523929] cursor-pointer disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{isAr ? 'حفظ جميع الإعدادات' : 'Save All Settings'}</span>
            </button>
          </div>
        </section>
      </form>

      {/* Admin Users Registry */}
      <div className="bg-white border border-[#E5DCCD] p-6 space-y-4">
        <h3 className="text-base font-bold text-[#241B15] border-b border-[#EFE8DC] pb-3">
          {isAr
            ? 'المشرفون المصرح لهم (adminUsers)'
            : 'Authorized Administrators (adminUsers)'}
        </h3>
        <p className="text-xs text-[#6A5B4E]">
          {isAr
            ? `المشرف الرئيسي الموثّق في قواعد الأمان: ${BOOTSTRAPPED_ADMIN_EMAIL}`
            : `Primary owner email verified in Firestore Rules: ${BOOTSTRAPPED_ADMIN_EMAIL}`}
        </p>

        <div className="divide-y divide-[#EFE8DC] border border-[#EAE2D6]">
          {admins.length === 0 ? (
            <p className="p-4 text-xs text-[#7D6C5D]">
              {isAr
                ? 'لا يوجد مشرفون إضافيون مسجلون بعد (المشرف الرئيسي يملك الصلاحية دائماً).'
                : 'No additional admins registered yet (the primary owner always has access).'}
            </p>
          ) : (
            admins.map((a) => (
              <div key={a.id} className="p-3 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <p className="font-semibold text-[#241B15] truncate">{a.displayName}</p>
                  <p className="text-[#6A5B4E] truncate" dir="ltr">
                    {a.email} · {a.id}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setRemoveAdminTarget(a)}
                  className="p-2 text-[#8C2D2D] hover:bg-[#FBECEC] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleAddAdmin} className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
          <input
            required
            dir="ltr"
            value={newUid}
            onChange={(e) => setNewUid(e.target.value)}
            placeholder="Firebase Auth UID"
            className="h-9 px-3 border border-[#D8CEBF] text-xs"
          />
          <input
            required
            type="email"
            dir="ltr"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="admin@example.com"
            className="h-9 px-3 border border-[#D8CEBF] text-xs"
          />
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={isAr ? 'اسم المشرف' : 'Display Name'}
            className="h-9 px-3 border border-[#D8CEBF] text-xs"
          />
          <button
            type="submit"
            className="h-9 bg-[#3E2A1E] text-[#FAF7F2] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isAr ? 'إضافة مشرف' : 'Add Admin'}</span>
          </button>
        </form>
      </div>

      <ConfirmModal
        open={Boolean(removeAdminTarget)}
        title={isAr ? 'إزالة صلاحية المشرف' : 'Remove Administrator'}
        message={
          removeAdminTarget
            ? isAr
              ? `هل أنت متأكد من إزالة صلاحية الوصول للوحة التحكم عن "${removeAdminTarget.displayName}"؟`
              : `Remove admin dashboard access for "${removeAdminTarget.displayName}"?`
            : ''
        }
        confirmLabel={isAr ? 'إزالة الصلاحية' : 'Remove Access'}
        loading={removingAdmin}
        onCancel={() => setRemoveAdminTarget(null)}
        onConfirm={handleConfirmRemoveAdmin}
      />
    </div>
  );
}
