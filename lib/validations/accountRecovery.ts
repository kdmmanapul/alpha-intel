import { z } from "zod";

export const accountRecoverySchema = z.object({
  user_id: z.string().uuid("Select a valid member account"),
  replacement_email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid replacement email"),
  ownership_method: z.enum([
    "discord_identity",
    "existing_profile_data",
    "administrator_known_member",
    "other",
  ]),
  reason: z
    .string()
    .trim()
    .min(20, "Explain the recovery reason in at least 20 characters")
    .max(1000, "Recovery reason must be 1000 characters or fewer"),
});

export type AccountRecoveryInput = z.infer<typeof accountRecoverySchema>;
