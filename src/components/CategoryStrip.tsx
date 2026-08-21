import React from 'react';
import { useShop } from '../context/ShopContext';
import { categories } from '../data/categories';

export const CategoryStrip: React.FC = () => {
  const { setCurrentPage, setFilterCategory } = useShop();

  const handleCategoryClick = (categoryId: string) => {
    setFilterCategory(categoryId);
    setCurrentPage('products');
  };

  // Duplicate categories array 3 times for seamless infinite loop
  const marqueeItems = [...categories, ...categories, ...categories];

  return (
    <section id="categories-section" className="py-7 bg-killus-ivory/80 border-y border-gray-200/80 relative overflow-hidden">
      {/* Full Width Infinite Running Marquee Track */}
      <div className="w-full overflow-hidden flex items-center group">
        <div className="animate-marquee flex items-center gap-10 sm:gap-14 px-4 py-1">
          {marqueeItems.map((cat, index) => (
            <div
              key={`${cat.id}-${index}`}
              onClick={() => handleCategoryClick(cat.id)}
              className="flex flex-col items-center flex-shrink-0 group/card cursor-pointer text-center transition-transform duration-300 hover:-translate-y-1"
            >
              {/* Circular Card Frame matching reference image */}
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full p-1 border border-killus-gold/40 bg-white shadow-sm group-hover/card:border-killus-red group-hover/card:shadow-md transition-all duration-300 flex items-center justify-center">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover rounded-full transition-transform duration-500 group-hover/card:scale-110"
                />
              </div>

              {/* Bold Uppercase Category Label */}
              <span className="mt-3 text-[11px] sm:text-xs font-sans font-bold uppercase tracking-ultra text-killus-black/90 group-hover/card:text-killus-red transition-colors whitespace-nowrap">
                {cat.name.replace(' Sarees', '')}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
