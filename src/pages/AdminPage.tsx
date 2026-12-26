import { useCallback, useEffect, useState } from 'react';
import {
  CalendarDays,
  Database,
  Download,
  FolderTree,
  Home,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Package,
  PenTool,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShieldCheck,
  ShoppingCart,
  Users,
  X,
} from 'lucide-react';
import { AdminCategoriesPanel } from '../components/admin/AdminCategoriesPanel';
import { AdminHomepagePanel } from '../components/admin/AdminHomepagePanel';
import {
  AdminAppointmentsPanel,
  AdminCustomersPanel,
  AdminCustomRequestsPanel,
} from '../components/admin/AdminOperationsPanel';
import { AdminOrdersPanel } from '../components/admin/AdminOrdersPanel';
import { AdminProductsPanel } from '../components/admin/AdminProductsPanel';
import { AdminSettingsPanel } from '../components/admin/AdminSettingsPanel';
import { useStore } from '../context/StoreContext';
import { signInWithGoogle, signOutUser } from '../lib/firebase';
import { getText, ORDER_STATUS_LABELS } from '../lib/i18n';
import {
  fetchAdminUsers,
  fetchAllAppointmentsAdmin,
  fetchAllCustomersAdmin,
  fetchAllCustomRequestsAdmin,
  fetchAllOrdersAdmin,
  fetchAllProductsAdmin,
  fetchCategories,
  seedDemoCatalog,
} from '../lib/storeService';
import { formatDateTime, formatJOD } from '../lib/validation';
import {
  AdminUserRecord,
  AppointmentRecord,
  Category,
  CustomerRecord,
  CustomRequestRecord,
  OrderRecord,
  Product,
} from '../types/store';

type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'homepage'
  | 'orders'
  | 'appointments'
  | 'custom'
  | 'customers'
  | 'settings';

