---
n: 44
slug: retransmission
title: "Retransmission: RTO (RFC 6298), Karn algoritmi, fast retransmit"
summary: "TCP yo'qolgan segmentni qachon qayta yuboradi: RTO formulasi (SRTT, RTTVAR, RFC 6298), Karn algoritmi, exponential backoff, uchta duplicate ACK va fast retransmit, oqim oxiridagi yo'qolish va tail loss probe, ulanishni o'ldiradigan tcp_retries2. Simulyatorda drop bilan aniq segment tashlanadi: o'rtadagi segment bir RTT'da tiklanadi, oxirgisi RTO kutadi; real Linux'da nftables bilan segment tashlanib, tcpdump, ss va nstat da backoff va TLP ko'rsatiladi. Mashq: RTO hisoblagich."
duration: 55
sources:
  - id: rfc6298
    note: "2-bo'lim (SRTT, RTTVAR, RTO formulalari, 1 s boshlang'ich va minimal qiymat, G), 3 (Karn qoidasi), 5 (taymer qoidalari 5.1-5.7: taymerni boshqarish, backoff, SYN'dan keyingi 3 s)"
  - id: rfc5681
    note: "2-bo'lim (duplicate ACK ta'rifi), 3.2 (fast retransmit: uchta dup ACK, ssthresh, cwnd), 4.2 (tartibsiz segmentni darhol ACK qilish)"
  - id: karn-partridge
    note: "Qayta yuborilgan segmentdan RTT o'lchamaslik g'oyasi (maqola matni bu dars yozilganda ochilmadi; qoida RFC 6298 3-bo'lim orqali berilgan)"
quiz:
  - q: "Linux mijozi bitta 100 baytli segmentni yubordi, javob yo'q. Segment shu `seq` bilan 0.21, 0.43, 0.83 va 1.66 soniya oraliqlarda qayta yuborildi. Bu qanday mexanizm?"
    options:
      - "Fast retransmit: har uchta dup ACK kelganda segment qayta yuboriladi"
      - "RTO tugashi va exponential backoff: taymer ikkilanadi"
      - "Nagle algoritmi: mayda segment to'planguncha ushlab, keyin yuboriladi"
      - "Congestion control: oyna kichraygan sari yuborish oralig'i uzayadi"
    answer: 1
    explain: "Oraliqlar har safar ikki baravar o'sadi: bu RTO taymeri va RFC 6298 5.5 dagi backoff. Fast retransmit dup ACK talab qiladi, bu yerda esa umuman ACK yo'q. Nagle yangi mayda ma'lumotni ushlab turadi, qayta yuborishni emas. Congestion control `cwnd` ni kamaytiradi, lekin qayta yuborish vaqtini ikki baravarlash taymerning ishi."
  - q: "Segment qayta yuborildi va undan keyin ACK keldi. Nega Karn algoritmi bu ACK'dan RTT o'lchashni taqiqlaydi?"
    options:
      - "Qayta yuborilgan segmentning ACK'i kechikadi va har doim RTO'dan katta chiqadi"
      - "Qayta yuborishda checksum o'zgaradi va ACK eski segmentga mos kelmay qoladi"
      - "Karn qayta yuborishda RTO'ni 1 soniyaga qaytaradi, o'lchov kerak bo'lmaydi"
      - "ACK qaysi yuborishni tasdiqlayotgani noma'lum, o'lchov xato bo'ladi"
    answer: 3
    explain: "Ikki yuborish bitta ACK bilan tasdiqlanadi, qaysi biriga tegishli ekani ko'rinmaydi: ACK birinchisiga tegishli bo'lsa o'lchov juda katta, ikkinchisiga tegishli bo'lsa juda kichik chiqadi. Timestamps option yoqilgan bo'lsa, `TSecr` ACK qaysi yuborishga tegishli ekanini aytadi va qoida yumshaydi. Checksum bunga aloqador emas, RTO esa 1 soniyaga qaytmaydi."
  - q: "10 ta segment yuborildi, 3-segment yo'qoldi, qolganlari yetib bordi. Yuboruvchi qachon uni qayta yuboradi (SACK va tail loss probe'dan tashqari klassik mexanizm)?"
    options:
      - "Uchinchi duplicate ACK kelganda"
      - "RTO tugaganda"
      - "Birinchi dup ACK kelganda"
      - "Qabul qiluvchi 3-segmentni so'raganida, alohida NAK xabari bilan"
    answer: 0
    explain: "RFC 5681 3.2: uchta dup ACK fast retransmit'ni ishga tushiradi. Bitta yoki ikkita dup ACK tarmoq paketlarni qayta tartiblagani bo'lishi mumkin. TCP'da alohida NAK xabari yo'q: qabul qiluvchi faqat takror ACK yuboradi. RTO esa dup ACK yetarli bo'lmagan holatlarda ishlaydi."
  - q: "REST javobi 3 segment: oxirgisi yo'qoldi. Nega bu yo'qolish o'rtadagisidan ko'ra ancha qimmat?"
    options:
      - "Oqimning oxirgi segmenti PSH bilan ketadi, shuning uchun qayta yuborilmaydi"
      - "Qabul qiluvchi oxirgi segmentni delayed ACK sababli umuman tasdiqlamaydi"
      - "Undan keyin segment yo'q, dup ACK kelmaydi: RTO yoki tail loss probe kutiladi"
      - "Router oqimning oxirgi segmentini navbatdan birinchi bo'lib tashlab yuboradi"
    answer: 2
    explain: "Fast retransmit uchun teshikdan keyin kamida uch segment kerak. Oqim oxirida ularning o'zi yo'q, shuning uchun taymer kutiladi: lokal tarmoqda ham minimal RTO 200 ms. Linux'da TLP (`tcp_early_retrans`) bu kutishni qisqartiradi. Oxirgi segment oddiy qayta yuboriladi va ACK qilinadi; router uni ajratib tashlamaydi."
  - q: "`SRTT = 100 ms`, `RTTVAR = 20 ms`, yangi o'lchov `R' = 140 ms`, minimal RTO 200 ms. Yangilangandan keyin RTO nechchi?"
    options:
      - "140 ms"
      - "205 ms: rttvar = 0.75*20 + 0.25*40 = 25, srtt = 105, rto = 105 + 4*25"
      - "1000 ms, chunki RFC minimal RTO 1 s deydi va Linux ham shuni qiladi"
      - "280 ms: rto = 2 * R'"
    answer: 1
    explain: "Avval `RTTVAR` (eski `SRTT` bilan): 0.75 * 20 + 0.25 * |100 - 140| = 25; keyin `SRTT` = 0.875 * 100 + 0.125 * 140 = 105; RTO = 105 + 4 * 25 = 205 ms. RFC minimal 1 s ni tavsiya qiladi (SHOULD), lekin Linux 200 ms ishlatadi. RTO o'lchovning ikki baravari emas."
  - q: "Provayder serveri javob bermay qoldi, klientda timeout o'rnatilmagan. Linux defaultlari bilan ulanish `ETIMEDOUT` bilan qachon tugaydi?"
    options:
      - "30 soniyadan keyin: `tcp_syn_retries` urinishlari tugaydi"
      - "Darhol: TCP o'lik serverni sezib, ilovaga xato qaytaradi"
      - "Hech qachon: retransmission cheksiz davom etaveradi"
      - "Kamida 15 daqiqadan keyin, `tcp_retries2` = 15 tugagach"
    answer: 3
    explain: "`tcp_syn_retries` faqat ulanish o'rnatilayotganda ishlaydi. O'rnatilgan ulanishda RTO qayta yuborishlar `tcp_retries2` marta davom etadi va backoff tufayli 15 daqiqadan oshadi. TCP serverning o'lganini sezmaydi: u faqat ACK kelmayotganini ko'radi. Cheksiz emas, lekin ilova timeout'i yoki `TCP_USER_TIMEOUT` ancha tezroq tugatadi."
