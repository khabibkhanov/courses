---
n: 33
slug: bgp-policy
title: "BGP yo'l tanlash, policy, prefix hijack va RPKI"
summary: "BGP bir prefiks uchun bir nechta yo'ldan bittasini qanday tanlaydi: RFC 4271 qaror jarayoni (LOCAL_PREF, AS_PATH uzunligi, ORIGIN, MED, eBGP/iBGP, IGP narxi, BGP Identifier), MED'ning non-transitive tuzoqi, policy vositalari. Prefix hijack: bir xil prefiks va more-specific e'lon (longest prefix match real Linux'da ko'rsatiladi), AS grafida hijack tarqalishi modeli. RPKI, ROA va route origin validation (Valid, Invalid, NotFound), ROV nima himoya qiladi va nimani qilmaydi. Mashqda best path tanlash algoritmi yoziladi."
duration: 60
sources:
  - id: rfc4271
    note: "9.1.1 (Phase 1: degree of preference, LOCAL_PREF), 9.1.2 (Phase 2: yo'l resolvability va AS loop), 9.1.2.2 (tie-breaking: AS_PATH uzunligi, ORIGIN, MED, eBGP/iBGP, IGP narxi, BGP Identifier, peer manzili), 5.1.5 (LOCAL_PREF qoidalari)"
  - id: rfc6811
    note: "2 (VRP, Covered/Matched, Valid/Invalid/NotFound, origin AS aniqlash, AS_SET holati), 3 va 5 (policy: validation state bo'yicha filtr yoki LOCAL_PREF, 'utmost care')"
  - id: rfc6480
    note: "2 (RPKI: resurslar taqsimotini aks ettiruvchi PKI), 3 va 3.2 (ROA: prefiks, ixtiyoriy maksimal uzunlik, bitta AS), 4 va 6 (repository va relying party local cache)"
quiz:
  - q: "Router bir prefiks uchun ikki yo'l oldi. Birinchisi: LOCAL_PREF 100, AS_PATH uzunligi 2. Ikkinchisi: LOCAL_PREF 200, AS_PATH uzunligi 5. Qaysi biri tanlanadi va nega?"
    options:
      - "Birinchisi: AS_PATH qisqa va u LOCAL_PREF'dan oldin solishtiriladi"
      - "Ikkinchisi: LOCAL_PREF AS_PATH uzunligidan oldin tekshiriladi"
      - "Ikkalasi ham: BGP trafikni ikki yo'l orasida teng bo'lib yuboradi"
      - "Birinchisi: eBGP yo'llarida LOCAL_PREF umuman solishtirilmaydi"
    answer: 1
    explain: "Qaror jarayonining 1-fazasi LOCAL_PREF bo'yicha afzallikni hisoblaydi va faqat teng afzallikdagi yo'llar 2-fazada AS_PATH uzunligi va boshqa qadamlar bilan solishtiriladi. Aynan shuning uchun LOCAL_PREF chiquvchi trafikni boshqarishning asosiy vositasi: u AS_PATH'dan kuchli."
  - q: "Bir xil LOCAL_PREF, AS_PATH uzunligi va ORIGIN. A: qo'shni AS 64501, MED 50, IGP narxi 10. B: qo'shni AS 64501, MED 10, IGP narxi 30. C: qo'shni AS 64502, MED yo'q, IGP narxi 20. Qaysi yo'l tanlanadi?"
    options:
      - "A: IGP narxi eng kichik (10), MED esa turli qo'shnilar borligida o'chadi"
      - "B: MED qiymati eng kichik (10) va u IGP narxidan oldin tekshiriladi"
      - "Qaysi biri avval qabul qilingan bo'lsa o'sha, chunki MED tartibga bog'liq"
      - "C: MED faqat A va B orasida ishlaydi, so'ng IGP narxi bo'yicha C yutadi"
    answer: 3
    explain: "MED faqat bir xil qo'shni AS'dan kelgan yo'llar orasida solishtiriladi: B bilan A solishtirilib A chiqariladi. B va C boshqa AS'dan, MED o'rtasida solishtirilmaydi, ular IGP narxi bo'yicha: 20 < 30, C yutadi. 'Juft-juft' solishtirish (A bilan B, g'olib bilan C) esa qabul tartibiga qarab turli natija beradi, shuning uchun RFC bosqichma-bosqich elimination tasvirlaydi."
  - q: "203.0.113.0/24 egasi o'z prefiksini e'lon qiladi, AS_PATH uzunligi 2. Boshqa AS bir xil prefiksning ikki yarmini (/25) e'lon qildi, AS_PATH uzunligi 6, LOCAL_PREF'lari teng. 203.0.113.10 ga paketlar qayerga ketadi?"
    options:
      - "`/25` e'lon qilgan AS'ga: longest prefix match AS_PATH'ga qaramaydi"
      - "Egasiga: uning AS_PATH'i qisqa va BGP ikki yo'ldan qisqasini tanlaydi"
      - "Ikkalasiga teng: LOCAL_PREF'lar bir xil bo'lgani uchun ECMP ishga tushadi"
      - "Qaysi e'lon avval kelgan bo'lsa o'shanga: eski yo'l barqaror deb saqlanadi"
    answer: 0
    explain: "BGP best path tanlash faqat bir xil prefiks uchun ishlaydi. /24 va /25 turli prefikslar, ular routing table'da alohida yozuv. Paketni jo'natishda longest prefix match (19-dars) eng uzun prefiksni tanlaydi, shuning uchun more-specific e'lon AS_PATH uzunligidan qat'i nazar yutadi. Himoya: o'z prefiksingizni kerakli uzunlikda e'lon qilish va ROV."
  - q: "ROA: prefiks 203.0.113.0/24, maksimal uzunlik 24, AS 64500. Router AS 64500 dan 203.0.113.0/25 e'lonini oldi. ROV natijasi qanday?"
    options:
      - "Valid: origin AS ROA'dagi bilan bir xil, prefiks esa `/24` ichida"
      - "NotFound: aynan `/25` prefiksi uchun alohida ROA yozuvi yaratilmagan"
      - "Invalid: ROA qoplaydi, lekin e'lon uzunligi maksimal uzunlikdan katta"
      - "Valid: maksimal uzunlik ma'lumot uchun, ROV uni solishtirmaydi"
    answer: 2
    explain: "VRP e'lonni 'qoplaydi' (/25 ning ustidan /24), lekin mos kelishi uchun e'lon uzunligi maksimal uzunlikdan oshmasligi va origin AS teng bo'lishi shart. /25 > 24, shuning uchun hech bir VRP mos kelmaydi va natija Invalid. Aynan maksimal uzunlik more-specific hijack'ni to'sadi. Natija NotFound bo'lishi uchun hech bir VRP prefiksni qoplamasligi kerak."
  - q: "Sizning tranzit provayderlaringizdan biri ROV bilan Invalid yo'llarni tashlaydi, ikkinchisi ROV qilmaydi. Hijacker boshqa tarmoqdan sizning /24 ni e'lon qildi (Invalid). Nima bo'ladi?"
    options:
      - "Hijack to'liq to'xtaydi: bitta provayderdagi ROV yo'lni hamma uchun bekor qiladi"
      - "ROV qilmaydigan provayder orqali hijack tarqalaveradi, ROV qiladigani esa uni tashlaydi"
      - "ROV qiladigan provayder Invalid yo'lni o'zi ishlatmaydi, lekin mijozlariga beradi"
      - "ROA borligi uchun barcha router'lar, ROV sozlanmaganlari ham, yo'lni rad etadi"
    answer: 1
    explain: "ROV har bir AS'ning mahalliy qarori: u faqat shu AS'ning qaror jarayonini o'zgartiradi. Hijack yo'li ROV qilmaydigan AS'lar orqali tarqalishda davom etadi. Modelimizda hijacker'ning to'g'ridan-to'g'ri upstream'lari ROV qilsa, hijack o'sha yerda to'xtaydi, boshqa joylarda ROV deyarli yordam bermaydi. ROA o'zi hech narsani bloklamaydi: u faqat ROV qiladiganlar uchun ma'lumot."
  - q: "Hijacker 203.0.113.0/24 ni AS_PATH `64510 64500` bilan e'lon qildi (yo'l oxirida egasining AS raqami). ROA: 203.0.113.0/24, maksimal uzunlik 24, AS 64500. ROV natijasi?"
    options:
      - "Invalid: yo'lda ROA'da ko'rsatilmagan 64510 raqami bor"
      - "Invalid: ROV AS_PATH soxtaligini imzo orqali aniqlaydi"
      - "NotFound: ROA bir nechta AS'li yo'lni qoplay olmaydi"
      - "Valid: ROV faqat yo'l oxiridagi origin AS'ni tekshiradi"
    answer: 3
    explain: "RFC 6811 bo'yicha origin AS - AS_PATH'ning oxirgi raqami. Soxta yo'l oxiriga egasining AS raqamini qo'ygan hijacker ROV'dan o'tadi. ROV faqat 'kim origin bo'lishi mumkin' degan savolga javob beradi, yo'lni tekshirmaydi. Shuning uchun ROV hijack'ning ko'p qismini to'sadi, lekin hammasini emas."
