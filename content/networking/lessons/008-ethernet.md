---
n: 8
slug: ethernet
title: "Ethernet frame: MAC manzil, EtherType, FCS (CRC32)"
summary: "Bitta link'dagi qurilmalar bir-biriga ma'lumotni Ethernet frame ichida yuboradi. Dars frame'ni bayt-bayt ochadi: destination va source MAC manzil (unicast, multicast, broadcast, I/G va U/L bitlari), EtherType va uzunlik maydoni farqi, minimal frame va padding, preamble va interpacket gap, FCS (CRC-32) va uning qoldiq xususiyati. Laboratoriyada real ushlangan frame ochiladi, FCS hisoblanadi va bitta bit buzilganda aniqlanishi ko'rsatiladi, frame o'lchamiga qarab liniya samaradorligi va soniyadagi frame soni hisoblanadi."
duration: 45
sources:
  - id: ieee-8023
    note: "MAC frame formati: destination va source address, length/type maydoni, data va pad, FCS, minimal va maksimal frame o'lchami, preamble va interpacket gap. Standart pullik, shu sababli o'lchamlar laboratoriyada o'lchangan real frame'lar va RFC 894 bilan solishtirildi"
  - id: rfc894
    note: "IP datagram Ethernet frame ichida: type maydoni 0x0800, data maydoni 46 dan 1500 baytgacha, qisqa datagram nol baytlar bilan to'ldiriladi va bu padding IP total length'ga kirmaydi"
  - id: kurose
    note: "6-bob (link layer): MAC manzillar va ARP, Ethernet frame tuzilishi (preamble, type, CRC), error detection va CRC g'oyasi, Ethernet'ning ulanishsiz va ishonchsiz xizmati"
  - id: stevens
    note: "Ethernet bo'limi: Ethernet II va IEEE 802.3 frame farqi, type va length maydonining ajratilishi, frame o'lchamlari (fon sifatida)"
