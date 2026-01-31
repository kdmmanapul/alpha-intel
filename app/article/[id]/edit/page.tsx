'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import ArticleForm from '@/app/components/ArticleForm';
import { useAuthContext } from '@/app/components/auth/AuthProvider';
import type { Article } from '@/lib/types/article';

export default function EditArticlePage() {
  const params = useParams();
  const router = useRouter();
  const { loading: authLoading, isAdminOrSuperOrSuper } = useAuthContext();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !isAdminOrSuper) {
      router.push('/demo');
    }
  }, [authLoading, isAdminOrSuper, router]);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const response = await fetch(`/api/articles/${params.id}`);
        if (!response.ok) {
          setError('Article not found');
          return;
        }
        const data = await response.json();
        setArticle(data);
      } catch {
        setError('Failed to load article');
      } finally {
        setLoading(false);
      }
    };

    if (params.id && isAdminOrSuper) {
      fetchArticle();
    }
  }, [params.id, isAdminOrSuper]);

  if (authLoading || loading) {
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

  if (error || !article) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-4"
        style={{ backgroundColor: '#141614' }}
      >
        <div className="text-white text-xl">{error || 'Article not found'}</div>
        <Link
          href="/demo"
          className="text-[#A2FE00] hover:underline"
          style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
        >
          Back to articles
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen lg:p-[30px]" style={{ backgroundColor: '#141614' }}>
      <div className="container mx-auto max-w-[900px] px-5 lg:px-0">
        <div className="mb-6">
          <Link
            href={`/article/${article.id}`}
            className="inline-flex items-center gap-2 text-[#9CA3AF] hover:text-white transition-colors"
            style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M15 18l-6-6 6-6" />
            </svg>
            Back to article
          </Link>
        </div>

        <h1
          className="text-[#F3F4F6] text-3xl mb-8"
          style={{
            fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
            fontWeight: 700,
          }}
        >
          Edit Article
        </h1>

        <div
          className="rounded-[10px] p-6"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            backdropFilter: 'blur(15px)',
          }}
        >
          <ArticleForm article={article} isEdit />
        </div>
      </div>
    </div>
  );
}
