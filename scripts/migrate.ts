/** db/schema.sql ni bazaga qo'llaydi. DATABASE_URL bo'lmasa (lokal build) o'tkazib yuboradi. */
import fs from "node:fs";
import path from "node:path";
import postgres from "postgres";
import { RENUMBER } from "../src/lib/renumber";

const LESSON_TABLES = ["lesson_rating", "lesson_feedback"] as const;

/**
 * Dars raqamlari o'zgargan kurslar (src/lib/renumber.ts): baho va izohlar yangi raqamga ko'chiriladi.
 * Har qadam bir marta (lesson_renumber jadvali), faqat production build'da: preview build'lar
 * production bazasidagi raqamlarni merge'dan oldin o'zgartirmasin.
 */
async function renumber(sql: postgres.Sql) {
  for (const [course, steps] of Object.entries(RENUMBER)) {
    for (const step of steps) {
      await sql.begin(async (tx) => {
        const done = await tx`select 1 from lesson_renumber where course = ${course} and step = ${step.id} for update`;
        if (done.length) return;
        const pairs = Object.entries(step.map).filter(([o, n]) => Number(o) !== n);
        for (const table of LESSON_TABLES) {
          // Ikki bosqich: (course, lesson, device_id) kaliti oraliq holatda to'qnashmasligi uchun avval manfiy raqam.
          for (const [o, n] of pairs)
            await tx`update ${tx(table)} set lesson = ${-n} where course = ${course} and lesson = ${Number(o)}`;
          await tx`update ${tx(table)} set lesson = -lesson where course = ${course} and lesson < 0`;
        }
        await tx`insert into lesson_renumber (course, step) values (${course}, ${step.id})`;
        console.log(`migrate: ${course} ${step.id} - baho va izohlar yangi dars raqamlariga ko'chirildi`);
      });
    }
  }
}

async function main(url: string) {
  const sql = postgres(url, { max: 1, prepare: false });
  await sql.unsafe(fs.readFileSync(path.join(process.cwd(), "db", "schema.sql"), "utf8"));
  console.log("migrate: sxema qo'llandi");
  if (process.env.VERCEL_ENV === "production") await renumber(sql);
  else console.log("migrate: dars raqamlari faqat production build'da ko'chiriladi");
  await sql.end();
}

// DDL to'g'ridan-to'g'ri ulanish orqali (pooler emas), bo'lmasa oddiy URL.
const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) {
  console.log("migrate: DATABASE_URL yo'q, o'tkazib yuborildi");
} else {
  main(url).catch((err) => {
    console.error("migrate:", err);
    process.exit(1);
  });
}
