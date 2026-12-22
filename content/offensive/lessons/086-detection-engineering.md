---
n: 86
slug: detection-engineering
title: "Detection engineering bilan ishlash: har bir texnikaga log manbasi"
summary: "Purple team bo'shlig'ini ishlaydigan aniqlashga aylantirish: texnikadan data component, log manbasi va audit sozlamasiga, Sigma qoidasi (status, falsepositives, level), ijobiy va oddiy trafikda sinov, istisnolar hamda qamrovni halol o'lchash. ATT&CK v18 dan beri data source o'rnida detection strategy va analytic, laboratoriyada T1078.004 uchun qoida yozish va qamrov jadvali."
duration: 55
sources:
  - id: sigma-spec
    note: "Sigma Rules Specification 2.1.0: logsource, detection, condition, status qiymatlari, falsepositives, level, tags; alohida correlation spetsifikatsiyasi"
  - id: attack-data-sources
    note: "Data source'lar v18 (2025-oktabr) da eskirgan deb e'lon qilingan; data component, detection strategy va analytic tushunchalari"
  - id: ms-audit-policy
    note: "Advanced audit policy subkategoriyalari: Kerberos autentifikatsiyasi, akkaunt va guruh boshqaruvi hodisalari shu sozlamalarga bog'liq"
  - id: sysmon
    note: "Hodisalar 1 (process creation), 3 (network connection, default o'chirilgan), 22 (DNS query); Sysmon tahlil qilmaydi"
quiz:
  - q: "ATT&CK sahifasida data source'lar \"deprecated\" deb belgilangan. Himoyachi nima qilishi kerak?"
    options:
      - "ATT&CK'dan voz kechib, qamrovni SIEM vendori bergan qoidalar ro'yxati bilan o'lchashi"
      - "Detection strategy, analytic va data component orqali bog'lashi kerak"
      - "Hech narsani o'zgartirmasligi: deprecated belgisi data source mazmuniga ta'sir qilmaydi"
      - "Data component'larni ham o'chirib, qamrovni texnika id'lari bo'yicha sanashi"
    answer: 1
    explain: "v18 dan data source'lar eskirgan, data component'lar esa aniqlashning muhim bo'lagi bo'lib qoladi va detection strategy ichidagi analytic'lar ularga tayanadi."
  - q: "Qoida yozildi, sinovda test hodisasiga alert berdi. Qaysi holat hali tekshirilmagan?"
    options:
      - "Qoida sintaksisi to'g'riligi va uni SIEM xatosiz yuklab ishga tushira olishi"
      - "Qoidaning tegishli ATT&CK texnika id'siga bog'langani va teglari yozilgani"
      - "Oddiy faoliyatdagi yolg'on alert va haqiqiy hodisaning SIEM'ga yetib kelishi"
      - "Qoida nomi va tavsifi SOC'ning ichki nomlash standartiga to'liq mos kelishi"
    answer: 2
    explain: "Ijobiy sinov qoidaning bir holatda ishlashini ko'rsatadi. Sifat uchun oddiy trafik bilan sinov va to'liq yo'l (manba, yetkazish, parser, qoida, navbat) kerak."
  - q: "Qoida tashqi manzildan kelgan har qanday `GetCallerIdentity` ni ushlaydi. CI xizmati tashqi NAT manzilidan shunday chaqiradi. To'g'ri yondashuv?"
    options:
      - "Ma'lum NAT manzilini egasi va sababi bilan istisnoga kiritib, davriy qayta ko'rish"
      - "CI kabi holatlar takrorlanmasligi uchun barcha tashqi manzillarni istisno qilish"
      - "Qoida yolg'on alert bergani uchun uni o'chirib, CloudTrail'ni qo'lda ko'rish"
      - "Alert darajasini critical qilib, har bir CI chaqiruvini tahlilchiga tekshirtirish"
    answer: 0
    explain: "Tor istisno signalni saqlaydi. Barcha tashqi manzillarni istisno qilish qoidaning ma'nosini yo'qotadi."
  - q: "Sigma qoidasida `status: experimental` nimani bildiradi?"
    options:
      - "Qoida hali sintaksis tekshiruvidan o'tmagan va SIEM'da ishga tushmaydi"
      - "Qoida laboratoriya uchun yozilgan, production'da ishlatish butunlay taqiqlangan"
      - "Qoida bekor qilingan va uning o'rniga yangiroq qoida ishlatilishi kerak"
      - "Qoida yolg'on alert yoki shovqin berishi mumkin, production'ga sinovdan keyin"
    answer: 3
    explain: "Spetsifikatsiya bo'yicha experimental yolg'on natija yoki shovqin berishi mumkin. `stable` production'da ishlatish mumkin, `deprecated` almashtirilgan qoida."
  - q: "`4729` hodisalari DC'da umuman yo'q, garchi a'zo guruhdan chiqarilgan bo'lsa ham. Birinchi tekshiruv?"
    options:
      - "Qoida darajasini tekshirish: past darajadagi hodisalar SIEM'da ko'rsatilmaydi"
      - "Alert navbatini tekshirish: hodisalar u yerda yopilgan yoki guruhlangan bo'lishi mumkin"
      - "Security Group Management auditi yoqilganmi va hodisalar SIEM'ga yig'ilyaptimi"
      - "ATT&CK versiyasini tekshirish: eski versiyada bu hodisa hisobga olinmagan bo'lishi mumkin"
    answer: 2
    explain: "Hodisa audit sozlamasi yoqilmagan joyda yozilmaydi. Qoida va daraja yozilmagan hodisani hosil qila olmaydi."
  - q: "Hisobotda \"ATT&CK qamrovi 90%\" deyilgan. Eng muhim savol qaysi?"
    options:
      - "90% nimaning ulushi: qaysi ro'yxat, qanday mezon va qaysi platformalar"
      - "SIEM'da jami nechta qoida borligi va oxirgi oyda ulardan nechtasi alert bergani"
      - "Qamrov qaysi SIEM mahsulotida o'lchangani va uning litsenziyasi qanchalik kengligi"
      - "Hisobotni kim yozgani va u ATT&CK bo'yicha rasmiy sertifikatga ega ekan-emasligi"
    answer: 0
    explain: "Maxraj va o'lchov ta'rifi bo'lmasa foiz ma'nosiz. Qoida borligi aniqlash ishlashini isbotlamaydi."
