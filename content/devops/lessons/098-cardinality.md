---
n: 98
slug: cardinality
title: "Cardinality: label portlashi va narxi"
summary: "Prometheus'da har noyob label to'plami alohida time series bo'ladi, shuning uchun bitta `user_id` yoki xom URL label'i metrikani yuz minglab qatorga aylantiradi. Dars cardinality'ni qatorlar soni ko'paytmasi sifatida hisoblaydi, histogram uni (bucket + 3) marta oshirishini ko'rsatadi, real Node.js ilovasi va Prometheus 3.17.0 bilan xotira, scrape hajmi va `sample_limit` ta'sirini o'lchaydi, k3s API server'ning 55 ming qatorli `/metrics` chiqishini tahlil qiladi va `labeldrop` ning jim yo'qotadigan tuzog'ini ko'rsatadi. Laboratoriyada `prom.cardinality` va `prom.estimateSeries`, mashqda esa byudjetga sig'maydigan label'larni tanlash."
duration: 60
sources:
  - id: prom-naming
    note: "Metrika va label nomlash qoidalari: label qiymatlari to'plami cheklangan bo'lishi kerak, user ID va email kabi qiymatlarni label qilmaslik"
  - id: prom-instrumentation
    note: "Instrumentatsiya amaliyoti: label'lar soni, 10 dan oshgan cardinality'ga ehtiyotkorlik bilan yondashish, loglar va tracing bilan to'ldirish"
  - id: prom-data-model
    note: "Ma'lumot modeli: time series metrika nomi va label to'plami bilan aniqlanadi, label qiymati o'zgarsa yangi series bo'ladi"
