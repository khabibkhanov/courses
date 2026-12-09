import type postgres from "postgres";
import { getCourse, getLesson } from "./content";
import { db } from "./db";
import { normalize } from "./feedback";
import { markdownToText } from "./markdown";
import { RENUMBER, pendingSteps, type RenumberStep } from "./renumber";

/**
 * Dars raqamlari o'zgargan kurslarda (src/lib/renumber.ts) baho va izohlarni yangi raqamlarga ko'chiradi.
 * Build'da emas, production'dagi yangi kodning birinchi so'rovida: build va promote orasida eski deploy
 * yozgan qatorlar ham ko'chadi, build yiqilsa baza eski kodga mosligicha qoladi.
 * Har qator `numbering` ustunida qaysi qadamda yozilganini saqlaydi va faqat oldingi qadamdagilar ko'chadi:
 * preview (umumiy baza) yoki yangi kod yangi raqam bilan yozgan qator ikkinchi marta siljimaydi.
 * Har qadam bir marta (lesson_renumber), parallel instance'lar advisory lock bilan navbatda turadi.
 * Faqat production'da: preview production bazasidagi eski qatorlarni eski kod ishlab turganda ko'chirmasin.
 */

async function lessonText(course: string, n: number): Promise<string> {
  const c = getCourse(course);
  const lesson = c && getLesson(c, n);
  return lesson ? normalize(await markdownToText(lesson.body)) : "";
}

/** Bo'lingan dars: belgilangan matn faqat ikkinchi qismda bo'lsa, ikkinchi qism raqami. */
async function splitPart(course: string, first: number, second: number, quote: string): Promise<number> {
  const q = normalize(quote);
  const [a, b] = await Promise.all([lessonText(course, first), lessonText(course, second)]);
  return !a.includes(q) && b.includes(q) ? second : first;
}

/** Eski raqamlashdagi dars raqamini joriysiga o'tkazadi (eski sahifadan kelgan baho va izohlar uchun). */
export async function currentLesson(course: string, lesson: number, numbering?: string | null, quote?: string) {
  let n = lesson;
  for (const step of pendingSteps(course, numbering)) {
    const next = step.map[String(n)];
    if (next === undefined) continue;
    const second = step.split[String(n)];
    n = quote && second !== undefined ? await splitPart(course, next, second, quote) : next;
  }
  return n;
}

async function apply(tx: postgres.TransactionSql, course: string, step: RenumberStep, prev: string | null) {
  const pairs = Object.entries(step.map).filter(([o, n]) => Number(o) !== n);
  for (const table of ["lesson_rating", "lesson_feedback"] as const) {
    // Ikki bosqich: (course, lesson, device_id) kaliti oraliq holatda to'qnashmasligi uchun avval manfiy raqam.
    // GitHub issue eski dars raqami bilan ochilgan: ko'chgan qator keyingi sinxronda yangi issue oladi.
    for (const [o, n] of pairs)
      await tx`update ${tx(table)} set lesson = ${-n}, github_issue = null
        where course = ${course} and lesson = ${Number(o)} and numbering is not distinct from ${prev}`;
    if (table === "lesson_rating") {
      // Shu qurilma yangi raqam bilan ham baho bergan bo'lsa (preview), yangirog'i qoladi.
      await tx`delete from lesson_rating x using lesson_rating r
        where x.course = ${course} and r.course = ${course} and r.lesson < 0 and x.lesson = -r.lesson
          and x.device_id = r.device_id and x.updated_at < r.updated_at`;
      await tx`delete from lesson_rating r using lesson_rating x
        where r.course = ${course} and x.course = ${course} and r.lesson < 0 and x.lesson = -r.lesson
          and x.device_id = r.device_id`;
    }
    await tx`update ${tx(table)} set lesson = -lesson where course = ${course} and lesson < 0`;
    await tx`update ${tx(table)} set numbering = ${step.id} where course = ${course} and numbering is not distinct from ${prev}`;
  }
  // Bo'lingan darsdagi izohlar birinchi qismga tushdi; belgilangan matn faqat ikkinchisida bo'lsa, o'sha yerga.
  for (const [old, second] of Object.entries(step.split)) {
    const first = step.map[old];
    const rows = await tx<{ id: number; quote: string }[]>`
      select id, quote from lesson_feedback where course = ${course} and lesson = ${first}`;
    const ids: number[] = [];
    for (const r of rows) if ((await splitPart(course, first, second, r.quote)) === second) ids.push(r.id);
    if (ids.length) await tx`update lesson_feedback set lesson = ${second}, github_issue = null where id in ${tx(ids)}`;
  }
}

async function renumber(sql: postgres.Sql) {
  for (const [course, steps] of Object.entries(RENUMBER)) {
    for (const [i, step] of steps.entries()) {
      await sql.begin(async (tx) => {
        await tx`select pg_advisory_xact_lock(hashtext(${`lesson_renumber:${course}:${step.id}`}))`;
        const marked = await tx`
          insert into lesson_renumber (course, step) values (${course}, ${step.id})
          on conflict do nothing returning step`;
        if (!marked.length) return;
        await apply(tx, course, step, i ? steps[i - 1].id : null);
        console.log(`renumber: ${course} ${step.id} - baho va izohlar yangi dars raqamlariga ko'chirildi`);
      });
    }
  }
}

const RETRY_MS = 60_000;
let done: Promise<void> | null = null;
let failedAt = 0;

const isProduction = () =>
  process.env.VERCEL_ENV === "production" || (!process.env.VERCEL && process.env.NODE_ENV === "production");

/**
 * db() bilan bir xil, lekin dars raqamli jadvallarga murojaatdan oldin qayta raqamlashni kutadi.
 * Ko'chirish yiqilsa ham so'rov xizmat qiladi (yangi qatorlar `numbering` bilan yoziladi va keyingi
 * urinishda buzilmaydi); xato log'ga yoziladi, qayta urinish daqiqada bir marta.
 */
export async function lessonDb(): Promise<postgres.Sql | null> {
  const sql = db();
  if (!sql || !isProduction()) return sql;
  if (!done && Date.now() - failedAt > RETRY_MS) {
    done = renumber(sql).catch((e) => {
      console.error("renumber: baza ko'chirilmadi", e);
      failedAt = Date.now();
      done = null;
    });
  }
  await done;
  return sql;
}