task:
  title: "Aniqlash holatini baholash"
  prompt: |
    `status(d)` funksiyasini yozing. `d`: `collected` (manba yig'iladimi), `hasRule`, `positive` (test hodisasi alert berdimi), `falseAlerts` (oddiy trafikdagi yolg'on alertlar soni). Natija, shu tartibda:

    1. manba yig'ilmasa `"manba yo'q"`;
    2. qoida bo'lmasa `"qoida yo'q"`;
    3. `positive` false bo'lsa `"sinovdan o'tmadi"`;
    4. `falseAlerts` 0 dan katta bo'lsa `"shovqinli"`;
    5. aks holda `"ishlaydi"`.
  lang: ts
  starter: |
    type Detection = { collected: boolean; hasRule: boolean; positive: boolean; falseAlerts: number };

    function status(d: Detection): string {
      // TODO: qoida borligi yetarli emas
      return d.hasRule ? "ishlaydi" : "qoida yo'q";
    }

    console.log(status({ collected: false, hasRule: true, positive: false, falseAlerts: 0 }));
  solution: |
    type Detection = { collected: boolean; hasRule: boolean; positive: boolean; falseAlerts: number };

    function status(d: Detection): string {
      if (!d.collected) return "manba yo'q";
      if (!d.hasRule) return "qoida yo'q";
      if (!d.positive) return "sinovdan o'tmadi";
      if (d.falseAlerts > 0) return "shovqinli";
      return "ishlaydi";
    }

    console.log(status({ collected: false, hasRule: true, positive: false, falseAlerts: 0 }));
  solutionNotes: |
    - Tartib bog'liqlikni aks ettiradi: hodisa bo'lmasa qoidani baholash mumkin emas.
    - "Qoida bor" holati hali "ishlaydi" degani emas: ijobiy sinov va oddiy trafik sinovi alohida.
    - Haqiqiy loyihada `"shovqinli"` chegarasi navbat sig'imiga qarab tanlanadi; mashqda har qanday yolg'on alert shovqin hisoblanadi.
  checklist:
    - "yig'ilmaydigan manba birinchi aniqlanadi"
    - "sinalmagan qoida ishlaydi deb hisoblanmaydi"
    - "yolg'on alert bo'lsa shovqinli"
    - "faqat barcha shart bajarilganda ishlaydi"
