---
n: 87
slug: eradication-recovery
title: "Eradication va recovery: ildiz sabab, qayta tiklash va kuzatuv"
summary: "Containment'dan keyin: ildiz sabab va barcha persistence yo'llarini topib yo'q qilish, parol va sirlarni yangilash, toza zaxira nusxani tanlash, bog'liqlik tartibida tiklash, qaytish mezoni va kuchaytirilgan kuzatuv. Laboratoriyada persistence ro'yxati, playbook tartibi, tiklash jadvali va tiklash nuqtasi hisoblanadi."
duration: 50
sources:
  - id: nist-61r3
    note: "RS.MI-02 (eradication), RS.AN-03 (ildiz sabab), RS.MA-05 va RC.RP (tiklash mezoni, nusxa va tiklangan aktivni tekshirish, yakunlash), N2 (tiklash amallari)"
  - id: nist-800-184
    note: "Tiklashni boshlash va yakunlash mezonlari, bog'liqlik xaritasi, identity bog'liqliklari va erta tiklash xavfi"
  - id: cisa-playbooks
    note: "Eradication oldidan shartlar, eradication va recovery amallari, qayta kirishni kuzatish"
quiz:
  - q: "Eradication boshlashdan oldin CISA playbook'i nimani talab qiladi?"
    options:
      - "Ta'sirlangan barcha serverlarni o'chirib, hujumchi faoliyatini to'liq to'xtatib qo'yishni"
      - "Kirish vositalari hisobga olingan, faoliyat cheklangan va dalil yig'ilgan bo'lishini"
      - "Eradication rejasi rahbar va huquqshunos imzosi bilan tasdiqlanib, jamoaga e'lon qilinishini"
      - "Buzilgan hostlardagi loglarni tozalab, kuzatuvni toza holatdan boshlashni"
    answer: 1
    explain: "Chala tozalash hujumchiga 'toza' joylarga qaytish imkonini beradi. Dalil yo'q qilinsa, sabab aniqlanmay qoladi."
  - q: "`app01` da topilgan cron faylini o'chirdingiz. Nega bu yetarli emas?"
    options:
      - "Cron faqat Windows mexanizmi, Linux persistence boshqa joyda"
      - "O'chirilgan cron fayli host qayta yuklanganda diskdan o'zi tiklanadi"
      - "Cron fayli zararsiz: uni yaratgan process to'xtasa, masala hal"
      - "SSH kaliti, systemd unit, kirish yo'li qolgan bo'lishi mumkin"
    answer: 3
    explain: "Bitta artefakt butun persistence emas. CISA hujumchilar ko'pincha bir nechta mexanizm ishlatishini eslatadi; ildiz sabab yopilmasa hodisa takrorlanadi."
  - q: "Eng so'nggi zaxira nusxa olindi, lekin buzilish belgisi undan oldingi kunda. Nima qilasiz?"
    options:
      - "Buzilishdan oldingi tekshirilgan nusxani olib, yo'qotishni aytasiz"
      - "Eng yangisini tiklab, undagi zararli fayllarni keyin antivirus bilan tozalab chiqasiz"
      - "Eng yangisini tekshirmasdan tiklab, muammo qaytsa eskisiga o'tib, vaqtni tejaysiz"
      - "Toza nusxa borligi aniq bo'lmagani uchun tiklashni butunlay bekor qilasiz"
    answer: 0
    explain: "`RC.RP-03` tiklash aktivlarini ishlatishdan oldin tekshirishni talab qiladi. Buzilgan nusxa hujumchini qaytaradi."
  - q: "Qaysi holatda tiklash erta boshlangan hisoblanadi?"
    options:
      - "Nusxa tekshirilgan, lekin egasi vaqtni tanlamagan"
      - "Mezonlar bajarilgan, kuchaytirilgan kuzatuv davom etyapti"
      - "Kirish yo'li aniqlanmagan va buzg'unchi faoliyati izi hali o'rganilyapti"
      - "Egasi tasdiqlagan, lekin cheklangan funksiya bilan qaytarish"
    answer: 2
    explain: "800-184 tergov hujumchi izini tushunmasdan tiklash uni ogohlantirib, taktikasini o'zgartirishi mumkinligini aytadi."
  - q: "Tiklash jadvalida `app01` RTO'dan kechikdi. Eng foydali javob?"
    options:
      - "RTO qiymatini model natijasiga moslab kattalashtirib, kechikishni hisobotdan olib tashlash"
      - "db01 va dc01 ni kutmasdan app01 ni birinchi tiklab, bog'liqliklarni keyin ulash"
      - "Tiklangan tizimlarni tekshirish va kuchaytirilgan kuzatuvni bekor qilib, vaqtni tejash"
      - "Egasiga oldindan aytib, muvaqqat yechim kabi variantlarni muhokama qilish"
    answer: 3
    explain: "RTO biznes kutgan qiymat. Model buzilishni oldindan ko'rsatadi; yashirish va bog'liqlikni buzish yangi nosozlik beradi."
  - q: "Tiklangan tizimda eng muhim tekshiruv qaysi?"
    options:
      - "Server yoqilgani, barcha servislar ishga tushgani va monitoring yashil ekani"
      - "Ildiz sabab va buzilish belgilari yo'qligi tekshirilgani, egasi tasdig'i"
      - "Tiklangan ma'lumot hajmi oldingi kundagi disk hajmiga mos kelishi"
      - "Dastur versiyasi hodisadan oldingisi bilan aynan bir xil bo'lishi"
    answer: 1
    explain: "`RC.RP-05` tiklangan aktivni ishlab chiqarishga qo'yishdan oldin buzilish belgilariga tekshirish va ildiz sababni tuzatishni talab qiladi."
