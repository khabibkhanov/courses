---
n: 24
slug: normalizatsiya
title: "Normalizatsiya: ECS, OCSF va yagona maydon nomlari"
summary: "Bir xil voqea har manbada boshqa nomda yoziladi. ECS va OCSF sxemalari, `event.category`, `event.type` va `event.outcome`, OCSF klasslari, OpenTelemetry bilan bog'liqlik va xaritalashdagi yo'qotishlar. Laboratoriyada bitta so'rov SSH, Windows va identity provider loglariga bir vaqtda ishlaydi, o'z ilovangiz logini ECS'ga o'tkazasiz."
duration: 45
sources:
  - id: ecs
    note: "ECS 9.6.0: maqsadi, ruxsat etilgan event.category va event.type, event.outcome qiymatlari va to'ldirilmaydigan holatlar, event.ingested, OpenTelemetry'ga 2023-yilgi topshirilishi"
  - id: ocsf
    note: "OCSF 1.10.0: kategoriyalar, Authentication (3002), Process Activity (1007), Network Activity (4001) klasslari, type_uid hisoblanishi"
  - id: otel-semconv
    note: "OpenTelemetry semantik konvensiyalari: telemetriya atributlariga umumiy nom va ma'no"
quiz:
  - q: "`source.ip` maydoni ba'zi manbada bo'sh. Normalizator nima qilishi kerak?"
    options:
      - "Manzil o'rniga \"0.0.0.0\" yozishi"
      - "Maydonni umuman qo'ymasligi, yo'qlikni yo'qlik holida qoldirishi"
      - "Hodisani qabul qilgan serverning IP manzilini manba sifatida yozib qo'yishi"
      - "Hodisani omborga yozmay tashlab yuborishi"
    answer: 1
    explain: "Soxta qiymat guruhlashda bitta \"manba\" bo'lib chiqadi va yolg'on korrelyatsiya yaratadi. Yo'q maydon yo'qligicha qoladi, lekin qoida yozuvchi buni bilishi kerak."
  - q: "`event.outcome=failure` bo'yicha qidiruv firewall'ning `deny` hodisalarini topmadi. Nega bu xato emas?"
    options:
      - "Firewall loglari ECS turkumlariga kirmaydi, ularni faqat xom matn bo'yicha qidirish mumkin"
      - "ECS `deny` ni muvaffaqiyatli amal deb biladi va doim `success` yozishni talab qiladi"
      - "Ruxsat etilgan qiymat `denied`: firewall `event.outcome=denied` deb yozgan bo'ladi"
      - "Natija hamma hodisada bo'lmaydi, rad `event.type` bilan bildirilgan"
    answer: 3
    explain: "`event.outcome` ishlab chiqaruvchi nuqtai nazaridan muvaffaqiyat yoki muvaffaqiyatsizlik; ma'nosi bo'lmagan hodisada to'ldirilmaydi. `denied` alohida `event.type` qiymati."
  - q: "Normalizatsiyadan keyin asl logni o'chirish mumkinmi?"
    options:
      - "Ha, ECS manbaning hamma maydonini o'z nomlariga yo'qotishsiz ko'chiradi"
      - "Ha, agar parse foizi 100 bo'lsa"
      - "Yo'q, xaritalash yo'qotishli yoki xato bo'lishi mumkin"
      - "Faqat Windows loglarida, chunki ularning asl nusxasi hostda qoladi"
    answer: 2
    explain: "Normalizatsiya talqin. Talqindagi xatoni asl yozuvsiz tuzatib bo'lmaydi."
  - q: "OCSF'da `class_uid` 3002 nimani bildiradi?"
    options:
      - "Identity & Access Management ichidagi Authentication"
      - "Identity & Access Management ichidagi akkaunt o'zgarishlari"
      - "Tarmoq ulanishlarini tavsiflaydigan Network Activity"
      - "Parol xato bo'lib tugagan har qanday muvaffaqiyatsiz hodisa"
    answer: 0
    explain: "3002 Identity & Access Management kategoriyasidagi Authentication klassi. Network Activity 4001, Process Activity 1007. Natija klass raqamida kodlanmaydi."
  - q: "Ikki parser bir xil login yozuvini `user.name=A.Karimov` va `user.name=a.karimov` qilib chiqardi. Asosiy xavf?"
    options:
      - "Indeksda ikki xil qiymat saqlanib, disk sarfi ikki baravar oshib ketadi"
      - "Guruhlash va korrelyatsiya bir odamni ikki kishi deb sanaydi"
      - "ECS tekshiruvi katta harfli `user.name` li yozuvni rad etadi"
      - "Xavf yo'q: qidiruv tizimi foydalanuvchi nomida registrni har doim e'tiborsiz qoldiradi"
    answer: 1
    explain: "Nom bir xil bo'lsa ham qiymat shakli farq qilsa bog'lanmaydi. Normalizatsiya faqat maydon nomi emas, qiymat ko'rinishini ham qamraydi."
  - q: "Ilovangizda `locked` natijasi bor. ECS'ga qanday xaritalash mantiqiy?"
    options:
      - "`event.outcome` ga `locked` yozish"
      - "`event.outcome=success` deb yozish"
      - "`event.outcome=failure`, sabab `event.reason` da"
      - "ECS'da bunday natija yo'qligi uchun hodisani omborga yozmay tashlab yuborish"
    answer: 2
    explain: "`event.outcome` faqat `success`, `failure`, `unknown`. Tafsilot yo'qolmasligi uchun sabab alohida maydonda saqlanadi."
