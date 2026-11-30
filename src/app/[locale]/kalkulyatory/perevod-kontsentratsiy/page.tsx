import { seoMeta } from "@webnumseoagent/next";
import { Metadata } from "next";
import { Link } from "@/i18n/routing";
import CalcPage, { IFaq } from "@/components/calculators/CalcPage";
import ConcentrationConverter from "@/components/calculators/ConcentrationConverter";
import { absoluteUrl, pageAlternates, samePaths } from "@/lib/seo";
import { calcPath } from "@/lib/calculators";
import { getLocaleTs } from "@/utils/getLocaleTs";

const SLUG = "perevod-kontsentratsiy";
const PATH = calcPath(SLUG);

const META = {
    ru: {
        title: "Перевод единиц концентрации - Калькулятор мг/л и ppm",
        description:
            "Перевод единиц концентрации: мг/л в ммоль/л, ppm в мг/л, моль/л, мкг/мл и % одним вводом. Калькулятор концентрации с учётом молярной массы вещества.",
        h1: "Перевод единиц концентрации растворов",
        lead: "Введите концентрацию в любой единице - калькулятор покажет её в моль/л, ммоль/л, мг/л, мкг/мл, процентах, ppm и ppb. Перевод единиц концентрации между молярными и массовыми величинами идёт через молярную массу, весь расчёт виден под результатом.",
    },
    en: {
        title: "Concentration Converter - Molar, Mass and ppm",
        description:
            "Concentration unit converter: mg/L to mmol/L, ppm to mg/L, mol/L, µg/mL and % (w/v) from one input. A concentration calculator that uses the molar mass.",
        h1: "Concentration unit converter",
        lead: "Enter a concentration in any unit and the converter shows it in mol/L, mmol/L, mg/L, µg/mL, percent, ppm and ppb. Conversions between molar and mass units go through the molar mass, and the whole calculation is shown under the result.",
    },
};

const FAQ: Record<"ru" | "en", IFaq[]> = {
    ru: [
        {
            q: "Как перевести мг/л в ммоль/л?",
            a: "Разделите концентрацию в мг/л на молярную массу вещества в г/моль. Для 50 мг/л NaCl: 50 / 58,44 = 0,856 ммоль/л. Обратный перевод - умножение: ммоль/л × M = мг/л.",
        },
        {
            q: "Всегда ли 1 ppm равен 1 мг/л?",
            a: "Нет. ppm - это массовая доля, миллиграмм на килограмм раствора. С мг/л она совпадает только при плотности 1 г/мл, то есть для разбавленных водных растворов. Для концентрированных растворов и органических растворителей ppm = мг/л / плотность (г/мл).",
        },
        {
            q: "Что значит 0,9 % для физраствора?",
            a: "Это массо-объёмный процент: 0,9 г NaCl в 100 мл раствора, то есть 9 г/л. В молярных единицах это 9 / 58,44 = 0,154 моль/л, или 154 ммоль/л.",
        },
        {
            q: "Зачем калькулятору молярная масса, если я перевожу мг/л в мкг/мл?",
            a: "Не нужна: перевод между массовыми единицами от вещества не зависит, 1 мг/л = 1 мкг/мл. Молярная масса нужна только для моль/л, ммоль/л и мкмоль/л. Если поле пустое, калькулятор покажет только массовые единицы.",
        },
        {
            q: "Какую молярную массу брать для иона, а не соли?",
            a: "Ту, в пересчёте на которую выражен результат. Если в протоколе «нитраты 45 мг/л» в пересчёте на NO₃⁻, берите 62,00 г/моль, а не массу нитрата натрия или калия. Выберите «Своё вещество» и введите молярную массу иона.",
        },
    ],
    en: [
        {
            q: "How do I convert mg/L to mmol/L?",
            a: "Divide the concentration in mg/L by the molar mass in g/mol. For 50 mg/L NaCl: 50 / 58.44 = 0.856 mmol/L. The reverse is a multiplication: mmol/L × M = mg/L.",
        },
        {
            q: "Is 1 ppm always 1 mg/L?",
            a: "No. ppm is a mass fraction, milligrams per kilogram of solution. It equals mg/L only at a density of 1 g/mL, that is, for dilute aqueous solutions. For concentrated solutions and organic solvents ppm = mg/L / density (g/mL).",
        },
        {
            q: "What does 0.9 % saline mean?",
            a: "It is weight per volume: 0.9 g of NaCl in 100 mL of solution, or 9 g/L. In molar units that is 9 / 58.44 = 0.154 mol/L, or 154 mmol/L.",
        },
        {
            q: "Why the molar mass if I only convert mg/L to µg/mL?",
            a: "It is not needed: conversions between mass units do not depend on the substance, 1 mg/L = 1 µg/mL. The molar mass is used only for mol/L, mmol/L and µmol/L. With the field empty the converter shows the mass units only.",
        },
        {
            q: "Which molar mass for an ion rather than a salt?",
            a: "The one the result is expressed as. If a report says nitrate 45 mg/L as NO₃⁻, use 62.00 g/mol, not the mass of sodium or potassium nitrate. Choose «Other substance» and enter the molar mass of the ion.",
        },
    ],
};

