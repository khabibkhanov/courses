---
n: 27
slug: oynalar
title: "Vaqt oynalari: tumbling, sliding va session oynalar"
summary: "\"10 daqiqada 20 ta urinish\" degan qoida qaysi 10 daqiqani nazarda tutadi: tumbling, sliding va session oynalar, chegara muammosi, hodisa vaqti va yetib kelish vaqti, watermark va kechikkan hodisa. Laboratoriyada Avtopark password spraying izi uch xil oynada sanaladi va log kechikkanda alertlarning yarmi qanday yo'qolishi o'lchanadi."
duration: 50
sources:
  - id: sigma-correlation
    note: "`timespan` formati, `group-by`, temporal turlar; backend faqat qat'iy vaqt chegaralarida hisoblasa false negative bo'lishi haqidagi ogohlantirish"
  - id: flink-windows
    note: "Tumbling, sliding, session oynalar; start inclusive va end exclusive; epoch'ga tekislash va offset; allowed lateness standart 0; sliding oynada element nusxalari"
  - id: kql-ref
    note: "`bin()` qiymatni pastga yaxlitlaydi; `row_window_session()` sessiyani birinchi hodisadan va qo'shni hodisalar orasidan uzoqlik bo'yicha bo'ladi"
quiz:
  - q: "Qoida: tumbling 5 daqiqalik oynada bitta manbadan 8 ta muvaffaqiyatsiz urinish. 12:58-12:59 da 4 ta, 13:01-13:02 da 4 ta urinish bo'ldi. Nima bo'ladi?"
    options:
      - "Alert chiqadi, chunki tumbling oyna birinchi urinishdan boshlab 5 daqiqa sanaydi"
      - "Alert yo'q: 13:00 chegarasi urinishlarni 4 + 4 ga bo'ladi"
      - "Ikkita alert chiqadi, chunki ikki katakning har birida urinishlar bor"
      - "Alert chiqadi, chunki ikki qo'shni katakning sanoqlari qo'shib baholanadi"
    answer: 1
    explain: "Tumbling oynalar qat'iy chegaraga ega va har hodisa bittasiga tushadi. Ikkala oynada 4 tadan bor, chegara 8 ga yetmaydi. Sliding oyna 12:58-13:02 ni bitta oraliqda ko'radi."
  - q: "Session oynada `gap` 5 daqiqa. Hujumchi emas, sog'lom monitoring agenti har 4 daqiqada xato login qilyapti. Session oynasi qanday xulq qiladi?"
    options:
      - "Har 5 daqiqada yopilib, o'rniga yangi sessiya boshlanadi, chunki `gap` 5 daqiqa"
      - "Har urinish alohida sessiya bo'ladi, chunki ular orasida 4 daqiqa pauza bor"
      - "Sessiya yopilmaydi va cho'zilaveradi: maksimal uzunlik ham kerak"
      - "Har 4 daqiqalik pauzada sessiya yopilib, keyingi urinishda qayta ochiladi"
    answer: 2
    explain: "Session oyna faqat jimlik bilan yopiladi. Oraliq `gap` dan kichik bo'lsa, sessiya davom etadi. Uzluksiz shovqin uchun maksimal davomiylik chegarasi kerak (KQL `row_window_session` da shunday ikkinchi parametr bor)."
  - q: "`idp` loglari 40 daqiqa kechikib keldi. Real vaqtdagi qoida hech narsa ko'rsatmadi, ertasi kuni esa o'sha so'rov 6 ta natija berdi. Eng to'g'ri tushuntirish qaysi?"
    options:
      - "Qoidada sintaksis xatosi bor, qo'lda yozilgan so'rov esa uni o'zi tuzatib o'qigan"
      - "Kimdir loglarni kechasi o'zgartirib, urinishlarni keyin qo'shib qo'ygan"
      - "Ertasi kungi so'rov boshqa kunning hodisalarini o'qib, tasodifan mos kelgan"
      - "Hodisalar oyna yopilgach yetib kelgan, so'rov esa saqlanganini ko'rgan"
    answer: 3
    explain: "Oqimda oyna watermark o'tganda yopiladi, kech kelgan hodisa hisobga kirmaydi. Keyin qilingan qidiruv saqlangan hodisalarning hammasini o'qiydi. Farqning sababi kechikish, uni ingest lag bilan o'lchash kerak (30-dars)."
  - q: "Watermark kechikish zaxirasini 1 daqiqadan 1 soatga oshirsak, asosiy narx nima?"
    options:
      - "Natija kechroq chiqadi, ochiq oynalar esa uzoqroq saqlanib, ko'proq xotira band qiladi"
      - "Alertlar soni kamayadi, chunki kechikkan hodisalar oynadagilarni siqib chiqaradi"
      - "Hodisalarning event time qiymati bir soatgacha oldinga surilib qoladi"
      - "Oynaning uzunligi bir soatga uzayadi va chegara ham shunga moslashtiriladi"
    answer: 0
    explain: "Kattaroq zaxira kechikkan hodisalarni ushlaydi, ammo oyna shuncha kech yopiladi: alert tahlilchiga kech yetadi va tizim ko'proq holat saqlaydi."
  - q: "Sigma correlation qoidasida `timespan: 10m` bor. Backend uni 10 daqiqalik qat'iy kataklarga aylantirdi. Nima deyish to'g'ri?"
    options:
      - "`timespan` qat'iy kataklarni bildiradi, shuning uchun qoida aynan shunday ishlashi shart"
      - "Chegarada bo'lingan hodisalar o'tib ketishi mumkin: natijani tekshirish kerak"
      - "Chegaradagi hodisalar ikki katakda ham sanaladi, shuning uchun faqat ortiqcha alert bo'ladi"
      - "`timespan: 20m` qo'yilsa, katak chegarasiga bog'liq muammo butunlay yo'qoladi"
    answer: 1
    explain: "Spetsifikatsiya aynan shu holatni cheklov sifatida aytadi. Oynani kattalashtirish chegarani siljitadi, lekin yo'q qilmaydi: chegara baribir bor."
  - q: "Kunlik tumbling oyna Unix davriga tekislangan. Avtopark uchun (UTC+5) \"bir kun ichida\" degan qoida qaysi soatda yangi kun boshlaydi?"
    options:
      - "Toshkent bo'yicha 00:00"
      - "Toshkent bo'yicha 19:00"
      - "Toshkent bo'yicha 05:00"
      - "Har serverda boshqacha, chunki tekislash yo'q"
    answer: 2
    explain: "Epoch'ga tekislangan kunlik oyna UTC yarim tunida almashadi, bu Toshkentda 05:00. Mahalliy kun kerak bo'lsa offset beriladi yoki chegara vaqt mintaqasini hisobga olib hisoblanadi."
