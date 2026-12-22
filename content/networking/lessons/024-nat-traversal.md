---
n: 24
slug: nat-traversal
title: "NAT traversal: STUN, TURN, ICE"
summary: "NAT ortidagi ikki host o'rtasida to'g'ridan-to'g'ri aloqa qanday o'rnatiladi. STUN Binding xabari bayt-bayt (magic cookie, transaction ID, XOR-MAPPED-ADDRESS, FINGERPRINT), NAT mapping va filtering turlari (full cone, restricted, port restricted, symmetric), UDP hole punching, NAT binding'ning idle timeout'i va keepalive, TURN relay, ICE nomzodlari va juftlar priority'si. Real STUN javobi nft masquerade ortida ushlanadi, hole punching natijasi esa NAT turlari matritsasida modellashtiriladi."
duration: 50
sources:
  - id: rfc8489
    note: "5-bo'lim (STUN xabar header'i: magic cookie, transaction ID, class va method bitlari), 14.2 (XOR-MAPPED-ADDRESS), 14.7 (FINGERPRINT: CRC-32 va 0x5354554e), 6.2.1 (UDP uchun retransmission), 8.1 (3478 va 5349 portlari)"
  - id: rfc8656
    note: "TURN: relay'ning ishlash sxemasi (3-bo'lim), Allocate va long-term credentials (401 bilan boshlanadigan dialog), Allocation lifetime 600 s, permission 300 s, ChannelData (4 bayt header, 0x4000-0x4FFF kanal raqamlari), relay va peer orasida faqat UDP"
  - id: rfc8445
    note: "ICE: nomzod turlari (host, server reflexive, peer reflexive, relayed), 5.1.2.1 va 5.1.2.2 (priority formulasi va type preference tavsiyalari), 6.1.2.3 (nomzod juftlarining priority formulasi), 6.1.2.6 (juft holatlari), controlling va controlled rollar"
  - id: rfc4787
    note: "NAT mapping va filtering xatti-harakatlari terminologiyasi (endpoint-independent, address-dependent, address and port-dependent) va ular UDP hole punching'ga ta'siri"
quiz:
  - q: "Uyingizdagi router ortidagi ilova STUN serverga so'rov yubordi va javobda `203.0.113.1:40000` oldi. Bu manzil nimani bildiradi?"
    options:
      - "STUN serverning so'rovni qabul qilgan o'z tashqi manzili va porti"
      - "STUN server ko'rgan, NAT tashqarisidagi manba manzil va port"
      - "Mijozning ichki IP manzili va porti, STUN uni shifrlab qaytargan"
      - "Ikkala host orasidagi sessiya uchun STUN ajratgan relay manzili"
    answer: 1
    explain: "STUN serverning yagona ishi: so'rovning manba manzil:portini (NAT o'zgartirgandan keyingisini) javobga yozish. Bu server reflexive manzil. U tashqaridan yetib kelishini kafolatlamaydi: filtering qoidalari va mapping turi (symmetric NAT'da mapping har manzil uchun yangi) buni belgilaydi. Ichki IP javobda yo'q, kalit almashinuvi STUN vazifasi emas."
  - q: "Ikkala peer ham symmetric NAT ortida. STUN orqali o'z srflx manzillarini bilib, signaling orqali almashdilar va bir vaqtda probe yuborishdi, lekin aloqa o'rnatilmadi. Sabab nima?"
    options:
      - "STUN serveri javobni kechiktirdi va probe'lar yuborilguncha srflx manzillar eskirib qoldi"
      - "UDP hole punching ishlamaydi: NAT'da teshik ochish uchun avval TCP ulanishi o'rnatilishi kerak"
      - "Probe'lar juda tez yuborildi: ikkala NAT mapping yaratishi uchun 1 soniya kutish kerak edi"
      - "Symmetric NAT har yangi manzilga boshqa tashqi port ajratadi, STUN ko'rgan port peer uchun yaramaydi"
    answer: 3
    explain: "Mapping address-and-port-dependent bo'lganda srflx manzil faqat STUN server bilan aloqa uchun amal qiladi. Peer'ga ketadigan paket yangi mapping oladi, uning porti boshqa tomon uchun noma'lum. Modelda faqat symmetric va symmetric yoki port restricted juftligi yiqildi. Chiqish yo'li: TURN relay. Vaqt sabab emas, STUN kechikishi ham emas."
  - q: "Telefon NAT ortida UDP oqimini qabul qilmoqda. Trafik to'xtab, 40 soniya jim bo'lgandan keyin tashqaridan yuborilgan paketlar yetib kelmay qoldi. Eng ehtimolli sabab va yechim?"
    options:
      - "NAT binding idle timeout bilan o'chgan; har 15-20 soniyada kichik keepalive yuborish kerak"
      - "STUN serveri jimlik sabab sessiyani yopgan; STUN so'rovini qayta yuborish kifoya qiladi"
      - "UDP datagram'lar 30 soniyadan keyin tarmoqda eskiradi; ularni tez-tez qayta yuborish kerak"
      - "TURN allocation'ning 600 soniyalik lifetime'i tugagan; uni Refresh bilan uzaytirish kerak"
    answer: 0
    explain: "NAT jadvalidagi yozuv faqat trafik borida yashaydi. Linux'da `nf_conntrack_udp_timeout` 30 soniya (shu muhitda `sysctl` bilan o'qildi), ikki tomonlama trafik bo'lgan oqim uchun `nf_conntrack_udp_timeout_stream` 120 soniya. Yozuv o'chgach tashqaridan kelgan paketga mos mapping yo'q. TURN lifetime 600 s bo'lsa ham relay ishlatilmagan edi, STUN esa sessiyaga ega emas."
  - q: "ICE'da host nomzod bilan relay nomzod juftligi va srflx bilan srflx juftligidan qaysi biri avval tekshiriladi va nega?"
    options:
      - "Relay avval: u deyarli har qanday NAT ortidan ishlaydi, shuning uchun priority'si baland"
      - "Tartib tasodifiy: priority nomzodlarni nomlash uchun, tekshirish navbatiga ta'sir qilmaydi"
      - "srflx-srflx avval: relay type preference 0, juft priority'sida esa kichik qiymat (MIN) hal qiladi"
      - "Tartibni controlled agent o'zi tanlaydi: juft priority'si faqat uning qiymatidan olinadi"
    answer: 2
    explain: "Juft priority'si `2^32 * MIN(G, D) + 2 * MAX(G, D) + (G > D ? 1 : 0)`. Relay nomzod priority'si 2^24 dan kichik, shuning uchun MIN uni o'z ichiga olgan har qanday juftlik jadvalning oxirida. Laboratoriyada 9 juftlikdan relay'li oltitasi pastda. Maqsad: ishlasa, arzon va tez yo'lni (to'g'ridan-to'g'ri) tanlash, TURN trafigini server orqali o'tkazmaslik."
  - q: "Dastur STUN javobidagi XOR-MAPPED-ADDRESS portini `0xbd52` deb o'qidi. Magic cookie yuqori 16 biti `0x2112`. Haqiqiy port nechta?"
    options:
      - "48466, chunki port XOR qilinmaydi, cookie faqat manzilga qo'llanadi"
      - "40000, chunki port cookie'ning yuqori 16 biti bilan XOR qilingan"
      - "56942, chunki cookie'ning yuqori 16 bitini portga qo'shish kerak"
      - "39996, chunki cookie'ning yuqori 16 bitini portdan ayirish kerak"
    answer: 1
    explain: "XOR qaytariladigan amal: yana shu qiymat bilan XOR qilsangiz asl port chiqadi, 0x9c40 = 40000. Maqsad: ba'zi NAT va ALG'lar paket ichidagi IP manzilni topib o'zgartirib yuborar edi, XOR qilingan manzil ularga tanish ko'rinmaydi. IPv4 manzil butun cookie bilan, IPv6 esa cookie va transaction ID bilan XOR qilinadi."
  - q: "Mikroservis webhook qabul qiladi va uning serveri NAT ortida (provayder CGNAT). Tashqaridan hech kim ulana olmaydi. STUN va ICE bu muammoni hal qiladimi?"
    options:
      - "Ha: STUN server public manzilni ochib beradi, shuning uchun har qanday mijoz unga ulana oladi"
      - "Ha: TURN relay peer tomonga TCP ham uzatadi, shuning uchun har qanday TCP serverga yaraydi"
      - "Yo'q: ommaviy server uchun port forwarding, reverse tunnel yoki public IP kerak bo'ladi"
      - "Ha: IPv6 yoqilsa STUN CGNAT ortidagi IPv4 manzilga ham tashqaridan yo'l ochib beradi"
    answer: 2
    explain: "NAT traversal ikki tomon bir vaqtda urinadigan peer-to-peer aloqa (WebRTC, o'yin, VoIP) uchun mo'ljallangan. Ixtiyoriy begona mijoz uchun ochiq server NAT ortida bo'la olmaydi. TURN ham buni almashtirmaydi: u relay'ni oldindan ruxsat berilgan peer'lar uchun ochadi (asosiy RFC 8656 da UDP bilan). IPv6'da NAT yo'q (26-darsda), lekin bu STUN'ni 'yoqish' emas, manzillash modelini o'zgartirish."