task:
  title: "RTO hisoblagich (RFC 6298, Karn, backoff)"
  prompt: |
    `rtoState(events, minRto)` funksiyasini yozing. `events` - tartib bilan:

    - `{ kind: "rtt", ms }` - segmentning RTT o'lchovi (ms). `retransmitted: true` bo'lsa, o'lchov qayta yuborilgan segmentdan olingan: Karn algoritmi bo'yicha u e'tiborga olinmaydi.
    - `{ kind: "timeout" }` - RTO taymeri tugadi: RTO ikki baravar oshadi (60000 ms dan oshmaydi).

    Qoidalar (RFC 6298): boshlang'ich `rto` 1000 ms, `srtt` yo'q. Birinchi o'lchov `R`: `srtt = R`, `rttvar = R / 2`. Keyingilari: avval `rttvar = 0.75 * rttvar + 0.25 * |srtt - R|`, keyin `srtt = 0.875 * srtt + 0.125 * R`. Har o'lchovdan keyin `rto = srtt + max(1, 4 * rttvar)`, natija `[minRto, 60000]` oralig'iga keltiriladi. Natija `{ srtt, rttvar, rto }`, uch xonali kasrgacha yaxlitlangan; o'lchov bo'lmasa `srtt` `null`, `rttvar` 0.
  lang: ts
  starter: |
    type Ev = { kind: "rtt"; ms: number; retransmitted?: boolean } | { kind: "timeout" };

    // RFC 6298: srtt, rttvar, rto (ms). Boshlang'ich rto 1000 ms, G = 1 ms.
    function rtoState(events: Ev[], minRto = 200): { srtt: number | null; rttvar: number; rto: number } {
      // TODO: rttvar, Karn algoritmi (retransmitted o'lchov o'tkazib yuboriladi), timeout'da rto * 2 (60000 gacha).
      let srtt: number | null = null;
      let rto = 1000;
      for (const e of events) {
        if (e.kind === "timeout") continue;
        srtt = srtt === null ? e.ms : 0.5 * srtt + 0.5 * e.ms;
        rto = Math.max(minRto, 2 * srtt);
      }
      const r = (x: number) => Math.round(x * 1000) / 1000;
      return { srtt: srtt === null ? null : r(srtt), rttvar: 0, rto: r(rto) };
    }

    const m = (ms: number, retransmitted = false): Ev => ({ kind: "rtt", ms, retransmitted });
    const T: Ev = { kind: "timeout" };
    console.log(JSON.stringify(rtoState([m(100)])));
    console.log(JSON.stringify(rtoState([m(100), m(140), m(100)])));
    console.log(JSON.stringify(rtoState([m(100), T, T, T])));
  solution: |
    type Ev = { kind: "rtt"; ms: number; retransmitted?: boolean } | { kind: "timeout" };

    // RFC 6298: srtt, rttvar, rto (ms). Boshlang'ich rto 1000 ms, G = 1 ms.
    function rtoState(events: Ev[], minRto = 200): { srtt: number | null; rttvar: number; rto: number } {
      let srtt: number | null = null;
      let rttvar = 0;
      let rto = 1000;
      for (const e of events) {
        if (e.kind === "timeout") {
          rto = Math.min(rto * 2, 60000); // exponential backoff
          continue;
        }
        if (e.retransmitted) continue; // Karn: qayta yuborilgan segmentdan o'lchov olinmaydi
        if (srtt === null) {
          srtt = e.ms;
          rttvar = e.ms / 2;
        } else {
          rttvar = 0.75 * rttvar + 0.25 * Math.abs(srtt - e.ms); // eski srtt bilan
          srtt = 0.875 * srtt + 0.125 * e.ms;
        }
        rto = Math.min(60000, Math.max(minRto, srtt + Math.max(1, 4 * rttvar)));
      }
      const r = (x: number) => Math.round(x * 1000) / 1000;
      return { srtt: srtt === null ? null : r(srtt), rttvar: r(rttvar), rto: r(rto) };
    }

    const m = (ms: number, retransmitted = false): Ev => ({ kind: "rtt", ms, retransmitted });
    const T: Ev = { kind: "timeout" };
    console.log(JSON.stringify(rtoState([m(100)])));
    console.log(JSON.stringify(rtoState([m(100), m(140), m(100)])));
    console.log(JSON.stringify(rtoState([m(100), T, T, T])));
  solutionNotes: |
    - Bir xil tartib muhim: `rttvar` eski `srtt` bilan yangilanadi, so'ng `srtt`. Aks holda tebranish noto'g'ri chiqadi.
    - Karn qoidasi kodda bitta shart: `retransmitted` o'lchov holatni umuman o'zgartirmaydi (RTO'ni ham).
    - `timeout` faqat `rto` ni ikki baravar qiladi va `srtt`, `rttvar` ga tegmaydi; keyingi yangi o'lchov esa RTO'ni formuladan qaytadan hisoblaydi va backoff'ni bekor qiladi.
    - `max(1, 4 * rttvar)` - RFC dagi `max(G, K * RTTVAR)`, `G` = 1 ms; pastki chegara `minRto` Linux'da 200 ms, RFC tavsiyasi 1000 ms.
  checklist:
    - "Birinchi o'lchovda `rttvar = R / 2`"
    - "`rttvar` `srtt` yangilanishidan oldin hisoblanadi"
    - "Qayta yuborilgan segment o'lchovi o'tkazib yuboriladi"
    - "`timeout` RTO'ni ikki baravar qiladi, 60000 ms bilan cheklangan"
    - "RTO `minRto` dan kichik emas"
---

## Muammo

To'lov provayderiga so'rov yuboradigan servisingiz odatda 60 ms da javob oladi. Lekin so'rovlarning bir qismi aynan 260 ms, ba'zilari 1.2 soniya, juda kamdan-kam hollarda esa 30 soniyadan keyin `ETIMEDOUT` bilan tugaydi. Logda xato yo'q, DNS to'g'ri, provayderning o'z monitoringi "hammasi yaxshi" deydi. Ikkinchi holat: provayderning serveri ishlamay qoldi, lekin sizning HTTP klientingiz timeout o'rnatilmagani uchun 15 daqiqa kutib turadi.

Ikkala holat ham bitta mexanizmdan: paket yo'qolganda TCP uni qachon va qanday qayta yuborishi. Tarmoq yo'qotgan paketni IP qayta yubormaydi (1-dars), buni TCP qiladi, va qarori "qachon" degan savolga bog'liq. Juda erta qayta yuborsa, tarmoqni keraksiz dublikatlar bilan to'ldiradi. Juda kech qayta yuborsa, ilova soniyalab kutadi. Bu darsda shu "qachon" ni belgilaydigan ikki mexanizmni ko'ramiz: taymer (RTO) va duplicate ACK (fast retransmit).

## Asosiy g'oya

Yuboruvchi paket yo'qolganini to'g'ridan-to'g'ri bilmaydi, u faqat ACK'lar kelmayotganini ko'radi. Ikkita signal bor:

1. **Taymer.** Segment yuborilgach, javob kutish uchun taymer ishga tushadi. U **RTO** (retransmission timeout) dan keyin tugasa, eng eski tasdiqlanmagan segment qayta yuboriladi. Bu har holatda ishlaydi, lekin sekin.
2. **Duplicate ACK.** Qabul qiluvchi tartibsiz segment olsa, oxirgi to'g'ri tartibdagi baytni takror tasdiqlaydi. Bitta teshik ortidagi har segment yana bitta xuddi shunday ACK keltiradi. Uchinchi takror ACK kelganda yuboruvchi taymerni kutmasdan yo'qolgan segmentni qayta yuboradi: **fast retransmit**.

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    C->>S: seq 1
    C-xS: seq 1001 yo'qoldi
    C->>S: seq 2001
    C->>S: seq 3001
    C->>S: seq 4001
    S->>C: ack 1001
    S->>C: ack 1001 dup 1
    S->>C: ack 1001 dup 2
    S->>C: ack 1001 dup 3
    C->>S: seq 1001 qayta
    S->>C: ack 5001
```

### RTO qanday hisoblanadi

RTO RTT'ga moslashishi kerak: lokal tarmoqda 200 ms kutish behuda, sun'iy yo'ldosh aloqasida esa 200 ms juda erta. RFC 6298 ikki qiymatni yuritadi: **SRTT** (silliqlangan RTT) va **RTTVAR** (RTT tebranishi). Birinchi o'lchovdan `R`:

- `SRTT = R`, `RTTVAR = R / 2`, `RTO = SRTT + max(G, 4 * RTTVAR)`.

Keyingi har `R'` uchun (tartib muhim: avval `RTTVAR`, keyin `SRTT`):

- `RTTVAR = 0.75 * RTTVAR + 0.25 * |SRTT - R'|`
- `SRTT = 0.875 * SRTT + 0.125 * R'`
- `RTO = SRTT + max(G, 4 * RTTVAR)`

`G` - taymer aniqligi (bu yerda 1 ms deb olamiz). Koeffitsiyentlar (1/8, 1/4, 4) RFC 6298 da tavsiya etilgan. Hech qanday o'lchov bo'lmagan paytda RTO 1 soniya.

### Karn algoritmi

Segment qayta yuborilgan va keyin ACK kelgan bo'lsa, bu ACK birinchi yuborishnimi, qayta yuborishnimi tasdiqlayapti? Noma'lum. Noto'g'ri tanlansa, RTT ikki baravar katta yoki yolg'on kichik chiqadi. **Karn algoritmi** (Karn va Partridge, 1987; RFC 6298 3-bo'lim) oddiy: qayta yuborilgan segmentdan RTT o'lchanmaydi. Istisno: timestamps option yoqilgan bo'lsa, har ACK qaysi yuborishga tegishli ekanini o'zi ko'rsatadi (45-darsda batafsil).

