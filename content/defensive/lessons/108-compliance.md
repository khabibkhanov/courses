---
n: 108
slug: compliance
title: "Compliance va SOC: ISO/IEC 27001, PCI DSS va SOC 2 talablari"
summary: "ISO/IEC 27001, PCI DSS va SOC 2 nima tekshiradi, SOC qaysi dalilni beradi, PCI DSS bo'yicha audit log saqlash va ko'rib chiqish talablari, muvofiqlik va xavfsizlik farqi."
duration: 45
sources:
  - id: iso-27001
    note: "ISO/IEC 27001:2022 rasmiy sahifasi: axborot xavfsizligi boshqaruv tizimiga (ISMS) talablar, Amd 1:2024"
  - id: pci-dss
    note: "PCI DSS v4.0, rasmiy SAQ D for Merchants: 10.4.1, 10.4.1.1, 10.5.1, 10.6.1, 10.7.2, 12.10.1 talablari matni"
  - id: aicpa-soc
    note: "SOC xizmatlari to'plami: SOC 2 xavfsizlik, mavjudlik, ishlov yaxlitligi, maxfiylik va shaxsiy hayot (privacy) bo'yicha nazoratlarni tekshiradi"
  - id: iso-27035
    note: "ISO/IEC 27035-1:2023 rasmiy sahifasi: hodisa boshqaruvi jarayoni; besh bosqich nomi standartning ochiq mundarijasidan (5.2-5.6)"
quiz:
  - q: "Kompaniya PCI DSS auditidan o'tdi. Qaysi xulosa to'g'ri?"
    options:
      - "Muhitdagi barcha tizimlar endi buzib bo'lmaydigan holatda"
      - "Baholangan doira va davrda talablar bajarilgan; bu kafolat emas"
      - "Talablarning barchasi bajarilgani uchun SOC monitoringini qisqartirish mumkin"
      - "Barcha tizimlar ISO/IEC 27001 ga ham avtomatik mos bo'ladi"
    answer: 1
    explain: "Muvofiqlik ma'lum doira va davr uchun baholanadi. Doiradan tashqaridagi aktiv va baholashdan keyingi o'zgarishlar qamralmaydi."
  - q: "Auditor \"loglar har kuni ko'rib chiqiladimi?\" deb so'raydi. Eng yaxshi dalil qaysi?"
    options:
      - "SIEM sotib olingani va litsenziyasi amalda ekani haqida hisob-faktura"
      - "Rahbar tasdiqlagan siyosatdagi \"loglar har kuni ko'rib chiqiladi\" jumlasi"
      - "Audit kuni olingan, alertli dashboard skrinshoti"
      - "Butun davr bo'yicha alert kartalari va smena yozuvlari"
    answer: 3
    explain: "Dalil amal bajarilganini vaqt davomida ko'rsatadi. Siyosat niyatni, skrinshot bir lahzani ko'rsatadi, xarid esa hech narsani isbotlamaydi."
  - q: "PCI DSS 10.5.1 bo'yicha audit log tarixi qancha saqlanadi?"
    options:
      - "Kamida 12 oy, shundan oxirgi 3 oyi darhol mavjud"
      - "Kamida 3 oy, hammasi darhol ochiladigan tezkor saqlashda"
      - "Faqat hodisaga aloqador kunlar, hodisa yopilguncha"
      - "Kamida 7 yil, hammasi tezkor saqlashda qidiruvga tayyor"
    answer: 0
    explain: "Talab: kamida 12 oy saqlash va eng so'nggi uch oy darhol tahlilga tayyor. Bu faqat PCI DSS doirasi uchun; boshqa majburiyatlar alohida."
  - q: "Log yig'uvchi agent bir haftadan beri o'chgan, hech kim sezmadi. PCI DSS qaysi g'oyasiga zid?"
    options:
      - "Vaqt sinxronlash: agent o'chsa, host soati markazdan og'ib ketadi"
      - "Parol murakkabligi: agent akkaunti paroli eskirib, ulanish uzilgan"
      - "Muhim nazorat ishdan chiqishi tez aniqlanib, hal qilinishi kerakligi"
      - "Diskni shifrlash: yig'ilmagan loglar hostda ochiq qolgan"
    answer: 2
    explain: "10.7.2 kritik xavfsizlik nazorati tizimlarining ishdan chiqishi aniqlanishi va hal qilinishini talab qiladi. Jim qolgan manba shunday holat."
  - q: "PCI DSS dagi 12 oylik muddatni hamma loglarga qo'llaymizmi?"
    options:
      - "Ha: eng qattiq talab qo'llansa, boshqa hamma majburiyat ham bajarilgan bo'ladi"
      - "Yo'q: u karta muhiti uchun, qolganlari muddati alohida asoslanadi"
      - "Yo'q: PCI DSS log saqlash muddatini belgilamaydi, uni tashkilot o'zi tanlaydi"
      - "Ha: aks holda auditor SOC 2 hisobotida hamma manbani kamchilik deb yozadi"
    answer: 1
    explain: "Keraksiz uzoq saqlash shaxsga doir ma'lumot va narx bo'yicha yangi xavf. Muddat har manba uchun asoslanadi (2 va 21-darslar)."
  - q: "SOC 2 hisoboti bilan ISO 27001 sertifikati bir xilmi?"
    options:
      - "Ha: ikkalasi bir xil talablarning Amerika va xalqaro nomdagi ko'rinishi"
      - "SOC 2 Security Operations Center sertifikati, ISO 27001 esa butun kompaniyaniki"
      - "Yo'q: biri auditor hisoboti, ikkinchisi ISMS standarti bo'yicha sertifikat"
      - "SOC 2 boshqaruv tizimini, ISO 27001 esa faqat shifrlash nazoratlarini tekshiradi"
    answer: 2
    explain: "SOC 2 AICPA doirasidagi tekshiruv hisoboti, ISO/IEC 27001 esa ISMS talablari. Qamrov, natija shakli va o'quvchisi boshqa."