task:
  title: "Ilova logini ECS'ga o'tkazish"
  prompt: |
    Avtopark API'si autentifikatsiyani shunday yozadi: `{ ts, client_ip, username, result, method }`. `result` qiymatlari: `ok`, `bad_password`, `locked` yoki boshqa narsa. `client_ip` ba'zan `"-"`.

    `normalize(r)` funksiyasini yozing, nuqtali kalitli obyekt qaytarsin:

    - `"@timestamp"`: `ts`;
    - `"event.category": ["authentication"]`, `"event.type": ["start"]`, `"event.dataset": "api.auth"`;
    - `"event.outcome"`: `ok` uchun `success`, `bad_password` va `locked` uchun `failure`, qolgani uchun `unknown`;
    - `"event.reason"`: `result` `ok` bo'lmasa asl qiymat;
    - `"user.name"`: kichik harflarda, atrofidagi bo'shliqsiz;
    - `"source.ip"`: faqat `client_ip` haqiqiy IP bo'lsa.

    Qiymati yo'q maydon obyektda bo'lmasin. Natija `soc.siem.checkEcs` dan bo'sh ro'yxat bilan o'tishi kerak.
  lang: ts
  starter: |
    type Api = { ts: string; client_ip: string; username: string; result: string; method: string };

    function normalize(r: Api): Record<string, unknown> {
      // TODO: ECS nomlari, ruxsat etilgan qiymatlar, yo'q maydonlar
      return { "@timestamp": r.ts, "event.outcome": r.result, "user.name": r.username, "source.ip": r.client_ip };
    }

    console.log(normalize({ ts: "2026-03-10T03:00:00Z", client_ip: "203.0.113.20", username: "Deploy", result: "bad_password", method: "password" }));
  solution: |
    type Api = { ts: string; client_ip: string; username: string; result: string; method: string };

    function normalize(r: Api): Record<string, unknown> {
      const outcome = r.result === "ok" ? "success" : r.result === "bad_password" || r.result === "locked" ? "failure" : "unknown";
      const out: Record<string, unknown> = {
        "@timestamp": r.ts,
        "event.category": ["authentication"],
        "event.type": ["start"],
        "event.dataset": "api.auth",
        "event.outcome": outcome,
        "user.name": r.username.trim().toLowerCase(),
      };
      if (r.result !== "ok") out["event.reason"] = r.result;
      if (pt.ip.isIp(r.client_ip)) out["source.ip"] = r.client_ip;
      return out;
    }

    console.log(normalize({ ts: "2026-03-10T03:00:00Z", client_ip: "203.0.113.20", username: "Deploy", result: "bad_password", method: "password" }));
  solutionNotes: |
    - `event.category` va `event.type` massiv: bitta hodisa bir nechta turkumga kirishi mumkin.
    - Noma'lum natija `unknown`: uni `failure` deb yozish yolg'on alert, `success` deb yozish ko'r nuqta yaratadi.
    - `source.ip` faqat haqiqiy manzil bo'lsa qo'yiladi.
    - Asl `result` `event.reason` da saqlanadi, chunki `locked` va `bad_password` tergovda boshqacha o'qiladi.
    - Real xizmatda login registri ahamiyatli bo'lsa, kichik harfga o'tkazishni identity manbasiga moslab hal qiling.
  checklist:
    - "event.outcome faqat success, failure, unknown"
    - "soxta yoki bo'sh source.ip yozilmaydi"
    - "asl sabab yo'qolmaydi"
    - "natija checkEcs dan o'tadi"
