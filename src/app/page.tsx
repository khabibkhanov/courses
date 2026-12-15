import Link from "next/link";
import { listCourses, publishedNumbers, syllabus } from "@/lib/content";
import { siteStats, RUNNABLE_LANGUAGES } from "@/lib/stats";
import { faqItems } from "@/lib/faq";
import { FaqList } from "@/components/faq-list";
import { CourseCatalog } from "@/components/course-catalog";
import { ContinueLearning } from "@/components/continue-learning";
import { XrayHero } from "@/components/xray-hero";
import { LessonShowcase } from "@/components/lesson-showcase";
import { XRAY_SOURCE } from "@/lib/xray-source";
import type { CatalogCourse } from "@/lib/catalog";

const STEPS = [
  { title: "Darsni o'qing", text: "Mexanika, misollar va hisob-kitoblar. Atama birinchi uchraganda ustiga bosing: qisqa izoh chiqadi." },
  { title: "Kodni ishga tushiring", text: "Misolni o'zgartiring va natijani ko'ring. Xato bo'lsa, qator va ustun bilan ko'rsatiladi." },
  { title: "Testdan o'ting", text: "Savollarga javob bering. O'tish chegarasi kursga qarab belgilangan." },
  { title: "Topshiriqni bajaring", text: "Amaliy topshiriqni yeching, keyin darsga baho bering yoki xatoni belgilang." },
];

export default function HomePage() {
  const stats = siteStats();
  const courses: CatalogCourse[] = listCourses().map((c) => {
    const all = syllabus(c);
    return {
      slug: c.slug,
      title: c.title,
      subtitle: c.subtitle,
      color: c.color,
      category: c.category,
      level: c.level,
      modules: c.modules.map((m) => ({ title: m.title, lessons: m.lessons.map((l) => l.n) })),
      total: all.length,
      published: publishedNumbers(c),
      titles: Object.fromEntries(all.map((l) => [l.n, l.title])),
    };
  });

  return (
    <>
      <XrayHero>
        <div className="grid items-end gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div>
            <h1 className="max-w-[14ch] text-5xl font-semibold leading-[0.98] tracking-[-0.035em] text-balance sm:text-7xl lg:text-[5.5rem]">
              Dasturlashni ichidan o&apos;rganing.
            </h1>
            <p className="mt-7 max-w-[52ch] text-lg leading-relaxed text-[var(--xr-muted)]">
              Kod xotirada, protsessorda va tarmoqda nima qilishini o&apos;zbek tilida, birlamchi manbalar asosida
              tushuntiramiz. Har dars test va amaliy topshiriq bilan tugaydi. Ro&apos;yxatdan o&apos;tish shart emas.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
              <a
                href="#kurslar"
                className="rounded-full bg-[var(--xr-glow)] px-6 py-3 font-semibold text-[var(--xr-bg)] shadow-[0_0_40px_-8px_var(--xr-glow)] transition hover:brightness-110"
              >
                Kursni tanlash
              </a>
              <Link href="/haqida" className="font-medium text-[var(--xr-ink)] underline underline-offset-4 hover:no-underline">
                Platforma haqida
              </Link>
            </div>
            <p className="mt-10 text-sm text-[var(--xr-muted)]">
              {stats.courses} kurs, {stats.lessons} dars, lug&apos;atda {stats.terms} atama. Kod {RUNNABLE_LANGUAGES.length + 1} tilda
              darsning ichida ishlaydi.
            </p>
          </div>
          <ContinueLearning courses={courses} />
        </div>
      </XrayHero>

      <div className="mx-auto max-w-6xl px-4 pt-20">
        <section id="kurslar" className="mb-24 scroll-mt-20">
          <h2 className="mb-8 text-3xl font-semibold tracking-tight sm:text-4xl">Kurslar</h2>
          <CourseCatalog courses={courses} />
        </section>

      </div>

      <section className="xr relative isolate overflow-hidden py-20 sm:py-28">
        <div className="relative z-10 mx-auto max-w-6xl px-4">
          <div className="mb-12 grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
            <h2 className="max-w-[16ch] text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-balance sm:text-5xl">
              Darsning ichi shunday ko&apos;rinadi.
            </h2>
            <p className="max-w-[52ch] leading-relaxed text-[var(--xr-muted)] lg:justify-self-end">
              Quyidagilar darslardagi bloklarning o&apos;zi, kichraytirilgan holda. Kodni ishga tushiring va testga javob bering.
            </p>
          </div>
          <LessonShowcase languages={RUNNABLE_LANGUAGES.join(", ")} />
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 pt-24">
        <section className="mb-24">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Bitta dars qanday o&apos;tadi</h2>
          <ol className="relative mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            <span aria-hidden className="absolute top-5 right-[12%] left-5 hidden h-0.5 bg-gradient-to-r from-ink via-ink/40 to-transparent lg:block" />
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative">
                <span className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full bg-ink font-semibold text-paper tabular-nums ring-8 ring-paper">
                  {i + 1}
                </span>
                <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 max-w-[34ch] leading-relaxed text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mb-24 grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Ko&apos;p so&apos;raladigan savollar</h2>
            <p className="mt-3 max-w-[40ch] leading-relaxed text-muted">
              Narx, progress, kod ishga tushirish va ma&apos;lumotlar haqida qisqa javoblar.
            </p>
            <Link href="/faq" className="mt-5 inline-block font-medium underline underline-offset-4 hover:no-underline">
              Hamma savollar
            </Link>
          </div>
          <FaqList items={faqItems().slice(0, 4)} />
        </section>
      </div>

      <section className="xr relative isolate overflow-hidden">
        <pre aria-hidden className="xr-code">{XRAY_SOURCE}</pre>
        <div className="relative z-10 mx-auto flex max-w-6xl flex-col gap-8 px-4 py-20 sm:py-24 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="max-w-[18ch] text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-balance sm:text-5xl">
              Birinchi darsdan boshlang.
            </h2>
            <p className="mt-4 max-w-[50ch] text-lg leading-relaxed text-[var(--xr-muted)]">
              Hisob ochish kerak emas. Progressni saqlashni xohlasangiz, u faqat shu brauzerda saqlanadi.
            </p>
          </div>
          <a
            href="#kurslar"
            className="self-start rounded-full bg-[var(--xr-glow)] px-6 py-3 font-semibold text-[var(--xr-bg)] shadow-[0_0_40px_-8px_var(--xr-glow)] transition hover:brightness-110 md:self-auto"
          >
            Kursni tanlash
          </a>
        </div>
      </section>
    </>
  );
}
