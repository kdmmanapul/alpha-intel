'use client';

import type { MouseEvent } from 'react';
import Link from 'next/link';
import type { Article } from '@/lib/types/article';
import ArticleImagePlaceholder from '../../ArticleImagePlaceholder';

interface FeaturedArticleSlideProps {
  article: Article;
  onOpen: (event: MouseEvent<HTMLAnchorElement>) => void;
}

function formatPublishedDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export default function FeaturedArticleSlide({ article, onOpen }: FeaturedArticleSlideProps) {
  return (
    <Link href={`/article/${article.id}`} onClick={onOpen} className="block">
      <div className="flex flex-col md:flex-row gap-6">
        <div className="relative w-full md:w-1/2 h-[220px] sm:h-[280px] rounded-xl overflow-hidden flex-shrink-0">
          {article.image_url ? (
            <img
              src={article.image_url}
              alt={article.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <ArticleImagePlaceholder />
          )}
        </div>

        <div className="flex flex-col justify-center flex-1 min-w-0 font-space-grotesk">
          {article.category && (
            <span className="inline-block px-3 py-1 rounded-full text-xs font-medium mb-3 w-fit bg-[#A2FE00]/15 text-[#A2FE00]">
              {article.category}
            </span>
          )}

          <h3 className="text-white text-xl sm:text-2xl font-bold mb-3 line-clamp-3">
            {article.title}
          </h3>

          {article.excerpt && (
            <p className="text-[#9CA3AF] text-sm mb-4 line-clamp-4 leading-[1.6]">
              {article.excerpt}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-500">
            {article.author_name && (
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#A2FE00] to-[#008B01] flex items-center justify-center">
                  <span className="text-black text-xs font-bold">
                    {article.author_name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <span className="text-[#BED8C2]">{article.author_name}</span>
              </div>
            )}
            <span>{formatPublishedDate(article.created_at)}</span>
          </div>

          <div className="mt-4 inline-flex items-center gap-2 text-[#A2FE00] text-sm font-medium hover:underline">
            Read Full Article
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    </Link>
  );
}
