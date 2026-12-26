import { CartDrawer } from './components/CartDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ToastContainer } from './components/ToastContainer';
import { StoreProvider, useStore } from './context/StoreContext';
import { AdminPage } from './pages/AdminPage';
import { AppointmentsPage } from './pages/AppointmentsPage';
import { CheckoutPage, OrderConfirmationPage } from './pages/CheckoutPage';
import { CustomRequestPage } from './pages/CustomRequestPage';
import { HomePage } from './pages/HomePage';
import { AboutPage, ContactPage, FaqPage, LegalPage, WishlistPage } from './pages/InfoPages';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ShopPage } from './pages/ShopPage';
import { TrackOrderPage } from './pages/TrackOrderPage';

function AppShell() {
  const { route } = useStore();

  const renderPage = () => {
    switch (route.page) {
      case 'home':
        return <HomePage />;
      case 'shop':
        return <ShopPage initialCategorySlug={route.categorySlug} />;
      case 'product':
        return <ProductDetailPage productId={route.productId} />;
      case 'checkout':
        return <CheckoutPage />;
      case 'order-confirmation':
        return (
          <OrderConfirmationPage
            orderNumber={route.orderNumber}
            phone={route.phone}
            total={route.total}
          />
        );
      case 'track':
        return (
          <TrackOrderPage
            initialOrderNumber={route.orderNumber}
            initialPhone={route.phone}
          />
        );
      case 'custom-request':
        return <CustomRequestPage />;
      case 'appointments':
        return <AppointmentsPage />;
      case 'wishlist':
        return <WishlistPage />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'faq':
        return <FaqPage />;
      case 'privacy':
        return <LegalPage type="privacy" />;
      case 'terms':
        return <LegalPage type="terms" />;
      case 'admin':
        return <AdminPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#241B15]">
      <Header />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
      <CartDrawer />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}
