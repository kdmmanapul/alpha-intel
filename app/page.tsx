'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useModal } from './components/modal/ModalProvider';

interface Shard {
  id: string;
  points: string;
  label: string;
  image?: string;
  gradientId?: string;
}

export default function ComingSoon() {
  const [hoveredShard, setHoveredShard] = useState<string | null>(null);
  const [touchedShard, setTouchedShard] = useState<string | null>(null);
  const { openModal } = useModal();
  const [containerSize, setContainerSize] = useState({ width: typeof window !== 'undefined' ? window.innerWidth : 1920, height: typeof window !== 'undefined' ? window.innerHeight : 1080 });
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const updateContainerSize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      setContainerSize({ width, height });
      setIsMobile(width < 768);
    };

    updateContainerSize();
    
    let timeoutId: NodeJS.Timeout;
    const handleResize = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(updateContainerSize, 150);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', updateContainerSize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', updateContainerSize);
      clearTimeout(timeoutId);
    };
  }, []);

  // Generate 5 fragments that form a fractured rectangular card
  const generateShards = (): Shard[] => {
    const cardWidth = containerSize.width;
    const cardHeight = containerSize.height;
    // Mobile: smaller padding, desktop: larger padding
    const padding = isMobile 
      ? Math.min(cardWidth * 0.03, cardHeight * 0.03, 15)
      : Math.min(cardWidth * 0.02, cardHeight * 0.02, 40);
    const startX = padding;
    const startY = padding;
    const endX = startX + cardWidth - (padding * 2);
    const endY = startY + cardHeight - (padding * 2);
    
    // Create a rectangle broken into 5 fragments with diagonal cuts
    // Arrange fragments in a fractured card pattern
    const centerX = startX + (endX - startX) / 2;
    const centerY = startY + (endY - startY) / 2;
    const quarterX1 = startX + (endX - startX) * 0.25;
    const quarterX2 = startX + (endX - startX) * 0.75;
    const quarterY = startY + (endY - startY) * 0.5;
    
    const shards: Shard[] = [
      // Top-left fragment - Events
      {
        id: 'events',
        label: 'Events',
        image: '/images/carousel/featured-article-1.png',
        gradientId: 'eventsGradient',
        points: `${startX},${startY} ${quarterX1},${startY} ${quarterX1},${quarterY} ${startX},${quarterY}`,
      },
      // Top-center fragment - Trading Journal
      {
        id: 'trading-journal',
        label: 'Trading Journal',
        image: '/images/carousel/featured-article-1.png',
        gradientId: 'tradingGradient',
        points: `${quarterX1},${startY} ${quarterX2},${startY} ${centerX},${quarterY} ${quarterX1},${quarterY}`,
      },
      // Top-right fragment - Masterclass
      {
        id: 'masterclass',
        label: 'Masterclass',
        image: '/images/carousel/featured-article-1.png',
        gradientId: 'masterclassGradient',
        points: `${quarterX2},${startY} ${endX},${startY} ${endX},${quarterY} ${centerX},${quarterY}`,
      },
      // Bottom-left fragment - Marketing
      {
        id: 'marketing',
        label: 'Marketing',
        image: '/images/carousel/featured-article-1.png',
        gradientId: 'marketingGradient',
        points: `${startX},${quarterY} ${centerX},${quarterY} ${centerX},${endY} ${startX},${endY}`,
      },
      // Bottom-right fragment - Professional Traders
      {
        id: 'professional-traders',
        label: 'Professional Traders',
        image: '/images/contact_us_bg.png',
        gradientId: 'tradersGradient',
        points: `${centerX},${quarterY} ${endX},${quarterY} ${endX},${endY} ${centerX},${endY}`,
      },
    ];

    return shards;
  };

  const shards = generateShards();

  const handleShardClick = (shard: Shard) => {
    openModal({
      component: (
        <div className="text-center">
          <h2
            className="text-2xl font-bold mb-4"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              color: '#F3F4F6',
            }}
          >
            {shard.label}
          </h2>
          <p
            className="text-[#9CA3AF] mb-6"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
            }}
          >
            You clicked on {shard.label}! This is a modal that opens when you interact with the fragments.
          </p>
          <Link
            href="/demo"
            className="inline-block px-6 py-3 rounded-[10px] transition-all hover:scale-105"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              fontWeight: 500,
              fontSize: '14px',
              background: 'linear-gradient(19deg, rgba(0, 139, 1, 1) 0%, rgba(155, 244, 1, 1) 100%)',
              color: '#090B09',
            }}
          >
            View Demo
          </Link>
        </div>
      ),
      maxWidth: '500px',
    });
  };

  // Mobile view - Card-based layout
  if (isMobile) {
    return (
      <div 
        className="min-h-screen w-full relative overflow-y-auto"
        style={{ backgroundColor: '#141614' }}
      >
        {/* Mobile Header */}
        <div className="sticky top-0 z-20 pt-8 pb-4 px-4 text-center" style={{ backgroundColor: '#141614' }}>
          <motion.div 
            className="flex justify-center mb-4"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <img
              src="/images/ai_logo.png"
              alt="Alpha Intel"
              style={{
                maxWidth: '240px',
                width: 'auto',
                height: 'auto',
                maxHeight: '100px',
                objectFit: 'contain',
                imageRendering: 'crisp-edges',
                filter: 'drop-shadow(0 2px 15px rgba(155, 244, 1, 0.3))',
              }}
            />
          </motion.div>
          <motion.h2
            className="text-2xl font-bold text-white mb-2"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              fontWeight: 700,
              textShadow: '0 2px 20px rgba(0, 0, 0, 0.5), 0 0 40px rgba(155, 244, 1, 0.2)',
            }}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          >
            Coming Soon
          </motion.h2>
        </div>

        {/* Mobile Cards Container */}
        <div className="px-4 pb-8 space-y-4">
          {shards.map((shard, index) => {
            const isActive = hoveredShard === shard.id || touchedShard === shard.id;
            const gradientMap: { [key: string]: string } = {
              'eventsGradient': 'rgba(155, 244, 1, 0.15)',
              'tradingGradient': 'rgba(0, 139, 1, 0.15)',
              'masterclassGradient': 'rgba(155, 244, 1, 0.2)',
              'marketingGradient': 'rgba(0, 139, 1, 0.2)',
              'tradersGradient': 'rgba(155, 244, 1, 0.15)',
            };
            
            return (
              <motion.div
                key={shard.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ 
                  duration: 0.5, 
                  delay: index * 0.1,
                  ease: [0.25, 0.46, 0.45, 0.94]
                }}
                onTouchStart={() => {
                  setTouchedShard(shard.id);
                  setHoveredShard(shard.id);
                }}
                onTouchEnd={() => {
                  setTimeout(() => {
                    setTouchedShard(null);
                    setHoveredShard(null);
                  }, 100);
                }}
                onClick={() => handleShardClick(shard)}
                className="relative overflow-hidden rounded-2xl cursor-pointer"
                style={{
                  height: '200px',
                  background: `linear-gradient(135deg, ${gradientMap[shard.gradientId || 'eventsGradient']} 0%, rgba(0, 0, 0, 0.3) 100%)`,
                  border: isActive 
                    ? '2px solid rgba(155, 244, 1, 0.6)' 
                    : '1px solid rgba(255, 255, 255, 0.1)',
                  boxShadow: isActive
                    ? '0 8px 32px rgba(155, 244, 1, 0.3), 0 0 40px rgba(155, 244, 1, 0.2)'
                    : '0 4px 16px rgba(0, 0, 0, 0.3)',
                  transform: isActive ? 'scale(0.98)' : 'scale(1)',
                  transition: 'all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                }}
              >
                {/* Background Image */}
                <motion.div
                  className="absolute inset-0"
                  animate={{
                    scale: isActive ? 1.1 : 1,
                  }}
                  transition={{
                    duration: 0.6,
                    ease: [0.25, 0.46, 0.45, 0.94],
                  }}
                  style={{
                    backgroundImage: `url(${shard.image || "/images/ai_logo.png"})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    opacity: isActive ? 0.4 : 0.2,
                  }}
                />
                
                {/* Gradient Overlay */}
                <div 
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(135deg, ${gradientMap[shard.gradientId || 'eventsGradient']} 0%, rgba(0, 0, 0, 0.5) 100%)`,
                  }}
                />
                
                {/* Content */}
                <div className="relative z-10 h-full flex items-center justify-center p-6">
                  <motion.h3
                    className="text-2xl font-bold text-white text-center"
                    style={{
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontWeight: 700,
                      textShadow: '0 2px 20px rgba(0, 0, 0, 0.8), 0 0 30px rgba(155, 244, 1, 0.4)',
                      letterSpacing: '0.02em',
                    }}
                    animate={{
                      scale: isActive ? 1.05 : 1,
                    }}
                    transition={{
                      duration: 0.4,
                      ease: [0.25, 0.46, 0.45, 0.94],
                    }}
                  >
                    {shard.label}
                  </motion.h3>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  }

  // Desktop view - Original fractured card layout
  return (
    <div 
      className="fixed inset-0 w-screen h-screen relative overflow-hidden flex items-center justify-center"
      style={{ backgroundColor: '#141614' }}
    >
      {/* Fractured Card Container - Behind the content */}
      <motion.div 
        className="absolute inset-0"
        style={{ 
          width: '100%',
          height: '100%',
          zIndex: 1,
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, ease: "easeOut" }}
      >
        {/* Visual Shard Container */}
        <svg 
          className="absolute inset-0 w-full h-full"
          viewBox={`0 0 ${containerSize.width} ${containerSize.height}`}
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
          xmlnsXlink="http://www.w3.org/1999/xlink"
          style={{ pointerEvents: 'none' }}
        >
          <defs>
            {/* Base gradient definitions */}
            <linearGradient id="shardGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(255, 255, 255, 0.03)" />
              <stop offset="50%" stopColor="rgba(255, 255, 255, 0.05)" />
              <stop offset="100%" stopColor="rgba(255, 255, 255, 0.02)" />
            </linearGradient>
            
            {/* Unique gradients for each fragment */}
            <linearGradient id="eventsGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(155, 244, 1, 0.15)" />
              <stop offset="50%" stopColor="rgba(0, 139, 1, 0.2)" />
              <stop offset="100%" stopColor="rgba(155, 244, 1, 0.1)" />
            </linearGradient>
            <linearGradient id="tradingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(0, 139, 1, 0.15)" />
              <stop offset="50%" stopColor="rgba(155, 244, 1, 0.2)" />
              <stop offset="100%" stopColor="rgba(0, 139, 1, 0.1)" />
            </linearGradient>
            <linearGradient id="masterclassGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(155, 244, 1, 0.2)" />
              <stop offset="50%" stopColor="rgba(0, 139, 1, 0.15)" />
              <stop offset="100%" stopColor="rgba(155, 244, 1, 0.15)" />
            </linearGradient>
            <linearGradient id="marketingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(0, 139, 1, 0.2)" />
              <stop offset="50%" stopColor="rgba(155, 244, 1, 0.15)" />
              <stop offset="100%" stopColor="rgba(0, 139, 1, 0.15)" />
            </linearGradient>
            <linearGradient id="tradersGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(155, 244, 1, 0.15)" />
              <stop offset="50%" stopColor="rgba(0, 139, 1, 0.2)" />
              <stop offset="100%" stopColor="rgba(155, 244, 1, 0.2)" />
            </linearGradient>
            
            {/* Hover gradients */}
            <linearGradient id="shardHoverGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(155, 244, 1, 0.4)" />
              <stop offset="50%" stopColor="rgba(0, 139, 1, 0.35)" />
              <stop offset="100%" stopColor="rgba(155, 244, 1, 0.3)" />
            </linearGradient>
            
            <filter id="brightGlow">
              <feGaussianBlur stdDeviation="6" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
            <filter id="brightGlowSubtle">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
            
            {/* Clip paths for each shard to show image portions */}
            {shards.map((shard) => (
              <clipPath key={`clip-${shard.id}`} id={`clip-${shard.id}`}>
                <polygon points={shard.points} />
              </clipPath>
            ))}
          </defs>
          
          {/* Background image clipped to each fragment with variety */}
          {shards.map((shard, index) => {
            const padding = isMobile 
              ? Math.min(containerSize.width * 0.03, containerSize.height * 0.03, 15)
              : Math.min(containerSize.width * 0.02, containerSize.height * 0.02, 40);
            const cardWidth = containerSize.width - (padding * 2);
            const cardHeight = containerSize.height - (padding * 2);
            // Vary image position for each fragment - reduced on mobile
            const offsetX = (index % 3) * cardWidth * (isMobile ? 0.1 : 0.15);
            const offsetY = (index % 2) * cardHeight * (isMobile ? 0.1 : 0.15);
            const isActive = hoveredShard === shard.id || touchedShard === shard.id;
            
            // Calculate fragment center for proper zoom origin
            let centerX, centerY;
            if (index === 0) { // Top-left
              centerX = padding + cardWidth * 0.125;
              centerY = padding + cardHeight * 0.25;
            } else if (index === 1) { // Top-center
              centerX = padding + cardWidth * 0.5;
              centerY = padding + cardHeight * 0.25;
            } else if (index === 2) { // Top-right
              centerX = padding + cardWidth * 0.875;
              centerY = padding + cardHeight * 0.25;
            } else if (index === 3) { // Bottom-left
              centerX = padding + cardWidth * 0.25;
              centerY = padding + cardHeight * 0.75;
            } else { // Bottom-right
              centerX = padding + cardWidth * 0.75;
              centerY = padding + cardHeight * 0.75;
            }
            
            const scale = isActive ? (isMobile ? 1.15 : 1.2) : 1;
            const imageX = padding - offsetX;
            const imageY = padding - offsetY;
            const imageWidth = cardWidth + offsetX * 2;
            const imageHeight = cardHeight + offsetY * 2;
            
            return (
              <g key={`img-group-${shard.id}`} clipPath={`url(#clip-${shard.id})`}>
                <motion.g 
                  transform={`translate(${centerX}, ${centerY})`}
                  animate={{
                    scale: scale,
                  }}
                  initial={{
                    scale: 1,
                  }}
                  transition={{
                    duration: 0.6,
                    ease: [0.25, 0.46, 0.45, 0.94],
                  }}
                >
                  <image
                    href={shard.image || "/images/ai_logo.png"}
                    x={imageX - centerX}
                    y={imageY - centerY}
                    width={imageWidth}
                    height={imageHeight}
                    preserveAspectRatio="xMidYMid slice"
                    opacity={isActive ? 0.7 : 0.3}
                    style={{
                      transition: 'opacity 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                    }}
                  />
                </motion.g>
              </g>
            );
          })}
          
          {shards.map((shard, index) => {
            const isHovered = hoveredShard === shard.id;
            const isTouched = touchedShard === shard.id;
            const isActive = isHovered || isTouched;
            return (
              <polygon
                key={shard.id}
                points={shard.points}
                fill={isActive ? "url(#shardHoverGradient)" : `url(#${shard.gradientId || 'shardGradient'})`}
                stroke={isActive ? "rgba(155, 244, 1, 0.7)" : "rgba(255, 255, 255, 0.2)"}
                strokeWidth={isActive ? (isMobile ? "2.5" : "3") : (isMobile ? "1.5" : "2")}
                style={{
                  transition: 'fill 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94), stroke 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94), stroke-width 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                  filter: isActive ? 'url(#brightGlow)' : 'url(#brightGlowSubtle)',
                  opacity: isActive ? 1 : 0.95,
                  transformOrigin: 'center',
                  animation: `fragmentFadeIn 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${index * 0.1}s forwards`,
                }}
              />
            );
          })}
          
          {/* Text labels for each fragment */}
          {shards.map((shard, index) => {
            const isHovered = hoveredShard === shard.id;
            const isTouched = touchedShard === shard.id;
            const isActive = isHovered || isTouched;
            const padding = isMobile 
              ? Math.min(containerSize.width * 0.03, containerSize.height * 0.03, 15)
              : Math.min(containerSize.width * 0.02, containerSize.height * 0.02, 40);
            const cardWidth = containerSize.width - (padding * 2);
            const cardHeight = containerSize.height - (padding * 2);
            
            // Calculate center of each fragment based on its position
            let textX, textY;
            if (index === 0) { // Top-left - Events
              textX = padding + cardWidth * 0.125;
              textY = padding + cardHeight * 0.25;
            } else if (index === 1) { // Top-center - Trading Journal
              textX = padding + cardWidth * 0.5;
              textY = padding + cardHeight * 0.25;
            } else if (index === 2) { // Top-right - Masterclass
              textX = padding + cardWidth * 0.875;
              textY = padding + cardHeight * 0.25;
            } else if (index === 3) { // Bottom-left - Marketing
              textX = padding + cardWidth * 0.25;
              textY = padding + cardHeight * 0.75;
            } else { // Bottom-right - Professional Traders
              textX = padding + cardWidth * 0.75;
              textY = padding + cardHeight * 0.75;
            }
            
            // Responsive font size - bigger and more readable
            const baseFontSize = isMobile
              ? Math.min(containerSize.width * 0.04, containerSize.height * 0.045, 18)
              : Math.min(containerSize.width * 0.028, containerSize.height * 0.035, 28);
            const fontSize = isActive ? baseFontSize * 1.2 : baseFontSize;
            
            return (
              <text
                key={`text-${shard.id}`}
                x={textX}
                y={textY}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={fontSize}
                fontWeight={isActive ? "700" : "600"}
                fill={isActive ? "rgba(155, 244, 1, 1)" : "rgba(255, 255, 255, 0.9)"}
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  transition: 'font-size 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94), fill 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94), text-shadow 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94), font-weight 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                  pointerEvents: 'none',
                  userSelect: 'none',
                  letterSpacing: isMobile ? '0.03em' : '0.05em',
                  textShadow: isActive 
                    ? '0 0 20px rgba(155, 244, 1, 0.5), 0 0 40px rgba(155, 244, 1, 0.3)' 
                    : '0 2px 10px rgba(0, 0, 0, 0.5)',
                }}
              >
                {shard.label}
              </text>
            );
          })}
        </svg>

        {/* Interactive Shard Overlays - for click detection */}
        <svg 
          className="absolute inset-0 w-full h-full"
          viewBox={`0 0 ${containerSize.width} ${containerSize.height}`}
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ pointerEvents: 'all', zIndex: 2 }}
        >
          {shards.map((shard) => {
            return (
              <polygon
                key={`${shard.id}-interactive`}
                points={shard.points}
                fill="transparent"
                style={{
                  cursor: 'pointer',
                  transition: 'all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                  touchAction: 'manipulation',
                }}
                onMouseEnter={() => !isMobile && setHoveredShard(shard.id)}
                onMouseLeave={() => !isMobile && setHoveredShard(null)}
                onTouchStart={() => {
                  setTouchedShard(shard.id);
                  setHoveredShard(shard.id);
                }}
                onTouchEnd={() => {
                  setTimeout(() => {
                    setTouchedShard(null);
                    setHoveredShard(null);
                  }, 100);
                }}
                onClick={() => handleShardClick(shard)}
              />
            );
          })}
        </svg>
      </motion.div>

      {/* Content Overlay - centered in front of the fractured card */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ zIndex: 3 }}>
        <motion.div 
          className="text-center max-w-4xl mx-auto px-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          {/* Logo */}
          <motion.div 
            className="mb-8 flex justify-center"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ 
              opacity: 1, 
              scale: 1,
              y: [0, -10, 0],
            }}
            transition={{ 
              opacity: { duration: 0.6, delay: 0.2, ease: "easeOut" },
              scale: { duration: 0.6, delay: 0.2, ease: "easeOut" },
              y: {
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 1,
              }
            }}
          >
            <img
              src="/images/ai_logo.png"
              alt="Alpha Intel"
              className="mb-4 px-4"
              style={{
                maxWidth: isMobile ? '320px' : '600px',
                width: '300px',
                height: 'auto',
                maxHeight: isMobile ? '100px' : '180px',
                objectFit: 'contain',
                imageRendering: 'crisp-edges',
                filter: 'drop-shadow(0 4px 20px rgba(155, 244, 1, 0.3))',
              }}
            />
          </motion.div>

          {/* Coming Soon Message */}
          <motion.h2
            className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-6 text-white px-4"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              fontWeight: 700,
              lineHeight: '1.2em',
              letterSpacing: isMobile ? '0em' : '-0.01em',
              textShadow: '0 2px 20px rgba(0, 0, 0, 0.5), 0 0 40px rgba(155, 244, 1, 0.2)',
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ 
              opacity: 1, 
              y: [0, -8, 0],
            }}
            transition={{ 
              opacity: { duration: 0.8, delay: 0.4, ease: "easeOut" },
              y: {
                duration: 3.5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 1.2,
              }
            }}
          >
            Coming Soon
          </motion.h2>
        </motion.div>
      </div>
    </div>
  );
}
