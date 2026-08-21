import React from 'react';
import { Award, Feather, ShieldCheck, HeartHandshake } from 'lucide-react';

export const WhyKillus: React.FC = () => {
  const features = [
    {
      icon: <Award className="w-8 h-8 text-killus-gold" />,
      title: 'Premium Quality',
      description: 'Carefully hand-selected silk yarns, authentic zari, and refined finishing tailored for ultimate comfort and royal drape.',
    },
    {
      icon: <Feather className="w-8 h-8 text-killus-gold" />,
      title: 'Authentic Craftsmanship',
      description: 'Inspired by India’s legendary weaving clusters including Banaras, Kanchipuram, and Paithan artisans.',
    },
    {
      icon: <ShieldCheck className="w-8 h-8 text-killus-gold" />,
      title: 'Elegant Designs',
      description: 'Combining timeless traditional motifs with contemporary color stories and modern silhouette draping.',
    },
    {
      icon: <HeartHandshake className="w-8 h-8 text-killus-gold" />,
      title: 'Trusted Experience',
      description: 'Dedicated customer care, complimentary fall & edging, transparent policies, and Pan-India doorstep delivery.',
    },
  ];

  return (
    <section className="py-20 bg-killus-ivory border-t border-killus-ivory-dark relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-killus-red text-xs font-sans font-bold uppercase tracking-ultra block mb-2">
            WHY KILLUS FASHION
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif text-killus-black font-normal tracking-tight mb-4">
            Crafted With Tradition. Styled For Today.
          </h2>
          <div className="w-16 h-0.5 bg-killus-red mx-auto mb-6" />
          <p className="text-gray-600 font-sans text-sm sm:text-base leading-relaxed">
            At KILLUS FASHION, we bring together timeless Indian textile craftsmanship and contemporary fashion to create sarees that make every occasion unforgettable.
          </p>
        </div>

        {/* 4 Feature Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((item, index) => (
            <div
              key={index}
              className="bg-white p-8 rounded-sm shadow-sm hover:shadow-luxury transition-all duration-300 border border-gray-100 flex flex-col items-center text-center group transform hover:-translate-y-1"
            >
              {/* Icon Container */}
              <div className="w-16 h-16 rounded-full bg-killus-ivory flex items-center justify-center mb-6 group-hover:bg-killus-red/10 transition-colors">
                {item.icon}
              </div>

              <h3 className="text-xl font-serif font-semibold text-killus-black mb-3 group-hover:text-killus-red transition-colors">
                {item.title}
              </h3>

              <p className="text-gray-600 font-sans text-xs sm:text-sm leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
