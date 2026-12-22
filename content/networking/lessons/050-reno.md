---
n: 50
slug: reno
title: "Slow start, congestion avoidance va fast recovery (Reno, NewReno)"
summary: "TCP yuboruvchisi cwnd ni qanday boshqaradi: slow start (har RTT da ikki baravar), congestion avoidance (har RTT da 1 segment), ssthresh, 3 duplicate ACK'da fast retransmit va fast recovery, RTO'da 1 segmentga qaytish (RFC 5681). Reno bitta oynadagi bir nechta yo'qotishda nega timeout'ga tushadi va NewReno (RFC 6582) partial ACK bilan buni qanday hal qiladi, SACK (RFC 6675) nimani qo'shadi. Laboratoriyada arra tishi grafigi chiziladi, Reno, NewReno va SACK bitta oynadagi uch yo'qotishda taqqoslanadi, real ss -ti chiqishi o'qiladi."
duration: 50
sources:
  - id: rfc5681
    note: "3.1: slow start va congestion avoidance formulalari, ssthresh tenglamasi (4), RTO'dan keyin loss window; 3.2: fast retransmit va fast recovery qadamlari; 4.1: bo'sh turgan ulanishni qayta boshlash"
  - id: rfc6582
    note: "Reno'ning bir oynadagi bir nechta yo'qotishdagi muammosi, recover o'zgaruvchisi, partial va full ACK, 3.2 (3-qadam) cwnd deflation"
  - id: rfc6675
    note: "SACK asosidagi tiklanish: pipe o'zgaruvchisi bilan teshiklarni qayta yuborish"
