---
n: 20
slug: fragmentation
title: "Fragmentation, DF bit va Path MTU Discovery (PMTUD black hole)"
summary: "IP paket link MTU'siga sig'maganda nima bo'ladi: router'da fragmentation, Identification, MF va Fragment Offset (8 baytlik birlik), reassembly va uning narxi. DF bit va Path MTU Discovery: ICMP type 3 code 4 va Next-Hop MTU, Linux route keshi. PMTUD black hole: ICMP filtrlanganda kichik paketlar o'tadi, katta TCP segment'lar RTO backoff bilan qotadi. Real ushlashlar (fragment'lar, ICMP xabar, qotgan ulanish), MSS clamping va tcp_mtu_probing bilan tuzatish, simulyatorda black hole va fragmenter mashqi."
duration: 55
sources:
  - id: rfc791
    note: "3.1 va 3.2 bo'limlar: Identification, DF va MF flag'lari, Fragment Offset (8 bayt birligi), fragmentation va reassembly tartibi, 68 va 576 baytlik minimumlar"
  - id: rfc1191
    note: "3, 4 va 7 bo'limlar: DF bilan yuborish, ICMP code 4 va Next-Hop MTU maydoni, PMTU'ni qayta sinash vaqtlari, plateau jadvali"
  - id: rfc2923
    note: "2.1 va 3 bo'limlar: PMTUD black hole'ning sabablari (ICMP bloklash), alomatlari va tuzatish yo'llari"
  - id: rfc8899
    note: "1.2, 4.3, 4.6.2, 5.1.2 bo'limlar: ICMP'ga tayanmaydigan DPLPMTUD, probe paketlar, black hole aniqlash, BASE va MIN qiymatlari"
quiz:
  - q: "IP datagram'ning umumiy uzunligi 3980 bayt (20 bayt header + 3960 bayt ma'lumot), `DF=0`. U 1500 MTU'li link'dan o'tishi kerak. Router nima qiladi?"
    options:
      - "Ikki fragment yuboradi: birinchisida 1500 bayt, ikkinchisida qolgani; offset maydonlari 0 va 1500"
      - "Uch fragment yuboradi: ma'lumot 1480, 1480 va 1000 bayt; Fragment Offset maydonlari 0, 185 va 370; MF birinchi ikkitasida yoqilgan"
      - "Uch fragment yuboradi: har birida 1500 bayt ma'lumot; offset 0, 1500 va 3000"
      - "Paketni tashlaydi va yuboruvchiga ICMP code 4 qaytaradi"
    answer: 1
    explain: "Har fragmentga (1500 - 20) = 1480 bayt ma'lumot sig'adi, bu 8 ga karrali. Offset 8 baytlik birlikda: 1480 / 8 = 185, 2960 / 8 = 370. Oxirgi fragmentda 3960 - 2960 = 1000 bayt va MF=0. Birinchi variantda fragment 1500 bayt ma'lumot bilan header'ga sig'maydi va offset baytda yozilgan (noto'g'ri). Uchinchi variantda ham baytlar va header unutilgan. To'rtinchi variant faqat DF=1 uchun to'g'ri."
  - q: "`curl` ulanadi, TLS handshake tugaydi, 700 baytlik javoblar kelyapti, lekin 50 KB javob qotib qolyapti. Serverdagi `tcpdump` bir xil `seq` oralig'idagi 1448 baytli segment 0.2, 0.4, 0.8 soniyalarda qayta yuborilayotganini ko'rsatadi. Eng ehtimoliy sabab nima?"
    options:
      - "Server TCP window'i to'lgan, shuning uchun u yuborishni to'xtatgan"
      - "Mijoz tarafida DNS keshi eskirgan"
      - "Yo'lda yo'qolish ehtimoli yuqori, shuning uchun tasodifiy segment'lar tashlanmoqda"
      - "Yo'ldagi link MTU'si 1500 dan kichik va ICMP code 4 xabari yuboruvchiga yetmayapti (PMTUD black hole)"
    answer: 3
    explain: "Bir xil o'lchamli bir xil segment'ning aynan o'zi qayta yo'qolishi va kichik javoblarning o'tishi o'lcham bilan bog'liq muammoni bildiradi. Window to'lsa, qayta yuborish emas, to'xtash bo'lardi. DNS handshake'dan oldin hal bo'ladi. Tasodifiy yo'qolishda kichik segment'lar ham vaqti-vaqti bilan yo'qolardi va qayta yuborilgan segment o'tib ketardi."
  - q: "Chekka router'da `tcp option maxseg size set rt mtu` (MSS clamping) qoidasi yoqildi va katta yuklashlar ishlay boshladi. Bu qoida aynan nima qiladi?"
    options:
      - "Kelayotgan SYN paketdagi MSS option'ini route MTU'sidan 40 bayt kichik qiymatga almashtiradi, shunda uchlar baribir katta segment yubormaydi"
      - "ICMP code 4 xabarlarini qayta tiklaydi va ularni yuboruvchiga yetkazadi"
      - "Katta paketlarni router'ning o'zida bo'laklaydi, `DF` bitini e'tiborsiz qoldirib"
      - "Barcha UDP datagram'larni ham kichik o'lchamga keltiradi"
    answer: 0
    explain: "Clamping PMTUD'ni tuzatmaydi, uni aylanib o'tadi: ikki tomon yo'l MTU'siga sig'adigan MSS'ni handshake paytida oladi. U faqat TCP SYN'larga ta'sir qiladi, shuning uchun UDP (va tunnel ichidagi UDP) bu qoidadan foyda ko'rmaydi. Router DF'li paketni bo'lmaydi va ICMP'ni tiklay olmaydi."
  - q: "Firewall faqat `Fragment Offset > 0` bo'lgan fragment'ni ko'ryapti. U bu paket haqida nimani bila oladi?"
    options:
      - "Manba va manzil portlarini, chunki ular IP header'da"
      - "TCP flag'larini, ya'ni ulanish yangi yoki mavjudligini"
      - "Faqat IP manzillar, protokol raqami va `Identification`; port'lar yo'q, chunki transport header faqat birinchi fragmentda"
      - "Hech narsani: fragment'lar shifrlanadi"
    answer: 2
    explain: "Port'lar va TCP flag'lari transport header'da, u faqat Fragment Offset 0 bo'lgan paketda. Keyingi fragment'larda ma'lumotning davomi, shuning uchun port bo'yicha qoida ularga qo'llanmaydi. Shu sababli firewall'lar fragment'larni yig'adi yoki tashlaydi. Fragment'lar shifrlanmaydi."
  - q: "`tcp_mtu_probing=1` o'rnatilgan server black hole'ga tushgan ulanishni bir necha soniyadan keyin tiklab oldi, holbuki ICMP hali ham tashlanayapti. Bu qanday ishlaydi?"
    options:
      - "Linux ICMP xabarlarini boshqa yo'ldan qayta so'raydi"
      - "TCP qayta yuborishlar ketma-ket muvaffaqiyatsiz bo'lishidan black hole'ni sezadi va kichikroq MSS bilan sinaydi; ACK kelsa shu o'lchamni saqlaydi"
      - "Server `DF` bitini o'chirib, router'dan fragmentation so'raydi"
      - "Kernel yo'l MTU'sini route keshidan olib, ICMP kerak bo'lmaydi"
    answer: 1
    explain: "Packetization layer PMTUD ICMP'ga tayanmaydi: TCP o'zi probe qiladi va qaysi o'lcham tasdiqlanishini kuzatadi. Narxi - qotib turgan bir necha soniya (RTO backoff). `DF` o'zgartirilmaydi, ICMP boshqa yo'ldan so'ralmaydi, route keshi esa aynan ICMP kelmaganda bo'sh qoladi."
  - q: "`ping -M do -s 1372 198.51.100.20` javob beradi, `-s 1373` esa `ping: local error: message too long` yoki timeout beradi. Yo'l MTU'si qancha?"
    options:
      - "1372"
      - "1500"
      - "1428"
      - "1400"
    answer: 3
    explain: "Paket uzunligi = ma'lumot + 8 (ICMP header) + 20 (IPv4 header). 1372 + 28 = 1400 sig'adi, 1373 + 28 = 1401 sig'maydi. Demak yo'l MTU'si 1400. 1372 faqat ma'lumot hajmi, 1428 esa 1400 baytlik ma'lumotli paketning to'liq uzunligi."
