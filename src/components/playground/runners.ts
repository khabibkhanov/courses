"use client";

// Kod faqat o'quvchining brauzerida, alohida Web Worker ichida ishlaydi: sahifa qotib qolmaydi,
// cheksiz sikl esa vaqt tugaganda worker'ni to'xtatish bilan uziladi.

import type { RunLang } from "@/lib/playground";
import { splitSql } from "@/lib/sql-split";
import { pgBundles } from "@/lib/pg-extensions";

// Laboratoriya tillari: o'quvchi kodidan oldin shu kutubxona turadi.
// Kutubxona matni katta, shuning uchun faqat shu tildagi blok ishga tushganda yuklanadi (playground chunk'iga kirmaydi).
const LAB_PRELUDE: Partial<Record<RunLang, () => Promise<string>>> = {
  net: () => import("@/lib/netlab/prelude.generated").then((m) => m.NET_PRELUDE),
  os: () => import("@/lib/oslab/prelude.generated").then((m) => m.OS_PRELUDE),
  ops: () => import("@/lib/opslab/prelude.generated").then((m) => m.OPS_PRELUDE),
  pt: () => import("@/lib/ptlab/prelude.generated").then((m) => m.PT_PRELUDE),
  soc: () => import("@/lib/soclab/prelude.generated").then((m) => m.SOC_PRELUDE),
};

export type { RunLang };
export type Output =
  | { kind: "out" | "err" | "info" | "in"; text: string }
  | { kind: "table"; columns: string[]; rows: unknown[][] }
  | { kind: "test"; name: string; ok: boolean; error?: string }
  /** C dasturi yaratgan/o'zgartirgan fayl: matn yoki boshidagi baytlar (hex); size -1 - o'chirildi. */
  | { kind: "file"; name: string; size: number; text: string | null; hex?: string | null };

// "full" tarqatma: npm paketida qo'shimcha paketlar (micropip, sqlite3, numpy...) wheel fayllari yo'q.
const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v314.0.7/full/";
const SQLJS = "https://cdn.jsdelivr.net/npm/sql.js@1.15.2/dist/";
// PGlite: WASM'ga kompilyatsiya qilingan haqiqiy PostgreSQL (19.0). Contrib extension'lar alohida tar.gz bo'lib yuklanadi.
const PGLITE = "https://cdn.jsdelivr.net/npm/@electric-sql/pglite@0.6.3/dist/";

