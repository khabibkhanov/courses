---
n: 18
slug: maxsus-manzillar
title: "Maxsus manzillar: private, loopback, link-local, CGNAT"
summary: "IPv4 manzil maydonidagi maxsus bloklar: RFC 1918 private manzillar (10/8, 172.16/12, 192.168/16), 127/8 loopback, 169.254/16 link-local va uning ARP probe/announcement mexanizmi, 100.64/10 shared address space (CGNAT), hujjatlash uchun ajratilgan bloklar va RFC 6890 reestri. Linux'da loopback butun 127/8 bo'yicha ishlashi, martian source paketning yadro tomonidan tashlanishi va log'ga yozilishi shu mashinada ushlangan chiqishlar bilan, CGNAT esa ikki bosqichli NAT simulyatsiyasi bilan ko'rsatiladi. Mashqda manzilni turiga ajratadigan funksiya yoziladi."
duration: 45
sources:
  - id: rfc1918
    note: "3-bo'lim: uchta private blok (10/8, 172.16/12, 192.168/16), ularni koordinatsiyasiz ishlatish, tashkilotdan tashqarida marshrutlanmasligi va ularga havolalarning tashqariga chiqmasligi"
  - id: rfc6598
    note: "100.64.0.0/10 Shared Address Space: CGN uchun mo'ljallangan, provayder chegarasidan o'tkazilmasligi (4 va 6-bo'limlar), mijoz tarmog'ida ishlatilganda ziddiyat xavfi"
  - id: rfc3927
    note: "IPv4 link-local 169.254/16: tanlanadigan oraliq 169.254.1.0-169.254.254.255 (2.1), ARP probe va announcement (2.2, 2.4), router link-local manzilli paketni uzatmasligi (2.7)"
  - id: rfc6890
    note: "IPv4 Special-Purpose Address Registry jadvallari: har blok uchun Source, Destination, Forwardable, Global va Reserved-by-Protocol atributlari (0/8, 10/8, 100.64/10, 127/8, 169.254/16, 172.16/12, 192.0.2/24, 192.168/16, 198.18/15, 198.51.100/24, 203.0.113/24, 240/4, 255.255.255.255/32)"
quiz:
  - q: "Kimdir konfiguratsiyaga `172.32.5.9` ni ichki (private) manzil deb yozdi. Bu to'g'rimi?"
    options:
      - "Ha: 172 bilan boshlanadigan butun 172.0.0.0/8 bloki private hisoblanadi"
      - "Yo'q: private blok 172.16.0.0/12, 172.31.255.255 gacha"
      - "Yo'q: 172 bilan boshlanadigan manzillar link-local uchun ajratilgan"
      - "Ha: private blok 172.32.0.0/16, undan oldingi 172 manzillari public"
    answer: 1
    explain: "/12 mask ikkinchi oktetning yuqori 4 bitini tarmoq qismi qiladi: 16 dan 31 gacha 16 ta /16. 172.32.x.x allaqachon undan tashqarida va global manzil. Matn bo'yicha '172.' bilan boshlanishini tekshirish keng tarqalgan xato."
  - q: "Uy router'ining WAN interfeysida `100.64.12.5` manzil ko'rinyapti. Uydan tashqaridan serverga ulanish uchun port forwarding sozlandi, lekin ishlamayapti. Sabab nima?"
    options:
      - "100.64.12.5 uydagi LAN'ning private manzili, shuning uchun forwarding hech qachon ishlamaydi"
      - "Router WAN'da noto'g'ri mask olgan, shuning uchun kiruvchi paketlar LAN tomonga o'tmayapti"
      - "Provayder IPv6 ishlatyapti, port forwarding unga qo'llanmaydi"
      - "Bu CGNAT manzili: public IP esa provayderning NAT qurilmasida turibdi"
    answer: 3
    explain: "RFC 6598 shared address space'i provayderning carrier-grade NAT'i va abonent CPE'si orasidagi link uchun. Public manzil CGN'da, uni abonent boshqarmaydi, shuning uchun kiruvchi ulanishlar CPE'ga yetmaydi. Yechimlar: provayderdan public manzil olish, outbound ulanadigan tunnel/relay (reverse proxy, VPN) yoki IPv6."
  - q: "Server `dmesg` da `IPv4: martian source 192.0.2.2 from 127.0.0.1, on dev eth0` qatorini yozdi (log_martians yoqilgan). Bu nima degani?"
    options:
      - "Tashqi interfeysga 127.0.0.1 manbali paket kelgan va martian deb tashlangan"
      - "Server o'ziga o'zi ulangan, bunday paket normal holat"
      - "Router 127.0.0.1 manziliga marshrut topa olmagan va paketni serverga qaytarib yuborgan"
      - "eth0 da ikkita qurilma bir xil MAC ishlatayotgani uchun manba manzili 127.0.0.1 bo'lib qolgan"
    answer: 0
    explain: "RFC 1122: 127.x.y.z manzillar host'dan tashqariga chiqmasligi kerak, shuning uchun tashqi interfeysdan kelgan 127.0.0.1 manbali paket noto'g'ri. Linux uni jim tashlaydi; log_martians yoqilgan bo'lsa shu qator chiqadi (laboratoriyada xuddi shunday olindi). 'O'ziga o'zi ulandi' holati loopback interfeysida bo'ladi, eth0 da emas."
  - q: "Yangi server yoqildi, `ip addr` da eth0 da `169.254.31.7/16` ko'rinyapti, DHCP manzili yo'q. Bu nimani anglatadi?"
    options:
      - "Cloud provayder serverga ichki xizmatlari uchun maxsus doimiy manzil ajratgan"
      - "Server Internet'ga provayderning NAT'i orqali chiqishga tayyor manzil olgan"
      - "DHCP javobi olinmagan: host o'ziga faqat shu link'da ishlaydigan manzil tanlagan"
      - "Interfeys loopback rejimiga o'tgan va paketlar serverning o'ziga qaytadi"
    answer: 2
    explain: "Link-local 169.254/16 avtomatik tanlanadi (ARP probe orqali band emasligi tekshiriladi) va router uni uzatmaydi. Odatda bu DHCP muammosi alomati: server, relay yoki L2 ulanishni tekshirish kerak (25-dars). Provayder maxsus manzil bermagan, NAT esa bu manzilda ishlamaydi."
  - q: "Bitta mashinada ikki mikroservis ham 8080 portda tinglashi kerak, ikkalasi faqat shu mashinaning o'zi uchun. Qaysi yechim ishlaydi?"
    options:
      - "Mumkin emas, port 8080 bitta"
      - "Bitta servisni 127.0.0.1 ga, ikkinchisini 192.168.0.1 ga bog'lash, chunki loopback faqat 127.0.0.1"
      - "Loopback uchun 0.0.0.0 ishlatish"
      - "Bitta servisni 127.0.0.2:8080, ikkinchisini 127.0.0.3:8080 ga bog'lash: butun 127.0.0.0/8 loopback"
    answer: 3
    explain: "Linux'da 127.0.0.0/8 ning hammasi lokal manzil (`ip route show table local` da `local 127.0.0.0/8 dev lo`), shuning uchun har xil 127.x.y.z manzillarda bir xil port tinglash mumkin. 127.0.0.1 faqat eng ko'p ishlatiladigani. 0.0.0.0 'hamma interfeys' degani va loopback bilan cheklamaydi."
  - q: "Perimetr firewall'iga Internet tomondan kelgan paketda manba `10.1.2.3`. Nega bunday paketni tashlash tavsiya qilinadi?"
    options:
      - "Private manba manzili Internet'da yo'naltirilmaydi: bu spoofing yoki noto'g'ri sozlama belgisi"
      - "10.0.0.0/8 bloki IPv6 uchun ajratilgan, IPv4 paketda bunday manba bo'lishi mumkin emas"
      - "Private manbali paketlar MTU'dan katta bo'ladi va ichki tarmoqda fragmentatsiya keltiradi"
      - "Private manbali paketlarda TTL kamaymaydi, shuning uchun ular tarmoqda cheksiz aylanadi"
    answer: 0
    explain: "Private manbadan Internet orqali kelgan paket shubhali: manzil global noyob emas, shuning uchun javob yo'q yoki boshqa joyga ketadi. Bunday filtrlash (bogon/martian filtri) spoofing'dan himoya qiladigan oddiy qatlam. Mashinaning o'z ichki tarmog'idagi 10.x manbalari esa ichki interfeysda normal."