task:
  title: "Fragmenter: IPv4 paketni MTU'ga bo'lish"
  prompt: |
    `fragment(packet, mtu)` funksiyasini yozing. `packet` - 20 baytlik header'li IPv4 paket (options yo'q).

    - Paket `mtu` ga sig'sa (`packet.length <= mtu`) uni o'zgartirmasdan `[packet]` qaytaring.
    - Sig'masa va `DF=1` bo'lsa `null` qaytaring (router uni bo'laklay olmaydi).
    - Aks holda ma'lumotni har biri `floor((mtu - 20) / 8) * 8` baytdan oshmaydigan bo'laklarga bo'ling. Har fragment to'liq IPv4 paket: asl `id`, `ttl`, `protocol`, manzillar, to'g'ri `Fragment Offset` (8 baytlik birlikda, asl paketning offset'iga qo'shib) va header checksum.
    - `MF` oxirgisidan tashqari hamma fragmentda yoqiladi. Asl paketda `MF=1` bo'lsa (u o'zi fragment bo'lsa), oxirgi bo'lakda ham `MF=1` qoladi.

    Testlar fragment'larni `net.ipv4.decode` bilan ochib tekshiradi va ma'lumotni qayta birlashtirib asl bilan solishtiradi.
  lang: ts
  starter: |
    // IPv4 paketni (header 20 bayt, options yo'q) mtu ga sig'adigan fragmentlarga bo'ladi.
    // Sig'sa va DF=0 bo'lsa: [packet]. DF=1 va sig'masa: null.
    function fragment(packet: Uint8Array, mtu: number): Uint8Array[] | null {
      // TODO: har fragmentga floor((mtu - 20) / 8) * 8 bayt ma'lumot, offset 8 baytlik birlikda,
      // oxirgisidan tashqari hammasida MF=1 (asl paketda MF bor bo'lsa, oxirgisida ham qoladi).
      return [packet];
    }

    const original = net.ipv4.encode({ id: 7, ttl: 64, protocol: 17, src: "192.0.2.10", dst: "198.51.100.20", payload: new Uint8Array(3980).fill(0xab) });
    const parts = fragment(original, 1500);
    console.log("fragmentlar soni:", parts ? parts.length : null);
    if (parts) for (const p of parts) {
      const ip = net.ipv4.decode(p);
      console.log("offset", ip.fragOffset, "MF", ip.flags.mf, "data", ip.totalLength - ip.headerLength);
    }
  solution: |
    // IPv4 paketni (header 20 bayt, options yo'q) mtu ga sig'adigan fragmentlarga bo'ladi.
    // Sig'sa va DF=0 bo'lsa: [packet]. DF=1 va sig'masa: null.
    function fragment(packet: Uint8Array, mtu: number): Uint8Array[] | null {
      if (packet.length <= mtu) return [packet];
      const ip = net.ipv4.decode(packet);
      if (ip.flags.df) return null;
      const chunk = Math.floor((mtu - 20) / 8) * 8; // har fragmentga sig'adigan ma'lumot, 8 ga karrali
      const out: Uint8Array[] = [];
      for (let off = 0; off < ip.payload.length; off += chunk) {
        const last = off + chunk >= ip.payload.length;
        out.push(net.ipv4.encode({
          id: ip.id, dscp: ip.dscp, ecn: ip.ecn, ttl: ip.ttl, protocol: ip.protocol, src: ip.src, dst: ip.dst,
          mf: last ? ip.flags.mf : true, // oxirgisida asl paketdagi MF qoladi
          fragOffset: ip.fragOffset + off / 8,
          payload: ip.payload.subarray(off, Math.min(off + chunk, ip.payload.length)),
        }));
      }
      return out;
    }

    const original = net.ipv4.encode({ id: 7, ttl: 64, protocol: 17, src: "192.0.2.10", dst: "198.51.100.20", payload: new Uint8Array(3980).fill(0xab) });
    const parts = fragment(original, 1500);
    console.log("fragmentlar soni:", parts ? parts.length : null);
    if (parts) for (const p of parts) {
      const ip = net.ipv4.decode(p);
      console.log("offset", ip.fragOffset, "MF", ip.flags.mf, "data", ip.totalLength - ip.headerLength);
    }
  solutionNotes: |
    - Birinchi tekshiruv `packet.length <= mtu`: sig'adigan paket (`DF` bo'lsa ham) o'zgarishsiz qaytadi. `DF=1` faqat sig'maydigan paket uchun `null` beradi, bu RFC 791 qoidasi.
    - Fragment ma'lumoti hajmi `floor((mtu - 20) / 8) * 8`, chunki `Fragment Offset` 8 baytlik birlikda va oxirgisidan boshqa fragmentning ma'lumoti 8 ga karrali bo'lishi kerak. MTU 1500 da bu 1480, MTU 576 da 552.
    - Offset asl offset'ga qo'shiladi: `ip.fragOffset + off / 8`. Shu tufayli allaqachon fragment bo'lgan paketni (router yo'lda ikkinchi marta bo'laklaganda) to'g'ri bo'lish mumkin.
    - `MF`: oxirgi bo'lakda asl `MF` qoladi (oddiy paketda 0, fragmentda 1), qolganlarida 1. Shunda qabul qiluvchi oxirgi bo'lakni to'g'ri tanlaydi.
    - `net.ipv4.encode` header checksum'ni o'zi hisoblaydi, shuning uchun har fragment alohida to'g'ri header oladi (RFC 791 bo'yicha router checksum'ni qayta hisoblaydi).
  checklist:
    - "Sig'adigan paket o'zgarmaydi, DF=1 va sig'masa null"
    - "Fragment ma'lumoti 8 ga karrali (oxirgisidan tashqari) va header + ma'lumot MTU'ga sig'adi"
    - "Fragment Offset 8 baytlik birlikda, asl offset'ga qo'shilgan"
    - "MF oxirgisidan tashqari hammasida, oxirgisida asl qiymat"
    - "Har fragmentning header checksum'i to'g'ri, id va manzillar saqlangan"
