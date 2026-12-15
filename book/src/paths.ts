import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const ROOT = process.cwd();
export const BOOK = path.join(ROOT, "book");
export const CACHE = path.join(BOOK, ".cache");
export const DIST = path.join(BOOK, "dist");

export function ensureDir(dir: string) {
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

const FONT_FAMILIES = [
  { family: "IBM Plex Serif", pkg: "ibm-plex-serif", weights: [400, 600, 700] },
  { family: "IBM Plex Sans", pkg: "ibm-plex-sans", weights: [400, 600, 700] },
  { family: "IBM Plex Mono", pkg: "ibm-plex-mono", weights: [400, 600] },
];
// Matnda o'zbek lotin, ozgina kirill (ДУТ) va yunon (µ, Δ) belgilar bor.
const SUBSETS = ["latin", "latin-ext", "cyrillic", "greek"];

export type FontFile = { family: string; weight: number; style: "normal" | "italic"; file: string };

/** Kitobda ishlatiladigan shriftlar: @fontsource paketlaridagi woff2 fayllar (Chromium PDF'ga ichiga joylaydi). */
export function fontFiles(): FontFile[] {
  const out: FontFile[] = [];
  for (const f of FONT_FAMILIES)
    for (const weight of f.weights)
      for (const style of ["normal", "italic"] as const)
        for (const subset of SUBSETS) {
          const file = path.join(ROOT, "node_modules", "@fontsource", f.pkg, "files", `${f.pkg}-${subset}-${weight}-${style}.woff2`);
          if (fs.existsSync(file)) out.push({ family: f.family, weight, style, file });
        }
  return out;
}

/** @font-face qoidalari; url fayl manzilini qaytaradigan funksiya bilan (file:// yoki EPUB ichidagi nisbiy yo'l). */
export function fontFaceCss(url: (f: FontFile) => string = (f) => pathToFileURL(f.file).href): string {
  return fontFiles()
    .map((f) => `@font-face{font-family:"${f.family}";font-weight:${f.weight};font-style:${f.style};src:url("${url(f)}") format("woff2");}`)
    .join("\n");
}
