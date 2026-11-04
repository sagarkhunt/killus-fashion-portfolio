import React from 'react';
import { useShop } from '../context/ShopContext';
import { Smile, Shirt, ShieldCheck, Star, Truck, MessageCircle } from 'lucide-react';

export const WhyKillus: React.FC = () => {
  const { sendWhatsAppEnquiry } = useShop();

  const features = [
    {
      icon: <Shirt className="w-7 h-7 text-[#FF9900]" />,
      bg: 'bg-amber-100',
      title: 'Soft & Safe Fabrics',
      description: 'Every outfit is crafted from skin-friendly, breathable cotton and blended fabrics — gentle on little ones, tough on wear.',
      color: 'hover:border-amber-400',
    },
    {
      icon: <Smile className="w-7 h-7 text-sky-600" />,
      bg: 'bg-sky-100',
      title: 'Fun, Trendy Designs',
      description: "From matching co-ords to elegant party sets — our designs are bold, playful and crafted to match kids' vibrant personalities.",
      color: 'hover:border-sky-400',
    },
    {
      icon: <Star className="w-7 h-7 text-amber-600" />,
      bg: 'bg-amber-100',
      title: 'Premium Quality',
      description: 'Each piece passes strict quality checks for stitching, color fastness, and comfort — because your child deserves the best.',
      color: 'hover:border-amber-400',
    },
    {
      icon: <ShieldCheck className="w-7 h-7 text-[#E11D48]" />,
      bg: 'bg-rose-100',
      title: 'Direct From Manufacturer',
      description: 'Authentic designer wear direct from our Surat studio — verified quality, quick dispatch and complete customer satisfaction.',
      color: 'hover:border-rose-400',
    },
    {
      icon: <Truck className="w-7 h-7 text-purple-600" />,
      bg: 'bg-purple-100',
      title: 'Pan-India Delivery',
      description: 'Fast and reliable delivery to your doorstep across India. Order from anywhere, receive everywhere.',
      color: 'hover:border-purple-400',
    },
    {
      icon: <MessageCircle className="w-7 h-7 text-emerald-600" />,
      bg: 'bg-emerald-100',
      title: 'WhatsApp Support',
      description: 'Have questions about sizing or availability? Chat with us directly on WhatsApp for instant, friendly assistance.',
      color: 'hover:border-emerald-400',
    },
  ];

  return (
    <section className="py-16 sm:py-20 bg-[#FFFDF9] relative overflow-hidden border-t border-gray-100">
      {/* Decorative background stars */}
      <div className="absolute inset-0 stars-bg opacity-50" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="inline-block bg-amber-100 border border-amber-300 text-amber-900 text-xs font-display font-black uppercase tracking-ultra px-4 py-1.5 rounded-full mb-3 shadow-xs">
            🌟 WHY CHOOSE US
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-black text-gray-900 mb-3">
            Crafted for Happy, Confident Kids 🌟
          </h2>
          <div className="w-16 h-1 bg-[#FF9900] rounded-full mx-auto mb-4" />
          <p className="text-gray-700 font-sans text-sm sm:text-base leading-relaxed font-medium">
            At Killu's Fashion, every outfit is designed with love — combining comfort, style and durability for the little explorers in your life.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {features.map((item, index) => (
            <div
              key={index}
              className={`group bg-white p-7 rounded-3xl shadow-kids-card hover:shadow-kids-card-hover border border-gray-100 ${item.color} transition-all duration-300 hover:-translate-y-1.5 cursor-default`}
            >
              {/* Icon */}
              <div className={`w-14 h-14 rounded-2xl ${item.bg} flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-110 shadow-xs`}>
                {item.icon}
              </div>

              <h3 className="text-lg font-display font-black text-gray-900 mb-2.5 group-hover:text-[#FF9900] transition-colors">
                {item.title}
              </h3>

              <p className="text-gray-600 font-sans text-sm leading-relaxed font-normal">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        {/* Bottom CTA Strip */}
        <div className="mt-14 bg-gradient-to-r from-[#FF9900] via-[#FFB800] to-[#FFA000] p-1 rounded-3xl shadow-lg">
          <div className="bg-white rounded-[22px] px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <p className="font-display font-black text-xl text-gray-900">
                Questions about sizing or availability? 💬
              </p>
              <p className="text-sm text-gray-600 font-sans mt-1 font-medium">Our friendly team is ready to help you on WhatsApp!</p>
            </div>
            <button
              onClick={() => sendWhatsAppEnquiry()}
              className="inline-flex items-center gap-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-display font-black px-7 py-3.5 rounded-full text-sm transition-all duration-300 whitespace-nowrap shadow-md hover:-translate-y-0.5"
            >
              <MessageCircle size={18} />
              Chat on WhatsApp
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
