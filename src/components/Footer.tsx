import React from 'react';
import { useShop } from '../context/ShopContext';
import { Page } from '../types';
import { Instagram, Facebook, MessageCircle, Phone, Mail, MapPin } from 'lucide-react';

export const Footer: React.FC = () => {
  const { setCurrentPage, setFilterCategory, sendWhatsAppEnquiry } = useShop();

  const handlePageClick = (page: Page) => {
    setCurrentPage(page);
  };

  const handleCategoryClick = (cat: string) => {
    setFilterCategory(cat);
    setCurrentPage('products');
  };

  return (
    <footer className="bg-killus-black text-white pt-16 pb-8 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/10">
          {/* Brand Info (2 Columns on large screens) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center">
              <img
                src="/assets/brand/killus-logo-banner.jpg"
                alt="KILLUS FASHION"
                className="h-12 w-auto bg-white p-1 rounded-sm shadow-md"
              />
            </div>

            <p className="text-white/70 font-sans text-sm leading-relaxed max-w-sm">
              Celebrating Indian elegance through timeless sarees, handloom silks, and contemporary fashion designed for unforgettable moments.
            </p>

            <div className="space-y-2 text-xs text-white/60 font-sans">
              <div className="flex items-center gap-2">
                <MapPin size={14} className="text-killus-red" />
                <span>KILLUS FASHION Flagship Studio, India</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-killus-red" />
                <span>+91 98765 43210</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={14} className="text-killus-red" />
                <span>care@killusfashion.com</span>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex items-center space-x-4 pt-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-killus-red flex items-center justify-center text-white transition-colors"
                title="Instagram"
              >
                <Instagram size={18} />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-killus-red flex items-center justify-center text-white transition-colors"
                title="Facebook"
              >
                <Facebook size={18} />
              </a>
              <button
                onClick={() => sendWhatsAppEnquiry()}
                className="w-9 h-9 rounded-full bg-emerald-600 hover:bg-emerald-700 flex items-center justify-center text-white transition-colors"
                title="WhatsApp"
              >
                <MessageCircle size={18} />
              </button>
            </div>
          </div>

          {/* Column 1: Quick Links */}
          <div className="space-y-4">
            <h4 className="font-serif text-lg font-semibold text-killus-gold uppercase tracking-wider">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-xs font-sans uppercase tracking-widest text-white/70">
              <li>
                <button onClick={() => handlePageClick('home')} className="hover:text-killus-red transition-colors">
                  Home
                </button>
              </li>
              <li>
                <button onClick={() => handlePageClick('products')} className="hover:text-killus-red transition-colors">
                  Our Products
                </button>
              </li>
              <li>
                <button onClick={() => handlePageClick('about')} className="hover:text-killus-red transition-colors">
                  About Us
                </button>
              </li>
              <li>
                <button onClick={() => handlePageClick('contact')} className="hover:text-killus-red transition-colors">
                  Contact Us
                </button>
              </li>
            </ul>
          </div>

          {/* Column 2: Collections */}
          <div className="space-y-4">
            <h4 className="font-serif text-lg font-semibold text-killus-gold uppercase tracking-wider">
              Collections
            </h4>
            <ul className="space-y-2.5 text-xs font-sans uppercase tracking-widest text-white/70">
              <li>
                <button onClick={() => handleCategoryClick('silk')} className="hover:text-killus-red transition-colors">
                  Silk Sarees
                </button>
              </li>
              <li>
                <button onClick={() => handleCategoryClick('banarasi')} className="hover:text-killus-red transition-colors">
                  Banarasi Sarees
                </button>
              </li>
              <li>
                <button onClick={() => handleCategoryClick('designer')} className="hover:text-killus-red transition-colors">
                  Designer Sarees
                </button>
              </li>
              <li>
                <button onClick={() => handleCategoryClick('wedding')} className="hover:text-killus-red transition-colors">
                  Wedding Sarees
                </button>
              </li>
              <li>
                <button onClick={() => handleCategoryClick('partywear')} className="hover:text-killus-red transition-colors">
                  Party Wear
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Customer Care */}
          <div className="space-y-4">
            <h4 className="font-serif text-lg font-semibold text-killus-gold uppercase tracking-wider">
              Customer Care
            </h4>
            <ul className="space-y-2.5 text-xs font-sans uppercase tracking-widest text-white/70">
              <li>
                <button onClick={() => handlePageClick('contact')} className="hover:text-killus-red transition-colors">
                  Contact Studio
                </button>
              </li>
              <li>
                <a href="#shipping" className="hover:text-killus-red transition-colors">
                  Shipping &amp; Delivery
                </a>
              </li>
              <li>
                <a href="#returns" className="hover:text-killus-red transition-colors">
                  Returns &amp; Exchange
                </a>
              </li>
              <li>
                <a href="#privacy" className="hover:text-killus-red transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#terms" className="hover:text-killus-red transition-colors">
                  Terms of Service
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-white/50 font-sans">
          <p>&copy; 2026 KILLUS FASHION. All rights reserved.</p>
          <p className="mt-2 sm:mt-0">Premium Indian Saree &amp; Ethnic Fashion Boutique</p>
        </div>
      </div>
    </footer>
  );
};
