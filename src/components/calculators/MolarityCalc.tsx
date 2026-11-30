"use client";

import { useState } from "react";
import { REAGENTS } from "@/lib/reagents";
import { IUnit, ModeTabs, NumberField, ResultBox, bestUnit, fmt, parseNum } from "./fields";

/* Molarity: m = C · V · M / (P / 100). Any one of mass, concentration and volume from the
   other two; purity P of the reagent (assay, %) raises the mass to weigh. */

type Mode = "mass" | "conc" | "volume";

const CONC: IUnit[] = [
    { key: "M", label: "моль/л", factor: 1 },
    { key: "mM", label: "ммоль/л", factor: 1e-3 },
    { key: "uM", label: "мкмоль/л", factor: 1e-6 },
];
const CONC_EN: IUnit[] = [
    { key: "M", label: "mol/L", factor: 1 },
    { key: "mM", label: "mmol/L", factor: 1e-3 },
    { key: "uM", label: "µmol/L", factor: 1e-6 },
];
const VOL: IUnit[] = [
    { key: "L", label: "л", factor: 1 },
    { key: "mL", label: "мл", factor: 1e-3 },
    { key: "uL", label: "мкл", factor: 1e-6 },
];
const VOL_EN: IUnit[] = [
    { key: "L", label: "L", factor: 1 },
    { key: "mL", label: "mL", factor: 1e-3 },
    { key: "uL", label: "µL", factor: 1e-6 },
];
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


const T = {
    ru: {
        modes: [
            { key: "mass" as Mode, label: "Сколько взвесить" },
            { key: "conc" as Mode, label: "Какая концентрация" },
            { key: "volume" as Mode, label: "Какой объём раствора" },
        ],
        modeLabel: "Что рассчитать",
        reagent: "Вещество",
        reagentOwn: "Своё вещество - ввести молярную массу",
        M: "Молярная масса, г/моль",
        Mhint: "Для кристаллогидрата - масса вместе с водой (CuSO₄·5H₂O = 249,69, а не 159,61).",
        C: "Молярная концентрация",
        V: "Объём раствора",
        Vhint: "Итоговый объём раствора в мерной колбе, а не объём воды.",
        m: "Масса вещества",
        P: "Чистота реактива (содержание основного вещества), %",
        Phint: "Обычно указана на этикетке: «ч.д.а.» не менее 99 %, для точных расчётов берите цифру из паспорта партии.",
        res: { mass: "Взвесьте", conc: "Концентрация раствора", volume: "Объём раствора" },
        empty: "Заполните поля - результат появится здесь.",
        formula: "Расчёт",
        moles: "Количество вещества",
    },
    en: {
        modes: [
            { key: "mass" as Mode, label: "How much to weigh" },
            { key: "conc" as Mode, label: "What concentration" },
            { key: "volume" as Mode, label: "What solution volume" },
        ],
        modeLabel: "What to calculate",
        reagent: "Substance",
        reagentOwn: "Other substance - enter molar mass",
        M: "Molar mass, g/mol",
        Mhint: "For a hydrate, use the mass including water (CuSO₄·5H₂O = 249.69, not 159.61).",
        C: "Molar concentration",
        V: "Solution volume",
        Vhint: "The final solution volume in the volumetric flask, not the volume of water.",
        m: "Mass of substance",
        P: "Reagent purity (assay), %",
        Phint: "Usually on the label; for exact work take the figure from the batch certificate.",
        res: { mass: "Weigh", conc: "Solution concentration", volume: "Solution volume" },
        empty: "Fill in the fields - the result will appear here.",
        formula: "Calculation",
        moles: "Amount of substance",
    },
};

