---
n: 85
slug: adversary-emulation
title: "Purple team: adversary emulation rejasi"
summary: "Purple team mashqini tahdid gipotezasidan yozma rejagacha qurish: texnika tanlash, har band uchun protsedura, kutilgan jurnal va aniqlash, to'xtatish sharti va tozalash egasi. CTID emulation library'ning full va micro rejalari, TIBER-EU purple teaming konteksti, laboratoriyada 15 bandli rejani bajarish va detected, logged, missed natijalarini ish navbatiga aylantirish."
duration: 55
sources:
  - id: ctid-emulation
    note: "Kutubxona README: full emulation plan (bitta raqib, initial access'dan exfiltration'gacha) va micro emulation plan (ko'p raqiblarda uchraydigan qisqa harakatlar)"
  - id: attack
    note: "Texnika id va nomlari (v20.1)"
  - id: tiber-eu
    note: "Threat intelligence asosidagi red teaming freymvorki va alohida Purple-Teaming Guidance"
quiz:
  - q: "Emulyatsiya rejasi uchun texnikalarni tanlashda eng asosli mezon qaysi?"
    options:
      - "ATT&CK matritsasidagi barcha texnikalarni tartib bilan birma-bir to'liq bajarib chiqish"
      - "Tahdid gipotezasi, muhim aktivlar va jurnallarga mos kichik aniq ro'yxat"
      - "Tanlangan vositada tayyor va eng oson ishga tushadigan texnikalarni yig'ib olish"
      - "Natija yaxshi chiqishi uchun SOC'da allaqachon aniqlash qoidasi bor texnikalarni olish"
    answer: 1
    explain: "Reja savolga javob berishi kerak: shu tashkilot uchun ehtimoliy yo'lda nimani ko'ramiz. Hammasini bajarish resurs va xavf jihatdan ma'nosiz, faqat qoidasi borlarini tanlash bo'shliqlarni yashiradi."
  - q: "Band natijasi `logged`. Bu nimani anglatadi?"
    options:
      - "Texnika himoya vositasi tomonidan bloklandi va bu hodisa jurnalda qayd etildi"
      - "Alert chiqdi, SOC uni ko'rib chiqdi va natijasini jurnalda yozib qoldirdi"
      - "Hodisa yig'ilgan manbada bor, lekin mos alert yo'q: ish qoida va jarayonda"
      - "Manba umuman yig'ilmaydi: avval jurnalni SIEM'ga ulash kerak bo'ladi"
    answer: 2
    explain: "`logged` ma'lumot borligini, lekin hech kim xabar olmaganini bildiradi. Yig'ilmaydigan manba `missed` bo'ladi, bloklanish esa alohida natija va u laboratoriya modelida yo'q."
  - q: "Laboratoriyada `lab.purple.emulate()` default engagement'da rad etiladi. Nega bu to'g'ri dizayn?"
    options:
      - "Emulyatsiya hodisa va holat o'zgarishi yaratadi: alohida ruxsat kerak"
      - "Emulyatsiya bulut muhitida ishlaydi, default engagement esa lokal hostga tegishli"
      - "Bu laboratoriyadagi xato: pentest ruxsati emulyatsiyani ham avtomatik qamrab oladi"
      - "Default engagement'da scope yo'q, shuning uchun unda passiv tekshiruv ham taqiqlanadi"
    answer: 0
    explain: "Pentest ruxsati avtomatik ravishda akkaunt yaratish yoki katta hajmda test ma'lumoti yuborishga ruxsat bermaydi. Bu bandlar alohida kelishiladi."
  - q: "Mijoz SOC'iga emulyatsiya vaqti va test hostlari oldindan aytilishi qachon to'g'ri?"
    options:
      - "Hech qachon to'g'ri emas: oldindan aytilsa natijalar soxta bo'ladi"
      - "Faqat mijoz rahbari so'rasa aytiladi, SOC istalgan holatda bilmasligi shart"
      - "Faqat mashq tugab, hisobot topshirilgandan keyin vaqt va hostlar ochiladi"
      - "Purple team'da odatda to'g'ri: maqsad birga ko'rib, birga tuzatish"
    answer: 3
    explain: "Purple team hamkorlikda ishlaydi, shuning uchun vaqt va test belgilari ochiq. Yashirinlik talab qilinsa, buni kim bilishi (control team) va to'xtatish tartibi RoE'da yoziladi."
  - q: "Rejaga \"to'xtatish sharti\" nima uchun kerak?"
    options:
      - "Mijoz hisobotni qabul qilishni o'ziga qulay muddatgacha kechiktira olishi uchun"
      - "Faqat red team'ga kerak: purple team mashqida production'ga ta'sir bo'lishi mumkin emas"
      - "Xavf belgisi chiqsa, mashqni kim va qanday to'xtatishi oldindan ma'lum bo'lishi uchun"
      - "Kutilgan natijalar olingach, qolgan texnikalarni bajarmasdan mashqni erta tugatish uchun"
    answer: 2
    explain: "To'xtatish sharti va aloqa zanjiri xavfni cheklaydi. Haqiqiy hujum belgisi chiqsa, mashq to'xtaydi va incident response boshlanadi (deconfliction)."
  - q: "Micro emulation plan full plan'dan nimasi bilan farq qiladi?"
    options:
      - "Micro plan bulut muhitiga mo'ljallangan, full plan esa faqat ichki tarmoqdagi hostlarni qamraydi"
      - "Micro plan kichik bo'lgani uchun ruxsat talab qilmaydi, full plan esa yozma ruxsat bilan yuradi"
      - "Micro plan natijasi hisobotga kirmaydi, full plan esa har bir qadamni rasmiy hujjatlashtiradi"
      - "Micro plan kichik texnikalar to'plamini sinaydi, full plan esa bitta raqibni to'liq taqlid qiladi"
    answer: 3
    explain: "CTID kutubxonasi ikkalasini shunday ajratadi. Micro plan tez takrorlanadi va aniq qoidani sinashga qulay; ruxsat ikkalasida ham kerak."
