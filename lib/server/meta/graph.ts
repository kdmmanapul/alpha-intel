// Thin Graph API client for the assets Alpha Intel owns.
//
// Every call targets our own Page or Instagram account with our own Page access
// token, which is what keeps the integration inside Standard Access and out of
// App Review. Nothing here reads anyone else's account. See docs/adr/0003.

import { GRAPH_API_BASE, type MetaConfig } from "@/lib/server/meta/config";
import type { SocialPlatform } from "@/lib/server/meta/events";

export interface TargetPostSummary {
  id: string;
  caption: string;
  permalink: string | null;
  publishedAt: string | null;
}

export interface RemoteComment {
  id: string;
  text: string;
  authorId: string | null;
  authorUsername: string | null;
  authorName: string | null;
}

class GraphError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = "GraphError";
  }
}

async function graphGet<T>(
  path: string,
  params: Record<string, string>,
  accessToken: string,
): Promise<T> {
  const url = new URL(`${GRAPH_API_BASE}/${path}`);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  url.searchParams.set("access_token", accessToken);

  const response = await fetch(url, { headers: { accept: "application/json" } });
  const body = await response.json().catch(() => null);

  if (!response.ok) {
    // Never echo the URL back: it carries the access token.
    const detail =
      (body as { error?: { message?: string } } | null)?.error?.message ??
      `Graph API request failed with ${response.status}`;
    throw new GraphError(detail, response.status);
  }
  return body as T;
}

/** Recent posts on our own Page or Instagram account, for the Target Post picker. */
export async function fetchRecentPosts(
  config: MetaConfig,
  platform: SocialPlatform,
  limit = 25,
): Promise<TargetPostSummary[]> {
  if (platform === "instagram") {
    if (!config.instagramUserId) {
      throw new Error("META_INSTAGRAM_USER_ID is not configured");
    }
    const data = await graphGet<{
      data?: Array<{ id: string; caption?: string; permalink?: string; timestamp?: string }>;
    }>(
      `${config.instagramUserId}/media`,
      { fields: "id,caption,permalink,timestamp", limit: String(limit) },
      config.pageAccessToken,
    );
    return (data.data ?? []).map((item) => ({
      id: item.id,
      caption: item.caption ?? "",
      permalink: item.permalink ?? null,
      publishedAt: item.timestamp ?? null,
    }));
  }

  if (!config.pageId) throw new Error("META_PAGE_ID is not configured");
  const data = await graphGet<{
    data?: Array<{ id: string; message?: string; permalink_url?: string; created_time?: string }>;
  }>(
    `${config.pageId}/posts`,
    { fields: "id,message,permalink_url,created_time", limit: String(limit) },
    config.pageAccessToken,
  );
  return (data.data ?? []).map((item) => ({
    id: item.id,
    caption: item.message ?? "",
    permalink: item.permalink_url ?? null,
    publishedAt: item.created_time ?? null,
  }));
}

/**
 * Resolve who published the media that mentioned us.
 * The `mentions` webhook names the media but not its author, so a tagged repost
 * cannot be credited until this call returns.
 */
export async function fetchMentionAuthor(
  config: MetaConfig,
  mediaId: string,
): Promise<{ authorId: string | null; authorUsername: string | null; caption: string } | null> {
  if (!config.instagramUserId) return null;
  try {
    const data = await graphGet<{
      mentioned_media?: { owner?: { id?: string; username?: string }; caption?: string };
    }>(
      String(config.instagramUserId),
      { fields: `mentioned_media.media_id(${mediaId}){owner,caption}` },
      config.pageAccessToken,
    );
    const media = data.mentioned_media;
    if (!media) return null;
    return {
      authorId: media.owner?.id ?? null,
      authorUsername: media.owner?.username ?? null,
      caption: media.caption ?? "",
    };
  } catch {
    // A mention we cannot resolve simply goes uncredited.
    return null;
  }
}

/**
 * Read the comments on one of our posts.
 * Used to backfill a member who commented before linking their account, and to
 * recover from a webhook delivery we never received.
 */
export async function fetchPostComments(
  config: MetaConfig,
  platform: SocialPlatform,
  postId: string,
  limit = 100,
): Promise<RemoteComment[]> {
  if (platform === "instagram") {
    const data = await graphGet<{
      data?: Array<{ id: string; text?: string; from?: { id?: string; username?: string }; username?: string }>;
    }>(
      `${postId}/comments`,
      { fields: "id,text,username,from", limit: String(limit) },
      config.pageAccessToken,
    );
    return (data.data ?? []).map((item) => ({
      id: item.id,
      text: item.text ?? "",
      authorId: item.from?.id ?? null,
      authorUsername: item.from?.username ?? item.username ?? null,
      authorName: null,
    }));
  }

  const data = await graphGet<{
    data?: Array<{ id: string; message?: string; from?: { id?: string; name?: string } }>;
  }>(
    `${postId}/comments`,
    { fields: "id,message,from", limit: String(limit) },
    config.pageAccessToken,
  );
  return (data.data ?? []).map((item) => ({
    id: item.id,
    text: item.message ?? "",
    authorId: item.from?.id ?? null,
    authorUsername: null,
    authorName: item.from?.name ?? null,
  }));
}
