---
n: 54
slug: parol-hisoboti
title: "Natija: parol auditi hisoboti va tavsiyalar"
summary: "6-modul yakuni: parol auditi, siyosat, spraying, MFA va standart parol topilmalarini bitta hisobotga yig'ish. Parolsiz dalil, maxfiylik va saqlash muddati, ustuvorlik, NIST SP 800-63B-4 va OWASP bo'yicha tavsiyalar, retest mezonlari. Laboratoriyada topilmalar tekshiriladi, redaksiya qilinadi va \"tuzatildi\" degan gap dalilsiz qabul qilinmasligi ko'rsatiladi."
duration: 50
sources:
  - id: nist-63b
    note: "3.1.1.2 parol talablari (yagona faktorda kamida 15 belgi, tarkib va davriy almashtirish talab qilinmaydi, blocklist, tuzli hash), 3.2.2 ketma-ket xato urinishlar chegarasi"
  - id: ptes-reporting
    note: "Hisobot ikki qismi: executive summary va technical report"
  - id: cs-password-storage
    note: "Argon2id (19 MiB, 2 iteratsiya, 1 parallellik) va FIPS kerak bo'lsa PBKDF2-HMAC-SHA-256 600000+"
quiz:
  - q: "Hisobot dalilida `B*******6` ko'rinishidagi niqoblangan parol yozildi. Bu qanday baholanadi?"
    options:
      - "Xavfsiz: o'rtadagi yetti belgi yashirilgani uchun parolni tiklab bo'lmaydi, dalil ham saqlanadi"
      - "Xato: chetki belgilar va uzunlik oshkor bo'ladi; qoida nomining o'zi yetarli"
      - "Qabul qilinadi: hisobotni faqat mijoz administratorlari o'qisa, niqoblangan parol dalil bo'la oladi"
      - "Niqob ortiqcha: hisobot fayli shifrlangan bo'lsa, dalil sifatida ochiq parolni ham yozish mumkin"
    answer: 1
    explain: "Niqob ham ma'lumot beradi. Hisobotga parol kerak emas: akkaunt, topilgan qoida va nechanchi nomzod ekani zaiflikni isbotlaydi."
  - q: "Mijoz: \"parol almashtirish har 90 kunda bo'lsin, shunday xavfsizroq\". NIST SP 800-63B-4 bo'yicha javob qaysi?"
    options:
      - "Davriy almashtirish talab qilinmaydi; sizish belgisida almashtirish majburiy"
      - "To'g'ri: NIST har 90 kunda almashtirishni majburiy talab sifatida belgilaydi"
      - "Muddat yanada qisqa bo'lsin: parolni har 30 kunda almashtirish talab qilinadi"
      - "Almashtirish kerak emas: sizish aniqlansa ham uzun parolni o'zgartirish talab etilmaydi"
    answer: 0
    explain: "NIST davriy almashtirishni talab qilmaslikni, lekin buzilish dalili bo'lsa almashtirishni talab qiladi. Xavfsizlik uchun buning o'rniga parol uzunligi va blocklist'ga e'tibor beriladi."
  - q: "Mijoz \"standart parol topilmasi tuzatildi\" deb yozdi, boshqa hech narsa bermadi. Retest jadvalida holat qanday?"
    options:
      - "fixed: mijoz yozma ravishda tuzatilganini bildirgan"
      - "risk-accepted: mijoz topilmaga o'zi javob bergan"
      - "Yopilgan topilma sifatida hisobotdan o'chiriladi"
      - "not-tested: dalilsiz gap tuzatishni isbotlamaydi"
    answer: 3
    explain: "Retest dalilga tayanadi: qayta tekshiruv natijasi yoki mijoz bergan konfiguratsiya dalili. Aks holda holat tekshirilmagan bo'lib qoladi."
  - q: "Executive summary'da nima bo'lishi kerak?"
    options:
      - "Topilgan barcha parollar va akkauntlar ro'yxati, rahbariyat ko'lamni o'zi ko'rishi uchun"
      - "Har bir Event ID, hash qiymati va buyruq chiqishi, xulosalar dalil bilan tasdiqlanishi uchun"
      - "Biznes tilida asosiy xavf, uning ko'lami va birinchi navbatda bajariladigan ishlar"
      - "Topilmalarning CVSS ballari jadvali, chunki qaror faqat raqam asosida qabul qilinadi"
    answer: 2
    explain: "Executive summary qaror qabul qiluvchi uchun: nima xavfda va nima qilinadi. Texnik tafsilot technical report'da."
  - q: "Audit tugadi. Mijozning hash eksporti va topilgan parollar fayllari bilan nima qilinadi?"
    options:
      - "Retest va keyingi engagement uchun jamoaning shaxsiy diskida saqlab qo'yiladi"
      - "To'liq dalil sifatida yakuniy hisobotga ilova qilinib, mijozga pochtada yuboriladi"
      - "RoE'da kelishilgan muddat va usul bo'yicha yo'q qilinib, bajarilgani yozma tasdiqlanadi"
      - "Jamoa tajribasi uchun umumiy chatga tashlanadi, keyin lokal nusxalar o'chiriladi"
    answer: 2
    explain: "Bunday material juda sezgir. Saqlash, uzatish va yo'q qilish tartibi oldindan kelishiladi (8-dars)."
  - q: "Portal parollari PBKDF2-HMAC-SHA256, 1000 iteratsiya bilan saqlanadi. Eng aniq tavsiya qaysi?"
    options:
      - "Argon2id yoki PBKDF2 600000+ ga, alohida tuz bilan, loginda qayta hash'lab o'tish"
      - "Parollarni AES bilan shifrlab saqlash, kalit esa portal serverining o'zida tursin"
      - "PBKDF2 o'rniga SHA-256 ni bir marta ishlatish: u zamonaviyroq va kuchliroq algoritm"
      - "1000 iteratsiyani qoldirib, barcha akkauntga bitta umumiy uzun tuz qo'shish kifoya"
    answer: 0
    explain: "Sekin hash va alohida tuz offline taxmin narxini oshiradi. Shifrlash qaytariladigan, bir martalik SHA-256 esa juda tez."
