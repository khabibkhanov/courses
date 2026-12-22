---
n: 35
slug: qoida-testi
title: "Detection-as-code: qoida testi, CI va versiyalash"
summary: "Qoidani kod kabi yuritish: repozitoriy, review, ijobiy, salbiy va regressiya namunalari, CI darvozasi, konvertatsiya tekshiruvi va versiyalash. Laboratoriyada bitta raqam o'zgarishi testlar orqali qanday ushlanishi ko'rsatiladi."
duration: 55
sources:
  - id: sigma-rules
    note: "SigmaHQ repozitoriysining hissa qo'shish tartibi: yamllint, strukturaviy testlar, sigma check, ixtiyoriy baseline va regressiya testlari"
  - id: sigma-cli
    note: "sigma convert, pipeline, sigma match va --fail-on-match, ATT&CK heatmap"
  - id: splunk-contentctl
    note: "Detection'larni validate, build, test va deploy qilish bosqichlari; loyiha yangi pull request qabul qilmasligi haqidagi e'lon"
  - id: sigma-spec
    note: "id, related, status, date va modified maydonlari"
  - id: palantir-ads
    note: "Har alert uchun hujjat bo'limlari, hamkasb ko'rigi va ishga tushirishdan oldingi tasdiqlash"
quiz:
  - q: "Regressiya namunasi nima uchun kerak?"
    options:
      - "Qoida sintaksisi va majburiy metadata maydonlari to'g'riligini tekshirish"
      - "Ilgari o'tkazib yuborilgan yoki FP bergan holat qayta paydo bo'lmasligini tekshirish"
      - "Qoidaning katta log hajmida qancha vaqtda ishlashini har o'zgarishda o'lchash"
      - "Ishlab chiqarishdagi oylik alert sonini oldindan bashorat qilish"
    answer: 1
    explain: "Incident yoki xatodan olingan namuna doimiy testga aylanadi va keyingi tuning uni buzsa CI yiqiladi."
  - q: "Faqat ijobiy testi bor qoida qanday xatoni o'tkazib yuboradi?"
    options:
      - "Haddan tashqari keng, hammasiga alert beradigan qoidani"
      - "YAML sintaksisi buzilib, umuman o'qilmaydigan qoidani"
      - "id maydoni yo'qligi yoki UUID formatiga mos kelmasligini"
      - "Chegarasi juda baland bo'lib, hujum namunasida jim qoladigan qoidani"
    answer: 0
    explain: "Juda keng qoida ijobiy testdan bemalol o'tadi. Uni salbiy namuna ushlaydi."
  - q: "Chegara `gte: 5` bo'lsa, eng foydali salbiy namuna qaysi?"
    options:
      - "Hodisasiz bo'sh ro'yxat, chunki qoida unda mutlaqo jim qolishi shart"
      - "Boshqa log turidan olingan va qoidaga aloqasi yo'q hodisalar to'plami"
      - "Bir daqiqada 50 ta rad etish, chunki katta son chegarani yaxshi sinaydi"
      - "Oyna ichida chegaradan bitta kam, ya'ni aynan 4 ta rad etish"
    answer: 3
    explain: "Chegaradan bitta kam namuna shart aniq joyida ekanini tekshiradi."
  - q: "Sigma spetsifikatsiyasiga ko'ra qaysi holatda qoidaga yangi id berish maqsadga muvofiq?"
    options:
      - "Sarlavhadagi imlo xatosi tuzatilib, matn mazmuni aniqroq qilinganda"
      - "description kengaytirilib, falsepositives ro'yxatiga yangi band qo'shilganda"
      - "Qoida logikasi tubdan o'zgarib, endi boshqa xatti-harakatni aniqlaganda"
      - "Qoida fayli repozitoriyda boshqa papkaga ko'chirilganda"
    answer: 2
    explain: "Katta mantiqiy o'zgarish, hosila va birlashtirish holatlarida yangi id va related bilan bog'lash tavsiya etiladi."
  - q: "CI'da konvertatsiya bosqichi nimani tekshirmaydi?"
    options:
      - "Backend qoida konstruksiyalarini tarjima qila olishini"
      - "Tarjima qilingan so'rov SIEM'da kutilgan hodisalarni topishini"
      - "Ko'rsatilgan pipeline fayli topilishi va qoidaga qo'llanishini"
      - "Qo'llab-quvvatlanmagan correlation turi xato bilan to'xtashini"
    answer: 1
    explain: "Muvaffaqiyatli konvertatsiya faqat so'rov hosil bo'lganini bildiradi. Maydon nomlari mos kelmasa, so'rov jim qoladi."
  - q: "Review'dan o'tgan qoidaning status'i `experimental`. Uni darhol navbatga ulashdan oldin nima qilish ma'qul?"
    options:
      - "Jim rejimda ishlatib, real ma'lumotda alert soni va precision'ni navbatga tushirmasdan o'lchash"
      - "Level'ni critical qilib, tahlilchilar e'tiborini darhol shu qoidaga qaratish"
      - "Testlar o'tgani uchun status'ni stable qilib, to'g'ridan-to'g'ri navbatga ulash"
      - "Yangi id berib, eski qoida bilan related orqali bog'lab qo'yish"
    answer: 0
    explain: "Sintetik namunalar real shovqinni ko'rsatmaydi; bosqichli joriy etish haqiqiy FP'ni navbat to'lmasdan ochib beradi."