quiz:
  - q: "`http_request_duration_seconds` histogram'ida 9 ta bucket chegarasi bor (`le` qiymatlari `+Inf` siz). Label'lar: `route` 20 ta, `method` 4 ta qiymat. Eng yomon holatda bu metrika nechta qator hosil qiladi?"
    options:
      - "80 ta, chunki har `route` va `method` juftligiga bitta qator ochiladi: 20 x 4"
      - "720 ta, chunki har juftlikda faqat 9 bucket qatori bor: 20 x 4 x 9"
      - "960 ta, chunki 9 bucket, `+Inf`, `_sum` va `_count` bor: 20 x 4 x 12"
      - "12 ta, chunki histogram bitta metrika: 9 bucket, `+Inf`, `_sum`, `_count`"
    answer: 2
    explain: "Histogram har label kombinatsiyasi uchun bucket'lar soni, bitta `+Inf` bucket, `_sum` va `_count` qatorlarini yaratadi: bucket + 3. Shuning uchun 80 x 12 = 960. Faqat bucket'larni sanash (720) `+Inf`, `_sum` va `_count` ni unutadi. Histogram bitta metrika nomi ostida ko'p qator saqlaydi, bu hisobni kamaytirmaydi."
  - q: "Dasturchi qurilmadagi xatoni topish uchun `http_requests_total` ga `device_id` label'ini qo'shdi (200 000 ta qurilma). Bir hafta o'tib Prometheus xotirasi to'ldi. Qaysi yechim sababni to'g'ri hal qiladi?"
    options:
      - "Label'ni metrikadan olib tashlab, qurilma tafsilotini log yoki trace'da saqlash"
      - "Prometheus'ga ko'proq xotira berish, chunki bu sof resurs masalasi"
      - "Retention'ni qisqartirish, shunda head'dagi faol qatorlar o'chib ketadi"
      - "Scrape interval'ni 5 daqiqaga oshirib, qatorlar sonini kamaytirish"
    answer: 0
    explain: "Xotira va indeks narxi qatorlar soniga bog'liq, namunalar chastotasiga emas. 200 000 qiymatli label har boshqa label bilan ko'payadi. Xotira qo'shish muammoni keyinga suradi, retention head'dagi faol qatorlarni kamaytirmaydi, scrape interval'ni oshirish qatorlar sonini o'zgartirmaydi va rate() aniqligini buzadi. Qurilma bo'yicha tafsilot log yoki trace uchun."
  - q: "Jamoa `metric_relabel_configs` da `action: labeldrop` bilan `user_id` ni olib tashladi. Qatorlar soni 10 000 dan 400 ga tushdi, lekin `sum(rate(...))` 498 so'rov/s o'rniga 15 so'rov/s ko'rsatadi. Nima bo'ldi?"
    options:
      - "`rate()` label'lari o'zgargan series uchun eski tarix yo'qligidan bundan buyon doim kichik qiymat beradi"
      - "Prometheus olib tashlangan label bo'yicha qiymatlarni yig'adi, lekin `sum` ularni noto'g'ri bo'lib hisoblaydi"
      - "Relabeling vaqtida scrape'lar sekinlashib, so'rovlarning ko'p qismi Prometheus'ga yetib bormay qoldi"
      - "Bir nechta series bir xil label to'plamiga aylandi va takror namunalardan faqat bittasi saqlanib qolyapti"
    answer: 3
    explain: "`labeldrop` qiymatlarni yig'maydi (aggregatsiya qilmaydi). Har bir (path, status) uchun 25 ta series bitta label to'plamiga aylanadi va bir vaqtdagi takror namunalardan faqat bittasi yoziladi. Natijada counter qiymatlari va rate keskin kamayadi, jimgina. Aggregatsiya kerak bo'lsa ilova yoki recording rule darajasida yig'ing, `labeldrop` esa qiymatlar o'zaro takrorlanmasligiga ishonch bo'lgandagina xavfsiz."
  - q: "Target'ga `sample_limit: 1000` qo'yildi, target esa 10 002 ta namuna chiqaryapti. `up` va yig'ilgan ma'lumotlar qanday bo'ladi?"
    options:
      - "Birinchi 1000 namuna saqlanib, ortig'i tashlanadi, `up` 1 qoladi"
      - "Butun scrape rad etiladi: `up` 0 bo'ladi va hech qanday ma'lumot yozilmaydi"
      - "Eng ko'p qatorli metrika tashlanib, qolganlari saqlanadi, `up` 1"
      - "Hamma namuna saqlanadi, `up` 1 qoladi va faqat ogohlantirish yoziladi"
    answer: 1
    explain: "Hujjatga ko'ra limit oshsa butun scrape muvaffaqiyatsiz hisoblanadi, qisman qabul qilish yo'q. Bu laboratoriyadagi real Prometheus 3.17.0 da ham ko'rindi: target down, `lastError` da `sample limit exceeded`, `prometheus_target_scrapes_exceeded_sample_limit_total` oshadi. Bu himoya: bitta buzilgan ilova butun Prometheus'ni to'ldirmaydi, lekin uning barcha metrikalari ko'rinmay qoladi, shuning uchun limit alert bilan birga turishi kerak."
  - q: "`ingest-api` 30 pod'dan iborat, har deploy'da barcha pod'lar almashadi, kuniga 10 deploy. Metrikalarda `pod` label'i bor, har pod 40 qator beradi. 7 kunlik retention'da qancha noyob qator yig'iladi va nega bu muammo?"
    options:
      - "1 200 ta: faqat hozirgi 30 pod x 40 qator, o'chgan pod'larniki darhol yo'qoladi"
      - "8 400 ta: 30 pod x 40 qator x 7 kun, chunki kuniga bitta yangi to'plam"
      - "84 000 ta: har deploy'da yangi series ochiladi, eskilari indeksda ham qolaveradi"
      - "1 200 ta: pod nomi o'zgarsa Prometheus eski series'ni yangi nomga o'tkazadi"
    answer: 2
    explain: "Label qiymati o'zgarsa yangi time series bo'ladi. 30 x 40 = 1200 qator har deploy'da yangidan yaratiladi: 10 deploy x 7 kun = 70 marta, jami 84 000 noyob series. Faol qatorlar bir vaqtda 1200 ta bo'lsa ham, churn indeks, compaction va qidiruvni og'irlashtiradi. Prometheus series'larni hech qachon qayta nomlamaydi."
  - q: "Quyidagilardan qaysi biri `http_requests_total` uchun label sifatida eng xavfsiz?"
    options:
      - "`path`: so'rovning xom URL'i, chunki route'lar soni oldindan ma'lum"
      - "`route`: route shabloni, chunki qiymatlar soni koddagi route'lar bilan cheklangan"
      - "`trace_id`: har so'rov metrikasini trace bilan bog'lash uchun kerak"
      - "`error_message`: xato matni, chunki xato turlari odatda sanoqli bo'ladi"
    answer: 1
    explain: "Xavfsiz label qiymatlari kod yoki konfiguratsiyada oldindan sanalgan to'plamdan keladi. Route shabloni shunday. Xom URL, trace ID va xato matni so'rov ma'lumotidan keladi va deyarli har so'rovda yangi qiymat beradi: cardinality chegarasiz o'sadi. Ularning o'rni log va trace."