task:
  title: "BGP best path tanlash"
  prompt: |
    `bestPath(routes)` funksiyasini yozing. U bitta prefiks uchun nomzod yo'llar ro'yxatidan eng yaxshisini RFC 4271 tartibida tanlaydi. Har qadam nomzodlarni qisqartiradi, bitta yo'l qolsa to'xtash mumkin. Qadamlar:

    1. eng yuqori `localPref`;
    2. eng qisqa `asPath` (uzunlik);
    3. eng kichik `origin` (0 IGP, 1 EGP, 2 INCOMPLETE);
    4. eng kichik `med`, lekin faqat bir xil qo'shni AS (`asPath[0]`) dan kelgan yo'llar orasida: boshqa yo'ldan MED'i kichik va qo'shni AS'i bir xil bo'lgan yo'l chiqariladi;
    5. kamida bittasi eBGP (`ebgp: true`) bo'lsa, iBGP yo'llari chiqariladi;
    6. eng kichik `igpCost`;
    7. eng kichik `routerId` (IPv4 son sifatida);
    8. eng kichik `peer` manzili.

    Starter'da birinchi ikki qadam bor. Qolganlarini qo'shing. Testlar MED holatini turli qabul tartibida ham tekshiradi: juft-juft solishtirish emas, qadamma-qadam elimination kerak.
  lang: ts
  starter: |
    type Route = {
      name: string; localPref: number; asPath: number[]; origin: 0 | 1 | 2; med: number;
      ebgp: boolean; igpCost: number; routerId: string; peer: string;
    };
    const R = (name: string, o: Partial<Route>): Route => ({
      name, localPref: 100, asPath: [64501, 64510], origin: 0, med: 0, ebgp: true, igpCost: 10,
      routerId: "192.0.2.1", peer: "192.0.2.1", ...o,
    });

    // RFC 4271 qadamlari ketma-ket: har qadam nomzodlarni qisqartiradi, bitta qolsa to'xtaydi
    function bestPath(routes: Route[]): Route {
      let c = routes;
      const keepMax = (f: (r: Route) => number) => { const m = Math.max(...c.map(f)); c = c.filter((r) => f(r) === m); };
      const keepMin = (f: (r: Route) => number) => { const m = Math.min(...c.map(f)); c = c.filter((r) => f(r) === m); };
      keepMax((r) => r.localPref);                    // 1. eng yuqori LOCAL_PREF
      keepMin((r) => r.asPath.length);                // 2. eng qisqa AS_PATH
      // TODO 3: eng kichik ORIGIN
      // TODO 4: MED, lekin faqat bir xil qo'shni AS (asPath[0]) marshrutlari orasida
      // TODO 5: kamida bittasi eBGP bo'lsa, iBGP'larni olib tashlang
      // TODO 6: eng kichik igpCost
      // TODO 7-8: eng kichik routerId, keyin eng kichik peer (IP'ni net.ipv4.parse bilan songa aylantiring)
      return c[0];
    }

    const A = R("A", { asPath: [64501, 64510], med: 50, igpCost: 10 });
    const B = R("B", { asPath: [64501, 64510], med: 10, igpCost: 30 });
    const C = R("C", { asPath: [64502, 64510], igpCost: 20 });
    console.log(bestPath([A, B, C]).name, bestPath([B, C, A]).name, bestPath([C, A, B]).name);
    console.log(bestPath([R("uzun", { localPref: 200, asPath: [64501, 64502, 64503, 64510] }), R("qisqa", {})]).name);
  solution: |
    type Route = {
      name: string; localPref: number; asPath: number[]; origin: 0 | 1 | 2; med: number;
      ebgp: boolean; igpCost: number; routerId: string; peer: string;
    };
    const R = (name: string, o: Partial<Route>): Route => ({
      name, localPref: 100, asPath: [64501, 64510], origin: 0, med: 0, ebgp: true, igpCost: 10,
      routerId: "192.0.2.1", peer: "192.0.2.1", ...o,
    });

    // RFC 4271 qadamlari ketma-ket: har qadam nomzodlarni qisqartiradi, bitta qolsa to'xtaydi
    function bestPath(routes: Route[]): Route {
      let c = routes;
      const keepMax = (f: (r: Route) => number) => { const m = Math.max(...c.map(f)); c = c.filter((r) => f(r) === m); };
      const keepMin = (f: (r: Route) => number) => { const m = Math.min(...c.map(f)); c = c.filter((r) => f(r) === m); };
      keepMax((r) => r.localPref);                    // 1. eng yuqori LOCAL_PREF
      keepMin((r) => r.asPath.length);                // 2. eng qisqa AS_PATH
      keepMin((r) => r.origin);                       // 3. eng kichik ORIGIN
      // 4. MED: faqat bir xil qo'shni AS'dan kelgan marshrutlar orasida
      c = c.filter((r) => !c.some((o) => o.asPath[0] === r.asPath[0] && o.med < r.med));
      if (c.some((r) => r.ebgp)) c = c.filter((r) => r.ebgp);   // 5. eBGP > iBGP
      keepMin((r) => r.igpCost);                      // 6. NEXT_HOP'gacha IGP narxi
      keepMin((r) => net.ipv4.parse(r.routerId));     // 7. eng kichik BGP Identifier
      keepMin((r) => net.ipv4.parse(r.peer));         // 8. eng kichik peer manzili
      return c[0];
    }

    const A = R("A", { asPath: [64501, 64510], med: 50, igpCost: 10 });
    const B = R("B", { asPath: [64501, 64510], med: 10, igpCost: 30 });
    const C = R("C", { asPath: [64502, 64510], igpCost: 20 });
    console.log(bestPath([A, B, C]).name, bestPath([B, C, A]).name, bestPath([C, A, B]).name);
    console.log(bestPath([R("uzun", { localPref: 200, asPath: [64501, 64502, 64503, 64510] }), R("qisqa", {})]).name);
  solutionNotes: |
    - Algoritm filtrlar zanjiri: har qadam `c` (nomzodlar) ro'yxatini toraytiradi. `keepMax` va `keepMin` yordamchilari "eng yaxshi qiymatga teng bo'lganlarni qoldirish" ni bajaradi: teng qiymatli yo'llar keyingi qadamga o'tadi. Bu RFC'dagi "not tied for ... remove" iborasining aynan o'zi.
    - MED qadami eng nozik joy. Har yo'l uchun "bir xil qo'shni AS'dan kelgan va MED'i kichikroq boshqa yo'l bormi" deb tekshiriladi va bor bo'lsa chiqariladi. Boshqa qo'shni AS'dan kelganlar MED bo'yicha bir-biriga tegmaydi. Juft-juft taqqoslash (`reduce`) MED'da transitive emas va qabul tartibiga bog'liq natija beradi: A, B, C holatida uch xil tartib uch xil g'olib beradi.
    - `filter` ichida `c.some(...)` chaqirilganda `c` hali eski ro'yxat bo'ladi: tayinlash filtr tugagandan keyin bajariladi. Shuning uchun chiqarish tartibga bog'liq emas.
    - eBGP afzalligi shartli: faqat nomzodlar orasida kamida bitta eBGP yo'l bo'lsa ishlaydi. Hammasi iBGP bo'lsa, bu qadam hech narsani o'zgartirmaydi.
    - IP manzillarni matn sifatida solishtirmang: `"192.0.2.9"` matn tartibida `"192.0.2.30"` dan katta chiqadi. `net.ipv4.parse` bilan songa aylantiring.
  checklist:
    - "Qadamlar RFC tartibida: LOCAL_PREF, AS_PATH uzunligi, ORIGIN, MED, eBGP, IGP narxi, router ID, peer manzili"
    - "MED faqat bir xil qo'shni AS yo'llari orasida solishtiriladi"
    - "MED natijasi nomzodlar tartibiga bog'liq emas"
    - "IP manzillar songa aylantirilib solishtiriladi"
