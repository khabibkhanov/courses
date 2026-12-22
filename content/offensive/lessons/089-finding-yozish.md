---
n: 89
slug: finding-yozish
title: "Finding yozish: sarlavha, ta'sir, dalil, qayta tiklash va tavsiya"
summary: "Bitta topilmani muhandis o'zi takrorlab, tuzatib va tekshira oladigan darajada yozish: id, sarlavha formulasi, shart va ta'sir, minimal dalil, qayta ishlab chiqarish qadamlari, ildiz sabab, CWE va WSTG havolasi, egasiga tushunarli tavsiya va retest mezoni. Laboratoriyada boshqa tenant hisob-fakturasini o'qish (IDOR) topilmasini ikki sinov akkaunti bilan olish, qoralamani yaxshilash va topilma linteri mashqi."
duration: 60
sources:
  - id: wstg-reporting
    note: "Findings Details: reference ID, sarlavha, ehtimollik, ta'sir, tavsif, tuzatish qadamlari, qo'shimcha manbalar; sezgir ma'lumotni niqoblash"
  - id: ptes-reporting
    note: "Technical Report: zaiflik tasdig'i uchun bajarilgan qadamlar, remediation va compensating control; tizimli va alomat farqi"
  - id: cwe-about
    note: "CWE - dasturiy va apparat zaifliklari (weakness) ro'yxati; CVE konkret zaiflik, CWE uning turi"
  - id: nist-800-115
    note: "8.1: har topilma uchun ildiz sababni o'z ichiga olgan texnik va notexnik tavsiya"
