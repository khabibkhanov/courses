---
n: 100
slug: capstone
title: 'Capstone: GPS trekerlar uchun TCP server va sekin so''rovni paketdan tahlil qilish'
summary: 'Kursni birlashtiruvchi dars: GPS trekerlar uchun Node.js TCP server dizayni. Uzunlik prefiksli framing va to''liq bo''lmagan oxirini saqlovchi dekoder, write() natijasi va drain bilan backpressure (haqiqiy raqamlar: 4 MB kernel buferi, 64 KiB Node navbati), setNoDelay, setKeepAlive, setTimeout va ilova heartbeat''ining farqi, backlog va maxConnections. Haqiqiy server namespace''larda sinaladi va paketlari ushlanadi. So''ng sekin so''rovning uch sababi (oxirgi segment yo''qolishi va RTO, kichik qabul oynasi, Nagle bilan delayed ACK) simulyator trace''idan topiladi, mashqda esa diagnoz funksiyasi yoziladi. Har qaror oldingi darslarga bog''langan.'
duration: 75
sources:
- id: node-net
  note: net.createServer va server.listen (backlog standarti 511, maxConnections), socket.setTimeout ('timeout' ulanishni uzmaydi), socket.setKeepAlive (SO_KEEPALIVE va TCP_KEEPIDLE; interval/count argumentlari yangi versiyalarda), socket.setNoDelay, socket.write() natijasi va 'drain', server.close()
- id: rfc9293
  note: 'TCP bayt oqimi modeli: segmentlar chegarasi ilovaga ko''rinmaydi; qabul oynasi va zero window (flow control) bo''limlari, ulanishni yopish (FIN) tushunchalari'
- id: tcpdump-man
  note: -ttt, -nn, -r, -w bayroqlari va Flags harflari; haqiqiy ushlashlarni o'qish uchun
quiz:
- q: Treker uchta frame'ni bitta `write` bilan yubordi, server esa `data` hodisasida ba'zan bitta frame, ba'zan 2.5 frame oldi va `JSON.parse` xato berdi. Sabab va to'g'ri davo?
  options:
  - Treker xato yuborgan; trekerni yangilash kerak
  - 'TCP xabarlar chegarasini saqlamaydi, bayt oqimi beradi: server har ulanish uchun bufer saqlab, uzunlik prefiksi bo''yicha to''liq frame''larni ajratib olishi kerak'
  - '`data` hodisasi har `write` uchun bir marta chaqiriladi, xato Node''da; `setNoDelay(true)` qilish kerak'
  - Server `highWaterMark`ni oshirishi kerak, shunda bo'laklar katta bo'ladi
  answer: 1
  explain: 'TCP baytlar oqimi: yuboruvchining `write` chegaralari qabul tomonida saqlanmaydi (segmentatsiya, qayta yuborish, kernel buferi). Dekoder to''liq bo''lmagan oxirini saqlab, keyingi bo''lakni kutishi shart. `data` hodisasi `write` bilan mos tushmaydi. `setNoDelay` yuborish tezligiga ta''sir qiladi, framing''ga emas. `highWaterMark` bo''laklar o''lchamini kafolatlamaydi.'
- q: Server har trekerga 16 KiB lik bo'laklarni yozmoqda va `write()` ning natijasiga qaramaydi. Bir treker o'qishni to'xtatdi. Server xotirasi o'sa boshladi. Qaysi kod tuzatishi to'g'ri?
  options:
  - '`socket.setTimeout(0)`, chunki timeout xotirani to''ldiradi'
  - '`socket.setKeepAlive(true)`, chunki o''lik ulanishni yopadi va xotira bo''shaydi'
  - '`server.maxConnections` ni kamaytirish'
  - '`write()` `false` qaytarganda shu ulanishga yozishni to''xtatib, `''drain''` hodisasini kutish (yoki ulanishni yopish)'
  answer: 3
  explain: '`false` - ma''lumot foydalanuvchi xotirasidagi navbatga tushdi degani; yozishni davom ettirsangiz navbat cheksiz o''sadi. `drain` navbat bo''shaganini bildiradi. Keepalive uzoq vaqtdan keyin ishlaydi (standart idle 2 soat) va o''qimayotgan, lekin tirik ulanishni yopmaydi. `setTimeout(0)` timeout''ni o''chiradi. `maxConnections` ulanishlar sonini cheklaydi, bitta ulanishning navbatini emas.'
- q: Server `socket.setKeepAlive(true)` chaqiradi (`initialDelay`siz). Trekerlar NAT ortida, NAT bo'sh ulanishni 15 minutdan keyin unutadi. 20 minutdan keyin treker yuborgan nuqtalar yo'qolmoqda. Nega keepalive yordam bermadi va nima qilish kerak?
  options:
  - '`initialDelay` berilmasa tizim standarti ishlaydi (Linux''da 7200 s): birinchi probe NAT yozuvi o''chgandan keyin ketadi. `initialDelay`ni NAT timeout''idan ancha kichik qo''ying va trekerga ilova heartbeat''ini qo''shing'
  - Keepalive faqat UDP uchun ishlaydi
  - '`setTimeout` ni 20 minutga qo''yish kifoya: u probe yuboradi'
  - '`setNoDelay(true)` keepalive''ni tezlashtiradi'
  answer: 0
  explain: Node hujjatiga ko'ra `initialDelay` 0 bo'lsa standart (tizim) qiymati saqlanadi; Linux'da `tcp_keepalive_time` 7200 s. NAT 15 minutda unutadi, probe esa 2 soatdan keyin. Heartbeat NAT yozuvini ma'lumot paketi bilan yangilaydi. Keepalive TCP uchun. `setTimeout` faqat hodisa yuboradi, probe yubormaydi. `setNoDelay` Nagle'ga tegishli.
- q: Server tomonda ushlangan trace'da klient 100 baytlik segment yubordi (t=41), keyin ikkinchi 100 baytlik segmentni t=121 da yubordi. Oralig'ida server birinchisiga `ACK` yuborgan. Tarmoq bo'sh, yo'qolish yo'q. Nima sodir bo'lgan va qanday tuzatiladi?
  options:
  - 'Yo''qolish: ikkinchi segment RTO''dan keyin qayta yuborilgan'
  - Server qabul oynasini 0 qilgan, klient kutgan
  - 'Klientda Nagle yoqilgan: birinchi segment tasdiqlanmaguncha kichik ikkinchi segment kutgan, server esa `ACK`ni kechiktirgan (delayed ACK). Klientda `setNoDelay(true)` yoki yozishlarni birlashtirish kerak'
  - Router paketni navbatda ushlab turgan, bufer kattaligini oshirish kerak
  answer: 2
  explain: 'Belgilar: ikkita kichik segment, oralig''ida 80 ms, ikkinchisi `ACK` kelgan zahoti ketgan. Yo''qolishda bir xil `seq` takrorlanardi. Oyna 0 bo''lsa `win 0` ko''rinardi. Navbat kechikishi oldingi paketlarga ham ta''sir qilardi va `ACK`ga bog''liq bo''lmasdi.'
