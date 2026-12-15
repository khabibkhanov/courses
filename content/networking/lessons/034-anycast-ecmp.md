---
n: 34
slug: anycast-ecmp
title: "Anycast va ECMP"
summary: "Bir IP manzilni bir nechta joydan e'lon qilish (anycast) va bir nechta teng yo'l bo'yicha trafikni bo'lish (ECMP). Hash asosida oqimni bir yo'lda ushlash, RFC 2992 algoritmlari (modulo-N, hash-threshold, highest random weight) va nexthop qo'shilganda yoki chiqqanda qancha oqim ko'chishi modelda hamda real Linux kernel'da o'lchanadi. Anycast'ning BGP bilan ishlashi, health check bilan route withdraw, TCP uchun xavflar. Mashqda hash-threshold nexthop tanlash yoziladi."
duration: 55
sources:
  - id: rfc4786
    note: "3.1 (anycast ta'rifi), 4.1 (qaysi xizmatlar uchun mos: tranzaksiya vaqti va routing barqarorligi), 4.4.1 (xizmat holatini route bilan bog'lash), 4.4.2 (covering prefix, odatda /24), 4.4.3 (equal-cost yo'llar va per-flow hash), 4.4.6 (Global va Local node, NO_EXPORT)"
  - id: rfc2992
    note: "1, 2.1, 2.2 va 3: hash-threshold, modulo-N va highest random weight algoritmlari, nexthop qo'shilganda yoki chiqqanda oqimlarning ko'chishi (disruption)"
  - id: man-ip-route
    note: "nexthop va weight parametrlari (multipath route), `ip route get` ning ipproto, sport va dport selektorlari"
quiz:
  - q: "Linux router'da `203.0.113.80/32` ga ikki nexthop bor, `net.ipv4.fib_multipath_hash_policy` = 0 (default). Bitta mijoz (10.34.0.2) shu manzilga 20 ta turli source port bilan ulandi. Oqimlar qanday taqsimlanadi?"
    options:
      - "20 ta ulanish ikkala nexthop'ga teng bo'linadi, chunki har ulanishning port'i boshqa"
      - "Hammasi bitta nexthop'ga ketadi: policy 0 faqat Layer 3 (manba va manzil IP) bo'yicha hash qiladi, port hisobga olinmaydi"
      - "Hammasi nexthop'lardan birining o'ziga ketadi, chunki Linux ECMP'ni faqat link'lar tiqilganda ishlatadi"
      - "Tasodifiy: har paket uchun alohida tanlanadi"
    answer: 1
    explain: "fib_multipath_hash_policy 0 da hash manba va manzil IP'dan (va IP protokoldan) hisoblanadi. Mijoz va manzil o'zgarmagani uchun hash ham o'zgarmaydi. Policy 1 (Layer 4) portlarni ham qo'shadi va oqimlar taqsimlanadi. Laboratoriyada shu aniq ko'rindi: policy 0 da 20 ta, policy 1 da 8 + 12 ta. Linux har paketga alohida tanlamaydi: bir oqim bir yo'lda qoladi."
  - q: "ECMP nexthop'lari [A, B, C], hash-threshold ishlatilgan. B (o'rtadagi) olib tashlansa, oqimlarning qancha ulushi boshqa nexthop'ga o'tadi? C (chetdagisi) olib tashlansa-chi?"
    options:
      - "Ikkala holatda ham 2/3, chunki oraliqlar qayta hisoblanadi"
      - "Ikkala holatda ham faqat olib tashlangan nexthop'dagi oqimlar (1/3)"
      - "B uchun 1/3 atrofida, C uchun 1/2 atrofida: oraliqlar o'rtadan olinsa kamroq siljiydi, chetdan olinsa ko'proq"
      - "B uchun 1/2, C uchun 1/3"
    answer: 2
    explain: "Hash-threshold'da oraliqlar ketma-ket joylashgan. O'rtadagisi olinsa qo'shnilari uni ikkiga bo'lishib oladi va faqat o'sha oqimlar siljiydi (1/3). Chetdagisi olinsa, qolgan oraliqlar ham siljiydi va jami 1/2 oqim ko'chadi. Linux'da o'lchov shuni tasdiqladi: 129/400 va 201/400."
  - q: "ECMP uchun modulo-N (`hash % N`) ishlatiladigan tizimda nexthop'lar soni 8 dan 7 ga tushdi. Mavjud TCP ulanishlarining qancha qismi boshqa backend'ga o'tadi va nima bo'ladi?"
    options:
      - "Deyarli hammasi (7/8 atrofida): yangi backend ulanish holatini bilmaydi va RST yuboradi, ulanishlar uziladi"
      - "Faqat olib tashlangan backend'dagi 1/8 qism"
      - "Hech qaysi: hash o'zgarmaydi"
      - "Yarmi, chunki N yarmiga yaqin kamaydi"
    answer: 0
    explain: "Modulo-N'da N o'zgarsa, deyarli har hash boshqa qoldiqqa tushadi: modelda 8 dan 7 ga tushganda 87% oqim ko'chdi. Highest random weight esa faqat olib tashlangan nexthop oqimlarini ko'chiradi (12% atrofida), hash-threshold oralig'i (29%). Ko'chgan oqim uchun yangi backend TCP holatiga ega emas va ulanish RST bilan uziladi."
  - q: "Anycast xizmat 3 joyda ishlaydi, hammasi bitta `/24` prefiksni BGP'da e'lon qiladi. Node 2 ichidagi dastur yiqildi, lekin server va BGP daemon ishlayapti. Nima bo'ladi?"
    options:
      - "BGP avtomatik ravishda node 2 dan route'ni qaytarib oladi, hech narsa yo'qolmaydi"
      - "Node 2 ga yaqin mijozlarning ulanishlari rad etiladi (connection refused), chunki route hali e'lon qilingan. Dastur holati va route'ni bog'lash (health check bilan withdraw) kerak"
      - "Mijozlar avtomatik keyingi node'ga o'tadi: anycast shuni kafolatlaydi"
      - "Trafik boshqa node'larga teng bo'linadi"
    answer: 1
    explain: "BGP sessiya va prefiks e'loni dastur holatini bilmaydi. RFC 4786 xizmat mavjudligini route bilan bog'lashni (xizmat tushsa route withdraw) tavsiya qiladi. Laboratoriyada shu ko'rildi: server jarayoni o'chirilgach, shu nexthop'ga tushgan oqimlar `curl: (7)` xatosi bilan tugadi (30 tadan 8 tasi), link esa 'up' bo'lgani uchun ECMP nexthop'ni o'chirmadi."
  - q: "Anycast orqali bir nechta so'rov-javobli (HTTP, har so'rov alohida UDP paket) xizmat va uzoq yashovchi WebSocket ulanishi bor. Qaysi biri anycast'ning route o'zgarishlariga ko'proq zaif va nega?"
    options:
      - "WebSocket: route o'zgarsa paketlar boshqa node'ga tushadi, u ulanish holatini bilmaydi va ulanish uziladi. Bitta paketli tranzaksiya route o'zgarishidan deyarli ta'sirlanmaydi"
      - "Ikkalasi bir xil: anycast faqat DNS uchun yaratilgan"
      - "Bitta paketli xizmat: u tezroq uzilib qoladi"
      - "Route o'zgarishi faqat yangi ulanishlarga ta'sir qiladi, mavjudlariga yo'q"
    answer: 0
    explain: "RFC 4786 4.1: routing tanlovi tranzaksiya davomida barqaror bo'lishi kerak. Bitta paketli so'rov-javob (masalan UDP DNS) bir paketdan iborat, route o'zgarishi uni uzmaydi. Uzoq TCP yoki WebSocket ulanishida route o'zgargan paytdan boshlab paketlar boshqa node'ga boradi va u ulanishni tanimaydi (RST). Shuning uchun anycast uzun ulanishlarda ehtiyotkorlik talab qiladi."
  - q: "Router ECMP'ni per-packet rejimida ishlatadi: har paket navbatma-navbat boshqa nexthop'ga ketadi (oqim bo'yicha hash emas). Bu TCP uchun nega yomon va anycast xizmat uchun qachon butunlay yaroqsiz qiladi?"
    options:
      - "TCP uchun hech qanday muammo yo'q: ACK'lar paketlar tartibini tiklaydi, anycast uchun ham"
      - "Faqat UDP uchun muammo, TCP chidamli"
      - "Per-packet balans ECMP'dan yaxshi: hamma joyda tavsiya etiladi"
      - "TCP segmentlari tartibsiz keladi va doimiy reordering throughput'ni pasaytiradi. Anycast'da esa paketlar turli qo'shni AS'larga, ya'ni turli anycast node'larga tushsa, bitta ulanishning paketlari ikki node'ga bo'linadi va xizmat ishlamaydi"
    answer: 3
    explain: "RFC 4786 4.4.3: per-packet balans doimiy reordering keltiradi va TCP'ni sekinlashtiradi. Turli qo'shni AS'larga yo'naltirilgan per-packet balans ayni tranzaksiyaning paketlarini turli anycast node'larga yuborib, xizmatni yaroqsiz qilishi mumkin: handshake'ning SYN'i bir node'ga, ACK'i boshqasiga tushadi. Per-flow hash (bir oqim = bir yo'l) shu muammoning yechimi."
  - q: "ECMP weight'lar [1, 1, 2] (uchinchi nexthop ikki baravar og'ir). Hash maydoni [0, 2^32) ga ko'ra hash 2^31 va undan katta bo'lsa qaysi nexthop tanlanadi (hash-threshold)?"
    options:
      - "Birinchisi"
      - "Ikkinchisi"
      - "Uchinchisi"
      - "Teng ehtimol bilan istalgan"
    answer: 2
    explain: "Umumiy vazn 4. Chegaralar: 1/4 (2^30), 2/4 (2^31), 4/4. [0, 2^30) birinchi nexthop, [2^30, 2^31) ikkinchi, [2^31, 2^32) uchinchi: hash maydonining yarmi 2 vazni bor nexthop'ga tegadi. Laboratoriyada 30 ulanishdan 15 tasi weight 2 li nexthop'ga tushdi."