task:
  title: "Log saqlash talabini tekshirish"
  prompt: |
    `retention(sources, today)` funksiyasini yozing. Har manba: `name`, `inScope` (PCI doirasidami), `oldest` (mavjud eng eski yozuv sanasi), `onlineFrom` (darhol ochiladigan eng eski yozuv sanasi), `startedAt` (manba yig'ila boshlagan sana). Sanalar `YYYY-MM-DD`.

    Faqat `inScope` manbalarni tekshiring. Manba `today` dan 365 kun oldin boshlangan yoki undan eski bo'lsa, `oldest` kamida 365 kunlik bo'lishi kerak; yosh manbada `oldest` `startedAt` dan keyin boshlanmasligi kerak. `onlineFrom` xuddi shunday, 90 kun bilan.

    Natija: buzilgan manbalar ro'yxati `{ name, problem }`, `problem` - `"total"` (umumiy saqlash) yoki `"online"`. Ikkalasi bo'lsa `"total"`.
  lang: ts
  starter: |
    type Src = { name: string; inScope: boolean; startedAt: string; oldest: string; onlineFrom: string };

    function retention(sources: Src[], today: string): { name: string; problem: "total" | "online" }[] {
      // TODO: hozir hech narsa tekshirilmaydi
      return [];
    }

    console.log(retention([
      { name: "db01 audit", inScope: true, startedAt: "2024-01-01", oldest: "2025-09-01", onlineFrom: "2026-02-01" },
    ], "2026-03-10"));
  solution: |
    type Src = { name: string; inScope: boolean; startedAt: string; oldest: string; onlineFrom: string };

    function retention(sources: Src[], today: string): { name: string; problem: "total" | "online" }[] {
      const back = (days: number) => new Date(Date.parse(today) - days * 86400000).toISOString().slice(0, 10);
      const out: { name: string; problem: "total" | "online" }[] = [];
      for (const s of sources) {
        if (!s.inScope) continue;
        const need = (days: number) => (s.startedAt > back(days) ? s.startedAt : back(days));
        if (s.oldest > need(365)) out.push({ name: s.name, problem: "total" });
        else if (s.onlineFrom > need(90)) out.push({ name: s.name, problem: "online" });
      }
      return out;
    }

    console.log(retention([
      { name: "db01 audit", inScope: true, startedAt: "2024-01-01", oldest: "2025-09-01", onlineFrom: "2026-02-01" },
    ], "2026-03-10"));
  solutionNotes: |
    - Kerakli eng eski sana: `today - N kun` va manba boshlangan sananing kechrog'i.
    - Yangi manbadan yil oldingi log talab qilib bo'lmaydi, lekin boshlangan kundan boshlab teshik ham bo'lmasin.
    - Bu tekshiruv faqat chegaralarni ko'radi: o'rtadagi bo'shliq uchun kunma-kun hisob kerak.
  checklist:
    - "Faqat doiradagi manbalar"
    - "365 va 90 kunlik chegaralar"
    - "Yosh manba uchun boshlanish sanasi"
---

## Muammo

Avtopark yirik mijoz bilan shartnoma imzolamoqchi, mijoz "ISO 27001 yoki SOC 2 bormi?" deb so'raydi. Bank esa karta to'lovlari uchun PCI DSS'ni eslatadi. Rahbar SOC'ga "uchalasini bajaringlar" deydi va jamoa bir oy hujjat yozadi. Keyin auditor oddiy savol beradi: "O'tgan yil iyun oyidagi ma'lumotlar bazasi audit logini ko'rsating." Log 30 kun saqlanar ekan.

Teskari xato ham bor: audit toza o'tdi, demak xavfsizmiz. Muvofiqlik va xavfsizlik kesishadi, lekin bir narsa emas. SOC ikkalasining ham dalil manbasi, shuning uchun nima so'ralishini oldindan bilish kerak.

## Asosiy g'oya

### Uch xil hujjat

| | ISO/IEC 27001 | PCI DSS | SOC 2 |
|---|---|---|---|
| Nima | ISMS talablari standarti | karta ma'lumoti xavfsizligi standarti | xizmat tashkiloti nazoratlari bo'yicha tekshiruv hisoboti |
| Kim chiqargan | ISO va IEC | PCI Security Standards Council | AICPA |
| Doira | tashkilot belgilagan boshqaruv tizimi | karta ma'lumotini saqlaydigan, ishlaydigan, uzatadigan muhit va unga ta'sir qiladigan tizimlar | tekshirilayotgan xizmat tizimi |
| Nimaga e'tibor | xavfni boshqarish jarayoni va tanlangan nazoratlar | aniq texnik va tashkiliy talablar | xavfsizlik, mavjudlik, ishlov yaxlitligi, maxfiylik, privacy mezonlari |

**ISO/IEC 27001:2022** axborot xavfsizligi boshqaruv tizimini (ISMS) o'rnatish, yuritish va yaxshilashga talab qo'yadi (2024-yilda iqlim o'zgarishi bo'yicha kichik tuzatish chiqqan). U "shu devor bo'lsin" demaydi: xavfni baholaysiz, nazorat tanlaysiz va ishlashini ko'rsatasiz. Hodisa boshqaruvi uchun alohida qo'llanma **ISO/IEC 27035-1:2023** besh bosqichni ajratadi: rejalash va tayyorgarlik, aniqlash va xabar berish, baholash va qaror, javob, saboq olish.

**SOC 2** dagi "SOC" Security Operations Center emas, System and Organization Controls. Bu auditor xizmat ko'rsatuvchining tizim tavsifi va nazoratlarini tekshirib beradigan hisobot. Mijoz uni sizga ishonish uchun o'qiydi.

**PCI DSS** eng aniq talablarga ega, shuning uchun uni SOC ishiga eng oson bog'lash mumkin.

## Chuqurroq: SOC'ga tegadigan talablar va dalil

PCI DSS v4.0 dan SOC bevosita ta'minlaydigan bandlar (rasmiy SAQ D matnidan, o'z so'zimiz bilan; v4.0 2024-12-31 da iste'moldan chiqqan, amaldagi v4.0.1 esa talab qo'shmagan va o'chirmagan cheklangan tahrir; quyidagi bandlar v4.0.1 matni bilan ham solishtirilgan, audit oldidan aynan uning matnini oching):

