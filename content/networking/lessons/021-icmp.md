---
n: 21
slug: icmp
title: "ICMP: echo, unreachable, time exceeded"
summary: "ICMP IP'ning xato va diagnostika kanali sifatida: header, echo request va reply, destination unreachable code'lari (net, host, protocol, port, fragmentation needed, administratively prohibited), time exceeded, xato xabaridagi asl paket iqtiboci va uning vazifasi. Qachon ICMP xatosi yuborilmaydi, Linux'da tezlik cheklovi (icmp_ratelimit) va uning o'lchovi. Ilova nuqtai nazaridan: ECONNREFUSED, EHOSTUNREACH, ENETUNREACH va jim timeout, DROP va REJECT farqi. Real ushlangan xabarlar bayt-bayt, simulyator va xabarni o'qish mashqi."
duration: 50
sources:
  - id: rfc792
    note: "Echo, destination unreachable (code 0-5), time exceeded (code 0 va 1) formatlari, xato xabarida header va 64 bit iqtibos, ICMP xatolari faqat birinchi fragment haqida yuborilishi"
  - id: rfc1122
    note: "3.2.2 bo'lim: ICMP xato xabarlariga javoban xato yuborish taqiqlari, 3.2.2.6: har host echo server amalga oshirishi kerak"
  - id: rfc1812
    note: "4.3.2.3 (iqtibos hajmi, 576 baytgacha), 4.3.2.7 (xato yuborilmaydigan hollar), 4.3.2.8 (tezlik cheklovi), 4.3.3.1 (destination unreachable code 13), 5.3.1 (TTL va time exceeded)"
quiz:
  - q: "Node.js'da bir host'ning ikkita port'iga ulanish urinishi: 8080 da `ECONNREFUSED` 2 ms da keldi, 8081 da esa hech narsa kelmadi va ilova 3 soniyadan keyin timeout berdi. Eng ehtimoliy farq nima?"
    options:
      - "8080 da server o'chiq, 8081 da esa yoqilgan, lekin juda sekin ishlab javobni kechiktiryapti"
      - "8080 ulanishi tez ketgan, 8081 da esa DNS so'rovi javobsiz qolib timeout bergan"
      - "8080 da host RST (yoki ICMP xatosi) qaytardi, 8081 da esa firewall SYN paketni jim tashladi"
      - "Ikkala port'da ham paketlar yo'qolgan, faqat kernel 8080 uchun xatoni ertaroq bergan"
    answer: 2
    explain: "Tezkor `ECONNREFUSED` host yetib bordi va aktiv ravishda rad etdi degani. Jim timeout paketga hech qanday javob yo'qligini bildiradi: odatda firewall DROP yoki paket yo'qolishi. DNS xatosi ulanishdan oldin, port'ga bog'liq emas. Tarmoq yo'qolishi bir host'ning ikki port'ida bunday doimiy farq bermaydi."
  - q: "`a` host'ga ICMP type 3 code 3 xabari keldi, iqtibosda UDP 192.0.2.10:40000 -> 198.51.100.20:9999. `a` da nima bo'ladi?"
    options:
      - "Shu `connect()` qilingan UDP socket keyingi amalda `ECONNREFUSED` xatosini oladi"
      - "Yadro host'dagi barcha UDP socket'larni yopadi va ilovalar ularni qayta ochadi"
      - "Xabar e'tiborsiz qoldiriladi: ICMP'da port yo'qligi uchun socket topib bo'lmaydi"
      - "198.51.100.20 uchun route keshiga yangi path MTU yoziladi va datagram qayta ketadi"
    answer: 0
    explain: "Iqtibosdagi manzillar va port'lar yadroga xatoni aniq socket'ga bog'lashga imkon beradi; connect() qilingan UDP socket uchun bu ECONNREFUSED. Boshqa socket'lar ta'sirlanmaydi. MTU yozuvi faqat code 4 uchun. ICMP o'zi port'ga ega emas, lekin iqtibos port'larni olib yuradi."
  - q: "Yopiq UDP port'ga 1 soniyada 50 ta datagram yuborildi, faqat 6 ta ICMP port unreachable qaytdi. Server'dagi `nstat` `IcmpOutRateLimitHost 44` ko'rsatadi. Bu nimani anglatadi?"
    options:
      - "Tarmoq yo'lda 44 ta datagram'ni yo'qotgan, shuning uchun server ularga javob bermagan"
      - "Server javoblarni ilovaga bergan, ICMP kerak bo'lmagan"
      - "Yo'ldagi router 44 ta ICMP xabarini filtrlagan va `nstat` ularni host'da sanagan"
      - "Server 44 ta ICMP javobni tezlik cheklovi sababli yubormagan"
    answer: 3
    explain: "`IcmpOutRateLimitHost` aynan host darajasidagi cheklov tufayli tashlangan javoblar sonini sanaydi (50 - 6 = 44). Datagram'lar serverga yetib kelgan. Bu traceroute'da ham muhim: javobsiz hop har doim yo'qolish emas."
  - q: "Echo request'ning ICMP checksum'i `0xa48c`, unga javob (echo reply, boshqa hammasi bir xil) `0xac8c`. Farq nega aynan `0x0800`?"
    options:
      - "Javobning TTL'i kamaygan va TTL ICMP checksum'ining yuqori baytiga kiradi"
      - "`type` maydoni 8 dan 0 ga o'zgardi: one's complement'da farq `0x0800`"
      - "Manba va manzil almashgan, shuning uchun pseudo-header yig'indisi boshqacha bo'lgan"
      - "Router `code` maydoniga 8 yozib, checksum'ni qayta hisoblab javobni uzatgan"
    answer: 1
    explain: "ICMP checksum faqat ICMP xabarini qamraydi (IP header va pseudo-header yo'q), TTL esa IP header'da. Type maydoni 16 bitli so'zning yuqori baytida: 0x0800 dan 0x0000 ga tushish checksum'ni 0x0800 ga oshiradi. Router ICMP xabariga tegmaydi."
  - q: "Ichki mikroservis firewall'ida port uchun `DROP` o'rniga `reject with icmp type admin-prohibited` qo'yildi. Mijoz tomonda nima o'zgaradi?"
    options:
      - "Hech narsa o'zgarmaydi: `DROP` kabi mijoz ulanish timeout'ini kutib qoladi"
      - "Mijoz darhol `ECONNREFUSED` oladi, chunki firewall unga TCP RST qaytaradi"
      - "Mijoz darhol `EHOSTUNREACH` oladi, lekin host borligi bilinib qoladi"
      - "Ulanish o'rnatiladi, lekin ICMP ogohlantirishi sababli paketlar sekinlashtiriladi"
    answer: 2
    explain: "Admin-prohibited ICMP (code 13) Linux'da `EHOSTUNREACH` ga aylanadi va darhol keladi. `ECONNREFUSED` uchun `reject with tcp reset` yoki yopiq port kerak. DROP timeout beradi. Narxi: qoida borligi va host mavjudligi tashqariga bilinadi."
  - q: "Quyidagi hodisalardan qaysi biri uchun router ICMP xato xabari yubormasligi kerak (RFC 1812 4.3.2.7)?"
    options:
      - "Birinchi bo'lmagan fragment (offset > 0) uzatilmay qoldi"
      - "Unicast TCP paketining TTL qiymati routerda nolga tushib qoldi"
      - "Unicast UDP paketining manziliga router'da mos marshrut topilmadi"
      - "DF biti yoqilgan unicast paket chiqish link'ining MTU'siga sig'madi"
    answer: 0
    explain: "RFC 1812 birinchisidan boshqa fragment'ga javoban xato yuborishni taqiqlaydi (transport header yo'q, xato manbasini aniqlab bo'lmaydi). Qolgan uch holat oddiy unicast paket uchun: TTL exceeded, net unreachable va fragmentation needed xabarlari yuboriladi."