task:
  title: "STUN javobidan XOR-MAPPED-ADDRESS ni o'qing"
  prompt: |
    `xorMapped(msg)` funksiyasini yozing. U STUN xabaridan `XOR-MAPPED-ADDRESS` (tur `0x0020`) atributini topib, `"ip:port"` satrini qaytaradi. Atribut bo'lmasa `null`.

    - Xabar 20 baytli header bilan boshlanadi, undan keyin atributlar: 2 bayt tur, 2 bayt uzunlik, qiymat. Qiymat 4 baytgacha nol bilan to'ldiriladi, lekin uzunlik maydoni to'ldirishni hisobga olmaydi.
    - `XOR-MAPPED-ADDRESS` qiymati: 1 bayt nol, 1 bayt oila (1 = IPv4), 2 bayt port, 4 bayt manzil. Port magic cookie'ning yuqori 16 biti bilan, manzil butun cookie (`0x2112a442`) bilan XOR qilingan.
    - Faqat IPv4 kerak. Testlar boshqa xabarlar bilan ham tekshiradi: oldida to'ldirishni talab qiladigan atribut bo'lishi mumkin.
  lang: ts
  starter: |
    // STUN xabaridan XOR-MAPPED-ADDRESS ni "ip:port" ko'rinishida qaytaradi (IPv4).
    // Atribut yo'q bo'lsa null.
    const MAGIC = 0x2112a442;

    function xorMapped(msg: Uint8Array): string | null {
      let off = 20; // 20 baytli header'dan keyin atributlar boshlanadi
      while (off + 4 <= msg.length) {
        const type = (msg[off] << 8) | msg[off + 1];
        const len = (msg[off + 2] << 8) | msg[off + 3];
        // TODO: type 0x0020 bo'lsa qiymatni XOR bilan ochib qaytaring
        off += 4 + len; // TODO: atribut 4 baytga to'ldiriladi (padding)
      }
      return null;
    }

    const resp = net.hex(`01 01 00 24 21 12 a4 42 01 02 03 04 05 06 07 08 09 0a 0b 0c
      00 20 00 08 00 01 bd 52 ea 12 d5 43 80 22 00 09 6d 69 6e 69 2d 73 74 75 6e 00 00 00 80 28 00 04 29 2a 06 27`);
    console.log(xorMapped(resp));
  solution: |
    // STUN xabaridan XOR-MAPPED-ADDRESS ni "ip:port" ko'rinishida qaytaradi (IPv4).
    // Atribut yo'q bo'lsa null.
    const MAGIC = 0x2112a442;

    function xorMapped(msg: Uint8Array): string | null {
      let off = 20; // 20 baytli header'dan keyin atributlar boshlanadi
      while (off + 4 <= msg.length) {
        const type = (msg[off] << 8) | msg[off + 1];
        const len = (msg[off + 2] << 8) | msg[off + 3];
        if (type === 0x0020 && len >= 8 && msg[off + 5] === 0x01) {
          const v = off + 4;
          const port = ((msg[v + 2] << 8) | msg[v + 3]) ^ (MAGIC >>> 16);
          const addr = (((msg[v + 4] << 24) | (msg[v + 5] << 16) | (msg[v + 6] << 8) | msg[v + 7]) ^ MAGIC) >>> 0;
          return `${net.ipv4.format(addr)}:${port}`;
        }
        off += 4 + len + ((4 - (len % 4)) % 4); // atribut 4 baytga to'ldiriladi
      }
      return null;
    }

    const resp = net.hex(`01 01 00 24 21 12 a4 42 01 02 03 04 05 06 07 08 09 0a 0b 0c
      00 20 00 08 00 01 bd 52 ea 12 d5 43 80 22 00 09 6d 69 6e 69 2d 73 74 75 6e 00 00 00 80 28 00 04 29 2a 06 27`);
    console.log(xorMapped(resp));
  solutionNotes: |
    - Atributlar ketma-ket joylashgan (TLV). Keyingisiga o'tishda `4 + len` ga yana `(4 - len % 4) % 4` bayt padding qo'shiladi: SOFTWARE kabi 9 baytlik qiymatdan keyin 3 bayt nol bor.
    - Port va manzilni ochish uchun XOR'ni qaytarish kifoya, chunki `x ^ k ^ k = x`. Port faqat cookie'ning yuqori 16 biti (`0x2112`) bilan, manzil esa 32 bit bilan.
    - JavaScript'da bit amallari 32 bitli ishorali son beradi: manzilni `>>> 0` bilan ishorasiz songa aylantirib `net.ipv4.format` ga bering.
    - IPv6 uchun manzil cookie va 96 bitli transaction ID birlashmasi bilan XOR qilinadi (RFC 8489 14.2); bu mashqda kerak emas.
  checklist:
    - "Atribut ro'yxati 20-baytdan boshlab, `4 + uzunlik + padding` qadam bilan aylanadi"
    - "Port cookie'ning yuqori 16 biti bilan XOR qilinadi"
    - "Manzil butun 32 bitli cookie bilan XOR qilinadi va ishorasiz songa aylantiriladi"
    - "Atribut topilmasa `null` qaytariladi"