export const LANG_LABEL: Record<RunLang, string> = {
  python: "Python",
  sql: "SQL (SQLite)",
  pg: "PostgreSQL 19",
  js: "JavaScript",
  ts: "TypeScript",
  net: "TypeScript + net",
  os: "TypeScript + os",
  ops: "TypeScript + ops",
  pt: "TypeScript + pt",
  soc: "TypeScript + soc",
  c: "C",
  html: "HTML",
  go: "Go",
  rust: "Rust",
};
/** Til haqida qisqa eslatma (sarlavhada). */
export const LANG_NOTE: Partial<Record<RunLang, string>> = {
  c: "32-bit muhit: pointer va long 4 bayt (odatiy 64-bit kompyuterda 8 bayt)",
  pg: "Brauzerdagi haqiqiy PostgreSQL 19 (PGlite): har ishga tushirishda yangi, bo'sh baza; bitta sessiya",
  net: "Brauzerdagi tarmoq laboratoriyasi: `net` kutubxonasi (paketlarni o'qish va deterministik tarmoq simulyatori)",
  os: "Brauzerdagi OS laboratoriyasi: `os` kutubxonasi (kernel, scheduler, xotira va fayl tizimining deterministik modellari)",
  ops: "Brauzerdagi DevOps laboratoriyasi: `ops` kutubxonasi (image, CI, Kubernetes, Terraform va monitoring'ning deterministik modellari)",
  pt: "Brauzerdagi pentest laboratoriyasi: `pt` kutubxonasi (o'ylab topilgan Avtopark MChJ tarmog'ining modeli; haqiqiy tarmoqqa chiqmaydi)",
  soc: "Brauzerdagi SOC laboratoriyasi: `soc` kutubxonasi (Avtopark MChJ'ning sintetik loglari, qidiruv va aniqlash modellari; haqiqiy tizimga ulanmaydi)",
  go: "Kod rasmiy Go Playground'ga (go.dev, Google) yuboriladi va u yerda ishlaydi",
  rust: "Kod rasmiy Rust Playground'ga (play.rust-lang.org) yuboriladi va u yerda ishlaydi (stable, edition 2024, debug)",
};
/** Birinchi yuklashdagi yozuv. */
export const LOADING_LABEL: Record<RunLang, string> = {
  python: "Python runtime",
  sql: "SQLite",
  pg: "PostgreSQL (PGlite, ~10 MB)",
  js: "JavaScript",
  ts: "TypeScript",
  net: "Tarmoq laboratoriyasi",
  os: "OS laboratoriyasi",
  ops: "DevOps laboratoriyasi",
  pt: "Pentest laboratoriyasi",
  soc: "SOC laboratoriyasi",
  c: "C kompilyatori (clang, ~23 MB)",
  html: "Sahifa",
  go: "Go Playground",
  rust: "Rust Playground",
};
// C: vaqt kompilyatsiyani ham o'z ichiga oladi. HTML iframe'da ishlaydi, chegarasi playground.tsx da.
const LIMIT_MS: Record<Exclude<RunLang, "html">, number> = { python: 15000, sql: 5000, pg: 20000, js: 5000, ts: 5000, net: 5000, os: 5000, ops: 5000, pt: 5000, soc: 5000, c: 10000, go: 20000, rust: 30000 };

// console.log formati (worker va HTML ko'prigi uchun bitta): primitivlar String() bilan (NaN, undefined, 10n),
// obyektlar JSON ko'rinishida (BigInt ichida bo'lsa ham).
const FMT = `const fmt = (v) => {
  if (typeof v === "string") return v;
  if (typeof v === "bigint") return v + "n";
  if (v === null || (typeof v !== "object" && typeof v !== "function")) return String(v);
  if (v instanceof Error) return String(v.stack || v);
  try { return JSON.stringify(v, (k, x) => (typeof x === "bigint" ? x + "n" : x), 2) ?? String(v); } catch { return String(v); }
};`;

