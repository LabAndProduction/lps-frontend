import type { Metadata } from "next";
import { routing } from "@/i18n/routing";
import { ILocalization, Locale } from "@/types/api/api.types";

// The site's public address: canonical, hreflang and the sitemap use it, so they do not
// depend on the host a request came through.
export const SITE_URL = (process.env.SITE_URL || "https://lps.uz").replace(/\/$/, "");

// A path in a language: Russian (the default) has no prefix, English lives under /en,
// and every address ends with "/" (trailingSlash in next.config).
export function localePath(locale: string, path: string = "/"): string {
    const clean = path === "/" || path === "" ? "/" : `/${path.replace(/^\/|\/$/g, "")}/`;
    if (locale === routing.defaultLocale) return clean;
    return clean === "/" ? `/${locale}/` : `/${locale}${clean}`;
}

export const absoluteUrl = (locale: string, path: string = "/") => `${SITE_URL}${localePath(locale, path)}`;

// Photos live on the API host (api.lps.uz/storage/...), whose robots.txt closes it to search
// engines. next.config rewrites /storage/* on the site to the API, so search engines get the
// same file at a lps.uz address: og:image, Product schema and the sitemap use that address.
// The API's "no-image" placeholder is not a photo of anything - undefined for it.
export function siteImage(src?: string | null): string | undefined {
    if (!src || src.includes("no-image")) return undefined;
    // the site's own copy (public/images/tovary)
    if (src.startsWith("/")) return `${SITE_URL}${src}`;
    const m = src.match(/^https?:\/\/[^/]+(\/storage\/.+)$/);
    return m ? `${SITE_URL}${m[1]}` : src;
}

// The adapter adds the blog to the sitemap itself, with addresses that end without "/",
// and each of them answered with a 308. Page addresses (no dot in the last part) get the
// slash, as everywhere else on the site.
export const withTrailingSlash = (xml: string) =>
    xml.replace(/<loc>([^<]*?[^/<])<\/loc>/g, (tag, loc: string) =>
        loc.split("/").pop()!.includes(".") ? tag : `<loc>${loc}/</loc>`);

export type LocalePaths = Record<Locale, string>;

// The same path in both languages (pages without a translated slug).
export const samePaths = (path: string): LocalePaths => ({ ru: path, en: path });

// "<base>/<id>-<slug>" in both languages: slugs can differ per language.
export const entityPaths = (base: string, id: number, localization: ILocalization): LocalePaths => ({
    ru: `${base}/${id}-${localization.ru.slug}`,
    en: `${base}/${id}-${localization.en.slug}`,
});

// canonical to the page itself and hreflang to both versions; x-default is Russian.
// `languages`: the versions to link (an unindexed one must not be named).
export function pageAlternates(
    locale: string,
    paths: LocalePaths,
    languages: readonly Locale[] = ["ru", "en"],
): NonNullable<Metadata["alternates"]> {
    return {
        canonical: absoluteUrl(locale, paths[locale as Locale] ?? paths.ru),
        languages: {
            ...Object.fromEntries(languages.map((l) => [l, absoluteUrl(l, paths[l])])),
            "x-default": absoluteUrl("ru", paths.ru),
        },
    };
}

// Product names and descriptions are not translated into English yet: the /en product
// pages repeat the Russian ones, so they stay out of the index and the sitemap and no
// page links them as the English version. Set to true once the products are translated.
export const EN_PRODUCTS_INDEXED = false;
export const productLanguages: readonly Locale[] = EN_PRODUCTS_INDEXED ? ["ru", "en"] : ["ru"];

// Cart, checkout, account, compare, wishlist, search, order: per visitor, nothing to index.
export const NOINDEX: Metadata["robots"] = { index: false, follow: true };
