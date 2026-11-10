'use client';

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import AnnouncementHeader from "./AnnouncementHeader";
import NavigationHeader from "./NavigationHeader";
import LeftSideNav from "./LeftSideNav";
import Footer from "./Footer";
import { useModal } from "./modal/ModalProvider";
import { useAuthContext } from "./auth/AuthProvider";
import CompleteProfileModalContent from "./modal/CompleteProfileModal";
import { useNativeRuntime } from "./native/NativeRuntimeProvider";
import { NativeAppHeader, NativeBottomNav } from "./native/NativeAppShell";

function DiscordLoginBanner({ username, onClose }: { username: string; onClose: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      style={{
        position: "fixed",
        top: "80px",
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "12px 20px",
        borderRadius: "12px",
        background: "linear-gradient(135deg, rgba(88, 101, 242, 0.15) 0%, rgba(88, 101, 242, 0.05) 100%)",
        border: "1px solid rgba(88, 101, 242, 0.3)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
      }}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="#5865F2">
        <path d="M20.317 4.369a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037 19.736 19.736 0 00-4.885 1.515.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.056 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.027c.462-.63.874-1.295 1.226-1.994a.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.009c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.028z" />
      </svg>
      <span style={{ color: "#FFFFFF", fontSize: "14px", fontFamily: "var(--font-space-grotesk)" }}>
        Welcome back, <strong style={{ color: "#5865F2" }}>{username}</strong>!
      </span>
      <button
        onClick={onClose}
        style={{
          background: "none",
          border: "none",
          color: "#9CA3AF",
          cursor: "pointer",
          padding: "4px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </button>
    </motion.div>
  );
}

function AuthErrorBanner({ message, onClose }: { message: string; onClose: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 8000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      style={{
        position: "fixed",
        top: "80px",
        left: 0,
        right: 0,
        marginLeft: "auto",
        marginRight: "auto",
        width: "fit-content",
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "12px 20px",
        borderRadius: "12px",
        background: "linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(239, 68, 68, 0.05) 100%)",
        border: "1px solid rgba(239, 68, 68, 0.3)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
        maxWidth: "90vw",
      }}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
      <span style={{ color: "#FFFFFF", fontSize: "14px", fontFamily: "var(--font-space-grotesk)" }}>
        {message}
      </span>
      <button
        onClick={onClose}
        style={{
          background: "none",
          border: "none",
          color: "#9CA3AF",
          cursor: "pointer",
          padding: "4px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </button>
    </motion.div>
  );
}

function EmailConfirmedBanner({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 6000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="fixed left-1/2 top-20 z-[100] flex max-w-[90vw] -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-md border border-[#A2FE00]/30 bg-[#132012]/95 px-4 py-3 text-center text-sm text-white shadow-xl backdrop-blur"
      role="status"
    >
      <span className="font-medium text-[#A2FE00]">Email verified.</span>
      <span>Your Alpha Intel account is ready.</span>
      <button onClick={onClose} className="ml-1 text-xs text-[#9CA3AF] hover:text-white" aria-label="Close confirmation message">Close</button>
    </motion.div>
  );
}

function getAuthErrorMessage(errorCode: string): string {
  switch (errorCode) {
    case "identity_already_exists":
      return "This Discord account is already linked to another user. Please use a different Discord account or log in to the existing account.";
    case "access_denied":
      return "Access was denied. Please try again.";
    case "invalid_request":
      return "Invalid authentication request. Please try again.";
    case "server_error":
      return "A server error occurred. Please try again later.";
    case "otp_expired":
      return "This verification link has expired. Log in and request a new confirmation email.";
    case "email_not_confirmed":
      return "Please verify your email before logging in.";
    case "invalid_verification_link":
      return "This verification link is incomplete or invalid. Request a new email and try again.";
    case "already_signed_in":
      return "That link belongs to a different account. Sign out first if you want to use it.";
    default:
      return "An authentication error occurred. Please try again.";
  }
}

function AmbientBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
      {/* Noise texture overlay */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          opacity: 0.015,
          mixBlendMode: 'overlay',
        }}
      />

      {/* Subtle grid pattern */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255, 255, 255, 0.01) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.01) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
          opacity: 0.3,
        }}
      />
    </div>
  );
}

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showDiscordBanner, setShowDiscordBanner] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [showEmailConfirmed, setShowEmailConfirmed] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { openModal, closeModal } = useModal();
  const { user, loading: authLoading } = useAuthContext();
  const { isNative } = useNativeRuntime();

  // Handle OAuth errors and redirect to intended destination
  useEffect(() => {
    if (typeof window === "undefined") return;
    const searchParams = new URLSearchParams(window.location.search);

    // Check for error in query params first
    let errorCode = searchParams.get('error_code');
    let errorDescription = searchParams.get('error_description');
    const hasQueryError = searchParams.get('error') === 'auth_callback_error';

    // If not in query params, check hash fragment (Supabase OAuth errors come here)
    if (!errorCode && window.location.hash) {
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      errorCode = hashParams.get('error_code');
      errorDescription = hashParams.get('error_description');
    }

    // Check if we have an OAuth error
    if (errorCode || hasQueryError) {
      const intendedRedirect = sessionStorage.getItem("oauth_redirect");

      if (intendedRedirect && pathname !== intendedRedirect) {
        // Clear the stored redirect
        sessionStorage.removeItem("oauth_redirect");

        // Redirect to intended page with error params in query string
        const params = new URLSearchParams();
        if (errorCode) {
          params.set("error_code", errorCode);
        }
        if (errorDescription) {
          params.set("error_description", errorDescription);
        }

        router.replace(`${intendedRedirect}?${params.toString()}`);
        return;
      }

      // No redirect destination - show error banner and clean up URL
      if (errorCode || hasQueryError) {
        setAuthError(getAuthErrorMessage(errorCode || "auth_callback_error"));

        // Clean up URL (remove query params and hash)
        const cleanUrl = pathname;
        window.history.replaceState({}, "", cleanUrl);
        sessionStorage.removeItem("oauth_redirect");
      }
    }
  }, [pathname, router]);

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.get("email_confirmed") !== "true") return;
    setShowEmailConfirmed(true);
    searchParams.delete("email_confirmed");
    const query = searchParams.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  }, [pathname, router]);

  // Handle Discord login banner
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const isDiscordLogin = searchParams.get('discord_login') === 'true';

    if (isDiscordLogin && user && !authLoading) {
      setShowDiscordBanner(true);
      // Clean up URL
      const newParams = new URLSearchParams(searchParams.toString());
      newParams.delete('discord_login');
      const newUrl = newParams.toString() ? `${pathname}?${newParams.toString()}` : pathname;
      router.replace(newUrl);
    }
  }, [user, authLoading, pathname, router]);

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const shouldCompleteProfile = searchParams.get('complete_profile') === 'true';

    if (shouldCompleteProfile && user && !authLoading) {
      const discordIdentity = user.identities?.find(
        (identity) => identity.provider === "discord"
      );
      // Prefill only from a real Discord identity. For a Sign in with Apple
      // account full_name is the member's Apple name, not a Discord username.
      const discordName = discordIdentity ? user.user_metadata?.full_name || "" : "";
      const discordUserId = discordIdentity?.id || "";

      openModal({
        component: (
          <CompleteProfileModalContent
            onClose={() => {
              closeModal();
              const newUrl = pathname;
              router.replace(newUrl);
            }}
            discordName={discordName}
            discordUserId={discordUserId}
          />
        ),
        maxWidth: "540px",
      });
    }
  }, [user, authLoading, openModal, closeModal, pathname, router]);

  // Pages where sidebar should not be shown
  const hideSidebarPages = [
    '/service-policy',
    '/meet-the-team',
    '/service-offer',
  ];

  const shouldHideSidebar = hideSidebarPages.includes(pathname);

  const discordUsername = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ backgroundColor: '#141614' }}>
      {/* Discord login banner */}
      <AnimatePresence>
        {showDiscordBanner && (
          <DiscordLoginBanner
            username={discordUsername}
            onClose={() => setShowDiscordBanner(false)}
          />
        )}
      </AnimatePresence>

      {/* Auth error banner */}
      <AnimatePresence>
        {showEmailConfirmed && <EmailConfirmedBanner onClose={() => setShowEmailConfirmed(false)} />}
      </AnimatePresence>

      <AnimatePresence>
        {authError && (
          <AuthErrorBanner
            message={authError}
            onClose={() => setAuthError(null)}
          />
        )}
      </AnimatePresence>

      {/* Ambient background effects */}
      <AmbientBackground />

      {/* Content wrapper with higher z-index */}
      <div className="relative" style={{ zIndex: 1 }}>
        {!isNative && <AnnouncementHeader />}
        {isNative ? (
          <NativeAppHeader />
        ) : (
          <NavigationHeader onMobileMenuToggle={() => setIsMobileMenuOpen(!isMobileMenuOpen)} />
        )}
        <div className={`flex min-h-screen relative ${isNative ? "native-app-content" : ""}`}>
          {/* Desktop Sidebar - Hidden on mobile and specific pages */}
          {!isNative && !shouldHideSidebar && (
            <div className="sticky top-0 hidden h-[calc(100dvh-71px)] min-h-0 self-start lg:block">
              <LeftSideNav />
            </div>
          )}

          {/* Mobile Sidebar Overlay - Only show if sidebar should be visible */}
          {!isNative && !shouldHideSidebar && isMobileMenuOpen && (
            <>
              <div
                className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                onClick={() => setIsMobileMenuOpen(false)}
                style={{ backdropFilter: 'blur(4px)' }}
              />
              <div className="fixed inset-y-0 left-0 z-50 h-dvh min-h-0 transform transition-transform lg:hidden">
                <LeftSideNav onClose={() => setIsMobileMenuOpen(false)} />
              </div>
            </>
          )}

          <main className={`flex-1 w-full lg:w-auto min-w-0 overflow-x-hidden ${isNative ? "native-app-main" : ""}`}>
            {children}
          </main>
        </div>
        {!isNative && <Footer />}
        {isNative && <NativeBottomNav />}
      </div>
    </div>
  );
}

