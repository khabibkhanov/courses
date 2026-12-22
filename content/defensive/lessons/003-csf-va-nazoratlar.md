---
n: 3
slug: csf-va-nazoratlar
title: "NIST CSF 2.0 va CIS Controls: himoyani qayerdan boshlash"
summary: "CSF 2.0 ning olti funksiyasi va kategoriyalari, joriy va maqsad profili, CIS Controls v8.1 va Implementation Group'lar, NIST SP 800-53 bilan bog'liqlik; laboratoriyada yig'ilayotgan loglar qaysi hujum izini ko'rsatishini o'lchash va bo'shliqni ustuvorlik bo'yicha tartiblash."
duration: 45
sources:
  - id: nist-csf2
    note: "CSWP 29: Table 1 (6 funksiya va kategoriyalar), ID.AM, ID.RA, DE.CM, DE.AE subkategoriyalari, 3.1-bo'lim (Organizational Profile), 3.2 (Tier 1-4)"
  - id: cis-controls
    note: "CIS Controls v8.1 ro'yxati (18 control) va Implementation Group'lar; IG1 da 56 Safeguard"
  - id: nist-800-53
    note: "Rev. 5 katalogi (release 5.2.0, usnistgov/oscal-content): 20 control oilasi; AU-2, AU-6, AU-11, SI-4, IR-4, CM-8"
quiz:
  - q: "Rahbar \"biz CSF bo'yicha Tier 3 bo'lishimiz kerak, shunda hamma subkategoriya bajarilgan bo'ladi\" deydi. Nima noto'g'ri?"
    options:
      - "CSF 2.0 da Tier'lar olib tashlangan, o'rniga funksiya ballari kiritilgan"
      - "Tier 3 yetmaydi: hamma subkategoriya uchun Tier 4 (Adaptive) kerak"
      - "Tier amaliyot qat'iyligini tavsiflaydi, kerakli natijalarni profil belgilaydi"
      - "Tier har subkategoriyaga qo'yiladi, umumiy daraja talab qilib bo'lmaydi"
    answer: 2
    explain: "Tier'lar boshqaruv amaliyotining qanchalik tizimli ekanini tavsiflaydi (Partial, Risk Informed, Repeatable, Adaptive). Qaysi natijalar kerakligi Organizational Profile'da yoziladi; Tier uni tanlashda yordam beradi."
  - q: "Jamoa faqat web va Linux loglarini yig'adi. CSF bo'yicha qaysi xulosa to'g'ri?"
    options:
      - "DE.CM bajarilgan: log yig'ish talab qilinadi, web va Linux loglari yig'ilyapti"
      - "DE.CM qisman: cloud va IdP kuzatilmaydi, u yerdagi iz ko'rinmaydi"
      - "DE.CM'ga aloqasiz: cloud va IdP'ni GV.SC shartnomasi to'liq yopadi"
      - "Bu Protect bo'shlig'i: cloud va IdP'da MFA bo'lsa, kuzatuv shart emas"
    answer: 1
    explain: "DE.CM natijalari tarmoq, xodim faoliyati, tashqi provayder va dasturiy muhit monitoringini ajratadi. Laboratoriyada cloud va IdP ssenariylarining izlari yig'ilmagan manbada edi. Log borligi natijani to'liq bajarmaydi."
  - q: "Kichik jamoada xavfsizlik uchun bir kishi bor. Qayerdan boshlash oqilona?"
    options:
      - "SP 800-53 Rev. 5 dagi hamma control'ni navbat bilan joriy etish"
      - "Avval SOAR olish: avtomatlashtirish yetishmayotgan nazoratlarni yopadi"
      - "IG3 dan boshlash: unda hamma Safeguard bor, qayta ish qilinmaydi"
      - "CIS IG1 va tanlangan CSF natijalari: inventar, hisoblar, log, zaxira"
    answer: 3
    explain: "CIS IG1 ni bazaviy gigiyena sifatida, resursi cheklangan tashkilot uchun ham qo'llanadigan to'plam deb ta'riflaydi. 800-53 katalogi va IG3 boshlanish nuqtasi emas; SOAR ma'lumot va jarayonsiz foyda bermaydi."
  - q: "Auditor \"AU-11 bor\" deb belgilashni so'raydi, chunki logrotate sozlangan. Halol javob qaysi?"
    options:
      - "Muddat asoslanganini va eski yozuv topilishini dalil bilan ko'rsatish kerak"
      - "Ha: logrotate konfiguratsiyasi muddatni belgilaydi, bu to'liq dalil"
      - "Yo'q: AU-11 faqat o'zgarmas (WORM) saqlash bilan bajariladi"
      - "AU-11 SOC ishi emas: savol tizim administratoriga berilishi kerak"
    answer: 0
    explain: "AU-11 audit yozuvlarini saqlash haqida. Konfiguratsiya borligi yozuv saqlanib, qidirib topilishini isbotlamaydi. Tekshiruv dalili kerak."
  - q: "Gap tahlilida ikki bo'shliq: RS.MA-01 (0 -> 2, vazn 4) va ID.AM-01 (2 -> 3, vazn 5). `(maqsad - joriy) x vazn` qoidasida qaysi oldin?"
    options:
      - "ID.AM-01: vazni 5, 4 dan katta"
      - "RS.MA-01: 2 x 4 = 8, ID.AM-01: 1 x 5 = 5"
      - "Teng: ikkalasida ham bo'shliq bor"
      - "ID.AM-01: Identify funksiyasi oldin turadi"
    answer: 1
    explain: "Bu kursdagi sodda ustuvorlik balli. Funksiyalar ketma-ket bosqich emas, shuning uchun tartib vazn va bo'shliqdan chiqadi; haqiqiy qarorda bog'liqlik (inventarsiz monitoring ishlamaydi) ham hisobga olinadi."
  - q: "Profilni kim tuzadi va nimaga tayanadi?"
    options:
      - "Vositalar vendori: u qaysi natijalar yoqilganini biladi, profil uning hisobotidan ko'chiriladi"
      - "NIST har soha uchun majburiy tayyor profil beradi, tashkilot uni o'zgartirmasdan qabul qiladi"
      - "Tashkilot missiyasi, tahdid va talablariga tayanadi; Community Profile asos bo'ladi"
      - "Pentest guruhi: topilmalar maqsad profili, tuzatilgani joriy profil"
    answer: 2
    explain: "CSF profili tashkilot sharoitiga moslanadi; Community Profile boshlang'ich asos bo'la oladi, lekin o'zining maqsad profili o'rnini bosmaydi."
