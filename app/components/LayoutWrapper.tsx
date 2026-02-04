'use client';

import { useState, useEffect } from "react";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import AnnouncementHeader from "./AnnouncementHeader";
import NavigationHeader from "./NavigationHeader";
import LeftSideNav from "./LeftSideNav";
import Footer from "./Footer";
import { useModal } from "./modal/ModalProvider";
import { useAuthContext } from "./auth/AuthProvider";
import CompleteProfileModalContent from "./modal/CompleteProfileModal";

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

      {/* Ambient gradient orbs */}
      <div
        className="absolute"
        style={{
          top: '10%',
          right: '15%',
          width: '400px',
          height: '400px',
          background: 'radial-gradient(circle, rgba(162, 254, 0, 0.08) 0%, transparent 70%)',
          filter: 'blur(80px)',
          opacity: 0.6,
        }}
      />
      <div
        className="absolute"
        style={{
          bottom: '20%',
          left: '10%',
          width: '350px',
          height: '350px',
          background: 'radial-gradient(circle, rgba(0, 139, 1, 0.1) 0%, transparent 70%)',
          filter: 'blur(100px)',
          opacity: 0.5,
        }}
      />
      <div
        className="absolute"
        style={{
          top: '50%',
          right: '5%',
          width: '300px',
          height: '300px',
          background: 'radial-gradient(circle, rgba(155, 244, 1, 0.06) 0%, transparent 70%)',
          filter: 'blur(90px)',
          opacity: 0.4,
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
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { openModal, closeModal } = useModal();
  const { user, loading: authLoading } = useAuthContext();

  useEffect(() => {
    const shouldCompleteProfile = searchParams.get('complete_profile') === 'true';

    if (shouldCompleteProfile && user && !authLoading) {
      const discordName = user.user_metadata?.full_name || "";
      const discordIdentity = user.identities?.find(
        (identity) => identity.provider === "discord"
      );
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
  }, [searchParams, user, authLoading, openModal, closeModal, pathname, router]);

  // Pages where sidebar should not be shown
  const hideSidebarPages = [
    '/contact',
    '/service-policy',
    '/meet-the-team',
    '/service-offer',
  ];

  const shouldHideSidebar = hideSidebarPages.includes(pathname);

  return (
    <div className="relative min-h-screen" style={{ backgroundColor: '#141614' }}>
      {/* Ambient background effects */}
      <AmbientBackground />

      {/* Content wrapper with higher z-index */}
      <div className="relative" style={{ zIndex: 1 }}>
        <AnnouncementHeader />
        <NavigationHeader onMobileMenuToggle={() => setIsMobileMenuOpen(!isMobileMenuOpen)} />
        <div className="flex min-h-screen relative">
          {/* Desktop Sidebar - Hidden on mobile and specific pages */}
          {!shouldHideSidebar && (
            <div className="hidden lg:block">
              <LeftSideNav />
            </div>
          )}

          {/* Mobile Sidebar Overlay - Only show if sidebar should be visible */}
          {!shouldHideSidebar && isMobileMenuOpen && (
            <>
              <div
                className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                onClick={() => setIsMobileMenuOpen(false)}
                style={{ backdropFilter: 'blur(4px)' }}
              />
              <div className="fixed left-0 top-0 bottom-0 z-50 lg:hidden transform transition-transform">
                <LeftSideNav onClose={() => setIsMobileMenuOpen(false)} />
              </div>
            </>
          )}

          <main className="flex-1 w-full lg:w-auto">
            {children}
          </main>
        </div>
        <Footer />
      </div>
    </div>
  );
}