task:
  title: "Manzilni turiga ajratish"
  prompt: |
    `kindOf(ip)` funksiyasini yozing. U IPv4 manzilni quyidagi turlardan biriga ajratadi: `"private"` (RFC 1918), `"cgnat"` (100.64.0.0/10), `"loopback"` (127.0.0.0/8), `"link-local"` (169.254.0.0/16), `"documentation"` (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24), `"benchmark"` (198.18.0.0/15), `"this-network"` (0.0.0.0/8), `"reserved"` (240.0.0.0/4), `"broadcast"` (255.255.255.255) yoki `"public"` (qolganlari).

    - Manzilni matn sifatida emas, prefix bilan solishtiring (`net.cidr(...).contains`).
    - Bloklar bir-birini qoplasa (255.255.255.255 ham 240.0.0.0/4 ichida), eng uzun prefix yutadi.
    - Chegara manzillarga e'tibor bering: `172.16.0.0/12` ning ikkala chekkasi, `100.64.0.0/10` va `169.254.0.0/16`.

    Starter manzilga matn bo'yicha qaraydi (`172.` bilan boshlansa private, 100.64 bloki yo'q), shuning uchun chegara testlaridan yiqiladi.
  lang: ts
  starter: |
    type Kind = "private" | "cgnat" | "loopback" | "link-local" | "documentation" | "benchmark" | "this-network" | "reserved" | "broadcast" | "public";

    // IPv4 manzil qaysi turga kirishini aniqlang (RFC 1918, 6598, 3927, 6890).
    function kindOf(ip: string): Kind {
      // Bu starter manzilga matn sifatida qaraydi va chegaralarni noto'g'ri qo'yadi.
      if (ip.startsWith("10.") || ip.startsWith("192.168.") || ip.startsWith("172.")) return "private";
      if (ip.startsWith("127.")) return "loopback";
      if (ip.startsWith("169.254.")) return "link-local";
      return "public";
    }

    for (const ip of ["10.4.7.9", "172.32.0.1", "100.64.3.9", "192.0.2.44", "255.255.255.255"]) console.log(ip, "->", kindOf(ip));
  solution: |
    type Kind = "private" | "cgnat" | "loopback" | "link-local" | "documentation" | "benchmark" | "this-network" | "reserved" | "broadcast" | "public";

    // IPv4 manzil qaysi turga kirishini aniqlang (RFC 1918, 6598, 3927, 6890).
    const TABLE: [string, Kind][] = [
      ["0.0.0.0/8", "this-network"],
      ["10.0.0.0/8", "private"],
      ["100.64.0.0/10", "cgnat"],
      ["127.0.0.0/8", "loopback"],
      ["169.254.0.0/16", "link-local"],
      ["172.16.0.0/12", "private"],
      ["192.0.2.0/24", "documentation"],
      ["192.168.0.0/16", "private"],
      ["198.18.0.0/15", "benchmark"],
      ["198.51.100.0/24", "documentation"],
      ["203.0.113.0/24", "documentation"],
      ["240.0.0.0/4", "reserved"],
      ["255.255.255.255/32", "broadcast"],
    ];

    function kindOf(ip: string): Kind {
      let best: Kind = "public";
      let bestLen = -1;
      for (const [p, kind] of TABLE) {
        const c = net.cidr(p);
        if (c.contains(ip) && c.prefix > bestLen) { best = kind; bestLen = c.prefix; } // eng uzun prefix (255.255.255.255 ham 240/4 ichida)
      }
      return best;
    }

    for (const ip of ["10.4.7.9", "172.32.0.1", "100.64.3.9", "192.0.2.44", "255.255.255.255"]) console.log(ip, "->", kindOf(ip));
  solutionNotes: |
    - Jadvaldagi har blok `net.cidr(prefix)` bilan ifodalanadi, `contains` mask bo'yicha tekshiradi: `172.31.255.255` private, `172.32.0.0` esa yo'q, chunki /12 ikkinchi oktetning 16-31 qiymatlarini qamraydi.
    - Bloklar qoplashi mumkin: `255.255.255.255/32` `240.0.0.0/4` ichida. Eng uzun mos prefix tanlanadi, xuddi router'ning longest prefix match qoidasi kabi (19-dars).
    - `100.64.0.0/10` (CGNAT) private emas va public ham emas: uchinchi tur. `100.63.x` va `100.128.x` esa oddiy public manzillar.
    - Matn bo'yicha tekshiruv (`startsWith("172.")`) kamida uch xatoga olib keladi: 172.15 va 172.32 ni private deb hisoblaydi, 100.64 ni, 127.x ni va hujjatlash bloklarini ajratmaydi.
  checklist:
    - "Har blok CIDR prefix sifatida (matn emas) tekshiriladi"
    - "172.16.0.0/12 chegaralari to'g'ri: 172.15 va 172.32 private emas"
    - "CGNAT 100.64.0.0/10 alohida tur sifatida ajraladi"
    - "Qoplanuvchi bloklarda eng uzun prefix yutadi"
    - "Hujjatlash uchun uchta blokning hammasi tanilgan"
