"use client";

import { useState } from "react";
import { IUnit, ModeTabs, NumberField, ResultBox, bestUnit, fmt, parseNum } from "./fields";

/* Dilution by C1V1 = C2V2: the volume of stock to take (V1), the concentration after diluting
   (C2) or the final volume (V2). The concentration unit is only a label - the same on both
   sides, it cancels out; volumes have real units. */

type Mode = "v1" | "c2" | "v2";

// Label only: C1 and C2 share one unit, so no conversion is needed.
const CONC: IUnit[] = [
    { key: "M", label: "моль/л", factor: 1 },
    { key: "mM", label: "ммоль/л", factor: 1 },
    { key: "pct", label: "%", factor: 1 },
    { key: "gL", label: "г/л", factor: 1 },
    { key: "mgL", label: "мг/л", factor: 1 },
    { key: "mgmL", label: "мг/мл", factor: 1 },
    { key: "ugmL", label: "мкг/мл", factor: 1 },
    { key: "N", label: "н. (экв/л)", factor: 1 },
];
const CONC_EN: IUnit[] = [
    { key: "M", label: "mol/L", factor: 1 },
    { key: "mM", label: "mmol/L", factor: 1 },
    { key: "pct", label: "%", factor: 1 },
    { key: "gL", label: "g/L", factor: 1 },
    { key: "mgL", label: "mg/L", factor: 1 },
    { key: "mgmL", label: "mg/mL", factor: 1 },
    { key: "ugmL", label: "µg/mL", factor: 1 },
    { key: "N", label: "N (eq/L)", factor: 1 },
];
// Base unit: mL.
const VOL: IUnit[] = [
    { key: "L", label: "л", factor: 1000 },
    { key: "mL", label: "мл", factor: 1 },
    { key: "uL", label: "мкл", factor: 1e-3 },
];
const VOL_EN: IUnit[] = [
    { key: "L", label: "L", factor: 1000 },
    { key: "mL", label: "mL", factor: 1 },
    { key: "uL", label: "µL", factor: 1e-3 },
];

const T = {
    ru: {
        modes: [
            { key: "v1" as Mode, label: "Сколько взять исходного (V1)" },
            { key: "c2" as Mode, label: "Концентрация после разбавления (C2)" },
            { key: "v2" as Mode, label: "Итоговый объём (V2)" },
        ],
        modeLabel: "Что рассчитать",
        C1: "Концентрация исходного раствора C1",
        C1hint: "Единица одна для C1 и C2 - выберите её в списке у любого из полей.",
        C2: "Нужная концентрация C2",
        V1: "Объём исходного раствора V1",
        V2: "Итоговый объём V2",
        V2hint: "Объём готового раствора, до которого доводят в мерной колбе.",
        res: { v1: "Возьмите исходного раствора", c2: "Концентрация после разбавления", v2: "Итоговый объём раствора" },
        empty: "Заполните поля - результат появится здесь.",
        lessC: "C2 должна быть меньше C1: разбавлением концентрацию можно только снизить.",
        lessV: "V2 должен быть больше V1: итоговый объём включает взятый исходный раствор.",
        formula: "Расчёт",
        take: (v1: string, v2: string) => `Возьмите ${v1} исходного раствора и доведите растворителем до ${v2}.`,
        solvent: (s: string) => `Растворителя примерно ${s} - это ориентир: объёмы при смешивании складываются не точно, поэтому доводите до метки в мерной колбе.`,
        addTo: (v1: string, v2: string) => `${v1} исходного раствора доведите растворителем до ${v2}.`,
        factor: "Кратность разбавления",
        serial: "Кратность больше 100 - точнее разбавлять в две ступени (серийное разбавление), см. ниже под калькулятором.",
        tiny: "Объём аликвоты меньше 0,1 мл трудно отмерить точно - увеличьте V2 или разбавьте в две ступени.",
    },
    en: {
        modes: [
            { key: "v1" as Mode, label: "How much stock to take (V1)" },
            { key: "c2" as Mode, label: "Concentration after dilution (C2)" },
            { key: "v2" as Mode, label: "Final volume (V2)" },
        ],
        modeLabel: "What to calculate",
        C1: "Stock concentration C1",
        C1hint: "C1 and C2 share one unit - pick it in the list by either field.",
        C2: "Target concentration C2",
        V1: "Stock volume V1",
        V2: "Final volume V2",
        V2hint: "The volume of the finished solution, made up to the mark in a volumetric flask.",
        res: { v1: "Take of the stock solution", c2: "Concentration after dilution", v2: "Final solution volume" },
        empty: "Fill in the fields - the result will appear here.",
        lessC: "C2 must be lower than C1: dilution can only lower the concentration.",
        lessV: "V2 must be larger than V1: the final volume includes the stock taken.",
        formula: "Calculation",
        take: (v1: string, v2: string) => `Take ${v1} of the stock solution and make up to ${v2} with solvent.`,
        solvent: (s: string) => `About ${s} of solvent - a guide only: volumes do not add up exactly on mixing, so make up to the mark in a volumetric flask.`,
        addTo: (v1: string, v2: string) => `Make ${v1} of the stock solution up to ${v2} with solvent.`,
        factor: "Dilution factor",
        serial: "The factor is above 100 - two steps (serial dilution) are more accurate, see below the calculator.",
        tiny: "An aliquot under 0.1 mL is hard to measure accurately - increase V2 or dilute in two steps.",
    },
};