export default async function ConcentrationPage() {
    const locale = await getLocaleTs();
    const en = locale === "en";
    const m = en ? META.en : META.ru;
    return (
        <CalcPage
            locale={locale}
            slug={SLUG}
            h1={m.h1}
            lead={m.lead}
            calculator={<ConcentrationConverter locale={locale} />}
            article={en ? <ArticleEn /> : <ArticleRu />}
            faq={en ? FAQ.en : FAQ.ru}
        />
    );
}

function ArticleRu() {
    return (
        <>
            <h2>Как пользоваться калькулятором</h2>
            <p>
                Введите значение и выберите его единицу в списке рядом с полем. Калькулятор концентрации сразу покажет то же значение во всех единицах: моль/л, ммоль/л, мкмоль/л, г/л, мг/л, мкг/л, мг/мл, мкг/мл, процентах, ppm и ppb. Единица, которую вы ввели, выделена в таблице.
            </p>
            <ul>
                <li>
                    <strong>Вещество и молярная масса</strong> нужны только для перевода между молярными и массовыми единицами, например мг/л в ммоль/л. Выберите реактив из списка или введите молярную массу вручную. Если поле пустое, калькулятор переведёт только массовые единицы.
                </li>
                <li>
                    <strong>Плотность раствора</strong> нужна только для ppm и ppb. Для разбавленных водных растворов оставьте 1 г/мл - тогда ppm ≈ мг/л, а ppb ≈ мкг/л.
                </li>
            </ul>
            <p>
                Если нужно не перевести готовую концентрацию, а рассчитать навеску для раствора, воспользуйтесь{" "}
                <Link href="/kalkulyatory/molyarnost/">калькулятором молярности</Link>.
            </p>

            <h2>Формулы перевода</h2>
            <p>Связь между молярной и массовой концентрацией даёт молярная масса M, г/моль:</p>
            <p className="formula">мг/л = ммоль/л × M &nbsp;&nbsp;|&nbsp;&nbsp; ммоль/л = мг/л / M</p>
            <p>То же самое в основных единицах: г/л = моль/л × M, а мкг/л = мкмоль/л × M. Между массовыми единицами вещество роли не играет:</p>
            <p className="formula">1 г/л = 1 мг/мл = 1000 мг/л = 1000 мкг/мл; &nbsp;1 % (w/v) = 1 г/100 мл = 10 г/л</p>
            <p>ppm и ppb - это массовые доли: миллиграммы и микрограммы на килограмм раствора. Чтобы перейти к объёму, нужна плотность раствора ρ, г/мл:</p>
            <p className="formula">ppm = мг/л / ρ &nbsp;&nbsp;|&nbsp;&nbsp; ppb = мкг/л / ρ</p>
            <p>
                Подробнее о молярной концентрации и о том, откуда берутся эти формулы, - в статье{" "}
                <Link href="/blog/kak-rasschitat-molyarnuyu-kontsentratsiyu/">как рассчитать молярную концентрацию</Link>.
            </p>

            <h2>Пример расчёта</h2>
            <p>В воде 50 мг/л хлорида натрия. Нужно выразить концентрацию в ммоль/л и других единицах. Молярная масса NaCl - 58,44 г/моль.</p>
            <ol>
                <li>Мг/л в ммоль/л: 50 / 58,44 = 0,8556 ммоль/л, или 855,6 мкмоль/л.</li>
                <li>В г/л: 50 / 1000 = 0,05 г/л. Это 0,05 мг/мл и 50 мкг/мл.</li>
                <li>В процентах: 0,05 / 10 = 0,005 %.</li>
                <li>В ppm: раствор разбавленный водный, плотность около 1 г/мл, поэтому 50 мг/л ≈ 50 ppm ≈ 50 000 ppb.</li>
            </ol>
            <p>
                Обратная задача: физраствор 0,9 %. Это 9 г/л, а в молярных единицах 9 / 58,44 = 0,154 моль/л, или 154 ммоль/л. Ещё один частый случай - глюкоза 5 ммоль/л: 5 × 180,16 = 900,8 мг/л, или 0,9 г/л.
            </p>

            <h2>Когда ppm не равен мг/л</h2>
            <p>
                Равенство 1 ppm = 1 мг/л верно только потому, что литр разбавленного водного раствора весит около килограмма. Как только плотность заметно отличается от 1 г/мл, цифры расходятся.
            </p>
            <ul>
                <li>
                    <strong>Концентрированные растворы.</strong> В растворе с плотностью 1,2 г/мл концентрация 600 мг/л - это 600 / 1,2 = 500 ppm.
                </li>
                <li>
                    <strong>Неводные растворители.</strong> Плотность этанола 0,789 г/мл, поэтому 10 мг/л примеси в этаноле - это 10 / 0,789 = 12,67 ppm. Для масел и органических растворителей разница тоже 10-30 %.
                </li>
                <li>
                    <strong>Твёрдые образцы и газы.</strong> В почве и пищевых продуктах ppm означает мг/кг, а в воздухе ppm часто считают по объёму (мл/м³). В такие единицы мг/л без дополнительных данных не переводится.
                </li>
            </ul>
            <p>
                Чтобы перевести ppm в мг/л для такого раствора, введите в калькулятор его реальную плотность. Её можно найти в справочнике или измерить: взвесить точный объём раствора, отобранный пипеткой или{" "}
                <Link href="/blog/kak-vybrat-mernuyu-kolbu/">мерной колбой</Link>.
            </p>

            <h2>Таблица единиц концентрации</h2>
            <div className="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>Единица</th>
                            <th>Что означает</th>
                            <th>Перевод в мг/л</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>моль/л (М)</td>
                            <td>Моли вещества в литре раствора</td>
                            <td>× M × 1000</td>
                        </tr>
                        <tr>
                            <td>ммоль/л</td>
                            <td>Тысячная доля моль/л</td>
                            <td>× M</td>
                        </tr>
                        <tr>
                            <td>мкмоль/л</td>
                            <td>Миллионная доля моль/л</td>
                            <td>× M / 1000</td>
                        </tr>
                        <tr>
                            <td>г/л, мг/мл</td>
                            <td>Масса вещества в объёме раствора</td>
                            <td>× 1000</td>
                        </tr>
                        <tr>
                            <td>мг/л, мкг/мл</td>
                            <td>То же в 1000 раз меньше</td>
                            <td>× 1</td>
                        </tr>
                        <tr>
                            <td>мкг/л</td>
                            <td>Следовые количества</td>
                            <td>/ 1000</td>
                        </tr>
                        <tr>
                            <td>% (w/v)</td>
                            <td>Граммы вещества в 100 мл раствора</td>
                            <td>× 10 000</td>
                        </tr>
                        <tr>
                            <td>ppm</td>
                            <td>мг на кг раствора</td>
                            <td>× ρ (≈ × 1 для воды)</td>
                        </tr>
                        <tr>
                            <td>ppb</td>
                            <td>мкг на кг раствора</td>
                            <td>× ρ / 1000</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <p>
                Процент в калькуляторе - массо-объёмный. Массовая доля (г на 100 г раствора) и объёмная доля (мл на 100 мл) - другие величины, для них нужна плотность. Стандартные образцы и реактивы для приготовления калибровочных растворов - в разделе{" "}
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
                            <td>Взята молярная масса соли, а результат выражен в пересчёте на ион</td>
                            <td>Неверный ммоль/л, для NaNO₃ вместо NO₃⁻ - в 1,37 раза</td>
                            <td>Проверьте, на что пересчитан результат в протоколе</td>
                        </tr>
                        <tr>
                            <td>ppm приравнен к мг/л для неводного раствора</td>
                            <td>Ошибка на 10-30 % и больше</td>
                            <td>Введите плотность раствора</td>
                        </tr>
                        <tr>
                            <td>Массо-объёмный процент спутан с массовой долей</td>
                            <td>Для концентрированных растворов расхождение в разы</td>
                            <td>Уточните, w/v или w/w указано на этикетке</td>
                        </tr>
                        <tr>
                            <td>Перепутаны мг/мл и мкг/мл</td>
                            <td>Ошибка в 1000 раз</td>
                            <td>Сверяйте результат с таблицей всех единиц</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </>
    );
}

