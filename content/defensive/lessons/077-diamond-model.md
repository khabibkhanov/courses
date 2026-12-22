---
n: 77
slug: diamond-model
title: "Diamond Model va hodisalarni guruhlash: attribution xavfi"
summary: "Diamond Model'ning to'rt belgisi va pivot, Kill Chain bilan kampaniya tahlili, activity group va umumiy infratuzilma tuzoqlari, attribution'ning ishonch darajasi; laboratoriyada pivot, klasterlash va gipotezalarni solishtirish."
duration: 50
sources:
  - id: diamond-model
    note: "Diamond event: adversary, capability, infrastructure, victim; meta-features va confidence; analytic pivoting; activity thread va activity group; adversary operator va customer farqi"
  - id: kill-chain
    note: "Atomic, computed va behavioral indikatorlar; campaign analysis: intruziyalarni kampaniyaga bog'lash va attribution asosiy maqsad emasligi"
  - id: attack-groups
    note: "Group ta'riflari tashkilotlar orasida qisman ustma-ust tushishi va texnikalar ro'yxati to'liq emasligi"
quiz:
  - q: "Ikki hodisada bir xil C2 IP ko'rindi, u katta umumiy hosting manzili. Bu nimani bildiradi?"
    options:
      - "Bog'lash zaif: bunday manzilni ko'p tomon ishlatadi, noyob belgi kerak"
      - "Ikkala hodisa bitta aktorniki, chunki C2 manzili tasodifan takrorlanmaydi"
      - "Aktor hosting joylashgan mamlakatda ishlaydi va bu attribution uchun yetarli"
      - "Manzil umumiy bo'lgani uchun uni o'z loglaringizda qidirishdan ham foyda yo'q"
    answer: 0
    explain: "Ko'pchilik ishlatadigan qiymat bog'lovchi emas. Guruhlashda uni common ro'yxatga kiritib, qolgan belgilarga qarash kerak."
  - q: "Diamond Model'da pivot nima?"
    options:
      - "Bir nechta hodisaning umumiy belgisiga qarab ularni bitta kampaniyaga yig'ish"
      - "Raqib gipotezalardan eng ko'p tasdiq olganini asosiy xulosa qilib tanlash"
      - "Bir belgidan (masalan domen) unga bog'liq boshqa belgilarga o'tish"
      - "Aniqlangan belgidan boshlab aktor shaxsi yoki tashkilotini nomlash"
    answer: 2
    explain: "Pivot belgilar orasidagi bog'lanishdan yangi ma'lumot topadi. Natija gipoteza, har qadamni dalil bilan tekshirish kerak. Hodisalarni yig'ish (guruhlash) va aktorni nomlash boshqa ishlar."
  - q: "Aktivlik guruhi (activity group) va aniq shaxs attribution'i orasidagi to'g'ri farq qaysi?"
    options:
      - "Activity group bitta shaxsning ichki nomi, attribution esa o'sha nomni ommaga e'lon qilish"
      - "Guruhlash o'xshash hodisalarni yig'adi; kim turgani alohida, kuchli dalil talab qiladi"
      - "Activity group faqat bitta jabrlanuvchidagi hodisalardan tuziladi, attribution esa bir nechtasidan"
      - "Attribution avval bajariladi, keyin hodisalar nomlangan aktor bo'yicha guruhlarga ajratiladi"
    answer: 1
    explain: "Kill chain maqolasi ham kampaniya tahlilining maqsadi avvalo intruderning qanday ishlashi ekanini, shaxsni aniqlash ko'pincha yon natija ekanini aytadi."
  - q: "Laboratoriyada H-A va H-B gipotezalari 'qarshi' balida teng chiqdi. To'g'ri xulosa?"
    options:
      - "H-A yutadi: 'qarshi' bali teng bo'lsa, tarafdor dalili ko'pi tanlanadi"
      - "H-B yutadi: umumiy vosita versiyasi soddaroq bo'lgani uchun ustun turadi"
      - "Matritsa noto'g'ri tuzilgan: ACH oxirida doim bitta yetakchi qolishi shart"
      - "Ikkalasi ham rad etilmagan: ajratadigan yangi dalil yig'ish kerak"
    answer: 3
    explain: "Tasdiq soni confirmation bias'ga tortadi. Tenglik ma'lumot yetarli emasligini ko'rsatadi."
  - q: "Hisobotda 'hujum vositasi X, demak Y guruhi qilgan' deyilgan. Muammo nimada?"
    options:
      - "Vosita nomini hisobotda yozib bo'lmaydi, chunki u TLP bo'yicha doim yopiq ma'lumot"
      - "Aktor faqat infratuzilma bo'yicha aniqlanadi, capability esa Diamond Model belgisiga kirmaydi"
      - "Vosita ko'pchilikka ma'lum yoki o'g'irlanishi mumkin, yolg'iz o'zi aktorni ko'rsatmaydi"
      - "Xulosa to'g'ri, faqat vosita versiyasi va fayl hash'i ham yozilishi kerak edi"
    answer: 2
    explain: "Umumiy vosita bog'lovchi sifatida zaif. Noyob infratuzilma, xulq va vaqt bilan birga qaralsa ham ishonch darajasi aytiladi."
  - q: "Kichik SOC attribution'ga qancha vaqt sarflashi kerak?"
    options:
      - "Har alertda guruh nomi topilgunicha, chunki containment aktor nomiga qarab tanlanadi"
      - "Himoya qarorini o'zgartirsa va asos bo'lsa cheklangan vaqt, aks holda TTP'ga e'tibor"
      - "Umuman sarflamasligi va hodisalarni bir-biriga bog'lashdan ham voz kechishi kerak"
      - "Vendor hisobotidagi nom mos kelguncha izlab, keyin uni tasdiqlangan fakt deb yozadi"
    answer: 1
    explain: "Guruhlash (bir kampaniyami) himoya uchun foydali, shaxsni aniqlash ko'pincha yo'q."