task:
  title: "Tiklash nuqtasini tanlash"
  prompt: |
    `restorePoint(backups, evidence, now)` funksiyasini yozing. `backups` - `{ at, verified }` ro'yxati (tartibsiz bo'lishi mumkin), `evidence` - buzilish izlari vaqtlari, `now` - hozirgi vaqt.

    1. Buzilish boshlanishi - `evidence` ichidagi **eng erta** vaqt. Ro'yxat bo'sh bo'lsa natija `null`.
    2. Faqat `verified` va boshlanishdan **qat'iy oldin** olingan nusxalar yaroqli.
    3. Ulardan eng yangisini qaytaring: `{ at, lossHours }`, `lossHours` - `now` dan nusxagacha soat.
    4. Yaroqlisi bo'lmasa `null`.

    Vaqt uchun `soc.time.parse(iso)` (soniya).
  lang: ts
  starter: |
    type Backup = { at: string; verified: boolean };

    function restorePoint(backups: Backup[], evidence: string[], now: string): { at: string; lossHours: number } | null {
      // TODO: tekshirilgan nusxa va eng erta iz
      const last = backups[backups.length - 1];
      return { at: last.at, lossHours: (soc.time.parse(now) - soc.time.parse(last.at)) / 3600 };
    }

    const backups = [
      { at: "2026-03-08T21:00:00Z", verified: true },
      { at: "2026-03-09T21:00:00Z", verified: true },
      { at: "2026-03-10T21:00:00Z", verified: false },
    ];
    console.log(restorePoint(backups, ["2026-03-10T01:00:00Z"], "2026-03-11T09:00:00Z"));
  solution: |
    type Backup = { at: string; verified: boolean };

    function restorePoint(backups: Backup[], evidence: string[], now: string): { at: string; lossHours: number } | null {
      if (!evidence.length) return null;
      const sec = soc.time.parse;
      const first = Math.min(...evidence.map((t) => sec(t)));
      const best = backups.filter((b) => b.verified && sec(b.at) < first).sort((a, b) => sec(b.at) - sec(a.at))[0];
      return best ? { at: best.at, lossHours: (sec(now) - sec(best.at)) / 3600 } : null;
    }

    const backups = [
      { at: "2026-03-08T21:00:00Z", verified: true },
      { at: "2026-03-09T21:00:00Z", verified: true },
      { at: "2026-03-10T21:00:00Z", verified: false },
    ];
    console.log(restorePoint(backups, ["2026-03-10T01:00:00Z"], "2026-03-11T09:00:00Z"));
  solutionNotes: |
    - Eng erta iz hisobga olinadi: yangi, ertaroq dalil topilsa nuqta orqaga suriladi.
    - Filtr avval, saralash keyin: tartibsiz ro'yxatda "oxirgi element" hech narsani bildirmaydi.
    - `verified` butunlik tekshiruvi, "zararsiz" degani emas: buzilish boshlanishi noto'g'ri baholangan bo'lsa, tekshirilgan nusxa ham buzilgan bo'lishi mumkin.
  checklist:
    - "eng erta iz asos"
    - "tekshirilmagan nusxa tanlanmaydi"
    - "iz vaqtidan qat'iy oldingi nusxa"
    - "yaroqli nusxa yoki iz bo'lmasa null"