task:
  title: "Chegarani birinchi kesib o'tgan vaqt"
  prompt: |
    `firstHit(times, size, threshold)` funksiyasini yozing. `times` - bitta manbadan kelgan urinishlar vaqti (soniya), **tartiblanmagan** bo'lishi mumkin. Funksiya oxirgi `size` soniyalik sirpanuvchi oynada (`(t - size, t]`, ya'ni `t - size` dagi hodisa kirmaydi) hodisalar soni birinchi marta `threshold` ga yetgan hodisaning vaqtini qaytaradi. Bunday payt bo'lmasa `null`.

    Kirish massivini o'zgartirmang.
  lang: ts
  starter: |
    function firstHit(times: number[], size: number, threshold: number): number | null {
      // TODO: qat'iy kataklar o'rniga sirpanuvchi oyna
      const bins = new Map<number, number>();
      for (const t of times) {
        const bin = Math.floor(t / size);
        bins.set(bin, (bins.get(bin) ?? 0) + 1);
        if (bins.get(bin) === threshold) return t;
      }
      return null;
    }

    console.log(firstHit([250, 270, 280, 290, 310, 320, 330, 340], 300, 8));
  solution: |
    function firstHit(times: number[], size: number, threshold: number): number | null {
      const sorted = [...times].sort((a, b) => a - b);
      let left = 0;
      for (let right = 0; right < sorted.length; right++) {
        while (sorted[left] <= sorted[right] - size) left++;
        if (right - left + 1 >= threshold) return sorted[right];
      }
      return null;
    }

    console.log(firstHit([250, 270, 280, 290, 310, 320, 330, 340], 300, 8));
  solutionNotes: |
    - Avval nusxa saralanadi: log kelish tartibi hodisa tartibi emas.
    - Ikki ko'rsatkich: o'ng tomon yangi hodisani qo'shadi, chap tomon oynadan chiqqanlarni tashlaydi. Har hodisa bir marta qo'shilib bir marta chiqadi.
    - `<=` belgisi oynaning chap chegarasini ochiq qiladi.
    - Natija hodisa vaqti: alert qachon mumkin bo'lganini bildiradi, qachon yetib kelganini emas.
  checklist:
    - "tartiblanmagan kirishda to'g'ri ishlaydi"
    - "katak chegarasida bo'lingan urinishlar birga sanaladi"
    - "size uzoqlikdagi hodisa oynaga kirmaydi"
    - "chegaraga yetmasa null"
    - "kirish massivi o'zgarmaydi"
