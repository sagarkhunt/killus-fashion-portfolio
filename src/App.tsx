import React from 'react';
import { ShopProvider, useShop } from './context/ShopContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';

const MainContent: React.FC = () => {
  const { currentPage } = useShop();

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage />;
      case 'products':
        return <ProductsPage />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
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
      <CartDrawer />
      <WishlistDrawer />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ShopProvider>
      <MainContent />
    </ShopProvider>
  );
};

export default App;
