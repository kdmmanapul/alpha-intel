'use client';

import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import type { Property } from '@/lib/types/property';
import { formatPrice } from '@/lib/types/property';

interface PropertyTableProps {
  properties: Property[];
  onToggleStatus: (id: string, newStatus: 'draft' | 'published') => void;
  onDelete: (id: string) => void;
}

export default function PropertyTable({ properties, onToggleStatus, onDelete }: PropertyTableProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === properties.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(properties.map((p) => p.id)));
    }
  };

  const handleDelete = (id: string) => {
    setDeleteConfirmId(id);
  };

  const confirmDelete = () => {
    if (deleteConfirmId) {
      onDelete(deleteConfirmId);
      setDeleteConfirmId(null);
    }
  };

  if (properties.length === 0) {
    return (
      <div className="text-center py-16">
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
          className="text-[#9CA3AF] text-lg mb-4"
          style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
        >
          No properties yet
        </p>
        <Link
          href="/admin/real-estate/new"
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
          Add Property
        </Link>
      </div>
    );
  }

  return (
    <>
      {/* Bulk Actions */}
      {selectedIds.size > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 p-3 rounded-lg flex items-center gap-4"
          style={{
            background: 'rgba(162, 254, 0, 0.1)',
            border: '1px solid rgba(162, 254, 0, 0.3)',
          }}
        >
          <span
            className="text-[#A2FE00] text-sm"
            style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
          >
            {selectedIds.size} selected
          </span>
          <button
            onClick={() => setSelectedIds(new Set())}
            className="text-[#9CA3AF] text-sm hover:text-white transition-colors"
            style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
          >
            Clear selection
          </button>
        </motion.div>
      )}

      {/* Desktop Table */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[#212922]">
              <th className="px-4 py-3 text-left">
                <input
                  type="checkbox"
                  checked={selectedIds.size === properties.length && properties.length > 0}
                  onChange={toggleSelectAll}
                  className="rounded border-[#404040] bg-transparent"
                />
              </th>
              <th
                className="px-4 py-3 text-left text-[#9CA3AF] text-sm font-medium"
                style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
              >
                Property
              </th>
              <th
                className="px-4 py-3 text-left text-[#9CA3AF] text-sm font-medium"
                style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
              >
                Price
              </th>
              <th
                className="px-4 py-3 text-left text-[#9CA3AF] text-sm font-medium"
                style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
              >
                Type
              </th>
              <th
                className="px-4 py-3 text-left text-[#9CA3AF] text-sm font-medium"
                style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
              >
                Location
              </th>
              <th
                className="px-4 py-3 text-left text-[#9CA3AF] text-sm font-medium"
                style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
              >
                Status
              </th>
              <th
                className="px-4 py-3 text-left text-[#9CA3AF] text-sm font-medium"
                style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
              >
                Views
              </th>
              <th
                className="px-4 py-3 text-right text-[#9CA3AF] text-sm font-medium"
                style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {properties.map((property) => {
              const primaryImage = property.images.find((img) => img.is_primary) || property.images[0];
              return (
                <tr
                  key={property.id}
                  className="border-b border-[#212922] hover:bg-white/[0.02] transition-colors"
                >
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(property.id)}
                      onChange={() => toggleSelect(property.id)}
                      className="rounded border-[#404040] bg-transparent"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0"
                        style={{ backgroundColor: '#1a1c1a' }}
                      >
                        {primaryImage ? (
                          <img
                            src={primaryImage.url}
                            alt={property.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#595959" strokeWidth="1.5">
                              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                            </svg>
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <Link
                          href={`/real-estate/${property.id}`}
                          className="text-white hover:text-[#A2FE00] transition-colors truncate block max-w-[200px]"
                          style={{
                            fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                            fontWeight: 500,
                          }}
                        >
                          {property.title}
                        </Link>
                        {property.is_featured && (
                          <span className="text-[#A2FE00] text-xs flex items-center gap-1">
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                            </svg>
                            Featured
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="text-[#A2FE00]"
                      style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                    >
                      {formatPrice(property.price, property.price_type)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="text-[#D1D5DB] text-sm capitalize"
                      style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                    >
                      {property.property_type}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="text-[#9CA3AF] text-sm"
                      style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                    >
                      {property.city}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => onToggleStatus(property.id, property.status === 'published' ? 'draft' : 'published')}
                      className="px-2.5 py-1 rounded-full text-xs font-medium transition-colors"
                      style={{
                        background: property.status === 'published' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                        color: property.status === 'published' ? '#22C55E' : '#F59E0B',
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      }}
                    >
                      {property.status === 'published' ? 'Published' : 'Draft'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="text-[#9CA3AF] text-sm"
                      style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                    >
                      {property.views.toLocaleString()}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/real-estate/${property.id}`}
                        className="p-2 rounded-lg hover:bg-white/5 transition-colors text-[#9CA3AF] hover:text-white"
                        title="View"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      </Link>
                      <Link
                        href={`/admin/real-estate/${property.id}/edit`}
                        className="p-2 rounded-lg hover:bg-white/5 transition-colors text-[#9CA3AF] hover:text-white"
                        title="Edit"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M12 20h9" />
                          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                        </svg>
                      </Link>
                      <button
                        onClick={() => handleDelete(property.id)}
                        className="p-2 rounded-lg hover:bg-red-500/10 transition-colors text-[#9CA3AF] hover:text-red-500"
                        title="Delete"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="lg:hidden space-y-3">
        {properties.map((property) => {
          const primaryImage = property.images.find((img) => img.is_primary) || property.images[0];
          return (
            <div
              key={property.id}
              className="p-4 rounded-[12px]"
              style={{
                background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }}
            >
              <div className="flex gap-3 mb-3">
                <div
                  className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0"
                  style={{ backgroundColor: '#1a1c1a' }}
                >
                  {primaryImage ? (
                    <img
                      src={primaryImage.url}
                      alt={property.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#595959" strokeWidth="1.5">
                        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                      </svg>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3
                        className="text-white truncate"
                        style={{
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                          fontWeight: 500,
                        }}
                      >
                        {property.title}
                      </h3>
                      <p
                        className="text-[#9CA3AF] text-sm"
                        style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                      >
                        {property.city}
                      </p>
                    </div>
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-medium flex-shrink-0"
                      style={{
                        background: property.status === 'published' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                        color: property.status === 'published' ? '#22C55E' : '#F59E0B',
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      }}
                    >
                      {property.status === 'published' ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <p
                    className="text-[#A2FE00] font-semibold mt-1"
                    style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                  >
                    {formatPrice(property.price, property.price_type)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-3 border-t border-[#212922]">
                <Link
                  href={`/real-estate/${property.id}`}
                  className="flex-1 py-2 rounded-lg text-center text-sm hover:bg-white/5 transition-colors text-[#D1D5DB]"
                  style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                >
                  View
                </Link>
                <Link
                  href={`/admin/real-estate/${property.id}/edit`}
                  className="flex-1 py-2 rounded-lg text-center text-sm hover:bg-white/5 transition-colors text-[#D1D5DB]"
                  style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                >
                  Edit
                </Link>
                <button
                  onClick={() => handleDelete(property.id)}
                  className="flex-1 py-2 rounded-lg text-center text-sm hover:bg-red-500/10 transition-colors text-red-400"
                  style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                >
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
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
              Delete Property
            </h3>
            <p
              className="text-[#9CA3AF] mb-6"
              style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
            >
              Are you sure you want to delete this property? This action cannot be undone.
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
                onClick={confirmDelete}
                className="flex-1 py-2.5 rounded-lg text-white bg-red-600 hover:bg-red-700 transition-colors"
                style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
              >
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}
