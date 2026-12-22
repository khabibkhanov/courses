---
n: 43
slug: injection-metodologiyasi
title: "Injection toifalarini sinash metodologiyasi"
summary: "Injection'ni payload ro'yxati bilan emas, interpretator xaritasi bilan sinash: kirish nuqtasi qaysi parser'ga yetadi, WSTG-INPV testlari, bazaviy javob bilan differensial solishtirish, ko'rsatkich va tasdiqlangan zaiflik farqi, kod ko'rigi bilan tasdiqlash. Laboratoriyada bitta zararsiz probe SQL injection ko'rsatkichi va ortiqcha xato tafsilotini topadi, log izi va tuzatish ko'rsatiladi."
duration: 50
sources:
  - id: wstg-inpv
    note: "4.7 Input Validation Testing: testlar ro'yxati (4.7.1-4.7.19); 4.7.5 SQL Injection: baza bilan muloqot qiladigan kirish maydonlarini ro'yxatlash va alohida sinash"
  - id: cwe-74
    note: "CWE-74: tashqi ma'lumotdan tuzilgan buyruq yoki yozuvda maxsus elementlar neytrallanmasligi, keyingi komponent uni boshqacha talqin qilishi"
  - id: cs-injection
    note: "Injection shakllari va oldini olish qoidalari: kirishni validatsiya qilish, xavfsiz API, kontekstga mos escaping"
quiz:
  - q: "Injection testini rejalashtirishda birinchi savol qaysi?"
    options:
      - "Eng uzun payload ro'yxatini qayerdan olib, qancha so'rov yuborish kerak"
      - "Parametr qiymati server tomonda qaysi interpretatorga (SQL, shell) yetib boradi"
      - "Ilova oldida turgan WAF qaysi mahsulot va uning qaysi versiyasida"
      - "Parametr nomi `id` bilan tugaydimi yoki URL ichida ko'rinib turadimi"
    answer: 1
    explain: "CWE-74 ta'rifi ma'lumot keyingi komponentda boshqacha talqin qilinishi haqida. Qaysi komponent ekanini bilmasdan test tanlab bo'lmaydi va natijani o'qib bo'lmaydi."
  - q: "`q=gps` uchun `200`, `q` ichida bitta apostrof bilan `500 syntax error`, yana `q=gps` uchun `200`. Hisobotda nima deyiladi?"
    options:
      - "Ma'lumotlar bazasi o'g'irlangan: `500 syntax error` buni isbotlab beradi"
      - "Faqat validatsiya xatosi: ma'lumot olinmagani uchun topilma hisoblanmaydi"
      - "Server nosoz: `500` javobi test muhiti noto'g'ri sozlanganini bildiradi"
      - "SQL injection ko'rsatkichi: tasdiqlash uchun qo'shimcha tekshiruv kerak"
    answer: 3
    explain: "Differensial natija sintaksisga ta'sir qilishni ko'rsatadi, lekin ma'lumot olinmagan. Ko'rsatkichni ishonchli topilma qilish kodda string birlashtirish borligini ko'rish bilan bo'ladi."
  - q: "Bazaviy so'rovning o'zi `500` qaytarayotgan endpoint'da probe ham `500` qaytardi. To'g'ri xulosa?"
    options:
      - "Zaiflik tasdiqlandi: probe yuborilganda endpoint `500` xato qaytardi"
      - "Zaiflik yo'q: probe javobi bazaviy javobdan hech qanday farq qilmadi"
      - "Xulosa yo'q: avval endpoint normal ishlaydigan holatni topish kerak"
      - "Probe'ni yana ko'p marta yuborish kerak: farq oxiri albatta ko'rinadi"
    answer: 2
    explain: "Solishtirish uchun sog'lom bazaviy javob shart. Buzilgan endpoint'da har kirish bir xil xato beradi va signal yo'q."
  - q: "Laboratoriyada 500 javobida stack trace va SQL matni chiqdi. Bu qanday qayd etiladi?"
    options:
      - "Alohida topilma (`WSTG-ERRH-02`): ichki tuzilma oshkor bo'ladi"
      - "Injection topilmasining bir qismi: so'rov parametrlansa, o'zi yopiladi"
      - "Topilma emas, izoh: `500` javobida tafsilot chiqishi normal holat"
      - "Scope'dan tashqari: xato sahifasi ilovaga emas, web serverga tegishli"
    answer: 0
    explain: "Xato tafsilotini mijozga qaytarish mustaqil kamchilik. Parametrlangan so'rov injection'ni yopadi, boshqa xatolar esa hali ham stack ko'rsatadi."
  - q: "Qaysi tuzatish injection'ning ildiz sababiga qaratilgan?"
    options:
      - "Apostrof va boshqa maxsus belgilarni bloklaydigan WAF qoidasini qo'shish"
      - "Xato xabarini o'chirib, hujumchiga SQL tafsiloti ko'rinmasligini ta'minlash"
      - "Ma'lumotni buyruqdan ajratadigan API: parametrlangan so'rov, argument massivi"
      - "Frontend'da validatsiya qo'shib, xavfli belgilarni formada kiritishga yo'l qo'ymaslik"
    answer: 2
    explain: "WAF va xato yashirish belgini yashiradi. Injection Prevention Cheat Sheet'ning yadrosi: xavfsiz API, undan keyin kontekstga mos escaping va validatsiya qo'shimcha qatlam."
  - q: "Qaysi holatda injection sinovini to'xtatib, mijoz bilan gaplashish kerak?"
    options:
      - "Probe'ga server `400` qaytarib, kirishni validatsiyada rad etsa"
      - "Kirish sinov muhitidan tashqarida ma'lumotni o'zgartiradigan amalga ulangan bo'lsa"
      - "Bazaviy so'rovga javob vaqti atigi 50 ms bo'lib, ketma-ket yuborilganda ham barqaror qolsa"
      - "Sinalayotgan parametr API hujjatida turi va formati bilan yozilgan bo'lsa"
    answer: 1
    explain: "`UPDATE` yoki `DELETE` qiladigan so'rovda hatto sinov kirishi ham ko'p qatorga ta'sir qilishi mumkin. Bunday nuqta staging'da yoki kelishilgan sharoitda sinaladi."