---

## Muammo

Servisingiz to'lov provayderining API'siga ulanadi. Hamma narsa ishlaydi: `ping` javob beradi, TLS handshake tugaydi, kichik so'rovlar 30 ms da qaytadi. Lekin provayder 3-4 KB dan katta javob qaytarganda so'rov qotib qoladi va oxirida `ETIMEDOUT` bilan tugaydi. Xuddi shu kod boshqa mashinadan ishlaydi. Ikki mashina o'rtasidagi farq - yo'ldagi bitta link (masalan VPN tunnel yoki provayder tarmog'idagi 1400 baytlik segment).

Bunday xato tasodifiy ko'rinadi: ba'zi javoblar o'tadi, ba'zilari yo'q, va farq javob o'lchamida. Sababni topish uchun IP paketi link'ga sig'maganda nima bo'lishini bilish kerak: kim, qachon va qanday qilib uni bo'laklaydi yoki tashlaydi, va yuboruvchi buni qanday bilib oladi. 14-darsda MTU, ya'ni link bir frame'da ko'tara oladigan eng katta IP paketini ko'rdik. Bu darsda MTU'dan katta paket bilan nima qilinishi va bu mexanizm jim buzilganda nima bo'lishi.

## Asosiy g'oya

### Fragmentation: router paketni bo'laklaydi

IPv4 router paketni chiqish link'iga sig'maydigan bo'lsa, ikki yo'ldan birini tanlaydi. Paketda `DF` (Don't Fragment) biti yoqilmagan bo'lsa, router uni kichik **fragment**larga bo'ladi va har birini alohida IP paket sifatida yuboradi. `DF` yoqilgan bo'lsa, router paketni tashlaydi va yuboruvchiga ICMP xabar qaytaradi (quyida). Bu qoidalar RFC 791 da berilgan (3.1 va 3.2).

Qabul qiluvchi host fragment'larni yana birlashtiradi (**reassembly**). Router'lar fragment'larni yig'maydi: ular har fragment'ni mustaqil paket sifatida uzatadi, ba'zan turli yo'llardan. Shuning uchun bir datagram'ning fragment'larini bir-biriga bog'lash uchun IPv4 header'da uchta maydon bor:

- `Identification` (16 bit): yuboruvchi har datagram'ga bergan raqam, uning barcha fragment'larida bir xil.
- `Flags`: `DF` va `MF` (More Fragments). `MF=1` "keyin yana fragment bor" degani, oxirgi fragmentda `MF=0`.
- `Fragment Offset` (13 bit): fragment ma'lumoti asl datagram'ning qayerdan boshlanishi, **8 baytlik birliklarda**. 13 bit * 8 bayt = 65528 bayt gacha siljish, shuning uchun fragment ma'lumoti uzunligi (oxirgisidan tashqari) 8 ga karrali bo'lishi shart.

Qabul qiluvchi fragment'larni to'rtlik bo'yicha guruhlaydi: manba IP, manzil IP, protokol, `Identification`. Keyin ma'lumotni offset bo'yicha joylaydi va hamma bo'lak yetib kelganda datagram'ni yuqori qatlamga beradi.

Bo'lish qoidasi oddiy. Chiqish link'ining MTU'si `M`, header `H` bayt (options'siz 20) bo'lsa, har fragmentga `floor((M - H) / 8) * 8` bayt ma'lumot sig'adi. 1500 MTU da bu 1480 bayt. Router fragmentga asl header'ni nusxalaydi, `Total Length`, `MF`, `Fragment Offset` ni o'zgartiradi va header checksum'ni qayta hisoblaydi.

### Fragmentation nega yomon

Fragmentation ishlaydi, lekin uning narxi bor va bu narx production'da ko'rinadi:

- **Bitta fragment yo'qolsa, butun datagram yo'qoladi.** Har fragment'ning yo'qolish ehtimoli `p` bo'lsa, `n` fragmentli datagram yo'qolishi ehtimoli `1 - (1 - p)^n`. IP o'zi qayta yubormaydi; qayta yuborish yuqori qatlamga (UDP ilovasiga yoki TCP'ga) qoladi, va u butun datagram'ni yana yuboradi.
- **Faqat birinchi fragmentda transport header bor.** TCP/UDP port'lari va ICMP type faqat `Fragment Offset = 0` bo'lgan paketda. Keyingi fragment'larni firewall, NAT va load balancer port bo'yicha tanib bo'lmaydi: ular yo butun datagram'ni yig'ib ko'radi (xotira va CPU), yoki fragment'larni tashlaydi. NAT bilan bu muammo 23-darsda.
- **Reassembly xotira va vaqt talab qiladi.** Qabul qiluvchi to'liq bo'lmagan datagram'larni vaqt chegarasigacha saqlaydi (Linux'da `net.ipv4.ipfrag_time`, va umumiy xotira `ipfrag_high_thresh` bilan cheklanadi). Chegara tugaganda host fragment'larni tashlaydi va manbaga ICMP `time exceeded` (code 1, "fragment reassembly time exceeded") yuborishi mumkin (21-darsda).
- **`Identification` 16 bit.** Tez yuboruvchi uchun raqamlar tez aylanib qaytadi va bir to'rtlikda eskirgan fragment yangisi bilan aralashishi mumkin.

Shu sabablarga ko'ra zamonaviy ilovalar fragmentation'dan qochadi: ular paketni yo'ldagi eng kichik MTU'ga sig'adigan qilib yuboradi. Buning uchun ular shu MTU'ni bilishi kerak.

### Path MTU Discovery

**Path MTU** - yuboruvchidan qabul qiluvchigacha yo'ldagi eng kichik MTU. Yuboruvchi uni oldindan bilmaydi. RFC 1191 (Path MTU Discovery, PMTUD) yechimi: paketlarni `DF=1` bilan yuborish. Agar biror router paketni keyingi link'ga sig'dira olmasa, u paketni tashlaydi va manbaga **ICMP Destination Unreachable, code 4** ("fragmentation needed and DF set") yuboradi. Xabarda keyingi link'ning MTU'si (Next-Hop MTU) bor. Yuboruvchi shu qiymatni eslab qoladi va keyingi paketlarni kichikroq yuboradi.

```mermaid
sequenceDiagram
    participant A as "host a"
    participant R1 as "router r1 (chiqish MTU 1400)"
    participant B as "host b"
    A->>R1: IP paket 1500 bayt, DF=1
    R1-->>A: ICMP type 3 code 4, next-hop MTU 1400
    Note over A: Path MTU keshi: b uchun 1400
    A->>R1: IP paket 1400 bayt, DF=1
    R1->>B: paket sig'di, uzatiladi
```

