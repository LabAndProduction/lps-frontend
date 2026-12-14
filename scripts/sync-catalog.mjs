// Copies the product catalogue from the API into the site: texts and addresses go to
// content/catalog/*.json, photos to public/images/tovary/*.webp.
//
//   node scripts/sync-catalog.mjs            (API_URL from the environment or .env.local)
//
// .github/workflows/sync-catalog.yml runs it on a schedule. Prices and stock are never copied:
// the site asks the API for them, and prices are shown to signed-in visitors only.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { makeSlug } from "./catalog-slug.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const DATA = path.join(ROOT, "content/catalog");
const PHOTOS = path.join(ROOT, "public/images/tovary");
const MAIN = 900; // the product page and image search
const SMALL = 400; // cards and previews

const envFile = path.join(ROOT, ".env.local");
const fromFile = fs.existsSync(envFile) ? fs.readFileSync(envFile, "utf8").match(/^API_URL=(.+)$/m)?.[1].trim() : "";
const API = process.env.API_URL || fromFile || "https://api.lps.uz/api/v2/";

const read = (file, fallback) => {
    const full = path.join(DATA, file);
    return fs.existsSync(full) ? JSON.parse(fs.readFileSync(full, "utf8")) : fallback;
};
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// The API allows 500 requests a minute; this keeps below 400.
let nextSlot = 0;
async function request(url, headers = {}) {
    for (let attempt = 1; ; attempt++) {
        const now = Date.now();
        nextSlot = Math.max(nextSlot, now) + 160;
        await sleep(nextSlot - 160 - now);
        try {
            const response = await fetch(url, { headers, signal: AbortSignal.timeout(60000) });
            if (response.ok) return response;
            if (response.status === 404) return null;
            throw new Error(`HTTP ${response.status}`);
        } catch (error) {
            if (attempt >= 7) throw new Error(`${url}: ${error.message}`);
            await sleep(4000 * attempt);
        }
    }
}
const api = async (route, lang = "ru") =>
    (await request(`${API}${route}`, { Accept: "application/json", "Accept-Language": lang }))?.json();

async function pool(items, size, work) {
    const results = new Array(items.length);
    let next = 0;
    await Promise.all(
        Array.from({ length: size }, async () => {
            while (next < items.length) {
                const i = next++;
                results[i] = await work(items[i], i);
            }
        }),
    );
    return results;
}

async function listIds() {
    const ids = [];
    for (let page = 1; ; page++) {
        const { data, meta } = await api(`products?quantity=36&order_by=created_at&order_direction=asc&page=${page}`);
        ids.push(...data.map((product) => product.id));
        if (page >= meta.last_page) {
            const unique = [...new Set(ids)];
            if (unique.length < meta.total) throw new Error(`Got ${unique.length} products of ${meta.total}`);
            return unique.sort((a, b) => a - b);
        }
    }
}

// the fields that are copied; whatever is missing here stays live
const TEXT_FIELDS = [
    "name", "slug", "h1_name", "sku", "product_group_id", "brand_id", "brand_name", "description", "body", "body2",
    "specifications", "documents", "video_link", "video_links", "banner_img", "banner_link", "stickers",
    "seo_title", "meta_description", "meta_keywords", "localization",
];
const pick = (product) => Object.fromEntries(TEXT_FIELDS.map((key) => [key, product[key] ?? null]));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// The photo address without the host, shortened: tells whether the photo was replaced in the
// admin. src/lib/catalog/photos.ts counts it the same way.
function photoKey(url) {
    const clean = url.replace(/^https?:\/\/[^/]+/, "");
    let h = 5381;
    for (let i = 0; i < clean.length; i++) h = ((h * 33) ^ clean.charCodeAt(i)) >>> 0;
    return h.toString(36);
}

// White margins are cut and an even one is put back, so products look the same size next to
// each other; the photo becomes a square WebP and is never enlarged.
async function makePhoto(source, name) {
    const flat = await sharp(source).rotate().flatten({ background: "#fff" }).toColourspace("srgb").png().toBuffer();
    let cut = flat;
    const corner = await sharp(flat).extract({ left: 0, top: 0, width: 1, height: 1 }).removeAlpha().raw().toBuffer();
    if (corner.every((v) => v > 240)) {
        cut = await sharp(flat).trim({ background: "#fff", threshold: 12 }).png().toBuffer().catch(() => flat);
    }
    const { width, height } = await sharp(cut).metadata();
    const side = Math.max(width, height);
    const isCut = cut !== flat;
    const full = Math.min(MAIN, Math.round(side * (isCut ? 1.08 : 1)));
    const write = async (size, file, quality) => {
        const inner = isCut ? Math.round(size / 1.08) : size;
        const photo = await sharp(cut).resize(inner, inner, { fit: "inside", withoutEnlargement: true }).png().toBuffer();
        const meta = await sharp(photo).metadata();
        const left = Math.floor((size - meta.width) / 2);
        const top = Math.floor((size - meta.height) / 2);
        await sharp(photo)
            .extend({ left, right: size - meta.width - left, top, bottom: size - meta.height - top, background: "#fff" })
            .webp({ quality, effort: 6, smartSubsample: true })
            .toFile(path.join(PHOTOS, file));
    };
    await write(full, `${name}.webp`, 80);
    await write(Math.min(SMALL, full), `${name}-400.webp`, 78);
}

