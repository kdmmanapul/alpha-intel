export type AppSurface =
  | "desktop_web"
  | "mobile_web"
  | "native_android"
  | "native_ios";

export function isSafeLocalPath(value: string | null | undefined, fallback = "/") {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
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

export function getNativeCallbackOrigin() {
  const configured = process.env.NEXT_PUBLIC_NATIVE_CALLBACK_ORIGIN;
  if (configured) return new URL(configured).origin;
  return typeof window === "undefined" ? "" : window.location.origin;
}

export function getWebAuthOrigin() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return new URL(configured).origin;
  return typeof window === "undefined" ? "" : window.location.origin;
}

export function getNativeUrlScheme() {
  return process.env.NEXT_PUBLIC_NATIVE_URL_SCHEME || "alphaintel";
}
