import { seoMeta } from "@webnumseoagent/next";
import { Metadata } from "next";
import { Link } from "@/i18n/routing";
import CalcPage, { IFaq } from "@/components/calculators/CalcPage";
import MassFractionCalc from "@/components/calculators/MassFractionCalc";
import { HYDRATES } from "@/lib/hydrates";
import { absoluteUrl, pageAlternates, samePaths } from "@/lib/seo";
import { calcPath } from "@/lib/calculators";
import { getLocaleTs } from "@/utils/getLocaleTs";

const SLUG = "massovaya-dolya";
const PATH = calcPath(SLUG);

const META = {
    ru: {
        title: "Калькулятор массовой доли - Процентный раствор",
        description:
            "Калькулятор массовой доли: сколько вещества и воды взвесить, чтобы приготовить процентный раствор, процент по навеске, разбавление по массе и кристаллогидраты.",
        h1: "Калькулятор массовой доли вещества в растворе",
        lead: "Калькулятор массовой доли считает, сколько граммов вещества и воды взять, чтобы приготовить раствор с массовой долей в процентах, находит процент по известным массам и подсказывает, как разбавить процентный раствор по массе. Кристаллогидраты пересчитываются на безводную соль, а весь расчёт виден под результатом.",
    },
    en: {
        title: "Mass Fraction Calculator - Percent Solution",
        description:
            "Mass fraction calculator: how much substance and water to weigh for a percent solution, the percent from known masses, dilution by mass and crystal hydrates.",
        h1: "Mass fraction calculator",
        lead: "The mass fraction calculator works out how many grams of substance and water to take for a solution of a given percent by mass, finds the percent from known masses and shows how to dilute a percent solution by mass. Crystal hydrates are converted to the anhydrous salt, and the whole calculation is shown under the result.",
    },
};

const FAQ: Record<"ru" | "en", IFaq[]> = {
    ru: [
        {
            q: "Массовая доля и процентная концентрация - это одно и то же?",
            a: "Да, если речь о процентах по массе. Массовую долю записывают и в долях единицы, и в процентах: 0,05 и 5 % означают 5 г вещества в 100 г раствора. В рецептурах важно уточнять, какой процент имеется в виду - массовый (w/w) или массо-объёмный (w/v).",
        },
        {
            q: "Можно ли отмерить воду цилиндром вместо взвешивания?",
            a: "Для разбавленных водных растворов - да: плотность воды при комнатной температуре около 0,998 г/мл, ошибка в 0,2 % для большинства задач не важна. Исходный концентрированный раствор кислоты или щёлочи цилиндром отмеряют только с учётом его плотности, иначе ошибка составит десятки процентов.",
        },
        {
            q: "Как приготовить физиологический раствор 0,9 %?",
            a: "Фармакопейный физраствор - это 0,9 % по массе к объёму: 9 г NaCl доводят водой до 1 л в мерной колбе. По массе (w/w) получится 9 г NaCl и 991 г воды. Плотность такого раствора близка к 1,005 г/мл, поэтому разница между двумя способами для учебных и бытовых задач невелика.",
        },
        {
            q: "Как перевести массовую долю в молярную концентрацию?",
            a: "По формуле C = w · ρ · 10 / M, где w - массовая доля в процентах, ρ - плотность раствора в г/мл, M - молярная масса в г/моль. Для 37 % соляной кислоты с плотностью 1,18 г/мл: 37 · 1,18 · 10 / 36,46 = 11,97, то есть около 12 моль/л.",
        },
        {
            q: "Какие весы нужны, чтобы приготовить процентный раствор?",
            a: "Для партий 100-1000 г подойдут прецизионные весы с дискретностью 0,01 г: наибольший предел должен быть больше массы стакана вместе с раствором. Если навеска вещества меньше 1 г, её лучше взвесить отдельно на аналитических весах с дискретностью 0,1 мг или 1 мг.",
        },
    ],
    en: [
        {
            q: "Are mass fraction and percent concentration the same thing?",
            a: "Yes, when the percent is by mass. Mass fraction is written as a decimal or as a percent: 0.05 and 5 % both mean 5 g of substance in 100 g of solution. In a recipe, check whether the percent is by mass (w/w) or mass per volume (w/v).",
        },
        {
            q: "Can I measure the water with a cylinder instead of weighing it?",
            a: "For dilute aqueous solutions, yes: water at room temperature is about 0.998 g/mL, and a 0.2 % error does not matter for most work. A concentrated stock acid or alkali is measured by volume only with its density taken into account, otherwise the error is tens of percent.",
        },
        {
            q: "How do I make 0.9 % saline?",
            a: "Pharmacopoeial saline is 0.9 % mass per volume: 9 g of NaCl made up to 1 L with water in a volumetric flask. By mass (w/w) it is 9 g of NaCl and 991 g of water. The solution density is close to 1.005 g/mL, so the two ways differ little for teaching and everyday use.",
        },
        {
            q: "How do I convert mass fraction to molar concentration?",
            a: "C = w · ρ · 10 / M, where w is the mass fraction in percent, ρ the solution density in g/mL and M the molar mass in g/mol. For 37 % hydrochloric acid with a density of 1.18 g/mL: 37 · 1.18 · 10 / 36.46 = 11.97, about 12 mol/L.",
        },
        {
            q: "Which balance do I need for percent solutions?",
            a: "For batches of 100-1000 g, a precision balance with 0.01 g readability whose capacity exceeds the beaker plus the solution. If the substance portion is under 1 g, weigh it separately on an analytical balance with 0.1 mg or 1 mg readability.",
        },
    ],
};

