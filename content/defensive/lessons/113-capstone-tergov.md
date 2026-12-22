---
n: 113
slug: capstone-tergov
title: "Capstone: tergov, timeline va ildiz sabab"
summary: "Uch kunlik hodisaning manbalararo timeline'i tuziladi: tashqi manzildan parol tanlash, ichki serverga o'tish, persistence, kalit fayli va cloud chaqiruvlari. Fakt va taxmin ajratiladi, ATT&CK xaritasi tekshiriladi, baseline'dan chetlanish orqali ildiz sabab zanjiri yoziladi."
duration: 60
sources:
  - id: nist-800-86
    note: "Bir nechta manbani korrelyatsiya qilish va hisobotda muqobil izohlarni ko'rib chiqish talabi"
  - id: attack
    note: "Texnika id va nomlari (v20.1): T1110.001, T1078.003, T1021.004, T1053.003, T1098.004, T1543.002, T1552.001, T1078.004, T1087.004, T1580, T1098.001, T1530, T1048.002"
  - id: plaso
    note: "Ko'p manbali vaqt yozuvlarini bitta super timeline'ga birlashtirish g'oyasi (102-dars)"
  - id: nist-61r3
    note: "RS.AN-03 (voqealar ketma-ketligi va ildiz sabab), RS.AN-06 (amallar yozuvi), RS.AN-07 (hodisa ma'lumoti butunligi)"
  - id: aws-cloudtrail
    note: "CloudTrail yozuvi nimani qayd etadi: chaqiruv, identity, manba manzili; S3 object amallari data event"
quiz:
  - q: "`auditd` `/home/deploy/.aws/credentials` o'qilganini, ikki daqiqadan keyin `app01` dan `203.0.113.50` ga 4200 baytlik ulanishni, 17 soatdan keyin shu manzildan `ci-deployer` chaqiruvlarini ko'rsatdi. Qaysi gap fakt?"
    options:
      - "Hujumchi kalitni `app01` dagi `credentials` faylidan o'g'irlab, cloud'ga kirgan"
      - "4200 baytlik ulanishda aynan shu access key bo'lgan"
      - "Fayl `deploy` sessiyasida ochilgan, keyin tashqi ulanish bo'lgan"
      - "`ci-deployer` chaqiruvlarini `app01` ning o'zi yuborgan"
    answer: 2
    explain: "Fayl ochilishi va ulanish yozilgan. Ulanish mazmuni ko'rinmaydi, shuning uchun kalit shu yo'l bilan chiqqani taxmin: kuchli, lekin isbotlanmagan."
  - q: "Baseline bo'yicha `deploy` har doim `10.20.20.40` dan `publickey` bilan kirgan. 22:06 da `password` bilan kirish bo'ldi. Bu nimani beradi?"
    options:
      - "Odatdan chetlanish: tekshirishga asos va ildiz sababga ishora beradi"
      - "Buzilish isboti: odatdan tashqari har kirish hujumchiniki"
      - "Hech narsa: akkaunt o'sha, usul o'zgarishi ahamiyatsiz"
      - "Faqat `sshd` sozlamasi xatosi, tergovga aloqasi yo'q"
    answer: 0
    explain: "Parol qabul qilingani server parol autentifikatsiyasiga ruxsat berganini ko'rsatadi. Chetlanishning o'zi esa begona qo'l bo'lganini isbotlamaydi, uni manba, urinishlar va keyingi harakatlar bilan birga o'qiysiz."
  - q: "`www` da kirishdan keyin auditd yozuvi yo'q. Hisobotda qanday yoziladi?"
    options:
      - "`www` da `sudo id` dan keyin boshqa harakat bo'lmagan, hujum `app01` ga ko'chgan"
      - "Hujumchi `www` da auditd'ni o'chirgan, shuning uchun yozuv qolmagan"
      - "Yozilmaydi: asosiy ta'sir `app01` da bo'lgani uchun `www` dagi bo'shliq ahamiyatsiz"
      - "`www` dagi keyingi harakatlarni bu ma'lumotdan aniqlab bo'lmaydi"
    answer: 3
    explain: "Yozuv yo'qligi harakat yo'qligini isbotlamaydi. Sababi ham noma'lum: qoida qamramagan yoki yozuv yetib kelmagan bo'lishi mumkin."
  - q: "Ildiz sabab sifatida qaysi ifoda foydali?"
    options:
      - "Hujumchi tajribali bo'lib, odatiy himoyani chetlab o'tishni bilgan"
      - "`deploy` ochiq SSH'da parol bilan kirib, root'gacha yeta olgan"
      - "Akkaunt egasi parolni yomon tanlagan va xavfsizlik o'qishidan o'tmagan"
      - "Monitoring sekin ishlagan va navbatchi alertni kech ochgan, shuning uchun kirildi"
    answer: 1
    explain: "Foydali ildiz sabab o'zgartiriladigan shartlarni nomlaydi. Odamni ayblash yoki tashqi aktyor sifati hech qaysi nazoratni ko'rsatmaydi (94-dars)."
  - q: "Laboratoriya `app01` dan `203.0.113.50` ga ulanishni `T1041` (Exfiltration Over C2 Channel) deb belgilagan. Tahlilchi nima qilishi kerak?"
    options:
      - "`truth` javob kaliti dalildan ustun deb belgini ko'chirish"
      - "Mazmuni shifrlangan ulanishni timeline'dan olib tashlash"
      - "Faktni va ehtimolni alohida yozib, `T1041` ni hozircha qo'ymaslik"
      - "Port 443 C2 ga xos deb, har tashqi ulanishga `T1041` yozish"
    answer: 2
    explain: "`T1041` mavjud C2 kanali orqali chiqarishni anglatadi. Bitta qisqa ulanish C2 kanalini ko'rsatmaydi. ATT&CK belgisi dalilni almashtirmaydi."