task:
  title: "Hash-threshold nexthop tanlash"
  prompt: |
    `pickNexthop(hash, weights)` funksiyasini yozing. `hash` - 0 dan `2^32 - 1` gacha butun son (oqimning 5-tuple hash'i), `weights` - nexthop vaznlari (musbat butun sonlar). Funksiya tanlangan nexthop indeksini (0 dan) qaytaradi.

    Algoritm hash-threshold (RFC 2992): hash maydoni `[0, 2^32)` vazn nisbatida ketma-ket oraliqlarga bo'linadi. `i`-nexthop'ning yuqori chegarasi `floor(2^32 * (weights[0] + ... + weights[i]) / umumiy_vazn)`. Hash shu chegaradan kichik bo'lgan birinchi nexthop tanlanadi. Starter modulo-N ishlatadi: u vaznni hisobga olmaydi va nexthop sonining o'zgarishiga chidamsiz. Testlar chegaralarni, vazn bo'yicha taqsimotni va nexthop olib tashlanganda ko'chadigan oqim ulushini tekshiradi.
  lang: ts
  starter: |
    // Hash-threshold (RFC 2992): 32 bitli hash maydoni vazn nisbatida ketma-ket oraliqlarga bo'linadi.
    // Natija: nexthop indeksi (0 dan).
    function pickNexthop(hash: number, weights: number[]): number {
      // TODO: har nexthop uchun oraliq chegarasi = floor(2^32 * (shu nexthopgacha jami vazn) / (umumiy vazn)).
      // hash birinchi chegaradan kichik bo'lsa 0-nexthop, keyingisidan kichik bo'lsa 1-nexthop va hokazo.
      return hash % weights.length; // modulo-N: oraliq ham, vazn ham yo'q
    }

    console.log([0, 2 ** 30 - 1, 2 ** 30, 2 ** 31, 2 ** 32 - 1].map((h) => pickNexthop(h, [1, 1, 2])));
    console.log(pickNexthop(0xbfffffff, [3, 1]), pickNexthop(0xc0000000, [3, 1]));
  solution: |
    // Hash-threshold (RFC 2992): 32 bitli hash maydoni vazn nisbatida ketma-ket oraliqlarga bo'linadi.
    // Natija: nexthop indeksi (0 dan).
    function pickNexthop(hash: number, weights: number[]): number {
      const total = weights.reduce((a, b) => a + b, 0);
      let cumulative = 0;
      for (let i = 0; i < weights.length; i++) {
        cumulative += weights[i];
        if (hash < Math.floor((2 ** 32 * cumulative) / total)) return i; // i-oraliqning yuqori chegarasi
      }
      return weights.length - 1;
    }

    console.log([0, 2 ** 30 - 1, 2 ** 30, 2 ** 31, 2 ** 32 - 1].map((h) => pickNexthop(h, [1, 1, 2])));
    console.log(pickNexthop(0xbfffffff, [3, 1]), pickNexthop(0xc0000000, [3, 1]));
  solutionNotes: |
    - Oraliqlar ketma-ket joylashgan, shuning uchun nexthop'ning yuqori chegarasi vaznlarning kumulyativ yig'indisi bo'yicha hisoblanadi. `Math.floor` butun chegara beradi, oxirgi nexthop uchun `2^32` bo'lgani uchun har hash biror nexthop'ga tushadi.
    - `2 ** 32` JavaScript'da aniq ifodalanadi (`number` 53 bitgacha butun sonni aniq saqlaydi), shuning uchun `>>>` yoki BigInt kerak emas. `hash < chegara` taqqoslashi qat'iy, ya'ni chegaraning o'zi keyingi nexthop'ga tegishli.
    - Bu algoritm nexthop olib tashlanganda minimal ko'chish beradi: o'rtadagi nexthop olinsa faqat uning oqimlari ko'chadi (n = 3 da 1/3), chetdagisi olinsa qo'shnilarning chegaralari ham siljib umumiy ko'chish 1/2 ga yetadi. Testlar buni 3000 teng taqsimlangan hash bilan tekshiradi.
    - Modulo-N'da `hash % N` nexthop soni o'zgarsa deyarli har oqimni boshqa nexthop'ga o'tkazadi. Starter'ning vazn testlaridan yiqilishi shu sababli.
  checklist:
    - "Chegaralar `floor(2^32 * kumulyativ_vazn / umumiy_vazn)` formulasi bilan hisoblanadi"
    - "Taqqoslash qat'iy `<`: chegaradagi hash keyingi nexthop'ga tegishli"
    - "Vaznli nexthop'lar hash maydonining shunga proporsional qismini oladi"
    - "Nexthop olib tashlanganda ko'chadigan oqim ulushi o'rtada 1/3, chetda 1/2 atrofida"
---

## Muammo

Webhook qabul qiluvchi servisingiz uchta shaharda ishlaydi. Mijozlarga bitta manzil berish kerak: DNS'da uchta A yozuvi bo'lsa, mijoz qaysi birini tanlashi tasodifiy va yiqilgan node'ni DNS keshlari tufayli soatlab "eslab" qoladi (68-dars). Load balancer qo'ysangiz, u o'zi bitta nuqta bo'lib qoladi. Boshqa yo'l: **bitta IP manzilni uchala shahardan e'lon qilish**, har mijozning paketi esa routing tizimi hal qilgan eng yaqin node'ga borsin. Bu **anycast**.

Anycast bilan birga yana bir mexanizm kerak bo'ladi: bitta node ichida yoki router'dan keyin bir nechta backend bo'lsa, trafikni ular orasida bo'lish. U **ECMP** (Equal-Cost Multi-Path): bir manzilga bir nechta teng narxli yo'l bor va router ularning hammasini ishlatadi. Production'da bu ikki mexanizm qiziq muammolar beradi:

- WebSocket ulanishlari yangi backend qo'shilganda yoki bittasi olib tashlanganda uzilib qoladi, hamma emas, lekin sezilarli ulushi;
- ayni bir mijozdan kelgan so'rovlar doim bitta node'ga tushadi va u ortiqcha yuklanadi;
- node'dagi dastur yiqilgan, lekin trafik unga kelishda davom etadi: `ECONNREFUSED`;
- yaqin deb o'ylangan node'ga emas, boshqa qit'adagi node'ga yetib boryapti.

Bu darsda ikkala mexanizmni, ular orasidagi bog'liqlikni va nega bu muammolar paydo bo'lishini real Linux router'da ham, modelda ham ko'ramiz.

## Asosiy g'oya

### Anycast nima

Odatiy (**unicast**) manzil bitta joyga ishora qiladi. **Anycast**'da xizmat manzili routing tizimiga ikki yoki undan ko'p turli joydan e'lon qilinadi, har node bir xil xizmatni beradi (RFC 4786 3.1). Qaysi node'ga borishni mijoz emas, routing tizimi hal qiladi: har router o'zi uchun "eng yaxshi" yo'lni tanlaydi.

Global Internet'da bu BGP bilan ishlaydi: har node shu prefiksni o'z AS'idan e'lon qiladi, har AS esa 33-darsdagi qoida bo'yicha o'ziga eng yaxshi yo'lni tanlaydi (teng LOCAL_PREF bo'lsa odatda eng qisqa AS_PATH). Natija: mijoz AS_PATH bo'yicha eng "yaqin" node'ga tushadi. "Yaqin" bu yerda geografik emas, routing tushunchasi: AS_PATH uzunligi va policy bo'yicha. Ba'zan u yaqin bo'lmaydi.

