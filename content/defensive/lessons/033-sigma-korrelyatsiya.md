---
n: 33
slug: sigma-korrelyatsiya
title: "Sigma correlation: event_count, value_count va temporal"
summary: "Bitta hodisa emas, hodisalar to'plamini aniqlash: event_count, value_count, temporal va temporal_ordered. group-by tanlovi, oyna kengligi, aliases va zanjir. SSO spraying izida har tanlov natijani qanday o'zgartirishi laboratoriyada o'lchanadi."
duration: 55
sources:
  - id: sigma-correlation
    note: "Correlation turlari (event_count, value_count, temporal, temporal_ordered, value_sum/avg/percentile), group-by, timespan, condition, aliases, zanjir va backend cheklovlari"
  - id: sigma-spec
    note: "Bazaviy qoidalar: logsource, detection; name va id orqali havola; ko'p hujjatli YAML"
  - id: attack
    note: "T1110.003 Password Spraying va T1621 MFA so'rovlarini takrorlash texnikalari"
quiz:
  - q: "Bitta IP'dan 10+ turli akkauntga noto'g'ri parolni aniqlash uchun qaysi tanlov to'g'ri?"
    options:
      - "event_count, group-by: user"
      - "value_count, group-by: src, field: user"
      - "temporal, group-by: src"
      - "value_count, group-by: user, field: src"
    answer: 1
    explain: "Guruh manba, sanaladigan qiymat akkaunt. group-by user bo'lsa, har akkauntda bir-ikki urinish bor va chegara hech qachon kesilmaydi."
  - q: "Xodim parolini o'n ikki marta xato terdi. Qaysi qoida jim qoladi?"
    options:
      - "`event_count`, group-by `src`, `gte: 10`, chunki xatolar bitta xodimniki"
      - "Ikkalasi ham jim"
      - "Ikkalasi ham alert beradi, chunki 12 > 10"
      - "`value_count`, group-by `src`, field `user`, `gte: 10`"
    answer: 3
    explain: "event_count hodisani sanaydi va 12 >= 10. value_count turli akkauntni sanaydi, u bitta."
  - q: "`value_count` qoidasida chegara 10 akkaunt, oyna 1 daqiqa. Urinishlar har 20-60 soniyada turli akkauntga boryapti. Nima bo'ladi?"
    options:
      - "Oynaga kam qiymat tushadi, chegara kesilmaydi va qoida jim qoladi"
      - "Qoida aniqroq bo'ladi: faqat eng tez hujumlar qoladi, hech biri o'tib ketmaydi"
      - "Har urinish alohida alert beradi, chunki har oynada bittadan akkaunt bo'ladi"
      - "Sigma oynani chegaraga yetguncha o'zi kengaytirib, alertni kechroq beradi"
    answer: 0
    explain: "Oyna chegaraga yetadigan hodisalar sig'adigan kenglikda bo'lishi kerak. Tor oyna false negative beradi."
  - q: "temporal va temporal_ordered farqi nimada?"
    options:
      - "`temporal` bitta manba ichida, `temporal_ordered` esa turli manbalar orasida ishlaydi"
      - "`temporal` bitta qoida yetishini, `temporal_ordered` esa hammasini talab qiladi"
      - "`temporal` da hodisalar istalgan tartibda kelishi mumkin, `temporal_ordered` da ro'yxatdagidek"
      - "`temporal` da `group-by` majburiy, `temporal_ordered` da esa tartib uni almashtiradi"
    answer: 2
    explain: "Tartib talabi \"xatolardan keyin muvaffaqiyat\" kabi holatni \"avval kirib, keyin boshqa joyda xato\" dan ajratadi."
  - q: "Konverter maqsad SIEM'da tartibni tekshira olmaydi. Spetsifikatsiya nima kutadi?"
    options:
      - "Qoidani o'zgarishsiz konvertatsiya qilish, chunki tartib tekshiruvi ixtiyoriy tavsiya"
      - "Cheklov haqida ogohlantirish: tartibsiz moslik yolg'on alert beradi"
      - "`temporal_ordered` ni jimgina `event_count` ga almashtirib, chegarani 2 qilish"
      - "Qoidani ombordan o'chirib, o'rniga ikkita alohida bazaviy qoida yaratish"
    answer: 1
    explain: "Spetsifikatsiya ba'zi cheklovlarni ogohlantirish, ba'zilarini xato sifatida belgilaydi. Tartib tekshirilmasa, foydalanuvchi buni bilishi kerak."
  - q: "`aliases` qachon kerak?"
    options:
      - "Correlation va bazaviy qoidalarga `name` o'rniga qisqaroq taxallus berish kerak bo'lganda"
      - "Bir xil maydon nomi ikki manbada butunlay turli ma'nodagi qiymatni saqlaganda"
      - "Bir xil nomli maydonda IPv4 va IPv6 manzillar aralash holda kelganda"
      - "Bir xil qiymat (masalan IP yoki akkaunt) turli manbalarda turli nomli maydonlarda turganda"
    answer: 3
    explain: "Masalan web logida manba `src`, firewall'da shu IP `dst`. Alias ikkalasini bitta group-by kalitiga bog'laydi."
