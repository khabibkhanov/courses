---
n: 104
slug: opentelemetry
title: "OpenTelemetry: SDK, Collector, OTLP va sampling"
summary: "Har servis o'z backend manzili va kaliti bilan telemetriyani to'g'ridan-to'g'ri yuborsa, backend almashtirish 40 ta servisni qayta deploy qilishni talab qiladi, hamma trace saqlash esa qimmat. OpenTelemetry arxitekturasi: API va SDK ajratilgan, SDK ichida Resource, Sampler, SpanProcessor va Exporter, OTLP protokoli (gRPC 4317, HTTP 4318, `/v1/traces`), Collector'ning receiver, processor, exporter pipeline'i va agent hamda gateway joylashuvi. Head sampling (qaror boshida, ParentBased va ratio) va tail sampling (`tail_sampling`: `decision_wait` 30 s, `num_traces` 50000, trace'ning hamma span'lari bitta instansiyada). Real OpenTelemetry Collector 0.167 va OpenTelemetry JS SDK bilan 200 so'rovlik yuklama: 10% head sampling 10 ta xatoning bittasini saqlaydi, tail sampling hammasini. Mashqda tail sampling buferi va `num_traces` hajmi hisoblanadi."
duration: 60
sources:
  - id: otel-collector
    note: "arxitektura (receiver, processor, exporter, connector, pipeline), agent va gateway; konfiguratsiya, `validate`"
  - id: otlp
    note: "OTLP/gRPC (4317) va OTLP/HTTP (4318, `/v1/traces`), protobuf va JSON kodlash, partial_success, retry"
  - id: otel-sampling
    note: "head va tail sampling farqi, ParentBased, tail sampling'ning kamchiliklari"
  - id: otel-js
    note: "NodeSDK, instrumentation, OTLP exporter, `OTEL_*` o'zgaruvchilari"
  - id: otel-semconv
    note: "`service.name` resource atributi, HTTP va DB span atributlari"
quiz:
  - q: "Gateway Collector 3 ta replica, oldida oddiy Kubernetes Service (round-robin). `tail_sampling` yoqilgan. Xato trace'larning ko'pi baribir saqlanmayapti, saqlanganlari esa kamroq span'li. Sabab?"
    options:
      - "`decision_wait` juda katta"
      - "Probabilistic policy xatolarni ham 5% ga tushiradi"
      - "Bitta trace'ning span'lari turli replikalarga tushyapti: har replika trace'ning faqat bir qismini ko'radi, xato span bo'lmagan replika trace'ni 'oddiy' deb hisoblaydi. Birinchi qatlamda `loadbalancing` exporter (`routing_key: traceID`) bilan trace'ni bitta replikaga yo'naltirish kerak"
      - "Collector span'larni gRPC orqali qabul qila olmaydi"
    answer: 2
    explain: "Tail sampling hamma span'larning bitta Collector instansiyasida bo'lishini talab qiladi (processor README'sida MUST). Round-robin buni buzadi. Standart yechim: ikki qatlam, birinchisi trace-id bo'yicha yo'naltiradi, ikkinchisi sampling qiladi. `decision_wait` va probabilistic policy bu simptomni tushuntirmaydi."
  - q: "Real yuklamada 200 so'rovdan 10 tasi xato, 10 tasi sekin edi. SDK'da `parentbased_traceidratio` 0.1 bilan 16 trace saqlandi, shundan 1 tasi xatoli, 0 tasi sekin. Nega?"
    options:
      - "Qaror trace boshida, so'rov hali bajarilmasdan qabul qilinadi; u xato yoki sekin bo'lishini bilmaydi, shuning uchun xatolar ham boshqalar kabi 10% ehtimol bilan saqlanadi"
      - "Sampler xatolarni ataylab tashlaydi"
      - "OTLP exporter xatoli span'larni yubormaydi"
      - "Xato span'lar 10% dan kam bo'lgani uchun sampler ularni hisobga olmaydi"
    answer: 0
    explain: "Head sampling qarori ildiz span ochilganda, natija noma'lum paytda qilinadi, shuning uchun uning kutilgan qamrovi xato ham, sekin ham trace'lar uchun 10% atrofida. Tail sampling'da qaror trace tugagach qilinadi va xato yoki sekin trace'lar to'liq saqlanadi, narxi esa Collector buferi."
  - q: "Gateway Collector'ga sekundiga 5000 yangi trace keladi, `decision_wait` default (30 s), `num_traces` default (50000). Nima kutiladi?"
    options:
      - "Hammasi yaxshi: 50000 yetarli"
      - "Collector ishga tushmaydi"
      - "Sampling probabilistic'ga o'tadi"
      - "Kerakli bufer 5000 x 30 = 150000 trace, `num_traces` 50000: halqasimon bufer to'lib, eng eski trace'lar qaror qabul qilinmasdan o'chiriladi. `num_traces` ni oshirish (xotira hisobiga) yoki `decision_wait` ni kamaytirish kerak"
    answer: 3
    explain: "Trace buferda kelgan paytidan `decision_wait` gacha turadi, shuning uchun hajm = tezlik x kutish. Bufer to'lganda eng eski trace qaror qilinmay chiqarib tashlanadi (xato trace'lar ham). Mashqdagi `minNumTraces` shu formula."
  - q: "Jamoa SDK'dan to'g'ridan-to'g'ri backend'ga OTLP yuboryapti. Collector qo'shishning asosiy sababi qaysi (va narxi nima)?"
    options:
      - "OTLP faqat Collector orqali ishlaydi"
      - "Sampling, redaction, retry, kalitlar va backend almashtirish ilovadan tashqarida bitta joyda boshqariladi; narxi: yana bir komponentni ishlatish, kuzatish va masshtablash kerak"
      - "Collector span'larni tezlashtiradi, chunki u xotirada ishlaydi"
      - "SDK Collector'siz span yubora olmaydi"
    answer: 1
    explain: "SDK to'g'ridan-to'g'ri OTLP yubora oladi va kichik tizimlar uchun bu to'g'ri tanlov. Collector'ning qiymati markazlashtirish: sampling siyosatini, atributlarni tozalashni, backend manzili va kalitlarini 40 ta servisni qayta deploy qilmasdan o'zgartirish. Evaziga u ham production komponent: memory_limiter, monitoring, replika."
  - q: "`curl -X POST localhost:4318/traces -d @spans.json` 404 qaytaradi. OTLP/HTTP bo'yicha nima noto'g'ri?"
    options:
      - "Yo'l `/v1/traces` bo'lishi va `Content-Type: application/json` (yoki `application/x-protobuf`) berilishi kerak"
      - "OTLP/HTTP 4317 portida ishlaydi"
      - "OTLP/HTTP faqat protobuf qabul qiladi, JSON yo'q"
      - "So'rov GET bo'lishi kerak"
    answer: 0
    explain: "Spetsifikatsiya: OTLP/HTTP default porti 4318, trace'lar uchun yo'l `/v1/traces`, POST, tana protobuf yoki JSON-protobuf (Content-Type bilan). 4317 gRPC porti. Darsdagi real misolda laboratoriya JSON'i shu yo'lga POST qilinganda Collector `200 OK` va `partialSuccess: {}` berdi."
  - q: "Tail sampling yoqilgandan keyin backend'dagi 'xato ulushi' trace'lardan hisoblanganda 4%, haqiqiy esa 0.5% chiqdi. Nega, va qanday tuzatiladi?"
    options:
      - "Backend noto'g'ri hisoblaydi, Collector aybdor emas"
      - "SDK xatolarni ikki marta sanaydi"
      - "Collector xato span'larni nusxalaydi"
      - "Tail sampling xato trace'larni ataylab ko'proq saqlaydi (qiyshaygan tanlama): ulushlarni saqlangan trace'lardan hisoblab bo'lmaydi. RED metrikalarni sampling'dan oldin, masalan `spanmetrics` connector bilan hamma span'lardan hosil qilish kerak"
    answer: 3
    explain: "Siyosat 'hamma xato, 5% qolgani' bo'lsa, saqlangan to'plamda xato ulushi sun'iy ravishda oshgan. SLO va alert uchun ulush metrikadan (hamma trafik bo'yicha) olinadi. `spanmetrics` connector Collector'da span'lardan metrika hosil qiladi va u sampling processor'dan oldin turishi mumkin."
