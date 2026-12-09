/**
 * Kurs darslarini qayta raqamlash qadamlari (content/<kurs>/renumber.json).
 * Dars raqami URL, progress (localStorage), baho va izohlar (baza) uchun kalit, shuning uchun
 * raqamlar o'zgarganda eski qiymatlar shu xarita bo'yicha ko'chiriladi:
 * - brauzerda: src/lib/progress.ts (birinchi o'qishda, bir marta);
 * - bazada: scripts/migrate.ts (production build'da, bir marta).
 * Kontent (fayllar, darslar orasidagi havolalar, lug'at): scripts/renumber-content.py.
 */
import cs50 from "../../content/cs50/renumber.json";

export type RenumberStep = {
  id: string;
  /** eski raqam -> yangi raqam (kursning barcha darslari). */
  map: Record<string, number>;
  /** bo'lingan darslar: eski raqam -> ikkinchi qismning yangi raqami (progress birinchi qismga o'tadi). */
  split: Record<string, number>;
};

export const RENUMBER: Record<string, RenumberStep[]> = { cs50 };

/** Raqam kalitli obyektni qadam bo'yicha ko'chiradi; xaritada yo'q kalitlar o'zgarmaydi. */
export function renumberKeys<T>(data: Record<string, T>, step: RenumberStep, onSplit?: (v: T) => T): Record<string, T> {
  const out: Record<string, T> = {};
  for (const [k, v] of Object.entries(data)) {
    const n = step.map[k];
    out[n === undefined ? k : String(n)] = n !== undefined && k in step.split && onSplit ? onSplit(v) : v;
  }
  return out;
}
