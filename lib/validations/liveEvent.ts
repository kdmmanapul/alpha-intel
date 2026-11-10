import { z } from "zod";

function isWebUrl(value: string): boolean {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

// Optional URL: empty string is allowed, otherwise must be a valid http(s) URL.
const optionalUrl = z
  .string()
  .default("")
  .refine((value) => value === "" || isWebUrl(value), {
    message: "Only HTTP and HTTPS URLs are allowed",
  });

export const liveEventSchema = z
  .object({
    title: z.string().trim().min(3, "Title is required").max(160),
    description: z.string().trim().max(2000).default(""),
    location: z.string().trim().max(200).default(""),
    eventUrl: optionalUrl,
    startsAt: z.string().min(1, "Start time is required"),
    endsAt: z.string().nullish(),
  })
  .refine(
    (event) => {
      if (!event.endsAt) return true;
      return new Date(event.endsAt).getTime() >= new Date(event.startsAt).getTime();
    },
    { message: "End time must be after the start time", path: ["endsAt"] }
  );

export type LiveEventInput = z.infer<typeof liveEventSchema>;

export interface LiveEvent {
  id: string;
  title: string;
  description: string;
  location: string;
  eventUrl: string;
  startsAt: string;
  endsAt: string | null;
  createdAt: string;
  updatedAt: string;
}
