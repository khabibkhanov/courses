---
n: 95
slug: dalil-va-tartib
title: "Raqamli dalil: volatility tartibi va chain of custody"
summary: "Hodisa dalilini qaysi tartibda yig'ish kerak (RFC 3227), nimani o'chirib yubormaslik va dalil kimning qo'lida bo'lganini qanday yozish. Laboratoriyada hash bilan bog'langan chain of custody yasab, o'zgartirish va kesishni aniqlaysiz, keyin qo'l almashishidagi uzilishni topadigan tekshiruv yozasiz."
duration: 45
sources:
  - id: rfc-3227
    note: "2.1 volatility tartibi, 2.2 qilinmaydigan ishlar, 2.3 maxfiylik, 3.2 yig'ish qadamlari, 4.1 chain of custody"
  - id: nist-800-86
    note: "Uchuvchan ma'lumot ustuvorligi, nusxa to'g'riligini message digest bilan tekshirish, dalil saqlash"
  - id: swgde
    note: "Kompyuter forensikasida yig'ish bo'yicha amaliy hujjatlar to'plami; dars umumiy yo'nalish sifatida tayanadi"
  - id: iso-27037
    note: "Raqamli dalilni aniqlash, yig'ish, olish va saqlash standarti (nomi va qamrovi bo'yicha); matni pullik"
quiz:
  - q: "Server shubhali tashqi ulanish bilan ishlab turibdi. Tahlilchi birinchi bo'lib nimani olishi kerak?"
    options:
      - "Disk image: u eng katta, avval boshlanadi"
      - "Serverni o'chirib, diskini ajratib olish"
      - "Ulanishlar, processlar va xotira: ular eng tez yo'qoladi"
      - "Markaziy log serveridagi eski yozuvlar: hujumchi ularni birinchi o'chiradi"
    answer: 2
    explain: "RFC 3227 tartibi eng uchuvchan manbadan barqarorga boradi. Disk va markaziy log o'sha soatda yo'qolmaydi, ulanish va process jadvali esa bir necha soniyada o'zgaradi. O'chirish ularni butunlay yo'qotadi."
  - q: "Chain of custody jurnalida har yozuv oldingisining hash'ini o'z ichiga oladi. Bu nimani isbotlamaydi?"
    options:
      - "O'rtadagi yozuv tahrirlanganini sezishni"
      - "Jurnal kesilmagan yoki qayta hisoblanmaganini"
      - "Ikki yozuvning o'rni almashtirilib, tartibi buzilganini sezishni"
      - "Bir yozuvdagi dalil hash'i keyin boshqa qiymatga almashtirilganini sezishni"
    answer: 1
    explain: "Zanjirning o'zi ichki izchillikni ko'rsatadi. Kimdir oxirgi ikki yozuvni olib tashlasa, qolgani hali ham izchil. Oxirgi hash (yoki imzo) boshqa joyda saqlansa, kesish va qayta yozish ko'rinadi."
  - q: "Dalil hash'i yig'ilganda va tekshiruvdan keyin bir xil chiqdi. To'g'ri xulosa qaysi?"
    options:
      - "Baytlar o'sha paytdan beri o'zgarmagan, mazmun rostligi esa noma'lum"
      - "Dalil ichidagi log yozuvlari rost va hech kim ularni tahrirlamagan"
      - "Dalil sudda avtomatik qabul qilinadi, chunki hash xalqaro standart bilan hisoblangan"
      - "Manba tizim yig'ish paytida buzilmagan va unda begona dastur bo'lmagan"
    answer: 0
    explain: "Hash faqat ikki paytdagi baytlar mosligini ko'rsatadi. Yig'ishdan oldin o'zgartirilgan log ham bir xil hash beradi. Yuridik yaroqlilik tartibga va yurisdiksiyaga bog'liq."
  - q: "Tahlilchi ishlab turgan diskda `tar` bilan butun katalog arxivini yaratmoqchi. RFC 3227 nega ogohlantiradi?"
    options:
      - "`tar` arxivni shifrlamasdan yozadi"
      - "`tar` faylning faqat nomini oladi, tarkibini esa alohida o'qish kerak bo'ladi"
      - "Arxiv dalil omboriga sig'masligi mumkin"
      - "Fayllarni o'qish access time'ini o'zgartirishi mumkin"
    answer: 3
    explain: "2.2 bo'limi fayllar access time'ini o'zgartiradigan dasturlarni ishlatmaslikni aytadi. Avval image olinadi yoki mount qoidalari nazorat qilinadi."
  - q: "Jurnalda: A yig'di, keyin 'B tekshirdi' yozuvi bor, lekin A dan B ga topshirish yozuvi yo'q. Bu nima?"
    options:
      - "Muammo emas: bitta jamoa a'zosi dalilga yozuvsiz kirishi mumkin"
      - "Custody uzilishi: oraliqni yangi, tushuntiruvchi yozuv bilan qayd etish kerak"
      - "Dalil soxtalashtirilgani isbotlandi, shuning uchun u tergovdan chiqariladi"
      - "Format xatosi: A dan B ga topshirish qatorini eski vaqt bilan jimgina qo'shib qo'ysa bo'ladi"
    answer: 1
    explain: "Uzilish soxtalashtirishni isbotlamaydi, lekin kafolatni yo'qotadi. Uni yashirib bo'lmaydi: nima bo'lgani yangi yozuv bilan tushuntiriladi, eski yozuv o'zgartirilmaydi."
  - q: "Tizimni tarmoqdan uzishdan oldin RFC 3227 qanday xavfni eslatadi?"
    options:
      - "Xavf yo'q: uzish dalilga umuman tegmaydi"
      - "Uzish diskdagi fayllar hash'ini o'zgartiradi"
      - "Zararli dastur uzilishni sezib, dalilni o'chirishi mumkin"
      - "Uzilgan hostdan xotira nusxasini ham, disk image'ni ham olib bo'lmay qoladi"
    answer: 2
    explain: "2.2 bo'limi tarmoqdan uzish yoki filtrlash 'deadman switch'larni ishga tushirishi mumkinligini yozadi. Bu containment'ni bekor qilmaydi, lekin uchuvchan dalil imkon qadar oldin olinadi."