task:
  title: "Tail sampling buferi: tashlangan trace'lar va num_traces"
  prompt: |
    Tail sampling processor har yangi trace'ni `num_traces` o'lchamli halqasimon buferga qo'yadi va `decision_wait` o'tgach qaror qabul qilib, uni buferdan chiqaradi. Bufer to'la bo'lganda yangi trace kelsa, eng eski trace qarorsiz o'chiriladi.

    Ikki funksiya yozing:

    - `dropped(arrivals, decisionWaitMs, numTraces)`: yangi trace'larning kelish vaqtlari (ms, o'sish tartibida) bo'yicha qarorsiz tashlangan trace'lar sonini qaytaradi. Har yangi trace kelganda avval qarori qabul qilingan trace'lar (`kelish + decisionWaitMs <= hozir`) buferdan chiqariladi, keyin bufer to'la bo'lsa eng eskisi tashlanadi (1 ta tashlangan hisoblanadi), so'ng yangisi qo'shiladi.
    - `minNumTraces(tracesPerSec, decisionWaitMs)`: berilgan tezlik va kutishda yo'qotishsiz ishlash uchun kerakli eng kichik `num_traces` (butun songa yuqoriga yaxlitlanadi).

    Starter `dropped` da qarori qabul qilingan trace'larni buferdan chiqarmaydi va `minNumTraces` ni tezlikning o'ziga teng qiladi.
  lang: ts
  starter: |
    // Tail sampling buffer modeli: har yangi trace `numTraces` o'lchamli halqasimon buferga tushadi
    // va `decisionWaitMs` dan keyin qaror qabul qilinib bufferdan chiqadi.
    // Bufer to'la bo'lsa eng eski trace qarorsiz tashlanadi (evict).

    // Qarorsiz tashlangan trace'lar soni. arrivals: yangi trace'lar kelish vaqti (ms, o'sish tartibida).
    function dropped(arrivals: number[], decisionWaitMs: number, numTraces: number): number {
      // TODO: qarori allaqachon qabul qilingan trace'lar buferdan chiqib ketgan bo'ladi
      return Math.max(0, arrivals.length - numTraces);
    }

    // Berilgan tezlik va kutish uchun yo'qotishsiz ishlaydigan eng kichik numTraces.
    function minNumTraces(tracesPerSec: number, decisionWaitMs: number): number {
      // TODO
      return tracesPerSec;
    }

    const arrivals = Array.from({ length: 10 }, (_, i) => i * 1000); // sekundiga 1 ta
    console.log("num_traces=3, wait=5s:", dropped(arrivals, 5000, 3), "ta tashlandi");
    console.log("kerakli num_traces (1000/s, 30s):", minNumTraces(1000, 30000));
  solution: |
    // Tail sampling buffer modeli: har yangi trace `numTraces` o'lchamli halqasimon buferga tushadi
    // va `decisionWaitMs` dan keyin qaror qabul qilinib bufferdan chiqadi.
    // Bufer to'la bo'lsa eng eski trace qarorsiz tashlanadi (evict).

    // Qarorsiz tashlangan trace'lar soni. arrivals: yangi trace'lar kelish vaqti (ms, o'sish tartibida).
    function dropped(arrivals: number[], decisionWaitMs: number, numTraces: number): number {
      let buffer: number[] = []; // bufferdagi trace'larning kelish vaqtlari (eng eskisi oldinda)
      let lost = 0;
      for (const t of arrivals) {
        // qarori qabul qilingan trace'lar buferdan chiqadi
        buffer = buffer.filter((a) => a + decisionWaitMs > t);
        if (buffer.length >= numTraces) {
          buffer.shift(); // eng eskisi qarorsiz tashlanadi
          lost++;
        }
        buffer.push(t);
      }
      return lost;
    }

    // Berilgan tezlik va kutish uchun yo'qotishsiz ishlaydigan eng kichik numTraces.
    function minNumTraces(tracesPerSec: number, decisionWaitMs: number): number {
      return Math.ceil((tracesPerSec * decisionWaitMs) / 1000);
    }

    const arrivals = Array.from({ length: 10 }, (_, i) => i * 1000); // sekundiga 1 ta
    console.log("num_traces=3, wait=5s:", dropped(arrivals, 5000, 3), "ta tashlandi");
    console.log("kerakli num_traces (1000/s, 30s):", minNumTraces(1000, 30000));
  solutionNotes: |
    - Bufer holati kelish vaqtlari ro'yxati: har yangi trace oldida `a + decisionWaitMs > t` sharti bilan qarori qabul qilinganlar chiqarib tashlanadi. Shartdagi `>`: aniq `decisionWaitMs` o'tgan trace allaqachon hal qilingan.
    - Bufer to'la (`length >= numTraces`) bo'lsa `shift()` eng eskisini oladi: bu halqasimon bufer xatti-harakati, README'dagi "oldest trace is removed".
    - Barqaror oqimda bufer hajmi tezlik x kutishga teng, shuning uchun `minNumTraces = ceil(rate * wait)`. Chegara testi: 20/s va 3 s uchun 60 da yo'qotish yo'q, 59 da bor.
    - Real Collector'da bufer span'larni ham saqlaydi: xotira = trace soni x trace'dagi span soni x span hajmi. Bu formula `num_traces` ni xotira byudjetiga bog'lash uchun.
  checklist:
    - "Qarori qabul qilingan trace'lar buferdan chiqariladi"
    - "Bufer to'la bo'lsa eng eskisi tashlanadi va hisoblanadi"
    - "minNumTraces = tezlik x kutish, yuqoriga yaxlitlangan"
    - "Chegara holatni (60 va 59) tekshiring"
