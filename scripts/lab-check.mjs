// Laboratoriya darslaridagi ```net run (tarmoqlar), ```os run (Linux) ```ops run (DevOps), ```pt run (pentest) va ```soc run (SOC) kodini Node'da tekshiradi. Brauzer runner'iga
// (src/components/playground/runners.ts, JS_WORKER + prelude) mos: sucrase, laboratoriya kutubxonasi, check(), console formati,
// 5 soniya chegarasi, Node global'lari yo'q.
//
//   node scripts/lab-check.mjs content/linux/lessons/001-*.md [...]   (net-check.mjs, os-check.mjs - shu skript)
//   node scripts/lab-check.mjs --print <fayl>   har blok chiqishini ko'rsatadi (```text blokka shundan nusxa oling)
//
// Har bir ```<lab> run bloki alohida worker'da ishga tushadi; undan keyin ```text bloki bo'lsa, chiqish u bilan solishtiriladi.
// ```<lab> run + ```<lab> test juftligi (mashq): starter kamida bitta testdan yiqilishi shart.
// Frontmatter task (lang: ts) bo'lsa: task.starter oxirgi mashq starteri bilan bir xil, task.solution testlardan to'liq o'tishi shart.
import fs from "node:fs";
import { Worker } from "node:worker_threads";
import { transform } from "sucrase";
import matter from "gray-matter";
import { labPrelude } from "./build-labs.mjs";

const PRELUDES = {};
const prelude = (lab) => (PRELUDES[lab] ??= labPrelude(lab));
const PRINT = process.argv.includes("--print");

const LIMIT_MS = 5000; // runners.ts: LIMIT_MS.ts

const strip = (code) => transform(code, { transforms: ["typescript", "imports"], disableESTransforms: true }).code;

// runners.ts dagi FMT va JS_WORKER bilan bir xil mantiq; postMessage o'rniga parentPort.
const WORKER = `
const { parentPort } = require("node:worker_threads");
const fmt = (v) => {
  if (typeof v === "string") return v;
  if (typeof v === "bigint") return v + "n";
  if (v === null || (typeof v !== "object" && typeof v !== "function")) return String(v);
  if (v instanceof Error) return String(v.stack || v);
  try { return JSON.stringify(v, (k, x) => (typeof x === "bigint" ? x + "n" : x), 2) ?? String(v); } catch { return String(v); }
};
const post = (o) => parentPort.postMessage(o);
const send = (kind) => (...a) => post({ kind, text: a.map(fmt).join(" ") });
const console = { log: send("out"), info: send("out"), debug: send("out"), warn: send("err"), error: send("err"), table: send("out") };
const pending = [];
const check = (name, fn) => pending.push((async () => {
  try { post({ kind: "test", name, ok: Boolean(await fn()) }); }
  catch (err) { post({ kind: "test", name, ok: false, error: String(err && err.message || err) }); }
})());
const live = new Set();
let idle = () => {};
const report = (err) => post({ kind: "err", text: String((err && err.stack) || err) });
const nativeSet = setTimeout, nativeClear = clearTimeout;
const setT = (fn, ms, ...args) => {
  const id = nativeSet(() => {
    live.delete(id);
    try { if (typeof fn === "function") fn(...args); } catch (err) { report(err); }
    if (!live.size) idle();
  }, ms);
  live.add(id);
  return id;
};
const clearT = (id) => { live.delete(id); nativeClear(id); if (!live.size) idle(); };
process.on("unhandledRejection", (r) => report("Ushlanmagan xato (Promise): " + ((r && r.message) || r)));
parentPort.once("message", async (code) => {
  try {
    const req = (m) => { throw new Error("import/require bu yerda ishlamaydi: " + m); };
    // Brauzer worker'ida yo'q Node global'lari yashiriladi.
    await new Function("console", "exports", "require", "check", "setTimeout", "clearTimeout", "process", "Buffer", "global", "setImmediate", "module", '"use strict"; return (async () => {\\n' + code + '\\n})()')(
      console, {}, req, check, setT, clearT, undefined, undefined, undefined, undefined, undefined);
    await Promise.all(pending);
    do {
      if (live.size) await new Promise((resolve) => (idle = resolve));
      await new Promise((resolve) => nativeSet(resolve, 0));
      await Promise.all(pending);
    } while (live.size);
  } catch (err) {
    post({ kind: "err", text: err && err.stack ? String(err.stack).split("\\n    at ")[0] : String(err) });
  }
  post({ kind: "done" });
});
`;

