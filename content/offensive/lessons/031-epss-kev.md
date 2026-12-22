---
n: 31
slug: epss-kev
title: "EPSS va CISA KEV: ehtimollik va faol ekspluatatsiya"
summary: "Jiddiylikdan tashqari ikki signal: EPSS (keyingi 30 kunda ekspluatatsiya faolligi ehtimoli va persentil) va CISA KEV (kuzatilgan ekspluatatsiya katalogi). Ular nimani bildiradi va nimani bildirmaydi, chegara tanlashda coverage va efficiency, BOD 26-04 ning to'rt o'zgaruvchisi. Laboratoriyada sun'iy to'plamda chegaralar solishtiriladi."
duration: 55
sources:
  - id: epss
    note: "EPSS ta'rifi: keyingi 30 kunda ekspluatatsiya ehtimoli, har kuni yangilanadigan 0-1 ball va persentil"
  - id: epss-faq
    note: "EPSS nima emas, chegara tanlash, percentile, past ballar va KEV ulushi; Using EPSS sahifasi: KEV ustuvor, ballarni CVSS'ga ko'paytirmaslik, kamida bitta ekspluatatsiya formulasi"
  - id: kev
    note: "KEV mezonlari: CVE ID, faol ekspluatatsiyaning ishonchli dalili, aniq tuzatish chorasi"
  - id: cisa-bod-26-04
    note: "2026-06-10 dagi direktiva: exposure, KEV, automation, technical impact; BOD 22-01 va 19-02 bekor qilingan"
  - id: cisa-bod-22-01
    note: "Tarixiy: KEV katalogini yaratgan 2021-11-03 direktivasi, hozir bekor qilingan"
  - id: kev-data
    note: "KEV JSON: katalog versiyasi 2026.12.18, yozuv maydonlari, CVE-2025-32463 yozuvi"
  - id: epss-using
    note: "EPSS'ni CVSS bilan ko'paytirmaslik, KEV ustuvorligi va bir nechta zaiflik ehtimolini qo'shish"
