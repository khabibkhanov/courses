"use client";

import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { Search } from "lucide-react";
import { nextLesson, passedCount, useProgress } from "@/lib/progress";
import { CATEGORY_LABELS, LEVEL_LABELS, type CatalogCourse } from "@/lib/catalog";

type Category = CatalogCourse["category"] | "all";

/** Kurslar katalogi: qidiruv, yo'nalish bo'yicha filtr va kartalar. Kurslar ko'payganda ham sig'adi. */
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
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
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
                <span className="ml-1.5 font-mono text-xs opacity-70">{count}</span>
              </button>
            );
          })}
        </div>
        <label className="flex items-center gap-2 rounded-lg border border-rule bg-sheet px-3 py-2 text-sm md:w-72">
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
        <p className="rounded-xl border border-dashed border-rule p-10 text-center text-muted">
          Bu filtr bo&apos;yicha kurs topilmadi.
        </p>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((c) => (
            <li key={c.slug}>
              <CourseCard course={c} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function CourseCard({ course: c }: { course: CatalogCourse }) {
  const progress = useProgress(c.slug);
  const done = passedCount(progress);
  const next = nextLesson(c.published, progress);
  const pct = Math.round((done / c.total) * 100);

  return (
    <article
      style={{ "--line": c.color } as React.CSSProperties}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-rule bg-sheet transition-colors hover:border-line/70"
    >
      <span aria-hidden className="h-1.5 bg-line" />
      <div className="flex flex-1 flex-col p-5">
        <p className="flex justify-between gap-2 font-mono text-[0.7rem] uppercase tracking-wider text-muted">
          <span>{CATEGORY_LABELS[c.category]}</span>
          <span>{LEVEL_LABELS[c.level]}</span>
        </p>
        <h3 className="mt-3 text-xl font-semibold tracking-tight">
          <Link href={`/${c.slug}`} className="after:absolute after:inset-0 group-hover:text-line">
            {c.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{c.subtitle}</p>

        <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-rule bg-rule text-sm">
          <div className="bg-sheet px-3 py-2">
            <dt className="font-mono text-[0.65rem] uppercase tracking-wider text-muted">Modul</dt>
            <dd className="font-medium">{c.modules}</dd>
          </div>
          <div className="bg-sheet px-3 py-2">
            <dt className="font-mono text-[0.65rem] uppercase tracking-wider text-muted">Dars</dt>
            <dd className="font-medium">
              {c.published.length === c.total ? c.total : `${c.published.length} / ${c.total}`}
            </dd>
          </div>
        </dl>

        <div className="mt-auto pt-5">
          {done > 0 && (
            <div className="mb-3">
              <div className="flex justify-between text-xs text-muted">
                <span>
                  {done} / {c.total} o&apos;tildi
                </span>
                <span>{pct}%</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-soft">
                <div className="h-full rounded-full bg-line" style={{ width: `${pct}%` }} />
              </div>
            </div>
          )}
          {c.published.length === 0 ? (
            <p className="text-sm text-muted">Darslar tayyorlanmoqda.</p>
          ) : next !== undefined ? (
            <Link
              href={`/${c.slug}/dars/${next}`}
              className="relative z-10 flex items-center justify-between gap-3 rounded-lg bg-line px-3.5 py-2.5 text-sm text-white hover:brightness-110"
            >
              <span className="truncate">
                <span className="opacity-85">{done === 0 ? "Boshlash" : "Davom ettirish"}: </span>
                {next}. {c.titles[next]}
              </span>
              <span aria-hidden>&rarr;</span>
            </Link>
          ) : (
            <p className="text-sm text-done">Ochiq darslarning hammasi o&apos;tildi.</p>
          )}
        </div>
      </div>
    </article>
  );
}
