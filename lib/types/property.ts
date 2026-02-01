export interface PropertyImage {
  url: string;
  is_primary: boolean;
}

export interface Agent {
  id: string;
  name: string;
  phone: string;
  email: string;
  image_url: string | null;
  bio: string | null;
  facebook_url: string | null;
  twitter_url: string | null;
  instagram_url: string | null;
  telegram_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface AgentFormData {
  name: string;
  phone: string;
  email: string;
  image_url?: string;
  bio?: string;
  facebook_url?: string;
  twitter_url?: string;
  instagram_url?: string;
  telegram_url?: string;
}

export interface Property {
  id: string;
  title: string;
  slug: string;
  description: string;
  property_type: 'condo' | 'house' | 'lot' | 'townhouse' | 'commercial';
  status: 'draft' | 'published';
  is_featured: boolean;

  // Pricing (PHP currency)
  price: number;
  price_type: 'for_sale' | 'for_rent';

  // Location
  address: string;
  city: string;

  // Features
  bedrooms: number;
  bathrooms: number;
  floor_area: number;
  lot_area: number;
  amenities: string[];

  // Media
  images: PropertyImage[];
  virtual_tour_url: string | null;

  // Agent (foreign key to agents table)
  agent_id: string | null;
  agent?: Agent;

  // Meta
  views: number;
  created_at: string;
  updated_at: string;
}

export interface PropertyFormData {
  title: string;
  description: string;
  property_type: 'condo' | 'house' | 'lot' | 'townhouse' | 'commercial';
  status?: 'draft' | 'published';
  is_featured?: boolean;

  // Pricing
  price: number;
  price_type: 'for_sale' | 'for_rent';

  // Location
  address: string;
  city: string;

  // Features
  bedrooms?: number;
  bathrooms?: number;
  floor_area?: number;
  lot_area?: number;
  amenities?: string[];

  // Media
  images?: PropertyImage[];
  virtual_tour_url?: string;

  // Agent
  agent_id?: string;
}

export const PROPERTY_TYPES = [
  { id: 'condo', label: 'Condo' },
  { id: 'house', label: 'House' },
  { id: 'lot', label: 'Lot' },
  { id: 'townhouse', label: 'Townhouse' },
  { id: 'commercial', label: 'Commercial' },
] as const;

export const PRICE_TYPES = [
  { id: 'for_sale', label: 'For Sale' },
  { id: 'for_rent', label: 'For Rent' },
] as const;

export const PROPERTY_AMENITIES = [
  'Swimming Pool',
  'Gym',
  'Garden',
  'Security',
  'Parking',
  'Balcony',
  'Elevator',
  'Air Conditioning',
  'Furnished',
  'Pet Friendly',
  'Storage',
  'Laundry',
] as const;

export const BEDROOM_OPTIONS = [
  { value: 0, label: 'Studio' },
  { value: 1, label: '1' },
  { value: 2, label: '2' },
  { value: 3, label: '3' },
  { value: 4, label: '4' },
  { value: 5, label: '5+' },
] as const;

export const PRICE_RANGES = [
  { id: 'all', label: 'Any Price', min: 0, max: Infinity },
  { id: 'under-5m', label: 'Under 5M', min: 0, max: 5000000 },
  { id: '5m-10m', label: '5M - 10M', min: 5000000, max: 10000000 },
  { id: '10m-20m', label: '10M - 20M', min: 10000000, max: 20000000 },
  { id: '20m-50m', label: '20M - 50M', min: 20000000, max: 50000000 },
  { id: 'over-50m', label: 'Over 50M', min: 50000000, max: Infinity },
] as const;

export function formatPrice(price: number, priceType: 'for_sale' | 'for_rent'): string {
  const formatted = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0,
  }).format(price);

  return priceType === 'for_rent' ? `${formatted}/mo` : formatted;
}

export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}
