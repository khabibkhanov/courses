---
n: 96
slug: disk-image
title: "Disk image va triage to'plami: nusxalash, write blocker va hash"
summary: "Bit-for-bit disk image va logical nusxa nimani beradi, write blocker nima uchun kerak, image'ni hash va blok hash'lari bilan qanday tekshirish. Laboratoriyada buzilgan va kesilgan nusxada qaysi bloklar ishonchli ekanini aniqlaysiz va triage to'plami bilan to'liq image narxini solishtirasiz."
duration: 45
sources:
  - id: nist-800-86
    note: "Logical backup va bit stream imaging farqi, write blocker, nusxani message digest bilan tekshirish, asl tashuvchini saqlab nusxa ustida ishlash"
  - id: nist-cftt
    note: "Forensik vositalarni (disk imaging, write block) sinash dasturi"
  - id: nist-fips-180-4
    note: "SHA-2 oilasidagi hash algoritmlari; digest xabar o'zgarganini aniqlash uchun"
  - id: swgde
    note: "Yig'ish bo'yicha amaliy hujjatlar to'plami; dars umumiy yo'nalish sifatida tayanadi"
quiz:
  - q: "Fayllarni oddiy nusxalab olgan tahlilchi o'chirilgan faylni topolmadi. Sabab nima?"
    options:
      - "Hash hisoblanmagani uchun o'chirilgan fayl tashlab ketilgan"
      - "Logical nusxa faqat mavjud fayllarni oladi, o'chirilgan qoldiq unga kirmaydi"
      - "Write blocker yo'qligi faylni diskdan o'chirib yuborgan"
      - "O'chirilgan fayl darhol ustiga yoziladi, shuning uchun uni bit stream image ham ololmas edi"
    answer: 1
    explain: "NIST 800-86: logical backup katalog va fayllarni nusxalaydi, o'chirilgan fayllar va slack space'ni emas. Bit stream image bit ma-bit hamma narsani oladi."
  - q: "Image olingandan keyin umumiy SHA-256 mos kelmadi, lekin blok hash'larida faqat bitta blok farq qiladi. Eng to'g'ri harakat?"
    options:
      - "Bitta blok muhim emas, image'ni toza deb hisoblash"
      - "Manifest hash'ini yangisiga almashtirib, mos deb yozish"
      - "Butun image'ni yaroqsiz deb tashlab yuborish"
      - "Farqni yozib, shu blokka tegadigan natijani ishonchsiz deb belgilash"
    answer: 3
    explain: "Blok hash'i zararni lokalizatsiya qiladi: qolgan ma'lumot ishlatilishi mumkin, ammo farq yashirilmaydi. Manifestni 'tuzatish' dalilni soxtalashtirishdir."
  - q: "Write blocker nima qiladi va nimani kafolatlamaydi?"
    options:
      - "Tashuvchiga yozishni to'sadi, lekin hash tekshiruvining o'rnini bosmaydi"
      - "Image'ni yozish paytida avtomatik shifrlaydi"
      - "Diskdagi zararli dasturni ishga tushirmaydi, lekin uni nusxadan ham avtomatik o'chiradi"
      - "Nusxa asl bilan bir xilligini kafolatlaydi, hash kerak emas"
    answer: 0
    explain: "800-86 ta'rifi: saqlash tashuvchisiga yozishni to'sadigan apparat yoki dasturiy vosita. MAC vaqtlari OS keshida o'zgargan ko'rinishi mumkinligi ham o'sha hujjatda aytilgan. Nusxa to'g'riligini baribir hash bilan tekshirasiz."
  - q: "Severity past, 2 TB disk, hozir kerakli javob faqat oxirgi kirishlar. Nima maqsadga muvofiq?"
    options:
      - "Har qanday hodisada faqat to'liq image olib, natijasi chiqquncha boshqa manbaga tegmaslik"
      - "Hostni o'chirib, loglarni keyin olish"
      - "Triage to'plamini yig'ib, cheklovini yozish"
      - "Faqat tizim vaqtini yozib qo'yish"
    answer: 2
    explain: "To'liq image vaqt va joy talab qiladi. Triage to'plami tezroq, lekin unga kirmagan narsa (o'chirilgan fayllar) yo'qolishi mumkin, shuning uchun cheklov yoziladi."
  - q: "Tahlil qayerda bajarilishi kerak?"
    options:
      - "Asl diskda: nusxada tahlil qilinsa, natija dalil hisoblanmaydi"
      - "Tekshirilgan ishchi nusxada, asl va master o'zgarmas saqlanadi"
      - "Ishlab turgan serverning o'zida: u yerda holat eng to'liq va vaqt tejaladi"
      - "Master nusxada: u asl bilan mos, shuning uchun ikkinchi nusxa ortiqcha"
    answer: 1
    explain: "800-86 tahlilni nusxa ustida olib borishni va asl tashuvchi saqlanishini tavsiya qiladi: nusxa buzilsa, undan qayta yaratiladi."
  - q: "Nusxa hajmi manifestdagidan kichik. Bu nimani anglatadi?"
    options:
      - "Disk siqilgan yoki sparse, demak mantiqiy tarkib baribir to'liq"
      - "Hash algoritmi noto'g'ri tanlangan va hajmni boshqacha hisoblagan"
      - "Nusxa to'liq emas: ayrim bloklar yetishmaydi va tekshiruvdan o'tmaydi"
      - "Write blocker bo'sh sektorlarni nusxaga o'tkazmagan"
    answer: 2
    explain: "Hajm mosligi alohida tekshiriladi. Kesilgan image'ning oxirgi bloklari yetishmaydi va ularga tegishli xulosalar qilinmaydi."