task:
  title: "Bo'shliqlarni tartiblash"
  prompt: |
    `gapPlan(list)` funksiyasini yozing. Har element: `id`, `current`, `target` (0-3, kurs shkalasi) va `weight`.

    1. Faqat `target > current` bo'lgan elementlarni qoldiring.
    2. Har biriga `gap = target - current` va `score = gap * weight` qo'shing.
    3. `score` kamayish tartibida, teng bo'lsa `id` bo'yicha alifbo tartibida saralang.
    4. Natija elementlari: `{ id, gap, score }`.

    0-3 shkalasi CSF Tier emas, bu kursning soddalashtirilgan bahosi.
  lang: ts
  starter: |
    type Outcome = { id: string; current: number; target: number; weight: number };

    function gapPlan(list: Outcome[]): { id: string; gap: number; score: number }[] {
      // TODO: hozir hamma satr qaytadi, tartib ham, farq ham yo'q
      return list.map((o) => ({ id: o.id, gap: o.target, score: o.weight }));
    }

    console.log(gapPlan([
      { id: "DE.CM-01", current: 1, target: 3, weight: 3 },
      { id: "ID.AM-01", current: 2, target: 3, weight: 5 },
      { id: "RS.MA-01", current: 0, target: 2, weight: 4 },
      { id: "PR.DS", current: 3, target: 3, weight: 5 },
    ]));
  solution: |
    type Outcome = { id: string; current: number; target: number; weight: number };

    function gapPlan(list: Outcome[]): { id: string; gap: number; score: number }[] {
      return list
        .filter((o) => o.target > o.current)
        .map((o) => ({ id: o.id, gap: o.target - o.current, score: (o.target - o.current) * o.weight }))
        .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
    }

    console.log(gapPlan([
      { id: "DE.CM-01", current: 1, target: 3, weight: 3 },
      { id: "ID.AM-01", current: 2, target: 3, weight: 5 },
      { id: "RS.MA-01", current: 0, target: 2, weight: 4 },
      { id: "PR.DS", current: 3, target: 3, weight: 5 },
    ]));
  solutionNotes: |
    - Bajarilgan natijalar rejaga kirmaydi, aks holda ro'yxat shovqinga to'ladi.
    - `score` ikki omilni birlashtiradi: qancha yetishmayapti va qanchalik muhim.
    - Teng ballda `id` bo'yicha tartib natijani takrorlanuvchi qiladi.
    - Bu ball xavfni o'lchamaydi: vaznni kim va nimaga asosan bergani yozilishi kerak.
  checklist:
    - "Bajarilgan natijalar chiqarib tashlanadi"
    - "Ball gap va vazn ko'paytmasi"
    - "Saralash teng ballda ham barqaror"
