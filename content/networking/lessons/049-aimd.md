---
n: 49
slug: aimd
title: "Congestion collapse va AIMD"
summary: "Nega hamma yuboruvchi to'liq tezlikda yuborsa, tarmoq umuman ishlamay qoladi: congestion collapse (RFC 896) va yo'qolgan paketni qayta yuborishning o'zi uni qanday kuchaytirishi. Jacobson g'oyasi: yuboruvchi o'z tezligini tarmoq signaliga qarab cwnd bilan boshqaradi. Chiu va Jain tahlili: additive increase, multiplicative decrease (AIMD) nega ikki oqimni adolatli taqsimotga olib keladi, AIAD va MIMD esa olib kelmaydi. Laboratoriyada ko'r yuboruvchilar va Reno oqimlari taqqoslanadi, ikki oqim cwnd grafigi chiziladi, Jain indeksi hisoblanadi."
duration: 45
sources:
  - id: jacobson88
    note: "Congestion avoidance va conservation of packets g'oyasi, cwnd bilan yuborish tezligini boshqarish, AIMD tanlovi"
  - id: rfc896
    note: "Congestion collapse tavsifi: kechikkan paketlarning qayta yuborilishi tarmoqni barqaror, lekin foydasiz holatga keltirishi"
  - id: chiu-jain
    note: "Increase/decrease qoidalari tahlili: samaradorlik va adolat nuqtai nazaridan faqat AIMD yaqinlashadi"
  - id: rfc5681
    note: "3.1: slow start va congestion avoidance formulalari, ssthresh ni yo'qotishda kamaytirish"