quiz:
  - q: "Qaysi sarlavha eng yaxshi?"
    options:
      - "IDOR zaifligi: hisob-faktura API'sida avtorizatsiya buzilishi (OWASP toifasi)"
      - "Kritik xavfsizlik muammosi: zudlik bilan tuzatilishi shart bo'lgan katta xato!!!"
      - "api.avtopark.test: mijoz faktura id'si orqali boshqa mijoz fakturasini o'qiydi"
      - "api.avtopark.test hisob-faktura uchun yuborilgan GET so'roviga 200 qaytardi"
    answer: 2
    explain: "Yaxshi sarlavha aktiv, kim nima qila olishi va obyektni aytadi. \"IDOR\" faqat toifa, baqiriq so'zlar ma'lumot bermaydi, \"200 qaytardi\" esa kuzatuv, ta'sir emas."
  - q: "Muhandis \"takrorlay olmadim\" deb topilmani qaytardi. Qoralamada nima yetishmagan bo'lishi eng ehtimoliy?"
    options:
      - "Dastlabki shart: akkaunt roli va tenanti, obyekt egaligi va kutilgan javob"
      - "CVSS vektorining har bir harfi nimani anglatishi haqidagi batafsil izoh"
      - "Pentesterning malakasini tasdiqlaydigan sertifikatlar va ish tajribasi"
      - "Topilmaga mos keladigan ATT&CK texnikasining nomi va identifikatori"
    answer: 0
    explain: "Qayta ishlab chiqarish uchun boshlang'ich holat (ikkita sinov akkaunti, obyekt egaligi), qadamlar, kuzatilgan va kutilgan natija kerak. Qolganlari foydali bo'lishi mumkin, lekin takrorlashga yordam bermaydi."
  - q: "Dalilda boshqa mijozning haqiqiy hisob-fakturasi to'liq JSON ko'rinishida turibdi. Nima qilinadi?"
    options:
      - "Dalil to'liq qoldiriladi: isbot qancha batafsil bo'lsa, mijoz shuncha tez ishonadi"
      - "Dalil butunlay olib tashlanadi va topilma hech qanday isbotsiz matn bilan yoziladi"
      - "JSON rasmga aylantirib qo'yiladi, chunki rasmdagi qiymatni nusxalab bo'lmaydi"
      - "Qiymatlar olinadi, so'rov shakli, javob kodi va maydon nomlari qoldiriladi"
    answer: 3
    explain: "WSTG sezgir ma'lumotni niqoblashni talab qiladi. Zaiflik isboti egalik va javob faktida, qiymatlarda emas. Rasmga aylantirish ma'lumotni yashirmaydi."
  - q: "`Foydalanuvchi kiritishini tekshiring` tavsiyasi nega yomon (topilma: tenant egaligi tekshirilmaydi)?"
    options:
      - "Chunki input validation veb ilovada hech qanday zaiflikni yopmaydigan eskirgan choradir"
      - "Chunki muammo kirish formatida emas: server har so'rovda obyekt egaligini tekshirishi kerak"
      - "Chunki tavsiya xalqaro standart bo'yicha ingliz tilidagi atamalar bilan yozilishi kerak"
      - "Chunki tuzatish tavsiyasini pentester emas, mijozning o'z dasturchilari yozishi kerak"
    answer: 1
    explain: "IDOR kirish formatida emas, ruxsat tekshiruvida. To'g'ri id ham begonaniki bo'lishi mumkin. Tavsiya aniq nazoratni va uni qanday tekshirishni aytishi kerak."
  - q: "CWE va CVE farqi topilma yozishda qanday ishlatiladi?"
    options:
      - "Ikkalasi bitta ro'yxatning ikki nomi, topilmada ulardan istalganini yozish yetarli"
      - "CWE zaiflik turi, CVE esa aniq mahsulotdagi zaiflik; o'z kodingizdagi IDOR'ga CWE beriladi"
      - "CWE apparat zaifliklari uchun, CVE esa dasturiy ta'minot va veb ilovalar uchun"
      - "CVE har qanday pentest topilmasiga beriladi, CWE esa uning og'irlik ballini bildiradi"
    answer: 1
    explain: "CWE - weakness turlari ro'yxati. CVE ma'lum mahsulot zaifligiga beriladi. Mijozning o'z ilovasidagi mantiqiy xato odatda CVE olmaydi, lekin CWE-639 kabi turga bog'lanadi."
  - q: "Vaqtinchalik chora (compensating control) qachon alohida yoziladi?"
    options:
      - "Alohida yozilmaydi: hisobotda faqat to'liq va yakuniy tuzatish tavsiya qilinadi"
      - "Topilma past darajada bo'lsa, chunki yuqori darajada faqat to'liq tuzatish o'rinli"
      - "Tuzatish vaqt olsa: riskni hozir kamaytiradi, chegarasi aytiladi"
      - "Asosiy tuzatish qimmat bo'lsa, uning o'rniga arzon va doimiy yechim sifatida beriladi"
    answer: 2
    explain: "PTES remediation yonida qo'shimcha yumshatish va compensating control takliflarini ko'radi. U asosiy tuzatish o'rnini bosmaydi va nimani yopmasligi aytilishi kerak."
