'use client';

import { motion } from 'framer-motion';

function ShimmerOverlay() {
  return (
    <motion.div
      className="absolute inset-0"
      style={{
        background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.05) 50%, transparent 100%)',
      }}
      animate={{
        x: ['-100%', '100%'],
      }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    />
  );
}

export function ArticleCardSkeleton() {
  return (
    <div
      className="flex flex-col h-full rounded-[12px] overflow-hidden p-5 relative"
      style={{
        background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
      }}
    >
      {/* Image skeleton */}
      <div
        className="rounded-[6px] mb-4 overflow-hidden h-[187px] relative"
        style={{ backgroundColor: '#252725' }}
      >
        <ShimmerOverlay />
      </div>

      {/* Category skeleton */}
      <div
        className="h-4 rounded mb-2"
        style={{ backgroundColor: 'rgba(255,255,255,0.08)', width: '30%' }}
      />

      {/* Title skeleton */}
      <div className="space-y-2 mb-2 min-h-[52px]">
        <div
          className="h-5 rounded"
          style={{ backgroundColor: 'rgba(255,255,255,0.1)', width: '100%' }}
        />
        <div
          className="h-5 rounded"
          style={{ backgroundColor: 'rgba(255,255,255,0.1)', width: '80%' }}
        />
      </div>

      {/* Date skeleton */}
      <div
        className="h-3 rounded mt-auto"
        style={{ backgroundColor: 'rgba(255,255,255,0.06)', width: '45%' }}
      />
    </div>
  );
}

export function ArticleCardSkeletonMobile() {
  return (
    <div
      className="block rounded-[12px] overflow-hidden p-4 relative"
      style={{
        background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
      }}
    >
      {/* Image skeleton */}
      <div
        className="rounded-[6px] mb-4 overflow-hidden h-[140px] relative"
        style={{ backgroundColor: '#252725' }}
      >
        <ShimmerOverlay />
      </div>

      {/* Category skeleton */}
      <div
        className="h-3 rounded mb-2"
        style={{ backgroundColor: 'rgba(255,255,255,0.08)', width: '25%' }}
      />

      {/* Title skeleton */}
      <div className="space-y-2 mb-2 min-h-[42px]">
        <div
          className="h-4 rounded"
          style={{ backgroundColor: 'rgba(255,255,255,0.1)', width: '100%' }}
        />
        <div
          className="h-4 rounded"
          style={{ backgroundColor: 'rgba(255,255,255,0.1)', width: '75%' }}
        />
      </div>

      {/* Date skeleton */}
      <div
        className="h-3 rounded"
        style={{ backgroundColor: 'rgba(255,255,255,0.06)', width: '40%' }}
      />
    </div>
  );
}

export function FeaturedSidebarSkeleton() {
  return (
    <div className="relative overflow-hidden">
      {/* Image skeleton */}
      <div
        className="rounded-[6px] mb-4 h-[187px] relative overflow-hidden"
        style={{ backgroundColor: '#252725' }}
      >
        <ShimmerOverlay />
      </div>

      {/* Category skeleton */}
      <div
        className="h-4 rounded mb-2"
        style={{ backgroundColor: 'rgba(255,255,255,0.08)', width: '25%' }}
      />

      {/* Title skeleton */}
      <div className="space-y-2 mb-2">
        <div
          className="h-5 rounded"
          style={{ backgroundColor: 'rgba(255,255,255,0.1)', width: '100%' }}
        />
        <div
          className="h-5 rounded"
          style={{ backgroundColor: 'rgba(255,255,255,0.1)', width: '85%' }}
        />
      </div>

      {/* Date skeleton */}
      <div
        className="h-3 rounded mb-3"
        style={{ backgroundColor: 'rgba(255,255,255,0.06)', width: '50%' }}
      />

      {/* Excerpt skeleton */}
      <div className="space-y-1.5">
        <div
          className="h-3 rounded"
          style={{ backgroundColor: 'rgba(255,255,255,0.05)', width: '100%' }}
        />
        <div
          className="h-3 rounded"
          style={{ backgroundColor: 'rgba(255,255,255,0.05)', width: '90%' }}
        />
        <div
          className="h-3 rounded"
          style={{ backgroundColor: 'rgba(255,255,255,0.05)', width: '70%' }}
        />
      </div>
    </div>
  );
}

export function TrendingArticleSkeleton() {
  return (
    <div className="flex gap-3">
      {/* Image skeleton */}
      <div
        className="rounded-[8px] shrink-0 w-[81px] h-[73px] overflow-hidden relative"
        style={{ backgroundColor: '#252725' }}
      >
        <ShimmerOverlay />
      </div>

      {/* Content skeleton */}
      <div className="flex-1 min-w-0">
        {/* Category skeleton */}
        <div
          className="h-3 rounded mb-2"
          style={{ backgroundColor: 'rgba(255,255,255,0.08)', width: '35%' }}
        />

        {/* Title skeleton */}
        <div className="space-y-1.5">
          <div
            className="h-4 rounded"
            style={{ backgroundColor: 'rgba(255,255,255,0.1)', width: '100%' }}
          />
          <div
            className="h-4 rounded"
            style={{ backgroundColor: 'rgba(255,255,255,0.1)', width: '80%' }}
          />
        </div>
      </div>
    </div>
  );
}
