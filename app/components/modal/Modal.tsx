"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import GradientBorder from "../ui/GradientBorder";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBeforeClose?: () => boolean;
  children: React.ReactNode;
  title?: string;
  maxWidth?: string;
}

export default function Modal({
  isOpen,
  onClose,
  onBeforeClose,
  children,
  title,
  maxWidth = "440px",
}: ModalProps) {
  const [isAnimating, setIsAnimating] = useState(false);

  const handleClose = useCallback(() => {
    if (onBeforeClose) {
      const shouldClose = onBeforeClose();
      if (!shouldClose) {
        return;
      }
    }
    onClose();
  }, [onBeforeClose, onClose]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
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

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        handleClose();
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, handleClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            className="fixed inset-0 z-[9998]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
            style={{
              backgroundColor: "rgba(0, 0, 0, 0.7)",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
            }}
            onClick={handleClose}
          />

          {/* Modal Container */}
          <div className="fixed inset-0 z-[9999] flex items-end md:items-center justify-center md:p-4 pointer-events-none overflow-hidden">
            {/* Mobile bottom sheet */}
            <motion.div
              className="md:hidden w-full relative pointer-events-auto overflow-hidden"
              initial={{ y: "100%" }}
              animate={{ y: isAnimating ? 0 : "100%" }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
              style={{
                maxHeight: "90vh",
                minHeight: "50vh",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="w-full h-full p-px"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.05) 50%, rgba(255, 255, 255, 0.1) 100%)",
                  borderRadius: "1rem 1rem 0 0",
                }}
              >
                <div
                  className="w-full h-full rounded-t-2xl p-5 overflow-y-auto custom-scrollbar"
                  style={{
                    background: "linear-gradient(145deg, rgba(32, 34, 32, 0.98) 0%, rgba(20, 22, 20, 0.98) 100%)",
                    maxHeight: "90vh",
                    minHeight: "50vh",
                    boxShadow: "0px -8px 40px rgba(0, 0, 0, 0.5), inset 0px 1px 0px rgba(255, 255, 255, 0.05)",
                  }}
                >
                  <button
                    onClick={handleClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors z-10 w-8 h-8 flex items-center justify-center rounded-full"
                    style={{
                      background: "rgba(255, 255, 255, 0.08)",
                    }}
                    aria-label="Close modal"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line x1="18" y1="6" x2="6" y2="18"></line>
                      <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                  </button>

                  {title && (
                    <div className="mb-6">
                      <h2
                        className="text-2xl font-bold"
                        style={{
                          fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
                          color: "#F3F4F6",
                        }}
                      >
                        {title}
                      </h2>
                    </div>
                  )}

                  {children}
                </div>
              </div>
            </motion.div>

            {/* Desktop modal */}
            <motion.div
              className="hidden md:block w-full relative pointer-events-auto"
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
              style={{
                maxWidth: maxWidth,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Enhanced glassmorphism wrapper */}
              <div
                className="absolute inset-0 rounded-lg pointer-events-none"
                style={{
                  background: "linear-gradient(135deg, rgba(162, 254, 0, 0.05) 0%, transparent 50%, rgba(0, 139, 1, 0.05) 100%)",
                  filter: "blur(40px)",
                  transform: "scale(1.1)",
                }}
              />

              <GradientBorder borderWidth="1.5px" className="w-full">
                <div
                  className="w-full h-full rounded-lg p-5 relative overflow-y-auto custom-scrollbar"
                  style={{
                    background: "linear-gradient(145deg, rgba(32, 34, 32, 0.98) 0%, rgba(20, 22, 20, 0.98) 100%)",
                    backdropFilter: "blur(30px)",
                    WebkitBackdropFilter: "blur(30px)",
                    boxShadow:
                      "0px 20px 60px rgba(0, 0, 0, 0.5), 0px 8px 24px rgba(0, 0, 0, 0.3), inset 0px 1px 0px rgba(255, 255, 255, 0.05)",
                    maxHeight: "85vh",
                  }}
                >
                  {/* Inner highlight */}
                  <div
                    className="absolute inset-0 rounded-lg pointer-events-none"
                    style={{
                      background: "linear-gradient(135deg, rgba(255, 255, 255, 0.03) 0%, transparent 50%)",
                    }}
                  />

                  <motion.button
                    onClick={handleClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors w-8 h-8 flex items-center justify-center rounded-full z-10"
                    style={{
                      background: "rgba(255, 255, 255, 0.06)",
                    }}
                    whileHover={{ scale: 1.1, backgroundColor: "rgba(255, 255, 255, 0.1)" }}
                    whileTap={{ scale: 0.95 }}
                    aria-label="Close modal"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line x1="18" y1="6" x2="6" y2="18"></line>
                      <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                  </motion.button>

                  {title && (
                    <div className="mb-6 relative">
                      <h2
                        className="text-2xl font-bold"
                        style={{
                          fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
                          color: "#F3F4F6",
                        }}
                      >
                        {title}
                      </h2>
                    </div>
                  )}

                  <div className="relative">{children}</div>
                </div>
              </GradientBorder>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
