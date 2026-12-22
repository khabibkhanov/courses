/**
 * Kursdan kitob: Amazon KDP uchun PDF (har jild alohida) va EPUB (Kindle, telefon).
 *
 *   npx tsx book/src/build.ts system-design            # PDF + EPUB
 *   npx tsx book/src/build.ts system-design --pdf      # faqat PDF
 *   npx tsx book/src/build.ts system-design --epub     # faqat EPUB
 *   npx tsx book/src/build.ts system-design --pdf --part 3   # tez ko'rish: bitta qism
 *
 * Natija: book/dist/. Batafsil: book/README.md.
 */
import path from "node:path";
import { assemble } from "./assemble";
import { volumes } from "./compose";
import { buildPdf } from "./pdf";
import { buildEpub } from "./epub";
import { DIST, ensureDir } from "./paths";

async function main() {
  const args = process.argv.slice(2);
  const slug = args.find((a) => !a.startsWith("--"));
  if (!slug) throw new Error("kurs nomi kerak: npx tsx book/src/build.ts system-design");
  const flag = (f: string) => args.includes(f);
  const value = (f: string) => (args.includes(f) ? args[args.indexOf(f) + 1] : undefined);
  const both = !flag("--pdf") && !flag("--epub");
  const onlyPart = value("--part");

  console.time("yig'ish");
  const book = await assemble(slug);
  console.timeEnd("yig'ish");
  ensureDir(DIST);

  if (both || flag("--pdf")) {
    const vols = onlyPart ? [{ n: null, parts: book.parts.filter((p) => p.n === Number(onlyPart)) }] : volumes(book);
    for (const vol of vols) {
      const name = onlyPart ? `${slug}-qism-${onlyPart}.pdf` : vols.length > 1 ? `${slug}-jild-${vol.n}.pdf` : `${slug}.pdf`;
      console.time(name);
      const pages = await buildPdf(book, vol, path.join(DIST, name));
      console.timeEnd(name);
      console.log(`${name}: ${pages} sahifa${pages > 828 ? "  (!) KDP paperback chegarasi 828 sahifa" : ""}`);
    }
  }
  if ((both || flag("--epub")) && !onlyPart) {
    const out = path.join(DIST, `${slug}.epub`);
    await buildEpub(book, out);
    console.log(`${path.basename(out)} tayyor`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
