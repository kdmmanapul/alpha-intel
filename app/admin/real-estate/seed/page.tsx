'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthContext } from '@/app/components/auth/AuthProvider';
import type { PropertyFormData, AgentFormData, Agent } from '@/lib/types/property';
import { PROPERTY_TYPES, PRICE_TYPES, PROPERTY_AMENITIES } from '@/lib/types/property';

const CITIES = [
  'Makati City',
  'Taguig City',
  'Quezon City',
  'Pasig City',
  'Manila',
  'Cebu City',
  'Davao City',
  'Mandaluyong City',
  'San Juan City',
  'Paranaque City',
];

const ADDRESSES = [
  'Ayala Avenue',
  'BGC High Street',
  'Rockwell Center',
  'Ortigas Center',
  'Eastwood City',
  'McKinley Hill',
  'Capitol Commons',
  'Greenbelt Drive',
  'Salcedo Village',
  'Legaspi Village',
];

const PROPERTY_TITLES = [
  'Modern Luxury Condo with City View',
  'Spacious Family Home with Garden',
  'Prime Commercial Lot Investment',
  'Elegant Townhouse in Gated Community',
  'Executive Studio in Business District',
  'Beach House Paradise Resort',
  'Premium Office Space Ready to Occupy',
  'Cozy 2BR Apartment Near MRT',
  'Brand New House and Lot Package',
  'Penthouse Suite with Rooftop Access',
  'Corner Lot Perfect for Development',
  'Fully Furnished Condo Unit',
  'Industrial Warehouse Facility',
  'Mediterranean Style Villa',
  'Smart Home with Modern Amenities',
];

const DESCRIPTIONS = [
  'Experience luxury living at its finest in this stunning property featuring premium finishes and breathtaking views.',
  'Perfect for families looking for space and comfort in a prime location with easy access to schools and amenities.',
  'An excellent investment opportunity in one of the most sought-after areas with high appreciation potential.',
  'Designed for modern living with spacious interiors, high ceilings, and quality craftsmanship throughout.',
  'Located in the heart of the business district, this property offers convenience and lifestyle at your doorstep.',
];

const SAMPLE_AGENTS: AgentFormData[] = [
  {
    name: 'Maria Santos',
    email: 'maria.santos@alpharealty.ph',
    phone: '+63 917 123 4567',
    image_url: 'https://randomuser.me/api/portraits/women/44.jpg',
    bio: 'Specializing in high-end residential properties in Makati and BGC with over 8 years of experience.',
  },
  {
    name: 'Juan Dela Cruz',
    email: 'juan.delacruz@alpharealty.ph',
    phone: '+63 918 234 5678',
    image_url: 'https://randomuser.me/api/portraits/men/32.jpg',
    bio: 'Expert in commercial real estate including office spaces, retail, and industrial properties.',
  },
  {
    name: 'Ana Reyes',
    email: 'ana.reyes@alpharealty.ph',
    phone: '+63 919 345 6789',
    image_url: 'https://randomuser.me/api/portraits/women/68.jpg',
    bio: 'Helping families find their dream homes in premium subdivisions and gated communities.',
  },
  {
    name: 'Carlos Garcia',
    email: 'carlos.garcia@alpharealty.ph',
    phone: '+63 920 456 7890',
    image_url: 'https://randomuser.me/api/portraits/men/75.jpg',
    bio: 'Veteran real estate professional focused on high-yield investment opportunities.',
  },
];

const SAMPLE_IMAGES = [
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800',
  'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800',
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800',
  'https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=800',
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800',
  'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800',
  'https://images.unsplash.com/photo-1600573472550-8090b5e0745e?w=800',
];

