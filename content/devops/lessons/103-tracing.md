---
n: 103
slug: tracing
title: "Distributed tracing: trace, span va context propagation"
summary: "`GET /orders` p99 2.4 soniya, lekin gateway, auth, orders, inventory va pricing metrikalari alohida-alohida normal ko'rinadi. Trace bir so'rovning servislar orasidagi yo'lini span'lar daraxti sifatida ko'rsatadi (Dapper g'oyasi). Span maydonlari (kind, status, attribute, event), W3C `traceparent` va `tracestate` formati va tekshiruv qoidalari, parent-id har hop'da o'zgarishi, Node.js'da `AsyncLocalStorage` bilan jarayon ichidagi context. Critical path va self time, parallel span'lar. Real Node.js 22 va OpenTelemetry JS bilan uchta servis ishga tushirilib, `traceparent` sarlavhasi kuzatiladi; `fetch` chaqiruvi instrumentatsiyasiz trace'ni qanday uzishi ko'rsatiladi. Laboratoriyada traceparent tekshiruvi, ParentBased sampler va critical path, mashqda span daraxtidan self time hisoblanadi."
duration: 60
sources:
  - id: dapper
    note: "trace daraxti, span va annotation, ilova uchun shaffoflik va sampling tamoyillari"
  - id: w3c-trace-context
    note: "traceparent maydonlari (version, trace-id, parent-id, trace-flags), tekshiruv va 'restart trace' qoidalari; tracestate (32 a'zo gacha); random-trace-id flag"
  - id: otel-traces
    note: "span tarkibi: kontekst, attribute, event, link, status, SpanKind"
  - id: otel-context
    note: "context va propagation: jarayon ichida va jarayonlar orasida, propagator'lar"
quiz:
  - q: "`gateway` `fetch()` bilan `orders` ni chaqiradi. Ikkala servisda ham `@opentelemetry/instrumentation-http` yoqilgan. Backend'da bitta so'rov uchun ikkita alohida trace ko'rinadi, `orders` log'ida `traceparent=undefined`. Nega?"
    options:
      - "`traceparent` sarlavhasi faqat HTTPS ulanishlarida yuboriladi, bu yerda esa HTTP"
      - "Global `fetch` undici orqali o'tadi va `HttpInstrumentation` uni ko'rmaydi"
      - "Sampler `gateway` dagi ildiz span'ni tashlagani uchun sarlavha yuborilmagan"
      - "`orders` dagi eski Node.js `traceparent` sarlavhasini `req.headers` ga qo'shmaydi"
    answer: 1
    explain: "Context propagation outgoing so'rovga `traceparent` qo'shadigan instrumentatsiya bo'lgandagina ishlaydi. Laboratoriya natijasida ikki servisning trace-id'lari har xil va `orders` span'ining parent'i yo'q. Sampler bu holatda ham trace-id'ni ikki servisda bir xil qilgan bo'lardi, chunki parent ma'lumoti umuman yetib bormagan."
  - q: "`traceparent` bir hop'dan keyingisiga o'tganda qaysi maydon o'zgaradi?"
    options:
      - "Hamma maydon: har servis yangi trace-id va yangi parent-id yaratadi"
      - "version: u har hop'da bittaga oshib, so'rov chuqurligini bildiradi"
      - "trace-id: har servis yangisini oladi, parent-id esa oxirigacha saqlanadi"
      - "parent-id: u har hop'da chaqiruvchining span-id'siga almashadi"
    answer: 3
    explain: "trace-id so'rovni boshdan oxirigacha bog'laydi. parent-id esa 'meni kim chaqirdi' degan ko'rsatkich: qabul qiluvchi servis o'zining SERVER span'ini shu parent-id ostida yaratadi va keyingi chaqiruvda o'z CLIENT span-id'sini yuboradi."
  - q: "Trace'da `orders` ikkita parallel chaqiruv qiladi: `inventory` (10 ms) va `pricing` (15 ms). Jamoa `inventory`ni 10 ms dan 2 ms ga tezlashtirdi. Umumiy kechikishga ta'siri?"
    options:
      - "Deyarli yo'q: critical path parallel `pricing` (15 ms) orqali o'tadi"
      - "Umumiy kechikish 8 ms qisqaradi, chunki har span tejalgani qo'shiladi"
      - "Umumiy kechikish 25 ms dan 17 ms ga tushadi: chaqiruvlar yig'iladi"
      - "Kechikish 4 ms qisqaradi: tejalgan 8 ms ikki parallel chaqiruvga bo'linadi"
    answer: 0
    explain: "Parallel bolalar bo'lganda ota span eng sekin bolani kutadi. Critical path - so'rov tugashini belgilaydigan eng uzun ketma-ketlik: bu yerda `pricing`. Yig'indi (25 ms) ketma-ket chaqiruvlar uchun to'g'ri bo'lardi. Optimallashtirishni critical path ustida qilish kerak."
  - q: "Jamoa har servisda alohida `ratio(0.1)` sampler (ParentBased'siz) sozladi. 5 servisli so'rovlar uchun nima kutiladi?"
    options:
      - "Har trace 10% ehtimol bilan, ildizdagi `sampled` flag bo'yicha to'liq saqlanadi"
      - "Har servis 10% saqlagani uchun trace'larning taxminan 50% i to'liq chiqadi"
      - "Qaror har servisda mustaqil qabul qilinadi, trace'lar bo'lak bo'lib qolishi mumkin"
      - "Hech bir trace saqlanmaydi, chunki ParentBased'siz `ratio` sampler ishlamaydi"
    answer: 2
    explain: "ProbabilitySampler (va eski TraceIdRatioBased) ota-onaning SampledFlag'ini e'tiborsiz qoldiradi; uni ParentBased ichiga o'rash kerak. Shunda qaror ildizda bir marta qabul qilinadi va `sampled` flag orqali butun trace bo'ylab tarqaladi. Laboratoriyada child span'lar ota qaroriga 100/100 mos keldi."
  - q: "Servisga `traceparent: 00-4BF92F3577B34DA6A3CE929D0E0E4736-00f067aa0ba902b7-01` keldi (trace-id bosh harflar bilan). W3C spetsifikatsiyasi bo'yicha servis nima qilishi kerak?"
    options:
      - "Katta harflarni kichikka o'girib, shu trace'ni davom ettirishi kerak"
      - "So'rovni 400 xatosi bilan rad etib, mijozdan to'g'ri sarlavha talab qilishi kerak"
      - "Sarlavhani o'zgartirmasdan keyingi servisga uzatib, o'zi span yaratmasligi kerak"
      - "Sarlavhani yaroqsiz deb hisoblab e'tiborsiz qoldirishi va yangi trace boshlashi kerak"
    answer: 3
    explain: "Format faqat kichik hex belgilarini ruxsat etadi. Parse bo'lmagan yoki yaroqsiz sarlavha uchun spetsifikatsiya trace'ni qayta boshlashni aytadi; so'rovni rad etmaydi. Laboratoriyadagi `parseTraceparent` ham `INVALID` beradi."
  - q: "Parent span 0-100 ms, ikki bolasi parallel: A 10-60 ms, B 20-80 ms. Parent'ning o'z vaqti (self time) qancha?"
    options:
      - "30 ms: bolalar birlashmasi 10-80 oralig'i (70 ms), 100 - 70"
      - "-10 ms: 100 - 50 - 60"
      - "100 ms: bolalar span'i parent'ning o'z vaqtiga ta'sir qilmaydi"
      - "40 ms: faqat eng uzun bolani ayiramiz"
    answer: 0
    explain: "Parallel bolalarning davomiyligini oddiy qo'shish bir xil vaqtni ikki marta sanaydi va manfiy self time beradi. To'g'ri hisob oraliqlar birlashmasi uzunligini ayiradi: 100 - 70 = 30. Bu mashqdagi starter'ning xatosi."
