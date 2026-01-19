'use client';

import { useUpload, type UploadItem } from '@/app/contexts/UploadContext';
import { motion, AnimatePresence } from 'framer-motion';

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function UploadItemRow({ item }: { item: UploadItem }) {
  const { cancelUpload, retryUpload, removeUpload } = useUpload();

  const isVideo = item.uploadType === 'video';
  const statusColors = {
    queued: 'text-[#9CA3AF]',
    uploading: 'text-[#A2FE00]',
    completed: 'text-green-400',
    error: 'text-red-400',
    cancelled: 'text-[#9CA3AF]',
  };

  return (
    <div className="p-3 border-b border-white/10 last:border-b-0">
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-0.5">
          {isVideo ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={statusColors[item.status]}>
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={statusColors[item.status]}>
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-[#F3F4F6] truncate">{item.fileName}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs text-[#9CA3AF]">
              {item.status === 'uploading'
                ? `${formatBytes(item.bytesUploaded)} / ${formatBytes(item.fileSize)}`
                : item.status === 'completed'
                ? formatBytes(item.fileSize)
                : item.status === 'error'
                ? item.error || 'Upload failed'
                : item.status === 'cancelled'
                ? 'Cancelled'
                : 'Queued'}
            </span>
          </div>
          {(item.status === 'uploading' || item.status === 'queued') && (
            <div className="mt-2 h-1 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}>
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: '#A2FE00' }}
                initial={{ width: 0 }}
                animate={{ width: `${item.progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          )}
        </div>
        <div className="flex-shrink-0 flex items-center gap-1">
          {item.status === 'uploading' && (
            <button
              onClick={() => cancelUpload(item.id)}
              className="p-1 hover:bg-white/10 rounded transition-colors"
              title="Cancel"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[#9CA3AF]">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
          {item.status === 'error' && (
            <button
              onClick={() => retryUpload(item.id)}
              className="p-1 hover:bg-white/10 rounded transition-colors"
              title="Retry"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[#9CA3AF]">
                <polyline points="23 4 23 10 17 10" />
                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
              </svg>
            </button>
          )}
          {(item.status === 'completed' || item.status === 'cancelled' || item.status === 'error') && (
            <button
              onClick={() => removeUpload(item.id)}
              className="p-1 hover:bg-white/10 rounded transition-colors"
              title="Dismiss"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[#9CA3AF]">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function UploadToast() {
  const { uploads, isMinimized, setIsMinimized, clearCompleted } = useUpload();

  const activeUploads = uploads.filter((u) => u.status === 'uploading' || u.status === 'queued');
  const completedUploads = uploads.filter((u) => u.status === 'completed');
  const hasUploads = uploads.length > 0;

  if (!hasUploads) return null;

  const totalProgress = activeUploads.length > 0
    ? Math.round(activeUploads.reduce((sum, u) => sum + u.progress, 0) / activeUploads.length)
    : 100;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        className="fixed bottom-4 right-4 z-50 w-80"
        style={{
          backgroundColor: '#1A1A1A',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '12px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
        }}
      >
        <div
          className="flex items-center justify-between px-4 py-3 cursor-pointer"
          onClick={() => setIsMinimized(!isMinimized)}
          style={{ borderBottom: isMinimized ? 'none' : '1px solid rgba(255, 255, 255, 0.1)' }}
        >
          <div className="flex items-center gap-2">
            {activeUploads.length > 0 ? (
              <svg
                className="animate-spin text-[#A2FE00]"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M21 12a9 9 0 11-6.219-8.56" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-green-400">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            )}
            <span className="text-sm font-medium text-[#F3F4F6]" style={{ fontFamily: 'var(--font-space-grotesk)' }}>
              {activeUploads.length > 0
                ? `Uploading ${activeUploads.length} file${activeUploads.length > 1 ? 's' : ''} (${totalProgress}%)`
                : `${completedUploads.length} upload${completedUploads.length > 1 ? 's' : ''} complete`}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {completedUploads.length > 0 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  clearCompleted();
                }}
                className="text-xs text-[#9CA3AF] hover:text-[#F3F4F6] transition-colors"
              >
                Clear
              </button>
            )}
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className={`text-[#9CA3AF] transition-transform ${isMinimized ? 'rotate-180' : ''}`}
            >
              <polyline points="18 15 12 9 6 15" />
            </svg>
          </div>
        </div>

        <AnimatePresence>
          {!isMinimized && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="max-h-64 overflow-y-auto">
                {uploads.map((item) => (
                  <UploadItemRow key={item.id} item={item} />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  );
}