quiz:
  - q: "CVE'ning EPSS qiymati 0.02, lekin u KEV katalogida. Qanday munosabat?"
    options:
      - "EPSS past, demak KEV yozuvi xato: unga e'tibor bermayman"
      - "Ikki signalning o'rtachasini olib, o'rta prioritet beraman"
      - "KEV kuzatilgan ekspluatatsiya: ustuvor tekshiraman, bu ziddiyat emas"
      - "Ikkalasini ko'paytiraman: chiqqan kichik son prioritetni beradi"
    answer: 2
    explain: "KEV o'tmishda tasdiqlangan ekspluatatsiya, EPSS kelajakdagi 30 kun uchun bashorat. FIRST KEV'dagi zaiflikni EPSS'dan qat'i nazar ustuvor ko'rishni tavsiya qiladi."
  - q: "CVE KEV'da yo'q. Bundan nima kelib chiqadi?"
    options:
      - "Katalogda qayd etilmagan; ekspluatatsiya yo'qligini isbotlamaydi"
      - "Zaiflik hech qachon ishlatilmaydi, chunki katalog uni qayd etmagan"
      - "Zaiflik mavjud emas: tasdiqlangan har bir CVE albatta KEV'ga kiritiladi"
      - "EPSS qiymati nolga teng bo'ladi, chunki u KEV ro'yxatidan hisoblanadi"
    answer: 0
    explain: "Katalog aniq mezonlarga javob bergan holatlarni yig'adi. Yo'qlik salbiy dalil emas."
  - q: "EPSS 0.10 va percentile 95% nimani bildiradi?"
    options:
      - "Zaiflik 95% ehtimol bilan ishlatiladi, ta'sir darajasi esa 10% ga teng"
      - "30 kunlik ehtimol 10%; ball CVE'larning 95 foizidan yuqori"
      - "Hostlarning 10 foizi zaif, skaner natijasining ishonchliligi esa 95 foiz"
      - "Tuzatish ehtimoli 10%, patch'ni 95 foiz tashkilot allaqachon o'rnatgan"
    answer: 1
    explain: "Probability mutlaq o'lchov, percentile nisbiy tartib. Ballar nolga yaqin to'plangani uchun 0.10 ham yuqori o'rinda turadi."
  - q: "Chegarani 0.3 dan 0.01 ga tushirsangiz odatda nima bo'ladi?"
    options:
      - "Coverage ham, efficiency ham oshadi, ish hajmi esa kamayadi"
      - "Ikkalasi ham o'zgarmaydi, faqat CVE'lar tartibi almashadi"
      - "Coverage tushadi, efficiency oshadi va ish hajmi kamayadi"
      - "Coverage oshadi, efficiency tushadi va ish hajmi ko'payadi"
    answer: 3
    explain: "Past chegara ko'proq ekspluatatsiya qilinadigan CVE'ni ushlaydi, lekin ko'p keraksiz ishni ham qo'shadi."
  - q: "2026 yil holatiga ko'ra KEV muddatlari bo'yicha qaysi gap to'g'ri?"
    options:
      - "BOD 22-01 hali kuchda va muddatlari barcha kompaniyalarga majburiy"
      - "BOD 22-01 bekor qilingan, BOD 26-04 esa risk asosida muddat beradi"
      - "KEV katalogi yopilgan, muddatlar endi EPSS bo'yicha belgilanadi"
      - "BOD 26-04 muddatni faqat CVSS base balliga qarab belgilaydi"
    answer: 1
    explain: "BOD 22-01 2026-06-10 da bekor qilingan. BOD 26-04 ochiqlik, KEV holati, avtomatlashtirish va texnik ta'sirga qaraydi. Katalog davom etadi. Direktiva AQSh federal agentliklariga tegishli."
  - q: "EPSS'ni CVSS'ga ko'paytirib yagona ball qilish nega yaxshi emas?"
    options:
      - "Ko'paytma talqin qilinmaydi: ehtimollik va jiddiylik turli o'lchov"
      - "Ko'paytirish minglab CVE'larda kalkulyatorni juda sekinlashtirib yuboradi"
      - "EPSS har doim 1 dan katta, shu sabab natija CVSS shkalasidan chiqib ketadi"
      - "CVSS ba'zan manfiy bo'ladi, shunda ko'paytma noto'g'ri ishorali chiqadi"
    answer: 0
    explain: "FIRST bunday ko'paytmani ma'nosiz deb ogohlantiradi. Signallarni alohida saqlang va qoida (masalan KEV, keyin EPSS, keyin ta'sir) bilan birlashtiring."
task:
  title: "Tahdid signallari bo'yicha navbat"
  prompt: |
    `order(items)` funksiyasini yozing. Har element `{ id, kev, epss }`, `epss` son yoki `null` (hali olinmagan). Natija `{ queue, unknown }`. `queue`: avval KEV'dagilar (ichida EPSS kamayish tartibida, `null` oxirida), keyin KEV'da yo'q va EPSS bor elementlar kamayish tartibida. `unknown`: KEV'da yo'q va EPSS `null` elementlar (tartib kirishdagidek). Id'lar ro'yxati qaytsin.
  lang: ts
  starter: |
    type I = { id: string; kev: boolean; epss: number | null };

    function order(items: I[]): { queue: string[]; unknown: string[] } {
      // TODO: KEV birinchi, noma'lum EPSS alohida
      const queue = items.slice().sort((a, b) => (b.epss ?? 0) - (a.epss ?? 0)).map((x) => x.id);
      return { queue, unknown: [] };
    }

    console.log(order([{ id: "a", kev: false, epss: 0.9 }, { id: "b", kev: true, epss: 0.02 }]));
  solution: |
    type I = { id: string; kev: boolean; epss: number | null };

    function order(items: I[]): { queue: string[]; unknown: string[] } {
      const byEpss = (a: I, b: I) => (b.epss ?? -1) - (a.epss ?? -1);
      const kev = items.filter((x) => x.kev).sort(byEpss);
      const rest = items.filter((x) => !x.kev && x.epss !== null).sort(byEpss);
      const unknown = items.filter((x) => !x.kev && x.epss === null).map((x) => x.id);
      return { queue: [...kev, ...rest].map((x) => x.id), unknown };
    }

    console.log(order([{ id: "a", kev: false, epss: 0.9 }, { id: "b", kev: true, epss: 0.02 }]));
  solutionNotes: |
    - `null` ni 0 deb olish "xavfi yo'q" degan yashirin xulosa bo'ladi; alohida ro'yxat egasi tekshiradi.
    - KEV ball bilan almashtirilmaydi: avval guruh, keyin ball.
    - `filter` yangi massiv qaytaradi, shuning uchun `sort` kirishni buzmaydi.
  checklist:
    - "KEV guruhi doim birinchi"
    - "EPSS kamayish tartibida"
    - "noma'lum qiymat alohida ro'yxatda"
    - "kirish massivi o'zgarmaydi"
