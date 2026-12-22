# Dars yozish qoidalari (Kompyuter tarmoqlari kursi)

Bu fayl `/networking` kursidagi har bir darsni yozish uchun yagona standart. Format Clean Code, DSA va PostgreSQL kurslari bilan bir xil (`format: clean-code`): har dars bitta `.md` fayl, test va topshiriq frontmatter ichida. Tuzilma namunasi: `content/networking/lessons/001-tarmoq-nima.md` (frontmatter, bo'limlar va laboratoriya bloklari uchun).

## Fayl

- Yo'l: `content/networking/lessons/NNN-slug.md` (NNN - uch xonali raqam, slug - `course.yaml`dagi bilan bir xil).
- Frontmatter sxemasi: `src/lib/content/loaders/clean-code.ts` (`n`, `slug`, `title`, `summary`, `duration`, `sources`, `quiz`, `task`). `title` `course.yaml`dagi bilan aynan bir xil. `sources` dagi id'lar `course.yaml`dagi shu dars uchun berilganlar (kerak bo'lsa `sources.yaml`dagi boshqa id ham qo'shish mumkin).
- Tekshiruv (repo ildizida, ikkalasi ham xatosiz o'tishi shart):
  - `npx tsx scripts/validate.ts networking N M` - struktura, so'z soni, taqiqlangan tirelar, quiz formati, lug'at.
  - `node scripts/net-check.mjs content/networking/lessons/NNN-*.md` - har bir ` ```net run ` blokni brauzerdagi bilan bir xil muhitda (TypeScript + `net` kutubxonasi, 5 soniya chegarasi) ishga tushiradi va chiqishni keyingi ` ```text ` blok bilan solishtiradi; mashqda starter testdan yiqilishini va `task.solution` testlardan to'liq o'tishini tekshiradi. `--print` bilan har blok chiqishini ko'rsatadi: ` ```text ` blokni shu chiqishdan nusxalang, o'zingiz yozmang.
- Agent faqat o'z dars fayllarini va o'z lug'at faylini yozadi. `course.yaml`, `sources.yaml`, `src/lib/netlab/*`, skriptlar va boshqa darslarga tegmaydi. git, npm install va build ishga tushirmaydi. Yangi manba kerak bo'lsa, hisobotda so'raydi (id, sarlavha, muallif, yil, kind, tekshirilgan URL). Laboratoriyada kerakli imkoniyat yo'q yoki xato bo'lsa, uni aylanib o'tmang: hisobotda aniq yozing (nima kerak edi, qanday kod bilan qaytariladi).

## Til va uslub

- O'zbek tili, lotin yozuvi. Apostrof oddiy `'` (o', g', ma'no).
- Texnik terminlar inglizcha: packet, frame, header, payload, checksum, router, switch, link, latency, bandwidth, throughput, handshake, segment, window, congestion, retransmission, socket, resolver, record, stream, certificate. Birinchi uchraganda qisqa o'zbekcha izoh berish mumkin. Maydon, flag, parametr, sysctl, funksiya nomlari `inline code` ichida (`SYN`, `net.ipv4.tcp_rmem`, `TCP_NODELAY`).
- **Em-dash (—) va en-dash (–) taqiqlangan.** Faqat oddiy defis `-`. Oraliqlar ham defis bilan: "8-15 darslar". Validator tekshiradi.
- Emoji yo'q. Maqtov va bo'sh so'zlar yo'q. To'g'ridan-to'g'ri, aniq. "deylik", "taxminan", "xotiradan" so'zlari yo'q (taxminiy qiymat kerak bo'lsa "100 ms atrofida", "tartibi bo'yicha" deng).
- O'quvchi: HTTP API yozgan backend dasturchi (Node.js), fetch, timeout, ulanish puli, DNS nomini biladi, lekin tarmoqni tizimli o'rganmagan. Dasturlash asoslarini tushuntirmang. Tarmoqdagi har bir mexanizmni esa to'liq tushuntiring: nima, nega shunday loyihalangan, qanday ko'rinadi (laboratoriyada va real asbob chiqishida), qachon muammo beradi, nimani sozlash yoki monitoring qilish mumkin.
- Har yangi mexanizm uchun tartib: (1) real muammo yoki savol (production'da nima ko'rinadi: timeout, sekin so'rov, `ECONNRESET`, paket yo'qolishi), (2) mexanizmning o'zi va nega shunday, (3) laboratoriyada isbot (` ```net run ` blok va natijasi), (4) chegara holatlar va narxi, (5) amaliy xulosa: nimani o'lchash, qaysi asbob bilan, nimani sozlash.
- Avvalgi darslarda o'rgatilmagan tushunchaga tayanmang; kerak bo'lsa "(44-darsda batafsil)" deb havola bering va bir gap bilan izoh qo'shing. Havola raqami va mavzusi `course.yaml`ga mos bo'lsin.
- Misollar domeni: backend dasturchi duch keladigan vaziyatlar (API gateway, mikroservislar, ma'lumotlar bazasiga ulanish puli, GPS trekerlardan telemetriya, to'lov provayderiga so'rov, webhook, Kubernetes pod'lari, CDN orqali statik fayllar). Kompaniya nomi yo'q. foo/bar yo'q. "iQuariX" so'zi taqiqlangan. Ilova kodi kerak bo'lsa Node.js (`net`, `http`, `undici`/`fetch`, `dns`) oddiy ` ```ts ` blokda (ishga tushirilmaydi).
- Manzillar: hujjatlash uchun ajratilganlar - `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24` (RFC 5737), `2001:db8::/32` (RFC 3849), domenlar `example.com`, `example.net`, `example.org`. Ichki tarmoqlar uchun `10.0.0.0/8`, `192.168.0.0/16`. Haqiqiy kompaniya IP yoki domenlarini (8.8.8.8, 1.1.1.1 dan tashqari, ular ochiq resolver sifatida tilga olinishi mumkin) ishlatmang.

## Aniqlik va manbalar

- Birlamchi manbalar ustun: RFC'lar, Linux kernel hujjatlari va man sahifalari, Node.js hujjatlari. Kitoblar (Kurose-Ross, Fall-Stevens, UNP) fon uchun.
- RFC matni: `rfc-editor.org` va `ietf.org` bu konteynerning shell tarmog'ida (curl) yopiq. Avval mahalliy nusxani o'qing: Ubuntu `doc-rfc-*` va `manpages` paketlarini `apt-get download` + `dpkg-deb -x` bilan ochish mumkin (bu konteynerda dpkg `/usr/share/doc` va `/usr/share/man` ni o'rnatmaydi); kernel va loyiha hujjatlari `raw.githubusercontent.com` orqali olinadi. Nusxasi yo'q narsa uchun WebFetch: `https://www.rfc-editor.org/rfc/rfcNNNN.txt`. WebFetch byudjeti barcha agentlarga umumiy (soatiga 100). RFC bo'lim raqamini `note`da faqat matnni ko'rib tekshirgan bo'lsangiz yozing ("RFC 9293 3.10.7.4").
- Linux default qiymatlari (`tcp_rmem`, `tcp_syn_retries`, `somaxconn`, `tcp_fin_timeout`, TIME_WAIT 60 s, `tcp_keepalive_time` 7200 s) faqat `ip-sysctl` hujjati yoki kernel manba kodi bilan. Bu muhitda o'zingiz `sysctl <nom>` bilan ham ko'rishingiz mumkin, lekin konteyner kernel'i boshqa bo'lishi mumkinligini yodda tuting.
- Raqamlar (ms, Mbit/s, paket soni) faqat o'zingiz o'lchagan (laboratoriya yoki bu muhitdagi real asbob), hujjatda yozilgan, yoki aniq hisoblangan (BDP, serializatsiya vaqti) bo'lsa. Simulyator natijasini real tarmoq natijasi sifatida taqdim etmang: "modelda" deb ayting.
- Mualliflik huquqi: manbadan uzun iqtibos yo'q. Bitta manbadan ko'pi bilan bitta, 15 so'zdan qisqa iqtibos. RFC matnini ko'chirmang: o'z so'zingiz bilan tushuntiring (MUST/SHOULD kabi kalit so'zlarni aytish mumkin).

### Real asboblar chiqishi

Bu muhitda root huquqi bor va `tcpdump`, `tshark`, `dig`, `ip`, `ss`, `ping`, `traceroute`, `curl`, `openssl`, `nghttp`, `nc` o'rnatilgan. Tashqi Internet yopiq (proxy orqali faqat HTTPS bir nechta host'larga), shuning uchun real trafikni **lokal** yarating:

- loopback: `python3 -m http.server`, `nc -l`, `node` server va `curl` bilan;
- network namespace + veth (`ip netns add`, `ip link add veth0 type veth peer name veth1`), bridge, `ip route`, `ip rule`, `nft`, `iptables` - ARP, routing, NAT, MTU holatlari uchun. `tc netem` (sun'iy delay/loss) bu kernel'da **yo'q**: kechikish va yo'qolishni simulyatorda ko'rsating. `ethtool`, `mtr` o'rnatilgan.
- Ushlash: `tcpdump -i <if> -nn -XX` (hex) yoki `-w fayl.pcap`, keyin `tshark -r fayl.pcap -V`.
- Loopback'da checksum offload sababli TCP/UDP checksum "incorrect" ko'rinadi (yadro uni hisoblamaydi). Laboratoriyada checksum mavzusi bo'lsa, ushlashni veth ustida qiling va `ethtool -K <if> tx off` (natijani tekshiring) yoki checksum'ni `net.ipv4.encode`/`net.tcp.encode` bilan qayta hisoblab, matnda sababini tushuntiring.
- Real asbob chiqishi darsda oddiy ` ```text ` blokda (oldidan ` ```bash ` blokda buyruq) beriladi va u **haqiqatan shu muhitda olingan** bo'lishi shart. Tashqi xizmat (masalan `dig example.com` ning real javobi) kerak bo'lsa, uni lokal yarating (masalan Python'da kichik UDP DNS server yozib, yoki `net.dns.response` bilan yasalgan javobni tushuntirib) yoki chiqishni aniq "namuna" deb belgilang va hujjat bilan tekshiring. O'zgaruvchan qiymatlarni (vaqt, port, MAC) chiqishda qoldirish mumkin.
- Ushlangan hex'ni laboratoriyaga `net.hex(\`...\`)` bilan qo'ying: `tcpdump -XX` va `xxd` formatini u o'zi tushunadi.

## Tuzilma (majburiy `##` bo'limlar, shu tartibda)

1. `## Muammo` - production'da ko'rinadigan aniq vaziyat yoki savol. Mexanizmni bilmasdan nega hal qilib bo'lmasligi.
2. `## Asosiy g'oya` - mexanizmning o'zi, nega shunday loyihalangan. Kerak bo'lsa `###` kichik bo'limlar.
3. `## Chuqurroq: ...` - ichki tafsilotlar (header maydonlari, holat o'tishlari, algoritm qadamlari, konstantalar), chegara holatlar, versiyalar va implementatsiyalar orasidagi farqlar (RFC va Linux qanday qiladi), parametrlar.
4. `## Misol: ...` - laboratoriya: ` ```net run ` bloklar va ularning natijasi, har natija bo'yicha izoh. Shu bo'lim ichida (yoki undan keyin `### Mashq: ...`) bitta mashq: ` ```net run ` starter + ` ```net test ` testlar.
5. `## Qachon qo'llamaslik kerak` - mexanizm yoki sozlama zarar qiladigan holatlar, noto'g'ri tasavvurlar, trade-off'lar, alternativalar. (Mazmuni "keng tarqalgan noto'g'ri qarorlar" bo'lishi mumkin.)
6. `## Production'da` (tavsiya etiladi) - nimani o'lchash (qaysi asbob, qaysi maydon yoki hisoblagich: `ss -ti`, `nstat`, `/proc/net/snmp`, `tcpdump` filtri), qaysi signal muammo belgisi, nimani sozlash.
7. `## Xulosa` - 4-6 ta qisqa band.

- Matn hajmi: kamida 1100 so'z (kod bloklarisiz), maqsad 1500-2200. Og'ir mavzularda (TCP retransmission, congestion control, BGP, TLS handshake, QUIC) ko'proq.
- Prose ichida uchta backtick (` ``` `) yozmang, inline ham: validator kod bloklarini shu belgi bo'yicha ajratadi va bo'limlar yo'qolib qoladi. Blok turini aytish kerak bo'lsa `net run` blok deb yozing.
- Mermaid diagramma (` ```mermaid `): qatlamlar, topologiya, holat mashinasi, `sequenceDiagram` (handshake, resolve, TLS). Tugun matnida qavs yoki maxsus belgi bo'lsa qo'shtirnoqqa oling: `A["router (r1)"]`.
- Jadval: header maydonlari (offset, uzunlik, ma'no), parametrlar, taqqoslashlar.

## Laboratoriya (` ```net run `)

` ```net run ` - TypeScript kod; oldiga `net` kutubxonasi qo'shiladi (`src/lib/netlab/lib.ts`, har funksiyada izoh bor - API bo'yicha shubha bo'lsa o'sha faylni o'qing). Brauzerda Web Worker'da ishlaydi, chegara 5 soniya, `import`/`require`, `fetch`, Node global'lari (`Buffer`, `process`) yo'q. Haqiqiy tarmoqqa chiqish yo'q: hammasi baytlar va simulyator.

### Baytlar va protokollar

- `net.hex(s)` - hex matndan `Uint8Array`; oddiy hex, `xxd`, `tcpdump -xx/-XX`, Wireshark "hex dump" formatini qabul qiladi (offset va ASCII ustunlarini tashlaydi). `net.toHex(b, sep=" ")`, `net.hexdump(b)` (xxd uslubi), `net.ascii(b)`, `net.fromAscii(s)`, `net.concat(...b)`.
- `new net.Reader(bytes)` - `u8() u16() u24() u32() u64()` (big-endian, network byte order), `take(n)`, `rest()`, `skip(n)`, `peek()`, `ascii(n)`, `offset`, `remaining`, `eof`. `new net.Writer()` - `u8 u16 u24 u32 bytes ascii zeros setU16(offset, v)`, `toBytes()`, `length`.
- `net.checksum(...parts)` - RFC 1071 Internet checksum; `net.crc32(b)` - Ethernet FCS.
- Manzillar: `net.ipv4.parse("10.0.0.1")` -> son, `net.ipv4.format(n|bytes)`, `net.ipv4.bytes(s)`; `net.cidr("10.0.0.0/24")` -> `{ network, prefix, mask, broadcast, size, contains(ip), toString() }`; `net.ipv6.parse/format` (RFC 5952 qisqartirish); `net.mac.format/parse`.
- Protokollar (`decode` obyekt qaytaradi, `encode` baytlar):
  - `net.ethernet.decode/encode` (VLAN tag, padding, ixtiyoriy FCS), `net.arp.decode/encode`;
  - `net.ipv4.decode` (`checksumOk`, `flags.df/mf`, `payload`) va `encode` (checksum o'zi hisoblanadi), `net.ipv4.pseudoHeader`; `net.ipv6.decode/encode`; `net.icmp.decode/encode`;
  - `net.udp.decode/encode`, `net.tcp.decode(bytes, ip?)` (`flags` obyekt: `{SYN:true, ACK:true, ...}`; "SA" kabi satr alohida `flagString` maydonida, `options` - `mss wscale sackOk sack ts`, `checksumOk` ip berilsa) va `encode`, `net.tcp.flagString`;
  - `net.dns.query(name, type, { id, rd, edns, do })`, `net.dns.response({...})`, `net.dns.decode` (name compression, A/AAAA/NS/CNAME/PTR/MX/TXT/SOA/SRV/CAA/SVCB/HTTPS/OPT), `net.dns.encodeName/readName`, `net.dns.types`;
  - `net.tls` - record va handshake'lar, `clientHello/serverHello` (SNI, ALPN, supported_versions, key_share, GREASE), `version`;
  - `net.http2` - preface, frame'lar (`frame()`, SETTINGS, WINDOW_UPDATE, RST_STREAM, GOAWAY);
  - `net.pcap.parse(bytes)` - pcap fayl; `net.dissect(bytes, "ethernet" | "ip")` - Wireshark'ga o'xshash daraxt (matn).
- Chiqish: `net.table(rows, columns?)` - psql uslubidagi jadvalni **o'zi chop etadi** (`console.log` ichiga olmang); `net.plot({ nom: [[x, y], ...] }, { width, height, title })` - ASCII grafik, o'zi chop etadi. `Uint8Array` `console.log`/JSON'da `"<45 00 ...>"` ko'rinishida chiqadi.

### Simulyator

Deterministik discrete-event simulyator: vaqt millisekundlarda, `seed` bir xil bo'lsa natija har safar bir xil (tasodifiy loss ham).

```ts
const sim = new net.Sim({ seed: 1, trace: true });          // trace: har paket logga (sim.logs, console)
const a = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
const r = sim.router("r1");
const b = sim.host("server", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
sim.connect(a, r, { delay: 5, bandwidth: 100e6 }, { b: "10.0.0.1/24" });   // { a, b }: har uchdagi IP
sim.connect(r, b, { delay: 20, bandwidth: 10e6, queue: 30, loss: 0.01 }, { a: "10.0.1.1/24" });
sim.run({ until: 3000 });                                    // yoki sim.run() - navbat bo'shaguncha
```

- `LinkOpts`: `delay` (bir tomonga, ms, default 1), `bandwidth` (bit/s, default cheksiz), `loss` (0..1), `queue` (drop-tail, paket), `mtu` (default 1500), `drop(pkt, n, dir)` (aniq paketni tashlash: n - shu yo'nalishdagi tartib raqami, 1 dan), `ecnThreshold` (navbat shu uzunlikdan oshsa ECN-capable paketga CE qo'yiladi), `aqm: "codel"` yoki `{ kind: "codel", target, interval }` (RFC 8289 psevdokodi, ms, default 5 va 100; ECN-capable paket tashlanmaydi, CE belgilanadi). fq_codel yo'q. `sim.connect` `{ link, a, b }` qaytaradi (a, b - interfeyslar); `link.queueLength(dir)`, `link.queueBytes(dir)`; `link.stats[dir]` (dir 0: a -> b, 1: b -> a) - `sent delivered queueDrops aqmDrops ceMarks lost bytes maxQueue`; `link.up = false` - uzish.
- Tugunlar: `sim.host`, `sim.router` (forwarding), `sim.switch` (MAC learning, flooding, `macTable()`), `sim.nat(name, { publicIp })` (NAPT, `natTable()`), `sim.get(name)`.
- IP tugun: `addAddress`, `route(prefix, via, metric)`, `lookup(dst)` (longest prefix match), `routingTable()`, `sendIp({...})`, TTL kamayishi, ICMP time exceeded / unreachable / frag needed, ARP (switch orqali; so'rov 1 s oraliq bilan 3 marta, javob bo'lmasa navbat tashlanadi), `ping(dst, { id, seq, ttl, size, df }, cb)` (`cb({ rtt, from, type })`; bir vaqtda bir nechta ping bo'lsa har biriga alohida `seq` bering), `udpBind(port, handler)`, `udpSend(dst, port, data, { size })`, `icmpLog`, `dropped`, `forwarded`.
- TCP: `b.tcp.listen(port, onConn?, { backlog, ...TcpOpts })`, `const c = a.tcp.connect(ip, port, TcpOpts)`; `c.on("state", s => ...)`, `c.on("data", n => ...)`, `c.write(bayt)`, `c.end()`, `c.reset()`, `c.info()` (`ss -i` ga o'xshash: state, cc, cwnd, ssthresh, srtt, rto, bytesAcked, retransmits, fastRetransmits, timeouts...), `c.trace` (har ACK'da `t cwnd ssthresh flight srtt rto`), `c.stats`.
  - `TcpOpts`: `mss`, `rcvBuf`, `cc` (`"reno" | "newreno" | "cubic" | "bbr"` yoki o'z `{ name, init, onAck, onLoss, onTimeout, onRecoveryExit, onEcn }` obyektingiz - congestion control mashqlari uchun; obyekt holati shu opts bilan ochilgan hamma ulanishda umumiy, `listen()` da ko'p ulanish uchun fabrika bering: `cc: () => net.cc.bbr()`), `initialCwnd`, `nagle`, `delayedAck` (ms yoki false, default 40), `sack`, `wscale`, `minRto` (200), `initialRto` (1000), `readRate` (qabul qiluvchi ilova o'qish tezligi, bayt/s), `keepalive: { idle, interval, count }`, `ecn` (ikkala tomonda berilsa SYN da kelishiladi, `conn.ecnOk`; RFC 3168: qabul qiluvchi CE ko'rsa ACK'larda ECE yuboradi, CWR kelguncha; yuboruvchi bir oynada bir marta `cc.onEcn` chaqiradi va CWR yuboradi; `stats.ceReceived`, `stats.ecnReductions`), `timeWait` (default 60000).
  - Model: handshake, holatlar mashinasi (RFC 9293), Nagle, delayed ACK, SACK, window scaling, flow control va zero window probe, RTO (RFC 6298, Karn), fast retransmit/recovery (RFC 5681/6582/6675), CUBIC (RFC 9438), BBR (soddalashtirilgan BBRv1), TIME-WAIT, keepalive, PMTU. Bu **o'quv modeli**: Linux'ning har bir tafsilotini (pacing, TSO, RACK, tcp_slow_start_after_idle) qaytarmaydi. Darsda "modelda" deb ayting va real Linux farqini matnda tushuntiring.
- `sim.after(ms, fn)`, `sim.at(t, fn)`, `sim.cancel(id)`, `sim.now`, `sim.log(msg)`, `sim.random()`.

### Qoidalar

- Har blok mustaqil: kerakli hamma narsani o'zi yaratadi.
- Real ushlash uchun network namespace va interfeys nomlariga dars raqamini qo'shing (`l16c`, `l16s`, `v16a`): bir vaqtda boshqa darslar ham shu mashinada ishlaydi. Ishingiz tugagach o'zingiz yaratgan namespace, interfeys va fon jarayonlarini o'chiring (`ip netns del ...`, `kill <pid>`), boshqalarnikiga tegmang.
- Determinizm: `Math.random()`, `Date.now()` ishlatmang (`net.prng(seed)` yoki `sim.random()`). Simulyatorda `seed` bering.
- Hajm: blok 1-2 soniyadan tez ishlasin (brauzer chegarasi 5 s). Simulyatsiyada millionlab paket yaratmang: 10 Mbit/s va 5-10 s simulyatsiya yetarli. `trace: true` bilan juda uzun log chiqarmang (40 qatordan oshsa `sim.logs.slice(...)` bilan kerakli qismini chiqaring).
- Har natijaga keyingi ` ```text ` blok qo'ying (net-check `--print` dan nusxa). Juda uzun chiqishli blokdan keyin qo'ymaslik mumkin, lekin keyin matnda natijani tushuntirib bo'lmaydi: qisqa chiqishni afzal ko'ring.
- Har darsda kamida ikkita ` ```net run ` blok (bittasi mashq starteri bo'lishi mumkin). Laboratoriyaga sig'maydigan narsa (haqiqiy socket kodi, konfiguratsiya, real asbob chiqishi) - oddiy ` ```ts `, ` ```bash `, ` ```text `, ` ```ini ` blok.

### Mashq

- Har darsda bitta mashq (`## Misol` ichida yoki undan keyin `### Mashq: ...`):
  - ` ```net run ` - starter: tayyor ma'lumot (hex dump, topologiya) va o'quvchi to'ldiradigan funksiya(lar) (`function parseX(...) { // TODO }`). Starter xatosiz ishlashi, lekin kamida bitta testdan yiqilishi shart.
  - darhol keyin ` ```net test ` - testlar: o'quvchi kodi bilan bir muhitda ishlaydi, `check(nom, () => boolean)`:

    ```ts
    check("SYN segmentda MSS 1460", () => parseMss(syn) === 1460);
    check("checksum to'g'ri hisoblanadi", () => ipChecksum(hdr) === 0xb861);
    ```

    4-6 ta test, o'zbekcha aniq nom bilan. Kamida bitta test starter'dagi misoldan boshqa kirish ma'lumoti bilan (yodlab qo'yilgan javob o'tmasin). Testlar `net` kutubxonasidan etalon sifatida foydalanishi mumkin.
- `task` (frontmatter) - shu mashqning o'zi: `lang: ts` (ishga tushiriladigan til `net`, lekin task kodi `ts` sifatida ko'rsatiladi), `starter` - body'dagi mashq starter'i bilan aynan bir xil, `solution` - to'liq to'g'ri yechim (net-check uni testlar bilan tekshiradi), `solutionNotes` - markdown ro'yxat: g'oya, nega ishlaydi, nozik joylar. `checklist` - 3-6 ta band. `prompt` - masala sharti, nima yozish kerak, natija qanday tekshiriladi.

## Mashqlar (quiz)

- `quiz`: 5-7 savol. Yodlash emas, tushunish: "bu dump'da qaysi flag yoqilgan", "nega bu ulanish TIME_WAIT'da qoldi", "bu topologiyada paket qaysi yo'ldan ketadi", "throughput nega 3 Mbit/s dan oshmayapti", "qaysi sozlamani o'zgartirish kerak". Noto'g'ri variantlar ishonarli bo'lsin (keng tarqalgan noto'g'ri tasavvurlar). `answer` - 0 dan boshlanadigan indeks. **To'g'ri javob o'rnini aralashtiring** (0, 1, 2, 3 hammasi uchrasin, bitta darsda bir xil indeks ikki martadan ko'p takrorlanmasin). `explain` nega to'g'ri va nega boshqalari noto'g'ri ekanini aytadi.

## YAML ehtiyotkorligi

- `: ` yoki `#` bor, yoki `"`/`'`/`[`/`{`/`-`/`&`/`*`/`!`/`>`/`|`/`%`/`@`/`` ` `` bilan boshlanadigan qiymatlarni qo'shtirnoqqa oling. Kod va ko'p qatorli matn uchun `|` block scalar, bir xil chekinish bilan.
- Qo'shtirnoq ichida `"` bo'lsa `\"` qiling. Kod ichidagi template literal (`` ` ``) `|` block scalar ichida o'zgarishsiz qoladi.
- Frontmatter ichida tab yo'q (hex dump'lardagi tab'larni bo'shliqqa almashtiring), 2 yoki 4 bo'shliq chekinish (izchil).

## Atamalar lug'ati

Dars yangi texnik atamani tushuntirsa, uni lug'at fayliga qo'shing (fayl nomi topshiriqda beriladi, masalan `content/glossary/networking-m05.yaml`):

```yaml
- term: three-way handshake
  aliases: [3-way handshake, handshake]
  uz: "TCP ulanishini o'rnatish: mijoz SYN yuboradi, server SYN-ACK bilan javob beradi, mijoz ACK yuboradi. Shu jarayonda ikki tomon boshlang'ich sequence raqamlari va options'larni kelishadi."
  course: networking
  lesson: 40
```

- `term` va `aliases` - darslar matnida (prose'da, frontmatter va kodda emas) aynan shu ko'rinishda uchraydigan shakllar, o'zbekcha qo'shimchalar bilan ham topiladi. Atama o'z darsida (`lesson`) matnda albatta uchrashi kerak (validator tekshiradi).
- `uz` - 1-2 gap, oddiy matn. `lesson` - atama batafsil tushuntirilgan dars.
- Juda keng so'zlarni (network, data, server) qo'shmang. Takror taqiqlangan: avval `grep -ri "term: <atama>" content/glossary/networking-*` bilan tekshiring (boshqa kurslarda shu atama bo'lsa ham, `networking` uchun alohida yozuv mumkin).

## Hisobot (agent oxirida, qisqa)

- Yozilgan fayllar va har birining so'z soni.
- Har dars uchun `validate.ts` va `net-check.mjs` natijasi.
- Real asbob chiqishlari qaysi buyruq bilan olingani (qisqa).
- Ishonchsiz yoki tekshirib bo'lmagan faktlar.
- Laboratoriyadagi kamchilik yoki xato (bo'lsa).
- Qo'shilishi so'ralgan yangi manbalar (id, sarlavha, muallif, yil, kind, tekshirilgan URL).