quiz:
  - q: "Yangi ulanishda cwnd 10 segment (14600 bayt), RTT 80 ms, 300 KB javob yuboriladi, yo'qotish yo'q, link tez. Slow start har RTT da cwnd'ni ikki baravar oshirsa, javob nechta RTT'da yuboriladi (handshake'siz)?"
    options:
      - "1 RTT: link tez bo'lgani uchun hamma ma'lumot bir oynada ketadi"
      - "4 RTT: oynalar 14.6, 29.2, 58.4 va 116.8 KB, shu yetadi"
      - "5 RTT: 10, 20, 40, 80, 160 segmentlik oynalar kerak bo'ladi"
      - "21 RTT: cwnd har RTT'da faqat 1 segmentdan oshib boradi"
    answer: 2
    explain: "Slow start'da yuborilgan oynalar 10, 20, 40, 80, 160 segment, kumulyativ 14.6, 43.8, 102.2, 219 va 453 KB. 300 KB to'rtinchi RTT oxirida hali yetmagan (219 KB), beshinchisida tugaydi. Ya'ni 80 ms RTT'da 400 ms, link 100 Mbit/s bo'lsa ham (uzatish 25 ms atrofida). 1 RTT javobi cwnd'ni hisobga olmaydi, 21 RTT javobi congestion avoidance'ni slow start bilan adashtiradi, 4 RTT javobidagi to'rtta oyna yig'indisi esa atigi 219 KB, 300 KB ga yetmaydi."
  - q: "Reno yuboruvchisi 3 ta duplicate ACK oldi. FlightSize 40 segment edi. ssthresh va cwnd (fast retransmit bosqichida, SMSS birliklarida) nimaga teng bo'ladi?"
    options:
      - "ssthresh = 20, cwnd = 23 (ya'ni ssthresh + 3)"
      - "ssthresh = 40, cwnd = 1 (RTO'dagi kabi)"
      - "ssthresh = 20, cwnd = 1 (slow start'dan)"
      - "ssthresh = 10, cwnd = 13 (chorak va + 3)"
    answer: 0
    explain: "RFC 5681 (4) tenglamasi: ssthresh = max(FlightSize/2, 2*SMSS) = 20. Fast retransmit'da cwnd = ssthresh + 3*SMSS = 23: uch duplicate ACK uch segment tarmoqdan chiqqanini bildiradi. cwnd = 1 faqat RTO'da bo'ladi. 40 va 10 qiymatlari formulaga mos emas."
  - q: "Laboratoriyada bitta oynadagi uch yo'qotishda Reno (SACK'siz) RTO'ga tushdi va NewReno (SACK'siz) tushmadi. Nima farq qildi?"
    options:
      - "NewReno har yo'qotishda cwnd'ni kamroq kamaytiradi, shuning uchun ACK oqimi to'xtab qolmaydi"
      - "NewReno partial ACK'da keyingi teshikni darhol yuboradi, Reno recovery'dan chiqadi"
      - "NewReno SACK bloklaridan teshiklarni biladi, Reno esa faqat cumulative ACK'ga tayanadi"
      - "NewReno RTO qiymatini uzaytiradi, shuning uchun duplicate ACK'lar kelishga ulguradi"
    answer: 1
    explain: "Ikkalasida ham SACK o'chirilgan edi, shuning uchun farq SACK'da emas. Farq faqat tiklanish mantig'ida: NewReno recovery'da qoladi va har partial ACK'da (recover'gacha yetmagan ACK) navbatdagi teshikni qayta yuboradi (RFC 6582). Reno bitta qayta yuborishdan keyin recovery'dan chiqadi va qolgan teshiklar uchun yangi duplicate ACK ololmay, RTO kutadi. cwnd'ni kamaytirish miqdori ikkalasida bir xil (ssthresh = FlightSize/2), RTO qiymati ham o'zgarmaydi."
  - q: "Ulanish uzoq muddat bo'sh turdi (RTO'dan uzoq), keyin yana ma'lumot yuboriladi. `net.ipv4.tcp_slow_start_after_idle = 1` (default). Nima bo'ladi va bu keep-alive pool uchun nimani anglatadi?"
    options:
      - "cwnd saqlanadi: ulanish yopilmagan, demak birinchi javob to'liq oynada ketadi"
      - "Ulanish kernel tomonidan yopiladi va pool keyingi so'rovga yangisini ochadi"
      - "cwnd boshlang'ich oynagacha tushadi: pool'dagi ulanish yana slow start'dan o'tadi"
      - "ssthresh nolga tushadi va ulanish congestion avoidance bilan sekin davom etadi"
    answer: 2
    explain: "Kernel hujjatiga ko'ra, yoqilgan bo'lsa RFC 2861 xatti-harakati: bo'sh turish davri RTO bilan o'lchanadi va cwnd muddati tugaydi (RFC 5681 4.1: cwnd min(IW, cwnd) ga tushiriladi). Shuning uchun kam ishlatiladigan pool ulanishida birinchi katta javob yana bir necha RTT oladi. Sozlamani 0 qilish mumkin, lekin bo'sh turgandan keyingi katta burst xavfi paydo bo'ladi."
  - q: "Congestion avoidance'da cwnd = 40 segment. Har ACK'da `cwnd += SMSS*SMSS/cwnd` formulasi bilan o'sadi. Bitta RTT davomida 40 ta ACK keladi (delayed ACK yo'q). Oyna qanchaga o'sadi?"
    options:
      - "40 segmentga: har ACK bitta segment qo'shadi"
      - "20 segmentga: oyna yarmiga oshadi"
      - "O'smaydi, chunki o'sish faqat slow start'da bo'ladi"
      - "1 segmentga: 40 ACK x (1/40) segment"
    answer: 3
    explain: "Har ACK cwnd'ning 1/cwnd ulushicha segment qo'shadi, cwnd ta ACK'da jami 1 segment. Shuning uchun congestion avoidance chiziqli (+1 segment/RTT), slow start esa eksponensial (har ACK +1 segment, ya'ni RTT da ikki baravar). Har ACK'da butun segment qo'shish, ya'ni 40 segmentga o'sish, slow start qoidasi."
  - q: "Reno'da fast recovery paytida har keyingi duplicate ACK'da cwnd 1 SMSS ga oshiriladi (inflation). Bu nima uchun kerak?"
    options:
      - "Tiklanishni tezlashtirish uchun: cwnd recovery oxirigacha doimiy ravishda o'sib borishi kerak"
      - "Dup ACK bitta segment tarmoqdan chiqqanini bildiradi: o'rniga yangisini yuborish mumkin"
      - "Har dup ACK qabul qiluvchi oynasi kattalashganini bildiradi: cwnd shunga moslanadi"
      - "Timeout'ning oldini olish uchun: cwnd oshganda RTO taymeri ham qaytadan ishga tushadi"
    answer: 1
    explain: "Yo'qotilgan segment recovery'ni to'xtatib turadi, lekin duplicate ACK'lar yo'ldagi segmentlar yetib borayotganini ko'rsatadi. cwnd'ni shuncha oshirish yuboruvchiga yangi ma'lumot chiqarishga imkon beradi va tarmoqda ssthresh atrofida ma'lumot saqlanadi. Yangi ma'lumotni tasdiqlovchi ACK kelganda cwnd = ssthresh ga qaytariladi (deflation)."
  - q: "`ss -ti` da ulanish uchun `cwnd:10 ssthresh:7` ko'rinyapti va `retrans:0/12`. Bu qanday holatdan darak beradi?"
    options:
      - "Slow start tugagan, congestion avoidance ishlayapti; 12 ta qayta yuborish bo'lgan"
      - "Ulanish tez o'sib bormoqda: cwnd slow start'da, hozir 12 ta segment qayta ketyapti"
      - "Yuborish to'xtatilgan: retrans 0 bo'lgani uchun cwnd ham amalda nolga teng"
      - "ssthresh hali o'rnatilmagan: 7 bu boshlang'ich qiymat, yo'qotish bo'lmagan"
    answer: 0
    explain: "cwnd (10) ssthresh (7) dan katta, demak slow start tugagan va congestion avoidance ishlayapti. ssthresh cheksiz (juda katta) emas, demak ulanishda kamida bitta yo'qotishdan keyingi kamayish bo'lgan. `retrans:0/12` joriy qayta yuborilayotgan 0 ta, umrida jami 12 ta qayta yuborilgan degani."
