---
n: 3
slug: baytlar
title: "Baytlar bilan ishlash: hex, network byte order, bit maydonlari"
summary: "Hex dump'ni o'qish va binary protokolni to'g'ri parse qilish uchun kerakli minimum: bayt, nibble va hex, ko'p baytli sonlarning byte order'i (big-endian va little-endian), nega tarmoq big-endian'ni tanlagani (RFC 791 B ilovasi), RFC header diagrammalarini o'qish va bit maydonlari (IPv4 version va IHL, flags va fragment offset, TCP data offset va flag bitlari) maskalar va shift bilan. JavaScript tuzoqlari: ishorali 32-bitli bitwise amallar, DataView, Uint16Array va Buffer. Haqiqiy SYN paketida portlar, sequence raqami va flag'lar qo'lda ochiladi, mashqda esa GPS trekerning 16 baytli binary yozuvi encode va decode qilinadi."
duration: 45
sources:
  - id: rfc791
    note: "3.1 'Internet Header Format': 32 bitli qatorlar, IHL (4 baytli so'zlarda), Flags (3 bit) va Fragment Offset (13 bit, 8 baytli birliklarda); B ilovasi 'Data Transmission Order': bitlar chapdan o'ngga, eng yuqori bayt birinchi uzatiladi"
  - id: rfc9293
    note: "3.1 'Header Format': Data Offset (4 bit, 32 bitli so'zlarda), 4 bit zaxira, sakkizta bir bitli boshqaruv flag'i (CWR, ECE, URG, ACK, PSH, RST, SYN, FIN), 16 bitli Window"
  - id: stevens
    note: "byte order va header diagrammalari (fon sifatida)"
  - id: unp
    note: "byte ordering funksiyalari htons, ntohs, htonl, ntohl (fon sifatida)"
quiz:
  - q: "Binary protokolda server port raqamini 2 baytda yubordi: `1f 90`. Node.js'da `buf.readUInt16LE(0)` natijasi 36895 chiqdi, ilova esa 8080 kutgan edi. Nima noto'g'ri va qanday tuzatiladi?"
    options:
      - "Server port'ni noto'g'ri yubordi: protokolda u little-endian, ya'ni `90 1f` ko'rinishida ketishi kerak edi"
      - "`readUInt16LE` sonni 15 bitga kesadi, shuning uchun `readUInt32BE` kerak"
      - "Simda big-endian, klient little-endian o'qidi: `readUInt16BE(0)` kerak (0x1f90 = 8080)"
      - "Natija to'g'ri: 36895 bilan 8080 bitta port'ning ikki xil yozuvi, ya'ni ishorali va ishorasiz shakli"
    answer: 2
    explain: "0x1f90 = 8080, baytlar big-endian tartibida (`1f 90`) yuborilgan. Little-endian o'qish baytlarni almashtirib 0x901f = 36895 beradi. Server to'g'ri yuborgan: network byte order'da eng yuqori bayt birinchi. Kesish haqidagi variant noto'g'ri (o'qish funksiyasi bitlarni tashlamaydi, tartibni o'zgartiradi), 36895 va 8080 esa turli sonlar."
  - q: "TCP header'ning 13-bayti (flag'lar) `0x12`. Qaysi flag'lar yoqilgan?"
    options:
      - "SYN va ACK"
      - "SYN va PSH"
      - "ACK va FIN"
      - "Faqat SYN"
    answer: 0
    explain: "0x12 = 0001 0010. Flag bitlari past bitdan: FIN = 0x01, SYN = 0x02, RST = 0x04, PSH = 0x08, ACK = 0x10, URG = 0x20, ECE = 0x40, CWR = 0x80. 0x10 (ACK) va 0x02 (SYN) yoqilgan: bu handshake'dagi SYN-ACK. Faqat SYN 0x02 bo'lardi, SYN va PSH 0x0a, ACK va FIN 0x11."
  - q: "IPv4 header'ning birinchi bayti `0x46`. Header uzunligi necha bayt va bu nimani anglatadi?"
    options:
      - "46 bayt: birinchi baytning qiymati to'g'ridan-to'g'ri header uzunligini baytlarda ko'rsatadi"
      - "6 bayt: quyi 4 bitdagi IHL maydoni header uzunligini bevosita bayt hisobida beradi"
      - "4 bayt: yuqori 4 bit header uzunligi, quyi 4 bit esa IPv6 bilan moslik belgisi"
      - "24 bayt: IHL = 6 ta 4 baytli so'z, ya'ni 20 baytdan tashqari 4 bayt options bor"
    answer: 3
    explain: "0x46: yuqori nibble 4 (IPv4), quyi nibble 6 (IHL). IHL 4 baytli so'zlarda hisoblanadi: 6 * 4 = 24 bayt, minimum 5 (20 bayt). Demak options mavjud va payload 24-baytdan boshlanadi. IHL'ni bayt deb o'qish payload'ni noto'g'ri joydan parse qilishga olib keladi."
  - q: "JavaScript'da TCP sequence raqamini `(b[0] << 24) | (b[1] << 16) | (b[2] << 8) | b[3]` bilan yig'dingiz, `82 d2 58 27` baytlari uchun natija -2100144089 chiqdi. Sabab va to'g'ri yechim?"
    options:
      - "Baytlar tartibi teskari: TCP little-endian yuboradi, `b[3]` ni eng yuqori bayt qilib yig'ish kerak"
      - "Bitwise amallar ishorali 32 bit beradi: `>>> 0` yoki `DataView.getUint32` ishlatish kerak"
      - "JavaScript 32 bitli butun sonlarni aniq saqlay olmaydi, shuning uchun hamma amalni `BigInt` bilan bajarish kerak"
      - "TCP sequence raqami protokolda ishorali son, shuning uchun manfiy natija to'g'ri va uni o'zgartirmaslik kerak"
    answer: 1
    explain: "JavaScript'da `<<`, `|`, `&` operandlarni 32 bitli ishorali butunga aylantiradi: yuqori bit 1 bo'lsa natija manfiy. Baytlar tartibi to'g'ri (big-endian yig'ilgan). Oddiy Number 2^53 gacha aniq, shuning uchun 32 bitli sonlar uchun BigInt shart emas: `>>> 0` yoki `getUint32` yetarli. Sequence raqami 0 dan 2^32 - 1 gacha ishorasiz."
  - q: "IPv4 header'da flags va fragment offset 16 bitli maydon `0x2064`. Nima aytish mumkin?"
    options:
      - "DF yoqilgan (paketni bo'lish mumkin emas), fragment offset 0x64, ya'ni 100 bayt"
      - "Paket fragment emas: 0x2064 dagi bitlar faqat checksum uchun zaxira qilingan"
      - "MF yoqilgan (yana fragment bor), offset 100 birlik, ya'ni 800 bayt"
      - "MF ham, DF ham yoqilgan, butun 0x2064 qiymati esa baytlardagi offset"
    answer: 2
    explain: "0x2064 = 0010 0000 0110 0100. Yuqori 3 bit flags: 001 (reserved 0, DF 0, MF 1). Quyi 13 bit: 0 0000 0110 0100 = 100. Offset 8 baytli birliklarda, shuning uchun 800 bayt. DF 0x4000 bo'lardi. Shuning uchun faqat 0x2000 maskasi MF'ni, 0x1fff esa offset'ni ajratadi."
  - q: "Treker longitude'ni int32 sifatida yubordi, baytlari `ff fe 0c c8`, birlik 1e-6 daraja. Server uni `readUInt32BE` bilan o'qib 4294839496 / 1e6 = 4294.8 daraja oldi. Qanday tuzatiladi va haqiqiy qiymat nima?"
    options:
      - "Treker xato yuboryapti: uzunlik 360 dan oshmaydi, shuning uchun bunday paketlarni tashlash kerak"
      - "Bayt tartibi teskari: treker little-endian yuborgan, `readUInt32LE` bilan o'qish kerak"
      - "Daraja kasr son bo'lgani uchun to'rt baytni `readFloatBE` bilan IEEE 754 qilib o'qish kerak"
      - "Ishorali butun son: `readInt32BE` -127800, ya'ni -0.1278 daraja beradi"
    answer: 3
    explain: "0xfffe0cc8 ishorasiz o'qilsa 4294839496, ishorali o'qilsa 4294839496 - 2^32 = -127800. Baytlar tartibi to'g'ri (big-endian). Koordinata kasr bo'lsa ham treker uni 1e6 ga ko'paytirilgan butun son qilib yuboradi (fixed-point), float emas: float uchun alohida 4 baytli IEEE 754 format kerak va bu baytlar float emas. Uzunlik g'arbiy yarim sharda manfiy bo'ladi."
