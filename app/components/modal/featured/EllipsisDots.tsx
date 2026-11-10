'use client';

import { motion } from 'framer-motion';
import { ANIMATION_EASING } from '@/lib/constants/styles';
import {
  buildDotWindow,
  DOT_HEIGHT_PX,
  DOT_WIDTH_PX,
  type DotSize,
} from '@/lib/utils/carousel';

interface EllipsisDotsProps {
  index: number;
  total: number;
  visible: number;
  onSelect: (index: number) => void;
}

/** Room either side of the window so the active pill's glow isn't clipped. Matches `px-3`. */
const GLOW_PADDING_PX = 12;

const LOOK_CLASS: Record<DotSize, string> = {
  active: 'bg-[#A2FE00] opacity-100 shadow-[0_0_12px_rgba(162,254,0,0.5)]',
  md: 'bg-gray-400 opacity-[0.55] hover:opacity-90',
  sm: 'bg-gray-400 opacity-40 hover:opacity-90',
  xs: 'bg-gray-400 opacity-25 hover:opacity-90',
  hidden: 'bg-gray-400 opacity-0 pointer-events-none',
};

const SLIDE_TRANSITION = { duration: 0.35, ease: ANIMATION_EASING };
const DOT_TRANSITION = { duration: 0.3, ease: ANIMATION_EASING };

export default function EllipsisDots({ index, total, visible, onSelect }: EllipsisDotsProps) {
  const { sizes, offset, viewportWidth } = buildDotWindow(index, total, visible);

  return (
    <motion.div
      className="h-8 px-3 overflow-hidden flex items-center"
      initial={false}
      animate={{ width: viewportWidth + GLOW_PADDING_PX * 2 }}
      transition={SLIDE_TRANSITION}
    >
      <motion.div
        className="flex items-center gap-1.5"
        initial={false}
        animate={{ x: -offset }}
        transition={SLIDE_TRANSITION}
      >
        {sizes.map((size, i) => {
          const hidden = size === 'hidden';
          return (
            <motion.button
              key={i}
              type="button"
              onClick={() => onSelect(i)}
              aria-label={`Go to article ${i + 1}`}
              aria-current={size === 'active' ? 'true' : undefined}
              aria-hidden={hidden || undefined}
              tabIndex={hidden ? -1 : undefined}
              initial={false}
              animate={{ width: DOT_WIDTH_PX[size], height: DOT_HEIGHT_PX[size] }}
              transition={DOT_TRANSITION}
              className={`flex-none rounded-full transition-[opacity,background-color,box-shadow] duration-300 ${LOOK_CLASS[size]}`}
            />
          );
        })}
      </motion.div>
    </motion.div>
  );
}
