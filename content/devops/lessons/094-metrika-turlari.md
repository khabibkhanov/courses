---
n: 94
slug: metrika-turlari
title: "Metrika turlari: counter, gauge, histogram va summary"
summary: "Prometheus ma'lumot modeli (metrika nomi + label'lar = vaqt qatori, qiymat float64) va to'rt metrika turi. Counter nega faqat o'sadi va restart'da nolga tushadi, gauge qachon spike'ni o'tkazib yuboradi, histogram'ning kumulyativ bucket'lari (le, +Inf, _sum, _count) qanday o'qiladi, summary kvantillarni nega instance'lar bo'yicha qo'shib bo'lmaydi. Exposition formati (HELP, TYPE, escape qoidalari), nomlash qoidalari (base unit, _total), prom-client bilan instrumentatsiya va promtool check metrics. Laboratoriyada registry va /metrics matni, summary va histogram aggregatsiyasi taqqoslanadi; real Fastify ilovasining chiqishi ko'rsatiladi."
duration: 60
sources:
  - id: prom-metric-types
    note: "Counter, gauge, histogram, summary ta'riflari; turlar faqat client kutubxona va wire protokolda farqlanishi"
  - id: prom-naming
    note: "Metrika va label nomlash: base unit, _total, _info, label'larda yuqori kardinallik ogohlantirishi"
  - id: prom-client
    note: "Node.js client: Counter, Gauge, Histogram, Summary, collectDefaultMetrics, default bucket'lar, maxAgeSeconds va ageBuckets"
  - id: prom-exposition
    note: "Matn exposition formati: HELP, TYPE, escape qoidalari, histogram va summary qatorlari, OpenMetrics farqlari"
quiz:
  - q: "Grafikda http_requests_total har deploy'dan keyin nolga tushadi. Nima bo'lyapti va uni qanday to'g'ri ko'rsatish kerak?"
    options:
      - "Prometheus ma'lumot yo'qotyapti: retention muddatini oshirib tuzatish kerak"
      - "Bu counter reset: xom qiymat emas, `rate()` yoki `increase()` ko'rsatiladi"
      - "Metrikani gauge'ga almashtirish kerak: gauge restart'da qiymatini yo'qotmaydi"
      - "Ilova counter qiymatini diskka yozib, restart'da tiklamasa, grafik tuzalmaydi"
    answer: 1
    explain: "Counter jarayon xotirasida yashaydi, restart'da 0 dan boshlanadi. PromQL'ning rate va increase funksiyalari qiymat kamayganini reset deb biladi va hisobni davom ettiradi (96-dars). Gauge bu ma'noda mos emas: o'sish tezligini o'lchab bo'lmaydi. Diskka saqlash murakkab va kerak emas. Retention bu holatga aloqasi yo'q."
  - q: "Qaysi juftlik to'g'ri tanlangan? (a) navbatdagi xabarlar soni, (b) navbatdan hozirgacha qayta ishlangan jami xabarlar."
    options:
      - "(a) counter, (b) gauge"
      - "(a) histogram, (b) summary"
      - "(a) counter, (b) counter"
      - "(a) gauge, (b) counter"
    answer: 3
    explain: "Navbat uzunligi ikki tomonga o'zgaradi (gauge). Jami qayta ishlangan xabarlar faqat o'sadi (counter) va uning rate'i tezlikni beradi. Boshqa variantlarda qiymat o'zgarish xarakteri turga mos kelmaydi: counter kamaymaydi, gauge esa o'sish tezligi uchun noqulay."
  - q: "Ikki pod'ning har biri summary bilan p99 chiqaradi: api-1 (1000 so'rov) 0.03 s, api-2 (100 so'rov) 2.4 s. Dashboard avg(p99) = 1.2 s ko'rsatadi. Nima noto'g'ri?"
    options:
      - "Hech narsa: har pod'ning p99'i aniq bo'lgani uchun ularning o'rtachasi ham aniq"
      - "`avg` o'rniga `max` olish kerak: eng katta p99 aynan umumiy p99'ga teng bo'ladi"
      - "Kvantillarni o'rtacha olib bo'lmaydi: histogram bucket'larini qo'shish kerak"
      - "Summary o'rniga gauge bilan p99 chiqarilsa, o'rtachasi to'g'ri natija beradi"
    answer: 2
    explain: "Kvantil chiziqli operator emas. Labda o'rtacha 1.2 s, haqiqiy p99 esa 2.3 s atrofida chiqdi. max ham umumiy p99'ni bermaydi (u eng yomon pod'ning p99'i). Histogram bucket'lari qo'shiladi (sum by (le)), shundan keyin histogram_quantile bilan umumiy kvantil olinadi."
  - q: "Quyidagi qatorlar berilgan: le=\"0.1\" - 50, le=\"0.25\" - 80, le=\"+Inf\" - 100. Qancha so'rovning davomiyligi 0.1 s dan katta va 0.25 s gacha (0.25 ni o'z ichiga oladi)?"
    options:
      - "30"
      - "80"
      - "20"
      - "50"
    answer: 0
    explain: "Bucket'lar kumulyativ: le=\"0.25\" qatori 0.25 gacha bo'lgan hamma so'rovlarni (0.1 gacha bo'lganlarni ham) sanaydi. Oraliq = 80 - 50 = 30. 80 - bu 0.25 gacha jami; 20 - 0.25 dan sekinlari (100 - 80); 50 - 0.1 gacha bo'lganlar."
  - q: "http_request_duration_seconds_count = 2000, le=\"1\" bucket = 1920. Bu nimani anglatadi?"
    options:
      - "1920 ta so'rov 1 soniyadan sekin tugagan, qolgan 80 tasi tezroq"
      - "So'rovlarning 96% i 1 soniya ichida tugagan, 4% i sekinroq"
      - "O'rtacha javob vaqti 0.96 soniya, chunki 1920 ni 2000 ga bo'lamiz"
      - "Bucket noto'g'ri yozilgan: uning qiymati `_count`ga teng bo'lishi shart"
    answer: 1
    explain: "le='1' bucket 1 soniyaga teng yoki undan kam bo'lgan so'rovlar sonini beradi: 1920 / 2000 = 96%. Qolgan 80 tasi 1 soniyadan sekin. Count'ga faqat le='+Inf' bucket teng bo'lishi kerak. O'rtacha vaqt _sum / _count dan olinadi, bucket'lardan emas."
  - q: "Jamoa metrika yaratdi: request_latency_ms (histogram) va alohida requests_get_orders_200, requests_get_orders_500 counter'lari. Prometheus nomlash tavsiyalariga ko'ra nima o'zgarishi kerak?"
    options:
      - "`request_duration_seconds` va label'li bitta `http_requests_total` counter'i"
      - "Nomlarni katta harfga o'tkazib, millisekund va alohida counter'larni saqlash"
      - "Hech narsa: metrika nomlash didga bog'liq va query'larga ta'sir qilmaydi"
      - "Label'larni olib tashlab, har route va status uchun alohida nom berish"
    answer: 0
    explain: "Prometheus base unit'larni (soniya, bayt) afzal ko'radi: ms/s aralashmasi hisobda xato keltiradi. O'lchamlarni (method, route, status) metrika nomiga emas, label'ga yozish kerak: shunda PromQL sum by (route) bilan kesim oladi. Nomlash tavsiyalari didga emas, query va dashboard qulayligiga xizmat qiladi."
