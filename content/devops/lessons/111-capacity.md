---
n: 111
slug: capacity
title: "Capacity planning va load testing"
summary: "Servis nechta pod va worker bilan yuk ko'taradi? Little qonuni (L = lambda x W) bir vaqtda ochiq so'rovlar sonini beradi, M/M/c navbat modeli esa nega latency yuklama 70-80% dan keyin keskin o'sishini (hockey stick) ko'rsatadi. Open va closed yuklama modellari (k6 arrival-rate executor'lari), coordinated omission, k6 thresholds, test turlari (smoke, load, stress, spike, soak, breakpoint). Timeout bilan retry navbat chegarasisiz retry storm hosil qilishi va queueLimit (load shedding) bilan tiklanishi. Zaxira (headroom) va zona yo'qolishini hisobga olgan pod sonini hisoblash. Hamma raqam laboratoriya modelidan, k6 esa shu muhitda o'rnatilmagan."
duration: 60
sources:
  - id: sre-managing-load
    note: "Yuk balansi, autoscaling va ortiqcha yukni boshqarish mavzulari umumiy yo'nalish sifatida (sayt bu muhitdan ochilmadi, bobning aniq matniga tayanilmagan)"
  - id: k6
    note: "Thresholds sintaksisi, open va closed modellar, constant-arrival-rate va ramping-arrival-rate executor'lari, VU pre-allocation, yuklama test turlari"
  - id: little-law
    note: "Little qonuni L = lambda W: barqaror tizimda o'rtacha ichkaridagi miqdor, kirish tezligi va o'rtacha kutish vaqti orasidagi bog'liqlik"
quiz:
  - q: "`ingest-api` 150 rps qabul qiladi va o'rtacha javob vaqti 200 ms. Little qonuniga ko'ra o'rtacha nechta so'rov bir vaqtda tizim ichida bo'ladi va bu raqam nima uchun kerak?"
    options:
      - "750 ta: 150 ni 0.2 ga bo'lish kerak, bu kerakli pool o'lchamini beradi"
      - "150 ta: bir soniyada kelgan so'rovlar soni, bu worker sonini bildiradi"
      - "30 ta: L = lambda x W; pool va worker soni shundan kam bo'lsa navbat o'sadi"
      - "60 ta: L = 2 x lambda x W, chunki har so'rov kirishda ham, chiqishda ham sanaladi"
    answer: 2
    explain: "L = lambda x W = 150 x 0.2 = 30. Bu o'rtacha qiymat va uni chegara emas, minimum deb o'qing: pool 30 ta bo'lsa o'rtacha yukda ham navbat paydo bo'ladi, cho'qqida esa ancha ko'p kerak. Boshqa variantlar formulani noto'g'ri qo'llagan: bo'lish yoki ikkiga ko'paytirish Little qonunida yo'q."
  - q: "8 worker, har so'rov o'rtacha 50 ms. CPU grafigi 94% ni ko'rsatmoqda va p99 sekundga yaqin. Jamoa 'CPU hali 100% emas, yetadi' deydi. Nima noto'g'ri?"
    options:
      - "rho 1 ga yaqinlashganda kutish keskin o'sadi, shuning uchun 70-80% da kengaytiriladi"
      - "Hech narsa: p99 sekundga yaqin bo'lishi CPU'ga bog'liq emas, 100% gacha zaxira bor"
      - "CPU'da kutish faqat 100% dan keyin paydo bo'ladi, shungacha so'rovlar navbatsiz ishlaydi"
      - "Sekinlik sababi faqat GC pauzasi: 50 ms li so'rovlarda navbat hosil bo'lmaydi"
    answer: 0
    explain: "Laboratoriyada 150 rps uchun rho 0.94 va P(kutish) 0.81. Latency egri chizig'i chiziqli emas: hockey stick shaklida. 100% ga yetmasdan oldin ham kutish qo'shiladi, chunki so'rovlar tasodifiy keladi va worker band bo'lishi mumkin. Shuning uchun p99 'yetadi' deyishdan ancha oldin buziladi."
  - q: "k6'da `constant-vus` (closed model) bilan server 4 baravar sekinlashgan paytda test natijasi 'p99 yaxshi' chiqdi. Open modelda (`constant-arrival-rate`) esa p99 bir necha soniya. Qaysi biri to'g'ri va nega?"
    options:
      - "Closed model to'g'ri: VU javobni kutgani uchun u real internet trafigiga o'xshaydi"
      - "Ikkalasi ham to'g'ri: farq tasodifiy, testni ko'p marta takrorlasa yo'qoladi"
      - "Open model xato: server sekinlashganda k6 ortiqcha so'rov yuborib, p99 ni buzadi"
      - "Open model: closed model sekin serverga yukni o'zi kamaytirib, og'riqni yashiradi"
    answer: 3
    explain: "Closed modelda VU oldingi iteratsiya tugamaguncha keyingisini boshlamaydi, shuning uchun server sekinlashsa test o'zi yukni kamaytiradi. Real internetdan keladigan trafik (alohida odamlar) server holatiga qaramaydi, shuning uchun ularni arrival-rate bilan modellash aniqroq. Modelda: 100 rps open bilan 6183 so'rov va p99 12 s, closed bilan 4686 so'rov va p99 0.5 s."
  - q: "Servisda timeout 0.5 s va 3 ta retry bor, `queueLimit` yo'q. 10 soniyalik cho'qqi o'tib ketdi, yuk esa normal darajaga qaytdi, lekin throughput nolga yaqin qoldi. Sabab nima?"
    options:
      - "Retry'lar navbatni behuda ish bilan to'ldiradi va tizim o'zini tiklay olmaydi"
      - "Autoscaler cho'qqidan keyin pod'larni keskin kamaytirgani uchun sig'im yetmay qolgan"
      - "k6 cho'qqi tugagandan keyin ham o'sha yukni beradi, shuning uchun navbat bo'shamaydi"
      - "PostgreSQL pool'idagi ulanishlar cho'qqi paytida yopilib, qayta ochilmay qolgan"
    answer: 0
    explain: "Navbatdagi so'rov mijoz timeout bergandan keyin ham ishlanadi (behuda ish), mijoz esa retry yuboradi. Kirish tezligi haqiqiy yuk plus retry'lar bo'lib qoladi va navbat o'sib boradi. `queueLimit` ortiqchani darhol rad etadi (503), navbat qisqaradi va tizim tiklanadi. Modelda queueLimit 20 bilan 60-soniyada throughput normal."
  - q: "3000 rps cho'qqi, bitta pod 200 rps ko'taradi, 30% zaxira va 3 zona kerak, bitta zona butunlay tushsa ham yetishi shart. Nechta pod?"
    options:
      - "15: 3000 / 200, chunki zaxira zonalarning o'zida allaqachon bor"
      - "22: 3000 / (200 x 0.7), zonalar orasida teng bo'linsa yetadi"
      - "33: har zonada 11, chunki qolgan ikki zona 22 pod berishi kerak"
      - "45: har zonada 15, chunki har zona butun cho'qqini o'zi ko'tarishi kerak"
    answer: 2
    explain: "15 ta pod faqat o'rtacha cho'qqi. 30% zaxira bilan 3000 / (200 x 0.7) = 21.4, ya'ni 22. Zona tushganda qolgan ikki zonada 22 ta pod bo'lishi kerak: har zonada 11. Jami 3 x 11 = 33. Bu N+1 zona qoidasi: narx 15 ta podga nisbatan 2.2 baravar."
  - q: "Smoke test nima uchun qilinadi va nega stress testdan oldin keladi?"
    options:
      - "Tizimni sindirish nuqtasini topadi, keyin stress test funksiyalarni tekshiradi"
      - "Kam yukda skript va tizim to'g'ri ishlashini tekshirib, asos yaratadi"
      - "Uzoq yukda xotira oqishini topadi, shundan keyin stress testga o'tiladi"
      - "Keskin sakrashga chidamni tekshiradi, shu sababli stress testdan oldin keladi"
    answer: 1
    explain: "k6 hujjatida tavsiya: avval smoke, keyin average-load, so'ng stress, spike, soak va breakpoint. Skript yoki test muhitidagi xato katta yuk testida tizim muammosi bo'lib ko'rinadi va vaqt yo'qotiladi."
