---
n: 90
slug: risk-reyting
title: "Risk reyting: CVSS va biznes riski orasida"
summary: "Hisobotdagi jiddiylik qayerdan keladi: CVSS 4.0 nomlanishi va sifat shkalasi, base ball nega risk emasligi, OWASP Risk Rating (ehtimollik va ta'sir, biznes ta'siri ustunligi), SSVC qarorlari, baholash qoidasini hisobotda e'lon qilish va farqlarni asoslash. Laboratoriyada bitta zaiflikning turli muhitdagi CVSS bali, risk matritsasi va OWASP uslubidagi daraja hisoblaydigan mashq."
duration: 60
sources:
  - id: owasp-risk-rating
    note: "Risk = Likelihood x Impact; omillar 0-9; 3 dan past low, 3 dan 6 gacha medium, 6-9 high; og'irlik matritsasi; biznes ta'siri ma'lum bo'lsa texnik ta'sirdan ustun"
  - id: cvss4
    note: "CVSS-B, BT, BE, BTE nomlanishi; sifat shkalasi None, Low, Medium, High, Critical; base ball og'irlikni o'lchaydi, riskni emas; environmental va threat metrikalar iste'molchi mas'uliyati"
  - id: ssvc
    note: "CISA SSVC daraxti: Track, Track*, Attend, Act; besh qaror nuqtasi"
quiz:
  - q: "Hisobotda \"Risk: 9.3\" deb yozilgan, vektor va nomlanish yo'q. Asosiy muammo nima?"
    options:
      - "9.3 juda yuqori qiymat bo'lib, pentest topilmasiga 9 dan katta ball qo'yish mumkin emas"
      - "Raqam qaysi o'lchov va metrikalardan chiqqani noma'lum, uni tekshirib bo'lmaydi"
      - "Ball CVSS 3.1 bo'yicha hisoblanmagan bo'lsa, u hisobotda umuman ishlatilishi mumkin emas"
      - "Risk har doim raqam bilan emas, Low, Medium yoki High kabi so'z bilan yozilishi kerak"
    answer: 1
    explain: "CVSS 4.0 raqamni ishlatilgan metrikalarni ko'rsatuvchi nom (CVSS-B, BT, BE, BTE) bilan berishni talab qiladi. Base ball esa risk emas, og'irlik. Versiya va vektorsiz raqamni qayta hisoblab bo'lmaydi."
  - q: "Zaiflik CVSS-B 8.1, lekin u faqat o'chirishga tayyorlanayotgan, ma'lumotsiz, izolyatsiyalangan test serverida. Mijoz uchun daraja qanday belgilanadi?"
    options:
      - "Daraja har doim CVSS-B balliga teng qoladi, muhit sababli uni o'zgartirib bo'lmaydi"
      - "Server o'chirilishi rejalashtirilgani uchun topilma hisobotdan olib tashlanadi"
      - "CVSS ko'rsatiladi, pastroq biznes darajasi yozma asoslanib, egasi bilan kelishiladi"
      - "Pentester o'z tajribasiga tayanib Low qo'yadi va CVSS vektorini hisobotdan olib tashlaydi"
    answer: 2
    explain: "Base ball zaiflikning ichki og'irligi. Muhit bo'yicha farq ruxsat etiladi, lekin ikkala qiymat ko'rinishi va sabab yozilishi kerak. Yashirin tuzatish ishonchni yo'qotadi."
  - q: "OWASP Risk Rating'da texnik ta'sir yuqori, biznes ta'siri esa past baholandi. Qaysi biri ishlatiladi?"
    options:
      - "Biznes ta'siri: u yaxshi ma'lum bo'lsa, texnik ta'sir o'rniga olinadi"
      - "Ikkala bahoning yig'indisi, shunda umumiy ta'sir to'liqroq aks etadi"
      - "Har doim texnik ta'sir, chunki u obyektiv, biznes bahosi esa taxminiy"
      - "Ehtimollik bahosi, chunki baholar farq qilsa, u ta'sir o'rnini bosadi"
    answer: 0
    explain: "OWASP usulida yaxshi biznes ta'siri ma'lumoti bo'lsa u ishlatiladi; ma'lumot bo'lmasa texnik ta'sir keyingi eng yaxshi variant."
  - q: "Bitta topilma: ehtimollik 2.5, ta'sir 7. OWASP matritsasida umumiy og'irlik qaysi?"
    options:
      - "Critical"
      - "High"
      - "Low"
      - "Medium"
    answer: 3
    explain: "Ehtimollik 3 dan past - LOW, ta'sir 6 va undan yuqori - HIGH. LOW ehtimollik va HIGH ta'sir kesishmasi Medium."
  - q: "`CR:L` qo'shilgach laboratoriyada ball 7.1 dan 5.7 ga tushdi, `CR:H` esa o'zgartirmadi. Nega?"
    options:
      - "`CR:H` vektorga noto'g'ri yozilgan, shuning uchun kalkulyator uni jimgina e'tiborsiz qoldirgan"
      - "Ko'rsatilmagan talab High kabi hisoblanadi, shuning uchun `CR:H` hech qanday yangi ma'lumot qo'shmaydi"
      - "Environmental metrikalar ballga umuman ta'sir qilmaydi, 5.7 esa yaxlitlash xatosidan chiqqan"
      - "CVSS 4.0 da ball metrika qo'shilganda faqat kamayishi mumkin, oshishi esa taqiqlangan"
    answer: 1
    explain: "Not Defined (X) qiymati maxfiylik talabi uchun High kabi baholanadi. Ma'lumot bo'lmasa eng yomon faraz qilinadi; nomlanish esa CVSS-BE ga o'zgaradi."
  - q: "Ikki o'rtacha topilma birga internetdan mijoz ma'lumotigacha yo'l ochadi. Hisobotda qanday baholanadi?"
    options:
      - "Ikkala ball qo'shilib, zanjirning yagona yakuniy CVSS balli sifatida beriladi"
      - "Zanjir yozilmaydi: hisobotda har bir topilma o'zicha alohida baholanishi shart"
      - "Ballar o'zgarmaydi, zanjir alohida risk darajasi va uzadigan tavsiya bilan beriladi"
      - "Ikkala topilma ham avtomatik Critical qilinadi, sababini tushuntirish talab etilmaydi"
    answer: 2
    explain: "CVSS ballari qo'shilmaydi. Zanjir alohida ssenariy: ehtimolligi va ta'siri asoslab baholanadi, shunda o'quvchi nima uchun daraja yuqori ekanini ko'radi."
