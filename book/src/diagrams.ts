import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { CACHE, ROOT, ensureDir, fontFaceCss } from "./paths";

/**
 * ```mermaid bloklari chop etish uchun bir marta chiziladi va keshlanadi:
 *  - SVG (PDF uchun, vektor): matn <text> bilan, foreignObject'siz, oq-qora "neutral" mavzu;
 *  - PNG (EPUB uchun, 2x): Kindle va telefon o'quvchilari SVG'ni har xil ko'rsatadi, rasm esa hamma joyda bir xil.
 */
export type Diagram = { hash: string; svg: string; png: string; width: number; height: number };

const DIR = path.join(CACHE, "diagrams");
// Konfiguratsiya o'zgarsa keshni yangilash uchun versiya.
const VERSION = "v4";

const CONFIG = {
  startOnLoad: false,
  theme: "neutral",
  htmlLabels: false,
  fontFamily: "IBM Plex Sans",
  fontSize: 14,
  // Kitob sahifasi tor: tugunlar orasi va matn o'rash eni veb-dagidan ixchamroq.
  flowchart: { htmlLabels: false, useMaxWidth: false, curve: "basis", nodeSpacing: 28, rankSpacing: 34, padding: 8, wrappingWidth: 150 },
  sequence: { useMaxWidth: false, mirrorActors: false, actorMargin: 18, width: 120, boxMargin: 6, noteMargin: 6, messageMargin: 30, wrap: true },
  class: { useMaxWidth: false },
  state: { useMaxWidth: false },
  er: { useMaxWidth: false },
  gantt: { useMaxWidth: false },
  securityLevel: "strict",
};

export const diagramHash = (src: string) => crypto.createHash("sha256").update(VERSION + src).digest("hex").slice(0, 16);

function cached(hash: string): Diagram | null {
  const meta = path.join(DIR, `${hash}.json`);
  if (!fs.existsSync(meta)) return null;
  const m = JSON.parse(fs.readFileSync(meta, "utf8")) as { width: number; height: number };
  return { hash, svg: fs.readFileSync(path.join(DIR, `${hash}.svg`), "utf8"), png: path.join(DIR, `${hash}.png`), ...m };
}

