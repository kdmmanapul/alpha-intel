'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthContext } from '@/app/components/auth/AuthProvider';
import type { Article } from '@/lib/types/article';
import ArticleImagePlaceholder from '@/app/components/ArticleImagePlaceholder';

export default function ManageArticlesPage() {
  const router = useRouter();
  const { loading: authLoading, isAdminOrSuperOrSuper } = useAuthContext();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all');

  useEffect(() => {
    if (!authLoading && !isAdminOrSuper) {
      router.push('/demo');
    }
  }, [authLoading, isAdminOrSuper, router]);

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const params = new URLSearchParams();
        if (filter !== 'all') {
          params.set('status', filter);
        } else {
          params.set('status', 'all');
        }
        const response = await fetch(`/api/articles?${params}`);
        if (response.ok) {
          const data = await response.json();
          setArticles(data);
        }
      } catch (error) {
        console.error('Failed to fetch articles:', error);
      } finally {
        setLoading(false);
      }
    };

    if (isAdminOrSuper) {
      fetchArticles();
    }
  }, [isAdminOrSuper, filter]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this article?')) return;

    try {
      const response = await fetch(`/api/articles/${id}`, { method: 'DELETE' });
      if (response.ok) {
        setArticles(articles.filter((a) => a.id !== id));
      } else {
        alert('Failed to delete article');
      }
    } catch {
      alert('Failed to delete article');
    }
  };

  const handleToggleStatus = async (article: Article) => {
    const newStatus = article.status === 'published' ? 'draft' : 'published';
    try {
      const response = await fetch(`/api/articles/${article.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (response.ok) {
        setArticles(articles.map((a) =>
          a.id === article.id ? { ...a, status: newStatus } : a
        ));
      } else {
        alert('Failed to update article status');
      }
    } catch {
      alert('Failed to update article status');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#141614' }}>
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (!isAdminOrSuper) {
    return null;
  }

  return (
    <div className="min-h-screen lg:p-[30px]" style={{ backgroundColor: '#141614' }}>
      <div className="container mx-auto max-w-[1200px] px-5 lg:px-0">
        <div className="flex items-center justify-between mb-8">
          <h1
            className="text-[#F3F4F6] text-3xl"
            style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif', fontWeight: 700 }}
          >
            Manage Articles
          </h1>
          <Link
            href="/article/create"
            className="px-4 py-2 rounded-lg text-black font-medium text-sm transition-colors flex items-center gap-2"
            style={{
              background: 'linear-gradient(90deg, #008B01 0%, #9BF401 100%)',
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Create Article
          </Link>
        </div>

        <div className="flex gap-2 mb-6">
          {(['all', 'published', 'draft'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className="px-4 py-2 rounded-lg text-sm capitalize transition-colors"
              style={{
                backgroundColor: filter === status ? '#A2FE00' : 'rgba(255, 255, 255, 0.1)',
                color: filter === status ? '#090B09' : '#F3F4F6',
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              }}
            >
              {status}
            </button>
          ))}
        </div>

        {articles.length === 0 ? (
          <div
            className="text-center py-12 rounded-lg"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
          >
            <p className="text-[#9CA3AF]" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
              No articles found. Create your first article!
            </p>
          </div>
        ) : (
          <div className="space-y-3 lg:space-y-4">
            {articles.map((article) => (
              <div
                key={article.id}
                className="p-3 lg:p-4 rounded-lg"
                style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
              >
                {/* Mobile Layout */}
                <div className="lg:hidden">
                  <div className="flex gap-3 mb-3">
                    <div className="w-[70px] h-[70px] rounded-lg overflow-hidden flex-shrink-0">
                      {article.image_url ? (
                        <img
                          src={article.image_url}
                          alt={article.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ArticleImagePlaceholder />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                        <span
                          className="px-1.5 py-0.5 rounded text-[10px]"
                          style={{
                            backgroundColor: article.status === 'published' ? 'rgba(162, 254, 0, 0.1)' : 'rgba(251, 191, 36, 0.1)',
                            border: `1px solid ${article.status === 'published' ? '#A2FE00' : '#fbbf24'}`,
                            color: article.status === 'published' ? '#A2FE00' : '#fbbf24',
                          }}
                        >
                          {article.status}
                        </span>
                        {article.is_featured && (
                          <span
                            className="px-1.5 py-0.5 rounded text-[10px]"
                            style={{
                              backgroundColor: 'rgba(139, 92, 246, 0.1)',
                              border: '1px solid #8b5cf6',
                              color: '#8b5cf6',
                            }}
                          >
                            Featured
                          </span>
                        )}
                        {article.is_trending && (
                          <span
                            className="px-1.5 py-0.5 rounded text-[10px]"
                            style={{
                              backgroundColor: 'rgba(245, 158, 11, 0.1)',
                              border: '1px solid #f59e0b',
                              color: '#f59e0b',
                            }}
                          >
                            Trending
                          </span>
                        )}
                      </div>
                      <h3
                        className="text-[#F3F4F6] text-sm leading-tight line-clamp-2"
                        style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif', fontWeight: 500 }}
                      >
                        {article.title}
                      </h3>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#9CA3AF] mb-3 px-0.5">
                    <div className="flex items-center gap-2">
                      {article.category && <span>{article.category}</span>}
                      <span>•</span>
                      <span>{formatDate(article.created_at)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 border-t border-white/10 pt-3">
                    <button
                      onClick={() => handleToggleStatus(article)}
                      className="flex-1 py-2 rounded-md text-xs font-medium transition-colors"
                      style={{
                        backgroundColor: article.status === 'draft' ? 'rgba(162, 254, 0, 0.1)' : 'rgba(255, 255, 255, 0.05)',
                        color: article.status === 'draft' ? '#A2FE00' : '#9CA3AF',
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      }}
                    >
                      {article.status === 'draft' ? 'Publish' : 'Unpublish'}
                    </button>
                    <Link
                      href={`/article/${article.id}`}
                      className="flex-1 py-2 rounded-md text-xs font-medium text-center text-[#9CA3AF] transition-colors"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      }}
                    >
                      View
                    </Link>
                    <Link
                      href={`/article/${article.id}/edit`}
                      className="flex-1 py-2 rounded-md text-xs font-medium text-center text-[#9CA3AF] transition-colors"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      }}
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(article.id)}
                      className="py-2 px-3 rounded-md text-xs font-medium text-[#ef4444] transition-colors"
                      style={{
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {/* Desktop Layout */}
                <div className="hidden lg:flex items-center justify-between">
                  <div className="flex items-center gap-4 flex-1 min-w-0 mr-4">
                    <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                      {article.image_url ? (
                        <img
                          src={article.image_url}
                          alt={article.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ArticleImagePlaceholder />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <h3
                          className="text-[#F3F4F6] text-lg truncate"
                          style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif', fontWeight: 500 }}
                        >
                          {article.title}
                        </h3>
                        <span
                          className="px-2 py-0.5 rounded text-xs flex-shrink-0"
                          style={{
                            backgroundColor: article.status === 'published' ? 'rgba(162, 254, 0, 0.1)' : 'rgba(251, 191, 36, 0.1)',
                            border: `1px solid ${article.status === 'published' ? '#A2FE00' : '#fbbf24'}`,
                            color: article.status === 'published' ? '#A2FE00' : '#fbbf24',
                          }}
                        >
                          {article.status}
                        </span>
                        {article.is_featured && (
                          <span
                            className="px-2 py-0.5 rounded text-xs flex-shrink-0"
                            style={{
                              backgroundColor: 'rgba(139, 92, 246, 0.1)',
                              border: '1px solid #8b5cf6',
                              color: '#8b5cf6',
                            }}
                          >
                            Featured
                          </span>
                        )}
                        {article.is_trending && (
                          <span
                            className="px-2 py-0.5 rounded text-xs flex-shrink-0"
                            style={{
                              backgroundColor: 'rgba(245, 158, 11, 0.1)',
                              border: '1px solid #f59e0b',
                              color: '#f59e0b',
                            }}
                          >
                            Trending
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-[#9CA3AF]">
                        {article.category && <span>{article.category}</span>}
                        <span>{formatDate(article.created_at)}</span>
                        {article.author_name && <span>by {article.author_name}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      onClick={() => handleToggleStatus(article)}
                      className="px-3 py-1.5 rounded text-sm transition-colors hover:bg-white/10"
                      style={{
                        color: article.status === 'draft' ? '#A2FE00' : '#9CA3AF',
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      }}
                    >
                      {article.status === 'draft' ? 'Publish' : 'Unpublish'}
                    </button>
                    <span className="text-[#595959]">·</span>
                    <Link
                      href={`/article/${article.id}`}
                      className="px-3 py-1.5 rounded text-sm text-[#9CA3AF] hover:bg-white/10 transition-colors"
                      style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                    >
                      View
                    </Link>
                    <span className="text-[#595959]">·</span>
                    <Link
                      href={`/article/${article.id}/edit`}
                      className="px-3 py-1.5 rounded text-sm text-[#9CA3AF] hover:bg-white/10 transition-colors"
                      style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                    >
                      Edit
                    </Link>
                    <span className="text-[#595959]">·</span>
                    <button
                      onClick={() => handleDelete(article.id)}
                      className="px-3 py-1.5 rounded text-sm text-[#ef4444] hover:bg-red-500/10 transition-colors"
                      style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
