import Link from "next/link";
import { listCourses, publishedNumbers, syllabus } from "@/lib/content";
import { siteStats, RUNNABLE_LANGUAGES } from "@/lib/stats";
import { faqItems } from "@/lib/faq";
import { FaqList } from "@/components/faq-list";
import { CourseCatalog } from "@/components/course-catalog";
import { ContinueLearning } from "@/components/continue-learning";
import { XrayHero } from "@/components/xray-hero";
import type { CatalogCourse } from "@/lib/catalog";

const PRINCIPLES = [
  {
    title: "Manbaga asoslangan",
    text: "Har darsning oxirida haqiqiy manbalar: rasmiy hujjat, RFC, original maqola, kitob. Yozilgan darsni uni yozmagan tekshiruvchi birlamchi manbalar bilan solishtiradi.",
  },
  {
    title: "Kod darsning ichida ishlaydi",
    text: `${RUNNABLE_LANGUAGES.join(", ")} brauzerning o'zida, Go rasmiy Go Playground orqali ishlaydi. O'rnatish shart emas, misolni darsning ichida o'zgartirib ishga tushirasiz. Ba'zi mashqlar yashirin testlar bilan tekshiriladi.`,
  },
  {
    title: "Tushunganingiz tekshiriladi",
    text: "Har dars testlar va amaliy topshiriq bilan tugaydi. Topshiriq javobi saytda yoziladi va progressingiz brauzeringizda saqlanadi.",
  },
  {
    title: "Xatoni belgilab xabar qiling",
    text: "Matnni belgilang va izoh qoldiring: izoh aynan shu jumla bilan saqlanadi. Tuzatishlar o'quvchilar izohlari asosida kiritiladi.",
  },
];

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

        <section className="mb-24">
          <h2 className="max-w-2xl text-2xl font-semibold tracking-tight sm:text-3xl">
            Nima bilan boshqa kurslardan farq qiladi
          </h2>
          <div className="mt-8 grid gap-x-12 gap-y-8 sm:grid-cols-2">
            {PRINCIPLES.map((p) => (
              <div key={p.title} className="border-t border-rule pt-4">
                <h3 className="font-semibold">{p.title}</h3>
                <p className="mt-2 max-w-[55ch] leading-relaxed text-muted">{p.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-24">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Bitta dars qanday o&apos;tadi</h2>
          <ol className="mt-8 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="border-t border-ink pt-4">
                <p className="text-sm text-muted">{i + 1}-qadam</p>
                <h3 className="mt-1 font-semibold">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{s.text}</p>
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

      <section className="border-t border-rule bg-sheet">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-14 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Birinchi darsdan boshlang</h2>
            <p className="mt-2 max-w-[55ch] text-muted">
              Hisob ochish kerak emas. Progress shu brauzerda saqlanadi.
            </p>
          </div>
          <a href="#kurslar" className="self-start rounded-lg bg-ink px-5 py-3 font-medium text-paper hover:opacity-90 sm:self-auto">
            Kursni tanlash
          </a>
        </div>
      </section>
    </>
  );
}