task:
  title: "Merge darvozasi"
  prompt: |
    `darvoza(yaml, cases)` qoidani asosiy tarmoqqa qo'shishga to'sqinlik qiladigan muammolar ro'yxatini qaytaradi:

    1. `soc.detect.lint(yaml)` bergan har bir xabar;
    2. yiqilgan har test uchun `test yiqildi: <name>`;
    3. `positive`, `negative` yoki `regression` turidan namuna bo'lmasa, `test yo'q: <tur>`.

    Ro'yxat bo'sh bo'lsa, merge mumkin. `soc.detect.test` natijasidagi `missing` faqat positive va negative'ni hisoblaydi, regression'ni o'zingiz tekshiring.
  lang: ts
  starter: |
    type Namuna = { name: string; kind: "positive" | "negative" | "regression"; events: any[]; expect?: number };
    function darvoza(yaml: string, cases: Namuna[]): string[] {
      return soc.detect.lint(yaml); // TODO: testlar va namuna turlari
    }

    console.log(darvoza(soc.detect.get("MFA: ketma-ket").yaml, []));
  solution: |
    type Namuna = { name: string; kind: "positive" | "negative" | "regression"; events: any[]; expect?: number };
    function darvoza(yaml: string, cases: Namuna[]): string[] {
      const out = soc.detect.lint(yaml);
      const t = soc.detect.test(soc.detect.rule(yaml), cases);
      for (const r of t.results) if (!r.pass) out.push(`test yiqildi: ${r.name}`);
      for (const k of ["positive", "negative", "regression"])
        if (!cases.some((c) => c.kind === k)) out.push(`test yo'q: ${k}`);
      return out;
    }

    console.log(darvoza(soc.detect.get("MFA: ketma-ket").yaml, []));
  solutionNotes: |
    - Lint va testlar bir ro'yxatga yig'iladi: muallif barcha muammoni bir yugurishda ko'radi.
    - Namuna turlari alohida tekshiriladi, chunki bo'sh testlar ro'yxati "hammasi o'tdi" ko'rinadi.
    - Test natijasidagi `pass` `expect` berilgan holatni ham hisobga oladi.
  checklist:
    - "Lint xabarlari yo'qolmaganmi?"
    - "Yiqilgan test nomi ko'rinadimi?"
    - "Regression namunasi majburiymi?"
    - "Bo'sh testlar ro'yxati rad etiladimi?"
---

## Muammo