---

## Muammo

Payshanba tongida jamoa `app01` dan shubhali cron faylini o'chirdi, xizmatni qayta ishga tushirdi va hodisani yopdi. Uch kundan keyin o'sha hostda yana noma'lum process chiqdi. Cron o'chirilgan, lekin SSH authorized_keys fayliga qo'shilgan kalit va yangi systemd unit joyida turibdi, ularning qanday paydo bo'lgani esa aniqlanmagan. Faylni o'chirish "tozalash" emas: hujumchi kira olgan yo'l yopilmaguncha qolgan hamma ish vaqtinchalik.

Ikkinchi xavf teskarisi. Shoshib tiklagan jamoa kechagi zaxira nusxani qaytaradi, unda esa hujumchi allaqachon bor edi.

## Asosiy g'oya

### Eradication

800-61r3 `RS.MI-02` eradication'ni hodisa oqibatlarini bartaraf etish deb tushuntiradi: containment'dan keyin persistence va kirish nuqtalarini yo'q qilish kerak bo'lishi mumkin, masalan zararli dasturni o'chirish, buzilgan akkauntlarni bloklash va ekspluatatsiya qilingan zaifliklarni aniqlab yopish. Birinchi tavsiya: ta'sirlangan barcha host va xizmatlarni aniqlash, shunda hamma nuqson tuzatiladi.

CISA playbook'i oldindan shart qo'yadi: barcha doimiy kirish vositalari hisobga olingan, hujumchi faoliyati yetarlicha cheklangan va dalil yig'ilgan bo'lsin. Bu jarayon ko'pincha takrorlanadigan. Amallar qatorida: zararlangan muhitlarni (cloud, host, tarmoq) tuzatish, "gold" manbadan qayta o'rnatish yoki qayta qurish, buzilgan fayllarni toza versiyaga almashtirish, patch o'rnatish, buzilgan akkauntlar parolini yangilash, containment'ga javoban hujumchi harakatini kuzatish. Hujumchilar bir nechta mexanizm ishlatadi, shuning uchun hammasi yo'qligiga ishonch hosil qilishga vaqt ajratiladi.

### Ildiz sabab

`RS.AN-03` hodisalar ketma-ketligini, qatnashgan aktivlarni, bevosita va bilvosita ishtirok etgan zaiflik va tahdidlarni hamda asosiy yoki tizimli sababni topishni tavsiya qiladi. "Kimdir parolni topib kirdi" sabab emas. "Internetga ochiq SSH'da parol bilan kirish yoqiq va `deploy` paroli uzoq vaqt o'zgarmagan" - tuzatsa bo'ladigan sabab. Sabab aniqlanmagan bo'lsa, buni ochiq yozing va kuzatuvni uzaytiring (94-darsda sababni chuqur tahlil qilamiz).

