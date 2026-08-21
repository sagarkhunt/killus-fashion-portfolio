import React, { useState, useEffect } from 'react';
import { useShop } from '../context/ShopContext';
import { Page } from '../types';
import { ShoppingBag, Heart, Menu, X, Search, ChevronRight } from 'lucide-react';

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
        {/* Top Announcement Bar */}
        <div className="bg-killus-red text-white text-[11px] font-sans font-medium uppercase tracking-ultra text-center py-1.5 px-4 hidden sm:block">
          Worldwide Express Shipping &bull; Complimentary Saree Fall & Edging Included
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-1 sm:mt-0">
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
            <div className="flex items-center cursor-pointer" onClick={() => handleNavClick('home')}>
              <div className="relative group flex items-center gap-2">
                <img
                  src="/assets/brand/killus-logo-banner.jpg"
                  alt="KILLUS FASHION"
                  className="h-10 sm:h-12 w-auto object-contain bg-white/95 p-1 rounded-sm shadow-sm transition-transform duration-300 group-hover:scale-105"
                />
              </div>
            </div>

            {/* DESKTOP NAVIGATION LINKS */}
            <nav className="hidden lg:flex items-center space-x-10">
              {navLinks.map((link) => {
                const isActive = currentPage === link.page;
                return (
                  <button
                    key={link.page}
                    onClick={() => handleNavClick(link.page)}
                    className={`relative text-xs uppercase tracking-ultra font-sans font-semibold transition-colors duration-200 py-1 ${
                      isActive ? 'text-killus-red font-bold' : 'text-white/90 hover:text-white'
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-killus-red rounded-full animate-fade-in" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* RIGHT SIDE ACTIONS */}
            <div className="flex items-center space-x-4 sm:space-x-6">
              {/* Search Toggle */}
              <button
                onClick={() => setSearchBarOpen(!searchBarOpen)}
                className="p-2 text-white/80 hover:text-white transition-colors"
                title="Search Sarees"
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
                  <span className="absolute top-1 right-1 bg-killus-red text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-fade-in">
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
                  <span className="absolute top-1 right-1 bg-killus-red text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-fade-in">
                    {totalCartCount}
                  </span>
                )}
              </button>

              {/* Shop Now Primary CTA */}
              <button
                onClick={() => handleNavClick('products')}
                className="hidden sm:inline-flex items-center justify-center bg-killus-red hover:bg-killus-red-dark text-white text-xs uppercase tracking-ultra font-semibold px-5 py-2.5 rounded-sm transition-all duration-300 transform hover:-translate-y-0.5 shadow-dark-glow"
              >
                Explore Collection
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
                  placeholder="Search silk sarees, Banarasi, Organza, Kanjivaram..."
                  className="w-full bg-white/10 border border-white/20 text-white placeholder-white/50 text-sm rounded-sm py-2 px-4 focus:outline-none focus:border-killus-red transition-colors"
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
                <img
                  src="/assets/brand/killus-logo-banner.jpg"
                  alt="KILLUS FASHION"
                  className="h-10 w-auto bg-white p-1 rounded-sm"
                />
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
                      className={`flex items-center justify-between text-left text-sm uppercase tracking-ultra font-semibold py-2 border-b border-white/5 ${
                        isActive ? 'text-killus-red font-bold pl-2 border-killus-red/40' : 'text-white/80 hover:text-white'
                      }`}
                    >
                      <span>{link.label}</span>
                      <ChevronRight size={16} className={isActive ? 'text-killus-red' : 'text-white/30'} />
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Mobile Footer CTAs */}
            <div className="space-y-4 pt-6 border-t border-white/10">
              <button
                onClick={() => handleNavClick('products')}
                className="w-full bg-killus-red hover:bg-killus-red-dark text-white text-xs uppercase tracking-ultra font-bold py-3 rounded-sm text-center shadow-lg"
              >
                Explore Collection
              </button>

              <div className="text-center text-xs text-white/50 space-y-1">
                <p>KILLUS FASHION &bull; Premium Sarees</p>
                <p>Care Team: +91 98765 43210</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