task:
  title: "Reno cwnd modeli"
  prompt: |
    `renoRounds(events, ssthresh0)` funksiyasini yozing. Har belgi - bitta RTT, funksiya har RTT boshidagi cwnd'ni (segment) massivda qaytaradi.

    - Boshida `cwnd = 1`, `ssthresh = ssthresh0`.
    - Belgi `.` (yo'qotishsiz RTT): `cwnd < ssthresh` bo'lsa slow start, `cwnd = min(2 * cwnd, ssthresh)`; aks holda `cwnd += 1`.
    - Belgi `L` (3 duplicate ACK, fast recovery): `ssthresh = max(floor(cwnd / 2), 2)`, `cwnd = ssthresh`.
    - Belgi `T` (RTO): `ssthresh = max(floor(cwnd / 2), 2)`, `cwnd = 1`.
    - Natijaga cwnd belgi ishlovidan oldin yoziladi (RTT boshidagi qiymat).

    Testlar boshqa belgilar qatori va boshqa `ssthresh0` bilan tekshiradi.
  lang: ts
  starter: |
    // events: "." yo'qotishsiz RTT, "L" fast recovery, "T" RTO.
    // Har RTT boshidagi cwnd (segment) massivini qaytaring.
    function renoRounds(events: string, ssthresh0: number): number[] {
      const out: number[] = [];
      // TODO: cwnd va ssthresh holatini yuriting
      return out;
    }

    console.log(renoRounds(".....L....T....", 16).join(" "));
  solution: |
    // events: "." yo'qotishsiz RTT, "L" fast recovery, "T" RTO.
    // Har RTT boshidagi cwnd (segment) massivini qaytaring.
    function renoRounds(events: string, ssthresh0: number): number[] {
      const out: number[] = [];
      let cwnd = 1;
      let ssthresh = ssthresh0;
      for (const ev of events) {
        out.push(cwnd);
        if (ev === ".") {
          cwnd = cwnd < ssthresh ? Math.min(2 * cwnd, ssthresh) : cwnd + 1;
        } else {
          ssthresh = Math.max(Math.floor(cwnd / 2), 2);
          cwnd = ev === "L" ? ssthresh : 1;
        }
      }
      return out;
    }

    console.log(renoRounds(".....L....T....", 16).join(" "));
  solutionNotes: |
    - Slow start'da oyna har RTT da ikki baravar o'sadi, lekin `ssthresh` dan oshmaydi (`Math.min`): shu nuqtada congestion avoidance boshlanadi. RFC 5681 aniq ssthresh'ga teng bo'lganda ikkala usulni ham ruxsat qiladi, bu modelda "teng bo'lsa chiziqli" qabul qilingan.
    - `L` (fast recovery) va `T` (RTO) ssthresh'ni bir xil formula bilan hisoblaydi (RFC 5681 (4)); farq cwnd'da: `L` da `ssthresh`, `T` da 1 segment (loss window). Model fast recovery ichidagi inflation'ni (+3, +1 har dup ACK) tushirib qoldiradi, chunki RTT oxirida cwnd baribir ssthresh'ga tushadi.
    - `ssthresh` ning pastki chegarasi 2 segment: `Math.max(..., 2)`. Kichik oynada (masalan cwnd = 3) `floor(3/2) = 1` bo'lib ketmasligi kerak.
    - Natijani belgi ishlovidan oldin yozish tufayli `L` yoki `T` belgisining o'zida hali yo'qotishdan oldingi cwnd ko'rinadi, kamayish keyingi RTT da.
  checklist:
    - "Slow start `ssthresh` dan oshmaydi, undan keyin har RTT da +1"
    - "`L` da cwnd = ssthresh, `T` da cwnd = 1"
    - "ssthresh = max(floor(cwnd/2), 2)"
    - "cwnd RTT boshida, belgi ishlovidan oldin yoziladi"
---

## Muammo

Mobil ilovangiz birinchi ochilganda 300 KB lik JSON konfiguratsiyani yuklaydi. Foydalanuvchi 100 Mbit/s Wi-Fi'da, serverga RTT 80 ms. Link 300 KB ni 25 ms da uzata oladi, lekin yuklash 500 ms ga yaqin vaqt oladi va bu birinchi so'rovda doim shunday. Ikkinchi so'rov, xuddi shu ulanishda, tezroq. Boshqa holat: katta fayl yuklash o'rtasida tezlik hech sababsiz yarmiga tushadi, so'ng sekin-asta tiklanadi. Yana bir holat: yuklash bir soniyaga to'liq to'xtab qoladi va u yana ketadi. Hech birida kanal "sekin" emas.

Bu uch ko'rinish bitta mexanizmning uch bosqichi: slow start (birinchi so'rov sekin, chunki oyna kichik), congestion avoidance va yo'qotishdan keyingi kamayish (tezlik yarmiga tushadi va chiziqli tiklanadi), RTO (ulanish 1 segmentga qaytib, qayta boshlaydi). Bu dars shu mexanizmni qadam-baqadam ko'rsatadi: nega tezlik shunday o'zgaradi va nimani o'lchash mumkin. Mantiqiy asos 49-darsda: AIMD qoidasi tarmoqni barqaror ushlaydi va oqimlarni adolatga yaqinlashtiradi.

## Asosiy g'oya

### cwnd va to'rt holat

Yuboruvchi yo'ldagi tasdiqlanmagan ma'lumotni `min(cwnd, rwnd)` bilan cheklaydi. `cwnd` ni yuboruvchi o'zi yuritadi va yo'qotish signaliga qarab o'zgartiradi. Klassik algoritm (Jacobson, 1988; hozirgi standart RFC 5681) to'rt qoidadan iborat.