---

## Muammo

Production'da manzillarga qarab mashinaning holatini o'qiy olish kerak bo'ladi. Misollar: yangi server yoqildi va `ip addr` da `169.254.31.7` ko'rinyapti, DHCP manzili yo'q. Uy router'ida WAN manzil `100.64.12.5`, shuning uchun port forwarding ishlamayapti. Kubernetes node'ida ikki servis bir xil portni ikki xil `127.x.y.z` manzilda tinglayapti va hammasi ishlayapti. Perimetr firewall'ining log'ida Internet tomondan kelgan paketning manbasi `10.1.2.3`. `dmesg` da `martian source` qatori. Hammasi bitta mavzudan: IPv4 manzil maydonining bir qismi oddiy "global unicast" emas, ularning har biri alohida qoidalar bilan ajratilgan.

Bu darsda bunday maxsus bloklarni, ularni nima uchun ajratishganini va tarmoq ularga qanday munosabatda bo'lishini ko'ramiz: private manzillar (RFC 1918), loopback, link-local (RFC 3927), shared address space (CGNAT, RFC 6598) va hujjatlash uchun ajratilgan bloklar. Ularning umumiy reestri RFC 6890 da.

## Asosiy g'oya

Hamma 2^32 manzil Internet'da bir xil ishlamaydi. Standartlar ularning bir qismini alohida maqsadga ajratgan va har blok uchun to'rt savolga javob bergan: manzil paketning manbasi bo'la oladimi, nishoni bo'la oladimi, router uni uzata oladimi (forwardable) va Internet'ning istalgan joyidan erishiladimi (global). RFC 6890 ning "Special-Purpose Address Registries" bo'limi shu atributlarni har blok uchun jadval qiladi. Dars davomida shu jadvaldan foydalanamiz.

| Blok | Nomi | Router uzatadi | Global |
|---|---|---|---|
| 0.0.0.0/8 | "this host on this network" | yo'q | yo'q |
| 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 | private (RFC 1918) | ha | yo'q |
| 100.64.0.0/10 | shared address space (RFC 6598) | ha | yo'q |
| 127.0.0.0/8 | loopback | yo'q | yo'q |
| 169.254.0.0/16 | link-local (RFC 3927) | yo'q | yo'q |
| 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24 | hujjatlash (TEST-NET) | yo'q | yo'q |
| 198.18.0.0/15 | benchmark testing | ha | yo'q |
| 240.0.0.0/4 | kelajak uchun zaxira | yo'q | yo'q |
| 255.255.255.255/32 | limited broadcast | yo'q | yo'q |

"Router uzatadi: ha" bu bloklarning o'z tarmog'ingiz ichida marshrutlanishini bildiradi (global esa yo'q: Internet ularni uzatmaydi). Quyida har guruhni alohida ko'ramiz.

### Private manzillar

IPv4 manzillari yetishmay qola boshlagach, RFC 1918 uch blokni har kim ishlata oladigan qilib ajratdi: `10.0.0.0/8`, `172.16.0.0/12` va `192.168.0.0/16`. Tashkilot bu manzillarni hech qaysi registry bilan kelishmay, ichki tarmog'ida bemalol ishlata oladi. Shart bitta: ular faqat o'sha tashkilot ichida yagona. Ikki tashkilot bir xil `10.0.0.0/8` ni ishlatishi mumkin va bu normal, chunki Internet'ga chiqishda private manzillar uzatilmaydi (RFC 1918 3-bo'lim): provayderlar bunday manzillar marshrutini filtrlaydi. Private manzilli host tashqariga NAT orqali chiqadi (23-dars).