task:
  title: "Baseline'dan chetlanuvchi kirishlar"
  prompt: |
    `deviations(history, current)` funksiyasini yozing. Kirish `host`, `src`, `method` maydonlaridan iborat. `current` ichidan `history` da shu uch maydon birgalikda uchramagan kirishlar tartibini saqlagan holda qaytsin.

    Starter bo'sh massiv qaytaradi. Testlar usul, manba va host o'zgarishlarini alohida tekshiradi.
  lang: ts
  starter: |
    type Login = { host: string; src: string; method: "password" | "publickey" };

    function deviations(history: Login[], current: Login[]): Login[] {
      // TODO: current ichidan baseline'da uchramagan kirishlarni qaytaring.
      // Baseline kaliti: host, manba va usul birgalikda.
      return [];
    }

    const d = soc.capstone().dataset;
    const logins = d.of("linux").filter((e) => e.user === "deploy" && String(e.data.message).startsWith("Accepted"))
      .map((e) => ({ time: e.time, host: e.host!, src: e.src!, method: String(e.data.message).split(" ")[1] as Login["method"] }));
    const before = logins.filter((l) => l.time < "2026-03-03T12");
    const after = logins.filter((l) => l.time >= "2026-03-03T12");
    console.log(deviations(before, after).map((l) => `${l.method} ${l.src} -> ${l.host}`));
  solution: |
    type Login = { host: string; src: string; method: "password" | "publickey" };

    function deviations(history: Login[], current: Login[]): Login[] {
      const key = (l: Login) => `${l.host}|${l.src}|${l.method}`;
      const seen = new Set(history.map(key));
      return current.filter((l) => !seen.has(key(l)));
    }

    const d = soc.capstone().dataset;
    const logins = d.of("linux").filter((e) => e.user === "deploy" && String(e.data.message).startsWith("Accepted"))
      .map((e) => ({ time: e.time, host: e.host!, src: e.src!, method: String(e.data.message).split(" ")[1] as Login["method"] }));
    const before = logins.filter((l) => l.time < "2026-03-03T12");
    const after = logins.filter((l) => l.time >= "2026-03-03T12");
    console.log(deviations(before, after).map((l) => `${l.method} ${l.src} -> ${l.host}`));
  solutionNotes: |
    - Kalit uch maydondan yasaladi: faqat manbaga qarasangiz, shu manzildan parol bilan kirish ko'rinmaydi.
    - `history` hodisadan oldingi toza oraliq bo'lishi kerak, aks holda hujumchi kirishi "normal" bo'lib qoladi.
    - Qisqa baseline yolg'on chetlanish beradi: laboratoriyada `db01` ham chiqadi, chunki yarim kunlik tarixda u yo'q.
  checklist:
    - "Kalit host, manba va usuldan iborat"
    - "Baseline'da bor kirish qaytmaydi"
    - "Qaytgan ro'yxat tartibi saqlanadi"
    - "Baseline oralig'i hodisadan oldin ekanini tekshirdim"
