// A product's address: "<name>-<article>", Latin letters, about 60 characters.
// "CH0173G/AM Бутыль для реагентов, HDPE янтарного цвета, узкое горло, 250мл"
//   -> butyl-dlya-reagentov-hdpe-yantarnogo-tsveta-250ml-ch0173g-am
const LIMIT = 62;

const LETTERS = {
    а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m",
    н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "shch",
    ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
};
const UNITS = { мл: "ml", мкл: "mkl", мкм: "mkm", мм: "mm", см: "cm", мг: "mg", кг: "kg", г: "g", л: "l", м: "m", вт: "w" };
// words an address must not end with when the name is cut
const LINKS = new Set(["dlya", "s", "so", "i", "iz", "v", "na", "ot", "do", "po", "k", "pod", "bez", "ili", "and", "for", "with", "of", "the", "na-osnove", "diametr", "diam"]);
// addresses of the site itself
const RESERVED = new Set([
    "about", "api", "blog", "brands", "cart", "categories", "checkout", "compare", "contacts", "dashboard", "en", "images",
    "kalkulyatory", "news", "order", "otzyv", "pages", "product", "ru", "search", "sitemap", "storage", "wishlist",
]);

const latin = (text) =>
    text
        .toLowerCase()
        .replace(/[«»"'“”„’]/g, "")
        .replace(/[а-яё]/g, (ch) => LETTERS[ch])
        .normalize("NFKD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function makeSlug(name, sku) {
    const article = latin(sku ?? "");
    let text = (name ?? "").trim().replace(/^["«]+/, "");
    // many names start with the article, sometimes without a space after it
    if (sku) text = text.replace(new RegExp(`^${escape(sku.trim())}`, "i"), "");
    // a long standard opening would push out the substance itself
    text = text.replace(/^\s*аттестованный стандартный/i, "стандартный");
    // "250 мл" -> "250ml"
    text = text.replace(/(\d)\s*(мл|мкл|мкм|мм|см|мг|кг|вт|г|л|м)(?![а-яё])/gi, (_, digit, unit) => `${digit}${UNITS[unit.toLowerCase()]} `);

    const parts = text
        .split(/[;()|]|,(?!\d)|\.\s|\s[-–—]\s|–|—/)
        .map(latin)
        .filter(Boolean);
    const room = Math.max(LIMIT - (article ? article.length + 1 : 0), 30);

    const chosen = new Map();
    let used = 0;
    const add = (i, value) => {
        chosen.set(i, value);
        used += value.length + 1;
    };
    // the size tells similar products apart, so its place is kept first
    const size = parts.findIndex((part, i) => i > 0 && part.length <= 12 && /\d(ml|mkl|mkm|l|mm|cm|mg|g|kg)\b/.test(part));
    if (size > 0) add(size, parts[size]);
    parts.forEach((part, i) => {
        if (chosen.has(i)) return;
        if (used + part.length <= room) return add(i, part);
        if (chosen.has(0) && i > 0 && (used > 28 || part.length < 4)) return;
        const words = part.split("-");
        while (words.length > 1 && (used + words.join("-").length > room || LINKS.has(words.at(-1)))) words.pop();
        if (used + words.join("-").length <= room + 10) add(i, words.join("-"));
    });
    let words = [...chosen.entries()].sort((a, b) => a[0] - b[0]).map(([, value]) => value).join("-").split("-");
    while (words.length > 1 && LINKS.has(words.at(-1))) words.pop();

    const body = words.join("-");
    const squeeze = (value) => value.replace(/-/g, "");
    const slug = article && !squeeze(body).includes(squeeze(article)) ? [body, article].filter(Boolean).join("-") : body || article;
    return RESERVED.has(slug) ? `${slug}-lps` : slug;
}
