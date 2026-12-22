---
n: 39
slug: attack-qamrovi
title: "ATT&CK qamrovi: xarita, chuqurlik va halol o'lchov"
summary: "Qamrov foizi maxraj, daraja va eskirishsiz ma'nosiz. Telemetriya, qoida va sinalgan qoida bosqichlari, maxrajni ochiq aytish, ATT&CK Navigator qatlami, DeTT&CT yondashuvi va D3FEND bog'lanishlarining chegarasi. Laboratoriyada paket qoidalarining qamrovi uch xil maxraj bilan hisoblanadi."
duration: 55
sources:
  - id: attack
    note: "Taktika, texnika, sub-texnika va ular bilan bog'liq data component'lar"
  - id: attack-navigator
    note: "Layer tushunchasi va formati: techniqueID, score (berilmasa unscored), comment, enabled, color, gradient"
  - id: attack-detection-strategies
    note: "Detection strategy: platformaga xos analytic'larni birlashtiruvchi konteyner"
  - id: dettect
    note: "Data source sifati, visibility va detection alohida baholanishi; visibility 0-4, detection -1 dan 5 gacha; applicable_to"
quiz:
  - q: "Hisobotda \"ATT&CK qamrovi 83%\" yozilgan. Birinchi so'raladigan savol?"
    options:
      - "Qoidalarning necha foizi oxirgi chorakda alert berib turgan?"
      - "Maxraj nima: qaysi texnikalar va platformalar sanalgan?"
      - "Bu son boshqa tashkilotlarning o'rtachasidan ancha yuqorimi?"
      - "Qoidalar Sigma formatida yozilib, repozitoriyada saqlanadimi?"
    answer: 1
    explain: "Maxrajsiz foiz taqqoslanmaydi: 36 texnikadan hisoblangan 83% va 147 texnikadan hisoblangan 21% bir xil qoidalar paketi."
  - q: "Telemetriya yig'ilmaydigan texnika uchun qoida yozilgan. Qanday hisoblanadi?"
    options:
      - "Qamrov bor: qoida yoqilgan, telemetriya alohida o'lchanadi"
      - "Sinalgan hisoblanadi, agar sintaksis tekshiruvidan o'tsa"
      - "Amalda qamrov yo'q: qoida kerakli hodisani ko'rmaydi"
      - "Yarim ball: manba ulansa, qoida albatta ishlab ketadi"
    answer: 2
    explain: "Qoida kirish ma'lumotisiz hech qachon ishlamaydi. Faqat windows va linux logi bilan qoida foizi 83% qolgan, amalda 14%."
  - q: "Texnikada bitta tor qoida bor va u sinalgan. To'g'ri talqin?"
    options:
      - "Sinalgan variantda ishlagan; boshqa variant va usullar haqida xulosa yo'q"
      - "Texnika to'liq qoplangan: sinovdan o'tgan qoida eng yuqori daraja"
      - "Qoida aniq: sinov real muhitda yolg'on alert bo'lmasligini ko'rsatdi"
      - "Sub-texnikalar ham qoplangan: ular ota texnika darajasini oladi"
    answer: 0
    explain: "Bitta texnika ko'p usulda bajariladi. Yashil katak faqat sinalgan namunalar haqida."
  - q: "DeTT&CT nimalarni bir-biridan alohida baholaydi?"
    options:
      - "Alert soni, tahlilchi vaqti va litsenziya xarajatini"
      - "Hujum guruhlari, ularning faolligi va sohaga qiziqishini"
      - "Qoida tili, so'rov tezligi va repozitoriya hajmini"
      - "Data source sifati, visibility va detection qamrovini"
    answer: 3
    explain: "Iz ko'rish imkoni (visibility) va uni avtomatik topish (detection) boshqa-boshqa narsa."
  - q: "Sinalgan qoida bir yil oldin tekshirilgan. Xaritada nima qilish kerak?"
    options:
      - "Sinalgan darajasida qoldirish: qoida matni o'zgarmagan"
      - "Eskirgan deb belgilash va hozirgi muhitda qayta sinash"
      - "Qoidani o'chirish: bir yil alert bermagan qoida keraksiz"
      - "Texnikani maxrajdan vaqtincha chiqarib, foizni qayta hisoblash"
    answer: 1
    explain: "Log formati, parser va muhit o'zgaradi. Eski sinov bugungi holatni isbotlamaydi."
  - q: "D3FEND texnikasi ATT&CK texnikasiga bog'langan. Bu nimani anglatadi?"
    options:
      - "Himoya o'rnatilgan va shu ATT&CK texnikasiga qarshi sinovdan o'tganini"
      - "Shu chora yoqilsa, hujumchi texnikaning birorta variantini bajara olmasligini"
      - "Umumiy artefakt orqali bog'langan nomzod, hali tekshirilmagan"
      - "Ikkalasini MITRE bitta mitigation sifatida tavsiya qilishini"
    answer: 2
    explain: "Bog'lanish D3FEND'ning artefakt modelidan avtomatik chiqariladi. Bu g'oya manbasi, dalil emas."
