---
n: 37
slug: threshold-va-guruhlash
title: "Threshold, suppression va alertlarni guruhlash"
summary: "Bitta faoliyat o'nlab alert bermasligi uchun uch vosita: chegara (threshold), takrorni bostirish (suppression, cooldown) va alertlarni incidentga guruhlash. Laboratoriyada chegara birinchi alert vaqtiga qanday ta'sir qilishi, keng bostirish kaliti ikkinchi hujum manbasini qanday yashirishi va guruhlash kaliti bitta hodisani qanday bo'laklarga ajratishi o'lchanadi."
duration: 55
sources:
  - id: alertmanager
    note: "Grouping, inhibition va silence tushunchalari; group_wait (30s), group_interval (5m) va repeat_interval (4h) default qiymatlari (configuration hujjati)"
  - id: elastic-suppression
    note: "Suppress by maydonlari, per rule execution va per time period, yetishmayotgan maydon tanlovlari, bostirilgan alertni yopish oynani qayta boshlashi"
  - id: sigma-correlation
    note: "event_count, group-by va timespan; konverter vaqt oynasini statik chegaralar bo'yicha bo'lsa false negative bo'lishi haqida ogohlantirish"
quiz:
  - q: "Threshold va suppression farqi nimada?"
    options:
      - "Farqi yo'q, chunki ikkalasi ham faqat navbatdagi alert sonini kamaytiradi"
      - "Threshold signaldan oldingi shart, suppression chiqqan signal takrorini to'xtatadi"
      - "Suppression qoida mantig'ini o'zgartiradi, threshold esa faqat bildirishnomani"
      - "Threshold hodisalarni o'chiradi, suppression esa ularni arxivga ko'chiradi"
    answer: 1
    explain: "Threshold qancha hodisadan keyin signal paydo bo'lishini belgilaydi. Suppression signal paydo bo'lgandan keyin ishlaydi: birinchisi yuboriladi, keyingilari sanaladi."
  - q: "Laboratoriyada bostirish kaliti faqat qoida nomi, oyna 3600 s bo'lganda uch zararli manbadan bittasigina ko'rindi. Nega?"
    options:
      - "Qoidaning o'zi boshqa ikki manbadan kelgan hodisalarni topa olmadi"
      - "Ikki manbaning loglari kechikib kelgani uchun oynadan tashqarida qoldi"
      - "Bir soatlik oyna juda qisqa bo'lib, qolgan manbalar unga sig'madi"
      - "Kalitda manba yo'q, boshqa manbadan kelgani takror sanaldi"
    answer: 3
    explain: "Bostirish kaliti 'bir xil alert' nimani anglatishini belgilaydi. Kalitga kirmagan maydon farqi yo'qoladi."
  - q: "Chegara 1 dan 10 ga ko'tarilganda zararli alertlar soni o'zgarmadi (3). Savdo qayerda?"
    options:
      - "Shovqin kamayadi, lekin birinchi zararli alert hujum boshidan ancha kechroq chiqadi"
      - "Savdo yo'q, chunki yolg'on alert kamayib, zararlilari to'liq saqlandi"
      - "Yolg'on alertlar soni ko'payib, tahlilchi yuklamasi oshib ketadi"
      - "Recall tushib, uch zararli manbadan bittasi ko'rinmay qoladi"
    answer: 0
    explain: "Chegara shovqinni kamaytiradi, lekin aniqlash kechikadi. Kechikish davomida hujum davom etadi va muvaffaqiyatga erishishi mumkin."
  - q: "Lateral movement va ransomware izida `host` bo'yicha guruhlash 5 guruh, `user` bo'yicha 2 guruh berdi. Qaysi xulosa to'g'ri?"
    options:
      - "`user` doim to'g'ri kalit, chunki u kamroq guruh va to'liqroq manzara beradi"
      - "`host` doim to'g'ri kalit, chunki zararli jarayon mashinada ishlaydi"
      - "Bitta maydon butun voqeani bog'lamadi, guruhlarni tahlilchi birlashtiradi"
      - "Ikki natija farq qilgani uchun alertlarning bir qismi xato deb hisoblanishi kerak"
    answer: 2
    explain: "Akkaunt va jarayon konteksti almashadi (a.karimov, keyin SYSTEM), hostlar esa ko'p. Avtomatik guruh boshlang'ich taxmin, incident chegarasi tahlil natijasi."
  - q: "Alertmanager'da butun klaster yetib bo'lmaydigan bo'lsa, shu klasterning boshqa alertlarini ovozsiz qilish qaysi mexanizm?"
    options:
      - "Grouping: klaster nomi bo'yicha bitta xabarga yig'ish"
      - "Inhibition: boshqa alert faolligida bostirish"
      - "Silence, ya'ni vaqtga bog'langan qo'lda ovozsizlantirish"
      - "repeat_interval, ya'ni takror xabar oralig'ini uzaytirish"
    answer: 1
    explain: "Inhibition boshqa alert faol bo'lganda bildirishnomani bostiradi. Silence vaqtga bog'langan qo'lda ovozsizlantirish, grouping esa o'xshash alertlarni bitta xabarga yig'ish."
  - q: "Elastic'da bostirish oynasi ochiq paytda tahlilchi alertni yopdi. Default holatda keyingi mos hodisa nima qiladi?"
    options:
      - "Hodisa yopilgan alertga qo'shilib, uni qayta ochadi"
      - "Oyna tugaguncha hech qanday alert yaratilmaydi"
      - "Faqat yopilgan alertdagi bostirilganlar hisoblagichi oshadi"
      - "Yangi bostirish oynasi boshlanib, yangi alert ochiladi"
    answer: 3
    explain: "Hujjatga ko'ra yopish default holatda bostirishni qayta boshlaydi. Shuning uchun alertni erta yopish navbatni yana to'ldirishi mumkin."
