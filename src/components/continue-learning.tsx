"use client";

import Link from "next/link";
import { nextLesson, passedCount, useProgress } from "@/lib/progress";
import type { CatalogCourse } from "@/lib/catalog";

/**
 * Bosh sahifa yuqorisidagi "Davom ettirish" ro'yxati: boshlangan kurslar (progress brauzerda).
 * Hech qaysi kurs boshlanmagan bo'lsa, blok ko'rinmaydi (globals.css, .continue). Qahramonning to'q fonida turadi.
 */
export function ContinueLearning({ courses }: { courses: CatalogCourse[] }) {
  return (
    <div className="continue rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md">
      <p className="mb-4 text-sm font-medium text-[var(--xr-ink)]">Siz to&apos;xtagan joy</p>
      <ul className="space-y-3">
        {courses.map((c) => (
          <ContinueItem key={c.slug} course={c} />
        ))}
      </ul>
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
      <Link href={`/${c.slug}/dars/${next}`} className="group block rounded-xl border border-white/10 p-3 transition-colors hover:border-line">
        <span className="flex items-baseline justify-between gap-3 text-sm">
          <span className="font-semibold text-[var(--xr-ink)]">{c.title}</span>
          <span className="text-xs text-[var(--xr-muted)]">{pct}%</span>
        </span>
        <span className="mt-1 block truncate text-sm text-[var(--xr-muted)]">
          {next}. {c.titles[next]}
        </span>
        <span className="mt-2 block h-1 overflow-hidden rounded-full bg-white/10">
          <span className="block h-full rounded-full bg-line" style={{ width: `${pct}%` }} />
        </span>
      </Link>
    </li>
  );
}