| Talab | Mazmuni | SOC dalili |
|---|---|---|
| 10.4.1 | xavfsizlik hodisalari, karta ma'lumoti va kritik tizimlar loglari kamida kuniga bir marta ko'rib chiqiladi | alert kartalari, smena yozuvlari |
| 10.4.1.1 | ko'rib chiqish avtomatlashtirilgan mexanizmlar bilan | qoidalar ro'yxati, SIEM sozlamasi |
| 10.5.1 | audit log tarixi kamida 12 oy, oxirgi 3 oyi darhol tahlil uchun mavjud | retention sozlamasi va eski sanadan qidiruv natijasi |
| 10.6.1 | tizim soatlari sinxronlangan | NTP holati, og'ish monitoringi (10-dars) |
| 10.7.2 | kritik xavfsizlik nazorati ishdan chiqsa aniqlanadi, ogohlantiriladi, hal qilinadi | jim manba alerti va uning tarixi |
| 12.10.1 | hodisaga javob rejasi mavjud va ishga tushirishga tayyor | reja, mashq hisoboti, hodisa yozuvlari |

ISO/IEC 27001 va SOC 2 nazorat raqamlarini bu darsda keltirmaymiz: rasmiy matnlari pullik yoki ro'yxatdan o'tishni talab qiladi, raqamni ikkilamchi saytdan olish auditda xatoga olib keladi. O'z nusxangizdagi raqamlarni dalil xaritasiga yozing.

