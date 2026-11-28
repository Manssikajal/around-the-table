import React from 'react';

interface BrandLogoProps {
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = '' }) => {
  return (
    <span
      className={`inline-block font-serif text-xl sm:text-[22px] font-semibold tracking-[-0.015em] text-[#45583F] whitespace-nowrap shrink-0 ${className}`}
    >
      Around the Table
    </span>
  );
};