task:
  title: "Buzilgan image'da qaysi dalil ishonchli"
  prompt: |
    `reliability(items, manifest, copy)` funksiyasini yozing. `items` - `{ name, offset, length }` ro'yxati (baytlarda). `manifest` - `soc.forensics.acquire` natijasi, `copy` - tekshirilayotgan nusxa. Har item uchun `"ishonchli"` yoki `"buzilgan"` qaytaring: item egallagan bloklarning birortasi ham hash tekshiruvidan o'tmasa yoki nusxada yetishmasa, u buzilgan.

    Ko'mak: `soc.forensics.verifyImage(copy, manifest).bad` buzilgan blok raqamlarini beradi. Blok raqami 0 dan boshlanadi.
  lang: ts
  starter: |
    type Item = { name: string; offset: number; length: number };
    type Manifest = ReturnType<typeof soc.forensics.acquire>;

    function reliability(items: Item[], manifest: Manifest, copy: Uint8Array): Record<string, string> {
      // TODO: verifyImage natijasidagi buzilgan bloklarni item oralig'i bilan solishtiring
      return Object.fromEntries(items.map((it) => [it.name, "ishonchli"]));
    }

    const disk = soc.forensics.sampleDisk(5, 16, 512);
    const manifest = soc.forensics.acquire(disk);
    const copy = disk.slice();
    copy[1100] ^= 1;
    const items = [
      { name: "auth.log", offset: 0, length: 900 },
      { name: "shell-tarix", offset: 1024, length: 400 },
      { name: "arxiv", offset: 4000, length: 1000 },
    ];
    console.log(reliability(items, manifest, copy));
  solution: |
    type Item = { name: string; offset: number; length: number };
    type Manifest = ReturnType<typeof soc.forensics.acquire>;

    function reliability(items: Item[], manifest: Manifest, copy: Uint8Array): Record<string, string> {
      const bad = soc.forensics.verifyImage(copy, manifest).bad;
      const out: Record<string, string> = {};
      for (const it of items) {
        const first = Math.floor(it.offset / manifest.blockSize);
        const last = Math.floor((it.offset + it.length - 1) / manifest.blockSize);
        out[it.name] = bad.some((b) => b >= first && b <= last) ? "buzilgan" : "ishonchli";
      }
      return out;
    }

    const disk = soc.forensics.sampleDisk(5, 16, 512);
    const manifest = soc.forensics.acquire(disk);
    const copy = disk.slice();
    copy[1100] ^= 1;
    const items = [
      { name: "auth.log", offset: 0, length: 900 },
      { name: "shell-tarix", offset: 1024, length: 400 },
      { name: "arxiv", offset: 4000, length: 1000 },
    ];
    console.log(reliability(items, manifest, copy));
  solutionNotes: |
    - Item bir nechta blokni egallashi mumkin: birinchi va oxirgi blok raqamini hisoblang.
    - Oxirgi bayt `offset + length - 1`: chegarada bitta blok ortiqcha olinmasin.
    - Kesilgan nusxada `verifyImage` yetishmayotgan bloklarni ham `bad` ga qo'shadi.
    - "Ishonchli" faqat baytlar manifestga mosligini bildiradi, mazmun rostligini emas.
  checklist:
    - "buzilgan blokka tegadigan item belgilanadi"
    - "blok chegarasida tugaydigan item keyingi blokni olmaydi"
    - "kesilgan nusxada oxirgi itemlar buzilgan chiqadi"
    - "toza nusxada hammasi ishonchli"
