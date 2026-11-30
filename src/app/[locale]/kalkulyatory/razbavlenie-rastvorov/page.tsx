import { seoMeta } from "@webnumseoagent/next";
import { Metadata } from "next";
import { Link } from "@/i18n/routing";
import CalcPage, { IFaq } from "@/components/calculators/CalcPage";
import DilutionCalc from "@/components/calculators/DilutionCalc";
import { absoluteUrl, pageAlternates, samePaths } from "@/lib/seo";
import { calcPath } from "@/lib/calculators";
import { getLocaleTs } from "@/utils/getLocaleTs";

const SLUG = "razbavlenie-rastvorov";
const PATH = calcPath(SLUG);

const META = {
    ru: {
        title: "Калькулятор разбавления растворов - C1V1 = C2V2",
        description:
            "Калькулятор разбавления растворов по формуле C1V1 = C2V2: сколько взять исходного раствора и растворителя, концентрация после разбавления и кратность.",
        h1: "Калькулятор разбавления растворов",
        lead: "Калькулятор разбавления растворов считает по формуле C1V1 = C2V2, сколько исходного раствора взять для нужной концентрации и объёма, какой станет концентрация после разбавления раствора или до какого объёма его довести. Он показывает кратность разбавления и весь расчёт с подставленными числами.",
    },
    en: {
        title: "Dilution Calculator - C1V1 = C2V2",
        description:
            "Dilution calculator by C1V1 = C2V2: how much stock solution and solvent to take, the concentration after dilution, the final volume and the dilution factor.",
        h1: "Solution dilution calculator",
        lead: "The dilution calculator uses C1V1 = C2V2 to work out how much stock solution to take for the required concentration and volume, what the concentration becomes after dilution, or what volume to make it up to. It shows the dilution factor and the whole calculation with the numbers substituted.",
    },
};

const FAQ: Record<"ru" | "en", IFaq[]> = {
    ru: [
        {
            q: "Что означает запись «разбавление 1:10»?",
            a: "В лабораторной практике обычно так: 1 часть исходного раствора в 10 частях готового раствора, то есть 1 мл доводят до 10 мл и концентрация падает в 10 раз. Иногда 1:10 пишут в смысле «1 часть раствора и 10 частей воды» - это уже разбавление в 11 раз. Если запись в методике неоднозначна, уточняйте по итоговой концентрации.",
        },
        {
            q: "Работает ли C1V1 = C2V2 для процентных растворов?",
            a: "Для объёмных процентов (спирт) и массо-объёмных (г на 100 мл) - да, если раствор доводят до итогового объёма. Для массовой доли концентрированных кислот формула по объёмам неточна: плотность 96 % серной кислоты около 1,84 г/мл, а разбавленной - близка к 1. Считайте по массам: m1 · w1 = m2 · w2 и переводите массу в объём через плотность.",
        },
        {
            q: "Почему нельзя просто добавить к аликвоте объём V2 воды?",
            a: "Тогда итоговый объём будет V1 + V2, а не V2. Если к 10 мл 1 М раствора прилить 100 мл воды, получится 0,091 М вместо 0,1 М - ошибка 9 %. Аликвоту доводят растворителем до V2, а не смешивают с V2.",
        },
        {
            q: "Можно ли разбавлять мерным цилиндром?",
            a: "Для ориентировочных растворов - да: моющих, промывочных, буферов для грубых работ. Для стандартов и растворов для количественного анализа отмеряйте аликвоту пипеткой и доводите до метки в мерной колбе класса А, у цилиндра погрешность в несколько раз выше.",
        },
        {
            q: "Если C1 и C2 в разных единицах?",
            a: "Сначала переведите обе концентрации в одну единицу, например обе в моль/л или обе в мг/л. Формула не зависит от того, какую единицу выбрать, но она должна быть одинаковой с обеих сторон. Для перевода процентов в моль/л понадобятся плотность и молярная масса.",
        },
    ],
    en: [
        {
            q: "What does «1:10 dilution» mean?",
            a: "In lab practice usually 1 part of stock in 10 parts of final solution: 1 mL made up to 10 mL, so the concentration drops 10 times. Sometimes 1:10 is written to mean 1 part of solution plus 10 parts of water, which is an 11-fold dilution. If a method is ambiguous, check against the final concentration.",
        },
        {
            q: "Does C1V1 = C2V2 work for percent solutions?",
            a: "For volume percent (ethanol) and weight/volume percent (g per 100 mL), yes, when the solution is made up to the final volume. For the mass fraction of concentrated acids the volume form is inaccurate: 96 % sulfuric acid has a density of about 1.84 g/mL, a dilute one close to 1. Calculate by mass, m1 · w1 = m2 · w2, and convert mass to volume through the density.",
        },
        {
            q: "Why not just add V2 of water to the aliquot?",
            a: "The final volume would then be V1 + V2, not V2. 10 mL of 1 M solution plus 100 mL of water gives 0.091 M instead of 0.1 M, a 9 % error. Make the aliquot up to V2 rather than mixing it with V2.",
        },
        {
            q: "Can I dilute with a measuring cylinder?",
            a: "For approximate solutions, yes: cleaning, rinsing, rough buffers. For standards and solutions for quantitative analysis, measure the aliquot with a pipette and make up to the mark in a class A volumetric flask; a cylinder's error is several times higher.",
        },
        {
            q: "What if C1 and C2 are in different units?",
            a: "Convert both to the same unit first, for example both to mol/L or both to mg/L. The formula does not care which unit you choose, but it must be the same on both sides. Converting percent to mol/L needs the density and the molar mass.",
        },
    ],
};

