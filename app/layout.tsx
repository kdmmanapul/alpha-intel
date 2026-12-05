import type { Metadata, Viewport } from "next";
import {
  Geist,
  Geist_Mono,
  Space_Grotesk,
  Barlow_Condensed,
  Manrope,
  IBM_Plex_Mono,
} from "next/font/google";
import "./globals.css";
import LayoutWrapper from "./components/LayoutWrapper";
import { ModalProvider } from "./components/modal/ModalProvider";
import { AuthProvider } from "./components/auth/AuthProvider";
import { UploadProvider } from "./contexts/UploadContext";
import UploadToast from "./components/UploadToast";
import QueryProvider from "@/lib/providers/QueryProvider";
import ServiceWorkerRegistration from "./components/ServiceWorkerRegistration";
import { NativeRuntimeProvider } from "./components/native/NativeRuntimeProvider";
import NativeAuthCoordinator from "./components/native/NativeAuthCoordinator";
import AppIntro from "./components/intro/AppIntro";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

// Order Ticket type system, used by the quests and giveaways surfaces.
// Condensed display is the vernacular of real admission tickets, and it holds up
// on a 375px phone where an expanded face would break.
const barlowCondensed = Barlow_Condensed({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const manrope = Manrope({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

// Tabular numerals so points, ticket counts and ranks stay aligned as they tick.
const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-data",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: "#A2FE00",
};

export const metadata: Metadata = {
  applicationName: "Alpha Intel",
  title: "Alpha Intel - Intelligence and Insights",
  description: "Your trusted source for intelligence, analysis, and insights",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Alpha Intel",
  },
  formatDetection: {
    telephone: false,
  },
  other: {
    "apple-mobile-web-app-capable": "yes",
  },
  icons: {
    icon: [
      { url: "/images/ai_favicon.png" },
      { url: "/icons/icon-v2-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-v2-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/images/ai_favicon.png",
    apple: [
      {
        url: "/icons/apple-touch-icon-v2.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${spaceGrotesk.variable} ${barlowCondensed.variable} ${manrope.variable} ${ibmPlexMono.variable} antialiased`}>
        <NativeRuntimeProvider>
          <QueryProvider>
            <AuthProvider>
              <UploadProvider>
                <ModalProvider>
                  <NativeAuthCoordinator />
                  <LayoutWrapper>{children}</LayoutWrapper>
                  <UploadToast />
                  <ServiceWorkerRegistration />
                  <AppIntro />
                </ModalProvider>
              </UploadProvider>
            </AuthProvider>
          </QueryProvider>
        </NativeRuntimeProvider>
      </body>
    </html>
  );
}
