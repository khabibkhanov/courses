/**
 * Kurs darslarini qayta raqamlash qadamlari (content/<kurs>/renumber.json).
 * Dars raqami URL, progress (localStorage), baho va izohlar (baza) uchun kalit, shuning uchun
 * raqamlar o'zgarganda eski qiymatlar shu xarita bo'yicha ko'chiriladi:
 * - brauzerda: src/lib/progress.ts (birinchi o'qishda, yangi kalitga);
 * - bazada: src/lib/renumber-db.ts (production'da, yangi kod birinchi so'rovda, bir marta; har qator
 *   `numbering` ustunida qaysi raqamlashda yozilganini saqlaydi).
 * Kontent (fayllar, darslar orasidagi havolalar, lug'at): scripts/renumber-content.py.
 */
import appsec from "../../content/appsec/renumber.json";
import cleanCode from "../../content/clean-code/renumber.json";
import cs50 from "../../content/cs50/renumber.json";
import go from "../../content/go/renumber.json";
import systemDesign from "../../content/system-design/renumber.json";

export type RenumberStep = {
  id: string;
  /** eski raqam -> yangi raqam (kursning barcha darslari). */
  map: Record<string, number>;
  /** bo'lingan darslar: eski raqam -> ikkinchi qismning yangi raqami (progress birinchi qismga o'tadi). */
  split: Record<string, number>;
  /** bo'linmagan, lekin playground bloklari tartibi o'zgargan darslar (eski raqam): saqlangan mashqlar olib tashlanadi. */
  resetExercises?: number[];
};

export const RENUMBER: Record<string, RenumberStep[]> = { appsec, "clean-code": cleanCode, cs50, go, "system-design": systemDesign };

/** Raqam kalitli obyektni qadam bo'yicha ko'chiradi; xaritada yo'q kalitlar o'zgarmaydi. */
export function renumberKeys<T>(data: Record<string, T>, step: RenumberStep, onChanged?: (v: T) => T): Record<string, T> {
  const out: Record<string, T> = {};
  for (const [k, v] of Object.entries(data)) {
    const n = step.map[k];
    const changed = k in step.split || (step.resetExercises ?? []).includes(Number(k));
    out[n === undefined ? k : String(n)] = n !== undefined && changed && onChanged ? onChanged(v) : v;
  }
  return out;
}

/** Kursning joriy raqamlash qadami (qadam bo'lmasa null): mijoz baho va izoh bilan yuboradi. */
export const currentNumbering = (course: string): string | null => stepsOf(course).at(-1)?.id ?? null;

export const stepsOf = (course: string): RenumberStep[] => (Object.hasOwn(RENUMBER, course) ? RENUMBER[course] : []);

/**
 * `numbering` dan keyingi qadamlar: yo'q bo'lsa (deploy'dan oldin ochilgan sahifa) hammasi,
 * bu server bilmaydigan qadam bo'lsa (yangiroq build'dan) hech biri.
 */
export function pendingSteps(course: string, numbering?: string | null): RenumberStep[] {
  const steps = stepsOf(course);
  if (numbering == null) return steps;
  const i = steps.findIndex((s) => s.id === numbering);
  return i === -1 ? [] : steps.slice(i + 1);
}
