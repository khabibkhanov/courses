---
n: 105
slug: backup-va-tiklash
title: "Backup va tiklash: RPO, RTO, o'zgarmas nusxa va restore testi"
summary: "RPO, RTO va MTD ta'riflari, 3-2-1 qoidasi, oflayn va o'zgarmas nusxa, buzilishdan oldingi toza nusxani tanlash, tiklash vaqtini hisoblash va restore testi bilan isbotlash."
duration: 45
sources:
  - id: cisa-stopransomware
    note: "Oflayn, shifrlangan zaxira nusxalar, ularning mavjudligi va yaxlitligini muntazam sinash, golden image, tiklashda qayta yuqtirmaslik"
  - id: nist-800-34
    note: "SP 800-34 Rev. 1: MTD, RTO va RPO ta'riflari"
  - id: nist-800-184
    note: "Tiklashni rejalashtirish, playbook va mashq; toza nusxadan tiklash, tiklash ko'rsatkichlari"
  - id: nccoe-backup
    note: "NCCoE, Protecting Data from Ransomware and Other Data Loss Events (MSP qo'llanmasi): nusxani saqlash va sinash tavsiyalari, 3-2-1 qoidasi, oflayn nusxa"
quiz:
  - q: "Jamoa har kecha 02:00 da nusxa oladi va RPO 4 soat deb yozilgan. Nima noto'g'ri?"
    options:
      - "Hech narsa: tiklash 4 soatda tugasa, 4 soatlik RPO bajariladi"
      - "RPO tiklash vaqtini o'lchaydi, nusxa oralig'iga aloqasi yo'q"
      - "Yo'qotish 24 soatgacha yetadi, demak 4 soatlik RPO bajarilmayapti"
      - "RPO faqat ransomware'da hisoblanadi, disk nosozligida emas"
    answer: 2
    explain: "RPO ma'lumot qaysi nuqtagacha tiklanishi kerakligini belgilaydi. Nusxalar oralig'i 24 soat bo'lsa, keyingi nusxadan sal oldingi (01:59) hodisa deyarli bir kunlik ishni yo'qotadi. Tezroq nusxa yoki WAL arxivi kerak."
  - q: "Hujumchi muhitda 6 kundan beri bo'lgani aniqlandi, shifrlash bugun boshlandi. Qaysi nusxa nomzod?"
    options:
      - "Kechagi nusxa: shifrlashdan oldingi eng yangi holat"
      - "Buzilishdan oldin olingan nusxalarning tekshirilgan eng yangisi"
      - "Saqlanayotgan eng eski nusxa: u albatta toza bo'ladi"
      - "Kechagi nusxani tiklab, keyin antivirus skaneri bilan tozalab ishga tushirish"
    answer: 1
    explain: "Shifrlash kuni hujum boshlangan kun emas. Buzilishdan keyingi nusxada hujumchining qoldirgan narsasi bo'lishi mumkin. Eng eskisi esa keraksiz ko'p ma'lumot yo'qotadi."
  - q: "Nusxalar har kecha \"muvaffaqiyatli\" deb hisobot beradi. Bu nimani isbotlaydi?"
    options:
      - "Faqat nusxa olish ishi xatosiz tugagani, boshqa narsa emas"
      - "Shu nusxadan tizim RTO ichida tiklanib, so'rovlarga javob bera oladi"
      - "Nusxadagi fayllar orasida zararli dastur yo'q"
      - "Saqlangan nusxani keyin hech kim, hatto ma'mur ham o'zgartira olmaydi"
    answer: 0
    explain: "Faqat restore testi tiklanishni, hash solishtirish yaxlitlikni, vaqt o'lchovi RTO ni ko'rsatadi."
  - q: "Zaxira serveri domenga qo'shilgan va domain admin bilan boshqariladi. Asosiy xavf qaysi?"
    options:
      - "Domenga qo'shilgan server nusxani sekin oladi va RPO oynasiga sig'maydi"
      - "Domen siyosati zaxira agentlarini to'sib, ba'zi hostlar nusxasiz qoladi"
      - "Domen admin egallansa, tizim bilan birga nusxalar ham o'chiriladi"
      - "3-2-1 qoidasi zaxira serverini domenga qo'shishni to'g'ridan-to'g'ri taqiqlaydi"
    answer: 2
    explain: "Ransomware bosqichida nusxalar ataylab qidiriladi. Alohida identifikatsiya, o'zgarmas yoki oflayn nusxa shu umumiy nuqtani uzadi."
  - q: "Baza 2 TB, o'lchangan tiklash tezligi 100 MB/s, RTO 4 soat. Xulosa?"
    options:
      - "RTO bajariladi: 100 MB/s da 2 TB taxminan 33 daqiqada ko'chadi"
      - "Nusxalashning o'zi 5.5 soatdan oshadi, demak 4 soatlik RTO bajarilmaydi"
      - "RTO nusxalashni qamramaydi, u tizim ishga tushgach sanaladi"
      - "Tezlik muhim emas: o'zgarmas nusxa tiklashni tezlashtiradi"
    answer: 1
    explain: "2 000 000 MB / 100 MB/s = 20 000 s, ya'ni 5.6 soat atrofida, tayyorgarlik va tekshiruvsiz. Yo tezlik va parallellik oshiriladi, yo issiq replika, yo RTO qayta kelishiladi."
  - q: "Hodisa paytida toza nusxadan tiklangan server yana shifrlandi. Eng ehtimolli kamchilik qaysi?"
    options:
      - "Nusxa hajmi katta bo'lgani uchun tiklash uzoq davom etgan"
      - "RPO juda kichik tanlanib, nusxaga shifrlangan fayl tushgan"
      - "Nusxa hash tekshiruvidan o'tgan, lekin disk nosozligi qaytalangan"
      - "Kirish yo'li va akkauntlar yopilmasdan o'sha tarmoqqa ulangan"
    answer: 3
    explain: "Tiklash eradication o'rnini bosmaydi (87-dars). Toza tizim alohida segmentda ko'tariladi va ildiz sabab yopilgandan keyin ulanadi."
