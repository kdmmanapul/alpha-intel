import { z } from "zod";

export const socialPlatformSchema = z.enum(["facebook", "instagram"], {
  message: "Choose Facebook or Instagram",
});

export const startLinkSchema = z.object({
  platform: socialPlatformSchema,
});

export type StartLinkInput = z.infer<typeof startLinkSchema>;
