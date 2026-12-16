"use client";

import { useSyncExternalStore } from "react";
import { renumberKeys, stepsOf } from "./renumber";

/**
 * Dars progressi brauzerda (localStorage), kalit `progress:<kurs>` (qayta raqamlangan kursda `progress:<kurs>@<qadam>`).
 * Keyin akkaunt qo'shilganda faqat shu modul almashadi.
 */
export type LessonProgress = {
  passed: boolean;
  score: number;
  answer?: string;
  checklist?: number[];
  /** Oxirgi yuborilgan baho (server ham saqlaydi, bu - formani to'ldirish uchun). */
  rating?: { stars: number; tags: string[]; comment: string };
  /** Darsdagi testli mashqlar: blok tartib raqami bo'yicha o'quvchi kodi va natijasi. */
  exercises?: Record<string, { code: string; passed: boolean }>;
};
export type CourseProgress = Record<string, LessonProgress>;

const EMPTY: CourseProgress = Object.freeze({}) as CourseProgress;

/**
 * Kurs kalitlari, eskidan yangiga: `progress:<kurs>`, keyin har qayta raqamlash qadamidan keyingisi
 * `progress:<kurs>@<qadam>` (src/lib/renumber.ts). Yangi raqamlar alohida kalitda: deploy'dan oldin
 * ochilgan tabdagi eski kod eski kalitga yozadi va ko'chirilgan progressni buzmaydi.
 */
const keys = (course: string) => [
  `progress:${course}`,
  ...stepsOf(course).map((s) => `progress:${course}@${s.id}`),
];
const key = (course: string) => keys(course).at(-1)!;

// Eski alohida saytlardagi kalitlar: birinchi o'qishda yangi kalitga ko'chiriladi.
const LEGACY: Record<string, string> = { "system-design": "sd-uz-progress", cs50: "cs50-uz-progress" };

const cache = new Map<string, CourseProgress>();

/**
 * Progressni `from`-qadamdan boshlab yangi dars raqamlariga ko'chiradi. Bo'lingan yoki playground
 * tartibi o'zgargan darsda mashqlar (blok tartib raqami bo'yicha saqlanadi), topshiriq checklist'i va
 * javobi olib tashlanadi: ular boshqa topshiriqqa tegishli.
 */
function renumber(course: string, value: CourseProgress, from: number): CourseProgress {
  return stepsOf(course)
    .slice(from)
    .reduce((acc, step) => renumberKeys(acc, step, ({ exercises: _e, checklist: _c, answer: _a, ...rest }) => rest), value);
}

/**
 * Progressni saqlash o'quvchi tanlovi bilan (kalit `progress-save`: "on" / "off"). Tanlov yo'q bo'lsa:
 * brauzerda avvaldan progress bor bo'lsa - yoqilgan (mavjud o'quvchilar hech narsa yo'qotmaydi), aks holda o'chiq.
 * O'chiq paytda progress faqat shu tab xotirasida turadi va sahifa yangilanganda yo'qoladi.
 */
const SAVE_KEY = "progress-save";
let saving: boolean | null = null;
const savingListeners = new Set<() => void>();

const isProgressKey = (k: string) => k.startsWith("progress:") || Object.values(LEGACY).includes(k);

function storedKeys(): string[] {
  const out: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && isProgressKey(k)) out.push(k);
  }
  return out;
}

export function isSavingProgress(): boolean {
  if (saving === null) {
    try {
      const v = localStorage.getItem(SAVE_KEY);
      saving = v ? v === "on" : storedKeys().length > 0;
    } catch {
      saving = false;
    }
  }
  return saving;
}

/** Yoqilganda shu paytgacha xotiradagi progress yoziladi; o'chirilganda brauzerdagi progress o'chiriladi. */
export function setSavingProgress(on: boolean) {
  try {
    localStorage.setItem(SAVE_KEY, on ? "on" : "off");
    if (!on) storedKeys().forEach((k) => localStorage.removeItem(k));
  } catch {
    // localStorage yo'q: tanlov faqat shu sessiyada amal qiladi.
  }
  saving = on;
  if (on) for (const [course, value] of cache) if (value !== EMPTY) write(course, value);
  savingListeners.forEach((l) => l());
}