task:
  title: "Rad etishlardan keyin tasdiqlash"
  prompt: |
    `qoida()` uchta yoki undan ko'p YAML hujjatidan iborat Sigma correlation matnini qaytaradi (`---` bilan ajratilgan). Aniqlanadigan holat: **bitta foydalanuvchida** 10 daqiqada kamida 5 ta `mfa: push-denied`, keyin (30 daqiqa ichida) `mfa: push-approved`.

    Kerak: ikkita bazaviy qoida, bitta `event_count` va tashqi `temporal_ordered`. Tashqi qoidaning oynasi ichki qoida chegarani kesgan paytdan hisoblanadi (bu laboratoriya modeli). Starter faqat rad etishlarni sanaydi va tasdiqlashni talab qilmaydi.
  lang: ts
  starter: |
    function qoida(): string {
      return `
    title: MFA rad etishlar
    correlation:
      type: event_count
      rules: [denied]
      group-by: [user]
      timespan: 10m
      condition:
        gte: 5
    ---
    title: Rad etilgan push
    name: denied
    logsource:
      product: idp
    detection:
      selection:
        mfa: push-denied
      condition: selection
    `; // TODO: tasdiqlash qoidasi va tartibli korrelyatsiya
    }

    const d = soc.day({ scenarios: ["mfa-fatigue"] });
    console.log(soc.detect.run(soc.detect.rule(qoida()), d.events).length);
  solution: |
    function qoida(): string {
      return `
    title: MFA rad etishlardan keyin tasdiqlash
    correlation:
      type: temporal_ordered
      rules: [many_denied, approved]
      group-by: [user]
      timespan: 30m
    ---
    title: Ko'p rad etish
    name: many_denied
    correlation:
      type: event_count
      rules: [denied]
      group-by: [user]
      timespan: 10m
      condition:
        gte: 5
    ---
    title: Rad etilgan push
    name: denied
    logsource:
      product: idp
    detection:
      selection:
        mfa: push-denied
      condition: selection
    ---
    title: Tasdiqlangan push
    name: approved
    logsource:
      product: idp
    detection:
      selection:
        mfa: push-approved
      condition: selection
    `;
    }

    const d = soc.day({ scenarios: ["mfa-fatigue"] });
    console.log(soc.detect.run(soc.detect.rule(qoida()), d.events).length);
  solutionNotes: |
    - Ichki `event_count` "ko'p rad etish" holatini bitta hodisaga aylantiradi, tashqi qoida uni tasdiqlash bilan bog'laydi.
    - `temporal_ordered` avval tasdiqlab, keyin rad etgan holatni alert qilmaydi.
    - Har qoidada `group-by: [user]`: bir odamning rad etishi va boshqasining tasdig'i birlashmaydi.
    - Tasdiqlashsiz rad etishlar ham signal (parol sizgan bo'lishi mumkin): kutubxonadagi alohida qoida uni qoldiradi.
  checklist:
    - "5 ta rad etish va keyin tasdiqlash alert beradi"
    - "4 ta rad etish alert bermaydi"
    - "tasdiqlashsiz rad etishlar bu qoidada alert emas"
    - "boshqa foydalanuvchining tasdig'i hisobga olinmaydi"
---

## Muammo

Avtopark MChJ SSO'siga tunda 60 ta noto'g'ri parol urinishi keldi. Har akkauntga ikki-uch martadan. Akkaunt bloklash siyosati ishlamadi, "bitta foydalanuvchida 5 xato" qoidasi ham jim. Har alohida hodisa oddiy: odam parolini xato terishi kuniga o'nlab marta bo'ladi. Signal hodisalar orasidagi bog'lanishda: bitta manba, ko'p akkaunt, qisqa vaqt, keyin esa muvaffaqiyatli kirish.

Bitta Sigma qoidasi bitta yozuvni baholaydi. Bog'lanishni aniqlash uchun correlation qoidasi kerak.

## Asosiy g'oya

### To'rt asosiy tur

Sigma correlation spetsifikatsiyasi v2.1.0 (2025-08-02) alohida YAML hujjati. U bazaviy qoidalarni `name` yoki `id` bilan chaqiradi.

| type | Savol | Kerakli maydonlar |
|---|---|---|
| `event_count` | Guruhda oyna ichida nechta mos hodisa | `group-by`, `timespan`, `condition` |
| `value_count` | Guruhda nechta **turli** qiymat | yuqoridagilar va `condition.field` |
| `temporal` | Sanab o'tilgan qoidalarning hammasi oyna ichida kuzatildimi | `rules`, `group-by`, `timespan` |
| `temporal_ordered` | Shuning o'zi, lekin ro'yxatdagi tartibda | `rules`, `group-by`, `timespan` |

v2.1.0 yana `value_sum`, `value_avg` va `value_percentile` turlarini qo'shgan (masalan yuborilgan baytlar yig'indisi). Laboratoriya faqat to'rtta asosiy turni bajaradi.

