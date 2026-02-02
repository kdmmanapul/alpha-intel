'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import type { KolPartner } from '@/lib/types/kol-partner';
import { getInitials } from '@/lib/types/kol-partner';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.4, ease: 'easeOut' },
  },
};

export default function KolPartnersPage() {
  const [kols, setKols] = useState<KolPartner[]>([]);
  const [partners, setPartners] = useState<KolPartner[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [kolsRes, partnersRes] = await Promise.all([
          fetch('/api/network?type=kol&status=active'),
          fetch('/api/network?type=partner&status=active'),
        ]);

        if (kolsRes.ok) {
          const kolsData = await kolsRes.json();
          setKols(kolsData);
        }

        if (partnersRes.ok) {
          const partnersData = await partnersRes.json();
          setPartners(partnersData);
        }
      } catch (err) {
        // Handle silently
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ backgroundColor: '#0B0E0B' }}>
      {/* Ambient Background Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[400px] h-[400px] rounded-full"
          style={{ background: 'rgba(163, 255, 18, 0.04)', filter: 'blur(120px)' }}
        />
        <div
          className="absolute bottom-20 right-20 w-[250px] h-[250px] rounded-full"
          style={{ background: 'rgba(163, 255, 18, 0.03)', filter: 'blur(100px)' }}
        />
      </div>

      <div className="relative z-10 p-6 lg:p-12 max-w-7xl mx-auto">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h1
            className="text-4xl lg:text-5xl font-black mb-4 text-white tracking-tight"
            style={{ fontFamily: 'var(--font-space-grotesk), Inter, sans-serif' }}
          >
            Our{' '}
            <span
              className="underline underline-offset-8 decoration-4"
              style={{ color: '#A3FF12', textDecorationColor: 'rgba(163, 255, 18, 0.3)' }}
            >
              Network
            </span>
          </h1>
          <p
            className="max-w-2xl mx-auto text-lg leading-relaxed"
            style={{
              fontFamily: 'var(--font-space-grotesk), Inter, sans-serif',
              color: '#94A3B8',
            }}
          >
            Backed by leading voices in crypto and strategic partnerships with top-tier organizations across the global web3 ecosystem.
          </p>
        </motion.div>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center gap-3" style={{ color: '#94A3B8' }}>
              <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              <span style={{ fontFamily: 'var(--font-space-grotesk), Inter, sans-serif' }}>Loading...</span>
            </div>
          </div>
        ) : (
          <>
            {/* KOLs Section */}
            {kols.length > 0 && (
              <section className="mb-20">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5 }}
                  className="flex items-center gap-4 mb-8"
                >
                  <div
                    className="p-2 rounded-lg"
                    style={{
                      background: 'rgba(163, 255, 18, 0.1)',
                      border: '1px solid rgba(163, 255, 18, 0.2)',
                      color: '#A3FF12',
                    }}
                  >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
                    </svg>
                  </div>
                  <h2
                    className="text-2xl font-bold text-white"
                    style={{ fontFamily: 'var(--font-space-grotesk), Inter, sans-serif' }}
                  >
                    Key Opinion Leaders
                  </h2>
                </motion.div>

                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
                >
                  {kols.map((kol) => (
                    <KolCard key={kol.id} kol={kol} />
                  ))}
                </motion.div>
              </section>
            )}

            {/* Partners Section */}
            {partners.length > 0 && (
              <section>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="flex items-center gap-4 mb-10"
                >
                  <div
                    className="p-2 rounded-lg"
                    style={{
                      background: 'rgba(163, 255, 18, 0.1)',
                      border: '1px solid rgba(163, 255, 18, 0.2)',
                      color: '#A3FF12',
                    }}
                  >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
                    </svg>
                  </div>
                  <h2
                    className="text-2xl font-bold text-white"
                    style={{ fontFamily: 'var(--font-space-grotesk), Inter, sans-serif' }}
                  >
                    Strategic Partners
                  </h2>
                </motion.div>

                {/* Partners Marquee */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  className="rounded-2xl p-6 relative overflow-hidden"
                  style={{
                    background: 'rgba(23, 28, 23, 0.6)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(163, 255, 18, 0.1)',
                  }}
                >
                  {/* Gradient Overlay */}
                  <div
                    className="absolute inset-0 pointer-events-none z-10"
                    style={{
                      background: 'linear-gradient(to right, #0B0E0B, transparent 10%, transparent 90%, #0B0E0B)',
                    }}
                  />

                  {/* Marquee */}
                  <div className="flex overflow-hidden gap-8 marquee-container">
                    <div className="flex gap-8 animate-marquee">
                      {[...partners, ...partners].map((partner, index) => (
                        <PartnerMarqueeItem key={`${partner.id}-${index}`} partner={partner} />
                      ))}
                    </div>
                  </div>
                </motion.div>
              </section>
            )}

            {/* Empty State */}
            {kols.length === 0 && partners.length === 0 && (
              <div className="text-center py-20">
                <p style={{ color: '#94A3B8', fontFamily: 'var(--font-space-grotesk), Inter, sans-serif' }}>
                  No KOLs or Partners to display yet.
                </p>
              </div>
            )}
          </>
        )}

      </div>

      <style jsx global>{`
        @keyframes marquee {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .animate-marquee {
          animation: marquee 30s linear infinite;
        }
        .marquee-container:hover .animate-marquee {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
}

function KolCard({ kol }: { kol: KolPartner }) {
  const socialLinks = [
    { url: kol.twitter_url, icon: 'twitter', label: 'X (Twitter)' },
    { url: kol.telegram_url, icon: 'telegram', label: 'Telegram' },
    { url: kol.youtube_url, icon: 'youtube', label: 'YouTube' },
    { url: kol.discord_url, icon: 'discord', label: 'Discord' },
    { url: kol.website_url, icon: 'website', label: 'Website' },
  ].filter((link) => link.url);

  return (
    <motion.div
      variants={itemVariants}
      whileHover={{
        scale: 1.03,
        boxShadow: '0 0 40px rgba(163, 255, 18, 0.15)',
        borderColor: 'rgba(163, 255, 18, 0.4)',
      }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="rounded-2xl p-6 relative group flex flex-col h-full cursor-default"
      style={{
        background: 'rgba(23, 28, 23, 0.6)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(163, 255, 18, 0.1)',
      }}
    >
      {/* Featured Star */}
      {kol.is_featured && (
        <div className="absolute top-4 right-4">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            className="group-hover:scale-125 transition-transform"
            style={{ color: '#A3FF12' }}
            fill="currentColor"
          >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        </div>
      )}

      {/* Profile Image */}
      <div className="flex justify-start mb-6">
        <div
          className="w-20 h-20 rounded-full overflow-hidden"
          style={{
            boxShadow: '0 0 20px rgba(163, 255, 18, 0.4)',
            border: '2px solid #A3FF12',
          }}
        >
          {kol.image_url ? (
            <img src={kol.image_url} alt={kol.name} className="w-full h-full object-cover" />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center text-2xl font-bold"
              style={{
                background: 'linear-gradient(135deg, rgba(163, 255, 18, 0.3) 0%, rgba(23, 28, 23, 0.8) 100%)',
                color: '#A3FF12',
                fontFamily: 'var(--font-space-grotesk), Inter, sans-serif',
              }}
            >
              {getInitials(kol.name)}
            </div>
          )}
        </div>
      </div>

      {/* Name */}
      <h3
        className="text-xl font-bold text-white mb-1"
        style={{ fontFamily: 'var(--font-space-grotesk), Inter, sans-serif' }}
      >
        {kol.name}
      </h3>

      {/* Bio */}
      <div className="flex-1">
        {kol.bio && (
          <p
            className="text-sm leading-relaxed line-clamp-3"
            style={{
              fontFamily: 'var(--font-space-grotesk), Inter, sans-serif',
              color: '#94A3B8',
            }}
          >
            {kol.bio}
          </p>
        )}
      </div>

      {/* Social Links */}
      {socialLinks.length > 0 && (
        <div className="flex gap-2 mt-4 pt-4" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}>
          {socialLinks.map((link) => (
            <a
              key={link.icon}
              href={link.url!}
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-lg flex items-center justify-center transition-colors"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
              }}
              title={link.label}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(163, 255, 18, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
              }}
            >
              <SocialIcon type={link.icon} />
            </a>
          ))}
        </div>
      )}
    </motion.div>
  );
}

function PartnerMarqueeItem({ partner }: { partner: KolPartner }) {
  const handleClick = () => {
    if (partner.website_url) {
      window.open(partner.website_url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div
      onClick={handleClick}
      className="flex items-center gap-2 px-5 py-2.5 rounded-lg transition-colors justify-center group"
      style={{
        background: 'rgba(255, 255, 255, 0.03)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        cursor: partner.website_url ? 'pointer' : 'default',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = 'rgba(163, 255, 18, 0.05)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
      }}
    >
      {partner.image_url ? (
        <div className="w-5 h-5 flex items-center justify-center overflow-hidden group-hover:scale-110 transition-transform">
          <img
            src={partner.image_url}
            alt={partner.name}
            className="w-5 h-5 object-contain"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.parentElement!.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="#A3FF12"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>`;
            }}
          />
        </div>
      ) : (
        <div
          className="w-5 h-5 rounded flex items-center justify-center group-hover:scale-110 transition-transform"
          style={{ color: '#A3FF12' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
          </svg>
        </div>
      )}
      <span
        className="font-semibold uppercase tracking-widest text-xs group-hover:text-[#A3FF12] transition-colors"
        style={{ color: '#64748B' }}
      >
        {partner.name}
      </span>
    </div>
  );
}

function SocialIcon({ type, color = '#FFFFFF', size = 16 }: { type: string; color?: string; size?: number }) {
  switch (type) {
    case 'twitter':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case 'telegram':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
          <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      );
    case 'discord':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
          <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z" />
        </svg>
      );
    case 'website':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      );
    default:
      return null;
  }
}