---

## Muammo

Jamoangiz mijozlar o'rtasida video qo'ng'iroq qiladigan ilova yozmoqda: ikki telefon bir-biriga to'g'ridan-to'g'ri ovoz va video yuborishi kerak, aks holda har soniyadagi megabitlar sizning serveringiz orqali o'tadi va hisob-kitob qimmatlashadi. Ikkala telefon ham uy routerlari ortida: ularning IP manzillari `192.168.x.x` va tashqaridan ko'rinmaydi. Birinchisi ikkinchisiga paket yubora olmaydi: manzilni bilmaydi, bilgan taqdirda ham ikkinchisining NAT'i kutilmagan paketni tashlaydi (23-darsda ko'rdik: NAT jadvalida yozuv faqat ichkaridan chiqqan trafikdan paydo bo'ladi).

Ayrim juftliklarda aloqa 200 ms ichida o'rnatiladi, boshqalarida hech qachon o'rnatilmaydi va ilova serverga qaytib tushadi. "Nega faqat ba'zi foydalanuvchilarda?" degan savolga javob berish uchun NAT'ning ichki qoidalarini va ularni aylanib o'tish mexanizmlarini bilish kerak: STUN, TURN va ICE.

## Asosiy g'oya

NAT traversal uchta savolga javob beradi: tashqaridan qaysi manzil bilan ko'rinaman (STUN), to'g'ridan-to'g'ri yo'l ochila olmasa nima qilaman (TURN) va ko'p mumkin bo'lgan yo'llardan qaysi birini tanlayman (ICE).

### NAT'ning ikki xatti-harakati: mapping va filtering

RFC 4787 NAT'ning UDP bilan xulqini ikki mustaqil o'qqa ajratadi.

**Mapping** (ichki `manba IP:port` qaysi tashqi `IP:port` ga aylanadi). Endpoint-independent mapping'da ichki manzil qaysi tashqi manzilga yuborishidan qat'i nazar bitta tashqi port oladi. Address-and-port-dependent mapping'da har yangi manzil:port uchun yangi tashqi port ajratiladi.

**Filtering** (tashqaridan kelgan paketni kim yuborgan bo'lsa o'tkazadi). Endpoint-independent filtering har kimni o'tkazadi, address-dependent faqat ichkaridan oldin paket yuborilgan IP manzildan, address-and-port-dependent faqat oldin paket yuborilgan aynan shu IP:port'dan keladigan paketlarni.

An'anaviy nomlar shu o'qlarning kombinatsiyasi: full cone (endpoint-independent mapping va filtering), restricted cone, port restricted cone va **symmetric NAT** (address-and-port-dependent mapping va filtering). Linux `nft masquerade` odatda ichki portni saqlab qoladi; `random` bayrog'i bilan har oqim uchun tasodifiy port tanlaydi, ya'ni symmetric'ga yaqin xulq beradi. Mapping turi toza bo'lmasa ham, yetarlicha izchil emas: ko'pchilik uy router'lari ham port restricted turiga yaqin ishlaydi, lekin buni faqat o'lchab bilasiz.

### STUN: tashqaridan qanday ko'rinaman?