task:
  title: "Custody jurnalida uzilishlarni toping"
  prompt: |
    `auditCustody(records)` funksiyasini yozing. Yozuvlar vaqt tartibida kelishi kerak: `{ at, action, who, from?, sha256 }`. Natija - muammolar ro'yxati, har biri `indeks:kod` ko'rinishida:

    1. `0:boshlanish` - birinchi yozuv `yig'ildi` emas.
    2. `i:vaqt` - `at` oldingi yozuvdan kichik.
    3. `i:hash` - `sha256` birinchi yozuvnikidan farq qiladi.
    4. `i:egasi` - `topshirildi` amalida `from` hozirgi egaga teng emas, yoki boshqa amalni hozirgi egadan boshqa odam bajargan. `topshirildi` dan keyin ega `who` bo'ladi.

    Bitta yozuvda bir nechta muammo bo'lsa, tartib: vaqt, hash, egasi.
  lang: ts
  starter: |
    type Rec = { at: string; action: string; who: string; from?: string; sha256: string };

    function auditCustody(records: Rec[]): string[] {
      // TODO: boshlanish, vaqt, hash va egalik uzilishlarini toping
      return [];
    }

    const h = soc.forensics.acquire(soc.forensics.sampleDisk(1)).sha256;
    const records: Rec[] = [
      { at: "2026-03-03T08:00:00Z", action: "yig'ildi", who: "A.Karimov", sha256: h },
      { at: "2026-03-03T09:00:00Z", action: "topshirildi", who: "N.Yusupova", from: "A.Karimov", sha256: h },
      { at: "2026-03-03T13:00:00Z", action: "tekshirildi", who: "S.Tursunov", sha256: h },
    ];
    console.log(auditCustody(records));
  solution: |
    type Rec = { at: string; action: string; who: string; from?: string; sha256: string };

    function auditCustody(records: Rec[]): string[] {
      const out: string[] = [];
      let holder = "";
      records.forEach((r, i) => {
        const bad = (code: string) => out.push(`${i}:${code}`);
        if (i === 0) {
          if (r.action !== "yig'ildi") bad("boshlanish");
          holder = r.who;
          return;
        }
        if (r.at < records[i - 1].at) bad("vaqt");
        if (r.sha256 !== records[0].sha256) bad("hash");
        if (r.action === "topshirildi") {
          if (r.from !== holder) bad("egasi");
          holder = r.who;
        } else if (r.who !== holder) bad("egasi");
      });
      return out;
    }

    const h = soc.forensics.acquire(soc.forensics.sampleDisk(1)).sha256;
    const records: Rec[] = [
      { at: "2026-03-03T08:00:00Z", action: "yig'ildi", who: "A.Karimov", sha256: h },
      { at: "2026-03-03T09:00:00Z", action: "topshirildi", who: "N.Yusupova", from: "A.Karimov", sha256: h },
      { at: "2026-03-03T13:00:00Z", action: "tekshirildi", who: "S.Tursunov", sha256: h },
    ];
    console.log(auditCustody(records));
  solutionNotes: |
    - Ega faqat `yig'ildi` va `topshirildi` yozuvlarida o'zgaradi: boshqa amal egalikni ko'chirmaydi.
    - Noto'g'ri `topshirildi` dan keyin ham ega `who` qilib olinadi, shunda bitta uzilish keyingi hamma qatorni xato qilmaydi.
    - Hash birinchi yozuv bilan solishtiriladi: dalil o'zgarmasligi kerak.
    - ISO 8601 UTC matnlari bir xil formatda bo'lsa, matn sifatida solishtirish to'g'ri ishlaydi.
  checklist:
    - "toza jurnalda bo'sh ro'yxat qaytadi"
    - "topshirishsiz tekshiruv egasi muammosi beradi"
    - "hash o'zgarishi aniqlanadi"
    - "vaqt orqaga ketishi aniqlanadi"
