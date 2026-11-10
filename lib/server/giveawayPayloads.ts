interface PrizeInput {
  id?: string;
  title: string;
  description: string;
  quantity: number;
  sort_order: number;
}

interface TaskInput {
  id?: string;
  title: string;
  instructions: string;
  action_url?: string | null;
  proof_label?: string | null;
  requires_review: boolean;
  sort_order: number;
}

export function buildGiveawayPrizeRows(prizes: PrizeInput[], giveawayId: string) {
  return prizes.map(({ id, title, description, quantity, sort_order }) => ({
    id,
    payload: {
      giveaway_id: giveawayId,
      title,
      description,
      quantity,
      sort_order,
    },
  }));
}

export function buildGiveawayTaskRows(tasks: TaskInput[], giveawayId: string) {
  return tasks.map(({
    id,
    title,
    instructions,
    action_url,
    proof_label,
    requires_review,
    sort_order,
  }) => ({
    id,
    payload: {
      giveaway_id: giveawayId,
      title,
      instructions,
      action_url: action_url || null,
      proof_label: proof_label || null,
      requires_review,
      sort_order,
    },
  }));
}

interface BonusActionInput {
  id?: string;
  title: string;
  social_platform: "facebook" | "instagram";
  target_post_id: string;
  target_post_url?: string | null;
  engagement_kind: "comment" | "tagged_repost";
  sort_order: number;
}

export function buildGiveawayBonusActionRows(
  actions: BonusActionInput[],
  giveawayId: string,
) {
  return actions.map(({
    id,
    title,
    social_platform,
    target_post_id,
    target_post_url,
    engagement_kind,
    sort_order,
  }) => ({
    id,
    payload: {
      giveaway_id: giveawayId,
      title,
      social_platform,
      target_post_id,
      target_post_url: target_post_url || null,
      engagement_kind,
      sort_order,
    },
  }));
}
