---
n: 81
slug: ovdan-qoidaga
title: "Ovdan qoidaga: natijani detection, log talabi va hisobotga aylantirish"
summary: "Ov tugagach nima qoladi: incident, detection qoidasi, log va nazorat talablari, keyingi ov g'oyalari va hisobot. PEAK'ning Act bosqichi, ADS pasporti va Sigma qoidasi; topilma yo'qligi ham natija. Laboratoriyada ov topilmasi qoidaga aylantirilib sinaladi va yetishmagan manba log talabiga yoziladi."
duration: 50
sources:
  - id: peak-framework
    note: "Act bosqichi (saqlash, hujjatlash, detection, navbat, xabar) va hunt natijalari: incident, hujjat, detection, bo'shliq va xavflar, hunt g'oyalari, hisobot (Splunk PEAK maqolalari)"
  - id: palantir-ads
    note: "ADS bo'limlari: Goal, Categorization, Strategy Abstract, Technical Context, Blind Spots and Assumptions, False Positives, Validation, Priority, Response"
  - id: sigma-spec
    note: "Qoida tuzilishi, status (experimental, test, stable va boshqalar), level va falsepositives maydonlari"
quiz:
  - q: "Ov hech qanday zararli iz topmadi. Qaysi natija baribir qimmatli?"
    options:
      - "Hech biri: gipoteza tasdiqlanmagani uchun ov bekor ketgan va yozishga narsa qolmagan"
      - "Rahbarga tizim xavfsiz degan yozma kafolat, chunki tekshirilgan loglarda iz topilmadi"
      - "Doira, baseline, yig'ish bo'shliqlari va takrorlanadigan so'rovning yozib qoldirilishi"
      - "Bo'sh natijali so'rovlarni o'chirish, shunda keyingi tahlilchi boshqa yo'ldan boshlaydi"
    answer: 2
    explain: "Keyingi ov va detection shu yozuvdan boshlanadi. Umumiy xavfsizlik da'vosi esa dalil bermaydi."
  - q: "Ov topilmasi qoidaga aylantirildi, sinovda 5 ta TP, FP yo'q, lekin umumiy hujum hodisalarining recall'i 0.016. Xulosa?"
    options:
      - "Qoida butun zanjirning faqat bitta qadamini qamraydi; qolgani uchun boshqa qoidalar kerak"
      - "Qoida yaroqsiz: umumiy recall past bo'lsa, TP va FP sonidan qat'i nazar o'chirib tashlanadi"
      - "FP yo'q va 5 ta TP bor, demak butun hujum zanjiri shu qoida bilan qamralgan"
      - "Recall noto'g'ri hisoblangan: FP nol bo'lsa, recall ham birga teng bo'lishi kerak"
    answer: 0
    explain: "Umumiy recall butun hujum zanjiriga nisbatan o'lchanadi. Qoida o'zi mo'ljallangan qadamga nisbatan baholanishi kerak."
  - q: "Yangi qoida hali ishlab chiqarishda sinalmagan va shovqin berishi mumkin. Sigma `status` qiymati?"
    options:
      - "stable"
      - "experimental"
      - "deprecated"
      - "unsupported"
    answer: 1
    explain: "Sigma'da experimental - yolg'on natija yoki shovqin berishi mumkin bo'lgan, sinov ostidagi qoida. stable ishlab chiqarishga tayyor, deprecated almashtirilgan."
  - q: "Ovda DNS manbasi yo'qligi aniqlandi. Nima qilinadi?"
    options:
      - "Gipoteza rad etildi deb yoziladi: bor loglarda iz ko'rinmadi"
      - "Ov jim yopiladi va DNS manbasi paydo bo'lguncha qaytilmaydi"
      - "Flow hajmidan DNS mazmuni taxmin qilinib, natija deb yoziladi"
      - "\"Aniqlab bo'lmadi\" deb yozilib, manbaga egali va muddatli talab qo'yiladi"
    answer: 3
    explain: "Ma'lumotsiz rad etish asossiz. Bo'shliq stakeholder'ga yetkaziladigan alohida natija."
  - q: "Ov natijasi qaysi holatda avtomatik alert qoidasiga aylanmasligi kerak?"
    options:
      - "Belgi aniq va zararsiz holatlari ro'yxati kichik bo'lsa"
      - "Belgi ko'p zararsiz holatda chiqsa: dashboard yoki hisobot yaxshiroq"
      - "Qoida uchun musbat va manfiy sinov yozuvlari tayyor bo'lib, CI'da o'tayotgan bo'lsa"
      - "Javob tartibi yozilib, navbatchi qachon eskalatsiya qilishni biladigan bo'lsa"
    answer: 1
    explain: "PEAK har g'ayrioddiy narsaga alert qo'ymaslikni tavsiya qiladi. Shovqinli alert navbatni to'ldiradi va haqiqiysini yashiradi."
  - q: "ADS hujjatidagi Validation bo'limi nimani ko'rsatadi?"
    options:
      - "Qoida SIEM'da qancha resurs sarflashi va saqlash narxini"
      - "Qoidani kim yozgani va qaysi sanada ishga tushirilganini"
      - "Haqiqiy musbat holatni takrorlab, qoida ishlashini tekshirish usulini"
      - "Qaysi zararsiz holatlar alert berishi va ularni qanday yopishni"
    answer: 2
    explain: "Palantir ADS true positive validation talab qiladi. Tekshirib bo'lmaydigan qoida qayta ishlanadi yoki tashlanadi."