task:
  title: "Topilma linteri"
  prompt: |
    `lint(f)` funksiyasini yozing. U topilma qoralamasini oladi va muammo kodlari massivini qaytaradi, quyidagi tartibda:

    - `"sarlavha"` - `title` 4 ta so'zdan kam yoki `asset` nomini o'z ichiga olmaydi;
    - `"qadamlar"` - `steps` da 2 tadan kam qadam bor;
    - `"kutilgan"` - `expected` yoki `observed` bo'sh;
    - `"sir"` - `evidence` satrlaridan birida `password=`, `Bearer ` yoki `AKIA` bor;
    - `"tavsiya"` - `fix` 40 belgidan qisqa;
    - `"retest"` - `retest` bo'sh.

    Toza topilma uchun bo'sh massiv. Starter faqat sarlavha so'zlari sonini tekshiradi.
  lang: ts
  starter: |
    type Draft = {
      title: string; asset: string; steps: string[]; expected: string; observed: string;
      evidence: string[]; fix: string; retest: string;
    };

    function lint(f: Draft): string[] {
      // TODO: qolgan besh qoidani va aktiv nomi shartini qo'shing
      const out: string[] = [];
      if (f.title.split(/\s+/).length < 4) out.push("sarlavha");
      return out;
    }

    console.log(lint({
      title: "IDOR", asset: "api.avtopark.test", steps: [], expected: "", observed: "",
      evidence: ["password=Sinov123!"], fix: "Tuzating", retest: "",
    }));
  solution: |
    type Draft = {
      title: string; asset: string; steps: string[]; expected: string; observed: string;
      evidence: string[]; fix: string; retest: string;
    };

    function lint(f: Draft): string[] {
      const out: string[] = [];
      if (f.title.trim().split(/\s+/).length < 4 || !f.title.includes(f.asset)) out.push("sarlavha");
      if (f.steps.length < 2) out.push("qadamlar");
      if (!f.expected.trim() || !f.observed.trim()) out.push("kutilgan");
      if (f.evidence.some((e) => /password=|Bearer |AKIA/.test(e))) out.push("sir");
      if (f.fix.trim().length < 40) out.push("tavsiya");
      if (!f.retest.trim()) out.push("retest");
      return out;
    }

    console.log(lint({
      title: "IDOR", asset: "api.avtopark.test", steps: [], expected: "", observed: "",
      evidence: ["password=Sinov123!"], fix: "Tuzating", retest: "",
    }));
  solutionNotes: |
    - Linter shakl kamchiligini ushlaydi, mazmun to'g'riligini emas: ta'sir haqiqiy ekanini odam tekshiradi.
    - Sir qidiruvi uch naqshli kichik ro'yxat; u hamma sirni topmaydi (91-darsda batafsil).
    - Uzunlik chegarasi (40 belgi) kurs qoidasi: "Tuzating" kabi bo'sh tavsiyani ushlash uchun yetadi.
    - Natija tartibi qat'iy, shuning uchun testlarda massivni to'g'ridan-to'g'ri solishtirish mumkin.
  checklist:
    - "aktiv nomi yo'q sarlavha ham sarlavha muammosi"
    - "expected va observed ikkalasi ham talab qilinadi"
    - "sir faqat evidence ichida qidiriladi"
    - "toza topilma bo'sh massiv qaytaradi"
---

## Muammo

Pentester hisobotga quyidagicha yozdi: "IDOR topildi. Kritik. Kirish nazoratini kuchaytiring." Ikki hafta o'tib muhandis javob berdi: "Qaysi endpoint? Men o'z akkauntimda hammasi to'g'ri ishlayapti." Tiket ochiq qoldi, keyin "takrorlanmadi" deb yopildi. Zaiflik esa joyida.

Teskari holat ham bor: topilma ikki sahifa, unda butun proxy tarixi, boshqa mijozlarning telefonlari va sessiya tokeni. Muhandis kerakli qatorni topa olmaydi, hujjat esa o'zi sizish manbaiga aylanadi.

Yaxshi finding uchta odamga xizmat qiladi: muammoni takrorlaydigan va tuzatadigan muhandis, unga muddat va egasini belgilaydigan rahbar, keyinroq "tuzaldimi" deb tekshiradigan tester. Uchalasi ham siz bilan suhbatlasha olmasligi mumkin, shuning uchun matn o'zi yetarli bo'lishi shart.

## Asosiy g'oya

### Maydonlar

WSTG v4.2 har topilma tafsilotida id, sarlavha, ehtimollik yoki ekspluatatsiya qulayligi, ta'sir, tavsif, tuzatish qadamlari va qo'shimcha manbalar bo'lishini taklif qiladi. Kursda bu quyidagi shaklga keladi:

| Maydon | Savol | Yomon | Yaxshi |
|---|---|---|---|
| Id | Qaysi topilma haqida gapiryapmiz? | yo'q | `F-03`, o'zgarmaydi |
| Sarlavha | Kim, nimani, qayerda qila oladi? | "IDOR" | aktiv, subyekt, amal, obyekt |
| Jiddiylik | Qanchalik shoshilinch? | faqat so'z | daraja, o'lchov va asos (90-dars) |
| Tavsif va sabab | Nega yuz beryapti? | alomat | yetishmayotgan nazorat |
| Ta'sir | Biznes nimani yo'qotadi? | "xavfli" | kim, qaysi ma'lumot, qanday oqibat |
| Dalil | Qanday ko'rdingiz? | tarix nusxasi | minimal, sirsiz, vaqtli |
| Qayta ishlab chiqarish | Men qanday ko'raman? | yo'q | shart, qadamlar, kutilgan va kuzatilgan |
| Tavsiya | Nima o'zgaradi? | "kuchaytiring" | aniq nazorat va joyi |
| Retest mezoni | Qachon yopiladi? | yo'q | tekshirsa bo'ladigan natija |