task:
  title: "Hodisalar bog'lanishi kuchi"
  lang: ts
  prompt: |
    `linkStrength(a, b, common)` funksiyasini yozing. `common` ro'yxatidagi qiymatlar bog'lamaydi. Umumiy qiymat vosita (`capability`) va infratuzilma (`infrastructure`) ichida alohida solishtiriladi: ikki turda ham bo'lsa `"kuchli"`, bittasida `"kuchsiz"`, aks holda `"bog'lanmagan"`.
  starter: |
    type D = { capability: string[]; infrastructure: string[] };

    // Natija: "kuchli" | "kuchsiz" | "bog'lanmagan"
    function linkStrength(a: D, b: D, common: string[]): string {
      // TODO: hozir umumiy qiymat bo'lsa hammasini "kuchli" deydi
      const all = [...a.capability, ...a.infrastructure];
      return [...b.capability, ...b.infrastructure].some((v) => all.includes(v)) ? "kuchli" : "bog'lanmagan";
    }

    console.log(linkStrength(
      { capability: ["ommaviy-skaner"], infrastructure: ["umumiy-CDN"] },
      { capability: ["ommaviy-skaner"], infrastructure: ["umumiy-CDN"] },
      ["ommaviy-skaner", "umumiy-CDN"],
    ));
  solution: |
    type D = { capability: string[]; infrastructure: string[] };

    function linkStrength(a: D, b: D, common: string[]): string {
      const shared = (x: string[], y: string[]) => x.some((v) => y.includes(v) && !common.includes(v));
      const kinds = [shared(a.capability, b.capability), shared(a.infrastructure, b.infrastructure)].filter(Boolean).length;
      return kinds === 2 ? "kuchli" : kinds === 1 ? "kuchsiz" : "bog'lanmagan";
    }

    console.log(linkStrength(
      { capability: ["ommaviy-skaner"], infrastructure: ["umumiy-CDN"] },
      { capability: ["ommaviy-skaner"], infrastructure: ["umumiy-CDN"] },
      ["ommaviy-skaner", "umumiy-CDN"],
    ));
  solutionNotes: |
    - Turlar alohida solishtiriladi: vosita nomi tasodifan infratuzilma satriga teng kelib qolsa sanalmaydi.
    - `common` ro'yxatini o'z muhitingizdan yuritasiz: CDN, umumiy hosting, mashhur vosita.
    - Natija "kim" degani emas: u hodisalarni bir varaqqa qo'yish kuchi.
  checklist:
    - "Umumiy qiymatlar chiqarib tashlanadi"
    - "Vosita va infratuzilma alohida solishtiriladi"
    - "Bitta tur kuchsiz bog'lanish deb belgilanadi"
    - "Victim'ning o'zi bog'lovchi sifatida ishlatilmaydi"
