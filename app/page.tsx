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

// ============================================
// MODAL CONTENT CONFIGURATION
// ============================================
// Define the title, description, and button text for each shard's modal
const modalContent = {
  'events': {
    title: 'Events',
    description: 'Stay updated with our latest trading events, webinars, and workshops. Join our community of traders and learn from industry experts.',
    buttonText: 'Learn More',
    buttonLink: '/demo',
  },
  'news': {
    title: 'News & Updates',
    description: 'Get the latest news and updates from the trading world. Stay informed about market trends, analysis, and breaking news.',
    buttonText: 'View News',
    buttonLink: '/demo',
  },
  'trading-futures': {
    title: 'Trading Futures',
    description: 'Master the art of futures trading with our comprehensive guides and expert insights. Learn advanced strategies and techniques.',
    buttonText: 'Explore Futures',
    buttonLink: '/demo',
  },
  'trading-journal': {
    title: 'Trading Journal',
    description: 'Track your trades, analyze your performance, and improve your trading strategy with our advanced journaling tools.',
    buttonText: 'Start Journaling',
    buttonLink: '/demo',
  },
  'professional-traders': {
    title: 'Professional Traders',
    description: 'Connect with professional traders and access exclusive resources. Join our elite community and take your trading to the next level.',
    buttonText: 'Join Community',
    buttonLink: '/demo',
  },
};