---

## Muammo

Avtopark MChJ'da xodimning ish stansiyasi phishing hodisasiga tushgan. Administrator "nusxasini oldim" deydi: u `Documents` papkasini tashqi diskka ko'chirgan. Bir hafta o'tib savol paydo bo'ladi: vaqtinchalik papkadagi arxiv o'chirilgan edi, uni tiklab bo'ladimi? Yo'q, chunki o'chirilgan fayl va bo'sh joydagi qoldiq ko'chirishga kirmagan, asl disk esa qayta o'rnatilib bo'lingan.

Ikkinchi holat: to'liq image olingan, lekin uni ochganda hash mos kelmaydi. Jamoa nima qilishni bilmaydi: hamma narsani tashlaymizmi yoki e'tibor bermaymizmi? Ikkalasi ham noto'g'ri javob.

## Asosiy g'oya

### Ikki xil nusxa

NIST SP 800-86 ikki usulni farqlaydi:

| Usul | Nima oladi | Nimani olmaydi | Narxi |
|---|---|---|---|
| Logical backup | Fayl tizimidagi katalog va fayllar | O'chirilgan fayllar, slack space'dagi qoldiqlar | Kam joy, tez |
| Bit stream imaging (disk image) | Tashuvchining bit ma-bit nusxasi, bo'sh va slack joy bilan | Xotira va diskda hech qachon bo'lmagan ma'lumot | Ko'p joy va vaqt |

Agar dalil intizomiy yoki sud jarayonida kerak bo'lishi mumkin bo'lsa, hujjat bit stream image olishni, asl tashuvchini belgilab xavfsiz saqlashni va barcha keyingi tahlilni nusxada bajarishni tavsiya qiladi. Image yaratish qadamlari yozib boriladi, shunda boshqa tahlilchi xuddi shu nusxani qayta olishi mumkin.

### Write blocker

Diskni kompyuterga ulaganingizda operatsion tizim unga yozishi mumkin: mount, jurnal, access time. **Write blocker** - kompyuterning ulangan saqlash tashuvchisiga yozishini to'sadigan apparat yoki dasturiy vosita. 800-86 shuni ham eslatadi: blocker tashuvchidagi vaqtlarni himoya qiladi, lekin OS ularni xotirada o'zgargan holda ko'rsatishi mumkin.

Vositaga "ishonaman" demang, sinang. NIST'ning CFTT dasturi (Computer Forensics Tool Testing) disk imaging va write block vositalarini sinaydi. Lekin natija muayyan versiya uchun: o'z jamoangizdagi qurilma va versiyani ma'lum sinov diskida tekshiring.

Ishlab turgan server diskini o'chirmasdan olsangiz, blocker yordam bermaydi: tizim o'zi yozmoqda. Bunday nusxa "live" deb belgilanadi va ichida nomuvofiqlik bo'lishi mumkin.

## Chuqurroq: tekshiruv, qisman buzilish va triage to'plami

### Umumiy hash va blok hash'i

