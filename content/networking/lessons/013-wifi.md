---
n: 13
slug: wifi
title: "Wi-Fi (802.11): CSMA/CA, kanallar, nega Wi-Fi'da latency o'zgaruvchan"
summary: "Wi-Fi umumiy efirda ishlaydi: bir kanalda bir vaqtda faqat bitta qurilma uzata oladi, to'qnashuvni esa uzatuvchi eshita olmaydi. Shuning uchun Wi-Fi CSMA/CA ishlatadi: efir bo'sh bo'lishini kutish, tasodifiy backoff, har frame'dan keyin ACK va javob kelmasa contention window'ni ikki barobarlash. Backoff algoritmi net.prng bilan modellashtiriladi: stansiyalar soni o'sishi bilan to'qnashuv va p99 kechikish o'sishi, interferensiya sabab tail latency, sekin mijoz butun AP'ning tezligini tushirishi (airtime) o'lchanadi. Kanal rejasi, hidden node, RTS/CTS va backend uchun amaliy xulosalar beriladi."
duration: 50
sources:
  - id: ieee-80211
    note: "IEEE 802.11 MAC: DCF (CSMA/CA), ACK, backoff, RTS/CTS, kanallar. Standart pullik va bu muhitda mahalliy nusxasi yo'q: darsdagi vaqt parametrlari standart qiymati sifatida emas, o'quv modelining parametrlari sifatida berilgan"
  - id: kurose
    note: "Wireless va mobile networks bobi: 802.11 arxitekturasi (BSS, access point), CSMA/CA, to'qnashuvni aniqlay olmaslik, ACK, RTS/CTS, hidden terminal muammosi"
quiz:
  - q: "Ethernet'dagi CSMA/CD'da uzatuvchi to'qnashuvni uzatish paytida aniqlaydi va to'xtaydi. Wi-Fi'da esa CSMA/CA ishlatiladi. Asosiy sabab nima?"
    options:
      - "Wi-Fi radio uzatuvchisi o'z signalini uzatish vaqtida eshita olmaydi (o'z signali boshqa signalni bosib ketadi), shuning uchun to'qnashuvni aniqlab bo'lmaydi va uni oldindan kamaytirish hamda ACK bilan tasdiqlash kerak"
      - "Wi-Fi'da to'qnashuv umuman bo'lmaydi, shuning uchun tekshirish ham kerak emas"
      - "CSMA/CA tezroq, chunki u har frame'dan keyin ACK kutmaydi"
      - "Wi-Fi faqat bitta qurilma bilan ishlaydi, shuning uchun navbat kerak emas"
    answer: 0
    explain: "Radio'da uzatayotgan antenna o'z signalini juda kuchli eshitadi, shuning uchun boshqa uzatuvchini aniqlay olmaydi. Shu sababli to'qnashuvdan qochish (avoidance) ishlatiladi: efir bo'shashini kutish, tasodifiy backoff va har unicast frame uchun ACK. ACK kelmasa, uzatuvchi frame yo'qolgan deb hisoblab, qayta urinadi."
  - q: "Model natijasiga ko'ra bitta kanalda 1 stansiya bo'lganda p99 kechikish 0.53 ms, 40 ta stansiya bo'lganda 294 ms. Nega o'rtacha kechikish ham, p99 ham o'sdi?"
    options:
      - "Stansiyalar ko'paygani sari har biri tezroq uzata boshlaydi va navbatni tiqadi"
      - "Efir bitta, ko'p stansiya bir vaqtda uzatmoqchi: har biri boshqalarning frame'larini kutadi, to'qnashganlar esa contention window'ini ikki barobarlab, tasodifiy uzoq backoff tanlaydi, shuning uchun ba'zi frame'lar uzoq kutadi (tail)"
      - "Har stansiya uchun alohida kanal ajratiladi va u sekinlashadi"
      - "Backoff hisoblagichi stansiyalar soniga proporsional kamayadi"
    answer: 1
    explain: "Umumiy efirda har muvaffaqiyatli uzatish boshqalarni kutdiradi, to'qnashuvdan keyin esa contention window ikki barobar oshadi va backoff kattaroq oraliqdan tanlanadi. Natijada o'rtacha ham, ayniqsa p99 ham o'sadi: ba'zi frame bir necha to'qnashuvdan keyin uzoq kutadi."
  - q: "AP'ga 54 Mbit/s tezlikda ulangan mijoz va 6 Mbit/s tezlikda ulangan mijoz bor, ikkalasi ham doimiy yuklaydi. Modelda ularning amaldagi tezligi nega teng (5.4 Mbit/s) bo'lib chiqdi?"
    options:
      - "AP har mijozga bir xil tezlik beradi, chunki u shunday sozlangan"
      - "DCF har frame'ga teng imkoniyat beradi: ikki mijoz navbat bilan bittadan frame yuboradi; sekin mijozning frame'i efirni 9 barobar uzoqroq band qiladi, shuning uchun tez mijoz ham sekin mijozning tezligiga tushadi"
      - "54 Mbit/s mijoz 6 Mbit/s mijozni kutib turish uchun ataylab sekinlashtiriladi"
      - "Tezlik frame o'lchamiga bog'liq, o'lcham esa teng"
    answer: 1
    explain: "Bu 'performance anomaly': uzatish imkoniyati frame bo'yicha teng, efir vaqti esa teng emas. 1500 baytli frame 54 Mbit/s da 222 mikrosekund, 6 Mbit/s da 2000 mikrosekund band qiladi. Har davrada ikkala frame ketadi, shuning uchun ikkalasi ham 12000 bit / 2222 mikrosekund = 5.4 Mbit/s oladi."
  - q: "Ofisda uchta AP 2.4 GHz diapazonida 1, 3 va 5 kanallarda ishlaydi. Nega bu 1, 6, 11 kanal rejasidan yomon?"
    options:
      - "1, 3, 5 kanallar yuqori chastotalarda va signali sust"
      - "Kanal raqamlari faqat toq bo'lishi kerak"
      - "Ular har biri boshqasiga qisman kesishadi (markazlar 10 MHz uzoqlikda, kenglik esa 20 MHz atrofida): qo'shni AP'lar bir-birini 'shovqin' sifatida eshitadi va ACK, backoff mexanizmi ishlamaydi; 1, 6, 11 esa kesishmaydi va qo'shni kanallardagi AP'lar bir-birining frame'ini dekodlab, navbatni kelishib ishlay oladi"
      - "Bir AP faqat bitta toq kanalda ishlay oladi"
    answer: 2
    explain: "Kesishgan kanalda boshqa AP'ning signali dekodlanmaydi, shunchaki shovqin bo'lib, efirni band qiladi va frame'larni buzadi. Bir xil kanalda esa AP'lar bir-birini dekodlab, CSMA/CA orqali navbatlashadi (samaradorlik pasayadi, lekin tartibli). Shuning uchun 2.4 GHz'da kesishmaydigan 1, 6, 11 tanlanadi."
  - q: "Backend servis Wi-Fi orqali ulangan terminallardan GPS telemetriyasini oladi. Ko'p terminal bir xonada, p50 latency 4 ms, lekin p99 150 ms, vaqti-vaqti bilan timeout. Qaysi birinchi tekshiruv mantiqiy?"
    options:
      - "TCP window'ini oshirish"
      - "DNS cache'ni tozalash"
      - "Kanalning band bo'lish foizi (airtime utilization), retry foizi va signal darajasini AP tomonda ko'rish: kechikish dumining sababi odatda Wi-Fi retry va kanal bandligi"
      - "Server tomonda MTU'ni 9000 ga o'tkazish"
    answer: 2
    explain: "Bir xil p50 va katta p99 - klassik Wi-Fi belgisi: ko'pchilik frame darhol ketadi, lekin to'qnashuv va interferensiyadan keyin qayta uzatiladigan frame'lar uzoq backoff kutadi. AP statistikasi (retry, channel utilization, RSSI) sababni ko'rsatadi."
  - q: "Hidden node muammosi nima?"
    options:
      - "Ikki mijoz AP'ni eshitadi, lekin bir-birini eshitmaydi: ular bir vaqtda uzatib, AP'da to'qnashadi, buni ular carrier sense bilan sezmaydi"
      - "AP SSID'ni yashiradi"
      - "Mijoz shifrlangan frame'ni ochib bo'lmaydi"
      - "Kanal ro'yxatida ba'zi kanallar ko'rinmaydi"
    answer: 0
    explain: "Carrier sense faqat uzatuvchi eshita oladigan qurilmalar uchun ishlaydi. Agar ikkita mijoz bir-biridan uzoq (yoki orada to'siq) bo'lsa, ular bir-birining uzatishini eshitmaydi va AP'ga bir vaqtda uzatadi. RTS/CTS bu holatda yordam beradi: AP'ning CTS xabarini ikkala mijoz eshitadi va navbatni kutadi."