export default function MolarityCalc({ locale }: { locale: string }) {
    const en = locale === "en";
    const t = en ? T.en : T.ru;
    const units = { C: en ? CONC_EN : CONC, V: en ? VOL_EN : VOL, m: en ? MASS_EN : MASS };

    const [mode, setMode] = useState<Mode>("mass");
    const [reagent, setReagent] = useState("0");
    const [M, setM] = useState(String(REAGENTS[0].M).replace(".", en ? "." : ","));
    const [C, setC] = useState(en ? "0.1" : "0,1");
    const [cU, setCU] = useState("M");
    const [V, setV] = useState("250");
    const [vU, setVU] = useState("mL");
    const [m, setMass] = useState("");
    const [mU, setMU] = useState("g");
    const [P, setP] = useState("100");

    const pick = (i: string) => {
        setReagent(i);
        if (i !== "own") setM(String(REAGENTS[Number(i)].M).replace(".", en ? "." : ","));
    };

    const factor = (list: IUnit[], key: string) => list.find((u) => u.key === key)!.factor;
    const Mv = parseNum(M);
    const Pv = parseNum(P);
    const Cb = parseNum(C) * factor(units.C, cU); // mol/L
    const Vb = parseNum(V) * factor(units.V, vU); // L
    const mb = parseNum(m) * factor(units.m, mU); // g
    const p = Pv > 0 && Pv <= 100 ? Pv / 100 : NaN;
    const ok = (...xs: number[]) => xs.every((x) => Number.isFinite(x) && x > 0);

    let result: { value: string; lines: string[] } | null = null;
    const f = (n: number) => fmt(n, locale);
    if (mode === "mass" && ok(Mv, Cb, Vb, p)) {
        const mass = (Cb * Vb * Mv) / p;
        const u = bestUnit(mass, units.m, 0.1);
        result = {
            value: `${f(mass / u.factor)} ${u.label}`,
            lines: [
                `m = C · V · M${p < 1 ? " / P" : ""} = ${f(Cb)} · ${f(Vb)} · ${f(Mv)}${p < 1 ? ` / ${f(p)}` : ""} = ${f(mass)} ${units.m[0].label}`,
                `${t.moles}: n = C · V = ${f(Cb * Vb)} ${en ? "mol" : "моль"}`,
            ],
        };
    } else if (mode === "conc" && ok(Mv, mb, Vb, p)) {
        const conc = (mb * p) / (Mv * Vb);
        const u = bestUnit(conc, units.C, 0.01);
        result = {
            value: `${f(conc / u.factor)} ${u.label}`,
            lines: [`C = m${p < 1 ? " · P" : ""} / (M · V) = ${f(mb)}${p < 1 ? ` · ${f(p)}` : ""} / (${f(Mv)} · ${f(Vb)}) = ${f(conc)} ${units.C[0].label}`],
        };
    } else if (mode === "volume" && ok(Mv, mb, Cb, p)) {
        const vol = (mb * p) / (Mv * Cb);
        const u = bestUnit(vol, units.V);
        result = {
            value: `${f(vol / u.factor)} ${u.label}`,
            lines: [`V = m${p < 1 ? " · P" : ""} / (M · C) = ${f(mb)}${p < 1 ? ` · ${f(p)}` : ""} / (${f(Mv)} · ${f(Cb)}) = ${f(vol)} ${units.V[0].label}`],
        };
    }

    return (
        <div className="rounded-card bg-white p-5 sm:p-8 flex flex-col gap-6">
            <ModeTabs modes={t.modes} value={mode} onChange={setMode} label={t.modeLabel} />

            <div className="grid gap-5 md:grid-cols-2">
                <div className="flex flex-col gap-1.5 md:col-span-2">
                    <label htmlFor="mol-reagent" className="text-sm font-medium">
                        {t.reagent}
                    </label>
                    <select id="mol-reagent" value={reagent} onChange={(e) => pick(e.target.value)} className="calc-select !bg-white !border-gray4 cursor-pointer">
                        {REAGENTS.map((r, i) => (
                            <option key={r.formula} value={String(i)}>
                                {(en ? r.en : r.ru) + " - " + r.formula}
                            </option>
                        ))}
                        <option value="own">{t.reagentOwn}</option>
                    </select>
                </div>

                <NumberField id="mol-M" label={t.M} value={M} onChange={(v) => { setM(v); setReagent("own"); }} hint={t.Mhint} />
                <NumberField id="mol-P" label={t.P} value={P} onChange={setP} hint={t.Phint} />

                {mode !== "conc" && <NumberField id="mol-C" label={t.C} value={C} onChange={setC} units={units.C} unit={cU} onUnit={setCU} />}
                {mode !== "volume" && <NumberField id="mol-V" label={t.V} value={V} onChange={setV} units={units.V} unit={vU} onUnit={setVU} hint={t.Vhint} />}
                {mode !== "mass" && <NumberField id="mol-m" label={t.m} value={m} onChange={setMass} units={units.m} unit={mU} onUnit={setMU} />}
            </div>

            {result ? (
                <ResultBox label={t.res[mode]} value={result.value}>
                    <div className="mt-1 flex flex-col gap-1 text-sm leading-150 text-secondary2">
                        <span className="font-medium text-primary">{t.formula}</span>
                        {result.lines.map((l) => (
                            <span key={l} className="break-words">{l}</span>
                        ))}
                    </div>
                </ResultBox>
            ) : (
                <ResultBox label={t.res[mode]} value="-" note={t.empty} />
            )}
        </div>
    );
}
