"use client";

import { useCallback, useEffect, useState } from "react";
import { FiCheck, FiExternalLink, FiRefreshCw } from "react-icons/fi";
import type { SocialPlatform } from "@/lib/types/dailyQuest";

interface TargetPost {
  id: string;
  caption: string;
  permalink: string | null;
  publishedAt: string | null;
}

/**
 * Pick the post a quest or Bonus Action watches.
 *
 * Neither platform can resolve a permalink back to a post id, so the admin picks
 * from the account's own recent posts instead of pasting a URL.
 */
export default function TargetPostPicker({
  platform,
  value,
  onSelect,
}: {
  platform: SocialPlatform | null;
  value: string | null;
  onSelect: (post: { id: string; url: string | null }) => void;
}) {
  const [posts, setPosts] = useState<TargetPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!platform) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/meta/posts?platform=${platform}`, {
        cache: "no-store",
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Could not load posts");
      setPosts(body.posts ?? []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load posts");
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, [platform]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!platform) {
    return (
      <p className="rounded-md border border-[var(--ticket-rule)] bg-[var(--ticket-stock-sunken)] p-3 text-xs text-[var(--ticket-ink-soft)]">
        Choose a platform first.
      </p>
    );
  }

  return (
    <div className="rounded-md border border-[var(--ticket-rule)] bg-[var(--ticket-stock-sunken)]">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--ticket-rule)] px-3 py-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ticket-ink-soft)]">
          Recent {platform} posts
        </span>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="flex items-center gap-1.5 text-xs text-[var(--ticket-value)] disabled:opacity-50"
        >
          <FiRefreshCw className={loading ? "animate-spin" : ""} aria-hidden="true" />
          Refresh
        </button>
      </div>

      {error ? (
        <p className="p-3 text-xs text-red-300">{error}</p>
      ) : loading ? (
        <p className="p-3 text-xs text-[var(--ticket-ink-soft)]">Loading posts…</p>
      ) : posts.length === 0 ? (
        <p className="p-3 text-xs text-[var(--ticket-ink-soft)]">
          No posts found on the connected {platform} account.
        </p>
      ) : (
        <ul className="max-h-64 divide-y divide-[var(--ticket-rule)] overflow-y-auto">
          {posts.map((post) => {
            const selected = post.id === value;
            return (
              <li key={post.id}>
                <button
                  type="button"
                  onClick={() => onSelect({ id: post.id, url: post.permalink })}
                  className={`flex w-full items-start gap-3 p-3 text-left transition-colors hover:bg-white/5 ${
                    selected ? "bg-[var(--ticket-value-dim)]" : ""
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      selected
                        ? "border-[#A2FE00] bg-[var(--ticket-value)] text-[#0D0F0A]"
                        : "border-white/20"
                    }`}
                  >
                    {selected ? <FiCheck size={12} aria-hidden="true" /> : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-[var(--ticket-ink)]">
                      {post.caption || "(no caption)"}
                    </span>
                    <span className="mt-0.5 block font-mono text-[11px] text-[var(--ticket-ink-faint)]">
                      {post.publishedAt
                        ? new Date(post.publishedAt).toLocaleString()
                        : post.id}
                    </span>
                  </span>
                  {post.permalink ? (
                    <a
                      href={post.permalink}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(event) => event.stopPropagation()}
                      className="shrink-0 text-[var(--ticket-ink-faint)] hover:text-[var(--ticket-ink)]"
                      aria-label="Open the post"
                    >
                      <FiExternalLink aria-hidden="true" />
                    </a>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
