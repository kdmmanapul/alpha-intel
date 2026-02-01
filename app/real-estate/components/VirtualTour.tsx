'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';

interface VirtualTourProps {
  url: string;
  title: string;
}

function getEmbedUrl(url: string): string | null {
  // YouTube
  const youtubeMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]+)/);
  if (youtubeMatch) {
    return `https://www.youtube.com/embed/${youtubeMatch[1]}?rel=0&modestbranding=1`;
  }

  // Vimeo
  const vimeoMatch = url.match(/(?:vimeo\.com\/)(\d+)/);
  if (vimeoMatch) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  }

  return null;
}

export default function VirtualTour({ url, title }: VirtualTourProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  const embedUrl = useMemo(() => getEmbedUrl(url), [url]);

  if (!embedUrl) {
    return null;
  }

  return (
    <div className="space-y-4">
      <h3
        className="text-white text-lg flex items-center gap-2"
        style={{
          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
          fontWeight: 600,
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#A2FE00" strokeWidth="2">
          <polygon points="5 3 19 12 5 21 5 3" />
        </svg>
        Virtual Tour
      </h3>

      <div
        className="relative w-full aspect-video rounded-[12px] overflow-hidden"
        style={{ backgroundColor: '#1a1c1a' }}
      >
        {isPlaying ? (
          <iframe
            src={embedUrl}
            title={`Virtual tour of ${title}`}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <motion.button
              onClick={() => setIsPlaying(true)}
              className="w-20 h-20 rounded-full flex items-center justify-center"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              style={{
                background: 'linear-gradient(135deg, rgba(0, 139, 1, 0.9) 0%, rgba(162, 254, 0, 0.9) 100%)',
                boxShadow: '0px 0px 30px rgba(162, 254, 0, 0.4)',
              }}
            >
              <svg
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="#090B09"
                style={{ marginLeft: '4px' }}
              >
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
            </motion.button>
          </div>
        )}

        {!isPlaying && (
          <div
            className="absolute bottom-0 left-0 right-0 h-24 pointer-events-none"
            style={{
              background: 'linear-gradient(to top, rgba(20, 22, 20, 0.9) 0%, transparent 100%)',
            }}
          />
        )}
      </div>

      <p
        className="text-[#9CA3AF] text-sm"
        style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
      >
        Take a virtual tour of {title}
      </p>
    </div>
  );
}