---

## Muammo

Avtopark MChJ'da audit oldidan rahbar so'raydi: "Xavfsizlikda qayerdamiz?" IT administratori: antivirus bor, devor bor, loglar yoziladi. SOC tahlilchisi: kirish loglari qayerda ekanini bilmaymiz, mon01 ogohlantirishlarini kim o'qishi noma'lum. Ikkalasi ham rost gapiryapti, lekin umumiy tili yo'q. Umumiy til bo'lmasa, byudjet ko'pincha eng ko'p shovqin ko'targan vositaga ketadi: yana bir skaner, yana bir dashboard, hodisa kelganda esa javob beradigan odam va tartib yo'q.

Ikkinchi xato teskarisi: katalogdan yuzlab nazoratni ko'chirib olib, hammasini "rejada" deb yozish. Bir yildan keyin jadvalda hammasi sariq, hech narsa o'lchanmagan. Freymvork savolni tartibga soladi: nimaga erishmoqchimiz, hozir nima bor, farq qayerda va qaysi farqni birinchi yopamiz.

## Asosiy g'oya

### CSF 2.0: olti funksiya

NIST CSF 2.0 (2024-yil fevral) natijalarni olti funksiyaga ajratadi. Har biri kategoriyalar va subkategoriyalarga bo'linadi. Funksiyalar ketma-ket bosqich emas: ular bir vaqtda ishlaydi.

| Funksiya | SOC tilida savol | Kategoriyalar (qisqartmalari) |
|---|---|---|
| Govern (GV) | Kim qaror qiladi, qaysi talab va xavf ishtahasi bilan? | GV.OC, GV.RM, GV.RR, GV.PO, GV.OV, GV.SC |
| Identify (ID) | Nimamiz bor va unga nima tahdid qiladi? | ID.AM, ID.RA, ID.IM |
| Protect (PR) | Nima oldini oladi? | PR.AA, PR.AT, PR.DS, PR.PS, PR.IR |
| Detect (DE) | Nima yuz berayotganini qanday ko'ramiz? | DE.CM, DE.AE |
| Respond (RS) | Hodisada nima qilamiz? | RS.MA, RS.AN, RS.CO, RS.MI |
| Recover (RC) | Qanday tiklanamiz? | RC.RP, RC.CO |