## Chuqurroq: sirlar, tiklash va qaytish mezoni

### Sirlarni yangilash tartibi

Buzilgan hostda yoki akkaunt orqali ko'rish mumkin bo'lgan har sir buzilgan deb qaraladi: parollar, SSH kalitlari, API tokenlari, cloud kalitlari, servis akkaunt paroli. Tartib muhim. Persistence turgan paytda yangilangan parol hujumchiga yana berilib qo'yiladi: shuning uchun avval kirish yo'li yopiladi, keyin sirlar yangilanadi va eski sessiya va token'lar bekor qilinadi. 800-184 identity bog'liqliklariga alohida e'tibor beradi: katalog tiklansa-yu, uni boshqaradigan akkaunt hujumchida qolsa, kirish saqlanib qoladi. Unutilgan admin akkaunti, administrator huquqli servis akkaunti, agentli boshqaruv vositasi va autentifikatsiya uchun ishlatiladigan PKI komponenti shunday bog'liqliklarga misol.

### Tiklash

`RC` funksiyasining eslatmasiga ko'ra tiklash amallari: toza nusxadan qaytarish, tizimlarni qayta qurish, buzilgan fayllarni toza versiyaga almashtirish, patch, parollarni almashtirish va himoyani kuchaytirish. `RC.RP` natijalari tartibni beradi:

| Natija | Talab (qisqa) |
|---|---|
| `RC.RP-01` | tiklash hodisaga javob jarayonidan ishga tushiriladi, mas'ullar reja va kerakli ruxsatlardan xabardor |
| `RC.RP-02` | amallar tanlanadi, qamrovi va ustuvorligi belgilanadi |
| `RC.RP-03` | zaxira nusxa va tiklash aktivlari ishlatishdan oldin butunlik va buzilish belgisiga tekshiriladi |
| `RC.RP-04` | muhim xizmatlar to'g'ri tartibda qaytganini tasdiqlash, tiklangan tizimni kuzatish |
| `RC.RP-05` | tiklangan aktiv ishlab chiqarishdan oldin tekshiriladi, ildiz sabab tuzatiladi |
| `RC.RP-06` | tiklash tugashi mezon bilan e'lon qilinadi, hodisa hujjati yakunlanadi |

### Qaytish mezoni

800-184 tiklashni boshlash va tugatish mezonlarini, ularni kim ishga tushirishi va qanday xabar berilishini oldindan rasmiylashtirishni tavsiya qiladi va ogohlantiradi: tergov hujumchining izi va maqsadini tushunmasdan tiklash uni xabardor qilib, taktikasini o'zgartirishiga olib kelishi, natijada ko'rsatkichlar va ko'rinish yo'qolishi mumkin. Shu hujjat qisman yoki vaqtinchalik tiklanishni ham qabul qilinadigan oraliq holat deb biladi va oraliq marralarni belgilashni tavsiya qiladi.

