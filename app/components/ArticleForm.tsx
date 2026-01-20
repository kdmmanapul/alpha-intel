'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { Article, ArticleFormData } from '@/lib/types/article';

interface ArticleFormProps {
  article?: Article;
  isEdit?: boolean;
}

const categories = [
  'News',
  'News - Breaking News',
  'Trending',
  'Altcoins',
  'Technology',
  'Web3',
  'Regulation',
  'AI',
];

export default function ArticleForm({ article, isEdit = false }: ArticleFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<ArticleFormData>({
    title: article?.title || '',
    content: article?.content || '',
    excerpt: article?.excerpt || '',
    category: article?.category || '',
    image_url: article?.image_url || '',
    status: article?.status || 'draft',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const url = isEdit ? `/api/articles/${article?.id}` : '/api/articles';
      const method = isEdit ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to save article');
      }

      const savedArticle = await response.json();
      router.push(`/article/${savedArticle.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save article');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
  };

  const selectStyle = {
    ...inputStyle,
    appearance: 'none' as const,
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%239CA3AF' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 16px center',
    backgroundSize: '16px',
    paddingRight: '48px',
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div
          className="p-4 rounded-lg text-red-400 text-sm"
          style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)' }}
        >
          {error}
        </div>
      )}

      <div>
        <label className="block text-[#9CA3AF] text-sm mb-2" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
          Title *
        </label>
        <input
          type="text"
          required
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          className="w-full px-4 py-3 rounded-lg text-white placeholder-[#595959] focus:outline-none focus:ring-2 focus:ring-[#A2FE00]"
          style={inputStyle}
          placeholder="Enter article title"
        />
      </div>

      <div>
        <label className="block text-[#9CA3AF] text-sm mb-2" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
          Excerpt
        </label>
        <textarea
          value={formData.excerpt}
          onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
          className="w-full px-4 py-3 rounded-lg text-white placeholder-[#595959] focus:outline-none focus:ring-2 focus:ring-[#A2FE00] resize-none"
          style={inputStyle}
          placeholder="Brief summary of the article"
          rows={2}
        />
      </div>

      <div>
        <label className="block text-[#9CA3AF] text-sm mb-2" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
          Content *
        </label>
        <textarea
          required
          value={formData.content}
          onChange={(e) => setFormData({ ...formData, content: e.target.value })}
          className="w-full px-4 py-3 rounded-lg text-white placeholder-[#595959] focus:outline-none focus:ring-2 focus:ring-[#A2FE00] resize-none"
          style={inputStyle}
          placeholder="Write your article content here..."
          rows={12}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-[#9CA3AF] text-sm mb-2" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
            Category
          </label>
          <select
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            className="w-full px-4 py-3 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#A2FE00] cursor-pointer"
            style={selectStyle}
          >
            <option value="" className="text-black">Select a category</option>
            {categories.map((cat) => (
              <option key={cat} value={cat} className="text-black">
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[#9CA3AF] text-sm mb-2" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
            Status
          </label>
          <select
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as 'draft' | 'published' })}
            className="w-full px-4 py-3 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#A2FE00] cursor-pointer"
            style={selectStyle}
          >
            <option value="draft" className="text-black">Draft</option>
            <option value="published" className="text-black">Published</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-[#9CA3AF] text-sm mb-2" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
          Image URL
        </label>
        <input
          type="url"
          value={formData.image_url}
          onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
          className="w-full px-4 py-3 rounded-lg text-white placeholder-[#595959] focus:outline-none focus:ring-2 focus:ring-[#A2FE00]"
          style={inputStyle}
          placeholder="https://example.com/image.jpg"
        />
      </div>

      <div className="flex items-center gap-4 pt-4">
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 rounded-lg text-black font-medium text-sm transition-colors disabled:opacity-50"
          style={{
            background: 'linear-gradient(90deg, #008B01 0%, #9BF401 100%)',
            fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
          }}
        >
          {loading ? 'Saving...' : isEdit ? 'Update Article' : 'Create Article'}
        </button>
        <Link
          href={isEdit && article ? `/article/${article.id}` : '/demo'}
          className="px-6 py-3 rounded-lg text-[#9CA3AF] text-sm hover:text-white transition-colors"
          style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