```mermaid
flowchart LR
    C1["Mijoz (Berlin)"] --> R((Internet))
    C2["Mijoz (Mumbay)"] --> R
    R -->|"AS_PATH eng qisqa"| N1["Node fra<br/>203.0.113.80"]
    R --> N2["Node ams<br/>203.0.113.80"]
    R --> N3["Node sin<br/>203.0.113.80"]
```

Anycast'dan nima olinadi:

- **Latency**: mijoz routing bo'yicha yaqin node'ga boradi.
- **Chidamlilik**: node yiqilsa, uning e'loni qaytarib olinadi (withdraw) va routing tizimi mijozlarni boshqa node'ga o'tkazadi, mijoz hech narsani o'zgartirmaydi.
- **Sig'im**: har node trafikning bir qismini oladi. RFC 4786 shuni ogohlantiradi: node'lar orasida yuklamani teng bo'lish odatda qiyin, anycast qo'pol (coarse) balans va ishonchlilik beradi.

Routing tizimi xizmat holatini bilmaydi. Shuning uchun RFC 4786 4.4.1 xizmat mavjudligini route bilan bog'lashni tavsiya qiladi: xizmat tayyor bo'lsa route e'lon qilinadi, tushsa withdraw qilinadi. Buni node'dagi BGP daemon va dastur holatini tekshiruvchi skript birga bajaradi. Tez-tez e'lon qilib-qaytarib olish ham yomon (route oscillation): xizmat qaytganda route'ni darrov emas, biroz kutib e'lon qilish tavsiya etiladi.