const JS_WORKER = `
${FMT}
const send = (kind) => (...a) => postMessage({ type: "out", out: { kind, text: a.map(fmt).join(" ") } });
const console = { log: send("out"), info: send("out"), debug: send("out"), warn: send("err"), error: send("err"), table: send("out") };
const pending = [];
// Testlar uchun: check("nom", () => shart). Shart xato bersa yoki false bo'lsa - test o'tmadi.
const check = (name, fn) => pending.push((async () => {
  try { postMessage({ type: "out", out: { kind: "test", name, ok: Boolean(await fn()) } }); }
  catch (err) { postMessage({ type: "out", out: { kind: "test", name, ok: false, error: String(err && err.message || err) } }); }
})());
// Kutilayotgan setTimeout'lar: kod tugagach ham ular bajarilib bo'lguncha natija yopilmaydi (vaqt chegarasi baribir bor).
const live = new Set();
let idle = () => {};
// net, os, ops, pt va soc bloklarida o'quvchi kodidan oldin kutubxona turadi: stack'dagi satr raqamlari o'quvchi kodiga qaytariladi
// (new Function sarlavhasi va async o'ram 3 satr qo'shadi).
let lineOffset = 0;
const fixLines = (t) => lineOffset ? t.replace(/<anonymous>:(\\d+):(\\d+)/g, (m, l, c) => { const n = +l - 3 - lineOffset; return n > 0 ? "satr " + n + ":" + c : "laboratoriya kutubxonasi"; }) : t;
const report = (err) => postMessage({ type: "out", out: { kind: "err", text: fixLines(String((err && err.stack) || err)) } });
const nativeSet = setTimeout.bind(self), nativeClear = clearTimeout.bind(self);
self.setTimeout = (fn, ms, ...args) => {
  const id = nativeSet(() => {
    live.delete(id);
    try { if (typeof fn === "function") fn(...args); } catch (err) { report(err); }
    if (!live.size) idle();
  }, ms);
  live.add(id);
  return id;
};
self.clearTimeout = (id) => { live.delete(id); nativeClear(id); if (!live.size) idle(); };
self.addEventListener("unhandledrejection", (e) => report("Ushlanmagan xato (Promise): " + ((e.reason && e.reason.message) || e.reason)));
self.onmessage = async (e) => {
  lineOffset = e.data.lineOffset || 0;
  try {
    const exports = {};
    const require = (m) => { throw new Error("import/require bu yerda ishlamaydi: " + m); };
    await new Function("console", "exports", "require", "check", '"use strict"; return (async () => {\\n' + e.data.code + '\\n})()')(console, exports, require, check);
    await Promise.all(pending);
    // Oxirgi taymer callback'idan keyin promise davomlari (va ular qo'yadigan yangi taymerlar) hali bajarilmagan bo'lishi mumkin:
    // native makrotask bilan event loop'ga chiqamiz va taymer qolmaguncha takrorlaymiz.
    do {
      if (live.size) await new Promise((resolve) => (idle = resolve));
      await new Promise((resolve) => nativeSet(resolve, 0));
      await Promise.all(pending);
    } while (live.size);
  } catch (err) {
    postMessage({ type: "out", out: { kind: "err", text: err && err.stack ? fixLines(String(err.stack).split("\\n    at new Function")[0]) : String(err) } });
  }
  postMessage({ type: "done" });
};`;

const PY_WORKER = `
import { loadPyodide } from "${PYODIDE}pyodide.mjs";
const CHECK = \`
def check(name, fn):
    try:
        ok, err = bool(fn()), None
    except Exception as e:
        ok, err = False, f"{type(e).__name__}: {e}"
    _report(name, ok, err)
\`;
let py;
let flaskReady = false;
const ready = (async () => {
  py = await loadPyodide({ indexURL: "${PYODIDE}" });
  py.setStdout({ batched: (text) => postMessage({ type: "out", out: { kind: "out", text } }) });
  py.setStderr({ batched: (text) => postMessage({ type: "out", out: { kind: "err", text } }) });
  postMessage({ type: "ready" });
})();
self.onmessage = async (e) => {
  await ready;
  const ns = py.globals.get("dict")();
  // Blok - asosiy dastur: if __name__ == "__main__" ishlashi uchun.
  ns.set("__name__", "__main__");
  try {
    // Yuklash xabarlari ("Loading micropip...") o'quvchi natijasiga aralashmasin.
    const quiet = { messageCallback: () => {} };
    await py.loadPackagesFromImports(e.data.code, quiet);
    // Pyodide tarkibida yo'q, lekin sof Python paketlar PyPI'dan micropip bilan o'rnatiladi (Flask darslari uchun).
    if (!flaskReady && /^\\s*(from|import)\\s+flask\\b/m.test(e.data.code)) {
      await py.loadPackage("micropip", quiet);
      await py.pyimport("micropip").install(["flask"]);
      flaskReady = true;
    }
    await py.runPythonAsync(e.data.code, { globals: ns });
    if (e.data.tests) {
      ns.set("_report", (name, ok, error) => postMessage({ type: "out", out: { kind: "test", name, ok, error: error ?? undefined } }));
      await py.runPythonAsync(CHECK, { globals: ns });
      await py.runPythonAsync(e.data.tests, { globals: ns });
    }
  } catch (err) {
    postMessage({ type: "out", out: { kind: "err", text: String(err.message || err) } });
  } finally {
    ns.destroy();
  }
  postMessage({ type: "done" });
};`;

