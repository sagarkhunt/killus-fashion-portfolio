import React from 'react';
import { useShop } from '../context/ShopContext';
import { ProductDetailView } from '../components/ProductDetailView';
import { ArrowLeft, RefreshCw } from 'lucide-react';

export const ProductDetailPage: React.FC = () => {
  const { selectedProduct, setSelectedProduct, setCurrentPage, isLoadingProducts } = useShop();

  if (!selectedProduct && isLoadingProducts) {
    return (
      <div className="min-h-screen pt-28 pb-20 bg-killus-ivory flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm text-center max-w-md">
          <RefreshCw size={28} className="animate-spin text-[#E11D48] mx-auto mb-3" />
          <h2 className="text-lg font-display font-black text-gray-900 mb-1">Loading Product...</h2>
          <p className="text-xs text-gray-500">Reading product details from Excel catalog</p>
        </div>
      </div>
    );
  }

  if (!selectedProduct) {
    return (
      <div className="min-h-screen pt-28 pb-20 bg-killus-ivory flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm text-center max-w-md">
          <h2 className="text-xl font-display font-black text-gray-900 mb-2">Product Not Found</h2>
          <p className="text-sm text-gray-500 mb-6">
            The requested outfit may have been deactivated or moved in the Excel catalog.
          </p>
          <button
            onClick={() => setCurrentPage('products')}
            className="btn-primary inline-flex items-center gap-2 text-xs font-display font-bold py-2.5 px-6 rounded-full"
          >
            <ArrowLeft size={14} />
            <span>Back to All Outfits</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen pt-24 sm:pt-28 pb-20 bg-killus-ivory">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <ProductDetailView
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          isModal={false}
        />
      </div>
    </main>
  );
};
