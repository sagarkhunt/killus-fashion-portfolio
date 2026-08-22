import React from 'react';

interface BrandLogoProps {
  className?: string;
  variant?: 'navbar' | 'footer' | 'standalone';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = '', variant = 'navbar' }) => {
  const isFooter = variant === 'footer';
  
  return (
    <div className={`relative group cursor-pointer select-none inline-flex items-center ${className}`}>
      {/* Subtle Golden Glow Aura on Hover */}
      <div className="absolute -inset-1 bg-gradient-to-r from-[#FF9900] via-[#FFD700] to-[#FFA000] rounded-2xl opacity-0 group-hover:opacity-60 blur-xs transition-all duration-400" />

      {/* Clean, Unique Luxury Logo Container - Showing ONLY the Brand Logo */}
      <div
        className={`relative bg-white ${
          isFooter ? 'px-4 py-2 sm:px-5 sm:py-2.5' : 'px-3.5 py-1.5 sm:px-4 sm:py-2'
        } rounded-2xl border-2 border-amber-300/70 group-hover:border-[#FF9900] shadow-md group-hover:shadow-lg transition-all duration-300 group-hover:scale-103 flex items-center justify-center`}
      >
        <img
          src="/assets/brand/killus-logo-banner.png"
          alt="KILLU'S FASHION"
          className={`${
            isFooter ? 'h-9 sm:h-11' : 'h-8 sm:h-9'
          } w-auto object-contain block drop-shadow-xs`}
        />
      </div>
    </div>
  );
};
