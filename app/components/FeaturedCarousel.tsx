'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Image from 'next/image';

interface FeaturedArticle {
  id: number;
  title: string;
  date: string;
  category: string;
  image: string;
  fullTitle: string;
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
    <div className="mb-5" style={{ height: '386px' }}>
      <div 
        className="relative overflow-hidden rounded-[10px]"
        style={{
          backgroundColor: '#202220',
          backdropFilter: 'blur(23px)',
          padding: '20px 0',
          height: '100%',
          position: 'relative',
        }}
      >
        {/* Left fade gradient overlay */}
        <div
          className="absolute left-0 top-0 pointer-events-none z-30"
          style={{
            width: '150px',
            height: '100%',
            background: 'linear-gradient(to right, rgba(32, 34, 32, 1) 0%, rgba(32, 34, 32, 0.8) 30%, rgba(32, 34, 32, 0.4) 60%, transparent 100%)',
          }}
        />

        {/* Right fade gradient overlay */}
        <div
          className="absolute right-0 top-0 pointer-events-none z-30"
          style={{
            width: '150px',
            height: '100%',
            background: 'linear-gradient(to left, rgba(32, 34, 32, 1) 0%, rgba(32, 34, 32, 0.8) 30%, rgba(32, 34, 32, 0.4) 60%, transparent 100%)',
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

        {/* Navigation arrows */}
        <button
          onClick={goToPrevious}
          className="absolute left-4 top-1/2 transform -translate-y-1/2 z-40 flex items-center justify-center rounded-full bg-black/50 hover:bg-black/70 transition-all"
          style={{
            width: '40px',
            height: '40px',
          }}
          aria-label="Previous slide"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#F3F4F6" strokeWidth="2">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        <button
          onClick={goToNext}
          className="absolute right-4 top-1/2 transform -translate-y-1/2 z-40 flex items-center justify-center rounded-full bg-black/50 hover:bg-black/70 transition-all"
          style={{
            width: '40px',
            height: '40px',
          }}
          aria-label="Next slide"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#F3F4F6" strokeWidth="2">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>

        {/* Carousel container */}
        <div 
          ref={carouselRef}
          className="flex gap-[19.24px] overflow-x-auto pb-2 scrollbar-hide relative z-10"
          style={{
            scrollSnapType: 'none',
            scrollBehavior: 'smooth',
          }}
        >
          {/* Left spacer to allow first card to center */}
          <div style={{ minWidth: '50%', flexShrink: 0 }} />
          {articles.map((article, index) => {
            const isActive = index === carouselIndex;
            const isAdjacent = Math.abs(index - carouselIndex) === 1;
            
            if (isActive) {
              // Active/center card - larger with special effects
              return (
                <div
                  key={article.id}
                  data-index={index}
                  className="flex-shrink-0 rounded-[16px] overflow-hidden relative cursor-pointer"
                  style={{
                    width: '444.55px',
                    height: '302px',
                  }}
                >
                  {/* Background image */}
                  <div className="absolute inset-0">
                    <Image
                      src={article.image}
                      alt={article.title}
                      fill
                      className="object-cover"
                      priority={index === carouselIndex}
                    />
                  </div>
                  
                  {/* Border */}
                  <div
                    className="absolute inset-0 rounded-[9.62px]"
                    style={{
                      border: '0.5px solid rgba(56, 56, 56, 0.8)',
                    }}
                  />
                  
                  {/* Content */}
                  <div 
                    className="absolute inset-0 flex flex-col justify-end p-[22.65px]"
                    style={{
                      background: 'linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0) 50%, rgba(0, 0, 0, 1) 100%)',
                    }}
                  >
                    <h3
                      className="text-[#F3F4F6] mb-[7.55px]"
                      style={{
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        fontWeight: 700,
                        fontSize: '24.04px',
                        lineHeight: '1.276em',
                        textShadow: '0px 2px 6px 2px rgba(0, 0, 0, 0.15), 0px 1px 2px 0px rgba(0, 0, 0, 0.3)',
                        width: '399.25px',
                      }}
                    >
                      {article.fullTitle}
                    </h3>
                    <p
                      className="text-[#9CA3AF]"
                      style={{
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        fontWeight: 400,
                        fontSize: '11.54px',
                        lineHeight: '1.67em',
                        width: '399.25px',
                      }}
                    >
                      {article.date}
                    </p>
                  </div>
                </div>
              );
            } else if (isAdjacent) {
              // Adjacent cards - smaller
              return (
                <div
                  key={article.id}
                  data-index={index}
                  className="flex-shrink-0 rounded-[14.77px] overflow-hidden relative cursor-pointer"
                  style={{
                    width: '400.1px',
                    height: '271.81px',
                  }}
                >
                  {/* Background image */}
                  <div className="absolute inset-0">
                    <Image
                      src={article.image}
                      alt={article.title}
                      fill
                      className="object-cover"
                    />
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
                    className="absolute inset-0 flex flex-col justify-end p-[20.39px]"
                    style={{
                      background: 'linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0) 50%, rgba(0, 0, 0, 1) 100%)',
                    }}
                  >
                    <h3
                      className="text-[#F3F4F6]"
                      style={{
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        fontWeight: 500,
                        fontSize: '21.16px',
                        lineHeight: '1.276em',
                        width: '354px',
                      }}
                    >
                      {article.fullTitle}
                    </h3>
                  </div>
                </div>
              );
            } else {
              // Other cards - standard size
              return (
                <div
                  key={article.id}
                  data-index={index}
                  className="flex-shrink-0 rounded-[16px] overflow-hidden relative cursor-pointer"
                  style={{
                    width: '464.36px',
                    height: '294.4px',
                  }}
                >
                  {/* Background image */}
                  <div className="absolute inset-0">
                    <Image
                      src={article.image}
                      alt={article.title}
                      fill
                      className="object-cover"
                    />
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
                    className="absolute inset-0 flex flex-col justify-end p-[22px]"
                    style={{
                      background: 'linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0) 50%, rgba(0, 0, 0, 1) 100%)',
                    }}
                  >
                    <h3
                      className="text-white mb-2"
                      style={{
                        fontFamily: 'Segoe UI Symbol',
                        fontWeight: 400,
                        fontSize: '22.1px',
                        lineHeight: '1.33em',
                      }}
                    >
                      {article.title}
                    </h3>
                    <p
                      className="text-white"
                      style={{
                        fontFamily: 'Segoe UI Symbol',
                        fontWeight: 400,
                        fontSize: '12.9px',
                        lineHeight: '1.43em',
                        marginTop: '8px',
                      }}
                    >
                      {article.date}
                    </p>
                  </div>
                </div>
              );
            }
          })}
          {/* Right spacer to allow last card to center */}
          <div style={{ minWidth: '50%', flexShrink: 0 }} />
        </div>

        {/* Navigation dots */}
        <div 
          className="absolute bottom-0 left-1/2 transform -translate-x-1/2 flex items-center gap-[10px] justify-center z-40"
          style={{
            paddingBottom: '10px',
          }}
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
              className="flex items-center justify-center transition-all hover:opacity-80"
              style={{
                width: index === carouselIndex ? '48px' : '4px',
                height: '4px',
                borderRadius: '2px',
                background: index === carouselIndex ? '#A2FF00' : 'rgba(156, 163, 175, 0.4)',
                cursor: 'pointer',
                border: 'none',
                padding: 0,
                minWidth: '4px',
              }}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