---

## Muammo

Ikkita provayderga ulangansiz: arzon tranzit (A) va qimmat, lekin sifatli tranzit (B). Siz `203.0.113.0/24` ni ikkalasiga e'lon qilgansiz, javob trafigi ham ikkalasidan kirishi va chiqishi mumkin. Hisob-kitoblarda esa trafikning ko'pi arzon provayder orqali ketishi kerak edi, aslida esa qimmat tranzit to'lib ketgan. Nega? Provayderlar sizning prefiksingizga qancha yo'l ko'rsa, ular orasidan bittasini tanlaydi. Qaysi qoida bo'yicha? Va siz bu tanlovga qanday ta'sir qila olasiz?

Ikkinchi vaziyat: ertalab bir hamkor "API'ga yetib bo'lmayapti" deydi, boshqa hamkorlar ishlayapti. Sizning tarmog'ingizda o'zgarish yo'q, prefiks e'lon qilingan, sessiya `Established`. Lekin hamkorning provayderi sizning `203.0.113.0/24` ni boshqa AS orqali ko'rmoqda: kimdir xato yoki ataylab shu prefiksni (yoki uning yarmini) o'zi e'lon qilgan. Provayder esa BGP bo'yicha ikki yo'ldan birini "eng yaxshi" deb tanlagan va u sizniki emas.

Ikkala holatning ildizi bir xil: BGP'da bir prefiks uchun ko'p yo'l bo'ladi va "eng yaxshi"ni tanlash siyosatga bog'liq. Bu darsda tanlash algoritmini, uni boshqarish vositalarini va uning zaif joyini (kim nimani e'lon qilishi mumkinligini hech kim tekshirmasligini) ko'ramiz.

## Asosiy g'oya

### Qaror jarayoni

Speaker har qo'shnidan olgan yo'llarni saqlaydi (Adj-RIB-In), ulardan har prefiks uchun bittasini tanlab asosiy BGP jadvaliga qo'yadi (Loc-RIB) va tanlanganini qo'shnilarga uzatadi (Adj-RIB-Out). RFC 4271 9.1 bo'limi bu jarayonni uch faza deb tasvirlaydi:

1. **Phase 1: afzallik darajasini hisoblash.** Har yangi yo'l uchun "degree of preference". iBGP peer'dan kelgan yo'lda u `LOCAL_PREF` atributidan olinadi yoki mahalliy policy hisoblaydi. eBGP'dan kelgan yo'lda mahalliy policy hisoblaydi va natija iBGP'ga uzatishda `LOCAL_PREF` qilib qo'yiladi (RFC 4271 9.1.1 va 5.1.5). `LOCAL_PREF` AS ichida ulashiladi va AS'dan tashqariga yuborilmaydi.
2. **Phase 2: tanlash.** Teng afzallikdagi yo'llar orasidan bittasi tanlanadi (quyida).
3. **Phase 3: tarqatish.** Tanlangan yo'l policy bo'yicha qo'shnilarga uzatiladi.

Phase 2'dan oldin ikki turdagi yo'l tanlovdan chiqariladi: NEXT_HOP'i yetib bo'lmaydigan yo'l (marshrutni IGP bilan topib bo'lmasa) va AS_PATH'da o'z AS raqami bor yo'l (loop, 32-dars). Qolganlari uchun RFC 9.1.2.2 tartib bilan tie-breaking qiladi: **"tartib bo'yicha qo'llanishi MUST"**, ya'ni tartib standartning o'zi bilan belgilangan va natija implementatsiyaga bog'liq emas. Bitta yo'l qolishi bilan algoritm to'xtaydi:

| # | Qadam | Qaysi yo'l qoladi |
|---|---|---|
| 1 | LOCAL_PREF (Phase 1) | eng yuqori |
| 2 | AS_PATH uzunligi | eng qisqa (AS_SET butunicha 1 deb sanaladi) |
| 3 | ORIGIN | eng kichik: IGP (0) < EGP (1) < INCOMPLETE (2) |
| 4 | MULTI_EXIT_DISC | eng kichik, faqat bir xil qo'shni AS'dan kelganlar orasida |
| 5 | eBGP yoki iBGP | kamida bitta eBGP bo'lsa, iBGP'lar chiqariladi |
| 6 | NEXT_HOP'gacha IGP narxi | eng kichik |
| 7 | BGP Identifier | eng kichik (yo'lni aytgan speaker'niki) |
| 8 | Peer manzili | eng kichik |

Yo'l topilmagan MED nol deb sanaladi (eng yaxshi qiymat). Bu ro'yxatni yodlash shart emas, lekin mantiqini bilish kerak: avval siyosat (LOCAL_PREF), keyin "sirtqi" ko'rsatkich (AS_PATH), keyin qo'shni AS'ning maslahati (MED), keyin AS ichidagi texnik narx (IGP) va oxirida deterministik tie-break, ya'ni bir xil kirishda doim bir xil javob.

### Policy: kim nimani tanlaydi