task:
  title: "Reja bandini tekshirish"
  prompt: |
    `issues(item)` funksiyasini yozing. U emulyatsiya rejasining bitta bandini oladi va kamchiliklar kodini **shu tartibda** massiv qilib qaytaradi:

    - `"scope"` - `inScope` false;
    - `"source"` - `sources` bo'sh (qayerdan ko'rishimiz noma'lum);
    - `"stop"` - `stop` bo'sh yoki faqat bo'shliqlar;
    - `"cleanup"` - `changesState` true, lekin `cleanup` bo'sh;
    - `"owner"` - `changesState` true, lekin `owner` bo'sh.

    Kamchilik bo'lmasa bo'sh massiv.
  lang: ts
  starter: |
    type Item = {
      inScope: boolean;
      sources: string[];
      stop: string;
      changesState: boolean;
      cleanup: string;
      owner: string;
    };

    function issues(item: Item): string[] {
      // TODO: barcha shartlarni tekshiring
      return item.inScope ? [] : ["scope"];
    }

    console.log(issues({ inScope: true, sources: [], stop: "", changesState: true, cleanup: "", owner: "" }).join(", "));
  solution: |
    type Item = {
      inScope: boolean;
      sources: string[];
      stop: string;
      changesState: boolean;
      cleanup: string;
      owner: string;
    };

    function issues(item: Item): string[] {
      const out: string[] = [];
      if (!item.inScope) out.push("scope");
      if (!item.sources.length) out.push("source");
      if (!item.stop.trim()) out.push("stop");
      if (item.changesState && !item.cleanup.trim()) out.push("cleanup");
      if (item.changesState && !item.owner.trim()) out.push("owner");
      return out;
    }

    console.log(issues({ inScope: true, sources: [], stop: "", changesState: true, cleanup: "", owner: "" }).join(", "));
  solutionNotes: |
    - Bir nechta kamchilik bir vaqtda bo'lishi mumkin, shuning uchun funksiya birinchisida to'xtamaydi.
    - Tozalash va egalik faqat holatni o'zgartiradigan bandlarga talab qilinadi: o'qish bandida talab qilish rejani keraksiz matn bilan to'ldiradi.
    - `trim()` bo'sh joyli to'ldirishni ham kamchilik deb oladi.
    - Bu tekshiruv rejaning to'liqligini ko'radi, mazmunining to'g'riligini emas: to'xtatish sharti amalda ishlashini odam tasdiqlaydi.
  checklist:
    - "scope tashqarisidagi band belgilanadi"
    - "manbasi noma'lum band belgilanadi"
    - "holat o'zgartiradigan band tozalash va egasiz o'tmaydi"
    - "o'qish bandidan tozalash talab qilinmaydi"