task:
  title: "Span daraxtidan self time hisoblash"
  prompt: |
    Trace span'lari ro'yxati berilgan: `{ id, parent, service, start, end }` (ms). `selfTimeByService(spans)` funksiyasini yozing: har servis uchun uning span'lari **o'z vaqti** yig'indisini qaytarsin (`{ [service]: ms }`).

    Span'ning o'z vaqti = davomiyligi (`end - start`) minus uning bevosita bolalari egallagan vaqt. Bolalar parallel bo'lishi va bir-birini kesib o'tishi mumkin: bir xil vaqtni ikki marta ayirmang (oraliqlar birlashmasi uzunligini oling). Bola ota chegarasidan chiqib ketsa, faqat ota ichidagi qismi hisoblanadi.

    Starter bolalar davomiyligini oddiy qo'shadi, shuning uchun parallel holatda manfiy qiymat beradi. Testlar qo'lda tuzilgan daraxtlar va `ops.trace.simulateRequest` natijasi bilan tekshiradi.
  lang: ts
  starter: |
    type S = { id: string; parent: string | null; service: string; start: number; end: number };

    // Har servisning "o'z vaqti" (self time): span davomiyligidan bolalar span'lari
    // egallagan vaqt chiqarib tashlanadi. Natija: servis nomi -> ms.
    function selfTimeByService(spans: S[]): Record<string, number> {
      const out: Record<string, number> = {};
      for (const s of spans) {
        const kids = spans.filter((k) => k.parent === s.id);
        // TODO: parallel (bir-birini kesib o'tuvchi) bolalar vaqtini ikki marta ayirmang
        const childTime = kids.reduce((a, k) => a + (k.end - k.start), 0);
        out[s.service] = (out[s.service] ?? 0) + (s.end - s.start - childTime);
      }
      return out;
    }

    const spans: S[] = [
      { id: "a", parent: null, service: "gateway", start: 0, end: 100 },
      { id: "b", parent: "a", service: "inventory", start: 10, end: 60 },
      { id: "c", parent: "a", service: "pricing", start: 20, end: 80 },
    ];
    console.log(selfTimeByService(spans));
  solution: |
    type S = { id: string; parent: string | null; service: string; start: number; end: number };

    // Har servisning "o'z vaqti" (self time): span davomiyligidan bolalar span'lari
    // egallagan vaqt chiqarib tashlanadi. Natija: servis nomi -> ms.
    function selfTimeByService(spans: S[]): Record<string, number> {
      const out: Record<string, number> = {};
      for (const s of spans) {
        // bolalar oraliqlarini ota span chegarasiga kesib, boshlanishi bo'yicha tartiblaymiz
        const iv = spans
          .filter((k) => k.parent === s.id)
          .map((k): [number, number] => [Math.max(k.start, s.start), Math.min(k.end, s.end)])
          .filter(([a, b]) => b > a)
          .sort((x, y) => x[0] - y[0]);
        // oraliqlar birlashmasining uzunligi
        let covered = 0;
        let curStart = 0;
        let curEnd = -Infinity;
        for (const [a, b] of iv) {
          if (a > curEnd) {
            if (curEnd > -Infinity) covered += curEnd - curStart;
            curStart = a;
            curEnd = b;
          } else {
            curEnd = Math.max(curEnd, b);
          }
        }
        if (curEnd > -Infinity) covered += curEnd - curStart;
        out[s.service] = (out[s.service] ?? 0) + (s.end - s.start - covered);
      }
      return out;
    }

    const spans: S[] = [
      { id: "a", parent: null, service: "gateway", start: 0, end: 100 },
      { id: "b", parent: "a", service: "inventory", start: 10, end: 60 },
      { id: "c", parent: "a", service: "pricing", start: 20, end: 80 },
    ];
    console.log(selfTimeByService(spans));
  solutionNotes: |
    - Bolalar oraliqlari avval ota chegarasiga kesiladi (`Math.max(start)`, `Math.min(end)`), keyin boshlanish bo'yicha tartiblanadi.
    - Birlashma uzunligi bir o'tishda hisoblanadi: yangi oraliq oldingisining oxiridan keyin boshlansa, oldingisi yopiladi; aks holda oxiri uzaytiriladi (`Math.max`).
    - Ketma-ket (kesishmaydigan) bolalar uchun natija oddiy yig'indi bilan bir xil, shuning uchun sodda testlar starter'dan ham o'tadi. Faqat parallel holat farqni ko'rsatadi.
    - Ketma-ket daraxtda hamma self time yig'indisi ildiz davomiyligiga teng: bu o'z-o'zini tekshirish uchun qulay invariant. Parallel span'lar bo'lsa yig'indi ildiz davomiyligidan katta bo'ladi (CPU vaqti emas, "ish" hajmi).
  checklist:
    - "Bolalar oraliqlari birlashmasi hisoblanadi, oddiy yig'indi emas"
    - "Ota chegarasidan chiqqan qism hisobga olinmaydi"
    - "Bir servisning bir nechta span'i yig'iladi"
    - "Ketma-ket daraxtda yig'indi ildiz davomiyligiga teng"
