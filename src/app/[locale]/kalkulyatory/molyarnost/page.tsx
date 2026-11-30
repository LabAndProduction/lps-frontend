import { seoMeta } from "@webnumseoagent/next";
import { Metadata } from "next";
import { Link } from "@/i18n/routing";
import CalcPage, { IFaq } from "@/components/calculators/CalcPage";
import MolarityCalc from "@/components/calculators/MolarityCalc";
import { REAGENTS } from "@/lib/reagents";
import { absoluteUrl, pageAlternates, samePaths } from "@/lib/seo";
import { calcPath } from "@/lib/calculators";
import { getLocaleTs } from "@/utils/getLocaleTs";

const SLUG = "molyarnost";
const PATH = calcPath(SLUG);

const META = {
    ru: {
        title: "Калькулятор молярности - Масса навески для раствора",
        description:
            "Калькулятор молярности: сколько граммов вещества взвесить для раствора нужной молярной концентрации, концентрация по навеске и объём, с учётом чистоты реактива.",
        h1: "Калькулятор молярности раствора",
        lead: "Рассчитайте массу навески для раствора заданной молярной концентрации, концентрацию по известной навеске или объём раствора. Калькулятор учитывает чистоту реактива и показывает весь расчёт, чтобы его можно было проверить и переписать в журнал.",
    },
    en: {
        title: "Molarity Calculator - Mass to Weigh",
        description:
            "Molarity calculator: how many grams to weigh for a solution of the required molar concentration, the concentration from a known mass, or the volume, with reagent purity.",
        h1: "Molarity calculator",
        lead: "Work out the mass to weigh for a solution of a given molar concentration, the concentration from a known mass, or the solution volume. The calculator takes reagent purity into account and shows the whole calculation so you can check it and copy it into the lab journal.",
    },
};

const FAQ: Record<"ru" | "en", IFaq[]> = {
    ru: [
        {
            q: "Чем молярность отличается от моляльности?",
            a: "Молярность - это моли вещества в литре раствора (моль/л). Моляльность - моли вещества на килограмм растворителя (моль/кг). Для разбавленных водных растворов цифры близки, но в лаборатории растворы готовят по молярности: навеску доводят до метки в мерной колбе.",
        },
        {
            q: "Почему нельзя просто добавить навеску к 250 мл воды?",
            a: "Вещество занимает объём, и после растворения его станет больше 250 мл - концентрация окажется ниже расчётной. Правильно растворить навеску в части воды, перенести в мерную колбу и довести до метки.",
        },
        {
            q: "Как быть с кристаллогидратом?",
            a: "Берите молярную массу вместе с кристаллизационной водой. Для 0,05 М раствора медного купороса в 500 мл нужно 6,242 г CuSO₄·5H₂O, а безводного CuSO₄ - 3,990 г. Перепутав формы, вы ошибётесь в концентрации больше чем в полтора раза.",
        },
        {
            q: "Можно ли так приготовить точный раствор NaOH?",
            a: "Только приблизительный: гидроксид натрия поглощает воду и углекислый газ, поэтому навеска не равна чистому NaOH. Приготовьте раствор по расчёту, а точную концентрацию установите титрованием по первичному стандарту.",
        },
        {
            q: "Какие весы нужны для навески?",
            a: "Для навесок в сотни миллиграммов и меньше - аналитические весы с дискретностью 0,1 мг. Навески в несколько граммов для рабочих растворов можно взвешивать на прецизионных весах с дискретностью 1-10 мг.",
        },
    ],
    en: [
        {
            q: "What is the difference between molarity and molality?",
            a: "Molarity is moles of substance per litre of solution (mol/L). Molality is moles per kilogram of solvent (mol/kg). For dilute aqueous solutions the numbers are close, but lab solutions are made up by molarity: the weighed substance is made up to the mark in a volumetric flask.",
        },
        {
            q: "Why not just add the weighed substance to 250 mL of water?",
            a: "The substance takes up volume, so the solution ends up larger than 250 mL and the concentration lower than calculated. Dissolve the substance in part of the water, transfer it to a volumetric flask and make up to the mark.",
        },
        {
            q: "What about hydrates?",
            a: "Use the molar mass including the water of crystallisation. A 0.05 M copper sulfate solution in 500 mL needs 6.242 g of CuSO₄·5H₂O but 3.990 g of anhydrous CuSO₄. Mixing up the forms puts the concentration off by more than half.",
        },
        {
            q: "Can I make an exact NaOH solution this way?",
            a: "Only an approximate one: sodium hydroxide absorbs water and carbon dioxide, so the weighed mass is not pure NaOH. Make the solution by calculation and establish the exact concentration by titration against a primary standard.",
        },
        {
            q: "Which balance do I need?",
            a: "For portions of a few hundred milligrams or less, an analytical balance with 0.1 mg readability. Portions of several grams for working solutions can be weighed on a precision balance with 1-10 mg readability.",
        },
    ],
};

