---
n: 48
slug: beaconing
title: "Beaconing'ni aniqlash: interval, jitter va davriylik"
summary: "Davriy tashqi ulanishlarni statistik aniqlash: interval medianasi, MAD, assimetriya va hajm barqarorligi. Laboratoriyada bir kunlik flow ma'lumotida zararsiz telemetriya boshqaruv serveriga ulanishdan yuqori ball olishini ko'ramiz, so'ng mijozlar soni, yangilik va DNS konteksti bilan navbat tuzamiz."
duration: 55
sources:
  - id: attack-t1071
    note: "T1071 Application Layer Protocol: C2 trafigi ilova protokollari orqali oddiy trafikka aralashadi"
  - id: attack-ta0011
    note: "TA0011 Command and Control taktikasining ta'rifi"
  - id: rita
    note: "RITA Zeek loglarini oladi va beaconing aniqlash, uzun ulanish va DNS tunnel tahlilini qiladi"
quiz:
  - q: "Ichki hostlarning 22 tasi bitta tashqi manzilga har 300 soniyada bir xil hajmda ulanadi va beacon balli eng yuqori. Birinchi xulosa qaysi?"
    options:
      - "22 host zararlangan: hammasini ajratib, manzilni bloklash kerak"
      - "Ball eng yuqori, demak boshqaruv serveri: darhol bloklanadi"
      - "Umumiy xizmatga o'xshaydi: manzil egasi va maqsadi tekshiriladi"
      - "Ball hisobi buzilgan: haqiqiy kanal doim eng yuqori ball oladi"
    answer: 2
    explain: "Ball faqat davriylikni o'lchaydi. Ko'p mijozli, bir xil naqshli trafik odatda telemetriya yoki agent. Tekshirmasdan bloklash ham, tekshirmasdan istisno qilish ham xato."
  - q: "Beacon qoidasi interval medianasini va MAD'ni ishlatadi, o'rtacha va standart og'ishni emas. Nega?"
    options:
      - "Bir nechta katta tanaffus mediana va MAD'ni kam o'zgartiradi"
      - "MAD'ga ancha kamroq ulanish kerak, u har qanday taqsimotda aniqroq"
      - "Standart og'ishni flow logidagi vaqt belgilaridan hisoblab bo'lmaydi"
      - "Mediana doim o'rtachadan katta, shu sabab jitter oshirib baholanmaydi"
    answer: 0
    explain: "Mediana va MAD chetdagi qiymatlarga chidamli. Bu ularning har doim yaxshi ekanini anglatmaydi: taqsimot ikki cho'qqili bo'lsa, ular ham yanglishadi."
  - q: "Qoida oxirgi 1 soatlik oynada kamida 10 ta ulanish talab qiladi. Har 4 soatda ulanadigan kanal uchun natija?"
    options:
      - "Topiladi, chunki intervallar teng va jitter nolga yaqin"
      - "Past ball bilan chiqadi: qisqa oynada ham davr sanaladi"
      - "Ko'rinmaydi: uzunroq oynali alohida hisob kerak"
      - "Faqat ochiq ulanishda topiladi: interval `duration`dan olinadi"
    answer: 2
    explain: "Oynada bitta yoki nol ulanish bo'ladi. Himoyachi qisqa va uzun oynali ikkita hisob yuritadi va kamyob yangi manzillarni alohida ko'radi."
  - q: "Ball 0.88, mijoz bitta, manzil kecha ko'rinmagan, nom yangi ro'yxatdan o'tgan toifasida. Qaysi qadam to'g'ri?"
    options:
      - "Hisobotga \"zararli dastur tasdiqlandi\" deb yozib, hodisani yopish"
      - "Ball 0.9 dan past bo'lgani uchun alertni yopib, keyingi oynani kutish"
      - "Manzilni muddatsiz istisnoga qo'shib, navbatni qisqartirish"
      - "Jarayonni va shu vaqtdagi DNS, proxy, pochta izlarini tekshirish"
    answer: 3
    explain: "Belgilar birgalikda kuchli, lekin hukm uchun jarayon va boshlanish sababi kerak. Chegara raqami qaror emas."
  - q: "`soc.net.beacons` natijasida `allow: [manzil]` berish qanday ko'r nuqta ochadi?"
    options:
      - "Ko'r nuqta yo'q: istisno faqat tasdiqlangan hostlarga amal qiladi"
      - "Zararlangan host ham shu manzilga ulansa, qoida uni ko'rmaydi"
      - "Faqat shu manzilga tungi ulanishlar yashirinadi, kunduzgi ko'rinadi"
      - "Jitter hisobi to'xtab, ball nolga tushadi, lekin qator qoladi"
    answer: 1
    explain: "Manzil bo'yicha istisno kim va qanday ulanayotganini e'tiborga olmaydi. Torroq istisno host guruhi, port va kutilgan davr bo'yicha yoziladi va muddati belgilanadi."
  - q: "Kanal proxy orqali ketsa va sizda faqat ichki flow bor bo'lsa, `id.resp_h` nimani ko'rsatadi?"
    options:
      - "Tashqi manzilni: proxy maqsad IP'ni o'zgartirmaydi"
      - "Proxy manzilini: tashqi nom proxy logida turadi"
      - "Foydalanuvchi nomini: proxy uni flow yozuviga qo'shadi"
      - "Tashqi serverning sertifikatida yozilgan nomni"
    answer: 1
    explain: "Proxy bor muhitda hamma tashqi ulanish bitta ichki manzilga ketadi. Beacon hisobi proxy logidagi host maydoni bo'yicha qurilishi kerak."
