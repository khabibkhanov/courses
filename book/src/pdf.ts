import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import type { Book } from "./assemble";
import { composeVolume, readCss, type Target, type Volume } from "./compose";
import { placeDiagram } from "./diagrams";
import { CACHE, DIST, ROOT, ensureDir, fontFaceCss } from "./paths";

const PX_PER_IN = 96;

export function contentBox(book: Book) {
  const { trim, margin } = book.config.print;
  return {
    width: (trim.width - margin.inside - margin.outside) * PX_PER_IN,
    // Diagramma deyarli butun sahifani egallashi mumkin (izoh satri uchun joy qoladi).
    height: (trim.height - margin.top - margin.bottom) * PX_PER_IN * 0.92,
  };
}

function pageCss(book: Book): string {
  const { trim, margin, fontSize } = book.config.print;
  return `
@page { size: ${trim.width}in ${trim.height}in; margin: ${margin.top}in ${margin.outside}in ${margin.bottom}in ${margin.inside}in; }
@page :left { margin-left: ${margin.outside}in; margin-right: ${margin.inside}in; }
@page :right { margin-left: ${margin.inside}in; margin-right: ${margin.outside}in; }
html { font-size: ${fontSize}pt; }`;
}

export function pdfHtml(book: Book, vol: Volume): string {
  const box = contentBox(book);
  const target: Target = {
    kind: "pdf",
    figure(variants) {
      const { diagram, scale } = placeDiagram(variants, box);
      return `<figure class="diagram"><div class="svg" style="width:${Math.round(diagram.width * scale)}px">${diagram.svg}</div></figure>`;
    },
  };
  return `<!doctype html><html lang="uz"><head><meta charset="utf-8"><title>${book.config.title}</title>
<style>${fontFaceCss()}\n${readCss("print.css")}\n${pageCss(book)}</style>
<script>window.PagedConfig = { auto: true, after: (flow) => {
  // Running head: chap sahifada qism, o'ng sahifada bob nomi; bob/ilova boshlanadigan sahifada yo'q.
  let part = "", chapter = "";
  document.querySelectorAll(".pagedjs_page").forEach((p) => {
    const starts = p.querySelector(".part-title, .chapter-title, .appendix-title, .front-title");
    p.querySelectorAll(".part-title, .appendix-title").forEach((h) => (part = h.textContent.trim()));
    p.querySelectorAll(".chapter-title, .appendix-title, .front-title").forEach((h) => (chapter = h.textContent.trim()));
    if (p.classList.contains("pagedjs_named_page") || p.classList.contains("pagedjs_blank_page")) return;
    const left = p.classList.contains("pagedjs_left_page");
    const box = p.querySelector(left ? ".pagedjs_margin-top-left .pagedjs_margin-content" : ".pagedjs_margin-top-right .pagedjs_margin-content");
    if (box && !starts) box.textContent = left ? part : chapter;
  });
  window.__pages = flow.total; window.__done = true; } };</script>
<script src="${pathToFileURL(path.join(ROOT, "node_modules", "pagedjs", "dist", "paged.polyfill.js")).href}"></script>
</head><body>${forRunningHeads(composeVolume(book, vol, target))}</body></html>`;
}

/**
 * Paged.js string-set (running head) ichida boshqa element bo'lgan sarlavhadan matn ololmaydi:
 * bob va qism raqami sarlavhadan oldingi alohida elementga chiqariladi.
 */
function forRunningHeads(html: string): string {
  return html
    .replace(/<h2 class="chapter-title"><span class="chapter-number">(\d+)<\/span> /g, '<p class="chapter-number">$1</p><h2 class="chapter-title">')
    .replace(/<h1 class="part-title"><span class="part-label">([^<]+)<\/span> /g, '<p class="part-label">$1</p><h1 class="part-title">');
}

/** HTML -> Paged.js bilan sahifalash -> Chromium PDF. Natija: sahifalar soni. */
export async function buildPdf(book: Book, vol: Volume, out: string): Promise<number> {
  const html = path.join(ensureDir(path.join(CACHE, "html")), path.basename(out, ".pdf") + ".html");
  fs.writeFileSync(html, pdfHtml(book, vol));
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    page.on("pageerror", (e) => console.error("[sahifa xatosi]", e.message));
    await page.goto(pathToFileURL(html).href, { timeout: 0 });
    await page.waitForFunction(() => (window as unknown as { __done?: boolean }).__done === true, null, { timeout: 0, polling: 2000 });
    const pages = await page.evaluate(() => document.querySelectorAll(".pagedjs_page").length);
    // Diagramma sahifa matn maydonidan chiqmasligi kerak (bosmada qirqiladi).
    const overflow = await page.evaluate(() =>
      [...document.querySelectorAll(".pagedjs_page")].flatMap((p, i) => {
        const area = p.querySelector(".pagedjs_page_content")!.getBoundingClientRect();
        return [...p.querySelectorAll("figure.diagram svg")]
          .map((svg) => svg.getBoundingClientRect())
          .filter((r) => r.right > area.right + 1 || r.left < area.left - 1 || r.bottom > area.bottom + 1)
          .map(() => i + 1);
      }),
    );
    if (overflow.length) throw new Error(`${path.basename(out)}: diagramma matn maydonidan chiqib ketgan sahifalar: ${overflow.join(", ")}`);
    ensureDir(DIST);
    const { trim } = book.config.print;
    await page.pdf({ path: out, width: `${trim.width}in`, height: `${trim.height}in`, printBackground: true, preferCSSPageSize: true, outline: true, tagged: true });
    return pages;
  } finally {
    await browser.close();
  }
}
