// Local-only admin tool. Never deployed: it is not part of the Astro build.
// Run with `npm run admin`, then open http://localhost:4322
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { restaurantSchema } from '../src/lib/schema.ts';
import { BASE_CODES, EXTRA_CODES } from '../src/lib/country-codes.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = process.env.ADMIN_DATA ?? path.join(ROOT, 'data/restaurants.json');
const PHOTOS = process.env.ADMIN_PHOTOS ?? path.join(ROOT, 'public/photos');
const PAGE = path.join(ROOT, 'admin/index.html');
const PORT = Number(process.env.ADMIN_PORT ?? 4322);
const HOST = '127.0.0.1';
const ALLOWED_HOSTS = new Set([`localhost:${PORT}`, `127.0.0.1:${PORT}`]);

const SLUG = /^[a-z0-9-]+$/;
const PHOTO_FILE = /^[a-z0-9-]+\.webp$/;
const MAX_UPLOAD = 40 * 1024 * 1024;

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const send = (res, status, body, type = 'application/json') => {
  res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' });
  res.end(type === 'application/json' ? JSON.stringify(body) : body);
};

async function readBody(req, limit = 1024 * 1024) {
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > limit) throw new HttpError(413, 'Request body too large');
    chunks.push(c);
  }
  return Buffer.concat(chunks);
}

const readJson = async (req) => {
  try {
    return JSON.parse((await readBody(req)).toString('utf8') || '{}');
  } catch {
    throw new HttpError(400, 'Invalid JSON');
  }
};