export function AdminPage() {
  const { locale, user, authReady, isAdmin, adminChecked, settings, refreshCatalog, showToast } =
    useStore();
  const isAr = locale === 'ar';
  const t = getText(locale);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [customRequests, setCustomRequests] = useState<CustomRequestRecord[]>([]);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [admins, setAdmins] = useState<AdminUserRecord[]>([]);

  const loadAll = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [p, c, o, a, cr, cust, adm] = await Promise.all([
        fetchAllProductsAdmin(),
        fetchCategories(),
        fetchAllOrdersAdmin(),
        fetchAllAppointmentsAdmin(),
        fetchAllCustomRequestsAdmin(),
        fetchAllCustomersAdmin(),
        fetchAdminUsers(),
      ]);
      setProducts(p);
      setCategories(c);
      setOrders(o);
      setAppointments(a);
      setCustomRequests(cr);
      setCustomers(cust);
      setAdmins(adm);
      await refreshCatalog();
    } catch (err) {
      console.error('Admin load error:', err);
      showToast(t.errors.generic, 'error');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, refreshCatalog, showToast, t.errors.generic]);

  useEffect(() => {
    if (isAdmin && adminChecked) {
      loadAll();
    }
  }, [isAdmin, adminChecked, loadAll]);

  const handleSignIn = async () => {
    setAuthBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Google sign in error:', err);
      showToast(t.errors.generic, 'error');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const res = await seedDemoCatalog();
      await loadAll();
      showToast(
        isAr
          ? `تمت تهيئة قاعدة البيانات بنجاح: ${res.categories} فئات و ${res.products} منتجاً.`
          : `Seeded ${res.categories} categories and ${res.products} products into Firestore.`,
        'success',
      );
    } catch (err) {
      console.error('Seed error:', err);
      showToast(t.errors.generic, 'error');
    } finally {
      setSeeding(false);
    }
  };

  if (!authReady || (user && !adminChecked)) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-[#3E2A1E]" />
      </div>
    );
  }

  // Unauthenticated gate
  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20">
        <div className="bg-white border border-[#E5DCCD] p-8 sm:p-10 text-center space-y-6">
          <div className="w-14 h-14 mx-auto bg-[#F2ECE3] text-[#3E2A1E] flex items-center justify-center">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display-editorial text-3xl font-bold text-[#241B15]">
              {isAr ? 'لوحة إدارة منجرة البواب' : 'Al-Bawab Admin Dashboard'}
            </h1>
            <p className="text-sm text-[#6A5B4E] leading-relaxed">
              {isAr
                ? 'دخول محمي مخصص فقط لمشرفي المتجر الموثّقين عبر Google Authentication وقواعد أمان Firestore.'
                : 'Protected workspace restricted to authorized administrators verified via Google Sign-In and Firestore Security Rules.'}
            </p>
          </div>
          <button
            type="button"
            disabled={authBusy}
            onClick={handleSignIn}
            className="w-full h-12 bg-[#3E2A1E] text-[#FAF7F2] text-sm font-bold hover:bg-[#5C402E] disabled:opacity-60 inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {authBusy && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{t.actions.signInGoogle}</span>
          </button>
        </div>
      </div>
    );
  }

  // Authenticated but unauthorized
  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20">
        <div className="bg-white border border-[#E6C5C5] p-8 sm:p-10 text-center space-y-5">
          <div className="w-14 h-14 mx-auto bg-[#FBECEC] text-[#8C2D2D] flex items-center justify-center">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-[#241B15]">{t.errors.adminDenied}</h1>
          <p className="text-sm text-[#6A5B4E] leading-relaxed">
            {isAr
              ? 'الحساب الحالي غير مضاف في قائمة المشرفين المصرح لهم. يرجى التواصل مع مالك النظام لإضافة المعرف أدناه:'
              : 'Your account is not listed in authorized administrators. Ask the store owner to grant access using your UID:'}
          </p>
          <div className="bg-[#FAF7F2] border border-[#E5DCCD] p-3 text-xs space-y-1 text-start" dir="ltr">
            <p>
              <strong>Email:</strong> {user.email}
            </p>
            <p className="break-all">
              <strong>UID:</strong> {user.uid}
            </p>
          </div>
          <button
            type="button"
            onClick={() => signOutUser()}
            className="px-6 py-2.5 border border-[#3E2A1E] text-[#3E2A1E] text-sm font-semibold cursor-pointer"
          >
            {t.actions.signOut}
          </button>
        </div>
      </div>
    );
  }

  const newOrdersCount = orders.filter((o) => o.status === 'NEW').length;
  const completedOrdersCount = orders.filter((o) => o.status === 'COMPLETED').length;
  const pendingAppointmentsCount = appointments.filter(
    (a) => a.status === 'NEW' || a.status === 'RESCHEDULED',
  ).length;
  const pendingCustomCount = customRequests.filter(
    (r) => r.status === 'NEW' || r.status === 'REVIEWING',
  ).length;
  const totalRevenue = orders
    .filter((o) => o.status !== 'CANCELLED')
    .reduce((sum, o) => sum + Number(o.total || 0), 0);

  const navItems: {
    key: AdminTab;
    labelAr: string;
    labelEn: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }[] = [
    { key: 'overview', labelAr: 'نظرة عامة', labelEn: 'Overview', icon: LayoutDashboard },
    { key: 'products', labelAr: 'إدارة المنتجات', labelEn: 'Products', icon: Package, count: products.length },
    { key: 'categories', labelAr: 'إدارة الفئات', labelEn: 'Categories', icon: FolderTree, count: categories.length },
    { key: 'homepage', labelAr: 'محتوى الرئيسية والصور', labelEn: 'Homepage & Banners', icon: Home },
    { key: 'orders', labelAr: 'الطلبات', labelEn: 'Orders', icon: ShoppingCart, count: newOrdersCount || undefined },
    {
      key: 'appointments',
      labelAr: 'المواعيد',
      labelEn: 'Appointments',
      icon: CalendarDays,
      count: pendingAppointmentsCount || undefined,
    },
    {
      key: 'custom',
      labelAr: 'التصاميم الخاصة',
      labelEn: 'Custom Requests',
      icon: PenTool,
      count: pendingCustomCount || undefined,
    },
    { key: 'customers', labelAr: 'العملاء', labelEn: 'Customers', icon: Users },
    { key: 'settings', labelAr: 'إعدادات المتجر', labelEn: 'Store Settings', icon: Settings },
  ];

  const selectTab = (next: AdminTab) => {
    setTab(next);
    setMobileMenuOpen(false);
  };

  const sidebarContent = (
    <div className="space-y-4">
      <div className="pb-3 border-b border-[#EFE8DC] space-y-0.5">
        <p className="text-[11px] font-semibold text-[#9C7847]">
          {isAr ? 'إدارة المتجر · منجرة البواب' : 'Store Admin · Al-Bawab'}
        </p>
        <p className="text-sm font-bold text-[#241B15] truncate">{user.displayName || user.email}</p>
        <p className="text-[11px] text-[#7D6C5D] truncate" dir="ltr">
          {user.email}
        </p>
      </div>

      <nav className="space-y-1">
        {navItems.map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => selectTab(item.key)}
              className={`w-full px-3 py-2.5 text-sm font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#3E2A1E] text-[#FAF7F2]'
                  : 'text-[#4D3F33] hover:bg-[#F2ECE3]'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <item.icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{isAr ? item.labelAr : item.labelEn}</span>
              </span>
              {typeof item.count === 'number' && item.count > 0 && (
                <span
                  className={`text-[11px] font-bold tabular-nums px-1.5 py-0.5 ${
                    active ? 'bg-[#FAF7F2]/20 text-[#FAF7F2]' : 'text-[#9C7847]'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="pt-3 border-t border-[#EFE8DC] space-y-2">
        <a
          href="/api/export-zip"
          download="al-bawab-furniture-source.zip"
          className="w-full px-3 py-2 text-xs font-semibold text-[#3E2A1E] border border-[#D8CEBF] hover:bg-[#F2ECE3] flex items-center gap-2 justify-center"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{t.actions.downloadZip}</span>
        </a>
        <button
          type="button"
          onClick={() => signOutUser()}
          className="w-full px-3 py-2 text-xs font-semibold text-[#8C2D2D] hover:bg-[#FBECEC] flex items-center gap-2 justify-center cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{t.actions.signOut}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
      {/* Mobile Sidebar Bar */}
      <div className="lg:hidden mb-4 flex items-center justify-between bg-white border border-[#E5DCCD] px-4 py-3">
        <span className="text-sm font-bold text-[#241B15]">
          {isAr
            ? navItems.find((n) => n.key === tab)?.labelAr
            : navItems.find((n) => n.key === tab)?.labelEn}
        </span>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3E2A1E] border border-[#D8CEBF] px-3 py-1.5 cursor-pointer"
        >
          <Menu className="w-4 h-4" />
          <span>{isAr ? 'القائمة' : 'Menu'}</span>
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-[#1B140F]/60 flex"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <div className="w-72 max-w-[85vw] h-full overflow-y-auto bg-white p-5 shadow-2xl space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-[#6A5B4E] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {sidebarContent}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 bg-white border border-[#E5DCCD] p-4 lg:sticky lg:top-24">
          {sidebarContent}
        </aside>

        {/* Main Content Panel */}
        <main className="lg:col-span-9 space-y-6 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5DCCD] pb-4">
            <h1 className="font-display-editorial text-2xl sm:text-3xl font-bold text-[#241B15]">
              {isAr
                ? navItems.find((n) => n.key === tab)?.labelAr
                : navItems.find((n) => n.key === tab)?.labelEn}
            </h1>
            <button
              type="button"
              disabled={loading}
              onClick={loadAll}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#D8CEBF] text-xs font-semibold text-[#3E2A1E] hover:bg-[#F2ECE3] cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{isAr ? 'تحديث البيانات' : 'Refresh'}</span>
            </button>
          </div>

          {tab === 'overview' && (
            <div className="space-y-6">
              {products.length === 0 && (
                <div className="bg-[#F4ECE3] border border-[#C4A574] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h2 className="text-base font-bold text-[#241B15] inline-flex items-center gap-2">
                      <Database className="w-4 h-4 text-[#9C7847]" />
                      <span>
                        {isAr
                          ? 'قاعدة البيانات فارغة من المنتجات حالياً'
                          : 'No products stored in Firestore yet'}
                      </span>
                    </h2>
                    <p className="text-xs text-[#5A4B3E]">
                      {isAr
                        ? 'اضغط لتحميل الفئات السبع و14 منتجاً خشبياً جاهزاً وإعدادات المتجر الافتراضية إلى Firestore.'
                        : 'Seed all 7 ready-to-buy categories, 14 wooden products, and default store settings into Firestore.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={seeding}
                    onClick={handleSeed}
                    className="px-5 py-3 bg-[#3E2A1E] text-[#FAF7F2] text-xs font-bold inline-flex items-center gap-2 shrink-0 cursor-pointer"
                  >
                    {seeding && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>{t.actions.seedDemo}</span>
                  </button>
                </div>
              )}

              {/* KPI Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {[
                  { label: isAr ? 'إجمالي المبيعات' : 'Sales Volume', value: formatJOD(totalRevenue, locale) },
                  { label: isAr ? 'طلبات جديدة' : 'New Orders', value: newOrdersCount },
                  { label: isAr ? 'طلبات مكتملة' : 'Completed Orders', value: completedOrdersCount },
                  { label: isAr ? 'المنتجات' : 'Products', value: products.length },
                  { label: isAr ? 'الفئات' : 'Categories', value: categories.length },
                  { label: isAr ? 'مواعيد بانتظار التأكيد' : 'Pending Appointments', value: pendingAppointmentsCount },
                ].map((kpi) => (
                  <div key={kpi.label} className="bg-white border border-[#E5DCCD] p-5 space-y-1">
                    <p className="text-xs text-[#6A5B4E]">{kpi.label}</p>
                    <p className="text-2xl sm:text-3xl font-bold text-[#241B15] tabular-nums">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Quick Management Shortcuts */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    tab: 'products' as AdminTab,
                    title: isAr ? 'إضافة أو تعديل المنتجات' : 'Manage Products',
                    desc: isAr ? 'الأسعار، الصور، الألوان، والمخزون' : 'Prices, photos, options & stock',
                  },
                  {
                    tab: 'homepage' as AdminTab,
                    title: isAr ? 'تعديل الصفحة الرئيسية' : 'Edit Homepage',
                    desc: isAr ? 'العناوين، الصور، والبنر الترويجي' : 'Hero copy, images & promo banner',
                  },
                  {
                    tab: 'categories' as AdminTab,
                    title: isAr ? 'ترتيب وإدارة الفئات' : 'Organize Categories',
                    desc: isAr ? 'الصور، الترتيب، والحذف الآمن' : 'Images, sort order & safe delete',
                  },
                ].map((card) => (
                  <button
                    key={card.tab}
                    type="button"
                    onClick={() => selectTab(card.tab)}
                    className="text-start bg-white border border-[#E5DCCD] hover:border-[#9C7847] p-4 transition-colors cursor-pointer"
                  >
                    <p className="text-sm font-bold text-[#241B15]">{card.title}</p>
                    <p className="text-xs text-[#6A5B4E] mt-1">{card.desc}</p>
                  </button>
                ))}
              </div>

              {/* Recent Orders */}
              <div className="bg-white border border-[#E5DCCD] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#241B15]">
                    {isAr ? 'أحدث الطلبات' : 'Recent Orders'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => selectTab('orders')}
                    className="text-xs font-semibold text-[#9C7847] hover:underline cursor-pointer"
                  >
                    {isAr ? 'عرض الكل' : 'View all'}
                  </button>
                </div>
                {orders.length === 0 ? (
                  <p className="text-sm text-[#6A5B4E] py-4">
                    {isAr ? 'لا توجد طلبات مسجلة في قاعدة البيانات بعد.' : 'No orders recorded yet.'}
                  </p>
                ) : (
                  <div className="divide-y divide-[#EFE8DC]">
                    {orders.slice(0, 6).map((o) => (
                      <div
                        key={o.id}
                        className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <span className="font-bold text-[#3E2A1E] tabular-nums" dir="ltr">
                            {o.orderNumber}
                          </span>
                          <span className="mx-2 text-[#A89681]">·</span>
                          <span>
                            {o.customerName} ({o.city})
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span
                            className={`px-2 py-0.5 text-[11px] font-semibold border ${ORDER_STATUS_LABELS[o.status].color}`}
                          >
                            {isAr
                              ? ORDER_STATUS_LABELS[o.status].ar
                              : ORDER_STATUS_LABELS[o.status].en}
                          </span>
                          <span className="font-bold tabular-nums">
                            {formatJOD(o.total, locale)}
                          </span>
                          <span className="text-[#7D6C5D] tabular-nums">
                            {formatDateTime(o.createdAt, locale)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'products' && (
            <AdminProductsPanel products={products} categories={categories} onRefresh={loadAll} />
          )}

          {tab === 'categories' && (
            <AdminCategoriesPanel
              categories={categories}
              products={products}
              onRefresh={loadAll}
            />
          )}

          {tab === 'homepage' && (
            <AdminHomepagePanel products={products} onRefresh={loadAll} />
          )}

          {tab === 'orders' && <AdminOrdersPanel orders={orders} onRefresh={loadAll} />}

          {tab === 'appointments' && (
            <AdminAppointmentsPanel appointments={appointments} onRefresh={loadAll} />
          )}

          {tab === 'custom' && (
            <AdminCustomRequestsPanel requests={customRequests} onRefresh={loadAll} />
          )}

          {tab === 'customers' && <AdminCustomersPanel customers={customers} orders={orders} />}

          {tab === 'settings' && (
            <AdminSettingsPanel settings={settings} admins={admins} onRefresh={loadAll} />
          )}
        </main>
      </div>
    </div>
  );
}