---

## Muammo

85-darsdagi mashq uch xil bo'shliq qoldirdi: ba'zi hodisalar yig'ilmaydi, ba'zilari yig'iladi, lekin alert yo'q, qolganlari aniqlandi. Avtopark administratori Aziz Karimov shunday deydi: "Internetdan 200 ta Sigma qoidasi yuklab olamiz va yopamiz." Bir haftadan keyin SIEM kuniga yuzlab alert beradi, jamoa ularni o'qimaydi va haqiqiy signal shovqinda ko'milib ketadi. Boshqa xato teskarisi: qoida yozildi, hech kim uni sinamadi, maydon nomi parser bergan nomdan farq qiladi va u hech qachon ishlamaydi.

Detection engineering aniqlashga muhandislik ishi sifatida qaraydi: talab, ma'lumot manbasi, qoida, sinov, istisnolar, egasi va versiyasi. Pentester uchun bu ham mijozga qiymat: topilma yonida "buni qanday ko'rasiz" degan javob turadi.

## Asosiy g'oya

### Texnikadan log manbasigacha

Har texnika uchun savollar zanjiri:

```mermaid
flowchart LR
  T["Texnika"] --> S["Detection strategy"]
  S --> C["Data component"]
  C --> L["Log manbasi va audit sozlamasi"]
  L --> R["Qoida"]
  R --> V["Sinov va istisnolar"]
```

ATT&CK'da data source'lar v18 (2025-yil oktabr) dan eskirgan deb e'lon qilingan. Aniqlash endi detection strategy va uning platformaga xos analytic'lari orqali tasvirlanadi; data component'lar (masalan `Process Creation`, `Network Traffic Content`) esa qaysi ma'lumot kerakligini aytadi. Masalan `T1098` uchun ATT&CK'da `DET0096` detection strategy'si bor va unda Windows, Linux, identity provider va boshqa platformalar uchun alohida analytic'lar beriladi. Bular tayyor qoida emas, "nimani qidirish kerak" degan yo'nalish.

### Manba sozlamaga bog'liq

Data component mavjudligi hodisa yozilishini anglatmaydi. Windows'da ko'p hodisalar advanced audit policy subkategoriyasiga bog'liq: masalan `4771` "Audit Kerberos Authentication Service", `4726` "Audit User Account Management", `4729` "Audit Security Group Management" yoqilganda chiqadi (63-dars). Sysmon'da jarayon yaratilishi hodisa `1`, DNS so'rovi hodisa `22`, tarmoq ulanishi hodisa `3` bo'lib, oxirgisi default o'chirilgan. Sysmon o'zi tahlil qilmaydi: u faqat yozadi. Cloud'da ham management va data event'lar farqli (71-dars).

### Aniqlash talabi

Qoida yozishdan oldin bir necha qatorlik talab yoziladi: qaysi xatti-harakatni ko'rmoqchimiz, qaysi tizimda, qaysi identity uchun, alert kelsa kim nima qiladi. Masalan: "`ci-deployer` identity'si kelishilgan manzillardan tashqaridan cloud API chaqirsa, navbatchi o'n besh daqiqa ichida ko'rsin va kalit egasidan so'rasin." Bunday talab qoidaning mantiqini ham, sinov holatlarini ham, istisnolarini ham belgilaydi. Talabsiz yozilgan qoida odatda "biror shubhali narsa" uchun yoziladi va uni na sinab, na o'chirib bo'ladi.

### Signal turlari

