'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import type { Property, PropertyFormData, Agent, PropertyImage } from '@/lib/types/property';
import { PROPERTY_TYPES, PRICE_TYPES, PROPERTY_AMENITIES } from '@/lib/types/property';

interface PropertyFormProps {
  property?: Property;
  isEdit?: boolean;
}

const STEPS = [
  { id: 1, label: 'Basic Info' },
  { id: 2, label: 'Pricing & Location' },
  { id: 3, label: 'Features & Amenities' },
  { id: 4, label: 'Media & Agent' },
];

export default function PropertyForm({ property, isEdit = false }: PropertyFormProps) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [agents, setAgents] = useState<Agent[]>([]);

  const [formData, setFormData] = useState<PropertyFormData>({
    title: property?.title || '',
    description: property?.description || '',
    property_type: property?.property_type || 'condo',
    status: property?.status || 'draft',
    is_featured: property?.is_featured || false,
    price: property?.price || 0,
    price_type: property?.price_type || 'for_sale',
    address: property?.address || '',
    city: property?.city || '',
    bedrooms: property?.bedrooms || 0,
    bathrooms: property?.bathrooms || 0,
    floor_area: property?.floor_area || 0,
    lot_area: property?.lot_area || 0,
    amenities: property?.amenities || [],
    images: property?.images || [],
    virtual_tour_url: property?.virtual_tour_url || '',
    agent_id: property?.agent_id || undefined,
  });

  useEffect(() => {
    const fetchAgents = async () => {
      try {
        const response = await fetch('/api/agents');
        if (response.ok) {
          const data = await response.json();
          setAgents(data);
        }
      } catch (error) {
        console.error('Failed to fetch agents:', error);
      }
    };
    fetchAgents();
  }, []);

  const updateField = <K extends keyof PropertyFormData>(field: K, value: PropertyFormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleAmenity = (amenity: string) => {
    setFormData((prev) => {
      const currentAmenities = prev.amenities || [];
      return {
        ...prev,
        amenities: currentAmenities.includes(amenity)
          ? currentAmenities.filter((a) => a !== amenity)
          : [...currentAmenities, amenity],
      };
    });
  };

  const addImage = (url: string) => {
    const currentImages = formData.images || [];
    const newImage: PropertyImage = {
      url,
      is_primary: currentImages.length === 0,
    };
    setFormData((prev) => ({ ...prev, images: [...currentImages, newImage] }));
  };

  const removeImage = (index: number) => {
    setFormData((prev) => {
      const currentImages = prev.images || [];
      const images = currentImages.filter((_, i) => i !== index);
      if (images.length > 0 && !images.some((img) => img.is_primary)) {
        images[0].is_primary = true;
      }
      return { ...prev, images };
    });
  };

  const setPrimaryImage = (index: number) => {
    setFormData((prev) => {
      const currentImages = prev.images || [];
      const images = currentImages.map((img, i) => ({
        ...img,
        is_primary: i === index,
      }));
      return { ...prev, images };
    });
  };

  const canProceed = () => {
    // In edit mode, check all required fields regardless of current step
    if (isEdit) {
      return (
        formData.title.trim() &&
        formData.description.trim() &&
        formData.price > 0 &&
        formData.address.trim() &&
        formData.city.trim()
      );
    }

    // In create mode, validate current step
    switch (currentStep) {
      case 1:
        return formData.title.trim() && formData.description.trim();
      case 2:
        return formData.price > 0 && formData.address.trim() && formData.city.trim();
      case 3:
        return true;
      case 4:
        return true;
      default:
        return true;
    }
  };

  const handleSubmit = async () => {
    if (!canProceed()) return;

    setSubmitting(true);
    setError(null);

    try {
      const url = isEdit ? `/api/properties/${property?.id}` : '/api/properties';
      const method = isEdit ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to save property');
      }

      router.push('/admin/real-estate');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save property');
    } finally {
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

  return (
    <div className="max-w-3xl mx-auto">
      {/* Step Indicator */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {STEPS.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <button
                onClick={() => {
                  if (isEdit || step.id <= currentStep) {
                    setCurrentStep(step.id);
                  }
                }}
                disabled={!isEdit && step.id > currentStep}
                className="flex items-center gap-1.5 hover:opacity-80 transition-opacity"
                style={{ cursor: isEdit || step.id <= currentStep ? 'pointer' : 'not-allowed' }}
              >
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors"
                  style={{
                    background:
                      currentStep >= step.id
                        ? 'linear-gradient(135deg, rgba(0, 139, 1, 1) 0%, rgba(162, 254, 0, 1) 100%)'
                        : 'rgba(255, 255, 255, 0.08)',
                    color: currentStep >= step.id ? '#090B09' : '#9CA3AF',
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  }}
                >
                  {step.id}
                </div>
                <span
                  className="hidden lg:block text-sm"
                  style={{
                    color: currentStep >= step.id ? '#A2FE00' : '#9CA3AF',
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  }}
                >
                  {step.label}
                </span>
              </button>
              {index < STEPS.length - 1 && (
                <div
                  className="w-8 lg:w-16 h-0.5 mx-2"
                  style={{
                    background: currentStep > step.id ? '#A2FE00' : 'rgba(255, 255, 255, 0.1)',
                  }}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div
          className="mb-6 p-4 rounded-lg text-red-400"
          style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)' }}
        >
          {error}
        </div>
      )}

      {/* Form Steps */}
      <div
        className="rounded-[12px] p-6 lg:p-8"
        style={{
          background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <AnimatePresence mode="wait">
          {currentStep === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <h2 className="text-white text-xl font-semibold mb-6" style={labelStyle}>
                Basic Information
              </h2>

              <div>
                <label className="block text-sm mb-2" style={labelStyle}>
                  Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="e.g., Modern 3-Bedroom Condo in Makati"
                  className="w-full px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50"
                  style={inputStyle}
                />
              </div>

              <div>
                <label className="block text-sm mb-2" style={labelStyle}>
                  Description *
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  placeholder="Describe the property..."
                  rows={5}
                  className="w-full px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50 resize-none"
                  style={inputStyle}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm mb-2" style={labelStyle}>
                    Property Type
                  </label>
                  <select
                    value={formData.property_type}
                    onChange={(e) => updateField('property_type', e.target.value as PropertyFormData['property_type'])}
                    className="w-full px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50"
                    style={inputStyle}
                  >
                    {PROPERTY_TYPES.map((type) => (
                      <option key={type.id} value={type.id} style={{ background: '#1a1c1a' }}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm mb-2" style={labelStyle}>
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => updateField('status', e.target.value as 'draft' | 'published')}
                    className="w-full px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50"
                    style={inputStyle}
                  >
                    <option value="draft" style={{ background: '#1a1c1a' }}>Draft</option>
                    <option value="published" style={{ background: '#1a1c1a' }}>Published</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => updateField('is_featured', !formData.is_featured)}
                  className="relative w-12 h-6 rounded-full transition-colors"
                  style={{
                    background: formData.is_featured ? '#A2FE00' : 'rgba(255, 255, 255, 0.2)',
                  }}
                >
                  <span
                    className="absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform"
                    style={{ transform: formData.is_featured ? 'translateX(24px)' : 'translateX(0)' }}
                  />
                </button>
                <label className="text-sm" style={labelStyle}>
                  Featured Property
                </label>
              </div>
            </motion.div>
          )}

          {currentStep === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <h2 className="text-white text-xl font-semibold mb-6" style={labelStyle}>
                Pricing & Location
              </h2>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm mb-2" style={labelStyle}>
                    Price (PHP) *
                  </label>
                  <input
                    type="number"
                    value={formData.price || ''}
                    onChange={(e) => updateField('price', parseFloat(e.target.value) || 0)}
                    placeholder="e.g., 5500000"
                    className="w-full px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50"
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label className="block text-sm mb-2" style={labelStyle}>
                    Price Type
                  </label>
                  <select
                    value={formData.price_type}
                    onChange={(e) => updateField('price_type', e.target.value as 'for_sale' | 'for_rent')}
                    className="w-full px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50"
                    style={inputStyle}
                  >
                    {PRICE_TYPES.map((type) => (
                      <option key={type.id} value={type.id} style={{ background: '#1a1c1a' }}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm mb-2" style={labelStyle}>
                  Address *
                </label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => updateField('address', e.target.value)}
                  placeholder="e.g., 123 Main Street, Makati City"
                  className="w-full px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50"
                  style={inputStyle}
                />
              </div>

              <div>
                <label className="block text-sm mb-2" style={labelStyle}>
                  City *
                </label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  placeholder="e.g., Makati"
                  className="w-full px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50"
                  style={inputStyle}
                />
              </div>
            </motion.div>
          )}

          {currentStep === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <h2 className="text-white text-xl font-semibold mb-6" style={labelStyle}>
                Features & Amenities
              </h2>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm mb-2" style={labelStyle}>
                    Bedrooms
                  </label>
                  <input
                    type="number"
                    value={formData.bedrooms || 0}
                    onChange={(e) => updateField('bedrooms', parseInt(e.target.value) || 0)}
                    min="0"
                    max="20"
                    className="w-full px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50"
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label className="block text-sm mb-2" style={labelStyle}>
                    Bathrooms
                  </label>
                  <input
                    type="number"
                    value={formData.bathrooms || 0}
                    onChange={(e) => updateField('bathrooms', parseInt(e.target.value) || 0)}
                    min="0"
                    max="20"
                    className="w-full px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50"
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label className="block text-sm mb-2" style={labelStyle}>
                    Floor Area (sqm)
                  </label>
                  <input
                    type="number"
                    value={formData.floor_area || ''}
                    onChange={(e) => updateField('floor_area', parseFloat(e.target.value) || 0)}
                    min="0"
                    className="w-full px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50"
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label className="block text-sm mb-2" style={labelStyle}>
                    Lot Area (sqm)
                  </label>
                  <input
                    type="number"
                    value={formData.lot_area || ''}
                    onChange={(e) => updateField('lot_area', parseFloat(e.target.value) || 0)}
                    min="0"
                    className="w-full px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm mb-3" style={labelStyle}>
                  Amenities
                </label>
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                  {PROPERTY_AMENITIES.map((amenity) => (
                    <button
                      key={amenity}
                      type="button"
                      onClick={() => toggleAmenity(amenity)}
                      className="px-4 py-2.5 rounded-lg text-left text-sm transition-colors"
                      style={{
                        background: (formData.amenities || []).includes(amenity)
                          ? 'rgba(162, 254, 0, 0.15)'
                          : 'rgba(255, 255, 255, 0.05)',
                        border: (formData.amenities || []).includes(amenity)
                          ? '1px solid rgba(162, 254, 0, 0.5)'
                          : '1px solid rgba(255, 255, 255, 0.08)',
                        color: (formData.amenities || []).includes(amenity) ? '#A2FE00' : '#D1D5DB',
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      }}
                    >
                      {amenity}
                    </button>
                  ))}
                </div>

                {/* Custom amenities */}
                <div className="mt-4">
                  <CustomAmenityInput
                    onAdd={(amenity) => {
                      if (!formData.amenities?.includes(amenity)) {
                        toggleAmenity(amenity);
                      }
                    }}
                  />
                  {/* Show custom amenities (ones not in predefined list) */}
                  {(formData.amenities || []).filter((a) => !(PROPERTY_AMENITIES as readonly string[]).includes(a)).length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {(formData.amenities || [])
                        .filter((a) => !(PROPERTY_AMENITIES as readonly string[]).includes(a))
                        .map((amenity) => (
                          <div
                            key={amenity}
                            className="px-3 py-1.5 rounded-lg text-sm flex items-center gap-2"
                            style={{
                              background: 'rgba(162, 254, 0, 0.15)',
                              border: '1px solid rgba(162, 254, 0, 0.5)',
                              color: '#A2FE00',
                              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                            }}
                          >
                            {amenity}
                            <button
                              type="button"
                              onClick={() => toggleAmenity(amenity)}
                              className="hover:opacity-70"
                            >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M18 6L6 18M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {currentStep === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <h2 className="text-white text-xl font-semibold mb-6" style={labelStyle}>
                Media & Agent
              </h2>

              {/* Image URLs */}
              <div>
                <label className="block text-sm mb-2" style={labelStyle}>
                  Property Images
                </label>
                <div className="space-y-3">
                  {(formData.images || []).map((image, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-3 rounded-lg"
                      style={{ background: 'rgba(255, 255, 255, 0.05)' }}
                    >
                      <img
                        src={image.url}
                        alt="Property"
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm truncate">{image.url}</p>
                        {image.is_primary && (
                          <span className="text-[#A2FE00] text-xs">Primary Image</span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setPrimaryImage(index)}
                        className="p-2 rounded-lg transition-colors"
                        style={{
                          color: image.is_primary ? '#A2FE00' : '#9CA3AF',
                        }}
                        title="Set as primary"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill={image.is_primary ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="p-2 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                  <ImageUrlInput onAdd={addImage} />
                </div>
              </div>

              {/* Virtual Tour */}
              <div>
                <label className="block text-sm mb-2" style={labelStyle}>
                  Virtual Tour URL (YouTube/Vimeo)
                </label>
                <input
                  type="url"
                  value={formData.virtual_tour_url || ''}
                  onChange={(e) => updateField('virtual_tour_url', e.target.value)}
                  placeholder="e.g., https://www.youtube.com/watch?v=..."
                  className="w-full px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50"
                  style={inputStyle}
                />
              </div>

              {/* Agent Selection */}
              <div>
                <label className="block text-sm mb-2" style={labelStyle}>
                  Assign Agent (optional)
                </label>
                <select
                  value={formData.agent_id || ''}
                  onChange={(e) => updateField('agent_id', e.target.value || undefined)}
                  className="w-full px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50"
                  style={inputStyle}
                >
                  <option value="" style={{ background: '#1a1c1a' }}>No agent assigned</option>
                  {agents.map((agent) => (
                    <option key={agent.id} value={agent.id} style={{ background: '#1a1c1a' }}>
                      {agent.name} - {agent.email}
                    </option>
                  ))}
                </select>
                {agents.length === 0 && (
                  <p className="text-[#9CA3AF] text-sm mt-2">
                    No agents available.{' '}
                    <a href="/admin/agents" className="text-[#A2FE00] hover:underline">
                      Add an agent first
                    </a>
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-[#212922]">
          <div className="flex items-center gap-3">
            {/* Cancel Button */}
            <button
              type="button"
              onClick={() => router.push('/admin/real-estate')}
              className="px-4 py-2.5 rounded-lg text-sm"
              style={{
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#EF4444',
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              }}
            >
              Cancel
            </button>

            {/* Back Button */}
            {currentStep > 1 && (
              <button
                type="button"
                onClick={() => setCurrentStep((prev) => prev - 1)}
                className="px-4 py-2.5 rounded-lg text-sm"
                style={{
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#D1D5DB',
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                }}
              >
                Back
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Next Button - only show if not on last step */}
            {currentStep < 4 && !isEdit && (
              <button
                type="button"
                onClick={() => setCurrentStep((prev) => prev + 1)}
                disabled={!canProceed()}
                className="px-6 py-2.5 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  background: 'linear-gradient(135deg, rgba(0, 139, 1, 1) 0%, rgba(162, 254, 0, 1) 100%)',
                  color: '#090B09',
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontWeight: 500,
                }}
              >
                Next
              </button>
            )}

            {/* In edit mode: show both Next and Save on non-final steps */}
            {currentStep < 4 && isEdit && (
              <button
                type="button"
                onClick={() => setCurrentStep((prev) => prev + 1)}
                className="px-4 py-2.5 rounded-lg text-sm"
                style={{
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#D1D5DB',
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                }}
              >
                Next
              </button>
            )}

            {/* Save Button - always show in edit mode, only on step 4 in create mode */}
            {(isEdit || currentStep === 4) && (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!canProceed() || submitting}
                className="px-6 py-2.5 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                style={{
                  background: 'linear-gradient(135deg, rgba(0, 139, 1, 1) 0%, rgba(162, 254, 0, 1) 100%)',
                  color: '#090B09',
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontWeight: 500,
                }}
              >
                {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Property'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ImageUrlInput({ onAdd }: { onAdd: (url: string) => void }) {
  const [url, setUrl] = useState('');

  const handleAdd = () => {
    if (url.trim()) {
      onAdd(url.trim());
      setUrl('');
    }
  };

  return (
    <div className="flex gap-2">
      <input
        type="url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="Enter image URL..."
        className="flex-1 px-4 py-2.5 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50"
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.08)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          color: '#F3F4F6',
          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
        }}
        onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
      />
      <button
        type="button"
        onClick={handleAdd}
        disabled={!url.trim()}
        className="px-4 py-2.5 rounded-lg disabled:opacity-50"
        style={{
          background: 'rgba(162, 254, 0, 0.2)',
          border: '1px solid rgba(162, 254, 0, 0.5)',
          color: '#A2FE00',
          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
        }}
      >
        Add
      </button>
    </div>
  );
}

function CustomAmenityInput({ onAdd }: { onAdd: (amenity: string) => void }) {
  const [value, setValue] = useState('');

  const handleAdd = () => {
    if (value.trim()) {
      onAdd(value.trim());
      setValue('');
    }
  };

  return (
    <div className="flex gap-2">
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Add custom amenity..."
        className="flex-1 px-4 py-2.5 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50"
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.08)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          color: '#F3F4F6',
          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
        }}
        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAdd())}
      />
      <button
        type="button"
        onClick={handleAdd}
        disabled={!value.trim()}
        className="px-4 py-2.5 rounded-lg disabled:opacity-50"
        style={{
          background: 'rgba(162, 254, 0, 0.2)',
          border: '1px solid rgba(162, 254, 0, 0.5)',
          color: '#A2FE00',
          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
        }}
      >
        Add
      </button>
    </div>
  );
}