Bu loyiha qarorining narxi ham bor: ikki tashkilot birlashganda yoki VPN bilan ulanganda ikkala tomon bir xil `10.0.0.0/8` ichida bo'lsa, prefix'lar kesishadi (17-dars). Shuning uchun ichki manzillarni ham reja bilan bering va ko'p ishlatiladigan `192.168.0.0/24` yoki `10.0.0.0/24` dan qoching.

### Loopback

`127.0.0.0/8` hostning o'ziga qaytadigan manzillar. RFC 1122 (3.2.1.3) shunday deydi: bu shakldagi manzillar host'dan tashqariga chiqmasligi kerak. Yadro ularni tarmoq interfeysiga yubormaydi: paket bevosita `lo` interfeysi orqali qaytadi, shuning uchun loopback ulanish Ethernet'siz, tarmoq kartasisiz ishlaydi. Ko'pchilik faqat `127.0.0.1` ni biladi, lekin butun `/8` shunday: Linux'da `127.0.0.0/8` lokal manzil sifatida ro'yxatga olingan (quyida laboratoriyada ko'rinadi). Shuning uchun bitta mashinada bir nechta servis bir xil portda tinglashi mumkin, agar har biri boshqa `127.x.y.z` ga bog'langan bo'lsa.

Loopback bilan `0.0.0.0` ni adashtirmang. Server `0.0.0.0` da tinglasa, bu "mashinadagi hamma manzil" degani (listen paytida). `0.0.0.0/8` esa "bu tarmoqdagi bu host" bloki: faqat manba sifatida, hali manzili yo'q host uchun (masalan DHCP boshida).

### Link-local

`169.254.0.0/16` - RFC 3927 bo'yicha avtomatik manzillash: host DHCP'dan manzil ololmasa, o'ziga shu blokdan manzil tanlaydi. Tanlash oralig'i `169.254.1.0` dan `169.254.254.255` gacha (blokning birinchi va oxirgi 256 manzili zaxirada). Manzil pseudo-random tanlanadi (host MAC manzilidan urug' olinadi, shunda qayta ishga tushganda xuddi shu manzil tanlanadi). Keyin band emasligini ARP orqali tekshiradi: **ARP probe** (manba IP maydoni `0.0.0.0`, nishon IP maydoni tanlangan manzil) bir necha marta yuboriladi, javob kelmasa host manzilni oladi va **ARP announcement** (manba va nishon IP bir xil) bilan e'lon qiladi. Biror host o'sha manzil uchun javob bersa, host boshqa manzil tanlaydi.

Link-local manzil faqat bitta link ichida ma'noga ega. Router bunday manbali yoki nishonli paketni uzatmasligi kerak (RFC 3927, router'lar uchun talab). Shuning uchun link-local manzilli host faqat shu segmentdagi qo'shnilar bilan gaplasha oladi. Production'da bu ko'pincha alomat: server `169.254.x.y` ko'rsatsa, DHCP javob bermagan. Ba'zi muhitlar ichki xizmatlar uchun ham link-local manzildan foydalanishi mumkin; shuning uchun bu manzil doim DHCP muammosi degani emas, avval uni qaysi xizmat bergani aniqlang.

### Shared address space va CGNAT

IPv4 yetishmaganda provayderlar o'z abonentlarini ham NAT orqasiga qo'ya boshladi: **carrier-grade NAT** (CGN, CGNAT). Abonentning uy router'i (CPE) o'z ichki tarmog'ini NAT qiladi, uning tashqi tomoni esa provayderning ichki tarmog'iga ulangan va ikkinchi marta NAT qilinadi. Provayder tarmog'ida bu ulanish uchun qaysi manzillarni ishlatsin? RFC 1918 bloklari mijozning ichki tarmog'ida ishlatilishi mumkin va provayderning ichki tarmog'i bilan to'qnashadi. Shuning uchun RFC 6598 alohida blok ajratdi: `100.64.0.0/10`, shared address space. U private ham, public ham emas: faqat provayder va CPE orasidagi link uchun va provayder chegarasidan chiqmasligi kerak (RFC 6598, 4-bo'lim: bunday manzilli paketlar provayder chegarasidan uzatilmaydi, provayder ularni kirish link'larida filtrlaydi).

CGNAT'ning amaliy oqibatlari: ko'p abonent bitta public manzilni bo'lishadi (dars oxiridagi laboratoriyada ko'ramiz), shuning uchun tashqaridan kiruvchi ulanish, port forwarding va IP bo'yicha rate limit/ban to'g'ri ishlamaydi. Bitta abonent buzgani uchun manzil bloklansa, qolganlar ham ta'sirlanadi.

### Hujjatlash uchun va boshqalar

Misol va hujjat uchun uchta blok ajratilgan: `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24` (RFC 5737, TEST-NET-1/2/3). Ularni hujjatda va misolda ishlatish xavfsiz: real trafikda uchramaydi, konfiguratsiyani nusxalab olsangiz ham ish tizimiga ta'sir qilmaydi. Shu kursning ham misollari shu bloklardan. `198.18.0.0/15` benchmark sinovlari uchun, `240.0.0.0/4` kelajak uchun zaxira, `255.255.255.255` limited broadcast (bir link ichida hammaga).

## Chuqurroq: martian va bogon