export async function renderDiagrams(sources: string[]): Promise<Map<string, Diagram>> {
  ensureDir(DIR);
  const out = new Map<string, Diagram>();
  const todo: { hash: string; src: string }[] = [];
  for (const src of new Set(sources)) {
    const hash = diagramHash(src);
    const hit = cached(hash);
    if (hit) out.set(hash, hit);
    else todo.push({ hash, src });
  }
  if (todo.length === 0) return out;

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ deviceScaleFactor: 2 });
    const stage = path.join(DIR, "_stage.html");
    fs.writeFileSync(
      stage,
      `<!doctype html><html><head><meta charset="utf-8"><style>${fontFaceCss()}
       body{margin:0;background:#fff;font-family:"IBM Plex Sans"} #stage{display:inline-block;padding:8px}</style></head>
       <body><div id="stage"></div></body></html>`,
    );
    // file:// sahifa: shriftlar ham file:// dan yuklanadi (about:blank'dan bloklanadi).
    await page.goto(pathToFileURL(stage).href);
    await page.addScriptTag({ path: path.join(ROOT, "node_modules", "mermaid", "dist", "mermaid.min.js") });
    await page.evaluate(async (config) => {
      await document.fonts.load('14px "IBM Plex Sans"');
      await document.fonts.load('bold 14px "IBM Plex Sans"');
      (window as unknown as { mermaid: { initialize(c: unknown): void } }).mermaid.initialize(config);
    }, CONFIG);

    for (const { hash, src } of todo) {
      const result = await page.evaluate(
        async ({ id, src }) => {
          const m = (window as unknown as { mermaid: { render(id: string, s: string): Promise<{ svg: string }> } }).mermaid;
          try {
            const { svg } = await m.render(id, src);
            const stage = document.getElementById("stage")!;
            stage.innerHTML = svg;
            const el = stage.querySelector("svg")!;
            // Mermaid viewBox'i ba'zan chizilgan narsani to'liq qamramaydi (uzun yozuvlar, sequence izohlari):
            // kitobda u o'ng chetidan qirqilib qoladi. viewBox haqiqiy chegaraga (getBBox) kengaytiriladi.
            const vb = el.viewBox.baseVal;
            const bb = el.getBBox();
            const pad = 4;
            const x0 = Math.min(vb.x, bb.x - pad), y0 = Math.min(vb.y, bb.y - pad);
            const x1 = Math.max(vb.x + vb.width, bb.x + bb.width + pad), y1 = Math.max(vb.y + vb.height, bb.y + bb.height + pad);
            const grew = x1 - x0 - vb.width > 1 || y1 - y0 - vb.height > 1;
            el.setAttribute("viewBox", `${x0} ${y0} ${x1 - x0} ${y1 - y0}`);
            el.setAttribute("width", String(x1 - x0));
            el.setAttribute("height", String(y1 - y0));
            el.style.maxWidth = "";
            const box = el.getBoundingClientRect();
            return { svg: stage.innerHTML, width: Math.ceil(box.width), height: Math.ceil(box.height), grew };
          } catch (e) {
            return { error: String(e) };
          }
        },
        { id: `d${hash}`, src },
      );
      if ("error" in result) throw new Error(`mermaid diagramma chizilmadi (${hash}): ${result.error}\n${src}`);
      if (result.grew) console.log(`diagramma ${hash}: viewBox kengaytirildi\n${src.split("\n").slice(0, 3).join(" | ")}`);
      if (result.svg.includes("<foreignObject")) throw new Error(`diagramma ${hash}: foreignObject qoldi (htmlLabels)`);
      const png = path.join(DIR, `${hash}.png`);
      await page.locator("#stage svg").screenshot({ path: png, omitBackground: false });
      fs.writeFileSync(path.join(DIR, `${hash}.svg`), result.svg);
      fs.writeFileSync(path.join(DIR, `${hash}.json`), JSON.stringify({ width: result.width, height: result.height }));
      out.set(hash, { hash, svg: result.svg, png, width: result.width, height: result.height });
    }
  } finally {
    await browser.close();
  }
  return out;
}

/** Flowchart ikkala yo'nalishda chiziladi (LR va TB): kitob sahifasiga qaysi biri yirikroq sig'sa, o'sha tanlanadi. */
export function diagramVariants(src: string): string[] {
  const m = /^(\s*(?:flowchart|graph)\s+)(LR|RL|TB|TD|BT)\b/m.exec(src);
  if (!m) return [src];
  const other = m[2] === "LR" || m[2] === "RL" ? "TB" : "LR";
  const flipped = src.replace(m[0], m[1] + other);
  const vertical = other === "TB" ? flipped : src;
  // Vertikal zanjir uchun matn kengroq o'raladi: tugunlar pastroq bo'lib, diagramma sahifa bo'yiga sig'adi.
  return [src, flipped, `%%{init: {"flowchart": {"wrappingWidth": 300, "rankSpacing": 26}}}%%\n${vertical}`];
}

export type Placement = { diagram: Diagram; scale: number; rotate: boolean };

/**
 * Sahifaga eng yirik ko'rinadigan variantni tanlaydi: masshtab = min(eni, bo'yi, 1).
 * Juda kichrayib ketadigan keng diagramma 90° burilib, alohida sahifaga qo'yiladi.
 */
export function placeDiagram(variants: Diagram[], box: { width: number; height: number }): Placement {
  const fit = (w: number, h: number) => Math.min(box.width / w, box.height / h, 1);
  let best: Placement = { diagram: variants[0], scale: 0, rotate: false };
  for (const d of variants) {
    const s = fit(d.width, d.height);
    if (s > best.scale) best = { diagram: d, scale: s, rotate: false };
  }
  if (best.scale < 0.55)
    for (const d of variants) {
      const s = fit(d.height, d.width) * 0.95; // burilgan sahifa o'qishga biroz noqulay: teng bo'lsa burmaymiz
      if (s > best.scale * 1.25) best = { diagram: d, scale: s / 0.95, rotate: true };
    }
  return best;
}
