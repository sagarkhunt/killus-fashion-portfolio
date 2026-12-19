import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { resolveInquiryIdentifiers } from '../services/excelService';
import { Phone, Mail, MapPin, Clock, MessageCircle, Send, CheckCircle2, ShoppingBag } from 'lucide-react';

const BRAND_WHATSAPP_NUMBER = '918000903192';

export const ContactPage: React.FC = () => {
  const { sendWhatsAppEnquiry, setCurrentPage, cart } = useShop();

  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    subject: cart.length > 0 ? 'Order & Delivery Query' : 'Kids Outfit Sizing & Availability',
    message: '',
  });

  const [isSubmitted, setIsSubmitted] = useState(false);

  const buildInquiryText = () => {
    const siteBase = window.location.origin;
    const summarySkus: string[] = [];
    const cartDetails =
      cart.length > 0
        ? `\n🛍️ *Shopping Bag Items (${cart.length} designs / ${cart.reduce((s, it) => s + it.quantity, 0)} pcs):*\n` +
          cart
            .map((item, i) => {
              const { skuId } = resolveInquiryIdentifiers(item.product, item.selectedSize);
              summarySkus.push(skuId);
              return (
                `${i + 1}. *${item.product.name.split('|')[0].trim()}*\n` +
                `   🏷️ SKU ID: *${skuId}*\n` +
                `   💰 ₹${item.product.price.toLocaleString('en-IN')} | Size: ${item.selectedSize || 'Not selected'} | Qty: ${item.quantity}\n` +
                `   🔗 ${siteBase}/#product/${item.product.id}`
              );
            })
            .join('\n\n') +
          `\n\n🧾 *Summary SKUs:* *${summarySkus.join(', ')}*` +
          `\n💰 *Total Value: ₹${cartTotal.toLocaleString('en-IN')}*\n\n`
        : '\n\n';

    return (
      `🌟 *New Customer Inquiry - Killu's Fashion Kids*\n\n` +
      `👤 *Customer Name:* ${formData.fullName}\n` +
      `📱 *Mobile / Phone Number:* ${formData.phone}\n` +
      `✉️ *Email Address:* ${formData.email || 'Not provided'}\n` +
      `📌 *Subject:* ${formData.subject}` +
      cartDetails +
      `💬 *Message / Query:*\n${formData.message || 'I would like to inquire about my order / availability.'}\n\n` +
      `🛒 _Sent from Killu's Fashion Online Portfolio_`
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.fullName && formData.phone) {
      const inquiryText = buildInquiryText();
      const whatsappUrl = `https://wa.me/${BRAND_WHATSAPP_NUMBER}?text=${encodeURIComponent(inquiryText)}`;
      window.open(whatsappUrl, '_blank');
      setIsSubmitted(true);
    }
  };

  const getWhatsAppDirectUrl = () => {
    const inquiryText = buildInquiryText();
    return `https://wa.me/${BRAND_WHATSAPP_NUMBER}?text=${encodeURIComponent(inquiryText)}`;
  };

  return (
    <div className="min-h-screen pt-24 sm:pt-28 pb-24 bg-killus-ivory">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#120E24] via-[#21143D] to-[#120E24] text-white py-14 sm:py-16 mb-12 relative overflow-hidden shadow-xl border-b border-amber-500/20">
        <div className="absolute -top-10 right-1/4 w-96 h-96 bg-[#FF9900]/15 rounded-full blur-3xl pointer-events-none animate-float" />
        <div className="absolute -bottom-10 left-1/4 w-80 h-80 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute inset-0 stars-bg opacity-30 pointer-events-none" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-block bg-[#FF9900]/20 border border-[#FF9900]/40 text-[#FFB800] text-xs font-display font-black uppercase tracking-ultra px-4 py-1.5 rounded-full mb-3 shadow-xs">
            ✨ WE'RE HERE TO HELP
          </span>
          <h1 className="text-3xl sm:text-5xl font-display font-black mb-3 text-white">
            Contact Killu's Fashion 💬
          </h1>
          <div className="w-16 h-1 bg-[#FF9900] rounded-full mx-auto mb-4" />
          <p className="text-white/85 font-sans text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Have a question about size charts, new arrivals, or ordering for your little ones? Send your inquiry directly to our WhatsApp support team!
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 sm:gap-10">
          
          {/* Left Column: Contact Cards */}
          <div className="space-y-5 lg:col-span-1">
            <div className="bg-white p-6 rounded-3xl shadow-kids-card border border-gray-100 flex items-start gap-4">
              <div className="p-3 bg-amber-100 text-[#FF9900] rounded-2xl flex-shrink-0">
                <Phone size={22} />
              </div>
              <div>
                <h3 className="font-display text-base font-black text-gray-900 mb-1">
                  Phone &amp; WhatsApp
                </h3>
                <a href="tel:+918000903192" className="text-sm font-sans text-gray-800 hover:text-[#FF9900] font-black block mb-1">
                  +91 80009 03192
                </a>
                <p className="text-xs font-sans text-gray-500">Mon – Sat: 10:00 AM – 7:00 PM IST</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-kids-card border border-gray-100 flex items-start gap-4">
              <div className="p-3 bg-sky-100 text-sky-600 rounded-2xl flex-shrink-0">
                <Mail size={22} />
              </div>
              <div>
                <h3 className="font-display text-base font-black text-gray-900 mb-1">
                  Email Assistance
                </h3>
                <a href="mailto:help.killufashion@gmail.com" className="text-sm font-sans text-gray-800 hover:text-[#FF9900] font-bold block mb-1">
                  help.killufashion@gmail.com
                </a>
                <p className="text-xs font-sans text-gray-500">We reply within 24 hours</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-kids-card border border-gray-100 flex items-start gap-4">
              <div className="p-3 bg-emerald-100 text-emerald-600 rounded-2xl flex-shrink-0">
                <MapPin size={22} />
              </div>
              <div>
                <h3 className="font-display text-base font-black text-gray-900 mb-1">
                  Headquarters &amp; Studio
                </h3>
                <p className="text-xs font-sans text-gray-600 mb-1 leading-relaxed">
                  G-8, Times Trade Center, Opp Polaris Shopping Centre, Puna Canal Road, Surat, Gujarat 395010, India
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-kids-card border border-gray-100 flex items-start gap-4">
              <div className="p-3 bg-amber-100 text-amber-600 rounded-2xl flex-shrink-0">
                <Clock size={22} />
              </div>
              <div>
                <h3 className="font-display text-base font-black text-gray-900 mb-1">
                  Business Hours
                </h3>
                <p className="text-xs font-sans text-gray-600 mb-1">Monday – Saturday: 10 AM – 8 PM IST</p>
                <p className="text-xs font-sans text-gray-500">Sunday: Closed (WhatsApp open 24/7)</p>
              </div>
            </div>

            {/* Direct WhatsApp CTA Card */}
            <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 text-white p-7 rounded-3xl shadow-xl space-y-4">
              <div className="flex items-center gap-3">
                <MessageCircle size={28} />
                <h3 className="font-display text-lg font-black">Instant WhatsApp Support</h3>
              </div>
              <p className="text-xs font-sans text-white/85 leading-relaxed font-medium">
                Need quick advice on sizing, age fit, or live product photos? Chat directly with us on WhatsApp mobile.
              </p>
              <button
                onClick={() => sendWhatsAppEnquiry()}
                className="w-full bg-white hover:bg-emerald-50 text-emerald-800 text-xs font-display font-black uppercase tracking-ultra py-3.5 rounded-full flex items-center justify-center gap-2 transition-colors shadow-md"
              >
                <span>Chat on WhatsApp (+91 80009 03192)</span>
              </button>
            </div>
          </div>

          {/* Right Column: Contact Form with Mobile WhatsApp Logic */}
          <div className="lg:col-span-2 bg-white p-7 sm:p-10 rounded-3xl shadow-kids-card border border-gray-100">
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-2xl sm:text-3xl font-display font-black text-gray-900">
                Send Us a Message
              </h2>
              <div className="p-1.5 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center shadow-xs">
                <MessageCircle size={24} className="fill-emerald-600/20" />
              </div>
            </div>
            <p className="text-xs font-sans text-gray-600 mb-8 font-medium">
              Fill in your details and mobile number below — your inquiry will be instantly forwarded directly to our support WhatsApp.
            </p>

            {isSubmitted ? (
              <div className="bg-emerald-50 border-2 border-emerald-300 text-emerald-900 p-8 rounded-3xl text-center space-y-4 animate-fade-in">
                <CheckCircle2 size={52} className="text-emerald-600 mx-auto" />
                <h3 className="font-display text-2xl font-black text-emerald-900">Inquiry Sent Successfully! 🎉</h3>
                <p className="text-xs sm:text-sm font-sans max-w-md mx-auto text-emerald-800 font-medium leading-relaxed">
                  Thank you <strong>{formData.fullName}</strong>! Your inquiry with mobile number <strong>{formData.phone}</strong> has been forwarded to our WhatsApp support (+91 80009 03192).
                </p>
                <div className="pt-2 flex flex-wrap justify-center gap-3">
                  <a
                    href={getWhatsAppDirectUrl()}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-display font-black uppercase tracking-wider py-3 px-6 rounded-full shadow-md transition-all"
                  >
                    <MessageCircle size={16} />
                    <span>Open WhatsApp Chat Again</span>
                  </a>
                  <button
                    onClick={() => {
                      setIsSubmitted(false);
                      setFormData({ fullName: '', email: '', phone: '', subject: 'Kids Outfit Sizing & Availability', message: '' });
                    }}
                    className="bg-gray-900 hover:bg-gray-800 text-white text-xs font-display font-black uppercase tracking-wider py-3 px-6 rounded-full transition-all"
                  >
                    Send Another Message
                  </button>
                </div>
              </div>
            ) : (
              <div>
                {cart.length > 0 && (
                  <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-amber-100 text-amber-700 rounded-xl flex-shrink-0">
                        <ShoppingBag size={18} />
                      </div>
                      <div>
                        <h4 className="font-display text-xs font-black text-amber-950 uppercase tracking-wider">
                          Shopping Bag Attached ({cart.length} design{cart.length > 1 ? 's' : ''} · {cart.reduce((s, it) => s + it.quantity, 0)} pcs)
                        </h4>
                        <p className="text-[11px] font-sans text-amber-800">
                          Total Value: <strong className="text-amber-950">₹{cartTotal.toLocaleString('en-IN')}</strong>. All items will be included in your WhatsApp checkout inquiry.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-display font-black uppercase tracking-wider text-gray-800 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      placeholder="e.g. Sagar Khunt"
                      className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-sans font-bold text-gray-900 focus:outline-none focus:border-[#FF9900] focus:bg-white transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-display font-black uppercase tracking-wider text-gray-800 mb-2">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="e.g. sagarkhunt4521@gmail.com"
                      className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-sans font-bold text-gray-900 focus:outline-none focus:border-[#FF9900] focus:bg-white transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-display font-black uppercase tracking-wider text-gray-800 mb-2">
                      Mobile / Phone Number * <span className="text-[#FF9900] text-[10px]">(WhatsApp)</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="e.g. +91 97255 16774"
                      className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-sans font-black text-gray-900 focus:outline-none focus:border-[#FF9900] focus:bg-white transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-display font-black uppercase tracking-wider text-gray-800 mb-2">
                      Subject
                    </label>
                    <select
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-display font-bold text-gray-900 focus:outline-none focus:border-[#FF9900] focus:bg-white transition-colors"
                    >
                      <option value="Kids Outfit Sizing & Availability">Kids Outfit Sizing &amp; Availability</option>
                      <option value="Order & Delivery Query">Order &amp; Delivery Query</option>
                      <option value="Party Dress & Special Event Wear">Party Dress &amp; Special Event Wear</option>
                      <option value="Bulk / Return Gift Inquiries">Bulk / Return Gift Inquiries</option>
                      <option value="Other Query">Other Query</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-display font-black uppercase tracking-wider text-gray-800 mb-2">
                    Your Message / Inquiry *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Describe what you are looking for (e.g. sizing for age, color choice, or outfit question)..."
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-sans font-bold text-gray-900 focus:outline-none focus:border-[#E11D48] focus:bg-white transition-colors resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#E11D48] hover:bg-[#BE123C] text-white font-display text-xs uppercase tracking-ultra font-black py-4 rounded-2xl flex items-center justify-center gap-2 shadow-md transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  <Send size={16} />
                  <span>Send Inquiry with Mobile Number</span>
                </button>
              </form>
              </div>
            )}

            {/* Quick Catalog CTA bottom */}
            <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-xs font-sans text-gray-600 font-medium">Looking for immediate shopping?</span>
              <button
                onClick={() => setCurrentPage('products')}
                className="inline-flex items-center gap-2 bg-[#FF9900] hover:bg-[#e68a00] text-white font-display font-black text-xs px-5 py-2.5 rounded-full shadow-md transition-all cursor-pointer"
              >
                <ShoppingBag size={14} />
                <span>Explore All 65+ Outfits</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
