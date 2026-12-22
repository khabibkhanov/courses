---
n: 97
slug: vaqt-belgilari
title: "Fayl vaqt belgilari: MACB, timestomping va ziddiyatlar"
summary: "Linux va NTFS'da fayl vaqtlari nimani bildiradi, qaysi amal qaysisini o'zgartiradi va nega bitta vaqt yetarli dalil emas. Laboratoriyada MACB timeline o'qiysiz, $SI va $FN ziddiyatini topasiz va timestomping belgilarini zararsiz tushuntirishlari bilan baholaysiz."
duration: 45
sources:
  - id: man-inode
    note: "atime, mtime, ctime, btime ma'nolari, nanosekund aniqligi, btime stat orqali qaytmasligi, atime'ni yangilamaslik sozlamalari"
  - id: ms-file-times
    note: "FILETIME (1601 yildan 100 ns), NTFS UTC saqlashi, FAT aniqligi, NTFS access time kechikishi"
  - id: attack-t1070-006
    note: "Timestomping, $SI va $FN farqi, ikkalasini birga o'zgartirish, aniqlash strategiyasi"
  - id: k-ext4
    note: "ext4 inode'da crtime va dtime, qo'shimcha nanosekund maydonlari"
  - id: man-mount
    note: "relatime qoidasi: atime qachon yangilanadi"
quiz:
  - q: "Linux faylida mtime o'tgan yil, ctime esa kecha. Eng to'g'ri talqin qaysi?"
    options:
      - "Mazmun kecha o'zgargan: ctime yangi mazmun yaratilgan payt"
      - "Fayl kecha faqat o'qilgan: o'qish ctime'ni ham yangilaydi"
      - "Kecha faylning metadata'si o'zgargan, buning sababi tekshiriladi"
      - "Fayl tizimi buzilgan: ctime mtime'dan yangi bo'lolmaydi"
    answer: 2
    explain: "ctime - status o'zgarishi vaqti: yozish yoki inode ma'lumoti (egasi, guruh, link soni, mode) o'zgarganda yangilanadi. U 'yaratilgan vaqt' emas. Farqni ruxsat o'zgarishi, ko'chirish yoki mtime'ni orqaga surish izohlashi mumkin."
  - q: "NTFS faylida $SI yaratilgan vaqti $FN yaratilganidan ancha eski. Bu timestomping isbotimi?"
    options:
      - "Yo'q: bu tekshirishga sabab, xulosa uchun qo'shimcha dalil kerak"
      - "Ha: bunday farq faqat timestomping'da bo'ladi"
      - "Yo'q: `$FN` vaqtlari har doim noto'g'ri, shuning uchun tergovda faqat `$SI` olinadi"
      - "Ha: `$FN` o'zgarmaydi, demak `$SI` soxta"
    answer: 0
    explain: "ATT&CK $SI ni foydalanuvchi darajasidan o'zgartirish osonroq ekanini aytadi, lekin $FN ham yadro darajasida yoki nomini o'zgartirish orqali o'zgartirilishi mumkin. Farq - tekshirishga sabab."
  - q: "Faylning access time bir oy oldingi. Fayl shu oy o'qilmaganini bildiradimi?"
    options:
      - "Ha: atime har o'qishda yangilanadi va uni foydalanuvchi o'zgartira olmaydi"
      - "Yo'q: sozlama yoki o'zgartirish sababli o'qish atime'da ko'rinmasligi mumkin"
      - "Faqat Linux'da ha: u yerda `relatime` har o'qishni yozadi, NTFS esa yozmaydi"
      - "Yo'q: atime fayl mazmuni o'zgargandagina yangilanadi, o'qish unga tegmaydi"
    answer: 1
    explain: "noatime bilan mount qilingan tizimda yoki last access o'chirilgan NTFS'da o'qish iz qoldirmaydi, atime'ni o'zgartirish ham mumkin. relatime bir kundan eski atime'ni keyingi o'qishda yangilaydi, shuning uchun avval siyosat tekshiriladi. atime yakka o'zi 'o'qilmagan' ni isbotlamaydi."
  - q: "Ikki fayl nanosekundda ham bir xil vaqt bilan. Keyingi to'g'ri qadam?"
    options:
      - "Ikkalasini zararli deb, dalil nusxasisiz darhol o'chirish"
      - "Vaqt mazmun emas, shuning uchun moslikni e'tiborsiz qoldirish"
      - "Moslikni timestomping isboti deb hisobotga fakt qilib yozish"
      - "Bu bitta amalning izimi yoki ko'chirilgan vaqtmi, loglardan tekshirish"
    answer: 3
    explain: "Bir xil vaqt paket o'rnatish yoki arxivdan ochishda oddiy. Boshqa faylning vaqtini ko'chirish ham mumkin. Jarayon loglari va paket jurnali farqlaydi."
  - q: "Vaqt belgilari haqida qaysi gap to'g'ri?"
    options:
      - "NTFS vaqtlari har doim real vaqtni ko'rsatadi"
      - "Vaqt tizim soatiga bog'liq, shuning uchun mustaqil manba bilan solishtiriladi"
      - "Vaqt UTC'da saqlansa, host soatining og'ishi tahlilga ta'sir qilmaydi"
      - "FILETIME 1970-yildan soniyalarni sanaydi"
    answer: 1
    explain: "UTC mintaqa muammosini yechadi, lekin noto'g'ri sozlangan soatni emas. FILETIME 1601 yildan 100 ns birliklarda sanaydi."
  - q: "Ext4 faylining yaratilgan vaqtini oddiy stat() chaqiruvi bilan olib bo'ladimi?"
    options:
      - "Ha: `st_ctime` yaratilgan vaqt"
      - "Ha: har qanday fayl tizimi btime saqlaydi va `stat()` uni to'rtinchi maydonda qaytaradi"
      - "Yo'q: `statx` yoki forensik vosita kerak"
      - "Yo'q: ext4 yaratilgan vaqtni umuman saqlamaydi, uni faqat paket jurnalidan olish mumkin"
    answer: 2
    explain: "man inode(7): btime stat tuzilmasida yo'q, statx da bor; ayrim fayl tizimlari uni saqlamaydi. ctime status o'zgarishi, yaratilish emas."