task:
  title: "Bostirish funksiyasi"
  prompt: |
    `bostir(alerts, window)` funksiyasini tuzating. Har alert `{ t, rule, src }`. Bir xil **qoida va manba** uchun birinchi yuborilgan alertdan boshlab `window` soniya ichida (chegara ham kiradi) kelganlari yuborilmaydi, soni birinchisining `suppressed` maydoniga yoziladi. Oyna tugagach keyingi alert yana yuboriladi va yangi oyna undan boshlanadi.

    Starterda ikki xato bor: kalitda manba yo'q va oyna har bostirilgan alertdan keyin suriladi, ya'ni davomiy hujumda bitta alert qoladi.
  lang: ts
  starter: |
    type A = { t: number; rule: string; src: string };
    function bostir(alerts: A[], window: number) {
      const sent: (A & { suppressed: number })[] = [];
      const oxirgi = new Map<string, { t: number; a: A & { suppressed: number } }>();
      for (const a of [...alerts].sort((x, y) => x.t - y.t)) {
        const k = a.rule; // TODO: kalit va oynaning boshlanishini tekshiring
        const prev = oxirgi.get(k);
        if (prev && a.t - prev.t <= window) {
          prev.a.suppressed++;
          prev.t = a.t;
        } else {
          const x = { ...a, suppressed: 0 };
          sent.push(x);
          oxirgi.set(k, { t: a.t, a: x });
        }
      }
      return sent;
    }

    const test: A[] = [0, 40, 80, 120].map((t) => ({ t, rule: "r", src: "203.0.113.11" }));
    console.log(bostir(test, 60).map((a) => `${a.t}:${a.suppressed}`).join(" "));
  solution: |
    type A = { t: number; rule: string; src: string };
    function bostir(alerts: A[], window: number) {
      const sent: (A & { suppressed: number })[] = [];
      const ochiq = new Map<string, A & { suppressed: number }>();
      for (const a of [...alerts].sort((x, y) => x.t - y.t)) {
        const k = `${a.rule}|${a.src}`;
        const prev = ochiq.get(k);
        if (prev && a.t - prev.t <= window) prev.suppressed++;
        else {
          const x = { ...a, suppressed: 0 };
          sent.push(x);
          ochiq.set(k, x);
        }
      }
      return sent;
    }

    const test: A[] = [0, 40, 80, 120].map((t) => ({ t, rule: "r", src: "203.0.113.11" }));
    console.log(bostir(test, 60).map((a) => `${a.t}:${a.suppressed}`).join(" "));
  solutionNotes: |
    - Kalitda qoida ham, manba ham bor: boshqa manba yangi alert.
    - Oyna birinchi yuborilgan alertdan hisoblanadi, shuning uchun davomiy faoliyat vaqti-vaqti bilan qayta ko'rinadi.
    - Yuborilganlar va bostirilganlar yig'indisi kirish soniga teng bo'lishi kerak: hech narsa jim yo'qolmaydi.
  checklist:
    - "kalitda qoida va manba bor"
    - "oyna birinchi yuborilgan alertdan boshlanadi"
    - "oyna chegarasidagi alert bostiriladi"
    - "bostirilganlar soni saqlanadi"