TCP bu qiymatdan MSS'ni (segment ma'lumoti o'lchami) chiqaradi: `MSS = PMTU - 40` (IP va TCP header, options'siz). 45-darsda TCP options batafsil, bu yerda muhimi: kichik PMTU kichik segment degani. Linux TCP segment'lariga `DF` qo'yadi (`ip_no_pmtu_disc` default'i nol), shuning uchun TCP PMTUD'ga tayanadi. Bu mexanizm to'liq ishlashi uchun uch narsa kerak: router ICMP yuborishi, ICMP yo'lda tashlanmasligi va yuboruvchi uni qabul qilishi.

## Chuqurroq: ICMP xabar, kesh va black hole

### Code 4 xabarning tuzilishi

ICMP header'ning to'rt baytlik "rest of header" maydoni code 4 uchun shunday bo'linadi (RFC 1191, 4-bo'lim):

| Offset | Uzunlik | Maydon |
|---|---|---|
| 0 | 1 | Type = 3 |
| 1 | 1 | Code = 4 |
| 2 | 2 | Checksum |
| 4 | 2 | Ishlatilmaydi, 0 |
| 6 | 2 | Next-Hop MTU |
| 8 | o'zgaruvchan | Tashlangan paketning IP header'i va ma'lumotining boshi |

Oxirgi qism muhim: xabar qaysi paket haqida ekanini ko'rsatadi. RFC 792 faqat header va keyingi 64 bitni talab qiladi, RFC 1812 esa router'lar 576 baytgacha ko'proq qaytarishi kerakligini aytadi (4.3.2.3). Yuboruvchi xabarni shu bo'lak bo'yicha ulanishga (5-tuple) moslaydi. Next-Hop MTU hech qachon 68 dan kam bo'lmaydi: RFC 791 har modul 68 baytlik datagram'ni fragmentsiz uzata olishi kerakligini va har host 576 baytlik datagram'ni qabul qila olishi kerakligini belgilaydi.

### Kesh va qayta sinash

Linux olingan PMTU'ni route keshida saqlaydi. Quyidagi misolda `ip route get` chiqishida `mtu 1400` va `expires 599sec` ko'rinadi: yozuv `net.ipv4.route.mtu_expires` (bu muhitda 600 s) davomida yashaydi. Bunday vaqtli yozuv kerak, chunki yo'l o'zgarishi mumkin va yangi yo'lning MTU'si kattaroq bo'lishi mumkin. RFC 1191 shu sababli kamayishdan keyin 10 daqiqa, oshirishdan keyin 2 daqiqa kutib qayta sinashni tavsiya qiladi (3 va 7.1 bo'limlar). Linux `min_pmtu` (default 552) dan pastga tushmaydi. Router sifatida Linux forwarding paytida tashqaridan kelgan PMTU xabarlariga ishonmaydi (`ip_forward_use_pmtu`), chunki ularni soxtalashtirish oson.

### PMTUD black hole

Mexanizm jim buziladi. Agar ICMP code 4 xabar yuboruvchiga yetmasa, yuboruvchi `DF=1` paketlarni yuborishda davom etadi va ular yo'lda yo'qoladi. RFC 2923 (2.1) buni **PMTUD black hole** deb ataydi. Sabablar:

- firewall "xavfsizlik uchun hamma ICMP'ni blokla" qoidasi bilan ICMP type 3 ni ham tashlaydi (RFC 2923 3-bo'lim: bunday bloklash TCP'ni buzadi);
- router xabarni umuman yubormaydi (sozlama yoki nosozlik) yoki tezlik cheklovi tufayli tashlaydi;
- xabar boshqa yo'ldan (ECMP, anycast, NAT orqali) qaytib, noto'g'ri host'ga yetadi.

Alomatlari xarakterli: kichik paketlar o'tadi, katta paketlar yo'q. TCP handshake va kichik so'rovlar yaxshi ishlaydi, chunki ular `MSS`'dan kichik. Katta javobning birinchi to'liq o'lchamli segmenti yo'qoladi, TCP uni RTO bo'yicha qayta yuboradi (44-darsda batafsil), qayta yuborilgan segment ham xuddi shu o'lchamda va yana yo'qoladi. Ulanish qotadi, `ping` esa ishlayveradi, chunki default `ping` kichik.

### Yechimlar

1. **ICMP'ni tuzatish**: type 3 code 4 ni firewall'da ruxsat etish. Asosiy to'g'ri yechim.
2. **MSS clamping**: yo'ldagi router TCP SYN'dagi MSS option'ini kichikroq qiymatga almashtiradi, shunda ikki tomon baribir katta segment yubormaydi. PMTUD'ga tayanmaydi, lekin faqat TCP uchun ishlaydi va qiymat to'g'ri tanlanishi kerak.
3. **Packetization Layer PMTUD (PLPMTUD)**: yuboruvchi ICMP'ga tayanmasdan, kattaroq "probe" paketlar yuborib, qaysi biri tasdiqlanishini kuzatadi. Linux TCP'da `net.ipv4.tcp_mtu_probing`: 0 o'chiq, 1 black hole aniqlanganda yoqiladi, 2 doim yoqiq (boshlang'ich MSS `tcp_base_mss`). Datagram transportlar uchun umumiy shakli RFC 8899 (DPLPMTUD): u ICMP xabarini faqat probe'ni tezlashtirish uchun ishlatadi, PMTU'ni to'g'ridan-to'g'ri o'rnatmaydi (4.6.2).

IPv6'da router fragment qilmaydi, fragmentation faqat manbada (26-darsda). Shu sababli IPv6'da ICMP "Packet Too Big" xabarini o'tkazish yanada muhim.

## Misol: fragmentation va PMTUD laboratoriyada

Real ushlashlar to'rt tugunli topologiyada olingan: `a - r1 - r2 - b`, `r1` va `r2` orasidagi link MTU'si 1400, qolganlari 1500. Tugunlar network namespace (`l20a`, `l20r`, `l20s`, `l20b`), ular orasida veth juftliklari, `r1` va `r2` da `ip_forward=1`.

```mermaid
flowchart LR
    A["a 192.0.2.10"] --- R1["r1 192.0.2.1 / 203.0.113.1"]
    R1 -- "MTU 1400" --- R2["r2 203.0.113.2 / 198.51.100.1"]
    R2 --- B["b 198.51.100.20"]
```

### Router paketni bo'laklaydi

`a` dan `DF`siz 1400 baytlik ma'lumotli ping yuboramiz. `a` ning interfeysi 1500, shuning uchun u paketni butun yuboradi, `r1` esa 1400 MTU'li link oldida uni bo'laklaydi. Ushlash `r1 - r2` linkida:

```bash
ip netns exec l20a ping -c1 -M dont -s 1400 198.51.100.20
ip netns exec l20s tcpdump -i v20m2 -t -nn -v icmp
```

```text
IP (tos 0x0, ttl 63, id 57358, offset 0, flags [+], proto ICMP (1), length 1396)
    192.0.2.10 > 198.51.100.20: ICMP echo request, id 3231, seq 1, length 1376
IP (tos 0x0, ttl 63, id 57358, offset 1376, flags [none], proto ICMP (1), length 52)
    192.0.2.10 > 198.51.100.20: ip-proto-1
IP (tos 0x0, ttl 63, id 62247, offset 0, flags [+], proto ICMP (1), length 1396)
    198.51.100.20 > 192.0.2.10: ICMP echo reply, id 3231, seq 1, length 1376
IP (tos 0x0, ttl 63, id 62247, offset 1376, flags [none], proto ICMP (1), length 52)
    198.51.100.20 > 192.0.2.10: ip-proto-1
```

