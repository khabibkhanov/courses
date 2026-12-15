import { createHash } from "node:crypto";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCourse, getLesson, lessonDescription, listCourses, publishedNumbers, syllabus } from "@/lib/content";
import { codeToMarkdown, extractToc, markdownToHtml, renderLesson } from "@/lib/markdown";
import { LessonBody } from "@/components/lesson-body";
import { Quiz } from "@/components/quiz";
import { AnswerBox } from "@/components/answer-box";
import { TaskBlock } from "@/components/task-block";
import { ReadingProgress } from "@/components/reading-progress";
import { LessonRating } from "@/components/lesson-rating";
import { TextFeedback } from "@/components/text-feedback";
import { LessonToc } from "@/components/lesson-toc";
import { LessonDock } from "@/components/lesson-dock";
import { READER_PREFS_SCRIPT } from "@/lib/reader-prefs";

export const dynamicParams = false;

export function generateStaticParams() {
  return listCourses().flatMap((c) => publishedNumbers(c).map((n) => ({ course: c.slug, n: String(n) })));
}

async function load(params: PageProps<"/[course]/dars/[n]">["params"]) {
  const { course: slug, n } = await params;
  const course = getCourse(slug);
  const lesson = course ? getLesson(course, Number(n)) : null;
  return course && lesson ? { course, lesson } : null;
}

export async function generateMetadata({ params }: PageProps<"/[course]/dars/[n]">): Promise<Metadata> {
  const data = await load(params);
  if (!data) return {};
  const title = `${data.lesson.n}. ${data.lesson.title} - ${data.course.title}`;
  const description = lessonDescription(data.lesson);
  return { title, description, openGraph: { title, description, type: "article" } };
}