`condition` `gt`, `gte`, `lt`, `lte`, `eq`, `neq` operatorlarini biladi; `gt` va `lte` birga oraliq beradi. Laboratoriyada yakka `lt`/`lte` va `neq` yo'q: oqimda "kam bo'ldi" degan xulosa uchun oyna yopilishini kutish kerak. `timespan` son va birlikdan: `90s`, `10m`, `2h`, `1d`.

### group-by - qoidaning yuragi

`group-by` qaysi hodisalar bir oilaga tegishli ekanini belgilaydi. Bir xil bazaviy qoida manba bo'yicha guruhlansa spraying, akkaunt bo'yicha guruhlansa parol tanlashni ko'rsatadi:

| Hujum shakli | group-by | Sanaladigan |
|---|---|---|
| Bitta akkauntga ko'p parol (`T1110.001`) | `user` | hodisa soni |
| Ko'p akkauntga bir necha parol (`T1110.003`) | manba IP | turli akkaunt soni |
| Bitta akkauntga ko'p manbadan urinish | `user` | turli IP soni |

Guruh maydoni yo'q hodisa laboratoriyada korrelyatsiyaga kirmaydi. Real konverterda ham bo'sh maydon xulqini tekshiring.

```yaml
title: SSO password spraying
correlation:
  type: value_count
  rules: [sso_bad_password]
  group-by: [src]
  timespan: 1h
  condition:
    field: user
    gte: 10
---
title: Xato parol
name: sso_bad_password
logsource:
  product: idp
detection:
  selection:
    result: failure
    reason: bad-password
  condition: selection
```

