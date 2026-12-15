import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import YAML from "yaml";
import { z } from "zod";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeStringify from "rehype-stringify";
import { visit, SKIP } from "unist-util-visit";
import { visitParents } from "unist-util-visit-parents";
import type { Root as MdRoot, Code, Parent as MdParent, RootContent } from "mdast";
import type { Element, ElementContent, Root as HRoot, Text } from "hast";
import { getCourse, getLesson, type Course, type Lesson } from "../../src/lib/content";
import { glossary, termMatcher, type GlossaryEntry } from "../../src/lib/glossary";
import { BOOK, CACHE, ensureDir } from "./paths";
import { diagramHash, diagramVariants, renderDiagrams, type Diagram } from "./diagrams";

/* ------------------------------------------------------------------ sozlamalar */

const configSchema = z.object({
  course: z.string(),
  title: z.string(),
  subtitle: z.string(),
  author: z.string(),
  isbn: z.string().default(""),
  edition: z.string(),
  year: z.number().int(),
  language: z.string(),
  website: z.string(),
  print: z.object({
    trim: z.object({ width: z.number(), height: z.number() }),
    margin: z.object({ top: z.number(), bottom: z.number(), inside: z.number(), outside: z.number() }),
    fontSize: z.number(),
  }),
  volumes: z.array(z.object({ n: z.number().int(), title: z.string().optional(), isbn: z.string().optional(), modules: z.array(z.number().int()).min(1) })).min(1),
  // Muqova (book/src/cover.ts): orqa muqova matni. Bosmaxona va qog'oz turi qalinlik formulasini belgilaydi.
  cover: z
    .object({
      printer: z.enum(["kdp", "lulu"]).default("kdp"),
      paper: z.enum(["white", "cream"]).default("white"),
      blurb: z.array(z.string()).min(1),
      audience: z.string(),
    })
    .optional(),
});
export type BookConfig = z.infer<typeof configSchema>;

export function loadConfig(slug: string): BookConfig {
  const file = path.join(BOOK, slug, "book.yaml");
  return configSchema.parse(YAML.parse(fs.readFileSync(file, "utf8")));
}

/* ------------------------------------------------------------------ natija turlari */

export type Chapter = {
  n: number;
  title: string;
  /** Dars matni + nazorat savollari (HTML, h2 = bob sarlavhasi). Diagrammalar <figure data-diagram> joy belgisi bilan. */
  html: string;
  /** Javoblar ilovasidagi qism (h3 dan boshlanadi). */
  answersHtml: string;
};
export type Part = { n: number; title: string; goal?: string; chapters: Chapter[] };
export type IndexEntry = { term: string; slug: string; anchors: { chapter: number; id: string; main: boolean }[] };
export type Book = {
  config: BookConfig;
  course: Course;
  parts: Part[];
  glossary: GlossaryEntry[];
  index: IndexEntry[];
  /** hash -> diagramma variantlari (birinchisi asl). */
  diagrams: Map<string, Diagram[]>;
};

/* ------------------------------------------------------------------ matnni kitobga moslash */

const pad = (n: number) => String(n).padStart(3, "0");

/** "dars" -> "bob" (darslik - kitob, tegmaymiz), "kurs bo'yicha" -> "kitob bo'yicha". Kod ichida emas. */
export function bookWording(text: string): string {
  return text
    .replace(/\b([Dd])ars(?!lik)([a-z]*)/g, (_, d: string, rest: string) => (d === "D" ? "Bob" : "bob") + rest)
    .replace(/\b([Kk])urs( bo'yicha| davomida| bo'ylab|da\b|dagi\b|ning\b)/g, (_, k: string, rest: string) => (k === "K" ? "Kitob" : "kitob") + rest);
}