BGP'da yagona host manzil (`/32`) global tarqalmaydi, chunki import policy'lar uzun prefikslarni tashlaydi. Shuning uchun odatda xizmat manzilini qoplovchi prefiks e'lon qilinadi, IPv4 uchun ko'pincha /24 (RFC 4786 4.4.2).

### ECMP nima

Routing table'da bir manzilga bir nechta teng narxli nexthop bo'lishi mumkin. Linux'da buni **multipath route** deyiladi:

```bash
ip route add 203.0.113.80/32 nexthop via 10.34.1.2 dev v34r1 nexthop via 10.34.2.2 dev v34r2
```

Router bu yerda har paketga alohida nexthop tanlamaydi: unda reordering bo'lardi (TCP segmentlari tartibsiz kelardi). U paketning ba'zi maydonlaridan **hash** hisoblaydi va hash bo'yicha nexthop tanlaydi. Bir oqim (bir 5-tuple) har doim bir xil hash beradi, shuning uchun bir yo'ldan boradi. Turli oqimlar turli hash beradi, shuning uchun nexthop'lar orasida taqsimlanadi.

Hash qaysi maydonlardan hisoblanishi kerak? Bu muhim tanlov:

- Faqat IP manzillar (Layer 3): bitta mijoz va bitta manzil juftligi doim bitta yo'ldan boradi. Mijoz kam bo'lsa, taqsimot yomon.
- IP manzillar va portlar (Layer 4): har ulanish alohida hash oladi, taqsimot yaxshi. Lekin ICMP yoki fragment qilingan paketlarda portlar ko'rinmasligi mumkin, ular boshqa yo'ldan ketishi mumkin.

Linux'da buni `net.ipv4.fib_multipath_hash_policy` belgilaydi (kernel hujjati): 0 - Layer 3 (default), 1 - Layer 4, 2 - Layer 3 yoki ichki Layer 3 (tunnel uchun), 3 - maydonlarni `fib_multipath_hash_fields` bitmask'i bilan o'zingiz tanlaysiz. Hujjat yana shuni aytadi: `fib_multipath_hash_seed` default 0, ya'ni tasodifiy seed: oqim qaysi nexthop'ga tushishi tizim ishga tushganda o'zgaradi va kernel versiyalari orasida barqaror emas.

## Chuqurroq: hash'dan nexthop'gacha

### Uchta algoritm (RFC 2992)

Hash tayyor bo'lgach, undan nexthop tanlash kerak. RFC 2992 uchta usulni tasvirlaydi:

| Algoritm | Tanlash | Nexthop chiqsa/qo'shilsa ko'chadigan ulush |
|---|---|---|
| Modulo-N | `hash % N` | `(N-1)/N`: deyarli hammasi |
| Hash-threshold | hash maydoni N ta oraliqqa bo'linadi, hash tushgan oraliq | 1/4 dan 1/2 gacha (o'rtadan olinsa kamroq, chetdan olinsa 1/2) |
| Highest random weight (HRW) | har nexthop uchun `f(hash, nexthop)` hisoblanadi, eng kattasi tanlanadi | har doim `1/N`: minimal |

Oqimlarning ko'chishi (disruption) nega muhim? Nexthop qo'shilsa yoki olinsa, ko'chgan oqimlar yangi yo'ldan ketadi. Yo'l o'zgarishi router uchun muammo emas, lekin oxirgi nuqtalar uchun muammo: TCP uchun yo'l o'zgarishi paketlar tartibi buzilishi va, ayniqsa anycast yoki load balancing'da, yangi backend'ning ulanishni tanimasligi demak. RFC 2992 ham TCP kabi protokollar oqim ulanish davomida bir yo'ldan borsa yaxshi ishlashini aytadi.

HRW eng kam ko'chish beradi, lekin har paketda N marta hisoblash kerak (O(N)). Modulo-N va hash-threshold O(1). Linux'ning kernel dokumentatsiyasi aniq algoritmni va'da qilmaydi (hash algoritmi "unspecified"), shuning uchun laboratoriyada o'lchaymiz.

### Vaznlar

Nexthop'larga vazn berish mumkin: `weight 2` shu nexthop'ga ikki barobar ko'p oqim tushishini bildiradi. Hash-threshold'da bu oraliqning kengligi: vazni 2 bo'lgan nexthop hash maydonining ikki barobar ko'p qismini oladi. Mashq aynan shu hisoblash.

### Anycast va ECMP birga

Anycast + ECMP kombinatsiyasi aniq xavf: bir nechta teng yo'l turli anycast node'larga olib borsa, bir tranzaksiyaning paketlari turli node'larga tushishi mumkin. RFC 4786 4.4.3 aynan shuni aytadi: TCP handshake'ning o'zi ko'p paketli tranzaksiya. Yechim: hash asosida per-flow ECMP (bir oqim bir node'ga). Per-packet balans (har paket alohida yo'l) turli qo'shni AS'larga yo'naltirilsa, anycast xizmatni ishlamay qoldirishi mumkin.