Spetsifikatsiyaga ko'ra korrelyatsiyada faqat eng tashqi qoida `level`, `status` kabi metadata oladi, ichkilari qurilish bloki.

## Chuqurroq: zanjir, aliases va oyna

### Chegarani qayerdan olish

`condition` dagi son standartdan kelmaydi. Uni uch manbadan yig'ing. Birinchisi oddiy kunlar: bir manbadan bir soatda nechta turli akkaunt xato parol bilan uriniadi, eng yuqori qiymat qancha va u qaysi manba (ofis NAT, VPN chiqishi, mobil operator). Ikkinchisi aniqlamoqchi bo'lgan xatti-harakat: akkaunt bloklash siyosati tufayli hujumchi har akkauntga oz urinish qiladi, demak sanoq birligi urinish emas, akkaunt. Uchinchisi sinov: chegaradan bitta kam namunada jim, chegaraning o'zida alert.

Chegarani pastga tushirsangiz, erta va ko'proq ushlaysiz, lekin umumiy NAT ortidagi oddiy xatolar ham alert beradi. Ko'tarsangiz, kichik akkaunt ro'yxati bilan urinish ko'rinmay qoladi. Avtopark MChJ kabi bir necha o'n xodimli kompaniyada "10 akkaunt" xodimlarning katta qismi degani; o'n ming xodimli tashkilotda esa bu juda kichik son. Shuning uchun boshqa tashkilotdan ko'chirilgan son deyarli har doim noto'g'ri.

### Zanjir

Correlation boshqa correlation'ga tayanishi mumkin. Spetsifikatsiyadagi misol: avval "10 ta muvaffaqiyatsiz kirish" (`event_count`, Windows `4625`), keyin "shu foydalanuvchining muvaffaqiyatli kirishi" (`4624`) - `temporal_ordered` bilan. Ichki qoida guruhlagan maydon tashqi qoidaga o'tmaydi: tashqi qoida o'z `group-by` ini ishlatadi.

```mermaid
flowchart LR
  A["sso_bad_password"] --> B["sso_spray: value_count, group-by src"]
  C["sso_success"] --> D["temporal_ordered, group-by src"]
  B --> D
  D --> E["Alert: spraying manbasidan kirish"]
```

### temporal yoki temporal_ordered

Tartib talabi ma'noni o'zgartiradi. "Xatolardan keyin muvaffaqiyat" da tartib shart: muvaffaqiyat oldin bo'lsa, u parol tanlash natijasi emas. "Bitta hostda foydalanuvchi ro'yxatini ko'rish, tarmoq sozlamasini ko'rish va domen guruhini so'rash" kabi razvedka buyruqlarida esa tartib ahamiyatsiz, shuning uchun `temporal` mos: tartibni talab qilish faqat o'tkazib yuborishga olib keladi. Spetsifikatsiya `temporal_ordered` ni xuddi shu `temporal` ga tartib talabi qo'shilgan holat deb ta'riflaydi.

Tartibli zanjirda oyna nimadan boshlab o'lchanishini ham biling. Laboratoriyada ichki `event_count` natijasi chegara kesilgan paytni oladi, tashqi qoidaning `timespan` i shu paytdan hisoblanadi. Boshqa vosita birinchi yoki oxirgi ichki hodisani olishi mumkin. Mashqdagi ssenariyda tasdiqlash chegaradan o'n daqiqadan ko'proq keyin keladi, ya'ni 10 daqiqalik tashqi oyna uni o'tkazib yuborgan bo'lardi.

### aliases

Qiymat bir xil, maydon nomi boshqa bo'lganda `aliases` kerak. Masalan web server xatosi va tarmoq ulanishi: birinchisida tashqi IP manba maydonida, ikkinchisida manzil maydonida. Alias ularni bitta `group-by` kalitiga bog'laydi:

