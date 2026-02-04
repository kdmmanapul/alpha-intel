'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import type { Property } from '@/lib/types/property';
import { formatPrice } from '@/lib/types/property';
import { useAuthContext } from '@/app/components/auth/AuthProvider';
import ImageGallery from '../components/ImageGallery';
import AgentCard from '../components/AgentCard';
import AmenitiesList from '../components/AmenitiesList';
import VirtualTour from '../components/VirtualTour';
import RelatedProperties from '../components/RelatedProperties';

export default function PropertyDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { isAdmin } = useAuthContext();
  const [property, setProperty] = useState<Property | null>(null);
  const [relatedProperties, setRelatedProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Real estate is currently hidden - redirect to home
  useEffect(() => {
    router.replace('/');
  }, [router]);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const response = await fetch(`/api/properties/${params.id}`);
        if (!response.ok) {
          if (response.status === 404) {
            setError('Property not found');
          } else {
            setError('Failed to load property');
          }
          return;
        }
        const data = await response.json();
        setProperty(data);

        // Fetch related properties (same city)
        const relatedResponse = await fetch(
          `/api/properties?status=published&city=${encodeURIComponent(data.city)}&exclude=${data.id}&limit=3`
        );
        if (relatedResponse.ok) {
          const relatedData = await relatedResponse.json();
          setRelatedProperties(relatedData);
        }
      } catch (err) {
        setError('Failed to load property');
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [params.id]);

  if (loading) {
    return (
      <div className="min-h-screen lg:p-[30px]" style={{ backgroundColor: '#141614' }}>
        <div className="container mx-auto">
          <div className="px-5 lg:px-0">
            <div className="w-32 h-6 bg-[#2a2c2a] rounded animate-pulse mb-6" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="aspect-video bg-[#2a2c2a] rounded-[12px] animate-pulse" />
                <div className="w-full h-8 bg-[#2a2c2a] rounded animate-pulse" />
                <div className="w-2/3 h-6 bg-[#2a2c2a] rounded animate-pulse" />
              </div>
              <div className="space-y-6">
                <div className="h-64 bg-[#2a2c2a] rounded-[12px] animate-pulse" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="min-h-screen lg:p-[30px] flex items-center justify-center" style={{ backgroundColor: '#141614' }}>
        <div className="text-center">
          <svg
            className="mx-auto mb-4"
            width="64"
            height="64"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#595959"
            strokeWidth="1.5"
          >
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          <p className="text-[#9CA3AF] text-lg mb-4" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
            {error || 'Property not found'}
          </p>
          <Link
            href="/real-estate"
            className="text-[#A2FE00] hover:underline"
            style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
          >
            Back to listings
          </Link>
        </div>
      </div>
    );
  }

  const featureCards = [
    { icon: 'bed', value: property.bedrooms, label: 'Bedrooms' },
    { icon: 'bath', value: property.bathrooms, label: 'Bathrooms' },
    { icon: 'area', value: `${property.floor_area} sqm`, label: 'Floor Area' },
    ...(property.lot_area > 0 ? [{ icon: 'lot', value: `${property.lot_area} sqm`, label: 'Lot Area' }] : []),
  ];

  return (
    <div className="min-h-screen lg:p-[30px]" style={{ backgroundColor: '#141614' }}>
      <div className="container mx-auto">
        {/* Breadcrumb */}
        <div className="px-5 lg:px-0 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm">
            <Link
              href="/real-estate"
              className="text-[#9CA3AF] hover:text-[#A2FE00] transition-colors"
              style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
            >
              Real Estate
            </Link>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#595959" strokeWidth="2">
              <path d="M9 18l6-6-6-6" />
            </svg>
            <span
              className="text-[#D1D5DB] truncate max-w-[200px] lg:max-w-none"
              style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
            >
              {property.title}
            </span>
          </div>
          {isAdmin && (
            <Link
              href={`/admin/real-estate/${property.id}/edit`}
              className="px-3 py-1.5 rounded-lg text-sm text-[#A2FE00] hover:bg-white/5 transition-colors flex items-center gap-1"
              style={{
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                border: '1px solid rgba(162, 254, 0, 0.3)',
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
              </svg>
              Edit
            </Link>
          )}
        </div>

        <div className="px-5 lg:px-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Image Gallery */}
              <ImageGallery
                images={property.images}
                primaryIndex={0}
                title={property.title}
              />

              {/* Property Header */}
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span
                    className="px-3 py-1 rounded-[6px] text-sm capitalize"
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
                    className="px-3 py-1 rounded-[6px] text-sm"
                    style={{
                      background: property.price_type === 'for_sale' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(168, 85, 247, 0.2)',
                      border: `1px solid ${property.price_type === 'for_sale' ? 'rgba(59, 130, 246, 0.4)' : 'rgba(168, 85, 247, 0.4)'}`,
                      color: property.price_type === 'for_sale' ? '#60A5FA' : '#A78BFA',
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    }}
                  >
                    For {property.price_type === 'for_sale' ? 'Sale' : 'Rent'}
                  </span>
                  {property.is_featured && (
                    <span
                      className="px-3 py-1 rounded-[6px] text-sm flex items-center gap-1"
                      style={{
                        background: 'linear-gradient(135deg, #A2FE00 0%, #008B01 100%)',
                        color: '#090B09',
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        fontWeight: 500,
                      }}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                      </svg>
                      Featured
                    </span>
                  )}
                </div>

                <h1
                  className="text-white text-2xl lg:text-3xl mb-3"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: 700,
                    lineHeight: '1.2',
                  }}
                >
                  {property.title}
                </h1>

                <div className="flex items-center gap-2 text-[#9CA3AF] mb-4">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <span style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
                    {property.address},  {property.city}
                  </span>
                </div>

                <p
                  className="text-3xl lg:text-4xl"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: 700,
                    color: '#A2FE00',
                  }}
                >
                  {formatPrice(property.price, property.price_type)}
                </p>
              </div>

              {/* Key Features Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {featureCards.map((feature) => (
                  <motion.div
                    key={feature.icon}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-[12px] text-center"
                    style={{
                      background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)',
                      backdropFilter: 'blur(20px)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                    }}
                  >
                    <div className="flex justify-center mb-2 text-[#A2FE00]">
                      {feature.icon === 'bed' && (
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M2 4v16" />
                          <path d="M22 4v16" />
                          <path d="M2 12h20" />
                          <path d="M2 8h20" />
                        </svg>
                      )}
                      {feature.icon === 'bath' && (
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M4 12h16a1 1 0 0 1 1 1v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-3a1 1 0 0 1 1-1z" />
                          <path d="M6 12V5a2 2 0 0 1 2-2h3v3" />
                        </svg>
                      )}
                      {feature.icon === 'area' && (
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="3" width="18" height="18" rx="2" />
                        </svg>
                      )}
                      {feature.icon === 'lot' && (
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M3 6l9-4 9 4" />
                          <path d="M3 6v12l9 4 9-4V6" />
                          <path d="M12 22V10" />
                          <path d="M3 6l9 4 9-4" />
                        </svg>
                      )}
                      {feature.icon === 'parking' && (
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="3" width="18" height="18" rx="2" />
                          <path d="M9 17V7h4a3 3 0 0 1 0 6H9" />
                        </svg>
                      )}
                    </div>
                    <p
                      className="text-white text-xl font-semibold mb-1"
                      style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                    >
                      {feature.value}
                    </p>
                    <p
                      className="text-[#9CA3AF] text-sm"
                      style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                    >
                      {feature.label}
                    </p>
                  </motion.div>
                ))}
              </div>

              {/* Description */}
              <div>
                <h3
                  className="text-white text-lg mb-3"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: 600,
                  }}
                >
                  Description
                </h3>
                <p
                  className="text-[#D1D5DB] leading-relaxed whitespace-pre-wrap"
                  style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                >
                  {property.description}
                </p>
              </div>

              {/* Amenities */}
              <AmenitiesList amenities={property.amenities} />

              {/* Virtual Tour */}
              {property.virtual_tour_url && (
                <VirtualTour url={property.virtual_tour_url} title={property.title} />
              )}

            </div>

            {/* Right Column - Sidebar */}
            <div className="lg:sticky lg:top-[30px] space-y-6 self-start">
              {property.agent && <AgentCard agent={property.agent} />}
              <RelatedProperties properties={relatedProperties} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
