// PostgreSQL kursi darslaridagi SQL'ni Node'da PGlite (brauzer runner'i bilan bir xil PostgreSQL 19) bilan tekshiradi.
// Brauzer runner'iga (src/components/playground/runners.ts, PG_WORKER) mos: har blok yangi, bo'sh bazada,
// kodda nomi uchragan extension'lar yuklanadi, natija matn ko'rinishida (t/f, NULL), testlar - `test` va `ok` ustunli qatorlar.
//
//   npx tsx scripts/pg-check.mjs content/postgres/lessons/008-sahifa.md [...]
//   npx tsx scripts/pg-check.mjs --print content/postgres/lessons/008-sahifa.md   (har blok chiqishini ko'rsatadi)
//
// Har bir ```pg run bloki xatosiz ishlashi shart; undan keyin ```text bloki bo'lsa, chiqish u bilan solishtiriladi
// (vaqt o'lchovlari: "actual time=", "Planning Time", "Execution Time" solishtirishdan oldin niqoblanadi).
// Kutilgan chiqishda "ERROR:" bo'lsa, xato kutilgan hisoblanadi (psql kabi, xatodan keyingi buyruqlar ham bajariladi).
// ```pg run + ```pg test (mashq): starter kamida bitta testdan yiqilishi shart.
// Frontmatter task (lang: sql) bo'lsa: task.starter oxirgi mashq starteri bilan bir xil, task.solution testlardan o'tishi shart.
import fs from "node:fs";
import matter from "gray-matter";
import { PGlite } from "@electric-sql/pglite";
import { splitSql } from "../src/lib/sql-split.ts";

const LIMIT_MS = 20000; // runners.ts: LIMIT_MS.pg
// runners.ts dagi PG_EXTENSIONS bilan bir xil.
const NAMES = ["pageinspect", "pg_walinspect", "pg_visibility", "pg_buffercache", "pg_freespacemap", "amcheck", "pg_trgm", "btree_gin", "btree_gist", "bloom", "hstore", "citext", "pgcrypto", "uuid_ossp", "tablefunc", "ltree", "cube", "earthdistance", "pg_surgery", "tsm_system_rows"];
const raw = new Proxy({}, { get: () => (v) => v });
const cell = (v) => (v === null ? "NULL" : typeof v === "object" ? JSON.stringify(v) : String(v));

/** psql'ga o'xshash matn: ustunlar, ajratuvchi, qatorlar va "(N rows)". */
function table(cols, rows) {
  const w = cols.map((c, i) => Math.max(c.length, ...rows.map((r) => r[i].length)));
  const line = (cells) => cells.map((c, i) => " " + c.padEnd(w[i]) + " ").join("|").trimEnd();
  const out = [line(cols), w.map((n) => "-".repeat(n + 2)).join("+")];
  for (const r of rows) out.push(line(r));
  out.push(`(${rows.length} ${rows.length === 1 ? "row" : "rows"})`);
  return out.join("\n");
}

async function extensions(text) {
  const ext = {};
  for (const n of NAMES) if (new RegExp(`\\b${n}\\b`, "i").test(text)) ext[n] = (await import(`@electric-sql/pglite/contrib/${n}`))[n];
  return ext;
}

/** Bitta ishga tushirish: brauzerdagi kabi yangi baza, kod, keyin (bo'lsa) testlar. */
async function run(code, tests) {
  const db = await PGlite.create({ extensions: await extensions(code + "\n" + (tests ?? "")) });
  const parts = [];
  const results = [];
  let error;
  const timer = new Promise((resolve) => setTimeout(() => resolve("timeout"), LIMIT_MS));
  const work = (async () => {
    for (const stmt of splitSql(code)) {
      try {
        const res = await db.exec(stmt, { parsers: raw, rowMode: "array", onNotice: (m) => parts.push(`${m.severity || "NOTICE"}: ${m.message}`) });
        for (const r of res) {
          if (!r.fields.length) continue;
          const cols = r.fields.map((f) => f.name);
          if (cols.length === 1 && cols[0] === "QUERY PLAN") parts.push(r.rows.map((row) => cell(row[0])).join("\n"));
          else parts.push(table(cols, r.rows.map((row) => row.map(cell))));
        }
      } catch (err) {
        const text = "ERROR: " + err.message + (err.detail ? "\nDETAIL: " + err.detail : "") + (err.hint ? "\nHINT: " + err.hint : "");
        error ??= text;
        parts.push(text);
      }
    }
    if (tests) {
      if (db.isInTransaction()) await db.exec("ROLLBACK").catch(() => {});
      for (const stmt of splitSql(tests)) {
        try {
          for (const r of await db.exec(stmt, { parsers: raw, rowMode: "array" })) {
            const cols = r.fields.map((f) => f.name);
            const [t, ok] = [cols.indexOf("test"), cols.indexOf("ok")];
            if (t >= 0 && ok >= 0) for (const row of r.rows) results.push({ name: cell(row[t]), ok: row[ok] === "t" });
          }
        } catch (err) {
          results.push({ name: "Test so'rovi", ok: false, error: err.message });
        }
      }
    }
  })();
  const timeout = (await Promise.race([work.then(() => "ok"), timer])) === "timeout";
  await db.close().catch(() => {});
  return { out: parts.join("\n\n"), error, results, timeout };
}

