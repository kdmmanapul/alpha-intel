/**
 * Shared Sentry options for every runtime (browser/WebView, Node, edge).
 *
 * Privacy: sendDefaultPii is off, so Sentry does not attach IP addresses,
 * cookies, or request bodies, and the app never sets a Sentry user. Events
 * carry the error, stack trace, and device/browser context only. The privacy
 * policy and the store privacy labels ("crash data") rely on this.
 */
export function sentryBaseOptions(dsn: string | undefined) {
  return {
    dsn: dsn || undefined,
    enabled: Boolean(dsn),
    environment:
      process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT ||
      process.env.NODE_ENV ||
      "development",
    sendDefaultPii: false,
    // Errors are always captured; only a sample of performance traces.
    tracesSampleRate: Number(process.env.NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE ?? "0.1"),
  };
}