---

## Muammo

Tracing (103-dars) ishlayapti, lekin uni production'ga olib chiqishda ikki muammo chiqdi. Birinchisi: 40 ta servis telemetriyani to'g'ridan-to'g'ri backend'ga yuboradi, har birining muhit o'zgaruvchisida backend manzili va API kaliti bor. Backend'ni almashtirish yoki kalit yangilash 40 ta deploy demak. Backend vaqtincha o'chsa, har servis o'z xotirasida span to'playdi va bu ilovaning xotirasiga ta'sir qiladi.

Ikkinchisi: hamma trace saqlash qimmat. 1000 so'rov/s da, har so'rovda 10 span bo'lsa, sekundiga 10000 span. Jamoa SDK'da 10% sampling yoqdi: narx tushdi, lekin ertasiga incident paytida kerakli xato trace topilmadi, chunki saqlangan 10% ning ko'pi oddiy, tez so'rovlar. Xato va sekin trace'lar kam, aynan ular kerak, lekin sampling qarori so'rov boshlanganda, natija ma'lum bo'lmasdan qabul qilinadi.

Bu dars OpenTelemetry (OTel) arxitekturasini ko'rsatadi: SDK nima qiladi, OTLP protokoli va Collector qaerda turadi, hamda head va tail sampling'ning farqi, narxi va chegaralari. Real Collector va real SDK bilan o'lchangan natijalar bor.

## Asosiy g'oya

### OpenTelemetry nima

OpenTelemetry vendorga bog'liq bo'lmagan telemetriya standarti: API, SDK, semantic conventions, OTLP protokoli va Collector. Signal turlari (trace, metrika, log, profile) 93-darsda sanalgan. Muhim ajratish:

- **API**: kod yozadigan interfeys (`tracer.startSpan`). SDK yo'q bo'lsa u hech narsa qilmaydi (no-op), shuning uchun kutubxonalar faqat API'ga bog'lanadi.
- **SDK**: API'ning amalga oshirilishi. Ilova egasi uni sozlaydi.
- **Instrumentation**: `http`, `pg`, `undici` kabi kutubxonalarga span qo'shadigan tayyor paketlar (103-darsda `fetch` misoli).

### SDK komponentlari

SDK ichida zanjir: `Tracer` span yaratadi, **Sampler** uni yozish yoki tashlashni hal qiladi, **SpanProcessor** tugagan span'ni oladi, **Exporter** uni tashqariga yuboradi. **Resource** butun jarayonni tavsiflaydi (`service.name`, `host.name`, `process.pid`). Spetsifikatsiya bo'yicha default sampler `ParentBased(root=AlwaysOn)`: ildizda hamma narsa yoziladi, bola span'lar parent qaroriga ergashadi.

Production'da `SimpleSpanProcessor` (har span darhol, bloklab) emas, `BatchSpanProcessor` ishlatiladi: span'larni navbatga yig'adi va davriy yuboradi. Spetsifikatsiya default'lari `OTEL_BSP_SCHEDULE_DELAY` 5000 ms. Sozlash kodsiz, standart o'zgaruvchilar bilan ham mumkin: `OTEL_SERVICE_NAME`, `OTEL_EXPORTER_OTLP_ENDPOINT`, `OTEL_TRACES_SAMPLER` (default `parentbased_always_on`) va `OTEL_TRACES_SAMPLER_ARG`.

Versiya eslatmasi: bu darsdagi real misol `@opentelemetry/sdk-node` 0.302.0 va `@opentelemetry/sdk-trace` 3.1.2 bilan ishlaydi. Shu seriyada `SimpleSpanProcessor` obyekt argument oladi (`new SimpleSpanProcessor({ exporter })`), eski 2.x seriyadagi `new SimpleSpanProcessor(exporter)` emas. Paket nomlari va imzolar versiyalar orasida o'zgaradi, shuning uchun o'rnatilgan versiya hujjatiga qarang.

### OTLP

OTLP (OpenTelemetry Protocol) SDK, Collector va backend'lar o'rtasidagi umumiy protokol. Ikki transport: gRPC (default port 4317) va HTTP (default port 4318, trace'lar uchun yo'l `/v1/traces`, metrikalar `/v1/metrics`, loglar `/v1/logs`). HTTP'da tana Protobuf yoki JSON-Protobuf (`Content-Type: application/x-protobuf` yoki `application/json`). Server qisman muvaffaqiyatni `partial_success` maydonida (masalan, `rejected_spans`) qaytaradi. Vaqtincha xatolarda (429, 503) klient qayta urinadi va `Retry-After` sarlavhasini hurmat qilishi kerak. OTLP/JSON'da `traceId` va `spanId` hex satr, `startTimeUnixNano` kabi int64 qiymatlar satr sifatida yoziladi.

### Collector

Collector mustaqil jarayon (Go binar), pipeline'lar bilan sozlanadi:

- **receiver**: ma'lumotni qabul qiladi (`otlp`, `prometheus`, `filelog`).
- **processor**: ma'lumotni o'zgartiradi yoki tashlaydi (`memory_limiter`, `tail_sampling`, `attributes`, `filter`).
- **exporter**: tashqariga yuboradi (`otlp`, `debug`, `loadbalancing`).
- **connector**: bir pipeline'ning chiqishi boshqasining kirishi (`spanmetrics`: span'lardan metrika hosil qiladi).
- **extension**: yordamchi funksiyalar (health check, auth).

Ikki distributiv bor: `otelcol` (core) va `otelcol-contrib` (yuzlab komponent). `tail_sampling` kabi processor'lar contrib'da. Joylashuv ikki xil: **agent** (har node'da DaemonSet yoki sidecar: ilovaga yaqin, yengil) va **gateway** (alohida Deployment: markazlashgan sampling, redaction, backend'ga yagona chiqish). Ko'pincha ikkalasi birga ishlatiladi.

Eslatma: Collector 0.167 da `batch` processor trace, metrika va log uchun deprecated (2026-11-24 dan). Tavsiya qilingan yo'l exporter darajasidagi batching (`sending_queue` ichida `batch`) yoki `queue_batch` processor. Bu darsdagi konfiguratsiyalarda `batch` processor ishlatilmagan.

## Chuqurroq: head va tail sampling

### Head sampling

Qaror ildiz span'da, so'rov boshlanganda qabul qilinadi va `sampled` bayrog'i bilan butun trace bo'ylab tarqaladi (103-dars). Eng sodda: `ParentBased(ratio(0.1))`. Afzalliklari: arzon (tashlangan trace'lar umuman yozilmaydi), buferlash va holat kerak emas, qaror deterministik (trace-id'dan). Kamchiligi: qaror vaqtida natija noma'lum, shuning uchun xato va sekin trace'lar boshqalar kabi 10% ehtimol bilan saqlanadi.

