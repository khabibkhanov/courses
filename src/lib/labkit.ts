// Brauzer laboratoriyalari (```net run, ```os run) uchun umumiy yordamchilar: baytlar, Reader/Writer, jadval, grafik, PRNG.
// Bu fayl laboratoriya kutubxonasidan oldin worker'ga JS matn sifatida qo'shiladi (scripts/build-labs.mjs),
// shuning uchun import yo'q va hamma narsa bitta `labkit` obyekti ichida. Kutubxonalar uni o'z nomi bilan qayta eksport qiladi.

export const labkit = (() => {
  type Bytes = Uint8Array;
  // console.log(obyekt) JSON ko'rinishida chiqadi: baytlar {"0":69,...} emas, "<45 00 00 3c>" bo'lib ko'rinsin.
  Object.defineProperty(Uint8Array.prototype, "toJSON", {
    value(this: Uint8Array) {
      return this.length > 64 ? `<${toHex(this.subarray(0, 64))} ... (${this.length} bayt)>` : `<${toHex(this)}>`;
    },
    configurable: true,
  });

  function hex(s: string): Bytes {
    // Oddiy hex ("45 00 00 3c", "4500003c", "45:00"), xxd, tcpdump -xx/-XX va Wireshark "hex dump" ko'rinishlari:
    // satr boshidagi offset ustuni va oxiridagi ASCII ustuni tashlanadi.
    const clean = s
      .split("\n")
      .map((line) => {
        const body = line.replace(/^\s*(0x)?[0-9a-fA-F]{4,8}(:\s*|\s{2,})/, "").trim();
        const hasOffset = body.length !== line.trim().length;
        const kept: string[] = [];
        for (const seg of body.split(/\s{2,}/)) {
          if (!/^([0-9a-fA-F]{2}[\s:]?)+$/.test(seg)) break;
          // Qisqa oxirgi satrdagi ASCII ustuni hex'ga o'xshashi mumkin ("6700  g." emas, "3637  67"):
          // bo'shliqsiz segment uzunligi shu satrdagi bayt soniga teng bo'lsa, bu ASCII ustuni.
          const bytes = kept.join("").replace(/[^0-9a-fA-F]/g, "").length / 2;
          if (hasOffset && kept.length && !/\s/.test(seg) && seg.length === bytes) break;
          kept.push(seg);
        }
        return kept.join(" ");
      })
      .join(" ")
      .replace(/[^0-9a-fA-F]/g, "");
    if (clean.length % 2) throw new Error("hex: hex raqamlar soni toq");
    const out = new Uint8Array(clean.length / 2);
    for (let i = 0; i < out.length; i++) out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
    return out;
  }
  const toHex = (b: Bytes, sep = " ") => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join(sep);
  const ascii = (b: Bytes) => Array.from(b, (x) => String.fromCharCode(x)).join("");
  const fromAscii = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0) & 0xff);
  function concat(...parts: Bytes[]): Bytes {
    const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
    let o = 0;
    for (const p of parts) {
      out.set(p, o);
      o += p.length;
    }
    return out;
  }
  function hexdump(b: Bytes): string {
    const lines: string[] = [];
    for (let i = 0; i < b.length; i += 16) {
      const row = b.subarray(i, i + 16);
      const h = Array.from(row, (x) => x.toString(16).padStart(2, "0"));
      const groups: string[] = [];
      for (let j = 0; j < 16; j += 2) groups.push((h[j] ?? "  ") + (h[j + 1] ?? "  "));
      const txt = Array.from(row, (x) => (x >= 0x20 && x < 0x7f ? String.fromCharCode(x) : ".")).join("");
      lines.push(`${i.toString(16).padStart(4, "0")}: ${groups.join(" ")}  ${txt}`);
    }
    return lines.join("\n");
  }

  /**
   * Baytlarni ketma-ket o'qiydi. Default big-endian (network byte order, tarmoq protokollari);
   * `{ little: true }` - little-endian (x86 xotirasi, ELF, ext4 diskdagi tuzilmalari).
   */
  class Reader {
    offset: number;
    little: boolean;
    constructor(public bytes: Bytes, offset = 0, opts: { little?: boolean } = {}) {
      this.offset = offset;
      this.little = opts.little ?? false;
    }
    get remaining() {
      return this.bytes.length - this.offset;
    }
    get eof() {
      return this.offset >= this.bytes.length;
    }
    private need(n: number) {
      if (!Number.isInteger(n) || n < 0) throw new Error(`Reader: noto'g'ri uzunlik ${n}`);
      if (this.offset + n > this.bytes.length) throw new Error(`Reader: ${this.offset}-baytdan ${n} bayt o'qib bo'lmaydi (uzunlik ${this.bytes.length})`);
    }
    u8() {
      this.need(1);
      return this.bytes[this.offset++];
    }
    u16() {
      this.need(2);
      const a = this.bytes[this.offset], b = this.bytes[this.offset + 1];
      this.offset += 2;
      return this.little ? a | (b << 8) : (a << 8) | b;
    }
    u24() {
      if (this.little) {
        const lo = this.u16();
        return lo | (this.u8() << 16);
      }
      return (this.u8() << 16) | this.u16();
    }
    u32() {
      const a = this.u16(), b = this.u16();
      return this.little ? b * 0x10000 + a : a * 0x10000 + b;
    }
    u64() {
      const a = BigInt(this.u32()), b = BigInt(this.u32());
      return this.little ? (b << BigInt(32)) | a : (a << BigInt(32)) | b;
    }
    /** 64-bitli qiymat oddiy son sifatida (2^53 dan katta bo'lsa xato). */
    u64n() {
      const v = this.u64();
      if (v > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error("Reader.u64n: qiymat Number uchun juda katta, u64() ishlating");
      return Number(v);
    }
    bytes_(n: number) {
      this.need(n);
      const v = this.bytes.slice(this.offset, this.offset + n);
      this.offset += n;
      return v;
    }
    // `bytes` maydon nomi band, shuning uchun metod nomi take.
    take(n: number) {
      return this.bytes_(n);
    }
    rest() {
      return this.bytes_(this.remaining);
    }
    skip(n: number) {
      this.need(n);
      this.offset += n;
      return this;
    }
    /** Ko'rsatilgan joyga o'tadi (absolyut offset). */
    seek(at: number) {
      if (at < 0 || at > this.bytes.length) throw new Error(`Reader: ${at} offset chegaradan tashqarida`);
      this.offset = at;
      return this;
    }
    peek(at = 0) {
      return this.bytes[this.offset + at];
    }
    ascii(n: number) {
      return ascii(this.bytes_(n));
    }
    /** NUL bilan tugaydigan satr (C string). */
    cstr() {
      let end = this.offset;
      while (end < this.bytes.length && this.bytes[end] !== 0) end++;
      const s = ascii(this.bytes.subarray(this.offset, end));
      this.offset = Math.min(end + 1, this.bytes.length);
      return s;
    }
  }

  class Writer {
    private buf: number[] = [];
    little: boolean;
    constructor(opts: { little?: boolean } = {}) {
      this.little = opts.little ?? false;
    }
    get length() {
      return this.buf.length;
    }
    u8(v: number) {
      this.buf.push(v & 0xff);
      return this;
    }
    u16(v: number) {
      return this.little ? this.u8(v).u8(v >>> 8) : this.u8(v >>> 8).u8(v);
    }
    u24(v: number) {
      return this.little ? this.u16(v & 0xffff).u8(v >>> 16) : this.u8(v >>> 16).u16(v & 0xffff);
    }
    u32(v: number) {
      const hi = Math.floor(v / 0x10000) & 0xffff, lo = v & 0xffff;
      return this.little ? this.u16(lo).u16(hi) : this.u16(hi).u16(lo);
    }
    bytes(b: ArrayLike<number>) {
      for (let i = 0; i < b.length; i++) this.buf.push(b[i] & 0xff);
      return this;
    }
    ascii(s: string) {
      return this.bytes(fromAscii(s));
    }
    zeros(n: number) {
      for (let i = 0; i < n; i++) this.buf.push(0);
      return this;
    }
    setU16(at: number, v: number) {
      const [a, b] = this.little ? [v & 0xff, (v >>> 8) & 0xff] : [(v >>> 8) & 0xff, v & 0xff];
      this.buf[at] = a;
      this.buf[at + 1] = b;
      return this;
    }
    toBytes() {
      return Uint8Array.from(this.buf);
    }
  }

  /** Obyektlar massivini psql uslubidagi jadval qilib chiqaradi. */
  function table(rows: Record<string, unknown>[], columns?: string[]) {
    if (!rows.length) {
      console.log("(0 rows)");
      return;
    }
    const cols = columns ?? Object.keys(rows[0]);
    const cell = (v: unknown) => (v === undefined || v === null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v));
    const width = cols.map((c) => Math.max(c.length, ...rows.map((r) => cell(r[c]).length)));
    const fmt = (vals: string[]) => vals.map((v, i) => " " + v.padEnd(width[i]) + " ").join("|").trimEnd();
    console.log([fmt(cols), width.map((w) => "-".repeat(w + 2)).join("+"), ...rows.map((r) => fmt(cols.map((c) => cell(r[c]))))].join("\n"));
  }
  /** Bir yoki bir nechta qatorli grafik (ASCII). series: { nom: [[x, y], ...] }. */
  function plot(series: Record<string, [number, number][]>, opts: { width?: number; height?: number; title?: string; yLabel?: string; xLabel?: string } = {}) {
    const W = opts.width ?? 60, H = opts.height ?? 15;
    const marks = ["*", "o", "+", "x", "#"];
    const all = Object.values(series).flat();
    if (!all.length) return "";
    const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(0, ...ys), y1 = Math.max(...ys);
    const grid = Array.from({ length: H }, () => Array(W).fill(" "));
    Object.values(series).forEach((pts, si) => {
      for (const [x, y] of pts) {
        const cx = x1 === x0 ? 0 : Math.round(((x - x0) / (x1 - x0)) * (W - 1));
        const cy = y1 === y0 ? H - 1 : H - 1 - Math.round(((y - y0) / (y1 - y0)) * (H - 1));
        grid[cy][cx] = marks[si % marks.length];
      }
    });
    const fmtN = (n: number) => (Math.abs(n) >= 1000 || Number.isInteger(n) ? String(Math.round(n)) : n.toFixed(2));
    const lab = Math.max(fmtN(y1).length, fmtN(y0).length);
    const lines: string[] = [];
    if (opts.title) lines.push(opts.title);
    grid.forEach((row, i) => {
      const yl = i === 0 ? fmtN(y1) : i === H - 1 ? fmtN(y0) : "";
      lines.push(yl.padStart(lab) + " |" + row.join("").trimEnd());
    });
    lines.push(" ".repeat(lab) + " +" + "-".repeat(W));
    lines.push(" ".repeat(lab + 2) + fmtN(x0).padEnd(W - fmtN(x1).length) + fmtN(x1) + (opts.xLabel ? `  ${opts.xLabel}` : ""));
    const names = Object.keys(series);
    if (names.length > 1 || opts.yLabel) lines.push(names.map((n, i) => `${marks[i % marks.length]} ${n}`).join("   ") + (opts.yLabel ? `   (y: ${opts.yLabel})` : ""));
    const text = lines.join("\n");
    console.log(text);
    return text;
  }

  /** mulberry32: kichik, tez, seed'li PRNG. Bir xil seed - bir xil natija. */
  function prng(seed: number) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  return { hex, toHex, ascii, fromAscii, concat, hexdump, Reader, Writer, table, plot, prng };
})();
