---
n: 27
slug: ipv6-amaliyot
title: "IPv6 amaliyoti: NDP, SLAAC, dual stack, Happy Eyeballs"
summary: "IPv6 host tarmoqqa DHCP'siz qanday ulanadi va ilova qaysi manzilga ulanadi. NDP (Neighbor Solicitation va Advertisement ARP o'rnida, solicited-node multicast), Duplicate Address Detection, Router Advertisement va SLAAC (prefix, L va A bayroqlari, lifetime, EUI-64 va vaqtinchalik manzillar), M va O bayroqlari va DHCPv6, dual stack, ICMPv6 va Packet Too Big, Happy Eyeballs (RFC 8305) va Node.js autoSelectFamily. NS, NA va RA xabarlari laboratoriyada bayt-bayt yig'iladi va tshark bilan tekshiriladi, Happy Eyeballs namespace'da real Node.js bilan o'lchanadi."
duration: 55
sources:
  - id: rfc4861
    note: "4.1-4.4 (RS, RA, NS, NA formatlari va ICMPv6 turlari 133-136), 4.6.2 (Prefix Information: L va A bayroqlari, lifetime'lar), M va O bayroqlari, Hop Limit 255 talabi, 7.3 (Neighbor Cache holatlari va NUD), 10-bo'lim (protokol konstantalari: REACHABLE_TIME, RETRANS_TIMER, MAX_RTR_SOLICITATIONS)"
  - id: rfc4862
    note: "SLAAC: tentative manzil va Duplicate Address Detection (DupAddrDetectTransmits default 1), prefix lifetime'lar va 2 soatlik qoida, link-local manzil"
  - id: rfc8305
    note: "Happy Eyeballs v2: Resolution Delay 50 ms, Connection Attempt Delay 250 ms (minimum 100 ms, maksimum 2 s), manzillarni tartiblash va familiyalarni navbatlash"
  - id: rfc4443
    note: "ICMPv6 turlari: 1-4 xato xabarlari (Destination Unreachable, Packet Too Big, Time Exceeded, Parameter Problem), 128 va 129 echo, xato xabarlarini rate limit qilish"
quiz:
  - q: "Host B ning link-local manzili `fe80::ff:fe00:2702`. Host A uning MAC manzilini bilish uchun Neighbor Solicitation yuboradi. Paket qaysi manzillarga ketadi?"
    options:
      - "IP manzil `ff02::1` (barcha host'lar), Ethernet `ff:ff:ff:ff:ff:ff`: IPv4'dagi ARP kabi broadcast"
      - "IP manzil `fe80::ff:fe00:2702` unicast, Ethernet manzili noma'lum bo'lgani uchun broadcast"
      - "IP manzil `ff02::1:ff00:2702` (solicited-node multicast), Ethernet `33:33:ff:00:27:02`: faqat quyi 24 biti mos host'lar qabul qiladi"
      - "IP manzil `ff02::2` (barcha router'lar), chunki MAC'ni router biladi"
    answer: 2
    explain: "NS target manzilning quyi 24 biti bilan hosil qilingan solicited-node multicast manziliga yuboriladi; Ethernet manzili `33:33` va IP manzilning oxirgi 4 bayti. Shu sababli ko'p host NS'ni umuman ko'rmaydi: ARP broadcast'i esa link'dagi har host'ni uyg'otadi. IPv6'da broadcast yo'q, `ff02::2` router'lar uchun."
  - q: "Linux host RA'dan `2001:db8:27::/64` prefiksini oldi (`A=1`, `L=1`) va `ip addr` da yangi manzilni `tentative` holatda ko'rdi. Bu manzil nega hali ishlatilmayapti?"
    options:
      - "RA'ning Router Lifetime'i hali tugamagan"
      - "DHCPv6 serveridan tasdiq kutilmoqda, chunki RA faqat tavsiya beradi"
      - "Hop Limit 255 emas, shuning uchun host RA'ni qabul qilmadi"
      - "Duplicate Address Detection ketmoqda: host manzilni ishlatishdan oldin NS yuborib, boshqa host'da shu manzil yo'qligini tekshiradi; javob kelmasa manzil preferred bo'ladi"
    answer: 3
    explain: "SLAAC'da manzil avval tentative (RFC 4862): DAD paytida u faqat NS/NA uchun ishlatiladi. DAD NS'ning manbasi `::`, manzili esa tekshirilayotgan manzilning solicited-node multicast'i. `DupAddrDetectTransmits` default 1, ya'ni bitta NS va RetransTimer (1 soniya) kutish. A bayrog'i 1 bo'lgani uchun DHCPv6 shart emas."
  - q: "Ilova `example.com` ga ulanyapti. AAAA yozuvi bor, lekin IPv6 yo'li SYN'larni jimgina tashlaydi (firewall). Node.js 22 da `net.connect` odatda necha millisekundda ulanadi va nega?"
    options:
      - "250 ms dan sezilarli tezroq emas: `autoSelectFamily` (default true) birinchi urinish tugamasdan, 250 ms keyin keyingi manzilga parallel urinadi va birinchi muvaffaqiyatli ulanish yutadi"
      - "131 soniya atrofida: SYN qayta yuborishlar tugamaguncha keyingi manzilga o'tilmaydi"
      - "Hech qachon ulanmaydi: Node.js faqat birinchi manzilni sinaydi"
      - "Darhol: DNS faqat A yozuvi qaytaradi"
    answer: 0
    explain: "Node 20 dan `autoSelectFamily` default true, `autoSelectFamilyAttemptTimeout` default 250 ms (RFC 8305 Connection Attempt Delay tavsiyasi bilan mos). Laboratoriyada shu muhitda: javobsiz manzil va ishlaydigan manzil bilan ulanish 260 ms atrofida bo'ldi; opsiya o'chirilsa 3 soniyadan keyin ham ulanmadi. 131 soniya Linux'ning SYN timeout'i va faqat bitta manzilga urinish bo'lganda ko'rinadi."
  - q: "Mijozlar IPv6'ga o'tgach, ba'zi HTTPS so'rovlar katta javobda qotib qolmoqda, kichiklari ishlaydi. Firewall ICMPv6'ni butunlay tashlaydi. Nega aynan shu belgi?"
    options:
      - "ICMPv6 faqat ping uchun kerak, qotishning IPv6 bilan aloqasi yo'q"
      - "Katta paket yo'ldagi link MTU'dan oshganda router uni tashlab Packet Too Big yuboradi; firewall uni o'tkazmasa yuboruvchi MTU'ni bilmaydi va qayta yuboraveradi (PMTUD black hole)"
      - "IPv6'da MTU yo'q, qotishning sababi TCP'da"
      - "Router katta paketni fragmentlaydi, firewall esa fragmentlarni tashlaydi"
    answer: 1
    explain: "IPv6 router'lari fragmentlamaydi (26-dars): yagona signal Packet Too Big (ICMPv6 tur 2). NDP ham ICMPv6 ustida, shuning uchun ICMPv6'ni to'liq to'sish nafaqat PMTUD, balki manzil aniqlashni ham buzadi. Kichik javoblar MTU'ga sig'adi va ishlaydi, shuning uchun belgi 'faqat katta javob'."
  - q: "RA'da `M=0`, `O=1`, prefiks `A=1`. Host manzilni qanday oladi va DNS server qayerdan?"
    options:
      - "Manzil DHCPv6'dan, DNS ham DHCPv6'dan"
      - "Manzil SLAAC bilan prefix va o'z IID'sidan hosil qilinadi, DNS kabi boshqa sozlamalar uchun stateless DHCPv6'ga murojaat qilinadi"
      - "Manzil va DNS ham RA'dan: DHCP kerak emas"
      - "Manzil statik, M va O faqat router uchun"
    answer: 1
    explain: "A=1: prefiks SLAAC uchun, manzilni host o'zi tuzadi. M=0: manzil DHCPv6'dan emas. O=1: boshqa sozlamalar (DNS) DHCPv6 (Information-request) orqali. RA'ga DNS ni kiritish ham mumkin (alohida option), lekin bu RA'dagi M va O ma'nosini o'zgartirmaydi."
  - q: "Quyidagilardan qaysi biri Happy Eyeballs (RFC 8305) uchun to'g'ri?"
    options:
      - "IPv6 ishlamasa ilova 2 daqiqa kutib IPv4'ga o'tadi, bu normal"
      - "Mijoz AAAA javobi A dan keyin 50 ms ichida kelsa IPv6 bilan boshlaydi, aks holda kutmasdan IPv4 bilan; ulanish urinishlari orasidagi 250 ms'lik kechikish bilan parallel boshlanadi va birinchi yutgan ulanish qoladi"
      - "IPv6 yutadi, chunki u har doim tezroq"
      - "Mijoz ikkala protokolda ham bir vaqtda ulanadi va ikkalasini ham ochiq qoldiradi"
    answer: 1
    explain: "Resolution Delay 50 ms va Connection Attempt Delay 250 ms tavsiya qilinadi (RFC 8305 4 va 5-bo'limlar). Yutmagan urinishlar yopiladi. Ketma-ket yondashuvda esa blackhole'li IPv6 SYN timeout'i (Linux'da hujjatga ko'ra 131 soniya) davomida foydalanuvchi kutadi: laboratoriya modelida 302 ms ga qarshi 131 052 ms."
  - q: "Host RA olgach manzilni qanday hosil qiladi va MAC o'zgarsa nima bo'ladi (EUI-64 bilan)?"
    options:
      - "Manzil DHCPv6 serveri bergan ro'yxatdan olinadi, MAC o'zgarsa ham o'zgarmaydi"
      - "Prefiks va tasodifiy 64 bit; MAC hech qachon ishlatilmaydi"
      - "Faqat prefiks, IID har doim `::1`"
      - "Prefiks va MAC'dan hosil qilingan 64 bitli IID (ff:fe qo'shiladi, u/l bit teskarilanadi); MAC o'zgarsa manzil ham o'zgaradi va u bir qurilmani turli tarmoqlarda kuzatishga imkon beradi, shuning uchun hozir odatda opaque yoki vaqtinchalik IID ishlatiladi"
    answer: 3
    explain: "Modified EUI-64 (RFC 4291) manzilni MAC'dan chiqaradi. Bu qurilmani tarmoqlar orasida kuzatishga imkon bergani uchun zamonaviy tizimlar stable opaque IID (RFC 7217) va vaqtinchalik manzillar (RFC 8981: valid 2 kun, preferred 1 kun default) ishlatadi. Tasodifiy IID'ning o'zi xos variant, lekin birinchi variant DHCPv6 haqida, uchinchisi esa SLAAC'ga zid."