Aniqlashlar mo'rtligi bo'yicha farqlanadi. Aniq qiymatga (bitta manzil, fayl hash'i, nom) bog'langan qoida tez yoziladi va kam yolg'on alert beradi, lekin qiymat o'zgarsa foydasiz. Xatti-harakatga (kim, nimani, qanday tartibda qildi) bog'langan qoida uzoqroq yashaydi, ammo oddiy faoliyatni bilishni talab qiladi va ko'proq sozlanadi. Ikkalasi ham kerak: birinchisi ma'lum tahdid bo'yicha tez javob, ikkinchisi asosiy qamrov. Har qoida kartasida qaysi turga mansubligi va nimaga tayanishi yozilsa, keyingi ko'rib chiqishda uni yangilash yoki olib tashlash qarori osonlashadi.

## Chuqurroq: Sigma, sinov va qamrov

### Sigma qoidasining tuzilishi

Sigma SIEM'ga bog'liq bo'lmagan qoida formati; spetsifikatsiyaning 2.1.0 versiyasida asosiy qismlar `title`, `logsource`, `detection` va uning `condition` i. Ixtiyoriy, lekin amalda zarur maydonlar: `status` (`stable`, `test`, `experimental`, `deprecated`, `unsupported`), `description`, `falsepositives`, `level` va `tags`. `falsepositives` qoidani o'qiydigan navbatchiga qaysi zararsiz sabab borligini aytadi.

Ko'p hodisani sanash (masalan bir manbadan ko'p akkaunt) oddiy `detection` blokida ifodalanmaydi. Spetsifikatsiyada buning uchun alohida correlation qoidalari bor (`event_count`, `value_count`, `temporal` va boshqalar). Laboratoriya correlation'ni qo'llamaydi, o'rniga `threshold` va `window` parametrlarini oladi.

```yaml
title: Cloud akkauntga tashqi manzildan kirish tekshiruvi
status: experimental
logsource:
  product: aws
  service: cloudtrail
detection:
  selection:
    eventName: GetCallerIdentity
  internal:
    sourceIPAddress|cidr: 10.0.0.0/8
  condition: selection and not internal
falsepositives:
  - tashqi manzildan ishlaydigan CI xizmati
level: medium
tags:
  - attack.t1078.004
```

Bu xatti-harakat bir o'zi zararli emas: `GetCallerIdentity` "men kimman" so'rovi va ko'p vosita uni boshida chaqiradi. Signal qiymati kontekstda: kutilmagan manzildan, kutilmagan identity bilan.

### Sinov va sifat

Qoidani kamida uch xil sinash kerak:

- **Ijobiy:** nazoratli hodisa (emulyatsiya bandi) alert beradimi?
- **Salbiy:** odatdagi faoliyatda nechta yolg'on alert chiqadi?
- **To'liq yo'l:** haqiqiy manbadagi hodisa yig'ish, parser va indeksdan o'tib qoidagacha yetadimi?

Aniqlik (precision) `tp / (tp + fp)`: alertlarning qanchasi haqiqiy. Recall (zararli hodisalarning qanchasi ushlangani) faqat hodisalar ro'yxati ma'lum bo'lgan sinovda o'lchanadi, production'da to'liq bilib bo'lmaydi.

### Qamrov nimani o'lchaydi

"Qoida bor" va "sinovdan o'tgan" alohida ustunlar. Texnika bitta, uni bajarish yo'llari ko'p: bitta analytic ularning hammasini ko'rmaydi. Maxraj (qaysi texnikalar) va platforma ko'rsatilmagan foiz chalg'itadi.

### Ishlash davri

Qoida bir marta yozib qo'yiladigan narsa emas. Parser yangilanadi, maydon nomi o'zgaradi, yangi CI manzili paydo bo'ladi, xizmat akkaunti almashtiriladi. Shuning uchun har qoida uchun uchta hodisada qayta ko'rish belgilanadi: manba yoki parser o'zgarganda, istisno qo'shilganda va belgilangan muddat o'tganda. Sinov hodisalari qoida bilan birga saqlansa, qayta tekshirish bir necha daqiqalik ish bo'ladi. Uzoq vaqt bitta ham alert bermagan qoida ikki narsani anglatishi mumkin: xatti-harakat bo'lmagan yoki qoida ko'r bo'lib qolgan. Farqni faqat nazoratli sinov ko'rsatadi.

