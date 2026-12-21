// Offensive security (pentest) kursi laboratoriyasi: ```pt run bloklarida `pt` nomi bilan tayyor turadigan kutubxona.
// Bu fayl brauzer worker'iga JS matn sifatida qo'shiladi (scripts/build-labs.mjs -> prelude.generated.ts),
// shuning uchun bu yerda import yo'q (labkit prelude'da shu fayldan oldin turadi) va hamma narsa bitta `pt` obyekti ichida.
//
// Hammasi o'ylab topilgan o'quv dunyosi ustidagi deterministik modellar. Haqiqiy tarmoqqa, DNS'ga yoki
// biror tizimga chiqish yo'q va bo'lmaydi: kutubxona faqat o'z xotirasidagi "Avtopark MChJ" modelini biladi.
//   - umumiy: o'quv dunyosi (host'lar, xizmatlar, DNS, odamlar), engagement (scope, RoE, vaqt oynasi, logbook),
//     telemetriya (himoyachi tomonidan ko'rinadigan izlar), IP/CIDR yordamchilari, mantiqiy soat;
//   - qismlar: OSINT va DNS, tarmoq skanerlash simulyatori, zaifliklar (CVE/CPE, CVSS, EPSS, KEV), web ilova modeli,
//     parol va hash auditi, Active Directory va Kerberos modeli, cloud IAM va Kubernetes RBAC, host konfiguratsiya
//     auditi, MITRE ATT&CK va detection, hisobot.

import { labkit } from "../labkit";

export const pt = (() => {
  const { hex, toHex, ascii, fromAscii, concat, hexdump, Reader, Writer, table, plot, prng } = labkit;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const PT: Record<string, any> = { hex, toHex, ascii, fromAscii, concat, hexdump, Reader, Writer, table, plot, prng };

  // ================================================================ 00-common.ts
  // ---------------------------------------------------------------- umumiy yordamchilar
  /** Suzuvchi nuqta shovqinini olib tashlash: 0.1 + 0.2 -> 0.3. */
  const r3 = (x: number) => Math.round(x * 1000) / 1000;
  const fail = (where: string, msg: string): never => {
    throw new Error(`pt.${where}: ${msg}`);
  };
  const enc = (s: string) => new TextEncoder().encode(s);

  // ---------------------------------------------------------------- IPv4 va CIDR
  /** "10.20.1.10" -> 32-bit son. Noto'g'ri manzilda null. */
  function ipToInt(ip: string): number | null {
    const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(ip.trim());
    if (!m) return null;
    const p = m.slice(1).map(Number);
    if (p.some((x) => x > 255)) return null;
    return ((p[0] << 24) | (p[1] << 16) | (p[2] << 8) | p[3]) >>> 0;
  }
  const intToIp = (n: number) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
  const isIp = (s: string) => ipToInt(s) !== null;
  /** "10.20.1.0/24" -> { base, mask, first, last, size }. Bitta IP ham qabul qilinadi (/32). */
  function cidr(s: string) {
    const [ip, bitsStr] = s.includes("/") ? s.split("/") : [s, "32"];
    const n = ipToInt(ip);
    const bits = Number(bitsStr);
    if (n === null || !Number.isInteger(bits) || bits < 0 || bits > 32) return fail("cidr", `noto'g'ri CIDR: ${s}`);
    const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
    const base = (n & mask) >>> 0;
    const size = 2 ** (32 - bits);
    return { cidr: `${intToIp(base)}/${bits}`, base, bits, mask, first: base, last: (base + size - 1) >>> 0, size };
  }
  const inCidr = (ip: string, block: string) => {
    const n = ipToInt(ip);
    if (n === null) return false;
    const c = cidr(block);
    return n >= c.first && n <= c.last;
  };
  /** CIDR ichidagi barcha manzillar (ko'pi bilan 4096 ta: lab tarmoqlari kichik). */
  function expand(block: string): string[] {
    const c = cidr(block);
    if (c.size > 4096) return fail("expand", `${block} juda katta (${c.size} manzil); laboratoriyada /20 dan kichik bloklar bilan ishlang`);
    return Array.from({ length: c.size }, (_, i) => intToIp(c.first + i));
  }
  /** Domen nomi pattern'ga mosmi: "avtopark.test" aynan, "*.avtopark.test" istalgan chuqurlikdagi subdomen. */
  function nameMatch(name: string, pattern: string) {
    const n = name.toLowerCase().replace(/\.$/, "");
    const p = pattern.toLowerCase().replace(/\.$/, "");
    if (p.startsWith("*.")) return n.endsWith(p.slice(1)) && n.length > p.length - 1;
    return n === p;
  }

  // ---------------------------------------------------------------- mantiqiy soat
  // Laboratoriyada vaqt haqiqiy soat emas: har engagement o'z soatiga ega (daqiqalarda), amallar uni oldinga suradi.
  // Matn ko'rinishi: "2026-03-02 09:15" (UTC+5, O'zbekiston vaqti; laboratoriya faqat shu zonani biladi).
  const MIN = 60_000;
  function parseTime(s: string): number {
    const m = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?$/.exec(s.trim());
    if (!m) return fail("time", `vaqt formati "YYYY-MM-DD HH:MM" bo'lishi kerak: ${s}`);
    return Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] ?? 0), +(m[5] ?? 0)) / MIN;
  }
  function fmtTime(min: number): string {
    const d = new Date(min * MIN);
    const p = (x: number) => String(x).padStart(2, "0");
    return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
  }
  /** Hafta kuni (0 = yakshanba). */
  const weekday = (min: number) => new Date(min * MIN).getUTCDay();

  // ---------------------------------------------------------------- o'quv dunyosi: Avtopark MChJ
  // Hammasi o'ylab topilgan. Domenlar .test (RFC 6761: hech qachon haqiqiy DNS'da bo'lmaydi),
  // tashqi manzillar 198.51.100.0/24 va 203.0.113.0/24 (RFC 5737 hujjatlar uchun ajratilgan), ichki tarmoq 10.20.0.0/16.
  type Service = { port: number; proto: "tcp" | "udp"; name: string; product?: string; version?: string; banner?: string; tls?: boolean };
  type Host = {
    name: string; // FQDN
    ip: string; // ichki yoki tashqi IP
    publicIp?: string; // NAT orqali tashqaridan ko'rinadigan IP
    zone: "internet" | "dmz" | "corp" | "servers" | "cloud" | "third-party";
    os: string;
    role: string;
    owner: "avtopark" | "third-party";
    services: Service[];
    tags?: string[];
  };
  type Person = { name: string; title: string; email: string; dept: string; public: string[] };

  const ORG = {
    name: "Avtopark MChJ",
    domain: "avtopark.test",
    adDomain: "corp.avtopark.test",
    netbios: "CORP",
    asn: 64512, // RFC 6996: xususiy foydalanish uchun ajratilgan ASN
    externalRanges: ["198.51.100.0/26"],
    internalRanges: ["10.20.0.0/16"],
    cloudAccount: "111122223333",
    description: "O'ylab topilgan o'quv kompaniyasi: 400 ta yuk mashinasini GPS orqali kuzatadi, mijozlarga dashboard va API beradi.",
  };

  const HOSTS: Host[] = [
    // --- tashqi (DMZ, NAT orqali 198.51.100.0/26)
    { name: "www.avtopark.test", ip: "10.20.1.10", publicIp: "198.51.100.10", zone: "dmz", os: "Ubuntu 24.04", role: "korporativ sayt", owner: "avtopark",
      services: [
        { port: 22, proto: "tcp", name: "ssh", product: "OpenSSH", version: "9.6p1", banner: "SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13.5" },
        { port: 80, proto: "tcp", name: "http", product: "nginx", version: "1.24.0", banner: "HTTP/1.1 301 Moved Permanently\r\nServer: nginx/1.24.0 (Ubuntu)" },
        { port: 443, proto: "tcp", name: "https", product: "nginx", version: "1.24.0", tls: true, banner: "HTTP/1.1 200 OK\r\nServer: nginx/1.24.0 (Ubuntu)" },
      ] },
    { name: "api.avtopark.test", ip: "10.20.1.11", publicIp: "198.51.100.11", zone: "dmz", os: "Ubuntu 24.04", role: "mijozlar API (Node.js, Fastify)", owner: "avtopark",
      services: [
        { port: 443, proto: "tcp", name: "https", product: "nginx", version: "1.26.2", tls: true, banner: "HTTP/1.1 404 Not Found\r\nServer: nginx\r\nX-Powered-By: Fastify" },
      ] },
    { name: "mail.avtopark.test", ip: "10.20.1.20", publicIp: "198.51.100.20", zone: "dmz", os: "Debian 12", role: "pochta", owner: "avtopark",
      services: [
        { port: 25, proto: "tcp", name: "smtp", product: "Postfix", banner: "220 mail.avtopark.test ESMTP Postfix (Debian/GNU)" },
        { port: 587, proto: "tcp", name: "submission", product: "Postfix", banner: "220 mail.avtopark.test ESMTP Postfix (Debian/GNU)" },
        { port: 993, proto: "tcp", name: "imaps", product: "Dovecot", tls: true, banner: "* OK [CAPABILITY IMAP4rev1 SASL-IR LOGIN-REFERRALS ID ENABLE IDLE AUTH=PLAIN] Dovecot (Debian) ready." },
      ] },
    { name: "vpn.avtopark.test", ip: "10.20.1.30", publicIp: "198.51.100.30", zone: "dmz", os: "TunnelGate OS 7", role: "masofaviy kirish (VPN)", owner: "avtopark",
      services: [
        { port: 443, proto: "tcp", name: "https", product: "TunnelGate SSL VPN", version: "7.2.4", tls: true, banner: "HTTP/1.1 302 Found\r\nLocation: /remote/login\r\nServer: tg-httpd" },
        { port: 500, proto: "udp", name: "isakmp", product: "TunnelGate IKE" },
      ], tags: ["fictional-product"] },
    { name: "dev-panel.avtopark.test", ip: "10.20.1.40", publicIp: "198.51.100.40", zone: "dmz", os: "Ubuntu 22.04", role: "sinov uchun ochib qo'yilgan admin panel (unutilgan)", owner: "avtopark",
      services: [
        { port: 22, proto: "tcp", name: "ssh", product: "OpenSSH", version: "8.9p1", banner: "SSH-2.0-OpenSSH_8.9p1 Ubuntu-3ubuntu0.10" },
        { port: 8443, proto: "tcp", name: "https-alt", product: "FleetPanel", version: "2.3.1", tls: true, banner: "HTTP/1.1 200 OK\r\nServer: FleetPanel/2.3.1\r\nSet-Cookie: fp_session=..." },
      ], tags: ["fictional-product", "shadow-it"] },
    { name: "ns1.avtopark.test", ip: "10.20.1.53", publicIp: "198.51.100.53", zone: "dmz", os: "Debian 12", role: "authoritative DNS", owner: "avtopark",
      services: [
        { port: 53, proto: "udp", name: "domain", product: "ISC BIND", version: "9.18.28" },
        { port: 53, proto: "tcp", name: "domain", product: "ISC BIND", version: "9.18.28" },
      ] },
    // --- uchinchi tomon (scope'ga kirmaydi: mijoz egasi emas)
    { name: "status.avtopark.test", ip: "203.0.113.80", zone: "third-party", os: "?", role: "status sahifasi (SaaS provayder, CNAME orqali)", owner: "third-party",
      services: [{ port: 443, proto: "tcp", name: "https", product: "StatusHost", tls: true }] },
    { name: "cdn.avtopark.test", ip: "203.0.113.120", zone: "third-party", os: "?", role: "CDN (uchinchi tomon)", owner: "third-party",
      services: [{ port: 443, proto: "tcp", name: "https", tls: true }] },
    // --- ichki korporativ tarmoq
    { name: "dc01.corp.avtopark.test", ip: "10.20.10.10", zone: "corp", os: "Windows Server 2022", role: "domain controller", owner: "avtopark",
      services: [
        { port: 53, proto: "tcp", name: "domain" }, { port: 53, proto: "udp", name: "domain" },
        { port: 88, proto: "tcp", name: "kerberos" }, { port: 88, proto: "udp", name: "kerberos" },
        { port: 135, proto: "tcp", name: "msrpc" }, { port: 139, proto: "tcp", name: "netbios-ssn" },
        { port: 389, proto: "tcp", name: "ldap" }, { port: 445, proto: "tcp", name: "microsoft-ds" },
        { port: 464, proto: "tcp", name: "kpasswd" }, { port: 636, proto: "tcp", name: "ldaps", tls: true },
        { port: 3268, proto: "tcp", name: "globalcatLDAP" }, { port: 3389, proto: "tcp", name: "ms-wbt-server" },
      ] },
    { name: "fs01.corp.avtopark.test", ip: "10.20.10.20", zone: "corp", os: "Windows Server 2019", role: "fayl serveri", owner: "avtopark",
      services: [{ port: 135, proto: "tcp", name: "msrpc" }, { port: 445, proto: "tcp", name: "microsoft-ds" }, { port: 3389, proto: "tcp", name: "ms-wbt-server" }] },
    { name: "ws-101.corp.avtopark.test", ip: "10.20.10.101", zone: "corp", os: "Windows 11 23H2", role: "dispetcher ish stoli", owner: "avtopark",
      services: [{ port: 135, proto: "tcp", name: "msrpc" }, { port: 445, proto: "tcp", name: "microsoft-ds" }] },
    { name: "ws-102.corp.avtopark.test", ip: "10.20.10.102", zone: "corp", os: "Windows 11 23H2", role: "buxgalteriya ish stoli", owner: "avtopark",
      services: [{ port: 135, proto: "tcp", name: "msrpc" }, { port: 445, proto: "tcp", name: "microsoft-ds" }] },
    { name: "ws-103.corp.avtopark.test", ip: "10.20.10.103", zone: "corp", os: "Windows 10 22H2", role: "IT administrator ish stoli", owner: "avtopark",
      services: [{ port: 135, proto: "tcp", name: "msrpc" }, { port: 445, proto: "tcp", name: "microsoft-ds" }, { port: 3389, proto: "tcp", name: "ms-wbt-server" }] },
    // --- server segmenti
    { name: "app01.srv.avtopark.test", ip: "10.20.20.20", zone: "servers", os: "Ubuntu 24.04", role: "telemetriya ingest (Node.js)", owner: "avtopark",
      services: [
        { port: 22, proto: "tcp", name: "ssh", product: "OpenSSH", version: "9.6p1", banner: "SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13.5" },
        { port: 3000, proto: "tcp", name: "http", product: "Node.js (Fastify)", banner: "HTTP/1.1 404 Not Found\r\ncontent-type: application/json" },
      ] },
    { name: "db01.srv.avtopark.test", ip: "10.20.20.30", zone: "servers", os: "Ubuntu 24.04", role: "PostgreSQL", owner: "avtopark",
      services: [
        { port: 22, proto: "tcp", name: "ssh", product: "OpenSSH", version: "9.6p1", banner: "SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13.5" },
        { port: 5432, proto: "tcp", name: "postgresql", product: "PostgreSQL", version: "16.4" },
      ] },
    { name: "cache01.srv.avtopark.test", ip: "10.20.20.31", zone: "servers", os: "Ubuntu 22.04", role: "Redis (parolsiz, faqat ichki tarmoq deb o'ylangan; banner = PING javobi)", owner: "avtopark",
      services: [{ port: 6379, proto: "tcp", name: "redis", product: "Redis", version: "7.0.15", banner: "+PONG" }] },
    { name: "mon01.srv.avtopark.test", ip: "10.20.20.40", zone: "servers", os: "Ubuntu 24.04", role: "monitoring", owner: "avtopark",
      services: [
        { port: 22, proto: "tcp", name: "ssh", product: "OpenSSH", version: "9.6p1" },
        { port: 161, proto: "udp", name: "snmp", product: "net-snmp", version: "5.9.4" },
        { port: 9090, proto: "tcp", name: "http", product: "Prometheus", version: "3.1.0" },
      ] },
  ];

  const PEOPLE: Person[] = [
    { name: "Dilshod Rahimov", title: "Bosh direktor", email: "d.rahimov@avtopark.test", dept: "rahbariyat", public: ["korporativ sayt", "intervyu"] },
    { name: "Nodira Yusupova", title: "Moliya direktori", email: "n.yusupova@avtopark.test", dept: "moliya", public: ["korporativ sayt"] },
    { name: "Aziz Karimov", title: "IT administrator", email: "a.karimov@avtopark.test", dept: "IT", public: ["ish e'loni (kontakt)", "texnik forum profili"] },
    { name: "Sardor Tursunov", title: "Backend dasturchi", email: "s.tursunov@avtopark.test", dept: "IT", public: ["ochiq kod repo", "konferensiya ma'ruzasi"] },
    { name: "Malika Ergasheva", title: "Dispetcher", email: "m.ergasheva@avtopark.test", dept: "operatsiyalar", public: [] },
    { name: "Bekzod Aliyev", title: "Buxgalter", email: "b.aliyev@avtopark.test", dept: "moliya", public: [] },
  ];

  // ---------------------------------------------------------------- telemetriya (himoyachi ko'radigan izlar)
  type TEvent = { t: number; time: string; source: string; kind: string; host?: string; src?: string; dst?: string; data: Record<string, unknown> };

  // ---------------------------------------------------------------- engagement: scope, RoE, vaqt oynasi, logbook
  type Action = "osint" | "dns" | "discovery" | "scan" | "web" | "auth" | "ad" | "cloud" | "host" | "emulation";
  const ACTIONS: Action[] = ["osint", "dns", "discovery", "scan", "web", "auth", "ad", "cloud", "host", "emulation"];
  /** Passiv amallar nishon tizimiga paket yubormaydi (OSINT, CT loglari, ochiq ma'lumot). */
  const PASSIVE: Action[] = ["osint"];
  type EngagementOpts = {
    client?: string;
    tester?: string;
    scope: { include: string[]; exclude?: string[] };
    window?: { start: string; end: string; hours?: [number, number]; weekdaysOnly?: boolean };
    allow?: Action[];
    rateLimit?: number; // so'rov/soniya, skanerlarga cheklov
    contacts?: { name: string; phone: string; role: string }[];
    start?: string; // soatning boshlang'ich qiymati (default window.start)
  };
  type LogEntry = { t: number; time: string; action: string; target: string; ok: boolean; note: string };

  class Engagement {
    client: string;
    tester: string;
    include: string[];
    exclude: string[];
    window: { start: number; end: number; hours?: [number, number]; weekdaysOnly: boolean };
    allow: Action[];
    rateLimit?: number;
    contacts: { name: string; phone: string; role: string }[];
    now: number;
    log: LogEntry[] = [];
    telemetry: TEvent[] = [];
    constructor(o: EngagementOpts) {
      if (!o || !o.scope || !Array.isArray(o.scope.include) || !o.scope.include.length)
        fail("engagement", "scope.include bo'sh: ruxsat berilgan nishonlarsiz engagement boshlanmaydi");
      this.client = o.client ?? ORG.name;
      this.tester = o.tester ?? "pentester";
      this.include = o.scope.include;
      this.exclude = o.scope.exclude ?? [];
      const w = o.window ?? { start: "2026-03-02 09:00", end: "2026-03-06 18:00" };
      this.window = { start: parseTime(w.start), end: parseTime(w.end), hours: w.hours, weekdaysOnly: w.weekdaysOnly ?? false };
      this.allow = o.allow ?? ACTIONS.filter((a) => a !== "emulation");
      for (const a of this.allow) if (!ACTIONS.includes(a)) fail("engagement", `noma'lum amal turi: ${a} (mumkin: ${ACTIONS.join(", ")})`);
      this.rateLimit = o.rateLimit;
      this.contacts = o.contacts ?? [];
      this.now = o.start ? parseTime(o.start) : this.window.start;
    }
    get time() {
      return fmtTime(this.now);
    }
    /** Soatni oldinga suradi (daqiqa). */
    advance(minutes: number) {
      this.now += minutes;
      return this;
    }
    /** Soatni aniq vaqtga qo'yadi ("2026-03-03 10:00"). */
    at(time: string) {
      this.now = parseTime(time);
      return this;
    }
    /** Nishon (IP, CIDR, domen, URL yoki "cloud:<id>", "ad:<domen>", "user:<email>") scope ichidami. Sababi bilan. */
    inScope(target: string): { ok: boolean; reason: string; resolved?: string } {
      const t = target.trim();
      // URL -> host
      const url = /^[a-z]+:\/\/([^/:]+)/i.exec(t);
      const bare = url ? url[1] : t;
      const prefixed = /^(cloud|ad|user|repo):(.+)$/.exec(bare);
      if (prefixed) {
        const hit = this.include.find((p) => p === bare);
        const ex = this.exclude.find((p) => p === bare);
        if (ex) return { ok: false, reason: `${bare} exclude ro'yxatida` };
        return hit ? { ok: true, reason: `${bare} include ro'yxatida` } : { ok: false, reason: `${bare} scope'da yo'q` };
      }
      if (bare.includes("/") && !url) {
        // CIDR: butun blok include ichida va exclude bilan kesishmasligi kerak
        const c = cidr(bare);
        const inside = this.include.some((p) => (isIp(p.split("/")[0]) ? (() => { const s = cidr(p); return c.first >= s.first && c.last <= s.last; })() : false));
        if (!inside) return { ok: false, reason: `${bare} butunlay include bloklari ichida emas` };
        const overlap = this.exclude.find((p) => isIp(p.split("/")[0]) && (() => { const s = cidr(p); return s.first <= c.last && s.last >= c.first; })());
        if (overlap) return { ok: false, reason: `${bare} exclude'dagi ${overlap} bilan kesishadi: blokni bo'ling yoki exclude'ni chiqarib tashlang` };
        return { ok: true, reason: `${bare} include ichida` };
      }
      let ip: string | undefined;
      let name: string | undefined;
      if (isIp(bare)) ip = bare;
      else {
        name = bare.toLowerCase();
        const h = HOSTS.find((x) => x.name === name);
        ip = h ? h.publicIp ?? h.ip : undefined;
      }
      if (name) {
        const ex = this.exclude.find((p) => !isIp(p.split("/")[0]) && nameMatch(name!, p));
        if (ex) return { ok: false, reason: `${name} exclude'dagi ${ex} ga mos` };
      }
      if (ip) {
        const exIp = this.exclude.find((p) => isIp(p.split("/")[0]) && inCidr(ip!, p));
        if (exIp) return { ok: false, reason: `${ip} exclude'dagi ${exIp} ichida`, resolved: ip };
        const owner = HOSTS.find((x) => x.ip === ip || x.publicIp === ip);
        if (owner && owner.owner === "third-party")
          return { ok: false, reason: `${name ?? ip} -> ${ip} uchinchi tomonga tegishli (${owner.role}); mijozning nomi bo'lsa ham, uni sinash uchun egasining ruxsati kerak`, resolved: ip };
      }
      const byName = name ? this.include.find((p) => !isIp(p.split("/")[0]) && nameMatch(name!, p)) : undefined;
      const byIp = ip ? this.include.find((p) => isIp(p.split("/")[0]) && inCidr(ip!, p)) : undefined;
      if (byName || byIp) return { ok: true, reason: `${name ?? ip} include'dagi ${byName ?? byIp} ga mos`, resolved: ip };
      return { ok: false, reason: `${name ?? ip} scope'da yo'q`, resolved: ip };
    }
    /** Vaqt oynasi tekshiruvi. */
    inWindow(): { ok: boolean; reason: string } {
      const t = this.now;
      if (t < this.window.start) return { ok: false, reason: `${fmtTime(t)}: test oynasi hali boshlanmagan (${fmtTime(this.window.start)})` };
      if (t > this.window.end) return { ok: false, reason: `${fmtTime(t)}: test oynasi tugagan (${fmtTime(this.window.end)})` };
      if (this.window.weekdaysOnly && [0, 6].includes(weekday(t))) return { ok: false, reason: `${fmtTime(t)}: dam olish kuni, RoE faqat ish kunlari` };
      if (this.window.hours) {
        const h = new Date(t * MIN).getUTCHours();
        const [a, b] = this.window.hours;
        if (h < a || h >= b) return { ok: false, reason: `${fmtTime(t)}: ruxsat berilgan soatlar ${a}:00-${b}:00` };
      }
      return { ok: true, reason: "oyna ichida" };
    }
    /**
     * Har bir laboratoriya amali shu yerdan o'tadi: amal turi ruxsat etilganmi, nishon scope'dami, vaqt oynasidami.
     * Rad etilsa logbook'ga yoziladi va xato tashlanadi ("RAD ETILDI: ..."). Passiv OSINT uchun vaqt oynasi tekshirilmaydi.
     */
    authorize(action: Action, target: string, note = "") {
      const deny = (why: string): never => {
        this.log.push({ t: this.now, time: this.time, action, target, ok: false, note: why });
        throw new Error(`RAD ETILDI (${action} ${target}): ${why}`);
      };
      if (!this.allow.includes(action)) deny(`"${action}" amali RoE'da ruxsat etilmagan (ruxsat: ${this.allow.join(", ")})`);
      if (!PASSIVE.includes(action)) {
        const w = this.inWindow();
        if (!w.ok) deny(w.reason);
      }
      const s = this.inScope(target);
      if (!s.ok) deny(s.reason);
      this.log.push({ t: this.now, time: this.time, action, target, ok: true, note });
      return s;
    }
    /** Rad etishni xato o'rniga natija sifatida qaytaradi: { ok, reason }. */
    tryAuthorize(action: Action, target: string, note = "") {
      try {
        this.authorize(action, target, note);
        return { ok: true, reason: "ruxsat" };
      } catch (e) {
        return { ok: false, reason: String((e as Error).message) };
      }
    }
    /** Himoyachi tomonida hodisa yozadi (laboratoriya modullari chaqiradi). */
    emit(ev: Omit<TEvent, "t" | "time">) {
      const e: TEvent = { t: this.now, time: this.time, ...ev };
      this.telemetry.push(e);
      return e;
    }
    /** RoE xulosasi (matn). */
    roe() {
      const lines = [
        `Mijoz:      ${this.client}`,
        `Tester:     ${this.tester}`,
        `Scope:      ${this.include.join(", ")}`,
        `Exclude:    ${this.exclude.length ? this.exclude.join(", ") : "-"}`,
        `Oyna:       ${fmtTime(this.window.start)} - ${fmtTime(this.window.end)}${this.window.hours ? `, soat ${this.window.hours[0]}:00-${this.window.hours[1]}:00` : ""}${this.window.weekdaysOnly ? ", faqat ish kunlari" : ""}`,
        `Amallar:    ${this.allow.join(", ")}`,
        `Tezlik:     ${this.rateLimit ? `${this.rateLimit} so'rov/s gacha` : "cheklanmagan"}`,
      ];
      for (const c of this.contacts) lines.push(`Aloqa:      ${c.role}: ${c.name}, ${c.phone}`);
      console.log(lines.join("\n"));
    }
    /** Logbook'ni jadval qilib chop etadi. */
    printLog(last?: number) {
      const rows = (last ? this.log.slice(-last) : this.log).map((l) => ({ vaqt: l.time, amal: l.action, nishon: l.target, natija: l.ok ? "ok" : "RAD", izoh: l.note }));
      table(rows, ["vaqt", "amal", "nishon", "natija", "izoh"]);
    }
    /** Telemetriyani filtrlaydi: { source, kind, host }. */
    events(filter: Partial<Pick<TEvent, "source" | "kind" | "host">> = {}) {
      return this.telemetry.filter((e) => (!filter.source || e.source === filter.source) && (!filter.kind || e.kind === filter.kind) && (!filter.host || e.host === filter.host));
    }
  }

  // ---------------------------------------------------------------- lab: dunyo + engagement + modullar
  // Qismlar o'z modullarini `INSTALL.push((lab) => { lab.net = ...; })` bilan ulaydi. pt.lab() har chaqiruvda yangi,
  // mustaqil dunyo nusxasini yaratadi (bir blokdagi o'zgarish boshqasiga o'tmaydi).
  type Lab = {
    org: typeof ORG;
    hosts: Host[];
    people: Person[];
    eng: Engagement;
    seed: number;
    host(nameOrIp: string): Host | undefined;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    [k: string]: any;
  };
  const INSTALL: ((lab: Lab) => void)[] = [];
  const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

  /**
   * Laboratoriya dunyosini ochadi. Default engagement: butun Avtopark scope'i (avtopark.test, tashqi va ichki
   * tarmoq, cloud akkaunt, AD domeni), 2026-03-02 09:00 - 2026-03-06 18:00, emulation'dan boshqa barcha amallar.
   * O'z RoE'ingizni berish uchun: pt.lab({ engagement: { scope: { include: [...] }, ... } }).
   */
  function lab(opts: { engagement?: EngagementOpts; seed?: number } = {}): Lab {
    const eng = new Engagement(
      opts.engagement ?? {
        scope: {
          include: [ORG.domain, `*.${ORG.domain}`, ...ORG.externalRanges, ...ORG.internalRanges, `cloud:${ORG.cloudAccount}`, `ad:${ORG.adDomain}`],
        },
      },
    );
    const L: Lab = {
      org: clone(ORG),
      hosts: clone(HOSTS),
      people: clone(PEOPLE),
      eng,
      seed: opts.seed ?? 1,
      host(q: string) {
        const k = q.toLowerCase();
        return this.hosts.find((h: Host) => h.name === k || h.ip === k || h.publicIp === k || h.name.split(".")[0] === k);
      },
    };
    for (const f of INSTALL) f(L);
    return L;
  }

  Object.assign(PT, {
    lab,
    engagement: (o: EngagementOpts) => new Engagement(o),
    Engagement,
    world: { org: ORG, hosts: HOSTS, people: PEOPLE },
    ip: { toInt: ipToInt, fromInt: intToIp, isIp, cidr, inCidr, expand, nameMatch },
    time: { parse: parseTime, format: fmtTime },
  });

  // ================================================================ 10-osint.ts
  // Razvedka va OSINT modeli (2-modul, darslar 9-17): `lab.dns` va `lab.osint`.
  //
  // Hammasi shu fayldagi o'ylab topilgan ma'lumotlar: hech qanday DNS so'rovi, HTTP yoki tashqi qidiruv yuborilmaydi.
  // Muhim farq (9-dars):
  //   - passiv (lab.osint.ct/rdap/asn/people/repos): nishon tizimiga paket bormaydi, mijoz telemetriyasida iz yo'q;
  //   - aktiv (lab.dns.*, lab.osint.fingerprint): nishon serveriga so'rov boradi va "dns"/"web" log'ida iz qoladi.
  // Ikkalasi ham engagement scope'idan tashqarida rad etiladi.
  //
  //   const lab = pt.lab();
  //   lab.osint.ct("avtopark.test");                       // passiv: sertifikatlardan nomlar
  //   lab.dns.bruteforce("avtopark.test");                 // aktiv: DNS so'rovlari
  //   lab.dns.resolve("status.avtopark.test", "A");        // CNAME zanjiri
  //   lab.osint.printAssets();                             // yig'ilgan inventar

  const reconPart = (() => {
    type RType = "A" | "AAAA" | "CNAME" | "MX" | "NS" | "TXT" | "SOA" | "SRV" | "PTR";
    type Rcode = "NOERROR" | "NXDOMAIN" | "REFUSED"; // RFC 1035 4.1.1 (REFUSED = 5, NXDOMAIN = 3)
    type Rec = { name: string; type: RType; ttl: number; data: string };
    type Answer = { name: string; type: RType; server: string; rcode: Rcode; answers: Rec[] };
    type Severity = "critical" | "high" | "medium" | "low" | "info";
    type Finding = {
      id: string; title: string; severity: Severity; asset: string; category: string; evidence: string[];
      impact: string; recommendation: string; attack?: string[]; refs?: string[];
    };

    // Model manzillari: pentester qaysi manbadan so'rov yuboradi (telemetriyadagi src).
    const SRC_EXT = "203.0.113.66";
    const SRC_INT = "10.20.10.200";

    // ---------------------------------------------------------------- DNS zonalari
    const rr = (name: string, type: RType, data: string, ttl = 3600): Rec => ({ name, type, ttl, data });
    // Tashqi (ochiq) zona. Yozuv formatlari: RFC 1035 (A, CNAME, MX, NS, SOA, PTR, TXT), RFC 3596 (AAAA),
    // RFC 7208 (SPF), RFC 7489 (DMARC). IPv6 2001:db8::/32 hujjatlar uchun ajratilgan (RFC 3849).
    const PUBLIC_ZONE: Rec[] = [
      rr("avtopark.test", "SOA", "ns1.avtopark.test hostmaster.avtopark.test 2026022001 7200 3600 1209600 3600"),
      rr("avtopark.test", "NS", "ns1.avtopark.test"),
      rr("avtopark.test", "A", "198.51.100.10"),
      rr("avtopark.test", "MX", "10 mail.avtopark.test"),
      rr("avtopark.test", "TXT", "v=spf1 ip4:198.51.100.20 include:_spf.statushost.test ~all"),
      rr("avtopark.test", "TXT", "pageship-domain-verification=9f2c41d7a0b3"),
      rr("_dmarc.avtopark.test", "TXT", "v=DMARC1; p=none; rua=mailto:dmarc@avtopark.test"),
      rr("www.avtopark.test", "A", "198.51.100.10"),
      rr("www.avtopark.test", "AAAA", "2001:db8:20::10"),
      rr("api.avtopark.test", "A", "198.51.100.11"),
      rr("api.avtopark.test", "AAAA", "2001:db8:20::11"),
      rr("mail.avtopark.test", "A", "198.51.100.20"),
      rr("mail.avtopark.test", "AAAA", "2001:db8:20::20"),
      rr("vpn.avtopark.test", "A", "198.51.100.30"),
      rr("dev-panel.avtopark.test", "A", "198.51.100.40", 300),
      rr("dev-panel.avtopark.test", "AAAA", "2001:db8:20::40", 300),
      rr("ns1.avtopark.test", "A", "198.51.100.53"),
      rr("status.avtopark.test", "CNAME", "avtopark.statushost.test", 300),
      rr("cdn.avtopark.test", "CNAME", "avtopark.cdnwave.test", 300),
      // "Dangling" CNAME: SaaS'dagi sayt o'chirilgan, DNS yozuvi esa qolgan.
      rr("promo.avtopark.test", "CNAME", "avtopark-promo.pageship.test", 300),
    ];
    // Provayderlar zonasidagi nomlar (CNAME zanjirini yakunlash uchun). pageship.test'da promo yozuvi yo'q.
    const PROVIDER_ZONE: Rec[] = [
      rr("avtopark.statushost.test", "A", "203.0.113.80", 60),
      rr("avtopark.cdnwave.test", "A", "203.0.113.120", 60),
    ];
    // Ichki zonalar (faqat ichki DNS server, ya'ni domain controller biladi). SRV: "priority weight port target" (RFC 2782);
    // _ldap/_kerberos/_kpasswd/_gc yozuvlari Active Directory ro'yxatga oladigan nomlar.
    const INTERNAL_ZONE: Rec[] = [
      rr("corp.avtopark.test", "SOA", "dc01.corp.avtopark.test hostmaster.corp.avtopark.test 412 900 600 86400 3600"),
      rr("corp.avtopark.test", "NS", "dc01.corp.avtopark.test"),
      rr("_ldap._tcp.corp.avtopark.test", "SRV", "0 100 389 dc01.corp.avtopark.test", 600),
      rr("_kerberos._tcp.corp.avtopark.test", "SRV", "0 100 88 dc01.corp.avtopark.test", 600),
      rr("_kpasswd._tcp.corp.avtopark.test", "SRV", "0 100 464 dc01.corp.avtopark.test", 600),
      rr("_gc._tcp.corp.avtopark.test", "SRV", "0 100 3268 dc01.corp.avtopark.test", 600),
      ...HOSTS.filter((h) => h.name.endsWith(".corp.avtopark.test")).map((h) => rr(h.name, "A", h.ip, 1200)),
      rr("srv.avtopark.test", "SOA", "dc01.corp.avtopark.test hostmaster.corp.avtopark.test 98 900 600 86400 3600"),
      rr("srv.avtopark.test", "NS", "dc01.corp.avtopark.test"),
      ...HOSTS.filter((h) => h.name.endsWith(".srv.avtopark.test")).map((h) => rr(h.name, "A", h.ip, 1200)),
    ];
    const INTERNAL_APEXES = ["corp.avtopark.test", "srv.avtopark.test"];

    /** O'quv uchun kichik subdomain so'zlari ro'yxati (lab.dns.bruteforce). */
    const WORDLIST = [
      "www", "api", "mail", "smtp", "imap", "webmail", "vpn", "remote", "ns1", "ns2", "dev", "dev-panel", "test", "staging",
      "old", "old-staging", "admin", "panel", "portal", "status", "cdn", "static", "assets", "img", "blog", "shop", "promo",
      "docs", "help", "support", "git", "ci", "jenkins", "db", "monitor", "grafana", "intranet", "sso", "auth", "m",
    ];

    const norm = (s: string) => s.trim().toLowerCase().replace(/\.$/, "");
    const under = (name: string, apex: string) => name === apex || name.endsWith("." + apex);
    const internalApex = (name: string) => INTERNAL_APEXES.find((a) => under(name, a));
    const zoneApex = (name: string) => internalApex(name) ?? (under(name, "avtopark.test") ? "avtopark.test" : undefined);

    /** IPv4 -> "d.c.b.a.in-addr.arpa" (RFC 1035 3.5). */
    const arpa = (ip: string) => `${ip.split(".").reverse().join(".")}.in-addr.arpa`;

    // ---------------------------------------------------------------- Certificate Transparency
    // Maydonlar CT qidiruv xizmatlari ko'rsatadigan ma'lumotga o'xshash (issuer, muddat, SAN ro'yxati); CA'lar o'ylab topilgan.
    type CtRaw = { id: number; issuer: string; san: string[]; notBefore: string; notAfter: string; serial: string };
    const LE = "C=UZ, O=Lab Free CA, CN=Lab Free CA R3";
    const OV = "C=UZ, O=Lab Trust, CN=Lab Trust OV TLS CA 2024";
    const ct = (id: number, issuer: string, notBefore: string, notAfter: string, ...san: string[]): CtRaw => ({
      id, issuer, san, notBefore, notAfter, serial: `04${(id * 2654435761 >>> 0).toString(16).padStart(8, "0")}`,
    });
    const CT_LOG: CtRaw[] = [
      ct(9100231, OV, "2025-06-10", "2026-06-10", "avtopark.test", "www.avtopark.test"),
      ct(9200417, LE, "2026-01-15", "2026-04-15", "api.avtopark.test"),
      ct(9200980, LE, "2026-02-01", "2026-05-02", "mail.avtopark.test"),
      ct(9104455, OV, "2025-09-01", "2026-09-01", "vpn.avtopark.test"),
      ct(9201502, LE, "2026-02-12", "2026-05-13", "dev-panel.avtopark.test"),
      ct(8801120, LE, "2025-03-04", "2025-06-02", "staging.avtopark.test", "api-staging.avtopark.test"),
      ct(8900344, LE, "2025-07-19", "2025-10-17", "old-staging.avtopark.test"),
      ct(9150077, LE, "2026-01-05", "2026-04-05", "status.avtopark.test"),
      ct(9150078, LE, "2026-01-05", "2026-04-05", "cdn.avtopark.test"),
      ct(8702219, LE, "2025-01-20", "2025-04-20", "promo.avtopark.test"),
      ct(9160903, OV, "2025-11-11", "2026-11-11", "*.avtopark.test", "avtopark.test"),
      // Ichki nom ochiq logga tushib qolgan: ichki xizmatga ommaviy CA'dan sertifikat olingan.
      ct(9202231, LE, "2026-02-20", "2026-05-21", "mon01.srv.avtopark.test"),
    ];

    // ---------------------------------------------------------------- RDAP (RFC 9083 maydon nomlari) va IP bloklar
    const NETS = [
      { cidr: "198.51.100.0/26", handle: "NET-LAB-198-51-100-0", name: "AVTOPARK-EXT", org: ORG.name, asn: ORG.asn, owner: "avtopark" },
      { cidr: "203.0.113.64/27", handle: "NET-LAB-203-0-113-64", name: "STATUSHOST-EDGE", org: "StatusHost (SaaS provayder)", asn: 64513, owner: "third-party" },
      { cidr: "203.0.113.96/27", handle: "NET-LAB-203-0-113-96", name: "CDNWAVE-EDGE", org: "CDNWave (CDN provayder)", asn: 64514, owner: "third-party" },
    ];
    const AS_NAMES: Record<number, string> = { 64512: "AVTOPARK-AS", 64513: "STATUSHOST-AS", 64514: "CDNWAVE-AS" };
    const vcard = (fn: string) => ["vcard", [["version", {}, "text", "4.0"], ["fn", {}, "text", fn]]];
    const entity = (role: string, fn: string) => ({ objectClassName: "entity", roles: [role], vcardArray: vcard(fn) });

    // ---------------------------------------------------------------- odamlar va email
    // Ochiq manbada haqiqatan ko'rinib turgan manzillar (hammasi ham e'lon qilinmagan).
    const PUBLISHED_EMAILS = [
      { email: "info@avtopark.test", source: "korporativ sayt" },
      { email: "d.rahimov@avtopark.test", source: "intervyu" },
      { email: "a.karimov@avtopark.test", source: "ish e'loni (kontakt)" },
      { email: "s.tursunov@avtopark.test", source: "ochiq kod repo (commit muallifi)" },
    ];
    const ROLE_BOXES = ["info", "support", "hr", "admin", "sales", "security", "dmarc", "hostmaster", "noreply"];

    // ---------------------------------------------------------------- ochiq repo (o'ylab topilgan hosting code.test)
    type Commit = { sha: string; author: string; email: string; date: string; message: string; files: { path: string; content: string }[] };
    type Repo = { name: string; url: string; visibility: "public"; commits: Commit[] };
    // Kalitlar AWS hujjatlaridagi namuna qiymatlar (hech qayerda ishlamaydi).
    const REPOS: Repo[] = [
      {
        name: "avtopark/fleet-tools",
        url: "https://code.test/avtopark/fleet-tools",
        visibility: "public",
        commits: [
          { sha: "1f4c9a2", author: "Sardor Tursunov", email: "s.tursunov@avtopark.test", date: "2025-11-03", message: "boshlang'ich struktura",
            files: [
              { path: ".env.example", content: "API_KEY=changeme\nDB_PASSWORD=<parolni-yozing>\nDB_HOST=db01.srv.avtopark.test\n" },
              { path: "package-lock.json", content: '{ "integrity": "sha512-q8vZ3nB0yTgk1Lw7RkXcV2mJd9FhPa5sQeUo4iNzHtYrWbC6lKxE0uMfGjD2pSaV7hTnQ3wLrOiXcZyBdAe1g==" }\n' },
            ] },
          { sha: "7be03d5", author: "Sardor Tursunov", email: "s.tursunov@avtopark.test", date: "2026-01-22", message: "zaxira skripti: S3 ga yuklash",
            files: [
              { path: "scripts/backup.env", content: "AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE\nAWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY\nBUCKET=avtopark-backups\n" },
            ] },
          { sha: "c92a6f1", author: "Sardor Tursunov", email: "s.tursunov@avtopark.test", date: "2026-01-23", message: "kalitni repodan olib tashlash",
            files: [{ path: "scripts/backup.env", content: "AWS_ACCESS_KEY_ID=\nAWS_SECRET_ACCESS_KEY=\nBUCKET=avtopark-backups\n" }] },
        ],
      },
    ];

    // ---------------------------------------------------------------- sir qidirish
    /** Shannon entropiyasi, bit/belgi: H = -sum(p_i * log2 p_i). */
    function entropy(s: string): number {
      if (!s.length) return 0;
      const count = new Map<string, number>();
      for (const c of s) count.set(c, (count.get(c) ?? 0) + 1);
      let h = 0;
      for (const n of count.values()) {
        const p = n / s.length;
        h -= p * Math.log2(p);
      }
      return r3(h);
    }
    type SecretRule = { id: string; regex: RegExp; group?: number; minEntropy?: number; minLength?: number };
    type SecretHit = { rule: string; line: number; match: string; value: string; entropy: number; likelyFalsePositive: boolean; reason: string };
    // aws-access-key-id: gitleaks "aws-access-token" qoidasi (github.com/gitleaks/gitleaks, config/gitleaks.toml).
    // Entropiya chegaralari (base64 > 4.5, hex > 3.0, uzunlik >= 20): truffleHog v2 (truffleHog/truffleHog.py).
    const SECRET_RULES: SecretRule[] = [
      { id: "aws-access-key-id", regex: /\b((?:A3T[A-Z0-9]|AKIA|ASIA|ABIA|ACCA)[A-Z2-7]{16})\b/g, group: 1 },
      { id: "private-key", regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----/g },
      { id: "secret-assignment", regex: /(?:secret|token|password|passwd|api[_-]?key)[\w-]*["']?[ \t]*[:=][ \t]*["']?([^\s"',;]{6,})/gi, group: 1 },
      { id: "high-entropy-base64", regex: /[A-Za-z0-9+/=]{20,}/g, minEntropy: 4.5 },
      { id: "high-entropy-hex", regex: /\b[0-9a-fA-F]{20,}\b/g, minEntropy: 3 },
    ];
    /**
     * Matndan sirga o'xshash qiymatlarni topadi (regex + entropiya). `match` niqoblangan, `value` to'liq qiymat
     * (faqat o'quv ma'lumoti). O'z qoidalaringiz: { rules: [...] }. Bitta qiymat uchun birinchi mos qoida olinadi.
     */
    function secretScan(text: string, opts: { rules?: SecretRule[] } = {}): SecretHit[] {
      const hits: SecretHit[] = [];
      const seen: { line: number; value: string }[] = [];
      text.split("\n").forEach((line, i) => {
        for (const rule of opts.rules ?? SECRET_RULES) {
          const re = new RegExp(rule.regex.source, rule.regex.flags.includes("g") ? rule.regex.flags : rule.regex.flags + "g");
          for (const m of line.matchAll(re)) {
            const value = m[rule.group ?? 0];
            if (!value || (rule.minLength && value.length < rule.minLength)) continue;
            if (seen.some((s) => s.line === i + 1 && (s.value.includes(value) || value.includes(s.value)))) continue;
            const e = entropy(value);
            if (rule.minEntropy !== undefined && e <= rule.minEntropy) continue;
            let reason = `"${rule.id}" qoidasiga mos`;
            let fp = false;
            if (/changeme|^<.*>$|^your[-_]|^x{4,}$|placeholder/i.test(value)) {
              fp = true;
              reason = "namuna (placeholder) qiymat, haqiqiy sir emas";
            } else if (/integrity|sha(1|256|384|512)-/.test(line) && rule.id.startsWith("high-entropy")) {
              fp = true;
              reason = "paket yaxlitlik hash'i: entropiyasi yuqori, lekin sir emas";
            }
            seen.push({ line: i + 1, value });
            const match = value.length > 8 && rule.id !== "private-key" ? `${value.slice(0, 4)}...${value.slice(-4)}` : value;
            hits.push({ rule: rule.id, line: i + 1, match, value, entropy: e, likelyFalsePositive: fp, reason });
          }
        }
      });
      return hits;
    }

    // ---------------------------------------------------------------- texnologiya aniqlash
    type HttpResponse = { status: number; headers: Record<string, string>; cookies: string[]; html: string };
    type Signature = { tech: string; category: string; where: "header" | "cookie" | "html"; key?: string; pattern: RegExp; weight: number };
    type Tech = { name: string; category: string; version?: string; confidence: number; evidence: string[] };
    const sig = (tech: string, category: string, where: Signature["where"], pattern: RegExp, weight: number, key?: string): Signature =>
      ({ tech, category, where, pattern, weight, key });
    // Ishonch og'irliklari modelniki (standart emas). Qavs guruhi bo'lsa, u versiya deb olinadi.
    const SIGNATURES: Signature[] = [
      sig("nginx", "web server", "header", /^nginx(?:\/([\d.]+))?/i, 0.9, "server"),
      sig("Ubuntu", "operatsion tizim", "header", /\(Ubuntu\)/, 0.6, "server"),
      sig("Fastify", "backend framework", "header", /^Fastify/i, 0.8, "x-powered-by"),
      sig("Node.js", "runtime", "header", /^Fastify|^Express/i, 0.7, "x-powered-by"),
      sig("Next.js", "frontend framework", "header", /^Next\.js/i, 0.9, "x-powered-by"),
      sig("Next.js", "frontend framework", "html", /\/_next\/static\//, 0.8),
      sig("React", "frontend kutubxona", "html", /data-reactroot|\/_next\/static\//, 0.6),
      sig("WordPress", "CMS", "html", /\/wp-content\/|name="generator" content="WordPress ?([\d.]+)?"/, 0.9),
      sig("TunnelGate SSL VPN", "VPN shlyuz", "header", /^tg-httpd/, 0.8, "server"),
      sig("TunnelGate SSL VPN", "VPN shlyuz", "html", /TunnelGate SSL VPN ([\d.]+)/, 0.7),
      sig("FleetPanel", "admin panel", "header", /^FleetPanel\/([\d.]+)/, 0.9, "server"),
      sig("FleetPanel", "admin panel", "cookie", /^fp_session$/, 0.6),
      sig("Prometheus", "monitoring", "html", /<title>Prometheus/, 0.9),
    ];
    const resp = (status: number, headers: Record<string, string>, html = "", cookies: string[] = []): HttpResponse => ({ status, headers, cookies, html });
    // Har host'ning model javobi (kalit: "host:port"). Banner'lar HOSTS bilan mos.
    const HTTP: Record<string, HttpResponse> = {
      "www.avtopark.test:80": resp(301, { server: "nginx/1.24.0 (Ubuntu)", location: "https://www.avtopark.test/" }),
      "www.avtopark.test:443": resp(200, { server: "nginx/1.24.0 (Ubuntu)", "x-powered-by": "Next.js", "content-type": "text/html; charset=utf-8" },
        '<html><head><title>Avtopark MChJ</title></head><body><div id="__next" data-reactroot></div><script src="/_next/static/chunks/main.js"></script></body></html>'),
      "api.avtopark.test:443": resp(404, { server: "nginx", "x-powered-by": "Fastify", "content-type": "application/json" }, '{"message":"Route GET:/ not found","statusCode":404}'),
      "vpn.avtopark.test:443": resp(302, { server: "tg-httpd", location: "/remote/login" }, "<!-- TunnelGate SSL VPN 7.2.4 -->", ["tg_lang=uz; Secure"]),
      "dev-panel.avtopark.test:8443": resp(200, { server: "FleetPanel/2.3.1", "content-type": "text/html" },
        "<html><head><title>FleetPanel - Kirish</title></head><body><form action=\"/login\"></form></body></html>", ["fp_session=9a1c; Path=/"]),
      "app01.srv.avtopark.test:3000": resp(404, { "content-type": "application/json", "x-powered-by": "Fastify" }, '{"statusCode":404}'),
      "mon01.srv.avtopark.test:9090": resp(200, { "content-type": "text/html" }, "<html><head><title>Prometheus Time Series Collection and Processing Server</title></head></html>"),
    };
    /** HTTP javobiga imzolarni qo'llaydi. Ishonch: 1 - (1 - w1)(1 - w2)... (mustaqil dalillar faraz qilinadi). */
    function detect(response: HttpResponse, signatures: Signature[] = SIGNATURES): Tech[] {
      const found = new Map<string, { t: Tech; miss: number }>();
      for (const s of signatures) {
        const values =
          s.where === "header" ? [response.headers[(s.key ?? "server").toLowerCase()] ?? ""]
          : s.where === "cookie" ? response.cookies.map((c) => c.split("=")[0])
          : [response.html];
        for (const v of values) {
          const m = new RegExp(s.pattern.source, s.pattern.flags.replace("g", "")).exec(v);
          if (!v || !m) continue;
          const cur = found.get(s.tech) ?? { t: { name: s.tech, category: s.category, confidence: 0, evidence: [] as string[] }, miss: 1 };
          cur.miss *= 1 - s.weight;
          cur.t.confidence = r3(1 - cur.miss);
          if (m[1]) cur.t.version = m[1];
          cur.t.evidence.push(`${s.where}${s.where === "header" ? ` ${s.key}` : ""}: ${m[0]}`);
          found.set(s.tech, cur);
          break;
        }
      }
      return [...found.values()].map((x) => x.t).sort((a, b) => b.confidence - a.confidence);
    }

    // ---------------------------------------------------------------- lab modullari
    function install(lab: Lab) {
      const eng = lab.eng;
      // Sessiyada aniqlangan narsalar: assets() va findings() shunga qaraydi.
      const seen = new Map<string, Rec>(); // DNS yozuvlari
      const missing = new Set<string>(); // NXDOMAIN bo'lgan nomlar
      const ctSeen = new Set<string>();
      const leaks: string[] = [];
      let axfrOpen: string | undefined;
      const web = new Map<string, Tech[]>();

      const remember = (r: Rec) => seen.set(`${r.name} ${r.type} ${r.data}`, r);
      const recordsOf = (name: string) => [...seen.values()].filter((r) => r.name === name);

      /** Qaysi serverdan so'ralayotgani: ns1 (tashqi, default) yoki dc01 (ichki). */
      function pickServer(server = "ns1.avtopark.test") {
        const h = lab.host(server);
        const name = h?.name ?? norm(server);
        const internal = name === "dc01.corp.avtopark.test";
        if (!internal && name !== "ns1.avtopark.test") fail("dns", `${server} DNS server emas (ns1.avtopark.test yoki dc01.corp.avtopark.test)`);
        return { name, internal, src: internal ? SRC_INT : SRC_EXT, zone: internal ? [...INTERNAL_ZONE, ...PUBLIC_ZONE] : PUBLIC_ZONE };
      }
      /** Nom scope'da bo'lsa o'zi, uchinchi tomonga CNAME bo'lsa zonaning o'zi tekshiriladi (so'rov bizning DNS'ga boradi). */
      function authorizeName(name: string, note: string) {
        const apex = zoneApex(name);
        const third = lab.hosts.some((h: Host) => h.name === name && h.owner === "third-party");
        const excluded = eng.exclude.some((p) => !isIp(p.split("/")[0]) && nameMatch(name, p));
        const target = third && !excluded && apex ? apex : name;
        eng.authorize("dns", target, note);
      }
      function query(srv: ReturnType<typeof pickServer>, name: string, type: RType): Answer {
        const all = [...srv.zone, ...PROVIDER_ZONE];
        const answers: Rec[] = [];
        let cur = name;
        // CNAME zanjiri (RFC 1034 3.6.2)
        for (let i = 0; i < 8; i++) {
          const cname = all.find((r) => r.name === cur && r.type === "CNAME");
          if (!cname || type === "CNAME") break;
          answers.push(cname);
          cur = cname.data;
        }
        answers.push(...all.filter((r) => r.name === cur && r.type === type));
        // Nom mavjud (yoki ostida nomlar bor), lekin bu turdagi yozuv yo'q: NOERROR + bo'sh javob (RFC 2308 NODATA).
        const exists = all.some((r) => under(r.name, cur));
        const rcode: Rcode = exists ? "NOERROR" : "NXDOMAIN";
        eng.emit({ source: "dns", kind: "query", host: srv.name, src: srv.src, data: { qname: name, qtype: type, rcode } });
        for (const r of answers) remember(r);
        if (!exists && cur === name) missing.add(name);
        if (!exists && cur !== name) missing.add(cur);
        return { name, type, server: srv.name, rcode, answers: answers.map((r) => ({ ...r })) };
      }

      const dns = {
        wordlist: [...WORDLIST],
        /**
         * Bitta DNS so'rovi: resolve("www.avtopark.test", "A"). Ichki zona (corp./srv.) faqat
         * { server: "dc01.corp.avtopark.test" } orqali ko'rinadi.
         */
        resolve(name: string, type: RType = "A", opts: { server?: string } = {}): Answer {
          const srv = pickServer(opts.server);
          const n = norm(name);
          authorizeName(n, `${type} so'rovi`);
          if (srv.internal) eng.authorize("dns", srv.name, "ichki DNS serverga so'rov");
          eng.advance(0.02);
          return query(srv, n, type);
        },
        /** PTR so'rovi: IP -> nom. Uchinchi tomon IP'lari rad etiladi. */
        reverse(ip: string, opts: { server?: string } = {}): Answer {
          if (!isIp(ip)) fail("dns.reverse", `IPv4 manzil kerak: ${ip}`);
          const srv = pickServer(opts.server);
          eng.authorize("dns", ip, "PTR so'rovi");
          if (srv.internal) eng.authorize("dns", srv.name, "ichki DNS serverga so'rov");
          eng.advance(0.02);
          const name = arpa(ip);
          const h = lab.hosts.find((x: Host) => x.publicIp === ip || (srv.internal && x.ip === ip && internalApex(x.name)));
          const answers = h ? [rr(name, "PTR", h.name)] : [];
          const rcode: Rcode = h ? "NOERROR" : "NXDOMAIN";
          eng.emit({ source: "dns", kind: "query", host: srv.name, src: srv.src, data: { qname: name, qtype: "PTR", rcode } });
          if (h) remember(rr(h.name, "A", ip));
          return { name, type: "PTR", server: srv.name, rcode, answers };
        },
        /** Zona transferi (AXFR, RFC 5936). ns1 rad etadi; ichki dc01 hammaga ruxsat beradi (noto'g'ri sozlama). */
        axfr(server: string, zone: string): { server: string; zone: string; rcode: Rcode; records: Rec[] } {
          const srv = pickServer(server);
          const z = norm(zone);
          eng.authorize("dns", srv.name, `AXFR ${z}`);
          eng.authorize("dns", z, "AXFR");
          eng.advance(0.1);
          const allowed = srv.internal && INTERNAL_APEXES.includes(z);
          const records = allowed ? INTERNAL_ZONE.filter((r) => under(r.name, z)).map((r) => ({ ...r })) : [];
          const rcode: Rcode = allowed ? "NOERROR" : "REFUSED";
          eng.emit({ source: "dns", kind: "axfr", host: srv.name, src: srv.src, data: { zone: z, rcode, records: records.length } });
          if (allowed) {
            axfrOpen = srv.name;
            records.forEach(remember);
          }
          return { server: srv.name, zone: z, rcode, records };
        },
        /**
         * Subdomain'larni so'zlar ro'yxati bilan qidirish. Avval tasodifiy nom bilan wildcard DNS tekshiriladi.
         * Tezlik: engagement rateLimit (bo'lmasa 20 so'rov/s); har so'rov dns telemetriyasida.
         */
        bruteforce(domain: string, wordlist: string[] = WORDLIST, opts: { server?: string } = {}) {
          const srv = pickServer(opts.server);
          const d = norm(domain);
          eng.authorize("dns", d, `bruteforce, ${wordlist.length} so'z`);
          if (srv.internal) eng.authorize("dns", srv.name, "ichki DNS serverga so'rov");
          if (wordlist.length > 5000) fail("dns.bruteforce", "laboratoriyada ro'yxat 5000 so'zdan oshmaydi");
          const rate = eng.rateLimit ?? 20;
          const step = 1 / rate / 60;
          const random = prng(lab.seed);
          const probe = `x${Math.floor(random() * 1e9).toString(36)}.${d}`;
          eng.advance(step);
          const wildcard = query(srv, probe, "A").rcode === "NOERROR";
          missing.delete(probe);
          const found: { name: string; type: RType; data: string }[] = [];
          let skipped = 0;
          for (const w of wordlist) {
            const name = `${norm(w)}.${d}`;
            if (eng.exclude.some((p) => !isIp(p.split("/")[0]) && nameMatch(name, p))) {
              skipped++;
              continue;
            }
            eng.advance(step);
            const a = query(srv, name, "A");
            const first = a.answers[0];
            if (first) found.push({ name, type: first.type, data: first.data });
          }
          const queries = wordlist.length - skipped + 1;
          return { domain: d, queries, skipped, wildcard, durationSec: r3(queries / rate), found };
        },
        /**
         * Zona fayli (server egasi ko'radigan to'liq ro'yxat): so'rov yubormaydi, darslik va tekshiruv uchun etalon.
         * Pentester ko'rgani esa lab.dns.discovered() da.
         */
        records(zone = "avtopark.test"): Rec[] {
          const z = norm(zone);
          const src = INTERNAL_APEXES.includes(z) ? INTERNAL_ZONE : PUBLIC_ZONE;
          return src.filter((r) => under(r.name, z)).map((r) => ({ ...r }));
        },
        /** Shu sessiyada so'rovlar orqali ko'rilgan yozuvlar. */
        discovered: (): Rec[] => [...seen.values()].map((r) => ({ ...r })),
        /** Javob yoki yozuvlar ro'yxatini jadval qilib chiqaradi. */
        print(result: Answer | Rec[]) {
          const rows = Array.isArray(result) ? result : result.answers;
          if (!Array.isArray(result)) console.log(`; ${result.name} ${result.type} @${result.server} -> ${result.rcode}`);
          table(rows.map((r) => ({ nom: r.name, ttl: r.ttl, tur: r.type, qiymat: r.data })), ["nom", "ttl", "tur", "qiymat"]);
        },
      };

      // Passiv amallar: uchinchi tomon ochiq bazalaridan o'qiladi, mijozga paket bormaydi.
      const passive = (target: string, note: string) => eng.authorize("osint", target, note);

      const osint = {
        /** CT logidagi sertifikatlar (passiv). { includeExpired: false } muddati o'tganlarni tashlaydi. */
        ct(domain: string, opts: { includeExpired?: boolean } = {}) {
          const d = norm(domain);
          passive(d, "CT log qidiruvi");
          eng.advance(1);
          const out = CT_LOG.filter((c) => c.san.some((n) => under(n.replace(/^\*\./, ""), d))).map((c) => ({
            id: c.id,
            issuer: c.issuer,
            commonName: c.san[0],
            san: [...c.san],
            notBefore: c.notBefore,
            notAfter: c.notAfter,
            serial: c.serial,
            expired: parseTime(c.notAfter) < eng.now,
          }));
          const res = out.filter((c) => opts.includeExpired !== false || !c.expired).sort((a, b) => a.notBefore.localeCompare(b.notBefore));
          for (const c of res) for (const n of c.san) if (under(n.replace(/^\*\./, ""), d)) ctSeen.add(n);
          return res;
        },
        /** CT'dagi noyob nomlar (wildcard'lar ham), alifbo tartibida. */
        ctNames(domain: string): string[] {
          const d = norm(domain);
          return [...new Set(osint.ct(d).flatMap((c) => c.san).filter((n) => under(n.replace(/^\*\./, ""), d)))].sort();
        },
        /** RDAP obyekti (RFC 9083 uslubida): domen yoki IP bo'yicha. */
        rdap(query_: string): Record<string, unknown> {
          const q = norm(query_);
          if (isIp(q)) {
            // Ro'yxatdan o'tgan blok ma'lumoti: tadqiqot mijoz izi haqida, shuning uchun mijoz domeni bilan ruxsatlanadi.
            passive(ORG.domain, `RDAP ip ${q}`);
            eng.advance(1);
            const n = NETS.find((x) => inCidr(q, x.cidr)) ?? fail("osint.rdap", `${q} uchun modelda IP blok yo'q`);
            const c = cidr(n.cidr);
            return {
              objectClassName: "ip network", handle: n.handle, startAddress: intToIp(c.first), endAddress: intToIp(c.last),
              ipVersion: "v4", name: n.name, type: "ASSIGNED", country: "UZ",
              entities: [entity("registrant", n.org), entity("abuse", `abuse (${n.name})`)],
            };
          }
          passive(q, "RDAP domen");
          eng.advance(1);
          if (q !== ORG.domain) fail("osint.rdap", `${q}: modelda faqat ${ORG.domain} ro'yxatga olingan domen`);
          return {
            objectClassName: "domain", handle: "LAB-DOM-0001", ldhName: ORG.domain,
            status: ["client transfer prohibited"],
            events: [
              { eventAction: "registration", eventDate: "2019-04-11T00:00:00Z" },
              { eventAction: "expiration", eventDate: "2026-04-11T00:00:00Z" },
              { eventAction: "last changed", eventDate: "2025-04-02T00:00:00Z" },
            ],
            nameservers: [{ objectClassName: "nameserver", ldhName: "ns1.avtopark.test" }],
            secureDNS: { delegationSigned: false },
            entities: [entity("registrar", "Lab Registrar"), entity("registrant", "REDACTED FOR PRIVACY"), entity("technical", ORG.name)],
          };
        },
        /** RDAP domen javobining qisqa matn ko'rinishi (WHOIS uslubida). */
        whois(domain: string): string {
          const r = osint.rdap(domain) as {
            ldhName: string; status: string[]; events: { eventAction: string; eventDate: string }[];
            nameservers: { ldhName: string }[]; secureDNS: { delegationSigned: boolean };
          };
          return [
            `Domain Name: ${r.ldhName}`,
            ...r.events.map((e) => `${e.eventAction}: ${e.eventDate}`),
            `Status: ${r.status.join(", ")}`,
            ...r.nameservers.map((n) => `Name Server: ${n.ldhName}`),
            `DNSSEC: ${r.secureDNS.delegationSigned ? "signedDelegation" : "unsigned"}`,
            "Registrant: REDACTED FOR PRIVACY",
          ].join("\n");
        },
        /** ASN va IP bloklar xaritasi (xususiy ASN'lar, RFC 6996). owner "third-party" bloklar test qilinmaydi. */
        asn() {
          passive(ORG.domain, "ASN va IP bloklar");
          eng.advance(1);
          return NETS.map((n) => ({ asn: n.asn, asName: AS_NAMES[n.asn], prefix: n.cidr, org: n.org, owner: n.owner }));
        },
        /** Ochiq manbada ko'rinadigan xodimlar. Ochiq izi yo'qlar chiqmaydi. */
        people() {
          passive(ORG.domain, "ochiq manbalardan xodimlar");
          eng.advance(5);
          return lab.people.filter((p: Person) => p.public.length > 0).map((p: Person) => ({
            name: p.name, title: p.title, dept: p.dept, sources: [...p.public],
            email: PUBLISHED_EMAILS.some((e) => e.email === p.email) ? p.email : undefined,
          }));
        },
        /**
         * E'lon qilingan manzillardan email formatini aniqlaydi. Faqat tashkilot darajasidagi xulosa: maxfiylik va RoE
         * chegarasi sababli shaxsiy akkauntlar, oila va uy manzillari yig'ilmaydi; hisobotda ham minimal ma'lumot qoldiring.
         */
        emailFormat(samples?: string[]) {
          passive(ORG.domain, "email format tahlili");
          const emails = samples ?? PUBLISHED_EMAILS.map((e) => e.email);
          const count = new Map<string, number>();
          let personal = 0;
          for (const e of emails) {
            const local = e.toLowerCase().split("@")[0];
            if (ROLE_BOXES.includes(local)) continue;
            personal++;
            const f = /^[a-z]\.[a-z]{2,}$/.test(local) ? "{f}.{last}" : /^[a-z]{2,}\.[a-z]{2,}$/.test(local) ? "{first}.{last}"
              : /^[a-z]+$/.test(local) ? "{first} yoki {f}{last}" : "boshqa";
            count.set(f, (count.get(f) ?? 0) + 1);
          }
          const best = [...count.entries()].sort((a, b) => b[1] - a[1])[0];
          return {
            pattern: best ? `${best[0]}@${ORG.domain}` : "noma'lum",
            matched: best?.[1] ?? 0,
            samples: personal,
            confidence: personal ? r3((best?.[1] ?? 0) / personal) : 0,
          };
        },
        /** Ochiq repolar va commit tarixi (passiv: uchinchi tomon hostingidan o'qiladi). */
        repos(): Repo[] {
          passive(ORG.domain, "ochiq repo qidiruvi");
          eng.advance(10);
          const out: Repo[] = clone(REPOS);
          for (const r of out)
            for (const c of r.commits)
              for (const f of c.files)
                for (const h of secretScan(f.content))
                  if (h.rule === "aws-access-key-id") {
                    const ev = `${r.url} commit ${c.sha} (${c.date}) ${f.path}:${h.line} - access key id ${h.value}`;
                    if (!leaks.includes(ev)) leaks.push(ev);
                  }
          return out;
        },
        secretScan,
        entropy,
        /** Tayyor imzolar ro'yxati (o'z imzongizni qo'shib detect/fingerprint'ga bering). */
        signatures: [...SIGNATURES],
        detect,
        /** AKTIV: bitta HTTP GET, javobdagi header/cookie/HTML izlaridan texnologiya. Nishon web log'ida qoladi. */
        fingerprint(url: string, opts: { signatures?: Signature[] } = {}) {
          const m = /^(https?):\/\/([^/:]+)(?::(\d+))?(\/.*)?$/i.exec(url.trim()) ?? fail("osint.fingerprint", `URL kerak (https://host[:port]/): ${url}`);
          const scheme = m[1].toLowerCase();
          const h = lab.host(m[2]);
          const host = h?.name ?? m[2].toLowerCase();
          const port = m[3] ? Number(m[3]) : scheme === "https" ? 443 : 80;
          eng.authorize("web", host, `fingerprint ${scheme}://${host}:${port}`);
          eng.advance(0.1);
          const r = HTTP[`${host}:${port}`] ?? fail("osint.fingerprint", `${host}:${port} modelda HTTP javob bermaydi`);
          const path = m[4] ?? "/";
          const inside = h !== undefined && !h.publicIp;
          eng.emit({ source: "web", kind: "request", host, src: inside ? SRC_INT : SRC_EXT, dst: h ? h.publicIp ?? h.ip : undefined,
            data: { method: "GET", path, status: r.status, userAgent: "ptlab-fingerprint/1.0" } });
          const tech = detect(r, opts.signatures);
          web.set(host, tech);
          return { url: `${scheme}://${host}:${port}${path}`, status: r.status, headers: { ...r.headers }, cookies: [...r.cookies], html: r.html, tech };
        },
        /**
         * Attack surface inventari: shu sessiyada yig'ilgan hamma manbalar (CT, DNS, fingerprint) birlashtiriladi.
         * Funksiyaning o'zi so'rov yubormaydi: avval manbalarni ishga tushiring.
         */
        assets() {
          const names = new Set<string>();
          for (const n of ctSeen) if (!n.startsWith("*.")) names.add(n);
          for (const r of seen.values()) if (under(r.name, ORG.domain) && !r.name.startsWith("_") && (r.type === "A" || r.type === "AAAA" || r.type === "CNAME")) names.add(r.name);
          for (const n of web.keys()) names.add(n);
          return [...names].sort().map((name) => {
            const recs = recordsOf(name);
            const cname = recs.find((r) => r.type === "CNAME")?.data;
            const target = cname ? recordsOf(cname) : [];
            const ips = [...recs, ...target].filter((r) => r.type === "A" || r.type === "AAAA").map((r) => r.data);
            const sources: string[] = [];
            if (ctSeen.has(name)) sources.push("ct");
            if (recs.length) sources.push("dns");
            if (web.has(name)) sources.push("http");
            const host = lab.hosts.find((h: Host) => h.name === name);
            const third = host?.owner === "third-party" || (cname !== undefined && !under(cname, ORG.domain));
            const scope = eng.inScope(name);
            const notes: string[] = [];
            if (cname) notes.push(`CNAME -> ${cname}`);
            if (cname && missing.has(cname)) notes.push("dangling CNAME: subdomain takeover xavfi");
            if (third && scope.ok) notes.push("uchinchi tomon xizmati: egasining ruxsatisiz sinalmaydi");
            const live = recs.length ? (cname && missing.has(cname) ? "dangling" : "bor") : missing.has(name) ? "yo'q" : "tekshirilmagan";
            return {
              name, ips: [...new Set(ips)], sources,
              owner: third ? "third-party" : host ? host.owner : name === ORG.domain ? "avtopark" : "noma'lum",
              inScope: scope.ok && !third, scopeReason: scope.reason, dns: live,
              tech: (web.get(name) ?? []).map((t) => t.name), notes,
            };
          });
        },
        /** assets() jadvali. */
        printAssets() {
          table(
            osint.assets().map((a) => ({ nom: a.name, ip: a.ips.join(" "), manba: a.sources.join("+"), egasi: a.owner, scope: a.inScope ? "ha" : "yo'q", dns: a.dns, izoh: a.notes.join("; ") })),
            ["nom", "ip", "manba", "egasi", "scope", "dns", "izoh"],
          );
        },
        /** Sessiyada kuzatilgan dalillardan topilmalar (hech narsa kuzatilmagan bo'lsa bo'sh). */
        findings(): Finding[] {
          const out: Finding[] = [];
          const add = (f: Finding) => out.push(f);
          for (const r of seen.values())
            if (r.type === "CNAME" && missing.has(r.data))
              add({ id: `OSINT-DANGLING-${r.name.split(".")[0].toUpperCase()}`, title: "Egasiz qolgan (dangling) CNAME", severity: "medium", asset: r.name, category: "dns",
                evidence: [`${r.name} CNAME ${r.data}`, `${r.data}: NXDOMAIN`],
                impact: "Provayderda shu nomni boshqa mijoz egallasa, mijoz subdomenida begona kontent chiqishi mumkin (subdomain takeover). Modelda faqat ko'rsatkich: nom egallanmaydi.",
                recommendation: "CNAME yozuvini o'chiring; SaaS xizmatini yopishdan oldin DNS'ni tozalash tartibini joriy qiling.", attack: ["T1584.001"] });
          if (axfrOpen)
            add({ id: "OSINT-AXFR", title: "Zona transferi (AXFR) cheklanmagan", severity: "medium", asset: axfrOpen, category: "dns",
              evidence: [`AXFR ${axfrOpen} dan NOERROR bilan qaytdi`], impact: "Ichki tarmoqdagi har kim barcha host va xizmat nomlarini bir so'rovda oladi.",
              recommendation: "Zona transferini faqat ikkilamchi DNS serverlarga ruxsat bering (yoki o'chiring), TSIG ishlating.", attack: ["T1590.002"] });
          if (leaks.length)
            add({ id: "OSINT-SECRET", title: "Ochiq repo tarixida cloud access key", severity: "high", asset: "code.test/avtopark/fleet-tools", category: "secrets",
              evidence: [...leaks], impact: "Kalit o'chirilgan commit'dan keyin ham tarixda qoladi; faol bo'lsa, cloud akkauntga kirish imkonini beradi.",
              recommendation: "Kalitni darhol bekor qiling va almashtiring, CloudTrail'dan ishlatilganini tekshiring, pre-commit va server tomonda secret scanning yoqing.", attack: ["T1593.003", "T1552.001"] });
          const dmarc = [...seen.values()].find((r) => r.name === `_dmarc.${ORG.domain}` && /p=none/.test(r.data));
          if (dmarc)
            add({ id: "OSINT-DMARC", title: "DMARC siyosati faqat kuzatuv rejimida (p=none)", severity: "low", asset: ORG.domain, category: "email",
              evidence: [`${dmarc.name} TXT "${dmarc.data}"`], impact: "Domen nomidan soxtalashtirilgan xatlarni qabul qiluvchilar rad etmaydi.",
              recommendation: "Hisobotlarni tahlil qilib, p=quarantine, so'ng p=reject ga o'ting.", refs: ["RFC 7489"] });
          const internal = [...ctSeen].filter((n) => internalApex(n));
          if (internal.length)
            add({ id: "OSINT-CT-INTERNAL", title: "Ichki nomlar CT logida ko'rinadi", severity: "info", asset: ORG.domain, category: "exposure",
              evidence: internal.map((n) => `CT sertifikati: ${n}`), impact: "Ichki infratuzilma nomlari tashqaridan ma'lum bo'ladi.",
              recommendation: "Ichki xizmatlar uchun ichki CA ishlating.", attack: ["T1596.003"] });
          return out;
        },
      };

      lab.dns = dns;
      lab.osint = osint;
    }
    return { install };
  })();
  INSTALL.push(reconPart.install);

  // ================================================================ 20-net.ts
  // lab.net: tarmoq simulyatori (3-modul, darslar 18-27). Port skan, host discovery, xizmat aniqlash va TLS
  // inventarizatsiyasi FAQAT xotiradagi "Avtopark MChJ" dunyosi ustida hisoblanadi: hech qanday socket yoki paket yo'q.
  //
  // Asosiy foydalanish:
  //   const lab = pt.lab();
  //   const out = lab.net.scan("198.51.100.10", { ports: "top100", versions: true }); // tashqaridan (default)
  //   out.print();
  //   const corp = lab.net.from("corp");            // ichki test: ofis tarmog'idagi noutbuk
  //   corp.discover("10.20.10.0/24").print();       // o'z segmentida ARP
  //   lab.net.printNoise();                         // himoyachi nimani ko'rdi
  //
  // Har faol amal eng.authorize() dan o'tadi, soatni suradi va fw/ids/edr/auth/web telemetriyasi qoldiradi.
  // Port holati ta'riflari: https://nmap.org/book/man-port-scanning-basics.html va man-port-scanning-techniques.html
  // (manba matni: https://github.com/nmap/nmap/blob/master/docs/refguide.xml); TCP xatti-harakati: RFC 9293 3.5-3.10.
  // Chiqishlar real skanerga o'xshaydi, lekin bu model: firewall qoidalari, vaqt va IDS chegaralari o'ylab topilgan.
  const net = (() => {
    type ScanType = "syn" | "connect" | "udp" | "ack" | "fin" | "null" | "xmas";
    type State = "open" | "closed" | "filtered" | "open|filtered" | "unfiltered";
    type Position = "internet" | "corp" | "dmz";
    type Packet = { dir: "->" | "<-"; proto: "tcp" | "udp" | "icmp" | "arp"; flags?: string; icmp?: { type: number; code: number }; ttl?: number; note?: string };
    type Row = {
      ip: string;
      host?: string;
      port: number;
      proto: "tcp" | "udp";
      state: State;
      service?: string;
      product?: string;
      version?: string;
      banner?: string;
      tls?: boolean;
      reason?: string;
      confidence?: number; // 0..10: 10 banner'da versiya, 8 mahsulot, 3 faqat port jadvalidan taxmin
    };
    type ProbeResult = { target: string; ip: string; port: number; proto: "tcp" | "udp"; type: ScanType; from: Position; exchange: Packet[]; state: State; reason: string };
    type Alert = { time: string; rule: string; source: "ids" | "edr"; src: string; dst: string; count: number; message: string };
    type IdsRule = { name: string; distinct: "port" | "host" | "stealth-flags"; threshold: number; windowSec: number };
    type ScanOpts = { ports?: string | number | number[]; type?: ScanType; rate?: number; timing?: number; versions?: boolean; skipDiscovery?: boolean; retries?: number };
    type HostSummary = { ip: string; host?: string; up: boolean; counts: Partial<Record<State, number>>; notShown: Partial<Record<State, number>> };
    type ScanResult = {
      from: Position;
      type: ScanType;
      rows: Row[];
      hosts: HostSummary[];
      addresses: number;
      portsPerHost: number;
      packets: number;
      rate: number;
      seconds: number;
      duration: string;
      started: string;
      finished: string;
      alerts: Alert[];
      notes: string[];
      print(): void;
    };
    type DiscoverResult = {
      from: Position;
      range: string;
      methods: string[];
      up: { ip: string; host?: string; reason: string }[];
      scanned: number;
      packets: number;
      seconds: number;
      duration: string;
      alerts: Alert[];
      print(): void;
    };
    type CipherSuite = { id: string; name: string };
    type Cert = { subject: string; san: string[]; issuer: string; notBefore: string; notAfter: string; keyType: string; keyBits: number; signature: string };
    type TlsIssue = { id: string; severity: "high" | "medium" | "low" | "info"; text: string; fix: string };
    type TlsResult =
      | { ok: false; host: string; port: number; reason: string }
      | { ok: true; host: string; ip: string; port: number; versions: string[]; suites: Record<string, CipherSuite[]>; cert: Cert; daysLeft: number; issues: TlsIssue[] };
    type Finding = {
      id: string;
      title: string;
      severity: "critical" | "high" | "medium" | "low" | "info";
      asset: string;
      category: string;
      evidence: string[];
      impact: string;
      recommendation: string;
      attack?: string[];
      refs?: string[];
    };
    type Target = { query: string; addr: string; host?: Host; v6: boolean };

    // ------------------------------------------------------------ model ma'lumotlari
    /** Tester manbasi: har pozitsiyaning IP'si va zonasi (203.0.113.0/24 RFC 5737). */
    const SOURCES: Record<Position, { ip: string; zone: Host["zone"] }> = {
      internet: { ip: "203.0.113.50", zone: "internet" },
      corp: { ip: "10.20.10.200", zone: "corp" },
      dmz: { ip: "10.20.1.200", zone: "dmz" },
    };
    /** Dual-stack host'larning IPv6 manzillari (2001:db8::/32, RFC 3849). */
    const HOST_V6: Record<string, string> = {
      "www.avtopark.test": "2001:db8:20::10",
      "api.avtopark.test": "2001:db8:20::11",
      "mail.avtopark.test": "2001:db8:20::20",
      "dev-panel.avtopark.test": "2001:db8:20::40",
      "db01.srv.avtopark.test": "2001:db8:20:20::30",
    };

    // Perimetr firewall (stateful): internetdan publicIp'ga faqat shu portlar o'tadi (NAT), qolgani DROP.
    // "Ruxsat bor, lekin xizmat yo'q" portlar (mail: 110/143/995) closed bo'lib ko'rinadi.
    const PUBLISHED: Record<string, { tcp: number[]; udp: number[]; ping: boolean; reject?: number[] }> = {
      "www.avtopark.test": { tcp: [80, 443], udp: [], ping: true, reject: [22] },
      "api.avtopark.test": { tcp: [443], udp: [], ping: false },
      "mail.avtopark.test": { tcp: [25, 110, 143, 587, 993, 995], udp: [], ping: true },
      "vpn.avtopark.test": { tcp: [443], udp: [500], ping: false },
      "dev-panel.avtopark.test": { tcp: [22, 8443], udp: [], ping: false }, // unutilgan qoida: SSH ham ochiq
      "ns1.avtopark.test": { tcp: [53], udp: [53], ping: true },
    };
    /** corp -> servers: holatsiz (stateless) router ACL, faqat SYN (yangi ulanish) va UDP'ni tekshiradi. */
    const ACL_DROP_TCP = [23, 135, 139, 445, 3389, 5432];
    const ACL_REJECT_TCP = [5900];
    /** dmz -> boshqa zonalar: stateful, faqat shu juftliklar ruxsat etilgan. */
    const DMZ_ALLOW: Record<string, number[]> = {
      "app01.srv.avtopark.test": [3000],
      "db01.srv.avtopark.test": [5432],
      "cache01.srv.avtopark.test": [6379],
      "dc01.corp.avtopark.test": [53, 88, 389, 636], // DMZ'dan LDAP: keng qoida (audit mavzusi)
    };

    /** Probe payload'iga javob beradigan UDP xizmatlar (boshqalari jim turadi: open|filtered). */
    const UDP_ANSWERS: Record<number, string> = {
      53: "DNS javobi (version.bind so'rovi)",
      88: "KRB-ERROR",
      161: "SNMPv2c javobi (community 'public')",
    };

    // Port -> xizmat nomi: nmap-services nomlari (https://github.com/nmap/nmap/blob/master/nmap-services). Bu faqat taxmin:
    // 3000 ro'yxatda "ppp", 9090 "zeus-admin"; haqiqiy xizmatni faqat versiya aniqlash ko'rsatadi.
    const PORT_NAMES: Record<number, string> = {
      7: "echo", 21: "ftp", 22: "ssh", 23: "telnet", 25: "smtp", 53: "domain", 67: "dhcps", 68: "dhcpc", 69: "tftp", 80: "http",
      88: "kerberos-sec", 110: "pop3", 111: "rpcbind", 123: "ntp", 135: "msrpc", 137: "netbios-ns", 139: "netbios-ssn",
      143: "imap", 161: "snmp", 162: "snmptrap", 389: "ldap", 443: "https", 445: "microsoft-ds", 464: "kpasswd5", 500: "isakmp",
      587: "submission", 631: "ipp", 636: "ldapssl", 993: "imaps", 995: "pop3s", 1433: "ms-sql-s", 1723: "pptp", 3000: "ppp",
      3268: "globalcatLDAP", 3306: "mysql", 3389: "ms-wbt-server", 5432: "postgresql", 5900: "vnc", 6379: "redis",
      8080: "http-proxy", 8443: "https-alt", 9090: "zeus-admin",
    };
    // nmap-services chastotasiga asoslangan, laboratoriya uchun moslashtirilgan 100 TCP va 20 UDP port ro'yxati (nmap'ning --top-ports ro'yxati bilan aynan bir xil emas).
    const TOP_TCP = [
      80, 23, 443, 21, 22, 25, 3389, 110, 445, 139, 143, 53, 135, 3306, 8080, 1723, 111, 995, 993, 5900, 1025, 587, 8888, 199,
      1720, 465, 548, 113, 81, 6001, 10000, 514, 5060, 179, 1026, 2000, 8443, 8000, 32768, 554, 26, 1433, 2001, 515, 8008,
      1027, 5666, 646, 5000, 5631, 631, 8081, 2049, 88, 79, 5800, 106, 2121, 1110, 6000, 513, 990, 5357, 427, 543, 544,
      5101, 144, 7, 389, 8009, 3128, 444, 9999, 5009, 7070, 5190, 3000, 5432, 1900, 3986, 13, 1029, 9, 5051, 873, 1755, 2717,
      4899, 9100, 119, 37, 1000, 3001, 5001, 82, 10010, 1030, 9090, 2107,
    ];
    const TOP_UDP = [631, 161, 137, 123, 138, 1434, 445, 135, 67, 53, 139, 500, 68, 520, 1900, 4500, 514, 162, 69, 5353];

    // --- TLS. Shifr to'plami nomlari va kodlari: IANA "TLS Cipher Suites" reyestri
    // (https://www.iana.org/assignments/tls-parameters/tls-parameters.xhtml).
    const suite = (id: string, name: string): CipherSuite => ({ id, name });
    const S13 = [suite("0x1302", "TLS_AES_256_GCM_SHA384"), suite("0x1303", "TLS_CHACHA20_POLY1305_SHA256"), suite("0x1301", "TLS_AES_128_GCM_SHA256")];
    const ECDHE_RSA = [suite("0xC030", "TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384"), suite("0xC02F", "TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256")];
    const ECDHE_EC = [suite("0xC02B", "TLS_ECDHE_ECDSA_WITH_AES_128_GCM_SHA256")];
    const CBC = suite("0xC013", "TLS_ECDHE_RSA_WITH_AES_128_CBC_SHA");
    const RSA_CBC = suite("0x002F", "TLS_RSA_WITH_AES_128_CBC_SHA");
    const TDES = suite("0x000A", "TLS_RSA_WITH_3DES_EDE_CBC_SHA");

    type TlsConf = { suites: Record<string, CipherSuite[]>; cert: Cert };
    const cert = (cn: string, san: string[], issuer: string, notBefore: string, notAfter: string, keyType = "RSA", keyBits = 2048): Cert => ({
      subject: `CN=${cn}`, san, issuer, notBefore, notAfter, keyType, keyBits, signature: keyType === "RSA" ? "sha256WithRSAEncryption" : "ecdsa-with-SHA256",
    });
    const PUB_CA = "CN=Lab Public CA R3, O=Lab Trust (o'quv CA)";
    const AD_CA = "CN=CORP-DC01-CA, DC=corp, DC=avtopark, DC=test";
    const TLS: Record<string, TlsConf> = {
      "www.avtopark.test:443": {
        suites: { "TLSv1.3": S13, "TLSv1.2": ECDHE_EC },
        cert: cert("www.avtopark.test", ["www.avtopark.test", "avtopark.test"], PUB_CA, "2026-01-15", "2026-04-15", "EC", 256),
      },
      "api.avtopark.test:443": {
        suites: { "TLSv1.3": S13, "TLSv1.2": ECDHE_RSA },
        cert: cert("api.avtopark.test", ["api.avtopark.test"], PUB_CA, "2026-02-01", "2026-05-02"),
      },
      "mail.avtopark.test:993": {
        suites: { "TLSv1.2": [...ECDHE_RSA, CBC] },
        cert: cert("mail.avtopark.test", ["mail.avtopark.test"], PUB_CA, "2025-12-20", "2026-03-20"),
      },
      "vpn.avtopark.test:443": {
        suites: { "TLSv1.2": [...ECDHE_RSA, RSA_CBC] },
        cert: cert("vpn.avtopark.test", ["vpn.avtopark.test"], PUB_CA, "2025-03-18", "2026-03-19"),
      },
      "dev-panel.avtopark.test:8443": {
        suites: { "TLSv1.0": [RSA_CBC, TDES], "TLSv1.1": [RSA_CBC, TDES], "TLSv1.2": [...ECDHE_RSA, RSA_CBC, TDES] },
        cert: cert("fleetpanel.local", ["fleetpanel.local", "dev-panel.avtopark.test"], "CN=fleetpanel.local", "2024-11-30", "2025-11-30"),
      },
      "dc01.corp.avtopark.test:636": {
        suites: { "TLSv1.2": [...ECDHE_RSA, RSA_CBC] },
        cert: cert("dc01.corp.avtopark.test", ["dc01.corp.avtopark.test", "corp.avtopark.test"], AD_CA, "2025-09-01", "2026-09-01"),
      },
    };

    // --- vaqt modeli. T0/T1/T2: probe'lar orasida 5 daqiqa / 15 s / 0.4 s (nmap "Timing and Performance").
    // T3-T5 paket/s qiymatlari: model farazi (real skaner tarmoqqa moslashadi).
    const TIMING_PPS = [1 / 300, 1 / 15, 2.5, 100, 500, 1500];
    const LOG_CAP = 100; // har host uchun alohida yoziladigan probe hodisalari chegarasi (qolgani xulosada)
    const NOT_SHOWN_AFTER = 25;

    // IDS qoidalari: chegaralar o'ylab topilgan. "port-scan-slow" uzun oyna bilan sekin skanni ham ko'radi:
    // tezlikni pasaytirish alert vaqtini kechiktiradi, izni yo'qotmaydi.
    const DEFAULT_RULES: IdsRule[] = [
      { name: "port-scan", distinct: "port", threshold: 15, windowSec: 60 },
      { name: "port-scan-slow", distinct: "port", threshold: 25, windowSec: 86400 },
      { name: "host-sweep", distinct: "host", threshold: 5, windowSec: 60 },
      { name: "anomalous-tcp-flags", distinct: "stealth-flags", threshold: 1, windowSec: 60 },
    ];

    // ------------------------------------------------------------ sof yordamchilar
    const fmtDur = (s: number) => {
      if (s < 60) return `${r3(s)} s`;
      const t = Math.round(s);
      const h = Math.floor(t / 3600);
      const m = Math.floor((t % 3600) / 60);
      return `${h ? `${h} soat ` : ""}${m} daq ${t % 60} s`;
    };
    const isWindows = (h: Host) => h.os.startsWith("Windows");
    const FLAGS: Record<ScanType, string> = { syn: "S", connect: "S", ack: "A", fin: "F", null: "", xmas: "FPU", udp: "" };
    const FILTER_CODES = [0, 1, 2, 3, 9, 10, 13];

    /**
     * Paket almashinuvidan port holatini chiqaradi (etalon; o'quvchi o'z funksiyasi bilan solishtiradi).
     * Skan turi birinchi yuborilgan paketdan aniqlanadi: UDP, "S" (SYN/connect), "A" (ACK), "F"/""/"FPU" (FIN/NULL/Xmas).
     */
    function classify(exchange: Packet[]): State {
      const first = exchange.find((p) => p.dir === "->");
      if (!first) return fail("net.classify", "almashinuvda yuborilgan (->) paket yo'q");
      const back = exchange.filter((p) => p.dir === "<-");
      const unreachable = back.find((p) => p.proto === "icmp" && p.icmp?.type === 3 && FILTER_CODES.includes(p.icmp.code));
      const rst = back.some((p) => p.proto === "tcp" && p.flags?.includes("R"));
      const timeExceeded = back.some((p) => p.icmp?.type === 11);
      if (first.proto === "udp") {
        if (back.some((p) => p.proto === "udp")) return "open";
        if (unreachable) return unreachable.icmp!.code === 3 ? "closed" : "filtered";
        return timeExceeded ? "filtered" : "open|filtered";
      }
      if (timeExceeded) return "filtered";
      if (first.flags === "S") {
        // SYN/ACK, shuningdek ACK'siz SYN (simultaneous open) -> open
        if (back.some((p) => p.proto === "tcp" && (p.flags === "SA" || p.flags === "S"))) return "open";
        return rst ? "closed" : "filtered";
      }
      if (first.flags === "A") return rst ? "unfiltered" : "filtered";
      if (rst) return "closed";
      return unreachable ? "filtered" : "open|filtered";
    }

    function parsePorts(spec: string | number | number[] | undefined, udp: boolean): number[] {
      const top = udp ? TOP_UDP : TOP_TCP;
      let out: number[] = [];
      if (spec === undefined) out = top;
      else if (typeof spec === "number") out = [spec];
      else if (Array.isArray(spec)) out = spec;
      else {
        const s = spec.trim().toLowerCase();
        const m = /^top(\d+)$/.exec(s);
        if (m) {
          if (+m[1] < 1 || +m[1] > top.length) return fail("net.scan", `modelda ${udp ? "UDP" : "TCP"} uchun top1..top${top.length} bor`);
          out = top.slice(0, +m[1]);
        } else
          for (const part of s === "all" || s === "-" ? ["1-65535"] : s.split(",")) {
            const r = /^\s*(\d+)\s*(?:-\s*(\d+))?\s*$/.exec(part);
            const a = r ? +r[1] : NaN;
            const b = r ? +(r[2] ?? r[1]) : NaN;
            if (!r || a < 1 || b > 65535 || a > b) return fail("net.scan", `port ko'rsatilishi noto'g'ri: "${part}"`);
            for (let p = a; p <= b; p++) out.push(p);
          }
      }
      if (!out.length || out.some((p) => !Number.isInteger(p) || p < 1 || p > 65535)) return fail("net.scan", "portlar 1..65535 oralig'ida bo'lishi kerak");
      return [...new Set(out)];
    }

    // ------------------------------------------------------------ modul
    function make(L: Lab) {
      const eng = L.eng;
      const rules: IdsRule[] = DEFAULT_RULES.map((r) => ({ ...r }));
      const alerts: Alert[] = [];
      type Seen = { t: number; src: string; dst: string; port: number; proto: string; flags: string; sensor: "network" | "host" };
      const windows = new Map<string, { t: number; v: string }[]>();
      const lastAlert = new Map<string, number>();
      const found = new Map<string, Finding>();
      let seen: Seen[] = [];
      const totals = { probes: 0, allowed: 0, dropped: 0, rejected: 0 };

      /** Kuzatilgan paketlarni IDS qoidalaridan o'tkazadi (vaqt tartibida). */
      function runIds() {
        const batch = seen.sort((a, b) => a.t - b.t);
        seen = [];
        for (const e of batch)
          for (const r of rules) {
            if (r.distinct === "stealth-flags" && !(e.proto === "tcp" && ["F", "", "FPU"].includes(e.flags))) continue;
            if (r.distinct === "port" && !e.port) continue;
            const key = r.distinct === "host" ? `${r.name}|${e.src}|${e.proto}|${e.port}` : `${r.name}|${e.src}|${e.dst}`;
            const from = e.t - r.windowSec / 60;
            const w = (windows.get(key) ?? []).filter((x) => x.t >= from);
            const v = r.distinct === "host" ? e.dst : `${e.proto}/${e.port}`;
            if (!w.some((x) => x.v === v)) w.push({ t: e.t, v });
            windows.set(key, w);
            const last = lastAlert.get(key);
            if (w.length < r.threshold || (last !== undefined && e.t - last < r.windowSec / 60)) continue;
            lastAlert.set(key, e.t);
            const source = e.sensor === "network" ? "ids" : "edr";
            const what = r.distinct === "host" ? `${w.length} ta host'ga ${e.proto}${e.port ? "/" + e.port : ""} so'rovi` : r.distinct === "port" ? `${w.length} ta turli port` : `g'ayrioddiy TCP bayroqlari (${e.flags || "NULL"})`;
            const a: Alert = { time: fmtTime(e.t), rule: r.name, source, src: e.src, dst: r.distinct === "host" ? "*" : e.dst, count: w.length, message: `${e.src}: ${what}, ${fmtDur(r.windowSec)} oynada` };
            alerts.push(a);
            const now = eng.now;
            eng.now = e.t;
            eng.emit({ source, kind: "alert", src: a.src, dst: a.dst, data: { rule: r.name, message: a.message, count: a.count, windowSec: r.windowSec, attack: r.distinct === "host" ? ["T1018"] : ["T1046"] } });
            eng.now = now;
          }
      }

      /** t vaqtida hodisa yozadi (soatni vaqtincha o'sha paytga qo'yib). */
      function emitAt(t: number, ev: Omit<TEvent, "t" | "time">) {
        const now = eng.now;
        eng.now = t;
        eng.emit(ev);
        eng.now = now;
      }

      const v6Of = (h: Host) => HOST_V6[h.name];
      const hostByAddr = (a: string) => L.hosts.find((h: Host) => h.ip === a || h.publicIp === a || v6Of(h) === a);

      function resolveTarget(action: Action, query: string): Target {
        const q = String(query).trim().toLowerCase();
        if (q.includes(":")) {
          if (q.includes("/")) return fail("net", "IPv6 bloklarini sanab chiqib bo'lmaydi (/64 da 2^64 manzil): aniq manzil bering (DNS AAAA yozuvlaridan)");
          const h = L.hosts.find((x: Host) => v6Of(x) === q);
          return { query: q, addr: q, host: h, v6: true };
        }
        if (isIp(q)) return { query: q, addr: q, host: hostByAddr(q), v6: false };
        const h = L.host(q);
        if (!h) {
          eng.authorize(action, q, "lab.net");
          return fail("net", `modelda bunday host yo'q: ${query}`);
        }
        return { query: q, addr: h.ip, host: h, v6: false };
      }

      const excluded = (id: string) => eng.exclude.some((p) => (isIp(p.split("/")[0]) ? isIp(id) && inCidr(id, p) : nameMatch(id, p)));
      /** RoE tekshiruvi: exclude ustun, keyin nom yoki manzildan biri scope'da bo'lishi kerak. */
      function authorizeTarget(action: Action, t: Target, note: string) {
        const h = t.host;
        const ids = h ? [h.name, h.ip, h.publicIp, v6Of(h)].filter((x): x is string => !!x) : [t.addr];
        const banned = ids.find(excluded);
        if (banned) eng.authorize(action, banned, note);
        const cands = h ? [h.name, t.addr] : [t.addr];
        eng.authorize(action, cands.find((c) => eng.inScope(c).ok) ?? cands[0], note);
      }

      type Verdict = { act: "pass" | "drop" | "reject" | "unrouted"; rule: string; sensor: "network" | "host" };

      /** Yo'ldagi firewall: src pozitsiyasidan addr:port ga yangi (syn/udp) yoki holatsiz (ACK/FIN...) paket. */
      function firewall(pos: Position, addr: string, h: Host, port: number, proto: "tcp" | "udp", isNew: boolean, v6: boolean): Verdict {
        const src = SOURCES[pos];
        const n: Verdict["sensor"] = "network";
        // IPv6: dual-stack xatosi, IPv4 qoidalari IPv6 uchun yozilmagan
        if (v6) return { act: "pass", rule: "v6-allow-any", sensor: n };
        const isPublic = addr === h.publicIp;
        if (isPublic || pos === "internet") {
          if (!isPublic) return { act: "unrouted", rule: "rfc1918-unroutable", sensor: n };
          const p = PUBLISHED[h.name];
          if (p?.reject?.includes(port) && proto === "tcp" && isNew) return { act: "reject", rule: "perimeter-reject", sensor: n };
          if (p && isNew && p[proto].includes(port)) return { act: "pass", rule: "perimeter-publish", sensor: n };
          return { act: "drop", rule: isNew ? "perimeter-default-deny" : "perimeter-invalid-state", sensor: n };
        }
        const sameSegment = inCidr(addr, `${src.ip.replace(/\d+$/, "0")}/24`);
        if (sameSegment) return { act: "pass", rule: "l2-same-segment", sensor: "host" };
        if (pos === "dmz") {
          if (h.zone === "dmz") return { act: "pass", rule: "dmz-local", sensor: n };
          if (isNew && DMZ_ALLOW[h.name]?.includes(port)) return { act: "pass", rule: "dmz-to-internal-allow", sensor: n };
          return { act: "drop", rule: "dmz-default-deny", sensor: n };
        }
        if (h.zone === "servers" && isNew && proto === "tcp") {
          if (ACL_REJECT_TCP.includes(port)) return { act: "reject", rule: "corp-servers-acl-reject", sensor: n };
          if (ACL_DROP_TCP.includes(port)) return { act: "drop", rule: "corp-servers-acl-deny", sensor: n };
        }
        return { act: "pass", rule: h.zone === "servers" ? "corp-servers-acl-permit" : "internal-permit", sensor: n };
      }

      /** Bitta probe: almashinuv, firewall qarori va yuborilgan paketlar soni. */
      function exchangeFor(pos: Position, t: Target, port: number, type: ScanType, retries: number, ttl?: number) {
        const h = t.host;
        const proto: "tcp" | "udp" = type === "udp" ? "udp" : "tcp";
        const out: Packet = proto === "udp" ? { dir: "->", proto } : { dir: "->", proto, flags: FLAGS[type] };
        if (ttl !== undefined) out.ttl = ttl;
        const x: Packet[] = [out];
        const silent = (reason: string, v: Verdict) => {
          for (let i = 0; i < retries; i++) x.push({ ...out, note: "qayta yuborish" });
          return { exchange: x, verdict: v, reason, sent: 1 + retries, open: false };
        };
        if (!h || (!t.v6 && t.addr !== h.ip && t.addr !== h.publicIp)) return silent("javob yo'q (bunday manzilda host yo'q)", { act: "unrouted", rule: "no-host", sensor: "network" });
        const fw = firewall(pos, t.addr, h, port, proto, type === "syn" || type === "connect" || type === "udp", t.v6);
        const done = (reason: string, open = false) => ({ exchange: x, verdict: fw, reason, sent: x.filter((p) => p.dir === "->").length, open });
        // TTL: internetdan DMZ'gacha 3 ta router, ichkarida 1 ta (model)
        const hops = fw.rule === "l2-same-segment" ? 0 : pos === "internet" ? 3 : 1;
        if (ttl !== undefined && ttl <= hops) {
          x.push({ dir: "<-", proto: "icmp", icmp: { type: 11, code: 0 }, note: `TTL tugadi: ${ttl}-hop` });
          return done("time-exceeded");
        }
        if (fw.act === "unrouted") return silent("javob yo'q (xususiy manzil internetda marshrutlanmaydi, RFC 1918)", fw);
        if (fw.act === "drop") return silent("javob yo'q (firewall DROP)", fw);
        if (fw.act === "reject") {
          x.push({ dir: "<-", proto: "icmp", icmp: { type: 3, code: 13 }, note: "communication administratively prohibited" });
          return done("admin-prohibited");
        }
        const svc = h.services.find((s) => s.port === port && s.proto === proto);
        if (!svc && isWindows(h)) return silent("javob yo'q (host firewall DROP)", { ...fw, rule: "host-firewall" });
        if (proto === "udp") {
          if (!svc) {
            x.push({ dir: "<-", proto: "icmp", icmp: { type: 3, code: 3 }, note: "port unreachable" });
            return done("port-unreach");
          }
          const answer = UDP_ANSWERS[port];
          if (!answer) return silent("javob yo'q (xizmat bu probe'ga javob bermaydi)", fw);
          x.push({ dir: "<-", proto: "udp", note: answer });
          return done("udp-response", true);
        }
        const reply = (flags: string) => x.push({ dir: "<-", proto: "tcp", flags });
        if (type === "syn" || type === "connect") {
          if (!svc) {
            reply("RA");
            return done("reset");
          }
          reply("SA");
          if (type === "connect") x.push({ dir: "->", proto: "tcp", flags: "A", note: "handshake tugadi, ilova ulanishni ko'radi" });
          x.push({ dir: "->", proto: "tcp", flags: type === "connect" ? "RA" : "R", note: type === "connect" ? "yopish" : "half-open: ulanish tugallanmaydi" });
          return done("syn-ack", true);
        }
        if (type === "ack") {
          reply("R");
          return done("reset");
        }
        // FIN/NULL/Xmas: yopiq port RST; ochiq port jim (RFC 9293 3.10.7). Windows doim RST qaytaradi.
        if (!svc || isWindows(h)) {
          reply("RA");
          return done("reset");
        }
        return silent("javob yo'q", fw);
      }

      /** Probe'ni himoyachi loglariga yozadi (firewall yoki host sensori) va IDS navbatiga qo'shadi. */
      function record(pos: Position, t: Target, port: number, proto: "tcp" | "udp" | "icmp" | "arp", flags: string, v: Verdict, time: number) {
        if (v.act === "unrouted") return;
        const src = SOURCES[pos].ip;
        const action = v.act === "pass" ? "allow" : v.act === "drop" ? "deny" : "reject";
        totals.probes++;
        totals[v.act === "pass" ? "allowed" : v.act === "drop" ? "dropped" : "rejected"]++;
        const source = v.sensor === "network" ? "fw" : "edr";
        emitAt(time, { source, kind: proto === "arp" ? "arp-request" : "conn", host: t.host?.name, src, dst: t.addr, data: { action, proto, dport: port, flags, rule: v.rule, sensor: v.sensor } });
        seen.push({ t: time, src, dst: t.addr, port, proto, flags, sensor: v.sensor });
      }

      /** Ochiq portga to'liq ulanish ilova logida ko'rinadi (SYN skan bunday iz qoldirmaydi). */
      function appLog(pos: Position, t: Target, port: number, why: string, time: number) {
        const s = t.host?.services.find((x) => x.port === port);
        if (!s) return;
        const source = /http/.test(s.name) || s.product?.startsWith("nginx") ? "web" : "auth";
        emitAt(time, { source, kind: "app-connect", host: t.host!.name, src: SOURCES[pos].ip, dst: t.addr, data: { dport: port, service: s.name, note: why } });
      }

      const addFinding = (f: Finding) => {
        if (!found.has(f.id)) found.set(f.id, f);
      };
      /** Kuzatuvdan topilma: tashqaridan ochiq boshqaruv/ma'lumot portlari. */
      function noteExposure(pos: Position, t: Target, port: number, proto: string, when: string) {
        const h = t.host;
        if (!h || (pos !== "internet" && !t.v6)) return;
        const sensitive: Record<number, string> = { 22: "SSH", 161: "SNMP", 389: "LDAP", 445: "SMB", 3389: "RDP", 5432: "PostgreSQL", 6379: "Redis", 8443: "admin panel", 9090: "monitoring" };
        const what = sensitive[port];
        const viaV6 = t.v6 && !PUBLISHED[h.name]?.[proto as "tcp" | "udp"]?.includes(port);
        if (!what && !viaV6) return;
        addFinding({
          id: `NET-${viaV6 ? "V6" : "EXPOSED"}-${h.name.split(".")[0]}-${proto}-${port}`,
          title: viaV6 ? `${h.name}: ${port}/${proto} IPv6 orqali ochiq (IPv4 firewall chetda qolgan)` : `${h.name}: ${what} (${port}/${proto}) internetdan ochiq`,
          severity: viaV6 || port !== 22 ? "high" : "medium",
          asset: h.name,
          category: "tarmoq ekspozitsiyasi",
          evidence: [`${when}: ${t.addr} ${port}/${proto} open (manba ${SOURCES[pos].ip})`],
          impact: "Boshqaruv yoki ma'lumot xizmati ruxsatsiz urinishlar uchun ochiq.",
          recommendation: viaV6 ? "IPv6 uchun ham IPv4 bilan bir xil default-deny qoidalarini qo'llang." : "Portni internetdan yoping, kirishni VPN yoki allowlist orqali bering.",
          attack: ["T1133"],
        });
      }

      function fillService(row: Row, h: Host | undefined, versions: boolean) {
        const s = h?.services.find((x) => x.port === row.port && x.proto === row.proto);
        row.service = PORT_NAMES[row.port] ?? "unknown";
        row.confidence = 3;
        if (!versions || !s || row.state !== "open") return row;
        row.service = s.name;
        if (s.product) row.product = s.product;
        if (s.version) row.version = s.version;
        if (s.banner) row.banner = s.banner;
        if (s.tls) row.tls = true;
        row.confidence = s.version ? 10 : s.product ? 8 : 6;
        return row;
      }

      function view(pos: Position) {
        if (!SOURCES[pos]) return fail("net.from", `pozitsiya "internet", "corp" yoki "dmz" bo'lishi kerak: ${pos}`);
        const note = `lab.net (${pos}: ${SOURCES[pos].ip})`;
        /** Ichkaridan publicIp berilmasa host'ning ichki manzili, internetdan esa NAT manzili ishlatiladi. */
        const aim = (action: Action, q: string): Target => {
          const t = resolveTarget(action, q);
          if (!t.v6 && t.host && !isIp(t.query) && pos === "internet") t.addr = t.host.publicIp ?? t.host.ip;
          return t;
        };

        /** Bitta port'ga bitta probe: paketlar almashinuvi va xulosa holati. */
        function probe(target: string, port: number, opts: { type?: ScanType; ttl?: number; retries?: number } = {}): ProbeResult {
          const type = opts.type ?? "syn";
          if (!(type in FLAGS)) fail("net.probe", `noma'lum skan turi: ${type}`);
          parsePorts(port, type === "udp");
          const t = aim("scan", target);
          authorizeTarget("scan", t, `${note} probe ${type} ${port}`);
          const r = exchangeFor(pos, t, port, type, opts.retries ?? 1, opts.ttl);
          const proto = type === "udp" ? "udp" : "tcp";
          record(pos, t, port, proto, FLAGS[type], r.verdict, eng.now);
          if (type === "connect" && r.open) appLog(pos, t, port, "TCP ulanish darhol yopildi", eng.now);
          const state = classify(r.exchange);
          if (state === "open") noteExposure(pos, t, port, proto, eng.time);
          eng.advance(r.sent / 60 / Math.min(TIMING_PPS[3], eng.rateLimit ?? Infinity));
          runIds();
          return { target: t.query, ip: t.addr, port, proto, type, from: pos, exchange: r.exchange, state, reason: r.reason };
        }

        function sameSegment(block: string) {
          const c = cidr(block);
          const seg = cidr(`${SOURCES[pos].ip.replace(/\d+$/, "0")}/24`);
          return pos !== "internet" && c.first >= seg.first && c.last <= seg.last;
        }

        function checkBlock(action: Action, block: string) {
          const c = cidr(block);
          if (c.bits < 16) fail("net", `${block} juda katta: /16 yoki undan kichik blok bering`);
          eng.authorize(action, c.cidr, note);
          const inside: Target[] = [];
          for (const h of L.hosts as Host[])
            for (const a of [h.ip, h.publicIp]) {
              if (!a || !inCidr(a, c.cidr)) continue;
              const bad = [h.name, h.ip, h.publicIp].find((x) => !!x && excluded(x));
              if (bad) eng.authorize(action, bad, note);
              if (!eng.inScope(a).ok) eng.authorize(action, a, note);
              inside.push({ query: a, addr: a, host: h, v6: false });
            }
          inside.sort((a, b) => ipToInt(a.addr)! - ipToInt(b.addr)!);
          return { c, inside };
        }

        /** Discovery'ning ichki qismi (authorize qilingan blok ustida): kim javob beradi va nechta paket. */
        function sweep(block: string, inside: Target[], methods: string[], start: number, pps: number) {
          const c = cidr(block);
          const parsed = methods.map((m) => {
            const r = /^(icmp|arp|tcp-syn|tcp-ack)(?::(\d+))?$/.exec(m);
            if (!r || (r[1].startsWith("tcp") && !r[2])) return fail("net.discover", `noma'lum usul: "${m}" (icmp, arp, tcp-syn:PORT, tcp-ack:PORT)`);
            if (r[1] === "arp" && !sameSegment(block)) return fail("net.discover", `ARP faqat o'z segmentingizda ishlaydi (router ARP'ni uzatmaydi): ${pos} dan ${block} ga bo'lmaydi`);
            return { kind: r[1], port: Number(r[2] ?? 0), name: m };
          });
          const up: { ip: string; host?: string; reason: string }[] = [];
          let packets = 0;
          const arp = parsed.some((m) => m.kind === "arp");
          for (const t of inside) {
            const h = t.host!;
            let reason = "";
            for (const m of parsed) {
              const time = start + packets / pps / 60;
              let v: Verdict;
              let answered = "";
              let sent = 1;
              if (m.kind === "arp") {
                v = { act: "pass", rule: "l2-arp", sensor: "host" };
                answered = "arp-response";
              } else if (m.kind === "icmp") {
                v = firewall(pos, t.addr, h, 0, "tcp", true, false);
                if (pos === "internet" && t.addr === h.publicIp) v = { act: PUBLISHED[h.name]?.ping ? "pass" : "drop", rule: PUBLISHED[h.name]?.ping ? "perimeter-icmp" : "perimeter-default-deny", sensor: "network" };
                // Windows Defender Firewall default holatda echo so'rovini o'tkazmaydi
                if (v.act === "pass" && !isWindows(h)) answered = "echo-reply";
              } else {
                const r = exchangeFor(pos, t, m.port, m.kind === "tcp-syn" ? "syn" : "ack", 1);
                v = r.verdict;
                sent = r.sent;
                const back = r.exchange.find((p) => p.dir === "<-" && p.proto === "tcp");
                if (back) answered = `${m.name} -> ${back.flags}`;
              }
              if (!answered && m.kind !== "tcp-syn" && m.kind !== "tcp-ack") sent = 2;
              packets += sent;
              record(pos, t, m.port, m.kind === "arp" ? "arp" : m.kind === "icmp" ? "icmp" : "tcp", m.kind === "tcp-syn" ? "S" : m.kind === "tcp-ack" ? "A" : "-", v, time);
              reason ||= answered;
            }
            if (reason) up.push({ ip: t.addr, host: h.name, reason });
          }
          // bo'sh manzillar: hisob analitik (har usulga 2 ta javobsiz paket)
          packets += (c.size - inside.length) * (arp && parsed.length === 1 ? 2 : parsed.length * 2);
          return { up, packets };
        }

        const effectivePps = (timing: number | undefined, rate: number | undefined, notes: string[]) => {
          const tm = timing ?? 3;
          if (!Number.isInteger(tm) || tm < 0 || tm > 5) return fail("net.scan", "timing 0..5 bo'lishi kerak (T0..T5)");
          if (rate !== undefined && !(rate > 0)) return fail("net.scan", "rate musbat son bo'lishi kerak (paket/s)");
          const want = Math.min(TIMING_PPS[tm], rate ?? Infinity);
          if (eng.rateLimit && want > eng.rateLimit) {
            notes.push(`tezlik RoE chegarasiga tushirildi: ${eng.rateLimit} paket/s`);
            return eng.rateLimit;
          }
          return want;
        };
        const windowNote = (notes: string[]) => {
          if (eng.now > eng.window.end) notes.push("DIQQAT: skan test oynasidan tashqarida tugadi; RoE bo'yicha oldindan to'xtatish kerak edi");
        };

        /** Host discovery: qaysi manzillar tirik. Usullar: "arp" (faqat o'z segmenti), "icmp", "tcp-syn:443", "tcp-ack:80". */
        function discover(range: string, opts: { methods?: string[]; rate?: number; timing?: number } = {}): DiscoverResult {
          const { c, inside } = checkBlock("discovery", range);
          const methods = opts.methods ?? (sameSegment(c.cidr) ? ["arp"] : ["icmp", "tcp-syn:443", "tcp-ack:80"]);
          if (!methods.length) fail("net.discover", "methods bo'sh");
          const notes: string[] = [];
          const pps = effectivePps(opts.timing, opts.rate, notes);
          const start = eng.now;
          const before = alerts.length;
          const { up, packets } = sweep(c.cidr, inside, methods, start, pps);
          const seconds = packets / pps;
          eng.now = start + seconds / 60;
          runIds();
          const res: DiscoverResult = {
            from: pos, range: c.cidr, methods, up, scanned: c.size, packets, seconds: r3(seconds), duration: fmtDur(seconds), alerts: alerts.slice(before),
            print() {
              console.log(`Discovery ${c.cidr} (${pos}, ${methods.join(", ")}): ${up.length}/${c.size} tirik, ${packets} paket, ${fmtDur(seconds)}`);
              table(up, ["ip", "host", "reason"]);
              for (const n of notes) console.log(`! ${n}`);
            },
          };
          return res;
        }

        /**
         * Port skan. targets: IP, nom, IPv6, CIDR yoki ularning ro'yxati. ports: "top100" (default), "1-1024", "22,80",
         * "all" yoki son/massiv. type: syn (default), connect, udp, ack, fin, null, xmas. timing: 0..5, rate: paket/s.
         * versions: banner/probe orqali xizmat va versiya. CIDR uchun avval discovery (skipDiscovery: true bo'lsa har manzil).
         */
        function scan(targets: string | string[], opts: ScanOpts = {}): ScanResult {
          const type = opts.type ?? "syn";
          if (!(type in FLAGS)) fail("net.scan", `noma'lum skan turi: ${type}`);
          const proto = type === "udp" ? "udp" : "tcp";
          const ports = parsePorts(opts.ports, type === "udp");
          const retries = opts.retries ?? 1;
          const notes: string[] = [];
          const list = Array.isArray(targets) ? targets : [targets];
          if (!list.length) fail("net.scan", "nishon berilmagan");
          // avval barcha nishonlar RoE'dan o'tadi, keyin birorta paket "yuboriladi"
          const planned = list.map((q) => {
            if (!q.includes(":") && q.includes("/") && !q.endsWith("/32")) return { block: checkBlock("scan", q), single: undefined };
            const t = aim("scan", q.replace(/\/32$/, ""));
            authorizeTarget("scan", t, `${note} ${type} skan, ${ports.length} port`);
            return { block: undefined, single: t };
          });
          const pps = effectivePps(opts.timing, opts.rate, notes);
          const start = eng.now;
          const before = alerts.length;
          let packets = 0;
          let addresses = 0;
          let maxClosedUdp = 0;
          const rows: Row[] = [];
          const hosts: HostSummary[] = [];
          const queue: Target[] = [];
          let silentHosts = 0;
          for (const p of planned) {
            if (p.single) {
              queue.push(p.single);
              addresses++;
              continue;
            }
            const { c, inside } = p.block!;
            addresses += c.size;
            if (opts.skipDiscovery) {
              queue.push(...inside);
              silentHosts += c.size - inside.length;
            } else {
              const methods = sameSegment(c.cidr) ? ["arp"] : ["icmp", "tcp-syn:443", "tcp-ack:80"];
              const d = sweep(c.cidr, inside, methods, start + packets / pps / 60, pps);
              packets += d.packets;
              queue.push(...inside.filter((t) => d.up.some((u) => u.ip === t.addr)));
              notes.push(`${c.cidr}: discovery ${d.up.length} ta tirik host topdi; javob bermaganlari skan qilinmadi (skipDiscovery: true hammasini skanlaydi)`);
            }
          }
          for (const t of queue) {
            const h = t.host;
            const counts: Partial<Record<State, number>> = {};
            const results: { port: number; state: State; reason: string }[] = [];
            const opened: number[] = [];
            let logged = 0;
            let up = false;
            let closedUdp = 0;
            // Katta ro'yxatda faqat "maxsus" portlar alohida hisoblanadi, qolganlari bitta namunaga ko'paytiriladi.
            const special = new Set<number>([...(h?.services.map((s) => s.port) ?? []), ...(h ? PUBLISHED[h.name]?.tcp ?? [] : []), ...(h ? PUBLISHED[h.name]?.udp ?? [] : []), ...(h ? PUBLISHED[h.name]?.reject ?? [] : []), ...(h ? DMZ_ALLOW[h.name] ?? [] : []), ...ACL_DROP_TCP, ...ACL_REJECT_TCP]);
            let generic: ReturnType<typeof exchangeFor> | undefined;
            let idx = 0;
            for (const port of ports) {
              const isSpecial = special.has(port);
              const r = isSpecial ? exchangeFor(pos, t, port, type, retries) : (generic ??= exchangeFor(pos, t, port, type, retries));
              const state = classify(r.exchange);
              counts[state] = (counts[state] ?? 0) + 1;
              if (r.exchange.some((x) => x.dir === "<-")) up = true;
              if (proto === "udp" && state === "closed") closedUdp++;
              const time = start + (packets + idx) / pps / 60;
              if (logged < LOG_CAP || r.open) {
                record(pos, t, port, proto, FLAGS[type], r.verdict, time);
                logged++;
              }
              if (r.open) {
                opened.push(port);
                if (type === "connect") appLog(pos, t, port, "TCP ulanish darhol yopildi", time);
                if (opts.versions) appLog(pos, t, port, "versiya aniqlash so'rovi (banner/probe)", time);
                if (opts.versions) packets += 5;
              }
              idx += r.sent;
              if (isSpecial || ports.length <= 1024 || state !== classify(generic!.exchange)) results.push({ port, state, reason: r.reason });
            }
            packets += idx;
            maxClosedUdp = Math.max(maxClosedUdp, closedUdp);
            if (h && (h.services.length || up))
              emitAt(start + packets / pps / 60, { source: "fw", kind: "flow-summary", host: h.name, src: SOURCES[pos].ip, dst: t.addr, data: { proto, type, ports: ports.length, open: opened, states: { ...counts } } });
            const notShown: Partial<Record<State, number>> = {};
            for (const [s, n] of Object.entries(counts) as [State, number][]) if (s !== "open" && n > NOT_SHOWN_AFTER) notShown[s] = n;
            for (const r of results.sort((a, b) => a.port - b.port)) {
              if (notShown[r.state]) continue;
              rows.push(fillService({ ip: t.addr, host: h?.name, port: r.port, proto, state: r.state, reason: r.reason }, h, !!opts.versions));
              if (r.state === "open") noteExposure(pos, t, r.port, proto, fmtTime(start));
            }
            hosts.push({ ip: t.addr, host: h?.name, up, counts, notShown });
          }
          if (silentHosts) {
            packets += silentHosts * ports.length * (1 + retries);
            notes.push(`${silentHosts} ta bo'sh manzil ham skanlandi: javob yo'q, vaqt va paket sarfi hisobga olindi`);
          }
          let seconds = packets / pps;
          if (maxClosedUdp > seconds) {
            // Linux ICMP port unreachable'ni taxminan sekundiga 1 ta yuboradi (nmap UDP scan hujjati)
            seconds = maxClosedUdp;
            notes.push("UDP: nishon ICMP 'port unreachable' javoblarini cheklaydi (~1/s), skan shu tezlikka bog'lanib qoldi");
          }
          eng.now = start + seconds / 60;
          windowNote(notes);
          runIds();
          const out: ScanResult = {
            from: pos, type, rows, hosts, addresses, portsPerHost: ports.length, packets, rate: r3(pps), seconds: r3(seconds), duration: fmtDur(seconds),
            started: fmtTime(start), finished: eng.time, alerts: alerts.slice(before), notes,
            print() {
              console.log(`Skan (${type}, ${pos} ${SOURCES[pos].ip}): ${addresses} manzil x ${ports.length} port, ${packets} paket, ${fmtDur(seconds)}`);
              for (const hs of hosts) {
                const hidden = Object.entries(hs.notShown).map(([s, n]) => `${n} ${s}`).join(", ");
                console.log(`\n${hs.ip}${hs.host ? ` (${hs.host})` : ""}${hidden ? `  ko'rsatilmagan: ${hidden}` : ""}`);
                const mine = rows.filter((r) => r.ip === hs.ip);
                const cols = ["port", "state", "service", "reason", ...(opts.versions ? ["product", "version"] : [])];
                if (mine.length) table(mine.map((r) => ({ ...r, port: `${r.port}/${r.proto}` })), cols);
              }
              for (const n of notes) console.log(`! ${n}`);
            },
          };
          return out;
        }

        /** Ochiq portlarga banner/probe: xizmat, mahsulot, versiya va ishonch darajasi (0..10). */
        function services(input: Row[] | { rows: Row[] }): Row[] {
          const list = Array.isArray(input) ? input : input.rows;
          const todo = list.filter((r) => r.state === "open" || r.state === "open|filtered").map((r) => ({ row: r, t: aim("scan", r.ip) }));
          for (const { row, t } of todo) authorizeTarget("scan", t, `${note} versiya ${row.port}/${row.proto}`);
          const out = todo.map(({ row, t }) => {
            const r = exchangeFor(pos, t, row.port, row.proto === "udp" ? "udp" : "connect", 1);
            record(pos, t, row.port, row.proto, row.proto === "udp" ? "" : "S", r.verdict, eng.now);
            if (r.open) appLog(pos, t, row.port, "versiya aniqlash so'rovi (banner/probe)", eng.now);
            eng.advance(5 / 60);
            return fillService({ ip: row.ip, host: t.host?.name ?? row.host, port: row.port, proto: row.proto, state: r.open ? "open" : classify(r.exchange) }, t.host, true);
          });
          runIds();
          return out;
        }

        /** TLS inventarizatsiyasi: protokol versiyalari, shifr to'plamlari, sertifikat va zaif sozlamalar. */
        function tls(target: string, port = 443): TlsResult {
          const t = aim("scan", target);
          authorizeTarget("scan", t, `${note} tls ${port}`);
          const r = exchangeFor(pos, t, port, "connect", 1);
          record(pos, t, port, "tcp", "S", r.verdict, eng.now);
          const name = t.host?.name ?? t.query;
          const conf = t.host ? TLS[`${t.host.name}:${port}`] : undefined;
          if (r.open) appLog(pos, t, port, "TLS ClientHello (inventarizatsiya)", eng.now);
          eng.advance(2 / 60);
          runIds();
          if (!r.open) return { ok: false, host: name, port, reason: `port ${classify(r.exchange)}: TLS handshake bo'lmadi (${r.reason})` };
          if (!conf) return { ok: false, host: name, port, reason: "bu portda TLS yo'q yoki modelda sertifikati berilmagan" };
          const c = JSON.parse(JSON.stringify(conf)) as TlsConf;
          const versions = Object.keys(c.suites);
          const all = Object.values(c.suites).flat();
          const daysLeft = Math.floor((parseTime(c.cert.notAfter) - eng.now) / 1440);
          const issues: TlsIssue[] = [];
          const add = (id: string, severity: TlsIssue["severity"], text: string, fix: string) => issues.push({ id, severity, text, fix });
          const old = versions.filter((v) => v === "TLSv1.0" || v === "TLSv1.1");
          if (old.length) add("old-protocol", "medium", `eskirgan ${old.join(", ")} yoqilgan (RFC 8996)`, "Faqat TLS 1.2 va 1.3 qoldiring.");
          if (!versions.includes("TLSv1.3")) add("no-tls13", "info", "TLS 1.3 yo'q (RFC 9325 uni qo'llashni tavsiya qiladi)", "TLS 1.3 ni yoqing.");
          if (all.some((s) => s.name.includes("3DES"))) add("3des", "medium", "3DES (64-bit blok, Sweet32, CVE-2016-2183)", "3DES to'plamlarini o'chiring.");
          if (all.some((s) => s.name.startsWith("TLS_RSA_"))) add("no-forward-secrecy", "low", "RSA key transport: forward secrecy yo'q (RFC 9325 4.1)", "Faqat (EC)DHE to'plamlarini qoldiring.");
          if (all.some((s) => s.name.includes("_CBC_"))) add("cbc", "low", "CBC rejimidagi (AEAD bo'lmagan) to'plamlar", "AEAD (GCM, ChaCha20-Poly1305) to'plamlariga o'ting.");
          if (daysLeft < 0) add("cert-expired", "high", `sertifikat muddati ${c.cert.notAfter} da tugagan`, "Sertifikatni yangilang va avtomatik yangilashni sozlang.");
          else if (daysLeft <= 30) add("cert-expiring", "low", `sertifikat ${daysLeft} kundan keyin tugaydi`, "Avtomatik yangilashni sozlang.");
          if (c.cert.issuer === c.cert.subject) add("self-signed", "medium", "o'zi imzolagan sertifikat: mijoz serverni tekshira olmaydi", "Ishonchli yoki ichki CA'dan sertifikat oling.");
          for (const i of issues)
            if (i.severity !== "info")
              addFinding({
                id: `NET-TLS-${name.split(".")[0]}-${port}-${i.id}`, title: `${name}:${port}: ${i.text}`, severity: i.severity, asset: `${name}:${port}`, category: "TLS",
                evidence: [`${eng.time}: versiyalar ${versions.join(", ")}; subject ${c.cert.subject}, notAfter ${c.cert.notAfter}`],
                impact: "Shifrlangan aloqaning maxfiyligi yoki server haqiqiyligi zaiflashadi.", recommendation: i.fix, refs: ["RFC 9325", "RFC 8996"],
              });
          return { ok: true, host: name, ip: t.addr, port, versions, suites: c.suites, cert: c.cert, daysLeft, issues };
        }

        return { position: pos, source: SOURCES[pos].ip, probe, discover, scan, services, tls };
      }

      return {
        ...view("internet"),
        /** Pentester joylashuvini tanlaydi: "internet" (default), "corp" (ofis noutbuki/VPN), "dmz". */
        from: (position: Position) => view(position),
        classify,
        /** Ko'p ishlatiladigan portlar ro'yxati (nmap-services chastotasi bo'yicha). */
        topPorts: (proto: "tcp" | "udp" = "tcp") => (proto === "udp" ? TOP_UDP : TOP_TCP).slice(),
        /** Dual-stack host'lar: nom va IPv6 manzil (real ishda DNS AAAA yozuvlaridan olinadi). */
        ipv6: () => Object.entries(HOST_V6).map(([host, ip]) => ({ host, ip })),
        /** Himoyachining IDS qoidalari (nusxa). */
        idsRules: () => rules.map((r) => ({ ...r })),
        /** Himoyachi qoidasini qo'shadi (mashq: o'z chegarangiz). Keyingi amallardan boshlab ishlaydi. */
        addIdsRule(rule: IdsRule) {
          if (!rule.name || !["port", "host", "stealth-flags"].includes(rule.distinct) || !(rule.threshold >= 1) || !(rule.windowSec > 0))
            fail("net.addIdsRule", 'kerak: { name, distinct: "port"|"host"|"stealth-flags", threshold >= 1, windowSec > 0 }');
          rules.push({ ...rule });
        },
        /** Himoyachi nimani ko'rdi: yozilgan probe hodisalari va alertlar. */
        noise: () => ({ ...totals, alerts: alerts.slice() }),
        /** noise() ni chop etadi. */
        printNoise() {
          console.log(`Loglangan probe: ${totals.probes} (allow ${totals.allowed}, deny ${totals.dropped}, reject ${totals.rejected}); alert: ${alerts.length}`);
          if (alerts.length) table(alerts, ["time", "source", "rule", "dst", "message"]);
        },
        /** Shu paytgacha kuzatilgan ekspozitsiya va TLS topilmalari. */
        findings: () => [...found.values()].map((f) => ({ ...f, evidence: f.evidence.slice() })),
      };
    }

    return { make, classify };
  })();
  INSTALL.push((lab) => {
    lab.net = net.make(lab);
  });

  // ================================================================ 30-vuln.ts
  // ---------------------------------------------------------------- zaifliklarni tahlil qilish (4-modul: PT.cvss, PT.epss, PT.version, PT.cpe, lab.vuln)
  // CVSS 3.1 (spetsifikatsiya formulasi) va CVSS 4.0 (FIRST rasmiy kalkulyatori algoritmi: macrovector jadvali va
  // interpolatsiya), versiya taqqoslash (dpkg algoritmi), CPE 2.3, o'quv advisory bazasi, skaner modeli
  // (autentifikatsiyasiz va autentifikatsiyali), ta'sirsiz tasdiqlash va prioritetlash.
  // Tasdiqlash = versiya, paket yoki konfiguratsiya dalili. Ekspluatatsiya yo'q va bo'lmaydi.
  //
  //   pt.cvss.score("CVSS:3.1/AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:H/A:H")      // { version: "3.1", score: 8.1, severity: "High", ... }
  //   pt.cvss.score("CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N")   // 9.3, macroVector "000200"
  //   const lab = pt.lab();
  //   const a = lab.vuln.scan("10.20.0.0/16");                  // tarmoqdan, autentifikatsiyasiz
  //   const b = lab.vuln.scan("10.20.0.0/16", { auth: true });  // paket inventarizatsiyasi bilan
  //   lab.vuln.compare(a, b);                                   // faqat bittasida chiqqan topilmalar
  //   lab.vuln.verify("CVE-2024-6387@www:22");                  // ta'sirsiz tasdiqlash
  //   lab.vuln.prioritize(b.findings).print();
  //
  // Manbalar:
  //   CVSS 3.1: https://www.first.org/cvss/v3.1/specification-document (7-bo'lim formulalari, Roundup ta'rifi)
  //   CVSS 4.0: https://github.com/FIRSTdotorg/cvss-v4-calculator (cvss_lookup.js, max_composed.js, max_severity.js,
  //             cvss_score.js; Copyright FIRST, Red Hat, and contributors; BSD-2-Clause). Jadval va algoritm shu yerga
  //             TypeScript'ga ko'chirilgan; RedHatProductSecurity/cvss test vektorlari bilan solishtirilgan.
  //   dpkg versiya taqqoslash: deb-version(7), dpkg lib/dpkg/version.c (verrevcmp)
  //   CPE 2.3: NISTIR 7695 (formatted string binding)
  //   EPSS: https://www.first.org/epss/ (30 kunlik ekspluatatsiya ehtimoli va persentil)
  //   Real CVE ma'lumotlari: Ubuntu CVE tracker (ubuntu.com/security/cves/<id>.json), CISA KEV katalogi 2026.12.18
  //   (github.com/cisagov/kev-data), 2026-12-21 da tekshirilgan.
  const vulnPart = (() => {
    type Severity = "critical" | "high" | "medium" | "low" | "info";
    type Rating = "None" | "Low" | "Medium" | "High" | "Critical";

    // ============================================================== CVSS umumiy
    const rating = (s: number): Rating => (s === 0 ? "None" : s < 4 ? "Low" : s < 7 ? "Medium" : s < 9 ? "High" : "Critical");
    const toSeverity = (r: Rating): Severity => (r === "None" ? "info" : (r.toLowerCase() as Severity));

    type MetricDef = { name: string; values: Record<string, string>; required?: boolean };
    const V31: Record<string, MetricDef> = {
      AV: { name: "Attack Vector (hujum yo'li)", required: true, values: { N: "tarmoq orqali, masofadan", A: "qo'shni tarmoqdan (bir segment, Bluetooth, VPN ichidan)", L: "lokal: tizimga kirish yoki foydalanuvchini fayl ochishga undash kerak", P: "jismoniy kirish kerak" } },
      AC: { name: "Attack Complexity (murakkablik)", required: true, values: { L: "maxsus shart yo'q, takrorlanadi", H: "hujumchi nazoratidan tashqari shartlar kerak (poyga, muhitni bilish)" } },
      PR: { name: "Privileges Required (kerakli huquq)", required: true, values: { N: "autentifikatsiyasiz", L: "oddiy foydalanuvchi huquqi", H: "administrator huquqi" } },
      UI: { name: "User Interaction (foydalanuvchi ishtiroki)", required: true, values: { N: "kerak emas", R: "foydalanuvchi biror amal qilishi kerak" } },
      S: { name: "Scope (ko'lam)", required: true, values: { U: "ta'sir zaif komponent ichida qoladi", C: "ta'sir boshqa xavfsizlik chegarasiga o'tadi" } },
      C: { name: "Confidentiality (maxfiylik)", required: true, values: { H: "barcha ma'lumot ochiladi", L: "qisman, nazoratsiz", N: "ta'sir yo'q" } },
      I: { name: "Integrity (yaxlitlik)", required: true, values: { H: "istalgan ma'lumotni o'zgartirish", L: "qisman o'zgartirish", N: "ta'sir yo'q" } },
      A: { name: "Availability (mavjudlik)", required: true, values: { H: "xizmat to'liq to'xtaydi", L: "qisman pasayish", N: "ta'sir yo'q" } },
      E: { name: "Exploit Code Maturity (temporal)", values: { X: "aniqlanmagan", H: "yuqori: ishonchli vosita mavjud", F: "funksional kod mavjud", P: "proof-of-concept", U: "isbotlanmagan" } },
      RL: { name: "Remediation Level (temporal)", values: { X: "aniqlanmagan", U: "tuzatish yo'q", W: "vaqtinchalik yechim", T: "vaqtinchalik tuzatish", O: "rasmiy tuzatish" } },
      RC: { name: "Report Confidence (temporal)", values: { X: "aniqlanmagan", C: "tasdiqlangan", R: "asosli", U: "noma'lum" } },
      CR: { name: "Confidentiality Requirement (muhit)", values: { X: "aniqlanmagan", H: "yuqori", M: "o'rta", L: "past" } },
      IR: { name: "Integrity Requirement (muhit)", values: { X: "aniqlanmagan", H: "yuqori", M: "o'rta", L: "past" } },
      AR: { name: "Availability Requirement (muhit)", values: { X: "aniqlanmagan", H: "yuqori", M: "o'rta", L: "past" } },
    };
    for (const k of ["AV", "AC", "PR", "UI", "S", "C", "I", "A"]) V31["M" + k] = { name: `Modified ${V31[k].name} (muhit)`, values: { X: "base qiymati ishlatiladi", ...V31[k].values } };

    const V40: Record<string, MetricDef> = {
      AV: { name: "Attack Vector (hujum yo'li)", required: true, values: V31.AV.values },
      AC: { name: "Attack Complexity (himoya mexanizmini aylanib o'tish)", required: true, values: { L: "maxsus harakat kerak emas", H: "ASLR, kalit kabi himoyani aylanib o'tish kerak" } },
      AT: { name: "Attack Requirements (tashqi shartlar)", required: true, values: { N: "shart yo'q", P: "maxsus holat kerak (poyga, MITM pozitsiyasi, sozlama)" } },
      PR: { name: "Privileges Required (kerakli huquq)", required: true, values: V31.PR.values },
      UI: { name: "User Interaction (foydalanuvchi ishtiroki)", required: true, values: { N: "kerak emas", P: "passiv: odatiy ishni qilayotganda", A: "aktiv: foydalanuvchi ataylab biror amal qiladi" } },
      VC: { name: "Vulnerable System Confidentiality", required: true, values: V31.C.values },
      VI: { name: "Vulnerable System Integrity", required: true, values: V31.I.values },
      VA: { name: "Vulnerable System Availability", required: true, values: V31.A.values },
      SC: { name: "Subsequent System Confidentiality (keyingi tizimlar)", required: true, values: V31.C.values },
      SI: { name: "Subsequent System Integrity (keyingi tizimlar)", required: true, values: V31.I.values },
      SA: { name: "Subsequent System Availability (keyingi tizimlar)", required: true, values: V31.A.values },
      E: { name: "Exploit Maturity (threat)", values: { X: "aniqlanmagan (eng yomoni, A deb olinadi)", A: "hujumlar kuzatilgan yoki vosita ochiq", P: "PoC ochiq, hujum kuzatilmagan", U: "ma'lumot yo'q" } },
      CR: V31.CR, IR: V31.IR, AR: V31.AR,
      S: { name: "Safety (supplemental)", values: { X: "aniqlanmagan", N: "ahamiyatsiz", P: "jismoniy xavfsizlikka ta'sir" } },
      AU: { name: "Automatable (supplemental)", values: { X: "aniqlanmagan", N: "yo'q", Y: "ha: hujumni avtomatlashtirish mumkin" } },
      R: { name: "Recovery (supplemental)", values: { X: "aniqlanmagan", A: "avtomatik", U: "foydalanuvchi tiklaydi", I: "tiklab bo'lmaydi" } },
      V: { name: "Value Density (supplemental)", values: { X: "aniqlanmagan", D: "tarqoq", C: "jamlangan" } },
      RE: { name: "Vulnerability Response Effort (supplemental)", values: { X: "aniqlanmagan", L: "past", M: "o'rta", H: "yuqori" } },
      U: { name: "Provider Urgency (supplemental)", values: { X: "aniqlanmagan", Clear: "Clear", Green: "Green", Amber: "Amber", Red: "Red" } },
    };
    for (const k of ["AV", "AC", "AT", "PR", "UI", "VC", "VI", "VA", "SC"]) V40["M" + k] = { name: `Modified ${V40[k].name} (muhit)`, values: { X: "base qiymati", ...V40[k].values } };
    for (const k of ["SI", "SA"]) V40["M" + k] = { name: `Modified ${V40[k].name} (muhit)`, values: { X: "base qiymati", S: "inson xavfsizligiga ta'sir (Safety)", ...V40[k].values } };

    type Parsed = { version: "3.1" | "4.0"; vector: string; metrics: Record<string, string> };
    function parse(vector: string): Parsed {
      const v = String(vector).trim();
      const m = /^CVSS:(3\.1|4\.0)\/(.+)$/.exec(v);
      if (!m) return fail("cvss.parse", `vektor "CVSS:3.1/..." yoki "CVSS:4.0/..." bilan boshlanishi kerak: ${v}`);
      const version = m[1] as "3.1" | "4.0";
      const defs = version === "3.1" ? V31 : V40;
      const metrics: Record<string, string> = {};
      for (const part of m[2].split("/")) {
        const [k, val, extra] = part.split(":");
        if (!k || val === undefined || extra !== undefined) fail("cvss.parse", `noto'g'ri bo'lak "${part}"`);
        if (!defs[k]) fail("cvss.parse", `CVSS ${version} da "${k}" metrikasi yo'q`);
        if (k in metrics) fail("cvss.parse", `"${k}" ikki marta berilgan`);
        if (!(val in defs[k].values)) fail("cvss.parse", `${k}:${val} noto'g'ri; mumkin: ${Object.keys(defs[k].values).join(", ")}`);
        metrics[k] = val;
      }
      const missing = Object.keys(defs).filter((k) => defs[k].required && !(k in metrics));
      if (missing.length) fail("cvss.parse", `majburiy metrikalar yo'q: ${missing.join(", ")}`);
      for (const k of Object.keys(defs)) if (!(k in metrics)) metrics[k] = "X";
      return { version, vector: v, metrics };
    }

    // ============================================================== CVSS 3.1
    /** Spetsifikatsiyadagi Roundup: suzuvchi nuqta xatosiz yuqoriga 1 xonagacha yaxlitlash. */
    function roundup(x: number) {
      const i = Math.round(x * 100000);
      return i % 10000 === 0 ? i / 100000 : (Math.floor(i / 10000) + 1) / 10;
    }
    const W31 = {
      AV: { N: 0.85, A: 0.62, L: 0.55, P: 0.2 } as Record<string, number>,
      AC: { L: 0.77, H: 0.44 } as Record<string, number>,
      UI: { N: 0.85, R: 0.62 } as Record<string, number>,
      CIA: { H: 0.56, L: 0.22, N: 0 } as Record<string, number>,
      E: { X: 1, H: 1, F: 0.97, P: 0.94, U: 0.91 } as Record<string, number>,
      RL: { X: 1, U: 1, W: 0.97, T: 0.96, O: 0.95 } as Record<string, number>,
      RC: { X: 1, C: 1, R: 0.96, U: 0.92 } as Record<string, number>,
      REQ: { X: 1, H: 1.5, M: 1, L: 0.5 } as Record<string, number>,
    };
    const pr31 = (pr: string, changed: boolean) => (pr === "N" ? 0.85 : pr === "L" ? (changed ? 0.68 : 0.62) : changed ? 0.5 : 0.27);

    function score31(p: Parsed) {
      const x = p.metrics;
      const changed = x.S === "C";
      const iss = 1 - (1 - W31.CIA[x.C]) * (1 - W31.CIA[x.I]) * (1 - W31.CIA[x.A]);
      const impact = changed ? 7.52 * (iss - 0.029) - 3.25 * Math.pow(iss - 0.02, 15) : 6.42 * iss;
      const exploitability = 8.22 * W31.AV[x.AV] * W31.AC[x.AC] * pr31(x.PR, changed) * W31.UI[x.UI];
      const base = impact <= 0 ? 0 : roundup(Math.min((changed ? 1.08 : 1) * (impact + exploitability), 10));
      const tmul = W31.E[x.E] * W31.RL[x.RL] * W31.RC[x.RC];
      const temporal = roundup(base * tmul);
      // muhit: M* metrikasi X bo'lsa base qiymati olinadi
      const mm = (k: string) => (x["M" + k] && x["M" + k] !== "X" ? x["M" + k] : x[k]);
      const mChanged = mm("S") === "C";
      const miss = Math.min(1 - (1 - W31.REQ[x.CR] * W31.CIA[mm("C")]) * (1 - W31.REQ[x.IR] * W31.CIA[mm("I")]) * (1 - W31.REQ[x.AR] * W31.CIA[mm("A")]), 0.915);
      const mImpact = mChanged ? 7.52 * (miss - 0.029) - 3.25 * Math.pow(miss * 0.9731 - 0.02, 13) : 6.42 * miss;
      const mExpl = 8.22 * W31.AV[mm("AV")] * W31.AC[mm("AC")] * pr31(mm("PR"), mChanged) * W31.UI[mm("UI")];
      const environmental = mImpact <= 0 ? 0 : roundup(roundup(Math.min((mChanged ? 1.08 : 1) * (mImpact + mExpl), 10)) * tmul);
      const hasT = ["E", "RL", "RC"].some((k) => x[k] !== "X");
      const hasE = Object.keys(x).some((k) => (k.startsWith("M") || ["CR", "IR", "AR"].includes(k)) && x[k] !== "X");
      const score = hasE ? environmental : hasT ? temporal : base;
      const r = rating(score);
      return {
        version: "3.1" as const, vector: p.vector, score, severity: r, base, temporal, environmental,
        baseSeverity: rating(base), impact: r3(Math.max(impact, 0)), exploitability: r3(exploitability), metrics: p.metrics,
      };
    }

    // ============================================================== CVSS 4.0 (FIRST kalkulyatori algoritmi)
    // macrovector -> ball jadvali (cvss_lookup.js, 270 ta yozuv)
    const LOOKUP_TEXT = "000000:10 000001:9.9 000010:9.8 000011:9.5 000020:9.5 000021:9.2 000100:10 000101:9.6 000110:9.3 000111:8.7 000120:9.1 000121:8.1 000200:9.3 000201:9 000210:8.9 000211:8 000220:8.1 000221:6.8 001000:9.8 001001:9.5 001010:9.5 001011:9.2 001020:9 001021:8.4 001100:9.3 001101:9.2 001110:8.9 001111:8.1 001120:8.1 001121:6.5 001200:8.8 001201:8 001210:7.8 001211:7 001220:6.9 001221:4.8 002001:9.2 002011:8.2 002021:7.2 002101:7.9 002111:6.9 002121:5 002201:6.9 002211:5.5 002221:2.7 010000:9.9 010001:9.7 010010:9.5 010011:9.2 010020:9.2 010021:8.5 010100:9.5 010101:9.1 010110:9 010111:8.3 010120:8.4 010121:7.1 010200:9.2 010201:8.1 010210:8.2 010211:7.1 010220:7.2 010221:5.3 011000:9.5 011001:9.3 011010:9.2 011011:8.5 011020:8.5 011021:7.3 011100:9.2 011101:8.2 011110:8 011111:7.2 011120:7 011121:5.9 011200:8.4 011201:7 011210:7.1 011211:5.2 011220:5 011221:3 012001:8.6 012011:7.5 012021:5.2 012101:7.1 012111:5.2 012121:2.9 012201:6.3 012211:2.9 012221:1.7 100000:9.8 100001:9.5 100010:9.4 100011:8.7 100020:9.1 100021:8.1 100100:9.4 100101:8.9 100110:8.6 100111:7.4 100120:7.7 100121:6.4 100200:8.7 100201:7.5 100210:7.4 100211:6.3 100220:6.3 100221:4.9 101000:9.4 101001:8.9 101010:8.8 101011:7.7 101020:7.6 101021:6.7 101100:8.6 101101:7.6 101110:7.4 101111:5.8 101120:5.9 101121:5 101200:7.2 101201:5.7 101210:5.7 101211:5.2 101220:5.2 101221:2.5 102001:8.3 102011:7 102021:5.4 102101:6.5 102111:5.8 102121:2.6 102201:5.3 102211:2.1 102221:1.3 110000:9.5 110001:9 110010:8.8 110011:7.6 110020:7.6 110021:7 110100:9 110101:7.7 110110:7.5 110111:6.2 110120:6.1 110121:5.3 110200:7.7 110201:6.6 110210:6.8 110211:5.9 110220:5.2 110221:3 111000:8.9 111001:7.8 111010:7.6 111011:6.7 111020:6.2 111021:5.8 111100:7.4 111101:5.9 111110:5.7 111111:5.7 111120:4.7 111121:2.3 111200:6.1 111201:5.2 111210:5.7 111211:2.9 111220:2.4 111221:1.6 112001:7.1 112011:5.9 112021:3 112101:5.8 112111:2.6 112121:1.5 112201:2.3 112211:1.3 112221:0.6 200000:9.3 200001:8.7 200010:8.6 200011:7.2 200020:7.5 200021:5.8 200100:8.6 200101:7.4 200110:7.4 200111:6.1 200120:5.6 200121:3.4 200200:7 200201:5.4 200210:5.2 200211:4 200220:4 200221:2.2 201000:8.5 201001:7.5 201010:7.4 201011:5.5 201020:6.2 201021:5.1 201100:7.2 201101:5.7 201110:5.5 201111:4.1 201120:4.6 201121:1.9 201200:5.3 201201:3.6 201210:3.4 201211:1.9 201220:1.9 201221:0.8 202001:6.4 202011:5.1 202021:2 202101:4.7 202111:2.1 202121:1.1 202201:2.4 202211:0.9 202221:0.4 210000:8.8 210001:7.5 210010:7.3 210011:5.3 210020:6 210021:5 210100:7.3 210101:5.5 210110:5.9 210111:4 210120:4.1 210121:2 210200:5.4 210201:4.3 210210:4.5 210211:2.2 210220:2 210221:1.1 211000:7.5 211001:5.5 211010:5.8 211011:4.5 211020:4 211021:2.1 211100:6.1 211101:5.1 211110:4.8 211111:1.8 211120:2 211121:0.9 211200:4.6 211201:1.8 211210:1.7 211211:0.7 211220:0.8 211221:0.2 212001:5.3 212011:2.4 212021:1.4 212101:2.4 212111:1.2 212121:0.5 212201:1 212211:0.3 212221:0.1";
    const LOOKUP = new Map<string, number>(LOOKUP_TEXT.split(" ").map((p) => { const [k, v] = p.split(":"); return [k, Number(v)]; }));
    // har EQ darajasidagi eng og'ir vektorlar (max_composed.js)
    const MAX_COMPOSED: Record<string, Record<string, string[] | Record<string, string[]>>> = {
      eq1: { 0: ["AV:N/PR:N/UI:N/"], 1: ["AV:A/PR:N/UI:N/", "AV:N/PR:L/UI:N/", "AV:N/PR:N/UI:P/"], 2: ["AV:P/PR:N/UI:N/", "AV:A/PR:L/UI:P/"] },
      eq2: { 0: ["AC:L/AT:N/"], 1: ["AC:H/AT:N/", "AC:L/AT:P/"] },
      eq3: {
        0: { 0: ["VC:H/VI:H/VA:H/CR:H/IR:H/AR:H/"], 1: ["VC:H/VI:H/VA:L/CR:M/IR:M/AR:H/", "VC:H/VI:H/VA:H/CR:M/IR:M/AR:M/"] },
        1: {
          0: ["VC:L/VI:H/VA:H/CR:H/IR:H/AR:H/", "VC:H/VI:L/VA:H/CR:H/IR:H/AR:H/"],
          1: ["VC:L/VI:H/VA:L/CR:H/IR:M/AR:H/", "VC:L/VI:H/VA:H/CR:H/IR:M/AR:M/", "VC:H/VI:L/VA:H/CR:M/IR:H/AR:M/", "VC:H/VI:L/VA:L/CR:M/IR:H/AR:H/", "VC:L/VI:L/VA:H/CR:H/IR:H/AR:M/"],
        },
        2: { 1: ["VC:L/VI:L/VA:L/CR:H/IR:H/AR:H/"] },
      },
      eq4: { 0: ["SC:H/SI:S/SA:S/"], 1: ["SC:H/SI:H/SA:H/"], 2: ["SC:L/SI:L/SA:L/"] },
      eq5: { 0: ["E:A/"], 1: ["E:P/"], 2: ["E:U/"] },
    };
    // EQ ichidagi eng katta og'irlik masofasi (+1) (max_severity.js)
    const MAX_SEVERITY = {
      eq1: [1, 4, 5], eq2: [1, 2], eq3eq6: [[7, 6], [8, 8], [NaN, 10]], eq4: [6, 5, 4],
    };
    const LEVELS: Record<string, Record<string, number>> = {
      AV: { N: 0, A: 0.1, L: 0.2, P: 0.3 }, PR: { N: 0, L: 0.1, H: 0.2 }, UI: { N: 0, P: 0.1, A: 0.2 },
      AC: { L: 0, H: 0.1 }, AT: { N: 0, P: 0.1 },
      VC: { H: 0, L: 0.1, N: 0.2 }, VI: { H: 0, L: 0.1, N: 0.2 }, VA: { H: 0, L: 0.1, N: 0.2 },
      SC: { H: 0.1, L: 0.2, N: 0.3 }, SI: { S: 0, H: 0.1, L: 0.2, N: 0.3 }, SA: { S: 0, H: 0.1, L: 0.2, N: 0.3 },
      CR: { H: 0, M: 0.1, L: 0.2 }, IR: { H: 0, M: 0.1, L: 0.2 }, AR: { H: 0, M: 0.1, L: 0.2 },
    };

    /** Samarali qiymat: E:X -> A, CR/IR/AR:X -> H, M* berilgan bo'lsa base o'rniga. */
    function eff(x: Record<string, string>, k: string): string {
      const s = x[k];
      if (k === "E" && s === "X") return "A";
      if ((k === "CR" || k === "IR" || k === "AR") && s === "X") return "H";
      const mod = x["M" + k];
      if (mod !== undefined && mod !== "X") return mod;
      return s;
    }
    function macroVector(x: Record<string, string>): string {
      const g = (k: string) => eff(x, k);
      const eq1 = g("AV") === "N" && g("PR") === "N" && g("UI") === "N" ? 0 : (g("AV") === "N" || g("PR") === "N" || g("UI") === "N") && g("AV") !== "P" ? 1 : 2;
      const eq2 = g("AC") === "L" && g("AT") === "N" ? 0 : 1;
      const eq3 = g("VC") === "H" && g("VI") === "H" ? 0 : g("VC") === "H" || g("VI") === "H" || g("VA") === "H" ? 1 : 2;
      // MSI/MSA: faqat muhit metrikasi "S" (Safety) qiymatini oladi
      const eq4 = x.MSI === "S" || x.MSA === "S" ? 0 : g("SC") === "H" || g("SI") === "H" || g("SA") === "H" ? 1 : 2;
      const eq5 = g("E") === "A" ? 0 : g("E") === "P" ? 1 : 2;
      const eq6 = (g("CR") === "H" && g("VC") === "H") || (g("IR") === "H" && g("VI") === "H") || (g("AR") === "H" && g("VA") === "H") ? 0 : 1;
      return `${eq1}${eq2}${eq3}${eq4}${eq5}${eq6}`;
    }
    const valueIn = (metric: string, vec: string) => new RegExp(`(?:^|/)${metric}:([A-Z]+)/`).exec(vec)![1];

    function score40(p: Parsed) {
      const x = p.metrics;
      const mv = macroVector(x);
      const has = (ks: string[]) => ks.some((k) => x[k] !== "X");
      const nomenclature = `CVSS-B${has(["E"]) ? "T" : ""}${has(Object.keys(V40).filter((k) => k.startsWith("M") || ["CR", "IR", "AR"].includes(k))) ? "E" : ""}`;
      const done = (score: number) => {
        const r = rating(score);
        return { version: "4.0" as const, vector: p.vector, score, severity: r, macroVector: mv, nomenclature, metrics: x };
      };
      if (["VC", "VI", "VA", "SC", "SI", "SA"].every((k) => eff(x, k) === "N")) return done(0);
      let value = LOOKUP.get(mv)!;
      const [e1, e2, e3, e4, e5, e6] = mv.split("").map(Number);
      const look = (a: number[]) => LOOKUP.get(a.join("")) ?? NaN;
      const lower1 = look([e1 + 1, e2, e3, e4, e5, e6]);
      const lower2 = look([e1, e2 + 1, e3, e4, e5, e6]);
      let lower36: number;
      if (e3 === 0 && e6 === 0) {
        const left = look([e1, e2, e3, e4, e5, e6 + 1]);
        const right = look([e1, e2, e3 + 1, e4, e5, e6]);
        lower36 = left > right ? left : right;
      } else if (e3 === 1 && e6 === 0) lower36 = look([e1, e2, e3, e4, e5, e6 + 1]);
      else if ((e3 === 1 || e3 === 0) && e6 === 1) lower36 = look([e1, e2, e3 + 1, e4, e5, e6]);
      else lower36 = look([e1, e2, e3 + 1, e4, e5, e6 + 1]);
      const lower4 = look([e1, e2, e3, e4 + 1, e5, e6]);
      const lower5 = look([e1, e2, e3, e4, e5 + 1, e6]);

      // to'plamdagi eng og'ir vektorlar kombinatsiyalari
      const maxes: string[] = [];
      const m1 = MAX_COMPOSED.eq1[e1] as string[], m2 = MAX_COMPOSED.eq2[e2] as string[];
      const m36 = (MAX_COMPOSED.eq3[e3] as Record<string, string[]>)[e6], m4 = MAX_COMPOSED.eq4[e4] as string[], m5 = MAX_COMPOSED.eq5[e5] as string[];
      for (const a of m1) for (const b of m2) for (const c of m36) for (const d of m4) for (const e of m5) maxes.push(a + b + c + d + e);
      const keys = ["AV", "PR", "UI", "AC", "AT", "VC", "VI", "VA", "SC", "SI", "SA", "CR", "IR", "AR"];
      let dist: Record<string, number> = {};
      for (const mx of maxes) {
        dist = {};
        for (const k of keys) dist[k] = LEVELS[k][eff(x, k)] - LEVELS[k][valueIn(k, mx)];
        if (keys.some((k) => dist[k] < 0)) continue; // bu max mos emas, keyingisi
        break; // birinchi mos max yetarli (kalkulyatordagidek; hech biri mos bo'lmasa oxirgisi qoladi)
      }
      const cur = {
        eq1: dist.AV + dist.PR + dist.UI,
        eq2: dist.AC + dist.AT,
        eq36: dist.VC + dist.VI + dist.VA + dist.CR + dist.IR + dist.AR,
        eq4: dist.SC + dist.SI + dist.SA,
      };
      const step = 0.1;
      const parts: [number, number, number][] = [
        [value - lower1, cur.eq1, MAX_SEVERITY.eq1[e1] * step],
        [value - lower2, cur.eq2, MAX_SEVERITY.eq2[e2] * step],
        [value - lower36, cur.eq36, MAX_SEVERITY.eq3eq6[e3][e6] * step],
        [value - lower4, cur.eq4, MAX_SEVERITY.eq4[e4] * step],
        [value - lower5, 0, 1], // EQ5 uchun ulush har doim 0
      ];
      let n = 0, sum = 0;
      for (const [available, current, maxSev] of parts) {
        if (Number.isNaN(available)) continue; // pastroq macrovector yo'q
        n++;
        sum += available * (current / maxSev);
      }
      value -= n === 0 ? 0 : sum / n;
      value = Math.min(10, Math.max(0, value));
      // 1 xonagacha half-up; suzuvchi nuqta qoldig'i (8.549999...) 8.5 ga tushmasligi uchun avval 5 xonaga keltiriladi
      return done(Math.round(Number(value.toFixed(5)) * 10) / 10);
    }

    function score(vector: string) {
      const p = parse(vector);
      return p.version === "3.1" ? score31(p) : score40(p);
    }
    /** Har metrika: nomi, qiymati va o'zbekcha ma'nosi (X larsiz). */
    function explain(vector: string) {
      const p = parse(vector);
      const defs = p.version === "3.1" ? V31 : V40;
      const rows = Object.entries(p.metrics)
        .filter(([k, v]) => defs[k].required || v !== "X")
        .map(([k, v]) => ({ metrika: k, nomi: defs[k].name, qiymat: v, "ma'nosi": defs[k].values[v] }));
      const s = score(vector);
      return {
        rows, score: s,
        print() {
          table(rows, ["metrika", "nomi", "qiymat", "ma'nosi"]);
          console.log(`CVSS ${s.version}: ${s.score} (${s.severity})${"macroVector" in s ? `, macrovector ${s.macroVector}, ${s.nomenclature}` : ""}`);
        },
      };
    }
    PT.cvss = { parse, score, explain, severity: rating, roundup, macroVector: (v: string) => macroVector(parse(v).metrics) };

    // ============================================================== EPSS
    // EPSS: keyingi 30 kunda CVE'ga ekspluatatsiya faolligi kuzatilish ehtimoli (0..1) va persentil (shu ball yoki
    // undan pastlarining ulushi). Real qiymat har kuni yangilanadi; bu yerdagi raqamlar o'quv uchun.
    PT.epss = {
      describe(e: { epss: number; percentile: number }) {
        const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
        return `30 kun ichida ekspluatatsiya faolligi ehtimoli ${pct(e.epss)}; bu ball CVE'larning ${pct(e.percentile)} idan yuqori yoki teng.`;
      },
      /** 30 kunda kutilayotgan ekspluatatsiya qilingan CVE'lar soni (ehtimollar yig'indisi). */
      expected: (items: { epss: number }[]) => r3(items.reduce((a, i) => a + i.epss, 0)),
      /**
       * Chegara tanlash sifati: coverage = ekspluatatsiya qilinganlarning qanchasini ushladik,
       * efficiency = tanlanganlarning qanchasi haqiqatan ekspluatatsiya qilindi.
       */
      evaluate(items: { epss: number; exploited: boolean }[], threshold: number) {
        const sel = items.filter((i) => i.epss >= threshold);
        const hit = sel.filter((i) => i.exploited).length;
        const all = items.filter((i) => i.exploited).length;
        return { threshold, selected: sel.length, coverage: all ? r3(hit / all) : 0, efficiency: sel.length ? r3(hit / sel.length) : 0 };
      },
      /** Sun'iy o'quv to'plami (seed'li): { id, epss, cvss, exploited }. Real ma'lumot emas. */
      sample(n = 200, seed = 7) {
        const rnd = prng(seed);
        return Array.from({ length: n }, (_, i) => {
          const epss = r3(Math.pow(rnd(), 6)); // ko'p CVE past ehtimolli, ozi yuqori
          const cvss = Math.round((4 + rnd() * 6) * 10) / 10; // CVSS ehtimol bilan bog'liq emas
          return { id: `LAB-SAMPLE-${String(i + 1).padStart(3, "0")}`, epss, cvss, exploited: rnd() < epss };
        });
      },
    };

    // ============================================================== versiyalar va CPE
    /** dpkg verrevcmp: harf < belgilar, "~" hammasidan oldin, raqamlar son sifatida. */
    function verrevcmp(a: string, b: string): number {
      const order = (c: string) => (c === "" ? 0 : /\d/.test(c) ? 0 : /[A-Za-z]/.test(c) ? c.charCodeAt(0) : c === "~" ? -1 : c.charCodeAt(0) + 256);
      let i = 0, j = 0;
      const ch = (s: string, k: number) => s.charAt(k);
      const dig = (c: string) => c !== "" && /\d/.test(c);
      while (i < a.length || j < b.length) {
        let first = 0;
        while ((ch(a, i) && !dig(ch(a, i))) || (ch(b, j) && !dig(ch(b, j)))) {
          const ac = order(ch(a, i)), bc = order(ch(b, j));
          if (ac !== bc) return ac - bc;
          i++; j++;
        }
        while (ch(a, i) === "0") i++;
        while (ch(b, j) === "0") j++;
        while (dig(ch(a, i)) && dig(ch(b, j))) {
          if (!first) first = ch(a, i).charCodeAt(0) - ch(b, j).charCodeAt(0);
          i++; j++;
        }
        if (dig(ch(a, i))) return 1;
        if (dig(ch(b, j))) return -1;
        if (first) return first;
      }
      return 0;
    }
    function splitDeb(v: string) {
      const c = v.indexOf(":");
      const epoch = c >= 0 ? Number(v.slice(0, c)) : 0;
      const rest = c >= 0 ? v.slice(c + 1) : v;
      const d = rest.lastIndexOf("-");
      return { epoch, upstream: d >= 0 ? rest.slice(0, d) : rest, revision: d >= 0 ? rest.slice(d + 1) : "" };
    }
    const sign = (n: number) => (n > 0 ? 1 : n < 0 ? -1 : 0);
    /** Debian/Ubuntu paket versiyalari: epoch:upstream-revision. -1, 0 yoki 1. */
    function dpkgCompare(a: string, b: string): number {
      const x = splitDeb(a), y = splitDeb(b);
      if (x.epoch !== y.epoch) return sign(x.epoch - y.epoch);
      return sign(verrevcmp(x.upstream, y.upstream) || verrevcmp(x.revision, y.revision));
    }
    /** Mahsulot (upstream) versiyasi: "9.6p1", "16.4", "7.2.4". */
    const compare = (a: string, b: string) => sign(verrevcmp(a, b));
    type Range = { introduced?: string; fixed?: string };
    const inRange = (v: string, r: Range) => (!r.introduced || compare(v, r.introduced) >= 0) && (!r.fixed || compare(v, r.fixed) < 0);
    PT.version = { compare, dpkg: dpkgCompare, inRange, split: splitDeb };

    // CPE 2.3 formatted string: cpe:2.3:part:vendor:product:version:update:edition:language:sw_edition:target_sw:target_hw:other
    const CPE_FIELDS = ["part", "vendor", "product", "version", "update", "edition", "language", "sw_edition", "target_sw", "target_hw", "other"];
    PT.cpe = {
      parse(s: string) {
        const f = s.split(/(?<!\\):/);
        if (f.length !== 13 || f[0] !== "cpe" || f[1] !== "2.3") fail("cpe.parse", `CPE 2.3 "cpe:2.3:" bilan boshlanib 13 maydondan iborat bo'lishi kerak: ${s}`);
        return Object.fromEntries(CPE_FIELDS.map((k, i) => [k, f[i + 2]]));
      },
      format(o: Partial<Record<string, string>>) {
        return "cpe:2.3:" + CPE_FIELDS.map((k) => (o[k] ?? "*").replace(/:/g, "\\:")).join(":");
      },
    };

    // ============================================================== o'quv advisory bazasi
    // CVE-... = real, Ubuntu CVE tracker va CISA KEV'dan 2026-12-21 da tekshirilgan. LAB-2026-... = o'ylab topilgan
    // mahsulotlar uchun o'quv advisory'lari: CVE emas, ularning EPSS va "KEV" belgilari ham o'quv.
    type Advisory = {
      id: string; real: boolean; title: string; product: string; cpe: string;
      affected: Range[]; distroFixed?: Record<string, { pkg: string; version: string; note?: string }>;
      cvss: string; epss: { epss: number; percentile: number } | null; kev: boolean; kevNote: string;
      network: boolean; // tarmoqdan (banner/fingerprint) aniqlanadimi yoki faqat paket ro'yxatidan
      precondition?: string; summary: string; recommendation: string; refs: string[]; attack?: string[];
    };
    const KEV_REAL = "CISA KEV katalogi 2026.12.18 bo'yicha";
    const ADVISORIES: Advisory[] = [
      {
        id: "CVE-2024-6387", real: true, title: "OpenSSH sshd signal handler race condition (regreSSHion)", product: "OpenSSH",
        cpe: "cpe:2.3:a:openbsd:openssh", affected: [{ introduced: "8.5p1", fixed: "9.8p1" }],
        distroFixed: {
          "ubuntu-jammy": { pkg: "openssh-server", version: "1:8.9p1-3ubuntu0.10" },
          "ubuntu-noble": { pkg: "openssh-server", version: "1:9.6p1-3ubuntu13.3" },
        },
        cvss: "CVSS:3.1/AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:H/A:H", epss: null, kev: false, kevNote: `${KEV_REAL} yo'q`, network: true,
        summary: "sshd'da autentifikatsiya vaqti tugaganda signal ishlovchisidagi poyga holati (CVE-2006-5051 regressiyasi). Upstream 8.5p1 dan 9.8p1 gacha (4.4p1 dan oldingi versiyalar ham ta'sirlangan).",
        recommendation: "openssh-server paketini distributiv xavfsizlik yangilanishigacha yangilang; banner versiyasini emas, paket versiyasini tekshiring.",
        refs: ["https://ubuntu.com/security/CVE-2024-6387", "https://www.openssh.com/txt/release-9.8"], attack: ["T1190"],
      },
      {
        id: "CVE-2024-10979", real: true, title: "PostgreSQL PL/Perl muhit o'zgaruvchilarini noto'g'ri nazorat qilish", product: "PostgreSQL",
        cpe: "cpe:2.3:a:postgresql:postgresql", affected: [{ introduced: "16", fixed: "16.5" }, { introduced: "17", fixed: "17.1" }],
        distroFixed: { "ubuntu-noble": { pkg: "postgresql-16", version: "16.6-0ubuntu0.24.04.1" } },
        cvss: "CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H", epss: null, kev: false, kevNote: `${KEV_REAL} yo'q`, network: true,
        precondition: "PL/Perl (plperl) kengaytmasi o'rnatilgan bo'lishi kerak",
        summary: "PL/Perl'da imtiyozsiz DB foydalanuvchisi jarayon muhit o'zgaruvchilarini (masalan PATH) o'zgartira oladi. Tuzatilgan: 17.1, 16.5, 15.9, 14.14, 13.17, 12.21.",
        recommendation: "postgresql-16 ni xavfsizlik yangilanishigacha yangilang; plperl kerak bo'lmasa o'rnatmang.",
        refs: ["https://ubuntu.com/security/CVE-2024-10979", "https://www.postgresql.org/support/security/CVE-2024-10979/"],
      },
      {
        id: "CVE-2025-32463", real: true, title: "sudo --chroot orqali foydalanuvchi nazoratidagi nsswitch.conf", product: "sudo",
        cpe: "cpe:2.3:a:sudo_project:sudo", affected: [{ introduced: "1.9.14", fixed: "1.9.17p1" }],
        distroFixed: {
          "ubuntu-noble": { pkg: "sudo", version: "1.9.15p5-3ubuntu5.24.04.1" },
          "ubuntu-jammy": { pkg: "sudo", version: "0", note: "ta'sirlanmagan: zaif kod bu versiyada yo'q" },
        },
        cvss: "CVSS:3.1/AV:L/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H", epss: null, kev: true, kevNote: `${KEV_REAL} bor (qo'shilgan 2025-09-29)`, network: false,
        summary: "Lokal zaiflik: sudo 1.9.17p1 dan oldingi versiyalari --chroot bilan foydalanuvchi katalogidagi /etc/nsswitch.conf'ni ishlatadi. Tarmoqdan ko'rinmaydi: faqat paket ro'yxatidan topiladi.",
        recommendation: "sudo paketini yangilang (Ubuntu 24.04: 1.9.15p5-3ubuntu5.24.04.1).",
        refs: ["https://ubuntu.com/security/CVE-2025-32463", "https://www.sudo.ws/security/advisories/chroot_bug/"],
      },
      {
        id: "LAB-2026-0001", real: false, title: "TunnelGate SSL VPN web portalida autentifikatsiyasiz fayl o'qish (o'quv advisory)", product: "TunnelGate SSL VPN",
        cpe: "cpe:2.3:a:tunnelgate_lab:ssl_vpn", affected: [{ introduced: "7.0", fixed: "7.2.6" }],
        cvss: "CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:N/VA:N/SC:H/SI:N/SA:N", epss: { epss: 0.62, percentile: 0.98 }, kev: true,
        kevNote: "o'quv dunyosida faol ekspluatatsiya qilinmoqda deb belgilangan", network: true,
        summary: "O'ylab topilgan zaiflik: portal yo'l (path) tekshiruvidagi xato konfiguratsiya faylini o'qishga yo'l qo'yadi; faylda VPN foydalanuvchilarining sessiya ma'lumoti bor.",
        recommendation: "7.2.6 ga yangilang, keyin VPN sessiyalari va lokal foydalanuvchilar parollarini almashtiring (ma'lumot allaqachon olingan bo'lishi mumkin).",
        refs: ["LAB vendor advisory TG-2026-01 (o'quv)"], attack: ["T1190"],
      },
      {
        id: "LAB-2026-0002", real: false, title: "FleetPanel API'da legacy token rejimida autentifikatsiyani aylanib o'tish (o'quv advisory)", product: "FleetPanel",
        cpe: "cpe:2.3:a:fleetpanel_lab:fleetpanel", affected: [{ introduced: "2.0", fixed: "2.3.4" }],
        cvss: "CVSS:4.0/AV:N/AC:L/AT:P/PR:N/UI:N/VC:H/VI:H/VA:L/SC:N/SI:N/SA:N", epss: { epss: 0.08, percentile: 0.91 }, kev: false,
        kevNote: "o'quv dunyosida ekspluatatsiya kuzatilmagan", network: true,
        precondition: "auth_mode = legacy bo'lishi kerak (2.x da default)",
        summary: "O'ylab topilgan zaiflik: legacy token rejimida API ba'zi endpoint'larda token imzosini tekshirmaydi.",
        recommendation: "2.3.4 ga yangilang yoki auth_mode ni oidc ga o'tkazing; panelni internetdan yoping.",
        refs: ["LAB vendor advisory FP-2026-02 (o'quv)"], attack: ["T1190"],
      },
      {
        id: "LAB-2026-0003", real: false, title: "FleetPanel /debug/vars ichki ma'lumotni ochadi (o'quv advisory)", product: "FleetPanel",
        cpe: "cpe:2.3:a:fleetpanel_lab:fleetpanel", affected: [{ introduced: "2.0", fixed: "2.4.0" }],
        cvss: "CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:L/VI:N/VA:N/SC:N/SI:N/SA:N", epss: { epss: 0.01, percentile: 0.55 }, kev: false,
        kevNote: "o'quv dunyosida ekspluatatsiya kuzatilmagan", network: true,
        summary: "O'ylab topilgan zaiflik: debug endpoint'i versiya, ichki host nomlari va uptime'ni autentifikatsiyasiz qaytaradi.",
        recommendation: "2.4.0 ga yangilang yoki /debug/ yo'lini reverse proxy'da yoping.",
        refs: ["LAB vendor advisory FP-2026-03 (o'quv)"],
      },
    ];

    // ============================================================== host modeli: paketlar va konfiguratsiya
    // Autentifikatsiyali skan ko'radigan narsa (dpkg ro'yxati). Kalit = host qisqa nomi.
    type Inv = { distro: string; packages: Record<string, string>; config?: Record<string, string> };
    const INVENTORY: Record<string, Inv> = {
      www: { distro: "ubuntu-noble", packages: { "openssh-server": "1:9.6p1-3ubuntu13.5", nginx: "1.24.0-2ubuntu7.1", sudo: "1.9.15p5-3ubuntu5.24.04.1" }, config: { "nginx autoindex /files/": "on" } },
      app01: { distro: "ubuntu-noble", packages: { "openssh-server": "1:9.6p1-3ubuntu13.5", sudo: "1.9.15p5-3ubuntu5", openssl: "3.0.13-0ubuntu3.4" } },
      db01: { distro: "ubuntu-noble", packages: { "openssh-server": "1:9.6p1-3ubuntu13.5", "postgresql-16": "16.4-0ubuntu0.24.04.2", sudo: "1.9.15p5-3ubuntu5.24.04.1" }, config: { "postgresql-plperl-16": "o'rnatilmagan" } },
      mon01: { distro: "ubuntu-noble", packages: { "openssh-server": "1:9.6p1-3ubuntu13.5", snmpd: "5.9.4+dfsg-1.1ubuntu3", sudo: "1.9.15p5-3ubuntu5.24.04.1" }, config: { "snmpd rocommunity": "public", "prometheus web.config auth": "yo'q" } },
      "dev-panel": { distro: "ubuntu-jammy", packages: { "openssh-server": "1:8.9p1-3ubuntu0.10", sudo: "1.9.9-1ubuntu2.4" } },
      cache01: { distro: "ubuntu-jammy", packages: { "openssh-server": "1:8.9p1-3ubuntu0.13", "redis-server": "6:7.0.15-1rl1~jammy1" }, config: { "redis requirepass": "yo'q", "redis protected-mode": "no", "redis bind": "0.0.0.0" } },
    };
    // Tarmoqdan olinadigan fingerprint'lar (banner'da versiya bo'lmagan mahsulotlar uchun)
    const FINGERPRINTS: Record<string, { port: number; evidence: string; version: string }> = {
      vpn: { port: 443, evidence: "GET /remote/login -> <script src=\"/remote/static/7.2.4/login.js\">", version: "7.2.4" },
    };
    const short = (h: Host) => h.name.split(".")[0];

    // ============================================================== topilmalar
    type Confidence = "banner" | "fingerprint" | "package" | "config" | "verified";
    type Status = "potential" | "confirmed" | "not-affected" | "inconclusive";
    type VFinding = {
      id: string; title: string; severity: Severity; asset: string; category: string; evidence: string[];
      impact: string; recommendation: string; cvss?: { vector: string; score: number }; attack?: string[]; refs?: string[];
      advisory?: string; real?: boolean; confidence: Confidence; status: Status; port?: number;
      epss?: { epss: number; percentile: number } | null; kev?: boolean; exposure: "internet" | "internal"; note?: string;
    };
    type Row = { ip: string; host?: string; port: number; proto?: string; state?: string; service?: string; product?: string; version?: string; banner?: string };

    function advFinding(a: Advisory, h: Host, port: number | undefined, conf: Confidence, evidence: string[], note?: string): VFinding {
      const s = score(a.cvss);
      return {
        id: `${a.id}@${short(h)}${port ? `:${port}` : ""}`, title: a.title, severity: toSeverity(s.severity), asset: h.name, category: "zaiflik",
        evidence, impact: a.summary, recommendation: a.recommendation, cvss: { vector: a.cvss, score: s.score },
        attack: a.attack, refs: a.refs, advisory: a.id, real: a.real, confidence: conf, status: "potential", port,
        epss: a.epss, kev: a.kev, exposure: h.publicIp ? "internet" : "internal", note,
      };
    }

    // noto'g'ri konfiguratsiya tekshiruvlari (tarmoqdan ko'rinadigan)
    type MisCheck = { id: string; match: (h: Host, s: Service) => boolean; build: (h: Host, s: Service) => Omit<VFinding, "id" | "asset" | "category" | "confidence" | "status" | "exposure" | "port"> };
    const MISCONFIG: MisCheck[] = [
      {
        id: "MISCONF-REDIS-NOAUTH", match: (_h, s) => s.name === "redis" && s.banner === "+PONG",
        build: (_h, s) => ({ title: "Redis autentifikatsiyasiz ochiq", severity: "high", evidence: [`${s.port}/tcp: PING -> ${s.banner} (AUTH so'ralmadi)`], impact: "Tarmoqdagi istalgan host keshdagi ma'lumotni (sessiyalar, tokenlar) o'qiy va o'zgartira oladi.", recommendation: "ACL/requirepass yoqing, bind'ni ilova serveriga cheklang, protected-mode yes, firewall bilan 6379 ni faqat app01 ga oching.", refs: ["https://redis.io/docs/latest/operate/oss_and_stack/management/security/"] }),
      },
      {
        id: "MISCONF-SNMP-PUBLIC", match: (_h, s) => s.name === "snmp",
        build: (_h, s) => ({ title: "SNMP \"public\" community bilan o'qiladi", severity: "medium", evidence: [`${s.port}/udp: community "public" bilan sysDescr.0 so'rovi javob berdi: "Linux mon01 6.8.0-45-generic"`], impact: "Tizim tavsifi, interfeyslar, marshrutlar va jarayonlar ro'yxati sirsiz o'qiladi; SNMPv2c trafik shifrlanmaydi.", recommendation: "SNMPv3 (authPriv) ga o'ting, v2c community'ni o'chiring yoki tasodifiy qiymatga almashtiring va manzil bo'yicha cheklang.", refs: ["RFC 3414 (SNMPv3 USM)"] }),
      },
      {
        id: "MISCONF-ADMIN-EXPOSED", match: (h, s) => !!h.publicIp && (s.product === "FleetPanel" || s.port === 8443),
        build: (_h, s) => ({ title: "Admin panel internetga ochiq", severity: "medium", evidence: [`${s.port}/tcp: ${s.product ?? "https"} login sahifasi tashqi manzildan ochiladi`], impact: "Boshqaruv interfeysi parol taxmini va panel zaifliklari uchun ochiq hujum yuzasi.", recommendation: "Panelni VPN yoki IP allowlist orqasiga oling; kerak bo'lmasa o'chiring (shadow IT)." }),
      },
      {
        id: "MISCONF-DIRLISTING", match: (h, s) => short(h) === "www" && s.port === 443,
        build: (_h, s) => ({ title: "Katalog ro'yxati (directory listing) yoqilgan", severity: "medium", evidence: [`${s.port}/tcp: GET /files/ -> 200 "Index of /files/" (backup-2026-02.tar.gz, contracts/)`], impact: "Ochiq qoldirilgan fayllar nomi va o'zi yuklab olinadi.", recommendation: "nginx'da autoindex off; /files/ dagi fayllarni ko'rib chiqing va keraksizini o'chiring.", refs: ["https://nginx.org/en/docs/http/ngx_http_autoindex_module.html"] }),
      },
      {
        id: "MISCONF-PROM-NOAUTH", match: (_h, s) => s.product === "Prometheus",
        build: (_h, s) => ({ title: "Prometheus UI/API autentifikatsiyasiz", severity: "low", evidence: [`${s.port}/tcp: GET /api/v1/targets -> 200 (ichki host nomlari va portlar ro'yxati)`], impact: "Ichki tarmoq xaritasi va metrikalar sirsiz ko'rinadi.", recommendation: "web.config.file orqali basic auth va TLS yoqing yoki reverse proxy orqasiga oling." }),
      },
    ];

    function productOf(row: Row): { product?: string; version?: string; conf: Confidence; distroHint?: string } {
      const b = row.banner ?? "";
      const ssh = /OpenSSH_([0-9.]+p\d+)(?:\s+(\S+))?/.exec(b);
      if (ssh) return { product: "OpenSSH", version: ssh[1], conf: "banner", distroHint: ssh[2] };
      const srv = /Server:\s*([A-Za-z]+)\/([0-9.]+)/.exec(b);
      if (srv && ADVISORIES.some((a) => a.product === srv[1])) return { product: srv[1], version: srv[2], conf: "banner" };
      return { product: row.product, version: row.version, conf: "banner" };
    }

    function install(lab: Lab) {
      const eng: Engagement = lab.eng;
      let last: VFinding[] = [];

      /** Skan qatorlari (lab.net.scan natijasi yoki o'zingiz yozgan) -> versiyaga asoslangan topilmalar. */
      function match(rows: Row[] | { rows: Row[] }): VFinding[] {
        const list = Array.isArray(rows) ? rows : rows.rows;
        const out: VFinding[] = [];
        for (const r of list) {
          if (r.state && r.state !== "open") continue;
          const h = lab.host(r.host ?? r.ip);
          if (!h) continue;
          let { product, version, conf } = productOf(r);
          const { distroHint } = productOf(r);
          // banner'da versiya yo'q mahsulot: sahifa resurs yo'lidan olingan fingerprint ustun
          const fp = FINGERPRINTS[short(h)];
          if (fp && fp.port === r.port && !(r.banner ?? "").includes(fp.version)) { version = fp.version; conf = "fingerprint"; product = product ?? h.services.find((s: Service) => s.port === r.port)?.product; }
          if (!product || !version) continue;
          for (const a of ADVISORIES) {
            if (!a.network || a.product !== product) continue;
            if (!a.affected.some((rg) => inRange(version!, rg))) continue;
            const ev = [conf === "fingerprint" ? `${r.port}/tcp: ${fp.evidence}` : `${r.port}/tcp: ${r.banner ? `banner "${r.banner.split("\r\n").find((l) => /OpenSSH|Server:/.test(l)) ?? r.banner}"` : `${product} ${version}`}`, `${product} ${version} advisory diapazonida (${a.affected.map((x) => `${x.introduced ?? "*"} <= v < ${x.fixed ?? "*"}`).join("; ")})`];
            const note = distroHint ? `banner distributiv paketini ko'rsatadi (${distroHint}): tuzatish backport qilingan bo'lishi mumkin, paket versiyasini tekshiring` : a.precondition ? `shart: ${a.precondition}` : undefined;
            out.push(advFinding(a, h, r.port, conf, ev, note));
          }
        }
        return out;
      }

      function packageFindings(h: Host): { found: VFinding[]; cleared: { id: string; why: string }[] } {
        const inv = INVENTORY[short(h)];
        const found: VFinding[] = [], cleared: { id: string; why: string }[] = [];
        if (!inv) return { found, cleared };
        for (const a of ADVISORIES) {
          const fix = a.distroFixed?.[inv.distro];
          if (!fix || !(fix.pkg in inv.packages)) continue;
          const installed = inv.packages[fix.pkg];
          const port = a.network ? h.services.find((s: Service) => s.product === a.product)?.port : undefined;
          const id = `${a.id}@${short(h)}${port ? `:${port}` : ""}`;
          if (fix.version === "0") { cleared.push({ id, why: `${fix.pkg} ${installed}: ${fix.note}` }); continue; }
          if (dpkgCompare(installed, fix.version) >= 0) { cleared.push({ id, why: `${fix.pkg} ${installed} >= tuzatilgan ${fix.version} (${inv.distro})` }); continue; }
          const pre = a.precondition && a.id === "CVE-2024-10979" ? inv.config?.["postgresql-plperl-16"] : undefined;
          found.push(advFinding(a, h, port, "package", [`dpkg: ${fix.pkg} ${installed}`, `${inv.distro} da tuzatilgan versiya: ${fix.version}`], pre ? `shart: ${a.precondition}; plperl ${pre}` : undefined));
        }
        return { found, cleared };
      }

      type ScanOpts = { auth?: boolean; from?: "internet" | "corp" };
      /**
       * Zaiflik skaneri. from: "internet" faqat tashqi manzili bor host'larni ko'radi, "corp" (default) hammasini.
       * auth: true - SSH kalit bilan kirib paket ro'yxatini ham o'qiydi (faqat Linux host'lar).
       */
      function scan(targets: string | string[], opts: ScanOpts = {}) {
        const from = opts.from ?? "corp";
        const list = Array.isArray(targets) ? targets : [targets];
        const hosts: Host[] = [];
        const notes: string[] = [];
        for (const t of list) {
          eng.authorize("scan", t, `zaiflik skani${opts.auth ? " (autentifikatsiyali)" : ""}`);
          const isRange = t.includes("/") && !/^[a-z]+:\/\//i.test(t);
          const cand = isRange ? lab.hosts.filter((h: Host) => inCidr(h.ip, t) || (h.publicIp && inCidr(h.publicIp, t))) : [lab.host(t)].filter(Boolean) as Host[];
          for (const h of cand) if (!hosts.includes(h) && eng.inScope(h.publicIp && from === "internet" ? h.publicIp : h.ip).ok) hosts.push(h);
        }
        const findings: VFinding[] = [];
        const cleared: { id: string; why: string }[] = [];
        for (const h of hosts) {
          if (from === "internet" && !h.publicIp) { notes.push(`${h.name}: tashqi manzil yo'q, internetdan ko'rinmaydi`); continue; }
          const addr = from === "internet" ? h.publicIp! : h.ip;
          const rows: Row[] = h.services.map((s: Service) => ({ ip: addr, host: h.name, port: s.port, proto: s.proto, state: "open", product: s.product, version: s.version, banner: s.banner }));
          const net = match(rows);
          for (const s of h.services) for (const c of MISCONFIG) if (c.match(h, s)) findings.push({ id: `${c.id}@${short(h)}:${s.port}`, asset: h.name, category: "konfiguratsiya", confidence: "config", status: "potential", exposure: h.publicIp ? "internet" : "internal", port: s.port, ...c.build(h, s) });
          eng.emit({ source: "ids", kind: "vuln-scan", host: h.name, src: from === "internet" ? "203.0.113.200" : "10.20.30.50", dst: addr, data: { probes: 40 * h.services.length, signature: "zaiflik skaneri User-Agent va plagin so'rovlari" } });
          if (h.services.some((s: Service) => s.port === 443 || s.port === 8443)) eng.emit({ source: "web", kind: "request", host: h.name, dst: addr, data: { count: 120, statuses: { "404": 97, "200": 18, "403": 5 }, note: "plagin yo'llari ketma-ket so'raldi" } });
          if (opts.auth && INVENTORY[short(h)]) {
            eng.emit({ source: "auth", kind: "logon", host: h.name, data: { user: "svc_vulnscan", method: "publickey", service: "sshd" } });
            const pk = packageFindings(h);
            cleared.push(...pk.cleared);
            const clearedIds = new Set(pk.cleared.map((c) => c.id));
            const pkIds = new Set(pk.found.map((f) => f.id));
            // paket ma'lumoti banner taxminidan ustun
            for (const f of net) if (!clearedIds.has(f.id) && !pkIds.has(f.id)) findings.push(f);
            findings.push(...pk.found);
          } else {
            findings.push(...net);
            if (opts.auth && !INVENTORY[short(h)]) notes.push(`${h.name}: autentifikatsiyali tekshiruv yo'q (appliance yoki Windows), faqat tarmoq natijasi`);
          }
        }
        findings.sort((a, b) => SEV_ORDER.indexOf(a.severity) - SEV_ORDER.indexOf(b.severity) || a.id.localeCompare(b.id));
        last = findings;
        const res = {
          from, auth: !!opts.auth, hosts: hosts.length, findings, cleared, notes,
          print() {
            table(findings.map((f) => ({ id: f.id, severity: f.severity, cvss: f.cvss?.score ?? "", ishonch: f.confidence, sarlavha: f.title })), ["id", "severity", "cvss", "ishonch", "sarlavha"]);
            for (const c of cleared) console.log(`tozalandi: ${c.id} (${c.why})`);
            for (const n of notes) console.log(`izoh: ${n}`);
          },
        };
        return res;
      }

      /** Ikki skan natijasini solishtiradi: faqat a da (ehtimoliy false positive) va faqat b da (a ning false negative'i). */
      function compare(a: { findings: VFinding[] }, b: { findings: VFinding[] }) {
        const ia = new Set(a.findings.map((f) => f.id)), ib = new Set(b.findings.map((f) => f.id));
        const onlyA = a.findings.filter((f) => !ib.has(f.id)).map((f) => f.id);
        const onlyB = b.findings.filter((f) => !ia.has(f.id)).map((f) => f.id);
        const both = a.findings.filter((f) => ib.has(f.id)).map((f) => f.id);
        return {
          onlyA, onlyB, both,
          print() {
            console.log(`ikkalasida: ${both.length}`);
            for (const x of onlyA) console.log(`faqat birinchisida: ${x}`);
            for (const x of onlyB) console.log(`faqat ikkinchisida: ${x}`);
          },
        };
      }

      /**
       * Ta'sirsiz tasdiqlash. Ekspluatatsiya qilinmaydi: paket versiyasi, konfiguratsiya qiymati yoki vendor
       * nashr qilgan tekshiruv endpoint'i javobi dalil sifatida yoziladi.
       */
      function verify(id: string) {
        const f = last.find((x) => x.id === id);
        if (!f) return fail("vuln.verify", `${id} oxirgi skan topilmalarida yo'q (avval lab.vuln.scan)`);
        const h = lab.host(f.asset)!;
        eng.authorize("scan", h.ip, `tasdiqlash: ${id}`);
        const inv = INVENTORY[short(h)];
        const a = ADVISORIES.find((x) => x.id === f.advisory);
        const evidence: string[] = [];
        let status: Status = "inconclusive";
        let method = "";
        if (a?.distroFixed && inv) {
          const fix = a.distroFixed[inv.distro];
          const installed = fix ? inv.packages[fix.pkg] : undefined;
          method = "paket versiyasi (dpkg) va distributiv advisory'si";
          eng.emit({ source: "auth", kind: "logon", host: h.name, data: { user: "svc_vulnscan", method: "publickey", service: "sshd", purpose: "verify" } });
          if (fix && installed) {
            evidence.push(`$ dpkg-query -W ${fix.pkg}`, `${fix.pkg}\t${installed}`, `${inv.distro} tuzatilgan versiya: ${fix.version === "0" ? fix.note : fix.version}`);
            status = fix.version !== "0" && dpkgCompare(installed, fix.version) < 0 ? "confirmed" : "not-affected";
            if (a.precondition && a.id === "CVE-2024-10979") evidence.push(`shart: ${a.precondition}; ${inv.config?.["postgresql-plperl-16"] ?? "noma'lum"}`);
          }
        } else if (f.advisory === "LAB-2026-0001") {
          method = "vendor nashr qilgan versiya endpoint'i (o'quv)";
          evidence.push("GET /remote/version -> {\"product\":\"TunnelGate SSL VPN\",\"build\":\"7.2.4-1987\"}", "7.2.4 < 7.2.6: zaif versiya");
          status = "confirmed";
        } else if (f.advisory?.startsWith("LAB-2026-000")) {
          method = "Server sarlavhasi va vendor nashr qilgan health endpoint'i (o'quv)";
          evidence.push("GET /api/v1/health -> {\"version\":\"2.3.1\",\"auth_mode\":\"legacy\"}");
          status = "confirmed";
        } else if (f.category === "konfiguratsiya") {
          method = "konfiguratsiya qiymati";
          evidence.push(...f.evidence, ...(inv?.config ? Object.entries(inv.config).map(([k, v]) => `${k}: ${v}`) : []));
          status = "confirmed";
        }
        if (h.publicIp || f.category === "konfiguratsiya") eng.emit({ source: "web", kind: "request", host: h.name, data: { note: `tasdiqlash so'rovi: ${id}` } });
        f.status = status;
        if (status === "confirmed") f.confidence = "verified";
        f.evidence = [...f.evidence, ...evidence.map((e) => `tasdiq: ${e}`)];
        return {
          id, status, method, evidence,
          print() { console.log(`${id}: ${status} (${method})\n  ${evidence.join("\n  ")}`); },
        };
      }

      type PrioCtx = { assetValue: number; exposureW: number; threat: number };
      type PrioOpts = { assetValue?: Record<string, number>; score?: (f: VFinding, c: PrioCtx) => number };
      /**
       * Kurs uchun soddalashtirilgan prioritet formulasi (standart emas):
       *   P = 100 * (0.35*CVSS/10 + 0.35*tahdid + 0.15*ekspozitsiya + 0.15*aktiv_qiymati/5)
       *   tahdid = KEV bo'lsa 1, aks holda EPSS (yo'q bo'lsa 0.1 deb olinadi va bu yoziladi)
       * not-affected topilmalar chiqarib tashlanadi. score: o'z funksiyangiz bilan almashtirish.
       */
      function prioritize(findings: VFinding[], opts: PrioOpts = {}) {
        const rows = findings.filter((f) => f.status !== "not-affected").map((f) => {
          const assetValue = opts.assetValue?.[short(lab.host(f.asset)!)] ?? opts.assetValue?.[f.asset] ?? 3;
          const exposureW = f.exposure === "internet" ? 1 : 0.4;
          const epssKnown = f.epss != null;
          const threat = f.kev ? 1 : epssKnown ? f.epss!.epss : 0.1;
          const cvss = f.cvss?.score ?? ({ critical: 9.5, high: 8, medium: 5.5, low: 3, info: 0 } as Record<Severity, number>)[f.severity];
          const ctx = { assetValue, exposureW, threat };
          const p = opts.score ? opts.score(f, ctx) : 100 * (0.35 * (cvss / 10) + 0.35 * threat + 0.15 * exposureW + 0.15 * (assetValue / 5));
          const P = Math.round(p);
          const sla = P >= 75 ? "7 kun" : P >= 50 ? "30 kun" : P >= 25 ? "90 kun" : "rejali";
          return { id: f.id, P, sla, cvss, kev: !!f.kev, epss: epssKnown ? f.epss!.epss : f.real ? "jonli qiymatni tekshiring" : "-", exposure: f.exposure, status: f.status };
        }).sort((a, b) => b.P - a.P);
        return { rows, print() { table(rows, ["id", "P", "sla", "cvss", "kev", "epss", "exposure", "status"]); } };
      }

      lab.vuln = {
        advisories: () => ADVISORIES.map((a) => ({ ...a })),
        advisory: (id: string) => { const a = ADVISORIES.find((x) => x.id === id); return a ? { ...a } : undefined; },
        inventory: (host: string) => { const h = lab.host(host); const inv = h && INVENTORY[short(h)]; return inv ? JSON.parse(JSON.stringify(inv)) : undefined; },
        match, scan, compare, verify, prioritize,
        findings: () => last,
      };
    }
    const SEV_ORDER: Severity[] = ["critical", "high", "medium", "low", "info"];
    return { install };
  })();
  INSTALL.push(vulnPart.install);

  // ================================================================ 40-web.ts
  // Web qismi (lab.web): 5-modul, web ilovani sinash metodologiyasi (37-46-darslar).
  //
  // Ikki o'ylab topilgan ilova faqat xotirada yashaydi: https://www.avtopark.test (sayt) va https://api.avtopark.test
  // (mijozlar API'si). HECH QANDAY real HTTP so'rov yuborilmaydi: request() oddiy funksiya chaqiruvi. Zaifliklar
  // ataylab qo'yilgan (mexanizmi AppSec kursida) va faqat ta'sirsiz isbotlanadi: model SQL bajarmaydi, skript
  // ishga tushirmaydi, boshqa odamning ma'lumoti to'qilgan o'quv yozuvi.
  //
  //   const lab = pt.lab();
  //   lab.web.request({ url: "/api/v1/invoices/inv-2001", as: "alfa-disp" });   // IDOR: boshqa tenant hisobi
  //   lab.web.proxy().print();                       // so'rovlar tarixi (intercepting proxy modeli)
  //   lab.web.compareAccess({ url: "/api/v1/admin/users" }, ["anon", "alfa-disp", "admin"]).print();
  //   lab.web.findings();                            // trafik isbotlagan topilmalar
  //
  // Standartlar: HTTP semantikasi RFC 9110; WSTG v4.2 (github.com/OWASP/wstg, v4.2 tegi, document/README.md);
  // API Security Top 10 2023 (github.com/OWASP/API-Security, editions/2023/en/0x11-t10.md).
  const web = (() => {
    const API = "https://api.avtopark.test";
    const WWW = "https://www.avtopark.test";
    /** Testerning o'quv manbasi (RFC 5737), mijoz diapazonidan tashqarida. */
    const SRC = "198.51.100.200";

    // ------------------------------------------------------------- WSTG v4.2 katalogi (id = WSTG-<KOD>-<tartib>)
    const WSTG: [string, string, string[]][] = [
      ["INFO", "Information Gathering", ["Conduct Search Engine Discovery Reconnaissance for Information Leakage", "Fingerprint Web Server", "Review Webserver Metafiles for Information Leakage", "Enumerate Applications on Webserver", "Review Webpage Content for Information Leakage", "Identify Application Entry Points", "Map Execution Paths Through Application", "Fingerprint Web Application Framework", "Fingerprint Web Application", "Map Application Architecture"]],
      ["CONF", "Configuration and Deployment Management Testing", ["Test Network Infrastructure Configuration", "Test Application Platform Configuration", "Test File Extensions Handling for Sensitive Information", "Review Old Backup and Unreferenced Files for Sensitive Information", "Enumerate Infrastructure and Application Admin Interfaces", "Test HTTP Methods", "Test HTTP Strict Transport Security", "Test RIA Cross Domain Policy", "Test File Permission", "Test for Subdomain Takeover", "Test Cloud Storage"]],
      ["IDNT", "Identity Management Testing", ["Test Role Definitions", "Test User Registration Process", "Test Account Provisioning Process", "Testing for Account Enumeration and Guessable User Account", "Testing for Weak or Unenforced Username Policy"]],
      ["ATHN", "Authentication Testing", ["Testing for Credentials Transported over an Encrypted Channel", "Testing for Default Credentials", "Testing for Weak Lock Out Mechanism", "Testing for Bypassing Authentication Schema", "Testing for Vulnerable Remember Password", "Testing for Browser Cache Weaknesses", "Testing for Weak Password Policy", "Testing for Weak Security Question Answer", "Testing for Weak Password Change or Reset Functionalities", "Testing for Weaker Authentication in Alternative Channel"]],
      ["ATHZ", "Authorization Testing", ["Testing Directory Traversal File Include", "Testing for Bypassing Authorization Schema", "Testing for Privilege Escalation", "Testing for Insecure Direct Object References"]],
      ["SESS", "Session Management Testing", ["Testing for Session Management Schema", "Testing for Cookies Attributes", "Testing for Session Fixation", "Testing for Exposed Session Variables", "Testing for Cross Site Request Forgery", "Testing for Logout Functionality", "Testing Session Timeout", "Testing for Session Puzzling", "Testing for Session Hijacking"]],
      ["INPV", "Input Validation Testing", ["Testing for Reflected Cross Site Scripting", "Testing for Stored Cross Site Scripting", "Testing for HTTP Verb Tampering", "Testing for HTTP Parameter Pollution", "Testing for SQL Injection", "Testing for LDAP Injection", "Testing for XML Injection", "Testing for SSI Injection", "Testing for XPath Injection", "Testing for IMAP SMTP Injection", "Testing for Code Injection", "Testing for Command Injection", "Testing for Format String Injection", "Testing for Incubated Vulnerability", "Testing for HTTP Splitting Smuggling", "Testing for HTTP Incoming Requests", "Testing for Host Header Injection", "Testing for Server-side Template Injection", "Testing for Server-Side Request Forgery"]],
      ["ERRH", "Testing for Error Handling", ["Testing for Improper Error Handling", "Testing for Stack Traces"]],
      ["CRYP", "Testing for Weak Cryptography", ["Testing for Weak Transport Layer Security", "Testing for Padding Oracle", "Testing for Sensitive Information Sent via Unencrypted Channels", "Testing for Weak Encryption"]],
      ["BUSL", "Business Logic Testing", ["Test Business Logic Data Validation", "Test Ability to Forge Requests", "Test Integrity Checks", "Test for Process Timing", "Test Number of Times a Function Can Be Used Limits", "Testing for the Circumvention of Work Flows", "Test Defenses Against Application Misuse", "Test Upload of Unexpected File Types", "Test Upload of Malicious Files"]],
      ["CLNT", "Client-side Testing", ["Testing for DOM-Based Cross Site Scripting", "Testing for JavaScript Execution", "Testing for HTML Injection", "Testing for Client-side URL Redirect", "Testing for CSS Injection", "Testing for Client-side Resource Manipulation", "Testing Cross Origin Resource Sharing", "Testing for Cross Site Flashing", "Testing for Clickjacking", "Testing WebSockets", "Testing Web Messaging", "Testing Browser Storage", "Testing for Cross Site Script Inclusion"]],
      ["APIT", "API Testing", ["Testing GraphQL"]],
    ];
    const API_TOP10 = [
      "Broken Object Level Authorization", "Broken Authentication", "Broken Object Property Level Authorization",
      "Unrestricted Resource Consumption", "Broken Function Level Authorization", "Unrestricted Access to Sensitive Business Flows",
      "Server Side Request Forgery", "Security Misconfiguration", "Improper Inventory Management", "Unsafe Consumption of APIs",
    ];
    /** Laboratoriyada qaysi WSTG testini qanday bajarish mumkin. */
    const LAB_TESTS: Record<string, string> = {
      "WSTG-INFO-02": "request() javobidagi server header'i",
      "WSTG-INFO-03": "crawl(): robots.txt va sitemap.xml",
      "WSTG-INFO-05": "crawl(): JS bundle ichidagi yo'llar",
      "WSTG-INFO-06": "endpoints()",
      "WSTG-INFO-07": "crawl() va states()",
      "WSTG-CONF-05": "endpoints(): /api/v1/admin/*",
      "WSTG-CONF-07": "request(): strict-transport-security header'i",
      "WSTG-IDNT-01": "roles() va compareAccess()",
      "WSTG-IDNT-04": "login xato xabarlarini solishtirish",
      "WSTG-ATHN-03": "testRateLimit()",
      "WSTG-ATHN-04": "compareAccess() \"anon\" bilan",
      "WSTG-ATHZ-02": "compareAccess() rollar bo'yicha",
      "WSTG-ATHZ-03": "PATCH /api/v1/me (o'z test akkauntingizda)",
      "WSTG-ATHZ-04": "compareAccess() obyekt id'lari bo'yicha",
      "WSTG-SESS-01": "login() bir necha marta va analyzeTokens()",
      "WSTG-SESS-02": "login javobidagi set-cookie",
      "WSTG-SESS-05": "cookie bilan, begona origin'dan POST",
      "WSTG-SESS-06": "logout() dan keyin eski token",
      "WSTG-INPV-01": "www /search: zararsiz marker aks etishi",
      "WSTG-INPV-05": "reports/search: bitta apostrof probe'i",
      "WSTG-ERRH-02": "500 javobdagi stack trace",
      "WSTG-BUSL-01": "POST /api/v1/trips chegaraviy qiymatlar",
      "WSTG-BUSL-06": "trip holatini sakrab o'tish",
      "WSTG-CLNT-07": "begona Origin bilan so'rov",
      "WSTG-APIT-01": "POST /graphql introspection",
    };

    // ------------------------------------------------------------- o'quv ma'lumotlari
    type Role = "dispatcher" | "client-admin" | "admin";
    type User = { id: string; email: string; password: string; role: Role; tenant: string | null; name: string };
    type Vehicle = { id: string; tenant: string; plate: string; model: string };
    type TripState = "planned" | "started" | "completed";
    type Trip = { id: string; tenant: string; vehicle: string; distanceKm: number; state: TripState };
    type Invoice = { id: string; tenant: string; amount: number; currency: "UZS"; status: "open" | "paid" };
    const freshData = () => ({
      users: [
        { id: "alfa-disp", email: "dispatcher@alfa.example.test", password: "Alfa-Disp-2026!", role: "dispatcher", tenant: "alfa", name: "Alfa dispetcheri" },
        { id: "alfa-admin", email: "admin@alfa.example.test", password: "Alfa-Admin-2026!", role: "client-admin", tenant: "alfa", name: "Alfa administratori" },
        { id: "beta-disp", email: "dispatcher@beta.example.test", password: "Beta-Disp-2026!", role: "dispatcher", tenant: "beta", name: "Beta dispetcheri" },
        { id: "beta-admin", email: "admin@beta.example.test", password: "Beta-Admin-2026!", role: "client-admin", tenant: "beta", name: "Beta administratori" },
        { id: "admin", email: "platforma@avtopark.test", password: "Platform-Admin-2026!", role: "admin", tenant: null, name: "Platforma administratori" },
      ] as User[],
      vehicles: [
        { id: "veh-101", tenant: "alfa", plate: "01 A 101 AA", model: "o'quv yuk mashinasi S" },
        { id: "veh-102", tenant: "alfa", plate: "01 A 102 AA", model: "o'quv yuk mashinasi M" },
        { id: "veh-201", tenant: "beta", plate: "01 B 201 BB", model: "o'quv yuk mashinasi L" },
      ] as Vehicle[],
      trips: [
        { id: "trip-501", tenant: "alfa", vehicle: "veh-101", distanceKm: 310, state: "planned" },
        { id: "trip-502", tenant: "alfa", vehicle: "veh-102", distanceKm: 95, state: "completed" },
        { id: "trip-601", tenant: "beta", vehicle: "veh-201", distanceKm: 540, state: "started" },
      ] as Trip[],
      invoices: [
        { id: "inv-1001", tenant: "alfa", amount: 4_200_000, currency: "UZS", status: "open" },
        { id: "inv-1002", tenant: "alfa", amount: 3_900_000, currency: "UZS", status: "paid" },
        { id: "inv-2001", tenant: "beta", amount: 7_750_000, currency: "UZS", status: "open" },
      ] as Invoice[],
    });

    const OPENAPI = {
      openapi: "3.1.0",
      info: { title: "Avtopark API (o'quv)", version: "1.4.0" },
      paths: {
        "/api/v1/auth/login": { post: { summary: "Kirish", security: [] } },
        "/api/v1/auth/logout": { post: { summary: "Chiqish" } },
        "/api/v1/me": { get: { summary: "Profil" }, patch: { summary: "Profilni o'zgartirish" } },
        "/api/v1/users": { get: { summary: "Tenant foydalanuvchilari (client-admin)" } },
        "/api/v1/vehicles": { get: { summary: "Mashinalar" } },
        "/api/v1/vehicles/{id}": { get: { summary: "Bitta mashina" } },
        "/api/v1/trips": { get: { summary: "Reyslar" }, post: { summary: "Yangi reys" } },
        "/api/v1/trips/{id}": { get: { summary: "Bitta reys" } },
        "/api/v1/trips/{id}/start": { post: { summary: "Reysni boshlash" } },
        "/api/v1/trips/{id}/complete": { post: { summary: "Reysni yakunlash" } },
        "/api/v1/invoices": { get: { summary: "Hisob-fakturalar" } },
        "/api/v1/invoices/{id}": { get: { summary: "Bitta hisob-faktura" } },
        "/api/v1/reports/search": { get: { summary: "Hisobot qidirish", parameters: [{ name: "q", in: "query" }] } },
      },
    };

    const APP_JS = [
      "// o'quv JS bundle (model)",
      "const API = 'https://api.avtopark.test';",
      "fetch(API + '/api/v1/auth/login'); fetch(API + '/api/v1/vehicles'); fetch(API + '/api/v1/trips');",
      "fetch(API + '/api/v1/invoices');",
      "if (me.role === 'admin') { fetch(API + '/api/v1/admin/users'); fetch(API + '/api/v1/admin/tenants'); }",
      "const GQL = API + '/graphql';",
      "// TODO: eski mobil ilova hali '/api/v0/vehicles' dan foydalanadi",
    ].join("\n");

    const link = (href: string, text: string) => `<a href="${href}">${text}</a>`;
    const page = (title: string, body: string) =>
      `<!doctype html><html><head><title>${title}</title><script src="/static/app.js"></script></head><body>${body}` +
      `<footer>${link("/about", "Biz haqimizda")} ${link("/contact", "Aloqa")} ${link("https://status.avtopark.test/", "Holat")}</footer></body></html>`;
    const PAGES: Record<string, string> = {
      "/": page("Avtopark MChJ", `${link("/login", "Kirish")} ${link("/search?q=gps", "Qidiruv")}`),
      "/about": page("Biz haqimizda", "O'quv kompaniyasi."),
      "/contact": page("Aloqa", `<form method="post" action="/contact"><input name="email"><textarea name="message"></textarea></form>`),
      "/login": page("Kirish", `<form method="post" action="${API}/api/v1/auth/login"><input name="email"><input name="password" type="password"></form>`),
      "/eski-panel/": page("Eski panel", "Bu sahifa o'chirilishi kerak edi. Versiya 0.9"),
    };

    // ------------------------------------------------------------- tiplar
    type Req = { method?: string; url: string; headers?: Record<string, string>; body?: unknown; as?: string };
    type Res = { status: number; headers: Record<string, string>; body: unknown };
    type Entry = { id: string; time: string; method: string; url: string; headers: Record<string, string>; body: unknown; as: string; status: number; response: Res };
    type Severity = "critical" | "high" | "medium" | "low" | "info";
    type Finding = { id: string; title: string; severity: Severity; asset: string; category: string; evidence: string[]; impact: string; recommendation: string; refs?: string[] };
    type Patch = { method?: string; url?: string; headers?: Record<string, string>; body?: unknown; as?: string };
    type AccessRow = { user: string; role: string; tenant: string; status: number; allowed: boolean; expected?: boolean; violation?: boolean; sameAsFirst: boolean };

    /** Topilma shablonlari: dalil trafik paydo bo'lganda qo'shiladi. */
    const KB: Record<string, [string, Severity, string, string, string, string[]]> = {
      idor: ["Boshqa tenant hisob-fakturasi id orqali o'qiladi (IDOR/BOLA)", "high", "WSTG-ATHZ-04", "Istalgan mijoz boshqa mijozlarning moliyaviy ma'lumotini o'qiydi.", "Har obyekt so'rovida tenant egaligini server tomonda tekshiring; 404 qaytaring va ketma-ket id'lar bo'yicha 404 to'lqinini kuzating.", ["API1:2023", "AppSec 64-dars"]],
      bfla: ["Admin funksiyasi rol tekshiruvisiz ochiq", "high", "WSTG-ATHZ-02", "Oddiy foydalanuvchi barcha tenantlar foydalanuvchilarini ko'radi.", "Rol tekshiruvini markaziy guard'da, default rad etish bilan qiling; admin yo'llariga admin bo'lmaganlar murojaatini alert qiling.", ["API5:2023", "AppSec 65-dars"]],
      mass: ["Mass assignment: foydalanuvchi o'z rolini o'zgartira oladi", "critical", "WSTG-ATHZ-03", "Istalgan foydalanuvchi platforma administratori bo'lib oladi.", "Yozish mumkin bo'lgan maydonlar ro'yxati (allowlist) bilan sxema validatsiyasi; rol o'zgarishini audit log'ga yozing.", ["API3:2023", "AppSec 66-dars"]],
      props: ["Javobda ortiqcha ichki maydonlar (passwordHash)", "medium", "WSTG-ATHZ-02", "Parol hash'lari tarqalishi offline hujumga yo'l ochadi.", "Javobni DTO/sxema orqali chiqaring, ichki maydonlarni hech qachon serializatsiya qilmang.", ["API3:2023"]],
      oldapi: ["Eski API versiyasi autentifikatsiyasiz ishlaydi", "high", "WSTG-ATHN-04", "Barcha mijozlarning mashinalari kirmasdan o'qiladi.", "API inventarini yuriting, eski versiyani o'chiring; /api/v0 ga murojaatlarni log'da kuzating.", ["API9:2023", "API2:2023"]],
      token: ["Session token'lari ketma-ket (oldindan aytish mumkin)", "high", "WSTG-SESS-01", "Boshqa foydalanuvchi sessiyasi taxmin qilinishi mumkin.", "CSPRNG bilan kamida 64 bit entropiyali identifikator yarating; yaroqsiz token urinishlarini kuzating.", ["API2:2023", "AppSec 58-dars"]],
      cookie: ["Session cookie'da Secure va SameSite yo'q", "low", "WSTG-SESS-02", "Cookie shifrlanmagan kanalda yoki cross-site so'rovda ketishi mumkin.", "Secure; HttpOnly; SameSite=Lax va __Host- prefiksini qo'ying.", ["AppSec 13-dars"]],
      csrf: ["Holat o'zgartiruvchi so'rovda CSRF himoyasi yo'q", "medium", "WSTG-SESS-05", "Begona sayt foydalanuvchi nomidan reys yarata oladi.", "Origin/Sec-Fetch-Site tekshiruvi, SameSite cookie yoki CSRF token; kutilmagan Origin'li yozish so'rovlarini kuzating.", ["AppSec 38-dars"]],
      logout: ["Logout token'ni server tomonda bekor qilmaydi", "medium", "WSTG-SESS-06", "O'g'irlangan token chiqishdan keyin ham ishlaydi.", "Sessiyani server tomonda o'chiring; chiqilgan token ishlatilsa alert.", ["API2:2023", "AppSec 58-dars"]],
      enumeration: ["Login xato xabari akkaunt borligini oshkor qiladi", "low", "WSTG-IDNT-04", "Mavjud email'lar ro'yxatini tuzish mumkin.", "Bir xil xabar va bir xil javob vaqti; ko'p turli email bilan 401 to'lqinini kuzating.", ["API2:2023"]],
      ratelimit: ["Login'da urinishlar cheklanmagan", "medium", "WSTG-ATHN-03", "Parol taxmin qilish va credential stuffing to'silmaydi.", "Akkaunt va IP bo'yicha rate limit, ortib boruvchi kechikish; 401 to'lqiniga alert.", ["API2:2023", "API4:2023", "AppSec 55-dars"]],
      cors: ["CORS istalgan Origin'ni credentials bilan aks ettiradi", "medium", "WSTG-CLNT-07", "Begona sayt kirgan foydalanuvchi javoblarini o'qiy oladi.", "Origin allowlist; Vary: Origin; credentials faqat ishonchli origin'larga.", ["API8:2023", "AppSec 14-dars"]],
      errors: ["Xato javobida stack trace va so'rov matni", "low", "WSTG-ERRH-02", "Ichki tuzilma (fayl yo'li, jadval nomi) oshkor bo'ladi.", "Mijozga umumiy xabar va korrelyatsiya id; tafsilot faqat server log'ida. 5xx o'sishini kuzating.", ["API8:2023", "AppSec 80-dars"]],
      sqli: ["SQL injection ko'rsatkichi: apostrof so'rov sintaksisini buzadi", "high", "WSTG-INPV-05", "Tasdiqlansa ma'lumotlar bazasi o'qilishi mumkin. Model faqat ko'rsatkichni isbotlaydi, ma'lumot olinmagan.", "Parametrlangan so'rov; kodni ko'rib chiqing; so'rov sintaksisi xatolarini alert qiling.", ["AppSec 23-dars"]],
      reflect: ["Qidiruv parametri HTML'ga kodlanmasdan aks etadi (XSS ko'rsatkichi)", "medium", "WSTG-INPV-01", "Havola orqali foydalanuvchi brauzerida skript bajarilishi mumkin.", "Kontekstga mos output encoding va CSP; CSP violation hisobotlarini yig'ing.", ["AppSec 33-34-darslar"]],
      hsts: ["API javobida Strict-Transport-Security yo'q", "low", "WSTG-CONF-07", "Birinchi ulanish shifrlanmagan kanalga tushirilishi mumkin.", "Strict-Transport-Security: max-age=31536000; includeSubDomains.", ["AppSec 16-dars"]],
      introspection: ["GraphQL introspection ishlab chiqarishda yoqilgan", "low", "WSTG-APIT-01", "Butun sxema tashqaridan ko'rinadi.", "Introspection'ni o'chiring, so'rov chuqurligini cheklang; __schema so'rovlarini kuzating.", ["API8:2023", "AppSec 78-dars"]],
      negative: ["Manfiy masofali reys qabul qilinadi", "medium", "WSTG-BUSL-01", "Hisob-kitob va hisobotlar buzilishi mumkin.", "Biznes qoidalarini server tomonda validatsiya qiling; g'ayritabiiy qiymatlarni kuzating.", ["AppSec 71-dars"]],
      workflow: ["Boshlanmagan reysni yakunlash mumkin", "medium", "WSTG-BUSL-06", "Bajarilmagan reys uchun hisob yozilishi mumkin.", "Holat mashinasini server tomonda majburlang (planned -> started -> completed); rad etilgan o'tishlarni log qiling.", ["AppSec 71-dars"]],
    };

    function make(lab: Lab) {
      let data = freshData();
      const history: Entry[] = [];
      const found = new Map<string, { asset: string; evidence: string[] }>();
      /** token -> foydalanuvchi id (logout'dan keyin ham qoladi: ataylab). */
      let tokens = new Map<string, string>();
      let loggedOut = new Set<string>();
      let cache = new Map<string, string>();
      let counter = 4100 + lab.seed;
      let tripSeq = 700;

      const note = (key: string, asset: string, evidence: string) => {
        const f = found.get(key) ?? { asset, evidence: [] };
        if (f.evidence.length < 5 && !f.evidence.includes(evidence)) f.evidence.push(evidence);
        found.set(key, f);
      };
      const userBy = (id: string) => data.users.find((u) => u.id === id) ?? fail("web", `noma'lum o'quv foydalanuvchi: ${id} (mavjud: ${data.users.map((u) => u.id).join(", ")})`);
      const publicUser = (u: User) => ({ id: u.id, email: u.email, role: u.role, tenant: u.tenant, name: u.name });
      const json = (status: number, body: unknown, headers: Record<string, string> = {}): Res => ({ status, headers: { "content-type": "application/json", ...headers }, body });
      const err = (status: number, message: string, headers: Record<string, string> = {}) => json(status, { error: message }, headers);
      const html = (status: number, body: string): Res => ({ status, headers: { "content-type": "text/html; charset=utf-8" }, body });

      function parseUrl(url: string) {
        const full = url.startsWith("/") ? API + url : url;
        const m = /^(https?):\/\/([^/?#:]+)(?::(\d+))?([^?#]*)(?:\?([^#]*))?/i.exec(full) ?? fail("web.request", `noto'g'ri URL: ${url}`);
        const query: Record<string, string> = {};
        for (const kv of (m[5] ?? "").split("&").filter(Boolean)) {
          const i = kv.indexOf("=");
          const [k, v] = i < 0 ? [kv, ""] : [kv.slice(0, i), kv.slice(i + 1)];
          let val = v.replace(/\+/g, " ");
          try {
            val = decodeURIComponent(val);
          } catch {
            /* noto'g'ri percent-encoding: xom holida qoladi */
          }
          query[k] = val;
        }
        return { full, scheme: m[1].toLowerCase(), host: m[2].toLowerCase(), path: m[4] || "/", query };
      }

      // ----------------------------------------------------------- www sayti
      function serveWww(method: string, path: string, query: Record<string, string>): Res {
        if (path === "/contact" && method === "POST") return html(200, page("Rahmat", "Xabar qabul qilindi (model)."));
        if (method !== "GET") return err(405, "Method Not Allowed", { allow: path === "/contact" ? "GET, HEAD, POST" : "GET, HEAD" });
        if (path === "/robots.txt") return { status: 200, headers: { "content-type": "text/plain" }, body: "User-agent: *\nDisallow: /eski-panel/\nSitemap: https://www.avtopark.test/sitemap.xml\n" };
        if (path === "/sitemap.xml") return { status: 200, headers: { "content-type": "application/xml" }, body: `<urlset><url><loc>${WWW}/</loc></url><url><loc>${WWW}/about</loc></url><url><loc>${WWW}/contact</loc></url></urlset>` };
        if (path === "/static/app.js") return { status: 200, headers: { "content-type": "text/javascript" }, body: APP_JS };
        if (path === "/search") {
          const q = query.q ?? "";
          // Ataylab: q kodlanmasdan HTML'ga qo'yiladi. Model hech narsani bajarmaydi.
          if (/[<>"]/.test(q)) note("reflect", `${WWW}/search`, `GET /search?q=... : "${q.slice(0, 40)}" javobda o'zgarishsiz`);
          return html(200, page("Qidiruv", `<p>Natija topilmadi: ${q}</p>`));
        }
        return PAGES[path] !== undefined ? html(200, PAGES[path]) : html(404, page("404", "Topilmadi"));
      }

      // ----------------------------------------------------------- API
      function graphql(q: string, user: User): Res {
        if (/__schema|__type\b/.test(q)) {
          note("introspection", `${API}/graphql`, "POST /graphql { __schema { types { name } } } -> 200");
          return json(200, { data: { __schema: { queryType: { name: "Query" }, types: ["Query", "Me", "Vehicle", "Invoice", "String", "Int"].map((name) => ({ name })) } } });
        }
        const inv = /invoice\s*\(\s*id\s*:\s*"([^"]+)"/.exec(q);
        if (inv) {
          const i = data.invoices.find((x) => x.id === inv[1]);
          if (i && user.tenant && i.tenant !== user.tenant) note("idor", `${API}/graphql`, `${user.id} (${user.tenant}) invoice(id: "${i.id}") orqali ${i.tenant} hisobini oldi`);
          return json(200, { data: { invoice: i ?? null } });
        }
        if (/\bme\b/.test(q)) return json(200, { data: { me: publicUser(user) } });
        return json(400, { errors: [{ message: "Cannot query field on type \"Query\" (model: me, invoice, __schema)" }] });
      }

      function serveApi(method: string, path: string, query: Record<string, string>, headers: Record<string, string>, body: unknown): Res {
        const routes = Object.entries(OPENAPI.paths).map(([p, ops]) => [p, Object.keys(ops).map((m) => m.toUpperCase())] as const);
        const extra: [string, string[]][] = [["/openapi.json", ["GET"]], ["/graphql", ["POST"]], ["/api/v0/vehicles", ["GET"]], ["/api/v1/admin/users", ["GET"]], ["/api/v1/admin/tenants", ["GET"]]];
        const route = [...routes, ...extra].find(([p]) => new RegExp(`^${p.replace("{id}", "[^/]+")}$`).test(path));
        if (!route) return err(404, `Route ${method}:${path} not found`);
        const [pattern, methods] = route;
        if (method === "OPTIONS") return { status: 204, headers: { allow: [...methods, "OPTIONS"].join(", "), "access-control-allow-methods": methods.join(", ") }, body: "" };
        if (!methods.includes(method)) return err(405, "Method Not Allowed", { allow: methods.join(", ") });
        const fields = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
        if (pattern === "/openapi.json") return json(200, clone(OPENAPI));

        if (pattern === "/api/v1/auth/login") {
          const email = String(fields.email ?? "");
          const u = data.users.find((x) => x.email === email);
          const ok = !!u && u.password === String(fields.password ?? "");
          lab.eng.emit({ source: "auth", kind: "web-login", host: "api.avtopark.test", src: SRC, data: { user: email, success: ok } });
          if (!u || !ok) {
            const message = u ? "Parol noto'g'ri" : "Foydalanuvchi topilmadi";
            // Ikkala xil xabar ham kuzatilgan bo'lsa (tartibi muhim emas), farq isbotlangan.
            if (history.some((h) => h.status === 401 && h.url.endsWith(path) && (h.response.body as { error?: string }).error !== message))
              note("enumeration", `${API}${path}`, "mavjud email: \"Parol noto'g'ri\", mavjud bo'lmagan: \"Foydalanuvchi topilmadi\"");
            return err(401, message);
          }
          const token = `s-${String(++counter).padStart(8, "0")}`;
          tokens.set(token, u.id);
          note("cookie", `${API}${path}`, "Set-Cookie: sid=...; Path=/; HttpOnly (Secure va SameSite yo'q)");
          return json(200, { token, user: publicUser(u) }, { "set-cookie": `sid=${token}; Path=/; HttpOnly` });
        }

        if (pattern === "/api/v0/vehicles") {
          note("oldapi", `${API}${path}`, "GET /api/v0/vehicles sessiyasiz -> 200, ikkala tenant mashinalari");
          return json(200, { items: data.vehicles });
        }

        const bearer = /^Bearer\s+(\S+)$/i.exec(headers.authorization ?? "")?.[1];
        const cookie = /(?:^|;\s*)sid=([^;]+)/.exec(headers.cookie ?? "")?.[1];
        const token = bearer ?? cookie;
        const uid = token ? tokens.get(token) : undefined;
        if (!token || !uid) return err(401, "Unauthorized", { "www-authenticate": 'Bearer realm="avtopark"' });
        const user = userBy(uid);
        if (loggedOut.has(token) && pattern !== "/api/v1/auth/logout") note("logout", `${API}/api/v1/auth/logout`, `logout'dan keyin ${method} ${path} eski token bilan qabul qilindi`);

        const id = pattern.includes("{id}") ? path.split("/")[4] : "";
        const mine = <T extends { tenant: string }>(xs: T[]) => (user.tenant ? xs.filter((x) => x.tenant === user.tenant) : xs);
        // To'g'ri nazorat namunasi: boshqa tenant obyekti "yo'q" deb ko'rinadi.
        const one = <T extends { id: string; tenant: string }>(xs: T[]) => {
          const x = mine(xs).find((o) => o.id === id);
          return x ? json(200, x) : err(404, "Not Found");
        };
        const origin = headers.origin;
        const foreign = !!origin && origin !== WWW && origin !== API;

        switch (pattern) {
          case "/api/v1/auth/logout":
            loggedOut.add(token);
            return { status: 204, headers: { "set-cookie": "sid=; Path=/; Max-Age=0" }, body: "" };
          case "/api/v1/me": {
            if (method === "PATCH") {
              if (typeof fields.name === "string") user.name = fields.name;
              const role = fields.role;
              if (role === "dispatcher" || role === "client-admin" || role === "admin") {
                if (role !== user.role) note("mass", `${API}${path}`, `${user.id}: PATCH /api/v1/me {"role":"${role}"} -> rol ${user.role} dan ${role} ga o'zgardi`);
                user.role = role;
              }
            }
            return json(200, publicUser(user));
          }
          case "/api/v1/users": {
            if (user.role === "dispatcher") return err(403, "Forbidden");
            note("props", `${API}${path}`, `GET /api/v1/users javobida passwordHash maydoni (${user.id})`);
            return json(200, { items: mine(data.users.filter((u): u is User & { tenant: string } => !!u.tenant)).map((u) => ({ ...publicUser(u), passwordHash: "$lab$yashirilgan" })) });
          }
          case "/api/v1/vehicles":
            return json(200, { items: mine(data.vehicles) });
          case "/api/v1/vehicles/{id}":
            return one(data.vehicles);
          case "/api/v1/trips": {
            if (method === "GET") return json(200, { items: mine(data.trips) });
            const v = mine(data.vehicles).find((x) => x.id === fields.vehicle);
            const km = fields.distanceKm;
            if (!v || typeof km !== "number") return err(400, "vehicle (o'z tenantingizdan) va distanceKm (son) kerak");
            const t: Trip = { id: `trip-${++tripSeq}`, tenant: v.tenant, vehicle: v.id, distanceKm: km, state: "planned" };
            data.trips.push(t);
            if (km < 0) note("negative", `${API}${path}`, `POST /api/v1/trips distanceKm=${km} -> 201`);
            if (foreign && !bearer && cookie) note("csrf", `${API}${path}`, `POST /api/v1/trips cookie bilan, Origin: ${origin} -> 201`);
            return json(201, t, { location: `/api/v1/trips/${t.id}` });
          }
          case "/api/v1/trips/{id}":
            return one(data.trips);
          case "/api/v1/trips/{id}/start":
          case "/api/v1/trips/{id}/complete": {
            const t = mine(data.trips).find((x) => x.id === id);
            if (!t) return err(404, "Not Found");
            if (pattern.endsWith("start")) {
              if (t.state !== "planned") return err(409, `holat ${t.state}: faqat planned reys boshlanadi`);
              t.state = "started";
            } else {
              if (t.state === "completed") return err(409, "reys allaqachon yakunlangan");
              if (t.state === "planned") note("workflow", `${API}${path}`, `${t.id}: planned holatidan to'g'ridan-to'g'ri completed`);
              t.state = "completed";
            }
            return json(200, t);
          }
          case "/api/v1/invoices":
            return json(200, { items: mine(data.invoices) });
          case "/api/v1/invoices/{id}": {
            const i = data.invoices.find((x) => x.id === id);
            if (!i) return err(404, "Not Found");
            if (user.tenant && i.tenant !== user.tenant) note("idor", `${API}/api/v1/invoices/:id`, `${user.id} (${user.tenant}) GET ${path} -> 200, egasi ${i.tenant}`);
            return json(200, i);
          }
          case "/api/v1/reports/search": {
            const q = query.q ?? "";
            if (q.includes("'")) {
              note("errors", `${API}${path}`, "500 javobida stack, fayl yo'li va SQL matni");
              note("sqli", `${API}${path}?q=`, "q ichidagi bitta apostrof -> 500 syntax error; q'siz va oddiy q bilan 200");
              return json(500, { error: "error: syntax error in query (o'quv modeli)", query: "SELECT id, title FROM reports WHERE title ILIKE '%...%'", stack: "at ReportsRepo.search (/srv/api/src/reports/repo.js:41:17)" });
            }
            return json(200, { items: q ? [{ id: "rep-1", title: `${q}: oylik hisobot` }] : [] });
          }
          case "/api/v1/admin/users":
            if (user.role !== "admin") note("bfla", `${API}${path}`, `${user.id} (${user.role}) GET ${path} -> 200`);
            return json(200, { items: data.users.map(publicUser) });
          case "/api/v1/admin/tenants":
            return user.role === "admin" ? json(200, { items: ["alfa", "beta"] }) : err(403, "Forbidden");
          case "/graphql":
            return typeof fields.query === "string" ? graphql(fields.query, user) : err(400, "query maydoni kerak");
          default:
            return err(404, "Not Found");
        }
      }

      // ----------------------------------------------------------- so'rov
      /**
       * Modeldagi ilovaga bitta HTTP so'rov. `url` "/api/..." bo'lsa api.avtopark.test nazarda tutiladi. `as` - o'quv
       * foydalanuvchi id'si ("alfa-disp"...; birinchi marta avtomatik login qilinadi) yoki "anon".
       * Scope va vaqt oynasi tekshiriladi, `web` access log yoziladi, so'rov proxy tarixiga tushadi.
       */
      function request(r: Req): Res {
        const method = (r.method ?? "GET").toUpperCase();
        const u = parseUrl(r.url);
        lab.eng.authorize("web", u.full, `${method} ${u.path}`);
        if (u.host !== "api.avtopark.test" && u.host !== "www.avtopark.test") fail("web.request", `${u.host}: web modeli faqat www va api.avtopark.test ni biladi`);
        const headers: Record<string, string> = {};
        for (const [k, v] of Object.entries(r.headers ?? {})) headers[k.toLowerCase()] = v;
        const sent = { ...headers };
        const as = r.as ?? "anon";
        if (as !== "anon" && !sent.authorization && !sent.cookie) sent.authorization = `Bearer ${session(as)}`;
        let body = r.body;
        let bad = false;
        if (typeof body === "string" && body.trim().startsWith("{")) {
          try {
            body = JSON.parse(body);
          } catch {
            bad = true;
          }
        }
        lab.eng.advance(1 / (60 * (lab.eng.rateLimit ?? 10)));
        let res: Res;
        const m = method === "HEAD" ? "GET" : method;
        if (u.scheme !== "https") res = { status: 301, headers: { location: u.full.replace(/^http:/i, "https:") }, body: "" };
        else if (bad) res = err(400, "Body is not valid JSON");
        else res = u.host === "www.avtopark.test" ? serveWww(m, u.path, u.query) : serveApi(m, u.path, u.query, sent, body);
        res.headers.server = u.host === "www.avtopark.test" ? "nginx/1.24.0 (Ubuntu)" : "nginx";
        if (u.host === "www.avtopark.test") res.headers["strict-transport-security"] = "max-age=31536000";
        else if (u.scheme === "https") {
          if (res.status === 200) note("hsts", API, `${method} ${u.path} javobida strict-transport-security yo'q`);
          if (sent.origin) {
            res.headers["access-control-allow-origin"] = sent.origin;
            res.headers["access-control-allow-credentials"] = "true";
            res.headers.vary = "Origin";
            if (sent.origin !== WWW && sent.origin !== API) note("cors", API, `Origin: ${sent.origin} -> access-control-allow-origin aks etdi, credentials: true`);
          }
        }
        if (method === "HEAD") res.body = "";
        const id = `r${history.length + 1}`;
        history.push({ id, time: lab.eng.time, method, url: u.full, headers: clone(headers), body: clone(r.body ?? null), as, status: res.status, response: clone(res) });
        // Access log'da parol va token yozilmaydi.
        lab.eng.emit({ source: "web", kind: "access", host: u.host, src: SRC, data: { id, method, path: u.path, query: u.query, status: res.status, user: as === "anon" ? null : as, userAgent: headers["user-agent"] ?? "lab-proxy/1.0" } });
        return clone(res);
      }

      // ----------------------------------------------------------- sessiyalar
      /** O'quv foydalanuvchi bilan kirib, yangi token qaytaradi. */
      function login(userId: string): string {
        const u = userBy(userId);
        const res = request({ method: "POST", url: "/api/v1/auth/login", body: { email: u.email, password: u.password } });
        const token = (res.body as { token: string }).token;
        cache.set(userId, token);
        return token;
      }
      const session = (userId: string) => cache.get(userId) ?? login(userId);
      /** Chiqish (server token'ni bekor qilmaydi: topiladigan zaiflik). Eski token'ni qaytaradi. */
      function logout(userId: string): string {
        const token = session(userId);
        request({ method: "POST", url: "/api/v1/auth/logout", headers: { authorization: `Bearer ${token}` } });
        cache.delete(userId);
        return token;
      }
      /** Token namunalarini tahlil qiladi: ketma-ket sonli qismmi? Keyingi qiymatni hisoblab bermaydi. */
      function analyzeTokens(list: string[]) {
        if (list.length < 2) fail("web.analyzeTokens", "kamida 2 ta token kerak");
        const nums = list.map((t) => Number(/(\d+)$/.exec(t)?.[1] ?? NaN));
        const diffs = nums.slice(1).map((n, i) => n - nums[i]);
        const sequential = diffs.every((d) => d > 0 && d <= 16);
        if (sequential && list.every((t) => tokens.has(t))) note("token", `${API}/api/v1/auth/login`, `${list.length} ta token namunasi, qadamlar: ${diffs.join(", ")}`);
        return { samples: list.length, differences: diffs, sequential, verdict: sequential ? "ketma-ket: tasodifiy emas" : "ketma-ketlik ko'rinmadi (bu tasodifiylik isboti emas)" };
      }
      /**
       * Login rate limit testi: o'z test akkauntingizga ataylab noto'g'ri parol bilan `attempts` (2..20) urinish.
       * Lug'at yo'q, parol taxmin qilinmaydi: faqat 429 yoki bloklash paydo bo'lishi tekshiriladi.
       */
      function testRateLimit(userId: string, attempts = 10) {
        if (!Number.isInteger(attempts) || attempts < 2 || attempts > 20) fail("web.testRateLimit", "urinishlar soni 2..20 bo'lsin (test uchun shu yetadi)");
        const u = userBy(userId);
        const statuses = Array.from({ length: attempts }, () => request({ method: "POST", url: "/api/v1/auth/login", body: { email: u.email, password: "ataylab-notogri" } }).status);
        const limited = statuses.includes(429);
        if (!limited) note("ratelimit", `${API}/api/v1/auth/login`, `${attempts} ta ketma-ket noto'g'ri urinish: hammasi 401, 429 va bloklash yo'q`);
        return { attempts, statuses, limited };
      }

      // ----------------------------------------------------------- intercepting proxy modeli
      /** Proxy tarixi: history(filtr), get(id), replay(id, o'zgartirish), print(oxirgi N). */
      function proxy() {
        const get = (id: string): Entry => clone(history.find((h) => h.id === id) ?? fail("web.proxy", `tarixda ${id} yo'q`));
        return {
          history: (filter: { method?: string; path?: string; status?: number; as?: string } = {}): Entry[] =>
            clone(history.filter((h) => (!filter.method || h.method === filter.method.toUpperCase()) && (!filter.path || h.url.includes(filter.path)) && (!filter.status || h.status === filter.status) && (!filter.as || h.as === filter.as))),
          get,
          /** Tarixdagi so'rovni o'zgartirib qayta yuboradi. headers qo'shiladi, obyekt body maydonlari birlashtiriladi. */
          replay(id: string, patch: Patch = {}): Res {
            const h = get(id);
            const merge = typeof h.body === "object" && h.body !== null && typeof patch.body === "object" && patch.body !== null;
            return request({
              method: patch.method ?? h.method,
              url: patch.url ?? h.url,
              headers: { ...h.headers, ...patch.headers },
              body: merge ? { ...(h.body as object), ...(patch.body as object) } : (patch.body ?? h.body ?? undefined),
              as: patch.as ?? h.as,
            });
          },
          print(last = 20) {
            table(history.slice(-last).map((h) => ({ id: h.id, kim: h.as, method: h.method, url: h.url.replace("https://", ""), status: h.status })), ["id", "kim", "method", "url", "status"]);
          },
        };
      }

      // ----------------------------------------------------------- xarita
      /**
       * Sayt bo'ylab GET bilan yuradi (robots.txt, sitemap.xml, havolalar, forma va skriptlar). Scope'dan tashqaridagi
       * va uchinchi tomon havolalariga so'rov yubormaydi, `skipped` ga yozadi.
       */
      function crawl(start = `${WWW}/`, opts: { maxPages?: number } = {}) {
        const pages: { url: string; status: number; type: string }[] = [];
        const forms: { page: string; method: string; action: string; fields: string[] }[] = [];
        const hints = new Set<string>();
        const skipped: { url: string; reason: string }[] = [];
        const origin = /^https?:\/\/[^/]+/.exec(parseUrl(start).full)![0];
        const robots: string[] = [];
        const queue = [start];
        const seen = new Set<string>(queue);
        const push = (href: string, base: string) => {
          const url = href.startsWith("/") ? base + href : href;
          if (seen.has(url)) return;
          seen.add(url);
          const s = lab.eng.inScope(url);
          if (!s.ok) skipped.push({ url, reason: s.reason });
          else if (!url.startsWith(base + "/")) skipped.push({ url, reason: "boshqa origin: alohida xaritalanadi" });
          else queue.push(url);
        };
        const r = request({ url: `${origin}/robots.txt` });
        if (r.status === 200) for (const m of String(r.body).matchAll(/^Disallow:\s*(\S+)/gm)) robots.push(m[1]);
        push("/sitemap.xml", origin);
        for (const p of robots) push(p, origin);
        while (queue.length && pages.length < (opts.maxPages ?? 30)) {
          const url = queue.shift()!;
          const res = request({ url });
          const type = (res.headers["content-type"] ?? "").split(";")[0];
          pages.push({ url, status: res.status, type });
          const text = typeof res.body === "string" ? res.body : "";
          if (type === "text/javascript") for (const m of text.matchAll(/'(\/(?:api|graphql)[^']*)'/g)) hints.add(m[1]);
          if (type === "application/xml") for (const m of text.matchAll(/<loc>([^<]+)<\/loc>/g)) push(m[1], origin);
          if (type !== "text/html") continue;
          for (const m of text.matchAll(/(?:href|src)="([^"]+)"/g)) push(m[1], origin);
          for (const m of text.matchAll(/<form method="(\w+)" action="([^"]+)">(.*?)<\/form>/g))
            forms.push({ page: url, method: m[1].toUpperCase(), action: m[2], fields: [...m[3].matchAll(/name="(\w+)"/g)].map((x) => x[1]) });
        }
        return {
          pages, forms, robots, hints: [...hints], skipped,
          print() {
            table(pages, ["url", "status", "type"]);
            for (const s of skipped) console.log(`o'tkazildi: ${s.url} (${s.reason})`);
          },
        };
      }
      /** OpenAPI hujjatini oladi (GET /openapi.json). */
      const openapi = () => request({ url: "/openapi.json" }).body as typeof OPENAPI;
      /**
       * Endpoint xaritasi: OpenAPI + JS bundle + proxy trafigi. `documented: false` - hujjatda yo'q (yashirin yoki eski).
       * method "?" - yo'l JS'da ko'ringan, usuli hali noma'lum.
       */
      function endpoints() {
        const spec = openapi();
        const js = String(request({ url: `${WWW}/static/app.js` }).body);
        const map = new Map<string, { method: string; path: string; sources: string[]; documented: boolean }>();
        const norm = (p: string) => p.replace(/\{id\}|\b(?:veh|trip|inv|rep)-\d+\b/g, ":id");
        const add = (method: string, path: string, source: string) => {
          const key = `${method} ${path}`;
          const e = map.get(key) ?? { method, path, sources: [], documented: false };
          if (!e.sources.includes(source)) e.sources.push(source);
          if (source === "openapi") e.documented = true;
          map.set(key, e);
        };
        for (const [p, ops] of Object.entries(spec.paths)) for (const m of Object.keys(ops)) add(m.toUpperCase(), norm(p), "openapi");
        for (const h of history) {
          const u = parseUrl(h.url);
          if (u.host === "api.avtopark.test" && ![404, 405].includes(h.status) && h.method !== "OPTIONS" && u.path !== "/openapi.json") add(h.method, norm(u.path), "traffic");
        }
        for (const m of js.matchAll(/'(\/(?:api\/v\d|graphql)[^']*)'/g)) {
          const known = [...map.values()].filter((e) => e.path === m[1]);
          if (known.length) for (const e of known) add(e.method, e.path, "js");
          else add("?", m[1], "js");
        }
        return [...map.values()].sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method));
      }

      // ----------------------------------------------------------- authorization va checklist
      /**
       * Bir so'rovni turli foydalanuvchilar bilan yuborib solishtiradi. `policy` - kutilgan ruxsat qoidasi (mashq:
       * o'quvchi yozadi); berilsa har qatorda `violation` (kutilmagan 2xx) belgilanadi. Yozuvchi so'rovlar har
       * foydalanuvchi uchun haqiqatan bajariladi (model ichida); kerak bo'lsa reset() qiling.
       */
      function compareAccess(req: Req, users: string[] = ["anon", ...data.users.map((u) => u.id)], policy?: (user: { id: string; role: string; tenant: string | null }) => boolean) {
        let first: string | undefined;
        const rows: AccessRow[] = users.map((id) => {
          const u = id === "anon" ? { id, role: "-", tenant: null } : publicUser(userBy(id));
          const res = request({ ...req, as: id });
          const text = JSON.stringify(res.body);
          first ??= text;
          const row: AccessRow = { user: id, role: u.role, tenant: u.tenant ?? "-", status: res.status, allowed: res.status >= 200 && res.status < 300, sameAsFirst: text === first };
          if (policy) {
            row.expected = policy(u);
            row.violation = row.allowed && !row.expected;
          }
          return row;
        });
        return {
          rows,
          violations: rows.filter((r) => r.violation),
          print() {
            table(rows, policy ? ["user", "role", "tenant", "status", "expected", "violation", "sameAsFirst"] : ["user", "role", "tenant", "status", "sameAsFirst"]);
          },
        };
      }
      /** WSTG v4.2: kategoriyalar, testlar va har biri laboratoriyada qanday bajarilishi (`lab`, yo'q bo'lsa null). */
      const wstg = () =>
        WSTG.map(([code, name, tests]) => ({
          id: `WSTG-${code}`,
          name,
          tests: tests.map((t, i) => {
            const id = `WSTG-${code}-${String(i + 1).padStart(2, "0")}`;
            return { id, name: t, lab: LAB_TESTS[id] ?? null };
          }),
        }));
      /** Lab'da bajarsa bo'ladigan testlar holati: "topilma" yoki "topilma yo'q" (hali sinalmagan bo'lishi ham mumkin). */
      function checklist() {
        const hit = new Set([...found.keys()].map((k) => KB[k][2]));
        return wstg().flatMap((c) => c.tests.filter((t) => t.lab).map((t) => ({ id: t.id, name: t.name, lab: t.lab!, status: hit.has(t.id) ? "topilma" : "topilma yo'q" })));
      }
      /** API Security Top 10 (2023) xaritasi: har bandga shu engagement'da tegishli topilmalar id'lari. */
      const apiTop10 = () =>
        API_TOP10.map((name, i) => {
          const id = `API${i + 1}:2023`;
          return { id, name, findings: findings().filter((f) => f.refs?.includes(id)).map((f) => f.id) };
        });
      /** Shu paytgacha trafik bilan isbotlangan topilmalar (BRIEF shakli), jiddiylik bo'yicha tartiblangan. */
      function findings(): Finding[] {
        const order: Severity[] = ["critical", "high", "medium", "low", "info"];
        return [...found.entries()]
          .map(([key, f]) => {
            const [title, severity, category, impact, recommendation, refs] = KB[key];
            return { id: `WEB-${key}`, title, severity, asset: f.asset, category, evidence: [...f.evidence], impact, recommendation, refs: [category, ...refs] };
          })
          .sort((a, b) => order.indexOf(a.severity) - order.indexOf(b.severity) || a.id.localeCompare(b.id));
      }

      return {
        request, login, logout, analyzeTokens, testRateLimit, proxy, crawl, openapi, endpoints, compareAccess,
        wstg, checklist, apiTop10, findings,
        /** Mijoz bergan test akkauntlari (gray-box). */
        users: () => clone(data.users),
        /** Rollar va ularning hujjatdagi huquqlari (kutilgan siyosat). */
        roles: () => [
          { role: "anon", scope: "-", may: "faqat login" },
          { role: "dispatcher", scope: "o'z tenanti", may: "mashina, reys, hisob-fakturalarni ko'rish; reys yaratish va holatini o'zgartirish; o'z profili (rolsiz)" },
          { role: "client-admin", scope: "o'z tenanti", may: "dispatcher huquqlari + tenant foydalanuvchilari ro'yxati" },
          { role: "admin", scope: "platforma", may: "hammasi, shu jumladan /api/v1/admin/*" },
        ],
        /** Reys holatlari va hujjatdagi ruxsat etilgan o'tishlar. */
        states: () => ({
          trip: { states: ["planned", "started", "completed"] as TripState[], transitions: [{ from: "planned", to: "started", via: "POST /api/v1/trips/:id/start" }, { from: "started", to: "completed", via: "POST /api/v1/trips/:id/complete" }] },
        }),
        /** Ilova ma'lumoti, sessiyalar, tarix va topilmalarni boshlang'ich holatga qaytaradi (logbook va telemetriya qoladi). */
        reset() {
          data = freshData();
          history.length = 0;
          found.clear();
          tokens = new Map();
          loggedOut = new Set();
          cache = new Map();
          counter = 4100 + lab.seed;
          tripSeq = 700;
        },
      };
    }
    return { make };
  })();
  INSTALL.push((lab) => {
    lab.web = web.make(lab);
  });

  // ================================================================ 50-auth.ts
  // ================================================================ autentifikatsiya va parol xavfsizligi (6-modul, 47-54)
  // PT.hash     - sof hash funksiyalari (MD4, MD5, SHA-1, SHA-256, NT hash, HMAC, PBKDF2, HOTP/TOTP) va formatni tanish.
  // PT.password - entropiya, NIST SP 800-63B-4 bo'yicha siyosat tekshiruvi, vaqt hisobi, lockout simulyatori.
  // lab.auth    - o'quv akkauntlar: hash auditi, online login modeli, spraying/stuffing, aniqlash, MFA, topilmalar.
  // Hammasi faqat xotiradagi o'ylab topilgan akkauntlar bilan ishlaydi: tashqaridan hash qabul qilinmaydi va
  // hech qanday real tizimga so'rov yuborilmaydi.
  //
  //   const lab = pt.lab();
  //   const r = lab.auth.audit({ store: "ad", rules: ["asis", "capitalize+year"], hashRate: 1e9 });
  //   r.print();
  //   lab.auth.login("portal", "hisob@alfa.example.test", "parol");          // { ok: false, status: "bad-password", ... }
  //   lab.auth.spray(lab.auth.users("ad"), "Bahor2026");        // telemetriya: lab.eng.events({ source: "dc" })
  //   lab.auth.detect();                                        // himoyachi: spraying/brute force/stuffing alertlari

  const { hashNs, passwordNs } = (() => {
    type Data = string | Uint8Array;
    const bytes = (d: Data) => (typeof d === "string" ? enc(d) : d);
    const hx = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
    const rotl = (x: number, n: number) => (x << n) | (x >>> (32 - n));
    const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

    // Merkle-Damgard to'ldirishi: 0x80, nollar, 64 bitli uzunlik (MD4/MD5 little-endian, SHA big-endian).
    function pad(m: Uint8Array, le: boolean) {
      const n = ((m.length + 8) >> 6) + 1;
      const out = new Uint8Array(n * 64);
      out.set(m);
      out[m.length] = 0x80;
      const v = new DataView(out.buffer);
      const bits = m.length * 8;
      v.setUint32(n * 64 - (le ? 8 : 4), bits >>> 0, le);
      v.setUint32(n * 64 - (le ? 4 : 8), Math.floor(bits / 2 ** 32), le);
      return v;
    }
    const words = (h: number[], le: boolean) => {
      const out = new Uint8Array(h.length * 4);
      const v = new DataView(out.buffer);
      h.forEach((x, i) => v.setUint32(i * 4, x >>> 0, le));
      return out;
    };

    // RFC 1320 (MD4)
    function md4Raw(m: Uint8Array) {
      const v = pad(m, true);
      const h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476];
      const x = new Array<number>(16);
      for (let off = 0; off < v.byteLength; off += 64) {
        for (let i = 0; i < 16; i++) x[i] = v.getUint32(off + i * 4, true);
        let [a, b, c, d] = h;
        for (let i = 0; i < 48; i++) {
          const r = i >> 4;
          let f: number, k: number, s: number;
          if (r === 0) {
            f = (b & c) | (~b & d);
            k = i;
            s = [3, 7, 11, 19][i % 4];
          } else if (r === 1) {
            f = ((b & c) | (b & d) | (c & d)) + 0x5a827999;
            k = (i % 4) * 4 + ((i - 16) >> 2);
            s = [3, 5, 9, 13][i % 4];
          } else {
            f = (b ^ c ^ d) + 0x6ed9eba1;
            k = [0, 8, 4, 12, 2, 10, 6, 14, 1, 9, 5, 13, 3, 11, 7, 15][i - 32];
            s = [3, 9, 11, 15][i % 4];
          }
          const t = rotl((a + f + x[k]) | 0, s);
          a = d;
          d = c;
          c = b;
          b = t;
        }
        [a, b, c, d].forEach((y, i) => (h[i] = (h[i] + y) | 0));
      }
      return words(h, true);
    }

    // RFC 1321 (MD5): T[i] = floor(2^32 * |sin(i + 1)|)
    const MD5_T = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) >>> 0);
    const MD5_S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
    function md5Raw(m: Uint8Array) {
      const v = pad(m, true);
      const h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476];
      for (let off = 0; off < v.byteLength; off += 64) {
        let [a, b, c, d] = h;
        for (let i = 0; i < 64; i++) {
          const r = i >> 4;
          const f = r === 0 ? (b & c) | (~b & d) : r === 1 ? (d & b) | (~d & c) : r === 2 ? b ^ c ^ d : c ^ (b | ~d);
          const g = r === 0 ? i : r === 1 ? (5 * i + 1) % 16 : r === 2 ? (3 * i + 5) % 16 : (7 * i) % 16;
          const t = (a + f + MD5_T[i] + v.getUint32(off + g * 4, true)) | 0;
          a = d;
          d = c;
          c = b;
          b = (b + rotl(t, MD5_S[r * 4 + (i % 4)])) | 0;
        }
        [a, b, c, d].forEach((y, i) => (h[i] = (h[i] + y) | 0));
      }
      return words(h, true);
    }

    // FIPS 180-4: SHA-1 (6.1) va SHA-256 (6.2)
    const SHA1_H = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0];
    const SHA256_H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    // K: birinchi 64 ta tub sonning kub ildizi kasr qismining birinchi 32 biti (FIPS 180-4, 4.2.2).
    const K256 = (() => {
      const out: number[] = [];
      for (let n = 2; out.length < 64; n++) {
        let prime = true;
        for (let d = 2; d * d <= n; d++) if (n % d === 0) prime = false;
        if (prime) out.push(Math.floor((Math.cbrt(n) % 1) * 2 ** 32) >>> 0);
      }
      return out;
    })();
    const W = new Int32Array(80);
    type Alg = "sha1" | "sha256";
    function compress(alg: Alg, h: number[], v: DataView, off: number) {
      for (let i = 0; i < 16; i++) W[i] = v.getInt32(off + i * 4);
      if (alg === "sha1") {
        for (let i = 16; i < 80; i++) W[i] = rotl(W[i - 3] ^ W[i - 8] ^ W[i - 14] ^ W[i - 16], 1);
        let [a, b, c, d, e] = h;
        for (let i = 0; i < 80; i++) {
          const f = i < 20 ? (b & c) | (~b & d) : i < 40 ? b ^ c ^ d : i < 60 ? (b & c) | (b & d) | (c & d) : b ^ c ^ d;
          const k = i < 20 ? 0x5a827999 : i < 40 ? 0x6ed9eba1 : i < 60 ? 0x8f1bbcdc : 0xca62c1d6;
          const t = (rotl(a, 5) + f + e + k + W[i]) | 0;
          e = d;
          d = c;
          c = rotl(b, 30);
          b = a;
          a = t;
        }
        h[0] = (h[0] + a) | 0;
        h[1] = (h[1] + b) | 0;
        h[2] = (h[2] + c) | 0;
        h[3] = (h[3] + d) | 0;
        h[4] = (h[4] + e) | 0;
        return;
      }
      for (let i = 16; i < 64; i++) {
        const x = W[i - 15];
        const y = W[i - 2];
        W[i] = (W[i - 16] + (rotr(x, 7) ^ rotr(x, 18) ^ (x >>> 3)) + W[i - 7] + (rotr(y, 17) ^ rotr(y, 19) ^ (y >>> 10))) | 0;
      }
      let [a, b, c, d, e, f, g, hh] = h;
      for (let i = 0; i < 64; i++) {
        const t1 = (hh + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K256[i] + W[i]) | 0;
        const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        hh = g;
        g = f;
        f = e;
        e = (d + t1) | 0;
        d = c;
        c = b;
        b = a;
        a = (t1 + t2) | 0;
      }
      h[0] = (h[0] + a) | 0;
      h[1] = (h[1] + b) | 0;
      h[2] = (h[2] + c) | 0;
      h[3] = (h[3] + d) | 0;
      h[4] = (h[4] + e) | 0;
      h[5] = (h[5] + f) | 0;
      h[6] = (h[6] + g) | 0;
      h[7] = (h[7] + hh) | 0;
    }
    function shaRaw(alg: Alg, m: Uint8Array) {
      const v = pad(m, false);
      const h = (alg === "sha1" ? SHA1_H : SHA256_H).slice();
      for (let off = 0; off < v.byteLength; off += 64) compress(alg, h, v, off);
      return words(h, false);
    }
    const sha = (alg: string): Alg => (alg === "sha1" || alg === "sha256" ? alg : fail("hash", `algoritm "sha1" yoki "sha256" bo'lishi kerak: ${alg}`));

    // RFC 2104: HMAC. Kalitning ipad/opad holati bir marta hisoblanadi (PBKDF2 tez ishlashi uchun).
    function hmacKey(alg: Alg, key: Uint8Array) {
      const k = key.length > 64 ? shaRaw(alg, key) : key;
      const state = (x: number) => {
        const block = new Uint8Array(64).fill(x);
        k.forEach((b, i) => (block[i] ^= b));
        const h = (alg === "sha1" ? SHA1_H : SHA256_H).slice();
        compress(alg, h, new DataView(block.buffer), 0);
        return h;
      };
      const inner = state(0x36);
      const outer = state(0x5c);
      const run = (start: number[], msg: Uint8Array) => {
        const v = pad(msg, false);
        // uzunlik maydoniga oldingi 64 baytli kalit blokini qo'shamiz
        v.setUint32(v.byteLength - 4, ((msg.length + 64) * 8) >>> 0);
        const h = start.slice();
        for (let off = 0; off < v.byteLength; off += 64) compress(alg, h, v, off);
        return words(h, false);
      };
      return (msg: Uint8Array) => run(outer, run(inner, msg));
    }

    // RFC 8018, 5.2 (PBKDF2)
    function pbkdf2(password: Data, salt: Data, iterations: number, dkLen = 32, alg: Alg = "sha256") {
      const hLen = sha(alg) === "sha1" ? 20 : 32;
      if (!Number.isInteger(iterations) || iterations < 1 || !Number.isInteger(dkLen) || dkLen < 1) fail("hash.pbkdf2", "iterations va dkLen musbat butun son bo'lsin");
      const blocks = Math.ceil(dkLen / hLen);
      if (iterations * blocks > 700_000)
        fail("hash.pbkdf2", `${iterations} iteratsiya brauzer laboratoriyasi uchun ko'p (chegara 700000 ta HMAC). Kichikroq qiymat bilan sinang, narxni PT.password.crackTime bilan hisoblang`);
      const prf = hmacKey(alg, bytes(password));
      const s = bytes(salt);
      const out = new Uint8Array(blocks * hLen);
      for (let i = 1; i <= blocks; i++) {
        const first = new Uint8Array(s.length + 4);
        first.set(s);
        new DataView(first.buffer).setUint32(s.length, i);
        let u = prf(first);
        const t = u.slice();
        for (let j = 1; j < iterations; j++) {
          u = prf(u);
          for (let k = 0; k < hLen; k++) t[k] ^= u[k];
        }
        out.set(t, (i - 1) * hLen);
      }
      return hx(out.subarray(0, dkLen));
    }

    /** NT hash = MD4(UTF-16LE(parol)), tuzsiz (MS-NLMP 3.3.1, NTOWFv1). */
    const nt = (password: string) => {
      const b = new Uint8Array(password.length * 2);
      const v = new DataView(b.buffer);
      for (let i = 0; i < password.length; i++) v.setUint16(i * 2, password.charCodeAt(i), true);
      return hx(md4Raw(b));
    };

    // RFC 4648, 6: Base32 (TOTP sirlari shu ko'rinishda saqlanadi)
    const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
    function base32Decode(s: string) {
      const out: number[] = [];
      let buf = 0;
      let bits = 0;
      for (const ch of s.toUpperCase().replace(/[\s=]/g, "")) {
        const i = B32.indexOf(ch);
        if (i < 0) fail("hash.base32", `noto'g'ri base32 belgisi: ${ch}`);
        buf = ((buf << 5) | i) & 0xfff;
        bits += 5;
        if (bits >= 8) {
          bits -= 8;
          out.push((buf >> bits) & 255);
        }
      }
      return new Uint8Array(out);
    }

    // RFC 4226, 5.3: HOTP (dynamic truncation)
    function hotp(secret: Data, counter: number, digits = 6, alg: Alg = "sha1") {
      const msg = new Uint8Array(8);
      const v = new DataView(msg.buffer);
      v.setUint32(0, Math.floor(counter / 2 ** 32));
      v.setUint32(4, counter >>> 0);
      const mac = hmacKey(sha(alg), bytes(secret))(msg);
      const off = mac[mac.length - 1] & 15;
      const bin = (((mac[off] & 0x7f) << 24) | (mac[off + 1] << 16) | (mac[off + 2] << 8) | mac[off + 3]) >>> 0;
      return String(bin % 10 ** digits).padStart(digits, "0");
    }
    /** RFC 6238: T = floor((unixTime - t0) / step). */
    function totp(secret: Data, unixTime: number, o: { step?: number; digits?: number; alg?: Alg; t0?: number } = {}) {
      return hotp(secret, Math.floor((unixTime - (o.t0 ?? 0)) / (o.step ?? 30)), o.digits ?? 6, o.alg ?? "sha1");
    }

    type HashInfo = {
      candidates: string[];
      ambiguous: boolean;
      salted: boolean | null;
      slow: boolean | null; // parol saqlash uchun ataylab sekinmi
      params: Record<string, string | number>;
      note: string;
    };
    /**
     * Hash satrining formatini tanish va parametrlarini o'qish. Hech narsa hisoblamaydi va "ochmaydi".
     * bcrypt, Argon2, sha512crypt, yescrypt: faqat tanish (laboratoriya ularni hisoblamaydi).
     */
    function identify(str: string): HashInfo {
      const s = str.trim();
      const out = (candidates: string[], salted: boolean | null, slow: boolean | null, params: HashInfo["params"] = {}, note = ""): HashInfo => ({
        candidates,
        ambiguous: candidates.length > 1,
        salted,
        slow,
        params,
        note,
      });
      let m: RegExpExecArray | null;
      if ((m = /^\$(2[abxy])\$(\d\d)\$[./A-Za-z0-9]{53}$/.exec(s)))
        return out(["bcrypt"], true, true, { variant: m[1], cost: +m[2], rounds: 2 ** +m[2] }, "parolning faqat birinchi 72 bayti hisobga olinadi");
      if ((m = /^\$(argon2(?:id|i|d))\$v=(\d+)\$m=(\d+),t=(\d+),p=(\d+)\$[A-Za-z0-9+/]+\$[A-Za-z0-9+/]+$/.exec(s)))
        return out([m[1]], true, true, { v: +m[2], m: +m[3], t: +m[4], p: +m[5] }, "m - xotira (KiB), t - iteratsiya, p - parallellik (RFC 9106)");
      if ((m = /^\$([56])\$(?:rounds=(\d+)\$)?[^$]{1,16}\$[./A-Za-z0-9]+$/.exec(s)))
        return out([m[1] === "6" ? "sha512crypt" : "sha256crypt"], true, true, { rounds: m[2] ? +m[2] : 5000 }, "rounds ko'rsatilmasa 5000 (crypt(5))");
      if (/^\$1\$[^$]{1,8}\$[./A-Za-z0-9]{22}$/.test(s)) return out(["md5crypt"], true, false, { rounds: 1000 }, "eskirgan: tez hisoblanadi");
      if ((m = /^\$y\$([./A-Za-z0-9]+)\$[./A-Za-z0-9]*\$[./A-Za-z0-9]{43}$/.exec(s)))
        return out(["yescrypt"], true, true, { params: m[1] }, "params - yescrypt'ning ixcham kodlangan sozlamasi (j9T - keng tarqalgan standart)");
      if ((m = /^(?:pbkdf2_(sha1|sha256)\$|\$pbkdf2-(sha256|sha512)\$)(\d+)\$[^$]+\$[^$]+$/.exec(s))) {
        const h = m[1] ?? m[2];
        return out([`PBKDF2-HMAC-${h.toUpperCase()}`], true, true, { iterations: +m[3] }, "sekinligi iteratsiya soniga bog'liq");
      }
      if (/^[0-9a-f]{32}$/i.test(s))
        return out(["NT (NTLM)", "MD5", "MD4"], null, false, {}, "32 hex belgi bir nechta algoritmga mos: faqat manba (masalan NTDS yoki ilova bazasi) aniqlik beradi");
      if (/^[0-9a-f]{40}$/i.test(s)) return out(["SHA-1"], null, false, {}, "tez hash: parol saqlashga yaramaydi");
      if (/^[0-9a-f]{64}$/i.test(s)) return out(["SHA-256", "SHA3-256"], null, false, {}, "tez hash: parol saqlashga yaramaydi");
      if (/^[0-9a-f]{128}$/i.test(s)) return out(["SHA-512", "SHA3-512"], null, false, {}, "tez hash: parol saqlashga yaramaydi");
      return out([], null, null, {}, "format tanilmadi");
    }

    const hashNs = {
      /** MD4 (RFC 1320), hex. */
      md4: (d: Data) => hx(md4Raw(bytes(d))),
      /** MD5 (RFC 1321), hex. */
      md5: (d: Data) => hx(md5Raw(bytes(d))),
      /** SHA-1 (FIPS 180-4), hex. */
      sha1: (d: Data) => hx(shaRaw("sha1", bytes(d))),
      /** SHA-256 (FIPS 180-4), hex. */
      sha256: (d: Data) => hx(shaRaw("sha256", bytes(d))),
      nt,
      /** HMAC (RFC 2104), hex. */
      hmac: (alg: Alg, key: Data, msg: Data) => hx(hmacKey(sha(alg), bytes(key))(bytes(msg))),
      /** PBKDF2 (RFC 8018), hex. Argumentlar: parol, tuz, iteratsiya, uzunlik (bayt), "sha256" yoki "sha1". */
      pbkdf2,
      hotp,
      totp,
      /** Base32 (RFC 4648) matnini baytlarga aylantiradi. */
      base32Decode,
      identify,
    };

    // -------------------------------------------------------------- parol: entropiya, siyosat, vaqt
    const length = (pw: string) => Array.from(pw).length; // NIST: har Unicode code point bitta belgi

    /**
     * Nazariy entropiya: uzunlik * log2(alifbo). Bu FAQAT har belgi tasodifiy tanlanganda to'g'ri;
     * odam o'ylagan "Toshkent2026!" uchun haqiqiy qiymat ancha past.
     */
    function entropy(pw: string, o: { charset?: number } = {}) {
      let size = 0;
      if (/[a-z]/.test(pw)) size += 26;
      if (/[A-Z]/.test(pw)) size += 26;
      if (/[0-9]/.test(pw)) size += 10;
      if (/[ -/:-@[-`{-~]/.test(pw)) size += 33; // bosma ASCII belgilar va bo'sh joy
      if (/[^\x00-\x7f]/.test(pw)) size += 100; // ASCII'dan tashqari: modelda shartli 100
      const charset = o.charset ?? size;
      const bits = charset > 1 ? r3(length(pw) * Math.log2(charset)) : 0;
      const pattern = /^[A-Za-z]+\d{1,4}\W?$/.test(pw);
      return {
        length: length(pw),
        charset,
        bits,
        warning: pattern ? "so'z + raqam naqshi: lug'at va qoida bilan bu hisobdan ancha tez topiladi" : "faqat tasodifiy tanlangan parol uchun to'g'ri yuqori chegara",
      };
    }

    // O'quv blocklist (real tizimda sizgan parollarning katta to'plami ishlatiladi).
    const BLOCKLIST = ["password", "password1", "123456", "12345678", "123456789", "qwerty", "qwerty123", "admin", "admin123", "parol", "parol123", "welcome", "welcome1", "letmein", "iloveyou", "toshkent2026!", "avtopark2025", "avtopark2026", "bahor2026", "fleetpanel"];

    type PolicyRules = { mfa?: boolean; minLength?: number; maxLength?: number; blocklist?: string[]; context?: string[] };
    /**
     * Yangi parolni NIST SP 800-63B-4, 3.1.1.2 bo'yicha tekshiradi (https://pages.nist.gov/800-63-4/sp800-63b.html):
     * yagona faktor bo'lsa kamida 15 belgi, MFA ichida kamida 8 (SHALL); maksimum kamida 64 (SHOULD);
     * kompozitsiya qoidalari talab qilinmaydi (SHALL NOT); butun parol blocklist bilan solishtiriladi (SHALL).
     * context - xizmat nomi, username kabi so'zlar (blocklist'ga qo'shiladi).
     */
    function policy(pw: string, rules: PolicyRules = {}) {
      const floor = rules.mfa ? 8 : 15;
      const min = rules.minLength ?? floor;
      const max = rules.maxLength ?? 64;
      const n = length(pw);
      const problems: string[] = [];
      if (n < min) problems.push(`juda qisqa: ${n} belgi, kamida ${min} kerak`);
      if (n > max) problems.push(`juda uzun: ${n} belgi, chegara ${max}`);
      const list = new Set([...(rules.blocklist ?? BLOCKLIST), ...(rules.context ?? [])].map((x) => x.toLowerCase()));
      if (list.has(pw.toLowerCase())) problems.push("blocklist'da: ko'p ishlatiladigan, kutiladigan yoki sizgan parol, boshqasini tanlang");
      return { ok: problems.length === 0, length: n, minLength: min, problems };
    }

    type OrgPolicy = {
      mfa: boolean;
      minLength: number;
      maxLength: number;
      composition: boolean;
      rotationDays: number | null;
      blocklist: boolean;
      hints: boolean;
      securityQuestions: boolean;
      allowPaste: boolean;
      truncate: boolean;
      maxFailedAttempts: number | null;
      salted: boolean;
      hashing: string;
    };
    type Check = { id: string; ok: boolean; level: "SHALL" | "SHOULD"; requirement: string; actual: string };
    /** Tashkilot parol siyosatini NIST SP 800-63B-4 talablari bilan solishtiradi (3.1.1.2 va 3.2.2). */
    function auditPolicy(p: OrgPolicy): Check[] {
      const c = (id: string, ok: boolean, requirement: string, actual: unknown, level: Check["level"] = "SHALL"): Check => ({ id, ok, level, requirement, actual: String(actual) });
      const floor = p.mfa ? 8 : 15;
      return [
        c("min-length", p.minLength >= floor, `minimal uzunlik kamida ${floor} (${p.mfa ? "MFA ichida" : "yagona faktor"})`, p.minLength),
        c("max-length", p.maxLength >= 64, "kamida 64 belgigacha ruxsat", p.maxLength, "SHOULD"),
        c("composition", !p.composition, "belgi turlari aralashmasi talab qilinmasin", p.composition),
        c("rotation", p.rotationDays === null, "davriy almashtirish talab qilinmasin (sizish belgisi bo'lsa majburiy)", p.rotationDays ?? "yo'q"),
        c("blocklist", p.blocklist, "yangi parol blocklist bilan solishtirilsin", p.blocklist),
        c("hints", !p.hints, "autentifikatsiyasiz ko'rinadigan eslatma (hint) bo'lmasin", p.hints),
        c("kba", !p.securityQuestions, "maxfiy savollar (KBA) ishlatilmasin", p.securityQuestions),
        c("paste", p.allowPaste, "password manager va autofill'ga ruxsat", p.allowPaste),
        c("truncate", !p.truncate, "parol to'liq tekshirilsin, kesilmasin", p.truncate),
        c("rate-limit", p.maxFailedAttempts !== null && p.maxFailedAttempts <= 100, "ketma-ket xato urinishlar 100 tadan oshmasin (3.2.2)", p.maxFailedAttempts ?? "cheklanmagan"),
        c("salt", p.salted, "kamida 32 bitli tuz bilan hash", p.salted),
        c("hashing", /argon2|bcrypt|scrypt|pbkdf2|yescrypt|sha512crypt|sha256crypt/i.test(p.hashing), "parol hash sxemasi (cost factor imkon qadar yuqori)", p.hashing),
      ];
    }

    /** Odam o'qiydigan davomiylik. */
    function human(sec: number) {
      const units: [number, string][] = [[31_557_600, "yil"], [86_400, "kun"], [3600, "soat"], [60, "daqiqa"], [1, "soniya"]];
      if (sec < 1) return "1 soniyadan kam";
      const [size, name] = units.find(([s]) => sec >= s)!;
      const x = sec / size;
      return `${x >= 1e6 ? x.toExponential(2) : r3(Math.round(x * 10) / 10)} ${name}`;
    }
    /**
     * Offline taxmin qilish vaqti (hisob, o'lchov emas). hashRate - faraz qilingan hash/soniya (tez hash uchun),
     * cost - bitta taxmin necha marta qimmat (masalan PBKDF2 iteratsiyasi), targets - tuzli akkauntlar soni
     * (tuz bo'lsa har biri alohida ishlanadi; tuzsiz bo'lsa 1).
     */
    function crackTime(o: { keyspace: number | { charset: number; length: number }; hashRate: number; cost?: number; targets?: number }) {
      const keyspace = typeof o.keyspace === "number" ? o.keyspace : o.keyspace.charset ** o.keyspace.length;
      if (!(o.hashRate > 0) || !(keyspace > 0)) fail("password.crackTime", "keyspace va hashRate musbat bo'lishi kerak (hashRate - o'zingizning farazingiz)");
      const worst = (keyspace * (o.cost ?? 1) * (o.targets ?? 1)) / o.hashRate;
      return { keyspace, bits: r3(Math.log2(keyspace)), worstSeconds: worst, averageSeconds: worst / 2, worst: human(worst), average: human(worst / 2) };
    }

    type Lockout = { threshold: number; windowMin: number; durationMin: number };
    type LockState = { count: number; last: number; lockedUntil: number };
    /**
     * AD uslubidagi lockout'ning bitta qadami. threshold - "Account lockout threshold" (0 = bloklanmaydi),
     * windowMin - "Reset account lockout counter after", durationMin - "Account lockout duration".
     * https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/security-policy-settings/account-lockout-policy
     */
    function lockStep(st: LockState, t: number, good: boolean, p: Lockout): "success" | "bad-password" | "locked" | "locks" {
      if (t < st.lockedUntil) return "locked";
      if (st.count && t - st.last >= p.windowMin) st.count = 0;
      if (good) {
        st.count = 0;
        return "success";
      }
      st.count++;
      st.last = t;
      if (p.threshold > 0 && st.count >= p.threshold) {
        st.count = 0;
        // AD: davomiylik 0 = administrator qo'lda ochguncha bloklangan.
        st.lockedUntil = p.durationMin === 0 ? Infinity : t + p.durationMin;
        return "locks";
      }
      return "bad-password";
    }
    /** Lockout simulyatori: urinishlar ro'yxati (t - daqiqa, ok - parol to'g'rimi) bo'yicha har birining natijasi. */
    function lockout(attempts: { t: number; ok?: boolean }[], p: Lockout) {
      const st: LockState = { count: 0, last: 0, lockedUntil: 0 };
      return attempts.map((a) => {
        const result = lockStep(st, a.t, !!a.ok, p);
        return { t: a.t, result, badCount: st.count };
      });
    }

    const passwordNs = { entropy, policy, auditPolicy, crackTime, lockout, lockStep, human, blocklist: BLOCKLIST };
    return { hashNs, passwordNs };
  })();

  PT.hash = hashNs;
  PT.password = {
    entropy: passwordNs.entropy,
    policy: passwordNs.policy,
    auditPolicy: passwordNs.auditPolicy,
    crackTime: passwordNs.crackTime,
    lockout: passwordNs.lockout,
    blocklist: passwordNs.blocklist,
  };

  // ---------------------------------------------------------------- lab.auth: akkauntlar, audit, online urinishlar
  const authInstall = (() => {
    type Store = "ad" | "portal" | "fleetpanel";
    type Service = "ad" | "vpn" | "portal" | "fleetpanel";
    type Mfa = "none" | "sms" | "push" | "push-number" | "totp" | "fido2";
    type Account = { user: string; store: Store; kind: "user" | "service" | "admin" | "customer"; mfa: Mfa; password: string };
    const acc = (store: Store, user: string, password: string, kind: Account["kind"] = "user", mfa: Mfa = "none"): Account => ({ store, user, password, kind, mfa });
    // Hammasi o'ylab topilgan o'quv parollari.
    // Portal akkauntlari 40-web'dagi foydalanuvchilardan alohida (qo'shimcha) mijoz xodimlari.
    const ACCOUNTS: Account[] = [
      acc("ad", "d.rahimov", "Toshkent2026!", "user", "push"),
      acc("ad", "n.yusupova", "Bahor2026"),
      acc("ad", "a.karimov", "yulduzli tunda sokin daryo oqadi", "admin", "totp"),
      acc("ad", "s.tursunov", "s4l0m123", "user", "totp"),
      acc("ad", "m.ergasheva", "Avtopark2025"),
      acc("ad", "b.aliyev", "Bahor2026"),
      acc("ad", "svc_backup", "Backup2024!", "service"),
      acc("ad", "svc_sql", "vT9#qLm2!xWp7$Rk4zNc", "service"),
      acc("ad", "svc_web", "Parol123", "service"),
      acc("portal", "ombor@alfa.example.test", "Mashina2026", "customer"),
      acc("portal", "hisob@alfa.example.test", "tog' havosi toza va salqin", "customer", "totp"),
      acc("portal", "ombor@beta.example.test", "qwerty123", "customer"),
      acc("portal", "hisob@beta.example.test", "Welcome1!", "customer", "sms"),
      acc("fleetpanel", "admin", "fleetpanel", "admin"),
      acc("fleetpanel", "s.tursunov", "s4l0m123", "admin"),
    ];
    // Saqlash usuli: AD - NT hash (tuzsiz), FleetPanel - tuzsiz MD5 (zaif meros), portal - PBKDF2-HMAC-SHA256.
    const PORTAL_ITER = 1000; // modelda ataylab past (tavsiya: 600000, OWASP Password Storage Cheat Sheet)
    const STORE_INFO: Record<Store, { algorithm: string; salted: boolean; cost: number; target: string }> = {
      ad: { algorithm: "NT hash (MD4)", salted: false, cost: 1, target: `ad:${ORG.adDomain}` },
      portal: { algorithm: `PBKDF2-HMAC-SHA256, ${PORTAL_ITER} iteratsiya`, salted: true, cost: PORTAL_ITER, target: "api.avtopark.test" },
      fleetpanel: { algorithm: "MD5", salted: false, cost: 1, target: "dev-panel.avtopark.test" },
    };
    const SERVICES: Record<Service, { store: Store; target: string; host: string; lockout: { threshold: number; windowMin: number; durationMin: number }; perMinute: number }> = {
      ad: { store: "ad", target: `ad:${ORG.adDomain}`, host: "dc01.corp.avtopark.test", lockout: { threshold: 5, windowMin: 30, durationMin: 30 }, perMinute: 0 },
      vpn: { store: "ad", target: "vpn.avtopark.test", host: "vpn.avtopark.test", lockout: { threshold: 5, windowMin: 30, durationMin: 30 }, perMinute: 0 },
      portal: { store: "portal", target: "api.avtopark.test", host: "api.avtopark.test", lockout: { threshold: 0, windowMin: 0, durationMin: 0 }, perMinute: 0 },
      fleetpanel: { store: "fleetpanel", target: "dev-panel.avtopark.test", host: "dev-panel.avtopark.test", lockout: { threshold: 0, windowMin: 0, durationMin: 0 }, perMinute: 0 },
    };

    // O'quv lug'ati: kichik va ataylab shu dunyoga moslangan.
    const WORDLIST = ("password parol admin qwerty welcome letmein salom olma anor bahor yoz kuz qish toshkent samarqand buxoro xiva avtopark mashina yuk haydovchi " +
      "yol dispetcher ombor hisob moliya backup server sql web root test demo user login secret iloveyou monkey dragon sunshine football " +
      "fleet fleetpanel gps tracker navoiy andijon namangan fargona nukus termiz jizzax qarshi guliston oltin kumush quyosh yulduz oy").split(" ");

    const LEET: Record<string, string> = { a: "4", e: "3", i: "1", o: "0", s: "5" };
    const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);
    const YEARS = ["2023", "2024", "2025", "2026"];
    // Har qoida bitta so'zdan variantlar ro'yxatini beradi; "+" bilan zanjir qilinadi (capitalize+year+bang).
    const RULES: Record<string, (w: string) => string[]> = {
      asis: (w) => [w],
      capitalize: (w) => [cap(w)],
      upper: (w) => [w.toUpperCase()],
      leet: (w) => [w.replace(/[aeio]/g, (c) => LEET[c]), w.replace(/[aeios]/g, (c) => LEET[c])],
      year: (w) => YEARS.map((y) => w + y),
      digits: (w) => [`${w}1`, `${w}12`, `${w}123`],
      bang: (w) => [`${w}!`],
    };
    const DEFAULT_RULES = ["asis", "capitalize", "digits", "leet+digits", "capitalize+digits", "year", "capitalize+year", "capitalize+bang", "capitalize+digits+bang", "capitalize+year+bang"];
    function applyRule(rule: string, word: string): string[] {
      return rule.split("+").reduce(
        (list, name) => {
          const f = RULES[name];
          if (!f) return fail("auth.audit", `noma'lum qoida "${name}" (mavjud: ${Object.keys(RULES).join(", ")})`);
          return list.flatMap(f);
        },
        [word],
      );
    }

    type Finding = {
      id: string;
      title: string;
      severity: "critical" | "high" | "medium" | "low" | "info";
      asset: string;
      category: string;
      evidence: string[];
      impact: string;
      recommendation: string;
      attack?: string[];
      refs?: string[];
    };
    const REF_NIST = "NIST SP 800-63B-4";

    type AuditRule = string | { name: string; fn: (word: string) => string[] };
    type AuditOpts = { store?: Store | "all"; wordlist?: string[]; rules?: AuditRule[]; hashRate?: number; reveal?: boolean };
    type Status = "success" | "bad-password" | "unknown-user" | "locked" | "rate-limited" | "mfa-required" | "mfa-failed";
    type LoginOpts = { src?: string; code?: string; protocol?: "kerberos" | "ntlm" };

    const METHODS: { id: Mfa | "password-only" | "smartcard" | "email-otp"; name: string; phishingResistant: boolean; restricted: boolean; allowed: boolean; note: string }[] = [
      { id: "password-only", name: "faqat parol", phishingResistant: false, restricted: false, allowed: true, note: "bitta faktor (AAL1)" },
      { id: "sms", name: "SMS yoki ovozli kod (PSTN)", phishingResistant: false, restricted: true, allowed: true, note: "restricted authenticator (3.2.9): muqobil usul taklif qilinishi shart" },
      { id: "email-otp", name: "email orqali kod", phishingResistant: false, restricted: false, allowed: false, note: "out-of-band uchun email ishlatilmaydi (3.1.3)" },
      { id: "push", name: "push: faqat 'Tasdiqlash' tugmasi", phishingResistant: false, restricted: false, allowed: false, note: "sirni ko'chirmasdan tasdiqlash qabul qilinmaydi (3.1.3); push charchog'i (T1621)" },
      { id: "push-number", name: "push + raqam kiritish", phishingResistant: false, restricted: false, allowed: true, note: "tasodifiy bosishni kamaytiradi, lekin phishing'ga chidamli emas" },
      { id: "totp", name: "TOTP ilova yoki apparat OTP (RFC 6238)", phishingResistant: false, restricted: false, allowed: true, note: "qo'lda kiritiladigan kod vositachi saytga berilishi mumkin (3.2.5)" },
      { id: "fido2", name: "FIDO2/WebAuthn passkey yoki xavfsizlik kaliti", phishingResistant: true, restricted: false, allowed: true, note: "verifier name binding: kalit faqat o'z domeniga javob beradi" },
      { id: "smartcard", name: "smart-karta (PIV), client TLS", phishingResistant: true, restricted: false, allowed: true, note: "channel binding" },
    ];

    return (lab: Lab) => {
      const accounts = ACCOUNTS.map((a) => ({ ...a }));
      const services = clone(SERVICES);
      const lockState = new Map<string, { count: number; last: number; lockedUntil: number }>();
      const rate = new Map<string, number[]>();
      const usedCodes = new Set<string>();
      const found = new Map<string, Finding>();
      const add = (f: Omit<Finding, "id"> & { key: string }) => {
        const { key, ...rest } = f;
        // Takroriy tekshiruv dalilni almashtirmaydi, to'ldiradi (bir obyekt bo'yicha oxirgisi qoladi).
        const old = found.get(key);
        const ev = new Map([...(old?.evidence ?? []), ...rest.evidence].map((e) => [e.split(": ")[0], e]));
        const order = ["info", "low", "medium", "high", "critical"];
        const severity = old && order.indexOf(old.severity) > order.indexOf(rest.severity) ? old.severity : rest.severity;
        found.set(key, { ...rest, severity, evidence: [...ev.values()], id: old?.id ?? `AUTH-${String(found.size + 1).padStart(2, "0")}` });
      };
      // Tashkilotning hozirgi (o'quv) parol siyosati.
      const orgPolicy = {
        mfa: false,
        minLength: 8,
        maxLength: 127,
        composition: true,
        rotationDays: 90 as number | null,
        blocklist: false,
        hints: false,
        securityQuestions: false,
        allowPaste: true,
        truncate: false,
        maxFailedAttempts: 5 as number | null,
        salted: false,
        hashing: "NT hash (MD4)",
      };

      const svc = (s: Service) => services[s] ?? fail("auth", `noma'lum xizmat "${s}" (${Object.keys(services).join(", ")})`);
      const find = (store: Store, user: string) => accounts.find((a) => a.store === store && a.user === user.toLowerCase());
      const saltOf = (a: Account) => hashNs.sha256(`salt:${a.store}:${a.user}`).slice(0, 16);
      const unix = () => (lab.eng.now - 300) * 60; // laboratoriya vaqti UTC+5
      // Har akkauntga alohida o'quv siri: SHA-256("totp:store:user") ning birinchi 20 bayti.
      const codeFor = (a: Account) => {
        const secret = Uint8Array.from(hashNs.sha256(`totp:${a.store}:${a.user}`).slice(0, 40).match(/../g)!, (h) => parseInt(h, 16));
        return hashNs.totp(secret, unix());
      };

      /** Bitta online urinish (authorize tashqarida qilinadi). */
      function attempt(service: Service, user: string, password: string, o: LoginOpts) {
        const s = svc(service);
        const src = o.src ?? "10.20.99.5";
        const u = user.toLowerCase();
        const a = find(s.store, u);
        lab.eng.advance(0.02);
        const t = lab.eng.now;
        let status: Status;
        let justLocked = false;
        const key = `${s.store}:${u}`;
        const recent = (rate.get(`${service}:${src}`) ?? []).filter((x) => t - x < 1);
        if (s.perMinute > 0 && recent.length >= s.perMinute) status = "rate-limited";
        else {
          rate.set(`${service}:${src}`, [...recent, t]);
          if (!a) status = "unknown-user";
          else {
            const st = lockState.get(key) ?? { count: 0, last: 0, lockedUntil: 0 };
            lockState.set(key, st);
            const good = a.password === password;
            const step = passwordNs.lockStep(st, t, good, s.lockout);
            justLocked = step === "locks";
            status = step === "locks" ? "bad-password" : step;
            if (status === "success" && a.mfa !== "none") {
              if (!o.code) status = "mfa-required";
              // NIST: OTP amal qilish muddatida faqat bir marta qabul qilinadi.
              else if (o.code !== codeFor(a) || usedCodes.has(`${key}:${o.code}`)) status = "mfa-failed";
              else usedCodes.add(`${key}:${o.code}`);
            }
          }
        }
        const ev = (source: string, kind: string, data: Record<string, unknown>) => lab.eng.emit({ source, kind, host: s.host, src, dst: s.host, data: { user: u, service, ...data } });
        const passwordOk = status === "success" || status === "mfa-required" || status === "mfa-failed";
        if (s.store === "ad") {
          // Event ID va NTSTATUS kodlari: learn.microsoft.com "4625", "4771", "4776", "4740" audit hodisalari.
          const nt = status === "unknown-user" ? "0xC0000064" : status === "locked" ? "0xC0000234" : "0xC000006A";
          const kerberos = (o.protocol ?? "ntlm") === "kerberos" && service === "ad";
          const dc = (eventId: number, data: Record<string, unknown>) =>
            lab.eng.emit({ source: "dc", kind: passwordOk ? "logon" : "logon-failure", host: "dc01.corp.avtopark.test", src, dst: s.host, data: { eventId, TargetUserName: u, user: u, service, ...data } });
          if (passwordOk) dc(4624, { LogonType: 3, IpAddress: src });
          else if (kerberos && status !== "unknown-user") dc(4771, { Status: status === "locked" ? "0x12" : "0x18", IpAddress: src, ServiceName: "krbtgt/CORP.AVTOPARK.TEST" });
          else if (kerberos) dc(4768, { Status: "0x6", IpAddress: src });
          else {
            dc(4776, { Workstation: src, Status: nt });
            dc(4625, { LogonType: 3, IpAddress: src, Status: status === "locked" ? "0xC0000234" : "0xC000006D", SubStatus: nt });
          }
          if (justLocked) lab.eng.emit({ source: "dc", kind: "lockout", host: "dc01.corp.avtopark.test", src, data: { eventId: 4740, TargetUserName: u, user: u, TargetDomainName: src } });
          if (service === "vpn") ev("auth", passwordOk ? "login" : "login-failure", { result: status });
        } else {
          const http = status === "success" ? 200 : status === "rate-limited" ? 429 : 401;
          ev("web", "login", { method: "POST", path: "/api/v1/auth/login", status: http });
          ev("auth", passwordOk ? "login" : "login-failure", { result: status });
        }
        // Mijozga ko'rinadigan javob foydalanuvchi mavjudligini oshkor qilmaydi.
        const message = status === "success" ? "kirildi" : status === "mfa-required" ? "ikkinchi faktor kerak" : status === "mfa-failed" ? "kod noto'g'ri" : status === "rate-limited" ? "juda ko'p urinish" : "login yoki parol noto'g'ri";
        return { ok: status === "success", status, locked: justLocked || status === "locked", message };
      }

      function statsOf(results: { user: string; status: Status; locked: boolean }[]) {
        const count = (s: Status) => results.filter((r) => r.status === s).length;
        return {
          attempts: results.length,
          passwordValid: results.filter((r) => ["success", "mfa-required"].includes(r.status)).map((r) => r.user),
          successes: results.filter((r) => r.status === "success").map((r) => r.user),
          failures: count("bad-password") + count("unknown-user"),
          rateLimited: count("rate-limited"),
          lockedOut: results.filter((r) => r.locked).map((r) => r.user),
        };
      }

      /** Bir nechta urinishni bajaradi; birinchi bloklangan akkauntda to'xtaydi (mijoz ishiga zarar bermaslik). */
      function campaign(service: Service, pairs: { user: string; password: string }[], o: LoginOpts & { stopOnLockout?: boolean }, note: string) {
        if (pairs.length > 100) fail("auth", "laboratoriyada bir martada ko'pi bilan 100 urinish");
        lab.eng.authorize("auth", svc(service).target, note);
        const results: { user: string; status: Status; locked: boolean }[] = [];
        let stopped = false;
        for (const p of pairs) {
          const r = attempt(service, p.user, p.password, o);
          results.push({ user: p.user, status: r.status, locked: r.locked });
          if (r.locked && (o.stopOnLockout ?? true)) {
            stopped = true;
            break;
          }
        }
        const stats = statsOf(results);
        if (stats.passwordValid.length)
          add({
            key: `online:${service}:${note}`,
            title: `Online urinish bilan parol tasdiqlandi (${note})`,
            severity: "high",
            asset: svc(service).target,
            category: "authentication",
            evidence: [`${stats.attempts} urinish, to'g'ri parol: ${stats.passwordValid.join(", ")}`],
            impact: "Tashqi urinish bilan akkauntga kirish mumkin",
            recommendation: "Blocklist, MFA (imkon bo'lsa FIDO2), urinishlarni cheklash va spraying/stuffing aniqlash qoidasi",
            attack: [note === "stuffing" ? "T1110.004" : "T1110.003", "T1078"],
            refs: [REF_NIST],
          });
        if (!svc(service).lockout.threshold && !svc(service).perMinute && stats.failures >= 5)
          add({
            key: `nolimit:${service}`,
            title: `${service}: login urinishlari cheklanmagan`,
            severity: "high",
            asset: svc(service).target,
            category: "authentication",
            evidence: [`${stats.failures} ta ketma-ket xato urinishdan keyin ham cheklov yo'q`],
            impact: "Parolni online taxmin qilish to'xtatilmaydi",
            recommendation: "Rate limit va ketma-ket xato urinishlarga chegara (NIST: 100 tadan oshmasin)",
            attack: ["T1110.001"],
            refs: [`${REF_NIST}, 3.2.2`],
          });
        return { ...stats, stopped, results };
      }

      lab.auth = {
        /** Akkauntlar inventari (parolsiz): store "ad" | "portal" | "fleetpanel". */
        accounts(store?: Store) {
          return accounts.filter((a) => !store || a.store === store).map((a) => ({ user: a.user, store: a.store, kind: a.kind, mfa: a.mfa }));
        },
        /** Store'dagi foydalanuvchi nomlari. */
        users(store: Store = "ad") {
          return accounts.filter((a) => a.store === store).map((a) => a.user);
        },
        wordlist: () => WORDLIST.slice(),
        rules: () => Object.keys(RULES),
        /** Bitta qoidani so'zga qo'llaydi: applyRule("capitalize+year", "bahor"). */
        applyRule,
        /** Auditga mijoz bergan hash eksporti (o'quv hash'lari). */
        dump(store: Store = "ad") {
          const info = STORE_INFO[store] ?? fail("auth.dump", `noma'lum store: ${store}`);
          lab.eng.authorize("auth", info.target, `${store} hash eksporti (mijoz bergan)`);
          return accounts
            .filter((a) => a.store === store)
            .map((a) => {
              if (store === "ad") return { user: a.user, hash: hashNs.nt(a.password), salt: "", iterations: 0 };
              if (store === "fleetpanel") return { user: a.user, hash: hashNs.md5(a.password), salt: "", iterations: 0 };
              const salt = saltOf(a);
              return { user: a.user, hash: hashNs.pbkdf2(a.password, salt, PORTAL_ITER), salt, iterations: PORTAL_ITER };
            });
        },
        /**
         * Lug'at + qoida auditi (offline). Model matnni solishtiradi (natija hash solishtirish bilan bir xil),
         * hash hisoblari soni va vaqti esa analitik: tuzsiz store'da har nomzod bir marta, tuzlida har akkauntga alohida.
         * rules: "capitalize+year" kabi nomlar yoki { name, fn } (o'z qoidangiz). hashRate berilsa vaqt hisoblanadi.
         */
        audit(o: AuditOpts = {}) {
          const stores: Store[] = o.store === "all" ? ["ad", "portal", "fleetpanel"] : [o.store ?? "ad"];
          const list = o.wordlist ?? WORDLIST;
          if (list.length > 200) fail("auth.audit", "o'quv lug'ati 200 so'zdan oshmasin");
          const rules = o.rules ?? DEFAULT_RULES;
          const candidates = new Map<string, { word: string; rule: string; n: number }>();
          for (const rule of rules) {
            for (const word of list) {
              const name = typeof rule === "string" ? rule : rule.name;
              for (const c of typeof rule === "string" ? applyRule(rule, word) : rule.fn(word)) {
                if (!candidates.has(c)) candidates.set(c, { word, rule: name, n: candidates.size + 1 });
                if (candidates.size > 20_000) fail("auth.audit", "nomzodlar 20000 dan oshdi: lug'at yoki qoidalarni qisqartiring");
              }
            }
          }
          const found_: { user: string; store: Store; kind: string; mfa: Mfa; password: string; word: string; rule: string; guess: number }[] = [];
          const notFound: { user: string; store: Store }[] = [];
          const mask = (p: string) => (o.reveal ? p : p.slice(0, 1) + "*".repeat(Math.max(0, p.length - 2)) + p.slice(-1));
          let hashOps = 0;
          let seconds = 0;
          const reuse: { users: string[]; how: string }[] = [];
          const same = new Map<string, string[]>();
          const lengths: Record<string, number> = {};
          let total = 0;
          for (const store of stores) {
            const info = STORE_INFO[store];
            lab.eng.authorize("auth", info.target, `${store} offline parol auditi`);
            const group = accounts.filter((a) => a.store === store);
            total += group.length;
            const ops = candidates.size * (info.salted ? group.length : 1) * info.cost;
            hashOps += ops;
            if (o.hashRate) seconds += passwordNs.crackTime({ keyspace: ops, hashRate: o.hashRate }).worstSeconds;
            // Tuzsiz store'da bir xil hash = bir xil parol: lug'atsiz ham ko'rinadi.
            if (!info.salted) {
              const byPw = new Map<string, string[]>();
              for (const a of group) byPw.set(a.password, [...(byPw.get(a.password) ?? []), a.user]);
              for (const users of byPw.values()) if (users.length > 1) reuse.push({ users: users.map((u) => `${store}:${u}`), how: "bir xil tuzsiz hash" });
            }
            for (const a of group) {
              const c = candidates.get(a.password);
              if (!c) {
                notFound.push({ user: a.user, store });
                continue;
              }
              found_.push({ user: a.user, store, kind: a.kind, mfa: a.mfa, password: mask(a.password), word: o.reveal ? c.word : "***", rule: c.rule, guess: c.n });
              same.set(a.password, [...(same.get(a.password) ?? []), `${store}:${a.user}`]);
              const len = Array.from(a.password).length;
              const bucket = len < 8 ? "<8" : len < 12 ? "8-11" : len < 15 ? "12-14" : "15+";
              lengths[bucket] = (lengths[bucket] ?? 0) + 1;
            }
          }
          for (const users of same.values())
            if (users.length > 1 && !reuse.some((r) => users.every((u) => r.users.includes(u)))) reuse.push({ users, how: "topilgan parollar bir xil" });
          const stats = {
            total,
            cracked: found_.length,
            percent: total ? Math.round((found_.length / total) * 100) : 0,
            candidates: candidates.size,
            hashOps,
            seconds: o.hashRate ? seconds : null,
            time: o.hashRate ? passwordNs.human(seconds) : "hashRate berilmagan",
            lengthOfCracked: lengths,
          };
          for (const store of stores) {
            const weak = found_.filter((f) => f.store === store);
            const info = STORE_INFO[store];
            if (weak.length)
              add({
                key: `weak:${store}`,
                title: `${store}: lug'at va qoida bilan topiladigan parollar`,
                severity: weak.some((w) => w.kind === "admin" || w.kind === "service") ? "high" : "medium",
                asset: info.target,
                category: "password",
                evidence: weak.map((w) => `${w.user} (${w.kind}): qoida ${w.rule}, ${w.guess}-nomzod`),
                impact: "Hash bazasi sizsa, bu akkauntlar tez ochiladi",
                recommendation: "Uzunlik (yagona faktorda 15+), blocklist, password manager, service akkauntlar uchun gMSA yoki uzun tasodifiy parol",
                attack: ["T1110.002"],
                refs: [`${REF_NIST}, 3.1.1.2`],
              });
            if (info.cost < 600_000)
              add({
                key: `storage:${store}`,
                title: `${store}: parol saqlash sxemasi zaif (${info.algorithm})`,
                severity: store === "ad" ? "medium" : "high",
                asset: info.target,
                category: "password-storage",
                evidence: [`algoritm: ${info.algorithm}; tuz: ${info.salted ? "bor" : "yo'q"}`],
                impact: "Offline taxmin qilish arzon",
                recommendation: store === "ad" ? "NT hash formatini o'zgartirib bo'lmaydi: uzun parol, NTDS himoyasi (Tier 0), Credential Guard" : "Argon2id (19 MiB, t=2, p=1) yoki PBKDF2-HMAC-SHA256 600000+, har akkauntga alohida tuz",
                refs: ["OWASP Password Storage Cheat Sheet", `${REF_NIST}, 3.1.1.2`],
              });
          }
          if (reuse.length)
            add({
              key: "reuse",
              title: "Takroriy parollar",
              severity: "medium",
              asset: [...new Set(reuse.flatMap((r) => r.users.map((u) => STORE_INFO[u.split(":")[0] as Store].target)))].join(", "),
              category: "password",
              evidence: reuse.map((r) => `${r.users.join(", ")}: ${r.how}`),
              impact: "Bitta akkaunt ochilsa, boshqalari ham ochiladi",
              recommendation: "Har tizimga alohida parol (password manager), SSO, blocklist",
              attack: ["T1078"],
            });
          return {
            found: found_,
            notFound,
            reuse,
            stats,
            print() {
              table(found_, ["store", "user", "kind", "mfa", "password", "rule", "guess"]);
              console.log(`Topildi: ${stats.cracked}/${stats.total} (${stats.percent}%), nomzodlar: ${stats.candidates}, hash hisoblari: ${hashOps}, vaqt (faraz): ${stats.time}`);
              for (const r of reuse) console.log(`Takroriy: ${r.users.join(", ")} (${r.how})`);
            },
          };
        },
        /** Vendor standart paroli tekshiruvi (bitta urinish, hujjatdagi qiymat bilan). Faqat FleetPanel (o'ylab topilgan). */
        checkDefaults(service: Service = "fleetpanel") {
          const s = svc(service);
          lab.eng.authorize("auth", s.target, "standart parol tekshiruvi");
          const documented = service === "fleetpanel" ? [{ user: "admin", password: "fleetpanel" }] : [];
          const hits = documented.filter((d) => ["success", "mfa-required"].includes(attempt(service, d.user, d.password, {}).status)).map((d) => d.user);
          if (hits.length)
            add({
              key: `default:${service}`,
              title: `${service}: vendor standart paroli o'zgartirilmagan`,
              severity: "critical",
              asset: s.target,
              category: "default-credentials",
              evidence: [`hujjatdagi standart parol bilan kirildi: ${hits.join(", ")}`],
              impact: "Admin panelga istalgan odam kira oladi",
              recommendation: "Parolni almashtirish, birinchi kirishda majburiy o'zgartirish, panelni internetdan yopish",
              attack: ["T1078.001"],
            });
          return { service, tested: documented.length, vulnerable: hits };
        },
        /** Bitta online urinish. service: "ad" | "vpn" | "portal" | "fleetpanel". */
        login(service: Service, user: string, password: string, o: LoginOpts = {}) {
          lab.eng.authorize("auth", svc(service).target, `login ${user}`);
          return attempt(service, user, password, o);
        },
        /** Password spraying: bitta parol, ko'p akkaunt. Bloklanish bo'lsa to'xtaydi. Natija - statistika. */
        spray(users: string[], password: string, o: LoginOpts & { service?: Service; stopOnLockout?: boolean } = {}) {
          return campaign(o.service ?? "ad", users.map((user) => ({ user, password })), o, "spraying");
        },
        /** Credential stuffing: boshqa joydan sizgan juftliklar (o'quv). */
        stuffing(pairs: { user: string; password: string }[], o: LoginOpts & { service?: Service; stopOnLockout?: boolean } = {}) {
          return campaign(o.service ?? "portal", pairs, o, "stuffing");
        },
        /** O'ylab topilgan "uchinchi tomon sizishi" namunasi (stuffing mashqi uchun). */
        breachSample() {
          return [
            { user: "ombor@alfa.example.test", password: "Mashina2026" },
            { user: "hisob@alfa.example.test", password: "alfa2023" },
            { user: "ombor@beta.example.test", password: "qwerty123" },
            { user: "hisob@beta.example.test", password: "beta1990" },
            { user: "user@gamma.example.test", password: "sunshine" },
            { user: "user@delta.example.test", password: "monkey12" },
          ];
        },
        /** Xizmatning lockout va rate limit sozlamasi. */
        policy(service: Service) {
          const s = svc(service);
          return { ...s.lockout, perMinute: s.perMinute };
        },
        /** Himoyachi tajribasi: sozlamani o'zgartirish. perMinute - bir manbadan daqiqasiga urinish (0 = cheklovsiz). */
        setPolicy(service: Service, p: { threshold?: number; windowMin?: number; durationMin?: number; perMinute?: number }) {
          const s = svc(service);
          const { perMinute, ...lock } = p;
          Object.assign(s.lockout, lock);
          if (perMinute !== undefined) s.perMinute = perMinute;
          return { ...s.lockout, perMinute: s.perMinute };
        },
        /** Tashkilotning hozirgi parol siyosati (o'quv). */
        orgPolicy: () => ({ ...orgPolicy }),
        /** Siyosatni NIST SP 800-63B-4 bilan solishtiradi (default: orgPolicy) va topilma qo'shadi. */
        policyAudit(p = orgPolicy) {
          const checks = passwordNs.auditPolicy(p);
          const bad = checks.filter((c) => !c.ok);
          if (bad.length)
            add({
              key: "policy",
              title: "Parol siyosati NIST SP 800-63B-4 talablariga mos emas",
              severity: "medium",
              asset: `ad:${ORG.adDomain}`,
              category: "password-policy",
              evidence: bad.map((c) => `${c.id} (${c.level}): ${c.requirement}; hozir: ${c.actual}`),
              impact: "Zaif va taxmin qilinadigan parollar ko'payadi",
              recommendation: "Siyosatni NIST talablariga moslash",
              refs: [`${REF_NIST}, 3.1.1.2`],
            });
          return checks;
        },
        /**
         * Aniqlash qoidasi namunasi (telemetriya ustida): bir manbadan windowMin daqiqada minUsers ta turli
         * akkauntda xato (spraying yoki stuffing) yoki bitta akkauntda minFailures ta xato (brute force).
         */
        detect(o: { windowMin?: number; minUsers?: number; minFailures?: number } = {}) {
          const win = o.windowMin ?? 10;
          const minUsers = o.minUsers ?? 5;
          const minFail = o.minFailures ?? 10;
          // Bitta urinish bitta marta sanaladi: AD uchun 4625/4771/4768 (0x6), web uchun 401/429.
          const fails = lab.eng.telemetry
            .filter((e) => (e.source === "dc" && ([4625, 4771].includes(e.data.eventId as number) || (e.data.eventId === 4768 && e.data.Status === "0x6"))) || (e.source === "web" && e.kind === "login" && (e.data.status === 401 || e.data.status === 429)))
            .map((e) => ({ t: e.t, src: e.src ?? "?", user: String(e.data.user), source: e.source }));
          const alerts: { rule: string; key: string; count: number; users: number; time: string; attack: string }[] = [];
          const scan = (keyOf: (f: (typeof fails)[number]) => string, test: (n: number, users: number) => boolean, rule: (f: (typeof fails)[number]) => [string, string]) => {
            const groups = new Map<string, typeof fails>();
            for (const f of fails) groups.set(keyOf(f), [...(groups.get(keyOf(f)) ?? []), f]);
            for (const [key, list] of groups) {
              let from = 0;
              for (let i = 0; i < list.length; i++) {
                while (list[i].t - list[from].t > win) from++;
                const slice = list.slice(from, i + 1);
                const users = new Set(slice.map((x) => x.user)).size;
                if (test(slice.length, users)) {
                  const [name, attack] = rule(list[i]);
                  alerts.push({ rule: name, key, count: slice.length, users, time: fmtTime(list[i].t), attack });
                  break;
                }
              }
            }
          };
          scan((f) => `${f.source === "web" ? "web" : "ad"} ${f.src}`, (_, u) => u >= minUsers, (f) => (f.source === "web" ? ["bir manbadan ko'p akkaunt (stuffing/spraying)", "T1110.004"] : ["password spraying", "T1110.003"]));
          scan((f) => f.user, (n) => n >= minFail, () => ["bitta akkauntga brute force", "T1110.001"]);
          return alerts;
        },
        /** Joriy TOTP kodi: modelda foydalanuvchi telefonidagi ilova. */
        totpCode(user: string, store: Store = "ad") {
          const a = find(store, user);
          if (!a || a.mfa !== "totp") return fail("auth.totpCode", `${store}:${user} TOTP ishlatmaydi`);
          return codeFor(a);
        },
        /** MFA usullari va ularning xossalari (NIST SP 800-63B-4: 3.1.3, 3.2.5, 3.2.9). */
        mfaMethods: () => METHODS.map((m) => ({ ...m })),
        /** Akkauntlar bo'yicha MFA holati va topilmalar. */
        mfaAudit() {
          const rows = accounts
            .filter((a) => a.kind !== "service")
            .map((a) => {
              const m = METHODS.find((x) => x.id === (a.mfa === "none" ? "password-only" : a.mfa))!;
              return { user: a.user, store: a.store, kind: a.kind, mfa: a.mfa, phishingResistant: m.phishingResistant, restricted: m.restricted, allowed: m.allowed };
            });
          const group = (key: string, list: typeof rows, f: Pick<Finding, "title" | "severity" | "recommendation"> & { attack?: string[] }) => {
            if (list.length)
              add({ key, ...f, asset: `ad:${ORG.adDomain}, api.avtopark.test, dev-panel.avtopark.test`, category: "mfa", evidence: list.map((r) => `${r.store}:${r.user} (${r.mfa})`), impact: "Parol qo'lga tushsa akkaunt himoyasiz qoladi", refs: [REF_NIST] });
          };
          group("mfa:admin", rows.filter((r) => r.kind === "admin" && !r.phishingResistant), { title: "Admin akkauntlarda phishing-resistant MFA yo'q", severity: "high", recommendation: "Adminlarga FIDO2 yoki smart-karta", attack: ["T1078"] });
          group("mfa:none", rows.filter((r) => r.mfa === "none"), { title: "MFA yoqilmagan akkauntlar", severity: "medium", recommendation: "Barcha odam akkauntlariga MFA", attack: ["T1078"] });
          group("mfa:weak", rows.filter((r) => r.restricted || !r.allowed), { title: "Zaif MFA usullari (SMS, tasdiqlash tugmali push)", severity: "low", recommendation: "TOTP yoki raqam kiritishli push, yakunda FIDO2", attack: ["T1621"] });
          return rows;
        },
        /** Shu paytgacha bajarilgan audit va tekshiruvlardan yig'ilgan topilmalar. */
        findings: (): Finding[] => Array.from(found.values()),
      };
    };
  })();
  INSTALL.push(authInstall);

  // ================================================================ 60-ad.ts
  // 7-modul (darslar 55-64): o'quv Active Directory domeni corp.avtopark.test.
  // Hammasi xotiradagi o'ylab topilgan model. Kerberos va NTLM xabarlari RAMZIY o'quv obyektlari: maydon nomlari haqiqiy
  // standartdan, lekin bayt, kalit, ticket yoki hash yo'q va ulardan foydalanib bo'lmaydi.
  //
  // Asosiy foydalanish:
  //   const lab = pt.lab();
  //   lab.ad.ldap("(servicePrincipalName=*)", ["sAMAccountName", "servicePrincipalName"]); // katalog so'rovi
  //   lab.ad.graph().shortestPath("m.ergasheva", "Domain Admins");                         // imtiyoz yo'li
  //   lab.ad.audit();                                                                      // xavfli sozlamalar
  //   lab.ad.fix({ from: "IT Helpdesk", rel: "GenericAll", to: "Server Admins" });         // himoyachi tuzatishi
  //   lab.eng.events({ source: "dc" });                                                    // himoyachi ko'radigan iz
  //
  // Manbalar:
  //   userAccountControl: https://learn.microsoft.com/troubleshoot/windows-server/active-directory/useraccountcontrol-manipulate-account-properties
  //   SID/RID: https://learn.microsoft.com/windows-server/identity/ad-ds/manage/understand-security-identifiers
  //   Event maydonlari: https://learn.microsoft.com/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/ (event-4624, 4625, 4662, 4732, 4768, 4769, 4771, 4776, 5136)
  //   Kerberos: RFC 4120 (maydon nomlari; msg-type, pa-data va key usage qiymatlari MIT krb5.hin bilan solishtirilgan)
  //   NTLM: MS-NLMP (CHALLENGE_MESSAGE, AUTHENTICATE_MESSAGE); etype bitlari: MS-KILE "Supported Encryption Types Bit Flags"
  //   Extended right GUID'lari: MS AD Schema (User-Force-Change-Password, DS-Replication-Get-Changes, -All)

  // ---------------------------------------------------------------- Kerberos (sof, ramziy)
  const kerberos = (() => {
    /** Encryption type raqamlari (RFC 3962, RFC 4757). */
    const ETYPES: Record<number, string> = { 17: "aes128-cts-hmac-sha1-96", 18: "aes256-cts-hmac-sha1-96", 23: "rc4-hmac" };
    type KMsg = {
      n: number;
      msg: "AS-REQ" | "AS-REP" | "TGS-REQ" | "TGS-REP" | "AP-REQ" | "AP-REP" | "KRB-ERROR";
      from: string;
      to: string;
      fields: Record<string, unknown>;
      encrypted: { part: string; key: string; keyUsage: number }[];
      note: string;
    };
    type FlowOpts = {
      user: string;
      service: string; // SPN: "cifs/fs01.corp.avtopark.test"
      realm?: string;
      etype?: 17 | 18 | 23; // service ticket shifrlash turi (xizmat akkauntiga bog'liq)
      preauth?: boolean; // false = akkauntda DONT_REQ_PREAUTH
      mutual?: boolean; // AP-REP qaytsinmi
    };

    /** AS, TGS va AP almashinuvlarining ramziy ketma-ketligi: kim kimga nima yuboradi va nima qaysi kalit bilan shifrlanadi. */
    function flow(o: FlowOpts): { steps: KMsg[]; print: () => void } {
      if (!o?.user || !o?.service) fail("kerberos.flow", "user va service (SPN) kerak");
      const realm = (o.realm ?? ORG.adDomain).toUpperCase();
      const etype = o.etype ?? 18;
      if (!ETYPES[etype]) fail("kerberos.flow", `etype 17, 18 yoki 23 bo'lishi kerak: ${etype}`);
      const preauth = o.preauth ?? true;
      const cname = o.user;
      const tgs = `krbtgt/${realm}`;
      const sname = o.service;
      const steps: KMsg[] = [];
      const add = (m: Omit<KMsg, "n">) => steps.push({ n: steps.length + 1, ...m });
      const body = (sn: string) => ({ "kdc-options": "forwardable, renewable", realm, sname: sn, till: "<tugash vaqti>", nonce: "<tasodifiy son>", etype: [18, 17] });

      add({
        msg: "AS-REQ", from: cname, to: "KDC (AS)",
        fields: { pvno: 5, "msg-type": 10, padata: preauth ? [{ "padata-type": "PA-ENC-TIMESTAMP (2)" }] : [], "req-body": { cname, ...body(tgs) } },
        encrypted: preauth ? [{ part: "padata-value (timestamp)", key: `${cname} paroldan olingan uzoq muddatli kalit`, keyUsage: 1 }] : [],
        note: preauth
          ? "Mijoz joriy vaqtni o'z kaliti bilan shifrlab, parolni bilishini isbotlaydi (pre-authentication)."
          : "DONT_REQ_PREAUTH: KDC so'rovchi parolni bilishini tekshirmaydi. Javobdagi enc-part ni oflayn taxmin qilish mumkin bo'ladi (AS-REP roasting xavfi).",
      });
      add({
        msg: "AS-REP", from: "KDC (AS)", to: cname,
        fields: { pvno: 5, "msg-type": 11, crealm: realm, cname, ticket: { "tkt-vno": 5, realm, sname: tgs, "enc-part": "<TGT: EncTicketPart>" }, "enc-part": "<EncKDCRepPart>" },
        encrypted: [
          { part: "ticket.enc-part (TGT: flags, key, cname, authtime, endtime)", key: "krbtgt akkaunti kaliti", keyUsage: 2 },
          { part: "enc-part (TGT session key, nonce, muddatlar)", key: `${cname} uzoq muddatli kaliti`, keyUsage: 3 },
        ],
        note: "Mijoz TGT ichini o'qiy olmaydi (krbtgt kaliti bilan), faqat session key'ni o'z kaliti bilan oladi.",
      });
      add({
        msg: "TGS-REQ", from: cname, to: "KDC (TGS)",
        fields: { pvno: 5, "msg-type": 12, padata: [{ "padata-type": "PA-TGS-REQ (1)", "padata-value": "<AP-REQ: TGT + authenticator>" }], "req-body": body(sname) },
        encrypted: [{ part: "authenticator (cname, crealm, ctime, cusec)", key: "TGT session key", keyUsage: 7 }],
        note: "TGT ko'rsatiladi, parol qayta ishlatilmaydi. KDC xizmatga kirish huquqini TEKSHIRMAYDI: istalgan domen foydalanuvchisi istalgan SPN uchun ticket so'ray oladi.",
      });
      add({
        msg: "TGS-REP", from: "KDC (TGS)", to: cname,
        fields: { pvno: 5, "msg-type": 13, crealm: realm, cname, ticket: { "tkt-vno": 5, realm, sname, "enc-part": { etype, cipher: "<ramziy: shifrlangan EncTicketPart>" } }, "enc-part": "<EncKDCRepPart>" },
        encrypted: [
          { part: "ticket.enc-part (service ticket)", key: `${sname} egasi bo'lgan akkaunt kaliti (${ETYPES[etype]})`, keyUsage: 2 },
          { part: "enc-part (service session key)", key: "TGT session key", keyUsage: 8 },
        ],
        note: "Service ticket xizmat akkaunti kaliti bilan shifrlanadi. Kaliti zaif paroldan olingan foydalanuvchi akkaunti bo'lsa, oflayn taxmin xavfi bor (Kerberoasting).",
      });
      add({
        msg: "AP-REQ", from: cname, to: sname,
        fields: { pvno: 5, "msg-type": 14, "ap-options": o.mutual === false ? [] : ["mutual-required"], ticket: "<service ticket>", authenticator: "<Authenticator>" },
        encrypted: [{ part: "authenticator (cname, ctime, cusec)", key: "service session key", keyUsage: 11 }],
        note: "Xizmat ticket'ni o'z kaliti bilan ochadi, ichidagi session key bilan authenticator'ni tekshiradi. DC ga murojaat qilmaydi.",
      });
      if (o.mutual !== false)
        add({
          msg: "AP-REP", from: sname, to: cname,
          fields: { pvno: 5, "msg-type": 15, "enc-part": "<EncAPRepPart: ctime, cusec>" },
          encrypted: [{ part: "enc-part", key: "service session key", keyUsage: 12 }],
          note: "Xizmat ham o'zini isbotlaydi (mutual authentication).",
        });
      return {
        steps,
        print: () =>
          table(
            steps.map((s) => ({ n: s.n, xabar: s.msg, kimdan: s.from, kimga: s.to, shifr: s.encrypted.map((e) => e.key).join("; ") || "-" })),
            ["n", "xabar", "kimdan", "kimga", "shifr"],
          ),
      };
    }
    return { flow, etypes: ETYPES };
  })();

  // ---------------------------------------------------------------- NTLM (sof, ramziy) va relay himoyasi
  const ntlm = (() => {
    /** NTLM uch xabari (MS-NLMP) maydon nomlari bilan. Challenge va javob qiymatlari yo'q: faqat ramziy belgilar. */
    function flow(o: { user: string; server: string; domain?: string }) {
      const domain = o.domain ?? ORG.netbios;
      return [
        { msg: "NEGOTIATE_MESSAGE", from: o.user, to: o.server, fields: { Signature: "NTLMSSP\\0", MessageType: 1, NegotiateFlags: "<imkoniyatlar>" } },
        { msg: "CHALLENGE_MESSAGE", from: o.server, to: o.user, fields: { Signature: "NTLMSSP\\0", MessageType: 2, TargetName: domain, NegotiateFlags: "<tanlangan>", ServerChallenge: "<8 bayt tasodifiy, ramziy>", TargetInfo: "<AV_PAIR ro'yxati>" } },
        { msg: "AUTHENTICATE_MESSAGE", from: o.user, to: o.server, fields: { Signature: "NTLMSSP\\0", MessageType: 3, LmChallengeResponse: "<ramziy>", NtChallengeResponse: "<parol hash'idan hisoblangan javob, ramziy>", DomainName: domain, UserName: o.user, Workstation: "<kompyuter>", EncryptedRandomSessionKey: "<ramziy>", NegotiateFlags: "<yakuniy>", MIC: "<yaxlitlik kodi>" } },
      ];
    }
    type RelayTarget = { protocol: "smb" | "ldap" | "ldaps" | "http"; signingRequired?: boolean; channelBinding?: boolean; epa?: boolean; tls?: boolean };
    /** Server sozlamasi NTLM relay'ga chidamlimi: faqat konfiguratsiya tahlili, hech narsa yuborilmaydi. */
    function relayCheck(t: RelayTarget): { relayable: boolean; reason: string; fix: string } {
      const no = (reason: string) => ({ relayable: false, reason, fix: "-" });
      const yes = (reason: string, fix: string) => ({ relayable: true, reason, fix });
      if (t.protocol === "smb")
        return t.signingRequired ? no("SMB signing majburiy: uchinchi tomon sessiya kalitisiz xabarlarni imzolay olmaydi") : yes("SMB signing majburiy emas", "GPO: 'Microsoft network server: Digitally sign communications (always)' ni yoqing");
      if (t.protocol === "ldap")
        return t.signingRequired ? no("LDAP signing majburiy") : yes("LDAP signing talab qilinmaydi", "GPO: 'Domain controller: LDAP server signing requirements' = Require signing");
      if (t.protocol === "ldaps")
        return t.channelBinding ? no("LDAP channel binding majburiy: autentifikatsiya aynan shu TLS kanaliga bog'lanadi") : yes("LDAPS da channel binding talab qilinmaydi", "GPO: 'Domain controller: LDAP server channel binding token requirements' = Always");
      if (t.protocol === "http") {
        if (t.tls && t.epa) return no("HTTPS + Extended Protection for Authentication (EPA)");
        return yes("HTTP NTLM autentifikatsiyasi EPA/TLS siz", "Xizmatni HTTPS ga o'tkazib EPA ni majburiy qiling yoki NTLM ni o'chirib Kerberos ishlating");
      }
      return fail("ntlm.relayCheck", `noma'lum protokol: ${String(t.protocol)}`);
    }
    return { flow, relayCheck };
  })();

  // ---------------------------------------------------------------- AD domen modeli
  const adModel = (() => {
    // userAccountControl bayroqlari (Microsoft hujjati, fayl boshidagi havola)
    const UAC = {
      ACCOUNTDISABLE: 0x0002, PASSWD_NOTREQD: 0x0020, NORMAL_ACCOUNT: 0x0200, WORKSTATION_TRUST_ACCOUNT: 0x1000, SERVER_TRUST_ACCOUNT: 0x2000,
      DONT_EXPIRE_PASSWORD: 0x10000, TRUSTED_FOR_DELEGATION: 0x80000, NOT_DELEGATED: 0x100000, DONT_REQ_PREAUTH: 0x400000, TRUSTED_TO_AUTH_FOR_DELEGATION: 0x1000000,
    } as const;
    // msDS-SupportedEncryptionTypes bitlari (MS-KILE)
    const ENC = { RC4: 0x4, AES128: 0x8, AES256: 0x10 };
    const DN = "DC=corp,DC=avtopark,DC=test";
    const DOMAIN = ORG.adDomain;
    const REALM = DOMAIN.toUpperCase();
    const SID = "S-1-5-21-1111111111-2222222222-3333333333"; // o'ylab topilgan domen SID

    type Kind = "user" | "computer" | "group" | "gpo" | "domain";
    type Obj = {
      name: string; // sAMAccountName (yoki GPO/domen nomi)
      kind: Kind;
      sid: string;
      ou: string;
      uac: number;
      spn: string[];
      encTypes?: number;
      delegateTo: string[];
      allowedToAct: string[]; // RBCD: msDS-AllowedToActOnBehalfOfOtherIdentity (model: nomlar ro'yxati)
      members: string[];
      scope?: "global" | "domainLocal" | "universal";
      primaryGroup?: string;
      pwdLastSet?: string;
      title?: string;
      dept?: string;
      description?: string;
      host?: string; // computer: FQDN
      os?: string;
      gmsa?: boolean;
      localAdmins: string[];
      sessions: string[];
    };
    type AceRight = "GenericAll" | "GenericWrite" | "WriteDacl" | "WriteOwner" | "AddMember" | "ForceChangePassword" | "ReadLAPSPassword" | "DCSync";
    type Ace = { principal: string; right: AceRight; target: string };
    type Rel = "MemberOf" | "AdminTo" | "HasSession" | AceRight | "AllowedToDelegate" | "AllowedToAct" | "GpoAppliesTo" | "BackupRights" | "IsDomainController";
    type Edge = { from: string; rel: Rel; to: string };
    type Server = { host: string; smbSigningRequired: boolean; ldapSigningRequired?: boolean; ldapChannelBinding?: boolean };
    type Finding = { id: string; title: string; severity: "critical" | "high" | "medium" | "low" | "info"; asset: string; category: string; evidence: string[]; impact: string; recommendation: string; attack?: string[]; refs?: string[] };

    /** Har bir qirra turi: nima ruxsat beradi, himoyachi qanday aniqlaydi, qanday tuzatiladi. */
    const RELS: Record<Rel, { allows: string; detect: string; fix: string; cost: number }> = {
      MemberOf: { allows: "Guruhning barcha huquqlari a'zoga o'tadi (ichma-ich guruhlarda ham).", detect: "4728/4732/4756: guruhga a'zo qo'shildi.", fix: "A'zolikni olib tashlang; imtiyozli guruhlarni muntazam ko'rib chiqing.", cost: 3 },
      AdminTo: { allows: "Kompyuterda lokal administrator: shu yerdagi sessiyalar va sirlar xavf ostida.", detect: "4624 (logon type 3 yoki 10) kutilmagan manbadan; lokal Administrators tarkibini kuzating.", fix: "Lokal Administrators ni GPO bilan boshqaring, keng guruhlarni chiqaring, LAPS ishlating.", cost: 1 },
      HasSession: { allows: "Kompyuterni boshqargan kishi shu yerda login qilgan foydalanuvchi nomidan harakat qilishi mumkin.", detect: "Imtiyozli akkauntning quyi tier kompyuteridagi 4624 hodisalari.", fix: "Tiering: admin akkauntlar faqat o'z tier'ida login qiladi (PAW, Protected Users, logon cheklovlari).", cost: 2 },
      GenericAll: { allows: "Obyekt ustidan to'liq nazorat (a'zo qo'shish, parolni almashtirish, atribut yozish).", detect: "5136 (atribut o'zgardi), 4662, guruh uchun 4728/4732/4756.", fix: "ACE ni olib tashlang; delegatsiyani aniq, tor huquqlar bilan bering.", cost: 0 },
      GenericWrite: { allows: "Obyektning ko'p atributlarini yozish (masalan SPN yoki a'zolik).", detect: "5136: servicePrincipalName, member yoki msDS-* atributi o'zgarishi.", fix: "ACE ni olib tashlang yoki bitta atributga toraytiring.", cost: 0 },
      WriteDacl: { allows: "Obyekt ruxsatlarini o'zgartirib, o'ziga istalgan huquq berish.", detect: "5136: nTSecurityDescriptor o'zgardi.", fix: "ACE ni olib tashlang; AdminSDHolder himoyasidagi obyektlarni tekshiring.", cost: 0 },
      WriteOwner: { allows: "Obyekt egasi bo'lib olish, keyin DACL'ni o'zgartirish.", detect: "5136: nTSecurityDescriptor, 4662 WRITE_OWNER.", fix: "ACE ni olib tashlang.", cost: 0 },
      AddMember: { allows: "Guruhga istalgan akkauntni (o'zini ham) qo'shish.", detect: "4728/4732/4756.", fix: "member atributiga yozish huquqini olib tashlang.", cost: 0 },
      ForceChangePassword: { allows: "Joriy parolni bilmasdan yangisini o'rnatish (User-Force-Change-Password, 00299570-246d-11d0-a768-00aa006e0529).", detect: "4724 (parolni reset qilishga urinish) kutilmagan subyektdan.", fix: "Extended right'ni faqat alohida helpdesk OU'siga bering, service va admin akkauntlarni chiqaring.", cost: 0 },
      ReadLAPSPassword: { allows: "Kompyuterning lokal administrator parolini o'qish.", detect: "LAPS atributini o'qishga audit (SACL): 4662.", fix: "O'qish huquqini faqat kerakli tor guruhga qoldiring.", cost: 0 },
      DCSync: { allows: "Katalog replikatsiyasi huquqi: barcha akkaunt sirlarini so'rash imkoniyati.", detect: "4662: Properties da DS-Replication-Get-Changes-All GUID, subyekt DC kompyuter akkaunti emas.", fix: "Domen obyektidan replikatsiya ACE'larini olib tashlang, sababini tekshiring.", cost: 0 },
      AllowedToDelegate: { allows: "Xizmat akkaunti boshqa foydalanuvchi nomidan shu nishondagi xizmatga kirishi mumkin (constrained delegation).", detect: "4769 da TransmittedServices to'ldirilgan; msDS-AllowedToDelegateTo o'zgarishi (5136).", fix: "Delegatsiyani olib tashlang; imtiyozli akkauntlarga 'sensitive and cannot be delegated' bayrog'i.", cost: 1 },
      AllowedToAct: { allows: "Resurs egasi ruxsat bergan akkaunt istalgan foydalanuvchi nomidan shu kompyuterga kira oladi (RBCD).", detect: "5136: msDS-AllowedToActOnBehalfOfOtherIdentity o'zgarishi.", fix: "Atributni tozalang; kompyuter obyektlariga yozish huquqini cheklang.", cost: 0 },
      GpoAppliesTo: { allows: "GPO'ni boshqargan kishi u qo'llanadigan kompyuterlarda sozlama va skript o'rnatadi.", detect: "5136 (groupPolicyContainer), SYSVOL o'zgarishlari.", fix: "GPO tahrirlash huquqini tier'ga mos adminlarga qoldiring.", cost: 9 },
      BackupRights: { allows: "Backup huquqi fayl ruxsatlarini chetlab o'qiydi; DC da bu katalog bazasi nusxasini olish demak.", detect: "4672/4673 imtiyoz ishlatilishi, DC da kutilmagan backup.", fix: "Backup Operators ni bo'sh tuting (Tier 0 deb hisoblang): huquqning o'zi emas, a'zolik olib tashlanadi.", cost: 9 },
      IsDomainController: { allows: "DC ustidan nazorat domen ustidan nazorat demak.", detect: "DC ga har qanday nostandart logon (4624).", fix: "DC ga faqat Tier 0 adminlar kiradi.", cost: 99 },
    };

    function world() {
      const objs: Obj[] = [];
      const add = (name: string, kind: Kind, rid: number | string, ou: string, extra: Partial<Obj> = {}) =>
        objs.push({
          name, kind, sid: typeof rid === "string" ? rid : `${SID}-${rid}`, ou,
          uac: kind === "user" ? UAC.NORMAL_ACCOUNT : 0,
          spn: [], delegateTo: [], allowedToAct: [], members: [], localAdmins: [], sessions: [], ...extra,
        });
      add(DOMAIN, "domain", SID, "");

      // --- foydalanuvchilar (PEOPLE + tizim va xizmat akkauntlari)
      add("Administrator", "user", 500, "CN=Users", { pwdLastSet: "2025-11-10", primaryGroup: "Domain Users" });
      add("krbtgt", "user", 502, "CN=Users", { uac: UAC.NORMAL_ACCOUNT | UAC.ACCOUNTDISABLE, spn: ["kadmin/changepw"], pwdLastSet: "2021-04-01", primaryGroup: "Domain Users" });
      let rid = 1103;
      for (const p of PEOPLE) {
        const sam = p.email.split("@")[0];
        add(sam, "user", rid++, p.dept === "IT" ? "OU=IT" : "OU=Users", { title: p.title, dept: p.dept, pwdLastSet: "2025-12-15", primaryGroup: "Domain Users" });
      }
      add("adm_karimov", "user", 1110, "OU=Tier0", { description: "A. Karimov admin akkaunti", pwdLastSet: "2025-09-01", primaryGroup: "Domain Users" });
      add("svc_backup", "user", 1111, "OU=ServiceAccounts", { uac: UAC.NORMAL_ACCOUNT | UAC.DONT_EXPIRE_PASSWORD, description: "Tungi zaxira", pwdLastSet: "2022-06-14", primaryGroup: "Domain Users" });
      add("svc_sql", "user", 1112, "OU=ServiceAccounts", { uac: UAC.NORMAL_ACCOUNT | UAC.DONT_EXPIRE_PASSWORD, spn: ["MSSQLSvc/fs01.corp.avtopark.test:1433"], encTypes: ENC.RC4 | ENC.AES128 | ENC.AES256, description: "Hisobot bazasi (eski)", pwdLastSet: "2021-05-20", primaryGroup: "Domain Users" });
      add("svc_web", "user", 1113, "OU=ServiceAccounts", { uac: UAC.NORMAL_ACCOUNT | UAC.DONT_EXPIRE_PASSWORD | UAC.TRUSTED_TO_AUTH_FOR_DELEGATION, spn: ["HTTP/intranet.corp.avtopark.test"], encTypes: ENC.AES128 | ENC.AES256, delegateTo: ["cifs/fs01.corp.avtopark.test"], description: "Ichki portal", pwdLastSet: "2024-02-01", primaryGroup: "Domain Users" });
      const bux = objs.find((o) => o.name === "b.aliyev")!;
      bux.uac |= UAC.DONT_REQ_PREAUTH;
      bux.description = "Eski buxgalteriya dasturi uchun pre-auth o'chirilgan";

      // --- kompyuterlar: HOSTS dagi Windows mashinalari
      let crid = 1000;
      for (const h of HOSTS.filter((x) => x.os.startsWith("Windows"))) {
        const short = h.name.split(".")[0].toUpperCase();
        const isDc = h.role === "domain controller";
        add(`${short}$`, "computer", crid++, isDc ? "OU=Domain Controllers" : short.startsWith("WS-") ? "OU=Workstations" : "OU=Servers", {
          host: h.name, os: h.os, primaryGroup: isDc ? "Domain Controllers" : "Domain Computers",
          uac: isDc ? UAC.SERVER_TRUST_ACCOUNT | UAC.TRUSTED_FOR_DELEGATION : UAC.WORKSTATION_TRUST_ACCOUNT,
          spn: [`HOST/${h.name}`], encTypes: ENC.RC4 | ENC.AES128 | ENC.AES256, localAdmins: ["Domain Admins"],
        });
      }
      const c = (n: string) => objs.find((o) => o.name === n)!;
      c("FS01$").uac |= UAC.TRUSTED_FOR_DELEGATION; // xato: a'zo serverda unconstrained delegation
      c("FS01$").localAdmins.push("Server Admins");
      c("WS-101$").localAdmins.push("Dispatchers"); // xato: oddiy foydalanuvchilar lokal admin
      c("WS-102$").localAdmins.push("Workstation Admins");
      c("WS-102$").allowedToAct.push("svc_web");
      c("WS-103$").localAdmins.push("Workstation Admins");
      c("DC01$").localAdmins = ["Administrators"];
      c("DC01$").sessions = ["adm_karimov"];
      c("FS01$").sessions = ["adm_karimov", "svc_sql"]; // xato: Tier 0 akkaunt Tier 1 serverda
      c("WS-101$").sessions = ["m.ergasheva", "a.karimov"];
      c("WS-102$").sessions = ["b.aliyev"];
      c("WS-103$").sessions = ["a.karimov"];

      // --- guruhlar
      const g = (name: string, r: number | string, members: string[], scope: Obj["scope"] = "global", ou = "CN=Users") => add(name, "group", r, ou, { members, scope });
      g("Domain Admins", 512, ["Administrator", "adm_karimov"]);
      g("Domain Users", 513, []);
      g("Domain Computers", 515, []);
      g("Domain Controllers", 516, []);
      g("Schema Admins", 518, ["Administrator"], "universal");
      g("Enterprise Admins", 519, ["Administrator"], "universal");
      g("Protected Users", 525, []);
      g("Administrators", "S-1-5-32-544", ["Administrator", "Domain Admins", "Enterprise Admins"], "domainLocal", "CN=Builtin");
      g("Account Operators", "S-1-5-32-548", [], "domainLocal", "CN=Builtin");
      g("Server Operators", "S-1-5-32-549", [], "domainLocal", "CN=Builtin");
      g("Backup Operators", "S-1-5-32-551", ["svc_backup"], "domainLocal", "CN=Builtin");
      g("IT Helpdesk", 1201, ["a.karimov"], "global", "OU=IT");
      g("Workstation Admins", 1202, ["IT Helpdesk"], "global", "OU=IT");
      g("Server Admins", 1203, ["adm_karimov"], "global", "OU=IT");
      g("Developers", 1204, ["s.tursunov"], "global", "OU=IT");
      g("Dispatchers", 1205, ["m.ergasheva"], "global", "OU=Users");
      g("Finance", 1206, ["n.yusupova", "b.aliyev"], "global", "OU=Users");

      add("Workstation Baseline", "gpo", "GPO-WS", "OU=Workstations", { description: "Ish stollari uchun GPO" });

      const aces: Ace[] = [
        { principal: "IT Helpdesk", right: "ForceChangePassword", target: "svc_backup" },
        { principal: "IT Helpdesk", right: "GenericAll", target: "Server Admins" },
        { principal: "Workstation Admins", right: "ReadLAPSPassword", target: "WS-102$" },
        { principal: "Developers", right: "GenericWrite", target: "svc_web" },
        { principal: "Developers", right: "WriteOwner", target: "Workstation Baseline" },
        { principal: "Finance", right: "AddMember", target: "Finance" },
        { principal: "svc_sql", right: "DCSync", target: DOMAIN },
        { principal: "Domain Admins", right: "GenericAll", target: DOMAIN },
      ];
      const servers: Server[] = [
        { host: "dc01.corp.avtopark.test", smbSigningRequired: true, ldapSigningRequired: false, ldapChannelBinding: false },
        { host: "fs01.corp.avtopark.test", smbSigningRequired: false },
        { host: "ws-101.corp.avtopark.test", smbSigningRequired: false },
        { host: "ws-102.corp.avtopark.test", smbSigningRequired: false },
        { host: "ws-103.corp.avtopark.test", smbSigningRequired: false },
      ];
      return { objs, aces, servers, policy: { minPwdLength: 8, lockoutThreshold: 0, machineAccountQuota: 10 } };
    }

    // ---------------------------------------------------------------- LDAP filtri (RFC 4515)
    type Entry = Record<string, string | string[] | number>;
    type Node =
      | { op: "&"; items: Node[] }
      | { op: "|"; items: Node[] }
      | { op: "!"; item: Node }
      | { op: "=" | ">=" | "<=" | "~=" | "present" | "substr" | "ext"; attr: string; value: string; rule?: string; parts?: string[] };

    /** "\2a" ko'rinishidagi qochirishlarni ochadi (RFC 4515 3-bo'lim). */
    const unescapeLdap = (s: string) => s.replace(/\\([0-9a-fA-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));

    function parseFilter(src: string): Node {
      let i = 0;
      const bad = (why: string): never => fail("ad.ldap", `filtr xatosi (${i}-belgi): ${why}: ${src}`);
      const expect = (ch: string) => {
        if (src[i] !== ch) bad(`'${ch}' kutilgan`);
        i++;
      };
      const node = (): Node => {
        expect("(");
        let out: Node;
        const c = src[i];
        if (c === "&" || c === "|") {
          i++;
          const items: Node[] = [];
          while (src[i] === "(") items.push(node());
          if (!items.length) bad("bo'sh ro'yxat");
          out = { op: c, items };
        } else if (c === "!") {
          i++;
          out = { op: "!", item: node() };
        } else {
          const end = src.indexOf(")", i);
          if (end < 0) bad("')' yo'q");
          const item = src.slice(i, end);
          const m = /^([A-Za-z][\w-]*)(?::([\d.]+))?(:=|>=|<=|~=|=)([^(]*)$/.exec(item);
          if (!m) return bad(`noto'g'ri shart '${item}'`);
          const [, attr, rule, op, value] = m;
          if (op === ":=") out = { op: "ext", attr, rule, value: unescapeLdap(value) };
          else if (rule) return bad("matching rule faqat ':=' bilan");
          else if (op === "=" && value === "*") out = { op: "present", attr, value };
          else if (op === "=" && value.includes("*")) out = { op: "substr", attr, value, parts: value.split("*").map(unescapeLdap) };
          else out = { op: op as "=" | ">=" | "<=" | "~=", attr, value: unescapeLdap(value) };
          i = end;
        }
        expect(")");
        return out;
      };
      const s = src.trim();
      src = s;
      const tree = node();
      if (i !== src.length) bad("ortiqcha belgi");
      return tree;
    }

    function make(lab: Lab) {
      const W = world();
      const eng = lab.eng;
      const AD = `ad:${DOMAIN}`;
      const DC = "dc01.corp.avtopark.test";
      let ldap1644 = false;
      let collected = false;

      const find = (q: string): Obj | undefined => {
        const k = q.toLowerCase();
        return (
          W.objs.find((o) => o.name.toLowerCase() === k) ??
          W.objs.find((o) => o.kind === "computer" && (o.name.toLowerCase() === `${k}$` || o.host === k)) ??
          (k === ORG.netbios.toLowerCase() ? W.objs.find((o) => o.kind === "domain") : undefined)
        );
      };
      const need = (q: string): Obj => find(q) ?? fail("ad", `obyekt topilmadi: ${q}`);
      const dnOf = (o: Obj) => (o.kind === "domain" ? DN : `CN=${o.name.replace(/\$$/, "")},${o.ou},${DN}`);
      const directGroups = (o: Obj) => W.objs.filter((g) => g.kind === "group" && g.members.includes(o.name));
      /** Barcha (ichma-ich va primary) guruhlar. */
      const allGroups = (name: string): string[] => {
        const seen = new Set<string>();
        const walk = (o: Obj) => {
          const gs = directGroups(o).map((g) => g.name);
          if (o.primaryGroup) gs.push(o.primaryGroup);
          for (const g of gs)
            if (!seen.has(g)) {
              seen.add(g);
              walk(need(g));
            }
        };
        walk(need(name));
        return [...seen];
      };
      /** LDAP_MATCHING_RULE_IN_CHAIN: faqat member/memberOf zanjiri, primary guruh hisobga olinmaydi (real AD kabi). */
      const chainGroups = (name: string): string[] => {
        const seen = new Set<string>();
        const walk = (o: Obj) => {
          for (const g of directGroups(o).map((x) => x.name))
            if (!seen.has(g)) {
              seen.add(g);
              walk(need(g));
            }
        };
        walk(need(name));
        return [...seen];
      };
      const isDcHost = (o: Obj) => o.kind === "computer" && !!(o.uac & UAC.SERVER_TRUST_ACCOUNT);
      /** Tier 0: domen ustidan nazorat beradigan obyektlar; Tier 1: serverlar; Tier 2: qolganlari. */
      const tier0Groups = ["Domain Admins", "Enterprise Admins", "Schema Admins", "Administrators", "Backup Operators", "Account Operators", "Server Operators"];
      const tierOf = (name: string): 0 | 1 | 2 => {
        const o = need(name);
        if (o.kind === "domain" || isDcHost(o) || o.name === "krbtgt" || tier0Groups.includes(o.name)) return 0;
        if ((o.kind === "user" || o.kind === "group") && allGroups(o.name).some((g) => tier0Groups.includes(g))) return 0;
        if (o.kind === "computer") return o.ou === "OU=Servers" ? 1 : 2;
        if (o.name === "Server Admins") return 1;
        return 2;
      };

      // ------------------------------------------------ telemetriya
      const ipOf = (computer: string) => lab.host(computer)?.ip ?? "10.20.10.101";
      const dcEvent = (eventId: number, kind: string, data: Record<string, unknown>, host = DC, src?: string) =>
        eng.emit({ source: "dc", kind, host, ...(src ? { src, dst: host } : {}), data: { eventId, ...data } });
      const collect = () => {
        if (collected) return;
        eng.authorize("ad", AD, "katalogdan obyekt, guruh, ACL va sessiya ma'lumotini yig'ish");
        collected = true;
        eng.advance(3);
        eng.emit({ source: "dc", kind: "ldap-query", host: DC, data: { filter: "(objectClass=*)", attrs: ["*", "nTSecurityDescriptor"], resultCount: W.objs.length, ...(ldap1644 ? { eventId: 1644 } : {}) } });
      };

      // ------------------------------------------------ LDAP
      const entry = (o: Obj): Entry => {
        const cls =
          o.kind === "computer" ? ["top", "person", "organizationalPerson", "user", "computer"]
          : o.kind === "user" ? ["top", "person", "organizationalPerson", "user"]
          : o.kind === "group" ? ["top", "group"]
          : o.kind === "gpo" ? ["top", "container", "groupPolicyContainer"]
          : ["top", "domain", "domainDNS"];
        const e: Entry = { distinguishedName: dnOf(o), cn: o.name.replace(/\$$/, ""), name: o.name.replace(/\$$/, ""), objectClass: cls, objectCategory: o.kind === "user" ? "person" : o.kind === "gpo" ? "groupPolicyContainer" : o.kind };
        if (o.kind !== "gpo") e.objectSid = o.sid;
        if (o.kind === "user" || o.kind === "computer" || o.kind === "group") e.sAMAccountName = o.name;
        if (o.kind === "user" || o.kind === "computer") {
          e.userAccountControl = o.uac;
          e.sAMAccountType = o.kind === "user" ? 805306368 : 805306369;
          e.primaryGroupID = Number(need(o.primaryGroup!).sid.split("-").pop());
        }
        if (o.kind === "user") e.userPrincipalName = `${o.name}@${DOMAIN}`;
        // memberOf primary group'ni o'z ichiga olmaydi (haqiqiy AD kabi)
        const mo = directGroups(o).map((g) => dnOf(g));
        if (mo.length) e.memberOf = mo;
        if (o.members.length) e.member = o.members.map((m) => dnOf(need(m)));
        if (o.spn.length) e.servicePrincipalName = o.spn;
        if (o.encTypes !== undefined) e["msDS-SupportedEncryptionTypes"] = o.encTypes;
        if (o.delegateTo.length) e["msDS-AllowedToDelegateTo"] = o.delegateTo;
        if (o.allowedToAct.length) e["msDS-AllowedToActOnBehalfOfOtherIdentity"] = o.allowedToAct;
        if (tierOf(o.name) === 0 && (o.kind === "user" || o.kind === "group")) e.adminCount = 1;
        for (const [k, v] of Object.entries({ description: o.description, title: o.title, department: o.dept, pwdLastSet: o.pwdLastSet, dNSHostName: o.host, operatingSystem: o.os })) if (v) e[k] = v;
        return e;
      };
      const getAttr = (e: Entry, attr: string): string[] => {
        const key = Object.keys(e).find((k) => k.toLowerCase() === attr.toLowerCase());
        if (!key) return [];
        const v = e[key];
        return Array.isArray(v) ? v : [String(v)];
      };
      const match = (e: Entry, n: Node): boolean => {
        if (n.op === "&" || n.op === "|") return n.op === "&" ? n.items.every((x) => match(e, x)) : n.items.some((x) => match(e, x));
        if (n.op === "!") return !match(e, n.item);
        const vals = getAttr(e, n.attr);
        const want = n.value.toLowerCase();
        if (n.op === "present") return vals.length > 0;
        if (n.op === "substr") {
          const p = n.parts!.map((x) => x.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
          const re = new RegExp(`^${p.join(".*")}$`);
          return vals.some((v) => re.test(v.toLowerCase()));
        }
        if (n.op === "ext") {
          // 1.2.840.113556.1.4.803 = bitlarning hammasi (AND), .804 = kamida bittasi (OR), .1941 = ichma-ich a'zolik
          if (n.rule === "1.2.840.113556.1.4.803") return vals.some((v) => (BigInt(v) & BigInt(n.value)) === BigInt(n.value));
          if (n.rule === "1.2.840.113556.1.4.804") return vals.some((v) => (BigInt(v) & BigInt(n.value)) !== BigInt(0));
          if (n.rule === "1.2.840.113556.1.4.1941") {
            const me = String(e.distinguishedName).toLowerCase();
            const other = W.objs.find((o) => dnOf(o).toLowerCase() === want);
            if (!other) return false;
            const self = W.objs.find((o) => dnOf(o).toLowerCase() === me)!;
            if (n.attr.toLowerCase() === "memberof") return chainGroups(self.name).includes(other.name);
            if (n.attr.toLowerCase() === "member") return chainGroups(other.name).includes(self.name);
            return false;
          }
          if (!n.rule) return vals.some((v) => v.toLowerCase() === want);
          return fail("ad.ldap", `bu matching rule modelda yo'q: ${n.rule}`);
        }
        if (n.op === "=" || n.op === "~=") return vals.some((v) => v.toLowerCase() === want);
        const cmp = (v: string) => (/^\d+$/.test(v) && /^\d+$/.test(want) ? Number(v) - Number(want) : v.toLowerCase().localeCompare(want));
        return vals.some((v) => (n.op === ">=" ? cmp(v) >= 0 : cmp(v) <= 0));
      };

      // ------------------------------------------------ graf
      const edges = (): Edge[] => {
        const out: Edge[] = [];
        for (const o of W.objs) {
          for (const g of directGroups(o)) out.push({ from: o.name, rel: "MemberOf", to: g.name });
          if (o.primaryGroup) out.push({ from: o.name, rel: "MemberOf", to: o.primaryGroup });
          for (const a of o.localAdmins) out.push({ from: a, rel: "AdminTo", to: o.name });
          for (const s of o.sessions) out.push({ from: o.name, rel: "HasSession", to: s });
          for (const a of o.allowedToAct) out.push({ from: a, rel: "AllowedToAct", to: o.name });
          for (const spn of o.delegateTo) {
            const host = spn.split("/")[1]?.split(":")[0];
            const t = W.objs.find((c) => c.host === host);
            if (t) out.push({ from: o.name, rel: "AllowedToDelegate", to: t.name });
          }
          if (o.kind === "gpo") for (const c of W.objs.filter((x) => x.kind === "computer" && x.ou === o.ou)) out.push({ from: o.name, rel: "GpoAppliesTo", to: c.name });
          if (isDcHost(o)) out.push({ from: o.name, rel: "IsDomainController", to: DOMAIN });
        }
        for (const a of W.aces) out.push({ from: a.principal, rel: a.right, to: a.target });
        out.push({ from: "Backup Operators", rel: "BackupRights", to: "DC01$" });
        return out;
      };
      const targetsOf = (to: string): string[] =>
        to.toLowerCase() === "tier0" ? ["Domain Admins", "Enterprise Admins", "Administrators", "DC01$", DOMAIN] : [need(to).name];
      const bfs = (all: Edge[], from: string, goals: string[]): Edge[] | null => {
        const prev = new Map<string, Edge | null>([[from, null]]);
        const q = [from];
        while (q.length) {
          const cur = q.shift()!;
          if (cur !== from && goals.includes(cur)) {
            const path: Edge[] = [];
            for (let e = prev.get(cur); e; e = prev.get(e.from)) path.unshift(e);
            return path;
          }
          for (const e of all)
            if (e.from === cur && !prev.has(e.to)) {
              prev.set(e.to, e);
              q.push(e.to);
            }
        }
        return null;
      };
      const pathText = (p: Edge[]) => (p.length ? p.map((e, i) => `${i === 0 ? e.from : ""} -[${e.rel}]-> ${e.to}`).join("") : "(yo'l yo'q)");

      const graph = () => {
        collect();
        const all = edges();
        const nodes = W.objs.map((o) => ({ id: o.name, kind: o.kind, tier: tierOf(o.name) }));
        /** from dan to gacha eng qisqa imtiyoz yo'li (to: obyekt nomi yoki "tier0"). Yo'l bo'lmasa null. */
        const shortestPath = (from: string, to = "Domain Admins") => bfs(all, need(from).name, targetsOf(to));
        /** Takrorlanmas tugunli barcha yo'llar (qisqasi birinchi). */
        const paths = (from: string, to = "Domain Admins", opts: { maxLength?: number; limit?: number } = {}) => {
          const max = opts.maxLength ?? 10;
          const goals = targetsOf(to);
          const found: Edge[][] = [];
          const start = need(from).name;
          const seen = new Set([start]);
          const dfs = (cur: string, path: Edge[]) => {
            if (found.length >= 500) return;
            for (const e of all) {
              if (e.from !== cur || seen.has(e.to)) continue;
              const next = [...path, e];
              if (goals.includes(e.to)) found.push(next);
              else if (next.length < max) {
                seen.add(e.to);
                dfs(e.to, next);
                seen.delete(e.to);
              }
            }
          };
          dfs(start, []);
          return found.sort((a, b) => a.length - b.length).slice(0, opts.limit ?? 20);
        };
        /** Yo'lning har qadami uchun tushuntirish: nima beradi, qanday aniqlanadi, qanday tuzatiladi. */
        const explain = (path: Edge[] | null) => (path ?? []).map((e) => ({ edge: `${e.from} -[${e.rel}]-> ${e.to}`, ...RELS[e.rel] }));
        /** Qirralar jadvali; node berilsa faqat unga tegishlilari. */
        const print = (node?: string) => {
          const n = node ? need(node).name : undefined;
          table(all.filter((e) => !n || e.from === n || e.to === n).map((e) => ({ from: e.from, rel: e.rel, to: e.to })), ["from", "rel", "to"]);
        };
        return { nodes, edges: all, shortestPath, paths, explain, print, format: (p: Edge[] | null) => pathText(p ?? []) };
      };

      // ------------------------------------------------ himoya: tuzatish
      const drop = (list: string[], v: string) => {
        const i = list.indexOf(v);
        if (i >= 0) list.splice(i, 1);
        return i >= 0;
      };
      /** Himoyachi bitta qirrani olib tashlaydi (model o'zgaradi). */
      const fix = (e: Edge) => {
        const from = need(e.from);
        const to = need(e.to);
        let ok = false;
        if (e.rel === "MemberOf") ok = drop(to.members, from.name);
        else if (e.rel === "AdminTo") ok = drop(to.localAdmins, from.name);
        else if (e.rel === "HasSession") ok = drop(from.sessions, to.name);
        else if (e.rel === "AllowedToAct") ok = drop(to.allowedToAct, from.name);
        else if (e.rel === "AllowedToDelegate") {
          const before = from.delegateTo.length;
          from.delegateTo = from.delegateTo.filter((s) => s.split("/")[1]?.split(":")[0] !== to.host);
          ok = from.delegateTo.length < before;
          if (ok && !from.delegateTo.length) from.uac &= ~UAC.TRUSTED_TO_AUTH_FOR_DELEGATION;
        } else {
          const i = W.aces.findIndex((a) => a.principal === from.name && a.right === e.rel && a.target === to.name);
          if (i >= 0) W.aces.splice(i, 1);
          ok = i >= 0;
        }
        if (!ok) fail("ad.fix", `bunday o'chiriladigan qirra yo'q: ${from.name} -[${e.rel}]-> ${to.name}${e.rel === "MemberOf" ? " (primary group o'chirilmaydi)" : ""}`);
        return `tuzatildi: ${from.name} -[${e.rel}]-> ${to.name}`;
      };
      /**
       * from -> to yo'llarini butunlay yopadigan tuzatishlar rejasi (ochko'z usul, model nusxasi emas: taklif, o'zgartirmaydi).
       * choose: har topilgan eng qisqa yo'ldan qaysi qirrani kesishni tanlaydi (mashq uchun o'z funksiyangizni bering).
       */
      const remediationPlan = (from: string, to = "Domain Admins", choose?: (path: Edge[]) => Edge) => {
        collect();
        let all = edges();
        const goals = targetsOf(to);
        const start = need(from).name;
        const removable = (e: Edge) => RELS[e.rel].cost < 9 && !(e.rel === "MemberOf" && need(e.from).primaryGroup === e.to);
        const pick = choose ?? ((p: Edge[]) => [...p].filter(removable).sort((a, b) => RELS[a.rel].cost - RELS[b.rel].cost)[0]);
        const plan: (Edge & { why: string })[] = [];
        for (let p = bfs(all, start, goals); p && plan.length < 50; p = bfs(all, start, goals)) {
          const e = pick(p);
          if (!e || !removable(e)) fail("ad.remediationPlan", `yo'lda kesib bo'ladigan qirra tanlanmadi: ${pathText(p)}`);
          plan.push({ ...e, why: RELS[e.rel].fix });
          all = all.filter((x) => !(x.from === e.from && x.to === e.to && x.rel === e.rel));
        }
        return plan;
      };
      /** Akkaunt sozlamalarini mustahkamlash (himoyachi amali). */
      const harden = (account: string, o: { requirePreauth?: boolean; aesOnly?: boolean; removeSpn?: boolean; gmsa?: boolean; noDelegation?: boolean; sensitive?: boolean; rotatePassword?: boolean }) => {
        const a = need(account);
        if (o.requirePreauth) a.uac &= ~UAC.DONT_REQ_PREAUTH;
        if (o.aesOnly) a.encTypes = ENC.AES128 | ENC.AES256;
        if (o.removeSpn) a.spn = [];
        if (o.gmsa) {
          a.gmsa = true;
          a.uac &= ~UAC.DONT_EXPIRE_PASSWORD;
          a.pwdLastSet = eng.time.slice(0, 10);
        }
        if (o.noDelegation) {
          a.uac &= ~(UAC.TRUSTED_FOR_DELEGATION | UAC.TRUSTED_TO_AUTH_FOR_DELEGATION);
          a.delegateTo = [];
          a.allowedToAct = [];
        }
        if (o.sensitive) a.uac |= UAC.NOT_DELEGATED;
        if (o.rotatePassword) a.pwdLastSet = eng.time.slice(0, 10);
        return entry(a);
      };
      /** Server imzolash sozlamalarini yoqish. */
      const hardenServer = (host: string, o: Partial<Omit<Server, "host">>) => {
        const s = W.servers.find((x) => x.host === need(host).host) ?? fail("ad.hardenServer", `server topilmadi: ${host}`);
        return Object.assign(s, o);
      };

      // ------------------------------------------------ delegatsiya va tiering
      const delegation = () => {
        collect();
        const rows: { account: string; type: "unconstrained" | "constrained" | "constrained+protocol-transition" | "rbcd"; to: string; risk: string }[] = [];
        for (const o of W.objs) {
          if (o.uac & UAC.TRUSTED_FOR_DELEGATION && !isDcHost(o)) rows.push({ account: o.name, type: "unconstrained", to: "istalgan xizmat", risk: "high" });
          if (o.delegateTo.length)
            rows.push({ account: o.name, type: o.uac & UAC.TRUSTED_TO_AUTH_FOR_DELEGATION ? "constrained+protocol-transition" : "constrained", to: o.delegateTo.join(", "), risk: o.uac & UAC.TRUSTED_TO_AUTH_FOR_DELEGATION ? "high" : "medium" });
          for (const a of o.allowedToAct) rows.push({ account: a, type: "rbcd", to: o.name, risk: "medium" });
        }
        return rows;
      };
      /** Tier 0 aktivlar va tier chegarasini buzadigan sessiyalar. */
      const tiering = () => {
        collect();
        const tier0 = W.objs.filter((o) => tierOf(o.name) === 0).map((o) => o.name);
        const violations = W.objs.flatMap((c) =>
          c.sessions
            .filter((u) => tierOf(u) < tierOf(c.name))
            .map((u) => ({ account: u, accountTier: tierOf(u), computer: c.name, computerTier: tierOf(c.name) })),
        );
        return { tier0, violations, tierOf: (n: string) => tierOf(need(n).name) };
      };

      // ------------------------------------------------ audit
      const year = () => Number(eng.time.slice(0, 4));
      const findings = (): Finding[] => {
        collect();
        const out: Omit<Finding, "id">[] = [];
        const add = (f: Omit<Finding, "id">) => out.push(f);
        const users = W.objs.filter((o) => o.kind === "user" && !(o.uac & UAC.ACCOUNTDISABLE));
        for (const u of users) {
          if (u.spn.length && !u.gmsa) {
            const rc4 = u.encTypes === undefined ? false : !!(u.encTypes & ENC.RC4);
            const old = !!u.pwdLastSet && year() - Number(u.pwdLastSet.slice(0, 4)) >= 2;
            const priv = tierOf(u.name) === 0 || W.aces.some((a) => a.principal === u.name && a.right === "DCSync");
            add({
              title: "SPN'li foydalanuvchi akkaunti (Kerberoasting xavfi)", category: "ad-kerberos", asset: u.name,
              severity: rc4 && priv ? "critical" : rc4 ? "high" : old ? "medium" : "low",
              evidence: [`servicePrincipalName: ${u.spn.join(", ")}`, `msDS-SupportedEncryptionTypes: 0x${(u.encTypes ?? 0).toString(16)}${rc4 ? " (RC4 ruxsat etilgan)" : ""}`, `pwdLastSet: ${u.pwdLastSet}`, `domen minPwdLength: ${W.policy.minPwdLength}`],
              impact: "Istalgan domen foydalanuvchisi service ticket so'rab, akkaunt parolini oflayn taxmin qilishga urinishi mumkin." + (priv ? " Akkauntda domen darajasidagi huquq bor." : ""),
              recommendation: "gMSA ga o'tkazing; bo'lmasa 25+ belgili tasodifiy parol, faqat AES, keraksiz SPN va huquqlarni olib tashlang. 4769 da TicketEncryptionType 0x17 ni kuzating.",
              attack: ["T1558.003"],
            });
          }
          if (u.uac & UAC.DONT_REQ_PREAUTH)
            add({ title: "Kerberos pre-authentication o'chirilgan (AS-REP roasting xavfi)", category: "ad-kerberos", asset: u.name, severity: "high", evidence: [`userAccountControl: ${u.uac} (DONT_REQ_PREAUTH 0x400000)`], impact: "Parolni bilmagan kishi ham AS-REP olib, parolni oflayn taxmin qilishga urinishi mumkin.", recommendation: "Pre-authentication ni yoqing va parolni almashtiring. 4768 da PreAuthType 0 ni kuzating.", attack: ["T1558.004"] });
          if (u.uac & UAC.DONT_EXPIRE_PASSWORD && u.pwdLastSet && year() - Number(u.pwdLastSet.slice(0, 4)) >= 3)
            add({ title: "Xizmat akkaunti paroli uzoq vaqt almashtirilmagan", category: "ad-hygiene", asset: u.name, severity: "low", evidence: [`pwdLastSet: ${u.pwdLastSet}`, "DONT_EXPIRE_PASSWORD"], impact: "Bir marta sizgan parol yillab ishlaydi.", recommendation: "Parolni almashtiring yoki gMSA ishlating." });
        }
        for (const d of delegation())
          add({
            title: `Kerberos delegatsiyasi: ${d.type}`, category: "ad-delegation", asset: d.account, severity: d.risk as Finding["severity"], evidence: [`${d.account} -> ${d.to}`],
            impact: d.type === "unconstrained" ? "Bu serverga ulangan foydalanuvchilarning TGT'lari server xotirasida qoladi: server egallansa, ular ham xavf ostida." : "Akkaunt egallansa, boshqa foydalanuvchilar nomidan nishon xizmatga kirish mumkin.",
            recommendation: "Kerak bo'lmasa olib tashlang; unconstrained o'rniga constrained/RBCD; Tier 0 akkauntlarni Protected Users yoki 'cannot be delegated' qiling.", attack: ["T1558"],
          });
        for (const a of W.aces.filter((x) => x.right === "DCSync" && tierOf(x.principal) !== 0))
          add({ title: "Tier 0 bo'lmagan akkauntda replikatsiya (DCSync) huquqi", category: "ad-acl", asset: a.principal, severity: "critical", evidence: ["DS-Replication-Get-Changes (1131f6aa-9c07-11d1-f79f-00c04fc2dcd2)", "DS-Replication-Get-Changes-All (1131f6ad-9c07-11d1-f79f-00c04fc2dcd2)"], impact: "Domendagi barcha akkaunt sirlari xavf ostida.", recommendation: RELS.DCSync.fix, attack: ["T1003.006"] });
        const start = bfs(edges(), "m.ergasheva", targetsOf("tier0"));
        if (start)
          add({ title: "Oddiy foydalanuvchidan Tier 0 gacha imtiyoz yo'li", category: "ad-path", asset: DOMAIN, severity: "critical", evidence: [pathText(start)], impact: "Bitta dispetcher akkaunti buzilsa, butun domen xavf ostida.", recommendation: "lab.ad.remediationPlan() qirralarini yoping va qayta tekshiring.", attack: ["T1078.002"] });
        for (const v of tiering().violations)
          add({ title: "Yuqori tier akkaunti quyi tier kompyuterida sessiya ochgan", category: "ad-tiering", asset: v.computer, severity: v.accountTier === 0 ? "high" : "medium", evidence: [`${v.account} (Tier ${v.accountTier}) -> ${v.computer} (Tier ${v.computerTier})`], impact: "Kompyuter egallansa, imtiyozli sessiya ham egallanadi.", recommendation: RELS.HasSession.fix, attack: ["T1078.002"] });
        for (const c of W.objs.filter((o) => o.kind === "computer"))
          for (const a of c.localAdmins.filter((x) => ["Dispatchers", "Domain Users", "Finance"].includes(x)))
            add({ title: "Oddiy foydalanuvchilar guruhi lokal administrator", category: "ad-hygiene", asset: c.name, severity: "high", evidence: [`${c.name} Administrators: ${a}`], impact: "Guruhning har a'zosi kompyuterni to'liq boshqaradi.", recommendation: RELS.AdminTo.fix, attack: ["T1078.002"] });
        for (const s of W.servers) {
          const checks: [string, ReturnType<typeof ntlm.relayCheck>][] = [["smb", ntlm.relayCheck({ protocol: "smb", signingRequired: s.smbSigningRequired })]];
          if (s.ldapSigningRequired !== undefined) checks.push(["ldap", ntlm.relayCheck({ protocol: "ldap", signingRequired: s.ldapSigningRequired })]);
          if (s.ldapChannelBinding !== undefined) checks.push(["ldaps", ntlm.relayCheck({ protocol: "ldaps", channelBinding: s.ldapChannelBinding })]);
          for (const [proto, r] of checks.filter((c) => c[1].relayable))
            add({ title: `NTLM relay'ga ochiq: ${proto}`, category: "ad-ntlm", asset: s.host, severity: s.host === DC ? "high" : "medium", evidence: [r.reason], impact: "Ushlangan NTLM autentifikatsiyasi boshqa xizmatga yo'naltirilishi mumkin.", recommendation: r.fix, attack: ["T1557.001"] });
        }
        if (W.policy.lockoutThreshold === 0) add({ title: "Domenda account lockout o'chirilgan", category: "ad-policy", asset: DOMAIN, severity: "medium", evidence: ["lockoutThreshold: 0"], impact: "Parol taxmin qilish urinishlari cheklanmaydi.", recommendation: "Lockout threshold va observation window belgilang, 4771/4625 ni kuzating.", attack: ["T1110"] });
        if (W.policy.machineAccountQuota > 0) add({ title: "Har foydalanuvchi domenga kompyuter qo'sha oladi", category: "ad-policy", asset: DOMAIN, severity: "low", evidence: [`ms-DS-MachineAccountQuota: ${W.policy.machineAccountQuota}`], impact: "Nazoratsiz kompyuter akkauntlari delegatsiya hujumlarida ishlatilishi mumkin.", recommendation: "ms-DS-MachineAccountQuota = 0, qo'shishni alohida guruhga bering." });
        const order = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
        return out.sort((a, b) => order[a.severity] - order[b.severity]).map((f, i) => ({ id: `AD-${String(i + 1).padStart(3, "0")}`, ...f }));
      };
      /** findings() jadvali. */
      const audit = () => {
        const list = findings();
        return { findings: list, print: () => table(list.map((f) => ({ id: f.id, daraja: f.severity, aktiv: f.asset, muammo: f.title })), ["id", "daraja", "aktiv", "muammo"]) };
      };

      // ------------------------------------------------ autentifikatsiya va telemetriya
      const computerOf = (q: string) => {
        const c = need(q);
        return c.kind === "computer" ? c : fail("ad", `${q} kompyuter emas`);
      };
      const logonEvent = (user: string, comp: Obj, type: number, pkg: "Kerberos" | "NTLM", src: string, ok: boolean) => {
        const base = { TargetUserName: user, TargetDomainName: ORG.netbios, LogonType: type, AuthenticationPackageName: pkg, IpAddress: ipOf(src), WorkstationName: need(src).name.replace(/\$$/, "") };
        if (ok) return dcEvent(4624, "logon", { ...base, TargetUserSid: need(user).sid }, comp.host, ipOf(src));
        return dcEvent(4625, "logon-failed", { ...base, Status: "0xc000006d", SubStatus: "0xc000006a" }, comp.host, ipOf(src));
      };
      /** 4768 (yoki 4771) va 4769: Kerberos almashinuvi DC logida qanday ko'rinadi. */
      const kerberosEvents = (u: Obj, svc: Obj, src: string, etype: number) => {
        const ip = `::ffff:${ipOf(src)}`;
        dcEvent(4768, "kerberos-tgt", { TargetUserName: u.name, TargetDomainName: REALM, ServiceName: "krbtgt", TicketEncryptionType: "0x12", PreAuthType: u.uac & UAC.DONT_REQ_PREAUTH ? "0" : "2", Status: "0x0", IpAddress: ip }, DC, ipOf(src));
        dcEvent(4769, "kerberos-tgs", { TargetUserName: `${u.name}@${REALM}`, TargetDomainName: REALM, ServiceName: svc.name, ServiceSid: svc.sid, TicketOptions: "0x40810000", TicketEncryptionType: `0x${etype.toString(16)}`, Status: "0x0", IpAddress: ip }, DC, ipOf(src));
      };
      const spnOwner = (spn: string) => W.objs.find((o) => o.spn.some((s) => s.toLowerCase() === spn.toLowerCase())) ?? (/^(cifs|http|host|ldap|rdp|termsrv)\//i.test(spn) ? W.objs.find((o) => o.host === spn.split("/")[1]) : undefined) ?? fail("ad.kerberos", `SPN topilmadi (KDC_ERR_S_PRINCIPAL_UNKNOWN): ${spn}`);
      /** Foydalanuvchi xizmatga Kerberos bilan ulanadi: ramziy xabarlar va DC hodisalari (4768, 4769). */
      const kerberosLogin = (o: { user: string; service: string; from?: string }) => {
        eng.authorize("ad", AD, `Kerberos almashinuvi: ${o.user} -> ${o.service}`);
        const u = need(o.user);
        const svc = spnOwner(o.service);
        const etype = svc.encTypes === undefined || svc.encTypes & (ENC.AES128 | ENC.AES256) ? 18 : 23;
        kerberosEvents(u, svc, o.from ?? "ws-101", etype);
        eng.advance(1);
        return kerberos.flow({ user: u.name, service: o.service, etype, preauth: !(u.uac & UAC.DONT_REQ_PREAUTH) });
      };
      /** O'quv logon hodisasi. ok=false: noto'g'ri parol (4771 Kerberos'da, 4776 NTLM'da, 4625 kompyuterda). */
      const logon = (o: { user: string; computer: string; type?: number; ok?: boolean; pkg?: "Kerberos" | "NTLM"; from?: string }) => {
        const comp = computerOf(o.computer);
        eng.authorize("ad", comp.host!, `logon sinovi: ${o.user}`);
        const u = need(o.user);
        const ok = o.ok ?? true;
        const pkg = o.pkg ?? "Kerberos";
        const src = o.from ?? o.computer;
        if (pkg === "NTLM") dcEvent(4776, "ntlm-validate", { PackageName: "MICROSOFT_AUTHENTICATION_PACKAGE_V1_0", TargetUserName: u.name, Workstation: need(src).name.replace(/\$$/, ""), Status: ok ? "0x0" : "0xc000006a" });
        else if (!ok) dcEvent(4771, "kerberos-preauth-failed", { TargetUserName: u.name, TargetSid: u.sid, ServiceName: `krbtgt/${REALM}`, Status: "0x18", PreAuthType: "2", IpAddress: `::ffff:${ipOf(src)}` }, DC, ipOf(src));
        const ev = logonEvent(u.name, comp, o.type ?? 3, pkg, src, ok);
        eng.advance(1);
        return ev;
      };
      /**
       * Grafdagi qirrani ta'sirsiz tasdiqlash: modelda hech narsa o'zgarmaydi, lekin himoyachi logida shu huquqdan
       * foydalanish qanday ko'rinishini yozadi va dalil qaytaradi.
       */
      const verifyEdge = (e: Edge) => {
        const from = need(e.from);
        const to = need(e.to);
        const real = edges().find((x) => x.from === from.name && x.to === to.name && x.rel === e.rel) ?? fail("ad.verifyEdge", `grafda bunday qirra yo'q: ${from.name} -[${e.rel}]-> ${to.name}`);
        eng.authorize("ad", to.kind === "computer" ? to.host! : AD, `ta'sirsiz tekshiruv: ${from.name} -[${e.rel}]-> ${to.name}`);
        const before = eng.telemetry.length;
        const who = { SubjectUserName: from.kind === "user" ? from.name : "pentest-audit", SubjectDomainName: ORG.netbios };
        if (e.rel === "AdminTo") logonEvent(who.SubjectUserName, to, 3, "Kerberos", "ws-101", true);
        else if (e.rel === "DCSync") dcEvent(4662, "directory-access", { ...who, ObjectServer: "DS", ObjectType: "domainDNS", ObjectName: DN, OperationType: "Object Access", AccessMask: "0x100", Properties: "{1131f6aa-9c07-11d1-f79f-00c04fc2dcd2} {1131f6ad-9c07-11d1-f79f-00c04fc2dcd2}" });
        else if (e.rel !== "MemberOf" && e.rel !== "HasSession")
          dcEvent(4662, "directory-access", { ...who, ObjectServer: "DS", ObjectType: to.kind, ObjectName: dnOf(to), OperationType: "Object Access", AccessMask: "0x20000", Properties: "READ_CONTROL (ACL o'qildi)" });
        else eng.emit({ source: "dc", kind: "ldap-query", host: DC, data: { filter: `(sAMAccountName=${e.rel === "MemberOf" ? from.name : to.name})`, attrs: ["memberOf"], resultCount: 1 } });
        eng.advance(5);
        return { confirmed: true, edge: real, evidence: `${from.name} -[${e.rel}]-> ${to.name}: konfiguratsiyada mavjud (o'zgartirish kiritilmadi)`, events: eng.telemetry.slice(before), ...RELS[e.rel] };
      };
      /**
       * Himoyachi nuqtai nazaridan o'zgarish: guruhga a'zo qo'shish (4728/4732/4756) yoki atribut yozish (5136).
       * Faqat model ichida, mashq uchun hodisa yaratadi; undo() bilan qaytariladi.
       */
      const simulateChange = (o: { actor: string; group: string; member: string }) => {
        eng.authorize("ad", AD, `o'quv o'zgarishi: ${o.member} -> ${o.group}`);
        const g = need(o.group);
        if (g.kind !== "group") fail("ad.simulateChange", `${o.group} guruh emas`);
        const m = need(o.member);
        if (g.members.includes(m.name)) fail("ad.simulateChange", `${m.name} allaqachon a'zo`);
        const actor = need(o.actor);
        const id = g.scope === "global" ? 4728 : g.scope === "universal" ? 4756 : 4732;
        const data = { MemberName: dnOf(m), MemberSid: m.sid, TargetUserName: g.name, TargetDomainName: ORG.netbios, TargetSid: g.sid, SubjectUserName: actor.name, SubjectDomainName: ORG.netbios };
        g.members.push(m.name);
        const event = dcEvent(id, "group-member-added", data);
        const change = dcEvent(5136, "directory-change", { SubjectUserName: actor.name, SubjectDomainName: ORG.netbios, DSName: DOMAIN, ObjectDN: dnOf(g), ObjectClass: "group", AttributeLDAPDisplayName: "member", AttributeValue: dnOf(m), OperationType: "%%14674" });
        eng.advance(2);
        return { events: [event, change], undo: () => void drop(g.members, m.name) };
      };
      /** Oddiy kunlik faoliyat hodisalari (detection mashqida "shovqin" sifatida). */
      const baseline = (n = 12) => {
        const rnd = prng(lab.seed);
        const pairs: [string, string, string][] = [["m.ergasheva", "ws-101", "cifs/fs01.corp.avtopark.test"], ["b.aliyev", "ws-102", "cifs/fs01.corp.avtopark.test"], ["a.karimov", "ws-103", "HTTP/intranet.corp.avtopark.test"]];
        for (let i = 0; i < n; i++) {
          const [user, ws, spn] = pairs[Math.floor(rnd() * pairs.length)];
          kerberosEvents(need(user), spnOwner(spn), ws, 18);
          eng.advance(1);
        }
      };
      /**
       * Etalon aniqlash qoidalari (DC hodisalari ustida). O'quvchi o'z funksiyasini yozib natijani shu bilan solishtiradi.
       * Diqqat: DONT_REQ_PREAUTH akkauntining oddiy logon'i ham PreAuthType 0 beradi (baseline'da ko'rinadi), ya'ni alert
       * hujum isboti emas: manba kompyuter va vaqt bilan tekshiriladi.
       */
      const detect = (events: TEvent[] = eng.telemetry) => {
        const alerts: { rule: string; time: string; subject: string; reason: string; attack: string }[] = [];
        const fails = new Map<string, Set<string>>();
        for (const ev of events.filter((e) => e.source === "dc")) {
          const d = ev.data as Record<string, string | number>;
          const add = (rule: string, subject: string, reason: string, attack: string) => alerts.push({ rule, time: ev.time, subject, reason, attack });
          if (d.eventId === 4769 && d.TicketEncryptionType === "0x17" && !String(d.ServiceName).endsWith("$") && d.ServiceName !== "krbtgt") add("kerberoast-rc4", String(d.TargetUserName), `RC4 service ticket: ${d.ServiceName}`, "T1558.003");
          if (d.eventId === 4768 && d.PreAuthType === "0") add("asrep-no-preauth", String(d.TargetUserName), "pre-authentication'siz TGT so'rovi", "T1558.004");
          if (d.eventId === 4662 && String(d.Properties).includes("1131f6ad") && !String(d.SubjectUserName).endsWith("$")) add("dcsync", String(d.SubjectUserName), "DC bo'lmagan subyekt replikatsiya huquqini ishlatdi", "T1003.006");
          if ((d.eventId === 4728 || d.eventId === 4732 || d.eventId === 4756) && tier0Groups.includes(String(d.TargetUserName))) add("tier0-group-change", String(d.SubjectUserName), `${d.TargetUserName} ga a'zo qo'shildi`, "T1098");
          if (d.eventId === 4771 && d.Status === "0x18") {
            const set = fails.get(String(d.IpAddress)) ?? new Set<string>();
            fails.set(String(d.IpAddress), set.add(String(d.TargetUserName)));
            if (set.size === 5) add("password-spray", String(d.IpAddress), "bir manbadan 5 ta turli akkauntda noto'g'ri parol", "T1110.003");
          }
        }
        return alerts;
      };

      // ------------------------------------------------ service ticket tekshiruvi (ramziy)
      /** SPN'li akkaunt uchun ticket so'rovi modeli: faqat etype va xavf bahosi; ticket yoki hash qaytarilmaydi. */
      const roastCheck = (account: string, from = "ws-101") => {
        const a = need(account);
        if (a.kind !== "user" || !a.spn.length) fail("ad.roastCheck", `${account} da SPN yo'q`);
        eng.authorize("ad", AD, `ta'sirsiz SPN tekshiruvi: ${a.name}`);
        const rc4 = !!((a.encTypes ?? 0) & ENC.RC4);
        const etype = rc4 ? 23 : 18;
        kerberosEvents(need("m.ergasheva"), a, from, etype);
        eng.advance(2);
        return { account: a.name, spn: a.spn[0], etype: `0x${etype.toString(16)}`, etypeName: kerberos.etypes[etype], atRisk: !a.gmsa && rc4, note: a.gmsa ? "gMSA: uzun tasodifiy parol, oflayn taxmin amaliy emas" : "Xavf parol kuchiga bog'liq; bu model parolni bilmaydi va sinamaydi." };
      };

      return {
        domain: () => ({ name: DOMAIN, netbios: ORG.netbios, sid: SID, dn: DN, ...W.policy }),
        UAC,
        /** userAccountControl sonini bayroq nomlariga ajratadi. */
        uacFlags: (n: number) => Object.entries(UAC).filter(([, v]) => n & v).map(([k]) => k),
        /** LDAP qidiruvi (RFC 4515). attrs berilmasa sAMAccountName va distinguishedName. */
        ldap: (filter: string, attrs: string[] = ["sAMAccountName", "distinguishedName"]) => {
          const tree = parseFilter(filter);
          eng.authorize("ad", AD, `LDAP: ${filter}`);
          const res = W.objs
            .map(entry)
            .filter((e) => match(e, tree))
            .map((e) => {
              if (attrs.includes("*")) return e;
              const row: Entry = {};
              for (const a of attrs) {
                const k = Object.keys(e).find((x) => x.toLowerCase() === a.toLowerCase());
                if (k) row[k] = e[k];
              }
              return row;
            });
          eng.advance(1);
          // 1644 Directory Service logiga faqat diagnostika yoqilgan bo'lsa yoziladi; odatda LDAP so'rovi ko'rinmaydi
          eng.emit({ source: "dc", kind: "ldap-query", host: DC, data: { filter, attrs, resultCount: res.length, ...(ldap1644 ? { eventId: 1644 } : {}) } });
          return res;
        },
        /** DC da LDAP diagnostika (1644) yozuvini yoqish. */
        setAuditing: (o: { ldap1644?: boolean }) => {
          ldap1644 = o.ldap1644 ?? ldap1644;
        },
        graph, fix, remediationPlan, harden, hardenServer, delegation, tiering, findings, audit,
        kerberos: kerberosLogin, logon, verifyEdge, roastCheck, simulateChange, baseline, detect,
        servers: () => W.servers.map((s) => ({ ...s })),
      };
    }
    return { make };
  })();

  PT.kerberos = kerberos;
  PT.ntlm = ntlm;
  INSTALL.push((lab) => {
    lab.ad = adModel.make(lab);
  });

  // ================================================================ 70-cloud.ts
  // Cloud va konteyner muhitini baholash (8-modul, 65-71 darslar). Uch qism:
  //   PT.iam     - AWS'ga o'xshash IAM policy evaluation (sof funksiyalar, dunyosiz);
  //   PT.k8s     - Kubernetes RBAC (canI, xavfli ruxsatlar) va Pod Security Standards tekshiruvi (sof funksiyalar);
  //   lab.cloud  - o'ylab topilgan akkaunt 111122223333: identity, enumeratsiya (CloudTrail izi bilan), imtiyoz
  //                yo'llari grafi, S3, security group, IMDSv1/v2 modeli, topilmalar.
  // Hammasi xotiradagi model: hech qanday AWS yoki Kubernetes API chaqirilmaydi, kalitlar AWS hujjatlaridagi namunalar.
  //
  //   const L = pt.lab();
  //   const me = L.cloud.whoami("AKIAIOSFODNN7EXAMPLE");
  //   L.cloud.enumerate(me);
  //   L.cloud.privescPaths(me);
  //   L.cloud.printTrail();
  (() => {
    const ACC = ORG.cloudAccount;

    // ================================================================ IAM policy evaluation
    // Manba: https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic_policy-eval-denyallow.html
    //        https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_elements_condition_operators.html
    // Modelda yo'q: RCP, NotPrincipal, ForAllValues/ForAnyValue, Numeric/Date operatorlar, federated user.
    type Cond = Record<string, Record<string, string | string[]>>;
    type Statement = {
      Sid?: string;
      Effect: "Allow" | "Deny";
      Principal?: string | { AWS?: string | string[]; Service?: string | string[] };
      Action?: string | string[];
      NotAction?: string | string[];
      Resource?: string | string[];
      NotResource?: string | string[];
      Condition?: Cond;
    };
    type Policy = { name: string; Version?: string; Statement: Statement[] };
    type Ctx = Record<string, string | boolean | string[]>;
    type Request = { principal: string; action: string; resource: string; context?: Ctx; resourceAccount?: string };
    type PolicySet = {
      identity?: Policy[];
      resource?: Policy;
      boundary?: Policy;
      scp?: Policy[];
      session?: Policy;
      /** IAM role trust policy va KMS key policy kabi: resource policy'da aniq Allow shart. */
      resourceAllowRequired?: boolean;
    };
    type Matched = { policy: string; type: string; sid: string; effect: "Allow" | "Deny" };
    type Decision = { decision: "Allow" | "ExplicitDeny" | "ImplicitDeny"; allowed: boolean; reason: string; matched: Matched[]; steps: string[] };

    const list = (x: string | string[] | undefined): string[] => (x === undefined ? [] : Array.isArray(x) ? x : [x]);

    /** `*` (istalgancha belgi) va `?` (bitta belgi) bilan moslash. */
    function wildcard(pattern: string, value: string, ignoreCase = false): boolean {
      const re = pattern.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".");
      return new RegExp(`^${re}$`, ignoreCase ? "i" : "").test(value);
    }
    const ctxGet = (ctx: Ctx, key: string): string[] | undefined => {
      const k = Object.keys(ctx).find((x) => x.toLowerCase() === key.toLowerCase());
      if (k === undefined) return undefined;
      const v = ctx[k];
      return Array.isArray(v) ? v : [String(v)];
    };
    /** Policy o'zgaruvchilari: ${aws:username} kabi. Kontekstda yo'q bo'lsa matn o'zicha qoladi (mos kelmaydi). */
    const subst = (s: string, ctx: Ctx) => s.replace(/\$\{([^}]+)\}/g, (all, k: string) => ctxGet(ctx, k)?.[0] ?? all);

    /** Action nomi mosmi (katta-kichik harf farqsiz): matchAction("s3:Get*", "s3:GetObject"). */
    const matchAction = (pattern: string, action: string) => wildcard(pattern, action, true);
    /** ARN mosmi (harf farqli), policy o'zgaruvchilari bilan. */
    const matchResource = (pattern: string, resource: string, ctx: Ctx = {}) => wildcard(subst(pattern, ctx), resource);

    const OPS: Record<string, { neg: boolean; test: (policy: string, actual: string) => boolean }> = {
      StringEquals: { neg: false, test: (p, a) => p === a },
      StringNotEquals: { neg: true, test: (p, a) => p === a },
      StringEqualsIgnoreCase: { neg: false, test: (p, a) => p.toLowerCase() === a.toLowerCase() },
      StringLike: { neg: false, test: (p, a) => wildcard(p, a) },
      StringNotLike: { neg: true, test: (p, a) => wildcard(p, a) },
      ArnEquals: { neg: false, test: (p, a) => wildcard(p, a) },
      ArnLike: { neg: false, test: (p, a) => wildcard(p, a) },
      IpAddress: { neg: false, test: (p, a) => inCidr(a, p) },
      NotIpAddress: { neg: true, test: (p, a) => inCidr(a, p) },
      Bool: { neg: false, test: (p, a) => p.toLowerCase() === a.toLowerCase() },
    };
    /**
     * Condition bloki bajariladimi. Operatorlar va kalitlar orasida AND, bitta kalitning qiymatlari orasida OR.
     * Kalit so'rovda yo'q bo'lsa: oddiy operator - false, inkor operator (StringNotEquals, NotIpAddress) - true,
     * ...IfExists - true. "Null": "true" - kalit yo'qligini talab qiladi.
     */
    function matchCondition(cond: Cond | undefined, ctx: Ctx = {}): boolean {
      for (const [opName, keys] of Object.entries(cond ?? {})) {
        const ifExists = opName.endsWith("IfExists");
        const base = ifExists ? opName.slice(0, -8) : opName;
        for (const [key, expected] of Object.entries(keys)) {
          const actual = ctxGet(ctx, key);
          if (base === "Null") {
            if (String(actual === undefined) !== list(expected)[0]) return false;
            continue;
          }
          const op = OPS[base] ?? fail("iam.condition", `modelda yo'q operator: ${opName} (bor: ${Object.keys(OPS).join(", ")}, Null, ...IfExists)`);
          if (actual === undefined) {
            if (ifExists || op.neg) continue;
            return false;
          }
          const hit = actual.some((a) => list(expected).some((p) => op.test(subst(p, ctx), a)));
          if (hit === op.neg) return false;
        }
      }
      return true;
    }

    const rootArn = (acc: string) => `arn:aws:iam::${acc}:root`;
    const accountOf = (arn: string) => /^arn:aws:(?:iam|sts)::(\d{12}):/.exec(arn)?.[1];
    /** arn:aws:sts::ACC:assumed-role/NAME/SESSION -> role ARN. */
    const roleOfSession = (arn: string) => {
      const m = /^arn:aws:sts::(\d{12}):assumed-role\/([^/]+)\//.exec(arn);
      return m ? `arn:aws:iam::${m[1]}:role/${m[2]}` : undefined;
    };
    /** Principal qanday mos keldi: to'g'ridan-to'g'ri, role ARN orqali yoki akkauntga delegatsiya. */
    function principalMatch(st: Statement, principal: string): "direct" | "role" | "account" | null {
      const p = st.Principal;
      if (p === undefined) return null;
      const all = typeof p === "string" ? [p] : [...list(p.AWS), ...list(p.Service)];
      if (all.includes("*") || all.includes(principal)) return "direct";
      const role = roleOfSession(principal);
      if (role && all.includes(role)) return "role";
      const acc = accountOf(principal);
      if (acc && (all.includes(acc) || all.includes(rootArn(acc)))) return "account";
      return null;
    }
    function statementApplies(st: Statement, req: Request, ctx: Ctx, isResource: boolean): boolean {
      if (isResource && !principalMatch(st, req.principal)) return false;
      if (st.Action !== undefined) {
        if (!list(st.Action).some((a) => matchAction(a, req.action))) return false;
      } else if (st.NotAction !== undefined) {
        if (list(st.NotAction).some((a) => matchAction(a, req.action))) return false;
      } else return false;
      if (st.Resource !== undefined) {
        if (!list(st.Resource).some((r) => matchResource(r, req.resource, ctx))) return false;
      } else if (st.NotResource !== undefined) {
        if (list(st.NotResource).some((r) => matchResource(r, req.resource, ctx))) return false;
      } else if (!isResource) return false;
      return matchCondition(st.Condition, ctx);
    }

    /**
     * So'rovga ruxsat bormi. Tartib: istalgan policy'da explicit Deny > SCP > resource-based > identity >
     * permissions boundary > session policy. Hech narsa Allow demasa - implicit deny.
     * Cross-account (resourceAccount boshqa): identity VA resource policy ikkalasi ham Allow berishi shart.
     */
    function evaluate(req: Request, set: PolicySet): Decision {
      const ctx: Ctx = { "aws:PrincipalArn": roleOfSession(req.principal) ?? req.principal, ...(req.context ?? {}) };
      const anonymous = req.principal === "anonymous";
      const groups: { type: string; policies: Policy[] }[] = [
        { type: "scp", policies: anonymous ? [] : set.scp ?? [] },
        { type: "resource", policies: set.resource ? [set.resource] : [] },
        { type: "identity", policies: set.identity ?? [] },
        { type: "boundary", policies: set.boundary ? [set.boundary] : [] },
        { type: "session", policies: set.session ? [set.session] : [] },
      ];
      const matched: Matched[] = [];
      const steps: string[] = [];
      for (const g of groups)
        for (const p of g.policies)
          p.Statement.forEach((st, i) => {
            if (statementApplies(st, req, ctx, g.type === "resource")) matched.push({ policy: p.name, type: g.type, sid: st.Sid ?? `#${i + 1}`, effect: st.Effect });
          });
      const done = (decision: Decision["decision"], reason: string): Decision => {
        steps.push(`${decision}: ${reason}`);
        return { decision, allowed: decision === "Allow", reason, matched, steps };
      };
      const denies = matched.filter((m) => m.effect === "Deny");
      if (denies.length) return done("ExplicitDeny", `explicit Deny: ${denies.map((d) => `${d.policy}/${d.sid} (${d.type})`).join(", ")}`);
      steps.push("explicit Deny yo'q");
      const allows = (type: string) => matched.some((m) => m.type === type && m.effect === "Allow");
      if (!anonymous && set.scp?.length) {
        if (!allows("scp")) return done("ImplicitDeny", "SCP bu amalga Allow bermaydi");
        steps.push("SCP ruxsat beradi (SCP o'zi huquq bermaydi, faqat chegaralaydi)");
      }
      let grant: "direct" | "role" | "account" | null = null;
      for (const st of set.resource?.Statement ?? []) {
        if (st.Effect !== "Allow" || !statementApplies(st, req, ctx, true)) continue;
        const how = principalMatch(st, req.principal);
        if (how === "direct" || (how === "role" && grant !== "direct") || (how === "account" && !grant)) grant = how;
      }
      const cross = !anonymous && req.resourceAccount !== undefined && accountOf(req.principal) !== req.resourceAccount;
      if (anonymous) return grant ? done("Allow", "resource policy istalgan kishiga (Principal *) ruxsat beradi") : done("ImplicitDeny", "anonim so'rovga resource policy ruxsat bermaydi");
      if (cross && !grant) return done("ImplicitDeny", "cross-account: resource policy bu akkauntga ruxsat bermagan");
      if (set.resourceAllowRequired && !grant) return done("ImplicitDeny", "bu resursda (trust/key policy) aniq Allow shart");
      const directAllow = !cross && grant === "direct";
      // Role session ARN'ga berilgan ruxsat va IAM user ARN'ga berilgan ruxsat boundary bilan cheklanmaydi.
      if (directAllow) return done("Allow", "resource policy shu principal'ning o'ziga ruxsat beradi (bir akkaunt ichida identity va boundary'dagi implicit deny ta'sir qilmaydi)");
      const roleGrant = !cross && grant === "role";
      if (!roleGrant) {
        if (!allows("identity")) return done("ImplicitDeny", "identity policy'larda Allow yo'q");
        steps.push("identity policy Allow beradi");
      } else steps.push("resource policy role ARN'ga Allow beradi");
      if (set.boundary) {
        if (!allows("boundary")) return done("ImplicitDeny", `permissions boundary (${set.boundary.name}) ruxsat bermaydi`);
        steps.push("permissions boundary ruxsat beradi");
      }
      if (set.session) {
        if (!allows("session")) return done("ImplicitDeny", "session policy ruxsat bermaydi");
        steps.push("session policy ruxsat beradi");
      }
      return done("Allow", "barcha chegaralardan o'tdi va Allow bor");
    }
    /** evaluate() qadamlarini chop etadi va natijani qaytaradi. */
    function explain(req: Request, set: PolicySet): Decision {
      const d = evaluate(req, set);
      console.log([`So'rov: ${req.principal} -> ${req.action} ${req.resource}`, ...d.steps.map((s, i) => `  ${i + 1}. ${s}`)].join("\n"));
      return d;
    }
    /** Ortiqcha ruxsatlarni topadi (least privilege tekshiruvi). Qaytadi: [{ sid, severity, issue }]. */
    function lint(policy: Policy) {
      const out: { sid: string; severity: "critical" | "high" | "medium"; issue: string }[] = [];
      policy.Statement.forEach((st, i) => {
        if (st.Effect !== "Allow") return;
        const sid = st.Sid ?? `#${i + 1}`;
        const acts = list(st.Action);
        const anyRes = list(st.Resource).includes("*");
        const add = (severity: "critical" | "high" | "medium", issue: string) => out.push({ sid, severity, issue });
        if (acts.includes("*") && anyRes) add("critical", "Action * va Resource *: to'liq administrator");
        if (st.NotAction !== undefined) add("high", "Allow + NotAction: ro'yxatdan tashqari hamma amal (kelajakdagilari ham) ochiladi");
        if (st.Principal !== undefined && principalMatch(st, "anonymous") === "direct") add("high", st.Condition ? "Principal *: hamma uchun ochiq; Condition haqiqatan cheklayotganini tekshiring" : "Principal *: hamma uchun ochiq");
        if (anyRes && acts.some((a) => matchAction(a, "iam:PassRole"))) add("high", "iam:PassRole Resource *: istalgan role'ni servisga biriktirish mumkin");
        for (const a of acts) if (a !== "*" && a.includes("*") && /^(iam|sts|s3|lambda|ec2|kms):/i.test(a) && anyRes) add("medium", `${a} Resource *: keng wildcard`);
      });
      return out;
    }

    const pol = (name: string, ...Statement: Statement[]): Policy => ({ name, Version: "2012-10-17", Statement });
    const allow = (Action: string | string[], Resource: string | string[] = "*", extra: Partial<Statement> = {}): Statement => ({ Effect: "Allow", Action, Resource, ...extra });
    const deny = (Action: string | string[], Resource: string | string[] = "*", extra: Partial<Statement> = {}): Statement => ({ Effect: "Deny", Action, Resource, ...extra });

    /** Mashq uchun namunaviy holatlar: o'quvchining evaluator'i shu so'rovlarda model bilan solishtiriladi. */
    function cases(): { name: string; request: Request; policies: PolicySet; expected: Decision["decision"] }[] {
      const u = `arn:aws:iam::${ACC}:user/demo`;
      const obj = "arn:aws:s3:::demo-bucket/a.txt";
      const read = pol("read", allow("s3:Get*", "arn:aws:s3:::demo-bucket/*"));
      const mk = (name: string, policies: PolicySet, context: Ctx = {}, action = "s3:GetObject") => {
        const request = { principal: u, action, resource: obj, context };
        return { name, request, policies, expected: evaluate(request, policies).decision };
      };
      return [
        mk("oddiy allow", { identity: [read] }),
        mk("hech narsa yo'q", { identity: [] }),
        mk("deny ustun", { identity: [read, pol("no", deny("s3:*"))] }),
        mk("boundary cheklaydi", { identity: [read], boundary: pol("b", allow("ec2:*")) }),
        mk("SCP cheklaydi", { identity: [read], scp: [pol("scp", allow("ec2:*"))] }),
        mk("resource policy userga", { resource: pol("bp", allow("s3:GetObject", obj, { Principal: { AWS: u } })) }),
        mk("IP sharti bajarilmadi", { identity: [pol("ip", allow("s3:GetObject", "*", { Condition: { IpAddress: { "aws:SourceIp": "10.20.0.0/16" } } }))] }, { "aws:SourceIp": "203.0.113.50" }),
        mk("MFA deny kalit yo'qligida ishlamaydi", { identity: [read, pol("mfa", deny("*", "*", { Condition: { Bool: { "aws:MultiFactorAuthPresent": "false" } } }))] }),
        mk("BoolIfExists bilan ishlaydi", { identity: [read, pol("mfa", deny("*", "*", { Condition: { BoolIfExists: { "aws:MultiFactorAuthPresent": "false" } } }))] }),
      ];
    }
    /** fn(request, policies) -> "Allow" | "ExplicitDeny" | "ImplicitDeny" funksiyangizni cases() bilan tekshiradi. */
    function grade(fn: (request: Request, policies: PolicySet) => string) {
      const results = cases().map((c) => {
        const got = fn(c.request, c.policies);
        return { name: c.name, expected: c.expected, got, ok: got === c.expected };
      });
      return { passed: results.filter((r) => r.ok).length, total: results.length, results };
    }

    PT.iam = { evaluate, explain, lint, matchAction, matchResource, matchCondition, cases, grade };

    // ================================================================ Kubernetes RBAC va Pod Security Standards
    // Manba: https://kubernetes.io/docs/reference/access-authn-authz/rbac/
    //        https://kubernetes.io/docs/concepts/security/pod-security-standards/
    // RBAC faqat ruxsat beradi (deny qoidasi yo'q). Modelda yo'q: aggregated ClusterRole, nonResourceURLs.
    type Rule = { apiGroups: string[]; resources: string[]; verbs: string[]; resourceNames?: string[] };
    type Role = { kind: "Role" | "ClusterRole"; name: string; namespace?: string; rules: Rule[] };
    type Subject = { kind: "User" | "Group" | "ServiceAccount"; name: string; namespace?: string };
    type Binding = { kind: "RoleBinding" | "ClusterRoleBinding"; name: string; namespace?: string; subjects: Subject[]; roleRef: { kind: "Role" | "ClusterRole"; name: string } };
    type Rbac = { roles: Role[]; bindings: Binding[] };
    type Who = string | { user: string; groups?: string[] };

    type SecurityContext = {
      privileged?: boolean;
      allowPrivilegeEscalation?: boolean;
      runAsNonRoot?: boolean;
      runAsUser?: number;
      readOnlyRootFilesystem?: boolean;
      procMount?: string;
      capabilities?: { add?: string[]; drop?: string[] };
      seccompProfile?: { type: string };
      appArmorProfile?: { type: string };
      seLinuxOptions?: { type?: string; user?: string; role?: string };
      windowsOptions?: { hostProcess?: boolean };
      cgroupOptions?: { mountMode?: string };
    };
    type Probe = { httpGet?: { host?: string; port?: number }; tcpSocket?: { host?: string; port?: number } };
    type Container = {
      name: string;
      image: string;
      securityContext?: SecurityContext;
      ports?: { containerPort: number; hostPort?: number }[];
      hostCgroupNamespace?: boolean;
      livenessProbe?: Probe;
      readinessProbe?: Probe;
      startupProbe?: Probe;
      lifecycle?: { postStart?: Probe; preStop?: Probe };
    };
    type Volume = { name: string; [type: string]: unknown };
    type Pod = {
      metadata: { name: string; namespace?: string; annotations?: Record<string, string> };
      spec: {
        serviceAccountName?: string;
        automountServiceAccountToken?: boolean;
        hostNetwork?: boolean;
        hostPID?: boolean;
        hostIPC?: boolean;
        securityContext?: SecurityContext & { sysctls?: { name: string; value: string }[] };
        containers: Container[];
        initContainers?: Container[];
        ephemeralContainers?: Container[];
        volumes?: Volume[];
      };
    };

    const BASE_CAPS = "AUDIT_WRITE CHOWN DAC_OVERRIDE FOWNER FSETID KILL MKNOD NET_BIND_SERVICE SETFCAP SETGID SETPCAP SETUID SYS_CHROOT".split(" ");
    const SAFE_SYSCTLS = [
      "kernel.shm_rmid_forced",
      ...("ip_local_port_range ip_unprivileged_port_start tcp_syncookies ping_group_range ip_local_reserved_ports tcp_keepalive_time tcp_fin_timeout " +
        "tcp_keepalive_intvl tcp_keepalive_probes tcp_rmem tcp_wmem tcp_slow_start_after_idle tcp_notsent_lowat")
        .split(" ")
        .map((s) => `net.ipv4.${s}`),
    ];
    const RESTRICTED_VOLUMES = ["configMap", "csi", "downwardAPI", "emptyDir", "ephemeral", "persistentVolumeClaim", "projected", "secret"];
    type Violation = { control: string; level: "baseline" | "restricted"; field: string; value: unknown; message: string };

    /** Pod'ni Pod Security Standards darajasiga tekshiradi (restricted baseline'ni ham o'z ichiga oladi). */
    function checkPod(pod: Pod, level: "baseline" | "restricted" = "baseline") {
      const v: Violation[] = [];
      const add = (lv: Violation["level"], control: string, field: string, value: unknown, message: string) => v.push({ control, level: lv, field, value, message });
      const s = pod.spec;
      const ps = s.securityContext ?? {};
      const containers = (["containers", "initContainers", "ephemeralContainers"] as const).flatMap((k) => (s[k] ?? []).map((c, i) => ({ c, path: `spec.${k}[${i}]` })));
      const contexts = [{ sc: ps as SecurityContext, path: "spec" }, ...containers.map(({ c, path }) => ({ sc: c.securityContext ?? {}, path }))];
      for (const k of ["hostNetwork", "hostPID", "hostIPC"] as const) if (s[k]) add("baseline", "Host Namespaces", `spec.${k}`, true, `${k}: host namespace'i ulashilgan`);
      for (const { sc, path } of contexts) {
        const f = `${path}.securityContext`;
        if (sc.windowsOptions?.hostProcess) add("baseline", "HostProcess", `${f}.windowsOptions.hostProcess`, true, "HostProcess container taqiqlanadi");
        const aa = sc.appArmorProfile?.type;
        if (aa !== undefined && !["RuntimeDefault", "Localhost"].includes(aa)) add("baseline", "AppArmor", `${f}.appArmorProfile.type`, aa, "AppArmor o'chirilgan");
        const se = sc.seLinuxOptions;
        if (se?.type && !["container_t", "container_init_t", "container_kvm_t", "container_engine_t"].includes(se.type)) add("baseline", "SELinux", `${f}.seLinuxOptions.type`, se.type, "ruxsat etilmagan SELinux type");
        if (se?.user || se?.role) add("baseline", "SELinux", `${f}.seLinuxOptions`, se.user ?? se.role, "SELinux user/role o'rnatish taqiqlanadi");
        if (sc.seccompProfile?.type === "Unconfined") add("baseline", "Seccomp", `${f}.seccompProfile.type`, "Unconfined", "seccomp o'chirilgan");
      }
      for (const [key, val] of Object.entries(pod.metadata.annotations ?? {}))
        if (key.startsWith("container.apparmor.security.beta.kubernetes.io/") && val !== "runtime/default" && !val.startsWith("localhost/"))
          add("baseline", "AppArmor", `metadata.annotations["${key}"]`, val, "AppArmor o'chirilgan");
      for (const x of ps.sysctls ?? []) if (!SAFE_SYSCTLS.includes(x.name)) add("baseline", "Sysctls", "spec.securityContext.sysctls", x.name, "xavfsiz ro'yxatda yo'q sysctl");
      (s.volumes ?? []).forEach((vol, i) => {
        if (vol.hostPath !== undefined) add("baseline", "HostPath Volumes", `spec.volumes[${i}].hostPath`, vol.hostPath, "node fayl tizimi pod'ga ulangan");
        else if (level === "restricted" && !RESTRICTED_VOLUMES.some((t) => vol[t] != null)) add("restricted", "Volume Types", `spec.volumes[${i}]`, vol.name, "ruxsat etilmagan volume turi");
      });
      for (const { c, path } of containers) {
        const sc = c.securityContext ?? {};
        const f = `${path}.securityContext`;
        if (sc.privileged) add("baseline", "Privileged Containers", `${f}.privileged`, true, "privileged container himoya mexanizmlarining ko'pini o'chiradi");
        for (const cap of sc.capabilities?.add ?? []) if (!BASE_CAPS.includes(cap)) add("baseline", "Capabilities", `${f}.capabilities.add`, cap, `${cap} qo'shish taqiqlanadi`);
        for (const p of c.ports ?? []) if (p.hostPort) add("baseline", "Host Ports", `${path}.ports.hostPort`, p.hostPort, "hostPort ishlatilgan");
        for (const probe of [c.livenessProbe, c.readinessProbe, c.startupProbe, c.lifecycle?.postStart, c.lifecycle?.preStop]) {
          const host = probe?.httpGet?.host ?? probe?.tcpSocket?.host;
          if (host) add("baseline", "Host Probes / Lifecycle Hooks", `${path}: probe/hook host`, host, "probe'da host maydoni taqiqlanadi (v1.34+)");
        }
        if (c.hostCgroupNamespace) add("baseline", "Host Namespaces", `${path}.hostCgroupNamespace`, true, "host cgroup namespace'i");
        if (sc.procMount !== undefined && sc.procMount !== "Default") add("baseline", "/proc Mount Type", `${f}.procMount`, sc.procMount, "/proc niqoblari o'chirilgan");
        if (level !== "restricted") continue;
        if (sc.allowPrivilegeEscalation !== false) add("restricted", "Privilege Escalation", `${f}.allowPrivilegeEscalation`, sc.allowPrivilegeEscalation, "aniq false bo'lishi kerak");
        if (sc.runAsNonRoot === false || (sc.runAsNonRoot === undefined && ps.runAsNonRoot !== true)) add("restricted", "Running as Non-root", `${f}.runAsNonRoot`, sc.runAsNonRoot, "runAsNonRoot: true kerak (container yoki pod darajasida)");
        if (sc.seccompProfile === undefined && ps.seccompProfile === undefined) add("restricted", "Seccomp", `${f}.seccompProfile.type`, undefined, "RuntimeDefault yoki Localhost aniq ko'rsatilishi kerak");
        if (!sc.capabilities?.drop?.includes("ALL")) add("restricted", "Capabilities", `${f}.capabilities.drop`, sc.capabilities?.drop, "drop: [ALL] kerak");
        for (const cap of sc.capabilities?.add ?? []) if (cap !== "NET_BIND_SERVICE") add("restricted", "Capabilities", `${f}.capabilities.add`, cap, "faqat NET_BIND_SERVICE qo'shish mumkin");
        if (sc.cgroupOptions?.mountMode !== undefined && sc.cgroupOptions.mountMode !== "ReadOnly") add("restricted", "Cgroup Options", `${f}.cgroupOptions.mountMode`, sc.cgroupOptions.mountMode, "cgroup'ga yozish taqiqlanadi");
      }
      if (level === "restricted")
        for (const { sc, path } of contexts) if (sc.runAsUser === 0) add("restricted", "Running as Non-root user", `${path}.securityContext.runAsUser`, 0, "runAsUser: 0 (root)");
      return { pod: pod.metadata.name, level, pass: v.length === 0, violations: v };
    }

    const CAP_RISK: Record<string, string> = {
      SYS_ADMIN: "juda keng huquq (mount va boshqalar): amalda root'ga yaqin",
      SYS_PTRACE: "boshqa jarayonlar xotirasini kuzatish",
      SYS_MODULE: "node kerneliga modul yuklash",
      NET_ADMIN: "tarmoq sozlamalarini o'zgartirish",
      DAC_READ_SEARCH: "fayl o'qish ruxsat tekshiruvini chetlab o'qish",
    };
    /** Konteyner xavflari (PSS'dan tashqari tushuntirish bilan). automount: SA sozlamasi (pod'da berilmasa). */
    function auditPod(pod: Pod, saAutomount?: boolean) {
      const out: { severity: "critical" | "high" | "medium" | "low"; issue: string; fix: string }[] = [];
      const add = (severity: "critical" | "high" | "medium" | "low", issue: string, fix: string) => out.push({ severity, issue, fix });
      const s = pod.spec;
      for (const c of [...s.containers, ...(s.initContainers ?? [])]) {
        const sc = c.securityContext ?? {};
        if (sc.privileged) add("critical", `${c.name}: privileged - node qurilmalari va kerneliga keng kirish`, "privileged: false, kerakli bitta capability'ni bering");
        for (const cap of sc.capabilities?.add ?? []) if (CAP_RISK[cap]) add("high", `${c.name}: CAP_${cap} - ${CAP_RISK[cap]}`, "capabilities.drop: [ALL] va faqat zarurini qo'shing");
        if (sc.readOnlyRootFilesystem !== true) add("low", `${c.name}: root fayl tizimi yoziladigan`, "readOnlyRootFilesystem: true");
      }
      for (const vol of s.volumes ?? []) {
        const path = (vol.hostPath as { path?: string } | undefined)?.path;
        if (path === undefined) continue;
        const sock = /(docker|containerd|crio)\.sock$/.test(path);
        add(sock || path === "/" ? "critical" : "high", sock ? `hostPath ${path}: container runtime soketi - node'ni boshqarish imkoni` : `hostPath ${path}: node fayllari pod ichida`, "hostPath'ni olib tashlang (emptyDir, PVC yoki projected volume)");
      }
      if (s.hostPID) add("high", "hostPID: node jarayonlari ko'rinadi", "hostPID: false");
      if (s.hostNetwork) add("high", "hostNetwork: node tarmog'i (metadata servisi ham) ochiq", "hostNetwork: false");
      if (s.automountServiceAccountToken ?? saAutomount ?? true) add("medium", "service account token avtomatik ulanadi", "API kerak bo'lmasa automountServiceAccountToken: false");
      return out;
    }

    const API_GROUP: Record<string, string> = {
      deployments: "apps", daemonsets: "apps", statefulsets: "apps", replicasets: "apps", jobs: "batch", cronjobs: "batch",
      roles: "rbac.authorization.k8s.io", rolebindings: "rbac.authorization.k8s.io", clusterroles: "rbac.authorization.k8s.io", clusterrolebindings: "rbac.authorization.k8s.io",
    };
    function subjectsOf(who: Who) {
      const user = typeof who === "string" ? who : who.user;
      const groups = ["system:authenticated", ...(typeof who === "string" ? [] : who.groups ?? [])];
      const sa = /^system:serviceaccount:([^:]+):(.+)$/.exec(user);
      if (sa) groups.push("system:serviceaccounts", `system:serviceaccounts:${sa[1]}`);
      return { user, groups, sa: sa ? { namespace: sa[1], name: sa[2] } : undefined };
    }
    function bindingHas(b: Binding, who: ReturnType<typeof subjectsOf>) {
      return b.subjects.some((s) =>
        s.kind === "User" ? s.name === who.user : s.kind === "Group" ? who.groups.includes(s.name) : who.sa?.name === s.name && who.sa.namespace === (s.namespace ?? b.namespace),
      );
    }
    /**
     * subject shu amalni qila oladimi. subject: "system:serviceaccount:<ns>:<nom>", user nomi yoki { user, groups }.
     * resource: "pods", "pods/exec", "secrets". ns bo'sh bo'lsa cluster darajasidagi so'rov (faqat ClusterRoleBinding).
     */
    function canI(who: Who, verb: string, resource: string, ns = "", rbac: Rbac = sampleRbac(), opts: { name?: string; apiGroup?: string } = {}) {
      const subject = subjectsOf(who);
      const [res, sub] = resource.split("/");
      const group = opts.apiGroup ?? API_GROUP[res] ?? "";
      const has = (arr: string[], x: string) => arr.includes("*") || arr.includes(x);
      for (const b of rbac.bindings) {
        if (!bindingHas(b, subject)) continue;
        if (b.kind === "RoleBinding" && b.namespace !== ns) continue;
        const role = rbac.roles.find((r) => r.kind === b.roleRef.kind && r.name === b.roleRef.name && (r.kind === "ClusterRole" || r.namespace === b.namespace));
        const rule = role?.rules.find(
          (r) =>
            has(r.verbs, verb) &&
            has(r.apiGroups, group) &&
            (has(r.resources, resource) || (sub !== undefined && r.resources.includes(`*/${sub}`))) &&
            (!r.resourceNames?.length || (opts.name !== undefined && r.resourceNames.includes(opts.name))),
        );
        if (rule) return { allowed: true, reason: `RBAC: ${b.kind} "${b.name}" -> ${b.roleRef.kind} "${b.roleRef.name}"`, binding: b.name, role: b.roleRef.name };
      }
      return { allowed: false, reason: "mos RBAC qoidasi yo'q (default: rad)", binding: undefined as string | undefined, role: undefined as string | undefined };
    }
    const RISKY: { verb: string; resource: string; apiGroup?: string; why: string; severity: "critical" | "high" }[] = [
      { verb: "get", resource: "secrets", severity: "high", why: "Secret'lardagi parol va tokenlarni o'qiydi" },
      { verb: "list", resource: "secrets", severity: "high", why: "list javobi Secret mazmunini ham qaytaradi" },
      { verb: "create", resource: "pods", severity: "high", why: "namespace'dagi istalgan SA, Secret va volume bilan pod yaratadi" },
      { verb: "create", resource: "deployments", severity: "high", why: "workload yaratish = pod yaratish" },
      { verb: "create", resource: "pods/exec", severity: "high", why: "ishlayotgan konteyner ichida buyruq bajaradi" },
      { verb: "get", resource: "nodes/proxy", severity: "critical", why: "kubelet API'ga kirish: audit va admission'ni chetda qoldiradi" },
      { verb: "bind", resource: "clusterroles", severity: "critical", why: "o'zida yo'q ruxsatli role'ni bog'lay oladi" },
      { verb: "escalate", resource: "clusterroles", severity: "critical", why: "role'ga o'zida yo'q ruxsat qo'sha oladi" },
      { verb: "impersonate", resource: "users", severity: "critical", why: "boshqa foydalanuvchi nomidan ishlaydi" },
      { verb: "impersonate", resource: "groups", severity: "critical", why: "istalgan guruh (system:masters) nomidan ishlaydi" },
      { verb: "create", resource: "serviceaccounts/token", severity: "high", why: "boshqa SA uchun token chiqaradi" },
    ];
    /** subject'ning xavfli ruxsatlari ro'yxati (ns va cluster darajasida). */
    function dangerous(who: Who, ns = "", rbac: Rbac = sampleRbac()) {
      return RISKY.filter((r) => canI(who, r.verb, r.resource, ns, rbac).allowed).map((r) => ({ ...r, scope: canI(who, r.verb, r.resource, "", rbac).allowed ? "cluster" : ns }));
    }

    const rule = (verbs: string, resources: string, apiGroups: string[] = [""], resourceNames?: string[]): Rule => ({ apiGroups, verbs: verbs.split(" "), resources: resources.split(" "), ...(resourceNames ? { resourceNames } : {}) });
    const sa = (namespace: string, name: string): Subject => ({ kind: "ServiceAccount", namespace, name });
    /** O'quv cluster'ining RBAC obyektlari (har chaqiruvda yangi nusxa: tuzatib qayta tekshirish mumkin). */
    function sampleRbac(): Rbac {
      return {
        roles: [
          { kind: "ClusterRole", name: "ci-deployer", rules: [rule("get list create update", "deployments", ["apps"]), rule("get list create", "pods secrets")] },
          { kind: "ClusterRole", name: "metrics-reader", rules: [rule("get list watch", "pods nodes services"), rule("get", "nodes/metrics nodes/proxy")] },
          { kind: "Role", name: "app-config-reader", namespace: "fleet-prod", rules: [rule("get", "configmaps", [""], ["app-config"])] },
          { kind: "Role", name: "developer-debug", namespace: "fleet-prod", rules: [rule("get list", "pods pods/log"), rule("create", "pods/exec")] },
        ],
        bindings: [
          { kind: "ClusterRoleBinding", name: "ci-deployer-all", subjects: [sa("ci", "ci-runner")], roleRef: { kind: "ClusterRole", name: "ci-deployer" } },
          { kind: "ClusterRoleBinding", name: "prometheus-metrics", subjects: [sa("monitoring", "prometheus")], roleRef: { kind: "ClusterRole", name: "metrics-reader" } },
          { kind: "RoleBinding", name: "api-config", namespace: "fleet-prod", subjects: [sa("fleet-prod", "api-sa")], roleRef: { kind: "Role", name: "app-config-reader" } },
          { kind: "RoleBinding", name: "developers-debug", namespace: "fleet-prod", subjects: [{ kind: "Group", name: "developers" }], roleRef: { kind: "Role", name: "developer-debug" } },
        ],
      };
    }
    const hardened: SecurityContext = { allowPrivilegeEscalation: false, runAsNonRoot: true, readOnlyRootFilesystem: true, capabilities: { drop: ["ALL"] }, seccompProfile: { type: "RuntimeDefault" } };
    /** O'quv cluster'ining pod'lari. */
    function samplePods(): Pod[] {
      return [
        { metadata: { name: "api", namespace: "fleet-prod" }, spec: { serviceAccountName: "api-sa", automountServiceAccountToken: false, containers: [{ name: "api", image: "registry.avtopark.test/api:1.8.2", securityContext: { ...hardened } }], volumes: [{ name: "tmp", emptyDir: {} }] } },
        { metadata: { name: "ci-build", namespace: "ci" }, spec: { serviceAccountName: "ci-runner", containers: [{ name: "builder", image: "registry.avtopark.test/builder:latest", securityContext: { privileged: true } }], volumes: [{ name: "sock", hostPath: { path: "/var/run/docker.sock" } }] } },
        { metadata: { name: "node-agent", namespace: "monitoring" }, spec: { serviceAccountName: "prometheus", hostPID: true, hostNetwork: true, containers: [{ name: "agent", image: "registry.avtopark.test/node-agent:0.9", securityContext: { capabilities: { add: ["SYS_ADMIN", "SYS_PTRACE"] } } }], volumes: [{ name: "root", hostPath: { path: "/" } }] } },
      ];
    }

    PT.k8s = { canI, dangerous, checkPod, auditPod, sampleRbac, samplePods };

    // ================================================================ o'quv cloud akkaunti
    type Principal = {
      name: string;
      type: "user" | "role";
      groups?: string[];
      policies: string[];
      boundary?: string;
      trust?: Policy;
      mfa?: boolean;
    };
    type Bucket = { name: string; intendedPublic: boolean; blockPublicAccess: boolean; policy?: Policy; objects: string[] };
    type Instance = { id: string; name: string; role?: string; publicIp?: string; securityGroups: string[]; imds: { endpoint: "enabled" | "disabled"; httpTokens: "optional" | "required"; hopLimit: number } };
    type Fn = { name: string; role: string; env: Record<string, string> };
    type SecurityGroup = { id: string; name: string; ingress: { port: number; cidr: string }[] };
    type World = {
      users: Principal[];
      roles: Principal[];
      groups: Record<string, string[]>;
      policies: Record<string, Policy>;
      keys: Record<string, string>;
      scp: Policy[];
      buckets: Bucket[];
      instances: Instance[];
      functions: Fn[];
      securityGroups: SecurityGroup[];
      trail: { name: string; multiRegion: boolean; logFileValidation: boolean; dataEvents: boolean };
    };

    const userArn = (n: string) => `arn:aws:iam::${ACC}:user/${n}`;
    const roleArn = (n: string) => `arn:aws:iam::${ACC}:role/${n}`;
    const policyArn = (n: string) => `arn:aws:iam::${ACC}:policy/${n}`;
    const trustFor = (who: { AWS?: string | string[]; Service?: string }): Policy => pol("trust-policy", { Effect: "Allow", Principal: who, Action: "sts:AssumeRole" });

    function makeWorld(): World {
      const mfaDeny = deny("iam:*", "*", { Sid: "MfaBoLmasaTaqiq", Condition: { Bool: { "aws:MultiFactorAuthPresent": "false" } } });
      const policies: Policy[] = [
        pol("AdministratorAccess", allow("*", "*")),
        pol("SecurityAudit-oquv", allow(["iam:Get*", "iam:List*", "ec2:Describe*", "s3:GetBucketPolicy", "s3:ListAllMyBuckets", "s3:ListBucket", "lambda:List*", "cloudtrail:DescribeTrails", "cloudtrail:GetTrailStatus", "cloudtrail:LookupEvents"])),
        pol("ci-deploy",
          allow(["s3:ListAllMyBuckets", "s3:ListBucket", "lambda:ListFunctions", "iam:ListRoles"], "*", { Sid: "Korish" }),
          allow(["lambda:CreateFunction", "lambda:InvokeFunction", "lambda:UpdateFunctionCode"], `arn:aws:lambda:eu-central-1:${ACC}:function:deploy-*`, { Sid: "DeployFunksiyalari" }),
          allow("iam:PassRole", `arn:aws:iam::${ACC}:role/lambda-*`, { Sid: "PassRoleKeng" })),
        pol("dev-self-service",
          allow(["iam:ListUsers", "iam:GetPolicyVersion", "s3:ListAllMyBuckets", "ec2:DescribeInstances"], "*"),
          allow("iam:CreatePolicyVersion", policyArn("dev-self-service"), { Sid: "OzPolicyVersiyasi" }),
          mfaDeny),
        pol("support-user-admin", allow(["iam:ListUsers", "iam:AttachUserPolicy"], "*")),
        pol("support-boundary", allow(["iam:ListUsers", "iam:AttachUserPolicy", "s3:ListAllMyBuckets"], "*")),
        pol("app-telemetry-read", allow(["s3:GetObject", "s3:ListBucket"], ["arn:aws:s3:::avtopark-telemetry", "arn:aws:s3:::avtopark-telemetry/*"])),
      ];
      return {
        policies: Object.fromEntries(policies.map((p) => [p.name, p])),
        groups: { deployers: ["ci-deploy"], developers: ["dev-self-service"] },
        users: [
          { name: "ci-deployer", type: "user", groups: ["deployers"], policies: [] },
          { name: "s.tursunov", type: "user", groups: ["developers"], policies: [] },
          { name: "support-bot", type: "user", policies: ["support-user-admin"], boundary: "support-boundary" },
          { name: "pentest-auditor", type: "user", policies: ["SecurityAudit-oquv"] },
          { name: "a.karimov", type: "user", policies: ["AdministratorAccess"], mfa: true },
        ],
        roles: [
          { name: "lambda-report-role", type: "role", policies: ["AdministratorAccess"], trust: trustFor({ Service: "lambda.amazonaws.com" }) },
          { name: "app-ec2-role", type: "role", policies: ["app-telemetry-read"], trust: trustFor({ Service: "ec2.amazonaws.com" }) },
          { name: "break-glass-admin", type: "role", policies: ["AdministratorAccess"], trust: trustFor({ AWS: userArn("a.karimov") }) },
        ],
        // AKIAIOSFODNN7EXAMPLE va AKIAI44QH8DHBEXAMPLE - AWS hujjatlaridagi namuna kalit ID'lari.
        keys: { AKIAIOSFODNN7EXAMPLE: "ci-deployer", AKIAI44QH8DHBEXAMPLE: "pentest-auditor" },
        scp: [pol("FullAWSAccess", allow("*", "*")), pol("log-himoyasi", deny(["cloudtrail:StopLogging", "cloudtrail:DeleteTrail"]))],
        buckets: [
          { name: "avtopark-public-assets", intendedPublic: true, blockPublicAccess: false, objects: ["logo.svg", "app.css"],
            policy: pol("public-read", allow("s3:GetObject", "arn:aws:s3:::avtopark-public-assets/*", { Principal: "*", Sid: "PublicRead" })) },
          { name: "avtopark-backups", intendedPublic: false, blockPublicAccess: false, objects: ["db/fleet-2026-03-01.dump", "exports/drivers.csv"],
            policy: pol("tls-only", allow(["s3:GetObject", "s3:ListBucket"], ["arn:aws:s3:::avtopark-backups", "arn:aws:s3:::avtopark-backups/*"], { Principal: "*", Sid: "FaqatTLS", Condition: { Bool: { "aws:SecureTransport": "true" } } })) },
          { name: "avtopark-telemetry", intendedPublic: false, blockPublicAccess: true, objects: ["2026/03/01/truck-017.json"] },
        ],
        instances: [
          { id: "i-0a1b2c3d4e5f60001", name: "reports-web", role: "app-ec2-role", publicIp: "203.0.113.200", securityGroups: ["sg-web"], imds: { endpoint: "enabled", httpTokens: "optional", hopLimit: 2 } },
          { id: "i-0a1b2c3d4e5f60002", name: "ingest-worker", role: "app-ec2-role", securityGroups: ["sg-internal"], imds: { endpoint: "enabled", httpTokens: "required", hopLimit: 1 } },
        ],
        functions: [{ name: "report-generator", role: "lambda-report-role", env: { REPORT_BUCKET: "avtopark-telemetry", DB_PASSWORD: "EXAMPLE-haqiqiy-emas" } }],
        securityGroups: [
          { id: "sg-web", name: "web", ingress: [{ port: 443, cidr: "0.0.0.0/0" }, { port: 22, cidr: "0.0.0.0/0" }] },
          { id: "sg-internal", name: "internal", ingress: [{ port: 5432, cidr: "10.20.0.0/16" }] },
        ],
        trail: { name: "avtopark-trail", multiRegion: true, logFileValidation: false, dataEvents: false },
      };
    }

    type Identity = { arn: string; type: "user" | "role"; name: string; accountId: string; keyId?: string; mfa: boolean; sourceIp: string };
    type Edge = { from: string; to: string; technique: string; permissions: string[]; how: string; fix: string };
    type Finding = { id: string; title: string; severity: "critical" | "high" | "medium" | "low" | "info"; asset: string; category: string; evidence: string[]; impact: string; recommendation: string; attack?: string[]; refs?: string[] };

    INSTALL.push((lab) => {
      const w = makeWorld();
      const rbac = sampleRbac();
      const pods = samplePods();
      const SCOPE = `cloud:${ACC}`;
      const TESTER_IP = "203.0.113.50";

      const principal = (arnOrName: string): Principal => {
        const n = arnOrName.replace(/^arn:aws:iam::\d+:(user|role)\//, "");
        const pool = arnOrName.includes(":role/") ? w.roles : arnOrName.includes(":user/") ? w.users : [...w.users, ...w.roles];
        return pool.find((p) => p.name === n) ?? fail("cloud", `bunday principal yo'q: ${arnOrName}`);
      };
      const arnOf = (p: Principal) => (p.type === "user" ? userArn(p.name) : roleArn(p.name));
      const identityOf = (p: Principal, sourceIp = TESTER_IP, keyId?: string): Identity => ({ arn: arnOf(p), type: p.type, name: p.name, accountId: ACC, keyId, mfa: !!p.mfa, sourceIp });
      /** Principal'ga tegishli policy to'plami (o'zi + guruhlari, boundary, SCP). */
      function policiesFor(arnOrName: string): PolicySet {
        const p = principal(arnOrName);
        const names = [...p.policies, ...(p.groups ?? []).flatMap((g) => w.groups[g] ?? [])];
        return { identity: names.map((n) => w.policies[n]), boundary: p.boundary ? w.policies[p.boundary] : undefined, scp: w.scp };
      }
      function contextFor(id: Identity): Ctx {
        const ctx: Ctx = { "aws:SourceIp": id.sourceIp, "aws:SecureTransport": "true" };
        if (id.type === "user") ctx["aws:username"] = id.name;
        // Uzoq muddatli access key so'rovida aws:MultiFactorAuthPresent kaliti umuman bo'lmaydi
        // (https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_condition-keys.html).
        if (!id.keyId) ctx["aws:MultiFactorAuthPresent"] = String(id.mfa);
        return ctx;
      }
      /** Konfiguratsiya bo'yicha tekshiruv (API chaqirilmaydi, iz qolmaydi). */
      function simulate(who: Identity | string, action: string, resource = "*", context: Ctx = {}): Decision {
        const id = typeof who === "string" ? identityOf(principal(who)) : who;
        const set = policiesFor(id.arn);
        const bucket = w.buckets.find((b) => resource === `arn:aws:s3:::${b.name}` || resource.startsWith(`arn:aws:s3:::${b.name}/`));
        if (bucket?.policy) set.resource = bucket.policy;
        return evaluate({ principal: id.arn, action, resource, context: { ...contextFor(id), ...context } }, set);
      }

      const utc = () => `${fmtTime(lab.eng.now - 300).replace(" ", "T")}:00Z`; // lab soati UTC+5
      let seq = 0;
      type Call = { action: string; resource?: string; eventName?: string; params?: Record<string, unknown>; data?: boolean; free?: boolean };
      /**
       * Modeldagi bitta API chaqiruvi: ruxsatni hisoblaydi va CloudTrail yozuvini qoldiradi (rad etilsa ham).
       * S3 obyekt amallari "data event": trail'da data events yoqilmagan bo'lsa jurnalda ko'rinmaydi.
       */
      function call(id: Identity, c: Call) {
        lab.eng.authorize("cloud", SCOPE, `${id.name}: ${c.action}`);
        lab.eng.advance(0.2);
        const [service, apiName] = c.action.split(":");
        const resource = c.resource ?? "*";
        const d = c.free ? undefined : simulate(id, c.action, resource);
        const ok = d ? d.allowed : true;
        const errorCode = ok ? undefined : service === "ec2" ? "Client.UnauthorizedOperation" : "AccessDenied";
        const eventName = c.eventName ?? apiName;
        const isData = !!c.data;
        lab.eng.emit({
          source: "cloudtrail",
          kind: eventName,
          src: id.sourceIp,
          data: {
            eventVersion: "1.11",
            eventTime: utc(),
            eventSource: `${service}.amazonaws.com`,
            eventName,
            awsRegion: service === "iam" ? "us-east-1" : "eu-central-1",
            sourceIPAddress: id.sourceIp,
            userAgent: "ptlab-model/1.0",
            userIdentity: { type: id.type === "user" ? "IAMUser" : "AssumedRole", arn: id.arn, accountId: id.accountId, accessKeyId: id.keyId, userName: id.name },
            requestParameters: c.params ?? null,
            responseElements: null,
            ...(errorCode ? { errorCode, errorMessage: `User: ${id.arn} is not authorized to perform: ${c.action}` } : {}),
            eventID: `model-${++seq}`,
            eventType: "AwsApiCall",
            eventCategory: isData ? "Data" : "Management",
            managementEvent: !isData,
            recorded: !isData || w.trail.dataEvents,
          },
        });
        return { ok, errorCode, reason: d?.reason ?? "bu chaqiruv ruxsat talab qilmaydi", decision: d };
      }

      /** Access key qaysi identity'ga tegishli (sts:GetCallerIdentity). Kalit faqat model ichida mavjud. */
      function whoami(keyId: string, opts: { sourceIp?: string } = {}): Identity {
        lab.eng.authorize("cloud", SCOPE, "sts:GetCallerIdentity");
        const name = w.keys[keyId] ?? fail("cloud.whoami", `InvalidClientTokenId: modelda bunday kalit yo'q (${keyId}). Bor: ${Object.keys(w.keys).join(", ")}`);
        const id = identityOf(principal(name), opts.sourceIp ?? TESTER_IP, keyId);
        call(id, { action: "sts:GetCallerIdentity", free: true });
        return id;
      }
      const auditor = () => identityOf(principal("pentest-auditor"), TESTER_IP, "AKIAI44QH8DHBEXAMPLE");

      /** Identity nimani ko'ra oladi: ketma-ket List/Describe chaqiruvlari (har biri CloudTrail'da). */
      function enumerate(id: Identity) {
        const allowed: string[] = [];
        const denied: string[] = [];
        const seen: Record<string, string[]> = {};
        const tryCall = (action: string, key: string, items: () => string[], eventName?: string, resource?: string) => {
          const r = call(id, { action, eventName, resource });
          if (r.ok) {
            allowed.push(action);
            seen[key] = items();
          } else denied.push(action);
          return r.ok;
        };
        tryCall("iam:ListUsers", "users", () => w.users.map((u) => u.name));
        tryCall("iam:ListRoles", "roles", () => w.roles.map((r) => r.name));
        if (tryCall("s3:ListAllMyBuckets", "buckets", () => w.buckets.map((b) => b.name), "ListBuckets"))
          for (const b of w.buckets) {
            const r = call(id, { action: "s3:ListBucket", eventName: "ListObjects", resource: `arn:aws:s3:::${b.name}`, params: { bucketName: b.name }, data: true });
            if (r.ok) seen[`objects:${b.name}`] = [...b.objects];
          }
        tryCall("ec2:DescribeInstances", "instances", () => w.instances.map((i) => `${i.id} ${i.name}`));
        tryCall("ec2:DescribeSecurityGroups", "securityGroups", () => w.securityGroups.map((g) => g.id));
        tryCall("lambda:ListFunctions", "functions", () => w.functions.map((f) => `${f.name} (${f.role})`), "ListFunctions20150331");
        tryCall("cloudtrail:DescribeTrails", "trails", () => [w.trail.name]);
        return { identity: id.arn, allowed, denied, seen };
      }

      /** S3'ga imzosiz (anonim) so'rov: op "list" yoki "get". */
      function anonymous(bucket: string, op: "list" | "get" = "list", key?: string) {
        lab.eng.authorize("cloud", SCOPE, `anonim S3 ${op} ${bucket}`);
        const b = w.buckets.find((x) => x.name === bucket) ?? fail("cloud.anonymous", `bunday bucket yo'q: ${bucket}`);
        const action = op === "list" ? "s3:ListBucket" : "s3:GetObject";
        const obj = key ?? b.objects[0];
        const resource = op === "list" ? `arn:aws:s3:::${b.name}` : `arn:aws:s3:::${b.name}/${obj}`;
        const d = evaluate({ principal: "anonymous", action, resource, context: { "aws:SecureTransport": "true", "aws:SourceIp": TESTER_IP } }, { resource: b.policy });
        const blocked = b.blockPublicAccess && d.allowed;
        const ok = d.allowed && !blocked;
        lab.eng.advance(0.2);
        const eventName = op === "list" ? "ListObjects" : "GetObject";
        lab.eng.emit({ source: "cloudtrail", kind: eventName, src: TESTER_IP, data: { eventTime: utc(), eventSource: "s3.amazonaws.com", eventName, sourceIPAddress: TESTER_IP, userIdentity: { type: "AWSAccount", accountId: "anonymous" }, requestParameters: { bucketName: b.name, ...(op === "get" ? { key: obj } : {}) }, ...(ok ? {} : { errorCode: "AccessDenied" }), eventCategory: "Data", recorded: w.trail.dataEvents, eventID: `model-${++seq}` } });
        // Obyekt mazmuni qaytarilmaydi: ta'sirsiz tasdiqlash uchun ro'yxat yoki mavjudlik yetarli.
        return { ok, reason: blocked ? "Block Public Access yoqilgan" : d.reason, objects: ok && op === "list" ? [...b.objects] : [] };
      }

      // ---------------------------------------------------------------- imtiyoz yo'llari grafi
      const isAdmin = (p: Principal) => {
        const s = policiesFor(arnOf(p));
        const full = (x: Policy) => x.Statement.some((st) => st.Effect === "Allow" && list(st.Action).includes("*") && list(st.Resource).includes("*") && !st.Condition);
        return (s.identity ?? []).some(full) && (!s.boundary || full(s.boundary));
      };
      /** Barcha bir qadamli yo'llar: har biri "from qaysi ruxsat bilan nimaga erishadi". */
      function edges(keyBased = true) {
        const out: Edge[] = [];
        const blocked: { from: string; technique: string; why: string }[] = [];
        for (const p of [...w.users, ...w.roles]) {
          if (isAdmin(p)) continue;
          const id = identityOf(p, TESTER_IP, keyBased && p.type === "user" ? "model" : undefined);
          const can = (action: string, resource: string) => simulate(id, action, resource).allowed;
          const names = [...p.policies, ...(p.groups ?? []).flatMap((g) => w.groups[g] ?? [])];
          const push = (to: string, technique: string, permissions: string[], how: string, fix: string) => out.push({ from: arnOf(p), to, technique, permissions, how, fix });
          for (const n of names)
            for (const action of ["iam:CreatePolicyVersion", "iam:SetDefaultPolicyVersion"])
              if (can(action, policyArn(n))) push("ADMIN", action.slice(4), [action], `o'ziga biriktirilgan ${n} policy'sining mazmunini o'zgartira oladi`, `${action} ruxsatini o'z policy'sidan olib tashlang; policy'larni IaC orqali o'zgartiring`);
          const self = p.type === "user" ? "User" : "Role";
          for (const action of [`iam:Attach${self}Policy`, `iam:Put${self}Policy`]) {
            if (!can(action, arnOf(p))) continue;
            if (p.boundary) blocked.push({ from: arnOf(p), technique: action.slice(4), why: `permissions boundary ${p.boundary} yangi ruxsatni cheklaydi` });
            else push("ADMIN", action.slice(4), [action], "o'ziga qo'shimcha policy yoza oladi", `${action} ni olib tashlang yoki permissions boundary majburiy qiling (iam:PermissionsBoundary sharti)`);
          }
          for (const t of w.users)
            if (t !== p)
              for (const action of ["iam:CreateAccessKey", "iam:CreateLoginProfile", "iam:UpdateLoginProfile"])
                if (can(action, userArn(t.name))) push(userArn(t.name), action.slice(4), [action], `${t.name} nomidan yangi hisob ma'lumoti yarata oladi`, `${action} ni faqat \${aws:username} resursiga cheklang`);
          for (const r of w.roles) {
            const to = arnOf(r);
            if (r === p) continue;
            const trust = evaluate({ principal: id.arn, action: "sts:AssumeRole", resource: to, context: contextFor(id) }, { ...policiesFor(id.arn), resource: r.trust, resourceAllowRequired: true });
            if (trust.allowed) push(to, "AssumeRole", ["sts:AssumeRole"], "trust policy ruxsat beradi", "trust policy'ni toraytiring va MFA sharti qo'ying");
            if (can("iam:UpdateAssumeRolePolicy", to)) push(to, "UpdateAssumeRolePolicy", ["iam:UpdateAssumeRolePolicy"], "role trust policy'sini o'zgartira oladi", "bu ruxsatni faqat administratorlarga qoldiring");
            const service = typeof r.trust?.Statement[0].Principal === "object" ? list(r.trust.Statement[0].Principal.Service)[0] : undefined;
            if (!service || !can("iam:PassRole", to)) continue;
            const fnArn = `arn:aws:lambda:eu-central-1:${ACC}:function:deploy-model`;
            if (service === "lambda.amazonaws.com" && can("lambda:CreateFunction", fnArn) && can("lambda:InvokeFunction", fnArn))
              push(to, "PassRole+Lambda", ["iam:PassRole", "lambda:CreateFunction", "lambda:InvokeFunction"], `${r.name} bilan ishlaydigan yangi funksiya yaratib ishga tushira oladi`, "iam:PassRole Resource'ini aniq bitta kam huquqli role'ga cheklang va iam:PassedToService sharti qo'ying");
            if (service === "ec2.amazonaws.com" && can("ec2:RunInstances", "*"))
              push(to, "PassRole+EC2", ["iam:PassRole", "ec2:RunInstances"], `${r.name} biriktirilgan instance ishga tushira oladi`, "iam:PassRole Resource'ini cheklang");
          }
          for (const f of w.functions) {
            const fnArn = `arn:aws:lambda:eu-central-1:${ACC}:function:${f.name}`;
            if (can("lambda:UpdateFunctionCode", fnArn)) push(roleArn(f.role), "UpdateFunctionCode", ["lambda:UpdateFunctionCode"], `${f.name} kodi ${f.role} huquqi bilan ishlaydi`, "kod yangilash ruxsatini CI role'iga va aniq funksiyalarga cheklang");
          }
          for (const g of Object.keys(w.groups))
            if (p.type === "user" && !p.groups?.includes(g) && w.groups[g].some((n) => w.policies[n].Statement.some((st) => list(st.Action).includes("*"))) && can("iam:AddUserToGroup", `arn:aws:iam::${ACC}:group/${g}`))
              push("ADMIN", "AddUserToGroup", ["iam:AddUserToGroup"], `o'zini ${g} guruhiga qo'sha oladi`, "iam:AddUserToGroup ni olib tashlang");
        }
        return { edges: out, blocked };
      }
      /**
       * Identity'dan administrator huquqigacha yo'llar (BFS). IAM konfiguratsiyasi auditor huquqi bilan o'qiladi
       * (iam:GetAccountAuthorizationDetails, CloudTrail'da ko'rinadi). Faqat tahlil: hech narsa o'zgartirilmaydi.
       */
      function privescPaths(who: Identity | string) {
        const id = typeof who === "string" ? identityOf(principal(who)) : who;
        call(auditor(), { action: "iam:GetAccountAuthorizationDetails" });
        const g = edges(!!id.keyId || typeof who === "string");
        const paths: { steps: Edge[]; target: string; length: number }[] = [];
        const queue: { node: string; steps: Edge[] }[] = [{ node: id.arn, steps: [] }];
        const seen = new Set([id.arn]);
        while (queue.length) {
          const cur = queue.shift()!;
          for (const e of g.edges.filter((x) => x.from === cur.node)) {
            const steps = [...cur.steps, e];
            if (e.to === "ADMIN" || isAdmin(principal(e.to))) paths.push({ steps, target: e.to, length: steps.length });
            else if (!seen.has(e.to)) {
              seen.add(e.to);
              queue.push({ node: e.to, steps });
            }
          }
        }
        return { from: id.arn, admin: isAdmin(principal(id.arn)), paths, blocked: g.blocked.filter((b) => seen.has(b.from)) };
      }
      /** privescPaths natijasini matnli graf ko'rinishida chop etadi. */
      function printPaths(who: Identity | string) {
        const r = privescPaths(who);
        const short = (a: string) => a.replace(/^arn:aws:iam::\d+:/, "");
        if (!r.paths.length) console.log(`${short(r.from)}: ${r.admin ? "allaqachon administrator" : "administratorga yo'l topilmadi"}`);
        for (const p of r.paths) {
          console.log(p.steps.map((s) => short(s.from)).join(" -> ") + ` -> ${short(p.target)}`);
          for (const s of p.steps) console.log(`  [${s.technique}] ${s.how}\n     tuzatish: ${s.fix}`);
        }
        for (const b of r.blocked) console.log(`bloklangan: ${short(b.from)} [${b.technique}] - ${b.why}`);
        return r;
      }

      // ---------------------------------------------------------------- IMDS
      // Manba: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html
      // PUT javobining standart hop limit'i 1; X-Forwarded-For bor PUT rad etiladi; token TTL 1..21600 soniya.
      const tokens = new Map<string, { instance: string; expires: number }>();
      type ImdsRequest = { method: "GET" | "PUT"; path: string; headers?: Record<string, string>; from?: "instance" | "container" };
      /** Instance ichidan 169.254.169.254 ga so'rov modeli. status 0 - javob yetib kelmadi (timeout). */
      function imds(instanceId: string) {
        const inst = w.instances.find((i) => i.id === instanceId || i.name === instanceId) ?? fail("cloud.imds", `bunday instance yo'q: ${instanceId}`);
        const request = (r: ImdsRequest) => {
          lab.eng.authorize("cloud", SCOPE, `IMDS ${r.method} ${r.path} (${inst.name})`);
          const h = Object.fromEntries(Object.entries(r.headers ?? {}).map(([k, v]) => [k.toLowerCase(), v]));
          const res = ((): { status: number; body: string } => {
            if (inst.imds.endpoint === "disabled") return { status: 403, body: "Forbidden" };
            if (r.method === "PUT") {
              if (r.path !== "/latest/api/token") return { status: 403, body: "Forbidden" };
              if (h["x-forwarded-for"] !== undefined) return { status: 403, body: "Forbidden" };
              const ttl = Number(h["x-aws-ec2-metadata-token-ttl-seconds"]);
              if (!Number.isInteger(ttl) || ttl < 1 || ttl > 21600) return { status: 400, body: "Bad Request" };
              // Konteyner (bridge tarmog'i) qo'shimcha bitta hop: limit 1 bo'lsa javob yo'lda tashlanadi.
              if (r.from === "container" && inst.imds.hopLimit < 2) return { status: 0, body: "" };
              const token = `MODEL-IMDS-TOKEN-${tokens.size + 1}`;
              tokens.set(token, { instance: inst.id, expires: lab.eng.now + ttl / 60 });
              return { status: 200, body: token };
            }
            const token = h["x-aws-ec2-metadata-token"];
            if (token !== undefined) {
              const t = tokens.get(token);
              if (!t || t.instance !== inst.id || lab.eng.now >= t.expires) return { status: 401, body: "Unauthorized" };
            } else if (inst.imds.httpTokens === "required") return { status: 401, body: "Unauthorized" };
            const base = "/latest/meta-data/";
            if (r.path === base) return { status: 200, body: "instance-id\niam/" };
            if (r.path === `${base}instance-id`) return { status: 200, body: inst.id };
            if (inst.role && r.path === `${base}iam/security-credentials/`) return { status: 200, body: inst.role };
            if (inst.role && r.path === `${base}iam/security-credentials/${inst.role}`)
              return { status: 200, body: JSON.stringify({ Code: "Success", Type: "AWS-HMAC", AccessKeyId: "ASIAIOSFODNN7EXAMPLE", SecretAccessKey: "MODEL-sir-emas", Token: "MODEL-token-emas", Expiration: utc() }) };
            return { status: 404, body: "Not Found" };
          })();
          // IMDS so'rovlari CloudTrail'ga yozilmaydi: host darajasida (EDR, IMDSv1 uchun MetadataNoToken metrikasi) ko'rinadi.
          lab.eng.emit({ source: "edr", kind: "imds.request", host: inst.name, dst: "169.254.169.254", data: { method: r.method, path: r.path, tokenUsed: h["x-aws-ec2-metadata-token"] !== undefined, status: res.status, from: r.from ?? "instance" } });
          return res;
        };
        return { instance: inst.id, name: inst.name, options: { ...inst.imds }, request };
      }
      /** SSRF (ilova server nomidan so'rov yuborishi) metadata kalitlariga qanchalik xavf tug'dirishini baholaydi. */
      function imdsExposure(instanceId: string) {
        const i = w.instances.find((x) => x.id === instanceId || x.name === instanceId) ?? fail("cloud.imdsExposure", `bunday instance yo'q: ${instanceId}`);
        if (i.imds.endpoint === "disabled" || !i.role) return { risk: "low" as const, reason: "metadata o'chirilgan yoki instance'da role yo'q", fix: "-" };
        if (i.imds.httpTokens === "optional") return { risk: "high" as const, reason: "IMDSv1 yoqilgan: oddiy GET so'rovini majburlaydigan SSRF role kalitlarini o'qishi mumkin", fix: "HttpTokens=required (IMDSv2)" };
        if (i.imds.hopLimit > 1) return { risk: "medium" as const, reason: "IMDSv2 bor, lekin hop limit > 1: konteynerlar ham token ola oladi", fix: "kerak bo'lmasa hop limit 1" };
        return { risk: "low" as const, reason: "IMDSv2 majburiy (PUT va maxsus header kerak), hop limit 1", fix: "-" };
      }

      // ---------------------------------------------------------------- Kubernetes
      /** Cluster'da RBAC tekshiruvi; k8s audit log'iga yozuv qoldiradi. rbac/pods'ni tuzatib qayta sinash mumkin. */
      function kube(who: Who, verb: string, resource: string, ns = "", name?: string) {
        lab.eng.authorize("cloud", SCOPE, `k8s ${verb} ${resource} ${ns}`);
        lab.eng.advance(0.1);
        const r = canI(who, verb, resource, ns, rbac, { name });
        const [res, subresource] = resource.split("/");
        const s = subjectsOf(who);
        lab.eng.emit({ source: "k8s-audit", kind: verb, src: TESTER_IP, data: { verb, objectRef: { resource: res, subresource, namespace: ns, name }, user: { username: s.user, groups: s.groups }, sourceIPs: [TESTER_IP], responseStatus: { code: r.allowed ? 200 : 403 }, annotations: { "authorization.k8s.io/decision": r.allowed ? "allow" : "forbid", "authorization.k8s.io/reason": r.reason } } });
        return r;
      }

      // ---------------------------------------------------------------- jurnal va topilmalar
      /** CloudTrail yozuvlari. Default faqat trail yozib olganlari; { all: true } - data event'lar ham. */
      function cloudtrail(filter: { eventName?: string; errorCode?: string; user?: string; all?: boolean } = {}) {
        return lab.eng
          .events({ source: "cloudtrail" })
          .map((e: TEvent) => e.data as Record<string, unknown> & { eventTime: string; eventName: string; eventSource: string; sourceIPAddress: string; errorCode?: string; recorded: boolean; userIdentity: { userName?: string; type: string } })
          .filter((d) => (filter.all || d.recorded) && (!filter.eventName || d.eventName === filter.eventName) && (!filter.errorCode || d.errorCode === filter.errorCode) && (!filter.user || d.userIdentity.userName === filter.user));
      }
      /** CloudTrail jadvali (oxirgi n ta). */
      function printTrail(last = 20) {
        table(cloudtrail().slice(-last).map((d) => ({ vaqt: d.eventTime, kim: d.userIdentity.userName ?? d.userIdentity.type, event: `${d.eventSource.split(".")[0]}:${d.eventName}`, ip: d.sourceIPAddress, xato: d.errorCode ?? "-" })), ["vaqt", "kim", "event", "ip", "xato"]);
      }

      /** Joriy konfiguratsiyadan topilmalar (IAM, S3, tarmoq, IMDS, Lambda, CloudTrail, RBAC, pod'lar). */
      function findings(): Finding[] {
        lab.eng.authorize("cloud", SCOPE, "konfiguratsiya auditi");
        call(auditor(), { action: "iam:GetAccountAuthorizationDetails" });
        const out: Finding[] = [];
        const add = (severity: Finding["severity"], category: string, asset: string, title: string, evidence: string[], impact: string, recommendation: string, attack?: string[]) =>
          out.push({ id: `CLD-${String(out.length + 1).padStart(2, "0")}`, title, severity, asset, category, evidence, impact, recommendation, attack });
        const g = edges();
        for (const e of g.edges.filter((x) => x.technique !== "AssumeRole"))
          add("high", "iam", e.from, `Imtiyoz oshirish yo'li: ${e.technique}`, [e.permissions.join(" + "), e.how], "administrator huquqiga chiqish mumkin", e.fix, ["T1098.003"]);
        for (const p of w.users) {
          const set = policiesFor(userArn(p.name));
          for (const x of set.identity ?? [])
            for (const st of x.Statement)
              if (st.Effect === "Deny" && st.Condition?.Bool?.["aws:MultiFactorAuthPresent"] !== undefined)
                add("medium", "iam", userArn(p.name), "MFA sharti access key so'rovlarida ishlamaydi", [`${x.name}: Deny + Bool aws:MultiFactorAuthPresent=false`], "uzoq muddatli kalitda bu kalit yo'q, Deny qo'llanmaydi", "BoolIfExists ishlating", ["T1078.004"]);
        }
        for (const b of w.buckets) {
          const open = (b.policy?.Statement ?? []).filter((st) => st.Effect === "Allow" && principalMatch(st, "anonymous") === "direct");
          if (!open.length || b.blockPublicAccess) continue;
          add(b.intendedPublic ? "info" : "critical", "storage", `arn:aws:s3:::${b.name}`, b.intendedPublic ? "Ataylab ochiq bucket (tasdiqlang)" : "Bucket hamma uchun ochiq", open.map((st) => `${st.Sid}: Principal *, ${list(st.Action).join(", ")}${st.Condition ? `, Condition ${JSON.stringify(st.Condition)}` : ""}`), b.intendedPublic ? "obyektlar internetdan o'qiladi" : "zaxira va eksport fayllarini istalgan kishi o'qiydi (TLS sharti kimligini cheklamaydi)", b.intendedPublic ? "faqat ochiq fayllar turishini nazorat qiling" : "statement'ni olib tashlang va Block Public Access'ni yoqing", ["T1530"]);
        }
        for (const i of w.instances) {
          const e = imdsExposure(i.id);
          if (e.risk !== "low") add(e.risk, "metadata", i.id, `IMDS sozlamasi: ${i.name}`, [`HttpTokens=${i.imds.httpTokens}`, `HttpPutResponseHopLimit=${i.imds.hopLimit}`, `role=${i.role}`], e.reason, e.fix, ["T1552.005"]);
          for (const sgId of i.securityGroups)
            for (const r of w.securityGroups.find((x) => x.id === sgId)?.ingress ?? [])
              if (r.cidr === "0.0.0.0/0" && ![80, 443].includes(r.port)) add("high", "network", i.id, `${r.port}-port butun internetga ochiq`, [`${sgId}: ${r.cidr} -> tcp/${r.port}`], "boshqaruv xizmatiga istalgan joydan ulanish mumkin", "manbani VPN bloki bilan cheklang yoki SSM Session Manager ishlating");
        }
        for (const f of w.functions) {
          const secrets = Object.keys(f.env).filter((k) => /PASSWORD|SECRET|TOKEN|KEY/.test(k));
          if (secrets.length) add("medium", "secrets", `lambda:${f.name}`, "Muhit o'zgaruvchisida sir", secrets, "funksiya konfiguratsiyasini o'qiy olgan har kim sirni ko'radi", "Secrets Manager yoki SSM Parameter Store, sirni almashtiring");
        }
        if (!w.trail.logFileValidation) add("low", "logging", w.trail.name, "CloudTrail log fayl yaxlitligi tekshiruvi o'chiq", ["LogFileValidationEnabled=false"], "jurnal o'zgartirilganini aniqlash qiyin", "log file validation'ni yoqing");
        if (!w.trail.dataEvents) add("medium", "logging", w.trail.name, "S3 data event'lar yozilmaydi", ["data events: yo'q"], "bucket'dan obyekt o'qilishi jurnalda ko'rinmaydi", "maxfiy bucket'lar uchun data events yoqing");
        for (const b of rbac.bindings)
          for (const s of b.subjects) {
            const who = s.kind === "ServiceAccount" ? `system:serviceaccount:${s.namespace}:${s.name}` : s.kind === "Group" ? { user: "model-user", groups: [s.name] } : s.name;
            const d = dangerous(who, b.namespace ?? "", rbac);
            if (d.length) add(d.some((x) => x.severity === "critical") ? "critical" : "high", "k8s-rbac", `${s.kind}/${s.namespace ? `${s.namespace}/` : ""}${s.name}`, "Xavfli Kubernetes ruxsatlari", d.map((x) => `${x.verb} ${x.resource} (${x.scope}): ${x.why}`), "cluster ichida imtiyoz oshirish", "ruxsatni namespace va resourceNames bilan toraytiring, keraksiz verb'larni olib tashlang", ["T1552.007"]);
          }
        for (const p of pods) {
          const a = auditPod(p).filter((x) => x.severity === "critical" || x.severity === "high");
          if (a.length) add(a.some((x) => x.severity === "critical") ? "critical" : "high", "container", `pod/${p.metadata.namespace}/${p.metadata.name}`, "Konteyner izolyatsiyasi zaiflashtirilgan", a.map((x) => x.issue), "konteyner buzilsa node ham xavf ostida", [...new Set(a.map((x) => x.fix))].join("; "), ["T1611"]);
        }
        return out;
      }

      lab.cloud = {
        accountId: ACC,
        /** Model konfiguratsiyasi (tuzatishlarni shu yerda qilib qayta tekshiring). */
        world: w,
        rbac,
        pods,
        whoami,
        identity: (name: string) => identityOf(principal(name)),
        policiesFor,
        simulate,
        call,
        enumerate,
        anonymous,
        privescPaths,
        printPaths,
        imds,
        imdsExposure,
        kube,
        cloudtrail,
        printTrail,
        findings,
      };
    });
  })();

  // ================================================================ 80-host.ts
  // ---------------------------------------------------------------- host konfiguratsiya auditi (9-modul, lab.audit)
  // Ikki o'quv host modeli: app01.srv (Ubuntu 24.04) va ws-103.corp (Windows 10 22H2). Hammasi xotiradagi model.
  // Bu AUDIT vositasi: nima noto'g'ri sozlangan, dalili, nega xavfli va qanday tuzatiladi. Imtiyoz oshirish qadamlari yo'q.
  // Modeldagi "hardening" metodlari (chmod, setAcl, setReg ...) tuzatib, auditni qayta yurgizish uchun.
  //
  //   const lab = pt.lab();
  //   const lx = lab.audit.linux("app01");
  //   const rep = lx.run();            // { host, findings, checks }
  //   lx.print();                      // topilmalar jadvali
  //   console.log(lx.sudoL("deploy"));
  //   lab.audit.windows("ws-103").run();
  //   lab.audit.benchmark("app01").print();
  //
  // Manbalar:
  //   sudoers(5): https://raw.githubusercontent.com/sudo-project/sudo/main/docs/sudoers.mdoc.in
  //   mode bitlari (S_ISUID 04000, S_ISGID 02000, S_ISVTX 01000): linux/include/uapi/linux/stat.h
  //   capability nomlari: linux/include/uapi/linux/capability.h
  //   UAC: https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-gpsb/341747f5-6b5d-4d30-85fc-fa1cc04038d4
  //        (ConsentPromptBehaviorAdmin), .../958053ae-5397-4f96-977f-b7700ee461ec (EnableLUA),
  //        .../9ad50fd3-4d8d-4870-9f5b-978ce292b9d8 (PromptOnSecureDesktop)
  //   AlwaysInstallElevated: MicrosoftDocs/win32 desktop-src/Msi/alwaysinstallelevated.md
  //   xizmat huquqlari: desktop-src/Services/service-security-and-access-rights.md; icacls: windows-commands/icacls.md
  const hostAudit = (() => {
    type Severity = "critical" | "high" | "medium" | "low" | "info";
    type Finding = {
      id: string; title: string; severity: Severity; asset: string; category: string; evidence: string[];
      impact: string; recommendation: string; attack?: string[]; refs?: string[];
    };
    type Draft = Omit<Finding, "id" | "asset" | "category">;
    type Check = { id: string; category: string; title: string; run: () => Draft[] };
    type RunOpts = { categories?: string[] };
    type Report = { host: string; checks: number; findings: Finding[] };
    const SEV: Severity[] = ["critical", "high", "medium", "low", "info"];
    const REF_SUDO = "sudoers(5)";

    /** Sirni yashirish: hisobotga to'liq qiymat tushmaydi. */
    const mask = (line: string) =>
      line
        .replace(/((?:PASSWORD|PASSWD|SECRET|TOKEN|PGPASSWORD|DefaultPassword)\w*\s*[=:]\s*)(\S+)/gi, (_m, k: string, v: string) => `${k}${v.slice(0, 2)}****`)
        .replace(/(<Value>)([^<]+)(<\/Value>)/g, (_m, a: string, v: string, b: string) => `${a}${v.slice(0, 2)}****${b}`)
        .replace(/(\/pass:|-Password\s+)(\S+)/gi, (_m, k: string, v: string) => `${k}${v.slice(0, 2)}****`);
    const SECRET_RE = /(PASSWORD|PASSWD|SECRET|TOKEN)\w*\s*=\s*\S+|<Password>|\/pass:\S+|-Password\s+\S+/i;

    // ============================================================== LINUX
    type FileType = "file" | "dir";
    type LFile = { path: string; type: FileType; owner: string; group: string; mode: number; caps?: string; content?: string };
    type LUser = { name: string; uid: number; groups: string[]; shell: string };
    type Pkg = { name: string; installed: string; available: string; security: boolean };
    type Access = "r" | "w" | "x";
    type SudoCmd = { command: string; negated: boolean; runas: string; runasGroup?: string; tags: string[] };
    type SudoRule = { who: string; hosts: string; cmds: SudoCmd[]; file: string; line: number };
    type SudoDefault = { scope: string; setting: string; file: string };
    type Sudoers = { rules: SudoRule[]; defaults: SudoDefault[]; aliases: Record<string, string[]>; skipped: string[] };

    const o = (s: string) => parseInt(s, 8);
    const f = (path: string, mode: string, owner = "root", group = "root", content?: string, caps?: string): LFile => ({ path, type: "file", owner, group, mode: o(mode), content, caps });
    const d = (path: string, mode = "755", owner = "root", group = "root"): LFile => ({ path, type: "dir", owner, group, mode: o(mode) });

    const SECURE_PATH = "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin";

    function linuxWorld() {
      const users: LUser[] = [
        { name: "root", uid: 0, groups: ["root"], shell: "/bin/bash" },
        { name: "a.karimov", uid: 1000, groups: ["a.karimov", "sudo", "developers"], shell: "/bin/bash" },
        { name: "s.tursunov", uid: 1001, groups: ["s.tursunov", "developers"], shell: "/bin/bash" },
        { name: "deploy", uid: 1002, groups: ["deploy"], shell: "/bin/bash" },
        { name: "monitor", uid: 1003, groups: ["monitor", "adm"], shell: "/bin/bash" },
        { name: "ingest", uid: 998, groups: ["ingest"], shell: "/usr/sbin/nologin" },
      ];
      const files: LFile[] = [
        d("/"), d("/etc"), d("/etc/sudoers.d", "750"), d("/etc/cron.d"), d("/etc/systemd"), d("/etc/systemd/system"), d("/etc/ingest"),
        d("/usr"), d("/usr/bin"), d("/usr/sbin"), d("/usr/local"), d("/usr/local/bin"), d("/usr/lib"),
        d("/tmp", "1777"), d("/var"), d("/var/backups"), d("/var/log"), d("/var/log/ingest", "750", "ingest", "adm"),
        d("/home"), d("/home/deploy", "750", "deploy", "deploy"), d("/opt"), d("/opt/tools"), d("/opt/tools/bin", "777"),
        d("/opt/ingest"), d("/opt/ingest/bin", "755", "ingest", "ingest"), d("/opt/ingest/scripts"),
        f("/etc/passwd", "644", "root", "root", users.map((u) => `${u.name}:x:${u.uid}:${u.uid}::${u.name === "root" ? "/root" : `/home/${u.name}`}:${u.shell}`).join("\n")),
        f("/etc/shadow", "640", "root", "shadow", users.map((u) => `${u.name}:${u.uid === 998 ? "!" : "$y$j9T$<model-hash>"}:20500:0:99999:7:::`).join("\n")),
        f("/var/backups/shadow.bak", "644", "root", "root", "root:$y$j9T$<model-hash>:20400:0:99999:7:::"),
        f("/etc/environment", "644", "root", "root", `PATH="/opt/tools/bin:${SECURE_PATH}"`),
        f("/etc/sudoers", "440", "root", "root", [
          "Defaults        env_reset",
          "Defaults        mail_badpass",
          `Defaults        secure_path="${SECURE_PATH}"`,
          "Defaults        use_pty",
          "root    ALL=(ALL:ALL) ALL",
          "%sudo   ALL=(ALL:ALL) ALL",
          "@includedir /etc/sudoers.d",
        ].join("\n")),
        f("/etc/sudoers.d/deploy", "440", "root", "root", [
          "# ingest servisini yangilash uchun",
          'Defaults:deploy env_keep += "PYTHONPATH"',
          "deploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart ingest.service, /usr/bin/vim /etc/ingest/*.conf",
        ].join("\n")),
        f("/etc/sudoers.d/monitor", "440", "root", "root", [
          "Cmnd_Alias LOGS = /usr/bin/tail /var/log/ingest/*",
          "monitor ALL=(root) NOPASSWD: LOGS",
        ].join("\n")),
        f("/etc/sudoers.d/old-rules.bak", "440", "root", "root", "s.tursunov ALL=(ALL) NOPASSWD: ALL"),
        f("/etc/crontab", "644", "root", "root", [
          "SHELL=/bin/sh",
          `PATH=${SECURE_PATH}`,
          "17 *    * * *   root    cd / && run-parts --report /etc/cron.hourly",
        ].join("\n")),
        f("/etc/cron.d/ingest-backup", "644", "root", "root", [
          `PATH=/opt/ingest/bin:${SECURE_PATH}`,
          "0 2 * * * root /opt/ingest/scripts/backup.sh",
          "30 2 * * * root rotate-ingest /var/log/ingest/*.log",
        ].join("\n")),
        f("/opt/ingest/scripts/backup.sh", "775", "root", "developers", "#!/bin/sh\n# o'quv skripti: ma'lumotlarni arxivlaydi"),
        f("/opt/ingest/bin/rotate-ingest", "755", "ingest", "ingest", "#!/bin/sh"),
        f("/opt/ingest/bin/start.sh", "755", "ingest", "ingest", "#!/bin/sh\nexec node /opt/ingest/server.js"),
        f("/opt/ingest/.env", "644", "ingest", "ingest", "PORT=3000\nDB_HOST=db01.srv.avtopark.test\nDB_PASSWORD=LabOnly-Ing3st-2026"),
        f("/etc/systemd/system/ingest.service", "644", "root", "root", [
          "[Unit]",
          "Description=Telemetriya ingest",
          "[Service]",
          "Environment=API_TOKEN=labtok-000000-example",
          "ExecStart=/opt/ingest/bin/start.sh",
          "Restart=always",
          "[Install]",
          "WantedBy=multi-user.target",
        ].join("\n")),
        f("/home/deploy/.bash_history", "644", "deploy", "deploy", "cd /opt/ingest\nPGPASSWORD=LabOnly-Db-2025 psql -h db01.srv.avtopark.test -U ingest\nsudo systemctl restart ingest.service"),
        // paketdan kelgan odatiy SUID/SGID fayllar (modeldagi bazaviy ro'yxat)
        f("/usr/bin/passwd", "4755"), f("/usr/bin/su", "4755"), f("/usr/bin/sudo", "4755"), f("/usr/bin/mount", "4755"), f("/usr/bin/umount", "4755"),
        f("/usr/bin/newgrp", "4755"), f("/usr/bin/gpasswd", "4755"), f("/usr/bin/chsh", "4755"), f("/usr/bin/chfn", "4755"),
        f("/usr/bin/crontab", "2755", "root", "crontab"), f("/usr/sbin/unix_chkpwd", "2755", "root", "shadow"),
        // noto'g'ri sozlanganlar
        f("/usr/bin/find", "4755"), f("/usr/local/bin/fleet-report", "4755"),
        f("/usr/bin/ping", "755", "root", "root", undefined, "cap_net_raw=ep"),
        f("/usr/bin/python3.12", "755", "root", "root", undefined, "cap_setuid=ep"),
        f("/usr/bin/vim", "755"), f("/usr/bin/tail", "755"), f("/usr/bin/systemctl", "755"),
      ];
      const packages: Pkg[] = [
        { name: "linux-image-generic", installed: "6.8.0-45", available: "6.8.0-90", security: true },
        { name: "openssl", installed: "3.0.13-0ubuntu3.4", available: "3.0.13-0ubuntu3.6", security: true },
        { name: "nodejs", installed: "18.19.1", available: "18.19.1", security: false },
        { name: "curl", installed: "8.5.0-2ubuntu10.6", available: "8.5.0-2ubuntu10.6", security: false },
        // 30-vuln.ts inventarizatsiyasi bilan bir xil (sudo: USN bo'yicha 1.9.15p5-3ubuntu5.24.04.1 da tuzatilgan)
        { name: "sudo", installed: "1.9.15p5-3ubuntu5", available: "1.9.15p5-3ubuntu5.24.04.1", security: true },
        { name: "openssh-server", installed: "1:9.6p1-3ubuntu13.5", available: "1:9.6p1-3ubuntu13.5", security: false },
      ];
      return { users, files, packages, rebootRequired: true };
    }
    type LinuxWorld = ReturnType<typeof linuxWorld>;

    /** Mode'ni `ls -l` ko'rinishiga: modeString(0o4755, "file") -> "-rwsr-xr-x". */
    function modeString(mode: number, type: FileType = "file") {
      const trip = (shift: number, special: boolean, ch: string) => {
        const b = (mode >> shift) & 7;
        const x = b & 1;
        const last = special ? (x ? ch : ch.toUpperCase()) : x ? "x" : "-";
        return `${b & 4 ? "r" : "-"}${b & 2 ? "w" : "-"}${last}`;
      };
      return (type === "dir" ? "d" : "-") + trip(6, !!(mode & 0o4000), "s") + trip(3, !!(mode & 0o2000), "s") + trip(0, !!(mode & 0o1000), "t");
    }

    const CAP_INFO: Record<string, { risk: Severity; why: string }> = {
      cap_setuid: { risk: "critical", why: "jarayon istalgan UID'ga, shu jumladan root'ga o'ta oladi" },
      cap_setgid: { risk: "high", why: "jarayon istalgan guruhga o'ta oladi" },
      cap_dac_override: { risk: "critical", why: "fayl o'qish, yozish, ishga tushirish ruxsat tekshiruvlari chetlab o'tiladi" },
      cap_dac_read_search: { risk: "high", why: "istalgan faylni o'qiy oladi" },
      cap_chown: { risk: "high", why: "istalgan fayl egasini o'zgartira oladi" },
      cap_fowner: { risk: "high", why: "fayl egasi tekshiruvi chetlab o'tiladi" },
      cap_sys_admin: { risk: "critical", why: "juda keng ma'muriy huquqlar to'plami" },
      cap_sys_ptrace: { risk: "high", why: "boshqa jarayonlar xotirasini o'qiy va o'zgartira oladi" },
      cap_sys_module: { risk: "critical", why: "kernel moduli yuklay oladi" },
      cap_setfcap: { risk: "high", why: "fayllarga capability bera oladi" },
      cap_net_raw: { risk: "info", why: "raw socket (ping uchun odatiy)" },
      cap_net_bind_service: { risk: "info", why: "1024 dan kichik portni tinglash" },
    };
    // sudoers(5) "Preventing shell escapes": shell'lar, muharrirlar, paginatorlar, pochta va terminal dasturlari xavfli.
    // Ro'yxat shunga o'xshash dasturlardan; ochiq ma'lumotnoma sifatida GTFOBins ro'yxati ham mavjud.
    const ESCAPABLE = ["sh", "bash", "dash", "zsh", "vi", "vim", "nano", "emacs", "less", "more", "man", "find", "awk", "perl", "python3", "python3.12", "ruby", "tar", "env", "nmap"];
    const base = (p: string) => p.slice(p.lastIndexOf("/") + 1);
    const parent = (p: string) => p.slice(0, p.lastIndexOf("/")) || "/";

    /** Ro'yxatni vergul bo'yicha bo'ladi (qo'shtirnoq ichidagisiga tegmaydi). */
    const splitList = (s: string) => (s.match(/(?:"[^"]*"|\\,|[^,])+/g) ?? []).map((x) => x.trim()).filter(Boolean);

    /** sudoers(5) sintaksisining o'quv qismi: Defaults, *_Alias, user spec (host=(runas:group) TAG: cmd, ...). */
    function parseSudoers(text: string, file = "/etc/sudoers", into?: Sudoers): Sudoers {
      const out: Sudoers = into ?? { rules: [], defaults: [], aliases: {}, skipped: [] };
      const lines = text.replace(/\\\n\s*/g, " ").split("\n");
      lines.forEach((raw, i) => {
        const line = raw.replace(/(^|\s)#(?!include|\d).*$/, "").trim();
        if (!line || /^[@#]include(dir)?\s/.test(line)) return;
        const def = /^Defaults([:@>!]\S+)?\s+(.+)$/.exec(line);
        if (def) {
          for (const s of splitList(def[2])) out.defaults.push({ scope: def[1] ?? "", setting: s, file });
          return;
        }
        const al = /^(?:User|Runas|Host|Cmnd|Cmd)_Alias\s+([A-Z][A-Z0-9_]*)\s*=\s*(.+)$/.exec(line);
        if (al) {
          out.aliases[al[1]] = splitList(al[2]);
          return;
        }
        const spec = /^(\S+)\s+([^=\s]+)\s*=\s*(.+)$/.exec(line);
        if (!spec) return void fail("audit.parseSudoers", `${file}:${i + 1}: tushunarsiz qator: ${line}`);
        let runas = "root";
        let runasGroup: string | undefined;
        let tags: string[] = [];
        const cmds: SudoCmd[] = [];
        // Runas_Spec va Tag_Spec ro'yxatdagi keyingi buyruqlarga ham o'tadi (sudoers(5)).
        for (let item of splitList(spec[3])) {
          const r = /^\(\s*([^:)]*?)\s*(?::\s*([^)]*?)\s*)?\)\s*/.exec(item);
          if (r) {
            runas = r[1] || "";
            runasGroup = r[2];
            item = item.slice(r[0].length);
          }
          let t: RegExpExecArray | null;
          while ((t = /^(NO)?(PASSWD|EXEC|SETENV|FOLLOW|LOG_INPUT|LOG_OUTPUT|MAIL|INTERCEPT)\s*:\s*/.exec(item))) {
            const kind = t[2];
            tags = [...tags.filter((x) => x !== kind && x !== `NO${kind}`), `${t[1] ?? ""}${kind}`];
            item = item.slice(t[0].length);
          }
          const negated = item.startsWith("!");
          if (negated) item = item.slice(1).trim();
          for (const command of out.aliases[item] ?? [item]) cmds.push({ command, negated, runas, runasGroup, tags: [...tags] });
        }
        out.rules.push({ who: spec[1], hosts: spec[2], cmds, file, line: i + 1 });
      });
      return out;
    }

    /** Shell uslubidagi wildcard. Yo'lda `*` "/" dan o'tmaydi; argumentlarda hamma narsaga (bo'sh joyga ham) mos keladi. */
    function glob(pattern: string, text: string, isPath: boolean) {
      const re = pattern.replace(/[.+^${}()|\\]/g, "\\$&").replace(/\[!/g, "[^").replace(/\*/g, isPath ? "[^/]*" : ".*").replace(/\?/g, isPath ? "[^/]" : ".");
      return new RegExp(`^${re}$`).test(text);
    }
    function cmdMatches(pattern: string, cmdline: string) {
      if (pattern === "ALL") return true;
      const [pp, ...pa] = pattern.split(/\s+/);
      const [cp, ...ca] = cmdline.trim().split(/\s+/);
      if (!glob(pp, cp, true)) return false;
      if (!pa.length) return true; // argument ko'rsatilmagan: istalgan argument
      if (pa.join(" ") === '""') return ca.length === 0;
      return glob(pa.join(" "), ca.join(" "), false);
    }

    function makeLinux(lab: Lab, host: Host, w: LinuxWorld, store: Finding[]) {
      const short = host.name.split(".")[0];
      const get = (path: string): LFile => w.files.find((x) => x.path === path) ?? fail("audit.linux", `${host.name} modelida bunday yo'l yo'q: ${path}`);
      const find1 = (path: string) => w.files.find((x) => x.path === path);
      const user = (name: string): LUser => w.users.find((u) => u.name === name) ?? fail("audit.linux", `bunday foydalanuvchi yo'q: ${name}`);
      const touch = (kind: string, detail: string) => {
        lab.eng.authorize("host", host.name, detail);
        lab.eng.advance(1);
        lab.eng.emit({ source: "auth", kind, host: host.name, data: { account: "audit", detail } });
      };

      /** POSIX ruxsat sinfi: avval egasi, keyin guruh, keyin boshqalar. root uchun r/w har doim ruxsat. */
      const bits = (u: LUser, file: LFile, a: Access) => {
        if (u.uid === 0) return a !== "x" || file.type === "dir" || (file.mode & 0o111) !== 0;
        const shift = file.owner === u.name ? 6 : u.groups.includes(file.group) ? 3 : 0;
        return (((file.mode >> shift) & 7) & { r: 4, w: 2, x: 1 }[a]) !== 0;
      };
      /** Foydalanuvchi shu yo'lga r/w/x qila oladimi (yo'ldagi kataloglarda x ham kerak). */
      function canAccess(name: string, path: string, a: Access): boolean {
        const u = user(name);
        const file = get(path);
        for (let p = path; p !== "/"; ) {
          p = parent(p);
          const dir = find1(p);
          if (dir && !bits(u, dir, "x")) return false;
        }
        return bits(u, file, a);
      }
      /** root bo'lmagan kimlar faylni o'zgartira yoki almashtira oladi (katalog yozish huquqi va sticky bit hisobga olinadi). */
      function writers(path: string): string[] {
        return w.users
          .filter((u) => u.uid !== 0)
          .filter((u) => {
            if (find1(path) && canAccess(u.name, path, "w")) return true;
            for (let p = path; p !== "/"; ) {
              const child = find1(p);
              p = parent(p);
              const dir = find1(p);
              if (!child || !dir || !bits(u, dir, "w") || !bits(u, dir, "x")) continue;
              if (!(dir.mode & 0o1000) || child.owner === u.name || dir.owner === u.name) return true;
            }
            return false;
          })
          .map((u) => u.name);
      }

      const sudoFiles = () => {
        const s = parseSudoers(get("/etc/sudoers").content ?? "");
        for (const file of w.files.filter((x) => x.type === "file" && parent(x.path) === "/etc/sudoers.d").sort((a, b) => (a.path < b.path ? -1 : 1))) {
          const n = base(file.path);
          // sudoers(5): nomida "." bor yoki "~" bilan tugaydigan fayllar o'qilmaydi.
          if (n.includes(".") || n.endsWith("~")) s.skipped.push(file.path);
          else parseSudoers(file.content ?? "", file.path, s);
        }
        return s;
      };
      const rulesFor = (s: Sudoers, name: string) => {
        const u = user(name);
        return s.rules.filter((r) =>
          (s.aliases[r.who] ?? [r.who]).some((n) => n === "ALL" || n === name || (n.startsWith("%") && u.groups.includes(n.slice(1)))) &&
          (r.hosts === "ALL" || (s.aliases[r.hosts] ?? r.hosts.split(",")).includes(short)));
      };
      const fmtCmd = (c: SudoCmd) => `(${c.runas}${c.runasGroup !== undefined ? ` : ${c.runasGroup}` : ""}) ${c.tags.map((t) => `${t}: `).join("")}${c.negated ? "!" : ""}${c.command}`;
      /** `sudo -l` ko'rinishidagi natija (model). */
      function sudoL(name: string): string {
        const s = sudoFiles();
        const rules = rulesFor(s, name);
        if (!rules.length) return `User ${name} is not allowed to run sudo on ${short}.`;
        const defs = s.defaults.filter((x) => x.scope === "" || x.scope === `:${name}`).map((x) => x.setting);
        return [
          `Matching Defaults entries for ${name} on ${short}:`,
          `    ${defs.join(", ")}`,
          "",
          `User ${name} may run the following commands on ${short}:`,
          ...rules.flatMap((r) => r.cmds.map((c) => `    ${fmtCmd(c)}`)),
        ].join("\n");
      }
      /** Siyosat baholash: oxirgi mos yozuv yutadi (sudoers(5)). Buyruq bajarilmaydi. */
      function sudoCheck(name: string, cmdline: string, runas = "root") {
        const s = sudoFiles();
        let hit: { c: SudoCmd; r: SudoRule } | undefined;
        for (const r of rulesFor(s, name))
          for (const c of r.cmds)
            if ((c.runas === "ALL" || c.runas.split(",").map((x) => x.trim()).includes(runas)) && cmdMatches(c.command, cmdline)) hit = { c, r };
        if (!hit) return { allowed: false, nopasswd: false, rule: "", source: "" };
        return { allowed: !hit.c.negated, nopasswd: hit.c.tags.includes("NOPASSWD"), rule: fmtCmd(hit.c), source: `${hit.r.file}:${hit.r.line}` };
      }

      const lsLine = (x: LFile) => `${modeString(x.mode, x.type)} ${x.owner.padEnd(10)} ${x.group.padEnd(10)} ${x.path}`;
      /** `ls -l` ko'rinishi: fayl yoki katalog tarkibi. */
      function ls(path: string): string {
        const x = get(path);
        touch("file-list", `ls ${path}`);
        if (x.type === "file") return lsLine(x);
        return w.files.filter((y) => y.path !== "/" && parent(y.path) === path).sort((a, b) => (a.path < b.path ? -1 : 1)).map(lsLine).join("\n");
      }
      /** Fayl mazmuni (sirlar yashiriladi). `as` berilsa o'sha foydalanuvchining o'qish ruxsati tekshiriladi. */
      function cat(path: string, opts: { as?: string } = {}): string {
        const x = get(path);
        touch("file-read", `cat ${path}`);
        if (x.type === "dir") return fail("audit.linux.cat", `${path} katalog`);
        if (opts.as && !canAccess(opts.as, path, "r")) return `cat: ${path}: Permission denied`;
        return x.content?.split("\n").map(mask).join("\n") ?? "(ikkilik fayl)";
      }
      /** find(1) uslubidagi qidiruv. perm: "4000" aynan, "-4000" barcha bitlar, "/6000" bitlarning birortasi. */
      function findFiles(q: { perm?: string; type?: "f" | "d"; user?: string; under?: string } = {}): string[] {
        touch("file-search", `find ${JSON.stringify(q)}`);
        let permOk: (mode: number) => boolean = () => true;
        if (q.perm) {
          const m = /^([-/]?)([0-7]{3,4})$/.exec(q.perm) ?? fail("audit.linux.find", `perm formati: "4000", "-4000", "/6000" (berildi: ${q.perm})`);
          const v = o(m[2]);
          permOk = m[1] === "-" ? (x) => (x & v) === v : m[1] === "/" ? (x) => (x & v) !== 0 : (x) => x === v;
        }
        return w.files
          .filter((x) => permOk(x.mode) && (!q.type || (q.type === "d") === (x.type === "dir")) && (!q.user || x.owner === q.user) && (!q.under || x.path.startsWith(q.under)))
          .map((x) => x.path)
          .sort();
      }
      /** `getcap -r /` ko'rinishi. */
      const getcap = () => {
        touch("capability-list", "getcap -r /");
        return w.files.filter((x) => x.caps).map((x) => `${x.path} ${x.caps}`).sort();
      };
      /** O'rnatilgan va mavjud paket versiyalari (model ombori). */
      const packages = () => w.packages.map((p) => ({ ...p }));

      const cronJobs = () =>
        w.files
          .filter((x) => x.path === "/etc/crontab" || parent(x.path) === "/etc/cron.d")
          .flatMap((file) => {
            const lines = (file.content ?? "").split("\n");
            const path = (lines.find((l) => l.startsWith("PATH=")) ?? `PATH=${SECURE_PATH}`).slice(5).split(":");
            // /etc/crontab va cron.d: 5 ta vaqt maydoni, foydalanuvchi, buyruq (crontab(5))
            return lines
              .map((l) => /^\s*(\S+\s+\S+\s+\S+\s+\S+\s+\S+)\s+(\S+)\s+(.+)$/.exec(l.startsWith("#") || /^\w+=/.test(l) ? "" : l))
              .filter((m): m is RegExpExecArray => !!m)
              .map((m) => ({ file: file.path, schedule: m[1], user: m[2], command: m[3], path }));
          });
      const units = () =>
        w.files
          .filter((x) => x.path.endsWith(".service"))
          .map((x) => {
            const all = (k: string) => (x.content ?? "").split("\n").filter((l) => l.startsWith(`${k}=`)).map((l) => l.slice(k.length + 1));
            return { file: x.path, user: all("User")[0] ?? "root", exec: (all("ExecStart")[0] ?? "").split(" ")[0], environment: all("Environment").map(mask) };
          });

      const BASELINE_SUID = ["passwd", "su", "sudo", "mount", "umount", "newgrp", "gpasswd", "chsh", "chfn", "crontab", "unix_chkpwd"];

      const checks: Check[] = [
        { id: "SUDO", category: "sudo", title: "sudoers qoidalari", run: () => {
          const s = sudoFiles();
          const out: Draft[] = [];
          for (const r of s.rules) {
            if (r.who === "root" || r.who === "%sudo") continue;
            for (const c of r.cmds) {
              if (c.negated) continue;
              const [prog, ...args] = c.command.split(/\s+/);
              const nopass = c.tags.includes("NOPASSWD");
              const ev = [`${r.file}:${r.line}: ${r.who} ${fmtCmd(c)}`];
              if (prog === "ALL")
                out.push({ title: `${r.who}: cheklanmagan sudo`, severity: "critical", evidence: ev, impact: "Akkaunt egallansa, host to'liq qo'ldan ketadi.", recommendation: "Faqat kerakli buyruqlarni to'liq yo'li bilan yozing, NOPASSWD'ni olib tashlang.", attack: ["T1548.003"], refs: [REF_SUDO] });
              else if (ESCAPABLE.includes(base(prog)))
                out.push({ title: `${r.who}: sudo orqali ${base(prog)} (ichidan boshqa buyruq ishga tushira oladigan dastur)`, severity: "high", evidence: ev, impact: `Qoida bitta ishni nazarda tutadi, lekin ${base(prog)} ${c.runas} huquqida ancha ko'p ish qila oladi${nopass ? ", parol ham so'ralmaydi" : ""}.`, recommendation: base(prog) === "vim" ? "Faylni tahrirlash uchun sudoedit ishlating (muharrir foydalanuvchi huquqida ishlaydi)." : "Bu dasturni sudo ro'yxatidan chiqarib, tor vazifali skript yoki servis bilan almashtiring.", attack: ["T1548.003"], refs: [REF_SUDO, "GTFOBins (ochiq ma'lumotnoma ro'yxati)"] });
              if (args.some((a) => /[*?[]/.test(a)))
                out.push({ title: `${r.who}: buyruq argumentida wildcard`, severity: "medium", evidence: ev, impact: "Argumentlar bitta satr sifatida solishtiriladi: * bo'sh joy va \"/\" ni ham qamraydi, ya'ni mo'ljaldan ko'p argument o'tadi.", recommendation: "Aniq fayl nomlarini yoki ^...$ regular expression'ni ishlating.", attack: ["T1548.003"], refs: [REF_SUDO] });
            }
          }
          for (const def of s.defaults)
            if (/env_keep\s*\+?=.*\b(LD_\w+|PYTHONPATH|PERL5LIB|RUBYLIB|NODE_OPTIONS)\b/.test(def.setting) || def.setting === "!env_reset")
              out.push({ title: "sudo muhit o'zgaruvchisini saqlab qoladi", severity: "high", evidence: [`${def.file}: Defaults${def.scope} ${def.setting}`], impact: "Foydalanuvchi boshqaradigan qidiruv yo'llari yuqori huquqli jarayonga o'tadi.", recommendation: "env_reset'ni qoldiring, kutubxona yo'li o'zgaruvchilarini env_keep'dan olib tashlang.", attack: ["T1548.003"], refs: [REF_SUDO] });
          if (s.skipped.length)
            out.push({ title: "sudoers.d ichida o'qilmaydigan qoida fayllari", severity: "info", evidence: s.skipped.map((p) => `${p} (nomida "." bor, sudo o'qimaydi)`), impact: "Hozir kuchda emas, lekin nomi o'zgarsa kuchga kiradi va auditni chalg'itadi.", recommendation: "Eski fayllarni o'chiring.", refs: [REF_SUDO] });
          return out;
        } },
        { id: "SUID", category: "suid", title: "SUID/SGID fayllar", run: () =>
          w.files
            .filter((x) => x.type === "file" && x.mode & 0o6000 && !BASELINE_SUID.includes(base(x.path)))
            .map((x): Draft => {
              const esc = ESCAPABLE.includes(base(x.path));
              return { title: `Kutilmagan SUID/SGID: ${x.path}`, severity: esc ? "critical" : "high", evidence: [lsLine(x)], impact: esc ? "Umumiy maqsadli dastur har qanday foydalanuvchi uchun egasi huquqida ishlaydi." : "Bazaviy ro'yxatda yo'q dastur egasi huquqida ishlaydi; undagi har bir xato imtiyoz xatosiga aylanadi.", recommendation: `SUID/SGID bitini olib tashlang (chmod u-s,g-s ${x.path}) yoki zaruratni hujjatlashtiring.`, attack: ["T1548.001"] };
            }) },
        { id: "CAP", category: "capabilities", title: "fayl capability'lari", run: () =>
          w.files.filter((x) => x.caps).flatMap((x): Draft[] => {
            const names = (x.caps ?? "").split("=")[0].split(",");
            return names
              .filter((n) => (CAP_INFO[n]?.risk ?? "medium") !== "info")
              .map((n) => ({ title: `${x.path}: ${n}`, severity: CAP_INFO[n]?.risk ?? "medium", evidence: [`${x.path} ${x.caps}`, lsLine(x)], impact: `${CAP_INFO[n]?.why ?? "qo'shimcha kernel huquqi"}; faylni ishga tushira olgan har kim shu huquqni oladi.`, recommendation: `Capability'ni olib tashlang (setcap -r ${x.path}); kerak bo'lsa alohida tor binar va cheklangan guruh ishlating.`, attack: ["T1548.001"], refs: ["capabilities(7)"] }));
          }) },
        { id: "CRON", category: "cron", title: "root cron vazifalari", run: () => {
          const out: Draft[] = [];
          for (const j of cronJobs()) {
            if (j.user !== "root") continue;
            const prog = j.command.split(/\s+/)[0];
            if (prog === "cd") continue;
            const ev = `${j.file}: ${j.schedule} ${j.user} ${j.command}`;
            const full = prog.startsWith("/") ? prog : j.path.map((p) => `${p}/${prog}`).find((p) => find1(p));
            const who = full ? writers(full) : [];
            if (full && who.length)
              out.push({ title: `root cron o'zgartirish mumkin bo'lgan faylni ishga tushiradi: ${full}`, severity: "critical", evidence: [ev, lsLine(get(full)), `yoza oladi: ${who.join(", ")}`], impact: "Shu akkauntlardan biri egallansa, kod root nomidan bajariladi.", recommendation: "Egasi root:root, mode 755; yuqoridagi kataloglar ham faqat root'ga yoziladigan bo'lsin.", attack: ["T1053.003"] });
            if (!prog.startsWith("/")) {
              const bad = j.path.filter((p) => find1(p) && writers(p).length);
              if (bad.length)
                out.push({ title: `root cron nisbiy buyruq va yoziladigan PATH: ${prog}`, severity: "high", evidence: [ev, `PATH ichidagi yoziladigan kataloglar: ${bad.join(", ")}`], impact: "Qaysi dastur ishga tushishini root bo'lmagan akkaunt belgilashi mumkin.", recommendation: "Buyruqni to'liq yo'l bilan yozing, PATH'da faqat root'ga yoziladigan kataloglar qolsin.", attack: ["T1574.007"] });
            }
            if (/\s\S*\*/.test(j.command))
              out.push({ title: "root cron buyrug'ida wildcard", severity: "low", evidence: [ev], impact: "Katalogga yozadigan akkaunt fayl nomlari orqali dasturga kutilmagan argument berishi mumkin.", recommendation: "Aniq ro'yxat yoki skript ichida '--' va tekshirilgan nomlardan foydalaning.", attack: ["T1053.003"] });
          }
          return out;
        } },
        { id: "UNIT", category: "systemd", title: "systemd unit fayllari", run: () => {
          const out: Draft[] = [];
          for (const u of units()) {
            const who = [...new Set([...writers(u.file), ...(find1(u.exec) ? writers(u.exec) : [])])];
            if (u.user === "root" && who.length)
              out.push({ title: `root servisi o'zgartirish mumkin bo'lgan faylni ishga tushiradi: ${base(u.file)}`, severity: "critical", evidence: [`${u.file}: ExecStart=${u.exec} (User= yo'q, ya'ni root)`, lsLine(get(u.exec)), `yoza oladi: ${who.join(", ")}`], impact: "Servis akkaunti egallansa, keyingi qayta ishga tushishda kod root huquqida bajariladi.", recommendation: "User=ingest qo'ying yoki binar va uning katalogini root:root qiling.", attack: ["T1543.002"] });
            const secrets = u.environment.filter((e) => /(PASSWORD|SECRET|TOKEN)/i.test(e));
            if (secrets.length)
              out.push({ title: `unit faylida ochiq sir: ${base(u.file)}`, severity: "medium", evidence: secrets.map((e) => `${u.file}: Environment=${mask(e)}`), impact: "Unit fayllarini hamma o'qiy oladi.", recommendation: "LoadCredential= yoki faqat root o'qiydigan EnvironmentFile ishlating va sirni almashtiring.", attack: ["T1552.001"] });
          }
          return out;
        } },
        { id: "PERM", category: "permissions", title: "muhim fayl va PATH ruxsatlari", run: () => {
          const out: Draft[] = [];
          for (const x of w.files)
            if (/shadow/.test(base(x.path)) && x.mode & 0o004)
              out.push({ title: `parol hash'lari hammaga o'qiladi: ${x.path}`, severity: "high", evidence: [lsLine(x)], impact: "Har qanday lokal akkaunt hash'larni ko'chirib, offline tekshira oladi.", recommendation: "Faylni o'chiring yoki 640 root:shadow qiling, parollarni almashtiring.", attack: ["T1003.008"] });
          const path = /PATH="?([^"\n]+)/.exec(get("/etc/environment").content ?? "")?.[1].split(":") ?? [];
          for (const p of path) {
            const x = find1(p);
            if (x && writers(p).length)
              out.push({ title: `tizim PATH'ida yoziladigan katalog: ${p}`, severity: "high", evidence: [`/etc/environment: PATH=${path.join(":")}`, lsLine(x)], impact: "Nisbiy nom bilan chaqirilgan buyruq o'rniga begona fayl ishga tushishi mumkin.", recommendation: "Katalogni 755 root:root qiling yoki PATH'dan olib tashlang.", attack: ["T1574.007"] });
          }
          return out;
        } },
        { id: "SECRET", category: "secrets", title: "fayllar va tarixdagi sirlar", run: () =>
          w.files
            .filter((x) => x.type === "file" && !x.path.endsWith(".service") && SECRET_RE.test(x.content ?? "") && w.users.some((u) => u.uid !== 0 && u.name !== x.owner && canAccess(u.name, x.path, "r")))
            .map((x): Draft => ({ title: `boshqa akkauntlar o'qiy oladigan faylda sir: ${x.path}`, severity: "high", evidence: [lsLine(x), ...(x.content ?? "").split("\n").filter((l) => SECRET_RE.test(l)).map(mask)], impact: "Lokal akkaunt boshqa xizmatlarga (masalan ma'lumotlar bazasiga) kirish ma'lumotini oladi.", recommendation: "Sirni almashtiring, faylni 600 qiling, sirlarni secret manager'da saqlang; buyruq satriga parol yozmang.", attack: [x.path.endsWith("history") ? "T1552.003" : "T1552.001"] })) },
        { id: "PATCH", category: "patch", title: "paket va kernel versiyalari", run: () => {
          const pending = w.packages.filter((p) => p.security && p.installed !== p.available);
          const out: Draft[] = [];
          if (pending.length)
            out.push({ title: "o'rnatilmagan xavfsizlik yangilanishlari", severity: "high", evidence: pending.map((p) => `${p.name}: ${p.installed} -> ${p.available} (model ombori)`), impact: "Ma'lum zaifliklar ochiq qolgan bo'lishi mumkin. Aniq CVE'lar distributiv xavfsizlik xabaridan tekshiriladi (banner versiyasidan emas).", recommendation: "Yangilanishlarni o'rnating, unattended-upgrades'ni yoqing.", attack: ["T1068"] });
          if (w.rebootRequired)
            out.push({ title: "qayta yuklash kutilmoqda", severity: "medium", evidence: ["/var/run/reboot-required mavjud (model)"], impact: "Yangi kernel o'rnatilgan bo'lsa ham eskisi ishlab turadi.", recommendation: "Rejalashtirilgan oynada qayta yuklang yoki livepatch ishlating." });
          return out;
        } },
      ];

      const api = {
        host: host.name,
        ls, cat, find: findFiles, getcap, packages, sudoL, sudoCheck, canAccess, writers,
        /** O'qilgan sudoers tuzilmasi (qoidalar, Defaults, alias'lar, o'tkazib yuborilgan fayllar). */
        sudoers: sudoFiles,
        cronJobs, units,
        /** Barcha (yoki tanlangan kategoriyalardagi) tekshiruvlarni yurgizadi. */
        run: (opts: RunOpts = {}): Report => runChecks(lab, host, "auth", checks, opts, store),
        /** Oxirgi holat bo'yicha topilmalarni jadval qilib chop etadi. */
        print: () => printFindings(api.run().findings),
        /** Hardening: mode'ni o'zgartirish (masalan "755"). */
        chmod(path: string, mode: string) {
          if (!/^[0-7]{3,4}$/.test(mode)) fail("audit.linux.chmod", `oktal mode kerak: ${mode}`);
          get(path).mode = o(mode);
          return api;
        },
        /** Hardening: egasi va guruhi. */
        chown(path: string, owner: string, group = owner) {
          Object.assign(get(path), { owner, group });
          return api;
        },
        /** Hardening: capability'larni olib tashlash (setcap -r). */
        removeCaps(path: string) {
          delete get(path).caps;
          return api;
        },
        /** Hardening: konfiguratsiya fayli mazmunini almashtirish. */
        writeFile(path: string, content: string) {
          get(path).content = content;
          return api;
        },
        removeFile(path: string) {
          get(path);
          w.files.splice(w.files.findIndex((x) => x.path === path), 1);
          return api;
        },
        /** Hardening: barcha yangilanishlarni o'rnatib, qayta yuklash. */
        upgrade() {
          for (const p of w.packages) p.installed = p.available;
          w.rebootRequired = false;
          return api;
        },
      };
      return api;
    }

    // ============================================================== WINDOWS
    type Rights = "F" | "M" | "RX" | "R" | "W";
    type Ace = { principal: string; rights: Rights; flags: string };
    type Service = { name: string; binaryPathName: string; startName: string; startType: "Auto" | "Manual" | "Disabled"; changeConfig: string[] };
    type Task = { name: string; runAs: string; action: string; script: string; trigger: string };
    const ADMINS = ["NT AUTHORITY\\SYSTEM", "BUILTIN\\Administrators", "NT SERVICE\\TrustedInstaller"];
    const POLICY = "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Policies\\System";
    const MSI_HKLM = "HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\Installer";
    const MSI_HKCU = "HKCU\\SOFTWARE\\Policies\\Microsoft\\Windows\\Installer";
    const WINLOGON = "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Winlogon";

    // ConsentPromptBehaviorAdmin qiymatlari (MS-GPSB)
    const CONSENT: Record<number, string> = {
      0: "so'rovsiz ko'tariladi (tasdiq ham, parol ham yo'q)",
      1: "secure desktop'da login va parol so'raladi",
      2: "secure desktop'da tasdiq (Permit/Deny) so'raladi",
      3: "login va parol so'raladi",
      4: "tasdiq so'raladi",
      5: "Windows'ga tegishli bo'lmagan binarlar uchun secure desktop'da tasdiq (standart)",
    };

    function windowsWorld() {
      const ace = (principal: string, rights: Rights, flags = ""): Ace => ({ principal, rights, flags });
      const std = (...extra: Ace[]): Ace[] => [ace("NT AUTHORITY\\SYSTEM", "F", "(OI)(CI)"), ace("BUILTIN\\Administrators", "F", "(OI)(CI)"), ace("BUILTIN\\Users", "RX", "(OI)(CI)"), ...extra];
      const svc = (name: string, binaryPathName: string, startName = "LocalSystem", changeConfig: string[] = []): Service => ({ name, binaryPathName, startName, startType: "Auto", changeConfig: ["BUILTIN\\Administrators", ...changeConfig] });
      return {
        services: [
          svc("Spooler", "C:\\Windows\\System32\\spoolsv.exe"),
          svc("FleetAgent", "C:\\Program Files\\Fleet Tools\\Agent Service\\agent.exe -run"),
          svc("ReportSync", '"C:\\ProgramData\\ReportSync\\reportsync.exe"'),
          svc("LabPrintHelper", '"C:\\Program Files\\PrintHelper\\helper.exe"', "LocalSystem", ["NT AUTHORITY\\Authenticated Users"]),
          svc("BackupAgent", "C:\\Program Files\\Backup Agent\\bagent.exe", "CORP\\svc_backup"),
        ],
        acls: {
          "C:\\": std(),
          "C:\\Program Files": std(),
          "C:\\Program Files\\Fleet Tools": std(ace("BUILTIN\\Users", "M", "(OI)(CI)")),
          "C:\\Program Files\\Fleet Tools\\Agent Service": std(),
          "C:\\Program Files\\Fleet Tools\\Agent Service\\agent.exe": std(),
          "C:\\Program Files\\PrintHelper\\helper.exe": std(),
          "C:\\Program Files\\Backup Agent": std(),
          "C:\\Program Files\\Backup Agent\\bagent.exe": std(),
          "C:\\ProgramData\\ReportSync": std(),
          "C:\\ProgramData\\ReportSync\\reportsync.exe": std(ace("BUILTIN\\Users", "M")),
          "C:\\Windows\\System32\\spoolsv.exe": std(),
          "C:\\Scripts": std(ace("NT AUTHORITY\\Authenticated Users", "M", "(OI)(CI)")),
          "C:\\Scripts\\inventory.ps1": std(ace("NT AUTHORITY\\Authenticated Users", "M", "(I)")),
          "C:\\Windows\\Panther\\unattend.xml": std(),
          "C:\\Users\\a.karimov\\AppData\\Roaming\\Microsoft\\Windows\\PowerShell\\PSReadLine\\ConsoleHost_history.txt": [ace("NT AUTHORITY\\SYSTEM", "F"), ace("BUILTIN\\Administrators", "F"), ace("CORP\\a.karimov", "F")],
        } as Record<string, Ace[]>,
        files: {
          "C:\\Windows\\Panther\\unattend.xml": "<UserAccounts>\n  <AdministratorPassword>\n    <Value>LabOnly-Setup-2024</Value>\n    <PlainText>true</PlainText>\n  </AdministratorPassword>\n</UserAccounts>",
          "C:\\Users\\a.karimov\\AppData\\Roaming\\Microsoft\\Windows\\PowerShell\\PSReadLine\\ConsoleHost_history.txt": "Get-Service FleetAgent\ncmdkey /add:fs01.corp.avtopark.test /user:CORP\\svc_backup /pass:LabOnly-Bkp-2025\nGet-HotFix",
          "C:\\Scripts\\inventory.ps1": "# o'quv skripti: inventar yig'adi",
        } as Record<string, string>,
        registry: {
          [POLICY]: { EnableLUA: 1, ConsentPromptBehaviorAdmin: 0, PromptOnSecureDesktop: 0 },
          [MSI_HKLM]: { AlwaysInstallElevated: 1 },
          [MSI_HKCU]: { AlwaysInstallElevated: 1 },
          [WINLOGON]: { AutoAdminLogon: "1", DefaultUserName: "kiosk", DefaultPassword: "LabOnly-Kiosk-1" },
        } as Record<string, Record<string, number | string>>,
        tasks: [{ name: "\\Avtopark\\Inventory", runAs: "NT AUTHORITY\\SYSTEM", action: "powershell.exe -File C:\\Scripts\\inventory.ps1", script: "C:\\Scripts\\inventory.ps1", trigger: "har kuni 12:00" }] as Task[],
        // Foydalanuvchi huquqlari (user rights assignment); nomlar Microsoft "Privilege Constants" bo'yicha
        userRights: {
          SeDebugPrivilege: ["BUILTIN\\Administrators", "CORP\\IT Helpdesk"],
          SeBackupPrivilege: ["BUILTIN\\Administrators", "BUILTIN\\Backup Operators"],
          SeImpersonatePrivilege: ["BUILTIN\\Administrators", "NT AUTHORITY\\SERVICE", "NT AUTHORITY\\LOCAL SERVICE", "NT AUTHORITY\\NETWORK SERVICE"],
        } as Record<string, string[]>,
        // Yangilanish id'lari o'ylab topilgan (haqiqiy KB raqami emas)
        hotfixes: [
          { id: "KB-LAB-0901", title: "Cumulative update 2025-09", installed: true },
          { id: "KB-LAB-1001", title: "Cumulative update 2025-10", installed: false },
        ],
        esu: false,
      };
    }
    type WindowsWorld = ReturnType<typeof windowsWorld>;

    /** Qo'shtirnoqsiz xizmat yo'li: bo'sh joy bor va .exe gacha qismi qo'shtirnoqda emas. */
    function isUnquoted(binaryPathName: string) {
      if (binaryPathName.startsWith('"')) return false;
      const exe = /^(.*?\.exe)/i.exec(binaryPathName)?.[1] ?? binaryPathName;
      return exe.includes(" ");
    }
    const exeOf = (binaryPathName: string) => /^"([^"]+)"/.exec(binaryPathName)?.[1] ?? /^(.*?\.exe)/i.exec(binaryPathName)?.[1] ?? binaryPathName;
    const winParent = (p: string) => {
      const x = p.slice(0, p.lastIndexOf("\\"));
      return x.endsWith(":") ? `${x}\\` : x;
    };

    /** UAC registry qiymatlarini odam tilida tushuntiradi. */
    function uacExplain(v: { EnableLUA?: number; ConsentPromptBehaviorAdmin?: number; PromptOnSecureDesktop?: number }) {
      const lua = v.EnableLUA ?? 1;
      const c = v.ConsentPromptBehaviorAdmin ?? 5;
      const s = v.PromptOnSecureDesktop ?? 1;
      return [
        `EnableLUA=${lua}: ${lua ? "Admin Approval Mode yoqilgan" : "UAC o'chirilgan, administrator jarayonlari to'liq token bilan ishlaydi"}`,
        `ConsentPromptBehaviorAdmin=${c}: ${CONSENT[c] ?? "noma'lum qiymat"}`,
        `PromptOnSecureDesktop=${s}: ${s ? "so'rov secure desktop'da" : "so'rov oddiy ish stolida chiqadi"}`,
      ];
    }

    function makeWindows(lab: Lab, host: Host, w: WindowsWorld, store: Finding[]) {
      const touch = (kind: string, detail: string) => {
        lab.eng.authorize("host", host.name, detail);
        lab.eng.advance(1);
        lab.eng.emit({ source: "edr", kind, host: host.name, data: { account: "CORP\\audit", detail } });
      };
      const acl = (path: string): Ace[] => w.acls[path] ?? fail("audit.windows", `${host.name} modelida bunday yo'l yo'q: ${path}`);
      /** Administrator bo'lmagan, yozish huquqiga ega principal'lar. */
      const weak = (path: string) => (w.acls[path] ?? []).filter((a) => ["F", "M", "W"].includes(a.rights) && !ADMINS.includes(a.principal) && !/^CORP\\a\./.test(a.principal));
      const aceText = (a: Ace) => `${a.principal}:${a.flags}(${a.rights})`;
      /** icacls ko'rinishi (model): F to'liq, M o'zgartirish, RX o'qish va bajarish, R o'qish, W yozish. */
      function icacls(path: string): string {
        const list = acl(path);
        touch("acl-read", `icacls ${path}`);
        const pad = " ".repeat(path.length + 1);
        return list.map((a, i) => (i ? pad : `${path} `) + aceText(a)).join("\n");
      }
      const services = () => {
        touch("service-query", "xizmatlar ro'yxati");
        return w.services.map((s) => ({ ...s, changeConfig: [...s.changeConfig] }));
      };
      /** Registry kalitidagi qiymatlar (yo'q bo'lsa bo'sh obyekt). */
      const reg = (key: string): Record<string, number | string> => {
        touch("registry-read", `reg query ${key}`);
        const v = { ...(w.registry[key] ?? {}) };
        if ("DefaultPassword" in v) v.DefaultPassword = `${String(v.DefaultPassword).slice(0, 2)}****`;
        return v;
      };
      /** Fayl mazmuni; sirlar yashirib ko'rsatiladi. */
      function type(path: string): string {
        touch("file-read", `type ${path}`);
        const c = w.files[path] ?? fail("audit.windows.type", `bunday fayl yo'q: ${path}`);
        return c.split("\n").map(mask).join("\n");
      }

      const checks: Check[] = [
        { id: "SVCPATH", category: "services", title: "xizmat yo'llari va ruxsatlari", run: () => {
          const out: Draft[] = [];
          for (const s of w.services) {
            const exe = exeOf(s.binaryPathName);
            const ev = `${s.name}: BinaryPathName=${s.binaryPathName}; StartName=${s.startName}`;
            const sys = s.startName === "LocalSystem";
            if (isUnquoted(s.binaryPathName)) {
              const dirs: string[] = [];
              for (let p = winParent(exe); ; p = winParent(p)) {
                if (weak(p).length) dirs.push(p);
                if (p.endsWith("\\")) break;
              }
              out.push({ title: `qo'shtirnoqsiz xizmat yo'li: ${s.name}`, severity: dirs.length ? "high" : "low", evidence: [ev, ...(dirs.length ? dirs.map((p) => `yoziladigan katalog: ${p} (${weak(p).map(aceText).join(", ")})`) : ["yo'ldagi kataloglar oddiy foydalanuvchiga yozilmaydi"])], impact: dirs.length ? "Windows yo'lni noto'g'ri bo'lib talqin qilishi mumkin va oraliq katalog yoziladi: xizmat huquqida begona fayl ishga tushish xavfi." : "Hozir amaliy xavf past, lekin ruxsat o'zgarsa zaiflikka aylanadi.", recommendation: "BinaryPathName'dagi .exe yo'lini qo'shtirnoqqa oling va kataloglar ACL'ini toraytiring.", attack: ["T1574.009"] });
            }
            if (weak(exe).length)
              out.push({ title: `xizmat binarini oddiy foydalanuvchi o'zgartira oladi: ${s.name}`, severity: sys ? "critical" : "high", evidence: [ev, `${exe}: ${weak(exe).map(aceText).join(", ")}`], impact: `Fayl almashtirilsa, ${s.startName} huquqida ishlaydi.`, recommendation: "Users uchun yozish huquqini olib tashlang; xizmat fayllarini Program Files ostida saqlang.", attack: ["T1574.010"] });
            const who = s.changeConfig.filter((p) => !ADMINS.includes(p));
            if (who.length)
              out.push({ title: `xizmat konfiguratsiyasini oddiy foydalanuvchi o'zgartira oladi: ${s.name}`, severity: "critical", evidence: [ev, `SERVICE_CHANGE_CONFIG: ${who.join(", ")}`], impact: "Qaysi dastur va qaysi akkaunt bilan ishlashini o'zgartirish mumkin.", recommendation: "Xizmat DACL'ida SERVICE_CHANGE_CONFIG faqat administratorlarda qolsin.", attack: ["T1543.003"] });
          }
          return out;
        } },
        { id: "MSI", category: "policy", title: "AlwaysInstallElevated", run: () =>
          w.registry[MSI_HKLM]?.AlwaysInstallElevated === 1 && w.registry[MSI_HKCU]?.AlwaysInstallElevated === 1
            ? [{ title: "AlwaysInstallElevated yoqilgan", severity: "critical", evidence: [`${MSI_HKLM}: AlwaysInstallElevated=1`, `${MSI_HKCU}: AlwaysInstallElevated=1`], impact: "Har qanday foydalanuvchi o'rnatuvchi paketni tizim huquqida o'rnata oladi (Microsoft: administrator huquqini berishga teng).", recommendation: "Ikkala siyosatni ham o'chiring (GPO: Always install with elevated privileges = Disabled).", attack: ["T1548.002"], refs: ["Microsoft Learn: AlwaysInstallElevated"] }]
            : [] },
        { id: "UAC", category: "uac", title: "UAC sozlamalari", run: () => {
          const v = w.registry[POLICY] ?? {};
          const lua = Number(v.EnableLUA ?? 1);
          const consent = Number(v.ConsentPromptBehaviorAdmin ?? 5);
          const secure = Number(v.PromptOnSecureDesktop ?? 1);
          if (lua === 1 && consent !== 0 && secure === 1) return [];
          return [{ title: "UAC zaiflashtirilgan", severity: lua === 0 || consent === 0 ? "high" : "medium", evidence: [POLICY, ...uacExplain({ EnableLUA: lua, ConsentPromptBehaviorAdmin: consent, PromptOnSecureDesktop: secure })], impact: "Administrator sessiyasida ishlagan har qanday jarayon sezdirmasdan yuqori huquq olishi mumkin. UAC xavfsizlik chegarasi emas, lekin qo'shimcha to'siq.", recommendation: "EnableLUA=1, ConsentPromptBehaviorAdmin=2, PromptOnSecureDesktop=1; kundalik ish uchun administrator bo'lmagan akkaunt.", attack: ["T1548.002"] }];
        } },
        { id: "TASK", category: "tasks", title: "rejalashtirilgan vazifalar", run: () =>
          w.tasks
            .filter((t) => weak(t.script).length || weak(winParent(t.script)).length)
            .map((t): Draft => ({ title: `yuqori huquqli vazifa skriptini o'zgartirish mumkin: ${t.name}`, severity: t.runAs.endsWith("SYSTEM") ? "critical" : "high", evidence: [`${t.name}: ${t.trigger}, ${t.runAs}, ${t.action}`, `${t.script}: ${[...weak(t.script), ...weak(winParent(t.script))].map(aceText).join(", ")}`], impact: `Skript mazmuni ${t.runAs} huquqida bajariladi.`, recommendation: "Skript va katalogiga yozish faqat administratorlarda bo'lsin; skriptlarni imzolang.", attack: ["T1053.005"] })) },
        { id: "SECRET", category: "secrets", title: "saqlangan sirlar", run: () => {
          const out: Draft[] = [];
          for (const [path, c] of Object.entries(w.files)) {
            if (!/<Value>|\/pass:|-Password\s/i.test(c)) continue;
            out.push({ title: `faylda ochiq parol: ${path.slice(path.lastIndexOf("\\") + 1)}`, severity: "high", evidence: [path, ...c.split("\n").filter((l) => /<Value>|\/pass:|-Password\s/i.test(l)).map((l) => mask(l.trim())), ...(w.acls[path] ?? []).map(aceText)], impact: "Faylni o'qiy olgan shaxs boshqa akkaunt parolini oladi; o'sha parol boshqa host'larda ham ishlashi mumkin.", recommendation: "Faylni tozalang, parolni almashtiring, LAPS va credential manager ishlating; buyruq satriga parol yozmang.", attack: [path.includes("history") ? "T1552.003" : "T1552.001"] });
          }
          const wl = w.registry[WINLOGON] ?? {};
          if (wl.DefaultPassword)
            out.push({ title: "avtomatik kirish paroli registry'da ochiq", severity: "high", evidence: [`${WINLOGON}: AutoAdminLogon=${wl.AutoAdminLogon}, DefaultUserName=${wl.DefaultUserName}, DefaultPassword=${String(wl.DefaultPassword).slice(0, 2)}****`], impact: "Lokal foydalanuvchilar parolni o'qiy oladi.", recommendation: "DefaultPassword'ni o'chiring, avtomatik kirishni bekor qiling va parolni almashtiring.", attack: ["T1552.002"] });
          return out;
        } },
        { id: "PRIV", category: "rights", title: "foydalanuvchi huquqlari (token privilege)", run: () =>
          (w.userRights.SeDebugPrivilege ?? []).some((p) => p !== "BUILTIN\\Administrators")
            ? [{ title: "SeDebugPrivilege administrator bo'lmagan guruhga berilgan", severity: "high", evidence: [`SeDebugPrivilege: ${w.userRights.SeDebugPrivilege.join(", ")}`], impact: "Guruh a'zosi boshqa akkaunt jarayonlariga, shu jumladan tizim jarayonlariga kira oladi.", recommendation: "Huquqni faqat Administrators'da qoldiring (User Rights Assignment: Debug programs).", attack: ["T1134"] }]
            : [] },
        { id: "PATCH", category: "patch", title: "yangilanishlar va qo'llab-quvvatlash", run: () => {
          const out: Draft[] = [];
          const miss = w.hotfixes.filter((h) => !h.installed);
          if (miss.length)
            out.push({ title: "o'rnatilmagan xavfsizlik yangilanishlari", severity: "high", evidence: miss.map((h) => `${h.id}: ${h.title} (o'quv id)`), impact: "Ma'lum zaifliklar ochiq qoladi.", recommendation: "Patch boshqaruvi orqali o'rnating va muddatini nazorat qiling.", attack: ["T1068"] });
          // Windows 10 (22H2) qo'llab-quvvatlashi 2025-10-14 da tugagan: https://learn.microsoft.com/en-us/lifecycle/products/windows-10-home-and-pro
          if (host.os.startsWith("Windows 10") && !w.esu && lab.eng.now > parseTime("2025-10-14"))
            out.push({ title: "qo'llab-quvvatlash muddati tugagan OS", severity: "high", evidence: [`${host.os}; standart qo'llab-quvvatlash 2025-10-14 da tugagan, ESU yo'q`], impact: "Yangi xavfsizlik tuzatishlari kelmaydi.", recommendation: "Windows 11 ga o'ting yoki vaqtincha ESU oling." });
          return out;
        } },
      ];

      const api = {
        host: host.name,
        services, icacls, reg, type,
        /** Rejalashtirilgan vazifalar ro'yxati. */
        tasks: () => {
          touch("task-query", "vazifalar ro'yxati");
          return w.tasks.map((t) => ({ ...t }));
        },
        /** User rights assignment: privilege -> principal'lar. */
        userRights: (): Record<string, string[]> => {
          touch("policy-read", "user rights assignment");
          return clone(w.userRights);
        },
        /** Yangilanishlar holati (o'quv id'lari). */
        hotfixes: () => w.hotfixes.map((h) => ({ ...h })),
        /** Barcha (yoki tanlangan kategoriyalardagi) tekshiruvlarni yurgizadi. */
        run: (opts: RunOpts = {}): Report => runChecks(lab, host, "edr", checks, opts, store),
        print: () => printFindings(api.run().findings),
        /** Hardening: xizmatdagi .exe yo'lini qo'shtirnoqqa olish. */
        quoteService(name: string) {
          const s = w.services.find((x) => x.name === name) ?? fail("audit.windows", `bunday xizmat yo'q: ${name}`);
          if (!s.binaryPathName.startsWith('"')) s.binaryPathName = `"${exeOf(s.binaryPathName)}"${s.binaryPathName.slice(exeOf(s.binaryPathName).length)}`;
          return api;
        },
        /** Hardening: xizmat konfiguratsiyasini faqat administratorlarga qoldirish. */
        restrictService(name: string) {
          const s = w.services.find((x) => x.name === name) ?? fail("audit.windows", `bunday xizmat yo'q: ${name}`);
          s.changeConfig = s.changeConfig.filter((p) => ADMINS.includes(p));
          return api;
        },
        /** Hardening: principal huquqini o'zgartirish (null - barcha ACE'larini o'chirish). */
        setAcl(path: string, principal: string, rights: Rights | null) {
          const rest = acl(path).filter((a) => a.principal !== principal);
          w.acls[path] = rights ? [...rest, { principal, rights, flags: "" }] : rest;
          return api;
        },
        /** Hardening: registry qiymati (null - o'chirish). */
        setReg(key: string, name: string, value: number | string | null) {
          const k = (w.registry[key] ??= {});
          if (value === null) delete k[name];
          else k[name] = value;
          return api;
        },
        removeFile(path: string) {
          if (!(path in w.files)) fail("audit.windows", `bunday fayl yo'q: ${path}`);
          delete w.files[path];
          return api;
        },
        setUserRight(right: string, principals: string[]) {
          w.userRights[right] = [...principals];
          return api;
        },
        /** Hardening: yangilanishlarni o'rnatish; esu: true - kengaytirilgan yangilanish dasturi. */
        upgrade(opts: { esu?: boolean } = {}) {
          for (const h of w.hotfixes) h.installed = true;
          if (opts.esu) w.esu = true;
          return api;
        },
      };
      return api;
    }

    // ============================================================== umumiy
    function runChecks(lab: Lab, host: Host, source: "auth" | "edr", checks: Check[], opts: RunOpts, store: Finding[]): Report {
      const picked = opts.categories ? checks.filter((c) => opts.categories!.includes(c.category)) : checks;
      if (!picked.length) fail("audit.run", `noma'lum kategoriya (mumkin: ${checks.map((c) => c.category).join(", ")})`);
      lab.eng.authorize("host", host.name, "konfiguratsiya auditi");
      const short = host.name.split(".")[0].toUpperCase();
      const findings: Finding[] = [];
      for (const c of picked) {
        lab.eng.advance(2);
        lab.eng.emit({ source, kind: "config-audit", host: host.name, data: { account: "audit", check: c.id, detail: c.title } });
        const prefix = `HOST-${short}-${c.id}-`;
        const found = c.run().map((x, i): Finding => ({ id: `${prefix}${String(i + 1).padStart(2, "0")}`, asset: host.name, category: c.category, ...x }));
        // qayta yurgizilganda shu tekshiruvning eski natijalari almashtiriladi (retest)
        for (let i = store.length - 1; i >= 0; i--) if (store[i].id.startsWith(prefix)) store.splice(i, 1);
        store.push(...found);
        findings.push(...found);
      }
      findings.sort((a, b) => SEV.indexOf(a.severity) - SEV.indexOf(b.severity));
      return { host: host.name, checks: picked.length, findings };
    }
    function printFindings(list: Finding[]) {
      table(list.map((x) => ({ id: x.id, daraja: x.severity, kategoriya: x.category, topilma: x.title })), ["id", "daraja", "kategoriya", "topilma"]);
    }

    function make(lab: Lab) {
      const store: Finding[] = [];
      let lw: LinuxWorld | undefined;
      let ww: WindowsWorld | undefined;
      const resolve = (q: string): Host => lab.host(q) ?? fail("audit", `bunday host yo'q: ${q}`);
      const need = (q: string, name: string, kind: string): Host => {
        const h = resolve(q);
        if (h.name !== name) fail(`audit.${kind}`, `${h.name} uchun ${kind} audit modeli yo'q; mavjudi: ${name}`);
        return h;
      };
      const linux = (q = "app01") => {
        const h = need(q, "app01.srv.avtopark.test", "linux");
        return makeLinux(lab, h, (lw ??= linuxWorld()), store);
      };
      const windows = (q = "ws-103") => {
        const h = need(q, "ws-103.corp.avtopark.test", "windows");
        return makeWindows(lab, h, (ww ??= windowsWorld()), store);
      };
      /**
       * CIS Benchmark uslubidagi bandlar ro'yxati. MUHIM: "LAB-..." raqamlari o'ylab topilgan, CIS raqamlari emas;
       * haqiqiy ishda CIS'ning shu OS versiyasi uchun hujjati ishlatiladi.
       */
      function benchmark(q: string) {
        const h = resolve(q);
        const isWin = h.os.startsWith("Windows");
        const report = isWin ? windows(q).run() : linux(q).run();
        const items: [string, string, string, string][] = isWin
          ? [
              ["LAB-WIN-01", "UAC to'liq yoqilgan", "uac", ""], ["LAB-WIN-02", "AlwaysInstallElevated o'chirilgan", "policy", ""],
              ["LAB-WIN-03", "xizmat yo'llari va ruxsatlari to'g'ri", "services", ""], ["LAB-WIN-04", "vazifa skriptlari himoyalangan", "tasks", ""],
              ["LAB-WIN-05", "ochiq saqlangan parol yo'q", "secrets", ""], ["LAB-WIN-06", "debug huquqi faqat Administrators'da", "rights", ""],
              ["LAB-WIN-07", "yangilanishlar va qo'llab-quvvatlash", "patch", ""],
            ]
          : [
              ["LAB-LNX-01", "sudo qoidalari minimal", "sudo", ""], ["LAB-LNX-02", "kutilmagan SUID/SGID yo'q", "suid", ""],
              ["LAB-LNX-03", "xavfli file capability yo'q", "capabilities", ""], ["LAB-LNX-04", "cron vazifalari himoyalangan", "cron", ""],
              ["LAB-LNX-05", "systemd servislari himoyalangan", "systemd", ""], ["LAB-LNX-06", "shadow nusxalari hammaga yopiq", "permissions", "parol hash"],
              ["LAB-LNX-07", "tizim PATH'i faqat root'ga yoziladi", "permissions", "PATH"], ["LAB-LNX-08", "ochiq fayllarda sir yo'q", "secrets", ""],
              ["LAB-LNX-09", "xavfsizlik yangilanishlari o'rnatilgan", "patch", ""],
            ];
        const rows = items.map(([id, title, category, match]) => {
          const hit = report.findings.filter((x) => x.category === category && x.severity !== "info" && x.title.includes(match));
          return { id, title, result: hit.length ? "fail" : "pass", findings: hit.map((x) => x.id) };
        });
        const passed = rows.filter((r) => r.result === "pass").length;
        return {
          host: h.name, rows, passed, failed: rows.length - passed, score: Math.round((passed / rows.length) * 100),
          print() {
            table(rows.map((r) => ({ band: r.id, tekshiruv: r.title, natija: r.result, topilmalar: r.findings.length })), ["band", "tekshiruv", "natija", "topilmalar"]);
            console.log(`Natija: ${passed}/${rows.length} band o'tdi (band raqamlari o'quv uchun, CIS raqamlari emas)`);
          },
        };
      }
      return {
        linux, windows, benchmark, modeString, parseSudoers: (text: string) => parseSudoers(text), uacExplain, isUnquoted,
        /** Shu lab'da yurgizilgan auditlarning barcha topilmalari. */
        findings: () => [...store].sort((a, b) => SEV.indexOf(a.severity) - SEV.indexOf(b.severity)),
      };
    }

    return { make };
  })();

  INSTALL.push((lab) => {
    lab.audit = hostAudit.make(lab);
  });

  // ================================================================ 90-attack.ts
  // MITRE ATT&CK, detection engineering, purple team va hisobot (1, 10, 11, 12-modullar).
  //
  //   PT.attack.technique("T1110.003")          -> nom, taktikalar, data component'lar
  //   const r = PT.detect.sigma(yamlMatni)       -> Sigma qoidasining kichik qismi
  //   PT.detect.run([r], lab.eng.telemetry)      -> alertlar
  //   const plan = lab.purple.plan(); lab.purple.emulate(plan); lab.purple.run(plan).print()
  //   PT.report.build({ engagement: lab.eng, findings })   -> markdown hisobot
  //
  // Hammasi xotiradagi model: "emulyatsiya" hech qanday buyruq bajarmaydi, faqat o'quv telemetriyasiga yozuv qo'shadi.

  /** MITRE ATT&CK Enterprise'ning kursda ishlatiladigan qismi. */
  const attack = (() => {
    // Manba: https://github.com/mitre/cti/blob/ATT%26CK-v20.1/enterprise-attack/enterprise-attack.json
    // (ATT&CK v20.1). Data component'lar: x-mitre-detection-strategy -> x-mitre-analytic -> x_mitre_log_source_references
    // zanjiridan, eng ko'p uchraydigan 5 tagacha. Reconnaissance texnikalarining ayrimlarida ro'yxat bo'sh: ular
    // himoyachi tizimidan tashqarida bo'ladi. v19'dan boshlab "Defense Evasion" ikkiga bo'lingan: Stealth va
    // Defense Impairment, shuning uchun taktikalar 15 ta.
    const VERSION = "20.1";
    type Tactic = { id: string; short: string; name: string; uz: string };
    const TACTICS: Tactic[] = (
      [
        ["TA0043", "reconnaissance", "Reconnaissance", "razvedka"],
        ["TA0042", "resource-development", "Resource Development", "resurs tayyorlash"],
        ["TA0001", "initial-access", "Initial Access", "dastlabki kirish"],
        ["TA0002", "execution", "Execution", "kod bajarish"],
        ["TA0003", "persistence", "Persistence", "o'rnashib qolish"],
        ["TA0004", "privilege-escalation", "Privilege Escalation", "imtiyozni oshirish"],
        ["TA0005", "stealth", "Stealth", "yashirinish"],
        ["TA0112", "defense-impairment", "Defense Impairment", "himoyani zaiflashtirish"],
        ["TA0006", "credential-access", "Credential Access", "hisob ma'lumotlarini olish"],
        ["TA0007", "discovery", "Discovery", "muhitni o'rganish"],
        ["TA0008", "lateral-movement", "Lateral Movement", "tarmoq ichida siljish"],
        ["TA0009", "collection", "Collection", "ma'lumot yig'ish"],
        ["TA0011", "command-and-control", "Command and Control", "boshqaruv aloqasi"],
        ["TA0010", "exfiltration", "Exfiltration", "ma'lumotni olib chiqish"],
        ["TA0040", "impact", "Impact", "zarar yetkazish"],
      ] as const
    ).map(([id, short, name, uz]) => ({ id, short, name, uz }));
    const COMPONENTS: string[] = ["Network Traffic Content", "Network Traffic Flow", "Active DNS", "Domain Registration", "Passive DNS", "Application Log Content", "Process Creation", "Module Load", "Network Connection Creation", "Logon Session Metadata", "User Account Authentication", "File Creation", "Logon Session Creation", "Command Execution", "Process Metadata", "File Modification", "Scheduled Job Creation", "Scheduled Job Modification", "Windows Registry Key Modification", "Service Creation", "User Account Modification", "Active Directory Object Modification", "Active Directory Object Creation", "User Account Creation", "Driver Load", "OS API Execution", "File Metadata", "Process Access", "Process Termination", "Container Enumeration", "Container Creation", "Kernel Module Load", "File Deletion", "Service Metadata", "Cloud Service Modification", "Host Status", "Firewall Rule Modification", "File Access", "Active Directory Credential Request", "Active Directory Object Access", "Active Directory Object Deletion", "Network Share Access", "Cloud Service Metadata", "User Account Metadata", "Cloud Service Enumeration", "Named Pipe Metadata", "Cloud Storage Enumeration", "Instance Enumeration", "Instance Metadata", "Cloud Storage Access", "Pod Enumeration", "Drive Access", "Cloud Storage Modification", "Cloud Storage Metadata", "Snapshot Creation", "Snapshot Deletion", "Cloud Storage Deletion"];
    // "id|nom|taktika indekslari (hex, TACTICS tartibida)|data component indekslari"
    const ROWS: string[] = [
      "T1595|Active Scanning|0|0,1",
      "T1595.001|Scanning IP Blocks|0|0,1",
      "T1595.002|Vulnerability Scanning|0|0,1",
      "T1590|Gather Victim Network Information|0|",
      "T1590.002|DNS|0|",
      "T1589.002|Email Addresses|0|0",
      "T1591|Gather Victim Org Information|0|",
      "T1593.003|Code Repositories|0|",
      "T1596|Search Open Technical Databases|0|",
      "T1596.003|Digital Certificates|0|",
      "T1584.001|Domains|1|2,3,4",
      "T1190|Exploit Public-Facing Application|2|5,0,6,7,8",
      "T1133|External Remote Services|24|8,5,9,1,10",
      "T1566|Phishing|2|5,6,11,12",
      "T1566.002|Spearphishing Link|2|5,6,8,0,1",
      "T1078|Valid Accounts|2456|10,6,12,9",
      "T1078.001|Default Accounts|2456|10,12,9",
      "T1078.002|Domain Accounts|2456|9,10,8,6",
      "T1078.003|Local Accounts|2456|10,12,9",
      "T1078.004|Cloud Accounts|2456|10,9,12",
      "T1199|Trusted Relationship|2|12,9,5,0,8",
      "T1059|Command and Scripting Interpreter|3|6,13,10",
      "T1059.001|PowerShell|3|13,7,6,14",
      "T1059.004|Unix Shell|3|13,12,6,8,1",
      "T1053|Scheduled Task/Job|345|15,6,16,13,11",
      "T1053.003|Cron|345|15,6,16",
      "T1053.005|Scheduled Task|345|11,6,16,17,18",
      "T1569.002|Service Execution|3|8,6,19,18",
      "T1098|Account Manipulation|45|20,21,15,6",
      "T1098.001|Additional Cloud Credentials|45|20,22,21",
      "T1098.003|Additional Cloud Roles|45|20,22,21",
      "T1136|Create Account|4|23,15,13,6,20",
      "T1136.002|Domain Account|4|13,12,6,10,23",
      "T1543.002|Systemd Service|45|13,11,15,6,19",
      "T1543.003|Windows Service|45|24,6,19,18",
      "T1505.003|Web Shell|4|6,11,0,15,12",
      "T1548|Abuse Elevation Control Mechanism|5|14,25,6,20,26",
      "T1548.001|Setuid and Setgid|5|13,6,14",
      "T1548.002|Bypass User Account Control|5|9,7,27,6,18",
      "T1548.003|Sudo and Sudo Caching|5|13,15,14,28",
      "T1574.009|Path Interception by Unquoted Path|36|11,26,6,18",
      "T1574.007|Path Interception by PATH Environment Variable|36|11,26,6,18",
      "T1574.010|Services File Permissions Weakness|36|11,26,6,19",
      "T1574.011|Services Registry Permissions Weakness|36|24,6,19,18",
      "T1068|Exploitation for Privilege Escalation|5|6,7,29,24,12",
      "T1484.001|Group Policy Modification|57|21,11,15,6,20",
      "T1611|Escape to Host|5|6,30,11,31,25",
      "T1070|Indicator Removal|6|32,5,26,15,17",
      "T1685|Disable or Modify Tools|7|33,6,34,13,35",
      "T1686|Disable or Modify System Firewall|7|13,36,6,18",
      "T1110|Brute Force|8|10",
      "T1110.001|Password Guessing|8|10",
      "T1110.002|Password Cracking|8|6,37,10,11,27",
      "T1110.003|Password Spraying|8|10",
      "T1110.004|Credential Stuffing|8|10",
      "T1558|Steal or Forge Kerberos Tickets|8|9,38,37,27",
      "T1558.003|Kerberoasting|8|38,12,9,27",
      "T1558.004|AS-REP Roasting|8|38,6",
      "T1003|OS Credential Dumping|8|37,6,27,39,14",
      "T1003.006|DCSync|8|39,40,0",
      "T1003.008|/etc/passwd and /etc/shadow|8|37,6",
      "T1552|Unsecured Credentials|8|13,37,6,10,5",
      "T1552.001|Credentials In Files|8|13,37,12,11,8",
      "T1552.003|Shell History|8|37,11,6,14",
      "T1552.004|Private Keys|8|6,37,13,11,41",
      "T1552.005|Cloud Instance Metadata API|8|42,8,0",
      "T1552.007|Container API|8|5,13,6,10",
      "T1557|Adversary-in-the-Middle|8b|15,0,5,8,1",
      "T1557.001|Name Resolution Poisoning and SMB Relay|8b|0,1,19,18",
      "T1621|Multi-Factor Authentication Request Generation|8|10,5,9",
      "T1539|Steal Web Session Cookie|8|27,37,15,5,12",
      "T1046|Network Service Discovery|9|6,8,1,0",
      "T1018|Remote System Discovery|9|6,13,8,37",
      "T1087|Account Discovery|9|6,43,44,13,37",
      "T1087.002|Domain Account|9|13,6,0",
      "T1087.004|Cloud Account|9|43,13,10,5",
      "T1069.002|Domain Groups|9|6,13,0",
      "T1482|Domain Trust Discovery|9|39,13,7,27,6",
      "T1135|Network Share Discovery|9|8,6,13,25,45",
      "T1580|Cloud Infrastructure Discovery|9|46,47,48",
      "T1619|Cloud Storage Object Discovery|9|49,46",
      "T1613|Container and Resource Discovery|9|29,50",
      "T1021|Remote Services|a|12,13,8,6",
      "T1021.001|Remote Desktop Protocol|a|12,9,8,6",
      "T1021.002|SMB/Windows Admin Shares|a|12,8,6",
      "T1021.004|SSH|a|9,1,6,13,12",
      "T1550.002|Pass the Hash|a|38,12,8,6",
      "T1210|Exploitation of Remote Services|a|5,0,6,11,7",
      "T1039|Data from Network Shared Drive|b|51,37,11,41",
      "T1213|Data from Information Repositories|b|5,34,49,13,37",
      "T1530|Data from Cloud Storage|b|49,0,10,43",
      "T1114|Email Collection|b|5,13,37,8,12",
      "T1071|Application Layer Protocol|c|0,13,8,1,6",
      "T1071.004|DNS|c|0,1,8,6",
      "T1105|Ingress Tool Transfer|c|11,13,8,1,6",
      "T1041|Exfiltration Over C2 Channel|d|0,1,6,37,8",
      "T1048|Exfiltration Over Alternative Protocol|d|8,6,11,1,49",
      "T1567|Exfiltration Over Web Service|d|37,8,0,6,5",
      "T1567.002|Exfiltration to Cloud Storage|d|37,1,6,13,8",
      "T1537|Transfer Data to Cloud Account|d|52,53,5,0,54",
      "T1486|Data Encrypted for Impact|e|15,6,52,13,11",
      "T1490|Inhibit System Recovery|e|13,32,55,56,6",
      "T1489|Service Stop|e|33,6,32,9,28",
      "T1485|Data Destruction|e|32,6,56,13,11",
    ];
    /** Eski (revoked) id -> yangi id. */
    const REVOKED: Record<string, string> = {"T1081": "T1552.001", "T1562.001": "T1685", "T1208": "T1558.003", "T1100": "T1505.003", "T1562.004": "T1686", "T1050": "T1543.003", "T1145": "T1552.004", "T1562.006": "T1685", "T1562": "T1685", "T1192": "T1566.002", "T1077": "T1021.002", "T1086": "T1059.001", "T1139": "T1552.003", "T1075": "T1550.002", "T1076": "T1021.001"};
    type Technique = { id: string; name: string; tactics: string[]; parent?: string; components: string[]; url: string; replaces?: string };
    const ALL: Technique[] = ROWS.map((row) => {
      const [id, name, t, c] = row.split("|");
      return {
        id,
        name,
        tactics: [...t].map((x) => TACTICS[parseInt(x, 16)].id),
        parent: id.includes(".") ? id.split(".")[0] : undefined,
        components: c ? c.split(",").map((i) => COMPONENTS[Number(i)]) : [],
        url: `https://attack.mitre.org/techniques/${id.replace(".", "/")}/`,
      };
    });
    const BY_ID = new Map(ALL.map((t) => [t.id, t]));
    const copy = (t: Technique): Technique => ({ ...t, tactics: [...t.tactics], components: [...t.components] });
    /** Texnika shu ro'yxatda bormi (eski id ham hisobga olinadi). */
    const has = (id: string) => BY_ID.has(REVOKED[id] ?? id);
    /** Texnika ma'lumoti. Eski id berilsa yangisi qaytadi va `replaces` maydonida eskisi ko'rsatiladi. */
    function technique(id: string): Technique {
      const key = id.trim().toUpperCase();
      const t = BY_ID.get(REVOKED[key] ?? key);
      if (!t) return fail("attack.technique", `${id} kurs ro'yxatida yo'q (PT.attack.search("...") bilan qidiring)`);
      return REVOKED[key] ? { ...copy(t), replaces: key } : copy(t);
    }
    /** Taktikani id (TA0006), qisqa nom (credential-access) yoki to'liq nom bo'yicha topadi. */
    function tactic(q: string): Tactic {
      const k = q.trim().toLowerCase().replace(/_/g, "-");
      return TACTICS.find((t) => t.id.toLowerCase() === k || t.short === k || t.name.toLowerCase() === k) ?? fail("attack.tactic", `noma'lum taktika: ${q}`);
    }
    /** 15 ta taktika, ATT&CK matritsasi tartibida. */
    const tactics = () => TACTICS.map((t) => ({ ...t }));
    /** Ro'yxatdagi barcha texnikalar; taktika berilsa faqat shu taktikadagilar. */
    function techniques(tacticQuery?: string): Technique[] {
      const id = tacticQuery ? tactic(tacticQuery).id : undefined;
      return ALL.filter((t) => !id || t.tactics.includes(id)).map(copy);
    }
    /** Id, nom yoki data component bo'yicha qidiruv. */
    function search(q: string): Technique[] {
      const k = q.trim().toLowerCase();
      return ALL.filter((t) => t.id.toLowerCase().startsWith(k) || t.name.toLowerCase().includes(k) || t.components.some((c) => c.toLowerCase().includes(k))).map(copy);
    }
    /** Berilgan texnikalar matritsada: har taktika ustunidagi id'lar (bo'sh ustunlar ham bor). */
    function navigator(ids: string[]) {
      const list = [...new Set(ids.map((i) => technique(i).id))].map((i) => BY_ID.get(i)!);
      return TACTICS.map((ta) => ({ tactic: ta.id, name: ta.name, techniques: list.filter((t) => t.tactics.includes(ta.id)).map((t) => t.id).sort() }));
    }
    /** Matritsani chop etadi (faqat tanlangan texnikalari bor taktikalar). */
    function printNavigator(ids: string[]) {
      const cols = navigator(ids).filter((c) => c.techniques.length);
      if (!cols.length) return console.log("(texnika tanlanmagan)");
      for (const c of cols) {
        console.log(`${c.tactic} ${c.name}`);
        for (const id of c.techniques) console.log(`   [x] ${id.padEnd(10)} ${BY_ID.get(id)!.name}`);
      }
    }
    // Lockheed Martin Cyber Kill Chain (Hutchins, Cloppert, Amin, 2011). ATT&CK bilan moslik rasmiy emas:
    // kurs talqini, chunki ikki model bir-biriga birma-bir mos kelmaydi.
    const KILL_CHAIN: [string, string, string[]][] = [
      ["Reconnaissance", "nishon haqida ma'lumot yig'ish", ["TA0043"]],
      ["Weaponization", "vosita tayyorlash (hujumchi tomonida, himoyachiga deyarli ko'rinmaydi)", ["TA0042"]],
      ["Delivery", "vositani nishonga yetkazish", ["TA0001"]],
      ["Exploitation", "zaiflikdan foydalanish", ["TA0001", "TA0002"]],
      ["Installation", "o'rnashib qolish", ["TA0003", "TA0004"]],
      ["Command and Control (C2)", "tashqaridan boshqaruv aloqasi", ["TA0011"]],
      ["Actions on Objectives", "asosiy maqsad: ma'lumot, zarar, keyingi siljish", ["TA0006", "TA0007", "TA0008", "TA0009", "TA0010", "TA0040"]],
    ];
    /** Kill chain'ning 7 bosqichi va ularga (taxminan) mos ATT&CK taktikalari. */
    const killChain = () => KILL_CHAIN.map(([phase, uz, ta], i) => ({ n: i + 1, phase, uz, tactics: [...ta] }));

    return { version: VERSION, tactics, tactic, techniques, technique, has, search, navigator, printNavigator, killChain, revoked: { ...REVOKED } };
  })();
  PT.attack = attack;

  /** Detection qoidalari: soddalashtirilgan qoida tili, Sigma'ning kichik qismi va qamrov jadvali. */
  const detect = (() => {
    type Ev = TEvent;
    type Matcher =
      | string
      | number
      | boolean
      | null
      | (string | number)[]
      | { re?: string; contains?: string; startsWith?: string; gt?: number; gte?: number; lt?: number; lte?: number; neq?: string | number; cidr?: string; exists?: boolean }
      | ((value: unknown, event: Ev) => boolean);
    type Where = Record<string, Matcher> | ((event: Ev) => boolean);
    type Level = "informational" | "low" | "medium" | "high" | "critical";
    type RuleSpec = {
      name: string;
      source?: string | string[];
      kind?: string;
      where?: Where;
      not?: Where;
      threshold?: number;
      window?: number; // daqiqa
      groupBy?: string | string[];
      distinct?: string; // threshold shu maydonning turli qiymatlarini sanaydi
      attack?: string | string[];
      level?: Level;
      description?: string;
    };
    type Rule = Omit<RuleSpec, "source" | "attack" | "groupBy" | "threshold" | "window" | "level"> & {
      source: string[];
      attack: string[];
      groupBy: string[];
      threshold: number;
      window: number;
      level: Level;
      match: (e: Ev) => boolean;
    };
    type Alert = { rule: string; level: Level; attack: string[]; t: number; time: string; group: Record<string, unknown>; count: number; events: Ev[] };

    const low = (v: unknown) => String(v).toLowerCase();
    /** Hodisa maydoni (katta-kichik harf farqsiz): avval yuqori daraja, keyin data; "a.b.c" ichki obyekt. */
    function field(e: Ev, name: string): unknown {
      const pick = (o: unknown, k: string): unknown => {
        if (!o || typeof o !== "object") return undefined;
        const rec = o as Record<string, unknown>;
        if (k in rec) return rec[k];
        const hit = Object.keys(rec).find((x) => x.toLowerCase() === k.toLowerCase());
        return hit === undefined ? undefined : rec[hit];
      };
      const walk = (root: unknown) => {
        const direct = pick(root, name);
        if (direct !== undefined) return direct;
        return name.split(".").reduce<unknown>((o, k) => pick(o, k), root);
      };
      const top = walk(e);
      return top !== undefined ? top : walk(e.data);
    }
    const values = (v: unknown): unknown[] => (Array.isArray(v) ? v : [v]);
    const eq = (actual: unknown, want: unknown) => values(actual).some((a) => a !== undefined && a !== null && low(a) === low(want));
    function matches(m: Matcher, v: unknown, e: Ev): boolean {
      if (typeof m === "function") return m(v, e);
      if (m === null) return v === undefined || v === null;
      if (Array.isArray(m)) return m.some((x) => eq(v, x));
      if (typeof m !== "object") return eq(v, m);
      const present = v !== undefined && v !== null;
      if (m.exists !== undefined && m.exists !== present) return false;
      if (m.neq !== undefined && eq(v, m.neq)) return false;
      const some = (f: (s: string) => boolean) => present && values(v).some((x) => f(String(x)));
      if (m.re !== undefined && !some((s) => new RegExp(m.re!).test(s))) return false;
      if (m.contains !== undefined && !some((s) => low(s).includes(low(m.contains)))) return false;
      if (m.startsWith !== undefined && !some((s) => low(s).startsWith(low(m.startsWith)))) return false;
      if (m.cidr !== undefined && !some((s) => inCidr(s, m.cidr!))) return false;
      for (const [op, f] of [["gt", (a: number, b: number) => a > b], ["gte", (a: number, b: number) => a >= b], ["lt", (a: number, b: number) => a < b], ["lte", (a: number, b: number) => a <= b]] as const) {
        const limit = m[op];
        if (limit !== undefined && !(present && f(Number(v), limit))) return false;
      }
      return true;
    }
    const test = (w: Where, e: Ev) => (typeof w === "function" ? w(e) : Object.entries(w).every(([k, m]) => matches(m, field(e, k), e)));
    const list = (x?: string | string[]) => (x === undefined ? [] : Array.isArray(x) ? [...x] : [x]);

    /**
     * Qoida yaratadi. `where` - maydon: qiymat (massiv = OR, obyekt = amal, funksiya) yoki butun hodisa ustidagi
     * funksiya; maydonlar AND bilan bog'lanadi. `not` - istisno (false positive filtri).
     * threshold/window/groupBy: bir guruhda `window` daqiqa ichida kamida `threshold` ta hodisa (distinct berilsa,
     * shu maydonning turli qiymati).
     */
    function rule(spec: RuleSpec): Rule {
      if (!spec.name) return fail("detect.rule", "name kerak");
      const threshold = spec.threshold ?? 1;
      const window = spec.window ?? 0;
      if (!Number.isInteger(threshold) || threshold < 1) return fail("detect.rule", "threshold 1 yoki katta butun son bo'lishi kerak");
      if (threshold > 1 && window <= 0) return fail("detect.rule", `${spec.name}: threshold > 1 uchun window (daqiqa) kerak`);
      const source = list(spec.source);
      const match = (e: Ev) =>
        (!source.length || source.includes(e.source)) && (!spec.kind || e.kind === spec.kind) && (!spec.where || test(spec.where, e)) && !(spec.not && test(spec.not, e));
      return {
        ...spec,
        source,
        attack: list(spec.attack).map((id) => (attack.has(id) ? attack.technique(id).id : id)),
        groupBy: list(spec.groupBy),
        threshold,
        window,
        level: spec.level ?? "medium",
        match,
      };
    }

    /** Qoidalarni telemetriyaga qo'llaydi. Alert vaqti - chegara to'lgan hodisa vaqti; davomi shu alertga qo'shiladi. */
    function run(rules: Rule | Rule[], telemetry: Ev[]): Alert[] {
      const out: Alert[] = [];
      const sorted = [...telemetry].sort((a, b) => a.t - b.t);
      for (const r of Array.isArray(rules) ? rules : [rules]) {
        const state = new Map<string, { buf: Ev[]; open?: Alert }>();
        for (const e of sorted) {
          if (!r.match(e)) continue;
          const group = Object.fromEntries(r.groupBy.map((g) => [g, field(e, g)]));
          const key = JSON.stringify(Object.values(group));
          const s = state.get(key) ?? { buf: [] };
          state.set(key, s);
          // Ochiq alert: oxirgi hodisasidan `window` daqiqa o'tmagan bo'lsa, yangi alert ochilmaydi (suppression).
          if (s.open && r.window > 0 && e.t - s.open.events[s.open.events.length - 1].t <= r.window) {
            s.open.events.push(e);
            s.open.count++;
            continue;
          }
          s.open = undefined;
          s.buf = s.buf.filter((x) => e.t - x.t <= r.window);
          s.buf.push(e);
          const n = r.distinct ? new Set(s.buf.map((x) => String(field(x, r.distinct!)))).size : r.window > 0 ? s.buf.length : 1;
          if (n >= r.threshold) {
            const events = r.window > 0 ? s.buf : [e];
            s.open = { rule: r.name, level: r.level, attack: [...r.attack], t: e.t, time: e.time, group, count: events.length, events: [...events] };
            out.push(s.open);
            s.buf = [];
          }
        }
      }
      return out.sort((a, b) => a.t - b.t);
    }
    /** Alertlar jadvali. */
    function printAlerts(alerts: Alert[]) {
      table(alerts.map((a) => ({ vaqt: a.time, daraja: a.level, qoida: a.rule, guruh: Object.values(a.group).join(", "), soni: a.count, attack: a.attack.join(",") })), ["vaqt", "daraja", "qoida", "guruh", "soni", "attack"]);
    }
    /**
     * Qoida sifatini o'lchash: `malicious` qaysi hodisa haqiqatan hujumga tegishli ekanini aytadi.
     * tp/fp - alertlar soni, fn - hech bir alertga tushmagan zararli hodisalar soni.
     */
    function score(rules: Rule | Rule[], telemetry: Ev[], malicious: (e: Ev) => boolean) {
      const rs = Array.isArray(rules) ? rules : [rules];
      const alerts = run(rs, telemetry);
      const tp = alerts.filter((a) => a.events.some(malicious)).length;
      const fp = alerts.length - tp;
      const caught = new Set(alerts.flatMap((a) => a.events));
      const fn = telemetry.filter((e) => malicious(e) && rs.some((r) => !r.source.length || r.source.includes(e.source)) && !caught.has(e)).length;
      return { alerts: alerts.length, tp, fp, fn, precision: alerts.length ? r3(tp / alerts.length) : 0 };
    }

    // ------------------------------------------------------------ YAML (kichik qism) va Sigma
    // Spetsifikatsiya: https://github.com/SigmaHQ/sigma-specification (specification/sigma-rules-specification.md va
    // sigma-appendix-modifiers.md, versiya 2.1.0).
    type Yaml = string | number | boolean | null | Yaml[] | { [k: string]: Yaml };
    /** YAML'ning qoida yozishga yetadigan qismi: bloklar, ro'yxatlar, [a, b], qo'shtirnoq, izoh, | va > matn. */
    function yaml(text: string): Yaml {
      const lines = text.replace(/\r/g, "").split("\n");
      let i = 0;
      const bad = (msg: string): never => fail("detect.sigma", `YAML ${i + 1}-qator: ${msg}`);
      const stripComment = (s: string) => {
        let q = "";
        for (let k = 0; k < s.length; k++) {
          const c = s[k];
          if (q) {
            if (c === "\\" && q === '"') k++;
            else if (c === q) q = "";
          } else if ((c === "'" || c === '"') && (k === 0 || /[\s[,:-]/.test(s[k - 1]))) q = c;
          else if (c === "#" && (k === 0 || /\s/.test(s[k - 1]))) return s.slice(0, k);
        }
        return s;
      };
      const peek = () => {
        while (i < lines.length && (!stripComment(lines[i]).trim() || lines[i].trim() === "---")) i++;
        if (i >= lines.length) return null;
        if (/^ *\t/.test(lines[i])) bad("tab bilan chekinish mumkin emas");
        const s = stripComment(lines[i]).trimEnd();
        const indent = s.length - s.trimStart().length;
        return { indent, s: s.slice(indent) };
      };
      const scalar = (s: string): Yaml => {
        const v = s.trim();
        if (v.startsWith("'")) return v.endsWith("'") && v.length > 1 ? v.slice(1, -1).replace(/''/g, "'") : bad("yopilmagan qo'shtirnoq");
        if (v.startsWith('"'))
          return v.endsWith('"') && v.length > 1 ? v.slice(1, -1).replace(/\\(["\\nt])/g, (_, c) => (c === "n" ? "\n" : c === "t" ? "\t" : c)) : bad("yopilmagan qo'shtirnoq");
        if (v.startsWith("[")) {
          if (!v.endsWith("]")) bad("yopilmagan [");
          return (v.slice(1, -1).match(/\s*'(?:[^']|'')*'\s*|\s*"(?:[^"\\]|\\.)*"\s*|[^,]+/g) ?? []).filter((x) => x.trim()).map(scalar);
        }
        if (v === "null" || v === "~") return null;
        if (v === "true" || v === "false") return v === "true";
        if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
        if (/^[{&*]/.test(v) && v !== "*" && !/^\*./.test(v)) bad("{}, anchor va alias qo'llab-quvvatlanmaydi");
        return v;
      };
      const KEY = /^('[^']*'|"[^"]*"|[^\s'"][^:]*?|):(?:\s+(.*))?$/;
      const block = (indent: number): Yaml => {
        const first = peek();
        if (!first) return null;
        if (first.s === "-" || first.s.startsWith("- ")) {
          const arr: Yaml[] = [];
          for (let l = peek(); l && l.indent === indent && (l.s === "-" || l.s.startsWith("- ")); l = peek()) {
            const rest = l.s.slice(1).trimStart();
            if (!rest) {
              i++;
              const n = peek();
              arr.push(n && n.indent > indent ? block(n.indent) : null);
            } else if (KEY.test(rest)) {
              const inner = indent + l.s.length - rest.length;
              lines[i] = " ".repeat(inner) + rest;
              arr.push(block(inner));
            } else {
              i++;
              arr.push(scalar(rest));
            }
          }
          return arr;
        }
        const obj: { [k: string]: Yaml } = {};
        for (let l = peek(); l && l.indent === indent && !l.s.startsWith("- "); l = peek()) {
          const m = KEY.exec(l.s) ?? bad(`"kalit: qiymat" kutilgan edi: ${l.s}`);
          const key = m[1].replace(/^['"]|['"]$/g, "");
          if (key in obj) bad(`takroriy kalit: ${key}`);
          const val = (m[2] ?? "").trim();
          i++;
          if (val === "|" || val === ">" || val === "|-" || val === ">-") {
            const body: string[] = [];
            while (i < lines.length && (!lines[i].trim() || lines[i].length - lines[i].trimStart().length > indent)) body.push(lines[i++].trim());
            obj[key] = body.join(val.startsWith("|") ? "\n" : " ").trim();
          } else if (val) obj[key] = scalar(val);
          else {
            const n = peek();
            obj[key] = n && (n.indent > indent || (n.indent === indent && n.s.startsWith("- "))) ? block(n.indent) : null;
          }
        }
        return obj;
      };
      const head = peek();
      const result = head ? block(head.indent) : null;
      if (peek()) bad("chekinish noto'g'ri");
      return result;
    }

    const isMap = (v: Yaml): v is { [k: string]: Yaml } => !!v && typeof v === "object" && !Array.isArray(v);
    /** Sigma qiymati (* va ?, \ bilan ekranlash) -> regex manbasi. */
    function wildcard(s: string): string {
      let out = "";
      for (let k = 0; k < s.length; k++) {
        const c = s[k];
        if (c === "\\" && (s[k + 1] === "*" || s[k + 1] === "?" || s[k + 1] === "\\")) out += "\\" + s[++k];
        else if (c === "*") out += ".*";
        else if (c === "?") out += ".";
        else out += c.replace(/[.+^${}()|[\]\\]/g, "\\$&");
      }
      return out;
    }
    const MODIFIERS = ["contains", "startswith", "endswith", "all", "cased", "exists", "neq", "re", "i", "m", "s", "lt", "lte", "gt", "gte", "cidr"];
    function fieldTest(key: string, expected: Yaml): (e: Ev) => boolean {
      const [name, ...mods] = key.split("|");
      for (const m of mods) if (!MODIFIERS.includes(m)) return fail("detect.sigma", `"${m}" modifier'i bu modelda qo'llab-quvvatlanmaydi (mumkin: ${MODIFIERS.join(", ")})`);
      const has = (m: string) => mods.includes(m);
      const wants = values(expected) as Yaml[];
      const one = (want: Yaml): ((v: unknown) => boolean) => {
        const present = (v: unknown) => v !== undefined && v !== null;
        if (has("exists")) return (v) => present(v) === (want === true);
        if (want === null) return (v) => !present(v);
        const some = (f: (x: string) => boolean) => (v: unknown) => present(v) && values(v).some((x) => f(String(x)));
        if (has("re")) {
          const rx = new RegExp(String(want), ["i", "m", "s"].filter(has).join(""));
          return some((x) => rx.test(x));
        }
        if (has("cidr")) return some((x) => inCidr(x, String(want)));
        if (has("lt") || has("lte") || has("gt") || has("gte")) {
          const n = Number(want);
          return some((x) => (has("lt") ? Number(x) < n : has("lte") ? Number(x) <= n : has("gt") ? Number(x) > n : Number(x) >= n));
        }
        let body = wildcard(String(want));
        if (has("contains")) body = `.*${body}.*`;
        if (has("startswith")) body = `${body}.*`;
        if (has("endswith")) body = `.*${body}`;
        const rx = new RegExp(`^${body}$`, has("cased") ? "s" : "is");
        return some((x) => rx.test(x));
      };
      const tests = wants.map(one);
      return (e) => {
        if (!name) {
          // kalit so'z qidiruvi: butun hodisa matni
          const text = low(JSON.stringify([e.kind, e.host, e.src, e.dst, e.data]));
          const hit = (w: Yaml) => new RegExp(wildcard(low(w)), "s").test(text);
          return has("all") ? wants.every(hit) : wants.some(hit);
        }
        const v = field(e, name);
        const res = has("all") ? tests.every((t) => t(v)) : tests.some((t) => t(v));
        return has("neq") ? !res : res;
      };
    }
    function searchId(def: Yaml): (e: Ev) => boolean {
      if (isMap(def)) {
        const parts = Object.entries(def).map(([k, v]) => fieldTest(k, v));
        return (e) => parts.every((p) => p(e));
      }
      const items = values(def) as Yaml[];
      const parts = items.map((x) => (isMap(x) ? searchId(x) : fieldTest("", x)));
      return (e) => parts.some((p) => p(e));
    }
    function condition(expr: string, ids: Record<string, (e: Ev) => boolean>): (e: Ev) => boolean {
      const tokens = expr.match(/\(|\)|[^\s()]+/g) ?? [];
      let p = 0;
      const bad = (m: string): never => fail("detect.sigma", `condition "${expr}": ${m}`);
      type F = (e: Ev) => boolean;
      const or = (): F => {
        let a = and();
        while (tokens[p] === "or") {
          p++;
          const x = a, y = and();
          a = (e) => x(e) || y(e);
        }
        return a;
      };
      const and = (): F => {
        let a = not();
        while (tokens[p] === "and") {
          p++;
          const x = a, y = not();
          a = (e) => x(e) && y(e);
        }
        return a;
      };
      const not = (): F => {
        if (tokens[p] !== "not") return atom();
        p++;
        const x = not();
        return (e) => !x(e);
      };
      const atom = (): F => {
        const t = tokens[p++] ?? bad("kutilmagan oxir");
        if (t === "(") {
          const x = or();
          if (tokens[p++] !== ")") bad("qavs yopilmagan");
          return x;
        }
        if ((t === "1" || t === "all") && tokens[p] === "of") {
          p++;
          const pat = tokens[p++] ?? bad("'of' dan keyin nom kerak");
          const rx = new RegExp(`^${wildcard(pat === "them" ? "*" : pat)}$`);
          const names = Object.keys(ids).filter((n) => rx.test(n) && !n.startsWith("_"));
          if (!names.length) bad(`"${pat}" ga mos search-identifier yo'q`);
          return t === "1" ? (e) => names.some((n) => ids[n](e)) : (e) => names.every((n) => ids[n](e));
        }
        return ids[t] ?? bad(`noma'lum nom: ${t}`);
      };
      const result = or();
      if (p < tokens.length) bad(`ortiqcha: ${tokens.slice(p).join(" ")}`);
      return result;
    }
    /** Sigma logsource -> laboratoriya telemetriya manbasi (model moslamasi). */
    function sourceOf(ls: { [k: string]: Yaml }): string[] {
      const product = low(ls.product ?? ""), service = low(ls.service ?? ""), category = low(ls.category ?? "");
      if (service === "cloudtrail") return ["cloudtrail"];
      if (product === "kubernetes") return ["k8s-audit"];
      if (product === "windows" && service === "security") return ["dc"];
      if (category === "process_creation" || category === "file_event") return ["edr"];
      if (category === "webserver" || category === "proxy") return ["web"];
      if (category === "firewall") return ["fw"];
      if (category === "dns") return ["dns"];
      if (category === "ids") return ["ids"];
      if (product === "linux" || service === "sshd" || service === "auth") return ["auth"];
      return fail("detect.sigma", `logsource ${JSON.stringify(ls)} uchun lab manbasi yo'q; opts.source bering`);
    }
    /**
     * Sigma qoidasining kichik qismini o'qiydi: title, logsource, detection (map, ro'yxat, kalit so'z, modifier'lar),
     * condition (and/or/not, qavs, "1 of x*", "all of them"), level, tags (attack.tXXXX). Windows EventID maydoni
     * data.eventId bilan mos keladi. Sigma'ning correlation qoidalari o'rniga opts: { threshold, window, groupBy }.
     */
    function sigma(text: string, opts: Partial<Pick<RuleSpec, "source" | "threshold" | "window" | "groupBy" | "distinct">> = {}): Rule {
      const doc = yaml(text);
      if (!isMap(doc)) return fail("detect.sigma", "YAML obyekt bo'lishi kerak");
      const { title, logsource, detection } = doc;
      if (typeof title !== "string" || !title) return fail("detect.sigma", "title majburiy");
      if (!isMap(logsource ?? null)) return fail("detect.sigma", "logsource majburiy");
      if (!isMap(detection ?? null)) return fail("detect.sigma", "detection majburiy");
      const det = detection as { [k: string]: Yaml };
      const ids = Object.fromEntries(Object.entries(det).filter(([k]) => k !== "condition" && k !== "timeframe").map(([k, v]) => [k, searchId(v)]));
      const conds = values(det.condition ?? null).filter((c): c is string => typeof c === "string");
      if (!conds.length) return fail("detect.sigma", "detection.condition majburiy");
      const compiled = conds.map((c) => condition(c, ids));
      const tags = values(doc.tags ?? []).map(low);
      const level = low(doc.level ?? "medium") as Level;
      if (!["informational", "low", "medium", "high", "critical"].includes(level)) return fail("detect.sigma", `noma'lum level: ${level}`);
      return rule({
        name: title,
        description: typeof doc.description === "string" ? doc.description : undefined,
        level,
        attack: tags.filter((t) => /^attack\.t\d{4}(\.\d{3})?$/.test(t)).map((t) => t.slice(7).toUpperCase()),
        ...opts,
        source: opts.source ?? sourceOf(logsource as { [k: string]: Yaml }),
        where: (e: Ev) => compiled.some((c) => c(e)),
      });
    }

    // ------------------------------------------------------------ tayyor qoidalar va qamrov
    /**
     * Boshlang'ich qoidalar to'plami (o'quv chegaralari: real muhitda baza darajasiga qarab sozlanadi).
     * Event ID va maydon nomlari: Microsoft Learn "4768", "4769", "4771", "4720", "4728" sahifalari,
     * CloudTrail eventName, Kubernetes audit (verb, objectRef).
     */
    function library(): Rule[] {
      const external = (e: Ev) => !!e.src && isIp(e.src) && !inCidr(e.src, "10.0.0.0/8");
      return [
        rule({ name: "Port scan: bir manbadan ko'p port", source: "fw", where: { dport: { exists: true } }, groupBy: "src", distinct: "dport", threshold: 10, window: 5, attack: ["T1046", "T1595.001"], level: "medium" }),
        rule({ name: "Password spraying: bir IP, ko'p akkaunt (4771/4625)", source: "dc", where: { eventId: [4771, 4625] }, groupBy: "ipAddress", distinct: "targetUserName", threshold: 5, window: 10, attack: "T1110.003", level: "high" }),
        rule({ name: "Kerberoasting: RC4 bilan TGS so'rovi (4769)", source: "dc", where: { eventId: 4769, ticketEncryptionType: "0x17", serviceName: (v) => !String(v ?? "").endsWith("$") && low(v) !== "krbtgt" }, attack: "T1558.003", level: "high" }),
        rule({ name: "AS-REP roasting: pre-auth'siz TGT (4768)", source: "dc", where: { eventId: 4768, preAuthType: 0 }, attack: "T1558.004", level: "high" }),
        rule({ name: "Yangi domen akkaunti (4720)", source: "dc", where: { eventId: 4720 }, attack: "T1136.002" }),
        rule({ name: "Imtiyozli guruhga a'zo qo'shildi (4728/4732/4756)", source: "dc", where: { eventId: [4728, 4732, 4756], targetUserName: ["Domain Admins", "Enterprise Admins", "Administrators", "Backup Operators"] }, attack: "T1098", level: "high" }),
        rule({ name: "Cloud: tashqi IP'dan yangi access key", source: "cloudtrail", where: (e) => field(e, "eventName") === "CreateAccessKey" && external(e), attack: "T1098.001", level: "high" }),
        rule({ name: "Cloud: tashqi IP'dan ketma-ket ro'yxatlash", source: "cloudtrail", where: (e) => /^(List|Describe|GetAccount)/.test(String(field(e, "eventName") ?? "")) && external(e), groupBy: "src", distinct: "eventName", threshold: 4, window: 15, attack: ["T1580", "T1619", "T1087"] }),
        rule({ name: "Web: bir manbadan ko'p 401 (login taxmin qilish)", source: "web", where: { status: [401, 429] }, groupBy: "src", threshold: 8, window: 5, attack: "T1110", level: "medium" }),
        rule({ name: "SSH: tashqi manzildan muvaffaqiyatli kirish", source: "auth", where: (e) => /accepted/i.test(String(field(e, "result") ?? e.kind)) && external(e), attack: ["T1021.004", "T1078"] }),
        rule({ name: "IDS: skan alerti", source: "ids", kind: "alert", groupBy: "src", window: 10, attack: ["T1046", "T1018"], level: "low" }),
        rule({ name: "DNS: zona transferi (AXFR) so'rovi", source: "dns", kind: "axfr", attack: "T1590.002", level: "medium" }),
        rule({ name: "Kubernetes: secrets o'qildi", source: "k8s-audit", where: { verb: ["get", "list", "watch"], "objectRef.resource": "secrets" }, not: { "user.username": { re: "^(system:kube-controller-manager|system:kube-scheduler|system:node:[^:]+|system:serviceaccount:fleet-prod:api-sa)$" } }, attack: "T1552.007", level: "high" }),
      ];
    }
    /** Qamrov: har texnika uchun qaysi qoidalar bor ("qoida" aniq, "qisman" - ota yoki bola texnika qoidasi). */
    function coverage(rules: Rule[], techniques?: string[], telemetry?: Ev[]) {
      const ids = techniques?.length ? techniques.map((t) => attack.technique(t).id) : [...new Set(rules.flatMap((r) => r.attack))].filter((id) => attack.has(id));
      const alerts = telemetry ? run(rules, telemetry) : [];
      const rows = [...new Set(ids)].map((id) => {
        const t = attack.technique(id);
        const exact = rules.filter((r) => r.attack.includes(id));
        const near = rules.filter((r) => !exact.includes(r) && r.attack.some((a) => a.startsWith(id + ".") || id.startsWith(a + ".")));
        return {
          id,
          name: t.name,
          tactics: t.tactics,
          components: t.components,
          status: exact.length ? ("qoida" as const) : near.length ? ("qisman" as const) : ("yo'q" as const),
          rules: (exact.length ? exact : near).map((r) => r.name),
          alerts: alerts.filter((a) => a.attack.some((x) => x === id || x.startsWith(id + "."))).length,
        };
      });
      const covered = rows.filter((r) => r.status === "qoida").length;
      const partial = rows.filter((r) => r.status === "qisman").length;
      return { rows, total: rows.length, covered, partial, missing: rows.length - covered - partial, percent: rows.length ? Math.round((covered / rows.length) * 100) : 0 };
    }
    /** Qamrov jadvalini chop etadi. */
    function printCoverage(c: ReturnType<typeof coverage>) {
      table(c.rows.map((r) => ({ texnika: r.id, nom: r.name, holat: r.status, qoidalar: r.rules.length, "data component": r.components.slice(0, 2).join(", ") })), ["texnika", "nom", "holat", "qoidalar", "data component"]);
      console.log(`Qamrov: ${c.covered}/${c.total} (${c.percent}%), qisman ${c.partial}, yo'q ${c.missing}. Qoida borligi aniqlash ishlashini isbotlamaydi: uni sinang.`);
    }
    return { rule, run, printAlerts, score, sigma, yaml, field, library, coverage, printCoverage };
  })();
  PT.detect = detect;

  /** Hisobot: topilma, to'liq markdown hisobot, risk matritsasi, redaksiya va retest. */
  const report = (() => {
    type Severity = "critical" | "high" | "medium" | "low" | "info";
    type Finding = {
      id: string;
      title: string;
      severity: Severity;
      asset: string;
      category: string;
      evidence: string[];
      impact: string;
      recommendation: string;
      cvss?: { version: string; vector: string; score: number };
      attack?: string[];
      refs?: string[];
      likelihood?: number;
    };
    const ORDER: Severity[] = ["critical", "high", "medium", "low", "info"];
    const UZ: Record<Severity, string> = { critical: "Kritik", high: "Yuqori", medium: "O'rta", low: "Past", info: "Ma'lumot" };
    /** Jiddiylik (keyin CVSS ball) bo'yicha saralangan nusxa. */
    const sort = <T extends Finding>(findings: T[]): T[] =>
      [...findings].sort((a, b) => ORDER.indexOf(a.severity) - ORDER.indexOf(b.severity) || (b.cvss?.score ?? 0) - (a.cvss?.score ?? 0) || a.id.localeCompare(b.id));
    /** Topilma sifatini tekshiradi: kamchiliklar ro'yxati (bo'sh bo'lsa yaxshi). */
    function validate(f: Partial<Finding>): string[] {
      const out: string[] = [];
      for (const k of ["id", "title", "asset", "category", "impact", "recommendation"] as const) if (!String(f[k] ?? "").trim()) out.push(`${k} bo'sh`);
      if (!f.severity || !ORDER.includes(f.severity)) out.push(`severity ${ORDER.join("/")} dan biri bo'lishi kerak`);
      if (!f.evidence?.length) out.push("evidence yo'q: dalilsiz topilma hisobotga kirmaydi");
      if (f.title && f.title.length > 100) out.push("title juda uzun (100 belgigacha)");
      // CVSS sifat shkalasi (FIRST v3.1 va v4.0): 0 None, 0.1-3.9 Low, 4.0-6.9 Medium, 7.0-8.9 High, 9.0-10 Critical.
      if (f.cvss && f.severity) {
        const s = f.cvss.score;
        const band: Severity = s >= 9 ? "critical" : s >= 7 ? "high" : s >= 4 ? "medium" : s > 0 ? "low" : "info";
        if (band !== f.severity) out.push(`severity (${f.severity}) CVSS ${s} darajasidan (${band}) farq qiladi: biznes konteksti bilan asoslang`);
      }
      return out;
    }

    // ------------------------------------------------------------ redaksiya
    const PATTERNS: [string, RegExp, (...m: string[]) => string][] = [
      ["private-key", /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(-----END [A-Z ]*PRIVATE KEY-----|$)/g, () => "[PRIVATE KEY YASHIRILDI]"],
      ["jwt", /\beyJ[\w-]+\.[\w-]+\.[\w-]*/g, () => "[JWT YASHIRILDI]"],
      // AWS access key id: AKIA (doimiy) yoki ASIA (vaqtinchalik) + 16 belgi.
      ["aws-key", /\b(AKIA|ASIA)[0-9A-Z]{12}([0-9A-Z]{4})\b/g, (_, p, tail) => `${p}************${tail}`],
      ["bearer", /\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{8,}/g, (_, k) => `${k} [TOKEN YASHIRILDI]`],
      ["secret", /((?:password|passwd|pwd|parol|secret|token|api[_-]?key|aws_secret_access_key|[\w-]*session[\w-]*)["']?\s*[:=]\s*)("[^"]*"|'[^']*'|[^\s;,&"'[\]]+)/gi, (_, k) => `${k}[YASHIRILDI]`],
      ["url-credential", /(:\/\/[^\s/:@]+:)[^\s/@]+(@)/g, (_, a, b) => `${a}[YASHIRILDI]${b}`],
      ["hash", /\b(?:[a-f0-9]{64}|[a-f0-9]{40}|[a-f0-9]{32})\b|\$(?:2[aby]|6|y|argon2id)\$[^\s:]+/gi, (m) => `${m.slice(0, 6)}...[HASH]`],
      ["email", /\b([A-Za-z0-9])[A-Za-z0-9._%+-]*@([A-Za-z0-9.-]+\.[A-Za-z]{2,})\b/g, (_, a, d) => `${a}***@${d}`],
      ["phone", /\+998[\s-]?\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}\b/g, () => "+998 ** *** ** **"],
      ["ip", /\b(\d{1,3}\.\d{1,3})\.\d{1,3}\.\d{1,3}\b/g, (_, a) => `${a}.x.x`],
    ];
    type RedactOpts = { keep?: string[] };
    /** Matndagi sirlarni yashiradi va nechta topilganini turlari bo'yicha qaytaradi. keep: ["ip", "email"] kabi. */
    function redactWithStats(text: string, opts: RedactOpts = {}) {
      const found: Record<string, number> = {};
      let out = text;
      for (const [name, rx, fn] of PATTERNS) {
        if (opts.keep?.includes(name)) continue;
        out = out.replace(rx, (...m: unknown[]) => {
          found[name] = (found[name] ?? 0) + 1;
          return fn(...(m as string[]));
        });
      }
      return { text: out, found };
    }
    /** Matndagi email, IP, token, parol va kalit namunalarini yashiradi. Regex hamma sirni topmaydi: qo'lda ko'rib chiqing. */
    const redact = (text: string, opts: RedactOpts = {}) => redactWithStats(text, opts).text;

    /** Bitta topilmaning markdown bo'limi. */
    function finding(f: Finding): string {
      const lines = [`### ${f.id}: ${f.title}`, "", `- Jiddiylik: **${UZ[f.severity] ?? f.severity}**`, `- Aktiv: ${f.asset}`, `- Toifa: ${f.category}`];
      if (f.cvss) lines.push(`- CVSS ${f.cvss.version}: ${f.cvss.score} (\`${f.cvss.vector}\`)`);
      if (f.attack?.length) lines.push(`- ATT&CK: ${f.attack.map((a) => (attack.has(a) ? `${a} ${attack.technique(a).name}` : a)).join(", ")}`);
      lines.push("", "#### Ta'sir", "", f.impact, "", "#### Dalil", "", ...f.evidence.map((e) => `- ${e.replace(/\n/g, "\n  ")}`), "", "#### Tavsiya", "", f.recommendation);
      if (f.refs?.length) lines.push("", "#### Manbalar", "", ...f.refs.map((r) => `- ${r}`));
      return lines.join("\n");
    }
    const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");
    type BuildOpts = {
      engagement: Engagement;
      findings: Finding[];
      summary?: string;
      title?: string;
      methodology?: string;
      limitations?: string[];
      appendices?: { title: string; body: string }[];
      redact?: boolean;
    };
    /**
     * To'liq hisobot (markdown): executive summary, scope va RoE, metodologiya, cheklovlar, topilmalar jadvali,
     * har topilma, ilovalar (logbook). Default holatda dalillar redaksiya qilinadi (IP va aktiv nomlari qoladi).
     */
    function build(o: BuildOpts): string {
      const eng = o.engagement;
      if (!eng?.window) return fail("report.build", "engagement kerak (lab.eng)");
      const problems = o.findings.flatMap((f) => (f.evidence?.length && ORDER.includes(f.severity) ? [] : [f.id]));
      if (problems.length) return fail("report.build", `dalilsiz yoki severity'siz topilmalar: ${problems.join(", ")}`);
      const clean = (s: string) => (o.redact === false ? s : redact(s, { keep: ["ip"] }));
      const fs = sort(o.findings);
      const count = (s: Severity) => fs.filter((f) => f.severity === s).length;
      const counts = ORDER.filter((s) => count(s)).map((s) => `${UZ[s]}: ${count(s)}`).join(", ");
      const top = fs.filter((f) => f.severity === "critical" || f.severity === "high");
      const summary =
        o.summary ??
        (fs.length
          ? `Baholashda ${fs.length} ta topilma aniqlandi (${counts}). ` + (top.length ? `Birinchi navbatda: ${top.slice(0, 3).map((f) => f.title).join("; ")}.` : "Kritik yoki yuqori darajali topilma yo'q.")
          : "Belgilangan scope va vaqt ichida topilma aniqlanmadi. Bu tizim xavfsiz ekanini isbotlamaydi.");
      const done = eng.log.filter((l) => l.ok).length;
      const out = [
        `# ${o.title ?? "Xavfsizlik baholash hisoboti"}: ${eng.client}`,
        "",
        `Tester: ${eng.tester}. Davr: ${fmtTime(eng.window.start)} - ${fmtTime(eng.window.end)}. Maxfiy hujjat.`,
        "",
        "## Executive summary",
        "",
        summary,
        "",
        "## Scope va rules of engagement",
        "",
        `- Include: ${eng.include.join(", ")}`,
        `- Exclude: ${eng.exclude.join(", ") || "-"}`,
        `- Ruxsat etilgan amallar: ${eng.allow.join(", ")}`,
        "",
        "## Metodologiya",
        "",
        o.methodology ?? "NIST SP 800-115 bosqichlari (planning, discovery, attack, reporting) va PTES asosida. Zaifliklar ta'sirsiz usulda tasdiqlandi.",
        "",
        "## Cheklovlar",
        "",
        ...(o.limitations ?? ["Baholash vaqt va scope bilan cheklangan; natija shu davrdagi holatni aks ettiradi."]).map((l) => `- ${l}`),
        "",
        "## Topilmalar jadvali",
        "",
        "| Id | Jiddiylik | Sarlavha | Aktiv |",
        "|---|---|---|---|",
        ...fs.map((f) => `| ${f.id} | ${UZ[f.severity]} | ${cell(f.title)} | ${cell(f.asset)} |`),
        "",
        "## Topilmalar",
        "",
        ...fs.map((f) => clean(finding(f)) + "\n"),
        "## Ilovalar",
        "",
        `### Amallar logi`,
        "",
        `Ruxsat etilgan amallar: ${done}, rad etilgan: ${eng.log.length - done}.`,
      ];
      for (const a of o.appendices ?? []) out.push("", `### ${a.title}`, "", clean(a.body));
      return out.join("\n");
    }

    // ------------------------------------------------------------ risk matritsasi (kurs modeli)
    // 5x5 likelihood x impact: NIST SP 800-30 Rev. 1 dagi besh darajali sifat shkalasi g'oyasi asosida
    // soddalashtirilgan; ball chegaralari (>=20, >=12, >=6) kurs modeli, standart emas.
    const level = (score: number): Severity => (score >= 20 ? "critical" : score >= 12 ? "high" : score >= 6 ? "medium" : "low");
    const IMPACT: Record<Severity, number> = { critical: 5, high: 4, medium: 3, low: 2, info: 1 };
    type RiskOpts = { likelihood?: (f: Finding) => number; impact?: (f: Finding) => number };
    /**
     * Risk matritsasi. Default: impact jiddiylikdan, likelihood f.likelihood (1..5) dan, u bo'lmasa 3.
     * O'z funksiyangizni opts orqali bering (biznes konteksti). cells[5-likelihood][impact-1] = id'lar.
     */
    function riskMatrix(findings: Finding[], opts: RiskOpts = {}) {
      const clamp = (x: number) => Math.min(5, Math.max(1, Math.round(x)));
      const cells: string[][][] = Array.from({ length: 5 }, () => Array.from({ length: 5 }, () => [] as string[]));
      const items = findings.map((f) => {
        const likelihood = clamp(opts.likelihood?.(f) ?? f.likelihood ?? 3);
        const impact = clamp(opts.impact?.(f) ?? IMPACT[f.severity]);
        cells[5 - likelihood][impact - 1].push(f.id);
        return { id: f.id, title: f.title, likelihood, impact, score: likelihood * impact, risk: level(likelihood * impact) };
      });
      items.sort((a, b) => b.score - a.score || b.impact - a.impact || a.id.localeCompare(b.id));
      return { cells, items };
    }
    /** Matritsani chop etadi. */
    function printRiskMatrix(m: ReturnType<typeof riskMatrix>) {
      table(m.cells.map((row, i) => ({ "likelihood \\ impact": String(5 - i), ...Object.fromEntries(row.map((ids, j) => [String(j + 1), ids.join(" ") || "."])) })), ["likelihood \\ impact", "1", "2", "3", "4", "5"]);
    }

    // ------------------------------------------------------------ retest
    type Fix = { id: string; status: "fixed" | "partial" | "not-fixed" | "risk-accepted"; evidence?: string; verify?: () => boolean };
    /**
     * Retest: har topilmaning yangi holati. "fixed" faqat dalil yoki verify() bilan qabul qilinadi; verify() false
     * qaytarsa "not-fixed". Fix berilmagan topilma "not-tested".
     */
    function retest(findings: Finding[], fixes: Fix[]) {
      for (const x of fixes) if (!findings.some((f) => f.id === x.id)) fail("report.retest", `noma'lum topilma: ${x.id}`);
      const rows = sort(findings).map((f) => {
        const x = fixes.find((y) => y.id === f.id);
        let status: Fix["status"] | "not-tested" = x?.status ?? "not-tested";
        let note = x?.evidence ?? "";
        if (x?.verify) {
          const ok = x.verify();
          if (!ok && status !== "risk-accepted") [status, note] = ["not-fixed", "qayta tekshiruvda zaiflik hanuz bor"];
          else if (ok && !note) note = "qayta tekshiruv o'tdi";
        } else if (status === "fixed" && !note) [status, note] = ["not-tested", "\"tuzatildi\" deyilgan, lekin dalil yo'q"];
        return { id: f.id, title: f.title, severity: f.severity, status, note };
      });
      const summary = { fixed: 0, partial: 0, "not-fixed": 0, "risk-accepted": 0, "not-tested": 0 };
      for (const r of rows) summary[r.status]++;
      return { rows, summary, open: rows.filter((r) => r.status !== "fixed" && r.status !== "risk-accepted").map((r) => r.id) };
    }
    /** Retest jadvali. */
    function printRetest(r: ReturnType<typeof retest>) {
      table(r.rows.map((x) => ({ id: x.id, jiddiylik: x.severity, holat: x.status, izoh: x.note })), ["id", "jiddiylik", "holat", "izoh"]);
      console.log(`Ochiq qolgan: ${r.open.length ? r.open.join(", ") : "-"}`);
    }
    return { sort, validate, finding, build, redact, redactWithStats, riskMatrix, printRiskMatrix, riskLevel: level, retest, printRetest };
  })();
  PT.report = report;

  /** Purple team: adversary emulation rejasi va natijasi (lab.purple). */
  const purple = (() => {
    type Ev = { source: string; kind: string; host?: string; src?: string; dst?: string; data: Record<string, unknown> };
    type Scenario = { technique: string; target: string; procedure: string; events: () => Ev[] };
    const EXT = "203.0.113.250"; // o'quv "tashqi tester" manzili (RFC 5737)
    const INT = "10.20.10.101";
    const DC = "dc01.corp.avtopark.test";
    const seq = <T,>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));
    const dc = (eventId: number, data: Record<string, unknown>): Ev => ({ source: "dc", kind: "security", host: DC, src: INT, data: { eventId, ...data } });
    const ct = (eventName: string, eventSource: string): Ev => ({ source: "cloudtrail", kind: "api", src: EXT, data: { eventName, eventSource, sourceIPAddress: EXT, userIdentity: { userName: "ci-deployer" } } });
    const USERS = ["d.rahimov", "n.yusupova", "a.karimov", "s.tursunov", "m.ergasheva", "b.aliyev"];
    // Har ssenariy faqat "himoyachi nimani ko'rardi" yozuvlarini beradi: buyruq, payload yoki so'rov yo'q.
    const SCENARIOS: Scenario[] = [
      { technique: "T1595.001", target: "198.51.100.10", procedure: "tashqaridan DMZ host portlarini tekshirish",
        events: () => [22, 25, 53, 80, 110, 143, 443, 445, 3306, 3389, 5432, 8443].map((p) => ({ source: "fw", kind: p === 80 || p === 443 ? "allow" : "deny", src: EXT, dst: "198.51.100.10", data: { action: p === 80 || p === 443 ? "allow" : "deny", dport: p, proto: "tcp" } })) },
      { technique: "T1110.003", target: `ad:${ORG.adDomain}`, procedure: "bir nechta o'quv akkauntiga bittadan urinish",
        events: () => USERS.map((u) => dc(4771, { targetUserName: u, ipAddress: INT, status: "0x18" })) },
      { technique: "T1558.004", target: `ad:${ORG.adDomain}`, procedure: "pre-auth o'chirilgan akkaunt uchun TGT so'rovi (ramziy)",
        events: () => [dc(4768, { targetUserName: "svc_backup", ipAddress: INT, preAuthType: 0, ticketEncryptionType: "0x17" })] },
      { technique: "T1558.003", target: `ad:${ORG.adDomain}`, procedure: "SPN'li xizmat akkaunti uchun RC4 TGS so'rovi (ramziy)",
        events: () => [dc(4769, { targetUserName: "m.ergasheva@CORP.AVTOPARK.TEST", serviceName: "svc_sql", ipAddress: INT, ticketEncryptionType: "0x17" })] },
      { technique: "T1087.002", target: `ad:${ORG.adDomain}`, procedure: "domen foydalanuvchilarini LDAP orqali sanash",
        events: () => [{ source: "edr", kind: "ldap-query", host: "ws-101.corp.avtopark.test", src: INT, dst: "10.20.10.10", data: { filter: "(objectCategory=person)", results: 9 } }] },
      { technique: "T1136.002", target: DC, procedure: "kelishilgan test akkauntini yaratish (engagement oxirida o'chiriladi)",
        events: () => [dc(4720, { targetUserName: "pt-test-01", subjectUserName: "a.karimov" })] },
      { technique: "T1098", target: DC, procedure: "test akkauntini imtiyozli guruhga qo'shish va darhol qaytarish",
        events: () => [dc(4728, { memberName: "CN=pt-test-01", targetUserName: "Domain Admins", subjectUserName: "a.karimov" })] },
      { technique: "T1078.004", target: `cloud:${ORG.cloudAccount}`, procedure: "kelishilgan test kaliti bilan cloud API'ga kirish",
        events: () => [ct("GetCallerIdentity", "sts.amazonaws.com")] },
      { technique: "T1580", target: `cloud:${ORG.cloudAccount}`, procedure: "cloud resurslarini ro'yxatlash",
        events: () => [ct("DescribeInstances", "ec2.amazonaws.com"), ct("ListBuckets", "s3.amazonaws.com"), ct("ListUsers", "iam.amazonaws.com"), ct("ListRoles", "iam.amazonaws.com")] },
      { technique: "T1098.001", target: `cloud:${ORG.cloudAccount}`, procedure: "test foydalanuvchiga qo'shimcha access key",
        events: () => [ct("CreateAccessKey", "iam.amazonaws.com")] },
      { technique: "T1021.004", target: "app01.srv.avtopark.test", procedure: "berilgan test hisobi bilan SSH kirish",
        events: () => [{ source: "auth", kind: "sshd", host: "app01.srv.avtopark.test", src: EXT, data: { user: "pt-test", result: "Accepted password" } }] },
      { technique: "T1548.003", target: "app01.srv.avtopark.test", procedure: "sudo sozlamasini tekshirish (ro'yxatni ko'rish)",
        events: () => [{ source: "auth", kind: "sudo", host: "app01.srv.avtopark.test", data: { user: "pt-test", command: "list" } }] },
      { technique: "T1552.007", target: "app01.srv.avtopark.test", procedure: "Kubernetes API'da secrets ro'yxatini so'rash",
        events: () => [{ source: "k8s-audit", kind: "audit", src: INT, data: { verb: "list", objectRef: { resource: "secrets", namespace: "prod" }, user: { username: "pt-test" } } }] },
      { technique: "T1071.004", target: "ns1.avtopark.test", procedure: "g'ayrioddiy ko'p va uzun nomli DNS so'rovlari (mazmunsiz test nomlari)",
        events: () => seq(12, (i) => ({ source: "dns", kind: "query", src: INT, data: { qname: `test-${String(i).padStart(2, "0")}-${"x".repeat(40)}.lab.test`, qtype: "TXT" } })) },
      { technique: "T1048", target: "app01.srv.avtopark.test", procedure: "sun'iy test faylini tashqariga katta hajmda yuborish",
        events: () => [{ source: "fw", kind: "allow", src: "10.20.20.20", dst: EXT, data: { dport: 443, bytesOut: 750_000_000 } }] },
    ];
    type Result = "pending" | "detected" | "logged" | "missed";
    type Item = { id: string; technique: string; name: string; tactics: string[]; procedure: string; target: string; components: string[]; sources: string[]; rules: string[]; result: Result; note: string };
    type Plan = { items: Item[]; rules: ReturnType<typeof detect.library> };
    type PlanOpts = { rules?: Plan["rules"] };
    // Default holatda SIEM'ga yig'iladigan manbalar; edr, dns, k8s-audit ataylab yo'q: bu "ko'r nuqta" darsi.
    const COLLECTED = ["fw", "ids", "web", "auth", "dc", "cloudtrail"];

    return (lab: Lab) => {
      /** Emulyatsiya qilish mumkin bo'lgan texnikalar. */
      const scenarios = () => SCENARIOS.map((s) => ({ technique: s.technique, name: attack.technique(s.technique).name, procedure: s.procedure, target: s.target }));
      /** Reja: har texnika uchun protsedura, kutilgan manba, data component va qoidalar. */
      function plan(techniques?: string[], opts: PlanOpts = {}): Plan {
        const rules = opts.rules ?? detect.library();
        const ids = techniques?.length ? techniques.map((t) => attack.technique(t).id) : SCENARIOS.map((s) => s.technique);
        const items = ids.map((id, i): Item => {
          const t = attack.technique(id);
          const s = SCENARIOS.find((x) => x.technique === id);
          return {
            id: `P${String(i + 1).padStart(2, "0")}`,
            technique: id,
            name: t.name,
            tactics: t.tactics,
            procedure: s?.procedure ?? "lab ssenariysi yo'q: boshqa lab modullari telemetriyasidan baholanadi",
            target: s?.target ?? "",
            components: t.components,
            sources: s ? [...new Set(s.events().map((e) => e.source))] : [],
            rules: rules.filter((r) => r.attack.includes(id)).map((r) => r.name),
            result: "pending",
            note: "",
          };
        });
        return { items, rules };
      }
      /**
       * Rejadagi ssenariylarni "bajaradi": RoE'da "emulation" ruxsati shart (default engagement'da yo'q). Faqat
       * telemetriya yozuvlari paydo bo'ladi, har biri data.purple = band id bilan belgilanadi.
       */
      function emulate(p: Plan) {
        let n = 0;
        for (const item of p.items) {
          const s = SCENARIOS.find((x) => x.technique === item.technique);
          if (!s) continue;
          lab.eng.authorize("emulation", s.target, `${item.id} ${item.technique}`);
          lab.eng.advance(5);
          for (const e of s.events()) {
            lab.eng.emit({ ...e, data: { ...e.data, purple: item.id } });
            n++;
          }
          lab.eng.advance(10);
        }
        return n;
      }
      /** Mijozning oddiy (zararsiz) faoliyati: qoidalarda false positive'ni sinash uchun. */
      function background() {
        const events: Ev[] = [
          dc(4771, { targetUserName: "m.ergasheva", ipAddress: "10.20.10.101", status: "0x18" }),
          dc(4769, { targetUserName: "b.aliyev@CORP.AVTOPARK.TEST", serviceName: "FS01$", ipAddress: "10.20.10.102", ticketEncryptionType: "0x12" }),
          dc(4720, { targetUserName: "yangi.xodim", subjectUserName: "a.karimov" }),
          { source: "web", kind: "access", host: "api.avtopark.test", src: "198.51.100.99", data: { method: "POST", path: "/api/v1/login", status: 401 } },
          { source: "cloudtrail", kind: "api", src: "10.20.20.20", data: { eventName: "ListBuckets", eventSource: "s3.amazonaws.com" } },
          { source: "k8s-audit", kind: "audit", data: { verb: "get", objectRef: { resource: "secrets" }, user: { username: "system:serviceaccount:fleet-prod:api-sa" } } },
        ];
        for (const e of events) lab.eng.emit(e);
        return events.length;
      }
      /**
       * Natija: detected - shu texnika qoidasi alert berdi; logged - hodisa yig'ilgan, lekin alert yo'q;
       * missed - yig'ilgan manbalarda hodisa yo'q. collected: SIEM'ga keladigan manbalar; rules: qoidalarni almashtirish.
       * Belgisiz (boshqa lab modullari yozgan) hodisalar uchun match(item, event) bering.
       */
      function run(p: Plan, opts: { collected?: string[]; rules?: Plan["rules"]; match?: (item: Item, e: TEvent) => boolean } = {}) {
        const collected = opts.collected ?? COLLECTED;
        const rules = opts.rules ?? p.rules;
        const seen = lab.eng.telemetry.filter((e) => collected.includes(e.source));
        const alerts = detect.run(rules, seen);
        const items = p.items.map((item): Item => {
          const mine = (e: TEvent) => e.data.purple === item.id || !!opts.match?.(item, e);
          const all = lab.eng.telemetry.filter(mine);
          const logged = seen.filter(mine);
          const hit = alerts.filter((a) => a.attack.some((x) => x === item.technique || item.technique.startsWith(x + ".")) && a.events.some(mine));
          if (hit.length) return { ...item, result: "detected", note: hit[0].rule };
          if (logged.length) return { ...item, result: "logged", note: `${logged.length} hodisa bor, mos alert yo'q: qoida yozing` };
          const note = all.length ? `manba yig'ilmaydi: ${[...new Set(all.map((e) => e.source))].join(", ")}` : "telemetriya yo'q (bajarilmagan yoki log manbasi yo'q)";
          return { ...item, result: "missed", note };
        });
        const summary = { detected: 0, logged: 0, missed: 0, pending: 0 };
        for (const i of items) summary[i.result]++;
        return {
          items,
          alerts,
          summary,
          print() {
            table(items.map((i) => ({ band: i.id, texnika: i.technique, natija: i.result, izoh: i.note })), ["band", "texnika", "natija", "izoh"]);
            console.log(`detected ${summary.detected}, logged ${summary.logged}, missed ${summary.missed} (jami ${items.length})`);
          },
        };
      }
      /** Rejani jadval qilib chop etadi. */
      function printPlan(p: Plan) {
        table(p.items.map((i) => ({ band: i.id, texnika: i.technique, protsedura: i.procedure, manba: i.sources.join(","), qoida: i.rules.length ? "bor" : "yo'q" })), ["band", "texnika", "protsedura", "manba", "qoida"]);
      }
      return { scenarios, plan, emulate, background, run, printPlan };
    };
  })();
  INSTALL.push((lab) => {
    lab.purple = purple(lab);
  });

  return PT;
})();
