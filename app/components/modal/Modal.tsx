"use client";

import { useEffect, useState } from "react";
import GradientBorder from "../ui/GradientBorder";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  maxWidth?: string;
}

export default function Modal({
  isOpen,
  onClose,
  children,
  title,
  maxWidth = "440px",
}: ModalProps) {
  const [isAnimating, setIsAnimating] = useState(false);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      // Trigger animation after mount
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsAnimating(true);
        });
      });
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
      if (!isOpen) {
        setIsAnimating(false);
      }
    };
  }, [isOpen]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay - dims the background */}
      <div
        className="fixed inset-0 z-[9998] transition-opacity duration-300 ease-out"
        style={{
          backgroundColor: "rgba(0, 0, 0, 0.6)",
          backdropFilter: "blur(4px)",
          opacity: isOpen ? 1 : 0,
        }}
        onClick={onClose}
      />

      {/* Modal Container - bottom sheet on mobile, centered on desktop */}
      <div className="fixed inset-0 z-[9999] flex items-end md:items-center justify-center md:p-4 pointer-events-none overflow-hidden">
        {/* Mobile bottom sheet styling */}
        <div
          className={`md:hidden w-full relative pointer-events-auto overflow-hidden transition-transform duration-300 ease-out ${
            isAnimating ? "translate-y-0" : "translate-y-full"
          }`}
          style={{
            maxHeight: "90vh",
            minHeight: "50vh",
          }}
          onClick={(e) => e.stopPropagation()}>
          <div
            className="w-full h-full p-px"
            style={{
              background:
                "linear-gradient(113.18deg, rgba(255, 255, 255, 0.5) -5.09%, rgba(255, 255, 255, 0) 55.69%), linear-gradient(287.9deg, rgba(255, 255, 255, 0.5) -11.39%, rgba(255, 255, 255, 0) 19.35%)",
              borderRadius: "1rem 1rem 0 0",
            }}>
            <div
              className="w-full h-full rounded-t-2xl p-5 overflow-y-auto"
              style={{
                backgroundColor: "rgba(32, 34, 32, 0.95)",
                maxHeight: "90vh",
                minHeight: "50vh",
              }}>
              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors z-10"
                aria-label="Close modal">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>

              {/* Title if provided */}
              {title && (
                <div className="mb-6">
                  <h2
                    className="text-2xl font-bold"
                    style={{
                      fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
                      color: "#F3F4F6",
                    }}>
                    {title}
                  </h2>
                </div>
              )}

              {/* Modal Content */}
              {children}
            </div>
          </div>
        </div>

        {/* Desktop modal styling - using GradientBorder */}
        <div
          className="hidden md:block w-full backdrop-blur-[23px] relative pointer-events-auto"
          style={{
            maxWidth: maxWidth,
          }}
          onClick={(e) => e.stopPropagation()}>
          <GradientBorder borderWidth="1.5px" className="w-full">
            <div
              className="w-full h-full rounded-lg p-5"
              style={{
                backgroundColor: "rgba(32, 34, 32, 0.95)",
              }}>
              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
                aria-label="Close modal">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>

              {/* Title if provided */}
              {title && (
                <div className="mb-6">
                  <h2
                    className="text-2xl font-bold"
                    style={{
                      fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
                      color: "#F3F4F6",
                    }}>
                    {title}
                  </h2>
                </div>
              )}

              {/* Modal Content */}
              {children}
            </div>
          </GradientBorder>
        </div>
      </div>
    </>
  );
}
