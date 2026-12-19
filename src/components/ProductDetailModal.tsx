import React from 'react';
import { useShop } from '../context/ShopContext';
import { ProductDetailView } from './ProductDetailView';

export const ProductDetailModal: React.FC = () => {
  const { quickViewProduct, setQuickViewProduct } = useShop();

  if (!quickViewProduct) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-start justify-center p-2 sm:p-4 md:p-6 animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) setQuickViewProduct(null);
      }}
    >
      <div className="relative w-full max-w-6xl xl:max-w-7xl my-3 sm:my-5 animate-slide-up">
        <ProductDetailView
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          isModal={true}
        />
      </div>
    </div>
  );
};
