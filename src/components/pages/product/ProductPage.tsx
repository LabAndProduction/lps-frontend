import { seoMeta } from "@webnumseoagent/next";
import { Metadata } from "next";
import { getProductAttributes } from "@/api/productsApi";
import Advantages from "@/components/ui/sections/Advantages";
import { getTexts } from "@/api/textsApi";
import { getProductGroup } from "@/api/productGroupApi";
import Product from "@/components/pages/product/Product";
import PageHeader from "@/components/ui/PageHeader";
import SpecialSwiper from "@/components/ui/swipers/SpecialSwiper";
import { getFullUrl } from "@/utils/getFullUrl";
import { pageAlternates, productLanguages, NOINDEX, absoluteUrl, samePaths, siteImage, SITE_URL } from "@/lib/seo";
import { Locale } from "@/types/api/api.types";
import { ISingleProduct } from "@/types/api/products.types";
import { filled, seoTexts } from "@/lib/seoTexts";
import { getLocaleTs } from "@/utils/getLocaleTs";
import { productPath } from "@/lib/catalog/path";
import { inTime } from "@/utils/inTime";
import { JsonLd, breadcrumbJsonLd, productJsonLd } from "@/lib/jsonLd";

// The product page, shared by "/<product>" (the site's own catalogue) and "/product/<id>-<slug>"
// (a product added in the admin after the last sync).
export default async function ProductPage({ product }: { product: ISingleProduct }) {
    const { text } = await getTexts();
    const locale = await getLocaleTs();
    const { id, name, meta_description, categories, product_group_id } = product.data;
    const path = productPath(product.data);

    const [productGroup, productAttributes] = await Promise.all([
        getProductGroup({ productGroupId: product_group_id }),
        inTime(getProductAttributes({ productId: id, revalidate: 3600 })),
    ]);

    const structuredData = [
        productJsonLd(
            product.data,
            absoluteUrl(locale, path),
            filled(meta_description) || seoTexts(locale).productDescription(name),
        ),
        breadcrumbJsonLd(locale, [
            { name: text("Главная"), path: "/" },
            ...categories.map((c) => ({ name: c.name, path: `/categories/${c.id}-${c.slug}` })),
            { name, path },
        ]),
    ];

    return (
        <>
            <JsonLd data={structuredData} />
            <div className="md:block hidden">
                <PageHeader
                    breadcrumbs={{
                        links: [
                            { href: "/", title: text("Главная") },
                            ...categories.map((category) => {
                                return {
                                    href: `/categories/${category.id}-${category.slug}`,
                                    title: category.name,
                                };
                            }),
                        ],

                        current: name,
                    }}
                />
            </div>

            <Product
                product={product}
                productGroup={productGroup}
                attributes={productAttributes?.data ? productAttributes : { data: [] }}
            />

            <SpecialSwiper />

            <Advantages />
        </>
    );
}

export async function productMetadata(product: ISingleProduct): Promise<Metadata> {
    const locale = await getLocaleTs();
    const path = productPath(product.data);
    const { name, seo_title, meta_description } = product.data;
    const tx = seoTexts(locale);
    const title = filled(seo_title, name) || tx.product(name);
    const description = filled(meta_description) || tx.productDescription(name);

    return seoMeta({
        route: path,
        locale,

        fallback: {
            alternates: pageAlternates(locale, samePaths(path), productLanguages),
            ...(productLanguages.includes(locale as Locale) ? {} : { robots: NOINDEX }),
            title,
            description,
            keywords: product.data.meta_keywords,
            openGraph: {
                title,
                description,
                url: await getFullUrl(`${path}/`),
                images: [
                    {
                        url: siteImage(product.data.img) ?? `${SITE_URL}/images/logo.png`,
                    },
                ],
                type: "website",
            },
        },
    });
}
