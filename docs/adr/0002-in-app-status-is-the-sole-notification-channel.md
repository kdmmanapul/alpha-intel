# In-app status is the sole notification channel

Both reward Redemptions (quests) and giveaway Winners surface their state only inside the app — a status on the Rewards tab, a banner with Claim Instructions on the giveaway page. We decided twice, deliberately (2026-08-10, quests finalization; reaffirmed for giveaways), not to build notification infrastructure: no email, no Discord DMs, no push. Admins fulfill manually and members check in-app. The community lives in Discord and announcements happen there socially, so automated per-member delivery infrastructure — bot send paths, failure handling, unsubscribe semantics — buys little for its maintenance cost at this scale.

## Consequences

- The `notified` winner status is an admin bookkeeping value, not an automated action.
- Any future notification feature should revisit this ADR rather than bolt a channel onto one feature; the decision is platform-wide on purpose.