task:
  title: "Histogram'ni /metrics matnidan o'qish"
  prompt: |
    `/metrics` matnidagi histogram oilasini o'qiydigan uchta funksiya yozing. `hist(text, metric, labels)` tayyor: u `ops.prom.parseExposition` bilan bucket'larni `le` bo'yicha tartiblab, `sum` va `count` bilan qaytaradi (`+Inf` uchun `le = Infinity`).

    - `mean(text, metric, labels)` - o'rtacha qiymat: `_sum / _count`.
    - `fractionAtMost(text, metric, le, labels)` - qiymati `le` dan katta bo'lmagan kuzatuvlar ulushi (0 dan 1 gacha): shu `le` ga ega bucket qiymati bo'lingan `_count`ga. Bunday bucket bo'lmasa `NaN`.
    - `perBucket(text, metric, labels)` - kumulyativ bucket'larni oddiyga aylantiradi: `[{ upTo, count }]`, har element faqat o'z oralig'iga (oldingi chegaradan `upTo` gacha) tushganlar soni.

    Starter bucket qiymatlarini kumulyativ ko'rinishda ishlatadi va o'rtachani noto'g'ri hisoblaydi. Testlar boshqa histogram'lar va label'lar bilan tekshiradi.
  lang: ts
  starter: |
    type Sample = { name: string; labels: Record<string, string>; value: number };

    // Tayyor yordamchi: oilani /metrics matnidan o'qiydi (labels - shu qatorlarni tanlash uchun, le dan tashqari).
    function hist(text: string, metric: string, labels: Record<string, string> = {}) {
      const ok = (s: Sample) => Object.entries(labels).every(([k, v]) => s.labels[k] === v);
      const all = ops.prom.parseExposition(text).samples as Sample[];
      const buckets = all
        .filter((s) => s.name === metric + "_bucket" && ok(s))
        .map((s) => ({ le: s.labels.le === "+Inf" ? Infinity : Number(s.labels.le), count: s.value }))
        .sort((a, b) => a.le - b.le);
      const sum = all.find((s) => s.name === metric + "_sum" && ok(s))?.value ?? NaN;
      const count = all.find((s) => s.name === metric + "_count" && ok(s))?.value ?? NaN;
      return { buckets, sum, count };
    }

    function mean(text: string, metric: string, labels: Record<string, string> = {}): number {
      const h = hist(text, metric, labels);
      // TODO: _sum / _count
      return h.sum;
    }

    function fractionAtMost(text: string, metric: string, le: number, labels: Record<string, string> = {}): number {
      const h = hist(text, metric, labels);
      const b = h.buckets.find((x) => x.le === le);
      // TODO: bucket bo'lmasa NaN; aks holda bucket qiymati / count
      return b ? b.count : NaN;
    }

    function perBucket(text: string, metric: string, labels: Record<string, string> = {}): { upTo: number; count: number }[] {
      const h = hist(text, metric, labels);
      // TODO: kumulyativdan oddiyga: har bucket - oldingisini ayirib
      return h.buckets.map((b) => ({ upTo: b.le, count: b.count }));
    }

    const reg = ops.prom.registry();
    const h = new ops.prom.Histogram({ name: "x_seconds", labelNames: ["route"], buckets: [0.1, 0.5, 1], registers: [reg] });
    [0.05, 0.2, 0.3, 2].forEach((v) => h.observe({ route: "/a" }, v));
    const text = reg.metrics();
    console.log("mean:", mean(text, "x_seconds", { route: "/a" }), "<=0.5:", fractionAtMost(text, "x_seconds", 0.5, { route: "/a" }));
    console.log(JSON.stringify(perBucket(text, "x_seconds", { route: "/a" }).map((b) => [String(b.upTo), b.count])));
  solution: |
    type Sample = { name: string; labels: Record<string, string>; value: number };

    // Tayyor yordamchi: oilani /metrics matnidan o'qiydi (labels - shu qatorlarni tanlash uchun, le dan tashqari).
    function hist(text: string, metric: string, labels: Record<string, string> = {}) {
      const ok = (s: Sample) => Object.entries(labels).every(([k, v]) => s.labels[k] === v);
      const all = ops.prom.parseExposition(text).samples as Sample[];
      const buckets = all
        .filter((s) => s.name === metric + "_bucket" && ok(s))
        .map((s) => ({ le: s.labels.le === "+Inf" ? Infinity : Number(s.labels.le), count: s.value }))
        .sort((a, b) => a.le - b.le);
      const sum = all.find((s) => s.name === metric + "_sum" && ok(s))?.value ?? NaN;
      const count = all.find((s) => s.name === metric + "_count" && ok(s))?.value ?? NaN;
      return { buckets, sum, count };
    }

    function mean(text: string, metric: string, labels: Record<string, string> = {}): number {
      const h = hist(text, metric, labels);
      return h.count === 0 ? NaN : h.sum / h.count;
    }

    function fractionAtMost(text: string, metric: string, le: number, labels: Record<string, string> = {}): number {
      const h = hist(text, metric, labels);
      const b = h.buckets.find((x) => x.le === le);
      if (!b || h.count === 0) return NaN;
      return b.count / h.count;
    }

    function perBucket(text: string, metric: string, labels: Record<string, string> = {}): { upTo: number; count: number }[] {
      const h = hist(text, metric, labels);
      let prev = 0;
      return h.buckets.map((b) => {
        const r = { upTo: b.le, count: b.count - prev };
        prev = b.count;
        return r;
      });
    }

    const reg = ops.prom.registry();
    const h = new ops.prom.Histogram({ name: "x_seconds", labelNames: ["route"], buckets: [0.1, 0.5, 1], registers: [reg] });
    [0.05, 0.2, 0.3, 2].forEach((v) => h.observe({ route: "/a" }, v));
    const text = reg.metrics();
    console.log("mean:", mean(text, "x_seconds", { route: "/a" }), "<=0.5:", fractionAtMost(text, "x_seconds", 0.5, { route: "/a" }));
    console.log(JSON.stringify(perBucket(text, "x_seconds", { route: "/a" }).map((b) => [String(b.upTo), b.count])));
  solutionNotes: |
    - Histogram bucket'lari kumulyativ: `le="0.5"` qatori 0.5 gacha bo'lgan hamma kuzatuvlarni sanaydi, shu jumladan `le="0.1"` ga tushganlarni ham. Oddiy (har oraliqqa tushgan) sonlarni olish uchun oldingi bucket'ni ayirish kerak.
    - O'rtacha qiymat bucket'lardan emas, `_sum / _count` dan olinadi: bu aniq qiymat, interpolatsiya yo'q. Rate bilan ishlatilganda (96-dars) `rate(_sum) / rate(_count)` oynadagi o'rtachani beradi.
    - `fractionAtMost` aniq chegarada interpolatsiyasiz javob beradi, chunki `le` bucket'ning o'zi shu savolga to'g'ri javob. Chegara bucket'lar orasida bo'lsa aniq javob yo'q (97-dars).
    - `+Inf` bucket `_count` ga teng bo'lishi kerak; `perBucket` oxirgi elementi `Infinity` dan yuqori (eng katta bucket chegarasidan sekin) so'rovlar sonini beradi.
  checklist:
    - "mean = _sum / _count, nolga bo'lishdan saqlanadi"
    - "fractionAtMost bucket qiymatini _count ga bo'ladi, bucket yo'q bo'lsa NaN qaytaradi"
    - "perBucket har bucket'dan oldingisini ayiradi, birinchisidan 0 ayiriladi"
    - "Label filtri boshqa route'lar qatorlarini aralashtirmaydi"