- q: Trace'da javobning oxirgi segmenti (`seq 13141`) 72 ms da yuborilgan, undan keyin yangi segment yo'q, klientdan takroriy `ACK` kelmagan va 352 ms da o'sha `seq` qayta yuborilgan. Nega fast retransmit ishlamadi?
  options:
  - Chunki SACK o'chirilgan edi
  - Chunki klient oynasi to'lgan edi
  - Chunki server Nagle'ni yoqqan edi
  - 'Chunki yo''qolgan segmentdan keyin boshqa segment yo''q: qabul qiluvchi takroriy ACK yubora olmadi, shuning uchun faqat RTO taymeri qayta yuborishni boshlaydi'
  answer: 3
  explain: Fast retransmit uchta takroriy `ACK` talab qiladi, ular esa yo'qolgan segmentdan keyin kelgan segmentlardan hosil bo'ladi. Oxirgi segment yo'qolsa, RTO kutiladi (tail loss). Oyna 0 bo'lsa `win 0` ko'rinardi. SACK bu holatda ham yordam bermaydi (tasdiqlanadigan keyingi segment yo'q). Nagle kichik segmentlarni kechiktiradi, to'liq o'lchamli segmentni emas.
- q: Server `socket.setTimeout(30000)` ni o'rnatdi va `'timeout'` hodisasiga `console.log` yozdi. Log to'lib ketdi, lekin fayl deskriptorlari soni kamaymayapti. Nega?
  options:
  - '`setTimeout` faqat `''timeout''` hodisasini yuboradi, ulanishni uzmaydi: handler ichida `socket.destroy()` yoki `end()` chaqirish kerak'
  - '`setTimeout` faqat chiquvchi ulanishlar uchun ishlaydi'
  - Fayl deskriptorlari faqat `server.close()` bilan bo'shaydi
  - 'Hodisa nom noto''g''ri: `''idle''` bo''lishi kerak'
  answer: 0
  explain: Node hujjatiga ko'ra idle timeout socket'da faqat `'timeout'` hodisasini chiqaradi, ulanish uzilmaydi; uzishni foydalanuvchi qiladi. Server ulanishlarini bu bilan chiqaradi va deskriptorlarni `destroy()` bo'shatadi. `server.close()` yangi ulanishlarni to'xtatadi, mavjudlarini yopmaydi. Hodisa nomi `'timeout'`.
