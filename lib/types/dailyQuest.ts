// "engagement" quests reset once per Target Post rather than per day or once ever.
export type QuestType = "daily" | "one_time" | "engagement";
export type QuestEligibility = "signed_in" | "verified_discord";
// "social_verified" is confirmed by Facebook/Instagram webhooks; see docs/adr/0003.
export type QuestProofMode =
  | "instant"
  | "manual_review"
  | "auto_check"
  | "social_verified";

export type SocialPlatform = "facebook" | "instagram";
export type EngagementKind = "comment" | "tagged_repost";
export type QuestProofType = "text" | "url";

export interface AutoCheckConfig {
  hosts?: string[];
  contains?: string;
  answers?: string[];
}
export type QuestStatus = "draft" | "published" | "archived";
export type QuestSubmissionStatus = "pending_review" | "accepted" | "rejected";
export type RewardStatus = "draft" | "published" | "archived";
export type RedemptionStatus =
  | "pending"
  | "approved"
  | "fulfilled"
  | "rejected"
  | "cancelled";

export interface DailyQuest {
  id: string;
  title: string;
  description: string;
  instructions: string;
  action_url: string | null;
  points: number;
  quest_type: QuestType;
  eligibility: QuestEligibility;
  proof_mode: QuestProofMode;
  proof_type: QuestProofType | null;
  proof_label: string | null;
  auto_check_config?: AutoCheckConfig | null;
  category: string;
  icon: string;
  max_completions: number | null;
  social_platform?: SocialPlatform | null;
  target_post_id?: string | null;
  target_post_url?: string | null;
  engagement_kind?: EngagementKind | null;
  /** False when a social_verified quest needs the member to link an account first. */
  social_link_ready?: boolean;
  status: QuestStatus;
  starts_at: string | null;
  ends_at: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
  submission?: QuestSubmission | null;
  submission_count?: number;
  /** Accepted completions so far (only populated for capped quests). */
  completion_count?: number;
  /** Remaining spots for a capped quest, or null when uncapped. */
  remaining?: number | null;
  locked?: boolean;
}

export interface QuestSubmission {
  id: string;
  quest_id: string;
  user_id: string;
  occurrence_date: string;
  occurrence_key: string;
  proof_text: string | null;
  status: QuestSubmissionStatus;
  rejection_reason: string | null;
  points_awarded: number;
  submitted_at: string;
  reviewed_at: string | null;
  quest?: DailyQuest;
  member?: QuestMemberIdentity | null;
}

export interface QuestMemberIdentity {
  display_name: string;
  discord_name: string | null;
  email: string | null;
  avatar_url: string | null;
}

export interface PointAccount {
  user_id: string;
  balance: number;
  lifetime_earned: number;
  updated_at: string;
}

export interface PointTransaction {
  id: string;
  user_id: string | null;
  user_reference_hash?: string | null;
  amount: number;
  balance_after: number;
  transaction_type:
    | "quest_award"
    | "streak_bonus"
    | "redemption_reserve"
    | "redemption_refund"
    | "admin_adjustment";
  reason: string;
  created_at: string;
}

export interface MemberStreak {
  user_id: string;
  current_streak: number;
  longest_streak: number;
  last_active_date: string | null;
  current_run_started_at: string | null;
}

export interface StreakMilestone {
  id: string;
  days: number;
  bonus_points: number;
  is_active: boolean;
}

export interface QuestReward {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  point_cost: number;
  stock_quantity: number | null;
  fulfillment_instructions: string;
  status: RewardStatus;
  sort_order: number;
  created_at: string;
}

export interface RewardRedemption {
  id: string;
  reward_id: string;
  user_id: string;
  point_cost: number;
  status: RedemptionStatus;
  member_note: string | null;
  admin_note: string | null;
  requested_at: string;
  processed_at: string | null;
  refunded_at: string | null;
  reward?: QuestReward;
  member?: QuestMemberIdentity | null;
}

export type LeaderboardPeriod = "weekly" | "monthly" | "all";

export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  display_name: string;
  avatar_url: string | null;
  score: number;
  is_current_user: boolean;
}

export interface QuestDashboard {
  occurrence_date: string;
  quests: DailyQuest[];
  bonus_quests: DailyQuest[];
  engagement_quests: DailyQuest[];
  /** Raffle Tickets held in giveaways that are still open. */
  ticket_count: number;
  account: PointAccount | null;
  streak: MemberStreak | null;
  milestones: StreakMilestone[];
  completed_today: number;
  total_today: number;
}

export interface QuestFormData {
  title: string;
  description: string;
  instructions: string;
  action_url?: string | null;
  points: number;
  quest_type: QuestType;
  eligibility: QuestEligibility;
  proof_mode: QuestProofMode;
  proof_type?: QuestProofType | null;
  proof_label?: string | null;
  auto_check_config?: AutoCheckConfig | null;
  category?: string;
  icon?: string;
  max_completions?: number | null;
  status: QuestStatus;
  starts_at?: string | null;
  ends_at?: string | null;
  sort_order: number;
  social_platform?: SocialPlatform | null;
  target_post_id?: string | null;
  target_post_url?: string | null;
  engagement_kind?: EngagementKind | null;
}