---

## Muammo

Avtopark rahbariyati pentest hisobotini o'qib so'raydi: "Siz Active Directory'da, cloud akkauntda va serverlarda narsalar topdingiz. Kimdir shu yo'ldan yursa, bizning jamoa buni ko'radimi?" Pentest topilmalar ro'yxati bunga javob bermaydi. U "zaiflik bor" deydi, "biz uni ko'ramiz" demaydi.

Bunday savolga adversary emulation javob beradi: kelishilgan, cheklangan va oldindan yozilgan harakatlarni bajarib, har birida himoya nima ko'rganini birga tekshirish. Eng ko'p uchraydigan xato rejasiz boshlashdir: pentester bir nechta narsani "sinab ko'radi", SOC qaysi alert qaysi harakatdan kelganini bilmaydi, ba'zi test akkauntlari qolib ketadi va natijani keyingi oyda takrorlab bo'lmaydi.

## Asosiy g'oya

### Purple team va emulyatsiya

Red team maqsadga yetishga va himoyachilar bilmasligiga qaratiladi (1-dars). Purple team esa hujum tomoni va himoya tomoni birga o'tiradigan ish usuli: har band bajariladi, jurnal va alert darhol ko'riladi, bo'shliq topilsa shu yerda qoida yoki sozlama ustida ishlanadi. TIBER-EU threat intelligence asosidagi red teaming freymvorki bo'lib, unda purple teaming uchun alohida qo'llanma bor.

Adversary emulation deganda raqibga xos xatti-harakatlarni taqlid qilish tushuniladi. Bu yerda "taqlid" so'zi muhim: maqsad raqib vositalarini yig'ish emas, himoyachi ko'radigan hodisalarni xavfsiz tarzda hosil qilish. MITRE Center for Threat-Informed Defense'ning emulation library'si ikki turdagi rejani beradi: full emulation plan bitta raqibni initial access'dan exfiltration'gacha kuzatadi, micro emulation plan esa ko'p raqiblarda uchraydigan qisqa harakat (bir necha texnika)ni takrorlaydi. Kursda faqat rejaning tuzilishi va aniqlash tomoni o'rganiladi; kutubxonadagi buyruqlar ko'chirilmaydi.

### Tahdid gipotezasidan bandgacha

Reja quyidagi zanjirda quriladi:

```mermaid
flowchart LR
  A["Tahdid gipotezasi"] --> B["Muhim aktivlar"]
  B --> C["ATT&CK texnikalari"]
  C --> D["Protsedura va manba"]
  D --> E["Bajarish"]
  E --> F["detected, logged, missed"]
  F --> G["Tuzatish va qayta sinov"]
```

Gipoteza masalan shunday: "Ofisdagi foydalanuvchi hisobi qo'lga o'tsa, AD'da xizmat akkauntlari orqali server segmentiga yetish mumkin." Shu gipotezadan `T1110.003`, `T1558.003`, `T1098` kabi texnikalar kelib chiqadi. Texnika id'si ATT&CK'dan, protsedura esa aynan sizning muhitingizdagi ta'rif: qaysi test akkaunti, qaysi host, qachon.

### Nechta band yetarli

Birinchi mashq uchun kichik reja foydaliroq: uchdan oltitagacha band, hammasi bitta gipotezaga bog'liq va bir kunda bajariladigan. Kichik rejaning har bandini oxirigacha olib borish mumkin: hodisani topish, qoidani yozish, qayta sinash. O'ttiz bandli reja esa ko'pincha uzun bo'shliqlar ro'yxati bilan tugaydi va hech biri yopilmaydi. Keyingi mashqqa oldingi rejaning tuzatilgan bandlari qayta kiritiladi. Shunda hisobotda "nima topildi" bilan birga "o'tgan safardan beri nima o'zgardi" ustuni paydo bo'ladi.

