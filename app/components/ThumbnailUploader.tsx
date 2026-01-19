'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

interface ThumbnailUploaderProps {
  courseId?: string;
  onUploadComplete: (url: string, path: string) => void;
  onUploadError?: (error: string) => void;
  existingUrl?: string;
}

export default function ThumbnailUploader({
  courseId,
  onUploadComplete,
  onUploadError,
  existingUrl,
}: ThumbnailUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(existingUrl || null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(existingUrl || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const supabase = createClient();

  useEffect(() => {
    if (existingUrl) {
      setUploadedUrl(existingUrl);
      setPreviewUrl(existingUrl);
    }
  }, [existingUrl]);

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile || !supabase) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(selectedFile.type)) {
      setError('Invalid file type. Allowed: JPEG, PNG, WebP');
      return;
    }

    const maxSize = 10 * 1024 * 1024;
    if (selectedFile.size > maxSize) {
      setError('File too large. Maximum size is 10MB');
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);

    setIsUploading(true);
    setError(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error('Not authenticated');
      }

      const timestamp = Date.now();
      const sanitizedFilename = selectedFile.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const filePath = `thumbnails/${timestamp}-${sanitizedFilename}`;

      const { error: uploadError } = await supabase.storage
        .from('courses')
        .upload(filePath, selectedFile, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) {
        throw uploadError;
      }

      const { data: publicUrlData } = supabase.storage
        .from('courses')
        .getPublicUrl(filePath);

      const publicUrl = publicUrlData.publicUrl;
      setUploadedUrl(publicUrl);

      try {
        await fetch('/api/courses/upload/complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            courseId,
            filePath,
            uploadType: 'thumbnail',
          }),
        });
      } catch {
        // Silent fail
      }

      onUploadComplete(publicUrl, filePath);
    } catch (err) {
      console.error('Thumbnail upload error:', err);
      const message = err instanceof Error ? err.message : 'Failed to upload thumbnail';
      setError(message);
      setPreviewUrl(existingUrl || null);
      onUploadError?.(message);
    } finally {
      setIsUploading(false);
    }
  }, [supabase, courseId, existingUrl, onUploadComplete, onUploadError]);

  const removeThumbnail = useCallback(() => {
    setUploadedUrl(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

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

      {previewUrl ? (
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
            {isUploading && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <div className="flex items-center gap-2 text-white">
                  <svg
                    className="animate-spin"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M21 12a9 9 0 11-6.219-8.56" />
                  </svg>
                  Uploading...
                </div>
              </div>
            )}
          </div>
          {!isUploading && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-green-400 flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
                Thumbnail uploaded
              </span>
              <button
                type="button"
                onClick={removeThumbnail}
                className="text-sm text-red-400 hover:text-red-300 transition-colors"
              >
                Remove
              </button>
            </div>
          )}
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
