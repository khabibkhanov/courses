---
n: 20
slug: log-butunligi
title: "Log butunligi va saqlash: retention, hash zanjiri va o'zgarmas saqlash"
summary: "Logni kim va qanday o'zgartira oladi, hash zanjiri va imzolangan digest nimani isbotlaydi va nimani isbotlamaydi, WORM saqlash (S3 Object Lock), saqlash muddati va shaxsga doir ma'lumot. Laboratoriyada zanjirni buzib, qaysi tekshiruv nimani ushlashini ko'rasiz."
duration: 55
sources:
  - id: aws-cloudtrail-integrity
    note: "SHA-256 va SHA-256 with RSA, har soatlik digest fayli, oldingi digest imzosi, o'zgarish va o'chirishni aniqlash"
  - id: aws-s3-object-lock
    note: "WORM model, governance va compliance rejimlari, legal hold, versiyalash talabi"
  - id: nist-800-92
    note: "Log boshqaruvi infratuzilmasi va jarayonlari bo'yicha umumiy qo'llanma (2006)"
  - id: pci-dss
    note: "Karta ma'lumoti muhiti uchun audit loglarni himoyalash va saqlash talablari; aniq muddatni amaldagi versiyadan o'qing"
quiz:
  - q: "Loglarda hash zanjiri bor. Hujumchi o'rtadagi bitta yozuvni o'zgartirdi, keyingi xeshlarni qayta hisoblamadi. Tekshiruv nimani ko'rsatadi?"
    options:
      - "Hech narsani: tahrir sezilmaydi"
      - "Shu yozuvda zanjir buziladi: xesh mos kelmaydi"
      - "Faqat oxirgi yozuvdagi xesh xato chiqadi, tahrir o'rnini aniqlab bo'lmaydi"
      - "Yozuvlar ochilmay qoladi, chunki zanjir ularni oldingi xesh bilan shifrlaydi"
    answer: 1
    explain: "Har xesh yozuv va oldingi xeshdan hisoblanadi. Mazmun o'zgarsa, qayta hisoblangan qiymat saqlanganiga mos kelmaydi va birinchi buzilgan o'rin ko'rinadi."
  - q: "Hujumchi oxirgi 200 yozuvni kesib tashladi. Qolgan zanjir ichki jihatdan butunmi?"
    options:
      - "Yo'q: qolgan xeshlar ham buziladi"
      - "Yo'q: birinchi yozuvdagi `GENESIS` qiymati yozuvlar sonini o'zida saqlab turadi"
      - "Ha: buni faqat tashqaridagi head yoki son ko'rsatadi"
      - "Ha, va buni hech narsa ko'rsatmaydi"
    answer: 2
    explain: "Qolgan har juft mos keladi. Head yoki sonni boshqa ishonch chegarasida (digest, boshqa akkaunt) saqlamasangiz, kesish ko'rinmaydi."
  - q: "Hujumchi hamma yozuvni o'zgartirib, zanjirni boshidan qayta hisobladi. Nima uni ushlaydi?"
    options:
      - "Uning qo'li yetmaydigan joyda saqlangan yoki imzolangan digest"
      - "Zanjirning o'zi: qayta hisoblangan xeshlar boshqacha ko'rinadi"
      - "Har yozuvga qo'shilgan ikkinchi, uzunroq xesh algoritmi bilan hisoblash"
      - "Yozuvlarni siqib saqlash, chunki siqilgan faylni qayta yozib bo'lmaydi"
    answer: 0
    explain: "Zanjirni istalgan kishi qayta hisoblay oladi. Imzo kaliti yoki tashqi nusxa hujumchining qo'lida bo'lmasagina qayta yozish aniqlanadi."
  - q: "S3 Object Lock'da compliance rejimi governance'dan nimasi bilan farq qiladi?"
    options:
      - "Compliance'da bucket butunlay qulflanib, yangi obyekt ham yozib bo'lmaydi"
      - "Compliance'da faqat root o'chira oladi"
      - "Compliance muddatni qisqartirishga ruxsat beradi, governance esa bermaydi"
      - "Compliance'da root ham muddatgacha versiyani o'chira olmaydi"
    answer: 3
    explain: "Governance'da maxsus ruxsati bor foydalanuvchi chetlab o'tishi mumkin. Compliance'da retention rejimi o'zgarmaydi va muddat qisqartirilmaydi."
  - q: "Loglarni compliance rejimida 7 yilga qulflash taklif qilindi, ichida login va IP bor. Asosiy xavf?"
    options:
      - "Hash zanjiri va digest ishlamay qoladi"
      - "Ortiqcha shaxsiy ma'lumotni muddatgacha o'chirib bo'lmaydi"
      - "Object Lock shaxsiy ma'lumotli fayllarni rad etadi"
      - "Tergovchi loglarni o'qiy olmaydi"
    answer: 1
    explain: "WORM qaytarib bo'lmaydigan qaror. O'RQ-547 muddatni maqsad bilan bog'laydi, shuning uchun muddat oldindan asoslanadi va avval governance rejimida sinab ko'riladi."
  - q: "`aws cloudtrail validate-logs` qaysi shartda ishlaydi?"
    options:
      - "Fayllar boshqa joyga ko'chirilgan, ammo digest'lar yonida bo'lsa"
      - "Log va digest fayllari lokal diskka yuklab olingan bo'lsa"
      - "Log va digest fayllari CloudTrail yetkazgan S3 joyida tursa"
      - "Trail avval to'xtatilgan va yangi fayllar kelmayotgan bo'lsa"
    answer: 2
    explain: "Hujjatga ko'ra CLI ko'chirilgan yoki yuklab olingan fayllarni tekshirmaydi; boshqa joydagi fayl uchun o'z tekshiruvchingiz kerak."
