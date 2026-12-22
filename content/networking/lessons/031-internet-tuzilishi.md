---
n: 31
slug: internet-tuzilishi
title: "Internet tuzilishi: AS, IXP, peering va transit"
summary: "Internet mustaqil tarmoqlarning (AS) to'plami: AS ta'rifi va raqamlari, nega ichki (OSPF) va tashqi (BGP) marshrutlash alohida, transit va peering iqtisodiyoti, Tier 1, IXP va route server. Marshrut e'lon qilish qoidasidan valley-free yo'llar va route leak kelib chiqishi, yo'l tanlashda siyosat tezlikdan ustunligi. Laboratoriyada real Linux namespace'larida IXP segmenti, peering va transit marshrutlari traceroute bilan ko'riladi, simulyatorda e'lon qilish qoidalari kodlanadi va natija route() bilan o'rnatilib RTT o'lchanadi, o'quvchi valley-free tekshiruvini yozadi."
duration: 45
sources:
  - id: rfc1930
    note: "3-bo'lim: AS ta'rifi (yagona va aniq routing siyosati), 5 va 5.1: AS qachon kerak (multi-homing), 10: private ASN"
  - id: rfc4271
    note: "1.1: AS ta'rifi (bitta texnik boshqaruv, ichkarida IGP, tashqarida AS'lararo protokol)"
  - id: rfc6793
    note: "1: AS raqami 2 baytdan 4 baytga kengaytirildi (four-octet AS number)"
  - id: kurose
    note: "Internet'ning network of networks tuzilishi, ISP ierarxiyasi, peering va IXP (fon sifatida)"
  - id: rfc7908
    note: "Route leak ta'rifi va turlari: customer, peer, provider munosabatlari"
  - id: rfc7947
    note: "IXP'dagi route server"
  - id: rfc6996
    note: "Private Use ASN diapazonlari"
  - id: rfc5398
    note: "Hujjatlar uchun ajratilgan ASN'lar"
  - id: rfc7454
    note: "BGP operatsion amaliyoti va prefiks filtrlash"
quiz:
  - q: "AS64496 o'z mijozi AS64500 dan `192.0.2.0/24` marshrutini oldi va peer AS64497 dan `198.51.100.0/24` ni oldi. Odatdagi siyosatga ko'ra AS64496 ularni qaysi qo'shnilarga e'lon qiladi?"
    options:
      - "Ikkalasini ham hamma qo'shniga: peer, provayder va mijozlariga"
      - "Ikkalasini ham provayderiga, peer va mijozlariga esa hech birini"
      - "Mijoznikini hammaga, peer'nikini faqat mijozlariga"
      - "Hech birini: AS faqat o'ziga tegishli prefikslarni e'lon qiladi"
    answer: 2
    explain: "Mijozdan o'rganilgan marshrut daromad keltiradi (mijoz sizga to'laydi), shuning uchun hammaga beriladi. Peer yoki provayderdan o'rganilgani boshqa peer yoki provayderga berilsa, siz ularga bepul transit xizmat qilib qo'yasiz, shu sababli faqat mijozlarga beriladi. Aks holda yo'l valley-free bo'lmaydi va route leak paydo bo'ladi."
  - q: "Yo'l `E > M1 > M2 > T2 > T1` bo'yicha: E mijoz, M1 va M2 peer, M2 ning provayderi T2, T1 va T2 peer. Bu yo'l nega noto'g'ri deb hisoblanadi?"
    options:
      - "Yo'l juda uzun: valley-free qoidasi AS yo'lida to'rttadan ko'p qadamga ruxsat bermaydi"
      - "T1 va T2 peer: Tier 1 peering qadami orqali o'tgan har qanday yo'l noto'g'ri sanaladi"
      - "E mijoz bo'lgani uchun uning trafigi M1'dan keyin faqat provayderlar orqali yurishi kerak"
      - "M1-M2 peering'dan keyin yana yuqoriga chiqilgan: M2 route leak qilgan"
    answer: 3
    explain: "Valley-free yo'lda yuqoriga chiqish faqat peering qadamigacha bo'ladi, undan keyin faqat pastga. M2 ning peer marshrutini provayderga berishi qoidani buzadi. Uzunlik yo'lning to'g'riligini hal qilmaydi; takrorlangan ASN yo'q; T1-T2 peering ham bitta peering qadami bo'lishi mumkin edi, lekin yo'lda ikkinchi peering qadami ham bor."
  - q: "Laboratoriyada M1 va M2 peering qilgandan keyin E -> C yo'li qisqardi (5 dan 3 AS), lekin RTT 72 ms dan 92 ms ga oshdi. Sabab?"
    options:
      - "Peer marshruti provayder marshrutidan afzal, BGP esa kechikishni hisobga olmaydi"
      - "AS yo'li qisqarganda paketlar ko'proq router'dan o'tadi va shu sabab RTT oshadi"
      - "BGP RTT'ni o'lchaydi, lekin yangilanmagan eski o'lchov bo'yicha yo'lni noto'g'ri tanlagan"
      - "Peering sessiyasidagi BGP xabarlari har bir paketga qo'shimcha kechikish qo'shadi"
    answer: 0
    explain: "Yo'l tanlashda avval sinf (mijoz, peer, provayder) hisobga olinadi, keyin yo'l uzunligi; kechikish umuman yo'q. Peering link'i 40 ms, transit yo'li esa umumiy 34 ms'da: siyosat sekinroq yo'lni tanladi. Qisqa yo'l doim sekin degani emas, peering sessiyasi paketga kechikish qo'shmaydi."
  - q: "Ikki tarmoq o'rtasida peering uchun alohida kabel tortish o'rniga IXP'ga ulanishning asosiy foydasi nima?"
    options:
      - "IXP a'zolari o'rtasidagi trafikni shifrlab, uni yo'lda tinglashdan himoya qiladi"
      - "Bitta ulanishda ko'p AS bilan peering: transit xarajati va kechikish kamayadi"
      - "IXP'ga ulangan tarmoq 'Tier 1' maqomini oladi va provayderga ehtiyoji qolmaydi"
      - "IXP har bir a'zosiga butun Internet'ga bepul transit beradi, provayder o'rnini bosadi"
    answer: 1
    explain: "IXP umumiy Ethernet tarmog'i: bitta ulanish orqali ko'p peering sessiyasi ochiladi, mahalliy almashinuv qisqa yo'ldan o'tadi. Shifrlash, maqom berish va bepul transit IXP vazifasi emas: peering faqat o'z mijoz konusi uchun."
  - q: "A va B peering qilgan. B ning provayderi T. A paketni B orqali T tomonga, ya'ni `203.0.113.0/24` ga, yubora oladimi (A da B orqali marshrut yozilgan, B da T ga default bor)?"
    options:
      - "Yo'q: B ning kernel'i peering link'idan kelgan paketni provayderga uzatolmaydi"
      - "Ha, lekin faqat A va B o'rtasida BGP sessiyasi bo'lsa, static marshrut ishlamaydi"
      - "Texnik jihatdan ha, lekin bu B uchun bepul transit bo'lib, siyosatga zid"
      - "Ha, bu peering'ning odatiy qismi: B provayder yo'llarini ham A ga e'lon qiladi"
    answer: 2
    explain: "Qo'lda marshrut yozilsa, B uzatishi mumkin (qoida marshrutda emas, e'londa). Peering qoidasi B T'dan o'rgangan marshrutni A ga e'lon qilmasligini talab qiladi, shunda A'da bunday qator paydo bo'lmaydi. 'Hech narsa uzatmaydi' va 'faqat BGP bilan' noto'g'ri, mijoz bo'lish esa transit shartiga kiradi."
  - q: "Sizning serveringizdan bir provayder abonentlariga RTT 40 ms, boshqasiga 160 ms; masofa bir xil. `traceroute` ikkinchisida boshqa qit'adagi hop'ni ko'rsatdi. Eng ehtimoliy tushuntirish?"
    options:
      - "Ikkinchi provayder abonentlarining uy routerlari sekin va har paketni ushlab turadi"
      - "Provayderlar mahalliy peering qilmaydi, trafik uzoq transit orqali aylanadi"
      - "Server TCP'ni noto'g'ri sozlagan, shuning uchun SYN uzoq qit'a orqali yuboriladi"
      - "DNS sekin javob beryapti, shuning uchun paketlar uzoqroq yo'ldan yuborilyapti"
    answer: 1
    explain: "Bir xil masofada keskin farq va yo'lda uzoq hop AS'lararo marshrutlash (peering yo'qligi, siyosat) belgisi. Abonent router'lari 100+ ms qo'shmaydi, TCP sozlamasi yoki DNS esa traceroute'dagi yo'lni o'zgartirmaydi."
