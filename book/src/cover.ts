/**
 * KDP muqovalari: har jild uchun to'liq o'ram (orqa + qalinlik + old) PDF va Kindle uchun old muqova JPG.
 *
 *   npx tsx book/src/cover.ts system-design                  # sahifa soni book/dist/*.pdf dan
 *   npx tsx book/src/cover.ts system-design --pages 592,636,721
 *
 * Natija: book/dist/covers/. *-preview.png fayllarda chegaralar (bleed, qalinlik, shtrix-kod joyi) chizilgan,
 * PDF'da ular yo'q. O'lchamlar KDP qoidalari bo'yicha: bleed 0.125", qalinlik = sahifa x qog'oz qalinligi.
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
/** KDP: qalinlikka yozuv faqat 79 sahifadan ko'p kitobda; chetidan 0.0625" bo'sh joy. */
const SPINE_TEXT_MIN_PAGES = 80;
const PX = 96;
const ROMAN = ["", "I", "II", "III", "IV", "V", "VI"];

/** Oq fon, qora tipografiya; har jildning o'z urg'u rangi (seriya javonda rangdan ajraladi). */
const C = { paper: "#ffffff", ink: "#14181f", muted: "#5b6471", rule: "#d6dae1", faint: "#eef0f4" };
const ACCENTS = ["#2a5bd7", "#0d8a6a", "#d2532d"];

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

type Layer = "nodes" | "flows" | "failures";
type Vol = { n: number; title: string; layer: Layer; accent: string; modules: string[] };

/* ------------------------------------------------------------------ grafika */

// Consistent hashing halqasi - system design'ning eng tanish belgisi. Uchala jildda bir xil halqa,
// har jildda boshqa hikoya: I - tugunlar va kalitlar, II - replikatsiya (har oraliq keyingi 3 tugunda),
// III - bitta tugun yiqilgan, uning oralig'ini qo'shnisi oladi.
const CX = 300, CY = 300, R = 210;
const NODE_ANGLES = [-90, -40, 5, 50, 100, 150, 195, 240]; // daraja, soat yo'nalishi bo'yicha
const KEY_ANGLES = [-68, -20, 28, 72, 125, 172, 218, 262, -55, 38, 140, 205];
const pt = (deg: number, r = R) => [CX + r * Math.cos((deg * Math.PI) / 180), CY + r * Math.sin((deg * Math.PI) / 180)] as const;
/** Soat yo'nalishi bo'yicha yoy a dan b gacha, r radiusda. */
const arc = (a: number, b: number, r: number) => {
  const span = (((b - a) % 360) + 360) % 360;
  const [x1, y1] = pt(a, r), [x2, y2] = pt(a + span, r);
  return `M${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 ${span > 180 ? 1 : 0} 1 ${x2.toFixed(1)},${y2.toFixed(1)}`;
};
const nextNode = (deg: number) => {
  const norm = (d: number) => ((d % 360) + 360) % 360;
  return NODE_ANGLES.map((a, i) => ({ i, d: norm(a - deg) })).sort((x, y) => x.d - y.d)[0].i;
};

