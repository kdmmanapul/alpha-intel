'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthContext } from '@/app/components/auth/AuthProvider';
import type { KolPartnerFormData } from '@/lib/types/kol-partner';

const SAMPLE_KOLS: KolPartnerFormData[] = [
  {
    name: 'CryptoWizard',
    type: 'kol',
    bio: 'Deep dives into DeFi protocols and tokenomics. Former quant trader turned crypto researcher.',
    image_url: 'https://randomuser.me/api/portraits/men/1.jpg',
    twitter_url: 'https://twitter.com/cryptowizard',
    telegram_url: 'https://t.me/cryptowizard',
    youtube_url: 'https://youtube.com/@cryptowizard',
    follower_count: 1250000,
    is_featured: true,
    status: 'active',
  },
  {
    name: 'DeFi Degen',
    type: 'kol',
    bio: 'Your guide through the yield farming jungle. Finding alpha in the chaos since 2019.',
    image_url: 'https://randomuser.me/api/portraits/men/22.jpg',
    twitter_url: 'https://twitter.com/defidegen',
    telegram_url: 'https://t.me/defidegen',
    follower_count: 890000,
    is_featured: true,
    status: 'active',
  },
  {
    name: 'Alpha Huntress',
    type: 'kol',
    bio: 'NFT analyst and early project scout. Turned 1 ETH into 100 ETH through smart NFT plays.',
    image_url: 'https://randomuser.me/api/portraits/women/44.jpg',
    twitter_url: 'https://twitter.com/alphahuntress',
    discord_url: 'https://discord.gg/alphahuntress',
    follower_count: 650000,
    is_featured: false,
    status: 'active',
  },
  {
    name: 'Blockchain Bro',
    type: 'kol',
    bio: 'Making crypto simple for the masses. Educational content for beginners and experts alike.',
    image_url: 'https://randomuser.me/api/portraits/men/32.jpg',
    twitter_url: 'https://twitter.com/blockchainbro',
    youtube_url: 'https://youtube.com/@blockchainbro',
    telegram_url: 'https://t.me/blockchainbro',
    follower_count: 2100000,
    is_featured: true,
    status: 'active',
  },
  {
    name: 'Whale Watcher',
    type: 'kol',
    bio: 'On-chain analyst tracking smart money movements. Data-driven insights for informed decisions.',
    image_url: 'https://randomuser.me/api/portraits/women/28.jpg',
    twitter_url: 'https://twitter.com/whalewatcher',
    website_url: 'https://whalewatcher.io',
    follower_count: 520000,
    is_featured: false,
    status: 'active',
  },
  {
    name: 'Tokenomics Tim',
    type: 'kol',
    bio: 'Breaking down token economics and vesting schedules. Helping you avoid rug pulls since 2020.',
    image_url: 'https://randomuser.me/api/portraits/men/45.jpg',
    twitter_url: 'https://twitter.com/tokenomicstim',
    telegram_url: 'https://t.me/tokenomicstim',
    follower_count: 380000,
    is_featured: false,
    status: 'active',
  },
  {
    name: 'MetaQueen',
    type: 'kol',
    bio: 'Metaverse and gaming token specialist. Building the future of Web3 entertainment.',
    image_url: 'https://randomuser.me/api/portraits/women/65.jpg',
    twitter_url: 'https://twitter.com/metaqueen',
    discord_url: 'https://discord.gg/metaqueen',
    youtube_url: 'https://youtube.com/@metaqueen',
    follower_count: 750000,
    is_featured: true,
    status: 'active',
  },
  {
    name: 'Airdrop Andy',
    type: 'kol',
    bio: 'Finding free money in crypto one airdrop at a time. Documented over $500k in airdrops.',
    image_url: 'https://randomuser.me/api/portraits/men/52.jpg',
    twitter_url: 'https://twitter.com/airdropandy',
    telegram_url: 'https://t.me/airdropandy',
    follower_count: 920000,
    is_featured: false,
    status: 'active',
  },
];

