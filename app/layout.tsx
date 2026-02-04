import type { Metadata } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import LayoutWrapper from "./components/LayoutWrapper";
import { ModalProvider } from "./components/modal/ModalProvider";
import { AuthProvider } from "./components/auth/AuthProvider";
import { UploadProvider } from "./contexts/UploadContext";
import UploadToast from "./components/UploadToast";
import QueryProvider from "@/lib/providers/QueryProvider";
import InitialLoadProvider from "./components/InitialLoadProvider";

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

export const metadata: Metadata = {
  title: "Alpha Intel - Intelligence and Insights",
  description: "Your trusted source for intelligence, analysis, and insights",
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 5,
    userScalable: true,
  },
  icons: {
    icon: "/images/ai_favicon.png",
    shortcut: "/images/ai_favicon.png",
    apple: "/images/ai_favicon.png",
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
        <QueryProvider>
          <AuthProvider>
            <InitialLoadProvider>
              <UploadProvider>
                <ModalProvider>
                  <LayoutWrapper>{children}</LayoutWrapper>
                  <UploadToast />
                </ModalProvider>
              </UploadProvider>
            </InitialLoadProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
