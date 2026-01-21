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
    // Also record when programmatic scrolling ends to prevent handler interference
    const animationDuration = immediate ? 0 : 600;
    setTimeout(() => {
      // Verify and fine-tune centering immediately after scroll completes (only for smooth scrolls)
      if (!immediate && carouselRef.current) {
        requestAnimationFrame(() => {
          const card = carouselRef.current?.querySelector(`[data-index="${index}"]`) as HTMLElement;
          if (card && carouselRef.current) {
            const containerRect = carouselRef.current.getBoundingClientRect();
            const cardRect = card.getBoundingClientRect();
            const containerCenterX = containerRect.left + containerRect.width / 2;
            const cardCenterX = cardRect.left + cardRect.width / 2;
            const offset = cardCenterX - containerCenterX;
            
            // If off-center by more than 1px, make immediate micro-adjustment
            if (Math.abs(offset) > 1) {
              const currentScroll = carouselRef.current.scrollLeft;
              carouselRef.current.scrollTo({
                left: currentScroll + offset,
                behavior: 'auto' // Instant adjustment
              });
            }
          }
          
          // Now allow scroll handler to work again
          isScrollingRef.current = false;
          // Record timestamp to prevent scroll handler from interfering for a period
          programmaticScrollEndRef.current = Date.now();
        });
      } else {
        isScrollingRef.current = false;
        if (!immediate) {
          programmaticScrollEndRef.current = Date.now();
        }
      }
    }, animationDuration);
  }, []);

  // Re-center the active card whenever carouselIndex changes (for manual scroll detection only)
  // Skip this effect when scrolling programmatically to avoid delays
  useEffect(() => {
    // Skip if we just finished a programmatic scroll
    const timeSinceProgrammaticScroll = Date.now() - programmaticScrollEndRef.current;
    if (timeSinceProgrammaticScroll < 800) return;
    
    // Only re-center if we're NOT programmatically scrolling
    // This handles cases where carouselIndex changes from manual scrolling
    if (carouselRef.current && !isScrollingRef.current) {
      const container = carouselRef.current;
      const targetCard = container.querySelector(`[data-index="${carouselIndex}"]`) as HTMLElement;
      if (targetCard) {
        // Check if card is already centered (within 10px tolerance)
        const containerWidth = container.clientWidth;
        const containerCenter = containerWidth / 2;
        const cardLeft = targetCard.offsetLeft;
        const cardWidth = targetCard.offsetWidth;
        const cardCenter = cardLeft + cardWidth / 2;
        const scrollCenter = container.scrollLeft + containerCenter;
        const offset = Math.abs(cardCenter - scrollCenter);
        
        // Only re-center if offset is significant (for manual scrolling)
        if (offset > 10) {
          const timeoutId = setTimeout(() => {
            if (!isScrollingRef.current) {
              scrollToCard(carouselIndex, false);
            }
          }, 100);
          return () => clearTimeout(timeoutId);
        }
      }
    }
  }, [carouselIndex, scrollToCard]);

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
          
            // Only update if different and not currently scrolling programmatically
            // This handles manual scrolling (not button clicks)
            if (closestIndex !== carouselIndexRef.current && !isScrollingRef.current) {
              setCarouselIndex(closestIndex);
              
              // Clear existing timeout
              if (scrollTimeoutRef.current) {
                clearTimeout(scrollTimeoutRef.current);
              }
              
              // Smooth snap to center after scrolling stops (debounce)
              // Only do this for manual scrolling, not programmatic navigation
              scrollTimeoutRef.current = setTimeout(() => {
                if (!isScrollingRef.current) {
                  scrollToCard(closestIndex, false);
                }
              }, 150);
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
          <div className="hidden sm:block" style={{ minWidth: '50%', flexShrink: 0 }} />
          {articles.map((article, index) => {
            const isActive = index === carouselIndex;
            const isAdjacent = Math.abs(index - carouselIndex) === 1;
            
            if (isActive) {
              // Active/center card - Full width on mobile, normal size on desktop
              return (
                <div
                  key={article.id}
                  data-index={index}
                  className="flex-shrink-0 overflow-hidden relative cursor-pointer rounded-[8.45px] sm:rounded-[16px] w-[390.42px] sm:w-[444.55px] h-[265px] sm:h-[302px]"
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

                  {/* Border - Only on desktop */}
                  <div
                    className="hidden sm:block absolute inset-0 rounded-[9.62px]"
                    style={{
                      border: '0.5px solid rgba(56, 56, 56, 0.8)',
                    }}
                  />
                  
                  {/* Mobile Border */}
                  <div
                    className="sm:hidden absolute inset-0 rounded-[8.45px]"
                    style={{
                      border: '0.439px solid rgba(56, 56, 56, 0.8)',
                      boxShadow: 'inset 0px 0px 20.6px 0px rgba(255, 255, 255, 0.1)',
                    }}
                  />
                  
                  {/* Mobile Glow Effect */}
                  <div
                    className="sm:hidden absolute pointer-events-none"
                    style={{
                      left: '-192.09px',
                      top: '57.44px',
                      width: '423.18px',
                      height: '318.44px',
                      background: 'radial-gradient(circle at 50% 50%, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0) 100%)',
                      opacity: 0.5,
                    }}
                  />
                  
                  {/* Content */}
                  <div 
                    className="absolute inset-0 flex flex-col justify-end p-[19.89px] sm:p-[22.65px]"
                    style={{
                      background: 'linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0) 50%, rgba(0, 0, 0, 1) 100%)',
                    }}
                  >
                    <h3
                      className="text-[#F3F4F6] mb-[6.63px] sm:mb-[7.55px] text-[21.12px] sm:text-[24.04px]"
                      style={{
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        fontWeight: 700,
                        lineHeight: '1.276em',
                        textShadow: '0px 1.76px 5.27px 1.76px rgba(0, 0, 0, 0.15), 0px 0.88px 1.76px 0px rgba(0, 0, 0, 0.3)',
                      }}
                    >
                      {article.fullTitle || article.title}
                    </h3>
                    <p
                      className="text-[#9CA3AF] text-[10.14px] sm:text-[11.54px]"
                      style={{
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        fontWeight: 400,
                        lineHeight: '1.67em',
                      }}
                    >
                      {article.date}
                    </p>
                  </div>
                </div>
              );
            } else if (isAdjacent) {
              // Adjacent cards - smaller cards on mobile, normal on desktop
              return (
                <div
                  key={article.id}
                  data-index={index}
                  className="flex flex-shrink-0 rounded-[14.05px] sm:rounded-[14.77px] overflow-hidden relative cursor-pointer w-[407.82px] h-[258.55px] sm:w-[400.1px] sm:h-[271.81px]"
                  style={{
                    maxWidth: '407.82px',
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
                  
                  {/* Shadow effect */}
                  <div
                    className="absolute inset-0"
                    style={{
                      boxShadow: '0px 7.39px 9.23px -5.54px rgba(0, 0, 0, 0.1), 0px 18.47px 23.08px -4.62px rgba(0, 0, 0, 0.1)',
                      filter: 'blur(1.85px)',
                    }}
                  />
                  
                  {/* Content */}
                  <div 
                    className="absolute inset-0 flex flex-col justify-end p-[19.39px] sm:p-[20.39px]"
                    style={{
                      background: 'linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0) 50%, rgba(0, 0, 0, 1) 100%)',
                    }}
                  >
                    <h3
                      className="text-white sm:text-[#F3F4F6] text-[19.41px] sm:text-[21.16px]"
                      style={{
                        fontFamily: 'Segoe UI Symbol, system-ui, sans-serif',
                        fontWeight: 400,
                        lineHeight: '1.33em',
                      }}
                    >
                      {article.title}
                    </h3>
                    <p
                      className="text-white sm:hidden text-[11.33px] mt-[7.03px]"
                      style={{
                        fontFamily: 'Segoe UI Symbol, system-ui, sans-serif',
                        fontWeight: 400,
                        lineHeight: '1.43em',
                      }}
                    >
                      {article.date}
                    </p>
                  </div>
                </div>
              );
            } else {
              // Other cards - standard size on mobile and desktop
              return (
                <div
                  key={article.id}
                  data-index={index}
                  className="flex flex-shrink-0 rounded-[14.05px] sm:rounded-[16px] overflow-hidden relative cursor-pointer w-[407.82px] h-[258.55px] sm:w-[464.36px] sm:h-[294.4px]"
                  style={{
                    maxWidth: '407.82px',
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
                  
                  {/* Shadow effect */}
                  <div
                    className="absolute inset-0"
                    style={{
                      boxShadow: '0px 8px 10px -6px rgba(0, 0, 0, 0.1), 0px 20px 25px -5px rgba(0, 0, 0, 0.1)',
                      filter: 'blur(2px)',
                    }}
                  />
                  
                  {/* Content */}
                  <div 
                    className="absolute inset-0 flex flex-col justify-end p-[19.39px] sm:p-[22px]"
                    style={{
                      background: 'linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0) 50%, rgba(0, 0, 0, 1) 100%)',
                    }}
                  >
                    <h3
                      className="text-white text-[19.41px] sm:text-[22.1px]"
                      style={{
                        fontFamily: 'Segoe UI Symbol, system-ui, sans-serif',
                        fontWeight: 400,
                        lineHeight: '1.33em',
                      }}
                    >
                      {article.title}
                    </h3>
                    <p
                      className="text-white text-[11.33px] sm:text-[12.9px] mt-[7.03px] sm:mt-2"
                      style={{
                        fontFamily: 'Segoe UI Symbol, system-ui, sans-serif',
                        fontWeight: 400,
                        lineHeight: '1.43em',
                      }}
                    >
                      {article.date}
                    </p>
                  </div>
                </div>
              );
            }
          })}
          {/* Right spacer to allow last card to center - Only on desktop */}
          <div className="hidden sm:block" style={{ minWidth: '50%', flexShrink: 0 }} />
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