SOC uchun eng yaqin ikki kategoriya Detect funksiyasida. `DE.CM` (Continuous Monitoring) aktivlarni kuzatishni bo'laklarga ajratadi: `DE.CM-01` tarmoqlar va tarmoq xizmatlari, `DE.CM-02` jismoniy muhit, `DE.CM-03` xodim faoliyati va texnologiyadan foydalanish, `DE.CM-06` tashqi xizmat provayderlari, `DE.CM-09` apparat, dasturiy ta'minot, ishlash muhiti va ma'lumot. `DE.AE` (Adverse Event Analysis) esa tahlil: bir nechta manbani bog'lash (`DE.AE-03`), ta'sir va doirani baholash (`DE.AE-04`), belgilangan mezonga mos bo'lsa hodisani e'lon qilish (`DE.AE-08`).

`DE.CM-03` xodim faoliyatini kuzatishni ham o'z ichiga oladi. Uni yoqishdan oldin 2-darsdagi savollar (maqsad, hajm, kirish, muddat) javoblangan bo'lishi kerak: freymvork ruxsat bermaydi, faqat natijani nomlaydi.

### Profil va Tier

**Organizational Profile** tashkilotning holatini CSF natijalari tilida yozadi. **Current Profile** hozir erishilayotgan natijalar va ularning darajasini, **Target Profile** tanlangan va ustuvorlik berilgan natijalarni ko'rsatadi. NIST besh qadamni taklif qiladi: profil doirasini belgilash, ma'lumot yig'ish, profilni yozish, joriy va maqsad orasidagi bo'shliqni tahlil qilib reja tuzish, rejani bajarib profilni yangilash. Doira butun tashkilot bo'lishi shart emas: masalan, faqat mijozlar API'si va uning bazasi.

**Community Profile** soha yoki texnologiya uchun e'lon qilingan bazaviy natijalar. NIST SP 800-61r3 hodisaga javob bo'yicha aynan shunday profil (82-darsda). **Tier**lar (Partial, Risk Informed, Repeatable, Adaptive, 1 dan 4 gacha) xavfni boshqarish amaliyoti qanchalik qat'iy ekanini tavsiflaydi. Tier "necha subkategoriya bajarilgan" degan hisob emas.

### CIS Controls va IG1

CSF "nima natija kerak" deydi, CIS Critical Security Controls v8.1 esa "avval nimani qilish" ro'yxatini beradi: 18 ta Control, har biri Safeguard'larga bo'lingan. SOC uchun tanish nomlar:

| CIS Control | Mazmuni | CSF'dagi yaqin joy (kurs moslashtirishi) |
|---|---|---|
| 1, 2 | Aktiv va dasturiy ta'minot inventari | ID.AM |
| 5, 6 | Akkaunt va kirish boshqaruvi | PR.AA |
| 7 | Zaifliklarni uzluksiz boshqarish | ID.RA |
| 8 | Audit log boshqaruvi: yig'ish, alert, ko'rib chiqish, saqlash | DE.CM, DE.AE |
| 11 | Ma'lumotni tiklash | RC.RP |
| 13 | Tarmoq monitoringi va himoyasi | DE.CM |
| 17 | Hodisaga javob boshqaruvi | RS.MA |

Implementation Group'lar resursga qarab hajmni belgilaydi: IG1 "essential cyber hygiene", 56 ta Safeguard, cheklangan tajribali kichik tashkilot uchun ham; IG2 uni kengaytiradi; IG3 barcha Safeguard'larni o'z ichiga oladi.

## Chuqurroq: nazorat, dalil va "bajarildi"

NIST SP 800-53 Rev. 5 uchinchi qatlam: 20 oilaga bo'lingan batafsil nazorat katalogi. SOC ko'p uchratadiganlari: `AU-2` (Event Logging), `AU-6` (Audit Record Review, Analysis, and Reporting), `AU-11` (Audit Record Retention), `SI-4` (System Monitoring), `IR-4` (Incident Handling), `CM-8` (System Component Inventory). CSF, CIS va 800-53 raqobatchi emas: birinchisi natija va muloqot tili, ikkinchisi ustuvor amallar, uchinchisi talab va tekshiruv uchun batafsil katalog. Sizga hammasi birdan kerak emas.

Uch holatni ajrating:

| Holat | Ma'nosi | Kerakli dalil |
|---|---|---|
| Yozilgan | siyosat yoki reja bor | hujjat, egasi, sana |
| Joriy | sozlangan va ishlayapti | konfiguratsiya, inventar bilan qamrov |
| Samarali | kutilgan natijani beryapti | sinov: hodisa yaratildi, alert keldi, odam javob berdi |

Audit jadvalidagi "bor" so'zi odatda birinchi holatni bildiradi. SOC uchun uchinchisi muhim. `AU-2` yozilgani auth.log bir serverda o'chganini ko'rsatmaydi (30-dars).

### Bitta natijani profilga yozish

Profil qatori faqat "bor" yoki "yo'q" bo'lmaydi. `DE.CM` ga tegishli bitta qator (kurs namunasi) shunday ko'rinadi:

| Maydon | Yozuv |
|---|---|
| Doira | mijozlar API'si va `db01` |
| Natija | ma'lumot bazasiga kirish kuzatiladi |
| Joriy | yozilgan: audit talabi bor, baza logi markazga kelmaydi |
| Maqsad | samarali: notanish akkaunt kirishi alert beradi |
| Dalil | yo'q; yaratiladigan dalil: sinov yozuvi va alert kartasi |
| Egasi va muddat | ma'lumotlar bazasi ma'muri, chorak oxiri |
| CIS va 800-53 bog'lanishi | Control 8; AU-2, SI-4 |

Bunday qator rahbar uchun ham, navbatchi uchun ham o'qiladi: rahbar nima uchun resurs kerakligini, navbatchi esa hozir bu yerda ko'r ekanini biladi. Ko'r joy alohida ahamiyatga ega: shu aktivda alert yo'qligini "tinch" deb o'qimaslik kerak.

Qatorlarni bir yo'la hammasini yozmang. Eng muhim xizmatdan boshlang, har qator uchun "bu yopilsa, qaysi qaror o'zgaradi" deb so'rang. Javob yo'q qator hozircha kutadi.

### Bo'shliqni qanday tanlash

Bo'shliqlar doim vaqtdan ko'p bo'ladi. Tanlash uchun uch savol yetadi: bu bo'shliq qaysi aktivga tegadi, u orqali o'tadigan hujum qanchalik ehtimolli, yopish qancha mehnat talab qiladi. Arzon va muhim aktivga tegadigan ish (masalan, bor bo'lgan logni markazga yuborish) qimmat yangi mahsulotdan oldin turadi. Vazn sonlari qarorni tushuntirish vositasi, o'lchov emas: ikki kishi boshqa vazn qo'ysa, bahs sonda emas, faraz qilingan oqibatda bo'lsin.

Misol uchun: VPN akkauntlarida ko'p bosqichli tasdiq yoqilganmi degan savol himoya funksiyasiga kiradi, VPN kirishlari markazga kelib ko'rib chiqiladimi degan savol aniqlashga. Birinchisi "ha" bo'lib ikkinchisi "yo'q" bo'lsa, o'g'irlangan sessiya sezilmay qolishi mumkin. Profil ikkalasini alohida qator qilib ko'rsatadi, shuning uchun bitta yaxshi nazorat boshqasining yo'qligini yashirmaydi.

## Misol: profil hujum izini ko'radimi

> **Ta'lim maqsadida.** Laboratoriyadagi SSH parol tanlash, password spraying, pochta akkaunti buzilishi va cloud kalit suiiste'moli faqat sintetik log izlaridir. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Profilni "bor" deb emas, natija bilan tekshiring. Aniq faraz qiling: Avtopark SOC'i faqat `linux`, `web` va `windows` manbalarini yig'adi. Laboratoriya to'rt ssenariyni bir kunga aralashtiradi va haqiqiy javob (`truth`) bo'yicha har ssenariy izining qanchasi yig'ilgan manbalarga tushishini sanaydi.