`ProbabilitySampler` qaroriga qarab `tracestate` ga `ot=th:<hex>` yozadi: bu rad etish bo'sag'asi (T). Qaror qoidasi `R >= T`, bunda R trace-id'ning o'ngdagi 7 bayti. Laboratoriya natijasida ratio 0.25 uchun `th:c`, ya'ni trace'ni rad etish ehtimoli 0.75. Shu qiymat backend'ga saqlangan span'ning nechta asl span'ni ifodalashini (1 / ratio) aytadi, shuning uchun agregatlarni tiklash mumkin. Spetsifikatsiyada `ProbabilitySampler` Development holatida, eski `TraceIdRatioBased` esa deprecated va kamida 2027-yil 1-yanvargacha o'zgarmaydi. Amalda SDK'larda hali `TraceIdRatioBased` ishlatiladi (JS SDK 3.1.2 da `TraceIdRatioBasedSampler` mavjud), `OTEL_TRACES_SAMPLER=parentbased_traceidratio` shuni tanlaydi.

### Tail sampling

Qaror trace tugagandan keyin, hamma span'lar ma'lum bo'lganda qabul qilinadi. Collector'dagi `tail_sampling` processor span'larni xotirada `decision_wait` (default 30 s) davomida ushlab turadi, so'ng policy'lar bo'yicha qaror qiladi: `status_code` (masalan, ERROR), `latency` (trace davomiyligi `threshold_ms` dan katta), `probabilistic`, `string_attribute`, `ottl_condition` va boshqalar. Trace saqlanadi, agar **birorta** policy mos kelsa (OR). Evaziga uch narsa to'lanadi:

1. **Xotira.** Bufer hajmi tezlik x `decision_wait` ga teng (trace soni). Default `num_traces` 50000. Halqasimon bufer to'lsa, eng eski trace qaror qilinmasdan o'chadi (README'ga ko'ra); `block_on_overflow` default false.
2. **Kechikish.** Trace backend'da kamida `decision_wait` dan keyin ko'rinadi.
3. **Bitta instansiya.** Trace'ning hamma span'lari bitta Collector'ga tushishi shart. Bir nechta replika oldida oddiy Service bo'lsa, qismlar boshqa-boshqa replikaga tushadi va qaror to'liqsiz ma'lumotga asoslanadi. Yechim: ikki qatlam. Birinchi (agent) qatlamda `loadbalancing` exporter `routing_key: traceID` bilan trace'ni bitta gateway replikasiga yo'naltiradi, ikkinchisida `tail_sampling` ishlaydi. Kechikib kelgan span'lar (late spans) uchun `decision_cache` sozlanadi.

Quyidagi ikki konfiguratsiya shu sxemani beradi. Ikkalasi ham real `otelcol-contrib validate --config` dan xatosiz o'tdi (`validate` buyrug'i chiqish bermaydi va exit kodi 0). Eslatma: `resolver.dns.port` qiymati satr bo'lishi kerak (`"4317"`), butun son validatsiyadan o'tmaydi.

```yaml
# agent.yaml: birinchi qatlam, trace-id bo'yicha gateway replikalariga taqsimlaydi
receivers:
  otlp:
    protocols:
      grpc:
      http:
processors:
  memory_limiter:
    check_interval: 1s
    limit_percentage: 75
    spike_limit_percentage: 20
exporters:
  loadbalancing:
    routing_key: traceID
    protocol:
      otlp:
        tls:
          insecure: true
    resolver:
      dns:
        hostname: otel-gateway-headless.observability.svc.cluster.local
        port: "4317"
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [memory_limiter]
      exporters: [loadbalancing]
```

```yaml
# gateway.yaml: ikkinchi qatlam, tail sampling
receivers:
  otlp:
    protocols:
      grpc:
processors:
  memory_limiter:
    check_interval: 1s
    limit_percentage: 75
    spike_limit_percentage: 20
  tail_sampling:
    decision_wait: 30s
    num_traces: 100000
    expected_new_traces_per_sec: 1000
    policies:
      - { name: errors, type: status_code, status_code: { status_codes: [ERROR] } }
      - { name: slow, type: latency, latency: { threshold_ms: 500 } }
      - { name: baseline, type: probabilistic, probabilistic: { sampling_percentage: 5 } }
exporters:
  otlp/backend:
    endpoint: tracing-backend.example:4317
    sending_queue:
      batch:
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [memory_limiter, tail_sampling]
      exporters: [otlp/backend]
```

`memory_limiter` pipeline'ning boshida turadi: Collector xotirasi chegaradan oshganda yangi ma'lumotni rad etadi va OOM'dan saqlaydi (56-dars). `expected_new_traces_per_sec` ichki tuzilmalarni oldindan ajratish uchun maslahat.

## Misol: head va tail, OTLP va real Collector

### Laboratoriya: head 10% va tail

