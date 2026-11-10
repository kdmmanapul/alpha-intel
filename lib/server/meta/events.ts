// Normalize Facebook and Instagram webhook payloads into one engagement event.
//
// Pure functions: no network, no database. Everything here is decided from the
// payload alone so it can be tested without a Meta app.
//
// Deliberately unhandled: removals and edits. We chose not to claw back points
// when a member deletes a comment, because an Engagement Quest resets per Target
// Post — a deleter cannot re-earn, so there is nothing to farm. See docs/adr/0003.

export type SocialPlatform = "facebook" | "instagram";
export type EngagementKind = "comment" | "tagged_repost";

export interface SocialEngagementEvent {
  platform: SocialPlatform;
  kind: EngagementKind;
  /**
   * The post or media of ours that was engaged with. Always null for a tagged
   * repost: Meta never says which of our posts it reposts, so crediting matches
   * it against every open repost-kind quest instead (see socialEngagement.ts).
   */
  targetPostId: string | null;
  /** Platform-scoped id of whoever engaged. Instagram mentions arrive without one. */
  actorId: string | null;
  actorUsername: string | null;
  actorName: string | null;
  /** Comment or caption text. Carries the Link Code while an account is being linked. */
  text: string;
  /** Stable id for this engagement, for tracing redelivered webhooks. */
  sourceId: string | null;
  /** True when the author still has to be resolved through the Graph API. */
  needsEnrichment: boolean;
  /** The mentioner's own media, for caption mentions. */
  mentionMediaId: string | null;
}

interface WebhookChange {
  field?: string;
  value?: Record<string, unknown>;
}
interface WebhookEntry {
  id?: string;
  changes?: WebhookChange[];
}
export interface MetaWebhookPayload {
  object?: string;
  entry?: WebhookEntry[];
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function readFrom(value: Record<string, unknown>) {
  const from = value.from;
  if (!from || typeof from !== "object") {
    return { id: null, username: null, name: null };
  }
  const record = from as Record<string, unknown>;
  return {
    id: asString(record.id),
    username: asString(record.username),
    name: asString(record.name),
  };
}

function parsePageChange(change: WebhookChange): SocialEngagementEvent | null {
  if (change.field !== "feed") return null;
  const value = change.value ?? {};

  // Only new comments earn. Reactions never arrive with a usable author, and
  // removals are intentionally ignored.
  if (value.item !== "comment" || value.verb !== "add") return null;

  const from = readFrom(value);
  return {
    platform: "facebook",
    kind: "comment",
    // Facebook post ids arrive as `{page-id}_{post-id}`; the admin Target Post
    // picker stores the same composite form, so these compare directly.
    targetPostId: asString(value.post_id),
    actorId: from.id,
    actorUsername: null,
    actorName: from.name,
    text: asString(value.message) ?? "",
    sourceId: asString(value.comment_id),
    needsEnrichment: false,
    mentionMediaId: null,
  };
}

function parseInstagramChange(change: WebhookChange): SocialEngagementEvent | null {
  const value = change.value ?? {};

  if (change.field === "comments") {
    const from = readFrom(value);
    const media = value.media;
    const mediaId =
      media && typeof media === "object"
        ? asString((media as Record<string, unknown>).id)
        : null;
    return {
      platform: "instagram",
      kind: "comment",
      targetPostId: mediaId,
      actorId: from.id,
      actorUsername: from.username,
      actorName: null,
      text: asString(value.text) ?? "",
      sourceId: asString(value.id),
      needsEnrichment: false,
      mentionMediaId: null,
    };
  }

  if (change.field === "mentions") {
    // A mention carrying a comment_id is someone tagging us in a comment, which
    // the `comments` field already covers. A mention without one is a caption
    // mention on the member's own media — the tagged repost we actually reward.
    if (asString(value.comment_id)) return null;
    const mediaId = asString(value.media_id);
    if (!mediaId) return null;
    return {
      platform: "instagram",
      kind: "tagged_repost",
      // The payload is `{ media_id }` (plus `comment_id` for comment mentions)
      // and names only the member's own media — no reference to ours exists.
      targetPostId: null,
      actorId: null,
      actorUsername: null,
      actorName: null,
      text: "",
      sourceId: mediaId,
      // The payload names the media but not its owner, so the author has to be
      // fetched before we know which member earned it.
      needsEnrichment: true,
      mentionMediaId: mediaId,
    };
  }

  return null;
}

/** Flatten a Meta webhook delivery into the engagement events it describes. */
export function parseMetaWebhook(
  payload: MetaWebhookPayload,
): SocialEngagementEvent[] {
  const entries = Array.isArray(payload.entry) ? payload.entry : [];
  const parse =
    payload.object === "page"
      ? parsePageChange
      : payload.object === "instagram"
        ? parseInstagramChange
        : null;
  if (!parse) return [];

  return entries.flatMap((entry) =>
    (Array.isArray(entry.changes) ? entry.changes : [])
      .map(parse)
      .filter((event): event is SocialEngagementEvent => event !== null),
  );
}
