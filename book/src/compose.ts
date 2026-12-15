import fs from "node:fs";
import path from "node:path";
import { BOOK } from "./paths";
import type { Book, Part } from "./assemble";
import type { Diagram } from "./diagrams";

/** Kitobning bitta jildi (yoki EPUB uchun hammasi) - HTML qismlari. Format (PDF/EPUB) faqat diagramma va sahifa raqamida farq qiladi. */
export type Target = {
  kind: "pdf" | "epub";
  /** Diagramma joyiga qo'yiladigan HTML. */
  figure(variants: Diagram[]): string;
};

const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV"];
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export type Volume = { n: number | null; title?: string; isbn?: string; parts: Part[] };

export function volumes(book: Book): Volume[] {
  return book.config.volumes.map((v) => ({ n: v.n, title: v.title, isbn: v.isbn, parts: book.parts.filter((p) => v.modules.includes(p.n)) }));
}

/** "2-jild. Nomi" yoki "2-jild" */
const volName = (vol: Volume) => `${vol.n}-jild${vol.title ? `. ${vol.title}` : ""}`;

const chapterRange = (parts: Part[]) => {
  const ns = parts.flatMap((p) => p.chapters.map((c) => c.n));
  return [Math.min(...ns), Math.max(...ns)] as const;
};

/** Front matter matni (Kirish) - book/<slug>/kirish.md emas, shu yerda: u kitob tuzilishini tasvirlaydi. */
function preface(book: Book, vol: Volume, all: Volume[]): string {
  const { config } = book;
  const total = book.parts.reduce((a, p) => a + p.chapters.length, 0);
  const volNote =
    vol.n !== null && all.length > 1
      ? `<p>Kitob ${all.length} jilddan iborat. ${all
          .map((v) => {
            const [a, b] = chapterRange(v.parts);
            return `${esc(volName(v))}: ${a}-${b} boblar (${v.parts.map((p) => ROMAN[p.n]).join(", ")} qismlar)`;
          })
          .join("; ")}. Matndagi "N-bob" havolalari barcha jildlar uchun umumiy raqamlashda.</p>`
      : "";
  return `
<section class="front preface" id="kirish">
<h1 class="front-title">Kirish</h1>
<p>Bu kitob ${esc(config.website.replace(/^https?:\/\//, ""))} saytidagi "${esc(book.course.title)}" kursining ${total} ta darsidan tuzilgan. ${esc(book.course.description)}</p>
<p><strong>Kimlar uchun.</strong> ${esc(book.course.audience)}</p>
${volNote}
<h2>Kitob qanday tuzilgan</h2>
<p>Kitob ${book.parts.length} qismga bo'lingan. Har bir qism bitta mavzu qatlamini yopadi va keyingisi unga tayanadi, shuning uchun boblarni tartib bilan o'qish tavsiya etiladi. Har bir bob bir xil tuzilishga ega: nima uchun kerakligi, mexanika va raqamlar bilan hisob-kitob, real tizimlardan misollar, amaliyotdagi qo'llanilishi, ko'p uchraydigan xatolar, xulosa, amaliy topshiriq va manbalar. Bob oxirida 10 ta nazorat savoli bor.</p>
<h2>Mashqlar va javoblar</h2>
<ul>
<li><strong>Nazorat savollari</strong> har bobning oxirida. To'g'ri javoblar va ularning izohi kitob oxiridagi "Javoblar" ilovasida.</li>
<li><strong>Testli mashqlar</strong> (ba'zi boblarda): boshlang'ich kod va tekshiruv testlari beriladi. Kodni o'z kompyuteringizda yozing, testlarni uning ostiga qo'shib ishga tushiring. Testlar <code>check(nom, funksiya)</code> yordamchisidan foydalanadi; uni faylning boshiga qo'shing:</li>
</ul>
<pre class="plain"><code>def check(name, fn):
    print(("OK   " if fn() else "XATO ") + name)</code></pre>
<p>Tekshirilgan yechimlar ham "Javoblar" ilovasida.</p>
<ul>
<li><strong>Kod namunalari</strong> Python 3.10+ va SQLite bilan ishlaydi. Namuna ostida uning haqiqiy natijasi berilgan ("Natija"): kitob yig'ilayotganda har bir namuna ishga tushirilib tekshirilgan.</li>
<li><strong>Amaliy topshiriq</strong> har bobda: real loyihaga o'xshash dizayn masalasi. Yaxshi javob mezonlari "Javoblar" ilovasida; avval o'zingiz yozib, keyin solishtiring.</li>
</ul>
<h2>Atamalar</h2>
<p>Texnik atamalar asl (inglizcha) shaklida qoldirilgan, chunki hujjatlar, kod va suhbatlarda aynan shu shaklda uchraydi. Har bir atamaning qisqa o'zbekcha izohi kitob oxiridagi "Lug'at"da, qaysi sahifalarda muhokama qilingani esa "Indeks"da.</p>
</section>`;
}