Mezon namunasi (o'quv): ildiz sabab yopildi; ma'lum persistence yo'llari yo'q; yangilangan sirlar ishlatilyapti; tizim toza image yoki tekshirilgan nusxadan; kerakli loglar va detection ishlayapti; tizim egasi ishlashini tasdiqladi. Bitta band bajarilmasa, xizmat qaytmaydi yoki cheklov bilan qaytadi va bu yoziladi.

```mermaid
flowchart LR
  A["Qamrov va dalil tayyor"] --> B["Kirish yo'li va persistence yo'q qilinadi"]
  B --> C["Sirlar yangilanadi"]
  C --> D["Toza manbadan tiklash"]
  D --> E["Tekshirish va egasi tasdig'i"]
  E --> F["Kuchaytirilgan kuzatuv"]
  F -->|"yangi iz"| A
```

### Kuchaytirilgan kuzatuv

CISA playbook'i recovery'da tizimni sinash (xavfsizlik nazoratlarini ham), noodatiy xulqni kuzatish va hujumchi faoliyati yo'qligini tasdiqlash uchun kuchaytirilgan nazoratni talab qiladi. Eradication'dan keyin ham yangi belgi chiqsa, containment va tahlilga qaytiladi. Hodisada ishlagan usullar uchun doimiy detection qo'shiladi va ko'r joylar yopiladi (31-dars). Kuzatuv muddati yozilsin: kim, qaysi savolni, qancha vaqt tekshiradi.

### Qayta qurish yoki joyida tozalash

Ikki yo'lning farqi ishonch manbaida. Joyida tozalashda siz topgan o'zgarishlaringizni qaytarasiz va topilmagani yo'q deb faraz qilasiz. Qayta qurishda ma'lum toza image va sozlama kodidan boshlaysiz, hostdan faqat ma'lumot ko'chiriladi. Ikkinchi yo'lda ham tekshiruv kerak: eski image'da ekspluatatsiya qilingan zaiflik turgan bo'lsa, yangi server ham o'sha yo'ldan buziladi. Konfiguratsiya repozitoriysi, CI sirlari va deploy kalitlari ham tekshiriladi, chunki "toza manba" ularga tayanadi.

| Savol | Joyida tozalash maqbulroq | Qayta qurish maqbulroq |
|---|---|---|
| Huquq darajasi | oddiy foydalanuvchi, tizimga o'zgarish izi yo'q | administrator yoki root olingan |
| Ko'rinish | to'liq loglar va baseline bor | loglar uzilgan yoki yo'q |
| Tiklash narxi | image va avtomatlashtirish yo'q | server kod bilan quriladi |

Bu jadval o'quv mezoni, standart talab emas: yakuniy qaror dalil va tizim egasi bilan qilinadi.

### Ochiq qolgan xavf

Eradication oxirida ko'pincha javobsiz savollar qoladi: kirish yo'li aniq emas, ma'lumot chiqqan-chiqmagani noma'lum, eski loglar o'chib ketgan. Ularni yashirmang. Har biri uchun nima noma'lum, nega aniqlab bo'lmadi, qaysi qo'shimcha nazorat qo'yildi va qayta ko'rish sanasi yoziladi. Xavfni qabul qilish rahbar ishi, tahlilchi uni tushunarli qilib beradi. Bu yozuv 94-darsdagi xulosalar va lessons learned uchun ham xom ashyo bo'ladi.

### Xizmatni cheklov bilan qaytarish

To'liq tiklash va to'xtab turish orasida oraliq holatlar bor: faqat o'qish rejimi, tashqi kirishsiz ichki ishlatish, ayrim funksiyalari o'chirilgan ilova. Bunday qaytarishda uch narsa yoziladi: qaysi cheklov qo'yildi, qaysi shart bajarilsa olib tashlanadi va kim qaror qiladi. Masalan, `app01` to'lov qismi o'chiq holda ko'tarilsa, mijozlar holatini ko'ra oladi, biznes esa nima ishlamayotganini aniq biladi. Cheklovsiz "vaqtincha shunday turaversin" degan qaytarish keyin unutiladi.

## Misol: tozalash, tartib va tiklash

> **Ta'lim maqsadida.** Persistence yozuvlari va ransomware tiklash tartibi bu yerda sintetik model sifatida berilgan. Bunday yozuvlarni ruxsatsiz qo'shish yoki o'zgartirish Jinoyat kodeksining 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Persistence to'liq ro'yxati

`app01` ssenariysida `auditd` uchta yangi faylni ko'rsatadi (cron T1053.003, SSH kaliti T1098.004, systemd servisi T1543.002). Jamoa faqat birinchisini o'chirdi:

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["linux-persistence"] });
const found = day.of("auditd").filter((e) => e.data.key === "persist");
for (const e of found) console.log(soc.time.local(e.t), e.host, e.user, e.data.nametype, e.data.name);
const removed = ["/etc/cron.d/sys-check"];
const left = found.filter((e) => !removed.includes(String(e.data.name)));
console.log(`olib tashlangan: ${removed.length}, qolgan: ${left.length}`);
for (const e of left) console.log("  qoldi:", e.data.name);
```

```text
2026-03-10 02:00:00 app01 deploy CREATE /etc/cron.d/sys-check
2026-03-10 02:00:40 app01 deploy CREATE /home/deploy/.ssh/authorized_keys
2026-03-10 02:01:35 app01 deploy CREATE /etc/systemd/system/net-helper.service
olib tashlangan: 1, qolgan: 2
  qoldi: /home/deploy/.ssh/authorized_keys
  qoldi: /etc/systemd/system/net-helper.service
