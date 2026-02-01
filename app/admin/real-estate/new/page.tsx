'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthContext } from '@/app/components/auth/AuthProvider';
import PropertyForm from '../components/PropertyForm';

export default function NewPropertyPage() {
  const router = useRouter();
  const { isAdmin, loading: authLoading } = useAuthContext();

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
    }
  }, [authLoading, isAdmin, router]);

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
              className="text-[#D1D5DB]"
              style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
            >
              New Property
            </span>
          </div>
          <h1
            className="text-white text-2xl lg:text-3xl"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              fontWeight: 700,
            }}
          >
            Add New Property
          </h1>
        </div>

        {/* Form */}
        <div className="px-5 lg:px-0">
          <PropertyForm />
        </div>
      </div>
    </div>
  );
}