---

## Muammo

Avtopark MChJ'da bir hafta ichida to'rt voqea qayd etildi: ofisda phishing xati va shubhali PowerShell, omborda o'xshash PowerShell va boshqa domenga ulanish, kadrlar portalida skaner, test panelida skaner. `u.sobirov` rahbarga "bitta guruh bizni nishonga olgan" deb yozmoqchi. Dalil: ikki holatda bir xil IP va bir xil CDN ko'ringan, bir xil skaner ishlatilgan.

Bitta ommaviy CDN va ommaviy skaner minglab tomonlarda bor. Ularni bog'lovchi deb hisoblasangiz, hamma hodisa bitta "guruh"ga aylanadi va rahbar noto'g'ri qaror qabul qiladi. Bir narsa boshqasiga qanday bog'lanishini tartibli yozish kerak.

## Asosiy g'oya

**Diamond Model** (Caltagirone, Pendergast, Betz, 2013) hujum faoliyatining eng kichik birligini **hodisa** (diamond event) deb oladi. Uning birinchi aksiomasi: har intruziya hodisasida aktor maqsad sari qadam qo'yib, infratuzilma ustida imkoniyat (capability) ishlatib jabrlanuvchiga qarshi natija chiqaradi. To'rt asosiy belgi:

- **adversary** - kim (ko'pincha topilishda noma'lum);
- **capability** - nima bilan: vosita, texnika;
- **infrastructure** - qanday yetkazilgan: IP, domen, server;
- **victim** - kimga qarshi.

```mermaid
flowchart TB
  A["adversary"] --- C["capability"]
  A --- I["infrastructure"]
  C --- V["victim"]
  I --- V
```

Modeldagi meta-belgilar vaqt (boshlanish va tugash), phase, natija, yo'nalish, metodologiya va resurslardir. Har belgi qiymati **ishonch** (confidence) bilan keladi; maqola ishonchni qanday o'lchashni ataylab belgilamaydi. Hodisa qisman to'ldirilgan bo'lishi mumkin: ko'p belgilar avval noma'lum va keyin qo'shiladi.

Aktor ham bir xil emas. Maqola **adversary operator** (amalni bajaruvchi) va **adversary customer** (natijadan manfaat ko'ruvchi) ni ajratadi; ular bir kishi yoki alohida bo'lishi mumkin. Bu farq attribution nega qiyinligini ham ko'rsatadi.

## Chuqurroq: pivot, kampaniya va guruhlash

### Pivot

**Pivoting** to'rt belgining bog'liqligidan foydalanib yangi ma'lumot topish: bitta qiymatdan boshqasiga o'tasiz. Misol (maqola rasmidagi mantiq bilan): jabrlanuvchida topilgan capability C2 domenga ishora qiladi, domen IP'ga hal bo'ladi, firewall logi shu IP'ga boshqa hostlar ham ulanganini ko'rsatadi. Har o'tish gipoteza: keyingi qadamdan oldin dalilni tekshiring. Aks holda bir zaif bog'lanish butun zanjirni buzadi.

### Kill Chain va kampaniya

Lockheed Martin'ning Intrusion Kill Chain maqolasi indikatorlarni **atomic** (bo'linmaydigan: IP, email), **computed** (hodisa ma'lumotidan hisoblangan: hash, regex) va **behavioral** (ikkalasidan mantiq bilan yig'ilgan xulq) ga ajratadi. Intruziyalar bosqichlar bo'yicha yoziladi: Reconnaissance, Weaponization, Delivery, Exploitation, Installation, Command and Control, Actions on Objectives. Bir nechta intruziyada bosqichlar bo'yicha takrorlanadigan belgilar kampaniyani ko'rsatadi. Maqolada campaign analysis maqsadi "kim" emas, "qanday" ishlayotganini aniqlash, shaxsni aniqlash esa yon natija bo'lishi mumkinligi aytiladi.

### Activity group

