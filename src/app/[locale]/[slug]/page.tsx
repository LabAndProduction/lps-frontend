import { cache } from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProduct } from "@/api/productsApi";
import ProductPage, { productMetadata } from "@/components/pages/product/ProductPage";
import { catalogProduct, LIVE_FIELDS } from "@/lib/catalog/store";
import { ICatalogProductPageParams } from "@/types/pageParams.types";
import { ISingleProduct } from "@/types/api/products.types";
import { getLocaleTs } from "@/utils/getLocaleTs";
import { inTime } from "@/utils/inTime";

// A product of the site's own catalogue (content/catalog). Everything except prices and stock is
// read from the copy; those two come from the API and are kept for five minutes.
const LIVE_REVALIDATE = 300;

const loadProduct = cache(async (slug: string): Promise<ISingleProduct> => {
    const product = catalogProduct(slug, await getLocaleTs());
    if (!product) notFound();

    const live = (await inTime(getProduct({ productId: product.id, revalidate: LIVE_REVALIDATE })))?.data;
    const fresh = live
        ? Object.fromEntries(Object.keys(LIVE_FIELDS).map((key) => [key, live[key as keyof typeof live]]))
        : {};
    return { data: { ...product, ...fresh } };
});

export default async function CatalogProductPage({ params }: ICatalogProductPageParams) {
    return <ProductPage product={await loadProduct((await params).slug)} />;
}

export async function generateMetadata({ params }: ICatalogProductPageParams): Promise<Metadata> {
    return productMetadata(await loadProduct((await params).slug));
}
