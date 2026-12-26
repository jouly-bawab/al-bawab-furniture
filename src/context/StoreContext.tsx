import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  DEFAULT_HOMEPAGE_CONTENT,
  DEFAULT_STORE_SETTINGS,
  LEGACY_CUSTOM_CATEGORY_IDS,
  LEGACY_CUSTOM_CATEGORY_SLUGS,
  OFFICIAL_ESTABLISHED_YEAR,
  READY_TO_BUY_CATEGORIES,
  READY_TO_BUY_PRODUCTS,
} from '../data/demoCatalog';
import { auth, testConnection } from '../lib/firebase';
import {
  checkIsUserAdmin,
  fetchActiveProducts,
  fetchCategories,
  fetchHomepageContent,
  fetchStoreSettings,
} from '../lib/storeService';
import {
  CartItem,
  Category,
  HomepageContent,
  Locale,
  PageRoute,
  Product,
  StoreSettings,
  ToastMessage,
} from '../types/store';

const CART_KEY = 'albawab_cart_v1';
const WISHLIST_KEY = 'albawab_wishlist_v1';
const LOCALE_KEY = 'albawab_locale_v1';

interface StoreContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  route: PageRoute;
  navigate: (next: PageRoute) => void;
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  adminChecked: boolean;
  settings: StoreSettings;
  homepage: HomepageContent;
  categories: Category[];
  products: Product[];
  catalogLoading: boolean;
  isUsingDemoPreview: boolean;
  refreshCatalog: () => Promise<void>;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: CartItem) => void;
  updateCartQuantity: (productId: string, selectedColor: string, qty: number) => void;
  removeFromCart: (productId: string, selectedColor: string) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  toasts: ToastMessage[];
  showToast: (text: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function parseRouteFromLocation(): PageRoute {
  if (typeof window === 'undefined') return { page: 'home' };
  const rawPath = window.location.pathname.replace(/\/+$/, '') || '/';
  const rawHash = window.location.hash.replace(/^#/, '').replace(/\/+$/, '');
  const normalizedHash = rawHash ? (rawHash.startsWith('/') ? rawHash : `/${rawHash}`) : '';
  const path = (normalizedHash || rawPath).split('?')[0].toLowerCase();

  if (path === '/admin' || path === '/admin/login') return { page: 'admin' };
  if (path === '/shop') return { page: 'shop' };
  if (path.startsWith('/shop/')) return { page: 'shop', categorySlug: decodeURIComponent((normalizedHash || rawPath).slice(6)) };
  if (path.startsWith('/product/')) return { page: 'product', productId: decodeURIComponent((normalizedHash || rawPath).slice(9)) };
  if (path === '/checkout') return { page: 'checkout' };
  if (path === '/track') return { page: 'track' };
  if (path === '/custom-request') return { page: 'custom-request' };
  if (path === '/appointments') return { page: 'appointments' };
  if (path === '/wishlist') return { page: 'wishlist' };
  if (path === '/about') return { page: 'about' };
  if (path === '/contact') return { page: 'contact' };
  if (path === '/faq') return { page: 'faq' };
  if (path === '/privacy') return { page: 'privacy' };
  if (path === '/terms') return { page: 'terms' };
  return { page: 'home' };
}

function routeToPath(route: PageRoute): string {
  switch (route.page) {
    case 'home': return '/';
    case 'shop': return route.categorySlug ? `/shop/${encodeURIComponent(route.categorySlug)}` : '/shop';
    case 'product': return `/product/${encodeURIComponent(route.productId)}`;
    case 'checkout': return '/checkout';
    case 'order-confirmation': return '/checkout';
    case 'track': return '/track';
    case 'custom-request': return '/custom-request';
    case 'appointments': return '/appointments';
    case 'wishlist': return '/wishlist';
    case 'about': return '/about';
    case 'contact': return '/contact';
    case 'faq': return '/faq';
    case 'privacy': return '/privacy';
    case 'terms': return '/terms';
    case 'admin': return '/admin';
  }
}

function normalizeStoreSettings(dbSettings: StoreSettings | null): StoreSettings {
  if (!dbSettings) return DEFAULT_STORE_SETTINGS;
  const hasOldPhone = !dbSettings.phone || dbSettings.phone.includes('555 0198') || dbSettings.phone.includes('5550198');
  const hasOldAddress =
    !dbSettings.addressAr ||
    dbSettings.addressAr.includes('بيادر') ||
    dbSettings.addressAr.includes('وادي السير') ||
    (dbSettings.addressEn || '').includes('Bayader');
  const hasOldHero =
    (dbSettings.heroSubtitleAr || '').includes('عمّان') &&
    (dbSettings.heroSubtitleAr || '').includes('منجرتنا');

  const replaceEstYear = (s?: string) => (s || '').replace(/\b2003\b/g, '2006');

  return {
    ...DEFAULT_STORE_SETTINGS,
    ...dbSettings,
    establishedYear:
      !dbSettings.establishedYear || dbSettings.establishedYear === '2003'
        ? DEFAULT_STORE_SETTINGS.establishedYear
        : dbSettings.establishedYear,
    phone: hasOldPhone ? DEFAULT_STORE_SETTINGS.phone : dbSettings.phone,
    whatsapp: hasOldPhone ? DEFAULT_STORE_SETTINGS.whatsapp : dbSettings.whatsapp,
    addressAr: hasOldAddress ? DEFAULT_STORE_SETTINGS.addressAr : dbSettings.addressAr,
    addressEn: hasOldAddress ? DEFAULT_STORE_SETTINGS.addressEn : dbSettings.addressEn,
    heroTitleAr: hasOldHero ? DEFAULT_STORE_SETTINGS.heroTitleAr : replaceEstYear(dbSettings.heroTitleAr),
    heroTitleEn: hasOldHero ? DEFAULT_STORE_SETTINGS.heroTitleEn : replaceEstYear(dbSettings.heroTitleEn),
    heroSubtitleAr: hasOldHero ? DEFAULT_STORE_SETTINGS.heroSubtitleAr : replaceEstYear(dbSettings.heroSubtitleAr),
    heroSubtitleEn: hasOldHero ? DEFAULT_STORE_SETTINGS.heroSubtitleEn : replaceEstYear(dbSettings.heroSubtitleEn),
    footerNoteAr: dbSettings.footerNoteAr ? replaceEstYear(dbSettings.footerNoteAr) : DEFAULT_STORE_SETTINGS.footerNoteAr,
    footerNoteEn: dbSettings.footerNoteEn ? replaceEstYear(dbSettings.footerNoteEn) : DEFAULT_STORE_SETTINGS.footerNoteEn,
  };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    const saved = typeof window !== 'undefined' ? window.localStorage.getItem(LOCALE_KEY) : null;
    return saved === 'en' ? 'en' : 'ar';
  });

  const [route, setRoute] = useState<PageRoute>(() => parseRouteFromLocation());
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecked, setAdminChecked] = useState(false);

  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [homepage, setHomepage] = useState<HomepageContent>(DEFAULT_HOMEPAGE_CONTENT);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [isUsingDemoPreview, setIsUsingDemoPreview] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => loadJson<CartItem[]>(CART_KEY, []));
  const [wishlist, setWishlist] = useState<string[]>(() => loadJson<string[]>(WISHLIST_KEY, []));
  const [cartOpen, setCartOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const estYear = settings.establishedYear || OFFICIAL_ESTABLISHED_YEAR;
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
    document.title =
      locale === 'ar'
        ? `${settings.storeNameAr} | ${settings.storeNameEn} — الحصن، إربد منذ ${estYear}`
        : `${settings.storeNameEn} | ${settings.storeNameAr} — Al-Husn, Irbid Since ${estYear}`;
  }, [locale, settings.establishedYear, settings.storeNameAr, settings.storeNameEn]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRouteFromLocation());
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onPopState);
    };
  }, []);

  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        setAdminChecked(false);
        const allowed = await checkIsUserAdmin(
          nextUser.uid,
          nextUser.email,
          nextUser.emailVerified,
        );
        setIsAdmin(allowed);
        setAdminChecked(true);
      } else {
        setIsAdmin(false);
        setAdminChecked(true);
      }
    });
    return () => unsub();
  }, []);

  const refreshCatalog = useCallback(async () => {
    setCatalogLoading(true);
    try {
      const [dbSettings, dbHomepage, dbCats, dbProds] = await Promise.all([
        fetchStoreSettings().catch(() => null),
        fetchHomepageContent().catch(() => null),
        fetchCategories().catch(() => []),
        fetchActiveProducts().catch(() => []),
      ]);

      setSettings(normalizeStoreSettings(dbSettings));
      if (dbHomepage) {
        const fixYear = (s: string) => s.replace(/\b2003\b/g, '2006');
        setHomepage({
          ...DEFAULT_HOMEPAGE_CONTENT,
          ...dbHomepage,
          heroTitleAr: fixYear(dbHomepage.heroTitleAr || DEFAULT_HOMEPAGE_CONTENT.heroTitleAr),
          heroTitleEn: fixYear(dbHomepage.heroTitleEn || DEFAULT_HOMEPAGE_CONTENT.heroTitleEn),
          heroSubtitleAr: fixYear(dbHomepage.heroSubtitleAr || DEFAULT_HOMEPAGE_CONTENT.heroSubtitleAr),
          heroSubtitleEn: fixYear(dbHomepage.heroSubtitleEn || DEFAULT_HOMEPAGE_CONTENT.heroSubtitleEn),
          aboutEyebrowAr: fixYear(dbHomepage.aboutEyebrowAr || DEFAULT_HOMEPAGE_CONTENT.aboutEyebrowAr),
          aboutEyebrowEn: fixYear(dbHomepage.aboutEyebrowEn || DEFAULT_HOMEPAGE_CONTENT.aboutEyebrowEn),
          aboutDescAr: fixYear(dbHomepage.aboutDescAr || DEFAULT_HOMEPAGE_CONTENT.aboutDescAr),
          aboutDescEn: fixYear(dbHomepage.aboutDescEn || DEFAULT_HOMEPAGE_CONTENT.aboutDescEn),
        });
      } else {
        setHomepage(DEFAULT_HOMEPAGE_CONTENT);
      }

      // Keep ready-to-buy catalog strictly separated from large custom furniture projects
      const readyCats = dbCats.filter(
        (c) =>
          c.isActive !== false &&
          !LEGACY_CUSTOM_CATEGORY_SLUGS.has(c.slug) &&
          !LEGACY_CUSTOM_CATEGORY_IDS.has(c.id),
      );
      const readyProds = dbProds.filter(
        (p) => !LEGACY_CUSTOM_CATEGORY_IDS.has(p.categoryId),
      );

      if (readyCats.length > 0 || readyProds.length > 0) {
        setCategories(readyCats.length > 0 ? readyCats : READY_TO_BUY_CATEGORIES);
        setProducts(readyProds);
        setIsUsingDemoPreview(false);
      } else {
        // Show clearly flagged ready-to-buy demo catalog until seeded in Firestore
        setCategories(READY_TO_BUY_CATEGORIES);
        setProducts(READY_TO_BUY_PRODUCTS);
        setIsUsingDemoPreview(true);
      }
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  const navigate = useCallback((next: PageRoute) => {
    setRoute(next);
    const targetPath = routeToPath(next);
    if (window.location.pathname !== targetPath) {
      try {
        window.history.pushState({}, '', targetPath);
      } catch {
        // ignore sandbox history errors
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const showToast = useCallback((text: string, type: ToastMessage['type'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToCart = useCallback((item: CartItem) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (c) => c.productId === item.productId && c.selectedColor === item.selectedColor,
      );
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          quantity: Math.min(50, updated[idx].quantity + item.quantity),
        };
        return updated;
      }
      return [...prev, item];
    });
  }, []);

  const updateCartQuantity = useCallback(
    (productId: string, selectedColor: string, qty: number) => {
      if (qty <= 0) {
        setCart((prev) =>
          prev.filter((c) => !(c.productId === productId && c.selectedColor === selectedColor)),
        );
        return;
      }
      setCart((prev) =>
        prev.map((c) =>
          c.productId === productId && c.selectedColor === selectedColor
            ? { ...c, quantity: Math.min(50, qty) }
            : c,
        ),
      );
    },
    [],
  );

  const removeFromCart = useCallback((productId: string, selectedColor: string) => {
    setCart((prev) =>
      prev.filter((c) => !(c.productId === productId && c.selectedColor === selectedColor)),
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
    );
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart],
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      locale,
      setLocale,
      route,
      navigate,
      authReady,
      user,
      isAdmin,
      adminChecked,
      settings,
      homepage,
      categories,
      products,
      catalogLoading,
      isUsingDemoPreview,
      refreshCatalog,
      cart,
      cartCount,
      cartSubtotal,
      cartOpen,
      setCartOpen,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      wishlist,
      toggleWishlist,
      toasts,
      showToast,
      dismissToast,
    }),
    [
      locale,
      setLocale,
      route,
      navigate,
      authReady,
      user,
      isAdmin,
      adminChecked,
      settings,
      homepage,
      categories,
      products,
      catalogLoading,
      isUsingDemoPreview,
      refreshCatalog,
      cart,
      cartCount,
      cartSubtotal,
      cartOpen,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      wishlist,
      toggleWishlist,
      toasts,
      showToast,
      dismissToast,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
