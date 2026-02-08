'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import type { KolPartner, KolPartnerFormData } from '@/lib/types/kol-partner';
import { getInitials } from '@/lib/types/kol-partner';
import { useAuthContext } from '@/app/components/auth/AuthProvider';

type FilterType = 'all' | 'kol' | 'partner';
type FilterStatus = 'all' | 'active' | 'inactive';

export default function KolPartnersPage() {
  const router = useRouter();
  const { isAdmin, loading: authLoading } = useAuthContext();
  const [items, setItems] = useState<KolPartner[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<KolPartner | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
    }
  }, [authLoading, isAdmin, router]);

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const params = new URLSearchParams();
        if (filterType !== 'all') {
          params.set('type', filterType);
        }
        if (filterStatus !== 'all') {
          params.set('status', filterStatus);
        }
        const response = await fetch(`/api/network?${params.toString()}`);
        if (response.ok) {
          const data = await response.json();
          setItems(data);
        }
      } catch {
        setError('Failed to fetch KOLs & Partners');
      } finally {
        setLoading(false);
      }
    };

    if (isAdmin) {
      fetchItems();
    }
  }, [isAdmin, filterType, filterStatus]);

  const handleSave = async (formData: KolPartnerFormData) => {
    setError(null);
    try {
      const url = editingItem ? `/api/network/${editingItem.id}` : '/api/network';
      const method = editingItem ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to save');
      }

      const savedItem = await response.json();

      if (editingItem) {
        setItems((prev) => prev.map((item) => (item.id === savedItem.id ? savedItem : item)));
      } else {
        setItems((prev) => [...prev, savedItem]);
      }

      setShowForm(false);
      setEditingItem(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirmId) return;

    try {
      const response = await fetch(`/api/network/${deleteConfirmId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete');
      }

      setItems((prev) => prev.filter((item) => item.id !== deleteConfirmId));
      setDeleteConfirmId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete');
      setDeleteConfirmId(null);
    }
  };

  if (authLoading || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#141614' }}>
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  const filteredItems = items;

  return (
    <div className="min-h-screen lg:p-[30px]" style={{ backgroundColor: '#141614' }}>
      <div className="container mx-auto max-w-5xl">
        {/* Header */}
        <div className="px-5 lg:px-0 mb-8">
          <div className="flex items-center gap-2 text-sm mb-4">
            <Link
              href="/admin"
              className="text-[#9CA3AF] hover:text-[#A2FE00] transition-colors"
              style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
            >
              Admin
            </Link>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#595959" strokeWidth="2">
              <path d="M9 18l6-6-6-6" />
            </svg>
            <span
              className="text-[#D1D5DB]"
              style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
            >
              KOLs & Partners
            </span>
          </div>
          <div className="flex items-center justify-between">
            <h1
              className="text-white text-2xl lg:text-3xl"
              style={{
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                fontWeight: 700,
              }}
            >
              KOLs & Partners
            </h1>
            <button
              onClick={() => {
                setEditingItem(null);
                setShowForm(true);
              }}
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
              Add New
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="px-5 lg:px-0 mb-6">
          <div className="flex flex-wrap gap-4">
            {/* Type Filter */}
            <div className="flex gap-2">
              {(['all', 'kol', 'partner'] as FilterType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => setFilterType(type)}
                  className="px-4 py-2 rounded-lg text-sm transition-all"
                  style={{
                    backgroundColor: filterType === type ? 'rgba(162, 254, 0, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                    border: filterType === type ? '1px solid #A2FE00' : '1px solid rgba(255, 255, 255, 0.1)',
                    color: filterType === type ? '#A2FE00' : '#9CA3AF',
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  }}
                >
                  {type === 'all' ? 'All' : type === 'kol' ? 'KOLs' : 'Partners'}
                </button>
              ))}
            </div>

            {/* Status Filter */}
            <div className="flex gap-2">
              {(['all', 'active', 'inactive'] as FilterStatus[]).map((status) => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className="px-3 py-2 rounded-lg text-sm transition-all"
                  style={{
                    backgroundColor: filterStatus === status ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: filterStatus === status ? '#D1D5DB' : '#6B7280',
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  }}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="px-5 lg:px-0 mb-6">
            <div
              className="p-4 rounded-lg text-red-400"
              style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)' }}
            >
              {error}
              <button onClick={() => setError(null)} className="ml-2 text-red-300 hover:text-red-200">
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Items List */}
        <div className="px-5 lg:px-0">
          {loading ? (
            <div className="text-center py-12">
              <div className="text-[#9CA3AF]">Loading...</div>
            </div>
          ) : filteredItems.length === 0 ? (
            <div
              className="text-center py-16 rounded-[12px]"
              style={{
                background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.02) 100%)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
              }}
            >
              <svg
                className="mx-auto mb-4"
                width="64"
                height="64"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#595959"
                strokeWidth="1.5"
              >
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              <p
                className="text-[#9CA3AF] text-lg mb-4"
                style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
              >
                No KOLs or Partners yet
              </p>
              <button
                onClick={() => setShowForm(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg"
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
                Add First Entry
              </button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredItems.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-5 rounded-[12px]"
                  style={{
                    background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                  }}
                >
                  <div className="flex items-start gap-4">
                    {/* Image/Logo */}
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="w-14 h-14 rounded-full object-cover flex-shrink-0"
                        style={{ border: '2px solid #A2FE00' }}
                      />
                    ) : (
                      <div
                        className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-semibold flex-shrink-0"
                        style={{
                          background: 'linear-gradient(135deg, rgba(0, 139, 1, 0.3) 0%, rgba(162, 254, 0, 0.1) 100%)',
                          border: '2px solid #A2FE00',
                          color: '#A2FE00',
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        }}
                      >
                        {getInitials(item.name)}
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3
                          className="text-white text-lg font-medium truncate"
                          style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                        >
                          {item.name}
                        </h3>
                        <span
                          className="px-2 py-0.5 rounded text-xs flex-shrink-0"
                          style={{
                            backgroundColor: item.type === 'kol' ? 'rgba(162, 254, 0, 0.15)' : 'rgba(59, 130, 246, 0.15)',
                            color: item.type === 'kol' ? '#A2FE00' : '#60A5FA',
                            fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                          }}
                        >
                          {item.type === 'kol' ? 'KOL' : 'Partner'}
                        </span>
                        {item.status === 'inactive' && (
                          <span
                            className="px-2 py-0.5 rounded text-xs flex-shrink-0"
                            style={{
                              backgroundColor: 'rgba(239, 68, 68, 0.15)',
                              color: '#F87171',
                              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                            }}
                          >
                            Inactive
                          </span>
                        )}
                        {item.is_featured && (
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="#A2FE00" className="flex-shrink-0">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                          </svg>
                        )}
                      </div>

                      {item.bio && (
                        <p
                          className="text-[#9CA3AF] text-sm line-clamp-2"
                          style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                        >
                          {item.bio}
                        </p>
                      )}

                      {/* Social Links Preview */}
                      <div className="flex gap-2 mt-2">
                        {item.x_url && (
                          <div className="w-6 h-6 rounded bg-white/5 flex items-center justify-center">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="#9CA3AF">
                              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                            </svg>
                          </div>
                        )}
                        {item.tiktok_url && (
                          <div className="w-6 h-6 rounded bg-white/5 flex items-center justify-center">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="#9CA3AF">
                              <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                            </svg>
                          </div>
                        )}
                        {item.instagram_url && (
                          <div className="w-6 h-6 rounded bg-white/5 flex items-center justify-center">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="#9CA3AF">
                              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                            </svg>
                          </div>
                        )}
                        {item.facebook_url && (
                          <div className="w-6 h-6 rounded bg-white/5 flex items-center justify-center">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="#9CA3AF">
                              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                            </svg>
                          </div>
                        )}
                        {item.telegram_url && (
                          <div className="w-6 h-6 rounded bg-white/5 flex items-center justify-center">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="#9CA3AF">
                              <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
                            </svg>
                          </div>
                        )}
                        {item.youtube_url && (
                          <div className="w-6 h-6 rounded bg-white/5 flex items-center justify-center">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="#9CA3AF">
                              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                            </svg>
                          </div>
                        )}
                        {item.discord_url && (
                          <div className="w-6 h-6 rounded bg-white/5 flex items-center justify-center">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="#9CA3AF">
                              <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z" />
                            </svg>
                          </div>
                        )}
                        {item.website_url && (
                          <div className="w-6 h-6 rounded bg-white/5 flex items-center justify-center">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2">
                              <circle cx="12" cy="12" r="10" />
                              <line x1="2" y1="12" x2="22" y2="12" />
                              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                            </svg>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditingItem(item);
                          setShowForm(true);
                        }}
                        className="p-2 rounded-lg hover:bg-white/5 transition-colors text-[#9CA3AF] hover:text-white"
                        title="Edit"
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M12 20h9" />
                          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(item.id)}
                        className="p-2 rounded-lg hover:bg-red-500/10 transition-colors text-[#9CA3AF] hover:text-red-500"
                        title="Delete"
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Form Modal */}
      <AnimatePresence>
        {showForm && (
          <KolPartnerFormModal
            item={editingItem}
            onSave={handleSave}
            onClose={() => {
              setShowForm(false);
              setEditingItem(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirmId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-sm w-full p-6 rounded-[12px]"
              style={{
                background: 'linear-gradient(145deg, rgba(40, 42, 40, 0.98) 0%, rgba(30, 32, 30, 0.98) 100%)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <h3
                className="text-white text-lg mb-2"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontWeight: 600,
                }}
              >
                Delete Entry
              </h3>
              <p
                className="text-[#9CA3AF] mb-6"
                style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
              >
                Are you sure you want to delete this KOL/Partner? This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteConfirmId(null)}
                  className="flex-1 py-2.5 rounded-lg text-[#D1D5DB] hover:bg-white/5 transition-colors"
                  style={{
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 py-2.5 rounded-lg text-white bg-red-600 hover:bg-red-700 transition-colors"
                  style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface KolPartnerFormModalProps {
  item: KolPartner | null;
  onSave: (formData: KolPartnerFormData) => Promise<void>;
  onClose: () => void;
}

function KolPartnerFormModal({ item, onSave, onClose }: KolPartnerFormModalProps) {
  const [formData, setFormData] = useState<KolPartnerFormData>({
    name: item?.name || '',
    type: item?.type || 'kol',
    bio: item?.bio || '',
    image_url: item?.image_url || '',
    x_url: item?.x_url || '',
    tiktok_url: item?.tiktok_url || '',
    instagram_url: item?.instagram_url || '',
    facebook_url: item?.facebook_url || '',
    telegram_url: item?.telegram_url || '',
    youtube_url: item?.youtube_url || '',
    discord_url: item?.discord_url || '',
    website_url: item?.website_url || '',
    follower_count: item?.follower_count ?? undefined,
    is_featured: item?.is_featured ?? false,
    status: item?.status ?? 'active',
    display_order: item?.display_order ?? 0,
  });
  const [submitting, setSubmitting] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(item?.image_url || null);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processImageFile = useCallback((file: File) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      setImageError('Invalid file type. Allowed: JPEG, PNG, WebP, GIF');
      return;
    }

    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      setImageError('File too large. Maximum size is 10MB');
      return;
    }

    setImageError(null);
    setImageFile(file);
    const objectUrl = URL.createObjectURL(file);
    setImagePreview(objectUrl);
  }, []);

  const handleImageSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      processImageFile(file);
    },
    [processImageFile]
  );

  const removeImage = useCallback(() => {
    setImageFile(null);
    setImagePreview(null);
    setFormData((prev) => ({ ...prev, image_url: '' }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const uploadImage = async (file: File): Promise<string> => {
    setUploadProgress('Getting upload URL...');

    const signedUrlResponse = await fetch('/api/network/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filename: file.name,
        contentType: file.type,
        fileSize: file.size,
      }),
    });

    if (!signedUrlResponse.ok) {
      const data = await signedUrlResponse.json();
      throw new Error(data.error || 'Failed to get upload URL');
    }

    const { signedUrl, filePath } = await signedUrlResponse.json();

    setUploadProgress('Uploading image...');

    const uploadResponse = await fetch(signedUrl, {
      method: 'PUT',
      headers: { 'Content-Type': file.type },
      body: file,
    });

    if (!uploadResponse.ok) {
      throw new Error('Failed to upload image');
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const publicUrl = `${supabaseUrl}/storage/v1/object/public/kol-partners/${filePath}`;

    setUploadProgress(null);
    return publicUrl;
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.type) return;
    setSubmitting(true);

    try {
      let finalImageUrl = formData.image_url;

      if (imageFile) {
        finalImageUrl = await uploadImage(imageFile);
      }

      await onSave({ ...formData, image_url: finalImageUrl });
    } catch (err) {
      setImageError(err instanceof Error ? err.message : 'Failed to upload image');
      setSubmitting(false);
    }
  };

  const inputStyle = {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    color: '#F3F4F6',
    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
  };

  const labelStyle = {
    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
    fontWeight: 500,
    color: '#D1D5DB',
  };

  const isKol = formData.type === 'kol';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="max-w-lg w-full p-6 rounded-[12px] max-h-[90vh] overflow-y-auto"
        style={{
          background: 'linear-gradient(145deg, rgba(40, 42, 40, 0.98) 0%, rgba(30, 32, 30, 0.98) 100%)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3
          className="text-white text-xl mb-6"
          style={{
            fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
            fontWeight: 600,
          }}
        >
          {item ? 'Edit Entry' : 'Add New Entry'}
        </h3>

        <div className="space-y-4">
          {/* Type Selector */}
          <div>
            <label className="block text-sm mb-2" style={labelStyle}>
              Type *
            </label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, type: 'kol' })}
                className="flex-1 py-3 rounded-lg text-sm transition-all"
                style={{
                  backgroundColor: formData.type === 'kol' ? 'rgba(162, 254, 0, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                  border: formData.type === 'kol' ? '1px solid #A2FE00' : '1px solid rgba(255, 255, 255, 0.1)',
                  color: formData.type === 'kol' ? '#A2FE00' : '#9CA3AF',
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                }}
              >
                <div className="font-medium">KOL</div>
                <div className="text-xs opacity-70 mt-0.5">Influencer / Person</div>
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, type: 'partner' })}
                className="flex-1 py-3 rounded-lg text-sm transition-all"
                style={{
                  backgroundColor: formData.type === 'partner' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                  border: formData.type === 'partner' ? '1px solid #60A5FA' : '1px solid rgba(255, 255, 255, 0.1)',
                  color: formData.type === 'partner' ? '#60A5FA' : '#9CA3AF',
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                }}
              >
                <div className="font-medium">Partner</div>
                <div className="text-xs opacity-70 mt-0.5">Company / Organization</div>
              </button>
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="block text-sm mb-2" style={labelStyle}>
              {isKol ? 'Name *' : 'Company Name *'}
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder={isKol ? 'Full name' : 'Company name'}
              className="w-full px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50"
              style={inputStyle}
            />
          </div>

          {/* Bio */}
          <div>
            <label className="block text-sm mb-2" style={labelStyle}>
              {isKol ? 'Bio' : 'Description'}
            </label>
            <textarea
              value={formData.bio || ''}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              placeholder={isKol ? 'Short bio...' : 'Company description...'}
              rows={3}
              className="w-full px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50 resize-none"
              style={inputStyle}
            />
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-sm mb-2" style={labelStyle}>
              {isKol ? 'Profile Photo' : 'Logo'}
            </label>

            {imageError && (
              <div
                className="p-3 rounded-lg text-red-400 text-sm mb-3"
                style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)' }}
              >
                {imageError}
              </div>
            )}

            {uploadProgress && (
              <div
                className="p-3 rounded-lg text-[#A2FE00] text-sm mb-3 flex items-center gap-2"
                style={{ backgroundColor: 'rgba(162, 254, 0, 0.1)', border: '1px solid rgba(162, 254, 0, 0.3)' }}
              >
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                {uploadProgress}
              </div>
            )}

            {imagePreview ? (
              <div className="space-y-3">
                <div
                  className="relative w-full rounded-lg overflow-hidden flex items-center justify-center"
                  style={{ backgroundColor: '#2D2D2D', height: '160px' }}
                >
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#9CA3AF] flex items-center gap-2">
                    {imageFile ? (
                      <>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                          <circle cx="8.5" cy="8.5" r="1.5" />
                          <polyline points="21 15 16 10 5 21" />
                        </svg>
                        {imageFile.name}
                      </>
                    ) : (
                      <>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-green-400">
                          <path d="M20 6L9 17l-5-5" />
                        </svg>
                        <span className="text-green-400">Image uploaded</span>
                      </>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={removeImage}
                    className="text-sm text-red-400 hover:text-red-300 transition-colors"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <div
                className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors hover:border-[#A2FE00]/50"
                style={{ borderColor: 'rgba(255, 255, 255, 0.2)' }}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleImageSelect}
                  className="hidden"
                />
                <svg
                  className="mx-auto mb-3 text-[#9CA3AF]"
                  width="40"
                  height="40"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
                <p className="text-[#F3F4F6] text-sm mb-1" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
                  Click to upload {isKol ? 'photo' : 'logo'}
                </p>
                <p className="text-[#9CA3AF] text-xs" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
                  PNG, JPEG, WebP, GIF up to 10MB (lossless)
                </p>
              </div>
            )}
          </div>

          {/* Social Links */}
          <div className="pt-4 border-t border-[#212922]">
            <p className="text-sm text-[#9CA3AF] mb-3" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
              Social Links (optional)
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs mb-1.5 text-[#9CA3AF]" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
                  X
                </label>
                <input
                  type="url"
                  value={formData.x_url || ''}
                  onChange={(e) => setFormData({ ...formData, x_url: e.target.value })}
                  placeholder="https://x.com/..."
                  className="w-full px-3 py-2 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50 text-sm"
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="block text-xs mb-1.5 text-[#9CA3AF]" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
                  TikTok
                </label>
                <input
                  type="url"
                  value={formData.tiktok_url || ''}
                  onChange={(e) => setFormData({ ...formData, tiktok_url: e.target.value })}
                  placeholder="https://tiktok.com/..."
                  className="w-full px-3 py-2 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50 text-sm"
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="block text-xs mb-1.5 text-[#9CA3AF]" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
                  Instagram
                </label>
                <input
                  type="url"
                  value={formData.instagram_url || ''}
                  onChange={(e) => setFormData({ ...formData, instagram_url: e.target.value })}
                  placeholder="https://instagram.com/..."
                  className="w-full px-3 py-2 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50 text-sm"
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="block text-xs mb-1.5 text-[#9CA3AF]" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
                  Facebook
                </label>
                <input
                  type="url"
                  value={formData.facebook_url || ''}
                  onChange={(e) => setFormData({ ...formData, facebook_url: e.target.value })}
                  placeholder="https://facebook.com/..."
                  className="w-full px-3 py-2 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50 text-sm"
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="block text-xs mb-1.5 text-[#9CA3AF]" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
                  Telegram
                </label>
                <input
                  type="url"
                  value={formData.telegram_url || ''}
                  onChange={(e) => setFormData({ ...formData, telegram_url: e.target.value })}
                  placeholder="https://t.me/..."
                  className="w-full px-3 py-2 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50 text-sm"
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="block text-xs mb-1.5 text-[#9CA3AF]" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
                  YouTube
                </label>
                <input
                  type="url"
                  value={formData.youtube_url || ''}
                  onChange={(e) => setFormData({ ...formData, youtube_url: e.target.value })}
                  placeholder="https://youtube.com/..."
                  className="w-full px-3 py-2 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50 text-sm"
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="block text-xs mb-1.5 text-[#9CA3AF]" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
                  Discord
                </label>
                <input
                  type="url"
                  value={formData.discord_url || ''}
                  onChange={(e) => setFormData({ ...formData, discord_url: e.target.value })}
                  placeholder="https://discord.gg/..."
                  className="w-full px-3 py-2 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50 text-sm"
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="block text-xs mb-1.5 text-[#9CA3AF]" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
                  Website
                </label>
                <input
                  type="url"
                  value={formData.website_url || ''}
                  onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50 text-sm"
                  style={inputStyle}
                />
              </div>
            </div>
          </div>

          {/* Settings */}
          <div className="pt-4 border-t border-[#212922]">
            <p className="text-sm text-[#9CA3AF] mb-3" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
              Settings
            </p>
            <div className="space-y-3">
              {/* Featured Toggle */}
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-sm text-[#D1D5DB]" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
                  Featured
                </span>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, is_featured: !formData.is_featured })}
                  className="w-11 h-6 rounded-full transition-colors relative flex-shrink-0"
                  style={{
                    backgroundColor: formData.is_featured ? '#A2FE00' : 'rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <span
                    className="absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-all duration-200"
                    style={{
                      transform: formData.is_featured ? 'translateX(20px)' : 'translateX(0)',
                    }}
                  />
                </button>
              </label>

              {/* Status Toggle */}
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-sm text-[#D1D5DB]" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
                  Active
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      status: formData.status === 'active' ? 'inactive' : 'active',
                    })
                  }
                  className="w-11 h-6 rounded-full transition-colors relative flex-shrink-0"
                  style={{
                    backgroundColor: formData.status === 'active' ? '#A2FE00' : 'rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <span
                    className="absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-all duration-200"
                    style={{
                      transform: formData.status === 'active' ? 'translateX(20px)' : 'translateX(0)',
                    }}
                  />
                </button>
              </label>

              {/* Display Order */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#D1D5DB]" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
                  Display Order
                </span>
                <input
                  type="number"
                  value={formData.display_order ?? 0}
                  onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value, 10) || 0 })}
                  className="w-20 px-3 py-1.5 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50 text-sm text-center"
                  style={inputStyle}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-lg text-[#D1D5DB] hover:bg-white/5 transition-colors"
            style={{
              border: '1px solid rgba(255, 255, 255, 0.1)',
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!formData.name || !formData.type || submitting}
            className="flex-1 py-2.5 rounded-lg disabled:opacity-50"
            style={{
              background: 'linear-gradient(135deg, rgba(0, 139, 1, 1) 0%, rgba(162, 254, 0, 1) 100%)',
              color: '#090B09',
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              fontWeight: 500,
            }}
          >
            {submitting ? 'Saving...' : 'Save'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