**Martian** - bu manzil yoki marshrut, mantiqan paketning shu interfeysdan kelishi mumkin bo'lmagan. Masalan, loopback manbali paket tashqi interfeysda. Linux bunday paketni tashlaydi. `net.ipv4.conf.*.log_martians=1` bo'lsa, yadro log'ga yozadi: `martian source ... from ..., on dev ...`. **Bogon** esa shu g'oyaning marshrutlash tomoni: ochiq Internet'da bo'lmasligi kerak bo'lgan manzillar (private, loopback, link-local, hujjatlash, zaxira) va ularni chegarada filtrlash. Perimetrda Internet tomondan kelgan paketning manbasi shu bloklardan bo'lsa, bu spoofing yoki sozlash xatosi.

Filtrlash uchun mantiq oddiy: manzilni jadvalga qarab tur bo'yicha ajrating. Qiyin joy chegaralar: `172.16.0.0/12` aynan 172.16 dan 172.31 gacha, `100.64.0.0/10` esa `100.64` dan `100.127` gacha. Matn bo'yicha (`startsWith("172.")`) tekshirish bu chegaralarda xato beradi; prefix bilan solishtirish (17-dars) esa to'g'ri ishlaydi.

## Misol: manzillarni ajratish, link-local va CGNAT

Avval Linux'da loopback haqiqatan butun `/8` ekanini ko'ramiz. `l18a` namespace'ida `lo` yoqilgan:

```bash
ip route show table local
ping -c1 127.9.9.9
```

```text
local 127.0.0.0/8 dev lo proto kernel scope host src 127.0.0.1 
local 127.0.0.1 dev lo proto kernel scope host src 127.0.0.1 
broadcast 127.255.255.255 dev lo proto kernel scope link src 127.0.0.1 
local 192.0.2.1 dev v18a proto kernel scope host src 192.0.2.1 
broadcast 192.0.2.255 dev v18a proto kernel scope link src 192.0.2.1 
64 bytes from 127.9.9.9: icmp_seq=1 ttl=64 time=0.602 ms
```

`local` jadvalida `127.0.0.0/8` bitta yozuv: hamma `127.x.y.z` manzillar mashinaning o'ziga tegishli. `127.9.9.9` ga ping hech narsa sozlamasdan javob berdi. Interfeysga manzil qo'shilganda ham shu jadvalga `local 192.0.2.1` va `broadcast 192.0.2.255` yozuvlari tushadi.

Endi shu RFC 6890 jadvalini kodga solamiz va manzillar turini aniqlaymiz. Jadvalda "chegara" manzillar ataylab bor:

```net run
// RFC 6890 jadvalidagi asosiy IPv4 bloklar: [prefix, nomi, forwardable (router uzatishi mumkinmi), global (Internet'da erishiladimi)]
const SPECIAL: [string, string, boolean, boolean][] = [
  ["0.0.0.0/8", "this host on this network", false, false],
  ["10.0.0.0/8", "private (RFC 1918)", true, false],
  ["100.64.0.0/10", "shared / CGNAT (RFC 6598)", true, false],
  ["127.0.0.0/8", "loopback", false, false],
  ["169.254.0.0/16", "link-local (RFC 3927)", false, false],
  ["172.16.0.0/12", "private (RFC 1918)", true, false],
  ["192.0.2.0/24", "documentation TEST-NET-1", false, false],
  ["192.168.0.0/16", "private (RFC 1918)", true, false],
  ["198.18.0.0/15", "benchmark testing", true, false],
  ["198.51.100.0/24", "documentation TEST-NET-2", false, false],
  ["203.0.113.0/24", "documentation TEST-NET-3", false, false],
  ["240.0.0.0/4", "reserved", false, false],
  ["255.255.255.255/32", "limited broadcast", false, false],
];
function classify(ip: string) {
  // eng uzun mos prefix yutadi
  const hit = SPECIAL.map(([p, name, fwd, glob]) => ({ c: net.cidr(p), name, fwd, glob }))
    .filter((e) => e.c.contains(ip)).sort((a, b) => b.c.prefix - a.c.prefix)[0];
  return hit ? { manzil: ip, blok: hit.c.toString(), nima: hit.name, router_uzatadi: hit.fwd, internetda: hit.glob }
             : { manzil: ip, blok: "-", nima: "oddiy (global unicast)", router_uzatadi: true, internetda: true };
}
net.table(["10.4.7.9", "172.16.0.1", "172.32.0.1", "192.168.100.5", "100.64.3.9", "100.128.0.1", "127.5.5.5", "169.254.169.1", "192.0.2.44", "8.8.8.8"].map(classify));
```

```text
 manzil        | blok           | nima                      | router_uzatadi | internetda
---------------+----------------+---------------------------+----------------+------------
 10.4.7.9      | 10.0.0.0/8     | private (RFC 1918)        | true           | false
 172.16.0.1    | 172.16.0.0/12  | private (RFC 1918)        | true           | false
 172.32.0.1    | -              | oddiy (global unicast)    | true           | true
 192.168.100.5 | 192.168.0.0/16 | private (RFC 1918)        | true           | false
 100.64.3.9    | 100.64.0.0/10  | shared / CGNAT (RFC 6598) | true           | false
 100.128.0.1   | -              | oddiy (global unicast)    | true           | true
 127.5.5.5     | 127.0.0.0/8    | loopback                  | false          | false
 169.254.169.1 | 169.254.0.0/16 | link-local (RFC 3927)     | false          | false
 192.0.2.44    | 192.0.2.0/24   | documentation TEST-NET-1  | false          | false
 8.8.8.8       | -              | oddiy (global unicast)    | true           | true
```

`172.32.0.1` va `100.128.0.1` oddiy global manzillar: ular `172.16.0.0/12` va `100.64.0.0/10` dan bir qadam narida. `100.64.3.9` esa private ham emas, global ham emas: u CGNAT bloki. "Router uzatadi" ustuni shuni bildiradiki, private va CGNAT manzillari ichki tarmoq bo'ylab marshrutlanadi, loopback va link-local esa hech qachon.