quiz:
  - q: "Production'da bitta ma'lumotlar markazi chiqish link'i 100% band, lekin foydali ma'lumot (goodput) link tezligining uchdan biridan kam. Link'dagi paketlarning ko'pi qabul qiluvchiga allaqachon yetgan ma'lumotning nusxalari. Bu holatning nomi va sababi qaysi?"
    options:
      - "Bufferbloat: navbat juda katta, shuning uchun hamma paket kech keladi"
      - "Congestion collapse: kechikkan yoki yo'qolgan paketlar qayta yuboriladi, nusxalar link sig'imini egallaydi va foydali ish kamayadi"
      - "Head-of-line blocking: bitta paket yo'qolgani uchun qolganlari ilovaga berilmaydi"
      - "Flow control: qabul qiluvchi oynasi nolga tushgan"
    answer: 1
    explain: "RFC 896 tasvirlagan holat: yo'lda kechikayotgan paketlarning timeout bo'lishi qayta yuborishga olib keladi, nusxalar navbatni yanada uzaytiradi va tashlanadigan paketlar ko'payadi. Link band, lekin foydali ish oz. Bufferbloat kechikishni oshiradi, goodput'ni emas; HOL blocking ilovaga berishni to'xtatadi, link'ni to'ldirmaydi; flow control esa yuboruvchini qabul qiluvchi buferi bilan cheklaydi, tarmoq bilan emas."
  - q: "Ikki oqim umumiy link'ni 100 birlik sig'imda bo'lishadi, hozir x1 = 10 va x2 = 60. Har round'da yig'indi sig'imdan oshmasa ikkalasi +1 qo'shadi, oshsa ikkalasi ham 2 marta kamayadi. Farq |x1 - x2| qanday o'zgaradi?"
    options:
      - "Additive qadam farqni o'zgartirmaydi, har multiplicative kamayish uni yarmiga tushiradi: farq nolga intiladi"
      - "Har ikki qadam farqni oshiradi, chunki katta oqim tezroq o'sadi"
      - "Farq o'zgarmaydi: ikkala qadam ham ikki oqimga bir xil ta'sir qiladi"
      - "Additive qadam farqni kamaytiradi, multiplicative qadam oshiradi"
    answer: 0
    explain: "Bir xil son qo'shish ayirmani saqlaydi, ikkala qiymatni bir xil songa ko'paytirish esa ayirmani shu songa ko'paytiradi. Ko'paytuvchi 0.5 bo'lgani uchun farq har kamayishda yarmiga tushadi. Shuning uchun AIMD adolatga yaqinlashadi, AIAD farqni saqlaydi, MIMD esa nisbatni saqlaydi."
  - q: "Laboratoriyada ikkinchi oqim birinchisidan 1.5 s keyin boshlandi, bir necha sekundda ikkalasi ham bir-biriga yaqin ulush oldi. Bu qanday yuz berdi?"
    options:
      - "Router ikkinchi oqimga ustuvorlik berdi"
      - "Birinchi oqim ikkinchisi kelganda o'z cwnd'ini o'zi kamaytirdi, chunki unga signal yuborildi"
      - "Har yo'qotishda katta cwnd ko'proq kamayadi (yarmi), har RTT da ikkalasi bir xil +1 segment qo'shadi: farq har yo'qotishda qisqaradi"
      - "TCP har ulanishga link sig'imining teng ulushini oldindan ajratadi"
    answer: 2
    explain: "Router faqat navbat to'lganda paket tashlaydi, oqimlar haqida bilmaydi. Yo'qotishda har bir yuboruvchi o'z cwnd'ini yarmiga tushiradi: katta oqim mutlaq qiymatda ko'proq yo'qotadi. O'sishda esa ikkalasi har RTT da 1 segmentdan qo'shadi. Natijada ikki oqim cwnd'lari orasidagi farq kamayib boradi. Hech kim oldindan ulush ajratmaydi."
  - q: "Ilova bitta serverga 8 ta parallel TCP ulanish ochdi, boshqa mijoz esa bitta ulanish ochgan. Ikkalasi bir xil tiqilgan link'dan o'tadi. Link sig'imi qanday taqsimlanishi kutiladi?"
    options:
      - "Teng: ikki mijozga 50% dan, chunki AIMD mijozlarni adolatli bo'ladi"
      - "Birinchi mijoz 8/9 ulush oladi: AIMD ulanishlar orasida adolatli, mijozlar orasida emas"
      - "Bitta ulanishli mijoz hammasini oladi, chunki uning cwnd'i kattaroq o'sadi"
      - "Hech biri hech narsa olmaydi, chunki 9 ta oqim collapse keltiradi"
    answer: 1
    explain: "TCP adolati har oqim bo'yicha, mijoz yoki ilova bo'yicha emas. Bir xil RTT va yo'qolish sharoitida 9 oqim teng bo'linadi, 8 tasi bir mijozniki bo'lgani uchun u 8/9 ni oladi. Shu sababli parallel ulanishlar soni (brauzerdagi 6 ta ulanish, katta pool) adolatni buzish vositasi bo'lib qoladi. Collapse AIMD ishlatuvchi oqimlarda yuz bermaydi."
  - q: "Laboratoriyada ko'r yuboruvchilar soni 2 dan 8 ga oshganda link baribir to'la edi, lekin noyob (qabul qiluvchiga yetgan yangi) baytlar ulushi 85% dan 33% gacha tushdi. Nima o'zgardi?"
    options:
      - "Umumiy oyna (oqimlar soni x 100 segment) navbatdan ancha kattalashdi: tashlashlar ko'paydi va RTO'dan keyin har oqim butun oynasini qayta yubordi, navbat nusxalar bilan to'ldi"
      - "Link tezligi oqimlar soniga qarab pasaydi"
      - "Router 8 oqimda har paketni ikki marta jo'natadi"
      - "2 oqim UDP kabi, 8 oqim esa TCP kabi ishlaydi"
    answer: 0
    explain: "Tashlash va qayta yuborish hajmi umumiy oynaning navbatdan qanchalik kattaligiga bog'liq. Kam oqimda tashlashlar oz, RTO takrorlari kam. Ko'p oqimda hamma RTO'dan keyin oynasini qayta yuboradi (modelda go-back-N) va navbatni nusxalar to'ldiradi. Link tezligi va router xatti-harakati o'zgarmaydi, hamma oqim TCP."
  - q: "Backend servisingiz to'lov provayderiga so'rov yuboradi, timeout 1 s, xato bo'lsa darhol 3 marta qayta urinadi. Provayder sekinlashganda nima bo'ladi va AIMD g'oyasi bu yerda nimani o'rgatadi?"
    options:
      - "Qayta urinishlar yuklamani kamaytiradi, chunki xato olgan mijoz kamroq so'rov yuboradi"
      - "Timeout'ni 10 marta oshirsa muammo hal bo'ladi, backoff kerak emas"
      - "Muammo faqat TCP darajasida, ilova qayta urinishi unga ta'sir qilmaydi"
      - "Qayta urinishlar sekinlashgan servisga yuklamani oshiradi (ilova darajasidagi collapse); signal kelganda tezlikni kamaytirish kerak: exponential backoff, jitter, retry budget"
    answer: 3
    explain: "Sekin servisga darhol qayta urinish yuklamani 4 martagacha oshiradi: RFC 896 mexanizmining ilova darajasidagi nusxasi. Yechim ham shu g'oya: signal (timeout, 5xx) kelganda tezlikni kamaytirish (backoff, jitter, retry budget, circuit breaker). Timeout'ni oshirish ochiq so'rovlar va navbatni ko'paytirishi mumkin."
  - q: "Ikki oqim bir link'da, RTT'lari 20 ms va 100 ms. Ikkalasi ham Reno. Uzoq muddatda qaysi biri ko'proq ulush oladi va nega?"
    options:
      - "100 ms oqim: uning cwnd'i kattaroq o'sadi"
      - "Teng: AIMD RTT'ga bog'liq emas"
      - "20 ms oqim: har RTT da +1 segment qo'shadi, qisqa RTT sekundiga ko'p RTT degani, shuning uchun u tezroq o'sadi va ko'proq oladi"
      - "100 ms oqim, chunki uzoq RTT'da yo'qotish kamroq bo'ladi"
    answer: 2
    explain: "Additive increase 'har RTT da 1 segment' bo'lgani uchun sekundiga o'sish tezligi 1/RTT ga proporsional. Qisqa RTT oqimi tezroq tiklanadi va ko'proq oladi. Bu AIMD'ning ma'lum kamchiligi: adolat faqat bir xil RTT uchun. CUBIC o'sishni vaqtga bog'laydi (51-dars)."
