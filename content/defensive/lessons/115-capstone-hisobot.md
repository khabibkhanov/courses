---
n: 115
slug: capstone-hisobot
title: "Capstone: yakuniy hisobot, saboqlar va yangi qoidalar"
summary: "Capstone yakuni: rahbariyat va texnik o'quvchi uchun hisobot, fakt va taxmin ajratilgan xulosalar, blameless tahlil va egasi, muddati, o'lchovi bor choralar rejasi. Hodisada ko'rilmagan qadamlar uchun yangi Sigma qoidalari yoziladi, sinaladi va ko'r nuqtalari qayd etiladi."
duration: 60
sources:
  - id: nist-61r3
    note: "RC.RP-06 (tiklash yakuni va after-action hisobot), ID.IM-03 (jarayonlardan yaxshilanishlar), RS.CO-02 (manfaatdor tomonlarni xabardor qilish)"
  - id: sre-postmortem
    note: "Postmortem ta'rifi (ta'sir, choralar, ildiz sabab, keyingi ishlar) va blameless yondashuv"
  - id: palantir-ads
    note: "Aniqlash hujjati bo'limlari, jumladan Blind Spots and Assumptions, False Positives va Validation"
quiz:
  - q: "Hisobotda \"Cloud kaliti `app01` dagi fayldan olingan\" degan gap fakt sifatida yozilgan. Muammo nima?"
    options:
      - "Fayl yo'li keng tarqaladigan hisobotda umuman yozilmasligi kerak"
      - "Bu taxmin: fayl o'qilgani ko'ringan, kalit tashqariga chiqqani esa ko'rinmagan"
      - "Gap rahbariyat uchun juda texnik: \"server buzilgan\" deb yozilsa, fakt bo'lib qolaveradi"
      - "Muammo yo'q: fayl o'qilgach cloud chaqiruvlari boshlangani bog'lanishni to'liq isbotlaydi"
    answer: 1
    explain: "Fayl o'qilishi va ulanish fakt, mazmun ko'rinmagan. Taxminni fakt deb yozish keyingi qarorlarni (masalan boshqa sizish yo'lini qidirmaslik) noto'g'ri yo'naltiradi."
  - q: "Qaysi chora rejaga yaroqli?"
    options:
      - "Xodimlar parolga ehtiyot bo'lsin; egasi hamma, muddat doimiy, tekshiruv yillik suhbat"
      - "Xavfsizlikni har tomonlama kuchaytirish; egasi xavfsizlik jamoasi, muddat imkon qadar tez"
      - "`deploy` parolini yana almashtirib, jamoaga eslatma yuborish va hodisani yopish"
      - "Parol bilan SSH'ni o'chirish; egasi platforma, muddat 2026-03-09, tekshiruv `sshd -T` natijasi"
    answer: 3
    explain: "Chorada egasi, muddati va o'lchovi bor va u tizimni o'zgartiradi. Ogohlantirish va umumiy va'dani tekshirib bo'lmaydi."
  - q: "Yangi `deploy` parol bilan kirish qoidasi 15 oddiy kunlik laboratoriya logida nol signal berdi. Bu nimani isbotlaydi?"
    options:
      - "Bu ma'lumotda signal yo'q, xolos; false positive'ni o'z logingizda o'lchash kerak"
      - "Qoidada false positive bo'lmaydi: 15 kun va besh xil seed har qanday real muhitni yetarlicha qamrab oladi"
      - "Qoida `deploy` ga qarshi barcha hujumlarni ushlaydi va boshqalarini almashtiradi"
      - "Nol signal yuk yo'qligini ko'rsatadi, qoida darrov sinov holatidan chiqadi"
    answer: 0
    explain: "Nol natija sinov ma'lumotining xossasi ham bo'lishi mumkin. Qoida tarixiy real logda va test holatida ko'rilgach, egasi tasdig'i bilan ishlatiladi."
  - q: "Blameless tahlilda \"Operator `deploy` paroli kuchsizligini ko'rmadi\" o'rniga qaysi yozuv foydali?"
    options:
      - "Operator parolga e'tibor bermagani uchun ogohlantirildi va parol talablari qo'llanmasini qayta o'qidi"
      - "`deploy` paroli kuchsiz bo'lgan: bu inson omili, tizimda o'zgarish shart emas"
      - "Akkauntga parol bilan kirish yopilmagan va parol sifatini tekshiradigan nazorat yo'q edi"
      - "Blameless tamoyilga ko'ra hech kim aybdor emas, demak sababni yozish va chora belgilashning hojati yo'q"
    answer: 2
    explain: "Blameless tahlil odamni emas, sharoitni tekshiradi: nega tizim bunday holatga yo'l qo'ygan. Shundan o'zgartiriladigan nazorat chiqadi."
  - q: "`ci-deployer` qoidasi ofis NAT manzilidan boshqa hamma chaqiruvni signal qiladi. Asosiy ko'r nuqtasi qaysi?"
    options:
      - "Ofis NAT ortidan, masalan buzilgan CI runner'dan qilingan suiiste'mol signal bermaydi"
      - "U faqat `GetObject` ni ko'radi: kalit yaratish va ro'yxatlash chaqiruvlari filtrdan o'tib ketadi"
      - "U CloudTrail yozuvlarisiz ham ishlaydi, shuning uchun manba uzilib qolganini sezib bo'lmaydi"
      - "U faqat o'qish amallarini ko'radi: `CreateAccessKey` kabi yozish amallari alohida qoida talab qiladi"
    answer: 0
    explain: "Filtr manzilga tayanadi. Ofis ichidan yoki CI runner'ning o'zi buzilsa, qoida jim qoladi, shu cheklov ADS hujjatida yoziladi va boshqa qoida bilan to'ldiriladi."
  - q: "Rahbariyat xulosasida nima bo'lishi shart?"
    options:
      - "Har bir Event ID, xom log satri va hash: rahbar xulosani o'zi tekshirsin"
      - "Hujumchining taxminiy portreti: rahbariyat avvalo \"kim qildi\" deb so'raydi"
      - "Nima bo'ldi, ta'sir, noma'lum joylar, so'ralayotgan qaror va keyingi yangilanish vaqti"
      - "Faqat \"vaziyat nazoratda, ta'sir yo'q\" degan tasdiq, noma'lumlarsiz"
    answer: 2
    explain: "Rahbariyat qaror qabul qiladi, shuning uchun ta'sir, noma'lum joy va so'ralayotgan qaror kerak. Texnik dalil ilovada turadi, isbotsiz tinchlantirish esa keyin ishonchni buzadi."
