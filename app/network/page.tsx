'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import type { KolPartner } from '@/lib/types/kol-partner';
import { formatFollowerCount, getInitials } from '@/lib/types/kol-partner';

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
    <div className="min-h-screen lg:p-[30px] relative overflow-hidden" style={{ backgroundColor: '#141614' }}>
      {/* Ambient Background Orbs */}
      <div
        className="absolute top-20 left-10 w-[400px] h-[400px] rounded-full opacity-20 blur-[120px] pointer-events-none"
        style={{ background: 'radial-gradient(circle, #A2FE00 0%, transparent 70%)' }}
      />
      <div
        className="absolute bottom-40 right-10 w-[300px] h-[300px] rounded-full opacity-15 blur-[100px] pointer-events-none"
        style={{ background: 'radial-gradient(circle, #008B01 0%, transparent 70%)' }}
      />

      <div className="container mx-auto max-w-7xl px-5 lg:px-0 py-8 lg:py-12 relative z-10">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h1
            className="text-4xl lg:text-5xl mb-4"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              fontWeight: 700,
              background: 'linear-gradient(135deg, #FFFFFF 0%, #A2FE00 50%, #008B01 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              textShadow: '0 0 40px rgba(162, 254, 0, 0.3)',
            }}
          >
            Our Network
          </h1>
          <p
            className="text-[#9CA3AF] max-w-2xl mx-auto text-lg"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              lineHeight: '1.6em',
            }}
          >
            Backed by leading voices in crypto and strategic partnerships with top-tier organizations in the industry.
          </p>
        </motion.div>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center gap-3 text-[#9CA3AF]">
              <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              <span style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>Loading...</span>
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
                  className="mb-8"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{
                        background: 'linear-gradient(135deg, rgba(162, 254, 0, 0.2) 0%, rgba(0, 139, 1, 0.1) 100%)',
                        border: '1px solid rgba(162, 254, 0, 0.3)',
                      }}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#A2FE00" strokeWidth="2">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                      </svg>
                    </div>
                    <h2
                      className="text-white text-2xl lg:text-3xl"
                      style={{
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        fontWeight: 700,
                      }}
                    >
                      Key Opinion Leaders
                    </h2>
                  </div>
                  <div className="h-0.5 w-32 rounded-full" style={{ background: 'linear-gradient(90deg, #A2FE00 0%, transparent 100%)' }} />
                </motion.div>

                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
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
                  className="mb-8"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{
                        background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(37, 99, 235, 0.1) 100%)',
                        border: '1px solid rgba(59, 130, 246, 0.3)',
                      }}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#60A5FA" strokeWidth="2">
                        <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                      </svg>
                    </div>
                    <h2
                      className="text-white text-2xl lg:text-3xl"
                      style={{
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        fontWeight: 700,
                      }}
                    >
                      Strategic Partners
                    </h2>
                  </div>
                  <div className="h-0.5 w-32 rounded-full" style={{ background: 'linear-gradient(90deg, #60A5FA 0%, transparent 100%)' }} />
                </motion.div>

                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
                >
                  {partners.map((partner) => (
                    <PartnerCard key={partner.id} partner={partner} />
                  ))}
                </motion.div>
              </section>
            )}

            {/* Empty State */}
            {kols.length === 0 && partners.length === 0 && (
              <div className="text-center py-20">
                <p className="text-[#9CA3AF]" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
                  No KOLs or Partners to display yet.
                </p>
              </div>
            )}
          </>
        )}
      </div>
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
        scale: 1.02,
        boxShadow: '0 0 30px rgba(162, 254, 0, 0.2)',
      }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
      className="rounded-[12px] p-5 cursor-default"
      style={{
        background: 'rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(15px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
      }}
    >
      {/* Profile Image */}
      <div className="flex justify-center mb-4">
        {kol.image_url ? (
          <img
            src={kol.image_url}
            alt={kol.name}
            className="w-20 h-20 rounded-full object-cover"
            style={{
              border: '3px solid #A2FE00',
              boxShadow: '0 0 20px rgba(162, 254, 0, 0.3)',
            }}
          />
        ) : (
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold"
            style={{
              background: 'linear-gradient(135deg, rgba(0, 139, 1, 0.4) 0%, rgba(162, 254, 0, 0.2) 100%)',
              border: '3px solid #A2FE00',
              boxShadow: '0 0 20px rgba(162, 254, 0, 0.3)',
              color: '#A2FE00',
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
            }}
          >
            {getInitials(kol.name)}
          </div>
        )}
      </div>

      {/* Name */}
      <h3
        className="text-white text-center text-lg mb-1"
        style={{
          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
          fontWeight: 600,
          textShadow: '0 0 10px rgba(255, 255, 255, 0.1)',
        }}
      >
        {kol.name}
      </h3>

      {/* Follower Count */}
      {kol.follower_count !== null && (
        <div className="flex items-center justify-center gap-1.5 mb-3">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#A2FE00" strokeWidth="2">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
          </svg>
          <span
            className="text-sm"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              color: '#A2FE00',
              fontWeight: 600,
            }}
          >
            {formatFollowerCount(kol.follower_count)}
          </span>
          <span className="text-[#6B7280] text-sm" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
            followers
          </span>
        </div>
      )}

      {/* Bio */}
      {kol.bio && (
        <p
          className="text-[#9CA3AF] text-sm text-center mb-4 line-clamp-3"
          style={{
            fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
            lineHeight: '1.5em',
          }}
        >
          {kol.bio}
        </p>
      )}

      {/* Social Links */}
      {socialLinks.length > 0 && (
        <div className="flex justify-center gap-2">
          {socialLinks.map((link) => (
            <a
              key={link.icon}
              href={link.url!}
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:scale-110"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
              title={link.label}
            >
              <SocialIcon type={link.icon} />
            </a>
          ))}
        </div>
      )}

      {/* Featured Badge */}
      {kol.is_featured && (
        <div className="absolute top-3 right-3">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="#A2FE00">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        </div>
      )}
    </motion.div>
  );
}