quiz:
  - q: "tcpdump serverda ARP so'rovini 'length 42' deb ko'rsatdi, lekin Ethernet minimal frame o'lchami 64 bayt. Bu qanday bo'lishi mumkin?"
    options:
      - "tcpdump xato sanagan: ARP frame'lari doim 42 bayt, 64 bayt qoidasi faqat IP paketlari uchun"
      - "Kernel frame nusxasini padding va FCS qo'shilishidan oldin yoki ular olib tashlangach ko'radi"
      - "ARP frame'lari 64 baytdan qisqa uzatila oladi, chunki ARP IP emas, link qatlami protokoli"
      - "Switch ortiqcha baytlarni kesib tashlagan, chunki qisqa frame liniyada tezroq uzatiladi"
    answer: 1
    explain: "14 bayt header va 28 bayt ARP payload 42 bayt beradi. Standart bo'yicha liniyada frame kamida 64 bayt (header, kamida 46 bayt data va 4 bayt FCS), shuning uchun yuboruvchi NIC padding va FCS qo'shadi. tcpdump esa kernel'dagi nusxani ko'radi va bu nusxada FCS yo'q. Qoida faqat IP uchun yoki ARP undan mustasno degan fikrlar noto'g'ri (qoida har qanday EtherType uchun bir xil). Switch frame o'lchamini o'zgartirmaydi."
  - q: "Frame'ning destination MAC manzili 01:00:5e:00:00:fb. Birinchi baytning qaysi xususiyati bu frame'ni bitta qurilmaga emas, guruhga mo'ljallanganini bildiradi?"
    options:
      - "Eng kichik bit (I/G) 1 ga teng: 0x01 = 0b00000001, bu group manzil"
      - "Ikkinchi bit (U/L) 1 ga teng: manzil administrator tomonidan berilgan"
      - "Manzil ff bilan boshlanmagani uchun u unicast"
      - "Manzildagi 00 baytlari guruh belgisi"
    answer: 0
    explain: "Birinchi baytning eng kichik biti I/G (individual/group): 0 unicast, 1 group (multicast va broadcast). 0x01 da u 1. Ikkinchi bit (U/L) manzil ishlab chiqaruvchi bergan (universal) yoki lokal berilganini aytadi va unicast/multicast'ni belgilamaydi. ff:ff:ff:ff:ff:ff faqat broadcast, boshqa group manzillar ham mavjud."
  - q: "Frame'dagi 13-14 baytlar (EtherType yoki length maydoni) 0x0600 (1536) dan katta. Qabul qiluvchi bu qiymatni qanday talqin qiladi?"
    options:
      - "Payload uzunligi sifatida: bunday frame 1536 baytdan katta jumbo frame deb o'qiladi"
      - "Xato frame sifatida: maydondagi qiymat ruxsat etilgan 1500 dan oshmasligi kerak"
      - "Padding uzunligi sifatida: qabul qiluvchi shuncha baytni payload oxiridan olib tashlaydi"
      - "EtherType sifatida: u payload qaysi protokolga tegishli ekanini bildiradi (masalan, 0x0800 IPv4)"
    answer: 3
    explain: "1536 va undan katta qiymat EtherType, 1500 va undan kichigi IEEE 802.3 uzunlik maydoni (keyin LLC header keladi). Oraliq qiymatlar belgilanmagan. Ethernet II da bu maydon doim type, uzunlikni qabul qiluvchi payload'dan emas, frame o'lchamidan biladi (RFC 894 padding'ni IP total length'dan ajratadi)."
  - q: "Server tarmoq kartasida rx_crc_errors soni o'smoqda, lekin tcpdump bu xato frame'larni ko'rsatmayapti. Nega?"
    options:
      - "tcpdump IP va undan yuqorisini ko'rsatadi, CRC xatosi esa link darajasida"
      - "NIC FCS'i noto'g'ri frame'ni o'zi tashlaydi va uni kernel'ga, demak tcpdump'ga ham uzatmaydi"
      - "Bunday frame'larni switch tashlaydi, NIC esa sonini switch'dan olib yozadi"
      - "tcpdump default filtri xato frame'larni yashiradi, filtrni o'chirib ushlansa ular ko'rinadi"
    answer: 1
    explain: "NIC har qabul qilingan frame'ning FCS'ini hisoblaydi va mos kelmasa frame'ni tashlab, hisoblagichni oshiradi: kernel va tcpdump uni ko'rmaydi. Shuning uchun CRC xatolarini paket ushlash bilan emas, hisoblagichlar (ip -s link, ethtool -S) bilan topiladi. Ikkinchi darajali ehtimol: switch ham xato frame'ni tashlashi mumkin, lekin shunda server hisoblagichi o'smasdi."
  - q: "Ethernet frame'ning FCS'i butun frame (FCS bilan birga) ustidan CRC-32 hisoblanganda doim 0x2144df1c berdi. Bu nimani anglatadi va qachon boshqa qiymat chiqadi?"
    options:
      - "Bu frame'ning kriptografik imzosi: qoldiq o'zgarsa, hujumchi aralashgani albatta aniqlanadi"
      - "Frame retransmit qilinganini bildiradi: boshqa qoldiq esa frame birinchi marta kelganini ko'rsatadi"
      - "Frame buzilmagan: to'g'ri FCS'li frame doim shu qoldiqni beradi, bit buzilsa qoldiq boshqacha chiqadi"
      - "Bu faqat 64 baytlik minimal frame'larga xos: uzunroq frame'da qoldiq uzunlikka qarab o'zgaradi"
    answer: 2
    explain: "CRC'ning matematik xususiyati: ma'lumot va uning CRC'si birga hisoblansa, natija ma'lumotga bog'liq bo'lmagan konstanta (Ethernet CRC-32 uchun 0x2144df1c). Xato bo'lsa qoldiq boshqa chiqadi, laboratoriyada bitta bit buzilganda 0x0b6ce77e bo'ldi. Lekin CRC xatoni aniqlaydi, hujumdan himoya qilmaydi: hujumchi ma'lumotni o'zgartirib CRC'ni qayta hisoblashi mumkin. Retransmit tushunchasi Ethernet'da yo'q."
  - q: "1 Gbit/s link'da eng ko'p nechta frame uzatish mumkin va nega bu 1 000 000 000 / (64 * 8) = 1 953 125 emas?"
    options:
      - "1 488 095 frame/s: preamble va SFD hamda interpacket gap bilan har frame 84 bayt joy band qiladi"
      - "81 274 frame/s: har qanday frame liniyada preamble va gap bilan 1538 bayt joy egallaydi"
      - "1 953 125 frame/s to'g'ri: preamble va interpacket gap uzatish vaqtiga kiritilmaydi"
      - "976 562 frame/s: Ethernet to'liq duplex emas, shuning uchun link yarim vaqt qabul qiladi"
    answer: 0
    explain: "Liniyada frame'dan tashqari 7 bayt preamble, 1 bayt SFD va keyingi frame'gacha kamida 12 bayt jim interval bor. Minimal frame uchun 8 + 64 + 12 = 84 bayt, 1e9 / (84 * 8) = 1 488 095. 1538 bayt faqat maksimal frame (1500 payload) uchun to'g'ri. Zamonaviy Ethernet to'liq duplex: har yo'nalish alohida va to'liq tezlikda."
  - q: "Ikki host orasida bir xil ping oddiy frame'lar bilan o'tadi, lekin backend jamoasi MAC manzil bo'yicha foydalanuvchini aniqlash va autentifikatsiya qilmoqchi. Nega bu yomon g'oya?"
    options:
      - "MAC manzil atigi 6 bayt, shuning uchun manzillar tez-tez takrorlanadi va unikal bo'lmaydi"
      - "MAC manzil link'da shifrlanadi, shuning uchun server uni frame ichidan o'qiy olmaydi"
      - "MAC manzil faqat IPv6 tarmog'ida serverga yetib boradi, IPv4 da u header'ga yozilmaydi"
      - "MAC manzil faqat bitta link segmentida ma'noga ega va uni foydalanuvchi o'zi o'zgartira oladi"
    answer: 3
    explain: "Har hop'da frame yangi source va destination MAC bilan qayta quriladi, shuning uchun serverga router orqali kelgan so'rovda mijoz MAC'i yo'q, router'ning MAC'i bor. MAC manzilni dasturiy o'zgartirish bir buyruq, zamonaviy telefonlar esa tarmoq bo'yicha tasodifiy lokal MAC ishlatadi. 48 bit uzunligi muammo emas (OUI bilan birga manzillar takrorlanmaydi); MAC shifrlanmaydi va IPv6 ga ham bog'liq emas."