Band tanlashda uchta savol yordam beradi. Birinchisi: bu harakat bizning gipotezadagi yo'lda haqiqatan uchraydimi. Ikkinchisi: uni muhitga zarar yetkazmasdan hosil qilsa bo'ladimi. Uchinchisi: natija qanday chiqmasin, undan keyin kim nima qiladi. Uchinchi savolga javob bo'lmasa, band hozircha kerak emas.

## Chuqurroq: reja hujjati

### Band maydonlari

| Maydon | Savol | Misol |
|---|---|---|
| Id va texnika | Nimani sinayapmiz? | `P04`, `T1558.003` |
| Protsedura | Aniq nima qilinadi? | test SPN akkaunti uchun RC4 ticket so'rovi (ramziy) |
| Nishon va scope | Kimning tizimi? | `ad:corp.avtopark.test` |
| Oyna | Qachon? | 2026-03-02, 09:00 dan |
| Kutilgan manba | Qayerda ko'rinadi? | DC Security, `4769` |
| Kutilgan aniqlash | Qaysi qoida? | RC4 TGS qoidasi |
| Holat o'zgarishi | Nima yaratiladi yoki o'zgaradi? | test akkaunti, guruh a'zoligi |
| To'xtatish sharti | Qachon to'xtaymiz? | production ta'siri yoki noma'lum manba faolligi |
| Tozalash va egasi | Kim qaytaradi? | ismi aniq administrator |