---

## Muammo

Soat 03:12 da navbatchining telefoni 62 marta titradi. Hammasi bir xil qoida: "noto'g'ri parol". Birinchi o'n xabarni o'qiydi, qolganini "hammasini o'qilgan deb belgilash" bilan yopadi. 62 xabar ichida uchta manba bor edi va uchtasi ham turli akkauntlarga urinayotgan edi.

Teskari holat ham bo'ladi. Jamoa shovqindan qutulish uchun "bitta qoida soatiga bitta alert" deb sozlaydi. Endi birinchi manba alert berdi, ikkinchisi va uchinchisi "takror" deb bostirildi. Hisobotda alertlar soni chiroyli, ko'rilmagan manbalar esa hisobotga kirmaydi.

Uchinchi holat: ransomware kechasi besh hostda iz qoldiradi va navbatga sakkiz alert tushadi. Ularni alohida ko'rgan uch kishi uch xil xulosa chiqaradi. Hech biri butun rasmni ko'rmaydi.

Uch holat uch xil vosita talab qiladi: chegara, bostirish va guruhlash. Ularni aralashtirish xatoning asosiy manbasi.

## Asosiy g'oya

| Vosita | Qaysi savol | Qachon ishlaydi | Nima yo'qolishi mumkin |
|---|---|---|---|
| Threshold (chegara) | Nechta hodisadan keyin signal? | Alert paydo bo'lishidan oldin | chegaradan past faoliyat |
| Suppression (bostirish) | Shu signalni yana yuboraymi? | Alert paydo bo'lgandan keyin | kalitga kirmagan farq |
| Grouping (guruhlash) | Qaysi alertlar bitta voqea? | Navbatga yoki incidentga yig'ishda | noto'g'ri birlashtirilgan yoki ajratilgan voqea |

**Chegara** qoidaning mantig'i. Sigma correlation'da bu `event_count` yoki `value_count` va `condition` ichidagi `gte` (33-dars). **Bostirish** bildirishnoma siyosati: hodisalar o'chmaydi, faqat yangi alert yaratilmaydi yoki yuborilmaydi. **Guruhlash** esa bir nechta alertni tahlilchi ko'radigan bitta birlikka keltiradi.

Cooldown ham bostirishning bir turi: alert chiqqandan keyin ma'lum vaqt shu kalit uchun jim turiladi.

### Uchta real vositaning tili

Prometheus **Alertmanager** hujjati uchta alohida tushuncha beradi. Grouping o'xshash alertlarni bitta bildirishnomaga yig'adi (masalan klaster va alert nomi bo'yicha). Inhibition boshqa alert faol bo'lsa bostiradi: butun klaster yetib bo'lmasa, ichidagi yuzlab alertni yubormaydi. Silence matcher'lar bo'yicha, vaqtga bog'langan qo'lda ovozsizlantirish. Vaqt sozlamalari: `group_wait` (birinchi xabardan oldin yig'ish, default 30 soniya), `group_interval` (mavjud guruhga keyingi xabar, default 5 daqiqa), `repeat_interval` (o'zgarish bo'lmasa takror, default 4 soat). Alertmanager xavfsizlik vositasi emas, operatsion monitoring vositasi, lekin modellari SOC uchun ham tushunarli.

**Elastic Security** da bostirish qoida sozlamasi: `Suppress alerts by` maydonlari beriladi, chastota esa har ijroda yoki vaqt oynasi bo'yicha. Oyna birinchi mos hodisadan boshlanadi. Bostirish maydoni hodisada bo'lmasa, nima qilish alohida tanlanadi: ularni `null` sifatida birga guruhlash yoki bostirmaslik. Bu tanlov muhim: maydoni yo'q yuzlab hodisa bitta guruhga tushib, birgina alert bo'lib qolishi mumkin. Hujjat yana bir nozik joyni aytadi: oyna ochiqligida alert yopilsa, default holatda bostirish qayta boshlanadi.

