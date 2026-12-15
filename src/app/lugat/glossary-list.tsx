"use client";

import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { Search } from "lucide-react";

export type GlossaryItem = {
  slug: string;
  term: string;
  aliases: string[];
  uz: string;
  href: string;
  where: string;
  color: string;
  course: string;
};

const LETTERS = ["#", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];

const letter = (term: string) => {
  const c = term[0]?.toUpperCase() ?? "#";
  return /[A-Z]/.test(c) ? c : "#";
};

/** Lug'at ro'yxati: harf bo'yicha guruhlar, harfga sakrash, kurs filtri va atama, sinonim yoki izoh bo'yicha qidiruv. */
export function GlossaryList({ items }: { items: GlossaryItem[] }) {
  const [query, setQuery] = useState("");
  const [course, setCourse] = useState<string | null>(null);
  const q = useDeferredValue(query.trim().toLowerCase());
  const courses = [...new Map(items.map((i) => [i.course, i.color])).entries()];
  const shown = items.filter(
    (i) =>
      (!course || i.course === course) && (!q || [i.term, ...i.aliases, i.uz].some((s) => s.toLowerCase().includes(q))),
  );
  // Map.groupBy eski brauzerlarda yo'q.
  const groups = new Map<string, GlossaryItem[]>();
  for (const i of shown) groups.set(letter(i.term), [...(groups.get(letter(i.term)) ?? []), i]);

  return (
    <>
      <div className="sticky top-14 z-10 -mx-4 border-b border-rule bg-paper/90 px-4 pt-6 pb-3 backdrop-blur">
        <label className="flex items-center gap-2 rounded-lg border border-rule bg-sheet px-3 py-2 focus-within:border-muted">
          <Search size={16} className="shrink-0 text-muted" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Atama yoki izoh bo'yicha qidirish"
            aria-label="Lug'atdan qidirish"
            className="w-full bg-transparent outline-none placeholder:text-muted"
          />
        </label>
        <div role="radiogroup" aria-label="Kurs" className="mt-3 flex gap-1.5 overflow-x-auto pb-1 text-sm sm:flex-wrap">
          {[null, ...courses.map(([c]) => c)].map((c) => {
            const on = course === c;
            const color = courses.find(([x]) => x === c)?.[1];
            return (
              <button
                key={c ?? "all"}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setCourse(c)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 transition-colors ${
                  on ? "border-ink bg-ink text-paper" : "border-rule text-muted hover:text-ink"
                }`}
              >
                {color && <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: color }} />}
                {c ?? "Hammasi"}
              </button>
            );
          })}
        </div>
        <nav aria-label="Harflar" className="mt-2 flex flex-wrap gap-x-0.5 text-sm">
          {LETTERS.map((l) =>
            groups.has(l) ? (
              <a key={l} href={`#harf-${l === "#" ? "0" : l}`} className="rounded px-1.5 py-0.5 font-medium hover:bg-soft">
                {l}
              </a>
            ) : (
              <span key={l} className="px-1.5 py-0.5 text-muted/40">
                {l}
              </span>
            ),
          )}
        </nav>
      </div>

      {shown.length === 0 && <p className="mt-8 text-muted">Hech narsa topilmadi.</p>}

      {[...groups].map(([l, list]) => (
        <section key={l} id={`harf-${l === "#" ? "0" : l}`} className="mt-10 scroll-mt-64">
          <h2 className="border-b border-rule pb-1 text-sm font-semibold text-muted">{l}</h2>
          <dl>
            {list.map((i) => (
              <div key={i.slug} id={i.slug} className="scroll-mt-64 border-b border-rule py-4 target:bg-soft">
                <dt className="font-semibold">
                  {i.term}
                  {i.aliases.length > 0 && <span className="font-normal text-muted"> ({i.aliases.join(", ")})</span>}
                </dt>
                <dd className="mt-1 leading-relaxed">{i.uz}</dd>
                <dd className="mt-2 flex items-center gap-2 text-sm text-muted">
                  <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: i.color }} />
                  <Link href={i.href} className="underline-offset-2 hover:text-ink hover:underline">
                    {i.where}
                  </Link>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </>
  );
}