task:
  title: "GT1 telemetriya yozuvi: encode va decode"
  prompt: |
    GPS treker 16 baytli binary yozuv yuboradi (format starter'dagi izohda). `decode(bytes)` va `encode(rec)` funksiyalarini yozing.

    - Ko'p baytli maydonlar network byte order (big-endian).
    - Bayt 0: yuqori 4 bit `version`, quyi 4 bit `type`.
    - Bayt 1: bit 7 - `fix`, bit 6 - `ignition`, bit 5 - `batteryLow`, bit 4..0 - `satellites` (0-31).
    - `lat` va `lon` - ishorali int32, birlik 1e-6 daraja (manfiy qiymatlar bor). `speedKmh` - ishorasiz u16, birlik 0.1 km/h.
    - `encode` kasr qiymatlarni yaxlitlab butun songa aylantiradi va `decode`ning teskarisi bo'lishi kerak.

    Testlar qo'lda yozilgan hex yozuvlarni decode qiladi (manfiy koordinatalar ham), `encode` natijasini aniq baytlar bilan va `encode(decode(x))` ni asl baytlar bilan solishtiradi.
  lang: ts
  starter: |
    // GT1 telemetriya yozuvi: 16 bayt, hamma ko'p baytli maydonlar network byte order (big-endian).
    //  0      version (yuqori 4 bit) | type (quyi 4 bit)
    //  1      flags: bit 7 - fix, bit 6 - ignition, bit 5 - batteryLow, bit 4..0 - satellites (0-31)
    //  2-3    deviceId (u16)
    //  4-7    lat (i32, daraja * 1e6)
    //  8-11   lon (i32, daraja * 1e6)
    //  12-13  speed (u16, 0.1 km/h)
    //  14-15  heading (u16, daraja 0-359)
    type Rec = { version: number; type: number; fix: boolean; ignition: boolean; batteryLow: boolean; satellites: number;
      deviceId: number; lat: number; lon: number; speedKmh: number; heading: number };

    function decode(b: Uint8Array): Rec {
      // TODO: version/type va flags - bit maydonlari, lat/lon - ishorali int32 (two's complement).
      const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
      return { version: 0, type: 0, fix: false, ignition: false, batteryLow: false, satellites: 0,
        deviceId: dv.getUint16(2), lat: 0, lon: 0, speedKmh: 0, heading: 0 };
    }

    function encode(r: Rec): Uint8Array {
      // TODO: decode'ning teskarisi. Kasr qiymatlarni Math.round bilan butun songa aylantiring.
      return new Uint8Array(16);
    }

    const sample = net.hex("21 c7 00 11 02 76 2e 2c 04 20 85 24 02 7a 01 0e");
    console.log(decode(sample));
    console.log(net.toHex(encode(decode(sample))));
  solution: |
    // GT1 telemetriya yozuvi: 16 bayt, hamma ko'p baytli maydonlar network byte order (big-endian).
    //  0      version (yuqori 4 bit) | type (quyi 4 bit)
    //  1      flags: bit 7 - fix, bit 6 - ignition, bit 5 - batteryLow, bit 4..0 - satellites (0-31)
    //  2-3    deviceId (u16)
    //  4-7    lat (i32, daraja * 1e6)
    //  8-11   lon (i32, daraja * 1e6)
    //  12-13  speed (u16, 0.1 km/h)
    //  14-15  heading (u16, daraja 0-359)
    type Rec = { version: number; type: number; fix: boolean; ignition: boolean; batteryLow: boolean; satellites: number;
      deviceId: number; lat: number; lon: number; speedKmh: number; heading: number };

    function decode(b: Uint8Array): Rec {
      const dv = new DataView(b.buffer, b.byteOffset, b.byteLength); // getXxx default: big-endian
      const flags = b[1];
      return {
        version: b[0] >> 4,
        type: b[0] & 0x0f,
        fix: (flags & 0x80) !== 0,
        ignition: (flags & 0x40) !== 0,
        batteryLow: (flags & 0x20) !== 0,
        satellites: flags & 0x1f,
        deviceId: dv.getUint16(2),
        lat: dv.getInt32(4) / 1e6, // getInt32: ishorali, manfiy kenglik/uzunlik to'g'ri chiqadi
        lon: dv.getInt32(8) / 1e6,
        speedKmh: dv.getUint16(12) / 10,
        heading: dv.getUint16(14),
      };
    }

    function encode(r: Rec): Uint8Array {
      const out = new Uint8Array(16);
      const dv = new DataView(out.buffer);
      out[0] = ((r.version & 0x0f) << 4) | (r.type & 0x0f);
      out[1] = (r.fix ? 0x80 : 0) | (r.ignition ? 0x40 : 0) | (r.batteryLow ? 0x20 : 0) | (r.satellites & 0x1f);
      dv.setUint16(2, r.deviceId);
      dv.setInt32(4, Math.round(r.lat * 1e6));
      dv.setInt32(8, Math.round(r.lon * 1e6));
      dv.setUint16(12, Math.round(r.speedKmh * 10));
      dv.setUint16(14, r.heading);
      return out;
    }

    const sample = net.hex("21 c7 00 11 02 76 2e 2c 04 20 85 24 02 7a 01 0e");
    console.log(decode(sample));
    console.log(net.toHex(encode(decode(sample))));
  solutionNotes: |
    - Bir baytga sig'adigan maydonlar maskalar bilan ajratiladi: `b >> 4` yuqori nibble, `b & 0x0f` quyi nibble, `flags & 0x80` bitta bit, `flags & 0x1f` quyi 5 bit. Yig'ishda teskarisi: `(version << 4) | type`.
    - `DataView` metodlari default big-endian, ya'ni network byte order: `getUint16(2)` qo'shimcha argumentsiz to'g'ri ishlaydi. Little-endian faqat ikkinchi argument `true` bo'lsa.
    - Koordinata manfiy bo'lishi mumkin: `getInt32` two's complement'ni to'g'ri o'qiydi. `getUint32` ishlatilsa -127800 o'rniga 4294839496 chiqadi.
    - `lat * 1e6` kasr son bilan ko'paytirish: ba'zi qiymatlarda natija butun bo'lmay qoladi (0.1 + 0.2 kabi), shuning uchun `Math.round`. `decode`da 1e6 ga bo'lish esa 41.2995 ni qaytaradi.
    - `encode(decode(x))` baytlarni o'zgartirmasligi round-trip testi: maydon chegaralari yoki ishorada xato bo'lsa darhol ko'rinadi.
  checklist:
    - "version va type bitta baytdan nibble'lar sifatida (`>> 4` va `& 0x0f`) ajratilgan"
    - "Flag bitlari va 5 bitli satellites maskalar bilan o'qiladi va yig'iladi"
    - "Ko'p baytli maydonlar big-endian (`DataView` default) o'qiladi va yoziladi"
    - "lat va lon ishorali int32 sifatida (`getInt32`), manfiy qiymatlar to'g'ri"
    - "encode kasr qiymatlarni yaxlitlaydi va encode(decode(x)) asl baytlarni beradi"
---

## Muammo

Yangi treker modeli GPS nuqtalarini TCP orqali binary formatda yuboradi. Birinchi kuni ma'lumotlar bazasida 63.4 km/h tezlikdagi qurilma 3123.4 km/h bilan, Toshkent kengligi (41.2995 daraja) 741 daraja bilan yozilgan, g'arbiy yarim shardagi bir qurilmaning uzunligi esa 4294.8 daraja chiqqan. Server kodida `buf.readUInt16LE` va `readUInt32LE` yozilgan, hujjatda esa "network byte order" turibdi. Bir xil xatoni boshqa joyda ham ko'rgansiz: `tcpdump -X` chiqishida port raqami `1f90`, lekin ilova uni 36895 deb o'qiydi.

Tarmoq protokollari baytlar bilan ishlaydi: header'dagi har maydon aniq joyda va aniq tartibda turadi. Dump'ni o'qish, Wireshark'siz paketni ochish va o'z binary protokolingni xatosiz parse qilish uchun uch narsani bilish kerak: hex va bayt, ko'p baytli sonlarning byte order'i va bir bayt ichida bit maydonlari. Bu dars shu uchtasini haqiqiy paket ustida o'rgatadi.

## Asosiy g'oya

### Bayt, nibble va hex

Bir **bayt** 8 bitdan iborat va 0 dan 255 gacha qiymat oladi. Binary yozuv uzun, shuning uchun baytlar **hex** (o'n oltilik sanoq tizimi) bilan yoziladi: har hex raqam 4 bitni bildiradi (4 bit **nibble** deyiladi), demak bir bayt aniq ikki hex raqam. `0x` old qo'shimcha "bu hex" degani, qiymatga ta'sir qilmaydi.

| Hex | Binary | O'nlik | Izoh |
|---|---|---|---|
| `0x45` | `0100 0101` | 69 | IPv4 header'ning birinchi bayti: version 4, IHL 5 |
| `0x1f90` | `0001 1111 1001 0000` | 8080 | ikki bayt: `1f` va `90` |
| `0xc000020a` | `1100 0000 ... 0000 1010` | 3221225994 | to'rt bayt: `192.0.2.10` |

Hex dump (`tcpdump -XX`, `xxd`, `od`, Wireshark) baytlarni xotirada yoki simda turgan tartibida chiqaradi: chapdan o'ngga, birinchi uzatilgan bayt birinchi. Ikki bayt guruhlab yozilsa (`1f90`) ular baribir ikki alohida bayt: `1f` keyin `90`.

### Byte order

Bir baytli maydon uchun tartib masalasi yo'q. Lekin 16 yoki 32 bitli son bir necha baytga yoyiladi va ularni qaysi tartibda saqlash kerak degan savol chiqadi. Ikki usul bor. **Big-endian**: eng yuqori (ahamiyatli) bayt birinchi, `0x1f90` uchun `1f 90`. **Little-endian**: eng quyi bayt birinchi, `90 1f`. Protsessorlar turlicha: bu mashinada `lscpu` Little Endian deydi (x86 shunday ishlaydi; man 3 byteorder i386 uchun shuni yozadi). Shuning uchun xotiradagi son `0x1f90` baytlari `90 1f` bo'lib yotadi.

Tarmoq esa bitta qoidaga kelishgan: **network byte order** - big-endian. RFC 791 B ilovasi ("Data Transmission Order") buni shunday aytadi: ko'p baytli maydonning eng ahamiyatli oktetti birinchi uzatiladi, oktet ichida esa chap bit (bit 0 deb belgilangan) eng yuqori bit. Shu sababli har ikki tomon, protsessori qanday bo'lishidan qat'i nazar, simda bir xil baytlarni ko'radi. C'da buning uchun `htons`, `htonl` (host'dan network'ga) va `ntohs`, `ntohl` funksiyalari bor (man 3 byteorder): little-endian mashinada ular baytlarni almashtiradi, big-endian mashinada hech narsa qilmaydi.

Node.js'da buni ilova o'zi qiladi: `buf.readUInt16BE` va `writeUInt16BE` (BE - big-endian, LE - little-endian), `DataView` metodlari esa default big-endian. Hujjatda tartib aytilmasa, `LE` yoki `BE` ni odat bo'yicha tanlash xatoga olib keladi.

Muhim aniqlik: byte order faqat ko'p baytli **sonlarga** tegishli. ASCII matn (`GET /`), bayt massivi va IPv4 manzil (`c0 00 02 0a` - to'rt alohida bayt, "nuqtali" yozuvdagi tartibda) o'girilmaydi. IPv4 manzil to'rt baytli son sifatida o'qilganda ham big-endian: `192.0.2.10` = `0xc000020a`.

### RFC diagrammalarini o'qish

RFC'lardagi header diagrammalari 32 bit (4 bayt) kenglikda chiziladi, ustida bit raqamlari bor. Chap yuqori bit 0, har qator 4 bayt. Birinchi qator, birinchi uchta maydon: `Version` (bit 0-3), `IHL` (bit 4-7), `Type of Service` (bit 8-15), `Total Length` (bit 16-31). Bitlar tartibi uzatish tartibiga mos: birinchi uzatilgan bayt - birinchi qatorning chap 8 biti. Shuning uchun `Version` birinchi baytning **yuqori** nibble'i. RFC 9293 (TCP) diagrammasi ham xuddi shunday: Source Port (16), Destination Port (16), Sequence Number (32), Acknowledgment Number (32), keyin Data Offset (4), Reserved (4), sakkizta bir bitli flag va 16 bitli Window.

## Chuqurroq: bit maydonlari va arifmetika

### Maska va shift

Bir bayt (yoki so'z) ichidagi maydonlarni ajratish uchun uchta amal yetadi:

- **o'qish**: `(v >> shift) & mask`. IPv4'ning birinchi baytida version: `(b >> 4) & 0x0f`, IHL: `b & 0x0f`.
- **tekshirish**: `(v & 0x02) !== 0` - SYN flag'i yoqilganmi.
- **yig'ish**: `(version << 4) | ihl`, bitni yoqish `v | 0x02`, o'chirish `v & ~0x02`.

Bir nechta maydon "birlik" bilan beriladi, ya'ni qiymatni bayt hisobiga o'tkazish uchun ko'paytirish kerak. IHL va TCP data offset - 4 baytli so'zlarda (`IHL = 5` bo'lsa header 20 bayt). IPv4 fragment offset - 8 baytli birliklarda (RFC 791: 13 bit, birlik 8 oktet). Birlikni unutish eng keng tarqalgan xato: `IHL = 5` ni "5 bayt" deb o'qigan parser payload'ni noto'g'ri joydan boshlaydi.

| Maydon | Joyi | Bitlar | Birlik |
|---|---|---|---|
| IPv4 version, IHL | bayt 0 | 4 + 4 | IHL: 4 bayt |
| IPv4 flags, fragment offset | bayt 6-7 | 3 + 13 | offset: 8 bayt |
| IPv4 protocol | bayt 9 | 8 | - |
| TCP data offset, reserved, flag'lar | bayt 12-13 | 4 + 4 + 8 | offset: 4 bayt |
| TCP window | bayt 14-15 | 16 | bayt (scale bilan, 45-dars) |

IPv4 flag'lari 3 bit: reserved (0 bo'lishi kerak), DF (Don't Fragment) va MF (More Fragments). Bu 16 bitli so'zning yuqori 3 biti: DF = `0x4000`, MF = `0x2000`, offset = `& 0x1fff`. TCP flag'lari 8 bit va past bitdan: FIN `0x01`, SYN `0x02`, RST `0x04`, PSH `0x08`, ACK `0x10`, URG `0x20`, ECE `0x40`, CWR `0x80`.

### Ishorali va ishorasiz sonlar

Header maydonlari deyarli har doim ishorasiz (sequence raqami, port, uzunlik). Application protokollarda esa ishorali qiymatlar uchraydi: GPS koordinatalari (g'arbiy uzunlik va janubiy kenglik manfiy), harorat, ofset. Ishorali butun son **two's complement**da saqlanadi: yuqori bit 1 bo'lsa son manfiy, `0xfffe0cc8` ishorasiz 4294839496, ishorali -127800 (ayirma 2^32). Baytlar bir xil, farq faqat o'qish funksiyasida (`readUInt32BE` yoki `readInt32BE`). Kasr sonlarni binary protokollarda odatda **fixed-point** qilib yuboriladi: 41.2995 daraja 1e6 ga ko'paytirilib butun son 41299500 bo'ladi. Bu float'dan ixchamroq, aniq va byte order masalasi float'dan oddiyroq.

### JavaScript tuzoqlari

- **Bitwise amallar ishorali 32 bitli.** `0x82 << 24` manfiy son beradi (yuqori bit - ishora). 32 bitli ishorasiz son uchun natijani `>>> 0` bilan o'tkazing yoki `DataView.getUint32` ishlating. Sequence raqami va IPv4 manzil shunday xatoga eng ko'p tushadi. Qo'shish ham: sequence raqami 2^32 dan oshsa aylanadi, `(a + b) >>> 0` buni to'g'ri qiladi (39 va 43-darslar).
- **64 bit.** Oddiy Number 2^53 gacha aniq, shuning uchun 64 bitli maydon uchun `BigInt` kerak. Laboratoriyada `Reader.u64()` aynan `BigInt` qaytaradi.
- **Typed array platforma tartibida.** `new Uint16Array(buf.buffer)` baytlarni **mashina** tartibida o'qiydi: bu mashinada `1f 90` dan 36895 chiqadi. `DataView` va `Buffer.readUInt16BE` esa tartibni aniq beradi va simdagi baytlar uchun to'g'ri tanlov.
- **Chegaradan chiqish.** Dump'ni o'qiganda avval uzunlikni tekshiring: kutilgan 16 bayt o'rniga 12 kelgan bo'lsa, `DataView.getInt32(12)` xato tashlaydi. Laboratoriyada `Reader` ham shunday qiladi.

## Misol: haqiqiy SYN'ni qo'lda ochish

Quyidagi paket SYN: bir network namespace'dan ikkinchisiga `curl` ulanishining birinchi paketi, `tcpdump -nn -XX` bilan router namespace'ida ushlangan (2-darsdagi topologiya). Avval shu mashinaning byte order'ini ko'ramiz:

```bash
lscpu | grep 'Byte Order'
python3 -c "import sys, socket, struct; print(sys.byteorder, hex(socket.htons(0x1f90)), struct.pack('>H', 8080).hex(), struct.pack('<H', 8080).hex())"
node -e "const u = Uint8Array.of(0x1f, 0x90); console.log(Buffer.from(u).readUInt16BE(0), Buffer.from(u).readUInt16LE(0), new Uint16Array(u.buffer)[0], new DataView(u.buffer).getUint16(0))"
```

```text
Byte Order:                              Little Endian
little 0x901f 1f90 901f
8080 36895 36895 8080
```

Mashina little-endian: `htons(0x1f90)` baytlarni almashtirib `0x901f` qaytardi, big-endian `struct.pack('>H')` esa `1f90` berdi. Node.js'da to'rt usul to'rt javob: `readUInt16BE` va `DataView` 8080, `readUInt16LE` va platforma tartibidagi `Uint16Array` esa 36895. Endi paketning o'zi. Birinchi blokda ko'p baytli maydonlarni ikkala tartibda o'qiymiz:

```net run
// Haqiqiy SYN paketdan (veth, tcpdump -XX): IPv4 header va TCP header boshi.
const pkt = net.hex(`
  0x0000:  e206 d22a 831b 229c f42b 67da 0800 4500  ...*.."..+g...E.
  0x0010:  003c ef8a 4000 4006 5edf c000 020a c633  .<..@.@.^......3
  0x0020:  6414 e8c8 1f90 82d2 5827 0000 0000 a002  d.......X'......
  0x0030:  faf0 7d42 0000 0204 05b4 0402 080a 58ca  ..}B..........X.
  0x0040:  a75a 0000 0000 0103 030a                 .Z........`);

const ipStart = 14, tcpStart = ipStart + 20;
const dv = new DataView(pkt.buffer, pkt.byteOffset, pkt.byteLength);
const fields: [string, number, number][] = [
  ["IPv4 total length", ipStart + 2, 2],
  ["TCP dst port", tcpStart + 2, 2],
  ["TCP seq", tcpStart + 4, 4],
  ["TCP window", tcpStart + 14, 2],
];
net.table(fields.map(([nom, off, len]) => ({
  maydon: nom,
  bayt: net.toHex(pkt.subarray(off, off + len)),
  big_endian: len === 2 ? dv.getUint16(off) : dv.getUint32(off),
  little_endian: len === 2 ? dv.getUint16(off, true) : dv.getUint32(off, true),
})));

// JS tuzoqlari: bitwise amallar 32-bitli ishorali son beradi.
const s = pkt.subarray(tcpStart + 4, tcpStart + 8);
console.log("shift bilan:", (s[0] << 24) | (s[1] << 16) | (s[2] << 8) | s[3]);
console.log(">>> 0 bilan:", ((s[0] << 24) | (s[1] << 16) | (s[2] << 8) | s[3]) >>> 0);
console.log("IP manzil baytlari:", net.toHex(pkt.subarray(ipStart + 12, ipStart + 16)), "=", net.ipv4.format(pkt.subarray(ipStart + 12, ipStart + 16)));
```

```text
 maydon            | bayt        | big_endian | little_endian
-------------------+-------------+------------+---------------
 IPv4 total length | 00 3c       | 60         | 15360
 TCP dst port      | 1f 90       | 8080       | 36895
 TCP seq           | 82 d2 58 27 | 2194823207 | 660132482
 TCP window        | fa f0       | 64240      | 61690
shift bilan: -2100144089
>>> 0 bilan: 2194823207
IP manzil baytlari: c0 00 02 0a = 192.0.2.10
```

Big-endian ustuni to'g'ri: total length 60 (header 20 + TCP 40), port 8080, window 64240 (SYN'da window scale qo'llanilmaydi, 45-dars). Little-endian ustuni baytlarni almashtirib ma'nosiz sonlar beradi: 15360, 36895. Sequence raqami 2194823207: ishorali bitwise yig'ish uni manfiy `-2100144089` ga aylantirdi, `>>> 0` esa to'g'rilab berdi. IP manzil esa to'rt alohida bayt: hech narsa o'girilmaydi.

Endi bit maydonlari. Xuddi shu paketdan IPv4 birinchi bayti, flags va fragment offset so'zi va TCP data offset va flag so'zini ajratamiz va `net.ipv4.decode`, `net.tcp.decode` natijasi bilan solishtiramiz:

```net run
const pkt = net.hex(`
  0x0000:  e206 d22a 831b 229c f42b 67da 0800 4500  ...*.."..+g...E.
  0x0010:  003c ef8a 4000 4006 5edf c000 020a c633  .<..@.@.^......3
  0x0020:  6414 e8c8 1f90 82d2 5827 0000 0000 a002  d.......X'......
  0x0030:  faf0 7d42 0000 0204 05b4 0402 080a 58ca  ..}B..........X.
  0x0040:  a75a 0000 0000 0103 030a                 .Z........`);
const bits = (v: number, shift: number, width: number) => (v >> shift) & ((1 << width) - 1);
const ip = pkt.subarray(14), tcp = pkt.subarray(34);
const w = (b: Uint8Array, o: number) => (b[o] << 8) | b[o + 1];

const b0 = ip[0], ff = w(ip, 6), off12 = w(tcp, 12);
net.table([
  { bayt: "IP[0]", hex: "0x" + b0.toString(16), maydon: "version", qiymat: bits(b0, 4, 4), izoh: "yuqori 4 bit" },
  { bayt: "IP[0]", hex: "0x" + b0.toString(16), maydon: "IHL", qiymat: bits(b0, 0, 4), izoh: `4 baytli so'z: header ${bits(b0, 0, 4) * 4} bayt` },
  { bayt: "IP[6..7]", hex: "0x" + ff.toString(16), maydon: "flags (reserved, DF, MF)", qiymat: bits(ff, 13, 3).toString(2).padStart(3, "0"), izoh: "yuqori 3 bit" },
  { bayt: "IP[6..7]", hex: "0x" + ff.toString(16), maydon: "fragment offset", qiymat: bits(ff, 0, 13), izoh: `8 baytli birlik: ${bits(ff, 0, 13) * 8} bayt` },
  { bayt: "TCP[12..13]", hex: "0x" + off12.toString(16), maydon: "data offset", qiymat: bits(off12, 12, 4), izoh: `4 baytli so'z: header ${bits(off12, 12, 4) * 4} bayt` },
  { bayt: "TCP[12..13]", hex: "0x" + off12.toString(16), maydon: "flag bitlari", qiymat: bits(off12, 0, 8).toString(2).padStart(8, "0"), izoh: "CWR ECE URG ACK PSH RST SYN FIN" },
]);