Javob (`b` dan `a` ga) ham xuddi shunday ikki fragmentda keladi (`id 62247`). So'rov fragment'larida `id 57358` bir xil. Birinchisida `flags [+]` (MF=1), `offset 0`, 1396 bayt (20 header + 1376 ma'lumot: 1400 MTU'ga sig'adigan 8 ga karrali eng katta bo'lak). Ikkinchisida `offset 1376`, MF yo'q, 52 bayt (20 + 32). tcpdump ikkinchi fragmentni ICMP deb tanimaydi (`ip-proto-1`): unda ICMP header yo'q. Quyida baytlarni ochamiz.

### Real fragment'larni o'qish

Shu ikki fragment'ning baytlari. Birinchi fragment 1396 baytdan faqat boshi (64 bayt) berilgan, ikkinchisi to'liq:

```net run
const frag1 = net.hex(`
45 00 05 74 e0 0e 20 00 3f 01 8a 28 c0 00 02 0a
c6 33 64 14 08 00 be 96 0c 9f 00 01 d4 63 21 6b
00 00 00 00 be dd 0d 00 00 00 00 00 10 11 12 13
14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 20 21 22 23`);
const frag2 = net.hex(`
45 00 00 34 e0 0e 00 ac 3f 01 ae bc c0 00 02 0a
c6 33 64 14 58 59 5a 5b 5c 5d 5e 5f 60 61 62 63
64 65 66 67 68 69 6a 6b 6c 6d 6e 6f 70 71 72 73
74 75 76 77`);

const rows = [frag1, frag2].map((b, i) => {
  const ip = net.ipv4.decode(b);
  return {
    fragment: i + 1,
    id: ip.id,
    MF: ip.flags.mf ? 1 : 0,
    DF: ip.flags.df ? 1 : 0,
    offsetField: ip.fragOffset,
    offsetBytes: ip.fragOffset * 8,
    dataLen: ip.totalLength - ip.headerLength,
    headerOk: ip.checksumOk,
  };
});
net.table(rows);

const first = net.ipv4.decode(frag1);
const icmp = net.icmp.decode(first.payload);
console.log("1-fragmentda ICMP header bor:", icmp.typeName, "id", icmp.id, "seq", icmp.seq);
const second = net.ipv4.decode(frag2);
console.log("2-fragment ma'lumotining boshi:", net.toHex(second.payload.subarray(0, 4)), "(ICMP header emas)");
console.log("asl datagram ma'lumoti:", rows[0].dataLen + rows[1].dataLen, "bayt");
```

```text
 fragment | id    | MF | DF | offsetField | offsetBytes | dataLen | headerOk
----------+-------+----+----+-------------+-------------+---------+----------
 1        | 57358 | 1  | 0  | 0           | 0           | 1376    | true
 2        | 57358 | 0  | 0  | 172         | 1376        | 32      | true
1-fragmentda ICMP header bor: echo request id 3231 seq 1
2-fragment ma'lumotining boshi: 58 59 5a 5b (ICMP header emas)
asl datagram ma'lumoti: 1408 bayt
```

`Fragment Offset` maydoni 172: 172 * 8 = 1376, ya'ni birinchi fragmentdagi ma'lumot uzunligiga teng. Ikkinchi fragment bu joydan boshlanadi. Asl datagram'ning ma'lumoti 1376 + 32 = 1408 bayt (8 bayt ICMP header va 1400 bayt ping ma'lumoti). Ikkinchi fragment ma'lumoti `58 59 5a ...` bilan boshlanadi: bu ping'ning to'ldiruvchi naqshi, ICMP header emas. Firewall faqat shu paketni ko'rsa, uning ICMP ekanini ham bilmaydi.

Fragmentatsiyaning narxini hisoblash oson. Bitta datagram `n` fragmentga bo'linadi, har fragment 1% ehtimol bilan yo'qolsa:

```net run
const mtu = 1500, header = 20, p = 0.01;
const perFragment = Math.floor((mtu - header) / 8) * 8;
const rows = [1400, 1480, 1481, 4000, 8000, 64000].map((data) => {
  const n = Math.ceil(data / perFragment);
  return { dataBytes: data, fragments: n, lossProb: +(1 - Math.pow(1 - p, n)).toFixed(4) };
});
net.table(rows);
```

```text
 dataBytes | fragments | lossProb
-----------+-----------+----------
 1400      | 1         | 0.01
 1480      | 1         | 0.01
 1481      | 2         | 0.0199
 4000      | 3         | 0.0297
 8000      | 6         | 0.0585
 64000     | 44        | 0.3574
```

1480 bayt hali bitta paketga sig'adi, 1481 bayt esa ikkita paket va yo'qolish ehtimoli deyarli ikki baravar. 64 KB datagram 44 fragmentga bo'linadi va 1% yo'qolishda har ikkinchi datagram yo'qoladi (hisob, real o'lchov emas).

### PMTUD: ICMP xabar bayt-bayt

Endi `DF=1` bilan 1400 baytlik ping. `r1` uni 1400 MTU'li link'ga sig'dira olmaydi va `a` ga ICMP xabar yuboradi:

```bash
ip netns exec l20a ping -c1 -M do -s 1400 198.51.100.20
ip netns exec l20a ip route get 198.51.100.20
ip netns exec l20a ping -c1 -M do -s 1400 198.51.100.20
```

```text
PING 198.51.100.20 (198.51.100.20) 1400(1428) bytes of data.
From 192.0.2.1 icmp_seq=1 Frag needed and DF set (mtu = 1400)

--- 198.51.100.20 ping statistics ---
1 packets transmitted, 0 received, +1 errors, 100% packet loss, time 0ms

198.51.100.20 via 192.0.2.1 dev v20a src 192.0.2.10 uid 0
    cache expires 599sec mtu 1400
PING 198.51.100.20 (198.51.100.20) 1400(1428) bytes of data.
ping: local error: message too long, mtu=1400

--- 198.51.100.20 ping statistics ---
1 packets transmitted, 0 received, +1 errors, 100% packet loss, time 0ms
```

Birinchi ping `r1` dan xabar oldi. Keyin route keshida `mtu 1400` paydo bo'ldi, ikkinchi ping esa endi tarmoqqa chiqmasdan, yadroning o'zidan `message too long` xatosini oldi. Haqiqiy kernel hisobi: 1400 ma'lumot + 8 ICMP + 20 IP = 1428 > 1400. Chegarani topish uchun `-s 1372` (1400 bayt paket) o'tadi, `-s 1373` o'tmaydi. Xabarning o'zi (tcpdump `-xx` dan, birinchi 56 bayt):

