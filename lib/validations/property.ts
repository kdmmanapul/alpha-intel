import { z } from 'zod';

const propertyImageSchema = z.object({
  id: z.string(),
  url: z.string().url(),
  alt: z.string(),
  order: z.number().int().min(0),
});

export const agentSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name must be less than 100 characters'),
  phone: z.string().min(1, 'Phone is required').max(20, 'Phone must be less than 20 characters'),
  email: z.string().email('Invalid email address'),
  image_url: z.string().url().optional().or(z.literal('')),
  bio: z.string().max(1000, 'Bio must be less than 1000 characters').optional(),
});

export const propertySchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be less than 200 characters'),
  description: z.string().min(1, 'Description is required').max(5000, 'Description must be less than 5000 characters'),
  property_type: z.enum(['apartment', 'house', 'condo', 'land', 'commercial']),
  status: z.enum(['draft', 'published']).default('draft'),
  is_featured: z.boolean().default(false),

  // Pricing
  price: z.number().min(0, 'Price must be a positive number'),
  price_type: z.enum(['sale', 'rent']),

  // Location
  address: z.string().min(1, 'Address is required').max(500, 'Address must be less than 500 characters'),
  city: z.string().min(1, 'City is required').max(100, 'City must be less than 100 characters'),
  area: z.string().min(1, 'Area is required').max(100, 'Area must be less than 100 characters'),

  // Features
  bedrooms: z.number().int().min(0).max(20).default(0),
  bathrooms: z.number().int().min(0).max(20).default(0),
  area_sqm: z.number().min(0, 'Area must be a positive number'),
  parking_spaces: z.number().int().min(0).max(10).default(0),
  year_built: z.number().int().min(1800).max(new Date().getFullYear() + 5).optional(),
  amenities: z.array(z.string()).default([]),

  // Media
  images: z.array(propertyImageSchema).default([]),
  primary_image_index: z.number().int().min(0).default(0),
  virtual_tour_url: z.string().url().optional().or(z.literal('')),

  // Agent
  agent_id: z.string().uuid('Invalid agent ID'),
});

export type PropertyFormData = z.infer<typeof propertySchema>;
export type AgentFormData = z.infer<typeof agentSchema>;
