import { Link } from "@/i18n/routing";
import PageHeader from "@/components/ui/PageHeader";
import CalcCarousel from "./CalcCarousel";
import { JsonLd, breadcrumbJsonLd } from "@/lib/jsonLd";
import { absoluteUrl } from "@/lib/seo";
import { CALCULATORS, CALC_HUB_PATH, calcHubLabel, calcPath, calcText } from "@/lib/calculators";

/* The common frame of a calculator page: breadcrumbs and H1, a short lead, the calculator
   itself, the article under it, the FAQ, the other calculators. JSON-LD: breadcrumbs,
   WebApplication, FAQPage. */

export interface IFaq {
    q: string;
    a: string;
}

export default function CalcPage({
    locale,
    slug,
    h1,
    lead,
    calculator,
    article,
    faq,
}: {
    locale: string;
    slug: string;
    h1: string;
    lead: string;
    calculator: React.ReactNode;
    article: React.ReactNode;
    faq: IFaq[];
}) {
    const en = locale === "en";
    const home = en ? "Home" : "Главная";
    const others = CALCULATORS.filter((c) => c.slug !== slug);
    const entry = CALCULATORS.find((c) => c.slug === slug);

    return (
        <>
            <JsonLd
                data={[
                    breadcrumbJsonLd(locale, [
                        { name: home, path: "/" },
                        { name: calcHubLabel(locale), path: CALC_HUB_PATH },
                        { name: h1, path: calcPath(slug) },
                    ]),
                    {
                        "@context": "https://schema.org",
                        "@type": "WebApplication",
                        name: h1,
                        url: absoluteUrl(locale, calcPath(slug)),
                        description: entry ? calcText(entry, locale).short : lead,
                        applicationCategory: "EducationalApplication",
                        operatingSystem: "Any",
                        inLanguage: en ? "en" : "ru",
                        offers: { "@type": "Offer", price: "0", priceCurrency: "UZS" },
                    },
                    {
                        "@context": "https://schema.org",
                        "@type": "FAQPage",
                        mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
                    },
                ]}
            />

            <PageHeader
                breadcrumbs={{
                    links: [
                        { href: "/", title: home },
                        { href: CALC_HUB_PATH, title: calcHubLabel(locale) },
                    ],
                    current: h1,
                }}
                title={h1}
            />

            <div className="container pb-[3.75rem] flex flex-col gap-10">
                <p className="max-w-[48rem] text-secondary2 leading-160">{lead}</p>

                {calculator}

                <article className="calc-text max-w-[52rem]">{article}</article>

                <section className="calc-text max-w-[52rem]">
                    <h2>{en ? "Frequently asked questions" : "Частые вопросы"}</h2>
                    {faq.map((f) => (
                        <div key={f.q}>
                            <h3>{f.q}</h3>
                            <p>{f.a}</p>
                        </div>
                    ))}
                </section>

                {others.length > 0 && (
                    <CalcCarousel
                        title={en ? "Other lab calculators" : "Другие лабораторные калькуляторы"}
                        prevLabel={en ? "Previous" : "Назад"}
                        nextLabel={en ? "Next" : "Вперёд"}>
                        {others.map((c) => (
                            <li key={c.slug} className="shrink-0 snap-start w-[85%] sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)]">
                                <CalcCard locale={locale} c={c} />
                            </li>
                        ))}
                    </CalcCarousel>
                )}
            </div>
        </>
    );
}

export function CalcGrid({ locale, items = CALCULATORS }: { locale: string; items?: typeof CALCULATORS }) {
    return (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((c) => (
                <li key={c.slug}>
                    <CalcCard locale={locale} c={c} />
                </li>
            ))}
        </ul>
    );
}

function CalcCard({ locale, c }: { locale: string; c: (typeof CALCULATORS)[number] }) {
    const t = calcText(c, locale);
    return (
        <Link href={calcPath(c.slug)} className="group flex h-full flex-col gap-3 rounded-card bg-white p-6 transition-300 hover:text-main">
            <span className="grid size-11 place-items-center rounded-main bg-main-5 text-main">
                <CalcIcon />
            </span>
            <span className="text-lg font-semibold leading-130">{t.name}</span>
            <span className="text-sm leading-150 text-secondary2">{t.short}</span>
            <span className="mt-auto pt-2">
                <span className="inline-flex h-11 items-center gap-2 rounded-main bg-main px-4 text-sm font-medium text-white transition-300 group-hover:bg-main-dark">
                    {locale === "en" ? "Open calculator" : "Открыть калькулятор"}
                    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5">
                        <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </span>
            </span>
        </Link>
    );
}

function CalcIcon() {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="5" y="3" width="14" height="18" rx="2" />
            <path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M16 15v2M8 19h2M12 19h2" />
        </svg>
    );
}