function PartnerCard({ partner }: { partner: KolPartner }) {
  const socialLinks = [
    { url: partner.twitter_url, icon: 'twitter', label: 'X (Twitter)' },
    { url: partner.telegram_url, icon: 'telegram', label: 'Telegram' },
    { url: partner.youtube_url, icon: 'youtube', label: 'YouTube' },
    { url: partner.discord_url, icon: 'discord', label: 'Discord' },
    { url: partner.website_url, icon: 'website', label: 'Website' },
  ].filter((link) => link.url);

  return (
    <motion.div
      variants={itemVariants}
      whileHover={{
        scale: 1.02,
        boxShadow: '0 0 30px rgba(59, 130, 246, 0.2)',
      }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
      className="rounded-[12px] p-5 cursor-default"
      style={{
        background: 'rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(15px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
      }}
    >
      {/* Logo */}
      <div className="flex justify-center mb-4">
        {partner.image_url ? (
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center overflow-hidden p-2"
            style={{
              background: '#FFFFFF',
              border: '3px solid #3B82F6',
              boxShadow: '0 0 20px rgba(59, 130, 246, 0.3)',
            }}
          >
            <img
              src={partner.image_url}
              alt={partner.name}
              className="max-w-full max-h-full object-contain"
            />
          </div>
        ) : (
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold"
            style={{
              background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.4) 0%, rgba(37, 99, 235, 0.2) 100%)',
              border: '3px solid #3B82F6',
              boxShadow: '0 0 20px rgba(59, 130, 246, 0.3)',
              color: '#3B82F6',
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
            }}
          >
            {getInitials(partner.name)}
          </div>
        )}
      </div>

      {/* Company Name */}
      <h3
        className="text-white text-center text-lg mb-1"
        style={{
          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
          fontWeight: 600,
        }}
      >
        {partner.name}
      </h3>

      {/* Description */}
      {partner.bio && (
        <p
          className="text-[#9CA3AF] text-sm text-center mb-4 line-clamp-3"
          style={{
            fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
            lineHeight: '1.5em',
          }}
        >
          {partner.bio}
        </p>
      )}

      {/* Social Links */}
      {socialLinks.length > 0 && (
        <div className="flex justify-center gap-2">
          {socialLinks.map((link) => (
            <a
              key={link.icon}
              href={link.url!}
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:scale-110"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
              title={link.label}
            >
              <SocialIcon type={link.icon} color="#9CA3AF" size={14} />
            </a>
          ))}
        </div>
      )}

      {/* Featured Badge */}
      {partner.is_featured && (
        <div className="absolute top-3 right-3">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="#3B82F6">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        </div>
      )}
    </motion.div>
  );
}

function SocialIcon({ type, color = '#9CA3AF', size = 16 }: { type: string; color?: string; size?: number }) {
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
