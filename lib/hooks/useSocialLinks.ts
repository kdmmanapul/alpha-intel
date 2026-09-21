"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  IssuedLinkCode,
  SocialLinkState,
} from "@/lib/types/socialLink";
import type { SocialPlatform } from "@/lib/types/dailyQuest";

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, { cache: "no-store", ...options });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || `Unable to load ${url}`);
  return body as T;
}

const socialLinksKey = (userId: string | null) => ["social-links", userId];

export function useSocialLinks(userId: string | null, enabled = true) {
  return useQuery({
    queryKey: socialLinksKey(userId),
    queryFn: () => fetchJson<SocialLinkState>("/api/social-links"),
    enabled: Boolean(userId) && enabled,
    // The link only appears once Meta delivers the member's comment, so the
    // linking sheet polls while it is open.
    refetchInterval: (query) => (query.state.data?.links.length ? false : 5000),
  });
}

export function useStartSocialLink(userId: string | null) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (platform: SocialPlatform) =>
      fetchJson<IssuedLinkCode>("/api/social-links", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ platform }),
      }),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: socialLinksKey(userId) });
    },
  });
}

export function useUnlinkSocial(userId: string | null) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (platform: SocialPlatform) =>
      fetchJson<{ unlinked: string }>(`/api/social-links/${platform}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: socialLinksKey(userId) });
      client.invalidateQueries({ queryKey: ["quests", "dashboard", userId] });
    },
  });
}