function subscribeSaving(listener: () => void) {
  savingListeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === SAVE_KEY || e.key === null) {
      saving = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    savingListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useSavingProgress(): boolean {
  return useSyncExternalStore(subscribeSaving, isSavingProgress, () => true);
}

function write(course: string, value: CourseProgress): boolean {
  if (!isSavingProgress()) return false;
  try {
    localStorage.setItem(key(course), JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
const listeners = new Set<() => void>();

function parse(raw: string | null): CourseProgress | null {
  if (!raw) return null;
  try {
    const v: unknown = JSON.parse(raw);
    // Clean Code eski formati: tugatilgan dars raqamlari massivi.
    if (Array.isArray(v)) {
      return Object.fromEntries(
        v.filter((n): n is number => Number.isInteger(n)).map((n) => [String(n), { passed: true, score: 1 }]),
      );
    }
    return v && typeof v === "object" ? (v as CourseProgress) : null;
  } catch {
    return null;
  }
}

function read(course: string): CourseProgress {
  const hit = cache.get(course);
  if (hit) return hit;
  let value = EMPTY;
  try {
    const ks = keys(course);
    const current = localStorage.getItem(ks.at(-1)!);
    const parsed = parse(current);
    if (parsed) {
      value = parsed;
      // Clean Code eski formati (massiv) yangi formatda qayta yoziladi.
      if (current!.trimStart().startsWith("[")) write(course, value);
    } else {
      // Eng yangi eski kalitdan (yoki eski saytdan) olib, qolgan qadamlarni qo'llaymiz.
      let from = -1;
      let source: CourseProgress | null = null;
      for (let i = ks.length - 2; i >= 0 && !source; i--) {
        source = parse(localStorage.getItem(ks[i]));
        from = i;
      }
      if (!source && LEGACY[course]) {
        source = parse(localStorage.getItem(LEGACY[course]));
        from = 0;
      }
      if (source) {
        value = renumber(course, source, from);
        write(course, value);
      }
    }
  } catch {
    value = EMPTY;
  }
  cache.set(course, value);
  return value;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key?.startsWith("progress:")) {
      cache.clear();
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useProgress(course: string): CourseProgress {
  return useSyncExternalStore(subscribe, () => read(course), () => EMPTY);
}

export function saveProgress(course: string, n: number, patch: Partial<LessonProgress>) {
  const store = read(course);
  const prev = store[n] ?? { passed: false, score: 0 };
  const exercises = patch.exercises ? { ...prev.exercises, ...patch.exercises } : prev.exercises;
  const next = { ...store, [n]: { ...prev, ...patch, exercises, passed: prev.passed || Boolean(patch.passed) } };
  // Saqlab bo'lmasa ham sessiya davomida ishlayveradi.
  write(course, next);
  cache.set(course, next);
  listeners.forEach((l) => l());
}

/**
 * Eski saytdan (boshqa domendagi localStorage) kelgan progressni qo'shish: o'tilgan dars o'tilgan bo'lib qoladi,
 * ball - kattasi. Eski saytlar yo'naltirishda `#progress=` bilan yuboradi (components/progress-import.tsx).
 * Qaytaradi: yangi qo'shilgan o'tilgan darslar soni.
 */
export function importProgress(course: string, raw: string): number {
  // Eski saytlar qayta raqamlashdan oldingi raqamlar bilan yuboradi.
  const parsed = parse(raw);
  if (!parsed) return 0;
  // Eski saytdan progress olib kelish - saqlashni xohlagani: yoqiladi.
  if (!isSavingProgress()) setSavingProgress(true);
  const incoming = renumber(course, parsed, 0);
  const merged = { ...read(course) };
  let added = 0;
  for (const [n, p] of Object.entries(incoming)) {
    const prev = merged[n];
    if (p.passed && !prev?.passed) added++;
    merged[n] = prev
      ? { ...p, ...prev, passed: prev.passed || p.passed, score: Math.max(prev.score ?? 0, p.score ?? 0) }
      : p;
  }
  if (!write(course, merged)) return 0;
  cache.set(course, merged);
  listeners.forEach((l) => l());
  return added;
}

/** Eski saytlardagi kalitlar qaysi kursga tegishli. */
export const LEGACY_KEYS: Record<string, string> = {
  ...Object.fromEntries(Object.entries(LEGACY).map(([course, k]) => [k, course])),
  "progress:clean-code": "clean-code",
};

export const passedCount = (p: CourseProgress) => Object.values(p).filter((x) => x.passed).length;

/** Birinchi o'tilmagan ochiq dars. */
export const nextLesson = (published: number[], p: CourseProgress) => published.find((n) => !p[n]?.passed);