task:
  title: "CI akkaunti uchun Sigma qoidasi"
  prompt: |
    `ci-deployer` faqat ofis NAT manzilidan (`198.51.100.2`) ishlaydi. Shu manzildan tashqaridagi har `ci-deployer` chaqiruvini topadigan Sigma qoidasini `yamlText` ichida yozing. Maydonlar: `userIdentity.userName`, `sourceIPAddress`.

    Starter faqat `CreateAccessKey` ni ko'radi. Testlar tashqi va ofis manzillarini, boshqa foydalanuvchini, capstone ma'lumotini va oddiy kunlarni tekshiradi.
  lang: ts
  starter: |
    // ci-deployer faqat ofis NAT manzilidan (198.51.100.2) ishlaydi.
    // TODO: shu manzildan tashqaridagi ci-deployer chaqiruvlarini topadigan Sigma qoidasini yozing.
    const yamlText = `
    title: CI akkaunti ofisdan tashqarida
    logsource:
      service: cloudtrail
    detection:
      selection:
        eventName: CreateAccessKey
      condition: selection
    level: high
    `;
    const rule = soc.detect.rule(yamlText);
    const found = soc.detect.match(rule, soc.capstone().dataset.events);
    console.log("topildi:", found.length);
  solution: |
    // ci-deployer faqat ofis NAT manzilidan (198.51.100.2) ishlaydi.
    // Sigma: akkaunt tanlanadi, ofis manzili filtr bilan chiqariladi.
    const yamlText = `
    title: CI akkaunti ofisdan tashqarida
    logsource:
      service: cloudtrail
    detection:
      selection:
        userIdentity.userName: ci-deployer
      filter_office:
        sourceIPAddress: '198.51.100.2'
      condition: selection and not filter_office
    level: high
    `;
    const rule = soc.detect.rule(yamlText);
    const found = soc.detect.match(rule, soc.capstone().dataset.events);
    console.log("topildi:", found.length);
  solutionNotes: |
    - `selection` akkauntni, `filter_office` ruxsatli manzilni tanlaydi; shart `selection and not filter_office`.
    - `eventName` bo'yicha cheklamaymiz: o'g'irlangan kalitning har qanday chaqiruvi muhim.
    - Manzil ro'yxati egasi bor va eskiradigan sozlama: NAT o'zgarsa qoida shovqin beradi.
    - Ofis ichidan qilingan suiiste'mol ko'rinmaydi, bu ADS hujjatida yoziladi.
  checklist:
    - "Akkaunt bo'yicha filtr bor"
    - "Ofis manzili istisno qilingan"
    - "Chaqiruv turi bilan cheklanmagan"
    - "Ko'r nuqtani yozib qo'ydim"
