import { z } from 'zod';

export const dishSchema = z.object({
  name: z.string().min(1),
  favorite: z.boolean().default(false),
});

export const photoSchema = z.object({
  /** Filename inside public/photos/<restaurant-id>/ */
  file: z.string().min(1),
  caption: z.string().optional(),
});

/** Only web links: rejects javascript:, data:, mailto: and friends. */
export const webUrlSchema = z
  .string()
  .url()
  .refine((u) => /^https?:\/\//i.test(u), 'must start with http:// or https://');

export const restaurantSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, 'id must be a lowercase slug'),
  name: z.string().min(1),
  address: z.string().min(1),
  /** Where the restaurant physically is (filled by the admin geocoder). */
  lat: z.number().min(-90).max(90).nullable().default(null),
  lng: z.number().min(-180).max(180).nullable().default(null),
  /** Country the restaurant is located in (display name). */
  locationCountry: z.string().min(1),
  /** Country whose cuisine this represents, as ISO 3166-1 alpha-2 (e.g. "TH"). */
  cuisineCountry: z.string().length(2).toUpperCase(),
  cuisine: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  /** ISO date, YYYY-MM-DD. Optional: null when the date isn't known. */
  dateVisited: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .default(null),
  notes: z.string().default(''),
  hideNotes: z.boolean().default(false),
  dishes: z.array(dishSchema).default([]),
  photos: z.array(photoSchema).default([]),
  /** The restaurant's own website. */
  website: webUrlSchema.optional(),
  /** Social media pages (Instagram, Facebook, ...). */
  socials: z.array(webUrlSchema).default([]),
  favorite: z.boolean().default(false),
});

export type Restaurant = z.infer<typeof restaurantSchema>;
