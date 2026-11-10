import { z } from "zod";
import { isAdmin } from "@/lib/types/roles";

/** The exact word a member must type to confirm deleting their account. */
export const ACCOUNT_DELETION_CONFIRMATION = "DELETE";

export const accountDeletionSchema = z.object({
  confirm: z.literal(ACCOUNT_DELETION_CONFIRMATION, {
    message: `Type ${ACCOUNT_DELETION_CONFIRMATION} to confirm account deletion`,
  }),
});

export type AccountDeletionRequest = z.infer<typeof accountDeletionSchema>;

/** True when the text typed into the confirm box unlocks the delete button. */
export function isAccountDeletionConfirmed(value: string): boolean {
  return value.trim() === ACCOUNT_DELETION_CONFIRMATION;
}

export const ADMIN_DELETION_BLOCKED_MESSAGE =
  "Administrator accounts can't be deleted from the app. Ask a super admin to remove your admin role first, then try again.";

/**
 * Why this account may not be self-deleted, or null when it may.
 * Admins and super admins are refused so the organisation can never lock
 * itself out by deleting its last administrator; they must be demoted first.
 */
export function getAccountDeletionBlocker(role: string | null | undefined): string | null {
  return isAdmin(role ?? null) ? ADMIN_DELETION_BLOCKED_MESSAGE : null;
}
