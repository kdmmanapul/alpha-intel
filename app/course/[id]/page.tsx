'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import dynamic from 'next/dynamic';
import type { Course } from '@/lib/types/course';
import { useAuthContext } from '@/app/components/auth/AuthProvider';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ReactPlayer = dynamic(() => import('react-player'), { ssr: false }) as any;

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { isAdmin, hasCoursesAccess, loading: authLoading } = useAuthContext();
  const [course, setCourse] = useState<Course | null>(null);
  const [relatedCourses, setRelatedCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const playerRef = useRef<any>(null);

  useEffect(() => {
    if (!authLoading && !hasCoursesAccess) {
      router.push('/no-access');
    }
  }, [authLoading, hasCoursesAccess, router]);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const response = await fetch(`/api/courses/${params.id}`);
        if (!response.ok) {
          setError('Course not found');
          return;
        }
        const data = await response.json();
        setCourse(data);

        const relatedResponse = await fetch(`/api/courses?status=published&category=${encodeURIComponent(data.category)}&limit=4`);
        if (relatedResponse.ok) {
          const relatedData = await relatedResponse.json();
          setRelatedCourses(relatedData.filter((c: Course) => c.id !== data.id).slice(0, 3));
        }
      } catch {
        setError('Failed to load course');
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchCourse();
    }
  }, [params.id]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (authLoading || loading || !hasCoursesAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#141614' }}>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-white flex items-center gap-3"
          style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
        >
          <div className="w-5 h-5 border-2 border-[#A2FE00] border-t-transparent rounded-full animate-spin" />
          {authLoading ? 'Checking access...' : 'Loading...'}
        </motion.div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div
        className="min-h-screen lg:p-[30px] flex items-center justify-center"
        style={{ backgroundColor: '#141614' }}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1
            className="text-white text-2xl mb-4"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              fontWeight: 700,
            }}
          >
            {error || 'Course Not Found'}
          </h1>
          <Link
            href="/course"
            className="text-[#A2FE00] hover:underline"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
            }}
          >
            Back to Courses
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen lg:p-[30px]"
      style={{ backgroundColor: '#141614' }}
    >
      <div className="container mx-auto max-w-7xl">
        {/* Header Navigation */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="px-5 lg:px-0 mb-6 flex items-center justify-between"
        >
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-[#9CA3AF] hover:text-[#A2FE00] transition-colors group"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              fontSize: '14px',
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="transition-transform group-hover:-translate-x-1"
            >
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Back to Courses
          </button>
          {isAdmin && (
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Link
                href={`/course/${course.id}/edit`}
                className="px-4 py-2 rounded-lg text-sm text-[#A2FE00] hover:bg-[#A2FE00]/10 transition-all flex items-center gap-2"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  border: '1px solid rgba(162, 254, 0, 0.3)',
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                </svg>
                Edit
              </Link>
            </motion.div>
          )}
        </motion.div>

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 px-5 lg:px-0">
          {/* Main Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="flex-1 lg:max-w-[900px]"
          >
            {/* Video Container - Primary Focus */}
            <div
              className="rounded-[16px] overflow-hidden mb-8 relative"
              style={{
                background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.02) 100%)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow: '0px 8px 32px rgba(0, 0, 0, 0.4), inset 0px 1px 0px rgba(255, 255, 255, 0.05)',
              }}
            >
              <div
                className="w-full rounded-t-[16px] overflow-hidden relative"
                style={{
                  backgroundColor: '#0a0a0a',
                  aspectRatio: '16/9',
                }}
              >
                {course.video_url ? (
                  <div className="relative w-full h-full">
                    <ReactPlayer
                      ref={playerRef}
                      url={course.video_url}
                      width="100%"
                      height="100%"
                      playing={isPlaying}
                      controls={hasStarted}
                      light={!hasStarted && course.thumbnail_url ? course.thumbnail_url : false}
                      onPlay={() => {
                        setIsPlaying(true);
                        setHasStarted(true);
                      }}
                      onPause={() => setIsPlaying(false)}
                      onClickPreview={() => {
                        setIsPlaying(true);
                        setHasStarted(true);
                      }}
                      playIcon={
                        <motion.div
                          className="flex items-center justify-center cursor-pointer"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                          style={{
                            width: '80px',
                            height: '80px',
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, rgba(162, 254, 0, 0.9) 0%, rgba(0, 139, 1, 0.9) 100%)',
                            boxShadow: '0 0 40px rgba(162, 254, 0, 0.4), 0 8px 32px rgba(0, 0, 0, 0.4)',
                          }}
                        >
                          <svg
                            width="32"
                            height="32"
                            viewBox="0 0 24 24"
                            fill="#090B09"
                            style={{ marginLeft: '4px' }}
                          >
                            <polygon points="5 3 19 12 5 21 5 3" />
                          </svg>
                        </motion.div>
                      }
                      style={{ backgroundColor: '#000' }}
                    />
                  </div>
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1a1c1a] to-[#0a0a0a]">
                    <div className="text-center">
                      <div
                        className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4"
                        style={{
                          background: 'linear-gradient(135deg, rgba(162, 254, 0, 0.1) 0%, rgba(0, 139, 1, 0.1) 100%)',
                          border: '1px solid rgba(162, 254, 0, 0.2)',
                        }}
                      >
                        <svg
                          className="w-10 h-10 text-[#A2FE00]"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                      </div>
                      <p
                        className="text-[#9CA3AF]"
                        style={{
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        }}
                      >
                        Video not available
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Course Info Below Video */}
              <div className="p-6 lg:p-8">
                {/* Badges */}
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span
                    className="px-3 py-1.5 rounded-full text-xs"
                    style={{
                      background: 'linear-gradient(135deg, rgba(162, 254, 0, 0.15) 0%, rgba(0, 139, 1, 0.1) 100%)',
                      color: '#A2FE00',
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontWeight: 500,
                      border: '1px solid rgba(162, 254, 0, 0.2)',
                    }}
                  >
                    {course.category}
                  </span>
                  <span
                    className="px-3 py-1.5 rounded-full text-xs"
                    style={{
                      background: 'rgba(255, 255, 255, 0.06)',
                      color: '#F3F4F6',
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontWeight: 500,
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                    }}
                  >
                    {course.level}
                  </span>
                  {course.duration && (
                    <span
                      className="px-3 py-1.5 rounded-full text-xs flex items-center gap-1.5"
                      style={{
                        background: 'rgba(255, 255, 255, 0.06)',
                        color: '#F3F4F6',
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        fontWeight: 500,
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                      }}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      {course.duration}
                    </span>
                  )}
                </div>

                {/* Title */}
                <h1
                  className="text-white text-2xl lg:text-3xl mb-4"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: 700,
                    lineHeight: '1.3em',
                  }}
                >
                  {course.title}
                </h1>

                {/* Description */}
                <p
                  className="text-[#9CA3AF] text-base mb-6"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: 400,
                    lineHeight: '1.7em',
                  }}
                >
                  {course.description}
                </p>

                {/* Instructor and Meta */}
                <div
                  className="flex flex-wrap items-center gap-4 pt-6"
                  style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center"
                      style={{
                        background: 'linear-gradient(135deg, rgba(162, 254, 0, 0.15) 0%, rgba(0, 139, 1, 0.1) 100%)',
                        border: '1px solid rgba(162, 254, 0, 0.2)',
                      }}
                    >
                      <span
                        className="text-[#A2FE00] text-sm font-bold"
                        style={{
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        }}
                      >
                        {course.instructor.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </span>
                    </div>
                    <div>
                      <p
                        className="text-white text-sm"
                        style={{
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                          fontWeight: 500,
                        }}
                      >
                        {course.instructor}
                      </p>
                      <p
                        className="text-[#595959] text-xs"
                        style={{
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        }}
                      >
                        Instructor
                      </p>
                    </div>
                  </div>

                  <div className="h-8 w-px bg-white/10 hidden sm:block" />

                  {course.views > 0 && (
                    <div className="flex items-center gap-1.5">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#595959" strokeWidth="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                      <span
                        className="text-[#595959] text-sm"
                        style={{
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        }}
                      >
                        {course.views.toLocaleString()} views
                      </span>
                    </div>
                  )}

                  {course.rating && (
                    <div className="flex items-center gap-1.5">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="#A2FE00" stroke="#A2FE00" strokeWidth="2">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                      </svg>
                      <span
                        className="text-[#A2FE00] text-sm font-semibold"
                        style={{
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        }}
                      >
                        {course.rating}
                      </span>
                    </div>
                  )}

                  <span
                    className="text-[#595959] text-sm"
                    style={{
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    }}
                  >
                    {formatDate(course.created_at)}
                  </span>
                </div>
              </div>
            </div>

            {/* Tags */}
            {course.tags && course.tags.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="flex flex-wrap gap-2 mb-8"
              >
                {course.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1.5 rounded-full text-xs"
                    style={{
                      background: 'rgba(255, 255, 255, 0.04)',
                      color: '#9CA3AF',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    }}
                  >
                    #{tag}
                  </span>
                ))}
              </motion.div>
            )}

            {/* Course Content */}
            {course.content && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="rounded-[16px] p-6 lg:p-8 mb-8"
                style={{
                  background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  backdropFilter: 'blur(20px)',
                }}
              >
                <h3
                  className="text-white text-xl mb-4 flex items-center gap-2"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: 600,
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#A2FE00" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                  </svg>
                  Course Overview
                </h3>
                <div
                  className="text-[#D1D5DB] whitespace-pre-line"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    lineHeight: '1.8em',
                    fontSize: '15px',
                  }}
                >
                  {course.content}
                </div>
              </motion.div>
            )}

            {/* Instructor Bio */}
            {course.instructor_bio && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="rounded-[16px] p-6 lg:p-8"
                style={{
                  background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  backdropFilter: 'blur(20px)',
                }}
              >
                <h3
                  className="text-white text-xl mb-6 flex items-center gap-2"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: 600,
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#A2FE00" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  About the Instructor
                </h3>
                <div className="flex items-start gap-4">
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center shrink-0"
                    style={{
                      background: 'linear-gradient(135deg, rgba(162, 254, 0, 0.15) 0%, rgba(0, 139, 1, 0.1) 100%)',
                      border: '1px solid rgba(162, 254, 0, 0.2)',
                    }}
                  >
                    <span
                      className="text-[#A2FE00] text-lg font-bold"
                      style={{
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      }}
                    >
                      {course.instructor.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </span>
                  </div>
                  <div>
                    <p
                      className="text-white text-lg mb-2"
                      style={{
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        fontWeight: 600,
                      }}
                    >
                      {course.instructor}
                    </p>
                    <p
                      className="text-[#9CA3AF]"
                      style={{
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        lineHeight: '1.7em',
                      }}
                    >
                      {course.instructor_bio}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>

          {/* Sidebar */}
          <motion.aside
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="shrink-0 w-full lg:w-[320px]"
          >
            {relatedCourses.length > 0 && (
              <div
                className="rounded-[16px] p-6 sticky top-6"
                style={{
                  background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  backdropFilter: 'blur(20px)',
                }}
              >
                <h3
                  className="text-white text-lg mb-6 flex items-center gap-2"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: 600,
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A2FE00" strokeWidth="2">
                    <rect x="3" y="3" width="7" height="7" />
                    <rect x="14" y="3" width="7" height="7" />
                    <rect x="14" y="14" width="7" height="7" />
                    <rect x="3" y="14" width="7" height="7" />
                  </svg>
                  Related Courses
                </h3>
                <div className="space-y-4">
                  {relatedCourses.map((relatedCourse, index) => (
                    <motion.div
                      key={relatedCourse.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + index * 0.1 }}
                    >
                      <Link
                        href={`/course/${relatedCourse.id}`}
                        className="block group rounded-[10px] p-3 -mx-3 transition-all hover:bg-white/5"
                      >
                        <div className="flex gap-3">
                          <div
                            className="w-20 h-14 rounded-[8px] overflow-hidden shrink-0"
                            style={{
                              backgroundColor: '#1a1c1a',
                            }}
                          >
                            {relatedCourse.thumbnail_url ? (
                              <img
                                src={relatedCourse.thumbnail_url}
                                alt={relatedCourse.title}
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#595959" strokeWidth="1.5">
                                  <polygon points="5 3 19 12 5 21 5 3" />
                                </svg>
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p
                              className="text-[#A2FE00] text-xs mb-1"
                              style={{
                                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                                fontWeight: 500,
                              }}
                            >
                              {relatedCourse.category}
                            </p>
                            <h4
                              className="text-white text-sm line-clamp-2 transition-colors group-hover:text-[#A2FE00]"
                              style={{
                                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                                fontWeight: 500,
                                lineHeight: '1.4em',
                              }}
                            >
                              {relatedCourse.title}
                            </h4>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      </div>
    </div>
  );
}