task:
  title: "Beacon natijalaridan tekshiruv navbati"
  prompt: |
    `navbat(rows, o)` funksiyasini yozing. `rows` `soc.net.beacons` natijasi (`dst`, `score`, `clients` maydonlari bor), `o` = `{ minScore, maxClients, allow }`.

    Natija: tekshirilishi kerak bo'lgan `dst` manzillari, takrorsiz. Shartlar: `score >= minScore`, `clients <= maxClients`, `allow` ro'yxatida yo'q. Tartib: avval mijozlari kam manzil, teng bo'lsa balli yuqorisi.

    Starter faqat ballni ko'radi.
  lang: ts
  starter: |
    type Row = { dst: string; score: number; clients: number };

    function navbat(rows: Row[], o: { minScore: number; maxClients: number; allow: string[] }): string[] {
      // TODO: mijozlar soni va istisnoni hisobga oling, takrorni tashlang, tartiblang
      return rows.filter((r) => r.score >= o.minScore).map((r) => r.dst);
    }

    const b = soc.net.beacons(soc.day({ scenarios: ["phishing-endpoint"] }).events);
    console.log(navbat(b, { minScore: 0.8, maxClients: 3, allow: [] }));
  solution: |
    type Row = { dst: string; score: number; clients: number };

    function navbat(rows: Row[], o: { minScore: number; maxClients: number; allow: string[] }): string[] {
      const hit = rows.filter((r) => r.score >= o.minScore && r.clients <= o.maxClients && !o.allow.includes(r.dst));
      hit.sort((a, b) => a.clients - b.clients || b.score - a.score);
      return [...new Set(hit.map((r) => r.dst))];
    }

    const b = soc.net.beacons(soc.day({ scenarios: ["phishing-endpoint"] }).events);
    console.log(navbat(b, { minScore: 0.8, maxClients: 3, allow: [] }));
  solutionNotes: |
    - Ball davriylikni, `clients` esa keng tarqalganlikni o'lchaydi; ikkisi birga telemetriyani navbatdan chiqaradi.
    - Tartiblashdan keyin `Set` birinchi (eng ustun) uchrashni saqlaydi.
    - `maxClients` ko'p hostga tarqalgan zararli dasturni yashiradi: shuning uchun yangi manzil savoli alohida qoida bo'lib turishi kerak.
    - `allow` manzil bo'yicha keng istisno; real tizimda egasi, sababi va muddati yoziladi.
  checklist:
    - "past ballilar chiqmaydi"
    - "ko'p mijozli manzil chiqmaydi"
    - "istisnodagi manzil chiqmaydi"
    - "takror yo'q va tartib to'g'ri"
---

## Muammo