function ArticleEn() {
    return (
        <>
            <h2>How to use the converter</h2>
            <p>
                Enter a value and pick its unit in the list next to the field. The converter shows the same concentration in every unit: mol/L, mmol/L, µmol/L, g/L, mg/L, µg/L, mg/mL, µg/mL, percent, ppm and ppb. The unit you entered is highlighted in the table.
            </p>
            <ul>
                <li>
                    <strong>Substance and molar mass</strong> are needed only to convert between molar and mass units, for example mg/L to mmol/L. Pick a reagent from the list or enter the molar mass by hand. With the field empty, only mass units are converted.
                </li>
                <li>
                    <strong>Solution density</strong> is needed only for ppm and ppb. For dilute aqueous solutions leave 1 g/mL, so ppm ≈ mg/L and ppb ≈ µg/L.
                </li>
            </ul>
            <p>
                To work out the mass to weigh for a solution rather than convert a known concentration, use the{" "}
                <Link href="/kalkulyatory/molyarnost/">molarity calculator</Link>.
            </p>

            <h2>Conversion formulas</h2>
            <p>The molar mass M, g/mol, links molar and mass concentration:</p>
            <p className="formula">mg/L = mmol/L × M &nbsp;&nbsp;|&nbsp;&nbsp; mmol/L = mg/L / M</p>
            <p>The same in base units: g/L = mol/L × M and µg/L = µmol/L × M. Between mass units the substance does not matter:</p>
            <p className="formula">1 g/L = 1 mg/mL = 1000 mg/L = 1000 µg/mL; &nbsp;1 % (w/v) = 1 g/100 mL = 10 g/L</p>
            <p>ppm and ppb are mass fractions: milligrams and micrograms per kilogram of solution. To get to volume you need the solution density ρ, g/mL:</p>
            <p className="formula">ppm = mg/L / ρ &nbsp;&nbsp;|&nbsp;&nbsp; ppb = µg/L / ρ</p>

            <h2>Worked example</h2>
            <p>Water contains 50 mg/L of sodium chloride. Express it in mmol/L and other units. The molar mass of NaCl is 58.44 g/mol.</p>
            <ol>
                <li>mg/L to mmol/L: 50 / 58.44 = 0.8556 mmol/L, or 855.6 µmol/L.</li>
                <li>To g/L: 50 / 1000 = 0.05 g/L, which is 0.05 mg/mL and 50 µg/mL.</li>
                <li>To percent: 0.05 / 10 = 0.005 %.</li>
                <li>To ppm: a dilute aqueous solution has a density of about 1 g/mL, so 50 mg/L ≈ 50 ppm ≈ 50,000 ppb.</li>
            </ol>
            <p>The reverse: 0.9 % saline is 9 g/L, or 9 / 58.44 = 0.154 mol/L (154 mmol/L). Glucose at 5 mmol/L is 5 × 180.16 = 900.8 mg/L.</p>

            <h2>When ppm is not mg/L</h2>
            <p>1 ppm = 1 mg/L holds only because a litre of a dilute aqueous solution weighs about a kilogram. Once the density differs noticeably from 1 g/mL the numbers diverge.</p>
            <ul>
                <li>
                    <strong>Concentrated solutions.</strong> At a density of 1.2 g/mL, 600 mg/L is 600 / 1.2 = 500 ppm.
                </li>
                <li>
                    <strong>Non-aqueous solvents.</strong> Ethanol has a density of 0.789 g/mL, so 10 mg/L of an impurity in ethanol is 10 / 0.789 = 12.67 ppm.
                </li>
                <li>
                    <strong>Solids and gases.</strong> In soil and food ppm means mg/kg; in air ppm is often by volume (mL/m³). mg/L cannot be converted to these without more data.
                </li>
            </ul>
            <p>
                In such cases enter the real solution density. Volumetric flasks and pipettes for measuring it by weighing an exact volume are in the{" "}
                <Link href="/categories/131-laboratornaia-posuda/">laboratory glassware</Link> section.
            </p>

            <h2>Concentration units table</h2>
            <div className="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>Unit</th>
                            <th>Meaning</th>
                            <th>To mg/L</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>mol/L (M)</td>
                            <td>Moles of substance per litre of solution</td>
                            <td>× M × 1000</td>
                        </tr>
                        <tr>
                            <td>mmol/L</td>
                            <td>One thousandth of mol/L</td>
                            <td>× M</td>
                        </tr>
                        <tr>
                            <td>µmol/L</td>
                            <td>One millionth of mol/L</td>
                            <td>× M / 1000</td>
                        </tr>
                        <tr>
                            <td>g/L, mg/mL</td>
                            <td>Mass of substance per volume of solution</td>
                            <td>× 1000</td>
                        </tr>
                        <tr>
                            <td>mg/L, µg/mL</td>
                            <td>The same, 1000 times smaller</td>
                            <td>× 1</td>
                        </tr>
                        <tr>
                            <td>µg/L</td>
                            <td>Trace levels</td>
                            <td>/ 1000</td>
                        </tr>
                        <tr>
                            <td>% (w/v)</td>
                            <td>Grams of substance in 100 mL of solution</td>
                            <td>× 10,000</td>
                        </tr>
                        <tr>
                            <td>ppm</td>
                            <td>mg per kg of solution</td>
                            <td>× ρ (≈ × 1 for water)</td>
                        </tr>
                        <tr>
                            <td>ppb</td>
                            <td>µg per kg of solution</td>
                            <td>× ρ / 1000</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <p>
                The percent here is weight per volume; weight per weight and volume per volume need the density. Reference materials and reagents for calibration solutions are in the{" "}
                <Link href="/categories/126-reaktivy-standarty/">reagents and standards</Link> section.
            </p>
        </>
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