task:
  title: "Valley-free yo'l"
  prompt: |
    `isValleyFree(t, path)` funksiyasini yozing. `t.providers[x]` - x ning provayderlari, `t.peers` - peer juftliklari. `path` - manbadan manzilgacha AS'lar ketma-ketligi.

    - Qadam turi `hopType` bilan aniqlanadi (tayyor): `up` (keyingi AS - provayder), `down` (mijoz), `peer`.
    - Valley-free yo'l: ixtiyoriy sondagi `up`, keyin ko'pi bilan bitta `peer`, keyin ixtiyoriy sondagi `down`.
    - Ketma-ket ikki AS qo'shni bo'lmasa (`hopType` `null`), yo'l noto'g'ri.
    - Bir elementli yo'l to'g'ri.

    Testlar bir necha topologiyada vodiy, ikki peering qadami va qo'shni bo'lmagan juftliklarni tekshiradi.
  lang: ts
  starter: |
    // Ierarxiya: providers[x] - x ning provider'lari; peers - juftliklar (ikki tomonlama).
    type Topo = { providers: Record<string, string[]>; peers: [string, string][] };
    type Hop = "up" | "down" | "peer" | null;

    // a -> b qadamining turi: up (b - a ning provider'i), down (b - a ning customer'i),
    // peer yoki null (ular qo'shni emas).
    function hopType(t: Topo, a: string, b: string): Hop {
      if (t.providers[a]?.includes(b)) return "up";
      if (t.providers[b]?.includes(a)) return "down";
      if (t.peers.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) return "peer";
      return null;
    }

    // AS yo'li valley-free'mi? Qoida: avval ixtiyoriy sonda "up", keyin ko'pi bilan bitta "peer",
    // keyin ixtiyoriy sonda "down". Qo'shni bo'lmagan juftlik bo'lsa false.
    function isValleyFree(t: Topo, path: string[]): boolean {
      // TODO: qadamlarni ketma-ket ko'ring va qaysi bosqichda ekaningizni eslab qoling.
      for (let i = 0; i + 1 < path.length; i++) if (hopType(t, path[i], path[i + 1]) === null) return false;
      return true;
    }

    const T: Topo = {
      providers: { M1: ["T1"], M2: ["T2"], E: ["M1"], C: ["M2"] },
      peers: [["T1", "T2"], ["M1", "M2"]],
    };
    console.log(isValleyFree(T, ["E", "M1", "T1", "T2", "M2", "C"]));
    console.log(isValleyFree(T, ["E", "M1", "M2", "T2", "T1"]));
  solution: |
    // Ierarxiya: providers[x] - x ning provider'lari; peers - juftliklar (ikki tomonlama).
    type Topo = { providers: Record<string, string[]>; peers: [string, string][] };
    type Hop = "up" | "down" | "peer" | null;

    // a -> b qadamining turi: up (b - a ning provider'i), down (b - a ning customer'i),
    // peer yoki null (ular qo'shni emas).
    function hopType(t: Topo, a: string, b: string): Hop {
      if (t.providers[a]?.includes(b)) return "up";
      if (t.providers[b]?.includes(a)) return "down";
      if (t.peers.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) return "peer";
      return null;
    }

    // AS yo'li valley-free'mi? Qoida: avval ixtiyoriy sonda "up", keyin ko'pi bilan bitta "peer",
    // keyin ixtiyoriy sonda "down". Qo'shni bo'lmagan juftlik bo'lsa false.
    function isValleyFree(t: Topo, path: string[]): boolean {
      let descending = false; // peer yoki down qadami ko'rilgan: endi faqat down mumkin
      for (let i = 0; i + 1 < path.length; i++) {
        const h = hopType(t, path[i], path[i + 1]);
        if (h === null) return false;
        if (h === "up" && descending) return false; // vodiy: pastga tushib, yana yuqoriga
        if (h === "peer" && descending) return false; // ikkinchi peering yoki pastdan keyin peering
        if (h !== "up") descending = true;
      }
      return true;
    }

    const T: Topo = {
      providers: { M1: ["T1"], M2: ["T2"], E: ["M1"], C: ["M2"] },
      peers: [["T1", "T2"], ["M1", "M2"]],
    };
    console.log(isValleyFree(T, ["E", "M1", "T1", "T2", "M2", "C"]));
    console.log(isValleyFree(T, ["E", "M1", "M2", "T2", "T1"]));
  solutionNotes: |
    - Bitta bayroq yetadi: `descending`. Yo'l tepaga chiqish bosqichida boshlanadi; birinchi `peer` yoki `down` qadamidan keyin `descending = true` bo'ladi va shundan keyin faqat `down` qadamlariga ruxsat.
    - `up` va `peer` ni `descending` paytida rad etish ikkita taqiqni beradi: pastga tushgandan keyin yana yuqoriga chiqish (vodiy) va ikkinchi peering qadami yoki peering'dan keyin yana peering.
    - Birinchi qadamning o'zi peering bo'lishi mumkin (`up` qadamlar sifrdan ham iborat bo'lishi mumkin), shuning uchun bayroq oldindan o'rnatilmaydi.
    - Qo'shnilik tekshiruvi har qadamda: `hopType` `null` qaytarsa, yo'l mavjud emas. Bir elementli yo'lda qadam yo'q, shuning uchun `true`.
  checklist:
    - "Qadam turi hopType bilan aniqlanadi, qo'shni bo'lmagan juftlik yo'lni rad etadi"
    - "Yuqoriga qadamlar peer yoki pastga qadamdan oldin ixtiyoriy sonda ruxsat"
    - "Bittadan ortiq peering qadami rad etiladi"
    - "Pastga tushgandan keyin yuqoriga chiqish (vodiy) rad etiladi"
    - "Bir elementli yo'l to'g'ri"
---

## Muammo

Sizning API'ingiz Toshkentdagi foydalanuvchilarga xizmat qiladi, ma'lumotlar markazi esa boshqa mamlakatda. Monitoring ko'rsatadiki, bir provayderning abonentlari uchun RTT 40 ms, boshqasiniki 160 ms, garchi masofa bir xil. `traceroute` ikkinchi holatda paket yo'lda boshqa qit'adagi tarmoq orqali aylanib kelganini ko'rsatadi. Nega paket "to'g'ri" yo'ldan ketmadi? Provayderlar hamma bir-biri bilan to'g'ridan-to'g'ri ulanmagan, ulanishning ham shartlari bor: kim kimga to'laydi, kim kimning trafigini bepul oladi.

Yana bir savol: nega Internetda ichki tarmoqlardagi kabi bitta OSPF ishlamaydi? Yuz minglab tarmoq va ularning har biri o'z qoidalari bilan: kim orqali o'tishga ruxsat berishni, qaysi yo'lni afzal ko'rishni har tarmoq o'zi hal qiladi. Bu dars Internet tuzilishini, ya'ni mustaqil tarmoqlar (AS) va ular orasidagi iqtisodiy munosabatlarni (transit va peering) tushuntiradi. Marshrutlash protokolining o'zi (BGP) keyingi darslarda.

## Asosiy g'oya

### Autonomous System

**Autonomous System** (AS) - bitta texnik boshqaruv ostidagi router'lar to'plami: ichkarida o'z IGP'si (masalan OSPF) va umumiy metrikalar bilan yo'l topadi, boshqa AS'lar bilan esa AS'lararo protokol bilan gaplashadi (RFC 4271, 1.1). RFC 1930 (3-bo'lim) AS'ni "yagona va aniq belgilangan routing siyosatiga ega prefikslar guruhi" deb ta'riflaydi. Har AS'ning raqami bor (**ASN**). Dastlab 16 bit edi, RFC 6793 uni 32 bitga kengaytirdi. Hujjat va misollar uchun ajratilgan raqamlar: 64496-64511 (RFC 5398), private foydalanish uchun 64512-65534 va 4200000000-4294967294 (RFC 6996). Biz misollarda faqat shularni va o'ylab topilgan nomlarni ishlatamiz.