| Holat | Qachon | cwnd o'zgarishi | Natija |
|---|---|---|---|
| Slow start | `cwnd < ssthresh` | har ACK'da `+min(N, SMSS)` (N - yangi tasdiqlangan bayt) | har RTT da ikki baravarga yaqin |
| Congestion avoidance | `cwnd >= ssthresh` | har ACK'da `+SMSS*SMSS/cwnd` | har RTT da +1 segmentga yaqin |
| Fast retransmit/recovery | 3 duplicate ACK | `ssthresh = max(FlightSize/2, 2*SMSS)`, `cwnd = ssthresh + 3*SMSS` | yo'qotilgan segment darhol qayta yuboriladi |
| RTO | retransmission timer tugadi | `ssthresh` shu formula, `cwnd = 1 SMSS` | slow start'dan qaytadan |

Slow start nomi chalg'itadi: u "sekin" faqat eng boshida (1 yoki 10 segment), o'sishi esa eksponensial. Kerakli narsa: sig'imni bilmaydigan yuboruvchi uni tezda topishi kerak. Slow start oynani to'liq tarmoq sig'imiga yetguncha (yo'qotish yoki `ssthresh` gacha) ikki baravar oshiradi. Delayed ACK (har ikki segmentga bitta ACK) bilan o'sish koeffitsienti 2 emas, 1.5 atrofida bo'ladi; qabul qiluvchi har segmentga ACK bersa 2 ga yaqin.