---

## Muammo

Hodisa to'xtatildi, `app01` qayta qurilyapti. Endi ikki xil odam ikki xil savol beradi. Direktor: "Mijoz ma'lumoti ketdimi, qaytarilmasligi uchun nima qilamiz?" Muhandis: "Aynan qaysi vaqtda, qaysi yozuv shuni ko'rsatadi va nega javob kirish paytida emas, cloud signalidan keyin boshlandi?" Bitta hujjat bilan ikkalasiga javob berishga urinilsa, direktor jadvallar ichida yo'qoladi, muhandis esa dalil topolmaydi.

Yana bir xavf: hisobot yozilgach hodisa yopilgan deb hisoblanadi, choralar esa hech kimniki bo'lmay qoladi. Olti oydan keyin xuddi shu yo'l yana ochiq chiqadi.

## Asosiy g'oya

### Hisobot qatlamlari

800-61r3 `RC.RP-06` tiklash yakunini e'lon qilish bilan birga hodisa va javob harakatlari, saboqlar yozilgan after-action hisobot tayyorlashni tavsiya qiladi. Capstone'da u uch qatlamdan iborat:

| Qatlam | O'quvchi | Tarkibi |
|---|---|---|
| Rahbariyat xulosasi | direktor, mahsulot egasi | nima bo'ldi, ta'sir, noma'lum, so'ralayotgan qaror |
| Texnik hisobot | SOC, platforma | qamrov, timeline, dalillar, fakt va taxmin, cheklovlar |
| Choralar rejasi | egalar | chora, egasi, muddati, o'lchovi |

103-darsdagi qoidalar kuchda: har xulosa dalilga havola qiladi, taxminda ishonch darajasi va muqobil izoh bor, cheklovlar ochiq yoziladi.

### Blameless tahlil

Google SRE kitobi postmortem'ni hodisa, uning ta'siri, bartaraf etish choralari, ildiz sabab va takrorlanmaslik uchun keyingi ishlar yozuvi deb ta'riflaydi. Blameless yondashuv har qatnashchi o'sha paytdagi ma'lumot bilan to'g'ri niyatda ish qilgan deb faraz qiladi va shaxsni emas, sharoitni o'rganadi (94-dars). "Kimdir parolni yomon tanlagan" degan gap hech nimani o'zgartirmaydi. "Xizmat akkaunti uchun parol bilan kirish yopilmagan edi" degan gap o'zgartiradi.

### Nimani saqlash

Hisobotda ishlagan va ishlamagan narsa ikkalasi yoziladi. Ishlagani: mavjud uch turdagi qoida (SSH, persistence, cloud) signal berdi. Ishlamagani: `www` dan `app01` ga o'tish, parol bilan kirishning odatiy emasligi va kalit fayli o'qilishi alohida signal bermadi. SSH qoidasi 22:06 da ishlagan bo'lsa ham, javob cloud'dagi signaldan keyin boshlangan: bu navbat va ustuvorlik masalasi.