task:
  title: "Zanjirni tekshiruvchi yozish"
  prompt: |
    `verify(entries, head)` funksiyasini yozing. Har `entries[i]` da `line` va `hash` bor, `hash = sha256(oldingiXesh + "\n" + line)`; birinchi yozuv uchun oldingi xesh `GENESIS` (64 ta `0`). `head` - tashqarida saqlangan oxirgi xesh.

    Natija:
    - `"broken:<i>"` - birinchi mos kelmagan o'rin (0 dan);
    - `"truncated"` - hamma juftlik mos, lekin oxirgi xesh `head` ga teng emas;
    - `"ok"`.

    Starter faqat `head` ni solishtiradi.
  lang: ts
  starter: |
    type Entry = { line: string; hash: string };
    const GENESIS = "0".repeat(64);
    const link = (prev: string, line: string) => pt.hash.sha256(`${prev}\n${line}`);
    const build = (lines: string[]): Entry[] => {
      let prev = GENESIS;
      return lines.map((line) => ({ line, hash: (prev = link(prev, line)) }));
    };

    function verify(entries: Entry[], head: string): string {
      // TODO: har yozuvni tekshiring
      return entries[entries.length - 1]?.hash === head ? "ok" : "truncated";
    }

    const log = build(["login a.karimov", "sudo systemctl restart nginx", "logout a.karimov"]);
    const tampered = log.map((e, i) => (i === 1 ? { ...e, line: "sudo id" } : e));
    console.log(verify(tampered, log[2].hash));
  solution: |
    type Entry = { line: string; hash: string };
    const GENESIS = "0".repeat(64);
    const link = (prev: string, line: string) => pt.hash.sha256(`${prev}\n${line}`);
    const build = (lines: string[]): Entry[] => {
      let prev = GENESIS;
      return lines.map((line) => ({ line, hash: (prev = link(prev, line)) }));
    };

    function verify(entries: Entry[], head: string): string {
      let prev = GENESIS;
      for (let i = 0; i < entries.length; i++) {
        if (link(prev, entries[i].line) !== entries[i].hash) return `broken:${i}`;
        prev = entries[i].hash;
      }
      return prev === head ? "ok" : "truncated";
    }

    const log = build(["login a.karimov", "sudo systemctl restart nginx", "logout a.karimov"]);
    const tampered = log.map((e, i) => (i === 1 ? { ...e, line: "sudo id" } : e));
    console.log(verify(tampered, log[2].hash));
  solutionNotes: |
    - Har yozuv o'zidan oldingi **saqlangan** xeshga tayanadi, shuning uchun birinchi nomuvofiqlik buzilgan o'rinni ko'rsatadi.
    - `head` tekshiruvi oxiridan kesishni va to'liq qayta yozishni ushlaydi, lekin faqat `head` hujumchi tegmaydigan joyda bo'lsa.
    - Bo'sh ro'yxatda `prev` GENESIS bo'lib qoladi, saqlangan head boshqa bo'lsa natija `truncated`.
    - Real tizimda imzolangan digest ishlatiladi; o'z sxemangizni kriptografiya o'rniga ishlatmang.
  checklist:
    - "o'zgartirilgan yozuv o'rni topiladi"
    - "o'chirilgan yozuv topiladi"
    - "kesish head bilan aniqlanadi"
    - "butun zanjir ok"