Maydonlar RoE bilan bog'liq (3-dars). Holatni o'zgartiradigan bandlar (akkaunt yaratish, guruhga qo'shish, kalit chiqarish) alohida ruxsat va mijoz administratori ishtirokini talab qiladi.

### Belgilash va deconfliction

Test hodisalarini haqiqiy hujumdan ajrata olish uchun reja belgilarni beradi: test akkaunt nomlari (laboratoriyada `pt-test`), pentester manzillari, band id'lari va vaqt. SOC mashq paytida noma'lum manbadan o'xshash faollikni ko'rsa, uni mashq deb yopib yubormasligi kerak. Deconfliction: kim, qachon "bu biz" yoki "bu biz emas" deb javob berishini belgilang. Haqiqiy hodisa gumoni mashqni to'xtatadi.

### Uch natija va vaqt

Har band uchun kamida uch holat: `detected` (mos qoida alert berdi), `logged` (hodisa yig'ilgan, alert yo'q), `missed` (yig'ilgan manbalarda hodisa yo'q). Amalda yana ikki ustun foydali: aniqlash vaqti (hodisadan alert'gacha) va javob (alert bilan nima qilindi). Alert chiqib, navbatda unutilgan bo'lsa, bu `detected`, lekin himoya emas.

### Kim qatnashadi

Kichik tashkilotda ham rollar ismma-ism yoziladi, hatto bitta odam ikkitasini bajarsa ham. Reja egasi qaysi bandlar va nima uchun kirganiga javob beradi. Operator bandlarni bajaradi va har biriga aniq vaqt yozadi. Himoyachi (SOC yoki administrator) jurnal va alertlarni kuzatadi, ko'rganini shu payt qayd etadi. Tasdiqlovchi, odatda tizim egasi, holat o'zgarishiga ruxsat beradi va to'xtatish huquqiga ega. Kuzatuvchi esa natijani bitta jadvalga yig'adi, shunda keyin "kim nimani ko'rgan edi" degan tortishuv bo'lmaydi.

### Bir kunlik ish tartibi

Mashq oldidan 30 daqiqalik tekshiruv o'tkaziladi: soatlar sinxron, test akkauntlari tayyor, favqulodda telefon ishlaydi, har manbadan oxirgi bir soatda hodisa kelgan. Oxirgi shart ko'p vaqt tejaydi: agar DC jurnali ertalabdan jim bo'lsa, undagi barcha bandlar `missed` chiqadi va sabab texnikada emas, yig'ishda bo'ladi.

Bandlar birma-bir bajariladi, orasida pauza qoldiriladi. Har banddan keyin uch savol: hodisa qayerda ko'rindi, alert chiqdimi, navbatchi unga qarab nima qilgan bo'lardi. Ikkita band bir vaqtda bajarilsa, alertni bandga bog'lash qiyinlashadi. Kun oxirida tozalash tekshiriladi va ochiq qolgan narsa o'sha kunning o'zida egasiga topshiriladi.

### Gipoteza misoli to'liq ko'rinishda

"Ofis foydalanuvchisi hisobi qo'lga o'tgan deb faraz qilamiz. Uch narsani bilmoqchimiz: parol urinishlari ko'rinadimi, xizmat akkaunti uchun zaif shifrlashli ticket so'rovi alert beradimi, imtiyozli guruh o'zgarishi necha daqiqada SOC'ga yetadi." Bunday gipotezaning afzalligi shundaki, har savolga ha yoki yo'q javobi bor va uch oydan keyin aynan shu bandlar qayta bajarilib, o'zgarish ko'rsatiladi. "AD xavfsizligini tekshiramiz" degan reja esa na tugaydi, na solishtiriladi.

## Misol: rejani bajarish

> **Ta'lim maqsadida.** Akkaunt yaratish, guruhga qo'shish va boshqa bandlarning emulyatsiyasi faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda egasining yozma ruxsati kerak. Ruxsatsiz urinish Jinoyat kodeksining 278-2 (Kompyuter axborotidan ruxsatsiz foydalanish) va 278-4-moddalari (Kompyuter axborotini modifikatsiyalashtirish) doirasiga tushishi mumkin (kurs talqini). 2-dars.

Avval gipotezaga mos bandlarni tanlaymiz va ruxsat tekshiruvini sinaymiz. Laboratoriyadagi `emulate` hech qanday buyruq bajarmaydi: u faqat o'quv telemetriyasiga yozuv qo'shadi, lekin RoE'da `emulation` bo'lishini talab qiladi.

```pt run
const gipoteza = ["T1110.003", "T1558.003", "T1098", "T1548.003"];
const d = pt.lab();
try { d.purple.emulate(d.purple.plan(gipoteza)); }
catch (e) { console.log((e as Error).message); }

const lab = pt.lab({ engagement: {
  scope: { include: ["*.avtopark.test", "avtopark.test", "10.20.0.0/16", "ad:corp.avtopark.test"] },
  allow: ["emulation"],
} });
const plan = lab.purple.plan(gipoteza);
pt.table(plan.items.map((i: { id: string; technique: string; sources: string[]; rules: string[] }) => ({
  band: i.id, texnika: i.technique, manba: i.sources.join(","), qoida: i.rules.length ? "bor" : "yo'q",
})));
pt.attack.printNavigator(gipoteza);
```

```text
RAD ETILDI (emulation ad:corp.avtopark.test): "emulation" amali RoE'da ruxsat etilmagan (ruxsat: osint, dns, discovery, scan, web, auth, ad, cloud, host)
 band | texnika   | manba | qoida
------+-----------+-------+-------
 P01  | T1110.003 | dc    | bor
 P02  | T1558.003 | dc    | bor
 P03  | T1098     | dc    | bor
 P04  | T1548.003 | auth  | yo'q
TA0003 Persistence
   [x] T1098      Account Manipulation
TA0004 Privilege Escalation
   [x] T1098      Account Manipulation
   [x] T1548.003  Sudo and Sudo Caching
TA0006 Credential Access
   [x] T1110.003  Password Spraying
   [x] T1558.003  Kerberoasting
```

Bajarishdan oldin ham natija bor: `T1548.003` uchun qoida yo'q. Demak, hodisa kelsa ham alert kutilmaydi. Bu ma'lumot rejaning o'zida ko'rinadi va SOC bilan oldindan kelishiladi.

Endi laboratoriyadagi to'liq 15 bandli rejani bajaramiz. Oldin mijozning oddiy faoliyati (`background`) yoziladi, shunda qoidalar shovqin ichida ishlaydi.

```pt run
const lab = pt.lab({ engagement: {
  scope: { include: ["*.avtopark.test", "avtopark.test", "198.51.100.0/24", "10.20.0.0/16", "cloud:111122223333", "ad:corp.avtopark.test"] },
  allow: ["emulation"],
} });
const plan = lab.purple.plan();
lab.purple.background();
lab.purple.emulate(plan);
const res = lab.purple.run(plan);
console.log(res.summary.detected, "detected,", res.summary.logged, "logged,", res.summary.missed, "missed");
pt.table(res.items.filter((i: { result: string }) => i.result !== "detected").map((i: { id: string; technique: string; result: string; note: string }) => ({
  band: i.id, texnika: i.technique, natija: i.result, izoh: i.note,
})));
const sources: Record<string, number> = {};
for (const e of lab.eng.telemetry.filter((e: { data: { purple?: string } }) => e.data.purple)) sources[e.source] = (sources[e.source] ?? 0) + 1;
console.log(JSON.stringify(sources));
lab.eng.printLog(3);
```

```text
9 detected, 3 logged, 3 missed
 band | texnika   | natija | izoh
------+-----------+--------+--------------------------------------------
 P05  | T1087.002 | missed | manba yig'ilmaydi: edr
 P08  | T1078.004 | logged | 1 hodisa bor, mos alert yo'q: qoida yozing
 P12  | T1548.003 | logged | 1 hodisa bor, mos alert yo'q: qoida yozing
 P13  | T1552.007 | missed | manba yig'ilmaydi: k8s-audit
 P14  | T1071.004 | missed | manba yig'ilmaydi: dns
 P15  | T1048     | logged | 1 hodisa bor, mos alert yo'q: qoida yozing
{"fw":13,"dc":10,"edr":1,"cloudtrail":6,"auth":2,"k8s-audit":1,"dns":12}
 vaqt             | amal      | nishon                  | natija | izoh
------------------+-----------+-------------------------+--------+---------------
 2026-03-02 12:00 | emulation | app01.srv.avtopark.test | ok     | P13 T1552.007
 2026-03-02 12:15 | emulation | ns1.avtopark.test       | ok     | P14 T1071.004
 2026-03-02 12:30 | emulation | app01.srv.avtopark.test | ok     | P15 T1048
```

To'qqizta band aniqlandi, olti band ikki xil ishni talab qiladi. `missed` bandlarida manba yig'ilmaydi (`edr`, `dns`, `k8s-audit`): bu integratsiya va byudjet ishi. `logged` bandlarida ma'lumot bor: qoida yoziladi va sinaladi (86-dars). Ushbu "15 banddan 9 tasi" raqami mashqning natijasi, tashkilotning umumiy aniqlash foizi emas: tanlangan bandlar kichik va modelda qoidalar ssenariyga mos yozilgan. Manbalar bo'yicha sanoq esa emulyatsiya himoya tomonda qoldirgan izni ko'rsatadi, logbook esa qaysi band qachon bajarilganini.

### Mashq: reja bandini tekshirish

Rejani bajarishdan oldin sifat tekshiruvi kerak. `issues` funksiyasini to'ldiring.

```pt run
type Item = {
  inScope: boolean;
  sources: string[];
  stop: string;
  changesState: boolean;
  cleanup: string;
  owner: string;
};

function issues(item: Item): string[] {
  // TODO: barcha shartlarni tekshiring
  return item.inScope ? [] : ["scope"];
}

console.log(issues({ inScope: true, sources: [], stop: "", changesState: true, cleanup: "", owner: "" }).join(", "));
```

```pt test
const ok = { inScope: true, sources: ["dc"], stop: "production ta'siri", changesState: false, cleanup: "", owner: "" };
check("to'liq o'qish bandi kamchiliksiz", () => issues(ok).length === 0);
check("scope tashqarisi", () => issues({ ...ok, inScope: false }).join() === "scope");
check("manba yo'q va bo'sh to'xtatish sharti", () => issues({ ...ok, sources: [], stop: "  " }).join() === "source,stop");
check("o'zgartiradigan band tozalash va egasiz o'tmaydi", () => issues({ ...ok, changesState: true }).join() === "cleanup,owner");
check("o'zgartiradigan to'liq band", () => issues({ ...ok, changesState: true, cleanup: "akkauntni o'chirish", owner: "a.karimov" }).length === 0);
check("hammasi birga", () => issues({ inScope: false, sources: [], stop: "", changesState: true, cleanup: "", owner: "" }).length === 5);
```

### Natijani o'qishda ehtiyot bo'lish

Laboratoriya modeli bir narsani soddalashtiradi: hodisa yozilgan zahoti "yig'ilgan" hisoblanadi. Real muhitda hodisa agentdan SIEM'ga daqiqalab kechikishi, parser uni tanimasligi yoki muhim maydon bo'sh kelishi mumkin. Shuning uchun real mashqda `detected` deb faqat navbatda haqiqatan ko'ringan alert yoziladi. Shuningdek bitta protsedurada aniqlangan texnika boshqa protsedurada ham aniqlanadi degani emas: hisobotda texnika id'si yonida bajarilgan protsedura turadi.

### Natijadan ish navbatiga

Jadval o'z holicha hech narsani tuzatmaydi. Har `detected` bo'lmagan band vazifaga aylantiriladi va unda to'rt narsa turadi: nima yetishmayapti, kim bajaradi, qachon qayta sinaladi va "bajarildi" deyish uchun qaysi dalil kerak. Tartibni ikki savol bilan belgilash mumkin. Birinchisi, band qaysi aktivga olib boradi: domen imtiyozi yoki mijoz ma'lumotiga tegadiganlari oldinda turadi. Ikkinchisi, tuzatish qancha bandni birdan yopadi: DNS jurnalini yig'ish bitta integratsiya bilan bir nechta texnikaga ma'lumot beradi, alohida bitta qoida esa faqat o'zinikiga. Qayta sinov aynan o'sha protsedura bilan o'tkaziladi, aks holda o'zgarish tuzatishdanmi yoki sinov boshqacha bo'lganidanmi, aytib bo'lmaydi.

## Qachon qo'llamaslik kerak

**Jurnal yig'ilmasa, katta emulyatsiya erta.** Agar tashkilotda hech bir markazlashgan jurnal yo'q bo'lsa, 15 band bajarib "0 aniqlandi" deyish ma'lum narsani qimmat takrorlash. Avval manbalarni yoqing, keyin kichik micro reja bilan boshlang.

**Production'da xavfli bandlar yo'q.** Ma'lumotni shifrlash, o'chirish yoki xizmatni to'xtatish texnikalarini real tizimda taqlid qilmang. Ular tabletop mashqi yoki izolyatsiyalangan nusxada muhokama qilinadi.

**Natijani reyting qilmang.** "80% qamrov" raqami tanlangan bandlarga bog'liq. Uni boshqa tashkilot yoki boshqa reja bilan solishtirish ma'nosiz.

**Raqib nomini bezak qilmang.** Ma'lumot bo'lmasa, "falon guruhni taqlid qildik" deyish asossiz. Halolroq: "shu texnikalar to'plami shu gipotezaga asoslangan".

**Odamlarni imtihon qilmang.** Purple team vosita va jarayonni tekshiradi. Natija "falon navbatchi ko'rmadi" ko'rinishida yozilsa, keyingi mashqda jamoa ochiq gapirmaydi. Bo'shliqni navbat, yuklama, qo'llanma va ruxsatlar darajasida tasvirlang.

## Himoyachi nuqtai nazaridan

Mashqdan oldin himoyachi tomon tayyorlanadi: jurnal soatlari sinxronmi, test akkauntlari va manzillar ro'yxati SOC'da bormi, kim tasdiqlaydi va to'xtatadi. Mashq davomida har band yonida jadval to'ldiriladi: vaqt, manba, alert, javob. Keyin bo'shliqlar uch navbatga bo'linadi: yig'ish (yangi manba), aniqlash (yangi yoki tuzatilgan qoida), jarayon (alert kimga boradi va nima qilinadi). Har bandga egasi va qayta sinov sanasi beriladi.

Hisobotga reja nusxasi, bajarilgan vaqtlar, natijalar jadvali, yaratilgan artefaktlar ro'yxati (87-dars) va tavsiyalar kiradi. 99-darsdagi capstone shu formatni to'liq qo'llaydi.

## Xulosa

- Purple team hujum va himoya tomonining birgalikdagi ishi; emulyatsiya maqsadi himoyachi ko'radigan hodisalar.
- Reja tahdid gipotezasidan boshlanadi; har bandda protsedura, kutilgan manba, to'xtatish sharti, tozalash va egasi bor.
- Holatni o'zgartiradigan bandlar RoE'da alohida ruxsat talab qiladi.
- `missed` yig'ish ishi, `logged` qoida ishi, `detected` esa javob jarayonini tekshirishni talab qiladi.
- Test belgilari va deconfliction haqiqiy hodisani mashq deb yopib yubormaslik uchun.
- Keyingi dars `logged` bandlarini qoidaga aylantiradi va qamrovni o'lchaydi.
