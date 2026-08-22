import React from 'react';
import { useShop } from '../context/ShopContext';
import { Page } from '../types';
import { Instagram, Facebook, Youtube, MessageCircle, Phone, Mail, MapPin, ExternalLink } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

const AMAZON_STORE_URL = 'https://www.amazon.in/stores/KillusFashion/page/64F63DC1-7F27-424F-9AC2-8C5EDF226B84?lp_asin=B0G825FPHH&ref_=ast_bln';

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
    <footer className="bg-[#10101E] text-white pt-16 pb-10 border-t border-white/10 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/10">

          {/* Brand Info (2 Columns) */}
          <div className="lg:col-span-2 space-y-6">
            <div onClick={() => handlePageClick('home')}>
              <BrandLogo variant="footer" />
            </div>

            <p className="text-white/85 font-sans text-sm leading-relaxed max-w-sm font-normal">
              Killu's Fashion brings you bright, playful, and premium kids' clothing for boys and girls aged 6 months to 12 years. Available with fast delivery on Amazon India! 🌈
            </p>

            {/* Contact Info */}
            <div className="space-y-2.5 text-xs text-white/75 font-sans">
              <div className="flex items-start gap-2.5">
                <MapPin size={15} className="text-[#FF9900] flex-shrink-0 mt-0.5" />
                <span className="leading-snug">G-8, Times Trade Center, Opp Polaris Shopping Centre, Puna Canal Road, Surat, Gujarat 395010, India</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone size={15} className="text-[#FF9900]" />
                <a href="tel:+918000903192" className="hover:text-[#FFB800] transition-colors font-bold">+91 80009 03192</a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail size={15} className="text-[#FF9900]" />
                <a href="mailto:help.killufashion@gmail.com" className="hover:text-[#FFB800] transition-colors font-bold">help.killufashion@gmail.com</a>
              </div>
            </div>

            {/* Social Links with Working YouTube */}
            <div className="flex items-center space-x-3 pt-2">
              <a
                href="https://www.instagram.com/killus_fashion/"
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-gradient-to-br hover:from-pink-500 hover:to-orange-400 flex items-center justify-center text-white transition-all duration-300 hover:scale-110 shadow-sm"
                title="Instagram – @killus_fashion"
              >
                <Instagram size={18} />
              </a>
              <a
                href="https://www.facebook.com/killuSFashion/"
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-blue-600 flex items-center justify-center text-white transition-all duration-300 hover:scale-110 shadow-sm"
                title="Facebook – Killu's Fashion"
              >
                <Facebook size={18} />
              </a>
              <a
                href="https://pin.it/7CEdceeRz"
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-red-600 flex items-center justify-center text-white transition-all duration-300 hover:scale-110 shadow-sm"
                title="Pinterest – Killu's Fashion"
                aria-label="Pinterest"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738.098.119.112.224.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z"/>
                </svg>
              </a>
              {/* Working YouTube Link */}
              <a
                href="https://www.youtube.com/@killusfashion"
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-red-600 flex items-center justify-center text-white transition-all duration-300 hover:scale-110 shadow-sm"
                title="YouTube – Killu's Fashion Official"
              >
                <Youtube size={18} />
              </a>
              {/* Telegram Link */}
              <a
                href="https://t.me/killus_fashion"
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#0088cc] flex items-center justify-center text-white transition-all duration-300 hover:scale-110 shadow-sm"
                title="Telegram – Killu's Fashion Official"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.14.18-.357.295-.6.295-.002 0-.003 0-.005 0l.213-3.054 5.56-5.022c.24-.213-.054-.334-.373-.121l-6.869 4.326-2.96-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.828.942z"/>
                </svg>
              </a>
              {/* Snapchat Link */}
              <a
                href="https://www.snapchat.com/add/killus_fashion"
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#FFFC00] flex items-center justify-center text-white hover:text-gray-900 transition-all duration-300 hover:scale-110 shadow-sm"
                title="Snapchat – Killu's Fashion"
                aria-label="Snapchat"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12.166.009C9.68.009 5.847 1.4 4.476 5.388c-.383 1.104-.3 2.387-.249 3.572-.307.156-.628.237-.96.237-.54 0-1.063-.241-1.449-.661-.128-.137-.332-.127-.448.022-.116.148-.094.36.05.477.48.387.849.555 1.29.661-.128.232-.195.493-.195.761 0 .912.738 1.65 1.65 1.65.08 0 .159-.006.235-.019C5.01 13.86 6.663 15.3 8.834 16.106c-.238.425-.686.714-1.213.714-.197 0-.387-.04-.56-.113-.134-.056-.285.005-.334.138-.05.133.009.283.143.338.415.164.851.248 1.296.248.607 0 1.184-.169 1.677-.477.173.485.287 1.008.287 1.559 0 .552-.114 1.074-.287 1.559-.492-.308-1.07-.477-1.677-.477-.445 0-.881.084-1.296.248-.134.055-.192.205-.143.338.05.133.2.194.334.138.173-.073.363-.113.56-.113.527 0 .975.289 1.213.714-2.17.806-3.824 2.246-4.435 4.044-.076.013-.155.019-.235.019-.912 0-1.65-.738-1.65-1.65 0-.268.067-.529.195-.761-.441-.106-.81-.274-1.29-.661-.144-.117-.166-.329-.05-.477.116-.149.32-.159.448-.022.386.42.909.661 1.449.661.332 0 .653-.081.96-.237-.051 1.185-.134 2.468.249 3.572C5.847 22.6 9.68 24 12.166 24c2.487 0 6.319-1.4 7.691-5.388.383-1.104.3-2.387.249-3.572.307.156.628.237.96.237.54 0 1.063-.241 1.449-.661.128-.137.332-.127.448.022.116.148.094.36-.05.477-.48.387-.849.555-1.29.661.128.232.195.493.195.761 0 .912-.738 1.65-1.65 1.65-.08 0-.159-.006-.235-.019-.611-1.798-2.265-3.238-4.435-4.044.238-.425.686-.714 1.213-.714.197 0 .387.04.56.113.134.056.285-.005.334-.138.05-.133-.009-.283-.143-.338-.415-.164-.851-.248-1.296-.248-.607 0-1.184.169-1.677.477-.173-.485-.287-1.008-.287-1.559 0-.552.114-1.074.287-1.559.492.308 1.07.477 1.677.477.445 0 .881-.084 1.296-.248.134-.055.192-.205.143-.338-.05-.133-.2-.194-.334-.138-.173.073-.363.113-.56.113-.527 0-.975-.289-1.213-.714 2.17-.806 3.824-2.246 4.435-4.044.076-.013.155-.019.235-.019.912 0 1.65-.738 1.65-1.65 0-.268-.067-.529-.195-.761.441-.106.81-.274 1.29-.661.144-.117.166-.329.05-.477-.116-.149-.32-.159-.448-.022-.386.42-.909.661-1.449.661-.332 0-.653-.081-.96-.237.051-1.185.134-2.468-.249-3.572C18.485 1.4 14.653.009 12.166.009z"/>
                </svg>
              </a>
              <button
                onClick={() => sendWhatsAppEnquiry()}
                className="w-10 h-10 rounded-full bg-emerald-600 hover:bg-emerald-500 flex items-center justify-center text-white transition-all duration-300 hover:scale-110 shadow-sm"
                title="WhatsApp – Chat with Us"
              >
                <MessageCircle size={18} />
              </button>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="font-display text-sm font-black text-[#FFB800] uppercase tracking-wider">
              Quick Links
            </h4>
            <ul className="space-y-3 text-xs font-display font-bold uppercase tracking-widest text-white/80">
              {[
                { label: 'Home', page: 'home' as Page },
                { label: 'Our Products', page: 'products' as Page },
                { label: 'About Us', page: 'about' as Page },
                { label: 'Contact Us', page: 'contact' as Page },
              ].map((item) => (
                <li key={item.page}>
                  <button onClick={() => handlePageClick(item.page)} className="hover:text-[#FFB800] transition-colors">
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Shop Categories */}
          <div className="space-y-4">
            <h4 className="font-display text-sm font-black text-[#FFB800] uppercase tracking-wider">
              Shop Categories
            </h4>
            <ul className="space-y-3 text-xs font-display font-bold uppercase tracking-widest text-white/80">
              {[
                { label: "Girls' Co-ord Sets", cat: 'girls-coord' },
                { label: "Boys' Co-ord Sets", cat: 'boys-coord' },
                { label: 'Party Dresses', cat: 'party-dress' },
                { label: 'Toddler Wear', cat: 'baby-wear' },
              ].map((item) => (
                <li key={item.cat}>
                  <button onClick={() => handleCategoryClick(item.cat)} className="hover:text-[#FFB800] transition-colors">
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Amazon & Support */}
          <div className="space-y-4">
            <h4 className="font-display text-sm font-black text-[#FFB800] uppercase tracking-wider">
              Shop & Support
            </h4>
            <ul className="space-y-3 text-xs font-display font-bold uppercase tracking-widest text-white/80">
              <li>
                <a href={AMAZON_STORE_URL} target="_blank" rel="noreferrer" className="hover:text-[#FF9900] transition-colors flex items-center gap-1.5">
                  <ExternalLink size={13} /> Amazon Store
                </a>
              </li>
              <li>
                <button onClick={() => handlePageClick('contact')} className="hover:text-[#FFB800] transition-colors">
                  Contact Support
                </button>
              </li>
              <li>
                <button onClick={() => sendWhatsAppEnquiry()} className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                  <MessageCircle size={13} /> WhatsApp Chat
                </button>
              </li>
            </ul>

            {/* Amazon badge */}
            <div className="mt-4 pt-4 border-t border-white/10">
              <a
                href={AMAZON_STORE_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-[#FF9900] hover:bg-[#e68a00] text-white text-xs font-display font-black px-4 py-2.5 rounded-full transition-all duration-300 shadow-amazon"
              >
                <ExternalLink size={13} />
                Shop on Amazon India
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-white/60 font-sans gap-2">
          <p>© 2026 Killu's Fashion. All rights reserved.</p>
          <p className="text-center font-medium">Official Kids' Clothing Brand | Available on Amazon India 🛒</p>
        </div>
      </div>
    </footer>
  );
};
