'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import type { Article } from '@/lib/types/article';
import ArticleImagePlaceholder from '../ArticleImagePlaceholder';

interface FeaturedArticlesModalProps {
  isOpen: boolean;
  onClose: () => void;
  articles: Article[];
  onDontShowToday: () => void;
}

const STORAGE_KEY = 'featured_articles_dismissed_date';

export function shouldShowFeaturedModal(): boolean {
  if (typeof window === 'undefined') return false;
  const dismissedDate = localStorage.getItem(STORAGE_KEY);
  if (!dismissedDate) return true;

  const today = new Date().toDateString();
  return dismissedDate !== today;
}

export function dismissFeaturedModalForToday(): void {
  if (typeof window === 'undefined') return;
  const today = new Date().toDateString();
  localStorage.setItem(STORAGE_KEY, today);
}

export default function FeaturedArticlesModal({
  isOpen,
  onClose,
  articles,
  onDontShowToday,
}: FeaturedArticlesModalProps) {
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [dontShowAgain, setDontShowAgain] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCarouselIndex(0);
    }
  }, [isOpen]);

  // Preload all article images when modal opens
  useEffect(() => {
    if (isOpen && articles.length > 0) {
      articles.forEach((article) => {
        if (article.image_url) {
          const img = new window.Image();
          img.src = article.image_url;
        }
      });
    }
  }, [isOpen, articles]);

  const goToPrevious = () => {
    setCarouselIndex(prev => prev > 0 ? prev - 1 : articles.length - 1);
  };

  const goToNext = () => {
    setCarouselIndex(prev => prev < articles.length - 1 ? prev + 1 : 0);
  };

  const handleClose = () => {
    if (dontShowAgain) {
      onDontShowToday();
    }
    onClose();
  };

  const handleCheckboxChange = () => {
    setDontShowAgain(!dontShowAgain);
  };

  if (articles.length === 0) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-[9998]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            style={{
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              backdropFilter: 'blur(12px)',
            }}
            onClick={handleClose}
          />

          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              className="w-full max-w-4xl pointer-events-auto"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="rounded-2xl overflow-hidden relative"
                style={{
                  background: 'linear-gradient(145deg, rgba(32, 34, 32, 0.98) 0%, rgba(20, 22, 20, 0.98) 100%)',
                  border: '1px solid rgba(162, 254, 0, 0.2)',
                  boxShadow: '0px 25px 80px rgba(0, 0, 0, 0.6), 0px 0px 40px rgba(162, 254, 0, 0.1)',
                }}
              >
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-white/10">
                  <h2
                    className="text-2xl font-bold text-white"
                    style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                  >
                    Featured Articles
                  </h2>
                  <button
                    onClick={handleClose}
                    className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-white transition-colors"
                    style={{ background: 'rgba(255, 255, 255, 0.06)' }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>

                {/* Full Article Preview */}
                <div className="p-6">
                  {articles[carouselIndex] && (
                    <Link
                      href={`/article/${articles[carouselIndex].id}`}
                      onClick={handleClose}
                      className="block"
                    >
                      <div className="flex flex-col md:flex-row gap-6">
                        {/* Image */}
                        <div className="relative w-full md:w-1/2 h-[280px] rounded-xl overflow-hidden flex-shrink-0">
                          {articles[carouselIndex].image_url ? (
                            <img
                              src={articles[carouselIndex].image_url}
                              alt={articles[carouselIndex].title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ArticleImagePlaceholder />
                          )}
                        </div>

                        {/* Content */}
                        <div className="flex flex-col justify-center flex-1">
                          {articles[carouselIndex].category && (
                            <span
                              className="inline-block px-3 py-1 rounded-full text-xs font-medium mb-3 w-fit"
                              style={{
                                backgroundColor: 'rgba(162, 254, 0, 0.15)',
                                color: '#A2FE00',
                                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                              }}
                            >
                              {articles[carouselIndex].category}
                            </span>
                          )}

                          <h3
                            className="text-white text-2xl font-bold mb-3 line-clamp-3"
                            style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                          >
                            {articles[carouselIndex].title}
                          </h3>

                          {articles[carouselIndex].excerpt && (
                            <p
                              className="text-[#9CA3AF] text-sm mb-4 line-clamp-4"
                              style={{
                                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                                lineHeight: '1.6',
                              }}
                            >
                              {articles[carouselIndex].excerpt}
                            </p>
                          )}

                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            {articles[carouselIndex].author_name && (
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#A2FE00] to-[#008B01] flex items-center justify-center">
                                  <span className="text-black text-xs font-bold">
                                    {articles[carouselIndex].author_name.charAt(0).toUpperCase()}
                                  </span>
                                </div>
                                <span
                                  className="text-[#BED8C2]"
                                  style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                                >
                                  {articles[carouselIndex].author_name}
                                </span>
                              </div>
                            )}
                            <span
                              className="text-gray-500"
                              style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                            >
                              {new Date(articles[carouselIndex].created_at).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                              })}
                            </span>
                          </div>

                          <div
                            className="mt-4 inline-flex items-center gap-2 text-[#A2FE00] text-sm font-medium hover:underline"
                            style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                          >
                            Read Full Article
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M5 12h14M12 5l7 7-7 7" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </Link>
                  )}

                  {/* Navigation - only show if multiple articles */}
                  {articles.length > 1 && (
                    <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/10">
                      <button
                        onClick={(e) => { e.preventDefault(); goToPrevious(); }}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-gray-400 hover:text-white transition-colors"
                        style={{
                          background: 'rgba(255, 255, 255, 0.05)',
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        }}
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M15 18l-6-6 6-6" />
                        </svg>
                        Previous
                      </button>

                      <div className="flex items-center gap-2">
                        {articles.map((_, index) => (
                          <button
                            key={index}
                            onClick={(e) => { e.preventDefault(); setCarouselIndex(index); }}
                            className="transition-all"
                            style={{
                              width: index === carouselIndex ? '24px' : '8px',
                              height: '8px',
                              borderRadius: '4px',
                              backgroundColor: index === carouselIndex ? '#A2FE00' : 'rgba(156, 163, 175, 0.4)',
                            }}
                          />
                        ))}
                      </div>

                      <button
                        onClick={(e) => { e.preventDefault(); goToNext(); }}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-gray-400 hover:text-white transition-colors"
                        style={{
                          background: 'rgba(255, 255, 255, 0.05)',
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        }}
                      >
                        Next
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M9 18l6-6-6-6" />
                        </svg>
                      </button>
                    </div>
                  )}
                </div>

                {/* Footer with checkbox */}
                <div className="flex items-center justify-between p-5 border-t border-white/10">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <div
                      className="w-5 h-5 rounded flex items-center justify-center transition-colors"
                      style={{
                        backgroundColor: dontShowAgain ? '#A2FE00' : 'transparent',
                        border: dontShowAgain ? 'none' : '2px solid rgba(255, 255, 255, 0.3)',
                      }}
                      onClick={handleCheckboxChange}
                    >
                      {dontShowAgain && (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="3">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </div>
                    <span
                      className="text-[#9CA3AF] text-sm"
                      style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                    >
                      Don&apos;t show again today
                    </span>
                  </label>
                  <button
                    onClick={handleClose}
                    className="px-5 py-2 rounded-lg text-black text-sm font-medium transition-opacity hover:opacity-90"
                    style={{
                      background: 'linear-gradient(90deg, #008B01 0%, #9BF401 100%)',
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    }}
                  >
                    Continue Browsing
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