task:
  title: "Hisobotga qabul eshigi"
  lang: ts
  prompt: |
    `gate(finding, secrets)` funksiyasini yozing. `finding` - `{ evidence: string[], recommendation: string, retest?: string }`, `secrets` - hisobotda bo'lmasligi kerak bo'lgan parollar. Muammolar ro'yxatini shu tartibda qaytaring: `"dalil yo'q"` (evidence bo'sh), `"sir oshkor"` (dalil, tavsiya yoki retest matnida secrets'dan biri uchraydi, registr farqsiz), `"tavsiya yo'q"` (bo'sh yoki faqat bo'shliq), `"retest mezoni yo'q"`. Muammo bo'lmasa bo'sh massiv. Bo'sh sir (`""`) hisobga olinmaydi.
  starter: |
    type F = { evidence: string[]; recommendation: string; retest?: string };
    function gate(finding: F, secrets: string[]): string[] {
      // TODO: dalil, sir, tavsiya va retest mezonini tekshiring
      return finding.evidence.length ? [] : ["dalil yo'q"];
    }
    console.log(gate({ evidence: ["b.aliyev paroli: Bahor2026"], recommendation: "" }, ["Bahor2026"]));
  solution: |
    type F = { evidence: string[]; recommendation: string; retest?: string };
    function gate(finding: F, secrets: string[]): string[] {
      const out: string[] = [];
      const text = [...finding.evidence, finding.recommendation, finding.retest ?? ""].join("\n").toLowerCase();
      if (!finding.evidence.length) out.push("dalil yo'q");
      if (secrets.some((s) => s && text.includes(s.toLowerCase()))) out.push("sir oshkor");
      if (!finding.recommendation.trim()) out.push("tavsiya yo'q");
      if (!finding.retest?.trim()) out.push("retest mezoni yo'q");
      return out;
    }
    console.log(gate({ evidence: ["b.aliyev paroli: Bahor2026"], recommendation: "" }, ["Bahor2026"]));
  solutionNotes: |
    - Barcha matn maydonlari bitta qatorga birlashtiriladi: parol tavsiya ichida ham sizishi mumkin.
    - Registrni tekislash `bahor2026` ko'rinishini ham ushlaydi.
    - Bo'sh sir `includes` da har matnga mos keladi, shuning uchun chiqarib tashlanadi.
    - Bu eshik faqat ma'lum sirlarni topadi; yuborishdan oldin qo'lda o'qish baribir kerak.
  checklist:
    - "Bo'sh dalil ushlanadi"
    - "Parol registr farqisiz qidiriladi"
    - "Tavsiya va retest mezoni majburiy"
    - "Toza topilma bo'sh ro'yxat qaytaradi"
