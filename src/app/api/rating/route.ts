import { after } from "next/server";
import { z } from "zod";
import { currentLesson, lessonDb } from "@/lib/renumber-db";
import { currentNumbering } from "@/lib/renumber";
import { getCourse, publishedNumbers } from "@/lib/content";
import { COMMENT_MAX, RATE_LIMIT_PER_HOUR, RATING_TAGS } from "@/lib/rating";
import { fail, ipHash, overHourlyLimit } from "@/lib/request";
import { syncRating } from "@/lib/feedback-issues";

const body = z.object({
  course: z.string(),
  lesson: z.number().int().positive(),
  /** Mijoz ko'rgan dars raqamlashi (src/lib/renumber.ts); deploy'dan oldin ochilgan sahifa yubormaydi. */
  numbering: z.string().max(100).nullish(),
  deviceId: z.uuid(),
  stars: z.number().int().min(1).max(5),
  tags: z.array(z.enum(RATING_TAGS)).max(RATING_TAGS.length),
  comment: z.string().trim().max(COMMENT_MAX).optional(),
});

export async function POST(request: Request) {
  const sql = await lessonDb();
  if (!sql) return fail(503, "Baho qabul qilish hali yoqilmagan.");

  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(400, "Ma'lumot noto'g'ri.");
  const { course, deviceId, stars, comment } = parsed.data;
  const lesson = await currentLesson(course, parsed.data.lesson, parsed.data.numbering);
  const tags = [...new Set(parsed.data.tags)];

  const c = getCourse(course);
  if (!c || !publishedNumbers(c).includes(lesson)) return fail(404, "Bunday dars yo'q.");

  const hash = ipHash(request.headers);
  if (await overHourlyLimit(sql, "lesson_rating", hash, RATE_LIMIT_PER_HOUR))
    return fail(429, "Juda ko'p so'rov. Birozdan keyin urinib ko'ring.");

  await sql`
    insert into lesson_rating (course, lesson, device_id, stars, tags, comment, ip_hash, numbering)
    values (${course}, ${lesson}, ${deviceId}, ${stars}, ${tags}, ${comment || null}, ${hash}, ${currentNumbering(course)})
    on conflict (course, lesson, device_id) do update
      set stars = excluded.stars, tags = excluded.tags, comment = excluded.comment,
          ip_hash = excluded.ip_hash, numbering = excluded.numbering, updated_at = now()
      -- Shu raqamdagi qator boshqa raqamlashda yozilgan bo'lsa (boshqa dars), ustidan yozilmaydi.
      where lesson_rating.numbering is not distinct from excluded.numbering`;

  after(() => syncRating(sql, course, lesson, deviceId));

  return Response.json({ ok: true });
}
