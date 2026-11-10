'use client';

import { useState } from 'react';

export default function ContactUsPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    website: '', // Honeypot field
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error('Too many requests. Please wait a moment and try again.');
        }
        throw new Error(data.error || 'Failed to send message');
      }

      setSubmitted(true);
      setFormData({ name: '', email: '', subject: '', message: '', website: '' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to send message';
      setError(`${message}. You can also email us directly at team@alphaintelmedia.com`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <>
      <style jsx>{`
        @keyframes fadeSlideUp {
          from {
            opacity: 0;
            transform: translateY(24px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-card {
          animation: fadeSlideUp 0.5s ease-out forwards;
        }
        .animate-card-1 {
          animation-delay: 0ms;
        }
        .animate-card-2 {
          animation-delay: 80ms;
        }
        .animate-card-3 {
          animation-delay: 160ms;
        }
      `}</style>
      <div
        className="min-h-screen lg:p-[30px] relative overflow-hidden"
        style={{ backgroundColor: '#090B09' }}
      >
        {/* Background gradient - matching services page */}
        <div
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            background: 'radial-gradient(circle at center, rgba(190, 242, 100, 0.15) 0%, transparent 70%)',
          }}
        />

        <div className="container mx-auto max-w-6xl px-5 lg:px-0 py-8 lg:py-16 relative z-10">
          {/* Header Section */}
          <div className="text-center mb-12 lg:mb-16">
            <h1
              className="text-white mb-4"
              style={{
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                fontWeight: 700,
                fontSize: 'clamp(32px, 5vw, 48px)',
                lineHeight: '1.2em',
              }}
            >
              Contact Us
            </h1>
            <p
              className="text-[#9CA3AF] max-w-[600px] mx-auto"
              style={{
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                fontWeight: 400,
                fontSize: '18px',
                lineHeight: '1.6em',
              }}
            >
              Have a question or want to work together? We&apos;d love to hear from you.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Contact Information */}
            <div className="space-y-8">
              <div
                className="animate-card animate-card-1 rounded-2xl p-7 lg:p-8 transition-all duration-300 hover:border-[rgba(255,255,255,0.12)]"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  opacity: 0,
                }}
              >
                <h2
                  className="text-white mb-6"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: 700,
                    fontSize: '24px',
                    lineHeight: '1.3em',
                  }}
                >
                  Get in Touch
                </h2>

                <div className="space-y-6">
                  {/* Email */}
                  <div className="flex items-start gap-4">
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center shrink-0"
                      style={{ backgroundColor: 'rgba(162, 254, 0, 0.1)' }}
                    >
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#A2FE00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                        <polyline points="22,6 12,13 2,6"/>
                      </svg>
                    </div>
                    <div>
                      <h3
                        className="text-white mb-1"
                        style={{
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                          fontWeight: 600,
                          fontSize: '16px',
                        }}
                      >
                        Email
                      </h3>
                      <p
                        className="text-[#9CA3AF]"
                        style={{
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                          fontSize: '14px',
                        }}
                      >
                        team@alphaintelmedia.com
                      </p>
                    </div>
                  </div>

                  {/* Location */}
                  <div className="flex items-start gap-4">
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center shrink-0"
                      style={{ backgroundColor: 'rgba(162, 254, 0, 0.1)' }}
                    >
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#A2FE00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                        <circle cx="12" cy="10" r="3"/>
                      </svg>
                    </div>
                    <div>
                      <h3
                        className="text-white mb-1"
                        style={{
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                          fontWeight: 600,
                          fontSize: '16px',
                        }}
                      >
                        Location
                      </h3>
                      <p
                        className="text-[#9CA3AF]"
                        style={{
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                          fontSize: '14px',
                        }}
                      >
                        Available Worldwide
                      </p>
                    </div>
                  </div>

                  {/* Response Time */}
                  <div className="flex items-start gap-4">
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center shrink-0"
                      style={{ backgroundColor: 'rgba(162, 254, 0, 0.1)' }}
                    >
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#A2FE00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10"/>
                        <polyline points="12 6 12 12 16 14"/>
                      </svg>
                    </div>
                    <div>
                      <h3
                        className="text-white mb-1"
                        style={{
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                          fontWeight: 600,
                          fontSize: '16px',
                        }}
                      >
                        Response Time
                      </h3>
                      <p
                        className="text-[#9CA3AF]"
                        style={{
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                          fontSize: '14px',
                        }}
                      >
                        Within 24-48 hours
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Social Links */}
              <div
                className="animate-card animate-card-2 rounded-2xl p-7 lg:p-8 transition-all duration-300 hover:border-[rgba(255,255,255,0.12)]"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  opacity: 0,
                }}
              >
                <h3
                  className="text-white mb-4"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: 600,
                    fontSize: '18px',
                  }}
                >
                  Connect With Us
                </h3>
                <div className="flex flex-wrap gap-3">
                  {/* X (Twitter) */}
                  <a
                    href="https://x.com/AlphaIntelMedia"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-lg flex items-center justify-center transition-all hover:scale-110"
                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="#9CA3AF">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                    </svg>
                  </a>
                  {/* Instagram */}
                  <a
                    href="https://www.instagram.com/AlphaIntelMedia"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-lg flex items-center justify-center transition-all hover:scale-110"
                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="#9CA3AF">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                    </svg>
                  </a>
                  {/* Facebook */}
                  <a
                    href="https://www.facebook.com/AlphaIntelMedia"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-lg flex items-center justify-center transition-all hover:scale-110"
                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="#9CA3AF">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                  </a>
                  {/* TikTok */}
                  <a
                    href="https://www.tiktok.com/@alphaintelmedia"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-lg flex items-center justify-center transition-all hover:scale-110"
                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="#9CA3AF">
                      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>
                    </svg>
                  </a>
                  {/* Discord */}
                  <a
                    href="https://discord.gg/alphaintel"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-lg flex items-center justify-center transition-all hover:scale-110"
                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="#9CA3AF">
                      <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189z"/>
                    </svg>
                  </a>
                  {/* Telegram */}
                  <a
                    href="https://t.me/alphaintelpublic"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-lg flex items-center justify-center transition-all hover:scale-110"
                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="#9CA3AF">
                      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                    </svg>
                  </a>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div
              className="animate-card animate-card-3 rounded-2xl p-7 lg:p-8 transition-all duration-300 hover:border-[rgba(255,255,255,0.12)]"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                opacity: 0,
              }}
            >
              {submitted ? (
                <div className="text-center py-12">
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6"
                    style={{ backgroundColor: 'rgba(162, 254, 0, 0.15)' }}
                  >
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#A2FE00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  </div>
                  <h3
                    className="text-white mb-2"
                    style={{
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontWeight: 700,
                      fontSize: '24px',
                    }}
                  >
                    Message Sent!
                  </h3>
                  <p
                    className="text-[#9CA3AF] mb-6"
                    style={{
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontSize: '16px',
                    }}
                  >
                    Thank you for reaching out. We&apos;ll get back to you at the email you provided.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="text-[#A2FE00] hover:underline"
                    style={{
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontSize: '14px',
                    }}
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <>
                  <h2
                    className="text-white mb-6"
                    style={{
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontWeight: 700,
                      fontSize: '24px',
                      lineHeight: '1.3em',
                    }}
                  >
                    Send a Message
                  </h2>

                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Honeypot field - hidden from users, catches bots */}
                    <div className="absolute -left-[9999px]" aria-hidden="true">
                      <label htmlFor="website">Website</label>
                      <input
                        type="text"
                        id="website"
                        name="website"
                        value={formData.website}
                        onChange={handleChange}
                        tabIndex={-1}
                        autoComplete="off"
                      />
                    </div>

                    {/* Name */}
                    <div className="space-y-2">
                      <label
                        htmlFor="name"
                        className="block text-[#9CA3AF]"
                        style={{
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                          fontSize: '14px',
                        }}
                      >
                        Your Name
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 rounded-lg outline-none text-white placeholder-[#6B7280] focus:ring-2 focus:ring-[#A2FE00]/30 transition-all"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.08)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                          fontSize: '16px',
                        }}
                        placeholder="John Doe"
                      />
                    </div>

                    {/* Email */}
                    <div className="space-y-2">
                      <label
                        htmlFor="email"
                        className="block text-[#9CA3AF]"
                        style={{
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                          fontSize: '14px',
                        }}
                      >
                        Email Address
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 rounded-lg outline-none text-white placeholder-[#6B7280] focus:ring-2 focus:ring-[#A2FE00]/30 transition-all"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.08)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                          fontSize: '16px',
                        }}
                        placeholder="john@example.com"
                      />
                    </div>

                    {/* Subject */}
                    <div className="space-y-2">
                      <label
                        htmlFor="subject"
                        className="block text-[#9CA3AF]"
                        style={{
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                          fontSize: '14px',
                        }}
                      >
                        Subject
                      </label>
                      <select
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        required
                        className="w-full pl-4 pr-10 py-3 rounded-lg outline-none text-white focus:ring-2 focus:ring-[#A2FE00]/30 transition-all appearance-none bg-no-repeat"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.08)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                          fontSize: '16px',
                          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%239CA3AF' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
                          backgroundPosition: 'right 12px center',
                        }}
                      >
                        <option value="" disabled>Select a subject</option>
                        <option value="general">General Inquiry</option>
                        <option value="marketing">Marketing Services</option>
                        <option value="software">Software Development</option>
                        <option value="partnership">Partnership</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    {/* Message */}
                    <div className="space-y-2">
                      <label
                        htmlFor="message"
                        className="block text-[#9CA3AF]"
                        style={{
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                          fontSize: '14px',
                        }}
                      >
                        Message
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        required
                        rows={5}
                        className="w-full px-4 py-3 rounded-lg outline-none text-white placeholder-[#6B7280] resize-none focus:ring-2 focus:ring-[#A2FE00]/30 transition-all"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.08)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                          fontSize: '16px',
                        }}
                        placeholder="Tell us about your project or question..."
                      />
                    </div>

                    {/* Error Message */}
                    {error && (
                      <div
                        className="p-4 rounded-lg text-sm"
                        style={{
                          backgroundColor: 'rgba(239, 68, 68, 0.1)',
                          border: '1px solid rgba(239, 68, 68, 0.3)',
                          color: '#f87171',
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        }}
                      >
                        {error}
                      </div>
                    )}

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full px-6 py-4 rounded-[10px] transition-all hover:opacity-90 disabled:opacity-50"
                      style={{
                        background: 'linear-gradient(19deg, rgba(0, 139, 1, 1) 0%, rgba(155, 244, 1, 1) 100%)',
                        color: '#090B09',
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        fontSize: '16px',
                        fontWeight: 600,
                        boxShadow: '0px 0px 0px 2px rgba(212, 255, 185, 0.18), inset 0px -2px 1px 0px rgba(39, 103, 0, 1), inset 0px 1px 1px 0px rgba(255, 255, 255, 0.4)',
                      }}
                    >
                      {isSubmitting ? 'Sending...' : 'Send Message'}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
