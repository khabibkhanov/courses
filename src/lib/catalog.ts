import type { Course } from "./content/schema";

/** Katalog filtrlari va kartalardagi nomlar (course.yaml: category, level). */
export const CATEGORY_LABELS: Record<Course["category"], string> = {
  asoslar: "Asoslar",
  tillar: "Dasturlash tillari",
  arxitektura: "Arxitektura va kod sifati",
  xavfsizlik: "Xavfsizlik",
};

export const LEVEL_LABELS: Record<Course["level"], string> = {
  boshlangich: "Boshlang'ich",
  orta: "O'rta",
  ilgor: "Ilg'or",
};

/** Bosh sahifa katalogiga serverdan beriladigan kurs kartasi ma'lumoti. */
export type CatalogCourse = {
  slug: string;
  title: string;
  subtitle: string;
  color: string;
  category: Course["category"];
  level: Course["level"];
  /** Modullar tartibda: nomi va dars raqamlari (kurs chizig'i uchun). */
  modules: { title: string; lessons: number[] }[];
  total: number;
  published: number[];
  /** Kurs boshidan hamma ochiq darslar uchun nomi: "Davom ettirish" tugmasi uchun. */
  titles: Record<number, string>;
};