---

## Muammo

Avtopark MChJ'da tungi alert: `app01` serverida yangi `systemd` unit paydo bo'lgan. Navbatdagi muhandis vahima ichida serverni o'chiradi, "hujumchi ketsin" deb. Ertalab tergovchi so'raydi: o'sha paytda qaysi processlar ishlayotgan edi, qaysi tashqi manzilga ulanish ochiq edi, xotirada nima bor edi? Javob yo'q. Keyin disk nusxasi flesh diskka ko'chirilgan, u bir xodimdan ikkinchisiga o'tgan, kim qachon ochgani hech qayerda yozilmagan. Ikki oydan keyin sug'urta kompaniyasi "bu fayl aynan o'sha kungi holatmi" deb so'raganda, hech kim tasdiqlay olmaydi.

Ikkala xato ham texnik bilimsizlikdan emas, tartib yo'qligidan. Forensika degani topilgan baytlarni boshqalarga ishonarli qilib ko'rsatish qobiliyati: qanday olindi, o'zgarmadimi, kim ushladi.

## Asosiy g'oya

### Dalil va uning uchuvchanligi

**Raqamli dalil** - savolga javob berishda ishlatiladigan ma'lumot: log, xotira nusxasi, disk image, tarmoq yozuvi. Ularning umri har xil. RFC 3227 yig'ishni eng tez yo'qoladigan manbadan boshlashni tavsiya qiladi. Buni **volatility tartibi** deyiladi:

1. registrlar va kesh;
2. routing va ARP jadvali, process jadvali, kernel statistikasi, xotira;
3. vaqtinchalik fayl tizimlari;
4. disk;
5. tizimga aloqador masofadagi log va monitoring ma'lumoti;
6. fizik konfiguratsiya va tarmoq topologiyasi;
7. arxiv tashuvchilari.

NIST SP 800-86 ham shu mantiqni beradi: ishlab turgan tizimdagi uchuvchan ma'lumot ko'pincha uchuvchan bo'lmagan ma'lumotdan oldin olinadi. Ammo u ustuvorlikni faqat uchuvchanlikka bog'lamaydi: manbaning ehtimoliy qiymati va uni olishga ketadigan mehnat ham hisobga olinadi. Diskdagi log ham qayta yozilishi mumkin, demak "disk barqaror" degani "shoshilmasa ham bo'ladi" degani emas.

Tartib ko'rsatmani beradi, hukmni emas. Masalan, markaziy logning saqlash muddati ertaga tugasa, u beshinchi o'rinda turgan bo'lsa ham bugun eksport qilinadi.

### Nimani qilmaslik kerak

RFC 3227 aniq bir nechta xatoni sanaydi:

- dalil yig'ib bo'lmaguncha tizimni o'chirmang;
- shubhali tizimdagi dasturlarga ishonmang, o'z vositalaringizni himoyalangan tashuvchidan ishga tushiring;
- hamma fayllarning access time qiymatini o'zgartiradigan dastur (masalan `tar` yoki `xcopy`) ishlatmang;
- tarmoqdan uzish ham xavf: ayrim zararli dasturlar tarmoq yo'qolganini sezib dalilni o'chirishi mumkin.

Oxirgi band containment'ni taqiqlamaydi (86-dars). U shuni aytadi: ajratish qarori qabul qilinayotganda xotira va ulanishlar imkon qadar oldin olinsin, bunga vaqt bo'lmasa, yo'qotilayotgan narsa ongli ravishda yozib qo'yilsin.

### Maxfiylik

Dalil yig'ish begona ma'lumotga tegadi: xotirada parollar, pochta va shaxsiy fayllar bo'ladi. RFC 3227 tashkilot va yurisdiksiya maxfiylik qoidalariga rioya qilishni, yig'ilgan ma'lumot unga kirish huquqi bo'lmaganlarga ochilmasligini talab qiladi. Shuning uchun dalil ombori ham himoyalangan tizim: kim ochgani yoziladi.

## Chuqurroq: yig'ish qadamlari va chain of custody

### Yig'ish rejasi

RFC 3227 qadamlari qisqacha: dalil qayerda ekanini sanash, nima tegishli bo'lishi mumkinligini aniqlash, har tizim uchun volatility tartibini belgilash, tashqi o'zgarish yo'llarini yopish, tartib bo'yicha yig'ish, **tizim soati og'ishini** yozish, yana nima dalil bo'lishi mumkinligini so'rash va har qadamni hujjatlashtirish. Odamlarni ham unutmaslik kerak: kim bor edi, nima ko'rdi.

Soat og'ishi alohida muhim (10-dars): og'ish o'lchanmasa, keyin turli manbalar vaqtini birlashtirib bo'lmaydi (102-dars).

### Hash: butunlik tamg'asi

Dalil olinganda uning kriptografik hash'i (masalan SHA-256, FIPS 180-4) hisoblanadi va yoziladi. Keyin har ochishda qayta hisoblash mumkin. Hash mosligi baytlar o'zgarmaganini ko'rsatadi, xolos. U dalil mazmuni rost ekanini, olingan paytdan oldin buzilmaganini yoki yuridik yaroqliligini isbotlamaydi.

RFC 3227 imkon bo'lsa, yig'ilgan dalilning nazorat summasini hisoblash va uni kriptografik imzolashni ham tavsiya qiladi, lekin shu jarayonda dalilning o'zi o'zgarmasligi kerak.

### Chain of custody

**Chain of custody** - dalil bilan bo'lgan hamma narsaning uzluksiz yozuvi. RFC 3227 quyidagilarni hujjatlashtirishni talab qiladi:

| Savol | Misol |
|---|---|
| Qayerda, qachon, kim topdi va yig'di | `app01`, 2026-03-03 08:00 UTC, A.Karimov |
| Kim qayerda ushladi yoki tekshirdi | S.Tursunov, forensika stansiyasi |
| Dalil kimda, qaysi oraliqda, qanday saqlandi | yopiq shkaf, imzo bilan |
| Egalik qachon va qanday o'tdi | qo'ldan-qo'lga, kuzatuv raqami bilan |

Arxiv haqida hujjat umumiy tarqalgan tashuvchi ishlatishni, kirishni qat'iy cheklab yozib borishni va ruxsatsiz kirishni aniqlash mumkin bo'lishini aytadi.