task:
  title: "Frame inspektori va FCS tekshiruvi"
  prompt: |
    Ikkita funksiya yozing.

    `inspect(frame)` - FCS'siz Ethernet frame'ni tahlil qilib quyidagi obyektni qaytaradi:

    - `dstKind`: `"broadcast"` (hamma bitlari 1), `"multicast"` (I/G bit 1, lekin broadcast emas) yoki `"unicast"`;
    - `srcLocal`: source MAC'ning U/L biti 1 bo'lsa `true` (lokal berilgan manzil);
    - `kind`: EtherType (VLAN tag bo'lsa, tag'dan keyingi qiymat) `0x0800`, `0x0806`, `0x86dd` bo'lsa mos ravishda `"IPv4"`, `"ARP"`, `"IPv6"`; qiymat 1500 yoki kichik bo'lsa `"length"`; 1501-1535 bo'lsa `"undefined"`; boshqa hamma holatda `"other"`;
    - `vlan`: tag bo'lsa VLAN ID, aks holda `undefined`.

    `fcsOk(frameWithFcs)` - oxirida 4 baytlik FCS bor frame butunmi, shuni qaytaradi. FCS'ni ajratib hisoblamang: butun frame ustidagi CRC-32 doim bir xil qoldiq berishidan foydalaning.

    Testlar boshqa frame'lar (broadcast ARP, multicast, 802.3 uzunlik, VLAN, buzilgan FCS) bilan tekshiradi.
  lang: ts
  starter: |
    type Info = { dstKind: "unicast" | "multicast" | "broadcast"; srcLocal: boolean; kind: string; vlan?: number };

    // FCS'siz Ethernet frame'ni tahlil qiladi.
    function inspect(frame: Uint8Array): Info {
      // TODO: dst MAC birinchi baytining I/G biti, src MAC'ning U/L biti,
      // EtherType yoki uzunlik maydoni (VLAN tag bo'lsa, undan keyingisi)
      return { dstKind: "unicast", srcLocal: false, kind: "?" };
    }

    // Oxirida FCS bor frame butunmi?
    function fcsOk(frameWithFcs: Uint8Array): boolean {
      // TODO: butun frame ustidan CRC-32 hisoblang va qoldiqni solishtiring
      return true;
    }

    const echo = net.hex(`
      325d 10e0 8938 6ed2 fde7 9e28 0800 4500
      0054 9cb2 4000 4001 19d8 c000 020a c000
      0214 0800 df7b 5e0a 0001 fd62 216b 0000`);
    console.log(inspect(echo));
    const good = net.ethernet.encode({ dst: "ff:ff:ff:ff:ff:ff", src: "02:00:00:00:00:01", type: 0x0806, payload: new Uint8Array(28), fcs: true });
    const bad = good.slice();
    bad[3] ^= 0x10;
    console.log(fcsOk(good), fcsOk(bad));
  solution: |
    type Info = { dstKind: "unicast" | "multicast" | "broadcast"; srcLocal: boolean; kind: string; vlan?: number };

    // FCS'siz Ethernet frame'ni tahlil qiladi.
    function inspect(frame: Uint8Array): Info {
      const e = net.ethernet.decode(frame);
      const dst = net.mac.parse(e.dst), src = net.mac.parse(e.src);
      const dstKind = e.dst === "ff:ff:ff:ff:ff:ff" ? "broadcast" : dst[0] & 1 ? "multicast" : "unicast";
      let kind = "other";
      if (e.type <= 1500) kind = "length";
      else if (e.type < 1536) kind = "undefined";
      else if (e.type === 0x0800) kind = "IPv4";
      else if (e.type === 0x0806) kind = "ARP";
      else if (e.type === 0x86dd) kind = "IPv6";
      return { dstKind, srcLocal: (src[0] & 2) !== 0, kind, vlan: e.vlan?.id };
    }

    // Oxirida FCS bor frame butunmi?
    function fcsOk(frameWithFcs: Uint8Array): boolean {
      return net.crc32(frameWithFcs) === 0x2144df1c;
    }

    const echo = net.hex(`
      325d 10e0 8938 6ed2 fde7 9e28 0800 4500
      0054 9cb2 4000 4001 19d8 c000 020a c000
      0214 0800 df7b 5e0a 0001 fd62 216b 0000`);
    console.log(inspect(echo));
    const good = net.ethernet.encode({ dst: "ff:ff:ff:ff:ff:ff", src: "02:00:00:00:00:01", type: 0x0806, payload: new Uint8Array(28), fcs: true });
    const bad = good.slice();
    bad[3] ^= 0x10;
    console.log(fcsOk(good), fcsOk(bad));
  solutionNotes: |
    - I/G biti birinchi baytning eng kichik biti (`& 1`), U/L biti esa undan keyingisi (`& 2`). Broadcast ham group manzil, shuning uchun uni multicast'dan oldin alohida tekshiramiz.
    - `net.ethernet.decode` VLAN tag'ni o'zi o'tkazib yuboradi va `type` maydonida tag'dan keyingi qiymatni beradi. Shuning uchun `kind` ham tag bor yoki yo'qligidan qat'i nazar to'g'ri chiqadi.
    - `type` maydoni ikki xil ma'noga ega: 1536 va undan katta bo'lsa EtherType, 1500 va undan kichik bo'lsa uzunlik. 1501-1535 oralig'i belgilanmagan, uni alohida ajratish kerak.
    - FCS'ni alohida ajratib solishtirish shart emas: frame va uning CRC-32 qiymati birga hisoblanganda natija konstanta `0x2144df1c`. Bu qoldiq xususiyati qabul qiluvchi uchun ham eng oddiy tekshiruv.
  checklist:
    - "dst MAC uchun broadcast, multicast va unicast to'g'ri ajratiladi (I/G biti)"
    - "src MAC'ning U/L biti to'g'ri o'qiladi"
    - "EtherType va uzunlik maydoni (1500 va 1536 chegaralari) to'g'ri farqlanadi"
    - "VLAN tag bo'lganda ham `kind` tag'dan keyingi qiymatdan olinadi, `vlan` to'ldiriladi"
    - "FCS butun frame ustidagi CRC-32 qoldig'i bilan tekshiriladi"
---

## Muammo

Kubernetes node'dagi pod'lar orasidagi so'rovlar vaqti-vaqti bilan roppa-rosa bir soniya kechikadi: `tcpdump` da yo'qolgan paketning izi yo'q, ilova loglarida xato ham yo'q. Boshqa bir serverda `ip -s link` ning `RX errors` bo'limida `crc` hisoblagichi sekin, lekin to'xtamay o'smoqda. Uchinchi hodisa: siz ARP so'rovini ushlab, `tcpdump` "length 42" deganini ko'rasiz, darslikda esa Ethernet frame kamida 64 bayt deb yozilgan.