function titlePages(book: Book, vol: Volume, all: Volume[]): string {
  const { config } = book;
  const volLine = vol.n !== null && all.length > 1 ? `<p class="volume">${esc(volName(vol))}</p>` : "";
  return `
<section class="front half-title"><p class="book-title">${esc(config.title)}</p>${volLine}</section>
<section class="front title-page">
  <p class="book-title">${esc(config.title)}</p>
  <p class="book-subtitle">${esc(config.subtitle)}</p>
  ${volLine}
  <p class="book-author">${esc(config.author)}</p>
</section>
${copyrightPage(book, vol, all)}`;
}

function copyrightPage(book: Book, vol: Volume, all: Volume[]): string {
  const { config } = book;
  return `<section class="front copyright">
  <p>${esc(config.title)}${vol.n !== null && all.length > 1 ? `. ${esc(volName(vol))}` : ""}</p>
  <p>© ${config.year} ${esc(config.author)}. Barcha huquqlar himoyalangan.</p>
  <p>${esc(config.edition)}, ${config.year}.</p>
  ${vol.isbn || config.isbn ? `<p>ISBN ${esc(vol.isbn || config.isbn)}</p>` : ""}
  <p>Kitobning onlayn talqini (interaktiv mashqlar bilan): ${esc(config.website)}</p>
  <p>Kitobdagi misollar va kodlar ta'lim maqsadida berilgan. Muallif ularning ishlab chiqarish (production) muhitida ishlatilishi natijasi uchun javobgar emas.</p>
</section>`;
}

function toc(vol: Volume, extras: { id: string; title: string }[]): string {
  const items = vol.parts
    .map(
      (p) =>
        `<li class="toc-part"><a href="#qism-${p.n}">${ROMAN[p.n]} qism. ${esc(p.title)}</a></li>` +
        p.chapters.map((c) => `<li class="toc-chapter"><a href="#bob-${c.n}"><span class="toc-n">${c.n}</span>${esc(c.title)}</a></li>`).join(""),
    )
    .join("");
  const tail = extras.map((e) => `<li class="toc-part"><a href="#${e.id}">${esc(e.title)}</a></li>`).join("");
  return `<section class="front toc-page" id="mundarija"><h1 class="front-title">Mundarija</h1><ul class="toc">${items}${tail}</ul></section>`;
}

/** Jildda bo'lmagan boblarga havolalar oddiy matnga aylanadi. */
function dropForeignLinks(html: string, inVolume: Set<number>): string {
  return html.replace(/<a href="#bob-(\d+)" class="xref">([^<]*)<\/a>/g, (m, n: string, t: string) => (inVolume.has(Number(n)) ? m : t));
}