task:
  title: "OWASP uslubida og'irlik"
  prompt: |
    `rate(likelihood, technical, business)` funksiyasini yozing. Har argument 0-9 oralig'idagi omil baholari massivi; `business` bo'sh bo'lishi mumkin.

    1. Ehtimollik va ta'sir - massivlarning o'rtachasi.
    2. Daraja: 3 dan past `LOW`, 3 dan 6 gacha (6 kirmaydi) `MEDIUM`, 6 va undan yuqori `HIGH`.
    3. Ta'sir uchun `business` bo'sh bo'lmasa o'sha, aks holda `technical` ishlatiladi.
    4. Natija matritsadan: ta'sir `HIGH` qatori `Medium, High, Critical`; `MEDIUM` qatori `Low, Medium, High`; `LOW` qatori `Note, Low, Medium` (ustunlar: ehtimollik LOW, MEDIUM, HIGH).

    Starter biznes ta'sirini e'tiborsiz qoldiradi va chegaralarni noto'g'ri qo'yadi.
  lang: ts
  starter: |
    const avg = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;

    function rate(likelihood: number[], technical: number[], business: number[]): string {
      // TODO: chegaralar, biznes ustunligi va matritsa
      const level = (x: number) => (x > 6 ? 2 : x > 3 ? 1 : 0);
      const table = [["Note", "Low", "Medium"], ["Low", "Medium", "High"], ["Medium", "High", "Critical"]];
      return table[level(avg(technical))][level(avg(likelihood))];
    }

    console.log(rate([6, 6], [9, 9], []));
    console.log(rate([3, 3], [9, 9], [1, 2]));
  solution: |
    const avg = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;

    function rate(likelihood: number[], technical: number[], business: number[]): string {
      const level = (x: number) => (x >= 6 ? 2 : x >= 3 ? 1 : 0);
      const table = [["Note", "Low", "Medium"], ["Low", "Medium", "High"], ["Medium", "High", "Critical"]];
      const impact = business.length ? business : technical;
      return table[level(avg(impact))][level(avg(likelihood))];
    }

    console.log(rate([6, 6], [9, 9], []));
    console.log(rate([3, 3], [9, 9], [1, 2]));
  solutionNotes: |
    - Chegaralar `>=` bilan: aynan 3 va aynan 6 yuqori darajaga tushadi.
    - `business.length` tekshiruvi shart: bo'sh massivning o'rtachasi `NaN` bo'ladi va barcha solishtirishlar yolg'on chiqadi.
    - Matritsa qatori ta'sir, ustuni ehtimollik; indekslarni almashtirib qo'yish keng tarqalgan xato.
    - O'rtacha bitta juda yuqori omilni yashirishi mumkin, shuning uchun hisobotda omillarning o'zi ham ko'rsatiladi.
  checklist:
    - "3 va 6 chegaralari yuqori darajaga kiradi"
    - "biznes ta'siri berilsa texnik ta'sir ishlatilmaydi"
    - "bo'sh business massivi NaN bermaydi"
    - "qator ta'sir, ustun ehtimollik"
