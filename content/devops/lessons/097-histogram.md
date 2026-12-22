---
n: 97
slug: histogram
title: "Histogram va percentile: histogram_quantile va uning xatoligi"
summary: "Histogram'dan percentile qanday olinadi: histogram_quantile'ning rank va bucket ichidagi chiziqli interpolyatsiya algoritmi, chegara holatlari (+Inf bucket, nolga teng chegara, NaN) real Prometheus 3.17 bilan promtool test rules orqali tekshirilgan. Bucket layout xatosi: eng yomon holat, kvantil chegara bilan tasodifiy mos kelishi, lognormal ma'lumotda to'rt xil layout. rate va sum by (le) nega shart, le yo'qolsa nima bo'ladi, SLI'ni bucket chegarasida aniq hisoblash, native histogram va NHCB. Real Node.js ilovasida 21 ms konstanta kechikish p99 = 49.6 ms beradi. Mashqda histogram_quantile'ni noldan yozasiz."
duration: 85
sources:
  - id: prom-histograms
    note: "Histogram va summary: bucket'lar, kvantil hisobi, aggregatsiya, bucket tanlash, xato chegarasi"
  - id: promql-functions
    note: "histogram_quantile: rank, interpolyatsiya, +Inf bucket, NaN holatlari; rate va sum bilan birga ishlatish"
  - id: prom-native-histograms
    note: "Native histogram spetsifikatsiyasi: schema, eksponensial bucket'lar, NHCB, bucket ichida interpolyatsiya va uning xatosi"
quiz:
  - q: "Servis har so'rovga bir xil 21 ms sarflaydi. Bucket'lar 0.01 va 0.05 (undan keyin 0.1 ...). Hamma so'rov (0.01, 0.05] bucket'da. histogram_quantile(0.99, ...) nechani ko'rsatadi va nega?"
    options:
      - "0.021: histogram kuzatuvlarning haqiqiy qiymatini saqlab, aniq kvantil beradi"
      - "0.0496: bucket ichida tekis taqsimot faraz qilinib, 0.01 + 0.04 x 0.99 olinadi"
      - "0.05: kvantil tushgan bucket'ning yuqori chegarasi interpolyatsiyasiz qaytariladi"
      - "NaN: kuzatuvlar bitta bucket'da bo'lsa, kvantilni interpolyatsiya qilib bo'lmaydi"
    answer: 1
    explain: "Algoritm bucket ichida kuzatuvlar tekis taqsimlangan deb hisoblaydi: p99 bucket kengligining 99 foizida joylashadi. Haqiqiy qiymat hamma so'rovda 21 ms, shuning uchun baho 2.4 baravar katta. Xato bucket kengligi (0.04) bilan chegaralangan. Bu real Prometheus 3.17 va laboratoriyada bir xil chiqdi."
  - q: "4 pod, p99: 0.2, 0.3, 0.25 va 2.0 soniya. Umumiy p99 uchun eng to'g'ri usul?"
    options:
      - "To'rtta p99'ning o'rtachasi (0.69): u pod'lar orasidagi farqni tenglashtiradi"
      - "Eng kattasi (2.0): umumiy p99 doim eng yomon pod'ning p99'iga teng bo'ladi"
      - "Median (0.275): u bitta sekin pod'ning chetga chiqqan qiymatini hisobdan chiqaradi"
      - "`sum by (le)` bilan bucket'larni qo'shib, keyin `histogram_quantile` olish"
    answer: 3
    explain: "Bucket sonlari qo'shiladi, percentile'lar emas. O'rtacha va median pod'larning trafik hajmini hisobga olmaydi: kam so'rovli sekin pod ko'p so'rovli tez pod bilan teng vaznga ega bo'lib qoladi. Eng kattasini olish ham noto'g'ri: 2.0 bitta pod'ning dumi, butun taqsimotniki emas."
  - q: "histogram_quantile(0.99, sum by (route) (rate(x_bucket[5m]))) bo'sh natija beradi, ogohlantirish: bucket label \"le\" is missing. Nima qilish kerak?"
    options:
      - "`sum by (le, route)` yozish: `le` label'i yig'indida ham saqlanishi kerak"
      - "`rate` oynasini kattalashtirish: tor oynada `le` label'i yo'qolib qoladi"
      - "Ilovada bucket'larni qayta e'lon qilish: ularga `le` label'i berilmagan"
      - "`histogram_quantile`ni `quantile_over_time` funksiyasiga almashtirish"
    answer: 0
    explain: "histogram_quantile har bir bucket chegarasini le label'idan oladi. by (route) le ni olib tashlaydi, natijada chegaralar yo'qoladi va natija bo'sh. to'g'ri shakl: sum by (le, route). Oyna va bucket e'loni bunga aloqasi yo'q."
  - q: "SLO: 95% so'rov 300 ms dan tez. Bucket'lar: 0.1, 0.25, 0.5, 1. Eng ishonchli SLI qanday olinadi?"
    options:
      - "`histogram_quantile(0.95, ...)` natijasini 0.3 bilan solishtirib borish"
      - "`le=\"0.25\"` bucket ulushini olib, uni 300 ms natijasi deb qabul qilish"
      - "0.3 chegarali bucket qo'shib, `rate`ini `rate(x_count)`ga bo'lish"
      - "`x_sum / x_count` o'rtachasini hisoblab, uni 0.3 bilan solishtirib borish"
    answer: 2
    explain: "SLO chegarasi bucket chegarasi bo'lsa, ulush aniq (interpolyatsiyasiz). Laboratoriyada 0.3 uchun faqat 0.891 (250 ms) va 0.990 (500 ms) oralig'i bor, haqiqat 0.936. p95 ni 0.3 bilan solishtirish baho xatosini oladi, o'rtacha esa dumni ko'rsatmaydi."
  - q: "Grafana'da p99 hamisha 5.0 ko'rsatadi, tekis chiziq. Bucket'lar 0.1 dan 5 gacha. Mijozlar 20 soniya kutayotganini aytadi. Sabab?"
    options:
      - "Prometheus 5 soniyadan uzoq davom etgan so'rov kuzatuvlarini tashlab yuboradi"
      - "Kuzatuvlarning ko'pi `+Inf`da: eng katta chekli chegara qaytadi, bucket qo'shish kerak"
      - "`scrape_timeout` 5 soniya qilib qo'yilgan va undan uzun kechikishlar kesib tashlanadi"
      - "`histogram_quantile` 5 soniyagacha hisoblaydi, sekinroq qiymatga summary kerak"
    answer: 1
    explain: "+Inf bucket'ga tushgan kuzatuvlar uchun yuqori chegara noma'lum, shuning uchun Prometheus eng katta chekli chegarani beradi. Laboratoriyada haqiqiy kechikish 7 va 60 soniya bo'lsa ham baho 5. Scrape timeout bunga aloqasi yo'q: u scrape'ni cheklaydi, kuzatuvlarni emas."
  - q: "Dashboard'da o'rtacha kechikish rate(x_sum[5m]) / rate(x_count[5m]) = 0.021 s, lekin p50 = 0.03 s. Qaysi gap to'g'ri?"
    options:
      - "O'rtacha noto'g'ri hisoblangan: `_sum / _count` bucket'lardagi taqsimotni ko'rmaydi"
      - "p50 o'rtachadan katta bo'lishi mumkin emas, demak ilovada histogram xato yozilgan"
      - "Ikkalasi ham to'g'ri hisoblangan: farq p50'ning bucket interpolyatsiyasi xatosidan"
      - "`_count` bucket'lardan farq qilyapti, shuning uchun o'rtacha kichik chiqib qolgan"
    answer: 2
    explain: "_sum va _count aniq yig'indilar, ularning nisbati xatosiz o'rtacha. Percentile esa bucket'larga bog'liq baho: hamma kuzatuv bitta bucket'da bo'lsa, p50 bucket o'rtasiga tushadi. Real Prometheus'da 21 ms konstanta uchun o'rtacha 0.0206, p50 0.03 chiqdi."