Tahlilchida bir kunlik flow ma'lumoti bor va savol: "Qaysi host boshqaruv serveriga davriy ulanayapti?" Zararlangan host ko'pincha topshiriq so'rab, ma'lum oraliqda tashqariga o'zi chiqadi, chunki firewall kiruvchi ulanishni to'sadi. ATT&CK buni Command and Control taktikasi (`TA0011`) deb ataydi, ilova protokollari ichida yurishi esa `T1071` texnikasi. Davriylik yaxshi belgi ko'rinadi. Muammo shundaki, ofisdagi yangilanish agenti, antivirus, telemetriya, pochta mijozi va monitoring ham aynan davriy ishlaydi. Faqat davriylikka qaragan qoida SOC'ni yolg'on alertga ko'madi yoki, istisnolardan keyin, haqiqiysini o'tkazib yuboradi.

## Asosiy g'oya

**Beaconing** - bitta mijozdan bitta manzilga takrorlanadigan, vaqt va hajmi bir-biriga yaqin ulanishlar. Aniqlash uch bosqich:

1. flow yozuvlarini `(mijoz, manzil, port)` bo'yicha guruhlash;
2. har guruhda ulanishlar orasidagi intervallar va yuborilgan baytlarni o'lchash;
3. natijani **kontekst** bilan saralash: nechta mijoz, manzil yangimi, nomi nima, qaysi jarayon.

Birinchi ikki bosqich matematika, uchinchisi tahlil. RITA kabi ochiq vositalar Zeek loglarini olib, shunday hisobni bajaradi. Laboratoriyadagi ball RITA g'oyasiga tayanadi, lekin **bizning o'z soddalashtirishimiz**: u RITA'ning haqiqiy formulasi emas.

## Chuqurroq: o'lchovlar

### Interval, mediana va MAD

Ulanish vaqtlari `t1, t2, t3, ...` bo'lsa, intervallar `t2 - t1, t3 - t2, ...`. Ularning o'rtachasi noto'g'ri ko'rsatkich: noutbuk tushlikda uyquga ketsa, bitta 40 daqiqalik tanaffus o'rtachani buzadi. Shuning uchun:

- **mediana** - tartiblangan qatorning o'rtasi;
- **MAD** (median absolute deviation) - har qiymatning medianadan absolyut farqlari medianasi;
- **jitter** (bizning modelda) - `MAD / mediana`. 0 ga yaqin bo'lsa, interval deyarli o'zgarmaydi;
- **Bowley assimetriyasi** - `(Q1 + Q3 - 2 * mediana) / (Q3 - Q1)`. Taqsimot medianaga nisbatan simmetrikmi.

Zararli dasturlar intervalga tasodifiy qo'shimcha (jitter) kiritishi odatiy, shuning uchun qoida "interval roppa-rosa teng" shartiga tayanmaydi, tarqalish darajasini o'lchaydi.

### Qiymatlarni qo'lda o'qish

Intervallar `60, 61, 59, 60, 2400, 60` bo'lsin. O'rtacha 450 atrofida chiqadi va hech bir haqiqiy intervalga o'xshamaydi. Mediana 60, medianadan absolyut farqlar `0, 1, 1, 0, 2340, 0` va ularning medianasi (MAD) 0.5. Modeldagi jitter `0.5 / 60`, ya'ni 0.01 dan kichik: bitta uyqu tanaffusi natijani deyarli o'zgartirmadi. Teskari holat ham bor: intervallar yarmi 10 s, yarmi 600 s bo'lgan ikki rejimli dastur uchun mediana hech qaysi rejimni tasvirlamaydi. Shuning uchun shubhali guruhda statistikaga qo'shib, vaqt chizig'ining o'ziga ham qarang.

### Hajm

Bo'sh so'rov va "topshiriq yo'q" javobi deyarli har safar bir xil hajmda. Barqaror va kichik `orig_bytes` qo'shimcha belgi. Lekin telemetriya paketlari ham aynan shunday.

### Ball

Laboratoriyada vaqt balli `(1 - |skew|) va zichlik` o'rtachasi, hajm balli esa assimetriya, zichlik va kichiklik o'rtachasi; yakuniy `score` 0 dan 1 gacha. Yuqori ball **mashinadek davriy** degani, **zararli** degani emas. Bu farq butun darsning mazmuni.

### Guruhlash va oyna