Bu uch holatning umumiy ildizi bitta: tarmoq qatlamlaridan eng pasti, bitta link'dagi qurilmalar orasidagi frame, siz o'ylagandek ko'rinmaydi. Frame'da IP paketdan boshqa maydonlar bor (manzillar, tur, nazorat yig'indisi), qisqa payload to'ldiriladi, noto'g'ri frame esa kernel yetmasdanoq, kartaning o'zida jimgina tashlanadi. Mexanizmni bilmasdan "paket yo'qoldi" degan xulosadan nariga o'tib bo'lmaydi: yo'qolgan bo'lsa, qayerda va nega? Bu dars frame'ni bayt-bayt ochadi.

## Asosiy g'oya

### Frame nima uchun kerak

IP paket (3-modul) tarmoqlar orasida yuradi, lekin u simdan o'zi yurmaydi. Har link'da (kabel, Wi-Fi, virtual interfeys) paket **frame** ichiga solinadi: link qatlami shu link'dagi bevosita qo'shni qurilmaga yetkazish uchun o'z header'ini qo'shadi. Router paketni keyingi link'ga uzatayotganda eski frame'ni tashlaydi va yangisini quradi. Ya'ni frame faqat bitta hop uchun yashaydi.

Ethernet'da bu header oddiy: kimga, kimdan va ichida nima bor. Oxirida esa buzilishni aniqlash uchun nazorat yig'indisi. Tuzilishi (Ethernet II, internetda deyarli hamma joyda ishlatiladigan shakl):

| Offset | Uzunlik | Maydon | Ma'no |
|--------|---------|--------|-------|
| 0 | 6 bayt | Destination MAC | qabul qiluvchi manzili |
| 6 | 6 bayt | Source MAC | yuboruvchi manzili |
| 12 | 2 bayt | EtherType | ichidagi protokol (`0x0800` IPv4, `0x0806` ARP, `0x86dd` IPv6) |
| 14 | 46-1500 bayt | Payload | masalan IP paket |
| oxirida | 4 bayt | FCS | CRC-32 nazorat yig'indisi |

Birinchi uch maydon header (14 bayt), oxirgisi trailer. Payload qisqa bo'lsa, 46 baytgacha nol baytlar bilan to'ldiriladi (**padding**): RFC 894 buni aniq aytadi va qo'shimcha: padding IP paketning bir qismi emas, IP header'idagi total length'ga kirmaydi, shuning uchun qabul qilgan IP qatlami ortiqcha baytlarni tashlab yuboradi.

### MAC manzil

**MAC manzil** 48 bit (6 bayt), odatda `6e:d2:fd:e7:9e:28` ko'rinishida yoziladi. U tarmoq interfeysiga tegishli, host'ga emas: ikki kartali serverda ikkita MAC bor. Manzilning ichki tuzilishi uchta qismga ega:

- Birinchi 3 bayt ishlab chiqaruvchini bildiruvchi **OUI**, qolgan 3 bayt ishlab chiqaruvchi bergan seriya raqami. Shu tarzda kartalar dunyo bo'yicha takrorlanmaydi.
- Birinchi baytning eng kichik biti **I/G** (individual/group): 0 bo'lsa manzil bitta qurilmaniki (**unicast**), 1 bo'lsa guruhniki (**multicast**). Hamma bitlari 1 bo'lgan `ff:ff:ff:ff:ff:ff` **broadcast**: shu link'dagi hamma qabul qilsin.
- Birinchi baytning keyingi biti **U/L** (universal/local): 0 bo'lsa manzilni ishlab chiqaruvchi bergan, 1 bo'lsa administrator yoki dasturiy ta'minot o'zi tayinlagan. Virtual interfeyslar (veth, Docker, hypervisor) va zamonaviy telefonlarning tasodifiy MAC'lari shu bit orqali "lokal" bo'ladi.

Qabul qiluvchi frame'ni qanday filtrlaydi? Karta destination MAC'ni o'zining manzili, broadcast va obuna bo'lgan multicast manzillar bilan solishtiradi, boshqasini kernel'ga bermaydi. Shu sababli oddiy host faqat o'ziga mo'ljallangan frame'larni ko'radi, `tcpdump` esa interfeysni promiscuous rejimga o'tkazib hammasini oladi.

### EtherType va uzunlik

12-13 baytlardagi ikki baytning ikki xil ma'nosi bor. Ethernet II (DIX) da bu **EtherType**: payload qaysi protokolga tegishli. IEEE 802.3 esa shu o'rinda payload uzunligini yozadi va protokolni keyingi LLC header'dan aniqlaydi. Ikki shakl bir link'da aralashib yurishi uchun ular qiymat bo'yicha ajratilgan: 1536 (`0x0600`) va undan katta qiymat EtherType, 1500 va undan kichik uzunlik, oraliq qiymatlar belgilanmagan. IP Ethernet'da doim Ethernet II shaklida ketadi (RFC 894: type `0x0800`), shuning uchun amalda sizga EtherType uchraydi, uzunlik shakli esa bridge protokollarida (STP, 12-dars) ko'rinadi.

### FCS

Oxirgi 4 bayt **FCS** (frame check sequence): frame'ning destination MAC'dan payload'ning oxirigacha bo'lgan qismi ustidan hisoblangan **CRC-32**. Yuboruvchi karta uni hisoblab qo'shadi, qabul qiluvchi karta o'zi qayta hisoblaydi va mos kelmasa frame'ni tashlaydi. Qayta yuborish yo'q: Ethernet ulanishsiz va ishonchsiz xizmat, yo'qolgan frame'ni yuqori qatlam (TCP) sezadi. FCS xato aniqlash uchun, tuzatish uchun emas, va tasodifiy buzilishlarga qarshi, hujumga qarshi emas.

## Chuqurroq: o'lchamlar, liniya va CRC

### Minimal, maksimal va liniyadagi o'lcham

Payload 46 dan 1500 baytgacha, demak header va FCS bilan frame 64 dan 1518 baytgacha. 1500 baytlik yuqori chegara MTU deb ataladi (14-dars). Minimal 64 baytning tarixiy sababi yarim duplex Ethernet'ning to'qnashuvni aniqlash qoidasi: yuboruvchi qisqa frame'ni to'qnashuv signali yetib kelguncha tugatib qo'ymasligi kerak edi. Hozirgi to'liq duplex switch'li tarmoqda to'qnashuv yo'q, lekin minimal o'lcham saqlangan.

Frame liniyaga chiqayotganda uning oldidan va orqasidan yana joy band qilinadi: 7 bayt **preamble** (qabul qiluvchi uzatish tezligiga sinxronlanishi uchun navbatma-navbat 1 va 0), 1 bayt SFD (frame boshlanishi belgisi) va frame'dan keyin kamida 12 bayt jim interval (**interpacket gap**). Bu 20 bayt frame'ning o'zida yo'q, shuning uchun `tcpdump` uni ko'rsatmaydi, lekin bandwidth hisobiga kiradi. 1 Gbit/s link'da minimal frame'lar oqimi soniyasiga 1 488 095 frame beradi, maksimal frame'lar esa 81 274: laboratoriyada hisoblaymiz. Yuqori paket tezligi (pps) yuklamasi, masalan DNS yoki kichik UDP telemetriya, shuning uchun kartani ham, kernel'ni ham, bandwidth chegarasidan ancha oldin toliqtiradi.

### FCS va kernel

CRC-32 bo'luvchi ko'phad (`0x04c11db7`) bo'yicha hisoblanadi, yuboruvchi natijani standart tartibda bit-bit uzatadi. Qulay xususiyat: agar qabul qiluvchi FCS'ni ham qo'shib butun frame ustidan CRC hisoblasa, frame buzilmagan bo'lsa har doim bir xil konstanta (`0x2144df1c`) chiqadi, bu laboratoriyada tekshiriladi. Shuning uchun apparat FCS'ni alohida ajratib solishtirib o'tirmaydi.

Muhim amaliy oqibat: FCS'ni karta qo'shadi va karta olib tashlaydi. Kernel qabul qilgan frame'da FCS yo'q, ko'pincha yuboriladigan frame'da ham padding yo'q (uni karta to'ldiradi). Shuning uchun `tcpdump`dagi 42 baytlik ARP aslida liniyada 64 bayt. Xato FCS'li frame esa kartada tashlanadi va faqat statistika hisoblagichida iz qoldiradi.