Keyingi qadam, link-local manzilning tanlanishi. `l18a` da `169.254.7.31` tanlandi va uning ARP probe va announcement frame'lari `l18b` tomonda ushlandi. Probe va announcement'ni yuborish uchun bu mashinada zeroconf xizmati yo'q, shuning uchun ularni RFC 3927 formatida qisqa Python skript yuboradi (`AF_PACKET` socket orqali); ushlash esa `tcpdump` bilan:

```bash
tcpdump -i v18b -nn -e -XX -c5 arp
```

```text
16:06:31.287580 d2:9b:6c:a2:e5:4e > ff:ff:ff:ff:ff:ff, ethertype ARP (0x0806), length 42: Request who-has 169.254.7.31 tell 0.0.0.0, length 28
	0x0000:  ffff ffff ffff d29b 6ca2 e54e 0806 0001
	0x0010:  0800 0604 0001 d29b 6ca2 e54e 0000 0000
	0x0020:  0000 0000 0000 a9fe 071f
16:06:31.287602 d2:9b:6c:a2:e5:4e > ff:ff:ff:ff:ff:ff, ethertype ARP (0x0806), length 42: Request who-has 169.254.7.31 tell 169.254.7.31, length 28
	0x0000:  ffff ffff ffff d29b 6ca2 e54e 0806 0001
	0x0010:  0800 0604 0001 d29b 6ca2 e54e a9fe 071f
	0x0020:  0000 0000 0000 a9fe 071f
```

(Beshta frame'dan ikkitasi ko'rsatildi: probe va announcement.) Ularni laboratoriyada ochamiz:

```net run
// tcpdump -XX: v18b interfeysida ushlangan ikki ARP frame (RFC 3927 probe va announcement)
const probe = net.hex(`
0x0000:  ffff ffff ffff d29b 6ca2 e54e 0806 0001
0x0010:  0800 0604 0001 d29b 6ca2 e54e 0000 0000
0x0020:  0000 0000 0000 a9fe 071f`);
const announce = net.hex(`
0x0000:  ffff ffff ffff d29b 6ca2 e54e 0806 0001
0x0010:  0800 0604 0001 d29b 6ca2 e54e a9fe 071f
0x0020:  0000 0000 0000 a9fe 071f`);
const linkLocal = net.cidr("169.254.0.0/16");
// RFC 3927: tanlanadigan oraliq 169.254.1.0 - 169.254.254.255 (birinchi va oxirgi 256 manzil zaxira)
const selectable = (ip: string) => linkLocal.contains(ip) && net.ipv4.parse(ip) >= net.ipv4.parse("169.254.1.0") && net.ipv4.parse(ip) <= net.ipv4.parse("169.254.254.255");
net.table([probe, announce].map((f) => {
  const a = net.arp.decode(net.ethernet.decode(f).payload);
  const kind = a.spa === "0.0.0.0" ? "probe (manzil band emasmi?)" : a.spa === a.tpa ? "announcement (manzilni e'lon qilish)" : "oddiy ARP";
  return { op: a.opName, sender_ip: a.spa, target_ip: a.tpa, tur: kind, tanlash_mumkin: selectable(a.tpa) };
}));
for (const ip of ["169.254.0.77", "169.254.7.31", "169.254.255.9", "169.255.0.1"]) console.log(ip, "->", selectable(ip) ? "tanlash mumkin" : "mumkin emas");
```

```text
 op      | sender_ip    | target_ip    | tur                                  | tanlash_mumkin
---------+--------------+--------------+--------------------------------------+----------------
 request | 0.0.0.0      | 169.254.7.31 | probe (manzil band emasmi?)          | true
 request | 169.254.7.31 | 169.254.7.31 | announcement (manzilni e'lon qilish) | true
169.254.0.77 -> mumkin emas
169.254.7.31 -> tanlash mumkin
169.254.255.9 -> mumkin emas
169.255.0.1 -> mumkin emas
```

Ikkala frame ham ARP "request" operatsiyasi, farqi manba IP'da: probe'da `0.0.0.0` (host hali manzilga ega emas va ARP cache'larni buzmaydi), announcement'da esa o'z manzili. Birinchi va oxirgi 256 manzil (`169.254.0.x`, `169.254.255.x`) tanlanmaydi.

Endi martian. `l18b` da `log_martians` yoqilib, `l18a` dan manbasi `127.0.0.1` bo'lgan ICMP echo paket yuborildi (xom IP socket bilan, chunki oddiy ilova bunday paket yubora olmaydi). Paket interfeysga yetadi (`tcpdump` ko'radi), lekin yadro uni tashlaydi:

```bash
sysctl -w net.ipv4.conf.all.log_martians=1 net.ipv4.conf.v18b.log_martians=1
dmesg
```

```text
net.ipv4.conf.all.log_martians = 1
net.ipv4.conf.v18b.log_martians = 1
IPv4: martian source 192.0.2.2 from 127.0.0.1, on dev v18b
ll header: 00000000: 16 96 95 88 84 2d d2 9b 6c a2 e5 4e 08 00
```

Birinchi manzil (`192.0.2.2`) paketning nishoni, ikkinchisi (`127.0.0.1`) manbasi. Shu tajribada manbasi `10.99.0.5` bo'lgan paket esa qabul qilindi (`IcmpInEchos` hisoblagichi oshdi): private manba yadro uchun martian emas, uni perimetrda filtrlash tarmoq siyosati.

