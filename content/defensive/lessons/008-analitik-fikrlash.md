---
n: 8
slug: analitik-fikrlash
title: "Analitik fikrlash: gipoteza, dalil va kognitiv xatolar"
summary: "Alertdan xulosagacha: raqobatlashuvchi gipotezalar, dalilning diagnostik qiymati, ACH matritsasi, confirmation bias va anchoring, ishonch darajasi va xulosani yozish; laboratoriyada akkauntga shubhali kirishni uch gipoteza bilan tekshirish."
duration: 45
sources:
  - id: cia-psychology
    note: "Heuer: kognitiv xatolar (jumladan anchoring) va Analysis of Competing Hypotheses bosqichlari"
  - id: cia-tradecraft
    note: "Tradecraft Primer: Key Assumptions Check, ACH, diagnostik qiymat, kutilgan lekin ko'rinmagan dalil, kuzatiladigan belgilar"
  - id: nist-61r3
    note: "RS.AN-03 va RS.AN-06: voqealar ketma-ketligi va ildiz sababni aniqlash, tergov harakatlarini yozib borish"
quiz:
  - q: "ACH matritsasida qaysi dalil eng kam foydali?"
    options:
      - "Faqat bitta gipotezaga qarshi chiqadigan dalil"
      - "Barcha gipotezalarga bir xil mos keladigan dalil"
      - "Kutilgan, lekin to'liq manbada topilmagan dalil"
      - "Logdan emas, xodimning yozma javobidan olingan dalil"
    answer: 1
    explain: "Hamma gipotezaga mos dalil ularni ajratmaydi, ya'ni diagnostik qiymati yo'q. U ko'p bo'lsa ham xulosani kuchaytirmaydi."
  - q: "Tahlilchi birinchi ko'rgan alertga qarab \"akkaunt o'g'irlangan\" dedi va faqat shuni tasdiqlaydigan log qidiryapti. Bu nima?"
    options:
      - "Anchoring'ning davosi: birinchi baho yangi dalil bilan boyitilyapti"
      - "ACH usuli: yetakchi gipotezani tasdiqlovchi dalillar yig'ilyapti"
      - "Confirmation bias: qarshi dalil va muqobillar ko'rilmayapti"
      - "Key Assumptions Check: asosiy faraz log bilan tekshirilyapti"
    answer: 2
    explain: "Tanlangan fikrni tasdiqlash izlash va qarshi dalilni ko'rmaslik confirmation bias. Davo: muqobil gipotezalarni yozish va ularni rad etishga urinish."
  - q: "ACH da asosiy urg'u nimaga qaratiladi?"
    options:
      - "Gipotezani rad etadigan, unga nomuvofiq dalillarga"
      - "Eng ko'p tasdiq yig'gan gipotezani tanlashga"
      - "Ta'siri eng og'ir gipotezani avval isbotlashga"
      - "Birinchi gipotezani yangi dalillar bilan boyitishga"
    answer: 0
    explain: "Heuer va Tradecraft Primer tasdiqlash emas, rad etishga intilishni aytadi: tasdiqlovchi dalil bir nechta gipotezaga mos bo'lishi mumkin."
  - q: "Xulosada ishonch darajasi nima uchun yoziladi?"
    options:
      - "Keyin xato chiqsa, tahlilchi javobgarlikdan himoyalanishi uchun"
      - "Severity o'rnini bosib, navbat tartibini belgilash uchun"
      - "Ishonch past bo'lsa, chora ko'rilmasligini qayd etish uchun"
      - "Qaror egasi dalil kuchi va noma'lumlarni bilishi uchun"
    answer: 3
    explain: "Ishonch darajasi asoslari bilan birga aytiladi: qaysi dalil, qaysi faraz va nima o'zgartiradi."
  - q: "Key Assumptions Check nima?"
    options:
      - "Har gipotezaga eng ko'p tasdiq bergan dalillarni yig'ish"
      - "Xulosa tayanadigan farazlarni ro'yxatlab, tekshirish"
      - "Har manbadagi yozuvlar sonini kutilgani bilan solishtirish"
      - "Xulosani rahbarga tasdiqlatib, kartaga yozib qo'yish"
    answer: 1
    explain: "Masalan, \"log to'liq\", \"soat sinxron\", \"qurilma yorlig'i ishonchli\" farazlari. Biri noto'g'ri chiqsa, xulosa o'zgarishi mumkin."