task:
  title: "Probe natijasini tasniflash"
  prompt: |
    `indicator(base, probe)` funksiyasini yozing. Ikkalasi ham `{ status, body }`. Qoidalar shu tartibda:

    1. `base.status >= 500` bo'lsa `"xulosa yo'q"`.
    2. `probe.status >= 500` va probe tanasida `"syntax"` bo'lsa `"sintaksis ko'rsatkichi"`.
    3. `probe.status >= 500` bo'lsa `"noaniq xato"`.
    4. `probe.status === 400` bo'lsa `"validatsiya rad etdi"`.
    5. Aks holda `"ko'rsatkich yo'q"`.

    Starter bazaviy javobni tekshirmaydi va har `500` ni topilma deydi.
  lang: ts
  starter: |
    type Resp = { status: number; body: string };

    function indicator(base: Resp, probe: Resp): string {
      // TODO: avval bazaviy javobni tekshiring
      return probe.status >= 500 ? "sintaksis ko'rsatkichi" : "ko'rsatkich yo'q";
    }

    console.log(indicator({ status: 200, body: "[]" }, { status: 500, body: "syntax error" }));
    console.log(indicator({ status: 500, body: "timeout" }, { status: 500, body: "timeout" }));
  solution: |
    type Resp = { status: number; body: string };

    function indicator(base: Resp, probe: Resp): string {
      if (base.status >= 500) return "xulosa yo'q";
      if (probe.status >= 500) return probe.body.includes("syntax") ? "sintaksis ko'rsatkichi" : "noaniq xato";
      if (probe.status === 400) return "validatsiya rad etdi";
      return "ko'rsatkich yo'q";
    }

    console.log(indicator({ status: 200, body: "[]" }, { status: 500, body: "syntax error" }));
    console.log(indicator({ status: 500, body: "timeout" }, { status: 500, body: "timeout" }));
  solutionNotes: |
    - Bazaviy javob buzilgan bo'lsa, probe natijasi hech narsa demaydi.
    - "Noaniq xato" ham e'tiborga loyiq, lekin u log va kod bilan aniqlashtiriladi, injection deb yozilmaydi.
    - `400` yaxshi belgi, lekin boshqa parametr va yo'llar uchun kafolat emas.
    - "Ko'rsatkich yo'q" "zaiflik yo'q" degani emas: xatoni yashiradigan server ham shunday javob beradi.
  checklist:
    - "bazaviy 500 bo'lsa \"xulosa yo'q\""
    - "syntax so'zli 500 alohida"
    - "syntax'siz 500 \"noaniq xato\""
    - "400 validatsiya"
