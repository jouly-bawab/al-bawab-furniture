import { useMemo, useState } from 'react';
import {
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { getText } from '../../lib/i18n';
import {
  deleteImageFromStorage,
  deleteProductAdmin,
  saveProductAdmin,
  toggleProductActiveAdmin,
  toggleProductFeaturedAdmin,
} from '../../lib/storeService';
import { formatJOD } from '../../lib/validation';
import { Category, Product } from '../../types/store';
import { FurnitureArtwork } from '../FurnitureArtwork';
import { ConfirmModal } from './ConfirmModal';
import { MultiImageManager } from './ImageManager';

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
  'tv-console',
  'kitchen-walnut',
  'sideboard-olive',
  'desk-executive',
  'dining-bench',
  'armoire-arched',
  'door-interior',
];

const COLOR_PRESETS = [
  'جوز طبيعي / Natural Walnut',
  'جوز داكن / Dark Walnut',
  'بلوط فاتح / Light Oak',
  'بلوط عسلي / Honey Oak',
  'خشب زيتون / Olive Wood',
  'أرز طبيعي / Natural Cedar',
];

interface AdminProductsPanelProps {
  products: Product[];
  categories: Category[];
  onRefresh: () => Promise<void>;
}

export function AdminProductsPanel({
  products,
  categories,
  onRefresh,
}: AdminProductsPanelProps) {
  const { locale, showToast } = useStore();
  const isAr = locale === 'ar';
  const t = getText(locale);

  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [imagesDraft, setImagesDraft] = useState<string[]>([]);
  const [colorsDraft, setColorsDraft] = useState<string[]>([]);
  const [newColorInput, setNewColorInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'HIDDEN' | 'FEATURED'>('ALL');

  const openNewProduct = () => {
    const firstCat = categories[0];
    setEditingProduct({
      id: undefined,
      sku: `ABW-${Math.floor(100 + Math.random() * 900)}`,
      nameAr: '',
      nameEn: '',
      descriptionAr: '',
      descriptionEn: '',
      price: 0,
      compareAtPrice: 0,
      categoryId: firstCat?.id || '',
      categoryNameAr: firstCat?.nameAr || '',
      categoryNameEn: firstCat?.nameEn || '',
      images: [],
      artworkKey: 'coffee-table',
      colors: ['جوز طبيعي / Natural Walnut'],
      materialsAr: 'خشب جوز طبيعي صلب',
      materialsEn: 'Solid natural walnut',
      dimensions: '',
      leadTimeAr: 'جاهز للتوصيل خلال 2 إلى 4 أيام عمل',
      leadTimeEn: 'Ships within 2–4 business days',
      stock: 5,
      isFeatured: false,
      isActive: true,
      isDemo: false,
    });
    setImagesDraft([]);
    setColorsDraft(['جوز طبيعي / Natural Walnut']);
    setNewColorInput('');
  };

  const openEditProduct = (p: Product) => {
    setEditingProduct({ ...p });
    setImagesDraft([...(p.images || [])]);
    setColorsDraft([...(p.colors || [])]);
    setNewColorInput('');
  };

  const addColorChip = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    if (colorsDraft.includes(trimmed) || colorsDraft.length >= 12) return;
    setColorsDraft((prev) => [...prev, trimmed]);
    setNewColorInput('');
  };

  const removeColorChip = (idx: number) => {
    setColorsDraft((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    const cat = categories.find((c) => c.id === editingProduct.categoryId);
    if (!cat) {
      showToast(
        isAr ? 'يرجى إنشاء أو اختيار فئة أولاً' : 'Please create or select a category first',
        'error',
      );
      return;
    }

    setSaving(true);
    try {
      await saveProductAdmin(editingProduct.id || null, {
        sku: editingProduct.sku || 'ABW-ITEM',
        nameAr: editingProduct.nameAr || '',
        nameEn: editingProduct.nameEn || '',
        descriptionAr: editingProduct.descriptionAr || '',
        descriptionEn: editingProduct.descriptionEn || '',
        price: Number(editingProduct.price || 0),
        compareAtPrice: Number(editingProduct.compareAtPrice || 0),
        categoryId: cat.id,
        categoryNameAr: cat.nameAr,
        categoryNameEn: cat.nameEn,
        images: imagesDraft.slice(0, 8),
        artworkKey: editingProduct.artworkKey || 'coffee-table',
        colors: colorsDraft.length ? colorsDraft : ['جوز طبيعي / Natural Walnut'],
        materialsAr: editingProduct.materialsAr || '',
        materialsEn: editingProduct.materialsEn || '',
        dimensions: editingProduct.dimensions || '',
        leadTimeAr: editingProduct.leadTimeAr || '',
        leadTimeEn: editingProduct.leadTimeEn || '',
        stock: Number(editingProduct.stock || 0),
        isFeatured: Boolean(editingProduct.isFeatured),
        isActive: editingProduct.isActive !== false,
        isDemo: Boolean(editingProduct.isDemo),
      });
      setEditingProduct(null);
      await onRefresh();
      showToast(
        isAr ? 'تم حفظ المنتج بنجاح' : 'Product saved successfully',
        'success',
      );
    } catch {
      showToast(t.errors.generic, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (p: Product) => {
    setBusyId(p.id);
    try {
      await toggleProductActiveAdmin(p.id, !p.isActive);
      await onRefresh();
      showToast(
        isAr
          ? !p.isActive
            ? 'تم تفعيل المنتج وإظهاره'
            : 'تم إخفاء المنتج من المتجر'
          : !p.isActive
            ? 'Product activated'
            : 'Product hidden',
        'success',
      );
    } catch {
      showToast(t.errors.generic, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleFeatured = async (p: Product) => {
    setBusyId(p.id);
    try {
      await toggleProductFeaturedAdmin(p.id, !p.isFeatured);
      await onRefresh();
      showToast(
        isAr
          ? !p.isFeatured
            ? 'تمت إضافة المنتج للمميزة'
            : 'تمت إزالة المنتج من المميزة'
          : !p.isFeatured
            ? 'Added to featured'
            : 'Removed from featured',
        'success',
      );
    } catch {
      showToast(t.errors.generic, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteProductAdmin(deleteTarget.id);
      if (deleteTarget.images?.length) {
        await Promise.all(deleteTarget.images.map((url) => deleteImageFromStorage(url)));
      }
      await onRefresh();
      showToast(isAr ? 'تم حذف المنتج بنجاح' : 'Product deleted', 'success');
      setDeleteTarget(null);
    } catch {
      showToast(t.errors.generic, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (catFilter !== 'ALL' && p.categoryId !== catFilter) return false;
      if (statusFilter === 'ACTIVE' && !p.isActive) return false;
      if (statusFilter === 'HIDDEN' && p.isActive) return false;
      if (statusFilter === 'FEATURED' && !p.isFeatured) return false;
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return `${p.nameAr} ${p.nameEn} ${p.sku} ${p.categoryNameAr} ${p.categoryNameEn}`
        .toLowerCase()
        .includes(q);
    });
  }, [products, catFilter, statusFilter, search]);

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#8C7B6B] absolute top-1/2 -translate-y-1/2 start-3" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isAr ? 'بحث بالاسم أو SKU...' : 'Search name or SKU...'}
              className="w-full h-10 ps-9 pe-3 bg-white border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#9C7847]"
            />
          </div>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="h-10 px-3 bg-white border border-[#D8CEBF] text-xs"
          >
            <option value="ALL">{isAr ? 'جميع الفئات' : 'All Categories'}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {isAr ? c.nameAr : c.nameEn}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'ALL' | 'ACTIVE' | 'HIDDEN' | 'FEATURED')
            }
            className="h-10 px-3 bg-white border border-[#D8CEBF] text-xs"
          >
            <option value="ALL">{isAr ? 'كل الحالات' : 'All Statuses'}</option>
            <option value="ACTIVE">{isAr ? 'مفعّل فقط' : 'Active Only'}</option>
            <option value="HIDDEN">{isAr ? 'مخفي فقط' : 'Hidden Only'}</option>
            <option value="FEATURED">{isAr ? 'المميزة فقط' : 'Featured Only'}</option>
          </select>
        </div>

        <button
          type="button"
          onClick={openNewProduct}
          className="inline-flex items-center gap-1.5 px-4 h-10 bg-[#3E2A1E] text-[#FAF7F2] text-xs font-bold hover:bg-[#523929] cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>{isAr ? 'إضافة منتج جديد' : 'Add Product'}</span>
        </button>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E5DCCD] overflow-x-auto">
        <table className="w-full text-sm text-start">
          <thead className="bg-[#F4EEE4] border-b border-[#E5DCCD] text-xs text-[#5A4B3E]">
            <tr>
              <th className="p-3 text-start font-semibold">{isAr ? 'المنتج' : 'Product'}</th>
              <th className="p-3 text-start font-semibold">{isAr ? 'الفئة' : 'Category'}</th>
              <th className="p-3 text-start font-semibold">{isAr ? 'السعر' : 'Price'}</th>
              <th className="p-3 text-start font-semibold">{isAr ? 'المخزون' : 'Stock'}</th>
              <th className="p-3 text-start font-semibold">{isAr ? 'الصور' : 'Photos'}</th>
              <th className="p-3 text-start font-semibold">{isAr ? 'مميز' : 'Featured'}</th>
              <th className="p-3 text-start font-semibold">{isAr ? 'الحالة' : 'Status'}</th>
              <th className="p-3 text-end font-semibold">{isAr ? 'إجراءات' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE8DC]">
            {filteredProducts.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-8 text-center text-sm text-[#6A5B4E]">
                  {isAr ? 'لا توجد منتجات مطابقة.' : 'No matching products found.'}
                </td>
              </tr>
            ) : (
              filteredProducts.map((p) => {
                const isBusy = busyId === p.id;
                return (
                  <tr key={p.id} className="hover:bg-[#FAF7F2]">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 shrink-0 bg-[#F4EEE4] border border-[#E5DCCD] overflow-hidden">
                          <FurnitureArtwork
                            imageUrl={p.images?.[0]}
                            artworkKey={p.artworkKey}
                            alt={isAr ? p.nameAr : p.nameEn}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#241B15] truncate max-w-[220px]">
                            {isAr ? p.nameAr : p.nameEn}
                          </p>
                          <p className="text-[11px] text-[#7D6C5D] tabular-nums" dir="ltr">
                            {p.sku}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-xs text-[#5A4B3E]">
                      {isAr ? p.categoryNameAr : p.categoryNameEn}
                    </td>
                    <td className="p-3 text-xs font-bold text-[#3E2A1E] tabular-nums whitespace-nowrap">
                      <span>{formatJOD(p.price, locale)}</span>
                      {p.compareAtPrice > p.price && (
                        <span className="block text-[10px] font-normal line-through text-[#8C7B6B]">
                          {formatJOD(p.compareAtPrice, locale)}
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-xs tabular-nums">
                      <span
                        className={
                          p.stock <= 2
                            ? 'text-red-700 font-bold'
                            : 'text-[#3E2A1E] font-medium'
                        }
                      >
                        {p.stock}
                      </span>
                    </td>
                    <td className="p-3 text-xs tabular-nums text-[#6A5B4E]">
                      {p.images?.length || 0}
                    </td>
                    <td className="p-3">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleFeatured(p)}
                        title={isAr ? 'تبديل منتج مميز' : 'Toggle featured'}
                        className="p-1.5 hover:bg-[#EFE8DC] cursor-pointer disabled:opacity-40"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            p.isFeatured
                              ? 'fill-[#9C7847] text-[#9C7847]'
                              : 'text-[#C9BBAA]'
                          }`}
                        />
                      </button>
                    </td>
                    <td className="p-3">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleActive(p)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold border cursor-pointer disabled:opacity-50 ${
                          p.isActive
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-gray-100 border-gray-300 text-gray-600'
                        }`}
                      >
                        {p.isActive ? (
                          <>
                            <Eye className="w-3 h-3" />
                            <span>{isAr ? 'نشط' : 'Active'}</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3 h-3" />
                            <span>{isAr ? 'مخفي' : 'Hidden'}</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditProduct(p)}
                          className="h-8 px-2.5 border border-[#D8CEBF] hover:bg-[#EFE8DC] text-xs text-[#3E2A1E] inline-flex items-center gap-1 cursor-pointer"
                          title={t.actions.edit}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">{isAr ? 'تعديل' : 'Edit'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          className="h-8 px-2.5 border border-red-200 hover:bg-red-50 text-xs text-red-700 inline-flex items-center gap-1 cursor-pointer"
                          title={t.actions.delete}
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

      {/* Product Edit / Create Modal */}
      {editingProduct && (
        <div
          className="fixed inset-0 z-50 bg-[#1B140F]/65 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget && !saving) setEditingProduct(null);
          }}
        >
          <form
            onSubmit={handleSaveProduct}
            className="bg-[#FAF7F2] border border-[#D8CEBF] w-full max-w-3xl max-h-[92vh] overflow-y-auto shadow-2xl"
          >
            <div className="sticky top-0 z-10 bg-white border-b border-[#E5DCCD] px-6 py-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-[#241B15]">
                {editingProduct.id
                  ? isAr
                    ? 'تعديل بيانات وصور المنتج'
                    : 'Edit Product & Images'
                  : isAr
                    ? 'إضافة منتج جديد'
                    : 'Add New Product'}
              </h3>
              <button
                type="button"
                disabled={saving}
                onClick={() => setEditingProduct(null)}
                className="p-1 text-[#6A5B4E] hover:text-[#241B15] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Multi-image manager */}
              <MultiImageManager
                images={imagesDraft}
                onChange={setImagesDraft}
                folder="products"
                artworkFallback={editingProduct.artworkKey || 'coffee-table'}
              />

              {/* Core identifiers */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white border border-[#E5DCCD] p-4">
                <div>
                  <label className="text-xs font-semibold block mb-1">SKU *</label>
                  <input
                    required
                    dir="ltr"
                    value={editingProduct.sku || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, sku: e.target.value })
                    }
                    className="w-full h-10 px-3 border border-[#D8CEBF] text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">
                    {isAr ? 'الفئة *' : 'Category *'}
                  </label>
                  <select
                    required
                    value={editingProduct.categoryId || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, categoryId: e.target.value })
                    }
                    className="w-full h-10 px-2.5 border border-[#D8CEBF] text-xs bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {isAr ? c.nameAr : c.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">
                    {isAr ? 'الرسم البديل' : 'Fallback Artwork'}
                  </label>
                  <select
                    value={editingProduct.artworkKey || 'coffee-table'}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, artworkKey: e.target.value })
                    }
                    className="w-full h-10 px-2.5 border border-[#D8CEBF] text-xs bg-white"
                  >
                    {ARTWORK_OPTIONS.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold block mb-1">
                      {isAr ? 'الاسم بالعربية *' : 'Arabic Name *'}
                    </label>
                    <input
                      required
                      value={editingProduct.nameAr || ''}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, nameAr: e.target.value })
                      }
                      className="w-full h-10 px-3 border border-[#D8CEBF] text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1">
                      {isAr ? 'الاسم بالإنجليزية *' : 'English Name *'}
                    </label>
                    <input
                      required
                      dir="ltr"
                      value={editingProduct.nameEn || ''}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, nameEn: e.target.value })
                      }
                      className="w-full h-10 px-3 border border-[#D8CEBF] text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold block mb-1">
                    {isAr ? 'السعر (د.أ) *' : 'Price (JOD) *'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    required
                    value={editingProduct.price ?? 0}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, price: Number(e.target.value) })
                    }
                    className="w-full h-10 px-3 border border-[#D8CEBF] text-xs tabular-nums"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">
                    {isAr ? 'السعر قبل الخصم (اختياري)' : 'Compare-at Price (Optional)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={editingProduct.compareAtPrice ?? 0}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        compareAtPrice: Number(e.target.value),
                      })
                    }
                    className="w-full h-10 px-3 border border-[#D8CEBF] text-xs tabular-nums"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">
                    {isAr ? 'الكمية المتوفرة (المخزون) *' : 'Stock Quantity *'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={editingProduct.stock ?? 0}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })
                    }
                    className="w-full h-10 px-3 border border-[#D8CEBF] text-xs tabular-nums"
                  />
                </div>
              </div>

              {/* Descriptions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white border border-[#E5DCCD] p-4">
                <div>
                  <label className="text-xs font-semibold block mb-1">
                    {isAr ? 'الوصف بالعربية *' : 'Arabic Description *'}
                  </label>
                  <textarea
                    required
                    minLength={5}
                    rows={3}
                    value={editingProduct.descriptionAr || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, descriptionAr: e.target.value })
                    }
                    className="w-full p-2.5 border border-[#D8CEBF] text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">
                    {isAr ? 'الوصف بالإنجليزية *' : 'English Description *'}
                  </label>
                  <textarea
                    required
                    minLength={5}
                    dir="ltr"
                    rows={3}
                    value={editingProduct.descriptionEn || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, descriptionEn: e.target.value })
                    }
                    className="w-full p-2.5 border border-[#D8CEBF] text-xs"
                  />
                </div>
              </div>

              {/* Specifications & Colors */}
              <div className="space-y-4 bg-white border border-[#E5DCCD] p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold block mb-1">
                      {isAr ? 'الأبعاد' : 'Dimensions'}
                    </label>
                    <input
                      value={editingProduct.dimensions || ''}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, dimensions: e.target.value })
                      }
                      className="w-full h-10 px-3 border border-[#D8CEBF] text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1">
                      {isAr ? 'مدة التوصيل (عربي)' : 'Lead Time (AR)'}
                    </label>
                    <input
                      value={editingProduct.leadTimeAr || ''}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, leadTimeAr: e.target.value })
                      }
                      className="w-full h-10 px-3 border border-[#D8CEBF] text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1">
                      {isAr ? 'المواد (عربي)' : 'Materials (AR)'}
                    </label>
                    <input
                      value={editingProduct.materialsAr || ''}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, materialsAr: e.target.value })
                      }
                      className="w-full h-10 px-3 border border-[#D8CEBF] text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1">
                      {isAr ? 'المواد (إنجليزي)' : 'Materials (EN)'}
                    </label>
                    <input
                      dir="ltr"
                      value={editingProduct.materialsEn || ''}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, materialsEn: e.target.value })
                      }
                      className="w-full h-10 px-3 border border-[#D8CEBF] text-xs"
                    />
                  </div>
                </div>

                {/* Color & Finish Options Manager */}
                <div className="space-y-2 pt-2 border-t border-[#EFE8DC]">
                  <label className="text-xs font-bold text-[#241B15] block">
                    {isAr
                      ? 'الألوان وخيارات التشطيب المتوفرة'
                      : 'Colors & Finish Options'}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {colorsDraft.map((c, idx) => (
                      <span
                        key={`${c}_${idx}`}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#F4EEE4] border border-[#DACBB4] text-[11px] font-semibold text-[#3E2A1E]"
                      >
                        <span>{c}</span>
                        <button
                          type="button"
                          onClick={() => removeColorChip(idx)}
                          className="text-[#8C2D2D] hover:text-red-800 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      value={newColorInput}
                      onChange={(e) => setNewColorInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addColorChip(newColorInput);
                        }
                      }}
                      placeholder={
                        isAr ? 'أضف لوناً أو خياراً واضغط إضافة...' : 'Add color or option...'
                      }
                      className="flex-1 h-9 px-3 border border-[#D8CEBF] text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => addColorChip(newColorInput)}
                      className="h-9 px-3.5 bg-[#9C7847] text-white text-xs font-bold cursor-pointer"
                    >
                      {isAr ? 'إضافة' : 'Add'}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {COLOR_PRESETS.filter((p) => !colorsDraft.includes(p)).map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => addColorChip(preset)}
                        className="px-2 py-0.5 text-[10px] border border-[#D8CEBF] bg-[#FAF7F2] hover:bg-[#EFE6D8] text-[#5A4B3E] cursor-pointer"
                      >
                        + {preset}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Availability checkboxes */}
              <div className="flex flex-wrap gap-5 bg-white border border-[#E5DCCD] p-4 text-xs font-semibold text-[#3E2A1E]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.isActive !== false}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, isActive: e.target.checked })
                    }
                    className="accent-[#3E2A1E]"
                  />
                  <span>{isAr ? 'مفعّل وظاهر في المتجر' : 'Active & Visible'}</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct.isFeatured)}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, isFeatured: e.target.checked })
                    }
                    className="accent-[#9C7847]"
                  />
                  <span>{isAr ? 'عرض كمنتج مميز في الرئيسية' : 'Featured on Homepage'}</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct.isDemo)}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, isDemo: e.target.checked })
                    }
                    className="accent-[#3E2A1E]"
                  />
                  <span>{t.badges.demo}</span>
                </label>
              </div>
            </div>

            <div className="sticky bottom-0 bg-white border-t border-[#E5DCCD] px-6 py-4 flex justify-end gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => setEditingProduct(null)}
                className="h-10 px-5 border border-[#C9BBAA] text-xs font-semibold text-[#3E2A1E] cursor-pointer"
              >
                {t.actions.cancel}
              </button>
              <button
                type="submit"
                disabled={saving}
                className="h-10 px-6 bg-[#3E2A1E] text-[#FAF7F2] text-xs font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{isAr ? 'حفظ المنتج' : 'Save Product'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={isAr ? 'تأكيد حذف المنتج' : 'Delete Product'}
        message={
          deleteTarget
            ? isAr
              ? `هل أنت متأكد من حذف المنتج "${deleteTarget.nameAr}" نهائياً من قاعدة البيانات؟ سيتم أيضاً حذف الصور المرفوعة إن وُجدت.`
              : `Are you sure you want to permanently delete "${deleteTarget.nameEn}" and any uploaded images?`
            : ''
        }
        confirmLabel={isAr ? 'حذف نهائي' : 'Delete Permanently'}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