Mexanizm texnik, mazmuni esa iqtisodiy (31-darsda: transit pullik, peering odatda ikki tomonlama bepul, mijoz pul to'laydi). Operatorlar shuning uchun import policy'da yo'llarga **LOCAL_PREF** beradi: mijozdan olingan yo'l eng yuqori (u uchun pul to'lashadi), peer'dan o'rtacha, tranzit provayderdan eng past. Mantiq oddiy: agar bir prefiksga ham mijoz, ham tranzit orqali borish mumkin bo'lsa, mijozga trafik yuborish daromad, tranzitga yuborish xarajat. Yo'lning qisqaligi bu qarorga ta'sir qilmaydi, chunki LOCAL_PREF AS_PATH'dan oldin tekshiriladi.

Bu sizga ham tegishli. "Trafik qaysi provayder orqali chiqadi" degan savol LOCAL_PREF bilan hal bo'ladi (siz boshqarasiz). "Trafik qaysi provayder orqali **kiradi**" esa sizga emas, qo'shnilaringizga bog'liq: siz faqat ularga ta'sir qilishga urinishingiz mumkin:

- **AS_PATH prepend**: o'z AS raqamingizni bir necha marta qo'shib yo'lni "uzunroq" qilish. Qo'shnilarning ko'pchiligi AS_PATH'ni LOCAL_PREF'dan keyin ko'rgani uchun bu faqat LOCAL_PREF teng bo'lgan joylarda ishlaydi.
- **MED**: bitta qo'shni AS'ga "men tomondan shu kirish yaxshiroq" deyish. U faqat shu bitta AS'ning qaroriga ta'sir qiladi va non-transitive (32-dars): keyingi AS'ga o'tmaydi.
- **Community**: yo'lga yorliq biriktirish (masalan NO_EXPORT, RFC 4786 4.4.6 da shu maqsadda tilga olinadi), qo'shni esa yorliq bo'yicha o'z policy'sini qo'llaydi. Qaysi yorliq nimani bildirishini har provayder o'z hujjatida yozadi.

Shuning uchun birinchi muammo (qimmat provayder to'lib ketishi) odatda shunday hal bo'ladi: chiquvchi trafik uchun arzon provayderga yuqori LOCAL_PREF, kiruvchi trafik uchun qimmat provayderga prepend va qo'shnidan community orqali so'rash.

## Chuqurroq: tanlashdagi nozik joylar

### MED qanday tuzoq

MED faqat bir xil qo'shni AS'dan kelgan yo'llar orasida solishtiriladi (qo'shni AS yo'ldan olinadi). Bu cheklov algoritmni juft-juft solishtiriladigan qoidaga aylantirib bo'lmaydigan qiladi: A (MED 50) B (MED 10) dan yomon, B C dan yomon (IGP narxi), C esa A dan yomon (IGP narxi). Bu aylanma bo'lib, qaysi yo'l "eng yaxshi"ligi taqqoslash tartibiga bog'liq bo'lib qoladi. Shuning uchun RFC bosqichma-bosqich elimination tasvirlaydi: avval MED qadamida har qo'shni AS guruhidan MED bo'yicha yomonlari chiqariladi, keyin qolganlar IGP bo'yicha solishtiriladi. Quyida buni laboratoriyada ko'ramiz.

Ikkinchi nozik joy: MED, IGP narxi va BGP Identifier qadamlari AS ichidagi hamma speaker'lar bir xil ma'lumotni va bir xil algoritmni qo'llashiga tayanadi. RFC bu taxminni aniq yozadi. Aks holda ikki router bir-biriga "o'zimdan chiqma, sen orqali chiqaman" deb forwarding loop hosil qilishi mumkin.

### Ko'p yo'l bo'lsa bitta tanlanadi

Yuqoridagi algoritm doim **bitta** yo'l beradi. Teng yo'llar bo'yicha trafikni bo'lish (multipath) alohida sozlanadi va ECMP mexanizmiga tayanadi (34-dars). BGP o'zi har prefiksga bitta "best" yo'l uzatadi.

### Prefix hijack

BGP'da prefiksni kim e'lon qilishi mumkinligini protokol tekshirmaydi. Qo'shnidan kelgan e'longa siz (yoki provayderingiz) ishonasiz yoki ishonmaysiz: filtr va siyosat bilan. Xato yoki niyat tufayli noto'g'ri e'lon ikki ko'rinishda bo'ladi:

- **Bir xil prefiks.** Hijacker ham `203.0.113.0/24` ni e'lon qiladi. Bu oddiy raqobat: har router ikki yo'ldan eng yaxshisini tanlaydi (LOCAL_PREF, keyin AS_PATH uzunligi...). Tarmoq ikkiga bo'linadi: hijacker'ga yaqin AS'lar unga, egasiga yaqinlar egasiga yuboradi.
- **More-specific.** Hijacker `203.0.113.0/25` va `203.0.113.128/25` ni e'lon qiladi. BGP bularni boshqa prefiks deb hisoblaydi: tanlash ularning orasida emas. Paketni yuborishda esa routing table'dagi longest prefix match (19-dars) eng uzun prefiksni tanlaydi, shuning uchun hijack, AS_PATH qancha uzun bo'lsa ham, **hamma** joyda yutadi, to'g'ri e'lon qilingan /24 esa chetda qoladi.

Amalda ko'p tarmoq import policy'sida juda uzun prefikslarni (IPv4 uchun odatda /24 dan uzunini) rad etadi (RFC 4786 4.4.2 shunday filtrlarni tilga oladi), shuning uchun real hijack /24 ga qadar tushadi. Bu cheklov ham himoya, ham muammo: siz o'zingiz /24 dan kichik blokni Internet'da e'lon qila olmaysiz.

Haqiqiy Linux routing table'da longest prefix match qanday ishlashini o'zimiz ko'ramiz. Bir namespace'da egasining `/24` yo'li (metric 1, yaxshi) va "hijacker" `/25` yo'li (metric 1000, juda yomon) bor. Yomon metric ahamiyatsiz bo'lishi kerak:

```bash
ip netns add l33
ip netns exec l33 ip link add v33a type veth peer name v33pa
ip netns exec l33 ip link add v33b type veth peer name v33pb
ip netns exec l33 ip addr add 192.0.2.2/30 dev v33a
ip netns exec l33 ip addr add 198.51.100.2/30 dev v33b
# (to'rt interfeys ham up)
ip netns exec l33 ip route add 203.0.113.0/24 via 192.0.2.1 dev v33a metric 1
ip netns exec l33 ip route get 203.0.113.10
ip netns exec l33 ip route add 203.0.113.0/25 via 198.51.100.1 dev v33b metric 1000
ip netns exec l33 ip route get 203.0.113.10
ip netns exec l33 ip route get 203.0.113.200
```

```text
203.0.113.10 via 192.0.2.1 dev v33a src 192.0.2.2 uid 0 
    cache 
203.0.113.10 via 198.51.100.1 dev v33b src 198.51.100.2 uid 0 
    cache 
203.0.113.200 via 192.0.2.1 dev v33a src 192.0.2.2 uid 0 
    cache 
```

`/25` qo'shilgach, `203.0.113.10` uning ichiga tushadi va paket "yomon" metric'li yo'l bilan ketadi. `203.0.113.200` esa `/25` ga kirmaydi va `/24` bilan ketadi. Metric yoki AS_PATH uzunligi uzun prefiksni bekor qilmaydi. Routing table'da ham, BGP'da ham.

### RPKI va route origin validation

Hijack'ga qarshi birinchi himoya qatlami: "bu prefiksni shu AS e'lon qilishi mumkinmi?" degan savolga kriptografik javob. U **RPKI** (Resource Public Key Infrastructure, RFC 6480) deb ataladi:

- RPKI IP manzil va AS raqamlarini taqsimlash ierarxiyasini (IANA, RIR'lar, LIR/provayderlar) aks ettiruvchi sertifikatlar PKI'sidir. Sertifikat egasining kalitini unga ajratilgan manzil blokiga bog'laydi.
- Prefiks egasi **ROA** (Route Origin Authorization) imzolaydi: "shu prefiksni (va maksimal shu uzunlikkacha bo'lgan qismlarini) shu AS e'lon qila oladi". Bitta ROA bitta AS raqamiga ega.
- ROA'lar ommaviy repository'larda yotadi. Tarmoq operatori **relying party** dasturini ishga tushiradi: u repository'lardan hamma ROA'ni yuklab, imzolarini tekshiradi va tekshirilgan ro'yxatni (har yozuv: prefiks, maksimal uzunlik, AS, ya'ni **VRP**) router'larga mahalliy cache sifatida beradi.

Router har e'lonni VRP bilan solishtiradi (RFC 6811 2-bo'lim) va uch natijadan birini beradi:

- **Valid**: kamida bitta VRP e'lonni "qoplaydi" va "mos keladi";
- **Invalid**: VRP'lar qoplaydi, lekin hech biri mos kelmaydi;
- **NotFound**: hech bir VRP prefiksni qoplamaydi (ROA yaratilmagan).

"Qoplash" - VRP prefiksi e'lon prefiksidan qisqa yoki teng va ularning boshi bir xil. "Mos kelish" - qoplash bo'lsa, e'lon uzunligi VRP'ning maksimal uzunligidan oshmaydi va origin AS VRP'dagi AS bilan teng. Origin AS - AS_PATH'ning **oxirgi** raqami. Oxirgi segment AS_SET bo'lsa, origin "yo'q" deb sanaladi va hech bir VRP mos kelmaydi.

RFC o'zi best path tanlashni o'zgartirmaydi. Natijaga qarab nima qilish mahalliy policy: Invalid yo'llarni tashlash yoki LOCAL_PREF'ni pasaytirish (RFC 6811 5-bo'lim). Ko'p tarmoq Invalid'ni tashlaydi. NotFound yo'llarni tashlash esa hali ROA'siz prefikslar ko'pligi uchun odatda mumkin emas.

## Misol: tanlash, hijack va ROV

### Qaysi qadam hal qiladi

Quyidagi model har juftlik uchun qaysi qadam g'olibni aniqlaganini ko'rsatadi. U faqat tushuntirish uchun: juft-juft solishtiradi (buning zaif joyi keyingi blokda).

```net run
type Route = {
  name: string; localPref: number; asPath: number[]; origin: 0 | 1 | 2; med: number;
  ebgp: boolean; igpCost: number; routerId: string; peer: string;
};
const R = (name: string, o: Partial<Route>): Route => ({
  name, localPref: 100, asPath: [64501, 64510], origin: 0, med: 0, ebgp: true, igpCost: 10,
  routerId: "192.0.2.1", peer: "192.0.2.1", ...o,
});

// ikki marshrutni solishtirib, qaysi qadam hal qilganini aytadi (faqat tushuntirish uchun)
function decide(a: Route, b: Route): string {
  if (a.localPref !== b.localPref) return `LOCAL_PREF: ${a.localPref > b.localPref ? a.name : b.name}`;
  if (a.asPath.length !== b.asPath.length) return `AS_PATH uzunligi: ${a.asPath.length < b.asPath.length ? a.name : b.name}`;
  if (a.origin !== b.origin) return `ORIGIN: ${a.origin < b.origin ? a.name : b.name}`;
  if (a.asPath[0] === b.asPath[0] && a.med !== b.med) return `MED: ${a.med < b.med ? a.name : b.name}`;
  if (a.ebgp !== b.ebgp) return `eBGP afzal: ${a.ebgp ? a.name : b.name}`;
  if (a.igpCost !== b.igpCost) return `IGP narxi: ${a.igpCost < b.igpCost ? a.name : b.name}`;
  if (a.routerId !== b.routerId) return `BGP Identifier: ${net.ipv4.parse(a.routerId) < net.ipv4.parse(b.routerId) ? a.name : b.name}`;
  return `peer manzili: ${net.ipv4.parse(a.peer) < net.ipv4.parse(b.peer) ? a.name : b.name}`;
}

const cases: [string, Route, Route][] = [
  ["uzun yo'l, lekin yuqori LOCAL_PREF", R("arzon-tranzit", { localPref: 200, asPath: [64501, 64502, 64503, 64510] }), R("qimmat-tranzit", { asPath: [64520, 64510] })],
  ["LOCAL_PREF teng, yo'l qisqa", R("A", { asPath: [64501, 64510] }), R("B", { asPath: [64520, 64521, 64510] })],
  ["yo'l ham teng, ORIGIN farqi", R("A", { origin: 2 }), R("B", { origin: 0, asPath: [64520, 64510] })],
  ["bir xil qo'shni AS, MED farqi", R("A", { med: 50 }), R("B", { med: 10, peer: "192.0.2.5", routerId: "192.0.2.5" })],
  ["iBGP va eBGP, qolgani teng", R("A", { ebgp: false, asPath: [64520, 64510] }), R("B", { ebgp: true })],
  ["hammasi teng, IGP narxi", R("A", { igpCost: 30, asPath: [64520, 64510] }), R("B", { igpCost: 10 })],
  ["hammasi teng, router ID", R("A", { routerId: "192.0.2.9", peer: "192.0.2.9", asPath: [64520, 64510] }), R("B", { routerId: "192.0.2.3", peer: "192.0.2.3" })],
];
net.table(cases.map(([nom, a, b]) => ({ vaziyat: nom, hal_qilgan_qadam: decide(a, b) })));
```

```text
 vaziyat                            | hal_qilgan_qadam
------------------------------------+---------------------------
 uzun yo'l, lekin yuqori LOCAL_PREF | LOCAL_PREF: arzon-tranzit
 LOCAL_PREF teng, yo'l qisqa        | AS_PATH uzunligi: A
 yo'l ham teng, ORIGIN farqi        | ORIGIN: B
 bir xil qo'shni AS, MED farqi      | MED: B
 iBGP va eBGP, qolgani teng         | eBGP afzal: B
 hammasi teng, IGP narxi            | IGP narxi: B
 hammasi teng, router ID            | BGP Identifier: B
```

Birinchi satr muammo bayonining javobi: "arzon-tranzit" yo'li uch marta uzunroq, lekin LOCAL_PREF 200 ga ega va shu uchun yutadi, AS_PATH hatto solishtirilmaydi. Keyingi satrlarda har safar oldingi qadamlar teng qilib qo'yilgan, shuning uchun hal qiluvchi qadam navbat bilan pastga tushadi. Oxirgi ikki qadam (router ID, peer manzili) ma'lumot bo'yicha mutlaqo o'zboshimchalik: ular faqat natijani deterministik qiladi.

### MED va juft-juft solishtirishning tuzog'i

Endi MED bilan A, B, C holati: bir xil LOCAL_PREF, uzunlik, ORIGIN. A va B bir qo'shni AS'dan, C boshqa AS'dan. "Juft-juft" yondashuv (ikkisini solishtir, g'olibni uchinchisi bilan) qabul tartibi o'zgarganda har xil g'olib beradi. Bosqichma-bosqich elimination esa yagona javobni.

```net run
type Route = { name: string; neighborAs: number; med: number; igpCost: number };
const A: Route = { name: "A", neighborAs: 64501, med: 50, igpCost: 10 };
const B: Route = { name: "B", neighborAs: 64501, med: 10, igpCost: 30 };
const C: Route = { name: "C", neighborAs: 64502, med: 0, igpCost: 20 };

// juftlik solishtiruvi: MED faqat bir xil qo'shni AS'dan kelgan marshrutlarda taqqoslanadi
function better(x: Route, y: Route): Route {
  if (x.neighborAs === y.neighborAs && x.med !== y.med) return x.med < y.med ? x : y;
  return x.igpCost <= y.igpCost ? x : y;
}
const orders: Route[][] = [[A, B, C], [B, C, A], [C, A, B]];
net.table(orders.map((o) => ({ tartib: o.map((r) => r.name).join(","), g_olib: o.reduce(better).name })));

// bosqichma-bosqich elimination: avval MED (har qo'shni AS ichida), keyin IGP narxi
function staged(routes: Route[]): Route {
  let left = routes.filter((r) => !routes.some((o) => o.neighborAs === r.neighborAs && o.med < r.med));
  const min = Math.min(...left.map((r) => r.igpCost));
  left = left.filter((r) => r.igpCost === min);
  return left[0];
}
console.log("elimination:", orders.map((o) => staged(o).name));
```

```text
 tartib | g_olib
--------+--------
 A,B,C  | C
 B,C,A  | A
 C,A,B  | B
elimination: [
  "C",
  "C",
  "C"
]
```

Juft-juft: uch tartib uch xil g'olib. A B ga yutqazadi (MED), B C ga yutqazadi (IGP), C esa A ga yutqazadi (IGP), ya'ni taqqoslash aylana hosil qiladi. Elimination uchala tartibda ham `C` beradi: avval MED qadamida A chiqarib tashlanadi (B bilan bir AS, MED kattaroq), keyin B va C IGP narxi bo'yicha (20 < 30). Standart esa aniq: bosqichma-bosqich elimination.

### Mashq: best path

Yuqoridagi ikki blokning g'oyasini birlashtirib, `bestPath` funksiyasini yozing. Starter'da birinchi ikki qadam bor.

```net run
type Route = {
  name: string; localPref: number; asPath: number[]; origin: 0 | 1 | 2; med: number;
  ebgp: boolean; igpCost: number; routerId: string; peer: string;
};
const R = (name: string, o: Partial<Route>): Route => ({
  name, localPref: 100, asPath: [64501, 64510], origin: 0, med: 0, ebgp: true, igpCost: 10,
  routerId: "192.0.2.1", peer: "192.0.2.1", ...o,
});

// RFC 4271 qadamlari ketma-ket: har qadam nomzodlarni qisqartiradi, bitta qolsa to'xtaydi
function bestPath(routes: Route[]): Route {
  let c = routes;
  const keepMax = (f: (r: Route) => number) => { const m = Math.max(...c.map(f)); c = c.filter((r) => f(r) === m); };
  const keepMin = (f: (r: Route) => number) => { const m = Math.min(...c.map(f)); c = c.filter((r) => f(r) === m); };
  keepMax((r) => r.localPref);                    // 1. eng yuqori LOCAL_PREF
  keepMin((r) => r.asPath.length);                // 2. eng qisqa AS_PATH
  // TODO 3: eng kichik ORIGIN
  // TODO 4: MED, lekin faqat bir xil qo'shni AS (asPath[0]) marshrutlari orasida
  // TODO 5: kamida bittasi eBGP bo'lsa, iBGP'larni olib tashlang
  // TODO 6: eng kichik igpCost
  // TODO 7-8: eng kichik routerId, keyin eng kichik peer (IP'ni net.ipv4.parse bilan songa aylantiring)
  return c[0];
}

const A = R("A", { asPath: [64501, 64510], med: 50, igpCost: 10 });
const B = R("B", { asPath: [64501, 64510], med: 10, igpCost: 30 });
const C = R("C", { asPath: [64502, 64510], igpCost: 20 });
console.log(bestPath([A, B, C]).name, bestPath([B, C, A]).name, bestPath([C, A, B]).name);
console.log(bestPath([R("uzun", { localPref: 200, asPath: [64501, 64502, 64503, 64510] }), R("qisqa", {})]).name);
```

```net test
check("LOCAL_PREF yo'l uzunligidan ustun, teng bo'lsa qisqa AS_PATH yutadi", () =>
  bestPath([R("uzun", { localPref: 200, asPath: [64501, 64502, 64503, 64510] }), R("qisqa", {})]).name === "uzun" &&
  bestPath([R("uzun", { asPath: [64501, 64502, 64510] }), R("qisqa", { asPath: [64503, 64510] })]).name === "qisqa");
check("ORIGIN: IGP (0) INCOMPLETE (2) dan yaxshi", () =>
  bestPath([R("x", { origin: 2 }), R("y", { origin: 0 })]).name === "y");
check("MED: tartibdan qat'i nazar bir xil natija (A, B, C aylanma holati)", () => {
  const a = R("A", { asPath: [64501, 64510], med: 50, igpCost: 10 });
  const b = R("B", { asPath: [64501, 64510], med: 10, igpCost: 30 });
  const c = R("C", { asPath: [64502, 64510], igpCost: 20 });
  return [[a, b, c], [b, c, a], [c, a, b]].every((o) => bestPath(o).name === "C");
});
check("MED boshqa qo'shni AS bilan solishtirilmaydi", () =>
  bestPath([R("x", { asPath: [64501, 64510], med: 500, igpCost: 5 }), R("y", { asPath: [64502, 64510], med: 1, igpCost: 9 })]).name === "x");
check("eBGP iBGP'dan afzal, IGP narxi bundan keyin", () =>
  bestPath([R("ibgp", { ebgp: false, igpCost: 1 }), R("ebgp", { igpCost: 50 })]).name === "ebgp");
check("hammasi teng: kichik BGP Identifier, keyin kichik peer manzili", () => {
  const x = R("x", { routerId: "192.0.2.9", peer: "192.0.2.9" });
  const y = R("y", { routerId: "192.0.2.3", peer: "192.0.2.30" });
  const z = R("z", { routerId: "192.0.2.3", peer: "192.0.2.20" });
  return bestPath([x, y]).name === "y" && bestPath([x, y, z]).name === "z";
});
```

### Hijack AS grafida (model)

Endi AS grafida hijack qanday tarqalishini ko'ramiz. Model: 7 ta AS, egasi 64500, hijacker 64510 (u 64504 va 64505 orqali ulangan). Har AS har prefiks uchun eng qisqa AS_PATH'li yo'lni tanlaydi (teng bo'lsa qo'shni AS raqami kichigi). Keyin 203.0.113.10 ga paket yuborishda longest prefix match qo'llanadi. Oxirgi uch qator ROV yoqilgan AS'lar ro'yxati bilan: Invalid yo'llarni qabul qilmaydi va uzatmaydi. Ko'rsatkich: hijacker'ga ketadigan AS'lar soni, jami 6 ta (egasi va hijacker'ning o'zi hisobda emas).

```net run
// AS graf (tranzit/peering farqisiz, faqat AS_PATH uzunligi hal qiladi)
const edges: [number, number][] = [[64500, 64501], [64500, 64502], [64501, 64503], [64502, 64504], [64503, 64505], [64504, 64505], [64505, 64510], [64504, 64510], [64503, 64506]];
const adj = new Map<number, number[]>();
for (const [a, b] of edges) { adj.set(a, [...(adj.get(a) ?? []), b]); adj.set(b, [...(adj.get(b) ?? []), a]); }
const VICTIM = 64500, HIJACKER = 64510;

type Ann = { prefix: string; origin: number };
// har AS har prefiks uchun eng qisqa AS_PATH'li marshrutni tanlaydi (teng bo'lsa qo'shni AS raqami kichigi)
function ribFor(ann: Ann, rov: Set<number>, vrps: { prefix: string; max: number; as: number }[]) {
  const best = new Map<number, { path: number[] }>();
  const q: { as: number; path: number[] }[] = [{ as: ann.origin, path: [ann.origin] }];
  best.set(ann.origin, { path: [ann.origin] });
  while (q.length) {
    const { as, path } = q.shift()!;
    for (const n of adj.get(as)!) {
      const np = [n, ...path];
      if (path.includes(n)) continue;
      if (rov.has(n)) {                                  // ROV: Invalid marshrutni qabul qilmaydi
        const c = net.cidr(ann.prefix);
        const covered = vrps.filter((v) => net.cidr(v.prefix).prefix <= c.prefix && net.cidr(v.prefix).contains(c.network));
        const matched = covered.some((v) => c.prefix <= v.max && v.as === ann.origin);
        if (covered.length && !matched) continue;
      }
      const cur = best.get(n);
      if (!cur || np.length < cur.path.length || (np.length === cur.path.length && np[1] < cur.path[1])) {
        best.set(n, { path: np });
        q.push({ as: n, path: np });
      }
    }
  }
  return best;
}

function scenario(nom: string, hijack: string[], rov: number[]) {
  const vrps = [{ prefix: "203.0.113.0/24", max: 24, as: VICTIM }];
  const anns: Ann[] = [{ prefix: "203.0.113.0/24", origin: VICTIM }, ...hijack.map((p) => ({ prefix: p, origin: HIJACKER }))];
  const ribs = anns.map((a) => ({ a, rib: ribFor(a, new Set(rov), vrps) }));
  let toHijacker = 0, total = 0;
  for (const as of adj.keys()) {
    if (as === VICTIM || as === HIJACKER) continue;
    total++;
    // har prefiks uchun eng qisqa AS_PATH'li marshrut; keyin forwarding: longest prefix match (203.0.113.10)
    const byPrefix = new Map<string, { origin: number; len: number }>();
    for (const { a, rib } of ribs) {
      const r = rib.get(as);
      const cur = byPrefix.get(a.prefix);
      if (r && (!cur || r.path.length < cur.len)) byPrefix.set(a.prefix, { origin: a.origin, len: r.path.length });
    }
    const usable = [...byPrefix.entries()].filter(([p]) => net.cidr(p).contains("203.0.113.10"));
    usable.sort((x, y) => net.cidr(y[0]).prefix - net.cidr(x[0]).prefix);
    if (usable[0][1].origin === HIJACKER) toHijacker++;
  }
  return { stsenariy: nom, rov_AS: rov.join(",") || "yo'q", hijacker_ga_ketadi: `${toHijacker} / ${total}` };
}
net.table([
  scenario("hijack yo'q", [], []),
  scenario("bir xil /24", ["203.0.113.0/24"], []),
  scenario("ikkita /25", ["203.0.113.0/25", "203.0.113.128/25"], []),
  scenario("ikkita /25", ["203.0.113.0/25", "203.0.113.128/25"], [64505]),
  scenario("ikkita /25", ["203.0.113.0/25", "203.0.113.128/25"], [64504, 64505]),
  scenario("ikkita /25", ["203.0.113.0/25", "203.0.113.128/25"], [64501, 64503, 64506]),
]);
```

```text
 stsenariy   | rov_AS            | hijacker_ga_ketadi
-------------+-------------------+--------------------
 hijack yo'q | yo'q              | 0 / 6
 bir xil /24 | yo'q              | 2 / 6
 ikkita /25  | yo'q              | 6 / 6
 ikkita /25  | 64505             | 5 / 6
 ikkita /25  | 64504,64505       | 0 / 6
 ikkita /25  | 64501,64503,64506 | 3 / 6
```

Bir xil /24 e'lon qilinsa, AS'larning ikkitasi hijacker yo'lini eng qisqa deb topdi, qolgan to'rttasi egasini: tarmoq ikkiga bo'lindi. Ikkita /25 e'lon qilinsa, hamma oltita AS hijacker'ga ketadi: egasining /24'i longest prefix match oldida hech narsa. ROV'ning ta'siri joylashuvga bog'liq: faqat 64505 da ROV bo'lsa, hijacker hali 64504 orqali hammaga tarqaladi (5/6). 64504 va 64505 (hijacker'ning ikkala to'g'ridan-to'g'ri upstream'i) ROV qilsa, hijack u yerda to'xtaydi (0/6). Oxirgi satr: ROV boshqa AS'larda (64501, 64503, 64506) bo'lsa, hijacker upstream'lari uni tashlamagani uchun hijack yarmini egallaydi: ROV qilayotgan AS hijack'dan himoyalanadi, lekin hamma emas. Bu model, real Internet o'lchovi emas.

### ROV qaror jadvali

ROV'ning o'zi qanday qaror qilishini alohida ko'ramiz: ROA ro'yxati va bir nechta e'lon.

```net run
type Vrp = { prefix: string; maxLength: number; asn: number };
const vrps: Vrp[] = [
  { prefix: "203.0.113.0/24", maxLength: 24, asn: 64500 },   // ROA: faqat /24, faqat AS64500
  { prefix: "198.51.100.0/22", maxLength: 24, asn: 64501 },  // ROA: /22 dan /24 gacha
  { prefix: "198.51.100.0/22", maxLength: 24, asn: 64502 },  // ikkinchi ROA: boshqa AS ham ruxsat olgan
];
// originAs null bo'lsa: AS_PATH oxiri AS_SET (hech qaysi VRP mos kelmaydi)
function validate(prefix: string, originAs: number | null): "Valid" | "Invalid" | "NotFound" {
  const c = net.cidr(prefix);
  const covering = vrps.filter((v) => { const vc = net.cidr(v.prefix); return vc.prefix <= c.prefix && vc.contains(c.network); });
  if (covering.length === 0) return "NotFound";
  const matched = covering.some((v) => originAs === v.asn && c.prefix <= v.maxLength);
  return matched ? "Valid" : "Invalid";
}
const cases: [string, string, number | null][] = [
  ["egasi o'z prefiksini e'lon qiladi", "203.0.113.0/24", 64500],
  ["boshqa AS shu prefiksni e'lon qiladi", "203.0.113.0/24", 64510],
  ["egasi, lekin /25 (maxLength dan uzun)", "203.0.113.0/25", 64500],
  ["/22 ichidagi /24, ikkinchi ruxsat berilgan AS", "198.51.100.0/24", 64502],
  ["/22 ichidagi /24, ruxsat yo'q AS", "198.51.100.0/24", 64510],
  ["ROA yo'q prefiks", "192.0.2.0/24", 64510],
  ["AS_SET bilan tugaydigan yo'l", "203.0.113.0/24", null],
];
net.table(cases.map(([nom, p, o]) => ({ holat: nom, prefiks: p, origin: o ?? "AS_SET", natija: validate(p, o) })));
```

```text
 holat                                         | prefiks         | origin | natija
-----------------------------------------------+-----------------+--------+----------
 egasi o'z prefiksini e'lon qiladi             | 203.0.113.0/24  | 64500  | Valid
 boshqa AS shu prefiksni e'lon qiladi          | 203.0.113.0/24  | 64510  | Invalid
 egasi, lekin /25 (maxLength dan uzun)         | 203.0.113.0/25  | 64500  | Invalid
 /22 ichidagi /24, ikkinchi ruxsat berilgan AS | 198.51.100.0/24 | 64502  | Valid
 /22 ichidagi /24, ruxsat yo'q AS              | 198.51.100.0/24 | 64510  | Invalid
 ROA yo'q prefiks                              | 192.0.2.0/24    | 64510  | NotFound
 AS_SET bilan tugaydigan yo'l                  | 203.0.113.0/24  | AS_SET | Invalid
```

Uchinchi satr eng muhim: egasining o'z AS'i, lekin `/25`: maksimal uzunlik 24 bo'lgani uchun Invalid. Bu ROA'ning kuchi: egasi prefiksni qismlarga bo'lib e'lon qilmasa, hech kim (hatto soxta origin bilan ham) uzunroq prefiks bilan hijack qila olmaydi. Aksincha, maksimal uzunlikni keraksiz katta qo'ysangiz (masalan /24 o'rniga /24 dan /28 gacha), hijacker ROA'ga mos "qismlar" e'lon qilishi mumkin. To'rtinchi va beshinchi satr: bitta prefiksga bir nechta ROA bo'lishi mumkin, har biri alohida AS'ga ruxsat beradi. Oxirgi ikki satr: ROA yo'q prefiks NotFound, AS_SET bilan tugaydigan yo'l esa Invalid.

## Qachon qo'llamaslik kerak

- **ROV yo'l xavfsizligi emas.** U faqat "origin AS ROA bilan mos keladimi" ni tekshiradi. Hijacker yo'l oxiriga egasining AS raqamini soxta qo'ysa (`64510 64500`), origin to'g'ri ko'rinadi va natija Valid bo'ladi. Yo'lning qolgan qismini ROV tekshirmaydi (RFC 6480 faqat origin avtorizatsiyasini tasvirlaydi). Shuning uchun ROV hijack'ning ko'p qismini to'sadi, lekin hammasini emas.
- **ROA o'zi hech narsani to'smaydi.** U faqat boshqa tarmoqlar ROV qilsa foyda beradi. ROV qiluvchi AS faqat o'z qarorlarini o'zgartiradi (RFC 6811: policy mahalliy masala).
- **Noto'g'ri ROA o'zingizga zarar qiladi.** Prefiksingiz uchun ROA bor, lekin siz yangi provayder orqali boshqa AS'dan e'lon qila boshlasangiz yoki /24 dan /23 ga o'tib /24 qismlarini e'lon qilsangiz, ROA bo'lmasa sizning e'loningiz Invalid bo'lib, ROV qiluvchi tarmoqlarda yo'qoladi. ROA'ni o'zgarishdan oldin yangilang.
- **Maksimal uzunlikni keraksiz oshirmang.** U ruxsat berilgan e'lon doirasini kengaytiradi: hijacker uchun ham.
- **MED bilan kiruvchi trafikni "boshqarish" kafolat emas.** Qo'shni MED'ni e'tiborsiz qoldirishi yoki LOCAL_PREF bilan bekor qilishi mumkin. Kiruvchi trafikka ta'sir qilish har doim so'rov, buyruq emas.
- **LOCAL_PREF'ni juda keng qo'ymang.** U AS_PATH'dan kuchli: noto'g'ri qo'yilgan qiymat butun trafikni uzoq, sekin yo'lga burib yuborishi mumkin va BGP buni "to'g'ri" deb hisoblaydi.

## Production'da

- **Tanlangan yo'lni ko'rish.** FRR'da `vtysh -c "show bgp ipv4 unicast 203.0.113.0/24"` har nomzod yo'lni, uning atributlarini (LOCAL_PREF, AS_PATH, MED, origin) va "best" belgisini ko'rsatadi. Savol "nega bu yo'l?" bo'lsa, avval shu ro'yxatni tekshirib, 8 qadam bo'yicha qaysi yo'l birinchi farq qilganini toping.
- **Hijack va leak'ni ko'rish.** Tashqi manbalardan o'z prefiksingiz uchun origin AS o'zgarishini kuzating (RIR'lar va mustaqil monitoring xizmatlari beradi): kutilmagan origin yoki kutilmagan more-specific e'lon hijack belgisi. Alert'ni ham yo'l uzunligiga, ham prefiks uzunligiga qo'ying.
- **ROA'larni boshqarish.** Har prefiks uchun ROA bo'lishi va uning origin AS hamda maksimal uzunligi hozirgi e'lon bilan mos kelishi kerak. ROA muddati tugashi va yangi provayderga o'tish rejaga kiritilsin: aks holda o'z trafikingiz Invalid bo'ladi.
- **ROV yoqishdan oldin.** Birinchi qadam Invalid yo'llarni tashlash emas, ularni ko'rish: statistikani yig'ib, haqiqiy trafik uchun muhim prefikslar Invalid bo'lib qolmayotganini tekshiring, so'ng faqat tashlashga o'ting.
- **Policy o'zgarishidan keyin.** LOCAL_PREF yoki prefiks filtri o'zgarganda qo'shni sessiyani qayta ochmasdan yangilanishni (soft reset, route refresh) ishlating: sessiya reset hamma yo'lni yo'qotadi.

## Xulosa

- BGP bir prefiks uchun bitta yo'l tanlaydi: avval LOCAL_PREF (siyosat), keyin AS_PATH uzunligi, ORIGIN, MED, eBGP/iBGP, IGP narxi, BGP Identifier va peer manzili. Tartib standartning o'zi bilan belgilangan.
- LOCAL_PREF chiquvchi trafikni boshqaradi (siz belgilaysiz). Kiruvchi trafikka prepend, MED va community orqali faqat ta'sir qilish mumkin: qo'shni ularni hurmat qilishi shart emas.
- MED faqat bir xil qo'shni AS yo'llari orasida solishtiriladi, shuning uchun juft-juft emas, bosqichma-bosqich elimination ishlatiladi. Aks holda natija yo'llar qabul qilingan tartibga bog'liq.
- Longest prefix match BGP best path'dan keyin ishlaydi: more-specific e'lon AS_PATH uzunligidan qat'i nazar yutadi. Prefix hijack shu bilan kuchli.
- RPKI ROA prefiks, maksimal uzunlik va ruxsat berilgan AS ni imzolaydi. ROV har e'lonni Valid, Invalid yoki NotFound deb belgilaydi, nima qilishni policy hal qiladi.
- ROV faqat origin AS'ni tekshiradi, yo'lni emas, va faqat uni yoqqan AS'larni himoya qiladi. O'z ROA'laringizni e'lon bilan mos tuting.
