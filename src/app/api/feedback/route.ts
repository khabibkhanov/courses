import { after } from "next/server";
import { z } from "zod";
import { currentLesson, lessonDb } from "@/lib/renumber-db";
import { currentNumbering } from "@/lib/renumber";
import { getCourse, publishedNumbers } from "@/lib/content";
import { CONTEXT_LEN, FEEDBACK_COMMENT_MAX, FEEDBACK_KIND_KEYS, FEEDBACK_PER_HOUR, QUOTE_MAX } from "@/lib/feedback";
import { fail, ipHash, overHourlyLimit } from "@/lib/request";
import { syncFeedback } from "@/lib/feedback-issues";

const body = z.object({
  course: z.string(),
  lesson: z.number().int().positive(),
  /** Mijoz ko'rgan dars raqamlashi (src/lib/renumber.ts); deploy'dan oldin ochilgan sahifa yubormaydi. */
  numbering: z.string().max(100).nullish(),
  deviceId: z.uuid(),
  kind: z.enum(FEEDBACK_KIND_KEYS),
  quote: z.string().trim().min(1).max(QUOTE_MAX),
  prefix: z.string().max(CONTEXT_LEN * 2),
  suffix: z.string().max(CONTEXT_LEN * 2),
  section: z.string().trim().max(200).optional(),
  comment: z.string().trim().max(FEEDBACK_COMMENT_MAX).optional(),
  lessonHash: z.string().regex(/^[0-9a-f]{16}$/),
});

export async function POST(request: Request) {
  const sql = await lessonDb();
  if (!sql) return fail(503, "Izoh qabul qilish hali yoqilmagan.");

  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(400, "Ma'lumot noto'g'ri.");
  const f = { ...parsed.data, lesson: await currentLesson(parsed.data.course, parsed.data.lesson, parsed.data.numbering, parsed.data.quote) };

  const c = getCourse(f.course);
  if (!c || !publishedNumbers(c).includes(f.lesson)) return fail(404, "Bunday dars yo'q.");

  const hash = ipHash(request.headers);
  if (await overHourlyLimit(sql, "lesson_feedback", hash, FEEDBACK_PER_HOUR))
    return fail(429, "Juda ko'p izoh. Birozdan keyin urinib ko'ring.");

  const [{ id }] = await sql<{ id: number }[]>`
    insert into lesson_feedback
      (course, lesson, kind, quote, prefix, suffix, section, comment, lesson_hash, device_id, ip_hash, numbering)
    values
      (${f.course}, ${f.lesson}, ${f.kind}, ${f.quote}, ${f.prefix}, ${f.suffix}, ${f.section || null},
       ${f.comment || null}, ${f.lessonHash}, ${f.deviceId}, ${hash}, ${currentNumbering(f.course)})
    returning id`;

  after(() => syncFeedback(sql, id));

  return Response.json({ ok: true });
}
