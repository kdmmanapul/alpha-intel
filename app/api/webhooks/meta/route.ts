import { NextRequest, NextResponse } from "next/server";

import { createServiceRoleClient } from "@/lib/supabase/server";
import { getMetaConfig, MetaConfigError } from "@/lib/server/meta/config";
import {
  resolveVerificationChallenge,
  verifyMetaSignature,
} from "@/lib/server/meta/signature";
import { parseMetaWebhook, type SocialEngagementEvent } from "@/lib/server/meta/events";
import { fetchMentionAuthor } from "@/lib/server/meta/graph";
import { creditEngagement } from "@/lib/server/socialEngagement";
import { backfillAfterLink } from "@/lib/server/socialBackfill";

// node:crypto is required for signature verification.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Meta's subscription handshake. */
export async function GET(request: NextRequest) {
  let config;
  try {
    config = getMetaConfig();
  } catch (error) {
    if (error instanceof MetaConfigError) {
      return new NextResponse("Not configured", { status: 503 });
    }
    throw error;
  }

  const challenge = resolveVerificationChallenge(
    request.nextUrl.searchParams,
    config.verifyToken,
  );
  if (!challenge) return new NextResponse("Forbidden", { status: 403 });
  return new NextResponse(challenge, {
    status: 200,
    headers: { "content-type": "text/plain" },
  });
}

/**
 * Receive engagement events.
 *
 * Meta retries anything that is not a prompt 2xx, so this answers 200 for every
 * authentic delivery — including ones that credit nothing — and reserves non-2xx
 * for requests that failed to prove they came from Meta.
 */
export async function POST(request: NextRequest) {
  let config;
  try {
    config = getMetaConfig();
  } catch (error) {
    if (error instanceof MetaConfigError) {
      console.error("Meta webhook received but not configured:", error.message);
      return new NextResponse("Not configured", { status: 503 });
    }
    throw error;
  }

  // The raw body must be read before parsing: the signature covers the exact bytes.
  const rawBody = await request.text();
  const signature = request.headers.get("x-hub-signature-256");
  if (!verifyMetaSignature(rawBody, signature, config.appSecret)) {
    return new NextResponse("Invalid signature", { status: 401 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    // Authentic but unreadable: acknowledge so Meta stops retrying it.
    return NextResponse.json({ received: true, credited: 0 });
  }

  const admin = createServiceRoleClient();
  if (!admin) {
    console.error("Meta webhook could not reach the database");
    return new NextResponse("Service unavailable", { status: 503 });
  }

  const events = parseMetaWebhook(payload as Parameters<typeof parseMetaWebhook>[0]);
  let credited = 0;

  for (const event of events) {
    try {
      const resolved = await enrich(event, config);
      if (!resolved) continue;

      const outcome = await creditEngagement(admin, resolved);
      if (outcome.questIdsAwarded.length || outcome.bonusActionIdsTicketed.length) {
        credited += 1;
      }

      // A member who engaged before linking is invisible to us at the time. Once
      // they link, sweep the Target Posts they may already have acted on.
      if (outcome.linkEstablished && outcome.userId && resolved.actorId) {
        await backfillAfterLink(admin, config, {
          userId: outcome.userId,
          platform: resolved.platform,
          externalId: resolved.actorId,
        });
      }
    } catch (error) {
      // One bad event must not cost us the rest of the delivery, and a non-2xx
      // here would make Meta replay events we already credited.
      console.error("Failed to credit a Meta engagement event:", error);
    }
  }

  return NextResponse.json({ received: events.length, credited });
}

/**
 * Fill in an author Meta did not send.
 * Instagram caption mentions name the media but not who published it.
 */
async function enrich(
  event: SocialEngagementEvent,
  config: ReturnType<typeof getMetaConfig>,
): Promise<SocialEngagementEvent | null> {
  if (!event.needsEnrichment) return event;
  if (!event.mentionMediaId) return null;

  const author = await fetchMentionAuthor(config, event.mentionMediaId);
  if (!author?.authorId) return null;

  return {
    ...event,
    actorId: author.authorId,
    actorUsername: author.authorUsername,
    text: author.caption,
    needsEnrichment: false,
  };
}