```soc run
const d = soc.day({ date: "2026-03-03", seed: 4, scenarios: ["ssh-bruteforce", "password-spray", "bec", "cloud-key"] });
const have = ["linux", "web", "windows"];
const rows = {};
for (const e of d.events) {
  const t = d.truth.get(e.id);
  if (!t) continue;
  const r = (rows[t.scenario] ??= { ssenariy: t.scenario, jami: 0, korinadi: 0, manbalar: new Set() });
  r.jami++;
  r.manbalar.add(e.source);
  if (have.includes(e.source)) r.korinadi++;
}
soc.table(Object.values(rows).map((r) => ({ ...r, manbalar: [...r.manbalar].join(",") })));
```

```text
 ssenariy       | jami | korinadi | manbalar
----------------+------+----------+------------
 ssh-bruteforce | 142  | 142      | linux
 password-spray | 62   | 0        | idp
 bec            | 4    | 0        | idp,mail
 cloud-key      | 69   | 0        | cloudtrail
```

To'rt hujumdan bittasi to'liq ko'rinadi, uchtasidan hech narsa yo'q. "Loglar yoziladi" degan javob `DE.CM-03` (xodim faoliyati: IdP va pochta) va `DE.CM-06` (tashqi provayder: CloudTrail) uchun yetmaydi. Bu raqamlar modeldan: real tizimda ssenariy izi manbalar o'rtasida boshqacha taqsimlanadi va `truth` kabi javob kaliti bo'lmaydi. Real sharoitda xuddi shu savol boshqariladigan sinov bilan beriladi (106-darsda purple team): ruxsat etilgan sinov yozuvini yarating va SOC uni ko'rdimi tekshiring.

Endi bo'shliqlarni profilga yozamiz. Har natijaga 0-3 daraja (0 yo'q, 1 yozilgan, 2 joriy, 3 samarali) va vazn beriladi. Bu shkala kursniki, CSF'da bunday ball yo'q.

```soc run
const profile = [
  { id: "ID.AM-01", nom: "apparat inventari", current: 2, target: 3 },
  { id: "DE.CM-03", nom: "IdP va pochta kuzatuvi", current: 0, target: 3 },
  { id: "DE.CM-06", nom: "cloud kuzatuvi", current: 0, target: 3 },
  { id: "DE.AE-03", nom: "manbalarni bog'lash", current: 1, target: 2 },
  { id: "RS.MA-01", nom: "javob rejasi", current: 1, target: 3 },
];
soc.table(profile.map((p) => ({ id: p.id, nom: p.nom, joriy: p.current, maqsad: p.target, boshliq: p.target - p.current })));
```

```text
 id       | nom                    | joriy | maqsad | boshliq
----------+------------------------+-------+--------+---------
 ID.AM-01 | apparat inventari      | 2     | 3      | 1
 DE.CM-03 | IdP va pochta kuzatuvi | 0     | 3      | 3
 DE.CM-06 | cloud kuzatuvi         | 0     | 3      | 3
 DE.AE-03 | manbalarni bog'lash    | 1     | 2      | 1
 RS.MA-01 | javob rejasi           | 1     | 3      | 2
```

Jadval ustuvorlikni hali aytmaydi: uni vazn (qaysi natija qaysi aktiv uchun muhim) belgilaydi. 4-dars vaznni aktiv qiymatidan olishni o'rgatadi.

### Mashq: bo'shliqlarni tartiblash

Profil satrlaridan harakat rejasining boshlang'ich tartibini chiqaradigan funksiya yozing.

```soc run
type Outcome = { id: string; current: number; target: number; weight: number };

function gapPlan(list: Outcome[]): { id: string; gap: number; score: number }[] {
  // TODO: hozir hamma satr qaytadi, tartib ham, farq ham yo'q
  return list.map((o) => ({ id: o.id, gap: o.target, score: o.weight }));
}

console.log(gapPlan([
  { id: "DE.CM-01", current: 1, target: 3, weight: 3 },
  { id: "ID.AM-01", current: 2, target: 3, weight: 5 },
  { id: "RS.MA-01", current: 0, target: 2, weight: 4 },
  { id: "PR.DS", current: 3, target: 3, weight: 5 },
]));
```

