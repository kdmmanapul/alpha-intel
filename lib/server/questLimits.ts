// Limited-supply quest helpers.
//
// A quest with max_completions set can only be completed by that many members
// (counted across all accepted submissions). null = unlimited.

/** Remaining spots, or null when the quest is uncapped. */
export function remainingCompletions(
  maxCompletions: number | null | undefined,
  acceptedCount: number,
): number | null {
  if (maxCompletions === null || maxCompletions === undefined) return null;
  return Math.max(0, maxCompletions - acceptedCount);
}

/** True when a capped quest has no spots left. */
export function isQuestFull(
  maxCompletions: number | null | undefined,
  acceptedCount: number,
): boolean {
  const remaining = remainingCompletions(maxCompletions, acceptedCount);
  return remaining !== null && remaining <= 0;
}
