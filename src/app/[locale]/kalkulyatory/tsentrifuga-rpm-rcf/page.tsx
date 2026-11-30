import { seoMeta } from "@webnumseoagent/next";
import { Metadata } from "next";
import { Link } from "@/i18n/routing";
import CalcPage, { IFaq } from "@/components/calculators/CalcPage";
import CentrifugeCalc from "@/components/calculators/CentrifugeCalc";
import { absoluteUrl, pageAlternates, samePaths } from "@/lib/seo";
import { calcPath } from "@/lib/calculators";
import { getLocaleTs } from "@/utils/getLocaleTs";

const SLUG = "tsentrifuga-rpm-rcf";
const PATH = calcPath(SLUG);

const META = {
    ru: {
        title: "Перевод об/мин в g - Калькулятор центрифуги",
        description:
            "Перевод об/мин в g и обратно по радиусу ротора: калькулятор центрифуги считает RCF, относительную центробежную силу, и показывает весь расчёт.",
        h1: "Калькулятор центрифуги - Перевод об/мин в g",
        lead: "Калькулятор центрифуги выполняет перевод об/мин в g и обратно: введите радиус ротора и скорость, чтобы узнать относительную центробежную силу (RCF), или нужную силу из протокола, чтобы узнать, сколько оборотов выставить на вашей центрифуге.",
    },
    en: {
        title: "RPM to g Converter - Centrifuge Calculator",
        description:
            "Centrifuge calculator: convert RPM to g (relative centrifugal force, RCF) and g back to RPM from the rotor radius, with the whole calculation shown.",
        h1: "Centrifuge calculator - RPM to g",
        lead: "The centrifuge calculator converts RPM to g and back: enter the rotor radius and speed to get the relative centrifugal force (RCF), or the force from your protocol to find the speed to set on your centrifuge.",
    },
};

const FAQ: Record<"ru" | "en", IFaq[]> = {
    ru: [
        {
            q: "Чем g отличается от об/мин?",
            a: "Об/мин - скорость вращения ротора, g - сила, с которой частицы прижимаются ко дну пробирки, в единицах земного ускорения. Сила зависит и от скорости, и от радиуса, поэтому одни и те же 4000 об/мин дают 1789 g на роторе с радиусом 10 см и 2683 g на роторе с радиусом 15 см.",
        },
        {
            q: "RCF и g - это одно и то же?",
            a: "Да. RCF (relative centrifugal force, относительная центробежная сила) - безразмерное число, во сколько раз сила больше силы тяжести. В протоколах её записывают как «× g»: 500 × g означает RCF = 500.",
        },
        {
            q: "Какой радиус вводить - до дна или до середины пробирки?",
            a: "Максимальный радиус rmax - от оси вращения до дна пробирки. Именно по нему производители указывают максимальную RCF ротора, и по нему же обычно пишут режимы в протоколах. Если в методике указан средний радиус rav, введите его.",
        },
        {
            q: "Почему у разных роторов одной центрифуги разная максимальная сила?",
            a: "У роторов разный радиус и разная допустимая скорость. Угловой ротор для микропробирок и бакет-ротор для пробирок на 50 мл в одной центрифуге могут давать силу, отличающуюся в несколько раз. Смотрите паспорт конкретного ротора.",
        },
        {
            q: "Можно ли увеличить время вместо силы?",
            a: "Частично: осаждение примерно определяется произведением g на время, и для осадков клеток или грубых суспензий больше времени при меньшей силе часто работает. Но для мелких частиц и разделения по плотности режим подбирают по силе, поэтому лучше выставить ту g, что указана в протоколе.",
        },
    ],
    en: [
        {
            q: "What is the difference between g and rpm?",
            a: "RPM is how fast the rotor turns; g is the force pressing particles to the tube bottom, in units of Earth's gravity. The force depends on both speed and radius, so the same 4000 rpm gives 1789 g on a 10 cm rotor and 2683 g on a 15 cm rotor.",
        },
        {
            q: "Are RCF and g the same thing?",
            a: "Yes. RCF (relative centrifugal force) is a dimensionless number: how many times the force exceeds gravity. Protocols write it as \"× g\": 500 × g means RCF = 500.",
        },
        {
            q: "Which radius should I enter?",
            a: "The maximum radius rmax, from the axis of rotation to the tube bottom. Manufacturers give the maximum RCF of a rotor at rmax, and protocols usually do too. If your method states the average radius rav, enter that instead.",
        },
        {
            q: "Why do rotors of one centrifuge have different maximum forces?",
            a: "They have different radii and different speed limits. A fixed-angle microtube rotor and a swing-bucket rotor for 50 mL tubes in the same centrifuge can differ in force several times. Check the manual of the specific rotor.",
        },
        {
            q: "Can I spin longer instead of harder?",
            a: "Partly: sedimentation roughly follows g multiplied by time, and for cell pellets or coarse suspensions a longer run at lower force often works. For small particles and density separations the regime is set by force, so it is better to use the g stated in the protocol.",
        },
    ],
};