const SQL_WORKER = `
importScripts("${SQLJS}sql-wasm.js");
const ready = initSqlJs({ locateFile: (f) => "${SQLJS}" + f }).then((SQL) => { postMessage({ type: "ready" }); return SQL; });
self.onmessage = async (e) => {
  const SQL = await ready;
  const db = new SQL.Database();
  try {
    const results = db.exec(e.data.code);
    for (const r of results) postMessage({ type: "out", out: { kind: "table", columns: r.columns, rows: r.values } });
    if (results.length === 0) postMessage({ type: "out", out: { kind: "info", text: "So'rov bajarildi, natija qaytarmadi." } });
  } catch (err) {
    postMessage({ type: "out", out: { kind: "err", text: String(err.message || err) } });
  } finally {
    db.close();
  }
  postMessage({ type: "done" });
};`;


// Har buyruq alohida yuboriladi (psql kabi), xatodan keyin ham keyingisi bajariladi.
const PG_WORKER = `
import { PGlite } from "${PGLITE}index.js";
const splitSql = ${splitSql.toString()};
const pgBundles = ${pgBundles.toString()};
// Natijalar psql'dagidek matn ko'rinishida qoladi (t/f, NULL, sana): tipga aylantirilmaydi.
const raw = new Proxy({}, { get: () => (v) => v });
const loaded = new Map();
const extension = (name) => {
  // Yuklash xato bersa keshdan olib tashlanadi: tarmoq tiklangach keyingi ishga tushirish qayta urinadi.
  if (!loaded.has(name))
    loaded.set(name, import("${PGLITE}contrib/" + name + ".js").then((m) => m[name], (err) => { loaded.delete(name); throw err; }));
  return loaded.get(name);
};
// Keyingi ishga tushirish uchun tayyor turgan bo'sh baza (extension'larsiz): yangi baza yaratish 1-2 soniya oladi.
let spare = null;
const fresh = async (names) => {
  if (!names.length && spare) {
    // Kutishdan oldin olinadi: aks holda bir vaqtdagi ikkinchi ishga tushirish ham shu bazani oladi.
    const pending = spare;
    spare = null;
    const db = await pending;
    if (db) return db;
  }
  const extensions = {};
  for (const n of names) extensions[n] = await extension(n);
  return PGlite.create({ extensions });
};
const warm = () => { if (!spare) spare = PGlite.create().catch(() => null); };
spare = PGlite.create();
spare.then(() => postMessage({ type: "ready" }), (err) => postMessage({ type: "fail", message: String(err && err.message || err) }));
const cell = (v) => (v === null ? "NULL" : typeof v === "object" ? JSON.stringify(v) : String(v));
const send = (out) => postMessage({ type: "out", out });
const errorText = (err) => "ERROR: " + String(err.message || err) + (err.detail ? "\\nDETAIL: " + err.detail : "") + (err.hint ? "\\nHINT: " + err.hint : "");
self.onmessage = async (e) => {
  const { code, tests } = e.data;
  const all = code + "\\n" + (tests || "");
  const names = pgBundles(all);
  let db;
  try {
    db = await fresh(names);
    let shown = false;
    const onNotice = (m) => { shown = true; send({ kind: "info", text: (m.severity || "NOTICE") + ": " + m.message }); };
    for (const stmt of splitSql(code)) {
      try {
        for (const r of await db.exec(stmt, { parsers: raw, onNotice, rowMode: "array" })) {
          if (!r.fields.length) continue;
          shown = true;
          const cols = r.fields.map((f) => f.name);
          // EXPLAIN natijasi jadval emas, matn sifatida o'qiladi.
          if (cols.length === 1 && cols[0] === "QUERY PLAN") send({ kind: "out", text: r.rows.map((row) => cell(row[0])).join("\\n") });
          else send({ kind: "table", columns: cols, rows: r.rows.map((row) => row.map((v) => (v === null ? null : cell(v)))) });
        }
      } catch (err) {
        shown = true;
        send({ kind: "err", text: errorText(err) });
      }
    }
    if (!shown) send({ kind: "info", text: "Buyruqlar bajarildi, natija qaytarmadi." });
    if (tests) {
      // O'quvchi kodi tranzaksiyani ochiq qoldirgan bo'lsa ham testlar ishlashi uchun.
      if (db.isInTransaction()) await db.exec("ROLLBACK").catch(() => {});
      for (const stmt of splitSql(tests)) {
        try {
          for (const r of await db.exec(stmt, { parsers: raw, rowMode: "array" })) {
            const cols = r.fields.map((f) => f.name);
            const [t, ok] = [cols.indexOf("test"), cols.indexOf("ok")];
            if (t >= 0 && ok >= 0) for (const row of r.rows) send({ kind: "test", name: cell(row[t]), ok: row[ok] === "t" });
          }
        } catch (err) {
          send({ kind: "test", name: "Test so'rovi", ok: false, error: String(err.message || err) });
        }
      }
    }
  } catch (err) {
    send({ kind: "err", text: String(err && err.message || err) });
  } finally {
    if (db) db.close().catch(() => {});
    warm();
  }
  postMessage({ type: "done" });
};`;