```net run
const msg = net.hex(`
45 c0 02 40 ce 94 00 00 40 01 25 5d c0 00 02 01
c0 00 02 0a 03 04 0e 51 00 00 05 78 45 00 05 94
00 00 40 00 40 01 49 17 c0 00 02 0a c6 33 64 14
08 00 53 9f 1b f1 00 01`);

const outer = net.ipv4.decode(msg);
console.log("tashqi paket:", outer.src, "->", outer.dst, outer.protocolName, "total", outer.totalLength, "ttl", outer.ttl);
const m = net.icmp.decode(outer.payload);
console.log("ICMP:", m.typeName, "type", m.type, "code", m.code, "next-hop MTU", m.mtu);

const inner = net.ipv4.decode(m.payload);
console.log("ichida tashlangan paket:", inner.src, "->", inner.dst, "total", inner.totalLength, "DF", inner.flags.df);
const innerIcmp = net.icmp.decode(inner.payload);
console.log("uning ICMP header'i:", innerIcmp.typeName, "id", innerIcmp.id, "seq", innerIcmp.seq);
```

```text
tashqi paket: 192.0.2.1 -> 192.0.2.10 ICMP total 576 ttl 64
ICMP: destination unreachable type 3 code 4 next-hop MTU 1400
ichida tashlangan paket: 192.0.2.10 -> 198.51.100.20 total 1428 DF true
uning ICMP header'i: echo request id 7153 seq 1
```

Tashqi paket `r1` dan (`192.0.2.1`) `a` ga. Xabar uzunligi 576 (`0x0240`): RFC 1812 dagi 576 baytlik chegara. `type 3 code 4`, offset 6 da `0x0578` = 1400. Ichida tashlangan paketning header'i bor: `DF=1`, manzil `198.51.100.20`, total 1428. Shu orqali yuboruvchi qaysi paket (va TCP bo'lsa qaysi ulanish) haqida gap ketayotganini topadi. Bu ushlashning ICMP checksum'i va ichki qism qisqartirilgani uchun (56 bayt) checksum tekshiruvi ko'rsatilmadi.

### Simulyatorda black hole

Simulyatorda ham xuddi shu mantiq: `r1 - r2` link MTU'si 1400, `ping` `DF` bilan. Ikkinchi variantda `r1 - a` linkida ICMP "unreachable" xabarlarini tashlaydigan filtr (`drop` funksiyasi) turadi: bu firewall'ni modellaydi.

```net run
function build(blackHole: boolean) {
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("a", { ip: "192.0.2.10/24", gateway: "192.0.2.1" });
  const r1 = sim.router("r1");
  const r2 = sim.router("r2");
  const b = sim.host("b", { ip: "198.51.100.20/24", gateway: "198.51.100.1" });
  // r1 -> a yo'nalishida (dir 1) ICMP "unreachable" xabarlarini tashlaydigan filtr
  const filter = blackHole ? { drop: (p: any, _n: number, dir: number) => dir === 1 && p.proto === "icmp" && p.data.type === "unreachable" } : {};
  sim.connect(a, r1, { delay: 1, ...filter }, { b: "192.0.2.1/24" });
  sim.connect(r1, r2, { delay: 5, mtu: 1400 }, { a: "203.0.113.1/24", b: "203.0.113.2/24" });
  sim.connect(r2, b, { delay: 1 }, { a: "198.51.100.1/24" });
  r1.route("198.51.100.0/24", "203.0.113.2");
  r2.route("192.0.2.0/24", "203.0.113.1");
  return { sim, a };
}

function probe(blackHole: boolean, size: number) {
  const { sim, a } = build(blackHole);
  let result = "javob yo'q (timeout)";
  a.ping("198.51.100.20", { size, df: true }, (r) => {
    result = `${r.type} from ${r.from}, rtt ${r.rtt} ms`;
  });
  sim.run({ until: 1000 });
  return result;
}

console.log("ICMP o'tadi,   size 1372:", probe(false, 1372));
console.log("ICMP o'tadi,   size 1400:", probe(false, 1400));
console.log("ICMP filtrlangan, size 1372:", probe(true, 1372));
console.log("ICMP filtrlangan, size 1400:", probe(true, 1400));
```

```text
ICMP o'tadi,   size 1372: echo-reply from 198.51.100.20, rtt 14 ms
ICMP o'tadi,   size 1400: unreachable from 192.0.2.1, rtt 2 ms
ICMP filtrlangan, size 1372: echo-reply from 198.51.100.20, rtt 14 ms
ICMP filtrlangan, size 1400: javob yo'q (timeout)
```

`size 1372` paketi 1400 baytga teng, sig'adi va ikkala holatda ham echo-reply keladi. `size 1400` filtrsiz holatda `r1` dan `unreachable` olinadi (2 ms: faqat `a - r1` linkining yo'li). Filtr bilan esa javob umuman yo'q: yuboruvchi paket nega yo'qolganini bilmaydi. Ping'ning kichik varianti o'tgani uchun "tarmoq ishlayapti" degan noto'g'ri xulosa osongina chiqadi. Eslatma: bu simulyatorda faqat `ping` `DF` bilan yuboradi; TCP segment'lari `DF` qo'ymaydi va PMTU'ga javob bermaydi, shuning uchun TCP black hole'ni quyida real asboblarda ko'ramiz.

### Real TCP black hole

Endi `b` da 300 KB fayl beradigan oddiy HTTP server va `a` da `curl`. `r1` va  ICMP type 3 code 4 ni tashlaydigan `nft` qoidasi:

```bash
ip netns exec l20s nft add table inet l20f
ip netns exec l20s nft add chain inet l20f out '{ type filter hook output priority 0; }'
ip netns exec l20s nft add rule inet l20f out icmp type destination-unreachable icmp code frag-needed drop
ip netns exec l20a curl -s -o /dev/null -w "kichik: %{size_download} bayt, %{time_total} s\n" --max-time 4 http://198.51.100.20:8020/l20-s.txt
ip netns exec l20a curl -s -o /dev/null -w "katta: %{size_download} bayt, %{time_total} s\n" --max-time 4 http://198.51.100.20:8020/l20-big.bin
```

```text
kichik: 677 bayt, 0.001318 s
katta: 0 bayt, 4.002836 s
```

Server `b` dan `a` ga ketayotgan katta segment'lar 1400 MTU'li link'ga `r2` orqali kirmoqchi bo'ladi, shuning uchun ICMP xabarni `r2` yuboradi va qoida ham `r2` da. Har sinovdan oldin ikkala tomonda `ip route flush cache` qilindi, aks holda eski PMTU keshi natijani buzadi. 677 baytlik javob o'tdi, 300 KB lik javob esa 4 soniyada bitta bayt ham bermadi. Server tomonda `tcpdump` nima ko'rishini ko'ramiz (ushlash uchun `b` da ikkinchi nusxa server, 8021 port, yurgizilgan):

```bash
tcpdump -nn -ttt -r l20.pcap 'tcp[tcpflags] & tcp-syn != 0 or (src port 8021 and greater 1400)'
```

