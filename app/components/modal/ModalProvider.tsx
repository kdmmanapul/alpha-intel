"use client";

import { createContext, useContext, useState, useRef, useCallback, ReactNode } from "react";
import Modal from "./Modal";

export interface OpenModalOptions {
  component: ReactNode;
  maxWidth?: string;
  onBeforeClose?: () => boolean;
}

interface ModalContextType {
  openModal: (options: OpenModalOptions) => void;
  closeModal: () => void;
  isOpen: boolean;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export function useModal() {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error("useModal must be used within a ModalProvider");
  }
  return context;
}

export function ModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [content, setContent] = useState<ReactNode>(null);
  const [maxWidth, setMaxWidth] = useState<string>("440px");
  const [onBeforeClose, setOnBeforeClose] = useState<(() => boolean) | undefined>(undefined);
  const clearContentTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const openModal = useCallback(({ component, maxWidth: modalMaxWidth = "440px", onBeforeClose: beforeClose }: OpenModalOptions) => {
    if (clearContentTimeoutRef.current) {
      clearTimeout(clearContentTimeoutRef.current);
      clearContentTimeoutRef.current = null;
    }

    setContent(component);
    setMaxWidth(modalMaxWidth);
    setOnBeforeClose(() => beforeClose);
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
    setOnBeforeClose(undefined);

    clearContentTimeoutRef.current = setTimeout(() => {
      setContent(null);
      clearContentTimeoutRef.current = null;
    }, 200);
  }, []);

  return (
    <ModalContext.Provider
      value={{
        openModal,
        closeModal,
        isOpen,
      }}>
      {children}
      <Modal isOpen={isOpen} onClose={closeModal} onBeforeClose={onBeforeClose} maxWidth={maxWidth}>
        {content}
      </Modal>
    </ModalContext.Provider>
  );
}

