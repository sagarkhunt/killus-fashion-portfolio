import React, { useState, useEffect } from 'react';
import { useShop } from '../context/ShopContext';
import { Page } from '../types';
import { ShoppingBag, Heart, Menu, X, Search, ChevronRight, FileSpreadsheet, BarChart3 } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export const Navbar: React.FC = () => {
  const {
    currentPage,
    setCurrentPage,
    cart,
    wishlist,
    setIsCartOpen,
    setIsWishlistOpen,
    searchQuery,
    setSearchQuery,
    setFilterCategory,
    isAdmin,
    setIsExcelManagerOpen,
  } = useShop();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchBarOpen, setSearchBarOpen] = useState(false);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalWishlistCount = wishlist.length;

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks: { label: string; page: Page }[] = [
    { label: 'Home', page: 'home' },
    { label: 'Products', page: 'products' },
    { label: 'About Us', page: 'about' },
    { label: 'Contact Us', page: 'contact' },
    ...(isAdmin ? [{ label: 'Visitor Analytics', page: 'analytics' as Page }] : []),
  ];

  const handleNavClick = (page: Page) => {
    setCurrentPage(page);
    setMobileMenuOpen(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setFilterCategory('all');
      setCurrentPage('products');
      setSearchBarOpen(false);
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'bg-killus-black/95 backdrop-blur-md text-white py-3 shadow-xl border-b border-white/10'
            : currentPage === 'home'
            ? 'bg-gradient-to-b from-killus-black/90 via-killus-black/50 to-transparent text-white py-5'
            : 'bg-killus-black text-white py-4 shadow-md'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Mobile menu button */}
            <div className="flex items-center lg:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-white/90 hover:text-white transition-colors"
                aria-label="Open menu"
              >
                {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
              </button>
            </div>

            {/* BRAND LOGO */}
            <div onClick={() => handleNavClick('home')}>
              <BrandLogo />
            </div>

            {/* DESKTOP NAVIGATION LINKS */}
            <nav className="hidden lg:flex items-center space-x-10">
              {navLinks.map((link) => {
                const isActive =
                  currentPage === link.page || (link.page === 'products' && currentPage === 'product-detail');
                return (
                  <button
                    key={link.page}
                    onClick={() => handleNavClick(link.page)}
                    className={`relative text-xs uppercase tracking-ultra font-display font-bold transition-colors duration-200 py-1 ${
                      isActive ? 'text-killus-coral font-bold' : 'text-white/90 hover:text-white'
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-killus-coral rounded-full animate-fade-in" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* RIGHT SIDE ACTIONS */}
            <div className="flex items-center space-x-3 sm:space-x-5">
              {/* Excel Manager Button (Admin Mode) */}
              {isAdmin && (
                <button
                  onClick={() => setIsExcelManagerOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-300 text-xs font-display font-bold transition-all shadow-sm cursor-pointer"
                  title="Open Excel Import/Export Manager"
                >
                  <FileSpreadsheet size={14} className="text-emerald-400" />
                  <span className="hidden md:inline">Excel Data</span>
                </button>
              )}

              {/* Search Toggle */}
              <button
                onClick={() => setSearchBarOpen(!searchBarOpen)}
                className="p-2 text-white/80 hover:text-white transition-colors"
                title="Search Kids Clothing"
              >
                <Search size={20} />
              </button>

              {/* Wishlist Icon */}
              <button
                onClick={() => setIsWishlistOpen(true)}
                className="p-2 text-white/80 hover:text-white relative transition-colors"
                title="Wishlist"
              >
                <Heart size={21} />
                {totalWishlistCount > 0 && (
                  <span className="absolute top-1 right-1 bg-killus-coral text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-fade-in">
                    {totalWishlistCount}
                  </span>
                )}
              </button>

              {/* Cart Icon */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="p-2 text-white/80 hover:text-white relative transition-colors"
                title="Shopping Bag"
              >
                <ShoppingBag size={21} />
                {totalCartCount > 0 && (
                  <span className="absolute top-1 right-1 bg-killus-coral text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-fade-in">
                    {totalCartCount}
                  </span>
                )}
              </button>

              {/* Shop Now Primary CTA */}
              <button
                onClick={() => handleNavClick('products')}
                className="hidden sm:inline-flex items-center justify-center bg-killus-coral hover:bg-killus-coral-dark text-white text-xs uppercase tracking-ultra font-display font-bold px-5 py-2.5 rounded-full transition-all duration-300 hover:-translate-y-0.5 shadow-kids"
              >
                🛍️ Shop Now
              </button>
            </div>
          </div>

          {/* EXPANDABLE SEARCH BAR */}
          {searchBarOpen && (
            <div className="mt-3 pt-3 border-t border-white/10 animate-fade-in">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center max-w-xl mx-auto">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search kids clothing, co-ord sets, party dresses..."
                  className="w-full bg-white/10 border border-white/20 text-white placeholder-white/50 text-sm rounded-full py-2.5 px-5 focus:outline-none focus:border-killus-coral transition-colors"
                  autoFocus
                />
                <button
                  type="submit"
                  className="absolute right-2 text-white/70 hover:text-white px-2 py-1 bg-killus-red rounded-xs text-xs uppercase font-medium"
                >
                  Search
                </button>
              </form>
            </div>
          )}
        </div>
      </header>

      {/* MOBILE NAVIGATION DRAWER */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Drawer Content */}
          <div className="fixed inset-y-0 left-0 max-w-xs w-full bg-killus-black text-white shadow-2xl z-50 flex flex-col justify-between p-6 border-r border-white/10">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-white/10">
                <div onClick={() => handleNavClick('home')}>
                  <BrandLogo />
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-white/70 hover:text-white p-1"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Mobile Links */}
              <nav className="mt-8 flex flex-col space-y-6">
                {navLinks.map((link) => {
                  const isActive = currentPage === link.page;
                  return (
                    <button
                      key={link.page}
                      onClick={() => handleNavClick(link.page)}
                      className={`flex items-center justify-between text-left text-sm uppercase tracking-ultra font-display font-bold py-2 border-b border-white/5 ${
                        isActive ? 'text-killus-coral font-bold pl-2 border-killus-coral/40' : 'text-white/80 hover:text-white'
                      }`}
                    >
                      <span>{link.label}</span>
                      <ChevronRight size={16} className={isActive ? 'text-killus-coral' : 'text-white/30'} />
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Mobile Footer CTAs */}
            <div className="space-y-3 pt-6 border-t border-white/10">
              {isAdmin && (
                <>
                  <button
                    onClick={() => {
                      handleNavClick('analytics');
                    }}
                    className="w-full flex items-center justify-center gap-2 bg-indigo-600/30 hover:bg-indigo-600/40 border border-indigo-500/50 text-indigo-300 text-xs uppercase tracking-ultra font-display font-bold py-2.5 rounded-full text-center transition-colors cursor-pointer"
                  >
                    <BarChart3 size={15} className="text-indigo-400" />
                    <span>Visitor Analytics</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsExcelManagerOpen(true);
                      setMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-center gap-2 bg-emerald-600/30 hover:bg-emerald-600/40 border border-emerald-500/50 text-emerald-300 text-xs uppercase tracking-ultra font-display font-bold py-2.5 rounded-full text-center transition-colors cursor-pointer"
                  >
                    <FileSpreadsheet size={15} className="text-emerald-400" />
                    <span>Excel Manager</span>
                  </button>
                </>
              )}

              <button
                onClick={() => handleNavClick('products')}
                className="w-full bg-killus-coral hover:bg-killus-coral-dark text-white text-xs uppercase tracking-ultra font-display font-bold py-3 rounded-full text-center shadow-lg"
              >
                🛍️ Shop Kids Collection
              </button>

              <div className="text-center text-xs text-white/50 space-y-1">
                <p>Killu's Fashion • Kids Clothing</p>
                <p>WhatsApp: +91 80009 03192</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