```yaml
correlation:
  type: temporal
  rules: [web_error, fw_conn]
  group-by: [peer]
  timespan: 5m
  aliases:
    peer:
      web_error: src
      fw_conn: dst
```

### Oyna va vaqt

Spetsifikatsiya oyna statik chegaralarga bog'lanmasligini istaydi. Konverter faqat qat'iy bir soatlik bo'laklarni qo'llasa, ikki bo'lak orasiga bo'lingan hodisalar o'tib ketadi: bu false negative, va backend bu haqda ogohlantirishi kerak. 27-darsdagi tumbling va sliding oyna farqi aynan shu yerda ko'rinadi.

Vaqt tartibi manbalar soatiga bog'liq. Ikki xil manbadan `temporal_ordered` yozsangiz, soat og'ishi bir necha soniya bo'lsa ham tartibni teskari ko'rsatishi mumkin (10-dars). Bunday holatda `temporal` va keyin tahlilchi tartibni tekshirishi xavfsizroq.

Laboratoriyada yana bir model qarori bor: alert ochilgach, shu guruhdagi keyingi mos hodisalar oyna ichida davom etsa, yangi alert ochilmaydi, unga qo'shiladi. Real tizimda takrorlanishni bostirish alohida sozlanadi (37-dars).

## Misol: spraying'ni topish

> **Ta'lim maqsadida.** Password spraying va MFA push bosimi bu yerda faqat sintetik IdP loglari. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Login loglarini esa faqat berilgan vakolat doirasida kuzating. Batafsil: 2-dars.

### To'rt xil tanlov

Bir xil `bad-password` qoidasi, to'rt xil korrelyatsiya, oyna bir soat:

```soc run
const day = soc.day({ scenarios: ["password-spray"] });
const fail = `title: Xato parol
name: bad_pw
logsource:
  product: idp
detection:
  selection:
    result: failure
    reason: bad-password
  condition: selection`;
const tanlov = [
  ["event_count", "user", "gte: 10"],
  ["value_count", "user", "field: src\n    gte: 3"],
  ["event_count", "src", "gte: 10"],
  ["value_count", "src", "field: user\n    gte: 10"],
];
for (const [type, by, cond] of tanlov) {
  const r = soc.detect.rule(`title: k\ncorrelation:\n  type: ${type}\n  rules: [bad_pw]\n  group-by: [${by}]\n  timespan: 1h\n  condition:\n    ${cond}\n---\n${fail}`);
  const a = soc.detect.run(r, day.events);
  console.log(`${type.padEnd(12)} group-by ${by.padEnd(4)}: ${a.length} alert ${a.map((x) => Object.values(x.group)[0]).join(", ")}`);
}
```

```text
event_count  group-by user: 0 alert 
value_count  group-by user: 0 alert 
event_count  group-by src : 3 alert 203.0.113.12, 203.0.113.11, 203.0.113.13
value_count  group-by src : 3 alert 203.0.113.12, 203.0.113.11, 203.0.113.13
```

Akkaunt bo'yicha guruhlash hech narsa ko'rmadi: hujum ataylab har akkauntga oz urinish qiladi. Manba bo'yicha ikki variant bu ssenariyda bir xil natija berdi. Farq qonuniy holatda ko'rinadi: parolini o'n marta xato tergan bitta xodim `event_count` ni yoqadi, `value_count` ni yoqmaydi. Shu uchun akkauntlar xilma-xilligini sanaydigan variant tanlanadi.

Uch manbaning har biri alohida alert. Agar hujum har manbadan chegaradan kam akkauntga urinsa, qoida ko'rmaydi. Himoyachi uchun yechim: manbaga emas, boshqa umumiy belgiga (masalan noma'lum qurilma yoki bir xil xato sababi) guruhlaydigan ikkinchi qoida qo'shish va umumiy muvaffaqiyatsiz kirish sonining baseline'ini kuzatish (29-dars).