async function loadAll() {
  let raw;
  try {
    raw = JSON.parse(await fs.readFile(DATA, 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT') return [];
    throw new HttpError(500, `Could not read ${DATA}: ${e.message}`);
  }
  const parsed = restaurantSchema.array().safeParse(raw);
  if (!parsed.success) {
    throw new HttpError(500, `Existing data file is invalid, fix it by hand first: ${parsed.error.message}`);
  }
  return parsed.data;
}

async function saveAll(list) {
  const tmp = `${DATA}.tmp`;
  await fs.mkdir(path.dirname(DATA), { recursive: true });
  await fs.writeFile(tmp, JSON.stringify(list, null, 2) + '\n');
  await fs.rename(tmp, DATA);
}

function checkId(id) {
  if (typeof id !== 'string' || !SLUG.test(id)) throw new HttpError(400, 'Invalid id');
  return id;
}

async function geocode(query) {
  if (typeof query !== 'string' || query.trim().length < 3) throw new HttpError(400, 'Enter an address first');
  const url = new URL('https://nominatim.openstreetmap.org/search');
  url.search = new URLSearchParams({ q: query.trim(), format: 'jsonv2', addressdetails: '1', limit: '5' });
  const r = await fetch(url, { headers: { 'user-agent': 'food-around-the-world-admin', 'accept-language': 'en' } });
  if (!r.ok) throw new HttpError(502, `Geocoder returned ${r.status}`);
  const hits = await r.json();
  return hits.map((h) => ({
    label: h.display_name,
    lat: Number(Number(h.lat).toFixed(6)),
    lng: Number(Number(h.lon).toFixed(6)),
    country: h.address?.country ?? '',
    countryCode: (h.address?.country_code ?? '').toUpperCase(),
  }));
}

async function savePhoto(req, url) {
  const id = checkId(url.searchParams.get('id'));
  const base = (url.searchParams.get('name') ?? 'photo')
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'photo';
  const stem = `${base}-${Date.now().toString(36)}`;
  const buf = await readBody(req, MAX_UPLOAD);
  const dir = path.join(PHOTOS, id);
  await fs.mkdir(dir, { recursive: true });
  try {
    const img = sharp(buf).rotate(); // honour EXIF orientation, strips metadata (incl. GPS)
    await img.clone().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.join(dir, `${stem}.webp`));
    await img.clone().resize({ width: 600, withoutEnlargement: true }).webp({ quality: 75 }).toFile(path.join(dir, `${stem}-thumb.webp`));
  } catch {
    throw new HttpError(400, 'That file could not be read as an image');
  }
  return { file: `${stem}.webp` };
}

async function deletePhoto(body) {
  const id = checkId(body.id);
  if (typeof body.file !== 'string' || !PHOTO_FILE.test(body.file)) throw new HttpError(400, 'Invalid file');
  const dir = path.join(PHOTOS, id);
  await fs.rm(path.join(dir, body.file), { force: true });
  await fs.rm(path.join(dir, body.file.replace(/\.webp$/, '-thumb.webp')), { force: true });
  return { ok: true };
}

async function upsert(body) {
  const { isNew, restaurant } = body;
  const parsed = restaurantSchema.safeParse(restaurant);
  if (!parsed.success) {
    const msg = parsed.error.issues.map((i) => `${i.path.join('.') || 'entry'}: ${i.message}`).join('; ');
    throw new HttpError(400, msg);
  }
  const list = await loadAll();
  const i = list.findIndex((r) => r.id === parsed.data.id);
  if (isNew && i !== -1) throw new HttpError(409, `An entry with id "${parsed.data.id}" already exists`);
  if (!isNew && i === -1) throw new HttpError(404, 'Entry not found');
  if (i === -1) list.push(parsed.data);
  else list[i] = parsed.data;
  await saveAll(list);
  return parsed.data;
}

async function remove(id) {
  checkId(id);
  const list = await loadAll();
  const next = list.filter((r) => r.id !== id);
  if (next.length === list.length) throw new HttpError(404, 'Entry not found');
  await saveAll(next);
  await fs.rm(path.join(PHOTOS, id), { recursive: true, force: true });
  return { ok: true };
}

async function servePhoto(res, pathname) {
  const m = pathname.match(/^\/photos\/([a-z0-9-]+)\/([a-z0-9-]+\.webp)$/);
  if (!m) throw new HttpError(404, 'Not found');
  try {
    send(res, 200, await fs.readFile(path.join(PHOTOS, m[1], m[2])), 'image/webp');
  } catch {
    throw new HttpError(404, 'Not found');
  }
}

const server = http.createServer(async (req, res) => {
  try {
    // Guard against DNS rebinding and cross-site requests: this server can write to your files.
    if (!ALLOWED_HOSTS.has(req.headers.host ?? '')) throw new HttpError(403, 'Forbidden host');
    if (req.method !== 'GET' && req.headers.origin !== `http://${req.headers.host}`) {
      throw new HttpError(403, 'Forbidden origin');
    }

    const url = new URL(req.url, `http://${req.headers.host}`);
    const { pathname } = url;
    const key = `${req.method} ${pathname}`;

    if (key === 'GET /') return send(res, 200, await fs.readFile(PAGE), 'text/html; charset=utf-8');
    if (req.method === 'GET' && pathname.startsWith('/photos/')) return await servePhoto(res, pathname);
    if (key === 'GET /api/countries') return send(res, 200, [...BASE_CODES, ...EXTRA_CODES]);
    if (key === 'GET /api/restaurants') return send(res, 200, await loadAll());
    if (key === 'POST /api/geocode') return send(res, 200, await geocode((await readJson(req)).query));
    if (key === 'POST /api/restaurants') return send(res, 200, await upsert(await readJson(req)));
    if (key === 'POST /api/photo') return send(res, 200, await savePhoto(req, url));
    if (key === 'POST /api/photo/delete') return send(res, 200, await deletePhoto(await readJson(req)));
    if (req.method === 'DELETE' && pathname.startsWith('/api/restaurants/')) {
      return send(res, 200, await remove(pathname.slice('/api/restaurants/'.length)));
    }
    throw new HttpError(404, 'Not found');
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 500;
    if (status === 500) console.error(e);
    send(res, status, { error: e.message });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Admin running at http://localhost:${PORT}  (local only, Ctrl+C to stop)`);
  console.log(`Data:   ${DATA}\nPhotos: ${PHOTOS}`);
});