---

## Muammo

Avtopark MChJ'da uch joyda login bor: Linux serverlarda `sshd`, Windows domenida `EventID 4625`, VPN va pochtada identity provider. Tahlilchi savol beradi: "Oxirgi bir soatda qaysi manzildan eng ko'p muvaffaqiyatsiz kirish bo'ldi?" Buning uchun u uchta so'rov yozadi: birinchisi `auth.log` matnidan `from` so'zidan keyingi manzilni oladi, ikkinchisi `IpAddress` maydonini, uchinchisi `ipAddress` yoki `src` ni. Natijalarni qo'lda birlashtiradi. To'rtinchi manba qo'shilganda hamma so'rov va qoida qayta yoziladi.

Parsing (23-dars) maydonlarni ajratadi, lekin nomlash masalasini hal qilmaydi. Bir xil ma'noli qiymat `src`, `IpAddress`, `sourceIPAddress` nomida tursa, qoida har biri uchun alohida yoziladi va bittasi unutiladi.

## Asosiy g'oya

**Normalizatsiya** turli manbalardagi yozuvlarni umumiy sxemaga keltirish: maydon nomi, turi, qiymat ko'rinishi va hodisa turkumi bir xil bo'ladi. NIST SP 800-92 buni har maydonni bir xil ko'rinish va turkumga o'tkazish deb ta'riflaydi, eng ko'p ishlatiladigan misoli vaqtni bitta formatda saqlash (10-dars).

Ikkita ochiq standart keng uchraydi:

- **ECS** (Elastic Common Schema): umumiy maydon nomlari va Elasticsearch turlari. Darsda ECS 9.6.0 hujjatiga tayanamiz. 2023-yil aprelda Elastic ECS'ni OpenTelemetry loyihasiga topshirgan va OpenTelemetry semantik konvensiyalari bilan yaqinlashish niyati e'lon qilingan.
- **OCSF** (Open Cybersecurity Schema Framework): xavfsizlik hodisalari uchun kategoriya, klass va atributlar sxemasi (darsda 1.10.0).

OpenTelemetry semantik konvensiyalari kengroq: trace, metric va log atributlariga umumiy nom beradi. Ilova telemetriyasi bilan xavfsizlik loglari uchrashgan joyda bu muhim.

### ECS'ning asosiy turkum maydonlari

| Maydon | Savol | Qiymat misoli |
|---|---|---|
| `event.kind` | Bu qanday yozuv | `event`, `alert` |
| `event.category` | Qaysi soha | `authentication`, `process`, `network` |
| `event.type` | Shu sohada nima bo'ldi | `start`, `info`, `denied` |
| `event.outcome` | Natija | `success`, `failure`, `unknown` |

`event.category` va `event.type` massiv. Har kategoriya uchun kutiladigan turlar ro'yxati hujjatda berilgan (masalan `authentication` uchun `start`, `end`, `info`). `event.outcome` yozuvni chiqargan tomon nuqtai nazaridan muvaffaqiyat yoki muvaffaqiyatsizlikni bildiradi va ma'nosi bo'lmagan hodisada (metrika, sof axborot) to'ldirilmaydi.

### OCSF: klass va raqamlar

OCSF hodisani **klass**ga joylashtiradi, har klassning `class_uid` raqami bor: `Process Activity` 1007, `Authentication` 3002, `Network Activity` 4001. Birinchi raqam kategoriyani bildiradi (1 tizim faoliyati, 3 identity va access, 4 tarmoq faoliyati). Har hodisaning `type_uid` qiymati `class_uid * 100 + activity_id` formulasi bilan hisoblanadi, ya'ni klass ichidagi harakat ham raqamda ko'rinadi.

ECS va OCSF bir-birining raqibi emas, lekin birini tanlab, jamoada bir xil tutish kerak. Tanlov odatda vositangizning qaysi sxemani tushunishiga bog'liq.

