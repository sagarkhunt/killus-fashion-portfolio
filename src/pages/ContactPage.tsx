import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { Phone, Mail, MapPin, Clock, MessageCircle, Send, CheckCircle2 } from 'lucide-react';

export const ContactPage: React.FC = () => {
  const { sendWhatsAppEnquiry } = useShop();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    subject: 'Saree Order Enquiry',
    message: '',
  });

  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.fullName && formData.email && formData.message) {
      setIsSubmitted(true);
    }
  };

  return (
    <div className="min-h-screen pt-28 pb-24 bg-killus-ivory">
      {/* Header Banner */}
      <div className="bg-killus-black text-white py-16 mb-16 relative overflow-hidden">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-killus-gold text-xs font-sans font-bold uppercase tracking-ultra block mb-2">
            STYLING CONSULTATION &amp; INQUIRIES
          </span>
          <h1 className="text-4xl sm:text-5xl font-serif font-light mb-4">
            Get In Touch With KILLUS FASHION
          </h1>
          <div className="w-16 h-0.5 bg-killus-red mx-auto mb-4" />
          <p className="text-white/80 font-sans text-sm sm:text-base max-w-xl mx-auto">
            We'd love to hear from you. Whether you need styling advice, order tracking, or custom saree consultation, our boutique team is here to assist you.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Left Column: Contact Cards */}
          <div className="space-y-6 lg:col-span-1">
            <div className="bg-white p-6 rounded-sm shadow-sm border border-gray-200 flex items-start gap-4">
              <div className="p-3 bg-killus-ivory text-killus-red rounded-xs">
                <Phone size={22} />
              </div>
              <div>
                <h3 className="font-serif text-base font-semibold text-killus-black mb-1">
                  Phone &amp; Care
                </h3>
                <p className="text-xs font-sans text-gray-600 mb-1">+91 98765 43210</p>
                <p className="text-xs font-sans text-gray-400">Mon &ndash; Sat: 10:00 AM &ndash; 7:00 PM IST</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-sm shadow-sm border border-gray-200 flex items-start gap-4">
              <div className="p-3 bg-killus-ivory text-killus-red rounded-xs">
                <Mail size={22} />
              </div>
              <div>
                <h3 className="font-serif text-base font-semibold text-killus-black mb-1">
                  Email Assistance
                </h3>
                <p className="text-xs font-sans text-gray-600 mb-1">care@killusfashion.com</p>
                <p className="text-xs font-sans text-gray-400">Response within 24 hours guaranteed</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-sm shadow-sm border border-gray-200 flex items-start gap-4">
              <div className="p-3 bg-killus-ivory text-killus-red rounded-xs">
                <MapPin size={22} />
              </div>
              <div>
                <h3 className="font-serif text-base font-semibold text-killus-black mb-1">
                  Flagship Studio
                </h3>
                <p className="text-xs font-sans text-gray-600 mb-1">
                  KILLUS FASHION Atelier, Textile Avenue, Heritage City, India
                </p>
                <p className="text-xs font-sans text-gray-400">By Appointment &amp; Walk-in</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-sm shadow-sm border border-gray-200 flex items-start gap-4">
              <div className="p-3 bg-killus-ivory text-killus-red rounded-xs">
                <Clock size={22} />
              </div>
              <div>
                <h3 className="font-serif text-base font-semibold text-killus-black mb-1">
                  Business Hours
                </h3>
                <p className="text-xs font-sans text-gray-600 mb-1">Monday &ndash; Saturday: 10 AM &ndash; 8 PM IST</p>
                <p className="text-xs font-sans text-gray-400">Sunday: Closed (Online WhatsApp open)</p>
              </div>
            </div>

            {/* Direct WhatsApp CTA Card */}
            <div className="bg-gradient-to-br from-emerald-700 to-emerald-900 text-white p-6 rounded-sm shadow-xl space-y-4">
              <div className="flex items-center gap-3">
                <MessageCircle size={28} />
                <h3 className="font-serif text-lg font-semibold">Instant WhatsApp Consultation</h3>
              </div>
              <p className="text-xs font-sans text-white/80 leading-relaxed">
                Connect directly with our senior saree stylist on WhatsApp for real-time fabric videos and instant order queries.
              </p>
              <button
                onClick={() => sendWhatsAppEnquiry()}
                className="w-full bg-white text-emerald-800 hover:bg-emerald-50 text-xs font-sans font-bold uppercase tracking-ultra py-3 rounded-xs flex items-center justify-center gap-2 transition-colors shadow-md"
              >
                <span>Chat With Us on WhatsApp</span>
              </button>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-2 bg-white p-8 sm:p-10 rounded-sm shadow-luxury border border-gray-200">
            <h2 className="text-2xl sm:text-3xl font-serif text-killus-black font-semibold mb-2">
              Send Us a Message
            </h2>
            <p className="text-xs font-sans text-gray-500 mb-8">
              Fill in your details below and our concierge team will reach out promptly.
            </p>

            {isSubmitted ? (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-8 rounded-sm text-center space-y-4 animate-fade-in">
                <CheckCircle2 size={48} className="text-emerald-600 mx-auto" />
                <h3 className="font-serif text-2xl font-semibold">Thank You!</h3>
                <p className="text-xs font-sans max-w-md mx-auto">
                  Your message has been received by KILLUS FASHION. A styling representative will contact you at <strong>{formData.email}</strong> shortly.
                </p>
                <button
                  onClick={() => setIsSubmitted(false)}
                  className="bg-killus-black text-white text-xs font-sans font-bold uppercase tracking-wider py-2.5 px-6 rounded-xs mt-4"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-sans font-bold uppercase text-gray-700 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      placeholder="e.g. Ananya Sharma"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xs text-xs font-sans text-killus-black focus:outline-none focus:border-killus-red"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-sans font-bold uppercase text-gray-700 mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="e.g. ananya@example.com"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xs text-xs font-sans text-killus-black focus:outline-none focus:border-killus-red"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-sans font-bold uppercase text-gray-700 mb-2">
                      Phone Number (Optional)
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xs text-xs font-sans text-killus-black focus:outline-none focus:border-killus-red"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-sans font-bold uppercase text-gray-700 mb-2">
                      Subject
                    </label>
                    <select
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xs text-xs font-sans text-killus-black focus:outline-none focus:border-killus-red font-semibold"
                    >
                      <option value="Saree Order Enquiry">Saree Order Enquiry</option>
                      <option value="Bridal Trousseau Consultation">Bridal Trousseau Consultation</option>
                      <option value="Custom Blouse & Draping">Custom Blouse &amp; Draping</option>
                      <option value="Bulk / Wholesale Request">Bulk / Wholesale Request</option>
                      <option value="Other Query">Other Query</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-sans font-bold uppercase text-gray-700 mb-2">
                    Your Message *
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Tell us about the saree style, fabric preference, or occasion you are shopping for..."
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xs text-xs font-sans text-killus-black focus:outline-none focus:border-killus-red resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-killus-red hover:bg-killus-red-dark text-white font-sans text-xs uppercase tracking-ultra font-bold py-4 rounded-xs flex items-center justify-center gap-2 shadow-dark-glow transition-all"
                >
                  <Send size={16} />
                  <span>Send Message</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
