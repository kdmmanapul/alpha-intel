'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import type { Property } from '@/lib/types/property';
import { formatPrice } from '@/lib/types/property';

interface PropertyCardMobileProps {
  property: Property;
  index: number;
}

export default function PropertyCardMobile({ property, index }: PropertyCardMobileProps) {
  const primaryImage = property.images.find((img) => img.is_primary) || property.images[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.03, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      <Link
        href={`/real-estate/${property.id}`}
        className="flex gap-3 rounded-[10px] overflow-hidden p-3 group relative"
        style={{
          background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.2)',
        }}
      >
        <div
          className="shrink-0 w-[110px] h-[110px] rounded-[8px] overflow-hidden relative"
          style={{ backgroundColor: '#1a1c1a' }}
        >
          {primaryImage ? (
            <img
              src={primaryImage.url}
              alt={property.title}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#595959" strokeWidth="1.5">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            </div>
          )}

          {/* Property type badge */}
          <div
            className="absolute top-2 left-2 px-1.5 py-0.5 rounded-[4px]"
            style={{
              backgroundColor: 'rgba(0, 0, 0, 0.75)',
              backdropFilter: 'blur(8px)',
            }}
          >
            <span
              className="text-white text-[10px] capitalize"
              style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif', fontWeight: 500 }}
            >
              {property.property_type}
            </span>
          </div>

          {/* Featured badge */}
          {property.is_featured && (
            <div
              className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded-[4px] flex items-center gap-1"
              style={{
                background: 'linear-gradient(135deg, #A2FE00 0%, #008B01 100%)',
              }}
            >
              <svg width="8" height="8" viewBox="0 0 24 24" fill="#090B09">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              <span
                className="text-[#090B09] text-[8px] font-semibold"
                style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
              >
                Featured
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-col flex-1 min-w-0 py-0.5">
          <div className="flex items-center gap-2 mb-1">
            <span
              className="px-1.5 py-0.5 rounded-[3px] text-[10px]"
              style={{
                background: property.price_type === 'for_sale' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(168, 85, 247, 0.2)',
                color: property.price_type === 'for_sale' ? '#60A5FA' : '#A78BFA',
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              }}
            >
              For {property.price_type === 'for_sale' ? 'Sale' : 'Rent'}
            </span>
            <span
              className="text-[#A2FE00] text-[11px] font-semibold"
              style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
            >
              {formatPrice(property.price, property.price_type)}
            </span>
          </div>

          <h3
            className="text-[#F3F4F6] text-[15px] leading-[1.3] line-clamp-2 mb-1 group-hover:text-[#A2FE00] transition-colors duration-200"
            style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif', fontWeight: 500 }}
          >
            {property.title}
          </h3>

          <div className="flex items-center gap-1 text-[#9CA3AF] text-[11px] mb-auto">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span
              className="truncate"
              style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
            >
              {property.city}
            </span>
          </div>

          <div className="flex items-center gap-3 mt-2 text-[#9CA3AF] text-[11px]">
            <div className="flex items-center gap-1">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M2 4v16" />
                <path d="M22 4v16" />
                <path d="M2 12h20" />
                <path d="M2 8h20" />
              </svg>
              <span style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>{property.bedrooms}</span>
            </div>
            <div className="flex items-center gap-1">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 12h16a1 1 0 0 1 1 1v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-3a1 1 0 0 1 1-1z" />
                <path d="M6 12V5a2 2 0 0 1 2-2h3v3" />
              </svg>
              <span style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>{property.bathrooms}</span>
            </div>
            <div className="flex items-center gap-1">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" />
              </svg>
              <span style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>{property.floor_area} sqm</span>
            </div>
          </div>
        </div>

        <div
          className="absolute left-0 bottom-0 w-full h-[2px] scale-x-0 group-hover:scale-x-100 transition-transform duration-200"
          style={{
            background: 'linear-gradient(90deg, rgba(0, 139, 1, 0.8), rgba(162, 254, 0, 1), rgba(0, 139, 1, 0.8))',
            transformOrigin: 'center',
          }}
        />
      </Link>
    </motion.div>
  );
}
