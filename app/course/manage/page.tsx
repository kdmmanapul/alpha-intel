'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthContext } from '@/app/components/auth/AuthProvider';
import { useUpload } from '@/app/contexts/UploadContext';
import type { Course } from '@/lib/types/course';

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export default function ManageCoursesPage() {
  const router = useRouter();
  const { loading: authLoading, isAdminOrSuperOrSuper } = useAuthContext();
  const { uploads, removeUpload } = useUpload();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all');

  const visibleUploads = uploads.filter(
    (u) => u.status === 'uploading' || u.status === 'queued' || u.status === 'completed'
  );

  useEffect(() => {
    if (!authLoading && !isAdminOrSuper) {
      router.push('/course');
    }
  }, [authLoading, isAdminOrSuper, router]);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const params = new URLSearchParams();
        if (filter !== 'all') {
          params.set('status', filter);
        } else {
          params.set('status', 'all');
        }
        const response = await fetch(`/api/courses?${params}`);
        if (response.ok) {
          const data = await response.json();
          setCourses(data);
        }
      } catch (error) {
        console.error('Failed to fetch courses:', error);
      } finally {
        setLoading(false);
      }
    };

    if (isAdminOrSuper) {
      fetchCourses();
    }
  }, [isAdminOrSuper, filter]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this course? This will also delete associated video and thumbnail files.')) return;

    try {
      const response = await fetch(`/api/courses/${id}`, { method: 'DELETE' });
      if (response.ok) {
        setCourses(courses.filter((c) => c.id !== id));
      } else {
        alert('Failed to delete course');
      }
    } catch {
      alert('Failed to delete course');
    }
  };

  const handleToggleStatus = async (course: Course) => {
    const newStatus = course.status === 'published' ? 'draft' : 'published';
    try {
      const response = await fetch(`/api/courses/${course.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (response.ok) {
        setCourses(courses.map((c) =>
          c.id === course.id ? { ...c, status: newStatus } : c
        ));
      } else {
        alert('Failed to update course status');
      }
    } catch {
      alert('Failed to update course status');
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
            Manage Courses
          </h1>
          <Link
            href="/course/create"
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
            Create Course
          </Link>
        </div>

        {visibleUploads.length > 0 && (
          <div className="mb-6">
            <h2
              className="text-[#F3F4F6] text-lg mb-3 flex items-center gap-2"
              style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif', fontWeight: 500 }}
            >
              <svg
                className={visibleUploads.some(u => u.status !== 'completed') ? 'animate-spin' : ''}
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                style={{ color: '#A2FE00' }}
              >
                <path d="M21 12a9 9 0 11-6.219-8.56" />
              </svg>
              Uploads ({visibleUploads.length})
            </h2>
            <div className="space-y-3">
              {visibleUploads.map((upload) => (
                <div
                  key={upload.id}
                  className="p-4 rounded-lg"
                  style={{
                    backgroundColor: upload.status === 'completed'
                      ? 'rgba(34, 197, 94, 0.05)'
                      : 'rgba(162, 254, 0, 0.05)',
                    border: upload.status === 'completed'
                      ? '1px solid rgba(34, 197, 94, 0.3)'
                      : '1px solid rgba(162, 254, 0, 0.2)',
                  }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      {upload.status === 'completed' ? (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-green-500">
                          <path d="M20 6L9 17l-5-5" />
                        </svg>
                      ) : upload.uploadType === 'video' ? (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[#A2FE00]">
                          <polygon points="5 3 19 12 5 21 5 3" />
                        </svg>
                      ) : (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[#A2FE00]">
                          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                          <circle cx="8.5" cy="8.5" r="1.5" />
                          <polyline points="21 15 16 10 5 21" />
                        </svg>
                      )}
                      <div>
                        <span className="text-[#F3F4F6] text-sm" style={{ fontFamily: 'var(--font-space-grotesk)' }}>
                          {upload.fileName}
                        </span>
                        <span className="text-[#9CA3AF] text-xs ml-2">
                          {upload.uploadType === 'video' ? 'Video' : 'Thumbnail'}
                        </span>
                        {upload.status === 'completed' && (
                          <span className="text-green-500 text-xs ml-2">Complete</span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-sm text-[#9CA3AF]" style={{ fontFamily: 'var(--font-space-grotesk)' }}>
                        {upload.status === 'completed'
                          ? formatBytes(upload.fileSize)
                          : `${formatBytes(upload.bytesUploaded)} / ${formatBytes(upload.fileSize)}`}
                      </div>
                      <button
                        onClick={() => removeUpload(upload.id)}
                        className="p-1 rounded hover:bg-white/10 transition-colors text-[#9CA3AF] hover:text-white"
                        title="Dismiss"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <line x1="18" y1="6" x2="6" y2="18" />
                          <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  {upload.status !== 'completed' && (
                    <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}>
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ backgroundColor: '#A2FE00', width: `${upload.progress}%` }}
                      />
                    </div>
                  )}
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-[#9CA3AF]">
                      {upload.status === 'queued' ? 'Waiting...' : upload.status === 'completed' ? '' : `${upload.progress}%`}
                    </span>
                    {upload.courseId && (
                      <Link
                        href={`/course/${upload.courseId}`}
                        className="text-xs text-[#A2FE00] hover:underline"
                        style={{ fontFamily: 'var(--font-space-grotesk)' }}
                      >
                        View Course
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-2 mb-6">
          {(['all', 'published', 'draft'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className="px-4 py-2 rounded-lg text-sm capitalize transition-colors"
              style={{
                backgroundColor: filter === tab ? '#A2FE00' : 'rgba(255, 255, 255, 0.1)',
                color: filter === tab ? '#090B09' : '#F3F4F6',
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {courses.length === 0 ? (
          <div
            className="text-center py-12 rounded-lg"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
          >
            <p className="text-[#9CA3AF]" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
              No courses found. Create your first course!
            </p>
          </div>
        ) : (
          <div className="space-y-3 lg:space-y-4">
            {courses.map((course) => (
              <div
                key={course.id}
                className="p-3 lg:p-4 rounded-lg"
                style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
              >
                {/* Mobile Layout */}
                <div className="lg:hidden">
                  <div className="flex gap-3 mb-3">
                    {course.thumbnail_url ? (
                      <div
                        className="w-[70px] h-[50px] rounded-lg overflow-hidden flex-shrink-0"
                        style={{ backgroundColor: '#2D2D2D' }}
                      >
                        <img
                          src={course.thumbnail_url}
                          alt={course.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div
                        className="w-[70px] h-[50px] rounded-lg flex-shrink-0 flex items-center justify-center"
                        style={{ backgroundColor: '#2D2D2D' }}
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#595959" strokeWidth="1.5">
                          <polygon points="5 3 19 12 5 21 5 3" />
                        </svg>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                        <span
                          className="px-1.5 py-0.5 rounded text-[10px]"
                          style={{
                            backgroundColor: course.status === 'published' ? 'rgba(162, 254, 0, 0.1)' : 'rgba(251, 191, 36, 0.1)',
                            border: `1px solid ${course.status === 'published' ? '#A2FE00' : '#fbbf24'}`,
                            color: course.status === 'published' ? '#A2FE00' : '#fbbf24',
                          }}
                        >
                          {course.status}
                        </span>
                        {course.video_url && (
                          <span
                            className="px-1.5 py-0.5 rounded text-[10px] flex items-center gap-1"
                            style={{
                              backgroundColor: 'rgba(59, 130, 246, 0.1)',
                              border: '1px solid rgba(59, 130, 246, 0.5)',
                              color: '#3b82f6',
                            }}
                          >
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <polygon points="5 3 19 12 5 21 5 3" />
                            </svg>
                            Video
                          </span>
                        )}
                      </div>
                      <h3
                        className="text-[#F3F4F6] text-sm leading-tight line-clamp-2"
                        style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif', fontWeight: 500 }}
                      >
                        {course.title}
                      </h3>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#9CA3AF] mb-3 px-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span>{course.category}</span>
                      <span>•</span>
                      <span>{course.level}</span>
                      {course.duration && (
                        <>
                          <span>•</span>
                          <span>{course.duration}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 border-t border-white/10 pt-3">
                    <button
                      onClick={() => handleToggleStatus(course)}
                      className="flex-1 py-2 rounded-md text-xs font-medium transition-colors"
                      style={{
                        backgroundColor: course.status === 'draft' ? 'rgba(162, 254, 0, 0.1)' : 'rgba(255, 255, 255, 0.05)',
                        color: course.status === 'draft' ? '#A2FE00' : '#9CA3AF',
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      }}
                    >
                      {course.status === 'draft' ? 'Publish' : 'Unpublish'}
                    </button>
                    <Link
                      href={`/course/${course.id}`}
                      className="flex-1 py-2 rounded-md text-xs font-medium text-center text-[#9CA3AF] transition-colors"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      }}
                    >
                      View
                    </Link>
                    <Link
                      href={`/course/${course.id}/edit`}
                      className="flex-1 py-2 rounded-md text-xs font-medium text-center text-[#9CA3AF] transition-colors"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      }}
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(course.id)}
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
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    {course.thumbnail_url ? (
                      <div
                        className="w-20 h-14 rounded-lg overflow-hidden flex-shrink-0"
                        style={{ backgroundColor: '#2D2D2D' }}
                      >
                        <img
                          src={course.thumbnail_url}
                          alt={course.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div
                        className="w-20 h-14 rounded-lg flex-shrink-0 flex items-center justify-center"
                        style={{ backgroundColor: '#2D2D2D' }}
                      >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#595959" strokeWidth="1.5">
                          <polygon points="5 3 19 12 5 21 5 3" />
                        </svg>
                      </div>
                    )}
                    <div className="flex-1 min-w-0 mr-4">
                      <div className="flex items-center gap-3 mb-1">
                        <h3
                          className="text-[#F3F4F6] text-lg truncate"
                          style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif', fontWeight: 500 }}
                        >
                          {course.title}
                        </h3>
                        <span
                          className="px-2 py-0.5 rounded text-xs flex-shrink-0"
                          style={{
                            backgroundColor: course.status === 'published' ? 'rgba(162, 254, 0, 0.1)' : 'rgba(251, 191, 36, 0.1)',
                            border: `1px solid ${course.status === 'published' ? '#A2FE00' : '#fbbf24'}`,
                            color: course.status === 'published' ? '#A2FE00' : '#fbbf24',
                          }}
                        >
                          {course.status}
                        </span>
                        {course.video_url && (
                          <span
                            className="px-2 py-0.5 rounded text-xs flex-shrink-0 flex items-center gap-1"
                            style={{
                              backgroundColor: 'rgba(59, 130, 246, 0.1)',
                              border: '1px solid rgba(59, 130, 246, 0.5)',
                              color: '#3b82f6',
                            }}
                          >
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <polygon points="5 3 19 12 5 21 5 3" />
                            </svg>
                            Video
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-[#9CA3AF]">
                        <span>{course.category}</span>
                        <span>{course.level}</span>
                        {course.duration && <span>{course.duration}</span>}
                        <span>{formatDate(course.created_at)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      onClick={() => handleToggleStatus(course)}
                      className="px-3 py-1.5 rounded text-sm transition-colors hover:bg-white/10"
                      style={{
                        color: course.status === 'draft' ? '#A2FE00' : '#9CA3AF',
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      }}
                    >
                      {course.status === 'draft' ? 'Publish' : 'Unpublish'}
                    </button>
                    <span className="text-[#595959]">·</span>
                    <Link
                      href={`/course/${course.id}`}
                      className="px-3 py-1.5 rounded text-sm text-[#9CA3AF] hover:bg-white/10 transition-colors"
                      style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                    >
                      View
                    </Link>
                    <span className="text-[#595959]">·</span>
                    <Link
                      href={`/course/${course.id}/edit`}
                      className="px-3 py-1.5 rounded text-sm text-[#9CA3AF] hover:bg-white/10 transition-colors"
                      style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                    >
                      Edit
                    </Link>
                    <span className="text-[#595959]">·</span>
                    <button
                      onClick={() => handleDelete(course.id)}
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