---
## Muammo

Audit tugadi. Qo'lda lug'at natijalari, spraying jurnali, MFA jadvali, standart parol va siyosat farqlari bor. Birinchi qoralama: "xodimlarning parollari zaif" va ilovada akkauntlar yonida topilgan parollar. Mijoz bu faylni rahbarlarga pochta bilan yuboradi.

Bu hisobot ikki marta zarar keltiradi: birinchidan, o'zi yangi sizish manbai; ikkinchidan, hech kim nimani, kim va qachon qilishini tushunmaydi. Parol auditi hisobotining vazifasi aksincha: dalilni sirsiz berish va tuzatiladigan sababni ko'rsatish. Zaif parol foydalanuvchining aybi emas, siyosat, saqlash va nazorat natijasi.

## Asosiy g'oya

PTES hisobotni ikki qismga ajratadi: qaror qabul qiluvchilar uchun **executive summary** va bajaruvchilar uchun **technical report**. Parol auditida bu shunday bo'linadi.

| Qism | Kimga | Nima bor | Nima yo'q |
|---|---|---|---|
| Executive summary | rahbariyat | asosiy xavf, ko'lam (nechta akkauntdan nechtasi), 3 ta birinchi ish | akkaunt nomlari, parollar, hash'lar |
| Technical report | IT va xavfsizlik | har topilma: aktiv, dalil, sabab, tavsiya, retest mezoni | ochiq parol, niqoblangan parol, hash |
| Yopiq ilova | kelishilgan bir-ikki kishi | tuzatish uchun akkauntlar ro'yxati | parollar |

### Modul topilmalarini birlashtirish

Alohida natijalarni sabab bo'yicha guruhlang, aks holda hisobot bir xil muammoni besh marta aytadi:

- **Parol tanlash va siyosat:** qisqa minimum, blocklist yo'qligi, davriy almashtirish (49-50 darslar).
- **Saqlash:** tuzsiz NT hash va MD5, kam iteratsiyali PBKDF2 (48-dars).
- **Online himoya:** lockout, rate limit va aniqlash kamchiligi (51-dars).
- **Ikkinchi faktor:** chidamli MFA yo'qligi, istisnolar (52-dars).
- **Zavod va takroriy parollar:** standart akkaunt, umumiy sirlar (53-dars).

Har guruh bitta yoki bir nechta aniq topilmaga aylanadi. "Parollar zaif" topilma emas; "AD siyosati minimal 8 belgiga va blocklist'siz ruxsat beradi, natijada mavsum va yil naqshidagi parollar o'rnatilgan" - topilma.

### Ustuvorlik

Daraja uch savoldan chiqadi: kim ekspluatatsiya qila oladi (internet, ichki), qanday huquq ochiladi (oddiy, admin, xizmat) va boshqa nazorat to'sadimi (MFA, segmentatsiya). CVSS bitta konfiguratsiya zaifligi uchun foydali bo'lishi mumkin, lekin "xodimlar qanday parol tanlaydi" kabi jarayon topilmasini ko'pincha yomon o'lchaydi; qoidangizni ochiq yozing.

Kursdagi o'quv muddatlari: critical - darhol (24 soat), high - ikki hafta, medium - bir chorak, low - rejali ish. Bu standart emas: mijozning o'z zaiflik boshqaruvi muddatlari bo'lsa, o'shani ishlating.

### Executive summary namunasi

Quyidagi matn laboratoriya natijasiga asoslangan o'quv namunasi. Unda akkaunt nomi, parol va texnik kod yo'q.