fs.mkdirSync(DATA, { recursive: true });
fs.mkdirSync(PHOTOS, { recursive: true });

const oldIndex = read("index.json", {});
// every address ever given: a product keeps its address when it is renamed, hidden or returned
const slugs = read("slugs.json", {});

const ids = await listIds();
const before = Object.keys(oldIndex).length;
if (before && ids.length < before * 0.8 && !process.argv.includes("--force")) {
    throw new Error(`The API returned ${ids.length} products instead of ${before} - stopped, nothing was changed`);
}
console.log(`products: ${ids.length}`);

const categories = {};
const brands = {};
const loaded = await pool(ids, 6, async (id) => {
    const ru = (await api(`products/${id}`))?.data;
    const en = (await api(`products/${id}`, "en"))?.data;
    if (!ru || !en) return null;
    for (const [lang, product] of [["ru", ru], ["en", en]]) {
        for (const c of product.categories ?? []) {
            (categories[c.id] ??= {})[lang] = { id: c.id, slug: c.slug, parent_id: c.parent_id, order: c.order, name: c.name, localization: c.localization };
        }
        if (product.brand) {
            const { id: brandId, slug, name, localization } = product.brand;
            (brands[brandId] ??= {})[lang] = { id: brandId, slug, name, localization };
        }
    }
    const texts = pick(ru);
    const english = Object.fromEntries(Object.entries(pick(en)).filter(([key, value]) => !same(value, texts[key])));
    const urls = [...new Set([ru.img, ...(ru.gallery ?? []).map((g) => g.original)])].filter((u) => u && !u.includes("no-image"));
    return { id, texts, english, categoryIds: (ru.categories ?? []).map((c) => c.id), urls };
});
const products = loaded.filter(Boolean);
if (products.length < ids.length) console.log(`skipped (no data): ${ids.length - products.length}`);

const taken = new Set(Object.values(slugs));
for (const { id, texts } of products) {
    if (slugs[id]) continue;
    let slug = makeSlug(texts.name, texts.sku);
    if (!slug || taken.has(slug)) slug = `${slug || "tovar"}-${id}`;
    taken.add(slug);
    slugs[id] = slug;
}

let made = 0;
const failed = [];
const index = {};
await pool(products, 4, async ({ id, urls }) => {
    const photos = [];
    for (const url of urls) {
        const name = photos.length ? `${slugs[id]}-${photos.length + 1}` : slugs[id];
        const key = photoKey(url);
        const old = oldIndex[id]?.photos?.[photos.length];
        if (old === key && fs.existsSync(path.join(PHOTOS, `${name}.webp`))) {
            photos.push(old);
            continue;
        }
        try {
            const response = await request(encodeURI(decodeURI(url)));
            if (!response) throw new Error("404");
            await makePhoto(Buffer.from(await response.arrayBuffer()), name);
            photos.push(key);
            made++;
        } catch (error) {
            failed.push(`${id} ${url}: ${error.message}`);
        }
    }
    index[id] = { slug: slugs[id], photos };
});

// files that no product uses any more
const used = new Set(
    Object.values(index).flatMap(({ slug, photos }) =>
        photos.flatMap((_, i) => {
            const name = i ? `${slug}-${i + 1}` : slug;
            return [`${name}.webp`, `${name}-400.webp`];
        }),
    ),
);
const extra = fs.readdirSync(PHOTOS).filter((file) => file.endsWith(".webp") && !used.has(file));
for (const file of extra) fs.rmSync(path.join(PHOTOS, file));

// one entry per line keeps the diffs readable
const lines = (object) =>
    `{\n${Object.keys(object).sort((a, b) => a - b).map((key) => `${JSON.stringify(key)}:${JSON.stringify(object[key])}`).join(",\n")}\n}\n`;
const store = Object.fromEntries(
    products.map(({ id, texts, english, categoryIds }) => [id, { ...texts, categoryIds, ...(Object.keys(english).length ? { en: english } : {}) }]),
);
fs.writeFileSync(path.join(DATA, "slugs.json"), lines(slugs));
fs.writeFileSync(path.join(DATA, "index.json"), lines(index));
fs.writeFileSync(path.join(DATA, "products.json"), lines(store));
fs.writeFileSync(path.join(DATA, "categories.json"), lines(categories));
fs.writeFileSync(path.join(DATA, "brands.json"), lines(brands));

console.log(`photos made: ${made}, removed: ${extra.length}, failed: ${failed.length}`);
failed.forEach((line) => console.log(`  ${line}`));