function run(lab, code, tests) {
  const out = [];
  const errs = [];
  const results = [];
  let src;
  try {
    src = prelude(lab) + ";\n" + strip(tests ? `${code}\n;\n${tests}` : code);
  } catch (err) {
    return Promise.resolve({ out: "", results, error: `Sintaksis xatosi: ${err.message}`, timeout: false });
  }
  return new Promise((resolve) => {
    const w = new Worker(WORKER, { eval: true });
    const finish = (timeout) => {
      clearTimeout(timer);
      w.terminate();
      resolve({ out: out.join("\n"), results, error: errs.length ? errs.join("\n") : undefined, timeout });
    };
    const timer = setTimeout(() => {
      errs.push(`${LIMIT_MS / 1000} soniyadan ko'p ishladi`);
      finish(true);
    }, LIMIT_MS);
    w.on("message", (m) => {
      if (m.kind === "out") out.push(m.text);
      else if (m.kind === "err") errs.push(m.text);
      else if (m.kind === "test") results.push(m);
      else if (m.kind === "done") finish(false);
    });
    w.on("error", (err) => {
      errs.push(String(err?.stack ?? err).split("\n")[0]);
      finish(false);
    });
    w.postMessage(src);
  });
}

// Fence'lar satr boshidan (scripts/run-blocks.py kabi).
function blocks(body) {
  const re = /^```([^\n]*)\n([\s\S]*?)^```/gm;
  const list = [];
  for (const m of body.matchAll(re)) list.push({ info: m[1].trim(), code: m[2] });
  return list;
}

let failed = 0;
const fail = (file, msg) => {
  failed++;
  console.log(`XATO ${file}: ${msg}`);
};

for (const file of process.argv.slice(2).filter((a) => a !== "--print")) {
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  const bs = blocks(content);
  let runs = 0, exercises = 0, lastTests, lastStarter, lastLab;
  for (let i = 0; i < bs.length; i++) {
    const b = bs[i];
    const lab = b.info.match(/^(net|os|ops|pt|soc) run$/)?.[1];
    if (!lab) continue;
    const next = bs[i + 1];
    if (next && next.info === `${lab} test`) {
      lastLab = lab;
      exercises++;
      lastTests = next.code;
      lastStarter = b.code;
      const r = await run(lab, b.code, next.code);
      if (PRINT) console.log(`--- ${file} mashq ${exercises} starter testlari\n${r.results.map((t) => (t.ok ? "ok   " : "FAIL ") + t.name).join("\n")}`);
      if (r.timeout) console.log(`  eslatma ${file}: mashq ${exercises} starteri vaqt chegarasidan oshdi (yiqilgan hisoblanadi)`);
      else if (r.results.length === 0) fail(file, `mashq ${exercises}: testlar ishlamadi ${r.error ?? ""}`);
      else if (r.results.every((t) => t.ok) && !r.error) fail(file, `mashq ${exercises}: starter hamma testdan o'tdi`);
      continue;
    }
    runs++;
    const r = await run(lab, b.code);
    if (PRINT) console.log(`--- ${file} run ${runs}\n${r.out}${r.error ? "\n[xato] " + r.error : ""}`);
    if (r.error) fail(file, `run ${runs}: ${r.error}`);
    if (next && next.info === "text") {
      const want = next.code.trimEnd();
      if (r.out.trimEnd() !== want) fail(file, `run ${runs}: chiqish mos emas\n--- kutilgan\n${want}\n--- haqiqiy\n${r.out}`);
    }
  }
  if (data.task?.lang === "ts") {
    if (!lastTests) fail(file, "task (lang: ts) bor, lekin ```<lab> run + ```<lab> test mashqi topilmadi");
    else {
      if (String(data.task.starter ?? "").trim() !== lastStarter.trim()) fail(file, "task.starter oxirgi mashq starteri bilan bir xil emas");
      const r = await run(lastLab, data.task.solution, lastTests);
      const bad = r.results.filter((t) => !t.ok);
      if (r.error || r.results.length === 0 || bad.length) fail(file, `task.solution testdan o'tmadi: ${r.error ?? ""} ${bad.map((t) => t.name + (t.error ? ` (${t.error})` : "")).join("; ")}`);
    }
  }
  console.log(`${file}: ${runs} run, ${exercises} mashq`);
}
process.exit(failed ? 1 : 0);