### Exponential backoff

RTO tugab segment qayta yuborilsa, yangi taymer **ikki baravar** uzun qo'yiladi: RTO = RTO * 2 (RFC 6298 5.5). Sabab: agar taymer tugagan bo'lsa-yu, aslida tarmoq tiqilgani uchun paket kechikayotgan bo'lsa, tez-tez qayta yuborish ahvolni yomonlashtiradi. Backoff yangi o'lchov kelgunga qadar saqlanadi: Karn bilan birga bu muhim, chunki qayta yuborilgan segmentning ACK'i RTT'ni yangilamaydi va RTO "oshgan" holda qoladi.

## Chuqurroq: konstantalar, Linux va yo'qolish aniqlash

### Taymer qoidalari (RFC 6298 5-bo'lim)

| Qoida | Mazmuni |
|---|---|
| 5.1 | ma'lumot yuborilganda taymer ishlamayotgan bo'lsa, RTO ga qo'yiladi |
| 5.2 | hamma yuborilgan ma'lumot tasdiqlansa, taymer to'xtatiladi |
| 5.3 | yangi ma'lumotni tasdiqlovchi ACK kelganda taymer qayta ishga tushadi |
| 5.4-5.6 | taymer tugasa: eng eski segment qayta yuboriladi, RTO ikki baravar, taymer qayta qo'yiladi |
| 5.7 | SYN taymeri tugagan bo'lsa va RTO 3 soniyadan kichik bo'lsa, handshake'dan keyin 3 soniyaga ko'tariladi |