const SAMPLE_PARTNERS: KolPartnerFormData[] = [
  {
    name: 'MEXC',
    type: 'partner',
    bio: 'Leading global cryptocurrency exchange with 10M+ users worldwide. Supporting the next generation of crypto projects.',
    image_url: 'https://www.mexc.com/favicon.ico',
    twitter_url: 'https://twitter.com/MEXC_Official',
    telegram_url: 'https://t.me/MEXCEnglish',
    website_url: 'https://www.mexc.com',
    is_featured: true,
    status: 'active',
  },
  {
    name: 'Binance',
    type: 'partner',
    bio: 'The world\'s largest cryptocurrency exchange by trading volume. Trusted by millions.',
    image_url: 'https://public.bnbstatic.com/static/images/common/favicon.ico',
    twitter_url: 'https://twitter.com/binance',
    telegram_url: 'https://t.me/binanceexchange',
    website_url: 'https://www.binance.com',
    is_featured: true,
    status: 'active',
  },
  {
    name: 'Chainlink',
    type: 'partner',
    bio: 'Decentralized oracle network powering the smart contract ecosystem with reliable real-world data.',
    image_url: 'https://chain.link/favicon.ico',
    twitter_url: 'https://twitter.com/chainlink',
    discord_url: 'https://discord.gg/chainlink',
    website_url: 'https://chain.link',
    is_featured: true,
    status: 'active',
  },
  {
    name: 'CoinGecko',
    type: 'partner',
    bio: 'Independent cryptocurrency data aggregator tracking 13,000+ assets. Your source for unbiased market data.',
    image_url: 'https://www.coingecko.com/favicon.ico',
    twitter_url: 'https://twitter.com/coingecko',
    telegram_url: 'https://t.me/coingecko',
    website_url: 'https://www.coingecko.com',
    is_featured: false,
    status: 'active',
  },
  {
    name: 'Dune Analytics',
    type: 'partner',
    bio: 'Community-powered blockchain analytics platform. Making crypto data accessible to everyone.',
    image_url: 'https://dune.com/favicon.ico',
    twitter_url: 'https://twitter.com/DuneAnalytics',
    discord_url: 'https://discord.gg/dune',
    website_url: 'https://dune.com',
    is_featured: false,
    status: 'active',
  },
  {
    name: 'Phantom',
    type: 'partner',
    bio: 'The friendly crypto wallet built for DeFi and NFTs. Multi-chain support with seamless UX.',
    image_url: 'https://phantom.app/favicon.ico',
    twitter_url: 'https://twitter.com/phantom',
    discord_url: 'https://discord.gg/phantom',
    website_url: 'https://phantom.app',
    is_featured: true,
    status: 'active',
  },
  {
    name: 'Alchemy',
    type: 'partner',
    bio: 'Web3 development platform powering the top blockchain companies. Build faster, scale easier.',
    image_url: 'https://www.alchemy.com/favicon.ico',
    twitter_url: 'https://twitter.com/AlchemyPlatform',
    discord_url: 'https://discord.gg/alchemy',
    website_url: 'https://www.alchemy.com',
    is_featured: false,
    status: 'active',
  },
  {
    name: 'LayerZero',
    type: 'partner',
    bio: 'Omnichain interoperability protocol enabling seamless cross-chain communication.',
    image_url: 'https://layerzero.network/favicon.ico',
    twitter_url: 'https://twitter.com/LayerZero_Labs',
    discord_url: 'https://discord.gg/layerzero',
    website_url: 'https://layerzero.network',
    is_featured: true,
    status: 'active',
  },
];