---

## Muammo

Incident tergovi uchinchi haftada. Yurist so'raydi: "Bu log o'zgartirilmaganini qanday isbotlaysiz?" Javob "serverda turibdi, hech kim tegmagandir" bo'lsa, dalil kuchsiz. Hujumchi admin huquqini olgan bo'lsa, o'sha serverdagi logni o'zgartira oladi yoki o'chira oladi.

Ikkinchi muammo teskari tomondan: tashkilot "nima bo'lsa ham o'chirmaymiz" deb hamma logni cheksiz saqlaydi. Unda login, IP, ba'zan pasport raqami bor. Bu endi himoya emas, xavf: 2-darsdagi maqsad va muddat talabiga ham zid bo'lishi mumkin.

## Asosiy g'oya

Butunlik uchta savolga bo'linadi:

| Savol | Mexanizm | Nimaga qarshi |
|---|---|---|
| O'zgarganmi? | Hash, hash zanjiri, imzo | Yashirin tahrir, o'chirish |
| O'chira olmaydimi? | WORM, boshqa akkaunt, huquqni ajratish | Izni yo'qotish |
| Kerakli muddat bormi? | Retention siyosati | Erta yo'qolish va ortiqcha saqlash |

Birinchisi aniqlash, ikkinchisi oldini olish. Ikkalasi kerak: aniqlash yo'qolgan yozuvni qaytarmaydi.

Asosiy qoida: **logni yaratuvchi tizim uni o'zgartira olmaydigan joyga tez yuborilsin.** Hujumchi serverni egallasa, faqat hali yuborilmagan qismni yo'qotadi (19-dars).

```mermaid
flowchart LR
  A[Server] --> B[Yig'uvchi, alohida akkaunt]
  B --> C[WORM ombor]
  B --> D[Digest: imzo yoki tashqi head]
  C --> E[Tekshiruv: zanjir va digest]
  D --> E
```

## Chuqurroq: zanjir, imzo va WORM

### Kimdan himoyalanyapmiz

Mexanizm tanlashdan oldin logga kim tega olishini sanang. To'rt toifa yetadi:

| Kim | Nima qila oladi | Asosiy to'siq |
|---|---|---|
| Manba serverni egallagan hujumchi | Hali yuborilmagan yozuvlarni o'zgartiradi, yig'ishni to'xtatadi | Tez yuborish, "jim manba" alerti |
| Log ombori admini yoki uning o'g'irlangan hisobi | Indeksni, faylni, muddatni o'zgartiradi | Huquqni ajratish, WORM, tashqi digest |
| Cloud akkaunt admini | Trail va bucket sozlamasini o'zgartiradi | Alohida akkaunt, tashkilot darajasidagi cheklov, alert |
| Xato qiluvchi xodim yoki skript | Noto'g'ri retention yoki tozalash ishga tushiradi | Sinov, tasdiq, governance rejimi |

