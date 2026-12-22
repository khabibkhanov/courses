---
n: 6
slug: tcpdump
title: "Paket ushlash: tcpdump, Wireshark va pcap formati"
summary: "Paketni qayerda va qanday ushlash: libpcap, tcpdump va Wireshark/tshark munosabati, capture filter (pcap-filter) va snaplen, privilege va drop statistikasi. pcap fayl formati bayt-bayt: global header (magic, versiya, snaplen, linktype), har paketdan oldingi 16 baytlik record header (vaqt, caplen, len), bayt tartibi va nanosekund variantlari, pcapng bilan farq. Laboratoriyada shu muhitda tcpdump -w bilan yozilgan haqiqiy fayl hex ko'rinishida o'qiladi, snaplen kesgan paket tahlil qilinadi va o'quvchi o'zining pcap parserini yozadi."
duration: 45
sources:
  - id: tcpdump-man
    note: "Opsiyalar: -i (any), -n, -s (snaplen, default 262144), -w, -r, -c, -U, -Z, -X/-XX, -e, -tt, -G/-C/-W (fayl aylantirish); oxirgi statistika (captured, received by filter, dropped by kernel); jonli ushlash uchun maxsus huquq kerakligi"
  - id: pcap-filter
    note: "Primitivlar (host, net, port, portrange, tcp/udp/icmp, src/dst), mantiqiy operatorlar va qavslar, proto[expr:size] va tcp[tcpflags], less/greater"
  - id: pcap-format
    note: "Global header (magic 0xa1b2c3d4 va nanosekund 0xa1b23c4d, versiya 2.4, snaplen, linktype maydoni), 16 baytlik record header (ts_sec, ts_usec/nsec, incl_len, orig_len), yozuvchi mashinaning bayt tartibi"
  - id: wireshark-guide
    note: "Wireshark va tshark: ushlangan faylni qatlamlarga ajratib ko'rsatish (dissector) va capture filter bilan display filter farqi bo'yicha umumiy tanishuv"
quiz:
  - q: "Ushlash paytida `tcpdump -i v6a -s 34 -w x.pcap 'udp port 9000'` ishga tushirildi, ikki UDP paket o'tdi. Natija: 'packets received by filter' 2, 'packets captured' 0, fayl 24 bayt. Nima qilish kerak?"
    options:
      - "Interfeys noto'g'ri tanlangan: paketlar boshqa interfeysdan o'tgan, shuning uchun `-i any` kerak"
      - "UDP paketlari pcap formatida saqlanmaydi: ularni yozish uchun pcapng formatiga o'tish kerak"
      - "Faylga yozishda `-U` majburiy, aks holda ushlangan paketlar buferda qolib, hisobga kirmaydi"
      - "Snaplen'ni kamida 42 qilib qayta ushlash kerak: filtr portni o'qishi uchun UDP header'i ham sig'sin"
    answer: 3
    explain: "Bu muhitda -s 34 bilan filtr mos paketni ushlamadi (0 captured), -s 42 bilan ikkala paket yozildi. Snaplen'ni filtr o'qiydigan header'larni qamrab oladigan qilib tanlang. Interfeys to'g'ri edi (filtr 2 paket ko'rgan), UDP pcap'da saqlanadi, -U esa faqat chiqishni bufer qilmaslik uchun."
  - q: "pcap faylining birinchi to'rt bayti `d4 c3 b2 a1`. Bu nimani anglatadi?"
    options:
      - "Fayl pcapng formatida: pcapng aynan shu to'rt bayt bilan boshlanadi"
      - "Fayl big-endian mashinada nanosekund aniqlikda yozilgan, shuning uchun magic baytlari teskari"
      - "Fayl little-endian mashinada, mikrosekund aniqlikdagi vaqt bilan yozilgan (magic 0xa1b2c3d4)"
      - "Fayl buzilgan: to'g'ri pcap magic'i har qanday mashinada a1 b2 c3 d4 tartibida yozilishi shart"
    answer: 2
    explain: "Magic yozuvchi mashinaning bayt tartibida yoziladi: little-endian yozuvchida 0xa1b2c3d4 baytlari d4 c3 b2 a1 bo'ladi, o'quvchi shu bilan qolgan maydonlarni qaysi tartibda o'qishni biladi. Nanosekund variantida magic 0xa1b23c4d. pcapng boshqa format (u 0a 0d 0d 0a bilan boshlanadi), shuning uchun faylni pcapng yoki buzilgan deyish noto'g'ri."
  - q: "Faylda paketning `incl_len` 42, `orig_len` 71. IPv4 header'idagi Total Length 57. Qaysi xulosa to'g'ri?"
    options:
      - "Paket tarmoqda 42 bayt edi, qolgan 29 bayt esa liniyadagi shovqin"
      - "Fayl buzilgan: pcap formatida incl_len va orig_len har bir paket uchun teng bo'lishi shart"
      - "Paket tarmoqda 71 bayt edi, snaplen 42 bo'lgani uchun faylga UDP payload yozilmagan"
      - "Total Length 57 xato: paketning haqiqiy uzunligi incl_len'dagi 42 bayt"
    answer: 2
    explain: "orig_len paketning tarmoqdagi uzunligi, incl_len faylga yozilgani. 14 + 57 = 71 mos keladi, 42 baytga esa faqat Ethernet (14), IPv4 (20) va UDP (8) header'lari sig'adi, payload yo'q. Ikki uzunlik snaplen paketdan kichik bo'lsa farq qiladi, bu normal."
  - q: "Ishlab turgan production serverda siz `tcpdump -i eth0 -w all.pcap` ni filtrsiz, snaplen'ni default holda ishga tushirdingiz va bir soatga qoldirdingiz. Asosiy xavflar qaysilar?"
    options:
      - "Disk to'lishi, paketlarning tushib qolishi va fayldagi parol-tokenlar oshkor bo'lishi"
      - "Yagona jiddiy xavf disk to'lishi: tcpdump paket yo'qotmaydi va faylda maxfiy ma'lumot qolmaydi"
      - "Tarmoq kartasi o'chadi: promiscuous rejimda u uzoq ishlay olmaydi"
      - "Trafik sezilarli sekinlashadi, chunki tcpdump har bir paketni ushlab, keyin qayta yuboradi"
    answer: 0
    explain: "tcpdump paketlarni nusxa qilib oladi, trafikni o'zgartirmaydi va qayta yubormaydi. Lekin yozish tezligi trafikka bog'liq: disk to'ladi, buferdan sekin o'qilsa kernel tashlaydi. Filtr, snaplen, -G/-C/-W bilan aylantirish va faylni himoyalash kerak. Faqat disk to'lishini aytish maxfiylik va drop xavfini tashlab ketadi."
  - q: "Wireshark/tshark'da `tcp.port == 8080` va tcpdump'da `tcp port 8080` bir xil ko'rinadi. Qaysi gap farqni to'g'ri aytadi?"
    options:
      - "Ikkalasining sintaksisi bir xil va ikkalasi ham paketlar ushlanayotgan vaqtda qo'llanadi"
      - "tcpdump'niki ushlash paytida tanlaydi, display filter esa ushlangandan keyin saralaydi"
      - "Wireshark capture filter'ni umuman qo'llamaydi, u ushlangan hamma paketni faylga yozadi"
      - "Display filter ham kernel ichida BPF sifatida ishlaydi, shuning uchun capture filter'dan tezroq"
    answer: 1
    explain: "Capture filter (pcap-filter, BPF) ushlash vaqtida ishlaydi va nima faylga tushishini belgilaydi. Display filter faylda mavjud paketlarni ko'rsatadi, ularni ushlashdan oldin kesmaydi. Wireshark capture filter'ni ham qo'llab-quvvatlaydi (tshark -f), shuning uchun Wireshark'da capture filter yo'q degan fikr noto'g'ri."
  - q: "Ushlangan faylda SYN paketni ko'rsatish uchun to'g'ri tcpdump ifodasi qaysi?"
    options:
      - "tcp[tcpflags] & tcp-syn != 0"
      - "tcp syn and not tcp ack"
      - "tcp.flags.syn == 1 && tcp"
      - "tcp[flags] == 'SYN' != 0"
    answer: 0
    explain: "pcap-filter TCP bayroqlariga tcp[tcpflags] orqali murojaat qilishga va tcp-syn kabi nomlarga ruxsat beradi. Natijada SYN va SYN-ACK paketlar chiqadi (ikkalasida ham SYN biti bor). Boshqa ifodalar pcap-filter sintaksisida mavjud emas."