task:
  title: "Ovdan qoida: boshqarilmagan qurilmadan MFA'siz kirish"
  prompt: |
    80-darsdagi login ovi shu belgini topdi: muvaffaqiyatli kirish, boshqarilmagan qurilma, MFA talab qilinmagan. `RULE` o'zgaruvchisidagi Sigma qoidasini to'g'rilang.

    Qoida `product: idp` manbasida ishlasin va faqat quyidagilar birga bo'lganda mos kelsin: `event` - `signin`, `result` - `success`, `device` - `unmanaged`, `mfa` - `not-required`. `level` `medium`, `status` `experimental` bo'lsin.
  lang: ts
  starter: |
    const RULE = `
    title: Boshqarilmagan qurilmadan MFA'siz muvaffaqiyatli kirish
    status: experimental
    logsource:
      product: idp
    detection:
      selection:
        result: success
      condition: selection
    level: medium
    `;

    const d = soc.day({ date: "2026-03-02", days: 4, seed: 7, scenarios: ["password-spray"] });
    console.log(soc.detect.run(soc.detect.rule(RULE), d.events).length);
  solution: |
    const RULE = `
    title: Boshqarilmagan qurilmadan MFA'siz muvaffaqiyatli kirish
    status: experimental
    logsource:
      product: idp
    detection:
      selection:
        event: signin
        result: success
        device: unmanaged
        mfa: not-required
      condition: selection
    level: medium
    `;

    const d = soc.day({ date: "2026-03-02", days: 4, seed: 7, scenarios: ["password-spray"] });
    console.log(soc.detect.run(soc.detect.rule(RULE), d.events).length);
  solutionNotes: |
    - To'rt maydon birga: har biri alohida juda ko'p zararsiz hodisaga mos keladi.
    - `status: experimental` - qoida real trafikda hali sinalmagan.
    - Qoida MFA talab qilinadigan ilovalardagi hujumni ko'rmaydi; bu blind spot ADS'ga yoziladi.
    - Laboratoriyadagi 0 ta yolg'on natija real muhit haqida hech narsa demaydi.
  checklist:
    - "logsource idp"
    - "to'rt maydon birga"
    - "status experimental, level medium"
    - "boshqarilgan va muvaffaqiyatsiz holatlar mos kelmaydi"
---

## Muammo

Avtopark MChJ'da o'tgan chorakda oltita ov o'tkazilgan. Har biri haqida tahlilchining daftarida bir-ikki satr bor, so'rovlar brauzer tarixida, xulosa esa og'zaki: "ko'rdik, hech narsa yo'q". Yangi tahlilchi kelganda ovlar noldan boshlanadi, va bitta ovda topilgan narsa (Temp katalogidan o'rnatilgan servis) uch oydan keyin yana qo'lda topiladi, chunki u hech qachon qoidaga aylanmagan.

Ov qiymati topilmada emas, ovdan keyin o'zgargan narsada: yangi qoida, yopilgan log bo'shlig'i, tuzatilgan nazorat, yozilgan baseline. Aks holda har safar bir xil haqiqat qayta kashf qilinadi.