ISO/IEC 27037 aynan shu bosqichlarni (aniqlash, yig'ish, olish, saqlash) qamraydigan xalqaro standart; SWGDE esa amaliy hujjatlar chiqaradi. Tashkilot ichki tartibini yozayotganda ularga qarash foydali, lekin qaysi talab majburiy ekani yurisdiksiya va shartnomaga bog'liq.

### Jurnal o'zi ham himoyalanadi

Oddiy jadvaldagi custody yozuvini kimdir keyin tahrirlashi mumkin. Har yozuvga oldingi yozuv hash'ini qo'shish (20-darsdagi hash zanjiri) tahrirni sezdiradi. Ammo zanjir oxiridan kesilgan yoki boshidan qayta hisoblangan bo'lsa, faqat tashqarida saqlangan oxirgi hash yoki imzo yordam beradi.

### Misol holat: app01 da birinchi soat

Alert: `app01` da yangi `systemd` unit yozilgan va akkaunt shu daqiqalarda ishlagan. Tergovchi qarorlarni ketma-ket qabul qiladi:

| Qadam | Nima qilinadi | Nega shu o'rinda | Nima yoziladi |
|---|---|---|---|
| 1 | Vaqt va soat og'ishi o'lchanadi | Keyin hamma manbani birlashtirish uchun kerak | UTC vaqt, og'ish, o'lchash usuli |
| 2 | Ulanishlar, processlar, imkon bo'lsa xotira | Birinchi yo'qoladigan manba | Buyruq, vosita versiyasi, hash |
| 3 | Containment qarori | Zarar davom etyaptimi yoki yo'qmi | Kim qaror qildi, nima yo'qoladi |
| 4 | Disk yoki snapshot | Barqarorroq, lekin o'zgarishi mumkin | Usul, manifest, saqlash joyi |
| 5 | Markaziy loglar eksporti | Saqlash muddati tugashidan oldin | So'rov, vaqt oralig'i, hash |

Har qadamning natijasi custody jurnaliga tushadi. Uchinchi qadam ikkinchidan keyin turishi ideal holat: agar `app01` shu paytda boshqa serverga ulanayotgan bo'lsa, ajratish birinchi bo'ladi va bu ham yoziladi.

Diqqat qiling: vosita ishga tushirish tizimga o'z izini qo'shadi. Process ro'yxatini olish ham xotirada yangi process, diskda yangi yozuv demak. Buning oldini to'liq olib bo'lmaydi, lekin qaysi buyruq qachon bajarilgani yozilsa, keyin tergovchi o'z izingizni hujumchi izidan ajrata oladi. Shuning uchun terminal sessiyasini yozib oling va buyruqlarni vaqti bilan saqlang.

### Kim dalilga tega oladi

Custody faqat jurnal emas, ruxsat tizimi ham. Kichik jamoada quyidagi qoida yetarli boshlanish: dalil omboriga yozish huquqi yig'uvchiga, o'qish huquqi tergovga tayinlangan ikki-uch kishiga; asl nusxa o'zgarmas rejimda; har kirish alohida jurnalga tushadi. Ombor administratori dalilni ko'ra olmasligi kerak bo'lsa, shifrlash kaliti undan ajratiladi. Bu talab yuridik emas, amaliy: dalilni kim o'zgartirishi mumkinligi savoli keyin albatta beriladi.

Hodisa yopilgandan keyin dalil abadiy saqlanmaydi. Saqlash muddati, yo'q qilish tartibi va huquqiy ushlab qolish (legal hold, 20-dars) oldindan yozilgan bo'lsin, yo'qsa ombor shaxsiy ma'lumot yig'indisiga aylanadi.

Custody yozuvidagi vaqt ham UTC'da bo'lsin va har yozuvda ismdan tashqari rol ko'rsatilsin: olti oydan keyin "Sardor" kim bo'lgani va nega dalilga kirgani tushunarli qolishi kerak.

## Misol: jurnal va zanjir

> **Ta'lim maqsadida.** Server persistence izi va undan yig'iladigan dalil bu yerda faqat sintetik yozuvlar. Ruxsatsiz o'zgartirish Jinoyat kodeksining 278-4-moddasiga tushishi mumkin (kurs talqini); dalil shaxsga doir ma'lumot saqlashi mumkin, uni vakolat va maqsad doirasida yig'ing (O'RQ-547, 10 va 19-moddalar, kurs talqini). Batafsil: 2-dars.

Avval jamoaning tezkor reja ro'yxatini volatility tartibiga keltiramiz. `soc.forensics.volatility` RFC 3227 tartibini saqlaydi.

