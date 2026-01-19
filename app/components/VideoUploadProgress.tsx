'use client';

interface VideoUploadProgressProps {
  progress: number;
  bytesUploaded: number;
  bytesTotal: number;
  isPaused: boolean;
  onPause: () => void;
  onResume: () => void;
  onCancel: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

export default function VideoUploadProgress({
  progress,
  bytesUploaded,
  bytesTotal,
  isPaused,
  onPause,
  onResume,
  onCancel,
}: VideoUploadProgressProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-sm">
        <span className="text-[#F3F4F6]" style={{ fontFamily: 'var(--font-space-grotesk)' }}>
          {isPaused ? 'Paused' : 'Uploading...'}
        </span>
        <span className="text-[#A2FE00]" style={{ fontFamily: 'var(--font-space-grotesk)' }}>
          {progress}%
        </span>
      </div>

      <div
        className="w-full h-2 rounded-full overflow-hidden"
        style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
      >
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${progress}%`,
            background: isPaused
              ? 'rgba(251, 191, 36, 0.8)'
              : 'linear-gradient(90deg, #008B01 0%, #9BF401 100%)',
          }}
        />
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs text-[#9CA3AF]" style={{ fontFamily: 'var(--font-space-grotesk)' }}>
          {formatBytes(bytesUploaded)} / {formatBytes(bytesTotal)}
        </span>

        <div className="flex gap-2">
          {isPaused ? (
            <button
              type="button"
              onClick={onResume}
              className="flex items-center gap-1 px-3 py-1.5 rounded text-sm text-[#A2FE00] hover:bg-white/5 transition-colors"
              style={{ fontFamily: 'var(--font-space-grotesk)' }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              Resume
            </button>
          ) : (
            <button
              type="button"
              onClick={onPause}
              className="flex items-center gap-1 px-3 py-1.5 rounded text-sm text-[#fbbf24] hover:bg-white/5 transition-colors"
              style={{ fontFamily: 'var(--font-space-grotesk)' }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="6" y="4" width="4" height="16" />
                <rect x="14" y="4" width="4" height="16" />
              </svg>
              Pause
            </button>
          )}
          <button
            type="button"
            onClick={onCancel}
            className="flex items-center gap-1 px-3 py-1.5 rounded text-sm text-red-400 hover:bg-white/5 transition-colors"
            style={{ fontFamily: 'var(--font-space-grotesk)' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