task:
  title: "Worker va pod sonini hisoblash"
  prompt: |
    Ikkita funksiya yozing:

    - `workersNeeded(lambda, serviceTime, targetRho)` - kirish tezligi `lambda` (rps), o'rtacha xizmat vaqti `serviceTime` (soniya) va maqsadli yuklama `targetRho` (masalan 0.7) uchun kerakli minimal worker sonini qaytaradi: `ceil(lambda x serviceTime / targetRho)`.
    - `capacityPlan(peakRps, perPodRps, headroom, zones)` - `{ base, withHeadroom, perZone, total }` qaytaradi. `base = ceil(peakRps / perPodRps)`, `withHeadroom = ceil(peakRps / (perPodRps x (1 - headroom)))`. `zones` 1 bo'lsa `perZone = withHeadroom`, `total = withHeadroom`. `zones` 2 va undan ko'p bo'lsa bitta zona yo'qolganda ham yetishi uchun `perZone = ceil(withHeadroom / (zones - 1))`, `total = perZone x zones`.

    Starter zaxirani ham, zonani ham hisobga olmaydi. Testlar natijani qo'lda hisoblangan qiymatlar va `ops.load.capacity` bilan solishtiradi.
  lang: ts
  starter: |
    // Kerakli worker soni: lambda * S / targetRho, butun songa yuqoriga yaxlitlanadi.
    function workersNeeded(lambda: number, serviceTime: number, targetRho: number): number {
      // TODO: targetRho ni hisobga oling
      return Math.ceil(lambda * serviceTime);
    }

    // Pod soni: zaxira va zona yo'qolishini hisobga olib.
    function capacityPlan(peakRps: number, perPodRps: number, headroom: number, zones: number) {
      const base = Math.ceil(peakRps / perPodRps);
      // TODO: withHeadroom, perZone, total
      return { base, withHeadroom: base, perZone: base, total: base };
    }

    console.log(workersNeeded(150, 0.05, 0.7));
    console.log(capacityPlan(3000, 200, 0.3, 3));
  solution: |
    // Kerakli worker soni: lambda * S / targetRho, butun songa yuqoriga yaxlitlanadi.
    function workersNeeded(lambda: number, serviceTime: number, targetRho: number): number {
      return Math.ceil((lambda * serviceTime) / targetRho);
    }

    // Pod soni: zaxira va zona yo'qolishini hisobga olib.
    function capacityPlan(peakRps: number, perPodRps: number, headroom: number, zones: number) {
      const base = Math.ceil(peakRps / perPodRps);
      const withHeadroom = Math.ceil(peakRps / (perPodRps * (1 - headroom)));
      const perZone = zones > 1 ? Math.ceil(withHeadroom / (zones - 1)) : withHeadroom;
      const total = zones > 1 ? perZone * zones : withHeadroom;
      return { base, withHeadroom, perZone, total };
    }

    console.log(workersNeeded(150, 0.05, 0.7));
    console.log(capacityPlan(3000, 200, 0.3, 3));
  solutionNotes: |
    - `lambda x serviceTime` Little qonuni bo'yicha o'rtacha band worker soni. Uni `targetRho` ga bo'lish worker'larning ulushi 70% atrofida qolishini ta'minlaydi, ya'ni navbat egri chizig'ining tekis qismida.
    - Zaxira bo'luvchi sifatida qo'llanadi: `perPodRps x (1 - headroom)`. `peakRps x (1 + headroom)` emas, chunki 30% zaxira pod'ning 30% bo'sh turishi, 1.3 baravar ko'p yuk emas.
    - Bitta zona tushsa qolgan `zones - 1` zona jami `withHeadroom` ni ko'tarishi kerak, shuning uchun `perZone` ni `zones - 1` ga bo'lamiz, jami esa `perZone x zones`.
    - `Math.ceil` har bosqichda: pod yoki worker kasr bo'lmaydi.
  checklist:
    - "workersNeeded targetRho ga bo'lib, yuqoriga yaxlitlaydi"
    - "Zaxira pod ko'taradigan yukni kamaytiradi (1 - headroom), cho'qqini oshirmaydi"
    - "Ko'p zonali holatda perZone zones - 1 ga bo'linadi"
    - "Bitta zonali holatda total withHeadroom ga teng"