Oxirgi qator ko'pincha unutiladi: log yo'qolishining odatiy sababi hujum emas, noto'g'ri sozlangan siklik o'chirish yoki to'lgan disk. Shuning uchun butunlik choralari xatoni ham ko'rsatishi kerak.

### Hash zanjiri

Har yozuv uchun `hash = H(tartib raqami, oldingi hash, yozuv)`. Bitta yozuvni o'zgartirsangiz, uning xeshi, keyin undan keyingilar ham mos kelmaydi. Nima isbotlaydi: kimdir xeshlarni qayta hisoblamasdan tahrir yoki o'chirish qilmaganini. Nima isbotlamaydi: kesilgan dum va to'liq qayta yozilgan zanjir ichki jihatdan butun ko'rinadi. Shuning uchun oxirgi xesh (head) vaqti-vaqti bilan boshqa joyda saqlanadi yoki imzolanadi.

Zanjir manbada noto'g'ri yozilgan ma'lumotni ham ushlamaydi: hujumchi ilovaga soxta qator yozdirsa, u zanjirga rostdek kiradi. Butunlik "yozilganidan beri o'zgarmagan" degani, "rost" degani emas.

### CloudTrail integrity validation

AWS CloudTrail bu g'oyani tayyor beradi. Yoqilganda har yetkazilgan log fayli xeshlanadi (SHA-256), har soatda o'sha soat fayllari ro'yxati va xeshlari bilan **digest fayli** yaratiladi va SHA-256 with RSA bilan imzolanadi. Har digest oldingisining imzosini ham saqlaydi, ya'ni zanjir. Kalit juftlari har region uchun alohida. Tekshirish:

```bash
aws cloudtrail validate-logs --trail-arn arn:aws:cloudtrail:us-east-1:111122223333:trail/avtopark \
  --start-time 2026-03-01T00:00:00Z --region us-east-1 --verbose
```

Ikki nozik joy. Birinchisi, integrity validation yoqilishi digestlarni yetkazadi, lekin tekshirishni o'zi bajarmaydi: tekshiruvni jadvalga qo'ying. Ikkinchisi, CLI faqat CloudTrail yetkazgan S3 joyidagi fayllarni tekshiradi; ko'chirilgan fayl uchun o'z tekshiruvchingiz kerak. AWS digest va log fayllarini ajratilgan papkada saqlashni va S3 MFA Delete'ni ham eslatadi.

### O'zgarmas saqlash: S3 Object Lock

Object Lock WORM (bir marta yozib, ko'p marta o'qish) modelida obyekt versiyasini o'chirish va ustidan yozishdan himoyalaydi. U faqat versiyalash yoqilgan bucket'da ishlaydi.

| Rejim | Kim chetlab o'ta oladi |
|---|---|
| Governance | `s3:BypassGovernanceRetention` ruxsati bor va so'rovda maxsus header bergan foydalanuvchi |
| Compliance | Hech kim, jumladan root ham; muddat qisqartirilmaydi |

**Legal hold** muddatsiz qulf: aniq olib tashlanmaguncha turadi va retention'dan mustaqil. Tergovga tushgan fayllarga qo'yiladi. E'tibor bering: qulf aniq versiyani himoyalaydi, o'sha nom bilan yangi versiya yoki delete marker qo'shilishi mumkin. Tekshiruvchi versiyalarni ham ko'rsin.

Compliance rejimini avval governance'da sinab ko'ring: xato muddatni qaytarib bo'lmaydi.

### Huquqlarni ajratish

