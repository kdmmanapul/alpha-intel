import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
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
        className={`${geistSans.variable} ${geistMono.variable} ${spaceGrotesk.variable} antialiased`}>
        <NativeRuntimeProvider>
          <QueryProvider>
            <AuthProvider>
              <UploadProvider>
                <ModalProvider>
                  <NativeAuthCoordinator />
                  <LayoutWrapper>{children}</LayoutWrapper>
                  <UploadToast />
                  <ServiceWorkerRegistration />
                </ModalProvider>
              </UploadProvider>
            </AuthProvider>
          </QueryProvider>
        </NativeRuntimeProvider>
      </body>
    </html>
  );
}
