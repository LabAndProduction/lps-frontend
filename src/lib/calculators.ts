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
    {
        slug: "razbavlenie-rastvorov",
        icon: "dilute",
        ru: {
            name: "Калькулятор разбавления растворов",
            short: "Сколько взять исходного раствора и растворителя по формуле C1V1 = C2V2, кратность разбавления.",
        },
        en: {
            name: "Dilution calculator",
            short: "How much stock solution and solvent to take by C1V1 = C2V2, and the dilution factor.",
        },
    },
    {
        slug: "perevod-kontsentratsiy",
        icon: "convert",
        ru: {
            name: "Перевод единиц концентрации",
            short: "моль/л, ммоль/л, мг/л, мкг/мл, ppm, ppb и % одним вводом - с учётом молярной массы.",
        },
        en: {
            name: "Concentration unit converter",
            short: "mol/L, mmol/L, mg/L, µg/mL, ppm, ppb and % from one input, using the molar mass.",
        },
    },
    {
        slug: "massovaya-dolya",
        icon: "percent",
        ru: {
            name: "Калькулятор массовой доли",
            short: "Масса вещества и воды для раствора нужного процента, процент по навеске, разбавление по массе.",
        },
        en: {
            name: "Mass fraction calculator",
            short: "Mass of substance and water for a solution of the required percent, percent from masses, dilution by mass.",
        },
    },
    {
        slug: "tsentrifuga-rpm-rcf",
        icon: "centrifuge",
        ru: {
            name: "Калькулятор центрифуги об/мин и g",
            short: "Перевод оборотов в минуту в относительную центробежную силу (g) и обратно по радиусу ротора.",
        },
        en: {
            name: "Centrifuge RPM to RCF calculator",
            short: "Convert revolutions per minute to relative centrifugal force (g) and back from the rotor radius.",
        },
    },
    {
        slug: "minimalnaya-naveska",
        icon: "balance",
        ru: {
            name: "Калькулятор минимальной навески",
            short: "Минимальная навеска весов по повторяемости: из стандартного отклонения или серии взвешиваний.",
        },
        en: {
            name: "Minimum weight calculator",
            short: "Balance minimum weight from repeatability: from the standard deviation or a series of weighings.",
        },
    },
];

export const calcPath = (slug: string) => `${CALC_HUB_PATH}/${slug}`;
export const calcHubLabel = (locale: string) => (locale === "en" ? "Calculators" : "Калькуляторы");
export const calcText = (c: ICalculatorEntry, locale: string) => (locale === "en" ? c.en : c.ru);
