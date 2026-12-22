/**
 * Bosma muqovalar (KDP yoki Lulu): har jild uchun to'liq o'ram (orqa + qalinlik + old) PDF va Kindle uchun old muqova JPG.
 *
 *   npx tsx book/src/cover.ts system-design                  # sahifa soni book/dist/*.pdf dan
 *   npx tsx book/src/cover.ts system-design --pages 592,636,721
 *
 * Natija: book/dist/covers/. *-preview.png fayllarda chegaralar (bleed, qalinlik, shtrix-kod joyi) chizilgan,
 * PDF'da ular yo'q. Bleed 0.125", qalinlik book.yaml dagi cover.printer formulasi bo'yicha (spineWidth).
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";
import { loadConfig, type BookConfig } from "./assemble";
import { getCourse } from "../../src/lib/content";
import type { Page } from "playwright";
import { CACHE, DIST, ensureDir, fontFaceCss } from "./paths";

const BLEED = 0.125;
/** KDP: oq qog'oz 0.002252", krem 0.0025" bir varaq tomoniga (sahifaga). */
const PAPER = { white: 0.002252, cream: 0.0025 } as const;
/** Umurtqa eni, dyuym. Lulu (paperback, 60# white): sahifa / 444 + 0.06. */
function spineWidth(cover: NonNullable<BookConfig["cover"]>, pages: number): number {
  return cover.printer === "lulu" ? pages / 444 + 0.06 : pages * PAPER[cover.paper];
}
/** KDP: qalinlikka yozuv faqat 79 sahifadan ko'p kitobda; chetidan 0.0625" bo'sh joy. */
const SPINE_TEXT_MIN_PAGES = 80;
const PX = 96;
const ROMAN = ["", "I", "II", "III", "IV", "V", "VI"];

/** Oq fon, qora tipografiya; har jildning o'z urg'u rangi (seriya javonda rangdan ajraladi). */
const C = { paper: "#ffffff", ink: "#14181f", muted: "#5b6471", rule: "#d6dae1", faint: "#eef0f4" };
const ACCENTS = ["#2a5bd7", "#0d8a6a", "#d2532d"];

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

type Vol = { n: number; title: string; accent: string; modules: string[] };

/* ------------------------------------------------------------------ grafika */

// Partitsiyalar setkasi: 8x6 katak - shardlar. "a" urg'u rangli, "k" qora, "x" bo'sh qolgan (yiqilgan) shard,
// "." band emas. Har jild o'z hikoyasi: I - bitta kalit diapazoni shardlar bo'ylab, II - replikalar sochilgan,
// III - bitta ustun (replika zanjiri) va undagi yiqilgan shard.
const GRIDS = [
  ["aak....k", ".aa....k", ".kaa....", "...aa.k.", ".k..aakk", ".....aa."],
  ["a..a..a.", ".akka.ka", "..a..a.k", "a..akka.", "kak.a..a", "..a..a.."],
  ["..k.ka..", "...kka..", "....kxk.", "k....ak.", "..k..a..", "kk...a.."],
];
/** Kindle (butun kitob): uch jild naqshi bitta setkada, har biri o'z rangida. */
const KINDLE_GRID = ["0a1.2.1k", ".0a1.k2.", "1.0a.2k1", ".k.0a2.1", "k1..0a1k", "..1..0a."];

function grid(rows: string[], color: (ch: string) => string | null): string {
  const cells = rows
    .join("")
    .split("")
    .map((ch) => {
      if (ch === "x") return `<i class="x"></i>`;
      const c = color(ch);
      return `<i${c ? ` style="background:${c}"` : ""}></i>`;
    })
    .join("");
  return `<div class="grid" style="grid-template-columns:repeat(${rows[0].length},1fr)">${cells}</div>`;
}

const volGrid = (vol: Vol) => grid(GRIDS[(vol.n - 1) % GRIDS.length], (ch) => (ch === "a" ? vol.accent : ch === "k" ? C.ink : null));
const kindleGrid = () =>
  grid(KINDLE_GRID, (ch) => (/[0-2]/.test(ch) ? ACCENTS[Number(ch)] : ch === "a" ? ACCENTS[0] : ch === "k" ? C.ink : null));

