import type postgres from "postgres";
import { getCourse, getLesson } from "./content";
import { db } from "./db";
import { normalize } from "./feedback";
import { markdownToText } from "./markdown";
import { RENUMBER, type RenumberStep } from "./renumber";

const LESSON_TABLES = ["lesson_rating", "lesson_feedback"] as const;

/**
 * Dars raqamlari o'zgargan kurslarda (src/lib/renumber.ts) baho va izohlarni yangi raqamlarga ko'chiradi.
 * Build'da emas, production'dagi yangi kodning birinchi so'rovida: build va promote orasida eski deploy
 * yozgan qatorlar ham ko'chadi, build yiqilsa baza eski kodga mosligicha qoladi. Har qadam bir marta
 * (lesson_renumber jadvali), parallel instance'lar advisory lock bilan navbatda turadi.
 * Preview'lar production bazasidagi raqamlarni merge'dan oldin o'zgartirmasin, shuning uchun faqat production.
 */
async function lessonText(course: string, n: number): Promise<string> {
  const c = getCourse(course);
  const lesson = c && getLesson(c, n);
  return lesson ? normalize(await markdownToText(lesson.body)) : "";
}

/**
 * Bo'lingan darsdagi izohlar avval birinchi qismga tushadi; belgilangan matn faqat ikkinchi qismda
 * bo'lsa, izoh o'sha darsga o'tadi.
 */
async function moveSplitFeedback(tx: postgres.TransactionSql, course: string, step: RenumberStep) {
  for (const [old, second] of Object.entries(step.split)) {
    const first = step.map[old];
    const rows = await tx<{ id: number; quote: string }[]>`
      select id, quote from lesson_feedback where course = ${course} and lesson = ${first}`;
    if (!rows.length) continue;
    const [a, b] = await Promise.all([lessonText(course, first), lessonText(course, second)]);
    const ids = rows.filter((r) => !a.includes(normalize(r.quote)) && b.includes(normalize(r.quote))).map((r) => r.id);
    if (ids.length) await tx`update lesson_feedback set lesson = ${second} where id in ${tx(ids)}`;
  }
}

async function renumber(sql: postgres.Sql) {
  for (const [course, steps] of Object.entries(RENUMBER)) {
    for (const step of steps) {
      await sql.begin(async (tx) => {
        await tx`select pg_advisory_xact_lock(hashtext(${`lesson_renumber:${course}:${step.id}`}))`;
        const marked = await tx`
          insert into lesson_renumber (course, step) values (${course}, ${step.id})
          on conflict do nothing returning step`;
        if (!marked.length) return;
        const pairs = Object.entries(step.map).filter(([o, n]) => Number(o) !== n);
        for (const table of LESSON_TABLES) {
          // Ikki bosqich: (course, lesson, ...) kaliti oraliq holatda to'qnashmasligi uchun avval manfiy raqam.
          for (const [o, n] of pairs)
            await tx`update ${tx(table)} set lesson = ${-n} where course = ${course} and lesson = ${Number(o)}`;
          await tx`update ${tx(table)} set lesson = -lesson where course = ${course} and lesson < 0`;
        }
        await moveSplitFeedback(tx, course, step);
        console.log(`renumber: ${course} ${step.id} - baho va izohlar yangi dars raqamlariga ko'chirildi`);
      });
    }
  }
}

let done: Promise<void> | null = null;

/** db() bilan bir xil, lekin dars raqamli jadvallarni o'qish/yozishdan oldin qayta raqamlash tugaganini kutadi. */
export async function lessonDb(): Promise<postgres.Sql | null> {
  const sql = db();
  if (!sql || process.env.VERCEL_ENV !== "production") return sql;
  done ??= renumber(sql).catch((e) => {
    done = null; // keyingi so'rov qayta urinadi
    throw e;
  });
  await done;
  return sql;
}