task:
  title: "Halol qamrov darajasi"
  prompt: |
    `qamrov(maxraj, rows, today)` funksiyasini yozing. Har `maxraj` id'si uchun daraja: `0` - telemetriya yo'q (yoki qator yo'q), `1` - telemetriya bor, qoida yo'q, `2` - telemetriya va qoida bor, `3` - qoida so'nggi 90 kun ichida (90 kun ham kiradi) sinalgan. `sinalganFoiz` - 3-darajadagilar ulushi **maxrajga** nisbatan, butunga yaxlitlangan. Natija `{ daraja, sinalganFoiz }`.
  lang: ts
  starter: |
    type Row = { id: string; telemetry: boolean; rules: number; lastTested?: string };
    function qamrov(maxraj: string[], rows: Row[], today: string) {
      const sinalgan = rows.filter((r) => r.lastTested).length; // TODO: maxraj, telemetriya va sinov eskirishini hisobga oling
      return { daraja: {} as Record<string, number>, sinalganFoiz: Math.round((sinalgan / rows.length) * 100) };
    }

    const rows: Row[] = [
      { id: "T1110.003", telemetry: true, rules: 2, lastTested: "2026-12-01" },
      { id: "T1486", telemetry: true, rules: 1, lastTested: "2026-03-10" },
      { id: "T1190", telemetry: true, rules: 0 },
    ];
    console.log(qamrov(["T1110.003", "T1486", "T1190", "T1039"], rows, "2026-12-22").sinalganFoiz);
  solution: |
    type Row = { id: string; telemetry: boolean; rules: number; lastTested?: string };
    function qamrov(maxraj: string[], rows: Row[], today: string) {
      const byId = new Map(rows.map((r) => [r.id, r]));
      const daraja: Record<string, number> = {};
      for (const id of maxraj) {
        const r = byId.get(id);
        let d = 0;
        if (r?.telemetry) {
          d = 1;
          if (r.rules > 0) {
            d = 2;
            if (r.lastTested && Date.parse(today) - Date.parse(r.lastTested) <= 90 * 86400000) d = 3;
          }
        }
        daraja[id] = d;
      }
      const uch = maxraj.filter((id) => daraja[id] === 3).length;
      return { daraja, sinalganFoiz: maxraj.length ? Math.round((uch / maxraj.length) * 100) : 0 };
    }

    const rows: Row[] = [
      { id: "T1110.003", telemetry: true, rules: 2, lastTested: "2026-12-01" },
      { id: "T1486", telemetry: true, rules: 1, lastTested: "2026-03-10" },
      { id: "T1190", telemetry: true, rules: 0 },
    ];
    console.log(qamrov(["T1110.003", "T1486", "T1190", "T1039"], rows, "2026-12-22").sinalganFoiz);
  solutionNotes: |
    - Maxraj qatorlar ro'yxati emas: ma'lumoti yo'q texnika ham maxrajda qoladi va 0 oladi.
    - Telemetriya bo'lmasa qoida hisobga kirmaydi.
    - 90 kun - kurs tanlagan muddat, standart emas; o'z muhitingizda o'zgarish tezligiga qarab belgilang.
  checklist:
    - "maxrajdagi har id uchun daraja bor"
    - "telemetriyasiz qoida 0 darajada"
    - "eskirgan sinov 3 emas, 2"
    - "foiz maxraj uzunligiga bo'linadi"
---

## Muammo

Avtopark rahbariyatiga SOC hisoboti boradi: "ATT&CK qamrovi 83%". Rahbar xursand: besh hujum usulidan to'rttasi ko'rinadi deb tushunadi. Ikki oydan keyin tashqi ilovadagi zaiflik orqali kirilgan voqea topilmay qoladi. Tergovda aniqlanadiki, o'sha texnika ro'yxatda "qamrovsiz" edi, lekin hech kim qatorlarga qaramagan, faqat bitta songa qaragan.

Ikkinchi holat: boshqa jamoa 21% deb hisobot beradi va "yomon ishlayotgan SOC" sifatida ko'riladi. Aslida uning qoidalari birinchi jamoanikidan kam emas: u kattaroq ro'yxatni maxraj qilgan.

Qamrov foizi o'lchov bo'lishi uchun uch narsa aytilishi kerak: **maxraj** (qaysi texnikalar), **daraja** (nimani "qoplangan" deymiz) va **eskirish** (qachon tekshirilgan). Ularsiz son bezak.

## Asosiy g'oya

**ATT&CK** hujumchi xatti-harakatlarining bilim bazasi: taktika (maqsad), texnika (usul) va sub-texnika (aniqroq usul). Texnikalar bilan data component'lar, ya'ni shu xatti-harakatni ko'rish uchun kerakli ma'lumot turlari ham bog'langan. ATT&CK'da **detection strategy** tushunchasi ham bor: bu platformaga xos analytic'larni bitta maqsad ostida birlashtiruvchi konteyner. Bir texnika Windows va bulutda boshqa-boshqa analytic talab qilishi shundan ko'rinadi.

Qamrovni bir nechta bosqichli shkala bilan o'lchang:

| Daraja | Savol | Dalil |
|---|---|---|
| 0 | Bu texnikani ko'radigan ma'lumot yo'q | manba ro'yxati |
| 1 | Telemetriya bor | log haqiqatan kelayotgani (30-dars) |
| 2 | Qoida yozilgan va yoqilgan | qoida repozitoriyasi |
| 3 | Qoida shu texnikaning namunasida ishlagani sinalgan | sinov natijasi va sanasi |

Har daraja pastdagisiga tayanadi. Telemetriyasiz qoida hech qachon ishlamaydi. Sinovsiz qoida ishlashi mumkin, ishlamasligi ham mumkin (35-dars).

### Maxraj

Maxraj tanlovining uch keng tarqalgan variantini solishtiring:

- **Butun matritsa.** Halol, lekin sizga tegishli bo'lmagan platformalar ham kiradi va son doim kichik chiqadi.
- **Sizdagi platformalar.** Windows, Linux, bulut, Kubernetes va hokazo. Ko'pincha eng foydali.
- **Tahdid modeli bo'yicha ro'yxat.** Sohangizga xos ssenariylar (4-dars). Aniqroq, lekin ro'yxatning o'zi tanlov: unutilgan texnika foizda ko'rinmaydi.

Qaysi birini tanlasangiz ham, hisobotda maxrajni yozing va uni o'zgartirganda eski sonlar bilan solishtirmang.

### Texnikadan ma'lumotga

Daraja 0 va 1 orasidagi farqni aniqlash uchun har texnikadan orqaga yuring: uni ko'rish uchun qanday ma'lumot kerak, u ma'lumot qaysi manbadan keladi, o'sha manba sizda yig'iladimi, kerakli maydonlari bormi. Masalan, shifrlash izini ko'rish uchun fayl yaratilishi va o'zgarishi kerak; endpoint'da bunday hodisalar yozilmasa, qoida yozishdan oldin yig'ishni yoqish kerak. Bu tartib log rejasini ham boshqaradi: yangi manba ulashdan oldin u nechta muhim texnikani 0 dan 1 ga ko'tarishini sanang (21-darsdagi manba tanlash).

"Telemetriya bor" degani ham darajali. Manba faqat serverlardan kelsa, ish stansiyalari ko'r. Maydon yo'q bo'lsa (masalan jarayon buyruq qatori yozilmasa), hodisa bor, lekin qoida shartini tekshirib bo'lmaydi. Shuning uchun xaritani tizim turlari bo'yicha alohida yuritish, kamida "ofis", "server", "bulut" deb ajratish foydali. Bitta umumiy yashil katak eng yaxshi qoplangan bo'lakni ko'rsatib, eng yomonini yashiradi.

## Chuqurroq: xarita, asboblar va chegaralar

**ATT&CK Navigator** matritsa ustida o'z "qatlam"ingizni (layer) chizadigan vosita. Qatlam JSON fayl: texnikalar ro'yxati, har biriga `techniqueID`, ixtiyoriy `score`, `comment`, `color` va `enabled`, hamda ranglar uchun `gradient`. Muhim tafsilot: `score` berilmagan texnika "unscored" hisoblanadi va gradientdan rang olmaydi, ya'ni bo'sh katak "nol" degani emas. Siz "yo'q" ni aniq 0 bilan yozing. `color` berilsa, u `score` rangini bekor qiladi, shuning uchun qo'lda bo'yalgan qatlamda rang va son bir-biriga zid bo'lib qolishi mumkin. Navigator mijoz tomonida ishlaydi, lekin qatlamda maxfiy ma'lumot bo'lsa (qaysi joyda ko'r ekaningiz shunday ma'lumot), loyiha hujjati o'z nusxangizni o'rnatib ishlatishni tavsiya qiladi.

**DeTT&CT** (Rabobank CDC) uch narsani alohida baholaydi: data source sifati, **visibility** (hujum izini ko'rish uchun yetarli va sifatli manba bormi) va **detection**. Visibility 0 dan 4 gacha, detection -1 dan 5 gacha baholanadi, detection balli qo'lda qo'yiladi. Ballar tizim turiga (`applicable_to`) qarab farqlanishi mumkin: ofis kompyuterida bor narsa serverda bo'lmasligi mumkin. Bu darsdagi to'rt darajali shkala DeTT&CT shkalasi emas, soddalashtirilgan o'quv shkalasi.

**D3FEND** himoya usullarining bilim bazasi va ba'zi texnikalarni ATT&CK bilan bog'laydi. Bu bog'lanishlar D3FEND'ning artefakt modelidan avtomatik chiqariladi: ikki tomon bitta turdagi obyektga (masalan fayl) tegsa, bog'lanadi. Demak `T1486` uchun "File Integrity Monitoring" chiqishi "shu nazorat shifrlashni to'xtatadi" degani emas. Bu tekshiriladigan nomzodlar ro'yxati.

**Katak ichidagi chuqurlik.** Bitta texnika o'nlab usulda bajariladi. Bitta qoida odatda bir-ikkitasini ko'radi. Matritsada yashil katak "shu texnika yopildi" deb o'qiladi, aslida "shu texnikaning sinalgan namunasida ishladi" deyilishi kerak. Muhim texnikalarga qoidalar sonini, ular ko'radigan manbalarni va ma'lum ko'r nuqtalarni izoh sifatida yozing.

## Misol: paket qoidalarining qamrovi

Quyidagi bloklar laboratoriyaning 25 ta tayyor qoidasini baholaydi. Hisobda ikki soddalashtirish bor va ularni bilib turing: texnikalar katalogi kurs uchun tanlangan qism (to'liq ATT&CK emas) va "sinalgan" deganda qoida shu texnikaning laboratoriya izida alert bergani tushuniladi. Real muhitda sinov o'z muhitingizda o'tkaziladi.

### Qatorlarni o'qing, songa emas

```soc run
const c = soc.attack.coverage(soc.detect.library());
console.log(`maxraj ${c.total} (lab ssenariylaridagi texnikalar)`);
console.log(`telemetriya ${c.telemetry.percent}%, qoida ${c.rule.percent}%, sinalgan ${c.tested.percent}%`);
console.log("sinalmagan qatorlar:");
for (const r of c.rows.filter((r) => !r.tested))
  console.log(`  ${r.id.padEnd(9)} ${r.name.slice(0, 34).padEnd(34)} | ${r.telemetry.join(",").padEnd(12)} | qoida ${r.rules.length}`);
```
```text
maxraj 36 (lab ssenariylaridagi texnikalar)
telemetriya 100%, qoida 83%, sinalgan 78%
sinalmagan qatorlar:
  T1039     Data from Network Shared Drive     | flow         | qoida 0
  T1078.004 Cloud Accounts                     | idp,cloudtrail | qoida 0
  T1190     Exploit Public-Facing Application  | web          | qoida 0
  T1204.001 Malicious Link                     | dns,proxy    | qoida 0
  T1204.002 Malicious File                     | sysmon       | qoida 1
  T1505.003 Web Shell                          | web          | qoida 1
  T1534     Internal Spearphishing             | mail         | qoida 0
  T1613     Container and Resource Discovery   | k8s          | qoida 0
```

Sakkiz qator ikki xil ish talab qiladi. Olti texnikada qoida yo'q: telemetriya bor, demak bu qoida yozish navbati. Ikki texnikada (`T1204.002`, `T1505.003`) qoida bor, lekin laboratoriya izida ishlamadi: yo qoida boshqa variantni ko'radi, yo sinov namunasi mos emas, yo qoida xato. Ikkalasini tekshirmasdan "qoida bor" deb yashil bo'yash eng ko'p uchraydigan o'zini aldash.

### Maxraj va manba o'zgarsa

```soc run
const lib = soc.detect.library();
const hollar: [string, Parameters<typeof soc.attack.coverage>[1]][] = [
  ["ssenariy texnikalari", {}],
  ["lab katalogi (all)", { of: "all" }],
  ["faqat windows va linux log", { sources: ["windows", "linux"] }],
];
for (const [nom, o] of hollar) {
  const c = soc.attack.coverage(lib, o);
  const amalda = c.rows.filter((r) => r.telemetry.length && r.rules.length).length;
  console.log(`${nom.padEnd(26)} N=${String(c.total).padStart(3)} | telemetriya ${String(c.telemetry.percent).padStart(3)}% | qoida ${String(c.rule.percent).padStart(2)}% | qoida VA telemetriya ${String(Math.round((amalda / c.total) * 100)).padStart(2)}% | sinalgan ${String(c.tested.percent).padStart(2)}%`);
}
```
```text
ssenariy texnikalari       N= 36 | telemetriya 100% | qoida 83% | qoida VA telemetriya 83% | sinalgan 78%
lab katalogi (all)         N=147 | telemetriya  24% | qoida 21% | qoida VA telemetriya 20% | sinalgan 19%
faqat windows va linux log N= 36 | telemetriya  14% | qoida 83% | qoida VA telemetriya 14% | sinalgan 14%
```

Birinchi ikki qator: qoidalar bir xil, foiz 83 dan 21 ga "tushdi". Uchinchi qator xavfliroq. SOC faqat Windows va Linux logini yig'sa, "qoida" ustuni baribir 83% ko'rsatadi, chunki qoida fayli mavjud. Amalda ishlaydigani 14%. Shuning uchun hisobotda "qoida bor" sonini hech qachon yolg'iz bermang: qoida **va** telemetriya, yoki sinalgan.

### Navigator qatlami

```soc run
const c = soc.attack.coverage(soc.detect.library());
const daraja = (r: (typeof c.rows)[number]) => (r.tested ? 3 : r.rules.length ? 2 : r.telemetry.length ? 1 : 0);
const layer = {
  name: "Avtopark qamrovi",
  domain: "enterprise-attack",
  gradient: { colors: ["#ffffff", "#2e7d32"], minValue: 0, maxValue: 3 },
  techniques: c.rows.map((r) => ({ techniqueID: r.id, score: daraja(r), comment: r.rules.join("; ") || "qoida yo'q" })),
};
for (const t of layer.techniques.filter((t) => ["T1039", "T1190", "T1505.003", "T1486"].includes(t.techniqueID))) console.log(JSON.stringify(t));
const son = [0, 1, 2, 3].map((s) => `${s}: ${layer.techniques.filter((t) => t.score === s).length}`);
console.log(`daraja bo'yicha texnikalar | ${son.join(" | ")}`);
```
```text
{"techniqueID":"T1039","score":1,"comment":"qoida yo'q"}
{"techniqueID":"T1190","score":1,"comment":"qoida yo'q"}
{"techniqueID":"T1486","score":3,"comment":"Ommaviy fayl yaratish (shifrlash belgisi)"}
{"techniqueID":"T1505.003","score":2,"comment":"Web server process'i shell buyrug'ini bajardi"}
daraja bo'yicha texnikalar | 0: 0 | 1: 6 | 2: 2 | 3: 28
```

Bu to'liq qatlam fayli emas, uning asosiy qismi: `techniques` va `gradient`. Muhimi, xarita qo'lda bo'yalmaydi, qoidalar va sinov natijalaridan **generatsiya qilinadi**. Qo'lda bo'yalgan xarita birinchi qoida o'zgarishida eskiradi. Generatsiya CI'ga qo'shilsa (35-dars), har o'zgarishda xarita ham yangilanadi.

### Mashq: halol daraja

```soc run
type Row = { id: string; telemetry: boolean; rules: number; lastTested?: string };
function qamrov(maxraj: string[], rows: Row[], today: string) {
  const sinalgan = rows.filter((r) => r.lastTested).length; // TODO: maxraj, telemetriya va sinov eskirishini hisobga oling
  return { daraja: {} as Record<string, number>, sinalganFoiz: Math.round((sinalgan / rows.length) * 100) };
}

const rows: Row[] = [
  { id: "T1110.003", telemetry: true, rules: 2, lastTested: "2026-12-01" },
  { id: "T1486", telemetry: true, rules: 1, lastTested: "2026-03-10" },
  { id: "T1190", telemetry: true, rules: 0 },
];
console.log(qamrov(["T1110.003", "T1486", "T1190", "T1039"], rows, "2026-12-22").sinalganFoiz);
```
```soc test
const R = (id: string, telemetry: boolean, rules: number, lastTested?: string) => ({ id, telemetry, rules, lastTested });
const t = "2026-12-22";
check("asosiy namuna 25%", () => qamrov(["T1110.003", "T1486", "T1190", "T1039"], rows, t).sinalganFoiz === 25);
check("darajalar to'g'ri", () => {
  const d = qamrov(["T1110.003", "T1486", "T1190", "T1039"], rows, t).daraja;
  return d["T1110.003"] === 3 && d["T1486"] === 2 && d["T1190"] === 1 && d["T1039"] === 0;
});
check("telemetriyasiz qoida 0", () => qamrov(["A"], [R("A", false, 3, t)], t).daraja["A"] === 0);
check("90 kunlik sinov hali yaroqli", () => qamrov(["A"], [R("A", true, 1, "2026-09-23")], t).daraja["A"] === 3);
check("91 kunlik sinov eskirgan", () => qamrov(["A"], [R("A", true, 1, "2026-09-22")], t).daraja["A"] === 2);
check("maxrajdan tashqaridagi qator sanalmaydi", () => qamrov(["A", "B"], [R("A", true, 1, t), R("Z", true, 1, t)], t).sinalganFoiz === 50);
```

### Bitta texnikani chuqur o'qish

Xaritadagi katakni ochib, ichidagi dalilni ko'ring. `T1110.003` (password spraying) uchun laboratoriya paketida ikki qoida bor va ikkalasi ham IdP loglariga tayanadi. Demak ofis kompyuterlaridagi yoki server'dagi parol urinishlari shu katak ichida ko'rinmaydi: ular boshqa manbada yoziladi va boshqa qoida talab qiladi. Katak yashil, lekin yashillik bitta kirish nuqtasi haqida.

Har muhim texnika uchun qisqa izoh yozing: qaysi kirish nuqtalari (VPN, IdP, SSH, ilova) qamralgan, qaysilari yo'q, qoida qaysi chegaradan past faoliyatni ko'rmaydi. Bu izoh Navigator qatlamidagi `comment` maydoniga to'g'ri keladi. Purple team mashqida aynan shu izohdagi "yo'q" qismlar sinov rejasiga aylanadi.

### Bo'shliqlarni navbatga qo'yish

Xarita qizil kataklar ro'yxatini beradi, lekin hammasini bir vaqtda yopib bo'lmaydi. Har bo'shliqqa to'rt savol bering:

1. Bu texnika tahdid modelimizdagi ssenariyda bormi (4-dars)?
2. U qaysi muhim aktivga yo'l ochadi?
3. Telemetriya tayyormi (qoida yozish arzon) yoki avval manba ulash kerakmi?
4. Uni oldini olish nazorati yopadimi? Patch yoki sozlama bilan yo'q qilinadigan yo'lga detection yozish ikkinchi navbatda.

Avtopark misolida `T1190` birinchi o'ringa chiqadi: tashqi ilovalar bor, web logi allaqachon kelyapti, demak ish faqat qoidada va zaiflik boshqaruvida (104-dars). `T1613` esa Kubernetes auditi borligi sababli arzon, lekin uning shovqini yuqori bo'lishi mumkin, shuning uchun alert emas, risk signali bo'lib kirishi ma'qul (38-dars).

Rahbariyatga hisobot ham shu ro'yxatdan tuziladi: "uchta muhim ssenariydan ikkitasida birinchi bosqich ko'rinadi, uchinchisida ko'rinmaydi, chunki web qoidasi yo'q, ikki haftalik ish" degan jumla "83%" dan ko'ra qaror qabul qilishga ancha yaqin.

### Eskirish

Xarita yaratilgan kuni to'g'ri bo'ladi, keyin sekin yolg'onga aylanadi. 5-darsda uch bosqichni (telemetriya, qoida, sinov) ko'rgandik; endi ularga vaqtni qo'shamiz. Darajani tushiradigan voqealarni oldindan belgilang: log agenti yoki parser yangilandi, maydon nomi o'zgardi, ilova boshqa platformaga ko'chdi, qoida tahrirlandi yoki istisno qo'shildi (36-dars), manba jim qoldi (30-dars). Bunday voqeadan keyin tegishli qatorlar "qayta sinash kerak" holatiga o'tsin, muddat tugashini kutib o'tirmasdan.

Sinov sanasini saqlash uchun alohida tizim shart emas: qoida fayli yonida sinov namunasi va oxirgi muvaffaqiyatli yurgizilgan sana tursa, qatlam generatori shundan o'qiydi. Qo'lda yuritiladigan jadval bu intizomni uzoq ushlab turmaydi.

## Qachon qo'llamaslik kerak

**Qamrovni maqsadga aylantirmang.** "Chorak oxiriga 90%" rejasi oson texnikalarga sayoz qoida yozishga undaydi. Ustuvorlik tahdid modeli va crown jewels'dan kelsin.

**Jamoalar yoki mahsulotlarni foiz bilan solishtirmang.** Maxraj, daraja va sinov usuli bir xil bo'lmasa, taqqoslash ma'nosiz.

**Xarita himoya sifatini o'lchamaydi.** Qamrov alertga tahlilchi javob berishini, navbat to'lib ketmaganini yoki precision'ni ko'rsatmaydi (34-dars).

**Matritsadan tashqaridagini unutmang.** Ma'lum texnikalar ro'yxati barcha hujumni qamramaydi. Gipotezaga asoslangan hunting (78-dars) shu bo'shliqni to'ldirishga yordam beradi.

**Kichik jamoada hamma katakni baholashga urinmang.** DeTT&CT hujjati ham bilgan va ko'rsatmoqchi bo'lgan qismingizdan boshlashni tavsiya qiladi.

**Kichik ro'yxatda foizni yaxlitlab aldanmang.** Sakkiz texnikadan bittasi 12.5 foiz; bitta qoida qo'shilishi sonni keskin o'zgartiradi. Kichik maxrajda foizdan ko'ra "8 tadan 6 tasi" deb yozish halolroq.

## Amalda nima qilish kerak

- Maxrajni yozma belgilang: platformalar, ro'yxat manbasi va ATT&CK versiyasi.
- Har texnika uchun darajani dalildan hisoblang: kelayotgan log, yoqilgan qoida, sanali sinov.
- Qatlamni qo'lda bo'yamang, repozitoriyadan generatsiya qiling.
- Sinov sanasi eskirganlarni alohida rangda ko'rsating va purple team rejasiga qo'shing (106-dars).
- Rahbarga bitta foiz o'rniga uch narsani bering: eng muhim yopilmagan ssenariylar, nima uchun yopilmagani (log, qoida yoki sinov) va narxi.
- ATT&CK versiyasi yangilanganda texnika id'lari o'zgarishini tekshiring: ba'zi texnikalar bekor qilinib, boshqasiga ko'chiriladi.

## Xulosa

- Qamrov foizi maxraj, daraja va sinov sanasi bilan birga aytiladi.
- Telemetriyasiz qoida qamrov emas: laboratoriyada 83% ko'ringan paket amalda 14% bo'lib chiqdi.
- Navigator qatlami natijani ko'rsatadi, o'lchamaydi; uni dalildan generatsiya qiling.
- D3FEND bog'lanishlari avtomatik nomzodlar, himoya isboti emas.
- Keyingi dars qamrov bo'shliqlarini yaxshi signal beradigan tuzoqlar bilan to'ldirishni ko'radi.
