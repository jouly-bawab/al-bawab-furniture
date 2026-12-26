import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Heart, Minus, Plus, Ruler, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import { FurnitureArtwork } from '../components/FurnitureArtwork';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { getText } from '../lib/i18n';
import { formatJOD } from '../lib/validation';

interface ProductDetailPageProps {
  productId: string;
}

export function ProductDetailPage({ productId }: ProductDetailPageProps) {
  const { locale, products, navigate, addToCart, setCartOpen, wishlist, toggleWishlist, showToast, settings } = useStore();
  const t = getText(locale);
  const BackArrow = locale === 'ar' ? ArrowRight : ArrowLeft;

  const product = products.find((p) => p.id === productId);
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    if (product) {
      setSelectedColor(product.colors[0] || (locale === 'ar' ? 'جوز طبيعي' : 'Natural Walnut'));
      setQuantity(1);
      setActiveSlide(0);
    }
  }, [product, locale]);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-5">
        <h1 className="font-display-editorial text-3xl font-bold text-[#241B15]">
          {locale === 'ar' ? 'المنتج غير موجود' : 'Product not found'}
        </h1>
        <button
          type="button"
          onClick={() => navigate({ page: 'shop' })}
          className="px-6 py-3 bg-[#3E2A1E] text-[#FAF7F2] text-sm font-semibold cursor-pointer"
        >
          {t.actions.continueShopping}
        </button>
      </div>
    );
  }

  const name = locale === 'ar' ? product.nameAr : product.nameEn;
  const description = locale === 'ar' ? product.descriptionAr : product.descriptionEn;
  const materials = locale === 'ar' ? product.materialsAr : product.materialsEn;
  const leadTime = locale === 'ar' ? product.leadTimeAr : product.leadTimeEn;
  const catName = locale === 'ar' ? product.categoryNameAr : product.categoryNameEn;
  const wished = wishlist.includes(product.id);

  // Gallery supports multiple images plus architectural elevation view
  const galleryItems: { imageUrl?: string; artworkKey: string; label: string }[] = [
    ...product.images.filter(Boolean).map((url, idx) => ({
      imageUrl: url,
      artworkKey: product.artworkKey,
      label: locale === 'ar' ? `صورة ${idx + 1}` : `Photo ${idx + 1}`,
    })),
    {
      imageUrl: '',
      artworkKey: product.artworkKey,
      label: locale === 'ar' ? 'المخطط المعماري للقطعة' : 'Architectural Elevation',
    },
  ];

  const currentMedia = galleryItems[activeSlide] || galleryItems[0];

  const related = products
    .filter((p) => p.id !== product.id && p.categoryId === product.categoryId)
    .slice(0, 3);
  const fallbackRelated = related.length >= 2
    ? related
    : [...related, ...products.filter((p) => p.id !== product.id && !related.includes(p))].slice(0, 3);

  const handleAdd = (openDrawer = false) => {
    if (product.stock <= 0) return;
    addToCart({
      productId: product.id,
      sku: product.sku,
      nameAr: product.nameAr,
      nameEn: product.nameEn,
      unitPrice: product.price,
      quantity,
      selectedColor: selectedColor || product.colors[0] || 'Natural Walnut',
      dimensions: product.dimensions,
      imageUrl: product.images[0] || '',
      artworkKey: product.artworkKey,
      isDemo: product.isDemo,
    });
    showToast(t.actions.addedToCart, 'success');
    if (openDrawer) setCartOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14 space-y-16">
      <button
        type="button"
        onClick={() => navigate({ page: 'shop' })}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#5A4B3E] hover:text-[#241B15] cursor-pointer"
      >
        <BackArrow className="w-4 h-4" />
        <span>{locale === 'ar' ? 'العودة إلى المتجر' : 'Back to Shop'}</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Gallery */}
        <div className="lg:col-span-7 space-y-4 lg:sticky lg:top-24">
          <div className="border border-[#E5DCCD] bg-white">
            <FurnitureArtwork
              imageUrl={currentMedia.imageUrl}
              artworkKey={currentMedia.artworkKey}
              alt={name}
              aspectClassName="aspect-[4/3]"
            />
          </div>

          {galleryItems.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {galleryItems.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  className={`w-28 shrink-0 border-2 transition-colors cursor-pointer bg-white ${
                    activeSlide === idx ? 'border-[#3E2A1E]' : 'border-[#E5DCCD] opacity-75 hover:opacity-100'
                  }`}
                >
                  <FurnitureArtwork
                    imageUrl={item.imageUrl}
                    artworkKey={item.artworkKey}
                    alt={item.label}
                    aspectClassName="aspect-[4/3]"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Contiguous Purchase Module */}
        <div className="lg:col-span-5 bg-white border border-[#E5DCCD] p-6 sm:p-8 space-y-6">
          <div className="space-y-2 border-b border-[#F0EAE0] pb-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#7D6C5D]">
              <span>{catName}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{product.sku}</span>
              {product.isDemo && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#9C7847] font-medium">{t.badges.demo}</span>
                </>
              )}
            </div>
            <h1 className="font-display-editorial text-3xl sm:text-[34px] font-bold text-[#241B15] leading-tight">
              {name}
            </h1>
            <div className="flex items-baseline gap-3 pt-1">
              <span className="text-2xl font-bold text-[#3E2A1E] tabular-nums">
                {formatJOD(product.price, locale)}
              </span>
              {product.compareAtPrice > product.price && (
                <span className="text-sm text-[#9C8D7E] line-through tabular-nums">
                  {formatJOD(product.compareAtPrice, locale)}
                </span>
              )}
            </div>
            <p className="text-xs font-medium pt-1 flex items-center gap-1.5">
              {product.stock > 0 ? (
                <span className="text-[#24573D] inline-flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  {locale === 'ar'
                    ? `${t.badges.inStock} (${product.stock} قطع متاحة)`
                    : `${t.badges.inStock} (${product.stock} available)`}
                </span>
              ) : (
                <span className="text-[#8C2D2D]">{t.badges.outOfStock}</span>
              )}
            </p>
          </div>

          <p className="text-sm text-[#4D3F33] leading-relaxed">{description}</p>

          {/* Color Swatch Selector */}
          {product.colors.length > 0 && (
            <div className="space-y-2.5">
              <label className="text-xs font-semibold text-[#3E2A1E] block">
                {locale === 'ar' ? 'اللون / التشطيب الخشبي' : 'Wood Finish / Color'}
              </label>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                      selectedColor === color
                        ? 'bg-[#3E2A1E] text-[#FAF7F2] border-[#3E2A1E]'
                        : 'bg-[#FAF7F2] text-[#3E2A1E] border-[#D8CEBF] hover:border-[#3E2A1E]'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#D8CEBF] bg-[#FAF7F2] h-12">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-10 h-full inline-flex items-center justify-center hover:bg-[#EDE6DA] cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  className="w-10 h-full inline-flex items-center justify-center hover:bg-[#EDE6DA] cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => handleAdd(true)}
                className="flex-1 h-12 bg-[#3E2A1E] text-[#FAF7F2] text-sm font-bold hover:bg-[#5C402E] disabled:opacity-45 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{t.actions.addToCart}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`w-12 h-12 border flex items-center justify-center transition-colors cursor-pointer ${
                  wished
                    ? 'border-[#8C2D2D] text-[#8C2D2D] bg-[#FBECEC]'
                    : 'border-[#D8CEBF] text-[#5A4B3E] hover:border-[#3E2A1E]'
                }`}
                aria-label={t.nav.wishlist}
              >
                <Heart className="w-5 h-5" fill={wished ? 'currentColor' : 'none'} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => navigate({ page: 'custom-request' })}
              className="w-full py-2.5 text-xs font-semibold text-[#3E2A1E] border border-[#DED4C4] hover:border-[#3E2A1E] transition-colors cursor-pointer"
            >
              {locale === 'ar' ? 'تريد هذه القطعة بمقاس أو خشب مختلف؟ اطلب تفصيلاً خاصاً' : 'Need a custom size or wood? Request bespoke fabrication'}
            </button>
          </div>

          {/* Specifications */}
          <dl className="pt-5 border-t border-[#F0EAE0] space-y-3 text-sm">
            <div className="flex flex-col gap-0.5">
              <dt className="text-xs text-[#7D6C5D] inline-flex items-center gap-1.5">
                <Ruler className="w-3.5 h-3.5 text-[#9C7847]" />
                {locale === 'ar' ? 'الأبعاد' : 'Dimensions'}
              </dt>
              <dd className="text-[#241B15] font-medium">{product.dimensions}</dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-xs text-[#7D6C5D] inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#9C7847]" />
                {locale === 'ar' ? 'الخامات والتصنيع' : 'Materials & Finish'}
              </dt>
              <dd className="text-[#241B15] font-medium">{materials}</dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-xs text-[#7D6C5D] inline-flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#9C7847]" />
                {locale === 'ar' ? 'مدة التجهيز والتوصيل' : 'Lead Time & Delivery'}
              </dt>
              <dd className="text-[#241B15] font-medium">{leadTime}</dd>
              <dd className="text-xs text-[#6A5B4E] mt-0.5">
                {locale === 'ar'
                  ? `الدفع عند الاستلام · توصيل مجاني للطلبات فوق ${formatJOD(settings.freeDeliveryThreshold, locale)}`
                  : `Cash on Delivery · Free delivery over ${formatJOD(settings.freeDeliveryThreshold, locale)}`}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Related Products */}
      {fallbackRelated.length > 0 && (
        <section className="space-y-6 pt-8 border-t border-[#E5DCCD]">
          <h2 className="font-display-editorial text-2xl sm:text-3xl font-bold text-[#241B15]">
            {locale === 'ar' ? 'قطع قد تعجبك أيضاً' : 'Related Pieces'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {fallbackRelated.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