RFC bo'yicha RTO 1 soniyadan kichik bo'lmasligi kerak (SHOULD), yuqori chegara ixtiyoriy va kamida 60 soniya. Linux esa pastki chegarani 200 ms qiladi: real ulanishda `ss -ti` `rto:204` ko'rsatdi (200 ms + o'lchangan qiymat). Maxsus yo'nalish uchun `ip route` ning `rto_min` parametri bor (`ip route help` chiqishida ko'rinadi), lekin odatda uni o'zgartirish shart emas.

### Duplicate ACK va fast retransmit

RFC 5681 bo'yicha ACK shartlar to'liq bajarilganda duplicate hisoblanadi: yuboruvchida tasdiqlanmagan ma'lumot bor, ACK ma'lumot olib yurmaydi, SYN va FIN o'chiq, ACK raqami avvalgi eng katta ACK ga teng va e'lon qilingan oyna o'zgarmagan. Oyna o'zgargan ACK (masalan window update) dup ACK emas. Uch dup ACK (RFC 5681 3.2) yo'qolgan segmentni qayta yuborishga sabab bo'ladi, `ssthresh` kamaytiriladi va fast recovery boshlanadi (50-darsda batafsil). Nega aynan uch? Tarmoq paketlarni ba'zan qayta tartiblaydi: bitta yoki ikkita dup ACK shunchaki kechikkan paket bo'lishi mumkin, uchtasi esa yo'qolishga ishonarliroq belgi. Linux'da bu `net.ipv4.tcp_reordering` (default 3, hujjatdagi "initial reordering level") bilan bog'liq va u tarmoqda tartibsizlik ko'p bo'lsa dinamik oshadi.