---

## Muammo

Hisobot debrief'ida bahs boshlanadi. Infratuzilma rahbari: "Nega bu `Critical`? Server ichki tarmoqda." Xavfsizlik rahbari: "Skaner 9.2 berdi." Direktor esa boshqa narsani so'raydi: "Qaysi birini shu haftada qilamiz?" Pentester "CVSS shunday" deb javob bersa, bahs tugamaydi, chunki CVSS uch savoldan faqat bittasiga javob beradi.

Ikki xil xato keng tarqalgan. Birinchisi: CVSS base ballini risk sifatida ko'chirish, natijada ma'lumotsiz sinov serveri to'lov tizimidagi mantiqiy xatodan yuqori turadi. Ikkinchisi teskari: darajani "menimcha" asosida tanlash, keyin mijoz har topilma bo'yicha savdolashadi va hisobotga ishonch yo'qoladi.

## Asosiy g'oya

### Og'irlik, risk va prioritet

Uch so'z turli savolga javob beradi.

| Tushuncha | Savol | Misol o'lchov |
|---|---|---|
| Og'irlik (severity) | Zaiflikning o'zi qanchalik yomon? | CVSS-B |
| Risk | Shu tashkilotda ehtimollik va zarar qancha? | OWASP Risk Rating, mijozning risk modeli |
| Prioritet | Hozir nimani birinchi qilamiz? | SSVC, BOD uslubidagi qoidalar, resurs |

36-darsda prioritetlashni ko'rgan edik. Bu yerda savol boshqa: **hisobotdagi topilma yoniga qanday daraja yoziladi va uni qanday himoya qilasiz**.

### CVSS hisobotda

CVSS 4.0 spetsifikatsiyasi raqamni ishlatilgan metrikalarni bildiradigan nom bilan berishni talab qiladi: CVSS-B (base), CVSS-BT (threat bilan), CVSS-BE (environmental bilan), CVSS-BTE (uchalasi). Matnli sifat shkalasi:

| Daraja | Ball |
|---|---|
| None | 0.0 |
| Low | 0.1 - 3.9 |
| Medium | 4.0 - 6.9 |
| High | 7.0 - 8.9 |
| Critical | 9.0 - 10.0 |

FIRST hujjati aniq aytadi: base ball zaiflikning ichki xususiyatlarini o'lchaydi va yakka o'zi riskni baholash uchun ishlatilmasligi kerak. Threat va Environmental metrikalarni qo'llash iste'molchi, ya'ni muhitni biladigan tomonning ishi. Pentester muhit haqida ko'p narsa ko'radi, shuning uchun CVSS-BE berishi mumkin, lekin qaysi qiymat qayerdan olinganini yozadi.

Minimal yozuv: versiya, nomlanish, vektor va ball. `CVSS-B 7.1, CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N` - boshqa odam uni qayta hisoblay oladi.

### OWASP Risk Rating

OWASP usuli risk = ehtimollik x ta'sir g'oyasidan boshlaydi. Ehtimollik tahdid agenti va zaiflik omillaridan, ta'sir texnik va biznes omillaridan 0 dan 9 gacha baholanadi va o'rtacha olinadi. 3 dan past - `LOW`, 3 dan 6 gacha - `MEDIUM`, 6 dan 9 gacha - `HIGH`. So'ng kesishma:

| Ta'sir \ Ehtimollik | LOW | MEDIUM | HIGH |
|---|---|---|---|
| HIGH | Medium | High | Critical |
| MEDIUM | Low | Medium | High |
| LOW | Note | Low | Medium |

Biznes ta'siri haqida ma'lumot bo'lsa, u texnik ta'sirdan ustun olinadi; bo'lmasa texnik ta'sir ishlatiladi va biznes vakiliga qaror uchun yetarli texnik tafsilot beriladi. Usulning kuchi - CVE'siz topilmaga ham (masalan mantiqiy xato) qo'llanadi. Zaifligi - omil baholari sub'ektiv.

## Chuqurroq: farqni asoslash, zanjir va boshqa modellar

### SSVC: raqam emas, qaror

CISA SSVC daraxti ball o'rniga to'rt qarordan birini beradi: `Track`, `Track*`, `Attend`, `Act`. U besh qiymatga tayanadi: ekspluatatsiya holati, texnik ta'sir, avtomatlashtirish mumkinligi, missiya uchun tarqalganlik va jamoat farovonligiga ta'sir. SSVC ma'lum CVE'lar oqimini saralash uchun qulay; pentest topilmasi darajasini o'rniga qo'yish uchun emas, "nima qilish kerak" qatoriga yordamchi sifatida ishlatiladi.

### CVSS va biznes darajasi farq qilganda

Farq qilishi normal. Yaroqsiz bo'lgani - yashirin farq. Qoida:

1. CVSS vektori va balli topilmada qoladi.
2. Hisobot darajasi alohida maydon va uning o'lchovi e'lon qilingan bo'ladi.
3. Farq bo'lsa, bir yoki ikki gaplik asos yoziladi: qaysi fakt (ekspozitsiya, ma'lumot, kompensatsion nazorat) darajani o'zgartirdi.
4. Asos tekshirsa bo'ladigan bo'lsin: "segmentatsiya bor" emas, "internet va ofis tarmog'idan port ulanmasligi tekshirildi".
5. Mijoz darajani o'zgartirishni so'rasa, yangi fakt bilan o'zgartiriladi; fakt bo'lmasa, mijozning risk qabul qilishi alohida yoziladi, sizning bahongiz qoladi.

Oxirgi band etika masalasi (8-dars): auditdan oldin "buni Medium qiling" iltimosi asos emas.

### Kompensatsion nazorat va qoldiq risk

Nazorat ehtimollikni yoki ta'sirni kamaytiradi, zaiflikni yo'qotmaydi. WAF qoidasi ortidagi IDOR hali ham bor. Hisobotda "hozirgi holat" va "nazorat olib tashlansa" farqini aytish foydali, chunki nazorat keyin o'chirilishi mumkin. Tuzatishdan keyin ham qoladigan risk (masalan log tarixida allaqachon ko'rilgan ma'lumot) **qoldiq risk** sifatida yoziladi.

### Zanjirlar

Ballar qo'shilmaydi va o'rtachalanmaydi. Ochiq panel (Medium) va zaif autentifikatsiya (Medium) birga ssenariy tashkil qilsa, uni alohida yozing: bo'g'inlar, qaysi biri tasdiqlangan, qaysi biri faraz, ehtimollik va ta'sir asosi, hamda zanjirni eng arzon uzadigan tuzatish (36-dars).

### Baholash qoidasini e'lon qilish

WSTG daraja qiymatlarini va ularning qanday aniqlanishini ilovada tushuntirishni maslahat beradi. PTES ham baholash mexanizmini pre-engagement bosqichida kelishishni ko'zda tutadi. Demak o'lchov hisobot yozilganda emas, ish boshlanishida tanlanadi: CVSS versiyasi, risk modeli, darajalarning ma'nosi va muddatlar.

### Asos matni qanday yoziladi

Yomon asos: "Mijoz ichki deb hisoblagani uchun Medium". Yaxshi asos quyidagicha ko'rinadi:

```text
CVSS-B 9.2 (vektor ilovada). Hisobot darajasi: Medium. Asos: panel faqat sintetik
sinov ma'lumotini saqlaydi (ma'lumotlar bazasi sxemasi va egasi tasdiqladi) va ishlab
chiqarish tarmog'iga marshrut yo'qligi tekshirildi. Ikki shartdan biri o'zgarsa,
daraja Critical'ga qaytadi.
```

Oxirgi gap muhim: daraja farazlarga tayanadi va ular o'zgarganda nima bo'lishi oldindan yozilgan. Aksincha yo'nalish ham bor: CVSS past yoki yo'q topilma biznes uchun yuqori bo'lishi mumkin (chegirma narxini mijoz o'zi belgilay oladigan mantiqiy xato, 46-dars).

### Daraja va muddat

Daraja mijozda harakatga bog'lanadi, shuning uchun har darajaning kutilgan javobi yozma bo'lsin: kim xabar oladi, vaqtinchalik chora qachon, to'liq tuzatish qachon. Muddatlar mijozning zaiflik boshqaruvi siyosatidan olinadi (34-dars); pentester o'z raqamini standart deb taqdim etmaydi. Daraja muddatni belgilagani uchun uni pasaytirishga bosim paydo bo'ladi: qoida oldindan kelishilgan bo'lsa, bahs "qaysi shart bajarilmagan" darajasida qoladi.

### Qabul qilingan risk

Mijoz tuzatmaslikka qaror qilishi mumkin va bu uning huquqi. Lekin u yozma bo'ladi: qaysi topilma, qaysi asos, kompensatsion nazorat, kim qabul qildi (risk egasi, pentester emas), qaysi sanada qayta ko'riladi. Qabul qilingan risk "tuzatildi" emas: retest jadvalida alohida holat bo'lib turadi va jiddiyligi o'zgarmaydi (93-dars). Laboratoriyadagi `pt.report.retest` ham `risk-accepted` holatini `fixed` dan ajratadi.

### Umumiy holatni baholash

Rahbar ko'pincha bitta javob so'raydi: "umuman qanday?" Topilmalar sonini yoki ballarni qo'shib indeks yasash o'rniga so'z bilan javob bering va uni ikki-uch faktga bog'lang: internetdan ma'lumotgacha tasdiqlangan yo'l bormi, hujum urinishlari aniqlandimi, muammolar bitta jarayonga bog'lanadimi. Ikki hisobotni solishtirganda sinov qamrovi bir xilligini tekshiring: ko'proq sinalgan yil ko'proq topilma berishi yomonlashuvni bildirmaydi.

### Ehtimollikni nima bilan asoslash mumkin

Ta'sirni mijoz bilan muhokama qilish osonroq, ehtimollik esa ko'pincha "menimcha" bo'lib qoladi. Uni kuzatilgan faktlarga bog'lang:

| Fakt | Ehtimollikni qaysi tomonga suradi |
|---|---|
| xizmat internetdan yetiladi | yuqoriga |
| autentifikatsiya talab qilinmaydi | yuqoriga |
| akkaunt istalgan mijozga beriladi | yuqoriga |
| faqat bir necha xodimda bo'lgan rol kerak | pastga |
| CVE KEV katalogida bor | yuqoriga |
| urinish alert beradi va javob jarayoni bor | zarar vaqtini qisqartiradi |

Topilma yonida shu faktlardan ikki-uchtasi yozilsa, mijoz bahoni rad etmoqchi bo'lganda aniq faktni rad etishi kerak bo'ladi. Fakt noto'g'ri chiqsa, baho o'zgaradi va bu normal. CVE uchun EPSS va KEV ham kiritiladi (31-dars), lekin mijozning o'z ilovasidagi xato uchun ular yo'q: u yerda ekspozitsiya, kerakli huquq va topish qulayligi asosiy dalil.

## Misol: bitta zaiflik, turli muhit

Bu darsda nishonga so'rov yuborilmaydi: faqat hisoblash.

### CVSS muhit bilan qanday o'zgaradi

Autentifikatsiya qilingan foydalanuvchi maxfiy ma'lumotni o'qiydigan zaiflikni uch kontekstda hisoblaymiz.

