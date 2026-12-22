---
n: 90
slug: playbook-ransomware
title: "Playbook: ransomware hodisasi"
summary: "Ransomware hodisasining birinchi soati: tarmoqdan ajratish, zaxirani himoyalash, dalil, qamrov, kirish yo'li, toza qayta qurish va tiklash tartibi; to'lov masalasi kimning qarori. Laboratoriyada sintetik lateral-ransomware izidan birinchi shubhali vaqt topiladi, tiklash nuqtasi tanlanadi va xizmatlar jadvali hisoblanadi."
duration: 55
sources:
  - id: cisa-stopransomware
    note: "#StopRansomware Guide: ajratish, o'chirish faqat ajratib bo'lmasa, xotira va disk namunasi, out-of-band aloqa, offline zaxiradan ustuvorlik bilan tiklash"
  - id: nist-ir-8374
    note: "NIST IR 8374 Rev. 1 (2026-yil iyun): CSF 2.0 Community Profile; zaxirani alohida saqlash va kontaktlar"
  - id: nist-800-184
    note: "Tiklanishni rejalashtirish: bog'liqliklar va tiklash ustuvorligi"
  - id: cisa-aa24-242a
    note: "to'lov rag'batlantirilmasligi va fayllar qaytishi kafolatlanmasligi"
quiz:
  - q: "Fayl serverida shifrlash davom etmoqda. EDR orqali tarmoqdan ajratish mumkin. Eng to'g'ri birinchi harakat?"
    options:
      - "Serverni darhol quvvatdan uzib, shifrlashni to'xtatish"
      - "Serverni o'chirmasdan tarmoqdan ajratib, xotirani saqlab qolish"
      - "Shifrlanmagan fayllarni boshqa serverga ko'chirish"
      - "Avval to'liq antivirus skanini yurgizish"
    answer: 1
    explain: "CISA qo'llanmasi ajratishni birinchi qo'yadi; quvvatdan uzish faqat ajratib bo'lmaganda, chunki volatile dalil yo'qoladi."
  - q: "Oxirgi zaxira nusxa kecha 23:00 da olingan, birinchi shubhali hodisa esa kecha 20:00 da. Qaysi xulosa to'g'ri?"
    options:
      - "Ma'lumot kam yo'qolsin deb eng yangi nusxadan tiklash"
      - "Kechki nusxa shifrlash boshlanishidan oldin olingan bo'lsa, uni toza deb hisoblash mumkin"
      - "20:00 dan oldingi, tekshirilgan va ajratilgan nusxadan boshlash"
      - "23:00 nusxasini antivirusdan o'tkazib tiklash"
    answer: 2
    explain: "Buzilish shifrlashdan ancha oldin boshlanadi. Keyingi nusxadan olingan tizim hujumchi qoldirgan narsani qaytarishi mumkin."
  - q: "Rahbar: \"To'lasak tez tiklanamiz\". SOC tahlilchisining javobi?"
    options:
      - "Bu SOC qarori emas: rahbariyat va legal hal qiladi, SOC fakt beradi"
      - "To'lov kalitni kafolatlaydi, uni tavsiya qilish kerak"
      - "SOC qamrovni tugatgach, to'lov qilish yoki qilmaslikni incident commander nomidan o'zi hal qiladi"
      - "Zaxira bor, demak rahbariyatga aytish shart emas"
    answer: 0
    explain: "Tahlilchining hissasi: qamrov, zaxira holati, dalil. To'lov huquqiy va sanksiya xavfiga ega rahbariyat qarori."
  - q: "Tiklash tartibida domen kontroller va ma'lumotlar bazasi birinchi bo'lishining sababi?"
    options:
      - "Ular boshqalardan tezroq va osonroq tiklanadi"
      - "Shifrlash odatda avval shularga tegadi, shuning uchun navbat ham shunday bo'ladi"
      - "RTO'si eng katta tizim har doim birinchi tiklanadi"
      - "Autentifikatsiya va ma'lumot kabi bog'liqliklar ular orqali ochiladi"
    answer: 3
    explain: "Autentifikatsiya va ma'lumotsiz ustuvor veb-xizmat ham ishlamaydi. RTO jadvali bog'liqlikni hisobga olishi kerak."
  - q: "Hamma shifrlangan hostni tikladingiz, lekin kirish yo'li topilmagan. Nima qilasiz?"
    options:
      - "Xizmatlarni to'liq ochib, kirish yo'lini parallel ravishda ish vaqtida qidirish"
      - "Barcha hostlarda antivirus bazasini yangilab, tarmoqni odatdagi holatiga qaytarish"
      - "Qaytarishni segment va kuchaytirilgan kuzatuv bilan cheklash"
      - "Parollarni almashtirib, hodisani yopish"
    answer: 2
    explain: "Ildiz sabab yopilmasa, tiklangan muhit yana buziladi. Tiklash va tergov parallel, lekin ochish mezoni bor."
