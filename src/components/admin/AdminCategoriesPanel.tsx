import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  deleteCategoryAdmin,
  saveCategoryAdmin,
  toggleCategoryActiveAdmin,
  updateCategorySortOrderAdmin,
} from '../../lib/storeService';
import { Category, Product } from '../../types/store';
import { FurnitureArtwork } from '../FurnitureArtwork';
import { ConfirmModal } from './ConfirmModal';
import { SingleImageField } from './ImageManager';

const ARTWORK_OPTIONS = [
  'coffee-table',
  'chandelier-wood',
  'chandelier-linear',
  'shelves-floating',
  'entry-rack',
  'wall-relief',
  'vanity-oval',
  'book-holder',
  'olive-tray',
  'gift-birdhouse',
  'birdhouse-only',
  'outdoor-planter',
  'bed-fluted',
  'sofa-living',
  'dining-table',
  'wardrobe-fluted',
  'door-pivot',
];

export function AdminCategoriesPanel({
  categories,
  products,
  onRefresh,
}: {
  categories: Category[];
  products: Product[];
  onRefresh: () => Promise<void>;
}) {
  const { locale, showToast } = useStore();
  const isAr = locale === 'ar';

  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Category | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    slug: '',
    nameAr: '',
    nameEn: '',
    descriptionAr: '',
    descriptionEn: '',
    imageUrl: '',
    artworkKey: 'coffee-table',
    sortOrder: 1,
    isActive: true,
    isDemo: false,
  });

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
    [categories],
  );

  const productCountByCat = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of products) {
      map[p.categoryId] = (map[p.categoryId] || 0) + 1;
    }
    return map;
  }, [products]);

  const filtered = sortedCategories.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${c.nameAr} ${c.nameEn} ${c.slug} ${c.descriptionAr} ${c.descriptionEn}`
      .toLowerCase()
      .includes(q);
  });

  const openCreate = () => {
    const nextSort =
      sortedCategories.length > 0
        ? Math.max(...sortedCategories.map((c) => c.sortOrder || 0)) + 1
        : 1;
    setEditing(null);
    setForm({
      slug: '',
      nameAr: '',
      nameEn: '',
      descriptionAr: '',
      descriptionEn: '',
      imageUrl: '',
      artworkKey: 'coffee-table',
      sortOrder: nextSort,
      isActive: true,
      isDemo: false,
    });
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setForm({
      slug: cat.slug,
      nameAr: cat.nameAr,
      nameEn: cat.nameEn,
      descriptionAr: cat.descriptionAr || '',
      descriptionEn: cat.descriptionEn || '',
      imageUrl: cat.imageUrl || '',
      artworkKey: cat.artworkKey || 'coffee-table',
      sortOrder: cat.sortOrder ?? 1,
      isActive: cat.isActive,
      isDemo: Boolean(cat.isDemo),
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedSlug = form.slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '');
    if (!cleanedSlug || !form.nameAr.trim() || !form.nameEn.trim()) {
      showToast(
        isAr
          ? 'يرجى إدخال المعرّف الإنجليزي (Slug) والاسم بالعربية والإنجليزية.'
          : 'Please enter a valid slug and both Arabic & English names.',
        'error',
      );
      return;
    }

    setSaving(true);
    try {
      await saveCategoryAdmin(editing ? editing.id : null, {
        ...form,
        slug: cleanedSlug,
      });
      await onRefresh();
      setModalOpen(false);
      showToast(
        isAr
          ? editing
            ? 'تم تحديث الفئة بنجاح'
            : 'تمت إضافة الفئة بنجاح'
          : editing
            ? 'Category updated'
            : 'Category created',
        'success',
      );
    } catch {
      showToast(
        isAr ? 'تعذر حفظ الفئة. تحقق من الصلاحيات.' : 'Failed to save category.',
        'error',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (cat: Category) => {
    setBusyId(cat.id);
    try {
      await toggleCategoryActiveAdmin(cat.id, !cat.isActive);
      await onRefresh();
      showToast(
        isAr
          ? !cat.isActive
            ? 'تم تفعيل الفئة'
            : 'تم إخفاء الفئة'
          : !cat.isActive
            ? 'Category activated'
            : 'Category hidden',
        'success',
      );
    } catch {
      showToast(isAr ? 'تعذر تغيير حالة الفئة' : 'Failed to toggle category', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleMove = async (cat: Category, dir: -1 | 1) => {
    const idx = sortedCategories.findIndex((c) => c.id === cat.id);
    const swapIdx = idx + dir;
    if (idx < 0 || swapIdx < 0 || swapIdx >= sortedCategories.length) return;
    const neighbor = sortedCategories[swapIdx];
    const currentOrder = cat.sortOrder ?? idx + 1;
    const neighborOrder = neighbor.sortOrder ?? swapIdx + 1;
    setBusyId(cat.id);
    try {
      const nextA = currentOrder === neighborOrder ? swapIdx + 1 : neighborOrder;
      const nextB = currentOrder === neighborOrder ? idx + 1 : currentOrder;
      await Promise.all([
        updateCategorySortOrderAdmin(cat.id, nextA),
        updateCategorySortOrderAdmin(neighbor.id, nextB),
      ]);
      await onRefresh();
    } catch {
      showToast(isAr ? 'تعذر إعادة الترتيب' : 'Failed to reorder', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const count = productCountByCat[deleteTarget.id] || 0;
    if (count > 0) {
      setDeleteTarget(null);
      return;
    }
    setDeleting(true);
    try {
      await deleteCategoryAdmin(deleteTarget.id);
      await onRefresh();
      showToast(isAr ? 'تم حذف الفئة' : 'Category deleted', 'success');
      setDeleteTarget(null);
    } catch {
      showToast(isAr ? 'تعذر حذف الفئة' : 'Failed to delete category', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const deleteCount = deleteTarget ? productCountByCat[deleteTarget.id] || 0 : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#8C7B6B] absolute top-1/2 -translate-y-1/2 start-3" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isAr ? 'بحث في الفئات...' : 'Search categories...'}
            className="w-full h-10 ps-9 pe-3 bg-white border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#9C7847]"
          />
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="h-10 px-4 bg-[#3E2A1E] text-[#FAF7F2] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#523929] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{isAr ? 'إضافة فئة جديدة' : 'Add Category'}</span>
        </button>
      </div>

      <div className="bg-white border border-[#E5DCCD] overflow-x-auto">
        <table className="w-full text-sm text-start">
          <thead className="bg-[#F4EEE4] border-b border-[#E5DCCD] text-xs text-[#5A4B3E]">
            <tr>
              <th className="p-3 text-start font-semibold">{isAr ? 'الصورة والاسم' : 'Category'}</th>
              <th className="p-3 text-start font-semibold">{isAr ? 'المعرّف (Slug)' : 'Slug'}</th>
              <th className="p-3 text-start font-semibold">{isAr ? 'عدد المنتجات' : 'Products'}</th>
              <th className="p-3 text-start font-semibold">{isAr ? 'الترتيب' : 'Order'}</th>
              <th className="p-3 text-start font-semibold">{isAr ? 'الحالة' : 'Status'}</th>
              <th className="p-3 text-end font-semibold">{isAr ? 'إجراءات' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE8DC]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-sm text-[#6A5B4E]">
                  {isAr ? 'لا توجد فئات مطابقة للبحث.' : 'No matching categories found.'}
                </td>
              </tr>
            ) : (
              filtered.map((cat) => {
                const count = productCountByCat[cat.id] || 0;
                const sortedIdx = sortedCategories.findIndex((c) => c.id === cat.id);
                const isBusy = busyId === cat.id;
                return (
                  <tr key={cat.id} className="hover:bg-[#FAF7F2]">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 shrink-0 bg-[#F4EEE4] border border-[#E5DCCD] overflow-hidden">
                          <FurnitureArtwork
                            artworkKey={cat.artworkKey}
                            imageUrl={cat.imageUrl}
                            alt={isAr ? cat.nameAr : cat.nameEn}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#241B15]">
                            {isAr ? cat.nameAr : cat.nameEn}
                          </p>
                          <p className="text-[11px] text-[#7D6C5D]">
                            {isAr ? cat.nameEn : cat.nameAr}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-xs text-[#6A5B4E]" dir="ltr">
                      {cat.slug}
                    </td>
                    <td className="p-3">
                      <span
                        className={`inline-block px-2 py-0.5 text-[11px] font-bold border tabular-nums ${
                          count > 0
                            ? 'bg-[#F4EEE4] border-[#DACBB4] text-[#3E2A1E]'
                            : 'bg-gray-50 border-gray-200 text-gray-500'
                        }`}
                      >
                        {count}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="inline-flex items-center gap-1">
                        <span className="w-6 text-xs font-semibold tabular-nums text-[#3E2A1E]">
                          {cat.sortOrder}
                        </span>
                        <button
                          type="button"
                          disabled={isBusy || sortedIdx <= 0}
                          onClick={() => handleMove(cat, -1)}
                          title={isAr ? 'رفع الترتيب' : 'Move up'}
                          className="p-1 border border-[#E5DCCD] hover:bg-[#EFE8DC] disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={isBusy || sortedIdx >= sortedCategories.length - 1}
                          onClick={() => handleMove(cat, 1)}
                          title={isAr ? 'خفض الترتيب' : 'Move down'}
                          className="p-1 border border-[#E5DCCD] hover:bg-[#EFE8DC] disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                    <td className="p-3">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleActive(cat)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold border cursor-pointer disabled:opacity-50 ${
                          cat.isActive
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-gray-100 border-gray-300 text-gray-600'
                        }`}
                      >
                        {cat.isActive ? (
                          <>
                            <Eye className="w-3 h-3" />
                            <span>{isAr ? 'نشطة' : 'Active'}</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3 h-3" />
                            <span>{isAr ? 'مخفية' : 'Hidden'}</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="p-3 text-end">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(cat)}
                          className="h-8 px-2.5 border border-[#D8CEBF] hover:bg-[#EFE8DC] text-xs text-[#3E2A1E] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">{isAr ? 'تعديل' : 'Edit'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(cat)}
                          title={isAr ? 'حذف الفئة' : 'Delete category'}
                          className="h-8 px-2.5 border border-red-200 hover:bg-red-50 text-xs text-red-700 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Category Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1B140F]/65 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget && !saving) setModalOpen(false);
          }}
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FAF7F2] border border-[#D8CEBF] shadow-2xl">
            <div className="sticky top-0 z-10 bg-white border-b border-[#E5DCCD] px-5 py-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-[#241B15]">
                {editing
                  ? isAr
                    ? 'تعديل الفئة'
                    : 'Edit Category'
                  : isAr
                    ? 'إضافة فئة جديدة'
                    : 'Add New Category'}
              </h3>
              <button
                type="button"
                disabled={saving}
                onClick={() => setModalOpen(false)}
                className="p-1 text-[#6A5B4E] hover:text-[#241B15] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3E2A1E] mb-1">
                    {isAr ? 'اسم الفئة (عربي) *' : 'Category Name (Arabic) *'}
                  </label>
                  <input
                    required
                    value={form.nameAr}
                    onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
                    className="w-full h-10 px-3 bg-white border border-[#D8CEBF] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3E2A1E] mb-1">
                    {isAr ? 'اسم الفئة (إنجليزي) *' : 'Category Name (English) *'}
                  </label>
                  <input
                    required
                    dir="ltr"
                    value={form.nameEn}
                    onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                    className="w-full h-10 px-3 bg-white border border-[#D8CEBF] text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3E2A1E] mb-1">
                    {isAr ? 'المعرّف الإنجليزي (Slug) *' : 'URL Slug *'}
                  </label>
                  <input
                    required
                    dir="ltr"
                    placeholder="small-tables"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    className="w-full h-10 px-3 bg-white border border-[#D8CEBF] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3E2A1E] mb-1">
                    {isAr ? 'ترتيب العرض' : 'Display Order'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={1000}
                    value={form.sortOrder}
                    onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                    className="w-full h-10 px-3 bg-white border border-[#D8CEBF] text-xs tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3E2A1E] mb-1">
                    {isAr ? 'الرسم الاحتياطي' : 'Fallback Artwork'}
                  </label>
                  <select
                    value={form.artworkKey}
                    onChange={(e) => setForm({ ...form, artworkKey: e.target.value })}
                    className="w-full h-10 px-2.5 bg-white border border-[#D8CEBF] text-xs"
                  >
                    {ARTWORK_OPTIONS.map((key) => (
                      <option key={key} value={key}>
                        {key}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3E2A1E] mb-1">
                    {isAr ? 'الوصف (عربي)' : 'Description (Arabic)'}
                  </label>
                  <textarea
                    rows={3}
                    value={form.descriptionAr}
                    onChange={(e) => setForm({ ...form, descriptionAr: e.target.value })}
                    className="w-full p-3 bg-white border border-[#D8CEBF] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3E2A1E] mb-1">
                    {isAr ? 'الوصف (إنجليزي)' : 'Description (English)'}
                  </label>
                  <textarea
                    rows={3}
                    dir="ltr"
                    value={form.descriptionEn}
                    onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })}
                    className="w-full p-3 bg-white border border-[#D8CEBF] text-xs"
                  />
                </div>
              </div>

              <SingleImageField
                label={isAr ? 'صورة الفئة' : 'Category Image'}
                value={form.imageUrl}
                onChange={(url) => setForm({ ...form, imageUrl: url })}
                folder="categories"
                artworkFallback={form.artworkKey}
                helperText={
                  isAr
                    ? 'ارفع صورة من جهازك أو اختر من المكتبة أو الصق رابط HTTPS مباشر.'
                    : 'Upload from your computer, choose from the library, or paste an HTTPS URL.'
                }
              />

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#3E2A1E] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="accent-[#3E2A1E]"
                />
                <span>{isAr ? 'تفعيل وإظهار الفئة في المتجر' : 'Active & visible on storefront'}</span>
              </label>

              <div className="pt-3 border-t border-[#E5DCCD] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  className="h-10 px-4 border border-[#C9BBAA] text-xs font-semibold text-[#3E2A1E] cursor-pointer"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 px-5 bg-[#3E2A1E] text-[#FAF7F2] text-xs font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{isAr ? 'حفظ الفئة' : 'Save Category'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Safe Delete Confirmation Modal */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={
          deleteCount > 0
            ? isAr
              ? 'لا يمكن حذف هذه الفئة حالياً'
              : 'Category Cannot Be Deleted'
            : isAr
              ? 'تأكيد حذف الفئة'
              : 'Delete Category'
        }
        message={
          deleteTarget
            ? deleteCount > 0
              ? isAr
                ? `الفئة "${deleteTarget.nameAr}" تحتوي حالياً على ${deleteCount} منتج/منتجات. يرجى نقل هذه المنتجات إلى فئة أخرى أو حذفها أولاً حفاظاً على سلامة المتجر.`
                : `The category "${deleteTarget.nameEn}" still has ${deleteCount} product(s) assigned. Reassign or delete those products before removing this category.`
              : isAr
                ? `هل أنت متأكد من حذف الفئة "${deleteTarget.nameAr}" نهائياً؟`
                : `Are you sure you want to permanently delete "${deleteTarget.nameEn}"?`
            : ''
        }
        variant={deleteCount > 0 ? 'primary' : 'danger'}
        confirmLabel={
          deleteCount > 0
            ? isAr
              ? 'حسناً'
              : 'Understood'
            : isAr
              ? 'حذف نهائي'
              : 'Delete'
        }
        cancelLabel={isAr ? 'إغلاق' : 'Close'}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
