'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import ArticleImagePlaceholder from './ArticleImagePlaceholder';

interface FeaturedArticle {
  id: number | string;
  title: string;
  date: string;
  category: string;
  image: string | null;
  fullTitle?: string;
}

interface FeaturedCarouselProps {
  articles: FeaturedArticle[];
  loading?: boolean;
}

function SkeletonCard({ isActive }: { isActive: boolean }) {
  return (
    <motion.div
      className="shrink-0 w-[280px] sm:w-[350px] md:w-[400px] h-[240px] sm:h-[280px] md:h-[300px] rounded-[14px] overflow-hidden relative"
      animate={{
        scale: isActive ? 1 : 0.92,
        opacity: isActive ? 1 : 0.6,
      }}
      transition={{
        duration: 0.15,
        ease: 'easeOut',
      }}
      style={{ backgroundColor: '#1a1c1a' }}
    >
      {/* Shimmer animation overlay */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ backgroundColor: '#252725' }}
      >
        <motion.div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.05) 50%, transparent 100%)',
          }}
          animate={{
            x: ['-100%', '100%'],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      </div>

      {/* Content skeleton overlay */}
      <div
        className="absolute inset-0 flex flex-col justify-end p-5"
        style={{
          background: 'linear-gradient(180deg, transparent 30%, rgba(0,0,0,0.85) 100%)',
        }}
      >
        {/* Title skeleton */}
        <div className="space-y-2">
          <div
            className="h-5 rounded"
            style={{ backgroundColor: 'rgba(255,255,255,0.1)', width: '90%' }}
          />
          <div
            className="h-5 rounded"
            style={{ backgroundColor: 'rgba(255,255,255,0.1)', width: '70%' }}
          />
        </div>
        {/* Date skeleton */}
        <div
          className="h-4 rounded mt-3"
          style={{ backgroundColor: 'rgba(255,255,255,0.06)', width: '40%' }}
        />
      </div>

      {/* Border */}
      <div
        className="absolute inset-0 rounded-[14px] pointer-events-none"
        style={{ border: '1px solid rgba(255, 255, 255, 0.1)' }}
      />
    </motion.div>
  );
}

