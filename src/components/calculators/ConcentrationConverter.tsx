"use client";

import classNames from "classnames";
import { useState } from "react";
import { REAGENTS } from "@/lib/reagents";
import { IUnit, NumberField, ResultBox, bestUnit, fmt, parseNum } from "./fields";

/* Concentration units: one value in any unit gives the same concentration in all of them.
   The base is the mass concentration, g/L. Molar units need the molar mass (g/L = mol/L · M);
   ppm and ppb are mass fractions, so they go through the solution density
   (mg/kg = mg/L / ρ, with ρ in g/mL); for dilute aqueous solutions ρ ≈ 1 and ppm ≈ mg/L. */

type Group = "molar" | "mass" | "ppm";

interface IConcUnit extends IUnit {
    group: Group; // factor: to mol/L (molar), to g/L (mass), to g/kg = ‰ (ppm)
}

const UNITS: IConcUnit[] = [
    { key: "M", label: "моль/л", factor: 1, group: "molar" },
    { key: "mM", label: "ммоль/л", factor: 1e-3, group: "molar" },
    { key: "uM", label: "мкмоль/л", factor: 1e-6, group: "molar" },
    { key: "gL", label: "г/л", factor: 1, group: "mass" },
    { key: "mgL", label: "мг/л", factor: 1e-3, group: "mass" },
    { key: "ugL", label: "мкг/л", factor: 1e-6, group: "mass" },
    { key: "mgmL", label: "мг/мл", factor: 1, group: "mass" },
    { key: "ugmL", label: "мкг/мл", factor: 1e-3, group: "mass" },
    { key: "pct", label: "% (г/100 мл)", factor: 10, group: "mass" },
    { key: "ppm", label: "ppm", factor: 1e-3, group: "ppm" },
    { key: "ppb", label: "ppb", factor: 1e-6, group: "ppm" },
];
const LABEL_EN: Record<string, string> = {
    M: "mol/L",
    mM: "mmol/L",
    uM: "µmol/L",
    gL: "g/L",
    mgL: "mg/L",
    ugL: "µg/L",
    mgmL: "mg/mL",
    ugmL: "µg/mL",
    pct: "% (g/100 mL)",
    ppm: "ppm",
    ppb: "ppb",
};

const T = {
    ru: {
        value: "Концентрация",
        reagent: "Вещество",
        reagentOwn: "Своё вещество - ввести молярную массу",
        M: "Молярная масса, г/моль",
        Mhint: "Нужна только для перевода между моль/л и мг/л. Оставьте пустым, если переводите массовые единицы.",
        rho: "Плотность раствора, г/мл",
        rhoHint: "Только для ppm и ppb. Для разбавленных водных растворов - 1, тогда ppm ≈ мг/л, ppb ≈ мкг/л.",
        res: "Та же концентрация",
        empty: "Введите концентрацию больше нуля - результат появится здесь.",
        needM: "Чтобы перевести моль/л в массовые единицы, укажите молярную массу вещества.",
        noM: "Молярные единицы не показаны: не указана молярная масса.",
        noRho: "ppm и ppb не показаны: укажите плотность раствора.",
        formula: "Расчёт",
        all: "Все единицы",
        unit: "Единица",
        result: "Значение",
        mol: "моль/л",
        gL: "г/л",
        ppmNote: (rho: string) =>
            `ppm и ppb - массовые доли (мг/кг и мкг/кг). Пересчёт сделан через плотность ${rho} г/мл; при плотности 1 г/мл (разбавленный водный раствор) ppm = мг/л, ppb = мкг/л.`,
        pctNote: "% здесь - массо-объёмный (w/v): граммы вещества в 100 мл раствора.",
    },
    en: {
        value: "Concentration",
        reagent: "Substance",
        reagentOwn: "Other substance - enter molar mass",
        M: "Molar mass, g/mol",
        Mhint: "Needed only to convert between mol/L and mg/L. Leave it empty for mass units only.",
        rho: "Solution density, g/mL",
        rhoHint: "Only for ppm and ppb. For dilute aqueous solutions use 1, then ppm ≈ mg/L and ppb ≈ µg/L.",
        res: "The same concentration",
        empty: "Enter a concentration above zero - the result will appear here.",
        needM: "To convert mol/L to mass units, enter the molar mass of the substance.",
        noM: "Molar units are not shown: the molar mass is missing.",
        noRho: "ppm and ppb are not shown: enter the solution density.",
        formula: "Calculation",
        all: "All units",
        unit: "Unit",
        result: "Value",
        mol: "mol/L",
        gL: "g/L",
        ppmNote: (rho: string) =>
            `ppm and ppb are mass fractions (mg/kg and µg/kg). Converted with a density of ${rho} g/mL; at 1 g/mL (a dilute aqueous solution) ppm = mg/L and ppb = µg/L.`,
        pctNote: "% here is weight per volume (w/v): grams of substance in 100 mL of solution.",
    },
};