## Chuqurroq: rahbariyat xulosasi va xabar berish

```text
Holat: hodisa chegaralangan, tiklash davom etmoqda (2026-03-05 14:00 UTC)
Nima bo'ldi: 3-mart 22:06 UTC da internetga ochiq server akkauntiga parol topib kirilgan,
  ichki serverga o'tilgan; 4-martda cloud akkauntda 60 ta hisobot fayli o'qilgan
Noma'lum: fayllarda shaxsga doir ma'lumot bormi; kalit qaysi yo'l bilan chiqqani
Qilingani: server ajratilgan, sizgan va begona cloud kalitlari Inactive qilingan
So'ralayotgan qaror: toza qurish uchun 2 soatlik qo'shimcha uzilishni qabul qilish
Keyingi yangilanish: 2026-03-05 18:00 UTC
```

Fayllar ro'yxatini bucket egasi tekshirmaguncha "shaxsga doir ma'lumot sizmadi" deb yozilmaydi. O'RQ-764 16-moddasi kiberxavfsizlik subyektidan vakolatli organni (Davlat xavfsizlik xizmati) xabardor qilishni, raqamli izlarni saqlashni va tizimni tiklashni talab qiladi; modda matnida muddat ko'rsatilmagan. 24 va 72 soatlik muddatlar VMQ-415 ning chet elga uzatilgan shaxsga doir ma'lumot sizib chiqishiga oid bandida, ularni boshqa holatga ko'chirmang. Qaysi majburiyat amal qilishini yurist bilan aniqlang (2 va 88-darslar).

### Texnik hisobot skeleti

```text
1. Qamrov: hostlar, akkauntlar, vaqt oralig'i (UTC), manbalar
2. Timeline: faktlar, har biri dalil havolasi bilan
3. Xulosalar: fakt yoki taxmin, ishonch darajasi, muqobil izoh
4. Ta'sir: nima o'qildi, nima o'zgartirildi, xizmat uzilishi
5. Javob harakatlari: kim, qachon, nima qildi, natijasi
6. Cheklovlar: yo'q manbalar va javobsiz savollar
7. Ilova: dalillar ro'yxati va hash'lari, IOC ro'yxati
```

### Qaysi vaqtni o'lchaymiz

Birinchi muvaffaqiyatli kirish 3-mart 22:06 UTC da, javob esa 4-martdagi cloud faoliyatidan keyin boshlangan. Orada 18 soatga yaqin vaqt bor. SSH qoidasi modelda 22:06 da signal bera olardi, demak muammo aniqlash qoidasining yo'qligida emas, signalni kim va qachon ko'rganida: navbatchilik, darajalash va eskalatsiya tartibi. Hisobotda aniqlash va reaksiya vaqtlari alohida yoziladi (7-dars), chunki birinchisi qoida bilan, ikkinchisi jarayon bilan yaxshilanadi. Bitta hodisaning sonidan o'rtacha ko'rsatkich chiqarmang.

IOC ro'yxati (ikki tashqi manzil, fayl yo'llari, service nomi) boshqa hostlarni tekshirish va hamkorlar bilan almashish uchun foydali, lekin u qisqa umrli. Uzoq ishlaydigan narsa yuqoridagi xatti-harakat qoidalari.

## Misol: hisobotni tekshirish va bo'shliqni yopish