### Oyna kengligi

```soc run
const day = soc.day({ scenarios: ["password-spray"] });
for (const oyna of ["1m", "5m", "15m", "1h"]) {
  const r = soc.detect.rule(`title: s
correlation:
  type: value_count
  rules: [bad_pw]
  group-by: [src]
  timespan: ${oyna}
  condition:
    field: user
    gte: 10
---
title: Xato
name: bad_pw
logsource:
  product: idp
detection:
  s:
    result: failure
    reason: bad-password
  condition: s`);
  console.log(`oyna ${oyna.padEnd(3)}: ${soc.detect.run(r, day.events).length} alert`);
}
```

```text
oyna 1m : 0 alert
oyna 5m : 0 alert
oyna 15m: 4 alert
oyna 1h : 3 alert
```

Tor oynaga o'nta turli akkaunt sig'maydi va qoida butunlay jim. Kengroq oyna ko'proq ushlaydi, lekin ko'proq qonuniy urinishni ham to'playdi. 15 daqiqada alert soni bir soatlikdan ko'p, chunki `203.0.113.12` va `203.0.113.11` manbalari hujum orasidagi tanaffus sababli ikki martadan alert berdi, `203.0.113.13` esa bu oynada umuman ushlanmadi. Alert soni aniqlash sifatining o'lchovi emas.

### Zanjir: spraying'dan keyin kirish

Kutubxonada ikki qoida bor: spraying va spraying bo'lgan manbadan muvaffaqiyatli kirish.

```soc run
const day = soc.day({ scenarios: ["password-spray"] });
const alerts = soc.detect.run([soc.detect.get("password spraying"), soc.detect.get("spraying bo'lgan")], day.events);
for (const a of alerts) console.log(`${a.time.slice(11, 19)} ${a.level.padEnd(8)} ${Object.values(a.group)[0]} ${a.rule}`);
```

```text
00:10:18 high     203.0.113.12 SSO: password spraying
00:15:18 high     203.0.113.11 SSO: password spraying
01:09:35 high     203.0.113.13 SSO: password spraying
01:52:08 critical 203.0.113.11 SSO: spraying bo'lgan IP'dan muvaffaqiyatli kirish
```

Uchta `high` alert "kimdir urinyapti" deydi, `critical` alert "urinish natija berdi" deydi. Navbatda ikkinchisi birinchi ko'riladi: akkaunt sessiyalarini bekor qilish va parolni almashtirish (89-dars). Spraying alertlarini o'chirib yubormang: muvaffaqiyat hali bo'lmagan paytda ular yagona ogohlantirish.

### Alertdan keyingi savollar

Correlation alerti oddiy alertdan boyroq: u guruh kaliti va unga kirgan hamma hodisani beradi. Tahlilchi shundan boshlaydi. Manba IP tashkilotnikimi yoki begona? Ro'yxatdagi akkauntlar orasida servis yoki admin akkaunt bormi? Shu manbadan boshqa ilovalarga ham urinish bo'lganmi? Muvaffaqiyatli kirish bo'lsa, undan keyin nima qilingan: pochta qoidasi, yangi MFA qurilmasi, fayl yuklash? Qoida matniga shu savollar uchun kerakli maydonlarni `fields` ro'yxatida yozib qo'yish javob vaqtini qisqartiradi.

### Mashq: MFA bosimi

`T1621` - foydalanuvchiga ketma-ket push so'rovlari yuborib, bitta tasdiqlanishini kutish.

```soc run
function qoida(): string {
  return `
title: MFA rad etishlar
correlation:
  type: event_count
  rules: [denied]
  group-by: [user]
  timespan: 10m
  condition:
    gte: 5
---
title: Rad etilgan push
name: denied
logsource:
  product: idp
detection:
  selection:
    mfa: push-denied
  condition: selection
