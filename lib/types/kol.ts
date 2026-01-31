export interface KOL {
  id: string;
  name: string;
  mexcReferralLink: string | null;
  referralCode: string;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
}

export interface Referral {
  id: string;
  kolId: string;
  userId: string;
  referralCodeUsed: string;
  createdAt: string;
  user?: {
    email: string;
    createdAt: string;
  };
}

export interface KOLStats {
  totalReferrals: number;
  referralsThisMonth: number;
  referralsThisWeek: number;
  growthRate: number;
}

export interface KOLFormData {
  name: string;
  mexcReferralLink?: string;
  referralCode: string;
  status: "active" | "inactive";
}

export interface KOLWithStats extends KOL {
  stats: KOLStats;
}