// ============================================
// IMAGE POSITION & SIZE CONFIGURATION
// ============================================
// Adjust the position and size of each image individually
// Position offsets: positive values move right/down, negative values move left/up
// Size multipliers: 1.0 = default size, >1.0 = larger, <1.0 = smaller
// Background position: 'center', 'top', 'bottom', 'left', 'right', or custom like '30% 40%'
// Background size: 'cover', 'contain', or custom like '150%' or '200% 150%'
const imageConfig = {
  'events': {
    // Desktop SVG image settings
    xOffset: 0,        // Horizontal position offset (pixels)
    yOffset: 0,        // Vertical position offset (pixels)
    widthMultiplier: 1.0,  // Size multiplier (1.0 = 100%, 1.5 = 150%, etc.)
    heightMultiplier: 1.0,
    // Mobile background image settings
    backgroundPosition: 'center',  // 'center', 'top', 'bottom', 'left', 'right', or 'x% y%'
    backgroundSize: 'cover',       // 'cover', 'contain', or custom like '150%'
  },
  'news': {
    xOffset: -100,
    yOffset: 0,
    widthMultiplier: 0.7,
    heightMultiplier: 0.7,
    backgroundPosition: 'center',
    backgroundSize: 'cover',
  },
  'trading-futures': {
    xOffset: 75,
    yOffset: 0,
    widthMultiplier: 0.6,
    heightMultiplier: 1.0,
    backgroundPosition: 'center',
    backgroundSize: 'cover',
  },
  'trading-journal': {
    xOffset: 0,
    yOffset: 0,
    widthMultiplier: 0.85,
    heightMultiplier: 0.85,
    backgroundPosition: 'center',
    backgroundSize: 'cover',
  },
  'professional-traders': {
    xOffset: 0,
    yOffset: 0,
    widthMultiplier: 1.0,
    heightMultiplier: 1.0,
    backgroundPosition: 'center',
    backgroundSize: 'cover',
  },
};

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
        label: '',
        image: '/images/comingsoon/events.jpg',
        gradientId: 'eventsGradient',
        points: `${startX},${startY} ${quarterX1},${startY} ${quarterX1},${quarterY} ${startX},${quarterY}`,
      },
      // Top-center fragment - Trading Journal
      {
        id: 'news',
        label: '',
        image: '/images/comingsoon/news.jpg',
        gradientId: 'tradingGradient',
        points: `${quarterX1},${startY} ${quarterX2},${startY} ${centerX},${quarterY} ${quarterX1},${quarterY}`,
      },
      // Top-right fragment - Masterclass
      {
        id: 'trading-futures',
        label: '',
        image: '/images/comingsoon/trading_futures.jpg',
        gradientId: 'masterclassGradient',
        points: `${quarterX2},${startY} ${endX},${startY} ${endX},${quarterY} ${centerX},${quarterY}`,
      },
      // Bottom-left fragment - Marketing
      {
        id: 'trading-journal',
        label: '',
        image: '/images/comingsoon/trading_journal.jpg',
        gradientId: 'marketingGradient',
        points: `${startX},${quarterY} ${centerX},${quarterY} ${centerX},${endY} ${startX},${endY}`,
      },
      // Bottom-right fragment - Professional Traders
      {
        id: 'professional-traders',
        label: '',
        image: '/images/contact_us_bg.png',
        gradientId: 'tradersGradient',
        points: `${centerX},${quarterY} ${endX},${quarterY} ${endX},${endY} ${centerX},${endY}`,
      },
    ];

    return shards;
  };

  const shards = generateShards();

  const handleShardClick = (shard: Shard) => {
    // Get modal content based on shard ID, fallback to events if not found
    const content = modalContent[shard.id as keyof typeof modalContent] || modalContent['events'];
    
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
            {content.title}
          </h2>
          <p
            className="text-[#9CA3AF] mb-6 leading-relaxed"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              fontSize: '15px',
              lineHeight: '1.6',
            }}
          >
            {content.description}
          </p>
          <Link
            href={content.buttonLink}
            className="inline-block px-6 py-3 rounded-[10px] transition-all hover:scale-105"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              fontWeight: 500,
              fontSize: '14px',
              background: 'linear-gradient(19deg, rgba(0, 139, 1, 1) 0%, rgba(155, 244, 1, 1) 100%)',
              color: '#090B09',
            }}
          >
            {content.buttonText}
          </Link>
        </div>
      ),
      maxWidth: '500px',
    });
  };

  // Mobile view - Card-based layout with enhanced effects
  if (isMobile) {
    return (
      <div
        className="min-h-screen w-full relative overflow-y-auto"
        style={{ backgroundColor: '#141614' }}
      >
        {/* Mobile ambient background */}
        <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
          <div
            className="absolute"
            style={{
              top: '-10%',
              right: '-20%',
              width: '300px',
              height: '300px',
              background: 'radial-gradient(circle, rgba(162, 254, 0, 0.1) 0%, transparent 70%)',
              filter: 'blur(60px)',
            }}
          />
          <div
            className="absolute"
            style={{
              bottom: '10%',
              left: '-10%',
              width: '250px',
              height: '250px',
              background: 'radial-gradient(circle, rgba(0, 139, 1, 0.12) 0%, transparent 70%)',
              filter: 'blur(70px)',
            }}
          />
        </div>

        {/* Mobile Header */}
        <div className="sticky top-0 z-20 pt-8 pb-4 px-4 text-center" style={{ backgroundColor: 'rgba(20, 22, 20, 0.95)', backdropFilter: 'blur(20px)' }}>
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
                filter: 'drop-shadow(0 2px 20px rgba(155, 244, 1, 0.4))',
              }}
            />
          </motion.div>
          <motion.h2
            className="text-2xl font-bold text-white mb-2"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              fontWeight: 700,
              textShadow: '0 2px 20px rgba(0, 0, 0, 0.5), 0 0 40px rgba(155, 244, 1, 0.25)',
            }}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          >
            Coming Soon
          </motion.h2>
        </div>

        {/* Mobile Cards Container */}
        <div className="px-4 pb-8 space-y-4 relative z-10">
          {shards.map((shard, index) => {
            const isActive = hoveredShard === shard.id || touchedShard === shard.id;
            const gradientMap: { [key: string]: string } = {
              'eventsGradient': 'rgba(155, 244, 1, 0.18)',
              'tradingGradient': 'rgba(0, 139, 1, 0.18)',
              'masterclassGradient': 'rgba(155, 244, 1, 0.22)',
              'marketingGradient': 'rgba(0, 139, 1, 0.22)',
              'tradersGradient': 'rgba(155, 244, 1, 0.18)',
            };

            return (
              <motion.div
                key={shard.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                whileTap={{ scale: 0.97 }}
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
                  background: `linear-gradient(145deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 100%)`,
                  border: isActive
                    ? '1.5px solid rgba(155, 244, 1, 0.7)'
                    : '1px solid rgba(255, 255, 255, 0.12)',
                  boxShadow: isActive
                    ? '0 12px 40px rgba(155, 244, 1, 0.25), 0 0 60px rgba(155, 244, 1, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
                    : '0 4px 20px rgba(0, 0, 0, 0.4), 0 8px 32px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
                  backdropFilter: 'blur(20px)',
                }}
              >
                {/* Background Image */}
                <motion.div
                  className="absolute inset-0"
                  animate={{
                    scale: isActive ? 1.12 : 1,
                  }}
                  transition={{
                    duration: 0.5,
                    ease: [0.25, 0.46, 0.45, 0.94],
                  }}
                  style={{
                    backgroundImage: `url(${shard.image || "/images/ai_logo.png"})`,
                    backgroundSize: (imageConfig[shard.id as keyof typeof imageConfig] || imageConfig['events']).backgroundSize,
                    backgroundPosition: (imageConfig[shard.id as keyof typeof imageConfig] || imageConfig['events']).backgroundPosition,
                    opacity: 1.0,
                  }}
                />

                {/* Enhanced gradient overlay with glassmorphism */}
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(145deg, ${gradientMap[shard.gradientId || 'eventsGradient']} 0%, rgba(0, 0, 0, 0.5) 100%)`,
                    opacity: isActive ? 0.25 : 0.45,
                    transition: 'opacity 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                  }}
                />

                {/* Radial glow on active */}
                {isActive && (
                  <motion.div
                    className="absolute inset-0"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                    style={{
                      background: 'radial-gradient(circle at center, rgba(162, 254, 0, 0.2) 0%, transparent 70%)',
                    }}
                  />
                )}

                {/* Content */}
                <div className="relative z-10 h-full flex items-center justify-center p-6">
                  <motion.h3
                    className="text-2xl font-bold text-white text-center"
                    style={{
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontWeight: 700,
                      textShadow: isActive
                        ? '0 2px 20px rgba(0, 0, 0, 0.9), 0 0 40px rgba(155, 244, 1, 0.5)'
                        : '0 2px 20px rgba(0, 0, 0, 0.8), 0 0 30px rgba(155, 244, 1, 0.3)',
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

                {/* Bottom accent line */}
                <motion.div
                  className="absolute bottom-0 left-0 right-0 h-[2px]"
                  style={{
                    background: 'linear-gradient(90deg, rgba(0, 139, 1, 0.8), rgba(162, 254, 0, 1), rgba(0, 139, 1, 0.8))',
                    transformOrigin: 'center',
                  }}
                  animate={{
                    scaleX: isActive ? 1 : 0,
                    opacity: isActive ? 1 : 0,
                  }}
                  transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
                />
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
      {/* Ambient background effects */}
      <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        {/* Noise texture overlay */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
            opacity: 0.02,
            mixBlendMode: 'overlay',
          }}
        />

        {/* Ambient gradient orbs */}
        <motion.div
          className="absolute"
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.5, 0.7, 0.5],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{
            top: '5%',
            right: '10%',
            width: '500px',
            height: '500px',
            background: 'radial-gradient(circle, rgba(162, 254, 0, 0.12) 0%, rgba(155, 244, 1, 0.05) 40%, transparent 70%)',
            filter: 'blur(80px)',
          }}
        />
        <motion.div
          className="absolute"
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.4, 0.6, 0.4],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2,
          }}
          style={{
            bottom: '10%',
            left: '5%',
            width: '450px',
            height: '450px',
            background: 'radial-gradient(circle, rgba(0, 139, 1, 0.15) 0%, rgba(0, 139, 1, 0.05) 40%, transparent 70%)',
            filter: 'blur(100px)',
          }}
        />
        <motion.div
          className="absolute"
          animate={{
            scale: [1, 1.08, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 4,
          }}
          style={{
            top: '40%',
            left: '30%',
            width: '350px',
            height: '350px',
            background: 'radial-gradient(circle, rgba(155, 244, 1, 0.08) 0%, transparent 70%)',
            filter: 'blur(90px)',
          }}
        />
      </div>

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
            {/* Base gradient definitions - Enhanced with more color depth */}
            <linearGradient id="shardGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(255, 255, 255, 0.04)" />
              <stop offset="30%" stopColor="rgba(255, 255, 255, 0.06)" />
              <stop offset="70%" stopColor="rgba(255, 255, 255, 0.04)" />
              <stop offset="100%" stopColor="rgba(255, 255, 255, 0.03)" />
            </linearGradient>

            {/* Enhanced unique gradients for each fragment with more color depth */}
            <linearGradient id="eventsGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(155, 244, 1, 0.12)" />
              <stop offset="25%" stopColor="rgba(162, 254, 0, 0.08)" />
              <stop offset="50%" stopColor="rgba(0, 139, 1, 0.12)" />
              <stop offset="75%" stopColor="rgba(155, 244, 1, 0.06)" />
              <stop offset="100%" stopColor="rgba(0, 139, 1, 0.08)" />
            </linearGradient>
            <linearGradient id="tradingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(0, 139, 1, 0.12)" />
              <stop offset="25%" stopColor="rgba(39, 103, 0, 0.08)" />
              <stop offset="50%" stopColor="rgba(155, 244, 1, 0.14)" />
              <stop offset="75%" stopColor="rgba(0, 139, 1, 0.06)" />
              <stop offset="100%" stopColor="rgba(162, 254, 0, 0.08)" />
            </linearGradient>
            <linearGradient id="masterclassGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(155, 244, 1, 0.14)" />
              <stop offset="25%" stopColor="rgba(162, 254, 0, 0.1)" />
              <stop offset="50%" stopColor="rgba(0, 139, 1, 0.1)" />
              <stop offset="75%" stopColor="rgba(155, 244, 1, 0.08)" />
              <stop offset="100%" stopColor="rgba(0, 139, 1, 0.1)" />
            </linearGradient>
            <linearGradient id="marketingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(0, 139, 1, 0.14)" />
              <stop offset="25%" stopColor="rgba(155, 244, 1, 0.1)" />
              <stop offset="50%" stopColor="rgba(162, 254, 0, 0.08)" />
              <stop offset="75%" stopColor="rgba(0, 139, 1, 0.1)" />
              <stop offset="100%" stopColor="rgba(155, 244, 1, 0.12)" />
            </linearGradient>
            <linearGradient id="tradersGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(155, 244, 1, 0.12)" />
              <stop offset="25%" stopColor="rgba(0, 139, 1, 0.1)" />
              <stop offset="50%" stopColor="rgba(162, 254, 0, 0.12)" />
              <stop offset="75%" stopColor="rgba(0, 139, 1, 0.08)" />
              <stop offset="100%" stopColor="rgba(155, 244, 1, 0.14)" />
            </linearGradient>

            {/* Enhanced hover gradients with more intensity */}
            <linearGradient id="shardHoverGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(155, 244, 1, 0.5)" />
              <stop offset="25%" stopColor="rgba(162, 254, 0, 0.4)" />
              <stop offset="50%" stopColor="rgba(0, 139, 1, 0.45)" />
              <stop offset="75%" stopColor="rgba(155, 244, 1, 0.35)" />
              <stop offset="100%" stopColor="rgba(162, 254, 0, 0.4)" />
            </linearGradient>

            {/* Enhanced glow filters */}
            <filter id="brightGlow">
              <feGaussianBlur stdDeviation="8" result="coloredBlur"/>
              <feColorMatrix in="coloredBlur" type="matrix" values="1 0 0 0 0  0 1 0 0 0.2  0 0 1 0 0  0 0 0 1 0"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
            <filter id="brightGlowSubtle">
              <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
            <filter id="glowIntense">
              <feGaussianBlur stdDeviation="12" result="coloredBlur"/>
              <feColorMatrix in="coloredBlur" type="matrix" values="0.6 0.4 0 0 0  0.6 1 0 0 0  0 0 0.1 0 0  0 0 0 1.2 0"/>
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
          
          {/* Background image clipped to each fragment - each image fits its shard */}
          {shards.map((shard, index) => {
            // Parse polygon points to calculate bounding box
            const points = shard.points.split(' ').map(p => {
              const [x, y] = p.split(',').map(Number);
              return { x, y };
            });
            
            // Calculate bounding box
            const minX = Math.min(...points.map(p => p.x));
            const maxX = Math.max(...points.map(p => p.x));
            const minY = Math.min(...points.map(p => p.y));
            const maxY = Math.max(...points.map(p => p.y));
            
            // Calculate center and dimensions
            const centerX = (minX + maxX) / 2;
            const centerY = (minY + maxY) / 2;
            const baseWidth = maxX - minX;
            const baseHeight = maxY - minY;
            
            // Apply individual image configuration
            const config = imageConfig[shard.id as keyof typeof imageConfig] || imageConfig['events'];
            const width = baseWidth * config.widthMultiplier;
            const height = baseHeight * config.heightMultiplier;
            const x = minX + (baseWidth - width) / 2 + config.xOffset;
            const y = minY + (baseHeight - height) / 2 + config.yOffset;
            
            return (
              <g key={`img-group-${shard.id}`} clipPath={`url(#clip-${shard.id})`}>
                <image
                  href={shard.image || "/images/ai_logo.png"}
                  x={x}
                  y={y}
                  width={width}
                  height={height}
                  preserveAspectRatio="xMidYMid slice"
                  opacity={1.0}
                />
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
                stroke={isActive ? "rgba(162, 254, 0, 0.8)" : "rgba(255, 255, 255, 0.15)"}
                strokeWidth={isActive ? (isMobile ? "2.5" : "3.5") : (isMobile ? "1" : "1.5")}
                style={{
                  transition: 'all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                  filter: isActive ? 'url(#glowIntense)' : 'url(#brightGlowSubtle)',
                  opacity: isActive ? 0.5 : 0.12,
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
