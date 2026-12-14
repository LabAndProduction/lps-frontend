import { cache } from "react";
import { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getProduct } from "@/api/productsApi";
import ProductPage, { productMetadata } from "@/components/pages/product/ProductPage";
import { localePath } from "@/lib/seo";
import { IProductPageParams } from "@/types/pageParams.types";
import { getLocaleTs } from "@/utils/getLocaleTs";

// The old address. For products of the site's own catalogue src/middleware.ts redirects it to
// the new one before it gets here; what is left are products added in the admin after the last
// sync, shown straight from the API until they get an address of their own.
const loadProduct = cache(async (id: string) => {
    const productId = Number(id.split("-")[0]);
    const slug = id.split("-").slice(1).join("-");
    if (!Number.isFinite(productId) || !slug) notFound();

    const product = await getProduct({ productId });
    if (product?.data?.path) permanentRedirect(localePath(await getLocaleTs(), product.data.path));
    if (!product || !product.data || product.data.slug !== slug) notFound();
    return product;
});

export default async function NewProductPage({ params }: IProductPageParams) {
    return <ProductPage product={await loadProduct((await params).id)} />;
}

export async function generateMetadata({ params }: IProductPageParams): Promise<Metadata> {
    return productMetadata(await loadProduct((await params).id));
}
