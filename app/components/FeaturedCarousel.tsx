'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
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
}

export default function FeaturedCarousel({ articles }: FeaturedCarouselProps) {
  const [carouselIndex, setCarouselIndex] = useState(1); // Start at index 1 (middle/active card)
  const carouselRef = useRef<HTMLDivElement>(null);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isScrollingRef = useRef(false);
  const carouselIndexRef = useRef(1);
  const programmaticScrollEndRef = useRef<number>(0); // Timestamp when programmatic scroll ends

  // Update ref when state changes
  useEffect(() => {
    carouselIndexRef.current = carouselIndex;
  }, [carouselIndex]);

  const scrollToCard = useCallback((index: number, immediate = false) => {
    if (!carouselRef.current) return;
    const container = carouselRef.current;
    const targetCard = container.querySelector(`[data-index="${index}"]`) as HTMLElement;
    
    if (!targetCard) return;
    
    // Clear any pending scroll timeouts to prevent delayed adjustments
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
      scrollTimeoutRef.current = null;
    }
    
    isScrollingRef.current = true;
    
    // Get the card's position in the scroll container (offsetLeft includes padding/spacer)
    const cardLeft = targetCard.offsetLeft;
    const cardWidth = targetCard.offsetWidth;
    const cardCenter = cardLeft + cardWidth / 2;
    
    // Get container dimensions
    const containerWidth = container.clientWidth;
    const containerCenter = containerWidth / 2;
    
    // Calculate scroll position to center the card
    // We want the card center to align with the container center
    const targetScroll = cardCenter - containerCenter;
    
    container.scrollTo({
      left: Math.max(0, targetScroll),
      behavior: immediate ? 'auto' : 'smooth'
    });
    
    setCarouselIndex(index);
    
    // Reset scrolling flag after animation completes
    const animationDuration = immediate ? 0 : 400;
    setTimeout(() => {
      isScrollingRef.current = false;
      programmaticScrollEndRef.current = Date.now();
    }, animationDuration);
  }, []);


  // Auto-scroll and snap to center functionality
  useEffect(() => {
    const container = carouselRef.current;
    if (!container) return;

    let rafId: number | null = null;

    const handleScroll = () => {
      // Skip if we're programmatically scrolling
      if (isScrollingRef.current) return;
      
      // Skip if we just finished a programmatic scroll (within last 800ms)
      // This prevents delayed adjustments after button clicks
      const timeSinceProgrammaticScroll = Date.now() - programmaticScrollEndRef.current;
      if (timeSinceProgrammaticScroll < 800) return;

      // Use requestAnimationFrame for smooth performance
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }

      rafId = requestAnimationFrame(() => {
        const cards = container.querySelectorAll('[data-index]');
        const containerRect = container.getBoundingClientRect();
        const containerCenter = containerRect.left + containerRect.width / 2;
        
        let closestCard: { element: HTMLElement; distance: number; index: number } | null = null;
        
        cards.forEach((card) => {
          const cardElement = card as HTMLElement;
          const cardRect = cardElement.getBoundingClientRect();
          const cardCenter = cardRect.left + cardRect.width / 2;
          const distance = Math.abs(cardCenter - containerCenter);
          const index = parseInt(cardElement.dataset.index || '0');
          
          if (!closestCard || distance < closestCard.distance) {
            closestCard = { element: cardElement, distance, index };
          }
        });
        
        if (closestCard !== null) {
          const closestIndex = (closestCard as { element: HTMLElement; distance: number; index: number }).index;

          // Only update index if different - no auto-centering to avoid jumps
          if (closestIndex !== carouselIndexRef.current && !isScrollingRef.current) {
            setCarouselIndex(closestIndex);
          }
        }
      });
    };

    container.addEventListener('scroll', handleScroll, { passive: true });

    // Initial centering
    setTimeout(() => {
      scrollToCard(carouselIndex, true);
    }, 150);

    return () => {
      container.removeEventListener('scroll', handleScroll);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [scrollToCard]);

  const goToPrevious = () => {
    // Clear any pending scroll timeouts to prevent delayed adjustments
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
      scrollTimeoutRef.current = null;
    }
    // Set scrolling flag immediately to prevent scroll handler interference
    isScrollingRef.current = true;
    const newIndex = carouselIndex > 0 ? carouselIndex - 1 : articles.length - 1;
    // Scroll directly to center - no intermediate steps
    scrollToCard(newIndex, false);
  };

  const goToNext = () => {
    // Clear any pending scroll timeouts to prevent delayed adjustments
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
      scrollTimeoutRef.current = null;
    }
    // Set scrolling flag immediately to prevent scroll handler interference
    isScrollingRef.current = true;
    const newIndex = carouselIndex < articles.length - 1 ? carouselIndex + 1 : 0;
    // Scroll directly to center - no intermediate steps
    scrollToCard(newIndex, false);
  };

  return (
    <div className="mb-5 h-[339px] sm:h-[386px] w-full">
      <div 
        className="relative overflow-hidden rounded-[8.78px] lg:rounded-[10px] py-[17.56px] sm:py-5 w-full"
        style={{
          backgroundColor: '#202220',
          backdropFilter: 'blur(23px)',
          height: '100%',
          position: 'relative',
        }}
      >
        {/* Left fade gradient overlay - Hidden on mobile */}
        <div
          className="hidden sm:block absolute left-0 top-0 pointer-events-none z-30 w-[150px]"
          style={{
            height: '100%',
            background: 'linear-gradient(to right, rgba(32, 34, 32, 1) 0%, rgba(32, 34, 32, 0.8) 30%, rgba(32, 34, 32, 0.4) 60%, transparent 100%)',
          }}
        />

        {/* Right fade gradient overlay - Hidden on mobile */}
        <div
          className="hidden sm:block absolute right-0 top-0 pointer-events-none z-30 w-[150px]"
          style={{
            height: '100%',
            background: 'linear-gradient(to left, rgba(32, 34, 32, 1) 0%, rgba(32, 34, 32, 0.8) 30%, rgba(32, 34, 32, 0.4) 60%, transparent 100%)',
          }}
        />
        
        {/* Mobile gradient overlays */}
        <div
          className="sm:hidden absolute left-0 top-0 pointer-events-none z-30"
          style={{
            width: '106.27px',
            height: '100%',
            background: 'linear-gradient(270deg, rgba(20, 22, 20, 0) 0%, rgba(20, 22, 20, 1) 100%)',
          }}
        />
        <div
          className="sm:hidden absolute right-0 top-0 pointer-events-none z-30"
          style={{
            width: '106.27px',
            height: '100%',
            background: 'linear-gradient(90deg, rgba(20, 22, 20, 0) 0%, rgba(20, 22, 20, 1) 100%)',
          }}
        />

        {/* Light rays - background lighting effects */}
        {/* Central light ray */}
        <div
          className="absolute pointer-events-none z-0"
          style={{
            left: '50%',
            top: '-50px',
            transform: 'translateX(-50%)',
            width: '600px',
            height: '500px',
            background: 'radial-gradient(ellipse at center, rgba(162, 255, 0, 0.15) 0%, rgba(162, 255, 0, 0.08) 30%, transparent 70%)',
            filter: 'blur(40px)',
          }}
        />

        {/* Left light ray */}
        <div
          className="absolute pointer-events-none z-0"
          style={{
            left: '25%',
            top: '-80px',
            width: '300px',
            height: '450px',
            background: 'linear-gradient(135deg, rgba(162, 255, 0, 0.12) 0%, transparent 60%)',
            filter: 'blur(35px)',
            transform: 'rotate(-15deg)',
          }}
        />

        {/* Right light ray */}
        <div
          className="absolute pointer-events-none z-0"
          style={{
            right: '25%',
            top: '-80px',
            width: '300px',
            height: '450px',
            background: 'linear-gradient(225deg, rgba(162, 255, 0, 0.12) 0%, transparent 60%)',
            filter: 'blur(35px)',
            transform: 'rotate(15deg)',
          }}
        />

        {/* Bottom accent light */}
        <div
          className="absolute pointer-events-none z-0"
          style={{
            left: '50%',
            bottom: '-30px',
            transform: 'translateX(-50%)',
            width: '400px',
            height: '200px',
            background: 'radial-gradient(ellipse at center, rgba(162, 255, 0, 0.1) 0%, transparent 70%)',
            filter: 'blur(30px)',
          }}
        />

        {/* Navigation arrows - Hidden on mobile */}
        <button
          onClick={goToPrevious}
          className="hidden sm:flex absolute left-4 top-1/2 transform -translate-y-1/2 z-40 items-center justify-center rounded-full bg-black/50 hover:bg-black/70 transition-all w-10 h-10"
          aria-label="Previous slide"
        >
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="#F3F4F6" strokeWidth="2">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        <button
          onClick={goToNext}
          className="hidden sm:flex absolute right-4 top-1/2 transform -translate-y-1/2 z-40 items-center justify-center rounded-full bg-black/50 hover:bg-black/70 transition-all w-10 h-10"
          aria-label="Next slide"
        >
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="#F3F4F6" strokeWidth="2">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>

        {/* Carousel container */}
        <div 
          ref={carouselRef}
          className="flex gap-[10.54px] sm:gap-[19.24px] overflow-x-auto pb-2 scrollbar-hide relative z-10 w-full"
          style={{
            scrollSnapType: 'none',
            scrollBehavior: 'smooth',
          }}
        >
          {/* Left spacer to allow first card to center - Only on desktop */}
          <div className="hidden sm:block" style={{ minWidth: 'calc(50% - 222px)', flexShrink: 0 }} />
          {articles.map((article, index) => {
            const isActive = index === carouselIndex;

            // Dynamic dimensions based on active state
            const cardWidth = isActive ? 444.55 : 380;
            const cardHeight = isActive ? 302 : 260;

            return (
              <div
                key={article.id}
                data-index={index}
                className="flex-shrink-0 overflow-hidden relative cursor-pointer"
                style={{
                  width: `${cardWidth}px`,
                  height: `${cardHeight}px`,
                  borderRadius: isActive ? '16px' : '14px',
                  transition: 'width 0.4s ease-out, height 0.4s ease-out, border-radius 0.3s ease-out',
                }}
              >
                {/* Background image */}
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

                {/* Border overlay */}
                <div
                  className="absolute inset-0"
                  style={{
                    borderRadius: 'inherit',
                    border: '0.5px solid rgba(56, 56, 56, 0.8)',
                    boxShadow: isActive
                      ? 'inset 0px 0px 20px 0px rgba(255, 255, 255, 0.1)'
                      : '0px 8px 10px -6px rgba(0, 0, 0, 0.1), 0px 20px 25px -5px rgba(0, 0, 0, 0.1)',
                    transition: 'box-shadow 0.3s ease-out',
                  }}
                />

                {/* Content */}
                <div
                  className="absolute inset-0 flex flex-col justify-end"
                  style={{
                    padding: isActive ? '22.65px' : '20px',
                    background: 'linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0) 50%, rgba(0, 0, 0, 1) 100%)',
                    transition: 'padding 0.3s ease-out',
                  }}
                >
                  <h3
                    className="text-[#F3F4F6]"
                    style={{
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontWeight: isActive ? 700 : 400,
                      fontSize: isActive ? '24.04px' : '20px',
                      lineHeight: '1.276em',
                      textShadow: '0px 1.76px 5.27px 1.76px rgba(0, 0, 0, 0.15), 0px 0.88px 1.76px 0px rgba(0, 0, 0, 0.3)',
                      transition: 'font-size 0.3s ease-out, font-weight 0.3s ease-out',
                    }}
                  >
                    {isActive ? (article.fullTitle || article.title) : article.title}
                  </h3>
                  <p
                    className="text-[#9CA3AF] mt-2"
                    style={{
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontWeight: 400,
                      fontSize: isActive ? '11.54px' : '11px',
                      lineHeight: '1.67em',
                      opacity: 1,
                      transition: 'font-size 0.3s ease-out',
                    }}
                  >
                    {article.date}
                  </p>
                </div>
              </div>
            );
          })}
          {/* Right spacer to allow last card to center - Only on desktop */}
          <div className="hidden sm:block" style={{ minWidth: 'calc(50% - 222px)', flexShrink: 0 }} />
        </div>

        {/* Navigation dots */}
        <div 
          className="absolute bottom-0 left-1/2 transform -translate-x-1/2 flex items-center gap-[8.78px] justify-center z-40 pb-[10px]"
        >
          {articles.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                // Clear any pending scroll timeouts to prevent delayed adjustments
                if (scrollTimeoutRef.current) {
                  clearTimeout(scrollTimeoutRef.current);
                  scrollTimeoutRef.current = null;
                }
                // Set scrolling flag immediately to prevent scroll handler interference
                isScrollingRef.current = true;
                // Scroll directly to center - no intermediate steps
                scrollToCard(index, false);
              }}
              className={`flex items-center justify-center transition-all hover:opacity-80 h-[3.51px] sm:h-1 ${index === carouselIndex ? 'w-[42.16px] sm:w-12' : 'w-[3.51px] sm:w-1'}`}
              style={{
                borderRadius: '2px',
                background: index === carouselIndex ? '#A2FF00' : 'rgba(156, 163, 175, 0.4)',
                cursor: 'pointer',
                border: 'none',
                padding: 0,
                minWidth: index === carouselIndex ? '42.16px' : '3.51px',
              }}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

