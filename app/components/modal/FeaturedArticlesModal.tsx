'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent, TouchEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Article } from '@/lib/types/article';
import { ANIMATION_EASING } from '@/lib/constants/styles';
import { neighbourIndexes, swipeDirection, wrapIndex } from '@/lib/utils/carousel';
import FeaturedArticleSlide from './featured/FeaturedArticleSlide';
import CarouselControls from './featured/CarouselControls';

interface FeaturedArticlesModalProps {
  isOpen: boolean;
  onClose: () => void;
  articles: Article[];
  onDontShowToday: () => void;
}

const STORAGE_KEY = 'featured_articles_dismissed_date';

export function shouldShowFeaturedModal(): boolean {
  if (typeof window === 'undefined') return false;
  const dismissedDate = localStorage.getItem(STORAGE_KEY);
  if (!dismissedDate) return true;

  const today = new Date().toDateString();
  return dismissedDate !== today;
}

export function dismissFeaturedModalForToday(): void {
  if (typeof window === 'undefined') return;
  const today = new Date().toDateString();
  localStorage.setItem(STORAGE_KEY, today);
}

function preloadImage(url: string | null): void {
  if (!url) return;
  const image = new window.Image();
  image.src = url;
}

export default function FeaturedArticlesModal({
  isOpen,
  onClose,
  articles,
  onDontShowToday,
}: FeaturedArticlesModalProps) {
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const swipedRef = useRef(false);

  const total = articles.length;
  const index = wrapIndex(carouselIndex, total);
  const currentArticle = articles[index];

  const goToPrevious = useCallback(() => {
    setCarouselIndex((prev) => wrapIndex(prev - 1, total));
  }, [total]);

  const goToNext = useCallback(() => {
    setCarouselIndex((prev) => wrapIndex(prev + 1, total));
  }, [total]);

  const goTo = useCallback((target: number) => {
    setCarouselIndex(wrapIndex(target, total));
  }, [total]);

  const handleClose = useCallback(() => {
    if (dontShowAgain) {
      onDontShowToday();
    }
    setCarouselIndex(0);
    onClose();
  }, [dontShowAgain, onDontShowToday, onClose]);

  // Only the slides either side of the current one are fetched ahead of time.
  useEffect(() => {
    if (!isOpen) return;
    neighbourIndexes(index, total).forEach((i) => preloadImage(articles[i]?.image_url ?? null));
  }, [isOpen, index, total, articles]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleClose();
      } else if (total > 1 && event.key === 'ArrowLeft') {
        goToPrevious();
      } else if (total > 1 && event.key === 'ArrowRight') {
        goToNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, total, goToPrevious, goToNext, handleClose]);

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
    swipedRef.current = false;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || total < 2) return;

    const touch = event.changedTouches[0];
    const direction = swipeDirection(touch.clientX - start.x, touch.clientY - start.y);
    if (!direction) return;

    swipedRef.current = true;
    if (direction === 'next') {
      goToNext();
    } else {
      goToPrevious();
    }
  };

  // A swipe that ends over the link must not also open the article.
  const handleSlideOpen = (event: MouseEvent<HTMLAnchorElement>) => {
    if (swipedRef.current) {
      event.preventDefault();
      swipedRef.current = false;
      return;
    }
    handleClose();
  };

  if (total === 0) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-[9998] bg-black/80 backdrop-blur-[12px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={handleClose}
          />

          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="featured-articles-title"
              className="w-full max-w-4xl pointer-events-auto"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.3, ease: ANIMATION_EASING }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="relative max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl border border-[#A2FE00]/20 bg-[linear-gradient(145deg,rgba(32,34,32,0.98)_0%,rgba(20,22,20,0.98)_100%)] shadow-[0px_25px_80px_rgba(0,0,0,0.6),0px_0px_40px_rgba(162,254,0,0.1)]">
                <div className="flex items-center justify-between p-5 border-b border-white/10">
                  <h2 id="featured-articles-title" className="text-2xl font-bold text-white font-space-grotesk">
                    Featured Articles
                  </h2>
                  <button
                    type="button"
                    onClick={handleClose}
                    aria-label="Close"
                    className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 bg-white/[0.06] hover:text-white transition-colors"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>

                <div className="p-6">
                  <div onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={currentArticle.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        <FeaturedArticleSlide article={currentArticle} onOpen={handleSlideOpen} />
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {total > 1 && (
                    <CarouselControls
                      index={index}
                      total={total}
                      onPrevious={goToPrevious}
                      onNext={goToNext}
                      onSelect={goTo}
                    />
                  )}
                </div>

                <div className="flex items-center justify-between gap-4 p-5 border-t border-white/10 font-space-grotesk">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dontShowAgain}
                      onChange={(event) => setDontShowAgain(event.target.checked)}
                      className="peer sr-only"
                    />
                    <span className="w-5 h-5 rounded flex items-center justify-center border-2 border-white/30 transition-colors peer-checked:border-0 peer-checked:bg-[#A2FE00] peer-focus-visible:ring-2 peer-focus-visible:ring-[#A2FE00]/60">
                      {dontShowAgain && (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="3">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </span>
                    <span className="text-[#9CA3AF] text-sm">Don&apos;t show again today</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-5 py-2 rounded-lg text-black text-sm font-medium transition-opacity hover:opacity-90 bg-[linear-gradient(90deg,#008B01_0%,#9BF401_100%)]"
                  >
                    Continue Browsing
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