export default async function MolarityPage() {
    const locale = await getLocaleTs();
    const en = locale === "en";
    const m = en ? META.en : META.ru;
    return (
        <CalcPage
            locale={locale}
            slug={SLUG}
            h1={m.h1}
            lead={m.lead}
            calculator={<MolarityCalc locale={locale} />}
            article={en ? <ArticleEn /> : <ArticleRu />}
            faq={en ? FAQ.en : FAQ.ru}
        />
    );
}

function ArticleRu() {
    return (
        <>
            <h2>Как пользоваться калькулятором</h2>
            <p>Выберите, что нужно найти, и заполните остальные поля. Единицы меняются в списке рядом с каждым полем, десятичный разделитель - запятая или точка.</p>
            <ul>
                <li>
                    <strong>Сколько взвесить</strong> - масса навески для раствора нужной молярности и объёма. Самый частый случай: приготовить 250 мл 0,1 М раствора.
                </li>
                <li>
                    <strong>Какая концентрация</strong> - молярная концентрация раствора, если известны навеска и объём колбы.
                </li>
                <li>
                    <strong>Какой объём раствора</strong> - в каком объёме растворить имеющуюся навеску, чтобы получить нужную концентрацию.
                </li>
            </ul>
            <p>
                Вещество можно выбрать из списка распространённых реактивов - молярная масса подставится сама. Для другого вещества введите молярную массу вручную. Подробно о самой величине и о расчётах без калькулятора - в статье{" "}
                <Link href="/blog/kak-rasschitat-molyarnuyu-kontsentratsiyu/">как рассчитать молярную концентрацию</Link>.
            </p>

            <h2>Формула молярной концентрации</h2>
            <p>Молярная концентрация - это количество вещества в молях на литр раствора:</p>
            <p className="formula">C = n / V = m / (M · V)</p>
            <p>Отсюда масса навески для раствора заданной концентрации:</p>
            <p className="formula">m = C · V · M</p>
            <p>
                Здесь C - концентрация, моль/л; V - объём раствора, л; M - молярная масса, г/моль; m - масса, г. Если реактив содержит не 100 % основного вещества, массу делят на долю чистоты P: m = C · V · M / P. Для 0,1 М раствора NaOH объёмом 1 л из реактива с содержанием 98 % понадобится 4,000 / 0,98 = 4,082 г.
            </p>

            <h2>Пример расчёта</h2>
            <p>Нужно приготовить 250 мл 0,1 М раствора хлорида натрия. Молярная масса NaCl - 58,44 г/моль.</p>
            <ol>
                <li>Переводим объём в литры: 250 мл = 0,25 л.</li>
                <li>Количество вещества: n = 0,1 · 0,25 = 0,025 моль.</li>
                <li>Масса навески: m = 0,025 · 58,44 = 1,461 г.</li>
            </ol>
            <p>Обратная задача: в мерной колбе на 500 мл растворили 5,85 г NaCl. Концентрация C = 5,85 / (58,44 · 0,5) = 0,200 моль/л.</p>

            <h2>Как приготовить раствор заданной молярности</h2>
            <ol>
                <li>
                    Взвесьте навеску на{" "}
                    <Link href="/categories/122-vesoizmeritelnoe-oborudovanie/">лабораторных весах</Link> подходящего класса - в стаканчике или на бумаге для взвешивания.
                </li>
                <li>Растворите её в стакане примерно в 60-70 % конечного объёма дистиллированной или деионизованной воды.</li>
                <li>
                    Количественно перенесите раствор в{" "}
                    <Link href="/blog/kak-vybrat-mernuyu-kolbu/">мерную колбу</Link> нужного объёма, ополоснув стакан 2-3 раза небольшими порциями воды.
                </li>
                <li>Дайте раствору принять комнатную температуру: при растворении многие вещества греют или охлаждают раствор, а колба калибрована на 20 °C.</li>
                <li>Доведите водой до метки по нижнему краю мениска, закройте пробкой и перемешайте, переворачивая колбу 10-15 раз.</li>
            </ol>
            <p>
                Для точных растворов берите посуду класса А - разница с классом B разобрана в статье{" "}
                <Link href="/blog/mernaya-posuda-klassa-a-i-b/">мерная посуда классов А и B</Link>. Колбы, стаканы и пипетки есть в разделе{" "}
                <Link href="/categories/131-laboratornaia-posuda/">лабораторная посуда</Link>.
            </p>

            <h2>Частые ошибки</h2>
            <div className="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>Ошибка</th>
                            <th>Чем грозит</th>
                            <th>Как избежать</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Взята масса безводной соли вместо кристаллогидрата</td>
                            <td>Концентрация ниже расчётной, для CuSO₄·5H₂O - в 1,56 раза</td>
                            <td>Сверьте формулу на этикетке с той, по которой считаете</td>
                        </tr>
                        <tr>
                            <td>Навеску добавили к готовому объёму воды</td>
                            <td>Объём раствора больше, концентрация ниже</td>
                            <td>Доводите до метки в мерной колбе</td>
                        </tr>
                        <tr>
                            <td>Не учтена чистота реактива</td>
                            <td>Недовес основного вещества на 1-5 % и больше</td>
                            <td>Введите содержание основного вещества из паспорта</td>
                        </tr>
                        <tr>
                            <td>Миллилитры подставлены в формулу как литры</td>
                            <td>Ошибка в 1000 раз</td>
                            <td>Выбирайте единицы в списке у поля, калькулятор переведёт сам</td>
                        </tr>
                        <tr>
                            <td>Раствор NaOH или KOH считают точным по навеске</td>
                            <td>Концентрация отличается от расчётной</td>
                            <td>Устанавливайте точную концентрацию титрованием</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <h2>Молярные массы распространённых реактивов</h2>
            <p>
                Значения рассчитаны по стандартным атомным массам и округлены до 0,01 г/моль. Реактивы и стандартные образцы - в разделе{" "}
                <Link href="/categories/126-reaktivy-standarty/">реактивы и стандарты</Link>.
            </p>
            <ReagentTable locale="ru" />
        </>
    );
}

