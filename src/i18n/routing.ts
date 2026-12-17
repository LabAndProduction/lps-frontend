import { defineRouting } from "next-intl/routing";
import { createNavigation } from "next-intl/navigation";

export const routing = defineRouting({
    locales: ["ru", "en"],
    defaultLocale: "ru",
    localePrefix: "as-needed",
    localeCookie: false,
    localeDetection: false,
    // hreflang comes from the page <head> (seo.ts), which knows which versions are indexed;
    // the middleware's Link header used http:// and named untranslated (noindex) English pages
    alternateLinks: false,
});

// Lightweight wrappers around Next.js' navigation APIs
// that will consider the routing configuration
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
