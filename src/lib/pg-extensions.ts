/**
 * PGlite contrib extension'lari: kodda SQL nomi uchrasa, shu bundle'lar yuklanadi.
 * Brauzer runner'i (runners.ts) va scripts/pg-check.mjs bir xil ro'yxatdan foydalanadi.
 *
 * Funksiya o'zidan tashqaridagi hech narsaga tayanmaydi: runners.ts uni `toString()` bilan worker kodiga qo'yadi.
 */
export function pgBundles(text: string): string[] {
  // SQL'dagi nom (CREATE EXTENSION ...) -> PGlite bundle nomi; deps: CASCADE bilan birga kerak bo'ladiganlar.
  const list: { sql: string; bundle: string; deps?: string[] }[] = [
    ...["pageinspect", "pg_walinspect", "pg_visibility", "pg_buffercache", "pg_freespacemap", "amcheck", "pg_trgm"].map((n) => ({ sql: n, bundle: n })),
    ...["btree_gin", "btree_gist", "bloom", "hstore", "citext", "pgcrypto", "tablefunc", "ltree", "cube", "pg_surgery", "tsm_system_rows"].map((n) => ({ sql: n, bundle: n })),
    { sql: "uuid-ossp", bundle: "uuid_ossp" },
    { sql: "earthdistance", bundle: "earthdistance", deps: ["cube"] },
  ];
  const out = new Set<string>();
  for (const e of list) {
    // Faqat CREATE EXTENSION dagi nom hisoblanadi: GROUP BY CUBE(...) kabi so'zlar bundle yuklatmaydi.
    if (!new RegExp(`create\\s+extension\\s+(if\\s+not\\s+exists\\s+)?"?${e.sql}"?(?![\\w-])`, "i").test(text)) continue;
    for (const d of e.deps ?? []) out.add(d);
    out.add(e.bundle);
  }
  return [...out];
}
