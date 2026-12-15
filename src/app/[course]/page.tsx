import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCourse, listCourses, publishedNumbers, syllabus } from "@/lib/content";
import { CourseSyllabus } from "@/components/course-syllabus";
import { CourseCta } from "@/components/course-cta";
import { CATEGORY_LABELS, LEVEL_LABELS } from "@/lib/catalog";

export const dynamicParams = false;

export function generateStaticParams() {
  return listCourses().map((c) => ({ course: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[course]">): Promise<Metadata> {
  const course = getCourse((await params).course);
  return course
    ? { title: course.title, description: course.description, openGraph: { title: course.title, description: course.description } }
    : {};
}

export default async function CoursePage({ params }: PageProps<"/[course]">) {
  const course = getCourse((await params).course);
  if (!course) notFound();

  const all = syllabus(course);
  const published = publishedNumbers(course);
  const titles = Object.fromEntries(all.map((l) => [l.n, l.title]));
  const facts = [
    ["Modul", String(course.modules.length)],
    ["Dars", published.length === all.length ? String(all.length) : `${published.length} / ${all.length}`],
    ["Daraja", LEVEL_LABELS[course.level]],
    ["Yo'nalish", CATEGORY_LABELS[course.category]],
  ];

  return (
    <div style={{ "--line": course.color } as React.CSSProperties}>
      <header className="xr relative isolate overflow-hidden">
        <span
          aria-hidden
          className="absolute -top-40 -right-40 -z-10 h-[32rem] w-[32rem] rounded-full opacity-35 blur-3xl"
          style={{ background: course.color }}
        />
        <div className="mx-auto max-w-6xl px-4 pt-14 pb-12 sm:pt-20">
          <Link href="/#kurslar" className="text-sm text-muted hover:text-ink">
            Kurslar
          </Link>
          <div className="mt-4 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-end">
            <div>
              <h1 className="text-5xl font-semibold leading-[1] tracking-[-0.035em] text-balance sm:text-7xl">{course.title}</h1>
              <p className="mt-5 max-w-[48ch] text-lg leading-relaxed text-muted">{course.subtitle}</p>
            </div>
            <CourseCta course={course.slug} published={published} total={all.length} titles={titles} />
          </div>

          <dl className="mt-12 grid grid-cols-2 gap-x-8 gap-y-5 border-t border-rule pt-6 sm:grid-cols-4">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="text-sm text-muted">{k}</dt>
                <dd className="mt-1 text-lg font-semibold">{v}</dd>
              </div>
            ))}
          </dl>

          <ol aria-label="Modullar hajmi" className="mt-8 flex h-2 gap-1">
            {course.modules.map((m) => (
              <li
                key={m.n}
                title={`${m.n}. ${m.title}: ${m.lessons.length} dars`}
                style={{ flexGrow: m.lessons.length }}
                className="basis-0 rounded-full bg-line"
              />
            ))}
          </ol>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:py-16 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div>
          <p className="mb-14 max-w-[68ch] text-lg leading-relaxed">{course.description}</p>
          <CourseSyllabus
            course={course.slug}
            published={published}
            modules={course.modules.map((m) => ({
              n: m.n,
              title: m.title,
              goal: m.goal,
              lessons: m.lessons.map((l) => ({ n: l.n, title: l.title })),
            }))}
          />
        </div>

        <aside className="space-y-10 lg:sticky lg:top-20 lg:self-start">
          <section>
            <h2 className="font-semibold">Kim uchun</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{course.audience}</p>
          </section>
          {course.library.length > 0 && (
            <section>
              <h2 className="font-semibold">Asosiy manbalar</h2>
              <ul className="mt-3 space-y-3 text-sm">
                {course.library.map((b) => (
                  <li key={b.href} className="leading-snug">
                    <a href={b.href} target="_blank" rel="noreferrer" className="font-medium underline-offset-4 hover:underline">
                      {b.title}
                    </a>
                    <span className="block text-muted">{b.by}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