---

## Muammo

Mijoz: "Skanerimiz injection topmadi, demak toza, shundaymi?" Avtopark API'sida hisobot qidiruvi bor: `GET /api/v1/reports/search?q=`. Skaner ko'pincha login formasi va ochiq sahifalardan nariga o'tmaydi; autentifikatsiya ortidagi parametrni u umuman ko'rmagan bo'lishi mumkin. Boshqa tomondan, tajribasiz tester internetdan topilgan uzun payload ro'yxatini har maydonga yuboradi. Natija: log'da shovqin, ba'zida buzilgan ma'lumot va "nimadir 500 berdi" degan tushunarsiz topilma.

Injection mexanizmlari AppSec kursida batafsil: umumiy model (22-dars), SQL (23-25), command (26), path traversal (27), SSRF (28), template (29), XSS (33-36). Bu darsda savol: sinov tartibi qanday, dalil qanday bo'lishi kerak, qayerda to'xtash va nimani tuzatishni tavsiya qilish. Payload satrlari bu kursda yo'q; laboratoriyada faqat bitta zararsiz ko'rsatkich probe'i bor.

## Asosiy g'oya

### Interpretator xaritasi

CWE-74 injection'ni shunday tasvirlaydi: tashqi ma'lumotdan buyruq, so'rov yoki yozuv tuziladi va maxsus elementlar neytrallanmagani uchun keyingi komponent uni boshqacha talqin qiladi. Demak test birligi "parametr" emas, **parametr va u yetib boradigan interpretator** juftligi. 39-darsdagi ilova xaritasining har kirish nuqtasi uchun taxmin yozing:

| Kirish belgisi | Ehtimoliy interpretator | WSTG v4.2 |
|---|---|---|
| qidiruv, filtr, saralash, hisobot | SQL yoki ORM | `WSTG-INPV-05` |
| foydalanuvchi qidirish, katalog | LDAP | `WSTG-INPV-06` |
| fayl nomi, konvertor, "ping", arxiv | shell yoki fayl tizimi | `WSTG-INPV-12`, `WSTG-ATHZ-01` |
| xat yoki hujjat shabloni | template engine | `WSTG-INPV-18` |
| URL, webhook, "havoladan yuklash" | server tomondan HTTP | `WSTG-INPV-19` |
| matn boshqalarga ko'rsatiladi | brauzer (HTML, JS) | `WSTG-INPV-01`, `02` |

WSTG'ning 4.7 bo'limida 19 ta test bor. Ularning hammasini har loyihada bajarish shart emas: texnologiya aniqlash (16-dars) va xarita qaysi biri ma'noga ega ekanini aytadi. Lekin tanlamaganlaringizni sababi bilan yozib qo'ying.

### Sinov tartibi

```mermaid
flowchart TD
  A["Kirish nuqtasi va taxminiy interpretator"] --> B["Bazaviy javob: oddiy qiymat"]
  B --> C["Bitta zararsiz ko'rsatkich qiymati"]
  C --> D{"Farq bormi?"}
  D -- "Yo'q" --> E["Qayd: ko'rsatkich yo'q, cheklov bilan"]
  D -- "Ha" --> F["Takrorlash va bazaviyga qaytish"]
  F --> G["Sababni tasdiqlash: kod ko'rigi, server log'i"]
  G --> H["Topilma: ko'rsatkich yoki tasdiqlangan"]
```

