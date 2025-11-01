'use client';

import Link from 'next/link';
import Image from 'next/image';

export default function Footer() {
  return (
    <footer
      className="w-full"
      style={{
        backgroundColor: '#090B09',
        borderTop: '1px solid #212921',
        padding: '50px',
        backdropFilter: 'blur(10.9px)',
      }}
    >
      <div className="container mx-auto max-w-[2000px]">
        <div className="flex flex-col gap-[30px]" style={{ maxWidth: '2000px', margin: '0 auto', width: '100%' }}>
          {/* Top Section: Logo and Navigation Links */}
          <div
            className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 lg:gap-[355px]"
            style={{ width: '100%' }}
          >
            {/* Logo Section */}
            <Link href="/" className="flex items-center gap-[10.76px]">
              <div
                className="flex-shrink-0"
                style={{
                  width: '55.09px',
                  height: '29.49px',
                  backgroundColor: '#A2FF00',
                  borderRadius: '4px',
                }}
              />
              <span
                className="text-white font-bold"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontWeight: 700,
                  fontSize: '25.4px',
                  lineHeight: '1.5em',
                  letterSpacing: '5%',
                }}
              >
                ALPHA INTEL
              </span>
            </Link>

            {/* Navigation Links */}
            <nav className="flex flex-wrap items-center gap-[12px]">
              <Link
                href="/about"
                className="px-2 py-2"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontWeight: 400,
                  fontSize: '14px',
                  lineHeight: '1.43em',
                  color: '#9CA3AF',
                }}
              >
                About
              </Link>
              <Link
                href="/contact"
                className="px-2 py-2"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontWeight: 400,
                  fontSize: '14px',
                  lineHeight: '1.43em',
                  color: '#9CA3AF',
                }}
              >
                Contact
              </Link>
              <Link
                href="/service-offer"
                className="px-2 py-2"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontWeight: 400,
                  fontSize: '14px',
                  lineHeight: '1.43em',
                  color: '#9CA3AF',
                }}
              >
                Service Offer
              </Link>
              <Link
                href="/meet-the-team"
                className="px-2 py-2"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontWeight: 400,
                  fontSize: '14px',
                  lineHeight: '1.43em',
                  color: '#9CA3AF',
                }}
              >
                Meet The Team
              </Link>
              <Link
                href="/terms-of-use"
                className="px-2 py-2"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontWeight: 400,
                  fontSize: '14px',
                  lineHeight: '1.43em',
                  color: '#9CA3AF',
                }}
              >
                Terms of Use
              </Link>
              <Link
                href="/privacy-policy"
                className="px-2 py-2"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontWeight: 400,
                  fontSize: '14px',
                  lineHeight: '1.43em',
                  color: '#9CA3AF',
                }}
              >
                Privacy Policy
              </Link>
            </nav>
          </div>

          {/* Social Media Section */}
          <div style={{ maxWidth: '1095px', width: '100%' }}>
            <Image
              src="/social-media-icons.svg"
              alt="Social Media Icons"
              width={1095}
              height={42}
              style={{ width: '100%', height: 'auto' }}
            />
          </div>

          {/* Divider Line */}
          <div
            className="w-full"
            style={{
              height: '0px',
              borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          />

          {/* Disclaimer Section */}
          <div
            className="flex flex-col gap-2"
            style={{
              maxWidth: '1108px',
              width: '100%',
              borderRadius: '8px',
              padding: '0',
            }}
          >
            <div className="flex flex-col gap-2">
              <span
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontWeight: 700,
                  fontSize: '12px',
                  lineHeight: '1.67em',
                  color: '#FF5C5F',
                }}
              >
                Disclaimer:
              </span>
              <p
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontWeight: 300,
                  fontSize: '12px',
                  lineHeight: '1.67em',
                  color: '#9CA3AF',
                  margin: 0,
                }}
              >
                The information provided on this website is not intended to and should not be construed or considered as legal, tax, investment, financial, or any other form of advice. No part of this page constitutes a solicitation, recommendation, endorsement, or offer by Alpha Intel or any third-party service provider to buy or sell crypto assets or other financial instruments.
                <br />
                We strongly advise you to invest only with funds you can afford to lose, and always seek independent financial advice if you are uncertain.
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