---

## Muammo

Avtopark SOC'ida qoida bor: "bitta manbadan 5 daqiqada 8 ta muvaffaqiyatsiz login bo'lsa, alert". Dushanba kuni tahlilchi logni qo'lda o'qib, 12:58 dan 13:02 gacha bitta manzildan 8 ta xato urinishni ko'radi. Alert yo'q. Qoida o'chirilmagan, log yetib kelgan, chegara to'g'ri. Muammo "5 daqiqa" so'zida: tizim uni 12:55-13:00 va 13:00-13:05 kataklari deb tushungan, har katakka 4 tadan urinish tushgan.

Ikkinchi holat: qoida kecha ishlamadi, bugun esa xuddi shu so'rov olti qator qaytaradi. Sabab loglar kechikib kelgan va real vaqt hisobi ularni kutmagan.

Har "N ta hodisa T vaqt ichida" degan qoidada uchta yashirin qaror bor: oyna qayerdan boshlanadi, qaysi vaqt maydoni ishlatiladi va kech kelgan hodisa bilan nima qilinadi. Ularni ongli tanlamasangiz, vosita siz uchun tanlaydi.

## Asosiy g'oya

26-darsda `stats` bilan jamlashni ko'rdingiz. Oyna jamlashga vaqt o'lchamini qo'shadi: cheksiz oqim chekli bo'laklarga ajratiladi va har bo'lak ichida hisoblanadi. Apache Flink hujjati va SIEM qoidalari ishlatadigan uch asosiy tur:

| Oyna | Chegara qanday belgilanadi | Ustma-ust tushadimi | Qulay holat |
|---|---|---|---|
| Tumbling | teng uzunlik, ketma-ket kataklar | yo'q | hisobot, grafik, arzon jamlash |
| Sliding | teng uzunlik, har `step` da yangisi | ha | "istalgan T vaqt ichida N ta" qoidasi |
| Session | jimlik `gap` dan oshsa yopiladi | yo'q | bitta faollik to'lqinini bitta birlik qilish |

Uzunligi aniq oynalarda boshlanish kiradi, tugash kirmaydi: `[start, end)`. 13:00:00 dagi hodisa 13:00 katagiga tushadi, 12:55 katagiga emas.

### Kataklar qayerdan boshlanadi

Tumbling oyna odatda birinchi hodisadan emas, Unix davridan (1970-01-01 UTC) boshlab tekislanadi. Flink hujjatida soatlik oynalar shunday tekislangani va boshqa vaqt mintaqasi uchun `offset` berilishi aytilgan. KQL'dagi `bin()` ham qiymatni katak o'lchamiga karrali songa pastga yaxlitlaydi. Amaliy oqibat: kunlik katak UTC yarim tunida almashadi, bu Toshkentda soat 05:00. "Bir kunda 100 ta yuklab olish" qoidasi tungi faollikni ikki kunga bo'lib yuborishi mumkin (10-dars).

### Hodisa vaqti va yetib kelish vaqti

