import type { MetadataRoute } from "next";
import { CALCULATORS, CALC_HUB_PATH, calcPath } from "@/lib/calculators";
import { routing } from "@/i18n/routing";
import { ILocalization } from "@/types/api/api.types";
import { absoluteUrl, entityPaths, LocalePaths, productLanguages, samePaths, siteImage } from "@/lib/seo";
import { Locale } from "@/types/api/api.types";

// /sitemap.xml: every public page in Russian and English, each entry naming its twin in
// the other language. Built from the API once an hour.
export const revalidate = 3600;

interface IEntity {
    id: number;
    slug: string;
    localization: ILocalization;
    url?: string;
    img?: string | null;
    gallery?: { original?: string | null }[] | null;
}

// A product's photos at their lps.uz addresses (the API host is closed to search engines).
const productImages = (p: IEntity): string[] => [
    ...new Set([p.img, ...(p.gallery ?? []).map((g) => g.original)].map(siteImage).filter((src): src is string => !!src)),
];

const API = process.env.API;

// Without the API address (a build outside the server, e.g. in CI) or when the API
// stalls, the sitemap keeps the fixed pages instead of holding up the build.
async function api<T>(path: string): Promise<T | null> {
    if (!API) return null;
    try {
        const response = await fetch(`${API}${path}`, {
            headers: { Accept: "application/json", "Accept-Language": routing.defaultLocale },
            next: { revalidate },
            signal: AbortSignal.timeout(15000),
        });
        return response.ok ? ((await response.json()) as T) : null;
    } catch {
        return null;
    }
}

// all pages of a paginated list
async function all(path: string): Promise<IEntity[]> {
    const items: IEntity[] = [];
    for (let page = 1; page <= 200; page++) {
        const sep = path.includes("?") ? "&" : "?";
        const data = await api<{ data: IEntity[]; meta?: { last_page: number } }>(`${path}${sep}page=${page}`);
        if (!data?.data?.length) break;
        items.push(...data.data);
        if (!data.meta || page >= data.meta.last_page) break;
    }
    return items;
}

// `langs`: the indexed versions of the page (products are Russian only for now)
function entry(paths: LocalePaths, priority: number, langs: readonly Locale[] = routing.locales, images: string[] = []): MetadataRoute.Sitemap {
    return langs.map((locale) => ({
        url: absoluteUrl(locale, paths[locale]),
        changeFrequency: "weekly" as const,
        priority,
        ...(images.length ? { images } : {}),
        alternates: {
            languages: {
                ...Object.fromEntries(langs.map((l) => [l, absoluteUrl(l, paths[l])])),
                "x-default": absoluteUrl(routing.defaultLocale, paths.ru),
            },
        },
    }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const [categories, products, brands, news, pages] = await Promise.all([
        api<{ data: IEntity[] }>("categories").then((d) => d?.data ?? []),
        all("products?quantity=36"),
        all("brands/"),
        all("publications?quantity=50"),
        api<{ data: IEntity[] }>("pages").then((d) => d?.data ?? []),
    ]);

    return [
        ...entry(samePaths("/"), 1),
        ...["/about", "/contacts", "/brands", "/news"].flatMap((path) => entry(samePaths(path), 0.5)),
        // lab calculators (src/lib/calculators.ts)
        ...entry(samePaths(CALC_HUB_PATH), 0.6),
        ...CALCULATORS.flatMap((c) => entry(samePaths(calcPath(c.slug)), 0.7)),
        ...categories.flatMap((c) => entry(entityPaths("/categories", c.id, c.localization), 0.9)),
        ...products.flatMap((p) => entry(entityPaths("/product", p.id, p.localization), 0.8, productLanguages, productImages(p))),
        ...brands.flatMap((b) => entry(entityPaths("/brands", b.id, b.localization), 0.6)),
        ...news.flatMap((n) => entry(entityPaths("/news", n.id, n.localization), 0.4)),
        // the info pages (delivery, payment, warranty…); "О компании" is /about, the
        // home page and the brands list have their own addresses above
        ...pages
            .filter((p) => p.url?.includes("/pages/") && p.slug !== "o-kompanii")
            .flatMap((p) => entry(entityPaths("/pages", p.id, p.localization), 0.4)),
    ];
}