task:
  title: "Tiklash nuqtasini tanlash"
  prompt: |
    `pickBackup(backups, firstSeen)` funksiyasini yozing. U birinchi shubhali vaqtdan (`firstSeen`) **oldin** olingan, `verified` va `isolated` bo'lgan eng yangi nusxaning `at` qiymatini qaytaradi; mos nusxa bo'lmasa `null`.
  lang: ts
  starter: |
    type Backup = { at: string; verified: boolean; isolated: boolean };

    function pickBackup(backups: Backup[], firstSeen: string): string | null {
      // TODO: hozir eng oxirgi nusxa olinadi
      return backups.length ? backups[backups.length - 1].at : null;
    }

    const nusxalar: Backup[] = [
      { at: "2026-03-01T01:00:00Z", verified: true, isolated: true },
      { at: "2026-03-02T01:00:00Z", verified: true, isolated: false },
      { at: "2026-03-02T23:00:00Z", verified: true, isolated: true },
    ];
    console.log(pickBackup(nusxalar, "2026-03-02T20:00:00Z"));
  solution: |
    type Backup = { at: string; verified: boolean; isolated: boolean };

    function pickBackup(backups: Backup[], firstSeen: string): string | null {
      const limit = soc.time.parse(firstSeen);
      const good = backups.filter((b) => b.verified && b.isolated && soc.time.parse(b.at) < limit);
      good.sort((a, b) => soc.time.parse(b.at) - soc.time.parse(a.at));
      return good.length ? good[0].at : null;
    }

    const nusxalar: Backup[] = [
      { at: "2026-03-01T01:00:00Z", verified: true, isolated: true },
      { at: "2026-03-02T01:00:00Z", verified: true, isolated: false },
      { at: "2026-03-02T23:00:00Z", verified: true, isolated: true },
    ];
    console.log(pickBackup(nusxalar, "2026-03-02T20:00:00Z"));
  solutionNotes: |
    - "Eng yangi" emas, "buzilishdan oldingi, tekshirilgan va ajratilgan nusxalar ichidagi eng yangisi".
    - Teng vaqt ham rad etiladi: o'sha soniyada olingan nusxaga ishonch yo'q.
    - `firstSeen` scoping davomida orqaga surilishi mumkin, u holda tanlov qayta hisoblanadi.
  checklist:
    - "Faqat tekshirilgan nusxa"
    - "Faqat hujumchi yetolmaydigan nusxa"
    - "Birinchi shubhali vaqtdan qat'iy oldin"
    - "Mos nusxa bo'lmasa null"
---

## Muammo

