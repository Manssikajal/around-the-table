import React, { useState } from 'react';
import { Utensils } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  eager?: boolean;
  fallbackTitle?: string;
  fallbackSubtitle?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  eager = false,
  fallbackTitle,
  fallbackSubtitle,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F3EEE3] via-[#ECE5D5] to-[#E4DAC7] px-6 text-center text-[#45583F] ${className}`}
      >
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[#45583F]/20 bg-[#FFFDF8]">
          <Utensils className="h-5 w-5 text-[#B66F50]" aria-hidden="true" />
        </div>
        {fallbackTitle && (
          <p className="font-serif text-base font-medium text-[#292923] max-w-xs leading-snug">
            {fallbackTitle}
          </p>
        )}
        <p className="mt-1 text-xs text-[#626158]">
          {fallbackSubtitle || 'Editorial Kitchen Photograph Pending'}
        </p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