task:
  title: "Throughput va Jain adolat indeksi"
  prompt: |
    Ikki oqim trace'i berilgan: har yozuv `{ t, acked }` (ms, bu ACK'da tasdiqlangan yangi bayt). Ikki funksiya yozing.

    - `mbit(trace, from, to)` - `from <= t < to` oralig'idagi tasdiqlangan baytlardan o'rtacha tezlikni Mbit/s da qaytaradi (oraliq `to - from` ms).
    - `jain(xs)` - Jain adolat indeksi: `(sum xs)^2 / (n * sum(x^2))`. Teng ulushda 1, bitta oqim hammasini olsa `1/n`.

    Testlar boshqa trace va boshqa oqimlar soni bilan tekshiradi.
  lang: ts
  starter: |
    type Rec = { t: number; acked: number };

    // from <= t < to oralig'idagi o'rtacha tezlik, Mbit/s.
    function mbit(trace: Rec[], from: number, to: number): number {
      // TODO
      return 0;
    }

    // Jain adolat indeksi: (sum x)^2 / (n * sum x^2).
    function jain(xs: number[]): number {
      // TODO
      return 1;
    }

    const a: Rec[] = [{ t: 100, acked: 125000 }, { t: 600, acked: 125000 }, { t: 1100, acked: 125000 }];
    const b: Rec[] = [{ t: 200, acked: 250000 }, { t: 700, acked: 250000 }];
    console.log(mbit(a, 0, 1000), mbit(b, 0, 1000));
    console.log(jain([mbit(a, 0, 1000), mbit(b, 0, 1000)]));
  solution: |
    type Rec = { t: number; acked: number };

    // from <= t < to oralig'idagi o'rtacha tezlik, Mbit/s.
    function mbit(trace: Rec[], from: number, to: number): number {
      let bytes = 0;
      for (const r of trace) if (r.t >= from && r.t < to) bytes += r.acked;
      return (bytes * 8) / ((to - from) / 1000) / 1e6;
    }

    // Jain adolat indeksi: (sum x)^2 / (n * sum x^2).
    function jain(xs: number[]): number {
      const sum = xs.reduce((s, x) => s + x, 0);
      const sq = xs.reduce((s, x) => s + x * x, 0);
      return (sum * sum) / (xs.length * sq);
    }

    const a: Rec[] = [{ t: 100, acked: 125000 }, { t: 600, acked: 125000 }, { t: 1100, acked: 125000 }];
    const b: Rec[] = [{ t: 200, acked: 250000 }, { t: 700, acked: 250000 }];
    console.log(mbit(a, 0, 1000), mbit(b, 0, 1000));
    console.log(jain([mbit(a, 0, 1000), mbit(b, 0, 1000)]));
  solutionNotes: |
    - Tezlik oynadagi baytlar yig'indisi bo'linadi oyna davomiyligiga: `bayt * 8 / soniya / 1e6`. Oyna yarim ochiq (`t < to`), shuning uchun qo'shni oynalar bir yozuvni ikki marta hisoblamaydi.
    - Trace'dagi `acked` har ACK'da yangi tasdiqlangan baytlar, kumulyativ emas: yig'indi olinadi, ayirma emas. Oynadan tashqaridagi yozuvlar (`a` ning 1100 ms dagi yozuvi) hisobga kirmaydi.
    - Jain indeksi masshtabga bog'liq emas: hamma tezlikni 10 ga ko'paytirsangiz o'zgarmaydi. `n` oqim teng bo'lsa 1, bittasi hamma narsani olsa `1/n`.
    - Nol bo'linishdan ehtiyot bo'ling: hamma oqim 0 bersa `sq = 0`. Mashqda bunday holat tekshirilmaydi, lekin production kodida shart qo'ying.
  checklist:
    - "Oyna chegaralari: `from` kiradi, `to` kirmaydi"
    - "Baytlar yig'iladi, so'ngra 8 ga ko'paytirilib soniya va 1e6 ga bo'linadi"
    - "Jain formulasi `n` ga bo'linadi (teng ulush 1 beradi)"
    - "Bitta oqim hamma narsani olganda 1/n qaytadi"
---

## Muammo

Ma'lumotlar markazidagi bir nechta servis har kuni tushlik paytida bitta umumiy chiqish link'iga yuklanadi: eksport job'lari, GPS telemetriya import'i, to'lov provayderiga so'rovlar, backup. Kechqurun grafikda g'alati narsa ko'rinadi: link 100% band, lekin foydali ma'lumot uzatish tezligi (goodput) ish soatlaridagidan ancha past. API'lar timeout bilan javob beradi, servislar o'z so'rovlarini qayta yuboradi, qayta yuborishlar esa link'ni yanada ko'proq yuklaydi. CPU bo'sh, ma'lumotlar bazasi tez, tarmoq esa "band".

Bu holat yangi emas: tarmoq 1980-yillarda aynan shu bilan yiqilgan. Savol shuki, tarmoqda hech kim yuboruvchilarga "to'xta" demaydi: router faqat paket tashlaydi. Yuboruvchi o'zi qancha tezlikda yuborishni qanday hal qiladi? Va bir nechta yuboruvchi bir-biri bilan kelishmasdan link'ni adolatli bo'lisha oladimi? Bu dars ikki savolga javob beradi, keyingi darslar (50-52) ularning aniq algoritmlarini ko'rsatadi.

## Asosiy g'oya

### Congestion collapse

Flow control (qabul qiluvchi oynasi, 43-dars) yuboruvchini faqat qabul qiluvchi buferi bilan cheklaydi. Tarmoqning o'rtasidagi link yoki router buferi hisobga olinmaydi. Qabul qiluvchi tez bo'lsa-yu, yo'ldagi link sekin bo'lsa, yuboruvchi link sig'imidan ko'p yuborishi mumkin. Ortiqcha paketlar router navbatiga tushadi (queuing delay), navbat to'lganda tashlanadi.

RFC 896 (1984) shu holatning oqibatini tasvirlagan. Mexanizm quyidagicha. Navbat uzunlashgan sari RTT oshadi. Yuboruvchining retransmission timer'i ishga tushadi va u hali yo'lda yurgan paketni qayta yuboradi. Endi tarmoqda bir ma'lumotning ikki nusxasi bor: asl nusxa navbatda kutyapti, ikkinchisi unga qo'shildi. Navbat yanada uzayadi, RTT yanada oshadi, timeout'lar ko'payadi. RFC bu holatni barqaror, lekin degradatsiyalangan holat deb ataydi: har paket bir necha marta yuboriladi va foydali throughput odatdagining kichik bir ulushiga tushadi. Muallif yana bir muhim narsani aytadi: buferni ko'paytirish collapse'ni oldini olmaydi, faqat kechiktiradi, kelganda esa paketlarning katta ulushi nusxa bo'ladi.