### Sarlavha formulasi

Sarlavha alohida ko'rinadi: jadvalda, tiketda, rahbar pochtasida. Kurs formulasi: **aktiv + kim + nima qila oladi + obyekt**. "api.avtopark.test: istalgan mijoz boshqa mijoz hisob-fakturasini id orqali o'qiydi" - o'quvchi tafsilotni ochmasdan ham ta'sirni tushunadi. Toifa nomi (IDOR, BOLA) alohida maydonga tushadi.

### Kuzatuv, ta'sir va sabab

Uch narsani aralashtirmang. **Kuzatuv:** `alfa` tenanti foydalanuvchisi `beta` tenantining fakturasini so'ragan va `200` olgan. **Ta'sir:** bitta mijoz boshqasining moliyaviy ma'lumotini o'qiy oladi; bu shartnoma va shaxsga doir ma'lumot majburiyatlariga tegadi. **Sabab:** obyekt so'rovida egalik tekshiruvi yo'q. Kuzatuvsiz ta'sir asossiz da'vo, ta'sirsiz kuzatuv esa rahbar uchun ma'nosiz.

Ta'sirni bo'rttirmang. "Butun baza o'g'irlanadi" deyish uchun buni ko'rsatgan bo'lishingiz kerak. Sinalmagan kengayishni "sharoitga bog'liq" deb alohida yozing.

## Chuqurroq: qayta ishlab chiqarish, dalil va tavsiya

### Qayta ishlab chiqarish qadamlari

To'rt qism:

1. **Dastlabki shart:** muhit, sinov akkauntlari, rollar, qaysi obyekt kimniki.
2. **Qadamlar:** tartib bilan, har biri bitta amal.
3. **Kutilgan to'g'ri natija:** tuzatilgan tizim nima qaytarishi kerak.
4. **Kuzatilgan natija:** haqiqatda nima qaytdi va qachon.

Qadamlar tuzatuvchiga muammoni ko'rsatish uchun yetarli bo'lsin, lekin tayyor hujum vositasiga aylanmasin. Ikki sinov akkaunti va bitta so'rov yetadigan joyda identifikatorlarni ketma-ket aylanib chiqadigan skript yozilmaydi. PTES tasdiqlash bosqichida bajarilgan qadamlarni ko'rib chiqishni ko'zda tutadi; kursda bu qadamlar ta'sirsiz tekshiruv darajasida qoladi.

Takrorlanmaydigan holatlar ham bo'ladi (poyga holati, vaqtga bog'liq xatti-harakat). Bunda necha urinishdan necha marta kuzatilgani va qaysi sharoitda ekanini yozing, "har doim" demang.

### Dalil