```soc run
const V = soc.forensics.volatility;
const plan = [
  { nima: "app01 disk image", daraja: 3 },
  { nima: "ochiq ulanishlar va process ro'yxati", daraja: 1 },
  { nima: "markaziy log eksporti", daraja: 4 },
  { nima: "xotira nusxasi", daraja: 1 },
  { nima: "/tmp tarkibi", daraja: 2 },
];
for (const p of [...plan].sort((a, b) => a.daraja - b.daraja)) console.log(`${p.daraja + 1}. ${p.nima.padEnd(38)} | ${V[p.daraja].slice(0, 36)}`);
const off = soc.ir.contain(["power-off"], ["c2"]);
const iso = soc.ir.contain(["isolate-host"], ["c2"]);
console.log(`o'chirish yo'qotadi: ${off.lost.join(", ")}`);
console.log(`tarmoqdan ajratish yo'qotadi: ${iso.lost.length ? iso.lost.join(", ") : "hech narsa"}`);
```

```text
2. ochiq ulanishlar va process ro'yxati   | routing, ARP, process jadvali, kerne
2. xotira nusxasi                         | routing, ARP, process jadvali, kerne
3. /tmp tarkibi                           | vaqtinchalik fayl tizimlari
4. app01 disk image                       | disk
5. markaziy log eksporti                  | masofadagi log va monitoring ma'lumo
o'chirish yo'qotadi: xotira, tarmoq ulanishlari, ishlab turgan processlar
tarmoqdan ajratish yo'qotadi: hech narsa
```

`daraja` raqami `volatility` massividagi indeks. Ro'yxatda xotira va ulanishlar birinchi, markaziy log oxirida. `soc.ir.contain` 86-darsdagi o'quv modeli: unda o'chirish xotirani, ulanishlarni va processlarni yo'qotadi, tarmoqdan ajratish esa yo'qotmaydi. Real hayotda ajratish ham ayrim ulanishlarni uzadi va yuqoridagi "deadman switch" xavfi qoladi, ya'ni model soddaroq.

Endi custody zanjirini yasaymiz va uch xil buzilishni sinaymiz.

```soc run
const F = soc.forensics;
const image = F.sampleDisk(3);
const sha256 = F.acquire(image).sha256;
let chain = F.custody([], { at: "2026-03-03T08:00:00Z", who: "A.Karimov", action: "image olindi", item: "app01-disk", sha256 });
chain = F.custody(chain, { at: "2026-03-03T09:00:00Z", who: "N.Yusupova", action: "qabul qildi", item: "app01-disk", sha256 });
chain = F.custody(chain, { at: "2026-03-03T13:00:00Z", who: "S.Tursunov", action: "tekshirdi", item: "app01-disk", sha256 });
const head = chain[chain.length - 1].hash;
console.log(`hash: ${sha256.slice(0, 16)}...`);
console.log("asl zanjir:", F.verifyChain(chain, head).ok);
const edited = chain.map((e, i) => (i === 1 ? { ...e, who: "B.Aliyev" } : e));
console.log("tahrir:", F.verifyChain(edited, head).problems.map((p) => `${p.index}: ${p.problem}`).join("; "));
const cut = chain.slice(0, 2);
console.log("kesilgan, head'siz:", F.verifyChain(cut).ok);
console.log("kesilgan, head bilan:", F.verifyChain(cut, head).ok);
```

```text
hash: e7ad8d49ca3abf07...
asl zanjir: true
tahrir: 1: yozuv o'zgartirilgan (hash mos emas)
kesilgan, head'siz: true
kesilgan, head bilan: false
```

Uchinchi va to'rtinchi qator darsning asosiy nuqtasi. Kesilgan zanjir ichki jihatdan izchil, shuning uchun `head`siz tekshiruv uni toza deydi. Tashqi nusxa (imzolangan hisobot, alohida tizim, qog'ozdagi imzo) bo'lmasa, bu buzilish ko'rinmaydi. Model hash zanjirini ko'rsatadi; real tizimda yozuvlar imzolanadi va ombor kirishni alohida qayd qiladi.

### Mashq: custody jurnalida uzilishlarni toping

Hash zanjiri yozuv o'zgarmaganini ko'rsatadi, ammo mazmun mantiqiyligini tekshirmaydi: topshirish yozuvi umuman yo'q bo'lsa, zanjir baribir izchil. Shu bo'shliqni funksiya bilan yoping.

```soc run
type Rec = { at: string; action: string; who: string; from?: string; sha256: string };

function auditCustody(records: Rec[]): string[] {
  // TODO: boshlanish, vaqt, hash va egalik uzilishlarini toping
  return [];
}

