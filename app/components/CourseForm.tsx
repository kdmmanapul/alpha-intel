'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { Course, CourseFormData } from '@/lib/types/course';
import { COURSE_CATEGORIES, COURSE_LEVELS } from '@/lib/types/course';
import VideoUploader from './VideoUploader';
import ThumbnailUploader from './ThumbnailUploader';
import { useUploadQueue } from '@/app/hooks/useUploadQueue';

interface CourseFormProps {
  course?: Course;
  isEdit?: boolean;
}

export default function CourseForm({ course, isEdit = false }: CourseFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tagInput, setTagInput] = useState('');

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);

  const { startUpload } = useUploadQueue();

  const [formData, setFormData] = useState<CourseFormData>({
    title: course?.title || '',
    description: course?.description || '',
    duration: course?.duration || '',
    instructor: course?.instructor || '',
    instructor_bio: course?.instructor_bio || '',
    instructor_image: course?.instructor_image || '',
    category: course?.category || '',
    thumbnail_url: course?.thumbnail_url || '',
    thumbnail_path: course?.thumbnail_path || '',
    level: course?.level || 'Beginner',
    content: course?.content || '',
    video_url: course?.video_url || '',
    video_path: course?.video_path || '',
    tags: course?.tags || [],
    status: course?.status || 'draft',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const coursePayload: CourseFormData = { ...formData };

      if (videoFile) {
        const timestamp = Date.now();
        const sanitizedFilename = videoFile.name.replace(/[^a-zA-Z0-9.-]/g, '_');
        const videoPath = `videos/${timestamp}-${sanitizedFilename}`;
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        coursePayload.video_path = videoPath;
        coursePayload.video_url = `${supabaseUrl}/storage/v1/object/public/courses/${videoPath}`;
      }

      if (thumbnailFile) {
        const timestamp = Date.now();
        const sanitizedFilename = thumbnailFile.name.replace(/[^a-zA-Z0-9.-]/g, '_');
        const thumbnailPath = `thumbnails/${timestamp}-${sanitizedFilename}`;
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        coursePayload.thumbnail_path = thumbnailPath;
        coursePayload.thumbnail_url = `${supabaseUrl}/storage/v1/object/public/courses/${thumbnailPath}`;
      }

      const url = isEdit ? `/api/courses/${course?.id}` : '/api/courses';
      const method = isEdit ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(coursePayload),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to save course');
      }

      const savedCourse = await response.json();

      const hasUploads = videoFile || thumbnailFile;

      if (videoFile) {
        await startUpload(videoFile, 'video', savedCourse.id);
      }

      if (thumbnailFile) {
        await startUpload(thumbnailFile, 'thumbnail', savedCourse.id);
      }

      if (hasUploads && !isEdit) {
        router.push('/course/manage');
      } else {
        router.push(`/course/${savedCourse.id}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save course');
    } finally {
      setLoading(false);
    }
  };

  const handleAddTag = () => {
    const tag = tagInput.trim();
    if (tag && !formData.tags?.includes(tag)) {
      setFormData({ ...formData, tags: [...(formData.tags || []), tag] });
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData({
      ...formData,
      tags: formData.tags?.filter((tag) => tag !== tagToRemove) || [],
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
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
          placeholder="Enter course title"
        />
      </div>

      <div>
        <label className="block text-[#9CA3AF] text-sm mb-2" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
          Description *
        </label>
        <textarea
          required
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className="w-full px-4 py-3 rounded-lg text-white placeholder-[#595959] focus:outline-none focus:ring-2 focus:ring-[#A2FE00] resize-none"
          style={inputStyle}
          placeholder="Brief description of the course"
          rows={3}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-[#9CA3AF] text-sm mb-2" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
            Category *
          </label>
          <select
            required
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            className="w-full px-4 py-3 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#A2FE00] cursor-pointer"
            style={selectStyle}
          >
            <option value="" className="text-black">Select a category</option>
            {COURSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat} className="text-black">
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[#9CA3AF] text-sm mb-2" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
            Level *
          </label>
          <select
            required
            value={formData.level}
            onChange={(e) => setFormData({ ...formData, level: e.target.value as CourseFormData['level'] })}
            className="w-full px-4 py-3 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#A2FE00] cursor-pointer"
            style={selectStyle}
          >
            {COURSE_LEVELS.map((level) => (
              <option key={level} value={level} className="text-black">
                {level}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-[#9CA3AF] text-sm mb-2" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
          Instructor Name *
        </label>
        <input
          type="text"
          required
          value={formData.instructor}
          onChange={(e) => setFormData({ ...formData, instructor: e.target.value })}
          className="w-full px-4 py-3 rounded-lg text-white placeholder-[#595959] focus:outline-none focus:ring-2 focus:ring-[#A2FE00]"
          style={inputStyle}
          placeholder="Instructor name"
        />
      </div>

      <div>
        <label className="block text-[#9CA3AF] text-sm mb-2" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
          Instructor Bio
        </label>
        <textarea
          value={formData.instructor_bio}
          onChange={(e) => setFormData({ ...formData, instructor_bio: e.target.value })}
          className="w-full px-4 py-3 rounded-lg text-white placeholder-[#595959] focus:outline-none focus:ring-2 focus:ring-[#A2FE00] resize-none"
          style={inputStyle}
          placeholder="Brief bio of the instructor"
          rows={2}
        />
      </div>

      <div>
        <label className="block text-[#9CA3AF] text-sm mb-2" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
          Course Thumbnail
        </label>
        <ThumbnailUploader
          existingUrl={formData.thumbnail_url || undefined}
          selectedFile={thumbnailFile}
          onFileSelect={(file) => {
            setThumbnailFile(file);
            if (!file) {
              setFormData({ ...formData, thumbnail_url: '', thumbnail_path: '' });
            }
          }}
        />
      </div>

      <div>
        <label className="block text-[#9CA3AF] text-sm mb-2" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
          Course Video
        </label>
        <VideoUploader
          existingUrl={formData.video_url || undefined}
          selectedFile={videoFile}
          onFileSelect={(file) => {
            setVideoFile(file);
            if (!file) {
              setFormData({ ...formData, video_url: '', video_path: '' });
            }
          }}
        />
      </div>

      <div>
        <label className="block text-[#9CA3AF] text-sm mb-2" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
          Video Description / Transcript
        </label>
        <textarea
          value={formData.content}
          onChange={(e) => setFormData({ ...formData, content: e.target.value })}
          className="w-full px-4 py-3 rounded-lg text-white placeholder-[#595959] focus:outline-none focus:ring-2 focus:ring-[#A2FE00] resize-none"
          style={inputStyle}
          placeholder="Additional content, description, or transcript..."
          rows={6}
        />
      </div>

      <div>
        <label className="block text-[#9CA3AF] text-sm mb-2" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
          Tags
        </label>
        <div className="flex gap-2 mb-2">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 px-4 py-3 rounded-lg text-white placeholder-[#595959] focus:outline-none focus:ring-2 focus:ring-[#A2FE00]"
            style={inputStyle}
            placeholder="Add a tag and press Enter"
          />
          <button
            type="button"
            onClick={handleAddTag}
            className="px-4 py-3 rounded-lg text-[#A2FE00] text-sm transition-colors hover:bg-white/5"
            style={{ ...inputStyle, borderColor: 'rgba(162, 254, 0, 0.3)' }}
          >
            Add
          </button>
        </div>
        {formData.tags && formData.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {formData.tags.map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm"
                style={{
                  backgroundColor: 'rgba(162, 254, 0, 0.1)',
                  border: '1px solid rgba(162, 254, 0, 0.3)',
                  color: '#A2FE00',
                }}
              >
                {tag}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  className="ml-1 hover:text-red-400 transition-colors"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </span>
            ))}
          </div>
        )}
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
          {loading ? 'Saving...' : isEdit ? 'Update Course' : 'Create Course'}
        </button>
        <Link
          href={isEdit && course ? `/course/${course.id}` : '/course/manage'}
          className="px-6 py-3 rounded-lg text-[#9CA3AF] text-sm hover:text-white transition-colors"
          style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