task:
  title: "Vaqt belgilarini baholang"
  prompt: |
    `assessTimes(si, fn, volumeCreated)` funksiyasini yozing. `si` va `fn` - `{ m, b }` vaqtlari (ISO matn, 7 kasr xona), `volumeCreated` - volume yaratilgan vaqt. `{ signs, verdict }` qaytaring.

    Belgilar shu tartibda tekshiriladi:
    1. `si-fn-dan-oldin`: `si.b < fn.b`.
    2. `nol-kasr`: `si.m` yoki `si.b` kasr qismi aniq `.0000000`.
    3. `m-b-dan-oldin`: `si.m < si.b`.
    4. `volume-dan-eski`: `si.b < volumeCreated`.

    Hukm: `si-fn-dan-oldin` bor va jami kamida 2 belgi bo'lsa `tekshirish`; boshqa har qanday belgi bo'lsa `kuzatish`; aks holda `belgi-yoq`.
  lang: ts
  starter: |
    type Times = { m: string; b: string };

    function assessTimes(si: Times, fn: Times, volumeCreated: string): { signs: string[]; verdict: string } {
      // TODO: to'rt belgini toping va hukm chiqaring
      return { signs: [], verdict: "belgi-yoq" };
    }

    const v = soc.forensics.volume();
    for (const f of v.files.slice(0, 4)) console.log(f.path.split("/").pop(), assessTimes(f.si, f.fn, v.created).verdict);
  solution: |
    type Times = { m: string; b: string };

    function assessTimes(si: Times, fn: Times, volumeCreated: string): { signs: string[]; verdict: string } {
      const signs: string[] = [];
      if (si.b < fn.b) signs.push("si-fn-dan-oldin");
      if ([si.m, si.b].some((t) => /\.0{7}Z$/.test(t))) signs.push("nol-kasr");
      if (si.m < si.b) signs.push("m-b-dan-oldin");
      if (si.b < volumeCreated) signs.push("volume-dan-eski");
      const verdict = signs.includes("si-fn-dan-oldin") && signs.length >= 2 ? "tekshirish" : signs.length ? "kuzatish" : "belgi-yoq";
      return { signs, verdict };
    }

    const v = soc.forensics.volume();
    for (const f of v.files.slice(0, 4)) console.log(f.path.split("/").pop(), assessTimes(f.si, f.fn, v.created).verdict);
  solutionNotes: |
    - Vaqt matnlari bir xil formatda (UTC, 7 kasr xona), shuning uchun matn solishtirish to'g'ri tartib beradi.
    - Hukm bitta belgiga tayanmaydi: nusxalash `m-b-dan-oldin` ni oddiy holda beradi.
    - "tekshirish" ham isbot emas, faqat navbatdagi qadam.
  checklist:
    - "to'rt belgi to'g'ri aniqlanadi"
    - "nusxalangan fayl tekshirishga chiqmaydi"
    - "bir nechta belgili fayl tekshirishga chiqadi"
    - "toza faylda belgi yo'q"
