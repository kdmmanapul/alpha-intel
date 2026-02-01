'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface AmenitiesListProps {
  amenities: string[];
}

const amenityIcons: Record<string, React.ReactNode> = {
  'Swimming Pool': (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M2 12h20M2 12c1.5 1.5 3 2 5 2s3.5-.5 5-2 3-2 5-2 3.5.5 5 2" />
    </svg>
  ),
  Gym: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6.5 6.5h11" />
      <path d="M6.5 17.5h11" />
      <path d="M4 6.5h2.5v11H4z" />
      <path d="M17.5 6.5H20v11h-2.5z" />
    </svg>
  ),
  Garden: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 19V5" />
      <path d="M5 12a7 7 0 0 1 7-7 7 7 0 0 1 7 7" />
    </svg>
  ),
  Security: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  ),
  Parking: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M9 17V7h4a3 3 0 0 1 0 6H9" />
    </svg>
  ),
  Balcony: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="12" width="20" height="2" />
      <path d="M4 12V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6" />
      <path d="M6 14v6M10 14v6M14 14v6M18 14v6" />
    </svg>
  ),
  Elevator: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="4" y="2" width="16" height="20" rx="2" />
      <path d="M9 6l3-3 3 3M9 18l3 3 3-3" />
    </svg>
  ),
  'Air Conditioning': (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M8 16a4 4 0 1 0 8 0V4H8v12z" />
      <path d="M12 12h.01" />
    </svg>
  ),
  Furnished: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3" />
      <path d="M2 11v5a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v2H6v-2a2 2 0 0 0-4 0z" />
      <path d="M4 18v2M20 18v2" />
    </svg>
  ),
  'Pet Friendly': (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="4" r="2" />
      <circle cx="18" cy="8" r="2" />
      <circle cx="20" cy="16" r="2" />
      <path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z" />
    </svg>
  ),
  Storage: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="M2 10h20" />
      <path d="M10 4v6" />
    </svg>
  ),
  Laundry: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="12" cy="13" r="5" />
      <circle cx="12" cy="13" r="2" />
    </svg>
  ),
};

const defaultIcon = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 2L2 7l10 5 10-5-10-5z" />
    <path d="M2 17l10 5 10-5" />
    <path d="M2 12l10 5 10-5" />
  </svg>
);

export default function AmenitiesList({ amenities }: AmenitiesListProps) {
  const [expanded, setExpanded] = useState(false);
  const COLLAPSE_THRESHOLD = 8;
  const shouldCollapse = amenities.length > COLLAPSE_THRESHOLD;
  const visibleAmenities = expanded || !shouldCollapse ? amenities : amenities.slice(0, COLLAPSE_THRESHOLD);

  if (amenities.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <h3
        className="text-white text-lg"
        style={{
          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
          fontWeight: 600,
        }}
      >
        Amenities
      </h3>

      <div className="grid grid-cols-2 gap-3">
        <AnimatePresence mode="wait">
          {visibleAmenities.map((amenity, index) => (
            <motion.div
              key={amenity}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ delay: index * 0.03 }}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg"
              style={{
                background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.02) 100%)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
              }}
            >
              <span className="text-[#A2FE00]">{amenityIcons[amenity] || defaultIcon}</span>
              <span
                className="text-[#D1D5DB] text-sm"
                style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
              >
                {amenity}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {shouldCollapse && (
        <motion.button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 text-[#A2FE00] text-sm hover:underline"
          whileHover={{ x: 2 }}
          style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
        >
          {expanded ? 'Show less' : `Show ${amenities.length - COLLAPSE_THRESHOLD} more`}
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            style={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </motion.button>
      )}
    </div>
  );
}
