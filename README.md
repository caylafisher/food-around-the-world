# Food Around the World

A travel-journal-style site for the restaurants I've tried: gallery with filters, map, and a passport of countries eaten.
Built with [Astro](https://astro.build). Data lives in `data/restaurants.json`; photos in `public/photos/<id>/`.

## Commands

| Command | What it does |
| :-- | :-- |
| `npm install` | Install dependencies (Node 22+) |
| `npm run dev` | Site dev server at `localhost:4321` |
| `npm run build` | Build the static site into `dist/` (fails on invalid data) |
| `npm run admin` | Local admin tool at `localhost:4322` (never deployed) |

## Adding a restaurant

1. `npm run admin` and open http://localhost:4322.
2. Fill in the form. "Look up coordinates" geocodes the address via OpenStreetMap Nominatim (it sends the address you typed to that service).
3. Upload photos. They are resized to 1600px and 600px WebP, with metadata (including location) stripped.
4. Save, review `git diff`, then commit and push to publish.

The admin binds to `127.0.0.1` only and rejects requests with an unexpected Host or Origin header.

## Data model

See `src/lib/schema.ts`. `cuisineCountry` (ISO alpha-2) drives the passport; `locationCountry` is where the restaurant physically is.