task:
  title: "Qaysi nusxadan tiklaymiz"
  prompt: |
    `pickBackup(list, compromisedAt, incidentAt)` funksiyasini yozing. Har nusxa: `at` (ISO vaqt), `verified` (restore testi yoki hash tekshiruvidan o'tgan), `immutable`.

    1. Nomzod faqat `verified` va `immutable` bo'lgan hamda `compromisedAt` dan **oldin** olingan nusxa.
    2. Nomzodlarning eng yangisini tanlang.
    3. Natija: `{ at, lossHours }`, `lossHours` - `incidentAt` va nusxa vaqti orasidagi soat. Nomzod bo'lmasa `null`.
  lang: ts
  starter: |
    type Backup = { at: string; verified: boolean; immutable: boolean };

    function pickBackup(list: Backup[], compromisedAt: string, incidentAt: string): { at: string; lossHours: number } | null {
      // TODO: hozir eng oxirgi elementni tekshirmasdan oladi
      const b = list[list.length - 1];
      return b ? { at: b.at, lossHours: 0 } : null;
    }

    console.log(pickBackup([
      { at: "2026-03-01T21:00:00Z", verified: true, immutable: true },
      { at: "2026-03-02T21:00:00Z", verified: true, immutable: true },
      { at: "2026-03-03T21:00:00Z", verified: false, immutable: false },
    ], "2026-03-02T14:00:00Z", "2026-03-04T01:00:00Z"));
  solution: |
    type Backup = { at: string; verified: boolean; immutable: boolean };

    function pickBackup(list: Backup[], compromisedAt: string, incidentAt: string): { at: string; lossHours: number } | null {
      const best = list
        .filter((b) => b.verified && b.immutable && Date.parse(b.at) < Date.parse(compromisedAt))
        .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))[0];
      if (!best) return null;
      return { at: best.at, lossHours: (Date.parse(incidentAt) - Date.parse(best.at)) / 3600000 };
    }

    console.log(pickBackup([
      { at: "2026-03-01T21:00:00Z", verified: true, immutable: true },
      { at: "2026-03-02T21:00:00Z", verified: true, immutable: true },
      { at: "2026-03-03T21:00:00Z", verified: false, immutable: false },
    ], "2026-03-02T14:00:00Z", "2026-03-04T01:00:00Z"));
  solutionNotes: |
    - Chegara `incidentAt` emas, `compromisedAt`: shifrlash buzilishdan kunlar keyin boshlanishi mumkin.
    - Tekshirilmagan yoki o'zgartirilishi mumkin bo'lgan nusxa nomzod emas, eng yangi bo'lsa ham.
    - `lossHours` hodisa vaqtigacha hisoblanadi: biznes aynan shu oraliqdagi yozuvlarni qayta kiritadi.
    - `null` ham natija: uni rahbariyatga darhol aytish kerak.
  checklist:
    - "Buzilish vaqtidan oldingi nusxa tanlanadi"
    - "Tekshirilmagan va o'zgaruvchan nusxalar chiqariladi"
    - "Yo'qotish hodisa vaqtidan hisoblanadi"
    - "Nomzod yo'q holati qaytariladi"
