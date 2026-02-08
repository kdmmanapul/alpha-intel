export type KolPartnerType = 'kol' | 'partner';
export type KolPartnerStatus = 'active' | 'inactive';

/**
 * KOL (Key Opinion Leader) = Individual influencer/person
 * Partner = Company (e.g., MEXC, exchanges, protocols)
 */
export interface KolPartner {
  id: string;
  name: string;
  type: KolPartnerType;
  bio: string | null;
  image_url: string | null; // Profile photo for KOLs, logo for Partners
  x_url: string | null;
  tiktok_url: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
  telegram_url: string | null;
  youtube_url: string | null;
  discord_url: string | null;
  website_url: string | null;
  follower_count: number | null; // Only applicable for KOLs
  is_featured: boolean;
  status: KolPartnerStatus;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface KolPartnerFormData {
  name: string;
  type: KolPartnerType;
  bio?: string;
  image_url?: string;
  x_url?: string;
  tiktok_url?: string;
  instagram_url?: string;
  facebook_url?: string;
  telegram_url?: string;
  youtube_url?: string;
  discord_url?: string;
  website_url?: string;
  follower_count?: number;
  is_featured?: boolean;
  status?: KolPartnerStatus;
  display_order?: number;
}

export const KOL_PARTNER_TYPES = [
  { id: 'kol', label: 'KOL', description: 'Key Opinion Leader (Influencer)' },
  { id: 'partner', label: 'Partner', description: 'Company or Organization' },
] as const;

export const KOL_PARTNER_STATUSES = [
  { id: 'active', label: 'Active' },
  { id: 'inactive', label: 'Inactive' },
] as const;

export function formatFollowerCount(count: number | null | undefined): string {
  if (count === null || count === undefined) {
    return '';
  }

  if (count >= 1_000_000) {
    const millions = count / 1_000_000;
    return `${millions % 1 === 0 ? millions.toFixed(0) : millions.toFixed(1)}M`;
  }

  if (count >= 1_000) {
    const thousands = count / 1_000;
    return `${thousands % 1 === 0 ? thousands.toFixed(0) : thousands.toFixed(1)}K`;
  }

  return count.toString();
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}
