'use client';

import { useState, useRef, useCallback } from 'react';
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
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(article?.image_url || null);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<ArticleFormData>({
    title: article?.title || '',
    content: article?.content || '',
    excerpt: article?.excerpt || '',
    category: article?.category || '',
    image_url: article?.image_url || '',
    status: article?.status || 'draft',
    is_featured: article?.is_featured || false,
    is_trending: article?.is_trending || false,
  });

  const processImageFile = useCallback((file: File) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      setError('Invalid file type. Allowed: JPEG, PNG, WebP, GIF');
      return;
    }

    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      setError('File too large. Maximum size is 10MB');
      return;
    }

    setError(null);
    setImageFile(file);
    const objectUrl = URL.createObjectURL(file);
    setImagePreview(objectUrl);
  }, []);

  const handleImageSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processImageFile(file);
  }, [processImageFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      processImageFile(file);
    }
  }, [processImageFile]);

  const removeImage = useCallback(() => {
    setImageFile(null);
    setImagePreview(null);
    setFormData(prev => ({ ...prev, image_url: '' }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const uploadImage = async (file: File): Promise<string> => {
    setUploadProgress('Getting upload URL...');

    const signedUrlResponse = await fetch('/api/articles/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filename: file.name,
        contentType: file.type,
        fileSize: file.size,
      }),
    });

    if (!signedUrlResponse.ok) {
      const data = await signedUrlResponse.json();
      throw new Error(data.error || 'Failed to get upload URL');
    }

    const { signedUrl, filePath } = await signedUrlResponse.json();

    setUploadProgress('Uploading image...');

    const uploadResponse = await fetch(signedUrl, {
      method: 'PUT',
      headers: { 'Content-Type': file.type },
      body: file,
    });

    if (!uploadResponse.ok) {
      throw new Error('Failed to upload image');
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const publicUrl = `${supabaseUrl}/storage/v1/object/public/articles/${filePath}`;

    setUploadProgress(null);
    return publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      let imageUrl = formData.image_url;

      if (imageFile) {
        imageUrl = await uploadImage(imageFile);
      }

      const url = isEdit ? `/api/articles/${article?.id}` : '/api/articles';
      const method = isEdit ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, image_url: imageUrl }),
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
      setUploadProgress(null);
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
          Article Image
        </label>

        {imagePreview ? (
          <div className="space-y-3">
            <div
              className="relative w-full rounded-lg overflow-hidden"
              style={{ backgroundColor: '#2D2D2D', aspectRatio: '16/9' }}
            >
              <img
                src={imagePreview}
                alt="Article preview"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#9CA3AF] flex items-center gap-2">
                {imageFile ? (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                      <circle cx="8.5" cy="8.5" r="1.5" />
                      <polyline points="21 15 16 10 5 21" />
                    </svg>
                    {imageFile.name}
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-green-400">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                    <span className="text-green-400">Image uploaded</span>
                  </>
                )}
              </span>
              <button
                type="button"
                onClick={removeImage}
                className="text-sm text-red-400 hover:text-red-300 transition-colors"
              >
                Remove
              </button>
            </div>
          </div>
        ) : (
          <div
            className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all ${
              isDragging ? 'border-[#A2FE00] bg-[#A2FE00]/5' : 'hover:border-[#A2FE00]/50'
            }`}
            style={{ borderColor: isDragging ? '#A2FE00' : 'rgba(255, 255, 255, 0.2)' }}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={handleDragOver}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleImageSelect}
              className="hidden"
            />
            <svg
              className={`mx-auto mb-3 transition-colors ${isDragging ? 'text-[#A2FE00]' : 'text-[#9CA3AF]'}`}
              width="40"
              height="40"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
            <p className="text-[#F3F4F6] text-sm mb-1" style={{ fontFamily: 'var(--font-space-grotesk)' }}>
              {isDragging ? 'Drop image here' : 'Drag & drop or click to upload'}
            </p>
            <p className="text-[#9CA3AF] text-xs" style={{ fontFamily: 'var(--font-space-grotesk)' }}>
              JPEG, PNG, WebP, GIF up to 10MB
            </p>
          </div>
        )}

        {uploadProgress && (
          <div className="mt-2 text-sm text-[#A2FE00]" style={{ fontFamily: 'var(--font-space-grotesk)' }}>
            {uploadProgress}
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setFormData({ ...formData, is_featured: !formData.is_featured })}
          className="relative w-12 h-6 rounded-full transition-colors"
          style={{
            backgroundColor: formData.is_featured ? '#A2FE00' : 'rgba(255, 255, 255, 0.1)',
          }}
        >
          <span
            className="absolute top-1 w-4 h-4 rounded-full transition-all"
            style={{
              left: formData.is_featured ? '26px' : '4px',
              backgroundColor: formData.is_featured ? '#000' : '#9CA3AF',
            }}
          />
        </button>
        <label className="text-[#F3F4F6] text-sm" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
          Featured Article
        </label>
        {formData.is_featured && (
          <span className="text-xs text-[#A2FE00]" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
            This article will appear in the Featured Articles popup
          </span>
        )}
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setFormData({ ...formData, is_trending: !formData.is_trending })}
          className="relative w-12 h-6 rounded-full transition-colors"
          style={{
            backgroundColor: formData.is_trending ? '#f59e0b' : 'rgba(255, 255, 255, 0.1)',
          }}
        >
          <span
            className="absolute top-1 w-4 h-4 rounded-full transition-all"
            style={{
              left: formData.is_trending ? '26px' : '4px',
              backgroundColor: formData.is_trending ? '#000' : '#9CA3AF',
            }}
          />
        </button>
        <label className="text-[#F3F4F6] text-sm" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
          Mark as Trending
        </label>
        {formData.is_trending && (
          <span className="text-xs text-[#f59e0b]" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
            This article will appear in the Top Trending section
          </span>
        )}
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
