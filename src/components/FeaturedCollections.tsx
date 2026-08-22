import React from 'react';
import { useShop } from '../context/ShopContext';
import { collections } from '../data/collections';
import { ArrowRight, ExternalLink } from 'lucide-react';

const AMAZON_STORE_URL = 'https://www.amazon.in/stores/KillusFashion/page/64F63DC1-7F27-424F-9AC2-8C5EDF226B84?lp_asin=B0G825FPHH&ref_=ast_bln';

const collectionColors = [
  { badge: 'bg-[#FF9900] text-white', line: 'bg-[#FF9900]', hover: 'group-hover:text-[#FF9900]' },
  { badge: 'bg-sky-500 text-white', line: 'bg-sky-500', hover: 'group-hover:text-sky-600' },
  { badge: 'bg-emerald-600 text-white', line: 'bg-emerald-600', hover: 'group-hover:text-emerald-700' },
  { badge: 'bg-amber-500 text-white', line: 'bg-amber-500', hover: 'group-hover:text-amber-600' },
  { badge: 'bg-purple-600 text-white', line: 'bg-purple-600', hover: 'group-hover:text-purple-700' },
  { badge: 'bg-orange-500 text-white', line: 'bg-orange-500', hover: 'group-hover:text-orange-600' },
];

export const FeaturedCollections: React.FC = () => {
  const { setCurrentPage, setFilterCategory } = useShop();

  const handleCollectionSelect = (id: string) => {
    if (id.includes('girls-coord')) setFilterCategory('girls-coord');
    else if (id.includes('boys')) setFilterCategory('boys-coord');
    else if (id.includes('party')) setFilterCategory('party-dress');
    else if (id.includes('lavender')) setFilterCategory('girls-coord');
    else if (id.includes('toddler')) setFilterCategory('baby-wear');
    else setFilterCategory('all');

    setCurrentPage('products');
  };

  return (
    <section className="py-16 sm:py-20 bg-[#FFFDF9] relative border-b border-gray-100">
      {/* Subtle polka bg */}
      <div className="absolute inset-0 polka-bg opacity-30" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="inline-block bg-amber-100 border border-amber-300 text-amber-900 text-xs font-display font-black uppercase tracking-ultra px-4 py-1.5 rounded-full mb-3 shadow-xs">
            🌟 OUR COLLECTIONS
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-black text-gray-900 mb-3">
            Something for Every Little One 👗
          </h2>
          <div className="w-16 h-1 bg-[#FF9900] rounded-full mx-auto mb-4" />
          <p className="text-gray-700 font-sans text-sm sm:text-base leading-relaxed font-medium">
            From everyday casual wear to party-perfect outfits — explore our curated kids' fashion collections available on Amazon India.
          </p>
        </div>

        {/* Collections Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {collections.map((col, idx) => {
            const colors = collectionColors[idx % collectionColors.length];
            return (
              <div
                key={col.id}
                onClick={() => handleCollectionSelect(col.id)}
                className="group relative bg-white rounded-3xl overflow-hidden shadow-kids-card hover:shadow-kids-card-hover border border-gray-100 transition-all duration-400 flex flex-col cursor-pointer hover:-translate-y-2"
              >
                {/* Image Container with Proper Full-Bleed Box Fit */}
                <div className="relative h-72 sm:h-80 w-full overflow-hidden bg-gray-50 flex items-center justify-center">
                  <img
                    src={col.image}
                    alt={col.name}
                    className="w-full h-full object-cover object-top transform group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                  {/* Badge Top Left */}
                  <div className="absolute top-4 left-4 z-10">
                    <span className={`${colors.badge} text-[10px] uppercase tracking-wider font-display font-black py-1.5 px-3 rounded-full shadow-md`}>
                      {col.label}
                    </span>
                  </div>
                </div>

                {/* Content with High Contrast Text */}
                <div className="p-6 flex-1 flex flex-col justify-between bg-white border-t border-gray-100">
                  <div>
                    <div className={`w-10 h-1.5 rounded-full ${colors.line} mb-3 group-hover:w-16 transition-all duration-300`} />
                    <h3 className={`text-xl font-display font-black text-gray-900 mb-2 ${colors.hover} transition-colors leading-snug`}>
                      {col.name}
                    </h3>
                    <p className="text-gray-600 font-sans text-sm leading-relaxed mb-6 font-normal">
                      {col.description}
                    </p>
                  </div>

                  {/* CTA Row */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <div className={`inline-flex items-center text-xs font-display font-black uppercase tracking-wider text-gray-900 ${colors.hover} transition-colors gap-1.5`}>
                      <span>Explore Styles</span>
                      <ArrowRight size={14} className="transform group-hover:translate-x-1.5 transition-transform duration-300" />
                    </div>
                    <a
                      href={AMAZON_STORE_URL}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 bg-[#FF9900]/10 hover:bg-[#FF9900]/20 text-[#e68a00] text-xs font-display font-bold px-3 py-1 rounded-full transition-colors"
                    >
                      <ExternalLink size={12} />
                      <span>Amazon</span>
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
