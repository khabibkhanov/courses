---
n: 4
slug: latency
title: "Latency tarkibi: propagation, transmission, queuing; bandwidth-delay product"
summary: "So'rov kechikishi qayerdan yig'iladi: processing, queuing, transmission va propagation delay, ularning formulalari va qaysi biri nimaga bog'liqligi. Propagation fizik chegara (Toshkent va Frankfurt orasi uchun hisoblangan minimum RTT), transmission bandwidth bilan kamayadi, queuing esa yuklamaga nochiziqli bog'liq (M/D/1 formulasi simulyator bilan solishtiriladi). Bandwidth-delay product, oyna bilan cheklangan throughput (RFC 7323 va long fat network), oynani BDP'dan katta qilish faqat navbat va RTT'ni oshirishini simulyatorda va real Linux'da (tc tbf) ko'rsatish. Latency'ni o'lchash: ping, mtr, curl -w, ss -ti."
duration: 45
sources:
  - id: kurose
    note: "1-bob: nodal delay (processing, queuing, transmission, propagation), traffic intensity va navbat kechikishining yuklamaga nochiziqli bog'liqligi, throughput (fon sifatida)"
  - id: rfc7323
    note: "1.1 'TCP Performance': bandwidth * delay katta bo'lgan yo'llar (long fat network), 16 bitli oyna 64 KiB bilan cheklashi; 2.2 Window Scale: shift 14 gacha, oyna 1 GiB gacha"
  - id: stevens
    note: "bandwidth-delay product, RTT va throughput (fon sifatida)"
  - id: ip-sysctl
    note: "net.ipv4.tcp_rmem (min, default, max) va tcp_moderate_rcvbuf: qabul buferini avtomatik sozlash"
  - id: man-ss
    note: "ss -i maydonlari: rtt (o'rtacha RTT va og'ishi, ms), cwnd, mss"
quiz:
  - q: "Ofis kanalini 100 Mbit/s dan 1 Gbit/s ga oshirdingiz. 200 baytli so'rov va 2 KB javobli API chaqiruvi Toshkentdan Frankfurtdagi serverga deyarli bir xil vaqt oldi. Nega?"
    options:
      - "Provayder gigabit kanalda kichik paketlarni ataylab sekinlashtiradi"
      - "Transmission delay allaqachon juda kichik edi; vaqtning asosiy qismi propagation va navbatlar"
      - "Gigabit kanalda paketlar ko'proq yo'qolib qayta yuboriladi va bu bandwidth'dan olingan foydani yo'qotadi"
      - "API vaqti deyarli butunlay server tezligiga bog'liq: tarmoq kechikishi bunday chaqiruvga ta'sir qilmaydi"
    answer: 1
    explain: "2 KB javob 100 Mbit/s da 0.16 ms atrofida, 1 Gbit/s da 0.016 ms uzatiladi: farq o'ndan bir millisekund, RTT esa o'nlab millisekund (masofa tufayli) va handshake'lar bir necha RTT oladi. Bandwidth faqat katta hajmli uzatishda hal qiluvchi. Provayder cheklovi, qayta yuborish va 'faqat server' variantlari ma'lumotga mos kelmaydi: tarmoq kechikishi propagation va navbatlardan yig'iladi."
  - q: "Server va klient orasida 1 Gbit/s link, RTT 40 ms. Window scaling yo'q (oyna 65535 bayt), yo'qolish yo'q. Bitta TCP ulanishining maksimal throughput'i qancha?"
    options:
      - "13.1 Mbit/s: har RTT'da ko'pi bilan bir oyna, 65535 * 8 / 0.04 s"
      - "1 Gbit/s: yo'qolish bo'lmagani uchun TCP butun link'ni egallaydi"
      - "524 Mbit/s: soniyada 1000 ta oyna ketadi, 65535 * 8 * 1000"
      - "1.6 Mbit/s: oyna bit hisobida olinadi, 65535 / 0.04 s"
    answer: 0
    explain: "Yuboruvchi oynaning hammasini yuborib bo'lgach, birinchi baytning ACK'ini RTT davomida kutadi. Throughput = oyna / RTT = 65535 * 8 / 0.04 = 13.1 Mbit/s, link tezligidan qat'i nazar. BDP bu yerda 5 MB, oyna esa uning 1.3% i. Yechim: window scaling (RFC 7323) va yetarli qabul buferi. Boshqa variantlar oyna/RTT formulasini noto'g'ri qo'llaydi."
  - q: "10 Mbit/s link'da 1250 baytli paketlar tasodifiy (Poisson) oraliq bilan keladi. Yuklama 50% dan 95% gacha oshganda o'rtacha navbat kechikishi (M/D/1 formulasi, ρ / (2 (1 - ρ)) ms) qanday o'zgaradi?"
    options:
      - "2 baravar atrofida oshadi: navbat kechikishi yuklamaga chiziqli bog'liq bo'ladi"
      - "Deyarli o'zgarmaydi: link hali to'lmagan, shuning uchun navbat hosil bo'lmaydi"
      - "0.5 ms dan 9.5 ms gacha, ya'ni 19 baravar: 100% ga yaqinlashganda keskin o'sadi"
      - "100% gacha 0.5 ms da turadi va faqat yuklama link sig'imidan oshganda o'sadi"
    answer: 2
    explain: "ρ = 0.5 da 0.5 / (2 * 0.5) = 0.5 ms, ρ = 0.95 da 0.95 / (2 * 0.05) = 9.5 ms. Navbat kechikishi 1 / (1 - ρ) ga o'xshab o'sadi, shuning uchun chiziqli o'ylash noto'g'ri: link hali to'lmagan bo'lsa ham yuklama 90% dan oshganda kechikish va p99 tez yomonlashadi. Laboratoriyada ham 0.47 va 9.08 ms o'lchandi. 100% dan oshganda esa navbat chegarasiz o'sadi (yoki to'lib paket tashlanadi)."
  - q: "Mijozdan serverga `ping` natijasi: minimum 3.1 ms, o'rtacha 28 ms, maksimum 90 ms. Bu qiymatlar nimani ko'rsatadi?"
    options:
      - "Server ilovasi ba'zida sekin ishlaydi: farq `ping` so'rovini ilova qayta ishlash vaqtidan kelgan"
      - "Minimum yo'lning tayanch kechikishi, undan yuqorisi asosan yuklamaga qarab o'zgaradigan queuing delay"
      - "Maksimum yo'lning haqiqiy RTT'si, past qiymatlar esa kesh sababli yuz bergan o'lchash xatosi"
      - "Tebranish propagation delay o'zgarishidan: signal tezligi har bir `ping` paketida boshqacha"
    answer: 1
    explain: "Propagation va transmission berilgan yo'l va paket o'lchami uchun deyarli doimiy, shuning uchun minimum RTT yo'lning 'asosi'. Undan yuqoridagi tebranish asosan queuing delay (va host'dagi kutish). ping serverning ilova kodini ishga tushirmaydi (ICMP echo kernel'da javob beradi), shuning uchun u tarmoq va OS'ni o'lchaydi. O'rtacha qiymat tebranishni yashiradi: p99 va maksimumni ham ko'ring."
  - q: "Servis o'rtacha 50 ms'da javob beradi va sekundiga 2000 so'rov qabul qiladi. Barqaror holatda o'rtacha nechta so'rov bir vaqtda ishlov berilmoqda (Little qonuni: L = λ * W)?"
    options:
      - "100: 2000 so'rov/s * 0.05 s"
      - "40 000: 2000 * 50 ms bevosita"
      - "25: 2000 / 80"
      - "2000: har so'rov bir sekund turadi"
    answer: 0
    explain: "L = λ * W = 2000 * 0.05 = 100 parallel so'rov. Bu bandwidth-delay product'ning ilova darajasidagi o'xshashi: 'yo'ldagi' narsa miqdori = tezlik * kechikish. Amaliy xulosa: ulanish puli yoki worker soni kamida shu darajada bo'lishi kerak, latency 50 dan 200 ms ga oshsa, xuddi shu RPS uchun parallel so'rovlar 400 ga chiqadi. Boshqa variantlarda birlik almashtirilgan."
  - q: "Simulyatorda 20 Mbit/s va RTT 100 ms bo'lgan yo'lda qabul buferini BDP (250 000 bayt) dan 4 baravar katta (1 000 000 bayt) qildik. Nima bo'ldi?"
    options:
      - "Throughput qariyb 4 baravar oshdi, chunki yuboruvchi har RTT'da 4 baravar ko'p ma'lumot o'tkazdi"
      - "Throughput 2 baravar oshdi, RTT esa o'zgarmadi, chunki ortiqcha ma'lumot link'ning o'zida joylashdi"
      - "Throughput o'zgarmadi, ortiqchasi navbatda turib RTT 102 ms dan 376 ms ga chiqdi"
      - "Paketlar ommaviy yo'qola boshladi va throughput tushdi, chunki qabul buferi BDP'dan oshib ketdi"
    answer: 2
    explain: "BDP o'lchamli oyna link'ni allaqachon to'ldiradi. Undan ortiq oyna yo'lga yangi sig'im qo'shmaydi, faqat bottleneck navbatida kutayotgan ma'lumotni ko'paytiradi: navbat 56 paketdan 517 gacha o'sdi va srtt 3.7 baravar oshdi. Bu bufferbloat (53-dars). Navbat cheklanmagan bo'lsa yo'qolish ham yo'q edi, shuning uchun paket yo'qolishi haqidagi taxmin bu tajribaga mos emas."
