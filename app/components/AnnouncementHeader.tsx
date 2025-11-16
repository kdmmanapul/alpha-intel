'use client';

import { useState, useEffect } from 'react';

export default function AnnouncementHeader() {
  const [isClosed, setIsClosed] = useState(false);

  // Check localStorage on mount
  useEffect(() => {
    const closed = localStorage.getItem('announcement-closed');
    if (closed === 'true') {
      setIsClosed(true);
    }
  }, []);

  const handleClose = () => {
    setIsClosed(true);
    localStorage.setItem('announcement-closed', 'true');
  };

  const handleSubscribe = (e: React.MouseEvent) => { 
    e.preventDefault();
    // Handle subscribe logic here
    console.log('Subscribe clicked');
  };

  if (isClosed) return null;

  return (
    <div 
      className="w-full shadow-md py-5 px-6 md:py-5 md:px-[46px] relative" 
      id="announcement-header"
      style={{
        background: 'linear-gradient(19deg, rgba(0, 139, 1, 1) 0%, rgba(155, 244, 1, 1) 100%)',
      }}
    >
      {/* Background image overlay */}
      <div 
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{
          backgroundImage: 'url(/images/announcement-bg.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      />
      
      {/* Content container */}
      <div className="container mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
        {/* Left side - Text content */}
        <div className="flex items-center gap-0 flex-1">
          <div className="flex flex-col items-start md:flex-row md:items-center md:gap-0">
            <p 
              className="font-medium text-sm leading-[1.71] text-[#090B09] whitespace-nowrap"
              style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
            >
              📩 Stay Ahead in Crypto!🔥
            </p>
            <p 
              className="font-medium text-sm leading-[1.71] text-[#090B09] md:pl-2 pl-0"
              style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
            >
              Get expert insights & alerts straight to your inbox — join our newsletter now!
            </p>
          </div>
        </div>

        {/* Right side - Subscribe button and Close button */}
        <div className="flex items-center gap-4 flex-shrink-0 w-full md:w-auto">
          <button
            onClick={handleSubscribe}
            className="px-5 py-2 rounded-[10px] font-bold text-sm leading-[1.71] text-[#DDFFE2] bg-[#090B09] text-center relative hover:opacity-90 transition-opacity"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              width: '216px',
              border: '1px solid rgba(49, 130, 0, 1)',
              boxShadow: '0px 0px 0px 2px rgba(212, 255, 185, 0.18), inset 0px -2px 1px 0px rgba(39, 103, 0, 1), inset 0px 1px 1px 0px rgba(255, 255, 255, 0.4)',
              textShadow: '0px 1px 3px 1px rgba(0, 0, 0, 0.15), 0px 1px 2px 0px rgba(0, 0, 0, 0.3)',
            }}
          >
            Subscribe
          </button>
          <button
            onClick={handleClose}
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-black/20 transition-colors flex-shrink-0"
            aria-label="Close announcement"
            style={{
              backgroundColor: 'rgba(0, 0, 0, 0.68)',
            }}
          >
            <svg
              className="w-5 h-5 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