export default async function CentrifugePage() {
    const locale = await getLocaleTs();
    const en = locale === "en";
    const m = en ? META.en : META.ru;
    return (
        <CalcPage
            locale={locale}
            slug={SLUG}
            h1={m.h1}
            lead={m.lead}
            calculator={<CentrifugeCalc locale={locale} />}
            article={en ? <ArticleEn /> : <ArticleRu />}
            faq={en ? FAQ.en : FAQ.ru}
        />
    );
}

function ArticleRu() {
    return (
        <>
            <h2>Как пользоваться калькулятором</h2>
            <p>Выберите направление расчёта и заполните поля. Радиус можно ввести в сантиметрах или миллиметрах, десятичный разделитель - запятая или точка.</p>
            <ul>
                <li>
                    <strong>об/мин → g</strong> - какую силу даёт ваша центрифуга при заданной скорости. Пригодится, чтобы записать режим в журнал или методику так, чтобы его можно было повторить на другом приборе.
                </li>
                <li>
                    <strong>g → об/мин</strong> - сколько оборотов выставить, если протокол требует, например, 500 × g. Самая частая задача при переносе методики из статьи или с другого прибора.
                </li>
            </ul>
            <p>
                Поле rmin необязательное: если ввести расстояние от оси до верха жидкости, калькулятор покажет, какая сила действует у поверхности. Многие современные центрифуги умеют сами пересчитывать об/мин в g - но только для ротора, который выбран в меню.
            </p>

            <h2>Почему протоколы указывают g, а не об/мин</h2>
            <p>
                На частицу в пробирке действует центробежная сила, и она зависит не только от скорости, но и от расстояния до оси вращения. Чем больше радиус ротора, тем больше сила при тех же оборотах. Поэтому «4000 об/мин» в методике ничего не говорит, пока не известен ротор, а «1800 × g» одинаково воспроизводится на настольной центрифуге, на напольной и на микроцентрифуге - нужно только пересчитать обороты под свой радиус.
            </p>

            <h2>Формула перевода об/мин в g</h2>
            <p className="formula">RCF = 1,118 · 10⁻⁵ · r · n²</p>
            <p>Обратный пересчёт - сколько оборотов дают нужную силу:</p>
            <p className="formula">n = √(RCF / (1,118 · 10⁻⁵ · r))</p>
            <p>
                Здесь RCF - относительная центробежная сила, в единицах g; r - радиус, см; n - скорость, об/мин. Коэффициент 1,118 · 10⁻⁵ получается из (2π / 60)² / 9,80665 / 100: перевод оборотов в минуту в радианы в секунду, деление на ускорение свободного падения и перевод сантиметров в метры. Сила растёт пропорционально квадрату скорости: вдвое больше оборотов - вчетверо больше g.
            </p>

            <h2>Примеры расчёта</h2>
            <p>
                <strong>Об/мин в g.</strong> Ротор с rmax = 10 см, скорость 4000 об/мин: RCF = 1,118 · 10⁻⁵ · 10 · 4000² = 1,118 · 10⁻⁵ · 10 · 16 000 000 = 1789 g.
            </p>
            <p>
                <strong>g в об/мин.</strong> Протокол требует 500 × g, rmax ротора - 15 см: n = √(500 / (1,118 · 10⁻⁵ · 15)) = √2 981 515 ≈ 1727 об/мин. На центрифуге выставьте ближайшее доступное значение, например 1730 об/мин.
            </p>
            <p>
                <strong>Тот же режим на другом роторе.</strong> Если на роторе с rmax = 15 см выставить те же 4000 об/мин, что в первом примере, получится 1,118 · 10⁻⁵ · 15 · 4000² = 2683 g - в полтора раза больше. Микроцентрифуга с rmax = 8,4 см на 15 000 об/мин даёт 1,118 · 10⁻⁵ · 8,4 · 15 000² ≈ 21 130 g.
            </p>

            <h2>Где взять радиус ротора</h2>
            <p>
                Нужен максимальный радиус rmax - расстояние от оси вращения до дна пробирки в рабочем положении. Его указывают в паспорте ротора или в таблице роторов в руководстве к центрифуге, часто вместе с максимальной скоростью и максимальной RCF. На многих роторах эти цифры выбиты на корпусе или крышке. У бакет-ротора rmax считают при откинутых в горизонталь стаканах, поэтому мерить линейкой неподвижный ротор бесполезно.
            </p>
            <p>
                Сила вдоль пробирки не одинакова: у дна она максимальная, у поверхности жидкости - меньше пропорционально радиусу. Если в пробирке ротора с rmax = 10 см жидкость начинается на rmin = 5 см, при 4000 об/мин у дна будет 1789 g, а у поверхности - 894 g. Протоколы почти всегда подразумевают rmax.
            </p>

            <h2>Балансировка ротора</h2>
            <p>
                Пробирки ставят строго напротив друг друга, с одинаковой массой содержимого. Если образец один, напротив ставят пробирку с водой той же массы. Разбалансировка даёт вибрацию, ускоряет износ привода и может повредить ротор, а на высоких оборотах это уже вопрос безопасности. Как уравнивать пробирки на весах и расставлять нечётное число образцов, разобрано в статье{" "}
                <Link href="/blog/kak-uravnovesit-tsentrifugu/">как уравновесить центрифугу</Link>.
            </p>
            <p>
                Надосадочную жидкость после центрифугирования удобно отбирать дозатором, не взмучивая осадок - о выборе дозатора под объёмы пробирок есть статья{" "}
                <Link href="/blog/kak-vybrat-pipetku-dlya-laboratorii/">как выбрать пипетку для лаборатории</Link>. Если осадок потом ресуспендируют и разводят, пригодится{" "}
                <Link href="/kalkulyatory/razbavlenie-rastvorov/">калькулятор разбавления растворов</Link>.
            </p>

            <h2>Типичные режимы центрифугирования</h2>
            <p>Цифры ниже - распространённые ориентиры, а не обязательные значения. Если в методике указан свой режим, следуйте методике.</p>
            <div className="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>Задача</th>
                            <th>Типичная сила</th>
                            <th>Типичное время</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Осаждение клеток животных и человека</td>
                            <td>300-500 g</td>
                            <td>5-10 мин</td>
                        </tr>
                        <tr>
                            <td>Отделение плазмы или сыворотки крови</td>
                            <td>1000-2000 g</td>
                            <td>10-15 мин</td>
                        </tr>
                        <tr>
                            <td>Осаждение бактерий</td>
                            <td>несколько тысяч g</td>
                            <td>10-20 мин</td>
                        </tr>
                        <tr>
                            <td>Осаждение нуклеиновых кислот, колонки для выделения в микроцентрифуге</td>
                            <td>10 000 g и выше, до максимума прибора 16 000-21 000 g</td>
                            <td>1-30 мин</td>
                        </tr>
                    </tbody>
                </table>
            </div>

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
                            <td>Об/мин из методики выставлены на другом роторе</td>
                            <td>Сила больше или меньше нужной, осадок рыхлый или клетки повреждены</td>
                            <td>Пересчитайте g в об/мин под свой rmax</td>
                        </tr>
                        <tr>
                            <td>Радиус введён в миллиметрах как сантиметры</td>
                            <td>Ошибка в силе в 10 раз</td>
                            <td>Выберите единицу в списке у поля радиуса</td>
                        </tr>
                        <tr>
                            <td>Радиус измерен линейкой по ротору</td>
                            <td>Неверная сила, особенно у бакет-роторов</td>
                            <td>Берите rmax из паспорта ротора</td>
                        </tr>
                        <tr>
                            <td>Превышена допустимая скорость ротора или адаптера</td>
                            <td>Разрушение пробирок, повреждение ротора</td>
                            <td>Сверяйте результат с максимумом из паспорта ротора и пробирок</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <p>
                Центрифуги и другое оборудование для повседневной работы - в разделе{" "}
                <Link href="/categories/117-obshhelaboratornoe-oborudovanie/">общелабораторное оборудование</Link>.
            </p>
        </>
    );
}