---

## Muammo

`GET /orders` ning p99 kechikishi 2.4 soniyaga chiqdi. Dashboard (100-dars) gateway sekin ekanini ko'rsatadi, lekin `gateway` ichida qadam yo'q: u `auth` ni, keyin `orders` ni chaqiradi, `orders` esa PostgreSQL'ga va parallel ravishda `inventory` hamda `pricing` ga murojaat qiladi. Har servisning o'z metrikasi va logi bor, lekin ular bir so'rovni bog'lamaydi. Loglarni `reqId` bo'yicha qo'lda yig'ish mumkin (101-dars), ammo bu "qaysi servisda nima yozilgan" ni beradi, "so'rovning 2.4 soniyasi qayerga ketdi" degan savolga javob bermaydi: vaqt chegaralari va ichma-ich chaqiruv tuzilmasi log qatorlarida yo'q.

Distributed tracing aynan shu savolga javob beradi. Metrika "sekin" deydi, log bitta servis ichidagi tafsilotni beradi, trace esa bitta so'rovning servislar orasidagi to'liq yo'lini va har qadamning vaqtini ko'rsatadi. Bu darsda trace nima ekani, servislar orasida u qanday yetib borishi (va qachon uzilishi) va uni qanday o'qish kerakligi ko'riladi. Hajmni boshqarish (sampling) va OpenTelemetry Collector keyingi darsda (104).

## Asosiy g'oya

### Trace va span

Google'ning Dapper tizimi (2010) g'oyasi: bitta so'rovga xizmat qilgan hamma ishlar daraxt bo'ladi. **Trace** butun so'rov, **span** esa uning ichidagi bitta ish birligi: HTTP so'rovni qayta ishlash, boshqa servisga chaqiruv, SQL so'rov. Har span quyidagilarga ega:

- `trace_id`: butun trace uchun umumiy 16 bayt.
- `span_id`: shu span uchun 8 bayt, `parent_span_id`: uni kim ochgani (ildiz span'da yo'q).
- nom, boshlanish va tugash vaqti.
- `kind`: `SERVER` (kiruvchi so'rovni qabul qildi), `CLIENT` (tashqariga chaqiruv), `INTERNAL`, `PRODUCER` va `CONSUMER` (navbat orqali asinxron aloqa).
- `attributes`: kalit-qiymat juftliklari. Nomlar OpenTelemetry semantic conventions'dan olinadi: `http.request.method`, `http.route`, `url.path`, `db.system.name`.
- `events`: span ichidagi vaqtli belgilar (masalan, exception).
- `status`: `UNSET`, `OK` yoki `ERROR`.

Bir HTTP chaqiruv odatda ikki span beradi: chaqiruvchi tomonda `CLIENT`, qabul qiluvchi tomonda `SERVER`. CLIENT davomiyligi doim SERVER'nikidan uzunroq: u tarmoq kechikishi va navbatni ham o'z ichiga oladi. Bu farq ham diagnostika uchun foydali.

### Context propagation

Daraxt tuzilishi uchun har span o'z parent'ini bilishi kerak. Buning uchun **context** (joriy trace-id, span-id, sampling bayrog'i) ikki joyda uzatilishi kerak:

1. **Jarayon ichida.** Node.js'da bitta so'rovga tegishli asinxron kod zanjirida (`await`, callback, `setTimeout`) joriy span'ni yo'qotmaslik uchun OpenTelemetry `AsyncLocalStorage` asosidagi context manager ishlatadi: SDK ishga tushganda u avtomatik o'rnatiladi. Shuning uchun `await db.query(...)` ichida ochilgan span so'rov span'ining bolasi bo'ladi.
2. **Jarayonlar orasida.** Context chiquvchi so'rov sarlavhasiga yoziladi (inject), qabul qiluvchi tomonda o'qiladi (extract). Standart sarlavha W3C `traceparent`.

```mermaid
sequenceDiagram
    participant G as gateway
    participant O as orders
    participant I as inventory
    Note over G: SERVER span A (ildiz)
    G->>O: traceparent: 00-T-B-01 (B = gateway CLIENT span)
    Note over O: SERVER span C, parent = B
    O->>I: traceparent: 00-T-D-01 (D = orders CLIENT span)
    Note over I: SERVER span E, parent = D
```

### traceparent formati

`traceparent` to'rt maydon, chiziqcha bilan ajratilgan: `00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01`.

| Maydon | Uzunlik | Ma'nosi |
|---|---|---|
| version | 2 hex | hozir `00`; `ff` yaroqsiz |
| trace-id | 32 hex | butun trace uchun; hammasi nol bo'lsa yaroqsiz |
| parent-id | 16 hex | chaqiruvchi span-id'si; hammasi nol bo'lsa yaroqsiz |
| trace-flags | 2 hex | bit `01` = sampled, bit `02` = random-trace-id (Level 2) |

Hamma hex belgilar **kichik harf**. `tracestate` esa ixtiyoriy qo'shimcha sarlavha: vendorlarga xos ma'lumot `kalit=qiymat` ro'yxati ko'rinishida (ko'pi bilan 32 a'zo; spetsifikatsiya kamida 512 belgi uzatishni tavsiya qiladi). Kerak bo'lsa, uni o'zgartirgan vendor o'z kalitini ro'yxat boshiga qo'yadi.

## Chuqurroq: qoidalar, uzilgan trace'lar va critical path

**Yaroqsiz sarlavha.** Parse bo'lmagan yoki yaroqsiz `traceparent` uchun spetsifikatsiya trace'ni **qayta boshlashni** aytadi: yangi trace-id, yangi ildiz. So'rov rad etilmaydi. Tashqi, ishonchsiz mijoz yuborgan sarlavhani ham shu usulda "darvoza" servisi (edge) atayin qayta boshlashi mumkin: bu spetsifikatsiyadagi alohida mutatsiya (Restart trace) va tashqi tomonning trace'ni bizning backend'imizga majburan qo'shishidan himoya qiladi.

**Sampling bayrog'i.** `sampled` bayrog'i "chaqiruvchi bu trace'ni yozib oldi" ma'nosida. Servis kelgan bayroqni hurmat qilishi tavsiya etiladi, aks holda trace'ning o'rtasi yo'qoladi. OpenTelemetry SDK'da buni `ParentBased` sampler qiladi: ildizda tanlangan sampler (masalan, ratio) qaror qiladi, qolgan joylarda parent bayrog'iga ergashadi. Spetsifikatsiya bo'yicha `TraceIdRatioBased` sampler eskirgan (deprecated, kamida 2027 yil 1 yanvargacha o'zgartirilmaydi) va unga ProbabilitySampler almashtiradi (hozircha Development holatida). Ikkalasi ham parent bayrog'ini e'tiborsiz qoldiradi, shuning uchun ularni `ParentBased` ichiga o'rash kerak. Bu mavzu 104-darsda to'liq ko'riladi.

**Critical path.** So'rov davomiyligini belgilaydigan eng uzun ketma-ket zanjir. Ketma-ket chaqiruvlarning hammasi unga kiradi, parallel chaqiruvlardan esa faqat eng sekini. Shuning uchun parallel branch'dagi tezroq servisni optimallashtirish umumiy kechikishni o'zgartirmaydi. **Self time** esa span'ning o'z ishi: davomiylik minus bolalar egallagan vaqt. Katta self time ko'p bo'lgan span o'sha servis ichidagi sekin kod (CPU, blokirovka) belgisi, 105-darsdagi profiling shunga javob beradi.

**Trace'lar qachon uziladi.** Context yo'lda bir joyda yo'qolsa, daraxt bo'laklarga bo'linadi: har bo'lak o'z ildiziga ega bo'lgan alohida trace bo'lib qoladi.

- Chiquvchi chaqiruvni instrumentatsiya ko'rmaydi. Quyida real misol: Node.js 22 global `fetch()` va faqat `HttpInstrumentation`.
- Proxy yoki API gateway `traceparent` sarlavhasini tashlab yuboradi yoki ruxsat etilgan sarlavhalar ro'yxatida u yo'q.
- Navbat orqali aloqa: xabar sarlavhalariga context yozilmasa, `PRODUCER` va `CONSUMER` span'lari bog'lanmaydi.
- Context manager ishlamaydigan joylar: ba'zi connection pool'lar va callback'larni boshqa kontekstda chaqiradigan kutubxonalar, worker thread'lar. Bunda span'ni qo'lda `context.with` bilan ulash kerak.

**Narx.** Har span xotira, CPU va tarmoq sarflaydi. Laboratoriyadagi misol so'rovda 10 span bor; 1000 so'rov/s da bu 10000 span/s degani. Shuning uchun production'da hamma trace saqlanmaydi (sampling) va juda mayda, tez-tez chaqiriladigan funksiyalar uchun span ochilmaydi.

## Misol: traceparent, simulyatsiya va real OpenTelemetry

### Laboratoriya: tekshiruv va propagation

Birinchi blok `parseTraceparent` ni olti sarlavhada sinaydi, so'ng `tracestate` ni o'qiydi va ikkita servis tracer'ini ulaydi. `gateway` ildiz sampler sifatida `ratio(0.5)` ni `ParentBased` ichida ishlatadi, `orders` esa `ParentBased(never())`: ildiz bo'lsa hech narsani yozmaydi, aks holda parent'ga ergashadi. Bu **model** (`ops.trace`), real SDK emas, lekin qoidalar W3C va OpenTelemetry spetsifikatsiyalaridan.

```ops run
const { trace } = ops;
const cases = [
  "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01",
  "00-4BF92F3577B34DA6A3CE929D0E0E4736-00f067aa0ba902b7-01",
  "00-00000000000000000000000000000000-00f067aa0ba902b7-01",
  "ff-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01",
  "cc-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01-future-field",
  "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01-extra",
];
for (const h of cases) {
  const p: any = trace.parseTraceparent(h);
  console.log(p.valid ? `valid   sampled=${p.sampled} v=${p.version}` : `INVALID ${p.reason}`, " <-", h.slice(0, 24) + "...");
}
console.log(trace.tracestate.parse("congo=t61rcWkgMzE,rojo=00f067aa0ba902b7").entries);
console.log(trace.tracestate.format(trace.tracestate.set([["congo", "t61"], ["rojo", "00f"]], "rojo", "new")));
const gw = trace.tracer({ service: "gateway", seed: 1, sampler: trace.samplers.parentBased(trace.samplers.ratio(0.5)) });
const od = trace.tracer({ service: "orders", seed: 2, sampler: trace.samplers.parentBased(trace.samplers.never()) });
let same = 0, sampledRoot = 0;
for (let i = 0; i < 100; i++) {
  const a = gw.startSpan("GET /orders", { kind: "SERVER" });
  const b = od.startSpan("GET /orders", { kind: "SERVER", parent: a.traceparent() });
  if (a.sampled) sampledRoot++;
  if (a.sampled === b.sampled && b.traceId === a.traceId && b.parentSpanId === a.spanId) same++;
}
console.log(`ildiz sampled: ${sampledRoot}/100, ota-ona qaroriga mos child: ${same}/100`);
```

```text
valid   sampled=true v=00  <- 00-4bf92f3577b34da6a3ce9...
INVALID hex faqat kichik harflarda bo'lishi kerak  <- 00-4BF92F3577B34DA6A3CE9...
INVALID trace-id hammasi nol - yaroqsiz  <- 00-000000000000000000000...
INVALID version ff yaroqsiz  <- ff-4bf92f3577b34da6a3ce9...
valid   sampled=true v=cc  <- cc-4bf92f3577b34da6a3ce9...
INVALID version 00 uchun uzunlik aynan 55 bo'lishi kerak (61)  <- 00-4bf92f3577b34da6a3ce9...
[
  [
    "congo",
    "t61rcWkgMzE"
  ],
  [
    "rojo",
    "00f067aa0ba902b7"
  ]
]
rojo=new,congo=t61
ildiz sampled: 48/100, ota-ona qaroriga mos child: 100/100
```

Yaroqsiz holatlar: bosh harflar, nol trace-id va `ff` versiya. `cc` versiya kelajakdagi format: kamida 55 belgi bo'lsa va birinchi to'rt maydon `00` shaklida bo'lsa o'qiladi, qo'shimcha maydonlar e'tiborsiz qoldiriladi. `00` versiyada esa 55 belgidan ortiq narsa yaroqsiz. `tracestate.set` o'zgargan kalitni ro'yxat boshiga olib chiqadi (`rojo=new,congo=t61`). Oxirgi qatorda ildizda ratio qaror qildi (100 dan 48 tasi sampled), `orders` esa `never()` bo'lishiga qaramay parent bayrog'iga 100 holatda mos keldi: shu `ParentBased` ishi.

### Laboratoriya: bitta so'rovning trace'i

`simulateRequest` quyidagi daraxtni quradi: `gateway` `auth` ni, keyin `orders` ni chaqiradi; `orders` PostgreSQL'ga so'rov qiladi va parallel ravishda `inventory` hamda `pricing` ga murojaat qiladi (`pricing` timeout bilan xato beradi). `!` belgisi xatoli span'larni ko'rsatadi.

```ops run
const req = ops.trace.simulateRequest({ service: "gateway", op: "GET /orders", dur: 5, children: [
  { service: "auth", op: "POST /verify", dur: 4 },
  { service: "orders", op: "GET /orders", dur: 3, children: [
    { service: "orders", op: "SELECT orders", db: "postgresql", dur: 30 },
    { service: "inventory", op: "GET /stock", dur: 10, parallel: true },
    { service: "pricing", op: "GET /prices", dur: 15, parallel: true, error: "timeout" }] }] }, { seed: 5 });
req.print();
req.printHops();
req.criticalPath().print();
```

```text
Trace b0c5389f1597b875e73ac7bda903774c  (10 span, 5 servis, 63ms)
gateway    GET /orders            |!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!| 63ms
gateway      → POST /verify       |   ████                                 | 6ms
auth           POST /verify       |    ██                                  | 4ms
gateway      → GET /orders        |       !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!| 52ms
orders         GET /orders        |        !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!! | 50ms
orders           → SELECT orders  |          ███████████████████           | 30ms
orders           → GET /stock     |                             ███████    | 12ms
inventory          GET /stock     |                             ███████    | 10ms
orders           → GET /prices    |                             !!!!!!!!!! | 17ms
pricing            GET /prices    |                             !!!!!!!!!! | 15ms
gateway -> auth   traceparent: 00-b0c5389f1597b875e73ac7bda903774c-451f78fd3e14d951-01
gateway -> orders   traceparent: 00-b0c5389f1597b875e73ac7bda903774c-82cea623a29350c7-01
orders -> inventory   traceparent: 00-b0c5389f1597b875e73ac7bda903774c-1314bc8640ee0cbc-01
orders -> pricing   traceparent: 00-b0c5389f1597b875e73ac7bda903774c-8a1c4b872740c423-01
Critical path: 63ms
 service | span          | ms | %
---------+---------------+----+-------
 orders  | SELECT orders | 30 | 47.62
 pricing | GET /prices   | 15 | 23.81
 gateway | GET /orders   | 5  | 7.94
 auth    | POST /verify  | 4  | 6.35
 orders  | GET /orders   | 3  | 4.76
 gateway | POST /verify  | 2  | 3.17
 gateway | GET /orders   | 2  | 3.17
 orders  | GET /prices   | 2  | 3.17
```

Birinchi jadval trace daraxti: 10 span, 5 servis, jami 63 ms. Har chaqiruv ikki span beradi (CLIENT `→` va SERVER), ular orasidagi farq tarmoq kechikishi. `inventory` va `pricing` bir vaqtda boshlangan (bir ustunda), `pricing` uzoqroq davom etadi va xato bilan tugaydi. `printHops` har servisdan servisga yuborilgan `traceparent` ni beradi: trace-id hamma yerda bir xil, parent-id esa har hop'da boshqa (chaqiruvchi CLIENT span'ining id'si). Critical path jadvali 63 ms ni span'larga bo'ladi: `SELECT orders` 30 ms (48%) va `pricing` 15 ms. `inventory` jadvalda yo'q, chunki u parallel va `pricing` dan qisqa: uni tezlashtirish umumiy vaqtni o'zgartirmaydi.

### Real: OpenTelemetry JS bilan uchta servis

Endi haqiqiy kod. Bu muhitda (Node.js 22.23, host'dagi `npm`) `@opentelemetry/sdk-node` 0.302.0, `@opentelemetry/instrumentation-http` 0.302.0 o'rnatildi (SDK trace paketi `@opentelemetry/sdk-trace` 3.1.2, API 1.10.0). Har servis alohida jarayon: `gateway` `orders` ni, `orders` esa `inventory` ni `http.get` bilan chaqiradi. Tugagan span'lar bitta JSON qatorga chop etiladi.

```ts
// tracing.js: har servis `require("./tracing")` bilan boshlanadi
const { NodeSDK } = require("@opentelemetry/sdk-node");
const { SimpleSpanProcessor } = require("@opentelemetry/sdk-trace");
const { HttpInstrumentation } = require("@opentelemetry/instrumentation-http");
const { UndiciInstrumentation } = require("@opentelemetry/instrumentation-undici");
const { ExportResultCode } = require("@opentelemetry/core");

class LineExporter {
  export(spans, done) {
    for (const s of spans) {
      const sc = s.spanContext();
      console.log(JSON.stringify({
        service: process.env.SERVICE,
        kind: ["INTERNAL", "SERVER", "CLIENT", "PRODUCER", "CONSUMER"][s.kind],
        traceId: sc.traceId, spanId: sc.spanId,
        parentSpanId: s.parentSpanContext?.spanId ?? null,
        startMs: s.startTime[0] * 1e3 + s.startTime[1] / 1e6,
        ms: Math.round((s.endTime[0] - s.startTime[0]) * 1e3 + (s.endTime[1] - s.startTime[1]) / 1e6),
      }));
    }
    done({ code: ExportResultCode.SUCCESS });
  }
  shutdown() { return Promise.resolve(); }
}

new NodeSDK({
  serviceName: process.env.SERVICE,
  spanProcessors: [new SimpleSpanProcessor({ exporter: new LineExporter() })],
  instrumentations: [new HttpInstrumentation(), ...(process.env.UNDICI ? [new UndiciInstrumentation()] : [])],
}).start();
```

```bash
# show.sh: span'larni vaqt bo'yicha tartiblab, id'larni qisqartirib chiqaradi
cat "$@" | grep '^{' | jq -s -r '(map(.startMs)|min) as $t0 | sort_by(.startMs)[] |
  "\((.startMs-$t0)|floor|tostring|("   "+.)[-3:])ms \(.service|.+"          "|.[0:9]) \(.kind|.+"       "|.[0:6]) trace=\(.traceId[0:8]) span=\(.spanId[0:8]) parent=\((.parentSpanId // "-")[0:8]) \(.ms)ms"'
```

```bash
SERVICE=inventory PORT=3103 DELAY=30 node server.js > inventory.log 2>&1 &
SERVICE=orders PORT=3102 DOWNSTREAM=3103 DELAY=10 SHOW_HEADERS=1 node server.js > orders.log 2>&1 &
SERVICE=gateway PORT=3101 DOWNSTREAM=3102 DELAY=5 node server.js > gateway.log 2>&1 &
curl -s localhost:3101/orders
grep traceparent orders.log   # server.js SHOW_HEADERS=1 da kelgan sarlavhani yozadi
./show.sh inventory.log orders.log gateway.log
```

```text
orders oldi: traceparent=00-1b3a4ce87872255e6be45611aab49772-821f6886108f8270-01
  0ms gateway   SERVER trace=1b3a4ce8 span=a373f0f5 parent=- 82ms
  7ms gateway   CLIENT trace=1b3a4ce8 span=821f6886 parent=a373f0f5 72ms
 19ms orders    SERVER trace=1b3a4ce8 span=f75410c4 parent=821f6886 61ms
 31ms orders    CLIENT trace=1b3a4ce8 span=9574f744 parent=f75410c4 45ms
 39ms inventory SERVER trace=1b3a4ce8 span=7eb92e2c parent=9574f744 35ms
```

`orders` qabul qilgan `traceparent` ning parent-id qismi (`821f6886108f8270`) `gateway` CLIENT span-id'sining boshi (`821f6886`) bilan bir xil, `orders` SERVER span'ning parent'i ham shu. Ya'ni context haqiqatan HTTP sarlavhasi orqali o'tdi, hech qanday qo'lda kod yozilmagan. CLIENT span (`72 ms`) ichidagi SERVER (`61 ms`) dan uzunroq: 11 ms tarmoq va navbat. Trace-id va span-id'lar har ishga tushirishda boshqacha bo'ladi.

### Real: `fetch()` trace'ni uzadi

Xuddi shu `gateway` va `orders` ni `http.get` o'rniga global `fetch()` bilan chaqirsak (boshqa hech narsa o'zgarmaydi):

```bash
SERVICE=orders PORT=3102 SHOW_HEADERS=1 node server2.js > orders.log 2>&1 &
SERVICE=gateway PORT=3101 DOWNSTREAM=3102 node server2.js > gateway.log 2>&1 &
curl -s localhost:3101/
grep traceparent orders.log; ./show.sh orders.log gateway.log
```

```text
oldi: traceparent=undefined
  0ms gateway   SERVER trace=125d80c4 span=98d74e6d parent=- 34ms
 20ms orders    SERVER trace=5a68a4b5 span=327a4ac4 parent=- 6ms
```

Ikki xil trace-id, ikkala span ham ildiz (`parent=-`), `orders` hech qanday `traceparent` olmadi. `fetch()` Node.js'da undici kutubxonasi orqali o'tadi va `HttpInstrumentation` uni patch qilmaydi, shuning uchun gateway chiquvchi so'rovga context qo'shmadi va CLIENT span ham ochilmadi. Dasturda xato yo'q, so'rovlar muvaffaqiyatli, faqat trace'lar yo'q. Yechim: `@opentelemetry/instrumentation-undici` (0.36.1) ni `instrumentations` ro'yxatiga `new UndiciInstrumentation()` sifatida qo'shish (`tracing.js` da `UNDICI=1` bo'lganda yoqiladi):

```bash
UNDICI=1 SERVICE=orders PORT=3102 SHOW_HEADERS=1 node server2.js > orders.log 2>&1 &
UNDICI=1 SERVICE=gateway PORT=3101 DOWNSTREAM=3102 node server2.js > gateway.log 2>&1 &
curl -s localhost:3101/
grep traceparent orders.log; ./show.sh orders.log gateway.log
```

```text
oldi: traceparent=00-2a858f29ad764a4faa96305ac899879e-076f02ca526f933b-01
  0ms gateway   SERVER trace=2a858f29 span=1e778294 parent=- 33ms
 15ms gateway   CLIENT trace=2a858f29 span=076f02ca parent=1e778294 14ms
 23ms orders    SERVER trace=2a858f29 span=74e33169 parent=076f02ca 3ms
```

Endi bitta trace-id, CLIENT span paydo bo'ldi va `orders` SERVER span'i uning bolasi. Bu holat production'da keng tarqalgan: trace'lar "bor" ko'rinadi, lekin ularning har biri bitta servisdan iborat.

### Mashq: self time

Starter bolalar davomiyligini oddiy qo'shadi. Parallel bolalar uchun manfiy natija beradi: uni tuzating.

```ops run
type S = { id: string; parent: string | null; service: string; start: number; end: number };

// Har servisning "o'z vaqti" (self time): span davomiyligidan bolalar span'lari
// egallagan vaqt chiqarib tashlanadi. Natija: servis nomi -> ms.
function selfTimeByService(spans: S[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const s of spans) {
    const kids = spans.filter((k) => k.parent === s.id);
    // TODO: parallel (bir-birini kesib o'tuvchi) bolalar vaqtini ikki marta ayirmang
    const childTime = kids.reduce((a, k) => a + (k.end - k.start), 0);
    out[s.service] = (out[s.service] ?? 0) + (s.end - s.start - childTime);
  }
  return out;
}

const spans: S[] = [
  { id: "a", parent: null, service: "gateway", start: 0, end: 100 },
  { id: "b", parent: "a", service: "inventory", start: 10, end: 60 },
  { id: "c", parent: "a", service: "pricing", start: 20, end: 80 },
];
console.log(selfTimeByService(spans));
```

```ops test
const r1 = selfTimeByService([{ id: "a", parent: null, service: "gw", start: 0, end: 100 }]);
check("bolasiz span: o'z vaqti butun davomiylik", () => r1.gw === 100);
const seq = selfTimeByService([
  { id: "a", parent: null, service: "gw", start: 0, end: 100 },
  { id: "b", parent: "a", service: "auth", start: 10, end: 40 },
  { id: "c", parent: "a", service: "orders", start: 50, end: 70 },
]);
check("ketma-ket bolalar: ota o'z vaqti 50 ms", () => seq.gw === 50 && seq.auth === 30 && seq.orders === 20);
const par = selfTimeByService([
  { id: "a", parent: null, service: "gw", start: 0, end: 100 },
  { id: "b", parent: "a", service: "inventory", start: 10, end: 60 },
  { id: "c", parent: "a", service: "pricing", start: 20, end: 80 },
]);
check("parallel bolalar birlashmasi ayriladi (10..80 = 70 ms), ota 30 ms", () => par.gw === 30);
check("bola ota chegarasidan chiqsa, faqat ichkari qismi ayriladi", () => {
  const r = selfTimeByService([
    { id: "a", parent: null, service: "gw", start: 0, end: 50 },
    { id: "b", parent: "a", service: "x", start: 40, end: 90 },
  ]);
  return r.gw === 40;
});
check("bir servisning bir nechta span'i yig'iladi", () => {
  const r = selfTimeByService([
    { id: "a", parent: null, service: "gw", start: 0, end: 20 },
    { id: "b", parent: null, service: "gw", start: 30, end: 40 },
  ]);
  return r.gw === 30;
});
check("ketma-ket so'rovda hamma self time yig'indisi ildiz davomiyligiga teng", () => {
  const req = ops.trace.simulateRequest({ service: "gateway", op: "GET /orders", dur: 5, children: [
    { service: "auth", op: "POST /verify", dur: 4 },
    { service: "orders", op: "GET /orders", dur: 3, children: [{ service: "orders", op: "SELECT orders", db: "postgresql", dur: 30 }] },
  ] }, { seed: 2 });
  const spans = req.spans.map((s: any) => ({ id: s.spanId, parent: s.parentSpanId || null, service: s.service, start: s.start, end: s.end }));
  const total = Object.values(selfTimeByService(spans)).reduce((a, b) => a + b, 0);
  const root = req.spans.find((s: any) => !s.parentSpanId);
  return Math.abs(total - (root.end - root.start)) < 1e-6;
});
```

## Qachon qo'llamaslik kerak

- **Har so'rovni 100% saqlash.** Katta trafikda trace saqlash narxi tez o'sadi. Sampling shart (104-dars): xatolar va sekin so'rovlar uchun tail sampling, qolgani uchun kichik ulush.
- **Har funksiyaga span.** Mikrosekundlik, ko'p chaqiriladigan funksiyalar trace'ni o'qib bo'lmaydigan qiladi va CPU yeydi. Span'ni tarmoq chaqiruvlari, DB so'rovlari va ma'noli biznes qadamlari uchun oching. Funksiya ichidagi vaqtni profiling (105-dars) aniqroq ko'rsatadi.
- **Trace metrikani almashtirmaydi.** "Xatolar ulushi qancha" va SLO (106-dars) agregat savol: ular metrika bilan hisoblanadi. Trace sampled bo'lgani uchun uning ulushlari butun trafikni aks ettirmaydi (xatolarga ko'proq e'tibor beradigan tail sampling'da ayniqsa).
- **Sezgir ma'lumotni attribute'ga yozmang.** `db.query.text` kabi attribute'larda parol, token yoki shaxsiy ma'lumot bo'lishi mumkin; trace backend'i ko'pincha loglardan kengroq auditoriyaga ochiq bo'ladi.
- **Monolit va bitta servis.** Hamma ish bitta jarayonda bo'lsa, trace ichidagi daraxt sayoz va profiler ko'proq foyda beradi. Tracing servislar va asinxron chegaralar ko'paygan sari qimmatli bo'ladi.

## Production'da

- **Propagation qamrovi.** Trace backend'ida "bir trace'dagi servislar soni" taqsimotini ko'ring. Hamma trace 1 servisli bo'lsa (yuqoridagi `fetch` holati), context uzilgan. Yangi servis qo'shilganda uning chiquvchi chaqiruvlari (HTTP klient, gRPC, navbat) instrumentatsiyasini tekshiring.
- **Yetim span'lar.** Parent'i yo'q (lekin ildiz bo'lmasligi kerak) span'lar ulushi uzilishni ko'rsatadi.
- **Log bilan bog'lash.** Har log qatoriga `trace_id` va `span_id` yozing (101-dars): trace'dan loglarga va aksincha o'tish mumkin bo'ladi.
- **service.name.** Har servisga barqaror `service.name` bering; aks holda trace'da `unknown_service:node` ko'rinadi.
- **Proxy va gateway.** Ingress, API gateway va service mesh (70-dars) `traceparent` ni o'tkazishini yoki o'zi span ochishini tekshiring. Tashqi mijoz sarlavhasiga ishonish yoki ishonmaslik siyosatini belgilang (restart).
- **Checklist:** `traceparent` hamma hop'da uzatilmoqda; hamma HTTP klientlari (shu jumladan `fetch`) instrumentatsiyalangan; sampler ildizda `ParentBased`; log'larda `trace_id` bor; attribute'larda sirlar yo'q.

## Xulosa

- Trace so'rovning servislar orasidagi yo'lini span'lar daraxti sifatida beradi; metrika "sekin" deydi, trace "qayerda" ni ko'rsatadi.
- Context jarayon ichida `AsyncLocalStorage` orqali, jarayonlar orasida `traceparent` sarlavhasi orqali o'tadi: trace-id doimiy, parent-id har hop'da almashadi.
- `traceparent` qat'iy formatga ega (kichik hex, nol id va `ff` versiya yaroqsiz); yaroqsiz sarlavha trace'ni qayta boshlaydi.
- Chiquvchi chaqiruvni instrumentatsiya ko'rmasa (masalan, `fetch` va faqat `HttpInstrumentation`), trace jimgina uziladi: xato yo'q, lekin trace'lar bo'laklarga bo'linadi.
- Optimallashtirish critical path ustida; parallel branch'dagi tez servisni yaxshilash umumiy kechikishni o'zgartirmaydi. Self time sekin kod qayerda ekanini ko'rsatadi.
- Hajm uchun sampling kerak: qaror ildizda bir marta qabul qilinadi (`ParentBased`) va `sampled` bayrog'i bilan tarqaladi.