---

## Muammo

112-darsda zanjirning halqalari topildi. Endi rahbar uch savol beradi: qachon boshlangan, qanday kirilgan va nega mumkin bo'ldi. Halqalarni yonma-yon sanash javob emas. "Parol tanlandi, keyin kalit o'g'irlandi" degan hikoya silliq eshitiladi, lekin har bir "keyin" va "shuning uchun" ortida yozuv bo'lishi kerak. Aks holda birinchi savolda hikoya sochiladi: kalit haqiqatan shu fayldan chiqqanini kim isbotladi?

Tergov uchta mahsulot beradi: vaqt bo'yicha tartiblangan voqealar, har birida fakt yoki taxmin belgisi, va o'zgartirish mumkin bo'lgan ildiz sabab.

## Asosiy g'oya

### Timeline va dalil

800-61r3 `RS.AN-03` voqealar ketma-ketligini va ildiz sababni aniqlashni talab qiladi, `RS.AN-07` esa hodisa ma'lumotining butunligi va kelib chiqishi saqlanishini. 800-86 bir nechta manbani solishtirishni tavsiya qiladi: tarmoq yozuvi voqeani hostga, host audit yozuvi esa akkauntga bog'laydi. Bitta manbaning o'zi ko'pincha yarim javob beradi.

Timeline'da har satr to'rt narsani ko'rsatadi: UTC vaqt, manba, host va kuzatilgan narsa. Talqin satrga qo'shilmaydi. "Hujumchi kalitni o'g'irladi" timeline satri emas; "`/home/deploy/.aws/credentials` ochildi" timeline satri.

### Fakt, taxmin, noma'lum

| Toifa | Misol | Nima talab qilinadi |
|---|---|---|
| Fakt | `203.0.113.20` dan `deploy` uchun parol qabul qilingan | manba yozuvi va uning havolasi |
| Taxmin | `app01` ga o'tish ayni hujumchining davomi | ishonch darajasi va muqobil izoh |
| Noma'lum | `www` da kirishdan keyin yana nima bajarilgan | qaysi manba javob bera olardi |

Muqobil izoh rasmiyat emas. `app01` ga kirish qonuniy tekshiruv bo'lishi mumkin edi. Uni rad etadigan dalillar: manba `www` (odatiy manba emas), usul parol (odatiy usul emas) va 20 daqiqadan keyin persistence yozuvlari (8 va 103-darslar).

## Chuqurroq: vaqt va ildiz sabab

### Vaqt tartibi

Manbalar bitta soatga qo'yilmasa, timeline noto'g'ri sabab ko'rsatadi (10-dars). Model barcha vaqtni UTC'da bir soatdan beradi. Real tizimda avval har manba soatining og'ishini o'lchang va tuzatgan qiymatni hisobotda yozing (102-dars). Plaso kabi vositalar ko'p manbadan super timeline yasaydi, lekin ular ham siz bergan vaqtga ishonadi.

### Ildiz sabab bitta emas

