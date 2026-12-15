"use client";

import Link from "next/link";
import { Check, ChevronDown, Lock } from "lucide-react";
import { nextLesson, passedCount, useProgress } from "@/lib/progress";

export type SyllabusModule = { n: number; title: string; goal?: string; lessons: { n: number; title: string }[] };
type Props = { course: string; modules: SyllabusModule[]; published: number[] };

/**
 * Kurs dasturi: har modul ochiladigan blok, ichida darslar nomi bilan. Hozirgi dars moduli ochiq turadi,
 * o'tilgan darslar belgilanadi, yozilmagan darslar qulflangan ko'rinadi.
 */
export function CourseSyllabus({ course, modules, published }: Props) {
  const progress = useProgress(course);
  const current = nextLesson(published, progress);
  const total = modules.reduce((s, m) => s + m.lessons.length, 0);
  const open = new Set(published);

  return (
    <section id="dastur" className="scroll-mt-20">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Kurs dasturi</h2>
        <p className="text-sm text-muted">
          {passedCount(progress)} / {total} o&apos;tildi
        </p>
      </div>

      <ol className="space-y-3">
        {modules.map((m) => {
          const passed = m.lessons.filter((l) => progress[l.n]?.passed).length;
          const here = m.lessons.some((l) => l.n === current);
          return (
            <li key={m.n}>
              <details
                open={here || (current === undefined && m.n === modules[0]?.n)}
                className="group rounded-2xl border border-rule bg-sheet open:shadow-[0_1px_0_var(--rule)]"
              >
                <summary className="flex cursor-pointer list-none items-start gap-4 p-5 sm:p-6 [&::-webkit-details-marker]:hidden">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-semibold tabular-nums ${
                      passed === m.lessons.length ? "bg-line text-white" : "bg-line/12 text-line"
                    }`}
                  >
                    {passed === m.lessons.length ? <Check size={18} aria-label="Modul tugadi" /> : m.n}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-semibold leading-snug">{m.title}</span>
                    {m.goal && <span className="mt-1 block max-w-[70ch] text-sm leading-relaxed text-muted">{m.goal}</span>}
                    <span className="mt-3 flex items-center gap-3 text-sm text-muted">
                      <span className="h-1.5 w-28 overflow-hidden rounded-full bg-line/15">
                        <span className="block h-full bg-line" style={{ width: `${(passed / m.lessons.length) * 100}%` }} />
                      </span>
                      {passed > 0 ? `${passed} / ${m.lessons.length} dars` : `${m.lessons.length} dars`}
                    </span>
                  </span>
                  <ChevronDown size={20} aria-hidden className="mt-2 shrink-0 text-muted transition-transform group-open:rotate-180" />
                </summary>

                <ol className="border-t border-rule px-2 py-2 sm:px-3">
                  {m.lessons.map((l) => {
                    const done = progress[l.n]?.passed;
                    const isNext = l.n === current;
                    const row = (
                      <>
                        <span className="w-8 shrink-0 text-right text-sm text-muted tabular-nums">{l.n}</span>
                        <span className={`min-w-0 flex-1 leading-snug ${open.has(l.n) ? "" : "text-muted"}`}>{l.title}</span>
                        {isNext && (
                          <span className="shrink-0 rounded-full bg-line px-2.5 py-0.5 text-xs font-medium text-white">Keyingi</span>
                        )}
                        {done && <Check size={16} className="shrink-0 text-done" aria-label="O'tildi" />}
                        {!open.has(l.n) && <Lock size={14} className="shrink-0 text-muted" aria-label="Hali yozilmagan" />}
                      </>
                    );
                    const cls = `flex items-center gap-3 rounded-lg px-3 py-2.5 ${isNext ? "bg-line/10" : ""}`;
                    return (
                      <li key={l.n}>
                        {open.has(l.n) ? (
                          <Link href={`/${course}/dars/${l.n}`} className={`${cls} hover:bg-soft`}>
                            {row}
                          </Link>
                        ) : (
                          <span className={cls}>{row}</span>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </details>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