Nihoyat, CGNAT. Ikki abonent bir xil ichki tarmoqdan (`192.168.1.0/24`) ikki bosqichli NAT orqali serverga chiqadi: avval o'z CPE'sida, keyin provayderning CGN'ida. Orada `100.64.0.0/24` shared address space:

```net run
// Ikki abonent bir xil 192.168.1.0/24 ichki tarmoqdan: CPE NAT -> CGN NAT (100.64.0.0/24 oraliq) -> server
const sim = new net.Sim({ seed: 1 });
const server = sim.host("server", { ip: "203.0.113.10/24", gateway: "203.0.113.1" });
const cgn = sim.nat("cgn", { publicIp: "203.0.113.1" });
const sw = sim.switch("sw");
sim.connect(cgn, sw, { delay: 2 }, { a: "100.64.0.1/24" });          // cgn ichki tomoni (ifaces[0])
sim.connect(cgn, server, { delay: 5 }, { a: "203.0.113.1/24" });     // cgn tashqi tomoni (ifaces[1])
const cpes: any[] = [];
const subs = [1, 2].map((i) => {
  const host = sim.host("home" + i, { ip: "192.168.1.10/24", gateway: "192.168.1.1" });
  const cpe = sim.nat("cpe" + i, { publicIp: `100.64.0.${10 + i}` });
  sim.connect(host, cpe, { delay: 1 }, { b: "192.168.1.1/24" });      // cpe ichki tomoni
  sim.connect(cpe, sw, { delay: 2 }, { a: `100.64.0.${10 + i}/24` }); // cpe tashqi tomoni
  cpe.route("0.0.0.0/0", "100.64.0.1");
  cpes.push(cpe);
  return host;
});
const seen: string[] = [];
server.udpBind(9000, (m) => { seen.push(`${m.src}:${m.srcPort}`); server.udpSend(m.src, m.srcPort, "javob", { srcPort: 9000 }); });
const replies: string[] = [];
subs.forEach((h, i) => {
  h.udpBind(40000, (m) => replies.push(`home${i + 1} javob oldi (${m.src}:${m.srcPort})`));
  sim.after(10 + i, () => h.udpSend("203.0.113.10", 9000, "hello", { srcPort: 40000, size: 100 }));
});
sim.run();
console.log("server ko'rgan manbalar:", seen.join(", "));
console.log(replies.join("\n"));
console.log("CGN jadvali:");
net.table(cgn.natTable());
console.log("home1 CPE jadvali:");
net.table(cpes[0].natTable());
```

```text
server ko'rgan manbalar: 203.0.113.1:61000, 203.0.113.1:61001
home1 javob oldi (203.0.113.10:9000)
home2 javob oldi (203.0.113.10:9000)
CGN jadvali:
 proto | inside            | outside           | idleMs
-------+-------------------+-------------------+--------
 udp   | 100.64.0.11:61000 | 203.0.113.1:61000 | 6
 udp   | 100.64.0.12:61000 | 203.0.113.1:61001 | 5
home1 CPE jadvali:
 proto | inside             | outside           | idleMs
-------+--------------------+-------------------+--------
 udp   | 192.168.1.10:40000 | 100.64.0.11:61000 | 2
```

Ikkala abonent ichki manzili bir xil (`192.168.1.10:40000`), lekin CPE'larda ular turli `100.64.0.x` manzillarga aylandi, CGN esa ikkalasini bitta `203.0.113.1` ga, faqat portlari bilan farqlab (`61000` va `61001`) aylantirdi. Server ikkala abonentni bir manzildan keladi deb ko'radi. Shuning uchun serverda manzil bo'yicha ban qilsangiz, bitta abonent o'rniga ikkalasini bloklaysiz. Javob paketlari esa ikkala jadval bo'yicha teskari yo'l bilan to'g'ri yetdi.

### Mashq: manzilni turga ajratish

`kindOf(ip)` funksiyasini yozing. Starter faqat matnning boshiga qaraydi va chegaralarda xato qiladi:

```net run
type Kind = "private" | "cgnat" | "loopback" | "link-local" | "documentation" | "benchmark" | "this-network" | "reserved" | "broadcast" | "public";

// IPv4 manzil qaysi turga kirishini aniqlang (RFC 1918, 6598, 3927, 6890).
function kindOf(ip: string): Kind {
  // Bu starter manzilga matn sifatida qaraydi va chegaralarni noto'g'ri qo'yadi.
  if (ip.startsWith("10.") || ip.startsWith("192.168.") || ip.startsWith("172.")) return "private";
  if (ip.startsWith("127.")) return "loopback";
  if (ip.startsWith("169.254.")) return "link-local";
  return "public";
}

for (const ip of ["10.4.7.9", "172.32.0.1", "100.64.3.9", "192.0.2.44", "255.255.255.255"]) console.log(ip, "->", kindOf(ip));
```

```net test
check("172.16.0.0/12 chegaralari: 172.15.x va 172.32.x private emas", () =>
  kindOf("172.15.255.255") === "public" && kindOf("172.16.0.0") === "private" && kindOf("172.31.255.255") === "private" && kindOf("172.32.0.0") === "public");
check("CGNAT 100.64.0.0/10 chegaralari", () =>
  kindOf("100.63.255.255") === "public" && kindOf("100.64.0.0") === "cgnat" && kindOf("100.127.255.255") === "cgnat" && kindOf("100.128.0.0") === "public");
check("loopback butun 127.0.0.0/8", () => kindOf("127.0.0.1") === "loopback" && kindOf("127.200.3.4") === "loopback" && kindOf("126.255.255.255") === "public");
check("link-local faqat 169.254.0.0/16", () => kindOf("169.254.0.1") === "link-local" && kindOf("169.253.255.255") === "public" && kindOf("169.255.0.0") === "public");
check("documentation bloklari (uchtasi), qo'shni manzillar emas", () =>
  kindOf("192.0.2.255") === "documentation" && kindOf("198.51.100.7") === "documentation" && kindOf("203.0.113.200") === "documentation" && kindOf("192.0.3.0") === "public");
check("limited broadcast reserved'dan ajraladi (eng uzun prefix)", () => kindOf("255.255.255.255") === "broadcast" && kindOf("240.0.0.1") === "reserved" && kindOf("0.1.2.3") === "this-network");
```

