export type GiveawayStatus = "draft" | "published" | "cancelled" | "drawn" | "archived";
export type GiveawayPhase = "upcoming" | "active" | "ended" | "cancelled";
export type GiveawayEntryStatus = "pending_review" | "eligible" | "rejected" | "withdrawn";
export type GiveawaySubmissionStatus = "pending" | "accepted" | "rejected";
export type GiveawayWinnerStatus = "selected" | "notified" | "claimed" | "fulfilled" | "disqualified" | "expired" | "replaced";

export interface GiveawayPrize {
  id: string;
  giveaway_id: string;
  title: string;
  description: string;
  quantity: number;
  sort_order: number;
}

export interface GiveawayTask {
  id: string;
  giveaway_id: string;
  title: string;
  instructions: string;
  action_url: string | null;
  proof_label: string | null;
  requires_review: boolean;
  sort_order: number;
}

export interface GiveawayTaskSubmission {
  id: string;
  entry_id: string;
  task_id: string;
  proof_text: string | null;
  status: GiveawaySubmissionStatus;
  rejection_reason: string | null;
  reviewed_at: string | null;
  task?: GiveawayTask;
}

export type SocialPlatform = "facebook" | "instagram";
export type EngagementKind = "comment" | "tagged_repost";

/** An optional engagement that mints an extra Raffle Ticket. */
export interface GiveawayBonusAction {
  id: string;
  giveaway_id: string;
  title: string;
  social_platform: SocialPlatform;
  target_post_id: string;
  target_post_url: string | null;
  engagement_kind: EngagementKind;
  sort_order: number;
}

export interface GiveawayEntry {
  id: string;
  giveaway_id: string;
  user_id: string;
  status: GiveawayEntryStatus;
  display_name_snapshot: string;
  discord_name_snapshot: string | null;
  discord_user_id_snapshot: string | null;
  email_snapshot: string | null;
  contact_number_snapshot: string | null;
  country_snapshot: string | null;
  rejection_reason: string | null;
  submitted_at: string;
  withdrawn_at: string | null;
  submissions?: GiveawayTaskSubmission[];
}

export interface GiveawayWinner {
  id: string;
  giveaway_id: string;
  /** NULL once the winning member has deleted their account (the winner row is kept for audit). */
  entry_id: string | null;
  prize_id: string;
  prize_position: number;
  masked_name: string;
  status: GiveawayWinnerStatus;
  status_note: string | null;
  selected_at: string;
  /** Server-computed: this winner row belongs to the requesting member. */
  is_mine?: boolean;
  prize?: GiveawayPrize;
  entry?: GiveawayEntry;
}

export interface Giveaway {
  id: string;
  title: string;
  slug: string;
  description: string;
  rules: string;
  eligibility_copy: string;
  claim_instructions: string;
  cover_image_url: string | null;
  cover_image_path: string | null;
  status: GiveawayStatus;
  starts_at: string;
  ends_at: string;
  created_at: string;
  updated_at: string;
}

export interface GiveawayDetail extends Giveaway {
  phase: GiveawayPhase;
  prizes: GiveawayPrize[];
  tasks: GiveawayTask[];
  winners: GiveawayWinner[];
  entry_count: number;
  total_entry_count?: number;
  pending_review_count?: number;
  eligible_count?: number;
  current_entry: GiveawayEntry | null;
  is_locked?: boolean;
  bonus_actions: GiveawayBonusAction[];
  /** Raffle Tickets the signed-in member holds in this giveaway. */
  my_ticket_count: number;
  /** Bonus Actions the member has already been credited for. */
  my_bonus_action_ids: string[];
}

export interface GiveawayFormData {
  title: string;
  slug?: string;
  description: string;
  rules: string;
  eligibility_copy: string;
  claim_instructions: string;
  cover_image_url?: string | null;
  cover_image_path?: string | null;
  status: "draft" | "published";
  starts_at: string;
  ends_at: string;
  prizes: Array<Pick<GiveawayPrize, "title" | "description" | "quantity" | "sort_order"> & { id?: string }>;
  tasks: Array<Pick<GiveawayTask, "title" | "instructions" | "action_url" | "proof_label" | "requires_review" | "sort_order"> & { id?: string }>;
  bonus_actions?: Array<Pick<GiveawayBonusAction, "title" | "social_platform" | "target_post_id" | "target_post_url" | "engagement_kind" | "sort_order"> & { id?: string }>;
}

export function getGiveawayPhase(giveaway: Pick<Giveaway, "status" | "starts_at" | "ends_at">): GiveawayPhase {
  if (giveaway.status === "cancelled") return "cancelled";
  const now = Date.now();
  if (now < new Date(giveaway.starts_at).getTime()) return "upcoming";
  if (now <= new Date(giveaway.ends_at).getTime() && giveaway.status === "published") return "active";
  return "ended";
}

export function generateGiveawaySlug(title: string): string {
  return title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

// A giveaway's public URL is frozen from the moment it is published — only
// drafts follow their title. Post-publish states (published, cancelled,
// drawn, archived) keep the slug forever so shared links never break.
export function resolveGiveawaySlug(
  current: { slug: string; status: GiveawayStatus },
  title: string,
): string {
  return current.status === "draft"
    ? generateGiveawaySlug(title) || current.slug
    : current.slug;
}
