---
n: 5
slug: attack-va-d3fend
title: "ATT&CK va D3FEND himoyachi ko'zi bilan: detection strategy, analytic va qarshi choralar"
summary: "ATT&CK texnikasidan ishlaydigan himoyagacha bo'lgan yo'l: detection strategy, analytic, data component va log manbasi. D3FEND qarshi choralar lug'ati nima beradi va uning ATT&CK bilan avtomatik bog'lanishi nega tayyor reja emas. Laboratoriyada qamrov uch bosqichda o'lchanadi: telemetriya, qoida, sinov."
duration: 50
sources:
  - id: attack
    note: "T1110.003 Password Spraying sahifasi: taktika, mitigation'lar (M1036, M1032, M1027) va detection strategy DET0487"
  - id: attack-detection-strategies
    note: "Detection strategy ta'rifi, platformaga xos analytic'lar; DET0487 dagi AN1336: data component DC0002, log manbasi va mutable element'lar"
  - id: attack-updates
    note: "v18 (2025-10): detection strategy va analytic kiritildi, data source eskirdi; v19 (2026-04): Defense Evasion ikkiga bo'lindi; v20 (2026-10-13) joriy"
  - id: d3fend
    note: "D3FEND 1.6.0: qarshi choralar bilim grafi; FAQ: chorani buyurmaydi, ustuvorlik va samaradorlik bermaydi; ATT&CK bog'lanishlari inferred va experimental deb belgilangan"
quiz:
  - q: "Vendor taqdimotida \"ATT&CK texnikalarining 95 foizini qoplaymiz\" deyilgan. Birinchi so'raladigan savol qaysi?"
    options:
      - "Qolgan 5 foiz qaysi taktikada va ular qaysi versiyada qo'shiladi"
      - "Jami qoidalar soni nechta: qoida ko'p bo'lsa, qamrov chuqur bo'ladi"
      - "Maxraj nima, qaysi log kerak va har texnika sinovda alert berganmi"
      - "Foiz ATT&CK'ning joriy versiyasi bo'yicha hisoblanganmi"
    answer: 2
    explain: "Foiz maxraj va \"qoplash\" ta'rifisiz ma'nosiz. Qoida yozilgan bo'lsa ham, manba yig'ilmasa yoki qoida o'sha texnika izida sinalmagan bo'lsa, amalda himoya yo'q. Qoidalar soni chuqurlikni ko'rsatmaydi."
  - q: "ATT&CK'dagi analytic nimani beradi?"
    options:
      - "Bitta platforma uchun nimani kuzatish: ma'lumot, log manbasi, sozlanadigan element'lar"
      - "Chegara va istisnolari tanlab qo'yilgan, har qanday SIEM'ga o'zgarishsiz qo'yiladigan qoida"
      - "Texnikaning oldini olish yoki ta'sirini kamaytirish uchun tavsiya etilgan sozlamalar ro'yxati"
      - "Shu texnikani ishlatgan guruhlar va zararli dasturlarning to'liq ro'yxati"
    answer: 0
    explain: "Analytic aniqlash g'oyasini va kerakli telemetriyani tasvirlaydi. Threshold, oyna va istisnolarni (mutable element) o'z muhitingizda tanlaysiz, so'rovni o'z tilingizda yozasiz."
  - q: "D3FEND MFA push so'rovlari texnikasi (T1621) uchun `Process Spawn Analysis` ni ko'rsatdi. To'g'ri munosabat qaysi?"
    options:
      - "EDR'da process qoidasi yozish: D3FEND bog'lanishi sinalgan tavsiya"
      - "D3FEND'dan voz kechish: bitta o'rinsiz bog'lanish lug'at xatoligini ko'rsatadi"
      - "`T1621` ni qamrov ro'yxatidan chiqarish: mos chorasiz uni aniqlab bo'lmaydi"
      - "Uni nomzod deb ko'rib, bu ssenariyda nega ishlamasligini yozish"
    answer: 3
    explain: "D3FEND sahifalari bunday bog'lanishlarni inferred va experimental deb belgilaydi, FAQ esa chorani buyurmasligi va samaradorlikni baholamasligini aytadi. IdP'dagi push rad etishlariga process tahlili yordam bermaydi."
  - q: "Qoidada `attack.t1505.003` tegi bor, lekin laboratoriya T1505.003 deb belgilagan web hodisalarida u alert bermadi, chunki u auditd'dagi shell ishga tushishiga qaraydi. Qamrov jadvalida nima yozasiz?"
    options:
      - "Qoplangan: qoida `attack.t1505.003` tegli va auditd manbasi yig'ilyapti"
      - "Qoida bor, shu web izida sinalmagan: web log uchun qoida va sinov kerak"
      - "Qoida buzuq: web hodisasida alert bermadi, uni jadvaldan olib tashlash kerak"
      - "Texnika bu muhitga tegishli emas: web izida qoida hech narsa topmadi"
    answer: 1
    explain: "Teg muallifning da'vosi, sinov esa dalil. Qoida texnika zanjirining boshqa qadamini ko'rishi mumkin; yuklangan faylga murojaat bosqichi alohida tekshirilmasa, u ko'r nuqta bo'lib qoladi."
  - q: "ATT&CK mitigation va D3FEND countermeasure haqida qaysi fikr to'g'ri?"
    options:
      - "Mitigation faqat aniqlash, D3FEND esa faqat oldini olish choralarini sanaydi"
      - "Mitigation sinalgan va kafolatlangan chora, D3FEND esa sinalmagan taklif"
      - "Ikkalasi reja uchun lug'at: muhitingizda ishlashini o'zingiz tekshirasiz"
      - "D3FEND v20 dan boshlab ATT&CK mitigation'larining yangi nomi"
    answer: 2
    explain: "Mitigation texnikaga bog'langan umumiy chora, D3FEND choralarni batafsilroq tasniflaydi va Harden, Detect kabi guruhlarga ajratadi. Ikkalasi ham samaradorlik kafolati emas."
  - q: "SOC faqat Windows, Linux va IdP loglarini yig'adi. Qoidalar kutubxonasi o'zgarmadi. Qaysi ko'rsatkich pasaymaydi?"
    options:
      - "\"Qoida bor\" foizi: u qoida fayllarini sanaydi, manba o'chsa ham o'zgarmaydi"
      - "\"Telemetriya bor\" foizi: texnika izi manbalar ro'yxatiga bog'liq emas"
      - "\"Sinalgan\" foizi: bir marta o'tgan sinov manba uzilgach ham saqlanadi"
      - "Uchalasi ham pasayadi, chunki ular bir xil manbalardan hisoblanadi"
    answer: 0
    explain: "Shu sababli faqat qoida sonidan tuzilgan qamrov xaritasi aldaydi: DNS qoidasi bor, DNS logi esa kelmayapti."
