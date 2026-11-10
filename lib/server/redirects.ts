export const CANONICAL_AUTH_ORIGIN = "https://alpha-intel-1.onrender.com";

export function getTrustedOrigin(requestUrl: string) {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  const origin = configured
    ? new URL(configured).origin
    : new URL(requestUrl).origin;

  if (process.env.NODE_ENV === "production" && origin !== CANONICAL_AUTH_ORIGIN) {
    console.error(
      `[Auth] Refusing mismatched production origin ${origin}; expected ${CANONICAL_AUTH_ORIGIN}`,
    );
    return CANONICAL_AUTH_ORIGIN;
  }

  return origin;
}

export function getSafeRedirectPath(value: string | null, fallback = "/") {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return fallback;
  }

  try {
    const parsed = new URL(value, "https://local.invalid");
    if (parsed.origin !== "https://local.invalid") return fallback;
    // "/.//evil.com" and "/a/..//evil.com" normalize to a protocol-relative
    // "//evil.com"; reject anything that would leave the origin when used
    // as a client-side navigation target.
    if (/^\/[\/\\]/.test(parsed.pathname)) return fallback;
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}