```text
00:00:00.000000 IP 192.0.2.10.39864 > 198.51.100.20.8021: Flags [S], seq 1415829582, win 64240, options [mss 1460,sackOK,TS val 1386391259 ecr 0,nop,wscale 10], length 0
00:00:00.000016 IP 198.51.100.20.8021 > 192.0.2.10.39864: Flags [S.], seq 631631877, ack 1415829583, win 65160, options [mss 1460,sackOK,TS val 8263474 ecr 1386391259,nop,wscale 10], length 0
00:00:00.003863 IP 198.51.100.20.8021 > 192.0.2.10.39864: Flags [P.], seq 206:7446, ack 93, win 64, options [nop,nop,TS val 8263478 ecr 1386391263], length 7240
00:00:00.000024 IP 198.51.100.20.8021 > 192.0.2.10.39864: Flags [P.], seq 7446:14686, ack 93, win 64, options [nop,nop,TS val 8263478 ecr 1386391263], length 7240
00:00:00.000036 IP 198.51.100.20.8021 > 192.0.2.10.39864: Flags [.], seq 14686:16134, ack 93, win 64, options [nop,nop,TS val 8263478 ecr 1386391263], length 1448
00:00:00.006519 IP 198.51.100.20.8021 > 192.0.2.10.39864: Flags [.], seq 16134:17582, ack 93, win 64, options [nop,nop,TS val 8263485 ecr 1386391263], length 1448
00:00:00.207859 IP 198.51.100.20.8021 > 192.0.2.10.39864: Flags [.], seq 206:1654, ack 93, win 64, options [nop,nop,TS val 8263693 ecr 1386391263], length 1448
00:00:00.428044 IP 198.51.100.20.8021 > 192.0.2.10.39864: Flags [.], seq 206:1654, ack 93, win 64, options [nop,nop,TS val 8264121 ecr 1386391263], length 1448
00:00:00.828041 IP 198.51.100.20.8021 > 192.0.2.10.39864: Flags [.], seq 206:1654, ack 93, win 64, options [nop,nop,TS val 8264949 ecr 1386391263], length 1448
00:00:01.667951 IP 198.51.100.20.8021 > 192.0.2.10.39864: Flags [.], seq 206:1654, ack 93, win 64, options [nop,nop,TS val 8266617 ecr 1386391263], length 1448
```

Handshake'da ikkala tomon `mss 1460` e'lon qildi: ikkalasining interfeysi 1500 va ular yo'ldagi 1400 linkdan bexabar. `206:7446` va undan keyingi satrlardagi 7240 baytli "paketlar" aslida yadro segmentatsiyani (GSO) hali bajarmagan katta bufer: tcpdump ularni NIC'dan oldin ko'radi. Muhimi `seq 206:1654` (1448 bayt): u 0.21, 0.43, 0.83, 1.67 soniyada qayta yuborilmoqda, har safar oraliq ikki baravar (RTO exponential backoff, 44-darsda). Segment har safar 1448 + 12 (timestamp) + 40 = 1500 bayt, `DF=1`, va `r1`dan keyingi link'ga sig'maydi. Birinchi 206 bayt (HTTP javob header'i) o'tdi, chunki u kichik edi.

### Tuzatish: MSS clamping va PLPMTUD

`r2` da forwarding zanjirida SYN paketlarning MSS'ini route MTU'siga moslab o'zgartiramiz:

```bash
ip netns exec l20s nft add chain inet l20f clampc '{ type filter hook forward priority 0; }'
ip netns exec l20s nft add rule inet l20f clampc tcp flags syn tcp option maxseg size set rt mtu
ip netns exec l20a curl -s -o /dev/null -w "%{size_download} bayt, %{time_total} s\n" --max-time 4 http://198.51.100.20:8021/l20-big.bin
ip netns exec l20b tcpdump -nn -r l20.pcap 'tcp[tcpflags] & tcp-syn != 0'
```

```text
IP 192.0.2.10.41782 > 198.51.100.20.8021: Flags [S], seq 2919766340, win 64240, options [mss 1360,sackOK,TS val 3636330162 ecr 0,nop,wscale 10], length 0
IP 198.51.100.20.8021 > 192.0.2.10.41782: Flags [S.], seq 1317157717, ack 2919766341, win 65160, options [mss 1460,sackOK,TS val 863377414 ecr 3636330162,nop,wscale 10], length 0
```

`curl` 300000 baytni 0.003 s da yuklab oldi (avval 4 soniya qotgan edi). `b` ga yetib kelgan SYN'da `mss 1360` (1400 - 40): clamping `a` ning 1460 qiymatini o'zgartirdi, shuning uchun server 1360 baytdan katta segment yubormaydi. ICMP hali ham tashlanayapti, lekin endi unga ehtiyoj yo'q. Ikkinchi yechim: clamping'ni olib tashlab `b` da `sysctl -w net.ipv4.tcp_mtu_probing=1` qilib, shu yuklashni takrorlaymiz. Bu holatda ulanish qotib turadi, TCP bir necha qayta yuborishdan keyin black hole'ni sezib, kichikroq segment bilan sinaydi va yuklash 6.5 soniyada tugadi (shu muhitda bitta o'lchov). Narxi - bir necha soniya qotish.

### Mashq: fragmentation

`fragment(packet, mtu)` funksiyasini yozing. U IPv4 paketni (header + ma'lumot, options'siz) berilgan MTU'ga sig'adigan fragment'larga bo'ladi.

```net run
// IPv4 paketni (header 20 bayt, options yo'q) mtu ga sig'adigan fragmentlarga bo'ladi.
// Sig'sa va DF=0 bo'lsa: [packet]. DF=1 va sig'masa: null.
function fragment(packet: Uint8Array, mtu: number): Uint8Array[] | null {
  // TODO: har fragmentga floor((mtu - 20) / 8) * 8 bayt ma'lumot, offset 8 baytlik birlikda,
  // oxirgisidan tashqari hammasida MF=1 (asl paketda MF bor bo'lsa, oxirgisida ham qoladi).
  return [packet];
}

const original = net.ipv4.encode({ id: 7, ttl: 64, protocol: 17, src: "192.0.2.10", dst: "198.51.100.20", payload: new Uint8Array(3980).fill(0xab) });
const parts = fragment(original, 1500);
console.log("fragmentlar soni:", parts ? parts.length : null);
if (parts) for (const p of parts) {
  const ip = net.ipv4.decode(p);
  console.log("offset", ip.fragOffset, "MF", ip.flags.mf, "data", ip.totalLength - ip.headerLength);
}
```

