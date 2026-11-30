"use client";

import { useState } from "react";
import { HYDRATES } from "@/lib/hydrates";
import { IUnit, ModeTabs, NumberField, ResultBox, bestUnit, fmt, parseNum } from "./fields";

/* Mass fraction: w = m(solute) / m(solution) · 100 %. Prepare a solution of a given mass and
   percent, find the percent from the masses, or dilute by mass (m1 = m2 · w2 / w1). Water is
   taken as 1 g/mL. For a crystal hydrate the percent is of the anhydrous salt, and the mass to
   weigh is raised by Mh / Ma (the water of crystallisation counts towards the water). */

type Mode = "prepare" | "percent" | "dilute";

const MASS: IUnit[] = [
    { key: "kg", label: "кг", factor: 1000 },
    { key: "g", label: "г", factor: 1 },
    { key: "mg", label: "мг", factor: 1e-3 },
];
const MASS_EN: IUnit[] = [
    { key: "kg", label: "kg", factor: 1000 },
    { key: "g", label: "g", factor: 1 },
    { key: "mg", label: "mg", factor: 1e-3 },
];
// Base unit: mL (water at 1 g/mL, so grams of water = millilitres).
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
            { key: "prepare" as Mode, label: "Приготовить раствор" },
            { key: "percent" as Mode, label: "Найти массовую долю" },
            { key: "dilute" as Mode, label: "Разбавить по массе" },
        ],
        modeLabel: "Что рассчитать",
        form: "Форма вещества",
        formNone: "Безводное вещество (без пересчёта)",
        formOwn: "Другой кристаллогидрат - ввести молярные массы",
        Mh: "Молярная масса кристаллогидрата, г/моль",
        Ma: "Молярная масса безводной соли, г/моль",
        Mhint: "Массовая доля считается по безводной соли, кристаллизационная вода идёт в счёт воды.",
        m: "Масса раствора",
        mHint: "Сколько готового раствора нужно: вещество + вода.",
        w: "Массовая доля, %",
        ms: "Масса вещества",
        msH: "Масса кристаллогидрата",
        mw: "Масса воды (растворителя)",
        w1: "Массовая доля исходного раствора, %",
        w1Hint: "Кислоту вливают в воду, а не воду в кислоту.",
        w2: "Нужная массовая доля, %",
        m2: "Масса нужного раствора",
        rho: "Плотность исходного раствора, г/мл (необязательно)",
        rhoHint: "Чтобы отмерить исходный раствор цилиндром. Например, 37 % HCl - 1,18 г/мл, 96 % H₂SO₄ - 1,84 г/мл.",
        res: { prepare: "Взвесьте", percent: "Массовая доля", dilute: "Смешайте" },
        empty: "Заполните поля - результат появится здесь.",
        formula: "Расчёт",
        solute: "вещества",
        water: "воды",
        solution: "раствора",
        errW: "Массовая доля должна быть больше 0 и не больше 100 %.",
        errMolar: "Молярная масса кристаллогидрата должна быть больше молярной массы безводной соли.",
        errHydrate: "Кристаллогидрата нужно больше, чем весь раствор: такую концентрацию из этой формы не приготовить. Возьмите безводную соль или уменьшите долю.",
        errDilute: "Нужная доля должна быть меньше исходной: разбавлением концентрацию не поднять.",
        mSol: "m(р-ра)",
        mSolute: "m(в-ва)",
        mAnh: "m(безв.)",
        mHyd: "m(гидрата)",
        mWater: "m(воды)",
        byHydrate: "Доля по массе кристаллогидрата",
        factor: "Кратность разбавления",
        Vw: "≈ {v} воды при 1 г/мл",
        V1: "Объём исходного раствора",
    },
    en: {
        modes: [
            { key: "prepare" as Mode, label: "Prepare a solution" },
            { key: "percent" as Mode, label: "Find the mass fraction" },
            { key: "dilute" as Mode, label: "Dilute by mass" },
        ],
        modeLabel: "What to calculate",
        form: "Form of the substance",
        formNone: "Anhydrous substance (no conversion)",
        formOwn: "Other hydrate - enter molar masses",
        Mh: "Molar mass of the hydrate, g/mol",
        Ma: "Molar mass of the anhydrous salt, g/mol",
        Mhint: "The mass fraction is of the anhydrous salt; the water of crystallisation counts as water.",
        m: "Mass of solution",
        mHint: "How much finished solution you need: substance + water.",
        w: "Mass fraction, %",
        ms: "Mass of substance",
        msH: "Mass of hydrate",
        mw: "Mass of water (solvent)",
        w1: "Mass fraction of the stock solution, %",
        w1Hint: "Add acid to water, never water to acid.",
        w2: "Required mass fraction, %",
        m2: "Mass of the required solution",
        rho: "Density of the stock solution, g/mL (optional)",
        rhoHint: "To measure the stock with a cylinder. For example, 37 % HCl is 1.18 g/mL, 96 % H₂SO₄ is 1.84 g/mL.",
        res: { prepare: "Weigh", percent: "Mass fraction", dilute: "Mix" },
        empty: "Fill in the fields - the result will appear here.",
        formula: "Calculation",
        solute: "of substance",
        water: "of water",
        solution: "of solution",
        errW: "The mass fraction must be above 0 and not above 100 %.",
        errMolar: "The molar mass of the hydrate must be larger than that of the anhydrous salt.",
        errHydrate: "This needs more hydrate than the whole solution weighs: the concentration cannot be made from this form. Use the anhydrous salt or a lower percent.",
        errDilute: "The required fraction must be lower than the stock: dilution cannot raise the concentration.",
        mSol: "m(solution)",
        mSolute: "m(substance)",
        mAnh: "m(anhydrous)",
        mHyd: "m(hydrate)",
        mWater: "m(water)",
        byHydrate: "Fraction by mass of hydrate",
        factor: "Dilution factor",
        Vw: "≈ {v} of water at 1 g/mL",
        V1: "Volume of stock solution",
    },
};