```mermaid
flowchart LR
    A["Yuklama link sig'imidan oshadi"] --> B["Navbat o'sadi, RTT oshadi"]
    B --> C["Paketlar tashlanadi yoki timeout bo'ladi"]
    C --> D["Yuboruvchi qayta yuboradi (nusxalar)"]
    D --> A
```

Bu tsiklni uzish uchun yuboruvchi tarmoqdan signal olib, tezligini o'zi kamaytirishi kerak. Router yuboruvchilarga hech narsa demaydi (1-darsdagi best-effort xizmat), signal bilvosita keladi: ACK kelishi tezligi, ACK kelmasligi (yo'qotish), RTT oshishi.

### Conservation of packets va cwnd

Jacobson (1988) yechimni "paketlar saqlanishi" tamoyili bilan ifodaladi: barqaror ishlayotgan ulanishda yangi paket tarmoqqa faqat eskisi chiqib ketgandan keyin kiradi. Buni ACK'lar boshqaradi (ACK clocking): ACK kelsa, bitta paket tarmoqdan chiqqan, demak yangisini yuborish mumkin. Yuboruvchi tarmoqdagi ma'lumot hajmini cheklash uchun **congestion window** (`cwnd`) yuritadi: yo'ldagi tasdiqlanmagan ma'lumot `min(cwnd, rwnd)` dan oshmaydi, rwnd - qabul qiluvchining e'lon qilgan oynasi.

Endi savol: `cwnd` ni qanday o'zgartirish kerak? Tarmoq sig'imini yuboruvchi bilmaydi va u o'zgaradi (boshqa oqimlar keladi va ketadi). Yo'qotish bo'lmasa, oynani oshirib sig'imni qidirish kerak, yo'qotish bo'lsa kamaytirish kerak. Bu qaror qanday o'sish va qanday kamayish qoidasi bilan qabul qilinishi tarmoq barqarorligi va adolatini belgilaydi.

### AIMD: nega aynan shunday

Chiu va Jain (1989) bu savolni sodda model bilan tahlil qildi. Ikki oqim (x1, x2) bitta link'ni bo'lishadi. Har round'da ikkalasi tarmoqdan bir xil ikkilik signal oladi: "yuklama sig'imdan kam" yoki "oshdi". Qoida har oqimda bir xil: signal "kam" bo'lsa oshiradi, "oshdi" bo'lsa kamaytiradi. Ikki maqsad bor: **samaradorlik** (x1 + x2 sig'imga yaqin) va **adolat** (x1 teng x2).

Additive qadam (har ikkisiga bir xil son qo'shish) ikki oqim orasidagi farqni o'zgartirmaydi: ikkalasi o'sadi, farq saqlanadi. Multiplicative qadam (ikkalasini bir xil songa ko'paytirish) nisbatni saqlaydi, farqni esa shu songa ko'paytiradi: 0.5 ga ko'paytirsangiz farq yarmiga tushadi. Demak adolatga yaqinlashtiradigan qadam faqat multiplicative kamayish, samaradorlikni oshiradigan qadam esa additive o'sish. Shuning uchun:

| Qoida | O'sish | Kamayish | Natija |
|---|---|---|---|
| AIMD | +a | x b (b < 1) | samaradorlik va adolatga yaqinlashadi |
| AIAD | +a | -a | farq saqlanadi, adolatga yaqinlashmaydi |
| MIMD | x m (m > 1) | x b | nisbat saqlanadi, adolatga yaqinlashmaydi |
| MIAD | x m | -a | farq o'sadi, barqaror emas |

TCP shu sababli AIMD ishlatadi: congestion avoidance'da har RTT da cwnd'ni 1 segmentga oshiradi, yo'qotishda yarmiga tushiradi (50-dars).

## Chuqurroq: AIMD'ning chegaralari

**Arra tishi.** AIMD cwnd'ni sig'imni sezguncha oshiradi, yo'qotishda yarmiga tushiradi va yana oshiradi. Grafikda "arra tishi" hosil bo'ladi. Link bufer'i yetarli bo'lsa (tushish nuqtasida cwnd yarmi hali ham BDP'dan kam bo'lmasa), link to'liq band qoladi. Bufer kichik bo'lsa, cwnd yarmiga tushganda link bo'shab qoladi va throughput pasayadi. Bufer hajmi masalasi 54-darsda.

**Oqimlar sinxronlashishi.** Drop-tail navbat to'lganda hamma oqimdan paket tashlaydi, shuning uchun bir nechta oqim bir vaqtda kamayishi va bir vaqtda o'sishi mumkin (global synchronization). Bu yig'indi yuklamani to'lqinsimon qiladi va link o'rtacha foydalanilmay qoladi. AQM (CoDel, fq_codel) bu muammoni kamaytiradi (53-dars).

**RTT adolatsizligi.** Additive increase "har RTT da 1 segment" bo'lgani uchun, qisqa RTT oqimi sekundiga ko'proq qadam qo'yadi. Bir link'da 20 ms va 100 ms RTT'li ikki Reno oqimi bo'lsa, birinchisi ancha ko'p oladi. Adolat bir xil RTT uchun isbotlangan. CUBIC o'sishni RTT emas, yo'qotishdan o'tgan vaqtga bog'laydi (51-dars).

