'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import CourseForm from '@/app/components/CourseForm';
import { useAuthContext } from '@/app/components/auth/AuthProvider';
import type { Course } from '@/lib/types/course';

export default function EditCoursePage() {
  const params = useParams();
  const router = useRouter();
  const { loading: authLoading, isAdminOrSuperOrSuper } = useAuthContext();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !isAdminOrSuper) {
      router.push('/course');
    }
  }, [authLoading, isAdminOrSuper, router]);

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
      } catch {
        setError('Failed to load course');
      } finally {
        setLoading(false);
      }
    };

    if (params.id && isAdminOrSuper) {
      fetchCourse();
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

  if (error || !course) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-4"
        style={{ backgroundColor: '#141614' }}
      >
        <div className="text-white text-xl">{error || 'Course not found'}</div>
        <Link
          href="/course/manage"
          className="text-[#A2FE00] hover:underline"
          style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
        >
          Back to courses
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen lg:p-[30px]" style={{ backgroundColor: '#141614' }}>
      <div className="container mx-auto max-w-[900px] px-5 lg:px-0">
        <div className="mb-6">
          <Link
            href={`/course/${course.id}`}
            className="inline-flex items-center gap-2 text-[#9CA3AF] hover:text-white transition-colors"
            style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M15 18l-6-6 6-6" />
            </svg>
            Back to course
          </Link>
        </div>

        <h1
          className="text-[#F3F4F6] text-3xl mb-8"
          style={{
            fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
            fontWeight: 700,
          }}
        >
          Edit Course
        </h1>

        <div
          className="rounded-[10px] p-6"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            backdropFilter: 'blur(15px)',
          }}
        >
          <CourseForm course={course} isEdit />
        </div>
      </div>
    </div>
  );
}