task:
  title: "CSMA/CA backoff modeli"
  prompt: |
    Slotli CSMA/CA modelini yakunlang. Ikki funksiyani yozing:

    - `cwFor(retry)` - `retry`-chi qayta urinishdagi contention window: boshlang'ich 15 (`CW_MIN`), har qayta urinishda `2 * (cw + 1) - 1` (15, 31, 63, ...), lekin `CW_MAX` (1023) dan oshmaydi.
    - `contend(counters)` - har stansiyaning backoff hisoblagichi massivi (faol bo'lmagan stansiyada `Infinity`). Eng kichik qiymatni topadi: `idle` shu qiymat (hamma kutgan bo'sh slotlar soni), `tx` esa hisoblagichi shu qiymatga teng stansiyalar indekslari (bir nechta bo'lsa, to'qnashuv).

    Tayyor `simulate(n, frames, seed)` shu funksiyalarni ishlatadi: har stansiya `frames` ta frame yuboradi; to'qnashganda `retry` oshadi va yangi backoff `cwFor(retry)` oralig'idan tanlanadi. Testlar funksiyalar va umumiy xatti-harakatni (to'qnashuvlar stansiyalar soniga qarab o'sishini) tekshiradi.
  lang: ts
  starter: |
    const CW_MIN = 15, CW_MAX = 1023;

    // retry-chi urinish uchun contention window: 15, 31, 63, ... va CW_MAX dan oshmaydi.
    function cwFor(retry: number): number {
      // TODO
      return CW_MIN;
    }

    // Eng kichik hisoblagichni topadi: idle - bo'sh slotlar soni, tx - shu hisoblagichli stansiyalar indekslari.
    function contend(counters: number[]): { idle: number; tx: number[] } {
      // TODO
      return { idle: 0, tx: [] };
    }

    function simulate(n: number, frames: number, seed: number) {
      const rnd = net.prng(seed);
      const retry: number[] = Array(n).fill(0), left: number[] = Array(n).fill(frames);
      const draw = (i: number) => Math.floor(rnd() * (cwFor(retry[i]) + 1));
      const counters = Array.from({ length: n }, (_, i) => draw(i));
      let successes = 0, collisions = 0, slots = 0;
      for (let guard = 0; guard < 1e6 && left.some((x) => x > 0); guard++) {
        const { idle, tx } = contend(counters);
        slots += idle;
        for (let i = 0; i < n; i++) counters[i] -= idle;
        if (tx.length === 1) {
          const i = tx[0];
          successes++; left[i]--; retry[i] = 0;
          counters[i] = left[i] > 0 ? draw(i) : Infinity;
        } else if (tx.length > 1) {
          collisions++;
          for (const i of tx) { retry[i]++; counters[i] = draw(i); }
        }
      }
      return { successes, collisions, slots };
    }

    console.log([0, 1, 2, 6, 7].map(cwFor));
    console.log(contend([5, 3, 9]), contend([4, 4, 7]));
    console.log(simulate(5, 100, 1));
  solution: |
    const CW_MIN = 15, CW_MAX = 1023;

    // retry-chi urinish uchun contention window: 15, 31, 63, ... va CW_MAX dan oshmaydi.
    function cwFor(retry: number): number {
      let cw = CW_MIN;
      for (let k = 0; k < retry; k++) cw = Math.min(2 * (cw + 1) - 1, CW_MAX);
      return cw;
    }

    // Eng kichik hisoblagichni topadi: idle - bo'sh slotlar soni, tx - shu hisoblagichli stansiyalar indekslari.
    function contend(counters: number[]): { idle: number; tx: number[] } {
      const idle = Math.min(...counters);
      const tx: number[] = [];
      counters.forEach((c, i) => { if (c === idle) tx.push(i); });
      return { idle, tx };
    }

    function simulate(n: number, frames: number, seed: number) {
      const rnd = net.prng(seed);
      const retry: number[] = Array(n).fill(0), left: number[] = Array(n).fill(frames);
      const draw = (i: number) => Math.floor(rnd() * (cwFor(retry[i]) + 1));
      const counters = Array.from({ length: n }, (_, i) => draw(i));
      let successes = 0, collisions = 0, slots = 0;
      for (let guard = 0; guard < 1e6 && left.some((x) => x > 0); guard++) {
        const { idle, tx } = contend(counters);
        slots += idle;
        for (let i = 0; i < n; i++) counters[i] -= idle;
        if (tx.length === 1) {
          const i = tx[0];
          successes++; left[i]--; retry[i] = 0;
          counters[i] = left[i] > 0 ? draw(i) : Infinity;
        } else if (tx.length > 1) {
          collisions++;
          for (const i of tx) { retry[i]++; counters[i] = draw(i); }
        }
      }
      return { successes, collisions, slots };
    }

    console.log([0, 1, 2, 6, 7].map(cwFor));
    console.log(contend([5, 3, 9]), contend([4, 4, 7]));
    console.log(simulate(5, 100, 1));
  solutionNotes: |
    - `cwFor` har qayta urinishda oynani ikki barobarlaydi: `2 * (cw + 1) - 1` qiymatlarni `2^k - 1` ko'rinishida saqlaydi (15, 31, 63 ...), `CW_MAX` esa o'sishni to'xtatadi. Shuning uchun 6-urinishdan keyin hamma qiymat 1023.
    - `contend` bir vaqtda hamma stansiyaning hisoblagichini kuzatadi: efir bo'sh bo'lgan har slotda hamma hisoblagich 1 ga kamayadi, eng kichigi birinchi nolga yetadi. `idle` shu minimum qiymatning o'zi, `tx` - minimumga teng barcha stansiya. Bir nechta bo'lsa, ular aynan bir slotda uzata boshlaydi: to'qnashuv.
    - `Infinity` tugatgan stansiyani chiqarib tashlaydi: u minimum bo'la olmaydi va `Infinity - idle` yana `Infinity` bo'ladi.
    - Contention window'ning ikki barobarlanishi to'qnashuvdan keyin qayta to'qnashish ehtimolini kamaytiradi, lekin uzatuvchining kutishini uzaytiradi: ko'p stansiyada delay'ning dumi (tail) shundan.
  checklist:
    - "cwFor 15 dan boshlanib, har urinishda 2*(cw+1)-1 bilan o'sadi va 1023 da to'xtaydi"
    - "contend eng kichik hisoblagichni va unga teng hamma indekslarni qaytaradi"
    - "Faol bo'lmagan stansiya (Infinity) hisobga olinmaydi"
    - "Bitta stansiyada to'qnashuv yo'q, ko'p stansiyada to'qnashuvlar ulushi o'sadi"