/* ------------------------------------------------------------------ sahifalar */

function splitTitle(title: string) {
  const i = title.indexOf(": ");
  return i < 0 ? { main: title, rest: "" } : { main: title.slice(0, i), rest: title.slice(i + 2) };
}

/** Old muqova: kengligi har xil bo'lishi mumkin (qog'oz 7", Kindle 6.25"), balandlik 10". */
function front(cfg: BookConfig, vol: Vol | null, width: number, height: number): string {
  const t = splitTitle(cfg.title);
  const accent = vol?.accent ?? C.ink;
  const label = vol ? `${ROMAN[vol.n]} jild · ${vol.title}` : "To'liq nashr · I–III jildlar";
  return `<div class="front" style="width:${width}in;height:${height}in;--acc:${accent}">
  ${vol ? volGrid(vol) : kindleGrid()}
  <div class="vlabel">${esc(label)}</div>
  <h1 style="font-size:${(width * 8.6).toFixed(1)}pt">${esc(t.main)}</h1>
  ${t.rest ? `<div class="rest">${esc(t.rest)}</div>` : ""}
  <div class="foot"><div class="author">${esc(cfg.author)}</div><div class="sub">${esc(cfg.subtitle)}</div></div>
</div>`;
}

function back(cfg: BookConfig, vol: Vol, all: Vol[]): string {
  const c = cfg.cover!;
  return `<div class="back" style="--acc:${vol.accent}">
  <div class="blurb">${c.blurb.map((p, i) => `<p${i === 0 ? ' class="lead"' : ""}>${esc(p)}</p>`).join("")}</div>
  <div class="label">Bu jildda</div>
  <ul class="modules">${vol.modules.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>
  <div class="label">Kitob uch jilddan iborat</div>
  <ul class="series">${all.map((v) => `<li class="${v.n === vol.n ? "on" : ""}" style="--c:${v.accent}"><i></i><span>${ROMAN[v.n]}</span>${esc(v.title)}</li>`).join("")}</ul>
  <p class="aud">${esc(c.audience)}</p>
  <div class="foot"><div class="site">${esc(cfg.website.replace(/^https?:\/\//, ""))}</div></div>
</div>`;
}

function spine(cfg: BookConfig, vol: Vol, width: number, pages: number): string {
  if (pages < SPINE_TEXT_MIN_PAGES) return `<div class="spine" style="width:${width}in;--acc:${vol.accent}"></div>`;
  const t = splitTitle(cfg.title);
  return `<div class="spine" style="width:${width}in;--acc:${vol.accent}">
  <div class="sp-num">${ROMAN[vol.n]}</div>
  <div class="sp-text"><b>${esc(t.main)}</b>${t.rest ? `<span>${esc(t.rest)}</span>` : ""}</div>
  <div class="sp-author">${esc(cfg.author)}</div>
</div>`;
}