/** Interaktiv sahifaga xos jumlalar: kitobda ma'nosiz. */
function stripInteractive(md: string): string {
  return md
    .replace(/^Javobingizni pastdagi maydonga yozing va yuqoridagi mezonlar bilan solishtiring\.\s*$/gm, "")
    .replace(/^### Brauzerda sinab ko'ring$/gm, "### O'zingiz sinab ko'ring");
}

/** "Amaliy topshiriq" dagi baholash mezonlari javoblar ilovasiga ko'chadi. */
function splitCriteria(md: string): { body: string; criteria: string | null } {
  const marker = "Yaxshi javobda bo'lishi kerak bo'lgan narsalar:";
  const at = md.indexOf(marker);
  if (at === -1) return { body: md, criteria: null };
  const after = md.slice(at + marker.length);
  const end = after.search(/\n## /);
  const criteria = (end === -1 ? after : after.slice(0, end)).trim();
  const body = md.slice(0, at) + "Baholash mezonlari kitob oxiridagi \"Javoblar\" ilovasida.\n" + (end === -1 ? "" : after.slice(end));
  return { body, criteria };
}

/* ------------------------------------------------------------------ kod bloklari */

type BlockRun = { lang: string; code: string; tests: string | null };
type RunResult = { ok: boolean; out: string };

const RUN_CACHE = () => path.join(CACHE, "runs.json");

/** ```<til> run bloklarini (va mashq yechimlarini) scripts/run-blocks.py ishga tushirgichlari bilan bajaradi; keshlanadi. */
function runBlocks(blocks: BlockRun[]): RunResult[] {
  ensureDir(CACHE);
  const cache: Record<string, RunResult> = fs.existsSync(RUN_CACHE()) ? JSON.parse(fs.readFileSync(RUN_CACHE(), "utf8")) : {};
  const key = (b: BlockRun) => crypto.createHash("sha256").update(JSON.stringify(b)).digest("hex").slice(0, 20);
  const todo = blocks.filter((b) => !cache[key(b)]);
  if (todo.length) {
    const p = spawnSync("python3", [path.join(BOOK, "src", "run_blocks.py")], { input: JSON.stringify(todo), encoding: "utf8", maxBuffer: 64 << 20 });
    if (p.status !== 0) throw new Error(`run_blocks.py: ${p.stderr}`);
    const res = JSON.parse(p.stdout) as RunResult[];
    todo.forEach((b, i) => (cache[key(b)] = res[i]));
    fs.writeFileSync(RUN_CACHE(), JSON.stringify(cache));
  }
  return blocks.map((b) => cache[key(b)]);
}

const isRun = (c: Code) => /(^|\s)run(\s|$)/.test(c.meta ?? "");
const isTest = (c: Code) => /(^|\s)test(\s|$)/.test(c.meta ?? "");

/** Natija juda uzun bo'lsa kitobda qisqartiriladi. */
function trimOutput(out: string, max = 30): string {
  const lines = out.split("\n");
  return lines.length <= max ? out : [...lines.slice(0, max - 1), `... (yana ${lines.length - max + 1} qator)`].join("\n");
}

/* ------------------------------------------------------------------ markdown -> hast */

const md = unified().use(remarkParse).use(remarkGfm);

/** Qatordagi (inline) markdown: test savollari va variantlari uchun. */
function inlineMd(text: string): string {
  return String(unified().use(remarkParse).use(remarkRehype).use(rehypeStringify).processSync(text))
    .replace(/^<p>|<\/p>$/g, "")
    .trim();
}

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const el = (tagName: string, properties: Element["properties"], children: ElementContent[] = []): Element => ({ type: "element", tagName, properties, children });
const txt = (value: string): Text => ({ type: "text", value });

/** Atama indeks uchun bog'lanmaydigan joylar. */
const NO_TERMS = new Set(["a", "code", "pre", "h1", "h2", "h3", "h4", "h5", "figure", "figcaption"]);

type ChapterWork = {
  lesson: Lesson;
  tree: MdRoot;
  criteria: string | null;
  exercises: { stub: string; tests: string; solution: string }[];
};

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[ʻʼ'`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** hast: id'lar, "N-bob" havolalari, sarlavha darajalari, indeks belgilari, atama izohlari. */
function rehypeBook(opts: { chapter: number; definedHere: Set<string>; index: Map<string, IndexEntry>; terms: Map<string, GlossaryEntry> }) {
  return (tree: HRoot) => {
    const { chapter } = opts;
    // Sarlavhalar: ## -> h3, ### -> h4 (h1 - qism, h2 - bob).
    const ids = new Map<string, number>();
    visit(tree, "element", (node: Element) => {
      const m = /^h([1-5])$/.exec(node.tagName);
      if (m) {
        node.tagName = `h${Math.min(Number(m[1]) + 1, 6)}`;
        const base = `b${chapter}-${slugify(toText(node))}`;
        const k = (ids.get(base) ?? 0) + 1;
        ids.set(base, k);
        node.properties = { ...node.properties, id: k === 1 ? base : `${base}-${k}` };
      }
    });
    // Matn: "dars" -> "bob", "N-bob" -> bobga havola. Kod va havolalar ichida emas.
    visitParents(tree, "text", (node: Text, ancestors) => {
      if (ancestors.some((a) => a.type === "element" && (a.tagName === "code" || a.tagName === "pre" || a.tagName === "a"))) return;
      node.value = bookWording(node.value);
      const parent = ancestors[ancestors.length - 1] as Element | HRoot;
      const parts: ElementContent[] = [];
      let last = 0;
      for (const m of node.value.matchAll(/\b(\d{1,3})-bob/g)) {
        const n = Number(m[1]);
        if (n < 1 || n > 999 || n === chapter) continue;
        if (m.index > last) parts.push(txt(node.value.slice(last, m.index)));
        parts.push(el("a", { href: `#bob-${n}`, className: ["xref"] }, [txt(m[0])]));
        last = m.index + m[0].length;
      }
      if (!parts.length) return;
      if (last < node.value.length) parts.push(txt(node.value.slice(last)));
      const i = parent.children.indexOf(node);
      parent.children.splice(i, 1, ...parts);
      return i + parts.length;
    });
    // Indeks: atama bobda kamida 2 marta uchrasa (yoki shu bobda tushuntirilgan bo'lsa), birinchi uchrashiga belgi.
    // Izoh: lug'atdagi atamaning bobdagi birinchi uchrashiga sahifa ostida "*" izoh (saytdagi tooltip o'rnida).
    // Atama tushuntirilgan bobning o'zida izoh yo'q; jadval ichida emas (izoh katak ichidan sahifa ostiga chiqmaydi).
    const { find } = termMatcher("system-design");
    const hits = new Map<string, { node: Text; start: number; end: number; count: number }>();
    const notes = new Map<string, { node: Text; start: number; end: number }>();
    visitParents(tree, "text", (node: Text, ancestors) => {
      if (ancestors.some((a) => a.type === "element" && (NO_TERMS.has(a.tagName) || (a.properties.className as string[] | undefined)?.includes("quiz")))) return;
      const inTable = ancestors.some((a) => a.type === "element" && a.tagName === "table");
      for (const { start, end, entry } of find(node.value)) {
        const h = hits.get(entry.slug);
        if (h) h.count++;
        else hits.set(entry.slug, { node, start, end, count: 1 });
        if (!inTable && !notes.has(entry.slug) && !opts.definedHere.has(entry.slug)) notes.set(entry.slug, { node, start, end });
      }
    });
    // Bitta matn tuguniga bir necha belgi tushishi mumkin: oxiridan boshlab bo'lamiz.
    type Mark = { start: number; end: number; slug: string; ix: boolean; note: boolean };
    const byNode = new Map<Text, Mark[]>();
    const mark = (node: Text, m: Mark) => {
      const list = byNode.get(node) ?? [];
      const same = list.find((x) => x.start === m.start && x.slug === m.slug);
      if (same) Object.assign(same, { ix: same.ix || m.ix, note: same.note || m.note });
      else byNode.set(node, [...list, m]);
    };
    for (const [slug, h] of hits) {
      const main = opts.definedHere.has(slug);
      if (h.count < 2 && !main) continue;
      const id = `ix-${slug}-${chapter}`;
      const entry = opts.index.get(slug)!;
      entry.anchors.push({ chapter, id, main });
      mark(h.node, { start: h.start, end: h.end, slug, ix: true, note: false });
    }
    for (const [slug, n] of notes) mark(n.node, { start: n.start, end: n.end, slug, ix: false, note: true });
    visitParents(tree, "text", (node: Text, ancestors) => {
      const marks = byNode.get(node);
      if (!marks) return;
      byNode.delete(node);
      const parent = ancestors[ancestors.length - 1] as Element | HRoot;
      const parts: ElementContent[] = [];
      let last = 0;
      for (const m of marks.sort((a, b) => a.start - b.start)) {
        if (m.start < last) continue;
        parts.push(txt(node.value.slice(last, m.start)));
        const word = txt(node.value.slice(m.start, m.end));
        parts.push(m.ix ? el("span", { id: `ix-${m.slug}-${chapter}`, className: ["ix"] }, [word]) : word);
        if (m.note) {
          const t = opts.terms.get(m.slug)!;
          parts.push(el("span", { className: ["fn"] }, [el("strong", {}, [txt(t.term)]), txt(`: ${bookWording(t.uz)}`)]));
        }
        last = m.end;
      }
      parts.push(txt(node.value.slice(last)));
      const i = parent.children.indexOf(node);
      parent.children.splice(i, 1, ...parts);
      return i + parts.length;
    });
  };
}

function toText(node: Element | Text | ElementContent): string {
  if (node.type === "text") return node.value;
  if (node.type === "element") return node.children.map(toText).join("");
  return "";
}

/** mdast: mermaid -> figure joyi; run (+test) -> namuna yoki mashq. */
function transformBlocks(work: ChapterWork, runs: Map<Code, RunResult>, solutions: string | null) {
  visit(work.tree, (node, index, parent: MdParent | undefined) => {
    if (node.type !== "code" || !parent || index === undefined) return;
    const code = node as Code;
    if (code.lang === "mermaid") {
      const hash = diagramHash(bookWording(code.value));
      parent.children[index] = {
        type: "paragraph",
        data: { hName: "figure", hProperties: { className: ["diagram"], dataDiagram: hash } },
        children: [],
      } as unknown as RootContent;
      return SKIP;
    }
    if (!isRun(code)) return;
    const next = parent.children[index + 1];
    const lang = code.lang ?? "text";
    code.meta = null;
    if (next?.type === "code" && isTest(next as Code)) {
      // Mashq: boshlang'ich kod va testlar kitobda; yechim - javoblarda.
      const tests = (next as Code).value;
      if (!solutions) throw new Error(`${work.lesson.n}-bob: mashq yechimi yo'q (book/system-design/solutions/${pad(work.lesson.n)}.py)`);
      work.exercises.push({ stub: code.value, tests, solution: solutions });
      (next as Code).meta = null;
      const label = (text: string, cls: string): RootContent =>
        ({ type: "paragraph", data: { hProperties: { className: [cls] } }, children: [{ type: "strong", children: [{ type: "text", value: text }] }] }) as RootContent;
      parent.children.splice(index, 2, label("Boshlang'ich kod", "code-label"), code, label("Tekshiruv testlari", "code-label"), next);
      return [SKIP, index + 4];
    }
    const res = runs.get(code);
    if (!res) return;
    if (!res.ok) throw new Error(`${work.lesson.n}-bob: ${lang} run bloki xato berdi:\n${res.out}`);
    const output: Code = { type: "code", lang: "text", meta: 'title="Natija"', value: trimOutput(res.out) };
    parent.children.splice(index + 1, 0, output);
    return [SKIP, index + 2];
  });
}

// Oq-qora chop etish: min-light deyarli rangsiz, ajratish qalinlik va kursiv bilan.
const PRETTY = { theme: "min-light", keepBackground: false, defaultLang: "plaintext" } as const;
const highlight = unified().use(rehypePrettyCode, PRETTY).use(rehypeStringify);
const processor = unified().use(remarkRehype).use(rehypePrettyCode, PRETTY).use(rehypeStringify);

/* ------------------------------------------------------------------ yig'ish */

export async function assemble(slug: string): Promise<Book> {
  const config = loadConfig(slug);
  const course = getCourse(config.course);
  if (!course) throw new Error(`kurs topilmadi: ${config.course}`);
  const terms = glossary().filter((e) => e.course === course.slug);
  const index = new Map<string, IndexEntry>(terms.map((e) => [e.slug, { term: e.term, slug: e.slug, anchors: [] }]));
  const termBySlug = new Map(terms.map((e) => [e.slug, e]));

  // 1. Har bir darsni o'qish va mdast'ga aylantirish.
  const works: ChapterWork[] = [];
  for (const m of course.modules)
    for (const l of m.lessons) {
      const lesson = getLesson(course, l.n);
      if (!lesson) throw new Error(`${l.n}-dars fayli yo'q`);
      const { body, criteria } = splitCriteria(stripInteractive(lesson.body));
      works.push({ lesson, tree: md.runSync(md.parse(body)) as MdRoot, criteria, exercises: [] });
    }

  // 2. Run bloklari (mashq bo'lmaganlari) bir partiyada bajariladi.
  const demos: { code: Code; run: BlockRun }[] = [];
  for (const w of works)
    visit(w.tree, "code", (code: Code, index, parent) => {
      if (!isRun(code) || !parent || index === undefined) return;
      const next = parent.children[index + 1];
      if (next?.type === "code" && isTest(next)) return;
      demos.push({ code, run: { lang: code.lang ?? "", code: code.value, tests: null } });
    });
  const demoRes = runBlocks(demos.map((d) => d.run));
  const runs = new Map(demos.map((d, i) => [d.code, demoRes[i]]));

  // 3. Diagrammalar.
  const sources: string[] = [];
  for (const w of works) visit(w.tree, "code", (c: Code) => void (c.lang === "mermaid" && sources.push(bookWording(c.value))));
  const rendered = await renderDiagrams(sources.flatMap(diagramVariants));
  const diagrams = new Map<string, Diagram[]>(sources.map((s) => [diagramHash(s), diagramVariants(s).map((v) => rendered.get(diagramHash(v))!)]));

  // 4. Boblar.
  const solutionsDir = path.join(BOOK, slug, "solutions");
  const chapters = new Map<number, Chapter>();
  for (const w of works) {
    const n = w.lesson.n;
    const solFile = path.join(solutionsDir, `${pad(n)}.py`);
    transformBlocks(w, runs, fs.existsSync(solFile) ? fs.readFileSync(solFile, "utf8") : null);
    const definedHere = new Set(terms.filter((t) => t.lesson === n).map((t) => t.slug));
    const hast = (await unified().use(remarkRehype).run(w.tree)) as HRoot;
    rehypeBook({ chapter: n, definedHere, index, terms: termBySlug })(hast);
    const bodyHtml = highlight.stringify(await highlight.run(hast));

    const quiz = w.lesson.quiz?.questions ?? [];
    const quizHtml = quiz.length
      ? `<section class="quiz"><h3 id="b${n}-nazorat-savollari">Nazorat savollari</h3><ol class="questions">${quiz
          .map((q) => `<li><p>${bookWording(inlineMd(q.q))}</p><ol class="options" type="A">${q.options.map((o) => `<li>${bookWording(inlineMd(o))}</li>`).join("")}</ol></li>`)
          .join("")}</ol></section>`
      : "";

    // Javoblar: test kalitlari, mashq yechimlari, topshiriq mezonlari.
    const letters = "ABCDEFGH";
    let answers = `<h3 class="answers-chapter" id="javob-${n}"><a href="#bob-${n}">${n}-bob.</a> ${escapeHtml(w.lesson.title)}</h3>`;
    if (quiz.length)
      answers += `<h4>Nazorat savollari</h4><ol class="answer-key">${quiz
        .map((q) => `<li><strong>${letters[q.answer]}.</strong> ${bookWording(inlineMd(q.why))}</li>`)
        .join("")}</ol>`;
    for (const [i, ex] of w.exercises.entries()) {
      // Yechim testlardan o'tishi shart: kitobga xato yechim tushmasin.
      const [res] = runBlocks([{ lang: "python", code: ex.solution, tests: ex.tests }]);
      if (!res.ok) throw new Error(`${n}-bob mashq yechimi testdan o'tmadi:\n${res.out}`);
      const code = await md.run(md.parse("```python\n" + ex.solution.trimEnd() + "\n```"));
      const h = await processor.run(code as MdRoot);
      answers += `<h4>Mashq yechimi${w.exercises.length > 1 ? ` ${i + 1}` : ""}</h4>${processor.stringify(h as HRoot)}`;
    }
    if (w.criteria) {
      const h = await processor.run(md.runSync(md.parse(w.criteria)) as MdRoot);
      answers += `<h4>Amaliy topshiriq: yaxshi javob mezonlari</h4>${bookWording(processor.stringify(h as HRoot))}`;
    }

    chapters.set(n, {
      n,
      title: w.lesson.title,
      html: `<section class="chapter" id="bob-${n}"><h2 class="chapter-title"><span class="chapter-number">${n}</span> ${escapeHtml(w.lesson.title)}</h2>${bodyHtml}${quizHtml}</section>`,
      answersHtml: answers,
    });
  }

  const parts: Part[] = course.modules.map((m) => ({ n: m.n, title: m.title, goal: m.goal, chapters: m.lessons.map((l) => chapters.get(l.n)!) }));
  return {
    config,
    course,
    parts,
    glossary: terms,
    index: [...index.values()].filter((e) => e.anchors.length).sort((a, b) => a.term.localeCompare(b.term, "en", { sensitivity: "base" })),
    diagrams,
  };
}