Har hodisaning kamida ikki vaqti bor: **event time** (manbada sodir bo'lgan payt) va **ingest time** (markaziy tizimga yetib kelgan payt). Oyna odatda event time bo'yicha quriladi, chunki "5 daqiqada" degan savol hujumchi xatti-harakati haqida, log transporti haqida emas. Lekin event time bo'yicha ishlashning narxi bor: tizim oynani qachon yopishni o'zi hal qilishi kerak. U kelajakdagi kech hodisani oldindan bilmaydi.

## Chuqurroq: sliding narxi, session tuzog'i va watermark

### Sliding oynaning narxi

Sliding oynada bitta hodisa `size / step` ta oynaga kiradi. Flink hujjati ogohlantiradi: 1 kunlik oyna 1 soniyalik qadam bilan yomon g'oya bo'lishi mumkin, chunki har element shuncha nusxada turadi. Qadamni kattalashtirsangiz arzonlashadi, lekin yana bo'shliq paydo bo'ladi: qadam 1 daqiqa bo'lsa, oyna chegaralari ham 1 daqiqalik aniqlikda suriladi va chegaraga yaqin to'plam qisman ko'rinishi mumkin.

To'liq aniq variant - har yangi hodisada orqaga `size` soniya qarash. Bu "har hodisaga nisbatan oyna" usuli mashqda yoziladi. U saralangan oqimda arzon: ikki ko'rsatkich yetarli.

### Session oynaning tuzog'i

Session oyna hujum to'lqinini tabiiy bo'laklaydi: urinishlar tinsa, sessiya yopiladi. Lekin ikki xavfi bor. Birinchisi, shovqin tinmasa sessiya ham yopilmaydi: har 4 daqiqada xato qiladigan buzilgan skript `gap` 5 daqiqa bo'lsa sutkalab bitta oynada turadi. Ikkinchisi, `gap` dan sal uzun pauza bilan kelgan faollik har safar bir hodisalik sessiyalarga parchalanadi va hech biri chegaraga yetmaydi. Shuning uchun session qoidasi yoniga uzun tumbling yoki sliding sanoq qo'yiladi (masalan sutkalik noyob akkauntlar soni). KQL'ning `row_window_session()` funksiyasi ikki chegarani ham beradi: birinchi hodisadan maksimal uzoqlik va qo'shni hodisalar orasidagi maksimal uzoqlik.

### Watermark

Oqim tizimida **watermark** "shu vaqtgacha bo'lgan hodisalar kelib bo'ldi deb hisoblayman" degan belgi. Flink'da `Watermark(t)` oqimda `t` dan eski vaqtli element boshqa bo'lmasligi kerakligini e'lon qiladi. Oyna watermark uning oxiridan o'tganda hisoblanadi. Eng sodda strategiya: ko'rilgan eng katta event time minus kechikish zaxirasi.

```mermaid
flowchart LR
  A["Hodisa keldi"] --> B{"Oynasi yopilganmi"}
  B -->|"yo'q"| C["Oynaga qo'shiladi"]
  B -->|"ha"| D["Late: tashlanadi yoki yon oqimga"]
  C --> E["Watermark = eng katta vaqt - zaxira"]
  E --> F["Oxiri watermark'dan orqada qolgan oynalar yopiladi"]
```

Kechikkan hodisa uchun Flink'da alohida `allowed lateness` sozlamasi ham bor: watermark oynadan o'tgandan keyin yana qancha vaqt qabul qilinishi. Uning standart qiymati 0, ya'ni kech kelgan element tashlanadi; xohlasangiz side output (yon oqim) ga yo'naltirib, yo'qotishni ko'rish mumkin. Bir nechta parallel kirishni birlashtiradigan operator watermark'i kirishlarning eng kichigiga teng, jim qolgan kirish esa uni ushlab turishi mumkin, buning uchun idleness sozlamasi bor.

Laboratoriyadagi `soc.siem.watermark` soddaroq: butun oqimga bitta watermark, `lateness` parametri esa Flink'dagi `allowed lateness` emas, watermark zaxirasiga o'xshaydi. SIEM mahsulotlarida bu mexanizm ko'pincha boshqa nom bilan turadi: rejali qoida har N daqiqada orqaga M daqiqa qaraydi. M kechikishdan kichik bo'lsa, natija xuddi late hodisa kabi yo'qoladi.

### Qoida tilida

Sigma correlation qoidasida oyna `timespan` bilan beriladi (`90s`, `10m`, `1h`, `1d` shaklida), sanoq `group-by` bo'yicha alohida yuritiladi (33-dars):

```yaml
correlation:
  type: event_count
  rules:
    - failed_login
  group-by:
    - src_ip
  timespan: 5m
  condition:
    gte: 8
```

Bu yozuv oynaning tumbling yoki sliding ekanini o'zi belgilamaydi, buni backend hal qiladi. Spetsifikatsiya alohida ogohlantiradi: backend vaqt bog'lanishini faqat qat'iy chegaralar ichida taniy olsa, masalan 1 soatlik `timespan` faqat bitta to'liq soat ichidagi hodisalarga mos kelsa, false negative bo'lishi mumkin. Konvertatsiya qilingan so'rovni o'qing va chegaraga bo'lingan namuna bilan sinang (35-dars).

### Oyna uzunligi va chegara birga tanlanadi

"5 daqiqada 8 ta" va "1 soatda 96 ta" o'rtacha tezligi bir xil, ammo boshqa narsani ushlaydi. Qisqa oyna tez to'lqinni darhol ko'rsatadi va sekin urinishlarni umuman ko'rmaydi. Uzun oyna sekin faollikni yig'adi, lekin alert kech chiqadi va begona xatolar qo'shiladi. Shuning uchun bitta xatti-harakat uchun ko'pincha ikki qoida bo'ladi: qisqa oyna va yuqori chegara, uzun oyna va noyob obyektlar soni.

Chegarani tanlashda tarixiy ma'lumot ustida bir necha juftlikni hisoblang: har juftlik kuniga nechta alert beradi va ma'lum sinov namunalarining nechtasini ushlaydi. Bu tanlovni taxmindan o'lchovga aylantiradi (34 va 37-darslar). Alert kartasida oyna chegaralari ham yozilsin: tahlilchi "qaysi 5 daqiqa" ekanini bilmasa, hodisalarni qayta topa olmaydi.

Bir narsani oldindan hal qiling: bitta to'lqin ko'p qadamli sliding oynada o'nlab marta chegaradan o'tadi. Har oyna uchun alohida alert chiqarilsa, navbat bitta voqeaning nusxalariga to'ladi. Odatda birinchi kesib o'tishda alert ochiladi, keyingilari unga qo'shiladi.

## Misol: bir xil urinishlar, uch xil javob

> **Ta'lim maqsadida.** Parol sochish urinishlari bu yerda faqat himoyachi ko'radigan sintetik identity logi sifatida berilgan. Bunday urinishni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Chegara muammosi

Avval toza misol: 8 ta urinish 12:58:00 dan 13:01:30 gacha, har 30 soniyada bitta.

```soc run
const start = soc.time.parse("2026-03-10T12:58:00Z");
const events = Array.from({ length: 8 }, (_, i) => ({ id: `e${i}`, t: start + i * 30, time: "", source: "idp" as const, data: {} }));
const hhmm = (t: number) => new Date(t * 1000).toISOString().slice(11, 16);
for (const w of soc.siem.tumbling(events, 300)) console.log("tumbling", hhmm(w.start), "-", hhmm(w.end), ":", w.count);
const sliding = soc.siem.sliding(events, 300, 60);
console.log("sliding, eng katta son:", Math.max(...sliding.map((w) => w.count)));
for (const w of soc.siem.session(events, 120)) console.log("session", hhmm(w.start), "-", hhmm(w.end), ":", w.count);
```

```text
tumbling 12:55 - 13:00 : 4
tumbling 13:00 - 13:05 : 4
sliding, eng katta son: 8
session 12:58 - 13:01 : 8
```

Chegara 8 bo'lsa, tumbling qoida jim, sliding va session qoidalari esa ishlaydi. Ma'lumot bir xil, javob oyna turiga bog'liq.

### Password spraying oynalarda

Endi laboratoriya ssenariysi: uch tashqi manzildan ko'p akkauntga bittadan parol sinaladi, ikki raund. Sanaladigan narsa urinish soni emas, **noyob akkaunt** soni (Sigma'da `value_count`).

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["password-spray"] });
const failed = soc.q(day.events, "source=idp result=failure src=203.0.113.*") as typeof day.events;
const clock = (t: number) => soc.time.local(t).slice(11, 16);
const users = (w: { events: { user?: string }[] }) => new Set(w.events.map((e) => e.user)).size;
for (const [name, windows] of [
  ["tumbling 15m", soc.siem.tumbling(failed, 900, { key: "src" })],
  ["session gap 5m", soc.siem.session(failed, 300, { key: "src" })],
] as const) {
  console.log(`${name}: ${windows.length} oyna, eng kattasi ${Math.max(...windows.map(users))} akkaunt, 10+ akkauntli ${windows.filter((w) => users(w) >= 10).length} ta`);
}
soc.siem.print(soc.siem.session(failed, 300, { key: "src" }).filter((w) => w.count >= 5).map((w) => ({ src: w.key, boshi: clock(w.start), oxiri: clock(w.end), urinish: w.count, akkaunt: users(w) })));
```

```text
tumbling 15m: 12 oyna, eng kattasi 12 akkaunt, 10+ akkauntli 2 ta
session gap 5m: 7 oyna, eng kattasi 15 akkaunt, 10+ akkauntli 4 ta
 src          | boshi | oxiri | urinish | akkaunt