task:
  title: Trace'dan sekinlik sababini topish
  prompt: |-
    `diagnose(recs)` funksiyasini yozing. `recs` - server tomonda ushlangan TCP trace (`Rec`: vaqt `t` ms, yo'nalish `dir` (`>` mijozdan serverga, `<` teskari), `flags`, `seq`, `ack`, `len`, `win`). Funksiya quyidagilardan birini qaytaradi:

    - `"loss"` - bir yo'nalishda ma'lumotli segment (`len > 0`) ikkinchi marta bir xil `seq` bilan ko'ringan;
    - `"small-window"` - `SYN` bo'lmagan biror segmentda e'lon qilingan oyna `win` MSS (1460) dan kichik (nol oyna ham);
    - `"nagle"` - bir tomonning ketma-ket ikkita kichik (`len < 1460`) ma'lumotli segmenti orasida 30 dan 200 ms gacha kutish bo'lgan va oralig'ida qarshi tomon birinchisini `ACK` qilgan (`ack >= seq + len`);
    - `"ok"` - qolgan holatlar.

    Tekshirish tartibi shu: avval yo'qolish, keyin oyna, keyin Nagle. `lab()` va `Rec`ni o'zgartirmang: testlar ularni boshqa parametrlar bilan chaqiradi.
  lang: ts
  starter: |
    type Rec = { t: number; dir: ">" | "<"; flags: string; seq: number; ack: number; len: number; win: number };
    type Scenario = { respond: number; writes: number[]; cli?: object; srv?: object; dropTail?: boolean };

    // Klient va server 40 ms RTT atrofidagi yo'l bilan ulangan. Server tomondagi link'ga "tcpdump" o'rnatilgan:
    // har paket o'tishda yozib qo'yiladi (drop funksiyasi shu yerda ham qaror qiladi).
    function lab(sc: Scenario): { recs: Rec[]; doneAt: number } {
      const recs: Rec[] = [];
      const sim = new net.Sim({ seed: 1 });
      const a = sim.host("client", { ip: "10.100.0.2/24", gateway: "10.100.0.1" });
      const r = sim.router("r1");
      const b = sim.host("server", { ip: "10.100.1.2/24", gateway: "10.100.1.1" });
      const lastSeq = 1 + sc.respond - (sc.respond % 1460 || 1460); // javobning oxirgi segmenti
      let dropped = false;
      const tap = (pkt: any) => {
        if (pkt.proto !== "tcp") return false;
        const s = pkt.data;
        recs.push({ t: +sim.now.toFixed(1), dir: pkt.src === "10.100.0.2" ? ">" : "<", flags: s.flags, seq: s.seq, ack: s.ack, len: s.len, win: s.win });
        // sc.dropTail: javobning oxirgi segmenti birinchi marta yo'qoladi
        return !!sc.dropTail && !dropped && s.len > 0 && s.seq === lastSeq && (dropped = true);
      };
      sim.connect(a, r, { delay: 1 }, { b: "10.100.0.1/24" });
      sim.connect(r, b, { delay: 19, bandwidth: 10e6, drop: tap }, { a: "10.100.1.1/24" });
      const total = sc.writes.reduce((x, y) => x + y, 0);
      let got = 0;
      b.tcp.listen(8000, (c) => c.on("data", (n) => { got += n; if (got === total) c.write(sc.respond); }), sc.srv);
      const c = a.tcp.connect("10.100.1.2", 8000, sc.cli);
      c.on("state", (s) => { if (s === "ESTABLISHED") sc.writes.forEach((w, i) => sim.after(i, () => c.write(w))); });
      let doneAt = -1, rcv = 0;
      c.on("data", (n) => { rcv += n; if (rcv === sc.respond) doneAt = +sim.now.toFixed(1); });
      sim.run({ until: 10000 });
      return { recs, doneAt };
    }

    type Verdict = "ok" | "loss" | "small-window" | "nagle";
    const MSS = 1460;

    // Trace'dan sekinlik sababini aniqlaydi.
    function diagnose(recs: Rec[]): Verdict {
      // TODO: 1) bir yo'nalishda ma'lumotli segment (len > 0) ikkinchi marta bir xil seq bilan -> "loss"
      //       2) SYN bo'lmagan segmentda win < MSS -> "small-window"
      //       3) bir tomonning ikkita kichik (len < MSS) segmenti orasida 30-200 ms kutish va oralig'ida
      //          qarshi tomon birinchisini ACK qilgan (ack >= seq + len) -> "nagle"
      return "ok";
    }

    const sample: [string, Scenario][] = [
      ["yo'qolish", { respond: 14600, writes: [200], dropTail: true }],
      ["kichik oyna", { respond: 30000, writes: [200], cli: { rcvBuf: 2920, readRate: 30000 } }],
      ["ikki kichik yozish", { respond: 3000, writes: [100, 100] }],
    ];
    for (const [name, sc] of sample) console.log(name.padEnd(20), diagnose(lab(sc).recs));
  solution: |
    type Rec = { t: number; dir: ">" | "<"; flags: string; seq: number; ack: number; len: number; win: number };
    type Scenario = { respond: number; writes: number[]; cli?: object; srv?: object; dropTail?: boolean };

    // Klient va server 40 ms RTT atrofidagi yo'l bilan ulangan. Server tomondagi link'ga "tcpdump" o'rnatilgan:
    // har paket o'tishda yozib qo'yiladi (drop funksiyasi shu yerda ham qaror qiladi).
    function lab(sc: Scenario): { recs: Rec[]; doneAt: number } {
      const recs: Rec[] = [];
      const sim = new net.Sim({ seed: 1 });
      const a = sim.host("client", { ip: "10.100.0.2/24", gateway: "10.100.0.1" });
      const r = sim.router("r1");
      const b = sim.host("server", { ip: "10.100.1.2/24", gateway: "10.100.1.1" });
      const lastSeq = 1 + sc.respond - (sc.respond % 1460 || 1460); // javobning oxirgi segmenti
      let dropped = false;
      const tap = (pkt: any) => {
        if (pkt.proto !== "tcp") return false;
        const s = pkt.data;
        recs.push({ t: +sim.now.toFixed(1), dir: pkt.src === "10.100.0.2" ? ">" : "<", flags: s.flags, seq: s.seq, ack: s.ack, len: s.len, win: s.win });
        // sc.dropTail: javobning oxirgi segmenti birinchi marta yo'qoladi
        return !!sc.dropTail && !dropped && s.len > 0 && s.seq === lastSeq && (dropped = true);
      };
      sim.connect(a, r, { delay: 1 }, { b: "10.100.0.1/24" });
      sim.connect(r, b, { delay: 19, bandwidth: 10e6, drop: tap }, { a: "10.100.1.1/24" });
      const total = sc.writes.reduce((x, y) => x + y, 0);
      let got = 0;
      b.tcp.listen(8000, (c) => c.on("data", (n) => { got += n; if (got === total) c.write(sc.respond); }), sc.srv);
      const c = a.tcp.connect("10.100.1.2", 8000, sc.cli);
      c.on("state", (s) => { if (s === "ESTABLISHED") sc.writes.forEach((w, i) => sim.after(i, () => c.write(w))); });
      let doneAt = -1, rcv = 0;
      c.on("data", (n) => { rcv += n; if (rcv === sc.respond) doneAt = +sim.now.toFixed(1); });
      sim.run({ until: 10000 });
      return { recs, doneAt };
    }

    type Verdict = "ok" | "loss" | "small-window" | "nagle";
    const MSS = 1460;

    function diagnose(recs: Rec[]): Verdict {
      // 1) loss: ma'lumotli segment bir xil yo'nalishda ikkinchi marta ko'rinsa (bir xil seq).
      const seen = new Set<string>();
      for (const r of recs) {
        if (r.len === 0) continue;
        const key = r.dir + r.seq;
        if (seen.has(key)) return "loss";
        seen.add(key);
      }
      // 2) small-window: SYN bo'lmagan segmentda oyna MSS dan kichik (nol oyna ham).
      if (recs.some((r) => !r.flags.includes("S") && r.win < MSS)) return "small-window";
      // 3) nagle: bir tomonning kichik ma'lumotli segmentidan keyin ikkinchisi 30-200 ms kutib yuborilgan va
      //    oralig'ida qarshi tomon birinchisini ACK qilgan (Nagle: tasdiqlanmagan ma'lumot bor ekan, kichik segment kutadi).
      const small = recs.filter((r) => r.len > 0 && r.len < MSS);
      for (let i = 1; i < small.length; i++) {
        const prev = small[i - 1], cur = small[i];
        if (prev.dir !== cur.dir) continue;
        const gap = cur.t - prev.t;
        const acked = recs.some((x) => x.dir !== cur.dir && x.t > prev.t && x.t <= cur.t && x.ack >= prev.seq + prev.len);
        if (gap > 30 && gap < 200 && acked) return "nagle";
      }
      return "ok";
    }

    const sample: [string, Scenario][] = [
      ["yo'qolish", { respond: 14600, writes: [200], dropTail: true }],
      ["kichik oyna", { respond: 30000, writes: [200], cli: { rcvBuf: 2920, readRate: 30000 } }],
      ["ikki kichik yozish", { respond: 3000, writes: [100, 100] }],
    ];
    for (const [name, sc] of sample) console.log(name.padEnd(20), diagnose(lab(sc).recs));
  solutionNotes: |-
    - Har sabab o'z izini qoldiradi: yo'qolish - takroriy `seq`, kichik oyna - `win < MSS`, Nagle - kichik segmentlar orasidagi `ACK`ga bog'liq kutish. Bir o'tishda hammasini birlashtirib bo'lmaydi, shuning uchun tekshirishlar tartibli.
    - Yo'qolishni ushlash nuqtasi muhim: server tomonda asl va qayta yuborilgan nusxa ikkalasi ham ko'rinadi. Klient tomonda ushlansa asl segment ko'rinmasdi va faqat uzoq bo'shliq qolardi.
    - Nagle qoidasida `acked` sharti muhim: u kutish sababi `ACK` ekanini ajratadi. Oddiy kichik xabarlar orasidagi pauza (ilova har soniyada bir xabar yuboradi) noto'g'ri musbat bermasligi uchun oraliq 200 ms bilan cheklangan.
    - `len >= MSS` segmentlar kichik hisoblanmaydi: ular Nagle'ni ishga tushirmaydi.
  checklist:
  - 'Yo''qolish: bir yo''nalishda ikki marta bir xil `seq` bilan ma''lumotli segment'
  - 'Kichik oyna: SYN''siz segmentlarda `win < 1460`, nol oyna ham'
  - 'Nagle: ikkita ketma-ket kichik segment, 30-200 ms oraliq, oralig''ida `ACK`'
  - Sog'lom va Nagle o'chirilgan ulanishlar `ok` qaytaradi
  - 'Tekshirish tartibi: yo''qolish, oyna, Nagle'
---

## Muammo

GPS trekerlar o'z nuqtalarini TCP orqali sizning serveringizga yuboradi: har qurilma doimiy ulanish ochadi, bir necha soniyada bir marta 20 baytlik kichik xabar jo'natadi. 20 000 qurilmada uch xil shikoyat paydo bo'ladi. Birinchi: ba'zi trekerlar "jim" uzilib qoladi: server ulanishni ochiq deb hisoblaydi, nuqtalar kelmaydi. Ikkinchi: server xotirasi sekin o'sadi, kechqurun jarayon qayta ishga tushadi. Uchinchi: ma'lumot qabul qilingani haqida tasdiq (`ACK` xabari) ba'zan 200 ms, ba'zan soniyalar bilan kechikadi, treker esa javob kelmasa qayta yuboradi va dublikatlar to'planadi.

Bular uchta alohida muammo emas: hammasi bir xil narsadan, TCP baytlar oqimi ekanini va tarmoq o'rtasida nimalar bo'lishini hisobga olmasdan yozilgan server kodidan kelib chiqadi. Bu capstone dars kursning hamma qismini bog'laydi: server dizayni (framing, backpressure, keepalive, timeout'lar) va "nega sekin" savoliga paketlar asosida javob topish.

## Asosiy g'oya

### Qaror xaritasi

Har dizayn qarorining orqasida kursda o'rgangan mexanizm turadi. Jadvalda qaror, u bartaraf etadigan holat va mexanizm o'rganilgan dars:

