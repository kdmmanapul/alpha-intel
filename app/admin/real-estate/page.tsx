'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import type { Property } from '@/lib/types/property';
import { useAuthContext } from '@/app/components/auth/AuthProvider';
import PropertyTable from './components/PropertyTable';

const statusFilters = [
  { id: 'all', label: 'All' },
  { id: 'published', label: 'Published' },
  { id: 'draft', label: 'Draft' },
];

export default function AdminRealEstatePage() {
  const router = useRouter();
  const { isAdmin, loading: authLoading } = useAuthContext();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeStatus, setActiveStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
    }
  }, [authLoading, isAdmin, router]);

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const response = await fetch('/api/properties?status=all');
        if (response.ok) {
          const data = await response.json();
          setProperties(data);
        }
      } catch (error) {
        console.error('Failed to fetch properties:', error);
      } finally {
        setLoading(false);
      }
    };

    if (isAdmin) {
      fetchProperties();
    }
  }, [isAdmin]);

  const handleToggleStatus = async (id: string, newStatus: 'draft' | 'published') => {
    try {
      const response = await fetch(`/api/properties/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        setProperties((prev) =>
          prev.map((p) => (p.id === id ? { ...p, status: newStatus } : p))
        );
      }
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/properties/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setProperties((prev) => prev.filter((p) => p.id !== id));
      }
    } catch (error) {
      console.error('Failed to delete property:', error);
    }
  };

  const filteredProperties = useMemo(() => {
    let filtered = [...properties];

    if (activeStatus !== 'all') {
      filtered = filtered.filter((p) => p.status === activeStatus);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.city.toLowerCase().includes(query) ||
          p.address.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [properties, activeStatus, searchQuery]);

  const stats = useMemo(() => ({
    total: properties.length,
    published: properties.filter((p) => p.status === 'published').length,
    draft: properties.filter((p) => p.status === 'draft').length,
    views: properties.reduce((sum, p) => sum + p.views, 0),
  }), [properties]);

  if (authLoading || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#141614' }}>
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen lg:p-[30px]" style={{ backgroundColor: '#141614' }}>
      <div className="container mx-auto">
        {/* Header */}
        <div className="px-5 lg:px-0 mb-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1
              className="text-white text-2xl lg:text-3xl mb-1"
              style={{
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                fontWeight: 700,
              }}
            >
              Manage Properties
            </h1>
            <p
              className="text-[#9CA3AF]"
              style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
            >
              Create, edit, and manage property listings
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/admin/agents"
              className="px-4 py-2.5 rounded-lg text-sm flex items-center gap-2 hover:bg-white/5 transition-colors"
              style={{
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#D1D5DB',
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              Manage Agents
            </Link>
            <Link
              href="/admin/real-estate/new"
              className="px-4 py-2.5 rounded-lg text-sm flex items-center gap-2"
              style={{
                background: 'linear-gradient(135deg, rgba(0, 139, 1, 1) 0%, rgba(162, 254, 0, 1) 100%)',
                color: '#090B09',
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                fontWeight: 500,
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Add Property
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="px-5 lg:px-0 mb-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total', value: stats.total, color: '#A2FE00' },
              { label: 'Published', value: stats.published, color: '#22C55E' },
              { label: 'Draft', value: stats.draft, color: '#F59E0B' },
              { label: 'Total Views', value: stats.views.toLocaleString(), color: '#60A5FA' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="p-4 rounded-[12px]"
                style={{
                  background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.02) 100%)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                }}
              >
                <p
                  className="text-[#9CA3AF] text-sm mb-1"
                  style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                >
                  {stat.label}
                </p>
                <p
                  className="text-2xl font-semibold"
                  style={{
                    color: stat.color,
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  }}
                >
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="px-5 lg:px-0 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div
              className="flex items-center h-[42px] rounded-[10px] px-[18px] flex-1 max-w-[400px]"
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
                placeholder="Search properties..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-transparent outline-none text-white placeholder-[#9CA3AF] text-sm"
                style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
              />
            </div>

            {/* Status Filters */}
            <div className="flex gap-2">
              {statusFilters.map((status) => (
                <motion.button
                  key={status.id}
                  onClick={() => setActiveStatus(status.id)}
                  className="px-4 py-2 rounded-[10px] text-sm"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: activeStatus === status.id ? 500 : 400,
                    background:
                      activeStatus === status.id
                        ? 'linear-gradient(135deg, rgba(0, 139, 1, 1) 0%, rgba(162, 254, 0, 1) 100%)'
                        : 'rgba(255, 255, 255, 0.05)',
                    color: activeStatus === status.id ? '#090B09' : '#D1D5DB',
                    border:
                      activeStatus === status.id
                        ? '1px solid rgba(162, 254, 0, 0.5)'
                        : '1px solid rgba(255, 255, 255, 0.08)',
                  }}
                >
                  {status.label}
                </motion.button>
              ))}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="px-5 lg:px-0">
          <div
            className="rounded-[12px] overflow-hidden"
            style={{
              background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.02) 100%)',
              border: '1px solid rgba(255, 255, 255, 0.06)',
            }}
          >
            {loading ? (
              <div className="p-8 text-center">
                <div className="text-[#9CA3AF]">Loading properties...</div>
              </div>
            ) : (
              <PropertyTable
                properties={filteredProperties}
                onToggleStatus={handleToggleStatus}
                onDelete={handleDelete}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