---

## Muammo

Ofisdagi planshetlar va noutbuklar Wi-Fi orqali ichki API'ga ulangan. Server tomonda hammasi ko'rinishi yaxshi: CPU bo'sh, ma'lumotlar bazasi tez. Lekin monitoringda p50 latency 4 ms, p99 esa 150 ms ga chiqadi, vaqti-vaqti bilan so'rov timeout bo'ladi. Xuddi shu qurilma Ethernet kabeliga ulansa, kechikish barqaror. Ofis to'lgan soatlarda muammo kuchayadi, bo'sh soatlarda yo'qoladi. Ba'zan telefon bilan ulangan haydovchining GPS yuboruvchisi shunchaki jim qoladi.

Ethernet'da link ikki nuqta orasidagi alohida kabel (switch ham har port'ga alohida yo'l beradi). Wi-Fi'da esa efir umumiy: bir kanalda ishlaydigan hamma qurilma bitta "simni" bo'lishadi va bir vaqtda faqat bittasi uzata oladi. Bu darsning savoli: bu umumiy efirni qanday bo'lishadi va nega bu kechikishni oldindan aytib bo'lmaydigan qiladi.

## Asosiy g'oya

### Umumiy efir va to'qnashuv

Wi-Fi (IEEE 802.11) radio kanalda ishlaydi. Access point (AP) va unga ulangan mijozlar (bir guruhi BSS deyiladi) bitta chastota kanalida uzatadi. Ikki qurilma bir vaqtda uzatsa, qabul qiluvchi signalni dekodlay olmaydi: bu to'qnashuv. Ethernet'ning eski umumiy muhitida (CSMA/CD) uzatuvchi to'qnashuvni uzatish paytida eshitib, to'xtardi. Radio'da bu imkonsiz: uzatayotgan antenna o'z signalini boshqasidan ming marta kuchli eshitadi va o'zidan boshqa uzatuvchini aniqlay olmaydi. Shuning uchun to'qnashuvni aniqlash o'rniga oldini olish (avoidance) va natijani tasdiqlash qo'llaniladi.