function ring(kind: Layer, accent: string, id: string): string {
  const ticks = Array.from({ length: 120 }, (_, i) => {
    const a = i * 3, long = i % 10 === 0;
    const [x1, y1] = pt(a, R + 8), [x2, y2] = pt(a, R + (long ? 20 : 13));
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${long ? C.ink : C.rule}" stroke-width="${long ? 1.4 : 1}"/>`;
  }).join("");
  const guides = [R - 46, R - 92, R - 138].map((r) => `<circle cx="${CX}" cy="${CY}" r="${r}" fill="none" stroke="${C.faint}" stroke-width="1"/>`).join("");
  const down = kind === "failures" ? 3 : -1;

  let bands = "";
  if (kind === "flows" || kind === "failures") {
    // har tugun oralig'i (oldingi tugundan shu tugungacha) ichki halqalarda: replikalar
    NODE_ANGLES.forEach((a, i) => {
      const prev = NODE_ANGLES[(i + NODE_ANGLES.length - 1) % NODE_ANGLES.length];
      const reps = kind === "flows" ? 3 : 1;
      for (let k = 0; k < reps; k++) {
        const r = R - 23 - k * 46;
        const owner = (i + k) % NODE_ANGLES.length;
        const failed = owner === down;
        bands += `<path d="${arc(prev + 2, a - 2, r)}" fill="none" stroke="${failed ? C.rule : accent}" stroke-width="${failed ? 10 : 14}" stroke-opacity="${failed ? 1 : 0.9 - k * 0.28}" ${failed ? 'stroke-dasharray="3 5"' : ""}/>`;
      }
    });
    if (kind === "failures") {
      // yiqilgan tugun oralig'ini keyingi tugun oladi
      const a = NODE_ANGLES[down], b = NODE_ANGLES[down + 1], prev = NODE_ANGLES[down - 1];
      bands += `<path d="${arc(prev + 2, b - 2, R - 52)}" fill="none" stroke="${accent}" stroke-width="14"/>`;
      const [lx, ly] = pt((a + b) / 2, R - 82);
      bands += `<text x="${lx}" y="${ly}" text-anchor="middle" font-family="IBM Plex Mono" font-size="12" fill="${accent}">handoff</text>`;
    }
  }

  let keys = "";
  if (kind === "nodes") {
    keys = KEY_ANGLES.map((k) => {
      const owner = NODE_ANGLES[nextNode(k)];
      const [x, y] = pt(k, R - 34);
      return `<path d="${arc(k, owner - 4, R - 34)}" fill="none" stroke="${accent}" stroke-width="2" marker-end="url(#a${id})"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${C.ink}"/>`;
    }).join("");
  }

  const nodes = NODE_ANGLES.map((a, i) => {
    const [x, y] = pt(a);
    const [lx, ly] = pt(a, R + 40);
    const failed = i === down;
    const mark = failed
      ? `<rect x="${x - 13}" y="${y - 13}" width="26" height="26" fill="${C.paper}" stroke="${accent}" stroke-width="2.4"/><path d="M${x - 7},${y - 7} L${x + 7},${y + 7} M${x + 7},${y - 7} L${x - 7},${y + 7}" stroke="${accent}" stroke-width="2.6"/>`
      : `<rect x="${x - 13}" y="${y - 13}" width="26" height="26" fill="${kind === "nodes" ? accent : C.ink}"/>`;
    return `${mark}<text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" font-family="IBM Plex Mono" font-size="12" fill="${C.muted}">n${i + 1}</text>`;
  }).join("");

  return `<svg viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block">
<defs><marker id="a${id}" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="${accent}"/></marker></defs>
${guides}<circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="${C.ink}" stroke-width="2"/>${ticks}${bands}${keys}${nodes}
</svg>`;
}

/* ------------------------------------------------------------------ sahifalar */

function splitTitle(title: string) {
  const i = title.indexOf(": ");
  return i < 0 ? { main: title, rest: "" } : { main: title.slice(0, i), rest: title.slice(i + 2) };
}

/** Old muqova: kengligi har xil bo'lishi mumkin (qog'oz 7", Kindle 6.25"), balandlik 10". */
function front(cfg: BookConfig, vol: Vol | null, width: number, height: number): string {
  const t = splitTitle(cfg.title);
  const accent = vol?.accent ?? ACCENTS[0];
  const label = vol ? `${ROMAN[vol.n]} jild` : "To'liq nashr";
  const vtitle = vol ? vol.title : "I–III jildlar";
  return `<div class="front" style="width:${width}in;height:${height}in;--acc:${accent}">
  <div class="top"><span>${label}</span><span>${esc(vtitle)}</span></div>
  <h1 style="font-size:${(width * 8.85).toFixed(1)}pt">${esc(t.main)}</h1>
  ${t.rest ? `<div class="rest">${esc(t.rest)}</div>` : ""}
  <div class="art">${ring(vol?.layer ?? "flows", accent, vol ? `f${vol.n}` : "k")}</div>
  <div class="band"><div class="sub">${esc(cfg.subtitle)}</div><div class="author">${esc(cfg.author)}</div></div>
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
  <div class="band"><div class="site">${esc(cfg.website.replace(/^https?:\/\//, ""))}</div></div>
</div>`;
}

function spine(cfg: BookConfig, vol: Vol, width: number, pages: number): string {
  if (pages < SPINE_TEXT_MIN_PAGES) return `<div class="spine" style="width:${width}in;--acc:${vol.accent}"><div class="sp-band"></div></div>`;
  const t = splitTitle(cfg.title);
  return `<div class="spine" style="width:${width}in;--acc:${vol.accent}">
  <div class="sp-author">${esc(cfg.author)}</div>
  <div class="sp-text"><b>${esc(t.main)}</b>${t.rest ? `<span>${esc(t.rest)}</span>` : ""}</div>
  <div class="sp-band"><span>${ROMAN[vol.n]}</span></div>
</div>`;
}

/** Pastki rangli band balandligi; old, qalinlik va orqada bir xil - javonda bitta chiziq bo'lib turadi. */
const BAND = 1.55;