Diamond Model'da **activity group** o'xshash belgi yoki xulqqa ega hodisalar va thread'larning ishonch bilan og'irlangan to'plami. Activity thread sababiy bog'langan (vaqt va sabab bo'yicha ketma-ket) hodisalar; group esa korrelyatsiya bo'yicha, sababiy bog'liqlik shart emas. Guruh odatda infratuzilma va capability o'xshashligidan tuziladi. Guruh nomi yorliq: u shaxs, tashkilot yoki davlatni isbotlamaydi. ATT&CK Groups sahifasi ham turli tashkilot ta'riflari qisman ustma-ust tushishini eslatadi (73-dars).

### Nega bog'lanish aldaydi

| Belgi | Nega zaif bo'lishi mumkin |
|---|---|
| Umumiy IP (CDN, hosting) | ko'p mijoz bir manzilda |
| Mashhur vosita | hamma ishlatishi mumkin, o'g'irlanishi va sotilishi ham |
| Bir xil TTP | keng tarqalgan usul |
| Vaqt yaqinligi | tasodif yoki umumiy voqea (yangi zaiflik) |
| Bir xil jabrlanuvchi | u shunchaki jozibador nishon |

Teskari xavf ham bor: aktor boshqa aktorning belgilarini ataylab qoldirishi mumkin. Shu sababli attribution har doim ishonch darajasi va muqobillari bilan yoziladi.

### Hodisadan thread'ga

Bitta intruziyada bir nechta Diamond hodisasi bo'ladi: xat yetkazilishi, havola ochilishi, skript ishga tushishi, C2 ulanishi. Ular vaqt va sabab bo'yicha tartiblansa **activity thread** hosil bo'ladi. Thread bitta aktor va bitta jabrlanuvchiga qarshi ketma-ketlikni ko'rsatadi, va undagi bo'shliq yig'ilmagan telemetriyani ochadi: masalan C2 ulanishi ko'ringan, lekin undan oldin nima ishga tushgani noma'lum bo'lsa, host loglari yetishmaydi.

| Bosqich | Capability | Infrastructure | Victim | Ishonch |
|---|---|---|---|---|
| Delivery | ish haqi mavzusidagi xat | yuboruvchi domen va IP | to'rt xodim | yuqori (pochta logi) |
| Exploitation | hujjat ochildi, skript | - | bitta ish stansiyasi | yuqori (Sysmon) |
| Installation | Run kaliti | - | o'sha host | o'rta |
| Command and Control | davriy ulanish | `203.0.113.45` | o'sha host | yuqori (flow) |

Jadvalda "Adversary" ustuni yo'q, chunki bu dalillarda u yo'q. Bu normal holat. Har qatorning manbasi yoziladi, shunda boshqa tahlilchi ishonch qaysi yozuvga tayanganini ko'radi.

### Kim uchun nima farq qiladi

Guruhlash SOC'ga uch amaliy foyda beradi: bir tergov ikki marta qilinmaydi; bir hodisada topilgan belgi ikkinchisida qidiriladi; rahbar "alohida tasodiflarmi yoki davom etayotgan urinishmi" degan savolga asosli javob oladi. Aktor ismi bu uch foydaning hech biri uchun shart emas. Ism kerak bo'ladigan holatlar (huquqiy choralar, davlat organlariga xabar) SOC ichida hal qilinmaydi va yurist bilan boshlanadi.

### Gipoteza va faraz

Guruhlash xulosasi farazlarga tayanadi: bu domen o'sha paytda faqat shu kampaniyaga xizmat qilgan; bu vosita kam tarqalgan; vaqt belgilari to'g'ri. CIA tahlil primeri asosiy farazlarni ochiq yozib tekshirishni tavsiya qiladi. Har farazga "yolg'on chiqsa nima o'zgaradi" deb yozing. Masalan domen boshqa mijozlarga ham xizmat qilgan bo'lsa, ofis va ombor hodisalari orasidagi bog'lanish faqat PowerShell xulqiga qoladi, u esa keng tarqalgan.

Attribution haqida yozganda uch darajani ajrating: **hodisalar bir-biriga bog'liq** (dalil: umumiy noyob belgilar), **ma'lum klasterga o'xshaydi** (dalil: tashqi hisobot bilan bir necha mustaqil belgi mosligi), **kim turgani** (odatda SOC doirasidan tashqarida). Birinchi darajani ko'pincha isbotlash mumkin, ikkinchisi ehtimoliy, uchinchisi huquq-tartibot va maxsus tahlil ishi. Hisobotda daraja aralashsa, o'quvchi eng kuchli da'voni eslab qoladi.

## Misol: to'rt hodisa

> **Ta'lim maqsadida.** Bu yerdagi phishing va skaner hodisalari faqat himoyachi ko'radigan sintetik yozuvlar. Ulardagi xodim loginlari shaxsga doir ma'lumot: real tizimda ularni faqat vakolat va zarur hajm doirasida ishlating (O'RQ-547, 10 va 19-moddalar, kurs talqini). Batafsil: 2-dars.