## Chuqurroq: xaritalash va uning yo'qotishlari

### Nom yetarli emas

Normalizatsiya to'rt qatlamdan iborat:

1. **Nom.** `IpAddress` ni `source.ip` ga.
2. **Tur.** Port son, vaqt `date`, IP manzil turi.
3. **Qiymat.** `0xc000006d` yoki `bad-password` ni `failure` va sababga; login registri va domen qo'shimchasi bir ko'rinishga (`CORP\a.karimov`, `a.karimov@avtopark.test`, `a.karimov`).
4. **Ma'no.** `source` va `destination` tomonlarini to'g'ri tanlash. Proxy logida manba ish stansiyasi, CDN ortidagi web serverda esa ko'rinadigan manzil CDN'niki bo'lishi mumkin.

Uchinchi qatlam ko'p unutiladi. Bir odam uch manbada uch xil yozilsa, `dc(user.name)` uni uch kishi deb sanaydi.

### Xaritalash jadvali namunasi

Uch manbaning login yozuvi uchun jadval shunday ko'rinadi:

| Umumiy maydon | `sshd` matni | Windows `4625` | Identity provider |
|---|---|---|---|
| `user.name` | `for` dan keyingi nom | `TargetUserName` | yozuvdagi foydalanuvchi |
| `source.ip` | `from` dan keyingi manzil | `IpAddress` (`-` bo'lsa qo'yilmaydi) | so'rov manzili |
| `event.outcome` | `Failed` yoki `Accepted` | hodisa raqami (`4625` yoki `4624`) | `result` maydoni |
| sabab | xabar matni | `Status`, `SubStatus` | `reason` |

Jadvalning har katagi qaror. `invalid user` so'zi odatda akkaunt yo'qligini bildiradi (qoida bilan rad etilgan akkauntda ham chiqadi, 12-dars), oddiy `Failed password` esa akkaunt yaroqli, parol noto'g'ri. Umumiy sxemada bu farq yo'qolsa, spraying tahlilida muhim belgi yo'qoladi: uni alohida maydonda saqlang.

### Bir nechta foydalanuvchili hodisalar

