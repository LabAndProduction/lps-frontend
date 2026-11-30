import { seoMeta } from "@webnumseoagent/next";
import { Metadata } from "next";
import { Link } from "@/i18n/routing";
import CalcPage, { IFaq } from "@/components/calculators/CalcPage";
import MinWeightCalc from "@/components/calculators/MinWeightCalc";
import { absoluteUrl, pageAlternates, samePaths } from "@/lib/seo";
import { calcPath } from "@/lib/calculators";
import { getLocaleTs } from "@/utils/getLocaleTs";

const SLUG = "minimalnaya-naveska";
const PATH = calcPath(SLUG);

const META = {
    ru: {
        title: "Минимальная навеска весов - Калькулятор USP 41",
        description:
            "Минимальная навеска весов по USP 41: калькулятор по стандартному отклонению и дискретности или по серии из 10 взвешиваний, с коэффициентом запаса.",
        h1: "Калькулятор минимальной навески весов",
        lead: "Минимальная навеска весов - самая маленькая масса, которую можно взвесить с допустимой относительной погрешностью. Калькулятор минимальной навески считает её по правилу USP 41 из стандартного отклонения повторяемости и дискретности весов или прямо по серии из 10 взвешиваний и показывает весь расчёт.",
    },
    en: {
        title: "Minimum Weight Calculator - USP 41 Balance",
        description:
            "Balance minimum weight calculator by USP 41: from the repeatability standard deviation and readability or from a series of 10 weighings, with a safety factor.",
        h1: "Balance minimum weight calculator",
        lead: "The minimum weight of a balance is the smallest mass that can be weighed within the permitted relative error. The calculator finds it by the USP 41 rule from the repeatability standard deviation and the readability, or straight from a series of 10 weighings, and shows the whole calculation.",
    },
};

const FAQ: Record<"ru" | "en", IFaq[]> = {
    ru: [
        {
            q: "Что такое минимальная навеска весов?",
            a: "Это наименьшая масса нетто, при которой относительная погрешность взвешивания из-за повторяемости весов не превышает допустимой. По USP 41 предел - 0,10 %, поэтому минимальная навеска равна 2000 стандартным отклонениям повторяемости.",
        },
        {
            q: "Почему при маленьком s калькулятор берёт 0,41 · d?",
            a: "Весы округляют показания до дискретности d, и стандартное отклонение по 10 взвешиваниям может получиться очень маленьким или даже нулевым. Чтобы минимальная навеска не оказалась нереально низкой, USP требует брать s не меньше 0,41 · d. Для весов с d = 0,1 мг это даёт нижнюю границу 82 мг.",
        },
        {
            q: "Совпадает ли минимальная навеска с минимальной нагрузкой на шильдике?",
            a: "Нет. Минимальная нагрузка (Min) - метрологическая характеристика модели, она задаётся через поверочный интервал и не зависит от того, где стоят весы. Минимальная навеска определяется на месте установки по реальной повторяемости, поэтому её нужно измерять, а не брать из паспорта.",
        },
        {
            q: "Как часто нужно определять минимальную навеску?",
            a: "При установке весов, после переноса на другое место или ремонта и затем при каждой плановой калибровке. Если весы стоят в проблемном месте (вытяжной шкаф, рядом дверь или кондиционер), проверку делают чаще.",
        },
        {
            q: "Можно ли использовать этот расчёт не в фармацевтике?",
            a: "Да. Принцип тот же для любой лаборатории: задайте свой допустимый предел относительной погрешности. При пределе 1 % и s = 0,08 мг минимальная навеска будет 16 мг вместо 160 мг при 0,10 %.",
        },
    ],
    en: [
        {
            q: "What is the minimum weight of a balance?",
            a: "It is the smallest net mass at which the relative weighing error due to balance repeatability stays within the limit. USP 41 sets the limit at 0.10 %, so the minimum weight equals 2000 repeatability standard deviations.",
        },
        {
            q: "Why does the calculator use 0.41 · d when s is small?",
            a: "The balance rounds readings to its readability d, so the standard deviation of 10 weighings can come out very small or even zero. To keep the minimum weight realistic, USP requires s to be taken as at least 0.41 · d. For a balance with d = 0.1 mg this gives a floor of 82 mg.",
        },
        {
            q: "Is the minimum weight the same as the minimum load on the nameplate?",
            a: "No. The minimum load (Min) is a metrological property of the model, defined through the verification interval and independent of where the balance stands. The minimum weight is determined at the place of use from the actual repeatability, so it has to be measured, not taken from the datasheet.",
        },
        {
            q: "How often should the minimum weight be determined?",
            a: "When the balance is installed, after it is moved or repaired, and then at every scheduled calibration. If the balance stands in a difficult place (a fume hood, near a door or an air conditioner), check it more often.",
        },
        {
            q: "Can I use this outside pharmaceuticals?",
            a: "Yes. The principle is the same in any lab: set your own relative error limit. With a 1 % limit and s = 0.08 mg the minimum weight is 16 mg instead of 160 mg at 0.10 %.",
        },
    ],
};

