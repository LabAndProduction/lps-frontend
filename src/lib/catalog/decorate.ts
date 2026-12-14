import { CatalogIndex, photoKey, photoUrl, smallPhoto } from "./photos";

/* Lists, the cart, wishlist, orders and search still come from the API. This gives every product
   in such an answer its address and photos on the site, so all links and pictures agree with the
   product pages. Photos the site has no copy of yet keep their API address. */

// a separate chunk: the browser loads it only with the first answer that has products
const loadIndex = async () => (await import("../../../content/catalog/index.json")).default as CatalogIndex;

interface IApiProduct {
    id: number;
    path?: string;
    img?: string | null;
    micro_img?: string | null;
    small_img?: string | null;
    medium_img?: string | null;
    gallery?: { original: string; micro: string; small: string; medium: string }[] | null;
}

const isProduct = (value: object): value is IApiProduct => "id" in value && "sku" in value && "slug" in value;

function apply(product: IApiProduct, index: CatalogIndex) {
    const entry = index[product.id];
    if (!entry) return;
    product.path = `/${entry.slug}`;

    const own = (src?: string | null) => {
        const i = src ? entry.photos.indexOf(photoKey(src)) : -1;
        return i < 0 ? undefined : photoUrl(entry, i);
    };
    const main = own(product.img);
    if (main) {
        product.img = main;
        product.medium_img = main;
        product.small_img = product.micro_img = smallPhoto(main);
    }
    product.gallery = product.gallery?.map((photo) => {
        const src = own(photo.original);
        return src ? { original: src, medium: src, small: smallPhoto(src), micro: smallPhoto(src) } : photo;
    });
}

function walk(value: unknown, index: CatalogIndex) {
    if (Array.isArray(value)) value.forEach((item) => walk(item, index));
    else if (value && typeof value === "object") {
        if (isProduct(value)) apply(value, index);
        else Object.values(value).forEach((item) => walk(item, index));
    }
}

export async function withCatalog<T>(answer: T): Promise<T> {
    walk(answer, await loadIndex());
    return answer;
}