export default function SeedNetworkPage() {
  const router = useRouter();
  const { loading: authLoading, isAdmin } = useAuthContext();
  const [seeded, setSeeded] = useState(false);
  const [kolCount, setKolCount] = useState(8);
  const [partnerCount, setPartnerCount] = useState(8);
  const [isSeeding, setIsSeeding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState({ kols: 0, partners: 0 });

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
    }
  }, [authLoading, isAdmin, router]);

  const handleSeed = async () => {
    setIsSeeding(true);
    setError(null);
    setProgress(0);
    setStatus('');
    setResults({ kols: 0, partners: 0 });

    try {
      const totalItems = Math.min(kolCount, SAMPLE_KOLS.length) + Math.min(partnerCount, SAMPLE_PARTNERS.length);
      let created = 0;
      let kolsCreated = 0;
      let partnersCreated = 0;

      // Seed KOLs
      setStatus('Creating KOLs...');
      const kolsToCreate = SAMPLE_KOLS.slice(0, kolCount);
      for (const kolData of kolsToCreate) {
        const response = await fetch('/api/network', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(kolData),
        });

        if (response.ok) {
          kolsCreated++;
        } else {
          const data = await response.json();
          console.error('Failed to create KOL:', data.error);
        }

        created++;
        setProgress(Math.round((created / totalItems) * 100));
      }

      // Seed Partners
      setStatus('Creating Partners...');
      const partnersToCreate = SAMPLE_PARTNERS.slice(0, partnerCount);
      for (const partnerData of partnersToCreate) {
        const response = await fetch('/api/network', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(partnerData),
        });

        if (response.ok) {
          partnersCreated++;
        } else {
          const data = await response.json();
          console.error('Failed to create Partner:', data.error);
        }

        created++;
        setProgress(Math.round((created / totalItems) * 100));
      }

      setResults({ kols: kolsCreated, partners: partnersCreated });
      setSeeded(true);
      setStatus('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to seed network data');
    } finally {
      setIsSeeding(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#141614' }}>
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-lime-400" />
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: '#141614' }}>
      <div
        className="rounded-xl p-8 max-w-md w-full text-center"
        style={{
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <div className="mb-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 text-red-400 text-xs font-medium font-space-grotesk">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          Admin Only
        </div>

        <h1
          className="text-2xl font-bold text-white mb-2"
          style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
        >
          Seed Network Data
        </h1>
        <p
          className="text-gray-400 mb-6"
          style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
        >
          Generate sample KOLs and Partners for testing
        </p>

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/20">
            <p className="text-red-400 font-space-grotesk text-sm">{error}</p>
          </div>
        )}

        <div className="mb-4">
          <label
            className="block text-sm text-gray-400 mb-2"
            style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
          >
            Number of KOLs (max {SAMPLE_KOLS.length})
          </label>
          <input
            type="number"
            value={kolCount}
            onChange={(e) => setKolCount(Math.min(Number(e.target.value), SAMPLE_KOLS.length))}
            min={0}
            max={SAMPLE_KOLS.length}
            disabled={isSeeding}
            className="w-full px-4 py-2 rounded-lg text-white text-center focus:outline-none focus:ring-1 focus:ring-lime-500/50 disabled:opacity-50"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          />
        </div>

        <div className="mb-6">
          <label
            className="block text-sm text-gray-400 mb-2"
            style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
          >
            Number of Partners (max {SAMPLE_PARTNERS.length})
          </label>
          <input
            type="number"
            value={partnerCount}
            onChange={(e) => setPartnerCount(Math.min(Number(e.target.value), SAMPLE_PARTNERS.length))}
            min={0}
            max={SAMPLE_PARTNERS.length}
            disabled={isSeeding}
            className="w-full px-4 py-2 rounded-lg text-white text-center focus:outline-none focus:ring-1 focus:ring-lime-500/50 disabled:opacity-50"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          />
        </div>

        {isSeeding && (
          <div className="mb-6">
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${progress}%`,
                  background: 'linear-gradient(135deg, #008B01 -20%, #9BF401 100%)',
                }}
              />
            </div>
            <p
              className="text-sm text-gray-400 mt-2"
              style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
            >
              {status || `Seeding... ${progress}%`}
            </p>
          </div>
        )}

        {seeded ? (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-lime-500/10 border border-lime-500/20">
              <p
                className="text-lime-400 font-medium"
                style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
              >
                {results.kols} KOLs and {results.partners} Partners seeded!
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => router.push('/network')}
                className="flex-1 py-3 rounded-lg text-sm font-medium text-[#090B09]"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  background: 'linear-gradient(135deg, #008B01 -20%, #9BF401 100%)',
                }}
              >
                View Network
              </button>
              <button
                onClick={() => {
                  setSeeded(false);
                  setProgress(0);
                }}
                className="flex-1 py-3 rounded-lg text-sm font-medium text-gray-300 border border-white/10 hover:border-white/20 transition-colors"
                style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
              >
                Seed More
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <button
              onClick={handleSeed}
              disabled={isSeeding || (kolCount === 0 && partnerCount === 0)}
              className="w-full py-3 rounded-lg text-sm font-medium text-[#090B09] disabled:opacity-50"
              style={{
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                background: 'linear-gradient(135deg, #008B01 -20%, #9BF401 100%)',
              }}
            >
              {isSeeding ? 'Seeding...' : `Generate ${kolCount} KOLs & ${partnerCount} Partners`}
            </button>
            <button
              onClick={() => router.push('/admin/network')}
              disabled={isSeeding}
              className="w-full py-3 rounded-lg text-sm font-medium text-gray-300 border border-white/10 hover:border-white/20 transition-colors disabled:opacity-50"
              style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
            >
              Back to Admin
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