type Kind = "js" | "python" | "sql" | "pg" | "c";
type PlaygroundResponse = { Errors?: string; Events?: { Message: string; Kind: "stdout" | "stderr" }[] | null; VetErrors?: string; error?: string };
// C worker'i alohida fayl (public/c/worker.js): runtime.c va cs50.h ni o'sha papkadan oladi.
const SOURCES: Record<Kind, { src?: string; url?: string; module: boolean }> = {
  js: { src: JS_WORKER, module: false },
  python: { src: PY_WORKER, module: true },
  sql: { src: SQL_WORKER, module: false },
  pg: { src: PG_WORKER, module: true },
  c: { url: "/c/worker.js", module: true },
};

// Python, SQL, PostgreSQL va C runtime'i og'ir: bitta worker qayta ishlatiladi. JS har safar yangi worker'da.
type Runtime = { worker: Worker; ready: Promise<void>; loaded: boolean };
const cached = new Map<string, Runtime>();
const queues = new Map<Kind, Promise<void>>();

/** Shu turdagi worker navbatini oladi: oldingi ish tugagach qaytadi, qaytgan funksiya navbatni bo'shatadi. */
async function turn(kind: Kind): Promise<() => void> {
  const previous = queues.get(kind) ?? Promise.resolve();
  let release!: () => void;
  const mine = new Promise<void>((resolve) => (release = resolve));
  const tail = previous.then(() => mine);
  queues.set(kind, tail);
  await previous;
  return () => {
    release();
    if (queues.get(kind) === tail) queues.delete(kind);
  };
}

function spawn(kind: Kind): Runtime {
  const { src, url: file, module } = SOURCES[kind];
  const url = file ?? URL.createObjectURL(new Blob([src!], { type: "text/javascript" }));
  const worker = new Worker(url, module ? { type: "module" } : undefined);
  const ready =
    kind === "js"
      ? Promise.resolve()
      : new Promise<void>((resolve, reject) => {
          const onMsg = (e: MessageEvent) => {
            if (e.data?.type === "fail") reject(new Error(e.data.message));
            if (e.data?.type !== "ready") return;
            worker.removeEventListener("message", onMsg);
            resolve();
          };
          worker.addEventListener("message", onMsg);
          worker.addEventListener("error", () => reject(new Error("Runtime yuklanmadi. Internet aloqasini tekshiring.")), { once: true });
        });
  const rt: Runtime = { worker, ready, loaded: kind === "js" };
  ready.then(() => (rt.loaded = true)).catch(() => {});
  return rt;
}

function acquire(kind: Kind) {
  if (kind === "js") return spawn("js");
  let w = cached.get(kind);
  if (!w) {
    w = spawn(kind);
    cached.set(kind, w);
  }
  return w;
}