"Kuchsiz parol" to'liq javob emas. Zanjirni "nega?" savoli bilan davom ettiring va har halqada buzilgan nazoratni nomlang:

1. Kirildi, chunki internetga ochiq SSH parol bilan kirishga ruxsat bergan.
2. Parol topildi, chunki 140 urinish davomida manba to'xtatilmagan.
3. Ichkariga o'tildi, chunki DMZ'dagi `www` serverlar zonasidagi `app01` ga SSH ocha olgan (42-dars) va akkaunt ikkala joyda parol bilan ishlagan.
4. Persistence yozildi, chunki sessiya root huquqiga yetgan.
5. Cloud ochildi, chunki uzoq muddatli kalit serverdagi faylda turgan.

Har satr o'zgartirilishi mumkin bo'lgan shart. Bittasi yopilsa ham zanjir uzilar edi, shuning uchun choralar rejasi (115-dars) beshalasiga javob beradi.

### Gipotezani rad etishga urinib ko'ring

Tergovda eng ko'p uchraydigan xato birinchi hikoyaga mos yozuvlarni yig'ish. Teskarisini qiling: har gipoteza uchun uni yiqitadigan yozuv qanday bo'lardi, shuni oldindan yozing (8-dars).

| Gipoteza | Uni yiqitadigan yozuv | Natija |
|---|---|---|
| `deploy` kirishi rejali deploy | chipta va CI jurnalidagi mos ish | tasdiq yo'q, manba va usul odatiy emas |
| `app01` dagi fayllar konfiguratsiya boshqaruvidan | shu vositaning ishlagan yozuvi va repozitoriydagi fayl | fayllar `deploy` sessiyasida, parol bilan kirishdan keyin yozilgan |
| Cloud chaqiruvlari yangi CI runner'dan | platforma jamoasining yangi manzil haqidagi tasdig'i | tasdiq yo'q, `userAgent` ham boshqa |

"Tasdiq yo'q" rad etishning kuchsiz shakli. Kartaga kimdan so'ralgani va javob qachon kutilayotgani yoziladi. `userAgent` ham isbot emas, uni mijoz tomoni yuboradi, lekin odatiy qiymatdan farqi yana bitta mustaqil belgi.

### Ta'sirni alohida aniqlang

"Kirildi" va "ma'lumot olindi" ikki xil da'vo. CloudTrail yozuvida chaqiruv, identity, manba manzili va so'rov parametrlari bor: modelda 60 ta `GetObject` `avtopark-hisobotlar` bucket'iga qaratilgan va xato kodisiz. Bu 60 obyekt o'qishga so'ralib, rad etilmaganini ko'rsatadi. Obyektlar ichida nima borligi, unda shaxsga doir ma'lumot bormi, degan savolga log javob bermaydi: bucket egasi obyekt kalitlari ro'yxatini tekshiradi. Shu javobdan xabar berish qarori va 115-darsdagi hisobotning "ta'sir" bo'limi chiqadi.

### Noma'lumni qaysi artefakt yopadi

Loglar tugagan joyda host artefaktlari boshlanadi. Har noma'lum savolga javob berishi mumkin bo'lgan manbani oldindan yozing, shunda containment paytida uni yo'qotib qo'ymaysiz.

| Noma'lum | Nima javob berishi mumkin | Cheklov |
|---|---|---|
| `www` da kirishdan keyin nima bajarilgan | shell tarixi, `journal`, disk image | tarix o'chirilishi yoki yozilmasligi mumkin (98-dars) |
| Persistence fayllari ichida nima bor | disk image, fayl vaqt belgilari | mazmun tahlili izolyatsiyada (60, 97-darslar) |
| `net-helper` ishga tushgach nima qilgan | xotira nusxasi, process va ulanishlar | o'chirilgan hostda xotira yo'q (100-dars) |
| Sessiyada qaysi buyruqlar `root` bilan bajarilgan | `auditd` execve yozuvlari | faqat qoida yoqilgan bo'lsa |