---

## Muammo

Tergovda `ws-117` dan `yangilovchi.exe` degan fayl topildi. Explorer unda 2019-yil sanasini ko'rsatadi. Junior tahlilchi yozadi: "fayl 2019-yildan beri diskda turgan, hodisaga aloqasi yo'q" va uni ro'yxatdan chiqaradi. Aslida shu fayl bir necha daqiqa oldin paydo bo'lgan, sanasi esa keyin eskiga qo'yilgan.

Teskari xato ham bor: faylni nusxalash yoki arxivdan ochish vaqtlarni g'alati qiladi va jamoa "timestomping" deb yangi hodisa ochadi. Har ikki holatda ham sabab bitta: qaysi vaqt qachon o'zgarishini bilmaslik.

## Asosiy g'oya

### MACB

Fayl tizimida bir faylda bir nechta vaqt bor. Forensik amaliyotda ular **MACB** bilan qisqartiriladi: **M**odified (mazmun), **A**ccessed (o'qish), **C**hanged (metadata), **B**irth (yaratilish).

### Linux

`inode(7)` bo'yicha:

| Vaqt | Qachon yangilanadi | Diqqat |
|---|---|---|
| `st_mtime` | Mazmun o'zgarganda (masalan yozish, `truncate`) | Egasi yoki mode o'zgarishi buni yangilamaydi |
| `st_ctime` | Yozish yoki inode ma'lumoti (egasi, guruh, link soni, mode) o'zgarganda | "Yaratilgan" emas |
| `st_atime` | O'qilganda | `noatime`, `relatime` va boshqa sozlamalar cheklaydi |
| `btime` | Fayl yaratilganda, keyin o'zgarmaydi | `stat()` qaytarmaydi, `statx` kerak; ayrim fayl tizimlarida yo'q |

ext4 inode'da yaratilish vaqti (`crtime`) va o'chirilish vaqti (`dtime`) ham bor; `crtime` oddiy `stat()` da ko'rinmaydi. Qo'shimcha maydonlar nanosekund aniqlik beradi (man sahifasi ext4 uchun 2.6.23 yadrodan).

`mount(8)` bo'yicha yadro 2.6.30 dan beri default `relatime`: access time oldingisi mtime yoki ctime'dan yangi bo'lmasa yoki bir kundan eski bo'lsa yangilanadi. Demak bir kun ichidagi takroriy o'qishlar ko'rinmasligi mumkin. `noatime` esa umuman yangilamaydi. Shuning uchun atime yakka o'zi "o'qilmagan" degan xulosaga asos bo'lmaydi.

### NTFS

Windows vaqtlari **FILETIME** ko'rinishida: 1601-01-01 UTC dan 100 nanosekundlik birliklar soni. NTFS ularni UTC'da saqlaydi, FAT esa mahalliy vaqtda va aniqligi pastroq (yaratilish 10 ms, yozish 2 soniya, access faqat kun). NTFS access time yangilanishini bir soatgacha kechiktirishi mumkin, `NtfsDisableLastAccessUpdate` sozlamasi bilan esa bu yangilanish o'chirilgan bo'lishi ham mumkin.

NTFS'ning MFT yozuvida vaqt ikki joyda turadi: `$STANDARD_INFORMATION` (`$SI`) va `$FILE_NAME` (`$FN`). Explorer va oddiy vositalar `$SI` ni ko'rsatadi.

## Chuqurroq: timestomping va ziddiyatlar

**Timestomping** - fayl vaqtlarini o'zgartirib, uni atrofdagi qonuniy fayllarga o'xshatish (ATT&CK `T1070.006`). Himoyachi uchun muhim faktlar:

- `$SI` ni o'zgartirish eng ko'p uchraydigan usul, chunki uni foydalanuvchi darajasidagi API bilan qilish mumkin;
- `$FN` ni o'zgartirish odatda yadro darajasini yoki faylni ko'chirish/qayta nomlashni talab qiladi;
- hujumchi ikkalasini ham o'zgartirishi mumkin, ya'ni `$SI` va `$FN` mos bo'lishi toza degani emas.

Belgilar:

| Belgi | Nega shubhali | Zararsiz izoh |
|---|---|---|
| `$SI` yaratilgan `$FN` dan oldin | Odatda birga yoziladi | Arxivdan ochish, o'rnatuvchi vaqtni saqlashi |
| Kasr qismi aniq nol | Tabiiy yozuvda 100 ns qiymatlari tasodifiy | Ayrim arxiv formatlari soniyagacha yozadi |
| `m` `b` dan oldin | Fayl "yaratilishidan oldin o'zgargan" | Nusxalash odatda shunday qiladi |
| Volume'dan eski fayl | Volume keyin yaratilgan | Boshqa diskdan ko'chirilgan |

Har qatorning ikkinchi tomoni bor, shuning uchun bu ro'yxat **hukm emas, navbat**: qaysi faylni boshqa manba (process loglari, paket jurnali, EDR hodisasi, `$UsnJrnl` kabi fayl tizimi jurnali) bilan tekshirish kerak.

Linux'da analogi: `mtime` juda eski, `ctime` juda yangi. Vaqtni orqaga surish mtime'ni o'zgartiradi, lekin bu metadata amali ekani uchun ctime o'sha paytga yangilanadi. Bu ham belgi: ruxsat o'zgartirish yoki paket o'rnatish ham shunday manzara beradi.

Vaqtni tekshirishda bitta buyruq yordam beradi:

```bash
stat /etc/cron.d/sys-check
findmnt -o TARGET,VFS-OPTIONS /
```

Birinchisi to'rt vaqtni (mavjud bo'lsa yaratilishni ham) ko'rsatadi, ikkinchisi atime siyosatini. Faylni o'qish atime'ni o'zgartirishi mumkin, shuning uchun imkon bo'lsa image'da ishlang (96-dars).