Asosiy fikr **differensial solishtirish**: bitta qiymatning javobi emas, bazaviy qiymat bilan farqi signal beradi. Farq status kodi, javob tanasi, hajmi yoki vaqtida bo'lishi mumkin. Keyin bazaviy so'rovni takrorlang: endpoint o'z-o'zidan buzilmaganini ko'rsatadi.

### Ko'rsatkich va tasdiqlangan zaiflik

**Injection ko'rsatkichi** kirish interpretatorning sintaksisiga ta'sir qilayotganini bildiradi. Tasdiqlangan zaiflik esa ta'sirni yoki sababni isbotlaydi. Pentestda ko'rsatkichdan keyingi qadam scope va kelishuvga bog'liq: ma'lumot o'qimasdan sababni tasdiqlashning eng toza yo'li kodda string birlashtirishni ko'rish yoki mijoz dasturchisi bilan log'dagi so'rov matnini solishtirish. Gray-box yoki white-box'da bu bir necha daqiqalik ish, ma'lumot chiqarib olish esa keraksiz xavf (35-dars).

## Chuqurroq: signallar va cheklovlar

### Kirish nuqtasi faqat query parametri emas

Xaritada har kirish nuqtasining joyini ko'rsating, chunki ular ko'pincha turli kod yo'llaridan o'tadi:

- **URL yo'li va query**: id, filtr, saralash maydoni, sahifalash chegarasi;
- **so'rov tanasi**: JSON maydonlari, ularning tipi (satr o'rniga obyekt yoki massiv kelsa nima bo'ladi), fayl nomi;
- **header va cookie**: `User-Agent`, `Referer`, `X-Forwarded-For` ko'pincha log, tahlil jadvali yoki admin panelida keyinroq o'qiladi;
- **GraphQL argumentlari** (45-dars): bitta endpoint ortida o'nlab alohida kirish nuqtasi;
- **bilvosita manbalar**: webhook tanasi, import qilinadigan CSV, telemetriya qurilmasidan kelgan matn. Avtopark uchun GPS qurilmasi yuboradigan maydonlar ham ishonchsiz kirish.

Oxirgi ikki guruhda kirish bilan ta'sir orasida vaqt bor. Qiymat bugun yoziladi, ertaga hisobot generatori uni so'rovga yoki HTML'ga qo'yadi. Bunday stored yoki ikkinchi tartibli holatni sinash uchun qiymat keyin qayerda o'qilishini bilish kerak: dasturchidan so'rang, o'ziga xos zararsiz marker qoldiring va uni qayerda ko'rganingizni qayd qiling. Sinovdan keyin marker yozilgan yozuvlarni tozalash mijoz bilan kelishiladi.

### Kulrang va oq quti bilan ishlash

AppSec kursini o'tgan dasturchi uchun eng samarali yo'l ko'pincha kod va sinovni birga olib borish. Kod ko'rigida interpretatorga olib boradigan joylar (raw so'rov, `child_process`, template render, server tomondan HTTP chaqiruvi) topiladi, keyin orqaga, qaysi parametr u yerga yetishi aniqlanadi. Dinamik sinov esa shu juftliklarni tasdiqlaydi. Ikki yondashuv bir-birining bo'shlig'ini yopadi: SAST ko'p false positive beradi (kirish aslida validatsiyadan o'tgan bo'lishi mumkin), tashqi sinov esa xatoni yutib yuboradigan yo'llarni ko'rmaydi. Scope'ga kod kirmasa, buni hisobotda cheklov sifatida yozing.

### Signallarni o'qish

| Signal | Nima degani | Ehtiyot |
|---|---|---|
| sintaksis xatosi matni | qiymat interpretator satriga tushgan | xato matni boshqa qatlamdan bo'lishi mumkin |
| umumiy `500` | ishlov berilmagan istisno | injection bo'lishi shart emas |
| `400` va aniq validatsiya xabari | kirish rad etilgan | boshqa parametr tekshirilmagan |
| natijalar soni o'zgardi | so'rov mantiqi o'zgargan bo'lishi mumkin | qidiruv xususiyati ham shunday qiladi |
| javob vaqti o'sdi | ko'rsatkich bo'lishi mumkin | tarmoq shovqini, takrorlash kerak |

Manfiy natija ("farq yo'q") zaiflik yo'qligini isbotlamaydi: ilova xatoni yutib yuborishi, qiymat keyinroq boshqa joyda ishlatilishi (WSTG'dagi incubated holat, `WSTG-INPV-14`) yoki so'rov navbat orqali bajarilishi mumkin. Hisobotda nimani sinaganingiz va nimani sinay olmaganingizni yozing.

