'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import type { Property } from '@/lib/types/property';
import { useAuthContext } from '@/app/components/auth/AuthProvider';
import PropertyCard from './components/PropertyCard';
import PropertyCardMobile from './components/PropertyCardMobile';
import PropertyCardSkeleton, { PropertyCardMobileSkeleton } from './components/PropertyCardSkeleton';
import FeaturedProperties from './components/FeaturedProperties';
import PropertyFilters, { FilterState, DEFAULT_FILTERS } from './components/PropertyFilters';

const sortOptions = [
  { value: 'latest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'views', label: 'Most Viewed' },
];

export default function RealEstatePage() {
  const router = useRouter();
  const { isAdmin } = useAuthContext();
  const [properties, setProperties] = useState<Property[]>([]);
  const [featuredProperties, setFeaturedProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('latest');

  const ITEMS_PER_PAGE = 9;

  // Real estate is currently hidden - redirect to home
  useEffect(() => {
    router.replace('/');
  }, [router]);

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const [propertiesRes, featuredRes] = await Promise.all([
          fetch('/api/properties?status=published'),
          fetch('/api/properties?status=published&featured=true'),
        ]);

        if (propertiesRes.ok) {
          const data = await propertiesRes.json();
          setProperties(data);
        }

        if (featuredRes.ok) {
          const data = await featuredRes.json();
          setFeaturedProperties(data);
        }
      } catch (error) {
        console.error('Failed to fetch properties:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, searchQuery, sortBy]);

  // Extract unique cities from properties
  const availableCities = useMemo(() => {
    const cities = new Set(properties.map((p) => p.city));
    return Array.from(cities).sort();
  }, [properties]);

  const filteredAndSortedItems = useMemo(() => {
    let filtered = [...properties];

    // Search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.title.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query) ||
          item.address.toLowerCase().includes(query) ||
          item.city.toLowerCase().includes(query)
      );
    }

    // Property type
    if (filters.propertyType !== 'all') {
      filtered = filtered.filter((item) => item.property_type === filters.propertyType);
    }

    // Price type (sale/rent)
    if (filters.priceType !== 'all') {
      filtered = filtered.filter((item) => item.price_type === filters.priceType);
    }

    // City
    if (filters.city) {
      filtered = filtered.filter((item) => item.city === filters.city);
    }

    // Price range
    if (filters.priceMin !== null) {
      filtered = filtered.filter((item) => item.price >= filters.priceMin!);
    }
    if (filters.priceMax !== null) {
      filtered = filtered.filter((item) => item.price <= filters.priceMax!);
    }

    // Bedrooms
    if (filters.bedroomsMin !== null) {
      filtered = filtered.filter((item) => item.bedrooms >= filters.bedroomsMin!);
    }
    if (filters.bedroomsMax !== null) {
      filtered = filtered.filter((item) => item.bedrooms <= filters.bedroomsMax!);
    }

    // Bathrooms
    if (filters.bathroomsMin !== null) {
      filtered = filtered.filter((item) => item.bathrooms >= filters.bathroomsMin!);
    }
    if (filters.bathroomsMax !== null) {
      filtered = filtered.filter((item) => item.bathrooms <= filters.bathroomsMax!);
    }

    // Floor area
    if (filters.floorAreaMin !== null) {
      filtered = filtered.filter((item) => item.floor_area >= filters.floorAreaMin!);
    }
    if (filters.floorAreaMax !== null) {
      filtered = filtered.filter((item) => item.floor_area <= filters.floorAreaMax!);
    }

    // Lot area
    if (filters.lotAreaMin !== null) {
      filtered = filtered.filter((item) => item.lot_area >= filters.lotAreaMin!);
    }
    if (filters.lotAreaMax !== null) {
      filtered = filtered.filter((item) => item.lot_area <= filters.lotAreaMax!);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'latest':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case 'oldest':
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'views':
          return (b.views || 0) - (a.views || 0);
        default:
          return 0;
      }
    });

    return filtered;
  }, [properties, searchQuery, filters, sortBy]);

  const totalPages = Math.ceil(filteredAndSortedItems.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedItems = filteredAndSortedItems.slice(startIndex, endIndex);

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 3; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 2; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push('...');
        pages.push(currentPage - 1);
        pages.push(currentPage);
        pages.push(currentPage + 1);
        pages.push('...');
        pages.push(totalPages);
      }
    }
    return pages;
  };

  if (loading) {
    return (
      <div className="min-h-screen lg:p-[30px]" style={{ backgroundColor: '#141614' }}>
        <div className="container mx-auto">
          <div className="px-5 lg:px-0 mb-8">
            <div className="w-48 h-10 bg-[#2a2c2a] rounded animate-pulse mb-2" />
            <div className="w-96 h-6 bg-[#2a2c2a] rounded animate-pulse" />
          </div>
          <div className="px-5 lg:px-0">
            <div className="flex flex-col gap-3 lg:hidden">
              {[...Array(4)].map((_, i) => (
                <PropertyCardMobileSkeleton key={i} />
              ))}
            </div>
            <div className="hidden lg:grid grid-cols-2 xl:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <PropertyCardSkeleton key={i} />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen lg:p-[30px]" style={{ backgroundColor: '#141614' }}>
      <div className="container mx-auto">
        {/* Header */}
        <div className="px-5 lg:px-0 mb-8 lg:mb-10 flex items-start justify-between">
          <div>
            <h1
              className="text-white mb-2 text-3xl lg:text-4xl"
              style={{
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                fontWeight: 700,
                lineHeight: '1.2em',
              }}
            >
              Real Estate
            </h1>
            <p
              className="text-[#9CA3AF] text-base lg:text-lg"
              style={{
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                fontWeight: 400,
              }}
            >
              Find your perfect property in the Philippines
            </p>
          </div>
          {isAdmin && (
            <Link
              href="/admin/real-estate"
              className="px-4 py-2 rounded-lg text-sm text-[#A2FE00] hover:bg-white/5 transition-colors flex items-center gap-2"
              style={{
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                border: '1px solid rgba(162, 254, 0, 0.3)',
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
              </svg>
              Manage
            </Link>
          )}
        </div>

        {/* Featured Properties */}
        <div className="px-5 lg:px-0">
          <FeaturedProperties properties={featuredProperties} />
        </div>

        {/* Search Bar */}
        <div className="px-5 lg:px-0 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div
              className="flex items-center h-[42px] rounded-[10px] px-[18px] flex-1 max-w-[600px]"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.11)',
                backdropFilter: 'blur(23px)',
              }}
            >
              <svg
                className="w-4 h-4 flex-shrink-0 mr-3"
                fill="none"
                stroke="#9CA3AF"
                viewBox="0 0 24 24"
                style={{ width: '15.31px', height: '16px' }}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                placeholder="Search properties by title, location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-transparent outline-none text-white placeholder-[#9CA3AF] text-sm"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontSize: '14px',
                  lineHeight: '1.43em',
                }}
              />
            </div>

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 rounded-lg text-sm outline-none cursor-pointer h-[42px]"
              style={{
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#D1D5DB',
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239CA3AF' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 10px center',
                appearance: 'none',
                WebkitAppearance: 'none',
                paddingRight: '32px',
              } as React.CSSProperties}
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value} style={{ background: '#1a1c1a' }}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Filters */}
        <div className="px-5 lg:px-0">
          <PropertyFilters
            filters={filters}
            onChange={setFilters}
            availableCities={availableCities}
          />
        </div>

        {/* Results Count */}
        <div className="px-5 lg:px-0 mb-4">
          <p
            className="text-[#9CA3AF] text-sm"
            style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
          >
            {filteredAndSortedItems.length} {filteredAndSortedItems.length === 1 ? 'property' : 'properties'} found
          </p>
        </div>

        {/* Results */}
        <div className="px-5 lg:px-0">
          {paginatedItems.length > 0 ? (
            <>
              {/* Mobile cards */}
              <div className="flex flex-col gap-3 lg:hidden">
                {paginatedItems.map((item, index) => (
                  <PropertyCardMobile key={item.id} property={item} index={index} />
                ))}
              </div>

              {/* Desktop cards */}
              <div className="hidden lg:grid grid-cols-2 xl:grid-cols-3 gap-6">
                {paginatedItems.map((item, index) => (
                  <PropertyCard key={item.id} property={item} index={index} />
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-20">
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
              <p
                className="text-[#9CA3AF] text-lg"
                style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
              >
                No properties found matching your filters.
              </p>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center gap-1 justify-center mt-8 lg:mt-10">
              {currentPage > 1 && (
                <motion.button
                  onClick={() => setCurrentPage(currentPage - 1)}
                  className="h-9 px-4 pl-4 pr-[10px] rounded-[8px] flex items-center gap-1"
                  whileHover={{ scale: 1.05, backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
                  whileTap={{ scale: 0.95 }}
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.04)',
                    color: '#F3F4F6',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                  <span
                    style={{
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontWeight: 500,
                      fontSize: '12px',
                      lineHeight: '1.67em',
                    }}
                  >
                    Previous
                  </span>
                </motion.button>
              )}
              {getPageNumbers().map((page, index) =>
                page === '...' ? (
                  <span key={`ellipsis-${index}`} className="w-9 h-9 flex items-center justify-center text-[#595959]">
                    ...
                  </span>
                ) : (
                  <motion.button
                    key={page}
                    onClick={() => setCurrentPage(page as number)}
                    className="w-10 h-9 rounded-[8px] flex items-center justify-center"
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.92 }}
                    style={{
                      background:
                        currentPage === page
                          ? 'linear-gradient(135deg, rgba(0, 139, 1, 1) 0%, rgba(162, 254, 0, 1) 100%)'
                          : 'rgba(255, 255, 255, 0.04)',
                      color: currentPage === page ? '#090B09' : '#F3F4F6',
                      border:
                        currentPage === page
                          ? '1px solid rgba(162, 254, 0, 0.5)'
                          : '1px solid rgba(255, 255, 255, 0.08)',
                      boxShadow:
                        currentPage === page
                          ? '0px 0px 16px rgba(162, 254, 0, 0.35), inset 0px 1px 0px rgba(255, 255, 255, 0.2)'
                          : 'none',
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontWeight: currentPage === page ? 600 : 400,
                      fontSize: '13px',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    {page}
                  </motion.button>
                )
              )}
              {currentPage < totalPages && (
                <motion.button
                  onClick={() => setCurrentPage(currentPage + 1)}
                  className="h-9 px-4 pl-4 pr-[10px] rounded-[8px] flex items-center gap-1"
                  whileHover={{ scale: 1.05, backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
                  whileTap={{ scale: 0.95 }}
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.04)',
                    color: '#F3F4F6',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontWeight: 500,
                      fontSize: '12px',
                      lineHeight: '1.67em',
                    }}
                  >
                    Next
                  </span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </motion.button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