const flagNames = ["FIN", "SYN", "RST", "PSH", "ACK", "URG", "ECE", "CWR"];
console.log("yoqilgan flag'lar:", flagNames.filter((_, i) => off12 & (1 << i)).join(" "));
const d = net.ipv4.decode(ip), t = net.tcp.decode(d.payload, d);
console.log("net.ipv4/net.tcp:", `IHL=${d.ihl}, DF=${d.flags.df}, offset=${d.fragOffset}, data offset=${t.dataOffset}, flags=${t.flagString}`);
```

```text
 bayt        | hex    | maydon                   | qiymat   | izoh
-------------+--------+--------------------------+----------+---------------------------------
 IP[0]       | 0x45   | version                  | 4        | yuqori 4 bit
 IP[0]       | 0x45   | IHL                      | 5        | 4 baytli so'z: header 20 bayt
 IP[6..7]    | 0x4000 | flags (reserved, DF, MF) | 010      | yuqori 3 bit
 IP[6..7]    | 0x4000 | fragment offset          | 0        | 8 baytli birlik: 0 bayt
 TCP[12..13] | 0xa002 | data offset              | 10       | 4 baytli so'z: header 40 bayt
 TCP[12..13] | 0xa002 | flag bitlari             | 00000010 | CWR ECE URG ACK PSH RST SYN FIN