---

## Muammo

`ingest-api` kunduzi 120 rps qabul qiladi va 8 ta worker bilan p99 latency 250 ms atrofida ishlaydi. Marketing yangi trekerlar partiyasini yoqdi, trafik 150 rps ga chiqdi. Dashboard'da CPU 94%, bu "hali 100% emas" ko'rinadi, lekin p99 bir soniyaga yaqinlashdi, mijozlarning timeout'i ishga tushdi, ular retry yuboradi va trafik yana oshadi. Yarim soatdan keyin yuk normalga qaytsa ham `ingest-api` javob bermay turibdi: navbat ichida hech kimga kerak bo'lmagan so'rovlar. Boshqa servisda esa teskari holat: jamoa "har ehtimolga qarshi" 40 ta pod ushlab turibdi, haqiqiy cho'qqi esa 12 ta podga yetadi, qolgani oyiga ming dollarlab xarajat.

Ikkala holatda ham javob "tajribada ko'ramiz" emas. Servisning sig'imini hisoblash mumkin: ichkaridagi so'rovlar soni, navbat egri chizig'i, zaxira va zona yo'qolishi uchun formulalar bor. Keyin bu hisobni yuklama testi bilan tekshiramiz, chunki model real tizimning ba'zi nozik joylarini (GC, ulanish puli, sovuq cache) bilmaydi. Bu dars sig'imni qanday hisoblash va qanday sinash kerakligini ko'rsatadi, 112-darsda esa shu hisob buzilganda tizim o'zini qanday tutishini chaos tajribalari bilan sinaymiz.

## Asosiy g'oya

### Little qonuni: ichkarida nechta so'rov bor

Little 1961 yilda isbotlagan qonun juda oddiy: barqaror tizimda ichkaridagi o'rtacha miqdor `L` kirish tezligi `lambda` va har birining o'rtacha tizimda o'tkazgan vaqti `W` ko'paytmasiga teng: `L = lambda x W`. Qonun taqsimotga bog'liq emas: so'rovlar qanday kelishi yoki xizmat vaqti qanday tarqalganidan qat'i nazar o'rinli. Shuning uchun uni hamma joyda qo'llash mumkin.