task:
  title: "Label byudjeti: qatorlar sonini hisoblash va ortiqcha label'larni tanlash"
  prompt: |
    Ikkita funksiya yozing:

    - `series(labels, buckets?)` - eng yomon holatdagi qatorlar soni: label qiymatlari sonlarining ko'paytmasi. `buckets` berilsa (histogram, `+Inf` siz bucket chegaralari soni), natija yana `buckets + 3` ga ko'paytiriladi (`+Inf`, `_sum`, `_count`). Label'lar bo'sh bo'lsa natija 1 (bitta qator).
    - `dropUntilFits(labels, budget, buckets?)` - qatorlar soni `budget` dan oshib turguncha eng ko'p qiymatli label'ni olib tashlaydi (qiymatlar soni teng bo'lsa nomi alifbo bo'yicha oldin kelgani). Olib tashlangan label'lar nomlarini tartib bilan qaytaradi. Allaqachon sig'sa bo'sh ro'yxat.

    Starter ko'paytma o'rniga yig'indi hisoblaydi va hech narsa olib tashlamaydi. Testlar qo'lda hisoblangan misollarni va `ops.prom.estimateSeries` natijasini tekshiradi.
  lang: ts
  starter: |
    type Labels = Record<string, number>;

    // Eng yomon holatdagi qatorlar soni: qiymatlar sonlari ko'paytmasi; histogram bo'lsa x (buckets + 3).
    function series(labels: Labels, buckets?: number): number {
      // TODO: yig'indi emas, ko'paytma
      return Object.values(labels).reduce((a, b) => a + b, 0);
    }

    // Byudjetga sig'guncha eng ko'p qiymatli label'ni olib tashlaydi. Olib tashlanganlar nomini qaytaradi.
    function dropUntilFits(labels: Labels, budget: number, buckets?: number): string[] {
      // TODO
      return [];
    }

    const l = { method: 4, route: 12, status: 5, user_id: 5000 };
    console.log("series:", series(l), "olib tashlanadi:", dropUntilFits(l, 1000));
  solution: |
    type Labels = Record<string, number>;

    // Eng yomon holatdagi qatorlar soni: qiymatlar sonlari ko'paytmasi; histogram bo'lsa x (buckets + 3).
    function series(labels: Labels, buckets?: number): number {
      const product = Object.values(labels).reduce((a, b) => a * b, 1);
      return buckets === undefined ? product : product * (buckets + 3);
    }

    // Byudjetga sig'guncha eng ko'p qiymatli label'ni olib tashlaydi. Olib tashlanganlar nomini qaytaradi.
    function dropUntilFits(labels: Labels, budget: number, buckets?: number): string[] {
      const left = { ...labels };
      const dropped: string[] = [];
      while (series(left, buckets) > budget && Object.keys(left).length) {
        const worst = Object.keys(left).sort((a, b) => left[b] - left[a] || (a < b ? -1 : 1))[0];
        delete left[worst];
        dropped.push(worst);
      }
      return dropped;
    }

    const l = { method: 4, route: 12, status: 5, user_id: 5000 };
    console.log("series:", series(l), "olib tashlanadi:", dropUntilFits(l, 1000));
  solutionNotes: |
    - Qatorlar soni qiymatlar sonlarining **ko'paytmasi**: har label boshqa label'lar bilan har kombinatsiyada uchrashi mumkin deb olinadi. Bu eng yomon holat; haqiqiy qatorlar soni kamroq bo'lishi mumkin (label'lar o'zaro bog'liq bo'lsa), lekin byudjetni yomon holatga qarab rejalashtirish xavfsizroq.
    - Histogram uchun ko'paytma `buckets + 3` ga ko'paytiriladi, shuning uchun 10 bucket'li bitta histogram 13 ta oddiy metrikaga teng. Ko'paytmaning boshlang'ich qiymati 1: bo'sh label'lar bitta qator beradi.
    - Greedy tanlash: eng ko'p qiymatli label ko'paytmani eng ko'p kamaytiradi, shuning uchun uni birinchi olib tashlaymiz. Teng qiymatlarda nom bo'yicha tartib natijani deterministik qiladi. Massivni tartiblashda `left[b] - left[a]` kamayish tartibini beradi.
    - Original `labels` obyektini o'zgartirmaslik uchun nusxa (`{ ...labels }`) bilan ishlang. Sikl label'lar tugasa ham to'xtashi shart, aks holda byudjet 0 bo'lganda cheksiz sikl bo'ladi.
  checklist:
    - "Qatorlar soni qiymatlar ko'paytmasi sifatida hisoblanadi, boshlang'ich qiymat 1"
    - "Histogram uchun natija (buckets + 3) ga ko'paytiriladi"
    - "Eng ko'p qiymatli label birinchi olib tashlanadi, teng bo'lsa nom bo'yicha"
    - "Berilgan obyekt o'zgarmaydi va sikl label'lar tugaganda to'xtaydi"
---

## Muammo

`ingest-api` GPS trekerlardan koordinatalar qabul qiladi. Dasturchi bitta qurilma nega xato qaytarayotganini topmoqchi va `http_requests_total` metrikasiga ikkita label qo'shadi: xom `path` (`/devices/8841/points`) va `user_id`. Kod 5 qatorga yaqin, local'da hammasi ishlaydi. Production'da esa bir necha kundan keyin quyidagilar ko'rinadi:

- Prometheus'ning xotirasi har kuni oshadi va bir kuni OOM bilan o'ladi.
- Dashboard'lar sekinlashadi, ba'zi `sum(rate(...))` so'rovlari timeout beradi.
- `/metrics` javobi bir necha yuz baytdan megabaytlarga o'sadi va scrape uzoqroq davom etadi.
- Uzoq muddatli saqlash xizmati yoki managed Prometheus hisobi "faol series" bo'yicha hisoblasa, hisob keskin oshadi.

Bularning hech biri kodda xato emas: metrika to'g'ri o'sadi, label to'g'ri qo'yilgan. Muammo shundaki, Prometheus'da label qiymati ma'lumotning bir qismi emas, **series identifikatorining** bir qismi. Har yangi `user_id` yangi time series degani. Bu nima uchun shunday, uning narxi nimadan iborat va uni qanday cheklash kerakligini bilmasdan, "ko'proq ma'lumot ko'proq yaxshi" degan fikr tizimni buzadi.

## Asosiy g'oya

### Series nima

Prometheus ma'lumot modeliga ko'ra (95-darsda batafsil) time series metrika nomi va label'lar to'plami bilan aniqlanadi. `http_requests_total{method="POST", route="/devices/:id/points", status="202"}` bitta series, `status="500"` esa boshqa series. Har series o'z namunalar ketma-ketligini (vaqt, qiymat) saqlaydi. Label qiymati bittaga o'zgarsa bu endi boshqa series: eskisi to'xtaydi, yangisi nolidan boshlanadi.