yoqilgan flag'lar: SYN
net.ipv4/net.tcp: IHL=5, DF=true, offset=0, data offset=10, flags=S
```

`0x4500` birinchi so'zdan: `0x45` version 4 va IHL 5. `0x4000` so'zda faqat DF yoqilgan (flags `010`), fragment offset 0: paket fragment emas va fragmentatsiya taqiqlangan (20-dars). TCP'da `0xa002`: yuqori nibble 10 (header 40 bayt, ya'ni 20 bayt options: MSS, SACK, timestamp, window scale), quyi bayt `0x02` faqat SYN. Qo'lda ajratilgan natijalar `net.ipv4.decode` va `net.tcp.decode` bilan mos kelmoqda.

### Mashq: GT1 telemetriya yozuvi

GPS treker 16 baytli yozuv yuboradi. Format izohda: bir baytda ikki nibble, bir baytda uch bitli flag va besh bitli son, big-endian `u16`, ishorali `i32` koordinatalar. `decode` va `encode` funksiyalarini yozing.

```net run
// GT1 telemetriya yozuvi: 16 bayt, hamma ko'p baytli maydonlar network byte order (big-endian).
//  0      version (yuqori 4 bit) | type (quyi 4 bit)
//  1      flags: bit 7 - fix, bit 6 - ignition, bit 5 - batteryLow, bit 4..0 - satellites (0-31)
//  2-3    deviceId (u16)
//  4-7    lat (i32, daraja * 1e6)
//  8-11   lon (i32, daraja * 1e6)
//  12-13  speed (u16, 0.1 km/h)
//  14-15  heading (u16, daraja 0-359)
type Rec = { version: number; type: number; fix: boolean; ignition: boolean; batteryLow: boolean; satellites: number;
  deviceId: number; lat: number; lon: number; speedKmh: number; heading: number };

