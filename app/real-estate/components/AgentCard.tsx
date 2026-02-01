'use client';

import { motion } from 'framer-motion';
import type { Agent } from '@/lib/types/property';
import {
  FacebookIcon,
  TwitterIcon,
  InstagramIcon,
  TelegramIcon,
  WhatsAppIcon,
  PhoneIcon,
  EmailIcon,
} from '@/app/components/icons/SocialIcons';

interface AgentCardProps {
  agent: Agent;
}

export default function AgentCard({ agent }: AgentCardProps) {
  const { name, phone, email, image_url, bio, facebook_url, twitter_url, instagram_url, telegram_url } = agent;

  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const whatsappLink = `https://wa.me/${phone.replace(/\D/g, '')}`;

  // Ensure URLs have protocol
  const ensureUrl = (url: string | null): string | null => {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `https://${url}`;
  };

  const hasSocialLinks = facebook_url || twitter_url || instagram_url || telegram_url;

  return (
    <div
      className="rounded-[12px] p-5"
      style={{
        background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
      }}
    >
      <h3
        className="text-white text-lg mb-4"
        style={{
          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
          fontWeight: 600,
        }}
      >
        Contact Agent
      </h3>

      <div className="flex items-center gap-4 mb-5">
        {image_url ? (
          <img
            src={image_url}
            alt={name}
            className="w-14 h-14 rounded-full object-cover"
            style={{ border: '2px solid #A2FE00' }}
          />
        ) : (
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-semibold"
            style={{
              background: 'linear-gradient(135deg, rgba(0, 139, 1, 0.3) 0%, rgba(162, 254, 0, 0.1) 100%)',
              border: '2px solid #A2FE00',
              color: '#A2FE00',
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
            }}
          >
            {initials}
          </div>
        )}
        <div>
          <p
            className="text-white text-base"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              fontWeight: 500,
            }}
          >
            {name}
          </p>
          <p
            className="text-[#9CA3AF] text-sm"
            style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
          >
            Property Agent
          </p>
        </div>
      </div>

      {bio && (
        <p
          className="text-[#9CA3AF] text-sm mb-4"
          style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
        >
          {bio}
        </p>
      )}

      <div className="space-y-3 mb-5">
        <a
          href={`tel:${phone}`}
          className="flex items-center gap-3 text-[#D1D5DB] hover:text-[#A2FE00] transition-colors"
        >
          <PhoneIcon size={18} />
          <span style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>{phone}</span>
        </a>
        <a
          href={`mailto:${email}`}
          className="flex items-center gap-3 text-[#D1D5DB] hover:text-[#A2FE00] transition-colors"
        >
          <EmailIcon size={18} />
          <span
            className="truncate"
            style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
          >
            {email}
          </span>
        </a>
      </div>

      {/* Social Media Links */}
      {hasSocialLinks && (
        <div className="flex items-center gap-3 mb-5">
          {facebook_url && (
            <a
              href={ensureUrl(facebook_url)!}
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#9CA3AF] hover:text-white hover:bg-[#1877F2]/20 transition-all"
              style={{ border: '1px solid rgba(255, 255, 255, 0.1)' }}
              title="Facebook"
            >
              <FacebookIcon />
            </a>
          )}
          {twitter_url && (
            <a
              href={ensureUrl(twitter_url)!}
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#9CA3AF] hover:text-white hover:bg-white/10 transition-all"
              style={{ border: '1px solid rgba(255, 255, 255, 0.1)' }}
              title="X (Twitter)"
            >
              <TwitterIcon />
            </a>
          )}
          {instagram_url && (
            <a
              href={ensureUrl(instagram_url)!}
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#9CA3AF] hover:text-white hover:bg-[#E4405F]/20 transition-all"
              style={{ border: '1px solid rgba(255, 255, 255, 0.1)' }}
              title="Instagram"
            >
              <InstagramIcon />
            </a>
          )}
          {telegram_url && (
            <a
              href={ensureUrl(telegram_url)!}
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#9CA3AF] hover:text-white hover:bg-[#0088cc]/20 transition-all"
              style={{ border: '1px solid rgba(255, 255, 255, 0.1)' }}
              title="Telegram"
            >
              <TelegramIcon />
            </a>
          )}
        </div>
      )}

      <div className="flex gap-3">
        <motion.a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 py-3 rounded-lg flex items-center justify-center gap-2"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          style={{
            background: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)',
            color: 'white',
            fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
            fontWeight: 500,
          }}
        >
          <WhatsAppIcon />
          WhatsApp
        </motion.a>
        <motion.a
          href={`tel:${phone}`}
          className="flex-1 py-3 rounded-lg flex items-center justify-center gap-2"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          style={{
            background: 'linear-gradient(135deg, rgba(0, 139, 1, 1) 0%, rgba(162, 254, 0, 1) 100%)',
            color: '#090B09',
            fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
            fontWeight: 500,
          }}
        >
          <PhoneIcon />
          Call
        </motion.a>
      </div>
    </div>
  );
}