Ko'p voqeada ikki yoki undan ortiq shaxs bor: kim amal qildi, kimning nomidan, kimga ta'sir qildi. ECS shu uchun `user` maydonlarini turli joylarda qayta ishlatadi, jumladan `user.effective.*` (amal bajarilayotgan akkaunt) va `user.target.*` (amal yo'naltirilgan akkaunt). `sudo` qatorida `deploy` bajaruvchi, `root` esa effective foydalanuvchi. Ikkalasini bitta `user.name` ga yozsangiz, "kim root bo'ldi" va "kim buyruq berdi" savollari aralashib ketadi.

### Qayerda normallashtirish kerak

Yozishda normallashtirish (ingest) qoidalarni tez va sodda qiladi, lekin xarita xatosi saqlangan yozuvga singadi. So'rovda normallashtirish (alias yoki view orqali) eski ma'lumotga ham yangi xaritani qo'llaydi, lekin har so'rov qimmatroq. Ko'p jamoa tez-tez ishlatiladigan maydonlarni yozishda, kam ishlatiladiganlarni so'rovda xaritalaydi. Qaysi yo'l tanlansa ham, xarita versiyasi qayd qilinsin: ECS o'zi semantik versiyalash bilan chiqariladi, major versiya almashishi maydon nomlariga ta'sir qilishi mumkin.

### Yo'qotish joylari

- Sxemada mos maydon yo'q manba xususiyati tushib qoladi. ECS ruxsat beradi: xaritaga sig'magan ma'lumot o'z nomli maydon sifatida qo'shiladi.
- Bir nechta manba qiymati bitta umumiy qiymatga siqiladi: `locked`, `bad_password` va `mfa_denied` hammasi `failure` bo'lib ketadi, sababni alohida saqlamasangiz.
- Vaqt almashinib qolishi: `@timestamp` hodisa yuz bergan vaqt, `event.ingested` markaziy omborga yetgan vaqt. Ularni aralashtirish korrelyatsiyani buzadi.
- Noto'g'ri klass tanlash. `sudo` qatori autentifikatsiyami, process ishga tushishimi? Javob bitta emas; jamoa qoidani yozib qo'yishi kerak.

```mermaid
flowchart LR
  A["sshd matni"] --> N["Normalizator"]
  B["EventID 4625"] --> N
  C["idp JSON"] --> N
  N --> E["event.category=authentication, event.outcome=failure, source.ip, user.name"]
  E --> Q["Bitta qoida"]
```

### Xaritani sinash

Xarita ham kod: har manba turi uchun namuna kirish va kutilgan chiqish testda turadi. Tekshiruv uch narsani ko'radi: ruxsat etilgan qiymatlar (`event.category`, `event.type`, `event.outcome`), muhim maydonlar to'ldirilganligi va hodisalar soni (normalizatsiya yozuv yo'qotmasligi kerak).

### Normalizatsiya sifatini o'lchash

Sxema joriy etilgani uning to'g'ri ishlayotganini bildirmaydi. Har manba bo'yicha quyidagilarni kuzating: kirgan va chiqqan yozuvlar soni tengmi; `event.category` bo'sh yozuvlar ulushi; ruxsat etilmagan qiymatli yozuvlar; `user.name` va `source.ip` to'ldirilganligi; `event.ingested` va `@timestamp` orasidagi farq taqsimoti. Alohida savol: umumiy turkumga tushmagan, "boshqa" deb qolgan yozuvlar qancha. Bu ulush katta bo'lsa, qoidalar ko'rmaydigan katta maydon bor.

Qiyosiy sinov ham foydali: bitta voqeani ataylab hosil qiling (masalan test akkaunt bilan noto'g'ri parol) va u uch manbada ham kutilgan turkum, natija va akkaunt nomi bilan chiqqanini tekshiring. Shunday sinov xaritadagi xatoni haqiqiy hodisadan oldin topadi. Sinovni egasi bilan kelishilgan test akkauntida va oldindan e'lon qilingan vaqtda o'tkazing, shunda navbatchi uni hujum deb tergov qilmaydi.

### Egalik

Umumiy lug'atning egasi bo'lishi kerak. Har jamoa o'z maydonini o'zicha nomlasa (`client_ip`, `clientIp`, `ip_addr`), normalizator cheksiz istisnolar ro'yxatiga aylanadi. Yangi xizmat ulanishidan oldin maydon nomlari, qiymatlar va vaqt formati kelishilsa, parser ishi ham, qoida ishi ham kamayadi. Bu kelishuvni bir sahifalik hujjat va namunaviy yozuvlar bilan boshlash kifoya.

## Misol: bitta savol, uch manba

> **Ta'lim maqsadida.** Password spraying va SSH brute force izlari hamda xodim loginlari bu yerda faqat sintetik log sifatida berilgan. Ruxsatsiz kirish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin; real identity loglarini faqat vakolat doirasida o'qing (kurs talqini). Batafsil: 2-dars.

`soc.siem.ecs` hodisani ECS ko'rinishidagi tekis obyektga o'tkazadi. Laboratoriya xaritasi qisqa: qaysi hodisa qaysi turkumga tushishi kutubxona muallifining tanlovi, real integratsiyalar boshqacha tanlashi mumkin. Masalan, laboratoriya DNS hodisasiga (`event.type` ichida `info` bor) ham `event.outcome` qo'yadi, ECS hujjati esa `event.type:info` hodisalarida bu maydon odatda to'ldirilmasligini aytadi.

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["password-spray", "ssh-bruteforce"] });
for (const query of ['source=idp result=failure', 'source=linux "Failed password"', "source=windows EventID=4625"]) {
  const d = soc.siem.ecs(soc.q(day.events, query)[0] as never);
  console.log(`${d["event.dataset"]}: category=${d["event.category"]} outcome=${d["event.outcome"]} user=${d["user.name"]} ip=${d["source.ip"] ?? "yo'q"}`);
}
```

```text
idp: category=authentication outcome=failure user=d.rahimov ip=203.0.113.12
linux: category=authentication outcome=failure user=ubuntu ip=203.0.113.133
windows: category=authentication outcome=failure user=a.komilov ip=yo'q
```

Uch xil formatdan bir xil kalitlar chiqdi. Windows yozuvida `source.ip` yo'q: bu lokal konsol kirishi (`LogonType` 2), manzil haqiqatan mavjud emas. Endi bitta so'rov hamma manbaga ishlaydi.

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["password-spray", "ssh-bruteforce"] });
const norm = day.events.map(soc.siem.ecs);
soc.siem.print(soc.q(norm, "event.category=authentication event.outcome=failure | stats count, dc(user.name) as users, dc(event.dataset) as manbalar by source.ip | sort -count | head 5"));
console.log("source.ip'siz muvaffaqiyatsiz kirish:", soc.q(norm, "event.category=authentication event.outcome=failure not source.ip=*").length);
```

