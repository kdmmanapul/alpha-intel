'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import type { Property } from '@/lib/types/property';
import { formatPrice } from '@/lib/types/property';

interface RelatedPropertiesProps {
  properties: Property[];
}

export default function RelatedProperties({ properties }: RelatedPropertiesProps) {
  if (properties.length === 0) {
    return null;
  }

  return (
    <div
      className="rounded-[12px] p-5"
      style={{
        background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
      }}
    >
      <h3
        className="text-white text-lg mb-4"
        style={{
          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
          fontWeight: 600,
        }}
      >
        Similar Properties
      </h3>

      <div className="space-y-3">
        {properties.map((property, index) => {
          const primaryImage = property.images.find((img) => img.is_primary) || property.images[0];
          return (
            <motion.div
              key={property.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Link
                href={`/real-estate/${property.id}`}
                className="flex gap-3 group"
              >
                <div
                  className="flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden"
                  style={{ backgroundColor: '#1a1c1a' }}
                >
                  {primaryImage ? (
                    <img
                      src={primaryImage.url}
                      alt={property.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#595959" strokeWidth="1.5">
                        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                        <polyline points="9 22 9 12 15 12 15 22" />
                      </svg>
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <h4
                    className="text-[#F3F4F6] text-sm line-clamp-2 mb-1 group-hover:text-[#A2FE00] transition-colors"
                    style={{
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontWeight: 500,
                    }}
                  >
                    {property.title}
                  </h4>
                  <p
                    className="text-[#9CA3AF] text-xs mb-1 truncate"
                    style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                  >
                    {property.city}
                  </p>
                  <p
                    className="text-[#A2FE00] text-sm font-semibold"
                    style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                  >
                    {formatPrice(property.price, property.price_type)}
                  </p>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      <Link
        href="/real-estate"
        className="flex items-center justify-center gap-1 mt-4 pt-4 border-t border-[#212922] text-[#A2FE00] text-sm hover:underline"
        style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
      >
        View all properties
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 18l6-6-6-6" />
        </svg>
      </Link>
    </div>
  );
}