const css = (guides: boolean) => `
${fontFaceCss()}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:${C.paper};color:${C.ink};font-family:"IBM Plex Sans";-webkit-print-color-adjust:exact;print-color-adjust:exact}
.wrap{display:flex;position:relative;background:${C.paper}}
.front,.back,.spine{position:relative;display:flex;flex-direction:column}
.front{padding:.66in .6in .7in}
.grid{display:grid;gap:.1in}
.grid i{aspect-ratio:1;background:${C.faint}}
.grid i.x{background:${C.paper};outline:2px dashed var(--acc,${ACCENTS[2]});outline-offset:-2px}
.vlabel{font-family:"IBM Plex Mono";font-size:9pt;letter-spacing:.12em;text-transform:uppercase;color:var(--acc);margin-top:.42in}
h1{line-height:1;font-weight:700;letter-spacing:-.025em;margin-top:.3in}
.rest{font-size:19pt;line-height:1.2;font-weight:400;color:${C.muted};margin-top:.1in}
.foot{margin-top:auto;border-top:2px solid ${C.ink};padding-top:.2in}
.author{font-size:12.5pt;font-weight:600}
.sub{font-size:9pt;color:${C.muted};margin-top:.06in}
.back{width:7in;padding:.66in .6in .7in}
.blurb p{font-family:"IBM Plex Serif";font-size:10.5pt;line-height:1.55;color:${C.ink};margin-bottom:.12in}
.blurb p.lead{font-family:"IBM Plex Sans";font-size:15pt;line-height:1.32;font-weight:600}
.label{font-family:"IBM Plex Mono";font-size:8.5pt;letter-spacing:.14em;text-transform:uppercase;color:var(--acc);margin:.2in 0 .07in}
.modules{list-style:none}
.modules li{font-size:10.5pt;line-height:1.55;padding-left:.18in;position:relative}
.modules li:before{content:"";position:absolute;left:0;top:.62em;width:.08in;height:.08in;background:var(--acc)}
.series{list-style:none}
.series li{font-size:10pt;line-height:1.7;color:${C.muted};display:flex;align-items:center}
.series li i{width:.12in;height:.12in;background:var(--c);margin-right:.12in;opacity:.35}
.series li span{display:inline-block;width:.32in;font-family:"IBM Plex Mono"}
.series li.on{color:${C.ink};font-weight:600}
.series li.on i{opacity:1}
.aud{font-size:9.5pt;line-height:1.5;color:${C.muted};margin-top:.2in;max-width:3.9in}
.back .foot{max-width:3.4in}
.site{font-family:"IBM Plex Mono";font-size:10pt}
.spine{align-items:center;justify-content:space-between;padding:.5in 0 .6in;border-left:1px solid ${C.faint};border-right:1px solid ${C.faint}}
.sp-num{width:.36in;height:.36in;background:var(--acc);color:#fff;font-family:"IBM Plex Mono";font-size:11pt;font-weight:600;display:flex;align-items:center;justify-content:center}
.sp-text{writing-mode:vertical-rl;font-size:17pt;white-space:nowrap;flex:1;display:flex;align-items:center;justify-content:center}
.sp-text span{color:${C.muted};font-size:12pt;margin-top:.2in}
.sp-text b{font-weight:700}
.sp-author{writing-mode:vertical-rl;font-size:9.5pt;font-weight:600;letter-spacing:.06em;color:${C.ink}}
.g{position:absolute;pointer-events:none;z-index:5}
.g.line{border:0 dashed #ff3b6b}
.g.box{border:1.5px dashed #333;background:#fff;color:#333;font:9pt "IBM Plex Sans";display:flex;align-items:center;justify-content:center}
${guides ? "" : ".g{display:none !important}"}`;

/** To'liq o'ram: bleed + orqa + qalinlik + old + bleed. Chegaralar faqat preview uchun. */
function wrapHtml(cfg: BookConfig, vol: Vol, all: Vol[], pages: number, guides: boolean) {
  const trim = cfg.print.trim;
  const spineW = spineWidth(cfg.cover!, pages);
  const W = BLEED * 2 + trim.width * 2 + spineW, Hh = trim.height + BLEED * 2;
  const g = [
    // trim chizig'i
    `<div class="g line" style="left:${BLEED}in;top:${BLEED}in;width:${W - 2 * BLEED}in;height:${trim.height}in;border-width:1px"></div>`,
    // qalinlik chegaralari
    `<div class="g line" style="left:${BLEED + trim.width}in;top:0;width:${spineW}in;height:${Hh}in;border-left-width:1px;border-right-width:1px"></div>`,
    // shtrix-kod joyi: orqa muqova o'ng pastida 2" x 1.2"
    `<div class="g box" style="left:${BLEED + trim.width - 0.25 - 2}in;top:${BLEED + trim.height - 0.25 - 1.2}in;width:2in;height:1.2in">Shtrix-kod joyi</div>`,
  ].join("");
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>${css(guides)}
  @page{size:${W}in ${Hh}in;margin:0}
  .wrap{width:${W}in;height:${Hh}in;padding:${BLEED}in}
  .wrap>.back,.wrap>.front,.wrap>.spine{height:${trim.height}in}</style></head>
  <body><div class="wrap">${back(cfg, vol, all)}${spine(cfg, vol, spineW, pages)}${front(cfg, vol, trim.width, trim.height)}${g}</div></body></html>`;
  return { html, W, H: Hh, spineW };
}

/** about:blank'dan file:// shriftlar yuklanmaydi, shuning uchun HTML faylga yozilib file:// orqali ochiladi. */
async function load(page: Page, name: string, html: string) {
  const file = path.join(ensureDir(path.join(CACHE, "covers")), `${name}.html`);
  fs.writeFileSync(file, html);
  await page.goto(`file://${file}`, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
}