> **Ta'lim maqsadida.** Server akkauntiga kirish, kalit fayli va cloud chaqiruvlari bu yerda sintetik log sifatida berilgan. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin; hisobotga shaxsga doir ma'lumotni faqat zarur hajmda kiriting (O'RQ-547, 10 va 19-moddalar, kurs talqini). Batafsil: 2-dars.

Avval uchta yangi qoida. Ular hodisaning paketda ko'rinmagan qadamlarini nishonga oladi: parol bilan kirgan xizmat akkaunti, DMZ'dan serverlarga SSH va kalit faylining o'qilishi:

```soc run
const make = (title: string, logsource: string, detection: string) => soc.detect.rule(`title: ${title}\nlogsource:\n  ${logsource}\ndetection:\n${detection}\nlevel: high`);
const rules = [
  make("deploy parol bilan kirdi", "product: linux\n  service: sshd", "  sel:\n    message|startswith: 'Accepted password for deploy '\n  condition: sel"),
  make("DMZ'dan serverlarga SSH", "category: flow", "  sel:\n    id_resp_p: 22\n    src|cidr: 10.20.1.0/24\n    dst|cidr: 10.20.20.0/24\n  condition: sel"),
  make("Cloud kalit fayli o'qildi", "product: linux\n  service: auditd", "  sel:\n    type: PATH\n    name|endswith: '/.aws/credentials'\n  condition: sel"),
];
const d = soc.capstone().dataset;
for (const r of rules) {
  const hit = soc.detect.run(r, d.events);
  const quiet = [2, 3, 4, 5, 6].reduce((n, seed) => n + soc.detect.run(r, soc.day({ date: "2026-02-09", days: 3, seed }).events).length, 0);
  console.log(`${r.title.padEnd(28)} hodisada: ${hit.length} (${hit[0]?.time.slice(5, 16) ?? "-"}) | 15 oddiy kunda: ${quiet}`);
}
```

```text
deploy parol bilan kirdi     hodisada: 2 (03-03T22:06) | 15 oddiy kunda: 0
DMZ'dan serverlarga SSH      hodisada: 1 (03-03T22:20) | 15 oddiy kunda: 0
Cloud kalit fayli o'qildi    hodisada: 1 (03-03T22:50) | 15 oddiy kunda: 0
```

Uchalasi hodisada ishladi va oddiy kunlarda jim. Parol qoidasi 22:06 da, ya'ni birinchi muvaffaqiyatli kirish paytida signal beradi; 140 urinishni kutmaydi. Lekin jimlik haqida ehtiyot bo'ling: generator bu kunlarda parol bilan `deploy` kirishini yoki kalit fayli o'qilishini umuman yaratmaydi. Real tizimda `aws` vositasi kalit faylini har ishlaganda o'qiydi, shuning uchun uchinchi qoida `exe` yoki `auid` bo'yicha toraytiriladi, aks holda shovqin beradi. Ikkinchi qoida segmentatsiya yopilgandan keyin ham qoladi: u endi firewall qoidasi noto'g'ri o'zgartirilganini yoki chetlab o'tilganini ko'rsatadi.

Har qoida uchun ADS hujjati yoziladi (31-dars): maqsad, texnik kontekst, ko'r nuqta, false positive, tekshirish usuli va javob tartibi. Qoida va uning ijobiy hamda salbiy testi bitta repozitoriyga kiradi (35-dars). Keyin u nazoratli sinov bilan tasdiqlanadi (106-dars).

Endi hisobot loyihasini yuborishdan oldin tekshiramiz:

```soc run
const sha = soc.forensics.acquire(soc.forensics.sampleDisk(1, 16, 512), 512).sha256;
const draft = {
  scope: "www, app01, cloud akkaunt 111122223333; 2026-03-02 - 2026-03-05",
  timezone: "UTC", limitations: [] as string[],
  evidence: [{ id: "E1", sha256: sha }],
  findings: [
    { statement: "deploy www'ga 203.0.113.20 dan parol bilan kirgan", kind: "fact" as const, evidence: ["E1"] },
    { statement: "Cloud kaliti app01'dagi fayldan olingan", kind: "inference" as const, evidence: ["E1"] },
  ],
};
console.log("hisobot:", soc.forensics.checkReport(draft).join("; "));

console.log(["xabar:", ...soc.ir.checkNotice({ audience: "management", happened: "Server akkauntiga ruxsatsiz kirildi, ehtimol parol taxmin qilingan", impact: "Hisobotlar bucket'idan 60 obyekt o'qilgan" })].join("\n  "));

console.log(["choralar:", ...soc.ir.checkActions([
  { action: "Parollarga ehtiyotroq bo'lish" },
  { action: "Internetga ochiq SSH'da parol bilan kirishni o'chirish", owner: "platforma", due: "2026-03-09", measure: "sshd -T chiqishida passwordauthentication no" },
]).map((p) => `${p.item + 1}: ${p.problem}`)].join("\n  "));
```

```text
hisobot: cheklovlar yo'q; xulosa 2: ishonch darajasi yo'q; xulosa 2: muqobil izoh ko'rib chiqilmagan
xabar:
  bo'lim yo'q: actions
  bo'lim yo'q: nextUpdate
  bo'lim yo'q: contact
  taxmin so'zi: ehtimol (tasdiqlanganini yozing, noma'lumni "hali aniqlanmadi" deng)
choralar:
  1: egasi yo'q
  1: muddati yo'q
  1: o'lchovi (bajarilganini qanday bilamiz) yo'q
  1: noaniq: tizim o'zgarishini yozing
```

Uchta tekshiruv uch xil kamchilik topdi. Texnik hisobotda cheklov yo'q va taxmin asoslanmagan. Xabar loyihasida bo'limlar yetishmaydi va "ehtimol" turibdi: tasdiqlanganini yozing, qolganini "hali aniqlanmadi" deng. Choralardan birinchisi hech narsani o'zgartirmaydi, ikkinchisi esa tekshirib bo'ladigan. Bu funksiyalar shakl tekshiradi, mazmunning to'g'riligini emas.

### Choralar rejasi

| Chora | Egasi | Muddat | O'lchov |
|---|---|---|---|
| Ochiq SSH'da parol bilan kirishni o'chirish | platforma | 2026-03-09 | `sshd -T` natijasi |
| `www` dan `app01:22` ni firewall'da yopish | tarmoq | 2026-03-09 | ulanish sinovi rad etiladi |
| `deploy` uchun hostga alohida kalit, root huquqini toraytirish | platforma | 2026-03-20 | `sudo -l` ro'yxati |
| Serverdagi uzoq muddatli cloud kalitini vaqtinchalik rol bilan almashtirish | cloud | 2026-03-31 | serverlarda `credentials` fayli yo'q |
| Uch qoidani ADS va testlar bilan ishga tushirish | SOC | 2026-03-16 | CI test natijasi, smena javob tartibi |
| `dc01` da process telemetriyasi, `mon01` loglarini yig'ish | SOC | 2026-03-31 | `gaps` funksiyasi shu hostlar uchun bo'sh ro'yxat qaytaradi |

Oxirgi satr 111-darsning natijasi. Muddat va egalar o'quv misoli.

### Mashq: CI akkaunti qoidasi

Choralar ro'yxatiga yana bir aniqlash qo'shiladi: `ci-deployer` ofisdan tashqarida ishlamasligi kerak. Qoidani yozing.

```soc run
// ci-deployer faqat ofis NAT manzilidan (198.51.100.2) ishlaydi.
// TODO: shu manzildan tashqaridagi ci-deployer chaqiruvlarini topadigan Sigma qoidasini yozing.
const yamlText = `
title: CI akkaunti ofisdan tashqarida
logsource:
  service: cloudtrail
detection:
  selection:
    eventName: CreateAccessKey
  condition: selection
level: high
`;
const rule = soc.detect.rule(yamlText);
const found = soc.detect.match(rule, soc.capstone().dataset.events);
console.log("topildi:", found.length);
```

```soc test
const call = (src: string, userName: string, eventName: string) => soc.make.cloud(soc.time.parse("2026-04-01T10:00:00Z"), src, "sts", eventName, { type: "IAMUser", userName });
const run = (e: ReturnType<typeof call>) => soc.detect.match(rule, [{ ...e, id: "t1", time: "" }]).length;
const d = soc.capstone().dataset;
check("tashqi manzildan ci-deployer topiladi", () => run(call("203.0.113.77", "ci-deployer", "GetCallerIdentity")) === 1);
check("ofis NAT'dan ci-deployer signal bermaydi", () => run(call("198.51.100.2", "ci-deployer", "GetCallerIdentity")) === 0);
check("boshqa foydalanuvchi bu qoidaga kirmaydi", () => run(call("203.0.113.77", "a.karimov", "GetCallerIdentity")) === 0);
check("capstone'da faqat hujum chaqiruvlari", () => { const hit = soc.detect.match(rule, d.events); return hit.length === 69 && hit.every((e) => d.malicious(e)); });
check("boshqa kunlarning oddiy loglarida jim", () => soc.detect.match(rule, soc.day({ seed: 4, days: 3 }).events).length === 0);
```

### Yangi qoidani ishga tushirish

Hodisa tergovidan chiqqan qoida darrov navbatga paging sifatida qo'shilmaydi. Avval u sinov holatida yuradi: tabiiy fon qancha signal berishi o'lchanadi, soxta signal manbalari yoziladi, egasi va qayta ko'rish sanasi belgilanadi (35 va 36-darslar). Qoida hodisadagi aniq manzilga bog'lanmasin: `203.0.113.20` bloklangan, keyingi urinish boshqa manzildan keladi. Har qoidaning yonida ikkita regressiya namunasi saqlansin, ushlashi kerak bo'lgan va ushlamasligi kerak bo'lgan hodisa. Shunda maydon nomi yoki parser o'zgarsa, qoida jimgina o'lib qolganini test aytadi.

## Qachon qo'llamaslik kerak

Har kichik hodisaga to'liq uch qatlamli hisobot yozmang. Muhim ta'sirli, yangi turdagi yoki nazoratdagi bo'shliqni ko'rsatgan hodisalarga to'liq tahlil qiling; qolganiga qisqa yozuv yetadi. Mezonni oldindan yozing.

Hisobotni bitta hodisaga moslangan qoidalar ro'yxatiga aylantirmang. `203.0.113.20` manzilini bloklash qoidasi ertaga foydasiz: xatti-harakatga tayanadigan qoida yozing (74-dars).

Choralarni haddan ko'paytirmang. Yigirma chorali reja bajarilmaydi; zanjirni uzadiganlarni birinchi qo'ying.

Dalillarni va xodim yozuvlarini hisobotga keragidan ortiq qo'shmang. Hisobot keng tarqaladi, maxfiylik darajasini va oluvchilarni belgilang (76-dars).

## Amalda nima qilish kerak

- Hisobot shablonida qamrov, vaqt mintaqasi, dalil ro'yxati va cheklovlar bo'limi majburiy bo'lsin.
- Har xulosaga `fakt` yoki `taxmin` belgisini qo'ying.
- Choralarni trekerga kiriting, haftada bir ko'rib chiqing, o'lchovi bajarilmaguncha yopmang (`ID.IM-03`).
- Yangi qoidani tarixiy logda o'lchang, ko'r nuqtasini yozing, egasini belgilang.
- Keyingi tabletop mashqiga shu hodisani ssenariy qilib kiriting (83-dars).

Capstone shu bilan tugaydi. Siz manbalarni inventarizatsiya qildingiz, yetti alertni saraladingiz, zanjirni tikladingiz, javob qarorlarini narxi bilan tanladingiz va bo'shliqni yangi qoidaga aylantirdingiz. Real SOC'da javob kaliti bo'lmaydi; o'rnida esa yozib qoldirilgan fakt, ochiq cheklov va egasi bor choralar turadi.

## Xulosa

- Rahbariyat, texnik va choralar qatlamlari alohida o'quvchiga mo'ljallanadi.
- Taxmin ishonch darajasi va muqobil izoh bilan, noma'lum esa ochiq yoziladi.
- Blameless tahlil shaxsni emas, o'zgartirish mumkin bo'lgan sharoitni topadi.
- Har chorada egasi, muddati va o'lchovi bor.
- Hodisada ko'rilmagan qadam yangi qoidaga aylanadi, qoida esa test, ko'r nuqta va egasi bilan yashaydi.