## Chuqurroq: kalit, oyna va ikki turdagi oyna

Bostirish va guruhlashning butun ma'nosi **kalit**da. Kalit - "bir xil" degan so'zning ta'rifi.

- Juda tor kalit (masalan har akkaunt alohida) takrorni deyarli kamaytirmaydi.
- Juda keng kalit (masalan faqat qoida) boshqa hujumchi, boshqa host yoki boshqa akkaunt haqidagi alertni "takror" deb yo'qotadi.

Oyna haqida ham ikki yondashuv bor. **Birinchi hodisadan boshlanadigan oyna** tugagach, davom etayotgan faoliyat yana bir alert beradi: hujum davom etayotganini eslatadi. **Surilib boradigan oyna** har yangi hodisada qayta boshlanadi: to'xtamagan faoliyat bitta alert bo'lib qoladi va u bir hafta oldin yopilgan bo'lishi mumkin. Vositangiz qaysi birini qilishini bilib oling.

Laboratoriyada ikkalasi ham bor, buni ajrating. Correlation qoidasi alert ochilgach, shu guruhdagi keyingi mos hodisalar `timespan` ichida davom etsa, yangisini ochmay shunga qo'shadi (surilib boradi). `soc.detect.suppress` esa birinchi yuborilgan alertdan oyna hisoblaydi va kalitga har doim qoida nomi kiradi. Real vositalar bu ikkisini o'zicha qiladi.

Sigma correlation spetsifikatsiyasi yana bir ogohlantirish beradi: ba'zi tizimlar vaqt oynasini statik chegaralar bo'yicha kesadi. Unda bir soatlik oynaning ikki tomoniga bo'linib qolgan hodisalar chegaraga yetmaydi va hujum ko'rinmaydi. Sinovga aynan oyna chegarasidagi namunani qo'shing (35-dars).

## Misol: chegara, bostirish va guruhlash

> **Ta'lim maqsadida.** Password spraying va ransomware izlari bu yerda faqat sintetik loglar. Bunday amallarni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) va 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Chegara nimani kechiktiradi

```soc run
const day = soc.day({ scenarios: ["password-spray"] });
const xato = `title: Xato parol
name: xato
logsource:
  product: idp
detection:
  s:
    result: failure
    reason: bad-password
  condition: s`;
const boshi = Math.min(...day.events.filter((e) => day.malicious(e)).map((e) => e.t));
for (const gte of [1, 5, 10, 20]) {
  const r = soc.detect.rule(`title: k
correlation:
  type: event_count
  rules: [xato]
  group-by: [src]
  timespan: 1h
  condition:
    gte: ${gte}
---
${xato}`);
  const a = soc.detect.run(r, day.events);
  const yomon = a.filter((x) => x.events.some((e) => day.malicious(e)));
  const kech = yomon.length ? Math.round(yomon[0].t - boshi) + " s" : "-";
  console.log(`gte ${String(gte).padStart(2)} | alert ${String(a.length).padStart(2)} | zararli ${yomon.length} | birinchi zararli alert hujum boshidan ${kech}`);
}
```
```text
gte  1 | alert  5 | zararli 3 | birinchi zararli alert hujum boshidan 0 s
gte  5 | alert  3 | zararli 3 | birinchi zararli alert hujum boshidan 377 s
gte 10 | alert  3 | zararli 3 | birinchi zararli alert hujum boshidan 596 s
gte 20 | alert  0 | zararli 0 | birinchi zararli alert hujum boshidan -
```

34-darsda chegarani precision va recall bilan o'lchagan edik. Bu yerda uchinchi o'lchov: **vaqt**. `gte 5` va `gte 10` zararli manbalar soni bo'yicha bir xil natija beradi va ikkalasida yolg'on alert yo'q, lekin birinchisi 377 soniyada, ikkinchisi 596 soniyada xabar beradi. `gte 20` esa butunlay ko'r. Chegarani tanlashda uchta son yozing: kunlik FP, topilgan manbalar va birinchi alert kechikishi.