```soc test
const data = [
  { id: "B", current: 0, target: 2, weight: 2 },
  { id: "A", current: 1, target: 3, weight: 2 },
  { id: "C", current: 3, target: 3, weight: 9 },
  { id: "D", current: 2, target: 3, weight: 5 },
];
check("bajarilgani chiqmaydi", () => gapPlan(data).every((x) => x.id !== "C"));
check("ball kamayish tartibida", () => gapPlan(data).map((x) => x.id).join() === "D,A,B");
check("gap va score to'g'ri", () => { const a = gapPlan(data).find((x) => x.id === "A"); return a?.gap === 2 && a?.score === 4; });
check("maqsad joriydan past bo'lsa chiqmaydi", () => gapPlan([{ id: "X", current: 3, target: 1, weight: 4 }]).length === 0);
check("bo'sh ro'yxat", () => gapPlan([]).length === 0);
```

## Qachon qo'llamaslik kerak

**Freymvorkni natija o'rniga qo'ymang.** To'ldirilgan jadval hujumni to'xtatmaydi. Agar profil hech qaysi qarorni o'zgartirmasa (nima sotib olinadi, nima yoziladi, kim navbatchi), u hujjat uchun hujjat.

**Katalogni to'liq ko'chirmang.** 800-53 AQSh federal tizimlari uchun tuzilgan juda batafsil katalog, kichik jamoa uchun boshlanish nuqtasi emas. IG1 va tanlangan CSF natijalari bilan boshlang.

**Tier va ballni raqobatga aylantirmang.** "Biz 2.8 ball oldik" degan raqam ikki tashkilot orasida solishtirib bo'lmaydi, chunki shkala va doira har xil. Har ball yonida dalil yozing.

**Sertifikat xavfsizlik emas.** Audit o'tgan kuni yopilgan bo'shliq uch oydan keyin yana ochilishi mumkin; profil vaqt bo'yicha yangilanadi.

**Ko'chirilgan maqsadga ergashmang.** Boshqa tashkilotning Target Profile'i sizning xavfingizni bilmaydi. Community Profile yoki namuna boshlang'ich ro'yxat beradi, lekin qaysi natija ustuvor ekanini o'z aktivlaringiz, majburiyatlaringiz (2-dars) va navbatchi soni hal qiladi. Bajarib bo'lmaydigan maqsad yozilsa, jadval bir yil o'zgarmaydi va unga ishonch yo'qoladi.

## Amalda nima qilish kerak

- bitta muhim xizmat uchun profil doirasini tanlang (mijozlar API'si va bazasi);
- shu doirada ID.AM, PR.AA, DE.CM, DE.AE, RS.MA va RC.RP natijalarini joriy va maqsad darajasi bilan yozing;
- har "joriy" degan belgiga dalil havolasi bering, dalilsizini "yozilgan" deb qoldiring;
- IG1 ro'yxatidan inventar, akkaunt, audit log, zaxira va hodisa javobi bo'yicha yetishmaganlarini belgilang;
- har bo'shliqqa egasi, muddati va "yopildi" mezonini (qanday sinov) bering;
- har chorakda profilni qayta ko'rib chiqing.

## Xulosa

- CSF 2.0 natijalar tili: GV, ID, PR, DE, RS, RC; SOC eng ko'p DE va RS bilan ishlaydi, lekin qolganlarisiz ishlamaydi.
- Current va Target Profile orasidagi farq reja beradi; Tier boshqaruv qat'iyligini aytadi, bajarilgan natijalar sonini emas.
- CIS Controls v8.1 da 18 ta Control; IG1 (56 Safeguard) kichik jamoa uchun boshlang'ich to'plam; 800-53 batafsil katalog.
- "Yozilgan", "joriy" va "samarali" uch xil holat; dalilsiz "bor" demang.
- Modelda uch manba bilan to'rt hujumdan uchtasining izi umuman ko'rinmadi. Keyingi dars vaznni aktiv qiymatidan chiqaradi.