**Cardinality** - bitta metrika (yoki butun Prometheus) hosil qiladigan noyob series'lar soni. Label'lar bir-biriga bog'liq bo'lmasa, qatorlar soni qiymatlar sonlarining ko'paytmasi:

```
series = (method qiymatlari) x (route qiymatlari) x (status qiymatlari) x ...
```

`method` 4 ta, `route` 12 ta, `status` 5 ta bo'lsa 240 qator: bu normal. Unga `user_id` (5000 ta) qo'shilsa 1 200 000 gacha o'sishi mumkin. Ko'paytma sababli bitta chegarasiz label qolgan hamma label'larning ta'sirini ko'paytiradi.

### Nega bu qimmat

Narx har series uchun to'lanadi, namuna soni uchun emas:

- **Xotira.** Prometheus oxirgi bir necha soatni (head) xotirada ushlaydi. Har faol series uchun label to'plami, indeks yozuvi (posting list) va ochiq chunk kerak. Qatorlar soni xotiraning asosiy omili.
- **Scrape.** Har scrape'da har series bir namuna beradi. Matn formatidagi `/metrics` javobi ham shunga mutanosib o'sadi: tarmoq, ilova CPU'si (`prom-client` har so'rovda satrlarni yig'adi) va Prometheus parsingi.
- **Indeks va compaction.** Label qiymatlari indeksda saqlanadi, compaction ularni birlashtiradi. Ko'p noyob qiymat indeksni kattalashtiradi.
- **So'rovlar.** `rate(http_requests_total[5m])` selektorga mos **har** series'ni o'qiydi, keyin aggregatsiya qiladi. Selektor 10 000 qatorga tegsa, dashboard har yangilanishda 10 000 chunk o'qiydi.
- **Tashqi narx.** Ko'p managed xizmat faol series soni bo'yicha pul oladi.

### Qaysi label xavfsiz

Qoida prom-naming va prom-instrumentation hujjatlarida: label qiymatlari to'plami **cheklangan va oldindan ma'lum** bo'lishi kerak. Amaliy tekshiruv: "bu qiymat kod yoki konfiguratsiyadan kelyaptimi, yoki so'rov ma'lumotidan?"

| Label | Qiymatlar manbai | Baho |
|---|---|---|
| `method`, `status` (yoki `5xx` sinfi) | HTTP standarti | xavfsiz |
| `route` (`/devices/:id/points`) | kodda yozilgan route'lar | xavfsiz |
| `path` (`/devices/8841/points`) | so'rov URL'i | xavfli: har ID yangi qiymat |
| `user_id`, `device_id`, `email` | foydalanuvchi ma'lumoti | xavfli |
| `trace_id`, `request_id`, `error_message` | har so'rovda yangi | juda xavfli |
| `pod`, `instance` | orkestrator | cheklangan, lekin deploy'da almashadi (churn) |

Instrumentatsiya hujjati umumiy qoida beradi: metrika cardinality'sini 10 dan past ushlashga harakat qiling, undan oshganlari butun tizimda bir necha dona bo'lsin, 100 dan oshgan yoki oshishi mumkin bo'lgan metrikada esa o'lchamlarni kamaytiring yoki tahlilni monitoring'dan umumiy maqsadli ma'lumot qayta ishlash tizimiga o'tkazing. Tafsilot kerak bo'lsa boshqa vositaga (loglar, trace) o'tiladi. Metrika "nima tez-tez bo'layotgani"ga javob beradi. "Aynan shu qurilma bilan nima bo'lgani" log va trace savoli (101-darsda loglar, 103-darsda tracing).

## Chuqurroq: histogram, churn va himoya

### Histogram ko'paytiruvchisi

Histogram bitta metrika emas: har label kombinatsiyasi uchun har `le` chegarasida bitta `_bucket` qatori, bitta `+Inf`, ikkita yordamchi qator (`_sum`, `_count`) bor. Ya'ni `bucket + 3` marta ko'p qator (94-darsda histogram turi). `route` 40, `method` 5, `status` 8 va 11 bucket bo'lsa, `pod` label'i qo'shilmagan holda ham 1600 x 14 = 22 400 qator. Shuning uchun latency histogram'ini `status` va `pod` bo'yicha bo'lmaslik kerak: ko'p holatda `route` va `method` yetarli.

### Churn: vaqt o'qidagi cardinality

Faol series soni bir lahzadagi son. Retention davomida esa noyob series'lar to'planadi. `pod` yoki `instance` label'i bor metrikada har rolling update (53-darsda) yangi pod nomlarini yaratadi, eski series to'xtaydi, lekin ular blok indeksida retention tugaguncha qoladi. Bu **series churn**. Faol qatorlar 1200 ta bo'lsa ham, kuniga 10 deploy qiladigan jamoa bir haftada 70 marta shuncha yangi series yaratadi. Natija: indeks va compaction xarajati faol sondan ancha katta. Churn'ni kamaytirish: deploy sonini kamaytirish yoki metrikalarni `pod` bo'yicha emas, `deployment` bo'yicha aggregatsiya qilib saqlash (recording rule bilan).