const mask = (s) =>
  s
    .trimEnd()
    .split("\n")
    .map((l) => l.trimEnd())
    .join("\n")
    .replace(/actual time=[\d.]+\.\.[\d.]+/g, "actual time=T")
    .replace(/(Planning|Execution) Time: [\d.]+ ms/g, "$1 Time: T ms")
    .replace(/(Planning|Execution) time: [\d.]+ ms/g, "$1 time: T ms");

function blocks(body) {
  const re = /^```([^\n]*)\n([\s\S]*?)^```/gm;
  return [...body.matchAll(re)].map((m) => ({ info: m[1].trim(), code: m[2] }));
}

const print = process.argv.includes("--print");
let failed = 0;
const fail = (file, msg) => {
  failed++;
  console.log(`XATO ${file}: ${msg}`);
};
const isRun = (info) => /^(pg|postgres) run$/.test(info);
const isTest = (info) => /^(pg|postgres) test$/.test(info);

for (const file of process.argv.slice(2).filter((a) => a !== "--print")) {
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  const bs = blocks(content);
  let runs = 0, exercises = 0, lastTests, lastStarter;
  for (let i = 0; i < bs.length; i++) {
    const b = bs[i];
    if (!isRun(b.info)) continue;
    const next = bs[i + 1];
    if (next && isTest(next.info)) {
      exercises++;
      lastTests = next.code;
      lastStarter = b.code;
      const r = await run(b.code, next.code);
      if (print) console.log(`--- ${file} mashq ${exercises}\n${r.results.map((t) => (t.ok ? "OK " : "YIQILDI ") + t.name).join("\n")}`);
      if (r.timeout) console.log(`  eslatma ${file}: mashq ${exercises} starteri vaqt chegarasidan oshdi`);
      else if (r.results.length === 0) fail(file, `mashq ${exercises}: testlar natija bermadi (test va ok ustunli SELECT kerak)`);
      else if (r.results.every((t) => t.ok)) fail(file, `mashq ${exercises}: starter hamma testdan o'tdi`);
      continue;
    }
    runs++;
    const r = await run(b.code);
    if (print) console.log(`--- ${file} run ${runs}\n${r.out}\n`);
    if (r.timeout) fail(file, `run ${runs}: ${LIMIT_MS / 1000} soniyadan ko'p ishladi`);
    const want = next && next.info === "text" ? next.code : null;
    if (r.error && !(want && want.includes("ERROR:"))) fail(file, `run ${runs}: ${r.error}`);
    if (want !== null && mask(r.out) !== mask(want)) fail(file, `run ${runs}: chiqish mos emas\n--- kutilgan\n${want.trimEnd()}\n--- haqiqiy\n${r.out}`);
  }
  if (data.task?.lang === "sql" && lastTests) {
    if (String(data.task.starter ?? "").trim() !== lastStarter.trim()) fail(file, "task.starter oxirgi mashq starteri bilan bir xil emas");
    const r = await run(data.task.solution, lastTests);
    const bad = r.results.filter((t) => !t.ok);
    if (r.error || r.results.length === 0 || bad.length)
      fail(file, `task.solution testdan o'tmadi: ${r.error ?? ""} ${bad.map((t) => t.name + (t.error ? ` (${t.error})` : "")).join("; ")}`);
  }
  console.log(`${file}: ${runs} run, ${exercises} mashq`);
}
process.exit(failed ? 1 : 0);
