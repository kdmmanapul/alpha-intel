// Meta (Facebook/Instagram) integration configuration.
//
// The app only ever reads engagement on assets Alpha Intel owns, which is why
// Standard Access is sufficient and no App Review is required. See docs/adr/0003.

export interface MetaConfig {
  appSecret: string;
  verifyToken: string;
  pageAccessToken: string;
  pageId: string | null;
  instagramUserId: string | null;
  /** The pinned post members comment their Link Code on, per platform. */
  linkPostUrls: Record<"facebook" | "instagram", string | null>;
}

export class MetaConfigError extends Error {
  constructor(missing: string[]) {
    super(`Meta integration is not configured. Missing: ${missing.join(", ")}`);
    this.name = "MetaConfigError";
  }
}

/**
 * Read the Meta credentials from the environment.
 * Throws rather than returning a partial config: a webhook that cannot verify
 * its own signatures must fail loudly, never fall back to trusting the caller.
 */
export function getMetaConfig(): MetaConfig {
  const appSecret = process.env.META_APP_SECRET ?? "";
  const verifyToken = process.env.META_WEBHOOK_VERIFY_TOKEN ?? "";
  const pageAccessToken = process.env.META_PAGE_ACCESS_TOKEN ?? "";

  const missing: string[] = [];
  if (!appSecret) missing.push("META_APP_SECRET");
  if (!verifyToken) missing.push("META_WEBHOOK_VERIFY_TOKEN");
  if (!pageAccessToken) missing.push("META_PAGE_ACCESS_TOKEN");
  if (missing.length > 0) throw new MetaConfigError(missing);

  return {
    appSecret,
    verifyToken,
    pageAccessToken,
    pageId: process.env.META_PAGE_ID || null,
    instagramUserId: process.env.META_INSTAGRAM_USER_ID || null,
    linkPostUrls: {
      facebook: process.env.META_FACEBOOK_LINK_POST_URL || null,
      instagram: process.env.META_INSTAGRAM_LINK_POST_URL || null,
    },
  };
}

/** True when enough is configured to accept webhooks, without throwing. */
export function isMetaConfigured(): boolean {
  try {
    getMetaConfig();
    return true;
  } catch {
    return false;
  }
}

export const GRAPH_API_VERSION = "v21.0";
export const GRAPH_API_BASE = `https://graph.facebook.com/${GRAPH_API_VERSION}`;
