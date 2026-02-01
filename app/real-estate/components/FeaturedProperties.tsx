'use client';

import { useRef } from 'react';
import { motion } from 'framer-motion';
import type { Property } from '@/lib/types/property';
import PropertyCard from './PropertyCard';

interface FeaturedPropertiesProps {
  properties: Property[];
}

export default function FeaturedProperties({ properties }: FeaturedPropertiesProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (properties.length === 0) {
    return null;
  }

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -400 : 400;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <section className="mb-8 lg:mb-12">
      <div className="flex items-center justify-between mb-4 lg:mb-6">
        <div className="flex items-center gap-2">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#A2FE00">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
          <h2
            className="text-white text-xl lg:text-2xl"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              fontWeight: 600,
            }}
          >
            Featured Properties
          </h2>
        </div>
        <div className="hidden lg:flex items-center gap-2">
          <motion.button
            onClick={() => scroll('left')}
            className="w-10 h-10 rounded-full flex items-center justify-center"
            whileHover={{ scale: 1.05, backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
            whileTap={{ scale: 0.95 }}
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F3F4F6" strokeWidth="2">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </motion.button>
          <motion.button
            onClick={() => scroll('right')}
            className="w-10 h-10 rounded-full flex items-center justify-center"
            whileHover={{ scale: 1.05, backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
            whileTap={{ scale: 0.95 }}
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F3F4F6" strokeWidth="2">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </motion.button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 lg:gap-6 overflow-x-auto pb-4 scrollbar-hide -mx-5 px-5 lg:mx-0 lg:px-0"
        style={{ scrollSnapType: 'x mandatory' }}
      >
        {properties.map((property, index) => (
          <div key={property.id} style={{ scrollSnapAlign: 'start' }}>
            <PropertyCard property={property} index={index} variant="featured" />
          </div>
        ))}
      </div>
    </section>
  );
}