export default async function LessonPage({ params }: PageProps<"/[course]/dars/[n]">) {
  const data = await load(params);
  if (!data) notFound();
  const { course, lesson } = data;
  const n = lesson.n;

  const all = syllabus(course);
  const mod = all.find((l) => l.n === n)!.module;
  const published = publishedNumbers(course);
  const prev = published.filter((x) => x < n).at(-1);
  const next = published.find((x) => x > n);

  const { html, segments, playgrounds } = await renderLesson(lesson.body, { course: course.slug, n });
  const toc = extractToc(html);
  const task = lesson.task && {
    title: lesson.task.title,
    checklist: lesson.task.checklist,
    promptHtml: await markdownToHtml(lesson.task.prompt),
    starterHtml: await markdownToHtml(codeToMarkdown(lesson.task.starter, lesson.task.lang)),
    solutionHtml: await markdownToHtml(codeToMarkdown(lesson.task.solution, lesson.task.lang)),
    solutionNotesHtml: await markdownToHtml(lesson.task.solutionNotes),
  };

  // Baza ulanmagan bo'lsa baho va izoh bloklari ko'rsatilmaydi (env build vaqtida o'qiladi, sahifa statik).
  const dbEnabled = Boolean(process.env.DATABASE_URL);
  // Izoh qaysi dars versiyasiga qoldirilganini bilish uchun.
  const lessonHash = createHash("sha256").update(lesson.body).digest("hex").slice(0, 16);
  const extraToc = [
    ...(lesson.sources.length ? [{ id: "manbalar", text: "Manbalar" }] : []),
    ...(lesson.quiz ? [{ id: "test", text: "Test" }] : []),
    task ? { id: "topshiriq", text: "Amaliy topshiriq" } : { id: "javob", text: "Topshiriq javobi" },
    ...(dbEnabled ? [{ id: "baho", text: "Darsga baho" }] : []),
  ];

  const tocItems = [...toc, ...extraToc];
  const href = (x: number) => `/${course.slug}/dars/${x}`;
  const neighbour = (x: number | undefined, label: string) => {
    if (x === undefined) return null;
    const l = getLesson(course, x);
    return l && { n: x, label, title: l.title, minutes: l.minutes, module: all.find((t) => t.n === x)!.module.title };
  };
  const neighbours = [neighbour(prev, "Oldingi"), neighbour(next, "Keyingi")];

  return (
    <div style={{ "--line": course.color } as React.CSSProperties}>
      {/* O'qish sozlamalari matn chizilishidan oldin qo'yiladi (src/lib/reader-prefs.ts). */}
      <script dangerouslySetInnerHTML={{ __html: READER_PREFS_SCRIPT }} />
      <ReadingProgress />
      <div className="lesson-grid mx-auto max-w-7xl px-4 pt-10 pb-32">
        <aside className="lesson-aside lesson-aside-left">
          <div className="sticky top-20 max-h-[calc(100dvh-6rem)] space-y-8 overflow-y-auto pr-2 pb-6 text-sm">
            <div>
              <p className="mb-1 font-mono text-xs uppercase tracking-wider text-muted">{mod.n}-modul</p>
              <p className="mb-3 font-semibold leading-snug">{mod.title}</p>
              <ol className="space-y-0.5 border-l border-rule">
                {mod.lessons.map((t) => {
                  const open = published.includes(t.n);
                  const active = t.n === n;
                  const cls = `-ml-px block border-l-2 py-1 pl-3 leading-snug ${
                    active ? "border-line font-medium text-ink" : "border-transparent"
                  }`;
                  return (
                    <li key={t.n} className={active || open ? "" : "text-muted"}>
                      {open && !active ? (
                        <Link href={href(t.n)} className={`${cls} text-muted hover:text-ink`}>
                          <span className="font-mono text-xs">{t.n}.</span> {t.title}
                        </Link>
                      ) : (
                        <span aria-current={active ? "page" : undefined} className={cls}>
                          <span className="font-mono text-xs">{t.n}.</span> {t.title}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
              <Link href={`/${course.slug}`} className="mt-4 inline-block text-xs text-muted hover:text-ink">
                Barcha modullar &rarr;
              </Link>
            </div>
            <div className="xl:hidden">
              <LessonToc items={tocItems} />
            </div>
          </div>
        </aside>

        <article className="min-w-0">
          <header className="lesson-head mb-12">
            <nav aria-label="Yo'l" className="mb-5 flex flex-wrap gap-x-2 font-mono text-xs uppercase tracking-wider text-muted">
              <Link href={`/${course.slug}`} className="font-semibold text-line hover:underline underline-offset-2">
                {course.title}
              </Link>
              <span aria-hidden>/</span>
              <span>{mod.title}</span>
            </nav>
            <h1 className="text-3xl font-semibold leading-[1.15] tracking-tight text-balance sm:text-[2.6rem]">
              {lesson.title}
            </h1>
            {lesson.summary && <p className="mt-5 text-lg leading-relaxed text-muted sm:text-xl">{lesson.summary}</p>}
            <dl className="mt-8 grid grid-cols-2 overflow-hidden rounded-xl border border-rule bg-sheet sm:grid-cols-4">
              {[
                ["Kurs", course.title],
                ["Modul", `${mod.n}. ${mod.title}`],
                ["Dars", `${n} / ${all.length}`],
                ["Vaqt", `~${lesson.minutes} daqiqa`],
              ].map(([k, v], i) => (
                <div
                  key={k}
                  className={`min-w-0 border-rule px-4 py-3 ${i % 2 ? "border-l" : ""} ${i > 1 ? "border-t sm:border-t-0" : ""} ${
                    i === 2 ? "sm:border-l" : ""
                  }`}
                >
                  <dt className="font-mono text-[0.7rem] uppercase tracking-wider text-muted">
                    0{i + 1} {k}
                  </dt>
                  <dd className="mt-1 truncate text-sm font-medium" title={v}>
                    {v}
                  </dd>
                </div>
              ))}
            </dl>
            {dbEnabled && (
              <p className="mt-4 text-sm text-muted">
                Matnda xato yoki tushunarsiz joy ko&apos;rsangiz, uni belgilang va izoh qoldiring.
              </p>
            )}
          </header>

          {dbEnabled ? (
            <TextFeedback course={course.slug} n={n} lessonHash={lessonHash}>
              <LessonBody course={course.slug} n={n} segments={segments} playgrounds={playgrounds} />
            </TextFeedback>
          ) : (
            <LessonBody course={course.slug} n={n} segments={segments} playgrounds={playgrounds} />
          )}

          {lesson.sources.length > 0 && (
            <section className="lesson mt-12">
              <h2 id="manbalar">Manbalar</h2>
              <ul>
                {lesson.sources.map((s) => (
                  <li key={s.url + s.note}>
                    <a href={s.url} target="_blank" rel="noreferrer">
                      {s.title}
                    </a>{" "}
                    ({s.author}, {s.year}). <span className="text-muted">{s.note}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {lesson.quiz && <Quiz course={course.slug} n={n} quiz={lesson.quiz} hasNext={next !== undefined} />}
          {task ? <TaskBlock course={course.slug} n={n} task={task} /> : <AnswerBox course={course.slug} n={n} title={lesson.title} />}
          {dbEnabled && <LessonRating course={course.slug} n={n} />}

          <nav aria-label="Darslar" className="lesson-next mt-16 border-t border-rule pt-8">
            <p className="mb-4 font-mono text-xs uppercase tracking-wider text-muted">Davom etish</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {neighbours.map((x, i) =>
                x ? (
                  <Link
                    key={x.label}
                    href={href(x.n)}
                    className={`group rounded-xl border bg-sheet p-4 transition-colors ${
                      i ? "border-line/60 hover:border-line sm:col-start-2" : "border-rule hover:border-muted"
                    }`}
                  >
                    <span className="flex justify-between font-mono text-xs uppercase tracking-wider text-muted">
                      <span>
                        {i ? "" : "\u2190 "}
                        {x.label}: {x.n}-dars{i ? " \u2192" : ""}
                      </span>
                      <span>~{x.minutes} daq</span>
                    </span>
                    <span className="mt-2 block font-semibold leading-snug group-hover:text-line">{x.title}</span>
                    <span className="mt-1 block text-xs text-muted">{x.module}</span>
                  </Link>
                ) : i ? (
                  <p key="end" className="self-center text-sm text-muted sm:text-right">
                    Keyingi dars hali yozilmagan.
                  </p>
                ) : (
                  <span key="start" />
                ),
              )}
            </div>
          </nav>
        </article>

        <aside className="lesson-aside lesson-aside-right">
          <div className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto pb-6 text-sm">
            <LessonToc items={tocItems} />
          </div>
        </aside>
      </div>

      <LessonDock
        prevHref={prev !== undefined ? href(prev) : undefined}
        nextHref={next !== undefined ? href(next) : undefined}
        toc={tocItems}
        quizId={lesson.quiz ? "test" : undefined}
        taskId={task ? "topshiriq" : "javob"}
      />
    </div>
  );
}