function ArticleEn() {
    return (
        <>
            <h2>How to use the calculator</h2>
            <p>Choose what to find and fill in the other fields. Units change in the list next to each field; a comma or a point works as the decimal separator.</p>
            <ul>
                <li>
                    <strong>How much to weigh</strong> - the mass for a solution of the required molarity and volume. The most common case: make 250 mL of a 0.1 M solution.
                </li>
                <li>
                    <strong>What concentration</strong> - the molar concentration when the mass and the flask volume are known.
                </li>
                <li>
                    <strong>What solution volume</strong> - in what volume to dissolve a given mass to get the required concentration.
                </li>
            </ul>
            <p>Pick the substance from the list of common reagents and its molar mass is filled in; for another substance enter the molar mass by hand.</p>

            <h2>Molar concentration formula</h2>
            <p>Molar concentration is the amount of substance in moles per litre of solution:</p>
            <p className="formula">C = n / V = m / (M · V)</p>
            <p>So the mass to weigh for a solution of a given concentration is:</p>
            <p className="formula">m = C · V · M</p>
            <p>
                C is the concentration, mol/L; V the solution volume, L; M the molar mass, g/mol; m the mass, g. If the reagent is not 100 % pure, divide the mass by the purity fraction P: m = C · V · M / P. A 0.1 M NaOH solution of 1 L from a 98 % reagent needs 4.000 / 0.98 = 4.082 g.
            </p>

            <h2>Worked example</h2>
            <p>Make 250 mL of 0.1 M sodium chloride. The molar mass of NaCl is 58.44 g/mol.</p>
            <ol>
                <li>Volume in litres: 250 mL = 0.25 L.</li>
                <li>Amount of substance: n = 0.1 · 0.25 = 0.025 mol.</li>
                <li>Mass to weigh: m = 0.025 · 58.44 = 1.461 g.</li>
            </ol>
            <p>The reverse: 5.85 g of NaCl made up to 500 mL in a volumetric flask gives C = 5.85 / (58.44 · 0.5) = 0.200 mol/L.</p>

            <h2>How to prepare a solution of a given molarity</h2>
            <ol>
                <li>
                    Weigh the substance on a <Link href="/categories/122-vesoizmeritelnoe-oborudovanie/">laboratory balance</Link> of a suitable class, in a weighing boat or on weighing paper.
                </li>
                <li>Dissolve it in a beaker in about 60-70 % of the final volume of distilled or deionised water.</li>
                <li>Transfer the solution quantitatively to a volumetric flask, rinsing the beaker 2-3 times with small portions of water.</li>
                <li>Let the solution reach room temperature: dissolving heats or cools many substances, and the flask is calibrated at 20 °C.</li>
                <li>Make up to the mark at the bottom of the meniscus, stopper and mix by inverting the flask 10-15 times.</li>
            </ol>
            <p>
                Volumetric flasks, beakers and pipettes are in the <Link href="/categories/131-laboratornaia-posuda/">laboratory glassware</Link> section.
            </p>

            <h2>Common mistakes</h2>
            <div className="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>Mistake</th>
                            <th>Consequence</th>
                            <th>How to avoid</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Anhydrous molar mass used for a hydrate</td>
                            <td>Concentration too low, by 1.56 times for CuSO₄·5H₂O</td>
                            <td>Check the formula on the label against the one you calculate with</td>
                        </tr>
                        <tr>
                            <td>Substance added to a ready volume of water</td>
                            <td>Larger volume, lower concentration</td>
                            <td>Make up to the mark in a volumetric flask</td>
                        </tr>
                        <tr>
                            <td>Reagent purity ignored</td>
                            <td>1-5 % or more short of the substance</td>
                            <td>Enter the assay from the certificate</td>
                        </tr>
                        <tr>
                            <td>Millilitres used as litres</td>
                            <td>An error of 1000 times</td>
                            <td>Pick units in the list by the field; the calculator converts</td>
                        </tr>
                        <tr>
                            <td>NaOH or KOH solution taken as exact by mass</td>
                            <td>Concentration differs from the calculated one</td>
                            <td>Establish the exact concentration by titration</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <h2>Molar masses of common reagents</h2>
            <p>
                Calculated from standard atomic weights and rounded to 0.01 g/mol. Reagents and reference materials are in the{" "}
                <Link href="/categories/126-reaktivy-standarty/">reagents and standards</Link> section.
            </p>
            <ReagentTable locale="en" />
        </>
    );
}

function ReagentTable({ locale }: { locale: "ru" | "en" }) {
    return (
        <div className="table-wrap">
            <table>
                <thead>
                    <tr>
                        <th>{locale === "en" ? "Substance" : "Вещество"}</th>
                        <th>{locale === "en" ? "Formula" : "Формула"}</th>
                        <th>{locale === "en" ? "M, g/mol" : "M, г/моль"}</th>
                    </tr>
                </thead>
                <tbody>
                    {REAGENTS.map((r) => (
                        <tr key={r.formula}>
                            <td>{locale === "en" ? r.en : r.ru}</td>
                            <td>{r.formula}</td>
                            <td>{r.M.toLocaleString(locale === "en" ? "en-US" : "ru-RU", { minimumFractionDigits: 2 })}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export async function generateMetadata(): Promise<Metadata> {
    const locale = await getLocaleTs();
    const m = locale === "en" ? META.en : META.ru;
    return seoMeta({
        route: PATH,
        locale,
        fallback: {
            alternates: pageAlternates(locale, samePaths(PATH)),
            title: m.title,
            description: m.description,
            openGraph: { title: m.title, description: m.description, url: absoluteUrl(locale, PATH), type: "website" },
        },
    });
}
