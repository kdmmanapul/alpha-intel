'use client';

import { useState } from 'react';
import Image from 'next/image';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission
    console.log('Form submitted:', formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div 
      className="min-h-screen lg:p-[30px] relative overflow-hidden"
      style={{ backgroundColor: '#090B09' }}
    >
      {/* Background Image Overlay with Circular Mask */}
      <div className="absolute inset-0 pointer-events-none">
        <div 
          className="absolute inset-0"
          style={{
            maskImage: 'radial-gradient(circle at center, black 25%, transparent 50%)',
            WebkitMaskImage: 'radial-gradient(circle at center, black 25%, transparent 50%)',
          }}
        >
          <Image
            src="/images/contact_us_bg.png"
            alt="Contact Us Background"
            fill
            className="object-cover"
            style={{
              objectPosition: 'center',
              paddingTop: '200px',
            }}
          />
        </div>
      </div>

      <div className="container mx-auto max-w-6xl px-5 lg:px-0 py-8 lg:py-12 relative z-10">
        {/* Top Text Paragraph Section */}
        <div className="mb-10 lg:mb-16">
          <h1
            className="text-white mb-6 text-center"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              fontWeight: 700,
              fontSize: '36px',
              lineHeight: '1.276em',
              textShadow: '0px 2px 6px 2px rgba(0, 0, 0, 0.15), 0px 1px 2px 0px rgba(0, 0, 0, 0.3)',
              color: '#F3F4F6',
            }}
          >
            Let&apos;s Connect.
          </h1>
          <p
            className="text-[#9CA3AF] text-center max-w-[700px] mx-auto"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              fontWeight: 400,
              fontSize: '18px',
              lineHeight: '1.6667em',
            }}
          >
            Got questions, partnership ideas, or media inquiries? We&apos;d love to hear from you. Alpha Intel is always open to collaborations, insights, and opportunities that drive the future of intelligence and innovation.
          </p>
        </div>

        {/* Form Section */}
        <div className="flex justify-center">
          <div
            className="rounded-[10px] p-8 lg:p-10 w-full max-w-[700px]"
            style={{
              backgroundColor: 'rgba(32, 34, 32, 0.95)',
              backdropFilter: 'blur(23px)',
              border: '1.5px solid transparent',
              borderImage: 'linear-gradient(153deg, rgba(255, 255, 255, 1) 0%, rgba(255, 255, 255, 0) 80%), linear-gradient(-34deg, rgba(255, 255, 255, 1) 0%, rgba(255, 255, 255, 0) 17%) 1',
            }}
          >
            {/* Form Header */}
            <div className="flex justify-between items-center mb-6">
              <h2
                className="text-[#F3F4F6]"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontWeight: 700,
                  fontSize: '32px',
                  lineHeight: '1.276em',
                  textShadow: '0px 2px 6px 2px rgba(0, 0, 0, 0.15), 0px 1px 2px 0px rgba(0, 0, 0, 0.3)',
                }}
              >
                Send Us A Message
              </h2>
              <button
                type="button"
                className="w-6 h-6 flex items-center justify-center text-[#9CA3AF] hover:text-[#F3F4F6] transition-colors"
                aria-label="Close"
              >
                <svg width="24" height="24" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="1.33" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>

            {/* Form Content */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Full Name Input */}
              <div className="space-y-2">
                <label
                  htmlFor="name"
                  className="block text-[#9CA3AF]"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: 400,
                    fontSize: '14px',
                    lineHeight: '1.6667em',
                  }}
                >
                  Full
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-5 py-4 rounded-[5px] outline-none text-[#F8FAFC] placeholder-[#F8FAFC]"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.11)',
                    backdropFilter: 'blur(23px)',
                    border: '1px solid transparent',
                    borderImage: 'linear-gradient(153deg, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0) 80%), linear-gradient(-34deg, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0) 17%) 1',
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontSize: '16px',
                    lineHeight: '1.4286em',
                  }}
                  placeholder="John Doe"
                />
              </div>

              {/* Email Input */}
              <div className="space-y-2">
                <label
                  htmlFor="email"
                  className="block text-[#9CA3AF]"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: 400,
                    fontSize: '14px',
                    lineHeight: '1.6667em',
                  }}
                >
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-5 py-4 rounded-[5px] outline-none text-[#F8FAFC] placeholder-[#F8FAFC]"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.11)',
                    backdropFilter: 'blur(23px)',
                    border: '1px solid transparent',
                    borderImage: 'linear-gradient(153deg, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0) 80%), linear-gradient(-34deg, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0) 17%) 1',
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontSize: '16px',
                    lineHeight: '1.4286em',
                  }}
                  placeholder="johndoe@gmail.com"
                />
              </div>

              {/* Message Textarea */}
              <div className="space-y-2">
                <label
                  htmlFor="message"
                  className="block text-[#9CA3AF]"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: 400,
                    fontSize: '14px',
                    lineHeight: '1.6667em',
                  }}
                >
                  Your Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={8}
                  className="w-full px-5 py-4 rounded-[5px] outline-none text-[#F8FAFC] placeholder-[#F8FAFC] resize-none"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.11)',
                    backdropFilter: 'blur(23px)',
                    border: '1px solid transparent',
                    borderImage: 'linear-gradient(153deg, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0) 80%), linear-gradient(-34deg, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0) 17%) 1',
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontSize: '16px',
                    lineHeight: '1.4286em',
                  }}
                  placeholder="Type your message.."
                />
              </div>

              {/* Privacy Text */}
              <p
                className="text-[#9CA3AF]"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontWeight: 400,
                  fontSize: '16px',
                  lineHeight: '1.4286em',
                }}
              >
                Your privacy matters — we only use your message to connect you with the right team.
              </p>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full px-6 py-4 rounded-[10px] transition-all hover:opacity-90"
                style={{
                  background: 'linear-gradient(19deg, rgba(0, 139, 1, 1) 0%, rgba(155, 244, 1, 1) 100%)',
                  color: '#090B09',
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontSize: '16px',
                  lineHeight: '1.7143em',
                  fontWeight: 500,
                  border: '1px solid transparent',
                  borderImage: 'linear-gradient(0deg, rgba(49, 130, 0, 1) 0%, rgba(45, 115, 2, 1) 100%) 1',
                  boxShadow: '0px 0px 0px 2px rgba(212, 255, 185, 0.18), inset 0px -2px 1px 0px rgba(39, 103, 0, 1), inset 0px 1px 1px 0px rgba(255, 255, 255, 0.4)',
                }}
              >
                Send Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