--------------+-------+-------+---------+---------
 203.0.113.12 | 05:00 | 05:13 | 7       | 7
 203.0.113.11 | 05:01 | 05:18 | 11      | 11
 203.0.113.13 | 05:02 | 05:16 | 12      | 12
 203.0.113.13 | 05:59 | 06:17 | 10      | 10
 203.0.113.11 | 05:59 | 06:15 | 15      | 15
```

Session oyna raundlarni manba bo'yicha yaxlit bo'lakka yig'adi va tahlilchiga tayyor birlik beradi: qachon boshlandi, qachon tindi, nechta akkaunt. Ammo jami 7 oynadan jadvalga beshtasi kirdi: `203.0.113.12` ning ikkinchi raundi mayda sessiyalarga parchalanib, 5 urinishlik filtrdan o'tmadi. Bu yuqorida aytilgan ikkinchi tuzoq. 15 daqiqalik tumbling esa bitta raundni ikki katakka bo'lib, har birida kamroq akkaunt ko'rsatadi. Chegarani tumbling natijasiga qarab past qo'ysangiz, oddiy shovqin ham alert beradi.

### Kechikkan loglar

Identity provayderdan log yetkazish to'xtab qolgan holatni modellaymiz: 05:00 dan 05:45 gacha (Toshkent) bo'lgan `idp` hodisalari oraliq oxirida yetib keladi, qolganlari bir necha soniya kechikadi. 15 daqiqalik oynada "bitta manbadan 5 va undan ko'p akkaunt" qoidasini turli zaxira bilan hisoblaymiz.

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["password-spray"] });
const from = soc.time.parse("2026-03-10T00:00:00Z");
const slow = soc.siem.delay(day.events, { seed: 3, mean: 5, outage: [{ source: "idp", from, to: from + 2700 }] });
const rows = [0, 60, 600, 1800, 3600].map((zaxira) => {
  const r = soc.siem.watermark(slow, { size: 900, lateness: zaxira });
  let alerts = 0, kutish = 0;
  for (const w of r.windows) {
    const failed = w.events.filter((e) => e.source === "idp" && e.data.result === "failure");
    for (const [, group] of soc.groupBy(failed, "src")) {
      if (new Set(group.map((e) => e.user)).size < 5) continue;
      alerts++;
      kutish = Math.max(kutish, (w.closedAt ?? w.end) - w.end);
    }
  }
  return { zaxira, late_idp: r.late.filter((x) => x.event.source === "idp").length, alerts, max_kutish_s: Math.round(kutish) };
});
soc.siem.print(rows);
```

