import { useMemo, useState } from 'react';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { getText } from '../lib/i18n';
import { formatJOD } from '../lib/validation';

interface ShopPageProps {
  initialCategorySlug?: string;
}

type SortOption = 'newest' | 'price_asc' | 'price_desc';

export function ShopPage({ initialCategorySlug }: ShopPageProps) {
  const { locale, categories, products, catalogLoading } = useStore();
  const t = getText(locale);

  const [selectedSlug, setSelectedSlug] = useState<string>(initialCategorySlug || 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState<number>(5000);
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const maxCatalogPrice = useMemo(() => {
    const highest = Math.max(400, ...products.map((p) => p.price || 0));
    return Math.ceil(highest / 50) * 50;
  }, [products]);

  const effectiveMaxPrice = maxPrice > maxCatalogPrice ? maxCatalogPrice : maxPrice;

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedSlug !== 'all') {
        const cat = categories.find((c) => c.slug === selectedSlug);
        if (cat && p.categoryId !== cat.id) return false;
      }
      if (p.price > effectiveMaxPrice) return false;
      if (q) {
        const hay = `${p.nameAr} ${p.nameEn} ${p.descriptionAr} ${p.descriptionEn} ${p.materialsAr} ${p.materialsEn} ${p.sku}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price_desc') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, categories, selectedSlug, effectiveMaxPrice, searchQuery, sortBy]);

  const handleReset = () => {
    setSelectedSlug('all');
    setSearchQuery('');
    setMaxPrice(maxCatalogPrice);
    setSortBy('newest');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-10">
      <div className="space-y-2 border-b border-[#E5DCCD] pb-6">
        <h1 className="font-display-editorial text-4xl sm:text-5xl font-bold text-[#241B15]">
          {locale === 'ar' ? 'متجر المنتجات الخشبية الجاهزة' : 'Ready-to-Buy Wooden Products'}
        </h1>
        <p className="text-sm sm:text-base text-[#6A5B4E] max-w-2xl">
          {locale === 'ar'
            ? 'منتجات خشبية جاهزة بأبعاد وخيارات محددة وأسعار واضحة بالدينار الأردني للطلب المباشر والدفع عند الاستلام.'
            : 'Finished wooden items with predefined dimensions, finish options, and JOD pricing ready for direct checkout.'}
        </p>
      </div>

      {/* Interactive Category Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedSlug('all')}
          className={`px-4 py-2 text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
            selectedSlug === 'all'
              ? 'bg-[#3E2A1E] text-[#FAF7F2] border-[#3E2A1E]'
              : 'bg-white text-[#5A4B3E] border-[#E0D6C6] hover:border-[#3E2A1E]'
          }`}
        >
          {locale === 'ar' ? 'الكل' : 'All'} ({products.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedSlug(cat.slug)}
            className={`px-4 py-2 text-xs sm:text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap ${
              selectedSlug === cat.slug
                ? 'bg-[#3E2A1E] text-[#FAF7F2] border-[#3E2A1E]'
                : 'bg-white text-[#5A4B3E] border-[#E0D6C6] hover:border-[#3E2A1E]'
            }`}
          >
            {locale === 'ar' ? cat.nameAr : cat.nameEn}
          </button>
        ))}
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white border border-[#E5DCCD] p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-5 space-y-1.5">
          <label className="text-xs font-semibold text-[#5A4B3E] block">
            {locale === 'ar' ? 'بحث' : 'Search'}
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-[#8C7B6B] absolute top-1/2 -translate-y-1/2 start-3.5" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.actions.search}
              className="w-full h-11 ps-10 pe-3 bg-[#FAF7F2] border border-[#DED4C4] text-sm text-[#241B15] focus:outline-none focus:border-[#9C7847]"
            />
          </div>
        </div>

        <div className="md:col-span-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A4B3E]">
            <label className="inline-flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{locale === 'ar' ? 'الحد الأقصى للسعر' : 'Max Price'}</span>
            </label>
            <span className="tabular-nums text-[#3E2A1E]">{formatJOD(effectiveMaxPrice, locale)}</span>
          </div>
          <input
            type="range"
            min={20}
            max={maxCatalogPrice}
            step={10}
            value={effectiveMaxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-full h-2 accent-[#3E2A1E] cursor-pointer mt-2"
          />
        </div>

        <div className="md:col-span-3 space-y-1.5">
          <label className="text-xs font-semibold text-[#5A4B3E] block">
            {locale === 'ar' ? 'ترتيب حسب' : 'Sort by'}
          </label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="w-full h-11 px-3 bg-[#FAF7F2] border border-[#DED4C4] text-sm text-[#241B15] focus:outline-none focus:border-[#9C7847]"
          >
            <option value="newest">{locale === 'ar' ? 'الأحدث' : 'Newest'}</option>
            <option value="price_asc">{locale === 'ar' ? 'السعر: من الأقل للأعلى' : 'Price: Low to High'}</option>
            <option value="price_desc">{locale === 'ar' ? 'السعر: من الأعلى للأقل' : 'Price: High to Low'}</option>
          </select>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-[#6A5B4E]">
        <span className="tabular-nums">
          {locale === 'ar'
            ? `عرض ${filteredProducts.length} من أصل ${products.length} منتج`
            : `Showing ${filteredProducts.length} of ${products.length} products`}
        </span>
        {(selectedSlug !== 'all' || searchQuery || effectiveMaxPrice < maxCatalogPrice) && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 font-semibold text-[#3E2A1E] hover:text-[#9C7847] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.actions.resetFilters}</span>
          </button>
        )}
      </div>

      {/* Product Grid */}
      {catalogLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="bg-white border border-[#EAE2D6] h-80 animate-pulse" />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white border border-[#E5DCCD] p-12 text-center space-y-4">
          <h2 className="text-xl font-bold text-[#241B15]">
            {locale === 'ar' ? 'لا توجد منتجات مطابقة لخيارات البحث' : 'No products match your filters'}
          </h2>
          <p className="text-sm text-[#6A5B4E]">
            {locale === 'ar'
              ? 'جرب تعديل الفئة أو رفع الحد الأقصى للسعر أو مسح عبارة البحث.'
              : 'Try selecting another category, increasing the price limit, or clearing your search.'}
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="px-6 py-2.5 bg-[#3E2A1E] text-[#FAF7F2] text-sm font-semibold hover:bg-[#5C402E] cursor-pointer"
          >
            {t.actions.resetFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