task:
  title: "SLAAC manzili va solicited-node multicast"
  prompt: |
    Ikki funksiya yozing.

    - `slaacAddress(prefix, mac)`: `prefix` /64 prefiks (masalan `"2001:db8:27::"`), `mac` MAC manzil. Modified EUI-64 bilan SLAAC manzilini hosil qilib, kanonik (`net.ipv6.format`) satr sifatida qaytaring. IID: MAC'ning birinchi baytining `0x02` biti teskarilanadi, o'rtaga `ff:fe` qo'shiladi. Prefiksning faqat birinchi 64 biti ishlatiladi.
    - `solicitedNode(addr)`: unicast manzilning solicited-node multicast manzili `ff02::1:ffXX:XXXX`, bunda `XX:XXXX` manzilning oxirgi 24 biti.
    - Testlar boshqa MAC va prefikslar bilan ham tekshiradi, shu jumladan MAC'ning u/l biti 0 va 1 bo'lgan holatlarini.
  lang: ts
  starter: |
    // RA'dagi /64 prefix va MAC manzildan SLAAC (Modified EUI-64) manzilini hisoblaydi.
    function slaacAddress(prefix: string, mac: string): string {
      const p = net.ipv6.parse(prefix); // faqat birinchi 64 bit ishlatiladi
      const m = Array.from(net.mac.parse(mac));
      // TODO: IID = m[0]^0x02, m[1], m[2], 0xff, 0xfe, m[3], m[4], m[5]  (u/l bitni teskarilang, o'rtaga ff:fe qo'shing)
      const iid = [m[0], m[1], m[2], m[3], m[4], m[5], 0, 0];
      return net.ipv6.format(Uint8Array.from([...p.subarray(0, 8), ...iid]));
    }

    // Unicast manzilning solicited-node multicast manzili: ff02::1:ffXX:XXXX (manzilning oxirgi 24 biti).
    function solicitedNode(addr: string): string {
      const b = net.ipv6.parse(addr);
      // TODO: ff02:0:0:0:0:1:ff + oxirgi 3 bayt
      return "ff02::1";
    }

    console.log(slaacAddress("2001:db8:27::", "02:00:00:00:27:01"));
    console.log(solicitedNode("fe80::ff:fe00:2702"));
  solution: |
    // RA'dagi /64 prefix va MAC manzildan SLAAC (Modified EUI-64) manzilini hisoblaydi.
    function slaacAddress(prefix: string, mac: string): string {
      const p = net.ipv6.parse(prefix); // faqat birinchi 64 bit ishlatiladi
      const m = Array.from(net.mac.parse(mac));
      const iid = [m[0] ^ 0x02, m[1], m[2], 0xff, 0xfe, m[3], m[4], m[5]];
      return net.ipv6.format(Uint8Array.from([...p.subarray(0, 8), ...iid]));
    }

    // Unicast manzilning solicited-node multicast manzili: ff02::1:ffXX:XXXX (manzilning oxirgi 24 biti).
    function solicitedNode(addr: string): string {
      const b = net.ipv6.parse(addr);
      return net.ipv6.format(Uint8Array.from([0xff, 0x02, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0x01, 0xff, b[13], b[14], b[15]]));
    }

    console.log(slaacAddress("2001:db8:27::", "02:00:00:00:27:01"));
    console.log(solicitedNode("fe80::ff:fe00:2702"));
  solutionNotes: |
    - Modified EUI-64: MAC 48 bit, IID 64 bit. O'rtaga `ff:fe` qo'yiladi va birinchi baytning 7-biti (universal/local, qiymat `0x02`) teskarilanadi: `m[0] ^ 0x02`. Shuning uchun `02:...` MAC'dan `00...` IID, `00:...` dan esa `02...` chiqadi.
    - `net.ipv6.format` natijani RFC 5952 bo'yicha qisqartiradi, shuning uchun `0000:00ff:fe00:2701` o'rniga `::ff:fe00:2701` chiqadi: satr bilan solishtirganda doim kanonik shaklga keltiring.
    - Prefiks parametridagi 64 bitdan keyingi bitlar tashlanadi, chunki /64 prefiks bilan SLAAC faqat birinchi 8 baytni oladi.
    - Solicited-node manzili: 12 baytlik qat'iy qism `ff02::1:ff` va manzilning oxirgi 3 bayti. Shuning uchun turli manzillar bitta multicast guruhiga tushishi mumkin (odatda tarmoqda ularning soni kam).
  checklist:
    - "MAC birinchi baytining `0x02` biti teskarilanadi"
    - "`ff:fe` MAC'ning o'rtasiga qo'yiladi (3 bayt, `ff fe`, 3 bayt)"
    - "Prefiksning birinchi 8 bayti ishlatiladi"
    - "Solicited-node manzili manzilning oxirgi 3 baytidan hosil qilinadi"
    - "Natija `net.ipv6.format` bilan kanonik shaklda"