### Himoya qatlamlari

1. **Instrumentatsiyada.** Route'ni shablon bilan yozing. Fastify'da `request.routeOptions.url` shablonni beradi (`/devices/:id/points`), `request.url` esa xom yo'lni. Noma'lum route'lar uchun bitta qiymat (`__unmatched__`) ishlating, aks holda botlar uydirma URL'lar bilan series yaratadi.
2. **Scrape'da limit.** `sample_limit`, `label_limit`, `label_value_length_limit` scrape konfiguratsiyasida (default 0, ya'ni cheksiz). Hujjatga ko'ra limit oshsa **butun scrape** muvaffaqiyatsiz hisoblanadi. Himoya ishlaydi, lekin buzilgan ilovaning barcha metrikalari yo'qoladi.
3. **`metric_relabel_configs`.** Scrape'dan keyin, saqlashdan oldin label yoki metrikani tashlash: `action: drop` (butun series), `labeldrop`, `labelkeep`. Ilova kodini o'zgartirib bo'lmasa (masalan, uchinchi tomon exporter) ham ishlaydi.
4. **Monitoring.** `prometheus_tsdb_head_series`, `scrape_samples_scraped` (har target uchun) va TSDB status sahifasi (`/api/v1/status/tsdb`) top metrikalarni va eng ko'p qiymatli label'larni beradi. Bunga alert qo'ying: "head series 24 soatda 30% oshdi".

`labeldrop` da jiddiy tuzoq bor: u qiymatlarni yig'maydi. Agar label olib tashlangach ikki series bir xil label to'plamiga ega bo'lib qolsa, namunalar to'qnashadi va ularning faqat bittasi saqlanadi. Quyida buni real Prometheus'da ko'ramiz.

## Misol: cardinality'ni o'lchash

### Laboratoriya: qaysi metrika va label portlagan

Avval modelda: `ingest-api` metrikasi yaxshi (`method`, `route`, `status`) va yomon (`user_id` bilan) variantda. `prom.cardinality(db)` Prometheus'ning TSDB status sahifasi kabi top metrikalar va label'larni chop etadi.

```ops run
const { prom } = ops;
const db = new prom.TSDB();
let seed = 1;
const routes = ["/devices/:id/points", "/devices/:id", "/health"];
const users = Array.from({ length: 200 }, (_, i) => "u" + i);
const opts = { start: 0, end: 300, step: 15 };
// Yaxshi: label'lar cheklangan (method, route, status)
for (const route of routes) for (const status of ["202", "500"]) {
  db.add("http_requests_total", { job: "ingest-api", method: "POST", route, status },
    prom.gen.counter({ ...opts, seed: seed++, rate: status === "202" ? 20 : 0.4 }));
}
// Yomon: user_id label'i qo'shildi (200 foydalanuvchi, xolos)
for (const route of routes) for (const status of ["202", "500"]) for (const u of users) {
  db.add("http_requests_by_user_total", { job: "ingest-api", method: "POST", route, status, user_id: u },
    prom.gen.counter({ ...opts, seed: seed++, rate: 0.1 }));
}
prom.cardinality(db, 3).print();
```

```text
Jami qatorlar (head series): 1206

Top 3 metrika (qatorlar soni bo'yicha):
 metric                      | series
-----------------------------+--------
 http_requests_by_user_total | 1200
 http_requests_total         | 6

Top 3 label (turli qiymatlar soni bo'yicha):
 label   | values | series
---------+--------+--------
 user_id | 200    | 1200
 route   | 3      | 1206
 status  | 2      | 1206
```

Bitta label (`user_id`, atigi 200 qiymat) metrikani 6 qatordan 1200 qatorga o'tkazdi. `cardinality` jadvali sababni darhol ko'rsatadi: yuqori qatorda metrika, ikkinchi jadvalda eng ko'p qiymatli label. Real Prometheus'da shu ma'lumotni `/api/v1/status/tsdb` va UI'dagi TSDB Status sahifasi beradi. Production'da bu ro'yxatning tepasi "kim portlatdi" savoliga javob.

`prom.estimateSeries` ko'paytmani hisoblaydi. Quyida histogram uchun variantlarni solishtiramiz: xom varyant va tuzatilgan varyant. Xom varyantda `status` 8 xil kod, `pod` 30 ta, tuzatilganda status sinfi (5 ta) va `pod` yo'q.

```ops run
const variants = [
  { nom: "xom: method, route, status, pod", labels: { method: 5, route: 40, status: 8, pod: 30 } },
  { nom: "pod olib tashlandi", labels: { method: 5, route: 40, status: 8 } },
  { nom: "status sinfi (5)", labels: { method: 5, route: 40, status: 5 } },
  { nom: "faqat route va method", labels: { method: 5, route: 40 } },
];
ops.table(variants.map((v) => ({
  variant: v.nom,
  "series (11 bucket)": ops.prom.estimateSeries({ labels: v.labels, buckets: 11 }).series,
})));
console.log(String(ops.prom.estimateSeries({ metric: "http_request_duration_seconds", labels: { method: 5, route: 40, status: 8, pod: 30 }, buckets: 11 })));
```