### CSMA/CA qadamlari

Wi-Fi'ning asosiy kirish usuli (DCF) shunday ishlaydi, mexanizm nomi **CSMA/CA** (carrier sense multiple access with collision avoidance):

1. **Carrier sense.** Uzatishdan oldin stansiya efirni tinglaydi. Band bo'lsa, kutadi.
2. **Interframe space.** Efir bo'shagach, stansiya qisqa belgilangan muddat (DIFS) kutadi: bu muddat javob xabarlari (ACK, SIFS bilan) uchun kafolat.
3. **Backoff.** Efir bo'sh bo'lsa ham stansiya darhol uzatmaydi: `0..CW` oralig'idan tasodifiy son tanlaydi va shuncha bo'sh slot kutadi. Hisoblagich faqat efir bo'sh bo'lgan slotlarda kamayadi; kimdir uzatsa, u to'xtab turadi. Nolga yetgach uzatadi. Tasodifiy kutish ikki stansiyaning aynan bir paytda boshlashini kamaytiradi.
4. **ACK.** Qabul qiluvchi unicast frame'ni to'g'ri olsa, SIFS (DIFS'dan qisqa) kutib, ACK yuboradi. ACK kelmasa, uzatuvchi frame yo'qoldi deb hisoblaydi (to'qnashuv yoki shovqin farqlanmaydi).
5. **Qayta urinish.** Har muvaffaqiyatsizlikda **contention window** (CW) ikki barobar oshadi (eng ko'pi bilan CWmax gacha) va yangi backoff shu kattaroq oraliqdan tanlanadi. Qayta urinishlar soni cheklangan: limitdan keyin frame tashlanadi. Muvaffaqiyatdan keyin CW boshlang'ich qiymatga qaytadi.

Bu algoritm Ethernet'ning exponential backoff'iga o'xshaydi, lekin farq muhim: Ethernet to'qnashuvni uzatish paytida sezadi, Wi-Fi esa faqat ACK yo'qligidan. Shu sababli har frame uchun ACK Wi-Fi'ning qatlam darajasida ishonchlilik mexanizmi: TCP'dan pastroqda, link ichida qayta uzatish.

```mermaid
sequenceDiagram
  participant S as mijoz
  participant E as efir
  participant A as AP
  S->>E: efir bo'shligini tinglaydi (DIFS)
  S->>S: backoff: tasodifiy slotlar kutadi
  S->>A: data frame
  A->>S: ACK (SIFS dan keyin)
  Note over S,A: ACK kelmasa: CW ikki barobar, yangi backoff, qayta uzatish
```

### Latency nega o'zgaruvchan

Yuqoridagi mexanizm bir necha manbadan kechikish o'zgaruvchanligini beradi:

- **Efirni kutish.** Boshqalar uzatayotganda sizning navbatingiz kutadi. Qancha ko'p qurilma, shuncha ko'p kutish.
- **Backoff.** O'zi tasodifiy: har frame uchun boshqacha.
- **To'qnashuv va qayta uzatish.** Har muvaffaqiyatsizlik CW'ni ikki barobarlab, kutishni uzaytiradi.
- **Interferensiya.** Qo'shni AP'lar, mikroto'lqinli pech, Bluetooth, devor ortidagi signal: frame buziladi, ACK kelmaydi, qayta uzatiladi. Ethernet'da bunday narsa deyarli yo'q, shuning uchun p99 va p50 orasida katta tafovut Wi-Fi uchun xos.
- **Tezlikni moslashtirish.** Signal pasayganda qurilma modulyatsiyani sekinroq va ishonchlirog'iga o'tkazadi, frame efirni uzoqroq band qiladi.

Shu sabab Wi-Fi orqali o'lchangan RTT'ning o'rtachasi yaxshi, lekin quyrug'i (tail) yomon ko'rinadi.

## Chuqurroq: kanal, hidden node va airtime

### Kanallar va kesishish

Wi-Fi bir nechta chastota diapazonida ishlaydi (2.4 GHz, 5 GHz va yangi diapazonlar). Har diapazon kanallarga bo'lingan. 2.4 GHz'da qo'shni kanal markazlari bir-biridan 5 MHz uzoqlikda, signal kengligi esa 20 MHz atrofida, shuning uchun qo'shni raqamli kanallar bir-biriga qisman kesishadi. Kesishmaydigan to'plam hosil qilish uchun kamida 20 MHz oraliq kerak, ya'ni har beshinchi kanal: 1, 6 va 11. Quyida bu oddiy arifmetikadan hisoblanadi (5 MHz oraliq va 20 MHz kenglik taxminlari ostida; real kanal ro'yxati va kengligi regulyator va standartga bog'liq, uni qurilmangizda tekshiring).

Muhim farq: **bir xil** kanaldagi AP'lar bir-birini dekodlay oladi va CSMA/CA orqali navbatlashadi, bu samaradorlikni pasaytiradi, lekin tartibli. **Kesishgan** (qo'shni) kanaldagi AP'lar esa bir-birining frame'larini dekodlay olmaydi: signal shunchaki shovqin, efir band va frame'lar buziladi. Shuning uchun rejalashtirishda ham kesishmaydigan kanallar yoki aniq bir xil kanal tanlanadi, oraliq variantlar yomon.

