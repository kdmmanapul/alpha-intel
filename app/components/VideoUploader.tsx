'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import * as tus from 'tus-js-client';
import { createClient } from '@/lib/supabase/client';
import VideoUploadProgress from './VideoUploadProgress';

interface VideoUploaderProps {
  courseId?: string;
  onUploadComplete: (url: string, path: string) => void;
  onUploadError?: (error: string) => void;
  existingUrl?: string;
}

const STORAGE_KEY_PREFIX = 'tus_upload_';

export default function VideoUploader({
  courseId,
  onUploadComplete,
  onUploadError,
  existingUrl,
}: VideoUploaderProps) {
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [bytesUploaded, setBytesUploaded] = useState(0);
  const [bytesTotal, setBytesTotal] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(existingUrl || null);
  const uploadRef = useRef<tus.Upload | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const supabase = createClient();

  useEffect(() => {
    if (existingUrl) {
      setUploadedUrl(existingUrl);
    }
  }, [existingUrl]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    const allowedTypes = ['video/mp4', 'video/webm', 'video/quicktime'];
    if (!allowedTypes.includes(selectedFile.type)) {
      setError('Invalid file type. Allowed: MP4, WebM, MOV');
      return;
    }

    const maxSize = 500 * 1024 * 1024;
    if (selectedFile.size > maxSize) {
      setError('File too large. Maximum size is 500MB');
      return;
    }

    setFile(selectedFile);
    setError(null);
    setProgress(0);
    setBytesUploaded(0);
    setBytesTotal(selectedFile.size);
    setUploadedUrl(null);
  }, []);

  const startUpload = useCallback(async () => {
    if (!file || !supabase) return;

    setIsUploading(true);
    setError(null);
    setIsPaused(false);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error('Not authenticated');
      }

      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      if (!supabaseUrl) {
        throw new Error('Supabase URL not configured');
      }

      const timestamp = Date.now();
      const sanitizedFilename = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const filePath = `videos/${timestamp}-${sanitizedFilename}`;
      const storageKey = `${STORAGE_KEY_PREFIX}${filePath}`;

      const upload = new tus.Upload(file, {
        endpoint: `${supabaseUrl}/storage/v1/upload/resumable`,
        retryDelays: [0, 1000, 3000, 5000, 10000],
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
        uploadDataDuringCreation: true,
        removeFingerprintOnSuccess: true,
        metadata: {
          bucketName: 'courses',
          objectName: filePath,
          contentType: file.type,
          cacheControl: '3600',
        },
        chunkSize: 6 * 1024 * 1024,
        onError: (err) => {
          console.error('Upload error:', err);
          setError(err.message || 'Upload failed');
          setIsUploading(false);
          onUploadError?.(err.message || 'Upload failed');
          localStorage.removeItem(storageKey);
        },
        onProgress: (uploaded, total) => {
          const percentage = Math.round((uploaded / total) * 100);
          setProgress(percentage);
          setBytesUploaded(uploaded);
          setBytesTotal(total);
        },
        onSuccess: async () => {
          setIsUploading(false);
          localStorage.removeItem(storageKey);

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
                uploadType: 'video',
              }),
            });
          } catch {
            // Silent fail - the URL is still valid
          }

          onUploadComplete(publicUrl, filePath);
        },
      });

      uploadRef.current = upload;

      const previousUploads = await upload.findPreviousUploads();
      if (previousUploads.length > 0) {
        upload.resumeFromPreviousUpload(previousUploads[0]);
      }

      upload.start();

      localStorage.setItem(storageKey, JSON.stringify({
        fileName: file.name,
        fileSize: file.size,
        filePath,
        timestamp,
      }));
    } catch (err) {
      console.error('Upload setup error:', err);
      setError(err instanceof Error ? err.message : 'Failed to start upload');
      setIsUploading(false);
    }
  }, [file, supabase, courseId, onUploadComplete, onUploadError]);

  const pauseUpload = useCallback(() => {
    if (uploadRef.current) {
      uploadRef.current.abort();
      setIsPaused(true);
    }
  }, []);

  const resumeUpload = useCallback(() => {
    if (uploadRef.current) {
      uploadRef.current.start();
      setIsPaused(false);
    }
  }, []);

  const cancelUpload = useCallback(() => {
    if (uploadRef.current) {
      uploadRef.current.abort();
      uploadRef.current = null;
    }
    setFile(null);
    setProgress(0);
    setBytesUploaded(0);
    setBytesTotal(0);
    setIsUploading(false);
    setIsPaused(false);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const removeVideo = useCallback(() => {
    setUploadedUrl(null);
    setFile(null);
    setProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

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

      {uploadedUrl ? (
        <div className="space-y-3">
          <div
            className="relative w-full rounded-lg overflow-hidden"
            style={{ backgroundColor: '#000', aspectRatio: '16/9' }}
          >
            <video
              src={uploadedUrl}
              controls
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-green-400 flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 6L9 17l-5-5" />
              </svg>
              Video uploaded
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
      ) : isUploading || file ? (
        <div className="space-y-3">
          {file && (
            <div className="flex items-center gap-3 text-sm text-[#9CA3AF]">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              <span className="truncate">{file.name}</span>
              <span className="flex-shrink-0">({(file.size / (1024 * 1024)).toFixed(1)} MB)</span>
            </div>
          )}

          {isUploading && (
            <VideoUploadProgress
              progress={progress}
              bytesUploaded={bytesUploaded}
              bytesTotal={bytesTotal}
              isPaused={isPaused}
              onPause={pauseUpload}
              onResume={resumeUpload}
              onCancel={cancelUpload}
            />
          )}

          {!isUploading && file && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={startUpload}
                className="px-4 py-2 rounded-lg text-black text-sm font-medium"
                style={{ background: 'linear-gradient(90deg, #008B01 0%, #9BF401 100%)' }}
              >
                Start Upload
              </button>
              <button
                type="button"
                onClick={cancelUpload}
                className="px-4 py-2 rounded-lg text-[#9CA3AF] text-sm hover:text-white transition-colors"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      ) : (
        <div
          className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors hover:border-[#A2FE00]/50"
          style={{ borderColor: 'rgba(255, 255, 255, 0.2)' }}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            onChange={handleFileSelect}
            className="hidden"
          />
          <svg
            className="mx-auto mb-4 text-[#9CA3AF]"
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
          <p className="text-[#F3F4F6] text-sm mb-1" style={{ fontFamily: 'var(--font-space-grotesk)' }}>
            Click to upload video
          </p>
          <p className="text-[#9CA3AF] text-xs" style={{ fontFamily: 'var(--font-space-grotesk)' }}>
            MP4, WebM, MOV up to 500MB
          </p>
        </div>
      )}
    </div>
  );
}