### Dalil qanday bo'lishi kerak

- **Davr bo'yicha.** Bir kunlik skrinshot emas, tanlangan oylardan namuna.
- **Kim va qachon.** Alert kartasida vaqt, mas'ul, qaror va izoh bor.
- **O'zgarmas.** Keyin tahrirlab bo'lmaydigan yoki tahrir izi qoladigan (20-dars).
- **Qayta olinadigan.** Auditor tasodifiy sana aytadi, siz o'sha kunni qidirib ko'rsatasiz.
- **Ishlashini ko'rsatadigan.** Qoida borligi emas, sinov va haqiqiy alert (106-dars).

Dalilni audit oldidan yasash kerak bo'lsa, jarayon yo'q. Yaxshi holatda dalil kundalik ishning yon mahsuli: ticket, smena topshirig'i, mashq hisoboti.

### Muvofiqlik va xavfsizlik farqi

| Muvofiqlik so'raydi | Xavfsizlik so'raydi |
|---|---|
| Talab bajarilganmi? | Hujum ko'rinadimi va to'xtatiladimi? |
| Belgilangan doirada | Hujumchi doirani tanlamaydi |
| Baholash davrida | Har kuni |
| Minimal chegara | Tahdidga mos daraja |

Log 12 oy saqlanishi mumkin, lekin kerakli maydon yozilmayotgan bo'lsa tergovda foydasiz. Kunlik ko'rib chiqish belgisi qo'yilgan bo'lishi mumkin, lekin 400 ta alert bir bosishda yopilgan bo'lsa, ma'nosi yo'q. Aksincha ham: yaxshi ishlayotgan jamoa yozma dalil qoldirmasa, auditda "yo'q" deb baholanadi.

Qonun majburiyatlari alohida qatlam. O'zbekistondagi shaxsga doir ma'lumot va kiberxavfsizlik normalari 2-darsda; xalqaro standart sertifikati ularni bajarilgan qilmaydi.

### Auditdan oldin o'zini tekshirish