| Qaror | Muammo | Mexanizm |
|---|---|---|
| Xabarlarni uzunlik prefiksi bilan ramkalash (framing) | TCP chegara saqlamaydi: bitta `write` ikki `data` hodisasi, ikki `write` bitta hodisa bo'lishi mumkin | segmentatsiya, sliding window (43-dars), HoL (48-dars) |
| Chiqish oqimida backpressure (`write()` natijasi, `drain`) | Sekin qabul qiluvchi uchun yuborilgan ma'lumot server xotirasida to'planadi | flow control, zero window (43-dars), bufferbloat (53-dars) |
| Ilova darajasidagi heartbeat va `setKeepAlive` | NAT va load balancer bo'sh ulanishni jim uzadi, ikkala uch ham bilmaydi | NAT jadvali (23-dars), keepalive (47-dars) |
| `setTimeout` bilan idle timeout | Aloqasi uzilgan treker ulanishi serverda abadiy qoladi (fayl deskriptor, xotira) | socket holatlari (42-dars), TIME_WAIT (41-dars) |
| `setNoDelay(true)` | Kichik xabarlar Nagle va delayed ACK tufayli 40-200 ms kechikadi | Nagle (46-dars) |
| `listen` backlog va `maxConnections` | Ulanish "to'lqini" (qayta ulanish bo'roni) accept queue'ni to'ldiradi | backlog (57-dars), epoll (58-dars) |
| `error` va `ECONNRESET` ni ushlash | Ushlanmagan `error` hodisasi jarayonni to'xtatadi | tarmoq xatolari (63-dars), Node `net` (59-dars) |
| `ss -ti`, `tcpdump` bilan o'lchash | "Sekin" - o'lchov emas | diagnostika (7, 99-darslar) |

### Protokol: uzunlik prefiksli frame

Treker protokolini o'zimiz belgilaymiz (haqiqiy trekerlarning formatlari boshqacha, g'oya bir xil). Har xabar frame:

| Maydon | Uzunlik | Ma'no |
|---|---|---|
| `len` | 2 bayt (big-endian) | `type` va `payload` jami uzunligi |
| `type` | 1 bayt | 1 - login, 2 - joylashuv, 3 - heartbeat, 4 - tasdiq (ACK) |
| `payload` | `len - 1` bayt | joylashuv uchun 18 bayt: qurilma id (4), vaqt (4), kenglik (4), uzunlik (4), tezlik (2) |

Uzunlik prefiksi oddiy ajratgichdan (masalan satr oxiri) afzal: payload'da istalgan bayt qiymati bo'lishi mumkin, qochirish (escaping) kerak emas; dekoder qancha bayt kutishni oldindan biladi. Narxi: noto'g'ri yoki zararli `len` qiymati (masalan 65535) dekoderni minglab bayt kutib turishga majbur qiladi. Shuning uchun `len` ga yuqori chegara qo'yiladi (`MAX_FRAME`) va undan oshsa ulanish darhol yopiladi.

Asosiy qoida: TCP ilovaga **bayt oqimini** beradi, xabarlarni emas. Treker uchta frame'ni bitta `write` bilan yuborsa ham, server uni uch `data` hodisasida olishi mumkin, bitta frame'ni esa ikki bo'lakda. Sabab: segmentatsiya (MSS, 45-dars), yo'qolgan segmentni qayta yuborish, kernel buferi. Dekoder shu uchun to'liq bo'lmagan oxirini saqlab, keyingi bo'lakni kutadi.

## Chuqurroq: Node.js server

### Kod

Server qismlari (Node.js `net`, framing, backpressure, idle timeout, keepalive):

```ts
import net from "node:net";

const MAX_FRAME = 1024;          // len maydoni uchun yuqori chegara
const IDLE_MS = 3000;            // demo uchun qisqa; production'da NAT idle timeout'dan kichik emas, undan ko'p
const T_LOGIN = 1, T_POSITION = 2, T_HEARTBEAT = 3, T_ACK = 4;

// Oqimdan frame ajratuvchi: [len u16][type u8][payload], len = type + payload uzunligi
class FrameDecoder {
  #buf = Buffer.alloc(0);
  push(chunk) {
    this.#buf = this.#buf.length ? Buffer.concat([this.#buf, chunk]) : chunk;
    const frames = [];
    for (;;) {
      if (this.#buf.length < 2) break;
      const len = this.#buf.readUInt16BE(0);
      if (len < 1 || len > MAX_FRAME) throw new Error(`noto'g'ri frame uzunligi: ${len}`);
      if (this.#buf.length < 2 + len) break;
      frames.push({ type: this.#buf[2], payload: this.#buf.subarray(3, 2 + len) });
      this.#buf = this.#buf.subarray(2 + len);
    }
    return frames;
  }
}

const server = net.createServer((socket) => {
  const peer = `${socket.remoteAddress}:${socket.remotePort}`;
  socket.setNoDelay(true);
  socket.setKeepAlive(true, 60_000);
  socket.setTimeout(IDLE_MS);
  const dec = new FrameDecoder();
  socket.on("data", (chunk) => {
    console.log(`chunk ${chunk.length} bayt`);
    let frames;
    try { frames = dec.push(chunk); } catch (e) { console.log(`protokol xatosi: ${e.message}`); return socket.destroy(); }
    for (const f of frames) {
      console.log(`  frame type=${f.type} payload=${f.payload.length} bayt`);
      if (f.type === T_POSITION) {
        const ack = Buffer.from([0, 1, T_ACK]);
        if (!socket.write(ack)) { socket.pause(); socket.once("drain", () => socket.resume()); }
      }
    }
  });
  socket.on("timeout", () => { console.log(`idle timeout: ${peer}`); socket.destroy(); });
  socket.on("error", (e) => console.log(`xato: ${e.code}`));
  socket.on("close", () => console.log(`yopildi: ${peer}`));
});
server.maxConnections = 10000;
server.listen({ port: Number(process.argv[2] ?? 7000), host: "0.0.0.0", backlog: 511 }, () => console.log("tinglayapti"));
```

Muhim joylari:

