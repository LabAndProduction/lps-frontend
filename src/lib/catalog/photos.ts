// The site's own product photos: square WebP files named after the product, made by
// scripts/sync-catalog.mjs. "<name>.webp" (up to 900 px) is for the product page and image
// search, "<name>-400.webp" for cards and previews.
export const PHOTO_DIR = "/images/tovary/";

// content/catalog/index.json: a product's address and, for every photo, the key of its original
// in the API - another key means the photo was replaced there after the last sync.
export interface ICatalogIndexEntry {
    slug: string;
    photos: string[];
}
export type CatalogIndex = Record<string, ICatalogIndexEntry>;

export const photoUrl = (entry: ICatalogIndexEntry, i: number) => `${PHOTO_DIR}${entry.slug}${i ? `-${i + 1}` : ""}.webp`;
export const smallPhoto = (src: string) => src.replace(/(-400)?\.webp$/, "-400.webp");
export const isOwnPhoto = (src: unknown): src is string => typeof src === "string" && src.startsWith(PHOTO_DIR);

// the same count as photoKey in scripts/sync-catalog.mjs
export function photoKey(url: string): string {
    const clean = url.replace(/^https?:\/\/[^/]+/, "");
    let h = 5381;
    for (let i = 0; i < clean.length; i++) h = ((h * 33) ^ clean.charCodeAt(i)) >>> 0;
    return h.toString(36);
}