To'rt hodisani Diamond ko'rinishida yozamiz: capability, infrastructure va victim. Adversary noma'lum, shuning uchun maydon bo'sh. Avval pivot, keyin klasterlash.

```soc run
const I = soc.intel;
const ev = [
  { id: "H1-ofis", capability: ["ish-haqi-mavzusi", "kodlangan-PowerShell"], infrastructure: ["avtopark-hujjat.test", "203.0.113.45"], victim: ["s.toirova"] },
  { id: "H2-ombor", capability: ["kodlangan-PowerShell"], infrastructure: ["203.0.113.45", "ombor-hisob.test"], victim: ["b.ergashev"] },
  { id: "H3-kadrlar", capability: ["ommaviy-skaner"], infrastructure: ["umumiy-CDN"], victim: ["f.olimova"] },
  { id: "H4-panel", capability: ["ommaviy-skaner"], infrastructure: ["umumiy-CDN", "198.51.100.77"], victim: ["dev-panel"] },
];
const p = I.pivot(ev, "203.0.113.45");
console.log("pivot 203.0.113.45:", p.events.join(", "));
console.log("  yonidagilar:", p.related.filter((r) => r.feature !== "victim").map((r) => r.value).join(", "));
for (const common of [[], ["umumiy-CDN", "ommaviy-skaner"]]) {
  console.log("common =", common.length ? common.join(" + ") : "bo'sh");
  for (const c of I.cluster(ev, { common })) console.log("  ", c.events.join(" + "), "|", c.confidence, "|", c.shared.join(", ") || "-");
}
```

```text
pivot 203.0.113.45: H1-ofis, H2-ombor
  yonidagilar: ish-haqi-mavzusi, kodlangan-PowerShell, avtopark-hujjat.test, ombor-hisob.test
common = bo'sh
   H1-ofis + H2-ombor | o'rta | kodlangan-PowerShell, 203.0.113.45
   H3-kadrlar + H4-panel | o'rta | ommaviy-skaner, umumiy-CDN
common = umumiy-CDN + ommaviy-skaner
   H1-ofis + H2-ombor | o'rta | kodlangan-PowerShell, 203.0.113.45
   H3-kadrlar | bog'lanish yo'q | -
   H4-panel | bog'lanish yo'q | -
```

`203.0.113.45` dan pivot ofis va ombor hodisalarini bog'laydi va yangi domen `ombor-hisob.test` ni beradi: endi uni DNS va proxy loglarida qidirish mumkin. Birinchi klasterlashda (`common` bo'sh) ikkita guruh chiqdi va ikkalasida ham ishonch `o'rta`. Ikkinchi guruh faqat `umumiy-CDN` va `ommaviy-skaner` ga tayanadi. Ularni `common` ga qo'shsangiz, guruh ikkiga bo'linadi. Ya'ni birinchi natija bog'lanish emas, umumiy fonning o'zi edi. Model victim'ni bog'lovchi sifatida ishlatmaydi va faqat belgilar sonini sanaydi; "o'rta" yozuvi kim qilganini bildirmaydi.

Real tizimda ro'yxat hisoblanadi va yuritiladi: passive DNS'da manzilda nechta boshqa domen turibdi, vosita qanchalik tarqalgan, sizning muhitda qancha host shu qiymatga teginadi.

Endi "bu bitta kampaniyami" savoli. 8-darsdagi ACH usuli shu yerda ham ishlaydi: tasdiqni emas, rad etuvchi va ajratuvchi dalilni sanaydi.