---

## Muammo

Yangi Kubernetes tuguni ulandi. IPv6-only subnet'da DHCP server yo'q, lekin tugun bir necha soniyada global manzilga, default route'ga va DNS'ga ega bo'ldi. Boshqa safar `ip neigh` da `FAILED` yozuvlari ko'rinadi, `arping` esa IPv6 bilan ishlamaydi. Uchinchi holat: API klienti dual stack hostga ulanadi, firewall IPv6 SYN'larni jim tashlaydi va ilovada ba'zan 130 soniyalik "qotish" ko'rinadi: bu runtime versiyasi va sozlamasiga bog'liq.

26-darsda IPv6 manzil va header'ni ko'rdik. Bu darsda ular qanday ishlatilishini o'rganamiz: manzilni kim beradi (SLAAC va DHCPv6), host qo'shnining MAC manzilini qanday topadi (NDP, ARP o'rnida) va ilova IPv6 va IPv4 manzillar orasidan qanday tanlaydi (dual stack va Happy Eyeballs).

## Asosiy g'oya

### NDP: ARP o'rnini bosuvchi

**NDP** (Neighbor Discovery Protocol, RFC 4861) ICMPv6 ustida ishlaydigan xabarlar to'plami. U IPv4'da ARP (10-dars), router topish va redirect qiladigan ishlarning hammasini bajaradi. Beshta xabar ICMPv6 turlari 133-137:

| Tur | Nomi | Vazifasi |
|---|---|---|
| 133 | Router Solicitation (RS) | host "router bormi?" deb so'raydi |
| 134 | Router Advertisement (RA) | router prefiks, default route va parametrlarni e'lon qiladi |
| 135 | Neighbor Solicitation (NS) | "bu IP kimda, MAC'ing nima?" (ARP request) |
| 136 | Neighbor Advertisement (NA) | "bu IP menda, MAC'im shu" (ARP reply) |
| 137 | Redirect | router "bu manzilga to'g'ridan-to'g'ri yuboring" deydi |

Hamma NDP xabarlari **Hop Limit 255** bilan yuboriladi va qabul qiluvchi 255 emasligini ko'rsa tashlaydi: router'dan o'tgan paketning Hop Limit'i 255 bo'lolmaydi, demak xabar aynan shu link'dan, uzoqdagi hujumchidan emas (RFC 4861).

### ARP'dan farqi: solicited-node multicast

ARP request butun link'ga broadcast qilinadi va har host uni qayta ishlashga majbur. IPv6'da broadcast yo'q. NS maqsad manzilning **solicited-node multicast** manziliga yuboriladi: `ff02::1:ff` + target manzilning oxirgi 24 biti (RFC 4291). Ethernet manzili `33:33` + IP manzilning oxirgi 4 bayti (RFC 2464). Har interfeys o'z unicast manzillari uchun shu guruhlarga a'zo bo'ladi, shuning uchun NS'ni faqat quyi 24 biti mos host'lar qabul qiladi: boshqalarning tarmoq kartasi paketni protsessorga ham ko'tarmaydi. NS ichida so'rovchining MAC manzili (source link-layer address option) bor, shuning uchun javob unicast bo'ladi va qo'shni ham so'rovchining MAC'ini o'rganadi.

### Neighbor cache va NUD

Javob **neighbor cache**'ga yoziladi (Linux'da `ip -6 neigh`). Yozuv holatlari (RFC 4861 7.3): `INCOMPLETE` (NS yuborildi, javob kutilmoqda), `REACHABLE` (yaqinda tasdiqlangan), `STALE` (REACHABLE_TIME o'tdi, lekin foydalanilmagan, paket ketsa tekshiriladi), `DELAY` (STALE yozuvdan paket yuborildi, yuqori qatlam tasdig'i uchun 5 soniya kutiladi) va `PROBE` (unicast NS bilan tekshirilmoqda). Bu **NUD** (Neighbor Unreachability Detection): ARP'da yo'q bo'lgan mexanizm, qo'shni haqiqatan ham yetib borilishini aniqlaydi. Konstantalar: REACHABLE_TIME 30 000 ms, RETRANS_TIMER 1000 ms, MAX_MULTICAST_SOLICIT 3, DELAY_FIRST_PROBE_TIME 5 soniya (RFC 4861 10-bo'lim; mutlaq qiymatlar Linux'da `ip -6 neigh` va sysctl'lar bilan sozlanadi).

### SLAAC: manzilni host o'zi tuzadi

**SLAAC** (Stateless Address Autoconfiguration, RFC 4862) serverda holat saqlamaydi. Jarayon:

1. Interfeys ko'tarilganda host link-local manzil (`fe80::/64` + IID) tuzadi.
2. Manzil tentative holatda: avval **DAD** (Duplicate Address Detection) o'tkaziladi. Host NS yuboradi: manba `::` (manzil hali yo'q), maqsad shu tekshirilayotgan manzilning solicited-node multicast'i. Javob (NA) kelsa manzil band: ishlatilmaydi. `DupAddrDetectTransmits` default 1: bitta NS va RetransTimer (1 soniya) kutish.
3. Host Router Solicitation yuboradi (`ff02::2` ga, odatda 4 soniya oraliq bilan 3 marta, RFC 4861 10-bo'lim) yoki router'ning davriy RA'sini kutadi (router sozlamasi MaxRtrAdvInterval default 600 soniya).
4. **RA** da: default router (Router Lifetime), hop limit, **M** va **O** bayroqlari, MTU option va **Prefix Information** option: prefix uzunligi, **L** bayrog'i (shu prefiks on-link), **A** bayrog'i (SLAAC uchun ishlatish mumkin), valid lifetime va preferred lifetime.
5. `A=1` va prefiks /64 bo'lsa host prefiks + o'z IID'sidan global manzil tuzadi, DAD qiladi va ishlata boshlaydi.

Lifetime'lar manzilning umrini belgilaydi: preferred tugagach manzil deprecated (eski ulanishlar ishlayveradi, yangi ulanishlar boshqa manzil tanlaydi), valid tugagach o'chadi. Himoya qoidasi (RFC 4862): soxta RA bilan prefiksni darhol "o'ldirib" bo'lmaydi, valid lifetime 2 soatdan kamga tushirilmaydi (RA autentifikatsiya qilinmagan bo'lsa).

