---
n: 4
slug: metodologiyalar
title: "Metodologiyalar: PTES, NIST SP 800-115, OSSTMM va WSTG"
summary: "To'rt asosiy ma'lumotnoma nimani hal qiladi va nimani hal qilmaydi: PTES ning yetti bo'limi, NIST SP 800-115 ning uch fazali baholash va to'rt bosqichli pentest modeli, OSSTMM 3 kanallari, test turlari va 4PP, OWASP WSTG v4.2 toifalari. Loyihaga metodologiya tanlash va birlashtirish, qamrov (coverage) jadvali va \"sinalmagan\" bandlarni hisobotda ko'rsatish."
duration: 50
sources:
  - id: ptes
    note: "Yetti bo'lim: pre-engagement, intelligence gathering, threat modeling, vulnerability analysis, exploitation, post exploitation, reporting"
  - id: nist-800-115
    note: "2.1-bo'lim (planning, execution, post-execution), 5.2.1 (planning, discovery, attack, reporting), texnika guruhlari (review, target identification and analysis, target vulnerability validation)"
  - id: osstmm
    note: "Besh kanal (Human, Physical, Wireless, Telecommunications, Data Networks), olti test turi, Four Point Process, rav, porosity, STAR hisoboti, ishtirok qoidalari"
  - id: wstg
    note: "v4.2: 4.1-4.12 toifalar va 3-bobdagi SDLC testing framework; \"Penetration Testing Methodologies\" sahifasi PTES va NIST 800-115 ga ishora qiladi"
quiz:
  - q: "Mijoz buxgalteriya web ilovasini sinatmoqchi. Qaysi kombinatsiya eng mos?"
    options:
      - "Faqat OSSTMM, chunki u barcha kanallarni qamraydi va ilova testlarini ham beradi"
      - "Faqat NIST 800-115, chunki u rasmiy davlat hujjati va web ilova test-keyslarini to'liq sanaydi"
      - "Jarayon uchun PTES yoki NIST 800-115, ilovaning o'z sinovlari uchun esa WSTG toifalari"
      - "Faqat WSTG, chunki ilova sinovida ruxsat, scope va hisobot kabi jarayon bosqichlari kerak emas"
    answer: 2
    explain: "WSTG ilovada nimani sinashni batafsil beradi, lekin engagement jarayoni (ruxsat, scope, hisobot) PTES yoki NIST bilan to'ldiriladi. OSSTMM ham ishlaydi, lekin yakka o'zi ilova test-keyslari ro'yxati emas."
  - q: "NIST SP 800-115 ning pentest modelidagi discovery va attack bosqichlari orasidagi bog'lanish qanday?"
    options:
      - "Chiziqli: discovery tugagach, unga qaytilmaydi va attack yakunlanadi"
      - "Attack paytida yangi ma'lumot chiqsa, yana discovery qilinadi"
      - "Teskari: avval attack bajariladi, discovery uning natijasini tekshiradi"
      - "Mustaqil: ikkalasi alohida shartnoma bo'yicha turli jamoalarga beriladi"
    answer: 1
    explain: "5.2.1-bo'limdagi rasmda attack'dan discovery'ga qaytuvchi yo'l bor: kirish yangi tizimlarni ko'rsatadi va razvedka takrorlanadi."
  - q: "OSSTMM bo'yicha nishon jamoasi test haqida (doira, kanal va vektorlar) oldindan xabardor qilinmaydigan va tahlilchi ham himoya haqida oldindan bilmaydigan tur qaysi?"
    options:
      - "Double blind"
      - "Tandem"
      - "Gray box"
      - "Reversal"
    answer: 0
    explain: "OSSTMM da Blind da nishon audit tafsilotlarini oldindan biladi, Double Blind da esa bilmaydi. Tandem da ikkala tomon hammasini biladi; Reversal da tahlilchi biladi, nishon bilmaydi."
  - q: "Hisobotda WSTG'ning 19 ta input validation testidan 6 tasi bajarilgan va natija \"zaiflik topilmadi\" deb yozilgan. Muammo nimada?"
    options:
      - "Muammo yo'q: zaiflik topilmagan bo'lsa, ilova toza deb yozish to'g'ri"
      - "WSTG toifalari eskirgan, shuning uchun 19 ta testni sanash noto'g'ri"
      - "Ortiqcha yozilgan: hisobotda faqat kritik topilmalar ko'rsatilishi kerak"
      - "Qamrov ko'rsatilmagan: bajarilmagan testlar va sababi yozilmagan"
    answer: 3
    explain: "\"Topilmadi\" faqat bajarilgan testlarga tegishli. Sinalmagan bandlar va sababi (scope, vaqt, muhit) alohida yoziladi."
  - q: "OSSTMM dagi 4PP ga qaysi to'rtlik kiradi?"
    options:
      - "Planning, discovery, exploitation, reporting"
      - "Induction, inquest, interaction, intervention"
      - "Reconnaissance, exploitation, persistence, exfiltration"
      - "Preparation, identification, reporting, retesting"
    answer: 1
    explain: "Four Point Process: Induction (muhit qonuniyatlari), Inquest (nishon chiqaradigan izlarni o'rganish), Interaction (javob chaqiradigan o'zaro ta'sir), Intervention (resurslarni o'zgartirib chegaralarni topish). Planning, discovery, attack va reporting esa NIST pentest bosqichlari."
  - q: "Metodologiyaga amal qilingani nimani kafolatlaydi?"
    options:
      - "Barcha zaifliklar topilganini va qamrovdan tashqarida hech narsa qolmaganini"
      - "Mijoz tizimi xavfsiz ekanini va keyingi sinovgacha ham shunday qolishini"
      - "Ish izchil va takrorlanadigan bo'lishini, lekin topilmalar to'liqligini emas"
      - "Sinov uchun qonuniy ruxsat bor deb hisoblanishini va scope to'g'riligini"
    answer: 2
    explain: "NIST 800-115 ta'kidlagan foyda izchillik va tuzilish; u to'liqlik ham, ruxsat ham bermaydi."