| Tanlov | Ta'siri |
|---|---|
| Kalit `(src, dst, port)` | manzil tez-tez o'zgarsa (CDN, ko'p IP) bitta kanal bo'laklarga ajraladi |
| Kalit nom (SNI, proxy host) | IP almashinuviga chidamli, lekin proxy yoki TLS metadata kerak |
| `minCount` | kichik bo'lsa tasodifiy takror, katta bo'lsa kam ulanishli kanal ko'rinmaydi |
| Oyna uzunligi | qisqa oyna sekin davriylikni ko'rmaydi; uzun oyna ko'proq xotira va hisob talab qiladi |

Shuning uchun himoyachi bitta emas, kamida ikkita oynali hisob yuritadi: qisqa (soatlar) tez kanal uchun, uzun (bir necha kun) kam ulanishli uchun.

### Proxy va NAT

Korporativ proxy bo'lsa, ichki flow'da hamma tashqi manzil proxy bo'lib ko'rinadi: hisobni proxy logidagi `host` maydoni bo'yicha qurish kerak. NAT ortidagi nuqtadan olingan flow'da esa bir nechta mijoz bitta manzil bo'lib ketadi va ularning davriyligi aralashadi. Hisob nuqtasini tanlash qoida mantiqidan oldin keladi.

```mermaid
flowchart LR
  F["flow yoki proxy log"] --> G["guruhlash: mijoz, manzil, port"]
  G --> S["interval va hajm statistikasi"]
  S --> C["kontekst: mijozlar soni, yangilik, nom, jarayon"]
  C --> Q["tekshiruv navbati"]
```

### Davriy, lekin zararsiz manbalar

Qoidani yozishdan oldin o'z tarmog'ingizda qanday davriy trafik borligini bilish kerak. Odatiy manbalar va ularni tanib olish belgisi:

| Manba | Ko'rinishi | Qanday tasdiqlanadi |
|---|---|---|
| Telemetriya va yangilanish agenti | ko'p mijoz, bir manzil, bir xil hajm | dastur inventari, ishlab chiqaruvchi domeni |
| Monitoring va sog'liq tekshiruvi | bitta manba, ko'p manzil yoki bitta endpoint, qat'iy davr | monitoring sozlamasi, egasi |
| Pochta va taqvim mijozi | ish vaqtida, hajm o'zgaruvchan | xizmat nomi, foydalanuvchi soatlari |
| NTP | UDP/123, kichik paket | ichki vaqt serveri ro'yxati (10-dars) |
| Ilova heartbeat'i | serverdan bog'liq xizmatga doimiy | ilova egasi va arxitektura hujjati |

Bu ro'yxatni bir marta tuzib, egasi bilan saqlash beacon qoidasining foydasini eng ko'p oshiradigan ish. Inventarda yo'q davriy xizmat topilsa, u ikki holatdan biri: hujjatlanmagan qonuniy dastur yoki tekshirilishi kerak bo'lgan narsa. Ikkalasida ham natija inventarga yoki incidentga aylanadi, ochiq qolmaydi.

### Tekshiruvdagi savollar tartibi

Nomzod paydo bo'lganda tahlilchi quyidagi tartibda yuradi. Har savol keyingisini arzonlashtiradi:

1. Manzil yoki nom inventarda bormi, egasi kim.
2. Tashkilotda shu manzilga birinchi marta qachon ulanilgan.
3. Nechta host ulanadi va ular bir xil rolga egami (masalan hammasi dispetcher stansiyasi).
4. Ulanish ish vaqtidan tashqarida ham davom etadimi: foydalanuvchi yo'qligida ham ishlaydigan jarayon fon dasturi.
5. Hostda qaysi jarayon va qaysi fayl ulanmoqda, u imzolanganmi.
6. Birinchi ulanishdan oldingi 10-30 daqiqada nima bo'lgan: xat, yuklab olish, yangi process.

Beshinchi va oltinchi savol tarmoqdan emas, host va pochta telemetriyasidan javob oladi. Shu manbalar yo'q bo'lsa, hisobotda "tarmoq belgisi bor, host tasdig'i mavjud emas" deb yoziladi va qamrov bo'shlig'i sifatida qayd etiladi.

## Misol: davriylik kimniki