```net test
const mk = (len: number, o: { id?: number; df?: boolean; mf?: boolean; fragOffset?: number } = {}) =>
  net.ipv4.encode({ id: 9, ttl: 60, protocol: 17, src: "10.0.0.1", dst: "10.0.1.1", payload: Uint8Array.from({ length: len }, (_, i) => i & 255), ...o });
const dec = (list: Uint8Array[]) => list.map((p) => net.ipv4.decode(p));
const joined = (list: Uint8Array[]) => net.concat(...dec(list).map((d) => d.payload));

check("3960 bayt ma'lumot MTU 1500 da uch fragment: 1480, 1480, 1000", () => {
  const f = fragment(mk(3960), 1500);
  return !!f && f.length === 3 && dec(f).map((d) => d.totalLength - 20).join() === "1480,1480,1000";
});
check("offset 8 baytlik birlikda, MF oxirgisidan tashqari hammasida", () => {
  const f = fragment(mk(3960), 1500);
  if (!f) return false;
  const d = dec(f);
  return d.map((x) => x.fragOffset).join() === "0,185,370" && d.map((x) => +x.flags.mf).join() === "1,1,0";
});
check("header checksum har fragmentda to'g'ri, id va manzillar saqlanadi", () => {
  const f = fragment(mk(1000, { id: 4242 }), 400);
  return !!f && f.length > 1 && dec(f).every((d) => d.checksumOk && d.id === 4242 && d.src === "10.0.0.1" && d.dst === "10.0.1.1");
});
check("fragmentlar birlashganda asl ma'lumot chiqadi (MTU 576)", () => {
  const orig = mk(1000);
  const f = fragment(orig, 576);
  return !!f && f.length === 2 && net.toHex(joined(f)) === net.toHex(net.ipv4.decode(orig).payload);
});
check("DF=1 va sig'masa null, sig'sa o'zgarmaydi", () => {
  const big = mk(2000, { df: true });
  const small = mk(500, { df: true });
  const f = fragment(small, 1500);
  return fragment(big, 1500) === null && !!f && f.length === 1 && net.toHex(f[0]) === net.toHex(small);
});
check("fragmentni qayta bo'lish: asl offset va MF saqlanadi", () => {
  const piece = mk(1480, { mf: true, fragOffset: 185 });
  const f = fragment(piece, 1000);
  if (!f) return false;
  const d = dec(f);
  return d.length === 2 && d.map((x) => x.fragOffset).join() === "185,307" && d.map((x) => +x.flags.mf).join() === "1,1";
});
```

Starter paketni bo'lmasdan qaytaradi, shuning uchun testlar o'tmaydi. Har fragmentga sig'adigan ma'lumot hajmini 8 ga karrali qilib hisoblang, offset'ni asl offset'ga qo'shib boring va oxirgi fragmentda `MF` asl paketdagidek qolishini unutmang.

## Qachon qo'llamaslik kerak

- **"ICMP xavfli, hammasini bloklaymiz."** Eng keng tarqalgan sabab black hole'ning. ICMP echo'ni cheklash mumkin, lekin type 3 (ayniqsa code 4), type 11 va (IPv6'da) Packet Too Big ruxsat etilishi kerak. Tezlikni cheklash (rate limit) bloklashdan yaxshi.
- **`DF` ni o'chirib qo'yish yechim emas.** PMTUD'dan voz kechib fragmentation'ga o'tish yo'qolish va firewall muammolarini qaytaradi. Linux'da `ip_no_pmtu_disc` ni yoqish kamdan-kam hollarda oqlanadi.
- **MTU'ni "xavfsizlik uchun" kamaytirish.** Hamma interfeysni 1280 ga tushirish black hole'ni yashirishi mumkin, lekin har paketda header ulushini oshiradi (1-darsdagi kichik paketlar muammosi).
- **MSS clamping hamma narsani hal qiladi degan tasavvur.** U faqat TCP'ga ta'sir qiladi. UDP (DNS, QUIC, VPN) va tunnel ichidagi UDP baribir kattaroq paket yuborishi mumkin. Noto'g'ri tanlangan qiymat esa throughput'ni sababsiz kamaytiradi. `rt mtu` kabi yo'lga bog'langan qiymat qo'lda tanlanganidan ishonchliroq.
- **UDP ilovasida katta datagram.** 1472 baytdan katta UDP datagram Ethernet'da fragmentation'ga olib keladi (1500 - 20 IP - 8 UDP). Ilova o'zi o'lchamni cheklashi yoki DPLPMTUD kabi mexanizm ishlatishi kerak (37-darsda UDP).
- **Fragmentation'ning o'zi nosozlik emas.** Ba'zan u zararsiz: kam uchraydigan katta datagram, ishonchli ichki tarmoq. Muammo uning ommaviy va ko'rinmas bo'lishida.

## Production'da

- **Sezish**: "kichik so'rovlar o'tadi, katta javob qotadi" alomati. `ping -M do -s N <host>` bilan `N` ni o'zgartirib yo'l MTU'sini toping: o'tadigan eng katta `N` + 28 = path MTU. Bu chiqish `Frag needed` yoki `message too long` bersa, PMTUD ishlayapti; shunchaki timeout bersa, black hole.
- **ICMP'ni ko'rish**: `tcpdump -nn -i <if> 'icmp[icmptype] == 3 and icmp[icmpcode] == 4'` (99-darsda tcpdump filtrlari). Server tomonda va firewall'da shu paketlar keladimi tekshiring.
- **Yadroning kesh holati**: `ip route get <manzil>` chiqishidagi `mtu` va `expires`; `ss -ti` ulanish uchun `pmtu` va `mss` (misol: `mss:1448 pmtu:1500`).
- **Hisoblagichlar**: `nstat -az IpFragOKs IpFragCreates IpFragFails IpReasmReqds IpReasmOKs IpReasmFails`. `IpFragFails` o'sishi router `DF` sababli paketni bo'laklay olmaganini (shu paytda ICMP yuboriladi), `IpReasmFails` o'sishi yig'ilmay qolgan datagram'larni bildiradi.
- **Sozlash**: ICMP code 4 ni firewall'da ochish (asosiy); tunnel va VPN interfeyslarida MTU'ni to'g'ri qo'yish; chekka router'da MSS clamping; ilovalar uchun `tcp_mtu_probing=1` (yoki tunnel orqali ishlovchi serverlarda `2`, `tcp_base_mss` bilan).
- **Kubernetes va bulut**: overlay tarmoqlar har paketga header qo'shadi va pod MTU'si host MTU'sidan kichik bo'lishi kerak (96-97-darslar). Noto'g'ri MTU aynan shu black hole alomatini beradi.

## Xulosa

- Router `DF=0` paketni link MTU'siga sig'adigan fragment'larga bo'ladi, qabul qiluvchi ularni `Identification`, `MF` va `Fragment Offset` (8 baytlik birlikda) bo'yicha yig'adi. Fragment'larga bo'lingan datagram bitta fragment yo'qolsa butunlay yo'qoladi.
- Faqat birinchi fragmentda transport header bor, shuning uchun firewall va NAT fragment'lar bilan qiyinchilikka uchraydi.
- PMTUD (RFC 1191): paket `DF=1` bilan yuboriladi, sig'maganda router ICMP type 3 code 4 va Next-Hop MTU qaytaradi, yuboruvchi qiymatni keshlaydi va MSS'ni kamaytiradi.
- Agar ICMP yo'lda tashlansa, PMTUD black hole paydo bo'ladi: kichik paketlar o'tadi, katta TCP segment'lari RTO backoff bilan qayta yuboriladi va ulanish qotadi.
- Tuzatish: ICMP code 4 ni ochish, MSS clamping yoki PLPMTUD (`tcp_mtu_probing`, DPLPMTUD, RFC 8899).
- Diagnostika: `ping -M do -s N`, `ip route get`, `ss -ti`, `nstat` va ICMP code 4 ni ushlaydigan `tcpdump` filtri.
