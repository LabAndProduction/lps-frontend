// Lab calculators (/kalkulyatory/...). One entry per live calculator: the hub, the footer
// and the header list them from here, the sitemap takes the paths. Add an entry when its
// page ships.
export const CALC_HUB_PATH = "/kalkulyatory";

export interface ICalculatorEntry {
    slug: string; // path segment under /kalkulyatory
    icon: "flask" | "dilute" | "convert" | "percent" | "centrifuge" | "balance";
    ru: { name: string; short: string };
    en: { name: string; short: string };
}

export const CALCULATORS: ICalculatorEntry[] = [
    {
        slug: "molyarnost",
        icon: "flask",
        ru: {
            name: "Калькулятор молярности",
            short: "Масса навески, молярная концентрация или объём раствора с учётом чистоты реактива.",
        },
        en: {
            name: "Molarity calculator",
            short: "Mass to weigh, molar concentration or solution volume, with reagent purity taken into account.",
        },
    },
];

export const calcPath = (slug: string) => `${CALC_HUB_PATH}/${slug}`;
export const calcHubLabel = (locale: string) => (locale === "en" ? "Calculators" : "Калькуляторы");
export const calcText = (c: ICalculatorEntry, locale: string) => (locale === "en" ? c.en : c.ru);
