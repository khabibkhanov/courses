"use client";

import { useState } from "react";
import { Check, Play, X } from "lucide-react";

/**
 * Bosh sahifa vitrinasi: darsning haqiqiy qismlari kichik namunada. Kod ishga tushadi, test javob beradi,
 * atama izohi va belgilangan xato ko'rinadi. Matn bir mavzu atrofida: JavaScript'da sort() sonlarni qanday saralaydi.
 */

const CODE = `const a = [3, 1, 2].sort();
const b = [10, 9, 1].sort();
console.log(a, b);`;
const OUTPUT = "[ 1, 2, 3 ] [ 1, 10, 9 ]";

const OPTIONS = ["[1, 9, 10]", "[1, 10, 9]", "[10, 9, 1]"];
const CORRECT = 1;

function Panel({ title, text, children, className = "" }: { title: string; text: string; children: React.ReactNode; className?: string }) {
  return (
    <figure className={`flex flex-col rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:p-6 ${className}`}>
      <div className="flex-1">{children}</div>
      <figcaption className="mt-5 border-t border-white/10 pt-4">
        <p className="font-semibold text-[var(--xr-ink)]">{title}</p>
        <p className="mt-1 text-sm leading-relaxed text-[var(--xr-muted)]">{text}</p>
      </figcaption>
    </figure>
  );
}

export function LessonShowcase({ languages }: { languages: string }) {
  const [ran, setRan] = useState(false);
  const [pick, setPick] = useState<number | null>(null);

  return (
    <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
      <Panel
        title="Kod darsning ichida ishlaydi"
        text={`${languages} brauzerning o'zida ishlaydi. Misolni o'zgartirib qayta ishga tushirasiz, keyin test tushunganingizni tekshiradi.`}
        className="lg:row-span-3"
      >
        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#050813]">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-xs text-[var(--xr-muted)]">
            <span className="font-mono">sort.js</span>
            <button
              type="button"
              onClick={() => setRan(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--xr-glow)] px-3 py-1 font-semibold text-[var(--xr-bg)] transition hover:brightness-110"
            >
              <Play size={12} aria-hidden /> Ishga tushirish
            </button>
          </div>
          <pre className="overflow-x-auto px-4 py-4 font-mono text-[13px] leading-relaxed text-[var(--xr-ink)] sm:text-sm">{CODE}</pre>
          <div aria-live="polite" className="min-h-[3.25rem] border-t border-white/10 px-4 py-3 font-mono text-[13px] sm:text-sm">
            {ran ? (
              <span className="text-[var(--xr-glow)]">{OUTPUT}</span>
            ) : (
              <span className="text-[var(--xr-muted)]">Natija shu yerda chiqadi</span>
            )}
          </div>
        </div>

        <div className="mt-6">
          <p className="font-medium text-[var(--xr-ink)]">
            <span className="font-mono">[10, 9, 1].sort()</span> nimani qaytaradi?
          </p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-3">
            {OPTIONS.map((o, i) => {
              const chosen = pick === i;
              const state = pick === null ? "" : i === CORRECT ? "border-emerald-400/70 bg-emerald-400/10" : chosen ? "border-rose-400/70 bg-rose-400/10" : "opacity-50";
              return (
                <li key={o}>
                  <button
                    type="button"
                    onClick={() => setPick(i)}
                    disabled={pick !== null}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg border border-white/15 px-3 py-2 text-left font-mono text-sm text-[var(--xr-ink)] transition enabled:hover:border-white/40 ${state}`}
                  >
                    {o}
                    {pick !== null && i === CORRECT && <Check size={16} className="text-emerald-300" aria-label="To'g'ri" />}
                    {chosen && i !== CORRECT && <X size={16} className="text-rose-300" aria-label="Noto'g'ri" />}
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 min-h-[2.5rem] text-sm leading-relaxed text-[var(--xr-muted)]">
            {pick !== null &&
              "sort() solishtirish funksiyasisiz elementlarni satr sifatida solishtiradi: \"10\" < \"9\". Sonlar uchun sort((x, y) => x - y)."}
          </p>
        </div>
      </Panel>

      <Panel title="Atama izohi shu joyning o'zida" text="Atama birinchi uchraganda ustiga bosing: qisqa izoh va u batafsil yozilgan dars chiqadi.">
        <p className="leading-relaxed text-[var(--xr-ink)]">
          Saralashdan oldin har bir element <span className="xr-term">UTF-16</span> kod birliklari ketma-ketligiga aylantiriladi.
        </p>
        <div className="mt-3 rounded-lg border border-white/10 bg-[#050813] p-3 text-sm leading-relaxed">
          <p className="font-semibold text-[var(--xr-ink)]">UTF-16</p>
          <p className="mt-1 text-[var(--xr-muted)]">Matnni 16 bitli birliklar bilan kodlash. JavaScript satrlari ichida shunday saqlanadi.</p>
        </div>
      </Panel>

      <Panel title="Har dars manbalar bilan tugaydi" text="Matnni uni yozmagan tekshiruvchi birlamchi manbalar bilan solishtiradi.">
        <ul className="space-y-2 text-sm">
          <li className="text-[var(--xr-ink)]">
            ECMAScript spetsifikatsiyasi: <span className="font-mono">Array.prototype.sort</span>
          </li>
          <li className="text-[var(--xr-ink)]">
            MDN: <span className="font-mono">Array.prototype.sort()</span>
          </li>
        </ul>
      </Panel>

      <Panel title="Xatoni belgilab yuboring" text="Jumlani belgilang va izoh qoldiring. Izoh aynan shu jumla bilan saqlanadi va tuzatishga kiradi.">
        <p className="leading-relaxed text-[var(--xr-ink)]">
          Natijada massiv{" "}
          <mark className="rounded bg-amber-300/25 px-0.5 text-[var(--xr-ink)] underline decoration-amber-300 decoration-2 underline-offset-4">
            yangi nusxa sifatida
          </mark>{" "}
          qaytadi.
        </p>
        <p className="mt-3 rounded-lg border border-amber-300/30 bg-amber-300/10 px-3 py-2 text-sm text-amber-100">
          sort() massivni joyida o&apos;zgartiradi, nusxa toSorted() bilan olinadi.
        </p>
      </Panel>
    </div>
  );
}