**Adolat oqimlar orasida, mijozlar orasida emas.** TCP har ulanishni teng deb hisoblaydi. 8 ta parallel ulanish ochgan ilova, bitta ulanishli ilovaga nisbatan 8 baravar ko'p ulush oladi. Shuning uchun brauzerlar ulanishlar sonini cheklaydi, HTTP/2 va HTTP/3 esa bir ulanishga ko'p stream joylaydi (HTTP modulida batafsil).

**Yo'qotish tiqilish signalimi?** AIMD yo'qotishni tiqilish deb talqin qiladi. Simsiz kanalda yoki nosoz kabelda paket tiqilishsiz ham yo'qoladi va TCP baribir tezlikni kamaytiradi. Bu loss-based algoritmlarning asosiy zaif joyi: BBR (52-dars) yo'qotishni emas, o'lchangan sig'imni asos qiladi, ECN (53-dars) esa router'ga tiqilishni aniq signal bilan bildirishga imkon beradi.

**Qisqa oqimlar.** Ko'p API so'rovlari bir necha kilobayt: ular boshlang'ich oynaga (initial window, 10 segment) sig'adi va AIMD hech qachon ishga tushmaydi. AIMD uzoq oqimlarning (fayl yuklash, replikatsiya, backup) o'zaro munosabatini boshqaradi.

## Misol: collapse, AIMD qoidalari va ikki oqim

Birinchi tajriba: bitta tiqilgan link (10 Mbit/s, navbat 40 paket). Bir nechta yuboruvchi uzoq oqim yozadi. "Ko'r" yuboruvchi cwnd'ni doim 100 segmentda ushlaydi va yo'qotishga javob bermaydi: faqat timeout'da (RTO) butun tasdiqlanmagan oynani qayta yuboradi (model go-back-N qiladi). Taqqoslash uchun oddiy Reno. `link_MB` link orqali o'tgan jami bayt, `noyob_MB` qabul qiluvchiga yetgan yangi bayt.

```net run
function run(cc: any, n: number) {
  const sim = new net.Sim({ seed: 1 });
  const r1 = sim.router("r1"), r2 = sim.router("r2");
  const s = sim.host("srv", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
  const bn = sim.connect(r1, r2, { delay: 10, bandwidth: 10e6, queue: 40 }, { a: "10.9.0.1/30", b: "10.9.0.2/30" });
  sim.connect(r2, s, { delay: 1, bandwidth: 100e6 }, { a: "10.0.1.1/24" });
  r1.route("10.0.1.0/24", "10.9.0.2");
  const srv: any[] = [];
  s.tcp.listen(80, (c: any) => srv.push(c), { rcvBuf: 1 << 20 });
  for (let i = 0; i < n; i++) {
    const h = sim.host("c" + i, { ip: `10.0.${10 + i}.2/24`, gateway: `10.0.${10 + i}.1` });
    sim.connect(h, r1, { delay: 1, bandwidth: 100e6 }, { b: `10.0.${10 + i}.1/24` });
    r2.route(`10.0.${10 + i}.0/24`, "10.9.0.1");
    const c = h.tcp.connect("10.0.1.2", 80, { cc, rcvBuf: 1 << 20 });
    c.on("state", (st: any) => { if (st === "ESTABLISHED") c.write(50e6); });
  }
  sim.run({ until: 5000 });
  const unique = srv.reduce((a, c) => a + (c.rcvNxt - c.irs - 1), 0);
  const link = bn.link.stats[0];
  return { link: link.bytes, unique, drops: link.queueDrops };
}

// "Ko'r" yuboruvchi: cwnd doim 100 segment, yo'qotishga javob bermaydi.
const blind = {
  name: "blind",
  init(c: any) {},
  onAck(c: any) { c.cwnd = 100 * c.mss; },
  onLoss(c: any) { c.cwnd = 100 * c.mss; },
  onTimeout(c: any) { c.cwnd = 100 * c.mss; },
};

const rows = [];
for (const n of [2, 4, 8]) {
  for (const [name, cc] of [["blind", blind], ["reno", "reno"]] as const) {
    const r = run(cc, n);
    rows.push({ oqim: n, cc: name, link_MB: +(r.link / 1e6).toFixed(2), noyob_MB: +(r.unique / 1e6).toFixed(2), nusxa: Math.round((1 - r.unique / r.link) * 100) + "%", drops: r.drops });
  }
}
net.table(rows);
```

```text
 oqim | cc    | link_MB | noyob_MB | nusxa | drops
------+-------+---------+----------+-------+-------
 2    | blind | 5.3     | 4.51     | 15%   | 802
 2    | reno  | 6.21    | 6.03     | 3%    | 42
 4    | blind | 5.91    | 4.51     | 24%   | 1886
 4    | reno  | 6.22    | 6.04     | 3%    | 80
 8    | blind | 6.22    | 2.06     | 67%   | 4933
 8    | reno  | 6.22    | 5.95     | 4%    | 186
```

Link 5 soniyada 6.2 MB atrofida o'tkaza oladi. Reno oqimlari soni qancha bo'lmasin link'ni to'ldiradi va undagi baytlarning deyarli hammasi yangi. Ko'r yuboruvchilarda esa oqimlar soni oshgan sari tashlashlar ko'payadi, RTO har safar butun oynani qayta yuboradi va link'dagi baytlarning katta qismi qabul qiluvchi allaqachon olgan ma'lumotning nusxasi bo'ladi. 8 oqimda link yana to'la, lekin foydali baytlar ulushi 33% atrofida (2.06 MB dan 6.22 MB). Bu RFC 896 tasvirlagan holatning modeldagi ko'rinishi. Modelda RTO'dan keyin butun oyna qayta yuboriladi (go-back-N); real Linux SACK va RACK ishlatadi va nusxalarni kamroq yaratadi, lekin oynasi navbatdan ancha katta bo'lgan javobsiz yuboruvchi real tarmoqda ham ko'p tashlash va nusxa keltirib chiqaradi.

