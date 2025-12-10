'use client';

import { useState } from "react";
import { usePathname } from "next/navigation";
import AnnouncementHeader from "./AnnouncementHeader";
import NavigationHeader from "./NavigationHeader";
import LeftSideNav from "./LeftSideNav";
import Footer from "./Footer";

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  
  // Pages where layout wrapper should be completely skipped
  const skipLayoutPages = ['/'];
  
  if (skipLayoutPages.includes(pathname)) {
    return <>{children}</>;
  }
  
  // Pages where sidebar should not be shown
  const hideSidebarPages = [
    '/contact',
    '/service-policy',
    '/meet-the-team',
    '/service-offer',
  ];
  
  const shouldHideSidebar = hideSidebarPages.includes(pathname);

  return (
    <>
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
    </>
  );
}