export default function DilutionCalc({ locale }: { locale: string }) {
    const en = locale === "en";
    const t = en ? T.en : T.ru;
    const units = { C: en ? CONC_EN : CONC, V: en ? VOL_EN : VOL };

    const [mode, setMode] = useState<Mode>("v1");
    const [cU, setCU] = useState("M");
    const [C1, setC1] = useState("1");
    const [C2, setC2] = useState(en ? "0.1" : "0,1");
    const [V1, setV1] = useState("10");
    const [v1U, setV1U] = useState("mL");
    const [V2, setV2] = useState("100");
    const [v2U, setV2U] = useState("mL");

    const unit = (list: IUnit[], key: string) => list.find((u) => u.key === key)!;
    const cl = unit(units.C, cU).label;
    const u1 = unit(units.V, v1U);
    const u2 = unit(units.V, v2U);
    const c1 = parseNum(C1);
    const c2 = parseNum(C2);
    const v1 = parseNum(V1) * u1.factor; // mL
    const v2 = parseNum(V2) * u2.factor; // mL
    const ok = (...xs: number[]) => xs.every((x) => Number.isFinite(x) && x > 0);

    const f = (n: number) => fmt(n, locale);
    const vol = (ml: number) => {
        const u = bestUnit(ml, units.V, 1);
        return `${f(ml / u.factor)} ${u.label}`;
    };
    const ratio = (k: number) => `${f(k)} (${en ? "dilution" : "разбавление"} 1:${f(k)})`;

    let result: { value: string; note: string; lines: string[]; warn: string[] } | null = null;
    let error = "";

    if (mode === "v1" && ok(c1, c2, v2)) {
        if (c2 >= c1) error = t.lessC;
        else {
            const r = (c2 * v2) / c1;
            const k = c1 / c2;
            result = {
                value: vol(r),
                note: t.take(vol(r), vol(v2)),
                lines: [
                    `V1 = C2 · V2 / C1 = ${f(c2)} · ${f(v2 / u2.factor)} ${u2.label} / ${f(c1)} = ${f(r / u2.factor)} ${u2.label}`,
                    t.solvent(`V2 - V1 ≈ ${vol(v2 - r)}`),
                    `${t.factor}: C1 / C2 = ${ratio(k)}`,
                ],
                warn: [k > 100 ? t.serial : "", r < 0.1 ? t.tiny : ""].filter(Boolean),
            };
        }
    } else if (mode === "c2" && ok(c1, v1, v2)) {
        if (v2 <= v1) error = t.lessV;
        else {
            const r = (c1 * v1) / v2;
            const k = v2 / v1;
            result = {
                value: `${f(r)} ${cl}`,
                note: t.addTo(vol(v1), vol(v2)),
                lines: [
                    `C2 = C1 · V1 / V2 = ${f(c1)} · ${f(v1 / u1.factor)} ${u1.label} / ${f(v2 / u2.factor)} ${u2.label} = ${f(r)} ${cl}`,
                    t.solvent(`V2 - V1 ≈ ${vol(v2 - v1)}`),
                    `${t.factor}: V2 / V1 = ${ratio(k)}`,
                ],
                warn: [k > 100 ? t.serial : "", v1 < 0.1 ? t.tiny : ""].filter(Boolean),
            };
        }
    } else if (mode === "v2" && ok(c1, c2, v1)) {
        if (c2 >= c1) error = t.lessC;
        else {
            const r = (c1 * v1) / c2;
            const k = c1 / c2;
            result = {
                value: vol(r),
                note: t.addTo(vol(v1), vol(r)),
                lines: [
                    `V2 = C1 · V1 / C2 = ${f(c1)} · ${f(v1 / u1.factor)} ${u1.label} / ${f(c2)} = ${f(r / u1.factor)} ${u1.label}`,
                    t.solvent(`V2 - V1 ≈ ${vol(r - v1)}`),
                    `${t.factor}: C1 / C2 = ${ratio(k)}`,
                ],
                warn: [k > 100 ? t.serial : "", v1 < 0.1 ? t.tiny : ""].filter(Boolean),
            };
        }
    }

    const cField = (id: string, label: string, value: string, set: (v: string) => void, hint?: string) => (
        <NumberField id={id} label={label} value={value} onChange={set} units={units.C} unit={cU} onUnit={setCU} hint={hint} />
    );

    return (
        <div className="rounded-card bg-white p-5 sm:p-8 flex flex-col gap-6">
            <ModeTabs modes={t.modes} value={mode} onChange={setMode} label={t.modeLabel} />

            <div className="grid gap-5 md:grid-cols-2">
                {cField("dil-C1", t.C1, C1, setC1, t.C1hint)}
                {mode !== "c2" && cField("dil-C2", t.C2, C2, setC2)}
                {mode !== "v1" && <NumberField id="dil-V1" label={t.V1} value={V1} onChange={setV1} units={units.V} unit={v1U} onUnit={setV1U} />}
                {mode !== "v2" && <NumberField id="dil-V2" label={t.V2} value={V2} onChange={setV2} units={units.V} unit={v2U} onUnit={setV2U} hint={t.V2hint} />}
            </div>

            {result ? (
                <ResultBox label={t.res[mode]} value={result.value} note={result.note}>
                    <div className="mt-1 flex flex-col gap-1 text-sm leading-150 text-secondary2">
                        <span className="font-medium text-primary">{t.formula}</span>
                        {result.lines.map((l) => (
                            <span key={l} className="break-words">{l}</span>
                        ))}
                        {result.warn.map((w) => (
                            <span key={w} className="break-words font-medium text-primary">{w}</span>
                        ))}
                    </div>
                </ResultBox>
            ) : (
                <ResultBox label={t.res[mode]} value="-" note={error || t.empty} />
            )}
        </div>
    );
}