task:
  title: "pcap faylini bayt-bayt o'qish"
  prompt: |
    `readPcap(bytes)` funksiyasini yozing. U pcap faylining global header'ini va barcha paket yozuvlarini o'qib, quyidagi obyektni qaytaradi:

    - `littleEndian` - fayl little-endian mashinada yozilganmi; `nano` - vaqt nanosekundda mi; `snaplen`; `linktype` (link-layer header type maydonining pastki 16 biti).
    - `packets` - har yozuv uchun `time` (sekund, kasr bilan), `caplen` (`incl_len`), `len` (`orig_len`) va `truncated` (`caplen < len`).

    Bayt tartibi va aniqlik faqat birinchi 4 baytdagi magic bo'yicha aniqlanadi: `a1b2c3d4` va `a1b23c4d` (o'qilgan tartibda) mos ravishda mikrosekund va nanosekund, ularning teskari baytli ko'rinishlari (`d4c3b2a1`, `4d3cb2a1`) little-endian faylni bildiradi. Boshqa magic bo'lsa xato tashlang. Oxiri uzilgan (to'liq bo'lmagan) yozuvni e'tiborsiz qoldiring.

    Testlar haqiqiy tcpdump fayli va turli bayt tartibi, aniqlik va snaplen bilan yig'ilgan fayllarni tekshiradi.
  lang: ts
  starter: |
    type Packet = { time: number; caplen: number; len: number; truncated: boolean };
    type PcapInfo = { littleEndian: boolean; nano: boolean; snaplen: number; linktype: number; packets: Packet[] };

    // tcpdump -w bilan yozilgan haqiqiy fayl (2 paket, UDP).
    const sample = net.hex(`
    0x0000:  d4c3 b2a1 0200 0400 0000 0000 0000 0000
    0x0010:  0000 0400 0100 0000 a762 216b a217 0900
    0x0020:  2f00 0000 2f00 0000 561d 02b9 5c8d 526e
    0x0030:  5c90 9702 0800 4500 0021 7660 4000 4011
    0x0040:  404d c000 020a c000 0214 af0f 2328 000d
    0x0050:  5cac 7361 6c6f 6da7 6221 6bab 1a09 002f
    0x0060:  0000 002f 0000 0052 6e5c 9097 0256 1d02
    0x0070:  b95c 8d08 0045 0000 217d 8d40 0040 1139
    0x0080:  20c0 0002 14c0 0002 0a23 28af 0f00 0dbc
    0x0090:  ec53 414c 4f4d`);

    function readPcap(b: Uint8Array): PcapInfo {
      const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
      // TODO: magic (birinchi 4 bayt) bo'yicha bayt tartibi va vaqt aniqligini aniqlang.
      // Hozir faqat little-endian va mikrosekund faraz qilinadi.
      const le = true;
      const nano = false;
      const snaplen = dv.getUint32(16, le);
      const linktype = dv.getUint32(20, le) & 0xffff;
      const packets: Packet[] = [];
      for (let o = 24; o + 16 <= b.length; ) {
        const sec = dv.getUint32(o, le), frac = dv.getUint32(o + 4, le);
        const caplen = dv.getUint32(o + 8, le), len = dv.getUint32(o + 12, le);
        packets.push({ time: sec + frac / (nano ? 1e9 : 1e6), caplen, len, truncated: caplen < len });
        o += 16 + caplen;
      }
      return { littleEndian: le, nano, snaplen, linktype, packets };
    }

    const info = readPcap(sample);
    console.log(info.littleEndian, info.nano, info.packets.length, info.packets[0].caplen);
  solution: |
    type Packet = { time: number; caplen: number; len: number; truncated: boolean };
    type PcapInfo = { littleEndian: boolean; nano: boolean; snaplen: number; linktype: number; packets: Packet[] };

    // tcpdump -w bilan yozilgan haqiqiy fayl (2 paket, UDP).
    const sample = net.hex(`
    0x0000:  d4c3 b2a1 0200 0400 0000 0000 0000 0000
    0x0010:  0000 0400 0100 0000 a762 216b a217 0900
    0x0020:  2f00 0000 2f00 0000 561d 02b9 5c8d 526e
    0x0030:  5c90 9702 0800 4500 0021 7660 4000 4011
    0x0040:  404d c000 020a c000 0214 af0f 2328 000d
    0x0050:  5cac 7361 6c6f 6da7 6221 6bab 1a09 002f
    0x0060:  0000 002f 0000 0052 6e5c 9097 0256 1d02
    0x0070:  b95c 8d08 0045 0000 217d 8d40 0040 1139
    0x0080:  20c0 0002 14c0 0002 0a23 28af 0f00 0dbc
    0x0090:  ec53 414c 4f4d`);

    function readPcap(b: Uint8Array): PcapInfo {
      const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
      // Magic'ni big-endian o'qiymiz: fayl yozuvchisi bilan bir xil tartibda o'qilsa 0xa1b2c3d4 (mikrosekund) yoki 0xa1b23c4d (nanosekund).
      const magic = dv.getUint32(0, false);
      const le = magic === 0xd4c3b2a1 || magic === 0x4d3cb2a1;
      const nano = magic === 0xa1b23c4d || magic === 0x4d3cb2a1;
      if (!le && magic !== 0xa1b2c3d4 && magic !== 0xa1b23c4d) throw new Error("pcap emas: magic 0x" + magic.toString(16));
      const snaplen = dv.getUint32(16, le);
      const linktype = dv.getUint32(20, le) & 0xffff;
      const packets: Packet[] = [];
      for (let o = 24; o + 16 <= b.length; ) {
        const sec = dv.getUint32(o, le), frac = dv.getUint32(o + 4, le);
        const caplen = dv.getUint32(o + 8, le), len = dv.getUint32(o + 12, le);
        if (o + 16 + caplen > b.length) break; // fayl o'rtasida uzilgan oxirgi yozuv
        packets.push({ time: sec + frac / (nano ? 1e9 : 1e6), caplen, len, truncated: caplen < len });
        o += 16 + caplen;
      }
      return { littleEndian: le, nano, snaplen, linktype, packets };
    }

    const info = readPcap(sample);
    console.log(info.littleEndian, info.nano, info.packets.length, info.packets[0].caplen);
  solutionNotes: |
    - Magic'ni har doim big-endian o'qing: u yozuvchi mashinaning tartibida saqlangani uchun, `d4c3b2a1` ko'rinishi yozuvchi little-endian ekanini bildiradi. Keyingi maydonlar (versiya, snaplen, linktype, record header) shu tartibda o'qiladi.
    - Nanosekund magic'i (`a1b23c4d`) faqat record header'dagi ikkinchi maydon ma'nosini o'zgartiradi: `1e6` o'rniga `1e9` ga bo'linadi. Global header o'lchami o'zgarmaydi (24 bayt).
    - Yozuvlar orasida ko'rsatkich yo'q: har yozuv `16 + incl_len` bayt, keyingisi shundan keyin boshlanadi. `incl_len` `orig_len` dan kichik bo'lishi mumkin (snaplen).
    - `linktype` maydonining yuqori 16 biti qo'shimcha ma'lumot (FCS uzunligi va zahira bitlari) uchun ajratilgan, link turi pastki 16 bitda.
    - Tcpdump o'chirilganda yoki disk to'lganda fayl oxiri uzilishi mumkin: oxirgi yozuv to'liq bo'lmasa, uni tashlab, qolganlarini o'qish xavfsizroq.
  checklist:
    - "Magic big-endian o'qiladi va to'rt variantdan biriga moslanadi, boshqasi xato beradi"
    - "Barcha keyingi maydonlar aniqlangan bayt tartibida o'qiladi (`DataView` ikkinchi argumenti)"
    - "Vaqt mikrosekundda `1e6`, nanosekundda `1e9` ga bo'linadi"
    - "Har yozuv `16 + caplen` bayt siljiydi; `truncated` caplen va len taqqoslanadi"
    - "To'liq bo'lmagan oxirgi yozuv chiqarib yuboriladi"