---

## Muammo

`ingest-api` uchun birinchi dashboard yig'ildi. Uchta shikoyat bir haftada chiqdi.

Birinchisi: "so'rovlar soni" grafigi har deploy'dan keyin nolga tushadi va sakrab ketadi, jamoa Prometheus ma'lumot yo'qotyapti deb o'ylaydi. Ikkinchisi: dasturchi `http_request_duration_seconds` ni gauge qilib, oxirgi so'rov vaqtini yozib qo'ydi; grafik tikanli chiziq, scrape orasida tushib qolgan 5 soniyalik so'rovlar esa ko'rinmaydi. Uchinchisi: har pod p99 ni o'zi hisoblab `quantile` label'i bilan chiqaradi, dashboard esa ularning o'rtachasini ko'rsatadi; foydalanuvchilar "sekin" deyapti, grafik esa "1.2 s, normal".

Hammasi bitta xatoning turlari: metrika turi o'lchanayotgan narsaga mos kelmaydi. Prometheus to'rt tur taqdim etadi va har birining aniq semantikasi bor: nimani yig'ish mumkin, nimani qo'shib bo'lmaydi, restart paytida nima bo'ladi. Turni to'g'ri tanlash keyingi darslarda (PromQL, histogram, SLO) qaysi so'rovlar to'g'ri ishlashini belgilaydi.

## Asosiy g'oya

### Ma'lumot modeli

Prometheus hamma narsani vaqt qatori (time series) sifatida saqlaydi: metrika nomi va label'lar to'plami yagona qatorni aniqlaydi. `http_requests_total{route="/v1/points",status_code="200"}` va `http_requests_total{route="/v1/points",status_code="500"}` ikki alohida qator. Qator namunalardan (sample) iborat: millisekund aniqligidagi vaqt belgisi va float64 qiymat. Label nomi `[a-zA-Z_][a-zA-Z0-9_]*` shaklida, `__` bilan boshlanadigan nomlar ichki foydalanish uchun. Prometheus 3.x'ning default sozlamasida (`metric_name_validation_scheme: utf8`) metrika nomlarida UTF-8 ham qabul qilinadi, lekin klassik nomlash qoidalaridan chiqmaslik tavsiya etiladi.

Muhim nuqta: metrika turi (counter, gauge, histogram, summary) asosan client kutubxonasi va exposition protokoli tushunchasi. Prometheus qatorni saqlashda turdan foydalanmaydi: hamma narsa float64 qatori. Tur `# TYPE` qatori bilan metadata sifatida uzatiladi va server uni `/api/v1/metadata` orqali beradi. Shu sababli `rate()` ni gauge'ga qo'llash mumkin: server hisoblaydi, faqat ogohlantirish qo'shadi (pastda real chiqishda ko'ramiz). Turni to'g'ri tanlash dasturchining mas'uliyati.

### Counter

Counter faqat o'sadi (yoki jarayon restart bo'lganda 0 ga qaytadi). U hodisalarni sanaydi: so'rovlar, xatolar, yuborilgan baytlar, qayta ishlangan xabarlar. Nomi `_total` bilan tugaydi. Foydali qiymat counter'ning o'zi emas, uning o'sish tezligi: `rate(http_requests_total[5m])`. Restart'da qiymat kamayadi; PromQL `rate` va `increase` buni counter reset deb biladi va hisobni to'g'rilaydi (96-darsda batafsil). Shuning uchun counter'ni gauge'ga almashtirish kerak emas.