`ingest-api` 150 rps qabul qilsa va o'rtacha javob vaqti 200 ms bo'lsa, ichkarida o'rtacha `150 x 0.2 = 30` ta so'rov bor. Bu raqam to'g'ridan-to'g'ri resurslarga aylanadi: PostgreSQL connection pool'i, Node.js'da bir vaqtda ochiq socket'lar soni, kubelet'dagi ochiq fayl deskriptorlari. Pool 20 ta bo'lsa, o'rtacha yukda ham so'rovlar pool uchun navbatda turadi. Ikkinchi qo'llanish: faqat band worker'lar. Har so'rov o'rtacha 50 ms CPU ishlatsa, band worker'lar o'rtacha `150 x 0.05 = 7.5` ta. 8 ta worker bilan bu 94% band degani.

### Navbat: nega latency chiziqli o'smaydi

So'rovlar tekis oraliqlarda emas, tasodifiy keladi. Hatto o'rtacha yuk worker sig'imidan past bo'lsa ham, ba'zan bir vaqtda bir nechta so'rov keladi va barcha worker'lar band bo'ladi. Navbat nazariyasi buni M/M/c modeli bilan hisoblaydi (Poisson kelish, eksponensial xizmat vaqti, `c` ta worker). Asosiy ko'rsatkich `rho = lambda x S / c`, ya'ni worker'larning o'rtacha bandligi. `rho` 1 ga yaqinlashganda kutish vaqti keskin o'sadi. Grafikda bu "hockey stick" (xokkey tayog'i) shakli: uzoq vaqt tekis, keyin keskin yuqoriga.

Bundan amaliy qoida: sig'imni 100% ga emas, `rho` 0.6-0.75 atrofiga mo'ljallang. Bu qiymat qat'iy qonun emas: xizmat vaqti tebranishi katta bo'lsa (lognormal, yuqori p99) egri chiziq ertaroq buziladi. Aniq chegarani laboratoriyada o'z servisingizning xizmat vaqti taqsimoti bilan topasiz va yuklama testi bilan tasdiqlaysiz.

### Open va closed yuklama modellari

Yuklama testi ikki xil usulda yuk beradi. **Closed model**: har virtual foydalanuvchi (VU) javobni olib, keyin yangi so'rov yuboradi. Server sekinlashsa, VU'lar kutib turadi va test o'zi yukni kamaytiradi. k6 hujjatida bu muammo coordinated omission deb nomlanadi. **Open model**: so'rovlar tizim holatidan mustaqil, belgilangan tezlikda keladi. k6 buni arrival-rate executor'lari (`constant-arrival-rate`, `ramping-arrival-rate`) bilan amalga oshiradi.

Internetdan keladigan trafik (GPS trekerlar, brauzerlar) server sekinlashganini bilmaydi va yuborishda davom etadi, shuning uchun capacity va overload testlari uchun open model aniqroq. Closed model ichki servis chaqiruvlarini yoki cheklangan foydalanuvchi sonini (masalan, 50 operator) modellash uchun mos.

### k6 va test turlari

k6 JavaScript skriptidagi `options` yuklamani belgilaydi. Open model uchun:

```js
export const options = {
  scenarios: {
    ingest: {
      executor: 'constant-arrival-rate',
      rate: 150,            // har timeUnit ichida boshlanadigan iteratsiyalar
      timeUnit: '1s',
      duration: '5m',
      preAllocatedVUs: 50,  // oldindan tayyorlangan VU'lar
      maxVUs: 200,          // kerak bo'lsa shu chegaragacha qo'shiladi
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500'],
  },
};
```

Hujjat bo'yicha threshold muvaffaqiyatsiz bo'lsa k6 noldan farqli exit kod bilan tugaydi, shuning uchun uni CI'da darvoza sifatida ishlatish mumkin (36-darsda sifat darvozalari). Arrival-rate executor iteratsiyalar tezligini o'zi boshqaradi, shuning uchun iteratsiya oxiriga `sleep()` qo'yish shart emas. `preAllocatedVUs` yetarli bo'lmasa k6 `maxVUs` gacha qo'shimcha VU ochadi; `maxVUs` ham yetmasa, k6 kerakli tezlikni ushlay olmaydi va iteratsiyalarni tashlab yuboradi (`dropped_iterations`): kerakli VU soni iteratsiya davomiyligiga bog'liq va ko'pincha sinov-xato bilan topiladi (aynan Little qonuni: VU soni = rate x iteratsiya vaqti).

Test turlari k6 hujjatidagi bo'yicha: **smoke** (kam yuk, skript va minimal holat to'g'riligi), **average-load** (odatiy production yuki), **stress** (o'rtachadan yuqori yuk), **soak** (uzoq muddat, soatlar, sizib ketish va degradatsiyani topish), **spike** (qisqa va keskin ko'tarilish), **breakpoint** (yuk tizim buzilguncha oshiriladi, sig'im chegarasini topish uchun). Tavsiya: smoke bilan boshlang, keyin oldinga o'ting, load patternni sodda tuting (ko'tarilish, plato, tushish).

## Chuqurroq: retry storm, load shedding va zaxira

### Timeout, retry va behuda ish

