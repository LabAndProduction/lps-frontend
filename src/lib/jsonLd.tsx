import { ISettings } from "@/types/api/settings.types";
import { absoluteUrl, siteImage, SITE_URL } from "@/lib/seo";
import { SITE_NAME } from "@/lib/seoTexts";

/* Structured data (schema.org JSON-LD) for search engines: the organisation, product
   cards and breadcrumbs. Only facts the API gives are used - no ratings (every product
   carries the same default 5 of 1) and no offer: prices are shown to signed-in visitors
   only, and markup must not carry what the page does not show. */

type Json = Record<string, unknown>;

export function JsonLd({ data }: { data: Json | Json[] }) {
    return (
        <script
            type="application/ld+json"
            // "<" escaped so a text field can never close the script tag
            dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
        />
    );
}

const isUrl = (v?: string | null) => !!v && /^https?:\/\//.test(v);
const plain = (html?: string | null) =>
    (html || "")
        .replace(/<[^>]+>/g, " ")
        .replace(/&nbsp;/g, " ")
        .replace(/\s+/g, " ")
        .trim();

export function organizationJsonLd(settings: Partial<ISettings> | null | undefined): Json {
    const sameAs = [
        ...new Set(
            [settings?.telegram, settings?.facebook, settings?.instagram, settings?.linkedin, settings?.youtube].filter(
                (v): v is string => isUrl(v),
            ),
        ),
    ];
    return {
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: settings?.title || SITE_NAME,
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/images/logo.png`,
        ...(settings?.email ? { email: settings.email } : {}),
        ...(settings?.phone ? { telephone: settings.phone } : {}),
        ...(settings?.address
            ? { address: { "@type": "PostalAddress", streetAddress: settings.address, addressLocality: "Ташкент", addressCountry: "UZ" } }
            : {}),
        ...(sameAs.length ? { sameAs } : {}),
    };
}

export interface ICrumb {
    name: string;
    path: string; // site path without the language, e.g. "/categories/116-..."
}

export function breadcrumbJsonLd(locale: string, crumbs: ICrumb[]): Json {
    return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: c.name,
            item: absoluteUrl(locale, c.path),
        })),
    };
}

interface IProductForLd {
    name: string;
    sku?: string | null;
    description?: string | null;
    brand_name?: string | null;
    img?: string | null;
    gallery?: { original: string }[] | null;
    categories?: { name: string }[] | null;
    current_price?: number | null;
    in_stock?: number | null;
    stock_info_code?: string | null;
}

// "Под заказ" (codes 1 and 3) is a back order; a product the cart can't take is out of stock
function availability({ in_stock, stock_info_code }: IProductForLd): string {
    if (stock_info_code === "1" || stock_info_code === "3") return "https://schema.org/BackOrder";
    if ((in_stock ?? 0) > 0) return "https://schema.org/InStock";
    return stock_info_code === "0" ? "https://schema.org/OutOfStock" : "https://schema.org/BackOrder";
}

export function productJsonLd(product: IProductForLd, url: string, fallbackDescription: string): Json {
    const images = [
        ...new Set(
            [product.img, ...(product.gallery || []).map((g) => g.original)]
                .map(siteImage)
                .filter((src): src is string => !!src),
        ),
    ];
    const description = plain(product.description).slice(0, 500) || fallbackDescription;
    return {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        url,
        description,
        ...(product.sku ? { sku: product.sku } : {}),
        ...(images.length ? { image: images } : {}),
        ...(product.brand_name ? { brand: { "@type": "Brand", name: product.brand_name } } : {}),
        ...(product.categories?.[0]?.name ? { category: product.categories[0].name } : {}),
        // Google wants offers (or reviews) on a Product; a "price on request" product has no price to give
        ...((product.current_price ?? 0) > 0
            ? {
                  offers: {
                      "@type": "Offer",
                      url,
                      price: product.current_price,
                      priceCurrency: "UZS",
                      availability: availability(product),
                      itemCondition: "https://schema.org/NewCondition",
                      seller: { "@id": `${SITE_URL}/#organization` },
                  },
              }
            : {}),
    };
}