/** TS tiplarini olib tashlash va export/import'ni oddiy JS'ga aylantirish (darsdagi kod ko'pincha `export` bilan). */
async function transpile(code: string, ts: boolean): Promise<string> {
  const { transform } = await import("sucrase");
  return transform(code, { transforms: ts ? ["typescript", "imports"] : ["imports"], disableESTransforms: true }).code;
}

export type RunHandle = { done: Promise<void>; stop: () => void };

type RemoteLang = "go" | "rust";
type RustResponse = { success?: boolean; stdout?: string; stderr?: string; exitDetail?: string; error?: string };
type RemoteResponse = { go: PlaygroundResponse; rust: RustResponse };
type Emit<L extends RemoteLang> = (data: RemoteResponse[L], onOutput: (o: Output) => void) => void;

// Playground stderr'i ikki qismdan iborat: Cargo chiqishi (`Running` qatorigacha) va dasturning o'z stderr'i (undan keyin).
// Cargo'ning holat qatorlari (Compiling/Finished/Running) tashlanadi, compiler ogohlantirishlari qoladi.
const CARGO_STATUS = /^\s+(Compiling|Finished|Running|Blocking|Updating|Downloaded|Downloading)\s/;
const CARGO_RUNNING = /^\s+Running `/;
function splitCargo(stderr: string): { compiler: string; program: string } {
  const lines = stderr.split("\n");
  const run = lines.findIndex((l) => CARGO_RUNNING.test(l));
  const head = run === -1 ? lines : lines.slice(0, run);
  return {
    compiler: head.filter((l) => !CARGO_STATUS.test(l)).join("\n").trim(),
    program: run === -1 ? "" : lines.slice(run + 1).join("\n").trimEnd(),
  };
}

/** Server javobini chiqish bo'laklariga aylantiradi (har til o'z Playground formatida qaytaradi). */
const REMOTE: { [L in RemoteLang]: { url: string; name: string; emit: Emit<L> } } = {
  go: {
    url: "/api/go-run",
    name: "Go Playground",
    emit: (data, onOutput) => {
      if (data.Errors) return onOutput({ kind: "err", text: data.Errors });
      for (const e of data.Events ?? []) onOutput({ kind: e.Kind === "stderr" ? "err" : "out", text: e.Message });
      if (data.VetErrors) onOutput({ kind: "info", text: `go vet:\n${data.VetErrors}` });
    },
  },
  rust: {
    url: "/api/rust-run",
    name: "Rust Playground",
    emit: (data, onOutput) => {
      const { compiler, program } = splitCargo(data.stderr ?? "");
      const ran = Boolean(data.success || program || data.stdout);
      // Dastur ishga tushgan bo'lsa compiler chiqishi faqat ogohlantirish, aks holda kompilyatsiya xatosi.
      if (compiler) onOutput({ kind: ran ? "info" : "err", text: compiler });
      if (data.stdout) onOutput({ kind: "out", text: data.stdout });
      if (program) onOutput({ kind: "err", text: program });
      // Masalan, process::exit(1) yoki Playground vaqt/xotira chegarasi: stderr bo'sh bo'lishi mumkin.
      if (!data.success && !program && (ran || !compiler)) onOutput({ kind: "err", text: data.exitDetail || "Dastur xato bilan tugadi." });
    },
  },
};

/** Go va Rust: Web Worker emas, server route orqali rasmiy Playground (stdin, testlar va argumentlar yo'q). */
function runRemote<L extends RemoteLang>(lang: L, code: string, onOutput: (o: Output) => void, onLoading: (loading: boolean) => void): RunHandle {
  const { url, name, emit } = REMOTE[lang] as { url: string; name: string; emit: Emit<L> };
  const ctrl = new AbortController();
  let reason = "";
  const abort = (why: string) => {
    reason = why;
    ctrl.abort();
  };
  const timer = setTimeout(() => abort(`To'xtatildi: ${LIMIT_MS[lang] / 1000} soniyadan ko'p kutildi.`), LIMIT_MS[lang]);
  const done = (async () => {
    onLoading(true);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
        signal: ctrl.signal,
      });
      onLoading(false);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return onOutput({ kind: "err", text: data.error ?? `Xato: ${res.status}` });
      emit(data as RemoteResponse[L], onOutput);
    } catch {
      onLoading(false);
      onOutput({ kind: "err", text: reason || `${name} bilan aloqa bo'lmadi. Internet aloqasini tekshiring.` });
    } finally {
      clearTimeout(timer);
    }
  })();
  return { done, stop: () => abort("Foydalanuvchi to'xtatdi.") };
}

