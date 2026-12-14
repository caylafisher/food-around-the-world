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
| `npm run og` | Regenerate the social share image `public/og.png` |

## Adding a restaurant

1. `npm run admin` and open http://localhost:4322.
2. Fill in the form. "Look up coordinates" geocodes the address via OpenStreetMap Nominatim (it sends the address you typed to that service).
3. Upload photos. They are resized to 1600px and 600px WebP, with metadata (including location) stripped.
4. Save, review `git diff`, then commit and push to publish.

The admin binds to `127.0.0.1` only and rejects requests with an unexpected Host or Origin header.

## Data model

See `src/lib/schema.ts`. `cuisineCountry` (ISO alpha-2) drives the passport; `locationCountry` is where the restaurant physically is.

## Deploying (GitHub Pages)

`.github/workflows/deploy.yml` builds and publishes the site on every push to `main`.

1. Create a GitHub repository and push this project to it (`main` branch).
2. In the repo, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push (or run the workflow manually from the **Actions** tab). The site appears at the URL the workflow prints.

The workflow passes the site URL and base path to the build as `SITE` and `BASE`, so links work whether the site lives at
`username.github.io/food-around-the-world/` or on a custom domain. To build the same way locally:

```sh
SITE=https://username.github.io BASE=/food-around-the-world npm run build
```

Only `dist/` is published. `admin/`, `data/` and `scripts/` never leave your machine, though the repo itself (including `data/restaurants.json`) is visible if the GitHub repo is public.
