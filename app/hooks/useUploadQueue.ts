'use client';

import { useCallback } from 'react';
import { useUpload } from '@/app/contexts/UploadContext';

export function useUploadQueue() {
  const { uploads, addUpload } = useUpload();

  const startUpload = useCallback(
    async (file: File, type: 'video' | 'thumbnail', courseId: string) => {
      return addUpload(file, type, courseId);
    },
    [addUpload]
  );

  return {
    uploads,
    startUpload,
  };
}