Starter `172.32.0.1` ni private deb chiqaradi, `100.64.3.9`, `192.0.2.44` va `255.255.255.255` ni oddiy public deb ko'rsatadi.

## Qachon qo'llamaslik kerak

- **Private manzilni "xavfsiz" deb hisoblash.** Private manzil Internet'dan to'g'ridan-to'g'ri erishilmasligini bildiradi, lekin himoya emas: ichki tarmoqqa kirgan hujumchi uchun u ochiq. Xavfsizlik uchun firewall va autentifikatsiya kerak (95-dars).
- **`172.` yoki `100.` bilan boshlanishini tekshirish.** Private va CGNAT bloklari to'liq oktetga tekislanmagan. Bunday tekshiruv ham haqiqiy private manzillarni o'tkazib yuboradi, ham begona manzillarni private deb hisoblaydi. Prefix bilan solishtiring.
- **`100.64.0.0/10` ni ichki tarmoqda ishlatish.** Mijoz tarmog'ida ishlatilsa va keyin provayder CGN qo'ysa, ikki tomon ziddiyatga tushadi (RFC 6598 shu xavfni eslatadi). Ichki tarmoq uchun RFC 1918 yetarli.
- **CGNAT orqasida server ishlatish.** Kiruvchi ulanishlar yetmaydi. Public manzil kerak yoki chiquvchi tunnel/relay ishlatiladi.
- **Manzil bo'yicha foydalanuvchini aniqlash.** CGNAT va ofis NAT'lari ko'p odamni bitta manzilga yig'adi: rate limit, ban va geolokatsiya manzil bo'yicha noaniq. Qo'shimcha belgi (token, hisob) kerak.
- **Hujjat va testda real manzil ishlatish.** Misol uchun `192.0.2.0/24` kabi ajratilgan bloklarni oling: nusxalangan konfiguratsiya haqiqiy tizimga zarar qilmaydi.
- **Loopback'da "xavfsiz, hech kim ko'rmaydi" deb o'ylash.** `127.0.0.1` da tinglagan servis faqat shu mashinadagi jarayonlarga ochiq, lekin mashinadagi har jarayon unga ulana oladi (shu jumladan boshqa konteynerdagi emas, chunki konteynerning o'z loopback'i bor, 96-dars).

## Production'da

- Mashinada manzillar: `ip -br addr`. `169.254.x.y` ko'rinsa DHCP muammosi (25-dars). Marshrut: `ip route get <manzil>`. Loopback manzillar: `ip route show table local`.
- Yadro tashlayotgan "mumkin emas" paketlar: `sysctl net.ipv4.conf.all.log_martians` ni vaqtincha 1 qilib, `dmesg` da `martian source` qatorlarini qidiring. Log hajmi ko'p bo'lishi mumkin va yadro uni tezlik bo'yicha cheklaydi (`net_ratelimit`), shuning uchun tashxis tugagach qaytarib o'chiring. Hisoblagichga ishonmang: bu tajribada martian tashlashda `IpInAddrErrors` oshmadi, asosiy signal `log_martians` log'i.
- Perimetrda bogon filtri: Internet interfeysida private, loopback, link-local, CGNAT, hujjatlash va zaxira bloklari manbali paketlarni tashlang. Ichki interfeysda esa private manbalar normal: filtr interfeysga bog'langan bo'lsin.
- CGNAT shubhasi: router WAN manzili `100.64.0.0/10` ichida bo'lsa, abonent CGN orqasida. Tashqi servisdagi ko'rinadigan manzil (`curl` bilan "mening manzilim" servisi) WAN manzildan farq qilsa, ham shunday.
- Log va rate limit'da manzil bo'yicha hisoblashda NAT effektini hisobga oling; X-Forwarded-For va PROXY protocol haqida 93-darsda.
- Hujjatlarda, testlarda va misol konfiguratsiyada faqat RFC 5737 / RFC 3849 bloklaridan foydalaning.

## Xulosa

- IPv4 manzil maydonining bir qismi maxsus: RFC 6890 har blok uchun manba, nishon, forwardable va global atributlarini beradi. Manzilga qarab uning ma'nosini bilish kerak.
- RFC 1918: `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` private, ichki ishlatiladi va Internet'ga chiqmaydi (NAT orqali chiqadi). `172.16.0.0/12` aynan 172.16-172.31.
- `127.0.0.0/8` butun blok loopback; paket tarmoqqa chiqmaydi. Tashqi interfeysda loopback manbali paket martian: yadro tashlaydi.
- `169.254.0.0/16` link-local: DHCP yo'q bo'lganda host o'zi tanlaydi (ARP probe/announcement), router uzatmaydi. Serverda bu manzil ko'rinishi DHCP muammosi alomati.
- `100.64.0.0/10` CGNAT uchun shared address space: private ham, public ham emas. Ko'p abonent bitta public manzilni bo'lishadi: kiruvchi ulanish va manzil bo'yicha ban ishlamaydi.
- Chegaralarni matn emas, prefix bilan tekshiring; hujjat va misollarda faqat ajratilgan hujjatlash bloklaridan foydalaning.
