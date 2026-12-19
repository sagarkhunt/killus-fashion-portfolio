import React from 'react';
import { ShopProvider, useShop } from './context/ShopContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ExcelManagerModal } from './components/ExcelManagerModal';
import { AdminTools } from './components/AdminTools';
import { CartDrawer } from './components/CartDrawer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { VisitorAnalyticsPage } from './pages/VisitorAnalyticsPage';

const MainContent: React.FC = () => {
  const { currentPage, isAdmin } = useShop();

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage />;
      case 'products':
        return <ProductsPage />;
      case 'product-detail':
        return <ProductDetailPage />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'analytics':
        return <VisitorAnalyticsPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-killus-ivory font-sans text-killus-black antialiased selection:bg-killus-red selection:text-white">
      <Navbar />
      <div className="flex-1">{renderPage()}</div>
      <Footer />
      <ProductDetailModal />
      {isAdmin && <ExcelManagerModal />}
      {isAdmin && <AdminTools />}
      <CartDrawer />
      <WishlistDrawer />
    </div>
  );
};

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean; error: Error | null }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-killus-ivory p-6 text-center font-sans">
          <div className="max-w-md bg-white p-8 rounded-3xl shadow-xl border border-gray-150">
            <h2 className="text-2xl font-display font-black text-gray-900 mb-2">Refresh Required</h2>
            <p className="text-sm text-gray-500 mb-6">A minor display glitch occurred while switching products.</p>
            <button
              onClick={() => {
                window.location.hash = '';
                window.location.reload();
              }}
              className="px-6 py-2.5 bg-killus-red text-white font-bold rounded-full shadow-lg hover:bg-killus-red-hover transition-all"
            >
              Reload Store
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <ShopProvider>
        <MainContent />
      </ShopProvider>
    </ErrorBoundary>
  );
};

export default App;
