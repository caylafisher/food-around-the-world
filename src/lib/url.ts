/**
 * Prefix a site-relative path with the configured base, so links keep working
 * when the site is served from a sub-path (e.g. GitHub Pages project sites).
 */
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export const withBase = (path = ''): string => `${base}/${path.replace(/^\//, '')}`;