Boshlang'ich oyna (IW). Eski RFC 5681 uni 2-4 segment qilgan; RFC 6928 uni 10 segmentga ko'targan: `min(10*MSS, max(2*MSS, 14600))`. Linux bunga mos keladi, laboratoriya modeli ham IW10 ishlatadi. IW10 tufayli kichik javoblar (14.6 KB gacha) bitta RTT'da to'liq ketadi, kattalar esa slow start raundlarini kutadi. Misol: 300 KB uchun oyna 10, 20, 40, 80, 160 segment bo'ladi va kumulyativ hajm 14.6, 43.8, 102.2, 219 va 453 KB ga yetadi: beshinchi RTT'da tugaydi (handshake'dan tashqari). Bu hisob modeli, delayed ACK va pacing hisobga olinmagan.

Boshlang'ich `ssthresh` ataylab juda katta: u faqat yo'qotishdan keyin real qiymat oladi. Shuning uchun yangi ulanish birinchi yo'qotishgacha slow start'da qoladi (50-darsdagi laboratoriyada birinchi yo'qotish oynasi ancha oshib ketadi).

```mermaid
stateDiagram-v2
    [*] --> SlowStart
    SlowStart --> CongestionAvoidance: cwnd >= ssthresh
    SlowStart --> FastRecovery: 3 dup ACK
    CongestionAvoidance --> FastRecovery: 3 dup ACK
    FastRecovery --> CongestionAvoidance: yangi ACK, cwnd = ssthresh
    SlowStart --> SlowStart: RTO, cwnd = 1
    CongestionAvoidance --> SlowStart: RTO, cwnd = 1
    FastRecovery --> SlowStart: RTO, cwnd = 1
```

### Fast retransmit va fast recovery

Segment yo'qolsa, qabul qiluvchi keyingi kelgan segmentlarga bir xil ACK raqami bilan javob beradi (duplicate ACK). Uchta duplicate ACK paketlar qayta tartiblanishi emas, yo'qotish ehtimoli yuqoriligini bildiradi, shuning uchun yuboruvchi RTO kutmasdan yo'qolgan segmentni darhol qayta yuboradi (fast retransmit, 44-darsda batafsil). Fast recovery esa shu paytdagi cwnd boshqaruvi. RFC 5681 3.2 qadamlari:

1. Uchinchi duplicate ACK'da `ssthresh = max(FlightSize/2, 2*SMSS)`.
2. Yo'qolgan segment qayta yuboriladi, `cwnd = ssthresh + 3*SMSS`.
3. Har keyingi duplicate ACK'da `cwnd += SMSS` (inflation): har duplicate ACK yana bir segment tarmoqdan chiqqanini bildiradi.
4. cwnd ruxsat bersa, yangi ma'lumot yuboriladi.
5. Yangi ma'lumotni tasdiqlovchi ACK kelganda `cwnd = ssthresh` (deflation), congestion avoidance'ga o'tiladi.

Bu bilan yo'qotishdan keyin ulanish 1 segmentga tushmaydi, oyna yarmiga tushadi va ACK oqimi (ACK clock) saqlanadi. Yo'qotish tiklanishi tezligi RTT ga teng, RTO kabi yuzlab millisekund emas.

## Chuqurroq: bir nechta yo'qotish, NewReno va SACK

**Reno'ning kamchiligi.** Bitta oynada bir nechta segment yo'qolsa (masalan navbat to'lgan paytda burst), Reno birinchi yo'qotishni fast retransmit bilan tuzatadi. Qayta yuborilgan segmentni tasdiqlovchi ACK kelganda esa u hali ikkinchi teshikka yetmaydi: bu partial ACK. Reno uni "yangi ACK" deb qabul qilib recovery'dan chiqadi (`cwnd = ssthresh`). Qolgan teshiklar uchun yangi duplicate ACK ketma-ketligi hosil bo'lmaydi (u uchun yetarli segment yuborilgan emas), yuboruvchi RTO'ni kutadi. Yoki yomonroq: ikkinchi teshik uchun yana 3 duplicate ACK olib, oynani ikkinchi marta yarmiga tushiradi. RFC 6582 shu holatni birinchi kamchilik sifatida keltiradi.

**NewReno** (RFC 6582) bitta o'zgaruvchi qo'shadi: `recover`, fast retransmit paytidagi eng yuqori yuborilgan raqam. Recovery shu raqamgacha tasdiqlanmaguncha tugamaydi. `recover` ga yetmagan ACK (partial ACK) kelsa, yuboruvchi navbatdagi tasdiqlanmagan segment ham yo'qolganini ko'radi va uni darhol qayta yuboradi, `cwnd` ni yangi tasdiqlangan hajmga kamaytirib (agar u kamida 1 SMSS bo'lsa 1 SMSS qo'shib) recovery'da qoladi. `recover` ga yetgan to'liq ACK (full ACK) kelganda esa recovery tugaydi. Narxi: har teshik uchun bir RTT (teshiklar ketma-ket tuzatiladi), lekin RTO ham, ikkinchi kamayish ham yo'q.

**SACK** (RFC 2018, 45-dars; RFC 6675 recovery) qabul qiluvchi qaysi segmentlar kelganini aytadi, shuning uchun yuboruvchi barcha teshiklarni bir vaqtda ko'radi. RFC 6675 "pipe" o'zgaruvchisini yuritadi: tarmoqda hali bor deb hisoblangan baytlar. `pipe < cwnd` bo'lguncha teshiklar qayta yuboriladi. Bu bir nechta teshikni bitta RTT da tuzatadi. Linux'da SACK sukut bo'yicha yoqilgan (`net.ipv4.tcp_sack = 1`), shuning uchun real ulanishlar amalda SACK asosida tiklanadi, Reno va NewReno farqi esa SACK'siz yoki `tcp_sack = 0` bo'lgan yo'llarda ko'rinadi.

**Linux nimani qo'shadi.** Linux yo'qotishni faqat 3 duplicate ACK bilan aniqlamaydi: RACK (vaqtga asoslangan aniqlash, RFC 8985) `tcp_recovery` bilan yoqiladi (hujjatga ko'ra default 0x1), tail loss probe (TLP, `tcp_early_retrans` default 3) oynaning oxirgi segmentlari yo'qolganda RTO o'rniga qisqa probe yuboradi. Bu tafsilotlar laboratoriya modelida yo'q; model RFC 5681, 6582 va 6675 mantig'ini ko'rsatadi.

**Bo'sh turgan ulanish.** RFC 5681 4.1: uzoq bo'sh turgandan keyin cwnd'ni boshlang'ich oynaga tushirish kerak, chunki ACK clock yo'qolgan va tarmoq holati o'zgargan bo'lishi mumkin. Linux'da buni `net.ipv4.tcp_slow_start_after_idle` (default 1, bo'sh turish RTO bilan o'lchanadi) boshqaradi. Backend uchun xulosa: keep-alive pool'dagi kam ishlatiladigan ulanish "iliq" emas, birinchi katta javobda u slow start'dan qaytadan o'tadi.

## Misol: arra tishi va bir oynadagi uch yo'qotish

Birinchi tajriba: bitta NewReno oqimi, 10 Mbit/s bottleneck, bir tomonga 20 ms (RTT 42 ms atrofida), navbat 30 paket. `c.trace` har ACK'da `cwnd`, `ssthresh`, `flight` va holatni (`slow-start`, `recovery`, `avoidance`) saqlaydi. Jadvalda holat o'zgargan paytlar, grafikda cwnd (har 100 ms dan oxirgi qiymat).

```net run
const sim = new net.Sim({ seed: 1 });
const a = sim.host("a", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
const r = sim.router("r");
const b = sim.host("b", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
sim.connect(a, r, { delay: 1, bandwidth: 100e6 }, { b: "10.0.0.1/24" });
const bn = sim.connect(r, b, { delay: 19, bandwidth: 10e6, queue: 30 }, { a: "10.0.1.1/24" });
b.tcp.listen(80, undefined, { rcvBuf: 1 << 20 });
const c = a.tcp.connect("10.0.1.2", 80, { cc: "newreno", rcvBuf: 1 << 20 });
c.on("state", (st) => { if (st === "ESTABLISHED") c.write(50e6); });
sim.run({ until: 8000 });

const seg = (x: number) => +(x / 1460).toFixed(1);
let prev = "";
const events: Record<string, unknown>[] = [];
for (const p of c.trace) {
  if (p.state !== prev) {
    events.push({ t_ms: Math.round(p.t), holat: p.state, cwnd: seg(p.cwnd), ssthresh: p.ssthresh === Infinity ? "inf" : seg(p.ssthresh), flight: seg(p.flight) });
    prev = p.state;
  }
}
net.table(events.slice(0, 7));

const last = new Map<number, number>();
for (const p of c.trace) last.set(Math.floor(p.t / 100), seg(p.cwnd));
net.plot({ cwnd: [...last].map(([k, v]) => [k / 10, v] as [number, number]) }, { width: 72, height: 15, title: "cwnd (segment), NewReno", xLabel: "s" });
console.log("fast retransmit:", c.stats.fastRetransmits, "RTO:", c.stats.timeouts, "navbatda tashlangan:", bn.link.stats[0].queueDrops);
```

```text
 t_ms | holat      | cwnd | ssthresh | flight
------+------------+------+----------+--------
 83   | slow-start | 11   | inf      | 8
 367  | recovery   | 48.5 | 48.5     | 97
 531  | avoidance  | 49.3 | 48.5     | 47
 1696 | recovery   | 32.5 | 32.5     | 65
 1772 | avoidance  | 34.5 | 32.5     | 31
 3694 | recovery   | 32.5 | 32.5     | 65
 3770 | avoidance  | 34.5 | 32.5     | 31
cwnd (segment), NewReno
70 |  *
   |             *                 *                 *                 *
   |         ****              ****              ****              ****
   |      ***               ***               ***               ***
   |   ***                **                **                **
   |                   ***               ***               ***
   |                 **                **                **                *
   | *            ***               ***               ***               ***
   |
   |
   |
   |*
   |
   |
 0 |
   +------------------------------------------------------------------------
    0                                                                   7.90  s
fast retransmit: 5 RTO: 0 navbatda tashlangan: 37
```

Boshida oqim slow start'da: cwnd har RTT da ikki baravar o'sadi va birinchi yo'qotishgacha `ssthresh` cheksiz. Birinchi yo'qotish paytida `flight` 90 dan oshgan, ya'ni navbat to'lib, bir oynada ko'p paket tashlandi; shu sababli birinchi recovery uzoqroq (jadvaldagi vaqtlarga qarang) va `ssthresh` birinchi marta real qiymat oladi. Undan keyin sikl barqaror: oyna navbat to'lguncha congestion avoidance'da chiziqli o'sadi, yo'qotishda yarmiga tushadi (`ssthresh` va cwnd yo'qotishdagi `flight` ning yarmi), 3 duplicate ACK'dan keyin recovery qisqa davom etadi va o'sish yana chiziqli. Grafikdagi arra tishi 49-darsdagi AIMD'ning o'zi: asta o'sish, keskin tushish. Bitta tish davri 2 soniya atrofida: cwnd 32.5 dan 65 segmentgacha har RTT da bir segment bilan o'sadi, bu 30 dan ortiq RTT. Cho'qqi BDP bilan navbat yig'indisiga teng: 10 Mbit/s va RTT 42 ms da BDP 52 KB (36 segment), navbat 30 paket, jami 66 segment, jadvalda yo'qotish paytidagi `flight` 65.

Ikkinchi tajriba: bir oynada uch segmentni ataylab tashlaymiz (`drop` funksiyasi 30-, 32- va 34-ma'lumot paketini tashlaydi). Navbat katta (200), shuning uchun boshqa yo'qotish yo'q. Uch variant: Reno (SACK'siz), NewReno (SACK'siz) va NewReno SACK bilan. `tugadi_ms` oxirgi ACK vaqti: 400 segment (584 KB) yuborildi.

```net run
function flow(cc: string, sack: boolean, drops: number[]) {
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("a", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
  const r = sim.router("r");
  const b = sim.host("b", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
  sim.connect(a, r, { delay: 1, bandwidth: 100e6 }, { b: "10.0.0.1/24" });
  let k = 0; // yuborilgan ma'lumot paketlari tartibi
  const drop = (pkt: any, n: number, dir: number) => {
    if (dir !== 0 || pkt.proto !== "tcp" || !(pkt.data?.len > 0)) return false;
    k++;
    return drops.includes(k);
  };
  sim.connect(r, b, { delay: 19, bandwidth: 10e6, queue: 200, drop }, { a: "10.0.1.1/24" });
  b.tcp.listen(80, undefined, { rcvBuf: 1 << 20, sack });
  const c = a.tcp.connect("10.0.1.2", 80, { cc: cc as any, sack, rcvBuf: 1 << 20 });
  c.on("state", (st) => { if (st === "ESTABLISHED") c.write(400 * 1460); });
  sim.run({ until: 4000 });
  return { cc, sack, stats: c.stats, end: c.trace[c.trace.length - 1].t };
}

const rows = [];
for (const [cc, sack, drops] of [["reno", false, [30]], ["newreno", false, [30]], ["reno", false, [30, 32, 34]], ["newreno", false, [30, 32, 34]], ["newreno", true, [30, 32, 34]]] as const) {
  const f = flow(cc, sack, [...drops]);
  rows.push({ cc: f.cc, sack: f.sack, yoqotish: drops.length, fast_rtx: f.stats.fastRetransmits, rto: f.stats.timeouts, qayta_yuborildi: f.stats.retransmits, tugadi_ms: Math.round(f.end) });
}
net.table(rows);
```

```text
 cc      | sack  | yoqotish | fast_rtx | rto | qayta_yuborildi | tugadi_ms
---------+-------+----------+----------+-----+-----------------+-----------
 reno    | false | 1        | 1        | 0   | 1               | 936
 newreno | false | 1        | 1        | 0   | 1               | 936
 reno    | false | 3        | 1        | 1   | 4               | 1386
 newreno | false | 3        | 1        | 0   | 3               | 1012
 newreno | true  | 3        | 1        | 0   | 3               | 946
```

Bitta yo'qotishda Reno va NewReno bir xil ishlaydi: ikkalasi bitta fast retransmit bilan tuzatadi, RTO yo'q. Uch yo'qotishda Reno bir marta RTO'ga tushadi: birinchi teshik tuzalgach partial ACK recovery'ni tugatadi, qolgan ikki teshik uchun yangi duplicate ACK'lar kelmaydi va yuboruvchi RTO (200 ms minimum) kutadi, so'ng cwnd 1 ga tushib slow start boshlanadi; shuning uchun tugash vaqti NewReno'nikidan ancha uzoq. NewReno har partial ACK'da navbatdagi teshikni qayta yuboradi, RTO yo'q. SACK bilan uch teshik ham bitta RTT da tuzatiladi va tugash vaqti eng qisqa. Tugash vaqtlari modeldagi o'lchov: real tarmoqda RTO va RTT boshqa, lekin tartib (Reno > NewReno > SACK) shunday.

### Mashq: Reno cwnd modeli

RTT-baza modelini yozing: har RTT'ni bitta belgi bilan beramiz va cwnd o'zgarishini hisoblaymiz. Bu real ACK-bo'yicha o'sishning qo'pol, lekin tartibni to'g'ri ko'rsatadigan yaqinlashuvi.

```net run
// events: "." yo'qotishsiz RTT, "L" fast recovery, "T" RTO.
// Har RTT boshidagi cwnd (segment) massivini qaytaring.
function renoRounds(events: string, ssthresh0: number): number[] {
  const out: number[] = [];
  // TODO: cwnd va ssthresh holatini yuriting
  return out;
}

console.log(renoRounds(".....L....T....", 16).join(" "));
```

```net test
check("slow start har RTT da ikki baravar", () => renoRounds("....", 64).join() === "1,2,4,8");
check("slow start ssthresh da to'xtab, keyin +1", () => renoRounds(".....", 4).join() === "1,2,4,5,6");
check("L: cwnd yarmiga tushadi (fast recovery)", () => { const r = renoRounds("......L.", 64); return r[6] === 64 && r[7] === 32; });
check("T: cwnd 1 ga tushadi, ssthresh yarmi", () => renoRounds("...T....", 16).join() === "1,2,4,8,1,2,4,5");
check("ssthresh kamida 2 segment", () => { const r = renoRounds("TL.", 64); return r.join() === "1,1,2"; });
check("boshqa ssthresh: 8 da to'xtaydi", () => renoRounds("......", 8).join() === "1,2,4,8,9,10");
```

## Qachon qo'llamaslik kerak

**Reno va NewReno qachon yetarli emas.** Uzun semiz tarmoqlarda (yuqori BDP, masalan transkontinental 1 Gbit/s) har RTT da 1 segment o'sish juda sekin: 100 ms RTT va 1 Gbit/s da BDP 8500 segmentga yaqin (12.5 MB / 1460 bayt), yarmiga tushgandan keyin to'liq tiklanish 4000 dan ortiq RTT, ya'ni 400 soniyadan oshadi (hisob: 8562/2 RTT x 0.1 s = 428 s). Shuning uchun amalda Linux'da CUBIC (51-dars) yoki BBR (52-dars) ishlatiladi. Reno hozirgi serverlarda kamdan-kam default, lekin uning mantig'i (slow start, ssthresh, fast recovery, RTO) CUBIC'da ham saqlangan.

**"Slow start sekin" noto'g'ri tasavvuri.** Slow start eksponensial, uning narxi faqat kichik oqimlarda sezilarli: 300 KB 5 RTT oladi. Katta fayl uchun slow start umumiy vaqtning kichik ulushi. Kichik javoblar uchun yechim: boshlang'ich oynani kattalashtirish (Linux'da `ip route ... initcwnd N`, ip-route man sahifasida tavsiflangan; default 0, ya'ni kernel qiymati), ulanishni qayta ishlatish (keep-alive), handshake'larni kamaytirish (HTTP/2, 3, TLS resumption).

**`tcp_slow_start_after_idle = 0` har doim yaxshi emas.** U kam ishlatiladigan pool ulanishida birinchi katta javobni tezlashtiradi, lekin tarmoq sig'imi bo'sh vaqt ichida o'zgargan bo'lsa, eski cwnd bilan to'liq oynali burst yuboriladi va navbatda yo'qotish keltirib chiqarishi mumkin. O'chirishdan oldin o'lchang (retransmit hisoblagichlari, `ss -ti`).

**Yo'qotish har doim tiqilish emas.** Reno yo'qotishni tiqilish deb talqin qiladi. Simsiz kanalda tasodifiy yo'qotish cwnd'ni keraksiz kamaytiradi (54-darsdagi Mathis formulasi throughput'ning yo'qotishga bog'liqligini beradi). Bunday yo'llarda loss-based algoritm pasayadi, BBR (52-dars) esa yo'qotishga kamroq sezgir.

**RTO chegarasi.** RTO'ga tushish eng qimmat hodisa: Minimal RTO Linux'da `ip route ... rto_min` bilan sozlanadi (modelda 200 ms), RTO esa cwnd'ni 1 segmentga tushiradi. Kam trafikli ulanishda (yuboruvchida oxirgi bir-ikki segment yo'qolgan) duplicate ACK'lar umuman hosil bo'lmaydi va faqat RTO yoki TLP yordam beradi. Shuning uchun kichik so'rov-javob xizmatlarida p99 kechikishi ko'pincha RTO ko'rinishida (yuzlab millisekundlik sakrashlar).

## Production'da

Real ulanishning cwnd holatini `ss -ti` ko'rsatadi. Quyida shu mashinada olingan namuna: loopback orqali 0.5 s yuborilgan Reno socket (algoritm Python `TCP_CONGESTION` bilan tanlangan). Loopback MSS'i 65483 bayt, shuning uchun cwnd segment soni kam va RTT mikrosekundlar; qatorlar ko'rinish uchun bo'lingan.

```bash
ss -tin state established '( dport = :15401 )'
```

```text
0      4190965     127.0.0.1:54700    127.0.0.1:15401
     reno wscale:10,10 rto:204 rtt:0.182/0.183 mss:65483 pmtu:65535 rcvmss:536 advmss:65483
cwnd:77 ssthresh:77 bytes_sent:2040266805 bytes_retrans:265536 bytes_acked:2035810305
segs_out:33799 segs_in:2988 data_segs_out:33797 send 221634769231bps lastrcv:508 pacing_rate
265596892176bps delivery_rate 149675428568bps delivered:33729 app_limited busy:408ms
rwnd_limited:120ms(29.4%) unacked:65 retrans:0/6 dsack_dups:2 reordering:4 rcv_space:65495
rcv_ssthresh:65495 minrtt:0.002 snd_wnd:8467456
```

Maydonlar: `reno` - ulanishning algoritmi; `cwnd` - segment (MSS) birligida; `ssthresh` - bor bo'lsa, oxirgi yo'qotishdan keyingi qiymat (yo'q bo'lsa hali yo'qotish bo'lmagan); `rtt:o'rtacha/dispersiya` ms da; `retrans:joriy/jami` - hozir qayta yuborilayotgan va ulanish umri davomida jami qayta yuborilgan segmentlar; `unacked` - yo'ldagi tasdiqlanmagan segmentlar; `delivery_rate`, `pacing_rate` - kernel baholari; `bytes_retrans`, `dsack_dups` - qayta yuborilgan baytlar va ortiqcha (D-SACK) bildirishnomalar.

Kuzatish rejasi:

- Bitta uzoq ulanish bo'yicha: `ss -ti dst <manzil>` ni takrorlab, `cwnd` va `ssthresh` ni kuzating. `cwnd` ssthresh atrofida chiziqli o'sib, vaqti-vaqti bilan tushib tursa, normal arra tishi. `cwnd:1 yoki 2` va `rto` ortib borsa, RTO'lar zanjiri.
- Server bo'yicha hisoblagichlar (`nstat -az`): `TcpExtTCPFastRetrans` (fast retransmit), `TcpExtTCPTimeouts` (RTO), `TcpExtTCPSackRecovery` (SACK recovery'ga kirish). Timeout'larning fast retransmit'ga nisbati ortsa, ulanishlar kichik oynalarda yo'qotmoqda (qisqa oqimlar, tail loss).
- Kam ishlatiladigan pool ulanishlari sekin bo'lsa: `sysctl net.ipv4.tcp_slow_start_after_idle`, so'ng o'lchang.
- Aniq paketlar uchun: `tcpdump -nn -i <if> 'tcp[tcpflags] & tcp-syn == 0'` va tshark'da `tcp.analysis.fast_retransmission`, `tcp.analysis.retransmission` filtrlari.

## Xulosa

- cwnd yuboruvchi oynasini boshqaradi: slow start (har RTT da ikki baravar), `ssthresh` dan keyin congestion avoidance (har RTT da +1 segment), yo'qotishda `ssthresh = max(FlightSize/2, 2*SMSS)`.
- 3 duplicate ACK'da fast retransmit va fast recovery: oyna yarmiga tushadi (ulanish uzilmaydi), RTO'da esa cwnd 1 segmentga tushib, slow start qaytadan boshlanadi. RTO eng qimmat hodisa.
- Reno bir oynadagi bir nechta yo'qotishda timeout'ga tushadi. NewReno (`recover` va partial ACK) har teshikni bir RTT da tuzatadi, SACK (RFC 6675) esa barcha teshiklarni birga ko'radi va eng tez tiklaydi.
- Kichik javoblar uchun slow start kechikish manbai: 300 KB bir necha RTT oladi. Yechim: ulanishni qayta ishlatish, kattaroq boshlang'ich oyna, `tcp_slow_start_after_idle` ni baholash.
- Yuqori BDP tarmoqlarda Reno'ning +1/RTT o'sishi juda sekin; shu sababli CUBIC (51-dars) va BBR (52-dars).
- Monitoring: `ss -ti` (cwnd, ssthresh, retrans), `nstat` dagi `TcpExtTCPFastRetrans` va `TcpExtTCPTimeouts`.