Dalil topilmani isbotlaydigan eng kichik to'plam (7 va 8-darslar): so'rov shakli (usul va yo'l), autentifikatsiya qilingan rol, javob kodi, muhim sarlavha yoki maydon nomi, vaqt. Token, cookie, parol va boshqa odamlarning qiymatlari olib tashlanadi. WSTG ham tavsifdagi sezgir ma'lumotni niqoblashni ta'kidlaydi.

### Sabab va klassifikatsiya

Topilmani standart toifalarga bog'lash o'quvchiga qo'shimcha ma'lumot va statistika beradi. Web sinovi uchun WSTG identifikatori (masalan `WSTG-ATHZ-04`), zaiflik turi uchun CWE (masalan `CWE-639`, foydalanuvchi boshqaradigan kalit orqali ruxsatni aylanib o'tish), aniq mahsulot zaifligi uchun CVE. CWE - zaiflik turlari ro'yxati, CVE esa aniq mahsulotdagi aniq zaiflik. CWE tanlashda juda umumiy sinfni emas, imkon qadar aniq (Base darajadagi) yozuvni oling.

### Tavsiya

Yaxshi tavsiya uch savolga javob beradi: aniq nima o'zgaradi, qayerda, va qanday tekshiriladi. "Har obyekt so'rovida tenant egaligini server tomonda tekshiring, begona obyektga `404` qaytaring va buni avtomatik testga qo'shing" - bajarsa bo'ladi. NIST SP 800-115 texnik tavsiya yoniga ildiz sababga qaratilgan jarayon tavsiyasini qo'shishni ko'radi: bu yerda yangi endpoint'lar uchun authorization testi majburiy bo'lishi.

Asosiy tuzatish uzoq bo'lsa, vaqtinchalik chorani alohida yozing va chegarasini ayting: "rate limit identifikatorlarni ommaviy sinashni sekinlashtiradi, lekin bitta begona fakturani o'qishni to'smaydi".

### Aniq til

Finding matni bahsga joy qoldirmasligi kerak. Odatiy zaif iboralar va ularning o'rni:

| Zaif ibora | Muammo | O'rniga |
|---|---|---|
| "ba'zi endpoint'lar" | qaysilari noma'lum | endpoint ro'yxati yoki sinalgan to'plam |
| "hujumchi tizimni egallashi mumkin" | ko'rsatilmagan | kuzatilgan ta'sir va faraz alohida |
| "xavfsiz emas" | o'lchovsiz | qaysi nazorat yo'q |
| "tavsiya etiladi e'tibor berish" | bajarib bo'lmaydi | aniq o'zgarish |
| "admin xato qilgan" | ayblov | jarayon yoki sozlama kamchiligi |

Zamon va shaxs ham muhim: "kuzatildi" - qachon va qaysi muhitda; "kuzatilishi mumkin" - sinalmagan. Sana va vaqt zonasi bitta formatda yoziladi.

### Web bo'lmagan topilma misoli

Shakl web uchun emas, hamma topilma uchun. Konfiguratsiya auditidagi topilma:

| Maydon | Mazmun |
|---|---|
| Sarlavha | app01: imtiyozsiz foydalanuvchi root ishga tushiradigan skriptni o'zgartira oladi |
| Shart | oddiy akkaunt bilan serverga kirish huquqi |
| Dalil | fayl egaligi va ruxsat bitlari, uni chaqiradigan jadval yozuvi |
| Ta'sir | lokal akkaunt egasi server ustidan to'liq nazorat olishi mumkin |
| Tavsiya | fayl egasini `root` qilish, guruh va boshqalar uchun yozishni olib tashlash, o'zgarishni konfiguratsiya boshqaruviga kiritish |
| Retest | ruxsat bitlari qayta o'qiladi, audit bandi o'tadi |

Bu yerda qayta ishlab chiqarish qadami holatni o'qishdan iborat: skriptni o'zgartirib ko'rish shart emas (73-74-darslar). Zaiflik ruxsatning o'zidan ko'rinadi.

### Id'lar va takroriy topilmalar

Id hisobot versiyalari orasida o'zgarmaydi: retestda `F-03` yana `F-03`. Topilma rad etilsa yoki birlashtirilsa, id qayta ishlatilmaydi, sababi yoziladi. Aks holda mijoz tiketi boshqa muammoga ishora qilib qoladi. Bir topilma ko'p aktivda bo'lsa, ta'sirlangan aktivlar ro'yxati jadval shaklida beriladi va retestda har biri alohida belgilanadi: o'n serverdan to'qqiztasi tuzatilgan bo'lsa, topilma hali ochiq.

### Muhandis bilan sinov

Qoralamaning eng ishonchli tekshiruvi oddiy: topilmani sinovda qatnashmagan hamkasbga bering va faqat matnga qarab uch savolga javob so'rang: muammo nima, uni qayerda ko'raman, tuzalganini qanday bilaman. Javob berolmagan savol qaysi maydon kamligini ko'rsatadi. Bu tekshiruvni mijozga yuborishdan oldin qiling; debrief'da aniqlangan noaniqlik versiya jadvaliga yangi qator bo'lib tushadi.

Muhandis takrorlay olmasa, darhol bahsga kirishmang. Avval shartlarni solishtiring: muhit (sinov yoki ishlab chiqarish), ilova versiyasi, akkaunt roli, obyekt egaligi va vaqt. Sinovdan keyin kod yangilangan bo'lishi mumkin: bunda topilma "sinov vaqtida kuzatildi, joriy versiyada qayta tekshiriladi" deb belgilanadi. Kuzatuv yozuvi va vaqtli dalil aynan shu holat uchun kerak.

## Misol: IDOR topilmasini yozish

> **Ta'lim maqsadida.** Ikki sinov tenanti bilan API authorization sinovi faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real API'da uni egasining yozma ruxsati va kelishilgan scope doirasida, faqat sinov akkauntlari bilan bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Kuzatuv

`alfa-disp` sinov foydalanuvchisi avval o'z fakturasini, keyin `beta` sinov tenantining fakturasini so'raydi.

```pt run
const lab = pt.lab();
for (const id of ["inv-1001", "inv-2001"]) {
  const r = lab.web.request({ url: `/api/v1/invoices/${id}`, as: "alfa-disp" });
  console.log(id, r.status, "tenant:", r.body.tenant, "maydonlar:", Object.keys(r.body).join(","));
}
const raw = lab.web.findings().find((f: { id: string }) => f.id === "WEB-idor")!;
console.log(raw.title);
console.log(raw.severity, raw.category, raw.evidence[0]);
console.log("validate:", JSON.stringify(pt.report.validate(raw)));
```

```text
inv-1001 200 tenant: alfa maydonlar: id,tenant,amount,currency,status
inv-2001 200 tenant: beta maydonlar: id,tenant,amount,currency,status
Boshqa tenant hisob-fakturasi id orqali o'qiladi (IDOR/BOLA)
high WSTG-ATHZ-04 alfa-disp (alfa) GET /api/v1/invoices/inv-2001 -> 200, egasi beta
validate: []
```

Kirish akkaunti `alfa` tenantiga tegishli, ikkinchi javobda `tenant: beta`. Biz faqat maydon nomlarini chiqardik: summa va boshqa qiymatlar dalilga kerak emas. `pt.report.validate` bo'sh ro'yxat qaytardi, ya'ni shakl minimal talabga javob beradi. Bu yaxshi topilma degani emas: qayta ishlab chiqarish qadamlari, retest mezoni va sabab yo'q.

### Qoralamadan yakuniy topilmaga

```pt run
const lab = pt.lab();
lab.web.request({ url: "/api/v1/invoices/inv-2001", as: "alfa-disp" });
const raw = lab.web.findings().find((f: { id: string }) => f.id === "WEB-idor")!;
const f = {
  ...raw,
  id: "F-01",
  title: "api.avtopark.test: istalgan mijoz boshqa mijoz hisob-fakturasini id orqali o'qiydi",
  evidence: [
    "Shart: alfa-disp (alfa tenanti) va beta tenantining sinov fakturasi inv-2001",
    "Qadam 1: alfa-disp sifatida tizimga kirish",
    "Qadam 2: GET /api/v1/invoices/inv-2001",
    "Kutilgan: 404. Kuzatilgan: 200, javobda tenant=beta (2026-03-02 09:00, qiymatlar olib tashlandi)",
  ],
  impact: "Mijozlar bir-birining moliyaviy ma'lumotini ko'ra oladi: shartnoma va maxfiylik majburiyati buziladi.",
  recommendation: "Sabab: obyekt so'rovida egalik tekshiruvi yo'q. Har so'rovda tenant egaligini server tomonda tekshiring, begona obyektga 404 qaytaring, endpoint uchun ikki tenantli avtomatik test qo'shing. Retest: qadam 2 natijasi 404.",
};
console.log(pt.report.finding(f));
```

```text
### F-01: api.avtopark.test: istalgan mijoz boshqa mijoz hisob-fakturasini id orqali o'qiydi

- Jiddiylik: **Yuqori**
- Aktiv: https://api.avtopark.test/api/v1/invoices/:id
- Toifa: WSTG-ATHZ-04

#### Ta'sir

Mijozlar bir-birining moliyaviy ma'lumotini ko'ra oladi: shartnoma va maxfiylik majburiyati buziladi.

#### Dalil

- Shart: alfa-disp (alfa tenanti) va beta tenantining sinov fakturasi inv-2001
- Qadam 1: alfa-disp sifatida tizimga kirish
- Qadam 2: GET /api/v1/invoices/inv-2001
- Kutilgan: 404. Kuzatilgan: 200, javobda tenant=beta (2026-03-02 09:00, qiymatlar olib tashlandi)

#### Tavsiya

Sabab: obyekt so'rovida egalik tekshiruvi yo'q. Har so'rovda tenant egaligini server tomonda tekshiring, begona obyektga 404 qaytaring, endpoint uchun ikki tenantli avtomatik test qo'shing. Retest: qadam 2 natijasi 404.

#### Manbalar

- WSTG-ATHZ-04
- API1:2023
- AppSec 64-dars
```

Endi matn suhbatsiz ishlaydi: shart, qadam, kutilgan va kuzatilgan natija, sabab, tuzatish va yopilish mezoni bor. Real hujjatda egasi, muddat, CWE-639 havolasi va WSTG id'si alohida maydon sifatida turadi.

### Himoyachi tomonidagi iz

```pt run
const lab = pt.lab();
lab.web.request({ url: "/api/v1/invoices/inv-1001", as: "alfa-disp" });
lab.web.request({ url: "/api/v1/invoices/inv-2001", as: "alfa-disp" });
pt.table(lab.eng.events({ source: "web" }).map((e: { time: string; src?: string; data: Record<string, unknown> }) => ({
  vaqt: e.time, manba: e.src, foydalanuvchi: e.data.user ?? "-", yol: e.data.path, kod: e.data.status,
})));
```

```text
 vaqt             | manba          | foydalanuvchi | yol                       | kod
------------------+----------------+---------------+---------------------------+-----
 2026-03-02 09:00 | 198.51.100.200 | -             | /api/v1/auth/login        | 200
 2026-03-02 09:00 | 198.51.100.200 | alfa-disp     | /api/v1/invoices/inv-1001 | 200
 2026-03-02 09:00 | 198.51.100.200 | alfa-disp     | /api/v1/invoices/inv-2001 | 200
```

Web logda ikkala so'rov ham `200`: standart xato monitoringi buni ko'rmaydi. Aniqlash uchun ilova logiga obyekt egasi yoki avtorizatsiya qarori ham yozilishi kerak. Bu ham tavsiyaga qo'shiladigan band: "so'rovchi tenanti va obyekt tenanti farq qilsa, hodisa yozilsin".

### Mashq: topilma linteri

Qoralamani yuborishdan oldin shakl xatolarini avtomatik ushlang.

```pt run
type Draft = {
  title: string; asset: string; steps: string[]; expected: string; observed: string;
  evidence: string[]; fix: string; retest: string;
};

function lint(f: Draft): string[] {
  // TODO: qolgan besh qoidani va aktiv nomi shartini qo'shing
  const out: string[] = [];
  if (f.title.split(/\s+/).length < 4) out.push("sarlavha");
  return out;
}

console.log(lint({
  title: "IDOR", asset: "api.avtopark.test", steps: [], expected: "", observed: "",
  evidence: ["password=Sinov123!"], fix: "Tuzating", retest: "",
}));
```

```pt test
const good = {
  title: "api.avtopark.test: mijoz begona fakturani o'qiydi", asset: "api.avtopark.test",
  steps: ["kirish", "so'rov"], expected: "404", observed: "200",
  evidence: ["GET /api/v1/invoices/inv-2001 -> 200"],
  fix: "Har obyekt so'rovida tenant egaligini server tomonda tekshiring.", retest: "404 qaytadi",
};
const s = (x: unknown) => JSON.stringify(x);
check("toza topilma", () => s(lint(good)) === "[]");
check("aktivsiz sarlavha", () => s(lint({ ...good, title: "Mijoz begona fakturani o'qiy oladi" })) === s(["sarlavha"]));
check("bitta qadam va kutilgan natija yo'q", () => s(lint({ ...good, steps: ["so'rov"], expected: " " })) === s(["qadamlar", "kutilgan"]));
check("dalilda token", () => s(lint({ ...good, evidence: ["Authorization: Bearer abc123def456"] })) === s(["sir"]));
check("bo'sh tavsiya va retest yo'q", () => s(lint({ ...good, fix: "Tuzating", retest: "" })) === s(["tavsiya", "retest"]));
```

### Yuborishdan oldingi qisqa ro'yxat

Linter shaklni tekshiradi, quyidagi savollarni esa o'zingiz javoblaysiz. Sarlavhadagi amal dalilda haqiqatan ko'rsatilganmi? Ta'sir kuzatuvdan kengroq bo'lsa, faraz deb belgilanganmi? Qadamlar toza holatdan boshlansa ham ishlaydimi yoki oldingi sinovdan qolgan sessiyaga tayanadimi? Tavsiya mijozning texnologiyasida bajarsa bo'ladimi? Retest mezoni faqat bitta so'rovni emas, sababning tuzatilganini ham tekshiradimi: IDOR uchun masalan bitta faktura emas, shu turdagi barcha obyekt endpoint'lari? Oxirgi savol: hujjatda sizning tekshiruvingizdan keyin tizimda qolgan narsa (sinov yozuvi, akkaunt, fayl) bormi, bo'lsa u aytilganmi va olib tashlash egasi ko'rsatilganmi (87-dars).

## Qachon qo'llamaslik kerak

**Har kuzatuv topilma emas.** Server versiyasini ko'rsatadigan sarlavha, sinalmagan gipoteza yoki tasdiqlanmagan skaner nomzodi alohida "kuzatuvlar" ro'yxatida turadi (17-dars).

**Bir sabab - o'n topilma qilmang.** Bitta umumiy middleware xatosi o'n endpoint'da ko'rinsa, bitta topilma va ta'sirlangan endpoint'lar ro'yxati yozing. Aksincha, sabablari turli muammolarni bitta "xavfsizlik zaif" bandiga yig'mang.

**Shablon matnini ko'chirmang.** Skaner bazasidagi umumiy tavsif mijozning kontekstini bilmaydi. Ta'sirni sizning kuzatuvingizdan yozing.

**Isbot uchun chegaradan chiqmang.** "Dalil kuchliroq bo'lsin" deb boshqa yozuvlarni ochish, ma'lumot ko'chirish yoki holatni o'zgartirish ruxsatdan tashqariga chiqadi (8 va 35-darslar).

## Himoyachi nuqtai nazaridan

Topilmani qabul qilayotgan muhandis uni tiketga aylantirganda to'rt narsani qo'shadi: egasi, muddati, tuzatish o'zgarishiga havola va retest holati. "Tuzatildi" holati kod yoki konfiguratsiya o'zgarishi va qayta tekshiruv bilan tasdiqlanadi (93-dars).

Sababni kengaytiring: bitta endpoint'da egalik tekshiruvi yo'q bo'lsa, shu naqsh boshqalarida ham bo'lishi mumkin. Kodda obyekt olish joylarini ko'rib chiqing, authorization testini umumiy shablonga aylantiring va logda rad etilgan hamda tenantlararo urinishlarni kuzating. AppSec kursining 64-darsida IDOR va BOLA tuzatishi batafsil.

## Xulosa

- Finding suhbatsiz tushunarli bo'lishi kerak: muhandis, rahbar va retest qiluvchi uchun.
- Sarlavha aktiv, subyekt, amal va obyektni aytadi; toifa alohida maydon.
- Kuzatuv, ta'sir va sabab ajratiladi; ta'sir bo'rttirilmaydi.
- Qadamlar: shart, amal, kutilgan va kuzatilgan natija; dalil minimal va sirsiz.
- Tavsiya aniq o'zgarish va retest mezonini beradi.
- Keyingi darsda jiddiylikni CVSS va biznes riski orasida qanday tanlashni ko'ramiz.