Qabul qiluvchi tartibsiz segmentni darhol tasdiqlashi kerak (RFC 5681 4.2), shuning uchun delayed ACK dup ACK'larni kechiktirmaydi.

### Fast retransmit ishlamaydigan joylar

Dup ACK'lar uchun teshikdan keyin kamida uch segment kelishi kerak. Bu uch holatda bajarilmaydi:

- yo'qolgan segment oqimning **oxirida** (tail loss): keyin segment yo'q, demak dup ACK ham yo'q. Faqat RTO yordam beradi;
- oyna yoki `cwnd` juda kichik (bir-ikki segment yo'lda): uchta dup ACK yig'ilmaydi;
- ACK'lar o'zi yo'qoladi yoki qabul qiluvchi ularni birlashtiradi.

Qisqa so'rov-javob (REST chaqiruvi) oqimlari aynan shunday: javob 2-3 segmentdan iborat, oxirgisi yo'qolsa RTO kutiladi. Shuning uchun Linux **tail loss probe** (TLP) qo'shgan: oxirgi segmentdan keyin RTO'dan qisqaroq taymer (PTO) tugasa, oxirgi segment qayta yuboriladi va RTO'ni chetlab o'tiladi. Hujjatda `net.ipv4.tcp_early_retrans` (default 3): "TLP RTO'larni fast recovery'ga aylantiradi". Real Linux yo'qolishni aniqlashda RACK (`tcp_recovery`, default bit 0x1 yoqilgan) dan ham foydalanadi: u dup ACK sanash o'rniga yuborish vaqtlariga qaraydi. Laboratoriya modeli faqat klassik RFC 5681/6298 mexanizmlarini qaytaradi, shuning uchun u bu qismlarni ko'rsatmaydi.

### Ulanish qachon "o'ladi"

Retransmission cheksiz davom etmaydi. `net.ipv4.tcp_retries2` (default 15) tirik ulanishda RTO qayta yuborishlar soni: hujjatga ko'ra boshlang'ich RTO `TCP_RTO_MIN` bo'lgan eksponensial backoff 924.6 soniya beradi, ya'ni 15 daqiqadan ko'proq. Ulanish o'rnatilayotganda SYN uchun `net.ipv4.tcp_syn_retries` (default 6, hujjatga ko'ra 127 soniya atrofida) ishlaydi. Ilova qatlamidan chegara: `TCP_USER_TIMEOUT` socket option (tcp.7: yuborilgan ma'lumot tasdiqlanmasdan yoki oyna 0 tufayli yuborilmasdan turishi mumkin bo'lgan eng uzun vaqt, ms; undan keyin ulanish `ETIMEDOUT` bilan yopiladi). Node.js'da `socket.setTimeout()` boshqa narsa: u faqat idle timeout hodisasini beradi va ulanishni o'zi yopmaydi. HTTP klientda so'rov timeout'ini har doim o'zingiz belgilang.

## Misol: laboratoriya

Birinchi tajriba: 10 ta segment (har biri 1000 bayt), RTT 40 ms. Bir holatda 3-segment, ikkinchisida oxirgi segment yo'qoladi (faqat birinchi yuborishda). SACK o'chirilgan, delayed ACK yo'q: klassik mexanizmni toza ko'rish uchun. `tugadi` - oxirgi ACK kelgan vaqt (yuboruvchi tomonidan).

```net run
// Bitta segment yo'qolganda: 10 ta 1000 baytli segment, RTT 40 ms.
function run(lostSeq: number) {
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
  const b = sim.host("server", { ip: "10.0.0.3/24", gateway: "10.0.0.1" });
  const events: { t: number; hodisa: string }[] = [];
  let dropped = false;
  sim.connect(a, b, {
    delay: 20, bandwidth: 10e6,
    drop: (pkt, _n, dir) => {
      const s: any = (pkt as any).data;
      if (dir === 0 && s.len > 0 && s.seq === lostSeq && !dropped) {
        dropped = true;
        events.push({ t: Math.round(sim.now), hodisa: `seq ${s.seq} YO'QOLDI` });
        return true;
      }
      if (dir === 0 && s.len > 0 && s.seq === lostSeq) events.push({ t: Math.round(sim.now), hodisa: `seq ${s.seq} qayta yuborildi` });
      return false;
    },
  });
  b.tcp.listen(9000, () => {}, { mss: 1000, delayedAck: false, sack: false });
  const c = a.tcp.connect("10.0.0.3", 9000, { mss: 1000, sack: false });
  c.on("state", (s) => { if (s === "ESTABLISHED") c.write(10000); });
  sim.run({ until: 3000 });
  const i = c.info();
  let sum = 0, finish = 0; // oxirgi ACK kelgan payt: yuboruvchi tomondan o'lchaymiz
  for (const r of c.trace) { sum += r.acked; if (!finish && sum >= 10000) finish = r.t; }
  return { events, finish: Math.round(finish), dupAcks: i.dupAcks, fast: i.fastRetransmits, timeouts: i.timeouts, rto: i.rto };
}
const middle = run(3001);
const tail = run(9001);
console.log("O'rtadagi segment (seq 3001):", middle.events, `tugadi: ${middle.finish} ms, dupACK: ${middle.dupAcks}, fast retransmit: ${middle.fast}, RTO: ${middle.timeouts}`);
console.log("Oxirgi segment (seq 9001):", tail.events, `tugadi: ${tail.finish} ms, dupACK: ${tail.dupAcks}, fast retransmit: ${tail.fast}, RTO: ${tail.timeouts}`);
```

```text
O'rtadagi segment (seq 3001): [
  {
    "t": 43,
    "hodisa": "seq 3001 YO'QOLDI"
  },
  {
    "t": 87,
    "hodisa": "seq 3001 qayta yuborildi"
  }
] tugadi: 127 ms, dupACK: 6, fast retransmit: 1, RTO: 0
Oxirgi segment (seq 9001): [
  {
    "t": 48,
    "hodisa": "seq 9001 YO'QOLDI"
  },
  {
    "t": 288,
    "hodisa": "seq 9001 qayta yuborildi"
  }
] tugadi: 328 ms, dupACK: 0, fast retransmit: 0, RTO: 1
```

O'rtadagi segment `drop` bilan aniq tashlandi (43 ms da). Undan keyingi segmentlar teshik hosil qildi, server oltita dup ACK yubordi, uchinchisi yetgach (87 ms da) yuboruvchi segmentni qayta yubordi va 127 ms da hammasi tasdiqlandi: bitta RTT dan sal ko'p. Oxirgi segment tashlanganda keyin hech narsa yo'q: dup ACK 0 ta, RTO tugashini kutish kerak (o'sha payt RTO 240 ms), natijada 328 ms: yo'qolish joyi tufayli 2.5 baravardan ko'p sekin. Bu "260 ms" kabi aniq takrorlanuvchi kechikishlarning sababi: bir xil yo'qolish, lekin qisqa oqimning oxirida.

Ikkinchi tajriba: bir segment ketma-ket to'rt marta yo'qoladi. RTO qanday o'sadi va yangi ACK keyin RTO'ni qaytaradimi (Karn)? `trace` jadvalida har ACK va har taymer tugashi qatori bor.

```net run
// Bir segment ketma-ket 4 marta yo'qoladi: RTO ikki baravar o'sadi.
const sim = new net.Sim({ seed: 1 });
const a = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
const b = sim.host("server", { ip: "10.0.0.3/24", gateway: "10.0.0.1" });
let lost = 0;
const sent: number[] = [];
sim.connect(a, b, {
  delay: 20,
  drop: (pkt, _n, dir) => {
    const s: any = (pkt as any).data;
    if (dir === 0 && s.len > 0) {
      sent.push(Math.round(sim.now));
      if (s.seq === 1001 && lost < 4) { lost++; return true; }
    }
    return false;
  },
});
b.tcp.listen(9000, () => {}, { delayedAck: false });
const c = a.tcp.connect("10.0.0.3", 9000);
c.on("state", (s) => {
  if (s === "ESTABLISHED") { c.write(1000); sim.after(100, () => c.write(1000)); }
});
sim.run({ until: 10000 });
const rows = c.trace.map((r) => ({ t: Math.round(r.t), acked: r.acked, srtt: r.srtt && +r.srtt.toFixed(1), rto: +r.rto.toFixed(1), cwnd: r.cwnd, state: r.state }));
net.table(rows);
console.log("segment yuborilgan vaqtlar:", sent.join(", "));
console.log("oraliqlar:", sent.slice(1).map((t, i) => t - sent[i]).join(", "));
```

```text
 t    | acked | srtt | rto  | cwnd  | state