```text
Parol auditi 2026-03-02 da kelishilgan doirada o'tkazildi. Asosiy xavf: internetdan
yetiladigan sinov paneli ishlab chiqaruvchining standart paroli bilan ochiladi.
Tekshirilgan 15 akkauntdan 12 tasining paroli kichik lug'at va oddiy qoidalar bilan
topildi. Hech bir admin akkauntida phishing'ga chidamli ikkinchi faktor yo'q.

Birinchi uch ish: (1) panel parolini bugun almashtirish va uni internetdan yopish,
(2) admin va tashqi kirishlarga kuchli MFA, (3) oson parollarni rad etadigan
blocklist va yangi parol siyosati.

Cheklov: audit kichik o'quv lug'ati bilan bajarildi. Topilmagan parollar kuchli
ekani isbotlanmagan. Social engineering va tiklash jarayoni sinalmadi.
```

Namunaning to'rt qismi bor: nima qilingani, eng katta xavf biznes tilida, birinchi ishlar va cheklovlar. Cheklov qismi ixtiyoriy emas: rahbar "audit o'tdi, demak qolgani xavfsiz" degan xulosaga kelmasligi kerak. Sonlar ham maxraji bilan beriladi: "12 ta parol" emas, "15 akkauntdan 12 tasi".

### Qamrov va takrorlanuvchanlik

Technical report boshida o'lchov sharoitini yozing, aks holda keyingi audit bilan solishtirib bo'lmaydi:

- qaysi akkaunt manbalari tekshirildi (AD, portal, panel) va qaysilari tekshirilmadi;
- lug'at hajmi, qoidalar ro'yxati va nomzodlar soni;
- vaqt hisobida qabul qilingan hisoblash tezligi parametr sifatida, o'lchov emas;
- online sinovda urinishlar soni, manba, vaqt oynasi va to'xtash sharti;
- chiqarib tashlangan akkauntlar (masalan favqulodda akkauntlar) va sababi.

Ikki yil ketma-ket audit turli lug'at bilan o'tkazilsa, "topilgan parollar kamaydi" degan xulosa asossiz. Lug'at va qoidalar versiyasini saqlang, parollarni emas.

## Chuqurroq: dalil, tavsiyalar va maxfiylik

### Parolsiz dalil

Isbot uchun yetarli: akkaunt, turi, qaysi qoida (masalan, lug'at so'zi va yil) va nechanchi nomzod ekani, vaqt, muhit. Parol, niqoblangan parol va hash yozilmaydi. Niqob ham ko'p narsani aytadi: birinchi harf, oxirgi belgi va uzunlik mavsum-yil naqshida parolni deyarli to'liq tiklaydi. Umumiy statistika (necha foiz 12 belgidan qisqa) odamlarni nomlamasdan muammo ko'lamini ko'rsatadi.

Akkaunt nomi ham shaxsga doir ma'lumot bo'lishi mumkin. Rahbariyatga "9 akkauntdan 7 tasi" kabi son yetarli. Hash eksporti va oraliq fayllar: RoE'da saqlash joyi, shifrlash, kim o'qiydi, qachon va qanday yo'q qilinadi yozilgan bo'lsin, yo'q qilinganini yozma tasdiqlang (8-dars).

### Tavsiyalar

NIST SP 800-63B-4 ga tayangan siyosat: parol yagona faktor bo'lsa kamida 15 belgi; MFA bilan ishlatilsa pastroq minimum (kamida 8) ruxsat etiladi; belgi turlari aralashmasi talab qilinmaydi; davriy almashtirish talab qilinmaydi, buzilish dalili bo'lsa majburiy; yangi parol blocklist bilan solishtiriladi; password manager va joylashtirish (paste) ruxsat etiladi; ketma-ket xato urinishlar 100 dan oshmaydi. Saqlash uchun OWASP: Argon2id (19 MiB xotira, 2 iteratsiya, 1 parallellik) yoki FIPS talab qilinsa PBKDF2-HMAC-SHA-256 kamida 600000 iteratsiya.

AD'ning NT hash formatini siz o'zgartira olmaysiz. Shuning uchun u yerda tavsiya boshqacha: uzun parol, `NTDS.dit` va domain controller'larni Tier 0 sifatida himoyalash, hash'larni xotirada himoyalash va MFA. Buni "Argon2id'ga o'ting" deb yozish mijozga bajarib bo'lmaydigan ish beradi.

Har tavsiya uchta savolga javob beradi: aniq nima o'zgaradi, kim bajaradi va qanday tekshiriladi.