RFC 1930 yana muhim bir qoidani aytadi: AS faqat sizning marshrutlash siyosatingiz chegara qo'shnilaringiznikidan farq qilganda kerak. Eng tipik holat: bir nechta provayderga ulangan (multi-homed) tarmoq.

### Nega ichki va tashqi protokollar alohida

Ichki protokol (OSPF, 30-dars) "eng qisqa yo'l" haqida: hamma router bir xil maqsadda ishlaydi, har link'ning narxi hammaga ma'lum. AS'lar orasida esa uchta narsa boshqacha:

- **Masshtab.** Butun Internet'ning LSDB'sini har router'da saqlab bo'lmaydi.
- **Autonomiya.** AS o'z ichki tuzilishini yashirishni xohlaydi; unga faqat "men bu prefikslarga yeta olaman" deyish kerak.
- **Siyosat.** Eng qisqa yo'l emas, "kimga to'lashim kerak va kimning trafigini olishni xohlayman" muhim.

Shu sababli AS'lar orasida **BGP** ishlatiladi: u narx emas, yo'lning o'zini (AS ro'yxati) va siyosat atributlarini uzatadi (32 va 33-darslar).

### Kim kim bilan ulanadi: transit va peering

AS'lar orasidagi ulanishning ikki asosiy iqtisodiy turi bor:

- **Transit** (customer-provider). Mijoz provayderga trafik hajmi yoki kanal uchun to'laydi, provayder esa mijozning prefikslarini hammaga e'lon qiladi va butun Internet'ga yo'l beradi. Mijoz "men orqali o'tgan trafik uchun to'layman" deydi.
- **Peering.** Ikki AS bir-biriga faqat o'z va o'z mijozlarining (**customer cone**) trafigini bepul almashadi (settlement-free). Peer boshqa peer'ga yoki o'z provayderiga yo'l ochib bermaydi.

Ierarxiyaning yuqorisida **Tier 1** deb ataladigan AS'lar turadi: ular hech kimdan transit sotib olmaydi, boshqa Tier 1'lar bilan peering orqali butun Internet'ga yo'l topadi. Ular ostida mintaqaviy transit provayderlar (mijoz ham, provayder ham), eng pastda esa oxirgi foydalanuvchilarga xizmat qiluvchi (eyeball) va kontent beruvchi (content, CDN) tarmoqlar.

### Peering qoidasi va valley-free yo'llar

Iqtisodiy qoida qisqa: **pul keltiruvchi marshrutni hamma bilan bo'lishasiz, pul sarflatuvchisini faqat mijozlarga**. Marshrut qayerdan o'rganilganiga qarab:

