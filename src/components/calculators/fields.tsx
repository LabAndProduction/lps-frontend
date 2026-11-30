"use client";

import classNames from "classnames";

/* Shared inputs of the lab calculators: a number field that takes "," or "." as the decimal
   separator, with an optional unit picker, and the mode tabs. */

export interface IUnit {
    key: string;
    label: string;
    factor: number; // value in this unit × factor = value in the base unit
}

// "1,5" and "1.5" are the same number; an empty or broken field is NaN.
export function parseNum(raw: string): number {
    const s = raw.replace(/\s/g, "").replace(",", ".");
    if (!s || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return NaN;
    return Number(s);
}

// A readable number in the reader's language: up to `digits` significant digits, no
// trailing zeros, thousands grouped («1 461,2»).
export function fmt(n: number, locale: string, digits = 4): string {
    if (!Number.isFinite(n)) return "-";
    if (n === 0) return "0";
    const abs = Math.abs(n);
    const decimals = Math.max(0, digits - 1 - Math.floor(Math.log10(abs)));
    return n.toLocaleString(locale === "en" ? "en-US" : "ru-RU", { maximumFractionDigits: Math.min(decimals, 8) });
}

// The largest unit in which the value is at least `min` (0.0015 g → 1.5 mg; with min 0.01,
// 0.2 mol/L stays in mol/L instead of 200 mmol/L).
export function bestUnit(base: number, units: IUnit[], min = 1): IUnit {
    const sorted = [...units].sort((a, b) => b.factor - a.factor);
    return sorted.find((u) => Math.abs(base) / u.factor >= min) ?? sorted[sorted.length - 1];
}

export function NumberField({
    id,
    label,
    value,
    onChange,
    units,
    unit,
    onUnit,
    hint,
    placeholder,
}: {
    id: string;
    label: string;
    value: string;
    onChange: (v: string) => void;
    units?: IUnit[];
    unit?: string;
    onUnit?: (key: string) => void;
    hint?: string;
    placeholder?: string;
}) {
    const bad = value.trim() !== "" && !(parseNum(value) > 0);
    return (
        <div className="flex flex-col gap-1.5">
            <label htmlFor={id} className="text-sm font-medium">
                {label}
            </label>
            <div className="flex gap-2">
                <input
                    id={id}
                    inputMode="decimal"
                    autoComplete="off"
                    value={value}
                    placeholder={placeholder}
                    onChange={(e) => onChange(e.target.value)}
                    aria-invalid={bad}
                    className={classNames("!bg-white !border-gray4 min-w-0 flex-1", bad && "!border-red")}
                />
                {units && onUnit && (
                    <select
                        aria-label={`${label}: unit`}
                        value={unit}
                        onChange={(e) => onUnit(e.target.value)}
                        className="calc-select !w-auto shrink-0 !bg-white !border-gray4 cursor-pointer">
                        {units.map((u) => (
                            <option key={u.key} value={u.key}>
                                {u.label}
                            </option>
                        ))}
                    </select>
                )}
            </div>
            {hint && <p className="text-xs leading-150 text-secondary">{hint}</p>}
        </div>
    );
}

export function ModeTabs<T extends string>({
    modes,
    value,
    onChange,
    label,
}: {
    modes: { key: T; label: string }[];
    value: T;
    onChange: (k: T) => void;
    label: string;
}) {
    return (
        <div role="radiogroup" aria-label={label} className={classNames("grid gap-2", modes.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3")}>
            {modes.map((m) => (
                <button
                    key={m.key}
                    type="button"
                    role="radio"
                    aria-checked={value === m.key}
                    onClick={() => onChange(m.key)}
                    className={classNames(
                        "rounded-main px-4 py-3 text-sm font-medium text-start transition-300 border",
                        value === m.key ? "bg-main text-white border-main" : "bg-white border-gray4 hover:border-main hover:text-main",
                    )}>
                    {m.label}
                </button>
            ))}
        </div>
    );
}

export function ResultBox({ label, value, note, children }: { label: string; value: string; note?: string; children?: React.ReactNode }) {
    return (
        <div aria-live="polite" className="rounded-main bg-main-5 border border-main-20 p-5 flex flex-col gap-2">
            <span className="text-sm text-secondary2">{label}</span>
            <span className="text-2xl font-bold text-main leading-120 break-words">{value}</span>
            {note && <span className="text-sm leading-150 text-secondary2">{note}</span>}
            {children}
        </div>
    );
}