Auditor odatda namuna tanlaydi: bir nechta sana, alert, hodisa va akkaunt. Siz ham shunday qiling. Masalan o'tgan choraklardan uchta tasodifiy kun oling va har biri uchun savol bering: o'sha kuni qaysi manbalar kelgan, alertlarni kim ko'rgan, eng jiddiy alert bilan nima bo'lgan, qaror qayerda yozilgan. Javobni ikki daqiqada topa olmasangiz, bo'shliq aniq bo'ldi.

Topilgan bo'shliq uchun yozuv qisqa bo'lsin: talab, nima yo'q, xavf, vaqtinchalik chora, egasi, muddat. Bu **remediation reja**, yashirilgan kamchilikdan ancha yaxshi ko'rinadi va ishni kuzatishga imkon beradi.

### Doirani to'g'ri chizish

Muvofiqlik ishining yarmi doira. PCI DSS uchun karta ma'lumoti qayerdan o'tadi, qayerda saqlanadi va unga qaysi tizimlar ta'sir qila oladi, degan savolga diagramma kerak. SOC vositalarining o'zi ham doiraga tushishi mumkin: SIEM kritik tizim loglarini oladi, unga kirgan odam ko'p narsani ko'radi. Shuning uchun SIEM akkauntlari, MFA va o'z loglari ham nazoratda bo'ladi.

Qamrovdan tashqaridagi tizimni unutmang: hujum ko'pincha kuchsiz, "doirada emas" deb qoldirilgan joydan boshlanadi. SOC monitoringi audit doirasidan kengroq bo'lishi mumkin va bo'lishi kerak.

### Bir ish, ko'p talab

Uch standart uchun uch alohida jarayon yozmang. Bitta yaxshi alert kartasi va smena jurnali bir vaqtda bir nechta talabga dalil bo'ladi. Buni **kontrol xaritasi** bilan boshqaring: har nazorat bir marta tasvirlanadi, keyin qaysi talablarga javob berishi belgilanadi. Ichki nazorat nomi sizniki bo'lsin (masalan "audit log saqlash"), standart raqamlari unga bog'lanadigan ustun. Standart yangilanganda faqat bog'lanish o'zgaradi, jarayon emas.

Xaritada har qator uchun egasi va tekshiruv chastotasi bo'lsin. Egasiz dalil bir yildan keyin yo'qoladi, chunki uni yig'adigan odam ketadi yoki tizim almashadi.

## Misol: dalil xaritasi

Laboratoriyadagi `soc.program.compliance` dalil nomlarini talablar bilan moslaydi. Undagi ro'yxat va raqamlar o'quv modeli, shuning uchun ISO va SOC 2 qatorlarida raqamni kesib tashlab, faqat mavzuni chiqaramiz.

```soc run
const rows = soc.program.compliance({ onlineLogDays: 30, totalLogDays: 400, documents: ["ir-plan", "log-policy", "log-sources"] });
soc.table(rows.map((r) => ({
  doira: r.control.startsWith("PCI") ? r.control : r.control.split(" ").slice(0, -1).join(" "),
  mavzu: r.control.startsWith("PCI DSS 10.5.1") ? "12 oy saqlash, 3 oy darhol" : r.topic,
  holat: r.status,
  yetishmaydi: r.missing || "-",
})));
```

```text
 doira          | mavzu                          | holat      | yetishmaydi
----------------+--------------------------------+------------+------------------
 ISO 27001:2022 | logging                        | dalil bor  | -
 ISO 27001:2022 | monitoring                     | dalil yo'q | alert-tickets
 ISO 27001:2022 | incident boshqaruvi rejasi     | dalil bor  | -
 ISO 27001:2022 | backup                         | dalil yo'q | restore-test
 ISO 27001:2022 | texnik zaifliklar              | dalil yo'q | vuln-register
 PCI DSS 10.4.1 | loglarni kunlik ko'rib chiqish | dalil yo'q | daily-review
 PCI DSS 10.5.1 | 12 oy saqlash, 3 oy darhol     | dalil yo'q | log-retention
 SOC 2          | anomaliyalarni kuzatish        | dalil yo'q | alert-tickets
 SOC 2          | incidentga javob               | dalil yo'q | incident-records
```

