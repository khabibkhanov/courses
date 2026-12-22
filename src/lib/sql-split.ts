/**
 * SQL matnini psql kabi alohida buyruqlarga ajratadi: `;` faqat satr, identifikator, dollar-quote, izoh, qavs va
 * CREATE FUNCTION/PROCEDURE ichidagi `BEGIN ATOMIC ... END` tanasidan tashqarida ajratadi.
 * Har buyruq alohida yuborilishi kerak: bir nechta buyruq bitta so'rovda yuborilsa, PostgreSQL ularni bitta yashirin
 * tranzaksiyada bajaradi (VACUUM ishlamaydi, txid hammasida bir xil bo'ladi).
 *
 * Funksiya o'zidan tashqaridagi hech narsaga tayanmaydi: runners.ts uni `toString()` bilan worker kodiga qo'yadi.
 */
export function splitSql(sql: string): string[] {
  const out: string[] = [];
  let start = 0;
  let i = 0;
  let parens = 0;
  // psql kabi: BEGIN faqat CREATE FUNCTION/PROCEDURE ichida blok ochadi, ichidagi CASE ham END bilan yopiladi.
  let blocks = 0;
  const n = sql.length;
  const push = (end: number) => {
    const stmt = sql.slice(start, end).trim();
    // Faqat izohdan iborat bo'lak buyruq emas.
    if (stmt.replace(/--[^\n]*|\/\*[\s\S]*?\*\//g, "").trim()) out.push(stmt);
  };
  while (i < n) {
    const c = sql[i];
    const next = sql[i + 1];
    if (c === "-" && next === "-") {
      const end = sql.indexOf("\n", i);
      i = end === -1 ? n : end + 1;
    } else if (c === "/" && next === "*") {
      let depth = 1;
      i += 2;
      while (i < n && depth > 0) {
        if (sql[i] === "/" && sql[i + 1] === "*") {
          depth++;
          i += 2;
        } else if (sql[i] === "*" && sql[i + 1] === "/") {
          depth--;
          i += 2;
        } else i++;
      }
    } else if (c === "'") {
      // E'...' satrlarida teskari chiziq keyingi belgini ekranlaydi.
      const escapes = i > 0 && (sql[i - 1] === "E" || sql[i - 1] === "e") && !/[\w$]/.test(sql[i - 2] ?? "");
      i++;
      while (i < n) {
        if (escapes && sql[i] === "\\") i += 2;
        else if (sql[i] === "'" && sql[i + 1] === "'") i += 2;
        else if (sql[i] === "'") break;
        else i++;
      }
      i++;
    } else if (c === '"') {
      i++;
      while (i < n && !(sql[i] === '"' && sql[i + 1] !== '"')) i += sql[i] === '"' ? 2 : 1;
      i++;
    } else if (c === "$" && !/[\w$]/.test(sql[i - 1] ?? "")) {
      const tag = sql.slice(i).match(/^\$([A-Za-z_][\w]*)?\$/);
      if (tag) {
        const end = sql.indexOf(tag[0], i + tag[0].length);
        i = end === -1 ? n : end + tag[0].length;
      } else i++;
    } else if (c === "(") {
      parens++;
      i++;
    } else if (c === ")") {
      if (parens > 0) parens--;
      i++;
    } else if (/[A-Za-z_]/.test(c) && !/[\w$]/.test(sql[i - 1] ?? "")) {
      // Sticky regex: qolgan matnni har so'z uchun nusxalamaydi.
      const re = /[A-Za-z_][\w$]*/y;
      re.lastIndex = i;
      const word = re.exec(sql)![0].toLowerCase();
      const head = () => sql.slice(start, i).replace(/--[^\n]*|\/\*[\s\S]*?\*\//g, "");
      if (word === "begin" && /^\s*create\s+(or\s+replace\s+)?(function|procedure)\b/i.test(head())) blocks++;
      else if (word === "case" && blocks > 0) blocks++;
      else if (word === "end" && blocks > 0) blocks--;
      i += word.length;
    } else if (c === ";" && parens === 0 && blocks === 0) {
      push(i);
      start = ++i;
    } else i++;
  }
  push(n);
  return out;
}