Dushanba kuni 20:15 da `fs01` da fayllar `.qulf` kengaytmasi bilan ko'payib boradi. Tungi smenada bitta tahlilchi bor. Server egasi uxlayapti, zaxira administratori javob bermayapti, chatda kimdir "hammasini o'chiring" deb yozadi. O'n daqiqada qabul qilinadigan qarorlar (nima ajratiladi, nima o'chirilmaydi, kimga qo'ng'iroq) ertangi tiklash imkoniyatini belgilaydi.

61-darsda ransomware'ning erta signallari va to'xtatish tezligi bor edi. Bu dars undan keyingi bosqich haqida: **hodisa tasdiqlandi, endi nima qilinadi va qaysi tartibda**.

## Asosiy g'oya

Ransomware javobi ikki parallel ish: tarqalishni to'xtatish va tiklash imkoniyatini saqlash. Zaxira, dalil va kirish yo'li - uchalasi ham vaqt o'tishi bilan yo'qoladi. CISA'ning #StopRansomware qo'llanmasi va NIST IR 8374 Rev. 1 (2026-yil iyun, ransomware uchun CSF 2.0 Community Profile) shu mantiqqa tayanadi.

Kurs playbook'i (model, standart emas):

1. `isolate` - shifrlanayotgan hostlarni tarmoqdan ajratish, quvvatdan uzmasdan;
2. `backups` - zaxira tizimini ajratish va nusxalar butunligini tekshirish;
3. `evidence` - xotira va disk image, loglar;
4. `accounts` - buzilgan va imtiyozli akkauntlarni bekor qilish (tasdiq bilan);
5. `rootcause` - kirish yo'li va persistence'ni topish;
6. `rebuild` - toza muhitda qayta qurish (tasdiq);
7. `restore` - ma'lumotni tekshirilgan nusxadan tiklash (tasdiq);
8. `monitor` - kuchaytirilgan kuzatuv.

Birinchi ikkitasi bir-biriga bog'liq emas va imkon bo'lsa bir vaqtda boshlanadi: zaxira odamini kutib ajratishni kechiktirmang.

### Birinchi soat

Ajratishda CISA qo'llanmasi bir nechta host yoki subnet ta'sirlangan bo'lsa, tarmoqni switch darajasida uzishni, muhim tizimlarni ustun qo'yishni va cloud resurslarda disk snapshot olishni aytadi. Hujumchi aloqalaringizni kuzatishi mumkin, shuning uchun kelishuv out-of-band (telefon) bo'ladi. Quvvatdan uzish faqat ajratib bo'lmaganda: u xotiradagi dalilni yo'q qiladi.

Keyin qisqa ro'yxat: kim incident commander, legal va rahbariyat chaqirildimi, tashqi yordam (IR shartnomasi, sug'urta, huquq-tartibot) kim bilan bog'lanadi. Kontaktlar hodisadan oldin qog'ozda ham bo'lsin: fayl serveridagi ro'yxat shifrlangan bo'lishi mumkin.

## Chuqurroq: zaxira, dalil, tiklash, to'lov

### Zaxira

Zaxira hujumchining asosiy nishoni: uni yo'q qilsa, to'lovga bosim oshadi. Shuning uchun alohida saqlanadigan, offline yoki o'zgarmas nusxa kerak (20 va 105-darslar). Hodisa paytida uchta savol: nusxa qachon olingan, undan tiklash sinalganmi, hujumchi akkauntlari unga yeta oladimi. Ta'sirlanmagan zaxira serveriga ham avval qarab, keyin ulanasiz: buzilgan domen akkaunti bilan kirish nusxani ham xavfga qo'yadi.

**Oxirgi toza nusxa** buzilishning birinchi belgisidan oldingi nusxa, shifrlash vaqtidan emas. Hujumchi odatda shifrlashdan oldin kirib olgan bo'ladi.

### Dalil va qamrov

CISA ta'sirlangan qurilmalardan namuna olib, xotira va disk nusxasini olishni, tez yo'qoladigan ma'lumotlarni (xotira, qisqa retention loglari) saqlashni aytadi. Hammasidan image olish shart emas: birinchi shifrlangan host, kirish nuqtasi va domen kontroller ustun. Qamrov scoping bilan kengaytiriladi (85-dars): shu akkaunt, shu zararli fayl, shu ulanishlar.