/**
 * HTML bloki: sahifa sandbox'li iframe'da (srcdoc) ochiladi. Boshiga qo'yilgan ko'prik skripti console, xatolar va
 * check() test natijalarini ota sahifaga postMessage bilan yuboradi (token - shu ishga tushirishniki).
 * Testlar (```js test) sahifa yuklangandan keyin ishlaydi; "done" - testlar tugagach.
 */
export function htmlDocument(code: string, token: string, tests?: string): string {
  const bridge = `<script>(() => {
const T = ${JSON.stringify(token)};
const post = (o) => parent.postMessage(Object.assign({ __pg: T }, o), "*");
${FMT}
for (const [m, k] of [["log", "out"], ["info", "out"], ["debug", "out"], ["table", "out"], ["warn", "err"], ["error", "err"]])
  console[m] = (...a) => post({ type: "out", out: { kind: k, text: a.map(fmt).join(" ") } });
addEventListener("error", (e) => post({ type: "out", out: { kind: "err", text: String(e.message) + (e.lineno ? " (qator " + e.lineno + ")" : "") } }));
addEventListener("unhandledrejection", (e) => post({ type: "out", out: { kind: "err", text: "Ushlanmagan xato (Promise): " + String((e.reason && e.reason.message) || e.reason) } }));
const pending = [];
window.check = (name, fn) => pending.push((async () => {
  try { post({ type: "out", out: { kind: "test", name, ok: Boolean(await fn()) } }); }
  catch (err) { post({ type: "out", out: { kind: "test", name, ok: false, error: String((err && err.message) || err) } }); }
})());
window.__pgDone = async () => { await Promise.all(pending); post({ type: "done" }); };
})();<\/script>`;
  const run = tests
    ? `<script>addEventListener("load", async () => { try { await (async () => {\n${tests.replace(/<\/script/gi, "<\\/script")}\n})(); } catch (err) { console.error(String((err && err.message) || err)); } __pgDone(); });<\/script>`
    : `<script>addEventListener("load", () => setTimeout(__pgDone, 0));<\/script>`;
  // Ko'prik o'quvchining skriptlaridan oldin ishlashi kerak, lekin <!doctype> dan keyin (aks holda quirks mode).
  const doctype = code.match(/^\s*<!doctype[^>]*>/i)?.[0] ?? "";
  return doctype + bridge + "\n" + code.slice(doctype.length) + "\n" + run;
}

/**
 * Kodni ishga tushiradi. onOutput har bir chiqish bo'lagi uchun chaqiriladi,
 * onLoading - runtime birinchi marta yuklanayotganda.
 */
