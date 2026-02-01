'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PROPERTY_TYPES, PRICE_TYPES } from '@/lib/types/property';

export interface FilterState {
  propertyType: string;
  priceType: string;
  priceMin: number | null;
  priceMax: number | null;
  bedroomsMin: number | null;
  bedroomsMax: number | null;
  bathroomsMin: number | null;
  bathroomsMax: number | null;
  floorAreaMin: number | null;
  floorAreaMax: number | null;
  lotAreaMin: number | null;
  lotAreaMax: number | null;
  city: string;
}

export const DEFAULT_FILTERS: FilterState = {
  propertyType: 'all',
  priceType: 'all',
  priceMin: null,
  priceMax: null,
  bedroomsMin: null,
  bedroomsMax: null,
  bathroomsMin: null,
  bathroomsMax: null,
  floorAreaMin: null,
  floorAreaMax: null,
  lotAreaMin: null,
  lotAreaMax: null,
  city: '',
};

interface PropertyFiltersProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  availableCities?: string[];
}

export default function PropertyFilters({ filters, onChange, availableCities = [] }: PropertyFiltersProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const updateFilter = <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    onChange({ ...filters, [key]: value });
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.propertyType !== 'all') count++;
    if (filters.priceType !== 'all') count++;
    if (filters.priceMin !== null || filters.priceMax !== null) count++;
    if (filters.bedroomsMin !== null || filters.bedroomsMax !== null) count++;
    if (filters.bathroomsMin !== null || filters.bathroomsMax !== null) count++;
    if (filters.floorAreaMin !== null || filters.floorAreaMax !== null) count++;
    if (filters.lotAreaMin !== null || filters.lotAreaMax !== null) count++;
    if (filters.city) count++;
    return count;
  }, [filters]);

  const clearAllFilters = () => {
    onChange(DEFAULT_FILTERS);
  };

  const selectStyle = {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    color: '#D1D5DB',
    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239CA3AF' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 10px center',
    appearance: 'none' as const,
    WebkitAppearance: 'none' as const,
    paddingRight: '32px',
  };

  return (
    <div className="mb-6">
      {/* Quick Filters Row */}
      <div className="flex flex-wrap gap-3 items-center">
        {/* Property Type */}
        <select
          value={filters.propertyType}
          onChange={(e) => updateFilter('propertyType', e.target.value)}
          className="px-3 py-2 rounded-lg text-sm outline-none cursor-pointer"
          style={selectStyle}
        >
          <option value="all" style={{ background: '#1a1c1a' }}>All Types</option>
          {PROPERTY_TYPES.map((type) => (
            <option key={type.id} value={type.id} style={{ background: '#1a1c1a' }}>
              {type.label}
            </option>
          ))}
        </select>

        {/* Price Type */}
        <select
          value={filters.priceType}
          onChange={(e) => updateFilter('priceType', e.target.value)}
          className="px-3 py-2 rounded-lg text-sm outline-none cursor-pointer"
          style={selectStyle}
        >
          <option value="all" style={{ background: '#1a1c1a' }}>Buy & Rent</option>
          {PRICE_TYPES.map((type) => (
            <option key={type.id} value={type.id} style={{ background: '#1a1c1a' }}>
              {type.label}
            </option>
          ))}
        </select>

        {/* City Filter */}
        {availableCities.length > 0 && (
          <select
            value={filters.city}
            onChange={(e) => updateFilter('city', e.target.value)}
            className="px-3 py-2 rounded-lg text-sm outline-none cursor-pointer"
            style={selectStyle}
          >
            <option value="" style={{ background: '#1a1c1a' }}>All Locations</option>
            {availableCities.map((city) => (
              <option key={city} value={city} style={{ background: '#1a1c1a' }}>
                {city}
              </option>
            ))}
          </select>
        )}

        {/* More Filters Button */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
            borderColor: isExpanded ? 'rgba(162, 254, 0, 0.5)' : 'rgba(255, 255, 255, 0.1)',
            color: isExpanded ? '#A2FE00' : '#D1D5DB',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 3v18M3 12h18" style={{ display: isExpanded ? 'none' : 'block' }} />
            <path d="M3 12h18" style={{ display: isExpanded ? 'block' : 'none' }} />
          </svg>
          More Filters
          {activeFilterCount > 0 && (
            <span
              className="px-1.5 py-0.5 rounded-full text-xs"
              style={{
                background: 'linear-gradient(135deg, rgba(0, 139, 1, 1) 0%, rgba(162, 254, 0, 1) 100%)',
                color: '#090B09',
                fontWeight: 600,
              }}
            >
              {activeFilterCount}
            </span>
          )}
        </button>

        {/* Clear All */}
        {activeFilterCount > 0 && (
          <button
            onClick={clearAllFilters}
            className="px-3 py-2 rounded-lg text-sm text-[#9CA3AF] hover:text-white transition-colors"
            style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
          >
            Clear All
          </button>
        )}
      </div>

      {/* Expanded Filters Panel */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div
              className="mt-4 p-5 rounded-xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
              style={{
                background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.02) 100%)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }}
            >
              {/* Price Range */}
              <RangeFilter
                label="Price (₱)"
                minValue={filters.priceMin}
                maxValue={filters.priceMax}
                onMinChange={(v) => updateFilter('priceMin', v)}
                onMaxChange={(v) => updateFilter('priceMax', v)}
                minPlaceholder="Min"
                maxPlaceholder="Max"
                formatDisplay={(v) => `₱${(v / 1000000).toFixed(1)}M`}
              />

              {/* Bedrooms */}
              <RangeFilter
                label="Bedrooms"
                minValue={filters.bedroomsMin}
                maxValue={filters.bedroomsMax}
                onMinChange={(v) => updateFilter('bedroomsMin', v)}
                onMaxChange={(v) => updateFilter('bedroomsMax', v)}
                minPlaceholder="Min"
                maxPlaceholder="Max"
                step={1}
              />

              {/* Bathrooms */}
              <RangeFilter
                label="Bathrooms"
                minValue={filters.bathroomsMin}
                maxValue={filters.bathroomsMax}
                onMinChange={(v) => updateFilter('bathroomsMin', v)}
                onMaxChange={(v) => updateFilter('bathroomsMax', v)}
                minPlaceholder="Min"
                maxPlaceholder="Max"
                step={1}
              />

              {/* Floor Area */}
              <RangeFilter
                label="Floor Area (sqm)"
                minValue={filters.floorAreaMin}
                maxValue={filters.floorAreaMax}
                onMinChange={(v) => updateFilter('floorAreaMin', v)}
                onMaxChange={(v) => updateFilter('floorAreaMax', v)}
                minPlaceholder="Min"
                maxPlaceholder="Max"
              />

              {/* Lot Area */}
              <RangeFilter
                label="Lot Area (sqm)"
                minValue={filters.lotAreaMin}
                maxValue={filters.lotAreaMax}
                onMinChange={(v) => updateFilter('lotAreaMin', v)}
                onMaxChange={(v) => updateFilter('lotAreaMax', v)}
                minPlaceholder="Min"
                maxPlaceholder="Max"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Filter Tags */}
      <ActiveFilterTags filters={filters} onChange={onChange} />
    </div>
  );
}