task:
  title: "ICMP xabarini o'qish"
  prompt: |
    `describeIcmp(packet)` funksiyasini yozing. `packet` - ICMP xabari ko'targan IPv4 paket. Natija bir qatorli matn.

    - Echo: `echo request id=1 seq=2` yoki `echo reply id=1 seq=2` (starter shuni allaqachon qiladi).
    - Type 3 (destination unreachable): code 0 `net unreachable`, 1 `host unreachable`, 2 `protocol unreachable`, 3 `port unreachable`, 4 `fragmentation needed (next-hop MTU 1400)`.
    - Type 11 (time exceeded): code 0 `ttl exceeded in transit`, code 1 `fragment reassembly time exceeded`.
    - Xato xabarlari uchun sababdan keyin `: ` va iqtibosdagi asl paket: `<PROTOKOL> <manba>[:port] -> <manzil>[:port]`. Port faqat TCP va UDP uchun, iqtibosdagi transport header'ning birinchi ikki maydonidan (manba va manzil port'i) olinadi. Protokol nomi `net.ipv4.decode` dagi `protocolName`.
    - Boshqa hamma holat uchun `type T code C`.

    Testlar `net.ipv4.encode` va `net.icmp.encode` bilan qurilgan paketlar bilan tekshiradi.
  lang: ts
  starter: |
    // Tavsif formatlari:
    //   echo request id=1 seq=2 | echo reply id=1 seq=2
    //   <sabab>: <protokol> <manba>[:port] -> <manzil>[:port]   (xato xabarlari, iqtibosdan)
    // sabab: net unreachable, host unreachable, protocol unreachable, port unreachable,
    //   fragmentation needed (next-hop MTU 1400), ttl exceeded in transit, fragment reassembly time exceeded
    // Boshqa type uchun: "type T code C"
    function describeIcmp(packet: Uint8Array): string {
      const ip = net.ipv4.decode(packet);
      const m = net.icmp.decode(ip.payload);
      if (m.type === 8) return `echo request id=${m.id} seq=${m.seq}`;
      if (m.type === 0) return `echo reply id=${m.id} seq=${m.seq}`;
      // TODO: type 3 va 11 - iqtibosdagi (m.payload) header va port'lardan foydalaning
      return `type ${m.type} code ${m.code}`;
    }

    const portUnreach = net.hex(`
    45 c0 00 40 4a e8 00 00 3f 01 43 c3 c6 33 64 14
    c0 00 02 0a 03 03 f0 bd 00 00 00 00 45 00 00 24
    12 4b 40 00 3f 11 3d 2c c0 00 02 0a c6 33 64 14
    9c 40 27 0f 00 10 ec 73 70 69 6e 67 2d 47 50 53`);
    const timeExceeded = net.hex(`
    45 c0 00 40 c3 de 00 00 40 01 32 13 c0 00 02 01
    c0 00 02 0a 0b 00 f4 ff 00 00 00 00 45 00 00 24
    9f 1d 40 00 01 01 ee 69 c0 00 02 0a c6 33 64 14
    08 00 8f 11 5c dd 00 01 00 01 02 03 04 05 06 07`);
    console.log(describeIcmp(portUnreach));
    console.log(describeIcmp(timeExceeded));
  solution: |
    // Tavsif formatlari:
    //   echo request id=1 seq=2 | echo reply id=1 seq=2
    //   <sabab>: <protokol> <manba>[:port] -> <manzil>[:port]   (xato xabarlari, iqtibosdan)
    // sabab: net unreachable, host unreachable, protocol unreachable, port unreachable,
    //   fragmentation needed (next-hop MTU 1400), ttl exceeded in transit, fragment reassembly time exceeded
    // Boshqa type uchun: "type T code C"
    function describeIcmp(packet: Uint8Array): string {
      const ip = net.ipv4.decode(packet);
      const m = net.icmp.decode(ip.payload);
      if (m.type === 8) return `echo request id=${m.id} seq=${m.seq}`;
      if (m.type === 0) return `echo reply id=${m.id} seq=${m.seq}`;
      const reason = (): string | undefined => {
        if (m.type === 3) {
          const names: Record<number, string> = { 0: "net unreachable", 1: "host unreachable", 2: "protocol unreachable", 3: "port unreachable" };
          if (m.code === 4) return `fragmentation needed (next-hop MTU ${m.mtu})`;
          return names[m.code];
        }
        if (m.type === 11) return m.code === 0 ? "ttl exceeded in transit" : m.code === 1 ? "fragment reassembly time exceeded" : undefined;
        return undefined;
      };
      const why = reason();
      if (why) {
        const q = net.ipv4.decode(m.payload); // asl paketning header'i (iqtibos)
        let from = q.src, to = q.dst;
        if (q.protocolName === "TCP" || q.protocolName === "UDP") {
          const r = new net.Reader(q.payload);
          from += ":" + r.u16();
          to += ":" + r.u16();
        }
        return `${why}: ${q.protocolName} ${from} -> ${to}`;
      }
      return `type ${m.type} code ${m.code}`;
    }

    const portUnreach = net.hex(`
    45 c0 00 40 4a e8 00 00 3f 01 43 c3 c6 33 64 14
    c0 00 02 0a 03 03 f0 bd 00 00 00 00 45 00 00 24
    12 4b 40 00 3f 11 3d 2c c0 00 02 0a c6 33 64 14
    9c 40 27 0f 00 10 ec 73 70 69 6e 67 2d 47 50 53`);
    const timeExceeded = net.hex(`
    45 c0 00 40 c3 de 00 00 40 01 32 13 c0 00 02 01
    c0 00 02 0a 0b 00 f4 ff 00 00 00 00 45 00 00 24
    9f 1d 40 00 01 01 ee 69 c0 00 02 0a c6 33 64 14
    08 00 8f 11 5c dd 00 01 00 01 02 03 04 05 06 07`);
    console.log(describeIcmp(portUnreach));
    console.log(describeIcmp(timeExceeded));
  solutionNotes: |
    - Xato xabarining ma'lumot qismi (`m.payload`) asl paketning IP header'i va transport header boshi: uni yana `net.ipv4.decode` bilan ochamiz. Shu iqtibos xatoni qaysi ulanishga tegishli ekanini aytadi.
    - Port'lar faqat TCP va UDP'da transport header'ning birinchi to'rt baytida (manba va manzil port'i). ICMP iqtibosida port yo'q, shuning uchun u holda faqat IP manzillar chiqadi.
    - Code 4 uchun MTU `net.icmp.decode` natijasidagi `mtu` maydonida (header'ning oxirgi ikki baytidan).
    - Noma'lum type yoki code uchun matn standart ko'rinishda qoladi: tahlilchi bilmagan xabarni yashirmaslik kerak.
  checklist:
    - "Echo request/reply id va seq bilan"
    - "Type 3 va type 11 code'lari to'g'ri matnga aylanadi, code 4 da MTU bilan"
    - "Iqtibos ichki IPv4 header sifatida ochiladi, protokol nomi to'g'ri"
    - "TCP/UDP uchun port'lar, ICMP uchun port'siz"
    - "Noma'lum type: 'type T code C'"
---

## Muammo

Node.js servisingiz ichki xizmatga ulanishga urinadi va uch xil natija oladi. Bir port'da `ECONNREFUSED` bir necha millisekundda keladi. Boshqasida `EHOSTUNREACH`. Uchinchisida hech narsa kelmaydi va ilovangiz o'z timeout'ini kutadi. Retry va failover mantig'ingiz bu uch holatni bir xil "ulanish xatosi" deb hisoblasa, birinchi ikkitasini darhol qayta ishlash mumkin bo'lgan holatda ham uchinchisidagi kabi soniyalab kutasiz.

Bu xatolar ilova mantig'idan emas, tarmoq qatlamidagi xabarlardan keladi. Ularni tashuvchi protokol ICMP. Siz `ping` va `traceroute` orqali ICMP bilan tanishsiz, lekin ICMP faqat diagnostika asbobi emas: IP'ning o'z xato kanali. Ba'zi xabarlar bo'lmasa, Path MTU Discovery (20-darsda) ishlamaydi, ba'zilari yo'qligi esa ilovada soniyalab kutishga olib keladi. Bu darsda ICMP xabarlari qanday tuzilganini, kim va qachon yuborishini, ilova ularni qanday xato sifatida ko'rishini ko'ramiz.

## Asosiy g'oya

IP best-effort xizmat: paket yetmasa, hech kim xabar qilishga majbur emas. Lekin tarmoq qurilmasi paketni uzata olmasa va buni yuboruvchiga aytsa, ko'p muammo tezroq aniqlanadi. Buning uchun **ICMP** (Internet Control Message Protocol, RFC 792) bor. ICMP IP datagram'ining ichida yuradi (IP header'dagi protokol raqami 1), TCP va UDP kabi transport emas: unda port yo'q, shuning uchun uni ilovaning socket'i emas, yadroning o'zi qayta ishlaydi.

ICMP xabarlari ikki oilaga bo'linadi:

- **Query (so'rov-javob)**: echo request (type 8) va echo reply (type 0). `ping` shularni ishlatadi. RFC 1122 har host echo serverni amalga oshirishi kerakligini aytadi (3.2.2.6).
- **Error (xato)**: destination unreachable (type 3), time exceeded (type 11), parameter problem (type 12), redirect (type 5). Ularni paketni uzata olmagan router yoki qabul qila olmagan host yuboradi.

Hamma xabarning header'i bir xil boshlanadi:

| Offset | Uzunlik | Maydon |
|---|---|---|
| 0 | 1 | Type |
| 1 | 1 | Code (type ichidagi tur) |
| 2 | 2 | Checksum |
| 4 | 4 | Type'ga bog'liq: echo uchun `id` va `seq` (2+2 bayt), unreachable code 4 uchun MTU, ko'p xatolar uchun nol |
| 8 | o'zgaruvchan | Echo uchun ma'lumot; xato uchun asl paketning boshi |

ICMP checksum 16 bitli Internet checksum (RFC 1071): ICMP xabarining o'zi (type'dan oxirigacha) ustida hisoblanadi, TCP kabi pseudo-header yo'q.

Xato xabarining oxirgi qismi eng muhimi: unda xatoga sabab bo'lgan paketning IP header'i va ma'lumotining boshi saqlanadi. RFC 792 header va keyingi 64 bitni talab qiladi, RFC 1812 router'lardan bundan ko'proqni, 576 baytgacha, qaytarishni so'raydi (4.3.2.3). 64 bit transport header'dagi port'larni qamrab oladi, shuning uchun yuboruvchining yadrosi xatoni aniq socket'ga bog'laydi: xabar "qaysi ulanishga tegishli" ekanini aynan shu qism aytadi.

### Destination unreachable (type 3)

Code nima uchun yetkazilmaganini bildiradi (RFC 792):

| Code | Ma'nosi | Kim yuboradi |
|---|---|---|
| 0 | net unreachable | router (manzil tarmog'iga marshrut yo'q) |
| 1 | host unreachable | router (oxirgi hop host'ni topa olmadi) |
| 2 | protocol unreachable | manzil host (bu IP protokolini bilmaydi) |
| 3 | port unreachable | manzil host (UDP port'da hech kim tinglamaydi) |
| 4 | fragmentation needed and DF set | router (20-darsda) |
| 13 | communication administratively prohibited | firewall yoki router (RFC 1812) |

TCP'da yopiq port uchun ICMP emas, `RST` flag'li segment qaytadi (40-41-darslar). ICMP port unreachable UDP uchun: UDP'da boshqa signal yo'q. Linux'da `connect()` qilingan UDP socket keyingi `recv` yoki `send` da bu xabarni `ECONNREFUSED` xatosi sifatida ko'radi.

### Time exceeded (type 11)

Code 0: router paketning TTL'ini nolga tushirganda yuboradi. RFC 1812 router TTL'ni kamida bir kamaytirishi, nolga tushsa paketni tashlab, manbaga code 0 xabar yuborishi kerakligini aytadi (5.3.1). Code 1: host fragment'larni belgilangan vaqtda yig'a olmadi (20-darsda). Code 0 xabar traceroute'ning asosi (22-dars).

### ICMP xato xabari qachon yuborilmaydi

Xato xabarlari o'zi to'fon (storm) manbasi bo'lib qolmasligi uchun RFC 1812 (4.3.2.7) ularni quyidagi hollarda yuborishni taqiqlaydi: boshqa ICMP xato xabariga javoban; broadcast yoki multicast manzilga yuborilgan paketga javoban; noto'g'ri manba manzilli paketga; birinchisidan boshqa fragment'ga javoban. 

Router'lar va host'lar xabar chastotasini ham cheklaydi (RFC 1812 4.3.2.8). Linux'da `net.ipv4.icmp_ratelimit` (bu muhitda 1000 ms: bir manzilga ketma-ket javoblar orasidagi eng kichik oraliq) va `icmp_ratemask` (qaysi turlar cheklanadi: default 6168 ya'ni type 3, 4, 11 va 12) bor. Bu cheklov traceroute va ilova diagnostikasiga bevosita ta'sir qiladi: ICMP javoblarining yo'qligi paketning yo'qolganini anglatmaydi.

## Chuqurroq: ICMP, NAT va ilova xatolari

**Xatolar manbasi.** ICMP xato xabarining manba IP manzili xabarni yuborgan router'ning manzili. RFC 1812 (4.3.2.4) bo'yicha u xabar jo'natiladigan, ya'ni chiqish interfeysning manzili; Linux'da `net.ipv4.icmp_errors_use_inbound_ifaddr` o'chiq bo'lsa (default) shunday, yoqilsa paket kirgan interfeysning manzili ishlatiladi. Shu manzil bo'yicha traceroute yo'ldagi har hop'ni tanib oladi (22-darsda). Simulyator esa paket kirgan interfeys manzilini qo'yadi.

**ICMP va NAT.** NAT uchun ICMP echo'da port yo'q, shuning uchun query `id` maydoni port o'rnini bosadi: RFC 3022 NAPT ICMP query identifier'ni xaritalashini aytadi. ICMP xato xabarlari esa murakkabroq: ichiga o'ralgan asl paketning manzillari va port'larini ham, tashqi header'ni ham qayta yozish va checksum'larni yangilash kerak (RFC 3022 4.3). NAT qurilmasi buni to'g'ri bajarmasa, xato xabarlari ichki host'ga yetmaydi (23-darsda).

**Ilova xatolari.** Yadro ICMP xabarini yoki `RST` ni ilovaga errno sifatida beradi. Node.js'da ulanish xatolari quyidagicha moslashadi (keyingi bo'limlarda shularning hammasini o'lchaymiz):

| Node.js xatosi | Tarmoqdagi hodisa | Ulanishgacha vaqt |
|---|---|---|
| `ECONNREFUSED` | manzil host'dan `RST` (yopiq port) yoki ICMP port unreachable | millisekundlar |
| `EHOSTUNREACH` | ICMP code 1 yoki code 13 (admin prohibited), yoki local marshrut yo'q | millisekundlar |
| `ENETUNREACH` | local marshrut jadvalida yo'l yo'q yoki ICMP code 0 | millisekundlar |
| jim timeout | paket tashlandi (firewall `DROP`) yoki javob yo'qolgan | yadro retransmission'lari va ilova timeout'i bilan cheklanadi |

Firewall `DROP` va `REJECT` orasidagi tanlov shu jadvalning ikki qatori orasidagi tanlov. `DROP` paketni jim tashlaydi: mijoz to'liq timeout kutadi, lekin skaner uchun port "ko'rinmas". `REJECT` mijozga darhol xato beradi, shuning uchun ichki tizimlarda retry va failover tezlashadi.

## Misol: ICMP laboratoriyada

Real ushlashlar uch tugunli topologiyada olingan: `a (192.0.2.10) - r (192.0.2.1 / 198.51.100.1) - b (198.51.100.20)`, network namespace'lar `l21a`, `l21r`, `l21b`, `r` da `ip_forward=1`.

### Echo request va reply

```bash
ip netns exec l21a ping -c1 -s 16 198.51.100.20
ip netns exec l21a tcpdump -i v21a -nn -v icmp
```

```text
PING 198.51.100.20 (198.51.100.20) 16(44) bytes of data.
24 bytes from 198.51.100.20: icmp_seq=1 ttl=63 time=0.315 ms
IP (tos 0x0, ttl 64, id 36474, offset 0, flags [DF], proto ICMP (1), length 44)
    192.0.2.10 > 198.51.100.20: ICMP echo request, id 18288, seq 1, length 24
IP (tos 0x0, ttl 63, id 17001, offset 0, flags [none], proto ICMP (1), length 44)
    198.51.100.20 > 192.0.2.10: ICMP echo reply, id 18288, seq 1, length 24
```

`ttl 63` javobda: `b` javobni 64 bilan yuborgan, `r` bitta kamaytirgan. Endi shu ikki paketning baytlari (`tcpdump -xx`):

```net run
const req = net.hex(`
45 00 00 2c 8e 7a 40 00 40 01 c0 04 c0 00 02 0a
c6 33 64 14 08 00 a4 8c 47 70 00 01 cc 65 21 6b
00 00 00 00 1a 31 04 00 00 00 00 00`);
const rep = net.hex(`
45 00 00 2c 42 69 00 00 3f 01 4d 16 c6 33 64 14
c0 00 02 0a 00 00 ac 8c 47 70 00 01 cc 65 21 6b
00 00 00 00 1a 31 04 00 00 00 00 00`);

for (const [name, b] of [["request", req], ["reply", rep]] as const) {
  const ip = net.ipv4.decode(b);
  const m = net.icmp.decode(ip.payload);
  console.log(name, ip.src, "->", ip.dst, "ttl", ip.ttl, "|", m.typeName, "type", m.type, "code", m.code, "id", m.id, "seq", m.seq,
    "checksum 0x" + m.checksum.toString(16), "ok", m.checksumOk);
}
const a = net.icmp.decode(net.ipv4.decode(req).payload).checksum;
const b = net.icmp.decode(net.ipv4.decode(rep).payload).checksum;
console.log("checksum farqi: 0x" + (b - a).toString(16));
```

```text
request 192.0.2.10 -> 198.51.100.20 ttl 64 | echo request type 8 code 0 id 18288 seq 1 checksum 0xa48c ok true
reply 198.51.100.20 -> 192.0.2.10 ttl 63 | echo reply type 0 code 0 id 18288 seq 1 checksum 0xac8c ok true
checksum farqi: 0x800
```

Ikkala xabar ham `id 0x4770`, `seq 1` va bir xil ma'lumotga ega: shu orqali `ping` javobni so'rovga moslaydi. Checksum'lar `0xa48c` va `0xac8c`: farq aynan `0x0800`. Sababi sodda: faqat `type` maydoni 8 dan 0 ga o'zgardi, ya'ni 16 bitli so'zning yuqori bayti `0x0800` dan `0x0000` ga tushdi, checksum esa shu miqdorga oshdi (one's complement hisobi).

### Port unreachable: xato xabaridagi iqtibos

`a` da UDP socket'ni `198.51.100.20:9999` ga `connect()` qilib, 8 baytli datagram yuboramiz. `b` da bu port'da hech kim tinglamaydi:

```bash
ip netns exec l21a python3 -c '
import socket
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
s.bind(("192.0.2.10", 40000))
s.connect(("198.51.100.20", 9999))
s.send(b"ping-GPS")
try: s.recv(100)
except OSError as e: print("recv xatosi:", e)'
ip netns exec l21a tcpdump -i v21a -nn -v
```

```text
recv xatosi: [Errno 111] Connection refused
IP (tos 0x0, ttl 64, id 4683, offset 0, flags [DF], proto UDP (17), length 36)
    192.0.2.10.40000 > 198.51.100.20.9999: UDP, length 8
IP (tos 0xc0, ttl 63, id 19176, offset 0, flags [none], proto ICMP (1), length 64)
    198.51.100.20 > 192.0.2.10: ICMP 198.51.100.20 udp port 9999 unreachable, length 44
```

`recv` `ECONNREFUSED` (Errno 111) berdi: xabar `connect()` qilingan socket'ga bog'landi. ICMP xabar 64 bayt: 20 IP header, 8 ICMP header va 36 bayt iqtibos (asl paketning hammasi). Uni ochamiz, hamda `ping -t 1` bilan olingan time exceeded xabarini ham:

```net run
const portUnreach = net.hex(`
45 c0 00 40 4a e8 00 00 3f 01 43 c3 c6 33 64 14
c0 00 02 0a 03 03 f0 bd 00 00 00 00 45 00 00 24
12 4b 40 00 3f 11 3d 2c c0 00 02 0a c6 33 64 14
9c 40 27 0f 00 10 ec 73 70 69 6e 67 2d 47 50 53`);
const timeExceeded = net.hex(`
45 c0 00 40 c3 de 00 00 40 01 32 13 c0 00 02 01
c0 00 02 0a 0b 00 f4 ff 00 00 00 00 45 00 00 24
9f 1d 40 00 01 01 ee 69 c0 00 02 0a c6 33 64 14
08 00 8f 11 5c dd 00 01 00 01 02 03 04 05 06 07`);

for (const [name, b] of [["port unreachable", portUnreach], ["time exceeded", timeExceeded]] as const) {
  const ip = net.ipv4.decode(b);
  const m = net.icmp.decode(ip.payload);
  const q = net.ipv4.decode(m.payload);
  const ports = new net.Reader(q.payload);
  const detail = q.protocolName === "UDP" ? `${ports.u16()} -> ${ports.u16()}` : "port yo'q (ICMP)";
  console.log(`${name}: ${ip.src} yubordi, type ${m.type} code ${m.code}, iqtibos: ${q.protocolName} ${q.src} -> ${q.dst}, ttl ${q.ttl}, ${detail}`);
}
```

```text
port unreachable: 198.51.100.20 yubordi, type 3 code 3, iqtibos: UDP 192.0.2.10 -> 198.51.100.20, ttl 63, 40000 -> 9999
time exceeded: 192.0.2.1 yubordi, type 11 code 0, iqtibos: ICMP 192.0.2.10 -> 198.51.100.20, ttl 1, port yo'q (ICMP)
```

Iqtibosdagi UDP port'lar `40000 -> 9999`: yadro shu juftlik bo'yicha socket'ni topdi. Ikkinchi xabar `192.0.2.1` dan, ya'ni birinchi router'dan; iqtibosda `ttl 1`: router header'ni TTL'ni kamaytirmasdan qaytardi (RFC 1812 4.3.2.3 router'ni forwarding paytidagi o'zgarishlarni qaytarishga majburlamaydi). Birinchi xabarning iqtibosidagi `ttl 63` paket `b` ga router'dan o'tib, TTL kamaygan holda yetib borganini ko'rsatadi (`a` uni 64 bilan yuborgan).

### Ilova qanday ko'radi

`b` da firewall port'larni turlicha sozladik: 8080 ochiq, 8081 `drop`, 8082 `reject with icmp type admin-prohibited`, 8083 `reject with tcp reset`, 8084 hech narsa tinglamaydi. `a` da Node.js:

```bash
ip netns exec l21a node probe.js 8080
```

```text
port 8080: ulandi
port 8081: ilova timeout, 3000 ms
port 8082: EHOSTUNREACH, 1 ms
port 8083: ECONNREFUSED, 2 ms
port 8084: ECONNREFUSED, 2 ms
```

(Har port uchun alohida ishga tushirildi, `probe.js` ulanishni `net.connect` bilan ochib `error` hodisasidagi `code` ni chop etadi va 3 soniya timeout o'rnatadi.) `DROP` holatida ilova 3 soniya kutdi, yadroning o'zi esa SYN'ni qayta yuborishda davom etgan bo'lardi. `admin-prohibited` `EHOSTUNREACH` ga aylandi: `curl -v` shu yerda `No route to host` deydi. Yopiq port (8084) va `RST` bilan rad etish (8083) ilova uchun farq qilmaydi. Marshrut jadvalida yo'li yo'q manzilga (`203.0.113.9`, `r` da ham marshrut yo'q) urinish `ENETUNREACH` berdi.

### Tezlik cheklovi

`b` ning yopiq UDP port'iga 20 millisekund oralig'i bilan 50 ta datagram yuboramiz (jami 1 soniya):

```bash
ip netns exec l21a python3 l21-udp.py
ip netns exec l21a tcpdump -nn -r l21-rl.pcap udp | wc -l
ip netns exec l21a tcpdump -nn -r l21-rl.pcap icmp | wc -l
ip netns exec l21b nstat -az IcmpOutRateLimitHost
```

```text
50
6
#kernel
IcmpOutRateLimitHost            44                 0.0
```

50 ta datagramga atigi 6 ta ICMP port unreachable qaytdi, `IcmpOutRateLimitHost` hisoblagichi esa 44 ta tashlangan xabarni qayd etdi (50 - 6). Tashlanganlar `b` ning ICMP generatori tomonidan cheklangan, tarmoqda yo'qolmagan. Traceroute'da "bu hop javob bermadi" degan xulosa ko'p hollarda shu mexanizmning natijasi.

### ICMP simulyatorda

Simulyatorda `a - r - b` topologiyasida besh xil harakat va unga qaytgan ICMP:

```net run
const sim = new net.Sim({ seed: 1 });
const a = sim.host("a", { ip: "192.0.2.10/24", gateway: "192.0.2.1" });
const r = sim.router("r");
const b = sim.host("b", { ip: "198.51.100.20/24", gateway: "198.51.100.1" });
sim.connect(a, r, { delay: 1 }, { b: "192.0.2.1/24" });
sim.connect(r, b, { delay: 2 }, { a: "198.51.100.1/24" });

b.udpBind(5000, () => {}); // 5000-port ochiq, 5001 yopiq

const events: [number, string, () => void][] = [
  [0, "echo-request 198.51.100.20", () => a.ping("198.51.100.20", { id: 1, seq: 1 })],
  [20, "UDP 198.51.100.20:5000 (ochiq)", () => a.udpSend("198.51.100.20", 5000, "x")],
  [40, "UDP 198.51.100.20:5001 (yopiq)", () => a.udpSend("198.51.100.20", 5001, "x")],
  [60, "echo-request, ttl=1", () => a.ping("198.51.100.20", { id: 2, seq: 1, ttl: 1 })],
  [80, "UDP 203.0.113.9:5000 (marshrut yo'q)", () => a.udpSend("203.0.113.9", 5000, "x")],
];
const rows: Record<string, unknown>[] = [];
for (const [t, what, fn] of events) {
  let before = 0;
  sim.at(t, () => { before = a.icmpLog.length; fn(); });
  sim.at(t + 15, () => {
    const m = a.icmpLog[before];
    const code = m && (m.data as any).code;
    rows.push({ t, yuborildi: what, javob: m ? `${m.type}${code ? " (" + code + ")" : ""} from ${m.from}` : "javob yo'q" });
  });
}
sim.run({ until: 200 });
net.table(rows);
```

```text
 t  | yuborildi                            | javob
----+--------------------------------------+---------------------------------------
 0  | echo-request 198.51.100.20           | echo-reply from 198.51.100.20
 20 | UDP 198.51.100.20:5000 (ochiq)       | javob yo'q
 40 | UDP 198.51.100.20:5001 (yopiq)       | unreachable (port) from 198.51.100.20
 60 | echo-request, ttl=1                  | time-exceeded from 192.0.2.1
 80 | UDP 203.0.113.9:5000 (marshrut yo'q) | unreachable (net) from 192.0.2.1
```

Echo'ga `echo-reply`. Ochiq UDP port'ga hech narsa qaytmaydi (UDP javobsiz). Yopiq port'ga manzil host `unreachable (port)` yubordi. `ttl=1` bo'lgan so'rov birinchi router'da (`192.0.2.1`) to'xtadi va `time-exceeded` qaytdi, xabar manbasi `r`. Marshrut yo'q manzilga `r` o'zi `unreachable (net)` yubordi. Simulyator echo-request uchun ICMP xato xabari yubormaydi (shuning uchun oxirgi tajribada UDP ishlatildi).

### Mashq: ICMP xabarini o'qish

`describeIcmp(packet)` funksiyasini yozing: u ICMP xabarini ko'targan IPv4 paketni qabul qilib, bir qatorli tavsif qaytaradi. Starter faqat echo'ni biladi: unreachable va time exceeded'ni qo'shing.

```net run
// Tavsif formatlari:
//   echo request id=1 seq=2 | echo reply id=1 seq=2
//   <sabab>: <protokol> <manba>[:port] -> <manzil>[:port]   (xato xabarlari, iqtibosdan)
// sabab: net unreachable, host unreachable, protocol unreachable, port unreachable,
//   fragmentation needed (next-hop MTU 1400), ttl exceeded in transit, fragment reassembly time exceeded
// Boshqa type uchun: "type T code C"
function describeIcmp(packet: Uint8Array): string {
  const ip = net.ipv4.decode(packet);
  const m = net.icmp.decode(ip.payload);
  if (m.type === 8) return `echo request id=${m.id} seq=${m.seq}`;
  if (m.type === 0) return `echo reply id=${m.id} seq=${m.seq}`;
  // TODO: type 3 va 11 - iqtibosdagi (m.payload) header va port'lardan foydalaning
  return `type ${m.type} code ${m.code}`;
}

const portUnreach = net.hex(`
45 c0 00 40 4a e8 00 00 3f 01 43 c3 c6 33 64 14
c0 00 02 0a 03 03 f0 bd 00 00 00 00 45 00 00 24
12 4b 40 00 3f 11 3d 2c c0 00 02 0a c6 33 64 14
9c 40 27 0f 00 10 ec 73 70 69 6e 67 2d 47 50 53`);
const timeExceeded = net.hex(`
45 c0 00 40 c3 de 00 00 40 01 32 13 c0 00 02 01
c0 00 02 0a 0b 00 f4 ff 00 00 00 00 45 00 00 24
9f 1d 40 00 01 01 ee 69 c0 00 02 0a c6 33 64 14
08 00 8f 11 5c dd 00 01 00 01 02 03 04 05 06 07`);
console.log(describeIcmp(portUnreach));
console.log(describeIcmp(timeExceeded));
```

```net test
const quoted = (proto: number, src: string, dst: string, sp: number, dp: number) =>
  net.ipv4.encode({ protocol: proto, src, dst, payload: new net.Writer().u16(sp).u16(dp).u32(0).toBytes() });
const wrap = (type: number, code: number, rest: number, payload: Uint8Array) =>
  net.ipv4.encode({ protocol: 1, src: "192.0.2.1", dst: "192.0.2.10", payload: net.icmp.encode({ type, code, rest, payload }) });

check("echo reply: id va seq", () => {
  const p = net.ipv4.encode({ protocol: 1, src: "198.51.100.20", dst: "192.0.2.10", payload: net.icmp.encode({ type: 0, id: 77, seq: 9, payload: new Uint8Array(4) }) });
  return describeIcmp(p) === "echo reply id=77 seq=9";
});
check("port unreachable (UDP, iqtibosdan port'lar)", () =>
  describeIcmp(wrap(3, 3, 0, quoted(17, "192.0.2.10", "198.51.100.20", 40000, 9999))) === "port unreachable: UDP 192.0.2.10:40000 -> 198.51.100.20:9999");
check("host unreachable (TCP)", () =>
  describeIcmp(wrap(3, 1, 0, quoted(6, "10.0.0.5", "10.9.9.9", 51000, 443))) === "host unreachable: TCP 10.0.0.5:51000 -> 10.9.9.9:443");
check("fragmentation needed: next-hop MTU", () =>
  describeIcmp(wrap(3, 4, 1400, quoted(6, "192.0.2.10", "198.51.100.20", 33000, 80))) === "fragmentation needed (next-hop MTU 1400): TCP 192.0.2.10:33000 -> 198.51.100.20:80");
check("ttl exceeded: ICMP iqtibosda port yo'q", () => {
  const inner = net.ipv4.encode({ protocol: 1, src: "192.0.2.10", dst: "198.51.100.20", ttl: 1, payload: net.icmp.encode({ type: 8, id: 1, seq: 1 }) });
  return describeIcmp(wrap(11, 0, 0, inner)) === "ttl exceeded in transit: ICMP 192.0.2.10 -> 198.51.100.20";
});
check("noma'lum type: 'type T code C'", () => describeIcmp(wrap(5, 1, 0, new Uint8Array(0))) === "type 5 code 1");
```

Starter echo'ni to'g'ri aytadi, lekin xato xabarlarini `type 3 code 3` ko'rinishida qoldiradi. Iqtibos IPv4 header'i va uning birinchi to'rt baytidan (TCP va UDP uchun port'lar) tuziladi; ICMP iqtibosida port yo'q.

## Qachon qo'llamaslik kerak

- **"ICMP'ni to'liq bloklaymiz."** Type 3 code 4 yo'qolsa, PMTUD black hole paydo bo'ladi (20-dars). Type 3 (boshqa code'lar) va type 11 yo'qolsa, ulanish xatolari soniyalab timeout'ga aylanadi, traceroute ishlamaydi. Echo'ni cheklash mumkin, lekin xato xabarlarini ochiq qoldiring va chastotani cheklang.
- **`ping` ni health check qilish.** Ping host'ning yadrosi javob berayotganini ko'rsatadi, servis ishlayotganini emas. ICMP ko'p joyda past ustuvorlik bilan yoki filtr orqali o'tadi. Servis sog'ligini TCP/HTTP darajasida tekshiring.
- **Ping RTT'ni servis kechikishi deb o'qish.** Router'lar ICMP'ni ko'pincha control plane'da qayta ishlaydi va cheklaydi, shuning uchun router'ning o'ziga ping qiymati yo'ldagi real trafik kechikishini bermaydi (22-darsda).
- **`DROP` ni har joyda ishlatish.** Tashqi tomonga `DROP` skanerlashni sekinlashtiradi, lekin ichki mikroservislarda u har xatoni soniyalab timeout'ga aylantiradi. Ichki tarmoqda `REJECT` tezroq xato va aniqroq diagnostika beradi.
- **ICMP xabariga ishonish.** Xato xabari tarmoqdagi istalgan qurilmadan soxtalashtirilishi mumkin; yadro iqtibosdagi ma'lumotni (port'lar, TCP uchun sequence) tekshiradi. Shu sababli `ip_no_pmtu_disc` kabi hardened rejimlar mavjud (20-dars).

## Production'da

- **Hisoblagichlar**: `nstat -az | grep Icmp` yoki `/proc/net/snmp` dagi `Icmp:` satrlari. `IcmpInDestUnreachs`, `IcmpInTimeExcds` ortishi tarmoqdan kelayotgan xatolarni, `IcmpOutDestUnreachs` esa sizning host'ingiz yopiq port'larga javob berayotganini ko'rsatadi. `IcmpOutRateLimitHost` va `IcmpOutRateLimitGlobal` cheklov tufayli tashlangan javoblar.
- **Ushlash**: `tcpdump -nn 'icmp'`; muayyan turlar uchun `'icmp[icmptype] == icmp-unreach'` yoki `'icmp[icmptype] == 3 and icmp[icmpcode] == 4'`. Xabar ichidagi iqtibos bilan qaysi paket sabab bo'lganini topish mumkin (99-dars).
- **Ilova darajasida**: xato kodlarini ajrating (`ECONNREFUSED`, `EHOSTUNREACH`, `ENETUNREACH`, `ETIMEDOUT`) va retry siyosatini ularga moslang: tez xatoga tez failover, jim timeout'ga qisqa timeout va circuit breaker (63-darsda xatolar jadvali).
- **Firewall'da**: ICMP echo request'ni xohlasangiz cheklang, lekin type 3, type 11 va (IPv6'da) Packet Too Big'ni o'tkazing. Linux'da `icmp_ratelimit` va `icmp_ratemask` ni faqat sababi bo'lganda o'zgartiring.
- **Diagnostika**: javob kelmasa, `ping` o'tmaslik sababi ICMP echo filtri bo'lishi mumkin; TCP port'ga `curl -v` yoki `nc -vz` bilan urinib ko'ring va xato matni (`Connection refused` va `No route to host`) qaysi ICMP/RST kelganini bildiradi.

## Xulosa

- ICMP IP'ning xato va diagnostika kanali: IP datagram'i ichida (protokol 1), port'siz, header'i type, code, checksum va 4 baytlik type'ga bog'liq maydon.
- Xato xabarlarida (unreachable, time exceeded) sabab bo'lgan paketning header'i va ma'lumot boshi iqtibos qilinadi: shu orqali yadro xatoni aniq socket'ga bog'laydi.
- Destination unreachable code'lari sababni aytadi: net, host, protocol, port, fragmentation needed (20-dars), administratively prohibited. TCP yopiq port'ga ICMP emas, `RST` qaytaradi, UDP esa ICMP port unreachable oladi.
- Ilova xatosi tarmoq hodisasiga bog'liq: `ECONNREFUSED` (RST yoki port unreachable), `EHOSTUNREACH` (host unreachable yoki prohibited), jim timeout (`DROP`).
- ICMP xatolari cheklanadi (Linux `icmp_ratelimit`) va ba'zi hollarda umuman yuborilmaydi (ICMP xatosiga, broadcast'ga, birinchisidan boshqa fragment'ga javoban), shuning uchun javob yo'qligi paket yo'qolganini anglatmaydi.
- ICMP'ni to'liq bloklash PMTUD va diagnostikani buzadi: echo'ni cheklash mumkin, xato xabarlarini o'tkazish kerak.