`gte 1` da ham 62 ta emas, 5 ta alert: model ochiq alertga davomiy hodisalarni qo'shyapti.

### Bostirish kaliti va oyna

Endi chegarasiz qoida (har xato parol alohida alert) ustida bostirishni sinaymiz.

```soc run
const day = soc.day({ scenarios: ["password-spray"] });
const r = soc.detect.rule(`title: Bitta xato parol
logsource:
  product: idp
detection:
  s:
    result: failure
    reason: bad-password
  condition: s`);
const alerts = soc.detect.run(r, day.events);
const yomonSrc = new Set(alerts.filter((a) => day.malicious(a.events[0])).map((a) => a.events[0].src));
console.log(`bostirishsiz: ${alerts.length} alert, zararli manba ${yomonSrc.size}`);
for (const by of [["src"], []]) {
  for (const window of [60, 3600]) {
    const s = soc.detect.suppress(alerts, { by, window });
    const korindi = new Set(s.sent.map((a) => a.events[0].src).filter((x) => yomonSrc.has(x)));
    console.log(`kalit ${by.length ? "qoida+src" : "faqat qoida"}, oyna ${String(window).padStart(4)} s: ${String(s.sent.length).padStart(2)} yuborildi, ${String(s.dropped).padStart(2)} bostirildi, ko'ringan zararli manba ${korindi.size}`);
  }
}
```
```text
bostirishsiz: 62 alert, zararli manba 3
kalit qoida+src, oyna   60 s: 41 yuborildi, 21 bostirildi, ko'ringan zararli manba 3
kalit qoida+src, oyna 3600 s:  8 yuborildi, 54 bostirildi, ko'ringan zararli manba 3
kalit faqat qoida, oyna   60 s: 27 yuborildi, 35 bostirildi, ko'ringan zararli manba 3
kalit faqat qoida, oyna 3600 s:  4 yuborildi, 58 bostirildi, ko'ringan zararli manba 1
```

Oxirgi qator darsning asosiy natijasi. Navbat 62 tadan 4 taga tushdi va bu ajoyib ko'rinadi, lekin uch hujum manbasidan ikkitasi endi ko'rinmaydi. Tahlilchi bitta IP'ni bloklaydi, qolgan ikkitasi ishlashda davom etadi. `qoida+src` kalitida uchala manba saqlanadi. Har sozlashda yuborilganlar soni bilan birga **yo'qolgan noyob manba va akkauntlar sonini** sanang.

Yana bir e'tibor: bostirish shovqinli qoidani foydali qilmaydi. 8 ta alert hali ham "noto'g'ri parol" deydi. Aslida bu yerda 33-darsdagi correlation qoidasi kerak.

### Alertlardan guruhga

```soc run
const day = soc.day({ scenarios: ["lateral-ransomware"] });
const alerts = soc.detect.run(soc.detect.library(), day.events);
console.log(`${alerts.length} alert`);
for (const by of [["host"], ["user"]]) {
  const inc = soc.detect.incidents(alerts, { by, gap: 3600 });
  console.log(`kalit ${by[0]}: ${inc.length} guruh`);
  for (const i of inc) console.log(`  ${i.key.padEnd(10)} ${String(i.alerts.length).padStart(2)} alert | ${i.level.padEnd(8)} | ${i.attack.join(",")}`);
}
```
```text
8 alert
kalit host: 5 guruh
  ws-101      2 alert | high     | T1543.003,T1021.002
  ws-102      1 alert | high     | T1543.003
  ws-110      1 alert | high     | T1543.003
  ws-115      1 alert | high     | T1543.003
  fs01        3 alert | critical | T1543.003,T1490,T1486
kalit user: 2 guruh
  a.karimov   6 alert | high     | T1543.003,T1021.002
  SYSTEM      2 alert | critical | T1490,T1486