```text
 zaxira | late_idp | alerts | max_kutish_s
--------+----------+--------+--------------
 0      | 30       | 3      | 21
 60     | 30       | 3      | 106
 600    | 30       | 3      | 632
 1800   | 0        | 6      | 1953
 3600   | 0        | 6      | 3838
```

Zaxira 10 daqiqagacha bo'lganda 30 ta `idp` hodisasi kech keladi va alertlarning yarmi yo'qoladi: 6 o'rniga 3. Hech qanday xato xabari yo'q, qoida "ishlayapti". Zaxira 30 daqiqaga yetganda hammasi hisobga kiradi, lekin ayrim alert oyna tugagandan yarim soatdan ko'p vaqt o'tib chiqadi. Kechikish modelda sun'iy, real qiymatni o'z manbalaringizda o'lchaysiz.

Amaliy yechim odatda ikki qatlamli: tez qoida kichik zaxira bilan ishlaydi, ikkinchi rejali qidiruv esa bir necha soatlik davrni qayta hisoblab, kech kelgan hodisalarni ushlaydi. Ikkinchisining alerti takror bo'lmasligi uchun manba va davr bo'yicha dedup kerak (37-dars).

### Mashq: chegarani birinchi kesib o'tgan vaqt

Starter qat'iy kataklar ishlatadi va yuqoridagi tuzoqqa tushadi. Uni har hodisaga nisbatan sirpanuvchi oynaga aylantiring.