Olingan image uchun message digest hisoblanadi va asl bilan solishtiriladi. 800-86 MD5 va SHA-1 ni ko'p ishlatiladigan sifatida sanaydi (hujjat 2006-yilgi); hozir yangi ishda SHA-256 (FIPS 180-4) oqilona tanlov.

Bitta umumiy hash "hammasi mos yoki mos emas" deydi. **Blok hash'lari** (piecewise hashing) esa farq qaysi qismda ekanini ko'rsatadi. Bitta yomon sektor yoki uzilgan uzatish bo'lsa, qolgan 99 foizdan voz kechish shart emas: buzilgan bloklar hisobotda aytiladi va ularga tegadigan xulosalar ishonchsiz deb belgilanadi.

### Sparse va siqish

Katta diskning ko'p qismi nol bloklar bo'ladi. Forensik formatlar ularni ixcham saqlashi mumkin. Tekshiruv baribir mantiqiy to'liq tarkib bo'yicha bo'ladi: ixchamlashtirilgan fayl hash'i emas, ochilgan baytlar hash'i solishtiriladi.

### Triage to'plami

**Triage to'plami** - to'liq image o'rniga savolga javob beradigan tanlab yig'ilgan fayllar: log, konfiguratsiya, persistence joylari, artefaktlar. U tez va kichik, lekin chegarasi aniq: tanlanmagan narsa yo'q. Qaysi savolga javob berishini va nimani qamramaganini yozib qo'ying. Severity yuqori va ildiz sabab noma'lum bo'lsa, to'liq image olish asosliroq.

### Imaging jarayoni qadam-baqadam

Image olish bitta buyruq emas, tartib. Har qadam yozib boriladi:

| Qadam | Nima tekshiriladi | Tez-tez xato |
|---|---|---|
| Tashuvchini aniqlash | Model, seriya raqami, hajm | Noto'g'ri diskni nusxalash |
| Qabul qiluvchi diskni tayyorlash | Toza, manbadan katta | Eski ma'lumot bilan aralashish |
| Write blocker orqali ulash | Yozish to'silgani | Diskni to'g'ridan-to'g'ri ulash |
| Nusxalash va xato jurnali | O'qilmagan sektorlar | Xatoni e'tiborsiz qoldirish |
| Hash va manifest | Umumiy va blok hash'lari | Hash'ni keyinroq hisoblash |
| Asl tashuvchini saqlash | Belgi, muhr, custody yozuvi | Asl diskni qayta ishga qaytarish |

NIST SP 800-86 qabul qiluvchi tashuvchi toza va manbadan sig'imliroq bo'lishini tavsiya qiladi: aks holda eski qoldiq yangi dalilga aralashadi yoki nusxa sig'maydi. Image olinayotgan asl diskda o'qib bo'lmaydigan joy bo'lsa, vosita o'sha joyni to'ldirib davom etishi mumkin; hisobotda qaysi sektorlar o'qilmagani aytiladi.

### Cloud va virtual muhit

Zamonaviy infratuzilmada ko'p "disk" jismoniy emas. VM uchun hypervisor yoki provayder snapshot'i olinadi, keyin undan alohida, ajratilgan tahlil muhitida disk yaratiladi. Bu yerda ham qoidalar o'zgarmaydi: snapshot identifikatori va vaqti yoziladi, unga kirish cheklanadi, tahlil nusxada bo'ladi. Farqi shundaki, write blocker o'rnini ruxsatlar bosadi: snapshot'ni o'zgartirish yoki o'chirish huquqi ko'pchilikda bo'lmasligi kerak. Cloud disk snapshot'iga xotira kirmaydi (ayrim hypervisor'lar VM xotirasini ham saqlay oladi), shuning uchun uni alohida rejalang.

### Natijani o'qish