## Asosiy g'oya

### Act bosqichi va natijalar

PEAK'ning uchinchi bosqichi - Act: ovni saqlash, topilmalarni hujjatlash, detection yaratish, mavzuni navbatga qaytarish va natijani xabar qilish. Splunk'ning hunt natijalari haqidagi maqolasi oltitasini sanaydi:

| Natija | Mazmuni | Kimga |
|---|---|---|
| Incident | Avtomatik detection o'tkazib yuborgan shubhali faoliyat | SOC, IR |
| Hunt hujjati | Nima qilindi, nega, nima topildi, gipoteza tasdiqlandimi | Jamoa |
| Yangi yoki yaxshilangan detection | Topilmadan qoida | Detection egasi |
| Bo'shliq va xavflar | Yetishmayotgan log yoki nazorat (masalan MFA yo'q) | Tizim egasi |
| Ov g'oyalari | Doiradan tashqaridagi izlar | Backlog |
| Hisobot va brifing | Texnik va rahbariyat uchun xulosa | Manfaatdor tomonlar |

Incident kutmaydi: faol iz ko'rilishi bilan triage'ga beriladi, qolgani keyin.

```mermaid
flowchart TD
  H["Ov natijasi"] --> A{"Faol hodisa bormi"}
  A -->|"ha"| I["Incident: darhol triage"]
  A -->|"yo'q yoki keyin"| B{"Belgi aniq va kam shovqinlimi"}
  B -->|"ha"| R["Qoida: experimental"]
  B -->|"yo'q"| D["Dashboard yoki davriy ov"]
  H --> G["Log va nazorat talabi"]
  H --> W["Hujjat va backlog"]
```

### Qoida, dashboard yoki takroriy ov

Har topilma qoidaga aylanmaydi. PEAK baseline ovi bo'yicha ham har anomaliyaga alert qo'ymaslikni tavsiya qiladi.

| Belgi | Mos shakl |
|---|---|
| Aniq, kam zararsiz holat, javob tartibi bor | Alert qoidasi |
| Foydali, lekin ko'p zararsiz holat | Dashboard, hisobot yoki risk signali |
| Kontekstga kuchli bog'liq | Takrorlanadigan ov protsedurasi |
| Ma'lumot yo'q yoki ishonchsiz | Log talabi |
| Sabab nazoratda (parol, MFA, huquq) | Tuzatish talabi; qoida yamoq bo'lib qoladi |

Oxirgi qator ko'p unutiladi. VPN'da MFA yo'qligini alert bilan "himoyalash" o'rniga MFA yoqiladi; qoida esa qolgan chetlab o'tishlar uchun qoladi.

## Chuqurroq: qoida va uning pasporti

### ADS

31-darsda ko'rilgan Palantir ADS shabloni ovdan chiqqan qoidaga ayniqsa mos, chunki ov vaqtida yig'ilgan kontekst bo'limlarga to'g'ridan-to'g'ri tushadi:

| ADS bo'limi | Ovdan nimani oladi |
|---|---|
| Goal, Categorization | Gipoteza va ATT&CK id |
| Strategy Abstract, Technical Context | So'rov, manba, maydonlar |
| Blind Spots and Assumptions | Qamrov bo'shliqlari, tekshirilmagan holatlar |
| False Positives | Ov davomida topilgan zararsiz outlier'lar |
| Validation | Haqiqiy musbat holatni qayta yaratadigan test |
| Priority, Response | Triage tartibi va eskalatsiya |

Blind spot bo'limi himoyachi uchun yoziladi: qoida ko'rmaydigan joyga qaysi manba yoki boshqa qoida qo'yilishini ko'rsatadi.

### Sigma status

Sigma spetsifikatsiyasida `status` qiymatlari: `stable` (ishlab chiqarish va dashboard uchun tayyor), `test` (deyarli barqaror, muhitga moslash kerak bo'lishi mumkin), `experimental` (yolg'on natija yoki shovqin berishi mumkin, lekin qiziq holatlarni ko'rsata oladi), `deprecated` (boshqasi bilan almashtirilgan, `related` bilan bog'lanadi) va `unsupported`. Ovdan yangi chiqqan qoida odatda `experimental` bo'lib boshlanadi va real trafikda kuzatilgandan keyingina ko'tariladi. `falsepositives` va `level` maydonlari ham ov paytida to'ldiriladi (32-dars).