// Very small or very large values as «8,556 · 10⁻⁷» instead of a long row of zeros.
const SUP: Record<string, string> = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
function fmtWide(n: number, locale: string): string {
    const abs = Math.abs(n);
    if (abs === 0 || (abs >= 1e-4 && abs < 1e9)) return fmt(n, locale);
    const exp = Math.floor(Math.log10(abs));
    const mant = n / 10 ** exp;
    const pow = String(exp)
        .split("")
        .map((c) => SUP[c])
        .join("");
    return `${fmt(mant, locale)} · 10${pow}`;
}

export default function ConcentrationConverter({ locale }: { locale: string }) {
    const en = locale === "en";
    const t = en ? T.en : T.ru;
    const units: IConcUnit[] = en ? UNITS.map((u) => ({ ...u, label: LABEL_EN[u.key] })) : UNITS;
    const dec = (s: string) => (en ? s : s.replace(".", ","));

    const [value, setValue] = useState("50");
    const [unit, setUnit] = useState("mgL");
    const [reagent, setReagent] = useState("0");
    const [M, setM] = useState(dec(String(REAGENTS[0].M)));
    const [rho, setRho] = useState("1");

    const pick = (i: string) => {
        setReagent(i);
        setM(i === "own" ? "" : dec(String(REAGENTS[Number(i)].M)));
    };

    const f = (n: number) => fmtWide(n, locale);
    const v = parseNum(value);
    const Mv = parseNum(M);
    const rv = parseNum(rho);
    const hasM = Number.isFinite(Mv) && Mv > 0;
    const hasRho = Number.isFinite(rv) && rv > 0;
    const u = units.find((x) => x.key === unit)!;

    // Everything to g/L first, then out to every unit.
    let gL = NaN;
    const lines: string[] = [];
    let error: string | null = null;
    if (Number.isFinite(v) && v > 0) {
        if (u.group === "mass") {
            gL = v * u.factor;
            if (u.factor !== 1) lines.push(`${f(v)} ${u.label} = ${f(gL)} ${t.gL}`);
        } else if (u.group === "molar") {
            if (hasM) {
                const mol = v * u.factor;
                gL = mol * Mv;
                lines.push(`C(${t.gL}) = C(${t.mol}) · M = ${f(mol)} · ${f(Mv)} = ${f(gL)} ${t.gL}`);
            } else error = t.needM;
        } else if (hasRho) {
            // ppm: mg/kg; g/L = (g/kg) · (kg/L) = (g/kg) · ρ(g/mL)
            gL = v * u.factor * rv;
            lines.push(`C(${t.gL}) = ${u.label} · ${u.key === "ppm" ? "10⁻³" : "10⁻⁶"} · ρ = ${f(v)} · ${u.key === "ppm" ? "10⁻³" : "10⁻⁶"} · ${f(rv)} = ${f(gL)} ${t.gL}`);
        } else error = t.noRho;
    }
    const ok = Number.isFinite(gL) && gL > 0;

    const conv = (x: IConcUnit): number => {
        if (x.group === "mass") return gL / x.factor;
        if (x.group === "molar") return hasM ? gL / Mv / x.factor : NaN;
        return hasRho ? gL / rv / x.factor : NaN;
    };

    // The headline: the "other side" of the conversion - molar for a mass input, mass for a molar one.
    let head: string | null = null;
    if (ok) {
        if (u.group !== "molar" && hasM) {
            const mol = gL / Mv;
            const best = bestUnit(mol, units.filter((x) => x.group === "molar"), 0.01);
            head = `${f(mol / best.factor)} ${best.label}`;
            lines.push(`C(${t.mol}) = C(${t.gL}) / M = ${f(gL)} / ${f(Mv)} = ${f(mol)} ${t.mol}`);
        } else {
            const massL = units.filter((x) => ["gL", "mgL", "ugL"].includes(x.key));
            const best = bestUnit(gL, massL, 1);
            head = `${f(gL / best.factor)} ${best.label}`;
        }
        if (hasRho && u.group !== "ppm") lines.push(`ppm = ${en ? "mg/L" : "мг/л"} / ρ = ${f(gL * 1e3)} / ${f(rv)} = ${f(gL * 1e3 / rv)} ppm`);
        lines.push(`% (w/v) = C(${t.gL}) / 10 = ${f(gL / 10)} %`);
    }

    const notes: string[] = [];
    if (ok && !hasM) notes.push(t.noM);
    if (ok && !hasRho) notes.push(t.noRho);

    return (
        <div className="rounded-card bg-white p-5 sm:p-8 flex flex-col gap-6">
            <div className="grid gap-5 md:grid-cols-2">
                <div className="md:col-span-2">
                    <NumberField id="conv-value" label={t.value} value={value} onChange={setValue} units={units} unit={unit} onUnit={setUnit} />
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                    <label htmlFor="conv-reagent" className="text-sm font-medium">
                        {t.reagent}
                    </label>
                    <select id="conv-reagent" value={reagent} onChange={(e) => pick(e.target.value)} className="calc-select !bg-white !border-gray4 cursor-pointer">
                        {REAGENTS.map((r, i) => (
                            <option key={r.formula} value={String(i)}>
                                {(en ? r.en : r.ru) + " - " + r.formula}
                            </option>
                        ))}
                        <option value="own">{t.reagentOwn}</option>
                    </select>
                </div>

                <NumberField id="conv-M" label={t.M} value={M} onChange={(x) => { setM(x); setReagent("own"); }} hint={t.Mhint} />
                <NumberField id="conv-rho" label={t.rho} value={rho} onChange={setRho} hint={t.rhoHint} />
            </div>

            {ok && head ? (
                <ResultBox label={t.res} value={head} note={notes.join(" ") || undefined}>
                    <div className="mt-1 flex flex-col gap-1 text-sm leading-150 text-secondary2">
                        <span className="font-medium text-primary">{t.formula}</span>
                        {lines.map((l) => (
                            <span key={l} className="break-words">{l}</span>
                        ))}
                    </div>
                </ResultBox>
            ) : (
                <ResultBox label={t.res} value="-" note={error ?? t.empty} />
            )}

            {ok && (
                <div className="flex flex-col gap-2">
                    <span className="text-sm font-medium">{t.all}</span>
                    <div className="overflow-x-auto rounded-main border border-gray4">
                        <table className="w-full text-sm border-collapse">
                            <thead>
                                <tr className="bg-main-5">
                                    <th className="text-start font-semibold px-4 py-2.5">{t.unit}</th>
                                    <th className="text-start font-semibold px-4 py-2.5">{t.result}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {units.map((x) => {
                                    const n = conv(x);
                                    const approx = x.group === "ppm" && rv === 1;
                                    return (
                                        <tr key={x.key} className={classNames("border-t border-gray4", x.key === unit && "bg-main-5 font-semibold")}>
                                            <td className="px-4 py-2 whitespace-nowrap">{x.label}</td>
                                            <td className={classNames("px-4 py-2 break-words", x.key === unit ? "text-main" : "text-secondary2")}>
                                                {Number.isFinite(n) ? `${approx && x.key !== unit ? "≈ " : ""}${f(n)}` : "-"}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    <p className="text-xs leading-150 text-secondary">{t.pctNote}</p>
                    {hasRho && <p className="text-xs leading-150 text-secondary">{t.ppmNote(fmt(rv, locale))}</p>}
                </div>
            )}
        </div>
    );
}