task:
  title: "histogram_quantile: rank, interpolyatsiya va chegara holatlari"
  prompt: |
    `quantileFromBuckets(q, buckets)` funksiyasini yozing: kumulyativ bucket'lar (`{ le, count }`, oxirgisi `le = Infinity`) ro'yxatidan klassik histogram uchun `histogram_quantile` natijasini qaytaradi.

    Qoidalar:

    - `q < 0` bo'lsa `-Infinity`, `q > 1` bo'lsa `Infinity`.
    - 2 tadan kam bucket, oxirgi `le` cheksiz bo'lmasa yoki umumiy son 0 bo'lsa: `NaN`.
    - `rank = q x umumiy son` (umumiy son `+Inf` bucket'ning `count` i). `+Inf` bucket'ni hisobga olmay, `count >= rank` bo'lgan birinchi bucket'ni toping.
    - Hech bir chekli bucket mos kelmasa (rank `+Inf` bucket'da), eng katta chekli `le` qaytariladi.
    - Mos bucket birinchi bo'lsa va uning `le` i 0 yoki manfiy bo'lsa, shu `le` qaytariladi (interpolyatsiya yo'q).
    - Aks holda: pastki chegara = oldingi bucket'ning `le` i (birinchi bucket uchun 0), bucket ichidagi son va rank oldingi bucket'ning kumulyativ sonini ayirib hisoblanadi, natija `pastki + (yuqori - pastki) x (rank / son)`.

    Testlar funksiyangizni `ops.prom.query` ning `histogram_quantile` bilan 40 ta tasodifiy histogram bo'yicha solishtiradi. Starter faqat rank tushgan bucket'ning yuqori chegarasini qaytaradi.
  lang: ts
  starter: |
    // Kumulyativ bucket: le (yuqori chegara) va count (le dan kichik yoki teng kuzatuvlar soni).
    // Oxirgi bucket doim le = Infinity (+Inf).
    type Bucket = { le: number; count: number };

    function quantileFromBuckets(q: number, buckets: Bucket[]): number {
      if (q < 0) return -Infinity;
      if (q > 1) return Infinity;
      if (buckets.length < 2 || buckets[buckets.length - 1].le !== Infinity) return NaN;
      const total = buckets[buckets.length - 1].count;
      if (total === 0) return NaN;
      const rank = q * total;
      // TODO: rank tushgan bucket ichida chiziqli interpolyatsiya qiling.
      // TODO: +Inf bucket va eng past chegarasi nol yoki manfiy bo'lgan bucket'ni alohida ko'ring.
      for (const b of buckets) if (b.count >= rank) return b.le; // hozir: interpolyatsiyasiz, bucket yuqori chegarasi
      return NaN;
    }

    const lat: Bucket[] = [
      { le: 0.05, count: 20 }, { le: 0.1, count: 60 }, { le: 0.25, count: 90 },
      { le: 0.5, count: 98 }, { le: 1, count: 100 }, { le: Infinity, count: 100 },
    ];
    console.log(quantileFromBuckets(0.8, lat));
  solution: |
    // Kumulyativ bucket: le (yuqori chegara) va count (le dan kichik yoki teng kuzatuvlar soni).
    // Oxirgi bucket doim le = Infinity (+Inf).
    type Bucket = { le: number; count: number };

    function quantileFromBuckets(q: number, buckets: Bucket[]): number {
      if (q < 0) return -Infinity;
      if (q > 1) return Infinity;
      const n = buckets.length;
      if (n < 2 || buckets[n - 1].le !== Infinity) return NaN;
      const total = buckets[n - 1].count;
      if (total === 0) return NaN;
      const rank = q * total;
      // rank tushgan birinchi bucket; +Inf bucket'ni qidiruvga kiritmaymiz.
      let b = 0;
      while (b < n - 1 && buckets[b].count < rank) b++;
      // Kuzatuv +Inf bucket'da: eng katta chekli chegara qaytariladi.
      if (b === n - 1) return buckets[n - 2].le;
      // Eng past bucket'ning chegarasi nol yoki manfiy: interpolyatsiya qilinmaydi.
      if (b === 0 && buckets[0].le <= 0) return buckets[0].le;
      let start = 0;
      let end = buckets[b].le;
      let count = buckets[b].count;
      let r = rank;
      if (b > 0) {
        start = buckets[b - 1].le;
        count -= buckets[b - 1].count;
        r -= buckets[b - 1].count;
      }
      // Bucket ichida kuzatuvlar tekis taqsimlangan deb faraz qilinadi.
      return start + (end - start) * (r / count);
    }

    const lat: Bucket[] = [
      { le: 0.05, count: 20 }, { le: 0.1, count: 60 }, { le: 0.25, count: 90 },
      { le: 0.5, count: 98 }, { le: 1, count: 100 }, { le: Infinity, count: 100 },
    ];
    console.log(quantileFromBuckets(0.8, lat));
  solutionNotes: |
    - Qidiruv `+Inf` bucket'ni chiqarib tashlaydi: u yuqori chegarasi cheksiz, interpolyatsiya qilib bo'lmaydi. Rank shu bucket'ga tushsa, javob eng katta chekli chegara, Prometheus ham shunday qiladi.
    - Bucket kumulyativ: bucket ichidagi son `count - oldingi.count`, rank ham shuncha kamayadi. Birinchi bucket uchun pastki chegara 0 va oldingi son 0.
    - Eng past chegara <= 0 holati hujjatdagi chegara qoidasi: bunday bucket'ning pastki chegarasi noma'lum, shuning uchun interpolyatsiya o'rniga chegaraning o'zi qaytariladi.
    - Natija faqat `q` ga, ko'proq esa bucket chegaralariga bog'liq: bir xil ma'lumot ikki xil layout'da ikki xil percentile beradi.
    - Real Prometheus native histogram'larda bucket ichida chiziqli emas, eksponensial interpolyatsiya qiladi; bu mashq faqat klassik histogram uchun.
  checklist:
    - "rank = q x umumiy son, +Inf bucket qidiruvga kirmaydi"
    - "Birinchi mos bucket ichida chiziqli interpolyatsiya, kumulyativ sonlarni ayirib"
    - "Rank +Inf bucket'da: eng katta chekli chegara; eng past chegara <= 0: chegaraning o'zi"
    - "q < 0, q > 1, bo'sh yoki +Inf'siz histogram: -Infinity, Infinity, NaN"
---

## Muammo

Real tajribadan boshlaymiz. `/v1/points` endpoint'i har so'rovga bir xil 20 millisekund sarflaydi (ilova `sleep(20)` qiladi), o'rtacha kechikish `rate(_sum) / rate(_count)` bo'yicha 0.0206 soniya. Dashboard'dagi p99 esa 0.0496 soniya: haqiqatdan 2.4 baravar katta. `/v1/report` har so'rovga 700 ms oladi, p50 esa 0.75, p99 0.995 ko'rsatadi: yana yuqori. Hech qayerda xato yo'q: Prometheus to'g'ri ishlayapti, histogram aynan shunday ishlaydi.

Bu darsning savollari: histogram'dan `histogram_quantile` percentile'ni qanday chiqaradi, nega natija aniq qiymat emas, faqat bucket'larga bog'liq **baho**, xatoning chegarasi nima, bucket'larni qanday tanlash kerak, nega p99 ni pod'lar bo'yicha o'rtachalab bo'lmaydi, va `histogram_quantile` ichiga `rate` bilan `sum by (le)` nega har doim kirishi kerak. 94-darsda histogram'ning tuzilishini ko'rdik (kumulyativ `_bucket{le}`, `_sum`, `_count`); 96-darsda `rate` va aggregatsiyani. Bu dars ikkalasini birlashtiradi.

## Asosiy g'oya

### Percentile va histogram

p99 (99-**percentile**) deganda: kuzatuvlarning 99 foizi shu qiymatdan kichik yoki teng. SLO'lar odatda o'rtacha emas, percentile bilan yoziladi, chunki o'rtacha sekin so'rovlarni yashiradi: 1000 so'rovning 20 tasi 5 soniya, qolgani 50 ms bo'lsa, o'rtacha 149 ms, lekin p99 5 soniya.

Histogram har kuzatuvni saqlamaydi, faqat har bucket uchun sanoqni: `_bucket{le="0.25"}` kechikishi 0.25 soniyadan kichik yoki teng so'rovlar soni (kumulyativ). Shuning uchun aniq p99 yo'q, faqat undan baho: `histogram_quantile(0.99, ...)`.

### histogram_quantile qanday ishlaydi

Algoritm to'rt qadam:

1. `rank = q x umumiy_son`. Umumiy son: `+Inf` bucket'ning qiymati (u `_count` ga teng).
2. `rank` ga birinchi marta yetgan bucket'ni toping: `count >= rank`. Bu bucket `(pastki chegara, yuqori chegara]` oralig'ini qamraydi.
3. Bucket ichida kuzatuvlar **tekis** taqsimlangan deb faraz qilinadi.
4. `kvantil = pastki + (yuqori - pastki) x (rank - oldingi_son) / bucket_ichidagi_son`.

Hamma baho aynan shu farazga tayanadi. Prometheus hujjati mashhur misol keltiradi: endpoint deyarli hamma so'rovga 110 ms da javob beradi, bucket chegaralari 100 ms va 200 ms. Median 150 ms, p90 190 ms deb baholanadi, garchi haqiqat 110 ms bo'lsa. Eng yomon holatda xato bitta bucket'ning to'liq kengligiga teng.

### O'rtacha aniq, percentile esa bucket'ga bog'liq baho

`_sum` va `_count` aniq: `rate(x_sum[5m]) / rate(x_count[5m])` o'rtacha kechikishni xatosiz beradi. Percentile esa bucket'larga bog'liq baho. Dars boshidagi misolda `/v1/points` ning hamma 2786 so'rovi `(0.01, 0.05]` bucket'ga tushgan: p99 = `0.01 + 0.04 x 0.99 = 0.0496`. Bucket kengligi 0.04, shuning uchun xato shu tartibda bo'lishi mumkin.

### Native histogram

**Native histogram** (yangi tur) bucket'larni avtomatik eksponensial sxema bilan hosil qiladi: schema `n` uchun qo'shni chegaralar `2^(2^-n)` baravar farq qiladi (schema 0 da 2 baravar, schema 3 da 1.0905 baravar). Bitta qator (bitta histogram namunasi) hamma bucket'larni olib yuradi, `le` label'i va chegaralarni oldindan tanlash kerak emas. Prometheus 3.8 dan stable, lekin scrape qilish `scrape_native_histograms` bilan alohida yoqiladi: real Prometheus 3.17 default konfiguratsiyasida `false`. Shu darsdagi Node.js ilovasi (prom-client) klassik format beradi. Classic histogram'dan o'tishda `convert_classic_histograms_to_nhcb` sozlamasi classic bucket'larni custom-bucket native histogram (NHCB) ga aylantiradi. Quyidagi hamma narsa classic histogram haqida: ular hali hamma joyda.

## Chuqurroq: chegara holatlari, xato va bucket tanlash

### Chegara holatlari

Algoritmning chetki holatlari real Prometheus 3.17 da `promtool test rules` bilan tekshirildi va laboratoriya bilan bir xil:

- Kuzatuv `+Inf` bucket'ga tushsa (eng katta chekli chegaradan katta), natija **eng katta chekli chegara**. `le="5"` eng katta bo'lsa, 7 soniyalik va 60 soniyalik so'rovlar ikkalasi ham `5` ko'rsatadi. Grafikda p99 "tekis chiziq" bo'lib qolsa, shu belgi.
- Eng past bucket'ning chegarasi nol yoki manfiy bo'lsa, rank shu bucket'ga tushganda natija bucket chegarasining o'zi (interpolyatsiya yo'q).
- Eng past bucket'ning chegarasi musbat bo'lsa, pastki chegara 0 deb olinadi.
- `+Inf` bucket yo'q yoki 2 tadan kam bucket: `NaN`.
- `q < 0`: `-Inf`, `q > 1`: `+Inf`.
- Bo'sh histogram (hamma son 0): `NaN`.

```yaml
evaluation_interval: 15s
tests:
  - interval: 15s
    input_series:
      - series: 'b{le="0.05"}'
        values: '20x4'
      # ... 0.1:60, 0.25:90, 0.5:98, 1:100, +Inf:100
    promql_expr_test:
      - expr: 'histogram_quantile(0.8, b)'
        eval_time: 30s
        exp_samples:
          - labels: '{}'
            value: 0.2
```

```text
$ promtool test rules t2.yml
Processing test file: t2.yml
  SUCCESS
```

`+Inf` bucket'siz holatni `exp_samples` da `NaN` bilan solishtirib bo'lmaydi (NaN o'ziga teng emas), lekin real javob NaN: `exp: {} NaN`, `got: {} NaN`.

### Xato nimaga bog'liq

Xato bucket kengligiga va rank bucket ichida qayerda tushishiga bog'liq. Uch qoida:

1. **Kvantil tushgan bucket tor bo'lsin.** Xato shu bucket kengligi bilan chegaralanadi. SLO chegarasi (masalan 300 ms) atrofida zich chegaralar kerak.
2. **Kvantil chegaraga to'g'ri kelsa, baho aniq.** Chegara aynan kvantil qiymatiga yaqin bo'lsa, xato kichik. Bu tasodif: kvantil boshqa joyga o'tishi bilan xato oshadi. Laboratoriyada "keng" layout p99 uchun 1% xato beradi (chunki 0.5 chegara 0.496 ga yaqin), lekin p90 uchun 70%.
3. **Eng katta chekli chegara kuzatuvlarning deyarli hammasidan katta bo'lsin.** Ular `+Inf` ga tushsa, hamma yuqori percentile bir xil sonni ko'rsatadi.

### Bucket tanlash

- SLO chegarasini bucket qiling: "95% so'rov 300 ms dan tez" bo'lsa, `0.3` chegarasi bo'lsin. Shunda SLI aniq hisoblanadi (pastda).
- Eksponensial oraliq (har bucket oldingisidan 1.5-2 baravar katta) nisbiy xatoni bir xil saqlaydi, chunki kechikish taqsimoti odatda o'ng dumli (lognormal).
- Bucket'lar soni narx: har bucket alohida vaqt qatori. 10 bucket x 20 route x 30 pod = 6000 qator, bitta metrika uchun. Label kombinatsiyalari ko'p bo'lsa, bucket sonini kamaytiring (98-dars, cardinality).
- Default bucket'lar (`0.005 ... 10`) umumiy maqsadli: o'z servisingizning haqiqiy kechikishiga moslang. Kuzatuv ularning deyarli hammasi 1-2 bucket'ga tushsa, bucket'lar yaroqsiz.
- Bucket chegaralarini keyin o'zgartirish mumkin, lekin eski va yangi qatorlar bir vaqtda mavjud bo'lsa (deploy paytida), `sum by (le)` aralash bucket to'plamlarini qo'shadi va natija buziladi. Chegaralarni o'zgartirishni alohida reliz sifatida va oynani kutib rejalang.

### Aggregatsiya: rate, sum by (le) va quantile

Qoida: `histogram_quantile(q, sum by (le, ...) (rate(x_bucket[5m])))`.

- **`rate`**: kumulyativ bucket'lar jarayon boshlanganidan beri sanaydi. `rate` bo'lmasa, kvantil butun umr bo'yicha, ya'ni so'nggi regressiya yo'qoladi.
- **`sum by (le)`**: pod'lar bucket'larini qo'shadi, chunki bucket sonlari qo'shiladi, percentile'lar emas. Pod'lar p99'ini o'rtachalash noto'g'ri (94-darsda ko'rdik): sekin, kam trafikli pod bilan tez, ko'p trafikli pod teng vaznga ega bo'lib qoladi.
- **`le` label'i qolsin**: `sum by (route)` `le` ni olib tashlaydi va `histogram_quantile` hech narsa qaytara olmaydi. Real Prometheus 3.17 javobi: `result: []` va `PromQL warning: bucket label "le" is missing or has a malformed value of ""`.
- Prometheus 3.x klassik histogram'ning `le="1"` label'ini `le="1.0"` ko'rinishiga keltiradi (real serverda ko'rdim). Laboratoriya buni qilmaydi; bu faqat ko'rinish, hisobga ta'siri yo'q.

### SLI: chegarada aniq hisob

Agar SLO chegarasi bucket chegarasi bo'lsa, ulushni **interpolyatsiyasiz** aniq hisoblash mumkin: `rate(x_bucket{le="0.3"}[5m]) / rate(x_count[5m])`. Chegara bucket chegarasiga to'g'ri kelmasa, aniq javob yo'q: faqat qo'shni chegaralar orasidagi oraliq (pastda).

## Misol: histogram laboratoriyada

### Qo'lda interpolyatsiya

Yuz so'rov: 20 tasi 50 ms gacha, 60 tasi 100 ms gacha va hokazo. `q = 0.8` uchun rank 80, u `(0.1, 0.25]` bucket'da (60 dan 90 gacha):

```ops run
const { prom } = ops;
// Kumulyativ bucket'lar: le chegarasi va undan kichik yoki teng so'rovlar soni
const db = new prom.TSDB().load(`load 15s
  lat_bucket{le="0.05"} 20x4
  lat_bucket{le="0.1"} 60x4
  lat_bucket{le="0.25"} 90x4
  lat_bucket{le="0.5"} 98x4
  lat_bucket{le="1"} 100x4
  lat_bucket{le="+Inf"} 100x4`);
const q = (e: string) => { const r = (prom.query(db, e, 30) as any).result; return r.length ? Number(r[0].value[1]) : "(bo'sh)"; };

// q=0.8: 100 ta so'rovning 80-chisi qaysi bucket'da?
const total = 100, rank = 0.8 * total;
console.log("rank =", rank, "(0.1, 0.25] bucket'da: 60 dan 90 gacha, ya'ni 30 ta so'rov");
const lower = 0.1, upper = 0.25, below = 60, inBucket = 90 - 60;
const frac = (rank - below) / inBucket;
console.log("bucket ichidagi o'rin:", +frac.toFixed(4), "=> kvantil:", +(lower + (upper - lower) * frac).toFixed(4));
ops.table([0.5, 0.8, 0.95, 0.99].map((p) => ({ kvantil: p, "histogram_quantile": +Number(q(`histogram_quantile(${p}, lat_bucket)`)).toFixed(4) })));
```

```text
rank = 80 (0.1, 0.25] bucket'da: 60 dan 90 gacha, ya'ni 30 ta so'rov
bucket ichidagi o'rin: 0.6667 => kvantil: 0.2
 kvantil | histogram_quantile
---------+--------------------
 0.5     | 0.0875
 0.8     | 0.2
 0.95    | 0.4063
 0.99    | 0.75
```

Qo'lda hisob (`0.1 + 0.15 x 20/30 = 0.2`) va `histogram_quantile` bir xil. p50 `0.0875`: rank 50, `(0.05, 0.1]` bucket (20 dan 60 gacha), `0.05 + 0.05 x 30/40`.

### Chegara holatlari laboratoriyada

```ops run
const { prom } = ops;
const db = new prom.TSDB().load(`load 15s
  lat_bucket{le="0.05"} 20x4
  lat_bucket{le="0.1"} 60x4
  lat_bucket{le="0.25"} 90x4
  lat_bucket{le="0.5"} 98x4
  lat_bucket{le="1"} 100x4
  lat_bucket{le="+Inf"} 100x4
  hammasi_tepada_bucket{le="1"} 0x4
  hammasi_tepada_bucket{le="2"} 0x4
  hammasi_tepada_bucket{le="+Inf"} 10x4
  nolli_bucket{le="0"} 5x4
  nolli_bucket{le="1"} 10x4
  nolli_bucket{le="+Inf"} 10x4
  infsiz_bucket{le="1"} 10x4
  infsiz_bucket{le="2"} 10x4`);
const q = (e: string) => { const r = (prom.query(db, e, 30) as any).result; return r.length ? String(r[0].value[1]) : "(bo'sh)"; };
ops.table([
  { holat: "hamma so'rov +Inf bucket'da (p50)", ifoda: "histogram_quantile(0.5, hammasi_tepada_bucket)" },
  { holat: "eng past chegara 0, rank shu bucket'da (p50)", ifoda: "histogram_quantile(0.5, nolli_bucket)" },
  { holat: "eng past chegara 0, yuqoriroq rank (p90)", ifoda: "histogram_quantile(0.9, nolli_bucket)" },
  { holat: "+Inf bucket yo'q (p50)", ifoda: "histogram_quantile(0.5, infsiz_bucket)" },
  { holat: "q > 1", ifoda: "histogram_quantile(1.5, lat_bucket)" },
  { holat: "q < 0", ifoda: "histogram_quantile(-1, lat_bucket)" },
].map((r) => ({ holat: r.holat, ifoda: r.ifoda, natija: q(r.ifoda) })));
```

```text
 holat                                        | ifoda                                          | natija
----------------------------------------------+------------------------------------------------+-----------
 hamma so'rov +Inf bucket'da (p50)            | histogram_quantile(0.5, hammasi_tepada_bucket) | 2
 eng past chegara 0, rank shu bucket'da (p50) | histogram_quantile(0.5, nolli_bucket)          | 0
 eng past chegara 0, yuqoriroq rank (p90)     | histogram_quantile(0.9, nolli_bucket)          | 0.8
 +Inf bucket yo'q (p50)                       | histogram_quantile(0.5, infsiz_bucket)         | NaN
 q > 1                                        | histogram_quantile(1.5, lat_bucket)            | Infinity
 q < 0                                        | histogram_quantile(-1, lat_bucket)             | -Infinity
```

Hammasi yuqoridagi `promtool` natijalariga mos (laboratoriya `Infinity` deb yozadi, Prometheus `+Inf`).

### Bucket layout va xato

20000 ta lognormal kechikish (mediana 120 ms). Bir xil ma'lumotni to'rt xil bucket to'plamiga solamiz va natijani haqiqiy percentile bilan solishtiramiz (qavsda nisbiy xato).

```ops run
const { prom } = ops;
// 20000 ta so'rov kechikishi: lognormal (mediana 120 ms, sigma 0.6)
const rnd = ops.prng(7);
const normal = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
const data: number[] = Array.from({ length: 20000 }, () => 0.12 * Math.exp(0.6 * normal()));
// default: prom-client'ning standart bucket'lari; keng: 4 ta bucket; zich: 0.05 qadam; 1.5x: har bucket oldingisidan 1.5 baravar katta
const layouts: Record<string, number[]> = {
  "default": [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
  "keng": [0.1, 0.5, 1, 5],
  "zich": [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 1],
  "1.5x": Array.from({ length: 12 }, (_, i) => +(0.01 * 1.5 ** i).toFixed(4)),
};
const reg = prom.registry();
const hs: Record<string, any> = {};
let k = 0;
for (const [name, buckets] of Object.entries(layouts)) {
  const h = new prom.Histogram({ name: `lat${k++}`, help: name, buckets, registers: [reg] });
  for (const v of data) h.observe(v);
  hs[name] = `lat${k - 1}`;
}
const db = prom.scrape({ targets: [{ job: "x", instance: "i", app: reg }], end: 0 });
const est = (metric: string, p: number) => Number((prom.query(db, `histogram_quantile(${p}, ${metric}_bucket)`, 0) as any).result[0].value[1]);
const rows = [0.5, 0.9, 0.99].map((p) => ({ p, haqiqiy: prom.quantileOf(data, p) }));
ops.table(rows.map((r) => {
  const row: Record<string, string | number> = { kvantil: r.p, haqiqiy: +r.haqiqiy.toFixed(3) };
  for (const name of Object.keys(layouts)) {
    const e = est(hs[name], r.p);
    row[name] = `${e.toFixed(3)} (${(((e - r.haqiqiy) / r.haqiqiy) * 100).toFixed(0)}%)`;
  }
  return row;
}));
```

```text
 kvantil | haqiqiy | default     | keng        | zich       | 1.5x
---------+---------+-------------+-------------+------------+------------
 0.5     | 0.118   | 0.133 (13%) | 0.174 (47%) | 0.121 (3%) | 0.119 (1%)
 0.9     | 0.258   | 0.273 (6%)  | 0.440 (70%) | 0.260 (1%) | 0.259 (0%)
 0.99    | 0.496   | 0.499 (1%)  | 0.500 (1%)  | 0.497 (0%) | 0.532 (7%)
```

"zich" layout (SLO atrofida 0.05 qadam) hamma percentile'da 3% yoki undan kam xato. "keng" p90 uchun 70% xato: 0.1 va 0.5 oralig'idagi hamma narsa bitta bucket'ga tushadi. Uning p99 si 1% xato bergani tasodif: haqiqiy p99 (0.496) bucket chegarasi 0.5 ga yaqin tushdi. Bu qiymatga ishonib bo'lmaydi. "1.5x" eksponensial layout p50 va p90 da deyarli aniq, p99 da 7%: u yerda bucket eng keng.

### Eng yomon holat

Hamma so'rov bir xil kechikish olsin. Haqiqiy qiymat 0.26 dan 0.49 gacha o'zgaradi, hamma narsa `(0.25, 0.5]` bucket'da. Va yana 5 soniyadan katta kuzatuvlar:

```ops run
const { prom } = ops;
const buckets = [0.1, 0.25, 0.5, 1, 5];
function estimate(v: number, p: number): number {
  const reg = prom.registry();
  const h = new prom.Histogram({ name: "x", help: "x", buckets, registers: [reg] });
  for (let i = 0; i < 1000; i++) h.observe(v); // hamma so'rov bir xil kechikish
  const db = prom.scrape({ targets: [{ job: "x", instance: "i", app: reg }], end: 0 });
  return Number((prom.query(db, `histogram_quantile(${p}, x_bucket)`, 0) as any).result[0].value[1]);
}
ops.table([0.26, 0.3, 0.4, 0.49, 7, 60].map((v) => ({ "haqiqiy kechikish": v, "p50 baho": +estimate(v, 0.5).toFixed(4), "p99 baho": +estimate(v, 0.99).toFixed(4) })));
```

```text
 haqiqiy kechikish | p50 baho | p99 baho
-------------------+----------+----------
 0.26              | 0.375    | 0.4975
 0.3               | 0.375    | 0.4975
 0.4               | 0.375    | 0.4975
 0.49              | 0.375    | 0.4975
 7                 | 5        | 5
 60                | 5        | 5
```

Haqiqiy kechikish 0.26 dan 0.49 gacha o'zgarsa ham, baho o'zgarmaydi (p50 = 0.375, bucket o'rtasi): dashboard'da hech narsa ko'rinmaydi. Kuzatuvlar 5 dan oshgach, haqiqiy qiymat 7 yoki 60 bo'lishidan qat'i nazar, p50 va p99 ikkalasi 5 ni ko'rsatadi.

### rate, sum by (le) va yo'qolgan le

Ikki pod. `api-1` trafikning 90% ni oladi va o'zgarmaydi; `api-2` 10% oladi va 1800-soniyada sekinlashadi (median 0.1 dan 0.8 gacha).

```ops run
const { prom } = ops;
const buckets = [0.05, 0.1, 0.25, 0.5, 1, 2.5];
const rnd = ops.prng(3);
const normal = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
// Ikki pod. 1800-soniyadan keyin api-2 sekinlashadi (median 0.1 -> 0.8 s); api-1 o'zgarmaydi.
function makeApp(perScrape: number, slowAfter: number) {
  const reg = prom.registry();
  const h = new prom.Histogram({ name: "http_request_duration_seconds", help: "x", labelNames: ["route"], buckets, registers: [reg] });
  return (t: number) => {
    const med = t >= slowAfter ? 0.8 : 0.1;
    for (let i = 0; i < perScrape; i++) h.observe({ route: "/orders" }, med * Math.exp(0.3 * normal()));
    return reg.metrics();
  };
}
const db = prom.scrape({
  targets: [
    { job: "api", instance: "api-1", app: makeApp(90, 1e9) },
    { job: "api", instance: "api-2", app: makeApp(10, 1800) },
  ],
  interval: 15, end: 2100,
});
const p = (e: string, t = 2100) => { try { const r = (prom.query(db, e, t) as any).result; return r.length ? Number(r[0].value[1]).toFixed(3) : "(bo'sh)"; } catch (x) { return "xato"; } };
const B = "http_request_duration_seconds_bucket";
ops.table([
  { ifoda: "boshidan beri (rate yo'q)", p50: p(`histogram_quantile(0.5, sum by (le) (${B}))`), p99: p(`histogram_quantile(0.99, sum by (le) (${B}))`) },
  { ifoda: "rate[5m], sum by (le)", p50: p(`histogram_quantile(0.5, sum by (le) (rate(${B}[5m])))`), p99: p(`histogram_quantile(0.99, sum by (le) (rate(${B}[5m])))`) },
  { ifoda: "api-2 yolg'iz, rate[5m]", p50: p(`histogram_quantile(0.5, sum by (le) (rate(${B}{instance="api-2"}[5m])))`), p99: p(`histogram_quantile(0.99, sum by (le) (rate(${B}{instance="api-2"}[5m])))`) },
  { ifoda: "le tashlab yuborilgan: sum by (route)", p50: p(`histogram_quantile(0.5, sum by (route) (rate(${B}[5m])))`), p99: p(`histogram_quantile(0.99, sum by (route) (rate(${B}[5m])))`) },
]);
```

```text
 ifoda                                 | p50     | p99
---------------------------------------+---------+---------
 boshidan beri (rate yo'q)             | 0.104   | 0.686
 rate[5m], sum by (le)                 | 0.123   | 1.821
 api-2 yolg'iz, rate[5m]               | 0.808   | 2.432
 le tashlab yuborilgan: sum by (route) | (bo'sh) | (bo'sh)
```

Boshidan beri hisoblangan p99 (0.686) regressiyani yashiradi, `rate[5m]` bilan esa 1.82: hozirgi holat. `api-2` yolg'iz 2.43 beradi, ya'ni umumiy p50 deyarli o'zgarmagan (0.12), lekin p99 sekin pod'ni tutadi. Oxirgi qator `le` tashlab yuborilgan: javob bo'sh.

### Real Prometheus: o'rtacha va percentile

Real Prometheus 3.17, Node.js ilovasi (bucket'lar `0.01, 0.05, 0.1, 0.25, 0.5, 1`, har route'da doimiy kechikish: 20, 150 va 700 ms `sleep`). Kechikish deyarli konstanta, shuning uchun o'rtacha haqiqatga yaqin, percentile'lar esa bucket interpolyatsiyasi:

```bash
curl -sG http://127.0.0.1:9195/api/v1/query \
  --data-urlencode 'query=histogram_quantile(0.99, sum by (le, route) (rate(http_request_duration_seconds_bucket[2m])))'
```

```text
route        o'rtacha (sum/count)   p50     p90     p99
/v1/points   0.0206                 0.03    0.046   0.0496
/v1/devices  0.1505                 0.175   0.235   0.2485
/v1/report   0.7005                 0.75    0.95    0.995
```

Xom bucket'larga qarasak (`/v1/points`): `le="0.01"` 0, `le="0.05"` 2786, undan keyin hammasi 2786: barcha so'rovlar bitta `(0.01, 0.05]` bucket'da. p50 = bucket o'rtasi 0.03, p99 bucket oxiriga yaqin 0.0496. `/v1/report` ning hammasi `(0.5, 1]` bucket'da: p50 = 0.75. Haqiqat bir xil nuqta: 0.02 va 0.7. Bu eng yomon holatga yaqin: xato bucket kengligining 60-70 foiziga yetdi.

### Aniq SLI va uning orasidagi oraliq

SLO "300 ms dan tez": `0.3` bucket chegarasi emas. Bucket'lar `0.25` va `0.5` ga ega:

```ops run
const { prom } = ops;
const rnd = ops.prng(7);
const normal = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
const data: number[] = Array.from({ length: 20000 }, () => 0.12 * Math.exp(0.6 * normal()));
const reg = prom.registry();
const h = new prom.Histogram({ name: "lat", help: "x", buckets: [0.05, 0.1, 0.25, 0.5, 1], registers: [reg] });
for (const v of data) h.observe(v);
const db = prom.scrape({ targets: [{ job: "x", instance: "i", app: reg }], end: 0 });
const val = (e: string) => Number((prom.query(db, e, 0) as any).result[0].value[1]);
const frac = (le: string) => val(`lat_bucket{le="${le}"} / ignoring(le) lat_count`);
const trueFrac = (x: number) => data.filter((v) => v <= x).length / data.length;
ops.table([
  { savol: "<= 250 ms ulushi (chegara bor)", "bucket orqali": +frac("0.25").toFixed(4), haqiqiy: +trueFrac(0.25).toFixed(4) },
  { savol: "<= 300 ms: quyi chegara 250 ms", "bucket orqali": +frac("0.25").toFixed(4), haqiqiy: +trueFrac(0.3).toFixed(4) },
  { savol: "<= 300 ms: yuqori chegara 500 ms", "bucket orqali": +frac("0.5").toFixed(4), haqiqiy: +trueFrac(0.3).toFixed(4) },
]);
```

```text
 savol                            | bucket orqali | haqiqiy
----------------------------------+---------------+---------
 <= 250 ms ulushi (chegara bor)   | 0.891         | 0.891
 <= 300 ms: quyi chegara 250 ms   | 0.891         | 0.9357
 <= 300 ms: yuqori chegara 500 ms | 0.9903        | 0.9357
```

`<= 250 ms` ulushi aniq (0.891). `<= 300 ms` uchun faqat oraliq bor: 0.891 (pastki chegara, kam baholaydi) va 0.9903 (yuqori, ko'p baholaydi), haqiqat 0.9357. SLO uchun bucket'ni (`0.3`) qo'shing, interpolyatsiyaga ishonmang.

### Mashq: histogram_quantile'ni o'zingiz yozing

`quantileFromBuckets(q, buckets)` funksiyasini yozing: kumulyativ bucket'lar ro'yxatidan `histogram_quantile` ning klassik histogram uchun hisobini qaytaradi. Starter faqat rank tushgan bucket'ning yuqori chegarasini beradi.

```ops run
// Kumulyativ bucket: le (yuqori chegara) va count (le dan kichik yoki teng kuzatuvlar soni).
// Oxirgi bucket doim le = Infinity (+Inf).
type Bucket = { le: number; count: number };

function quantileFromBuckets(q: number, buckets: Bucket[]): number {
  if (q < 0) return -Infinity;
  if (q > 1) return Infinity;
  if (buckets.length < 2 || buckets[buckets.length - 1].le !== Infinity) return NaN;
  const total = buckets[buckets.length - 1].count;
  if (total === 0) return NaN;
  const rank = q * total;
  // TODO: rank tushgan bucket ichida chiziqli interpolyatsiya qiling.
  // TODO: +Inf bucket va eng past chegarasi nol yoki manfiy bo'lgan bucket'ni alohida ko'ring.
  for (const b of buckets) if (b.count >= rank) return b.le; // hozir: interpolyatsiyasiz, bucket yuqori chegarasi
  return NaN;
}

const lat: Bucket[] = [
  { le: 0.05, count: 20 }, { le: 0.1, count: 60 }, { le: 0.25, count: 90 },
  { le: 0.5, count: 98 }, { le: 1, count: 100 }, { le: Infinity, count: 100 },
];
console.log(quantileFromBuckets(0.8, lat));
```

```ops test
const mk = (pairs: [number, number][]): Bucket[] => pairs.map(([le, count]) => ({ le, count }));
const same = (a: number, b: number) => (Number.isNaN(a) ? Number.isNaN(b) : a === b || Math.abs(a - b) < 1e-9);
const close = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const LAT = mk([[0.05, 20], [0.1, 60], [0.25, 90], [0.5, 98], [1, 100], [Infinity, 100]]);

check("q=0.8: rank 80, (0.1, 0.25] bucket, 0.1 + 0.15 x 20/30 = 0.2", () => close(quantileFromBuckets(0.8, LAT), 0.2));
check("p50, p95, p99 interpolyatsiya (0.0875, 0.40625, 0.75)", () =>
  close(quantileFromBuckets(0.5, LAT), 0.0875) && close(quantileFromBuckets(0.95, LAT), 0.40625) && close(quantileFromBuckets(0.99, LAT), 0.75));
check("kuzatuvlar +Inf bucket'da: eng katta chekli chegara", () => close(quantileFromBuckets(0.5, mk([[1, 0], [2, 0], [Infinity, 10]])), 2));
check("eng past chegara <= 0: rank shu bucket'da bo'lsa chegaraning o'zi, yuqorida interpolyatsiya", () => {
  const z = mk([[0, 5], [1, 10], [Infinity, 10]]);
  return close(quantileFromBuckets(0.5, z), 0) && close(quantileFromBuckets(0.9, z), 0.8);
});
check("chegara holatlari: q<0, q>1, +Inf yo'q, bo'sh histogram, bitta bucket", () =>
  quantileFromBuckets(-1, LAT) === -Infinity && quantileFromBuckets(1.5, LAT) === Infinity &&
  Number.isNaN(quantileFromBuckets(0.5, mk([[1, 10], [2, 10]]))) &&
  Number.isNaN(quantileFromBuckets(0.5, mk([[1, 0], [Infinity, 0]]))) &&
  Number.isNaN(quantileFromBuckets(0.5, mk([[Infinity, 5]]))));
check("ops.prom.query histogram_quantile bilan 40 ta tasodifiy histogram bo'yicha mos", () => {
  const rnd = ops.prng(42);
  const lines: string[] = [];
  const hs: Bucket[][] = [];
  for (let i = 0; i < 40; i++) {
    let c = 0;
    const les = [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2.5];
    const bs: Bucket[] = les.map((le) => ({ le, count: (c += Math.floor(rnd() * 20)) }));
    bs.push({ le: Infinity, count: c + Math.floor(rnd() * 5) + 1 });
    if (bs[0].count === 0) bs[0].count = 1;
    for (let j = 1; j < bs.length; j++) if (bs[j].count < bs[j - 1].count) bs[j].count = bs[j - 1].count;
    hs.push(bs);
    for (const b of bs) lines.push(`  h${i}_bucket{le="${b.le === Infinity ? "+Inf" : b.le}"} ${b.count}x2`);
  }
  const db = new ops.prom.TSDB().load("load 15s\n" + lines.join("\n"));
  for (let i = 0; i < hs.length; i++) for (const p of [0.1, 0.5, 0.9, 0.99]) {
    const r = (ops.prom.query(db, `histogram_quantile(${p}, h${i}_bucket)`, 15) as any).result;
    if (!same(quantileFromBuckets(p, hs[i]), Number(r[0].value[1]))) return false;
  }
  return true;
});
```

## Qachon qo'llamaslik kerak

- **Aniq percentile kerak bo'lganda.** Billing, jarima shartnomasi ("99.9% so'rov 200 ms dan tez") uchun histogram bahosi yetarli emas. Aniq qiymat uchun log yoki trace'dan hisoblang (101-104 darslar) yoki bucket chegarasini SLO chegarasiga qo'ying.
- **Kvantillarni o'rtachalash.** `avg(histogram_quantile(...))` va pod'lar p99 ini qo'shish noto'g'ri: bucket'larni `sum by (le)` bilan qo'shing.
- **`rate`siz.** Kumulyativ bucket'lar butun umr bo'yicha: so'nggi regressiya ko'rinmaydi.
- **Gauge o'zgaruvchilar uchun.** Histogram faqat kuzatuvlar oqimi (kechikish, hajm) uchun. Hozirgi holat (navbat uzunligi) gauge.
- **Juda ko'p label bilan.** Har bucket x har label kombinatsiyasi alohida qator. `user_id` label'i bilan histogram Prometheus'ni o'ldiradi (98-dars).
- **Aralash bucket layout'larini birlashtirish.** Ikki servisning bir xil nomli histogram'i boshqa-boshqa chegaralarga ega bo'lsa, `sum by (le)` ma'nosiz bucket to'plami beradi.

## Production'da

Nimani o'lchash:

- Servis kechikishi uchun p50, p95, p99 uch alohida grafik: `histogram_quantile(0.99, sum by (le, route) (rate(x_bucket[5m])))`.
- O'rtacha kechikish: `sum(rate(x_sum[5m])) / sum(rate(x_count[5m]))`: aniq, arzon.
- `+Inf` bucket'ga tushgan ulush: `1 - rate(x_bucket{le="<eng katta chegara>"}[5m]) / rate(x_count[5m])`. Noldan katta bo'lsa, yuqori percentile'larga ishonmang, bucket qo'shing.
- SLI: `rate(x_bucket{le="0.3"}[5m]) / rate(x_count[5m])`.

Sozlash va checklist:

- Bucket'larni servisning haqiqiy taqsimotiga moslang (bir hafta ma'lumot), SLO chegarasini kiriting, eng katta chegara timeout ga yaqin bo'lsin.
- Eksponensial oraliq (1.5-2x), 8-14 bucket; ko'pi bilan qator sonini hisoblab tekshiring.
- Percentile alert'larida `for:` va minimal trafik sharti qo'ying (kam so'rovli oynada p99 bitta so'rovga teng).
- Native histogram'ga o'tishni rejalang: `scrape_native_histograms` ni yoqish uchun client kutubxona ham qo'llab-quvvatlashi kerak. Classic histogram'ni NHCB ga aylantirish o'tish yo'li.

## Xulosa

- `histogram_quantile` `rank = q x umumiy son` bo'yicha bucket topadi va bucket ichida tekis taqsimot faraz qilib chiziqli interpolyatsiya qiladi. Natija bucket'larga bog'liq baho, xatoning yuqori chegarasi bucket kengligi.
- O'rtacha (`_sum / _count`) aniq, percentile esa bucket layout'ga bog'liq: konstanta kechikish ham bucket ichida o'zgarmas, lekin haqiqatdan farqli baho beradi (real misol: 21 ms uchun p99 = 49.6 ms).
- `+Inf` ga tushgan kuzatuvlar eng katta chekli chegaraga aylanadi: p99 "tekis" bo'lsa, bucket yetmaydi.
- Qoida: `histogram_quantile(q, sum by (le, ...) (rate(..._bucket[5m])))`: `rate` yangilik uchun, `sum by (le)` pod'larni qo'shish uchun, `le` yo'qolmasin.
- SLO chegarasini bucket chegarasiga qo'ying: SLI aniq hisoblanadi; native histogram bucket tanlashni olib tashlaydi, lekin scrape alohida yoqiladi.