WORM bo'lmasa ham eng arzon chora: log ombori boshqa akkaunt yoki boshqa adminlar qo'lida, ishlab chiqarish serverlari faqat yozadi, o'qish huquqi alohida, o'chirish huquqi deyarli hech kimda. Omborga kirishning o'zi loglansin, log to'xtatish yoki retention o'zgartirish amallari alert bersin. NIST SP 800-92 bunday choralarni alohida asbob emas, log boshqaruvi infratuzilmasi va jarayonining qismi sifatida rejalashtirish uchun umumiy doira beradi; hujjat 2006 yildagi.

### Saqlash muddati

Muddat har log turi uchun alohida yoziladi va uni uch narsa belgilaydi: tergov uchun qancha orqaga qarash kerak (hodisalar haftalar yoki oylar o'tib topiladi), tartibga soluvchi talablar va shaxsga doir ma'lumot. 2-darsda ko'rilganidek, O'RQ-547 muddatni maqsad bilan bog'laydi va maqsadga erishilganda yo'q qilishni talab qiladi, hamma tashkilot uchun yagona log saqlash muddati esa o'qilgan matnlarda yo'q. Davlat organlari va muhim axborot infratuzilmasi uchun zaxira nusxalarni kamida uch oy saqlash haqidagi norma zaxiraga tegishli, log muddati bilan aralashtirmang.

PCI DSS karta ma'lumoti muhiti uchun audit loglarni o'zgartirishdan himoyalash va ma'lum muddat saqlashni talab qiladi. Aniq raqamlarni amaldagi versiyadan va auditoringizdan oling: eslab qolingan raqam bilan siyosat yozmang.

Amaliy shakl: **issiq** qatlam (tez qidiruv, haftalar), **sovuq** qatlam (arzon, oylar), keyin **o'chirish**. Hisobi 21-darsda. O'chirish ham loglansin va hold qo'yilgan yozuvlarga tegmasin.

Muddatni jadval qilib yozing, har qatorda: log turi, maqsad, asos, issiq va jami kun, qulflash rejimi, o'chirish usuli, egasi. Asos ustuni bo'sh qolsa, muddat hali asoslanmagan.

### Shaxsiy maydonlarni kamaytirish

Uzoq saqlanadigan qatlamga hamma maydon kerak emas. Parol, token, karta va hujjat raqami umuman yozilmasin (16-dars). Qolgan identifikatorlarni kerak bo'lsa pseudonymization bilan almashtirish mumkin, lekin 2-darsda aytilganidek bu egasizlantirish emas. Qulflashdan oldin ma'lumotni tozalang: compliance rejimidagi ortiqcha maydonni muddat tugagunicha o'chirib bo'lmaydi.

### Tekshiruvni rejalashtirish

Butunlik mexanizmi hech kim tekshirmasa dekoratsiya. Kunlik yoki haftalik ish: digest va zanjirni tekshirish, natijani alohida joyga yozish, nomuvofiqlikni hodisa sifatida ochish. Yo'q yozuv ham signal: digest kelmay qolsa, "butunlik tekshiruvi to'xtadi" alerti bo'lsin. Yiliga kamida bir marta tiklash mashqi: sovuq qatlamdan yozuv topib, uni tekshirib, o'qib ko'ring (105-dars).

### Dalil sifatida log

Tergov uchun log kerak bo'lsa, texnik butunlikning o'zi yetmaydi: kim, qachon, qayerdan nusxa olgani ham yozilishi kerak. Amaliy tartib: asl yozuvlar o'z joyida qoladi, tahlil nusxada bajariladi, nusxa olingan paytdagi fayl xeshi qayd etiladi, keyin har uzatish (kimdan kimga, nima uchun) jurnalga kiradi. Vaqtlar UTC'da va manba soati farqi ko'rsatilgan bo'lsin (10-dars). Bu zanjir 95-darsda batafsil. Huquqiy kuchga ega bo'lishi uchun nima talab qilinishini esa yurist belgilaydi, bu dars texnik tomonni beradi.

Tahlilchi hisobotda ehtiyotkor tilda yozadi: "digest tekshiruvi shu oraliqdagi fayllar yetkazilgandan beri o'zgarmaganini ko'rsatdi" degan jumla to'g'ri; "log to'liq va rost" degan jumla esa isbotlanmagan.

### Namuna siyosat

Avtopark MChJ uchun boshlang'ich loyiha (raqamlar misol, asos har qator uchun alohida kelishiladi):

| Log turi | Issiq | Jami | Qulf | Izoh |
|---|---|---|---|---|
| Autentifikatsiya va admin amallari | 30 kun | 1 yil | governance | Kechikib topilgan kirishlarni tekshirish uchun |
| Cloud boshqaruv hodisalari | 30 kun | 1 yil | governance, alohida akkaunt | Digest tekshiruvi haftalik |
| Endpoint telemetriyasi | 14 kun | 90 kun | yo'q | Hajm katta, hodisaga oidi alohida ushlanadi |
| Ilova debug loglari | 7 kun | 14 kun | yo'q | Shaxsiy ma'lumot tushmasligi tekshiriladi |

Jadval kelishilgach, uni tizim sozlamasi bilan solishtiring: siyosatda bir yil yozilgan, omborda esa default 30 kunlik o'chirish turgan holat hodisa kuni ochiladi. Shuning uchun har chorakda bitta eski sanadan yozuv so'rab ko'ring va natijani qayd eting.

## Misol: zanjirni buzib ko'rish

> **Ta'lim maqsadida.** Log o'chirish va o'zgartirish bu yerda faqat himoyachi ko'radigan sintetik yozuvlar ustida ko'rsatilgan; ruxsatsiz bajarish Jinoyat kodeksining 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### O'zgartirish, o'chirish, kesish

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["ssh-bruteforce"] });
const lines = day.of("linux").slice(0, 200).map((e) => soc.logs.render(e));
const links = soc.logs.chain(lines);
const head = links[links.length - 1].hash;
const show = (name: string, l: typeof links, h?: string) => {
  const r = soc.logs.verifyChain(l, h ? { head: h } : {});
  console.log(name + ":", r.ok ? "ok" : `buzilgan, o'rin ${r.at} (${r.reason})`);
};
show("asl", links, head);
show("tahrir", links.map((l, i) => (i === 40 ? { ...l, record: l.record + " x" } : l)));
show("o'chirish", links.filter((_, i) => i !== 70));
show("kesish, head'siz", links.slice(0, 150));
show("kesish, head bilan", links.slice(0, 150), head);
```

```text
asl: ok
tahrir: buzilgan, o'rin 40 (yozuv o'zgartirilgan)
o'chirish: buzilgan, o'rin 70 (tartib raqami uzilgan (yozuv o'chirilgan yoki qo'shilgan))
kesish, head'siz: ok
kesish, head bilan: buzilgan, o'rin 149 (oxirgi xesh saqlangan head'ga mos emas)
```

Tahrir va o'chirish o'rni aniq. Kesilgan 50 yozuv head'siz tekshiruvdan o'tib ketadi: zanjirning o'zi yetarli emas.

### Qayta yozish va digest

```soc run
const lines = soc.day({ date: "2026-03-10", seed: 7 }).of("linux").slice(0, 100).map((e) => soc.logs.render(e));
const links = soc.logs.chain(lines);
const d = soc.logs.digest(links, "namuna-kalit");
const rewritten = soc.logs.chain(lines.filter((_, i) => i !== 5));
console.log("qayta yozilgan zanjir ichida:", soc.logs.verifyChain(rewritten).ok);
console.log("digest bilan:", JSON.stringify(soc.logs.verifyDigest(rewritten, d, "namuna-kalit")));
console.log("asl zanjir digest bilan:", soc.logs.verifyDigest(links, d, "namuna-kalit").ok);
```

```text
qayta yozilgan zanjir ichida: true
digest bilan: {"ok":false,"at":69,"reason":"uzunlik 70 emas, 69"}
asl zanjir digest bilan: true
```

Qayta hisoblangan zanjir ichki tekshiruvdan o'tadi, lekin imzolangan digest uni rad etadi. Model soddalashtirilgan: digest umumiy kalitli HMAC bilan imzolanadi, haqiqiy tizimlarda (CloudTrail) ochiq kalitli imzo ishlatiladi va imzo kaliti log yozuvchi serverda turmaydi.

### Mashq: tekshiruvchi

```soc run
type Entry = { line: string; hash: string };
const GENESIS = "0".repeat(64);
const link = (prev: string, line: string) => pt.hash.sha256(`${prev}\n${line}`);
const build = (lines: string[]): Entry[] => {
  let prev = GENESIS;
  return lines.map((line) => ({ line, hash: (prev = link(prev, line)) }));
};

