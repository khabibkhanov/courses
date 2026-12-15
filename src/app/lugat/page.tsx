import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { getCourse } from "@/lib/content";
import { glossary } from "@/lib/glossary";
import { GlossaryList, type GlossaryItem } from "./glossary-list";

export const metadata: Metadata = {
  title: "Atamalar lug'ati",
  description: "Kurslardagi texnik atamalar: qisqa o'zbekcha izoh va ular batafsil tushuntirilgan dars.",
};

export default function GlossaryPage() {
  const items: GlossaryItem[] = glossary().map((e) => ({
    slug: e.slug,
    term: e.term,
    aliases: e.aliases,
    uz: e.uz,
    href: e.href,
    where: e.where,
    color: getCourse(e.course)?.color ?? "currentColor",
    course: getCourse(e.course)?.title ?? e.course,
  }));

  return (
    <>
      <PageHeader title="Atamalar lug'ati">
        Kurslarda uchraydigan {items.length} ta texnik atama: qisqa izoh va atama batafsil tushuntirilgan dars. Darslar
        matnida atama birinchi uchragan joyda nuqtali chiziq bilan belgilanadi.
      </PageHeader>
      <div className="mx-auto max-w-3xl px-4 pb-24">
        <GlossaryList items={items} />
      </div>
    </>
  );
}