export default async function MassFractionPage() {
    const locale = await getLocaleTs();
    const en = locale === "en";
    const m = en ? META.en : META.ru;
    return (
        <CalcPage
            locale={locale}
            slug={SLUG}
            h1={m.h1}
            lead={m.lead}
            calculator={<MassFractionCalc locale={locale} />}
            article={en ? <ArticleEn /> : <ArticleRu />}
            faq={en ? FAQ.en : FAQ.ru}
        />
    );
}

function ArticleRu() {
    return (
        <>
            <h2>Как пользоваться калькулятором</h2>
            <p>Выберите режим и заполните поля. Единицы массы меняются в списке рядом с полем, десятичный разделитель - запятая или точка. Воду калькулятор считает с плотностью 1 г/мл, поэтому граммы воды равны миллилитрам.</p>
            <ul>
                <li>
                    <strong>Приготовить раствор</strong> - сколько вещества и воды взять, чтобы получить раствор нужной массы и процента. Например, 200 г 5 % раствора NaCl.
                </li>
                <li>
                    <strong>Найти массовую долю</strong> - процент раствора, если известны масса растворённого вещества и масса воды.
                </li>
                <li>
                    <strong>Разбавить по массе</strong> - сколько взять концентрированного раствора и воды, чтобы получить нужную массу более слабого раствора. Если указать плотность исходного раствора, калькулятор покажет и его объём.
                </li>
            </ul>
            <p>
                Если вещество - кристаллогидрат, выберите его в поле «Форма вещества»: процент будет считаться по безводной соли, а навеска гидрата увеличится. Подробный разбор с примерами для школьных и лабораторных задач - в статье{" "}
                <Link href="/blog/prigotovit-rastvor-s-massovoy-doley/">как приготовить раствор с массовой долей</Link>.
            </p>

            <h2>Формула массовой доли</h2>
            <p>Массовая доля вещества в растворе - это отношение массы растворённого вещества к массе всего раствора:</p>
            <p className="formula">w = m(в-ва) / m(р-ра) · 100 %</p>
            <p>Масса раствора складывается из массы вещества и массы растворителя: m(р-ра) = m(в-ва) + m(воды). Отсюда масса вещества для раствора заданной концентрации:</p>
            <p className="formula">m(в-ва) = m(р-ра) · w / 100</p>
            <p>При разбавлении масса растворённого вещества не меняется, поэтому m1 · w1 = m2 · w2, и масса исходного раствора:</p>
            <p className="formula">m1 = m2 · w2 / w1</p>
            <p>
                Это массовый аналог формулы C1V1 = C2V2. Если концентрации заданы в моль/л, а объёмы в миллилитрах, удобнее{" "}
                <Link href="/kalkulyatory/razbavlenie-rastvorov/">калькулятор разбавления растворов</Link>.
            </p>

            <h2>Массовый и объёмный процент - w/w и w/v</h2>
            <p>
                Процент по массе (w/w) - граммы вещества в 100 г раствора. Процент масса-объём (w/v) - граммы вещества в 100 мл раствора. Это разные величины, и они связаны через плотность раствора: w/v = w/w · ρ. Для разбавленных водных растворов разница мала, для концентрированных - большая. 10 % (w/w) раствор NaCl имеет плотность около 1,071 г/мл, то есть содержит 10,7 г соли в 100 мл. 37 % (w/w) соляная кислота с плотностью 1,18 г/мл содержит 43,7 г HCl в 100 мл. Перевести процент в моль/л, мг/л или ppm поможет{" "}
                <Link href="/kalkulyatory/perevod-kontsentratsiy/">перевод единиц концентрации</Link>.
            </p>

            <h2>Примеры расчёта</h2>
            <h3>Приготовить 200 г 5 % раствора NaCl</h3>
            <ol>
                <li>Масса соли: m = 200 · 5 / 100 = 10 г.</li>
                <li>Масса воды: 200 - 10 = 190 г, то есть 190 мл.</li>
            </ol>
            <h3>Найти массовую долю</h3>
            <p>В 180 г воды растворили 20 г соли. Масса раствора 20 + 180 = 200 г, w = 20 / 200 · 100 % = 10 %. Частая ошибка - делить на массу воды: 20 / 180 даёт 11,1 %.</p>
            <h3>Разбавить 37 % соляную кислоту до 10 %</h3>
            <p>Нужно 500 г 10 % раствора. Масса кислоты m1 = 500 · 10 / 37 = 135,1 г, воды 500 - 135,1 = 364,9 г. При плотности 1,18 г/мл это 135,1 / 1,18 = 114,5 мл концентрированной кислоты. Кислоту вливают в воду небольшими порциями при перемешивании.</p>
            <h3>Раствор из кристаллогидрата</h3>
            <p>Нужно 200 г 5 % раствора сульфата меди, а на полке - медный купорос CuSO₄·5H₂O. Безводной соли нужно 10 г, медного купороса 10 · 249,69 / 159,61 = 15,64 г, воды 200 - 15,64 = 184,36 г. Кристаллизационная вода переходит в раствор и считается частью растворителя.</p>

            <h2>Как приготовить раствор на весах</h2>
            <p>Процентный раствор удобнее всего готовить целиком по массе: и вещество, и воду взвешивают на одних весах, мерная колба не нужна.</p>
            <ol>
                <li>
                    Поставьте чистый стакан на{" "}
                    <Link href="/categories/122-vesoizmeritelnoe-oborudovanie/">лабораторные весы</Link> и обнулите их. Наибольший предел весов должен быть больше массы стакана вместе с раствором.
                </li>
                <li>Взвесьте вещество прямо в стакан или в лодочке и пересыпьте без потерь.</li>
                <li>Снова обнулите весы и добавьте воду до расчётной массы, последние граммы - из промывалки или пипетки.</li>
                <li>Перемешайте до полного растворения и подпишите ёмкость: вещество, массовая доля, дата.</li>
            </ol>
            <p>
                Для 200-500 г раствора хватит дискретности 0,01 г. Реактивы и стандартные образцы для приготовления растворов - в разделе{" "}
                <Link href="/categories/126-reaktivy-standarty/">реактивы и стандарты</Link>.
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
                            <td>Массу вещества делят на массу воды, а не раствора</td>
                            <td>Процент завышен: 20 г в 180 г воды дают 10 %, а не 11,1 %</td>
                            <td>Делите на сумму вещества и воды</td>
                        </tr>
                        <tr>
                            <td>Кристаллогидрат взвешен как безводная соль</td>
                            <td>Раствор слабее: для CuSO₄·5H₂O в 1,56 раза</td>
                            <td>Выберите форму вещества в калькуляторе</td>
                        </tr>
                        <tr>
                            <td>Процент w/v принят за w/w</td>
                            <td>Ошибка растёт с концентрацией, для 37 % HCl - 18 %</td>
                            <td>Уточните в методике, какой процент имеется в виду</td>
                        </tr>
                        <tr>
                            <td>Концентрированную кислоту отмерили по объёму как по массе</td>
                            <td>Кислоты больше нужного на 18 % для HCl и на 84 % для H₂SO₄</td>
                            <td>Взвешивайте или делите массу на плотность</td>
                        </tr>
                        <tr>
                            <td>Воду влили в концентрированную кислоту</td>
                            <td>Вскипание и разбрызгивание</td>
                            <td>Кислоту вливают в воду, порциями</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <h2>Кристаллогидраты - во сколько раз больше навеска</h2>
            <p>Коэффициент - отношение молярной массы кристаллогидрата к безводной соли. На него умножают массу безводного вещества, чтобы получить массу гидрата.</p>
            <HydrateTable locale="ru" />
        </>
    );
}