function decode(b: Uint8Array): Rec {
  // TODO: version/type va flags - bit maydonlari, lat/lon - ishorali int32 (two's complement).
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  return { version: 0, type: 0, fix: false, ignition: false, batteryLow: false, satellites: 0,
    deviceId: dv.getUint16(2), lat: 0, lon: 0, speedKmh: 0, heading: 0 };
}

function encode(r: Rec): Uint8Array {
  // TODO: decode'ning teskarisi. Kasr qiymatlarni Math.round bilan butun songa aylantiring.
  return new Uint8Array(16);
}

const sample = net.hex("21 c7 00 11 02 76 2e 2c 04 20 85 24 02 7a 01 0e");
console.log(decode(sample));
console.log(net.toHex(encode(decode(sample))));
```

```net test
check("version, type va flag bitlari", () => {
  const r = decode(net.hex("21 c7 00 11 02 76 2e 2c 04 20 85 24 02 7a 01 0e"));
  return r.version === 2 && r.type === 1 && r.fix && r.ignition && !r.batteryLow && r.satellites === 7;
});
check("deviceId, tezlik va yo'nalish big-endian", () => {
  const r = decode(net.hex("21 c7 00 11 02 76 2e 2c 04 20 85 24 02 7a 01 0e"));
  return r.deviceId === 17 && r.speedKmh === 63.4 && r.heading === 270;
});
check("musbat lat/lon", () => {
  const r = decode(net.hex("21 c7 00 11 02 76 2e 2c 04 20 85 24 02 7a 01 0e"));
  return r.lat === 41.2995 && r.lon === 69.2401;
});
check("manfiy lat/lon (two's complement)", () => {
  const r = decode(net.hex("22 25 12 34 fd fb 33 ec 09 03 45 4a 00 00 00 b4"));
  return r.type === 2 && !r.fix && !r.ignition && r.batteryLow && r.satellites === 5 && r.deviceId === 0x1234 && r.lat === -33.86882 && r.lon === 151.20929 && r.heading === 180;
});
check("encode qo'lda yozilgan baytlarni beradi", () => {
  const b = encode({ version: 2, type: 2, fix: false, ignition: true, batteryLow: true, satellites: 31, deviceId: 65535, lat: 51.5074, lon: -0.1278, speedKmh: 0, heading: 359 });
  return net.toHex(b) === "22 7f ff ff 03 11 f0 c8 ff fe 0c c8 00 00 01 67";
});
check("encode(decode(x)) baytlarni o'zgartirmaydi", () => {
  const src = net.hex("12 9f 80 01 fd fb 33 ec ff fe 0c c8 03 e8 00 5a");
  return net.toHex(encode(decode(src))) === net.toHex(src);
});
```

Starter faqat `deviceId`ni to'g'ri o'qiydi, qolgan hamma maydon nol: testlar yiqiladi. Boshlash uchun avval `decode`ning ikki bayt maydonlarini yozing, so'ng `0x80`, `0x40`, `0x20` va `0x1f` maskalarini, oxirida `getInt32` bilan koordinatalarni.

## Qachon qo'llamaslik kerak

- **Binary format har doim yaxshi emas.** O'zingiz yozayotgan ichki servislar uchun JSON yoki protobuf kabi tayyor format odatda yetarli: byte order, versiya o'zgarishi va debugging'ni ular hal qiladi. Qo'lda binary parse faqat protokol sizga berilgan (treker, sanoat qurilmasi, tarmoq protokoli) yoki hajm va tezlik haqiqatan kritik bo'lganda kerak.
- **"Network byte order" hamma joyda degan tasavvur.** Network byte order IP, TCP, UDP va ko'p standart protokollar header'lari uchun qoida. Lekin ilova payload'ining tartibini ilova protokoli o'zi belgilaydi: ba'zi qurilmalar little-endian yuboradi. Hujjatni o'qing, qiymatni namuna bilan tekshiring (ma'lum port, ma'lum koordinata).
- **Struct'ni to'g'ridan-to'g'ri simga yozish.** C'da `struct`ni bayt-baytiga yuborish byte order, alignment padding va bit maydonlari tartibi (kompilyatorga bog'liq) tufayli portativ emas. Maydonlarni maska va shift bilan qo'lda yig'ing.
- **Float'ni bayt sifatida yuborish.** Float ham byte order'ga bog'liq va ikki tomon IEEE 754 formatida kelishishi kerak. Koordinata, pul yoki tezlik uchun ko'pincha fixed-point butun son yaxshiroq: aniq va tekshirishga oson.
- **Uzunlikni tekshirmasdan o'qish.** Tashqaridan kelgan baytlarni uzunligini tekshirmasdan parse qilish crash yoki noto'g'ri qiymatga olib keladi. Birinchi navbatda uzunlik maydonlarini (IHL, data offset, o'z uzunlik prefiksi) mavjud baytlarga solishtiring.

## Production'da

- **Dump'ni qanday o'qish.** `tcpdump -nn -XX -i <if> 'tcp port 8080'` baytlarni Ethernet header'dan boshlab beradi (`-xx` ham, ASCII ustunsiz). `tshark -r fayl.pcap -x`, `od -An -tx1 fayl` va Wireshark'da "Copy as Hex" ham ishlaydi. Offset'dan boshlang: Ethernet 14 bayt, so'ng IPv4 (IHL * 4), so'ng TCP (data offset * 4). Dump'ni laboratoriyaga `net.hex` bilan qo'yib `net.dissect` bilan solishtirish mumkin.
- **Byte order xatosini tanish.** Son "yaxshi ko'rinadigan" sonning baytlari almashtirilgan ko'rinishi bo'lsa shubhalaning: 8080 o'rniga 36895, 443 (`0x01bb`) o'rniga 47873 (`0xbb01`), uzunlik 60 o'rniga 15360. Qiymatni hex'ga o'giring va baytlarini almashtirib ko'ring.
- **Test fixture'lar.** Binary parser uchun qo'lda yozilgan hex yozuvlar (qurilma hujjatidagi misol yoki haqiqiy ushlangan paket) bilan unit test yozing: musbat va manfiy qiymat, chegaraviy maydonlar, qisqa kirish. `encode(decode(x))` round-trip testi xatolarning katta qismini ushlaydi.
- **Monitoring.** Parser qisqa yoki noto'g'ri baytli yozuvni qabul qilganda tashlab yubormang: hisoblagich (`malformed_records_total`) va birinchi baytlarning hex nusxasini loglang. Qurilma versiyasi o'zgarganda (version nibble'i) birinchi belgi shu bo'ladi.

## Xulosa

- Bayt 8 bit, hex'ning ikki raqami; nibble 4 bit. Hex dump baytlarni simdagi tartibda beradi.
- Ko'p baytli sonlar uchun tartib muhim: tarmoq big-endian (eng yuqori bayt birinchi, RFC 791 B ilovasi), ko'p protsessor little-endian. Faqat sonlar o'giriladi, matn va IP manzil baytlari emas.
- RFC diagrammalari 32 bitli qatorlarda chiziladi, bit 0 - eng yuqori bit. IPv4'da version birinchi baytning yuqori nibble'i, TCP flag'lari 13-baytning quyi sakkiz biti.
- Bit maydonlari maska va shift bilan ajratiladi (`(v >> shift) & mask`), birliklarni (IHL va data offset uchun 4 bayt, fragment offset uchun 8 bayt) unutmang.
- JavaScript'da bitwise amallar ishorali 32 bitli beradi (`>>> 0` yoki `getUint32`), typed array platforma tartibida o'qiydi, tartibni aniq beradigan `DataView` va `Buffer.read...BE` ishlating.
- Ishorali qiymatlar two's complement: `getInt32` va `getUint32` bir xil baytlardan boshqa son beradi. Qo'lda parserni hex fixture'lar va round-trip test bilan tekshiring.
