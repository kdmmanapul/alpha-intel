import type { SocialPlatform } from "@/lib/types/dailyQuest";

export interface SocialLink {
  platform: SocialPlatform;
  username: string | null;
  linked_at: string;
}

export interface SocialLinkState {
  links: SocialLink[];
  linkPostUrls: Record<SocialPlatform, string | null>;
}

export interface IssuedLinkCode {
  code: string;
  expires_at: string;
  link_post_url: string | null;
}