Ikkinchi tajriba: Chiu-Jain modeli. Ikki oqim (10 va 60 birlik), sig'im 100, har round'da yig'indi sig'imdan oshsa ikkalasi kamayadi, aks holda oshadi. To'rt qoida, 300 round. `jain` - Jain indeksi (1 = mutlaq adolat).

```net run
type Rule = { up: (x: number) => number; down: (x: number) => number };
const rules: Record<string, Rule> = {
  AIMD: { up: (x) => x + 1, down: (x) => x * 0.5 },
  AIAD: { up: (x) => x + 1, down: (x) => Math.max(1, x - 1) },
  MIMD: { up: (x) => x * 1.1, down: (x) => x * 0.5 },
  MIAD: { up: (x) => x * 1.1, down: (x) => Math.max(1, x - 1) },
};

function race(rule: Rule, x1: number, x2: number, cap: number, rounds: number) {
  for (let i = 0; i < rounds; i++) {
    if (x1 + x2 > cap) { x1 = rule.down(x1); x2 = rule.down(x2); }
    else { x1 = rule.up(x1); x2 = rule.up(x2); }
  }
  return [x1, x2];
}

const jain = (a: number, b: number) => (a + b) ** 2 / (2 * (a * a + b * b));
const rows = [];
for (const [name, rule] of Object.entries(rules)) {
  const [a, b] = race(rule, 10, 60, 100, 300);
  rows.push({ qoida: name, x1: +a.toFixed(1), x2: +b.toFixed(1), farq: +Math.abs(a - b).toFixed(1), jain: +jain(a, b).toFixed(3) });
}
net.table(rows);
```

```text
 qoida | x1   | x2    | farq  | jain
-------+------+-------+-------+-------
 AIMD  | 48   | 48    | 0     | 1
 AIAD  | 26   | 76    | 50    | 0.806
 MIMD  | 12.3 | 73.9  | 61.6  | 0.662
 MIAD  | 1    | 103.9 | 102.9 | 0.51
```

Faqat AIMD farqni yo'qotib, ikkalasini ham teng ulushga olib keladi (Jain indeksi 1). AIAD farqni saqlaydi (boshlang'ich farq 50 shundayligicha qoladi). MIMD nisbatni saqlaydi, shuning uchun farq nisbat bilan birga o'sadi. MIAD kichik oqimni 1 ga tushirib qo'yadi: barqaror emas. Bu model sinxron signalni nazarda tutadi (ikkala oqim bir vaqtda signal oladi); haqiqiy tarmoqda signal oqimlarga turli vaqtda keladi, lekin yo'nalish o'zgarmaydi.

Uchinchi tajriba: haqiqiy TCP mexanizmi. Ikki Reno oqimi 10 Mbit/s bottleneck'ni bo'lishadi (RTT 26 ms atrofida, navbat 40). Birinchi oqim 0 da, ikkinchisi 1.5 s da boshlanadi. `c.trace` har ACK'dagi `cwnd` ni saqlaydi; har 100 ms dan oxirgi qiymatni olib `net.plot` bilan chizamiz, so'ng oynalarda har oqim tezligini va Jain indeksini hisoblaymiz.

```net run
const sim = new net.Sim({ seed: 1 });
const c1 = sim.host("c1", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
const c2 = sim.host("c2", { ip: "10.0.2.2/24", gateway: "10.0.2.1" });
const r1 = sim.router("r1"), r2 = sim.router("r2");
const s = sim.host("srv", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
sim.connect(c1, r1, { delay: 1, bandwidth: 100e6 }, { b: "10.0.0.1/24" });
sim.connect(c2, r1, { delay: 1, bandwidth: 100e6 }, { b: "10.0.2.1/24" });
sim.connect(r1, r2, { delay: 10, bandwidth: 10e6, queue: 40 }, { a: "10.9.0.1/30", b: "10.9.0.2/30" });
sim.connect(r2, s, { delay: 1, bandwidth: 100e6 }, { a: "10.0.1.1/24" });
r1.route("10.0.1.0/24", "10.9.0.2");
r2.route("10.0.0.0/24", "10.9.0.1");
r2.route("10.0.2.0/24", "10.9.0.1");
s.tcp.listen(80, undefined, { rcvBuf: 1 << 20 });

const f1 = c1.tcp.connect("10.0.1.2", 80, { cc: "reno", rcvBuf: 1 << 20 });
f1.on("state", (st) => { if (st === "ESTABLISHED") f1.write(50e6); });
let f2: any;
sim.at(1500, () => {
  f2 = c2.tcp.connect("10.0.1.2", 80, { cc: "reno", rcvBuf: 1 << 20 });
  f2.on("state", (st: any) => { if (st === "ESTABLISHED") f2.write(50e6); });
});
sim.run({ until: 14000 });

// Har 100 ms oynadagi oxirgi cwnd (segment).
const series = (c: any) => {
  const last = new Map<number, number>();
  for (const p of c.trace) last.set(Math.floor(p.t / 100), p.cwnd / 1460);
  return [...last].map(([k, v]) => [k / 10, v] as [number, number]);
};
net.plot({ oqim1: series(f1), oqim2: series(f2) }, { width: 72, height: 14, title: "cwnd (segment)", xLabel: "s" });

const mbit = (c: any, a: number, b: number) =>
  (c.trace.filter((p: any) => p.t >= a && p.t < b).reduce((n: number, p: any) => n + p.acked, 0) * 8) / ((b - a) / 1000) / 1e6;
const jain = (xs: number[]) => xs.reduce((s, x) => s + x, 0) ** 2 / (xs.length * xs.reduce((s, x) => s + x * x, 0));
const rows = [];
for (const [a, b] of [[500, 1500], [2000, 4000], [4000, 6000], [8000, 10000], [12000, 14000]]) {
  const x = mbit(f1, a, b), y = mbit(f2, a, b);
  rows.push({ oyna_ms: `${a}-${b}`, oqim1: +x.toFixed(2), oqim2: +y.toFixed(2), jain: +jain([x, y]).toFixed(3) });
}
net.table(rows);
```