### Ethernet qanday kamchiliklarga ega

Ethernet header'ida frame tartibi, qayta yuborish yoki oqim nazorati yo'q: ular transport qatlamiga qoldirilgan. CRC xatoni aniqlaydi, lekin faqat shu link'da: router frame'ni qayta qurganda yangi FCS hisoblaydi, shuning uchun router xotirasida yoki NIC'dagi xato keyingi hop'da ko'rinmay qolishi mumkin. Shu sababli TCP o'zining checksum'ini ham saqlaydi (end-to-end, 16 va 39-darslar). 802.1Q VLAN tag'i frame'ga yana 4 bayt qo'shadi (11-dars).

## Misol: frame'ni o'qish, FCS va liniya samaradorligi

### Real frame

Ikki network namespace orasida veth juftligi qurib, bittasidan ikkinchisiga `ping` yuborildi va qabul qiluvchi tomonda ushlandi:

```bash
ip netns exec l8s tcpdump -i v8s -nn -e -XX -c 4 -w l008.pcap &
ip netns exec l8c ping -c 1 192.0.2.20
ip netns exec l8s tcpdump -nn -e -r l008.pcap
```

```text
15:55:41.252085 6e:d2:fd:e7:9e:28 > ff:ff:ff:ff:ff:ff, ethertype ARP (0x0806), length 42: Request who-has 192.0.2.20 tell 192.0.2.10, length 28
15:55:41.252105 32:5d:10:e0:89:38 > 6e:d2:fd:e7:9e:28, ethertype ARP (0x0806), length 42: Reply 192.0.2.20 is-at 32:5d:10:e0:89:38, length 28
15:55:41.252107 6e:d2:fd:e7:9e:28 > 32:5d:10:e0:89:38, ethertype IPv4 (0x0800), length 98: 192.0.2.10 > 192.0.2.20: ICMP echo request, id 24074, seq 1, length 64
15:55:41.252251 32:5d:10:e0:89:38 > 6e:d2:fd:e7:9e:28, ethertype IPv4 (0x0800), length 98: 192.0.2.20 > 192.0.2.10: ICMP echo reply, id 24074, seq 1, length 64
```

`-e` kalit link qatlami header'ini ko'rsatadi: avval ARP so'rovi `ff:ff:ff:ff:ff:ff` ga (broadcast), javob esa to'g'ridan-to'g'ri so'raganga (unicast), keyin ikki yo'nalishda 98 baytlik IP frame: 14 bayt Ethernet, 20 bayt IP, 64 bayt ICMP. ARP'ning o'zi 10-darsda. Echo so'rovining hex dump'ini laboratoriyaga olamiz (tcpdump chiqishidagi ASCII ustuni oxirgi qisqa qatorda hex bilan adashmasligi uchun uni olib tashladik).

