import raw from '../../data/restaurants.json';
import { restaurantSchema, type Restaurant } from './schema';
import { withBase } from './url';

/** Validated at build time: a bad entry fails the build with a clear message. */
const parsed = restaurantSchema.array().parse(raw);

const ids = new Set<string>();
for (const r of parsed) {
  if (ids.has(r.id)) throw new Error(`Duplicate restaurant id: ${r.id}`);
  ids.add(r.id);
}

/** Newest visit first; entries with no date go last. */
export const restaurants: Restaurant[] = [...parsed].sort((a, b) =>
  (b.dateVisited ?? '').localeCompare(a.dateVisited ?? ''),
);

export const favorites = restaurants.filter((r) => r.favorite);

export const countriesTried = new Set(restaurants.map((r) => r.cuisineCountry));

/** URL of a photo written by the admin tool: `<name>.webp` (1600px) and `<name>-thumb.webp` (600px). */
export function photoUrl(restaurantId: string, file: string, thumb = false): string {
  return withBase(`photos/${restaurantId}/${thumb ? file.replace(/\.webp$/, '-thumb.webp') : file}`);
}

/** Turn an ISO alpha-2 code into a flag emoji. */
export function flag(code: string): string {
  return [...code.toUpperCase()]
    .map((c) => String.fromCodePoint(0x1f1e6 + c.charCodeAt(0) - 65))
    .join('');
}

export function formatDate(iso: string | null): string | null {
  if (!iso) return null;
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