const h = soc.forensics.acquire(soc.forensics.sampleDisk(1)).sha256;
const records: Rec[] = [
  { at: "2026-03-03T08:00:00Z", action: "yig'ildi", who: "A.Karimov", sha256: h },
  { at: "2026-03-03T09:00:00Z", action: "topshirildi", who: "N.Yusupova", from: "A.Karimov", sha256: h },
  { at: "2026-03-03T13:00:00Z", action: "tekshirildi", who: "S.Tursunov", sha256: h },
];
console.log(auditCustody(records));
```

```soc test
const rec = (hour: string, action: string, who: string, from?: string, sha = "aa") => ({ at: `2026-03-03T${hour}:00Z`, action, who, from, sha256: sha });
check("misoldagi topshirishsiz tekshiruv topiladi", () => auditCustody(records).join() === "2:egasi");
check("toza jurnalda muammo yo'q", () => auditCustody([rec("08:00", "yig'ildi", "a"), rec("09:00", "topshirildi", "b", "a"), rec("10:00", "tekshirildi", "b")]).length === 0);
check("noto'g'ri from va keyingi amal to'g'ri", () => auditCustody([rec("08:00", "yig'ildi", "a"), rec("09:00", "topshirildi", "b", "z"), rec("10:00", "tekshirildi", "b")]).join() === "1:egasi");
check("hash va vaqt birga", () => auditCustody([rec("10:00", "yig'ildi", "a"), rec("09:00", "tekshirildi", "a", undefined, "bb")]).join() === "1:vaqt,1:hash");
check("birinchi yozuv yig'ish emas", () => auditCustody([rec("08:00", "tekshirildi", "a")]).join() === "0:boshlanish");
check("bo'sh jurnal", () => auditCustody([]).length === 0);
```

## Qachon qo'llamaslik kerak

**Har alert uchun to'liq forensik tartib kerak emas.** Bitta foydalanuvchining noto'g'ri parol yozgani uchun xotira nusxasi olish resurs va maxfiylik xarajati. Qancha dalil kerakligi severity va savolga bog'liq (85-dars).

**Dalil yig'ishga containment'ni cheksiz kutdirmang.** Ransomware shifrlayotgan paytda xotirani olish uchun soat sarflash zararni oshiradi. Qaror egasi yo'qotiladigan dalil va davom etayotgan zararni tarozida o'lchaydi va yozadi.

**Hash'ni ishonch o'rniga qo'ymang.** Hujumchi log manbasida yozuvni yig'ishdan oldin o'zgartirgan bo'lsa, hash uni "toza" tamg'alaydi. Manbani boshqa mustaqil manba bilan solishtiring.

**Vakolatingiz bo'lmagan tizimdan dalil yig'mang.** Xodimning shaxsiy telefoni, provayder serveri yoki mijoz tizimi - boshqa egalik va boshqa huquqiy tartib. Yurist va rahbariyatdan yozma ruxsat oling.

**Custody jurnalini "keyin to'ldiramiz" demang.** Xotiradan tiklangan yozuv kuchsiz. Uzilish bo'lsa, eski yozuvni tahrirlamay, sababini yangi yozuv bilan qo'shing.

## Amalda nima qilish kerak

- Har tizim turi (Linux server, Windows stansiya, cloud VM) uchun yig'ish ro'yxatini volatility tartibida oldindan yozing;
- vositalarni himoyalangan tashuvchida tayyorlab qo'ying va ularni hodisadan oldin sinab ko'ring;
- custody shablonida kim, qachon, nima, qayerdan, hash va soat og'ishi ustunlari bo'lsin;
- oxirgi zanjir hash'ini yoki imzolangan hisobotni dalil omboridan alohida joyda saqlang;
- dalilga kirish huquqini cheklang va har ochishni yozing;
- "power-off" tugmasini bosishdan oldin kim qaror qilishi va nima yo'qolishini runbook'ga yozing.

## Xulosa

- Uchuvchan manbadan boshlanadi: ulanish va xotira, keyin disk, keyin masofadagi log; qiymat va mehnat ham hisobga olinadi.
- O'chirish, noma'lum vosita ishlatish va access time'ni buzadigan amallar dalilni yo'qotadi.
- Hash baytlar o'zgarmaganini ko'rsatadi, mazmun rostligini emas.
- Chain of custody kim, qachon, qayerda va qanday egalik qilganini uzluksiz yozadi; kesishni faqat tashqi head yoki imzo ko'rsatadi.
- Keyingi dars diskdan nusxa olish va tekshirishni ko'rsatadi.