```

Ikki yo'l qolgan. Bu ro'yxat ham faqat `persist` kaliti bilan kuzatilgan joylar. Kuzatuv qoidasi qamramagan joy logda umuman ko'rinmaydi, shuning uchun 54-darsdagi inventarni baseline bilan solishtirish qo'shiladi.

### Playbook tartibi

`soc.ir.playbooks.ransomware` qadamlar va ularning bog'liqliklarini saqlaydi. `order` to'g'ri tartibni beradi, `checkOrder` bajarilgan tartibdagi buzilishlarni ko'rsatadi:

```soc run
const pb = soc.ir.playbooks.ransomware;
console.log(soc.ir.order(pb.steps).map((s) => s.id).join(" -> "));
for (const v of soc.ir.checkOrder(pb, ["isolate", "evidence", "restore", "rootcause"])) {
  console.log(`buzilish: ${v.step} dan oldin ${v.needs} bajarilmagan`);
}
```

```text
isolate -> backups -> evidence -> accounts -> rootcause -> rebuild -> restore -> monitor
buzilish: restore dan oldin backups bajarilmagan
buzilish: restore dan oldin rebuild bajarilmagan
```

Jamoa `restore` ni zaxira tekshiruvi va toza muhit qurishdan oldin bajargan: aynan shu xato buzilgan ma'lumotni yoki ochiq kirish yo'lini qaytaradi.

### Jadval va tiklash nuqtasi

Tiklash bog'liqlik bilan ketadi: baza domain controller'siz, ilova bazasiz ishlamaydi. Vaqtlar soatda, shartli:

```soc run
const services = [
  { id: "dc01", priority: 1, hours: 6, rto: 8 },
  { id: "db01", after: ["dc01"], priority: 1, hours: 5, rto: 12 },
  { id: "app01", after: ["db01"], priority: 2, hours: 2, rto: 12 },
  { id: "fs01", after: ["dc01"], priority: 3, hours: 8, rto: 24 },
  { id: "www", priority: 4, hours: 3, rto: 24 },
];
for (const teams of [1, 2]) {
  console.log(`jamoa: ${teams}`);
  for (const r of soc.ir.recovery(services, teams)) console.log(`  ${r.id.padEnd(6)} ${r.start}-${r.end} soat, RTO ${r.rto}: ${r.met ? "ulguradi" : "ULGURMAYDI"}`);
}
const backups = [
  { at: "2026-03-08T21:00:00Z", verified: true },
  { at: "2026-03-09T21:00:00Z", verified: true },
  { at: "2026-03-10T21:00:00Z", verified: false },
];
for (const start of ["2026-03-09T20:00:00Z", "2026-03-10T01:00:00Z"]) {
  const r = soc.ir.cleanBackup(backups, start, "2026-03-11T09:00:00Z");
  console.log(`buzilish ${start}: nusxa ${r?.at}, yo'qotiladigan oraliq ${r?.lossHours} soat`);
}
```

```text
jamoa: 1
  dc01   0-6 soat, RTO 8: ulguradi
  db01   6-11 soat, RTO 12: ulguradi
  app01  11-13 soat, RTO 12: ULGURMAYDI
  fs01   13-21 soat, RTO 24: ulguradi
  www    21-24 soat, RTO 24: ulguradi