Ma'lumot shifrlashdan oldin tashqariga chiqarilgan bo'lishi mumkin. Proxy va flow loglarida katta chiqishlarni tekshiring (49-dars): shunday bo'lsa, hodisa maxfiylik va xabar berish majburiyatiga ham kiradi (88-dars).

### Kirish yo'li va akkauntlar

Ildiz sabab topilmasa, tiklash vaqtinchalik. Imtiyozli akkauntlar, xizmat akkauntlari va domendagi Kerberos kalitlari holati tekshiriladi; parolni qachon almashtirish tartibi 87-darsdagi kabi: hujumchi ichkarida turganda almashtirilgan parol yana o'g'irlanadi.

### Toza qayta qurish

Shifrlangan tizimni "tozalash" ishonchli emas. Toza image'dan qayta quriladi, tarmoqning **toza tiklash muhiti** segmentida, faqat tekshirilgan tizimlar kiritiladi. CISA tiklash paytida toza tizimni qayta zararlamaslikni alohida eslatadi. NIST SP 800-184 tiklanishni oldindan rejalashtirishda tizimlar orasidagi bog'liqlik va ustuvorlikni belgilashni tavsiya qiladi: ustuvorlik ro'yxati hodisa paytida tuzilmaydi.

### Birinchi soatda yozib boriladigan narsa

Ransomware hodisasida qarorlar tez va noto'liq ma'lumot bilan qabul qilinadi. Scribe (yoki bitta tahlilchi bo'lsa, o'zi) har qarorni vaqti bilan yozadi: nima ko'rindi, nima qilindi, kim ruxsat berdi, nima hali noma'lum. Bu yozuv uch joyda kerak bo'ladi: keyingi smena qayta boshlamasligi, legal va sug'urta savollariga javob berish, hodisadan keyingi tahlil (94-dars). Ajratilgan har host uchun ajratish vaqti va usuli qayd etiladi, chunki keyin "xotira olinganmidi, host o'chirilganmidi" savoli albatta beriladi.

| Qaror | Kimdan tasdiq | Yozuvda |
|---|---|---|
| Bir nechta hostni ajratish | incident commander | hostlar, vaqt, usul, ta'sirlangan xizmat |
| Butun segmentni uzish | incident commander va xizmat egasi | biznes ta'siri, muqobil |
| Imtiyozli akkauntlarni bekor qilish | tech lead va akkaunt egasi | qaysi akkaunt, qaysi integratsiya to'xtaydi |
| Zaxiradan tiklashni boshlash | incident commander | qaysi nusxa, nega, kim tekshirdi |
| Tashqi xabar | 88-darsdagi tasdiqlovchi | matn, vaqt, qabul qiluvchi |

### Qisman tiklash va ishonch

Tiklash bir kunda hammasini qaytarish emas. Avval biznes uchun muhim minimal to'plam (Avtopark'da dispetcherlik va mijoz API'si) toza muhitda ishga tushiriladi, qolganlari navbat bilan. Har qaytarilgan tizim uchun mezon: toza image yoki tekshirilgan nusxadan qurilgan, yangilanishlar o'rnatilgan, credential'lar yangi, monitoring agenti ishlayapti va log markazga kelyapti. Oxirgi band ko'p unutiladi: tiklangan tizim ko'r bo'lsa, qayta buzilishni ko'rmaysiz.

Fayllar qaytgandan keyin ham yaxlitligini tekshiring: ma'lum nazorat summalari, ma'lumotlar bazasi tekshiruvi, egalari tasdig'i. Shifrlanmagan, lekin hujumchi o'zgartirgan yozuvlar ham bo'lishi mumkin.