Avtopark MChJ'da MFA bosimi qoidasi SIEM veb oynasida yozilgan. Kimdir shovqin ko'payganda chegarani 5 dan 6 ga o'zgartirdi. Sabab yozilmadi, test yo'q, avvalgi qiymatni eslaydigan odam ta'tilda. Bir oydan keyin beshta rad etishli holat alert bermadi.

Bu yerda xato raqamning o'zida emas. O'zgarish ko'rinmadi, tekshirilmadi va qaytarib bo'lmadi. Dasturchilar bu muammoni ancha oldin repozitoriy, code review va avtomatik testlar bilan yechgan. **Detection-as-code** shu usulni aniqlash qoidalariga qo'llaydi.

## Asosiy g'oya

Qoida - matnli fayl. Demak u:

- versiya nazoratida turadi, har o'zgarishning muallifi, sababi va tarixi bor;
- birlashtirishdan oldin ikkinchi odam ko'radi;
- har o'zgarishda avtomatik testlardan o'tadi;
- SIEM'ga qo'lda emas, pipeline orqali joylanadi, shuning uchun repozitoriy va ishlayotgan tizim bir xil bo'ladi.

```mermaid
flowchart LR
  A[Qoida va namunalar] --> L[Lint va sxema]
  L --> T[Testlar]
  T --> C[Konvertatsiya]
  C --> R[Review]
  R --> S[Jim rejim]
  S --> P[Alert navbati]
  P -.FP yoki FN namunasi.-> A
```

Oxirgi strelka eng muhimi: ishlab chiqarishda topilgan har xato yangi test namunasiga aylanadi. Shunda qoida vaqt o'tishi bilan yomonlashmaydi, balki boyiydi. Qoidaning hayot sikli 31-darsda ko'rilgan; bu dars uning texnik mexanizmi.

## Chuqurroq: uch xil namuna

**Ijobiy (positive).** Qoida ushlashi shart bo'lgan hodisalar. Ular qoidaning mavjudligini asoslaydi. Namunani matndan o'ylab topish o'rniga haqiqiy manbadan oling: purple team mashqi (106-dars) yoki incident logi, maxfiy maydonlari almashtirilgan holda.

**Salbiy (negative).** Qoida jim qolishi shart bo'lgan hodisalar. Eng qimmatlisi chegaraga yaqin va tanish qonuniy holatlar: chegaradan bitta kam, oynadan kengroq yoyilgan, shu vazifani bajaradigan administrator. Bo'sh ro'yxat yoki boshqa turdagi loglar deyarli hech narsani tekshirmaydi.

**Regressiya (regression).** Bir marta muammo bo'lgan aniq holat: o'tkazib yuborilgan hujum izi yoki zerikarli FP. Nomida sana yoki ticket raqami bo'lsin, shunda keyingi muallif uni "keraksiz test" deb o'chirmaydi.

Testlar uch narsani tekshirmaydi. Ular log manbasi haqiqatan kelayotganini bilmaydi (30-dars), parser maydonni o'sha nom bilan berishini bilmaydi (23-dars) va real shovqinni ko'rsatmaydi. Shu uchun CI yashil bo'lishi qoida ishlayapti degani emas, qoida matni kutilganidek degani.

## Chuqurroq: namunalar qayerda va qanday saqlanadi

Har qoida yonida uning namunalari turadi, shunda o'zgarish va test bitta pull request'da ko'rinadi. Oddiy tuzilma:

| Yo'l | Mazmuni |
|---|---|
| `rules/identity/mfa_push.yml` | qoida |
| `tests/identity/mfa_push/positive.jsonl` | ushlanishi shart hodisalar |
| `tests/identity/mfa_push/negative.jsonl` | jim qolishi shart hodisalar |
| `tests/identity/mfa_push/regression_2026-03.jsonl` | bir marta muammo bo'lgan holat |
| `docs/identity/mfa_push.md` | maqsad, ko'r nuqtalar, javob tartibi (ADS, 31-dars) |

