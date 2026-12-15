import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import Link from "next/link";
import { faqItems } from "@/lib/faq";
import { FaqList } from "@/components/faq-list";

export const metadata: Metadata = {
  title: "Ko'p so'raladigan savollar",
  description: "Narx, progress, kodni brauzerda ishga tushirish, testlar va ma'lumotlar haqida javoblar.",
};

export default function FaqPage() {
  const items = faqItems();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a },
    })),
  };

  return (
    <>
      <PageHeader title="Ko'p so'raladigan savollar">
        Javobini topmasangiz, darsdagi matnni belgilab izoh qoldiring yoki{" "}
        <Link href="/haqida" className="text-ink underline underline-offset-4 hover:no-underline">
          platforma haqida
        </Link>{" "}
        sahifasini ko&apos;ring.
      </PageHeader>
      <div className="mx-auto max-w-3xl px-4 pt-12 pb-24">
        <FaqList items={items} />
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