```soc run
const r = soc.intel.ach({
  hypotheses: ["H-A: bitta kampaniya", "H-B: umumiy vosita, turli aktorlar", "H-C: tasodif"],
  evidence: [
    { text: "bir xil C2 IP", marks: ["CC", "I", "II"] },
    { text: "kodlangan PowerShell", marks: ["C", "C", "C"] },
    { text: "ikki xil phishing mavzusi", marks: ["N", "C", "C"] },
    { text: "bir hafta ichida", marks: ["C", "N", "I"] },
    { text: "hosting umumiy xizmat ekani", marks: ["I", "C", "C"] },
  ],
});
for (const h of r.ranking) console.log(h.hypothesis.padEnd(36), "qarshi:", h.against, "tarafdor:", h.support);
console.log("tasdiq bo'yicha birinchi:", r.naive);
console.log("diagnostik emas:", r.evidence.filter((e) => !e.diagnostic).map((e) => e.text).join(", "));
console.log("hal qiluvchi:", r.critical.join(", ") || "yo'q");
```

```text
H-A: bitta kampaniya                 qarshi: 1 tarafdor: 4
H-B: umumiy vosita, turli aktorlar   qarshi: 1 tarafdor: 3
H-C: tasodif                         qarshi: 3 tarafdor: 3
tasdiq bo'yicha birinchi: H-A: bitta kampaniya
diagnostik emas: kodlangan PowerShell
hal qiluvchi: bir xil C2 IP, hosting umumiy xizmat ekani
```

H-A va H-B `qarshi` balida teng (1), H-C uzoqroq qoldi. Tasdiq bo'yicha saralasangiz H-A birinchi chiqadi. `kodlangan PowerShell` diagnostik emas: u uchala gipotezaga mos. `bir xil C2 IP` va `hosting umumiy xizmat ekani` hal qiluvchi: bittasini olib tashlasangiz yetakchi o'zgaradi. `hosting umumiy xizmat ekani` hozircha tekshirilmagan faraz, xulosa esa aynan unga tayanadi. Demak keyingi qadam shu IP'ning hosting turini va boshqa mijozlarini tekshirish. Rahbarga to'g'ri gap: "Ikki hodisa bog'liq bo'lishi mumkin, ishonch past-o'rta, kim qilgani noma'lum."

### Mashq: bog'lanish kuchi

```soc run
type D = { capability: string[]; infrastructure: string[] };

// Natija: "kuchli" | "kuchsiz" | "bog'lanmagan"
function linkStrength(a: D, b: D, common: string[]): string {
  // TODO: hozir umumiy qiymat bo'lsa hammasini "kuchli" deydi
  const all = [...a.capability, ...a.infrastructure];
  return [...b.capability, ...b.infrastructure].some((v) => all.includes(v)) ? "kuchli" : "bog'lanmagan";
}

console.log(linkStrength(
  { capability: ["ommaviy-skaner"], infrastructure: ["umumiy-CDN"] },
  { capability: ["ommaviy-skaner"], infrastructure: ["umumiy-CDN"] },
  ["ommaviy-skaner", "umumiy-CDN"],
));
```

```soc test
const d = (capability: string[], infrastructure: string[]): any => ({ capability, infrastructure });
check("faqat ommaviy qiymatlar bog'lamaydi", () => linkStrength(d(["skaner"], ["cdn"]), d(["skaner"], ["cdn"]), ["skaner", "cdn"]) === "bog'lanmagan");
check("faqat infratuzilma umumiy bo'lsa kuchsiz", () => linkStrength(d(["a"], ["203.0.113.45"]), d(["b"], ["203.0.113.45"]), []) === "kuchsiz");
check("faqat vosita umumiy bo'lsa kuchsiz", () => linkStrength(d(["ps"], ["x"]), d(["ps"], ["y"]), []) === "kuchsiz");
check("ikki turdagi noyob belgi kuchli", () => linkStrength(d(["ps"], ["ip"]), d(["ps"], ["ip"]), ["cdn"]) === "kuchli");
check("umumiy qiymat yo'q", () => linkStrength(d(["a"], ["b"]), d(["c"], ["d"]), []) === "bog'lanmagan");
check("vosita nomi infratuzilmaga mos kelib qolsa sanalmaydi", () => linkStrength(d(["z"], ["b"]), d(["c"], ["z"]), []) === "bog'lanmagan");
```

