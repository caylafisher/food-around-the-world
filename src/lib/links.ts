/** Friendly names for common social sites, matched against the link's hostname. */
const SOCIAL_NAMES: [RegExp, string][] = [
  [/(^|\.)instagram\.com$/, 'Instagram'],
  [/(^|\.)facebook\.com$|(^|\.)fb\.com$/, 'Facebook'],
  [/(^|\.)tiktok\.com$/, 'TikTok'],
  [/(^|\.)(x|twitter)\.com$/, 'X'],
  [/(^|\.)youtube\.com$|(^|\.)youtu\.be$/, 'YouTube'],
  [/(^|\.)threads\.(net|com)$/, 'Threads'],
  [/(^|\.)bsky\.app$/, 'Bluesky'],
  [/(^|\.)pinterest\.[a-z.]+$/, 'Pinterest'],
  [/(^|\.)yelp\.[a-z.]+$/, 'Yelp'],
  [/(^|\.)tripadvisor\.[a-z.]+$/, 'Tripadvisor'],
];

/** "Instagram", "Facebook", ... or the bare hostname (without "www.") for anything else. */
export function linkLabel(url: string): string {
  let host: string;
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return url;
  }
  const known = SOCIAL_NAMES.find(([re]) => re.test(host));
  return known ? known[1] : host.replace(/^www\./, '');
}

/** Simple line icons (24x24, drawn with currentColor). Constants only: safe to inject as markup. */
const ICONS: Record<string, string> = {
  globe:
    '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  link:
    '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  Instagram:
    '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none"/>',
  Facebook:
    '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M15.5 8.5h-1.6c-1 0-1.4.6-1.4 1.5v10M10 12.5h5" />',
  TikTok:
    '<path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 4c.3 2.3 1.8 3.8 4.5 4"/>',
  X: '<path d="M5 5l14 14M19 5L5 19"/>',
  YouTube:
    '<rect x="3" y="6" width="18" height="12" rx="4"/><path d="M10.5 9.5v5l4.5-2.5Z" fill="currentColor"/>',
};

/** Inner SVG markup for a link's icon: a globe for websites, a brand-style glyph for known socials, else a chain link. */
export function linkIcon(url: string, kind: 'website' | 'social' = 'social'): string {
  if (kind === 'website') return ICONS.globe;
  return ICONS[linkLabel(url)] ?? ICONS.link;
}
