// ```<til> run bloklari darsda tahrirlanadigan va ishga tushiriladigan kodga aylanadi.
export const RUN_LANGS = {
  python: "python",
  py: "python",
  sql: "sql",
  pg: "pg",
  postgres: "pg",
  js: "js",
  javascript: "js",
  ts: "ts",
  typescript: "ts",
  // Tarmoqlar kursi laboratoriyasi: TypeScript + tayyor `net` kutubxonasi (src/lib/netlab).
  net: "net",
  // Linux kursi laboratoriyasi: TypeScript + tayyor `os` kutubxonasi (src/lib/oslab).
  os: "os",
  // DevOps kursi laboratoriyasi: TypeScript + tayyor `ops` kutubxonasi (src/lib/opslab).
  ops: "ops",
  // Offensive security kursi laboratoriyasi: TypeScript + tayyor `pt` kutubxonasi (src/lib/ptlab).
  pt: "pt",
  // Defensive security kursi laboratoriyasi: TypeScript + tayyor `soc` kutubxonasi (src/lib/soclab).
  soc: "soc",
  c: "c",
  html: "html",
  go: "go",
  golang: "go",
  rust: "rust",
  rs: "rust",
} as const;

export type RunLang = (typeof RUN_LANGS)[keyof typeof RUN_LANGS];
/**
 * tests - shu blokdan keyin kelgan ```<til> test blokining kodi (o'quvchiga ko'rinmaydi).
 * stdin - keyingi ```text stdin bloki: dastur kirishi uchun boshlang'ich matn (o'quvchi o'zgartira oladi).
 * args - ```text args bloki: terminaldagi buyruq qatori, masalan "./caesar 3" (birinchi so'z - argv[0]).
 * files - ```text file <nom> bloklari: dastur fopen bilan o'qiy oladigan fayllar.
 */
export type PlaygroundSpec = {
  lang: RunLang;
  code: string;
  tests?: string;
  stdin?: string;
  args?: string;
  files?: { name: string; text: string }[];
};

/** Test bloki faqat shu tillarda: check(nom, () => shart) yordamchisi bilan. */
export const TESTABLE: RunLang[] = ["python", "js", "ts", "html", "pg", "net", "os", "ops", "pt", "soc"];

/** Test bloki tili: html sahifasi testlari JavaScript'da yoziladi (```js test). */
export const testLang = (lang: RunLang): RunLang => (lang === "html" ? "js" : lang);

/** Kirish (stdin), buyruq qatori (args) va fayllar (file) bor tillar. */
export const STDIN_LANGS: RunLang[] = ["c"];

/** Fayl nomi: papkasiz, oddiy belgilar. */
export const FILE_NAME = /^[\w.-]+$/;

/** Buyruq qatorini so'zlarga ajratadi: qo'shtirnoq ichidagi bo'shliq so'zni bo'lmaydi. */
export function splitArgs(line: string): string[] {
  return [...line.matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g)].map((m) => m[1] ?? m[2] ?? m[3]);
}

export const runLang = (fenceLang: string): RunLang | undefined => RUN_LANGS[fenceLang as keyof typeof RUN_LANGS];
