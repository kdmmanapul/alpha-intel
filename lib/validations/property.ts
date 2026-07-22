import { z } from "zod";

function isWebUrl(value: string): boolean {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}
const httpUrl = z
  .string()
  .trim()
  .max(2048)
  .refine(isWebUrl, { message: "URL must use HTTP or HTTPS" });

const optionalHttpUrl = z
  .string()
  .trim()
  .max(2048)
  .optional()
  .refine((value) => !value || isWebUrl(value), {
    message: "URL must use HTTP or HTTPS",
  });

const propertyImageSchema = z.object({
  url: httpUrl,
  is_primary: z.boolean(),
});

export const agentSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  phone: z.string().trim().min(1, "Phone is required").max(30),
  email: z.string().trim().email("Invalid email address").max(254),
  image_url: optionalHttpUrl,
  bio: z.string().trim().max(1000).optional(),
  facebook_url: optionalHttpUrl,
  twitter_url: optionalHttpUrl,
  instagram_url: optionalHttpUrl,
  telegram_url: optionalHttpUrl,
});

export const agentUpdateSchema = agentSchema.partial();

export const propertySchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  description: z.string().trim().min(1, "Description is required").max(5000),
  property_type: z.enum(["condo", "house", "lot", "townhouse", "commercial"]),
  status: z.enum(["draft", "published"]).default("draft"),
  is_featured: z.boolean().default(false),
  price: z.number().finite().min(0).max(1_000_000_000_000),
  price_type: z.enum(["for_sale", "for_rent"]),
  address: z.string().trim().min(1, "Address is required").max(500),
  city: z.string().trim().min(1, "City is required").max(100),
  bedrooms: z.number().int().min(0).max(100).default(0),
  bathrooms: z.number().int().min(0).max(100).default(0),
  floor_area: z.number().finite().min(0).max(100_000_000).default(0),
  lot_area: z.number().finite().min(0).max(100_000_000).default(0),
  amenities: z.array(z.string().trim().min(1).max(100)).max(100).default([]),
  images: z.array(propertyImageSchema).max(50).default([]),
  virtual_tour_url: optionalHttpUrl,
  agent_id: z.union([z.string().uuid("Invalid agent ID"), z.literal("")]).optional(),
});

export const propertyUpdateSchema = propertySchema.partial();

export type PropertyFormData = z.infer<typeof propertySchema>;
export type AgentFormData = z.infer<typeof agentSchema>;
