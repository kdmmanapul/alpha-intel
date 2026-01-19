'use client';

import { useState, useRef, useCallback, useEffect } from 'react';

interface ThumbnailUploaderProps {
  onFileSelect: (file: File | null) => void;
  existingUrl?: string;
  selectedFile?: File | null;
}

export default function ThumbnailUploader({
  onFileSelect,
  existingUrl,
  selectedFile,
}: ThumbnailUploaderProps) {
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(existingUrl || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (existingUrl && !selectedFile) {
      setPreviewUrl(existingUrl);
    }
  }, [existingUrl, selectedFile]);

  useEffect(() => {
    if (selectedFile) {
      const objectUrl = URL.createObjectURL(selectedFile);
      setPreviewUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }
  }, [selectedFile]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError('Invalid file type. Allowed: JPEG, PNG, WebP');
      onFileSelect(null);
      return;
    }

    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      setError('File too large. Maximum size is 10MB');
      onFileSelect(null);
      return;
    }

    setError(null);
    onFileSelect(file);
  }, [onFileSelect]);

  const removeThumbnail = useCallback(() => {
    setPreviewUrl(null);
    setError(null);
    onFileSelect(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [onFileSelect]);

  const hasThumbnail = previewUrl || selectedFile;

  return (
    <div className="space-y-3">
      {error && (
        <div
          className="p-3 rounded-lg text-red-400 text-sm"
          style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)' }}
        >
          {error}
        </div>
      )}

      {hasThumbnail && previewUrl ? (
        <div className="space-y-3">
          <div
            className="relative w-full rounded-lg overflow-hidden"
            style={{ backgroundColor: '#2D2D2D', aspectRatio: '16/9' }}
          >
            <img
              src={previewUrl}
              alt="Thumbnail preview"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#9CA3AF] flex items-center gap-2">
              {selectedFile ? (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                  </svg>
                  {selectedFile.name}
                </>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-green-400">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                  <span className="text-green-400">Thumbnail uploaded</span>
                </>
              )}
            </span>
            <button
              type="button"
              onClick={removeThumbnail}
              className="text-sm text-red-400 hover:text-red-300 transition-colors"
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        <div
          className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors hover:border-[#A2FE00]/50"
          style={{ borderColor: 'rgba(255, 255, 255, 0.2)' }}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileSelect}
            className="hidden"
          />
          <svg
            className="mx-auto mb-3 text-[#9CA3AF]"
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
          <p className="text-[#F3F4F6] text-sm mb-1" style={{ fontFamily: 'var(--font-space-grotesk)' }}>
            Click to upload thumbnail
          </p>
          <p className="text-[#9CA3AF] text-xs" style={{ fontFamily: 'var(--font-space-grotesk)' }}>
            JPEG, PNG, WebP up to 10MB
          </p>
        </div>
      )}
    </div>
  );
}