function randomFromArray<T>(arr: readonly T[] | T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomBetween(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function randomSubset<T>(arr: readonly T[] | T[], min: number, max: number): T[] {
  const count = Math.floor(randomBetween(min, max));
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

const PROPERTY_TYPE_IDS = ['condo', 'house', 'lot', 'townhouse', 'commercial'] as const;
const PRICE_TYPE_IDS = ['for_sale', 'for_rent'] as const;

function generatePropertyData(agentIds: string[]): PropertyFormData {
  const propertyType = randomFromArray(PROPERTY_TYPE_IDS);
  const priceType = randomFromArray(PRICE_TYPE_IDS);
  const city = randomFromArray(CITIES);
  const address = `${Math.floor(randomBetween(1, 999))} ${randomFromArray(ADDRESSES)}, ${city}`;

  let price: number;
  let bedrooms = 0;
  let bathrooms = 0;
  let floorArea = 0;
  let lotArea = 0;

  switch (propertyType) {
    case 'condo':
      price = priceType === 'for_rent'
        ? randomBetween(15000, 150000)
        : randomBetween(3000000, 50000000);
      bedrooms = Math.floor(randomBetween(0, 4));
      bathrooms = Math.floor(randomBetween(1, 3));
      floorArea = randomBetween(25, 200);
      break;
    case 'house':
      price = priceType === 'for_rent'
        ? randomBetween(30000, 300000)
        : randomBetween(8000000, 100000000);
      bedrooms = Math.floor(randomBetween(2, 6));
      bathrooms = Math.floor(randomBetween(2, 5));
      floorArea = randomBetween(100, 500);
      lotArea = randomBetween(150, 1000);
      break;
    case 'lot':
      price = priceType === 'for_rent'
        ? randomBetween(50000, 500000)
        : randomBetween(5000000, 200000000);
      lotArea = randomBetween(100, 5000);
      break;
    case 'townhouse':
      price = priceType === 'for_rent'
        ? randomBetween(25000, 100000)
        : randomBetween(5000000, 30000000);
      bedrooms = Math.floor(randomBetween(2, 4));
      bathrooms = Math.floor(randomBetween(2, 4));
      floorArea = randomBetween(80, 250);
      lotArea = randomBetween(50, 150);
      break;
    case 'commercial':
      price = priceType === 'for_rent'
        ? randomBetween(50000, 1000000)
        : randomBetween(10000000, 500000000);
      floorArea = randomBetween(50, 2000);
      lotArea = randomBetween(100, 5000);
      break;
    default:
      price = randomBetween(5000000, 50000000);
  }

  const amenities = randomSubset(PROPERTY_AMENITIES, 3, 10) as string[];
  const images = randomSubset(SAMPLE_IMAGES, 3, 6).map((url, i) => ({
    url,
    is_primary: i === 0,
  }));

  const title = `${randomFromArray(PROPERTY_TITLES)} - ${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

  return {
    title,
    description: randomFromArray(DESCRIPTIONS),
    property_type: propertyType,
    price_type: priceType,
    price: Math.round(price),
    bedrooms,
    bathrooms,
    floor_area: Math.round(floorArea),
    lot_area: Math.round(lotArea),
    address,
    city,
    amenities,
    is_featured: Math.random() > 0.7,
    status: Math.random() > 0.2 ? 'published' : 'draft',
    agent_id: agentIds.length > 0 ? randomFromArray(agentIds) : undefined,
    images,
    virtual_tour_url: Math.random() > 0.7
      ? 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
      : undefined,
  };
}

export default function SeedRealEstatePage() {
  const router = useRouter();
  const { loading: authLoading, isAdmin } = useAuthContext();
  const [seeded, setSeeded] = useState(false);
  const [count, setCount] = useState(20);
  const [seedAgents, setSeedAgents] = useState(true);
  const [isSeeding, setIsSeeding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);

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

    try {
      let agentIds: string[] = [];

      if (seedAgents) {
        setStatus('Creating agents...');
        const existingResponse = await fetch('/api/agents');
        const existingAgents: Agent[] = existingResponse.ok ? await existingResponse.json() : [];
        agentIds = existingAgents.map((a) => a.id);

        if (existingAgents.length < 4) {
          for (const agentData of SAMPLE_AGENTS) {
            const exists = existingAgents.some((a) => a.email === agentData.email);
            if (!exists) {
              const response = await fetch('/api/agents', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(agentData),
              });
              if (response.ok) {
                const newAgent = await response.json();
                agentIds.push(newAgent.id);
              }
            }
          }
        }
      } else {
        const response = await fetch('/api/agents');
        if (response.ok) {
          const agents: Agent[] = await response.json();
          agentIds = agents.map((a) => a.id);
        }
      }

      setStatus('Creating properties...');
      for (let i = 0; i < count; i++) {
        const propertyData = generatePropertyData(agentIds);

        const response = await fetch('/api/properties', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(propertyData),
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || 'Failed to create property');
        }

        setProgress(Math.round(((i + 1) / count) * 100));
      }

      setSeeded(true);
      setStatus('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to seed properties');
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
          Seed Real Estate Data
        </h1>
        <p
          className="text-gray-400 mb-6"
          style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
        >
          Generate sample properties and agents for testing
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
            Number of properties
          </label>
          <input
            type="number"
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            min={1}
            max={100}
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
          <label className="flex items-center justify-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={seedAgents}
              onChange={(e) => setSeedAgents(e.target.checked)}
              disabled={isSeeding}
              className="w-4 h-4 rounded border-gray-600 text-lime-500 focus:ring-lime-500 bg-transparent"
            />
            <span
              className="text-sm text-gray-400"
              style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
            >
              Also create sample agents (if needed)
            </span>
          </label>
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
              {status || `Creating properties... ${progress}%`}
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
                {count} properties seeded successfully!
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => router.push('/real-estate')}
                className="flex-1 py-3 rounded-lg text-sm font-medium text-[#090B09]"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  background: 'linear-gradient(135deg, #008B01 -20%, #9BF401 100%)',
                }}
              >
                View Properties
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
              disabled={isSeeding}
              className="w-full py-3 rounded-lg text-sm font-medium text-[#090B09] disabled:opacity-50"
              style={{
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                background: 'linear-gradient(135deg, #008B01 -20%, #9BF401 100%)',
              }}
            >
              {isSeeding ? 'Seeding...' : `Generate ${count} Properties`}
            </button>
            <button
              onClick={() => router.push('/admin/real-estate')}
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