```

Bitta voqea ikki kalit bo'yicha ikki xil shaklga tushdi. `host` kesimi "qaysi mashinalar ta'sirlandi" savoliga javob beradi va scoping uchun qulay (85-dars), lekin 5 navbat elementi. `user` kesimi tarqalishni `a.karimov` akkauntiga bog'laydi, lekin shifrlash va soya nusxalarini o'chirish `SYSTEM` ostida alohida guruhda qoldi: eng og'ir bosqich boshlanishidan uzilib qoldi. Avtomatik guruhlash boshlang'ich taxmin. Tahlilchi guruhlarni birlashtirishi va ajratishi mumkin bo'lsin, sababi esa yozilsin.

Incident darajasi a'zolar ichidagi eng yuqorisiga teng qilib olinadi (modelda shunday). Bu oqilona default, lekin o'nta `low` alertning birga kelishi ham jiddiy bo'lishi mumkin: bu risk yig'indisi mavzusi (38-dars).

### Mashq: bostirish funksiyasi

```soc run
type A = { t: number; rule: string; src: string };
function bostir(alerts: A[], window: number) {
  const sent: (A & { suppressed: number })[] = [];
  const oxirgi = new Map<string, { t: number; a: A & { suppressed: number } }>();
  for (const a of [...alerts].sort((x, y) => x.t - y.t)) {
    const k = a.rule; // TODO: kalit va oynaning boshlanishini tekshiring
    const prev = oxirgi.get(k);
    if (prev && a.t - prev.t <= window) {
      prev.a.suppressed++;
      prev.t = a.t;
    } else {
      const x = { ...a, suppressed: 0 };
      sent.push(x);
      oxirgi.set(k, { t: a.t, a: x });
    }
  }
  return sent;
}