### Qatlamlar va noto'g'ri xulosalar

WAF yoki proxy qiymatni to'sib qo'ysa, siz ilovani emas, to'siqni sinadingiz. Buni hisobotda alohida ayting va mijozdan sinov manzilingiz uchun to'siqni vaqtincha chetda qoldirishni yoki staging berishni so'rang; to'siqni aylanib o'tish bu kurs doirasida emas. ORM ishlatilishi ham avtomatik himoya emas: raw so'rov va dinamik saralash nomlari alohida ko'riladi (AppSec 24-dars). NoSQL'da xato o'rniga so'rov operatori sifatida talqin qilinadigan obyekt kirishi muhim (AppSec 25-dars), ya'ni sinov JSON tipini ham tekshiradi.

### Kontekst va vaqt byudjeti

Bir interpretator ichida ham kontekst farq qiladi: qiymat SQL satr literali, son, ustun nomi yoki `ORDER BY` yo'nalishi bo'lishi mumkin. Satr kontekstida sezilarli belgi son kontekstida jim o'tadi, va aksincha. Shuning uchun parametr tipini xaritaga yozing va farq ko'rinmasa "bu kontekst sinalmadi" deb qoldiring. Engagement vaqti cheklangan: avval autentifikatsiyasiz yetib boriladigan, keyin past rol yetadigan, so'ng faqat admin yetadigan nuqtalarni ko'ring, har guruhda ma'lumot qiymati yuqorilarini birinchi qo'ying.

### Xavfsizlik chegarasi

Kirish nuqtasining orqasida nima turishini o'ylang. `SELECT` da probe zararsiz; `UPDATE` yoki `DELETE` ichida hatto oddiy sinov ham ko'p qatorga ta'sir qilishi mumkin. Email yuboradigan yoki navbatga vazifa qo'yadigan maydonda har so'rov real xatga aylanadi. Vaqtga asoslangan tekshiruvlar bazani band qiladi. Shuning uchun RoE'da sinov muhiti va tezlik chegarasi (`rateLimit`) oldindan kelishiladi.

## Misol: hisobot qidiruvida ko'rsatkich

> **Ta'lim maqsadida.** Qidiruv parametriga bitta zararsiz ko'rsatkich qiymati yuborish faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Differensial sinov

Uch so'rov: bazaviy qiymat, bitta apostrof (URL'da `%27`), yana bazaviy.

```pt run
const lab = pt.lab();
for (const q of ["gps", "%27", "gps"]) {
  const r = lab.web.request({ url: "/api/v1/reports/search?q=" + q, as: "alfa-disp" });
  console.log(q.padEnd(5), r.status, r.body.error ?? "natijalar: " + r.body.items.length);
}
pt.table(lab.web.findings().filter((f: { category: string }) => /INPV|ERRH/.test(f.category))
  .map((f: { id: string; severity: string; category: string }) => ({ id: f.id, severity: f.severity, wstg: f.category })));
```

```text
gps   200 natijalar: 1
%27   500 error: syntax error in query (o'quv modeli)
gps   200 natijalar: 1
 id         | severity | wstg
------------+----------+--------------
 WEB-sqli   | high     | WSTG-INPV-05
 WEB-errors | low      | WSTG-ERRH-02
```