function ArticleEn() {
    return (
        <>
            <h2>How to use the calculator</h2>
            <p>Choose a mode and fill in the fields. Mass units change in the list next to each field; a comma or a point works as the decimal separator. Water is taken as 1 g/mL, so grams of water equal millilitres.</p>
            <ul>
                <li>
                    <strong>Prepare a solution</strong> - how much substance and water to take for a solution of the required mass and percent, for example 200 g of 5 % NaCl.
                </li>
                <li>
                    <strong>Find the mass fraction</strong> - the percent of a solution from the mass of dissolved substance and the mass of water.
                </li>
                <li>
                    <strong>Dilute by mass</strong> - how much concentrated solution and water to take for the required mass of a weaker solution. Enter the stock density to also get its volume.
                </li>
            </ul>
            <p>If the substance is a crystal hydrate, pick it under «Form of the substance»: the percent is counted as the anhydrous salt and the hydrate mass to weigh goes up.</p>

            <h2>Mass fraction formula</h2>
            <p>The mass fraction of a substance in a solution is the mass of the dissolved substance divided by the mass of the whole solution:</p>
            <p className="formula">w = m(substance) / m(solution) · 100 %</p>
            <p>The solution mass is the substance plus the solvent: m(solution) = m(substance) + m(water). So the substance mass for a given percent is:</p>
            <p className="formula">m(substance) = m(solution) · w / 100</p>
            <p>On dilution the mass of dissolved substance does not change, so m1 · w1 = m2 · w2, and the stock mass is:</p>
            <p className="formula">m1 = m2 · w2 / w1</p>
            <p>
                This is the mass version of C1V1 = C2V2. For concentrations in mol/L and volumes in millilitres, use the{" "}
                <Link href="/kalkulyatory/razbavlenie-rastvorov/">dilution calculator</Link>.
            </p>

            <h2>Mass and volume percent - w/w and w/v</h2>
            <p>
                Percent by mass (w/w) is grams of substance per 100 g of solution. Mass per volume percent (w/v) is grams per 100 mL of solution. They are linked by the solution density: w/v = w/w · ρ. For dilute aqueous solutions the difference is small, for concentrated ones it is large. A 10 % (w/w) NaCl solution has a density of about 1.071 g/mL, so it holds 10.7 g of salt per 100 mL. 37 % (w/w) hydrochloric acid at 1.18 g/mL holds 43.7 g of HCl per 100 mL. To convert a percent to mol/L, mg/L or ppm, use the{" "}
                <Link href="/kalkulyatory/perevod-kontsentratsiy/">concentration unit converter</Link>.
            </p>

            <h2>Worked examples</h2>
            <h3>Make 200 g of 5 % NaCl</h3>
            <ol>
                <li>Salt: m = 200 · 5 / 100 = 10 g.</li>
                <li>Water: 200 - 10 = 190 g, which is 190 mL.</li>
            </ol>
            <h3>Find the mass fraction</h3>
            <p>20 g of salt dissolved in 180 g of water. The solution mass is 20 + 180 = 200 g, w = 20 / 200 · 100 % = 10 %. A common mistake is to divide by the water mass: 20 / 180 gives 11.1 %.</p>
            <h3>Dilute 37 % hydrochloric acid to 10 %</h3>
            <p>You need 500 g of 10 % solution. Acid m1 = 500 · 10 / 37 = 135.1 g, water 500 - 135.1 = 364.9 g. At 1.18 g/mL that is 135.1 / 1.18 = 114.5 mL of concentrated acid. Add the acid to the water in small portions while stirring.</p>
            <h3>A solution from a hydrate</h3>
            <p>You need 200 g of 5 % copper sulfate and have CuSO₄·5H₂O. The anhydrous salt is 10 g, the pentahydrate 10 · 249.69 / 159.61 = 15.64 g, water 200 - 15.64 = 184.36 g. The water of crystallisation goes into the solution and counts as solvent.</p>

            <h2>How to prepare the solution on a balance</h2>
            <ol>
                <li>
                    Put a clean beaker on a <Link href="/categories/122-vesoizmeritelnoe-oborudovanie/">laboratory balance</Link> and tare it. The balance capacity must exceed the beaker plus the solution.
                </li>
                <li>Weigh the substance into the beaker, or in a weighing boat and transfer it without loss.</li>
                <li>Tare again and add water to the calculated mass, the last grams from a wash bottle or a pipette.</li>
                <li>Stir until dissolved and label the container: substance, mass fraction, date.</li>
            </ol>
            <p>
                For 200-500 g of solution a readability of 0.01 g is enough. Reagents and reference materials are in the{" "}
                <Link href="/categories/126-reaktivy-standarty/">reagents and standards</Link> section.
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
                            <td>Substance mass divided by water mass, not solution mass</td>
                            <td>Percent too high: 20 g in 180 g of water is 10 %, not 11.1 %</td>
                            <td>Divide by substance plus water</td>
                        </tr>
                        <tr>
                            <td>Hydrate weighed as the anhydrous salt</td>
                            <td>Solution too weak, by 1.56 times for CuSO₄·5H₂O</td>
                            <td>Pick the form of the substance in the calculator</td>
                        </tr>
                        <tr>
                            <td>w/v percent taken as w/w</td>
                            <td>The error grows with concentration, 18 % for 37 % HCl</td>
                            <td>Check which percent the method means</td>
                        </tr>
                        <tr>
                            <td>Concentrated acid measured by volume as if by mass</td>
                            <td>18 % too much acid for HCl, 84 % for H₂SO₄</td>
                            <td>Weigh it, or divide the mass by the density</td>
                        </tr>
                        <tr>
                            <td>Water poured into concentrated acid</td>
                            <td>Boiling and spattering</td>
                            <td>Add acid to water, in portions</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <h2>Crystal hydrates - how much more to weigh</h2>
            <p>The factor is the molar mass of the hydrate divided by that of the anhydrous salt. Multiply the anhydrous mass by it to get the hydrate mass.</p>
            <HydrateTable locale="en" />
        </>
    );
}

function HydrateTable({ locale }: { locale: "ru" | "en" }) {
    const en = locale === "en";
    const n = (x: number, d: number) => x.toLocaleString(en ? "en-US" : "ru-RU", { minimumFractionDigits: d, maximumFractionDigits: d });
    return (
        <div className="table-wrap">
            <table>
                <thead>
                    <tr>
                        <th>{en ? "Hydrate" : "Кристаллогидрат"}</th>
                        <th>{en ? "M, g/mol" : "M, г/моль"}</th>
                        <th>{en ? "Anhydrous, g/mol" : "Безводная соль, г/моль"}</th>
                        <th>{en ? "Factor" : "Коэффициент"}</th>
                    </tr>
                </thead>
                <tbody>
                    {HYDRATES.map((h) => (
                        <tr key={h.formula}>
                            <td>{h.formula}</td>
                            <td>{n(h.Mh, 2)}</td>
                            <td>
                                {h.anhydrous} - {n(h.Ma, 2)}
                            </td>
                            <td>{n(h.Mh / h.Ma, 3)}</td>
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