---

## Muammo

Sizda 400 ta `high` va `critical` topilma bor, jamoa esa oyiga 40 tasini tuzatadi. CVSS bo'yicha saralash yordam bermaydi: ro'yxatning yarmi 8 dan yuqori. Qaysi 40 tani tanlaysiz?

Ikkinchi savol: "Bu zaiflikni hozir kimdir ishlatyaptimi?" va "Yaqin haftalarda ishlatish ehtimoli qanday?" CVSS bu ikkisiga javob bermaydi (30-dars). Ularga ikki manba javob beradi: EPSS bashorat, KEV kuzatuv. AppSec kursining 7-darsida ular bog'liqliklar triage'i uchun tanishtirilgan; bu darsda engagement nuqtai nazaridan chegara tanlash va 2026 yildagi o'zgarishni ko'ramiz (o'sha darsdagi BOD 22-01 majburiyati 2026-06-10 dan BOD 26-04 bilan almashgan).

## Asosiy g'oya

### EPSS: ehtimollik

EPSS (Exploit Prediction Scoring System) har CVE uchun uning keyingi 30 kunda ekspluatatsiya qilinish ehtimolini 0 dan 1 gacha beradi va har kuni yangilanadi. U FIRST doirasidagi ochiq ma'lumot.

Ikki son bor va ular adashtiriladi:

- **Probability** (masalan 0.10): mutlaq ehtimol.
- **Percentile** (masalan 0.95): shu CVE baholangan barcha zaifliklarning necha foizidan yuqori turishi.

Ballar taqsimoti nolga juda yaqin to'plangan, chunki zaifliklarning ko'pi hech qachon ishlatilmaydi. FIRST FAQ'ida KEV katalogi e'lon qilingan CVE'larning 0.5% atrofida ekani va 30 kunlik oynada EPSS manbalarida ekspluatatsiya faolligi 2.5-3% CVE'da ko'rilishi aytiladi. Shu sabab 0.10 ham ancha yuqori o'rin.

### EPSS nima emas

FIRST buni aniq yozadi: EPSS to'liq xavf bahosi emas. U muvaffaqiyatli ekspluatatsiya qancha zarar berishini, sizning muhitingizga tegishliligini, kompensatsion choralarni bilmaydi. Bir CVE'ning EPSS'i 0.9 bo'lsa ham, sizda mahsulot o'rnatilmagan bo'lishi mumkin. Aksincha, past ballli zaiflik sizning eng muhim serveringizda turgan bo'lishi mumkin.

### KEV: kuzatilgan ekspluatatsiya

CISA KEV (Known Exploited Vulnerabilities) katalogi uch mezon bajarilganda yozuv qo'shadi: CVE ID berilgan, faol ekspluatatsiya haqida ishonchli dalil bor, va aniq tuzatish chorasi mavjud (masalan vendor yangilanishi). JSON'dagi yozuvda `cveID`, `dateAdded`, `dueDate`, `requiredAction`, `knownRansomwareCampaignUse` va `forensicTriage` kabi maydonlar bor. Masalan sudo zaifligi CVE-2025-32463 katalogga 2025-09-29 da qo'shilgan (katalog versiyasi 2026.12.18 da tekshirildi). `dueDate` AQSh federal fuqarolik agentliklari uchun, boshqa tashkilot uchun u majburiyat emas, shoshilinchlik ishorasi.

KEV'da yo'qlik "xavfsiz" degani emas. Katalog faqat mezonga javob bergan holatlarni oladi.

### Uch signal, uch savol

| Signal | Savol | Vaqt | Manba |
|---|---|---|---|
| CVSS | ishlatilsa qanchalik og'ir? | zaiflik xususiyati | CNA, NVD, vendor |
| EPSS | 30 kunda ishlatilishi qanchalik ehtimol? | oldinga qarash | FIRST |
| KEV | ishlatilgani kuzatilganmi? | o'tgan hodisa | CISA |

Hech biri aktivingiz haqida bilmaydi. To'rtinchi ustun, ya'ni ochiqlik, aktiv qiymati va mavjud himoya, faqat sizda bor (36-dars).

Masalan uch topilma: birinchisi CVSS 9.3, KEV'da, lekin lokal va ichki serverda; ikkinchisi CVSS 7.5, EPSS past, internetga ochiq to'lov portalida; uchinchisi CVSS 9.8, EPSS past, izolyatsiyalangan test stendida. Faqat CVSS uchinchisini birinchi qo'yadi. Signallarni birga o'qigan tahlilchi birinchi va ikkinchisini oldinga suradi va uchinchisini rejaga qo'yadi, sababini yozib. To'g'ri tartib bitta formulada emas, yozilgan qoidada va uni tasdiqlagan egada.

## Chuqurroq: chegara tanlash va siyosatlar

### Coverage va efficiency

EPSS bilan "shu balldan yuqorisini tuzatamiz" qoidasini tuzsangiz, sifatini ikki son ko'rsatadi:

- **Coverage:** haqiqatan ekspluatatsiya qilingan zaifliklarning necha qismi tanlovga tushgan.
- **Efficiency:** tanlanganlarning necha qismi haqiqatan ekspluatatsiya qilingan.

Chegara past bo'lsa coverage yuqori, efficiency past va ish ko'p. Yuqori chegara ishni kamaytiradi, ammo ko'p narsani o'tkazib yuboradi. Universal chegara yo'q: FIRST 0.10 ko'p aytilsa ham unda maxsus vakolat yo'qligini yozadi. Tanlov tuzatish quvvatingiz va xavfga chidamlilikdan chiqadi.

### Ko'p zaiflik birga

Bitta zaiflikning ehtimoli kichik bo'lsa ham, to'plamda kamida bittasi ishlatilish ehtimoli tez o'sadi. FIRST hujjati `1 - ∏(1 - p)` formulasini beradi va u hodisalar mustaqil degan farazga tayanadi. Faraz har doim to'g'ri emas, shuning uchun natijani tartib sifatida o'qing.

### Birlashtirish qoidasi

FIRST tavsiyasi: KEV'dagi zaiflikni EPSS'dan qat'i nazar faol ekspluatatsiya qilinayotgan deb ko'ring. KEV'ga yaqinda qo'shilgan yozuv ayniqsa kuchli signal, vaqt o'tishi bilan u zaiflashadi. EPSS'ni CVSS'ga ko'paytirmang: natijaning talqini yo'q.

### Ma'lumotni olish va eskirishi

EPSS qiymatlari CSV fayl va API orqali ochiq beriladi. CSV'ning birinchi izoh qatorida model versiyasi yoziladi; FIRST FAQ'iga ko'ra model amalda deyarli yilda bir marta qayta o'qitilgan, shuning uchun ikki yil orasidagi ballarni bir xil deb o'qimang. Skriptingiz sana va model versiyasini natija bilan saqlasin, aks holda "nega o'tgan oy 0.04, bugun 0.3" degan savolga javob bo'lmaydi.

KEV uchun ham shunday: katalog versiyasi va yuklab olingan vaqt yoziladi. Yangi yozuv paydo bo'lganda bu eski topilmaning shoshilinchligini o'zgartiradi, shuning uchun reyting bir martalik hisob emas, qayta hisoblanadigan narsa. Tashqi manbaga so'rov yuborayotganda mijozning CVE ro'yxatini bitta xizmatga to'liq uzatish ham ma'lumot chiqishi ekanini o'ylang: to'liq faylni yuklab, mahalliy solishtirish xavfsizroq.

### BOD 26-04: tasdiqlangan qoida namunasi

CISA 2021-11-03 dagi BOD 22-01 bilan KEV katalogini yaratgan edi. 2026-06-10 dagi BOD 26-04 "Prioritizing Security Updates Based on Risk" uni (va BOD 19-02 ni) bekor qildi, katalog va uning mezonlari davom etdi. Yangi direktiva tuzatish muddatini to'rt savolga qarab belgilaydi:

| O'zgaruvchi | Savol |
|---|---|
| Asset exposure | zaif aktiv internetga ochiqmi? |
| KEV status | CVE katalogdami? |
| Exploit automation | hujumchi barcha qadamlarni avtomatlashtira oladimi? |
| Technical impact | qisman yoki to'liq nazoratmi? |

Eng shoshilinch holatda uch kun va aktivni forensik triage qilish (buzilganmi, tekshirish), eng past holatda "tizim keyingi yirik yangilanishida tuzatish". CISA esa KEV holati, avtomatlashtirish va texnik ta'sir javoblarini Vulnrichment dasturi kabi xizmatlar orqali e'lon qiladi. Direktiva AQSh federal agentliklari uchun; boshqa tashkilot uni namuna sifatida o'qiydi. Undagi jadvalning boshqa aniq muddatlari bu darsda keltirilmaydi.

### Yozma siyosat namunasi

Signallar qaror qabul qilish qoidasiga aylanmasa, har topilmada qaytadan bahslashiladi. Quyidagi namuna kursning o'z taklifi, standart emas:

1. Aktiv internetga ochiq va CVE KEV'da: darhol egasiga xabar, buzilganlik belgisini tekshirish bilan birga tuzatish.
2. KEV'da, lekin ichki: qisqa muddat, segmentatsiya holatini tekshirish.
3. KEV'da emas, EPSS kelishilgan chegaradan yuqori va aktiv muhim: navbat boshi.
4. Qolganlari: ta'sir va ochiqlik bo'yicha rejali tuzatish.
5. Signal o'zgarsa (yangi KEV yozuvi yoki EPSS sakrashi), topilma qayta baholanadi.

Aniq kunlar tashkilotning quvvati va majburiyatlaridan kelib chiqadi. Muhimi, har qoidaning egasi, istisno tartibi va qayta ko'rish sanasi bo'lsin.

## Misol: laboratoriyada signallar

Bu darsda nishonga so'rov yuborilmaydi: advisory ma'lumoti va sun'iy to'plam bilan hisoblaymiz.

### Laboratoriya advisory'lari

```pt run
const lab = pt.lab();
pt.table(lab.vuln.advisories().map((a) => ({
  id: a.id, turi: a.real ? "real" : "o'quv",
  cvss: pt.cvss.score(a.cvss).score, kev: a.kev ? "ha" : "yo'q",
  epss: a.epss ? a.epss.epss : "-",
})));
console.log(pt.epss.describe(lab.vuln.advisory("LAB-2026-0001").epss));
```

```text
 id             | turi  | cvss | kev  | epss
----------------+-------+------+------+------
 CVE-2024-6387  | real  | 8.1  | yo'q | -
 CVE-2024-10979 | real  | 8.8  | yo'q | -
 CVE-2025-32463 | real  | 9.3  | ha   | -
 LAB-2026-0001  | o'quv | 9.2  | ha   | 0.62
 LAB-2026-0002  | o'quv | 9.2  | yo'q | 0.08
 LAB-2026-0003  | o'quv | 6.9  | yo'q | 0.01
30 kun ichida ekspluatatsiya faolligi ehtimoli 62.0%; bu ball CVE'larning 98.0% idan yuqori yoki teng.
```

Jadvalni o'qishda uch narsaga qarang. Birinchisi, `LAB-2026-0001` va `LAB-2026-0002` ning CVSS'i bir xil, KEV va EPSS esa keskin farq qiladi. Ikkinchisi, `LAB-2026-0003` past jiddiylik va past ehtimol: rejali ishga tushadi. Uchinchisi, bo'sh EPSS qiymati nol degani emas, shunchaki hali olinmagan.

Real uchta CVE uchun laboratoriya EPSS qo'ymaydi, chunki qiymat har kuni o'zgaradi: hisobot yozayotganda FIRST'dan olinadi va sana yoziladi. `LAB-` yozuvlaridagi ball va KEV belgisi o'ylab topilgan. `CVE-2025-32463` KEV'da, `CVE-2024-6387` va `CVE-2024-10979` 2026.12.18 versiyasida yo'q. Jadvalda CVSS bir-biriga yaqin, signallar esa ularni ajratadi.

### Chegaralarni solishtirish

`pt.epss.sample()` sun'iy to'plam beradi: 200 ta zaiflik, har birida EPSS, CVSS va "ishlatildimi" belgisi. Belgi EPSS ehtimolidan tasodifiy (seed bilan) hosil qilingan, shuning uchun EPSS bu yerda o'z-o'zidan yaxshi ko'rinadi. Bu real modelning sifati haqida dalil emas, o'lchovlar qanday hisoblanishini ko'rsatadi.

```pt run
const set = pt.epss.sample();
pt.table([0.01, 0.1, 0.3, 0.5].map((t) => pt.epss.evaluate(set, t)));
const hot = set.filter((x) => x.cvss >= 7);
const hit = hot.filter((x) => x.exploited).length;
const all = set.filter((x) => x.exploited).length;
console.log(`CVSS>=7: tanlandi ${hot.length}, coverage ${(hit / all).toFixed(3)}, efficiency ${(hit / hot.length).toFixed(3)}`);
```

```text
 threshold | selected | coverage | efficiency
-----------+----------+----------+------------
 0.01      | 124      | 1        | 0.234
 0.1       | 72       | 0.862    | 0.347
 0.3       | 37       | 0.69     | 0.541
 0.5       | 21       | 0.379    | 0.524
CVSS>=7: tanlandi 109, coverage 0.379, efficiency 0.101
```

Jadvalda coverage chegara oshgani sari tushadi. Efficiency esa har qadamda o'smaydi: 0.3 va 0.5 orasida biroz pasaygan, chunki tanlov kichrayganda tasodif kuchayadi. Kichik to'plamda bunday tebranishga tayanib chegara tanlamang.

`0.01` chegara hammasini ushlaydi, lekin 124 ta ish beradi. `0.3` da 37 ta ish va coverage 0.69. CVSS bo'yicha tanlov bu to'plamda 109 ta ish va past coverage: to'plamda CVSS ehtimollik bilan bog'lanmagan qilib yasalgan. Real hayotda bog'liqlik bor-yo'qligini o'z ma'lumotingizda o'lchang.

### To'plam ehtimoli

```pt run
const many = Array.from({ length: 100 }, () => ({ epss: 0.05 }));
const atLeastOne = 1 - many.reduce((p, x) => p * (1 - x.epss), 1);
console.log("kutilgan soni:", pt.epss.expected(many));
console.log("kamida bitta:", atLeastOne.toFixed(4));
```

```text
kutilgan soni: 5
kamida bitta: 0.9941
```

Har biri "atigi 5%" bo'lgan yuzta zaiflik uchun 30 kunda kamida bittasi ishlatilish ehtimoli modelda 99% dan yuqori. Bu mustaqillik faraziga tayanadi, lekin "past ballar ahamiyatsiz" degan fikrni rad etadi.

### Mashq: navbat tuzish

```pt run
type I = { id: string; kev: boolean; epss: number | null };

function order(items: I[]): { queue: string[]; unknown: string[] } {
  // TODO: KEV birinchi, noma'lum EPSS alohida
  const queue = items.slice().sort((a, b) => (b.epss ?? 0) - (a.epss ?? 0)).map((x) => x.id);
  return { queue, unknown: [] };
}

console.log(order([{ id: "a", kev: false, epss: 0.9 }, { id: "b", kev: true, epss: 0.02 }]));
```

```pt test
const items = [
  { id: "a", kev: false, epss: 0.9 },
  { id: "b", kev: true, epss: 0.02 },
  { id: "c", kev: false, epss: null },
  { id: "d", kev: true, epss: null },
  { id: "e", kev: false, epss: 0.3 },
  { id: "f", kev: true, epss: 0.4 },
];
check("KEV birinchi, ichida EPSS bo'yicha", () => order(items).queue.slice(0, 3).join() === "f,b,d");
check("keyin EPSS kamayishi", () => order(items).queue.slice(3).join() === "a,e");
check("noma'lum alohida", () => order(items).unknown.join() === "c");
check("kirish o'zgarmaydi", () => { order(items); return items.map((x) => x.id).join("") === "abcdef"; });
check("bo'sh ro'yxat", () => order([]).queue.length === 0 && order([]).unknown.length === 0);
```

## Qachon qo'llamaslik kerak

**CVE'si yo'q narsaga.** Noto'g'ri sozlama yoki o'z kodingizdagi xato uchun EPSS ham, KEV ham yo'q. Ular ta'sir va ochiqlik bo'yicha baholanadi.

**Lokal zaiflikni EPSS bilan yuvib yuborish.** Past ehtimol foothold bo'lgan muhitda boshqacha ahamiyatga ega.

**Yangi CVE.** E'londan keyingi dastlabki kunlarda signallar kam bo'lishi mumkin. Vendor advisory'si va ochiq faollik haqidagi xabarni ham o'qing.

**Ball olib, sanani yozmaslik.** Qiymat eskiradi. Har hisobotda EPSS sanasi va KEV katalogi versiyasi bo'lsin.

**Direktivani o'ylamasdan ko'chirish.** BOD muddatlari o'z kontekstidagi tashkilotlar uchun. Kompaniyangiz siyosati, qonun talabi va shartnomasi alohida.

## Himoyachi nuqtai nazaridan

Bu signallar faqat tuzatish navbati uchun emas. KEV yoki yuqori EPSS'li zaiflik ochiq aktivda bo'lsa, SOC shu xizmat loglarini vaqtincha diqqat bilan kuzatadi: g'ayrioddiy so'rovlar, kutilmagan jarayonlar, yangi akkauntlar. Tuzatish tugaguncha aniqlash qoidasi oraliq himoya bo'ladi.

1. KEV'ni kunlik avtomatik yuklang va yangi yozuvni aktiv inventari bilan solishtiring.
2. EPSS'ni har CVE uchun sana bilan saqlang; keskin sakrashni ogohlantirishga aylantiring.
3. KEV'dagi ochiq aktiv uchun tuzatishdan tashqari buzilganlik belgisini ham tekshiring: patch oldin kirgan hujumchini chiqarmaydi.
4. Siyosatni yozma qiling: qaysi signal qaysi muddatga olib boradi va istisnoni kim tasdiqlaydi.
5. Ko'rsatkich: KEV yozuvlarining yopilish vaqti, muddati o'tgan topilmalar ulushi.

Hisobotga namuna: "KEV: ha (2025-09-29), EPSS: qiymat va sana, ochiqlik: ichki, tavsiya muddati va asosi."

Signallar o'zgarganda kim xabar olishini ham belgilang. Aks holda yangi KEV yozuvi faylga tushadi, lekin eski topilmaning muddati o'zgarmay qoladi. Ticket tizimida har topilmaga CVE ID maydoni bo'lsa, kunlik solishtirish shu maydon bo'yicha muddatni qayta hisoblaydi va egasiga xabar yuboradi.

## Xulosa

- EPSS 30 kunlik ehtimol, KEV kuzatilgan ekspluatatsiya; ikkalasi CVSS'ni to'ldiradi.
- KEV'da yo'qlik xavfsizlik isboti emas.
- Chegara coverage va efficiency o'rtasidagi savdo, universal qiymat yo'q.
- Signallarni ko'paytirmang, qoida bilan birlashtiring.
- BOD 22-01 2026-06-10 da bekor bo'ldi; BOD 26-04 to'rt o'zgaruvchiga qaraydi.