### Alert yuklamasi

Qoida sifati faqat matematik ko'rsatkich emas. Navbatchi kuniga nechta alertni jiddiy ko'ra olishi cheklangan, shuning uchun har yangi qoida shu umumiy byudjetdan joy oladi. Qoidani yoqishdan oldin uni o'tgan davr ma'lumotida yuritib, kuniga nechta alert berishini hisoblang. Son katta chiqsa, variantlar bor: kontekst qo'shish (identity, aktiv roli), bir xil hodisalarni bitta alertga guruhlash, darajani pasaytirib ov ro'yxatiga o'tkazish. Alert matniga esa qarorni tezlashtiradigan maydonlar kiritiladi: kim, qayerdan, qaysi resurs, qoida nimani anglatadi va birinchi tekshiruv qadami. Faqat qoida nomi ko'rsatilgan alert navbatchini har safar noldan boshlashga majbur qiladi.

## Misol: bo'shliqni qoidaga aylantirish

> **Ta'lim maqsadida.** Cloud kirish va boshqa texnikalarning emulyatsiya hodisalari faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda egasining yozma ruxsati va scope doirasida bajaring. Ruxsatsiz urinish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). 2-dars.

Avval `logged` bandlarining qaysi manbadan kelishi va qaysi data component'ga bog'lanishini ko'ramiz.

```pt run
for (const id of ["T1078.004", "T1548.003", "T1048"]) {
  const t = pt.attack.technique(id);
  console.log(id, t.name);
  console.log("   ", t.components.slice(0, 3).join("; "));
}
```

```text
T1078.004 Cloud Accounts
    User Account Authentication; Logon Session Metadata; Logon Session Creation
T1548.003 Sudo and Sudo Caching
    Command Execution; File Modification; Process Metadata
T1048 Exfiltration Over Alternative Protocol
    Network Connection Creation; Process Creation; File Creation
```

Ro'yxat kerakli ma'lumot turini aytadi: `T1078.004` uchun autentifikatsiya va sessiya metama'lumoti, `T1048` uchun tarmoq ulanishi. Endi `T1078.004` qoidasini yozamiz. Oddiy trafikka ikkita qonuniy chaqiruv qo'shiladi: ichki CI va tashqi NAT manzilidan ishlaydigan monitoring.

```pt run
const lab = pt.lab({ engagement: {
  scope: { include: ["cloud:111122223333"] }, allow: ["emulation"],
} });
const plan = lab.purple.plan(["T1078.004"]);
lab.purple.emulate(plan);
for (const ip of ["10.20.20.20", "198.51.100.40", "198.51.100.40"])
  lab.eng.emit({ source: "cloudtrail", kind: "api", src: ip,
    data: { eventName: "GetCallerIdentity", sourceIPAddress: ip } });
const yaml = (extra: string, cond: string) => `
title: Cloud akkauntga tashqi manzildan kirish
status: experimental
logsource:
  product: aws
  service: cloudtrail
detection:
  selection:
    eventName: GetCallerIdentity
  internal:
    sourceIPAddress|cidr: 10.0.0.0/8
${extra}
  condition: ${cond}
level: medium
tags:
  - attack.t1078.004
`;
const malicious = (e: { data: Record<string, unknown> }) => !!e.data.purple;
const v1 = pt.detect.sigma(yaml("", "selection and not internal"));
const v2 = pt.detect.sigma(yaml("  monitoring:\n    sourceIPAddress: 198.51.100.40", "selection and not internal and not monitoring"));
for (const [nom, r] of [["v1", v1], ["v2", v2]] as const)
  console.log(nom, JSON.stringify(pt.detect.score(r, lab.eng.telemetry, malicious)));
console.log("reja:", lab.purple.run(plan).items[0].result, "->", lab.purple.run(plan, { rules: [v2] }).items[0].result);
```

```text
v1 {"alerts":3,"tp":1,"fp":2,"fn":0,"precision":0.333}
v2 {"alerts":1,"tp":1,"fp":0,"fn":0,"precision":1}
reja: logged -> detected
```