### Topilma namunasi

Bitta to'liq band quyidagicha ko'rinadi. Har qator o'quvchining aniq savoliga javob beradi.

| Maydon | Mazmun |
|---|---|
| Sarlavha | AD parol siyosati blocklist'siz qisqa parollarga ruxsat beradi |
| Aktiv | `corp.avtopark.test` domeni |
| Dalil | siyosat eksporti; lug'at va qoida auditida mavsum yoki kompaniya nomi naqshi takrorlandi |
| Sabab | minimal uzunlik 8, blocklist yo'q, davriy almashtirish bir xil naqshni rag'batlantiradi |
| Ta'sir | bir manbadan kichik urinishlar soni bilan bir nechta akkaunt ochiladi |
| Tavsiya | minimum va blocklist, davriy almashtirishni bekor qilish, mavjud zaif parollarni almashtirish |
| Egasi va muddat | identity jamoasi, ikki hafta |
| Retest | siyosat eksporti va sinov akkauntida oson parol rad etilishi |

Sabab qatori eng muhimi: faqat alomat ("zaif parol") yozilsa, mijoz uch akkauntning parolini almashtiradi va keyingi oy o'sha naqsh qaytadi.

## Misol: topilmalarni hisobotga aylantirish

> **Ta'lim maqsadida.** Bu yakuniy audit (login urinishi, hash tekshiruvi) faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish 278-2 (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Modul davomidagi tekshiruvlarni bitta laboratoriyada qaytaramiz va topilmalarni yig'amiz.

```pt run
const lab = pt.lab();
lab.auth.audit({ store: "all" });
lab.auth.policyAudit();
lab.auth.mfaAudit();
lab.auth.checkDefaults();
lab.auth.spray(lab.auth.users("ad"), "Bahor2026");
const sorted = pt.report.sort(lab.auth.findings());
for (const f of sorted.slice(0, 7)) console.log(f.id, f.severity, f.title);
console.log(`jami ${sorted.length}, tekshiruvdan o'tmagani ${sorted.filter((f) => pt.report.validate(f).length).length}`);
const ev = lab.eng.events();
console.log(`himoyachi jurnalida: dc ${ev.filter((e) => e.source === "dc").length}, web ${ev.filter((e) => e.source === "web").length}, alert ${lab.auth.detect().length}`);
```

```text
AUTH-12 critical fleetpanel: vendor standart paroli o'zgartirilmagan
AUTH-01 high ad: lug'at va qoida bilan topiladigan parollar
AUTH-04 high portal: parol saqlash sxemasi zaif (PBKDF2-HMAC-SHA256, 1000 iteratsiya)
AUTH-05 high fleetpanel: lug'at va qoida bilan topiladigan parollar
AUTH-06 high fleetpanel: parol saqlash sxemasi zaif (MD5)
AUTH-09 high Admin akkauntlarda phishing-resistant MFA yo'q
AUTH-13 high Online urinish bilan parol tasdiqlandi (spraying)
jami 13, tekshiruvdan o'tmagani 0
himoyachi jurnalida: dc 16, web 1, alert 1
```

Ro'yxatdagi oxirgi qator hisobotning muhim qismi: tekshiruv o'zi qancha iz qoldirgani va himoyachi qoidasi nechta alert bergani. Mijozning SOC'i shu vaqtda nimani ko'rganini so'rang.

Endi bitta topilmani matnga aylantiramiz va qabul eshigidan o'tkazamiz.

```pt run
const lab = pt.lab();
lab.auth.checkDefaults();
const f = lab.auth.findings()[0];
console.log(pt.report.finding(f));
console.log("muammolar:", JSON.stringify(pt.report.validate(f)));
```

```text
### AUTH-01: fleetpanel: vendor standart paroli o'zgartirilmagan

- Jiddiylik: **Kritik**
- Aktiv: dev-panel.avtopark.test
- Toifa: default-credentials
- ATT&CK: T1078.001 Default Accounts

#### Ta'sir

Admin panelga istalgan odam kira oladi

#### Dalil

- hujjatdagi standart parol bilan kirildi: admin

#### Tavsiya