Bu jadval tergovni cheksiz qilish uchun emas. Qaysi savolning javobi qarorni o'zgartirsa (masalan yana bir host buzilganmi), o'shanisi birinchi tekshiriladi.

## Misol: to'liq zanjir

> **Ta'lim maqsadida.** Parol tanlash, ichki hostga o'tish, persistence yozuvlari va cloud kalitidan foydalanish izi bu yerda sintetik log sifatida berilgan. Bunday amallarni ruxsatsiz bajarish Jinoyat kodeksining 278-2 (Kompyuter axborotidan ruxsatsiz foydalanish) va 278-4 (Kompyuter axborotini modifikatsiyalashtirish) moddalari doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Ma'lum obyektlar bo'yicha yozuvlarni yig'ib, ketma-ket takrorlarni bitta qatorga qisqartiramiz:

```soc run
const d = soc.capstone().dataset;
const ips = ["203.0.113.20", "203.0.113.50"];
const day = "2026-03-03T22:00:00Z";
const rows = d.events.filter((e) =>
  e.time >= "2026-03-03T22" && (
    ips.includes(e.src!) || ips.includes(e.dst!) ||
    (e.host === "www" && e.user === "deploy") ||
    (e.host === "app01" && ["auditd", "linux"].includes(e.source)) ||
    (e.source === "flow" && e.src === "10.20.1.10")) && !(e.host === "app01" && e.time > "2026-03-04") && !(e.host === "www" && e.time > "2026-03-04"));
const what = (e: any) => e.source === "cloudtrail" ? `${e.data.eventName}${e.data.errorCode ? " AccessDenied" : ""}`
  : e.source === "auditd" ? (e.data.name ?? e.data.argv.join(" "))
  : e.source === "flow" ? `${e.src} -> ${e.dst}:${e.data.id_resp_p}, ${e.data.orig_bytes} B`
  : String(e.data.message).replace(/ port.*| for invalid.*/, "").replace(/.*COMMAND=/, "sudo ");
// Ketma-ket bir xil yozuvlarni bitta qatorga yig'amiz.
const out: { t: string; src: string; host: string; what: string; n: number }[] = [];
for (const e of rows) {
  const r = { t: e.time.slice(5, 19).replace("T", " "), src: e.source, host: e.host ?? "-", what: what(e), n: 1 };
  const last = out[out.length - 1];
  if (last && last.what === r.what && last.host === r.host) last.n++; else out.push(r);
}
for (const r of out) console.log(`${r.t} | ${r.src.padEnd(10)} | ${r.host.padEnd(5)} | ${r.what}${r.n > 1 ? ` (x${r.n})` : ""}`);
```

```text
03-03 22:00:01 | linux      | www   | Failed password for deploy from 203.0.113.20 (x140)
03-03 22:06:32 | linux      | www   | Accepted password for deploy from 203.0.113.20
03-03 22:06:58 | linux      | www   | sudo /usr/bin/id
03-03 22:20:00 | linux      | app01 | Accepted password for deploy from 10.20.1.10
03-03 22:20:00 | flow       | www   | 10.20.1.10 -> 10.20.20.20:22, 90000 B
03-03 22:40:00 | auditd     | app01 | /etc/cron.d/sys-check
03-03 22:40:40 | auditd     | app01 | /home/deploy/.ssh/authorized_keys
03-03 22:41:35 | auditd     | app01 | /etc/systemd/system/net-helper.service
03-03 22:41:50 | auditd     | app01 | systemctl enable --now net-helper.service
03-03 22:50:00 | auditd     | app01 | /home/deploy/.aws/credentials
03-03 22:52:00 | flow       | app01 | 10.20.20.20 -> 203.0.113.50:443, 4200 B
03-04 16:00:00 | cloudtrail | -     | GetCallerIdentity
03-04 16:00:20 | cloudtrail | -     | ListUsers AccessDenied
03-04 16:00:23 | cloudtrail | -     | ListRoles
03-04 16:00:26 | cloudtrail | -     | DescribeInstances AccessDenied
03-04 16:00:29 | cloudtrail | -     | ListBuckets AccessDenied
03-04 16:00:32 | cloudtrail | -     | GetAccountSummary
03-04 16:00:35 | cloudtrail | -     | ListSecrets AccessDenied
03-04 16:00:38 | cloudtrail | -     | DescribeDBInstances AccessDenied
03-04 16:02:00 | cloudtrail | -     | CreateAccessKey
03-04 16:03:20 | cloudtrail | -     | GetObject (x60)
```

