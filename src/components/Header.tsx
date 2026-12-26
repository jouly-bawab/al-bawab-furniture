import { useState } from 'react';
import { Globe, Heart, Menu, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getText } from '../lib/i18n';
import { PageRoute } from '../types/store';

export function Header() {
  const { locale, setLocale, route, navigate, cartCount, setCartOpen, wishlist, settings } = useStore();
  const t = getText(locale);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { label: string; target: PageRoute; key: string }[] = [
    { key: 'home', label: t.nav.home, target: { page: 'home' } },
    { key: 'shop', label: t.nav.shop, target: { page: 'shop' } },
    { key: 'custom-request', label: t.nav.custom, target: { page: 'custom-request' } },
    { key: 'appointments', label: t.nav.appointments, target: { page: 'appointments' } },
    { key: 'about', label: t.nav.about, target: { page: 'about' } },
    { key: 'contact', label: t.nav.contact, target: { page: 'contact' } },
  ];

  const handleNav = (target: PageRoute) => {
    navigate(target);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E5DCCD]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-[72px] flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav({ page: 'home' })}
          className="font-display-editorial text-2xl md:text-[26px] font-bold tracking-tight text-[#3E2A1E] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9C7847] rounded-sm"
        >
          {locale === 'ar' ? settings.storeNameAr : settings.storeNameEn}
        </button>

        {/* Zone 2: 6 requested single-line nav links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#5A4B3E]">
          {navItems.map((item) => {
            const active = route.page === item.key || (item.key === 'shop' && route.page === 'product');
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleNav(item.target)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9C7847] rounded-sm ${
                  active ? 'text-[#241B15] font-semibold' : 'hover:text-[#241B15]'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#9C7847]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language toggle, wishlist & cart (no public admin link) */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 h-10 text-xs font-semibold text-[#5A4B3E] hover:text-[#241B15] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            aria-label={locale === 'ar' ? 'Switch to English' : 'التبديل للعربية'}
          >
            <Globe className="w-4 h-4" />
            <span>{locale === 'ar' ? 'EN' : 'ع'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleNav({ page: 'wishlist' })}
            className="relative inline-flex items-center justify-center w-10 h-10 text-[#5A4B3E] hover:text-[#241B15] transition-colors cursor-pointer"
            aria-label={t.nav.wishlist}
            title={t.nav.wishlist}
          >
            <Heart className="w-[18px] h-[18px]" />
            {wishlist.length > 0 && (
              <span className="absolute top-1.5 end-1.5 min-w-[16px] h-4 px-1 bg-[#9C7847] text-[#FAF7F2] text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums">
                {wishlist.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="inline-flex items-center gap-2 px-4 h-10 bg-[#3E2A1E] text-[#FAF7F2] text-xs font-semibold hover:bg-[#5C402E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            aria-label={t.cart.title}
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="tabular-nums">{cartCount}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 text-[#3E2A1E] cursor-pointer"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Sheet */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#FAF7F2] border-t border-[#E5DCCD] px-4 py-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => handleNav(item.target)}
              className={`block w-full text-start px-3 py-3 text-sm font-medium border-b border-[#EDE6DA] cursor-pointer ${
                route.page === item.key ? 'text-[#3E2A1E] font-bold' : 'text-[#5A4B3E]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="flex items-center justify-between pt-3 px-3">
            <button
              type="button"
              onClick={() => {
                setLocale(locale === 'ar' ? 'en' : 'ar');
                setMobileOpen(false);
              }}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#3E2A1E] py-2 cursor-pointer"
            >
              <Globe className="w-4 h-4" />
              <span>{locale === 'ar' ? 'English (LTR)' : 'العربية (RTL)'}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