Ichkaridagi host o'z tashqi manzilini bilmaydi: u faqat `192.168.x.x` ni ko'radi. **STUN** (Session Traversal Utilities for NAT) bu muammoni eng oddiy yo'l bilan hal qiladi: tashqaridagi serverga `Binding request` yuboriladi, server so'rovning manba manzil:portini (NAT o'zgartirgandan keyingi) javobga yozib qaytaradi. Bu **server reflexive** manzil (srflx). STUN serveri sessiya holatini saqlamaydi: so'rov keldi, javob ketdi. Standart port 3478 (UDP va TCP), TLS va DTLS uchun 5349 (RFC 8489 8.1). UDP orqali ishlaganda so'rov yo'qolsa mijoz qayta yuboradi: boshlang'ich RTO kamida 500 ms, har urinishda ikki baravar oshadi, so'rovlarning umumiy soni odatda 7 (RFC 8489 6.2.1).

### UDP hole punching

Endi ikkala peer ham o'z srflx manzilini bilsa va uni signaling kanali (sizning server, WebSocket) orqali bir-biriga yuborsa, nima bo'ladi? Har tomon ikkinchisining srflx manziliga **bir vaqtda** paket yuboradi. A'ning NAT'i o'z jadvalida "ichki A manzili B'ning tashqi manziliga yozdi" yozuvini yaratadi. Shu tufayli B'dan kelgan paket (A'ning nuqtai nazaridan "javob") filtering'dan o'tadi. B tomonda ham xuddi shu. Bu **UDP hole punching**: ikkala NAT'da bir-biriga qarshi teshik ochiladi. U faqat mapping endpoint-independent bo'lsa ishlaydi: srflx portni STUN server bilan aloqada oldik, peer bilan aloqada ham o'sha port ishlatilishi kerak.

### TURN: yo'l topilmasa

Symmetric NAT yoki qat'iy firewall ortida hole punching ishlamaydi. **TURN** (Traversal Using Relays around NAT) shunda relay server beradi. Mijoz TURN serverga `Allocate` so'rovi yuboradi; server avval 401 bilan javob beradi va mijoz long-term credentials bilan qayta so'raydi, chunki relay resurs sarflaydi. Muvaffaqiyatda server mijozga **relayed** manzil beradi. Peer shu manzilga yuboradi, server ma'lumotni mijozga uzatadi. Tarkibida: allocation lifetime 600 soniya (`Refresh` bilan uzaytiriladi), permission 300 soniya, channel binding 10 daqiqa (RFC 8656). Ma'lumot ikki xil yo'l bilan uzatiladi: `Send` va `Data` indication (STUN formatida, har xabarda peer manzili bor) yoki `ChannelBind` dan keyin 4 baytli `ChannelData` header (kanal raqami `0x4000`-`0x4FFF`), bu overhead'ni kamaytiradi. Relay va peer orasida TURN har doim UDP ishlatadi, mijoz va server orasida esa UDP, TCP, TLS yoki DTLS bo'lishi mumkin.

TURN ishonchli, lekin qimmat: butun trafik sizning serveringiz orqali o'tadi va uning bandwidth'i uchun siz to'laysiz. Shuning uchun ICE uni oxirgi chora sifatida tanlaydi.

### ICE: hammasini bir joyga yig'ish

**ICE** (Interactive Connectivity Establishment, RFC 8445) har agent uchun nomzodlar (candidate) ro'yxatini yig'adi: **host** (interfeysning o'z manzili), **server reflexive** (STUN'dan), **relayed** (TURN'dan) va aloqa paytida topiladigan **peer reflexive**. Nomzodlar signaling orqali almashiladi. Keyin har ikki tomonning nomzodlaridan juftliklar tuziladi, priority bo'yicha saralanadi va har juftlik uchun STUN `Binding` so'rovi (connectivity check) yuboriladi. Birinchi ishlagan eng yuqori priority'li juftlik tanlanadi. Rollar: bir agent controlling (u nomzodni nomzod qiladi, `USE-CANDIDATE` bilan), ikkinchisi controlled.

## Chuqurroq: STUN xabari va ICE priority

### STUN header va atributlar

STUN xabari 20 baytli header va TLV atributlaridan iborat (RFC 8489 5-bo'lim):

| Maydon | O'lcham | Ma'no |
|---|---|---|
| nol bitlar | 2 bit | har doim 00: STUN'ni boshqa protokollardan ajratishga yordam beradi |
| message type | 14 bit | method (Binding = `0x001`) va class (request, indication, success, error) bitlari aralash joylashgan |
| message length | 16 bit | header'siz uzunlik, 4 ga karrali |
| magic cookie | 32 bit | doim `0x2112a442` |
| transaction ID | 96 bit | so'rov va javobni bog'laydi |

Shu sababli Binding request `0x0001`, Binding success response `0x0101`. Atribut: 2 bayt tur, 2 bayt uzunlik, qiymat, 4 baytga to'ldirish (padding uzunlikka kirmaydi). `XOR-MAPPED-ADDRESS` (tur `0x0020`) qiymati: nol bayt, oila (`0x01` IPv4), port va manzil. Port magic cookie'ning yuqori 16 biti bilan, IPv4 manzil butun cookie bilan, IPv6 manzil cookie va transaction ID bilan XOR qilinadi (14.2). XOR nega kerak: eski NAT'lar va ALG'lar paket ichida o'z IP manzilini ko'rib "yordam berib" o'zgartirib yuborar edi; XOR qilingan qiymat ularga tanish ko'rinmaydi. `FINGERPRINT` (tur `0x8028`) doim oxirgi atribut: xabarning shu atributgacha qismining CRC-32 qiymati `0x5354554e` bilan XOR qilingan, header uzunligi esa hisoblashdan oldin fingerprint'ni ham o'z ichiga oladi (14.7).

### Nomzod va juft priority'si

Nomzod priority'si (RFC 8445 5.1.2.1): `2^24 * typePref + 2^8 * localPref + (256 - component)`. Tavsiya etilgan type preference: host 126, peer reflexive 110, server reflexive 100, relayed 0 (5.1.2.2). Juft priority'si (6.1.2.3) `2^32 * MIN(G, D) + 2 * MAX(G, D) + (G > D ? 1 : 0)`, bu yerda G controlling, D controlled agent nomzodining priority'si. MIN'ning vazni katta bo'lgani uchun eng zaif nomzod butun juftlikning o'rnini belgilaydi: ichida relay nomzod bo'lgan juftlik har doim oxirida. Bu "to'g'ridan-to'g'ri yo'lni birinchi, relay'ni oxirgi" qoidasining matematikasi.

### Binding'ning umri

NAT jadvalidagi yozuv idle timeout bilan o'chadi. Shu muhitdagi Linux'da `nf_conntrack_udp_timeout` 30 soniya, ikki tomonlama trafik ko'rilgan UDP oqim uchun `nf_conntrack_udp_timeout_stream` 120 soniya (`sysctl` bilan o'qildi; uy router'larida boshqa bo'lishi mumkin). Shuning uchun ochilgan teshikni saqlash uchun ICE tanlangan juftlik bo'yicha davriy keepalive yuboradi (Tr, tavsiya 15 soniya, RFC 8445 11-bo'lim). Xuddi shu muammo 47-darsda TCP uchun ko'rinadi.

## Misol: haqiqiy STUN va hole punching modeli

### Real STUN javobi NAT ortida

Ikki network namespace orasida `nft masquerade` router: mijoz `10.24.0.2`, router tashqi tomonda `203.0.113.1`, STUN server `203.0.113.10` va `203.0.113.11` (Python'da yozilgan kichik server, `Binding request` ga `XOR-MAPPED-ADDRESS`, `SOFTWARE` va `FINGERPRINT` bilan javob beradi). Mijoz doim 40010-port bilan ikkala serverga so'rov yuboradi. Router qoidasi avval oddiy `masquerade`, keyin `masquerade random`:

```bash
ip netns exec r24 nft add rule ip nat post oifname v24rs masquerade
ip netns exec c24 python3 stun_cli.py 203.0.113.10 40010
ip netns exec c24 python3 stun_cli.py 203.0.113.11 40010
ip netns exec r24 nft add rule ip nat post oifname v24rs masquerade random
```

```text
# masquerade
203.0.113.10 -> mapped 203.0.113.1 40010
203.0.113.11 -> mapped 203.0.113.1 40010
# masquerade random
203.0.113.10 -> mapped 203.0.113.1 36037
203.0.113.11 -> mapped 203.0.113.1 59527
```

Oddiy `masquerade` bilan ikkala server ham bir xil `203.0.113.1:40010` ni ko'rdi: bu endpoint-independent mapping, hole punching ishlaydi. `random` bayrog'i bilan har server boshqa port (36037 va 59527) ko'rdi: bu symmetric xulq. Birinchi serverdan olingan srflx manzil ikkinchi manzilga yuborilgan paket uchun yaroqsiz. Ikkala xulq bitta mashinada, bitta bayroq farqi bilan.

Endi o'sha javobni tcpdump bilan ushlaymiz (`tcpdump -i v24rs -nn -XX udp port 3478`) va uni laboratoriyada bayt-bayt ochamiz. Xuddi shu faylni `tshark -r plain.pcap -V` ham o'qidi va `XOR-MAPPED-ADDRESS: 203.0.113.1:40000`, `CRC-32: 0x292a0627 [correct]` deb tasdiqladi (u ushlash paytidagi alohida port 40000 bilan; dump'dagi hamma qiymat shundan):

```net run
const frame = net.hex(`
  0x0000:  de7f b0fa a98a da17 bf19 93cb 0800 4500
  0x0010:  0054 8eed 4000 4011 339f cb00 710a cb00
  0x0020:  7101 0d96 9c40 0040 785e 0101 0024 2112
  0x0030:  a442 0102 0304 0506 0708 090a 0b0c 0020
  0x0040:  0008 0001 bd52 ea12 d543 8022 0009 6d69
  0x0050:  6e69 2d73 7475 6e00 0000 8028 0004 292a
  0x0060:  0627`);
const ip = net.ipv4.decode(net.ethernet.decode(frame).payload);
const udp = net.udp.decode(ip.payload, ip);
const msg = udp.payload;
const r = new net.Reader(msg);
const type = r.u16(), length = r.u16(), cookie = r.u32();
const txid = net.toHex(r.take(12), "");
console.log(`type=0x${type.toString(16).padStart(4, "0")} length=${length} cookie=0x${cookie.toString(16)} txid=${txid}`);

const names: Record<number, string> = { 0x0001: "MAPPED-ADDRESS", 0x0020: "XOR-MAPPED-ADDRESS", 0x8022: "SOFTWARE", 0x8028: "FINGERPRINT" };
const rows: object[] = [];
let off = 20;
while (off < msg.length) {
  const a = new net.Reader(msg.subarray(off));
  const t = a.u16(), l = a.u16();
  const v = a.take(l);
  let value = net.toHex(v, "");
  if (t === 0x0020) {
    const port = ((v[2] << 8) | v[3]) ^ (cookie >>> 16);
    const addr = ((v[4] << 24) | (v[5] << 16) | (v[6] << 8) | v[7]) ^ cookie;
    value = `${net.ipv4.format(addr >>> 0)}:${port}`;
  } else if (t === 0x8022) value = net.ascii(v);
  rows.push({ tur: "0x" + t.toString(16).padStart(4, "0"), nom: names[t] ?? "?", uzunlik: l, qiymat: value });
  off += 4 + l + ((4 - (l % 4)) % 4);
}
net.table(rows);

const fp = (net.crc32(msg.subarray(0, msg.length - 8)) ^ 0x5354554e) >>> 0;
console.log("FINGERPRINT hisoblandi: 0x" + fp.toString(16), "xabarda: 0x" + net.toHex(msg.subarray(msg.length - 4), ""));
```

```text
type=0x0101 length=36 cookie=0x2112a442 txid=0102030405060708090a0b0c
 tur    | nom                | uzunlik | qiymat
--------+--------------------+---------+-------------------
 0x0020 | XOR-MAPPED-ADDRESS | 8       | 203.0.113.1:40000
 0x8022 | SOFTWARE           | 9       | mini-stun
 0x8028 | FINGERPRINT        | 4       | 292a0627
FINGERPRINT hisoblandi: 0x292a0627 xabarda: 0x292a0627
```

Atribut ro'yxatida `XOR-MAPPED-ADDRESS` (8 bayt, padding yo'q), `SOFTWARE` (9 bayt: keyingi 3 bayt nol) va `FINGERPRINT`. Port `0xbd52 XOR 0x2112 = 0x9c40`, ya'ni 40000, manzil `ea 12 d5 43 XOR 21 12 a4 42` = `cb 00 71 01`, ya'ni `203.0.113.1`. Oxirgi qatorda CRC-32 qayta hisoblandi va xabardagi bilan mos tushdi.

### NAT binding umri

Endi simulyatorda NAT'ning idle timeout'ini ko'ramiz. `sim.nat` modelida yozuv 30 soniya trafiksiz qolsa o'chadi (real Linux'ning UDP default'iga o'xshash tanlangan). Mijoz STUN so'rovi bilan binding ochadi, begona host esa 1 soniyada va 45 soniyada shu tashqi manzilga yuboradi. Ikkinchi senariyda mijoz har 15 soniyada keepalive yuboradi. Modeldagi NAT filtering qilmaydi (full cone), shuning uchun begona host 1 soniyada o'tadi:

```net run
// Mijoz NAT ortida, STUN server va "begona" host NAT'dan tashqarida (modelda).
function scenario(keepaliveEvery: number | null) {
  const sim = new net.Sim({ seed: 1 });
  const client = sim.host("client", { ip: "192.168.0.10/24", gateway: "192.168.0.1" });
  const nat = sim.nat("nat", { publicIp: "203.0.113.1" });
  const stun = sim.host("stun", { ip: "198.51.100.10/24", gateway: "198.51.100.1" });
  const other = sim.host("other", { ip: "198.51.100.20/24", gateway: "198.51.100.254" });
  sim.connect(client, nat, { delay: 1 }, { b: "192.168.0.1/24" });
  sim.connect(nat, stun, { delay: 10 }, { a: "198.51.100.1/24", b: "198.51.100.10/24" });
  sim.connect(nat, other, { delay: 10 }, { a: "198.51.100.254/24", b: "198.51.100.20/24" });

  let mapped = "";
  const arrived: string[] = [];
  // "STUN server": ko'rgan manba manzilni javobda qaytaradi.
  stun.udpBind(3478, (m) => stun.udpSend(m.src, m.srcPort, `${m.src}:${m.srcPort}`, { srcPort: 3478 }));
  client.udpBind(5000, (m) => {
    if (m.src === "198.51.100.10") mapped = String(m.data);
    else arrived.push(`${m.data} @ ${sim.now.toFixed(0)} ms`);
  });
  const bind = () => client.udpSend("198.51.100.10", 3478, "binding request", { srcPort: 5000 });
  sim.at(0, bind);
  if (keepaliveEvery) for (let t = keepaliveEvery; t < 60_000; t += keepaliveEvery) sim.at(t, bind);
  const poke = (t: number, text: string) => sim.at(t, () => {
    const port = Number(mapped.split(":")[1]);
    other.udpSend("203.0.113.1", port, text, { srcPort: 9999 });
  });
  poke(1_000, "1 s");
  poke(45_000, "45 s");
  sim.run({ until: 61_000 });
  return { keepalive: keepaliveEvery ? `har ${keepaliveEvery / 1000} s` : "yo'q", STUN_javobi: mapped, begona_paket_1s: arrived.some((a) => a.startsWith("1 s")), begona_paket_45s: arrived.some((a) => a.startsWith("45 s")), NAT_tashladi: nat.dropped.length };
}
net.table([scenario(null), scenario(15_000)]);
```

```text
 keepalive | STUN_javobi       | begona_paket_1s | begona_paket_45s | NAT_tashladi
-----------+-------------------+-----------------+------------------+--------------
 yo'q      | 203.0.113.1:61000 | true            | false            | 1
 har 15 s  | 203.0.113.1:61000 | true            | true             | 0
```

Keepalive'siz 45-soniyadagi paketni NAT tashladi: jadvalda yozuv yo'q (`NAT_tashladi` 1). Keepalive bilan binding tirik, paket o'tdi. Tanlangan 15 soniya ICE'ning keepalive intervaliga (Tr) mos: RFC 8445 11-bo'limiga ko'ra agent tanlangan juftlikda Tr soniya paket yuborilmasa keepalive yuboradi, Tr 15 soniya tavsiya etiladi va undan kichik bo'lmasligi kerak. Bu qiymat NAT timeout'idan kichik bo'lishi shart: 30 soniyalik Linux default'ida u ishlaydi, lekin 10 soniyalik timeout'li NAT'da yetmaydi.

### Qaysi NAT juftliklarida hole punching ishlaydi

Endi mapping va filtering'ni modellaymiz. `Nat` klassi (oddiy TypeScript, `net.Sim` emas, chunki `sim.nat` faqat full cone) ikkala o'qni sozlaydi. Har juftlik uchun: ikkala peer STUN bilan srflx manzilini oladi, almashadi, 3 raund bir vaqtda probe yuboradi va kelgan paketning manbasini yangi (peer reflexive) manzil sifatida eslab qoladi. Aloqa ikkala tomon ham kamida bitta paket olsa o'rnatilgan hisoblanadi:

```net run
type Mapping = "EIM" | "APDM";          // endpoint-independent / address-and-port-dependent mapping
type Filtering = "EIF" | "ADF" | "APDF"; // endpoint-independent / address-dependent / address-and-port-dependent
type Ep = { ip: string; port: number };
const key = (e: Ep) => `${e.ip}:${e.port}`;

class Nat {
  private ext = new Map<string, number>();                 // mapping kaliti -> tashqi port
  private info = new Map<number, { inside: Ep; sent: Set<string> }>();
  private next = 50000;
  constructor(readonly publicIp: string, readonly mapping: Mapping, readonly filtering: Filtering) {}
  // Ichkaridan chiqish: tashqi manba manzilni qaytaradi.
  out(inside: Ep, dst: Ep): Ep {
    const k = this.mapping === "EIM" ? key(inside) : key(inside) + ">" + key(dst);
    if (!this.ext.has(k)) { const p = this.next++; this.ext.set(k, p); this.info.set(p, { inside, sent: new Set() }); }
    const port = this.ext.get(k)!;
    this.info.get(port)!.sent.add(this.filtering === "ADF" ? dst.ip : key(dst));
    return { ip: this.publicIp, port };
  }
  // Tashqaridan kirish: ichki manzilni qaytaradi yoki null (filtr tashladi).
  in(port: number, from: Ep): Ep | null {
    const e = this.info.get(port);
    if (!e) return null;
    if (this.filtering === "EIF") return e.inside;
    const ok = e.sent.has(this.filtering === "ADF" ? from.ip : key(from));
    return ok ? e.inside : null;
  }
}

type Peer = { nat: Nat; addr: Ep; known: Ep[]; got: boolean };
function punch(a: Nat, b: Nat) {
  const S: Ep = { ip: "192.0.2.10", port: 3478 };
  const A: Peer = { nat: a, addr: { ip: "192.168.1.10", port: 5000 }, known: [], got: false };
  const B: Peer = { nat: b, addr: { ip: "192.168.2.10", port: 5000 }, known: [], got: false };
  // 1. STUN: har tomon S dan o'z "srflx" manzilini oladi va signaling orqali almashadi.
  const srflxA = a.out(A.addr, S), srflxB = b.out(B.addr, S);
  A.known = [srflxB]; B.known = [srflxA];
  // 2. Bir vaqtda probe yuborish. Qabul qilingan paketning manbasi "peer-reflexive" nomzod bo'lib, ro'yxatga qo'shiladi.
  for (let round = 1; round <= 3; round++) {
    const sends: { from: Peer; to: Peer; src: Ep; dst: Ep }[] = [];
    for (const [me, peer] of [[A, B], [B, A]] as [Peer, Peer][]) {
      for (const dst of me.known) sends.push({ from: me, to: peer, src: me.nat.out(me.addr, dst), dst });
    }
    for (const s of sends) {
      if (s.dst.ip !== s.to.nat.publicIp) continue;
      if (s.to.nat.in(s.dst.port, s.src)) {
        s.to.got = true;
        if (!s.to.known.some((k) => key(k) === key(s.src))) s.to.known.push(s.src);
      }
    }
  }
  return A.got && B.got;
}
const types: [string, Mapping, Filtering][] = [
  ["full cone", "EIM", "EIF"], ["restricted cone", "EIM", "ADF"], ["port restricted", "EIM", "APDF"], ["symmetric", "APDM", "APDF"],
];
const rows = types.map(([na, ma, fa], i) => {
  const row: Record<string, string> = { "A \\ B": na };
  types.forEach(([nb, mb, fb], j) => {
    row[nb] = punch(new Nat("198.51.100.1", ma, fa), new Nat("203.0.113.1", mb, fb)) ? "ha" : "YO'Q";
  });
  return row;
});
net.table(rows);
```

```text
 A \ B           | full cone | restricted cone | port restricted | symmetric
-----------------+-----------+-----------------+-----------------+-----------
 full cone       | ha        | ha              | ha              | ha
 restricted cone | ha        | ha              | ha              | ha
 port restricted | ha        | ha              | ha              | YO'Q
 symmetric       | ha        | ha              | YO'Q            | YO'Q
```

To'rtta tur uchun 16 juftlik: faqat ikki holat yiqildi. Symmetric bilan symmetric, va symmetric bilan port restricted. Symmetric bilan restricted cone ishladi, chunki restricted faqat IP manzilga qaraydi: peer'ning noma'lum porti filtrni to'xtatmaydi, paket kelgach esa peer reflexive manzil o'rganiladi. Real Internet'da hamma bu to'rt turga toza tushmaydi, shuning uchun amalda ICE hamma urinishni parallel qiladi va ishlaganini oladi.

### ICE juftliklari qaysi tartibda tekshiriladi

Uch xil nomzodli ikki agent uchun to'qqiz juftlik. Priority BigInt bilan hisoblanadi: `2^32 * MIN` 2^53 dan oshadi.

```net run
const typePref = { host: 126, prflx: 110, srflx: 100, relay: 0 } as const;
type Kind = keyof typeof typePref;
const prio = (kind: Kind, localPref: number, component = 1) =>
  typePref[kind] * 2 ** 24 + localPref * 2 ** 8 + (256 - component);
// Pair priority (RFC 8445): G - controlling, D - controlled taraf nomzodi. BigInt: qiymat 2^53 dan oshadi.
const pairPrio = (g: number, d: number) => 2n ** 32n * BigInt(Math.min(g, d)) + 2n * BigInt(Math.max(g, d)) + (g > d ? 1n : 0n);

const local: [string, Kind, number][] = [["host 10.0.0.5", "host", 65535], ["srflx 198.51.100.7", "srflx", 65535], ["relay 192.0.2.50", "relay", 65535]];
const remote: [string, Kind, number][] = [["host 192.168.7.9", "host", 65535], ["srflx 203.0.113.9", "srflx", 65535], ["relay 192.0.2.60", "relay", 65535]];
const pairs = local.flatMap(([ln, lk, ll]) => remote.map(([rn, rk, rl]) => {
  const g = prio(lk, ll), d = prio(rk, rl);
  return { local: ln, remote: rn, G: g, D: d, juft_priority: pairPrio(g, d) };
}));
pairs.sort((x, y) => (x.juft_priority < y.juft_priority ? 1 : -1));
net.table(pairs.map((p, i) => ({ tartib: i + 1, local: p.local, remote: p.remote, G: p.G, D: p.D, priority: p.juft_priority.toString() })));
```

```text
 tartib | local              | remote            | G          | D          | priority
--------+--------------------+-------------------+------------+------------+---------------------
 1      | host 10.0.0.5      | host 192.168.7.9  | 2130706431 | 2130706431 | 9151314442783293438
 2      | host 10.0.0.5      | srflx 203.0.113.9 | 2130706431 | 1694498815 | 7277816997797167103
 3      | srflx 198.51.100.7 | host 192.168.7.9  | 1694498815 | 2130706431 | 7277816997797167102
 4      | srflx 198.51.100.7 | srflx 203.0.113.9 | 1694498815 | 1694498815 | 7277816996924751870
 5      | host 10.0.0.5      | relay 192.0.2.60  | 2130706431 | 16777215   | 72057594004373503
 6      | relay 192.0.2.50   | host 192.168.7.9  | 16777215   | 2130706431 | 72057594004373502
 7      | srflx 198.51.100.7 | relay 192.0.2.60  | 1694498815 | 16777215   | 72057593131958271
 8      | relay 192.0.2.50   | srflx 203.0.113.9 | 16777215   | 1694498815 | 72057593131958270
 9      | relay 192.0.2.50   | relay 192.0.2.60  | 16777215   | 16777215   | 72057589776515070
```

Birinchi to'rtta juftlikda relay yo'q (host/srflx), ular 7 * 10^18 dan yuqori; relay'li oltitasi 7.3 * 10^16 dan past. Eng yuqorida host bilan host: bir tarmoqdagi ikki qurilma hech qaysi NAT'dan o'tmaydi. TURN trafigi faqat boshqa hammasi yiqilgandagina ishlatiladi.

### Mashq: XOR-MAPPED-ADDRESS ni o'qish

Darslikdagi javobni o'zingiz ochasiz. Starter atributlarni aylanadi, lekin hech qaysi birini tahlil qilmaydi va padding'ni hisobga olmaydi.

```net run
// STUN xabaridan XOR-MAPPED-ADDRESS ni "ip:port" ko'rinishida qaytaradi (IPv4).
// Atribut yo'q bo'lsa null.
const MAGIC = 0x2112a442;

function xorMapped(msg: Uint8Array): string | null {
  let off = 20; // 20 baytli header'dan keyin atributlar boshlanadi
  while (off + 4 <= msg.length) {
    const type = (msg[off] << 8) | msg[off + 1];
    const len = (msg[off + 2] << 8) | msg[off + 3];
    // TODO: type 0x0020 bo'lsa qiymatni XOR bilan ochib qaytaring
    off += 4 + len; // TODO: atribut 4 baytga to'ldiriladi (padding)
  }
  return null;
}

const resp = net.hex(`01 01 00 24 21 12 a4 42 01 02 03 04 05 06 07 08 09 0a 0b 0c
  00 20 00 08 00 01 bd 52 ea 12 d5 43 80 22 00 09 6d 69 6e 69 2d 73 74 75 6e 00 00 00 80 28 00 04 29 2a 06 27`);
console.log(xorMapped(resp));
```

```net test
const build = (attrs: { type: number; value: Uint8Array }[]) => {
  const body = new net.Writer();
  for (const a of attrs) {
    body.u16(a.type).u16(a.value.length).bytes(a.value);
    body.zeros((4 - (a.value.length % 4)) % 4);
  }
  const b = body.toBytes();
  return new net.Writer().u16(0x0101).u16(b.length).u32(0x2112a442).zeros(12).bytes(b).toBytes();
};
const xorAttr = (ip: string, port: number) => {
  const w = new net.Writer().u8(0).u8(1).u16(port ^ 0x2112).u32((net.ipv4.parse(ip) ^ 0x2112a442) >>> 0);
  return w.toBytes();
};
check("darslik javobi: 203.0.113.1:40000", () => xorMapped(resp) === "203.0.113.1:40000");
check("boshqa manzil va port: 198.51.100.77:3478", () => xorMapped(build([{ type: 0x0020, value: xorAttr("198.51.100.77", 3478) }])) === "198.51.100.77:3478");
check("oldida 5 baytlik SOFTWARE (padding) bo'lsa ham topadi", () =>
  xorMapped(build([{ type: 0x8022, value: net.fromAscii("stun!") }, { type: 0x0020, value: xorAttr("192.0.2.200", 65000) }])) === "192.0.2.200:65000");
check("XOR-MAPPED-ADDRESS yo'q bo'lsa null", () => xorMapped(build([{ type: 0x8022, value: net.fromAscii("abcd") }])) === null);
check("port 0x2112 ga teng bo'lsa ham to'g'ri (XOR natijasi 0)", () => xorMapped(build([{ type: 0x0020, value: xorAttr("10.1.2.3", 0x2112) }])) === "10.1.2.3:8466");
```

Starter `null` qaytaradi, shuning uchun birinchi test o'tmaydi. Ehtiyot bo'ling: SOFTWARE kabi uzunligi 4 ga karrali bo'lmagan atributdan keyin keyingi atribut 3 bayt uzoqroqda boshlanadi.

## Qachon qo'llamaslik kerak

- **Ochiq server uchun.** NAT traversal ikki tomon bir vaqtda urinadigan peer-to-peer aloqa uchun. Ixtiyoriy begona mijoz ulanadigan server (webhook qabul qiluvchi, API) NAT ortida turmaydi: port forwarding yoki public IP kerak. CGNAT ortidagi serverga ommaviy kirish uchun reverse tunnel yoki relay (VPN, 98-dars) ishlatiladi.
- **"STUN manzil topdi, demak ulansa bo'ladi" tasavvuri.** srflx manzil NAT filtering va mapping turiga bog'liq. Symmetric NAT yoki korporativ firewall'da u yaroqsiz. Har doim TURN zaxirasi bo'lsin. Amalda foydalanuvchilarning sezilarli qismi relay orqali ketadi va uning narxini rejalashtirish kerak.
- **TURN'ni "oddiy proxy" deb qaramang.** Relay UDP tomonda faqat UDP'ni uzatadi, TCP ilova trafigi uchun mo'ljallanmagan. Static credentials bilan ochiq qoldirilgan TURN server boshqalar uchun bepul relay va amplifikatsiya vositasiga aylanadi: vaqtinchalik (time-limited) credentials ishlating.
- **IPv6 kelganda muammo yo'qoladi degan umid.** IPv6'da NAT odatda yo'q va host'larning manzili global, lekin stateful firewall baribir kirishni to'sadi: teshik ochish g'oyasi (ichkaridan chiqib kiruvchiga yo'l ochish) u yerda ham kerak (26 va 27-darslar).
- **Keepalive tezligini ko'paytirish.** Har 2 soniyada keepalive batareyani va mobil tarmoq signalini yeydi. Sizga NAT timeout'idan kichik eng katta interval kerak.

## Production'da

- WebRTC ilovasida ulanish turini o'lchang: `RTCPeerConnection.getStats()` tanlangan nomzod juftligining `candidateType` qiymatini beradi (host, srflx, prflx, relay). Relay ulushi o'sishi NAT turlari yomonlashganining yoki TURN'ga haqiqiy ehtiyojning belgisi.
- TURN serverni monitoring qiling: tarmoq chiqish bandwidth'i (asosiy xarajat), allocation'lar soni, 401 va 437 kabi xato javoblar ulushi. Server relay uchun UDP port diapazonini ochiq qilib qo'ysin.
- STUN'ni qo'lda sinash: `Binding request` ni bayt bilan yuborib `tcpdump -nn -i <iface> udp port 3478` bilan javobni ko'ring; tshark `stun` filtri (`tshark -Y stun`) atributlarni ochib beradi va FINGERPRINT to'g'riligini ko'rsatadi.
- Routerda `conntrack -L` (yoki `/proc/net/nf_conntrack`) bilan UDP binding'ning qolgan umrini ko'ring; `sysctl net.netfilter.nf_conntrack_udp_timeout` va `..._stream` qiymatlarini tekshiring (95-dars).
- ICE failure'ni diagnostika qilishda ikkala tomondan nomzod ro'yxatini yozing: faqat host nomzodlar bo'lsa STUN/TURN serverga yetib borilmayapti (firewall UDP 3478'ni to'sadi); srflx bor, lekin juftlik yiqilgan bo'lsa symmetric NAT yoki filtering.

## Xulosa

- NAT tashqariga chiqqan trafikka tashqi manzil beradi; tashqaridan kutilmagan paketni filtering qoidasiga ko'ra o'tkazadi yoki tashlaydi. Mapping va filtering mustaqil sozlanadi (RFC 4787).
- STUN faqat so'rovning NAT'dan keyingi manba manzil:portini qaytaradi (server reflexive manzil). Javobdagi port va manzil magic cookie bilan XOR qilingan, FINGERPRINT esa xabarni boshqa protokollardan ajratadi.
- UDP hole punching bir vaqtdagi probe'lar bilan ikkala NAT'da yozuv ochadi. Symmetric NAT'da u ishlamaydi (symmetric bilan symmetric yoki port restricted juftliklarida modelda yiqildi).
- TURN relay hal qilish yo'li, lekin u qimmat: butun trafik server orqali o'tadi. ICE nomzodlarni priority bo'yicha tartiblaydi, relay doim oxirgi.
- NAT yozuvi idle timeout bilan o'chadi (Linux UDP uchun 30 s default), shuning uchun tanlangan yo'lda keepalive kerak.
