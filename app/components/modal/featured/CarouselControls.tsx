'use client';

import { useMediaQuery } from '@/lib/hooks/useMediaQuery';
import { COMPACT_VISIBLE_DOTS, DEFAULT_VISIBLE_DOTS } from '@/lib/utils/carousel';
import EllipsisDots from './EllipsisDots';

interface CarouselControlsProps {
  index: number;
  total: number;
  onPrevious: () => void;
  onNext: () => void;
  onSelect: (index: number) => void;
}

const BUTTON_CLASS =
  'flex items-center gap-2 h-11 px-4 rounded-lg text-sm text-gray-400 bg-white/5 hover:text-white hover:bg-white/10 transition-colors';

export default function CarouselControls({
  index,
  total,
  onPrevious,
  onNext,
  onSelect,
}: CarouselControlsProps) {
  // Matches Tailwind's `sm` breakpoint, where the button labels appear.
  const isWide = useMediaQuery('(min-width: 640px)');
  const visibleDots = isWide ? DEFAULT_VISIBLE_DOTS : COMPACT_VISIBLE_DOTS;

  return (
    <div className="flex items-center justify-between gap-3 mt-6 pt-4 border-t border-white/10 font-space-grotesk">
      <button type="button" onClick={onPrevious} className={BUTTON_CLASS} aria-label="Previous article">
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M15 18l-6-6 6-6" />
        </svg>
        <span className="hidden sm:inline">Previous</span>
      </button>

      <div className="flex flex-col items-center gap-1 min-w-0">
        <EllipsisDots index={index} total={total} visible={visibleDots} onSelect={onSelect} />
        <span
          className="text-[11px] text-gray-500 tabular-nums tracking-[0.04em]"
          aria-live="polite"
          aria-atomic="true"
        >
          {index + 1} of {total}
        </span>
      </div>

      <button type="button" onClick={onNext} className={BUTTON_CLASS} aria-label="Next article">
        <span className="hidden sm:inline">Next</span>
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>
    </div>
  );
}