task:
  title: "Latency byudjeti va BDP kalkulyatori"
  prompt: |
    Uchta funksiya yozing.

    - `rttMs(hops, ipBytes)` - bo'sh navbatlar bilan ping RTT (ms). So'rov ham, javob ham `ipBytes` bayt (IP header bilan), yo'l simmetrik. Har hop'da transmission (store-and-forward, `ipBytes * 8 / bandwidth`) va propagation (`delay`, bir tomonga) bor, ikki yo'nalish.
    - `bdpBytes(bandwidthBps, rttMs)` - bandwidth-delay product, bayt.
    - `windowLimitedMbps(windowBytes, rttMs, linkMbps)` - bitta TCP ulanishining oyna bilan cheklangan throughput'i (Mbit/s): oyna / RTT, lekin link tezligidan oshmaydi.

    Testlar `rttMs` natijasini `net.Sim` dagi `ping` bilan (turli topologiyalar va paket o'lchamlari), qolgan ikkitasini qo'lda hisoblangan qiymatlar bilan solishtiradi.
  lang: ts
  starter: |
    type Hop = { bandwidth: number; delay: number }; // bit/s, bir tomonga propagation (ms)

    // Bo'sh navbatlar bilan ping RTT (ms): so'rov ham, javob ham ipBytes bayt (IP header bilan), yo'l simmetrik.
    function rttMs(hops: Hop[], ipBytes: number): number {
      // TODO: har link'da transmission (ipBytes * 8 / bandwidth, ms) va propagation, ikki yo'nalish.
      let oneWay = 0;
      for (const h of hops) oneWay += h.delay;
      return 2 * oneWay;
    }

    // Bandwidth-delay product, bayt: link to'liq band bo'lishi uchun "yo'lda" turishi kerak bo'lgan ma'lumot.
    function bdpBytes(bandwidthBps: number, rttMs: number): number {
      // TODO
      return 0;
    }

    // Oyna bilan cheklangan throughput, Mbit/s: oyna har RTT'da bir marta yuboriladi, lekin link tezligidan oshmaydi.
    function windowLimitedMbps(windowBytes: number, rttMs: number, linkMbps: number): number {
      // TODO
      return linkMbps;
    }

    const wan: Hop[] = [{ bandwidth: 100e6, delay: 2 }, { bandwidth: 10e6, delay: 10 }];
    console.log(rttMs(wan, 84).toFixed(3), "ms");
    console.log(bdpBytes(1e9, 20), "bayt");
    console.log(windowLimitedMbps(65535, 100, 1000).toFixed(2), "Mbit/s");
  solution: |
    type Hop = { bandwidth: number; delay: number }; // bit/s, bir tomonga propagation (ms)

    // Bo'sh navbatlar bilan ping RTT (ms): so'rov ham, javob ham ipBytes bayt (IP header bilan), yo'l simmetrik.
    function rttMs(hops: Hop[], ipBytes: number): number {
      let oneWay = 0;
      for (const h of hops) oneWay += (ipBytes * 8 / h.bandwidth) * 1000 + h.delay; // store-and-forward: har hop'da transmission
      return 2 * oneWay;
    }

    // Bandwidth-delay product, bayt: link to'liq band bo'lishi uchun "yo'lda" turishi kerak bo'lgan ma'lumot.
    function bdpBytes(bandwidthBps: number, rttMs: number): number {
      return (bandwidthBps * (rttMs / 1000)) / 8;
    }

    // Oyna bilan cheklangan throughput, Mbit/s: oyna har RTT'da bir marta yuboriladi, lekin link tezligidan oshmaydi.
    function windowLimitedMbps(windowBytes: number, rttMs: number, linkMbps: number): number {
      const byWindow = (windowBytes * 8) / (rttMs / 1000) / 1e6;
      return Math.min(byWindow, linkMbps);
    }

    const wan: Hop[] = [{ bandwidth: 100e6, delay: 2 }, { bandwidth: 10e6, delay: 10 }];
    console.log(rttMs(wan, 84).toFixed(3), "ms");
    console.log(bdpBytes(1e9, 20), "bayt");
    console.log(windowLimitedMbps(65535, 100, 1000).toFixed(2), "Mbit/s");
  solutionNotes: |
    - Bir yo'nalishdagi kechikish har hop uchun `L * 8 / R * 1000 + d` yig'indisi: store-and-forward'da har link paketning transmission vaqtini qo'shadi (1-dars). RTT ikki yo'nalish yig'indisi, chunki yo'l simmetrik va javob xuddi shu o'lchamda.
    - Bandwidth bit/s, o'lcham bayt: `* 8` va ms uchun `* 1000` ni unutmang. Natija simulyator `ping` bilan mikrosekund aniqligida mos keladi, chunki navbatlar bo'sh.
    - BDP = bandwidth * RTT: bit/s * soniya = bit, baytga o'tish uchun `/ 8`. RTT ms'da berilgan, shuning uchun `/ 1000`.
    - Oyna bilan cheklangan throughput = oyna / RTT. Link tezligi yuqori chegara, shuning uchun `Math.min`. Oyna BDP dan kichik bo'lsa link bo'sh qoladi; BDP dan katta bo'lsa throughput link'da to'xtaydi va ortiqcha oyna navbatga aylanadi.
  checklist:
    - "Transmission har hop'da hisoblanadi (bayt * 8 / bandwidth, ms'ga o'tkazilgan)"
    - "RTT ikki yo'nalishni (so'rov va javob) hisobga oladi"
    - "BDP bayt'da: bit/s * soniya / 8"
    - "Oyna cheklovi oyna / RTT, link tezligi bilan chegaralangan"
    - "Birliklar (bit/bayt, ms/s, Mbit/s) aralashmagan"
---

## Muammo

Mobil ilova Toshkentdan Frankfurtdagi API'ga so'rov yuboradi. Kunduzi so'rov 120 ms oladi, kechqurun xuddi shu so'rov 400 ms, ba'zan bir soniya. Jamoa kanalni 100 Mbit/s dan 1 Gbit/s ga oshirdi va natija deyarli o'zgarmadi. Boshqa joyda esa teskarisi bo'ldi: ma'lumotlar markazlari orasida 1 Gbit/s link bor, 200 ms uzoqlikdagi omborga 100 MB eksport faylini yuklash esa 20 Mbit/s tezlikda ketyapti va link bo'sh turibdi.

Ikkala holatda ham "tarmoq sekin" degan gap yetarli emas. Birinchisida kechikish bir necha komponentdan yig'ilgan va ularning faqat bittasi bandwidth'ga bog'liq. Ikkinchisida tezlikni link emas, "yo'ldagi ma'lumot miqdori" chekladi. Bu darsda kechikishni to'rt qismga ajratamiz, har birini formulasi va laboratoriya o'lchovi bilan ko'ramiz, so'ng bandwidth-delay product tushunchasi ikkinchi muammoni tushuntirishini ko'rsatamiz.

## Asosiy g'oya

### To'rt kechikish

Paketning bitta hop'dagi kechikishi to'rt qismdan yig'iladi (1-darsda qisqacha aytilgan edi):

| Komponent | Formula | Nimaga bog'liq | O'zgaruvchanmi | Qanday kamaytiriladi |
|---|---|---|---|---|
| Processing | header'ni o'qish, qaror | qurilma, host'da kernel, TLS va ilova kodi | kam, host'da ko'proq | tezroq qurilma, kamroq ish |
| Queuing | navbatda kutish | yuklama (link band bo'lsa) | juda o'zgaruvchan | yuklamani kamaytirish, AQM (53-dars) |
| Transmission | `L * 8 / R` | paket o'lchami `L`, link tezligi `R` | yo'q (berilgan link uchun) | tezroq link, kichikroq paket |
| Propagation | `D / s` | masofa `D`, signal tezligi `s` | yo'q | yaqinroq joylashtirish |

Jadvaldagi nomlar to'liq: processing delay, queuing delay, transmission delay va propagation delay. Butun yo'lning kechikishi bu yig'indini barcha hop'lar bo'yicha qo'shadi. **RTT** (round-trip time) - paketning borib, javobi qaytib kelguncha vaqti: ikki yo'nalish kechikishi va qarshi tomondagi processing.

Bandwidth va latency turli kattaliklar. Quvur o'xshatishi: bandwidth quvurning kengligi (sekundiga qancha bit sig'adi), latency uning uzunligi (bir bit qancha vaqtda o'tadi). Tor va qisqa quvur kichik so'rovga tez javob beradi, keng va uzun quvur katta faylni yaxshi tashiydi, lekin kichik so'rovda sekin. Umumiy vaqt shunday yig'iladi: `T = (RTT'lar soni) * RTT + hajm / bandwidth`. Kichik hajmda birinchi qo'shiluvchi, katta hajmda ikkinchisi hukmron.

### Latency'ning o'lchami

Amaliy tartib raqamlari (1500 baytli paket): 10 Gbit/s da 1.2 mikrosekund, 1 Gbit/s da 12 mikrosekund, 100 Mbit/s da 0.12 ms, 10 Mbit/s da 1.2 ms, 1 Mbit/s da 12 ms. Propagation esa masofaga bog'liq va bandwidth o'zgarmaydi: 1000 km tolada 5 ms atrofida. Shuning uchun ma'lumotlar markazi ichida (bir necha yuz metr) propagation ahamiyatsiz va transmission hamda navbat hal qiladi, qit'alararo yo'lda esa propagation hukmron.

## Chuqurroq: har komponentga yaqindan

### Propagation: fizik chegara

Yorug'lik vakuumda 299 792 458 m/s tezlikda yuradi. Optik tolada u sinish ko'rsatkichi (1.47 atrofida, kvarts shisha) tufayli sekinroq, ya'ni 204 000 km/s atrofida: 1 km uchun 4.9 mikrosekund. Bu sinish ko'rsatkichi qiymati kvarts tolalar uchun tipik; aniq kabelning qiymati sotuvchi hujjatida.

Toshkent (41.2995 N, 69.2401 E) va Frankfurt (50.1109 N, 8.6821 E) orasidagi katta doira masofasi 4669 km (haversine formulasi bilan hisoblandi). Tolaning to'g'ri chiziq bo'yicha yotishi mumkin bo'lmagan eng yaxshi holatida bir tomonga 22.9 ms, RTT 45.8 ms. Bu pastki chegara: haqiqiy kabellar to'g'ri chiziq emas, yo'l tarmoq topologiyasi bo'ylab o'tadi, shuning uchun o'lchangan RTT undan katta bo'ladi. Muhim xulosa: hech bir provayder, bandwidth yoki protokol bu chegarani kamaytirolmaydi. Yagona chora - hisoblashni foydalanuvchiga yaqinroq qilish: region tanlash, CDN, cache (94-dars).

### Transmission va store-and-forward

Transmission delay paket link'ga "chiqarilishi" uchun kerak vaqt: `L * 8 / R`. Store-and-forward router'da har hop uni yana qo'shadi (1-dars). Kichik so'rovlar uchun u mayda, lekin sekin link'larda (mobil, sun'iy yo'ldosh, ofisdagi shared Wi-Fi) yoki katta fayllarda hal qiluvchi: 100 KB javob 1 Mbit/s da 0.8 s. Bandwidth oshirish aynan shu komponentga ta'sir qiladi.

### Queuing: nochiziqli va dumli

Navbat link band bo'lganda paydo bo'ladi. Kirish tezligi `a` paket/s, paket o'lchami `L`, link `R` bo'lsa **traffic intensity** `ρ = L * a / R`. Chiziqli o'ylash xato: `ρ` 1 ga yaqinlashganda kutish keskin o'sadi. Poisson kelish va bir xil paket o'lchami uchun (M/D/1 modeli) o'rtacha navbat kutish vaqti `ρ / (2 * (1 - ρ))` ning xizmat vaqtiga (bitta paketning transmission vaqti) ko'paytmasi. `ρ` 0.5 dan 0.95 ga oshsa kutish 19 baravar o'sadi. Haqiqiy trafik portlovchi (bursty), shuning uchun bu formula pastki baho, p99 esa o'rtachadan ancha katta. Queuing ayni vaqtda jitter (kechikish tebranishi) manbai.

Processing ham e'tiborga loyiq, lekin boshqa joyda: zamonaviy router'da mikrosekundlar, ammo host'da kernel, TLS va ilovaning o'zi bor. Node.js'da event loop band bo'lsa, tayyor javob ham kutadi: bu ham navbat (bu darsning ko'lamidan tashqari, lekin metrikada "tarmoq sekin" bo'lib ko'rinadi).

### Bandwidth-delay product

**Bandwidth-delay product** (BDP) = bandwidth * RTT: yo'l "to'lishi" uchun uchishda turishi kerak bo'lgan ma'lumot miqdori. 1 Gbit/s va 20 ms RTT uchun BDP = 1e9 * 0.02 / 8 = 2.5 MB. TCP yuboruvchisi ACK kelmaguncha faqat oyna hajmicha ma'lumot yuboradi, shuning uchun bitta ulanishning throughput'i `oyna / RTT` dan oshmaydi. Oyna BDP dan kichik bo'lsa link bo'sh qoladi.

Bu klassik muammo: TCP header'ning oyna maydoni 16 bit, ya'ni 64 KiB gacha. RFC 7323 (1.1 bo'lim) bandwidth * delay katta bo'lgan yo'llarni "long, fat network" (LFN) deb ataydi va aytadi: bunday yo'lda 64 KiB oyna throughput'ni cheklaydi. Yechim: window scale option (45-dars), uning shift soni 14 gacha, oyna 1 GiB gacha (RFC 7323, 2.2). Misollar: 65535 baytlik oyna 100 ms RTT'da 5.24 Mbit/s, 20 ms'da 26.2 Mbit/s beradi. 1 Gbit/s'ni 100 ms RTT'da to'ldirish uchun oyna 12.5 MB bo'lishi kerak.

Linux'da qabul buferi avtomatik sozlanadi: `net.ipv4.tcp_moderate_rcvbuf = 1` bo'lsa kernel buferni yo'l talab qiladigan darajaga oshiradi, lekin `net.ipv4.tcp_rmem` ning uchinchi qiymatidan oshmaydi (ip-sysctl hujjati). Shu muhitda `tcp_rmem = 4096 131072 33554432`. Dastur `SO_RCVBUF` ni o'zi o'rnatsa, avtomatik sozlash o'sha socket uchun o'chadi.

Oyna BDP dan katta bo'lsa nima bo'ladi? Link allaqachon to'la: ortiqcha ma'lumot bottleneck navbatida turadi. Throughput o'zgarmaydi, RTT esa oshadi. Bu bufferbloat (53-dars).

Latency va ilova parallelligi bir formulada bog'langan: Little qonuni `L = λ * W` (tizimdagi o'rtacha elementlar = kelish tezligi * har elementning tizimda turish vaqti). 2000 so'rov/s va 50 ms uchun bir vaqtda 100 so'rov ishlov beriladi. Ulanish pulining o'lchami va BDP bir xil mantiq: "tezlik * kechikish".

## Misol: kechikishni o'lchash va BDP

### Kechikish byudjeti

Uch hop: klient - r1 (100 Mbit/s, 2 ms), r1 - r2 (10 Mbit/s, 10 ms), r2 - server (1 Gbit/s, 1 ms). Navbatlar bo'sh. Ikki ping: standart 84 baytli va 1400 baytli. Transmission va propagation'ni formuladan hisoblab, simulyator RTT'si bilan solishtiramiz:

```net run
type Hop = { bandwidth: number; delay: number };
const hops: Hop[] = [{ bandwidth: 100e6, delay: 2 }, { bandwidth: 10e6, delay: 10 }, { bandwidth: 1e9, delay: 1 }];

function measure(pingPayload: number) {
  const sim = new net.Sim({ seed: 1 });
  const c = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
  const r1 = sim.router("r1"), r2 = sim.router("r2");
  const s = sim.host("server", { ip: "10.0.3.2/24", gateway: "10.0.3.1" });
  sim.connect(c, r1, hops[0], { b: "10.0.0.1/24" });
  sim.connect(r1, r2, hops[1], { a: "10.0.1.1/24", b: "10.0.1.2/24" });
  sim.connect(r2, s, hops[2], { a: "10.0.3.1/24" });
  r1.route("10.0.3.0/24", "10.0.1.2");
  r2.route("10.0.0.0/24", "10.0.1.1");
  let rtt = 0;
  c.ping("10.0.3.2", { size: pingPayload }, (x) => (rtt = x.rtt));
  sim.run();
  const bytes = 20 + 8 + pingPayload; // IP + ICMP header + payload
  const trans = hops.reduce((t, h) => t + (bytes * 8 / h.bandwidth) * 1000, 0);
  const prop = hops.reduce((t, h) => t + h.delay, 0);
  return { paket_bayt: bytes, transmission_ms: +(2 * trans).toFixed(3), propagation_ms: 2 * prop, hisoblangan_rtt: +(2 * (trans + prop)).toFixed(3), simulyator_rtt: +rtt.toFixed(3) };
}
net.table([measure(56), measure(1372)]);
```

```text
 paket_bayt | transmission_ms | propagation_ms | hisoblangan_rtt | simulyator_rtt
------------+-----------------+----------------+-----------------+----------------
 84         | 0.149           | 26             | 26.149          | 26.149
 1400       | 2.486           | 26             | 28.486          | 28.486
```

84 baytli paketda RTT 26.149 ms, shundan 26 ms propagation va atigi 0.149 ms transmission: kichik so'rov uchun bandwidth deyarli ahamiyatsiz. 1400 baytli paketda transmission 2.486 ms ga o'sdi (asosan 10 Mbit/s link tufayli), propagation o'zgarmadi. Hisob va simulyator mos: formula `2 * sum(L*8/R + d)` navbat bo'sh bo'lganda aniq. Sekin link'ning o'zi har ikki yo'nalishda transmission'ning katta qismini beradi: "tor joy" (bottleneck) ham shu.

### Navbat yuklama bilan qanday o'sadi

Endi queuing. Bitta 10 Mbit/s link, 1250 baytli paketlar (transmission 1 ms), propagation 5 ms. Paketlar eksponensial oraliq bilan keladi (Poisson jarayoni), yuklama `ρ` 0.3 dan 0.95 gacha. Har paket uchun kutish vaqtini o'lchaymiz (yetib kelish vaqti minus yuborilgan minus transmission minus propagation) va M/D/1 formulasi bilan solishtiramiz:

```net run
function run(rho: number) {
  const sim = new net.Sim({ seed: 7 });
  const a = sim.host("a", { ip: "10.0.0.2/24" });
  const b = sim.host("b", { ip: "10.0.0.3/24" });
  // 10 Mbit/s, 1250 baytli paket: transmission 1 ms; propagation 5 ms.
  sim.connect(a, b, { delay: 5, bandwidth: 10e6 }, { a: "10.0.0.2/24", b: "10.0.0.3/24" });
  const rng = net.prng(42);
  const waits: number[] = [];
  b.udpBind(9000, (m) => waits.push(sim.now - (m.data as number) - 1 - 5));
  let sent = 0;
  const next = () => {
    a.udpSend("10.0.0.3", 9000, sim.now, { size: 1222 });
    if (++sent < 20000) sim.after(-Math.log(1 - rng()) / rho, next); // eksponensial oraliq, o'rtacha 1/rho ms
  };
  sim.at(0, next);
  sim.run();
  waits.sort((x, y) => x - y);
  const mean = waits.reduce((s, x) => s + x, 0) / waits.length;
  return { yuklama: rho, navbat_ortacha_ms: +mean.toFixed(2), nazariy_ms: +(rho / (2 * (1 - rho))).toFixed(2), p99_ms: +waits[Math.floor(waits.length * 0.99)].toFixed(1) };
}
net.table([0.3, 0.5, 0.8, 0.9, 0.95].map(run));
```

```text
 yuklama | navbat_ortacha_ms | nazariy_ms | p99_ms
---------+-------------------+------------+--------
 0.3     | 0.21              | 0.21       | 1.9
 0.5     | 0.47              | 0.5        | 3.1
 0.8     | 1.93              | 2          | 9.9
 0.9     | 4.44              | 4.5        | 20.7
 0.95    | 9.08              | 9.5        | 38.4
```

O'lchov formula bilan mos: yuklama 0.5 dan 0.95 ga oshganda o'rtacha kutish 19-20 baravar o'sdi, p99 esa o'rtachadan ancha katta (yuklama 0.9 da p99 o'rtachadan 4-5 baravar yuqori). Link hali "to'lmagan" (100% dan past), lekin kechikish allaqachon o'nlab millisekundga yetdi. Shuning uchun kechqurun kechikish o'sadi: yo'ldagi biror link'ning yuklamasi 0.9 dan oshgan. Kichik farq (nazariy 9.5, o'lchangan 9.08) yuqori yuklamada o'rtacha sekin yaqinlashishidan.

Xuddi shu hodisa real Linux'da. Ikki namespace orasidagi veth'ga `tc` bilan 1 Mbit/s tezlik cheklovi (tbf) o'rnatamiz va ikki holatni solishtiramiz: bo'sh link'da `ping`, so'ng fon TCP oqimi bilan to'ldirilgan link'da `ping`. `curl -w` esa 100 KB faylning umumiy vaqtini ko'rsatadi:

```bash
tc qdisc replace dev l4a root tbf rate 1mbit burst 3000 latency 100ms
ip netns exec l4t tc qdisc replace dev l4b root tbf rate 1mbit burst 3000 latency 100ms
ping -c 5 -i 0.3 198.51.100.2 | tail -1                                   # bo'sh link
curl -s -o /dev/null -w 'connect %{time_connect}s  ttfb %{time_starttransfer}s  total %{time_total}s  speed %{speed_download} B/s\n' http://198.51.100.2:8004/l004-100k.bin
ip netns exec l4t nc -l -p 5001 > /dev/null &                              # fon oqim
dd if=/dev/zero bs=1k count=1000 | nc -q1 198.51.100.2 5001 &
ping -c 10 -i 0.5 198.51.100.2                                            # to'lgan link
```

```text
rtt min/avg/max/mdev = 0.034/0.050/0.083/0.017 ms
connect 0.004850s  ttfb 0.011857s  total 0.827194s  speed 120890 B/s
64 bytes from 198.51.100.2: icmp_seq=1 ttl=64 time=0.030 ms
64 bytes from 198.51.100.2: icmp_seq=2 ttl=64 time=0.040 ms
64 bytes from 198.51.100.2: icmp_seq=3 ttl=64 time=24.4 ms
64 bytes from 198.51.100.2: icmp_seq=4 ttl=64 time=14.0 ms
64 bytes from 198.51.100.2: icmp_seq=5 ttl=64 time=119 ms
64 bytes from 198.51.100.2: icmp_seq=6 ttl=64 time=101 ms
64 bytes from 198.51.100.2: icmp_seq=7 ttl=64 time=49.3 ms
64 bytes from 198.51.100.2: icmp_seq=8 ttl=64 time=47.8 ms
64 bytes from 198.51.100.2: icmp_seq=9 ttl=64 time=81.4 ms
64 bytes from 198.51.100.2: icmp_seq=10 ttl=64 time=64.8 ms
rtt min/avg/max/mdev = 0.030/50.168/119.334/39.393 ms
```

Bo'sh link'da RTT 0.05 ms atrofida (veth: propagation yo'q, token bucket to'la bo'lgani uchun kichik paketlar kutmaydi). 100 KB fayl 0.83 s oldi: 100 000 * 8 / 1e6 = 0.8 s transmission va header'lar uchun qo'shimcha vaqt. Bu yerda kechikishni bandwidth belgiladi. Fon oqim link'ni to'ldirgach (`ping` 3-raqamidan boshlab) bir xil `ping` 14 dan 119 ms gacha o'zgardi: o'zgarmagan narsa - yo'l va paket o'lchami, o'zgargan - navbat. Maksimum `latency 100ms` parametri tufayli navbat chegarasi atrofida (tbf navbati shu vaqtga mo'ljallangan, undan ortig'i tashlanadi). Aynan shu hodisa kechqurun 80 ms o'rniga 600 ms beradi. Ilk ikkita ping fon oqim navbatni to'ldirgunicha o'tgan.

### Oyna, BDP va throughput

Endi ikkinchi muammo. Bitta TCP ulanish, link 20 Mbit/s, har tomonga 50 ms (RTT 100 ms, BDP = 20e6 * 0.1 / 8 = 250 000 bayt). Server'ning qabul buferini 16 KB dan 1 MB gacha o'zgartiramiz va 3-8 soniya oralig'idagi throughput'ni o'lchaymiz:

```net run
function run(rcvBuf: number) {
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("client", { ip: "10.0.0.2/24" });
  const b = sim.host("server", { ip: "10.0.0.3/24" });
  // 20 Mbit/s, har tomonga 50 ms: RTT 100 ms, BDP = 20e6 * 0.1 / 8 = 250 000 bayt.
  const { link } = sim.connect(a, b, { delay: 50, bandwidth: 20e6, queue: 2000 }, { a: "10.0.0.2/24", b: "10.0.0.3/24" });
  let got = 0, at3 = 0;
  b.tcp.listen(80, (c) => c.on("data", (n) => (got += n)), { rcvBuf });
  const c = a.tcp.connect("10.0.0.3", 80);
  c.on("state", (s) => s === "ESTABLISHED" && c.write(200_000_000));
  sim.at(3000, () => (at3 = got));
  sim.run({ until: 8000 });
  const mbit = ((got - at3) * 8) / 5 / 1e6; // 3 s dan 8 s gacha, Mbit/s
  const window = (rcvBuf * 8) / 0.1 / 1e6; // oyna / RTT
  return { rcvBuf, oyna_per_rtt_mbit: +window.toFixed(2), olchandi_mbit: +mbit.toFixed(2), srtt_ms: c.info().srtt, max_navbat_paket: link.stats[0].maxQueue };
}
net.table([16384, 65535, 131072, 250000, 1000000].map(run));
```

```text
 rcvBuf  | oyna_per_rtt_mbit | olchandi_mbit | srtt_ms | max_navbat_paket
---------+-------------------+---------------+---------+------------------
 16384   | 1.31              | 1.22          | 101.017 | 10
 65535   | 5.24              | 5.07          | 101.216 | 12
 131072  | 10.49             | 10.17         | 100.616 | 25
 250000  | 20                | 19.47         | 102     | 56
 1000000 | 80                | 19.47         | 375.619 | 517
```

Oyna kichik bo'lganda o'lchangan throughput `oyna / RTT` ga mos: 16 KB - 1.22 Mbit/s, 64 KB - 5.07 Mbit/s (formula 5.24), 128 KB - 10.17 Mbit/s. Link hamma holatda bo'sh qoladi. Oyna BDP ga (250 000 bayt) yetganda link to'ladi: 19.47 Mbit/s (20 Mbit/s ning qolgani TCP va IP header'lariga ketadi: 1460 / 1500). Oxirgi qator eng muhim: oynani 4 baravar katta qildik, throughput oshmadi, lekin bottleneck navbati 56 paketdan 517 paketga o'sdi va srtt 102 dan 376 ms ga chiqdi. Qo'shimcha oyna link'ga yangi sig'im qo'shmadi, faqat navbatda kutayotgan ma'lumotni ko'paytirdi. Bu modelda: haqiqiy Linux'da pacing va autotuning o'z hissasini qo'shadi, lekin mantiq o'sha.

### Mashq: latency byudjeti va BDP kalkulyatori

Uchta funksiya yozing: `rttMs` (bo'sh navbat bilan RTT, simulyator `ping` bilan tekshiriladi), `bdpBytes` va `windowLimitedMbps`.

```net run
type Hop = { bandwidth: number; delay: number }; // bit/s, bir tomonga propagation (ms)

// Bo'sh navbatlar bilan ping RTT (ms): so'rov ham, javob ham ipBytes bayt (IP header bilan), yo'l simmetrik.
function rttMs(hops: Hop[], ipBytes: number): number {
  // TODO: har link'da transmission (ipBytes * 8 / bandwidth, ms) va propagation, ikki yo'nalish.
  let oneWay = 0;
  for (const h of hops) oneWay += h.delay;
  return 2 * oneWay;
}

// Bandwidth-delay product, bayt: link to'liq band bo'lishi uchun "yo'lda" turishi kerak bo'lgan ma'lumot.
function bdpBytes(bandwidthBps: number, rttMs: number): number {
  // TODO
  return 0;
}

// Oyna bilan cheklangan throughput, Mbit/s: oyna har RTT'da bir marta yuboriladi, lekin link tezligidan oshmaydi.
function windowLimitedMbps(windowBytes: number, rttMs: number, linkMbps: number): number {
  // TODO
  return linkMbps;
}

const wan: Hop[] = [{ bandwidth: 100e6, delay: 2 }, { bandwidth: 10e6, delay: 10 }];
console.log(rttMs(wan, 84).toFixed(3), "ms");
console.log(bdpBytes(1e9, 20), "bayt");
console.log(windowLimitedMbps(65535, 100, 1000).toFixed(2), "Mbit/s");
```

```net test
function ping(hops: Hop[], ipBytes: number): number {
  const sim = new net.Sim({ seed: 1 });
  const nodes = [sim.host("client"), ...hops.slice(1).map((_, i) => sim.router("r" + (i + 1))), sim.host("server")];
  hops.forEach((h, i) => sim.connect(nodes[i], nodes[i + 1], h, { a: `10.0.${i}.1/24`, b: `10.0.${i}.2/24` }));
  const m = hops.length;
  nodes.forEach((n, j) => {
    for (let k = 0; k < m; k++) {
      if (k > j) n.route(`10.0.${k}.0/24`, `10.0.${j}.2`); // o'ng tomondagi subnet'lar: o'ng qo'shni orqali
      else if (k < j - 1) n.route(`10.0.${k}.0/24`, `10.0.${j - 1}.1`); // chap tomondagilar: chap qo'shni orqali
    }
  });
  let rtt = -1;
  nodes[0].ping(`10.0.${hops.length - 1}.2`, { size: ipBytes - 28 }, (r) => (rtt = r.rtt));
  sim.run();
  return rtt;
}
const near = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) < eps;
check("bitta link, 84 baytli ping", () => near(rttMs([{ bandwidth: 10e6, delay: 5 }], 84), ping([{ bandwidth: 10e6, delay: 5 }], 84)));
check("uch hop, 1400 baytli ping: sekin link o'rtada", () => {
  const h = [{ bandwidth: 100e6, delay: 2 }, { bandwidth: 10e6, delay: 10 }, { bandwidth: 1e9, delay: 1 }];
  return near(rttMs(h, 1400), ping(h, 1400));
});
check("sekin link oxirida, kichik paket", () => {
  const h = [{ bandwidth: 1e9, delay: 0.5 }, { bandwidth: 2e6, delay: 7 }];
  return near(rttMs(h, 200), ping(h, 200));
});
check("BDP: 1 Gbit/s va 20 ms = 2.5 MB", () => bdpBytes(1e9, 20) === 2_500_000);
check("BDP: 8 Mbit/s va 250 ms = 250 000 bayt", () => bdpBytes(8e6, 250) === 250_000);
check("oyna cheklovi: 65535 bayt, 100 ms, 1 Gbit/s link", () => near(windowLimitedMbps(65535, 100, 1000), 5.2428, 1e-3));
check("oyna katta bo'lsa link tezligi chegara", () => windowLimitedMbps(10_000_000, 10, 100) === 100);
```

Starter faqat propagation'ni qo'shadi va `bdpBytes` nol qaytaradi. Birliklarga ehtiyot bo'ling: bandwidth bit/s, paket bayt, vaqt ms, throughput Mbit/s.

## Qachon qo'llamaslik kerak

- **"Bandwidth oshirsam tezlashadi".** Kichik so'rovlar uchun asosiy qism propagation va navbat, bandwidth oshirish faqat katta hajmli uzatishni tezlashtiradi (yuqoridagi birinchi jadval: 84 baytli paketda 0.149 ms transmission 26 ms RTT ichida). Avval kechikish qayerdan kelayotganini o'lchang.
- **"O'rtacha latency yaxshi, demak muammo yo'q".** Navbat kechikishi dumli taqsimotga ega: o'rtacha 20 ms, p99 200 ms bo'lishi mumkin. Foydalanuvchi va timeout p99 ni his qiladi. O'rtacha qiymat tebranishni yashiradi: persentillarni (p50, p95, p99) va maksimumni ham yig'ing.
- **Buferni "kattaroq = yaxshiroq" qilish.** Oynani yoki router buferini BDP dan ancha katta qilish yo'qolishni kamaytiradi, lekin laboratoriyadagi 517 paketlik navbat RTT'ni 3.7 baravar oshirdi. Katta buferlar throughput'ni oshirmaydi, kechikishni oshiradi (53-dars). Linux autotuning odatda yetarli: `tcp_rmem` ni faqat o'lchov asosida o'zgartiring.
- **`ping`ni ilova latency'si deb olish.** `ping` tarmoq va kernel'ni o'lchaydi, ilova va TLS'ni emas. `ping` 30 ms bo'lib API 800 ms javob bersa, muammo tarmoqda emas. Aksincha, ICMP ba'zi tarmoqlarda boshqacha ustuvorlikda ishlanadi yoki bloklanadi.
- **Hop soni = kechikish deb o'ylash.** 20 hop'li yo'l qisqa va tez bo'lishi, 5 hop'li yo'l esa uzun trans-okean kabelidan o'tib sekin bo'lishi mumkin. Hop soni emas, har hop'dagi propagation va navbat belgilaydi.
- **Simulyator raqamlarini real deb olish.** Laboratoriya mexanizmni ko'rsatadi: real tarmoq jitter, pacing, ko'p oqim va boshqa omillar qo'shadi. Faqat `tc tbf` kabi real asbob chiqishi bu muhitda o'lchangan.

## Production'da

Kechikishni qismlarga ajrating, aks holda "umumiy vaqt" qaysi komponent sekinlashganini aytmaydi:

- **Bitta so'rovni bo'laklash.** `curl -w` o'zgaruvchilari: `time_namelookup` (DNS), `time_connect` (TCP handshake, ya'ni bir RTT), `time_appconnect` (TLS tugashi), `time_starttransfer` (birinchi bayt), `time_total`. Yuqoridagi `connect` va `ttfb` shu o'zgaruvchilardan. Node.js'da `undici` diagnostika kanallari va `perf_hooks` shu bo'laklarni ilova ichida o'lchaydi. Sovuq ulanishda: DNS, TCP handshake (1 RTT, 40-dars), TLS 1.3 handshake (1 RTT, 86-dars), so'rov (1 RTT): bu RTT 100 ms bo'lganda javobning birinchi baytigacha 300 ms. Keep-alive ulanishlar bu xarajatni to'laydi (60 va 75-darslar).
- **Yo'l bo'ylab.** `mtr -rwc 100 <host>` (7-dars) har hop uchun yo'qolish va RTT taqsimotini beradi. Minimum qiymat yo'lning asosi, undan yuqori tebranish navbat. Hop'dagi birinchi keskin sakrash katta propagation'ni (trans-okean kabeli), keyingi qismlarda keskin tebranish esa navbatni ko'rsatadi.
- **TCP ulanishi ichida.** `ss -ti` har ulanish uchun `rtt:<o'rtacha>/<og'ish>` (millisekund), `cwnd` va `mss` ni beradi (man ss). BDP ni o'zingiz hisoblang: `bandwidth * rtt`, va `cwnd * mss`, `rwnd` bilan solishtiring. `cwnd * mss` BDP dan ancha kichik bo'lsa, ulanish link'ni to'ldirmayapti (55-dars).
- **Yangi yo'l uchun tekshiruv ro'yxati.** Minimum RTT va uning masofaga mosligi (45.8 ms pastki chegara bilan solishtiring), katta RTT'li yo'lda window scaling yoqilganligi (`net.ipv4.tcp_window_scaling`), `tcp_rmem` va `tcp_wmem` ning uchinchi qiymati kerakli BDP dan kattaligi, `tcp_moderate_rcvbuf = 1`.
- **Ilovada.** Ulanish puli va parallel so'rovlar sonini Little qonuni bilan baholang: `RPS * latency`. Latency oshganda shu son oshadi va pul to'lib qolishi mumkin.
- **Signal.** p99 va p50 farqining oshishi navbat belgisi (yuklama oshgan). RTT minimumining oshishi yo'l o'zgargani (marshrut yoki provayder). Qayta yuborishlar ko'payishi bilan birga kechikish oshsa navbat to'lgan va paketlar tashlanyapti.

## Xulosa

- Kechikish to'rt qismdan: processing, queuing, transmission (`L * 8 / R`) va propagation (`D / s`). Faqat queuing yuklamaga bog'liq va o'zgaruvchan.
- Propagation fizik chegara: tolada 1 km uchun 4.9 mikrosekund atrofida, Toshkent-Frankfurt uchun RTT kamida 45.8 ms. Bandwidth bunga ta'sir qilmaydi, faqat serverni yaqinlashtirish yordam beradi.
- Transmission bandwidth oshishi bilan kamayadi va faqat katta hajmda yoki sekin link'da hal qiluvchi; kichik so'rov uchun asosiy qism propagation va handshake RTT'lari.
- Navbat kechikishi yuklamaga nochiziqli (M/D/1: `ρ / (2 (1 - ρ))`): `ρ` 0.5 dan 0.95 ga oshsa 19 baravar o'sadi, p99 o'rtachadan ancha yuqori. Minimum RTT yo'lning asosi, undan yuqorisi navbat.
- BDP = bandwidth * RTT. Bitta TCP ulanishining throughput'i `oyna / RTT` dan oshmaydi: 64 KiB oyna 100 ms'da 5.24 Mbit/s. Window scaling (RFC 7323) kerak. Oyna BDP dan katta bo'lsa throughput oshmaydi, faqat navbat va RTT oshadi.
- O'lchang: `ping`/`mtr` (yo'l), `curl -w` (bosqichlar), `ss -ti` (ulanish ichida). Persentillarni yig'ing, o'rtachani emas.
