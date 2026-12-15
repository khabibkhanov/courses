import Link from "next/link";
import { listCourses, publishedNumbers, syllabus } from "@/lib/content";
import { siteStats, RUNNABLE_LANGUAGES } from "@/lib/stats";
import { faqItems } from "@/lib/faq";
import { FaqList } from "@/components/faq-list";
import { CourseCatalog } from "@/components/course-catalog";
import { ContinueLearning } from "@/components/continue-learning";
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
      modules: c.modules.length,
      total: all.length,
      published: publishedNumbers(c),
      titles: Object.fromEntries(all.map((l) => [l.n, l.title])),
    };
  });
  const stat = [
    [stats.courses, "kurs"],
    [stats.lessons, "dars"],
    [stats.terms, "atama lug'atda"],
    [RUNNABLE_LANGUAGES.length + 1, "til darsda ishlaydi"],
  ] as const;

  return (
    <>
      <div className="mx-auto max-w-6xl px-4">
        <section className="grid gap-10 pt-14 pb-16 sm:pt-20 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div>
            <h1 className="max-w-3xl text-4xl font-semibold leading-[1.08] tracking-tight text-balance sm:text-5xl">
              Dasturlashni o&apos;zbek tilida, ichidan o&apos;rganing.
            </h1>
            <p className="mt-6 max-w-[58ch] text-lg leading-relaxed text-muted">
              Har dars manbalarga tayanadi va test hamda amaliy topshiriq bilan tugaydi. Kod darsning ichida ishlaydi.
              Ro&apos;yxatdan o&apos;tish shart emas.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a href="#kurslar" className="rounded-lg bg-ink px-5 py-3 font-medium text-paper hover:opacity-90">
                Kurslarni ko&apos;rish
              </a>
              <Link href="/haqida" className="font-medium underline underline-offset-4 hover:no-underline">
                Platforma haqida
              </Link>
            </div>
          </div>
          <ContinueLearning
            courses={courses}
            fallback={
              <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-rule">
                {stat.map(([n, label]) => (
                  <div key={label} className="bg-sheet p-4">
                    <dt className="sr-only">{label}</dt>
                    <dd className="text-3xl font-semibold tracking-tight">{n}</dd>
                    <dd className="text-sm text-muted">{label}</dd>
                  </div>
                ))}
              </dl>
            }
          />
        </section>

        <section id="kurslar" className="mb-24 scroll-mt-20">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Kurslar</h2>
            <p className="text-sm text-muted">
              {stats.courses} kurs, {stats.lessons} dars
            </p>
          </div>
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
