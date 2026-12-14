// A product's address on the site. `path` is added to the API's answers (decorate.ts) for every
// product of the site's own catalogue; one added in the admin since the last sync has none yet and
// opens at the old address, which turns into a redirect after the sync.
export const productPath = (product: { id: number; slug: string; path?: string }) =>
    product.path ?? `/product/${product.id}-${product.slug}`;