Namuna xom log ko'rinishida saqlansa, test parser va normalizatsiyani ham qamraydi: maydon nomi o'zgarsa (24-dars), test yiqiladi. Normallashtirilgan ko'rinishda saqlansa, test tez va sodda, lekin parser xatosini ko'rmaydi. Imkon bo'lsa, asosiy manbalar uchun ikkalasini yuriting.

Vaqtni namunada qat'iy yozing. "Hozir" ga bog'langan test bir kuni o'tib, boshqa kuni yiqilishi mumkin, ayniqsa qoidada kun vaqti yoki oyna sharti bo'lsa. Shuningdek chegara hodisalarini aynan oynaning chetiga emas, undan biroz ichkariga va biroz tashqariga qo'ying, keyin chetning o'zini alohida namuna qiling: turli backend chegarani turlicha qamrashi mumkin.

## Chuqurroq: review nimani tekshiradi

Avtomatik test sintaksis va ma'lum holatlarni tekshiradi. Odam esa mashina bilmaydigan savollarga javob beradi:

- Qoida qaysi xatti-harakatni aniqlaydi va nega shu maydonlar tanlangan?
- Qaysi qonuniy ish shu shartga mos keladi? `falsepositives` shuni aytadimi?
- Kerakli log manbasi qamrab olinganmi, qaysi hostlarda yo'q?
- Alert kelganda tahlilchi birinchi navbatda nima qiladi?
- Chegara yoki istisno o'zgargan bo'lsa, qaysi holat endi ko'rinmaydi?

Palantir'ning Alerting and Detection Strategy (ADS) doirasi shunga o'xshash bo'limlarni har alert uchun ishga tushirishdan oldin to'ldirishni va hamkasb ko'rigidan o'tkazishni talab qiladi (31-dars). Review'ni muallif o'zi tasdiqlamasligi, `main` tarmog'ida esa yashil CI va tasdiqsiz merge bo'lmasligi repozitoriy sozlamasi bilan majburlanadi, kelishuvga qoldirilmaydi.

Istisno qo'shish ham shu yo'ldan o'tadi. Qoida ko'rmaydigan joy yaratadigan har filtr egasi, sababi va muddati bilan yoziladi va unga salbiy hamda ijobiy namuna qo'shiladi: istisnoga kirgan holat jim, istisnodan bir qadam tashqaridagisi alert (36-dars).

## Chuqurroq: CI darvozasi

SigmaHQ repozitoriysi hissa qo'shuvchidan bir necha tekshiruvni so'raydi: `yamllint`, logsource testlari (`tests/test_logsource.py`), strukturaviy testlar (`tests/test_rules.py`) va `sigma check`. Windows qoidalari uchun toza baseline loglarda FP tekshiruvi va EVTX asosidagi regressiya testlari ixtiyoriy bosqich sifatida ko'rsatilgan. Jamoa uchun o'xshash ketma-ketlik:

```bash
# sintaksis va uslub
yamllint rules/
# Sigma tekshiruvlari
sigma check --fail-on-error --fail-on-issues rules/
# maqsad SIEM uchun tarjima qilinishini tekshirish
sigma plugin install splunk
sigma plugin install sysmon
sigma convert -t splunk -p sysmon rules/windows/process_creation
# toza baseline logida hech bir qoida mos kelmasligi kerak
# (EVTX o'qish uchun: pip install 'sigma-cli[evtx]')
sigma match --fail-on-match -e baseline/sysmon.evtx rules/windows
```

`sigma match` log faylini qoidaga solishtiradi va `--fail-on-match` bilan moslik bo'lsa 1 kodi bilan tugaydi; sigma-cli hujjati correlation qoidalari ham qo'llanishini aytadi. Toza baseline salbiy testning keng ko'rinishi. Baseline'ga kirmagan kunlik ish bu yerda ko'rinmasligini yodda tuting.

