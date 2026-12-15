import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import type { Book } from "./assemble";
import { composeVolume, readCss, type Target } from "./compose";
import { placeDiagram } from "./diagrams";
import { BOOK, CACHE, ensureDir } from "./paths";

/**
 * EPUB 3 pandoc bilan: bitta HTML (butun kitob, jildlarsiz) -> qism (h1) va bob (h2) bo'yicha bo'lingan fayllar.
 * Diagrammalar PNG (2x), kod oddiy matn: Kindle va telefon o'quvchilarida bir xil ko'rinadi.
 */
export async function buildEpub(book: Book, out: string): Promise<void> {
  const dir = ensureDir(path.join(CACHE, "epub"));
  const img = ensureDir(path.join(dir, "diagrams"));
  // Telefon ekrani: tor va baland. Kindle rasmni ekran eniga moslaydi.
  const box = { width: 600, height: 900 };
  const target: Target = {
    kind: "epub",
    figure(variants) {
      const { diagram } = placeDiagram(variants, box);
      const name = `${diagram.hash}.png`;
      fs.copyFileSync(diagram.png, path.join(img, name));
      return `<figure class="diagram"><img src="diagrams/${name}" alt="Diagramma" /></figure>`;
    },
  };

  const all = { n: null, parts: book.parts };
  // Pandoc kod bloklaridagi Shiki <span>'larini tashlab yuboradi; satr chegaralari saqlansin deb oddiy <pre><code> beramiz.
  const html = composeVolume(book, all, target).replace(
    /<figure data-rehype-pretty-code-figure="">([\s\S]*?)<\/figure>/g,
    (_, inner: string) => {
      const title = /<div data-rehype-pretty-code-title="[^"]*"[^>]*>([^<]*)<\/div>/.exec(inner)?.[1];
      const lang = /data-language="([^"]+)"/.exec(inner)?.[1] ?? "";
      const code = /<code[^>]*>([\s\S]*?)<\/code>/.exec(inner)?.[1] ?? "";
      const lines = [...code.matchAll(/<span data-line="">([\s\S]*?)<\/span>(?=<span data-line=""|$|\n)/g)].map((m) => m[1].replace(/<[^>]+>/g, ""));
      const text = lines.length ? lines.join("\n") : code.replace(/<[^>]+>/g, "");
      return `${title ? `<p class="code-title">${title}</p>` : ""}<pre><code class="${lang === "plaintext" || lang === "text" ? "" : lang}">${text}</code></pre>`;
    },
  );
  // Pandoc faqat yuqori darajadagi sarlavhalar bo'yicha bo'ladi: <section> o'ramlari olib tashlanadi,
  // ularning id'si (bob-N, qism-N - havolalar shunga) sarlavhaga o'tadi.
  const flat = html
    .replace(/<section class="([^"]*)" id="([^"]+)">\s*<(h[1-3]) class="([^"]*)">/g, '<$3 id="$2" class="$4">')
    .replace(/<section[^>]*>|<\/section>/g, "");
  const htmlFile = path.join(dir, "book.html");
  fs.writeFileSync(htmlFile, `<!doctype html><html lang="uz"><head><meta charset="utf-8"><title>${book.config.title}</title></head><body>${flat}</body></html>`);
  const css = path.join(dir, "epub.css");
  fs.writeFileSync(css, readCss("epub.css"));

  const { config } = book;
  const meta = [
    ["title", config.title],
    ["subtitle", config.subtitle],
    ["author", config.author],
    ["lang", config.language],
    ["date", String(config.year)],
    ["rights", `© ${config.year} ${config.author}`],
    ...(config.isbn ? [["identifier", `urn:isbn:${config.isbn}`]] : []),
  ];
  const cover = path.join(BOOK, config.course, "cover.jpg");
  const args = [
    htmlFile,
    "-f",
    "html",
    "-t",
    "epub3",
    "-o",
    out,
    "--toc",
    "--toc-depth=2",
    "--split-level=2",
    "--css",
    css,
    "--resource-path",
    dir,
    "--no-highlight",
    "--lua-filter",
    path.join(BOOK, "src", "footnotes.lua"),
    ...meta.flatMap(([k, v]) => ["--metadata", `${k}=${v}`]),
    ...(fs.existsSync(cover) ? ["--epub-cover-image", cover] : []),
  ];
  const p = spawnSync("pandoc", args, { encoding: "utf8", maxBuffer: 64 << 20 });
  if (p.error) throw new Error(`pandoc topilmadi (https://pandoc.org/installing.html): ${p.error.message}`);
  if (p.status !== 0) throw new Error(`pandoc: ${p.stderr}`);
  if (p.stderr.trim()) console.warn(p.stderr.trim().split("\n").slice(0, 20).join("\n"));
}