Tekshiruv natijasi uch xil bo'ladi va har biriga boshqa javob beriladi. To'liq mos kelsa, "nusxa manifestga mos" deb yoziladi, xolos. Qisman buzilgan bo'lsa, buzilgan bloklar ro'yxati, ularning fayl tizimidagi taxminiy joyi va shu joyga tegadigan xulosalar alohida ko'rsatiladi. Hajm mos kelmasa yoki manifest yo'q bo'lsa, nusxa dalil sifatida ishlatilmaydi, asldan qayta olinadi; asl ham yo'q bo'lsa, buni ochiq yozib, natijani faqat yo'naltiruvchi ma'lumot deb belgilang.

### Triage to'plamining tarkibi

To'plam oldindan yozilgan profil bo'lsa, tunda kim yig'ishi ahamiyatsiz bo'ladi. Misol sifatida ikki profil:

| Tizim | Kiradi | Ongli ravishda kirmaydi |
|---|---|---|
| Linux server | auth va journal loglari, `wtmp`, `dpkg.log`, cron va `systemd` unitlari, `authorized_keys`, veb server loglari | Foydalanuvchi ma'lumotlari bazasi, o'chirilgan fayl qoldiqlari |
| Windows stansiya | Event loglar, registry hive'lari, Prefetch, `$MFT`, brauzer yuklamalari ro'yxati | Hujjatlar mazmuni, pochta arxivi |

"Kirmaydi" ustuni muhim: u hisobotga cheklov sifatida ko'chadi va maxfiylik chegarasini ham belgilaydi. Profil har chorakda sinov hostida ishga tushirib tekshirilsin: yo'l o'zgargan, ruxsat yetmagan yoki log boshqa joyga ko'chgan bo'lsa, to'plam jimgina bo'sh chiqadi. Yig'ish natijasida fayllar soni, umumiy hajm, har fayl hash'i va o'qib bo'lmagan fayllar ro'yxati saqlanadi. Oxirgi ro'yxat bo'lmasa, yo'q fayl "hostda bo'lmagan" deb noto'g'ri o'qiladi.

### Saqlash, shifrlash va nusxalar soni

Image olingach ish tugamaydi. Disk nusxasida parollar, sessiya ma'lumotlari, mijozlar fayllari bo'lishi mumkin, ya'ni u manba tizimdan ham sezgirroq obyekt: bitta faylda hammasi jamlangan va endi manbaning ruxsat tizimi uni himoya qilmaydi. Shuning uchun image shifrlangan omborda saqlanadi, kalit dalil bilan bir joyda turmaydi va ko'chirish faqat custody yozuvi bilan bo'ladi.

Amaliy tartib: asl tashuvchi muhrlanadi, birinchi (master) nusxa o'qishga ham kamdan-kam ochiladi, tahlil ikkinchi ishchi nusxada bajariladi. Ishchi nusxa buzilsa yoki vosita uni o'zgartirsa, master'dan qayta yaratiladi va manifest bilan tekshiriladi. Tahlil davomida ajratib olingan fayllar ham alohida hash oladi va qaysi image, qaysi manzildan olingani yoziladi, shunda hisobotdagi har faylni orqaga kuzatish mumkin.

Nusxalar ko'paygan sari yo'q qilish qiyinlashadi. Qaysi nusxa qayerda turganini bitta ro'yxatda yuriting: hodisa yopilib, saqlash muddati tugaganda hammasi shu ro'yxat bo'yicha o'chiriladi va o'chirish ham jurnalga yoziladi.

## Misol: image tekshiruvi