`ops.trace.generate` 2000 ta sintetik trace yaratadi: 2% xato, 3% sekin (modelning farazlari, real ma'lumot emas). `compareSampling` ularni 10% head sampling va uch policy'li tail sampling (xato, 100 ms dan sekin, 5% probabilistic) bilan solishtiradi. Keyingi qatorlar ratio sampler'ning `tracestate` qiymatini va bitta so'rovning OTLP/JSON ko'rinishini beradi.

```ops run
const { trace } = ops;
const traces = trace.generate({ count: 2000, seed: 11, errorRate: 0.02, slowRate: 0.03 });
const policies = [
  { type: "status_code", codes: ["ERROR"] },
  { type: "latency", thresholdMs: 100 },
  { type: "probabilistic", percentage: 5 },
];
trace.compareSampling(traces, { headRatio: 0.1, policies });
for (const r of [0.5, 0.25, 0.125]) {
  const s = trace.samplers.ratio(r);
  console.log(String(r).padEnd(5), s.description, s.shouldSample({ traceId: "ffffffffffffffffffffffffffffffff" }).tracestate);
}
const req = trace.simulateRequest({ service: "gateway", op: "GET /orders", dur: 5, children: [
  { service: "orders", op: "GET /orders", dur: 3, children: [{ service: "orders", op: "SELECT orders", db: "postgresql", dur: 30 }] }] }, { seed: 5 });
const otlp = req.toOTLP();
console.log(otlp.resourceSpans.map((r: any) => r.resource.attributes[0].value.stringValue + ": " + r.scopeSpans[0].spans.length + " span").join(", "));
console.log(JSON.stringify(otlp.resourceSpans[1].scopeSpans[0].spans[0]));
```

```text
 strategy | traces   | spans | error traces | slow traces | buffer
----------+----------+-------+--------------+-------------+------------------------------------
 head 10% | 193/2000 | 1930  | 4/50         | 1/39        | yo'q (qaror boshida)
 tail     | 169/2000 | 1690  | 50/50        | 39/39       | hamma spanlar ~decision_wait (30s)
0.5   ProbabilitySampler{0.500000} ot=th:8
0.25  ProbabilitySampler{0.250000} ot=th:c
0.125 ProbabilitySampler{0.125000} ot=th:e
gateway: 2 span, orders: 2 span
{"traceId":"b0c5389f1597b875e73ac7bda903774c","spanId":"68fc456237deb8e0","parentSpanId":"451f78fd3e14d951","name":"GET /orders","kind":2,"startTimeUnixNano":"1700000000006000000","endTimeUnixNano":"1700000000039000000","attributes":[{"key":"http.request.method","value":{"stringValue":"GET"}},{"key":"http.route","value":{"stringValue":"/orders"}},{"key":"url.path","value":{"stringValue":"/orders"}},{"key":"http.response.status_code","value":{"intValue":"200"}}],"status":{"code":0}}
```

Head 10% 193 ta trace saqladi va 50 ta xatoning 4 tasini, 39 ta sekin trace'ning 1 tasini oldi: qamrov 10% atrofida, ya'ni tasodifiy. Tail sampling 169 ta trace (kamroq!) saqladi va xato hamda sekin trace'larning hammasini (50/50 va 39/39) oldi: qolgan joyni 5% probabilistic to'ldirdi. Narxi: trace boshidan qaror vaqtigacha hamma span'lar bufer'da turdi (model `decision_wait` 30 s deb hisoblaydi). Ikkinchi qismda `th` qiymatlari: ratio 0.5 uchun `8` (bo'sag'a 0.5), 0.25 uchun `c` (0.75), 0.125 uchun `e` (0.875): ratio kichraygan sari bo'sag'a 1 ga yaqinlashadi. OTLP/JSON qatorida `kind: 2` (SERVER), vaqtlar nanosekund satr sifatida, `intValue` ham satr, `status.code: 0` (UNSET).

### Real: Collector laboratoriya JSON'ini qabul qiladi

Laboratoriyadagi JSON haqiqiy OTLP formatiga mosligini tekshirish uchun uni real OpenTelemetry Collector (`otelcol-contrib` 0.167.0) ga yuboramiz. Konfiguratsiya: `otlp` receiver (HTTP), `debug` exporter.

```bash
docker run -d --name l104-otelcol -p 14318:4318 \
  -v $PWD/all.yaml:/etc/otelcol-contrib/config.yaml:ro \
  otel/opentelemetry-collector-contrib:latest
# laboratoriya JSON'ini (req.toOTLP()) otlp.json ga saqlab, POST qilamiz:
curl -s -i -X POST localhost:14318/v1/traces -H 'Content-Type: application/json' --data @otlp.json | head -7
docker logs l104-otelcol 2>&1 | grep 'resource spans'
```

```text
HTTP/1.1 200 OK
Content-Type: application/json
Date: Wed, 16 Dec 2026 04:35:24 GMT
Content-Length: 21

{"partialSuccess":{}}
2026-12-16T04:35:24.883Z	info	Traces	{"resource": {"service.name": "otelcol-contrib", "service.version": "0.167.0"}, "otelcol.component.id": "debug", "otelcol.component.kind": "exporter", "otelcol.signal": "traces", "resource spans": 2, "spans": 4}
```

Collector `200 OK` va bo'sh `partialSuccess` qaytardi (hamma span qabul qilindi), `debug` exporter 2 ta resource va 4 ta span'ni ko'rsatdi. Yo'l `/v1/traces`, port 4318 ichida (`-p 14318:4318` bu yerda faqat portni band qilmaslik uchun). Bundan tashqari, real Collector `batch` processor sozlanganida shu ogohlantirishni berdi:

```text
warn	batchprocessor@v0.167.0/batch_processor.go:172	The batch processor is deprecated. Use exporter-level batching or the queue_batch processor. See https://opentelemetry.io/blog/2026/collector-batching-migration/
```

### Real: head 10% yoki tail, 200 so'rov

Endi real SDK. 103-darsdagi uchta servis (`gateway` -> `orders` -> `inventory`), lekin span'lar endi OTLP/HTTP bilan Collector'ga ketadi. `NodeSDK` `traceExporter` berilsa `BatchSpanProcessor` ishlatadi.

```ts
// l104otel.js
const { NodeSDK } = require("@opentelemetry/sdk-node");
const { OTLPTraceExporter } = require("@opentelemetry/exporter-trace-otlp-http");
const { HttpInstrumentation } = require("@opentelemetry/instrumentation-http");

const sdk = new NodeSDK({
  serviceName: process.env.SERVICE,
  traceExporter: new OTLPTraceExporter({ url: "http://127.0.0.1:14318/v1/traces" }),
  instrumentations: [new HttpInstrumentation()],
});
sdk.start();
process.on("SIGTERM", () => sdk.shutdown().finally(() => process.exit(0)));
```

Yuklama 200 so'rov: har 20-chisi `/fail` (eng oxirgi servis 500 qaytaradi, zanjir bo'ylab 502), har 20-dagi 10-chisi `/slow` (har servisda 150 ms kechikish), qolgani `/ok`. Ya'ni ma'lum haqiqat: 10 xato, 10 sekin, 180 oddiy trace. Uch tajriba bir xil kod va yuklama bilan, faqat sampling va Collector konfiguratsiyasi farq qiladi. Natija `debug` exporter (`verbosity: detailed`) chiqishini `summarize.js` bilan sanashdan olindi: u har trace'ni ID bo'yicha guruhlab, xato statusi va ildiz span davomiyligini tekshiradi.