### Kuchaytirilgan kuzatuv

`monitor` qadami tiklashning yakuni emas, davomi. Qayta ochilgan segmentda ma'lum belgilar (shifrlash kengaytmasi, zaxirani o'chirishga urinish, yangi servis o'rnatish, hostlar orasida noodatiy SMB ulanishlari) uchun qoidalar ishga tushganini sinov hodisasi bilan tasdiqlang. Canary fayllarni qayta joylang. Hodisada ko'rilgan akkaunt va manzillar bo'yicha qidiruv saqlanadi va smena topshirishda tekshiriladi. Kuzatuv muddati va uni tugatish mezoni oldindan yoziladi, aks holda u jimgina unutiladi.

Kuzatuvda yana belgi chiqsa, bu eski hodisaning davomi: karta qayta ochiladi, qamrov kengaytiriladi va tiklangan tizim yana shubhali deb ko'riladi. Buni muvaffaqiyatsizlik deb yashirmang, aksincha rejadagi holat sifatida yozing.

### To'lov masalasi

CISA va hamkor tashkilotlar ransomware haqidagi ogohlantirishlarida to'lovni rag'batlantirmaydi: to'lov fayllar qaytishini kafolatlamaydi va hujumchilarni yangi hujumlarga undashi mumkin. O'g'irlangan ma'lumot e'lon qilinmasligiga ham kafolat yo'q, to'lovning o'zi esa huquqiy xavf (masalan, sanksiya cheklovlari) tug'dirishi mumkin. Bu SOC tahlilchisining qarori emas. SOC beradigani: nima shifrlangani, zaxiradan nima tiklanadi va qancha vaqt oladi, ma'lumot chiqqaniga dalil bormi. Qaror rahbariyat va legalda, O'zbekistondagi majburiyatlar 2-darsdagi jadvalda.

### Shifrlangan ma'lumot va tashqi yordam

Shifrlangan disk va fayllarni, to'lov xatini va hujumchi qoldirgan yozuvlarni o'chirmang: ular oilani aniqlash, tahlil va keyinchalik ehtimoliy tiklash vositasi uchun kerak bo'lishi mumkin. Shifrlangan tizimning dalil nusxasini saqlang va asl nusxa ustida emas, alohida muhitda ishlang. Tashqi mutaxassis yoki huquq-tartibot organi jalb qilinsa, ularga beriladigan narsalar ro'yxati (namuna, loglar, timeline, qilingan amallar) oldindan tayyorlanadi va kim bergani yoziladi.

Zararli dastur namunasini umumiy ommaviy xizmatga yuklash hodisani oshkor qilishi mumkin (60-darsdagi sandbox maxfiyligi). Bu qaror ham incident commander va legal bilan.

Tahlilchilar charchog'ini hisobga oling. Ransomware javobi ko'p kun davom etadi: smenalar, dam olish va topshirish rejasi birinchi kundan tuziladi, aks holda uchinchi kechada eng qimmat xatolar qilinadi.

## Misol: birinchi belgidan tiklash jadvaligacha

> **Ta'lim maqsadida.** Ransomware shifrlashi va u bilan bog'liq yon harakat bu yerda faqat himoyachi ko'radigan sintetik log sifatida berilgan. Bunday amalni bajarish Jinoyat kodeksining 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) va 278-6-moddasi (Zarar keltiruvchi dasturlar) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

```soc run
const d = soc.day({ date: "2026-03-03", seed: 5, scenarios: ["lateral-ransomware"] });
const [hit] = soc.host.ransomware(d.of("sysmon"));
console.log("shifrlash:", hit.host, hit.files, "fayl, alarm", soc.time.iso(hit.alarmAt).slice(11, 19));
const s = soc.ir.scope(d.events, ["host:fs01"], { filter: (e) => d.malicious(e) });
console.log("qamrov:", s.entities.join(" "));
console.log("birinchi belgi:", s.events.map((e) => e.time).sort()[0].slice(0, 19));
```

