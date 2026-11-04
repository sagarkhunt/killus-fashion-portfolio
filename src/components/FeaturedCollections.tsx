import React from 'react';
import { useShop } from '../context/ShopContext';
import { collections } from '../data/collections';
import { ArrowRight } from 'lucide-react';

const collectionColors = [
  { badge: 'bg-[#E11D48] text-white', line: 'bg-[#E11D48]', hover: 'group-hover:text-[#E11D48]' },
  { badge: 'bg-sky-500 text-white', line: 'bg-sky-500', hover: 'group-hover:text-sky-600' },
  { badge: 'bg-emerald-600 text-white', line: 'bg-emerald-600', hover: 'group-hover:text-emerald-700' },
  { badge: 'bg-amber-500 text-white', line: 'bg-amber-500', hover: 'group-hover:text-amber-600' },
  { badge: 'bg-purple-600 text-white', line: 'bg-purple-600', hover: 'group-hover:text-purple-700' },
  { badge: 'bg-orange-500 text-white', line: 'bg-orange-500', hover: 'group-hover:text-orange-600' },
];

export const FeaturedCollections: React.FC = () => {
  const { setCurrentPage, setFilterCategory } = useShop();

  const handleCollectionSelect = (id: string) => {
    if (id.includes('boys')) setFilterCategory('boys-clothing');
    else if (id.includes('dress') || id.includes('frock')) setFilterCategory('girls-dresses');
    else if (id.includes('girls')) setFilterCategory('girls-coord');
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
          <div className="w-16 h-1 bg-[#E11D48] rounded-full mx-auto mb-4" />
          <p className="text-gray-700 font-sans text-sm sm:text-base leading-relaxed font-medium">
            From trendy ribbed co-ords to party-perfect dresses — explore our curated premium kids' fashion collections.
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
                {/* Full-bleed crisp product preview without dark overlay */}
                <div className="relative h-72 sm:h-80 w-full overflow-hidden bg-amber-50/20 flex items-center justify-center p-3">
                  <img
                    src={col.image}
                    alt={col.name}
                    loading="lazy"
                    onError={(e) => {
                      // Fallback to guaranteed valid Lotus iMall product image
                      (e.currentTarget as HTMLImageElement).src =
                        'https://img.lotusimall.com/lotusimall/Product/3958/uc_20260727095845_5eca38d0.png';
                    }}
                    className="w-full h-full object-contain transform group-hover:scale-105 transition-transform duration-500 ease-out"
                  />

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