### Log talabi

Ov bo'shliq topsa, "log kerak" degan jumla yetarli emas. Talab bajariladigan bo'lsin:

```yaml
talab: DNS so'rov loglarini markaziy yig'ish
sabab: T1071.004 ovi aniqlab bo'lmadi bilan tugadi
manba: ichki rezolver
maydonlar: [vaqt, manba_ip, query, qtype, rcode]
saqlash: egasi bilan kelishilgan muddat
egasi: platforma jamoasi
muddat: 2026-04-15
tekshiruv: har host bo'yicha kunlik hodisa soni noldan katta
```

`tekshiruv` qatori keyin talab haqiqatan bajarilganini ko'rsatadi; "yoqildi" degan javob yetmaydi (30-dars).

## Misol: topilmadan qoidaga

> **Ta'lim maqsadida.** Lateral movement paytidagi servis o'rnatilishi va kirish yozuvlari faqat sintetik log sifatida berilgan; ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Bunday loglarni faqat vakolat doirasida ko'ring. Batafsil: 2-dars.

80-darsdagi SMB ovidan keyin Windows loglarida `4697` yozuvlari tekshiriladi: `whsvc.exe` servisi Temp katalogidan beshta hostga o'rnatilgan (79-dars). Endi shu belgi qoidaga aylanadi. Birinchi qadam - sinov holatlari: bitta musbat va ikkita manfiy.

```soc run
const RULE = `
title: Foydalanuvchi yozadigan katalogdan servis o'rnatildi
status: experimental
logsource:
  product: windows
  service: security
detection:
  selection:
    EventID: 4697
    ServiceFileName|contains:
      - '\\\\Temp\\\\'
      - '\\\\AppData\\\\'
  condition: selection
falsepositives:
  - Temp orqali o'rnatuvchi qonuniy dasturlar
level: high
tags: [attack.t1543.003]
`;
const rule = soc.detect.rule(RULE);
const svc = (path: string) => [{ id: "t1", t: 0, time: "", source: "windows" as const, data: { EventID: 4697, ServiceFileName: path } }];
soc.detect.printTest(soc.detect.test(rule, [
  { name: "Temp'dan servis", kind: "positive", events: svc("C:\\Windows\\Temp\\whsvc.exe") },
  { name: "Program Files'dan servis", kind: "negative", events: svc("C:\\Program Files\\Backup\\agent.exe") },
  { name: "ProgramData'dan servis", kind: "negative", events: svc("C:\\ProgramData\\Vendor\\svc.exe") },
]));
```

```text
 test                     | turi     | alert | natija
--------------------------+----------+-------+--------
 Temp'dan servis          | positive | 1     | o'tdi
 Program Files'dan servis | negative | 0     | o'tdi
 ProgramData'dan servis   | negative | 0     | o'tdi
Foydalanuvchi yozadigan katalogdan servis o'rnatildi: 3 o'tdi, 0 yiqildi
```

Uchinchi holat qasddan yozilgan: `ProgramData` qoida ko'rmaydigan katalog. Manfiy test sifatida u qoidaning chegarasini hujjatlaydi; bu yerda 0 alert "to'g'ri" emas, balki blind spot. Uni ADS'ga yozib, servis inventari yoki imzo tekshiruvi bilan to'ldirasiz.

### Ma'lumot ustida

```soc run
const rule = soc.detect.rule(`
title: Foydalanuvchi yozadigan katalogdan servis o'rnatildi
logsource:
  product: windows
  service: security
detection:
  selection:
    EventID: 4697
    ServiceFileName|contains: ['\\\\Temp\\\\', '\\\\AppData\\\\']
  condition: selection
level: high
`);
const d = soc.day({ date: "2026-03-02", days: 4, seed: 7, scenarios: ["lateral-ransomware"] });
const hit = soc.detect.run(rule, d.events).flatMap((a) => a.events);
const s = d.score(hit);
console.log(`alert hodisasi ${hit.length}, TP ${s.tp}, FP ${s.fp}, umumiy recall ${s.recall}`);
console.log("qamralgan qadam:", [...new Set(hit.map((e) => d.truth.get(e.id)!.step))].join(", "));
const steps = [...d.truth.values()].map((x) => x.step);
console.log(`shu qadamdagi hodisa: ${steps.filter((x) => x === "servis o'rnatildi").length}`);
```