jamoa: 2
  dc01   0-6 soat, RTO 8: ulguradi
  www    0-3 soat, RTO 24: ulguradi
  db01   6-11 soat, RTO 12: ulguradi
  fs01   6-14 soat, RTO 24: ulguradi
  app01  11-13 soat, RTO 12: ULGURMAYDI
buzilish 2026-03-09T20:00:00Z: nusxa 2026-03-08T21:00:00Z, yo'qotiladigan oraliq 60 soat
buzilish 2026-03-10T01:00:00Z: nusxa 2026-03-09T21:00:00Z, yo'qotiladigan oraliq 36 soat
```

Bitta jamoada `app01` 13-soatda tayyor bo'ladi, RTO esa 12. Ikkinchi jamoa `www` va `fs01` ni parallel qiladi, ammo `app01` hamon kechikadi, chunki zanjir `dc01 -> db01 -> app01` ketma-ket. Qo'shimcha odam ketma-ket bog'liqlikni qisqartirmaydi: variantlar zanjirni tezlashtirish yoki `app01` ni muvaqqat rejimda ko'tarish. Buni hodisa paytida emas, rejada bilib olish kerak.

Oxirgi ikki satr bitta zaxira ro'yxatidan ikki xil natija beradi. Buzilish boshlanishi 03-09 20:00 deb hisoblansa, 36 soatlik emas, 60 soatlik ma'lumot yo'qotiladi. Scoping'dagi vaqt aniqligi to'g'ridan-to'g'ri biznes narxiga aylanadi.

### Jadvaldan rejaga

Model uchta narsani yashiradi va reja tuzganda ularni qo'shish kerak. Birinchisi, tekshiruv vaqti: nusxani tiklash tugashi xizmat tayyor degani emas, buzilish belgisini qidirish va egasi sinovi ham soat oladi. Ikkinchisi, muvaffaqiyatsiz urinish: nusxa buzuq chiqsa, undan oldingisiga qaytiladi va yo'qotiladigan oraliq kattalashadi. Uchinchisi, qayta kiritiladigan ma'lumot: tiklash nuqtasidan keyingi buyurtma, to'lov yoki yozuvlarni kim va qaysi manbadan tiklashi oldindan aytilsin. Hodisa paytida rahbarga aniq soat emas, taxminiy oraliq va uni o'zgartiradigan omillar aytiladi; har marra yopilganda reja yangilanadi.

### Mashq: tiklash nuqtasini tanlash

Izlar ro'yxatidan boshlanishni aniqlab, tekshirilgan nusxani tanlang. Starter oxirgi nusxani oladi.

```soc run
type Backup = { at: string; verified: boolean };

function restorePoint(backups: Backup[], evidence: string[], now: string): { at: string; lossHours: number } | null {
  // TODO: tekshirilgan nusxa va eng erta iz
  const last = backups[backups.length - 1];
  return { at: last.at, lossHours: (soc.time.parse(now) - soc.time.parse(last.at)) / 3600 };
}