---

## Muammo

Mobil ilovangiz GPS nuqtalarni API'ga yuboradi. Kechqurun ba'zi so'rovlar `ECONNRESET` bilan tugaydi. Server log'ida xato yo'q, balanser metrikalari toza, mijoz "ulanish uzildi" deydi. Ilova darajasidagi hamma ko'rinadigan narsa tugadi va savol "simda aslida nima bo'ldi?" ga aylandi: kim birinchi bo'lib `RST` yubordi, `FIN` keldimi, javob umuman yo'lga chiqdimi, `SYN` ga javob kechikdimi.

Bunga javobni faqat paketning o'zi beradi. Lekin paket ushlashda o'z tuzoqlari bor: tcpdump'ni filtrsiz ishga tushirsangiz disk to'ladi, snaplen noto'g'ri bo'lsa kerakli baytlar kesilib qoladi, fayl formatini bilmasangiz o'zingiz yozgan skript uni o'qiy olmaydi, qaysi interfeysda ushlashni noto'g'ri tanlasangiz kerakli paket umuman ko'rinmaydi. Bu darsda paket ushlash zanjirini boshidan oxirigacha ko'ramiz: kim ushlaydi, nima yoziladi, fayl ichida qaysi baytlar bor.

## Asosiy g'oya

### Kim ushlaydi: libpcap, tcpdump, Wireshark

