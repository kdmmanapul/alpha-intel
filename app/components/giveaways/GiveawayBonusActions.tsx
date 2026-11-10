"use client";

import { FiPlus, FiTrash2 } from "react-icons/fi";
import TargetPostPicker from "@/app/components/admin/meta/TargetPostPicker";
import type { GiveawayFormData } from "@/lib/types/giveaway";

export type FormBonusAction = NonNullable<GiveawayFormData["bonus_actions"]>[number];

export const emptyBonusAction = (): FormBonusAction => ({
  title: "",
  social_platform: "instagram",
  target_post_id: "",
  target_post_url: "",
  engagement_kind: "comment",
  sort_order: 0,
});

const inputClass =
  "h-10 w-full rounded-md border border-[var(--ticket-rule)] bg-[var(--ticket-stock-sunken)] px-3 text-sm text-[var(--ticket-ink)] outline-none focus:border-[var(--ticket-edge-strong)] disabled:opacity-40";

/**
 * Optional engagements that mint an extra Raffle Ticket each.
 *
 * These freeze with the tasks at Entry Lock, so everything a giveaway will ever
 * offer has to be listed before the first entry lands.
 */
export default function GiveawayBonusActions({
  actions,
  locked,
  onChange,
}: {
  actions: FormBonusAction[];
  locked: boolean;
  onChange: (actions: FormBonusAction[]) => void;
}) {
  const update = (index: number, patch: Partial<FormBonusAction>) =>
    onChange(actions.map((item, i) => (i === index ? { ...item, ...patch } : item)));

  return (
    <section className="rounded-[var(--ticket-radius)] border border-[var(--ticket-rule)] bg-[var(--ticket-stock)] p-5 lg:p-6">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="ticket-display text-[19px] font-semibold text-[var(--ticket-ink)]">Bonus actions</h2>
          <p className="mt-1 text-xs leading-5 text-[var(--ticket-ink-soft)]">
            Each one adds a raffle ticket. Verified by Facebook and Instagram
            themselves — members submit nothing. Only our own posts can be
            verified, so these must point at Alpha Intel content. Add them all
            before the first entry: they lock along with the tasks.
          </p>
        </div>
        <button
          type="button"
          disabled={locked}
          onClick={() => onChange([...actions, { ...emptyBonusAction(), sort_order: actions.length }])}
          className="flex h-9 shrink-0 items-center gap-2 rounded-md border border-[var(--ticket-rule)] px-3 text-sm text-[var(--ticket-ink)] disabled:opacity-40"
        >
          <FiPlus aria-hidden="true" /> Add
        </button>
      </div>

      {actions.length === 0 ? (
        <p className="rounded-md border border-dashed border-[var(--ticket-rule)] p-4 text-sm text-[var(--ticket-ink-faint)]">
          No bonus actions. Every entrant will hold exactly one ticket.
        </p>
      ) : (
        <div className="space-y-4">
          {actions.map((action, index) => (
            <div key={action.id || index} className="rounded-md border border-[var(--ticket-rule)] bg-[var(--ticket-stock-sunken)] p-4">
              <div className="grid gap-3 lg:grid-cols-3">
                <input
                  required
                  disabled={locked}
                  value={action.title}
                  onChange={(event) => update(index, { title: event.target.value })}
                  placeholder="Shown to members, e.g. Comment on our launch post"
                  className={`${inputClass} lg:col-span-3`}
                />
                <select
                  disabled={locked}
                  value={action.social_platform}
                  onChange={(event) => {
                    const platform = event.target.value as FormBonusAction["social_platform"];
                    update(index, {
                      social_platform: platform,
                      target_post_id: "",
                      target_post_url: "",
                      // Facebook never reports caption mentions, so a repost
                      // action cannot survive the switch.
                      engagement_kind:
                        platform === "facebook" ? "comment" : action.engagement_kind,
                    });
                  }}
                  className={inputClass}
                >
                  <option value="instagram">Instagram</option>
                  <option value="facebook">Facebook</option>
                </select>
                <select
                  disabled={locked}
                  value={action.engagement_kind}
                  onChange={(event) =>
                    update(index, {
                      engagement_kind: event.target.value as FormBonusAction["engagement_kind"],
                    })
                  }
                  className={inputClass}
                >
                  <option value="comment">Comment on the post</option>
                  {action.social_platform === "instagram" && (
                    <option value="tagged_repost">Mention us in their own post</option>
                  )}
                </select>
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => onChange(actions.filter((_, i) => i !== index))}
                  className="flex h-10 items-center justify-center gap-2 rounded-md border border-red-400/20 px-3 text-sm text-red-300 disabled:opacity-30"
                >
                  <FiTrash2 aria-hidden="true" /> Remove
                </button>
                <div className="lg:col-span-3">
                  <TargetPostPicker
                    platform={action.social_platform}
                    value={action.target_post_id || null}
                    onSelect={(post) =>
                      update(index, { target_post_id: post.id, target_post_url: post.url ?? "" })
                    }
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
