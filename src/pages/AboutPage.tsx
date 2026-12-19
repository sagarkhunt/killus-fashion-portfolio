import React from 'react';
import { useShop } from '../context/ShopContext';
import { Award, Compass, Eye, Heart, ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';
import { handleImgError } from '../utils/imageResolver';

export const AboutPage: React.FC = () => {
  const { setCurrentPage } = useShop();

  const coreValues = [
    {
      icon: <Award size={24} className="text-killus-coral" />,
      bg: 'bg-killus-coral/10',
      title: 'Skin-Friendly Fabrics',
      description: 'We prioritize ultra-soft, breathable cotton blends and natural fibers that protect delicate young skin during all-day wear.',
    },
    {
      icon: <Sparkles size={24} className="text-killus-gold-dark" />,
      bg: 'bg-killus-gold/10',
      title: 'Fun & Playful Designs',
      description: 'Bright prints, vibrant colors, and cute cuts that let kids express their joyful personalities and imagination.',
    },
    {
      icon: <ShieldCheck size={24} className="text-killus-mint-dark" />,
      bg: 'bg-killus-mint/10',
      title: 'Durable Quality',
      description: 'Reinforced stitching and color-fast fabrics designed to withstand active play, countless washes, and endless childhood adventures.',
    },
    {
      icon: <Eye size={24} className="text-killus-sky" />,
      bg: 'bg-killus-sky/10',
      title: 'Trendsetting Style',
      description: 'From ribbed Mandarin collar sets to charming party frocks, we bring designer mini-fashion to every celebration.',
    },
    {
      icon: <Heart size={24} className="text-killus-lavender" />,
      bg: 'bg-killus-lavender/10',
      title: 'Customer-First Care',
      description: 'Convenient direct shopping, instant WhatsApp customer support, and dedicated customer care.',
    },
  ];

  return (
    <div className="min-h-screen pt-24 sm:pt-28 pb-24 bg-killus-ivory">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-[#120E24] via-[#21143D] to-[#120E24] text-white py-16 sm:py-20 mb-16 relative overflow-hidden shadow-xl border-b border-amber-500/20">
        {/* Subtle Ambient Glowing Orbs */}
        <div className="absolute -top-10 left-1/4 w-96 h-96 bg-[#E11D48]/15 rounded-full blur-3xl pointer-events-none animate-float" />
        <div className="absolute -bottom-10 right-1/4 w-80 h-80 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute inset-0 stars-bg opacity-30 pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-block bg-[#E11D48]/20 border border-[#E11D48]/40 text-[#E11D48] text-xs font-display font-bold uppercase tracking-ultra px-4 py-1.5 rounded-full mb-4">
            🌟 THE KILLU'S FASHION STORY
          </span>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-black mb-4">
            Kids' Fashion Crafted With Love 💖
          </h1>
          <p className="text-white/80 font-sans text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Bringing joy, vibrant colors, and smiles to children across India through thoughtfully designed, premium quality apparel.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Story Section with Visual Accent */}
        <div className="bg-white rounded-3xl p-8 sm:p-12 lg:p-16 shadow-kids-card border border-gray-100">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <span className="inline-block bg-amber-100 text-amber-900 text-xs font-display font-bold uppercase tracking-ultra px-3 py-1 rounded-full">
                OUR JOURNEY
              </span>
              <h2 className="text-3xl sm:text-4xl font-display font-black text-killus-black leading-tight">
                Born From a Simple Idea: <br />
                <span className="text-[#E11D48]">Childhood Should Be Colorful</span>
              </h2>
              <div className="w-16 h-1 bg-[#E11D48] rounded-full" />
              <p className="text-gray-600 font-sans leading-relaxed text-base">
                Killu's Fashion was founded with one clear mission: to create kids' clothing that balances pure comfort with playful, runway-inspired design. We understand that children are constantly moving, exploring, and playing — and their clothes need to keep up with every moment.
              </p>
              <p className="text-gray-600 font-sans leading-relaxed text-base">
                From our design studio in Surat, India's textile capital, we meticulously source skin-safe fabrics, select trendsetting color palettes, and test every piece for durability. Today, our collection features over 65 exclusive outfits loved by kids and parents alike.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-[3/4] rounded-3xl overflow-hidden shadow-2xl bg-amber-50 p-4 border-2 border-amber-200">
                <img
                  src="/assets/products/kf-3618382-bla-bei/main.jpg"
                  alt="Killu's Fashion Kids Style"
                  onError={(e) => handleImgError(e)}
                  className="w-full h-full object-contain rounded-2xl drop-shadow-md"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Vision & Mission Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-8 sm:p-10 rounded-3xl shadow-kids-card border border-gray-100 relative overflow-hidden group hover:border-[#E11D48]/40 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-[#E11D48]/10 flex items-center justify-center mb-6 text-[#E11D48]">
              <Compass size={24} />
            </div>
            <h3 className="text-2xl font-display font-black text-killus-black mb-4">
              Our Vision 🌟
            </h3>
            <p className="text-gray-600 font-sans text-sm sm:text-base leading-relaxed">
              To be India's favorite kids' clothing brand, recognized for bringing smile-inducing, trendsetting, and affordable fashion to every family.
            </p>
          </div>

          <div className="bg-white p-8 sm:p-10 rounded-3xl shadow-kids-card border border-gray-100 relative overflow-hidden group hover:border-killus-sky/40 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-killus-sky/10 flex items-center justify-center mb-6 text-killus-sky">
              <Award size={24} />
            </div>
            <h3 className="text-2xl font-display font-black text-killus-black mb-4">
              Our Commitment 🛡️
            </h3>
            <p className="text-gray-600 font-sans text-sm sm:text-base leading-relaxed">
              To deliver premium quality children's wear made from skin-safe fabrics, with easy online ordering and dedicated customer support.
            </p>
          </div>
        </div>

        {/* Core Values Section */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="inline-block bg-[#E11D48]/10 text-[#E11D48] text-xs font-display font-bold uppercase tracking-ultra px-3 py-1 rounded-full mb-2">
              WHY PARENTS LOVE US
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-black text-killus-black">
              Our Core Values
            </h2>
            <div className="w-16 h-1 bg-[#E11D48] rounded-full mx-auto mt-4" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {coreValues.map((val, idx) => (
              <div
                key={idx}
                className="bg-white p-6 rounded-2xl shadow-kids-card hover:shadow-kids-card-hover transition-all duration-300 border border-gray-100 flex flex-col justify-between hover:-translate-y-1"
              >
                <div>
                  <div className={`w-12 h-12 rounded-2xl ${val.bg} flex items-center justify-center mb-4`}>
                    {val.icon}
                  </div>
                  <h4 className="font-display text-base font-bold text-killus-black mb-2">
                    {val.title}
                  </h4>
                  <p className="text-gray-600 font-sans text-xs leading-relaxed">
                    {val.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Banner CTA */}
        <div className="bg-gradient-to-r from-killus-black via-[#1e1535] to-killus-black text-white p-8 sm:p-12 rounded-3xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl">
          <div className="space-y-2 text-center md:text-left">
            <h3 className="font-display text-2xl sm:text-3xl font-black">
              Discover the Killu's Fashion Kids Collection! 🛍️
            </h3>
            <p className="text-xs sm:text-sm font-sans text-white/70">
              Browse our latest designer kids styles with fast delivery &amp; great offers.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => setCurrentPage('products')}
              className="bg-killus-coral hover:bg-killus-coral-dark text-white font-display text-xs uppercase tracking-ultra font-bold py-3.5 px-7 rounded-full flex items-center gap-2 shadow-kids transition-all whitespace-nowrap cursor-pointer"
            >
              <span>Explore All 65+ Outfits</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