### IID: MAC, opaque va vaqtinchalik

Eng eski usul **Modified EUI-64** (RFC 4291): MAC o'rtasiga `ff:fe` qo'shiladi va birinchi baytning universal/local biti teskarilanadi. Kamchiligi: IID MAC'ga bog'liq, shuning uchun qurilmani tarmoqlar orasida kuzatish mumkin. Hozirgi tizimlar stable opaque IID (RFC 7217: prefiks, interfeys va maxfiy kalit asosida hash) va vaqtinchalik (temporary) manzillardan (RFC 8981: default valid lifetime 2 kun, preferred 1 kun) foydalanadi: tashqariga chiqadigan ulanishlar vaqtinchalik manzilni, serverga kiruvchi ulanishlar barqaror manzilni ishlatadi. Server uchun barqaror manzil muhim: DNS'ga qaysi manzil yozilishini bilish kerak.

### M va O bayroqlari va DHCPv6

RA'dagi **M** (managed) bayrog'i "manzillar DHCPv6'dan olinadi", **O** (other) "boshqa sozlamalar (masalan DNS) DHCPv6'dan" degan ma'noni bildiradi. Ikkalasi nol: DHCPv6 umuman ishlatilmaydi. Shu bilan SLAAC (manzilni host tuzadi, `A=1`) va DHCPv6 (server manzil beradi, `M=1`) bir-birini to'ldiradi: ular birga ham ishlatilishi mumkin. DHCPv6 default route bermaydi: u har doim RA'dan (25-dars). DNS serverni ham RA'dagi alohida option bilan berish mumkin.

## Chuqurroq: dual stack va tanlov

### Dual stack

Hozirgi tarmoqlarning ko'pchiligi **dual stack**: host'da ham IPv4, ham IPv6 manzil bor. DNS'da bitta nomga A va AAAA yozuvlari (67-dars) mavjud; resolver ikkalasini ham qaytaradi va ilova qaysi biriga ulanishni tanlaydi. Tanlov qoidalari (manzillarni saralash: RFC 6724; ko'p tizimda IPv6 birinchi) manba va maqsad manzillarni solishtiradi, lekin ularning o'zi yordam bermaydi: IPv6 manzil bor, lekin yo'l ishlamasa nima bo'ladi?

### Muammo: ishlamaydigan IPv6

AAAA yozuvi bor, lekin IPv6 yo'li buzuq: firewall SYN'ni jim tashlaydi yoki router'da IPv6 sozlanmagan. Ketma-ket yondashuvda ilova avval IPv6'ga ulanadi va TCP SYN'ni qayta yuborib ketaveradi. Linux'da `tcp_syn_retries` default 6 va ip-sysctl hujjatiga ko'ra urinish 131 soniyadan keyin tugaydi. Foydalanuvchi uchun bu "sayt ochilmayapti", IPv4 orqali esa u bir zumda ochilgan bo'lardi. Aynan shu sababli IPv6 joriy etish yillar davomida to'xtab turgan: har buzuq yo'l foydalanuvchining shikoyati.

### Happy Eyeballs

**Happy Eyeballs** (RFC 8305, versiya 2) bu muammoni parallel urinish bilan hal qiladi:

- **DNS**: A va AAAA so'rovlari bir vaqtda yuboriladi. A javobi AAAA'dan oldin kelsa, mijoz AAAA uchun **Resolution Delay** (tavsiya 50 ms) kutadi: ichida kelsa IPv6 birinchi, kelmasa kutmasdan IPv4 boshlanadi.
- **Tartib**: manzillar IPv6 va IPv4 navbatlab joylashtiriladi (First Address Family Count tavsiya 1).
- **Ulanish**: birinchi manzilga urinish boshlanadi; **Connection Attempt Delay** (tavsiya 250 ms, minimum 100 ms, maksimum 2 soniya) o'tsa yoki urinish yiqilsa keyingi manzilga boshlanadi. Birinchi urinish bekor qilinmaydi. Birinchi muvaffaqiyatli ulanish yutadi, qolganlari yopiladi.