`sigma convert` bosqichi qo'llab-quvvatlanmagan konstruksiyani (masalan ba'zi correlation turlarini) merge'dan oldin ochadi. Lekin tarjima bo'lgani natija to'g'riligini isbotlamaydi: maydon nomlari pipeline bilan mos kelmasa, so'rov xatosiz ishlab hech narsa topmaydi. Mumkin bo'lsa, tarjima qilingan so'rovni test indeksida namunaviy loglar ustida ham ishlating.

Splunk muhitida shunga o'xshash bosqichlarni `contentctl` vositasi bajaradi: validate, build, test, deploy. Uning testi odatda faqat production belgili detection'larni ishga tushiradi, o'zgarganlarini tanlash rejimi ham bor. Muhim: loyiha README'sida kelgusi investitsiya Detection Studio'ga ko'chayotgani va yangi pull request qabul qilinmasligi e'lon qilingan. Yangi pipeline qurayotganda buni hisobga oling.

## Chuqurroq: versiyalash

Git tarixi kim va qachonni saqlaydi, qoidaning o'zi esa SIEM'ga chiqqandan keyin ham tanilishi kerak. Sigma buning uchun maydonlar beradi:

| Maydon | Vazifasi |
|---|---|
| `id` | tasodifiy UUID (v4), qoidaning barqaror belgisi |
| `related` | boshqa qoida bilan aloqa: derived, obsolete, merged, renamed, similar |
| `status` | experimental, test, stable, deprecated, unsupported |
| `date` | yaratilgan sana |
| `modified` | oxirgi muhim o'zgarish sanasi |

Spetsifikatsiya bo'yicha `modified` sarlavha, detection yoki level o'zgarsa (kamdan-kam logsource) va status deprecated bo'lsa yangilanadi. Mantiq tubdan o'zgarsa, qoida boshqasidan hosil qilinsa yoki qoidalar birlashtirilsa, yangi `id` berib, eskisini `related` bilan bog'lash tavsiya etiladi. Shunda eski alertlar qaysi logikadan chiqqanini keyin ham aniqlash mumkin.

Joylashda ham tartib kerak: repozitoriy yagona manba, SIEM'da qo'lda tahrir taqiqlanadi yoki kunlik taqqoslash bilan ushlanadi. Orqaga qaytarish oldingi commit'ni qayta joylash bo'lishi kerak. Yangi qoida avval jim rejimda ishlaydi: alertlar yoziladi, navbatga tushmaydi, FP o'lchanadi (34-dars).

## Misol: raqam o'zgarishi testdan o'tmaydi

> **Ta'lim maqsadida.** MFA push bosimi bu yerda faqat sintetik IdP loglari sifatida ko'rsatiladi. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Login loglarini faqat berilgan vakolat doirasida kuzating. Batafsil: 2-dars.

Paketdagi "MFA: ketma-ket rad etilgan push so'rovlari" qoidasiga to'rt namuna yozamiz va uch variantini tekshiramiz: asl, chegarasi 6 ga ko'tarilgan va oynasi 5 daqiqaga toraytirilgan.

```soc run
const asl = soc.detect.get("MFA: ketma-ket").yaml;
const t = soc.time.parse("2026-03-03T10:00:00Z");
const push = (n: number, qadam: number) => Array.from({ length: n }, (_, i) =>
  soc.make.idp(t + i * qadam, "b.aliyev", "203.0.113.55", "pochta", "failure", { mfa: "push-denied" }));
const namunalar = [
  { name: "5 rad etish 4 daqiqada", kind: "positive" as const, events: push(5, 60) },
  { name: "4 rad etish (chegaradan bitta kam)", kind: "negative" as const, events: push(4, 60) },
  { name: "5 rad etish 40 daqiqada", kind: "negative" as const, events: push(5, 600) },
  { name: "sekin: 5 rad etish 8 daqiqada", kind: "regression" as const, events: push(5, 120) },
];
for (const [nom, yaml] of [
  ["asl", asl],
  ["gte: 6", asl.replace("gte: 5", "gte: 6")],
  ["timespan: 5m", asl.replace("timespan: 10m", "timespan: 5m")],
]) {
  console.log(`== ${nom}`);
  soc.detect.printTest(soc.detect.test(soc.detect.rule(yaml), namunalar));
}
```

