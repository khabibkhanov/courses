// Tarmoqlar kursi laboratoriyasi: ```net run bloklarida `net` nomi bilan tayyor turadigan kutubxona.
// Bu fayl brauzer worker'iga JS matn sifatida qo'shiladi (scripts/build-netlab.mjs -> prelude.generated.ts),
// shuning uchun bu yerda import yo'q va hamma narsa bitta `net` obyekti ichida.
//
// Ikki qism:
//   1. Baytlar va protokollar: hex, Reader/Writer, checksum, CRC32, manzillar, Ethernet/ARP/IPv4/IPv6/ICMP/UDP/TCP/DNS
//      decode va encode, TLS record va ClientHello, HTTP/2 frame, pcap, dissect (Wireshark uslubidagi daraxt).
//   2. Deterministik simulyator: Sim (hodisalar navbati, seed'li tasodif), link (delay, bandwidth, queue, loss),
//      switch (MAC learning), IP tugunlari (routing table, longest prefix match, TTL, ICMP, ARP), UDP va TCP
//      (handshake, sliding window, RTO, fast retransmit, Reno/NewReno/CUBIC/BBR yoki o'z algoritmingiz), NAT.

export const net = (() => {
  // ---------------------------------------------------------------- baytlar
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
    if (clean.length % 2) throw new Error("net.hex: hex raqamlar soni toq");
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

  class Reader {
    offset: number;
    constructor(public bytes: Bytes, offset = 0) {
      this.offset = offset;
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
      const v = (this.bytes[this.offset] << 8) | this.bytes[this.offset + 1];
      this.offset += 2;
      return v;
    }
    u24() {
      return (this.u8() << 16) | this.u16();
    }
    u32() {
      return this.u16() * 0x10000 + this.u16();
    }
    u64() {
      return (BigInt(this.u32()) << BigInt(32)) | BigInt(this.u32());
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
    peek(at = 0) {
      return this.bytes[this.offset + at];
    }
    ascii(n: number) {
      return ascii(this.bytes_(n));
    }
  }

  class Writer {
    private buf: number[] = [];
    get length() {
      return this.buf.length;
    }
    u8(v: number) {
      this.buf.push(v & 0xff);
      return this;
    }
    u16(v: number) {
      return this.u8(v >>> 8).u8(v);
    }
    u24(v: number) {
      return this.u8(v >>> 16).u16(v & 0xffff);
    }
    u32(v: number) {
      return this.u16(Math.floor(v / 0x10000) & 0xffff).u16(v & 0xffff);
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
      this.buf[at] = (v >>> 8) & 0xff;
      this.buf[at + 1] = v & 0xff;
      return this;
    }
    toBytes() {
      return Uint8Array.from(this.buf);
    }
  }

  /** Internet checksum (RFC 1071): 16-bitli so'zlarning one's complement yig'indisining inversi. */
  function checksum(...parts: Bytes[]): number {
    let sum = 0;
    const b = concat(...parts);
    for (let i = 0; i < b.length; i += 2) sum += (b[i] << 8) | (b[i + 1] ?? 0);
    while (sum > 0xffff) sum = (sum & 0xffff) + (sum >>> 16);
    return ~sum & 0xffff;
  }

  let crcTable: number[] | null = null;
  /** CRC-32 (IEEE 802.3, Ethernet FCS va zlib bilan bir xil). */
  function crc32(b: Bytes): number {
    if (!crcTable) {
      crcTable = [];
      for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        crcTable.push(c >>> 0);
      }
    }
    let c = 0xffffffff;
    for (let i = 0; i < b.length; i++) c = crcTable[(c ^ b[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  // ---------------------------------------------------------------- manzillar
  function ip4Parse(s: string): number {
    const p = s.trim().split(".");
    if (p.length !== 4 || p.some((x) => !/^\d{1,3}$/.test(x) || +x > 255)) throw new Error(`IPv4 manzil emas: ${s}`);
    return ((+p[0] << 24) | (+p[1] << 16) | (+p[2] << 8) | +p[3]) >>> 0;
  }
  const ip4Format = (n: number | Bytes) =>
    typeof n === "number" ? [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".") : Array.from(n.subarray(0, 4)).join(".");
  const ip4Bytes = (s: string | number) => {
    const n = typeof s === "number" ? s : ip4Parse(s);
    return Uint8Array.of(n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255);
  };
  const maskOf = (prefix: number) => (prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0);

  type Cidr = {
    network: number;
    prefix: number;
    mask: number;
    broadcast: number;
    size: number;
    contains: (ip: string | number) => boolean;
    toString: () => string;
  };
  function cidr(s: string): Cidr {
    const [addr, len = "32"] = s.split("/");
    const prefix = +len;
    if (!(prefix >= 0 && prefix <= 32)) throw new Error(`prefix noto'g'ri: ${s}`);
    const mask = maskOf(prefix);
    const network = (ip4Parse(addr) & mask) >>> 0;
    const broadcast = (network | (~mask >>> 0)) >>> 0;
    return {
      network,
      prefix,
      mask,
      broadcast,
      size: 2 ** (32 - prefix),
      contains: (ip) => ((((typeof ip === "number" ? ip : ip4Parse(ip)) & mask) >>> 0) === network),
      toString: () => `${ip4Format(network)}/${prefix}`,
    };
  }

  function ip6Parse(s: string): Bytes {
    let str = s.trim();
    const out = new Uint8Array(16);
    let tail4: number[] = [];
    const m4 = str.match(/(\d+\.\d+\.\d+\.\d+)$/);
    if (m4) {
      tail4 = Array.from(ip4Bytes(m4[1]));
      str = str.slice(0, -m4[1].length) + "0:0";
    }
    const halves = str.split("::");
    if (halves.length > 2) throw new Error(`IPv6 manzil emas: ${s}`);
    const head = halves[0] ? halves[0].split(":") : [];
    const tail = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
    const fill = 8 - head.length - tail.length;
    if (halves.length === 1 && head.length !== 8) throw new Error(`IPv6 manzil emas: ${s}`);
    const groups = [...head, ...Array(halves.length === 2 ? fill : 0).fill("0"), ...tail];
    groups.forEach((g, i) => {
      if (!/^[0-9a-fA-F]{1,4}$/.test(g)) throw new Error(`IPv6 manzil emas: ${s}`);
      const v = parseInt(g, 16);
      out[i * 2] = v >> 8;
      out[i * 2 + 1] = v & 255;
    });
    if (tail4.length) out.set(tail4, 12);
    return out;
  }
  /** RFC 5952 ko'rinishi: kichik harf, boshidagi nollarsiz, eng uzun nol ketma-ketligi (2+ guruh) "::". */
  function ip6Format(b: Bytes): string {
    const g: number[] = [];
    for (let i = 0; i < 16; i += 2) g.push((b[i] << 8) | b[i + 1]);
    let best = -1, bestLen = 0;
    for (let i = 0; i < 8; ) {
      if (g[i] !== 0) {
        i++;
        continue;
      }
      let j = i;
      while (j < 8 && g[j] === 0) j++;
      if (j - i > bestLen && j - i >= 2) {
        best = i;
        bestLen = j - i;
      }
      i = j;
    }
    const hx = g.map((x) => x.toString(16));
    if (best < 0) return hx.join(":");
    return hx.slice(0, best).join(":") + "::" + hx.slice(best + bestLen).join(":");
  }
  const macFormat = (b: Bytes) => toHex(b.subarray(0, 6), ":");
  const macParse = (s: string) => hex(s);

  // ---------------------------------------------------------------- protokollar
  const ETHERTYPE: Record<number, string> = { 0x0800: "IPv4", 0x0806: "ARP", 0x86dd: "IPv6", 0x8100: "802.1Q" };
  const IPPROTO: Record<number, string> = { 1: "ICMP", 2: "IGMP", 6: "TCP", 17: "UDP", 41: "IPv6", 47: "GRE", 50: "ESP", 58: "ICMPv6", 89: "OSPF", 132: "SCTP" };

  const ethernet = {
    decode(b: Bytes) {
      const r = new Reader(b);
      const dst = macFormat(r.take(6));
      const src = macFormat(r.take(6));
      let type = r.u16();
      let vlan: { pcp: number; dei: number; id: number } | undefined;
      if (type === 0x8100) {
        const tci = r.u16();
        vlan = { pcp: tci >> 13, dei: (tci >> 12) & 1, id: tci & 0xfff };
        type = r.u16();
      }
      return { dst, src, vlan, type, typeName: ETHERTYPE[type] ?? `0x${type.toString(16).padStart(4, "0")}`, headerLength: r.offset, payload: r.rest() };
    },
    encode(f: { dst: string; src: string; type: number; vlan?: number; payload: Bytes; fcs?: boolean }) {
      const w = new Writer().bytes(macParse(f.dst)).bytes(macParse(f.src));
      if (f.vlan !== undefined) w.u16(0x8100).u16(f.vlan & 0xfff);
      w.u16(f.type).bytes(f.payload);
      // Ethernet minimal frame 64 bayt (FCS bilan): payload qisqa bo'lsa padding.
      while (w.length < 60) w.u8(0);
      if (!f.fcs) return w.toBytes();
      const body = w.toBytes();
      const c = crc32(body);
      // FCS simda kichik baytdan boshlab uzatiladi.
      return concat(body, Uint8Array.of(c & 255, (c >>> 8) & 255, (c >>> 16) & 255, c >>> 24));
    },
  };

  const arp = {
    decode(b: Bytes) {
      const r = new Reader(b);
      const htype = r.u16(), ptype = r.u16(), hlen = r.u8(), plen = r.u8(), op = r.u16();
      const sha = macFormat(r.take(hlen)), spa = ip4Format(r.take(plen)), tha = macFormat(r.take(hlen)), tpa = ip4Format(r.take(plen));
      return { htype, ptype, hlen, plen, op, opName: op === 1 ? "request" : op === 2 ? "reply" : String(op), sha, spa, tha, tpa };
    },
    encode(a: { op: 1 | 2; sha: string; spa: string; tha?: string; tpa: string }) {
      return new Writer()
        .u16(1).u16(0x0800).u8(6).u8(4).u16(a.op)
        .bytes(macParse(a.sha)).bytes(ip4Bytes(a.spa))
        .bytes(macParse(a.tha ?? "00:00:00:00:00:00")).bytes(ip4Bytes(a.tpa))
        .toBytes();
    },
  };

  type Ipv4Header = {
    version?: number; ihl?: number; dscp?: number; ecn?: number; totalLength?: number; id?: number;
    df?: boolean; mf?: boolean; flags?: { df?: boolean; mf?: boolean }; fragOffset?: number; ttl?: number; protocol: number; checksum?: number;
    src: string; dst: string; options?: Bytes; payload: Bytes;
  };
  const ipv4 = {
    parse: ip4Parse,
    format: ip4Format,
    bytes: ip4Bytes,
    decode(b: Bytes) {
      const r = new Reader(b);
      const vi = r.u8();
      const version = vi >> 4, ihl = vi & 15;
      const tos = r.u8();
      const totalLength = r.u16(), id = r.u16(), ff = r.u16(), ttl = r.u8(), protocol = r.u8(), csum = r.u16();
      const src = ip4Format(r.take(4)), dst = ip4Format(r.take(4));
      if (ihl < 5) throw new Error(`IPv4: IHL ${ihl} (kamida 5 bo'lishi kerak, RFC 791)`);
      const options = r.take(ihl * 4 - 20);
      const header = b.subarray(0, ihl * 4);
      const payload = b.slice(ihl * 4, Math.min(totalLength, b.length));
      return {
        version, ihl, headerLength: ihl * 4, dscp: tos >> 2, ecn: tos & 3, totalLength, id,
        flags: { reserved: !!(ff & 0x8000), df: !!(ff & 0x4000), mf: !!(ff & 0x2000) },
        fragOffset: ff & 0x1fff, ttl, protocol, protocolName: IPPROTO[protocol] ?? String(protocol),
        checksum: csum, checksumOk: checksum(header) === 0, src, dst, options, payload,
      };
    },
    encode(h: Ipv4Header) {
      const opts = h.options ?? new Uint8Array(0);
      const ihl = h.ihl ?? 5 + Math.ceil(opts.length / 4);
      const total = h.totalLength ?? ihl * 4 + h.payload.length;
      const w = new Writer()
        .u8(((h.version ?? 4) << 4) | ihl)
        .u8(((h.dscp ?? 0) << 2) | (h.ecn ?? 0))
        .u16(total)
        .u16(h.id ?? 0)
        .u16(((h.df ?? h.flags?.df) ? 0x4000 : 0) | ((h.mf ?? h.flags?.mf) ? 0x2000 : 0) | ((h.fragOffset ?? 0) & 0x1fff))
        .u8(h.ttl ?? 64)
        .u8(h.protocol)
        .u16(0)
        .bytes(ip4Bytes(h.src))
        .bytes(ip4Bytes(h.dst))
        .bytes(opts);
      while (w.length < ihl * 4) w.u8(0);
      const head = w.toBytes();
      const c = h.checksum ?? checksum(head);
      head[10] = c >> 8;
      head[11] = c & 255;
      return concat(head, h.payload);
    },
    /** TCP/UDP checksum uchun pseudo-header (RFC 9293 3.1, RFC 768). */
    pseudoHeader(src: string, dst: string, protocol: number, length: number) {
      return new Writer().bytes(ip4Bytes(src)).bytes(ip4Bytes(dst)).u8(0).u8(protocol).u16(length).toBytes();
    },
  };

  const ipv6 = {
    parse: ip6Parse,
    format: ip6Format,
    decode(b: Bytes) {
      const r = new Reader(b);
      const w0 = r.u32();
      const payloadLength = r.u16(), nextHeader = r.u8(), hopLimit = r.u8();
      const src = ip6Format(r.take(16)), dst = ip6Format(r.take(16));
      return {
        version: w0 >>> 28, trafficClass: (w0 >>> 20) & 0xff, flowLabel: w0 & 0xfffff, payloadLength, nextHeader,
        nextHeaderName: IPPROTO[nextHeader] ?? String(nextHeader), hopLimit, src, dst, payload: b.slice(40, 40 + payloadLength),
      };
    },
    encode(h: { trafficClass?: number; flowLabel?: number; nextHeader: number; hopLimit?: number; src: string; dst: string; payload: Bytes }) {
      return new Writer()
        .u32(((6 << 28) | ((h.trafficClass ?? 0) << 20) | (h.flowLabel ?? 0)) >>> 0)
        .u16(h.payload.length).u8(h.nextHeader).u8(h.hopLimit ?? 64)
        .bytes(ip6Parse(h.src)).bytes(ip6Parse(h.dst)).bytes(h.payload).toBytes();
    },
    pseudoHeader(src: string, dst: string, nextHeader: number, length: number) {
      return new Writer().bytes(ip6Parse(src)).bytes(ip6Parse(dst)).u32(length).zeros(3).u8(nextHeader).toBytes();
    },
  };

  const ICMP_TYPES: Record<number, string> = { 0: "echo reply", 3: "destination unreachable", 5: "redirect", 8: "echo request", 11: "time exceeded", 12: "parameter problem" };
  const icmp = {
    decode(b: Bytes) {
      const r = new Reader(b);
      const type = r.u8(), code = r.u8(), csum = r.u16();
      const rest = r.take(4);
      const out: Record<string, unknown> = { type, typeName: ICMP_TYPES[type] ?? String(type), code, checksum: csum, checksumOk: checksum(b) === 0 };
      if (type === 0 || type === 8) {
        out.id = (rest[0] << 8) | rest[1];
        out.seq = (rest[2] << 8) | rest[3];
      }
      if (type === 3 && code === 4) out.mtu = (rest[2] << 8) | rest[3];
      out.payload = r.rest();
      return out as { type: number; typeName: string; code: number; checksum: number; checksumOk: boolean; id?: number; seq?: number; mtu?: number; payload: Bytes };
    },
    encode(m: { type: number; code?: number; id?: number; seq?: number; rest?: number; payload?: Bytes }) {
      const w = new Writer().u8(m.type).u8(m.code ?? 0).u16(0);
      if (m.rest !== undefined) w.u32(m.rest);
      else w.u16(m.id ?? 0).u16(m.seq ?? 0);
      w.bytes(m.payload ?? new Uint8Array(0));
      const out = w.toBytes();
      const c = checksum(out);
      out[2] = c >> 8;
      out[3] = c & 255;
      return out;
    },
  };

  const udp = {
    decode(b: Bytes, ip?: { src: string; dst: string; v6?: boolean }) {
      const r = new Reader(b);
      const srcPort = r.u16(), dstPort = r.u16(), length = r.u16(), csum = r.u16();
      const payload = b.slice(8, length);
      let checksumOk: boolean | undefined;
      if (ip && csum !== 0) {
        const ph = ip.v6 ? ipv6.pseudoHeader(ip.src, ip.dst, 17, length) : ipv4.pseudoHeader(ip.src, ip.dst, 17, length);
        checksumOk = checksum(ph, b.subarray(0, length)) === 0;
      }
      return { srcPort, dstPort, length, checksum: csum, checksumOk, payload };
    },
    encode(u: { srcPort: number; dstPort: number; payload: Bytes; src?: string; dst?: string; v6?: boolean }) {
      const length = 8 + u.payload.length;
      const out = new Writer().u16(u.srcPort).u16(u.dstPort).u16(length).u16(0).bytes(u.payload).toBytes();
      if (u.src && u.dst) {
        const ph = u.v6 ? ipv6.pseudoHeader(u.src, u.dst, 17, length) : ipv4.pseudoHeader(u.src, u.dst, 17, length);
        let c = checksum(ph, out);
        if (c === 0) c = 0xffff;
        out[6] = c >> 8;
        out[7] = c & 255;
      }
      return out;
    },
  };

  const TCP_FLAG_BITS: [string, number][] = [["C", 0x80], ["E", 0x40], ["U", 0x20], ["A", 0x10], ["P", 0x08], ["R", 0x04], ["S", 0x02], ["F", 0x01]];
  const TCP_FLAG_NAMES: Record<string, string> = { C: "CWR", E: "ECE", U: "URG", A: "ACK", P: "PSH", R: "RST", S: "SYN", F: "FIN" };
  type TcpOptions = { mss?: number; wscale?: number; sackOk?: boolean; sack?: [number, number][]; ts?: [number, number]; nop?: number; raw?: { kind: number; data: Bytes }[] };
  function tcpOptionsDecode(b: Bytes): TcpOptions {
    const o: TcpOptions = { raw: [] };
    const r = new Reader(b);
    while (!r.eof) {
      const kind = r.u8();
      if (kind === 0) break;
      if (kind === 1) {
        o.nop = (o.nop ?? 0) + 1;
        continue;
      }
      const len = r.u8();
      if (len < 2) throw new Error(`TCP option ${kind}: uzunlik ${len} (kamida 2 bo'lishi kerak, RFC 9293 3.1)`);
      const data = r.take(len - 2);
      const d = new Reader(data);
      if (kind === 2) o.mss = d.u16();
      else if (kind === 3) o.wscale = d.u8();
      else if (kind === 4) o.sackOk = true;
      else if (kind === 5) {
        o.sack = [];
        while (!d.eof) o.sack.push([d.u32(), d.u32()]);
      } else if (kind === 8) o.ts = [d.u32(), d.u32()];
      o.raw!.push({ kind, data });
    }
    return o;
  }
  function tcpOptionsEncode(o: TcpOptions): Bytes {
    const w = new Writer();
    if (o.mss !== undefined) w.u8(2).u8(4).u16(o.mss);
    if (o.sackOk) w.u8(4).u8(2);
    if (o.ts) w.u8(8).u8(10).u32(o.ts[0]).u32(o.ts[1]);
    if (o.wscale !== undefined) w.u8(1).u8(3).u8(3).u8(o.wscale);
    if (o.sack?.length) {
      w.u8(1).u8(1).u8(5).u8(2 + 8 * o.sack.length);
      for (const [l, r] of o.sack) w.u32(l).u32(r);
    }
    while (w.length % 4) w.u8(0);
    return w.toBytes();
  }
  const flagString = (bits: number) => TCP_FLAG_BITS.filter(([, v]) => bits & v).map(([k]) => k).join("");
  const tcp = {
    flagString,
    decode(b: Bytes, ip?: { src: string; dst: string; v6?: boolean }) {
      const r = new Reader(b);
      const srcPort = r.u16(), dstPort = r.u16(), seq = r.u32(), ack = r.u32();
      const off = r.u8(), flagBits = r.u8(), window = r.u16(), csum = r.u16(), urgent = r.u16();
      const dataOffset = off >> 4;
      const options = tcpOptionsDecode(b.subarray(20, dataOffset * 4));
      const flags: Record<string, boolean> = {};
      for (const [k, v] of TCP_FLAG_BITS) flags[TCP_FLAG_NAMES[k]] = !!(flagBits & v);
      let checksumOk: boolean | undefined;
      if (ip) {
        const ph = ip.v6 ? ipv6.pseudoHeader(ip.src, ip.dst, 6, b.length) : ipv4.pseudoHeader(ip.src, ip.dst, 6, b.length);
        checksumOk = checksum(ph, b) === 0;
      }
      return {
        srcPort, dstPort, seq, ack, dataOffset, headerLength: dataOffset * 4, flags, flagBits, flagString: flagString(flagBits),
        window, checksum: csum, checksumOk, urgent, options, payload: b.slice(dataOffset * 4),
      };
    },
    encode(t: { srcPort: number; dstPort: number; seq?: number; ack?: number; flags: string; window?: number; urgent?: number; options?: TcpOptions; payload?: Bytes; src?: string; dst?: string; v6?: boolean }) {
      const opts = tcpOptionsEncode(t.options ?? {});
      let bits = 0;
      for (const ch of t.flags.toUpperCase()) {
        const f = TCP_FLAG_BITS.find(([k]) => k === ch);
        if (!f) throw new Error(`TCP flag noma'lum: ${ch} (C E U A P R S F)`);
        bits |= f[1];
      }
      const out = new Writer()
        .u16(t.srcPort).u16(t.dstPort).u32(t.seq ?? 0).u32(t.ack ?? 0)
        .u8(((20 + opts.length) / 4) << 4).u8(bits).u16(t.window ?? 65535).u16(0).u16(t.urgent ?? 0)
        .bytes(opts).bytes(t.payload ?? new Uint8Array(0)).toBytes();
      if (t.src && t.dst) {
        const ph = t.v6 ? ipv6.pseudoHeader(t.src, t.dst, 6, out.length) : ipv4.pseudoHeader(t.src, t.dst, 6, out.length);
        const c = checksum(ph, out);
        out[16] = c >> 8;
        out[17] = c & 255;
      }
      return out;
    },
  };

  // DNS (RFC 1035, RFC 3596, RFC 9460 HTTPS/SVCB)
  const DNS_TYPES: Record<number, string> = {
    1: "A", 2: "NS", 5: "CNAME", 6: "SOA", 12: "PTR", 15: "MX", 16: "TXT", 28: "AAAA", 33: "SRV", 41: "OPT", 43: "DS",
    46: "RRSIG", 47: "NSEC", 48: "DNSKEY", 50: "NSEC3", 64: "SVCB", 65: "HTTPS", 255: "ANY", 257: "CAA",
  };
  const DNS_TYPE_NUM: Record<string, number> = Object.fromEntries(Object.entries(DNS_TYPES).map(([k, v]) => [v, +k]));
  const RCODES = ["NOERROR", "FORMERR", "SERVFAIL", "NXDOMAIN", "NOTIMP", "REFUSED"];
  function dnsName(r: Reader, msg: Bytes): string {
    const labels: string[] = [];
    let jumped = false, end = 0, hops = 0;
    for (;;) {
      const len = r.u8();
      if (len === 0) break;
      if ((len & 0xc0) === 0xc0) {
        const ptr = ((len & 0x3f) << 8) | r.u8();
        if (!jumped) end = r.offset;
        jumped = true;
        if (++hops > 64) throw new Error("DNS: siqish ko'rsatkichlari aylanib qoldi");
        r = new Reader(msg, ptr);
        continue;
      }
      labels.push(r.ascii(len));
    }
    if (jumped) return Object.assign(labels.join(".") + ".", { __end: end }) as string;
    return labels.join(".") + ".";
  }
  function readName(r: Reader, msg: Bytes) {
    const n = dnsName(r, msg) as string & { __end?: number };
    if (n.__end !== undefined) r.offset = n.__end;
    return String(n);
  }
  type DnsRecord = { name: string; type: string; class: number; ttl: number; data: unknown; rdata: Bytes };
  function dnsRdata(type: number, rd: Bytes, msg: Bytes, start: number): unknown {
    const r = new Reader(msg, start);
    switch (type) {
      case 1: return ip4Format(rd);
      case 28: return ip6Format(rd);
      case 2: case 5: case 12: return readName(r, msg);
      case 15: return { preference: r.u16(), exchange: readName(r, msg) };
      case 16: {
        const parts: string[] = [];
        const t = new Reader(rd);
        while (!t.eof) parts.push(t.ascii(t.u8()));
        return parts;
      }
      case 6: return { mname: readName(r, msg), rname: readName(r, msg), serial: r.u32(), refresh: r.u32(), retry: r.u32(), expire: r.u32(), minimum: r.u32() };
      case 33: return { priority: r.u16(), weight: r.u16(), port: r.u16(), target: readName(r, msg) };
      case 257: {
        const t = new Reader(rd);
        const flags = t.u8();
        const tag = t.ascii(t.u8());
        return { flags, tag, value: ascii(t.rest()) };
      }
      case 64: case 65: {
        const priority = r.u16();
        const target = readName(r, msg);
        const params: Record<string, unknown> = {};
        const keys = ["mandatory", "alpn", "no-default-alpn", "port", "ipv4hint", "ech", "ipv6hint"];
        while (r.offset < start + rd.length) {
          const key = r.u16(), len = r.u16();
          const v = r.take(len);
          const name = keys[key] ?? `key${key}`;
          if (key === 1) {
            const ids: string[] = [];
            const t = new Reader(v);
            while (!t.eof) ids.push(t.ascii(t.u8()));
            params[name] = ids;
          } else if (key === 3) params[name] = (v[0] << 8) | v[1];
          else if (key === 4) {
            const a: string[] = [];
            for (let i = 0; i < v.length; i += 4) a.push(ip4Format(v.subarray(i, i + 4)));
            params[name] = a;
          } else if (key === 6) {
            const a: string[] = [];
            for (let i = 0; i < v.length; i += 16) a.push(ip6Format(v.subarray(i, i + 16)));
            params[name] = a;
          } else params[name] = toHex(v, "");
        }
        return { priority, target, params };
      }
      default: return toHex(rd, "");
    }
  }
  function encodeName(name: string): Bytes {
    const w = new Writer();
    for (const label of name.replace(/\.$/, "").split(".").filter(Boolean)) {
      if (label.length > 63) throw new Error(`DNS label 63 baytdan uzun: ${label}`);
      w.u8(label.length).ascii(label);
    }
    return w.u8(0).toBytes();
  }
  const dns = {
    types: DNS_TYPES,
    typeNum: (t: string | number) => (typeof t === "number" ? t : DNS_TYPE_NUM[t.toUpperCase()] ?? +t),
    encodeName,
    readName: (msg: Bytes, offset: number) => {
      const r = new Reader(msg, offset);
      const name = readName(r, msg);
      return { name, next: r.offset };
    },
    decode(msg: Bytes) {
      const r = new Reader(msg);
      const id = r.u16(), fl = r.u16(), qd = r.u16(), an = r.u16(), ns = r.u16(), ar = r.u16();
      const flags = {
        qr: !!(fl & 0x8000), opcode: (fl >> 11) & 15, aa: !!(fl & 0x400), tc: !!(fl & 0x200), rd: !!(fl & 0x100),
        ra: !!(fl & 0x80), ad: !!(fl & 0x20), cd: !!(fl & 0x10), rcode: fl & 15,
      };
      const questions = [];
      for (let i = 0; i < qd; i++) {
        const name = readName(r, msg);
        const t = r.u16();
        questions.push({ name, type: DNS_TYPES[t] ?? String(t), class: r.u16() });
      }
      const rr = (n: number): DnsRecord[] => {
        const list: DnsRecord[] = [];
        for (let i = 0; i < n; i++) {
          const name = readName(r, msg);
          const t = r.u16(), cls = r.u16(), ttl = r.u32(), len = r.u16();
          const start = r.offset;
          const rdata = r.take(len);
          list.push({ name, type: DNS_TYPES[t] ?? String(t), class: cls, ttl, data: t === 41 ? { udpSize: cls, options: toHex(rdata, "") } : dnsRdata(t, rdata, msg, start), rdata });
        }
        return list;
      };
      return { id, flags, rcode: RCODES[flags.rcode] ?? String(flags.rcode), questions, answers: rr(an), authority: rr(ns), additional: rr(ar) };
    },
    /** So'rov xabari (siqishsiz). edns: EDNS0 OPT yozuvi qo'shish (UDP hajmi). */
    query(name: string, type: string | number = "A", opts: { id?: number; rd?: boolean; edns?: number; do?: boolean } = {}) {
      const w = new Writer().u16(opts.id ?? 0).u16(opts.rd === false ? 0 : 0x0100).u16(1).u16(0).u16(0).u16(opts.edns ? 1 : 0);
      w.bytes(encodeName(name)).u16(dns.typeNum(type)).u16(1);
      if (opts.edns) w.u8(0).u16(41).u16(opts.edns).u32(opts.do ? 0x8000 : 0).u16(0);
      return w.toBytes();
    },
    /** Javob xabari (siqishsiz): oddiy turdagi yozuvlar uchun (A, AAAA, NS, CNAME, TXT, MX). */
    response(q: { id: number; name: string; type: string; rcode?: number; aa?: boolean; ra?: boolean; answers?: { name: string; type: string; ttl: number; data: unknown }[]; authority?: { name: string; type: string; ttl: number; data: unknown }[]; additional?: { name: string; type: string; ttl: number; data: unknown }[] }) {
      const sec = [q.answers ?? [], q.authority ?? [], q.additional ?? []];
      const w = new Writer().u16(q.id).u16(0x8000 | 0x0100 | (q.aa ? 0x400 : 0) | (q.ra === false ? 0 : 0x80) | (q.rcode ?? 0)).u16(1).u16(sec[0].length).u16(sec[1].length).u16(sec[2].length);
      w.bytes(encodeName(q.name)).u16(dns.typeNum(q.type)).u16(1);
      for (const list of sec)
        for (const rr of list) {
          const t = dns.typeNum(rr.type);
          let rd: Bytes;
          if (t === 1) rd = ip4Bytes(rr.data as string);
          else if (t === 28) rd = ip6Parse(rr.data as string);
          else if (t === 2 || t === 5 || t === 12) rd = encodeName(rr.data as string);
          else if (t === 15) {
            const mx = rr.data as { preference: number; exchange: string };
            rd = concat(Uint8Array.of(mx.preference >> 8, mx.preference & 255), encodeName(mx.exchange));
          } else if (t === 16) {
            const tw = new Writer();
            for (const s of ([] as string[]).concat(rr.data as string)) tw.u8(s.length).ascii(s);
            rd = tw.toBytes();
          } else rd = rr.data as Bytes;
          w.bytes(encodeName(rr.name)).u16(t).u16(1).u32(rr.ttl).u16(rd.length).bytes(rd);
        }
      return w.toBytes();
    },
  };

  // TLS (RFC 8446): record qatlami va ClientHello/ServerHello
  const TLS_CONTENT: Record<number, string> = { 20: "change_cipher_spec", 21: "alert", 22: "handshake", 23: "application_data" };
  const TLS_HS: Record<number, string> = {
    1: "client_hello", 2: "server_hello", 4: "new_session_ticket", 5: "end_of_early_data", 8: "encrypted_extensions", 11: "certificate",
    13: "certificate_request", 15: "certificate_verify", 20: "finished", 24: "key_update",
  };
  const TLS_EXT: Record<number, string> = {
    0: "server_name", 1: "max_fragment_length", 5: "status_request", 10: "supported_groups", 11: "ec_point_formats", 13: "signature_algorithms",
    16: "application_layer_protocol_negotiation", 18: "signed_certificate_timestamp", 21: "padding", 22: "encrypt_then_mac", 23: "extended_master_secret",
    27: "compress_certificate", 28: "record_size_limit", 35: "session_ticket", 41: "pre_shared_key", 42: "early_data", 43: "supported_versions",
    44: "cookie", 45: "psk_key_exchange_modes", 49: "post_handshake_auth", 50: "signature_algorithms_cert", 51: "key_share",
    0xfe0d: "encrypted_client_hello", 0xff01: "renegotiation_info",
  };
  const TLS_GROUPS: Record<number, string> = { 0x17: "secp256r1", 0x18: "secp384r1", 0x19: "secp521r1", 0x1d: "x25519", 0x1e: "x448", 0x100: "ffdhe2048", 0x11ec: "X25519MLKEM768", 0x11eb: "SecP256r1MLKEM768" };
  const TLS_SUITES: Record<number, string> = {
    0x1301: "TLS_AES_128_GCM_SHA256", 0x1302: "TLS_AES_256_GCM_SHA384", 0x1303: "TLS_CHACHA20_POLY1305_SHA256",
    0xc02b: "TLS_ECDHE_ECDSA_WITH_AES_128_GCM_SHA256", 0xc02f: "TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256",
    0xc02c: "TLS_ECDHE_ECDSA_WITH_AES_256_GCM_SHA384", 0xc030: "TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384",
    0xcca9: "TLS_ECDHE_ECDSA_WITH_CHACHA20_POLY1305_SHA256", 0xcca8: "TLS_ECDHE_RSA_WITH_CHACHA20_POLY1305_SHA256", 0x00ff: "TLS_EMPTY_RENEGOTIATION_INFO_SCSV",
  };
  const tlsVersion = (v: number) => ({ 0x0300: "SSL 3.0", 0x0301: "TLS 1.0", 0x0302: "TLS 1.1", 0x0303: "TLS 1.2", 0x0304: "TLS 1.3" })[v] ?? `0x${v.toString(16)}`;
  function tlsHello(body: Bytes, client: boolean) {
    const r = new Reader(body);
    const legacyVersion = r.u16();
    const random = toHex(r.take(32), "");
    const sessionId = toHex(r.take(r.u8()), "");
    const cipherSuites: string[] = [];
    if (client) {
      const n = r.u16();
      for (let i = 0; i < n; i += 2) {
        const s = r.u16();
        cipherSuites.push(TLS_SUITES[s] ?? ((s & 0x0f0f) === 0x0a0a ? "GREASE" : `0x${s.toString(16).padStart(4, "0")}`));
      }
      r.skip(r.u8());
    } else {
      const s = r.u16();
      cipherSuites.push(TLS_SUITES[s] ?? `0x${s.toString(16)}`);
      r.skip(1);
    }
    const extensions: { type: number; name: string; data: Bytes }[] = [];
    const out: Record<string, unknown> = { legacyVersion: tlsVersion(legacyVersion), random, sessionId, cipherSuites, extensions };
    if (r.remaining >= 2) {
      const end = r.u16() + r.offset;
      while (r.offset < end) {
        const type = r.u16();
        const data = r.take(r.u16());
        const name = TLS_EXT[type] ?? ((type & 0x0f0f) === 0x0a0a ? "GREASE" : `ext_${type}`);
        extensions.push({ type, name, data });
        const d = new Reader(data);
        if (type === 0 && data.length) {
          d.u16();
          d.u8();
          out.sni = d.ascii(d.u16());
        } else if (type === 16) {
          const list: string[] = [];
          const end2 = d.u16() + 2;
          while (d.offset < end2) list.push(d.ascii(d.u8()));
          out.alpn = list;
        } else if (type === 43) {
          if (client) {
            const n = d.u8();
            const vs: string[] = [];
            for (let i = 0; i < n; i += 2) {
              const v = d.u16();
              vs.push((v & 0x0f0f) === 0x0a0a ? "GREASE" : tlsVersion(v));
            }
            out.supportedVersions = vs;
          } else out.supportedVersions = [tlsVersion(d.u16())];
        } else if (type === 10) {
          const n = d.u16();
          const gs: string[] = [];
          for (let i = 0; i < n; i += 2) {
            const g = d.u16();
            gs.push(TLS_GROUPS[g] ?? ((g & 0x0f0f) === 0x0a0a ? "GREASE" : `0x${g.toString(16)}`));
          }
          out.supportedGroups = gs;
        } else if (type === 51) {
          const ks: { group: string; keyLength: number }[] = [];
          if (client) {
            const end2 = d.u16() + 2;
            while (d.offset < end2) {
              const g = d.u16();
              const k = d.take(d.u16());
              ks.push({ group: TLS_GROUPS[g] ?? ((g & 0x0f0f) === 0x0a0a ? "GREASE" : `0x${g.toString(16)}`), keyLength: k.length });
            }
          } else if (data.length >= 4) {
            const g = d.u16();
            ks.push({ group: TLS_GROUPS[g] ?? `0x${g.toString(16)}`, keyLength: d.u16() });
          }
          out.keyShares = ks;
        }
      }
    }
    return out as {
      legacyVersion: string; random: string; sessionId: string; cipherSuites: string[]; extensions: { type: number; name: string; data: Bytes }[];
      sni?: string; alpn?: string[]; supportedVersions?: string[]; supportedGroups?: string[]; keyShares?: { group: string; keyLength: number }[];
    };
  }
  const tls = {
    records(b: Bytes) {
      const r = new Reader(b);
      const list: { type: number; typeName: string; version: string; length: number; fragment: Bytes }[] = [];
      while (r.remaining >= 5) {
        const type = r.u8(), version = r.u16(), length = r.u16();
        if (r.remaining < length) break;
        list.push({ type, typeName: TLS_CONTENT[type] ?? String(type), version: tlsVersion(version), length, fragment: r.take(length) });
      }
      return list;
    },
    handshakes(fragment: Bytes) {
      const r = new Reader(fragment);
      const list: { type: number; typeName: string; length: number; body: Bytes }[] = [];
      while (r.remaining >= 4) {
        const type = r.u8(), length = r.u24();
        list.push({ type, typeName: TLS_HS[type] ?? String(type), length, body: r.take(Math.min(length, r.remaining)) });
      }
      return list;
    },
    clientHello: (body: Bytes) => tlsHello(body, true),
    serverHello: (body: Bytes) => tlsHello(body, false),
    version: tlsVersion,
  };

  // HTTP/2 (RFC 9113)
  const H2_TYPES = ["DATA", "HEADERS", "PRIORITY", "RST_STREAM", "SETTINGS", "PUSH_PROMISE", "PING", "GOAWAY", "WINDOW_UPDATE", "CONTINUATION"];
  const H2_SETTINGS: Record<number, string> = { 1: "HEADER_TABLE_SIZE", 2: "ENABLE_PUSH", 3: "MAX_CONCURRENT_STREAMS", 4: "INITIAL_WINDOW_SIZE", 5: "MAX_FRAME_SIZE", 6: "MAX_HEADER_LIST_SIZE", 8: "ENABLE_CONNECT_PROTOCOL", 9: "NO_RFC7540_PRIORITIES" };
  const H2_PREFACE = "PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n";
  const http2 = {
    preface: H2_PREFACE,
    frames(b: Bytes) {
      let r = new Reader(b);
      if (ascii(b.subarray(0, 24)) === H2_PREFACE) r = new Reader(b, 24);
      const list: { length: number; type: number; typeName: string; flags: number; stream: number; payload: Bytes; settings?: Record<string, number>; windowIncrement?: number; errorCode?: number }[] = [];
      while (r.remaining >= 9) {
        const length = r.u24(), type = r.u8(), flags = r.u8(), stream = r.u32() & 0x7fffffff;
        if (r.remaining < length) break;
        const payload = r.take(length);
        const f: (typeof list)[number] = { length, type, typeName: H2_TYPES[type] ?? `0x${type.toString(16)}`, flags, stream, payload };
        const p = new Reader(payload);
        if (type === 4) {
          f.settings = {};
          while (p.remaining >= 6) {
            const id = p.u16();
            f.settings[H2_SETTINGS[id] ?? `0x${id.toString(16)}`] = p.u32();
          }
        } else if (type === 8 && length === 4) f.windowIncrement = p.u32() & 0x7fffffff;
        else if (type === 3 && length === 4) f.errorCode = p.u32();
        else if (type === 7 && length >= 8) {
          p.u32();
          f.errorCode = p.u32();
        }
        list.push(f);
      }
      return list;
    },
    frame(f: { type: number | string; flags?: number; stream?: number; payload?: Bytes }) {
      const type = typeof f.type === "number" ? f.type : H2_TYPES.indexOf(f.type);
      const p = f.payload ?? new Uint8Array(0);
      return new Writer().u24(p.length).u8(type).u8(f.flags ?? 0).u32((f.stream ?? 0) & 0x7fffffff).bytes(p).toBytes();
    },
  };

  // pcap (libpcap fayl formati): kichik capture'larni darsga hex qilib qo'yish uchun.
  const pcap = {
    parse(b: Bytes) {
      const magic = ((b[0] << 24) | (b[1] << 16) | (b[2] << 8) | b[3]) >>> 0;
      const le = magic === 0xd4c3b2a1 || magic === 0x4d3cb2a1;
      const nano = magic === 0xa1b23c4d || magic === 0x4d3cb2a1;
      const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
      const u32 = (o: number) => dv.getUint32(o, le);
      const linktype = u32(20);
      const packets: { ts: number; length: number; data: Bytes }[] = [];
      let o = 24;
      while (o + 16 <= b.length) {
        const sec = u32(o), frac = u32(o + 4), incl = u32(o + 8), orig = u32(o + 12);
        packets.push({ ts: sec + frac / (nano ? 1e9 : 1e6), length: orig, data: b.slice(o + 16, o + 16 + incl) });
        o += 16 + incl;
      }
      return { linktype, linktypeName: linktype === 1 ? "EN10MB" : linktype === 101 ? "RAW" : linktype === 113 ? "LINUX_SLL" : String(linktype), packets };
    },
  };

  /** Paketni qatlamlarga ajratib, Wireshark'ning tafsilotlar paneli kabi daraxt matnini qaytaradi. */
  function dissect(b: Bytes, link: "ethernet" | "ip" = "ethernet"): string {
    const out: string[] = [];
    const line = (depth: number, s: string) => out.push("  ".repeat(depth) + s);
    let payload = b;
    let type = 0;
    if (link === "ethernet") {
      const e = ethernet.decode(b);
      line(0, `Ethernet II, Src: ${e.src}, Dst: ${e.dst}`);
      if (e.vlan) line(1, `802.1Q VLAN, ID: ${e.vlan.id}, PCP: ${e.vlan.pcp}`);
      line(1, `Type: ${e.typeName} (0x${e.type.toString(16).padStart(4, "0")})`);
      payload = e.payload;
      type = e.type;
      if (type === 0x0806) {
        const a = arp.decode(payload);
        line(0, `Address Resolution Protocol (${a.opName})`);
        line(1, `Sender: ${a.sha} ${a.spa}`);
        line(1, `Target: ${a.tha} ${a.tpa}`);
        return out.join("\n");
      }
    } else type = b[0] >> 4 === 6 ? 0x86dd : 0x0800;
    let proto = 0, src = "", dst = "", v6 = false;
    if (type === 0x0800) {
      const ip = ipv4.decode(payload);
      line(0, `Internet Protocol Version 4, Src: ${ip.src}, Dst: ${ip.dst}`);
      line(1, `Header Length: ${ip.headerLength} bytes, Total Length: ${ip.totalLength}`);
      line(1, `DSCP: ${ip.dscp}, ECN: ${ip.ecn}`);
      line(1, `Identification: 0x${ip.id.toString(16).padStart(4, "0")} (${ip.id})`);
      line(1, `Flags: DF=${+ip.flags.df} MF=${+ip.flags.mf}, Fragment Offset: ${ip.fragOffset}`);
      line(1, `Time to Live: ${ip.ttl}`);
      line(1, `Protocol: ${ip.protocolName} (${ip.protocol})`);
      line(1, `Header Checksum: 0x${ip.checksum.toString(16).padStart(4, "0")} [${ip.checksumOk ? "correct" : "incorrect"}]`);
      ({ protocol: proto, src, dst, payload } = ip);
    } else if (type === 0x86dd) {
      const ip = ipv6.decode(payload);
      line(0, `Internet Protocol Version 6, Src: ${ip.src}, Dst: ${ip.dst}`);
      line(1, `Traffic Class: 0x${ip.trafficClass.toString(16).padStart(2, "0")}, Flow Label: 0x${ip.flowLabel.toString(16).padStart(5, "0")}`);
      line(1, `Payload Length: ${ip.payloadLength}, Next Header: ${ip.nextHeaderName} (${ip.nextHeader}), Hop Limit: ${ip.hopLimit}`);
      ({ nextHeader: proto, src, dst, payload } = ip);
      v6 = true;
    } else return out.join("\n");
    if (proto === 6) {
      const t = tcp.decode(payload, { src, dst, v6 });
      line(0, `Transmission Control Protocol, Src Port: ${t.srcPort}, Dst Port: ${t.dstPort}, Seq: ${t.seq}, Ack: ${t.ack}, Len: ${t.payload.length}`);
      line(1, `Header Length: ${t.headerLength} bytes`);
      line(1, `Flags: 0x${t.flagBits.toString(16).padStart(3, "0")} [${Object.entries(t.flags).filter(([, v]) => v).map(([k]) => k).join(", ")}]`);
      line(1, `Window: ${t.window}`);
      line(1, `Checksum: 0x${t.checksum.toString(16).padStart(4, "0")} [${t.checksumOk ? "correct" : "incorrect"}]`);
      const o = t.options;
      const parts: string[] = [];
      if (o.mss !== undefined) parts.push(`MSS=${o.mss}`);
      if (o.sackOk) parts.push("SACK_PERM");
      if (o.ts) parts.push(`TSval=${o.ts[0]} TSecr=${o.ts[1]}`);
      if (o.wscale !== undefined) parts.push(`WS=${o.wscale} (x${2 ** o.wscale})`);
      if (o.sack) parts.push(`SACK=${o.sack.map(([l, r]) => `${l}-${r}`).join(",")}`);
      if (parts.length) line(1, `Options: ${parts.join(", ")}`);
      if (t.payload.length) {
        const p = t.payload;
        if ((t.srcPort === 443 || t.dstPort === 443) && p[0] >= 20 && p[0] <= 23) dissectTls(p, line);
        else if (/^(GET|POST|PUT|DELETE|HEAD|OPTIONS|PATCH|HTTP\/1\.[01]) /.test(ascii(p.subarray(0, 9)))) {
          line(0, "Hypertext Transfer Protocol");
          for (const l of ascii(p).split("\r\n")) {
            if (l === "") break;
            line(1, l);
          }
        } else if (t.srcPort === 53 || t.dstPort === 53) dissectDns(p.subarray(2), line);
        else line(0, `Data (${p.length} bytes)`);
      }
    } else if (proto === 17) {
      const u = udp.decode(payload, { src, dst, v6 });
      line(0, `User Datagram Protocol, Src Port: ${u.srcPort}, Dst Port: ${u.dstPort}`);
      line(1, `Length: ${u.length}, Checksum: 0x${u.checksum.toString(16).padStart(4, "0")} [${u.checksum === 0 ? "none" : u.checksumOk ? "correct" : "incorrect"}]`);
      if (u.srcPort === 53 || u.dstPort === 53 || u.srcPort === 5353 || u.dstPort === 5353) dissectDns(u.payload, line);
      else if (u.payload.length) line(0, `Data (${u.payload.length} bytes)`);
    } else if (proto === 1) {
      const m = icmp.decode(payload);
      line(0, `Internet Control Message Protocol`);
      line(1, `Type: ${m.type} (${m.typeName}), Code: ${m.code}`);
      line(1, `Checksum: 0x${m.checksum.toString(16).padStart(4, "0")} [${m.checksumOk ? "correct" : "incorrect"}]`);
      if (m.id !== undefined) line(1, `Identifier: ${m.id}, Sequence: ${m.seq}`);
    } else line(0, `${IPPROTO[proto] ?? "Protocol " + proto} (${payload.length} bytes)`);
    return out.join("\n");
  }
  function dissectDns(p: Bytes, line: (d: number, s: string) => void) {
    try {
      const m = dns.decode(p);
      line(0, `Domain Name System (${m.flags.qr ? "response" : "query"})`);
      line(1, `Transaction ID: 0x${m.id.toString(16).padStart(4, "0")}`);
      line(1, `Flags: ${["qr", "aa", "tc", "rd", "ra", "ad", "cd"].filter((k) => (m.flags as Record<string, unknown>)[k]).join(" ") || "-"}, rcode: ${m.rcode}`);
      for (const q of m.questions) line(1, `Query: ${q.name} ${q.type}`);
      for (const a of m.answers) line(1, `Answer: ${a.name} ${a.ttl} ${a.type} ${typeof a.data === "string" ? a.data : JSON.stringify(a.data)}`);
      for (const a of m.authority) line(1, `Authority: ${a.name} ${a.ttl} ${a.type} ${typeof a.data === "string" ? a.data : JSON.stringify(a.data)}`);
      for (const a of m.additional) line(1, `Additional: ${a.name} ${a.type}`);
    } catch {
      line(0, `Domain Name System (buzilgan)`);
    }
  }
  function dissectTls(p: Bytes, line: (d: number, s: string) => void) {
    for (const rec of tls.records(p)) {
      line(0, `TLS Record: ${rec.typeName}, ${rec.version}, Length: ${rec.length}`);
      if (rec.type !== 22) continue;
      for (const hs of tls.handshakes(rec.fragment)) {
        line(1, `Handshake: ${hs.typeName} (${hs.length} bytes)`);
        if (hs.type === 1 || hs.type === 2) {
          const h = hs.type === 1 ? tls.clientHello(hs.body) : tls.serverHello(hs.body);
          if (h.sni) line(2, `server_name: ${h.sni}`);
          if (h.alpn) line(2, `ALPN: ${h.alpn.join(", ")}`);
          if (h.supportedVersions) line(2, `supported_versions: ${h.supportedVersions.join(", ")}`);
          line(2, `cipher_suites: ${h.cipherSuites.join(", ")}`);
          if (h.keyShares) line(2, `key_share: ${h.keyShares.map((k) => k.group).join(", ")}`);
        }
      }
    }
  }

  // ---------------------------------------------------------------- yordamchi chiqish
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

  // ---------------------------------------------------------------- simulyator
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

  type Ev = { t: number; seq: number; fn: () => void; id: number; dead?: boolean };
  /** Simulyatsiya vaqti millisekundda. */
  class Sim {
    now = 0;
    random: () => number;
    trace: boolean;
    logs: string[] = [];
    private q: Ev[] = [];
    private seq = 0;
    private byId = new Map<number, Ev>();
    nodes = new Map<string, Node>();
    links: Link[] = [];
    steps = 0;
    constructor(opts: { seed?: number; trace?: boolean } = {}) {
      this.random = prng(opts.seed ?? 1);
      this.trace = opts.trace ?? false;
    }
    at(t: number, fn: () => void) {
      const ev: Ev = { t: Math.max(t, this.now), seq: this.seq++, fn, id: this.seq };
      // Binary heap: (t, keyin qo'shilish tartibi) bo'yicha eng kichigi tepada.
      const q = this.q;
      q.push(ev);
      for (let i = q.length - 1; i > 0; ) {
        const p = (i - 1) >> 1;
        if (!this.before(q[i], q[p])) break;
        [q[i], q[p]] = [q[p], q[i]];
        i = p;
      }
      this.byId.set(ev.id, ev);
      return ev.id;
    }
    private before(a: Ev, b: Ev) {
      return a.t < b.t || (a.t === b.t && a.seq < b.seq);
    }
    private pop() {
      const q = this.q;
      const top = q[0];
      const last = q.pop()!;
      if (q.length) {
        q[0] = last;
        for (let i = 0; ; ) {
          const l = 2 * i + 1, r = l + 1;
          let m = i;
          if (l < q.length && this.before(q[l], q[m])) m = l;
          if (r < q.length && this.before(q[r], q[m])) m = r;
          if (m === i) break;
          [q[i], q[m]] = [q[m], q[i]];
          i = m;
        }
      }
      return top;
    }
    after(dt: number, fn: () => void) {
      return this.at(this.now + dt, fn);
    }
    cancel(id: number | undefined) {
      if (id === undefined) return;
      const ev = this.byId.get(id);
      if (ev) ev.dead = true;
      this.byId.delete(id);
    }
    /** Hodisalarni bajaradi: navbat bo'shaguncha, `until` vaqtgacha yoki maxSteps hodisagacha. */
    run(opts: { until?: number; maxSteps?: number } = {}) {
      const until = opts.until ?? Infinity, max = opts.maxSteps ?? 2_000_000;
      while (this.q.length && this.q[0].t <= until) {
        const ev = this.pop();
        if (ev.dead) continue;
        this.byId.delete(ev.id);
        this.now = ev.t;
        if (++this.steps > max) throw new Error(`Sim: ${max} hodisadan oshdi (cheksiz sikl bo'lishi mumkin)`);
        ev.fn();
      }
      if (until !== Infinity && this.now < until) this.now = until;
      return this;
    }
    log(msg: string) {
      const line = `${this.now.toFixed(3).padStart(9)} ms  ${msg}`;
      this.logs.push(line);
      if (this.trace) console.log(line);
    }
    // Tugunlar
    host(name: string, opts: { ip?: string; gateway?: string } = {}) {
      return this.add(new IpNode(this, name, false), opts);
    }
    router(name: string) {
      return this.add(new IpNode(this, name, true), {});
    }
    switch(name: string) {
      const s = new Switch(this, name);
      this.nodes.set(name, s);
      return s;
    }
    node(name: string) {
      const n = new Node(this, name);
      this.nodes.set(name, n);
      return n;
    }
    nat(name: string, opts: { publicIp: string }) {
      const n = new NatNode(this, name, opts.publicIp);
      this.nodes.set(name, n);
      return n;
    }
    private add(n: IpNode, opts: { ip?: string; gateway?: string }) {
      this.nodes.set(n.name, n);
      (n as IpNode & { _pending?: { ip?: string; gateway?: string } })._pending = opts;
      return n;
    }
    /**
     * Ikki tugunni link bilan ulaydi. IP tugunlari uchun manzillarni shu yerda berish mumkin:
     * sim.connect(a, r, { delay: 5 }, { a: "10.0.0.2/24", b: "10.0.0.1/24" })
     */
    connect(a: Node, b: Node, opts: LinkOpts = {}, ips: { a?: string; b?: string } = {}) {
      const link = new Link(this, opts, `${a.name}-${b.name}`);
      const ia = a.addIface(link, 0), ib = b.addIface(link, 1);
      link.ends = [ia, ib];
      this.links.push(link);
      const pa = (a as IpNode & { _pending?: { ip?: string; gateway?: string } })._pending;
      const pb = (b as IpNode & { _pending?: { ip?: string; gateway?: string } })._pending;
      const ipA = ips.a ?? (pa?.ip && a.ifaces.length === 1 ? pa.ip : undefined);
      const ipB = ips.b ?? (pb?.ip && b.ifaces.length === 1 ? pb.ip : undefined);
      if (ipA && a instanceof IpNode) a.addAddress(ia, ipA);
      if (ipB && b instanceof IpNode) b.addAddress(ib, ipB);
      if (pa?.gateway && a instanceof IpNode && a.ifaces.length === 1) a.route("0.0.0.0/0", pa.gateway);
      if (pb?.gateway && b instanceof IpNode && b.ifaces.length === 1) b.route("0.0.0.0/0", pb.gateway);
      return { link, a: ia, b: ib };
    }
    get(name: string) {
      return this.nodes.get(name);
    }
  }

  type LinkOpts = {
    /** Bir tomonga tarqalish kechikishi, ms. */
    delay?: number;
    /** O'tkazish qobiliyati, bit/s (Infinity - serializatsiya yo'q). */
    bandwidth?: number;
    /** Tasodifiy yo'qolish ehtimoli 0..1 (Sim seed'iga bog'liq, deterministik). */
    loss?: number;
    /** Navbat sig'imi, paket (drop-tail). Uzatilayotgan paket hisobga kirmaydi. */
    queue?: number;
    mtu?: number;
    /** Aniq yo'qotish: (paket, shu yo'nalishdagi tartib raqami 1 dan) => true bo'lsa tashlanadi. */
    drop?: (pkt: Packet, n: number, dir: 0 | 1) => boolean;
    /** Navbatdagi paketlarda ECN CE belgilash chegarasi (paket). */
    ecnThreshold?: number;
    /** AQM: CoDel (RFC 8289). target va interval ms da, standart 5 va 100. ECN-capable paket tashlanmaydi, CE belgilanadi. */
    aqm?: "codel" | { kind: "codel"; target?: number; interval?: number };
  };

  type Packet = { size?: number; [k: string]: unknown };

  class Link {
    delay: number;
    bandwidth: number;
    loss: number;
    queueLimit: number;
    mtu: number;
    ends: [Iface, Iface] = [] as unknown as [Iface, Iface];
    up = true;
    stats = [0, 1].map(() => ({ sent: 0, delivered: 0, queueDrops: 0, aqmDrops: 0, ceMarks: 0, lost: 0, bytes: 0, maxQueue: 0 }));
    private queues: { pkt: Packet; size: number; t: number }[][] = [[], []];
    private queuedBytes = [0, 0];
    private codel = [0, 1].map(() => ({ firstAboveTime: 0, dropNext: 0, count: 0, lastCount: 0, dropping: false }));
    private busy = [false, false];
    private counter = [0, 0];
    constructor(public sim: Sim, public opts: LinkOpts, public name: string) {
      this.delay = opts.delay ?? 1;
      this.bandwidth = opts.bandwidth ?? Infinity;
      this.loss = opts.loss ?? 0;
      this.queueLimit = opts.queue ?? Infinity;
      this.mtu = opts.mtu ?? 1500;
    }
    queueLength(dir: 0 | 1) {
      return this.queues[dir].length;
    }
    /** dir 0: a -> b, dir 1: b -> a. */
    transmit(dir: 0 | 1, pkt: Packet) {
      const size = pkt.size ?? 64;
      const st = this.stats[dir];
      st.sent++;
      if (!this.up) {
        st.lost++;
        return;
      }
      if (this.busy[dir] && this.queues[dir].length >= this.queueLimit) {
        st.queueDrops++;
        if (this.sim.trace) this.sim.log(`${this.name}: navbat to'la, paket tashlandi`);
        return;
      }
      if (this.opts.ecnThreshold !== undefined && this.queues[dir].length >= this.opts.ecnThreshold && pkt.ecn && !pkt.ce) {
        pkt.ce = true;
        st.ceMarks++;
      }
      this.queues[dir].push({ pkt, size, t: this.sim.now });
      this.queuedBytes[dir] += size;
      st.maxQueue = Math.max(st.maxQueue, this.queues[dir].length - (this.busy[dir] ? 0 : 1));
      if (!this.busy[dir]) this.next(dir);
    }
    /** Navbatdagi paketlar baytlari (uzatilayotgan paketsiz). */
    queueBytes(dir: 0 | 1) {
      return this.queuedBytes[dir];
    }
    private shift(dir: 0 | 1) {
      const item = this.queues[dir].shift();
      if (item) this.queuedBytes[dir] -= item.size;
      return item;
    }
    /** RFC 8289 5-bo'lim psevdokodi: dodequeue. */
    private codelDodequeue(dir: 0 | 1, target: number, interval: number) {
      const c = this.codel[dir];
      const now = this.sim.now;
      const item = this.shift(dir);
      if (!item) {
        c.firstAboveTime = 0;
        return { item, okToDrop: false };
      }
      const sojourn = now - item.t;
      let okToDrop = false;
      if (sojourn < target || this.queuedBytes[dir] <= this.mtu) c.firstAboveTime = 0;
      else if (c.firstAboveTime === 0) c.firstAboveTime = now + interval;
      else if (now >= c.firstAboveTime) okToDrop = true;
      return { item, okToDrop };
    }
    /** RFC 8289 5-bo'lim: dequeue. ECN-capable paket tashlanmaydi, CE belgilanib uzatiladi. */
    private codelDequeue(dir: 0 | 1) {
      const a = this.opts.aqm;
      const target = typeof a === "object" ? a.target ?? 5 : 5;
      const interval = typeof a === "object" ? a.interval ?? 100 : 100;
      const c = this.codel[dir];
      const st = this.stats[dir];
      const now = this.sim.now;
      const law = (t: number, count: number) => t + interval / Math.sqrt(count);
      // true: paket tashlandi; false: CE belgilandi (paket qoladi).
      const signal = (item: { pkt: Packet }) => {
        if (item.pkt.ecn) {
          if (!item.pkt.ce) st.ceMarks++;
          item.pkt.ce = true;
          return false;
        }
        st.aqmDrops++;
        if (this.sim.trace) this.sim.log(`${this.name}: CoDel paketni tashladi`);
        return true;
      };
      let r = this.codelDodequeue(dir, target, interval);
      if (!r.item) {
        c.dropping = false;
        return r.item;
      }
      if (c.dropping) {
        if (!r.okToDrop) c.dropping = false;
        while (now >= c.dropNext && c.dropping) {
          c.count++;
          if (!signal(r.item!)) {
            c.dropNext = law(c.dropNext, c.count);
            break;
          }
          r = this.codelDodequeue(dir, target, interval);
          if (!r.item || !r.okToDrop) c.dropping = false;
          else c.dropNext = law(c.dropNext, c.count);
        }
      } else if (r.okToDrop) {
        const dropped = signal(r.item);
        if (dropped) r = this.codelDodequeue(dir, target, interval);
        c.dropping = true;
        const delta = c.count - c.lastCount;
        c.count = delta > 1 && now - c.dropNext < 16 * interval ? delta : 1;
        c.dropNext = law(now, c.count);
        c.lastCount = c.count;
      }
      return r.item;
    }
    private next(dir: 0 | 1) {
      const item = this.opts.aqm ? this.codelDequeue(dir) : this.shift(dir);
      if (!item) {
        this.busy[dir] = false;
        return;
      }
      this.busy[dir] = true;
      const tx = this.bandwidth === Infinity ? 0 : ((item.size * 8) / this.bandwidth) * 1000;
      this.sim.after(tx, () => {
        const n = ++this.counter[dir];
        const st = this.stats[dir];
        const dropped = this.opts.drop ? this.opts.drop(item.pkt, n, dir) : false;
        if (dropped || (this.loss > 0 && this.sim.random() < this.loss)) {
          st.lost++;
          if (this.sim.trace) this.sim.log(`${this.name}: paket yo'qoldi`);
        } else {
          st.bytes += item.size;
          this.sim.after(this.delay, () => {
            st.delivered++;
            const to = this.ends[dir === 0 ? 1 : 0];
            to.node.receive(to, item.pkt);
          });
        }
        this.next(dir);
      });
    }
  }

  let macCounter = 0;
  class Iface {
    mac: string;
    ip?: number;
    cidr?: Cidr;
    constructor(public node: Node, public link: Link, public side: 0 | 1, public name: string) {
      macCounter++;
      this.mac = `02:00:00:00:${((macCounter >> 8) & 255).toString(16).padStart(2, "0")}:${(macCounter & 255).toString(16).padStart(2, "0")}`;
    }
    send(pkt: Packet) {
      this.link.transmit(this.side, pkt);
    }
    get peer() {
      return this.link.ends[this.side === 0 ? 1 : 0];
    }
    toString() {
      return `${this.node.name}.${this.name}`;
    }
  }

  /** Umumiy tugun: o'z protokolingizni yozish uchun. onReceive(iface, pkt) ni almashtiring. */
  class Node {
    ifaces: Iface[] = [];
    onReceive: (iface: Iface, pkt: Packet) => void = () => {};
    constructor(public sim: Sim, public name: string) {}
    addIface(link: Link, side: 0 | 1) {
      const i = new Iface(this, link, side, `eth${this.ifaces.length}`);
      this.ifaces.push(i);
      return i;
    }
    receive(iface: Iface, pkt: Packet) {
      this.onReceive(iface, pkt);
    }
    get iface() {
      return this.ifaces[0];
    }
  }

  /** L2 switch: MAC learning va noma'lum/broadcast manzilga flooding. Paketlarda src va dst MAC bo'ladi (srcMac, dstMac). */
  class Switch extends Node {
    table = new Map<string, { iface: Iface; at: number }>();
    agingMs = 300_000;
    learn = true;
    floods = 0;
    receive(iface: Iface, pkt: Packet) {
      const src = pkt.srcMac as string, dst = pkt.dstMac as string;
      if (this.learn && src) this.table.set(src, { iface, at: this.sim.now });
      const hit = dst && this.table.get(dst);
      if (hit && this.sim.now - hit.at <= this.agingMs && dst !== "ff:ff:ff:ff:ff:ff") {
        if (hit.iface !== iface) hit.iface.send({ ...pkt });
        return;
      }
      this.floods++;
      for (const out of this.ifaces) if (out !== iface) out.send({ ...pkt });
    }
    macTable() {
      return [...this.table].map(([mac, e]) => ({ mac, port: e.iface.name }));
    }
  }

  type Route = { prefix: Cidr; via?: number; iface?: Iface; metric: number };
  type IpPacket = Packet & { src: string; dst: string; ttl: number; proto: string; id?: number; df?: boolean; ecn?: boolean; ce?: boolean; data?: unknown; srcMac?: string; dstMac?: string; l2?: string };

  /** IP tugun (host yoki router): manzillar, routing table (longest prefix match), TTL, ICMP, ARP, UDP va TCP. */
  class IpNode extends Node {
    routes: Route[] = [];
    arpCache = new Map<number, string>();
    private arpWait = new Map<number, IpPacket[]>();
    private arpTimer = new Map<number, number>();
    udpHandlers = new Map<number, (msg: { src: string; srcPort: number; dstPort: number; data: unknown; size: number }) => void>();
    tcp: TcpStack;
    icmpLog: { type: string; from: string; data?: unknown }[] = [];
    onIcmp?: (p: IpPacket) => void;
    forwarded = 0;
    dropped: { reason: string; pkt: IpPacket }[] = [];
    private ipId = 0;
    constructor(sim: Sim, name: string, public forwarding: boolean) {
      super(sim, name);
      this.tcp = new TcpStack(this);
    }
    get ip() {
      const i = this.ifaces.find((x) => x.ip !== undefined);
      return i ? ip4Format(i.ip!) : undefined;
    }
    addAddress(iface: Iface, addr: string) {
      const c = cidr(addr);
      iface.ip = ip4Parse(addr.split("/")[0]);
      iface.cidr = c;
      this.routes.push({ prefix: c, iface, metric: 0 });
      return this;
    }
    /** Marshrut qo'shish: via - keyingi hop IP yoki chiquvchi interfeys. */
    route(prefix: string, via: string | Iface, metric = 1) {
      const c = cidr(prefix);
      if (typeof via === "string") this.routes.push({ prefix: c, via: ip4Parse(via), metric });
      else this.routes.push({ prefix: c, iface: via, metric });
      return this;
    }
    /** Longest prefix match: eng uzun mos prefix, teng bo'lsa kichik metric. */
    lookup(dst: string | number): Route | undefined {
      const d = typeof dst === "number" ? dst : ip4Parse(dst);
      let best: Route | undefined;
      for (const r of this.routes)
        if (r.prefix.contains(d) && (!best || r.prefix.prefix > best.prefix.prefix || (r.prefix.prefix === best.prefix.prefix && r.metric < best.metric))) best = r;
      return best;
    }
    routingTable() {
      return this.routes.map((r) => ({ prefix: r.prefix.toString(), via: r.via !== undefined ? ip4Format(r.via) : "", iface: r.iface ? r.iface.name : "", metric: r.metric }));
    }
    ownsIp(d: string) {
      const n = ip4Parse(d);
      return this.ifaces.some((i) => i.ip === n) || d === "127.0.0.1";
    }
    /** dst ga ketadigan paketning manba manzili: chiqish interfeysining IP'si. */
    sourceFor(dst: string): string {
      const r = this.lookup(dst);
      const out = r ? this.egress(r) : undefined;
      return out?.iface.ip !== undefined ? ip4Format(out.iface.ip) : this.ip ?? "0.0.0.0";
    }
    /** Yuqori qatlamdan paket yuborish (src avtomatik). */
    sendIp(p: { dst: string; proto: string; data?: unknown; size?: number; ttl?: number; src?: string; df?: boolean; ecn?: boolean }) {
      const src = p.src ?? this.sourceFor(p.dst);
      const pkt: IpPacket = { src, dst: p.dst, ttl: p.ttl ?? 64, proto: p.proto, data: p.data, size: (p.size ?? 0) + 20, id: ++this.ipId, df: p.df, ecn: p.ecn };
      if (this.sim.trace) this.sim.log(`${this.name}: ${describe(pkt)}`);
      if (this.ownsIp(p.dst)) {
        this.sim.after(0, () => this.deliver(pkt));
        return pkt;
      }
      this.output(pkt);
      return pkt;
    }
    private egress(r: Route): { iface: Iface; nextHop: number } | undefined {
      if (r.iface) return { iface: r.iface, nextHop: -1 };
      const r2 = this.routes.find((x) => x.iface && x.prefix.contains(r.via!));
      return r2 ? { iface: r2.iface!, nextHop: r.via! } : undefined;
    }
    private output(pkt: IpPacket) {
      const r = this.lookup(pkt.dst);
      const e = r && this.egress(r);
      if (!e) {
        this.drop("no route", pkt);
        if (pkt.proto !== "icmp" && !this.ownsIp(pkt.src)) this.icmpError(pkt, "unreachable", { code: "net" });
        return;
      }
      if ((pkt.size ?? 0) > e.iface.link.mtu) {
        if (pkt.df) {
          this.drop("needs fragmentation (DF)", pkt);
          this.icmpError(pkt, "unreachable", { code: "frag-needed", mtu: e.iface.link.mtu });
          return;
        }
      }
      const nh = e.nextHop === -1 ? ip4Parse(pkt.dst) : e.nextHop;
      this.l2send(e.iface, nh, pkt);
    }
    // Agar interfeys switch'ga ulangan bo'lsa, ARP bilan MAC topiladi; point-to-point linkda to'g'ridan-to'g'ri.
    private l2send(iface: Iface, nextHop: number, pkt: IpPacket) {
      if (!(iface.peer.node instanceof Switch)) {
        iface.send(pkt);
        return;
      }
      const mac = this.arpCache.get(nextHop);
      if (mac) {
        iface.send({ ...pkt, srcMac: iface.mac, dstMac: mac, l2: "ip" });
        return;
      }
      const waiting = this.arpWait.get(nextHop);
      if (waiting) {
        waiting.push(pkt);
        return;
      }
      const queue = [pkt];
      this.arpWait.set(nextHop, queue);
      // Linux kabi: so'rov 1 s oraliq bilan 3 marta; javob bo'lmasa navbat tashlanadi,
      // keyingi paket ARP'ni qaytadan boshlaydi (birinchi so'rov yo'qolsa host abadiy "qora tuynuk" bo'lmasin).
      const ask = (left: number) => {
        if (this.arpWait.get(nextHop) !== queue) return;
        if (left === 0) {
          this.arpWait.delete(nextHop);
          this.arpTimer.delete(nextHop);
          if (this.sim.trace) this.sim.log(`${this.name}: ARP ${ip4Format(nextHop)} javob bermadi, ${queue.length} paket tashlandi`);
          // Linux kabi: uzatilgan (boshqa hostdan kelgan) paket manbasiga ICMP host unreachable.
          for (const q of queue) {
            this.drop("arp failed", q);
            const isErr = q.proto === "icmp" && !/^echo-/.test((q.data as { type?: string }).type ?? "");
            if (!isErr && !this.ownsIp(q.src)) this.icmpError(q, "unreachable", { code: "host" });
          }
          return;
        }
        if (this.sim.trace) this.sim.log(`${this.name}: ARP who-has ${ip4Format(nextHop)} tell ${ip4Format(iface.ip ?? 0)}`);
        iface.send({ l2: "arp", op: "request", srcMac: iface.mac, dstMac: "ff:ff:ff:ff:ff:ff", spa: ip4Format(iface.ip ?? 0), tpa: ip4Format(nextHop), size: 28 });
        this.arpTimer.set(nextHop, this.sim.after(1000, () => ask(left - 1)));
      };
      ask(3);
    }
    receive(iface: Iface, raw: Packet) {
      if (raw.l2 === "arp") {
        const spa = ip4Parse(raw.spa as string);
        this.arpCache.set(spa, raw.srcMac as string);
        if (raw.op === "request" && iface.ip === ip4Parse(raw.tpa as string)) {
          if (this.sim.trace) this.sim.log(`${this.name}: ARP reply ${raw.tpa} is-at ${iface.mac}`);
          iface.send({ l2: "arp", op: "reply", srcMac: iface.mac, dstMac: raw.srcMac, spa: raw.tpa, tpa: raw.spa, size: 28 });
        }
        const waiting = this.arpWait.get(spa);
        if (waiting) {
          this.arpWait.delete(spa);
          this.sim.cancel(this.arpTimer.get(spa));
          this.arpTimer.delete(spa);
          for (const p of waiting) iface.send({ ...p, srcMac: iface.mac, dstMac: raw.srcMac, l2: "ip" });
        }
        return;
      }
      if (raw.dstMac && raw.dstMac !== iface.mac && raw.dstMac !== "ff:ff:ff:ff:ff:ff") return;
      const pkt = { ...raw } as IpPacket;
      delete pkt.srcMac;
      delete pkt.dstMac;
      delete pkt.l2;
      if (this.ownsIp(pkt.dst) || (iface.cidr && ip4Parse(pkt.dst) === iface.cidr.broadcast)) {
        this.deliver(pkt);
        return;
      }
      if (!this.forwarding) {
        this.drop("not for me", pkt);
        return;
      }
      if (pkt.ttl <= 1) {
        this.drop("ttl exceeded", pkt);
        this.icmpError(pkt, "time-exceeded", {}, iface);
        return;
      }
      pkt.ttl--;
      this.forwarded++;
      this.output(pkt);
    }
    private drop(reason: string, pkt: IpPacket) {
      this.dropped.push({ reason, pkt });
      if (this.sim.trace) this.sim.log(`${this.name}: drop (${reason}) ${describe(pkt)}`);
    }
    private icmpError(orig: IpPacket, type: string, extra: Record<string, unknown>, inIface?: Iface) {
      const src = inIface?.ip !== undefined ? ip4Format(inIface.ip) : undefined;
      this.sendIp({ dst: orig.src, proto: "icmp", src, data: { type, ...extra, original: { src: orig.src, dst: orig.dst, proto: orig.proto, data: orig.data } }, size: 36 });
    }
    deliver(pkt: IpPacket) {
      if (pkt.proto === "icmp") {
        const d = pkt.data as { type: string; id?: number; seq?: number };
        this.icmpLog.push({ type: d.type, from: pkt.src, data: d });
        if (d.type === "echo-request") {
          this.sendIp({ dst: pkt.src, proto: "icmp", data: { type: "echo-reply", id: d.id, seq: d.seq, sentAt: (d as { sentAt?: number }).sentAt }, size: pkt.size! - 20 });
          return;
        }
        if (!this.matchPing(pkt)) this.onIcmp?.(pkt);
        const original = (d as { original?: { proto: string; data: { srcPort?: number } } }).original;
        if (original?.proto === "tcp") this.tcp.icmp(pkt);
        return;
      }
      if (pkt.proto === "udp") {
        const u = pkt.data as { srcPort: number; dstPort: number; payload: unknown };
        const h = this.udpHandlers.get(u.dstPort);
        if (h) h({ src: pkt.src, srcPort: u.srcPort, dstPort: u.dstPort, data: u.payload, size: (pkt.size ?? 28) - 28 });
        else this.icmpError(pkt, "unreachable", { code: "port" });
        return;
      }
      if (pkt.proto === "tcp") this.tcp.input(pkt);
    }
    private pendingPings: { dst: string; id: number; seq: number; sentAt: number; cb?: (r: { rtt: number; from: string; type: string }) => void }[] = [];
    /** Kutilayotgan ping'ga (id, seq) mos javob bo'lsa uni yopadi va true qaytaradi. */
    private matchPing(p: IpPacket): boolean {
      const d = p.data as { type: string; id?: number; seq?: number; original?: { dst?: string; proto?: string; data?: { type?: string; id?: number; seq?: number } } };
      const o = d.original;
      // Bir xil (id, seq) bilan bir nechta ping kutilayotgan bo'lsa javob eng oxirgisiga beriladi.
      let i = this.pendingPings.length - 1;
      while (i >= 0) {
        const w = this.pendingPings[i];
        if (d.type === "echo-reply" ? p.src === w.dst && d.id === w.id && d.seq === w.seq : o?.proto === "icmp" && o.data?.type === "echo-request" && o.dst === w.dst && o.data.id === w.id && o.data.seq === w.seq) break;
        i--;
      }
      if (i < 0) return false;
      const [w] = this.pendingPings.splice(i, 1);
      w.cb?.({ rtt: this.sim.now - w.sentAt, from: p.src, type: d.type });
      return true;
    }
    /** ping: echo-request yuboradi, javob kelganda cb(rtt ms) chaqiriladi. */
    ping(dst: string, opts: { id?: number; seq?: number; ttl?: number; size?: number; df?: boolean } = {}, cb?: (r: { rtt: number; from: string; type: string }) => void) {
      const sentAt = this.sim.now;
      const id = opts.id ?? 1, seq = opts.seq ?? 1;
      this.pendingPings.push({ dst, id, seq, sentAt, cb });
      this.sendIp({ dst, proto: "icmp", ttl: opts.ttl, df: opts.df, data: { type: "echo-request", id, seq, sentAt }, size: 8 + (opts.size ?? 56) });
    }
    udpBind(port: number, handler: (msg: { src: string; srcPort: number; dstPort: number; data: unknown; size: number }) => void) {
      this.udpHandlers.set(port, handler);
      return { close: () => this.udpHandlers.delete(port) };
    }
    udpSend(dst: string, dstPort: number, data: unknown, opts: { srcPort?: number; size?: number } = {}) {
      return this.sendIp({ dst, proto: "udp", data: { srcPort: opts.srcPort ?? 40000, dstPort, payload: data }, size: 8 + (opts.size ?? 32) });
    }
  }

  function describe(p: IpPacket): string {
    if (p.proto === "tcp") {
      const t = p.data as TcpSegment;
      return `IP ${p.src}.${t.srcPort} > ${p.dst}.${t.dstPort}: ${segText(t)}`;
    }
    if (p.proto === "udp") {
      const u = p.data as { srcPort: number; dstPort: number };
      return `IP ${p.src}.${u.srcPort} > ${p.dst}.${u.dstPort}: UDP, length ${(p.size ?? 28) - 28}`;
    }
    if (p.proto === "icmp") return `IP ${p.src} > ${p.dst}: ICMP ${(p.data as { type: string }).type}, ttl ${p.ttl}`;
    return `IP ${p.src} > ${p.dst}: ${p.proto}`;
  }

  /** NAT (NAPT): ichki tarmoq ifaces[0], tashqi ifaces[1]. Ichkaridan chiqqan UDP/TCP/ICMP uchun manba manzil va portni almashtiradi. */
  class NatNode extends IpNode {
    table = new Map<string, { inside: string; insidePort: number; outsidePort: number; created: number; last: number }>();
    private reverse = new Map<string, string>();
    private nextPort = 61000;
    timeoutMs = 30_000;
    constructor(sim: Sim, name: string, public publicIp: string) {
      super(sim, name, true);
    }
    receive(iface: Iface, raw: Packet) {
      const pkt = raw as IpPacket;
      if (raw.l2 === "arp" || !pkt.proto) return super.receive(iface, raw);
      const inside = iface === this.ifaces[0];
      const port = (p: IpPacket, which: "srcPort" | "dstPort") => {
        const d = p.data as { srcPort?: number; dstPort?: number; id?: number };
        return p.proto === "icmp" ? d.id ?? 0 : d[which] ?? 0;
      };
      if (inside && pkt.dst !== this.ip) {
        const key = `${pkt.proto}|${pkt.src}|${port(pkt, "srcPort")}`;
        let e = this.table.get(key);
        if (e && this.sim.now - e.last > this.timeoutMs) {
          this.reverse.delete(`${pkt.proto}|${e.outsidePort}`);
          this.table.delete(key);
          e = undefined;
        }
        if (!e) {
          e = { inside: pkt.src, insidePort: port(pkt, "srcPort"), outsidePort: this.nextPort++, created: this.sim.now, last: this.sim.now };
          this.table.set(key, e);
          this.reverse.set(`${pkt.proto}|${e.outsidePort}`, key);
          if (this.sim.trace) this.sim.log(`${this.name}: NAT ${pkt.proto} ${pkt.src}:${e.insidePort} -> ${this.publicIp}:${e.outsidePort}`);
        }
        e.last = this.sim.now;
        const data = { ...(pkt.data as object) } as { srcPort?: number; id?: number };
        if (pkt.proto === "icmp") data.id = e.outsidePort;
        else data.srcPort = e.outsidePort;
        return super.receive(iface, { ...pkt, src: this.publicIp, data } as Packet);
      }
      if (!inside && pkt.dst === this.publicIp) {
        const key = this.reverse.get(`${pkt.proto}|${port(pkt, "dstPort")}`);
        const e = key && this.table.get(key);
        if (!e || this.sim.now - e.last > this.timeoutMs) {
          if (this.sim.trace) this.sim.log(`${this.name}: NAT jadvalida yozuv yo'q, tashlandi: ${describe(pkt)}`);
          this.dropped.push({ reason: "no NAT mapping", pkt });
          return;
        }
        e.last = this.sim.now;
        const data = { ...(pkt.data as object) } as { dstPort?: number; id?: number };
        if (pkt.proto === "icmp") data.id = e.insidePort;
        else data.dstPort = e.insidePort;
        return super.receive(iface, { ...pkt, dst: e.inside, data } as Packet);
      }
      return super.receive(iface, raw);
    }
    natTable() {
      return [...this.table].map(([k, e]) => ({ proto: k.split("|")[0], inside: `${e.inside}:${e.insidePort}`, outside: `${this.publicIp}:${e.outsidePort}`, idleMs: this.sim.now - e.last }));
    }
  }

  // ---------------------------------------------------------------- TCP
  type TcpSegment = {
    srcPort: number; dstPort: number; seq: number; ack: number; flags: string; win: number; len: number;
    mss?: number; wscale?: number; sackOk?: boolean; sack?: [number, number][]; ts?: [number, number]; ece?: boolean; cwr?: boolean;
  };
  function segText(t: TcpSegment) {
    const f = t.flags.replace("A", "") + (t.flags.includes("A") ? "." : "") || ".";
    let s = `Flags [${f}], seq ${t.seq}${t.len ? `:${t.seq + t.len}` : ""}`;
    if (t.flags.includes("A")) s += `, ack ${t.ack}`;
    s += `, win ${t.win}`;
    if (t.mss) s += `, options [mss ${t.mss}${t.wscale !== undefined ? `,wscale ${t.wscale}` : ""}${t.sackOk ? ",sackOK" : ""}]`;
    if (t.sack?.length) s += `, sack ${t.sack.map(([l, r]) => `{${l}:${r}}`).join("")}`;
    return s + `, length ${t.len}`;
  }

  /** Congestion control algoritmi interfeysi. Hamma qiymatlar baytda. */
  type CongestionControl = {
    name: string;
    init(c: TcpConn): void;
    /** Yangi ma'lumot tasdiqlandi (acked bayt). */
    onAck(c: TcpConn, acked: number, rtt: number | undefined): void;
    /** 3 duplicate ACK (fast retransmit). */
    onLoss(c: TcpConn): void;
    /** RTO tugadi. */
    onTimeout(c: TcpConn): void;
    /** Fast recovery tugadi (yangi ma'lumotni tasdiqlovchi ACK keldi). */
    onRecoveryExit?(c: TcpConn): void;
    /** ECN-Echo keldi. */
    onEcn?(c: TcpConn): void;
  };

  const reno = (newReno = true): CongestionControl => ({
    name: newReno ? "newreno" : "reno",
    init() {},
    onAck(c, acked) {
      if (c.inRecovery) return;
      if (c.cwnd < c.ssthresh) c.cwnd += Math.min(acked, c.mss); // slow start (RFC 5681, ABC L=1 SMSS)
      else c.cwnd += Math.max(1, Math.floor((c.mss * acked) / c.cwnd)); // congestion avoidance: ~1 MSS / RTT (bayt hisobi, RFC 3465)
    },
    onLoss(c) {
      c.ssthresh = Math.max(Math.floor(c.flightSize / 2), 2 * c.mss);
      c.cwnd = c.ssthresh + 3 * c.mss;
    },
    onTimeout(c) {
      c.ssthresh = Math.max(Math.floor(c.flightSize / 2), 2 * c.mss);
      c.cwnd = c.mss; // loss window (RFC 5681 3.1)
    },
    onRecoveryExit(c) {
      c.cwnd = c.ssthresh;
    },
    onEcn(c) {
      c.ssthresh = Math.max(Math.floor(c.flightSize / 2), 2 * c.mss);
      c.cwnd = c.ssthresh;
    },
  });

  /** CUBIC (RFC 9438): C = 0.4, beta = 0.7, TCP-friendly (Reno) region bilan. */
  const cubic = (): CongestionControl => {
    let wMax = 0, k = 0, epoch = -1, wEst = 0;
    const C = 0.4, BETA = 0.7;
    return {
      name: "cubic",
      init() {},
      onAck(c, acked) {
        if (c.inRecovery) return;
        if (c.cwnd < c.ssthresh) {
          c.cwnd += Math.min(acked, c.mss);
          return;
        }
        const now = c.sim.now / 1000;
        if (epoch < 0) {
          epoch = now;
          if (wMax < c.cwnd / c.mss) {
            k = 0;
            wMax = c.cwnd / c.mss;
          } else k = Math.cbrt((wMax * (1 - BETA)) / C);
          wEst = c.cwnd / c.mss;
        }
        const t = now - epoch + (c.srtt ?? 0) / 1000;
        const target = C * (t - k) ** 3 + wMax;
        const cwndSeg = c.cwnd / c.mss;
        wEst += ((3 * (1 - BETA)) / (1 + BETA)) * (acked / c.mss / cwndSeg);
        let goal = Math.max(target, wEst);
        goal = Math.min(goal, 1.5 * cwndSeg);
        if (goal > cwndSeg) c.cwnd += Math.max(1, Math.floor(((goal - cwndSeg) / cwndSeg) * c.mss * (acked / c.mss)));
      },
      onLoss(c) {
        epoch = -1;
        const seg = c.cwnd / c.mss;
        wMax = seg < wMax ? (seg * (1 + BETA)) / 2 : seg; // fast convergence
        c.ssthresh = Math.max(Math.floor(c.cwnd * BETA), 2 * c.mss);
        c.cwnd = c.ssthresh;
      },
      // RFC 9438 4.6 va RFC 3168: ECE yo'qotish kabi kamaytiradi (bir oynada bir marta, buni TcpConn ta'minlaydi).
      onEcn(c) {
        this.onLoss(c);
      },
      onTimeout(c) {
        epoch = -1;
        wMax = c.cwnd / c.mss;
        c.ssthresh = Math.max(Math.floor(c.cwnd * BETA), 2 * c.mss);
        c.cwnd = c.mss;
      },
      onRecoveryExit(c) {
        c.cwnd = c.ssthresh;
      },
    };
  };

  /**
   * BBR (BBRv1 g'oyasi, soddalashtirilgan): bottleneck bandwidth (oxirgi 10 round'dagi eng katta delivery rate) va
   * RTprop (10 s ichidagi eng kichik RTT) ni o'lchaydi va cwnd ni BDP = BtlBw * RTprop atrofida ushlaydi.
   * Holatlar: startup (cwnd har ACK'da o'sadi, bandwidth 3 round ketma-ket 25% dan kam o'ssa to'xtaydi), drain (cwnd = BDP),
   * probe_bw (cwnd_gain 2, 8 bosqichli sikl: 1.25, 0.75, 1 x6). Yo'qotishga cwnd kamaytirib javob bermaydi.
   * O'quv modeli: pacing, probe_rtt va BBRv3 o'zgarishlari yo'q.
   */
  const bbr = (): CongestionControl => {
    let btlBw = 0, rtProp = Infinity, rtStamp = 0, mode = "startup", fullBw = 0, fullCnt = 0, round = 0, roundEnd = 0, cycle = 0, cycleStamp = 0, total = 0;
    const gains = [1.25, 0.75, 1, 1, 1, 1, 1, 1];
    const bwSamples: { round: number; bw: number }[] = [];
    const delivered: { t: number; d: number }[] = [];

    return {
      name: "bbr",
      init(c) {
        delivered.push({ t: c.sim.now, d: 0 });
      },
      onAck(c, acked, rtt) {
        const now = c.sim.now;
        // Yetkazilgan baytlar: kumulyativ ACK + SACK qilinganlar (teshik to'lganda sakrash bo'lmasin).
        total = c.deliveredTotal;
        delivered.push({ t: now, d: total });
        if (rtt !== undefined && (rtt <= rtProp || now - rtStamp > 10_000)) {
          rtProp = rtt;
          rtStamp = now;
        }
        const win = rtProp === Infinity ? c.srtt ?? 100 : rtProp;
        while (delivered.length > 2 && delivered[1].t <= now - win) delivered.shift();
        const dt = now - delivered[0].t;
        if (dt > 0) bwSamples.push({ round, bw: (total - delivered[0].d) / dt });
        if (c.sndUna >= roundEnd) {
          round++;
          roundEnd = c.sndMax;
          while (bwSamples.length && bwSamples[0].round < round - 10) bwSamples.shift();
          if (mode === "startup") {
            if (btlBw >= fullBw * 1.25) {
              fullBw = btlBw;
              fullCnt = 0;
            } else if (++fullCnt >= 3) mode = "drain";
          }
        }
        btlBw = bwSamples.reduce((m, x) => Math.max(m, x.bw), 0);
        const bdp = btlBw * rtProp;
        if (mode === "drain" && c.flightSize <= bdp) {
          mode = "probe_bw";
          cycle = 0;
          cycleStamp = now;
        }
        if (mode === "probe_bw" && now - cycleStamp > rtProp) {
          cycle = (cycle + 1) % gains.length;
          cycleStamp = now;
        }
        if (!(bdp > 0) || !isFinite(bdp)) c.cwnd += acked;
        else if (mode === "startup") {
          // BBRv1: startup'da cwnd har ACK'da o'sadi, lekin cwnd_gain * BDP (2.89) dan oshmaydi.
          if (c.cwnd < 2.89 * bdp || total < 10 * c.mss) c.cwnd += acked;
        }
        else if (mode === "drain") c.cwnd = Math.max(4 * c.mss, Math.round(bdp));
        else c.cwnd = Math.max(4 * c.mss, Math.min(c.cwnd + acked, Math.round(2 * gains[cycle] * bdp)));
        c.bbr = { mode, btlBw: +(btlBw * 8 / 1000).toFixed(3), rtProp, pacingGain: mode === "startup" ? 2.89 : mode === "drain" ? +(1 / 2.89).toFixed(3) : gains[cycle], round };
      },
      onLoss() {},
      onTimeout(c) {
        c.cwnd = 4 * c.mss;
      },
    };
  };

  type TcpOpts = {
    mss?: number;
    /** Qabul qiluvchi buferi (bayt), e'lon qilinadigan oyna shundan. */
    rcvBuf?: number;
    /** Algoritm nomi, obyekt yoki fabrika. Obyekt holati ulanishlar orasida umumiy bo'ladi:
     *  listen() da bir nechta ulanish uchun fabrika bering, masalan `cc: () => net.cc.bbr()`. */
    cc?: "reno" | "newreno" | "cubic" | "bbr" | CongestionControl | (() => CongestionControl);
    initialCwnd?: number;
    nagle?: boolean;
    delayedAck?: number | false;
    sack?: boolean;
    wscale?: number;
    minRto?: number;
    initialRto?: number;
    /** Qabul qiluvchi ilova ma'lumotni o'qish tezligi (bayt/s); berilmasa darhol o'qiydi. */
    readRate?: number;
    keepalive?: { idle: number; interval: number; count: number } | false;
    ecn?: boolean;
    timeWait?: number;
  };

  type TcpState = "CLOSED" | "LISTEN" | "SYN-SENT" | "SYN-RECEIVED" | "ESTABLISHED" | "FIN-WAIT-1" | "FIN-WAIT-2" | "CLOSING" | "TIME-WAIT" | "CLOSE-WAIT" | "LAST-ACK";

  class TcpStack {
    conns = new Map<string, TcpConn>();
    listeners = new Map<number, { opts: TcpOpts; onConn: (c: TcpConn) => void; backlog: number; pending: number; synDrops: number }>();
    private nextPort = 49152;
    constructor(public host: IpNode) {}
    listen(port: number, onConn: (c: TcpConn) => void = () => {}, opts: TcpOpts & { backlog?: number } = {}) {
      this.listeners.set(port, { opts, onConn, backlog: opts.backlog ?? 128, pending: 0, synDrops: 0 });
      return { close: () => this.listeners.delete(port), stats: () => this.listeners.get(port) };
    }
    connect(dst: string, dstPort: number, opts: TcpOpts & { srcPort?: number; isn?: number } = {}) {
      const srcPort = opts.srcPort ?? this.nextPort++;
      const c = new TcpConn(this, this.host.ownsIp(dst) ? dst : this.host.sourceFor(dst), srcPort, dst, dstPort, opts);
      this.conns.set(c.key, c);
      c.open(opts.isn ?? 0);
      return c;
    }
    input(pkt: IpPacket) {
      const s = pkt.data as TcpSegment;
      const key = `${pkt.dst}:${s.dstPort}|${pkt.src}:${s.srcPort}`;
      let c = this.conns.get(key);
      if (!c) {
        const l = this.listeners.get(s.dstPort);
        if (l && s.flags === "S") {
          if (l.pending >= l.backlog) {
            l.synDrops++;
            return;
          }
          c = new TcpConn(this, pkt.dst, s.dstPort, pkt.src, s.srcPort, l.opts);
          c.listener = l;
          l.pending++;
          this.conns.set(key, c);
        } else {
          if (!s.flags.includes("R")) this.rst(pkt, s);
          return;
        }
      }
      c.segment(s, pkt);
    }
    icmp(pkt: IpPacket) {
      const o = (pkt.data as { original: { src: string; dst: string; data: TcpSegment } }).original;
      const c = this.conns.get(`${o.src}:${o.data.srcPort}|${o.dst}:${o.data.dstPort}`);
      c?.onIcmp(pkt.data as { type: string; code?: string; mtu?: number });
    }
    rst(pkt: IpPacket, s: TcpSegment) {
      const seg: TcpSegment = s.flags.includes("A")
        ? { srcPort: s.dstPort, dstPort: s.srcPort, seq: s.ack, ack: 0, flags: "R", win: 0, len: 0 }
        : { srcPort: s.dstPort, dstPort: s.srcPort, seq: 0, ack: s.seq + s.len + (s.flags.includes("S") ? 1 : 0) + (s.flags.includes("F") ? 1 : 0), flags: "RA", win: 0, len: 0 };
      this.host.sendIp({ src: pkt.dst, dst: pkt.src, proto: "tcp", data: seg, size: 20 });
    }
  }

  /**
   * TCP ulanish (RFC 9293 + RFC 5681 + RFC 6298 + RFC 6675 soddalashtirilgan). Ma'lumot - bayt soni (mazmun emas):
   * write(n) n bayt yuboradi. Sequence raqamlar ISN dan (default 0, tcpdump'dagi relative seq kabi o'qiladi).
   */
  class TcpConn {
    sim: Sim;
    key: string;
    state: TcpState = "CLOSED";
    mss: number;
    cwnd: number;
    ssthresh = Infinity;
    cc: CongestionControl;
    // yuboruvchi
    iss = 0; sndUna = 0; sndNxt = 0; sndMax = 0; sndWnd = 65535; sndWl1 = 0; sndWl2 = 0;
    private sendBuf = 0; // yozilgan, lekin hali yuborilmagan bayt
    private finQueued = false; private finSent = false; private finSeq = -1;
    // qabul qiluvchi
    irs = 0; rcvNxt = 0;
    rcvBuf: number; rcvQueued = 0; delivered = 0;
    private ooo: [number, number][] = [];
    private peerWscale = 0; private myWscale = 0; private sackPermitted = false;
    // vaqt
    srtt?: number; rttvar?: number; rto: number; minRto: number;
    private rtoTimer?: number; private dackTimer?: number; private kaTimer?: number; private readTimer?: number; private twTimer?: number; private readFreeAt = 0;
    private timed?: { seq: number; at: number };
    backoff = 0;
    dupAcks = 0; inRecovery = false; private recover = 0;
    private sacked: [number, number][] = [];
    private pendingAcks = 0;
    // ECN (RFC 3168): ecnOk - SYN almashinuvida kelishilgan; ceEcho - qabul qiluvchi ECE yuboradi; cwrPending - yuboruvchi CWR yuborishi kerak.
    ecnOk = false; private ceEcho = false; private cwrPending = false; private ecnRecover = 0;
    // statistika
    stats = { segmentsSent: 0, segmentsRecv: 0, retransmits: 0, fastRetransmits: 0, timeouts: 0, bytesAcked: 0, dupAcks: 0, zeroWindowProbes: 0, ceReceived: 0, ecnReductions: 0 };
    trace: { t: number; cwnd: number; ssthresh: number; flight: number; srtt?: number; rto: number; acked: number; state: string }[] = [];
    deliveryRate = 0;
    /** BBR holati: mode, btlBw (Mbit/s), rtProp (ms), pacingGain, round. */
    bbr?: { mode: string; btlBw: number; rtProp: number; pacingGain: number; round: number };
    private retxd: [number, number][] = [];
    private lastOoo = -1;
    private lastAckTime = 0; private ackedSinceSample = 0;
    listener?: { pending: number; onConn: (c: TcpConn) => void };
    private onData: ((n: number) => void)[] = [];
    private onStateChange: ((s: TcpState) => void)[] = [];
    error?: string;
    nagle: boolean;
    delayedAck: number | false;
    constructor(public stack: TcpStack, public localIp: string, public localPort: number, public remoteIp: string, public remotePort: number, public opts: TcpOpts) {
      this.sim = stack.host.sim;
      this.key = `${localIp}:${localPort}|${remoteIp}:${remotePort}`;
      this.mss = opts.mss ?? 1460;
      this.cwnd = (opts.initialCwnd ?? 10) * this.mss; // RFC 6928 IW10
      this.rcvBuf = opts.rcvBuf ?? 65535;
      this.minRto = opts.minRto ?? 200; // Linux TCP_RTO_MIN; RFC 6298 tavsiyasi 1 s
      this.rto = opts.initialRto ?? 1000; // RFC 6298: 1 s
      const cc = opts.cc ?? "cubic";
      this.cc = typeof cc === "function" ? cc() : typeof cc === "object" ? cc : cc === "reno" ? reno(false) : cc === "newreno" ? reno(true) : cc === "bbr" ? bbr() : cubic();
      this.cc.init(this);
      this.nagle = opts.nagle ?? true;
      this.delayedAck = opts.delayedAck ?? 40;
      this.myWscale = opts.wscale ?? (this.rcvBuf > 65535 ? Math.min(14, Math.ceil(Math.log2(this.rcvBuf / 65535))) : 0);
    }
    get flightSize() {
      return this.sndMax - this.sndUna - (this.finSent && this.sndUna <= this.finSeq ? 1 : 0);
    }
    get rcvWnd() {
      return Math.max(0, this.rcvBuf - this.rcvQueued);
    }
    get usableWindow() {
      return Math.min(this.cwnd, this.sndWnd) - (this.sndNxt - this.sndUna);
    }
    /** Ilova yozgan, lekin hali yuborilmagan bayt. */
    get unsent() {
      return this.sendBuf;
    }
    on(ev: "data" | "state", fn: ((n: number) => void) | ((s: TcpState) => void)) {
      if (ev === "data") this.onData.push(fn as (n: number) => void);
      else this.onStateChange.push(fn as (s: TcpState) => void);
      return this;
    }
    private setState(s: TcpState) {
      if (this.sim.trace) this.sim.log(`${this.stack.host.name}:${this.localPort} ${this.state} -> ${s}`);
      this.state = s;
      for (const f of this.onStateChange) f(s);
    }
    private emit(seg: Omit<TcpSegment, "srcPort" | "dstPort" | "win"> & { win?: number }, retransmit = false) {
      const full: TcpSegment = { srcPort: this.localPort, dstPort: this.remotePort, win: seg.win ?? Math.min(0xffff, this.rcvWnd >> this.myWscale), ...seg };
      if (full.flags.includes("A") && this.sackPermitted && this.ooo.length) {
        // RFC 2018: birinchi blok eng oxirgi kelgan segmentni o'z ichiga olgan blok, keyin qolganlari (yuqoridan pastga).
        const first = this.ooo.find(([l, r]) => l <= this.lastOoo && r > this.lastOoo);
        const rest = this.ooo.filter((b) => b !== first).sort((a, b) => b[0] - a[0]);
        full.sack = (first ? [first, ...rest] : rest).slice(0, 3).map(([l, r]) => [l, r] as [number, number]);
      }
      if (full.flags.includes("A") && this.ceEcho && !full.flags.includes("S")) full.ece = true;
      if (full.len > 0 && this.cwrPending && !retransmit) {
        full.cwr = true;
        this.cwrPending = false;
      }
      this.stats.segmentsSent++;
      if (retransmit) this.stats.retransmits++;
      if (full.flags.includes("A")) {
        this.pendingAcks = 0;
        this.sim.cancel(this.dackTimer);
        this.dackTimer = undefined;
      }
      this.stack.host.sendIp({ src: this.localIp, dst: this.remoteIp, proto: "tcp", data: full, size: 20 + full.len + (full.mss ? 12 : 0), ecn: this.ecnOk && full.len > 0 && !retransmit });
    }
    /** Oxirgi SYN (yoki SYN-ACK) yuborilgan vaqt: handshake RTT namunasi uchun. */
    private synSentAt = 0;
    open(isn: number) {
      this.iss = isn;
      this.sndUna = isn;
      this.sndNxt = isn + 1;
      this.sndMax = this.sndNxt;
      this.setState("SYN-SENT");
      this.sendSyn(false);
    }
    private sendSyn(ack: boolean) {
      // RFC 3168 6.1.1: ECN-setup SYN da ECE va CWR, SYN-ACK da faqat ECE.
      const ecnSyn = ack ? this.ecnOk : !!this.opts.ecn;
      this.synSentAt = this.sim.now;
      this.emit({ seq: this.iss, ack: ack ? this.rcvNxt : 0, flags: ack ? "SA" : "S", len: 0, mss: this.mss, wscale: this.myWscale, sackOk: this.opts.sack !== false, win: Math.min(0xffff, this.rcvBuf), ece: ecnSyn || undefined, cwr: (!ack && ecnSyn) || undefined });
      this.armRto();
    }
    /** n bayt yozish (ilova). */
    write(n: number) {
      if (!["ESTABLISHED", "CLOSE-WAIT", "SYN-SENT", "SYN-RECEIVED"].includes(this.state)) throw new Error(`write: ulanish holati ${this.state}`);
      this.sendBuf += n;
      this.sim.after(0, () => this.pump());
      return this;
    }
    /** Yozish tugadi: barcha ma'lumotdan keyin FIN. */
    end() {
      this.finQueued = true;
      this.sim.after(0, () => this.pump());
      return this;
    }
    /** Darhol uzish (RST). */
    reset() {
      this.emit({ seq: this.sndNxt, ack: 0, flags: "R", len: 0 });
      this.close("reset");
    }
    private close(reason?: string) {
      if (reason) this.error = reason;
      for (const t of [this.rtoTimer, this.dackTimer, this.kaTimer, this.readTimer, this.twTimer]) this.sim.cancel(t);
      // Yarim ochiq ulanish qanday yopilmasin (RST yoki timeout), backlog'dagi joyi bo'shaydi.
      if (this.listener && this.state === "SYN-RECEIVED") this.listener.pending--;
      this.setState("CLOSED");
      this.stack.conns.delete(this.key);
    }
    private pump() {
      // FIN yuborilgan holatlarda ham: RTO'dan keyin ma'lumot va FIN qayta yuboriladi.
      if (!["ESTABLISHED", "CLOSE-WAIT", "FIN-WAIT-1", "CLOSING", "LAST-ACK"].includes(this.state)) return;
      for (;;) {
        const inFlight = this.sackRecovery ? this.pipe() : this.sndNxt - this.sndUna;
        const can = Math.min(this.cwnd - inFlight, this.sndWnd - (this.sndNxt - this.sndUna));
        if (this.sendBuf > 0 && this.sndNxt < this.sndMax) {
          // RTO'dan keyin qayta yuborishda qabul qiluvchida bor (SACK qilingan) qismlar o'tkazib yuboriladi.
          const blk = this.sacked.find(([l, r]) => l <= this.sndNxt && r > this.sndNxt);
          if (blk) {
            const skip = Math.min(blk[1], this.sndMax) - this.sndNxt;
            this.sndNxt += skip;
            this.sendBuf -= skip;
            continue;
          }
        }
        if (this.sendBuf > 0 && can > 0) {
          const nextSack = this.sndNxt < this.sndMax ? this.sacked.find(([l]) => l > this.sndNxt)?.[0] : undefined;
          const len = Math.min(this.mss, this.sendBuf, can, nextSack !== undefined ? nextSack - this.sndNxt : Infinity);
          // Nagle (RFC 896): to'liq bo'lmagan segment, tasdiqlanmagan ma'lumot bor bo'lsa kutadi.
          if (len < this.mss && this.nagle && inFlight > 0 && len === this.sendBuf) break;
          // Sender SWS avoidance: oyna kichik bo'lsa va ko'p ma'lumot bor bo'lsa kutadi.
          if (len < this.mss && len < this.sendBuf && can < this.mss && inFlight > 0) break;
          this.sendBuf -= len;
          const seq = this.sndNxt;
          this.sndNxt += len;
          // RTO'dan keyin qayta yuborilayotgan eski ma'lumot: retransmit, RTT o'lchanmaydi (Karn algoritmi).
          const resend = seq < this.sndMax;
          this.sndMax = Math.max(this.sndMax, this.sndNxt);
          if (!this.timed && !resend) this.timed = { seq: seq + len, at: this.sim.now };
          this.emit({ seq, ack: this.rcvNxt, flags: this.sendBuf === 0 ? "PA" : "A", len }, resend);
          this.armRto(false);
          continue;
        }
        if (this.sendBuf > 0 && this.sndWnd === 0 && inFlight === 0) this.armRto(false); // persist timer o'rnida
        break;
      }
      if (this.finQueued && !this.finSent && this.sendBuf === 0) {
        this.finSent = true;
        this.finSeq = this.sndNxt;
        this.emit({ seq: this.sndNxt, ack: this.rcvNxt, flags: "FA", len: 0 });
        this.sndNxt += 1;
        this.sndMax = Math.max(this.sndMax, this.sndNxt);
        if (this.state === "ESTABLISHED") this.setState("FIN-WAIT-1");
        else if (this.state === "CLOSE-WAIT") this.setState("LAST-ACK");
        this.armRto(false);
      }
    }
    private armRto(restart = true) {
      if (!restart && this.rtoTimer !== undefined) return;
      this.sim.cancel(this.rtoTimer);
      this.rtoTimer = this.sim.after(this.rto, () => this.onRto());
    }
    private onRto() {
      this.rtoTimer = undefined;
      if (this.state === "CLOSED" || this.state === "TIME-WAIT") return;
      if (this.state === "SYN-SENT" || this.state === "SYN-RECEIVED") {
        if (++this.backoff > 6) return this.close("ETIMEDOUT");
        this.rto = Math.min(this.rto * 2, 60_000);
        this.stats.timeouts++;
        this.stats.retransmits++;
        this.sendSyn(this.state === "SYN-RECEIVED");
        return;
      }
      if (this.sndUna === this.sndMax && this.sendBuf > 0 && this.sndWnd === 0) {
        // Zero window probe: 1 bayt.
        this.stats.zeroWindowProbes++;
        this.emit({ seq: this.sndUna, ack: this.rcvNxt, flags: "A", len: 0 });
        this.rto = Math.min(this.rto * 2, 60_000);
        this.armRto();
        return;
      }
      if (this.sndUna === this.sndMax) return;
      if (++this.backoff > 15) return this.close("ETIMEDOUT");
      this.stats.timeouts++;
      this.cc.onTimeout(this);
      this.inRecovery = false;
      this.dupAcks = 0;
      this.timed = undefined; // Karn: qayta yuborilgan segmentdan RTT o'lchanmaydi
      this.rto = Math.min(this.rto * 2, 60_000); // exponential backoff
      // Go-back-N: tasdiqlanmagan hamma narsani qaytadan yuborish uchun sndNxt orqaga.
      const pending = this.sndNxt - this.sndUna - (this.finSent && this.finSeq >= this.sndUna ? 1 : 0);
      this.sendBuf += Math.max(0, pending);
      if (this.finSent && this.finSeq >= this.sndUna) {
        this.finSent = false;
        this.finQueued = true; // holat o'zgarmaydi: FIN-WAIT-1/CLOSING/LAST-ACK da qolib, FIN qayta yuboriladi
      }
      this.sndNxt = this.sndUna;
      this.retxd = [];
      this.record(0);
      this.retransmitting = true;
      this.pump();
      this.retransmitting = false;
      this.armRto();
    }
    private retransmitting = false;
    private updateRtt(sample: number) {
      // RFC 6298 2.2-2.3
      if (this.srtt === undefined) {
        this.srtt = sample;
        this.rttvar = sample / 2;
      } else {
        this.rttvar = 0.75 * this.rttvar! + 0.25 * Math.abs(this.srtt - sample);
        this.srtt = 0.875 * this.srtt + 0.125 * sample;
      }
      this.rto = Math.min(60_000, Math.max(this.minRto, this.srtt + Math.max(1, 4 * this.rttvar!)));
    }
    private record(acked: number) {
      this.trace.push({ t: this.sim.now, cwnd: this.cwnd, ssthresh: this.ssthresh, flight: this.flightSize, srtt: this.srtt, rto: this.rto, acked, state: this.inRecovery ? "recovery" : this.cwnd < this.ssthresh ? "slow-start" : "avoidance" });
    }
    onIcmp(d: { type: string; code?: string; mtu?: number }) {
      if (d.type === "unreachable" && d.code === "frag-needed" && d.mtu) {
        this.mss = Math.min(this.mss, d.mtu - 40);
        if (this.sim.trace) this.sim.log(`${this.stack.host.name}: PMTU ${d.mtu}, MSS -> ${this.mss}`);
        this.sim.cancel(this.rtoTimer);
        this.rtoTimer = undefined;
        this.onRto();
      } else if (d.type === "unreachable" && this.state === "SYN-SENT") this.close("EHOSTUNREACH");
    }
    segment(s: TcpSegment, pkt: IpPacket) {
      this.stats.segmentsRecv++;
      this.armKeepalive();
      if (s.flags.includes("R")) {
        if (this.state === "SYN-SENT") return this.close("ECONNREFUSED");
        return this.close("ECONNRESET");
      }
      if (this.state === "CLOSED" && s.flags === "S") {
        // passiv ochilish
        this.irs = s.seq;
        this.rcvNxt = s.seq + 1;
        this.applySynOptions(s);
        this.ecnOk = !!this.opts.ecn && !!s.ece && !!s.cwr;
        this.iss = (this.opts as { isn?: number }).isn ?? 0;
        this.sndUna = this.iss;
        this.sndNxt = this.iss + 1;
        this.sndMax = this.sndNxt;
        this.setState("SYN-RECEIVED");
        this.sendSyn(true);
        return;
      }
      if (this.state === "SYN-SENT") {
        if (s.flags.includes("S") && s.flags.includes("A") && s.ack === this.iss + 1) {
          this.irs = s.seq;
          this.rcvNxt = s.seq + 1;
          this.sndUna = s.ack;
          this.applySynOptions(s);
          this.ecnOk = !!this.opts.ecn && !!s.ece && !s.cwr;
          this.sndWnd = s.win;
          this.sim.cancel(this.rtoTimer);
          this.rtoTimer = undefined;
          if (this.backoff === 0) this.updateRtt(this.sim.now - this.synSentAt);
          else if (this.rto > 3000) this.cwnd = this.mss; // RFC 6298 5.7: SYN qayta yuborilgan bo'lsa IW = 1
          this.backoff = 0;
          this.rto = this.srtt !== undefined ? this.rto : Math.max(this.minRto, 1000);
          this.setState("ESTABLISHED");
          this.emit({ seq: this.sndNxt, ack: this.rcvNxt, flags: "A", len: 0 });
          this.pump();
        }
        return;
      }
      if (this.state === "SYN-RECEIVED") {
        if (s.flags.includes("A") && s.ack === this.iss + 1) {
          this.sndUna = s.ack;
          this.sndWnd = s.win << this.peerWscale;
          this.sim.cancel(this.rtoTimer);
          this.rtoTimer = undefined;
          this.backoff = 0;
          this.setState("ESTABLISHED");
          if (this.listener) {
            this.listener.pending--;
            this.listener.onConn(this);
          }
        } else if (s.flags === "S") {
          this.sendSyn(true);
          return;
        } else return;
      }
      // ECN qabul qiluvchi (RFC 3168 6.1.3): CWR kelsa ECE to'xtaydi, CE kelsa ECE boshlanadi.
      if (this.ecnOk && s.cwr) this.ceEcho = false;
      if (this.ecnOk && pkt.ce === true && s.len > 0) {
        this.stats.ceReceived++;
        this.ceEcho = true;
      }
      // ACK ishlov berish
      if (s.flags.includes("A")) this.processAck(s, pkt);
      if (this.state === "CLOSED") return;
      // Ma'lumot
      if (s.len > 0 || s.flags.includes("F")) this.processData(s);
      // Qabul qilinmaydigan segment (seq < RCV.NXT), masalan keepalive probe: ACK bilan javob (RFC 9293 3.10.7.4, RFC 1122 4.2.3.6).
      else if (s.len === 0 && s.seq < this.rcvNxt && s.flags === "A") this.emit({ seq: this.sndNxt, ack: this.rcvNxt, flags: "A", len: 0 });
      if (s.len === 0 && s.flags === "A" && this.rcvWnd === 0) this.emit({ seq: this.sndNxt, ack: this.rcvNxt, flags: "A", len: 0 });
    }
    private applySynOptions(s: TcpSegment) {
      if (s.mss) this.mss = Math.min(this.mss, s.mss);
      if (s.wscale !== undefined && this.opts.wscale !== 0) this.peerWscale = s.wscale;
      else this.myWscale = 0;
      this.sackPermitted = !!s.sackOk && this.opts.sack !== false;
      this.cwnd = (this.opts.initialCwnd ?? 10) * this.mss;
    }
    private processAck(s: TcpSegment, pkt: IpPacket) {
      const ack = s.ack;
      if (ack > this.sndMax) return;
      // ECN yuboruvchi (RFC 3168 6.1.2): ECE uchun bir oynada (RTT) bir marta kamaytirish, keyin CWR.
      if (s.ece && this.ecnOk && !this.inRecovery && ack > this.ecnRecover) {
        this.stats.ecnReductions++;
        this.cc.onEcn?.(this);
        this.ecnRecover = this.sndMax;
        this.cwrPending = true;
      }
      if (s.sack) this.mergeSack(s.sack);
      const win = s.win << this.peerWscale;
      if (ack > this.sndUna) {
        const acked = ack - this.sndUna;
        this.sndUna = ack;
        if (this.sndNxt < this.sndUna) {
          // RTO'dan keyin (go-back-N) qayta navbatga qo'yilgan, lekin endi tasdiqlangan baytlar qayta yuborilmaydi.
          let skip = this.sndUna - this.sndNxt;
          if (this.finQueued && !this.finSent && this.finSeq >= this.sndNxt && this.finSeq < ack) {
            skip -= 1; // eski FIN ham tasdiqlangan: uni qayta yuborish shart emas
            this.finSent = true;
          }
          this.sendBuf = Math.max(0, this.sendBuf - skip);
          this.sndNxt = this.sndUna;
        }
        this.sndWnd = win;
        this.stats.bytesAcked += acked;
        this.backoff = 0;
        let rttSample: number | undefined;
        if (this.timed && ack >= this.timed.seq) {
          rttSample = this.sim.now - this.timed.at;
          this.updateRtt(rttSample);
          this.timed = undefined;
        }
        // Delivery rate (BBR uchun): oxirgi ACK'dan beri tasdiqlangan bayt / vaqt.
        this.ackedSinceSample += acked;
        const dt = this.sim.now - this.lastAckTime;
        if (dt > 0) {
          this.deliveryRate = this.ackedSinceSample / dt;
          this.ackedSinceSample = 0;
          this.lastAckTime = this.sim.now;
        }
        this.sacked = this.sacked.filter(([, r]) => r > ack);
        if (this.inRecovery) {
          if (ack >= this.recover) {
            this.inRecovery = false;
            this.dupAcks = 0;
            this.retxd = [];
            this.cc.onRecoveryExit?.(this);
          } else if (this.sackRecovery) {
            this.retxd = this.retxd.filter(([, r]) => r > ack);
            this.sackRetransmit();
          } else if (this.cc.name !== "reno") {
            // NewReno partial ACK (RFC 6582): navbatdagi teshikni darhol qayta yuborish.
            this.retransmitHole();
            if (this.cc.name === "newreno") this.cwnd = Math.max(this.mss, this.cwnd - acked + this.mss);
          } else {
            this.inRecovery = false;
            this.cc.onRecoveryExit?.(this);
          }
        } else this.dupAcks = 0;
        // Linux tcp_is_cwnd_limited: slow start'da cwnd < 2 * flight, aks holda flight cwnd ga yetgan bo'lsa o'sadi.
        // Ilova yoki qabul oynasi cheklayotganda cwnd behuda o'smaydi (RFC 7661 g'oyasi).
        const prevFlight = this.sndMax - (this.sndUna - acked);
        const limited = this.cwnd < this.ssthresh ? this.cwnd < 2 * prevFlight : prevFlight + this.mss >= this.cwnd;
        if (limited || this.inRecovery || this.cc.name === "bbr") this.cc.onAck(this, acked, rttSample);
        this.record(acked);
        if (this.sndUna === this.sndMax) {
          this.sim.cancel(this.rtoTimer);
          this.rtoTimer = undefined;
        } else this.armRto();
        if (this.finSent && ack > this.finSeq) {
          if (this.state === "FIN-WAIT-1") this.setState("FIN-WAIT-2");
          else if (this.state === "CLOSING") this.enterTimeWait();
          else if (this.state === "LAST-ACK") return this.close();
        }
      } else if (ack === this.sndUna && this.sndMax > this.sndUna && s.len === 0 && !s.flags.includes("F") && !s.flags.includes("S") && win === this.sndWnd) {
        this.dupAcks++;
        this.stats.dupAcks++;
        if (this.dupAcks === 3 && !this.inRecovery) {
          this.stats.fastRetransmits++;
          this.cc.onLoss(this);
          this.inRecovery = true;
          this.recover = this.sndMax;
          this.timed = undefined;
          this.retxd = [];
          if (this.sackRecovery) {
            // RFC 6675: SACK bilan cwnd = ssthresh, "pipe" cwnd dan kichik bo'lguncha teshiklar qayta yuboriladi.
            this.cwnd = Math.min(this.cwnd, this.ssthresh);
            this.sackRetransmit();
          } else this.retransmitHole();
          this.record(0);
        } else if (this.sackRecovery) {
          this.sackRetransmit();
        } else if (this.inRecovery && (this.cc.name === "reno" || this.cc.name === "newreno")) {
          this.cwnd += this.mss; // fast recovery: har dup ACK tarmoqdan bitta segment chiqqanini bildiradi
        }
      } else if (ack === this.sndUna) this.sndWnd = win;
      this.pump();
    }
    private mergeSack(blocks: [number, number][]) {
      const all = [...this.sacked, ...blocks].sort((a, b) => a[0] - b[0]);
      const out: [number, number][] = [];
      for (const b of all) {
        const last = out[out.length - 1];
        if (last && b[0] <= last[1]) last[1] = Math.max(last[1], b[1]);
        else out.push([b[0], b[1]]);
      }
      this.sacked = out;
    }
    /** Qabul qiluvchiga yetgani ma'lum baytlar: kumulyativ tasdiqlangan + SACK qilingan. */
    get deliveredTotal() {
      return this.sndUna - this.iss - 1 + this.sacked.reduce((n, [l, r]) => n + Math.max(0, r - Math.max(l, this.sndUna)), 0);
    }
    /** SACK bilan tiklanish rejimi (RFC 6675). */
    get sackRecovery() {
      return this.inRecovery && this.sackPermitted;
    }
    /** RFC 6675 "pipe" ning soddalashtirilgani: eng yuqori SACK'dan keyingi yo'ldagi baytlar + qayta yuborilgan teshiklar. */
    pipe() {
      const high = this.sacked.reduce((m, [, r]) => Math.max(m, r), this.sndUna);
      const retx = this.retxd.reduce((n, [l, r]) => n + Math.max(0, r - Math.max(l, this.sndUna)), 0);
      return Math.max(0, this.sndNxt - Math.max(high, this.sndUna)) + retx;
    }
    private sackRetransmit() {
      const high = this.sacked.reduce((m, [, r]) => Math.max(m, r), this.sndUna);
      let seq = this.sndUna;
      while (this.pipe() < this.cwnd && seq < high) {
        const inSack = this.sacked.find(([l, r]) => l <= seq && r > seq);
        if (inSack) {
          seq = inSack[1];
          continue;
        }
        const done = this.retxd.find(([l, r]) => l <= seq && r > seq);
        if (done) {
          seq = done[1];
          continue;
        }
        const end = Math.min(high, this.sacked.find(([l]) => l > seq)?.[0] ?? high, this.retxd.find(([l]) => l > seq)?.[0] ?? high);
        const len = Math.min(this.mss, end - seq);
        if (len <= 0) break;
        this.emit({ seq, ack: this.rcvNxt, flags: "A", len }, true);
        this.retxd.push([seq, seq + len]);
        seq += len;
      }
      this.armRto();
    }
    private retransmitHole() {
      // SACK bo'lsa birinchi tasdiqlanmagan teshik, aks holda sndUna dan bitta segment.
      let seq = this.sndUna;
      for (const [l, r] of this.sacked) if (l <= seq && r > seq) seq = r;
      const end = this.sacked.find(([l]) => l > seq)?.[0] ?? this.sndMax;
      const len = Math.min(this.mss, end - seq, this.sndMax - seq - (this.finSent && this.finSeq >= seq ? 1 : 0));
      if (len > 0) this.emit({ seq, ack: this.rcvNxt, flags: "A", len }, true);
      this.armRto();
    }
    private processData(s: TcpSegment) {
      let len = s.len;
      let seq = s.seq;
      if (seq + len <= this.rcvNxt && !s.flags.includes("F")) {
        // eski (dublikat) segment: darhol ACK
        this.emit({ seq: this.sndNxt, ack: this.rcvNxt, flags: "A", len: 0 });
        return;
      }
      if (seq < this.rcvNxt) {
        len -= this.rcvNxt - seq;
        seq = this.rcvNxt;
      }
      if (seq > this.rcvNxt) {
        // tartibsiz: saqlab, darhol dup ACK (RFC 5681 4.2)
        if (len > 0 && seq + len - this.rcvNxt <= this.rcvWnd + 1) this.addOoo(seq, seq + len);
        this.emit({ seq: this.sndNxt, ack: this.rcvNxt, flags: "A", len: 0 });
        return;
      }
      const fits = Math.min(len, this.rcvWnd);
      const startNxt = this.rcvNxt;
      this.rcvNxt += fits;
      this.rcvQueued += fits;
      // tartibsiz bo'laklar endi ulanishi mumkin
      let filledGap = false;
      for (;;) {
        const i = this.ooo.findIndex(([l]) => l <= this.rcvNxt);
        if (i < 0) break;
        const [, r] = this.ooo[i];
        this.ooo.splice(i, 1);
        if (r > this.rcvNxt) {
          this.rcvQueued += r - this.rcvNxt;
          this.rcvNxt = r;
          filledGap = true;
        }
      }
      // Ilovaga o'qish uchun: shu segment va unga ulangan tartibsiz bo'laklar.
      if (this.rcvNxt > startNxt) this.scheduleRead(this.rcvNxt - startNxt);
      const fin = s.flags.includes("F") && fits === len;
      if (fin) {
        this.rcvNxt += 1;
        if (this.state === "ESTABLISHED") this.setState("CLOSE-WAIT");
        else if (this.state === "FIN-WAIT-1") this.setState("CLOSING");
        else if (this.state === "FIN-WAIT-2") this.enterTimeWait();
        this.emit({ seq: this.sndNxt, ack: this.rcvNxt, flags: "A", len: 0 });
        return;
      }
      this.pendingAcks++;
      // Delayed ACK (RFC 9293 3.8.6.3, RFC 5681 4.2): har ikkinchi to'liq segmentga yoki taymer bo'yicha.
      if (this.delayedAck === false || this.pendingAcks >= 2 || filledGap || this.ooo.length) this.emit({ seq: this.sndNxt, ack: this.rcvNxt, flags: "A", len: 0 });
      else if (this.dackTimer === undefined) this.dackTimer = this.sim.after(this.delayedAck, () => {
        this.dackTimer = undefined;
        if (this.pendingAcks) this.emit({ seq: this.sndNxt, ack: this.rcvNxt, flags: "A", len: 0 });
      });
    }
    private addOoo(l: number, r: number) {
      this.lastOoo = l;
      this.ooo.push([l, r]);
      this.ooo.sort((a, b) => a[0] - b[0]);
      const out: [number, number][] = [];
      for (const b of this.ooo) {
        const last = out[out.length - 1];
        if (last && b[0] <= last[1]) last[1] = Math.max(last[1], b[1]);
        else out.push([b[0], b[1]]);
      }
      // SACK: eng oxirgi qabul qilingan blok birinchi bo'lishi kerak; soddalik uchun tartib bo'yicha.
      this.ooo = out;
    }
    private scheduleRead(n: number) {
      const rate = this.opts.readRate;
      const finish = (k: number) => {
        const before = this.rcvWnd;
        this.rcvQueued -= k;
        this.delivered += k;
        for (const f of this.onData) f(k);
        // Oyna yopiq yoki juda kichik bo'lgan bo'lsa, ochilganini xabar qilish (window update).
        if (before < this.mss && this.rcvWnd >= this.mss && this.state !== "CLOSED") this.emit({ seq: this.sndNxt, ack: this.rcvNxt, flags: "A", len: 0 });
      };
      if (!rate) {
        finish(n);
        return;
      }
      // Ilova ketma-ket o'qiydi: navbatdagi o'qish oldingisi tugagach boshlanadi.
      this.readFreeAt = Math.max(this.sim.now, this.readFreeAt) + (n / rate) * 1000;
      this.sim.after(this.readFreeAt - this.sim.now, () => finish(n));
    }
    private enterTimeWait() {
      this.setState("TIME-WAIT");
      this.sim.cancel(this.rtoTimer);
      // Linux: TIME_WAIT 60 s (TCP_TIMEWAIT_LEN); RFC 9293: 2*MSL.
      this.twTimer = this.sim.after(this.opts.timeWait ?? 60_000, () => this.close());
    }
    private armKeepalive() {
      const ka = this.opts.keepalive;
      if (!ka) return;
      this.sim.cancel(this.kaTimer);
      let probes = 0;
      const probe = () => {
        if (this.state !== "ESTABLISHED") return;
        if (++probes > ka.count) return this.close("ETIMEDOUT");
        this.emit({ seq: this.sndUna - 1, ack: this.rcvNxt, flags: "A", len: 0 });
        this.kaTimer = this.sim.after(ka.interval, probe);
      };
      this.kaTimer = this.sim.after(ka.idle, probe);
    }
    /** Ulanish holati jadvali (ss -i ga o'xshash). */
    info() {
      return {
        state: this.state, cc: this.cc.name, mss: this.mss, cwnd: this.cwnd, cwndSegments: +(this.cwnd / this.mss).toFixed(2),
        ssthresh: this.ssthresh === Infinity ? "inf" : this.ssthresh, srtt: this.srtt === undefined ? undefined : +this.srtt.toFixed(3),
        rttvar: this.rttvar === undefined ? undefined : +this.rttvar.toFixed(3), rto: +this.rto.toFixed(3), sndUna: this.sndUna, sndNxt: this.sndNxt,
        sndWnd: this.sndWnd, rcvNxt: this.rcvNxt, rcvWnd: this.rcvWnd, unsent: this.sendBuf, ...this.stats,
      };
    }
  }

  return {
    // baytlar
    hex, toHex, hexdump, ascii, fromAscii, concat, Reader, Writer, checksum, crc32,
    // manzillar
    ipv4, ipv6, cidr, mac: { format: macFormat, parse: macParse },
    // protokollar
    ethernet, arp, icmp, udp, tcp, dns, tls, http2, pcap, dissect,
    // chiqish
    table, plot,
    // simulyator
    Sim, prng, cc: { reno: () => reno(false), newreno: () => reno(true), cubic, bbr },
    describe,
  };
})();