Parolni almashtirish, birinchi kirishda majburiy o'zgartirish, panelni internetdan yopish
muammolar: []
```

Matnda parol yo'q: "hujjatdagi standart parol" iborasi yetarli. Texnik qismga vaqt, manba va retest mezonini qo'lda qo'shing. `pt.report.redact` ba'zi naqshlarni yashiradi, lekin ixtiyoriy parolni tanimaydi, shuning uchun qo'lda o'qish majburiy.

### Retest

Tuzatishdan keyin har topilma qayta tekshiriladi. Quyida uch xil holat: rate limit haqiqatan qo'yilgan, standart parol "tuzatildi" deyilgan, lekin o'zgarmagan, siyosat esa faqat taklif qilingan.

```pt run
const lab = pt.lab();
lab.auth.checkDefaults();
lab.auth.policyAudit();
const users = lab.auth.breachSample().map((p) => p.user);
lab.auth.spray(users, "qwerty123", { service: "portal" });
lab.auth.setPolicy("portal", { perMinute: 3 });
const fs = lab.auth.findings();
const id = (part: string) => fs.find((f) => f.title.includes(part))!.id;
const r = pt.report.retest(fs, [
  { id: id("standart parol"), status: "fixed", verify: () => lab.auth.checkDefaults().vulnerable.length === 0 },
  { id: id("login urinishlari"), status: "fixed", verify: () => lab.auth.spray(users, "qwerty123", { service: "portal" }).rateLimited > 0 },
  { id: id("Parol siyosati"), status: "fixed" },
]);
pt.report.printRetest(r);
```

```text
 id      | jiddiylik | holat      | izoh
---------+-----------+------------+----------------------------------------
 AUTH-01 | critical  | not-fixed  | qayta tekshiruvda zaiflik hanuz bor
 AUTH-03 | high      | not-tested |
 AUTH-04 | high      | fixed      | qayta tekshiruv o'tdi
 AUTH-02 | medium    | not-tested | "tuzatildi" deyilgan, lekin dalil yo'q