------+-------+------+------+-------+------------
 80   | 1000  | 40   | 200  | 14600 | slow-start
 340  | 0     | 40   | 400  | 1460  | slow-start
 740  | 0     | 40   | 800  | 1460  | slow-start
 1540 | 0     | 40   | 1600 | 1460  | slow-start
 3140 | 0     | 40   | 3200 | 1460  | slow-start
 3180 | 1000  | 40   | 3200 | 2460  | slow-start
segment yuborilgan vaqtlar: 40, 140, 340, 740, 1540, 3140
oraliqlar: 100, 200, 400, 800, 1600
```

Birinchi qator: 80 ms da birinchi 1000 bayt tasdiqlandi, `srtt` 40 ms, RTO esa minimal 200 ms (formula 40 + 4 * 20 = 120 ms bergan bo'lardi, lekin pastki chegara 200). Ikkinchi segment 140 ms da yuborilib yo'qoladi: 340, 740, 1540 va 3140 ms da to'rt marta qayta yuboriladi, oraliqlar 200, 400, 800, 1600 ms. Har taymer tugashida `cwnd` 1 segmentga (1460 bayt) tushadi. Oxirgi qayta yuborish yetib borgach (3180 ms), ACK keladi, lekin `rto` 3200 ms da qoladi: bu qayta yuborilgan segmentning ACK'i, Karn bo'yicha RTT o'lchanmaydi. RTO yangi (qayta yuborilmagan) segmentning ACK'idan keyingina 200 ms ga qaytadi.

Real Linux'da shu holat. Ikki network namespace, server tomonda nftables qoidasi mijozning ma'lumot segmentlarini tashlaydi (`tcpdump` qoidadan oldin ushlaydi, shuning uchun yo'qolgan segmentlarning o'zi ham ko'rinadi). Mijoz 100 baytli ikkinchi yozishni yuboradi, 3 soniyadan keyin qoida o'chiriladi:

```bash
ip netns exec l44s nft add table inet t44
ip netns exec l44s nft "add chain inet t44 c { type filter hook input priority 0; }"
ip netns exec l44s nft add rule inet t44 c tcp dport 9000 drop
ip netns exec l44s tcpdump -i v44b -nn -w l44.pcap tcp port 9000
tcpdump -r l44.pcap -nn -ttt
```

```text
 00:00:00.000003 S > C: Flags [.], ack 101, win 64, length 0
 00:00:00.354391 C > S: Flags [P.], seq 101:201, ack 1, win 63, length 100
 00:00:00.208174 C > S: Flags [P.], seq 101:201, ack 1, win 63, length 100
 00:00:00.212094 C > S: Flags [P.], seq 101:201, ack 1, win 63, length 100
 00:00:00.431952 C > S: Flags [P.], seq 101:201, ack 1, win 63, length 100
 00:00:00.831901 C > S: Flags [P.], seq 101:201, ack 1, win 63, length 100
 00:00:01.660058 C > S: Flags [P.], seq 101:201, ack 1, win 63, length 100
 00:00:00.000015 S > C: Flags [.], ack 201, win 64, length 0