```pt run
const b = "CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N";
const cases: [string, string][] = [
  ["base", ""],
  ["maxfiylik talabi yuqori", "/CR:H"],
  ["maxfiylik talabi past", "/CR:L"],
  ["qo'shni tarmoqdan, talab past", "/MAV:A/CR:L"],
  ["ekspluatatsiya xabari yo'q", "/E:U"],
];
pt.table(cases.map(([holat, m]) => {
  const r = pt.cvss.score(b + m);
  return { holat, nom: r.nomenclature, ball: r.score, daraja: r.severity };
}));
```

```text
 holat                         | nom     | ball | daraja
-------------------------------+---------+------+--------
 base                          | CVSS-B  | 7.1  | High
 maxfiylik talabi yuqori       | CVSS-BE | 7.1  | High
 maxfiylik talabi past         | CVSS-BE | 5.7  | Medium
 qo'shni tarmoqdan, talab past | CVSS-BE | 5.5  | Medium
 ekspluatatsiya xabari yo'q    | CVSS-BT | 4.9  | Medium
```

Bitta zaiflik `High` dan `Medium` gacha yuradi. `CR:H` ballni o'zgartirmadi, chunki ko'rsatilmagan talab allaqachon eng yomon faraz bilan olinadi. `E:U` threat ma'lumotiga tayanadi va u vaqt o'tishi bilan eskiradi: qiymatni qachon va qaysi manbadan olganingizni yozing.

### Risk matritsasi: og'irlik va ehtimollik

`pt.report.riskMatrix` kursning 5x5 modeli: ball chegaralari standart emas. Default holda ta'sir jiddiylikdan olinadi. Keyin biznes kontekstini beramiz.

```pt run
const findings = [
  { id: "F-01", title: "Begona fakturani o'qish", severity: "high" as const, asset: "api", category: "authz", evidence: ["e"], impact: "i", recommendation: "r", likelihood: 4 },
  { id: "F-02", title: "Sinov panelida auth aylanib o'tish", severity: "critical" as const, asset: "dev-panel", category: "zaiflik", evidence: ["e"], impact: "i", recommendation: "r", likelihood: 4 },
  { id: "F-03", title: "HSTS sarlavhasi yo'q", severity: "low" as const, asset: "api", category: "config", evidence: ["e"], impact: "i", recommendation: "r", likelihood: 2 },
];
const tech = pt.report.riskMatrix(findings);
const impact: Record<string, number> = { "F-01": 5, "F-02": 2, "F-03": 2 };
const biz = pt.report.riskMatrix(findings, { impact: (f: { id: string }) => impact[f.id] });
pt.table(tech.items.map((x: { id: string; likelihood: number; impact: number; risk: string }) => {
  const y = biz.items.find((i: { id: string }) => i.id === x.id)!;
  return { id: x.id, ehtimollik: x.likelihood, texnik: x.impact, "texnik risk": x.risk, biznes: y.impact, "biznes risk": y.risk };
}));
```

```text
 id   | ehtimollik | texnik | texnik risk | biznes | biznes risk
------+------------+--------+-------------+--------+-------------
 F-02 | 4          | 5      | critical    | 2      | medium
 F-01 | 4          | 4      | high        | 5      | critical
 F-03 | 2          | 2      | low         | 2      | low
```