```text
 source.ip    | count | users | manbalar
--------------+-------+-------+----------
 203.0.113.20 | 140   | 1     | 1
 203.0.113.11 | 26    | 22    | 1
 203.0.113.13 | 22    | 19    | 1
 203.0.113.12 | 12    | 9     | 1
 198.51.100.2 | 4     | 4     | 1
source.ip'siz muvaffaqiyatsiz kirish: 4
```

Ikki xil hujum shakli bir jadvalda: `203.0.113.20` bitta akkauntni ko'p marta sinagan (brute force), `203.0.113.11`-`13` esa ko'p akkauntni kam marta (spraying). Jadval ostidagi satr muhim: manzilsiz muvaffaqiyatsiz kirishlar `by source.ip` guruhlashida **umuman ko'rinmaydi**. Lab `stats by` kalit maydoni yo'q qatorni tashlaydi. Guruhlashdan oldin nechta yozuv kalitsiz ekanini tekshiring.

Tahlilchi qarori: shu jadvaldan keyin `by source.ip` natijasiga tayanib "boshqa manba yo'q" deb yozmaydi. U avval manzilsiz yozuvlarni `by host.name` yoki `by user.name` bo'yicha alohida ko'radi va hisobotda bu to'rt yozuv manzil bo'yicha tahlilga kirmaganini qayd qiladi.

Endi o'sha hodisalarning OCSF klasslari:

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["password-spray", "ssh-bruteforce"] });
const classes = day.events.map((e) => soc.siem.ocsf(e));
soc.siem.print(soc.q(classes, "stats count by class_uid, class_name"), undefined, 12);
console.log(soc.siem.checkEcs({ "event.category": ["login"], "event.type": ["start"], "event.outcome": "failed" }));
```

```text
 class_uid | class_name       | count
-----------+------------------+-------
 1007      | Process Activity | 267
 3002      | Authentication   | 566
 4001      | Network Activity | 1189
 4002      | HTTP Activity    | 805
 4003      | DNS Activity     | 369
 4009      | Email Activity   | 90
 6003      | API Activity     | 59
[
  "event.category ruxsat etilmagan: login",
  "event.type \"start\" berilgan category uchun kutilmagan",
  "event.outcome ruxsat etilmagan: failed"
]
```

Klass taqsimoti bir necha narsani ko'rsatadi. `Authentication` klassiga Windows, Linux va identity provider yozuvlari birga tushgan. `API Activity` esa cloud va Kubernetes audit yozuvlarini birlashtiradi: ikkalasida ham kim qaysi API amalini chaqirgani asosiy savol. `HTTP Activity` web server va proxy loglarini qamraydi, lekin ularda tomonlar ma'nosi teskari: web logida manba tashqi mijoz, proxy logida ichki ish stansiyasi. Bitta klassda turgani ularni bitta qoida bilan bir xil talqin qilish mumkin degani emas, `event.dataset` ni hisobga oling.

Oxirgi satr sxema tekshiruvining foydasi: `login` va `failed` mantiqan tushunarli, lekin ruxsat etilgan qiymatlar emas. Bunday yozuvlar `event.category=authentication` so'rovida ko'rinmaydi.

### Mashq: o'z ilovangizni xaritalash

```soc run
type Api = { ts: string; client_ip: string; username: string; result: string; method: string };

function normalize(r: Api): Record<string, unknown> {
  // TODO: ECS nomlari, ruxsat etilgan qiymatlar, yo'q maydonlar
  return { "@timestamp": r.ts, "event.outcome": r.result, "user.name": r.username, "source.ip": r.client_ip };
}

