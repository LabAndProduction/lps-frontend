import { Locale } from "@/types/api/api.types";
import { ISingleProduct } from "@/types/api/products.types";
import { CatalogIndex, photoUrl, smallPhoto } from "./photos";
import indexFile from "../../../content/catalog/index.json";
import productsFile from "../../../content/catalog/products.json";
import categoriesFile from "../../../content/catalog/categories.json";
import brandsFile from "../../../content/catalog/brands.json";

/* The site's own copy of the catalogue (content/catalog, written by scripts/sync-catalog.mjs):
   names, texts, documents, addresses and photos. Server only. Prices and stock are not in it -
   the product page asks the API for them. */

type Product = ISingleProduct["data"];
type Stored = Partial<Product> & { id: number; categoryIds: number[]; en?: Partial<Product> };
type Translated = Record<string, Partial<Record<Locale, object>>>;

// built into the server bundle, so a build and its catalogue always go live together
const index = indexFile as unknown as CatalogIndex;
const products = productsFile as unknown as Record<string, Stored>;
const categories = categoriesFile as unknown as Translated;
const brands = brandsFile as unknown as Translated;
const idBySlug = new Map(Object.entries(index).map(([id, { slug }]) => [slug, id]));

export const NO_IMAGE = `https://${process.env.PATTERN || "api.lps.uz"}/images/no-image.jpg`;

// what the API adds to the copy; the values here stand until (or unless) it answers
export const LIVE_FIELDS = {
    current_price: 0,
    current_price_formatted: "",
    old_price: 0,
    old_price_formatted: "",
    installment_prices: [],
    discount: "0.00",
    discount_formatted: "",
    min_price_per_month: 0,
    min_price_per_month_formatted: "",
    min_price_per_month_duration: 0,
    old_min_price_per_month: 0,
    old_min_price_per_month_formatted: "",
    in_stock: 0,
    stock_info: null as string | null,
    stock_info_code: "",
} satisfies Partial<Product>;

export function catalogProduct(slug: string, locale: Locale): Product | undefined {
    const id = idBySlug.get(slug);
    if (!id || !products[id]) return undefined;

    const { en, categoryIds, ...texts } = products[id];
    const entry = index[id];
    const photos = entry.photos.map((_, i) => photoUrl(entry, i));
    const translated = (item?: Partial<Record<Locale, object>>) => item?.[locale] ?? item?.ru ?? null;

    return {
        ...LIVE_FIELDS,
        ...texts,
        ...(locale === "en" ? en : {}),
        id: Number(id),
        path: `/${slug}`,
        img: photos[0] ?? NO_IMAGE,
        medium_img: photos[0] ?? NO_IMAGE,
        small_img: photos[0] ? smallPhoto(photos[0]) : NO_IMAGE,
        micro_img: photos[0] ? smallPhoto(photos[0]) : NO_IMAGE,
        gallery: photos.map((src) => ({ original: src, medium: src, small: smallPhoto(src), micro: smallPhoto(src) })),
        categories: categoryIds.map((categoryId) => translated(categories[categoryId])).filter(Boolean),
        brand: texts.brand_id ? translated(brands[texts.brand_id]) : null,
    } as unknown as Product;
}

// every product's address and photos, for the sitemap
export const catalogPages = () =>
    Object.values(index).map((entry) => ({
        path: `/${entry.slug}`,
        photos: entry.photos.map((_, i) => photoUrl(entry, i)),
    }));

// links written with the old addresses (blog articles): "/ru/product/12540-bce224i..." -> "/vesy..."
export const withNewProductLinks = (html: string) =>
    html.replace(/href="(?:https:\/\/lps\.uz)?(?:\/(ru|en))?\/product\/(\d+)(?:-[^"?#]*)?/g, (link, lang, id) => {
        const entry = index[id];
        return entry ? `href="${lang === "en" ? "/en" : ""}/${entry.slug}/` : link;
    });