Ikki nozik joy. Birinchisi, label'li counter'da qator birinchi `inc()` chaqirilgunicha mavjud emas: yangi route uchun hali xato bo'lmagan bo'lsa, `status_code="500"` qatori umuman yo'q, shuning uchun "xatolar ulushi" so'rovi bo'sh qaytadi va alert hech qachon yonmaydi. Ma'lum label qiymatlarini ishga tushirishda `inc(labels, 0)` bilan nolga ro'yxatdan o'tkazish tavsiya etiladi. Ikkinchisi, counter float64: butun qiymatlar 2^53 (9 * 10^15) gacha aniq, amalda bu cheklov emas.

### Gauge

Gauge istalgan tomonga o'zgaradigan hozirgi qiymat: navbat uzunligi, in-flight so'rovlar, xotira, harorat, ochiq ulanishlar. Qiymatni `set`, `inc`, `dec` bilan o'zgartirasiz. Gauge nuqta-vaqt suratidir: Prometheus uni faqat scrape paytida o'qiydi. 15 soniyalik interval bilan 3 soniyalik navbat spike'i ko'rinmay qolishi mumkin. Hodisa sonini (necha marta bo'ldi) gauge bilan emas, counter bilan o'lchang: counter scrape orasidagi hamma o'sishni jamlaydi.

### Histogram

Histogram har kuzatuvni (masalan, so'rov davomiyligini) oldindan belgilangan bucket'lardan (histogram bucket) biriga hisoblaydi. Bitta histogram uch xil qator oilasini chiqaradi:

- `<nom>_bucket{le="0.5"}` - qiymati 0.5 ga teng yoki kam bo'lgan kuzatuvlar soni. `le` - "less than or equal". Bucket'lar kumulyativ: `le="1"` qatori `le="0.5"` ga tushganlarni ham o'z ichiga oladi.
- `<nom>_bucket{le="+Inf"}` - hamma kuzatuvlar, doim `_count` ga teng.
- `<nom>_sum` va `<nom>_count` - qiymatlar yig'indisi va kuzatuvlar soni; ulardan o'rtacha olinadi.

Hammasi counter'lar. Shuning uchun histogram'ni `rate` bilan o'qish, instance'lar bo'yicha `sum` qilish va keyin kvantil olish mumkin (97-dars). Narxi: har histogram har label kombinatsiyasi uchun `bucket'lar + 3` ta qator beradi, va bucket chegaralari kod yozilganda belgilanadi.

### Summary

Summary kvantillarni (masalan, 0.5 va 0.99) ilovaning o'zida hisoblaydi va tayyor qiymat sifatida chiqaradi: `<nom>{quantile="0.99"}`, shuningdek `_sum` va `_count`. Server tomonida hisob kerak emas va aniqlik bucket chegaralariga bog'liq emas. Evaziga: kvantillarni qo'shib yoki o'rtacha qilib bo'lmaydi (pod'lardagi p99 lardan umumiy p99 chiqmaydi), kvantillar ro'yxati kodda qotib qoladi, va hisob ilova jarayonida CPU yeydi. `prom-client` Summary'da `maxAgeSeconds` va `ageBuckets` berilmasa, kvantillar jarayon boshidan beri hamma kuzatuvlar bo'yicha hisoblanadi; berilsa, sirpanuvchi oyna bo'yicha.

| Xususiyat | Histogram | Summary |
|---|---|---|
| Kvantil qayerda hisoblanadi | Serverda, `histogram_quantile` | Ilovada |
| Instance'lar bo'yicha aggregatsiya | Mumkin (bucket'lar qo'shiladi) | Mumkin emas (kvantillar) |
| Aniqlik | Bucket chegaralari bilan cheklangan | Kvantil uchun yuqori |
| Kvantilni keyin o'zgartirish | Mumkin, qayta deploy'siz | Mumkin emas |
| Qatorlar soni | Bucket'lar x label'lar | Kvantillar x label'lar |

## Chuqurroq: exposition, nomlash va bucket tanlash

### Exposition formati

Prometheus ilovadan metrikalarni HTTP orqali oladi (`GET /metrics`). Eng sodda format - matn (Content-Type `text/plain; version=0.0.4`). Har metrika uchun ixtiyoriy `# HELP` va `# TYPE` qatorlari, so'ng namuna qatorlari: `nom{label="qiymat",...} qiymat [vaqt_belgisi_ms]`. Label qiymatida `\\`, `\"` va yangi qator (`\n`) escape qilinadi; `HELP` matnida `\\` va `\n`. Qiymat `NaN`, `+Inf`, `-Inf` bo'lishi mumkin. OpenMetrics (`application/openmetrics-text`) - shu formatning standartlashgan davomi: `# EOF` bilan tugaydi, counter'ning `_total` va `_created` qatorlarini, exemplar'larni qo'shadi. Prometheus 3.x default'da `scrape_protocols` ro'yxatida OpenMetrics'ni birinchi so'raydi va ilova qo'llab-quvvatlamasa oddiy matnga tushadi; `prom-client` default'da matn formatini beradi.

Prometheus 3.x scrape paytida klassik histogram'ning `le` va `quantile` label qiymatlarini normallashtiradi: ilovadan `le="1"` kelsa, saqlanadigan qator `le="1.0"`. Shuning uchun `/metrics` matni bilan so'rov natijasi har doim ham harfma-harf mos kelmaydi (pastdagi real chiqishda ko'rinadi).

### Nomlash qoidalari

Prometheus nomlash tavsiyalari so'rov va dashboard yozishni osonlashtiradi:

- Format: `<namespace>_<nom>_<birlik>[_total]`, masalan `http_request_duration_seconds`, `process_resident_memory_bytes`.
- **Base unit**: soniya (millisekund emas), bayt (kilobayt emas), ratio (foiz emas). Birliklar aralashsa, formulalarda xato chiqadi.
- Counter `_total` bilan tugaydi. Histogram va summary `_bucket`, `_sum`, `_count` qo'shimchalarini o'zi qo'shadi, bu qo'shimchalarni metrika nomiga o'zingiz yozmang.
- O'lchamlarni nomga emas, label'ga yozing: `requests_get_orders_500` emas, `http_requests_total{method="GET",route="/orders",status_code="500"}`. Shunda `sum by (route)` kesim beradi.
- Statik metadata uchun `_info` metrikasi: qiymati doim 1, ma'lumot label'larda: `app_build_info{version="1.4.2",commit="a1b2c3d"} 1`.
- Label qiymatlari cheklangan to'plamdan bo'lsin. `route` uchun xom URL (`/v1/devices/123`) emas, shablon (`/v1/devices/:id`) ishlating, aks holda har id yangi qator (98-dars).

### Bucket tanlash

`prom-client` default bucket'lari: 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10 soniya, ya'ni millisekund oralig'idan ~10 soniyagacha umumiy HTTP latency uchun. Ular sizning servisingizga mos kelmasligi mumkin: agar SLO "99% so'rov 300 ms dan tez" bo'lsa, 0.3 chegarasi bor bucket kerak (aks holda javob interpolatsiyaga qoladi, 97-dars). Qoidalar:

- Bucket chegaralarini muhim chegaralar atrofida zichlang (SLO chegarasi, timeout), qolgan joyda eksponensial qadam ishlating.
- Har bucket har label kombinatsiyasi uchun alohida qator. 40 route x 30 pod x 11 bucket - bu 16 800 qator; 25 bucket'da 33 600.
- Bucket'larni keyinroq o'zgartirish eski va yangi qatorlarni bir-biriga mos kelmaydigan qiladi: `histogram_quantile` noto'g'ri natija beradi.
- Bucket chegarasi o'zgarishini deploy paytida bitta versiyada qiling va eski seriyalar chiqib ketguncha agregatsiya oynasini hisobga oling.

### Instrumentatsiya nuqtalari

Node.js'da `prom-client` bilan odatiy tuzilma: bitta global registry, HTTP hook'larida counter va histogram, `collectDefaultMetrics()` bilan process va event loop metrikalari. Davomiylikni `process.hrtime.bigint()` bilan o'lchang va soniyaga o'giring. Metrikani handler ichida emas, hook'da (Fastify'da `onRequest` va `onResponse`) yozing, shunda xatolar ham hisobga tushadi. `/metrics` endpointining o'zi ham so'rov: u in-flight gauge'da va counter'da ko'rinadi.

## Misol: registry, exposition va aggregatsiya

### Registry va /metrics matni

Laboratoriyada `ops.prom` client kutubxonasiga o'xshash Counter, Gauge, Histogram va Summary beradi. Besh so'rov kuzatamiz: uchtasi tez, bittasi o'rtacha, bittasi sekin va xato bilan tugagan.

```ops run
const { prom } = ops;
const reg = prom.registry();
const reqs = new prom.Counter({ name: "http_requests_total", help: "Qabul qilingan so'rovlar", labelNames: ["route", "status_code"], registers: [reg] });
const inflight = new prom.Gauge({ name: "http_requests_in_flight", help: "Hozir qayta ishlanayotgan so'rovlar", registers: [reg] });
const dur = new prom.Histogram({ name: "http_request_duration_seconds", help: "So'rov davomiyligi", labelNames: ["route"], buckets: [0.05, 0.1, 0.25, 0.5, 1], registers: [reg] });

// 5 ta so'rov: 3 tasi tez, 1 tasi o'rtacha, 1 tasi xato va sekin
const sample = [["/v1/points", "200", 0.02], ["/v1/points", "200", 0.04], ["/v1/points", "200", 0.07], ["/v1/points", "200", 0.3], ["/v1/points", "500", 1.4]] as const;
for (const [route, code, sec] of sample) {
  inflight.inc();
  reqs.inc({ route, status_code: code });
  dur.observe({ route }, sec);
  inflight.dec();
}
inflight.inc(); // hozir bitta so'rov uchib yuribdi
console.log(reg.metrics());
```

```text
# HELP http_requests_total Qabul qilingan so'rovlar
# TYPE http_requests_total counter
http_requests_total{route="/v1/points",status_code="200"} 4
http_requests_total{route="/v1/points",status_code="500"} 1
# HELP http_requests_in_flight Hozir qayta ishlanayotgan so'rovlar
# TYPE http_requests_in_flight gauge
http_requests_in_flight 1
# HELP http_request_duration_seconds So'rov davomiyligi
# TYPE http_request_duration_seconds histogram
http_request_duration_seconds_bucket{route="/v1/points",le="0.05"} 2
http_request_duration_seconds_bucket{route="/v1/points",le="0.1"} 3
http_request_duration_seconds_bucket{route="/v1/points",le="0.25"} 3
http_request_duration_seconds_bucket{route="/v1/points",le="0.5"} 4
http_request_duration_seconds_bucket{route="/v1/points",le="1"} 4
http_request_duration_seconds_bucket{route="/v1/points",le="+Inf"} 5
http_request_duration_seconds_sum{route="/v1/points"} 1.8299999999999998
http_request_duration_seconds_count{route="/v1/points"} 5
```

Counter ikki qator berdi (`200` va `500`), chunki label kombinatsiyalari ikki. Gauge bitta qiymat: hozir 1. Histogram bitta route uchun besh bucket, `+Inf`, `_sum` va `_count` qatorlarini chiqardi. Bucket'larni o'qing: `le="0.05"` - 2 (0.02 va 0.04), `le="0.1"` - 3 (yana 0.07 qo'shildi), `le="0.5"` - 4 (0.3 qo'shildi), `le="1"` - 4 (hech narsa qo'shilmadi), `+Inf` - 5 (1.4 faqat shu yerga tushdi). `_sum` 1.83, `_count` 5: o'rtacha 0.366 s. Laboratoriyada label tartibi (`route`, keyin `le`) Go client'niki; `prom-client` `le` ni birinchi yozadi. Prometheus uchun label tartibi ahamiyatsiz.

Prometheus qatorlarni qanday ko'paytirishini ham sanash mumkin. Counter bitta, histogram esa har label kombinatsiyasiga `bucket + 3` qator beradi:

```ops run
const { prom } = ops;
const labels = { method: 5, route: 40, status: 8, pod: 30 };
console.log(String(prom.estimateSeries({ metric: "http_requests_total", labels })));
console.log(String(prom.estimateSeries({ metric: "http_request_duration_seconds", labels: { route: 40, pod: 30 }, buckets: 11 })));
console.log(String(prom.estimateSeries({ metric: "http_request_duration_seconds", labels: { route: 40, pod: 30 }, buckets: 25 })));
```

```text
http_requests_total: method(5) x route(40) x status(8) x pod(30) = 48000
http_request_duration_seconds: route(40) x pod(30) x (11 bucket + Inf + sum + count = 14) = 16800
http_request_duration_seconds: route(40) x pod(30) x (25 bucket + Inf + sum + count = 28) = 33600
```

Counter'da 48 000 qator asosan `method` x `status` label'laridan; histogram'da faqat `route` va `pod` bo'lsa ham 16 800. Bucket'larni 11 dan 25 ga oshirish qatorlar sonini ikki baravar qiladi. Histogram'ga `status` yoki `method` ni qo'shsangiz, son yana bir necha barobar o'sadi. Odatda davomiylik histogram'ida bir-ikki label (`route`) qoldiriladi.

### Real Node.js ilovasi

Endi haqiqiy `prom-client` (15.1.3) bilan yozilgan Fastify ilovasi: `onRequest` va `onResponse` hook'lari counter, in-flight gauge va histogram'ni yangilaydi, `/v1/points` yo'li summary'ni. Ilova yangi ishga tushirilgan, so'ng olti POST, uch GET `/v1/devices`, bitta `/v1/report` (700 ms kutadi) va bitta `/v1/broken` (500 qaytaradi) yuborildi.

```bash
curl -s -D- -o /dev/null localhost:3294/metrics | grep -i content-type
curl -s localhost:3294/metrics | grep -E '^(# (HELP|TYPE) (http_|ingest_)|http_requests_total|http_requests_in_flight|ingest_batch_points|http_request_duration_seconds_(bucket|count)\{le="(0.01|0.25|1|\+Inf)",route="/v1/devices")'
```

```text
content-type: text/plain; version=0.0.4; charset=utf-8
# HELP http_requests_total Qabul qilingan HTTP so'rovlar soni
# TYPE http_requests_total counter
http_requests_total{method="POST",route="/v1/points",status_code="200"} 6
http_requests_total{method="GET",route="/v1/devices",status_code="200"} 3
http_requests_total{method="GET",route="/v1/report",status_code="200"} 1
http_requests_total{method="GET",route="/v1/broken",status_code="500"} 1
http_requests_total{method="GET",route="/metrics",status_code="200"} 3
# HELP http_requests_in_flight Hozir qayta ishlanayotgan so'rovlar
# TYPE http_requests_in_flight gauge
http_requests_in_flight 1
# HELP http_request_duration_seconds So'rovni qayta ishlash vaqti
# TYPE http_request_duration_seconds histogram
http_request_duration_seconds_bucket{le="0.01",route="/v1/devices"} 0
http_request_duration_seconds_bucket{le="0.25",route="/v1/devices"} 3
http_request_duration_seconds_bucket{le="1",route="/v1/devices"} 3
http_request_duration_seconds_bucket{le="+Inf",route="/v1/devices"} 3
# HELP ingest_batch_points Bitta so'rovdagi nuqtalar soni
# TYPE ingest_batch_points summary
ingest_batch_points{quantile="0.5"} 10
ingest_batch_points{quantile="0.99"} 10
ingest_batch_points_sum 60
ingest_batch_points_count 6
```

Uchta kuzatish. Birinchisi, `/metrics` o'zi ham counter'da: `route="/metrics"` qatori bor, chunki oldingi `curl` so'rovlari ham hisobga tushgan. Ikkinchisi, `http_requests_in_flight 1`: hozirgi so'rov (shu `/metrics`) hali tugamagan, gauge uni o'z ichiga oladi. Uchinchisi, `/v1/devices` 150 ms kutadi, shuning uchun uchala so'rov `le="0.25"` bucket'ida (`le="0.01"` da 0, `le="0.25"` da 3). Content-Type `text/plain; version=0.0.4`. Ilova kodi bilan default process metrikalari ham keladi; ularni ko'rish va lint qilish uchun `promtool check metrics` ishlatiladi:

```bash
curl -s localhost:3294/metrics | docker run -i --rm --entrypoint promtool prom/prometheus check metrics
```

```text
nodejs_active_handles_total non-counter metrics should not have "_total" suffix
nodejs_active_requests_total non-counter metrics should not have "_total" suffix
nodejs_active_resources_total non-counter metrics should not have "_total" suffix
exit=3
```

Promtool Prometheus nomlash tavsiyalarini tekshiradi va xato topsa noldan farqli kod bilan chiqadi (3), shuning uchun CI'da ishlatish mumkin. `prom-client` ning default metrikalaridan uchtasi (`nodejs_active_handles_total` va boshqalar) gauge, lekin `_total` bilan tugaydi: ular nomlash qoidasini buzadi. Turni nomga qarab emas, `# TYPE` ga qarab aniqlang. Prometheus serveri turni metadata sifatida saqlaydi, `rate()` ni gauge'ga qo'llasangiz esa ogohlantiradi:

```bash
curl -s '127.0.0.1:9195/api/v1/metadata?metric=http_request_duration_seconds' | jq -c .data
curl -s --data-urlencode 'query=rate(process_resident_memory_bytes[1m])' 127.0.0.1:9195/api/v1/query | jq -c '{status, infos}'
```

```text
{"http_request_duration_seconds":[{"type":"histogram","unit":"","help":"So'rovni qayta ishlash vaqti"}]}
{"status":"success","infos":["PromQL info: metric might not be a counter, name does not end in _total/_sum/_count/_bucket: \"process_resident_memory_bytes\" (1:6)"]}
```

Metadata endpoint turni (`histogram`) qaytaradi. Gauge'ga `rate()` qo'llash xato emas (`status: success`), lekin server `infos` bilan ogohlantiradi: nom `_total`, `_sum`, `_count` yoki `_bucket` bilan tugamaydi. Natija esa ma'nosiz: xotira "o'sish tezligi". Prometheus hamma narsani float64 qatori deb ko'radi va turga ishonishni sizga qoldiradi.

### Summary yoki histogram: aggregatsiya

Uchinchi shikoyatni ko'ramiz. api-1 ko'p va tez so'rov oladi (1000 ta, 10-30 ms), api-2 oz va sekin (100 ta, 1-2.5 s). Ikkala pod'da ham summary va histogram bor.

```ops run
const { prom } = ops;
// Ikki pod: api-1 ko'p va tez, api-2 oz va sekin
const fast = new prom.Summary({ name: "lat_a", percentiles: [0.99] });
const slow = new prom.Summary({ name: "lat_b", percentiles: [0.99] });
const buckets = [0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5];
const hA = new prom.Histogram({ name: "lat_h", labelNames: ["pod"], buckets }), all: number[] = [];
const rnd = ops.prng(5);
for (let i = 0; i < 1000; i++) { const v = 0.01 + rnd() * 0.02; fast.observe(v); hA.observe({ pod: "api-1" }, v); all.push(v); }
for (let i = 0; i < 100; i++) { const v = 1 + rnd() * 1.5; slow.observe(v); hA.observe({ pod: "api-2" }, v); all.push(v); }
const p99a = fast.collect().samples[0].value, p99b = slow.collect().samples[0].value;
const avg = (p99a + p99b) / 2;
const real = prom.quantileOf(all, 0.99);

// Histogram bilan: bucket'larni pod'lar bo'yicha qo'shib, so'ng kvantil olamiz
const reg = prom.registry(); reg.register(hA);
const sc = prom.scrape({ targets: [{ job: "x", instance: "i", app: reg }], end: 0 });
const merged = (prom.query(sc, "histogram_quantile(0.99, sum by (le) (lat_h_bucket))", 0) as any).result[0].value[1];
ops.table([
  { usul: "api-1 p99 (summary)", qiymat: p99a.toFixed(3) },
  { usul: "api-2 p99 (summary)", qiymat: p99b.toFixed(3) },
  { usul: "p99 larning o'rtachasi (noto'g'ri)", qiymat: avg.toFixed(3) },
  { usul: "haqiqiy p99 (1100 ta so'rov)", qiymat: real.toFixed(3) },
  { usul: "histogram_quantile(sum by (le))", qiymat: Number(merged).toFixed(3) },
]);
```

```text
 usul                               | qiymat
------------------------------------+--------
 api-1 p99 (summary)                | 0.030
 api-2 p99 (summary)                | 2.441
 p99 larning o'rtachasi (noto'g'ri) | 1.235
 haqiqiy p99 (1100 ta so'rov)       | 2.317
 histogram_quantile(sum by (le))    | 2.335
```

Pod'lardagi p99 (0.030 va 2.441) o'rtachasi 1.235 s, haqiqiy umumiy p99 esa 2.317 s: summary asosidagi dashboard haqiqiy qiymatdan ikki baravarga yaqin kam ko'rsatadi. Sabab: umumiy p99 ni 1100 ta so'rovning eng sekin 1% i belgilaydi, bu so'rovlar deyarli hammasi api-2 dan. Pod'lardagi alohida kvantillar buni bilmaydi. Histogram'da esa bucket'lar oddiy counter, ularni qo'shsak umumiy taqsimot hosil bo'ladi: 2.335 s, haqiqiyga yaqin (farq bucket chegaralaridan, 97-dars).

### Mashq: histogram'ni o'qish

Quyidagi funksiyalar histogram oilasini `/metrics` matnidan o'qiydi: o'rtacha, berilgan chegaragacha bo'lgan ulush va oddiy (kumulyativ emas) bucket sonlari.

```ops run
type Sample = { name: string; labels: Record<string, string>; value: number };

// Tayyor yordamchi: oilani /metrics matnidan o'qiydi (labels - shu qatorlarni tanlash uchun, le dan tashqari).
function hist(text: string, metric: string, labels: Record<string, string> = {}) {
  const ok = (s: Sample) => Object.entries(labels).every(([k, v]) => s.labels[k] === v);
  const all = ops.prom.parseExposition(text).samples as Sample[];
  const buckets = all
    .filter((s) => s.name === metric + "_bucket" && ok(s))
    .map((s) => ({ le: s.labels.le === "+Inf" ? Infinity : Number(s.labels.le), count: s.value }))
    .sort((a, b) => a.le - b.le);
  const sum = all.find((s) => s.name === metric + "_sum" && ok(s))?.value ?? NaN;
  const count = all.find((s) => s.name === metric + "_count" && ok(s))?.value ?? NaN;
  return { buckets, sum, count };
}

function mean(text: string, metric: string, labels: Record<string, string> = {}): number {
  const h = hist(text, metric, labels);
  // TODO: _sum / _count
  return h.sum;
}

function fractionAtMost(text: string, metric: string, le: number, labels: Record<string, string> = {}): number {
  const h = hist(text, metric, labels);
  const b = h.buckets.find((x) => x.le === le);
  // TODO: bucket bo'lmasa NaN; aks holda bucket qiymati / count
  return b ? b.count : NaN;
}

function perBucket(text: string, metric: string, labels: Record<string, string> = {}): { upTo: number; count: number }[] {
  const h = hist(text, metric, labels);
  // TODO: kumulyativdan oddiyga: har bucket - oldingisini ayirib
  return h.buckets.map((b) => ({ upTo: b.le, count: b.count }));
}

const reg = ops.prom.registry();
const h = new ops.prom.Histogram({ name: "x_seconds", labelNames: ["route"], buckets: [0.1, 0.5, 1], registers: [reg] });
[0.05, 0.2, 0.3, 2].forEach((v) => h.observe({ route: "/a" }, v));
const text = reg.metrics();
console.log("mean:", mean(text, "x_seconds", { route: "/a" }), "<=0.5:", fractionAtMost(text, "x_seconds", 0.5, { route: "/a" }));
console.log(JSON.stringify(perBucket(text, "x_seconds", { route: "/a" }).map((b) => [String(b.upTo), b.count])));
```

```ops test
function build(name: string, route: string, values: number[], buckets: number[], extra?: [string, number[]]) {
  const reg = ops.prom.registry();
  const h = new ops.prom.Histogram({ name, labelNames: ["route"], buckets, registers: [reg] });
  values.forEach((v) => h.observe({ route }, v));
  if (extra) extra[1].forEach((v) => h.observe({ route: extra[0] }, v));
  return reg.metrics();
}
const t1 = build("lat_seconds", "/a", [0.05, 0.2, 0.3, 2], [0.1, 0.5, 1]);
check("o'rtacha = sum / count", () => Math.abs(mean(t1, "lat_seconds", { route: "/a" }) - 2.55 / 4) < 1e-9);
check("0.5 gacha ulush 3/4", () => fractionAtMost(t1, "lat_seconds", 0.5, { route: "/a" }) === 0.75);
check("mavjud bo'lmagan bucket uchun NaN", () => Number.isNaN(fractionAtMost(t1, "lat_seconds", 0.3, { route: "/a" })));
check("perBucket oddiy sonlar", () => JSON.stringify(perBucket(t1, "lat_seconds", { route: "/a" }).map((b) => b.count)) === "[1,2,0,1]");
const t2 = build("db_seconds", "/x", [0.001, 0.002, 0.004, 0.009, 0.5, 0.6, 7], [0.005, 0.01, 0.1], ["/y", [9, 9, 9]]);
check("boshqa histogram: label bilan filtr (/x), /y aralashmaydi", () => {
  const p = perBucket(t2, "db_seconds", { route: "/x" });
  return p.map((b) => b.count).join() === "3,1,0,3" && Math.abs(mean(t2, "db_seconds", { route: "/x" }) - (0.001 + 0.002 + 0.004 + 0.009 + 0.5 + 0.6 + 7) / 7) < 1e-9;
});
check("fractionAtMost: 0.01 gacha 4/7", () => Math.abs(fractionAtMost(t2, "db_seconds", 0.01, { route: "/x" }) - 4 / 7) < 1e-9);
```

## Qachon qo'llamaslik kerak

- **Summary, agar aggregatsiya kerak bo'lsa.** Ko'p instance'li servisda (Kubernetes'dagi deyarli hamma servis) umumiy p99 kerak. Summary bunga javob bermaydi. Summary faqat bitta jarayon uchun aniq kvantil kerak bo'lganda (masalan, bitta batch ishining davomiyligi) o'rinli.
- **Histogram, agar kuzatuv soni oz yoki chegara noma'lum bo'lsa.** Chegaralarni tanlay olmasangiz, default bucket'lar va keyin ko'rib chiqish yaxshiroq, lekin har label'ga ortiqcha bucket qo'shmang.
- **Gauge hodisalarni sanash uchun.** "So'nggi daqiqada necha xato" ni gauge'da saqlab, ilovada hisoblash o'rniga counter va `increase()` ishlating: counter reset'larni to'g'ri qayta ishlaydi va scrape orasida hodisa yo'qolmaydi.
- **Counter'ni qo'lda nolga qaytarish.** Qiymatni nolga qaytarib "tozalash" Prometheus uchun reset, hisob buziladi. Counter faqat jarayon restart'ida nolga tushadi.
- **Label'ga cheksiz qiymat.** `user_id`, `reqId`, xom URL: bu metrika emas, log yoki trace atributi (93 va 98-darslar).
- **Metrika batch vazifa uchun, agar u scrape oralig'idan tezroq tugasa.** Qisqa jarayon scrape qilinishga ulgurmaydi. Bunday holat uchun Pushgateway (95-dars) yoki natijani log'ga yozish.

## Production'da

- Har servisning `/metrics` endpoint'ini qo'lda tekshiring: `curl -s localhost:PORT/metrics | head -40`. Tur (`# TYPE`), nom, birliklar va label'lar kutilgandek ekanini ko'ring. `promtool check metrics` bilan lint qiling (CI'ga qo'shish mumkin).
- Standart to'plam: `http_requests_total` (method, route shabloni, status_code), `http_request_duration_seconds` histogram (route), in-flight gauge, `collectDefaultMetrics()`. Ularni 99-darsda RED va USE bilan bog'laymiz.
- Counter'larni ma'lum label kombinatsiyalari uchun ishga tushirishda nolga ro'yxatdan o'tkazing: xato counter'i birinchi xatogacha yo'q bo'lib, alert'ni jim qilib qo'ymasin.
- `route` label'iga framework route shablonini bering (`req.routeOptions.url`), xom yo'lni emas.
- Histogram label'larini va bucket'larini tejab tanlang; seriyalar sonini o'lchang (`prometheus_tsdb_head_series`, `count({__name__=~".+"})` va metrika bo'yicha `topk`).
- Bucket'larni SLO chegarasi atrofida zichlang (106-dars).
- Checklist: nom base unit'da; counter `_total`; label qiymatlari cheklangan; summary faqat aggregatsiya kerak bo'lmagan joyda; metrika kodi hook'da (xato yo'llarida ham ishlaydi).