Linux'da tarmoq interfeysidan o'tayotgan paketlarning nusxasini kernel dastur uchun ochib beradi. Bu nusxani o'qish uchun dasturlar **libpcap** kutubxonasidan foydalanadi: u interfeysni ochadi, filtrni kernelga yuklaydi va paketlarni dasturga uzatadi. **tcpdump** libpcap ustidagi konsol dasturi: paketni qisqa matn satriga aylantiradi yoki faylga yozadi. **Wireshark** (va uning konsol varianti **tshark**) shu faylni o'qiydi va har protokol uchun tafsilotli daraxt ko'rsatadi. Ular bir-biri bilan **pcap fayl formati** orqali gaplashadi: tcpdump yozgan faylni Wireshark ochadi, tshark yozganini tcpdump o'qiy oladi (tshark odatda yangiroq pcapng formatida yozadi, tcpdump ikkalasini ham o'qiydi).

Muhim: bu ushlash ilova ko'rgan ma'lumot emas, interfeys ko'rgan frame. TLS ichidagi HTTP shifrlangan holda ko'rinadi (84-91-darslar), paket tarmoqqa chiqmasdan oldin kernel ichida tashlansa (firewall, to'lgan buferlar) tcpdump uni umuman ko'rmasligi mumkin. Qaysi nuqtada ushlayotganingiz natijani belgilaydi.

### Ikki xil filtr

Filtr ikki joyda bo'lishi mumkin. **Capture filter** (pcap-filter sintaksisi, `tcp port 8080`) ushlash paytida ishlaydi va faylga nima tushishini belgilaydi: nomos paketlar yozilmaydi. **Display filter** (Wireshark'ning `tcp.port == 8080`) esa allaqachon ushlangan paketlardan ko'rsatiladiganini tanlaydi. Capture filter oldindan, display filter keyin: ular boshqa sintaksis va boshqa vazifaga ega. Production'da capture filter shart, chunki u disk va drop xavfini kamaytiradi. Ikkinchisi tahlil uchun.

Asosiy capture filter primitivlari:

| Ifoda | Ma'nosi |
|---|---|
| `host 192.0.2.20` | manba yoki manzil shu IP |
| `src host ...`, `dst host ...` | yo'nalish bilan |
| `net 192.0.2.0/24` | CIDR bo'yicha tarmoq |
| `tcp port 8080`, `udp port 53` | protokol va port |
| `portrange 6000-6008` | port oralig'i |
| `tcp[tcpflags] & tcp-syn != 0` | TCP bayroqlari (baytga kirish: `proto[offset:size]`) |
| `less 100`, `greater 1000` | paket uzunligi bo'yicha |
| `not`, `and`, `or`, qavs | kombinatsiya; qavs va `$` uchun ifodani bitta tirnoqqa oling |

### tcpdump opsiyalari

| Opsiya | Vazifasi |
|---|---|
| `-i <if>`, `-i any` | interfeys; `any` barcha interfeyslarni ushlaydi (promiscuous rejimsiz) |
| `-n`, `-nn` | manzil va port nomlarini aylantirmaydi (reverse DNS so'rovlari ham yo'q) |
| `-s <n>` | snaplen: har paketdan nechta bayt saqlash (default 262144, 0 ham shuni bildiradi) |
| `-w fayl`, `-r fayl` | faylga yozish, fayldan o'qish |
| `-c <n>` | n paketdan keyin to'xtash |
| `-U` | har paketni darhol chiqarish (bufer to'lishini kutmasdan) |
| `-e`, `-XX`, `-tt` | MAC manzillarni, hex'ni (Ethernet header bilan), epoch vaqtni ko'rsatish |
| `-Z <user>` | root bo'lsa, ushlash ochilgandan keyin shu foydalanuvchiga tushish |
| `-G`, `-C`, `-W` | `-w` faylni vaqt yoki hajm bo'yicha aylantirish va sonini cheklash |

Ushlash `Ctrl-C` bilan tugaganda tcpdump uch hisoblagich chop etadi: `packets captured` (qayta ishlangan), `packets received by filter` (OS'ga qarab filtrdan o'tgan yoki hammasi) va `packets dropped by kernel` (buferda joy bo'lmagani uchun yo'qolganlar). Oxirgisi noldan katta bo'lsa, ushlash to'liq emas: faylda ko'rinmagan paket tarmoqda yo'qolgan bo'lmasligi mumkin, uni tcpdump o'zi tashlagan.

## Chuqurroq: pcap fayl formati

Fayl ikki qismdan iborat: 24 baytlik global header va undan keyin ketma-ket paket yozuvlari. Har yozuv 16 baytlik record header va paket baytlaridan iborat. Hamma ko'p baytli maydonlar fayl yozgan mashinaning bayt tartibida saqlanadi, shuning uchun o'quvchi tartibni boshidagi magic'dan aniqlaydi.

**Global header (24 bayt):**

| Offset | Uzunlik | Maydon | Ma'nosi |
|---|---|---|---|
| 0 | 4 | magic | `0xa1b2c3d4` mikrosekund, `0xa1b23c4d` nanosekund (yozuvchi tartibida) |
| 4 | 2 + 2 | versiya | 2.4 |
| 8 | 4 + 4 | zahira | eski tool'larda vaqt zonasi va aniqlik maydoni; 0 |
| 16 | 4 | snaplen | har paketdan saqlanadigan maksimal bayt |
| 20 | 4 | link-layer type | pastki 16 bit - `LINKTYPE_*` (Ethernet = 1), yuqorisi qo'shimcha bitlar (masalan FCS uzunligi) |

**Record header (16 bayt):**

| Offset | Uzunlik | Maydon | Ma'nosi |
|---|---|---|---|
| 0 | 4 | `ts_sec` | 1970-yil 1-yanvardan sekundlar (UTC) |
| 4 | 4 | `ts_usec` yoki `ts_nsec` | sekund kasri (magic'ga qarab) |
| 8 | 4 | `incl_len` | faylga yozilgan baytlar (undan keyin shuncha bayt paket) |
| 12 | 4 | `orig_len` | paketning tarmoqdagi asl uzunligi |

Bayt tartibi tuzog'i: magic `0xa1b2c3d4` little-endian mashinada `d4 c3 b2 a1` bo'lib yoziladi. Shuning uchun faylning boshini ko'rib "magic teskari" deb o'ylamang: bu normal, o'quvchi aynan shu orqali tartibni aniqlaydi. Magic'ni doim big-endian o'qib to'rt qiymat bilan solishtirish kifoya.

**Snaplen va `orig_len`.** Paket snaplen'dan uzun bo'lsa, faylga faqat snaplen bayt yoziladi, `orig_len` esa asl uzunlikni saqlaydi. Shu sabab tcpdump qisqartirilgan paketda ham "length 29" ko'rsatadi: u uzunlikni IP header'idan oladi. Snaplen'ni filtr va tahlil kerak qiladigan header'larni qamrab oladigan qilib tanlang: Ethernet + IPv4 + TCP uchun kamida 14 + 20 + 60 = 94 bayt (TCP options bilan), UDP uchun 42.

**pcapng.** Yangiroq format bloklarga bo'lingan: bir faylda bir necha interfeys, izohlar va qo'shimcha metadata bor. U `0a 0d 0d 0a` baytlari bilan boshlanadi (bu muhitda `tshark -w` shu formatda yozdi). Klassik pcap oddiy va deyarli hamma asbob o'qiydi, shuning uchun dasturiy parser yozayotganda uni tanlash qulay, lekin faylni olgan odam pcapng bo'lishini ham kutsin.

## Misol: haqiqiy faylni bayt-bayt o'qish

Quyidagi fayl ikki network namespace orasidagi veth juftligida shu muhitning o'zida yozilgan: mijoz `192.0.2.10` serverga (`192.0.2.20`, UDP port 9000) `salom` yuboradi, server uni katta harfga aylantirib qaytaradi. Interfeysda checksum offload o'chirilgan (`ethtool -K ... tx off`), shuning uchun checksum'lar to'g'ri ko'rinadi.

```bash
ip netns exec l6c tcpdump -i v6a -nn -w l6.pcap 'udp port 9000'
```

```text
tcpdump: listening on v6a, link-type EN10MB (Ethernet), snapshot length 262144 bytes
^C2 packets captured
2 packets received by filter
0 packets dropped by kernel
```

Fayl 150 bayt: 24 (global header) + 2 * (16 + 47). Uni tcpdump va tshark bilan o'qiymiz:

```bash
tcpdump -nn -r l6.pcap
tshark -r l6.pcap 2>/dev/null
```

```text
reading from file l6.pcap, link-type EN10MB (Ethernet), snapshot length 262144
15:54:15.595874 IP 192.0.2.10.44815 > 192.0.2.20.9000: UDP, length 5
15:54:15.596651 IP 192.0.2.20.9000 > 192.0.2.10.44815: UDP, length 5
    1   0.000000   192.0.2.10 → 192.0.2.20   UDP 47 44815 → 9000 Len=5
    2   0.000777   192.0.2.20 → 192.0.2.10   UDP 47 9000 → 44815 Len=5
```

Endi shu 150 baytni laboratoriyada o'zimiz ochamiz. Birinchi blok `net.pcap.parse` ishlatmaydi: magic'ni, global header'ni va har record header'ni qo'lda o'qiydi. Magic'ni big-endian o'qiganimizda `0xd4c3b2a1` chiqsa, fayl little-endian yozilgan.

```net run
const file = net.hex(`
0x0000:  d4c3 b2a1 0200 0400 0000 0000 0000 0000
0x0010:  0000 0400 0100 0000 a762 216b a217 0900
0x0020:  2f00 0000 2f00 0000 561d 02b9 5c8d 526e
0x0030:  5c90 9702 0800 4500 0021 7660 4000 4011
0x0040:  404d c000 020a c000 0214 af0f 2328 000d
0x0050:  5cac 7361 6c6f 6da7 6221 6bab 1a09 002f
0x0060:  0000 002f 0000 0052 6e5c 9097 0256 1d02
0x0070:  b95c 8d08 0045 0000 217d 8d40 0040 1139
0x0080:  20c0 0002 14c0 0002 0a23 28af 0f00 0dbc
0x0090:  ec53 414c 4f4d`);
const dv = new DataView(file.buffer, file.byteOffset, file.length);
const magic = new net.Reader(file).u32();
const le = magic === 0xd4c3b2a1; // fayl yozilgan mashinaning bayt tartibi
console.log("magic (o'qilgan):", "0x" + magic.toString(16), le ? "-> little-endian, mikrosekund" : "?");
const u32 = (o: number) => dv.getUint32(o, le);
const u16 = (o: number) => dv.getUint16(o, le);
net.table([
  { maydon: "magic", offset: 0, qiymat: "0x" + magic.toString(16) },
  { maydon: "version", offset: 4, qiymat: u16(4) + "." + u16(6) },
  { maydon: "snaplen", offset: 16, qiymat: u32(16) },
  { maydon: "linktype", offset: 20, qiymat: u32(20) & 0xffff },
]);
const rows = [];
for (let o = 24, n = 1; o < file.length; n++) {
  const incl = u32(o + 8), orig = u32(o + 12);
  const eth = net.ethernet.decode(file.subarray(o + 16, o + 16 + incl));
  const ip = net.ipv4.decode(eth.payload);
  rows.push({ n, offset: o, ts: u32(o) + "." + String(u32(o + 4)).padStart(6, "0"), incl, orig, oqim: `${ip.src} > ${ip.dst}` });
  o += 16 + incl;
}
net.table(rows);
```

```text
magic (o'qilgan): 0xd4c3b2a1 -> little-endian, mikrosekund
 maydon   | offset | qiymat
----------+--------+------------
 magic    | 0      | 0xd4c3b2a1
 version  | 4      | 2.4
 snaplen  | 16     | 262144
 linktype | 20     | 1
 n | offset | ts                | incl | orig | oqim
---+--------+-------------------+------+------+-------------------------
 1 | 24     | 1797350055.595874 | 47   | 47   | 192.0.2.10 > 192.0.2.20
 2 | 87     | 1797350055.596651 | 47   | 47   | 192.0.2.20 > 192.0.2.10
```

Magic baytlari faylda `d4 c3 b2 a1`, shuning uchun fayl little-endian va versiya `2.4`. Snaplen 262144 (tcpdump default'i), linktype 1 (Ethernet). Ikkala yozuv 47 bayt: 14 Ethernet + 20 IPv4 + 8 UDP + 5 payload, `incl` va `orig` teng, ya'ni hech narsa kesilmagan. Vaqtlar tcpdump chiqargan `15:54:15.595874` va `15:54:15.596651` ga mos: ikkinchi yozuv birinchidan 777 mikrosekund keyin, mijoz-server-mijoz yo'lining kechikishi. Yozuvlar offset 24 va 87 da boshlanadi: 24 + 16 + 47 = 87.

Endi snaplen kesgan fayl. Xuddi shu almashinuv, lekin mijoz `salom dunyo, bu uzunroq xabar` (29 bayt) yuboradi va ushlash `-s 42` bilan qilingan:

```bash
tcpdump -i v6a -nn -s 42 -c 2 -w snap.pcap 'udp port 9000'
tshark -r snap.pcap -T fields -e frame.len -e frame.cap_len 2>/dev/null
```

```text
tcpdump: listening on v6a, link-type EN10MB (Ethernet), snapshot length 42 bytes
2 packets captured
2 packets received by filter
0 packets dropped by kernel
71	42
71	42
```

```net run
// tcpdump -s 42 bilan yozilgan fayl: 71 baytlik frame'lardan faqat 42 bayt saqlangan.
const file = net.hex(`
0x0000:  d4c3 b2a1 0200 0400 0000 0000 0000 0000
0x0010:  2a00 0000 0100 0000 e962 216b a2ee 0c00
0x0020:  2a00 0000 4700 0000 561d 02b9 5c8d 526e
0x0030:  5c90 9702 0800 4500 0039 9543 4000 4011
0x0040:  2152 c000 020a c000 0214 d5a8 2328 0025
0x0050:  42e9 e962 216b 7eef 0c00 2a00 0000 4700
0x0060:  0000 526e 5c90 9702 561d 02b9 5c8d 0800
0x0070:  4500 0039 af7e 4000 4011 0717 c000 0214
0x0080:  c000 020a 2328 d5a8 0025 042b`);
const dv = new DataView(file.buffer, file.byteOffset, file.length);
const rows = [];
for (let o = 24, n = 1; o < file.length; n++) {
  const incl = dv.getUint32(o + 8, true), orig = dv.getUint32(o + 12, true);
  const eth = net.ethernet.decode(file.subarray(o + 16, o + 16 + incl));
  const ip = net.ipv4.decode(eth.payload);
  const udp = net.udp.decode(ip.payload);
  rows.push({ n, saqlangan: incl, asl_uzunlik: orig, ip_total_length: ip.totalLength, udp_length: udp.length, udp_payload_bor: udp.payload.length });
  o += 16 + incl;
}
net.table(rows);
```

```text
 n | saqlangan | asl_uzunlik | ip_total_length | udp_length | udp_payload_bor
---+-----------+-------------+-----------------+------------+-----------------
 1 | 42        | 71          | 57              | 37         | 0
 2 | 42        | 71          | 57              | 37         | 0
```

`caplen` 42, `len` 71: faylda har paketning faqat birinchi 42 bayti. IPv4 `Total Length` 57 (20 header + 37 UDP), UDP `Length` 37 va 14 Ethernet bilan 71 chiqadi, lekin UDP payload'ning 29 bayti faylda yo'q (`udp_payload_bor` 0). Shuning uchun `-s` ni kichraytirish disk tejaydi, lekin ichkarini ko'rishni yo'qotadi. Bir tuzoq ham bor: `-s 34` bilan ushlaganimizda xuddi shu ikki paket uchun `received by filter 2`, lekin `captured 0` bo'ldi va fayl 24 baytligicha qoldi. Filtr UDP port baytlarini o'qishi kerak, 34 bayt esa faqat Ethernet va IPv4 header'ni qamraydi, UDP header undan keyin turadi: snaplen'ni filtr va tahlil talab qiladigan chegaradan kichik qo'ymang.

Uchinchi blokda shu 2 paketli faylni big-endian mashinada yozilgan deb qayta yig'amiz va tayyor `net.pcap.parse` bilan o'qiymiz: magic baytlari `a1 b2 c3 d4` bo'ladi va paketlar o'zgarmaydi.

```net run
// Xuddi shu 2 paketli faylni big-endian mashinada yozilgan deb qayta yig'amiz: magic baytlari teskari bo'ladi.
const le = net.hex(`
0x0000:  d4c3 b2a1 0200 0400 0000 0000 0000 0000
0x0010:  0000 0400 0100 0000 a762 216b a217 0900
0x0020:  2f00 0000 2f00 0000 561d 02b9 5c8d 526e
0x0030:  5c90 9702 0800 4500 0021 7660 4000 4011
0x0040:  404d c000 020a c000 0214 af0f 2328 000d
0x0050:  5cac 7361 6c6f 6da7 6221 6bab 1a09 002f
0x0060:  0000 002f 0000 0052 6e5c 9097 0256 1d02
0x0070:  b95c 8d08 0045 0000 217d 8d40 0040 1139
0x0080:  20c0 0002 14c0 0002 0a23 28af 0f00 0dbc
0x0090:  ec53 414c 4f4d`);
const src = new DataView(le.buffer, le.byteOffset, le.length);
const w = new net.Writer();
w.u32(0xa1b2c3d4).u16(2).u16(4).u32(0).u32(0).u32(src.getUint32(16, true)).u32(src.getUint32(20, true));
for (let o = 24; o < le.length; ) {
  const incl = src.getUint32(o + 8, true);
  w.u32(src.getUint32(o, true)).u32(src.getUint32(o + 4, true)).u32(incl).u32(src.getUint32(o + 12, true));
  w.bytes(le.subarray(o + 16, o + 16 + incl));
  o += 16 + incl;
}
const be = w.toBytes();
console.log("LE magic baytlari:", net.toHex(le.subarray(0, 4)), "| BE magic baytlari:", net.toHex(be.subarray(0, 4)));
const p = net.pcap.parse(be);
console.log("linktype:", p.linktype, p.linktypeName, "| paketlar:", p.packets.length);
net.table(p.packets.map((k, i) => ({ n: i + 1, ts: k.ts.toFixed(6), uzunlik: k.length, ip: net.ipv4.decode(net.ethernet.decode(k.data).payload).src })));
```

```text
LE magic baytlari: d4 c3 b2 a1 | BE magic baytlari: a1 b2 c3 d4
linktype: 1 EN10MB | paketlar: 2
 n | ts                | uzunlik | ip
---+-------------------+---------+------------
 1 | 1797350055.595874 | 47      | 192.0.2.10
 2 | 1797350055.596651 | 47      | 192.0.2.20
```

Bayt tartibi o'zgardi, ma'lumot bir xil: ikkala paket va vaqtlar (`1797350055.595874`) saqlanib qoldi. O'z parseringiz ham shu ikki variantni, shuningdek nanosekund magic'ini ajrata olishi kerak.

### Mashq: pcap parser

`readPcap(bytes)` ni yozing: magic bo'yicha bayt tartibi va aniqlikni topsin, global header va barcha paket yozuvlarini o'qisin. Starter faqat little-endian va mikrosekundni faraz qiladi, shuning uchun haqiqiy fayl bilan ishlaydi, lekin boshqa variantlarda yiqiladi.

```net run
type Packet = { time: number; caplen: number; len: number; truncated: boolean };
type PcapInfo = { littleEndian: boolean; nano: boolean; snaplen: number; linktype: number; packets: Packet[] };

// tcpdump -w bilan yozilgan haqiqiy fayl (2 paket, UDP).
const sample = net.hex(`
0x0000:  d4c3 b2a1 0200 0400 0000 0000 0000 0000
0x0010:  0000 0400 0100 0000 a762 216b a217 0900
0x0020:  2f00 0000 2f00 0000 561d 02b9 5c8d 526e
0x0030:  5c90 9702 0800 4500 0021 7660 4000 4011
0x0040:  404d c000 020a c000 0214 af0f 2328 000d
0x0050:  5cac 7361 6c6f 6da7 6221 6bab 1a09 002f
0x0060:  0000 002f 0000 0052 6e5c 9097 0256 1d02
0x0070:  b95c 8d08 0045 0000 217d 8d40 0040 1139
0x0080:  20c0 0002 14c0 0002 0a23 28af 0f00 0dbc
0x0090:  ec53 414c 4f4d`);

function readPcap(b: Uint8Array): PcapInfo {
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  // TODO: magic (birinchi 4 bayt) bo'yicha bayt tartibi va vaqt aniqligini aniqlang.
  // Hozir faqat little-endian va mikrosekund faraz qilinadi.
  const le = true;
  const nano = false;
  const snaplen = dv.getUint32(16, le);
  const linktype = dv.getUint32(20, le) & 0xffff;
  const packets: Packet[] = [];
  for (let o = 24; o + 16 <= b.length; ) {
    const sec = dv.getUint32(o, le), frac = dv.getUint32(o + 4, le);
    const caplen = dv.getUint32(o + 8, le), len = dv.getUint32(o + 12, le);
    packets.push({ time: sec + frac / (nano ? 1e9 : 1e6), caplen, len, truncated: caplen < len });
    o += 16 + caplen;
  }
  return { littleEndian: le, nano, snaplen, linktype, packets };
}

const info = readPcap(sample);
console.log(info.littleEndian, info.nano, info.packets.length, info.packets[0].caplen);
```

```net test
function build(le: boolean, nano: boolean, pkts: { sec: number; frac: number; caplen: number; len: number }[], linktype = 1, snaplen = 65535): Uint8Array {
  const buf = new Uint8Array(24 + pkts.reduce((n, p) => n + 16 + p.caplen, 0));
  const dv = new DataView(buf.buffer);
  dv.setUint32(0, nano ? 0xa1b23c4d : 0xa1b2c3d4, le);
  dv.setUint16(4, 2, le); dv.setUint16(6, 4, le);
  dv.setUint32(16, snaplen, le); dv.setUint32(20, linktype, le);
  let o = 24;
  for (const p of pkts) {
    dv.setUint32(o, p.sec, le); dv.setUint32(o + 4, p.frac, le); dv.setUint32(o + 8, p.caplen, le); dv.setUint32(o + 12, p.len, le);
    o += 16 + p.caplen;
  }
  return buf;
}
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
check("haqiqiy tcpdump fayli: 2 paket, vaqt va uzunlik", () => {
  const r = readPcap(sample);
  return r.littleEndian && !r.nano && r.packets.length === 2 && r.packets[0].caplen === 47 && near(r.packets[0].time, 1797350055.595874) && r.snaplen === 262144 && r.linktype === 1;
});
check("big-endian fayl to'g'ri o'qiladi", () => {
  const r = readPcap(build(false, false, [{ sec: 1000, frac: 250000, caplen: 60, len: 60 }], 1, 1500));
  return !r.littleEndian && !r.nano && r.snaplen === 1500 && r.packets.length === 1 && near(r.packets[0].time, 1000.25);
});
check("nanosekund magic: kasr 1e9 ga bo'linadi", () => {
  const r = readPcap(build(true, true, [{ sec: 5, frac: 500000000, caplen: 20, len: 20 }]));
  return r.nano && r.littleEndian && near(r.packets[0].time, 5.5);
});
check("snaplen kesgan paket truncated deb belgilanadi", () => {
  const r = readPcap(build(true, false, [{ sec: 1, frac: 0, caplen: 42, len: 71 }, { sec: 2, frac: 0, caplen: 30, len: 30 }]));
  return r.packets[0].truncated && !r.packets[1].truncated && r.packets[0].len === 71;
});
check("bo'sh capture: 0 paket, linktype RAW (101)", () => {
  const r = readPcap(build(false, false, [], 101));
  return r.packets.length === 0 && r.linktype === 101;
});
check("pcap bo'lmagan fayl xato beradi", () => {
  try { readPcap(new Uint8Array(40)); return false; } catch { return true; }
});
check("oxiri uzilgan fayl: to'liq yozuvlargina o'qiladi", () => {
  const full = build(true, false, [{ sec: 1, frac: 0, caplen: 40, len: 40 }, { sec: 2, frac: 0, caplen: 40, len: 40 }]);
  return readPcap(full.subarray(0, full.length - 10)).packets.length === 1;
});
```

Starter haqiqiy faylda to'g'ri ishlaydi, shuning uchun birinchi test o'tadi. Big-endian va nanosekund testlari esa magic'ni tekshirishni talab qiladi: u yerda bayt tartibi noto'g'ri bo'lsa, `snaplen` va vaqt ma'nosiz sonlar bo'lib chiqadi.

## Qachon qo'llamaslik kerak

- **Ilova darajasidagi savol uchun.** Agar savol "qaysi so'rov 500 qaytardi" bo'lsa, access log va trace yetarli. Paket ushlash tarmoq savollari uchun: kim ulanishni uzdi, qayta yuborish bo'ldimi, DNS javobi qancha vaqtda keldi.
- **Filtrsiz va cheklovsiz production'da.** Hajm, drop va maxfiylik: filtr, snaplen, `-c` yoki `-G/-C/-W` ishlating, `-i any` o'rniga aniq interfeys oling (`-i any` Linux cooked link-type bilan yozadi, ya'ni Ethernet header o'rniga boshqa sarlavha, bu muhitda `LINUX_SLL2`).
- **Shifrlangan trafikning ichini ko'rish uchun.** TLS payload shifrlangan holda yoziladi. Handshake'ni (SNI, versiya, alert) va vaqtlarni ko'rasiz, HTTP matnini emas. Ichini ko'rish uchun ilova tomonidagi log yoki sessiya kalitlari kerak.
- **"checksum incorrect" ni nosozlik deb o'qish.** `lo` va ko'p interfeyslarda checksum hisoblash tarmoq kartasiga qoldiriladi (offload), ushlash esa paketni hisoblanmagan checksum bilan ko'radi. `ethtool -k <if>` bilan offload'ni tekshiring: bu holatda ogohlantirish nosozlik emas (16 va 39-darslar).
- **Maxfiy ma'lumot bor faylni oddiy yuborish.** pcap'da parol, token va foydalanuvchi ma'lumotlari bo'lishi mumkin. Faylni xavfsiz joyda saqlang, boshqalarga yuborishdan oldin kerakli paketlarni qoldiring.
- **Sinov uchun "hamma narsani yozib qo'yish".** Katta fayl Wireshark'da qiyin ochiladi. Ushlashni savolga moslang: muammoli host, port va vaqt.

## Production'da

- Ushlashdan oldin savolni yozing: qaysi host, qaysi port, qaysi paket kutilmoqda. Filtrni shundan keyin tuzing: `host 192.0.2.20 and tcp port 8080`.
- Ushlash nuqtasini tanlang: serverning interfeysi (paket serverga yetdimi), konteynerning network namespace'i (`ip netns exec`, Kubernetes pod'ida shu namespace ichida), yoki ikkalasi bir vaqtda. Ikkita nuqtadagi vaqt farqi yo'ldagi kechikishni beradi.
- Uzoq ushlash uchun aylantiring: `-G 300 -W 12 -w 'cap-%H%M.pcap'` yoki hajm bo'yicha `-C 100 -W 10`. Fayl root emas foydalanuvchi nomidan yoziladi: `-Z` yoki kompilyatsiya default'i bilan. Bu muhitda tcpdump fayli `tcpdump` foydalanuvchisiga tegishli bo'ldi.
- `packets dropped by kernel` noldan katta bo'lsa, `-B` (buferni KiB'da oshirish), qattiqroq filtr yoki kichikroq snaplen bilan qayta urining.
- Tahlil uchun: tcpdump'da tez qidirish (`-r fayl 'tcp[tcpflags] & tcp-syn != 0'`), chuqur tahlil uchun tshark yoki Wireshark. Ularda capture filter'ni qayta yozmang: faylda mavjud paketlar uchun display filter ishlatiladi.
- Paketdagi vaqt kernel paketni ko'rgan payt, tarmoq kartasidan chiqqan payt emas: mikrosekund tartibidagi farqlarga ishonmang.
- Qidirishning tipik ketma-ketligi 99-darsda: qatlam bo'yicha, tcpdump filtrlari bilan.

## Xulosa

- libpcap interfeysdagi paketlar nusxasini beradi, tcpdump uni matn yoki faylga aylantiradi, Wireshark va tshark fayldan protokollarni ochadi; ushlash nuqtasi nimani ko'rishingizni belgilaydi.
- Capture filter (pcap-filter) ushlash paytida nima faylga tushishini belgilaydi, display filter faqat ko'rsatishni cheklaydi. Production'da filtr, snaplen va aylantirish shart.
- pcap fayl: 24 baytlik global header (magic, versiya, snaplen, linktype) va har paketdan oldin 16 baytlik record header (vaqt, `incl_len`, `orig_len`). Hamma maydon yozuvchi bayt tartibida, magic uni belgilaydi.
- `incl_len` snaplen sababli `orig_len` dan kichik bo'lishi mumkin; snaplen filtr va tahlil kerak qiladigan header'larni qamrab olishi kerak.
- Sizning parseringiz to'rt magic variantini (ikki bayt tartibi, ikki aniqlik) ajratishi va oxiri uzilgan faylga chidashi kerak.
