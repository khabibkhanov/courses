// DSA kursi darslaridagi TypeScript kodini Node'da tekshiradi (brauzer runner'i bilan bir xil: sucrase + check()).
//
//   node scripts/dsa-check.mjs content/dsa/lessons/010-two-pointers.md [...]
//
// Har bir ```ts run bloki alohida ishga tushadi; undan keyin ```text bloki bo'lsa, chiqish u bilan solishtiriladi.
// ```ts run + ```ts test juftligi (mashq): starter kamida bitta testdan yiqilishi shart.
// Frontmatter task (lang: ts) bo'lsa: task.solution oxirgi mashq testlaridan to'liq o'tishi shart.
import fs from "node:fs";
import { transform } from "sucrase";
import matter from "gray-matter";

const strip = (code) => transform(code, { transforms: ["typescript", "imports"], disableESTransforms: true }).code;

async function run(code, tests) {
  const out = [];
  const results = [];
  const pending = [];
  const fmt = (v) => (typeof v === "string" ? v : JSON.stringify(v));
  const console = { log: (...a) => out.push(a.map(fmt).join(" ")), info: () => {}, warn: () => {}, error: (...a) => out.push(a.map(fmt).join(" ")), table: () => {} };
  const check = (name, fn) =>
    pending.push(
      (async () => {
        try {
          results.push({ name, ok: Boolean(await fn()) });
        } catch (err) {
          results.push({ name, ok: false, error: String(err?.message ?? err) });
        }
      })(),
    );
  let error;
  try {
    const src = strip(tests ? `${code}\n;\n${tests}` : code);
    await new Function("console", "exports", "require", "check", `"use strict"; return (async () => {\n${src}\n})()`)(console, {}, () => { throw new Error("import yo'q"); }, check);
    await Promise.all(pending);
  } catch (err) {
    error = String(err?.stack ?? err).split("\n")[0];
  }
  return { out: out.join("\n"), results, error };
}

function blocks(body) {
  const re = /```([^\n]*)\n([\s\S]*?)```/g;
  const list = [];
  for (const m of body.matchAll(re)) list.push({ info: m[1].trim(), code: m[2] });
  return list;
}

let failed = 0;
const fail = (file, msg) => {
  failed++;
  console.log(`XATO ${file}: ${msg}`);
};

for (const file of process.argv.slice(2)) {
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  const bs = blocks(content);
  let runs = 0, exercises = 0, lastTests;
  for (let i = 0; i < bs.length; i++) {
    const b = bs[i];
    if (!/^(ts|typescript) run$/.test(b.info)) continue;
    const next = bs[i + 1];
    if (next && /^(ts|typescript) test$/.test(next.info)) {
      exercises++;
      lastTests = next.code;
      const r = await run(b.code, next.code);
      if (r.results.length === 0) fail(file, `mashq ${exercises}: testlar ishlamadi ${r.error ?? ""}`);
      else if (r.results.every((t) => t.ok) && !r.error) fail(file, `mashq ${exercises}: starter hamma testdan o'tdi`);
      continue;
    }
    runs++;
    const r = await run(b.code);
    if (r.error) fail(file, `run ${runs}: ${r.error}`);
    if (next && next.info === "text") {
      const want = next.code.trimEnd();
      if (r.out.trimEnd() !== want) fail(file, `run ${runs}: chiqish mos emas\n--- kutilgan\n${want}\n--- haqiqiy\n${r.out}`);
    }
  }
  if (data.task?.lang === "ts" && lastTests) {
    const r = await run(data.task.solution, lastTests);
    const bad = r.results.filter((t) => !t.ok);
    if (r.error || r.results.length === 0 || bad.length) fail(file, `task.solution testdan o'tmadi: ${r.error ?? ""} ${bad.map((t) => t.name + (t.error ? ` (${t.error})` : "")).join("; ")}`);
  }
  if (data.task?.lang === "ts") {
    const r = await run(data.task.solution);
    if (r.error) fail(file, `task.solution ishlamadi: ${r.error}`);
  }
  console.log(`${file}: ${runs} run, ${exercises} mashq`);
}
process.exit(failed ? 1 : 0);