### Hidden node va RTS/CTS

Carrier sense faqat uzatuvchi eshita oladigan qurilmalarga ishlaydi. Ikki mijoz AP'ning ikki chetida bo'lsa, ikkalasi AP'ni eshitadi, lekin bir-birini eshitmaydi: ikkalasi "efir bo'sh" deb o'ylab bir vaqtda uzatadi va AP'da to'qnashadi. Bu **hidden node** muammosi. Yechim: uzatishdan oldin RTS (request to send) yuborib, AP'dan CTS (clear to send) olish. AP'ning CTS xabarini ikkala mijoz eshitadi va belgilangan vaqt davomida kutadi. RTS/CTS qo'shimcha xabarlar hisobiga ishlaydi, shuning uchun odatda faqat katta frame'lar uchun yoqiladi.

### Airtime

Wi-Fi'da resurs "Mbit/s" emas, efir vaqti (**airtime**). Frame efirni `bit / tezlik` vaqt band qiladi: 1500 bayt (12000 bit) 54 Mbit/s da 222 mikrosekund, 6 Mbit/s da 2000 mikrosekund. DCF har frame'ga teng imkoniyat beradi, vaqtga emas. Natijada bitta sekin mijoz (zaif signal, uzoq masofa) butun kanalning vaqtini yeb qo'yadi va tez mijozlarning haqiqiy tezligini ham tushiradi. Bu hodisa ko'pincha performance anomaly deb ataladi. Zamonaviy AP'larda airtime fairness (vaqt bo'yicha adolat) rejimi shu sababli bor.

## Misol: o'quv modeli

Quyidagi model slotli CSMA/CA'ni `net.prng` bilan qaytaradi. Parametrlar standart qiymatlari emas, o'quv uchun tanlangan: slot 9 mikrosekund, SIFS 16, DIFS = SIFS + 2 * slot, 1500 baytli frame efirda 300 mikrosekund, ACK 40, CW 15 dan 1023 gacha, 7 marta qayta uringandan keyin frame tashlanadi. Haqiqiy qiymatlar PHY'ga bog'liq, ularni IEEE 802.11 matnidan tekshirish kerak. Bu natijalar real Wi-Fi o'lchovi emas, model natijasi.

### Stansiyalar soni