function verify(entries: Entry[], head: string): string {
  // TODO: har yozuvni tekshiring
  return entries[entries.length - 1]?.hash === head ? "ok" : "truncated";
}

const log = build(["login a.karimov", "sudo systemctl restart nginx", "logout a.karimov"]);
const tampered = log.map((e, i) => (i === 1 ? { ...e, line: "sudo id" } : e));
console.log(verify(tampered, log[2].hash));
```

```soc test
check("o'zgartirilgan yozuv o'rni topiladi", () => verify(tampered, log[2].hash) === "broken:1");
check("o'chirilgan yozuv topiladi", () => verify([log[0], log[2]], log[2].hash) === "broken:1");
check("butun zanjir ok", () => verify(log, log[2].hash) === "ok");
check("oxiridan kesish aniqlanadi", () => verify(log.slice(0, 2), log[2].hash) === "truncated");
check("boshqa ma'lumotda ham birinchi o'rin", () => verify([{ line: "x", hash: "00" }, ...build(["y"])], "00") === "broken:0");
```

## Qachon qo'llamaslik kerak

**O'z kriptografiyangizni yaratmang.** Darsdagi zanjir o'quv modeli; real ombor va cloud tayyor imzo va qulf beradi.

**Butunlik yetkazishning o'rnini bosmaydi.** Yuborilmay yo'qolgan hodisa zanjirga kirmagan.

**Shoshib compliance rejimida qulflamang.** Muddat va ma'lumot tarkibi kelishilmaguncha governance'da turing.

**Hamma narsani uzoq saqlamang.** Ortiqcha saqlash shaxsiy ma'lumot xavfini va narxni oshiradi.

## Amalda nima qilish kerak

- Loglarni manbadan alohida akkaunt yoki serverga tez yuboring, ishlab chiqarish adminlariga o'chirish huquqi bermang.
- CloudTrail'da log file validation yoqing va `validate-logs` ni jadvalga qo'ying.
- Muhim bucket'da versiyalash va Object Lock'ni governance rejimida sinab, keyin siyosatni tasdiqlating.
- Digest yoki head'ni log ombordan tashqarida saqlang.
- Har log turi uchun muddat, asos, o'chirish usuli va egasini jadvalga yozing.
- Hodisa paytida tegishli yozuvlarga hold qo'ying (95-dars).

## Xulosa

- Zanjir tahrir va o'chirishni ko'rsatadi, kesish va qayta yozishni faqat tashqi head yoki imzo ushlaydi.
- CloudTrail SHA-256 va RSA imzoli soatlik digest beradi; tekshiruvni o'zingiz ishga tushirasiz.
- Object Lock governance chetlab o'tiladi, compliance o'tilmaydi.
- Butunlik yozuv rost ekanini isbotlamaydi.
- Muddat maqsad bilan asoslanadi: erta o'chirish ham, cheksiz saqlash ham xato.
