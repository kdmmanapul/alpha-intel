'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthContext } from '@/app/components/auth/AuthProvider';
import PropertyForm from '../../components/PropertyForm';
import type { Property } from '@/lib/types/property';

export default function EditPropertyPage() {
  const params = useParams();
  const router = useRouter();
  const { isAdmin, loading: authLoading } = useAuthContext();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
    }
  }, [authLoading, isAdmin, router]);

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
      } catch (err) {
        setError('Failed to load property');
      } finally {
        setLoading(false);
      }
    };

    if (isAdmin) {
      fetchProperty();
    }
  }, [params.id, isAdmin]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#141614' }}>
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#141614' }}>
        <div className="text-center">
          <p className="text-red-400 text-lg mb-4">{error}</p>
          <Link
            href="/admin/real-estate"
            className="text-[#A2FE00] hover:underline"
            style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
          >
            Back to properties
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen lg:p-[30px]" style={{ backgroundColor: '#141614' }}>
      <div className="container mx-auto">
        {/* Header */}
        <div className="px-5 lg:px-0 mb-8">
          <div className="flex items-center gap-2 text-sm mb-4">
            <Link
              href="/admin/real-estate"
              className="text-[#9CA3AF] hover:text-[#A2FE00] transition-colors"
              style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
            >
              Manage Properties
            </Link>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#595959" strokeWidth="2">
              <path d="M9 18l6-6-6-6" />
            </svg>
            <span
              className="text-[#D1D5DB] truncate max-w-[200px]"
              style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
            >
              {property?.title || 'Edit Property'}
            </span>
          </div>
          <h1
            className="text-white text-2xl lg:text-3xl"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              fontWeight: 700,
            }}
          >
            Edit Property
          </h1>
        </div>

        {/* Form */}
        <div className="px-5 lg:px-0">
          {property && <PropertyForm property={property} isEdit />}
        </div>
      </div>
    </div>
  );
}