## Xulosa

- Metrika nomi va label'lar to'plami bitta vaqt qatorini aniqlaydi; qiymatlar float64. Tur server uchun metadata, qatorlar esa bir xil saqlanadi, shuning uchun to'g'ri tur tanlash va to'g'ri funksiya qo'llash dasturchining ishi.
- Counter faqat o'sadi va restart'da nolga tushadi; foydali ko'rsatkich uning `rate`/`increase`'i. Gauge hozirgi qiymat; scrape orasidagi spike'ni ko'rmaydi.
- Histogram kumulyativ bucket'lar (`le`), `+Inf` (= `_count`), `_sum` va `_count` beradi; hammasi counter, shuning uchun instance'lar bo'yicha qo'shiladi. Summary kvantillarni ilovada hisoblaydi va ularni aggregatsiya qilib bo'lmaydi.
- Exposition matni `# HELP`, `# TYPE` va namuna qatorlaridan iborat; Prometheus 3.x klassik histogram'ning `le` qiymatini normallashtiradi (`1` -> `1.0`).
- Nomlash: base unit (`_seconds`, `_bytes`), `_total`, o'lchamlar label'da; xom URL va `user_id` kabi qiymatlar label emas.
- Bucket'lar chegarasi qatorlar sonini va kvantil aniqligini belgilaydi: SLO chegarasi atrofida zichlang.