task:
  title: "Texnika uchun keyingi ish"
  prompt: |
    `keyingiIsh(id, sources)` funksiyasini yozing. `id` - ATT&CK texnikasi, `sources` - SOC yig'ayotgan log manbalari. Laboratoriyadagi `soc.detect.library()` qoidalari bilan qamrovni hisoblab, **birinchi** yetishmayotgan bosqichni qaytaring:

    1. `"manba yoqish"`: shu manbalarda texnikaning izi ko'rinmaydi.
    2. `"qoida yozish"`: iz ko'rinadi, lekin shu texnika tegli qoida yo'q.
    3. `"qoidani sinash"`: qoida bor, lekin texnika izida alert bermagan.
    4. `"ko'rib chiqish"`: uchalasi ham bor.

    `soc.attack.coverage(qoidalar, { of: [id], sources })` natijasidagi `rows[0]` da `telemetry` (massiv), `rules` (massiv) va `tested` (boolean) bor. Starter faqat qoida borligini tekshiradi.
  lang: ts
  starter: |
    function keyingiIsh(id: string, sources: string[]): string {
      const row = soc.attack.coverage(soc.detect.library(), { of: [id], sources: sources as never }).rows[0];
      // TODO: avval telemetriya, keyin qoida, keyin sinov
      return row.rules.length ? "ko'rib chiqish" : "qoida yozish";
    }

    console.log(keyingiIsh("T1071.004", ["windows", "linux"]));
  solution: |
    function keyingiIsh(id: string, sources: string[]): string {
      const row = soc.attack.coverage(soc.detect.library(), { of: [id], sources: sources as never }).rows[0];
      if (!row.telemetry.length) return "manba yoqish";
      if (!row.rules.length) return "qoida yozish";
      if (!row.tested) return "qoidani sinash";
      return "ko'rib chiqish";
    }

    console.log(keyingiIsh("T1071.004", ["windows", "linux"]));
  solutionNotes: |
    - Tartib bog'liqlikdan kelib chiqadi: manbasiz qoida hech qachon ishlamaydi, qoidasiz sinov bo'lmaydi.
    - `rules.length` manbaga bog'liq emas, shuning uchun uni birinchi tekshirish noto'g'ri xulosa beradi.
    - `"ko'rib chiqish"` "himoyalangan" degani emas: sinov laboratoriyaning bitta izida o'tgan.
  checklist:
    - "manba yo'q bo'lsa natija har doim \"manba yoqish\""
    - "qoida borligi telemetriyadan keyin tekshiriladi"
    - "teg bor, lekin alert yo'q holat \"qoidani sinash\""
    - "hamma bosqich o'tganda ham natija \"qoplangan\" deb atalmaydi"