> **Ta'lim maqsadida.** Bu yerda boshqaruv serveriga davriy ulanish faqat himoyachi ko'radigan sintetik flow logi sifatida berilgan. Bunday kanal orqali begona tizimni boshqarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini), flow va proxy loglari esa xodim faoliyatini ko'rsatadi: ularni faqat vakolat doirasida o'qing (O'RQ-547, 10 va 19-moddalar, kurs talqini). Batafsil: 2-dars.

`phishing-endpoint` ssenariysi bo'lgan bir kunlik logda hisob:

```soc run
const day = soc.day({ scenarios: ["phishing-endpoint"] });
const b = soc.net.beacons(day.events);
soc.table(b, ["src", "dst", "count", "interval", "jitter", "bytes", "clients", "score"]);
```

```text
 src          | dst          | count | interval | jitter | bytes | clients | score
--------------+--------------+-------+----------+--------+-------+---------+-------
 10.20.10.125 | 203.0.113.89 | 112   | 300.011  | 0.004  | 620   | 22      | 0.991
 10.20.10.120 | 203.0.113.89 | 107   | 300.155  | 0.004  | 620   | 22      | 0.991
 10.20.10.130 | 203.0.113.89 | 116   | 300.262  | 0.004  | 620   | 22      | 0.984
 10.20.10.115 | 203.0.113.89 | 106   | 299.484  | 0.005  | 620   | 22      | 0.974
 10.20.10.105 | 203.0.113.89 | 107   | 300.255  | 0.005  | 620   | 22      | 0.952
 10.20.10.110 | 203.0.113.89 | 104   | 300.042  | 0.003  | 620   | 22      | 0.933
 10.20.10.117 | 203.0.113.45 | 90    | 59.752   | 0.041  | 528   | 1       | 0.883
```

Ro'yxat boshida oltita host turadi va hammasi bitta manzilga har 300 soniyada 620 bayt yuboradi. Bu laboratoriyadagi zararsiz telemetriya (`telemetry.example.net`). Haqiqiy kanal, `10.20.10.117` dan `203.0.113.45` ga, **yettinchi o'rinda**: uning jitter'i kattaroq, shuning uchun balli pastroq. Faqat ball bo'yicha saralagan tahlilchi oltita yolg'on alertni ko'rib chiqadi. Farqni `clients` ustuni beradi: telemetriya manziliga 22 ta mijoz ulangan, ikkinchisiga bitta.

Endi kontekst qo'shamiz. Oldingi kunda bu manzil ko'rinmaganmi, va uning nomi nima:

```soc run
const day = soc.day({ scenarios: ["phishing-endpoint"] });
const kecha = soc.day({ date: "2026-03-02", seed: 2 });
const eski = new Set(kecha.of("flow").map((e) => e.dst));
for (const x of soc.net.beacons(day.events).filter((r) => r.clients <= 3)) {
  const nom = day.of("dns").find((e) => (e.data.answers as string[] | undefined)?.includes(x.dst) && e.src === x.src);
  const proxy = day.of("proxy").find((e) => e.src === x.src && e.dst === x.dst);
  console.log(x.src, "->", x.dst, `yangi: ${!eski.has(x.dst)}`);
  console.log("nom:", nom?.data.query, "toifa:", proxy?.data.category, "ball:", x.score);
}
console.log("minCount 100:", soc.net.beacons(day.events, { minCount: 100 }).filter((r) => r.clients === 1).length, "ta yakka mijozli natija");
```

```text
10.20.10.117 -> 203.0.113.45 yangi: true
nom: avtopark-hujjat.test toifa: newly-registered ball: 0.883
minCount 100: 0 ta yakka mijozli natija
```

Uch mustaqil belgi birga keldi: davriylik, yagona mijoz va yangi manzil (nomi yangi ro'yxatdan o'tgan toifada). Oxirgi qator esa parametrning narxini ko'rsatadi: `minCount` 100 qilinsa, 90 ta ulanishli kanal yo'qoladi. Chegarani tanlaganda oynada nechta ulanish bo'lishi mumkinligini hisoblang.

Bu natija ham hukm emas. Tahlilchi yozadi: "`ws-117` 05:16 dan 06:46 gacha (UTC) `203.0.113.45:443` ga medianasi 59.8 s bo'lgan intervalda 90 marta ulandi; nom `avtopark-hujjat.test`; mijoz bitta; jarayon hali tekshirilmagan". Keyingi qadam EDR yoki Sysmon'da shu ulanishni ochgan jarayonni topish (53-dars) va boshlanish sababini (pochta, yuklab olish) qidirish.

### Tanaffus va oyna

Ikki da'voni kichik sun'iy flow to'plamida tekshiramiz: mediana va MAD uyqu tanaffusiga chidamli, oyna uzunligi esa qaysi davr ko'rinishini belgilaydi. `10.20.10.104` har 60 soniyada ulanadi va o'rtada 40 daqiqa uxlaydi, `10.20.10.106` esa har 4 soatda bir marta ulanadi:

```soc run
const T = soc.time.parse("2026-03-02T00:00:00Z");
const oqim = (t: number, src: string, dst: string) => ({ d: soc.make.flow(t, src, dst, 443, { out: 500, in: 300 }) });
const uyqu = Array.from({ length: 30 }, (_, i) => oqim(T + i * 60 + (i >= 15 ? 2400 : 0), "10.20.10.104", "198.51.100.20"));
const siyrak = Array.from({ length: 42 }, (_, i) => oqim(T + i * 4 * 3600, "10.20.10.106", "198.51.100.30"));
const iv = uyqu.slice(1).map((x, i) => x.d.t - uyqu[i].d.t);
const orta = iv.reduce((a, b) => a + b, 0) / iv.length;
const ogish = Math.sqrt(iv.reduce((a, b) => a + (b - orta) ** 2, 0) / iv.length);
const s = soc.net.spread(iv);
console.log(`o'rtacha ${orta.toFixed(0)} s, standart og'ish ${ogish.toFixed(0)} s, mediana ${s.median} s, MAD ${s.mad} s`);
const hammasi = soc.dataset([...uyqu, ...siyrak]).events;
for (const kun of [1, 7]) {
  const r = soc.net.beacons(hammasi.filter((e) => e.t < T + kun * 86400));
  console.log(`${kun} kunlik oyna:`, r.map((x) => `${x.src} (${x.count} ta, ${x.interval} s)`).join(", "));
}
```

```text
o'rtacha 143 s, standart og'ish 438 s, mediana 60 s, MAD 0 s
1 kunlik oyna: 10.20.10.104 (30 ta, 60 s)
7 kunlik oyna: 10.20.10.106 (42 ta, 14400 s), 10.20.10.104 (30 ta, 60 s)
```

Bitta tanaffus o'rtachani 60 dan 143 soniyaga siljitdi va standart og'ishni o'rtachadan uch barobar katta qildi, mediana va MAD esa o'zgarmadi. Bir kunlik oynada siyrak ulanish atigi 6 ta, ya'ni standart `minCount` (10) dan kam va natijada yo'q. Yetti kunlik oynada u 42 ta ulanish va 14400 soniyalik interval bilan chiqadi. Himoyachi shu sababli qisqa va uzun oynali hisobni birga yuritadi.

### Mashq: tekshiruv navbati

```soc run
type Row = { dst: string; score: number; clients: number };

function navbat(rows: Row[], o: { minScore: number; maxClients: number; allow: string[] }): string[] {
  // TODO: mijozlar soni va istisnoni hisobga oling, takrorni tashlang, tartiblang
  return rows.filter((r) => r.score >= o.minScore).map((r) => r.dst);
}

const b = soc.net.beacons(soc.day({ scenarios: ["phishing-endpoint"] }).events);
console.log(navbat(b, { minScore: 0.8, maxClients: 3, allow: [] }));
```

```soc test
const r = (dst: string, score: number, clients: number) => ({ dst, score, clients });
const o = { minScore: 0.8, maxClients: 3, allow: ["198.51.100.9"] };
check("ko'p mijozli manzil chiqmaydi", () => navbat([r("a", 0.99, 22), r("b", 0.9, 1)], o).join() === "b");
check("past ball chiqmaydi", () => navbat([r("a", 0.79, 1)], o).length === 0);
check("istisno chiqmaydi", () => navbat([r("198.51.100.9", 0.95, 1)], o).length === 0);
check("kam mijozli oldinda, keyin ball", () => navbat([r("x", 0.99, 2), r("y", 0.85, 1), r("z", 0.95, 1)], o).join() === "z,y,x");
check("takror manzil bir marta", () => navbat([r("a", 0.9, 2), r("a", 0.95, 2)], o).length === 1);
check("kunlik logda faqat boshqaruv manzili", () => {
  const b = soc.net.beacons(soc.day({ scenarios: ["phishing-endpoint"] }).events);
  return navbat(b, o).join() === "203.0.113.45";
});
```

### Ko'r nuqtalarni yopish

Laboratoriyadagi hisob bitta oddiy kanalni topdi. Real tarmoqda uning ko'rmaydigan holatlari bor va har biriga himoyachining alohida javobi kerak:

- **Kanal ma'lum bulut xizmati ichida.** Manzil ko'p mijozli va "tanish" ko'rinadi. Javob: xizmat darajasida emas, akkaunt, jarayon va yuborilgan hajm darajasida tahlil (49-dars).
- **Manzillar almashib turadi.** Guruhlash kaliti nom yoki sertifikat bo'lsin; yangi ro'yxatdan o'tgan nomlar uchun alohida savol.
- **Ulanishlar kam.** Uzun oynali hisob va "birinchi marta ko'rilgan manzil" qoidasi.
- **Bitta doimiy ulanish.** Interval yo'q; `duration` va yo'nalishdagi hajm bo'yicha alohida hisob.
- **Log manbasi jim.** Proxy yoki sensor to'xtasa, qoida hech narsa topmaydi va bu "toza" kabi ko'rinadi. Manba sog'lig'i alerti shart (30-dars).

## Nimani o'lchash

- Qoida kuniga nechta nomzod beradi va ulardan nechtasi tasdiqlanadi (aniqlik, 34-dars).
- Qaysi qismi `clients`, qaysi qismi istisno bilan kesiladi va istisnolarning necha foizi muddati o'tgan.
- Sinov: ma'lum davriy zararsiz vazifa (masalan sog'liq tekshiruvi) logda paydo bo'ladimi, ya'ni hisob manbasi ishlayaptimi.