task:
  title: "Qamrov hisoboti"
  prompt: |
    `coverage(items)` funksiyasini yozing. Har element `{ id, status, reason? }`, `status`: `"tested"`, `"not-tested"` yoki `"na"` (tegishli emas).

    Qaytaring: `{ applicable, tested, percent, missingReason }`:
    - `applicable`: `na` bo'lmaganlar soni;
    - `tested`: `tested` soni;
    - `percent`: `tested / applicable * 100`, butun songa yaxlitlangan (`applicable` 0 bo'lsa, 0);
    - `missingReason`: `not-tested` yoki `na` bo'lib, `reason` i bo'sh yoki yo'q elementlar `id` lari (kirish tartibida).
  lang: ts
  starter: |
    type Item = { id: string; status: "tested" | "not-tested" | "na"; reason?: string };

    function coverage(items: Item[]) {
      // TODO: na va sababsiz bandlarni hisobga oling
      const tested = items.filter((i) => i.status === "tested").length;
      return { applicable: items.length, tested, percent: (tested / items.length) * 100, missingReason: [] as string[] };
    }

    console.log(coverage([
      { id: "WSTG-ATHZ-01", status: "tested" },
      { id: "WSTG-ATHZ-02", status: "not-tested" },
      { id: "WSTG-ATHZ-03", status: "na", reason: "bitta rol" },
    ]));
  solution: |
    type Item = { id: string; status: "tested" | "not-tested" | "na"; reason?: string };

    function coverage(items: Item[]) {
      const applicable = items.filter((i) => i.status !== "na").length;
      const tested = items.filter((i) => i.status === "tested").length;
      const percent = applicable === 0 ? 0 : Math.round((tested / applicable) * 100);
      const missingReason = items.filter((i) => i.status !== "tested" && !i.reason).map((i) => i.id);
      return { applicable, tested, percent, missingReason };
    }

    console.log(coverage([
      { id: "WSTG-ATHZ-01", status: "tested" },
      { id: "WSTG-ATHZ-02", status: "not-tested" },
      { id: "WSTG-ATHZ-03", status: "na", reason: "bitta rol" },
    ]));
  solutionNotes: |
    - `na` maxrajdan chiqariladi, lekin sababsiz `na` qamrovni sun'iy oshiradi, shuning uchun u ham `missingReason` ga tushadi.
    - Foiz sifatni o'lchamaydi: yuzaki bajarilgan test ham `tested` bo'ladi.
    - Bo'sh ro'yxatda nolga bo'lish oldini olinadi.
  checklist:
    - "na bandlar maxrajga kirmaydi"
    - "sababsiz not-tested va na ro'yxatga tushadi"
    - "applicable 0 bo'lsa percent 0"
---

## Muammo

Ikki pentest jamoasi bitta ilovani sinadi. Birinchisi 40 ta topilma, ikkinchisi 7 ta topilma beradi. Qaysi biri yaxshi ishlagan? Buni topilma soni aytmaydi. Javob boshqa savollarda: nima sinalgan, nima sinalmagan, qaysi tartibda va qanday dalil bilan? Metodologiya shu savollarga oldindan javob beradi.

Metodologiyasiz ishning uch belgisi: tester o'ziga qiziq joyda qoladi, zerikarli tekshiruvlar tushib qoladi; ikkinchi tester natijani takrorlay olmaydi; hisobot "topdik" deydi, lekin "tekshirdik va topmadik" demaydi. Mijoz esa hisobotdagi jimlikni "toza" deb o'qiydi.

## Asosiy g'oya

Metodologiya retsept emas, karkas: bosqichlar tartibi, har bosqichda nima qilinishi va nima yozilishi. NIST SP 800-115 ga ko'ra bosqichli metodologiya izchillik va tuzilish beradi, sinov risklarini kamaytiradi va yangi xodimning ishga kirishini osonlashtiradi. To'rt ma'lumotnoma turli savollarga javob beradi:

| Ma'lumotnoma | Asosiy savol | Kuchli tomoni | Cheklovi |
|---|---|---|---|
| PTES | Engagement boshidan oxirigacha qanday boradi? | Pre-engagement va hisobot bosqichlari batafsil | Ayrim texnik qismlari eskirgan |
| NIST SP 800-115 | Tashkilot sinovni qanday rejalaydi va o'tkazadi? | Rejalashtirish, RoE, ma'lumot bilan ishlash | 2008-yildagi hujjat, cloud va zamonaviy API'lar davridan oldin yozilgan |
| OSSTMM 3 | Operatsion xavfsizlikni qanday o'lchaymiz? | Kanallar, test turlari, metrikalar | Atamalari o'ziga xos, o'rganish qiyin |
| OWASP WSTG | Web ilovada aynan nimani sinaymiz? | Raqamlangan test-keyslar | Faqat web va API |

### PTES

Penetration Testing Execution Standard yettita bo'lim: pre-engagement interactions, intelligence gathering, threat modeling, vulnerability analysis, exploitation, post exploitation, reporting. Uning qiymati texnikadan oldingi va keyingi qismda: ruxsat, scope, RoE (3-dars) va mijozga mos hisobot.

### NIST SP 800-115

Hujjat umumiy xavfsizlik baholashini uch fazaga ajratadi: **planning** (aktivlar, tahdidlar, nazoratlar, yondashuv, loyiha rejasi), **execution** (zaifliklarni topish va kerak bo'lsa tasdiqlash) va **post-execution** (ildiz sabablarni tahlil qilish, tavsiyalar, yakuniy hisobot). Pentest uchun esa to'rt bosqich: planning, discovery, attack va reporting. Attack paytida yangi ma'lumot chiqsa, discovery takrorlanadi.

Texnikalar uch guruhga bo'linadi: **review** (hujjat, log, ruleset, konfiguratsiya ko'rigi, sniffing, fayl yaxlitligi), **target identification and analysis** (discovery, port va xizmat aniqlash, zaiflik skani, simsiz tarmoq) va **target vulnerability validation** (parol sinash, pentest, ijtimoiy muhandislik). Bu bo'linish muhim: review ko'pincha xavfsiz va arzon, validation esa eng xavfli va eng ko'p ruxsat talab qiladi.

### OSSTMM 3

ISECOM ning Open Source Security Testing Methodology Manual hujjati xavfsizlikni o'lchashga qaratilgan. U besh **kanal** ajratadi: Human, Physical, Wireless, Telecommunications, Data Networks. Olti test turi tahlilchi va nishon nimani bilishiga qarab farqlanadi:

| Tur | Tahlilchi bilimi | Nishon bilimi |
|---|---|---|
| Blind | himoya va aktivlarni bilmaydi | audit tafsilotlarini biladi |
| Double blind | bilmaydi | oldindan bilmaydi |
| Gray box | cheklangan, kanallarni biladi | tayyorlangan |
| Double gray box | cheklangan | doira va muddatni biladi |
| Tandem | hammasini biladi | hammasini biladi |
| Reversal | jarayonlarni biladi | nima, qanday, qachon bilmaydi |

"Black box" yoki "gray box" kabi so'zlar turli odamlarda turli ma'noda ishlatiladi; OSSTMM jadvali ularni ikki tomon uchun aniqlashtiradi. Metodologiyaning ish jarayoni **Four Point Process** (4PP): induction (muhit qonuniyatlari), inquest (nishon qoldiradigan izlar va signallar), interaction (javob chaqiradigan ta'sir), intervention (resurslarni o'zgartirib ishlash chegaralarini topish). O'lchov uchun **porosity** (ko'rinish, kirish va ishonch nuqtalari) va **rav** (hujum yuzasining, ya'ni nishon bilan nazoratsiz o'zaro ta'sirlar miqdorining shkalasi) kiritilgan. Natija STAR (Security Test Audit Report) shaklida: qamrov, metrikalar va tahlilchi imzosi, shunda keyingi sinov bilan solishtirish mumkin.

OSSTMM ishtirok qoidalari ham beradi: yozma ruxsatsiz hech qanday sinov o'tkazilmaydi, scope shartnomada aniq bo'ladi, DoS uchun aniq ruxsat kerak, tahlilchi nishonni avvalgidan kam xavfsiz holatda qoldirmaydi.

### OWASP WSTG

Web Security Testing Guide v4.2 ning 4-bobi o'n ikki toifaga bo'lingan: information gathering, configuration and deployment, identity management, authentication, authorization, session management, input validation, error handling, cryptography, business logic, client-side va API testing. Har test-keysning identifikatori bor (`WSTG-ATHZ-04`), shuning uchun hisobot va mijoz bir narsani gapiradi. 3-bobdagi testing framework esa SDLC bosqichlariga (ishlab chiqishdan oldin, loyihalash, ishlab chiqish, joylashtirish, ekspluatatsiya) mos tekshiruvlarni beradi. 5-modulda WSTG'ni to'liq ishlatamiz.

## Chuqurroq: tanlash va birlashtirish

Amaliy loyiha bitta hujjatga sig'maydi. Ko'p uchraydigan yondashuv uch qatlam:

1. **Jarayon:** PTES yoki NIST bosqichlari (ruxsat, scope, discovery, tasdiqlash, hisobot).
2. **Domen uchun tekshiruv ro'yxati:** web va API uchun WSTG, mobil uchun MASTG, konfiguratsiya uchun CIS Benchmarks, cloud uchun provayder hujjatlari.
3. **Texnik til:** ATT&CK texnika id'lari (6-dars), topilmalarni aniqlash bilan bog'lash uchun.

Metodologiya tanlovida mijoz talablari ham ishtirok etadi: shartnomada yoki auditda aniq standart nomi so'ralishi mumkin. Talab bo'lsa, shuni yozing va chetlanishlarni sababi bilan ko'rsating.

### Avtopark uchun reja namunasi

Mijoz: tashqi perimetr va mijozlar API'si, besh ish kuni, gray box (ikki sinov akkaunti). Reja shunday ko'rinishi mumkin:

| Kun | PTES bosqichi | Asosiy ish | Yozib olinadigan natija |
|---|---|---|---|
| 1 | pre-engagement, intelligence | RoE tasdig'i, passiv razvedka, aktivlar ro'yxati | aktiv jadvali, ochiq savollar |
| 2 | intelligence, threat modeling | kelishilgan tezlikda skan, ssenariy tanlovi | xizmatlar xaritasi, ustuvorlik |
| 3 | vulnerability analysis, exploitation | API uchun WSTG AUTHN va AUTHZ bandlari | tasdiqlangan topilmalar |
| 4 | vulnerability analysis | session, input validation, konfiguratsiya | topilmalar va "sinalmagan" ro'yxati |
| 5 | reporting | dalillarni tekshirish, hisobot qoralamasi, yopilish yig'ilishi | hisobot, tozalash tasdig'i |

Ikkita narsaga e'tibor bering. Birinchi: hisobot oxirgi kunning ishi emas, qaydlar birinchi kundan yuritiladi (7-dars), aks holda dalil yo'qoladi. Ikkinchi: kritik topilma besh kunni kutmaydi, u topilgan zahoti favqulodda kanal orqali aytiladi.

### Sifatni nimadan bilasiz

Metodologiyaga ergashish o'z-o'zidan sifat emas. Quyidagi savollar foydaliroq:

- Boshqa tester hisobotdagi qadamlar va dalillar asosida topilmani qayta ko'ra oladimi?
- Har topilmada ta'sir biznes tilida yozilganmi?
- "Topilmadi" degan har xulosaning orqasida bajarilgan test identifikatori bormi?
- Rejadan chetlanish (vaqt, muhit, to'xtatish) sanasi bilan yozilganmi?

Shu to'rttasiga javob bor bo'lsa, qaysi nomli hujjat ishlatilgani ikkinchi darajali.

### Chegara holatlar

- **Vaqt kam.** To'liq ro'yxatni bajarib bo'lmaydi: risk bo'yicha tanlang va qolganini "sinalmagan" deb yozing.
- **Black box va qamrov.** Tester ichki tuzilishni bilmasa, ba'zi kod yo'llari hech qachon topilmaydi. Gray box ko'pincha bir xil vaqtda ko'proq qamrov beradi.
- **Metodologiya raqamlari.** WSTG versiyalari o'zgaradi va identifikatorlar ko'chishi mumkin, shuning uchun hisobotda versiyani yozing.
- **Sertifikat emas.** "OWASP bo'yicha sinaldi" yozuvi hech kim tomonidan berilgan muvofiqlik sertifikati emas.

## Misol: qamrovni o'lchash

Laboratoriya WSTG toifalarini o'z checklist'ida saqlaydi va qaysi testlarga laboratoriya amallari borligini ko'rsatadi. Bu blok faqat ma'lumot o'qiydi.

```pt run
const lab = pt.lab();
pt.table(lab.web.wstg().map((c: any) => ({
  toifa: c.id, testlar: c.tests.length, labda: c.tests.filter((t: any) => t.lab).length,
})));
```

```text
 toifa     | testlar | labda
-----------+---------+-------
 WSTG-INFO | 10      | 5
 WSTG-CONF | 11      | 2
 WSTG-IDNT | 5       | 2
 WSTG-ATHN | 10      | 2
 WSTG-ATHZ | 4       | 3
 WSTG-SESS | 9       | 4
 WSTG-INPV | 19      | 2
 WSTG-ERRH | 2       | 1
 WSTG-CRYP | 4       | 0
 WSTG-BUSL | 9       | 2
 WSTG-CLNT | 13      | 1
 WSTG-APIT | 1       | 1
```

`WSTG-INPV` da 19 testdan faqat 2 tasining laboratoriya amali bor, `WSTG-CRYP` da birortasi ham yo'q. Bu model cheklovi, real loyihada esa xuddi shunday jadval vaqt va vosita cheklovini ko'rsatadi: qaysi toifa qo'lda tekshiriladi, qaysi biri rejaga kirmaydi.

Metodologiyalarni solishtirishda ham jadval foydali. Quyidagi moslashtirish kursning o'qishi, rasmiy ekvivalentlik emas.

```pt run
pt.table([
  { bosqich: "tayyorgarlik", PTES: "pre-engagement", NIST: "planning" },
  { bosqich: "razvedka", PTES: "intelligence, threat modeling", NIST: "discovery" },
  { bosqich: "tahlil", PTES: "vulnerability analysis", NIST: "discovery" },
  { bosqich: "tasdiqlash", PTES: "exploitation, post exploitation", NIST: "attack" },
  { bosqich: "yakun", PTES: "reporting", NIST: "reporting" },
]);
```

```text
 bosqich      | PTES                            | NIST
--------------+---------------------------------+-----------
 tayyorgarlik | pre-engagement                  | planning
 razvedka     | intelligence, threat modeling   | discovery
 tahlil       | vulnerability analysis          | discovery
 tasdiqlash   | exploitation, post exploitation | attack
 yakun        | reporting                       | reporting
```

PTES tahdid modellashni alohida bo'lim qiladi (5-dars), NIST esa uni rejalashtirishdagi tahdidlar va discovery ichida ko'radi. Kurs modullari ham shu tartibda: razvedka, skan, tahlil, sinov, hisobot.

### Mashq: qamrov hisoboti

Hisobotga qo'yiladigan qamrov raqamlarini hisoblaydigan funksiya yozing. Sababsiz "sinalmagan" yoki "tegishli emas" bandi hisobotda qabul qilinmaydi.

```pt run
type Item = { id: string; status: "tested" | "not-tested" | "na"; reason?: string };

function coverage(items: Item[]) {
  // TODO: na va sababsiz bandlarni hisobga oling
  const tested = items.filter((i) => i.status === "tested").length;
  return { applicable: items.length, tested, percent: (tested / items.length) * 100, missingReason: [] as string[] };
}

console.log(coverage([
  { id: "WSTG-ATHZ-01", status: "tested" },
  { id: "WSTG-ATHZ-02", status: "not-tested" },
  { id: "WSTG-ATHZ-03", status: "na", reason: "bitta rol" },
]));
```

```pt test
const run = (xs: [string, "tested" | "not-tested" | "na", string?][]) => coverage(xs.map(([id, status, reason]) => ({ id, status, reason })));
check("na maxrajga kirmaydi", () => run([["a", "tested"], ["b", "na", "r"]]).applicable === 1);
check("foiz butun songa yaxlitlanadi", () => run([["a", "tested"], ["b", "tested"], ["c", "not-tested", "r"]]).percent === 67);
check("sababsiz bandlar tartib bilan", () => run([["a", "na"], ["b", "tested"], ["c", "not-tested", ""]]).missingReason.join() === "a,c");
check("sababli bandlar ro'yxatda yo'q", () => run([["a", "not-tested", "vaqt"]]).missingReason.length === 0);
check("hammasi na bo'lsa foiz 0", () => run([["a", "na", "r"]]).percent === 0 && run([]).percent === 0);
```

## Qachon qo'llamaslik kerak

**Metodologiyani tekshiruv ro'yxatidek ko'r-ko'rona bajarmang.** Business logic zaifliklari (46-dars) ro'yxatda tayyor band sifatida topilmaydi: ilovani tushunish kerak.

**Barcha bandni production'da bajarmang.** Ayrim testlar yozuv yaratadi yoki yuklama beradi. RoE ruxsat etmasa, ular alohida muhitda yoki umuman bajarilmaydi.

**Metodologiya nomini bezak qilmang.** Hisobotda "PTES bo'yicha" deb yozib, qamrovni ko'rsatmaslik mijozni aldashga yaqin.

**Kichik va tor ish uchun to'liq karkas shart emas.** Bitta endpoint'ni tuzatishdan keyin qayta tekshirish (retest) uchun bitta aniq test-keys va dalil kifoya.

## Himoyachi nuqtai nazaridan

Metodologiya himoyachi uchun ham so'rov varaqasi. Mijoz shartnomada quyidagilarni talab qilsin: qaysi ma'lumotnoma va versiya, qaysi test toifalari rejada, qaysilari yo'q va nega; har topilmaga test identifikatori; oxirida qamrov jadvali. Shunda keyingi yil boshqa jamoa natijasi solishtiriladi. Ichki jamoa WSTG toifalarini CI va kod ko'rigiga ham ko'chirishi mumkin: aniqlangan sinf tuzatilgandan keyin qayta paydo bo'lmasligi uchun.

## Xulosa

- PTES engagement oqimini, NIST 800-115 rejalashtirish va bajarishni, OSSTMM o'lchashni va test turlarini, WSTG web test-keyslarini beradi.
- NIST: baholash planning, execution, post-execution; pentest planning, discovery, attack, reporting.
- Loyihada odatda jarayon karkasi va domen checklist'i birga ishlatiladi.
- "Topilmadi" faqat sinalgan narsaga tegishli: qamrov va sababli istisnolar hisobotda bo'ladi.
- Keyingi dars sinovni qaysi hujumchiga moslashni, ya'ni tahdid modelini ko'rsatadi.
