"use client";

import { useState } from "react";
import { IUnit, ModeTabs, NumberField, ResultBox, bestUnit, fmt, parseNum } from "./fields";

/* Minimum weight of a balance by repeatability (USP general chapter 41): the balance is fit
   for a net weight m when 2 · s / m ≤ L (L = 0.10 %), so m_min = 2 · s / L = 2000 · s. If s is
   below 0.41 · d (d - scale interval), 0.41 · d is used instead. The working minimum is
   m_min · SF. s comes either straight from the user or from a series of weighings (n - 1). */

type Mode = "sd" | "series";

const MASS: IUnit[] = [
    { key: "g", label: "г", factor: 1 },
    { key: "mg", label: "мг", factor: 1e-3 },
    { key: "ug", label: "мкг", factor: 1e-6 },
];
const MASS_EN: IUnit[] = [
    { key: "g", label: "g", factor: 1 },
    { key: "mg", label: "mg", factor: 1e-3 },
    { key: "ug", label: "µg", factor: 1e-6 },
];

// Ten weighings of a 200 mg test weight on an analytical balance with d = 0.1 mg: s ≈ 0.108 mg.
const SERIES = ["0.2000", "0.2001", "0.1999", "0.2002", "0.2000", "0.2001", "0.1999", "0.2000", "0.2002", "0.2001"];

const T = {
    ru: {
        modes: [
            { key: "sd" as Mode, label: "По s и дискретности" },
            { key: "series" as Mode, label: "По серии взвешиваний" },
        ],
        modeLabel: "Исходные данные",
        s: "Стандартное отклонение повторяемости s",
        shint: "Из протокола калибровки или квалификации весов, по 10 и более взвешиваниям.",
        d: "Дискретность весов d",
        dhint: "Цена деления, с которой весы показывают массу: у аналитических весов обычно 0,1 мг.",
        series: "Результаты взвешиваний",
        seriesHint: "Не меньше 10 значений через пробел, с новой строки или через «;». Десятичный разделитель - запятая или точка.",
        seriesUnit: "Единицы результатов",
        SF: "Коэффициент запаса SF",
        SFhint: "1 - ровно по критерию. Многие лаборатории берут 2-3, чтобы учесть износ, вибрации и сквозняки.",
        L: "Допустимая относительная погрешность, %",
        Lhint: "0,10 % - требование USP. Для непредписанных методик можно задать свой предел.",
        res: "Минимальная навеска",
        empty: "Заполните поля - результат появится здесь.",
        formula: "Расчёт",
        badSeries: "Нужно хотя бы 2 числа больше нуля, разделённые пробелом, переносом строки или «;».",
        fewSeries: (n: number) => `Введено ${n} значений. USP требует не меньше 10 взвешиваний - с меньшим числом s получается ненадёжной.`,
        badL: "Допустимая погрешность должна быть больше 0 и меньше 100 %.",
        stats: (n: number, mean: string, s: string) => `n = ${n}, среднее = ${mean}, s (n - 1) = ${s}`,
        floor: (s: string, fl: string) => `s = ${s} меньше 0,41 · d = ${fl}, поэтому в расчёт берётся 0,41 · d`,
        noFloor: (s: string, fl: string) => `s = ${s} не меньше 0,41 · d = ${fl}, в расчёт берётся s`,
        conclusion: (v: string) => `Навески меньше ${v} на этих весах брать нельзя: относительная погрешность взвешивания превысит допустимую.`,
        sfNote: (v: string) => `Минимальная навеска по критерию без запаса - ${v}.`,
    },
    en: {
        modes: [
            { key: "sd" as Mode, label: "From s and readability" },
            { key: "series" as Mode, label: "From a series of weighings" },
        ],
        modeLabel: "Input data",
        s: "Repeatability standard deviation s",
        shint: "From the balance calibration or qualification report, from 10 or more weighings.",
        d: "Balance readability d",
        dhint: "The scale interval the balance displays: usually 0.1 mg on an analytical balance.",
        series: "Weighing results",
        seriesHint: "At least 10 values separated by spaces, line breaks or «;». A comma or a point works as the decimal separator.",
        seriesUnit: "Units of the results",
        SF: "Safety factor SF",
        SFhint: "1 means exactly at the limit. Many labs use 2-3 to allow for wear, vibration and draughts.",
        L: "Acceptance limit (relative error), %",
        Lhint: "0.10 % is the USP requirement. For other methods you can set your own limit.",
        res: "Minimum weight",
        empty: "Fill in the fields - the result will appear here.",
        formula: "Calculation",
        badSeries: "Enter at least 2 numbers above zero separated by spaces, line breaks or «;».",
        fewSeries: (n: number) => `${n} values entered. USP requires at least 10 weighings - fewer give an unreliable s.`,
        badL: "The acceptance limit must be above 0 and below 100 %.",
        stats: (n: number, mean: string, s: string) => `n = ${n}, mean = ${mean}, s (n - 1) = ${s}`,
        floor: (s: string, fl: string) => `s = ${s} is below 0.41 · d = ${fl}, so 0.41 · d is used`,
        noFloor: (s: string, fl: string) => `s = ${s} is not below 0.41 · d = ${fl}, so s is used`,
        conclusion: (v: string) => `Do not weigh less than ${v} on this balance: the relative weighing error would exceed the limit.`,
        sfNote: (v: string) => `Minimum weight by the criterion with no margin: ${v}.`,
    },
};

// Splits the pasted series: spaces, line breaks, tabs and «;» separate values; "," or "." is the
// decimal separator inside a value.
function parseSeries(raw: string): number[] | null {
    const parts = raw.split(/[\s;]+/).filter(Boolean);
    const nums = parts.map(parseNum);
    if (nums.length < 2 || nums.some((x) => !(x > 0))) return null;
    return nums;
}