400 kunlik arxiv bor, lekin 30 kungina darhol ochiladi: PCI DSS 10.5.1 bo'yicha dalil yo'q. Ko'rib chiqish va alert kartalari ham ro'yxatda yo'q, demak SOC ishlayotgan bo'lsa ham buni ko'rsata olmaydi. Model faqat dalil nomi borligini tekshiradi; auditor dalil mazmunini ochadi.

Kunlik ko'rib chiqish dalilini o'zimiz hisoblaymiz: smena yozuvlarida qaysi kunlar yo'q?

```soc run
const rnd = soc.rng(5);
const reviews = [];
for (let day = 1; day <= 31; day++) {
  if (rnd.chance(0.12)) continue;
  reviews.push({ date: `2026-03-${String(day).padStart(2, "0")}`, alerts: rnd.int(20, 60) });
}
const have = new Set(reviews.map((r) => r.date));
const missing = [];
for (let day = 1; day <= 31; day++) {
  const d = `2026-03-${String(day).padStart(2, "0")}`;
  if (!have.has(d)) missing.push(d);
}
console.log("yozuv bor:", reviews.length, "/ 31 kun");
console.log("yozuvsiz kunlar:", missing.join(", ") || "yo'q");
```

```text
yozuv bor: 29 / 31 kun
yozuvsiz kunlar: 2026-03-03, 2026-03-08
```

Bu teshiklarni auditdan oldin o'zingiz topganingiz yaxshi. Orqadan yozuv "to'ldirib qo'yish" dalilni soxtalashtirish: sababini, keyin nima tekshirilganini va takrorlanmaslik chorasini yozing.

### Mashq: log saqlash talabini tekshirish

```soc run
type Src = { name: string; inScope: boolean; startedAt: string; oldest: string; onlineFrom: string };

function retention(sources: Src[], today: string): { name: string; problem: "total" | "online" }[] {
  // TODO: hozir hech narsa tekshirilmaydi
  return [];
}

console.log(retention([
  { name: "db01 audit", inScope: true, startedAt: "2024-01-01", oldest: "2025-09-01", onlineFrom: "2026-02-01" },
], "2026-03-10"));
```

```soc test
const s = (name, oldest, onlineFrom, startedAt = "2023-01-01", inScope = true) => ({ name, inScope, startedAt, oldest, onlineFrom });
const t = "2026-06-30";
check("talabga mos", () => retention([s("a", "2025-06-01", "2026-03-01")], t).length === 0);
check("umumiy saqlash yetmaydi", () => retention([s("b", "2025-10-01", "2026-01-01")], t)[0]?.problem === "total");
check("darhol qatlam yetmaydi", () => retention([s("c", "2024-01-01", "2026-05-01")], t)[0]?.problem === "online");
check("yangi manba boshlanganidan beri to'liq", () => retention([s("d", "2026-05-01", "2026-05-01", "2026-05-01")], t).length === 0);
check("doiradan tashqari tekshirilmaydi", () => retention([s("e", "2026-06-01", "2026-06-01", "2023-01-01", false)], t).length === 0);
check("yosh manbada teshik", () => retention([s("f", "2026-03-01", "2026-03-01", "2026-01-01")], t)[0]?.problem === "total");
```

### Auditor bilan ishlash

Audit suhbatida qisqa va aniq javob bering, bilmaganingizni o'ylab topmang: "tekshirib yuboraman" to'g'ri javob. So'ralgan dalilni bering, ortig'ini emas: butun log bazasini eksport qilish keraksiz shaxsiy ma'lumotni tashqariga chiqaradi. Dalil fayllarini kim, qachon, qaysi so'rov bilan olganini yozing va hash bilan saqlang (95-dars), shunda keyin o'zgarmagani ko'rsatiladi.

