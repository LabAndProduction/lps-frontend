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
            "Лабораторные калькуляторы онлайн: молярность, разбавление, массовая доля, перевод концентраций, об/мин в g для центрифуги и минимальная навеска весов.",
        h1: "Лабораторные калькуляторы",
        lead: "Расчёты, которые лаборант делает каждый день: навеска для раствора, разбавление, массовая доля и перевод концентраций, режим центрифуги, минимальная навеска весов. Каждый калькулятор показывает формулу и подставленные числа, чтобы результат можно было проверить.",
        home: "Главная",
    },
    en: {
        title: "Online Lab Calculators - Solutions and Concentrations",
        description:
            "Online lab calculators: molarity, dilution, mass fraction, concentration unit conversion, centrifuge RPM to g and the minimum weight of a balance.",
        h1: "Lab calculators",
        lead: "The calculations a lab technician does every day: the mass to weigh for a solution, dilution, mass fraction and concentration units, centrifuge settings, the minimum weight of a balance. Every calculator shows the formula and the numbers it used, so the result can be checked.",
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