Sinov paneli texnik jihatdan `critical`, lekin unda real ma'lumot yo'q deb faraz qilsak (biznes ta'siri 2), risk `medium` ga tushadi. API'dagi begona faktura esa `high` dan `critical` ga chiqadi: bu mijozning moliyaviy ma'lumoti. "Panelda real ma'lumot yo'q" degan faraz hisobotga tekshirilgan fakt sifatida kirishi kerak; u noto'g'ri bo'lsa, butun baho ag'dariladi.

### Mashq: OWASP uslubida og'irlik

Matritsani kod bilan yozing: chegaralar va biznes ta'sirining ustunligi.

```pt run
const avg = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;

function rate(likelihood: number[], technical: number[], business: number[]): string {
  // TODO: chegaralar, biznes ustunligi va matritsa
  const level = (x: number) => (x > 6 ? 2 : x > 3 ? 1 : 0);
  const table = [["Note", "Low", "Medium"], ["Low", "Medium", "High"], ["Medium", "High", "Critical"]];
  return table[level(avg(technical))][level(avg(likelihood))];
}

console.log(rate([6, 6], [9, 9], []));
console.log(rate([3, 3], [9, 9], [1, 2]));
```

```pt test
check("aynan 6 HIGH hisoblanadi", () => rate([6, 6], [6, 6], []) === "Critical");
check("aynan 3 MEDIUM hisoblanadi", () => rate([3, 3], [3, 3], []) === "Medium");
check("biznes ta'siri texnikdan ustun", () => rate([5, 5], [9, 9], [1, 2]) === "Low");
check("past ehtimollik, yuqori ta'sir", () => rate([2, 3, 2], [7, 7], []) === "Medium");
check("yuqori ehtimollik, past biznes ta'siri", () => rate([8, 8], [1, 1], [2, 2]) === "Medium");
check("ikkalasi past", () => rate([1, 1], [2, 2], []) === "Note");
```

### Baholar izchilligi

Bitta hisobotda ikki o'xshash topilma turli daraja olsa, mijoz buni darhol payqaydi. Yozib bo'lgach, jadvalni daraja bo'yicha saralang va har guruh ichida o'qing: shu `High`lar haqiqatan bir-biriga yaqinmi, `Medium`dagi birortasi ulardan xavfliroq emasmi. Bir nechta tester ishlagan bo'lsa, baholashni bir odam yakuniy ko'rib chiqadi yoki jamoa birga kalibrlaydi. Farqlar ko'pincha ehtimollik farazlaridan chiqadi (kimdir "internetdan" deb, kimdir "autentifikatsiyadan keyin" deb o'ylagan), shuning uchun farazlarni topilma yonida ko'rsatish kalibrlashni ham osonlashtiradi. Versiyalar orasida daraja o'zgarsa, versiya jadvalida id, eski va yangi qiymat hamda sabab yoziladi.

## Qachon qo'llamaslik kerak

**CVSS har topilmaga mos emas.** Jarayon kamchiligi (egasi yo'q sinov muhiti, zaif parol odati) yoki mantiqiy biznes xatosi uchun vektor sun'iy chiqadi. WSTG ham CVSS ba'zan foydali, ba'zan faqat murakkablik qo'shishini aytadi. Risk modelini ishlating va asosni yozing.

**Vendor balini o'z muhitingiz bahosi deb bermang.** NVD yoki vendor odatda CVSS-B beradi; u sizning mijozingizni bilmaydi.

**Bir nechta o'lchovni bitta songa qo'shmang.** CVSS, EPSS va biznes balining o'rtachasi hech narsani anglatmaydi.

**Matritsa katagiga aniqlik deb qaramang.** 5x5 jadval sub'ektiv bahoni tartibga soladi, o'lchamaydi. Chegaradagi topilmalarda so'zli asos sondan muhimroq.

## Himoyachi nuqtai nazaridan

Hisobotni qabul qilgan tomon o'z muhitini pentesterdan yaxshiroq biladi: aktiv ahamiyati, ma'lumot turi, kompensatsion nazoratlar. Shu ma'lumot bilan CVSS environmental metrikalarini o'zingiz to'ldiring va darajani qayta ko'ring, lekin asl vektorni saqlang va o'zgarish tarixini yuriting.

Aniqlash imkoniyati ham riskka ta'sir qiladi: hujum urinishi log va alertda ko'rinsa, javob berish vaqti bor. Buni "aniqlandi" yoki "aniqlanmadi" deb topilmaga qo'shing (85-86-darslar). Muddatlar siyosati darajaga bog'lansa, daraja ta'riflari yozma va oldindan kelishilgan bo'lishi kerak, aks holda har muddat bahs mavzusiga aylanadi.

## Xulosa

- CVSS-B og'irlikni o'lchaydi, riskni emas; raqam versiya, nomlanish va vektor bilan yoziladi.
- OWASP Risk Rating ehtimollik va ta'sirni ajratadi; biznes ta'siri ma'lum bo'lsa ustun.
- SSVC ball emas, harakat qarorini beradi.
- Hisobot darajasi CVSS'dan farq qilsa, sabab tekshirsa bo'ladigan fakt bilan yoziladi.
- Ballar qo'shilmaydi; zanjir alohida ssenariy sifatida baholanadi.
- Keyingi darsda dalil va skrinshotlardagi maxfiy ma'lumotni yashiramiz.