```net run
const frame = net.hex(`
  0x0000:  325d 10e0 8938 6ed2 fde7 9e28 0800 4500  2]...8n....(..E.
  0x0010:  0054 9cb2 4000 4001 19d8 c000 020a c000  .T..@.@.........
  0x0020:  0214 0800 df7b 5e0a 0001 fd62 216b 0000  .....{^....b!k..
  0x0030:  0000 d9d7 0300 0000 0000 1011 1213 1415  ................
  0x0040:  1617 1819 1a1b 1c1d 1e1f 2021 2223 2425  ...........!"#$%
  0x0050:  2627 2829 2a2b 2c2d 2e2f 3031 3233 3435  &'()*+,-./012345
  0x0060:  3637`);
const e = net.ethernet.decode(frame);
console.log(`dst ${e.dst}, src ${e.src}, type 0x${e.type.toString(16)} (${e.typeName}), header ${e.headerLength} bayt, payload ${e.payload.length} bayt, frame ${frame.length} bayt`);

function macBits(mac: string) {
  const first = net.mac.parse(mac)[0];
  return {
    mac,
    birinchi_bayt: "0b" + first.toString(2).padStart(8, "0"),
    "I/G (bit 0)": first & 1 ? "group (multicast/broadcast)" : "individual (unicast)",
    "U/L (bit 1)": first & 2 ? "local (administrator bergan)" : "universal (ishlab chiqaruvchi OUI)",
  };
}
net.table([macBits(e.dst), macBits(e.src), macBits("ff:ff:ff:ff:ff:ff"), macBits("01:00:5e:00:00:fb"), macBits("00:00:5e:00:53:01")]);
```

```text
dst 32:5d:10:e0:89:38, src 6e:d2:fd:e7:9e:28, type 0x800 (IPv4), header 14 bayt, payload 84 bayt, frame 98 bayt
 mac               | birinchi_bayt | I/G (bit 0)                 | U/L (bit 1)
-------------------+---------------+-----------------------------+------------------------------------
 32:5d:10:e0:89:38 | 0b00110010    | individual (unicast)        | local (administrator bergan)
 6e:d2:fd:e7:9e:28 | 0b01101110    | individual (unicast)        | local (administrator bergan)
 ff:ff:ff:ff:ff:ff | 0b11111111    | group (multicast/broadcast) | local (administrator bergan)
 01:00:5e:00:00:fb | 0b00000001    | group (multicast/broadcast) | universal (ishlab chiqaruvchi OUI)
 00:00:5e:00:53:01 | 0b00000000    | individual (unicast)        | universal (ishlab chiqaruvchi OUI)
```

Frame 98 bayt: 14 bayt header va 84 bayt payload (20 bayt IP header va 64 bayt ICMP). Ikkala MAC ham `0x32` va `0x6e` bilan boshlanadi: ikkinchi bit 1, ya'ni lokal manzil, chunki veth interfeysining MAC'ini kernel tasodifiy beradi. Real kartada U/L biti odatda 0 va birinchi uch bayt ishlab chiqaruvchi OUI. Oxirgi qator `00:00:5e:...` hujjatlashtirish uchun ajratilgan oraliqdan olingan universal manzil namunasi. `ff:ff:ff:ff:ff:ff` da ikkala bit ham 1, lekin uning ma'nosi I/G bitidan: u group, shu link'dagi hamma qabul qilsin.

### Padding va FCS

ARP so'rovi payload'i 28 bayt, minimal 46 bayt emas. Frame'ni FCS bilan quramiz, buzamiz va qoldiqni solishtiramiz.

```net run
const arpReq = net.arp.encode({ op: 1, sha: "6e:d2:fd:e7:9e:28", spa: "192.0.2.10", tpa: "192.0.2.20" });
const body = net.ethernet.encode({ dst: "ff:ff:ff:ff:ff:ff", src: "6e:d2:fd:e7:9e:28", type: 0x0806, payload: arpReq });
const wire = net.ethernet.encode({ dst: "ff:ff:ff:ff:ff:ff", src: "6e:d2:fd:e7:9e:28", type: 0x0806, payload: arpReq, fcs: true });
console.log(`ARP payload ${arpReq.length} bayt, header 14, padding ${body.length - 14 - arpReq.length}, FCS'siz ${body.length}, FCS bilan ${wire.length}`);
const fcs = wire.slice(-4);
console.log("FCS (liniyadagi tartibda):", net.toHex(fcs));
const crc = net.crc32(body);
console.log("crc32 = 0x" + crc.toString(16).padStart(8, "0"));
// Qabul qiluvchi butun frame (FCS bilan) ustidan CRC hisoblaydi: to'g'ri bo'lsa doim bir xil qoldiq chiqadi
const residue = (f: Uint8Array) => "0x" + net.crc32(f).toString(16).padStart(8, "0");
console.log("butun frame qoldig'i:", residue(wire));
const bad = wire.slice();
bad[20] ^= 0x01; // yo'lda bitta bit buzildi
console.log("1 bit buzilgan frame qoldig'i:", residue(bad));
```

```text
ARP payload 28 bayt, header 14, padding 18, FCS'siz 60, FCS bilan 64
FCS (liniyadagi tartibda): d5 5d 93 1c
crc32 = 0x1c935dd5
butun frame qoldig'i: 0x2144df1c
1 bit buzilgan frame qoldig'i: 0x0b6ce77e
```

14 + 28 = 42 bayt tcpdump ko'rgan frame; 18 bayt nol padding bilan 60 bayt, FCS bilan 64. FCS CRC qiymatining kichik baytidan boshlab yoziladi (`0x1c935dd5` liniyada `d5 5d 93 1c`). Xuddi shu 60 baytni Python `zlib.crc32` bilan hisoblaganda ham `0x1c935dd5`, qoldiq `0x2144df1c`, bitta bit buzilganda `0x0b6ce77e` chiqdi: kutubxona standart CRC-32 bilan bir xil. Bitta bit o'zgarishi qoldiqni to'liq o'zgartiradi: shu tufayli karta frame'ni tashlaydi.

### Liniya samaradorligi

Endi turli payload o'lchamlarida frame liniyada qancha joy band qilishini va soniyada nechta frame sig'ishini hisoblaymiz.

```net run
// Liniyada bitta frame band qiladigan joy: preamble+SFD 8, header 14, payload (kamida 46), FCS 4, interpacket gap 12
function wire(payload: number) {
  const data = Math.max(46, payload);
  const frame = 14 + data + 4;
  const onWire = 8 + frame + 12;
  return {
    payload,
    frame_bayt: frame,
    liniyada_bayt: onWire,
    foydali_ulush: ((payload / onWire) * 100).toFixed(1) + "%",
    "frame/s (1 Gbit/s)": Math.floor(1e9 / (onWire * 8)),
    "frame/s (10 Gbit/s)": Math.floor(10e9 / (onWire * 8)),
  };
}
net.table([wire(28), wire(46), wire(100), wire(576), wire(1500)]);
```

```text
 payload | frame_bayt | liniyada_bayt | foydali_ulush | frame/s (1 Gbit/s) | frame/s (10 Gbit/s)
---------+------------+---------------+---------------+--------------------+---------------------
 28      | 64         | 84            | 33.3%         | 1488095            | 14880952
 46      | 64         | 84            | 54.8%         | 1488095            | 14880952
 100     | 118        | 138           | 72.5%         | 905797             | 9057971
 576     | 594        | 614           | 93.8%         | 203583             | 2035830
 1500    | 1518       | 1538          | 97.5%         | 81274              | 812743
```

28 baytlik payload ham, 46 baytlik ham 84 bayt band qiladi: padding kanalni ishlatmasdan isrof qiladi, ARP kabi qisqa frame'larning foydali ulushi 33% atrofida. 1500 baytlik payload'da 20 bayt ustama (preamble, FCS, gap, header) faqat 2.5%, ya'ni "1 Gbit/s link" bo'yicha IP paketlar uchun amaliy yuqori chegara 975 Mbit/s atrofida (IP va TCP header'lar uni yana kamaytiradi). Ikkinchi jihat: kichik frame'lar bilan soniyasiga million frame, ya'ni karta va kernel har frame uchun alohida ishlaydi. 1 Gbit/s'dagi 1.49 million frame/s ni bitta yadroda qayta ishlash qiyin, 81 ming frame/s esa oson.

### Mashq: frame inspektori

`inspect` va `fcsOk` funksiyalarini yozing. Starter faqat misol frame'ni chop etadi, testlar esa boshqa frame'lar (broadcast ARP, multicast, 802.3 uzunlik shakli, VLAN tag, buzilgan FCS) bilan tekshiradi.

```net run
type Info = { dstKind: "unicast" | "multicast" | "broadcast"; srcLocal: boolean; kind: string; vlan?: number };

// FCS'siz Ethernet frame'ni tahlil qiladi.
function inspect(frame: Uint8Array): Info {
  // TODO: dst MAC birinchi baytining I/G biti, src MAC'ning U/L biti,
  // EtherType yoki uzunlik maydoni (VLAN tag bo'lsa, undan keyingisi)
  return { dstKind: "unicast", srcLocal: false, kind: "?" };
}

// Oxirida FCS bor frame butunmi?
function fcsOk(frameWithFcs: Uint8Array): boolean {
  // TODO: butun frame ustidan CRC-32 hisoblang va qoldiqni solishtiring
  return true;
}

const echo = net.hex(`
  325d 10e0 8938 6ed2 fde7 9e28 0800 4500
  0054 9cb2 4000 4001 19d8 c000 020a c000
  0214 0800 df7b 5e0a 0001 fd62 216b 0000`);
console.log(inspect(echo));
const good = net.ethernet.encode({ dst: "ff:ff:ff:ff:ff:ff", src: "02:00:00:00:00:01", type: 0x0806, payload: new Uint8Array(28), fcs: true });
const bad = good.slice();
bad[3] ^= 0x10;
console.log(fcsOk(good), fcsOk(bad));
```

```net test
const eth = (dst: string, src: string, type: number, extra: { vlan?: number; len?: number } = {}) =>
  net.ethernet.encode({ dst, src, type, vlan: extra.vlan, payload: new Uint8Array(extra.len ?? 46) });
check("unicast IPv4: lokal source MAC", () => {
  const r = inspect(echo);
  return r.dstKind === "unicast" && r.srcLocal === true && r.kind === "IPv4" && r.vlan === undefined;
});
check("broadcast ARP, universal source MAC", () => {
  const r = inspect(eth("ff:ff:ff:ff:ff:ff", "00:00:5e:00:53:01", 0x0806));
  return r.dstKind === "broadcast" && r.srcLocal === false && r.kind === "ARP";
});
check("multicast manzil broadcast emas", () => inspect(eth("01:00:5e:00:00:fb", "00:00:5e:00:53:01", 0x86dd)).dstKind === "multicast" && inspect(eth("33:33:00:00:00:01", "00:00:5e:00:53:01", 0x86dd)).kind === "IPv6");
check("EtherType 1536 dan kichik bo'lsa uzunlik yoki belgilanmagan", () => inspect(eth("02:00:00:00:00:02", "02:00:00:00:00:01", 38, { len: 38 })).kind === "length" && inspect(eth("02:00:00:00:00:02", "02:00:00:00:00:01", 1500)).kind === "length" && inspect(eth("02:00:00:00:00:02", "02:00:00:00:00:01", 1501)).kind === "undefined");
check("noma'lum EtherType 'other'", () => inspect(eth("02:00:00:00:00:02", "02:00:00:00:00:01", 1536)).kind === "other" && inspect(eth("01:80:c2:00:00:0e", "00:00:5e:00:53:01", 0x88cc)).kind === "other");
check("VLAN tag: ID va undan keyingi EtherType", () => {
  const r = inspect(eth("02:00:00:00:00:02", "02:00:00:00:00:01", 0x86dd, { vlan: 100 }));
  return r.vlan === 100 && r.kind === "IPv6";
});
check("FCS: butun frame o'tadi, buzilgani o'tmaydi", () => {
  const f = net.ethernet.encode({ dst: "02:00:00:00:00:02", src: "02:00:00:00:00:01", type: 0x0800, payload: net.fromAscii("x".repeat(100)), fcs: true });
  const broken = f.slice();
  broken[60] ^= 0x80;
  const shortened = f.slice(0, f.length - 1);
  return fcsOk(f) && !fcsOk(broken) && !fcsOk(shortened);
});
```

Starter ikkala funksiyada ham yolg'on javob qaytaradi (`inspect` hamma frame'ni unicast `"?"` deb, `fcsOk` esa doim `true` deb), shuning uchun testlar o'tmaydi. Avval `net.ethernet.decode` qaytargan `dst`, `src`, `type` va `vlan` maydonlarini ko'ring, so'ng manzillarning birinchi baytiga bit niqoblarini qo'llang.

## Qachon qo'llamaslik kerak

- **MAC manzil bo'yicha shaxsni yoki qurilmani aniqlash.** MAC faqat bitta link segmentida ma'noga ega: router'dan o'tgan so'rovda serverga mijozning MAC'i emas, router'ning MAC'i keladi. Uni bir buyruq bilan o'zgartirish mumkin, zamonaviy telefonlar esa har Wi-Fi tarmog'ida boshqa tasodifiy MAC ishlatadi. Autentifikatsiya yoki cheklov uchun MAC filtri faqat qo'shimcha qatlam bo'lishi mumkin, himoya emas.
- **FCS va CRC'ni xavfsizlik deb hisoblash.** CRC tasodifiy bit buzilishini topadi. Ma'lumotni ataylab o'zgartirgan hujumchi CRC'ni qayta hisoblaydi. Yaxlitlik va muallifni tekshirish uchun kriptografik mexanizm (TLS, 84-90-darslar) kerak.
- **"Tarmoq frame'ni yo'qotmaydi" degan tasavvur.** Noto'g'ri FCS'li frame jimgina tashlanadi va yuqori qatlam bunga faqat kechikish (TCP retransmission, 44-dars) orqali duch keladi. CRC xatolarini ilova log'laridan qidirib topib bo'lmaydi.
- **Jumbo frame'ni "tezlik uchun" hamma joyga yoqish.** Katta MTU frame'lar sonini kamaytiradi, lekin yo'ldagi har link, switch va host bir xil o'lchamni qo'llab-quvvatlashi kerak, aks holda katta frame'lar jimgina tashlanadi (14 va 20-darslar).
- **Laboratoriya natijasini real kartaga ko'chirish.** Simulyator va veth FCS va padding'ni hisoblamaydi, real kartada esa ular apparat darajasida. Real karta ko'rsatkichlarini faqat `ethtool` va hisoblagichlardan oling.

## Production'da

Link qatlamidagi muammolar ko'pincha jismoniy: yomon kabel, optik transceiver, tezlik yoki duplex nomuvofiqligi. Ular IP yoki TCP darajasida faqat noaniq belgilar (retransmission, sekinlashish) beradi. Shuning uchun interfeys hisoblagichlariga qarash kerak:

```bash
ip -s -s link show v8c
```

```text
57: v8c@if56: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UP mode DEFAULT group default qlen 1000
    link/ether 6e:d2:fd:e7:9e:28 brd ff:ff:ff:ff:ff:ff link-netns l8s
    RX:  bytes packets errors dropped  missed   mcast           
           182       3      0       0       0       0 
    RX errors:  length    crc   frame    fifo overrun
                     0      0       0       0       0 
    TX:  bytes packets errors dropped carrier collsns           
           182       3      0       0       0       0 
    TX errors: aborted   fifo  window heartbt transns
                     0      0       0       0       2 
```

`-s` ikki marta berilsa xatolar tafsili chiqadi: `crc` (FCS mos kelmadi), `length` (noto'g'ri o'lcham), `frame` (frame tuzilishi buzilgan), `fifo` va `overrun` (karta yoki kernel navbati to'ldi). Bu virtual interfeys, shuning uchun hammasi nol; real kartada `crc` va `frame` o'sishi odatda kabel, ulagich yoki optik modul muammosi belgisi. Karta ichidagi aniqroq hisoblagichlar `ethtool -S eth0` da (nomlari driver'ga bog'liq, `crc` yoki `err` bo'yicha qidiring), tezlik va duplex rejimi esa `ethtool eth0` da: ikki tomonning kelishuvi bir xil bo'lishi kerak.

- Hisoblagichning absolyut qiymati emas, o'sish tezligi muhim: bir necha soniyalik intervalda `crc` ning o'sishini kuzating. Uzoq ishlayotgan serverda eski, o'zgarmayotgan qiymat tashvish emas.
- Frame'larni ko'rish kerak bo'lsa `tcpdump -e -nn -i <interfeys>` MAC manzillarni ko'rsatadi. Eslab qoling: FCS xatosi bor frame'lar va padding bu chiqishda yo'q.
- Ko'p frame'li, lekin kichik payload'li trafik (telemetriya, DNS) uchun bandwidth emas, soniyadagi frame soni (`sar -n DEV 1` dagi `rxpck/s`) chegara bo'ladi.
- Kubernetes yoki virtual muhitda hisoblagichlar bir nechta qatlamda: pod'dagi veth, node'dagi bridge, fizik karta. Muammoni pastdan yuqoriga qarab qidiring (99-dars).

## Xulosa

- Ethernet frame bitta link uchun yashaydi: 6 bayt destination MAC, 6 bayt source MAC, 2 bayt EtherType, 46-1500 bayt payload va 4 bayt FCS. Router har hop'da frame'ni qayta quradi.
- MAC manzil interfeysga tegishli. Birinchi baytning I/G biti unicast va group'ni, U/L biti universal va lokal manzilni ajratadi. `ff:ff:ff:ff:ff:ff` hamma uchun broadcast.
- 12-13 baytlar 1536 va undan katta bo'lsa EtherType (IP Ethernet'da doim shunday), 1500 va undan kichik bo'lsa IEEE 802.3 uzunlik maydoni. Qisqa payload 46 baytgacha to'ldiriladi va bu padding IP uzunligiga kirmaydi.
- FCS CRC-32 bilan buzilishni aniqlaydi: noto'g'ri frame kartada tashlanadi, kernel va tcpdump uni ko'rmaydi. Iz faqat `ip -s -s link` va `ethtool -S` hisoblagichlarida qoladi.
- Liniyada frame'ga preamble, SFD va interpacket gap qo'shiladi (jami 20 bayt): minimal frame 84 bayt band qiladi, 1 Gbit/s da eng ko'p 1 488 095 frame/s. Kichik payload'larda foydali ulush past va soniyadagi frame soni chegaraga aylanadi.
- MAC va CRC aniqlash yoki xavfsizlik vositasi emas: MAC faqat bitta link'da ma'noga ega va o'zgartiriladi, CRC esa hujumdan himoya qilmaydi.
