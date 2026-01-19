'use client';

import { useState, useRef, useCallback, useEffect } from 'react';

interface VideoUploaderProps {
  onFileSelect: (file: File | null) => void;
  existingUrl?: string;
  selectedFile?: File | null;
}

export default function VideoUploader({
  onFileSelect,
  existingUrl,
  selectedFile,
}: VideoUploaderProps) {
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(existingUrl || null);
  const [isDragging, setIsDragging] = useState(false);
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

  const validateFile = useCallback((file: File): boolean => {
    const allowedTypes = ['video/mp4', 'video/webm', 'video/quicktime'];
    if (!allowedTypes.includes(file.type)) {
      setError('Invalid file type. Allowed: MP4, WebM, MOV');
      return false;
    }

    const maxSize = 500 * 1024 * 1024;
    if (file.size > maxSize) {
      setError('File too large. Maximum size is 500MB');
      return false;
    }

    return true;
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    if (!validateFile(file)) {
      onFileSelect(null);
      return;
    }

    onFileSelect(file);
  }, [validateFile, onFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    setError(null);
    if (!validateFile(file)) {
      onFileSelect(null);
      return;
    }

    onFileSelect(file);
  }, [validateFile, onFileSelect]);

  const removeVideo = useCallback(() => {
    setPreviewUrl(null);
    setError(null);
    onFileSelect(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [onFileSelect]);

  const hasVideo = previewUrl || selectedFile;

  return (
    <div className="space-y-4">
      {error && (
        <div
          className="p-3 rounded-lg text-red-400 text-sm"
          style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)' }}
        >
          {error}
        </div>
      )}

      {hasVideo && previewUrl ? (
        <div className="space-y-3">
          <div
            className="relative w-full rounded-lg overflow-hidden"
            style={{ backgroundColor: '#000', aspectRatio: '16/9' }}
          >
            <video
              src={previewUrl}
              controls
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#9CA3AF] flex items-center gap-2">
              {selectedFile ? (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polygon points="5 3 19 12 5 21 5 3" />
                  </svg>
                  {selectedFile.name} ({(selectedFile.size / (1024 * 1024)).toFixed(1)} MB)
                </>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-green-400">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                  <span className="text-green-400">Video uploaded</span>
                </>
              )}
            </span>
            <button
              type="button"
              onClick={removeVideo}
              className="text-sm text-red-400 hover:text-red-300 transition-colors"
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            isDragging ? 'border-[#A2FE00] bg-[#A2FE00]/5' : 'hover:border-[#A2FE00]/50'
          }`}
          style={{ borderColor: isDragging ? '#A2FE00' : 'rgba(255, 255, 255, 0.2)' }}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            onChange={handleFileSelect}
            className="hidden"
          />
          <svg
            className={`mx-auto mb-4 ${isDragging ? 'text-[#A2FE00]' : 'text-[#9CA3AF]'}`}
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          <p className={`text-sm mb-1 ${isDragging ? 'text-[#A2FE00]' : 'text-[#F3F4F6]'}`} style={{ fontFamily: 'var(--font-space-grotesk)' }}>
            {isDragging ? 'Drop video here' : 'Drag & drop or click to upload'}
          </p>
          <p className="text-[#9CA3AF] text-xs" style={{ fontFamily: 'var(--font-space-grotesk)' }}>
            MP4, WebM, MOV up to 500MB
          </p>
        </div>
      )}
    </div>
  );
}
