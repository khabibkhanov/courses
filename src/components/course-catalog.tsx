"use client";

import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { nextLesson, passedCount, useProgress } from "@/lib/progress";
import { onColor } from "@/lib/color";
import { CATEGORY_LABELS, LEVEL_LABELS, type CatalogCourse } from "@/lib/catalog";

type Category = CatalogCourse["category"] | "all";

/** Kurslar katalogi: qidiruv, yo'nalish filtri va har kurs uchun bitta keng qator. Kurslar ko'payganda ham sig'adi. */
export function CourseCatalog({ courses }: { courses: CatalogCourse[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("all");
  const q = useDeferredValue(query.trim().toLowerCase());

  const categories = (Object.keys(CATEGORY_LABELS) as CatalogCourse["category"][]).filter((c) =>
    courses.some((x) => x.category === c),
  );
  const shown = courses.filter(
    (c) =>
      (category === "all" || c.category === category) &&
      (!q || `${c.title} ${c.subtitle}`.toLowerCase().includes(q)),
  );

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div role="radiogroup" aria-label="Yo'nalish" className="flex flex-wrap gap-2">
          {(["all", ...categories] as Category[]).map((c) => {
            const on = category === c;
            const count = c === "all" ? courses.length : courses.filter((x) => x.category === c).length;
            return (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setCategory(c)}
                className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                  on ? "border-ink bg-ink text-paper" : "border-rule text-muted hover:border-muted hover:text-ink"
                }`}
              >
                {c === "all" ? "Hammasi" : CATEGORY_LABELS[c]}
                <span className="ml-1.5 opacity-60">{count}</span>
              </button>
            );
          })}
        </div>
        <label className="flex items-center gap-2 rounded-full border border-rule bg-sheet px-4 py-2 text-sm md:w-72">
          <Search size={16} className="text-muted" aria-hidden />
          <span className="sr-only">Kurs qidirish</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Kurs nomi"
            className="w-full bg-transparent outline-none placeholder:text-muted"
          />
        </label>
      </div>

      {shown.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-rule p-10 text-center text-muted">
          Bu filtr bo&apos;yicha kurs yo&apos;q. Boshqa yo&apos;nalishni tanlang yoki qidiruvni tozalang.
        </p>
      ) : (
        <ul className="border-t border-rule">
          {shown.map((c) => (
            <CourseTrack key={c.slug} course={c} />
          ))}
        </ul>
      )}
    </div>
  );
}

/** Bitta kurs: katta nom, modullar chizig'i (uzunligi dars soniga mos, o'tilgani to'ldiriladi) va tugma. */
function CourseTrack({ course: c }: { course: CatalogCourse }) {
  const progress = useProgress(c.slug);
  const done = passedCount(progress);
  const next = nextLesson(c.published, progress);

  return (
    <li
      style={{ "--line": c.color } as React.CSSProperties}
      className="group relative grid gap-x-10 gap-y-5 border-b border-rule py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] md:py-10"
    >
      <span
        aria-hidden
        className="absolute top-8 bottom-8 -left-4 w-1 origin-top scale-y-50 rounded-full bg-line opacity-0 transition duration-300 group-hover:scale-y-100 group-hover:opacity-100 md:top-10 md:bottom-10"
      />
      <div>
        <h3 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          <Link href={`/${c.slug}`} className="transition-colors after:absolute after:inset-0 group-hover:text-line">
            {c.title}
          </Link>
        </h3>
        <p className="mt-2 max-w-[48ch] leading-relaxed text-muted">{c.subtitle}</p>
        <p className="mt-3 text-sm text-muted">
          {CATEGORY_LABELS[c.category]}, {LEVEL_LABELS[c.level].toLowerCase()} daraja
        </p>
      </div>

      <div className="flex flex-col justify-center gap-4">
        <ol aria-label={`${c.modules.length} modul`} className="flex h-3 gap-1">
          {c.modules.map((m) => {
            const passed = m.lessons.filter((n) => progress[n]?.passed).length;
            return (
              <li key={m.title} style={{ flexGrow: m.lessons.length }} className="group/m relative z-10 basis-0">
                <span className="absolute inset-0 overflow-hidden rounded-full bg-line/20 transition-colors group-hover/m:bg-line/45">
                  <span className="absolute inset-y-0 left-0 bg-line" style={{ width: `${(passed / m.lessons.length) * 100}%` }} />
                </span>
                {/* Kengroq ko'rinmas maydon: ingichka chiziq ustiga sichqonchani olib borish oson bo'lsin. */}
                <span aria-hidden className="absolute -inset-y-3 inset-x-0" />
                <span className="pointer-events-none absolute bottom-full left-1/2 mb-3 w-max max-w-56 -translate-x-1/2 translate-y-1 rounded-lg bg-ink px-3 py-2 text-xs leading-snug text-paper opacity-0 shadow-lg transition group-hover/m:translate-y-0 group-hover/m:opacity-100">
                  <span className="font-semibold">{m.title}</span>
                  <span className="block opacity-70">
                    {m.lessons.length} dars{passed > 0 ? `, ${passed} tasi o'tildi` : ""}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm">
          <span className="text-muted">
            {c.modules.length} modul, {c.published.length === c.total ? c.total : `${c.published.length} / ${c.total}`} dars
            {done > 0 && `, ${done} tasi o'tildi`}
          </span>
          {c.published.length === 0 ? (
            <span className="text-muted">Darslar tayyorlanmoqda</span>
          ) : next !== undefined ? (
            <Link
              href={`/${c.slug}/dars/${next}`}
              style={{ color: onColor(c.color) }}
              className="relative z-10 inline-flex max-w-full items-center gap-2 rounded-full bg-line px-4 py-2 font-medium transition hover:brightness-110"
            >
              <span className="truncate">
                {done === 0 ? "Boshlash" : `Davom ettirish: ${next}-dars`}
              </span>
              <ArrowRight size={16} aria-hidden className="shrink-0" />
            </Link>
          ) : (
            <span className="text-done">Ochiq darslar o&apos;tildi</span>
          )}
        </div>
      </div>
    </li>
  );
}