```text
shifrlash: fs01 301 fayl, alarm 20:15:23
qamrov: host:fs01 user:a.karimov host:ws-103 host:ws-101 host:ws-102 host:ws-110 host:ws-115
birinchi belgi: 2026-03-02T20:00:00
```

`filter` bu yerda laboratoriyaning javob kaliti (`truth`). Real SOC'da bunday filtr yo'q: shubhali hodisalarni o'zingiz tanlaysiz va har raundni tekshirasiz. Alarm 20:15 da, birinchi belgi esa 20:00 atrofida: ajratish alarmga qarab, tiklash nuqtasi esa birinchi belgiga qarab tanlanadi.

Endi xizmatlarni tiklash jadvali. Soatlar va RTO - namuna qiymatlar, o'z tashkilotingiznikini qo'ying.

```soc run
const services = [
  { id: "ad", priority: 1, hours: 4, rto: 8 },
  { id: "db", after: ["ad"], priority: 1, hours: 5, rto: 10 },
  { id: "fs", after: ["ad"], priority: 2, hours: 6, rto: 12 },
  { id: "api", after: ["db"], priority: 1, hours: 2, rto: 10 },
  { id: "panel", after: ["api"], priority: 3, hours: 1, rto: 24 },
];
for (const teams of [1, 2]) {
  console.log(`${teams} jamoa:`);
  for (const r of soc.ir.recovery(services, teams)) console.log(` ${r.id} ${r.start}-${r.end} soat, rto ${r.rto} ${r.met ? "ok" : "KECHIKADI"}`);
}
```

```text
1 jamoa:
 ad 0-4 soat, rto 8 ok
 db 4-9 soat, rto 10 ok
 api 9-11 soat, rto 10 KECHIKADI
 fs 11-17 soat, rto 12 KECHIKADI
 panel 17-18 soat, rto 24 ok
2 jamoa:
 ad 0-4 soat, rto 8 ok
 db 4-9 soat, rto 10 ok
 fs 4-10 soat, rto 12 ok
 api 9-11 soat, rto 10 KECHIKADI
 panel 11-12 soat, rto 24 ok
```

Bir jamoada jami 18 soat ketadi, `api` va `fs` RTO'dan kechikadi. Ikkinchi jamoa umumiy vaqtni 12 soatga tushiradi va `fs` muddatiga sig'adi, lekin `api` baribir kechikadi: `ad`, `db`, `api` bog'liqlik zanjirining o'zi 11 soat. Buni odam qo'shish bilan emas, qadamni qisqartirish (tayyor image, avtomatlashtirilgan tiklash) yoki RTO'ni rahbariyat bilan qayta kelishish hal qiladi. Bunday hisob hodisadan oldin qilinsa, "qancha vaqt" savoliga asosli javob tayyor bo'ladi.

### Mashq: tiklash nuqtasi

```soc run
type Backup = { at: string; verified: boolean; isolated: boolean };

function pickBackup(backups: Backup[], firstSeen: string): string | null {
  // TODO: hozir eng oxirgi nusxa olinadi
  return backups.length ? backups[backups.length - 1].at : null;
}

const nusxalar: Backup[] = [
  { at: "2026-03-01T01:00:00Z", verified: true, isolated: true },
  { at: "2026-03-02T01:00:00Z", verified: true, isolated: false },
  { at: "2026-03-02T23:00:00Z", verified: true, isolated: true },
];
console.log(pickBackup(nusxalar, "2026-03-02T20:00:00Z"));
```