Uchinchi so'rov `200`: endpoint ishlayapti, `500` faqat belgi bilan bog'liq. Model bitta probe'dan ikki topilma chiqardi: injection ko'rsatkichi va ortiqcha xato tafsiloti. Model SQL bajarmaydi va ma'lumot bermaydi, shuning uchun `WEB-sqli` ning ta'sir qismida "tasdiqlansa" deyilgan. Real ishda ham hisobot shunday ohangda bo'lishi kerak.

### Dalil va tozalash

`500` javobining tanasida nima borligini ko'ramiz. Bu ikkinchi topilmaning dalili.

```pt run
const lab = pt.lab();
const r = lab.web.request({ url: "/api/v1/reports/search?q=%27", as: "alfa-disp" });
console.log(r.body.query);
console.log(r.body.stack);
const hits = lab.eng.events({ source: "web" }).filter((e: { data: { status: number } }) => e.data.status >= 500);
for (const e of hits) console.log(e.time, e.data.user, e.data.path, "q=" + e.data.query.q, e.data.status);
```

```text
SELECT id, title FROM reports WHERE title ILIKE '%...%'
at ReportsRepo.search (/srv/api/src/reports/repo.js:41:17)
2026-03-02 09:00 alfa-disp /api/v1/reports/search q=' 500
```

So'rov shabloni va fayl yo'li mijozga qaytgan. Hisobotga shu ikki qator, uch so'rovlik ketma-ketlik va vaqt yetadi. Oxirgi qator himoyachi tomoni: access log'da foydalanuvchi, yo'l, parametr va `500`. Dasturchi `repo.js:41` ni ochib, qiymat so'rovga satr sifatida qo'shilganini tekshiradi: shu tasdiq topilmani ko'rsatkichdan aniq zaiflikka aylantiradi.

### Mashq: probe natijasini tasniflash

Differensial natijani tasniflaydigan funksiya yozing. Starter bazaviy javobni e'tiborsiz qoldiradi.

```pt run
type Resp = { status: number; body: string };

function indicator(base: Resp, probe: Resp): string {
  // TODO: avval bazaviy javobni tekshiring
  return probe.status >= 500 ? "sintaksis ko'rsatkichi" : "ko'rsatkich yo'q";
}

console.log(indicator({ status: 200, body: "[]" }, { status: 500, body: "syntax error" }));
console.log(indicator({ status: 500, body: "timeout" }, { status: 500, body: "timeout" }));
```

```pt test
const ok = { status: 200, body: "[]" };
check("sintaksis xatosi ko'rsatkich", () => indicator(ok, { status: 500, body: "syntax error near" }) === "sintaksis ko'rsatkichi");
check("buzilgan bazaviy javob", () => indicator({ status: 503, body: "" }, { status: 500, body: "syntax error" }) === "xulosa yo'q");
check("sababi noma'lum 500", () => indicator(ok, { status: 502, body: "bad gateway" }) === "noaniq xato");
check("validatsiya rad etishi", () => indicator(ok, { status: 400, body: "invalid q" }) === "validatsiya rad etdi");
check("farq yo'q", () => indicator(ok, { status: 200, body: "[1]" }) === "ko'rsatkich yo'q");
```

### Hisobot yozuvi namunasi

Topilma matni o'quvchi uchun uch savolga javob beradi: nima ko'rildi, nima isbotlanmadi, keyin nima qilinadi. Laboratoriya natijasi uchun:

```text
Sarlavha: Hisobot qidiruvida SQL injection ko'rsatkichi (WSTG-INPV-05)
Kuzatuv:  q=gps -> 200; q ichida bitta apostrof -> 500 syntax error; q=gps -> 200
Dalil:    javobda so'rov shabloni va repo.js:41 (vaqt: 2026-03-02 09:00, alfa-disp)
Isbotlanmagan: ma'lumot o'qish yoki o'zgartirish sinalmadi
Keyingi qadam: repo.js:41 kod ko'rigi, parametrlangan so'rov, retest
```

"Isbotlanmagan" qatori mijozni ham, testerni ham himoya qiladi: jiddiylik nimaga asoslanganini ko'rsatadi va kimdir keyin "siz baza o'qildi degansiz" deya olmaydi.