Natija: IPv6 ishlasa u yutadi (kechikish qo'shilmaydi), buzuq bo'lsa foydalanuvchi atigi 250 ms kutadi, 131 soniya emas.

### Node.js'da

Node.js `net.connect` uchun (va unga tayanadigan `http` moduli uchun) shu algoritmni `autoSelectFamily` opsiyasi bilan amalga oshiradi. Hujjatga ko'ra u RFC 8305 ning 5-bo'limini "loosely", ya'ni to'liq emas, amalga oshiradi. Node 20 va 18.18 dan default `true`, `autoSelectFamilyAttemptTimeout` default 250 ms (shu muhitda `net.getDefaultAutoSelectFamily()` va `net.getDefaultAutoSelectFamilyAttemptTimeout()` `true` va `250` qaytardi). Muhim chegaralar (Node hujjati): bu opsiya `family` 0 bo'lganda ishlaydi, `localAddress` yoki `localPort` berilganda urinishlar ketma-ket bo'ladi yoki o'chadi, barcha urinishlar yiqilsa `AggregateError` chiqadi. 10 ms dan kichik timeout 10 ga tenglanadi. Eski Node versiyalarida (18.18 va 20.0 dan oldin) opsiya default o'chiq edi: ularda ilova birinchi manzilning timeout'ini kutadi.

### ICMPv6

ICMPv6 (RFC 4443) IPv6'ning ajralmas qismi. Xato xabarlari (tur 0-127): 1 Destination Unreachable, 2 Packet Too Big, 3 Time Exceeded, 4 Parameter Problem; ma'lumot xabarlari: 128 Echo Request, 129 Echo Reply, va NDP xabarlari 133-137. Router xato xabarlarini rate limit qilishi kerak (token bucket tavsiya). Muhimi: ICMPv6 ni butunlay to'sish IPv6'ni buzadi: NDP ishlamaydi, PMTUD ishlamaydi (26-dars). RFC 4890 firewall'lar uchun qaysi ICMPv6 turlarini o'tkazish kerakligini tavsiflaydi.

## Misol: NDP, SLAAC va Happy Eyeballs

Bu muhitning yadrosida IPv6 yo'q, shuning uchun NDP va SLAAC'ni jonli ushlab bo'lmaydi. Ularni laboratoriyada bayt-bayt yig'amiz va xabarlarni `tshark` bilan mustaqil tekshiramiz (ular ushlangan emas, qo'lda yig'ilgan baytlar). Happy Eyeballs esa IPv4 manzillar bilan haqiqiy Node.js'da o'lchanadi.

### NS va NA: ARP so'rovi IPv6'da

Host A (`...27:01`) B ning (`...27:02`) MAC'ini so'raydi. Biz manzillarni EUI-64 bilan tuzamiz, NS'ni solicited-node multicast'iga yuboramiz va B javobini unicast qilamiz:

```net run
// Ikki host bir link'da: A (…27:01) B ning MAC manzilini NDP bilan so'raydi. ARP o'rniga ICMPv6.
const macA = "02:00:00:00:27:01", macB = "02:00:00:00:27:02";
const b2n = (b: Uint8Array) => Array.from(b);
function eui64(mac: string): number[] {
  const m = b2n(net.mac.parse(mac));
  return [m[0] ^ 0x02, m[1], m[2], 0xff, 0xfe, m[3], m[4], m[5]]; // Modified EUI-64: ff:fe qo'shiladi, u/l bit teskarilanadi
}
const addr = (prefix8: number[], iid: number[]) => net.ipv6.format(Uint8Array.from([...prefix8, ...iid]));
const llA = addr([0xfe, 0x80, 0, 0, 0, 0, 0, 0], eui64(macA));
const llB = addr([0xfe, 0x80, 0, 0, 0, 0, 0, 0], eui64(macB));
function solicitedNode(a: string) {
  const b = net.ipv6.parse(a);
  return net.ipv6.format(Uint8Array.from([0xff, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0xff, b[13], b[14], b[15]]));
}
const mcastMac = (a: string) => net.mac.format(Uint8Array.from([0x33, 0x33, ...net.ipv6.parse(a).slice(12)]));

// ICMPv6 xabarini yig'ish: checksum pseudo-header (Next Header 58) bilan.
function icmp6(src: string, dst: string, type: number, body: Uint8Array) {
  const raw = net.concat(Uint8Array.of(type, 0, 0, 0), body);
  const sum = net.checksum(net.ipv6.pseudoHeader(src, dst, 58, raw.length), raw);
  raw[2] = sum >> 8; raw[3] = sum & 255;
  return raw;
}
const frame = (smac: string, dmac: string, src: string, dst: string, msg: Uint8Array) =>
  net.ethernet.encode({ dst: dmac, src: smac, type: 0x86dd, payload: net.ipv6.encode({ nextHeader: 58, hopLimit: 255, src, dst, payload: msg }) });

const dstNS = solicitedNode(llB);
const ns = icmp6(llA, dstNS, 135, net.concat(new Uint8Array(4), net.ipv6.parse(llB), Uint8Array.of(1, 1), net.mac.parse(macA)));
const na = icmp6(llB, llA, 136, net.concat(Uint8Array.of(0x60, 0, 0, 0), net.ipv6.parse(llB), Uint8Array.of(2, 1), net.mac.parse(macB))); // S=1, O=1
const fNS = frame(macA, mcastMac(dstNS), llA, dstNS, ns);
const fNA = frame(macB, macA, llB, llA, na);

function describe(f: Uint8Array) {
  const eth = net.ethernet.decode(f);
  const ip = net.ipv6.decode(eth.payload);
  const m = ip.payload;
  const names: Record<number, string> = { 135: "Neighbor Solicitation", 136: "Neighbor Advertisement" };
  const okSum = net.checksum(net.ipv6.pseudoHeader(ip.src, ip.dst, 58, m.length), m) === 0;
  const flags = m[4] >> 5; // R S O
  return {
    "eth dst": net.mac.format(f.subarray(0, 6)), "ip src": ip.src, "ip dst": ip.dst, hop: ip.hopLimit,
    icmpv6: `${m[0]} ${names[m[0]]}`, target: net.ipv6.format(m.subarray(8, 24)),
    flags: m[0] === 136 ? `R=${flags >> 2 & 1} S=${flags >> 1 & 1} O=${flags & 1}` : "-",
    "LL option": `${m[24] === 1 ? "source" : "target"} ${net.mac.format(m.subarray(26, 32))}`, checksum: okSum ? "to'g'ri" : "XATO",
  };
}
console.log("A link-local:", llA, " B link-local:", llB);
console.log("B ning solicited-node manzili:", dstNS, "-> Ethernet", mcastMac(dstNS));
for (const f of [fNS, fNA]) {
  const d = describe(f);
  net.table(Object.entries(d).map(([maydon, qiymat]) => ({ maydon, qiymat })));
}
```

```text
A link-local: fe80::ff:fe00:2701  B link-local: fe80::ff:fe00:2702
B ning solicited-node manzili: ff02::1:ff00:2702 -> Ethernet 33:33:ff:00:27:02
 maydon    | qiymat
-----------+---------------------------
 eth dst   | 33:33:ff:00:27:02
 ip src    | fe80::ff:fe00:2701
 ip dst    | ff02::1:ff00:2702
 hop       | 255
 icmpv6    | 135 Neighbor Solicitation
 target    | fe80::ff:fe00:2702
 flags     | -
 LL option | source 02:00:00:00:27:01
 checksum  | to'g'ri
 maydon    | qiymat
-----------+----------------------------
 eth dst   | 02:00:00:00:27:01
 ip src    | fe80::ff:fe00:2702
 ip dst    | fe80::ff:fe00:2701
 hop       | 255
 icmpv6    | 136 Neighbor Advertisement
 target    | fe80::ff:fe00:2702
 flags     | R=0 S=1 O=1
 LL option | target 02:00:00:00:27:02
 checksum  | to'g'ri
```

NS Ethernet manzili `33:33:ff:00:27:02`: `33:33` va solicited-node IP manzilning oxirgi 4 bayti. NS ichida target manzil, hamda A ning MAC'i (source link-layer option, tur 1). NA'da `S=1` (javob solicitation'ga), `O=1` (eski cache yozuvini almashtir) va B ning MAC'i (target link-layer option, tur 2). Ikkalasida Hop Limit 255 va ICMPv6 checksum pseudo-header bilan to'g'ri. Xuddi shu baytlarni `text2pcap` pcap'ga aylantirdi va `tshark` mustaqil o'qidi:

```bash
text2pcap -l 1 frames.txt ns.pcap
tshark -r ns.pcap -T fields -E header=y -E separator=/s -e frame.number -e eth.dst -e ipv6.dst -e ipv6.hlim -e icmpv6.type -e icmpv6.checksum.status -e icmpv6.nd.na.flag.s -e icmpv6.nd.na.flag.o
```

```text
frame.number eth.dst ipv6.dst ipv6.hlim icmpv6.type icmpv6.checksum.status icmpv6.nd.na.flag.s icmpv6.nd.na.flag.o
1 33:33:ff:00:27:02 ff02::1:ff00:2702 255 135 1  
2 02:00:00:00:27:01 fe80::ff:fe00:2701 255 136 1 True True
```

`icmpv6.checksum.status` 1 qiymati "Good": tshark checksum'ni o'zi hisoblab, bizning xabarlarimiz bilan mos topdi. Ikkinchi paketning `S` va `O` bayroqlari `True`.

### RA va SLAAC

Router `fe80::ff:fe00:2799` RA yuboradi: `O=1`, Router Lifetime 1800 soniya, MTU 1500 va `2001:db8:27::/64` prefiks (`L=1`, `A=1`, valid 30 kun, preferred 7 kun). Host uni o'qib manzil tuzadi:

```net run
// Router Advertisement yig'ish va host tomonda SLAAC manzilini hisoblash.
const macR = "02:00:00:00:27:99", macH = "02:00:00:00:27:01";
const eui64 = (mac: string) => { const m = Array.from(net.mac.parse(mac)); return [m[0] ^ 0x02, m[1], m[2], 0xff, 0xfe, m[3], m[4], m[5]]; };
const llR = net.ipv6.format(Uint8Array.from([0xfe, 0x80, 0, 0, 0, 0, 0, 0, ...eui64(macR)]));
const allNodes = "ff02::1";

function buildRA() {
  const prefix = net.ipv6.parse("2001:db8:27::");
  const body = new net.Writer()
    .u8(64).u8(0x40).u16(1800)         // Cur Hop Limit, flags (M=0, O=1), Router Lifetime
    .u32(0).u32(0)                      // Reachable Time, Retrans Timer: router belgilamaydi
    .u8(1).u8(1).bytes(net.mac.parse(macR))            // Source Link-Layer Address option
    .u8(5).u8(1).u16(0).u32(1500)                       // MTU option
    .u8(3).u8(4).u8(64).u8(0xc0).u32(2592000).u32(604800).u32(0).bytes(prefix) // Prefix Information: L=1, A=1
    .toBytes();
  const raw = net.concat(Uint8Array.of(134, 0, 0, 0), body);
  const sum = net.checksum(net.ipv6.pseudoHeader(llR, allNodes, 58, raw.length), raw);
  raw[2] = sum >> 8; raw[3] = sum & 255;
  const ip = net.ipv6.encode({ nextHeader: 58, hopLimit: 255, src: llR, dst: allNodes, payload: raw });
  return net.ethernet.encode({ dst: "33:33:00:00:00:01", src: macR, type: 0x86dd, payload: ip });
}
const raFrame = buildRA();
// Host tomonda: RA ni o'qish.
const ip = net.ipv6.decode(net.ethernet.decode(raFrame).payload);
const m = ip.payload;
const r = new net.Reader(m);
const type = r.u8(); r.skip(3);
const curHop = r.u8(), flags = r.u8(), lifetime = r.u16(), reachable = r.u32(), retrans = r.u32();
console.log(`RA (type ${type}) manba ${ip.src} -> ${ip.dst}, hop limit ${ip.hopLimit}`);
net.table([
  { maydon: "Cur Hop Limit", qiymat: curHop },
  { maydon: "M (managed)", qiymat: (flags >> 7) & 1 },
  { maydon: "O (other config)", qiymat: (flags >> 6) & 1 },
  { maydon: "Router Lifetime", qiymat: lifetime + " s (default route shuncha yashaydi)" },
  { maydon: "Reachable / Retrans", qiymat: `${reachable} / ${retrans} (belgilanmagan)` },
]);
const addrs: { manba: string; manzil: string }[] = [];
const hostMac = "02:00:00:00:27:01";
while (!r.eof) {
  const t = r.u8(), len = r.u8();
  const v = r.take(len * 8 - 2);
  if (t === 3) {
    const pl = v[0], L = (v[1] >> 7) & 1, A = (v[1] >> 6) & 1;
    const valid = new net.Reader(v.subarray(2, 6)).u32(), preferred = new net.Reader(v.subarray(6, 10)).u32();
    const prefix = v.subarray(14, 30);
    console.log(`prefix ${net.ipv6.format(prefix)}/${pl} L=${L} A=${A} valid=${valid} s preferred=${preferred} s`);
    if (A && pl === 64) addrs.push({ manba: "SLAAC (EUI-64)", manzil: net.ipv6.format(Uint8Array.from([...prefix.subarray(0, 8), ...eui64(hostMac)])) });
  } else if (t === 5) console.log("MTU option:", new net.Reader(v.subarray(2, 6)).u32());
  else if (t === 1) console.log("router MAC:", net.mac.format(v));
}
addrs.unshift({ manba: "link-local (DAD'dan keyin)", manzil: net.ipv6.format(Uint8Array.from([0xfe, 0x80, 0, 0, 0, 0, 0, 0, ...eui64(hostMac)])) });
addrs.push({ manba: "default router (RA manbasi)", manzil: ip.src });
net.table(addrs);
```

```text
RA (type 134) manba fe80::ff:fe00:2799 -> ff02::1, hop limit 255
 maydon              | qiymat
---------------------+-----------------------------------------
 Cur Hop Limit       | 64
 M (managed)         | 0
 O (other config)    | 1
 Router Lifetime     | 1800 s (default route shuncha yashaydi)
 Reachable / Retrans | 0 / 0 (belgilanmagan)
router MAC: 02:00:00:00:27:99
MTU option: 1500
prefix 2001:db8:27::/64 L=1 A=1 valid=2592000 s preferred=604800 s
 manba                       | manzil
-----------------------------+---------------------------
 link-local (DAD'dan keyin)  | fe80::ff:fe00:2701
 SLAAC (EUI-64)              | 2001:db8:27::ff:fe00:2701
 default router (RA manbasi) | fe80::ff:fe00:2799
```

`A=1` va prefiks uzunligi 64 bo'lgani uchun host `2001:db8:27::ff:fe00:2701` manzilini oldi: prefiks va MAC'dan hosil qilingan IID. Default route RA'ning manba manzili `fe80::ff:fe00:2799`, va u 1800 soniya yashaydi: router o'chsa, bu vaqt ichida yangi RA kelmasa yozuv o'chadi. `O=1` bo'lgani uchun DNS kabi sozlamalar uchun host DHCPv6 Information-request yuboradi (25-dars). Tshark RA'ni ham o'qidi:

```text
Type: Router Advertisement (134)
Checksum: 0x9f52 [correct]
[Checksum Status: Good]
Flags: 0x40, Other configuration, Prf (Default Router Preference): Medium
Router lifetime (s): 1800
```

### Happy Eyeballs: model

RFC 8305 parametrlari (Resolution Delay 50 ms, Connection Attempt Delay 250 ms) bilan beshta holatni solishtiramiz: IPv6 ishlaydi, AAAA javobi biroz va ancha kechikadi, IPv6 RST qaytaradi, IPv6 SYN'ni jim tashlaydi. "Ketma-ket" ustuni ikkala DNS javobini kutib, IPv6'ga ulanadigan va yiqilgandan keyingina IPv4'ga o'tadigan ilova uchun; blackhole holatida Linux hujjatidagi 131 soniya ishlatilgan.

```net run
// Happy Eyeballs modeli (RFC 8305). Vaqt ms'da. Parametrlar: Resolution Delay 50, Connection Attempt Delay 250.
const RD = 50, CAD = 250;
type V6 = { kind: "ok"; rtt: number } | { kind: "rst"; rtt: number } | { kind: "blackhole" };
type Case = { name: string; tA: number; tAAAA: number; v6: V6; rtt4: number };
const SYN_TIMEOUT = 131_000; // Linux: tcp_syn_retries=6, ip-sysctl hujjatiga ko'ra urinish ~131 s dan keyin tugaydi

function happyEyeballs(c: Case) {
  // 1. DNS: AAAA javobi A dan keyin RD ichida kelsa IPv6 birinchi, aks holda IPv4 darhol boshlanadi.
  const firstIs6 = c.tAAAA <= c.tA + RD;
  let t0: number; const order: ("6" | "4")[] = [];
  if (c.tAAAA <= c.tA) { t0 = c.tAAAA; order.push("6", "4"); }
  else if (firstIs6) { t0 = c.tAAAA; order.push("6", "4"); }
  else { t0 = c.tA + RD; order.push("4", "6"); }
  // 2. Urinishlar: har keyingisi CAD dan keyin yoki oldingisi yiqilgan zahoti boshlanadi.
  let start = t0, best = Infinity, winner = "-";
  for (let i = 0; i < order.length; i++) {
    const fam = order[i];
    const fail = fam === "6" && c.v6.kind !== "ok" ? (c.v6.kind === "rst" ? start + c.v6.rtt : Infinity) : Infinity;
    const done = fam === "4" ? start + c.rtt4 : c.v6.kind === "ok" ? start + c.v6.rtt : Infinity;
    if (done < best) { best = done; winner = "IPv" + fam; }
    start = Math.min(start + CAD, fail); // keyingi urinish boshlanishi
  }
  // 3. Oddiy ketma-ket usul: IPv6 yiqilguncha kutib, keyin IPv4.
  const tDns = Math.max(c.tA, c.tAAAA);
  const naive = c.v6.kind === "ok" ? tDns + c.v6.rtt : tDns + (c.v6.kind === "rst" ? c.v6.rtt : SYN_TIMEOUT) + c.rtt4;
  return { holat: c.name, g_olib: winner, "HE (ms)": Math.round(best), "ketma-ket (ms)": Math.round(naive) };
}
const cases: Case[] = [
  { name: "IPv6 ishlaydi (RTT 30)", tA: 10, tAAAA: 12, v6: { kind: "ok", rtt: 30 }, rtt4: 40 },
  { name: "AAAA 30 ms kechikdi", tA: 10, tAAAA: 40, v6: { kind: "ok", rtt: 30 }, rtt4: 40 },
  { name: "AAAA 200 ms kechikdi", tA: 10, tAAAA: 210, v6: { kind: "ok", rtt: 30 }, rtt4: 40 },
  { name: "IPv6 RST qaytaradi", tA: 10, tAAAA: 12, v6: { kind: "rst", rtt: 30 }, rtt4: 40 },
  { name: "IPv6 SYN'ga javob yo'q", tA: 10, tAAAA: 12, v6: { kind: "blackhole" }, rtt4: 40 },
];
net.table(cases.map(happyEyeballs));
```

```text
 holat                  | g_olib | HE (ms) | ketma-ket (ms)
------------------------+--------+---------+----------------
 IPv6 ishlaydi (RTT 30) | IPv6   | 42      | 42
 AAAA 30 ms kechikdi    | IPv6   | 70      | 70
 AAAA 200 ms kechikdi   | IPv4   | 100     | 240
 IPv6 RST qaytaradi     | IPv4   | 82      | 82
 IPv6 SYN'ga javob yo'q | IPv4   | 302     | 131052
```

IPv6 ishlasa Happy Eyeballs hech narsa qo'shmaydi (42 va 70 ms). AAAA 200 ms kechiksa u kutilmaydi: A javobidan 50 ms keyin IPv4 boshlanadi va 100 ms da tugaydi, ketma-ket ilova esa 240 ms kutadi. RST bo'lsa yiqilgan urinish keyingisini darhol boshlaydi (82 ms). Blackhole'da faqat 250 ms ning o'zi qo'shiladi: 302 ms ga qarshi 131 052 ms. Bu model: real tarmoqda RTT'lar boshqacha, lekin algoritm shunday.

### Happy Eyeballs: haqiqiy Node.js

Endi shu mexanizm real Node 22 da. Namespace'da server ikki manzilda tinglaydi: `10.27.0.98` (nftables SYN'ni jim tashlaydi, "buzuq IPv6 yo'li" o'rnida) va `10.27.0.3` (ishlaydi). Ikkalasi ham IPv4, chunki bu yadroda IPv6 yo'q, lekin algoritm manzil oilasiga bog'liq emas: `lookup` funksiyasi ikkala manzilni "buzuq manzil birinchi" tartibida qaytaradi.

```bash
ip netns exec s27 nft add rule ip f in ip daddr 10.27.0.98 tcp dport 8080 drop
ip netns exec c27 node he.js 250          # autoSelectFamilyAttemptTimeout = 250
ip netns exec c27 node he.js 100
ip netns exec c27 node he.js 25
ip netns exec c27 node he.js 250 off      # autoSelectFamily: false
```

```text
autoSelectFamily=true attemptTimeout=250: ulandi 10.27.0.3 (260 ms atrofida)
autoSelectFamily=true attemptTimeout=100: ulandi 10.27.0.3 (110 ms atrofida)
autoSelectFamily=true attemptTimeout=25: ulandi 10.27.0.3 (30 ms atrofida)
autoSelectFamily=false: 3006 ms o'tdi, hali ulanmagan (SYN javobsiz)
```

`he.js` `net.connect` ga `lookup` va `autoSelectFamilyAttemptTimeout` beradi. Birinchi urinish javobsiz qoladi, `autoSelectFamilyAttemptTimeout` o'tgach ikkinchisi parallel boshlanadi va ulanish aynan shu kechikish qadar (250, 100 va 25 ms) vaqtdan keyin hosil bo'ladi, bir necha millisekund tarmoq vaqti bilan. `autoSelectFamily: false` bilan Node birinchi manzilga urindi va 3 soniyadan keyin ham ulanmagan edi (u yerda skript to'xtatildi; kernel 131 soniyagacha davom ettirardi). Vaqtlar o'zgaruvchan qiymat, ular 10 ms ga yaxlitlangan.

### Mashq: SLAAC manzili va solicited-node

Starter IID'ni noto'g'ri tuzadi (MAC'ni o'zgartirmaydi) va solicited-node'ni umuman hisoblamaydi.

```net run
// RA'dagi /64 prefix va MAC manzildan SLAAC (Modified EUI-64) manzilini hisoblaydi.
function slaacAddress(prefix: string, mac: string): string {
  const p = net.ipv6.parse(prefix); // faqat birinchi 64 bit ishlatiladi
  const m = Array.from(net.mac.parse(mac));
  // TODO: IID = m[0]^0x02, m[1], m[2], 0xff, 0xfe, m[3], m[4], m[5]  (u/l bitni teskarilang, o'rtaga ff:fe qo'shing)
  const iid = [m[0], m[1], m[2], m[3], m[4], m[5], 0, 0];
  return net.ipv6.format(Uint8Array.from([...p.subarray(0, 8), ...iid]));
}

// Unicast manzilning solicited-node multicast manzili: ff02::1:ffXX:XXXX (manzilning oxirgi 24 biti).
function solicitedNode(addr: string): string {
  const b = net.ipv6.parse(addr);
  // TODO: ff02:0:0:0:0:1:ff + oxirgi 3 bayt
  return "ff02::1";
}

console.log(slaacAddress("2001:db8:27::", "02:00:00:00:27:01"));
console.log(solicitedNode("fe80::ff:fe00:2702"));
```

```net test
check("MAC 02:00:00:00:27:01: u/l bit 0 ga o'tadi", () => slaacAddress("2001:db8:27::", "02:00:00:00:27:01") === "2001:db8:27::ff:fe00:2701");
check("MAC 00:1a:2b:3c:4d:5e: u/l bit 1 ga o'tadi, ff:fe o'rtada", () => slaacAddress("2001:db8:aaaa:1::", "00:1a:2b:3c:4d:5e") === "2001:db8:aaaa:1:21a:2bff:fe3c:4d5e");
check("MAC ac:de:48:00:11:22: birinchi bayt 0xae bo'ladi", () => slaacAddress("2001:db8::", "ac:de:48:00:11:22") === "2001:db8::aede:48ff:fe00:1122");
check("prefiksdagi 64 bitdan keyingi qism e'tiborga olinmaydi", () => slaacAddress("2001:db8:27::1234", "02:00:00:00:27:01") === "2001:db8:27::ff:fe00:2701");
check("solicited-node: RFC 4291 misoli", () => solicitedNode("2001:db8::1:800:200e:8c6c") === "ff02::1:ff0e:8c6c");
check("solicited-node: link-local manzildan", () => solicitedNode("fe80::ff:fe00:2702") === "ff02::1:ff00:2702");
```

Starter oltita testning hammasidan yiqiladi. `ff:fe` MAC'ning o'rtasiga (uchinchi va to'rtinchi baytlar orasiga) tushadi, u/l bit esa faqat birinchi baytda teskarilanadi: `02:...` MAC `00...` IID beradi, `00:...` MAC esa `02...` beradi.

## Qachon qo'llamaslik kerak

- **Faqat SLAAC yoki faqat DHCPv6 degan qat'iy tanlov.** Client operatsion tizimlarning DHCPv6 va SLAAC qo'llab-quvvatlashi bir xil emas, korporativ tarmoqlarda esa manzil bo'yicha audit uchun DHCPv6 kerak bo'ladi. Ko'pincha ikkalasi birga ishlatiladi (SLAAC manzil, DHCPv6 DNS): tarmoqdagi hamma client turini sinab ko'ring.
- **EUI-64 manzillarni internetga ochish.** MAC asosidagi IID qurilmani kuzatishga imkon beradi va ishlab chiqaruvchini oshkor qiladi. Mijoz tomonda vaqtinchalik va stable opaque manzillar, server tomonda esa DNS bilan bog'langan barqaror manzil ishlating.
- **IPv6 ni "o'chirib qo'yish".** Muammoli host'da IPv6 ni o'chirish tezkor yechimga o'xshaydi, lekin ba'zi servislar (masalan, `localhost` ni `::1` ga bog'laydiganlar) buziladi va muammoning asl sababi (firewall, routing) yashirin qoladi. To'g'ri yo'l: ishlamayotgan qismni topib tuzatish yoki AAAA yozuvini vaqtincha olib tashlash.
- **ICMPv6 ni IPv4'dagi ICMP qoidalari bilan to'sish.** IPv4'da ICMP'ni to'sish noqulay bo'ladi, IPv6'da u tarmoqni buzadi: NDP, PMTUD va RA ICMPv6 ustida. RFC 4890 bo'yicha kerakli turlarni o'tkazing.
- **Happy Eyeballs'ni "kechikishni yashiradi" deb o'ylash.** U buzuq yo'lni 250 ms ga arzonlashtiradi, lekin tuzatmaydi. Har ulanishda ortiqcha SYN yuboriladi va buzuq IPv6 yo'li monitoringda ko'rinmay qoladi, chunki ilova jimgina IPv4'ga o'tadi. Ikkala protokol bo'yicha alohida kuzating.
- **Noto'g'ri tasavvur: dual stack IPv4 manzillarni tejaydi.** Dual stack ikkala protokolni parallel ishlatadi, IPv4 manzil hamon kerak. IPv4 manzilsiz tarmoqlar (IPv6-only) NAT64 va DNS64 orqali IPv4 xizmatlarga chiqadi (RFC 6146, RFC 6147), bu alohida arxitektura.

## Production'da

- Linux'da: `ip -6 addr` (manzil bayroqlari `tentative`, `dadfailed`, `deprecated`, `temporary`, `mngtmpaddr`), `ip -6 route` (RA'dan default route: `proto ra`), `ip -6 neigh` (neighbor cache holatlari `REACHABLE`, `STALE`, `FAILED`). `FAILED` yozuvlar ko'p bo'lsa NS'ga javob yo'q: ICMPv6 filtrlanayotgan yoki switch'da multicast cheklangan bo'lishi mumkin.
- NDP trafigini ko'rish: `tcpdump -nn -i <iface> 'icmp6 and ip6[40] >= 133 and ip6[40] <= 137'` (extension header'siz paketlar uchun) yoki `tshark -Y icmpv6.type>=133`. Davriy RA'lar oralig'i router sozlamasi MaxRtrAdvInterval bilan cheklanadi (default 600 soniya); RS'dan keyin javob kelmasa router yo'q yoki RA to'silgan.
- Soxta RA: bitta noto'g'ri sozlangan host RA yuborib, butun link'ni o'z orqasiga burishi mumkin. Switch'da RA Guard (faqat ishonchli portlardan RA) yoqing, `ip -6 route` da kutilmagan `proto ra` default route'larni kuzating.
- Dual stack ilovalarda IPv4 va IPv6 ulanish muvaffaqiyati va vaqtini alohida metrika sifatida yozing (masalan, `net.Socket` `autoSelectFamilyAttemptedAddresses` bilan qaysi manzillar sinalganini jurnalga yozish). Node.js'da `net.setDefaultAutoSelectFamilyAttemptTimeout(ms)` bilan timeout'ni o'zgartirish mumkin, lekin 100-250 ms oralig'ida qoldiring (RFC 8305 minimumi 100 ms tavsiya).
- Ulanish "ba'zan 130 soniya qotib qolsa": `ss -tn state syn-sent` da IPv6 manzillarga SYN-SENT ulanishlar ko'rinadi (55-dars); firewall'ni va Packet Too Big o'tishini tekshiring, AAAA yozuvini vaqtincha olib tashlab farqni solishtiring (71-dars).
- DNS'da AAAA yozuvini faqat u ishlayotganini ikkala tomondan tekshirgandan keyin qo'shing: noto'g'ri AAAA IPv4-faqat ishlaydigan xizmatni sekinlashtiradi.

## Xulosa

- NDP (ICMPv6 133-137, Hop Limit 255) IPv6'da ARP va router topishni almashtiradi. NS solicited-node multicast'ga (`ff02::1:ffXX:XXXX`, Ethernet `33:33:...`) yuboriladi, shuning uchun faqat mos host'lar uni ko'radi. Neighbor cache holatlari: INCOMPLETE, REACHABLE, STALE, DELAY, PROBE.
- SLAAC: host link-local manzil tuzadi, DAD bilan tekshiradi, RA'dagi /64 prefiks (A=1) va IID'dan global manzil hosil qiladi. RA default router, MTU, lifetime'lar va M va O bayroqlarini ham beradi. Default route doim RA'dan, DHCPv6 undan bermaydi.
- IID: EUI-64 MAC'ga bog'liq va qurilmani kuzatishga imkon beradi; hozir stable opaque va vaqtinchalik manzillar (valid 2 kun, preferred 1 kun default) ishlatiladi.
- ICMPv6 ni to'sish IPv6'ni buzadi: NDP va Packet Too Big (PMTUD) shu protokolda.
- Dual stack'da buzuq IPv6 yo'li ketma-ket urinishda 131 soniyagacha qotish beradi. Happy Eyeballs (RFC 8305) AAAA uchun 50 ms kutadi va urinishlarni 250 ms oraliq bilan parallel boshlaydi. Node 20+ da `autoSelectFamily` default true, attempt timeout 250 ms; laboratoriyada buzuq manzil birinchi bo'lganda ulanish 260 ms atrofida bo'ldi.
