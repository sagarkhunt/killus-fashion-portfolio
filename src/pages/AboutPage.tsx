import React from 'react';
import { useShop } from '../context/ShopContext';
import { Award, Compass, Eye, Heart, ShieldCheck, Sparkles, ArrowRight, ExternalLink } from 'lucide-react';

const AMAZON_STORE_URL = 'https://www.amazon.in/stores/KillusFashion/page/64F63DC1-7F27-424F-9AC2-8C5EDF226B84';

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
      description: 'Bright tropical prints, vibrant colors, and cute cuts that let kids express their joyful personalities and imagination.',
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
      description: 'From chic one-shoulder sets to charming party frocks, we bring runway-inspired mini-fashion to every celebration.',
    },
    {
      icon: <Heart size={24} className="text-killus-lavender" />,
      bg: 'bg-killus-lavender/10',
      title: 'Parent-Trusted Service',
      description: 'Convenient shopping via Amazon India, instant WhatsApp customer support, and hassle-free returns.',
    },
  ];

  return (
    <div className="min-h-screen pt-24 sm:pt-28 pb-24 bg-killus-ivory">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-[#120E24] via-[#21143D] to-[#120E24] text-white py-16 sm:py-20 mb-16 relative overflow-hidden shadow-xl border-b border-amber-500/20">
        {/* Subtle Ambient Glowing Orbs */}
        <div className="absolute -top-10 left-1/4 w-96 h-96 bg-[#FF9900]/15 rounded-full blur-3xl pointer-events-none animate-float" />
        <div className="absolute -bottom-10 right-1/4 w-80 h-80 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute inset-0 stars-bg opacity-30 pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-block bg-killus-coral/20 border border-killus-coral/40 text-killus-coral text-xs font-display font-bold uppercase tracking-ultra px-4 py-1.5 rounded-full mb-3">
            ✨ OUR STORY &amp; PASSION
          </span>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-display font-black mb-5 leading-tight">
            The Story Behind <br />
            <span className="text-killus-coral">Killu's Fashion 🌈</span>
          </h1>
          <div className="w-20 h-1 bg-killus-coral rounded-full mx-auto mb-6" />
          <p className="text-white/85 font-sans text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
            Celebrating childhood joy through playful, stylish, and comfortable clothing designed for little dreamers and explorers.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Brand Story Editorial Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="space-y-6">
            <span className="inline-block bg-killus-coral/10 text-killus-coral text-xs font-display font-bold uppercase tracking-ultra px-3 py-1 rounded-full">
              OUR MISSION
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-black text-killus-black leading-tight">
              Making Childhood Moments Colorful &amp; Stylish
            </h2>
            <div className="w-12 h-1 bg-killus-coral rounded-full" />

            <p className="text-gray-700 font-sans text-base leading-relaxed">
              At <strong>Killu's Fashion</strong>, we believe every child deserves to dress in outfits that spark happiness, comfort, and self-expression. 
            </p>

            <p className="text-gray-600 font-sans text-sm leading-relaxed">
              Our brand was created to solve a common dilemma for parents: finding kids' clothing that looks wonderfully chic while remaining gentle on delicate skin and durable enough for active play. Whether it's a sunny day at the park, a family wedding, or a birthday party, our curated collections bring together the best of style and comfort.
            </p>

            <div className="p-5 bg-white border-l-4 border-killus-coral rounded-2xl shadow-kids-card space-y-1">
              <p className="font-display font-bold italic text-sm text-killus-black">
                "We craft outfits that let kids be kids — free to move, play, and shine."
              </p>
              <span className="text-[10px] font-sans uppercase font-bold text-gray-400">
                — KILLU'S FASHION TEAM
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="aspect-[4/3] bg-gradient-to-b from-amber-50/40 to-white p-3 sm:p-4 rounded-3xl overflow-hidden shadow-2xl border border-gray-100 flex items-center justify-center">
              <img
                src="/assets/kids/amazon_prod_16.png"
                alt="Killu's Fashion Kids Clothes"
                className="w-full h-full object-contain drop-shadow-md hover:scale-103 transition-transform duration-500"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 bg-killus-black text-white p-6 rounded-2xl max-w-xs shadow-xl hidden sm:block border border-white/10">
              <p className="font-display text-3xl font-black text-killus-coral mb-1">500+</p>
              <p className="font-sans text-xs text-white/80">
                Happy Little Stars Dressed Every Single Month 🎉
              </p>
            </div>
          </div>
        </div>

        {/* Vision & Mission Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-8 sm:p-10 rounded-3xl shadow-kids-card border border-gray-100 relative overflow-hidden group hover:border-killus-coral/40 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-killus-coral/10 flex items-center justify-center mb-6 text-killus-coral">
              <Compass size={24} />
            </div>
            <h3 className="text-2xl font-display font-black text-killus-black mb-4">
              Our Vision 🌟
            </h3>
            <p className="text-gray-600 font-sans text-sm sm:text-base leading-relaxed">
              To be India's favorite kids' clothing destination on Amazon, recognized for bringing smile-inducing, trendsetting, and affordable fashion to every family.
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
              To deliver premium quality children's wear made from skin-safe fabrics, with easy availability through Amazon India and dedicated customer support.
            </p>
          </div>
        </div>

        {/* Core Values Section */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="inline-block bg-killus-coral/10 text-killus-coral text-xs font-display font-bold uppercase tracking-ultra px-3 py-1 rounded-full mb-2">
              WHY PARENTS LOVE US
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-black text-killus-black">
              Our Core Values
            </h2>
            <div className="w-16 h-1 bg-killus-coral rounded-full mx-auto mt-4" />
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
              Browse our latest styles on Amazon India with fast delivery &amp; easy returns.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => setCurrentPage('products')}
              className="bg-killus-coral hover:bg-killus-coral-dark text-white font-display text-xs uppercase tracking-ultra font-bold py-3.5 px-7 rounded-full flex items-center gap-2 shadow-kids transition-all whitespace-nowrap"
            >
              <span>Explore Collection</span>
              <ArrowRight size={16} />
            </button>
            <a
              href={AMAZON_STORE_URL}
              target="_blank"
              rel="noreferrer"
              className="bg-[#FF9900] hover:bg-[#e68a00] text-white font-display text-xs uppercase tracking-ultra font-bold py-3.5 px-7 rounded-full flex items-center gap-2 shadow-amazon transition-all whitespace-nowrap"
            >
              <ExternalLink size={16} />
              <span>Amazon Store</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