console.log(normalize({ ts: "2026-03-10T03:00:00Z", client_ip: "203.0.113.20", username: "Deploy", result: "bad_password", method: "password" }));
```

```soc test
const base = { ts: "2026-03-10T03:00:00Z", client_ip: "203.0.113.20", username: " Deploy ", result: "bad_password", method: "password" };
check("turkum va natija to'g'ri", () => { const d = normalize(base); return JSON.stringify(d["event.category"]) === '["authentication"]' && d["event.outcome"] === "failure" && d["event.dataset"] === "api.auth"; });
check("ruxsat etilgan qiymatlar", () => ["ok", "bad_password", "locked", "xyz"].every((result) => soc.siem.checkEcs(normalize({ ...base, result })).length === 0 && normalize({ ...base, result })["event.category"] !== undefined));
check("noma'lum natija unknown, ok da sabab yo'q", () => normalize({ ...base, result: "timeout" })["event.outcome"] === "unknown" && normalize({ ...base, result: "ok" })["event.outcome"] === "success" && !("event.reason" in normalize({ ...base, result: "ok" })));
check("locked sababi saqlanadi", () => normalize({ ...base, result: "locked" })["event.reason"] === "locked");
check("login bir ko'rinishda", () => normalize(base)["user.name"] === "deploy");
check("soxta manzil yozilmaydi", () => !("source.ip" in normalize({ ...base, client_ip: "-" })) && normalize(base)["source.ip"] === "203.0.113.20");
check("boshqa manbalar bilan bitta so'rov", () => { const api = [normalize({ ...base, client_ip: "192.0.2.9" }), normalize({ ...base, client_ip: "192.0.2.9", username: "a.karimov" })]; const r = soc.q(api, "event.category=authentication event.outcome=failure | stats dc(user.name) as u by source.ip"); return r.length === 1 && r[0].u === 2; });
```

## Qachon qo'llamaslik kerak

**Hamma maydonni sxemaga sig'dirishga urinmang.** Ishlatilmaydigan yuzlab maydonni xaritalash vaqt oladi. Qoida va tergov savollaridan boshlang: qaysi maydonlar kerak.

**Bitta manbali muhitda sxema keyinroq.** Faqat bitta log turi bo'lsa, o'z nomlari bilan ishlash mumkin. Ikkinchi manba paydo bo'lganda xaritalash kerak bo'ladi, shuning uchun nomlarni boshidan standartga yaqin tanlash arzon.

**Normalizatsiya tafsilotni almashtirmaydi.** Tergovda `SubStatus` yoki `conn_state` kabi manbaga xos qiymat hal qiluvchi bo'lishi mumkin. Asl maydonlar qolsin.

**Standart sifat kafolati emas.** To'g'ri nomli, lekin noto'g'ri qiymatli maydon xavfliroq: unga ishonishadi. Test va namunaviy qiyoslash kerak.

**Sxemani almashtirish bepul emas.** ECS'dan OCSF'ga (yoki aksincha) ko'chish hamma qoida, dashboard va playbook'ni qayta yozishni talab qiladi.

## Amalda nima qilish kerak

- Har manba uchun xaritalash jadvalini yozing: asl maydon, umumiy maydon, qiymat o'zgarishi, tashlab yuborilgani.
- Foydalanuvchi va host nomlari uchun bitta kanonik ko'rinish tanlang (registr, domen qo'shimchasi) va hamma parserda bir xil tutib turing.
- `event.category`, `event.type`, `event.outcome` uchun avtomatik tekshiruvni CI'ga qo'shing.
- Yangi qoidani yozishdan oldin kalit maydonlarning to'ldirilganlik ulushini manba bo'yicha ko'ring.
- Asl yozuvni saqlang va `@timestamp` bilan `event.ingested` ni alohida tuting.

## Xulosa

- Normalizatsiya nom, tur, qiymat va ma'noni bir xillashtiradi; shunda bitta qoida ko'p manbaga ishlaydi.
- ECS'da `event.category`, `event.type`, `event.outcome` cheklangan qiymatlar to'plamidan olinadi; OCSF hodisani `class_uid` li klassga joylaydi.
- Xaritalash yo'qotishlari bor: sabab, vaqt turi va manbaga xos maydonlarni saqlang.
- Kalit maydoni yo'q yozuv guruhlashda ko'rinmaydi.
- Keyingi dars: normallashgan hodisaga aktiv, identity va geo kontekstini qo'shish.
