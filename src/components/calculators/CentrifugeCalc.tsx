"use client";

import { useState } from "react";
import { IUnit, ModeTabs, NumberField, ResultBox, fmt, parseNum } from "./fields";

/* Centrifuge: RCF = 1.118 · 10⁻⁵ · r · n², r in cm, n in rpm. The constant is
   (2π / 60)² / 9.80665 / 100 = 1.11824 · 10⁻⁵, rounded the way rotor manuals print it.
   RPM → g or g → RPM at the maximum radius; an optional minimum radius shows how much
   weaker the force is near the top of the tube. */

type Mode = "rcf" | "rpm";

const K = 1.118e-5;
const R_MAX_CM = 60; // no lab rotor is larger - a bigger radius means the wrong unit
const N_MAX = 200000; // above any ultracentrifuge

const RADIUS: IUnit[] = [
    { key: "cm", label: "см", factor: 1 },
    { key: "mm", label: "мм", factor: 0.1 },
];
const RADIUS_EN: IUnit[] = [
    { key: "cm", label: "cm", factor: 1 },
    { key: "mm", label: "mm", factor: 0.1 },
];

const T = {
    ru: {
        modes: [
            { key: "rcf" as Mode, label: "об/мин → g" },
            { key: "rpm" as Mode, label: "g → об/мин" },
        ],
        modeLabel: "Что рассчитать",
        r: "Максимальный радиус ротора rmax",
        rHint: "Расстояние от оси вращения до дна пробирки. Берите из паспорта ротора или с его маркировки, линейкой по корпусу не меряйте.",
        rmin: "Минимальный радиус rmin (необязательно)",
        rminHint: "От оси до верха жидкости в пробирке - покажет, какая сила действует у поверхности.",
        n: "Скорость вращения, об/мин",
        g: "Нужная сила по протоколу, × g",
        res: { rcf: "Относительная центробежная сила (RCF)", rpm: "Выставьте на центрифуге" },
        empty: "Заполните поля - результат появится здесь.",
        tooBig: "Радиус больше 60 см - проверьте единицы: возможно, вместо мм выбраны см.",
        tooFast: "Больше 200 000 об/мин не развивает ни одна лабораторная центрифуга - проверьте число.",
        rminBad: "rmin должен быть меньше rmax - иначе это не верх, а дно пробирки.",
        formula: "Расчёт",
        rpmUnit: "об/мин",
        atMin: "У верха жидкости (rmin)",
        alongTube: "Сила растёт от верха пробирки ко дну пропорционально радиусу. Протоколы и паспорта указывают g при rmax.",
    },
    en: {
        modes: [
            { key: "rcf" as Mode, label: "RPM → g" },
            { key: "rpm" as Mode, label: "g → RPM" },
        ],
        modeLabel: "What to calculate",
        r: "Maximum rotor radius rmax",
        rHint: "Distance from the axis of rotation to the tube bottom. Take it from the rotor manual or marking; do not measure the housing with a ruler.",
        rmin: "Minimum radius rmin (optional)",
        rminHint: "From the axis to the liquid surface in the tube - shows the force at the top.",
        n: "Speed, rpm",
        g: "Force required by the protocol, × g",
        res: { rcf: "Relative centrifugal force (RCF)", rpm: "Set the centrifuge to" },
        empty: "Fill in the fields - the result will appear here.",
        tooBig: "Radius over 60 cm - check the unit: cm may be selected instead of mm.",
        tooFast: "No lab centrifuge runs above 200,000 rpm - check the number.",
        rminBad: "rmin must be smaller than rmax - otherwise it is the tube bottom, not the top.",
        formula: "Calculation",
        rpmUnit: "rpm",
        atMin: "At the liquid surface (rmin)",
        alongTube: "The force grows from the top of the tube to the bottom in proportion to the radius. Protocols and manuals give g at rmax.",
    },
};

