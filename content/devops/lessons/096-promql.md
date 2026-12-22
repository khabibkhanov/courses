---
n: 96
slug: promql
title: "PromQL asoslari: selector, rate, increase va aggregatsiya"
summary: "PromQL qanday ishlaydi: instant va range vector, selector'lar, chap-ochiq oyna, lookback delta (5m) va staleness. rate, increase va irate ichidagi cho'zish (extrapolation) algoritmi qo'lda hisoblanadi: 1.1 x interval chegarasi, nolga cheklash, counter reset. Aggregatsiya tartibi (sum(rate) va rate(sum)), vector matching (on, ignoring, group_left, many-to-many xatosi), filtr va bool, step va oyna nisbati. Laboratoriya natijalari real Prometheus 3.17 bilan promtool test rules orqali tekshirilgan; real restart'li counter namunalari qayta o'ynaladi. Mashqda increase'ni noldan yozasiz."
duration: 90
sources:
  - id: promql-basics
    note: "Selector'lar, matcher'lar, range vector, offset va @, instant va range query, lookback delta"
  - id: promql-functions
    note: "rate, increase, irate, resets, last_over_time, label funksiyalari; counter reset va cho'zish qoidalari"
  - id: promql-operators
    note: "Binary operator'lar, vector matching (on, ignoring, group_left, group_right), taqqoslash va bool, aggregatsiya operator'lari"
quiz:
  - q: "15 soniyalik scrape. t=100s da [1m] oyna (40, 100] ichida to'rt namuna: 45s=12, 60s=14, 75s=20, 90s=26. increase(x[1m]) 14 emas, 18.67 chiqdi. Nega?"
    options:
      - "Prometheus `increase` natijasini har doim doimiy 4/3 koeffitsientiga ko'paytiradi"
      - "Counter reset topilgan va reset'dan oldingi qiymat natijaga qo'shib yuborilgan"
      - "Natija namunalar qamramagan oyna chetlariga ekstrapolyatsiya qilinadi"
      - "`increase` o'sishni soniyalarga emas, oynadagi scrape'lar soniga ko'paytiradi"
    answer: 2
    explain: "Natija oyna qamrab olmagan qismga (5 soniya boshida, 10 soniya oxirida) shu o'rtacha tezlikda cho'ziladi. Ikkala masofa 1.1 x 15 = 16.5 dan kichik, shuning uchun to'liq cho'zish: 14 x 60 / 45 = 18.67. Koeffitsient doimiy emas, namunalar joylashuviga bog'liq; reset bu yerda yo'q (qiymatlar o'sgan)."
  - q: "Ikki pod, bittasi restart bo'ldi. Dashboard'dagi umumiy tezlik uchun qaysi ifoda to'g'ri?"
    options:
      - "`sum(rate(x_total[1m]))`: avval har qatorda `rate`, keyin yig'indi"
      - "`rate(sum(x_total)[1m:15s])`: avval yig'indi, keyin `rate`"
      - "`sum(x_total)`: counter'lar yig'indisining o'zi tezlik bo'ladi"
      - "`irate(sum(x_total)[1m:15s])`: avval yig'indi, keyin `irate`"
    answer: 0
    explain: "Restart bo'lgan pod'ning qiymati pastga tushadi. Avval yig'ilsa, jamlangan qiymat pasayadi va rate buni butun jamlangan counter'ning reset'i deb o'qib natijani oshirib yuboradi (laboratoriyada 2.11 ga qarshi 1.33). sum(x_total) tezlik emas, jami qiymat. Qoida: avval rate, keyin sum."
  - q: "Alert: irate(errors_total[5m]) > 0.1 tez-tez yonib o'chadi, hamma pod'da xatolar sekin o'sadi. Eng to'g'ri chora?"
    options:
      - "Oynani `[5m]`dan `[30m]`ga kattalashtirish: shunda `irate` qiymati silliqlanadi"
      - "`scrape_interval`ni 1 soniyaga tushirish: zich namunada `irate` tebranmaydi"
      - "Alert'da `for: 0s` qo'yish: shunda qisqa sakrashlar alert'ni o'chirib yoqmaydi"
      - "`rate` ishlatish: `irate` faqat oxirgi ikki namunaga qaraydi va shovqinli bo'ladi"
    answer: 3
    explain: "irate oynani faqat oxirgi ikki namunani topish uchun ishlatadi, oynani kattalashtirish uni silliqlamaydi. Alert va sekin o'zgaruvchan counter'lar uchun hujjat rate'ni tavsiya qiladi: u butun oyna bo'yicha o'rtacha tezlikni beradi. 1 soniyalik interval faqat shovqin va yukni oshiradi."
  - q: "Prometheus o'zi 10 daqiqa o'chiq turgan paytda target o'ldi (staleness marker yozilmadi). Prometheus qayta yoqilgach, instant query oxirgi namunani qancha vaqt ko'rsatadi?"
    options:
      - "Cheksiz: marker yozilmagani uchun oxirgi qiymat yangisi kelguncha turadi"
      - "Oxirgi namunadan keyin lookback delta (default 5 daqiqa) davomida ko'rsatadi"
      - "Ko'rsatmaydi: Prometheus qayta yoqilganda eski qatorlarni tozalaydi"
      - "Oxirgi namunadan keyin bitta `scrape_interval` davomida ko'rsatadi xolos"
    answer: 1
    explain: "Marker bo'lmasa instant selector (t - 5m, t] oynadagi oxirgi namunani oladi; namuna oynadan chiqqach qator yo'qoladi. Laboratoriyada b qatori (oxirgi namuna 45s) t=344 gacha ko'rindi va t=345 da yo'q bo'ldi. Marker bo'lsa qator darhol yo'qoladi."
  - q: "errors_total{code='500'} / requests_total bo'sh qaytadi. Qaysi sabab va qaysi tuzatish to'g'ri?"
    options:
      - "Prometheus ikki vektorni bo'la olmaydi: nisbatni recording rule bilan hisoblash kerak"
      - "Bo'lish `sum()` ichida ishlaydi: ikkala tomonni `sum by (code)` bilan o'rash kifoya"
      - "Label'lar juftlanmaydi: `ignoring(code)` yoki `on(...)` va jamlash kerak"
      - "Ikki metrika nomi har xil: juftlanish uchun `requests_total`ga bir xil nom berish kerak"
    answer: 2
    explain: "Default juftlash barcha label'lar (nomdan tashqari) bir xil bo'lishini talab qiladi. Chapda code=500 bor, o'ngda code yo'q (yoki boshqa qiymat): juft yo'q, natija bo'sh. ignoring(code) va jamlash buni hal qiladi. Nomlar farqli bo'lishi normal: nom juftlashda hisobga olinmaydi."
  - q: "Grafana'da rate(jobs_total[1m]) step=5m bilan chizilgan. 30 soniyalik portlash grafikda ko'rinmadi, lekin loglarda bor. Sabab?"
    options:
      - "Prometheus 30 soniyalik portlashni saqlamaydi"
      - "Har bir grafik nuqtasi faqat o'z oxirgi 1 daqiqasiga qaraydi, step 5m bo'lgani uchun nuqtalar orasidagi 4 daqiqa hech bir oynaga tushmaydi; oyna step dan kichik bo'lmasligi kerak"
      - "rate faqat 5 daqiqalik oynada ishlaydi"
      - "Portlash staleness marker bilan o'chirilgan"
    answer: 3
    explain: "Range query har bir nuqtani mustaqil baholaydi. Oyna 1m, step 5m bo'lsa, oynalar orasida 4 daqiqalik tirqish qoladi va portlash unga tushsa ko'rinmaydi (laboratoriyada step=60s eng katta rate 7, step=300s esa 1)."