```text
cwnd (segment)
63 | *    **
   |     **
   |   **
   | ***
   |
   |         *         ooo    o                               **    *
   |        *    o    oo     oo   oo   oo    o    o    *    **     **   **
   |       *   oo   oo     oo *  oo*  oo*  oo*  oo*   oo  ooo    ** o **o
   |*       o oo   oo   * o*** oo** oo*   o*   oo   oo   oo   oo**oo *oo  *o
   |         o    o   ** o**   o*   o    o    o    oo   oo   oo  oo  oo  oo
   |        o    o       *    **   *    o    o    *     o   o   o   o    o
   |                     *                                     o
   |
 0 |
   +------------------------------------------------------------------------
    0                                                                  13.90  s
* oqim1   o oqim2
 oyna_ms     | oqim1 | oqim2 | jain
-------------+-------+-------+-------
 500-1500    | 9.47  | 0     | 0.5
 2000-4000   | 4.61  | 5.12  | 0.997
 4000-6000   | 4.05  | 5.68  | 0.973
 8000-10000  | 4.71  | 5.02  | 0.999
 12000-14000 | 5.41  | 4.32  | 0.988
```

Grafikda birinchi oqim yolg'iz o'zi slow start bilan o'sib, birinchi yo'qotishga tushadi va arra tishi chizadi. 1.5 s da ikkinchi oqim kiradi: navbat tezda to'ladi, ikkala oqim ham paket yo'qotadi, har biri o'z cwnd'ini yarmiga tushiradi. Birinchi oqimning mutlaq kamayishi kattaroq, shuning uchun yo'qotish sikllari o'tgan sari ikki chiziq bir-biriga yaqinlashadi. Jadvalda 500-1500 ms oynada ikkinchi oqim hali yo'q (Jain 0.5: ikki oqimdan biri hech narsa olmayapti), keyingi oynalarda ulushlar yaqin va Jain indeksi 1 ga yaqin. Jami 10 Mbit/s ikkiga bo'lindi: ikki oqim yo'qotish signali orqali, hech qanday kelishuvsiz.

### Mashq: throughput va Jain indeksini hisoblash

Production'da adolatni baholash uchun oqimlar tezligini oynalar bo'yicha o'lchab, Jain indeksini hisoblaysiz (masalan `ss -ti` dagi `bytes_acked` farqi bo'yicha). Shu ikki funksiyani yozing.

```net run
type Rec = { t: number; acked: number };

// from <= t < to oralig'idagi o'rtacha tezlik, Mbit/s.
function mbit(trace: Rec[], from: number, to: number): number {
  // TODO
  return 0;
}

// Jain adolat indeksi: (sum x)^2 / (n * sum x^2).
function jain(xs: number[]): number {
  // TODO
  return 1;
}

const a: Rec[] = [{ t: 100, acked: 125000 }, { t: 600, acked: 125000 }, { t: 1100, acked: 125000 }];
const b: Rec[] = [{ t: 200, acked: 250000 }, { t: 700, acked: 250000 }];
console.log(mbit(a, 0, 1000), mbit(b, 0, 1000));
console.log(jain([mbit(a, 0, 1000), mbit(b, 0, 1000)]));
```

```net test
check("250000 bayt 1 s da 2 Mbit/s", () => Math.abs(mbit(a, 0, 1000) - 2) < 1e-9);
check("oyna yarim ochiq: to chegarasidagi yozuv kirmaydi", () => Math.abs(mbit([{ t: 1000, acked: 1e6 }], 0, 1000)) < 1e-9);
check("kalta oyna: 125000 bayt 500 ms da 2 Mbit/s", () => Math.abs(mbit([{ t: 10, acked: 62500 }, { t: 400, acked: 62500 }], 0, 500) - 2) < 1e-9);
check("teng ulush: jain = 1", () => Math.abs(jain([5, 5, 5]) - 1) < 1e-9);
check("bitta oqim hamma narsani olsa: 1/n", () => Math.abs(jain([10, 0, 0, 0]) - 0.25) < 1e-9);
check("uch oqim 6, 3, 3: 0.8889", () => Math.abs(jain([6, 3, 3]) - 144 / 162) < 1e-9);
```

## Qachon qo'llamaslik kerak

**"Tarmoq tiqilmaydi, congestion control kerak emas" tasavvuri.** Kam yuklamali tarmoqda ham bitta uzoq oqim bottleneck'ni to'ldiradi: sig'imni topishning yagona yo'li uni to'ldirib ko'rish. Tiqilish yo'qligi yuboruvchi o'z tezligini o'zi boshqarishi yo'qligini anglatmaydi.