> **Ta'lim maqsadida.** Phishing hodisasidan keyingi disk dalili bu yerda sintetik baytlar. Begona kompyuter axborotini ruxsatsiz nusxalash Jinoyat kodeksining 278-2-moddasiga tushishi mumkin (kurs talqini); diskda shaxsga doir ma'lumot bor, nusxani faqat vakolat doirasida oling (O'RQ-547, 10-modda, kurs talqini). Batafsil: 2-dars.

`soc.forensics.sampleDisk` 16 blokli zararsiz "disk" yasaydi. Manifest olamiz, keyin bir bayti o'zgargan va kesilgan nusxani tekshiramiz.

```soc run
const F = soc.forensics;
const disk = F.sampleDisk(1, 16, 512);
const man = F.acquire(disk);
console.log(`hajm: ${man.size}, blok: ${man.blockSize}, sha256: ${man.sha256.slice(0, 16)}...`);
const flipped = disk.slice();
flipped[1030] ^= 1;
for (const [nom, copy] of [["toza", disk.slice()], ["1 bit o'zgargan", flipped], ["kesilgan", disk.slice(0, 7000)]] as const) {
  const r = F.verifyImage(copy, man);
  console.log(`${nom.padEnd(16)} match=${r.match} hajm=${r.sizeMatch} buzilgan=[${r.bad}] ${r.intact}/${r.total}`);
}
const s = F.sparse(disk);
console.log(`sparse: ${s.stored} bayt saqlanadi, ${s.saved} tejaladi, ${s.extents.length} bo'lak`);
```

```text
hajm: 8192, blok: 512, sha256: 04174fdd651d9de7...
toza             match=true hajm=true buzilgan=[] 16/16
1 bit o'zgargan  match=false hajm=true buzilgan=[2] 15/16
kesilgan         match=false hajm=false buzilgan=[13,14,15] 13/16
sparse: 6656 bayt saqlanadi, 1536 tejaladi, 4 bo'lak
```

Bitta bit umumiy hash'ni butunlay boshqa qiladi, blok ro'yxati esa faqat 2-blokni ko'rsatadi. Kesilgan nusxada oxirgi bloklar (yetishmaydigan va qisman) buzilgan deb chiqadi.

Endi logical nusxa nimani yo'qotishini modeldagi fayl tizimida ko'ramiz va to'liq image narxini hisoblaymiz. Tezlik va hajm parametr: haqiqiy qiymat qurilma va interfeysga bog'liq.

```soc run
const F = soc.forensics;
const v = F.volume();
const logical = v.files.filter((f) => !f.deleted);
console.log(`hamma fayl yozuvi: ${v.files.length}, logical nusxada: ${logical.length}`);
for (const f of v.files.filter((x) => x.deleted)) {
  const r = F.recover(v, f.path);
  console.log(`o'chirilgan: ${f.path.split("/").pop()} -> ${r.status} (qayta egallangan klaster: [${r.reused}])`);
}
const mbps = 200;
for (const [nom, gb] of [["to'liq image 512 GB", 512], ["triage to'plami 3 GB", 3]] as const) {
  console.log(`${nom}: ${((gb * 1000) / mbps / 60).toFixed(1)} daqiqa (${mbps} MB/s)`);
}
```

```text
hamma fayl yozuvi: 7, logical nusxada: 5
o'chirilgan: royxat.txt -> to'liq (qayta egallangan klaster: [])
o'chirilgan: arxiv.tmp -> qisman (qayta egallangan klaster: [9])
to'liq image 512 GB: 42.7 daqiqa (200 MB/s)
triage to'plami 3 GB: 0.3 daqiqa (200 MB/s)
```

Logical nusxada ikkita o'chirilgan fayl umuman yo'q. Bit stream image'da ulardan biri to'liq, ikkinchisi qisman tiklanadi: klasterlaridan biri keyin boshqa faylga berilgan. Demak "o'chirildi" hali "yo'qoldi" degani emas, ammo vaqt o'tgan sari imkon kamayadi. Model fayl tizimi soddalashtirilgan: real NTFS va ext4 da tiklash ancha murakkab, SSD'da esa TRIM tufayli ma'lumot qaytmasligi mumkin.

### Mashq: buzilgan image'da qaysi dalil ishonchli

Image'da bir necha dalil fayli turli manzillarda yotadi. Qaysilari hali ishonchli ekanini blok raqamlaridan aniqlang.

```soc run
type Item = { name: string; offset: number; length: number };
type Manifest = ReturnType<typeof soc.forensics.acquire>;

function reliability(items: Item[], manifest: Manifest, copy: Uint8Array): Record<string, string> {
  // TODO: verifyImage natijasidagi buzilgan bloklarni item oralig'i bilan solishtiring
  return Object.fromEntries(items.map((it) => [it.name, "ishonchli"]));
}

const disk = soc.forensics.sampleDisk(5, 16, 512);
const manifest = soc.forensics.acquire(disk);
const copy = disk.slice();
copy[1100] ^= 1;
const items = [
  { name: "auth.log", offset: 0, length: 900 },
  { name: "shell-tarix", offset: 1024, length: 400 },
  { name: "arxiv", offset: 4000, length: 1000 },
];
console.log(reliability(items, manifest, copy));
```

```soc test
const d2 = soc.forensics.sampleDisk(9, 8, 512);
const m2 = soc.forensics.acquire(d2);
const run = (c: Uint8Array, its: { name: string; offset: number; length: number }[]) => reliability(its, m2, c);
const flip = (at: number) => { const c = d2.slice(); c[at] ^= 1; return c; };
check("misolda faqat shell-tarix buzilgan", () => { const r = reliability(items, manifest, copy); return r["shell-tarix"] === "buzilgan" && r["auth.log"] === "ishonchli" && r["arxiv"] === "ishonchli"; });
check("toza nusxa", () => run(d2.slice(), [{ name: "a", offset: 0, length: 4096 }]).a === "ishonchli");
check("blok chegarasida tugaydi", () => run(flip(512), [{ name: "a", offset: 0, length: 512 }, { name: "b", offset: 512, length: 1 }]).a === "ishonchli");
check("bir necha blokli item", () => run(flip(2000), [{ name: "a", offset: 0, length: 3000 }]).a === "buzilgan");
check("kesilgan nusxa", () => { const r = run(d2.slice(0, 3000), [{ name: "boshi", offset: 0, length: 100 }, { name: "oxiri", offset: 3500, length: 100 }]); return r.boshi === "ishonchli" && r.oxiri === "buzilgan"; });
```

## Qachon qo'llamaslik kerak

**Cloud VM va konteyner uchun "diskni sug'urib olish" yo'q.** Snapshot yoki provayder mexanizmi ishlatiladi va nima olinganini (xotira yo'q, efemer disk yo'qolgan) yozish kerak.

**Shifrlangan disk image'i kalitsiz foydasiz.** Ishlab turgan, ochiq tizimdan kerakli ma'lumotni kalit ochiq paytida olish qarori oldindan rejada bo'lsin.

**Image shoshilinch containment'ni to'xtatmasin.** Soatlab nusxalash davomida hujumchi boshqa hostlarda ishlayotgan bo'lsa, avval ajratish kerak (86-dars).

**"Hash mos" degan xulosani kengaytirmang.** Image asl diskka mosligini ko'rsatadi, disk ichidagi vaqtlar va loglar rostligini emas.

**Ortiqcha yig'ish.** Hodisaga aloqasi yo'q shaxsiy fayllar ham tushgan to'liq disk nusxasi muddatsiz va kirish cheklovisiz saqlanmasin (20-dars).

## Amalda nima qilish kerak

- Qaysi hodisa darajasida to'liq image, qaysisida triage to'plami olinishini oldindan yozing;
- blocker va imaging vositasining versiyasini sinov diskida tekshiring va natijani saqlang;
- har image uchun umumiy SHA-256 va blok hash'i manifestini yarating, manifestni alohida joyda saqlang;
- asl tashuvchi va birinchi nusxani o'zgarmas omborga qo'ying, ishni ikkinchi nusxada bajaring;
- hisobotda usul (live yoki o'chirilgan, logical yoki bit stream) va buzilgan bloklarni ko'rsating;
- xotira kerak bo'lsa, diskdan oldin oling (95-dars).

## Xulosa

- Logical nusxa mavjud fayllarni, bit stream image o'chirilgan qoldiq va bo'sh joyni ham oladi.
- Write blocker tashuvchiga yozishni to'sadi; u hash tekshiruvini almashtirmaydi va live tizimga yordam bermaydi.
- Umumiy hash farqni bildiradi, blok hash'i uning joyini ko'rsatadi: buzilishni yashirmang, cheklab yozing.
- Triage to'plami tez, lekin qamrovi cheklangan; cheklov yoziladi.
- Keyingi dars diskdagi vaqt belgilarini o'qishni o'rgatadi.