```soc run
function firstHit(times: number[], size: number, threshold: number): number | null {
  // TODO: qat'iy kataklar o'rniga sirpanuvchi oyna
  const bins = new Map<number, number>();
  for (const t of times) {
    const bin = Math.floor(t / size);
    bins.set(bin, (bins.get(bin) ?? 0) + 1);
    if (bins.get(bin) === threshold) return t;
  }
  return null;
}

console.log(firstHit([250, 270, 280, 290, 310, 320, 330, 340], 300, 8));
```

```soc test
check("katak chegarasida bo'lingan 8 urinish", () => firstHit([250, 270, 280, 290, 310, 320, 330, 340], 300, 8) === 340);
check("tartiblanmagan kirish", () => firstHit([30, 10, 500, 20], 60, 3) === 30);
check("size uzoqlikdagi hodisa oynadan tashqarida", () => firstHit([0, 100, 300], 300, 3) === null && firstHit([1, 100, 300], 300, 3) === 300);
check("chegaraga yetmasa null", () => firstHit([0, 400, 800], 300, 2) === null && firstHit([], 60, 1) === null);
check("birinchi payt qaytadi", () => firstHit([1000, 1001, 1002, 5000, 5001, 5002, 5003], 10, 3) === 1002);
check("kirish o'zgarmaydi", () => { const a = [5, 1, 3]; firstHit(a, 10, 3); return a.join() === "5,1,3"; });
```

## Qachon qo'llamaslik kerak

**Bitta hodisaning o'zi yetarli bo'lsa, oyna kerak emas.** Audit logining o'chirilishi yoki canary akkauntga kirish uchun sanoq kutish kechikish qo'shadi, xolos (40-dars).

**Oynani kattalashtirib hamma narsani yechmang.** 24 soatlik oyna sekin urinishlarni ko'radi, ammo ko'proq holat saqlaydi, alert kech chiqadi va umumiy NAT ortidagi yuzlab odamning oddiy xatolarini qo'shib yuboradi.

**Session oynani tinmaydigan oqimga qo'llamang.** Beacon, health check va qayta urinadigan skript sessiyani cheksiz cho'zadi.

**Katak grafikdan qoida chiqarmang.** Dashboard'dagi soatlik ustunlar ko'z uchun yaxshi, lekin chegaraga bo'lingan to'lqinni ikki past ustun qilib ko'rsatadi.

**Watermark zaxirasini "har ehtimolga" sutkaga qo'ymang.** Unda real vaqt aniqlashning ma'nosi qolmaydi. Kech hodisalarni alohida qayta hisoblash yo'li arzonroq.

## Amalda nima qilish kerak

- Har chegara qoidasi yoniga yozing: oyna turi, uzunligi, qadami, tekislash (UTC yoki mahalliy), qaysi vaqt maydoni.
- Qoidani chegaraga bo'lingan sintetik namuna bilan sinang: 4 + 4 holati alert berishi kerakmi.
- Har manba uchun ingest lag'ning 50 va 95 percentilini o'lchang va zaxirani shunga qarab tanlang (30-dars).
- Kech kelgan hodisalar sonini ko'rsatkich qiling; u o'ssa, qoida emas, pipeline tekshiriladi (19-dars).
- Rejali qoidada qarash davri ishga tushish oralig'i va kechikish yig'indisidan katta bo'lsin.

## Xulosa

- "T vaqt ichida N ta" degan qoida oyna turi, tekislash va vaqt maydoni aytilmaguncha to'liq emas.
- Tumbling arzon, ammo chegarada bo'linadi; sliding aniqroq, lekin qimmatroq; session to'lqinni yig'adi, ammo maksimal uzunlik kerak.
- Kunlik epoch kataklari UTC bo'yicha almashadi, Toshkentda 05:00.
- Kech kelgan hodisa xatosiz yo'qoladi: modelda alertlarning yarmi ko'rinmadi.
- Watermark zaxirasi to'liqlik va tezlik orasidagi tanlov; ingest lag'ni o'lchamasdan tanlab bo'lmaydi.
- Keyingi dars: oynadagi sanoqdan turli manbalardagi hodisalarni bitta hikoyaga bog'lashga o'tamiz.
