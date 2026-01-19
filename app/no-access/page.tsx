'use client';

import Link from 'next/link';

export default function NoAccessPage() {
  return (
    <div
      className="min-h-screen flex items-center justify-center px-5"
      style={{ backgroundColor: '#141614' }}
    >
      <div className="text-center max-w-md">
        <div
          className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          <svg
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#9CA3AF"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>

        <h1
          className="text-white text-3xl mb-4"
          style={{
            fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
            fontWeight: 700,
            lineHeight: '1.2em',
          }}
        >
          Access Denied
        </h1>

        <p
          className="text-[#9CA3AF] text-base mb-8"
          style={{
            fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
            fontWeight: 400,
            lineHeight: '1.6em',
          }}
        >
          You don&apos;t have permission to access this content. Premium membership is required to view courses.
        </p>

        <Link
          href="/"
          className="inline-block px-6 py-3 rounded-[10px] text-center"
          style={{
            background: 'linear-gradient(19deg, rgba(0, 139, 1, 1) 0%, rgba(155, 244, 1, 1) 100%)',
            boxShadow: '0px 0px 0px 2px rgba(212, 255, 185, 0.18), inset 0px -2px 1px 0px rgba(39, 103, 0, 1), inset 0px 1px 1px 0px rgba(255, 255, 255, 0.4)',
          }}
        >
          <span
            className="text-[#090B09]"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              fontWeight: 500,
              fontSize: '14px',
            }}
          >
            Back to Home
          </span>
        </Link>
      </div>
    </div>
  );
}