```

(Options qisqartirilgan; birinchi qator - oldingi paketdan o'tgan vaqt.) Bitta `seq 101:201` segmenti oltita marta ketdi. Oraliqlar: 0.208, 0.212, 0.432, 0.832, 1.660 soniya. Oxirgi to'rttasida har oraliq oldingisidan ikki baravar atrofida (RTO 200 ms minimumdan boshlab ikki baravar o'sadi), birinchi 0.208 soniya esa RTO emas. Mijoz tomonda hisoblagichlar buni tasdiqladi (`nstat -az`, mijoz namespace'da, 3 soniyadan keyin):

```text
TcpRetransSegs                  4                  0.0
TcpExtTCPTimeouts               3                  0.0
TcpExtTCPLossProbes             1                  0.0
```

To'rtta qayta yuborishdan bittasi TLP (tail loss probe), uchtasi RTO. Ya'ni Linux RTO'dan oldin bitta probe yuborgan. `ss -tin` shu paytda `rto:1632 backoff:3` ko'rsatdi: RTO 204 ms dan uch marta ikki baravar oshgan (204 * 8 = 1632).

### Mashq: RTO hisoblagich

`rtoState` funksiyasini yozing: RTT o'lchovlari va taymer tugashlari ketma-ketligidan `srtt`, `rttvar`, `rto` ni hisoblang. Starter oddiy o'rtacha olib, `rttvar`, Karn va backoff'ni hisobga olmaydi.

```net run
type Ev = { kind: "rtt"; ms: number; retransmitted?: boolean } | { kind: "timeout" };

// RFC 6298: srtt, rttvar, rto (ms). Boshlang'ich rto 1000 ms, G = 1 ms.
function rtoState(events: Ev[], minRto = 200): { srtt: number | null; rttvar: number; rto: number } {
  // TODO: rttvar, Karn algoritmi (retransmitted o'lchov o'tkazib yuboriladi), timeout'da rto * 2 (60000 gacha).
  let srtt: number | null = null;
  let rto = 1000;
  for (const e of events) {
    if (e.kind === "timeout") continue;
    srtt = srtt === null ? e.ms : 0.5 * srtt + 0.5 * e.ms;
    rto = Math.max(minRto, 2 * srtt);
  }
  const r = (x: number) => Math.round(x * 1000) / 1000;
  return { srtt: srtt === null ? null : r(srtt), rttvar: 0, rto: r(rto) };
}