Zanjir uch qismdan iborat: 3-mart kechasi serverlar, 22:52 da tashqi manzilga ulanish va 17 soatdan keyin cloud. Oradagi bo'shliq muhim: tergovga turtki cloud signali bo'lgan, shu bilan cheklangan tahlilchi serverlardagi birinchi qismni umuman qidirmasligi mumkin edi. `www` va `app01` dagi voqealar orasida esa bor-yo'g'i 14 daqiqa.

```mermaid
flowchart LR
  A["203.0.113.20"] -->|"parol tanlash"| B["www (deploy)"]
  B -->|"SSH parol bilan"| C["app01 (deploy)"]
  C --> D["persistence: 3 fayl"]
  C --> E["credentials fayli"]
  E -.->|"taxmin"| F["203.0.113.50"]
  F --> G["cloud: kalit va S3"]
```

Uzuq chiziq ataylab: `credentials` faylidan cloud chaqiruvigacha bo'lgan bog'lanish taxmin. Dalillar kuchli (fayl ochilgan, ikki daqiqadan keyin shu manzilga ulanish, keyin o'sha manzildan chaqiruvlar), ammo ulanish shifrlangan va mazmuni ko'rinmaydi.

### Baseline, huquq va ko'r joy

```soc run
const d = soc.capstone().dataset;
const logins = d.of("linux").filter((e) => e.user === "deploy" && String(e.data.message).startsWith("Accepted"));
const by = soc.groupBy(logins, (e) => `${String(e.data.message).split(" ")[1].padEnd(9)} ${String(e.src).padEnd(13)} -> ${e.host}`);
for (const [k, es] of by) console.log(k.padEnd(36), es.length, "marta, birinchi:", es[0].time.slice(5, 16));
console.log("mon01 manzili:", soc.asset("mon01")!.ip, "| www manzili:", soc.asset("www")!.ip);

const audit = d.of("auditd").filter((e) => e.host === "app01" && e.time.startsWith("2026-03-03T22"));
for (const e of audit) console.log(e.time.slice(11, 19), "auid", e.data.auid, "uid", e.data.uid, e.data.exe);
console.log("www auditd, 03-03 22:00 dan 03-04 gacha:", d.of("auditd").filter((e) => e.host === "www" && e.time > "2026-03-03T22" && e.time < "2026-03-04").length);

const r = soc.capstone().check({ ip: "203.0.113.20", host: "www", account: "deploy", login: "2026-03-03T22:06:32Z", method: "T1110.001", pivot: "app01",
  persistence: "/etc/cron.d/sys-check, /home/deploy/.ssh/authorized_keys, /etc/systemd/system/net-helper.service",
  secret: "/home/deploy/.aws/credentials", cloudip: "203.0.113.50", newkey: "zaxira-admin", bucket: "avtopark-hisobotlar", objects: "60" });
console.log(`javoblar: ${r.score}/${r.total}`);
```

```text
publickey 10.20.20.40   -> www       4 marta, birinchi: 03-03T05:19
publickey 10.20.20.40   -> app01     3 marta, birinchi: 03-03T07:53
password  203.0.113.20  -> www       1 marta, birinchi: 03-03T22:06
password  10.20.1.10    -> app01     1 marta, birinchi: 03-03T22:20
publickey 10.20.20.40   -> db01      5 marta, birinchi: 03-04T05:17
mon01 manzili: 10.20.20.40 | www manzili: 10.20.1.10
22:40:00 auid 1002 uid 0 /usr/bin/tee
22:40:40 auid 1002 uid 0 /usr/bin/tee
22:41:35 auid 1002 uid 0 /usr/bin/tee
22:41:50 auid 1002 uid 0 /usr/bin/systemctl
22:50:00 auid 1002 uid 1002 /usr/bin/cat
www auditd, 03-03 22:00 dan 03-04 gacha: 0
javoblar: 12/12
```

Ikki xulosa. Odatda `deploy` `mon01` (`10.20.20.40`) dan `publickey` bilan kiradi; hodisada esa ikki marta `password`, yangi manbalardan. `app01` dagi yozuvlarda `auid` 1002 (kirgan akkaunt) va `uid` 0 (root): `deploy` sessiyasi root huquqi bilan fayl yozgan. Kalit fayli esa `uid` 1002 bilan o'qilgan. `www` auditd'ida esa kirishdan keyingi oraliqda birorta yozuv yo'q: u yerda `sudo id` satridan boshqa nima bo'lgani noma'lum.

Oxirgi satr o'n ikki savolli kalit bilan solishtirdi. Real tergovda bunday kalit yo'q. Kodni ishga tushirishdan oldin javoblaringizni o'zingiz yozib chiqing.

### ATT&CK xaritasi

| Kuzatilgan fakt | Texnika |
|---|---|
| Bir akkauntga 140 xato parol | `T1110.001` Password Guessing |
| Topilgan akkaunt bilan kirish | `T1078.003` Local Accounts |
| `www` dan `app01` ga SSH | `T1021.004` SSH |
| `cron.d` fayli | `T1053.003` Cron |
| `authorized_keys` fayli | `T1098.004` SSH Authorized Keys |
| `.service` fayli va `enable --now` | `T1543.002` Systemd Service |
| Kalit fayli o'qilishi | `T1552.001` Credentials In Files |
| Notanish manzildan cloud kaliti | `T1078.004` Cloud Accounts |
| `ListUsers`, `ListRoles` | `T1087.004` Cloud Account |
| Instance, bucket, baza ro'yxatlari | `T1580` Cloud Infrastructure Discovery |
| `CreateAccessKey` | `T1098.001` Additional Cloud Credentials |
| 60 ta `GetObject` | `T1530` Data from Cloud Storage |

4200 baytlik ulanishni laboratoriya `T1041` deb belgilagan, lekin bu texnika mavjud C2 kanali orqali chiqarishni anglatadi, bunday kanal yozuvlarda ko'rinmaydi. `net-helper` xizmati C2 agenti bo'lishi ham mumkin edi, lekin flow yozuvi ulanishni qaysi process ochganini aytmaydi. Keyinroq kalit shu ulanishda chiqqani va C2 kanali bo'lmagani tasdiqlansa, mosroq nomzod `T1048.002` (Exfiltration Over Asymmetric Encrypted Non-C2 Protocol) bo'ladi. Hozir esa chiqarishning o'zi taxmin, shuning uchun hisobotda "shifrlangan ulanish, mazmuni noma'lum; kalit chiqarilgan bo'lishi mumkin" deb yozing. Xuddi shu ehtiyotkorlik razvedka chaqiruvlariga ham tegishli: bitta texnikaga hammasini sig'dirmang.

### Mashq: chetlanishni topish

Baseline solishtiruvini funksiyaga aylantiring. Starter ma'lumotida tarix 3-mart tushgacha olingan.

```soc run
type Login = { host: string; src: string; method: "password" | "publickey" };

function deviations(history: Login[], current: Login[]): Login[] {
  // TODO: current ichidan baseline'da uchramagan kirishlarni qaytaring.
  // Baseline kaliti: host, manba va usul birgalikda.
  return [];
}

const d = soc.capstone().dataset;
const logins = d.of("linux").filter((e) => e.user === "deploy" && String(e.data.message).startsWith("Accepted"))
  .map((e) => ({ time: e.time, host: e.host!, src: e.src!, method: String(e.data.message).split(" ")[1] as Login["method"] }));
const before = logins.filter((l) => l.time < "2026-03-03T12");
const after = logins.filter((l) => l.time >= "2026-03-03T12");
console.log(deviations(before, after).map((l) => `${l.method} ${l.src} -> ${l.host}`));
```

```soc test
const k = (host: string, src: string, method: "password" | "publickey") => ({ host, src, method });
const base = [k("h1", "10.0.0.1", "publickey"), k("h2", "10.0.0.1", "publickey")];
check("baseline'dagi kirish chetlanish emas", () => deviations(base, [k("h1", "10.0.0.1", "publickey")]).length === 0);
check("usul o'zgarsa chetlanish", () => deviations(base, [k("h1", "10.0.0.1", "password")]).length === 1);
check("manba o'zgarsa chetlanish", () => deviations(base, [k("h2", "10.0.0.9", "publickey")]).length === 1);
check("boshqa hostga yangi yo'l chetlanish", () => deviations(base, [k("h3", "10.0.0.1", "publickey")]).length === 1);
check("faqat chetlanishlar qaytadi", () => deviations(base, [base[0], k("h1", "203.0.113.9", "password"), base[1]]).map((x) => x.src).join() === "203.0.113.9");
```

To'g'ri yechim `db01` dagi qonuniy kirishlarni ham chiqaradi: yarim kunlik tarix ularni ko'rmagan. Real tizimda baseline haftalar bo'yicha quriladi va hodisa oralig'i undan chiqarib tashlanadi (29-dars).

## Qachon qo'llamaslik kerak

Timeline'ni butun muhit bo'yicha yasamang. Uch kunlik to'qqiz mingdan ortiq hodisani bitta ro'yxatga qo'yish hech narsa ko'rsatmaydi. Seed obyekt va oyna bilan boshlang, keyin kengaytiring.

Ildiz sabab qidirishni containment o'rniga qo'ymang. Faol kalit ishlab turgan paytda besh marta "nega" deyish vaqti emas: to'xtatish parallel boshlanadi (114-dars).

ATT&CK belgisini dalil deb ishlatmang va kimligi haqida xulosa chiqarmang. Ikki tashqi manzil bitta odamniki ekanini yozuvlar ko'rsatmaydi (77-dars).

Tergov paytida xodim akkauntining ortiqcha yozuvlarini ochmang: kerakli oyna va obyekt bilan cheklaning.

## Amalda nima qilish kerak

- Har xulosaga dalil havolasini va `fakt` yoki `taxmin` belgisini qo'ying.
- Ishlatilgan loglarning nusxasini hash bilan saqlang va kim olganini yozing (95-dars).
- Har "nega" javobiga aniq nazorat va egasini biriktiring.
- Javob berilmagan savollarni alohida ro'yxat qiling: qaysi manba yoki artefakt javob bera olardi (masalan `app01` disk image'i).
- `zaxira-admin` uchun yaratilgan kalit ishlatilganmi, shuni hodisa yopilguncha kuzating. Model oralig'ida bunday foydalanish ko'rinmaydi, bu kelajakda bo'lmaydi degani emas. Real CloudTrail'da `CreateAccessKey` yozuvining `responseElements` qismida yangi kalitning `accessKeyId` qiymati bo'ladi va shu id bo'yicha qidiriladi; laboratoriya hodisasida bu maydon yo'q, faqat `requestParameters` dagi foydalanuvchi nomi bor.

## Xulosa

- Timeline faktlardan iborat, talqin alohida yoziladi.
- `credentials` fayli bilan cloud orasidagi bog'lanish taxmin va shunday belgilanadi.
- Baseline'dan chetlanish (`password`, yangi manba) zanjirni ochadi, lekin o'zi isbot emas.
- Ildiz sabab beshta o'zgartiriladigan shart, bitta "kuchsiz parol" emas.
- Keyingi dars: nimani, qaysi tartibda va qanday narxda to'xtatish va tiklash.