Bundan tashqari, anycast'da routing o'zgarishi (flap, yangi e'lon, link uzilishi) mavjud oqimlarni bir node'dan boshqasiga ko'chiradi. Yangi node ulanishni tanimaydi (TCP holati yo'q) va RST yuboradi. RFC 4786 4.1: routing tanlovi tranzaksiya vaqtidan ancha uzoq vaqt barqaror bo'lishi kerak. Bitta paketli so'rov-javob xizmatlar (masalan UDP DNS) bunga chidamli, uzoq TCP yoki media oqimlar kamroq. Shuning uchun anycast eng ko'p qisqa tranzaksiyali xizmatlarda uchraydi.

Node'lar global (butun Internet'ga xizmat) yoki lokal bo'lishi mumkin. Lokal node o'z e'loni tarqalishini NO_EXPORT kabi community yoki peering policy bilan cheklaydi (RFC 4786 4.4.6).

## Misol: ECMP va anycast

### Real Linux router'da ECMP

Laboratoriya: beshta network namespace: mijoz (`l34c`), router (`l34r`) va uchta anycast node (`l34s1`, `l34s2`, `l34s3`). Har node'ning `lo` interfeysida bitta bir xil manzil `203.0.113.80/32` va unda kichik HTTP server (javob sifatida node nomini qaytaradi). Router'da `ip_forward=1`, `rp_filter=0`. Dastlab faqat birinchi ikkita node uchun multipath route:

```bash
ip netns exec l34r ip route add 203.0.113.80/32 \
  nexthop via 10.34.1.2 dev v34r1 nexthop via 10.34.2.2 dev v34r2
ip netns exec l34r ip route show 203.0.113.80
```

```text
203.0.113.80 
    nexthop via 10.34.1.2 dev v34r1 weight 1 
    nexthop via 10.34.2.2 dev v34r2 weight 1 
```

Mijozdan 20 ta `curl` yuboramiz, har safar boshqa source port bilan, avval default policy (0), keyin policy 1 (Layer 4):

```bash
run() { for p in $(seq $1 $(($1+19))); do
  ip netns exec l34c curl -s -m 3 --local-port $p http://203.0.113.80:8080/; done | sort | uniq -c; }
ip netns exec l34r sysctl -qw net.ipv4.fib_multipath_hash_policy=0; echo "policy 0"; run 43000
ip netns exec l34r sysctl -qw net.ipv4.fib_multipath_hash_policy=1; echo "policy 1"; run 44000
```

```text
policy 0
     20 s1
policy 1
      8 s1
     12 s2
```

Policy 0 da hammasi `s1` ga ketdi: mijoz IP va manzil bir xil, port hisobga olinmadi. Policy 1 da source port hash'ga kirdi va 20 ta ulanish ikkita node'ga bo'lindi (8 va 12: teng bo'linishi shart emas, hash tasodifiy). Aynan shu tufayli bitta katta mijozdan (masalan NAT orqasidagi butun ofis) kelgan trafik policy 0 da bitta node'ni bosib qoladi.

Hash'ni aniq ko'rish uchun router'ning o'zida `ip route get` bilan soxta oqim yuborib, nexthop'ni ko'ramiz (`iif` forward qilinayotgan paketni bildiradi):

```bash
for p in 1000 1001 1002 1003; do
  ip netns exec l34r ip route get 203.0.113.80 from 10.34.0.2 iif v34rc ipproto tcp sport $p dport 8080 | head -1
done
```

```text
203.0.113.80 from 10.34.0.2 via 10.34.1.2 dev v34r1 
203.0.113.80 from 10.34.0.2 via 10.34.2.2 dev v34r2 
203.0.113.80 from 10.34.0.2 via 10.34.2.2 dev v34r2 
203.0.113.80 from 10.34.0.2 via 10.34.1.2 dev v34r1 
```

Bu asbob bilan oqimlarning ko'chishini o'lchash mumkin. Uchta nexthop bilan 400 ta oqim (source port 2000-2399) uchun nexthop yozib olamiz, so'ng nexthop'larni olib tashlab yoki qo'shib qayta o'lchaymiz va nechta oqim o'zgarganini sanaymiz:

```bash
snap() { for p in $(seq 2000 2399); do
  ip netns exec l34r ip route get 203.0.113.80 from 10.34.0.2 iif v34rc ipproto tcp sport $p dport 8080 \
    | head -1 | grep -o 'dev v34r[0-9]'; done; }
# s_123 = uchala nexthop, s_13 = 2-nexthop olingan, s_12 = 3-nexthop olingan, s_23 = 1-nexthop olingan
cmpf() { paste $1 $2 | awk '$2!=$4{m++} END{print m"/"NR}'; }
echo "3->(1,3) [2 chiqdi]:" $(cmpf s_123.txt s_13.txt)
echo "3->(1,2) [3 chiqdi]:" $(cmpf s_123.txt s_12.txt)
echo "3->(2,3) [1 chiqdi]:" $(cmpf s_123.txt s_23.txt)
echo "2->3 qo'shish (1,2)->(1,2,3):" $(cmpf s_12.txt s_123.txt)
```

```text
3->(1,3) [2 chiqdi]: 129/400
3->(1,2) [3 chiqdi]: 201/400
3->(2,3) [1 chiqdi]: 199/400
2->3 qo'shish (1,2)->(1,2,3): 201/400
```

Natija RFC 2992'dagi hash-threshold bilan mos keladi: o'rtadagi nexthop chiqsa 129/400 (1/3 atrofida), chetdagi chiqsa 201/400 va 199/400 (1/2 atrofida). Modulo-N bo'lganida 2/3 atrofida bo'lardi. Qo'shilish ham 1/2: yangi nexthop oxirgi oraliqni oladi va chegaralar siljiydi. Seed tasodifiy bo'lgani uchun aniq sonlar har boot'da boshqacha bo'lishi mumkin, nisbatlar esa saqlanadi.

Vazn va uzilish:

```bash
ip netns exec l34r ip route replace 203.0.113.80/32 nexthop via 10.34.1.2 dev v34r1 \
  nexthop via 10.34.2.2 dev v34r2 nexthop via 10.34.3.2 dev v34r3 weight 2
echo "vaznlar 1:1:2"; run 45000
ip netns exec l34r ip link set v34r2 down
ip netns exec l34r ip route show 203.0.113.80; echo "v34r2 down:"; run 46000
```