```text
== asl
 test                               | turi       | alert | natija
------------------------------------+------------+-------+--------
 5 rad etish 4 daqiqada             | positive   | 1     | o'tdi
 4 rad etish (chegaradan bitta kam) | negative   | 0     | o'tdi
 5 rad etish 40 daqiqada            | negative   | 0     | o'tdi
 sekin: 5 rad etish 8 daqiqada      | regression | 1     | o'tdi
MFA: ketma-ket rad etilgan push so'rovlari: 4 o'tdi, 0 yiqildi
== gte: 6
 test                               | turi       | alert | natija
------------------------------------+------------+-------+---------
 5 rad etish 4 daqiqada             | positive   | 0     | YIQILDI
 4 rad etish (chegaradan bitta kam) | negative   | 0     | o'tdi
 5 rad etish 40 daqiqada            | negative   | 0     | o'tdi
 sekin: 5 rad etish 8 daqiqada      | regression | 0     | YIQILDI
MFA: ketma-ket rad etilgan push so'rovlari: 2 o'tdi, 2 yiqildi
== timespan: 5m
 test                               | turi       | alert | natija
------------------------------------+------------+-------+---------
 5 rad etish 4 daqiqada             | positive   | 1     | o'tdi
 4 rad etish (chegaradan bitta kam) | negative   | 0     | o'tdi
 5 rad etish 40 daqiqada            | negative   | 0     | o'tdi
 sekin: 5 rad etish 8 daqiqada      | regression | 0     | YIQILDI
MFA: ketma-ket rad etilgan push so'rovlari: 3 o'tdi, 1 yiqildi
```

Chegarani ko'targan o'zgarish ikkala ushlashi shart namunani yiqitdi. Oynani toraytirgan o'zgarish esa ijobiy testdan o'tdi va faqat regressiya namunasida to'xtadi: tez urinishlar 5 daqiqaga sig'adi, sekinroqlari sig'maydi. Faqat bitta ijobiy namunali pipeline bu o'zgarishni o'tkazib yuborgan bo'lardi.

Testning yiqilishi o'zgarish taqiqlangan degani emas. Agar jamoa chegarani ongli ravishda ko'tarsa, namunalar ham shu pull request'da o'zgaradi va review qiluvchi endi qaysi holat ko'rinmay qolishini diff'da ko'radi. Aynan shu ko'rinish maqsad.

### Metadata tekshiruvi

Logikadan tashqari jamoa standarti ham tekshiriladi. Sigma'da faqat `title`, `logsource` va `detection` majburiy (correlation qoidasida `correlation`), qolganini jamoa o'zi talab qiladi. Laboratoriyaning `lint` funksiyasi shunday jamoa standarti namunasi:

```soc run
const asl = soc.detect.get("MFA: ketma-ket").yaml;
const buzuq = asl.replace(/^id:.*\n/m, "").replace(/^status:.*$/m, "status: tayyor");
console.log("asl:", soc.detect.lint(asl).length, "ta muammo");
console.log("buzuq:", soc.detect.lint(buzuq).join("; "));
```

```text
asl: 0 ta muammo
buzuq: id yo'q; noma'lum status: tayyor
```

`id` bo'lmasa, alertni qoidaning aniq versiyasiga bog'lab bo'lmaydi. Noma'lum status esa bosqichli joriy etishni buzadi: pipeline qaysi qoida navbatga chiqishini bilmaydi.

### Mashq: merge darvozasi

