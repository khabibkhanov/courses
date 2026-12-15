"use client";

import Link from "next/link";
import { nextLesson, passedCount, useProgress } from "@/lib/progress";
import type { CatalogCourse } from "@/lib/catalog";

/**
 * Bosh sahifa yuqorisidagi "Davom ettirish" ro'yxati: boshlangan kurslar (progress brauzerda).
 * Hech qaysi kurs boshlanmagan bo'lsa, ro'yxat o'rniga `fallback` ko'rinadi (globals.css, .continue).
 */
export function ContinueLearning({ courses, fallback }: { courses: CatalogCourse[]; fallback: React.ReactNode }) {
  return (
    <div className="continue rounded-2xl border border-rule bg-sheet p-5 sm:p-6">
      <div className="continue-list">
        <p className="mb-4 font-mono text-xs uppercase tracking-wider text-muted">Davom ettirish</p>
        <ul className="space-y-3">
          {courses.map((c) => (
            <ContinueItem key={c.slug} course={c} />
          ))}
        </ul>
      </div>
      <div className="continue-empty">{fallback}</div>
    </div>
  );
}

function ContinueItem({ course: c }: { course: CatalogCourse }) {
  const progress = useProgress(c.slug);
  const done = passedCount(progress);
  const next = nextLesson(c.published, progress);
  if (done === 0 || next === undefined) return null;
  const pct = Math.round((done / c.total) * 100);

  return (
    <li style={{ "--line": c.color } as React.CSSProperties}>
      <Link href={`/${c.slug}/dars/${next}`} className="group block rounded-xl border border-rule p-3 hover:border-line/70">
        <span className="flex items-baseline justify-between gap-3 text-sm">
          <span className="font-semibold group-hover:text-line">{c.title}</span>
          <span className="font-mono text-xs text-muted">{pct}%</span>
        </span>
        <span className="mt-1 block truncate text-sm text-muted">
          {next}. {c.titles[next]}
        </span>
        <span className="mt-2 block h-1 overflow-hidden rounded-full bg-soft">
          <span className="block h-full rounded-full bg-line" style={{ width: `${pct}%` }} />
        </span>
      </Link>
    </li>
  );
}
