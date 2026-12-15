"use client";

import { useSyncExternalStore } from "react";

/**
 * Dars o'qish sozlamalari (shrift, o'lcham, kenglik, fokus rejimi). Brauzerda saqlanadi va
 * <html data-read-*> atributlari orqali CSS'ga beriladi (globals.css, "O'qish sozlamalari").
 */
export type ReaderPrefs = {
  font: "sans" | "serif";
  /** READER_SIZES indeksi. */
  size: number;
  width: "narrow" | "normal" | "wide";
  focus: boolean;
};

export const READER_SIZES = ["15px", "16px", "17px", "19px", "21px"] as const;
export const DEFAULT_PREFS: ReaderPrefs = { font: "sans", size: 2, width: "normal", focus: false };

const KEY = "reader-prefs";

/**
 * Sahifa chizilishidan oldin ishlaydigan skript: saqlangan sozlamani <html>ga qo'yadi, shunda
 * matn avval standart ko'rinishda chiqib, keyin sakramaydi. apply() bilan bir xil atributlar.
 */
export const READER_PREFS_SCRIPT = `try{var p=JSON.parse(localStorage.getItem("${KEY}")||"{}"),d=document.documentElement.dataset,s=${JSON.stringify(READER_SIZES)};if(p.font==="serif")d.readFont="serif";if(s[p.size])d.readSize=p.size;if(p.width==="narrow"||p.width==="wide")d.readWidth=p.width;if(p.focus)d.readFocus=""}catch(e){}`;

function apply(p: ReaderPrefs) {
  const d = document.documentElement.dataset;
  const set = (k: string, v: string | null) => (v === null ? delete d[k] : (d[k] = v));
  set("readFont", p.font === "serif" ? "serif" : null);
  set("readSize", String(p.size));
  set("readWidth", p.width === "normal" ? null : p.width);
  set("readFocus", p.focus ? "" : null);
}

let cached: ReaderPrefs | null = null;
const listeners = new Set<() => void>();

function read(): ReaderPrefs {
  if (cached) return cached;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<ReaderPrefs>;
    cached = {
      font: raw.font === "serif" ? "serif" : "sans",
      size: Number.isInteger(raw.size) && READER_SIZES[raw.size!] ? raw.size! : DEFAULT_PREFS.size,
      width: raw.width === "narrow" || raw.width === "wide" ? raw.width : "normal",
      focus: raw.focus === true,
    };
  } catch {
    cached = DEFAULT_PREFS;
  }
  return cached;
}

export function setReaderPrefs(patch: Partial<ReaderPrefs>) {
  const next = { ...read(), ...patch };
  cached = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Saqlab bo'lmasa ham shu sahifada ishlayveradi.
  }
  apply(next);
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useReaderPrefs(): ReaderPrefs {
  return useSyncExternalStore(subscribe, read, () => DEFAULT_PREFS);
}