**Congestion control'ni ilovada o'chirib bo'lmaydi.** Kernel uni ulanish darajasida bajaradi; ilova faqat algoritmni tanlay oladi (Linux'da `TCP_CONGESTION` socket parametri). UDP ustida protokol yozsangiz (QUIC kabi), tiqilishni boshqarish sizning mas'uliyatingiz: ko'r UDP oqimi yuqoridagi "ko'r yuboruvchi" kabi tarmoqni egallaydi va yaxshi o'zini tutayotgan TCP oqimlarini siqib chiqaradi.

**Qayta urinishlar yig'ilishi.** RFC 896 mexanizmi ilova darajasida ham ishlaydi. Servis sekinlashganda darhol qayta urinish yuklamani bir necha baravar oshiradi va sekinlashishni chuqurlashtiradi. AIMD'dan o'rganiladigan narsa: signal (timeout, 5xx) kelganda tezlikni ko'paytirish emas, kamaytirish kerak. Amalda: exponential backoff, jitter, qayta urinishlar uchun umumiy byudjet (retry budget), circuit breaker. Hamma mijoz bir vaqtda qayta urinsa, sinxronlashish (yuqoridagi global synchronization) paydo bo'ladi, jitter uni buzadi.

**Adolat kafolati emas, tendensiya.** AIMD adolatga yaqinlashtiradi, lekin RTT farqi, parallel ulanishlar, turli algoritmlar (Reno, CUBIC, BBR bitta link'da) va qisqa oqimlar tufayli real tarmoqda ulushlar teng bo'lmaydi. Qat'iy ulush kerak bo'lsa, tarmoq chekkasida shaping yoki fair queueing (53-dars) ishlatiladi.

## Production'da

Hozirgi congestion control algoritmini va mavjudlarini ko'rish:

```bash
sysctl net.ipv4.tcp_congestion_control net.ipv4.tcp_available_congestion_control
```

```text
net.ipv4.tcp_congestion_control = bbr
net.ipv4.tcp_available_congestion_control = reno bbr cubic
```

Bu sinov muhitida kernel sozlamasi `bbr`. `ip-sysctl` hujjatiga ko'ra bu qiymat kernel konfiguratsiyasiga bog'liq; boshqa mashinalarda `cubic` ko'p uchraydi. Algoritmni socket'ga ilova ham berishi mumkin, shuning uchun serverdagi umumiy qiymat har ulanishga mos kelishi shart emas: har ulanishning haqiqiy algoritmi `ss -ti` da ko'rinadi (50-52 darslar).

Yo'qotishlar va tiklanish hisoblagichlari (`-a` mutlaq qiymatlarni, ya'ni tizim ishga tushganidan beri yig'indini, `-z` nol hisoblagichlarni ham ko'rsatadi; `-a` siz `nstat` oxirgi chaqiruvdan beri o'sishni beradi):

```bash
nstat -az TcpRetransSegs TcpExtTCPFastRetrans TcpExtTCPTimeouts TcpExtTCPSackRecovery
```

```text
#kernel
TcpRetransSegs                  483                0.0
TcpExtTCPSackRecovery           30                 0.0
TcpExtTCPFastRetrans            90                 0.0
TcpExtTCPTimeouts               356                0.0
```

Nimaga qarash kerak:

- `TcpRetransSegs` o'sishi: qayta yuborilgan segmentlar. Uni `TcpOutSegs` ga nisbatan oling: bir necha foizdan yuqori ulush yo'qotish yoki tiqilish belgisi. Qiymatning o'zi emas, o'sish tezligi (`nstat` ni intervalda chaqirsangiz farqni ko'rsatadi) muhim.
- `TcpExtTCPFastRetrans` va `TcpExtTCPSackRecovery` ko'p, `TcpExtTCPTimeouts` oz bo'lsa: yo'qotishlar bor, lekin tiklanish tez ishlayapti. `TcpExtTCPTimeouts` ko'payishi yomon belgi: RTO'ga tushish cwnd'ni 1 segmentga tushiradi (50-dars).
- Bitta ulanish bo'yicha `ss -ti`: `cwnd`, `ssthresh`, `retrans`, `rtt`, `delivery_rate` (50-52 darslarda maydonma-maydon).
- Ilova darajasida: qayta urinishlar sonini alohida metrika qiling (so'rovlar soni va ulardan qayta urinishlar). Qayta urinishlar ulushi birdan oshsa, bu ilova darajasidagi collapse'ning boshlanishi.

## Xulosa

- Congestion collapse: tiqilgan tarmoqda kechikkan paketlarning qayta yuborilishi nusxalar yaratadi, link band bo'lib qoladi va foydali throughput tushib ketadi. Buferni oshirish uni oldini olmaydi.
- Yechim yuboruvchi tomonda: cwnd bilan tarmoqdagi ma'lumot hajmini cheklash va yo'qotish signaliga qarab tezlikni boshqarish (Jacobson, 1988).
- AIMD (additive increase, multiplicative decrease) ikki oqimni samaradorlik va adolatga olib keladigan yagona oddiy qoida: kamayish farqni qisqartiradi, o'sish uni saqlaydi. AIAD va MIMD adolatga yaqinlashmaydi.
- AIMD'ning chegaralari: RTT bo'yicha adolatsizlik, adolat ulanishlar orasida (mijoz orasida emas), yo'qotish har doim tiqilish emas, sinxronlashish va qisqa oqimlarda ishlamasligi.
- Ilovada ham xuddi shu g'oya ishlaydi: qayta urinishda backoff, jitter va byudjet; aks holda qayta urinishlar sekinlashishni collapse'ga aylantiradi.
- Jain indeksi bilan oynalar bo'yicha o'lchangan tezliklardan adolatni raqamga aylantirish mumkin: 1 teng ulush, `1/n` bitta oqim hammasini olgan.