`; // TODO: tasdiqlash qoidasi va tartibli korrelyatsiya
}

const d = soc.day({ scenarios: ["mfa-fatigue"] });
console.log(soc.detect.run(soc.detect.rule(qoida()), d.events).length);
```

```soc test
const t = soc.time.parse("2026-03-03T23:00:00Z");
const push = (dt: number, mfa: string, user = "b.aliyev") => soc.make.idp(t + dt, user, "203.0.113.55", "pochta", mfa === "push-approved" ? "success" : "failure", { mfa });
const soni = (events: ReturnType<typeof push>[]) => soc.detect.test(soc.detect.rule(qoida()), [{ name: "n", kind: "positive", events }]).results[0].alerts;
const rad = (n: number) => Array.from({ length: n }, (_, i) => push(i * 40, "push-denied"));
check("besh rad etish va tasdiqlash alert", () => soni([...rad(5), push(300, "push-approved")]) === 1);
check("to'rt rad etish yetarli emas", () => soni([...rad(4), push(300, "push-approved")]) === 0);
check("tasdiqlashsiz rad etishlar bu qoidada alert emas", () => soni(rad(8)) === 0);
check("avval tasdiqlash, keyin rad etish alert emas", () => soni([push(-60, "push-approved"), ...rad(6)]) === 0);
check("boshqa foydalanuvchining tasdig'i hisobga olinmaydi", () => soni([...rad(5), push(300, "push-approved", "d.rahimov")]) === 0);
check("ssenariyda bitta alert", () => {
  const d = soc.day({ scenarios: ["mfa-fatigue"] });
  return soc.detect.run(soc.detect.rule(qoida()), d.events).length === 1;
});
```

## Qachon qo'llamaslik kerak

- **Bitta hodisa yetarli bo'lsa.** Honeytoken akkauntga urinish yoki log tozalash hodisasi uchun chegara kutish aniqlashni kechiktiradi (40-dars).
- **Maydonlar ishonchsiz bo'lsa.** `group-by` kaliti NAT, proxy yoki umumiy akkaunt bo'lsa, begona hodisalar birlashadi. Ofis NAT manzili bo'yicha spraying qoidasi butun ofisni ko'rsatishi mumkin.
- **Backend qo'llamasa.** Konverter korrelyatsiyani bajara olmasa, yarim qoida yozmang: SIEM tilida yozib, sababini hujjatlang.
- **Uzun oyna va katta guruh.** Kunlik oyna va million guruh xotira hamda narxni oshiradi; bunday hisob rejalashtirilgan so'rovga mosroq.
- **Sekin hujumga oyna bilan javob berishga urinmang.** Kunlarga cho'zilgan faoliyat uchun baseline va hunting (78-81 darslar) kerak.

## Amalda nima qilish kerak

- Har correlation qoidasi uchun savolni bir gapda yozing: "kimning, necha, qancha vaqtda". `group-by`, `field` va `timespan` shu gapdan chiqadi.
- Chegarani o'z loglaringizdagi normal taqsimot bilan solishtiring, lab qiymatlarini ko'chirmang.
- Sinovda chegaradan bitta kam, aynan chegara va oynadan kengroq namunalar bo'lsin (35-dars).
- Konvertatsiya natijasida oyna sliding yoki qat'iy ekanini tekshiring.
- Alert yonida guruh kaliti va kirgan akkauntni ko'rsating, tahlilchi qo'lda qidirmasin.

## Xulosa

- Correlation hodisalar orasidagi bog'lanishni aniqlaydi: soni, turli qiymatlar, birga yoki tartibda kelishi.
- `group-by` va `field` qaysi hujum shaklini ko'rishingizni belgilaydi.
- Tor oyna false negative, keng oyna va keng guruh false positive beradi.
- Zanjir past darajali signalni muhim alertga aylantiradi.
- Konverter cheklovi va soat og'ishi qoidaning ma'nosini o'zgartirishi mumkin, shuni sinang.
