import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Verify Meta's X-Hub-Signature-256 header against the raw request body.
 *
 * The webhook endpoint is public, so this is the only thing standing between
 * Meta's events and an attacker minting themselves points and raffle tickets.
 * It must run before the payload is parsed or trusted in any way.
 */
export function verifyMetaSignature(
  rawBody: string,
  signatureHeader: string | null,
  appSecret: string,
): boolean {
  if (!signatureHeader || !appSecret) return false;

  const [algorithm, providedHex] = signatureHeader.split("=");
  if (algorithm !== "sha256" || !providedHex) return false;

  const expectedHex = createHmac("sha256", appSecret)
    .update(rawBody, "utf8")
    .digest("hex");

  // Buffers must match in length before timingSafeEqual, which throws otherwise.
  if (providedHex.length !== expectedHex.length) return false;

  try {
    return timingSafeEqual(
      Buffer.from(providedHex, "hex"),
      Buffer.from(expectedHex, "hex"),
    );
  } catch {
    return false;
  }
}

/**
 * Answer Meta's subscription handshake.
 * Returns the challenge to echo back, or null when the request is not a valid
 * verification attempt for our token.
 */
export function resolveVerificationChallenge(
  params: URLSearchParams,
  verifyToken: string,
): string | null {
  const mode = params.get("hub.mode");
  const token = params.get("hub.verify_token");
  const challenge = params.get("hub.challenge");
  if (mode !== "subscribe" || !challenge) return null;
  if (!token || token !== verifyToken) return null;
  return challenge;
}