export default async function DilutionPage() {
    const locale = await getLocaleTs();
    const en = locale === "en";
    const m = en ? META.en : META.ru;
    return (
        <CalcPage
            locale={locale}
            slug={SLUG}
            h1={m.h1}
            lead={m.lead}
            calculator={<DilutionCalc locale={locale} />}
            article={en ? <ArticleEn /> : <ArticleRu />}
            faq={en ? FAQ.en : FAQ.ru}
        />
    );
}

function ArticleRu() {
    return (
        <>
            <h2>Как пользоваться калькулятором</h2>
            <p>Выберите, что нужно найти, и заполните остальные поля. Десятичный разделитель - запятая или точка.</p>
            <ul>
                <li>
                    <strong>Сколько взять исходного (V1)</strong> - объём концентрированного раствора, который нужно отмерить, чтобы получить раствор заданной концентрации и объёма. Калькулятор подскажет и примерный объём растворителя.
                </li>
                <li>
                    <strong>Концентрация после разбавления (C2)</strong> - какой станет концентрация, если известный объём раствора довести до нового объёма.
                </li>
                <li>
                    <strong>Итоговый объём (V2)</strong> - до какого объёма довести имеющуюся аликвоту, чтобы получить нужную концентрацию.
                </li>
            </ul>
            <p>
                Единица концентрации может быть любой - моль/л, %, мг/л, мкг/мл, - но одной и той же для C1 и C2: формула работает с их отношением. Объёмы вводятся в литрах, миллилитрах или микролитрах, их можно задавать в разных единицах. Если раствор нужно приготовить из навески, а не из концентрата, воспользуйтесь{" "}
                <Link href="/kalkulyatory/molyarnost/">калькулятором молярности</Link>.
            </p>

            <h2>Формула разбавления C1V1 = C2V2</h2>
            <p>При разбавлении количество растворённого вещества не меняется - меняется только объём, в котором оно распределено. Поэтому произведение концентрации на объём до и после разбавления одинаково:</p>
            <p className="formula">C1 · V1 = C2 · V2</p>
            <p>Здесь C1 и V1 - концентрация и объём взятого исходного раствора, C2 и V2 - концентрация и объём готового раствора. Отсюда объём исходного раствора:</p>
            <p className="formula">V1 = C2 · V2 / C1</p>
            <p>Отношение C1 / C2 = V2 / V1 называют кратностью разбавления. Кратность 10 записывают как «разбавление 1:10»: 1 часть исходного раствора в 10 частях готового.</p>

            <h2>Пример расчёта</h2>
            <p>Нужно 250 мл 0,1 М соляной кислоты, есть 1 М раствор.</p>
            <ol>
                <li>V1 = 0,1 · 250 / 1 = 25 мл исходного раствора.</li>
                <li>Кратность разбавления: 1 / 0,1 = 10, то есть 1:10.</li>
                <li>Растворителя понадобится около 250 - 25 = 225 мл, но точный объём задаёт метка колбы.</li>
            </ol>
            <p>
                Второй пример - 100 мл 70 % спирта из 96 %: V1 = 70 · 100 / 96 = 72,9 мл. Если смешать 72,9 мл спирта с 27,1 мл воды, раствора получится меньше 100 мл: при смешивании спирта с водой объём сжимается. Поэтому спирт доводят водой до метки, а не отмеряют воду отдельно. Больше практических случаев - в статье{" "}
                <Link href="/blog/kak-razbavit-rastvor-do-nuzhnoy-kontsentratsii/">как разбавить раствор до нужной концентрации</Link>.
            </p>

            <h2>Как разбавить раствор пипеткой и мерной колбой</h2>
            <ol>
                <li>Подберите мерную колбу на объём V2 и пипетку на объём V1. Если V1 получился неудобным, например 13,7 мл, измените V2 так, чтобы аликвота пришлась на стандартную пипетку.</li>
                <li>
                    Налейте в колбу примерно половину объёма растворителя. Отберите аликвоту{" "}
                    <Link href="/blog/kak-vybrat-pipetku-dlya-laboratorii/">пипеткой</Link>, предварительно ополоснув её небольшой порцией исходного раствора.
                </li>
                <li>Перенесите аликвоту в колбу, касаясь кончиком пипетки стенки. Последнюю каплю в носике не выдувают, если на пипетке нет такой отметки.</li>
                <li>Перемешайте, дайте раствору принять комнатную температуру и доведите растворителем до метки по нижнему краю мениска.</li>
                <li>Закройте колбу пробкой и перемешайте, переворачивая её 10-15 раз.</li>
            </ol>
            <p>
                Для точных разбавлений берите мерные колбы и пипетки класса А - их можно подобрать в разделе{" "}
                <Link href="/categories/131-laboratornaia-posuda/">лабораторная посуда</Link>.
            </p>

            <h2>Кислоту в воду, а не воду в кислоту</h2>
            <p>
                Концентрированные кислоты, прежде всего серную, разбавляют только так: <strong>кислоту льют в воду</strong> тонкой струйкой при перемешивании. Разбавление сопровождается сильным нагревом, и если налить воду в кислоту, первые порции воды вскипают на поверхности и выбрасывают брызги кислоты. Работайте в вытяжном шкафу, в очках и перчатках, используйте термостойкую посуду. В мерную колбу сначала наливают воду, затем вносят кислоту, охлаждают раствор до комнатной температуры и только потом доводят до метки. То же правило относится к концентрированным щелочам.
            </p>

            <h2>Серийное разбавление</h2>
            <p>
                Если кратность больше 100, разбавлять в одну ступень неудобно и неточно: чтобы получить 1 мг/л из стандарта 1000 мг/л в колбе на 100 мл, нужно отмерить всего 0,1 мл. Надёжнее сделать две ступени: 10 мл стандарта довести до 100 мл (100 мг/л), затем 1 мл этого раствора довести до 100 мл (1 мг/л). Общая кратность равна произведению кратностей ступеней: 10 · 100 = 1000.
            </p>
            <p>
                Так же готовят серии для градуировочного графика: 1000 → 100 → 10 → 1 мг/л, каждый раз 10 мл предыдущего раствора доводят до 100 мл. Погрешности ступеней складываются, поэтому каждую ступень выполняйте посудой класса А, а промежуточные растворы с низкой концентрацией готовьте в день работы.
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
                            <td>К аликвоте прилили объём V2 растворителя</td>
                            <td>Концентрация ниже расчётной: 10 мл + 100 мл дают 1:11 вместо 1:10</td>
                            <td>Доводите до метки в мерной колбе</td>
                        </tr>
                        <tr>
                            <td>Воду налили в концентрированную кислоту</td>
                            <td>Вскипание и выброс кислоты, ожоги</td>
                            <td>Всегда кислоту в воду, медленно и при перемешивании</td>
                        </tr>
                        <tr>
                            <td>C1 и C2 в разных единицах</td>
                            <td>Ошибка в 10, 1000 раз и больше</td>
                            <td>Переведите обе концентрации в одну единицу</td>
                        </tr>
                        <tr>
                            <td>Массовая доля концентрированной кислоты подставлена как объёмная</td>
                            <td>Концентрация заметно отличается от расчётной</td>
                            <td>Считайте по массам с учётом плотности</td>
                        </tr>
                        <tr>
                            <td>Большая кратность в одну ступень</td>
                            <td>Аликвота в десятые доли миллилитра, большая относительная погрешность</td>
                            <td>Разбавляйте в две-три ступени</td>
                        </tr>
                        <tr>
                            <td>Довели до метки тёплый раствор</td>
                            <td>После остывания объём меньше, концентрация выше</td>
                            <td>Охладите до 20 °C, затем доводите</td>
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
            <h2>How to use the calculator</h2>
            <p>Choose what to find and fill in the other fields. A comma or a point works as the decimal separator.</p>
            <ul>
                <li>
                    <strong>How much stock to take (V1)</strong> - the volume of concentrated solution to measure out for a solution of a given concentration and volume, plus the approximate solvent volume.
                </li>
                <li>
                    <strong>Concentration after dilution (C2)</strong> - the concentration when a known volume of solution is made up to a new volume.
                </li>
                <li>
                    <strong>Final volume (V2)</strong> - what volume to make an aliquot up to for the required concentration.
                </li>
            </ul>
            <p>
                The concentration unit can be anything - mol/L, %, mg/L, µg/mL - but the same for C1 and C2: the formula works with their ratio. Volumes can be entered in litres, millilitres or microlitres, each in its own unit. To make a solution from a weighed solid rather than a stock, use the{" "}
                <Link href="/kalkulyatory/molyarnost/">molarity calculator</Link>.
            </p>

            <h2>The dilution formula C1V1 = C2V2</h2>
            <p>Dilution does not change the amount of dissolved substance, only the volume it is spread through. So concentration times volume is the same before and after:</p>
            <p className="formula">C1 · V1 = C2 · V2</p>
            <p>C1 and V1 are the concentration and volume of the stock taken, C2 and V2 those of the final solution. The stock volume is:</p>
            <p className="formula">V1 = C2 · V2 / C1</p>
            <p>The ratio C1 / C2 = V2 / V1 is the dilution factor. A factor of 10 is written as a 1:10 dilution: 1 part of stock in 10 parts of final solution.</p>

            <h2>Worked example</h2>
            <p>You need 250 mL of 0.1 M hydrochloric acid from a 1 M solution.</p>
            <ol>
                <li>V1 = 0.1 · 250 / 1 = 25 mL of stock.</li>
                <li>Dilution factor: 1 / 0.1 = 10, a 1:10 dilution.</li>
                <li>About 250 - 25 = 225 mL of solvent, but the flask mark sets the exact volume.</li>
            </ol>
            <p>Another case - 100 mL of 70 % ethanol from 96 %: V1 = 70 · 100 / 96 = 72.9 mL. Mixing 72.9 mL of ethanol with 27.1 mL of water gives less than 100 mL, because the volume contracts on mixing. So make the ethanol up to the mark rather than measuring the water separately.</p>

            <h2>How to dilute with a pipette and a volumetric flask</h2>
            <ol>
                <li>Pick a volumetric flask for V2 and a pipette for V1. If V1 is awkward, say 13.7 mL, change V2 so the aliquot fits a standard pipette.</li>
                <li>Fill the flask about halfway with solvent. Take the aliquot with a pipette rinsed first with a little of the stock.</li>
                <li>Deliver the aliquot into the flask with the tip touching the wall. Do not blow out the last drop unless the pipette is marked for it.</li>
                <li>Mix, let the solution reach room temperature and make up to the mark at the bottom of the meniscus.</li>
                <li>Stopper the flask and mix by inverting it 10-15 times.</li>
            </ol>
            <p>
                For accurate dilutions use class A volumetric flasks and pipettes from the <Link href="/categories/131-laboratornaia-posuda/">laboratory glassware</Link> section.
            </p>

            <h2>Acid into water, never water into acid</h2>
            <p>
                Concentrated acids, sulfuric acid above all, are diluted only one way: <strong>pour the acid into the water</strong> in a thin stream while stirring. Dilution releases a lot of heat, and water poured onto acid boils at the surface and spits acid. Work in a fume hood with goggles and gloves and use heat-resistant glassware. In a volumetric flask put the water in first, add the acid, cool to room temperature and only then make up to the mark. The same applies to concentrated alkalis.
            </p>

            <h2>Serial dilution</h2>
            <p>
                Above a factor of about 100 a single step is awkward and inaccurate: 1 mg/L from a 1000 mg/L standard in a 100 mL flask needs just 0.1 mL. Two steps are more reliable: make 10 mL of standard up to 100 mL (100 mg/L), then 1 mL of that up to 100 mL (1 mg/L). The overall factor is the product of the steps: 10 · 100 = 1000.
            </p>
            <p>
                Calibration series are made the same way: 1000 → 100 → 10 → 1 mg/L, each time 10 mL of the previous solution made up to 100 mL. Errors add up across steps, so do each step with class A glassware and make low-concentration intermediates on the day of use.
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
                            <td>V2 of solvent added to the aliquot</td>
                            <td>Concentration too low: 10 mL + 100 mL is 1:11, not 1:10</td>
                            <td>Make up to the mark in a volumetric flask</td>
                        </tr>
                        <tr>
                            <td>Water poured into concentrated acid</td>
                            <td>Boiling and spitting acid, burns</td>
                            <td>Always acid into water, slowly, while stirring</td>
                        </tr>
                        <tr>
                            <td>C1 and C2 in different units</td>
                            <td>An error of 10, 1000 times or more</td>
                            <td>Convert both concentrations to one unit</td>
                        </tr>
                        <tr>
                            <td>Mass percent of a concentrated acid used as volume percent</td>
                            <td>Concentration noticeably off</td>
                            <td>Calculate by mass using the density</td>
                        </tr>
                        <tr>
                            <td>A large factor in one step</td>
                            <td>An aliquot of tenths of a millilitre, high relative error</td>
                            <td>Dilute in two or three steps</td>
                        </tr>
                        <tr>
                            <td>Warm solution made up to the mark</td>
                            <td>Volume shrinks on cooling, concentration too high</td>
                            <td>Cool to 20 °C, then make up</td>
                        </tr>
                    </tbody>
                </table>
            </div>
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