Mijoz `timeout` bersa, server bu so'rovni bilmaydi: u navbatda turgan bo'lsa ham keyin ishlanadi. Natijada ikki zarar: server natijasi hech kimga kerak bo'lmagan ish qiladi (behuda ish), mijoz esa retry bilan yangi so'rov yuboradi. Navbat uzunlashgani sari ko'proq so'rov timeout bo'ladi, ko'proq retry keladi. Bu qaytar aloqa: yuk normaga qaytgandan keyin ham navbat o'zi bo'shamaydi, chunki kirish tezligi (asl yuk plus retry'lar) hamon sig'imdan yuqori. Shu holat retry storm deb ataladi.

Davo navbatni cheklash: `queueLimit` dan oshgan so'rovni darhol 503 bilan rad etish (load shedding). Rad etilgan so'rov worker vaqtini yemaydi, navbat qisqa qoladi va qabul qilingan so'rovlar tez javob oladi. Tashqi qatlamda esa retry'lar ketma-ket emas, exponential backoff va jitter bilan bo'lishi kerak. Laboratoriya modelida bu ikkalasi ham bor.

### Zaxira (headroom) va zona yo'qolishi

Hisoblash tartibi: (1) cho'qqi rps (o'lchangan va o'sish prognozi), (2) bitta pod sinalgan holda `rho` 0.7 atrofida ko'taradigan rps, (3) zaxira ulushi (deploy paytida pod'larning bir qismi ishlamaydi, HPA kech sezadi, 71-darsda), (4) zona yoki node yo'qolganda qolganlar hammasini ko'tarishi. 75-darsda yuqori mavjudlik: agar 3 zonadan biri tushsa, qolgan ikkitasida yuk 1.5 baravar oshadi. Shuning uchun zona soni `z` bo'lsa va butun yuk `withHeadroom` ta pod talab qilsa, har zonada `ceil(withHeadroom / (z - 1))` pod kerak.

Bu hisob qimmat: 15 ta oddiy pod o'rniga 33 ta. Qarorni xavf bilan solishtiring: zona yo'qolishi bilan ishlash shartmi, yoki SLO (106-107-darslar) buni talab qilmaydi? Cho'qqi kamdan-kam bo'lsa, qolgan farqni autoscaling (HPA, 71-dars, node autoscaling, 73-dars) yopadi, lekin ular sekin ishlaydi: yangi node daqiqalar oladi, spike esa soniyalarda keladi.

## Misol: Little, hockey stick, open va closed, retry storm

### Little qonuni va M/M/c

Quyidagi blok `150` rps va 50 ms xizmat vaqti uchun worker soniga qarab kutish ehtimoli va latency'ni M/M/c formulasi (Erlang C) bilan hisoblaydi. Birinchi qator Little qonuni.

```ops run
console.log(ops.load.littles({ lambda: 150, W: 0.2 }));
const rows: any[] = [];
for (const c of [8, 9, 10, 12]) {
  const m: any = ops.load.mmc({ lambda: 150, mu: 20, c });
  rows.push({ workers: c, rho: +m.rho.toFixed(3), "P(kutish)": +m.pWait.toFixed(2), "W ms": Math.round(m.W * 1000), "kutish p99 ms": Math.round(m.wqP99 * 1000) });
}
ops.table(rows);
```

```text
{
  "L": 30,
  "lambda": 150,
  "W": 0.2
}
 workers | rho   | P(kutish) | W ms | kutish p99 ms
---------+-------+-----------+------+---------------
 8       | 0.938 | 0.81      | 131  | 439
 9       | 0.833 | 0.51      | 67   | 131
 10      | 0.75  | 0.31      | 56   | 68
 12      | 0.625 | 0.1       | 51   | 25
```

Little qonuni 30 ta ichkaridagi so'rovni beradi (`L`). Jadvalda `mu = 20` bir worker sekundiga 20 so'rov (50 ms) degani. 8 worker bilan `rho` 0.94: so'rovlarning 81% i worker kutadi, kutishning p99 qismi 439 ms. Faqat 2 ta worker qo'shsak (10 ta, `rho` 0.75), P(kutish) 0.31 ga, kutish p99 esa 68 ms ga tushadi. Bu 25% ko'proq resurs evaziga kutish p99 ning 6 baravardan ko'p kamayishi. 12 ta workerda 51 ms: xizmat vaqtining o'zi (50 ms) bilan deyarli teng, qo'shimcha worker foyda bermaydi.

### Hockey stick: simulyatsiya

Analitik formula tayyor taqsimot talab qiladi. Laboratoriya simulyatsiyasi esa shu tizimni navbat bilan o'zi yuritadi: 8 worker, eksponensial xizmat vaqti (o'rtacha 50 ms), turli rps. Sweep uchun 60 soniyadan uzun ishga tushiramiz.

```ops run
ops.load.sweep(
  { workers: 8, serviceTime: { dist: "exp", mean: 0.05 }, duration: 120, timeout: 5 },
  [40, 80, 120, 140, 150, 155],
  { plot: false },
);
```

```text
 rps | rho   | util  | p50 ms  | p99 ms   | failed %
-----+-------+-------+---------+----------+----------
 40  | 0.25  | 0.249 | 34.716  | 220.849  | 0
 80  | 0.498 | 0.502 | 35.517  | 239.437  | 0
 120 | 0.737 | 0.739 | 44.454  | 256.428  | 0
 140 | 0.874 | 0.882 | 71.822  | 302.865  | 0
 150 | 0.938 | 0.942 | 120.401 | 613.622  | 0
 155 | 0.964 | 0.963 | 183.409 | 1176.266 | 0
```

`rho` 0.25 dan 0.74 gacha p99 faqat 220 dan 256 ms ga o'zgardi: egri chiziq tekis. `rho` 0.87 da 303 ms, 0.94 da 614 ms, 0.96 da 1176 ms. 120 rps dan 155 rps ga yuk 29% oshdi, p99 esa 4.6 baravar. Shu sababli capacity prognozida "hozir 70%, cho'qqida 100% ga yetadi" degan mulohaza xavfli: asosiy buzilish 100% dan ancha oldin. Modelda xizmat vaqti eksponensial; real servisda tarmoq, GC va PostgreSQL kechikishlari o'z dumini qo'shadi, shuning uchun real egri chiziq odatda bundan ertaroq buziladi.

### Open va closed: coordinated omission

Server 20 dan 40 soniyagacha 4 baravar sekinlashadi (masalan, PostgreSQL'da og'ir so'rov). Bir xil server va bir xil sekinlashish, faqat yuk modeli farq qiladi.

```ops run
const slow = (t: number) => (t >= 20 && t < 40 ? 4 : 1);
const base = { workers: 8, serviceTime: { dist: "exp" as const, mean: 0.05 }, duration: 60, slowdown: slow, seed: 7 };
const open = ops.load.run({ ...base, arrival: { type: "open", rps: 100 } });
const closed = ops.load.run({ ...base, arrival: { type: "closed", vus: 6, thinkTime: 0.01 } });
ops.table([
  { model: "open 100 rps", requests: open.requests, "p99 ms": Math.round(open.http.p99), "max ms": Math.round(open.http.max) },
  { model: "closed 6 VU", requests: closed.requests, "p99 ms": Math.round(closed.http.p99), "max ms": Math.round(closed.http.max) },
]);
```

```text
 model        | requests | p99 ms | max ms
--------------+----------+--------+--------
 open 100 rps | 6183     | 12412  | 13749
 closed 6 VU  | 4686     | 482    | 1131
```

Sekinlashgan davrda server sig'imi `8 / 0.2 = 40` rps, ochiq model esa 100 rps yuboradi: navbat 20 soniyada o'sadi va p99 12 soniyaga yetadi. Closed modelda 6 ta VU javob kutadi va o'zi yuborishni sekinlashtiradi: so'rovlar soni 4686 ga (open'da 6183) tushdi, p99 esa 0.5 soniya. Closed test "hammasi yaxshi" deydi, haqiqiy trafik esa serverni ko'mib tashlagan bo'lardi. Shu sababli 150 rps cho'qqini simulyatsiya qilish uchun arrival-rate (open) kerak.

### k6 threshold modelda

k6 bu muhitda o'rnatilmagan, shuning uchun yuqoridagi skriptni ishga tushira olmaymiz. Laboratoriya modeli k6 threshold sintaksisini (`avg`, `p(N)`, `rate`) tushunadi va xulosani k6 formatida chop etadi. Bu real k6 natijasi emas, shu model natijasi.

```ops run
const r = ops.load.run({
  workers: 8, serviceTime: { dist: "exp", mean: 0.05 },
  arrival: { type: "open", rps: 150 }, duration: 60, timeout: 2,
  thresholds: { http_req_duration: ["p(95)<500"], http_req_failed: ["rate<0.01"] },
});
r.thresholds!.print();
```

```text
  █ THRESHOLDS

    http_req_duration
    ✗ 'p(95)<500' p(95)=516.27ms

    http_req_failed
    ✓ 'rate<0.01' rate=0.00%

ERRO[0060] thresholds on metrics 'http_req_duration' have been crossed
```

Xatolik 0%, lekin `p(95)` 516 ms: 500 ms chegarasidan o'tdi, test muvaffaqiyatsiz. Real k6'da shu holat noldan farqli exit kod beradi. Mana threshold'ning foydasi: "tizim sekinlashdi" degan subyektiv fikr o'rniga CI'da qizil build. Chegarani servisning SLO'siga bog'lang (106-darsda): threshold SLO'ning qisqa muddatli ko'rinishi.

### Retry storm va queueLimit

Normal yuk 120 rps, 20-30 soniyalarda 220 rps cho'qqi. Mijoz timeout 0.5 s, 3 ta retry, exponential backoff. Bir xil tizim ikki marta: navbat chegarasisiz va `queueLimit: 20` bilan.

```ops run
const mk = (queueLimit?: number) => ops.load.run({
  workers: 8, serviceTime: { dist: "exp", mean: 0.05 },
  arrival: { type: "open", rps: (t) => (t >= 20 && t < 30 ? 220 : 120) },
  duration: 90, timeout: 0.5, retries: { max: 3, backoff: 0.05 }, queueLimit, seed: 3,
});
const a = mk(), b = mk(20);
ops.table([20, 29, 35, 45, 60, 85].map((t) => ({
  t, "ok (limitsiz)": a.seconds[t].ok, "navbat (limitsiz)": a.seconds[t].queue,
  "ok (limit 20)": b.seconds[t].ok, "navbat (limit 20)": b.seconds[t].queue,
})));
console.log("behuda ish:", a.wastedWork, "va", b.wastedWork, "; xato ulushi:", a.failedRate.toFixed(2), "va", b.failedRate.toFixed(2));
```

```text
 t  | ok (limitsiz) | navbat (limitsiz) | ok (limit 20) | navbat (limit 20)
----+---------------+-------------------+---------------+-------------------
 20 | 157           | 42                | 157           | 20
 29 | 0             | 5602              | 156           | 20
 35 | 0             | 7799              | 109           | 0
 45 | 0             | 11195             | 110           | 0
 60 | 0             | 15798             | 129           | 1
 85 | 0             | 23706             | 118           | 0
behuda ish: 10949 va 1 ; xato ulushi: 0.93 va 0.25
```

Chegarasiz variantda cho'qqidan keyin ham `ok` nol, navbat 5602 dan 23706 gacha o'sdi: har worker javobi allaqachon kerak bo'lmagan so'rovlarni qayta ishlayapti (10949 ta behuda ish). `queueLimit: 20` bilan cho'qqi paytida ham sekundiga 156 ta so'rov muvaffaqiyatli bajarildi va navbat 35-soniyada bo'shadi, throughput 110-130 atrofida barqaror, behuda ish bitta. Bu, albatta, bepul emas: cho'qqida bir qism so'rov 503 oldi (modelda umumiy xato ulushi 0.25, chegarasiz variantda 0.93). Lekin ikki yo'l orasidagi tanlov "hamma sekin" va "ba'zilar tez rad etiladi, qolganlariga xizmat ko'rsatiladi" orasida. Real tizimda `queueLimit` ning analogi ingress yoki proxy qatlamidagi kutayotgan so'rovlar chegarasi yoki rate limit bo'ladi; aniq sozlama nomi stack'ga bog'liq, bu yerda g'oya ko'rsatilgan.

### Pod sonini hisoblash

```ops run
const plan = ops.load.capacity({ peakRps: 3000, perPodRps: 200, zones: 3 });
console.log(plan.explain);
console.log(ops.load.capacity({ peakRps: 3000, perPodRps: 200, zones: 1 }).explain);
```

```text
3000 rps / 200 rps/pod = 15 pod; 30% zaxira bilan 22; 3 zonadan biri tushsa ham qolgan 2 zona ko'tarishi uchun har zonada 11 -> jami 33
3000 rps / 200 rps/pod = 15 pod; 30% zaxira bilan 22
```

Bitta zonali klasterda zaxira bilan 22 ta pod yetadi, 3 zonali va zona yo'qolishiga chidamli klasterda 33 ta. Farq 11 ta pod: bu "narx", ishonchlilik uchun to'lanadi (xarajat tahlili 114-darsda). `perPodRps` ni taxmin bilan emas, bitta pod'ni breakpoint testida `rho` 0.7 ga yetguncha yuklab o'lchang.

### Mashq: worker va pod soni

Ikki funksiyani to'ldiring. Starter zaxirani ham, zonani ham hisobga olmaydi.

```ops run
// Kerakli worker soni: lambda * S / targetRho, butun songa yuqoriga yaxlitlanadi.
function workersNeeded(lambda: number, serviceTime: number, targetRho: number): number {
  // TODO: targetRho ni hisobga oling
  return Math.ceil(lambda * serviceTime);
}

// Pod soni: zaxira va zona yo'qolishini hisobga olib.
function capacityPlan(peakRps: number, perPodRps: number, headroom: number, zones: number) {
  const base = Math.ceil(peakRps / perPodRps);
  // TODO: withHeadroom, perZone, total
  return { base, withHeadroom: base, perZone: base, total: base };
}

console.log(workersNeeded(150, 0.05, 0.7));
console.log(capacityPlan(3000, 200, 0.3, 3));
```

```ops test
check("150 rps, 50 ms, rho 0.7: 11 worker", () => workersNeeded(150, 0.05, 0.7) === 11);
check("rho 0.8 bo'lsa 10 worker yetadi", () => workersNeeded(150, 0.05, 0.8) === 10);
check("topilgan worker soni rho'ni maqsaddan oshirmaydi (M/M/c)", () => {
  const c = workersNeeded(300, 0.04, 0.6);
  const m: any = ops.load.mmc({ lambda: 300, mu: 25, c });
  return m.stable && m.rho <= 0.6;
});
check("3000 rps, 200/pod, 30% zaxira, 3 zona: 22, 11, 33", () => {
  const p = capacityPlan(3000, 200, 0.3, 3);
  return p.base === 15 && p.withHeadroom === 22 && p.perZone === 11 && p.total === 33;
});
check("bitta zonada total zaxirali songa teng", () => {
  const p = capacityPlan(500, 100, 0.2, 1);
  return p.base === 5 && p.withHeadroom === 7 && p.total === 7;
});
check("2 zona: har zona butun yukni ko'tara olishi kerak", () => {
  const p = capacityPlan(900, 150, 0.25, 2);
  const ref = ops.load.capacity({ peakRps: 900, perPodRps: 150, headroom: 0.25, zones: 2 });
  return p.perZone === 8 && p.total === 16 && p.total === ref.total;
});
```

## Qachon qo'llamaslik kerak

- **Modelga ko'r-ko'rona ishonmang.** M/M/c va laboratoriya simulyatsiyasi tarmoq, ulanish puli, GC, keshning sovuqligi va bog'liq servislarni bilmaydi. Ular yo'nalishni va tartibni beradi (qancha zaxira, qaysi chegarada buziladi), aniq raqamni esa faqat sizning servisingizga yuklama testi beradi.
- **Production'ga yuk testi.** Test muhiti production'ga o'xshamasa (kichikroq PostgreSQL, boshqa tarmoq), olingan sig'im noto'g'ri bo'ladi. Production'da test o'tkazish ehtiyotkorlikni, trafikni ajratishni va real foydalanuvchilarga ta'sir qilmaslikni talab qiladi. Imkon bo'lsa, test muhitida bitta pod'ni va uning bog'liq resurslarini o'lchab, natijani ko'paytiring, lekin chiziqli ko'paytirish ham faraz: umumiy PostgreSQL bu faraz buzadi.
- **Hamma narsani zonaga chidamli qilish shart emas.** Ichki hisobot servisi uchun 33 ta pod ortiqcha: SLO shuni talab qilmasa, zona yo'qolganda biroz sekinlashishga rozi bo'ling.
- **Avtomatik masshtablash sig'im rejasini almashtirmaydi.** HPA va node autoscaler reaksiya vaqti bilan ishlaydi (soniyalar, daqiqalar). Spike'ga tayyorlik uchun zaxira kerak, autoscaling esa sekin o'zgarishlar uchun.
- **Soak va breakpoint testlari qimmat.** Ularni har PR'da emas, release oldidan yoki oyiga bir marta ishga tushiring. Har PR uchun smoke va qisqa threshold testi yetadi.

## Production'da

- **O'lchash:** har servis uchun rps, javob vaqti p50/p95/p99, band worker yoki pool ulushi (`rho` ning real analogi), navbat uzunligi (event loop lag Node.js'da), CPU throttling (56-darsda). Little qonuni bilan tekshiring: `rps x o'rtacha latency` pool o'lchamidan oshmasligi kerak.
- **Signal:** p99 o'sib, o'rtacha esa tekis qolsa, navbat boshlangan. Bitta pod'ning bandligi 70-80% dan oshgan holda kengaytirish kerak.
- **Sinov jadvali:** har release'da smoke, haftasiga bir marta load, chorakda bir marta stress va breakpoint, yirik voqealardan oldin spike. k6 threshold'larini SLO bilan bog'lang.
- **Overload himoyasi:** queue limit, rate limit, timeout'dan qisqaroq deadline'lar, exponential backoff va jitter. Mijoz retry'lari faqat idempotent so'rovlar uchun.
- **Checklist:** `perPodRps` o'lchangan; zaxira ulushi va zona qoidasi yozilgan; test open model bilan; threshold SLO'dan olingan; test natijalari saqlanadi va cho'qqi prognozi har chorakda yangilanadi.

## Xulosa

- Little qonuni `L = lambda x W` ichkaridagi so'rovlar sonini beradi va pool, worker, socket o'lchamlarini hisoblashga xizmat qiladi.
- Latency yuklamaga chiziqli emas: `rho` 0.7-0.8 dan keyin keskin o'sadi (hockey stick), shuning uchun sig'imni 100% ga emas, 60-75% ga mo'ljallang.
- Capacity va overload testlari uchun open model (k6 arrival-rate executor'lari) kerak, closed model server sekinlashganda yukni o'zi kamaytirib muammoni yashiradi.
- Timeout plus retry plus cheksiz navbat retry storm beradi: tizim yuk normallashganda ham tiklanmaydi. Navbat chegarasi va backoff'li retry kerak.
- Pod soni: cho'qqi, bitta pod'ning o'lchangan sig'imi, zaxira va zona yo'qolishi bilan hisoblanadi, natijani yuklama testi bilan tekshiring.
- k6 threshold'lari SLO'ni CI darvozasiga aylantiradi, test turlari esa (smoke, load, stress, soak, spike, breakpoint) turli xavflarni tekshiradi.