const css = (guides: boolean) => `
${fontFaceCss()}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:${C.paper};color:${C.ink};font-family:"IBM Plex Sans";-webkit-print-color-adjust:exact;print-color-adjust:exact}
.wrap{display:flex;position:relative;background:${C.paper}}
.front,.back,.spine{position:relative;display:flex;flex-direction:column}
.front{padding:0.75in 0.65in 0}
.top{display:flex;justify-content:space-between;font-family:"IBM Plex Mono";font-size:10pt;letter-spacing:.12em;text-transform:uppercase;
  border-top:3px solid ${C.ink};padding-top:.1in;color:${C.ink}}
.top span:first-child{color:var(--acc);font-weight:600}
h1{font-size:62pt;line-height:.95;font-weight:700;letter-spacing:-.03em;margin-top:.38in}
.rest{font-size:22pt;line-height:1.15;font-weight:400;color:${C.muted};margin-top:.12in}
.art{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:.3in 0 .35in}
.art svg{height:100%;width:auto!important;max-width:100%}
.band{position:absolute;left:-${BLEED}in;right:-${BLEED}in;bottom:-${BLEED}in;height:${BAND + BLEED}in;background:var(--acc);color:#fff;
  padding:.32in calc(0.65in + ${BLEED}in) calc(.45in + ${BLEED}in);display:flex;flex-direction:column;justify-content:space-between}
.front .band{left:0;right:-${BLEED}in;padding-left:.65in}
.back .band{left:-${BLEED}in;right:0}
.front .art{margin-bottom:${BAND}in}
.sub{font-size:12pt;letter-spacing:.02em;opacity:.92}
.author{font-size:17pt;font-weight:600;letter-spacing:.02em}
.back{width:7in;padding:0.75in 0.65in 0}
.blurb p{font-family:"IBM Plex Serif";font-size:10.5pt;line-height:1.55;color:${C.ink};margin-bottom:.12in}
.blurb p.lead{font-family:"IBM Plex Sans";font-size:15pt;line-height:1.32;font-weight:600;border-top:3px solid ${C.ink};padding-top:.14in}
.label{font-family:"IBM Plex Mono";font-size:8.5pt;letter-spacing:.14em;text-transform:uppercase;color:var(--acc);font-weight:600;margin:.2in 0 .07in}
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
.site{font-family:"IBM Plex Mono";font-size:10pt;margin-top:auto}
.spine{align-items:center;justify-content:space-between;padding-top:.5in;border-left:1px solid ${C.faint};border-right:1px solid ${C.faint}}
.sp-text{writing-mode:vertical-rl;font-size:18pt;white-space:nowrap;flex:1;display:flex;align-items:center;justify-content:center}
.sp-text span{color:${C.muted};font-size:12pt;margin-top:.2in}
.sp-text b{font-weight:700}
.sp-author{writing-mode:vertical-rl;font-size:10pt;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:${C.muted};margin-bottom:.3in}
.sp-band{align-self:stretch;margin:0 -1px -${BLEED}in;height:${BAND + BLEED}in;background:var(--acc);color:#fff;display:flex;align-items:flex-start;justify-content:center;padding-top:.32in}
.sp-band span{font-family:"IBM Plex Mono";font-size:18pt;font-weight:600}
.g{position:absolute;pointer-events:none;z-index:5}
.g.line{border:0 dashed #ff3b6b}
.g.box{border:1.5px dashed #333;background:#fff;color:#333;font:9pt "IBM Plex Sans";display:flex;align-items:center;justify-content:center}
${guides ? "" : ".g{display:none}"}`;

/** To'liq o'ram: bleed + orqa + qalinlik + old + bleed. Chegaralar faqat preview uchun. */
function wrapHtml(cfg: BookConfig, vol: Vol, all: Vol[], pages: number, guides: boolean) {
  const trim = cfg.print.trim;
  const spineW = pages * PAPER[cfg.cover!.paper];
  const W = BLEED * 2 + trim.width * 2 + spineW, Hh = trim.height + BLEED * 2;
  const g = [
    // trim chizig'i
    `<div class="g line" style="left:${BLEED}in;top:${BLEED}in;width:${W - 2 * BLEED}in;height:${trim.height}in;border-width:1px"></div>`,
    // qalinlik chegaralari
    `<div class="g line" style="left:${BLEED + trim.width}in;top:0;width:${spineW}in;height:${Hh}in;border-left-width:1px;border-right-width:1px"></div>`,
    // shtrix-kod joyi: orqa muqova o'ng pastida 2" x 1.2"
    `<div class="g box" style="left:${BLEED + trim.width - 0.25 - 2}in;top:${BLEED + trim.height - 0.25 - 1.2}in;width:2in;height:1.2in">KDP shtrix-kodi</div>`,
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
  const layers: Layer[] = ["nodes", "flows", "failures"];
  const vols: Vol[] = cfg.volumes.map((v, i) => ({
    n: v.n,
    title: v.title ?? `${v.n}-jild`,
    layer: layers[i % layers.length],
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