- mijozdan o'rganilgan (yoki o'zingizniki): hammaga e'lon qilinadi (mijoz sizga to'laydi, ko'proq trafik daromad);
- peer yoki provayderdan o'rganilgan: faqat mijozlarga e'lon qilinadi (aks holda siz bepul yoki pullik ravishda boshqalarga transit xizmat qilib qo'yasiz).

Bunday e'lon qilish qoidasidan yo'l shakli kelib chiqadi: yo'l avval mijozdan provayder tomon ko'tariladi (har qadam "up"), keyin ko'pi bilan bitta peering qadami, keyin mijozlarga tushadi ("down"). Pastga tushgandan keyin yana ko'tarilib bo'lmaydi. Bunday yo'l **valley-free** (vodiysiz) deyiladi. Vodiy hosil bo'lsa (provayder -> mijoz -> boshqa provayder), mijoz o'z provayderlari orasida bepul tranzit bo'lib qoladi: bu **route leak** (RFC 7908).

Uchinchi qoida - yo'l tanlash tartibi. Bir manzilga bir nechta yo'l bo'lsa, odatda avval mijoz yo'li (pul keltiradi), keyin peer (bepul), keyin provayder (pul sarflatadi) afzal ko'riladi va faqat shundan keyin yo'l uzunligi hisobga olinadi. Shuning uchun BGP yo'li eng qisqa yoki eng tez bo'lmasligi mumkin: siyosat tezlikdan ustun.

### IXP

Ikki tarmoq peering qilish uchun ular orasida jismoniy ulanish kerak. Har juftlik uchun alohida kabel yotqizish qimmat. **IXP** (Internet Exchange Point) bu muammoni hal qiladi: bitta binoda yoki bir necha binoda umumiy Ethernet switch tarmog'i, unga ko'p AS o'z router'ini ulaydi (RFC 7947: IXP'lar odatda shared Layer 2 muhitdan foydalanadi). Barcha ishtirokchilarning IXP interfeyslari bitta subnetda bo'ladi va ular orasida peering sessiyalari ochiladi. Ishtirokchilar ko'payganda juftlik sessiyalar soni tez o'sadi, shuning uchun IXP'lar ko'pincha **route server** beradi: ishtirokchi marshrutlarini bitta server bilan almashadi, server ularni boshqalarga tarqatadi, o'zi esa trafikni uzatmaydi (RFC 7947).

IXP'ning foydasi: mahalliy trafik (masalan, Toshkentdagi provayder va shu shahardagi kontent tarmog'i) chet el transitiga chiqmay, shu yerda almashiladi. Natijada kechikish kamayadi, tranzit uchun to'lov tushadi.

## Chuqurroq: AS munosabatlari va yo'l tanlash

### Munosabatlar va marshrut e'loni

Har ikki qo'shni AS orasida munosabat ikki yo'nalishdan bittasiga ega: provayder -> mijoz (p2c) yoki peer <-> peer (p2p). Marshrutning "sinfi" - uni qabul qilgan AS uchun uni bergan qo'shnining roli. E'lon qilish qoidasi jadvalda:

| Marshrut qayerdan | Mijozga | Peer'ga | Provayderga |
|---|---|---|---|
| o'zining prefiksi | ha | ha | ha |
| mijozdan | ha | ha | ha |
| peer'dan | ha | yo'q | yo'q |
| provayderdan | ha | yo'q | yo'q |

Yo'l tanlash: sinf (mijoz < peer < provayder), keyin AS yo'li uzunligi, keyin qo'shimcha tie-break'lar. Bu soddalashtirilgan model: haqiqiy BGP'da `LOCAL_PREF`, `MED` va boshqa atributlar bor, real siyosatlar ancha murakkab (33-dars).

### Bir ASN ostida bir nechta router

Katta AS ichida yuzlab router bo'ladi, ular chegara router'larda tashqi BGP, o'zaro esa ichki BGP va IGP ishlatadi. Tashqaridan AS bitta birlik sifatida ko'rinadi: AS yo'lida bitta ASN. Bizning laboratoriyada har AS bitta router bilan modellashtirilgan.

### Traceroute va AS chegaralari

`traceroute` AS'larni emas, IP manzillarni ko'rsatadi. IP -> AS moslashi (WHOIS, BGP jadvallari) alohida ma'lumotdan olinadi. Bitta AS ichida bir necha hop bo'lishi mumkin va IXP subneti ko'pincha alohida manzil blokidan bo'ladi: shu sababli yo'lda IXP manzilini ko'rsangiz, trafik shu nuqtada peering orqali o'tganini bilasiz.

## Misol: Internet tuzilishi laboratoriyada

### Real Linux: IXP, peering va transit

Bu mashinada uchta tarmoq tarmoq namespace'larida: A (hujjat ASN 64496, prefiks `192.0.2.0/24`), B (ASN 64497, `198.51.100.0/24`) va transit provayder T (`203.0.113.0/24`). Uchovi umumiy bridge (IXP switch) orqali bitta subnetga (`10.31.0.0/24`) ulangan, `lo` dagi `/32` manzillar har tarmoqning "xizmati". A va B bir-biriga prefiksini to'g'ridan-to'g'ri IXP manzili orqali beradi (peering), T esa ikkalasiga default route (transit) beradi va ikkalasining prefiksini biladi. Marshrutlar qo'lda yozilgan: haqiqiy BGP daemon bu mashinada yo'q (BGP keyingi darslarda); shu bois bu real tarmoq namunasi marshrutlash qoidalarining natijasini ko'rsatadi, e'lon jarayonini emas. T router'da ICMP redirect o'chirilgan (aks holda A va T bir segmentda bo'lgani uchun T "to'g'ridan-to'g'ri B ga yuboring" deb A'ga yo'l o'zgartirishni aytadi).

```bash
ip route                                  # A da
traceroute -n -w1 -q1 198.51.100.1        # A dan: B prefiksiga
traceroute -n -w1 -q1 203.0.113.1         # A dan: T prefiksiga
ip route del 198.51.100.0/24              # A da: peering marshrutini o'chirish
traceroute -n -w1 -q1 198.51.100.1        # A dan: endi B ga T orqali
```

```text
default via 10.31.0.3 dev v31a
10.31.0.0/24 dev v31a proto kernel scope link src 10.31.0.1
198.51.100.0/24 via 10.31.0.2 dev v31a

traceroute to 198.51.100.1 (198.51.100.1), 30 hops max, 60 byte packets
 1  198.51.100.1  0.075 ms

traceroute to 203.0.113.1 (203.0.113.1), 30 hops max, 60 byte packets
 1  203.0.113.1  0.225 ms
traceroute to 198.51.100.1 (198.51.100.1), 30 hops max, 60 byte packets
 1  10.31.0.3  0.196 ms
 2  198.51.100.1  0.151 ms
```

A'ning jadvalida uch qator: IXP subneti (ulangan), `198.51.100.0/24` B ning IXP manzili orqali (peering) va `default` T orqali (transit). B prefiksiga yo'l bitta hop: peering o'ng'idan to'g'ridan-to'g'ri B ga. T ga ham bitta hop. Peering marshrutini o'chirgandan keyin A B ga `default` orqali T ga boradi (birinchi hop `10.31.0.3`), T esa uni B ga yetkazadi: ikki hop. Haqiqiy dunyoda bu qo'shimcha hop transit provayderning magistral link'lari orqali ketadi, ya'ni kechikish va ko'pincha pul. Bu laboratoriyada kechikish bir xil (veth), shuning uchun faqat hop sonini ko'ramiz.

IXP segmentida A boshqa ishtirokchilarni ARP orqali ko'radi:

```bash
ping -c1 -W1 -q 10.31.0.2 >/dev/null; ping -c1 -W1 -q 10.31.0.3 >/dev/null
ip neigh show dev v31a
```

```text
10.31.0.3 REACHABLE
10.31.0.2 REACHABLE
```

Hammasi bitta L2 segmentida, shuning uchun bu ARP orqali ko'rinadigan oddiy qo'shnilar (10-dars). Peering sessiyasi shu subnet ichidagi manzillar orasida ochiladi.

### Marshrut e'loni qoidalari modelda

Endi yuqoridagi jadvalni kodda amalga oshiramiz. Oltita AS: ikkita Tier 1 (T1, T2, peer), ularning mijozlari M1 va M2, ularning mijozlari: eyeball E (M1 ning mijozi) va kontent C (M2 ning mijozi). `propagate` e'lon qilish qoidasini qo'llaydi va har AS uchun har manzilga eng yaxshi yo'lni topadi. `policy'siz` ustuni shu graf'da hamma e'lonlarni cheklovsiz, faqat eng qisqa AS yo'li bo'yicha tanlagandagi natija.

```net run
type Kind = "p2c" | "p2p"; // p2c: birinchi AS - provider, ikkinchisi - customer
type ALink = [string, string, Kind, number]; // delay, ms
type Cls = "self" | "customer" | "peer" | "provider";
type Route = { path: string[]; cls: Cls };
const rank: Record<Cls, number> = { self: 0, customer: 1, peer: 2, provider: 3 };

// y x ga nisbatan kim: customer, peer yoki provider
function roleOf(links: ALink[], x: string, y: string): Cls | undefined {
  for (const [a, b, k] of links) {
    if (k === "p2p" && ((a === x && b === y) || (a === y && b === x))) return "peer";
    if (k === "p2c" && a === x && b === y) return "customer";
    if (k === "p2c" && a === y && b === x) return "provider";
  }
  return undefined;
}
function propagate(links: ALink[], policy: boolean) {
  const ases = [...new Set(links.flatMap(([a, b]) => [a, b]))].sort();
  const rib: Record<string, Record<string, Route>> = {};
  for (const a of ases) rib[a] = { [a]: { path: [], cls: "self" } };
  const better = (n: Route, o: Route) => {
    const rn = policy ? rank[n.cls] : 0, ro = policy ? rank[o.cls] : 0;
    return rn < ro || (rn === ro && (n.path.length < o.path.length || (n.path.length === o.path.length && n.path[0] < o.path[0])));
  };
  for (let changed = true; changed; ) {
    changed = false;
    for (const x of ases) for (const y of ases) {
      const toRole = roleOf(links, x, y); // y x ning kimi
      if (!toRole) continue;
      for (const [dest, r] of Object.entries(rib[x])) {
        if (policy && !(r.cls === "self" || r.cls === "customer" || toRole === "customer")) continue; // export qoidasi
        if (y === dest || r.path.includes(y)) continue; // sikl
        const cand: Route = { path: [x, ...r.path], cls: roleOf(links, y, x)! };
        const cur = rib[y][dest];
        if (!cur || better(cand, cur)) { rib[y][dest] = cand; changed = true; }
      }
    }
  }
  return rib;
}

const links: ALink[] = [
  ["T1", "T2", "p2p", 20], ["T1", "M1", "p2c", 5], ["T2", "M2", "p2c", 5],
  ["M1", "E", "p2c", 2], ["M2", "C", "p2c", 2], ["M1", "M2", "p2p", 30],
];
for (const withPeering of [false, true]) {
  const l = withPeering ? [...links, ["E", "C", "p2p", 1] as ALink] : links;
  const pol = propagate(l, true), free = propagate(l, false);
  console.log(withPeering ? "E-C peering bor" : "E-C peering yo'q");
  net.table([["E", "C"], ["C", "E"], ["T2", "E"], ["M2", "E"]].map(([x, d]) => ({
    marshrut: x + " -> " + d,
    policy: [x, ...pol[x][d].path].join(">") + " (" + pol[x][d].cls + ")",
    "policy'siz": [x, ...free[x][d].path].join(">"),
  })));
}
```

```text
E-C peering yo'q
 marshrut | policy               | policy'siz
----------+----------------------+------------
 E -> C   | E>M1>M2>C (provider) | E>M1>M2>C
 C -> E   | C>M2>M1>E (provider) | C>M2>M1>E
 T2 -> E  | T2>T1>M1>E (peer)    | T2>M2>M1>E
 M2 -> E  | M2>M1>E (peer)       | M2>M1>E
E-C peering bor
 marshrut | policy            | policy'siz
----------+-------------------+------------
 E -> C   | E>C (peer)        | E>C
 C -> E   | C>E (peer)        | C>E
 T2 -> E  | T2>T1>M1>E (peer) | T2>M2>M1>E
 M2 -> E  | M2>M1>E (peer)    | M2>C>E
```

Yuqoridagi jadvalda E-C peering yo'q: `E -> C` yo'li E>M1>M2>C, ya'ni M1 peer M2 dan o'rgangan marshrutini o'z mijozi E ga e'lon qildi (peer'dan o'rganilgan marshrut mijozlarga beriladi). Sinf `provider`: E uchun bu yo'lni provayderi M1 beradi. Policy bilan `T2 -> E` yo'li T1 orqali (T2>T1>M1>E): M2 M1 dan (peer) o'rgangan marshrutini o'z provayderi T2 ga e'lon qilmaydi. `policy'siz` ustunda esa T2 uni M2 orqali oladi (T2>M2>M1>E): M2 bepul transit xizmatiga aylangan bo'lardi. Ikkinchi jadvalda (E-C peering bor) `M2 -> E` yo'li policy'siz C orqali (M2>C>E): C o'z peer'i E dan o'rgangan marshrutni provayderi M2 ga e'lon qilib yuborgan, ya'ni route leak. Policy bilan M2 uni to'g'ri M1 orqali oladi (M2>M1>E). E va C o'zaro peering qilganda bir-biriga to'g'ridan-to'g'ri yo'l oladi (`E>C`, sinf `peer`).

### Siyosat va kechikish

Endi natijani simulyatorda o'rnatamiz: har AS bitta router, `E` va `C` ga host ulangan. `propagate` natijasidagi next hop'lar `route()` bilan jadvalga yoziladi va `ping` yo'lning kechikishini o'lchaydi. Link'lardagi kechikishlar (ms): T1-T2 20, T-M 5, M-E va M-C 2, M1-M2 peering 40, E-C peering 1.

```net run
type Kind = "p2c" | "p2p"; // p2c: birinchi AS - provider, ikkinchisi - customer
type ALink = [string, string, Kind, number]; // delay, ms
type Cls = "self" | "customer" | "peer" | "provider";
type Route = { path: string[]; cls: Cls };
const rank: Record<Cls, number> = { self: 0, customer: 1, peer: 2, provider: 3 };

// y x ga nisbatan kim: customer, peer yoki provider
function roleOf(links: ALink[], x: string, y: string): Cls | undefined {
  for (const [a, b, k] of links) {
    if (k === "p2p" && ((a === x && b === y) || (a === y && b === x))) return "peer";
    if (k === "p2c" && a === x && b === y) return "customer";
    if (k === "p2c" && a === y && b === x) return "provider";
  }
  return undefined;
}
function propagate(links: ALink[], policy: boolean) {
  const ases = [...new Set(links.flatMap(([a, b]) => [a, b]))].sort();
  const rib: Record<string, Record<string, Route>> = {};
  for (const a of ases) rib[a] = { [a]: { path: [], cls: "self" } };
  const better = (n: Route, o: Route) => {
    const rn = policy ? rank[n.cls] : 0, ro = policy ? rank[o.cls] : 0;
    return rn < ro || (rn === ro && (n.path.length < o.path.length || (n.path.length === o.path.length && n.path[0] < o.path[0])));
  };
  for (let changed = true; changed; ) {
    changed = false;
    for (const x of ases) for (const y of ases) {
      const toRole = roleOf(links, x, y); // y x ning kimi
      if (!toRole) continue;
      for (const [dest, r] of Object.entries(rib[x])) {
        if (policy && !(r.cls === "self" || r.cls === "customer" || toRole === "customer")) continue; // export qoidasi
        if (y === dest || r.path.includes(y)) continue; // sikl
        const cand: Route = { path: [x, ...r.path], cls: roleOf(links, y, x)! };
        const cur = rib[y][dest];
        if (!cur || better(cand, cur)) { rib[y][dest] = cand; changed = true; }
      }
    }
  }
  return rib;
}

const ids: Record<string, number> = { T1: 1, T2: 2, M1: 3, M2: 4, E: 5, C: 6 };
function world(links: ALink[], policy: boolean) {
  const rib = propagate(links, policy);
  const sim = new net.Sim({ seed: 1 });
  const R: Record<string, any> = {}, ip: Record<string, string> = {};
  for (const a of Object.keys(ids)) R[a] = sim.router(a);
  const hosts: Record<string, any> = {};
  for (const a of ["E", "C"]) {
    hosts[a] = sim.host("h" + a, { ip: `10.31.${ids[a]}.2/24`, gateway: `10.31.${ids[a]}.1` });
    sim.connect(hosts[a], R[a], { delay: 1 }, { b: `10.31.${ids[a]}.1/24` });
  }
  links.forEach(([x, y, , d], k) => {
    sim.connect(R[x], R[y], { delay: d }, { a: `10.31.${100 + k}.1/30`, b: `10.31.${100 + k}.2/30` });
    ip[x + ">" + y] = `10.31.${100 + k}.1`; ip[y + ">" + x] = `10.31.${100 + k}.2`;
  });
  for (const x of Object.keys(ids)) for (const [dest, r] of Object.entries(rib[x]))
    if (r.path.length) R[x].route(`10.31.${ids[dest]}.0/24`, ip[r.path[0] + ">" + x]);
  return { sim, hosts, rib };
}
function rtt(w: ReturnType<typeof world>) {
  let v = NaN;
  w.hosts.E.ping("10.31.6.2", {}, (r: any) => (v = r.rtt));
  w.sim.run({ until: 1000 });
  return v;
}
const transit: ALink[] = [
  ["T1", "T2", "p2p", 20], ["T1", "M1", "p2c", 5], ["T2", "M2", "p2c", 5],
  ["M1", "E", "p2c", 2], ["M2", "C", "p2c", 2],
];
const scenarios: [string, ALink[]][] = [
  ["faqat transit", transit],
  ["+ M1-M2 peering (40 ms)", [...transit, ["M1", "M2", "p2p", 40]]],
  ["+ E-C peering IXP'da (1 ms)", [...transit, ["M1", "M2", "p2p", 40], ["E", "C", "p2p", 1]]],
];
net.table(scenarios.map(([holat, l]) => {
  const w = world(l, true);
  return { holat, "E -> C yo'li": ["E", ...w.rib.E.C.path].join(">"), sinf: w.rib.E.C.cls, rtt_ms: rtt(w) };
}));
```

```text
 holat                       | E -> C yo'li    | sinf     | rtt_ms
-----------------------------+-----------------+----------+--------
 faqat transit               | E>M1>T1>T2>M2>C | provider | 72
 + M1-M2 peering (40 ms)     | E>M1>M2>C       | provider | 92
 + E-C peering IXP'da (1 ms) | E>C             | peer     | 6
```

Faqat transit bo'lganda E -> C yo'li beshta AS orqali (RTT 72 ms). M1 va M2 peering qilganda (40 ms link) yo'l qisqaradi: uchta AS, lekin RTT 92 ms ga **oshdi**: peering link'i sekinroq, ammo siyosat uni afzal ko'radi (peer provayderdan yaxshi), tezlikni hisobga olmaydi. Faqat E va C IXP'da bevosita peering qilganda yo'l eng qisqa va tez bo'ladi (6 ms). Bu yerda AS yo'li uzunligi ham, siyosat ham hal qiluvchi. Real BGP yo'l tanlashi kechikishni bilmaydi: "provayder RTT'si 160 ms" holatlar shu yerdan.

### Mashq: valley-free yo'l

`isValleyFree` funksiyasini yozing: AS yo'li, ierarxiya va peer'lar berilgan, yo'l valley-free ekanini aytsin.

```net run
// Ierarxiya: providers[x] - x ning provider'lari; peers - juftliklar (ikki tomonlama).
type Topo = { providers: Record<string, string[]>; peers: [string, string][] };
type Hop = "up" | "down" | "peer" | null;

// a -> b qadamining turi: up (b - a ning provider'i), down (b - a ning customer'i),
// peer yoki null (ular qo'shni emas).
function hopType(t: Topo, a: string, b: string): Hop {
  if (t.providers[a]?.includes(b)) return "up";
  if (t.providers[b]?.includes(a)) return "down";
  if (t.peers.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) return "peer";
  return null;
}

// AS yo'li valley-free'mi? Qoida: avval ixtiyoriy sonda "up", keyin ko'pi bilan bitta "peer",
// keyin ixtiyoriy sonda "down". Qo'shni bo'lmagan juftlik bo'lsa false.
function isValleyFree(t: Topo, path: string[]): boolean {
  // TODO: qadamlarni ketma-ket ko'ring va qaysi bosqichda ekaningizni eslab qoling.
  for (let i = 0; i + 1 < path.length; i++) if (hopType(t, path[i], path[i + 1]) === null) return false;
  return true;
}

const T: Topo = {
  providers: { M1: ["T1"], M2: ["T2"], E: ["M1"], C: ["M2"] },
  peers: [["T1", "T2"], ["M1", "M2"]],
};
console.log(isValleyFree(T, ["E", "M1", "T1", "T2", "M2", "C"]));
console.log(isValleyFree(T, ["E", "M1", "M2", "T2", "T1"]));
```

```net test
const T2: Topo = {
  providers: { A: ["P"], B: ["P"], P: ["Q"], R: ["Q"], X: ["A", "R"] },
  peers: [["A", "B"], ["B", "R"]],
};
check("faqat yuqoriga va pastga (provayder orqali): to'g'ri", () =>
  isValleyFree(T, ["E", "M1", "T1", "T2", "M2", "C"]) && isValleyFree(T2, ["A", "P", "B"]));
check("bitta peering qadami tepada: to'g'ri", () => isValleyFree(T, ["E", "M1", "M2", "C"]));
check("peering'dan keyin yana yuqoriga chiqish (vodiy): noto'g'ri", () => !isValleyFree(T, ["E", "M1", "M2", "T2", "T1"]));
check("pastga tushib yana yuqoriga (mijoz orqali tranzit): noto'g'ri", () => !isValleyFree(T2, ["A", "X", "R"]));
check("ikki ketma-ket peering qadami: noto'g'ri", () => !isValleyFree(T2, ["A", "B", "R"]));
check("qo'shni bo'lmagan AS'lar va bir elementli yo'l", () => !isValleyFree(T, ["E", "C"]) && isValleyFree(T, ["E"]));
```

Starter faqat qo'shnilik tekshiradi, shuning uchun vodiyli yo'llarni ham ruxsat beradi. Bosqichni (`up`, `peer`, `down`) o'zgaruvchida saqlang: `up` qadamlar faqat hali tepaga chiqish bosqichida mumkin, `peer` bir marta va faqat `down` boshlanishidan oldin, `down` dan keyin faqat `down`.

## Qachon qo'llamaslik kerak

- **Hamma AS'ni bitta narx bilan bog'laydigan yondashuv.** "Eng qisqa yo'l" Internet'da sifatni kafolatlamaydi: siyosat tezlikdan ustun (laboratoriyada peering yo'li 20 ms sekinroq edi). Kechikish muhim bo'lsa, ulanish joyini (IXP, to'g'ridan-to'g'ri peering, CDN) tanlash kerak.
- **Peering'ni transit o'rniga ishlatish.** Peering faqat o'z mijozlar konusi uchun: peer orqali "butun Internet"ga chiqib bo'lmaydi. Zaxira sifatida ham peering emas, ikkinchi transit kerak.
- **Provayder RTT'sini "tarmoq sekin" deb talqin qilish.** Sekin yo'l ko'pincha iqtisodiy qarorning natijasi: ikki provayder o'zaro peering qilmaydi va trafik uchinchi tarmoq orqali ketadi.
- **Noto'g'ri tasavvur: "AS = kompaniya".** Bir kompaniya bir nechta AS bo'lishi mumkin, va bir AS bir nechta tashkilot xizmatini ko'rsatishi mumkin. AS - bu siyosat birligi.
- **Noto'g'ri tasavvur: "Internet markazlashgan".** Hech kim hamma yo'llarni belgilamaydi: har AS faqat o'z qo'shnilari bilan kelishadi va yo'l shu qarorlarning yig'indisi.

