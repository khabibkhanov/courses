"use client";

import { READER_SIZES, DEFAULT_PREFS, setReaderPrefs, useReaderPrefs, type ReaderPrefs } from "@/lib/reader-prefs";
import { ProgressSavingSwitch } from "./progress-saving";

const FONTS: { value: ReaderPrefs["font"]; label: string }[] = [
  { value: "sans", label: "Sans" },
  { value: "serif", label: "Serif" },
];
const WIDTHS: { value: ReaderPrefs["width"]; label: string }[] = [
  { value: "narrow", label: "Tor" },
  { value: "normal", label: "O'rta" },
  { value: "wide", label: "Keng" },
];

/** O'qish sozlamalari paneli (pastki paneldagi "Aa" tugmasi ochadi). */
export function ReaderSettings({ id }: { id: string }) {
  const p = useReaderPrefs();

  return (
    <div
      id={id}
      role="dialog"
      aria-label="O'qish sozlamalari"
      className="w-72 rounded-xl border border-rule bg-sheet p-4 text-sm shadow-xl"
    >
      <p className="mb-3 font-mono text-xs uppercase tracking-wider text-muted">O&apos;qish sozlamalari</p>
      <dl className="space-y-3">
        <Row label="Shrift">
          <Segmented options={FONTS} value={p.font} onChange={(font) => setReaderPrefs({ font })} />
        </Row>
        <Row label="O'lcham">
          <div className="flex items-center rounded-lg border border-rule">
            <button
              type="button"
              aria-label="Kichikroq"
              disabled={p.size === 0}
              onClick={() => setReaderPrefs({ size: p.size - 1 })}
              className="px-3 py-1 disabled:opacity-40"
            >
              A−
            </button>
            <span className="w-10 text-center font-mono text-xs text-muted">
              {p.size + 1}/{READER_SIZES.length}
            </span>
            <button
              type="button"
              aria-label="Kattaroq"
              disabled={p.size === READER_SIZES.length - 1}
              onClick={() => setReaderPrefs({ size: p.size + 1 })}
              className="px-3 py-1 disabled:opacity-40"
            >
              A+
            </button>
          </div>
        </Row>
        <Row label="Kenglik">
          <Segmented options={WIDTHS} value={p.width} onChange={(width) => setReaderPrefs({ width })} />
        </Row>
        <Row label="Fokus">
          <button
            type="button"
            role="switch"
            aria-checked={p.focus}
            onClick={() => setReaderPrefs({ focus: !p.focus })}
            className={`relative h-6 w-11 rounded-full border border-rule transition-colors ${p.focus ? "border-transparent bg-line" : "bg-rule"}`}
          >
            <span
              className={`absolute top-0.5 h-4.5 w-4.5 rounded-full bg-white shadow transition-transform ${
                p.focus ? "translate-x-5.5" : "translate-x-0.5"
              }`}
            />
          </button>
        </Row>
        <Row label="Progressni saqlash">
          <ProgressSavingSwitch />
        </Row>
      </dl>
      <p className="mt-3 text-xs text-muted">
        Fokus rejimi yon panellarni yashiradi. Progress yoqilgan bo&apos;lsa, faqat shu brauzerda saqlanadi.
      </p>
      <button
        type="button"
        onClick={() => setReaderPrefs(DEFAULT_PREFS)}
        className="mt-3 text-xs text-muted underline underline-offset-2 hover:text-ink"
      >
        Standartga qaytarish
      </button>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-muted">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" className="flex rounded-lg border border-rule p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`rounded-md px-2.5 py-0.5 ${value === o.value ? "bg-ink text-paper" : "text-muted hover:text-ink"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