```text
 variant                         | series (11 bucket)
---------------------------------+--------------------
 xom: method, route, status, pod | 672000
 pod olib tashlandi              | 22400
 status sinfi (5)                | 14000
 faqat route va method           | 2800
http_request_duration_seconds: method(5) x route(40) x status(8) x pod(30) x (11 bucket + Inf + sum + count = 14) = 672000
```

Ko'paytma xom varyantda 672 000 qatorni beradi. `pod` ni olib tashlash 30 marta kamaytiradi. Bu eng yomon holat: haqiqatda har route barcha method va status bilan uchramaydi. Lekin byudjetni yomon holat bo'yicha rejalashtirish xavfsizroq, chunki real ma'lumot yangi traffic bilan to'ldiriladi.

### Real: Node.js ilovasi va Prometheus 3.17.0

Endi real tizim. Ikkita kichik Node.js jarayoni `prom-client` 15.1.3 bilan bir xil traffic'ni hisoblaydi. Birinchisi faqat `route` shabloni bilan (`:3098`). Ikkinchisi qo'shimcha ravishda xom `path` va `user_id` (5000 foydalanuvchi, 400 qurilma) bilan (`:3099`). Prometheus 3.17.0 konteyneri (`l98-prom`) ikkalasini 5 soniyada bir scrape qiladi. Avval `/metrics` javobi:

```bash
for p in 3098 3099; do
  curl -s -o /dev/null -w "port $p: $(curl -s localhost:$p/metrics | grep -vc '^#') series, %{size_download} bayt, %{time_total} s\n" localhost:$p/metrics
done
```

```text
port 3098: 3 series, 346 bayt, 0.000668 s
port 3099: 10003 series, 995376 bayt, 0.022212 s
```

Bir xil traffic, lekin javob 346 baytdan 995 KB'ga o'sdi (deyarli 2900 marta) va 33 marta sekinlashdi. Har 5 soniyada bu hajm tarmoqdan o'tadi, ilovada satrlarga yig'iladi va Prometheus tomonidan parse qilinadi. Endi Prometheus ichida: TSDB status API eng katta metrika va label'larni beradi.

```bash
curl -s localhost:19098/api/v1/status/tsdb | jq -c '.data.seriesCountByMetricName[0:2], .data.labelValueCountByLabelName[0:3]'
```

```text
[{"name":"http_requests_bad_total","value":11398},{"name":"prometheus_http_requests_total","value":64}]
[{"name":"user_id","value":5000},{"name":"path","value":400},{"name":"__name__","value":336}]
```

`user_id` 5000 qiymat bilan birinchi. Bu metrika quyida ko'riladigan bir necha job'da ham scrape qilinadi, shuning uchun jami qatorlar 10 000 dan ko'p. Xotira ta'siri: ikkinchi Prometheus (`l98-prom2`) faqat yaxshi ilovani va o'zini scrape qiladi, ikkalasi bir vaqtda ishlayapti.

```bash
docker stats --no-stream --format '{{.Name}} {{.MemUsage}}' l98-prom l98-prom2
for P in 19098 19099; do curl -s localhost:$P/api/v1/query --data-urlencode 'query=prometheus_tsdb_head_series' | jq -c '.data.result[0].value[1]'; done
```

```text
l98-prom 91.82MiB / 15.71GiB
l98-prom2 42.35MiB / 15.71GiB
"12325"
"747"
```

Head series 16.5 baravar ko'p (12 325 va 747), konteyner xotirasi 2.2 baravar ko'p. Xotira Go runtime'ining asosiy hajmini ham o'z ichiga oladi, shuning uchun nisbat qatorlar nisbatidan kichik. Bu atigi bir necha daqiqa ma'lumot: har series uchun chunk to'lgan sari o'sadi va 10 000 qatorli bitta metrika bu eksperimentda. Real tizimda yuz minglab qatorlar GB'lab xotira beradi. Aniq baytlar versiya va ma'lumotga bog'liq: bu raqam faqat shu o'lchovga tegishli, umumiy qoida emas.

Endi himoya. `ingest-limit` job'iga `sample_limit: 1000` qo'yildi, target esa 10 002 ta namuna beradi:

```bash
curl -s localhost:19098/api/v1/targets | jq -r '.data.activeTargets[]|select(.labels.job=="ingest-limit")|[.labels.job,.health,.lastError]|@tsv'
curl -s localhost:19098/metrics | grep '^prometheus_target_scrapes_exceeded_sample_limit_total'
```

```text
ingest-limit	down	sample limit exceeded
prometheus_target_scrapes_exceeded_sample_limit_total 17
```

Target down: hujjat aytganidek qisman qabul qilish yo'q, butun scrape rad etiladi. Bu uchta narsani anglatadi. Birinchi, Prometheus himoyalangan: bitta ilova uni o'ldira olmaydi. Ikkinchi, o'sha ilovaning **barcha** metrikalari (shu jumladan to'g'ri kichik metrikalari) yo'qoladi va `up == 0` bo'ladi. Uchinchi, `sample_limit` ni faqat qiymati real maksimumdan 2-3 baravar yuqori qo'yib, `up == 0` va limit hisoblagichiga alert bilan birga ishlatish kerak (108-darsda alerting).