Ochiq qolgan: AUTH-01, AUTH-03, AUTH-02
```

Mijozning "tuzatildi" degan so'zi natijani o'zgartirmadi: standart parol `not-fixed`, dalilsiz siyosat `not-tested`. Portalda cheklov ishladi. Shu bilan birga rate limit topilgan parolni bekor qilmaydi: spraying'da ochilgan akkaunt paroli alohida almashtirilishi va retestda alohida tekshirilishi kerak.

### Mashq: hisobotga qabul eshigi

```pt run
type F = { evidence: string[]; recommendation: string; retest?: string };
function gate(finding: F, secrets: string[]): string[] {
  // TODO: dalil, sir, tavsiya va retest mezonini tekshiring
  return finding.evidence.length ? [] : ["dalil yo'q"];
}
console.log(gate({ evidence: ["b.aliyev paroli: Bahor2026"], recommendation: "" }, ["Bahor2026"]));
```

```pt test
const ok = { evidence: ["b.aliyev: lug'at + yil, 964-nomzod"], recommendation: "blocklist qo'yish", retest: "shu naqshdagi parol rad etiladi" };
check("toza topilma o'tadi", () => gate(ok, ["Bahor2026"]).length === 0);
check("dalildagi parol ushlanadi", () => gate({ ...ok, evidence: ["parol Bahor2026"] }, ["Bahor2026"]).join() === "sir oshkor");
check("tavsiyadagi boshqa registrli parol ushlanadi", () => gate({ ...ok, recommendation: "BACKUP2024! ni almashtiring" }, ["Backup2024!"]).join() === "sir oshkor");
check("bo'sh topilmada uchta muammo", () => gate({ evidence: [], recommendation: "  " }, [""]).join() === "dalil yo'q,tavsiya yo'q,retest mezoni yo'q");
check("laboratoriya topilmasi retest mezonisiz o'tmaydi", () => {
  const lab = pt.lab();
  lab.auth.checkDefaults();
  return gate(lab.auth.findings()[0], ["Parol123"]).join() === "retest mezoni yo'q";
});
```

### Natijani topshirish

Hisobot fayl yuborish bilan tugamaydi. Kritik topilmalar, masalan ochiq paneldagi standart parol, audit davomida, topilgan zahoti aloqa nuqtasiga aytiladi va hisobotda xabar berilgan vaqt yoziladi. Yakuniy uchrashuvda har guruh bo'yicha egasi tasdiqlanadi va e'tiroz bildirilgan darajalar faktlar bilan ko'riladi. Hisobot maxfiy belgisi bilan, kelishilgan shifrlangan kanal orqali, cheklangan ro'yxatga beriladi; umumiy chat va ochiq havola bunga kirmaydi.

Uchrashuvda xodimlarni ayblovchi ohangdan saqlaning. "Ikki xodim bir xil parol tanlagan" degan fakt "tizim shunday parolni qabul qilgan" degan sabab bilan birga aytiladi. Shunda muhokama kim aybdor degan savoldan qaysi sozlama o'zgaradi degan savolga o'tadi. Sinov paytida ochilgan akkaunt egalariga parol almashtirish haqida mijozning o'z jarayoni orqali xabar beriladi, tester bevosita yozmaydi.

## Qachon qo'llamaslik kerak

**Parollar ro'yxatini "isbot uchun" berish.** Mijoz so'rasa ham, sababini so'rang. Tuzatish uchun akkaunt ro'yxati va majburiy almashtirish yetarli. Ochiq parol uzatish kerak bo'lsa, bu oldindan yozma kelishilgan alohida qaror, hisobot qismi emas.

**Odamlarni reyting qilish.** "Eng zaif parolli xodimlar" jadvali jazoga olib keladi, muammoni yashirtiradi va ishonchni buzadi.

**Foizni kontekstsiz aytish.** "80 foiz topildi" lug'at, qoidalar, vaqt va auditdan chetda qolgan akkauntlarga bog'liq. Topilmagan parol kuchli degani emas.

**Siyosatni ko'chirib yozish.** NIST talabi mijozning tizimi qo'llab-quvvatlamasligi mumkin. Cheklov bo'lsa, o'rnini bosuvchi nazoratni yozing va qoldiq xavfni mijoz egasi qabul qilsin.

**Qayta tekshirmasdan yopish.** Policy o'zgargani eski zaif parollarni almashtirmaydi: minimal uzunlik ko'pincha faqat keyingi o'zgartirishda qo'llanadi.

## Himoyachi nuqtai nazaridan

Hisobot himoyachi uchun ish rejasi. Uch gorizontda bering:

1. **Darhol:** standart parolni almashtirish va panelni yopish, sinovda ochilgan akkauntlar parolini almashtirish va sessiyalarini bekor qilish, loglarda oldingi begona kirishlarni qidirish.
2. **Qisqa muddat:** admin va tashqi kirishlarga chidamli MFA, rate limit, blocklist, spraying va `4740` qoidalari.
3. **Tizimli:** siyosatni yangilash, saqlash sxemasini ko'chirish (muvaffaqiyatli login paytida qayta hash'lash), LAPS va gMSA, password manager, akkaunt inventarining egasi.

Har bandga egasi va muddat qo'ying. O'lchanadigan ko'rsatkich tanlang: chidamli MFA'li adminlar ulushi, blocklist yoqilgan tizimlar soni, spraying sinovida alertgacha o'tgan vaqt. Keyingi auditda shu raqamlar solishtiriladi. Parol faylini emas, raqamlarni saqlang.

Keyingi modul Active Directory'ga o'tadi (55-64 darslar). Bu yerda ko'rilgan NT hash, service akkaunt va umumiy admin paroli muammolari u yerda domen tuzilishi, huquqlar va tiering bilan bog'lanadi, shuning uchun parol topilmalarining egalari va muddatlarini AD tuzatish rejasiga ham o'tkazing.

## Xulosa

- Hisobot sabab bo'yicha guruhlanadi: tanlash va siyosat, saqlash, online himoya, MFA, zavod va takroriy parollar.
- Ochiq va niqoblangan parol, hash hisobotga kirmaydi; dalil uchun qoida va son yetarli.
- Tavsiya bajarsa bo'ladigan, egasi va retest mezoni bor bo'lsin.
- "Tuzatildi" gapi emas, qayta tekshiruv natijasi holatni o'zgartiradi.
- Audit materiallari kelishilgan muddatda yo'q qilinadi va bu yozma tasdiqlanadi.
