'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { getCourseById, getRelatedCourses } from '../data';
import { useState, useEffect } from 'react';

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = parseInt(params.id as string);
  const course = getCourseById(courseId);
  const relatedCourses = getRelatedCourses(courseId, 3);

  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null;
  }

  if (!course) {
    return (
      <div
        className="min-h-screen lg:p-[30px] flex items-center justify-center"
        style={{ backgroundColor: '#141614' }}
      >
        <div className="text-center">
          <h1
            className="text-white text-2xl mb-4"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              fontWeight: 700,
            }}
          >
            Course Not Found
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
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen lg:p-[30px]"
      style={{ backgroundColor: '#141614' }}
    >
      <div className="container mx-auto">
        {/* Back Button */}
        <div className="px-5 lg:px-0 mb-6">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-[#9CA3AF] hover:text-[#A2FE00] transition-colors"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              fontSize: '14px',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Back to Courses
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 px-5 lg:px-0">
          {/* Main Content */}
          <div className="flex-1 lg:max-w-[800px]">
            {/* Header */}
            <div className="mb-6">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span
                  className="px-3 py-1 rounded-[6px] text-xs"
                  style={{
                    backgroundColor: 'rgba(162, 254, 0, 0.1)',
                    color: '#A2FE00',
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: 500,
                  }}
                >
                  {course.category}
                </span>
                <span
                  className="px-3 py-1 rounded-[6px] text-xs"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    color: '#F3F4F6',
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: 500,
                  }}
                >
                  {course.level}
                </span>
                {course.type === 'video' ? (
                  <span
                    className="px-3 py-1 rounded-[6px] text-xs flex items-center gap-1.5"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      color: '#F3F4F6',
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontWeight: 500,
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                    {course.duration}
                  </span>
                ) : (
                  <span
                    className="px-3 py-1 rounded-[6px] text-xs flex items-center gap-1.5"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      color: '#F3F4F6',
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontWeight: 500,
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                    </svg>
                    {course.readTime} read
                  </span>
                )}
              </div>

              <h1
                className="text-white text-3xl lg:text-4xl mb-4"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontWeight: 700,
                  lineHeight: '1.2em',
                }}
              >
                {course.title}
              </h1>

              <p
                className="text-[#9CA3AF] text-lg mb-6"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontWeight: 400,
                  lineHeight: '1.6em',
                }}
              >
                {course.description}
              </p>

              {/* Meta Info */}
              <div className="flex flex-wrap items-center gap-4 mb-6">
                <div className="flex items-center gap-2">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center"
                    style={{
                      backgroundColor: 'rgba(162, 254, 0, 0.1)',
                    }}
                  >
                    <span
                      className="text-[#A2FE00] text-sm font-bold"
                      style={{
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      }}
                    >
                      {course.instructor.split(' ').map(n => n[0]).join('')}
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
                      className="text-[#9CA3AF] text-xs"
                      style={{
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      }}
                    >
                      Instructor
                    </p>
                  </div>
                </div>
                {course.views && (
                  <div className="flex items-center gap-1.5">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                    <span
                      className="text-[#9CA3AF] text-sm"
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
                  className="text-[#9CA3AF] text-sm"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  }}
                >
                  {course.date}
                </span>
              </div>

              {/* Tags */}
              {course.tags && course.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-8">
                  {course.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 rounded-[6px] text-xs"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        color: '#BED8C2',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Content */}
            <div
              className="rounded-[10px] p-6 lg:p-8 mb-8"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                backdropFilter: 'blur(15px)',
              }}
            >
              {course.type === 'video' ? (
                <div>
                  <div
                    className="w-full rounded-[10px] overflow-hidden mb-6"
                    style={{
                      backgroundColor: '#000000',
                      aspectRatio: '16/9',
                    }}
                  >
                    {course.videoUrl ? (
                      <iframe
                        src={course.videoUrl}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <div className="text-center">
                          <svg
                            className="w-16 h-16 mx-auto mb-4 text-[#9CA3AF]"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                          <p
                            className="text-[#9CA3AF]"
                            style={{
                              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                            }}
                          >
                            Video Player Placeholder
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                  {course.content && (
                    <div
                      className="prose prose-invert max-w-none"
                      style={{
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      }}
                    >
                      <div
                        className="text-[#F3F4F6] whitespace-pre-line"
                        style={{
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                          lineHeight: '1.8em',
                        }}
                      >
                        {course.content}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div
                  className="prose prose-invert max-w-none"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  }}
                >
                  {course.content ? (
                    <div
                      className="text-[#F3F4F6]"
                      style={{
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        lineHeight: '1.8em',
                      }}
                      dangerouslySetInnerHTML={{
                        __html: course.content
                          .replace(/#{3}\s(.+)/g, '<h3 class="text-white text-2xl font-bold mt-8 mb-4">$1</h3>')
                          .replace(/#{2}\s(.+)/g, '<h2 class="text-white text-3xl font-bold mt-10 mb-6">$1</h2>')
                          .replace(/#{1}\s(.+)/g, '<h1 class="text-white text-4xl font-bold mt-12 mb-8">$1</h1>')
                          .replace(/\*\*(.+?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>')
                          .replace(/\*(.+?)\*/g, '<em class="text-[#BED8C2]">$1</em>')
                          .replace(/```([\s\S]*?)```/g, '<pre class="bg-[#1a1a1a] p-4 rounded-lg overflow-x-auto my-4"><code class="text-[#A2FE00]">$1</code></pre>')
                          .replace(/`(.+?)`/g, '<code class="bg-[#1a1a1a] px-2 py-1 rounded text-[#A2FE00] text-sm">$1</code>')
                          .replace(/\n\n/g, '</p><p class="mb-4 text-[#F3F4F6]">')
                          .replace(/^(.+)$/gm, '<p class="mb-4 text-[#F3F4F6]">$1</p>')
                      }}
                    />
                  ) : (
                    <p
                      className="text-[#F3F4F6]"
                      style={{
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        lineHeight: '1.8em',
                      }}
                    >
                      {course.description}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Instructor Bio */}
            {course.instructorBio && (
              <div
                className="rounded-[10px] p-6 lg:p-8 mb-8"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  backdropFilter: 'blur(15px)',
                }}
              >
                <h3
                  className="text-white text-xl mb-4"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: 700,
                  }}
                >
                  About the Instructor
                </h3>
                <div className="flex items-start gap-4">
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{
                      backgroundColor: 'rgba(162, 254, 0, 0.1)',
                    }}
                  >
                    <span
                      className="text-[#A2FE00] text-lg font-bold"
                      style={{
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      }}
                    >
                      {course.instructor.split(' ').map(n => n[0]).join('')}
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
                        lineHeight: '1.6em',
                      }}
                    >
                      {course.instructorBio}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="flex-shrink-0 w-full lg:w-auto lg:max-w-[350px]">
            {/* Related Courses */}
            {relatedCourses.length > 0 && (
              <div
                className="rounded-[10px] p-6"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  backdropFilter: 'blur(15px)',
                }}
              >
                <h3
                  className="text-white text-xl mb-6"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: 700,
                  }}
                >
                  Related Courses
                </h3>
                <div className="space-y-4">
                  {relatedCourses.map((relatedCourse) => (
                    <Link
                      key={relatedCourse.id}
                      href={`/course/${relatedCourse.id}`}
                      className="block group"
                    >
                      <div className="flex gap-3">
                        <div
                          className="w-24 h-20 rounded-[8px] overflow-hidden flex-shrink-0"
                          style={{
                            backgroundColor: '#2D2D2D',
                          }}
                        >
                          <img
                            src={relatedCourse.image}
                            alt={relatedCourse.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p
                            className="text-[#BED8C2] text-xs mb-1 line-clamp-1"
                            style={{
                              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                            }}
                          >
                            {relatedCourse.category}
                          </p>
                          <h4
                            className="text-white text-sm line-clamp-2 group-hover:text-[#A2FE00] transition-colors"
                            style={{
                              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                              fontWeight: 500,
                            }}
                          >
                            {relatedCourse.title}
                          </h4>
                          <div className="flex items-center gap-2 mt-1">
                            {relatedCourse.type === 'video' ? (
                              <span
                                className="text-[#9CA3AF] text-xs flex items-center gap-1"
                                style={{
                                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                                }}
                              >
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                  <polygon points="5 3 19 12 5 21 5 3" />
                                </svg>
                                {relatedCourse.duration}
                              </span>
                            ) : (
                              <span
                                className="text-[#9CA3AF] text-xs flex items-center gap-1"
                                style={{
                                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                                }}
                              >
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                                </svg>
                                {relatedCourse.readTime}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}