```soc test
const B = (at, verified = true, isolated = true) => ({ at, verified, isolated });
const limit = "2026-03-02T20:00:00Z";
check("buzilishdan keyingi nusxa olinmaydi", () => pickBackup([B("2026-03-01T01:00:00Z"), B("2026-03-02T23:00:00Z")], limit) === "2026-03-01T01:00:00Z");
check("ajratilmagan nusxa rad etiladi", () => pickBackup([B("2026-03-01T01:00:00Z"), B("2026-03-02T01:00:00Z", true, false)], limit) === "2026-03-01T01:00:00Z");
check("tekshirilmagan nusxa rad etiladi", () => pickBackup([B("2026-03-02T01:00:00Z", false)], limit) === null);
check("tartibsiz ro'yxatda ham eng yangi toza", () => pickBackup([B("2026-03-02T10:00:00Z"), B("2026-03-02T19:00:00Z"), B("2026-02-27T01:00:00Z")], limit) === "2026-03-02T19:00:00Z");
check("teng vaqt ham toza emas", () => pickBackup([B(limit)], limit) === null);
```

### Birinchi soatdagi tipik xatolar

Amalda tiklashni eng ko'p qiyinlashtiradigan narsa hujumchi emas, shoshilgan javob. Buzilgan hostga domen administratori bilan kirib tekshirish imtiyozli credentialni xavf ostida qoldiradi: tergov uchun alohida, cheklangan akkaunt tayyor bo'lsin. Zaxira serverini "tezroq tiklash uchun" buzilgan tarmoqqa ulash nusxani ham yo'qotishi mumkin. Shifrlangan hostni qayta o'rnatib yuborish kirish yo'li haqidagi yagona dalilni o'chiradi. Jamoaning hammasi bitta ishga yopishib, qolgan subnetlarni hech kim kuzatmasligi ham uchraydi: incident commander rollarni ochiq taqsimlaydi, kim tarqalishni kuzatishi, kim zaxira bilan ishlashi va kim yozuv yuritishi aytiladi.

## Qachon qo'llamaslik kerak

**Har g'alati kengaytmada tarmoqni uzmang.** 61-darsda zaxira dasturi ham alarm bergan edi. Signal bitta bo'lsa, avval process va manbani tekshiring; bir nechta signal yoki canary bo'lsa, ajratishni kutmang.

**Playbook'ni bir xil tartibda ko'r-ko'rona bajarmang.** Shifrlash tugab bo'lgan hostda ajratishdan ko'ra hali tegmaganlarni himoyalash muhimroq.

**Dalil tozaligi uchun tarqalishga yo'l qo'ymang.** Image olguncha kutib qolish yo'qotishni oshiradi: ajratish xotirani saqlab qoladi.

**Ko'r tiklamang.** Kirish yo'li noma'lum bo'lsa, tiklangan tizim internetga va domenga ochilmaydi.

**Cloud va SaaS'ni unutmang.** Ma'lumot faqat serverda emas: sinxron papka shifrlangan fayllarni bulutga ham yozishi mumkin, versiyalash tarixi alohida tekshiriladi.

## Amalda nima qilish kerak

- playbook'da har qadam uchun egasi, zaxirasi va out-of-band raqamini yozing, bosma nusxa saqlang;
- zaxiradan tiklashni choraklik sinang va vaqtini o'lchang (RTO jadvaliga haqiqiy raqam kiradi);
- ajratishni EDR va tarmoq orqali sinov hostida mashq qiling;
- legal bilan to'lov, sanksiya va xabar berish savollarini hodisadan oldin kelishing;
- hodisa kartasiga birinchi belgi vaqtini yozing va scoping bilan yangilang.

## Xulosa

- Ikki ish parallel: tarqalishni to'xtatish va tiklash imkoniyatini saqlash.
- Ajratish o'chirishdan ustun; dalil va zaxira birinchi soatda himoyalanadi.
- Tiklash nuqtasi shifrlash vaqtidan emas, birinchi belgidan oldin, tekshirilgan va ajratilgan nusxadan olinadi.
- To'lov rahbariyat va legal qarori, SOC fakt beradi.
- Keyingi dars web server buzilishi playbook'i.