const m = (ms: number, retransmitted = false): Ev => ({ kind: "rtt", ms, retransmitted });
const T: Ev = { kind: "timeout" };
console.log(JSON.stringify(rtoState([m(100)])));
console.log(JSON.stringify(rtoState([m(100), m(140), m(100)])));
console.log(JSON.stringify(rtoState([m(100), T, T, T])));
```

```net test
const q = (e: Ev[], min = 200) => JSON.stringify(rtoState(e, min));
check("birinchi o'lchov: srtt = R, rttvar = R / 2, rto = srtt + 4 * rttvar", () => q([m(100)]) === '{"srtt":100,"rttvar":50,"rto":300}');
check("keyingi o'lchovlar: avval rttvar, keyin srtt yangilanadi", () => q([m(100), m(140), m(100)]) === '{"srtt":104.375,"rttvar":36.875,"rto":251.875}');
check("pastki chegara minRto", () => q([m(40)]) === '{"srtt":40,"rttvar":20,"rto":200}');
check("Karn: qayta yuborilgan segmentdan o'lchov olinmaydi", () => q([m(100), m(500, true), m(100)], 1) === '{"srtt":100,"rttvar":37.5,"rto":250}');
check("timeout rto ni ikki baravar oshiradi", () => q([m(100), T, T, T]) === '{"srtt":100,"rttvar":50,"rto":2400}');
check("yangi o'lchov backoff'ni bekor qiladi, rto 60000 dan oshmaydi", () => q([m(100), T, T, m(120)], 1) === '{"srtt":102.5,"rttvar":42.5,"rto":272.5}' && rtoState([T, T, T, T, T, T, T, T, T, T, T]).rto === 60000);
```

## Qachon qo'llamaslik kerak

**RTO'ni qo'lda pasaytirish.** `rto_min` ni 200 ms dan keskin kamaytirish tarmoqda kechikish sakrasa (Wi-Fi, mobil tarmoq, ma'lumotlar markazidan tashqari) keraksiz qayta yuborishlarga olib keladi. Bunday spurious retransmission'lar tarmoqni yuklaydi va `cwnd` ni asossiz kamaytiradi. 200 ms Internet uchun muvozanatli tanlov; yagona ma'lumotlar markazi ichida alohida sozlash mumkin, lekin buning uchun o'lchov kerak.

**"Paket yo'qolishi kam, demak muhim emas".** Yo'qolish 1% bo'lsa ham, qisqa so'rov-javob uchun bu muhim: yo'qolish oqim oxiriga tushsa RTO kutiladi va p99 kechikish aynan shu 200 ms ga o'xshash sakrashlardan iborat bo'ladi. O'rtacha qiymat buni yashiradi.

**Kechikishni "tarmoq sekin" deb talqin qilish.** Bir xil raqamli kechikishlar (200-260 ms, 1 s, 3 s) tarmoq tezligi emas, taymer qiymatlari: 200 ms (minimal RTO), 1 s (boshlang'ich RTO, SYN yo'qolsa u 1 s dan keyin qayta yuboriladi), 3 s (SYN qayta yuborilgan bo'lsa, handshake'dan keyin RTO 3 s ga ko'tariladi, RFC 6298 5.7). Kechikish gistogrammasida shunday cho'qqilar bo'lsa, yo'qolishni qidiring.

**Taymerni ilova qatlamida takrorlash.** HTTP klientda 100 ms timeout qo'yib qayta urinish TCP'ning o'z retransmission'idan oldin ishlaydi va yo'qolgan paketni TCP tuzatishidan oldin yangi ulanish ochadi. Timeout'ni RTT va RTO dan sezilarli katta qiling (p99 + zaxira), retry'ni esa idempotent so'rovlar bilan cheklang.

**ETIMEDOUT kutish.** Timeout'siz klient o'lik serverni 15 daqiqa kutadi (`tcp_retries2`). Hal: so'rov timeout'i yoki `TCP_USER_TIMEOUT`, `tcp_retries2` ni global kamaytirish esa hamma ulanishga ta'sir qiladi.

## Production'da

- `nstat -az | grep -E "Retrans|Timeouts|LossProbes|FastRetrans"`: `TcpRetransSegs` (jami), `TcpExtTCPTimeouts` (RTO), `TcpExtTCPLossProbes`, `TcpExtTCPFastRetrans`. Retransmission ulushi = `RetransSegs / OutSegs` (`/proc/net/snmp`, `Tcp:` qatori). Bu ulush doimiy noldan katta bo'lsa, yo'lda yo'qolish bor.
- `ss -ti dst <ip>`: `rto`, `backoff` (RTO'lar ketma-ketligi, noldan katta bo'lsa ulanish hozir yo'qolishdan aziyat chekyapti), `retrans:<hozir>/<jami>`, `rtt:<srtt>/<rttvar>`, `unacked`. `ss -tin state established` har host uchun.
- `tcpdump -w` bilan yozib, `tshark -Y tcp.analysis.retransmission` (shuningdek `tcp.analysis.fast_retransmission`, `tcp.analysis.duplicate_ack`) filtri bilan bir xil `seq` ning takror ko'rinishini qidiring.
- Kechikish ko'tarilishi doimiy (har so'rovda) emas, har N-so'rovda qaytsa: gistogramma cho'qqilarini minimal RTO (200 ms), 1 s va 3 s bilan solishtiring.
- Timeout'lar: HTTP klientda connect, response va umumiy timeout'ni alohida belgilang; ulanish puli (DB, HTTP agent) uchun ham.
- Tarmoq jamoasi bilan: yo'qolish yo'lning qaysi qismida ekanini `mtr` va ikki tomonda bir vaqtdagi `tcpdump` bilan aniqlang (qaysi tomon yuborgan, qaysi tomon qabul qilgan).

## Xulosa

- TCP yo'qolishni ikki yo'l bilan aniqlaydi: taymer (RTO) va uch duplicate ACK (fast retransmit). Birinchisi sekin, ikkinchisi bir RTT atrofida.
- RTO = SRTT + max(G, 4 * RTTVAR), SRTT va RTTVAR har RTT o'lchovida yangilanadi (RFC 6298); Linux pastki chegarasi 200 ms.
- Karn algoritmi: qayta yuborilgan segmentning ACK'idan RTT o'lchanmaydi (timestamps bo'lmasa).
- Taymer tugasa RTO ikki baravar oshadi (exponential backoff) va yangi o'lchov kelgunga qadar shunday qoladi.
- Oqim oxiridagi yo'qolish dup ACK keltirmaydi: RTO kutiladi (Linux'da TLP buni qisqartiradi), shuning uchun qisqa so'rovlarda p99 sakrashlari paydo bo'ladi.
- Ilova qatlamida timeout o'rnating: `tcp_retries2` bilan o'lik ulanish 15 daqiqadan ko'proq yashaydi.
