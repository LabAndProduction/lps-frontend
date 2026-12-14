import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { NextFetchEvent, NextMiddleware, NextRequest, NextResponse } from "next/server";
import { IRedirect } from "./types/api/api.types";
import catalogIndex from "../content/catalog/index.json";
import { CatalogIndex } from "./lib/catalog/photos";

// /product/13099-ch0173gam-butyl... -> /butyl-dlya-reagentov-...-ch0173g-am/ in one step, with or
// without a language in front ("/ru" is the default language's old spelling).
function movedProduct(pathname: string): string | undefined {
    const m = pathname.match(/^(?:\/(ru|en))?\/product\/(\d+)(?:-[^/]*)?\/?$/);
    const entry = m && (catalogIndex as CatalogIndex)[m[2]];
    return entry ? `${m[1] === "en" ? "/en" : ""}/${entry.slug}/` : undefined;
}

function withRedirectsMiddleware(middleware: NextMiddleware) {
    return async (req: NextRequest, e: NextFetchEvent) => {
        const {
            nextUrl: { pathname },
            url,
        } = req;

        const moved = movedProduct(pathname);
        if (moved) {
            const target = req.nextUrl.clone();
            target.pathname = moved;
            return NextResponse.redirect(target, 301);
        }

        const redirect: { data: IRedirect } = await fetch(`${process.env.API}redirects/search`, {
            method: "POST",
            cache: "no-cache",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
            },
            body: JSON.stringify({
                url: pathname,
            }),
        }).then((response) => {
            if (response.status == 404) {
                return null;
            } else if (response.status == 200) {
                return response.json();
            }
        });

        if (redirect) {
            if (pathname === redirect.data.from) {
                return NextResponse.redirect(new URL(redirect.data.to, url), {
                    status: 301,
                });
            }
        }

        return middleware(req, e);
    };
}

export default withRedirectsMiddleware(createMiddleware(routing));

export const config = {
    matcher: ["/((?!api|_next|.*\\..*).*)"],
};