## Production'da

- Yo'lni ko'ring: `traceroute -n` yoki `mtr -n -c 20 <manzil>`; hop IP'larini WHOIS yoki BGP ma'lumoti bilan AS'ga moslang. IXP subnetining manzili ko'rinsa, trafik shu nuqtada peering orqali o'tgan.
- RTT'ning keskin sakrashi odatda AS chegarasida bo'ladi (qit'alar orasidagi link, transit'ga chiqish). Bu sakrash qaysi hop'da boshlanishini ko'rib, shikoyatni to'g'ri tarmoq egasiga yo'naltiring.
- Foydalanuvchi guruhi uchun yo'l keskin yomonlashsa (160 ms), muammo sizning serveringizda emas, provayderlar orasidagi marshrutlashda bo'lishi mumkin: bir nechta turli provayderdan o'lchang (turli tarmoqlardagi o'z probe'laringiz).
- O'z AS'ingiz bo'lsa (multi-homed), sizga kelgan marshrutlarni va e'lon qilgan prefikslaringizni kuzating (route leak va hijack, 33-dars); RFC 7454 BGP operatsion xavfsizlik amaliyotlarini beradi.
- IXP'ga ulanish arzon va kechikishni kamaytiradi, lekin IXP o'zi ham yagona nosozlik nuqtasi: ikki joyda peering va transit zaxirasini saqlang.

## Xulosa

- Internet - mustaqil AS'lar tarmog'i; har AS o'z siyosati bilan ichkarida IGP (OSPF), tashqarida BGP ishlatadi. AS raqamlari 16 yoki 32 bit, hujjat uchun 64496-64511.
- Ulanishning ikki turi: transit (mijoz provayderga to'laydi) va peering (peer'lar faqat o'z mijozlar konusi trafigini bepul almashadi). Tier 1 transit sotib olmaydi.
- E'lon qilish qoidasi: mijozdan o'rganilgan marshrut hammaga, peer va provayderdan o'rganilgani faqat mijozlarga. Shuning uchun haqiqiy yo'llar valley-free: yuqoriga, ko'pi bilan bitta peering, pastga; buzilsa route leak.
- Yo'l tanlashda avval iqtisodiy sinf (mijoz, peer, provayder), keyin uzunlik: BGP yo'li eng tez bo'lmasligi mumkin (laboratoriyada 72 ms o'rniga 92 ms).
- IXP umumiy Layer 2 segmentida ko'p AS'ni peering uchun bog'laydi; mahalliy trafik chet transitiga chiqmaydi, kechikish va xarajat kamayadi. Route server sessiyalar sonini kamaytiradi.