Tekshiruvdan keyin ham ish tugamaydi. Sertifikat yoki hisobot ma'lum davr va doiraga tegishli. Yangi xizmat ulanganda, SIEM almashganda yoki provayder o'zgarganda dalil xaritasini yangilang. Shunday o'zgarishlar ko'pincha log manbasini jim qoldiradi, va buni keyingi auditda emas, heartbeat alerti bilan shu kuni bilish kerak.

## Qachon qo'llamaslik kerak

**Standartni xavfsizlik rejasi o'rniga qo'ymang.** Ro'yxat minimal talab. Ustuvorlik o'z xavfingizdan chiqadi (3 va 4-darslar).

**Doirani sun'iy kichraytirmang.** Doira aniq segmentatsiya bilan kamaytirilishi mumkin, lekin qog'ozda chiqarib tashlangan, amalda ulangan tizim hujum yo'li bo'lib qoladi.

**Hamma narsani "audit uchun" yig'mang.** Ortiqcha log narx, shovqin va shaxsga doir ma'lumot xavfi.

**Sertifikat bilan savolni yopmang.** Mijozga yoki rahbarga doira, davr va istisnolarni ham ayting.

**Buyruq va skrinshotni qo'lda yig'ishga tayanmang.** Audit oldidan bir haftalik yig'ish keyingi yili takrorlanadi; dalilni jarayonning o'zida hosil qiling.

### Ko'p uchraydigan xatolar

| Xato | Nega zararli | O'rniga |
|---|---|---|
| Audit oldidan bir haftada dalil yozish | davr bo'yicha dalil yo'q, soxtalashtirish xavfi | jarayonda avtomatik qoldiring |
| Sertifikatni "xavfsizmiz" deb aytish | doira va davrdan tashqarisi ko'rinmaydi | cheklov bilan ayting |
| Retention sozlamasiga qarab, eski yozuvni tekshirmaslik | sozlama bor, ma'lumot yo'q | eski sanani qidirib ko'ring |
| Bir standart uchun alohida jarayon | takroriy ish va ziddiyat | kontrol xaritasi |

### Kichik misol: bitta savolga javob zanjiri

Auditor 12-iyun kuni uchun `db01` kirishlarini so'raydi. Javob zanjiri: o'sha kunning audit yozuvlari arxivdan ochiladi; manba heartbeat'i o'sha kuni uzilmaganini ko'rsatadi; shu kundagi alertlar ro'yxati va har birining qarori ticket tizimidan chiqadi; kunlik ko'rib chiqish yozuvi mas'ul ismi bilan ilova qilinadi. Zanjirda biror halqa uzilgan bo'lsa, uni oldindan bilish va sababini aytish mumkin. Uzilishni auditor topgani esa har doim yomonroq ko'rinadi.

## Amalda nima qilish kerak

- qaysi talab nima sababdan majburiy ekanini (qonun, shartnoma, mijoz) bir sahifada yozing;
- dalil xaritasi tuzing: talab, dalil, qayerda turadi, egasi, qancha saqlanadi;
- har chorakda o'zingiz tasodifiy sana tanlab dalilni qidirib ko'ring;
- jim qolgan manba, soat og'ishi va retention o'zgarishiga alert qo'ying;
- topilgan bo'shliqni yashirmang: tuzatish rejasi, muddati va vaqtinchalik choralari bilan qayd qiling.

## Xulosa

- ISO/IEC 27001 boshqaruv tizimi, PCI DSS karta ma'lumoti muhiti, SOC 2 xizmat nazoratlari bo'yicha hisobot.
- PCI DSS v4.0 10.5.1: 12 oy saqlash, oxirgi 3 oy darhol; bu PCI doirasiga tegishli.
- Dalil davr bo'yicha, kim va qachon ko'rsatilgan, qayta olinadigan bo'lishi kerak.
- Muvofiqlik minimal chegara; hujum ko'rinishini sinov va haqiqiy ish ko'rsatadi.
- Raqam va band matnini faqat rasmiy nusxadan oling.
