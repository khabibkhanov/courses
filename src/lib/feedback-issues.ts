import "server-only";
import type postgres from "postgres";
import { getCourse, syllabus } from "@/lib/content";
import { FEEDBACK_KINDS, normalize, type FeedbackKind } from "@/lib/feedback";
import { SITE } from "@/lib/site";
import { commentIssue, createIssue, fence, githubEnabled, snippet } from "@/lib/github";

// Bazaga tushgan fikrni GitHub Issue'ga aylantiradi. Javobdan keyin (after) ishlaydi:
// GitHub xatosi o'quvchiga ta'sir qilmaydi, faqat logga yoziladi.

/** Past baho shu va undan pastda bo'lsa (izoh bilan) issue ochiladi. */
const LOW_STARS = 2;
const ERROR_TAG = "Xato bor";

function lessonInfo(course: string, lesson: number) {
  const c = getCourse(course);
  const title = c ? syllabus(c).find((l) => l.n === lesson)?.title : undefined;
  return {
    url: `${SITE.url}/${course}/dars/${lesson}`,
    heading: `${c?.title ?? course}, ${lesson}-dars${title ? `: ${title}` : ""}`,
    labels: [`kurs:${course}`, `dars:${course}-${lesson}`],
  };
}

type FeedbackRow = {
  id: number;
  course: string;
  lesson: number;
  kind: FeedbackKind;
  quote: string;
  prefix: string;
  suffix: string;
  section: string | null;
  comment: string | null;
  lesson_hash: string;
};

function feedbackEntry(r: FeedbackRow) {
  return [
    `**Tur:** ${FEEDBACK_KINDS[r.kind].label}${r.section ? ` · **Bo'lim:** ${r.section}` : ""}`,
    r.comment ? `**Izoh:**\n${fence(r.comment)}` : "_Izoh yozilmagan._",
    `<sub>feedback #${r.id} · lesson_hash ${r.lesson_hash}</sub>`,
  ].join("\n\n");
}

/**
 * Matnga izoh: shu darsda shu matnga ochiq issue bo'lsa unga komment qo'shiladi,
 * bo'lmasa yangi issue ochiladi. Issue raqami lesson_feedback.github_issue'da saqlanadi.
 */
export async function syncFeedback(sql: postgres.Sql, id: number) {
  if (!githubEnabled()) return;
  try {
    const [r] = await sql<FeedbackRow[]>`
      select id, course, lesson, kind, quote, prefix, suffix, section, comment, lesson_hash
      from lesson_feedback where id = ${id}`;
    if (!r) return;

    const [same] = await sql<{ github_issue: number }[]>`
      select github_issue from lesson_feedback
      where course = ${r.course} and lesson = ${r.lesson} and status = 'new' and id <> ${r.id}
        and github_issue is not null
        and regexp_replace(btrim(quote), '\\s+', ' ', 'g') = ${normalize(r.quote)}
      order by id limit 1`;

    let issue: number;
    if (same) {
      issue = same.github_issue;
      await commentIssue(issue, `Yana bir o'quvchi shu joyni belgiladi.\n\n${feedbackEntry(r)}`);
    } else {
      const info = lessonInfo(r.course, r.lesson);
      const body = [
        `**Dars:** [${info.heading}](${info.url})`,
        `**Belgilangan matn** (oldidan / o'zi / keyin):`,
        fence(`…${r.prefix}\n>>> ${r.quote}\n${r.suffix}…`),
        feedbackEntry(r),
      ].join("\n\n");
      issue = await createIssue(
        `[${r.course} ${r.lesson}] ${FEEDBACK_KINDS[r.kind].label}: ${snippet(r.quote)}`,
        body,
        [...info.labels, `tur:${r.kind}`],
      );
    }
    await sql`update lesson_feedback set github_issue = ${issue} where id = ${r.id}`;
  } catch (err) {
    console.error("syncFeedback:", err);
  }
}

/**
 * Baho: faqat izoh yozilgan va (past baho yoki "Xato bor") bo'lsa issue bo'ladi.
 * Bitta qurilmaning bitta darsga bahosi bitta issue: qayta yuborsa komment qo'shiladi.
 */
export async function syncRating(sql: postgres.Sql, course: string, lesson: number, deviceId: string) {
  if (!githubEnabled()) return;
  try {
    const [r] = await sql<{ stars: number; tags: string[]; comment: string | null; github_issue: number | null }[]>`
      select stars, tags, comment, github_issue from lesson_rating
      where course = ${course} and lesson = ${lesson} and device_id = ${deviceId}`;
    if (!r?.comment || !(r.stars <= LOW_STARS || r.tags.includes(ERROR_TAG))) return;

    const entry = [
      `**Baho:** ${r.stars}/5${r.tags.length ? ` · **Teglar:** ${r.tags.join(", ")}` : ""}`,
      `**Izoh:**\n${fence(r.comment)}`,
    ].join("\n\n");

    if (r.github_issue) {
      await commentIssue(r.github_issue, `O'quvchi bahosini yangiladi.\n\n${entry}`);
      return;
    }
    const info = lessonInfo(course, lesson);
    const issue = await createIssue(
      `[${course} ${lesson}] Baho ${r.stars}/5: ${snippet(r.comment)}`,
      `**Dars:** [${info.heading}](${info.url})\n\n${entry}`,
      [...info.labels, "tur:baho"],
    );
    await sql`
      update lesson_rating set github_issue = ${issue}
      where course = ${course} and lesson = ${lesson} and device_id = ${deviceId}`;
  } catch (err) {
    console.error("syncRating:", err);
  }
}