function ArticleEn() {
    return (
        <>
            <h2>How to use the calculator</h2>
            <p>Choose the direction and fill in the fields. The radius can be in centimetres or millimetres; a comma or a point works as the decimal separator.</p>
            <ul>
                <li>
                    <strong>RPM → g</strong> - the force your centrifuge gives at a given speed. Useful for writing the regime into a method so it can be repeated on another instrument.
                </li>
                <li>
                    <strong>g → RPM</strong> - the speed to set when a protocol asks for, say, 500 × g. The most common task when moving a method from a paper or another instrument.
                </li>
            </ul>
            <p>The rmin field is optional: enter the distance from the axis to the liquid surface and the calculator shows the force at the top of the tube.</p>

            <h2>Why protocols give g, not rpm</h2>
            <p>
                The force on a particle depends on both speed and distance from the axis. The larger the rotor radius, the higher the force at the same speed. So &quot;4000 rpm&quot; means nothing until the rotor is known, while &quot;1800 × g&quot; is reproducible on a benchtop, floor-standing or micro centrifuge once you convert the speed for your radius.
            </p>

            <h2>RPM to g formula</h2>
            <p className="formula">RCF = 1.118 · 10⁻⁵ · r · n²</p>
            <p className="formula">n = √(RCF / (1.118 · 10⁻⁵ · r))</p>
            <p>
                RCF is the relative centrifugal force in units of g; r the radius, cm; n the speed, rpm. The constant 1.118 · 10⁻⁵ is (2π / 60)² / 9.80665 / 100: rpm to radians per second, divided by standard gravity, centimetres to metres. The force grows with the square of speed: twice the rpm gives four times the g.
            </p>

            <h2>Worked examples</h2>
            <p>
                <strong>RPM to g.</strong> Rotor rmax = 10 cm at 4000 rpm: RCF = 1.118 · 10⁻⁵ · 10 · 4000² = 1789 g.
            </p>
            <p>
                <strong>g to RPM.</strong> The protocol needs 500 × g, rotor rmax = 15 cm: n = √(500 / (1.118 · 10⁻⁵ · 15)) ≈ 1727 rpm; set the nearest available value, e.g. 1730 rpm.
            </p>
            <p>
                <strong>Same speed, different rotor.</strong> 4000 rpm on a 15 cm rotor gives 2683 g, one and a half times more. A microcentrifuge with rmax = 8.4 cm at 15,000 rpm gives about 21,130 g.
            </p>

            <h2>Where to find the rotor radius</h2>
            <p>
                Use the maximum radius rmax, from the axis to the tube bottom in the running position. It is in the rotor manual or the rotor table of the centrifuge manual, often with the maximum speed and RCF, and is frequently marked on the rotor itself. For a swing-bucket rotor rmax is taken with the buckets horizontal, so measuring a stationary rotor with a ruler does not work. The force is lower near the liquid surface: with rmin = 5 cm and rmax = 10 cm at 4000 rpm it is 894 g at the top and 1789 g at the bottom.
            </p>

            <h2>Balancing the rotor</h2>
            <p>
                Place tubes directly opposite each other with equal mass of contents; for a single sample, balance it with a tube of water of the same mass. Imbalance causes vibration, wears the drive and can damage the rotor. If you resuspend and dilute a pellet afterwards, the{" "}
                <Link href="/kalkulyatory/razbavlenie-rastvorov/">dilution calculator</Link> will help.
            </p>

            <h2>Typical centrifugation regimes</h2>
            <p>These are common reference values, not requirements; if your method states a regime, follow the method.</p>
            <div className="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>Task</th>
                            <th>Typical force</th>
                            <th>Typical time</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Pelleting animal and human cells</td>
                            <td>300-500 g</td>
                            <td>5-10 min</td>
                        </tr>
                        <tr>
                            <td>Separating blood plasma or serum</td>
                            <td>1000-2000 g</td>
                            <td>10-15 min</td>
                        </tr>
                        <tr>
                            <td>Pelleting bacteria</td>
                            <td>several thousand g</td>
                            <td>10-20 min</td>
                        </tr>
                        <tr>
                            <td>Nucleic acid precipitation, spin columns in a microcentrifuge</td>
                            <td>10,000 g and up, to the instrument maximum of 16,000-21,000 g</td>
                            <td>1-30 min</td>
                        </tr>
                    </tbody>
                </table>
            </div>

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
                            <td>RPM from a method used on a different rotor</td>
                            <td>Too much or too little force: loose pellet or damaged cells</td>
                            <td>Convert g to rpm for your rmax</td>
                        </tr>
                        <tr>
                            <td>Radius in millimetres entered as centimetres</td>
                            <td>Force off by 10 times</td>
                            <td>Pick the unit in the list by the radius field</td>
                        </tr>
                        <tr>
                            <td>Rated speed of the rotor or adapter exceeded</td>
                            <td>Broken tubes, damaged rotor</td>
                            <td>Check the result against the rotor and tube limits</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <p>
                Centrifuges and other everyday instruments are in the{" "}
                <Link href="/categories/117-obshhelaboratornoe-oborudovanie/">general laboratory equipment</Link> section. To prepare the solutions you spin, use the{" "}
                <Link href="/kalkulyatory/molyarnost/">molarity calculator</Link>.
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