interface RangeFilterProps {
  label: string;
  minValue: number | null;
  maxValue: number | null;
  onMinChange: (value: number | null) => void;
  onMaxChange: (value: number | null) => void;
  minPlaceholder?: string;
  maxPlaceholder?: string;
  step?: number;
  formatDisplay?: (value: number) => string;
}

function RangeFilter({
  label,
  minValue,
  maxValue,
  onMinChange,
  onMaxChange,
  minPlaceholder = 'Min',
  maxPlaceholder = 'Max',
  step = 1,
}: RangeFilterProps) {
  const inputStyle = {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    color: '#F3F4F6',
    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
  };

  return (
    <div>
      <label
        className="block text-sm mb-2"
        style={{ color: '#9CA3AF', fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
      >
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          type="number"
          value={minValue ?? ''}
          onChange={(e) => onMinChange(e.target.value ? Number(e.target.value) : null)}
          placeholder={minPlaceholder}
          step={step}
          min={0}
          className="flex-1 px-3 py-2 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#A2FE00]/30"
          style={inputStyle}
        />
        <span className="text-[#595959]">—</span>
        <input
          type="number"
          value={maxValue ?? ''}
          onChange={(e) => onMaxChange(e.target.value ? Number(e.target.value) : null)}
          placeholder={maxPlaceholder}
          step={step}
          min={0}
          className="flex-1 px-3 py-2 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#A2FE00]/30"
          style={inputStyle}
        />
      </div>
    </div>
  );
}

interface ActiveFilterTagsProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
}

function ActiveFilterTags({ filters, onChange }: ActiveFilterTagsProps) {
  const tags: { label: string; onRemove: () => void }[] = [];

  if (filters.propertyType !== 'all') {
    const type = PROPERTY_TYPES.find((t) => t.id === filters.propertyType);
    tags.push({
      label: `Type: ${type?.label || filters.propertyType}`,
      onRemove: () => onChange({ ...filters, propertyType: 'all' }),
    });
  }

  if (filters.priceType !== 'all') {
    const type = PRICE_TYPES.find((t) => t.id === filters.priceType);
    tags.push({
      label: type?.label || filters.priceType,
      onRemove: () => onChange({ ...filters, priceType: 'all' }),
    });
  }

  if (filters.city) {
    tags.push({
      label: `Location: ${filters.city}`,
      onRemove: () => onChange({ ...filters, city: '' }),
    });
  }

  if (filters.priceMin !== null || filters.priceMax !== null) {
    const min = filters.priceMin ? `₱${(filters.priceMin / 1000000).toFixed(1)}M` : '';
    const max = filters.priceMax ? `₱${(filters.priceMax / 1000000).toFixed(1)}M` : '';
    tags.push({
      label: `Price: ${min || '0'}${max ? ` - ${max}` : '+'}`,
      onRemove: () => onChange({ ...filters, priceMin: null, priceMax: null }),
    });
  }

  if (filters.bedroomsMin !== null || filters.bedroomsMax !== null) {
    const min = filters.bedroomsMin ?? 0;
    const max = filters.bedroomsMax;
    tags.push({
      label: `Beds: ${min}${max !== null ? ` - ${max}` : '+'}`,
      onRemove: () => onChange({ ...filters, bedroomsMin: null, bedroomsMax: null }),
    });
  }

  if (filters.bathroomsMin !== null || filters.bathroomsMax !== null) {
    const min = filters.bathroomsMin ?? 0;
    const max = filters.bathroomsMax;
    tags.push({
      label: `Baths: ${min}${max !== null ? ` - ${max}` : '+'}`,
      onRemove: () => onChange({ ...filters, bathroomsMin: null, bathroomsMax: null }),
    });
  }

  if (filters.floorAreaMin !== null || filters.floorAreaMax !== null) {
    const min = filters.floorAreaMin ?? 0;
    const max = filters.floorAreaMax;
    tags.push({
      label: `Floor: ${min}${max !== null ? ` - ${max}` : '+'} sqm`,
      onRemove: () => onChange({ ...filters, floorAreaMin: null, floorAreaMax: null }),
    });
  }

  if (filters.lotAreaMin !== null || filters.lotAreaMax !== null) {
    const min = filters.lotAreaMin ?? 0;
    const max = filters.lotAreaMax;
    tags.push({
      label: `Lot: ${min}${max !== null ? ` - ${max}` : '+'} sqm`,
      onRemove: () => onChange({ ...filters, lotAreaMin: null, lotAreaMax: null }),
    });
  }

  if (tags.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 mt-4">
      {tags.map((tag, index) => (
        <motion.div
          key={tag.label}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="px-3 py-1.5 rounded-full text-xs flex items-center gap-2"
          style={{
            background: 'rgba(162, 254, 0, 0.1)',
            border: '1px solid rgba(162, 254, 0, 0.3)',
            color: '#A2FE00',
            fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
          }}
        >
          {tag.label}
          <button
            onClick={tag.onRemove}
            className="hover:opacity-70 transition-opacity"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </motion.div>
      ))}
    </div>
  );
}
