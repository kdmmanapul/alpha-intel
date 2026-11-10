'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import DOMPurify from 'dompurify';
import type { Article } from '@/lib/types/article';
import { useAuthContext } from '@/app/components/auth/AuthProvider';

function formatContent(text: string): string {
  if (!text) return '';
  const hasHtmlTags = /<[a-z][\s\S]*>/i.test(text);
  if (hasHtmlTags) return text;
  return text
    .split('\n\n')
    .map(paragraph => `<p>${paragraph.replace(/\n/g, '<br>')}</p>`)
    .join('');
}

function sanitizeContent(text: string): string {
  return DOMPurify.sanitize(formatContent(text), {
    USE_PROFILES: { html: true },
  });
}

export default function ArticlePage() {
  const params = useParams();
  const router = useRouter();
  const { isAdmin } = useAuthContext();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const response = await fetch(`/api/articles/${params.id}`);
        if (!response.ok) {
          if (response.status === 404) {
            setError('Article not found');
          } else {
            setError('Failed to load article');
          }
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

    if (params.id) {
      fetchArticle();
    }
  }, [params.id]);

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this article?')) return;

    setDeleting(true);
    try {
      const response = await fetch(`/api/articles/${params.id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        router.push('/demo');
      } else {
        alert('Failed to delete article');
      }
    } catch {
      alert('Failed to delete article');
    } finally {
      setDeleting(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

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

        {isAdmin && (
          <div className="flex gap-3 mb-6">
            <Link
              href={`/article/${article.id}/edit`}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              style={{
                backgroundColor: 'rgba(162, 254, 0, 0.1)',
                border: '1px solid #A2FE00',
                color: '#A2FE00',
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              }}
            >
              Edit Article
            </Link>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
              style={{
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid #ef4444',
                color: '#ef4444',
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              }}
            >
              {deleting ? 'Deleting...' : 'Delete Article'}
            </button>
          </div>
        )}

        <article>
          {article.category && (
            <div className="mb-3">
              <span
                className="text-[#BED8C2] text-sm"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontWeight: 400,
                  lineHeight: '1.71em',
                }}
              >
                {article.category}
              </span>
            </div>
          )}

          <h1
            className="text-[#F3F4F6] text-3xl lg:text-4xl mb-4"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              fontWeight: 700,
              lineHeight: '1.2em',
            }}
          >
            {article.title}
          </h1>

          <div className="flex items-center gap-4 mb-6 text-sm">
            <span className="text-[#9CA3AF]" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
              {formatDate(article.created_at)}
            </span>
            {article.author_name && (
              <>
                <span className="text-[#595959]">•</span>
                <span className="text-[#9CA3AF]" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
                  By {article.author_name}
                </span>
              </>
            )}
            {article.status === 'draft' && (
              <span
                className="px-2 py-1 rounded text-xs"
                style={{
                  backgroundColor: 'rgba(251, 191, 36, 0.1)',
                  border: '1px solid #fbbf24',
                  color: '#fbbf24',
                }}
              >
                Draft
              </span>
            )}
          </div>

          {article.image_url && (
            <div className="mb-8 rounded-[10px] overflow-hidden">
              <img
                src={article.image_url}
                alt={article.title}
                className="w-full h-auto max-h-[500px] object-cover"
              />
            </div>
          )}

          {article.excerpt && (
            <p
              className="text-[#BED8C2] text-lg mb-6 italic"
              style={{
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                lineHeight: '1.6em',
              }}
            >
              {article.excerpt}
            </p>
          )}

          <div
            className="article-content text-[#D1D5DB] max-w-none"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              fontSize: '16px',
              lineHeight: '1.8em',
            }}
            dangerouslySetInnerHTML={{ __html: sanitizeContent(article.content) }}
          />

          <style jsx global>{`
            .article-content h1 {
              font-size: 2em;
              font-weight: 700;
              margin-bottom: 0.5em;
              margin-top: 1em;
              color: #F3F4F6;
            }
            .article-content h2 {
              font-size: 1.5em;
              font-weight: 600;
              margin-bottom: 0.5em;
              margin-top: 1em;
              color: #F3F4F6;
            }
            .article-content h3 {
              font-size: 1.25em;
              font-weight: 600;
              margin-bottom: 0.5em;
              margin-top: 1em;
              color: #F3F4F6;
            }
            .article-content p {
              margin-bottom: 1em;
              line-height: 1.8;
              color: #D1D5DB;
            }
            .article-content ul,
            .article-content ol {
              padding-left: 1.5em;
              margin-bottom: 1em;
            }
            .article-content li {
              margin-bottom: 0.5em;
              color: #D1D5DB;
            }
            .article-content blockquote {
              border-left: 3px solid #A2FE00;
              padding-left: 1em;
              margin-left: 0;
              margin-bottom: 1em;
              color: #9CA3AF;
              font-style: italic;
            }
            .article-content code {
              background-color: rgba(255, 255, 255, 0.1);
              padding: 0.2em 0.4em;
              border-radius: 4px;
              font-family: monospace;
              font-size: 0.9em;
              color: #A2FE00;
            }
            .article-content pre {
              background-color: rgba(0, 0, 0, 0.3);
              padding: 1em;
              border-radius: 8px;
              margin-bottom: 1em;
              overflow-x: auto;
            }
            .article-content pre code {
              background-color: transparent;
              padding: 0;
              color: #D1D5DB;
            }
            .article-content a {
              color: #A2FE00;
              text-decoration: underline;
              cursor: pointer;
              transition: opacity 0.2s;
            }
            .article-content a:hover {
              opacity: 0.8;
            }
            .article-content strong {
              color: #F3F4F6;
              font-weight: 600;
            }
            .article-content em {
              font-style: italic;
            }
          `}</style>
        </article>
      </div>
    </div>
  );
}