### Amallar va vaqtlar

Qaysi amal qaysi vaqtni o'zgartirishini bilmasdan talqin qilib bo'lmaydi. Linux uchun `inode(7)` mantiqidan:

| Amal | mtime | ctime | atime |
|---|---|---|---|
| Fayl mazmunini o'zgartirish | yangilanadi | yangilanadi | o'zgarmaydi |
| `chmod`, `chown` | o'zgarmaydi | yangilanadi | o'zgarmaydi |
| Faylni o'qish | o'zgarmaydi | o'zgarmaydi | siyosatga bog'liq |

Nusxalash esa yangi inode yaratadi. Oddiy nusxa vaqtlari yangi, lekin vaqtni saqlaydigan rejimda mtime eskicha qoladi, btime yangi bo'ladi: aynan shu "mtime yaratilishdan oldin" manzarasini beradi. NTFS'da ham shunga o'xshash: nusxada o'zgartirilgan vaqt yaratilgan vaqtdan eski bo'lishi odatiy.

Arxivdan ochish va paket o'rnatish arxiv ichidagi vaqtlarni ko'chiradi. Shuning uchun bitta katalogda yuzlab fayl bir xil eski mtime bilan bo'lsa, bu ko'pincha deploy yoki paket izi. Bitta fayl esa atrofidagilardan keskin farq qilsa, e'tibor shu yerga: bir xil katalogdagi vaqtlar taqsimoti foydali baseline.

### Ziddiyatni yechish tartibi