Birinchi variant uchta alert beradi, ulardan ikkitasi monitoring. Ikkinchi variant tasdiqlangan manzilni istisno qiladi va faqat test hodisasi qoladi. Istisnoning xavfi ham bor: monitoring manzili yoki uning kaliti boshqa qo'lga o'tsa, u ko'rinmaydi. Shuning uchun istisnoda egasi, sababi va qayta ko'rish sanasi yoziladi; mumkin bo'lsa manzil bilan birga identity ham tekshiriladi.

Endi qamrovni rejadagi texnikalar bo'yicha o'lchaymiz va yangi qoida qo'shilganda farqni ko'ramiz.

```pt run
const lab = pt.lab();
const ids = lab.purple.plan().items.map((i: { technique: string }) => i.technique);
const base = pt.detect.coverage(pt.detect.library(), ids);
const extra = pt.detect.rule({ name: "Cloud kirish", source: "cloudtrail", where: { eventName: "GetCallerIdentity" }, attack: "T1078.004" });
const next = pt.detect.coverage([...pt.detect.library(), extra], ids);
console.log(`oldin: ${base.covered}/${base.total}, keyin: ${next.covered}/${next.total}`);
pt.table(next.rows.filter((r: { status: string }) => r.status !== "qoida").map((r: { id: string; status: string; components: string[] }) => ({
  texnika: r.id, holat: r.status, "data component": r.components[0],
})));
```

```text
oldin: 10/15, keyin: 11/15
 texnika   | holat  | data component
-----------+--------+-----------------------------
 T1087.002 | qisman | Command Execution
 T1548.003 | yo'q   | Command Execution
 T1071.004 | yo'q   | Network Traffic Content
 T1048     | yo'q   | Network Connection Creation
```

Bu raqam qoida mavjudligini sanaydi. Masalan `T1110.003` qoidasi bor, lekin u DC hodisalariga tayanadi va yig'ilmasa hech narsa qilmaydi. Shuning uchun `T1552.007` qamrovda "qoida" bo'lib turadi, 85-darsdagi mashqda esa `missed` edi: qoida bor, manba yig'ilmaydi. `T1087.002` ning `qisman` holati ham aldamchi: qoida ota texnika `T1087` uchun yozilgan va faqat cloud'dagi ro'yxatlashni ko'radi, domen akkauntlarini emas. Hisobotda qamrov bilan birga purple team natijasini (`detected`, `logged`, `missed`) bering.

### Qolgan ikki band

