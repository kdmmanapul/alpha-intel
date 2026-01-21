'use client';

interface ArticleImagePlaceholderProps {
  className?: string;
}

export default function ArticleImagePlaceholder({ className = '' }: ArticleImagePlaceholderProps) {
  return (
    <div
      className={`w-full h-full flex items-center justify-center ${className}`}
      style={{
        background: 'linear-gradient(145deg, #1a1c1a 0%, #252725 50%, #1a1c1a 100%)',
      }}
    >
      <div className="flex flex-col items-center gap-3 opacity-40">
        <svg
          width="48"
          height="48"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#A2FE00"
          strokeWidth="1"
        >
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
        <span
          className="text-xs text-[#9CA3AF]"
          style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
        >
          No image
        </span>
      </div>
    </div>
  );
}