```soc run
type Namuna = { name: string; kind: "positive" | "negative" | "regression"; events: any[]; expect?: number };
function darvoza(yaml: string, cases: Namuna[]): string[] {
  return soc.detect.lint(yaml); // TODO: testlar va namuna turlari
}

console.log(darvoza(soc.detect.get("MFA: ketma-ket").yaml, []));
```

```soc test
const asl = soc.detect.get("MFA: ketma-ket").yaml;
const t = soc.time.parse("2026-03-03T10:00:00Z");
const push = (n: number) => Array.from({ length: n }, (_, i) =>
  soc.make.idp(t + i * 60, "d.rahimov", "203.0.113.60", "pochta", "failure", { mfa: "push-denied" }));
const tola = [
  { name: "besh", kind: "positive" as const, events: push(5) },
  { name: "tort", kind: "negative" as const, events: push(4) },
  { name: "olti", kind: "regression" as const, events: push(6) },
];
check("to'liq va to'g'ri to'plam o'tadi", () => darvoza(asl, tola).length === 0);
check("yiqilgan test nomi ko'rinadi", () => darvoza(asl.replace("gte: 5", "gte: 7"), tola).includes("test yiqildi: besh"));
check("namunasiz qoida uch xil turni talab qiladi", () => ["positive", "negative", "regression"].every((k) => darvoza(asl, []).includes(`test yo'q: ${k}`)));
check("regressiya namunasi majburiy", () => darvoza(asl, tola.slice(0, 2)).join() === "test yo'q: regression");
check("lint xabari ham qoladi", () => darvoza(asl.replace(/^id:.*\n/m, ""), tola).includes("id yo'q"));
check("expect bilan berilgan son tekshiriladi", () => darvoza(asl, [...tola, { name: "soni", kind: "positive" as const, events: push(5), expect: 2 }]).includes("test yiqildi: soni"));
```

## Qachon qo'llamaslik kerak

- **Bir martalik qidiruv.** Hunting so'rovi (78-81 darslar) takrorlanmaguncha test va versiya talab qilmaydi; qoidaga aylanganda talab qiladi.
- **Vosita eksport bermasa.** Ba'zi SIEM qoidalarini faqat oynada tahrirlaydi. Hech bo'lmasa o'zgarishlar jurnali va davriy nusxa olishdan boshlang.
- **Juda kichik jamoa.** Bitta tahlilchi uchun murakkab pipeline ortiqcha. Repozitoriy, uchta namuna va bitta skript yetarli boshlanish.
- **Testni haqiqat o'rniga qo'ymang.** Sintetik namunadan o'tgan qoida real log oqimida baribir o'lchanishi kerak.

## Amalda nima qilish kerak

- Har qoida yoniga namuna fayllarini qo'ying va kamida bitta ijobiy, bitta salbiy namunasiz merge'ni taqiqlang.
- Har yopilgan incident va har takroriy FP dan keyin regressiya namunasi qo'shing.
- Namunalardan shaxsiy ma'lumotni olib tashlang yoki sintetik qiymatga almashtiring: repozitoriyni SIEM'dan ko'ra ko'proq odam ko'radi.
- Deploy akkauntiga faqat qoida joylash huquqini bering, sirini repozitoriyda saqlamang.
- Vaqti-vaqti bilan SIEM'dagi faol qoidalarni repozitoriy bilan taqqoslang.
- Tashqi qoidalarni ko'chirganda litsenziyasini tekshiring; SigmaHQ qoidalari Detection Rule License (DRL) 1.1 bilan tarqatiladi.

## Xulosa

- Detection-as-code o'zgarishni ko'rinadigan, tekshiriladigan va qaytariladigan qiladi.
- Ijobiy, salbiy va regressiya namunalari turli xatolarni ushlaydi.
- CI sintaksis, metadata, namunalar va konvertatsiyani tekshiradi, real shovqinni emas.
- `id`, `status`, `modified` va `related` qoidaning tarixini SIEM darajasida saqlaydi.
- Yangi qoida jim rejimdan boshlanadi.