export default async function MinWeightPage() {
    const locale = await getLocaleTs();
    const en = locale === "en";
    const m = en ? META.en : META.ru;
    return (
        <CalcPage
            locale={locale}
            slug={SLUG}
            h1={m.h1}
            lead={m.lead}
            calculator={<MinWeightCalc locale={locale} />}
            article={en ? <ArticleEn /> : <ArticleRu />}
            faq={en ? FAQ.en : FAQ.ru}
        />
    );
}

function ArticleRu() {
    return (
        <>
            <h2>Как пользоваться калькулятором</h2>
            <p>Выберите, какие данные у вас есть, и заполните поля. Единицы массы меняются в списке рядом с полем, десятичный разделитель - запятая или точка.</p>
            <ul>
                <li>
                    <strong>По s и дискретности</strong> - если стандартное отклонение повторяемости уже известно из протокола калибровки или квалификации весов.
                </li>
                <li>
                    <strong>По серии взвешиваний</strong> - вставьте 10 результатов взвешивания одной и той же гири через пробел, с новой строки или через «;». Калькулятор сам найдёт среднее и стандартное отклонение.
                </li>
            </ul>
            <p>
                Коэффициент запаса SF умножает результат: при SF = 1 навеска рассчитана ровно по критерию, на практике берут 2-3. Допустимую погрешность 0,10 % можно заменить своей, если методика не подчиняется фармакопее. Что такое минимальная навеска и откуда она берётся, подробно разобрано в статье{" "}
                <Link href="/blog/chto-takoe-minimalnaya-naveska/">что такое минимальная навеска весов</Link>.
            </p>

            <h2>Формула минимальной навески по USP 41</h2>
            <p>По USP глава 41 повторяемость весов приемлема, если удвоенное стандартное отклонение, делённое на наименьшую массу нетто, не превышает 0,10 %:</p>
            <p className="formula">2 · s / m ≤ 0,10 %</p>
            <p>Отсюда минимальная навеска:</p>
            <p className="formula">m_min = 2 · s / 0,001 = 2000 · s</p>
            <p>
                Здесь s - стандартное отклонение повторяемости, m - масса нетто навески. Если s меньше 0,41 · d, где d - дискретность весов, вместо s подставляют 0,41 · d. Поэтому у весов с d = 0,1 мг минимальная навеска по USP не может быть меньше 2000 · 0,041 мг = 82 мг, как бы хорошо они ни повторяли показания. Рабочая минимальная навеска с запасом: m = m_min · SF. Остальные требования фармакопеи к точности и поверке собраны в статье{" "}
                <Link href="/blog/trebovaniya-farmakopei-k-laboratornym-vesam/">требования фармакопеи к лабораторным весам</Link>.
            </p>

            <h2>Пример расчёта</h2>
            <p>Аналитические весы с дискретностью d = 0,1 мг, по протоколу калибровки s = 0,08 мг.</p>
            <ol>
                <li>Проверяем нижнюю границу: 0,41 · 0,1 = 0,041 мг. Это меньше 0,08 мг, значит, в расчёт идёт s.</li>
                <li>Минимальная навеска: m_min = 2000 · 0,08 мг = 160 мг.</li>
                <li>С коэффициентом запаса 2: 160 · 2 = 320 мг. Навески меньше 320 мг на этих весах лаборатория не берёт.</li>
            </ol>
            <p>
                Тот же расчёт по серии: гирю около 200 мг взвесили 10 раз и получили 0,2000; 0,2001; 0,1999; 0,2002; 0,2000; 0,2001; 0,1999; 0,2000; 0,2002; 0,2001 г. Среднее - 200,05 мг, стандартное отклонение (n - 1) - 0,108 мг, минимальная навеска - 2000 · 0,108 = 216 мг.
            </p>

            <h2>Как измерить стандартное отклонение</h2>
            <ol>
                <li>Включите весы заранее, чтобы они прогрелись, выставьте по уровню и выполните внутреннюю калибровку.</li>
                <li>Возьмите небольшую гирю или стабильный предмет массой порядка ожидаемой минимальной навески. Калиброванная гиря для этого не обязательна, важна стабильность массы.</li>
                <li>Взвесьте её не меньше 10 раз подряд: каждый раз снимайте груз, дожидайтесь нуля и ставьте снова, в центр чашки, пинцетом.</li>
                <li>Запишите все показания и вставьте их в калькулятор в режиме «По серии взвешиваний».</li>
            </ol>
            <p>
                Проводите тест в тех условиях, в которых весы работают каждый день: с той же дверцей витрины, тем же сквозняком и той же посудой. Быструю проверку перед работой описывает статья{" "}
                <Link href="/blog/ezhednevnaya-proverka-laboratornyh-vesov/">ежедневная проверка лабораторных весов</Link>.
            </p>

            <h2>Чем минимальная навеска отличается от минимальной нагрузки</h2>
            <p>
                Минимальная нагрузка (Min) указана производителем на шильдике и в паспорте. Это метрологическая характеристика модели, связанная с поверочным интервалом, и она одинакова для всех экземпляров. Минимальная навеска зависит от того, как весы повторяют показания на конкретном столе: вибрация, потоки воздуха и статическое электричество увеличивают s, а с ним и минимальную навеску. Поэтому одна и та же модель в разных помещениях даёт разную минимальную навеску.
            </p>

            <h2>Что делать, если навески слишком маленькие</h2>
            <ul>
                <li>Увеличьте навеску и пропорционально объём раствора или аликвоту - часто это самый простой путь.</li>
                <li>Улучшите место установки: массивный стол, подальше от дверей, вентиляции и кондиционера, антистатическая обработка посуды.</li>
                <li>Взвешивайте в лёгкой посуде: масса тары не входит в навеску, но тяжёлая тара ухудшает повторяемость.</li>
                <li>
                    Перейдите на весы с меньшей дискретностью и лучшей повторяемостью - полумикро- или микровесы. Как выбрать модель под свои навески, рассказывает статья{" "}
                    <Link href="/blog/kak-vybrat-analiticheskie-vesy/">как выбрать аналитические весы</Link>, а сами весы есть в разделе{" "}
                    <Link href="/categories/122-vesoizmeritelnoe-oborudovanie/">весоизмерительное оборудование</Link>.
                </li>
            </ul>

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
                            <td>Минимальную навеску берут с шильдика</td>
                            <td>Навески меньше реального предела, погрешность выше 0,10 %</td>
                            <td>Определяйте её на месте установки по 10 взвешиваниям</td>
                        </tr>
                        <tr>
                            <td>Масса тары считается частью навески</td>
                            <td>Навеска вещества фактически меньше минимальной</td>
                            <td>Сравнивайте с минимальной навеской только массу нетто</td>
                        </tr>
                        <tr>
                            <td>Не применена нижняя граница 0,41 · d</td>
                            <td>Заниженная минимальная навеска при очень малом s</td>
                            <td>Калькулятор подставляет 0,41 · d автоматически</td>
                        </tr>
                        <tr>
                            <td>Работа ровно на границе без запаса</td>
                            <td>Небольшое ухудшение условий - и весы уже не проходят критерий</td>
                            <td>Задайте коэффициент запаса 2-3</td>
                        </tr>
                        <tr>
                            <td>Тест повторяемости проведён в идеальных условиях</td>
                            <td>Реальное s в работе больше, навеска занижена</td>
                            <td>Проверяйте в обычном режиме работы лаборатории</td>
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
            <p>Choose which data you have and fill in the fields. Mass units change in the list next to each field; a comma or a point works as the decimal separator.</p>
            <ul>
                <li>
                    <strong>From s and readability</strong> - when the repeatability standard deviation is already known from the calibration or qualification report.
                </li>
                <li>
                    <strong>From a series of weighings</strong> - paste 10 results of weighing the same weight, separated by spaces, line breaks or «;». The calculator finds the mean and the standard deviation itself.
                </li>
            </ul>
            <p>The safety factor SF multiplies the result: SF = 1 is exactly at the criterion, in practice labs use 2-3. The 0.10 % limit can be replaced with your own if the method is not under the pharmacopoeia.</p>

            <h2>USP 41 minimum weight formula</h2>
            <p>Under USP general chapter 41, balance repeatability is acceptable if twice the standard deviation divided by the smallest net weight does not exceed 0.10 %:</p>
            <p className="formula">2 · s / m ≤ 0.10 %</p>
            <p>So the minimum weight is:</p>
            <p className="formula">m_min = 2 · s / 0.001 = 2000 · s</p>
            <p>
                s is the repeatability standard deviation, m the net weight. If s is below 0.41 · d, where d is the readability, 0.41 · d is used instead. So a balance with d = 0.1 mg cannot have a USP minimum weight below 2000 · 0.041 mg = 82 mg, however well it repeats. The working minimum with a margin is m = m_min · SF.
            </p>

            <h2>Worked example</h2>
            <p>An analytical balance with readability d = 0.1 mg and s = 0.08 mg from the calibration report.</p>
            <ol>
                <li>Check the floor: 0.41 · 0.1 = 0.041 mg. That is below 0.08 mg, so s is used.</li>
                <li>Minimum weight: m_min = 2000 · 0.08 mg = 160 mg.</li>
                <li>With a safety factor of 2: 160 · 2 = 320 mg. The lab does not weigh less than 320 mg on this balance.</li>
            </ol>
            <p>
                The same from a series: a weight of about 200 mg weighed 10 times gave 0.2000, 0.2001, 0.1999, 0.2002, 0.2000, 0.2001, 0.1999, 0.2000, 0.2002, 0.2001 g. The mean is 200.05 mg, the standard deviation (n - 1) 0.108 mg, the minimum weight 2000 · 0.108 = 216 mg.
            </p>

            <h2>How to measure the standard deviation</h2>
            <ol>
                <li>Switch the balance on in advance to warm up, level it and run the internal calibration.</li>
                <li>Take a small weight or a stable object of about the expected minimum weight. It does not have to be a calibrated weight; what matters is that its mass is stable.</li>
                <li>Weigh it at least 10 times in a row: remove it each time, wait for zero and put it back in the centre of the pan with tweezers.</li>
                <li>Write down all readings and paste them into the calculator in the «From a series of weighings» mode.</li>
            </ol>
            <p>Run the test in everyday working conditions: the same draft shield door, the same air flow, the same vessels.</p>

            <h2>Minimum weight versus minimum load</h2>
            <p>
                The minimum load (Min) on the nameplate is a metrological property of the model, tied to the verification interval and the same for every unit. The minimum weight depends on how the balance repeats on a particular bench: vibration, air currents and static raise s and with it the minimum weight. The same model can have different minimum weights in different rooms.
            </p>

            <h2>What to do if your samples are too small</h2>
            <ul>
                <li>Increase the sample and scale the solution volume or aliquot accordingly - often the simplest way. The <Link href="/kalkulyatory/molyarnost/">molarity calculator</Link> helps recalculate the solution.</li>
                <li>Improve the location: a heavy bench, away from doors, ventilation and air conditioning, anti-static treatment of vessels.</li>
                <li>Weigh into light vessels, for example small weighing bottles from the <Link href="/categories/131-laboratornaia-posuda/">laboratory glassware</Link> section.</li>
                <li>
                    Move to a balance with finer readability and better repeatability - a semi-micro or micro balance from the <Link href="/categories/122-vesoizmeritelnoe-oborudovanie/">weighing equipment</Link> section.
                </li>
            </ul>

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
                            <td>Minimum weight taken from the nameplate</td>
                            <td>Samples below the real limit, error above 0.10 %</td>
                            <td>Determine it at the place of use from 10 weighings</td>
                        </tr>
                        <tr>
                            <td>Tare counted as part of the sample</td>
                            <td>The substance actually weighed is below the minimum</td>
                            <td>Compare only the net weight with the minimum weight</td>
                        </tr>
                        <tr>
                            <td>The 0.41 · d floor ignored</td>
                            <td>Minimum weight too low when s is very small</td>
                            <td>The calculator applies 0.41 · d automatically</td>
                        </tr>
                        <tr>
                            <td>Working exactly at the limit</td>
                            <td>A small change in conditions and the balance fails</td>
                            <td>Use a safety factor of 2-3</td>
                        </tr>
                        <tr>
                            <td>Repeatability tested in ideal conditions</td>
                            <td>Real s is larger, the minimum weight too low</td>
                            <td>Test in normal working conditions</td>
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