task:
  title: "increase: cho'zish, reset va nolga cheklash"
  prompt: |
    `increase(samples, rangeStart, rangeEnd)` funksiyasini yozing: oyna `(rangeStart, rangeEnd]` ichidagi namunalardan (`[vaqt, qiymat]` juftliklari, vaqt bo'yicha tartiblangan) PromQL `increase(x[oyna])` qiymatini hisoblaydi. Oynada ikkitadan kam namuna bo'lsa, `undefined`.

    Qoidalar:

    - `result = oxirgi - birinchi`. Qiymat oldingisidan kichik bo'lsa (counter reset), oldingi qiymat `result` ga qo'shiladi.
    - `sampled` = oxirgi va birinchi namuna orasidagi vaqt, `avg = sampled / (namunalar soni - 1)`.
    - `toStart` = birinchi namuna - `rangeStart`, `toEnd` = `rangeEnd` - oxirgi namuna. Ikkalasi `1.1 x avg` dan **kichik** bo'lsa, o'z holicha qoladi; teng yoki katta bo'lsa `avg / 2` ga almashtiriladi.
    - Counter noldan pastga tushmaydi: `result > 0` va birinchi qiymat nomanfiy bo'lsa, `toStart` yana `sampled x (birinchi qiymat / result)` dan kichik bo'lishi kerak (bu cheklov chegara qoidasidan keyin qo'llanadi).
    - Natija: `result x (sampled + toStart + toEnd) / sampled`.

    Testlar sizning funksiyangizni `ops.prom.query` bilan to'rt qator, uch oyna va bir nechta vaqt bo'yicha solishtiradi. Starter faqat `oxirgi - birinchi` ni qaytaradi.
  lang: ts
  starter: |
    // samples: oyna (rangeStart, rangeEnd] ichidagi [vaqt (s), qiymat] juftliklari, vaqt bo'yicha tartiblangan.
    // Natija: increase(x[oyna]) qiymati yoki undefined (oynada ikkitadan kam namuna).
    function increase(samples: [number, number][], rangeStart: number, rangeEnd: number): number | undefined {
      const n = samples.length;
      if (n < 2) return undefined;
      // TODO: counter reset'larni hisobga oling (qiymat kamaysa, oldingi qiymatni qo'shing)
      // TODO: oyna chetlariga cho'zish (extrapolation): 1.1 x o'rtacha interval chegarasi va nolga cheklash
      return samples[n - 1][1] - samples[0][1];
    }

    console.log(increase([[45, 12], [60, 14], [75, 20], [90, 26]], 40, 100));
  solution: |
    // samples: oyna (rangeStart, rangeEnd] ichidagi [vaqt (s), qiymat] juftliklari, vaqt bo'yicha tartiblangan.
    // Natija: increase(x[oyna]) qiymati yoki undefined (oynada ikkitadan kam namuna).
    function increase(samples: [number, number][], rangeStart: number, rangeEnd: number): number | undefined {
      const n = samples.length;
      if (n < 2) return undefined;
      const first = samples[0];
      const last = samples[n - 1];
      // 1) Counter reset: qiymat kamaysa, counter noldan boshlangan; oldingi qiymat qo'shiladi.
      let result = last[1] - first[1];
      for (let i = 1; i < n; i++) {
        if (samples[i][1] < samples[i - 1][1]) result += samples[i - 1][1];
      }
      // 2) Oyna chetlariga cho'zish.
      const sampled = last[0] - first[0];
      const avg = sampled / (n - 1);
      const threshold = avg * 1.1;
      let toStart = first[0] - rangeStart;
      let toEnd = rangeEnd - last[0];
      if (toStart >= threshold) toStart = avg / 2;
      // Counter noldan pastga tushmaydi: boshiga cho'zish nol nuqtasidan oshmasin.
      if (result > 0 && first[1] >= 0) {
        const toZero = sampled * (first[1] / result);
        if (toZero < toStart) toStart = toZero;
      }
      if (toEnd >= threshold) toEnd = avg / 2;
      return (result * (sampled + toStart + toEnd)) / sampled;
    }

    console.log(increase([[45, 12], [60, 14], [75, 20], [90, 26]], 40, 100));
  solutionNotes: |
    - Reset'ni qo'shni juftliklarda tekshiring: `samples[i][1] < samples[i - 1][1]` bo'lsa oldingi qiymat qo'shiladi, butun ro'yxat bo'ylab. Faqat birinchi va oxirgi qiymatni solishtirish reset'ni ko'rmaydi.
    - Chegara tekshiruvi qat'iy: `toStart >= 1.1 x avg` bo'lsa `avg / 2`. Chegaraning o'zi ham "uzoq" hisoblanadi. Nolga cheklash chegara qoidasidan keyin ishlaydi va faqat `toStart` ga tegadi.
    - Bo'lish `sampled` ga, ya'ni birinchi va oxirgi namuna orasidagi vaqtga: oyna uzunligiga emas. `rate` ni olish uchun natijani oyna soniyalariga bo'ling.
    - Haqiqiy Prometheus'da vaqt millisekundda va manba kodi shu algoritmni `extrapolatedRate` funksiyasida bajaradi. `histogram` va `native histogram` namunalari boshqa yo'lda.
  checklist:
    - "Reset hamma qo'shni juftliklarda tekshiriladi va oldingi qiymat qo'shiladi"
    - "toStart va toEnd 1.1 x avg chegarasidan oshsa avg / 2 ga almashtiriladi"
    - "Birinchi qiymat bo'yicha nolga cheklash faqat toStart'ga qo'llanadi"
    - "Natija sampled'ga bo'linadi, ikkitadan kam namunada undefined"
---

## Muammo

Uchta dashboard, bitta metrika va uchta har xil javob. Birinchisida `rate(http_requests_total[1m])` 1.77 so'rov/s ko'rsatadi, ikkinchisida `irate(...)` aynan 2, uchinchisida `increase(...[1m]) / 60` yana boshqa son. Hammasi to'g'ri bo'lishi mumkinmi? Va yana: pod restart bo'lganda umumiy so'rov grafigi nega "sakraydi"? Target o'lgandan keyin grafik nega darhol bo'sh qoladi, lekin eski qiymatni `[5m]` oynasida ko'rsa bo'ladi? `a / b` ifodasi nega bo'sh qaytadi yoki `many-to-many matching not allowed` xatosini beradi?

Bularning hammasi bitta narsadan: PromQL oddiy SQL kabi "qatorlarni filtrlash" emas. U vaqt qatorlari ustida ishlaydigan tilda, va har bir funksiyaning aniq matematik qoidasi bor: oyna qayerda boshlanadi, chetlar qanday to'ldiriladi, reset qanday hisoblanadi, "hozirgi" qiymat nima. Bu qoidalarni bilmagan odam grafikka ishonadi, bilgan odam esa grafik nega shunday ko'rinayotganini tushuntira oladi.

93-95 darslarda metrika turlari va Prometheus'ning ma'lumotni qanday olib saqlashini ko'rdik. Bu darsda ma'lumotni qanday o'qish kerakligini o'rganamiz. Barcha misollar `ops.prom` laboratoriyasida ishlaydi; laboratoriya natijalari real Prometheus 3.17 bilan `promtool test rules` orqali 27 ta ifodada qiymatma-qiymat tekshirildi (pastda).

## Asosiy g'oya

### Ma'lumot modeli va ikki xil vektor

Vaqt qatori (series) metrika nomi va label'lar to'plami bilan aniqlanadi, uning ichida `(vaqt, qiymat)` namunalari turadi. PromQL'da ifodaning natijasi to'rt turdan biri: skalyar, satr, **instant vector** va **range vector**.

- **Instant vector**: har bir qator uchun bitta qiymat, bitta vaqt nuqtasida. `http_requests_total{route="/orders"}` shunday: har bir mos qatorning "hozirgi" qiymati.
- **Range vector**: har bir qator uchun oyna ichidagi namunalar ro'yxati. `http_requests_total[1m]` oxirgi daqiqadagi namunalar. Range vector'ni to'g'ridan-to'g'ri grafikka chizib bo'lmaydi; uni `rate`, `increase`, `max_over_time` kabi funksiyalar instant vector'ga aylantiradi.

Shu sababli `rate(http_requests_total)` yozib bo'lmaydi: funksiya range vector kutadi. Real Prometheus 3.17 javobi: `1:6: parse error: expected type range vector in call to function "rate", got instant vector`.

### Selector'lar

Label matcher'lari to'rtta: `=`, `!=`, `=~` (regex mos), `!~` (regex mos emas). Regex **to'liq** mos kelishi kerak: `code=~"5.."` faqat uch belgili `5xx` kodlarni topadi, `code=~"5"` esa hech narsa topmaydi. Metrika nomi ham aslida `__name__` label'i: `{__name__=~"http_.*"}` ham ishlaydi. Faqat bo'sh qiymatga mos keladigan matcher'lardan iborat selector (`{job=~".*"}`) rad etiladi: kamida bitta matcher bo'sh qiymatga mos kelmasligi kerak.

Oyna yozuvi: `[5m]` oxirgi 5 daqiqa. Oyna **chap-ochiq**: `(t - 5m, t]`, ya'ni aynan `t - 5m` vaqtidagi namuna kirmaydi, `t` dagisi kiradi. `offset 1h` vaqtni orqaga suradi, `@ 1700000000` vaqtni qotiradi.

### Instant query va range query

PromQL ifodasi har doim **bitta vaqt nuqtasida** baholanadi. Range query (grafik) shunchaki shu baholashni `start` dan `end` gacha `step` qadam bilan takrorlaydi. Har bir nuqta o'z `[oyna]` si bilan mustaqil hisoblanadi; ular o'rtasida hech narsa "silliqlanmaydi". Shu sababli `step` va oyna o'lchamlari alohida parametrlar: grafikdagi nuqta nimani ko'rsatishi oynaga bog'liq, nuqtalar orasidagi masofa esa `step` ga.

### "Hozirgi" qiymat: lookback delta

Instant selector `t` vaqtida qator uchun qiymat topishda `(t - 5m, t]` oralig'idagi eng oxirgi namunani oladi. 5 daqiqa `--query.lookback-delta` flag'ining default'i (**lookback delta**). Agar oynada namuna bo'lmasa, qator natijadan tushib qoladi. Prometheus qator "to'xtadi" deb bilsa, unga **staleness** marker yozadi (maxsus NaN): shu vaqtdan boshlab qator darhol yo'q hisoblanadi, 5 daqiqa kutilmaydi. Marker target o'lganda, qator `/metrics`'dan yo'qolganda yoki scrape muvaffaqiyatsiz bo'lganda yoziladi. Marker bo'lmasa (masalan, Prometheus o'zi o'chib turgan paytda target o'lgan), qator oxirgi namunadan keyin 5 daqiqa ko'rinib turadi.

### rate, increase va irate

Counter faqat o'sadi (94-dars), shuning uchun uning qiymati emas, **o'sish tezligi** kerak:

- **`rate(v[oyna])`**: oyna bo'yicha o'rtacha soniyadagi o'sish.
- **`increase(v[oyna])`**: oyna bo'yicha umumiy o'sish; aynan `rate x oyna_soniyalari`.
- **`irate(v[oyna])`**: faqat oxirgi ikki namuna orasidagi tezlik (oyna faqat qidirish chegarasi).

Uchalasi ham **counter reset**'ni (qiymat kamayishi, ya'ni jarayon qayta boshlanishi) o'zlari to'g'rilaydi. Ularni gauge'ga qo'llash noto'g'ri: Prometheus 3.x shunda natija bilan birga ogohlantirish (`info` annotation) qaytaradi, `delta` va `deriv` esa gauge uchun.

### Aggregatsiya va binary operator'lar

`sum`, `avg`, `min`, `max`, `count`, `topk` qatorlarni birlashtiradi. `by (label)` ro'yxatdagi label'larni saqlaydi, `without (label)` ro'yxatdagilarni olib tashlaydi. **Tartib qoidasi**: avval `rate`, keyin `sum`. Aksincha tartib reset'larni yo'qotadi (pastda isbotlaymiz).

Ikki vektor orasidagi operator (`/`, `*`, `>`, `and`) qatorlarni **juftlaydi**: har ikki tomondan bir xil label to'plamli (nomi bundan mustasno) qatorlar. Bu **vector matching**. `on(label)` faqat sanalgan label'lar bo'yicha, `ignoring(label)` sanalganlardan tashqari barchasi bo'yicha juftlaydi. Bir tomonda ko'p qator bo'lsa, `group_left` yoki `group_right` kerak.

## Chuqurroq: rate, reset, lookback va juftlash qoidalari

### Oyna va namunalar soni

`rate` va `increase` oyna ichida **kamida ikkita** namuna talab qiladi; bittasi bo'lsa qator natijadan tushib qoladi. 95-darsdagi real misol: scrape interval 5 soniya, `rate(x[5s])` bo'sh, `rate(x[10s])` esa ikki namuna olib natija beradi. Oyna scrape interval'idan kamida 4 baravar katta bo'lsin: ba'zi scrape'lar tushib qolishi mumkin va oynada ikkita namuna doim qolishi kerak.

### Cho'zish (extrapolation)

Oyna ichidagi birinchi va oxirgi namuna oynaning chetiga to'liq tushmaydi. `rate` shunchaki `(oxirgi - birinchi) / (oxirgi vaqt - birinchi vaqt)` bo'lganda, oyna qoplamagan qismdagi o'sish hisobga olinmas edi va `increase` yig'indisi grafik bo'ylab kamayib borardi. Shu sababli Prometheus natijani oyna chetlariga cho'zadi. Algoritm (`extrapolatedRate`, Prometheus manba kodidagi `promql/functions.go`):

1. `result = oxirgi - birinchi` (counter reset bo'lsa, tuzatish bilan, pastga qarang).
2. `sampled` = birinchi va oxirgi namuna orasidagi vaqt; `avg = sampled / (namunalar soni - 1)` o'rtacha interval.
3. `toStart` = oyna boshi bilan birinchi namuna orasidagi masofa; `toEnd` = oxirgi namuna bilan oyna oxiri orasidagi masofa.
4. Chegara `1.1 x avg`. `toStart` chegaradan **kichik** bo'lsa, to'liq cho'ziladi. Chegaradan katta yoki teng bo'lsa (qator oynadan keyin boshlangan yoki orada bo'shliq bor), faqat `avg / 2` ga cho'ziladi. `toEnd` uchun ham shunday.
5. Counter noldan pastga tushmaydi: `toStart` yana `sampled x (birinchi qiymat / result)` bilan cheklanadi (counter nolga yetgan nuqtadan oldinga cho'zilmaydi).
6. `increase = result x (sampled + toStart + toEnd) / sampled`. `rate` buni oyna soniyalariga bo'ladi.

Oyna ikki chetidan to'liq cho'zilsa, `sampled + toStart + toEnd` aynan oyna uzunligiga teng, ya'ni `increase = oddiy qiyalik x oyna`. Shu sababli `rate` ravon va `increase` oyna bo'yicha qo'shiladigan bo'ladi. Pastdagi "Misol" bo'limida qo'lda hisob bor.

### Counter reset

Counter'ning qiymati jarayon qayta boshlanganda 0 ga tushadi. `rate` va `increase` har ikki qo'shni namunani solishtiradi: keyingisi kichik bo'lsa, shu joyda **counter reset** bo'lgan deb hisoblaydi va oldingi qiymatni natijaga qo'shadi (yangi counter noldan boshlanib, hozirgi qiymatgacha o'sgan). `resets(v[oyna])` oynadagi shunday tushishlar sonini beradi.

Cheklov: reset faqat qiymat **kamaysa** seziladi. Agar ikki scrape orasida counter qayta boshlanib, oldingi qiymatdan yuqoriroqqa chiqib ulgursa, hech narsa sezilmaydi va o'sish kam hisoblanadi. Ikkinchi nozik joy: restart paytidagi ulgurmagan o'sish (oxirgi namuna bilan restart orasida) hech qachon ko'rinmaydi. Real Prometheus'da shuni ko'rdim: Node.js ilovasini (prom-client) 5 soniyalik scrape bilan ishlatib, jarayonni o'chirib qayta yoqdim. Counter 692 da to'xtadi, target o'lganda Prometheus unga staleness marker yozdi, qayta yoqilganda esa counter 10 dan boshlandi:

```bash
curl -s --data-urlencode 'query=rate(http_requests_total{route="/v1/points"}[1m])' \
  --data-urlencode time=1797394388 http://127.0.0.1:9195/api/v1/query
```

```text
http_requests_total{route="/v1/points"}                     108
resets(http_requests_total{route="/v1/points"}[5m])         1
increase(http_requests_total{route="/v1/points"}[1m])       106.32412000000001
rate(http_requests_total{route="/v1/points"}[1m])           1.7720686666666665
irate(http_requests_total{route="/v1/points"}[1m])          2
rate(http_requests_total{route="/v1/points"}[30s])          2
```

Yuklama doimiy 2 so'rov/s edi, lekin `rate[1m]` 1.77 qaytardi. Sabab: oynaning boshi `t - 60`, qatorning birinchi namunasi esa undan 8.25 soniya keyin (restart bo'shlig'i). Bu `1.1 x 5 = 5.5` dan katta, shuning uchun boshiga faqat `avg / 2 = 2.5` soniya cho'zildi va 120 o'rniga 106.3 chiqdi. `[30s]` oynada qator to'liq qoplangan: aniq 2. `resets[5m]` bitta reset ko'radi: 692 dan 10 ga tushish. Staleness marker o'zi range vector'ga kirmaydi.

### irate qachon

`irate` oxirgi ikki namuna orasidagi tezlikni oladi; oyna faqat shu ikki namunani qidirish chegarasi. U tez o'zgaruvchan counter'ning qisqa masshtabdagi grafigida spike'ni ko'rsatadi, lekin shovqinli. Alert va SLO uchun `rate`: `irate` bitta tasodifiy namunaga qarab alert'ni yoqib-o'chiradi. Prometheus hujjati ham shuni aytadi: `irate` faqat tez o'zgaruvchan counter grafigi uchun, alert va sekin o'zgaruvchan counter'lar uchun `rate`.

### Aggregatsiya tartibi

`sum(rate(x[1m]))` har qator uchun `rate` ni (reset'ni tuzatib) hisoblaydi va keyin qo'shadi. `rate(sum(x)[1m:15s])` esa avval qo'shadi: bitta pod restart bo'lsa, jamlangan qiymat pastga tushadi va `rate` buni butun jamlangan counter'ning reset'i deb o'qiydi, ya'ni oldingi jamlangan qiymatni (boshqa pod'larniki ham) natijaga qo'shadi. Natija bir necha baravar katta bo'lishi mumkin. Qoida: **avval `rate`, keyin `sum`**. Boshqa tartib faqat subquery (`[1m:15s]`) bilan yoziladi: shuning o'zi ogohlantirish belgisi.

### Lookback va staleness

Instant selector `t` vaqtida `(t - lookback, t]` dagi oxirgi namunani oladi; default **lookback delta** 5 daqiqa. Namuna topilmasa, qator natijada yo'q. Staleness marker maxsus NaN: Prometheus uni qator yo'qolganda yozadi (target o'ldi, scrape muvaffaqiyatsiz, qator `/metrics`'dan tushib qoldi) va instant selector marker topgach qatorni darhol tashlaydi. Marker yo'q bo'lsa (Prometheus o'zi o'chiq edi yoki marker yozilmadi), qator oxirgi namunadan keyin 5 daqiqa davomida "eski qiymat" bilan ko'rinadi. Range selector marker'ni o'tkazib yuboradi va oldingi namunalarni ko'raveradi, shuning uchun `last_over_time(x[5m])` o'lik qatorning oxirgi qiymatini ham beradi (95-dars).

### Vector matching

Ikki instant vector orasidagi operator qatorlarni **label to'plami** bo'yicha juftlaydi (`__name__` hisobga olinmaydi). Qoidalar:

- Default: ikki tomonda bir xil label to'plamli qatorlar juftlanadi (one-to-one). Juft topilmagan qator natijadan tushadi: `a / b` bo'sh qaytsa, birinchi shubha shu.
- `on(l1, l2)`: faqat sanalgan label'lar bo'yicha. `ignoring(l)`: sanalganlardan tashqari hammasi bo'yicha.
- `group_left` / `group_right`: ko'p-bitta juftlash. "Ko'p" tomon qatorlari saqlanadi, `group_left(version)` esa "bitta" tomondan `version` label'ini ko'chiradi. "Bitta" tomonda label to'plami **yagona** bo'lishi shart.
- Aks holda xato: `many-to-many matching not allowed: matching labels must be unique on one side`.
- Taqqoslash (`>`, `==`) **filtr**: shart bajarilgan qatorlar o'z qiymati bilan qoladi. `bool` modifikatori 0/1 qaytaradi va metrika nomini olib tashlaydi. Alert qoidalari filtrdan foydalanadi: ifoda biror qator qaytarsa, alert yonadi.
- `and`, `or`, `unless`: label to'plami bo'yicha to'plam amallari, qiymatlar chap tomondan olinadi.

### step va oyna

Range query'da `step` va `[oyna]` mustaqil parametrlar. Oyna `step` dan kichik bo'lsa, nuqtalar orasida hech bir oynaga tushmaydigan oraliqlar qoladi va u yerdagi qisqa hodisa grafikda ko'rinmaydi. Qoida: `oyna >= step` va `oyna >= 4 x scrape_interval`. Grafana'da `$__rate_interval` aynan shuni avtomatik ta'minlaydi (100-dars).

### Real Prometheus bilan tekshirish

`promtool test rules` real Prometheus kodida ifodani baholaydi: kirish qatorlari (`input_series`) va kutilgan qiymatni yozasiz. Laboratoriyadagi 27 ta ifodani (rate, increase, irate, delta, deriv, resets, lookback, staleness) shunday solishtirdim. Qisqartirilgan misol:

```yaml
evaluation_interval: 15s
tests:
  - interval: 15s
    input_series:
      - series: 'x{a="b"}'
        values: '0 3 7 12 14 20 26 33 39 44'
    promql_expr_test:
      - expr: 'increase(x[1m])'
        eval_time: 100s
        exp_samples:
          - labels: '{a="b"}'
            value: 18.666666666666664
      - expr: 'rate(x[15s])'
        eval_time: 100s
        exp_samples: []
```

```text
$ promtool test rules t.yml
Processing test file: t.yml
  SUCCESS
```

Xato holatlari ham real: `rate` ga instant vector berilsa, so'rov parse bosqichida rad etiladi, many-to-many esa baholash vaqtida:

```text
rate(http_requests_total)
  1:6: parse error: expected type range vector in call to function "rate", got instant vector

up * on() group_left() up
  found duplicate series for the match group {} on the right hand-side of the operation:
  [{__name__="up", env="lab", instance="127.0.0.1:3194", job="ingest-api"},
   {__name__="up", instance="127.0.0.1:9195", job="prometheus"}];
  many-to-many matching not allowed: matching labels must be unique on one side
```

## Misol: PromQL laboratoriyada

### Qo'lda hisob: rate nima uchun shunday

15 soniyalik scrape, qiymatlar `0 3 7 12 14 20 26 33 39 44`, `t = 100s`, `[1m]`. Oyna `(40, 100]`: uning ichida 45, 60, 75, 90-soniyalardagi namunalar (12, 14, 20, 26).

```ops run
const { prom } = ops;
// ingest_points_total: har 15 soniyada scrape, qiymatlar notekis o'sadi
const db = new prom.TSDB();
db.load(`load 15s
  ingest_points_total{pod="a"} 0 3 7 12 14 20 26 33 39 44`);
const q = (e: string, t: number) => (prom.query(db, e, t) as any).result[0]?.value[1];
// t=100s, [1m] oyna: (40s, 100s] ichidagi namunalar: 45s=12, 60s=14, 75s=20, 90s=26
const first = 12, last = 26, n = 4, t0 = 45, t1 = 90, start = 40, end = 100, range = 60;
const result = last - first;                       // 14
const sampled = t1 - t0;                           // 45 s
const avg = sampled / (n - 1);                     // 15 s
const threshold = avg * 1.1;                       // 16.5 s
const toStart = t0 - start, toEnd = end - t1;      // 5 s, 10 s (ikkalasi ham chegaradan kichik: to'liq cho'ziladi)
const factor = (sampled + toStart + toEnd) / sampled;
console.log({ result, sampled, avg, threshold, toStart, toEnd, factor: +factor.toFixed(4) });
console.log("qo'lda increase:", +(result * factor).toFixed(4), " PromQL increase:", +q("increase(ingest_points_total[1m])", 100).toFixed(4));
console.log("qo'lda rate:    ", +(result * factor / range).toFixed(5), " PromQL rate:    ", +q("rate(ingest_points_total[1m])", 100).toFixed(5));
console.log("oddiy qiyalik (26-12)/45:", +(14 / 45).toFixed(5), " irate (oxirgi ikki nuqta 26-20)/15:", q("irate(ingest_points_total[1m])", 100));
```

```text
{
  "result": 14,
  "sampled": 45,
  "avg": 15,
  "threshold": 16.5,
  "toStart": 5,
  "toEnd": 10,
  "factor": 1.3333
}
qo'lda increase: 18.6667  PromQL increase: 18.6667
qo'lda rate:     0.31111  PromQL rate:     0.31111
oddiy qiyalik (26-12)/45: 0.31111  irate (oxirgi ikki nuqta 26-20)/15: 0.4
```

Natija 14 emas, 18.67: cho'zish oynaning qamrab olinmagan 15 soniyasini (5 soniya boshida, 10 soniya oxirida) o'sha o'rtacha tezlikda davom ettiradi. Ikkala chet ham `1.1 x 15 = 16.5` chegaradan kichik, shuning uchun to'liq cho'zildi va `rate` aynan oddiy qiyalikka teng: `14 / 45 = 0.31111`. `irate` esa faqat oxirgi ikki nuqtani ko'radi: `(26 - 20) / 15 = 0.4`.

### Chegara holatlari

Bir xil mantiq turli ma'lumotda: `steady` oyna to'liq qoplangan; `late` oyna ichida boshlangan (birinchi 4 namuna yo'q); `young` 1 dan boshlanadi (nolga cheklash); `linear` `[15s]` oynada bitta namuna; `cnt` qiymat 20 dan 3 ga tushgan (reset).

```ops run
const { prom } = ops;
const db = new prom.TSDB().load(`load 15s
  steady{a="b"} 0 3 7 12 14 20 26 33 39 44
  late{a="b"} _ _ _ _ 100 105 112 118 124 130
  young{a="b"} _ _ _ 1 6 11 16 21 26 31
  linear{a="b"} 0 10 20 30 40 50 60 70 80 90
  cnt{a="b"} 0 5 10 15 20 3 8 13 18 23`);
const cases: [string, number][] = [
  ["rate(steady[1m])", 100],      // oyna to'liq qoplangan: qiyalik
  ["rate(late[1m])", 100],        // qator oyna ichida boshlangan
  ["rate(young[1m])", 100],       // boshlanishi nolga yaqin: manfiy counter'ga cho'zilmaydi
  ["increase(linear[30s])", 105], // increase = rate x oyna
  ["rate(linear[15s])", 105],     // oynada bitta namuna
  ["increase(cnt[2m])", 135],     // reset
  ["resets(cnt[2m])", 135],
  ["irate(steady[1m])", 100],     // oxirgi ikki namuna
];
ops.table(cases.map(([e, t]) => { const r = (prom.query(db, e, t) as any).result; return { ifoda: e, t, natija: r.length ? +r[0].value[1].toFixed(4) : "(bo'sh)" }; }));
```

```text
 ifoda                 | t   | natija
-----------------------+-----+---------
 rate(steady[1m])      | 100 | 0.3111
 rate(late[1m])        | 100 | 0.3167
 rate(young[1m])       | 100 | 0.3222
 increase(linear[30s]) | 105 | 20
 rate(linear[15s])     | 105 | (bo'sh)
 increase(cnt[2m])     | 135 | 37.7143
 resets(cnt[2m])       | 135 | 1
 irate(steady[1m])     | 100 | 0.4
```

`rate(late[1m])` = 0.3167: birinchi namuna oyna boshidan 20 soniya keyin (chegara 16.5 dan katta), shuning uchun boshiga faqat `avg / 2 = 7.5` soniya qo'shildi: `increase = 12 x (30 + 7.5 + 10) / 30 = 19`, `rate = 19 / 60`. `rate(young[1m])`: birinchi qiymat 1, `result = 15`, `sampled = 45`, nolgacha masofa `45 x 1 / 15 = 3` soniya, ya'ni `toStart` 5 emas 3 ga cheklandi: manfiy counter'ga cho'zilmadi. `increase(linear[30s])` = 20 (oynada ikki namuna, 10 + 10 va to'liq cho'zish), bitta namuna bo'lsa (`[15s]`) natija yo'q. `increase(cnt[2m])` = 37.7143: `result = 23 - 10 = 13`, reset (20 dan 3 ga) uchun oldingi qiymat 20 qo'shildi: 33, keyin `(105 + 15 + 0) / 105` ga ko'paytirildi.

### Real namunalarni laboratoriyada qayta o'ynash

Yuqoridagi real Prometheus namunalarini (restart bilan) lab TSDB'ga yozamiz. `5m` qatorini qoldirdim: real server 4 daqiqa avvalgi ma'lumotga ham ega edi.

```ops run
const { prom } = ops;
// Real Prometheus 3.17 dan olingan namunalar (5 soniyalik scrape). Vaqt: birinchi namunadan soniya.
const vals = [612, 622, 632, 642, 652, 662, 672, 682, 692];
const pts: [number, number | "stale"][] = vals.map((v, i) => [i * 5, v]);
pts.push([45, "stale"]);
[10, 20, 28, 38, 48, 58, 68, 78, 88, 98, 108].forEach((v, i) => pts.push([65 + i * 5, v]));
const db = new prom.TSDB();
db.add("http_requests_total", { job: "ingest-api", route: "/v1/points" }, pts);
const T = 116.747;
const q = (e: string) => { const r = (prom.query(db, e, T) as any).result; return r.length ? String(r[0].value[1]) : "(bo'sh)"; };
const rows = ["http_requests_total", "resets(http_requests_total[5m])", "increase(http_requests_total[1m])", "rate(http_requests_total[1m])", "irate(http_requests_total[1m])", "rate(http_requests_total[30s])"];
ops.table(rows.map((e) => ({ ifoda: e, natija: q(e) })));
```

```text
 ifoda                             | natija
-----------------------------------+--------------------
 http_requests_total               | 108
 resets(http_requests_total[5m])   | 1
 increase(http_requests_total[1m]) | 106.32412000000001
 rate(http_requests_total[1m])     | 1.7720686666666665
 irate(http_requests_total[1m])    | 2
 rate(http_requests_total[30s])    | 2
```

Hamma raqam real serverdagi bilan bir xil. Laboratoriya `rate` ning bu "noqulay" holatini (restart bo'shlig'i, `avg / 2` ga cho'zish) ham to'g'ri qayta ishlaydi.

### sum(rate) va rate(sum)

Ikkita pod, ikkalasi sekundiga 0.667 so'rov (15 soniyada +10). `b` pod 60 va 75 soniya orasida restart bo'ldi (140 dan 5 ga tushdi).

```ops run
const { prom } = ops;
// Ikki pod, har biri sekundiga 0.667 so'rov (15 soniyada +10). b pod 60-75 soniya orasida restart bo'ldi.
const db = new prom.TSDB().load(`load 15s
  x_total{pod="a"} 0 10 20 30 40 50 60 70 80 90 100
  x_total{pod="b"} 100 110 120 130 140 5 15 25 35 45 55`);
const q = (e: string, t: number) => { const r = (prom.query(db, e, t) as any).result; return +r[0].value[1].toFixed(4); };
ops.table([
  { usul: "sum(rate(x_total[1m]))", t90: q("sum(rate(x_total[1m]))", 90), t150: q("sum(rate(x_total[1m]))", 150) },
  { usul: "rate(sum(x_total)[1m:15s])", t90: q("rate(sum(x_total)[1m:15s])", 90), t150: q("rate(sum(x_total)[1m:15s])", 150) },
  { usul: "sum(increase(x_total[1m]))", t90: q("sum(increase(x_total[1m]))", 90), t150: q("sum(increase(x_total[1m]))", 150) },
]);
```

```text
 usul                       | t90     | t150
----------------------------+---------+--------
 sum(rate(x_total[1m]))     | 1.2222  | 1.3333
 rate(sum(x_total)[1m:15s]) | 2.1111  | 1.3333
 sum(increase(x_total[1m])) | 73.3333 | 80
```

To'g'ri jami 1.333. `t = 150` da restart oynadan chiqib ketgan va hamma usul 1.333 beradi. `t = 90` da esa `rate(sum(...))` 2.111 (58% ko'p): jamlangan qator 180 dan 55 ga tushdi (pod `b` ning reset'i), `rate` buni butun jamlangan counter'ning reset'i deb o'qib 180 ni natijaga qo'shdi. `sum(rate(...))` har qatorda reset'ni alohida to'g'rilab keyin qo'shadi: 1.222. U ham 1.333 dan kichik, chunki restart paytida ulgurmagan o'sish hech qachon ko'rinmaydi, lekin xato kichik va yo'nalishi to'g'ri.

### Lookback va staleness

`a` qatori to'rt namunadan keyin staleness marker oladi (target o'chirilgan), `b` esa shunchaki namuna yozishni to'xtatadi (marker yo'q).

```ops run
const { prom } = ops;
// a: 60 soniyada staleness marker bilan tugaydi (target o'chirilgan); b: shunchaki namuna yozilmay qoldi (marker yo'q)
const db = new prom.TSDB().load(`load 15s
  metrik{n="a"} 1 2 3 4 stale
  metrik{n="b"} 1 2 3 4`);
const v = (e: string, t: number) => { const r = (prom.query(db, e, t) as any).result; return r.length ? r[0].value[1] : "-"; };
ops.table([59, 60, 61, 200, 344, 345].map((t) => ({
  t,
  "a (marker bor)": v('metrik{n="a"}', t),
  "b (marker yo'q)": v('metrik{n="b"}', t),
  "last_over_time(a[5m])": v('last_over_time(metrik{n="a"}[5m])', t),
})));
```

```text
 t   | a (marker bor) | b (marker yo'q) | last_over_time(a[5m])
-----+----------------+-----------------+-----------------------
 59  | 4              | 4               | 4
 60  | -              | 4               | 4
 61  | -              | 4               | 4
 200 | -              | 4               | 4
 344 | -              | 4               | 4
 345 | -              | -               | -
```

`b` ning oxirgi namunasi 45-soniyada: `t = 344` gacha ko'rinadi, `t = 345` da yo'q (`345 - 300 = 45`, oyna chap-ochiq, 45 endi kirmaydi). `a` marker yozilgan 60-soniyadan darhol yo'q, 5 daqiqa kutilmadi. Lekin `last_over_time(a[5m])` 4 ni ko'rsatadi: marker instant selector'ni o'chiradi, range selector esa oldingi namunalarni ko'radi.

### Vector matching

Xato nisbati: ikki tomonda ham `route` bo'yicha jamlash, `ignoring(code)` bilan pod ichidagi ulush va `group_left` bilan info metrika label'ini qo'shish.

```ops run
const { prom } = ops;
const db = new prom.TSDB().load(`load 15s
  http_requests_total{instance="a",route="/orders",code="200"} 0+10x40
  http_requests_total{instance="a",route="/orders",code="500"} 0+1x40
  http_requests_total{instance="a",route="/cart",code="200"} 0+20x40
  http_requests_total{instance="b",route="/orders",code="200"} 0+8x40
  http_requests_total{instance="b",route="/orders",code="500"} 0+4x40
  process_resident_memory_bytes{instance="a"} 150000000x40
  process_resident_memory_bytes{instance="b"} 210000000x40
  app_build_info{instance="a",version="1.4.2"} 1x40
  app_build_info{instance="b",version="1.4.2"} 1x40`);
const run = (title: string, e: string) => { console.log("# " + title + "\n" + e); try { prom.print(prom.query(db, e, 300), { digits: 3 }); } catch (x) { console.log("XATO: " + (x as Error).message); } console.log(""); };
run("1) bir xil label to'plami (route) bo'yicha nisbat", 'sum by (route) (rate(http_requests_total{code="500"}[1m])) / sum by (route) (rate(http_requests_total[1m]))');
run("2) ignoring(code): pod ichida nisbat", 'rate(http_requests_total{code="500"}[1m]) / ignoring(code) sum without (code) (rate(http_requests_total[1m]))');
run("3) group_left: xotiraga versiya label'ini qo'shish", "process_resident_memory_bytes * on(instance) group_left(version) app_build_info");
```

```text
# 1) bir xil label to'plami (route) bo'yicha nisbat
sum by (route) (rate(http_requests_total{code="500"}[1m])) / sum by (route) (rate(http_requests_total[1m]))
{route="/orders"}  0.217

# 2) ignoring(code): pod ichida nisbat
rate(http_requests_total{code="500"}[1m]) / ignoring(code) sum without (code) (rate(http_requests_total[1m]))
{instance="a", route="/orders"}  0.091
{instance="b", route="/orders"}  0.333

# 3) group_left: xotiraga versiya label'ini qo'shish
process_resident_memory_bytes * on(instance) group_left(version) app_build_info
{instance="a", version="1.4.2"}  150000000
{instance="b", version="1.4.2"}  210000000
```

1) Chap tomonda faqat `/orders` bor (500 kodli qatorlar faqat shu route'da), o'ng tomonda `/orders` va `/cart`. `/cart` ning chapda jufti yo'q, shuning uchun u natijadan tushdi: "bo'sh qaytdi" holatining kichik ko'rinishi. 2) `ignoring(code)` ikki tomonni `code` dan tashqari barcha label'lar bo'yicha juftlaydi: `a` pod'ida 5xx ulushi 0.091, `b` da 0.333. 3) `group_left(version)` chap tomon (xotira, ko'p) qatorlarini saqlaydi va o'ng tomondan `version` ni ko'chiradi. `app_build_info` kabi qiymati doim 1 bo'lgan "info" metrikalari aynan shu uchun mavjud.

Deploy paytida eski va yangi versiya qatorlari birga turib qolishi odatiy hodisa, va bu juftlashni buzadi:

```ops run
const { prom } = ops;
// Deploy paytida eski va yangi versiya app_build_info qatorlari birga turib qoldi (a pod'i uchun ikkita versiya).
const db = new prom.TSDB().load(`load 15s
  process_resident_memory_bytes{instance="a"} 150000000x40
  process_resident_memory_bytes{instance="b"} 210000000x40
  app_build_info{instance="a",version="1.4.2"} 1x40
  app_build_info{instance="a",version="1.4.3"} 1x40
  app_build_info{instance="b",version="1.4.2"} 1x40`);
const run = (title: string, e: string) => {
  console.log("# " + title + "\n" + e);
  try { prom.print(prom.query(db, e, 300), { digits: 3 }); } catch (x) { console.log("xato: " + (x as Error).message.split(";").pop()); }
  console.log("");
};
run("1) o'ng tomonda bir nechta qator: xato", "process_resident_memory_bytes * on(instance) group_left(version) app_build_info");
run("2) o'ng tomonni yagona qilish: faqat yangi versiya", 'process_resident_memory_bytes * on(instance) group_left(version) app_build_info{version="1.4.3"}');
run("3) taqqoslash filtr: shartga mos qator qoladi", "process_resident_memory_bytes > 200000000");
run("4) bool: har bir qator uchun 0 yoki 1, nom tushadi", "process_resident_memory_bytes > bool 200000000");
```

```text
# 1) o'ng tomonda bir nechta qator: xato
process_resident_memory_bytes * on(instance) group_left(version) app_build_info
xato: many-to-many matching not allowed: matching labels must be unique on one side

# 2) o'ng tomonni yagona qilish: faqat yangi versiya
process_resident_memory_bytes * on(instance) group_left(version) app_build_info{version="1.4.3"}
{instance="a", version="1.4.3"}  150000000

# 3) taqqoslash filtr: shartga mos qator qoladi
process_resident_memory_bytes > 200000000
process_resident_memory_bytes{instance="b"}  210000000

# 4) bool: har bir qator uchun 0 yoki 1, nom tushadi
process_resident_memory_bytes > bool 200000000
{instance="a"}  0
{instance="b"}  1
```

Xato "bitta" tomonda `a` uchun ikkita qator borligidan. Yechim: o'ng tomonni yagona qilish (yangi versiyani tanlash yoki eski qatorni tozalash). Jamlash (`max by (instance)`) bu yerda yordam bermaydi, chunki `version` label'i yo'qoladi. Filtr va `bool` farqi 3 va 4 qatorda: filtr shartga mos qatorni o'z qiymati bilan qoldiradi, `bool` har qator uchun 0 yoki 1 beradi.

### step va oyna: ko'rinmas portlash

Counter 30 soniyalik portlash oldi (1000-1030 soniyalar). `rate[1m]` ni `step` 60 va 300 soniya bilan chizamiz:

```ops run
const { prom } = ops;
// 15 soniyalik scrape; counter har sekundda 1 ga oshadi, lekin 1000-1030 soniyalarda qisqa portlash: +300
const pts: [number, number][] = [];
let v = 0;
for (let t = 0; t <= 2400; t += 15) {
  v += t > 1000 && t <= 1030 ? 150 : 15;
  pts.push([t, v]);
}
const db = new prom.TSDB();
db.add("jobs_total", { job: "worker" }, pts);
const grid = (step: number) => {
  const rr = prom.queryRange(db, "rate(jobs_total[1m])", { start: 300, end: 2400, step }) as any;
  const vals: [number, number][] = rr.result[0].values;
  return { max: +Math.max(...vals.map((x) => +x[1])).toFixed(3), n: vals.length };
};
const g1 = grid(60), g2 = grid(300);
ops.table([
  { step: "60s", nuqtalar: g1.n, "eng katta rate": g1.max },
  { step: "300s", nuqtalar: g2.n, "eng katta rate": g2.max },
]);
console.log("burst bor-yo'qligini 5 daqiqalik oyna ko'radi:", +((prom.query(db, "rate(jobs_total[5m])", 1200) as any).result[0].value[1]).toFixed(3));
```

```text
 step | nuqtalar | eng katta rate
------+----------+----------------
 60s  | 36       | 7
 300s | 8        | 1
burst bor-yo'qligini 5 daqiqalik oyna ko'radi: 1.947
```

`step = 60s` bilan portlash ko'rinadi (eng katta rate 7), `step = 300s` bilan esa nuqtalar portlashni qamrab olgan oynalarga tushmaydi va faqat fon (1) ko'rinadi. 5 daqiqalik oyna portlashni ushlaydi (1.947), lekin silliqlab: qisqa spike o'rtacha tezlikka qo'shilib past ko'rinadi. Oyna tanlash har doim kompromiss.

### Mashq: increase'ni o'zingiz yozing

Hozirgacha o'rganganlarimizni birlashtiramiz. `increase(samples, rangeStart, rangeEnd)` funksiyasini yozing: oyna ichidagi namunalar ro'yxatidan PromQL'dagi `increase` qiymatini hisoblaydi. Starter oddiy `oxirgi - birinchi` ni qaytaradi: u cho'zishni ham, reset'ni ham bilmaydi.

```ops run
// samples: oyna (rangeStart, rangeEnd] ichidagi [vaqt (s), qiymat] juftliklari, vaqt bo'yicha tartiblangan.
// Natija: increase(x[oyna]) qiymati yoki undefined (oynada ikkitadan kam namuna).
function increase(samples: [number, number][], rangeStart: number, rangeEnd: number): number | undefined {
  const n = samples.length;
  if (n < 2) return undefined;
  // TODO: counter reset'larni hisobga oling (qiymat kamaysa, oldingi qiymatni qo'shing)
  // TODO: oyna chetlariga cho'zish (extrapolation): 1.1 x o'rtacha interval chegarasi va nolga cheklash
  return samples[n - 1][1] - samples[0][1];
}

console.log(increase([[45, 12], [60, 14], [75, 20], [90, 26]], 40, 100));
```

```ops test
const STEP = 15;
const DATA: Record<string, (number | null)[]> = {
  steady: [0, 3, 7, 12, 14, 20, 26, 33, 39, 44],
  late: [null, null, null, null, 100, 105, 112, 118, 124, 130],
  young: [null, null, null, 1, 6, 11, 16, 21, 26, 31],
  cnt: [0, 5, 10, 15, 20, 3, 8, 13, 18, 23],
};
const lines = Object.entries(DATA).map(([k, v]) => `  ${k}{a="b"} ${v.map((x) => (x === null ? "_" : x)).join(" ")}`);
const db = new ops.prom.TSDB().load("load 15s\n" + lines.join("\n"));
// (t - range, t] oynasidagi namunalar, xuddi PromQL kabi chap-ochiq.
const win = (name: string, range: number, t: number): [number, number][] =>
  DATA[name].flatMap((v, i) => (v !== null && i * STEP > t - range && i * STEP <= t ? [[i * STEP, v] as [number, number]] : []));
const mine = (name: string, range: number, t: number) => increase(win(name, range, t), t - range, t);
const ref = (name: string, range: number, t: number) => {
  const r = (ops.prom.query(db, `increase(${name}[${range}s])`, t) as any).result;
  return r.length ? (r[0].value[1] as number) : undefined;
};
const same = (a: number | undefined, b: number | undefined) => (a === undefined || b === undefined ? a === b : Math.abs(a - b) < 1e-9);

check("steady, t=100, [1m]: 14 x 60/45 = 18.667 (ikkala chetga to'liq cho'zish)", () => Math.abs((mine("steady", 60, 100) ?? 0) - 18.6667) < 1e-3);
check("late, t=100: boshi uzoq bo'lsa interval/2 gacha cho'ziladi (19)", () => Math.abs((mine("late", 60, 100) ?? 0) - 19) < 1e-9);
check("young, t=100: nolga cheklash (19.333)", () => Math.abs((mine("young", 60, 100) ?? 0) - 19.3333) < 1e-3);
check("cnt, t=135, [2m]: reset hisobga olinadi (37.714)", () => Math.abs((mine("cnt", 120, 135) ?? 0) - 37.7143) < 1e-3);
check("oynada bitta namuna yoki namuna yo'q: undefined", () => increase([[45, 12]], 40, 100) === undefined && increase([], 40, 100) === undefined);
check("ops.prom.query bilan hamma qator, oyna va vaqt bo'yicha mos", () => {
  for (const name of Object.keys(DATA)) for (const range of [30, 60, 120]) for (let t = 60; t <= 135; t += 15) {
    if (!same(mine(name, range, t), ref(name, range, t))) return false;
  }
  return true;
});
```

## Qachon qo'llamaslik kerak

- **Alert uchun `irate`.** U bitta ikki nuqtali farqqa qaraydi: tasodifiy scrape alert'ni yoqib-o'chiradi. Alert va SLO uchun `rate` (kamida 4 scrape interval oyna).
- **Gauge'ga `rate` yoki counter'ga `deriv`.** `rate` counter uchun, `deriv` va `delta` gauge uchun. Aralashtirsangiz natija ma'nosiz bo'ladi, Prometheus 3.x esa `info` annotation bilan ogohlantiradi.
- **`rate(sum(...))`.** Jamlangan counter'dagi reset butun natijani buzadi. Avval `rate`, keyin `sum`.
- **Qisqa oyna va katta `step`.** `step` oynadan katta bo'lsa, nuqtalar orasidagi hodisalar ko'rinmaydi; oyna `step` dan kichik bo'lmasin.
- **PromQL'ni hodisalarni hisoblash uchun ishlatish.** `increase` natijasi kasr bo'ladi (cho'zish tufayli): "aynan 100 ta so'rov" kabi aniq son kerak bo'lsa, log yoki billing hisobi kerak, Prometheus emas.
- **Juda keng regex va cheksiz oyna.** `{__name__=~".+"}` yoki `[30d]` oynali so'rovlar Prometheus xotirasi va CPU'sini yeydi; kerak bo'lsa recording rule (108-dars).

## Production'da

Nimani o'lchash:

- Dashboard va alert'larda har joyda `rate(...[$__rate_interval])` (Grafana) yoki kamida `[5m]` ishlating; 15 soniyalik scrape bilan `[1m]` ham ishlaydi, lekin bitta tushib qolgan scrape'ga chidamsiz.
- So'rov qimmat bo'lsa, `prometheus_engine_query_duration_seconds` va `/api/v1/query` javobidagi `stats` ni ko'ring; og'ir ifodalarni recording rule'ga ko'chiring.
- Natijani tekshirish uchun `promtool test rules`: kiruvchi qatorlarni (`input_series`) va kutilgan qiymatni yozing, CI'da ishga tushiring. Laboratoriya va real Prometheus bir xil natija beradi.

Sozlash va checklist:

- `rate` oynasi `step` dan va scrape interval'ning 4 baravaridan kichik bo'lmasin.
- Counter'ni `_total` bilan nomlang (94-dars) va hech qachon uning "xom" qiymatini grafikka chiqarmang: faqat `rate` yoki `increase`.
- `group_left` kerak bo'lsa, "bitta" tomon label to'plami bo'yicha **yagona** ekanini tekshiring (deploy paytida ikki versiya birga turishi mumkin).
- Hisob-kitobni so'rovdan oldin PromQL'da emas, recording rule'da bir marta bajaring: dashboard har ochilganda qayta hisoblamasin.
- Staleness'ni hisobga oling: `absent(metric)` yoki `up == 0` bilan "yo'q bo'lgan" qatorlarni alert qiling, chunki target o'lganda qator instant so'rovdan darhol yo'qoladi.

## Xulosa

- PromQL ifodasi bitta vaqt nuqtasida baholanadi; range query shu baholashni `step` bilan takrorlaydi. Oyna chap-ochiq `(t - oyna, t]`.
- Instant selector oxirgi namunani 5 daqiqalik lookback delta ichida qidiradi; staleness marker qatorni darhol o'chiradi, range funksiyalar esa namunalarni ko'raveradi.
- `rate` va `increase` oyna chetlariga cho'zadi (1.1 x o'rtacha interval qoidasi, nolga cheklash) va counter reset'ni o'zi to'g'rilaydi; `irate` oxirgi ikki namuna, shovqinli.
- Avval `rate`, keyin `sum`; `rate(sum(...))` reset'larni noto'g'ri hisoblaydi.
- Binary operator'lar label to'plami bo'yicha juftlaydi; `on`, `ignoring`, `group_left` bilan boshqariladi, "bitta" tomon yagona bo'lishi shart.