## Qachon qo'llamaslik kerak

**Ballni hukm deb olmang.** Yuqori ball faqat davriylik. Bloklash yoki host ajratish qarori jarayon, nom va boshlanish sababiga tayanadi.

**Istisnoni keng yozmang.** Manzil bo'yicha umrbod istisno shu manzilga keladigan har qanday hostni yashiradi. Host guruhi, port, kutilgan davr va ko'rib chiqish sanasini yozing.

**Ko'p mijozlilikni "xavfsiz" deb bilmang.** Bir necha hostni zararlagan hujum yoki buzilgan qonuniy yangilanish ham keng tarqalgan ko'rinadi. Shuning uchun yangi manzil va yangi nom savoli alohida yuradi.

**Faqat beaconing'ga tayanmang.** Qoida uzun tanaffusli, nodavriy yoki doimiy ochiq ulanishli kanalni yaxshi ko'rmaydi. Himoyani uzun ulanishlar (`duration`), kamyob yangi manzillar, DNS tahlili (46-dars) va host telemetriyasi to'ldiradi.

**Shifrlangan trafikda mazmunni taxmin qilmang.** Hisobotda "davriy ulanish" yozing, "buyruq qabul qilgan" deb emas: buni tarmoq ko'rsatmaydi.

## Amalda nima qilish kerak

- Flow yoki proxy logidan kunlik beacon hisobini ishga tushiring va natijani `clients` va yangilik bo'yicha saralang.
- Qisqa va uzun oynali ikkita qoidani alohida baholang.
- Tanish davriy xizmatlarni inventar qiling: nom, egasi, davr, hajm.
- Nomzodga kontekst avtomatik qo'shilsin: DNS javobi, proxy toifasi, birinchi ko'rilgan vaqt, host egasi.
- Eskalatsiya mezoni: davriylik, yagona yoki kamyob mijoz va yangi manzil birga bo'lsa, host tekshiruviga o'tkazing.

## Xulosa

- Beaconing ikki o'lchovdan boshlanadi: interval va hajm qanchalik barqaror.
- Mediana va MAD bitta katta tanaffusga o'rtacha va standart og'ishdan chidamliroq.
- Laboratoriyada zararsiz telemetriya haqiqiy kanaldan yuqori ball oldi: farqni mijozlar soni, yangilik va nom berdi.
- Oyna va `minCount` qaysi davrlar ko'rinishini belgilaydi; bitta qoida hamma davrni qamramaydi.
- Natija tekshiruv navbati: jarayon va boshlanish sababi topilmaguncha xulosa "davriy ulanish" bo'lib qoladi.