- **`socket.setNoDelay(true)`**: Node hujjatiga ko'ra yangi ulanishda Nagle algoritmi yoqilgan bo'ladi, `setNoDelay()` (argumentsiz yoki `true`) uni o'chiradi. Kichik "tasdiq" xabarlari uchun bu muhim (46-dars).
- **`socket.setTimeout(ms)`**: hujjatga ko'ra socket'da standart timeout yo'q; idle timeout ishga tushganda faqat `'timeout'` hodisasi keladi, ulanish **uzilmaydi**: `end()` yoki `destroy()` ni o'zimiz chaqirishimiz kerak (kodda shunday). Bu ilova darajasidagi timeout: ma'lumot kelmagan vaqtni o'lchaydi.
- **`socket.setKeepAlive(true, initialDelay)`**: yadroda `SO_KEEPALIVE` ni yoqadi va `TCP_KEEPIDLE` ni `initialDelay / 1000` soniyaga qo'yadi. Probe oraliq va soni: Node'ning yangi versiyalarida `interval` va `count` argumentlari bor (hujjatda ular v24.19 va v26.4 dan ko'rsatilgan), eski versiyalarda tizim qiymatlari ishlaydi (`tcp_keepalive_intvl`, `tcp_keepalive_probes`). Bu yadroda standart idle 7200 s, oraliq 75 s, 9 ta probe (ip-sysctl hujjati ham shunday), ya'ni 2 soat. NAT yoki load balancer ulanishni undan ancha oldin unutadi, shuning uchun `initialDelay`ni aniq qo'yish shart. Kernel probe'lar ilova ma'lumoti hisoblanmaydi.
- **`socket.write()` natijasi va `drain`**: hujjatga ko'ra `true` ma'lumot to'liq kernel buferiga o'tganini, `false` esa ma'lumotning bir qismi yoki hammasi foydalanuvchi xotirasida navbatda ekanini bildiradi; bufer bo'shaganda `'drain'` keladi. `false` qaytganda yuborishni to'xtatmasangiz, xotira cheksiz o'sadi.
- **`server.listen({ backlog })`**: hujjatga ko'ra standart qiymat 511; haqiqiy chegara OS sozlamalari (`somaxconn`, `tcp_max_syn_backlog`) bilan cheklanadi (57-dars). Bu yadroda `net.core.somaxconn = 4096`.
- **`server.maxConnections`**: chegaraga yetganda server yangi ulanishlarni tashlaydi (`'drop'` hodisasi). Fayl deskriptor tugashidan oldingi himoya.
- **`server.close()`**: yangi ulanishlarni qabul qilishni to'xtatadi, mavjudlarini ushlab turadi; `'close'` hodisasi barcha ulanish tugagach keladi. Qayta ishga tushirishda trekerlarga `end()` yuborib, ular qayta ulanishi uchun vaqt bering (41-dars: `FIN` va `RST` farqi).

### Idle timeout, heartbeat va keepalive: uchta alohida mexanizm

- **Ilova heartbeat'i** (treker har 30 s da frame 3 yuboradi): ulanish ishlayotganini ilova darajasida isbotlaydi va NAT/load balancer jadvalidagi yozuvni yangilaydi, chunki ma'lumot paketi o'tadi.
- **`setTimeout(idle)`** (server): heartbeat kelmasa, ulanishni yopadi. `idle` heartbeat oralig'idan kamida 2-3 baravar katta bo'lsin.
- **`setKeepAlive`**: kernel darajasida, ilova ma'lumoti bo'lmaganda ham yarim ochiq ulanishni (treker batareyasi tugagan, kabel uzilgan) aniqlaydi. Heartbeat'li protokolda uni zaxira sifatida qoldirish mumkin.

Birinchi shikoyat ("jim uzilish") shu uchtasi yo'qligidan: `FIN`/`RST` kelmagan ulanishni TCP o'zi hech qachon uzmaydi (47-dars).

## Misol: serverni sinash va sekin so'rovni topish

### Haqiqiy server: framing va xatolar

Yuqoridagi serverni network namespace'da ishga tushirdik (`192.0.2.50`), klientni boshqasida (`192.0.2.60`). Klient uch xil holatni yuboradi: uchta frame bitta `write` bilan; bitta frame ikki bo'lakda (1 bayt, 100 ms, qolgani); noto'g'ri `len`. Server logi:

```bash
ip netns exec l100s node server.mjs 7000 > server.log &
ip netns exec l100c node client.mjs 192.0.2.50 7000
cat server.log
```

```text
tinglayapti
chunk 63 bayt
  frame type=2 payload=18 bayt
  frame type=2 payload=18 bayt
  frame type=2 payload=18 bayt
chunk 1 bayt
chunk 20 bayt
  frame type=2 payload=18 bayt
chunk 3 bayt
protokol xatosi: noto'g'ri frame uzunligi: 65535
yopildi: 192.0.2.60:54256
```

Birinchi `chunk 63 bayt` uch frame'ni bir martada olib keldi (3 x 21 bayt): dekoder uchalasini ajratdi. Ikkinchi holatda frame'ning birinchi bayti alohida keldi (`chunk 1 bayt`): dekoder hech narsa chiqarmadi, qolgan 20 bayt kelgach frame to'lib chiqdi. Uchinchisida `len = 65535` chegaradan oshdi, server ulanishni yopdi. Xuddi shu davrda ushlangan paketlar (klient tomonida `tcpdump -nn -ttt`, handshake va `FIN` tashlab, `C` - klient, `S` - server):

```text
 00.000011 C.54256 > S: Flags [.], ack 1, win 63, length 0
 00.001754 C.54256 > S: Flags [P.], seq 1:64, ack 1, win 63, length 63
 00.000016 S > C.54256: Flags [.], ack 64, win 64, length 0
 00.000940 S > C.54256: Flags [P.], seq 1:4, ack 64, win 64, length 3
 00.000027 C.54256 > S: Flags [.], ack 4, win 63, length 0
 00.000070 S > C.54256: Flags [P.], seq 4:7, ack 64, win 64, length 3
 00.000003 C.54256 > S: Flags [.], ack 7, win 63, length 0
 00.000033 S > C.54256: Flags [P.], seq 7:10, ack 64, win 64, length 3
 00.000001 C.54256 > S: Flags [.], ack 10, win 63, length 0
 00.300790 C.54256 > S: Flags [P.], seq 64:65, ack 10, win 63, length 1
 00.040957 S > C.54256: Flags [.], ack 65, win 64, length 0
 00.059693 C.54256 > S: Flags [P.], seq 65:85, ack 10, win 63, length 20
 00.000050 S > C.54256: Flags [.], ack 85, win 64, length 0
 00.000728 S > C.54256: Flags [P.], seq 10:13, ack 85, win 64, length 3
 00.000034 C.54256 > S: Flags [.], ack 13, win 63, length 0
 00.299658 C.54256 > S: Flags [P.], seq 85:88, ack 13, win 63, length 3
```

Paketlarda ham o'sha hikoya: 63 baytlik bitta segment, uchta 3 baytlik `ACK` frame'i serverdan **alohida segmentlarda** (`setNoDelay(true)`: kichik yozishlar darhol ketadi), keyin 1 baytlik segment. Eng qiziq qator: 1 baytga `ACK` 40.957 ms dan keyin keldi. Server qabul qilingan 1 baytga javob jo'natadigan ma'lumotga ega emas edi, kernel `ACK`ni kechiktirdi (delayed ACK, 46-dars); keyingi 20 baytli segment kelgach darhol tasdiqladi.

### Framing dekoderi laboratoriyada

Dekoderning o'zini (Node bo'lmasa ham) laboratoriyada tekshiramiz: bir xil 56 baytlik oqim uch xil bo'laklashda bir xil frame ketma-ketligini berishi kerak.

```net run
// Frame: [len u16][type u8][payload]; len = type (1 bayt) + payload uzunligi.
const MAX_FRAME = 1024;

function frame(type: number, payload: Uint8Array): Uint8Array {
  const w = new net.Writer();
  w.u16(1 + payload.length);
  w.u8(type);
  w.bytes(payload);
  return w.toBytes();
}
function position(id: number, lat: number, lon: number, speed: number): Uint8Array {
  const w = new net.Writer();
  w.u32(id); w.u32(1700000000); w.u32(lat >>> 0); w.u32(lon >>> 0); w.u16(speed);
  return frame(2, w.toBytes());
}

class FrameDecoder {
  private buf = new Uint8Array(0);
  // Yangi bo'lakni qo'shadi va to'liq frame'larni qaytaradi. To'liq bo'lmagan oxiri keyingi chaqiruvgacha saqlanadi.
  push(chunk: Uint8Array): { type: number; size: number }[] {
    this.buf = net.concat(this.buf, chunk);
    const out: { type: number; size: number }[] = [];
    for (;;) {
      if (this.buf.length < 2) break;
      const len = (this.buf[0] << 8) | this.buf[1];
      if (len < 1 || len > MAX_FRAME) throw new Error(`noto'g'ri uzunlik: ${len}`);
      if (this.buf.length < 2 + len) break;
      out.push({ type: this.buf[2], size: len - 1 });
      this.buf = this.buf.slice(2 + len);
    }
    return out;
  }
  get pending() { return this.buf.length; }
}

const stream = net.concat(frame(1, net.fromAscii("IMEI0001")), position(7, 41311000, 69279000, 54), frame(3, new Uint8Array(0)), position(7, 41311500, 69279500, 55));
console.log(`oqim: ${stream.length} bayt`);

function feed(name: string, chunks: Uint8Array[]) {
  const d = new FrameDecoder();
  let types: number[] = [];
  for (const c of chunks) types = types.concat(d.push(c).map((f) => f.type));
  return { holat: name, bo_laklar: chunks.length, freymlar: types.join(","), qoldiq: d.pending };
}
const whole = [stream];
const bytes = Array.from(stream, (b) => Uint8Array.of(b));
const rnd = net.prng(5);
const random: Uint8Array[] = [];
for (let i = 0; i < stream.length; ) { const n = 1 + Math.floor(rnd() * 20); random.push(stream.slice(i, i + n)); i += n; }
net.table([feed("hammasi bitta bo'lakda", whole), feed("bayt-bayt", bytes), feed("tasodifiy bo'laklar (1-20 bayt)", random)]);

try { new FrameDecoder().push(Uint8Array.of(0xff, 0xff, 2)); } catch (e) { console.log("himoya:", (e as Error).message); }
```