export default function MassFractionCalc({ locale }: { locale: string }) {
    const en = locale === "en";
    const t = en ? T.en : T.ru;
    const mass = en ? MASS_EN : MASS;
    const vol = en ? VOL_EN : VOL;
    const dec = (s: string) => (en ? s : s.replace(".", ","));

    const [mode, setMode] = useState<Mode>("prepare");
    const [form, setForm] = useState("none");
    const [Mh, setMh] = useState(dec(String(HYDRATES[0].Mh)));
    const [Ma, setMa] = useState(dec(String(HYDRATES[0].Ma)));
    const [m, setM] = useState("200");
    const [mU, setMU] = useState("g");
    const [w, setW] = useState("5");
    const [ms, setMs] = useState("20");
    const [msU, setMsU] = useState("g");
    const [mw, setMw] = useState("180");
    const [mwU, setMwU] = useState("g");
    const [w1, setW1] = useState("37");
    const [w2, setW2] = useState("10");
    const [m2, setM2] = useState("500");
    const [m2U, setM2U] = useState("g");
    const [rho, setRho] = useState("");

    const pick = (v: string) => {
        setForm(v);
        if (v !== "none" && v !== "own") {
            const h = HYDRATES[Number(v)];
            setMh(dec(String(h.Mh)));
            setMa(dec(String(h.Ma)));
        }
    };

    const factor = (key: string) => mass.find((u) => u.key === key)!.factor;
    const ok = (...xs: number[]) => xs.every((x) => Number.isFinite(x) && x > 0);
    const f = (n: number) => fmt(n, locale);
    const g = (n: number) => {
        const u = bestUnit(n, mass);
        return `${f(n / u.factor)} ${u.label}`;
    };
    const ml = (n: number) => {
        const u = bestUnit(n, vol);
        return `${f(n / u.factor)} ${u.label}`;
    };
    const G = mass[1].label; // "г" / "g" in the calculation lines

    const hydrate = mode !== "dilute" && form !== "none";
    const hyd = form !== "none" && form !== "own" ? HYDRATES[Number(form)] : null;
    const Mhv = parseNum(Mh);
    const Mav = parseNum(Ma);
    const k = hydrate ? Mhv / Mav : 1; // grams of hydrate per gram of anhydrous salt
    const hName = hyd ? hyd.formula : en ? "of hydrate" : "кристаллогидрата";

    let result: { value: string; lines: string[] } | null = null;
    let error = "";

    if (hydrate && ok(Mhv, Mav) && Mhv <= Mav) error = t.errMolar;
    else if (mode === "prepare") {
        const mb = parseNum(m) * factor(mU);
        const wv = parseNum(w);
        if (ok(wv) && wv > 100) error = t.errW;
        else if (ok(mb, wv) && (!hydrate || ok(Mhv, Mav))) {
            const solute = (mb * wv) / 100;
            const weigh = solute * k;
            const water = mb - weigh;
            if (water <= 0 && hydrate) error = t.errHydrate;
            else if (water >= 0) {
                const lines = [`${hydrate ? t.mAnh : t.mSolute} = ${t.mSol} · w / 100 = ${f(mb)} · ${f(wv)} / 100 = ${f(solute)} ${G}`];
                if (hydrate) lines.push(`${t.mHyd} = ${f(solute)} · ${f(Mhv)} / ${f(Mav)} = ${f(weigh)} ${G}`);
                lines.push(`${t.mWater} = ${f(mb)} - ${f(weigh)} = ${f(water)} ${G} ${t.Vw.replace("{v}", ml(water))}`);
                result = {
                    value: water > 0 ? `${g(weigh)} ${hydrate ? hName : t.solute} + ${ml(water)} ${t.water}` : `${g(weigh)} ${t.solute}`,
                    lines,
                };
            }
        }
    } else if (mode === "percent") {
        const sb = parseNum(ms) * factor(msU);
        const wb = parseNum(mw) * factor(mwU);
        if (ok(sb, wb) && (!hydrate || ok(Mhv, Mav))) {
            const total = sb + wb;
            const anh = sb / k;
            const pct = (anh / total) * 100;
            const lines = [`${t.mSol} = ${f(sb)} + ${f(wb)} = ${f(total)} ${G}`];
            if (hydrate) {
                lines.push(`${t.mAnh} = ${f(sb)} · ${f(Mav)} / ${f(Mhv)} = ${f(anh)} ${G}`);
                lines.push(`w = ${f(anh)} / ${f(total)} · 100 % = ${f(pct)} %`);
                lines.push(`${t.byHydrate}: ${f((sb / total) * 100)} %`);
            } else {
                lines.push(`w = ${f(sb)} / ${f(total)} · 100 % = ${f(pct)} %`);
            }
            result = { value: `${f(pct)} %`, lines };
        }
    } else {
        const w1v = parseNum(w1);
        const w2v = parseNum(w2);
        const m2b = parseNum(m2) * factor(m2U);
        const rv = parseNum(rho);
        if (ok(w1v) && w1v > 100) error = t.errW;
        else if (ok(w1v, w2v) && w2v >= w1v) error = t.errDilute;
        else if (ok(w1v, w2v, m2b)) {
            const m1 = (m2b * w2v) / w1v;
            const water = m2b - m1;
            const lines = [
                `m1 = m2 · w2 / w1 = ${f(m2b)} · ${f(w2v)} / ${f(w1v)} = ${f(m1)} ${G}`,
                `${t.mWater} = ${f(m2b)} - ${f(m1)} = ${f(water)} ${G} ${t.Vw.replace("{v}", ml(water))}`,
            ];
            if (ok(rv)) lines.push(`${t.V1}: V1 = m1 / ρ = ${f(m1)} / ${f(rv)} = ${ml(m1 / rv)}`);
            lines.push(`${t.factor}: ${f(w1v / w2v)}`);
            result = { value: `${g(m1)} ${t.solution} ${f(w1v)} % + ${ml(water)} ${t.water}`, lines };
        }
    }

    return (
        <div className="rounded-card bg-white p-5 sm:p-8 flex flex-col gap-6">
            <ModeTabs modes={t.modes} value={mode} onChange={setMode} label={t.modeLabel} />

            <div className="grid gap-5 md:grid-cols-2">
                {mode === "prepare" && (
                    <>
                        <NumberField id="mf-m" label={t.m} value={m} onChange={setM} units={mass} unit={mU} onUnit={setMU} hint={t.mHint} />
                        <NumberField id="mf-w" label={t.w} value={w} onChange={setW} />
                    </>
                )}
                {mode === "percent" && (
                    <>
                        <NumberField id="mf-ms" label={hydrate ? t.msH : t.ms} value={ms} onChange={setMs} units={mass} unit={msU} onUnit={setMsU} />
                        <NumberField id="mf-mw" label={t.mw} value={mw} onChange={setMw} units={mass} unit={mwU} onUnit={setMwU} />
                    </>
                )}
                {mode === "dilute" && (
                    <>
                        <NumberField id="mf-w1" label={t.w1} value={w1} onChange={setW1} hint={t.w1Hint} />
                        <NumberField id="mf-w2" label={t.w2} value={w2} onChange={setW2} />
                        <NumberField id="mf-m2" label={t.m2} value={m2} onChange={setM2} units={mass} unit={m2U} onUnit={setM2U} />
                        <NumberField id="mf-rho" label={t.rho} value={rho} onChange={setRho} hint={t.rhoHint} />
                    </>
                )}

                {mode !== "dilute" && (
                    <div className="flex flex-col gap-1.5 md:col-span-2">
                        <label htmlFor="mf-form" className="text-sm font-medium">
                            {t.form}
                        </label>
                        <select id="mf-form" value={form} onChange={(e) => pick(e.target.value)} className="calc-select !bg-white !border-gray4 cursor-pointer">
                            <option value="none">{t.formNone}</option>
                            {HYDRATES.map((h, i) => (
                                <option key={h.formula} value={String(i)}>
                                    {(en ? h.en : h.ru) + " - " + h.formula}
                                </option>
                            ))}
                            <option value="own">{t.formOwn}</option>
                        </select>
                    </div>
                )}
                {hydrate && (
                    <>
                        <NumberField id="mf-Mh" label={t.Mh} value={Mh} onChange={(v) => { setMh(v); setForm("own"); }} hint={t.Mhint} />
                        <NumberField id="mf-Ma" label={t.Ma} value={Ma} onChange={(v) => { setMa(v); setForm("own"); }} />
                    </>
                )}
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
                <ResultBox label={t.res[mode]} value="-" note={error || t.empty} />
            )}
        </div>
    );
}
