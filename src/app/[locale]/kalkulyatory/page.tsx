import { seoMeta } from "@webnumseoagent/next";
import { Metadata } from "next";
import PageHeader from "@/components/ui/PageHeader";
import { CalcGrid } from "@/components/calculators/CalcPage";
import { JsonLd, breadcrumbJsonLd } from "@/lib/jsonLd";
import { absoluteUrl, pageAlternates, samePaths } from "@/lib/seo";
import { CALCULATORS, CALC_HUB_PATH, calcPath, calcText } from "@/lib/calculators";
import { getLocaleTs } from "@/utils/getLocaleTs";

/* /kalkulyatory: every lab calculator of the site (src/lib/calculators.ts). */

const META = {
    ru: {
        title: "Лабораторные калькуляторы онлайн - Расчёт растворов",
        description:
            "Бесплатные лабораторные калькуляторы LPS: молярность и навеска для раствора, концентрации и другие расчёты для химической и аналитической лаборатории.",
        h1: "Лабораторные калькуляторы",
        lead: "Расчёты, которые лаборант делает каждый день: навеска для раствора, концентрации, разбавление. Каждый калькулятор показывает формулу и подставленные числа, чтобы результат можно было проверить.",
        home: "Главная",
    },
    en: {
        title: "Online Lab Calculators - Solutions and Concentrations",
        description:
            "Free LPS lab calculators: molarity and the mass to weigh for a solution, concentrations and other everyday calculations for chemical and analytical laboratories.",
        h1: "Lab calculators",
        lead: "The calculations a lab technician does every day: the mass to weigh for a solution, concentrations, dilution. Every calculator shows the formula and the numbers it used, so the result can be checked.",
        home: "Home",
    },
};

export default async function CalculatorsHub() {
    const locale = await getLocaleTs();
    const m = locale === "en" ? META.en : META.ru;
    return (
        <>
            <JsonLd
                data={[
                    breadcrumbJsonLd(locale, [
                        { name: m.home, path: "/" },
                        { name: m.h1, path: CALC_HUB_PATH },
                    ]),
                    {
                        "@context": "https://schema.org",
                        "@type": "ItemList",
                        itemListElement: CALCULATORS.map((c, i) => ({
                            "@type": "ListItem",
                            position: i + 1,
                            name: calcText(c, locale).name,
                            url: absoluteUrl(locale, calcPath(c.slug)),
                        })),
                    },
                ]}
            />
            <PageHeader breadcrumbs={{ links: [{ href: "/", title: m.home }], current: m.h1 }} title={m.h1} />
            <div className="container pb-[3.75rem] flex flex-col gap-8">
                <p className="max-w-[48rem] text-secondary2 leading-160">{m.lead}</p>
                <CalcGrid locale={locale} />
            </div>
        </>
    );
}

export async function generateMetadata(): Promise<Metadata> {
    const locale = await getLocaleTs();
    const m = locale === "en" ? META.en : META.ru;
    return seoMeta({
        route: CALC_HUB_PATH,
        locale,
        fallback: {
            alternates: pageAlternates(locale, samePaths(CALC_HUB_PATH)),
            title: m.title,
            description: m.description,
            openGraph: { title: m.title, description: m.description, url: absoluteUrl(locale, CALC_HUB_PATH), type: "website" },
        },
    });
}
