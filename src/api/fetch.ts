import { IFetchGetParams, IFetchMutateParams } from "@/types/api/api.types";
import { getLocaleTs } from "@/utils/getLocaleTs";
import { deleteCookie } from "cookies-next";

const API_URL = process.env.API;

export const fetchMutate = async ({
    body,
    url,
    tag,
    method,
    token,
    contentType = "application/json",
    clientLocale,
}: IFetchMutateParams) => {
    const locale = clientLocale ? clientLocale : await getLocaleTs();
    return await fetch(`${API_URL}${url}`, {
        method: method,
        next: { tags: [tag] },
        cache: "no-cache",
        body: JSON.stringify(body),
        headers: token
            ? {
                  Authorization: `Bearer ${token}`,
                  "Content-Type": contentType,
                  Accept: "application/json",
                  "Accept-Language": locale,
              }
            : {
                  "Content-Type": contentType,
                  Accept: "application/json",
                  "Accept-Language": locale,
              },
    })
        .then((response) => {
            if (response.status == 429) {
                // toast.error("Слишком много запросов");
                console.error("Too many requests");
                return;
            }

            return response.json();
        })
        .catch((err) => {
            throw err;
        });
};

// A network failure (DNS "EAI_AGAIN", a dropped connection) is retried a couple of times:
// while pages are prerendered at build the server sends many requests to the API at once
// and its resolver can answer "try again", which used to fail the whole build.
// "429 Too Many Requests" is retried too, with a growing pause (or the API's Retry-After):
// the static blog pages (two languages) hit the API's per-minute limit during the build,
// the settings came back empty and the build stopped (deploys of 2026-11-30).
const RATE_LIMIT_TRIES = 6;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const fetchWithRetry = async (input: string, init: RequestInit, tries = 3): Promise<Response> => {
    for (let attempt = 1; ; attempt++) {
        let response: Response;
        try {
            response = await fetch(input, init);
        } catch (err) {
            if (attempt >= tries) throw err;
            await sleep(500 * attempt);
            continue;
        }
        if (response.status !== 429 || attempt >= RATE_LIMIT_TRIES) return response;
        await response.body?.cancel().catch(() => {});
        const retryAfter = Number(response.headers.get("retry-after"));
        await sleep(retryAfter > 0 ? Math.min(retryAfter, 60) * 1000 : Math.min(2000 * 2 ** (attempt - 1), 20000));
    }
};

export const fetchGET = async ({ url, tag, token, clientLocale, revalidate }: IFetchGetParams) => {
    const locale = clientLocale ? clientLocale : await getLocaleTs();

    return await fetchWithRetry(`${API_URL}${url}`, {
        ...(revalidate ? { next: { tags: [tag], revalidate } } : { next: { tags: [tag] }, cache: "no-cache" }),
        headers: token
            ? {
                  Authorization: `Bearer ${token}`,
                  "Content-Type": "application/json",
                  Accept: "application/json",
                  "Accept-Language": locale,
              }
            : {
                  "Content-Type": "application/json",
                  Accept: "application/json",
                  "Accept-Language": locale,
              },
    })
        .then((response) => {
            if (response.status == 429) {
                // toast.error("Слишком много запросов");
                console.error("Too many requests");
                return;
            } else if (response.status == 401) {
                deleteCookie("token");
                if (window && window.location) window.location.reload();
                return;
            }
            return response.json();
        })
        .catch((err) => {
            throw err;
        });
};