export default function CentrifugeCalc({ locale }: { locale: string }) {
    const en = locale === "en";
    const t = en ? T.en : T.ru;
    const units = en ? RADIUS_EN : RADIUS;
    const cm = units[0].label;

    const [mode, setMode] = useState<Mode>("rcf");
    const [r, setR] = useState("10");
    const [rU, setRU] = useState("cm");
    const [rmin, setRmin] = useState("");
    const [rminU, setRminU] = useState("cm");
    const [n, setN] = useState("4000");
    const [g, setG] = useState("500");

    const factor = (key: string) => units.find((u) => u.key === key)!.factor;
    const rb = parseNum(r) * factor(rU); // cm
    const rminRaw = parseNum(rmin) * factor(rminU); // cm, NaN when empty
    const nv = parseNum(n);
    const gv = parseNum(g);
    const ok = (...xs: number[]) => xs.every((x) => Number.isFinite(x) && x > 0);

    const f = (x: number, d = 4) => fmt(x, locale, d);
    const k = en ? "1.118 · 10⁻⁵" : "1,118 · 10⁻⁵";

    let result: { value: string; lines: string[]; speed: number } | null = null;
    let problem: string | null = null;

    if (ok(rb) && rb > R_MAX_CM) problem = t.tooBig;
    else if (mode === "rcf" && ok(nv) && nv > N_MAX) problem = t.tooFast;
    else if (mode === "rcf" && ok(rb, nv)) {
        const rcf = K * rb * nv * nv;
        result = {
            value: `${f(rcf)} × g`,
            lines: [`RCF = ${k} · r · n² = ${k} · ${f(rb)} · ${f(nv, 6)}² = ${f(rcf)} × g`],
            speed: nv,
        };
    } else if (mode === "rpm" && ok(rb, gv)) {
        const speed = Math.sqrt(gv / (K * rb));
        if (speed > N_MAX) problem = t.tooFast;
        else
            result = {
                value: `${f(speed)} ${t.rpmUnit}`,
                lines: [`n = √(RCF / (${k} · r)) = √(${f(gv, 6)} / (${k} · ${f(rb)})) = ${f(speed)} ${t.rpmUnit}`],
                speed,
            };
    }

    // The force near the top of the liquid, when rmin is given and makes sense.
    let rminNote: string | null = null;
    if (result && ok(rminRaw)) {
        if (rminRaw >= rb) rminNote = t.rminBad;
        else {
            const low = K * rminRaw * result.speed * result.speed;
            result.lines.push(`${t.atMin}: ${k} · ${f(rminRaw)} · ${f(result.speed, 6)}² = ${f(low)} × g`);
        }
    }

    return (
        <div className="rounded-card bg-white p-5 sm:p-8 flex flex-col gap-6">
            <ModeTabs modes={t.modes} value={mode} onChange={setMode} label={t.modeLabel} />

            <div className="grid gap-5 md:grid-cols-2">
                <NumberField id="cf-r" label={t.r} value={r} onChange={setR} units={units} unit={rU} onUnit={setRU} hint={t.rHint} />
                {mode === "rcf" ? (
                    <NumberField id="cf-n" label={t.n} value={n} onChange={setN} />
                ) : (
                    <NumberField id="cf-g" label={t.g} value={g} onChange={setG} />
                )}
                <NumberField id="cf-rmin" label={t.rmin} value={rmin} onChange={setRmin} units={units} unit={rminU} onUnit={setRminU} hint={t.rminHint} />
            </div>

            {result ? (
                <ResultBox label={t.res[mode]} value={result.value} note={rminNote ?? t.alongTube}>
                    <div className="mt-1 flex flex-col gap-1 text-sm leading-150 text-secondary2">
                        <span className="font-medium text-primary">{t.formula}</span>
                        <span className="break-words">r = {f(rb)} {cm}</span>
                        {result.lines.map((l) => (
                            <span key={l} className="break-words">{l}</span>
                        ))}
                    </div>
                </ResultBox>
            ) : (
                <ResultBox label={t.res[mode]} value="-" note={problem ?? t.empty} />
            )}
        </div>
    );
}
