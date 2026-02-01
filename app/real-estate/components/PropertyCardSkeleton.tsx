'use client';

export default function PropertyCardSkeleton() {
  return (
    <div
      className="rounded-[12px] overflow-hidden animate-pulse"
      style={{
        background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
      }}
    >
      <div className="w-full h-[200px] bg-[#1a1c1a]" />
      <div className="p-5">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-16 h-5 rounded-[4px] bg-[#2a2c2a]" />
        </div>
        <div className="w-3/4 h-6 rounded bg-[#2a2c2a] mb-2" />
        <div className="w-1/2 h-5 rounded bg-[#2a2c2a] mb-3" />
        <div className="flex items-center gap-4 pt-3 border-t border-[#212922]">
          <div className="w-12 h-4 rounded bg-[#2a2c2a]" />
          <div className="w-12 h-4 rounded bg-[#2a2c2a]" />
          <div className="w-16 h-4 rounded bg-[#2a2c2a]" />
        </div>
      </div>
    </div>
  );
}

export function PropertyCardMobileSkeleton() {
  return (
    <div
      className="flex gap-3 rounded-[10px] overflow-hidden p-3 animate-pulse"
      style={{
        background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
      }}
    >
      <div className="shrink-0 w-[110px] h-[110px] rounded-[8px] bg-[#1a1c1a]" />
      <div className="flex flex-col flex-1 py-0.5">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-14 h-4 rounded bg-[#2a2c2a]" />
          <div className="w-20 h-4 rounded bg-[#2a2c2a]" />
        </div>
        <div className="w-full h-5 rounded bg-[#2a2c2a] mb-2" />
        <div className="w-2/3 h-4 rounded bg-[#2a2c2a] mb-auto" />
        <div className="flex items-center gap-3 mt-2">
          <div className="w-8 h-3 rounded bg-[#2a2c2a]" />
          <div className="w-8 h-3 rounded bg-[#2a2c2a]" />
          <div className="w-12 h-3 rounded bg-[#2a2c2a]" />
        </div>
      </div>
    </div>
  );
}