const backups = [
  { at: "2026-03-08T21:00:00Z", verified: true },
  { at: "2026-03-09T21:00:00Z", verified: true },
  { at: "2026-03-10T21:00:00Z", verified: false },
];
console.log(restorePoint(backups, ["2026-03-10T01:00:00Z"], "2026-03-11T09:00:00Z"));
```

```soc test
const now = "2026-03-11T09:00:00Z";
check("eng erta izdan oldingi tekshirilgan nusxa", () => { const r = restorePoint(backups, ["2026-03-10T01:00:00Z"], now); return r?.at === "2026-03-09T21:00:00Z" && r.lossHours === 36; });
check("ertaroq iz topilsa nuqta orqaga suriladi", () => restorePoint(backups, ["2026-03-10T01:00:00Z", "2026-03-09T02:00:00Z"], now)?.at === "2026-03-08T21:00:00Z");
check("tartibsiz ro'yxatda ham eng yaqin nusxa", () => restorePoint([backups[1], backups[0]], ["2026-03-10T01:00:00Z"], now)?.at === "2026-03-09T21:00:00Z");
check("tekshirilmagan nusxa tanlanmaydi", () => restorePoint([{ at: "2026-03-01T00:00:00Z", verified: false }], ["2026-03-05T00:00:00Z"], now) === null);
check("barcha nusxalar izdan keyin bo'lsa null", () => restorePoint(backups, ["2026-03-01T00:00:00Z"], now) === null);
check("iz bo'lmasa nuqta tanlanmaydi", () => restorePoint(backups, [], now) === null);
```

## Qachon qo'llamaslik kerak

**"Faylni o'chirdik" bilan yopmang.** Server darajasidagi buzilishda ishonchli yo'l ko'pincha toza image'dan qayta qurish. Joyida tozalash hamma o'zgarishni bilishga tayanadi, bu esa kam uchraydigan holat.

**Sababni bilmasdan tiklamang.** Xizmatni qaytarish bosimi katta bo'lsa, cheklov bilan qaytaring va qolgan xavfni rahbarga ochiq ayting.

**Hamma parolni ko'r-ko'rona almashtirmang.** Kirish yo'li ochiq turganda bu foydasiz, servis akkaunt parollarini tartibsiz almashtirish esa xizmatni sindiradi. Bog'liqlik ro'yxati bilan bosqichma-bosqich qiling.

**Zaxirani sinamasdan ishonmang.** Tiklanmaydigan nusxa nusxa emas. Sinov tiklashi rejali ish bo'lsin.

**Kuzatuvni bir kunda yopmang.** Jim kunlar toza tizim isboti emas; muddat xavf va hujum turiga qarab tanlanadi.

**Dalilni tozalab yubormang.** Qayta o'rnatishdan oldin kerakli image va loglar saqlansin (95-96 darslar).

## Amalda nima qilish kerak

- Eradication oldidan shartlarni belgilang: qamrov, dalil, persistence ro'yxati, egasi.
- Ta'sirlangan sirlar ro'yxatini tuzib, kirish yo'li yopilgandan keyin yangilang va sessiyalarni bekor qiling.
- Zaxira nusxalarni davriy tiklab sinang va har nusxaning tekshirilgan holatini yozing.
- Tiklash tartibi va bog'liqlik xaritasini oldindan tuzing, RTO bilan solishtiring.
- Qaytish mezonini yozing va tizim egasidan tasdiq oling.
- Tiklashdan keyin kuzatuv savollari, muddati va egasini kartaga qo'ying.

### Kartaga nima yoziladi

Shu dars namunasi uchun qisqa yozuv shunday ko'rinadi: ildiz sabab (tasdiqlangan yoki gumon), topilgan va o'chirilgan persistence ro'yxati, yangilangan sirlar, tanlangan nusxa vaqti va uni tanlash dalili, tiklangan xizmatlar va tasdiqlagan egasi, ochiq qolgan xavf, kuzatuv muddati. Har qatorda kim va qachon. Keyingi smena shu yozuvdan `app01` nega qayta qurilganini va qaysi savol hali ochiqligini tushunishi kerak.

## Xulosa

- Eradication barcha kirish va persistence yo'llarini va sababni yopadi; bitta faylni o'chirish yetmaydi.
- Sirlar kirish yo'li yopilgandan keyin yangilanadi, identity bog'liqliklari alohida tekshiriladi.
- Zaxira nusxa tekshiriladi va eng erta izdan oldingisi tanlanadi.
- Tiklash bog'liqlik tartibida ketadi, mezon bilan tugaydi va kuzatuv davom etadi.
- Keyingi dars shu ish davomida kimga, qachon va nima deyilishini ko'radi: rahbariyat, mijozlar, regulyator va jamoa.