task:
  title: "Rad etishga qarab saralash"
  prompt: |
    `rankByRefutation(hyps, rows)` funksiyasini yozing. Har `rows[j].marks[i]` - j-dalilning i-gipotezaga mosligi: `CC`, `C`, `N`, `I`, `II`.

    1. Har gipoteza uchun "qarshi" ballni hisoblang: `I` = 1, `II` = 2, qolganlari 0.
    2. Gipotezalarni qarshi ball bo'yicha o'sish tartibida qaytaring (eng kam rad etilgani birinchi).
    3. Teng ballda boshlang'ich tartib saqlansin.
    4. Tasdiqlovchi belgilar (`C`, `CC`) tartibga ta'sir qilmasin.
  lang: ts
  starter: |
    type Mark = "CC" | "C" | "N" | "I" | "II";
    type Row = { text: string; marks: Mark[] };

    function rankByRefutation(hyps: string[], rows: Row[]): string[] {
      // TODO: hozir eng ko'p "tasdiq" yig'ganini birinchi qo'yadi
      const support = hyps.map((_, i) => rows.filter((r) => r.marks[i].startsWith("C")).length);
      return hyps.map((h, i) => ({ h, s: support[i] })).sort((a, b) => b.s - a.s).map((x) => x.h);
    }

    console.log(rankByRefutation(["egallangan", "o'zi", "sinov"], [
      { text: "parol to'g'ri", marks: ["C", "C", "C"] },
      { text: "spray manzili", marks: ["CC", "II", "C"] },
      { text: "ish vaqtiga yaqin", marks: ["N", "C", "C"] },
      { text: "sinov yozuvi yo'q", marks: ["N", "N", "II"] },
    ]));
  solution: |
    type Mark = "CC" | "C" | "N" | "I" | "II";
    type Row = { text: string; marks: Mark[] };

    const AGAINST: Record<Mark, number> = { CC: 0, C: 0, N: 0, I: 1, II: 2 };

    function rankByRefutation(hyps: string[], rows: Row[]): string[] {
      return hyps
        .map((h, i) => ({ h, against: rows.reduce((s, r) => s + AGAINST[r.marks[i]], 0) }))
        .sort((a, b) => a.against - b.against)
        .map((x) => x.h);
    }

    console.log(rankByRefutation(["egallangan", "o'zi", "sinov"], [
      { text: "parol to'g'ri", marks: ["C", "C", "C"] },
      { text: "spray manzili", marks: ["CC", "II", "C"] },
      { text: "ish vaqtiga yaqin", marks: ["N", "C", "C"] },
      { text: "sinov yozuvi yo'q", marks: ["N", "N", "II"] },
    ]));
  solutionNotes: |
    - Tasdiqlarni sanash bir nechta gipotezaga mos dalilni foydali deb ko'rsatadi; rad etishni sanash farqlovchi dalilga e'tibor beradi.
    - `Array.prototype.sort` barqaror, shuning uchun teng ballda boshlang'ich tartib saqlanadi.
    - Ball - qaror emas: eng kam rad etilgan gipoteza isbotlanmagan bo'ladi.
  checklist:
    - "Qarshi ball to'g'ri"
    - "Tasdiq ta'sir qilmaydi"
    - "Teng ballda tartib saqlanadi"
---

## Muammo

Ertalab alert keladi: Operatsiyalar bo'limidagi dispetcher akkauntiga Amsterdamdan, boshqarilmaydigan qurilmadan VPN kirishi. Birinchi fikr tayyor: "akkaunt o'g'irlangan". Boshqa tahlilchi: "xodim VPN xizmati ishlatgandir". Uchinchisi: "IT sinov o'tkazayotgandir". Har biri o'z fikriga mos yozuv topa oladi.

