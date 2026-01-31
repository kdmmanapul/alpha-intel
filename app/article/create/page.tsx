'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import ArticleForm from '@/app/components/ArticleForm';
import { useAuthContext } from '@/app/components/auth/AuthProvider';

export default function CreateArticlePage() {
  const router = useRouter();
  const { loading, isAdminOrSuperOrSuper } = useAuthContext();

  useEffect(() => {
    if (!loading && !isAdminOrSuper) {
      router.push('/demo');
    }
  }, [loading, isAdminOrSuper, router]);

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: '#141614' }}
      >
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (!isAdminOrSuper) {
    return null;
  }

  return (
    <div className="min-h-screen lg:p-[30px]" style={{ backgroundColor: '#141614' }}>
      <div className="container mx-auto max-w-[900px] px-5 lg:px-0">
        <div className="mb-6">
          <Link
            href="/demo"
            className="inline-flex items-center gap-2 text-[#9CA3AF] hover:text-white transition-colors"
            style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M15 18l-6-6 6-6" />
            </svg>
            Back to articles
          </Link>
        </div>

        <h1
          className="text-[#F3F4F6] text-3xl mb-8"
          style={{
            fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
            fontWeight: 700,
          }}
        >
          Create New Article
        </h1>

        <div
          className="rounded-[10px] p-6"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            backdropFilter: 'blur(15px)',
          }}
        >
          <ArticleForm />
        </div>
      </div>
    </div>
  );
}