`T1548.003` uchun sudo ro'yxatini ko'rish hodisasi yig'iladi, lekin bu administratorlar va avtomatlashtirish uchun kundalik ish. Bu yerda to'g'ri yechim alert emas, hodisani saqlash va kontekst bilan boyitish: kutilmagan akkaunt yoki yangi host bo'lsa, past darajali signal. `T1048` uchun esa hajm bo'yicha qoida serverning odatiy chiquvchi trafigini bilishni talab qiladi: zaxira nusxa serveri uchun katta hajm me'yor, `app01` uchun esa g'ayrioddiy. Shuning uchun chegarani bitta umumiy son emas, host roli bo'yicha baza belgilaydi (83-darsdagi exfiltration mavzusi bilan birga o'qing). "Qoida yozilmadi, sababi va o'rniga nima qilinadi" ham to'liq natija, uni hisobotga yozing.

### Qoida kartasi namunasi

`T1078.004` uchun yozilgan qoidaning kartasi quyidagicha bo'lishi mumkin. Maqsad: `ci-deployer` identity'si kutilmagan manzildan ishlatilganini ko'rish. Manba: CloudTrail management event'lari. Istisnolar: ichki tarmoq va monitoring NAT manzili, egasi bo'lim administratori, har chorakda qayta ko'riladi. Sinov: emulyatsiya bandi alert berishi, monitoring chaqiruvi bermasligi. Alert kelganda: kalit egasidan so'rash, shu identity'ning keyingi chaqiruvlarini ko'rish, tushuntirilmasa kalitni faolsizlantirish va incident response'ga o'tish. Ma'lum ko'r joylar: kelishilgan manzildan turib qilingan noto'g'ri foydalanishni bu qoida ko'rmaydi, uni identity xatti-harakatidagi boshqa belgilar bilan to'ldirish kerak. Oxirgi qator eng ko'p tushirib qoldiriladi, holbuki keyingi qoidani aynan u belgilaydi.

### Mashq: aniqlash holatini baholash

`status` funksiyasi qoidaning qog'ozdagi va amaldagi holatini farqlashi kerak.

```pt run
type Detection = { collected: boolean; hasRule: boolean; positive: boolean; falseAlerts: number };

function status(d: Detection): string {
  // TODO: qoida borligi yetarli emas
  return d.hasRule ? "ishlaydi" : "qoida yo'q";
}

console.log(status({ collected: false, hasRule: true, positive: false, falseAlerts: 0 }));
```

```pt test
const good = { collected: true, hasRule: true, positive: true, falseAlerts: 0 };
check("to'liq aniqlash ishlaydi", () => status(good) === "ishlaydi");
check("yig'ilmaydigan manba", () => status({ ...good, collected: false }) === "manba yo'q");
check("qoida yo'q", () => status({ ...good, hasRule: false, positive: false }) === "qoida yo'q");
check("sinovdan o'tmagan qoida", () => status({ ...good, positive: false }) === "sinovdan o'tmadi");
check("yolg'on alert shovqin", () => status({ ...good, falseAlerts: 3 }) === "shovqinli");
```

Mashq tartibi real ko'rib chiqishda ham shunday: avval manba, keyin qoida, keyin ijobiy sinov, keyin oddiy trafik. Jamoa qoidalar ro'yxatini shu besh holat bo'yicha saralasa, "bizda 200 qoida bor" degan gap o'rniga "shundan nechtasi ishlashi isbotlangan" degan aniqroq javob paydo bo'ladi.

## Qachon qo'llamaslik kerak

**Har texnikaga alert kerak emas.** Ba'zi ma'lumot faqat tergov va ov (hunting) uchun saqlanadi. `GetCallerIdentity` yoki sudo ro'yxatini ko'rish kabi oddiy harakatlarga yuqori darajali alert navbatni buzadi.

**Ma'lumot yig'ilmagan joyga qoida yozilmaydi.** Avval manba, keyin parser, keyin qoida.

**Tayyor qoidani ko'r-ko'rona yoqmang.** Maydon nomlari, identity va oddiy faoliyat har muhitda boshqacha. Har qoida o'z muhitida sinovdan o'tsin.

**Maxfiylik va hajm chegarasi bor.** To'liq buyruq satri yoki DNS nomlari shaxsiy ma'lumot va sirlarni olib kelishi mumkin. Kirish huquqi, saqlash muddati va redaksiya siyosati kerak (8 va 91-darslar).

## Himoyachi nuqtai nazaridan

Qoidalarni kod kabi yuriting: versiya nazorati, ko'rib chiqish, sinov hodisalari bilan avtomatik test. Har qoida kartasida egasi, ATT&CK id, manba, sinov sanasi, istisnolar va "alert kelsa nima qilaman" qadamlari bo'lsin. Manbaning o'zini ham kuzating: DC yoki agent jim qolsa, bu alert berishi kerak, aks holda qoida bor ko'rinib, ma'lumot kelmaydi.

Hisobotga yozing: har bo'shliqqa yechim turi (manba yoqish, qoida, jarayon), egasi va qayta sinov sanasi. Tavsiyani tekshiriladigan qiling: "`T1078.004` uchun nazoratli test alert berishi va SOC navbatida ko'rinishi kerak".

## Xulosa

- Zanjir: texnika, detection strategy, data component, log manbasi va sozlama, qoida, sinov.
- ATT&CK v18 dan data source eskirgan; data component va analytic orqali bog'lang.
- Sigma qoidasida `status` va `falsepositives` sifat va foydalanish haqida ma'lumot beradi.
- Ijobiy sinov yetarli emas: oddiy trafik va to'liq yetkazish yo'li ham sinaladi.
- Qamrov foizi maxraj va o'lchov ta'rifi bilan beriladi; qoida borligi aniqlash isboti emas.
- Keyingi dars mashq qoldirgan artefaktlarni tozalashga bag'ishlanadi.