### Mijozga tushuntirish

"Skaner topmadi" degan savolga javob qamrov bilan beriladi: skaner qaysi sahifalarga yetib bordi, login qila oldimi, JSON tanadagi maydonlarni ko'rdimi, qaysi interpretatorga oid tekshiruvlari bor edi. Sizning hisobotingiz ham shu savollarga javob berishi kerak, aks holda u ham xuddi shunday noaniq bo'ladi. Kirish nuqtalari jadvalini (yo'l, parametr, taxminiy interpretator, sinaldi yoki yo'q, natija) ilovaga qo'shing: dasturchi undan kod ko'rigi ro'yxati sifatida foydalanadi.

## Qachon qo'llamaslik kerak

**Production'da yozuvchi amallar ustida ko'r-ko'rona sinov.** Buyurtma, to'lov, o'chirish yoki xabar yuborish parametrlari staging'da sinaladi.

**Uzun payload ro'yxati bilan "hamma narsani otish".** Shovqin ko'payadi, ma'lumot buzilishi mumkin va natijani tahlil qilib bo'lmaydi. Interpretator taxmini va bazaviy solishtirish kam so'rov bilan ko'proq beradi.

**Ko'rsatkichni "bazani o'qish mumkin" deb yozish.** Isbotlanmagan ta'sir mijozga noto'g'ri prioritet beradi va ishonchingizni kamaytiradi.

**Ma'lumot chiqarib "isbot kuchaytirish".** Real yozuvlarni olish 278-2 xavfini va shaxsiy ma'lumot muammosini keltiradi; kod ko'rigi bilan tasdiqlash yetarli.

**Skaner natijasi "toza" bo'lsa to'xtash.** Skaner ko'rmagan endpoint va autentifikatsiya ortidagi parametrlar hisobotda qamrov sifatida ko'rsatilishi kerak.

## Himoyachi nuqtai nazaridan

**Tuzatish.** Injection Prevention Cheat Sheet tartibi: imkon qadar xavfsiz API (parametrlangan so'rov, argument massivi), keyin kontekstga mos escaping, ustiga kirish validatsiyasi. SQL uchun `pg` da `$1` parametrlari, identifikator va saralash uchun allowlist; baza foydalanuvchisiga eng kam huquq, shunda qolgan xato ham kamroq zarar beradi.

**Xato boshqaruvi.** Mijozga umumiy xabar va korrelyatsiya id; stack va so'rov matni faqat server log'ida (AppSec 80-dars).

**Aniqlash.** Baza sintaksis xatolari sog'lom ilovada deyarli uchramaydi: ularni alohida log maydoni bilan yozib alert qiling. Qo'shimcha signallar: bitta foydalanuvchidan qisqa vaqtda ko'p `500`/`400`, g'ayritabiiy belgili parametrlar. Alert'da parametr qiymatini to'liq saqlashdan oldin unda shaxsiy ma'lumot bo'lishi mumkinligini hisobga oling.

**Hisobot va retest.** Topilma "ko'rsatkich" yoki "tasdiqlangan" deb aniq belgilanadi. Retestda o'sha uch so'rov takrorlanadi: apostrofli so'rov `200` yoki `400` qaytarishi, tanada ichki tafsilot bo'lmasligi kerak.

## Xulosa

- Injection testi parametr va interpretator juftligidan boshlanadi; WSTG-INPV ro'yxati shu xaritaga qarab tanlanadi.
- Signal bazaviy javob bilan farqdan olinadi; farq yo'qligi zaiflik yo'qligini isbotlamaydi.
- Ko'rsatkich va tasdiqlangan zaiflikni ajrating; tasdiqlash uchun ma'lumot emas, sabab (kod, log) qidiring.
- Yozuvchi va xabar yuboruvchi nuqtalar staging'da, kelishilgan sharoitda sinaladi.
- Keyingi dars brauzer tomonida bajariladigan sinfga o'tadi: XSS, CSRF va CORS.