function figures(html: string, book: Book, target: Target): string {
  return html.replace(/<figure class="diagram" data-diagram="([0-9a-f]+)"><\/figure>/g, (_, hash: string) => {
    const v = book.diagrams.get(hash);
    if (!v) throw new Error(`diagramma topilmadi: ${hash}`);
    return target.figure(v);
  });
}

export function composeVolume(book: Book, vol: Volume, target: Target): string {
  const all = volumes(book);
  const inVolume = new Set(vol.parts.flatMap((p) => p.chapters.map((c) => c.n)));
  const appendices = [
    { id: "javoblar", title: "A ilova. Javoblar" },
    { id: "lugat", title: "B ilova. Lug'at" },
    { id: "adabiyotlar", title: "C ilova. Adabiyotlar" },
    { id: "indeks", title: "Indeks" },
  ];

  const body = vol.parts
    .map(
      (p) =>
        `<section class="part" id="qism-${p.n}"><h1 class="part-title"><span class="part-label">${ROMAN[p.n]} qism</span> ${esc(p.title)}</h1>${p.goal ? `<p class="part-goal">${esc(p.goal)}</p>` : ""}<ul class="part-chapters">${p.chapters.map((c) => `<li>${c.n}. ${esc(c.title)}</li>`).join("")}</ul></section>` +
        p.chapters.map((c) => figures(dropForeignLinks(c.html, inVolume), book, target)).join("\n"),
    )
    .join("\n");

  const answers = `<section class="appendix answers" id="javoblar"><h1 class="appendix-title">${appendices[0].title}</h1>${vol.parts.flatMap((p) => p.chapters.map((c) => c.answersHtml)).join("\n")}</section>`;

  const glossary = `<section class="appendix glossary" id="lugat"><h1 class="appendix-title">${appendices[1].title}</h1><dl>${book.glossary
    .map(
      (e) =>
        `<dt>${esc(e.term)}${e.aliases.length ? ` <span class="aliases">(${e.aliases.map(esc).join(", ")})</span>` : ""}</dt><dd>${esc(e.uz)} <span class="where">${inVolume.has(e.lesson) ? `<a href="#bob-${e.lesson}" class="xref">${e.lesson}-bob</a>` : `${e.lesson}-bob`}</span></dd>`,
    )
    .join("")}</dl></section>`;

  const library = `<section class="appendix library" id="adabiyotlar"><h1 class="appendix-title">${appendices[2].title}</h1><p>Kitob tayangan asosiy manbalar. Har bobning o'z manbalari bob oxirida.</p><ul>${book.course.library
    .map((l) => `<li><strong>${esc(l.title)}</strong>. ${esc(l.by)}. <span class="url">${esc(l.href)}</span></li>`)
    .join("")}</ul></section>`;

  const indexEntries = book.index
    .map((e) => ({ ...e, anchors: e.anchors.filter((a) => inVolume.has(a.chapter)) }))
    .filter((e) => e.anchors.length);
  const index = `<section class="appendix index" id="indeks"><h1 class="appendix-title">${appendices[3].title}</h1><ul class="index-list">${indexEntries
    .map(
      (e) =>
        `<li><span class="term">${esc(e.term)}</span>${e.anchors
          .map((a) => `<a class="ix-ref${a.main ? " main" : ""}" href="#${a.id}">${target.kind === "epub" ? `${a.chapter}-bob` : ""}</a>`)
          .join("")}</li>`,
    )
    .join("")}</ul></section>`;

  // EPUB'da sarlavha sahifasi va mundarijani o'quvchi dastur (pandoc nav) o'zi yaratadi.
  const front = target.kind === "pdf" ? [titlePages(book, vol, all), toc(vol, appendices)] : [copyrightPage(book, vol, all)];
  return [
    ...front,
    preface(book, vol, all),
    body,
    answers,
    glossary,
    library,
    index,
  ].join("\n");
}

export function readCss(name: string): string {
  return fs.readFileSync(path.join(BOOK, "src", "styles", name), "utf8");
}