```text
oqim: 56 bayt
 holat                           | bo_laklar | freymlar | qoldiq
---------------------------------+-----------+----------+--------
 hammasi bitta bo'lakda          | 1         | 1,2,3,2  | 0
 bayt-bayt                       | 56        | 1,2,3,2  | 0
 tasodifiy bo'laklar (1-20 bayt) | 6         | 1,2,3,2  | 0
himoya: noto'g'ri uzunlik: 65535
```

Hammasi bitta bo'lakda, bayt-bayt va tasodifiy bo'laklarda natija bir xil (`1,2,3,2`: login, joylashuv, heartbeat, joylashuv), qoldiq nol. `len` chegaradan oshganda dekoder xato beradi. Bu "framing to'g'ri" degani: kod bo'lak chegarasiga bog'liq emas. Ilovada `data` hodisasini bitta frame deb hisoblash eng keng tarqalgan xato: u kichik yuklamada ishlaydi, yuklama oshganda yoki yo'lda segmentatsiya/yo'qolish bo'lganda sinadi.

### Backpressure: haqiqiy raqamlar

Ikkinchi shikoyat (xotira o'sishi) uchun server `write()` natijasini tekshirmasa nima bo'lishini ko'ramiz. Klient ulanadi, lekin hech narsa o'qimaydi (`pause()`); server 16 KiB lik bo'laklarni `write()` natijasi `false` bo'lguncha yozadi:

```text
write() false qaytardi: 246-chaqiruv, jami 4030464 bayt yozildi
writableLength=65536 writableHighWaterMark=65536
State Recv-Q Send-Q  Local Address:Port Peer Address:Port Process
ESTAB 0      3846144     127.0.0.1:7100    127.0.0.1:32876
2 s ichida drain bo'lmadi (klient o'qimayapti)
```

(Buyruq: `node bp.mjs` loopback'da; `ss -tn 'sport = :7100'` natijasi 1.5 s dan keyin.) Birinchi 246 chaqiruvda `write()` `true` qaytardi, chunki 4 MB atrofidagi ma'lumot kernel buferiga (yuboruvchi va qabul qiluvchi buferlari, 55-dars) sig'di: `ss` da server tomonda `Send-Q` 3.8 MB. Faqat shundan keyin ma'lumot Node ichidagi navbatga tusha boshladi va `write()` `false` qaytardi: `writableLength` 65536 bayt (bu Node versiyasida `writableHighWaterMark` ham 65536) ga yetdi. Mijoz o'qimasa, 2 soniyada `drain` kelmadi. Agar kod `false`ga e'tibor bermasa, har yangi nuqta uchun navbat o'saveradi. 20 000 sekin trekerda bu gigabaytlar: ikkinchi shikoyatning ildizi. Davo: `false` qaytganda shu ulanishga yozishni to'xtatish (`drain` ni kutish) va oxirgi qiymat yetarli bo'lsa eskilarini tashlash, yoki ulanishni yopish.

### Sekin so'rovni paketdan topish

Uchinchi shikoyat: "ba'zan sekin". Uch sabab bir xil ko'rinadi (ilovada "so'rov sekin"), lekin paketda har biri o'z izini qoldiradi. Simulyatorda klient 40 ms RTT atrofidagi yo'l orqali serverga ulangan, server tomondagi link'ga `tcpdump` o'rniga yozuv funksiyasi o'rnatilgan (har paket vaqti, yo'nalishi, flag'lari, `seq`, `ack`, `win`, `len`). To'rt holat: sog'lom, javobning oxirgi segmenti yo'qolgan, klient oynasi kichik va sekin o'qiydi, klient ikki kichik yozish qilgan (Nagle).

```net run
type Rec = { t: number; dir: ">" | "<"; flags: string; seq: number; ack: number; len: number; win: number };
type Scenario = { respond: number; writes: number[]; cli?: object; srv?: object; dropTail?: boolean };

// Klient va server 40 ms RTT atrofidagi yo'l bilan ulangan. Server tomondagi link'ga "tcpdump" o'rnatilgan:
// har paket o'tishda yozib qo'yiladi (drop funksiyasi shu yerda ham qaror qiladi).
function lab(sc: Scenario): { recs: Rec[]; doneAt: number } {
  const recs: Rec[] = [];
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("client", { ip: "10.100.0.2/24", gateway: "10.100.0.1" });
  const r = sim.router("r1");
  const b = sim.host("server", { ip: "10.100.1.2/24", gateway: "10.100.1.1" });
  const lastSeq = 1 + sc.respond - (sc.respond % 1460 || 1460); // javobning oxirgi segmenti
  let dropped = false;
  const tap = (pkt: any) => {
    if (pkt.proto !== "tcp") return false;
    const s = pkt.data;
    recs.push({ t: +sim.now.toFixed(1), dir: pkt.src === "10.100.0.2" ? ">" : "<", flags: s.flags, seq: s.seq, ack: s.ack, len: s.len, win: s.win });
    // sc.dropTail: javobning oxirgi segmenti birinchi marta yo'qoladi
    return !!sc.dropTail && !dropped && s.len > 0 && s.seq === lastSeq && (dropped = true);
  };
  sim.connect(a, r, { delay: 1 }, { b: "10.100.0.1/24" });
  sim.connect(r, b, { delay: 19, bandwidth: 10e6, drop: tap }, { a: "10.100.1.1/24" });
  const total = sc.writes.reduce((x, y) => x + y, 0);
  let got = 0;
  b.tcp.listen(8000, (c) => c.on("data", (n) => { got += n; if (got === total) c.write(sc.respond); }), sc.srv);
  const c = a.tcp.connect("10.100.1.2", 8000, sc.cli);
  c.on("state", (s) => { if (s === "ESTABLISHED") sc.writes.forEach((w, i) => sim.after(i, () => c.write(w))); });
  let doneAt = -1, rcv = 0;
  c.on("data", (n) => { rcv += n; if (rcv === sc.respond) doneAt = +sim.now.toFixed(1); });
  sim.run({ until: 10000 });
  return { recs, doneAt };
}

const show = (recs: Rec[]) => recs.map((r) => `${String(r.t).padStart(7)}  ${r.dir} [${r.flags}] seq ${r.seq} ack ${r.ack} win ${r.win} len ${r.len}`).join("\n");

const loss = lab({ respond: 14600, writes: [200], dropTail: true });
const win = lab({ respond: 30000, writes: [200], cli: { rcvBuf: 2920, readRate: 30000 } });
const nagle = lab({ respond: 3000, writes: [100, 100] });
const base = lab({ respond: 14600, writes: [200] });

console.log("--- yo'qolish: javobning oxirgi segmenti tashlandi (oxirgi segmentlar)");
console.log(show(loss.recs.filter((r) => r.seq >= 11681 || r.ack >= 11681)));
console.log("--- kichik oyna: klient oynasi 2920 bayt, sekin o'qiydi (6-12-paketlar)");
console.log(show(win.recs.slice(5, 12)));
console.log("--- Nagle: klient ikki marta 100 bayt yozdi (hammasi)");
console.log(show(nagle.recs));
net.table([
  { holat: "sog'lom (14600 bayt javob)", tugadi_ms: base.doneAt },
  { holat: "oxirgi segment yo'qoldi", tugadi_ms: loss.doneAt },
  { holat: "klient oynasi 2920 bayt, sekin o'qiydi (30000 bayt)", tugadi_ms: win.doneAt },
  { holat: "Nagle: ikki kichik yozish (3000 bayt javob)", tugadi_ms: nagle.doneAt },
]);
```

```text
--- yo'qolish: javobning oxirgi segmenti tashlandi (oxirgi segmentlar)
   71.1  < [A] seq 11681 ack 201 win 65535 len 1460
   72.3  < [PA] seq 13141 ack 201 win 65535 len 1460
   90.9  > [A] seq 201 ack 11681 win 65535 len 0
  132.1  > [A] seq 201 ack 13141 win 65535 len 0
  352.3  < [PA] seq 13141 ack 201 win 65535 len 1460
  413.4  > [A] seq 201 ack 14601 win 65535 len 0
--- kichik oyna: klient oynasi 2920 bayt, sekin o'qiydi (6-12-paketlar)
   62.7  < [A] seq 1461 ack 201 win 65535 len 1460
   83.7  > [A] seq 201 ack 2921 win 0 len 0
  131.2  > [A] seq 201 ack 2921 win 1460 len 0
  151.4  < [A] seq 2921 ack 201 win 65535 len 1460
  179.9  > [A] seq 201 ack 4381 win 1460 len 0
  200.1  < [A] seq 4381 ack 201 win 65535 len 1460
  228.5  > [A] seq 201 ack 5841 win 1460 len 0
--- Nagle: klient ikki marta 100 bayt yozdi (hammasi)
      1  > [S] seq 0 ack 0 win 65535 len 0
   20.1  < [SA] seq 0 ack 1 win 65535 len 0
   41.1  > [A] seq 1 ack 1 win 65535 len 0
   41.2  > [PA] seq 1 ack 1 win 65535 len 100
  100.3  < [A] seq 1 ack 101 win 65535 len 0
  121.4  > [PA] seq 101 ack 1 win 65535 len 100
  141.6  < [A] seq 1 ack 201 win 65535 len 1460
  142.8  < [A] seq 1461 ack 201 win 65535 len 1460
  163.8  > [A] seq 201 ack 2921 win 65535 len 0
  182.9  < [PA] seq 2921 ack 201 win 65535 len 80
  243.9  > [A] seq 201 ack 3001 win 65535 len 0
 holat                                               | tugadi_ms
-----------------------------------------------------+-----------
 sog'lom (14600 bayt javob)                          | 92.3
 oxirgi segment yo'qoldi                             | 372.3
 klient oynasi 2920 bayt, sekin o'qiydi (30000 bayt) | 1081.5
 Nagle: ikki kichik yozish (3000 bayt javob)         | 202.9
```

Sog'lom holatda 14 600 baytli javob 92 ms da tugadi. Yo'qolish holatida 372 ms. Trace'da sababi ko'rinib turibdi: oxirgi segment (`seq 13141`) 72.3 da yuborilgan (ushlash nuqtasida ko'rindi, lekin keyingi link'da tashlandi), klient `ack 13141` da to'xtab qoldi va 352.3 da o'sha `seq` qayta yuborildi: 280 ms kutish. Oxirgi segment yo'qolganda undan keyin segment yo'q, shuning uchun qabul qiluvchi takroriy `ACK` (dup ACK) yubormaydi, fast retransmit ishlamaydi va faqat RTO taymeri qoladi (44-dars). Modelda RTO o'lchangan RTT'dan hisoblanadi va minimal qiymati 200 ms (Linux'da `tcp_rto_min_us` standart 200000 mikrosekund). Bu "tail loss": ma'lumotning oxiri yo'qolsa, kechikish RTO'ga teng.

Kichik oyna holatida 30 000 bayt 1081 ms oldi. Trace'da klient `ack 2921` bilan `win 0` e'lon qildi (83.7), server to'xtadi va klient ilovasi o'qigach `win 1460` ga yangilandi (131.2): 47 ms tarmoq bo'sh turdi. Bu har 2920 baytlik oynadan keyin takrorlanadi. Bu flow control (43-dars): tarmoq emas, sekin o'qiydigan qabul qiluvchi yuboruvchini to'xtatadi.

Nagle trace'ida klient birinchi 100 baytni darhol yubordi (41.2). Ikkinchi 100 bayt tasdiqlanmagan ma'lumot bor ekan kutdi va faqat birinchisiga `ACK` kelgach ketdi (121.4): 80 ms kechikish. Server `ACK`ni 40 ms atrofida kechiktirdi (delayed ACK, modelda; Linux'dagi haqiqiy ushlashda yuqorida 1 baytga `ACK` 40.957 ms dan keyin kelgan), yana bir RTT yo'l (40 ms) qo'shildi: 80 ms.

### Mashq: trace'dan sababni topish

`diagnose(recs)` funksiyasini yozing. U trace yozuvlaridan sekinlik sababini qaytaradi: `"loss"` (bir xil `seq` ma'lumoti ikkinchi marta yuborilgan), `"small-window"` (SYN bo'lmagan segmentda `win` MSS (1460) dan kichik), `"nagle"` (bir tomonning ikkita kichik ma'lumotli segmenti orasida 30-200 ms kutish va oralig'ida qarshi tomon birinchisini `ACK` qilgan) yoki `"ok"`.

```net run
type Rec = { t: number; dir: ">" | "<"; flags: string; seq: number; ack: number; len: number; win: number };
type Scenario = { respond: number; writes: number[]; cli?: object; srv?: object; dropTail?: boolean };

// Klient va server 40 ms RTT atrofidagi yo'l bilan ulangan. Server tomondagi link'ga "tcpdump" o'rnatilgan:
// har paket o'tishda yozib qo'yiladi (drop funksiyasi shu yerda ham qaror qiladi).
function lab(sc: Scenario): { recs: Rec[]; doneAt: number } {
  const recs: Rec[] = [];
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("client", { ip: "10.100.0.2/24", gateway: "10.100.0.1" });
  const r = sim.router("r1");
  const b = sim.host("server", { ip: "10.100.1.2/24", gateway: "10.100.1.1" });
  const lastSeq = 1 + sc.respond - (sc.respond % 1460 || 1460); // javobning oxirgi segmenti
  let dropped = false;
  const tap = (pkt: any) => {
    if (pkt.proto !== "tcp") return false;
    const s = pkt.data;
    recs.push({ t: +sim.now.toFixed(1), dir: pkt.src === "10.100.0.2" ? ">" : "<", flags: s.flags, seq: s.seq, ack: s.ack, len: s.len, win: s.win });
    // sc.dropTail: javobning oxirgi segmenti birinchi marta yo'qoladi
    return !!sc.dropTail && !dropped && s.len > 0 && s.seq === lastSeq && (dropped = true);
  };
  sim.connect(a, r, { delay: 1 }, { b: "10.100.0.1/24" });
  sim.connect(r, b, { delay: 19, bandwidth: 10e6, drop: tap }, { a: "10.100.1.1/24" });
  const total = sc.writes.reduce((x, y) => x + y, 0);
  let got = 0;
  b.tcp.listen(8000, (c) => c.on("data", (n) => { got += n; if (got === total) c.write(sc.respond); }), sc.srv);
  const c = a.tcp.connect("10.100.1.2", 8000, sc.cli);
  c.on("state", (s) => { if (s === "ESTABLISHED") sc.writes.forEach((w, i) => sim.after(i, () => c.write(w))); });
  let doneAt = -1, rcv = 0;
  c.on("data", (n) => { rcv += n; if (rcv === sc.respond) doneAt = +sim.now.toFixed(1); });
  sim.run({ until: 10000 });
  return { recs, doneAt };
}

type Verdict = "ok" | "loss" | "small-window" | "nagle";
const MSS = 1460;

// Trace'dan sekinlik sababini aniqlaydi.
function diagnose(recs: Rec[]): Verdict {
  // TODO: 1) bir yo'nalishda ma'lumotli segment (len > 0) ikkinchi marta bir xil seq bilan -> "loss"
  //       2) SYN bo'lmagan segmentda win < MSS -> "small-window"
  //       3) bir tomonning ikkita kichik (len < MSS) segmenti orasida 30-200 ms kutish va oralig'ida
  //          qarshi tomon birinchisini ACK qilgan (ack >= seq + len) -> "nagle"
  return "ok";
}

const sample: [string, Scenario][] = [
  ["yo'qolish", { respond: 14600, writes: [200], dropTail: true }],
  ["kichik oyna", { respond: 30000, writes: [200], cli: { rcvBuf: 2920, readRate: 30000 } }],
  ["ikki kichik yozish", { respond: 3000, writes: [100, 100] }],
];
for (const [name, sc] of sample) console.log(name.padEnd(20), diagnose(lab(sc).recs));
```

```net test
check("yo'qolish: oxirgi segment tashlangan (boshqa o'lcham)", () => diagnose(lab({ respond: 8760, writes: [300], dropTail: true }).recs) === "loss");
check("kichik oyna: 1460 baytlik klient buferi", () => diagnose(lab({ respond: 20000, writes: [200], cli: { rcvBuf: 1460, readRate: 20000 } }).recs) === "small-window");
check("Nagle: uch kichik yozish", () => diagnose(lab({ respond: 2000, writes: [60, 60, 60] }).recs) === "nagle");
check("Nagle o'chirilganda kechikish yo'q", () => diagnose(lab({ respond: 3000, writes: [100, 100], cli: { nagle: false } }).recs) === "ok");
check("sog'lom ulanish: ok", () => diagnose(lab({ respond: 30000, writes: [200] }).recs) === "ok");
check("bitta kichik so'rov, tez javob: ok", () => diagnose(lab({ respond: 3000, writes: [100] }).recs) === "ok");
```

Starter hamma narsaga `"ok"` deydi. Tartib: avval yo'qolish (aniq belgi: takroriy `seq`), keyin oyna, keyin Nagle. `lab()` funksiyasi va `Rec` turini o'zgartirmang: testlar ularni o'z parametrlari bilan chaqiradi.

## Qachon qo'llamaslik kerak

- **Hamma narsani o'zingiz yozish shart emas.** Hozirgi tizimda xabar navbati (MQTT, AMQP) yoki HTTP/2 (gRPC) framing, keepalive, backpressure'ni tayyor beradi. Trekerlarning ko'p ishlab chiqaruvchilari o'z binar protokollarini qotirib qo'ygan, shuning uchun sizga o'zingiznikini emas, ularnikini yozishga to'g'ri keladi: lekin dizayn tamoyillari o'sha.
- **`setNoDelay(true)` har joyda yaxshi emas.** U kichik yozishlarni birlashtirmaydi: har `write` alohida segment. Ko'p kichik xabarni ketma-ket yozsangiz, header'lar ulushi oshadi va paket soni ko'payadi. Yechim: xabarlarni bir `write` ga to'plash (yoki `cork`/`uncork`), keyin `noDelay`.
- **Keepalive heartbeat o'rnini bosmaydi.** Kernel probe'lari ulanish tirikligini tekshiradi, ilova tirikligini emas: server jarayoni osilib qolgan bo'lsa ham kernel `ACK` qaytaradi. Treker bilan server orasida NAT bo'lsa, probe oralig'i NAT timeout'idan kichik bo'lishi kerak (47-dars).
- **`write()` ning `true` qaytarishi yetkazilgan degani emas.** U ma'lumot kernel buferiga o'tganini bildiradi, qabul qiluvchi olganini emas. Yetkazish tasdig'i uchun protokolda `ACK` frame'i kerak.
- **"Sekin" deb avval tarmoqni ayblamang.** Trace'ning o'zi ko'pincha ilova aybini ko'rsatadi (kichik oyna = sekin o'qish, Nagle = yozish tartibi).

## Production'da

- Ulanish soni va holati: `ss -s`, `ss -tan state established '( sport = :7000 )' | wc -l`; `ss -tno` keepalive taymerini ko'rsatadi (bizning tajribada `timer:(keepalive,58sec,0)` 60 s `initialDelay` bilan).
- Sekin qabul qiluvchilar: `ss -tn` da `Send-Q` o'sayotgan ulanishlar; Node ichida `socket.writableLength`ni metrika qiling va chegaradan oshganda ulanishni yoping.
- Retransmission: `nstat -az TcpRetransSegs`, `ss -ti` da `retrans` (44-dars). Qayta yuborishlar paketlar yo'qolayotganini, `tcpdump` esa qaysi segment va qancha kutilganini ko'rsatadi.
- Accept queue to'lishi: `nstat -az TcpExtListenOverflows TcpExtListenDrops` (57-dars). Ulanish bo'roni (server qayta ishga tushganda 20 000 treker bir vaqtda ulanadi) uchun trekerlarda qayta ulanishga tasodifiy kechikish (jitter) qo'shing.
- Xatolar: `socket.on("error")` hamma ulanishda bo'lsin; `ECONNRESET`, `EPIPE` ni log qiling, lekin jarayonni to'xtatmang (63-dars).
- Sekin so'rov tahlili tartibi: 99-darsdagi usul. `tcpdump -nn -ttt` bilan eng katta oraliqni toping, uni uchta namunaga solishtiring: takroriy `seq` (yo'qolish), `win 0` yoki kichik oyna, kichik segmentlar orasida 40 ms dan ko'p kutish (Nagle va delayed ACK).
- Deploy paytida `server.close()` va ulanishlarni bosqichma-bosqich yopish: barchasini bir vaqtda `destroy()` qilish ulanish bo'ronini yaratadi.

## Xulosa

- TCP bayt oqimi beradi: xabar chegaralari ilovaning ishi. Uzunlik prefiksli frame, to'liq bo'lmagan oxirini saqlovchi dekoder va `len` uchun yuqori chegara har doim kerak.
- Backpressure ixtiyoriy emas: `write()` `false` qaytarsa to'xtang va `drain` ni kuting, aks holda sekin qabul qiluvchi server xotirasini yeydi. Kernel buferi bir necha MB ni yashiradi, shuning uchun muammo kech seziladi.
- Uzilgan ulanishni TCP o'zi bilmaydi: ilova heartbeat'i, `setTimeout` bilan idle timeout (u ulanishni o'zi uzmaydi) va NAT timeout'idan kichik `setKeepAlive` oralig'i birga kerak.
- Kichik xabarli protokolda `setNoDelay(true)` Nagle va delayed ACK kechikishini yo'qotadi, lekin kichik yozishlarni to'plash vazifasi sizga qoladi.
- Sekin so'rovning uch tipik izi: takroriy `seq` (yo'qolish, oxirgi segmentda RTO kutish), `win 0` yoki kichik oyna (qabul qiluvchi sekin), kichik segment orasidagi 40-80 ms (Nagle bilan delayed ACK). Trace sababni ko'rsatadi, o'ylab topish shart emas.
- Barcha qarorlarni o'lchov bilan tasdiqlang: `ss`, `nstat`, `tcpdump -ttt` va metrikalar.