export default function MinWeightCalc({ locale }: { locale: string }) {
    const en = locale === "en";
    const t = en ? T.en : T.ru;
    const units = en ? MASS_EN : MASS;
    const dec = (s: string) => (en ? s : s.replace(".", ","));

    const [mode, setMode] = useState<Mode>("sd");
    const [s, setS] = useState(dec("0.08"));
    const [sU, setSU] = useState("mg");
    const [d, setD] = useState(dec("0.1"));
    const [dU, setDU] = useState("mg");
    const [series, setSeries] = useState(SERIES.map(dec).join(" "));
    const [serU, setSerU] = useState("g");
    const [SF, setSF] = useState("1");
    const [L, setL] = useState(dec("0.10"));

    const factor = (key: string) => units.find((u) => u.key === key)!.factor;
    const f = (n: number) => fmt(n, locale);
    const mass = (g: number, min = 1, digits = 4) => {
        const u = bestUnit(g, units, min);
        return `${fmt(g / u.factor, locale, digits)} ${u.label}`;
    };

    const db = parseNum(d) * factor(dU); // g
    const SFv = parseNum(SF);
    const Lv = parseNum(L);
    const Lok = Lv > 0 && Lv < 100;

    let sb = NaN; // g
    let error: string | null = null;
    let warn: string | null = null;
    const pre: string[] = [];
    if (mode === "sd") {
        sb = parseNum(s) * factor(sU);
    } else {
        const vals = parseSeries(series);
        if (!vals) {
            if (series.trim()) error = t.badSeries;
        } else {
            const n = vals.length;
            const mean = vals.reduce((a, b) => a + b, 0) / n;
            const sd = Math.sqrt(vals.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1));
            sb = sd * factor(serU);
            pre.push(t.stats(n, mass(mean * factor(serU), 1, 6), sd === 0 ? "0" : mass(sb, 0.01)));
            if (n < 10) warn = t.fewSeries(n);
        }
    }
    if (!error && L.trim() && !Lok) error = t.badL;

    let result: { value: string; lines: string[]; note: string } | null = null;
    const sOk = mode === "series" ? sb >= 0 : sb > 0;
    if (!error && sOk && db > 0 && SFv > 0 && Lok) {
        const fl = 0.41 * db;
        const useFloor = sb < fl;
        const se = useFloor ? fl : sb;
        const l = Lv / 100;
        const mMin = (2 * se) / l;
        const mWork = mMin * SFv;
        const sTxt = sb === 0 ? "0" : mass(sb, 0.01);
        const lines = [
            ...pre,
            useFloor ? t.floor(sTxt, mass(fl, 0.01)) : t.noFloor(sTxt, mass(fl, 0.01)),
            `m_min = 2 · s / L = 2 · ${mass(se, 0.01)} / ${f(l)} = ${mass(mMin)}`,
        ];
        if (SFv !== 1) lines.push(`m = m_min · SF = ${mass(mMin)} · ${f(SFv)} = ${mass(mWork)}`);
        result = {
            value: mass(mWork),
            lines,
            note: t.conclusion(mass(mWork)) + (SFv !== 1 ? " " + t.sfNote(mass(mMin)) : ""),
        };
    }

    return (
        <div className="rounded-card bg-white p-5 sm:p-8 flex flex-col gap-6">
            <ModeTabs modes={t.modes} value={mode} onChange={setMode} label={t.modeLabel} />

            <div className="grid gap-5 md:grid-cols-2">
                {mode === "sd" ? (
                    <NumberField id="mw-s" label={t.s} value={s} onChange={setS} units={units} unit={sU} onUnit={setSU} hint={t.shint} />
                ) : (
                    <>
                        <div className="flex flex-col gap-1.5 md:col-span-2">
                            <label htmlFor="mw-series" className="text-sm font-medium">
                                {t.series}
                            </label>
                            <textarea
                                id="mw-series"
                                rows={4}
                                value={series}
                                onChange={(e) => setSeries(e.target.value)}
                                aria-invalid={!!error && error === t.badSeries}
                                className="!bg-white !border-gray4 min-w-0 !leading-160"
                            />
                            <p className="text-xs leading-150 text-secondary">{t.seriesHint}</p>
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="mw-series-unit" className="text-sm font-medium">
                                {t.seriesUnit}
                            </label>
                            <select id="mw-series-unit" value={serU} onChange={(e) => setSerU(e.target.value)} className="calc-select !bg-white !border-gray4 cursor-pointer">
                                {units.map((u) => (
                                    <option key={u.key} value={u.key}>
                                        {u.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </>
                )}
                <NumberField id="mw-d" label={t.d} value={d} onChange={setD} units={units} unit={dU} onUnit={setDU} hint={t.dhint} />
                <NumberField id="mw-sf" label={t.SF} value={SF} onChange={setSF} hint={t.SFhint} />
                <NumberField id="mw-l" label={t.L} value={L} onChange={setL} hint={t.Lhint} />
            </div>

            {warn && <p className="text-sm leading-150 text-secondary2">{warn}</p>}

            {result ? (
                <ResultBox label={t.res} value={result.value} note={result.note}>
                    <div className="mt-1 flex flex-col gap-1 text-sm leading-150 text-secondary2">
                        <span className="font-medium text-primary">{t.formula}</span>
                        {result.lines.map((l) => (
                            <span key={l} className="break-words">{l}</span>
                        ))}
                    </div>
                </ResultBox>
            ) : (
                <ResultBox label={t.res} value="-" note={error ?? t.empty} />
            )}
        </div>
    );
}
