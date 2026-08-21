import React from 'react';
import { useShop } from '../context/ShopContext';
import { Award, Compass, Eye, Heart, ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';

export const AboutPage: React.FC = () => {
  const { setCurrentPage } = useShop();

  const coreValues = [
    {
      icon: <Award size={24} className="text-killus-gold" />,
      title: 'Uncompromised Quality',
      description: 'We source only certified 100% pure silk yarns, authentic silver/gold zari, and skin-friendly natural dyes for long-lasting lustrous beauty.',
    },
    {
      icon: <Sparkles size={24} className="text-killus-gold" />,
      title: 'Master Craftsmanship',
      description: 'Honoring centuries-old handloom techniques passed down through generations of master weavers across Banaras, Kanchipuram, and Maharashtra.',
    },
    {
      icon: <ShieldCheck size={24} className="text-killus-gold" />,
      title: 'Authenticity & Trust',
      description: 'Every KILLUS FASHION saree undergoes multi-point quality checks and comes with our brand seal of textile authenticity.',
    },
    {
      icon: <Eye size={24} className="text-killus-gold" />,
      title: 'Modern Fashion Aesthetics',
      description: 'We re-imagine traditional Indian motifs into sleek, fashion-forward silhouettes suited for modern galas and bridal trousseaus.',
    },
    {
      icon: <Heart size={24} className="text-killus-gold" />,
      title: 'Customer Satisfaction',
      description: 'Dedicated bespoke styling consultations, complimentary saree fall & edging, and responsive post-purchase care.',
    },
  ];

  return (
    <div className="min-h-screen pt-28 pb-24 bg-killus-ivory">
      {/* Hero Header */}
      <div className="bg-killus-black text-white py-20 mb-16 relative overflow-hidden">
        <div className="absolute inset-0 opacity-40">
          <img
            src="/assets/sarees/craftsmanship.jpg"
            alt="KILLUS FASHION Heritage"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-killus-black via-killus-black/60 to-killus-black/80" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-killus-gold text-xs font-sans font-bold uppercase tracking-ultra block mb-3">
            HERITAGE &amp; PASSION
          </span>
          <h1 className="text-4xl sm:text-6xl font-serif font-light mb-6 leading-tight">
            The Story Behind <br />
            <span className="italic text-killus-ivory">KILLUS FASHION</span>
          </h1>
          <div className="w-20 h-0.5 bg-killus-red mx-auto mb-6" />
          <p className="text-white/85 font-sans text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
            Celebrating the timeless art of Indian weaving through handcrafted sarees that blend heritage, royalty, and contemporary fashion.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-24">
        {/* Brand Story Editorial Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="space-y-6">
            <span className="text-killus-red text-xs font-sans font-bold uppercase tracking-ultra block">
              OUR FOUNDING PHILOSOPHY
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif text-killus-black font-normal leading-tight">
              Where Every Thread Tells a Tale of Royalty
            </h2>
            <div className="w-12 h-0.5 bg-killus-red" />

            <p className="text-gray-700 font-sans text-base leading-relaxed">
              At **KILLUS FASHION**, we believe that a saree is much more than clothing — it is a living symbol of Indian grace, cultural heritage, and personal pride.
            </p>

            <p className="text-gray-600 font-sans text-sm leading-relaxed">
              Our journey began with a singular vision: to preserve the unparalleled majesty of traditional handloom silks while infusing them with contemporary color palettes, lighter drapes, and modern fashion aesthetics designed for today’s sophisticated woman.
            </p>

            <div className="p-4 bg-white border-l-4 border-killus-red rounded-r-sm shadow-sm space-y-1">
              <p className="font-serif italic text-sm text-killus-black">
                "We select only sarees that command attention through subtle luxury, authentic zari weave, and timeless drape."
              </p>
              <span className="text-[10px] font-sans uppercase font-bold text-gray-400">
                — KILLUS FASHION ATELIER
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="aspect-[4/3] rounded-sm overflow-hidden shadow-2xl border border-gray-200">
              <img
                src="/assets/sarees/hero_banner.jpg"
                alt="KILLUS Saree Drape"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 bg-killus-black text-white p-6 rounded-sm max-w-xs shadow-xl hidden sm:block">
              <p className="font-serif text-2xl font-semibold text-killus-gold mb-1">100%</p>
              <p className="font-sans text-xs text-white/80">
                Pure Mulberry &amp; Handloom Certified Silk Heritage
              </p>
            </div>
          </div>
        </div>

        {/* Vision & Mission Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-8 sm:p-10 rounded-sm shadow-luxury border border-killus-ivory-dark relative overflow-hidden group hover:border-killus-red/40 transition-colors">
            <div className="w-12 h-12 rounded-full bg-killus-ivory flex items-center justify-center mb-6 text-killus-red">
              <Compass size={24} />
            </div>
            <h3 className="text-2xl font-serif font-semibold text-killus-black mb-4">
              Our Vision
            </h3>
            <p className="text-gray-600 font-sans text-sm sm:text-base leading-relaxed">
              To bring timeless Indian fashion to modern wardrobes across the globe through beautifully curated, ethically woven sarees that empower women with elegance, confidence, and heritage prestige.
            </p>
          </div>

          <div className="bg-white p-8 sm:p-10 rounded-sm shadow-luxury border border-killus-ivory-dark relative overflow-hidden group hover:border-killus-red/40 transition-colors">
            <div className="w-12 h-12 rounded-full bg-killus-ivory flex items-center justify-center mb-6 text-killus-red">
              <Award size={24} />
            </div>
            <h3 className="text-2xl font-serif font-semibold text-killus-black mb-4">
              Our Mission
            </h3>
            <p className="text-gray-600 font-sans text-sm sm:text-base leading-relaxed">
              To offer premium sarees combining uncompromised silk quality, authentic weaver craftsmanship, lightweight comfort, and contemporary style backed by an exemplary customer shopping experience.
            </p>
          </div>
        </div>

        {/* Core Values Section */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-killus-red text-xs font-sans font-bold uppercase tracking-ultra block mb-2">
              THE PILLARS OF OUR BRAND
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif text-killus-black font-normal">
              Our Core Values
            </h2>
            <div className="w-16 h-0.5 bg-killus-red mx-auto mt-4" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {coreValues.map((val, idx) => (
              <div
                key={idx}
                className="bg-white p-6 rounded-sm shadow-sm hover:shadow-luxury transition-all duration-300 border border-gray-100 flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-full bg-killus-ivory flex items-center justify-center mb-4">
                    {val.icon}
                  </div>
                  <h4 className="font-serif text-lg font-semibold text-killus-black mb-2">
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
        <div className="bg-killus-black text-white p-10 sm:p-14 rounded-sm relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl">
          <div className="space-y-2 text-center md:text-left">
            <h3 className="font-serif text-2xl sm:text-3xl font-light">
              Experience the Touch of True Luxury Silk
            </h3>
            <p className="text-xs sm:text-sm font-sans text-white/70">
              Browse our latest arrivals or speak directly with our saree consultation specialists.
            </p>
          </div>
          <button
            onClick={() => setCurrentPage('products')}
            className="bg-killus-red hover:bg-killus-red-dark text-white font-sans text-xs uppercase tracking-ultra font-bold py-4 px-8 rounded-xs flex items-center gap-2 shadow-dark-glow transition-all whitespace-nowrap"
          >
            <span>Explore Collection</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