export function run(
  lang: Exclude<RunLang, "html">,
  code: string,
  onOutput: (o: Output) => void,
  onLoading: (loading: boolean) => void,
  extra: { tests?: string; stdin?: string; argv?: string[]; files?: { name: string; text: string }[] } = {},
): RunHandle {
  const { tests, stdin, argv, files } = extra;
  if (lang === "go" || lang === "rust") return runRemote(lang, code, onOutput, onLoading);
  const lab = LAB_PRELUDE[lang];
  const kind = lang === "ts" || lang === "net" || lang === "os" || lang === "ops" || lang === "pt" || lang === "soc" ? "js" : lang;
  let stop = () => {};
  // Navbatda turgan yoki runtime yuklanayotgan blok to'xtatilsa, kod umuman yuborilmaydi.
  let cancelled = false;
  let cancel = () => {};
  const cancelSignal = new Promise<null>((resolve) => (cancel = () => resolve(null)));
  const done = (async () => {
    // To'xtatish tugmasi kutubxona yuklanayotganda ham ishlaydi.
    stop = () => {
      cancelled = true;
      cancel();
    };
    let source = code;
    let lineOffset = 0;
    if (kind === "js") {
      try {
        // JS/TS'da testlar kod bilan bitta scope'da: o'quvchining funksiyalari testlarga ko'rinadi.
        source = await transpile(tests ? `${code}\n;\n${tests}` : code, lang !== "js");
        // Laboratoriya kutubxonasi o'quvchi kodidan oldin, o'sha scope'da (sintaksis xatosi satr raqamlari o'quvchi kodiga mos qoladi).
        if (lab) {
          const prelude = await lab().catch((e: Error) => {
            throw new Error(`laboratoriya kutubxonasi yuklanmadi (${e.message})`);
          });
          if (cancelled) {
            onOutput({ kind: "err", text: "Foydalanuvchi to'xtatdi." });
            return;
          }
          source = `${prelude};\n${source}`;
          // `${prelude};\n` o'quvchi kodidan oldin qo'shadigan satrlar soni.
          lineOffset = prelude.split("\n").length;
        }
      } catch (err) {
        const msg = (err as Error).message;
        onOutput({ kind: "err", text: msg.startsWith("laboratoriya") ? msg : `Sintaksis xatosi: ${msg}` });
        return;
      }
    }
    // Qayta ishlatiladigan worker bir vaqtda bitta ishni bajaradi: javoblarda ishga tushirish belgisi yo'q,
    // shuning uchun keyingi blok oldingisi tugashini kutadi (aks holda chiqishlar aralashib ketadi).
    let release = () => {};
    if (kind !== "js") {
      const mine = turn(kind);
      const got = await Promise.race([mine, cancelSignal]);
      if (!got) {
        // Navbat baribir kelganda darhol bo'shatiladi, aks holda keyingi bloklar kutib qoladi.
        void mine.then((r) => r());
        onOutput({ kind: "err", text: "Foydalanuvchi to'xtatdi." });
        return;
      }
      release = got;
    }
    try {
      if (cancelled) return;
      await execute(source, lineOffset);
    } finally {
      release();
    }
  })();
  return { done, stop: () => stop() };

  async function execute(source: string, lineOffset = 0) {
    const { worker, ready, loaded } = acquire(kind);
    const firstLoad = !loaded;
    if (firstLoad) onLoading(true);
    try {
      await ready;
    } catch (err) {
      cached.delete(kind);
      onOutput({ kind: "err", text: (err as Error).message });
      return;
    } finally {
      if (firstLoad) onLoading(false);
    }
    if (cancelled) {
      onOutput({ kind: "err", text: "Foydalanuvchi to'xtatdi." });
      return;
    }

    await new Promise<void>((resolve) => {
      const kill = (reason: string) => {
        worker.terminate();
        cached.delete(kind);
        onOutput({ kind: "err", text: reason });
        resolve();
      };
      const timer = setTimeout(() => kill(`To'xtatildi: ${LIMIT_MS[lang] / 1000} soniyadan ko'p ishladi (cheksiz sikl bo'lishi mumkin).`), LIMIT_MS[lang]);
      stop = () => {
        clearTimeout(timer);
        kill("Foydalanuvchi to'xtatdi.");
      };
      worker.onmessage = (e) => {
        if (e.data?.type === "out") onOutput(e.data.out);
        if (e.data?.type === "done") {
          clearTimeout(timer);
          if (kind === "js") worker.terminate();
          resolve();
        }
      };
      worker.postMessage({ code: source, lineOffset, tests: kind === "python" || kind === "pg" ? tests : undefined, stdin, argv, files });
    });
  }
}