Ikki manba kelishmasa, "qaysi biri rost" deb emas, "har biri qanday paydo bo'ladi" deb so'rang. Tartib:

1. vaqt mintaqasi va soat og'ishini tekshiring, chunki bu eng arzon izoh;
2. fayl tizimining aniqligi va atime siyosatini hisobga oling;
3. nusxalash, arxiv, o'rnatish kabi zararsiz amallarni paket va deploy jurnalidan qidiring;
4. process loglari yoki EDR'dan faylni kim yaratganini toping;
5. qolgan ziddiyatni hisobotda hal qilinmagan deb qoldiring.

Beshinchi qadam muvaffaqiyatsizlik emas. Tushuntirilmagan farqni bitta chiroyli hikoyaga siqish, keyin qarama-qarshi dalil chiqqanda butun hisobotga ishonchni yo'qotadi (103-dars).

### Katalog bo'yicha baseline

Bitta faylning vaqti kamdan-kam gapiradi, ammo yuzlab fayl orasida farq ko'rinadi. Triage paytida quyidagi savollar tez javob beradi:

- shu katalogdagi fayllarning ko'pi qaysi davrda yaratilgan va ko'rilayotgan fayl undan qanchalik uzoq;
- faylning ctime yoki `$MFT` o'zgarish vaqti hodisa oralig'iga tushadimi;
- shu hash yoki nom boshqa hostlarda qanday vaqt bilan uchraydi;
- katalogning o'z mtime'i fayl qo'shilgan paytni ko'rsatadimi.

Oxirgi savol foydali: katalog mtime'i unda fayl yaratilganda yoki o'chirilganda yangilanadi, ya'ni fayl vaqti orqaga surilgan bo'lsa ham, katalog boshqa narsa aytishi mumkin. Albatta, uni ham o'zgartirish mumkin, lekin har qo'shimcha manba izchil soxtalashtirishni qiyinlashtiradi va ziddiyatni ko'rinadigan qiladi. Real vaqtda esa FIM (57-dars) vaqtga emas, hash o'zgarishiga tayanadi, shuning uchun timestomping uni chalg'itmaydi.

### Hisobotda vaqt qanday yoziladi

"Fayl 05:16 da yaratilgan" degan gap ortida kamida uchta savol bor: qaysi mintaqa, qaysi atribut, qaysi manbaga ko'ra. To'liq yozuv shunday ko'rinadi: "`$FN` yaratilgan vaqti 2026-03-03T05:16:18Z, `ws-117` image'idagi MFT yozuvidan; host soati og'ishi o'lchanmagan". Keyingi o'quvchi bunday gapni tekshira oladi va boshqa manba bilan solishtira oladi.

Aniqlikni ham sun'iy oshirmang. NTFS qiymati yettita kasr xonaga ega, lekin bu soat shunchalik aniq degani emas: tizim soati soniyalar yoki daqiqalarga og'ishi mumkin. Kasr xonalari tartib va "bitta amal izi" uchun foydali, mutlaq vaqt uchun esa og'ish bahosi muhimroq.

