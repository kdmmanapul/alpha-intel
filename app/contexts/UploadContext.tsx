'use client';

import { createContext, useContext, useState, useCallback, useRef, type ReactNode } from 'react';
import * as tus from 'tus-js-client';
import { createClient } from '@/lib/supabase/client';

export interface UploadItem {
  id: string;
  fileName: string;
  fileSize: number;
  filePath: string;
  uploadType: 'video' | 'thumbnail';
  status: 'queued' | 'uploading' | 'completed' | 'error' | 'cancelled';
  progress: number;
  bytesUploaded: number;
  error?: string;
  publicUrl?: string;
  courseId?: string;
  consumed?: boolean;
}

interface UploadContextType {
  uploads: UploadItem[];
  addUpload: (
    file: File,
    type: 'video' | 'thumbnail',
    courseId: string
  ) => Promise<{ uploadId: string; filePath: string; publicUrl: string }>;
  removeUpload: (id: string) => void;
  cancelUpload: (id: string) => void;
  retryUpload: (id: string) => void;
  clearCompleted: () => void;
  getLatestUpload: (type: 'video' | 'thumbnail') => UploadItem | undefined;
  consumeUpload: (id: string) => void;
  isMinimized: boolean;
  setIsMinimized: (value: boolean) => void;
}

const UploadContext = createContext<UploadContextType | null>(null);

export function useUpload() {
  const context = useContext(UploadContext);
  if (!context) {
    throw new Error('useUpload must be used within an UploadProvider');
  }
  return context;
}

interface UploadRef {
  upload: tus.Upload | null;
  file: File;
  type: 'video' | 'thumbnail';
  courseId: string;
}

export function UploadProvider({ children }: { children: ReactNode }) {
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [isMinimized, setIsMinimized] = useState(false);
  const uploadRefs = useRef<Map<string, UploadRef>>(new Map());
  const supabase = createClient();
  const processingQueue = useRef(false);

  const processQueue = useCallback(async () => {
    if (processingQueue.current) return;
    processingQueue.current = true;

    setUploads((current) => {
      const uploading = current.find((u) => u.status === 'uploading');
      if (uploading) return current;

      const queued = current.find((u) => u.status === 'queued');
      if (!queued) {
        processingQueue.current = false;
        return current;
      }

      const ref = uploadRefs.current.get(queued.id);
      if (ref?.upload) {
        ref.upload.start();
      }

      return current.map((u) =>
        u.id === queued.id ? { ...u, status: 'uploading' as const } : u
      );
    });

    processingQueue.current = false;
  }, []);

  const addUpload = useCallback(
    async (
      file: File,
      type: 'video' | 'thumbnail',
      courseId: string
    ): Promise<{ uploadId: string; filePath: string; publicUrl: string }> => {
      const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const timestamp = Date.now();
      const sanitizedFilename = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const folder = type === 'video' ? 'videos' : 'thumbnails';
      const filePath = `${folder}/${timestamp}-${sanitizedFilename}`;
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const publicUrl = `${supabaseUrl}/storage/v1/object/public/courses/${filePath}`;

      const newUpload: UploadItem = {
        id,
        fileName: file.name,
        fileSize: file.size,
        filePath,
        uploadType: type,
        status: 'queued',
        progress: 0,
        bytesUploaded: 0,
        courseId,
        publicUrl,
      };

      setUploads((current) => [...current, newUpload]);

      try {
        if (!supabase) {
          throw new Error('Database not configured');
        }

        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.access_token) {
          throw new Error('Not authenticated');
        }

        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        if (!supabaseUrl) {
          throw new Error('Supabase URL not configured');
        }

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
            setUploads((current) =>
              current.map((u) =>
                u.id === id
                  ? { ...u, status: 'error' as const, error: err.message || 'Upload failed' }
                  : u
              )
            );
            setTimeout(processQueue, 100);
          },
          onProgress: (uploaded, total) => {
            const percentage = Math.round((uploaded / total) * 100);
            setUploads((current) =>
              current.map((u) =>
                u.id === id
                  ? { ...u, progress: percentage, bytesUploaded: uploaded }
                  : u
              )
            );
          },
          onSuccess: async () => {
            try {
              await fetch('/api/courses/upload/complete', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  courseId,
                  filePath,
                  uploadType: type,
                  fileSize: file.size,
                }),
              });
            } catch {
              // Silent fail
            }

            setUploads((current) =>
              current.map((u) =>
                u.id === id
                  ? { ...u, status: 'completed' as const, progress: 100 }
                  : u
              )
            );

            setTimeout(processQueue, 100);
          },
        });

        uploadRefs.current.set(id, { upload, file, type, courseId });

        const previousUploads = await upload.findPreviousUploads();
        if (previousUploads.length > 0) {
          upload.resumeFromPreviousUpload(previousUploads[0]);
        }

        setTimeout(processQueue, 100);
      } catch (err) {
        setUploads((current) =>
          current.map((u) =>
            u.id === id
              ? { ...u, status: 'error' as const, error: err instanceof Error ? err.message : 'Failed to start upload' }
              : u
          )
        );
      }

      return { uploadId: id, filePath, publicUrl };
    },
    [supabase, processQueue]
  );

  const removeUpload = useCallback((id: string) => {
    const ref = uploadRefs.current.get(id);
    if (ref?.upload) {
      ref.upload.abort();
    }
    uploadRefs.current.delete(id);
    setUploads((current) => current.filter((u) => u.id !== id));
  }, []);

  const cancelUpload = useCallback((id: string) => {
    const ref = uploadRefs.current.get(id);
    if (ref?.upload) {
      ref.upload.abort();
    }
    setUploads((current) =>
      current.map((u) =>
        u.id === id ? { ...u, status: 'cancelled' as const } : u
      )
    );
    setTimeout(processQueue, 100);
  }, [processQueue]);

  const retryUpload = useCallback(
    async (id: string) => {
      const ref = uploadRefs.current.get(id);
      if (!ref) return;

      setUploads((current) =>
        current.map((u) =>
          u.id === id ? { ...u, status: 'queued' as const, progress: 0, bytesUploaded: 0, error: undefined } : u
        )
      );

      setTimeout(processQueue, 100);
    },
    [processQueue]
  );

  const clearCompleted = useCallback(() => {
    setUploads((current) =>
      current.filter((u) => u.status !== 'completed' && u.status !== 'cancelled')
    );
  }, []);

  const getLatestUpload = useCallback(
    (type: 'video' | 'thumbnail'): UploadItem | undefined => {
      return uploads
        .filter((u) => u.uploadType === type && !u.consumed)
        .sort((a, b) => {
          const aTime = parseInt(a.id.split('-')[0]) || 0;
          const bTime = parseInt(b.id.split('-')[0]) || 0;
          return bTime - aTime;
        })[0];
    },
    [uploads]
  );

  const consumeUpload = useCallback((id: string) => {
    setUploads((current) =>
      current.map((u) => (u.id === id ? { ...u, consumed: true } : u))
    );
  }, []);

  return (
    <UploadContext.Provider
      value={{
        uploads,
        addUpload,
        removeUpload,
        cancelUpload,
        retryUpload,
        clearCompleted,
        getLatestUpload,
        consumeUpload,
        isMinimized,
        setIsMinimized,
      }}
    >
      {children}
    </UploadContext.Provider>
  );
}