```bash
# 1) hech qanday sampling: hamma trace Collector'dan o'tadi (processors: [])
./runscen.sh all.yaml
# 2) SDK'da head sampling: ParentBased(TraceIdRatio 0.1), Collector'da sampling yo'q
./runscen.sh all.yaml OTEL_TRACES_SAMPLER=parentbased_traceidratio OTEL_TRACES_SAMPLER_ARG=0.1
# 3) head sampling yo'q, Collector'da tail_sampling (decision_wait 5s; errors, slow >= 100 ms, 10% baseline)
./runscen.sh tail.yaml
```

```text
saqlangan trace: 200 (span: 1000), shundan xatoli: 10, sekin (>=100 ms, xatosiz): 10, oddiy: 180
saqlangan trace: 16 (span: 80), shundan xatoli: 1, sekin (>=100 ms, xatosiz): 0, oddiy: 15
saqlangan trace: 35 (span: 175), shundan xatoli: 10, sekin (>=100 ms, xatosiz): 10, oddiy: 15
```

Birinchi qator haqiqatni tasdiqlaydi: 200 trace, har birida 5 span, 10 xato va 10 sekin. Head 10% 16 ta trace saqladi, shundan 1 tasi xato va hech biri sekin emas: qaror so'rov natijasini bilmasdan qilingan va 20 ta qiziqarli trace'dan deyarli hammasi yo'qoldi. Tail sampling 35 ta trace (17.5%) saqladi: 10 xato va 10 sekin trace'ning **hammasi**, 180 oddiy trace'ning 15 tasi (10% policy). Natijalar tasodifga bog'liq (head'dagi aniq sonlar har ishga tushirishda o'zgaradi), lekin xulosa barqaror. Tail varianti saqlash narxini head 10% dan deyarli ikki baravar oshirdi: bu qimmatli trace'lar uchun to'lov.

### Mashq: tail sampling buferi

Starter qarori qabul qilingan trace'larni buferdan chiqarmaydi. Uni tuzating va `minNumTraces` ni yozing.

```ops run
// Tail sampling buffer modeli: har yangi trace `numTraces` o'lchamli halqasimon buferga tushadi
// va `decisionWaitMs` dan keyin qaror qabul qilinib bufferdan chiqadi.
// Bufer to'la bo'lsa eng eski trace qarorsiz tashlanadi (evict).

// Qarorsiz tashlangan trace'lar soni. arrivals: yangi trace'lar kelish vaqti (ms, o'sish tartibida).
function dropped(arrivals: number[], decisionWaitMs: number, numTraces: number): number {
  // TODO: qarori allaqachon qabul qilingan trace'lar buferdan chiqib ketgan bo'ladi
  return Math.max(0, arrivals.length - numTraces);
}

// Berilgan tezlik va kutish uchun yo'qotishsiz ishlaydigan eng kichik numTraces.
function minNumTraces(tracesPerSec: number, decisionWaitMs: number): number {
  // TODO
  return tracesPerSec;
}

const arrivals = Array.from({ length: 10 }, (_, i) => i * 1000); // sekundiga 1 ta
console.log("num_traces=3, wait=5s:", dropped(arrivals, 5000, 3), "ta tashlandi");
console.log("kerakli num_traces (1000/s, 30s):", minNumTraces(1000, 30000));
```