export default function FeaturedCarousel({ articles, loading = false }: FeaturedCarouselProps) {
  const middleIndex = Math.floor(articles.length / 2);
  const [carouselIndex, setCarouselIndex] = useState(middleIndex);
  const carouselRef = useRef<HTMLDivElement>(null);
  const hasInitialized = useRef(false);

  // Scroll to card by index
  const scrollToCard = (index: number, smooth = true) => {
    if (!carouselRef.current) return;
    const container = carouselRef.current;
    const card = container.querySelector(`[data-card-index="${index}"]`) as HTMLElement;
    if (!card) return;

    card.scrollIntoView({
      behavior: smooth ? 'smooth' : 'instant',
      block: 'nearest',
      inline: 'center'
    });
    setCarouselIndex(index);
  };

  // Initial centering to middle card on mount
  useEffect(() => {
    if (hasInitialized.current || articles.length === 0 || loading) return;

    const container = carouselRef.current;
    if (!container) return;

    const newMiddleIndex = Math.floor(articles.length / 2);
    const middleCard = container.querySelector(`[data-card-index="${newMiddleIndex}"]`) as HTMLElement;
    if (middleCard) {
      middleCard.scrollIntoView({ behavior: 'instant', block: 'nearest', inline: 'center' });
      setCarouselIndex(newMiddleIndex);
      hasInitialized.current = true;
    }
  }, [articles.length, loading]);

  const goToPrevious = () => {
    const newIndex = carouselIndex > 0 ? carouselIndex - 1 : articles.length - 1;
    scrollToCard(newIndex);
  };

  const goToNext = () => {
    const newIndex = carouselIndex < articles.length - 1 ? carouselIndex + 1 : 0;
    scrollToCard(newIndex);
  };

  return (
    <div className="mb-5 h-[339px] sm:h-[386px] w-full">
      <div
        className="relative overflow-hidden rounded-[10px] py-5 w-full h-full"
        style={{
          backgroundColor: '#202220',
        }}
      >
        {/* Fade overlays */}
        <div
          className="hidden sm:block absolute left-0 top-0 bottom-0 pointer-events-none z-30 w-[120px]"
          style={{
            background: 'linear-gradient(to right, #202220 0%, transparent 100%)',
          }}
        />
        <div
          className="hidden sm:block absolute right-0 top-0 bottom-0 pointer-events-none z-30 w-[120px]"
          style={{
            background: 'linear-gradient(to left, #202220 0%, transparent 100%)',
          }}
        />

        {/* Subtle glow */}
        <div
          className="absolute pointer-events-none z-0 left-1/2 top-0 -translate-x-1/2"
          style={{
            width: '500px',
            height: '400px',
            background: 'radial-gradient(ellipse at center, rgba(162, 255, 0, 0.08) 0%, transparent 70%)',
            filter: 'blur(40px)',
          }}
        />

        {/* Navigation arrows */}
        <button
          onClick={goToPrevious}
          className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-40 items-center justify-center rounded-full bg-black/50 hover:bg-black/70 transition-all w-10 h-10"
          aria-label="Previous slide"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="#F3F4F6" strokeWidth="2">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <button
          onClick={goToNext}
          className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-40 items-center justify-center rounded-full bg-black/50 hover:bg-black/70 transition-all w-10 h-10"
          aria-label="Next slide"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="#F3F4F6" strokeWidth="2">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>

        {/* Carousel */}
        <div
          ref={carouselRef}
          className="flex items-center gap-5 overflow-x-auto scrollbar-hide relative z-10 h-full"
          style={{
            scrollBehavior: 'smooth',
          }}
        >
          {/* Left spacer for centering first card */}
          <div className="shrink-0 w-[calc(50%-140px)] sm:w-[calc(50%-175px)] md:w-[calc(50%-200px)]" />
          {loading ? (
            [0, 1, 2, 3, 4].map((index) => (
              <SkeletonCard key={`skeleton-${index}`} isActive={index === 2} />
            ))
          ) : (
            articles.map((article, index) => {
              const isActive = index === carouselIndex;

              return (
                <motion.div
                  key={article.id}
                  data-card-index={index}
                  onClick={() => scrollToCard(index)}
                  className="shrink-0 w-[280px] sm:w-[350px] md:w-[400px] h-[240px] sm:h-[280px] md:h-[300px] rounded-[14px] overflow-hidden relative cursor-pointer"
                  animate={{
                    scale: isActive ? 1 : 0.92,
                    opacity: isActive ? 1 : 0.6,
                  }}
                  transition={{
                    duration: 0.15,
                    ease: 'easeOut',
                  }}
                >
                  {/* Image */}
                  <div className="absolute inset-0">
                    {article.image ? (
                      <img
                        src={article.image}
                        alt={article.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ArticleImagePlaceholder />
                    )}
                  </div>

                  {/* Border */}
                  <div
                    className="absolute inset-0 rounded-[14px] pointer-events-none"
                    style={{
                      border: isActive
                        ? '2px solid rgba(162, 254, 0, 0.5)'
                        : '1px solid rgba(255, 255, 255, 0.1)',
                      boxShadow: isActive ? '0 0 20px rgba(162, 254, 0, 0.2)' : 'none',
                    }}
                  />

                  {/* Content overlay */}
                  <div
                    className="absolute inset-0 flex flex-col justify-end p-5"
                    style={{
                      background: 'linear-gradient(180deg, transparent 30%, rgba(0,0,0,0.85) 100%)',
                    }}
                  >
                    <motion.h3
                      className="text-white line-clamp-2 text-lg sm:text-xl"
                      animate={{ opacity: isActive ? 1 : 0.8 }}
                      style={{
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        fontWeight: isActive ? 600 : 500,
                        lineHeight: '1.3em',
                      }}
                    >
                      {article.fullTitle || article.title}
                    </motion.h3>
                    <p
                      className="text-[#9CA3AF] text-sm mt-2"
                      style={{
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      }}
                    >
                      {article.date}
                    </p>
                  </div>
                </motion.div>
              );
            })
          )}
          {/* Right spacer for centering last card */}
          <div className="shrink-0 w-[calc(50%-140px)] sm:w-[calc(50%-175px)] md:w-[calc(50%-200px)]" />
        </div>

        {/* Dots */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-2 z-40">
          {loading ? (
            [0, 1, 2, 3, 4].map((index) => (
              <div
                key={`skeleton-dot-${index}`}
                className="transition-all duration-300"
                style={{
                  width: index === 2 ? 28 : 8,
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: index === 2 ? 'rgba(162, 254, 0, 0.3)' : 'rgba(156, 163, 175, 0.2)',
                }}
              />
            ))
          ) : (
            articles.map((_, index) => (
              <button
                key={index}
                onClick={() => scrollToCard(index)}
                className="transition-all duration-300"
                style={{
                  width: index === carouselIndex ? 28 : 8,
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: index === carouselIndex ? '#A2FE00' : 'rgba(156, 163, 175, 0.4)',
                }}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