---

## Muammo

Avtopark MChJ rahbari yil yakunida bitta savol beradi: "Biz hujumlarning necha foizidan himoyalanganmiz?" SOC muhandisi ATT&CK jadvalini ochadi, qoidasi bor kataklarni bo'yaydi va yashil xarita ko'rsatadi. Bir oydan keyin ma'lum bo'ladi: DNS tunnel qoidasi yashil edi, lekin DNS serverning loglari SIEM'ga umuman yuborilmagan. Xarita qoida fayllarini sanagan, ko'rish qobiliyatini emas.

Ikkinchi holat ham tez uchraydi. Muhandis vendor ro'yxatidan "bu texnikaga qarshi chora" degan yozuvni ko'radi va uni rejaga ko'chiradi. Chora qayerdan kelgani, qaysi ma'lumotga tayanishi va shu muhitda ishlashi hech kim tomonidan tekshirilmaydi.

Ikkala xato ham bitta sababdan: freymvork lug'at, o'lchov vositasi emas. Bu darsda lug'atdan dalilgacha bo'lgan yo'lni ko'ramiz.

## Asosiy g'oya

### ATT&CK: texnika va taktika

ATT&CK - kuzatilgan hujumchi xatti-harakatlarining MITRE yuritadigan katalogi. **Taktika** hujumchining maqsadi (masalan Credential Access), **texnika** shu maqsadga erishish usuli (Brute Force, `T1110`), **sub-technique** esa aniqroq varianti (Password Spraying, `T1110.003`: bir yoki bir nechta keng tarqalgan parolni ko'p akkauntga sinash). Offensive kursida siz bu katalogni hujum bosqichlari xaritasi sifatida ko'rgansiz. Himoyachi uni boshqacha o'qiydi: har texnika "biz buni qayerda ko'ramiz va nima bilan to'xtatamiz" degan savol.

Katalog o'zgaradi, shuning uchun versiya yoziladi. 2026 yil oktabrida chiqqan v20 joriy (laboratoriyada v20.1). Undan oldin v19 (2026 yil aprel) Enterprise'dagi Defense Evasion taktikasini Stealth va Defense Impairment'ga bo'ldi, natijada Enterprise'da 15 taktika bor. Eski xarita yoki qoida tegi bilan ishlaganda bu o'zgarishlarni tekshiring.

### Detection strategy, analytic, data component

2025 yil oktabridagi v18 aniqlash qismini qayta qurdi. Texnika sahifasidagi erkin matnli "Detection" o'rniga uch obyekt keldi:

- **Detection strategy** - texnikani aniqlashning yuqori darajadagi yondashuvi. U bir nechta platformaga xos analytic'larni birlashtiradi.
- **Analytic** - bitta platforma uchun nimani qidirish: xatti-harakat tavsifi, log manbalari va sozlanadigan element'lar.
- **Data component** - kuzatiladigan ma'lumot turi, masalan `User Account Authentication` (`DC0002`): muvaffaqiyatli va muvaffaqiyatsiz kirish urinishlari.

Eski **data source** tushunchasi shu relizda eskirgan deb e'lon qilindi.

Misol: `T1110.003` sahifasida `DET0487` strategiyasi bor. Uning Windows analytic'i `AN1336` qisqa oynada ko'p turli akkauntda ko'p muvaffaqiyatsiz autentifikatsiyani tasvirlaydi, data component `DC0002`, log manbasi Security kanalidagi `4625`, `4771` va `4648` hodisalari. Sozlanadigan element'lar (mutable elements): nechta akkaunt chegara (`PasswordReuseThreshold`), korrelyatsiya oynasi (`TimeWindow`) va qaysi guruhlarga e'tibor berish (`TargetGroupFilter`).

```mermaid
flowchart LR
  T["Texnika T1110.003"] --> S["Detection strategy DET0487"]
  S --> A["Analytic AN1336 (Windows)"]
  A --> C["Data component DC0002"]
  C --> L["Log manbasi: Security 4625, 4771, 4648"]
  A --> M["Mutable element: threshold, oyna, guruh filtri"]
  L --> R["Sizning qoidangiz va sinovingiz"]
```

Oxirgi bo'g'in ATT&CK'da yo'q. Katalog "shu ma'lumotda shunday naqshni qidiring" deydi, lekin chegarani tanlash, so'rovni yozish va uni sinash sizning ishingiz (31-35 darslar).

### Mitigation va D3FEND

Texnika sahifasida aniqlashdan tashqari **mitigation** ham bor. Password spraying uchun akkauntdan foydalanish siyosati (`M1036`), MFA (`M1032`) va parol siyosati (`M1027`). Shu sahifadagi `M1036` tavsifining o'zi ogohlantiradi: juda qattiq bloklash siyosati hamma akkauntni qulflab, o'zi xizmat to'xtashiga aylanishi mumkin.

**D3FEND** - MITRE'ning kiberhimoya choralari bo'yicha bilim grafi (laboratoriyada 1.6.0). Mitigation qisqa tavsiya bo'lsa, D3FEND choralarni batafsil tasniflaydi: `Harden` (mustahkamlash), `Detect` (aniqlash), `Isolate` (ajratish), `Deceive` (aldash), `Evict` (chiqarib yuborish) va boshqa guruhlar. Har chora qaysi raqamli artefakt ustida ishlashi bilan tasvirlanadi.

D3FEND nimani **qilmasligi** ham muhim. Uning FAQ sahifasiga ko'ra u aniq chorani buyurmaydi, ustuvorlik bermaydi va samaradorlikni baholamaydi. ATT&CK texnikalari bilan bog'lanishlar esa qo'lda tanlangan javob emas: chora va texnika bir xil artefaktga tegsa, bog'lanish avtomatik chiqariladi. D3FEND sahifalarida bu bog'lanishlar inferred (mantiqiy chiqarilgan) va experimental deb belgilangan.

### Mutable element nega muhim

Analytic'ni ko'chirib qo'yish nega yetmasligini mutable element'lar ko'rsatadi. Avtopark MChJ'da xodimlar bir necha o'nta, ofis esa bitta tashqi IP ortida. Chegara "o'n akkaunt" bo'lsa, ertalab VPN sertifikati almashib hamma parolini xato tergan kuni qoida o'z ofisingizni ko'rsatishi mumkin. Chegarani ko'tarsangiz, sekin va kam akkauntga urinish oynaga sig'may qoladi. Oyna, chegara va guruh filtri - bu uch dastak, har biri false positive va false negative o'rtasidagi savdo. ATT&CK dastaklar borligini aytadi, ularning qiymatini sizning loglaringiz aytadi (29-darsdagi baseline, 34-darsdagi hisob).

Shuning uchun analytic'dan olinadigan narsa uch qator yozuvga aylanadi: "qaysi ma'lumot kerak", "qaysi qiymatlarni biz tanlaymiz", "nima uchun shunday tanladik". Uchinchi qator eng ko'p unutiladi va olti oydan keyin threshold nega 10 ekanini hech kim bilmaydi.

### Alertdan orqaga o'qish

Freymvork teskari yo'nalishda ham ishlaydi. Tahlilchi alertda `T1110.003` tegini ko'radi va texnika sahifasidan uch narsani oladi: keyingi tekshiriladigan narsa (shu manbadan muvaffaqiyatli kirish bo'lganmi), boshqa qaysi ma'lumot yordam beradi va qaysi mitigation haqida tavsiya yozish mumkin. Lekin teg hodisaning isboti emas. U qoida muallifi shu naqshni qaysi texnika deb hisoblaganini aytadi. Alert hisobotida "password spraying aniqlandi" emas, "bitta manbadan ko'p akkauntga noto'g'ri parol kuzatildi, `T1110.003` naqshiga mos, muvaffaqiyatli kirish tekshirildi" deb yozing: birinchisi xulosa, ikkinchisi dalil va uning chegarasi.

## Chuqurroq: qamrovning uch bosqichi

Bitta "qoplangan" so'zi o'rniga uch alohida savol bor:

| Bosqich | Savol | Dalil |
|---|---|---|
| Telemetriya | Texnikaning izi yig'ilayotgan manbalarda ko'rinadimi | Manba SIEM'ga keladi, kerakli maydonlar to'la |
| Qoida | Shu izga qaraydigan qoida bormi | Qoida fayli va uning ATT&CK tegi |
| Sinov | Qoida shu izda haqiqatan alert berganmi | Nazoratli sinov yoki replay natijasi |

Har bosqich oldingisiga tayanadi, lekin hisobda ular mustaqil buziladi: log agenti to'xtasa telemetriya yo'qoladi, qoida fayli esa joyida turadi. 30-darsdagi jim qolgan manba aynan shu holat.

Jadvalni yuritishda har katakning "qachon oxirgi marta rost edi" degan sanasi bo'lsin. Sinov bir marta o'tgani yetarli emas: log formati yangilanishi, agent konfiguratsiyasining o'zgarishi yoki maydon nomining almashishi qoidani xatosiz, lekin ko'r qilib qo'yadi. Bunday buzilish hech qanday xabar bermaydi, faqat qayta sinov ko'rsatadi. Shuning uchun sinovni bir martalik loyiha emas, takrorlanadigan ish sifatida rejalashtiring (35-darsda avtomatlashtiriladi, 39-darsda qamrov xaritasi chuqurroq ko'riladi).

Maxraj ham tanlanadi. "ATT&CK texnikalarining foizi" degan son maxrajga butun katalogni qo'yadi, undagi ko'p texnika sizning platformangizga umuman tegishli emas. Foydaliroq maxraj tahdid modelidan keladi (4-dars): qaysi aktivga qaysi yo'l bilan yetish mumkin va shu yo'ldagi texnikalar qaysilar.

Yana bir nozik joy: texnika katta tushuncha. `T1505.003` (Web Shell) zanjirida fayl yuklash, unga HTTP orqali murojaat va server process'i ostidan buyruq bor. Bitta qadamni ko'radigan qoida qolganlarini ko'rmaydi. "Sinalgan" degani "shu sinov izida ishlagan" degani, texnikaning hamma varianti emas.

## Misol: texnikadan choragacha

### Bitta texnika kartasi

```soc run
const t = soc.attack.technique("T1110.003");
console.log(`${t.id} ${t.name} (ATT&CK ${soc.attack.version})`);
console.log(`Data component: ${t.components.join(", ")}`);
console.log(`Lab izi ko'rinadigan manba: ${soc.attack.telemetry().get(t.id)!.join(", ")}`);
console.log("D3FEND bog'lanishlari:");
for (const d of soc.attack.d3fend(t.id)) console.log(`  ${d.tactic.padEnd(8)} ${d.id.padEnd(9)} ${d.name}`);
```

```text
T1110.003 Password Spraying (ATT&CK 20.1)
Data component: User Account Authentication
Lab izi ko'rinadigan manba: idp
D3FEND bog'lanishlari:
  Deceive  D3-DUC    Decoy User Credential
  Detect   D3-UGLPA  User Geolocation Logon Pattern Analysis
  Detect   D3-PHDURA Per Host Download-Upload Ratio Analysis
  Isolate  D3-NI     Network Isolation
  Harden   D3-MFA    Multi-factor Authentication
  Harden   D3-SPP    Strong Password Policy
  Evict    D3-CR     Credential Revocation
```

Laboratoriyadagi D3FEND jadvali kichik o'quv nusxasi: unda faqat bir nechta chora va faqat lab ssenariylaridagi texnikalar bor. Ro'yxatni o'qiganda ikki turni ajrating. `Multi-factor Authentication` va `Strong Password Policy` spraying'ga bevosita tegishli. `Per Host Download-Upload Ratio Analysis` esa tarmoq trafigi nisbatini tahlil qiladi: u ro'yxatga umumiy artefakt orqali tushgan, parol sinashni ko'rsatmaydi.

### Avtomatik bog'lanish qanday adashtiradi

```soc run
for (const id of ["T1621", "T1486"]) {
  const t = soc.attack.technique(id);
  console.log(`${id} ${t.name}`);
  console.log(`  telemetriya: ${soc.attack.telemetry().get(id)!.join(", ")}`);
  console.log(`  D3FEND: ${soc.attack.d3fend(id).map((d) => d.name).join("; ")}`);
}
```

```text
T1621 Multi-Factor Authentication Request Generation
  telemetriya: idp
  D3FEND: Process Spawn Analysis; Process Lineage Analysis
T1486 Data Encrypted for Impact
  telemetriya: sysmon
  D3FEND: Decoy File; File Content Rules; File Hashing; File Integrity Monitoring
```

`T1621` - ketma-ket MFA push so'rovlari. Laboratoriyada uning izi IdP logida, D3FEND jadvali esa process tahlilini ko'rsatadi. IdP'da process yo'q. `T1486` (ma'lumotni shifrlash) uchun fayl tahlili choralari mantiqli ko'rinadi, ammo "shifrlashni daqiqalar ichida qaysi signal ushlaydi" degan savolga jadval javob bermaydi: laboratoriyadagi qoida bitta process qisqa vaqtda ko'p fayl yaratganini sanaydi (33-darsdagi `event_count`).

Xulosa: D3FEND natijasi **nomzodlar ro'yxati**. Har nomzod uchun yozing: qaysi ma'lumotga tayanadi, bizda u bormi, shu ssenariyda nima ko'radi, qanday sinaymiz.

### Qamrovni uch bosqichda o'lchash

```soc run
const lib = soc.detect.library();
const hammasi = soc.attack.coverage(lib);
const kam = soc.attack.coverage(lib, { sources: ["windows", "linux", "idp"] });
const katalog = soc.attack.coverage(lib, { of: "all" });
for (const [nom, c] of [["hamma manba", hammasi], ["windows+linux+idp", kam], ["maxraj: butun ro'yxat", katalog]] as const)
  console.log(`${nom}: ${c.total} texnika, telemetriya ${c.telemetry.percent}%, qoida ${c.rule.percent}%, sinalgan ${c.tested.percent}%`);
console.log("Qoida bor, lekin sinalmagan:");
for (const r of hammasi.rows) if (r.rules.length && !r.tested) console.log(`  ${r.id} ${r.name} (iz: ${r.telemetry.join(",")})`);
```

```text
hamma manba: 36 texnika, telemetriya 100%, qoida 83%, sinalgan 78%
windows+linux+idp: 36 texnika, telemetriya 28%, qoida 83%, sinalgan 25%
maxraj: butun ro'yxat: 147 texnika, telemetriya 24%, qoida 21%, sinalgan 19%
Qoida bor, lekin sinalmagan:
  T1204.002 Malicious File (iz: sysmon)
  T1505.003 Web Shell (iz: web)
```

Bir xil qoidalar uch xil son beradi. Manbalarni uchtaga qisqartirsak, qoida foizi o'zgarmaydi, sinalgan foiz esa keskin tushadi. Maxrajni butun ro'yxatga kengaytirsak, hamma son kichrayadi (laboratoriya ro'yxati ham to'liq ATT&CK emas, faqat kurs ishlatadigan qismi).

Oxirgi ikki qator eng foydali topilma. Web shell tegli qoida server process'i ostidan shell ishga tushishini auditd'da qidiradi, yuklangan faylga HTTP murojaatini emas. `Malicious File` qoidasi ham hujjat ochilgan qadamni emas, undan keyingi skript ishga tushishini ko'radi. Ikkalasi ham foydali qoida, lekin xaritada "shu texnika qoplangan" deb yozilsa, bitta qadam ko'rinmay qoladi.

Bu sonlar o'quv modeliniki. Qoidalar shu generatorga moslab yozilgan, shuning uchun laboratoriyadagi foizlar real muhit haqida hech narsa demaydi. Ko'chiriladigan narsa usul: uch savolni alohida so'rash.

### Mashq: keyingi ishni tanlash

```soc run
function keyingiIsh(id: string, sources: string[]): string {
  const row = soc.attack.coverage(soc.detect.library(), { of: [id], sources: sources as never }).rows[0];
  // TODO: avval telemetriya, keyin qoida, keyin sinov
  return row.rules.length ? "ko'rib chiqish" : "qoida yozish";
}

console.log(keyingiIsh("T1071.004", ["windows", "linux"]));
```

```soc test
const hamma = [...soc.sources] as string[];
check("DNS manbasi yo'q bo'lsa avval manba yoqiladi", () => keyingiIsh("T1071.004", ["windows", "linux"]) === "manba yoqish");
check("iz bor, qoida yo'q", () => keyingiIsh("T1190", hamma) === "qoida yozish");
check("teg bor, lekin alert yo'q", () => keyingiIsh("T1505.003", hamma) === "qoidani sinash");
check("uch bosqich ham bor", () => keyingiIsh("T1110.003", ["idp"]) === "ko'rib chiqish");
check("spraying IdP'siz ko'rinmaydi", () => keyingiIsh("T1110.003", ["dns"]) === "manba yoqish");
```

## Qachon qo'llamaslik kerak

- **Xaritani maqsadga aylantirmang.** Kataklarni bo'yash uchun yozilgan qoida shovqin beradi va hech kim qaramaydigan alert yaratadi. Avval tahdid modeli, keyin texnikalar.
- **Foizni tashqi hisobotda yolg'iz bermang.** Maxraj, manbalar va "sinalgan" ta'rifisiz son noto'g'ri ishonch beradi.
- **Alert'ni faqat teg bo'yicha izohlamang.** `T1078` (Valid Accounts) tegli alert kimdir haqiqiy akkaunt bilan kirganini aytadi, hujum ekanini emas. Teg tasnif, hukm emas.
- **ATT&CK'da yo'q narsa xavfsiz degani emas.** Katalog kuzatilgan va e'lon qilingan xatti-harakatlardan tuziladi. Biznes mantiqi suiiste'moli yoki ilovangizga xos zaiflik unda alohida texnika bo'lmasligi mumkin.
- **D3FEND'ni xarid ro'yxati qilmang.** U choralarni nomlaydi, qaysi biri arzon va samarali ekanini aytmaydi.

Alternativa yoki qo'shimcha: kichik jamoa butun matritsa o'rniga o'z hujum yo'llaridan 10-20 texnikani tanlab, har birini chuqur sinagani foydaliroq. Purple team mashqi (106-dars) sinov bosqichining dalilini beradi.

## Amalda nima qilish kerak

- Qamrov jadvalida to'rt ustun yuriting: texnika, manba, qoida, oxirgi sinov sanasi. ATT&CK versiyasini sarlavhaga yozing.
- Yangi qoida yozishda texnikaning detection strategy va analytic'ini o'qing: qaysi data component va log kerakligini, qaysi element'lar muhitga bog'liqligini oling.
- Har D3FEND yoki vendor tavsiyasiga "qaysi ma'lumot, qaysi artefakt, qanday sinaymiz" deb javob yozing. Javob yo'q bo'lsa, rejaga kiritmang.
- ATT&CK yangi versiyasi chiqqanda teglarni tekshiring: texnika bekor qilingan yoki boshqa id'ga o'tgan bo'lishi mumkin.
- Rahbarga foiz o'rniga uchta narsa ayting: eng muhim hujum yo'llari, ularda nimani ko'ramiz, nimani hozircha ko'rmaymiz va uni yopish uchun nima kerak.

## Xulosa

- ATT&CK texnikasi savol beradi; javobi detection strategy, analytic, data component va log manbasi orqali sizning qoidangizgacha boradi.
- Analytic tayyor so'rov emas: threshold, oyna va istisnolar muhitga qarab tanlanadi.
- D3FEND choralar lug'ati. Uning ATT&CK bilan bog'lanishlari avtomatik chiqarilgan, tekshirilgan tavsiya emas.
- Qamrov uch bosqich: telemetriya, qoida, sinov. Qoida fayli soni ko'rish qobiliyatini o'lchamaydi.
- Har foiz maxraji va sinov ta'rifi bilan aytiladi.