Yomon tergovning belgisi noto'g'ri javob emas, balki erta javob: birinchi fikr tanlanib, keyingi qidiruv faqat shuni tasdiqlaydi. Containment kech qoladi yoki aybsiz xodim bloklanadi.

## Asosiy g'oya

### Gipoteza va dalil

**Gipoteza** - tekshirsa bo'ladigan tushuntirish: "akkauntni boshqa odam ishlatyapti". **Dalil** - kuzatilgan fakt va uning manbasi: idp yozuvi, qurilma holati, egasining javobi. **Faraz** - tekshirmasdan ishonayotganimiz: "soatlar sinxron", "`managed` yorlig'i ishonchli". Uchalasini kartada alohida yozing. "Hujumchi kirdi" gipoteza, "203.0.113.11 dan `success` yozuvi bor" dalil.

### Kognitiv xatolar

Heuer kitobi tahlilchining xatosi ko'pincha bilim yetishmasligidan emas, fikrlash odatlaridan kelishini ko'rsatadi:

| Xato | SOC'da ko'rinishi | Qarshi odat |
|---|---|---|
| Confirmation bias | faqat tanlangan fikrni tasdiqlovchi log qidiriladi | muqobil gipotezani rad etadigan dalilni qidiring |
| Anchoring | birinchi alert yorlig'i baholashni ushlab qoladi, tuzatish kam bo'ladi | dalildan boshlab qayta baholang |
| Tanish hikoya | "o'tgan safar skaner edi" | har holatda manbani va ruxsatni tekshiring |
| Yo'q narsani ko'rmaslik | kutilgan yozuv yo'qligi e'tiborsiz | "rost bo'lsa yana nima ko'rinishi kerak edi?" |

Charchoq va navbat bosimi bu xatolarni kuchaytiradi (6 va 7-darslar). Shuning uchun bu intizom "diqqatli bo'ling" degan maslahat emas, yozma qadamlar.

### ACH matritsasi

**Analysis of Competing Hypotheses** (ACH) Heuer bosqichlari bo'yicha: gipotezalarni yozing (imkon bo'lsa boshqa nuqtai nazardagilar bilan); har gipoteza uchun va unga qarshi dalillarni ro'yxatlang; gipotezalar ustun, dalillar qator bo'lgan jadval tuzib, har dalilning qaysi gipotezaga mos yoki nomuvofiqligini belgilang; hech narsani ajratmaydigan dalillarni olib tashlang; rad etishga urinib, dastlabki xulosa chiqaring; xulosa bir necha dalilga bog'liqmi, tekshiring; barcha gipotezalarning nisbiy ehtimolini bildiring; keyin o'zgarishni ko'rsatadigan belgilarni yozing.

Eng muhim tushuncha **diagnostiklik**: dalil gipotezalarni bir-biridan ajratsa foydali. "Parol to'g'ri kiritilgan" uch holatda ham rost bo'ladi, demak u hech nima demaydi, qanchalik aniq bo'lmasin.

### Dalilning o'zini tekshirish

Matritsaga kirishdan oldin har dalil haqida to'rt savol bering. **Manba:** kim yozdi va uni hujumchi o'zgartira olarmidi? Buzilgan hostdagi log markaziy nusxadan past turadi. **To'liqlik:** shu davrda manba uzluksiz yetib keldimi? Yo'qlik faqat manba ishlayotgan bo'lsa dalil. **Vaqt:** zona va soat sinxronmi, hodisa vaqti bilan SIEM qabul vaqti chalkashmadimi? **Talqin:** maydon nomi haqiqatan siz o'ylagan narsani anglatadimi? `managed` qurilma egasining qo'lida ekanini emas, ro'yxatdan o'tganini bildiradi; IP manzilining mamlakati provayder va VPN xizmatiga qarab chalg'itadi.

Shuning uchun ikki yozuv orasidagi "imkonsiz sayohat" o'zi hukm emas. U savol: ikkalasi bir odammi, ofis manzili nima, mijoz VPN ishlatadimi? Javob inventar va identifikatsiya ma'lumotidan keladi (4-dars).