---

## Muammo

Chorshanba kechasi 01:00 da `fs01` dagi fayllar ochilmay qoladi. IT administratori xotirjam: "Har kecha nusxa olamiz". Keyin ketma-ket uch narsa ma'lum bo'ladi. Zaxira serveri domen akkaunti bilan boshqarilgan va undagi nusxalar ham o'chirilgan. Bulutdagi nusxa bor, lekin uni oxirgi marta hech kim tiklab ko'rmagan. Tiklash tezligi o'lchanmagan, rahbar esa "ertalab soat 9 ga ishlaydimi?" deb so'raydi.

Uch savolning javobi hodisadan oldin yozilgan bo'lishi kerak: qancha ma'lumot yo'qotishga rozimiz, qancha vaqtda qaytishimiz shart va buni bajara olishimizga dalil bormi. SOC uchun bu chetdagi mavzu emas: containment qarori, tiklash tartibi va "toza nusxa qaysi" savoli aynan hodisa tergoviga bog'liq.

## Asosiy g'oya

### Uch chegara

NIST SP 800-34 Rev. 1 uchta vaqtni ajratadi:

| Atama | Savol | Kim belgilaydi |
|---|---|---|
| MTD (Maximum Tolerable Downtime) | Jarayon jami qancha to'xtab tura oladi? | tizim egasi va rahbariyat |
| RTO (Recovery Time Objective) | Tizim resursi qancha vaqt ishlamasa, boshqalarga va MTD ga yo'l qo'yib bo'lmas ta'sir boshlanadi? | MTD dan kelib chiqib |
| RPO (Recovery Point Objective) | Uzilishdan oldingi qaysi vaqt nuqtasigacha ma'lumot tiklanishi kerak? | ma'lumot egasi |

RTO orqaga emas, oldinga qaraydi: hodisadan keyin qancha vaqtda ishga tushamiz. RPO orqaga qaraydi: oxirgi nusxadan hodisagacha bo'lgan yozuvlar qancha. Ikkalasi mustaqil. Avtopark dispetcherligi 2 soatlik to'xtashga chidamasligi, arxiv hisobotlari esa bir hafta kutishi mumkin. Shuning uchun bitta "kompaniya RTO si" emas, har xizmat uchun alohida qiymat yoziladi.

### 3-2-1 va o'zgarmas nusxa