Vaqt yo'q yoki ishonchsiz bo'lsa, uni bo'sh qoldiring va sababini yozing. Taxminiy vaqtni o'lchangan vaqtlar qatoriga qo'shish keyin timeline'da sabab-oqibat tartibini teskari qilib qo'yishi mumkin. Tartibni aniqlash uchun ba'zan vaqtdan tashqari belgi yordam beradi: log yozuvlarining ketma-ket raqami, fayl ichidagi ma'lumot yoki bir amal ikkinchisisiz bo'lishi mumkin emasligi (avval fayl paydo bo'ladi, keyin u ochiladi).

## Misol: timeline va belgilar

> **Ta'lim maqsadida.** Vaqtlarni o'zgartirish izi bu yerda sintetik fayl yozuvlarida ko'rsatiladi. Kompyuter axborotini ruxsatsiz o'zgartirish Jinoyat kodeksining 278-4-moddasiga tushishi mumkin (kurs talqini); foydalanuvchi papkalari shaxsga doir ma'lumot saqlaydi, ularni vakolat doirasida o'qing (O'RQ-547, 10-modda, kurs talqini). Batafsil: 2-dars.

`soc.forensics.volume()` NTFS g'oyasi asosidagi kichik model. `macb` bir faylning bir xil vaqtli belgilarini bitta qatorga yig'adi.

```soc run
const F = soc.forensics;
const v = F.volume();
for (const r of F.macb(v)) console.log(`${r.time.slice(0, 19)} ${r.macb} ${r.path.split("/").pop()}${r.deleted ? " (o'chirilgan)" : ""}`);
```

```text
2019-12-07T09:10:00 ma.b yangilovchi.exe
2024-04-01T07:22:11 m.cb notepad.exe
2026-01-12T09:30:05 m... reja-nusxa.xlsx
2026-03-01T04:00:00 ...b reja-nusxa.xlsx
2026-03-01T04:00:00 .ac. reja-nusxa.xlsx
2026-03-02T06:00:13 .a.. notepad.exe
2026-03-03T05:15:42 macb varaqa.docm
2026-03-03T05:16:21 ..c. yangilovchi.exe
2026-03-03T05:20:10 ma.b royxat.txt (o'chirilgan)
2026-03-03T05:22:40 macb arxiv.tmp (o'chirilgan)
2026-03-03T05:31:00 ..c. royxat.txt (o'chirilgan)
2026-03-03T08:02:19 macb eslatma.txt
```

`yangilovchi.exe` ning M, A, B vaqtlari 2019-yilda, C vaqti esa 2026-03-03 05:16:21 da. Birinchi uchtasi "eski fayl" deydi, to'rtinchisi shu kuni nimadir bo'lganini. To'rttala harfi bir vaqtli `macb` qatori (`varaqa.docm`) yangi yaratilgan faylning oddiy ko'rinishi.

Endi har fayl uchun belgilarni va `$FN` bilan solishtirishni ko'ramiz.

```soc run
const F = soc.forensics;
const v = F.volume();
for (const f of v.files) {
  const s = F.timestomp(v, f.path);
  if (s.length) console.log(`${f.path.split("/").pop()}: ${s.length} belgi`);
  for (const x of s) console.log(`   ${x.sign} | zararsiz: ${x.benign}`);
}
const exe = v.files.find((f) => f.path.endsWith("yangilovchi.exe"))!;
console.log(`$SI yaratilgan: ${exe.si.b}`);
console.log(`$FN yaratilgan: ${exe.fn.b}`);
console.log(`FILETIME: ${F.toFiletime(exe.fn.b)}`);
```

```text
notepad.exe: 1 belgi
   $SI yaratilgan vaqti $FN'dagidan oldin | zararsiz: arxivdan ochish, o'rnatuvchi vaqtni saqlashi
reja-nusxa.xlsx: 1 belgi
   o'zgartirilgan vaqt yaratilgandan oldin | zararsiz: faylni nusxalash odatda shunday qiladi
yangilovchi.exe: 3 belgi
   $SI yaratilgan vaqti $FN'dagidan oldin | zararsiz: arxivdan ochish, o'rnatuvchi vaqtni saqlashi
   $SI vaqtida 100 ns qismi aniq nol | zararsiz: ayrim arxiv formatlari va o'rnatuvchilar soniyagacha yozadi
   fayl volume yaratilishidan eski | zararsiz: boshqa diskdan ko'chirilgan bo'lishi mumkin
$SI yaratilgan: 2019-12-07T09:10:00.0000000Z
$FN yaratilgan: 2026-03-03T05:16:18.2207716Z
FILETIME: 134169885782207716
```

`yangilovchi.exe` da uch belgi birga: `$SI` `$FN` dan yillab eski, kasr qismi nol va volume'dan eski. `reja-nusxa.xlsx` da bitta belgi, nusxalash uni oddiy holda beradi. `notepad.exe` esa bitta belgi bilan chiqadi, chunki tizim fayllari o'rnatish paytida vaqtni saqlaydi. Belgilar soni ham hukm emas, faqat navbat.

Model soddalashtirilgan: real `$MFT` da `$FN` qayta nomlashda yangilanadi va yozuvda bir nechta `$FN` bo'lishi mumkin.

### Mashq: vaqt belgilarini baholang

Funksiya bitta belgiga hukm chiqarmasligi kerak.

```soc run
type Times = { m: string; b: string };

function assessTimes(si: Times, fn: Times, volumeCreated: string): { signs: string[]; verdict: string } {
  // TODO: to'rt belgini toping va hukm chiqaring
  return { signs: [], verdict: "belgi-yoq" };
}

const v = soc.forensics.volume();
for (const f of v.files.slice(0, 4)) console.log(f.path.split("/").pop(), assessTimes(f.si, f.fn, v.created).verdict);
```

```soc test
const file = (name: string) => v.files.find((f) => f.path.endsWith(name))!;
const run = (name: string) => assessTimes(file(name).si, file(name).fn, v.created);
const t = (d: string, frac = "1234567") => `2026-03-${d}T10:00:00.${frac}Z`;
check("yangilovchi tekshirishga chiqadi", () => { const r = run("yangilovchi.exe"); return r.verdict === "tekshirish" && r.signs.join() === "si-fn-dan-oldin,nol-kasr,volume-dan-eski"; });
check("nusxalangan jadval faqat kuzatiladi", () => { const r = run("reja-nusxa.xlsx"); return r.verdict === "kuzatish" && r.signs.join() === "m-b-dan-oldin"; });
check("oddiy hujjat toza", () => run("varaqa.docm").verdict === "belgi-yoq");
check("nol kasr yolg'iz o'zi kuzatish", () => { const r = assessTimes({ m: t("03", "0000000"), b: t("02") }, { m: t("02"), b: t("02") }, t("01")); return r.verdict === "kuzatish" && r.signs.join() === "nol-kasr"; });
check("si-fn farqi va nol kasr tekshirish", () => assessTimes({ m: t("03", "0000000"), b: t("02") }, { m: t("04"), b: t("04") }, t("01")).verdict === "tekshirish");
check("faqat si-fn farqi kuzatish", () => assessTimes({ m: t("03"), b: t("02") }, { m: t("04"), b: t("04") }, t("01")).verdict === "kuzatish");
```

## Qachon qo'llamaslik kerak

**Vaqtga yakka dalil sifatida tayanmang.** Tizim soati og'ishi, NTP yo'qligi, qasddan o'zgartirish va fayl tizimi xususiyati vaqtni buzadi. NIST SP 800-86 ham fayl vaqtlari har doim aniq bo'lmasligini eslatadi.

**Atime'ni "kim o'qidi" savoliga ishlatmang.** U kim ekanini aytmaydi va ko'pincha yangilanmaydi.

**$SI va $FN mos degani toza degani emas.** Ikkalasi ham o'zgartirilgan yoki fayl shunchaki yangi bo'lishi mumkin.

**Har ziddiyatni hodisa qilib ochmang.** Paket o'rnatish, backup tiklash va arxiv ochish minglab fayllarda shu belgilarni beradi. Avval baseline va paket jurnali.

**Ishlab turgan tizimda ko'p fayl o'qimang.** Skan atime'ni yangilashi mumkin; dalil uchun image ustida ishlang.

## Amalda nima qilish kerak

- Vaqtni hisobotda UTC va manbasi bilan yozing: "`$SI` yaratilgan", "`$FN` yaratilgan", "ctime";
- har shubhali vaqtni kamida bitta mustaqil manba bilan solishtiring (process logi, paket jurnali, proxy logi);
- host soat og'ishini yozib qo'ying (95-dars);
- Linux serverlarda atime siyosatini inventarga qo'shing;
- aniqlash qoidasiga faqat vaqt emas, jarayon konteksti ham kirsin: kim va qaysi dastur vaqt o'zgartirdi.

## Xulosa

- MACB to'rt xil savolga javob beradi; ctime yaratilish emas, atime o'qishning isboti emas.
- NTFS'da `$SI` va `$FN` ikki to'plam; farq tekshirishga sabab, isbot emas.
- Har belgining zararsiz izohi bor, shuning uchun qaror mustaqil manbalar bilan olinadi.
- Vaqt tizim soatiga bog'liq, hisobotda manbasi va mintaqasi yoziladi.
- Keyingi dars Linux'dagi login, shell, paket va journal artefaktlarini o'qiydi.
