'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import type { Property } from '@/lib/types/property';
import { formatPrice } from '@/lib/types/property';

interface PropertyCardProps {
  property: Property;
  index: number;
  variant?: 'grid' | 'featured';
}

export default function PropertyCard({ property, index, variant = 'grid' }: PropertyCardProps) {
  const primaryImage = property.images.find((img) => img.is_primary) || property.images[0];

  const featureItems = [
    { icon: 'bed', value: property.bedrooms, label: 'bed' },
    { icon: 'bath', value: property.bathrooms, label: 'bath' },
    { icon: 'area', value: `${property.floor_area}`, label: 'sqm' },
  ];

  if (variant === 'featured') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: index * 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="flex-shrink-0 w-[320px] lg:w-[380px]"
      >
        <Link
          href={`/real-estate/${property.id}`}
          className="block rounded-[12px] overflow-hidden group relative"
          style={{
            background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.04) 100%)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(162, 254, 0, 0.2)',
            boxShadow: '0px 4px 24px rgba(0, 0, 0, 0.4), 0px 0px 20px rgba(162, 254, 0, 0.08)',
            transition: 'all 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-6px) scale(1.02)';
            e.currentTarget.style.boxShadow = '0px 16px 48px rgba(0, 0, 0, 0.5), 0px 0px 40px rgba(162, 254, 0, 0.15)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0) scale(1)';
            e.currentTarget.style.boxShadow = '0px 4px 24px rgba(0, 0, 0, 0.4), 0px 0px 20px rgba(162, 254, 0, 0.08)';
          }}
        >
          <div className="relative w-full h-[220px] overflow-hidden" style={{ backgroundColor: '#1a1c1a' }}>
            {primaryImage ? (
              <img
                src={primaryImage.url}
                alt={property.title}
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#595959" strokeWidth="1.5">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
              </div>
            )}

            {/* Featured ribbon */}
            <div
              className="absolute top-4 -left-8 px-10 py-1 rotate-[-45deg]"
              style={{
                background: 'linear-gradient(135deg, #A2FE00 0%, #008B01 100%)',
                boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.3)',
              }}
            >
              <span
                className="text-[#090B09] text-xs font-semibold flex items-center gap-1"
                style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
                Featured
              </span>
            </div>

            {/* Price badge */}
            <div
              className="absolute top-3 right-3 px-3 py-1.5 rounded-[8px]"
              style={{
                background: 'rgba(0, 0, 0, 0.8)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(162, 254, 0, 0.3)',
              }}
            >
              <span
                className="text-[#A2FE00] text-sm font-semibold"
                style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
              >
                {formatPrice(property.price, property.price_type)}
              </span>
            </div>

            <div
              className="absolute bottom-0 left-0 right-0 h-20 pointer-events-none"
              style={{ background: 'linear-gradient(to top, rgba(20, 22, 20, 0.9) 0%, transparent 100%)' }}
            />
          </div>

          <div className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <span
                className="px-2 py-0.5 rounded-[4px] text-xs capitalize"
                style={{
                  background: 'linear-gradient(135deg, rgba(0, 139, 1, 0.2) 0%, rgba(162, 254, 0, 0.1) 100%)',
                  border: '1px solid rgba(162, 254, 0, 0.3)',
                  color: '#A2FE00',
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                }}
              >
                {property.property_type}
              </span>
              <span
                className="px-2 py-0.5 rounded-[4px] text-xs"
                style={{
                  background: property.price_type === 'for_sale' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(168, 85, 247, 0.2)',
                  border: `1px solid ${property.price_type === 'for_sale' ? 'rgba(59, 130, 246, 0.4)' : 'rgba(168, 85, 247, 0.4)'}`,
                  color: property.price_type === 'for_sale' ? '#60A5FA' : '#A78BFA',
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                }}
              >
                For {property.price_type === 'for_sale' ? 'Sale' : 'Rent'}
              </span>
            </div>

            <h3
              className="text-[#F3F4F6] text-lg font-medium line-clamp-2 mb-2 group-hover:text-[#A2FE00] transition-colors duration-300"
              style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif', lineHeight: '1.3' }}
            >
              {property.title}
            </h3>

            <div className="flex items-center gap-1 text-[#9CA3AF] text-sm mb-3">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
                {property.city}
              </span>
            </div>

            <div className="flex items-center gap-4 text-[#9CA3AF] text-sm">
              {featureItems.map((item) => (
                <div key={item.icon} className="flex items-center gap-1">
                  {item.icon === 'bed' && (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M2 4v16" />
                      <path d="M22 4v16" />
                      <path d="M2 12h20" />
                      <path d="M2 8h20" />
                    </svg>
                  )}
                  {item.icon === 'bath' && (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M4 12h16a1 1 0 0 1 1 1v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-3a1 1 0 0 1 1-1z" />
                      <path d="M6 12V5a2 2 0 0 1 2-2h3v3" />
                    </svg>
                  )}
                  {item.icon === 'area' && (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="3" width="18" height="18" rx="2" />
                    </svg>
                  )}
                  <span style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
                    {item.value} {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div
            className="absolute bottom-0 left-0 right-0 h-[2px] transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out"
            style={{
              background: 'linear-gradient(90deg, rgba(0, 139, 1, 0.8), rgba(162, 254, 0, 1), rgba(0, 139, 1, 0.8))',
              transformOrigin: 'center',
            }}
          />
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      <Link
        href={`/real-estate/${property.id}`}
        className="block rounded-[12px] overflow-hidden group relative"
        style={{
          background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.3), inset 0px 1px 0px rgba(255, 255, 255, 0.05)',
          transition: 'all 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-6px) scale(1.01)';
          e.currentTarget.style.boxShadow = '0px 12px 40px rgba(0, 0, 0, 0.4), 0px 0px 30px rgba(162, 254, 0, 0.1), inset 0px 1px 0px rgba(255, 255, 255, 0.1)';
          e.currentTarget.style.borderColor = 'rgba(162, 254, 0, 0.2)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0) scale(1)';
          e.currentTarget.style.boxShadow = '0px 4px 20px rgba(0, 0, 0, 0.3), inset 0px 1px 0px rgba(255, 255, 255, 0.05)';
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
        }}
      >
        <div
          className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ background: 'radial-gradient(circle at center 30%, rgba(162, 254, 0, 0.08) 0%, transparent 60%)' }}
        />

        <div className="relative w-full h-[200px] overflow-hidden" style={{ backgroundColor: '#1a1c1a' }}>
          {primaryImage ? (
            <img
              src={primaryImage.url}
              alt={property.title}
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#595959" strokeWidth="1.5">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            </div>
          )}

          {/* Featured ribbon */}
          {property.is_featured && (
            <div
              className="absolute top-3 -left-7 px-8 py-0.5 rotate-[-45deg]"
              style={{
                background: 'linear-gradient(135deg, #A2FE00 0%, #008B01 100%)',
                boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.3)',
              }}
            >
              <span
                className="text-[#090B09] text-[10px] font-semibold"
                style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
              >
                Featured
              </span>
            </div>
          )}

          {/* Price badge */}
          <div
            className="absolute top-3 right-3 px-2.5 py-1 rounded-[6px]"
            style={{
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(162, 254, 0, 0.2)',
            }}
          >
            <span
              className="text-[#A2FE00] text-sm font-semibold"
              style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
            >
              {formatPrice(property.price, property.price_type)}
            </span>
          </div>

          {/* Property type badge */}
          <div
            className="absolute top-3 left-3 px-2 py-0.5 rounded-[4px]"
            style={{
              backgroundColor: 'rgba(0, 0, 0, 0.75)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
            }}
          >
            <span
              className="text-white text-xs capitalize"
              style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif', fontWeight: 500 }}
            >
              {property.property_type}
            </span>
          </div>

          <div
            className="absolute bottom-0 left-0 right-0 h-16 pointer-events-none"
            style={{ background: 'linear-gradient(to top, rgba(20, 22, 20, 0.8) 0%, transparent 100%)' }}
          />
        </div>

        <div className="p-5 relative">
          <div className="flex items-center gap-2 mb-2">
            <span
              className="px-2 py-0.5 rounded-[4px] text-xs"
              style={{
                background: property.price_type === 'for_sale' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(168, 85, 247, 0.2)',
                border: `1px solid ${property.price_type === 'for_sale' ? 'rgba(59, 130, 246, 0.4)' : 'rgba(168, 85, 247, 0.4)'}`,
                color: property.price_type === 'for_sale' ? '#60A5FA' : '#A78BFA',
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              }}
            >
              For {property.price_type === 'for_sale' ? 'Sale' : 'Rent'}
            </span>
          </div>

          <h3
            className="text-[#F3F4F6] mb-2 line-clamp-2 text-lg group-hover:text-[#A2FE00] transition-colors duration-300"
            style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif', fontWeight: 500, lineHeight: '1.28em' }}
          >
            {property.title}
          </h3>

          <div className="flex items-center gap-1 text-[#9CA3AF] text-sm mb-3">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
              {property.city}
            </span>
          </div>

          <div className="flex items-center gap-4 text-[#9CA3AF] text-sm border-t border-[#212922] pt-3 mt-3">
            {featureItems.map((item) => (
              <div key={item.icon} className="flex items-center gap-1">
                {item.icon === 'bed' && (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M2 4v16" />
                    <path d="M22 4v16" />
                    <path d="M2 12h20" />
                    <path d="M2 8h20" />
                  </svg>
                )}
                {item.icon === 'bath' && (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 12h16a1 1 0 0 1 1 1v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-3a1 1 0 0 1 1-1z" />
                    <path d="M6 12V5a2 2 0 0 1 2-2h3v3" />
                  </svg>
                )}
                {item.icon === 'area' && (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                  </svg>
                )}
                <span style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div
          className="absolute bottom-0 left-0 right-0 h-[2px] transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out"
          style={{
            background: 'linear-gradient(90deg, rgba(0, 139, 1, 0.8), rgba(162, 254, 0, 1), rgba(0, 139, 1, 0.8))',
            transformOrigin: 'center',
          }}
        />
      </Link>
    </motion.div>
  );
}