Keng tarqalgan 3-2-1 qoidasi (NCCoE qo'llanmasi ham uni keltiradi): faylning **3** nusxasi (asl va ikki zaxira), **2** xil saqlash vositasida, **1** tasi boshqa joyda. Qoida yong'in va disk nosozligi davridan qolgan. Ransomware uchun unga yana ikki shart qo'shiladi:

- **Oflayn yoki o'zgarmas nusxa.** CISA #StopRansomware qo'llanmasi muhim ma'lumotning oflayn, shifrlangan nusxasini saqlashni aytadi, chunki ko'p ransomware avval yetib boradigan nusxalarni o'chirishga yoki shifrlashga urinadi. O'zgarmas saqlash (Object Lock, WORM, 20-dars) shu maqsadga xizmat qiladi: muddat tugamaguncha nusxani ma'mur ham o'chira olmasligi kerak.
- **Alohida identifikatsiya.** Zaxira tizimi ishlab turgan domen akkaunti bilan boshqarilsa, bitta egallangan akkaunt hammasini yo'q qiladi.

O'zgarmas nusxa toza nusxa degani emas. U yozilgan paytdagi holatni saqlaydi, shu jumladan hujumchi o'sha paytgacha qilgan o'zgarishlarni ham.

### Nimani nusxalash kerak

Faqat ma'lumot yetmaydi. #StopRansomware muhim tizimlar uchun oldindan sozlangan **golden image** va infratuzilmani kod sifatida saqlashni tavsiya qiladi. NCCoE parollar, sertifikatlar va shifrlash kalitlarini alohida, oflayn saqlashni eslatadi: kaliti o'sha shifrlangan serverda qolgan shifrlangan nusxa foydasiz. Tiklash tartibi ham hujjat: avval identifikatsiya va DNS, keyin baza, keyin ilova.

## Chuqurroq: toza nusxa va tiklash vaqti

### Qaysi nusxa toza

Hodisada uch vaqtni ajrating: birinchi buzilish belgisi, hujum oshkor bo'lgan payt (shifrlash), bugun. Nusxa tanlashda chegara birinchisi. U tergovdan chiqadi (102-darsdagi timeline) va tergov davom etar ekan, orqaga surilishi mumkin. Shuning uchun qisqa saqlash muddati xavfli: faqat oxirgi 7 kun saqlansa va hujumchi 10 kundan beri ichkarida bo'lsa, toza nusxa qolmaydi.

Buzilishdan keyingi yozuvlar yo'qolishi shart emas: baza uchun eski toza nusxadan tiklab, keyingi tranzaksiyalarni tekshirib qayta qo'llash mumkin (PostgreSQL'da WAL arxivi). Bu alohida ish va alohida vaqt.

### Tiklash vaqti

Sodda model:

```text
tiklash vaqti = tayyorgarlik + hajm / (tezlik x parallel oqim) + tekshiruv
```

Tayyorgarlik: qaror, toza muhit ko'tarish, akkaunt va kalitlarni olish. Tekshiruv: yaxlitlik, ilova ishlashi, ma'lumot egasining tasdig'i. Nusxalash tezligi qog'ozdagi tarmoq tezligi emas, o'z restore testingizda o'lchangan qiymat. NIST SP 800-184 tiklashni faqat texnik amal emas, odamlar, jarayonlar va texnologiya birikmasi deb ko'radi: rejalashtirish, playbook, mashq va yaxshilash. Tiklash qarorlari containment bilan bog'liq (86 va 87-darslar).

### Restore testi darajalari

| Daraja | Nima qilinadi | Nimani isbotlaydi |
|---|---|---|
| Ish holati | nusxa olish xatosiz tugadi | ish ishga tushgan, xolos |
| Fayl testi | tasodifiy fayllar tiklanib hash solishtiriladi | nusxa o'qiladi va buzilmagan |
| Tizim testi | xizmat alohida muhitda ko'tariladi va so'rovga javob beradi | tiklash tartibi va bog'liqliklar to'g'ri |
| Mashq | jamoa hodisa sharoitida vaqt bilan tiklaydi | RTO haqiqiyligi, odamlar va kontaktlar |

### Zaxira tizimining o'zi nishon

Zaxira serveri, uning konsoli va saqlash joyi eng muhim aktivlar ro'yxatiga kiradi: u yerda hamma ma'lumotning nusxasi va uni o'chirish huquqi bor. Uni himoya qilish oddiy server himoyasidan qattiqroq bo'ladi (kurs tavsiyasi):

- konsolga kirish faqat alohida akkaunt va MFA bilan, boshqaruv tarmog'idan;
- o'chirish va saqlash muddatini qisqartirish huquqi kundalik ishdan ajratilgan;
- zaxira agenti ulanadigan port va akkauntlar ro'yxati aniq;
- zaxira tizimining o'z loglari markazga, o'zi o'zgartira olmaydigan joyga ketadi.

SOC uchun shu yerdan bir nechta kuzatiladigan hodisa chiqadi: saqlash siyosati o'zgardi, nusxalar ommaviy o'chirildi, ish o'chirib qo'yildi, hajm keskin kamaydi yoki keskin o'sdi. Oxirgisi shifrlanish belgisi bo'lishi mumkin, chunki shifrlangan ma'lumot siqilmaydi va farq nusxasi kattalashadi. Bu signal emas, tekshirish uchun savol: katta import yoki ko'chirish ham xuddi shunday ko'rinadi.

### Tiklash tartibi va qaytish qarori

Tiklash rejasi xizmatlar ro'yxati emas, bog'liqlik grafi. Ilova bazasiz, baza nom xizmatisiz, hammasi identifikatsiyasiz ishlamaydi. Reja uch narsani yozadi: tartib, har bosqichning tekshiruv mezoni va keyingisiga o'tish qarorini kim beradi. Mezon o'lchanadigan bo'lsin: "baza ishlayapti" emas, "oxirgi buyurtma raqami egasi aytgan qiymatga mos va ilova sinov so'rovini bajaradi".

Toza muhit ham shart. Tiklangan server eski, buzilgan tarmoqqa ulanib, o'g'irlangan parol bilan kutib olinsa, hodisa takrorlanadi. Shuning uchun ulashdan oldin: kirish yo'li yopilgan, parollar va kalitlar almashtirilgan, qo'shilgan monitoring yoqilgan. Nusxadagi persistence ham qaytib kelishi mumkin, shu sababli tiklangan hostni avval izolyatsiyada tekshiring.

## Misol: Avtopark nusxalari

Avval hozirgi holatni 3-2-1 bo'yicha tekshiramiz.

```soc run
const now = "2026-03-04";
const copies = [
  { name: "fs01 asl", media: "disk", offsite: false, immutable: false },
  { name: "nas (domenda)", media: "disk", offsite: false, immutable: false },
  { name: "bulut bucket", media: "object", offsite: true, immutable: false, lastRestoreTest: "2025-09-10" },
];
for (const p of soc.program.check321(copies, now).problems) console.log("-", p);
const fixed = copies.map((c) => c.name === "bulut bucket" ? { ...c, immutable: true, lastRestoreTest: "2026-02-20" } : c);
console.log("tuzatilgandan keyin ok:", soc.program.check321(fixed, now).ok);
```

```text
- o'zgarmas yoki oflayn nusxa yo'q: ransomware hammasiga yetishi mumkin
- oxirgi 90 kunda restore testi o'tmagan
tuzatilgandan keyin ok: true
```

Uch nusxa, ikki tashuvchi va tashqi joy bor edi: 3-2-1 bajarilgan ko'rinardi. Kamchilik qo'shimcha ikki shartda. Endi tiklash nuqtasi. Faraz: bulutga har kuni 21:00 da nusxa ketadi, shifrlash 03-04 01:00 da sezildi, tergov esa birinchi buzilish belgisini 03-02 14:00 da topdi.

```soc run
const backups = [
  { at: "2026-03-01T21:00:00Z", immutable: true },
  { at: "2026-03-02T21:00:00Z", immutable: true },
  { at: "2026-03-03T21:00:00Z", immutable: true },
];
const incidentAt = "2026-03-04T01:00:00Z";
console.log("shoshib (shifrlash vaqti chegara):", soc.program.restorePoint(backups, { incidentAt, rpoHours: 24 }));
console.log("tergov bilan:", soc.program.restorePoint(backups, { incidentAt, compromisedAt: "2026-03-02T14:00:00Z", rpoHours: 24 }));
```

```text
shoshib (shifrlash vaqti chegara): {
  "backup": "2026-03-03T21:00:00Z",
  "lossHours": 4,
  "meetsRpo": true
}
tergov bilan: {
  "backup": "2026-03-01T21:00:00Z",
  "lossHours": 52,
  "meetsRpo": false
}
```

Birinchi javob yaxshi ko'rinadi (4 soat yo'qotish), lekin o'sha nusxa buzilishdan keyin olingan. Ikkinchisi 52 soat yo'qotadi va RPO bajarilmaydi. Bu raqamni rahbariyatga yashirmasdan aytish kerak: qaror qoldi, ikki kunlik yozuvni boshqa manbalardan tiklash yoki tekshirilgan qismini qo'shib olish.

Vaqtni hisoblaymiz: 1.8 TB, o'lchangan tezlik 120 MB/s, RTO 6 soat.

```soc run
const base = { sizeGB: 1800, mbPerSec: 120, prepHours: 1.5, verifyHours: 2, rtoHours: 6 };
console.log("bitta oqim:", soc.program.restoreTime(base));
console.log("3 parallel oqim:", soc.program.restoreTime({ ...base, parallel: 3 }));
```

```text
bitta oqim: {
  "copyHours": 4.167,
  "hours": 7.667,
  "meetsRto": false
}
3 parallel oqim: {
  "copyHours": 1.389,
  "hours": 4.889,
  "meetsRto": true
}
```

Bitta oqimda RTO bajarilmaydi. Uch oqim hisobda yetadi, lekin bu faraz: manba, tarmoq va disk uch barobar tezlikni berishi testda o'lchanmaguncha rejaga yozilmaydi.

Oxirgisi: tiklangan narsa aslidagidek ekanini isbotlash. Nusxa olinganda har blok uchun hash yoziladi (manifest), tiklangandan keyin solishtiriladi.

```soc run
const original = soc.forensics.sampleDisk(11, 8, 512);
const manifest = soc.forensics.acquire(original, 512);
const restored = original.slice();
restored[1600] ^= 0xff; // tiklashda bitta bayt buzildi
const good = soc.forensics.verifyImage(original.slice(), manifest);
const bad = soc.forensics.verifyImage(restored, manifest);
console.log("toza tiklash:", good.match, good.intact + "/" + good.total);
console.log("buzilgan tiklash:", bad.match, bad.intact + "/" + bad.total, "buzilgan bloklar:", bad.bad.join(","));
```

```text
toza tiklash: true 8/8
buzilgan tiklash: false 7/8 buzilgan bloklar: 3
```

Hash moslik faqat nusxa olingan paytdagi holatga sodiqlikni ko'rsatadi. Manba o'sha paytda allaqachon buzilgan bo'lsa, hash buni bilmaydi. Manifestning o'zi nusxadan alohida va o'zgarmas joyda turishi kerak.

### Mashq: qaysi nusxadan tiklaymiz

```soc run
type Backup = { at: string; verified: boolean; immutable: boolean };

function pickBackup(list: Backup[], compromisedAt: string, incidentAt: string): { at: string; lossHours: number } | null {
  // TODO: hozir eng oxirgi elementni tekshirmasdan oladi
  const b = list[list.length - 1];
  return b ? { at: b.at, lossHours: 0 } : null;
}

console.log(pickBackup([
  { at: "2026-03-01T21:00:00Z", verified: true, immutable: true },
  { at: "2026-03-02T21:00:00Z", verified: true, immutable: true },
  { at: "2026-03-03T21:00:00Z", verified: false, immutable: false },
], "2026-03-02T14:00:00Z", "2026-03-04T01:00:00Z"));
```

```soc test
const v = (at, verified = true, immutable = true) => ({ at, verified, immutable });
const list = [v("2026-04-10T02:00:00Z"), v("2026-04-12T02:00:00Z"), v("2026-04-11T02:00:00Z"), v("2026-04-13T02:00:00Z")];
check("buzilishdan oldingi eng yangi", () => pickBackup(list, "2026-04-12T01:00:00Z", "2026-04-13T02:00:00Z")?.at === "2026-04-11T02:00:00Z");
check("yo'qotish soati", () => pickBackup(list, "2026-04-12T01:00:00Z", "2026-04-13T02:00:00Z")?.lossHours === 48);
check("tekshirilmagan nusxa olinmaydi", () => pickBackup([v("2026-04-10T02:00:00Z"), v("2026-04-11T02:00:00Z", false)], "2026-04-12T00:00:00Z", "2026-04-12T02:00:00Z")?.at === "2026-04-10T02:00:00Z");
check("o'zgaruvchan nusxa olinmaydi", () => pickBackup([v("2026-04-11T02:00:00Z", true, false)], "2026-04-12T00:00:00Z", "2026-04-12T02:00:00Z") === null);
check("chegaradagi nusxa olinmaydi", () => pickBackup([v("2026-04-11T02:00:00Z")], "2026-04-11T02:00:00Z", "2026-04-12T02:00:00Z") === null);
```

### Natijani rahbariyatga aytish

Hisob chiqqanda rahbar texnik tafsilot emas, qaror so'raydi. Javobni uch raqam bilan bering: qaytish vaqti (bitta oqim yoki parallel), yo'qoladigan ma'lumot davri va bu raqamlar qaysi farazga tayanadi. Masalan: "tergov bo'yicha toza nusxa 1-mart kechasi olingan, ikki kundan ortiq yozuv yo'qoladi, uni buyurtma ilovasi va bank ko'chirmasidan qisman qayta yig'ish mumkin; bunga alohida odam va vaqt kerak". Variantlar va ularning xavfi aytiladi, tanlov xizmat egasida qoladi.

Raqam va'da emas. Buzilish vaqti tergov davomida o'zgarsa, nusxa tanlovi ham o'zgaradi, shuning uchun har yangilanishda "hozircha" deb va qachon qayta aytishingizni yozing (88-darsdagi aloqa tartibi).

## Qachon qo'llamaslik kerak

**Replika zaxira emas.** Replika o'chirish va shifrlashni ham sinxron ko'chiradi. U RTO uchun yaxshi, o'tmishga qaytish uchun yaramaydi. Snapshot ham o'sha platforma va akkauntda tursa, umumiy nuqta saqlanib qoladi.

**Hammasiga bir xil muddat va tezlik qo'ymang.** Har tizimga 15 daqiqalik RPO qimmat va ko'pincha keraksiz. Qayta yaratiladigan ma'lumot (kesh, hisobot) uchun nusxa umuman shart bo'lmasligi mumkin, buni esa yozib qo'yish kerak.

**Zaxirani ortiqcha saqlamang.** Nusxada shaxsga doir ma'lumot bor: unga kirish, shifrlash, muddat va o'chirish ham asl bazadagidek boshqariladi (2-dars). O'zgarmas saqlash muddati o'chirish majburiyati bilan ziddiyatga tushmasin, muddatni tanlashda yurist bilan kelishing.

**Tiklashga shoshmang.** Shifrlangan serverni darhol ustidan yozsangiz dalil yo'qoladi (95 va 96-darslar). Avval nima saqlanishini hal qiling.

**Nusxa bor deb containment'ni kechiktirmang.** Zaxira ma'lumotni qaytaradi, o'g'irlangan ma'lumotni qaytarmaydi.

### Ko'p uchraydigan xatolar

| Xato | Nega zararli | O'rniga |
|---|---|---|
| Faqat muvaffaqiyat xabariga ishonish | ish tugadi, lekin fayl o'qilmasligi yoki kerakli baza kirmagan bo'lishi mumkin | tiklab, ilova javobini tekshiring |
| Zaxira akkaunti va kalitini o'sha tizimda saqlash | shifrlash bilan kalit ham yo'qoladi | oflayn, alohida nusxa |
| Saqlash muddatini hujumchining ichkarida turish vaqtidan qisqa qo'yish | toza nusxa qolmaydi | bir necha haftalik va oylik nuqtalar |
| Tiklash vaqtini tarmoq tezligidan hisoblash | haqiqiy tezlik ko'pincha past | o'lchangan qiymatni yozing |
| Hodisada birinchi nomzod nusxani ulash | persistence ham qaytadi | alohida muhitda tekshirib ulang |

## Amalda nima qilish kerak

- har muhim xizmat uchun egasi imzolagan RTO, RPO va MTD;
- kamida bitta oflayn yoki o'zgarmas nusxa, zaxira tizimi uchun alohida akkaunt va MFA;
- zaxira o'chirilishi, saqlash siyosati o'zgarishi va ish to'xtashiga alert: bu ransomware oldidan keladigan signal bo'lishi mumkin;
- chorakda bitta tizim testi, yiliga bitta vaqt bilan mashq; o'lchangan tezlik rejaga yoziladi;
- tiklash tartibi, kalit va kontaktlar oflayn nusxada;
- hodisada: buzilish vaqtini tergov beradi, nomzod nusxa alohida muhitda tekshiriladi, keyin ulanadi.

## Xulosa

- RPO yo'qotiladigan ma'lumot davri, RTO ishga qaytish vaqti; ikkalasi xizmatga qarab alohida.
- 3-2-1 asos, ransomware uchun unga oflayn yoki o'zgarmas nusxa va alohida identifikatsiya qo'shiladi.
- Toza nusxa chegarasi shifrlash vaqti emas, birinchi buzilish belgisi.
- Tiklash vaqti o'lchangan tezlikdan hisoblanadi, tayyorgarlik va tekshiruv bilan.
- Sinalmagan nusxa taxmin: restore testi va hash solishtirish uni dalilga aylantiradi.
