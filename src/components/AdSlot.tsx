import { useEffect, useRef } from 'react';
import { adsConfig, type AdSlotId } from '../config/adsConfig';

interface AdSlotProps {
  slotId: AdSlotId;
  className?: string;
}

interface HilltopScriptElement extends HTMLScriptElement {
  settings?: Record<string, unknown>;
}

/**
 * Responsive container for HilltopAds placements.
 * Renders nothing when ads are disabled or when no zoneId is configured,
 * ensuring clean layouts without empty boxes or intrusive overlays.
 */
export function AdSlot({ slotId, className = '' }: AdSlotProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const slot = adsConfig.slots[slotId];

  const isActive =
    adsConfig.enabled &&
    Boolean(slot) &&
    Boolean(slot.zoneId.trim()) &&
    Boolean(adsConfig.scriptSrc.trim());

  useEffect(() => {
    if (!isActive || !containerRef.current) {
      return;
    }

    const container = containerRef.current;
    container.innerHTML = '';

    const script = document.createElement('script') as HilltopScriptElement;
    script.settings = {};
    script.src = adsConfig.scriptSrc;
    script.async = true;
    script.dataset.zoneId = slot.zoneId;
    script.referrerPolicy = 'no-referrer-when-downgrade';
    container.appendChild(script);

    return () => {
      container.innerHTML = '';
    };
  }, [isActive, slot?.zoneId]);

  if (!isActive) {
    return null;
  }

  const sizeClasses =
    slot.format === 'rectangle'
      ? 'max-w-[336px] min-h-[250px]'
      : 'w-full max-w-[728px] min-h-[90px]';

  return (
    <aside
      aria-label="Advertisement"
      className={`mx-auto my-4 flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-center dark:border-slate-800 dark:bg-slate-900/70 ${sizeClasses} ${className}`}
    >
      <span className="mb-1.5 text-[11px] font-medium tracking-wide text-slate-400 dark:text-slate-500">
        {slot.label}
      </span>
      <div
        ref={containerRef}
        data-ad-slot={slot.id}
        className="flex w-full items-center justify-center overflow-hidden"
      />
    </aside>
  );
}