### `labeldrop` tuzog'i

Eng og'riqsiz tuyuladigan yechim: ilovani o'zgartirmasdan `user_id` ni scrape'dan keyin tashlab yuborish. `ingest-drop` job'i shunday sozlangan:

```yaml
- job_name: ingest-drop
  static_configs: [{ targets: ["localhost:3099"] }]
  metric_relabel_configs:
    - action: labeldrop
      regex: user_id
```

Natija:

```bash
q() { curl -s --data-urlencode "query=$1" localhost:19098/api/v1/query | jq -r '.data.result[]|.value[1]'; }
for j in ingest-bad ingest-drop; do
  echo "$j series=$(q "count({job=\"$j\",__name__=\"http_requests_bad_total\"})") rate=$(q "sum(rate(http_requests_bad_total{job=\"$j\"}[1m]))")"
done
```

```text
ingest-bad series=10000 rate=498.18181818181813
ingest-drop series=400 rate=14.545454545454545
```

Qatorlar 10 000 dan 400 ga tushdi, lekin umumiy so'rovlar tezligi 498/s dan 14.5/s ga. Sabab: `labeldrop` qiymatlarni qo'shmaydi. Har (`path`, `status`) uchun 25 ta series bitta label to'plamiga aylandi, ularning namunalari bir vaqtda keldi, Prometheus faqat bittasini yozdi va qolganini tashladi (real hisoblagich `prometheus_tsdb_duplicate_samples_total{type="float"}` bu eksperimentda 153 600 ga yetdi). Dashboard xatosiz ishlaydi, faqat raqamlar 34 baravar kam. Shuning uchun `labeldrop` faqat olib tashlanayotgan label bo'yicha qiymatlar takrorlanmasligi aniq bo'lganda ishlatiladi. Qiymatlarni qo'shish kerak bo'lsa, ilovada (`route` shabloniga o'tish) yoki recording rule bilan yig'ing (`sum without (user_id) (...)`).

### Real: k3s API server'ning `/metrics` chiqishi

Kubernetes'ning o'zi ham shu muammoning ko'zgusi. Shu muhitdagi k3s API server (bitta node, deyarli bo'sh klaster) o'z metrikalarini beradi:

```bash
export KUBECONFIG=/etc/rancher/k3s/k3s.yaml
kubectl get --raw /metrics > m.txt
grep -vc '^#' m.txt
grep -v '^#' m.txt | sed 's/[{ ].*//' | sort | uniq -c | sort -rn | head -4
grep -c '^apiserver_request_duration_seconds_count' m.txt
grep -v '^#' m.txt | grep -c '_bucket{'
```

```text
55791
   8760 apiserver_request_duration_seconds_bucket
   6792 etcd_request_duration_seconds_bucket
   6028 apiserver_request_sli_duration_seconds_bucket
   4416 apiserver_request_body_size_bytes_bucket
365
46593
```

Bitta bo'sh klasterning API server'i 55 791 ta qator beradi, ularning 46 593 tasi (83%) `_bucket`. `apiserver_request_duration_seconds` da 365 ta label kombinatsiyasi (`verb` 9, `resource` 81, `subresource` 17 qiymat va boshqalar) har biri 24 bucket bilan: 365 x 24 = 8760. Bu histogram ko'paytiruvchisining jonli ko'rinishi: bitta label kombinatsiyasi 26 ta qator. Klasterga yangi CRD yoki resurs turi qo'shilsa, `resource` qiymatlari ko'payadi va hamma API server histogram'lari birga o'sadi. Shuning uchun katta klasterlarda API server metrikalari ko'pincha `metric_relabel_configs` bilan qisqartiriladi.

### Mashq: label byudjeti

`series` va `dropUntilFits` funksiyalarini yozing. Starter yig'indi hisoblaydi va hech narsa olib tashlamaydi.

```ops run
type Labels = Record<string, number>;

// Eng yomon holatdagi qatorlar soni: qiymatlar sonlari ko'paytmasi; histogram bo'lsa x (buckets + 3).
function series(labels: Labels, buckets?: number): number {
  // TODO: yig'indi emas, ko'paytma
  return Object.values(labels).reduce((a, b) => a + b, 0);
}

// Byudjetga sig'guncha eng ko'p qiymatli label'ni olib tashlaydi. Olib tashlanganlar nomini qaytaradi.
function dropUntilFits(labels: Labels, budget: number, buckets?: number): string[] {
  // TODO
  return [];
}

const l = { method: 4, route: 12, status: 5, user_id: 5000 };
console.log("series:", series(l), "olib tashlanadi:", dropUntilFits(l, 1000));
```

