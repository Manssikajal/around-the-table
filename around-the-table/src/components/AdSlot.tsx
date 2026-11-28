import React from 'react';
import { useRecipes } from '../context/RecipeContext';

interface AdSlotProps {
  slotId: string;
  placementLabel: string;
  format?: 'horizontal' | 'in-article';
  className?: string;
}

/**
 * Reserved Google AdSense integration container.
 * Renders nothing by default until AdSense is approved and enabled,
 * or when an editor enables Slot Preview Mode in the Editorial Admin.
 * Never renders fake ads or overlaps interactive recipe controls.
 */
export const AdSlot: React.FC<AdSlotProps> = ({
  slotId,
  placementLabel,
  format = 'horizontal',
  className = '',
}) => {
  const { adsPreviewEnabled } = useRecipes();
  const envAdClient = import.meta.env.VITE_ADSENSE_CLIENT_ID as string | undefined;

  if (!adsPreviewEnabled && !envAdClient) {
    return null;
  }

  return (
    <aside
      aria-label={`Advertisement space: ${placementLabel}`}
      data-ad-slot={slotId}
      className={`no-print my-8 rounded-lg border border-dashed border-[#D3CBB8] bg-[#FFFDF8] px-5 py-6 text-center ${
        format === 'horizontal' ? 'min-h-[104px]' : 'min-h-[140px]'
      } flex flex-col items-center justify-center ${className}`}
    >
      <span className="text-[11px] font-medium uppercase tracking-wider text-[#626158]">
        Advertisement Container · {placementLabel}
      </span>
      <p className="mt-1 text-xs text-[#747268] max-w-md">
        {envAdClient
          ? `Configured for AdSense client ${envAdClient} (slot ${slotId}).`
          : 'Inactive until Google AdSense approval and publisher script configuration. Kept clear of navigation and cooking steps.'}
      </p>
    </aside>
  );
};