```ops test
const every = (n: number, stepMs: number) => Array.from({ length: n }, (_, i) => i * stepMs);
check("bufer yetarli bo'lsa hech narsa tashlanmaydi (1/s, wait 5s, num 10)", () => dropped(every(10, 1000), 5000, 10) === 0);
check("kichik bufer: 1/s, wait 5s, num 3 da 7 ta trace tashlanadi", () => dropped(every(10, 1000), 5000, 3) === 7);
check("portlash: 5 trace bir vaqtda, num 3 -> 2 tasi tashlanadi", () => dropped([0, 0, 0, 0, 0], 10000, 3) === 2);
check("minNumTraces: 1000/s va 30 s uchun 30000", () => minNumTraces(1000, 30000) === 30000);
check("minNumTraces butun songa yuqoriga yaxlitlanadi (2.5/s, 3 s -> 8)", () => minNumTraces(2.5, 3000) === 8);
check("minNumTraces chegarasi: 20/s, wait 3 s -> 60 da yo'qotish yo'q, 59 da bor", () => {
  const a = every(400, 50);
  return minNumTraces(20, 3000) === 60 && dropped(a, 3000, 60) === 0 && dropped(a, 3000, 59) > 0;
});
```

## Qachon qo'llamaslik kerak

- **Kichik tizimda tail sampling.** Bir nechta servis va kam trafikda hamma trace'ni saqlash (yoki oddiy head sampling) arzonroq va sodda. Tail sampling bufer, ikki qatlam va monitoring talab qiladi.
- **Collector kerak bo'lmasa.** Bitta servis yoki ikkitasi backend'ga OTLP bilan to'g'ridan-to'g'ri yuborishi mumkin va bu to'g'ri tanlov. Collector qiymati servislar ko'payganda, sampling va redaction markazlashtirilganda paydo bo'ladi.
- **Metrikani sampled trace'lardan hisoblash.** Tail sampling xato va sekin trace'larni ko'proq saqlaydi, shuning uchun saqlangan to'plam trafikning ko'zgusi emas. Xato ulushi, RED va SLO metrikalarini sampling'dan oldin hosil qiling: Collector'da `spanmetrics` connector span'lardan metrika yaratadi va sampling processor'dan oldingi pipeline'ga ulanadi (yoki metrikani SDK'da to'g'ridan-to'g'ri yig'ing, 94-96 darslar).
- **Sampling o'rniga kamroq span.** Agar trace ichida mayda, foydasiz span'lar ko'p bo'lsa (har funksiya, har Redis chaqiruvi), avval ularni kamaytiring: bu hamma trace narxini tushiradi.
- **Hamma auto-instrumentation yoqilgan.** Har kutubxona uchun span ochish CPU va trafik beradi. Kerakli instrumentation'lar ro'yxatini aniq tanlang.

## Production'da

- **Collector sog'ligi.** Collector o'zining ichki metrikalarini beradi: qabul qilingan va rad etilgan span'lar, exporter navbati va rad etilgan yuborishlar, xotira. Rad etilgan yoki navbatda turgan span'lar o'sishi birinchi alomat.
- **Tail sampling hajmi.** `num_traces` ni tezlik x `decision_wait` dan kamida shuncha qiling (mashqdagi formula), xotira byudjetini span soniga ko'paytirib tekshiring. Trace'larning sampling kechikishi `decision_wait` ga yaqin bo'lsa, trafik oshganda ular tashlanish xavfida (README tavsiyasi).
- **Qatlamlar.** Agent qatlamida `memory_limiter` va minimal ishlov, gateway'da sampling, redaction va backend'ga chiqish. Gateway replikalari oldiga trace-id bo'yicha `loadbalancing` qo'ying.
- **Sampling siyosati yozma.** Qaysi trace saqlanadi: hamma xato, 500 ms dan sekin, qolgan 5%. Jamoa bu qoidani biladi va SLO hisobi unga tayanmaydi.
- **Redaction.** Collector'da `attributes` yoki `redaction` processor bilan sirli atributlarni (token, email) olib tashlash trace backend'iga yetmasdan oldin bitta joyda bajariladi.
- **Versiyalar.** Collector va SDK tez o'zgaradi (komponentlar deprecated bo'ladi, paketlar bo'linadi): yangilashdan oldin `validate` bilan konfiguratsiyani tekshiring, nom va imzolar uchun o'rnatilgan versiya hujjatini oching.

## Xulosa

- OTel'da API, SDK va protokol ajratilgan: ilova SDK'ni sozlaydi va OTLP yuboradi (HTTP 4318 `/v1/traces`, gRPC 4317), backend esa Collector orqali almashtiriladi.
- Collector receiver, processor, exporter pipeline'laridan iborat; agent va gateway joylashuvi bir-birini to'ldiradi.
- Head sampling arzon va deterministik, lekin natijani bilmaydi: real yuklamada 10 xatoning bittasi saqlandi.
- Tail sampling xato va sekin trace'larni to'liq saqlaydi, evaziga xotira (tezlik x `decision_wait`), kechikish va "trace bitta instansiyaga" shartini to'laydi.
- Sampling ulushlarni buzadi: RED va SLO metrikalarni sampling'dan oldin hosil qiling.
- Versiya va konfiguratsiya tez o'zgaradi (`batch` processor deprecated): `otelcol validate` va o'rnatilgan versiya hujjatiga tayaning.