### Kutilgan, lekin ko'rinmagan dalil

Har gipoteza uchun "rost bo'lsa, yana nima ko'rinishi kerak" ro'yxatini tuzing, keyin qidiring:

| Gipoteza | Rost bo'lsa kutiladi | Ko'rinmasa |
|---|---|---|
| Akkaunt egallangan | yangi sessiyada pochta qoidasi, ko'p fayl o'qish, yangi MFA usuli | gipoteza kuchsizlanadi, lekin rad etilmaydi |
| Xodimning o'zi | egasining tasdig'i, o'z qurilmasidan so'rov | egasi inkor etsa, rad etiladi |
| IT sinovi | o'zgarish so'rovi, sinov oynasi, mas'ul shaxs | yozuv yo'q bo'lsa jiddiy zaiflashadi |

Ko'rinmagan narsani ham kartaga yozing, masalan: "pochta qoidasi o'zgarishi qidirildi, 01:57 dan keyin topilmadi, manba to'liq". Manba to'liqligini aytmasdan "topilmadi" deyish bo'sh gap.

## Chuqurroq: ishonch va xulosa

Xulosa uch qismdan: nima deb o'ylaymiz, qanchalik ishonamiz va nima uni o'zgartiradi. Kursda ishonch uch daraja (yuqori, o'rta, past); bu kursning kelishuvi, standart shkala emas.

| Daraja | Ma'nosi (kurs) |
|---|---|
| Yuqori | mustaqil manbalar bir-birini qo'llaydi, muqobillar jiddiy rad etilgan |
| O'rta | asosiy dalillar mos, lekin muhim bo'shliq yoki faraz bor |
| Past | dalil kam yoki muqobil rad etilmagan |

Ishonch va severity alohida: ishonch past, ta'sir katta bo'lsa ham tez choralar ko'riladi, faqat qaytariladigan choralar (sessiyani bekor qilish, kuzatuvni kuchaytirish) afzal. Tradecraft Primer **Key Assumptions Check** ni, ya'ni xulosa tayanadigan asosiy farazlarni ro'yxatlab so'roq qilishni, ishni boshlashda va xulosani yakunlashdan oldin foydali deb ataydi.

### Xulosani yozish shakli

```text
Baho: akkaunt egallangan (ishonch: o'rta).
Asos: spray manzilidan success; xodim ofis qurilmasida faol; sinov ruxsati topilmadi.
Faraz: qurilma yorlig'i va vaqt belgilari ishonchli.
Muqobillar: B xodimning o'zi - zaif; C IT sinovi - zaif, rad etilmagan.
Noma'lum: xodim javobi, parol boshqa joyda ishlatilganmi.
O'zgartiradi: xodimning shu kirishni tasdiqlashi; sinov jadvali topilishi.
Choralar: sessiyani bekor qilish, parol almashtirish (tasdiq bilan).
```

Gapni qaror egasi o'qiydi. "Ehtimol", "bo'lishi mumkin" kabi so'zlar tizimsiz ishlatilsa, har kim boshqacha tushunadi, shuning uchun darajani va asosini birga yozing.

Jamoada bir kishiga ataylab qarshi fikrni himoya qilish vazifasi berilsa, birinchi xulosaga yopishib qolish kamayadi. Bu rol odamga qarshi emas, gipotezaga qarshi.

NIST SP 800-61r3 `RS.AN-03` voqealar ketma-ketligi va ildiz sababni aniqlashni, `RS.AN-06` tergov harakatlarini yozib borishni aytadi. Matritsa va rad etilgan gipotezalar ham shu yozuvga kiradi: ertaga boshqa tahlilchi nega shunday qaror qilinganini ko'ra olsin.

## Misol: dispetcher akkauntiga kirish

> **Ta'lim maqsadida.** Bu yerdagi parol purkash (password spraying) va dispetcher akkauntiga kirish sintetik log. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Real tizimda xodim yozuvlarini faqat vakolat va zarur hajm doirasida ko'ring (O'RQ-547, 10 va 19-moddalar, kurs talqini). Batafsil: 2-dars.

Avval faktlar. Hodisa `password-spray` ssenariysidan, `seed` o'zgarmas.

```soc run
const d = soc.day({ date: "2026-03-03", seed: 7, scenarios: ["password-spray"] });
const idp = d.of("idp");
const bad = idp.filter((e) => e.src.startsWith("203.0.113.1") && e.data.result === "failure");
console.log("spray manzillaridan rad etilgan:", bad.length, "| akkaunt:", new Set(bad.map((e) => e.user)).size);
for (const e of idp.filter((x) => x.user === "m.ergasheva" && x.data.result === "success"))
  console.log(e.time.slice(11, 19), e.src, e.data.app, e.data.country, e.data.device, "mfa=" + e.data.mfa);
const local = d.events.filter((e) => e.user === "m.ergasheva" && e.source === "windows" && e.time.slice(11, 13) === "01");
console.log("shu soatda ws-101/domen yozuvlari:", local.length);
```

```text
spray manzillaridan rad etilgan: 60 | akkaunt: 30
01:04:30 198.51.100.2 pochta UZ managed mfa=push-approved
01:57:18 203.0.113.11 vpn NL unmanaged mfa=not-required
01:58:48 203.0.113.11 pochta NL unmanaged mfa=not-required
shu soatda ws-101/domen yozuvlari: 4
```

Uch gipoteza: (A) akkauntni begona egallagan; (B) xodimning o'zi shaxsiy VPN xizmati yoki qurilmasi orqali kirgan; (C) IT ruxsatli sinov o'tkazgan. Endi matritsa. Oxirgi qatorni log emas, inson javobi beradi: ruxsat jadvalida sinov yo'q. Xodim esa hali javob bermagan, shuning uchun uning javobi jadvalda qator bo'lib turmaydi (ikkalasi ham bu mashqda shunday deb belgilangan).

```soc run
const r = soc.intel.ach({
  hypotheses: ["A: egallangan", "B: xodimning o'zi", "C: IT sinovi"],
  evidence: [
    { text: "parol to'g'ri kiritilgan", marks: ["C", "C", "C"] },
    { text: "ko'p akkauntga rad etishdan keyin shu manzildan kirish", marks: ["CC", "II", "C"] },
    { text: "53 daqiqa oldin UZ, boshqariladigan qurilmadan kirish", marks: ["C", "I", "N"] },
    { text: "vaqt smena boshlanishiga yaqin", marks: ["N", "C", "C"] },
    { text: "sinov ruxsati va jadval yo'q", marks: ["C", "N", "II"] },
  ],
});
for (const x of r.ranking) console.log(x.hypothesis, "| qarshi:", x.against, "| tarafdor:", x.support);
console.log("yetakchi:", r.leader.join(), "| faqat tasdiq bo'yicha:", r.naive);
console.log("diagnostik emas:", r.evidence.filter((e) => !e.diagnostic).map((e) => e.text).join("; "));
console.log("usiz yetakchi o'zgaradigan:", r.critical.join("; ") || "yo'q");
```

```text
A: egallangan | qarshi: 0 | tarafdor: 5
C: IT sinovi | qarshi: 2 | tarafdor: 3
B: xodimning o'zi | qarshi: 3 | tarafdor: 2
yetakchi: A: egallangan | faqat tasdiq bo'yicha: A: egallangan
diagnostik emas: parol to'g'ri kiritilgan
usiz yetakchi o'zgaradigan: sinov ruxsati va jadval yo'q
```

A eng kam rad etilgan. "Parol to'g'ri" hech narsani ajratmaydi. Belgilarni (`C`, `I`) tahlilchi qo'yadi, demak matritsa xolis hakam emas: u farazlarni ko'rinadigan qiladi, xolos. `mfa=not-required` alohida topilma: tashqaridan VPN ga ikkinchi omil so'ralmagan, bu himoya bo'shlig'i gipotezadan qat'i nazar tuzatiladi.

Oxirgi qator eng muhim ogohlantirish. Yetakchi "sinov ruxsati yo'q" degan bitta yozuvga tayanadi: u olib tashlansa, A va C teng qoladi. Demak sinov jadvalini kim yuritishi, u to'liqmi va so'rov to'g'ri odamga berilganmi, alohida tekshiriladi. Xulosa bitta dalilga osilgan bo'lsa, o'sha dalil ustida vaqt sarflash eng foydali ish. Faqat tasdiq bo'yicha ham bu yerda A chiqdi, lekin boshqa ma'lumotda ikki usul ajralishi mumkin: mashqda shunga e'tibor bering.

Uchinchi qatorga ham diqqat qiling. 53 daqiqa oldingi kirish B gipotezasiga qarshi deb belgilandi, chunki xodim ofisdagi qurilmada ishlayotgan ko'rinadi. Ammo u telefonida yoki boshqa qurilmada ayni paytda VPN xizmati yoqqan bo'lishi mumkin. Shuning uchun belgi `I`, `II` emas. Belgining kuchini shunday asoslash kartada bir qator izoh bilan yoziladi.

Xulosa kartada shunday: "Akkaunt egallangan deb hisoblaymiz, ishonch o'rta: kirish spray manzilidan; xodim javobi kelmagan; qurilma yorlig'i to'g'ri degan farazga tayanamiz. Xodim o'z qurilmasi va shu manzilni tasdiqlasa, baho o'zgaradi." Ishonch o'rta, lekin ta'sir sezilarli, shuning uchun sessiyani bekor qilish va parolni almashtirish (tasdiq bilan, 6-dars tartibida) kechiktirilmaydi.

### Keyingi qadamlar rejasi

Matritsa nimani yig'ish kerakligini ham aytadi. Eng ko'p ajratadigan savollar birinchi:

1. Xodimdan alohida kanal (telefon yoki shaxsan) orqali so'rash: shu vaqtda pochta yoki VPN dan o'zi kirganmi. Javob B va A ni keskin ajratadi.
2. IT dan sinov jadvalini va mas'ul shaxsni yozma so'rash: C ni ajratadi.
3. `s-7f21` sessiyasi bilan bog'liq keyingi harakatlarni idp va pochta audit loglaridan ko'rish.
4. Shu manzillardan boshqa akkauntlarga muvaffaqiyatli kirish bormi, tekshirish: ko'lam (scope) savoli.
5. MFA talab qilinmagan yo'lni topib, egasiga berish.

Har qadamning natijasi matritsaga yangi qator bo'ladi. Xodim bilan gaplashishda ayblovchi ohang ishlatmang: javob dalil, sud emas. Uni qo'rqitsangiz, haqiqiy ma'lumotni kech olasiz. Xodim yozuvlarini faqat shu tekshiruvga kerak doirada ko'ring va kartaga keraksiz shaxsiy tafsilot yozmang.

### Mashq: rad etishga qarab saralash

```soc run
type Mark = "CC" | "C" | "N" | "I" | "II";
type Row = { text: string; marks: Mark[] };

function rankByRefutation(hyps: string[], rows: Row[]): string[] {
  // TODO: hozir eng ko'p "tasdiq" yig'ganini birinchi qo'yadi
  const support = hyps.map((_, i) => rows.filter((r) => r.marks[i].startsWith("C")).length);
  return hyps.map((h, i) => ({ h, s: support[i] })).sort((a, b) => b.s - a.s).map((x) => x.h);
}

console.log(rankByRefutation(["egallangan", "o'zi", "sinov"], [
  { text: "parol to'g'ri", marks: ["C", "C", "C"] },
  { text: "spray manzili", marks: ["CC", "II", "C"] },
  { text: "ish vaqtiga yaqin", marks: ["N", "C", "C"] },
  { text: "sinov yozuvi yo'q", marks: ["N", "N", "II"] },
]));
```

```soc test
check("asosiy misol", () => rankByRefutation(["egallangan", "o'zi", "sinov"], [
  { text: "a", marks: ["C", "C", "C"] }, { text: "b", marks: ["CC", "II", "C"] },
  { text: "c", marks: ["N", "C", "C"] }, { text: "d", marks: ["N", "N", "II"] },
]).join() === "egallangan,o'zi,sinov");
check("tasdiq ta'sir qilmaydi", () => rankByRefutation(["x", "y"], [
  { text: "1", marks: ["C", "CC"] }, { text: "2", marks: ["CC", "C"] }, { text: "3", marks: ["I", "N"] },
]).join() === "y,x");
check("II ikki ball", () => rankByRefutation(["x", "y"], [
  { text: "1", marks: ["II", "I"] },
]).join() === "y,x");
check("teng ballda tartib saqlanadi", () => rankByRefutation(["b", "a"], [{ text: "1", marks: ["N", "N"] }]).join() === "b,a");
check("dalil yo'q", () => rankByRefutation(["x", "y"], []).join() === "x,y");
```

Mashqdagi funksiya ataylab sodda: og'irliklar, `NA` belgisi va diagnostik bo'lmagan qatorlarni ajratishni hisobga olmaydi. Kursning `soc.intel.ach` funksiyasi shularning bir qismini qiladi. O'z vositangizni yozsangiz, natija yonida har doim dalillar jadvalini ham ko'rsating: faqat tartiblangan ro'yxat qarorning asosini yashiradi.

## Qachon qo'llamaslik kerak

**Har alertga matritsa tuzmang.** Ma'lum va arzon holat uchun runbook tezroq. ACH noaniq, qimmat yoki bahsli holatga.

**Matritsani fikrni bezash uchun ishlatmang.** Xulosa oldin tanlanib, belgilar keyin moslashtirilsa, jadval xatoni mustahkamlaydi. Ikkinchi odam belgilarni mustaqil qo'ysin.

**Ballni ehtimol deb o'qimang.** Eng kam rad etilgan gipoteza isbotlangan emas. Ro'yxatda bo'lmagan to'rtinchi tushuntirish ham bo'lishi mumkin.

**Tahlil uchun containment'ni kutmang.** Faol zarar davom etayotgan bo'lsa, avval qaytariladigan chora, keyin chuqur tahlil.

**Vaqt bosimida ham minimumni saqlang.** Navbat to'la bo'lsa, to'liq jadval o'rniga uch qator yozing: eng ehtimolli tushuntirish, bitta jiddiy muqobil va ularni ajratadigan bitta tekshiruv. Bu bir necha daqiqa oladi va birinchi fikrga ko'r-ko'rona ergashishdan saqlaydi. Holat jiddiylashsa, shu uch qator matritsaning boshlanishi bo'ladi.

## Amalda nima qilish kerak

- kartada gipoteza, dalil va farazni alohida maydonlarga yozing;
- har shubhali holatda kamida bitta zararsiz va bitta zararli muqobil yozing;
- "rost bo'lsa yana nima ko'rinishi kerak edi?" deb so'rang va natijani yo'q bo'lsa ham yozing;
- yakuniy xulosaga ishonch darajasi va uni o'zgartiradigan belgini qo'shing;
- yopilgan murakkab hodisalarda rad etilgan gipotezalarni ham saqlang;
- oyda bir marta bir holatni ikki kishi mustaqil tahlil qilib, farqlarini muhokama qilsin.

## Xulosa

- Gipoteza, dalil va faraz uch xil narsa; ularni alohida yozing.
- Confirmation bias va anchoring yaxshi niyat bilan yo'qolmaydi, yozma muqobillar yordam beradi.
- ACH rad etuvchi va ajratuvchi dalillarga qaraydi; hamma gipotezaga mos dalil foydasiz.
- Xulosa ishonch darajasi, farazlar va o'zgartiruvchi belgi bilan birga beriladi.
- Ball va matritsa qarorni tushuntiradi, o'rnini bosmaydi. Keyingi modul dalil keladigan joyga, loglarning o'ziga o'tadi.