function pageCount(file: string): number {
  const out = spawnSync("pdfinfo", [file], { encoding: "utf8" });
  const m = /Pages:\s+(\d+)/.exec(out.stdout ?? "");
  if (!m) throw new Error(`sahifa sonini o'qib bo'lmadi: ${file} (pdfinfo kerak yoki --pages bering)`);
  return Number(m[1]);
}

async function main() {
  const args = process.argv.slice(2);
  const slug = args.find((a) => !a.startsWith("--"));
  if (!slug) throw new Error("kurs nomi kerak: npx tsx book/src/cover.ts system-design");
  const cfg = loadConfig(slug);
  if (!cfg.cover) throw new Error("book.yaml da cover: bo'limi yo'q");
  const course = getCourse(cfg.course);
  if (!course) throw new Error(`kurs topilmadi: ${cfg.course}`);
  const vols: Vol[] = cfg.volumes.map((v, i) => ({
    n: v.n,
    title: v.title ?? `${v.n}-jild`,
    accent: ACCENTS[i % ACCENTS.length],
    modules: course.modules.filter((m) => v.modules.includes(m.n)).map((m) => m.title),
  }));
  const given = args.includes("--pages") ? args[args.indexOf("--pages") + 1].split(",").map(Number) : null;
  const pages = vols.map((v, i) => given?.[i] ?? pageCount(path.join(DIST, vols.length > 1 ? `${slug}-jild-${v.n}.pdf` : `${slug}.pdf`)));

  const out = ensureDir(path.join(DIST, "covers"));
  const browser = await chromium.launch();
  try {
    for (const [i, vol] of vols.entries()) {
      const name = `${slug}-jild-${vol.n}-cover`;
      const pdf = wrapHtml(cfg, vol, vols, pages[i], false);
      const page = await browser.newPage();
      await load(page, name, pdf.html);
      await page.pdf({ path: path.join(out, `${name}.pdf`), width: `${pdf.W}in`, height: `${pdf.H}in`, printBackground: true, preferCSSPageSize: true });
      await page.close();

      const prev = wrapHtml(cfg, vol, vols, pages[i], true);
      const shot = await browser.newPage({ viewport: { width: Math.ceil(prev.W * PX), height: Math.ceil(prev.H * PX) }, deviceScaleFactor: 1.5 });
      await load(shot, `${name}-preview`, prev.html);
      await shot.screenshot({ path: path.join(out, `${name}-preview.png`) });
      await shot.close();
      console.log(`${name}: ${pages[i]} sahifa, qalinlik ${pdf.spineW.toFixed(3)}", o'ram ${pdf.W.toFixed(3)}" x ${pdf.H}"`);
    }

    // Kindle: 1600x2560 (1:1.6), faqat old muqova. EPUB butun kitob, shuning uchun jild yozilmaydi.
    const kw = 6.25, kh = 10;
    const k = await browser.newPage({ viewport: { width: kw * PX, height: kh * PX }, deviceScaleFactor: 1600 / (kw * PX) });
    await load(k, `${slug}-kindle`, `<!doctype html><html><head><meta charset="utf-8"><style>${css(false)} .wrap{width:${kw}in;height:${kh}in}</style></head><body><div class="wrap">${front(cfg, null, kw, kh)}</div></body></html>`);
    const jpg = path.join(out, `${slug}-kindle.jpg`);
    await k.screenshot({ path: jpg, type: "jpeg", quality: 92 });
    await k.close();
    fs.copyFileSync(jpg, path.join(path.dirname(DIST), slug, "cover.jpg"));
    console.log(`${path.basename(jpg)}: 1600x2560 (EPUB uchun book/${slug}/cover.jpg ga ham yozildi)`);
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
