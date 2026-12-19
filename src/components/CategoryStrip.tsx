import React from 'react';
import { useShop } from '../context/ShopContext';
import { handleImgError, resolveProductImage } from '../utils/imageResolver';

const categoryColors = [
  'border-amber-400 bg-amber-50 group-hover/card:border-amber-500 group-hover/card:shadow-amber-200',
  'border-sky-400 bg-sky-50 group-hover/card:border-sky-500 group-hover/card:shadow-sky-200',
  'border-emerald-400 bg-emerald-50 group-hover/card:border-emerald-500 group-hover/card:shadow-emerald-200',
  'border-orange-400 bg-orange-50 group-hover/card:border-orange-500 group-hover/card:shadow-orange-200',
  'border-purple-400 bg-purple-50 group-hover/card:border-purple-500 group-hover/card:shadow-purple-200',
  'border-pink-400 bg-pink-50 group-hover/card:border-pink-500 group-hover/card:shadow-pink-200',
];

export const CategoryStrip: React.FC = () => {
  const { setCurrentPage, setFilterCategory, excelCategories, products } = useShop();

  const activeProducts = products.filter(
    (p) => p.isActive !== false && p.availabilityStatus !== 'Inactive' && p.availabilityStatus !== 'Deleted'
  );

  const dynamicItems = [
    ...excelCategories
      .filter((cat) => cat.activeProducts > 0)
      .map((cat) => {
        const rep = activeProducts.find((p) => p.category === cat.id);
        return {
          id: cat.id,
          name: `${cat.name} (${cat.activeProducts})`,
          image: rep ? resolveProductImage(rep.image, rep) : '/assets/products/kf-3618382-bla-bei/main.jpg',
        };
      }),
    {
      id: 'all',
      name: `All ${activeProducts.length} Outfits`,
      image: activeProducts[2]
        ? resolveProductImage(activeProducts[2].image, activeProducts[2])
        : '/assets/products/kf-3618400-whi-gre/main.jpg',
    },
  ];

  const handleCategoryClick = (categoryId: string) => {
    setFilterCategory(categoryId);
    setCurrentPage('products');
  };

  // Duplicate categories 4× for smooth continuous marquee looping
  const marqueeItems = [...dynamicItems, ...dynamicItems, ...dynamicItems, ...dynamicItems];

  return (
    <section id="categories-section" className="py-7 bg-white border-y border-gray-100 relative overflow-hidden shadow-xs">
      <div className="absolute inset-0 polka-bg opacity-30 pointer-events-none" />

      <div className="w-full overflow-hidden flex items-center relative z-10">
        <div className="animate-marquee flex items-center gap-8 sm:gap-12 px-4 py-2">
          {marqueeItems.map((cat, index) => (
            <div
              key={`${cat.id}-${index}`}
              onClick={() => handleCategoryClick(cat.id)}
              className="flex flex-col items-center flex-shrink-0 cursor-pointer group/card text-center transition-all duration-300 hover:-translate-y-1"
            >
              <div
                className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full p-1 border-3 shadow-sm group-hover/card:shadow-md transition-all duration-300 flex items-center justify-center overflow-hidden bg-white ${categoryColors[index % categoryColors.length]}`}
              >
                <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center bg-gray-50">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    onError={(e) => handleImgError(e)}
                    className="w-full h-full object-cover object-top transition-transform duration-300 group-hover/card:scale-110"
                  />
                </div>
              </div>

              <span className="mt-2.5 text-xs sm:text-sm font-display font-black text-gray-800 group-hover/card:text-[#FF9900] transition-colors whitespace-nowrap px-2 py-0.5">
                {cat.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