```text
vaznlar 1:1:2
      6 s1       9 s2      15 s3 
203.0.113.80 
    nexthop via 10.34.1.2 dev v34r1 weight 1 
    nexthop via 10.34.2.2 dev v34r2 weight 1 dead linkdown 
    nexthop via 10.34.3.2 dev v34r3 weight 2 
v34r2 down:
      9 s1      21 s3 
```

Weight 2 li nexthop (`s3`) 30 ulanishdan 15 tasini oldi, ya'ni yarmini. Link tushganda kernel nexthop'ga `dead linkdown` belgisini qo'ydi va yangi oqimlar qolgan ikkitasi orasida bo'lindi. Lekin bu faqat link yoki interfeys tushganda ishlaydi. Endi link tirik, ammo node'dagi server jarayoni o'ldirilgan holat (anycast'da dastur yiqilishi):

```bash
pkill -f "l34-srv.py s2"
for p in $(seq 47000 47029); do ip netns exec l34c curl -s -m 2 --local-port $p \
  http://203.0.113.80:8080/ || echo "xato(curl $?)"; done | sort | uniq -c
```

```text
      4 s1      18 s3       8 xato(curl 7) 
```

Server jarayoni o'lgan, lekin link tirik, shuning uchun router uchun nexthop yaxshi: 30 ta oqimdan 8 tasi shu nexthop'ga tushib, `curl: (7)` (ulanib bo'lmadi, RST) bilan tugadi. Bu RFC 4786 4.4.1 ogohlantirishining amaliy ko'rinishi: route'ni dastur holati bilan bog'lash kerak. Hech qaysi ECMP tizimi dastur sog'lig'ini o'zi bilmaydi.

### ECMP algoritmlarini taqqoslash (model)

Kernel hash-threshold'ga o'xshab ishlaganini ko'rdik. Endi uch algoritmni bir xil oqimlar uchun modelda solishtiramiz: 20 000 tasodifiy hash, nexthop olib tashlanganda yoki qo'shilganda nechta oqim boshqa nexthop'ga o'tadi.

```net run
const mix = (a: number, b: number) => {          // oddiy 32 bitli aralashtirish funksiyasi (HRW uchun)
  let h = (a ^ Math.imul(b + 1, 0x9e3779b1)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
};
type Pick = (hash: number, ids: number[]) => number;   // nexthop id qaytaradi
const modN: Pick = (h, ids) => ids[h % ids.length];
const hashThreshold: Pick = (h, ids) => ids[Math.min(ids.length - 1, Math.floor((h / 2 ** 32) * ids.length))];
const hrw: Pick = (h, ids) => ids.reduce((best, id) => (mix(h, id) > mix(h, best) ? id : best));

const rnd = net.prng(7);
const flows = Array.from({ length: 20000 }, () => Math.floor(rnd() * 2 ** 32));
function moved(pick: Pick, before: number[], after: number[]) {
  const n = flows.filter((h) => pick(h, before) !== pick(h, after)).length;
  return ((100 * n) / flows.length).toFixed(1) + "%";
}
const scenarios: [string, number[], number[]][] = [
  ["3 dan 2 ga: o'rtadagi (id 2) chiqdi", [1, 2, 3], [1, 3]],
  ["3 dan 2 ga: chetdagi (id 3) chiqdi", [1, 2, 3], [1, 2]],
  ["3 dan 2 ga: chetdagi (id 1) chiqdi", [1, 2, 3], [2, 3]],
  ["2 dan 3 ga: oxiriga yangi qo'shildi", [1, 2], [1, 2, 3]],
  ["8 dan 7 ga: bittasi chiqdi (id 5)", [1, 2, 3, 4, 5, 6, 7, 8], [1, 2, 3, 4, 6, 7, 8]],
];
net.table(scenarios.map(([nom, a, b]) => ({ holat: nom, "modulo-N": moved(modN, a, b), "hash-threshold": moved(hashThreshold, a, b), "HRW": moved(hrw, a, b) })));
```

```text
 holat                               | modulo-N | hash-threshold | HRW
-------------------------------------+----------+----------------+-------
 3 dan 2 ga: o'rtadagi (id 2) chiqdi | 66.8%    | 33.8%          | 33.7%
 3 dan 2 ga: chetdagi (id 3) chiqdi  | 66.7%    | 49.2%          | 33.1%
 3 dan 2 ga: chetdagi (id 1) chiqdi  | 66.7%    | 50.8%          | 33.1%
 2 dan 3 ga: oxiriga yangi qo'shildi | 66.7%    | 49.2%          | 33.1%
 8 dan 7 ga: bittasi chiqdi (id 5)   | 87.1%    | 29.0%          | 12.3%
```

Modulo-N'da 3 dan 2 ga tushganda 2/3 oqim ko'chadi, 8 dan 7 ga tushganda 87%. Har ko'chgan oqim yangi backend'da noma'lum ulanish bo'ladi. HRW har doim `1/N` atrofida: faqat olib tashlangan nexthop'ning oqimlari ko'chadi (12% va 33%). Hash-threshold o'rtada (33.8%) HRW kabi, chetda (49-51%) yomonroq. Real Linux o'lchovi (129/400 va 201/400) shu qatorga mos: kernel hash-threshold turidagi taqsimot beryapti. Bu model: kernel'ning ichki hash funksiyasi emas, algoritmlarning geometriyasi.

### Anycast catchment va withdraw (model)

Anycast'da "kim qaysi node'ga tushadi" BGP yo'l uzunligiga bog'liq. Modelda 5 mijoz tarmog'idan 3 node'gacha AS_PATH uzunligi berilgan. Eng qisqa yo'l tanlanadi, teng bo'lsa ECMP bilan bo'linadi. Keyin `fra` node'ining e'loni qaytarib olinadi (health check yiqildi).

```net run
// Har mijoz tarmog'idan har PoP'gacha BGP AS_PATH uzunligi (anycast prefiks hamma PoP'dan e'lon qilinadi)
const pops = ["fra", "ams", "sin"];
const dist: Record<string, Record<string, number>> = {
  "Berlin":    { fra: 2, ams: 3, sin: 5 },
  "London":    { fra: 3, ams: 2, sin: 5 },
  "Parij":     { fra: 3, ams: 3, sin: 5 },     // teng: ikki PoP bir xil uzoqlikda
  "Mumbay":    { fra: 4, ams: 4, sin: 3 },
  "Toshkent":  { fra: 3, ams: 4, sin: 4 },
};
const clients = Object.keys(dist);

function catchment(up: string[]) {
  const rows: Record<string, unknown>[] = [];
  const load: Record<string, number> = Object.fromEntries(up.map((p) => [p, 0]));
  for (const c of clients) {
    const min = Math.min(...up.map((p) => dist[c][p]));
    const tied = up.filter((p) => dist[c][p] === min);
    for (const p of tied) load[p] += 1 / tied.length;    // teng yo'llar: ECMP, mijoz trafigi bo'linadi
    rows.push({ mijoz: c, yol_uzunligi: min, PoP: tied.join(" + ") });
  }
  net.table(rows);
  console.log("yuklama (mijoz soni):", Object.entries(load).map(([p, v]) => `${p}=${v}`).join(" "));
}
console.log("-- hamma PoP ishlayapti");
catchment(pops);
console.log("\n-- fra marshrutini withdraw qildik (health check yiqildi)");
catchment(["ams", "sin"]);
```

```text
-- hamma PoP ishlayapti
 mijoz    | yol_uzunligi | PoP
----------+--------------+-----------
 Berlin   | 2            | fra
 London   | 2            | ams
 Parij    | 3            | fra + ams
 Mumbay   | 3            | sin
 Toshkent | 3            | fra
yuklama (mijoz soni): fra=2.5 ams=1.5 sin=1

-- fra marshrutini withdraw qildik (health check yiqildi)
 mijoz    | yol_uzunligi | PoP
----------+--------------+-----------
 Berlin   | 3            | ams
 London   | 2            | ams
 Parij    | 3            | ams
 Mumbay   | 3            | sin
 Toshkent | 4            | ams + sin
yuklama (mijoz soni): ams=3.5 sin=1.5
```

Birinchi jadval: Berlin `fra` ga, London `ams` ga, Mumbay `sin` ga tushadi: routing yaqinlikni berdi. Parij ikkita node'ga teng uzoqlikda: uning trafigi ikkiga bo'linadi (agar per-flow hash ishlasa bir oqim bir node'da qoladi, aks holda anycast buziladi). Yuklama teng emas: `fra` 2.5, `sin` atigi 1. Anycast yuklamani teng bo'lishni va'da qilmaydi, uni topologiya belgilaydi. Withdraw'dan keyin Berlin `ams` ga o'tdi (yo'l uzunligi 2 dan 3 ga), Toshkent `ams` va `sin` orasida bo'lindi. `fra` ning mijozlari o'sha paytda ulanishlarini uzdi: yangi node ularning TCP holatini bilmaydi.

### Mashq: hash-threshold

Modelda hash-threshold bir qatorda yozilgan edi (teng vazn). Endi vaznli umumiy versiyani yozing: `pickNexthop(hash, weights)`.

```net run
// Hash-threshold (RFC 2992): 32 bitli hash maydoni vazn nisbatida ketma-ket oraliqlarga bo'linadi.
// Natija: nexthop indeksi (0 dan).
function pickNexthop(hash: number, weights: number[]): number {
  // TODO: har nexthop uchun oraliq chegarasi = floor(2^32 * (shu nexthopgacha jami vazn) / (umumiy vazn)).
  // hash birinchi chegaradan kichik bo'lsa 0-nexthop, keyingisidan kichik bo'lsa 1-nexthop va hokazo.
  return hash % weights.length; // modulo-N: oraliq ham, vazn ham yo'q
}

console.log([0, 2 ** 30 - 1, 2 ** 30, 2 ** 31, 2 ** 32 - 1].map((h) => pickNexthop(h, [1, 1, 2])));
console.log(pickNexthop(0xbfffffff, [3, 1]), pickNexthop(0xc0000000, [3, 1]));
```

```net test
check("ikki teng nexthop: hash maydonining yarmi 0, yarmi 1", () =>
  pickNexthop(0, [1, 1]) === 0 && pickNexthop(2 ** 31 - 1, [1, 1]) === 0 && pickNexthop(2 ** 31, [1, 1]) === 1);
check("vaznli oraliqlar [1, 1, 2]: chegaralar 2^30 va 2^31", () =>
  pickNexthop(2 ** 30 - 1, [1, 1, 2]) === 0 && pickNexthop(2 ** 30, [1, 1, 2]) === 1 &&
  pickNexthop(2 ** 31 - 1, [1, 1, 2]) === 1 && pickNexthop(2 ** 31, [1, 1, 2]) === 2 && pickNexthop(2 ** 32 - 1, [1, 1, 2]) === 2);
check("boshqa vaznlar [3, 1]: chegara 3/4 da", () =>
  pickNexthop(0xbfffffff, [3, 1]) === 0 && pickNexthop(0xc0000000, [3, 1]) === 1);
check("tasodifiy hash'lar vaznga proporsional taqsimlanadi [1, 2, 1]", () => {
  const rnd = net.prng(5);
  const n = [0, 0, 0];
  for (let i = 0; i < 4000; i++) n[pickNexthop(Math.floor(rnd() * 2 ** 32), [1, 2, 1])]++;
  return Math.abs(n[0] / 4000 - 0.25) < 0.04 && Math.abs(n[1] / 4000 - 0.5) < 0.04 && Math.abs(n[2] / 4000 - 0.25) < 0.04;
});
check("o'rtadagi nexthop chiqsa oqimlarning ~1/3 qismi, chetdagisi chiqsa ~1/2 qismi ko'chadi", () => {
  const N = 3000;
  const moved = (before: number[], after: number[]) => {
    let m = 0;
    for (let i = 0; i < N; i++) {
      const h = Math.floor(((i + 0.5) * 2 ** 32) / N);
      if (before[pickNexthop(h, [1, 1, 1])] !== after[pickNexthop(h, [1, 1])]) m++;
    }
    return m / N;
  };
  return Math.abs(moved([10, 20, 30], [10, 30]) - 1 / 3) < 0.01 && Math.abs(moved([10, 20, 30], [10, 20]) - 1 / 2) < 0.01;
});
check("bitta nexthop: har qanday hash 0 beradi", () => pickNexthop(0, [5]) === 0 && pickNexthop(2 ** 32 - 1, [5]) === 0);
```

## Qachon qo'llamaslik kerak

- **Uzoq ulanishlar uchun anycast ehtiyotkorlikni talab qiladi.** WebSocket, gRPC stream, katta yuklab olish: route o'zgarsa oqim uziladi. Bunday xizmat uchun anycast faqat kirish nuqtasini aniqlashda ishlatiladi: birinchi so'rov anycast'ga keladi, javobda esa mijozga aniq (unicast) node manzili yoki token beriladi (RFC 4786 4.1 shu g'oyani "initsializatsiya fazasi anycast, davomi non-anycast" deb tilga oladi).
- **Anycast yuklama balansi emas.** Node'lar orasidagi yuklama topologiyaga bog'liq va teng bo'lmaydi. Bir node'ni to'ldirib yuborgan mijoz tarmog'ini boshqa node'ga o'tkazish uchun BGP policy bilan ishlashga to'g'ri keladi (33-dars).
- **ECMP uzilgan dastur'ni bilmaydi.** Link tirik bo'lsa nexthop yaroqli hisoblanadi. Dastur sog'lig'ini tekshirish va route/nexthop'ni boshqarish alohida tizim (BGP daemon yoki balancer) ishi.
- **Modulo-N ECMP'ni stateful backend uchun ishlatmang.** Backend soni o'zgarsa ulanishlarning katta qismi uziladi. Backend'lar tez-tez qo'shiladigan joyda (masalan avtomatik masshtablash) consistent hashing yoki HRW kerak (92-darsda load balancing).
- **Hash policy 0 da taqsimot yomon bo'lishi mumkin.** Mijoz va manzil kam bo'lsa (masalan NAT orqasidagi butun ofis bitta IP bilan keladi), hamma oqim bitta nexthop'ga tushadi. Policy 1 portlarni qo'shadi, lekin fragment qilingan paketlar va ICMP portsiz, ular boshqa yo'ldan ketishi mumkin.
- **Per-packet balansdan qoching.** Doimiy reordering TCP'ni sekinlashtiradi (RFC 4786 4.4.3 bunday tarmoqlarni "patologik" deb hisoblash mumkinligini aytadi).

## Production'da

- **Multipath route.** `ip route show <prefiks>` har nexthop va uning holatini ko'rsatadi: `dead` yoki `linkdown` bayrog'i nexthop faol emasligini bildiradi. `ip route get <manzil> from <src> ipproto tcp sport <p> dport <p>` aniq oqim qaysi nexthop'ga tushishini ko'rsatadi: taqsimot yomon deb gumon qilsangiz shu bilan tekshiring.
- **Sozlama.** `sysctl net.ipv4.fib_multipath_hash_policy` (0, 1, 2 yoki 3). Taqsimot yomon bo'lsa 1 ga o'ting va qaysi maydonlar hash'ga kirishini tushuning. `fib_multipath_use_neigh` default 0: o'chiq bo'lsa paket neighbor holati yomon bo'lgan nexthop'ga ham ketishi mumkin (kernel hujjati).
- **Anycast node'da.** Har node'da dastur holati va BGP route e'loni bog'langanligini tekshiring: xizmat tushganda e'lon qaytarib olinishi kerak (RFC 4786 4.4.1). Tez-tez flap bo'lmasligi uchun xizmat qaytganda e'lonni biroz kechiktiring.
- **Catchment'ni kuzatish.** Har node qancha trafik olayotganini o'lchang (so'rov soni, ulanish soni). Hech qanday sabab yo'q holda node'lardan birining yuklamasi keskin o'zgarsa, bu BGP yo'llari o'zgarganining belgisi (boshqa provayder yo'li, hijack, leak).
- **Uzilishlar.** Route o'zgarganda `RST` va `connection reset` xatolari ko'payadi. Ularni anycast node'lar bo'yicha taqqoslang: bitta node'ga bog'langan o'sish routing o'zgarishi belgisi.

## Xulosa

- Anycast: bir manzil bir nechta joydan e'lon qilinadi, har mijoz routing bo'yicha "yaqin" node'ga boradi. Node yiqilsa route withdraw qilinadi, mijoz hech narsani o'zgartirmaydi.
- Routing dastur holatini bilmaydi: xizmat tushganda route'ni withdraw qilish uchun route'ni health check bilan bog'lash shart. Laboratoriyada link tirik bo'lganda jarayon o'chgan node'ga 30 oqimdan 8 tasi tushib, `ECONNREFUSED` oldi.
- ECMP bir manzilga bir nechta teng yo'l bo'lganda hash orqali oqimni bir yo'lda ushlab turadi. Linux'da `fib_multipath_hash_policy` 0 faqat IP'ni, 1 portlarni ham hisobga oladi: bitta mijozdan hamma oqim policy 0 da bitta nexthop'ga tushdi.
- Nexthop soni o'zgarganda oqimlarning ko'chishi algoritmga bog'liq: modulo-N deyarli hammasini, hash-threshold o'rtada 1/3 va chetda 1/2 ni, HRW 1/N ni ko'chiradi. Linux'da o'lchov hash-threshold'ga mos keldi.
- Anycast va ECMP birga ishlaganda per-flow hash shart: per-packet balans bir tranzaksiyani turli node'larga tarqatadi. Route o'zgarganda uzoq TCP ulanishlari uziladi, qisqa tranzaksiyalar chidaydi.
- Anycast yuklamani teng bo'lmaydi: u topologiya va BGP policy natijasi. Node yuklamasini o'lchab, BGP bilan sozlash kerak.
