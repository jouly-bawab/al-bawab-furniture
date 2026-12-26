import { Heart, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getText } from '../lib/i18n';
import { formatJOD } from '../lib/validation';
import { Product } from '../types/store';
import { FurnitureArtwork } from './FurnitureArtwork';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { locale, navigate, wishlist, toggleWishlist, addToCart, showToast } = useStore();
  const t = getText(locale);
  const wished = wishlist.includes(product.id);
  const name = locale === 'ar' ? product.nameAr : product.nameEn;
  const catName = locale === 'ar' ? product.categoryNameAr : product.categoryNameEn;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (product.stock <= 0) return;
    addToCart({
      productId: product.id,
      sku: product.sku,
      nameAr: product.nameAr,
      nameEn: product.nameEn,
      unitPrice: product.price,
      quantity: 1,
      selectedColor: product.colors[0] || (locale === 'ar' ? 'جوز طبيعي' : 'Natural Walnut'),
      dimensions: product.dimensions,
      imageUrl: product.images[0] || '',
      artworkKey: product.artworkKey,
      isDemo: product.isDemo,
    });
    showToast(t.actions.addedToCart, 'success');
  };

  return (
    <article
      onClick={() => navigate({ page: 'product', productId: product.id })}
      className="group bg-white border border-[#EAE2D6] flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-14px_rgba(38,25,18,0.18)]"
    >
      <div className="relative">
        <FurnitureArtwork
          imageUrl={product.images[0]}
          artworkKey={product.artworkKey}
          alt={name}
          aspectClassName="aspect-[4/3]"
        />
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className={`absolute top-3 end-3 w-9 h-9 bg-[#FAF7F2]/90 backdrop-blur-sm flex items-center justify-center transition-colors cursor-pointer ${
            wished ? 'text-[#8C2D2D]' : 'text-[#5A4B3E] hover:text-[#241B15]'
          }`}
          aria-label={t.nav.wishlist}
        >
          <Heart className="w-4 h-4" fill={wished ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-[#7D6C5D]">
            <span>{catName}</span>
            {product.isDemo && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#9C7847]">{t.badges.demo}</span>
              </>
            )}
          </div>
          <h3 className="text-base font-semibold text-[#241B15] leading-snug line-clamp-2 group-hover:text-[#5C402E] transition-colors">
            {name}
          </h3>
        </div>

        <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#F0EAE0]">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-[#3E2A1E] tabular-nums">
              {formatJOD(product.price, locale)}
            </span>
            {product.compareAtPrice > product.price && (
              <span className="text-xs text-[#9C8D7E] line-through tabular-nums">
                {formatJOD(product.compareAtPrice, locale)}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={product.stock <= 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#3E2A1E] bg-[#F2ECE3] hover:bg-[#3E2A1E] hover:text-[#FAF7F2] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{product.stock > 0 ? t.actions.viewDetails : t.badges.outOfStock}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