Har stansiya 200 ta frame yuboradi, hamma doim uzatishga tayyor (to'yingan trafik). Kechikish: frame navbat boshiga kelgan paytdan muvaffaqiyatli ACK'gacha.

```net run
const SLOT = 9, SIFS = 16, DIFS = SIFS + 2 * SLOT; // mikrosekund (model)
const DATA = 300, ACK = 40;
const T_OK = DATA + SIFS + ACK + DIFS; // muvaffaqiyatli almashinuv efirni band qilgan vaqt
const T_COL = DATA + DIFS;             // to'qnashuv: ACK kelmaydi
const CW_MIN = 15, CW_MAX = 1023, RETRY_LIMIT = 7;

function run(n: number, frames: number, seed: number, pErr = 0) {
  const rnd = net.prng(seed);
  const cw = Array(n).fill(CW_MIN), retry = Array(n).fill(0), left = Array(n).fill(frames);
  const cnt = Array.from({ length: n }, () => Math.floor(rnd() * (CW_MIN + 1)));
  const start = Array(n).fill(0);
  let t = 0, collisions = 0, attempts = 0, dropped = 0;
  const delays: number[] = [];
  const redraw = (i: number) => { cnt[i] = Math.floor(rnd() * (cw[i] + 1)); };
  const finish = (i: number) => { left[i]--; retry[i] = 0; cw[i] = CW_MIN; start[i] = t; redraw(i); };
  while (left.some((x) => x > 0)) {
    let min = Infinity;
    for (let i = 0; i < n; i++) if (left[i] > 0) min = Math.min(min, cnt[i]);
    t += min * SLOT;
    const tx: number[] = [];
    for (let i = 0; i < n; i++) if (left[i] > 0) { cnt[i] -= min; if (cnt[i] === 0) tx.push(i); }
    attempts += tx.length;
    const ok = tx.length === 1 && rnd() >= pErr; // pErr: interferensiya sabab yo'qolish
    t += ok ? T_OK : T_COL;
    if (ok) { delays.push(t - start[tx[0]]); finish(tx[0]); continue; }
    if (tx.length > 1) collisions++;
    for (const i of tx) {
      if (++retry[i] > RETRY_LIMIT) { dropped++; finish(i); continue; }
      cw[i] = Math.min(2 * (cw[i] + 1) - 1, CW_MAX);
      redraw(i);
    }
  }
  return { collisions, attempts, dropped, delays, endUs: t };
}
const pct = (a: number[], p: number) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const ms = (us: number) => +(us / 1000).toFixed(2);

const rows = [1, 2, 5, 10, 20, 40].map((n) => {
  const r = run(n, 200, 7);
  return {
    stations: n,
    collisions: r.collisions,
    "collision_%": +((100 * r.collisions) / r.attempts).toFixed(1),
    mean_ms: ms(r.delays.reduce((s, x) => s + x, 0) / r.delays.length),
    p99_ms: ms(pct(r.delays, 0.99)),
    "total_Mbit/s": +((r.delays.length * 1500 * 8) / r.endUs).toFixed(1),
  };
});
net.table(rows);
console.log("DIFS =", DIFS, "us; T_OK =", T_OK, "us");
```

```text
 stations | collisions | collision_% | mean_ms | p99_ms | total_Mbit/s
----------+------------+-------------+---------+--------+--------------
 1        | 0          | 0           | 0.46    | 0.53   | 26.2
 2        | 20         | 4.5         | 0.88    | 2.33   | 26.4
 5        | 161        | 12.1        | 2.11    | 12.61  | 25
 10       | 507        | 16.3        | 4.49    | 52.31  | 23.9
 20       | 1401       | 19.7        | 8.55    | 112.03 | 22.6
 40       | 4088       | 23.5        | 17.18   | 294.68 | 20.5
DIFS = 34 us; T_OK = 390 us
```

Bitta stansiyada to'qnashuv yo'q va kechikish deyarli doimiy: p99 0.53 ms. Stansiyalar ko'paygani sari to'qnashuvlar ulushi 4.5% dan 23.5% gacha o'sadi, o'rtacha kechikish 0.46 ms dan 17.18 ms gacha, p99 esa 0.53 ms dan 294.68 ms gacha. Dum o'rtachadan ancha tezroq o'sadi, chunki to'qnashgan frame'lar contention window'ni ikki barobarlab uzoq kutadi. Yig'indi o'tkazish qobiliyati ham pasayadi (26.2 dan 20.5 Mbit/s ga): efirning bir qismi to'qnashuvlarga ketadi.

### Interferensiya: bitta stansiya, lekin shovqin

Endi faqat bitta stansiya, to'qnashuv yo'q. Har uzatish `pErr` ehtimol bilan buziladi (qo'shni AP yoki shovqin), ACK kelmaydi va qayta uzatish kerak. Qolgan parametrlar oldingi blokniki bilan bir xil.

```net run
const SLOT = 9, SIFS = 16, DIFS = SIFS + 2 * SLOT;
const DATA = 300, ACK = 40;
const T_OK = DATA + SIFS + ACK + DIFS, T_COL = DATA + DIFS;
const CW_MIN = 15, CW_MAX = 1023, RETRY_LIMIT = 7;

function single(frames: number, seed: number, pErr: number) {
  const rnd = net.prng(seed);
  let t = 0, dropped = 0;
  const delays: number[] = [];
  for (let f = 0; f < frames; f++) {
    const start = t;
    let cw = CW_MIN;
    for (let retry = 0; ; retry++) {
      t += Math.floor(rnd() * (cw + 1)) * SLOT;
      if (rnd() >= pErr) { t += T_OK; delays.push(t - start); break; }
      t += T_COL;
      if (retry + 1 > RETRY_LIMIT) { dropped++; break; }
      cw = Math.min(2 * (cw + 1) - 1, CW_MAX);
    }
  }
  return { delays, dropped };
}
const pct = (a: number[], p: number) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const ms = (us: number) => +(us / 1000).toFixed(2);

const rows = [0, 0.1, 0.3, 0.5].map((p) => {
  const r = single(2000, 3, p);
  return { xato_ehtimoli: p, p50_ms: ms(pct(r.delays, 0.5)), p99_ms: ms(pct(r.delays, 0.99)), max_ms: ms(Math.max(...r.delays)), tashlangan: r.dropped };
});
net.table(rows);
```

```text
 xato_ehtimoli | p50_ms | p99_ms | max_ms | tashlangan
---------------+--------+--------+--------+------------
 0             | 0.46   | 0.53   | 0.53   | 0
 0.1           | 0.47   | 1.46   | 2.17   | 0
 0.3           | 0.49   | 2.6    | 14.73  | 0
 0.5           | 0.79   | 8.68   | 20.62  | 8
```

Xato ehtimoli 10% bo'lganda p50 deyarli o'zgarmaydi (0.47 ms), lekin p99 1.46 ms ga, 30% da 2.6 ms ga, 50% da 8.68 ms ga o'sadi va 8 ta frame qayta urinish limitidan keyin tashlandi. Aynan shu "p50 yaxshi, p99 yomon" ko'rinishi Wi-Fi uchun xos: ko'pchilik frame birinchi urinishda o'tadi, lekin buzilganlari uzoq backoff kutadi. Tashlangan frame ustidagi TCP esa uni o'zi qayta yuboradi (44-darsda batafsil), bu yana ko'proq kechikish qo'shadi.

### Sekin mijoz hammani sekinlashtiradi

```net run
// DCF har frame'ga teng imkoniyat beradi: ikki mijoz bittadan frame navbatma-navbat yuboradi.
const rates = [54, 6]; // Mbit/s (fizik tezlik)
const bits = 1500 * 8;
const airtime = rates.map((r) => bits / r); // bir frame efirni band qilgan mikrosekund
const round = airtime.reduce((s, x) => s + x, 0); // ikkala mijoz bittadan yuborguncha
const rows = rates.map((r, i) => ({
  rate_Mbit_s: r,
  frame_efir_us: +airtime[i].toFixed(0),
  amalda_Mbit_s: +(bits / round).toFixed(2),
  efir_ulushi_pct: +((100 * airtime[i]) / round).toFixed(0),
}));
net.table(rows);
console.log("yolg'iz 54 Mbit/s mijoz:", (bits / airtime[0]).toFixed(1), "Mbit/s (protokol overhead'siz)");
```

```text
 rate_Mbit_s | frame_efir_us | amalda_Mbit_s | efir_ulushi_pct
-------------+---------------+---------------+-----------------
 54          | 222           | 5.4           | 10
 6           | 2000          | 5.4           | 90
yolg'iz 54 Mbit/s mijoz: 54.0 Mbit/s (protokol overhead'siz)
```

Ikkala mijoz ham 5.4 Mbit/s oladi, yolg'iz 54 Mbit/s mijoz esa protokol overhead'isiz 54 Mbit/s olgan bo'lardi. Sekin mijoz efir vaqtining 90% ini yeb qo'ydi. Bu protokol overhead'i hisobga olinmagan sodda hisob, lekin tartibni to'g'ri ko'rsatadi: bitta zaif signalli mijoz butun BSS'ning tezligini belgilashi mumkin.

### Mashq: backoff va to'qnashuv

Contention window va kim uzatishini aniqlovchi qadam sizning kodingiz, `simulate` esa tayyor. Natijada stansiyalar soni oshganda to'qnashuvlar o'sishini o'zingiz ko'rasiz.

```net run
const CW_MIN = 15, CW_MAX = 1023;

// retry-chi urinish uchun contention window: 15, 31, 63, ... va CW_MAX dan oshmaydi.
function cwFor(retry: number): number {
  // TODO
  return CW_MIN;
}

// Eng kichik hisoblagichni topadi: idle - bo'sh slotlar soni, tx - shu hisoblagichli stansiyalar indekslari.
function contend(counters: number[]): { idle: number; tx: number[] } {
  // TODO
  return { idle: 0, tx: [] };
}

function simulate(n: number, frames: number, seed: number) {
  const rnd = net.prng(seed);
  const retry: number[] = Array(n).fill(0), left: number[] = Array(n).fill(frames);
  const draw = (i: number) => Math.floor(rnd() * (cwFor(retry[i]) + 1));
  const counters = Array.from({ length: n }, (_, i) => draw(i));
  let successes = 0, collisions = 0, slots = 0;
  for (let guard = 0; guard < 1e6 && left.some((x) => x > 0); guard++) {
    const { idle, tx } = contend(counters);
    slots += idle;
    for (let i = 0; i < n; i++) counters[i] -= idle;
    if (tx.length === 1) {
      const i = tx[0];
      successes++; left[i]--; retry[i] = 0;
      counters[i] = left[i] > 0 ? draw(i) : Infinity;
    } else if (tx.length > 1) {
      collisions++;
      for (const i of tx) { retry[i]++; counters[i] = draw(i); }
    }
  }
  return { successes, collisions, slots };
}

console.log([0, 1, 2, 6, 7].map(cwFor));
console.log(contend([5, 3, 9]), contend([4, 4, 7]));
console.log(simulate(5, 100, 1));
```

```net test
check("cwFor: 15, 31, 63, ... 1023", () => [0, 1, 2, 3, 4, 5, 6].map(cwFor).join() === "15,31,63,127,255,511,1023");
check("cwFor 1023 dan oshmaydi", () => cwFor(7) === 1023 && cwFor(12) === 1023);
check("contend: eng kichik hisoblagich yutadi", () => { const r = contend([5, 3, 9]); return r.idle === 3 && r.tx.join() === "1"; });
check("contend: teng hisoblagichlar to'qnashuv beradi, Infinity hisobga olinmaydi", () => {
  const a = contend([4, 4, 7]), b = contend([Infinity, 2, Infinity, 2]);
  return a.tx.join() === "0,1" && a.idle === 4 && b.tx.join() === "1,3" && b.idle === 2;
});
check("bitta stansiyada to'qnashuv yo'q, hamma frame yetadi", () => { const r = simulate(1, 20, 3); return r.collisions === 0 && r.successes === 20; });
check("ko'p stansiyada to'qnashuv bor va hamma frame oxiri yetadi", () => { const r = simulate(6, 40, 2); return r.collisions > 0 && r.successes === 240; });
check("stansiyalar ko'p bo'lsa to'qnashuv ulushi katta", () => {
  const a = simulate(2, 100, 5), b = simulate(20, 100, 5);
  return b.collisions / (b.successes + b.collisions) > a.collisions / (a.successes + a.collisions);
});
```

## Qachon qo'llamaslik kerak

- **Past latency va barqarorlik kerak bo'lgan servislar uchun Wi-Fi'ni asosiy yo'l qilmang.** Server, video-konferensiya shlyuzi, to'lov terminali: Ethernet. Wi-Fi'da p99'ni kafolatlab bo'lmaydi.
- **"Kuchli signal" yetarli degan tasavvur.** Signal darajasi yaxshi bo'lsa ham, kanal band yoki shovqinli bo'lishi mumkin. Tezlik emas, kanal bandligi (airtime utilization) va retry foizi hal qiladi.
- **Kesishgan kanallar.** 2.4 GHz'da 1, 4, 8 kabi "oraliqlab" tanlash yaxshi emas: qo'shni AP'lar bir-birini dekodlay olmaydi, shunchaki shovqin bo'ladi. Kesishmaydigan kanal yoki bir xil kanal tanlang.
- **Hammasini bitta AP'ga yuklash.** Har AP'ning efiri bitta: ko'p qurilma uchun ko'proq AP va ko'proq kanal (har bir AP uchun kamroq qurilma) kerak, bitta kuchli AP emas.
- **Sekin (eski) qurilmalarni umumiy kanalda ushlash.** Bitta eski yoki zaif qurilma airtime'ni yeydi; ularni ajratish yoki past tezliklarni o'chirish yaxshiroq.
- **Ilova darajasida "Wi-Fi sekin" deb tushunish.** Wi-Fi o'zi sekin emas, o'zgaruvchan. Servis uchun to'g'ri javob timeout va retry'ni shu o'zgaruvchanlikka moslash va ulanishni keraksiz qayta o'rnatmaslik.

## Production'da

- **Mijoz tomonda** (Linux uchun, real Wi-Fi interfeysida): `iw dev wlan0 link` ulangan AP, signal darajasi va tezlikni, `iw dev wlan0 station dump` retry va yo'qotilgan frame hisoblagichlarini ko'rsatadi. Bu muhitda Wi-Fi interfeysi yo'q, shuning uchun bu buyruqlar chiqishini keltirmaymiz.
- **AP tomonda**: channel utilization (band efir foizi), retry foizi, mijozlar soni, har mijozning RSSI va tezligi. Retry foizi yuqori va utilization yuqori bo'lsa, muammo efirda, server'da emas.
- **Kanal rejasi**: 2.4 GHz'da kesishmaydigan kanallar, 5 GHz'da ko'proq kanal va tor kenglik. Qo'shni AP'larning quvvatini pasaytirish (hujayralarni kichraytirish) ham to'qnashuvni kamaytiradi.
- **Ilova siyosati**: Wi-Fi mijozlari uchun timeout va retry'ni ehtiyotkor tanlang: bir marta tez qayta urinish (jitter bilan) tail latency'ni yumshatadi, ammo bir vaqtda ko'p qurilma retry qilsa, efirni yanada band qiladi. Telemetriyani batch qilib yuborish ham uzatishlar sonini kamaytiradi.
- **Diagnostika ketma-ketligi**: avval qurilmani Ethernet'ga ulab solishtiring: muammo yo'qolsa, sabab efirda. Keyin AP statistikasi, keyin kanal.

## Xulosa

- Wi-Fi'da efir umumiy, bir kanalda bir vaqtda bitta uzatuvchi bo'ladi; radio uzatuvchi to'qnashuvni uzatish paytida eshita olmaydi, shuning uchun CSMA/CA to'qnashuvdan qochadi va ACK bilan tasdiqlaydi.
- Uzatish tartibi: efirni tinglash, DIFS, tasodifiy backoff, uzatish, ACK; ACK kelmasa contention window ikki barobar va qayta urinish.
- Latency o'zgaruvchanligi shu mexanizmdan va interferensiyadan: modelda stansiyalar 1 dan 40 gacha o'sganda p99 0.53 ms dan 294.68 ms gacha, 50% xatoda 8.68 ms gacha o'sdi, p50 esa deyarli o'zgarmadi.
- Resurs efir vaqti (airtime): bitta sekin mijoz hammani sekinlashtiradi, chunki DCF frame bo'yicha adolat beradi, vaqt bo'yicha emas.
- Kanallar: 2.4 GHz'da kesishmaydigan 1, 6, 11; kesishgan kanal bir xil kanaldan yomon. Hidden node holatida RTS/CTS yordam beradi.
- Backend uchun: p99 va retry'ni Wi-Fi'ni hisobga olib baholang, avval Ethernet bilan solishtiring, so'ng AP statistikasiga (channel utilization, retry, RSSI) qarang.