const test: A[] = [0, 40, 80, 120].map((t) => ({ t, rule: "r", src: "203.0.113.11" }));
console.log(bostir(test, 60).map((a) => `${a.t}:${a.suppressed}`).join(" "));
```
```soc test
const A = (t: number, src = "203.0.113.11", rule = "r") => ({ t, src, rule });
const q = (x: { t: number; suppressed: number }[]) => x.map((a) => `${a.t}:${a.suppressed}`).join(" ");
check("davomiy oqimda oyna birinchi alertdan hisoblanadi", () => q(bostir([0, 40, 80, 120].map((t) => A(t)), 60)) === "0:1 80:1");
check("boshqa manba alohida alert", () => bostir([A(0), A(5, "203.0.113.12")], 60).length === 2);
check("boshqa qoida alohida alert", () => bostir([A(0), A(5, "203.0.113.11", "s")], 60).length === 2);
check("chegaradagi alert bostiriladi", () => q(bostir([A(0), A(300)], 300)) === "0:1");
check("tartibsiz kelgan kirish ham to'g'ri", () => q(bostir([A(500), A(0), A(10)], 60)) === "0:1 500:0");
check("hech narsa jim yo'qolmaydi", () => {
  const kirish = [0, 10, 20, 200, 210].map((t) => A(t, t % 20 ? "203.0.113.11" : "203.0.113.12"));
  return bostir(kirish, 60).reduce((n, a) => n + 1 + a.suppressed, 0) === kirish.length;
});
```

### Uch holatga qaytamiz

Boshidagi uch manzarani endi vositalarga ajratish mumkin.

**62 ta bir xil xabar.** Bu yerda chegara va bostirish birga kerak. Chegara bitta xato parolni alert qilmaydi, faqat bir manbadan bir necha akkauntga urinishni (correlation) ko'taradi. Bostirish esa kalitda manbani saqlaydi, shuning uchun uchta manba uchta xabar beradi. Telefonga faqat jiddiylik darajasi yuqori alert borsin; qolgani navbatda kutadi.

**"Soatiga bitta alert".** Sozlama kalitsiz qilingan. Tuzatish: kalitga hech bo'lmaganda manba va zarar ko'rishi mumkin bo'lgan obyekt kirsin, bostirilganlar soni esa alertda ko'rinsin. Agar alertda "yana 58 ta shunday hodisa, 3 xil manbadan" degan qator bo'lsa, tahlilchi bostirish nimani yashirganini darhol ko'radi.

**Sakkiz alert, besh host.** Bu guruhlash vazifasi: hodisalarni o'chirmasdan, bitta ish ochib, a'zo alertlarni unga bog'lash. Bitta odam butun xronologiyaga javob beradi.

### Ko'p bosqichli kalit

Amalda bitta maydonli kalit kamdan-kam yetadi. Ko'p jamoalar bosqichma-bosqich yondashadi: avval aniq bog'liqlik (bir xil host va bir xil jarayon yoki sessiya), keyin kengroq bog'liqlik (bir xil akkaunt, qisqa vaqt oralig'ida), oxirida tahlilchining qo'lda birlashtirishi. Har bosqichda bog'lovchi belgi alertda yozilsin: "bu ikki alert `a.karimov` akkaunti orqali bog'landi". Sababi ko'rinmagan guruhni tahlilchi tekshira olmaydi va ishonmaydi.

Ikki belgidan ehtiyot bo'ling. `SYSTEM`, `root` kabi umumiy akkauntlar va proksi yoki NAT manzillari ko'p narsani bitta guruhga tortadi. Ularni kalit qilishdan oldin host yoki sessiya bilan juftlang.

### Sozlashni o'lchash

Bostirish va guruhlash natijasi "alert kamaydi" degan bitta son bilan baholanmaydi. O'zgarishdan oldin o'tgan haftaning alertlarini saqlab qo'ying va yangi sozlamani ular ustida qayta yurgizing. Keyin solishtiring: tahlilchi ko'radigan elementlar soni, ulardagi noyob manbalar, akkauntlar va hostlar, ilgari incident bo'lgan voqealarning har biri hali ham ko'rinadimi. Oxirgi savol eng muhimi: bitta haqiqiy voqea yo'qolgan bo'lsa, qolgan tejamkorlik uni oqlamaydi. Natijani o'zgarish yozuviga qo'shing, shunda keyingi sozlash nimadan boshlanganini biladi.

## Qachon qo'llamaslik kerak

**Kritik, kam uchraydigan hodisalarni bostirmang.** Honeytoken ishlatilishi, log tozalash, yangi domain administrator: har biri alohida ko'rilsin. Ularda takror ham ma'lumot (necha joyda, qaysi vaqtda).

**Bostirish bilan FP muammosini hal qilmang.** Alert soni kamayadi, lekin birinchi alert hali ham yolg'on. Sabab zararsiz faoliyat bo'lsa, qoidani yoki istisnoni tuzating (36-dars).

**Chegarani hujum tezligiga bog'lab qo'ymang.** Chegaradan sekin faoliyat ko'rinmaydi. Uni uzunroq oynali ikkinchi qoida yoki risk yig'indisi bilan yoping, chegarani pasaytirib shovqin yaratmang.

**Bostirilganni o'chirmang.** Bostirilgan hodisalar tergov uchun kerak. Ular qidiruvda qolishi va soni alertda ko'rinishi shart.

**Guruhni xulosa deb o'qimang.** Bir guruhga tushish bir sabab degani emas: ofis NAT orqasidagi ikki xodimning alertlari ham bitta `src` ga birlashadi.

## Amalda nima qilish kerak

- Har qoida uchun bostirish kalitini yozing va "bu kalit nimani bir xil deb hisoblaydi" degan bitta gapni qo'shing.
- Har sozlashdan oldin va keyin uchta sonni solishtiring: yuborilgan alert, yo'qolgan noyob manba va akkaunt, birinchi alert kechikishi.
- Bostirish oynasini tahlilchining ko'rib chiqish vaqtiga moslang: yopilgan alert ortida yashirin davom qolmasin.
- Guruhlash qoidasini bir-ikki o'tgan incidentda sinang: u haqiqiy voqeani nechta bo'lakka ajratardi?
- Alert ichida bostirilgan hodisalar soni, birinchi va oxirgi vaqt ko'rinsin.

## Xulosa

- Threshold signal paydo bo'lishini, suppression takrorini, grouping esa voqeani belgilaydi.
- Chegara aniqlash kechikishini oshiradi: laboratoriyada 377 s dan 596 s gacha, 20 da esa alert umuman yo'q.
- Keng bostirish kaliti uch hujum manbasidan ikkitasini yashirdi.
- Bitta guruhlash kaliti butun voqeani bog'lamasligi mumkin; tahlilchi birlashtira olishi kerak.
- Keyingi dars alohida zaif signallarni obyekt bo'yicha ball qilib yig'ishni ko'radi.