```text
alert hodisasi 5, TP 5, FP 0, umumiy recall 0.016
qamralgan qadam: servis o'rnatildi
shu qadamdagi hodisa: 5
```

O'z qadamida qoida 5 ta yozuvning 5 tasini ushlaydi, FP yo'q. Umumiy recall kichik, chunki hujumning boshqa qadamlari (ulanishlar, soya nusxasi o'chirilishi, shifrlash izlari) boshqa hodisalar. Bitta qoidani butun hujum recall'i bilan baholash noto'g'ri: har qadamga o'z detection'i kerak va ularning birikmasi qamrovni beradi (39-dars). Modeldagi 0 FP real muhit haqida hech narsa demaydi: u yerda o'rnatuvchilar Temp'dan servis yozishi mumkin, shuning uchun qoida `experimental` boshlanadi.

### Topilma yo'q, ma'lumot ham yo'q

```soc run
const d = soc.day({ date: "2026-03-02", days: 3, seed: 7, sources: ["flow", "windows"] });
const h = { statement: "Host DNS orqali tashqi serverga ma'lumot yuborayotgan bo'lishi mumkin", technique: "T1071.004", sources: ["dns" as const], refute: "uzun noyob nomlar yo'q", method: "gipoteza" as const, from: "2026-03-02T00:00:00Z", to: "2026-03-05T00:00:00Z" };
const plan = soc.intel.hunt.plan(h, d);
const r = soc.intel.hunt.conclude(h, { found: 0, missing: plan.missing });
console.log(r.outcome, "| bo'shliq:", r.gaps.join(", "));
for (const step of r.next) console.log("-", step);
```

```text
aniqlab bo'lmadi | bo'shliq: dns
- log talabi: dns manbasini yig'ishni yo'lga qo'ying
- hisobot: gipoteza, doira, so'rovlar, natija va cheklovlarni yozib qo'ying
```

Bu blokda DNS manbasi ataylab yig'ilmagan. Natija "rad etildi" emas, "aniqlab bo'lmadi". Keyingi qadamlar ro'yxati ov yopilmaganini ko'rsatadi: log talabi egasiga ketadi, ov esa backlog'ga "DNS kelgach qayta" izohi bilan qaytadi.

### Pasport to'liqligi

```soc run
const draft = {
  Goal: "Temp yoki AppData'dan o'rnatilgan servisni ko'rsatish",
  Categorization: "T1543.003",
  "Strategy Abstract": "Security 4697, ServiceFileName yo'li",
  Validation: "Sintetik 4697 yozuvi bilan birlik testi",
};
const r = soc.detect.ads(draft);
console.log(`to'liq: ${r.complete}`);
for (const section of r.missing) console.log("yetishmaydi:", section);
```

```text
to'liq: false
yetishmaydi: Technical Context
yetishmaydi: Blind Spots and Assumptions
yetishmaydi: False Positives
yetishmaydi: Priority
yetishmaydi: Response
yetishmaydi: Additional Resources
```

Oltita bo'lim bo'sh. Aynan bo'sh bo'limlar (blind spot, false positive, response) navbatchiga tunda kerak bo'ladi. `soc.detect.ads` faqat bo'limlar borligini tekshiradi, mazmuni to'g'riligini emas: buni peer review hal qiladi.

### Mashq: login ovidan qoida

```soc run
const RULE = `
title: Boshqarilmagan qurilmadan MFA'siz muvaffaqiyatli kirish
status: experimental
logsource:
  product: idp
detection:
  selection:
    result: success
  condition: selection
level: medium
`;

const d = soc.day({ date: "2026-03-02", days: 4, seed: 7, scenarios: ["password-spray"] });
console.log(soc.detect.run(soc.detect.rule(RULE), d.events).length);
```

```soc test
const ev = (data: Record<string, unknown>) => [{ t: 0, source: "idp" as const, data: { event: "signin", result: "success", device: "unmanaged", mfa: "not-required", ...data } }];
const n = (data: Record<string, unknown>) => soc.detect.run(soc.detect.rule(RULE), ev(data).map((e, i) => ({ ...e, id: `k${i}`, time: "2026-03-05T00:00:00Z" }))).length;
check("to'rt shart bajarilsa mos keladi", () => n({}) === 1);
check("muvaffaqiyatsiz urinish mos kelmaydi", () => n({ result: "failure" }) === 0);
check("boshqarilgan qurilma mos kelmaydi", () => n({ device: "managed" }) === 0 && n({ device: "mobile" }) === 0);
check("MFA o'tilgan kirish mos kelmaydi", () => n({ mfa: "push-approved" }) === 0);
check("signin bo'lmagan hodisa mos kelmaydi", () => n({ event: "password-change" }) === 0);
check("laboratoriyada faqat ssenariydagi ikki kirish", () => { const a = soc.detect.run(soc.detect.rule(RULE), d.events); const es = a.flatMap((x) => x.events); return es.length === 2 && es.every((e) => d.malicious(e)); });
check("status va level to'g'ri", () => /status:\s*experimental/.test(RULE) && soc.detect.rule(RULE).level === "medium");
```

### Topshirish: ovchidan detection egasiga

Ov muallifi va qoida egasi bir odam bo'lmasa, topshirish alohida qadam. Qoida egasi olishi kerak bo'lgan to'plam: gipoteza va so'rov, topilgan hodisalarning anonimlashtirilgan namunasi (test uchun), ko'rilgan zararsiz holatlar, qamrov bo'shliqlari va taklif qilinayotgan javob tartibi. Namunasiz topshirilgan qoidani egasi sinay olmaydi, zararsiz holatlar ro'yxatisiz esa birinchi haftada o'sha alertlarni qayta tergaydi.

Qabul mezonini oldindan kelishing: qoida testlari o'tadi, ADS to'liq, `falsepositives` yozilgan, navbatchi javob qadamini o'qib tushunadi va qoida qaysi sanada qayta ko'riladi. Mezon bajarilmasa, topilma yo'qolmaydi: u takroriy ov sifatida backlog'da qoladi.

### Qoida ishlayotganini kuzatish

Ishga tushgan qoida ikki tomondan jim qolishi mumkin: hujum yo'q yoki manba kelmayapti. Ovdan tug'ilgan qoidaning yoniga shu manbaning sog'lik tekshiruvini qo'shing: har host bo'yicha oxirgi hodisa vaqti (30-dars). Aks holda ovda yopilgan bo'shliq bir oydan keyin sezilmay qayta ochiladi. Birinchi haftalarda alert soni va yopish sabablarini yozing; bu `experimental` dan `test` ga o'tish qarorining dalili.

### Ov backlog'i

Har ov yangi savollar tug'diradi. Ularni yo'qotmaslik uchun backlog yozuvida: xulq, joy, nega muhim, qaysi ma'lumot kerak, hozir bormi va ustuvorlik. Ustuvorlikni aktivning muhimligi (4-dars), hujumchilar shu xulqni ishlatishi haqidagi ma'lumot (73-dars) va bizning qoidamiz borligiga qarab belgilang. Qoidasi ham, ma'lumoti ham yo'q muhim xulq ov emas, avval log talabi.

### Avtopark ovlarining yakuniy jadvali

78-80 darslardagi ovlarni bitta joyga yig'ib ko'ramiz. Har qatorda topilma emas, **keyingi o'zgarish** yozilgan:

| Ov | Natija | Qoida | Log yoki nazorat talabi |
|---|---|---|---|
| Linux persistence | `app01` da tasdiqlandi, oltita server ko'rinmaydi | Ishga tushish joylariga yangi fayl | Qolgan serverlarga `auditd` watch qoidalari |
| Temp'dan servis | Besh hostda tasdiqlandi | `4697` yo'l qoidasi, `experimental` | Barcha Windows hostlarda `4697` auditi yoqilganini tekshirish |
| Noodatiy login | Bitta akkauntda tasdiqlandi | Boshqarilmagan qurilmadan MFA'siz kirish | VPN'da MFA majburiy qilish |
| Ichki SMB | Nomzod, endpoint dalili kutilmoqda | Ish stansiyasidan qisqa vaqtda ko'p manzil | Serverlarda jarayon yozuvi |
| DNS kanali | Nomzod | Ota domen bo'yicha uzun noyob nomlar | DNS'ni uzoqroq saqlash |

Jadval rahbariyat uchun ham, jamoa uchun ham o'qiladi: qaysi qatorda qaror kerak (MFA, saqlash muddati), qaysi birida ish jamoaning o'zida (qoida, test). "Nomzod" qatorlari yopilmagan: ularning egasi va qayta ko'rish sanasi bo'lishi kerak, aks holda ov hisobotda tugaydi, amalda esa savol ochiq qoladi.

Ikkinchi ustun bilan uchinchi ustunni solishtiring. Tasdiqlangan topilma har doim qoida degani emas: VPN qatorida asosiy chora nazorat (MFA), qoida esa zaxira. Persistence qatorida esa qoida faqat yozuv kelayotgan serverda ishlaydi, shuning uchun talab qoidadan oldin turadi.

## Chuqurroq: hisobot

Hunt hisoboti ikki o'quvchiga yoziladi. Jamoa uchun to'liq: gipoteza, ABLE, doira (hostlar, davr, manbalar), ishlatilgan so'rovlar, topilmalar, rad etilgan izohlar, qamrov bo'shliqlari va keyingi qadamlar. Rahbariyat uchun qisqa: nima tekshirildi, nima topildi, qanday xavf va qaysi qaror kerak. Uchta qoida:

1. Fakt, xulosa va noma'lum joyni ajrating (8-dars).
2. "Hech narsa topilmadi" har doim doirasi bilan: "uch kunda auditd yuborgan uch serverda topilmadi".
3. Har tavsiyaning egasi va muddati bor. Egasiz tavsiya bajarilmaydi.

So'rovlarni qoida repozitoriyasiga versiya bilan saqlang: keyingi ov o'sha so'rovdan boshlanadi va natijalar solishtiriladi.

## Qachon qo'llamaslik kerak

**Har topilmani alert qilish.** Shovqinli qoida navbatni to'ldiradi va haqiqiy signalni yashiradi; 34-darsdagi base rate bu yerda ham ishlaydi.

**Sinovsiz qoida.** Haqiqiy musbat holatni qayta yaratib bo'lmasa, ADS bo'yicha qoida qayta ishlanadi, bo'laklarga ajratiladi yoki tashlanadi.

**Bitta hodisaga moslangan qoida.** Aniq fayl nomi (`whsvc.exe`) yozilgan qoida keyingi safar ishlamaydi. Xulqqa (yo'l va hodisa turi) yozing, indikatorni alohida IOC ro'yxatiga qo'shing (74-dars).

**Hisobotni sir bilan to'ldirish.** Hisobotga xodim ma'lumoti, token yoki to'liq buyruq satri ko'r-ko'rona qo'yilmaydi. TLP belgisi va kimga yuborilishi ko'rsatiladi (76-dars).

**Hujjat o'rniga skrinshot.** Skrinshotni takrorlab bo'lmaydi. So'rov matni va doira saqlanadi.

## Amalda nima qilish kerak

- Ov tugaguncha Act bo'limini ochib qo'ying: incident, detection, bo'shliq, g'oya, hisobot.
- Har qoidaga test (musbat va manfiy), ADS va `status: experimental` bilan boshlang.
- Qoidani ma'lum muddat (masalan ikki hafta) kuzatib, FP soniga qarab `test` ga ko'taring yoki o'chiring.
- Har log talabiga egasi, muddati va tekshiruv mezoni yozing.
- Ov backlog'ini har oy ko'rib chiqing; topilmalardan chiqqan g'oyalar ham shu yerda.
- O'lchang: yakunlangan ov, ulardan detection va log talabi, yopilgan bo'shliqlar.

## Xulosa

- Ov natijasi faqat topilma emas: incident, hujjat, detection, bo'shliq va xavf, yangi g'oya va hisobot.
- Belgi aniq va kam shovqinli bo'lsa qoida, aks holda dashboard, takroriy ov, log yoki nazorat talabi.
- Qoida test, blind spot va javob tartibi bilan chiqadi; `experimental` dan boshlanadi.
- "Topilmadi" doirasi bilan yoziladi; manba yo'q bo'lsa natija "aniqlab bo'lmadi".
- Keyingi modul incident response: ov yoki alert tasdiqlagan hodisani boshqarish.
