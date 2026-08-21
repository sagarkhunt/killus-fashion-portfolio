import React from 'react';
import { useShop } from '../context/ShopContext';
import { collections } from '../data/collections';
import { ArrowRight } from 'lucide-react';

export const FeaturedCollections: React.FC = () => {
  const { setCurrentPage, setFilterCategory } = useShop();

  const handleCollectionSelect = (id: string) => {
    // Map collection id to category filter
    if (id.includes('banarasi')) setFilterCategory('banarasi');
    else if (id.includes('designer')) setFilterCategory('designer');
    else if (id.includes('wedding')) setFilterCategory('wedding');
    else if (id.includes('silk')) setFilterCategory('silk');
    else if (id.includes('glamour') || id.includes('party')) setFilterCategory('partywear');
    else setFilterCategory('organza');

    setCurrentPage('products');
  };

  return (
    <section className="py-20 bg-killus-ivory relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-killus-red text-xs font-sans font-bold uppercase tracking-ultra block mb-2">
            OUR CURATED COLLECTIONS
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif text-killus-black font-normal tracking-tight mb-4">
            Discover Timeless Elegance
          </h2>
          <div className="w-16 h-0.5 bg-killus-red mx-auto mb-6" />
          <p className="text-gray-600 font-sans text-sm sm:text-base leading-relaxed">
            Curated saree collections crafted to celebrate tradition, royal beauty, and contemporary fashion for every memorable milestone.
          </p>
        </div>

        {/* Collections Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {collections.map((col) => (
            <div
              key={col.id}
              onClick={() => handleCollectionSelect(col.id)}
              className="group relative bg-white rounded-sm overflow-hidden shadow-luxury hover:shadow-luxury-hover border border-killus-ivory-dark transition-all duration-500 flex flex-col cursor-pointer transform hover:-translate-y-1.5"
            >
              {/* Image Container */}
              <div className="relative h-80 overflow-hidden bg-gray-100">
                <img
                  src={col.image}
                  alt={col.name}
                  className="w-full h-full object-cover object-center transform group-hover:scale-108 transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-killus-black/70 via-killus-black/20 to-transparent opacity-80 group-hover:opacity-60 transition-opacity" />

                {/* Top Badge */}
                <div className="absolute top-4 left-4">
                  <span className="bg-killus-black/80 backdrop-blur-md text-white text-[10px] uppercase tracking-ultra font-sans font-semibold py-1 px-3 rounded-xs border border-white/20">
                    {col.label}
                  </span>
                </div>
              </div>

              {/* Content Box */}
              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between bg-white relative">
                {/* Red Accent Line */}
                <div className="w-8 h-0.5 bg-killus-red mb-3 group-hover:w-16 transition-all duration-300" />

                <div>
                  <h3 className="text-xl sm:text-2xl font-serif font-semibold text-killus-black mb-3 group-hover:text-killus-red transition-colors">
                    {col.name}
                  </h3>
                  <p className="text-gray-600 font-sans text-xs sm:text-sm leading-relaxed mb-6">
                    {col.description}
                  </p>
                </div>

                {/* View Collection Link */}
                <div className="inline-flex items-center text-xs font-sans font-bold uppercase tracking-ultra text-killus-black group-hover:text-killus-red transition-colors">
                  <span>View Collection</span>
                  <ArrowRight size={14} className="ml-2 transform group-hover:translate-x-2 transition-transform duration-300" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
