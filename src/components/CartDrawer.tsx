import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getText } from '../lib/i18n';
import { formatJOD } from '../lib/validation';
import { FurnitureArtwork } from './FurnitureArtwork';

export function CartDrawer() {
  const {
    locale,
    cart,
    cartOpen,
    setCartOpen,
    cartSubtotal,
    updateCartQuantity,
    removeFromCart,
    navigate,
    settings,
  } = useStore();
  const t = getText(locale);

  if (!cartOpen) return null;

  const deliveryFee =
    cartSubtotal === 0 || cartSubtotal >= settings.freeDeliveryThreshold
      ? 0
      : settings.deliveryFee;
  const total = cartSubtotal + deliveryFee;
  const remaining = Math.max(0, settings.freeDeliveryThreshold - cartSubtotal);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <button
        type="button"
        aria-label={t.actions.cancel}
        onClick={() => setCartOpen(false)}
        className="absolute inset-0 bg-[#241B15]/45 backdrop-blur-[2px] cursor-pointer"
      />

      {/* Drawer panel */}
      <aside className="relative z-10 w-full max-w-md bg-[#FAF7F2] h-full shadow-2xl flex flex-col border-s border-[#E5DCCD]">
        <div className="px-6 py-5 border-b border-[#E5DCCD] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#3E2A1E]" />
            <h2 className="text-lg font-bold text-[#241B15]">{t.cart.title}</h2>
            <span className="text-xs text-[#6A5B4E] tabular-nums">
              · {t.cart.itemsCount(cart.reduce((s, i) => s + i.quantity, 0))}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="w-9 h-9 inline-flex items-center justify-center text-[#5A4B3E] hover:text-[#241B15] cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
            <div className="w-16 h-16 bg-[#EFE8DC] flex items-center justify-center text-[#9C7847]">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-semibold text-[#241B15]">{t.cart.empty}</h3>
            <p className="text-sm text-[#6A5B4E] max-w-xs leading-relaxed">
              {t.cart.emptySub}
            </p>
            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                navigate({ page: 'shop' });
              }}
              className="px-6 py-3 bg-[#3E2A1E] text-[#FAF7F2] text-sm font-semibold hover:bg-[#5C402E] transition-colors cursor-pointer"
            >
              {t.actions.shopNow}
            </button>
          </div>
        ) : (
          <>
            <div className="px-6 py-3 bg-[#F2ECE3] border-b border-[#E5DCCD] text-xs text-[#5A4B3E]">
              {remaining > 0
                ? t.cart.freeThresholdHint(formatJOD(remaining, locale))
                : t.cart.freeThresholdMet}
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.selectedColor}`}
                  className="flex gap-4 pb-5 border-b border-[#E5DCCD] last:border-b-0"
                >
                  <div className="w-24 shrink-0">
                    <FurnitureArtwork
                      imageUrl={item.imageUrl}
                      artworkKey={item.artworkKey}
                      alt={locale === 'ar' ? item.nameAr : item.nameEn}
                      aspectClassName="aspect-square"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#241B15] leading-snug line-clamp-2">
                          {locale === 'ar' ? item.nameAr : item.nameEn}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId, item.selectedColor)}
                          className="text-[#8C7B6B] hover:text-[#8C2D2D] transition-colors shrink-0 p-1 cursor-pointer"
                          aria-label={t.actions.remove}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#6A5B4E] mt-1 truncate">
                        {item.selectedColor}
                      </p>
                      {item.isDemo && (
                        <p className="text-[11px] text-[#9C7847] mt-0.5">{t.badges.demo}</p>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center border border-[#D8CEBF] bg-white">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.productId, item.selectedColor, item.quantity - 1)
                          }
                          className="w-8 h-8 inline-flex items-center justify-center text-[#3E2A1E] hover:bg-[#F2ECE3] cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.productId, item.selectedColor, item.quantity + 1)
                          }
                          className="w-8 h-8 inline-flex items-center justify-center text-[#3E2A1E] hover:bg-[#F2ECE3] cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-sm font-bold text-[#3E2A1E] tabular-nums">
                        {formatJOD(item.unitPrice * item.quantity, locale)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="px-6 py-5 bg-white border-t border-[#E5DCCD] space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-[#5A4B3E]">
                  <span>{t.cart.subtotal}</span>
                  <span className="tabular-nums font-medium">{formatJOD(cartSubtotal, locale)}</span>
                </div>
                <div className="flex justify-between text-[#5A4B3E]">
                  <span>{t.cart.delivery}</span>
                  <span className="tabular-nums font-medium">
                    {deliveryFee === 0 ? t.cart.freeDelivery : formatJOD(deliveryFee, locale)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-[#241B15] pt-2 border-t border-[#EDE6DA]">
                  <span>{t.cart.total}</span>
                  <span className="tabular-nums">{formatJOD(total, locale)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate({ page: 'checkout' });
                }}
                className="w-full py-3.5 bg-[#3E2A1E] text-[#FAF7F2] text-sm font-semibold hover:bg-[#5C402E] transition-colors cursor-pointer"
              >
                {t.actions.checkout} · {t.badges.cod}
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