```ops test
check("method 4 x route 12 = 48 qator", () => series({ method: 4, route: 12 }) === 48);
check("histogram: 10 qiymat x 2 qiymat x (11 bucket + 3)", () => series({ route: 10, method: 2 }, 11) === 280);
check("bo'sh label'lar bitta qator beradi", () => series({}) === 1);
check("estimateSeries bilan mos", () => {
  const labels = { a: 7, b: 3, c: 9 };
  return series(labels, 5) === ops.prom.estimateSeries({ labels, buckets: 5 }).series;
});
check("sig'sa hech narsa olib tashlanmaydi", () => dropUntilFits({ method: 4, route: 12 }, 100).length === 0);
check("user_id birinchi olib tashlanadi", () => {
  const r = dropUntilFits({ user_id: 5000, route: 12, status: 5, method: 4 }, 1000);
  return r.length === 1 && r[0] === "user_id";
});
check("bir nechta olib tashlash, teng qiymatlarda nom tartibida", () => {
  const r = dropUntilFits({ user_id: 5000, route: 12, status: 5, method: 4 }, 100);
  const r2 = dropUntilFits({ b: 10, a: 10, c: 2 }, 5);
  return r.join() === "user_id,route" && r2.join() === "a,b";
});
```

## Qachon qo'llamaslik kerak

- **Cardinality'dan qo'rqib hamma label'ni olib tashlamang.** `route`, `method` va `status` bo'lmagan metrika deyarli foydasiz: xato qaysi route'da ekanini aytib bo'lmaydi. Maqsad nolga tushirish emas, byudjetni oldindan bilish: qaysi metrikaga necha qator ajratilgan.
- **Hamma narsani metrikada ko'rishga urinmang.** "Eng sekin 10 qurilma" yoki "bu foydalanuvchining so'rovlari" savollari log, trace yoki analitik bazaga tegishli. Metrika "tizim umuman qanday"ga javob beradi. Bu ikki xil ma'lumot turining kuchli tomonlari (93-dars).
- **`sample_limit` ni birinchi chora qilmang.** U buzilgan target'ni butunlay o'chiradi. Bu kechqurun 3 da uyg'otadigan alert bo'lishi mumkin. Avval instrumentatsiyani tuzating, limitni oxirgi to'siq sifatida qo'ying.
- **`labeldrop` va `drop` ni ko'r-ko'rona ishlatmang.** Yuqorida ko'rilgan jim yo'qotishdan tashqari, `drop` dashboard'lar va alert qoidalari ishlatadigan series'larni ham o'chirishi mumkin. O'zgarishdan oldin shu metrikani ishlatayotgan hamma qoidani qidiring.
- **"Faqat 100 000 qator, xotira yetadi" deb xotirjam bo'lmang.** Qatorlar soni so'rovlar narxiga ham ta'sir qiladi: ko'p qatorga tegadigan selektor sekin. Bundan tashqari qatorlar soni odatda kutilgandan tez o'sadi, chunki yangi label qiymatlari bilan ko'paytma ishlaydi.

## Production'da

- **O'lchang.** `prometheus_tsdb_head_series` (jami faol qatorlar), `scrape_samples_scraped` va `scrape_samples_post_metric_relabeling` (har target uchun), `/api/v1/status/tsdb` (top metrikalar va label'lar). Eng sodda "kim portlatdi" so'rovi: `topk(10, count by (__name__) ({__name__=~".+"}))`. U og'ir, uni faqat tekshirish paytida ishga tushiring.
- **Signal.** Head series 24 soatda 20-30% dan ko'proq o'ssa, yoki bitta target `scrape_samples_scraped` qiymati oldingi haftadan 2 baravar oshsa, alert bering. Deploy'dan keyin o'sish ko'pincha yangi label qo'shilganini bildiradi.
- **Review qoidasi.** Kodga yangi metrika yoki label qo'shadigan har PR'da savol: label qiymatlari nimadan keladi va eng ko'pi bilan nechta? Javob "foydalanuvchi ID'si" bo'lsa, PR to'xtatiladi.
- **Instrumentatsiya.** Route shablonini ishlating, noma'lum yo'llarni bitta qiymatga yig'ing, xato matnini label qilmang (xato turi: `error_type="timeout"` kabi qisqa enum).
- **Limitlar.** Har job uchun `sample_limit` va `label_limit` ni haqiqiy qiymatdan 2-3 baravar yuqori qo'ying, `up == 0` bo'yicha alert bilan.
- **Tekshiruv ro'yxati.** Har metrika uchun: label'lar soni, har label qiymatlari chegarasi, histogram bucket soni, `pod` kabi churn qiladigan label'ning kerakligi.

## Xulosa

- Time series metrika nomi va label to'plami bilan aniqlanadi: label qiymati o'zgarsa yangi series bo'ladi, cardinality esa label qiymatlari sonlarining ko'paytmasi.
- Narx har series uchun to'lanadi: xotira, scrape hajmi, indeks va so'rovlar. Real o'lchovda bitta `user_id` bilan `/metrics` 346 baytdan 995 KB'ga o'sdi.
- Histogram har kombinatsiyaga `bucket + 3` qator qo'shadi. K3s API server'ning 55 791 qatoridan 83% bucket.
- Himoya qatlamli: instrumentatsiyada route shabloni, scrape'da `sample_limit` va `label_limit` (oshsa butun scrape rad etiladi), `metric_relabel_configs`, `head_series` ustidan monitoring.
- `labeldrop` qiymatlarni yig'maydi: to'qnashgan series'lardan faqat bittasi qoladi va rate jimgina kamayadi. Aggregatsiya kerak bo'lsa recording rule ishlating.
- Per-user va per-request tafsilot log va trace'ga tegishli; metrikada faqat oldindan sanalgan to'plamdagi label'lar.
