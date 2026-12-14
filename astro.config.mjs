// @ts-check
import { defineConfig } from 'astro/config';

// SITE and BASE come from the environment so the same code builds locally (no values needed)
// and on GitHub Pages (the deploy workflow supplies them). With no SITE, canonical and
// share-image tags are simply omitted.
//   SITE=https://username.github.io  BASE=/food-around-the-world  npm run build
export default defineConfig({
  site: process.env.SITE || undefined,
  base: process.env.BASE || '/',
});