Starter har qanday umumiy qiymatni kuchli bog'lanish deydi, shuning uchun umumiy CDN va mashhur skaner ham "kuchli" bo'lib chiqadi.

### Natijani hisobotga aylantirish

Rahbarga yoziladigan xulosa to'rt qismdan iborat bo'lsin. Nima bog'liq: ofis va ombor hodisalari, umumiy C2 manzili va bir xil PowerShell xulqi. Nima bog'liq emas yoki noma'lum: kadrlar portali va test paneli skanerlari faqat ommaviy vosita va CDN orqali o'xshaydi. Ishonch va nega: past-o'rta, chunki manzilning hosting turi hali tekshirilmagan. Nima o'zgartiradi: shu manzilda boshqa mijozlar ko'p bo'lsa bog'lanish zaiflashadi, ikkinchi noyob belgi (masalan bir xil sertifikat yoki bir xil fayl) topilsa kuchayadi.

Himoya qadamlari attribution'ni kutmaydi: ikki hostni tekshirish, `ombor-hisob.test` ni DNS va proxy tarixida qidirish, kodlangan PowerShell uchun qoidani sinash. Skaner hodisalari alohida ticket bo'ladi: ular umumiy fon bo'lsa ham, ochiq panelning o'zi tuzatilishi kerak. Model bu qarorlarni bermaydi, faqat hodisalarni bir xil shaklda yozib solishtirishga yordam beradi.

## Qachon qo'llamaslik kerak

**Har hodisada attribution qilmang.** Himoya qarorining ko'pi "kim" ni bilmasdan ham to'g'ri: sessiyani bekor qilish, infratuzilmani bloklash, texnikaga qoida yozish.

**Ommaviy belgidan klaster tuzmang.** CDN, ochiq vosita va keng tarqalgan TTP asos bo'lolmaydi.

**Pivot'ni cheksiz davom ettirmang.** Har qadamda ishonch kamayadi. Vaqt chegarasi va to'xtash mezonini yozing.

**Tashqi infratuzilmaga teginmang.** Tekshiruv faqat o'z loglaringiz va ochiq, qonuniy manbalar bilan; boshqaning serveriga ulanish yoki skanerlash kursda o'rgatilmaydi va ruxsatsiz bajarilmaydi (2-dars).

**Nomni ommaga chiqarmang.** Asossiz ayblov huquqiy va obro' oqibatlariga olib kelishi mumkin; TLP va yurist kerak (76 va 88-darslar).

**Modelni to'ldirish uchun taxmin yozmang.** Bo'sh katak xato emas. "Adversary" maydoniga dalilsiz nom yozilsa, keyingi tahlilchi uni tasdiqlangan fakt deb o'qiydi va qidiruvni shu nomga moslab toraytiradi.

## Amalda nima qilish kerak

- har jiddiy hodisani to'rt belgi bo'yicha yozing va noma'lumlarini ochiq qoldiring;
- `common` ro'yxatini (CDN, umumiy hosting, mashhur vosita) yuriting va muntazam yangilang;
- guruhlash xulosasida ishonch darajasini va qaysi belgiga tayanganini yozing;
- klaster nomini o'z ichki yorlig'ingiz qiling, vendor nomini esa manbasi bilan qo'shing;
- "kim" o'rniga "keyingi qadamda nimani ko'ramiz va nimani to'xtatamiz" savolini bering;
- yangi dalil kelsa, matritsani qayta hisoblang.

## Xulosa

- Diamond hodisasi to'rt belgi: adversary, capability, infrastructure, victim; ko'pi boshida noma'lum.
- Pivot yangi qidiruv beradi, lekin har o'tish tekshiriladigan gipoteza.
- Activity group korrelyatsiya bo'yicha tuziladi va shaxsni isbotlamaydi.
- Umumiy infratuzilma va vosita soxta bog'lanish beradi; common ro'yxati shundan himoya.
- ACH'da rad etuvchi dalil muhim; tenglik yangi ma'lumot kerakligini ko'rsatadi.
- Keyingi dars ma'lum belgilardan gipotezaga asoslangan faol qidiruvga o'tadi: threat hunting.
