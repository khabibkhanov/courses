---
n: 72
slug: dns-hujumlar
title: "DNS hujumlari: cache poisoning va amplification"
summary: "Himoya nuqtai nazaridan: nega UDP DNS soxta javobga ochiq va resolver javobni qabul qilish uchun nimani tekshiradi (manba manzil, port, 16 bitlik ID, savol), RFC 5452 xavf modeli P_s = D*F/(N*P*I) bo'yicha ID va manba port tasodifiyligi qidiruv fazosini qancha kengaytiradi, keshga tushgan soxta yozuv nega TTL davomida hammaga tegadi. Amplification: kichik so'rov katta javob beradi, so'rov manzili soxta bo'lsa javob begonaga ketadi; ochiq rekursiv serverlar va RFC 5358 tavsiyasi. Lokal serverda o'lchangan so'rov va javob hajmi, haqiqiy ushlashdagi tasodifiy ID va portlar, javobni qabul qilish tekshiruvi mashqi, DNSSEC va ingress filtering."
duration: 50
sources:
  - id: rfc5452
    note: "4-bo'lim: javob mos kelishi kerak bo'lgan atributlar va ID (16 bit) hamda manba port entropiyasi; 5-bo'lim: birthday effekti; 7-8-bo'limlar: P_s = D*F/(N*P*I) xavf modeli va TTL ahamiyati; 9-bo'lim: javobni moslash qoidalari, tasodifiy port va ID, spoof aniqlansa TCP'ga o'tish"
  - id: rfc5358
    note: "Rekursiv serverlarni reflector sifatida ishlatish: ochiq rekursiv serverlar, EDNS0 bilan kuchaytirish koeffitsienti, tavsiya - rekursiyani faqat mo'ljallangan mijozlarga ochish (IP ACL, interfeys, TSIG), autoritativ va rekursiv xizmatni ajratish"
  - id: rfc4033
    note: "DNSSEC javob manbasini autentifikatsiya qilish va yaxlitligini ta'minlashi (data origin authentication, data integrity): transport darajasidagi tasodifiylikdan farqli, kriptografik himoya"
  - id: rfc2827
    note: "BCP 38: soxta manba manzilli paketlarni chegarada filtrlash"
  - id: rfc7873
    note: "DNS Cookies: off-path soxtalashtirish va amplification'dan yengil himoya"
quiz:
  - q: "Resolver `api.example.com A` so'rovini 198.51.100.53 ga yubordi (manba port 40399, ID 0xfadc). Qaysi kelgan UDP paket javob sifatida qabul qilinishi mumkin?"
    options:
      - "ID 0xfadc, savol `api.example.com A`, lekin 192.0.2.66 manzildan va 40399 portga kelgan"
      - "198.51.100.53 dan 40399 portga, ID 0xfadc, savol `api.example.com A`"
      - "198.51.100.53 dan 53 portga, ID 0xfadc, savol `api.example.com A`"
      - "198.51.100.53 dan 40399 portga, ID 0xfadc, savol `pay.example.com A`"
    answer: 1
    explain: "RFC 5452 9.1: javob manba va qabul qiluvchi manzillari, port, ID, nom, sinf va tur bo'yicha so'rovga mos kelishi shart; bittasi mos kelmasa u yaroqsiz. 192.0.2.66 dan kelgan paketda manba boshqa, 53 portga kelgan paketda port boshqa, `pay.example.com A` savolli paketda savol boshqa."
  - q: "Resolver barcha so'rovni bitta qat'iy manba portdan (53) yuboradi, ID esa tasodifiy 16 bit. Manba portni tasodifiy tanlaydigan resolver bilan solishtirganda qidiruv fazosi qanday o'zgaradi?"
    options:
      - "O'zgarmaydi: port javob mosligiga kirmaydi, faqat ID va savol nomi tekshiriladi"
      - "Taxminan ikki barobar oshadi: hujumchi ID'dan tashqari bitta portni ham topadi"
      - "Port qo'shimcha entropiya: fazo ID ustiga yana qariyb 16 bitgacha kengayadi"
      - "DNS xabaridagi ID maydoni port bilan qo'shilib, o'zi 32 bitga kengaytiriladi"
    answer: 2
    explain: "RFC 5452: port javobni moslashning bir qismi, tasodifiy port 16 bitgacha qo'shimcha entropiya beradi (ruxsat etilgan ~64000 port). Darsdagi hisobda qidiruv fazosi 131072 dan 8.4 milliardgacha o'sdi. 'Ikki barobar' va 'port kirmaydi' noto'g'ri; ID maydoni DNS formatida 16 bitligicha qoladi."
  - q: "Nega bitta resolver'da bir xil savol uchun bir vaqtda ko'p kutilayotgan so'rov bo'lishi xavfli (RFC 5452 5-bo'lim)?"
    options:
      - "Server bir xil savolga ikki marta javob beradi, ikkinchisi soxta sanaladi"
      - "Resolver bo'sh ID'larni tugatib qo'yadi va yangi so'rovga ID ajrata olmay qoladi"
      - "Har yangi so'rov keshdagi TTL'ni nolga tushirib, yozuvni muddatidan oldin o'chiradi"
      - "Soxta paket ulardan istalgan biriga mos kelsa bo'ldi: ehtimol D barobar oshadi"
    answer: 3
    explain: "P_s = D*F/(N*P*I): D qancha katta bo'lsa, F ta paket orasidan mos keladiganini topish ehtimoli shuncha yuqori. Shuning uchun resolver bir xil savolni parallel yubormasligi (bir so'rovni kutishi) kerak. ID'lar tugamaydi (65536), TTL esa keshga tegishli, kutilayotgan so'rovga emas."
  - q: "Ochiq rekursiv server (internetdan hammaga javob beradi) nega faqat o'ziga zarar emas, boshqalarga ham xavf tug'diradi?"
    options:
      - "Soxta manbali kichik so'rovga katta javob qurbonga boradi: bu kuchaytirish hujumi"
      - "Ochiq server begonalarning TCP ulanishlarini uzib, ularning xizmatini to'xtatadi"
      - "Ochiq server har javobni DNSSEC bilan imzolab, mijozlarning CPU'sini to'ldiradi"
      - "Ochiq server javoblarni keshlamaydi va autoritativ serverlar yuklamadan yiqiladi"
    answer: 0
    explain: "UDP'da manba manzil tekshirilmaydi (ingress filtering bo'lmasa). RFC 5358: rekursiv server hammaga javob bersa, kuchaytirish koeffitsienti 80 atrofida bo'lishi mumkin. Himoya: rekursiyani faqat o'z mijozlariga ochish. Boshqa variantlar mexanizmni noto'g'ri tasvirlaydi."
  - q: "O'z DNS serveringizdan 1250 baytlik javob, 56 baytlik so'rovga qaytdi (darsdagi o'lchov: koeffitsient ~22). Eng samarali chora qaysi?"
    options:
      - "DNS server UDP portini 53 dan 5353 ga o'zgartirib, hujumchidan yashirish"
      - "Rekursiyani ishonchlilarga cheklash va soxta manbali paketlarni filtrlash"
      - "Javoblar TTL'ini oshirib, resolver'lar serverga kamroq so'rov yuborishiga erishish"
      - "Serverni faqat IPv6'da ishlatish, chunki IPv6'da manba manzilni soxtalab bo'lmaydi"
    answer: 1
    explain: "Muammo katta javob va soxta manba birikmasida. Server tomonida kimga javob berishini cheklash (RFC 5358), tarmoq tomonida soxta manbali paketni chiqarmaslik (ingress filtering). Portni almashtirish bilan hujum yo'qolmaydi, TTL javob hajmiga tegmaydi, IPv6 esa muammoni yo'qotmaydi."
  - q: "DoT yoki DoH yoqilgan stub'li korporativ tarmoq cache poisoning'dan to'liq himoyalanganmi?"
    options:
      - "Ha: shifrlash stub'dan autoritativ serverlargacha hamma DNS bo'lagini yopadi"
      - "Ha, chunki TLS DNSSEC o'rnini bosadi: javob mazmuni ham kanalda imzolanadi"
      - "Yo'q: resolver va autoritativ serverlar orasi UDP'da ochiq qoladi"
      - "Yo'q: DoH javoblari keshlanmaydi, shuning uchun har so'rov qayta zaharlanadi"
    answer: 2
    explain: "Poisoning rekursiv resolver keshiga autoritativ serverdan kelayotgan javob orqali tushadi; bu bo'lak 70-darsdagi mexanizmlar bilan shifrlanmaydi. DNSSEC (RFC 4033) javob manbasi va yaxlitligini kriptografik tekshiradi, TLS esa faqat kanalni himoyalaydi."
task:
  title: "Javobni qabul qilish tekshiruvi (RFC 5452 9.1)"
  prompt: |
    `verdict(pending, pkt)` funksiyasini yozing: resolver kutayotgan so'rov (`pending`) va tarmoqdan kelgan paket (`pkt`) berilgan. Funksiya `"accept"` yoki birinchi mos kelmagan atributning nomini qaytaradi. Tekshirish tartibi:

    1. `"not-response"` - DNS xabarida QR biti 0 (so'rov) yoki xabar ochilmasa;
    2. `"source"` - paketning manba manzili `pending.server` ga teng emas;
    3. `"destination"` - qabul qiluvchi manzil `pending.resolver` ga teng emas;
    4. `"port"` - paket portga `pending.port` dan boshqasiga kelgan;
    5. `"id"` - DNS ID `pending.id` ga teng emas;
    6. `"question"` - birinchi savolning nomi (katta-kichik harfsiz), turi yoki sinfi (IN, ya'ni 1) mos kelmaydi.

    Hammasi mos bo'lsa `"accept"`. Testlar `net.dns.decode` bilan o'qiladigan haqiqiy ushlangan va qo'lda qurilgan javoblarni tekshiradi.
  lang: ts
  starter: |
    // Resolver kutayotgan so'rov (pending) va tarmoqdan kelgan paket. RFC 5452 9.1: javob so'rovning hamma atributiga mos kelishi shart.
    type Pending = { resolver: string; server: string; port: number; id: number; name: string; type: string };
    type Packet = { src: string; dst: string; dstPort: number; dns: Uint8Array };

    const pending: Pending = { resolver: "127.0.0.1", server: "127.0.0.1", port: 40399, id: 0xfadc, name: "api.example.com.", type: "A" };
    // tcpdump bilan ushlangan haqiqiy javob (UDP payload).
    const real = net.hex("fadc8580000100010000000003617069076578616d706c6503636f6d0000010001c00c000100010000001e0004c000020a");

    // "accept" yoki birinchi mos kelmagan atribut: "not-response", "source", "destination", "port", "id", "question".
    function verdict(p: Pending, pkt: Packet): string {
      // TODO: tartib bilan tekshiring: QR bit, manba manzil, qabul qiluvchi manzil, manzil porti, ID, savol (nom, tur, sinf).
      return "accept";
    }

    console.log(verdict(pending, { src: "127.0.0.1", dst: "127.0.0.1", dstPort: 40399, dns: real }));
    console.log(verdict(pending, { src: "127.0.0.1", dst: "127.0.0.1", dstPort: 40400, dns: real }));
  solution: |
    type Pending = { resolver: string; server: string; port: number; id: number; name: string; type: string };
    type Packet = { src: string; dst: string; dstPort: number; dns: Uint8Array };

    const pending: Pending = { resolver: "127.0.0.1", server: "127.0.0.1", port: 40399, id: 0xfadc, name: "api.example.com.", type: "A" };
    const real = net.hex("fadc8580000100010000000003617069076578616d706c6503636f6d0000010001c00c000100010000001e0004c000020a");

    function verdict(p: Pending, pkt: Packet): string {
      let m;
      try {
        m = net.dns.decode(pkt.dns);
      } catch {
        return "not-response";
      }
      if (!m.flags.qr) return "not-response";
      if (pkt.src !== p.server) return "source";
      if (pkt.dst !== p.resolver) return "destination";
      if (pkt.dstPort !== p.port) return "port";
      if (m.id !== p.id) return "id";
      const q = m.questions[0];
      if (!q || q.name.toLowerCase() !== p.name.toLowerCase() || q.type !== p.type || q.class !== 1) return "question";
      return "accept";
    }

    console.log(verdict(pending, { src: "127.0.0.1", dst: "127.0.0.1", dstPort: 40399, dns: real }));
    console.log(verdict(pending, { src: "127.0.0.1", dst: "127.0.0.1", dstPort: 40400, dns: real }));
  solutionNotes: |
    - Funksiya faqat resolver'ning kirish filtri: "birinchi mos kelmaganni qaytar". Haqiqiy resolver bunday paketni jimgina tashlaydi va kutishni davom ettiradi (RFC 5452 9.1: mos kelmasa yaroqsiz).
    - `net.dns.decode` buzuq xabarda xato tashlaydi: `try/catch` bilan "not-response" qaytaramiz, aks holda resolver soxta, noto'g'ri formatli paketdan yiqilardi.
    - Nom taqqoslashda katta-kichik harfni e'tiborsiz qoldiramiz (DNS nomlari harf registriga sezgir emas); `decode` nomni oxiridagi nuqta bilan qaytaradi, shuning uchun `pending.name` ham nuqta bilan beriladi.
    - Tekshiruv tartibi natijani belgilaydi, lekin accept/reject qarorini emas: bir nechta atribut mos kelmasa, birinchisi qaytadi.
  checklist:
    - "QR biti va xabarni o'qish xatosi 'not-response' beradi"
    - "Manba va qabul qiluvchi manzillar alohida tekshiriladi"
    - "Port va ID alohida tekshiriladi"
    - "Savol nomi, turi va sinfi tekshiriladi"
    - "Hammasi mos bo'lgandagina 'accept'"
---

## Muammo

Ikkita hodisa, ikkalasi ham DNS'ning o'zidagi zaiflik emas, balki UDP ustidagi oddiy protokol xususiyati bilan bog'liq.

Birinchisi: ofisdagi xodimlar besh daqiqa davomida to'lov provayderining `api.example.com` manzili uchun noto'g'ri IP oladi. Zona o'zgarmagan, provayder xavfsizligi buzilmagan. Resolver esa ma'lum bir javobni yaxshi deb qabul qilib, keshlab qo'ygan. Bu **cache poisoning**: keshdagi yozuv autoritativ serverdan emas, soxta paketdan kelgan.

Ikkinchisi: provayder ogohlantiradi: sizning DNS serveringiz boshqa tarmoqqa hajmli trafik yuboryapti. Hech kim sizdan ma'lumot o'g'irlamagan, serveringiz begonalarga hajmli javob berayapti. Bu **amplification** (reflection): kichik so'rov katta javob hosil qiladi, so'rovdagi manzil soxta bo'lsa javob begona qurbonga boradi.

Ikkalasining ildizi bir: UDP'da ulanish va handshake yo'q, paketdagi manba manzilni qabul qiluvchi tekshira olmaydi. Bu dars hujum qanday ishlashini emas, mexanizm nima uchun ishlashini va qanday himoyalanishni tushuntiradi.

## Asosiy g'oya

### Resolver javobni qanday qabul qiladi

Resolver autoritativ serverga so'rov yuboradi va javobni kutadi (66-dars). UDP'da "bu javob mening so'rovimga tegishli" degan kafolat yo'q: resolver kelgan paketni faqat o'z kutayotgan so'rovi bilan solishtiradi. RFC 5452 9.1 javob quyidagilarga mos kelishi shart deydi: manba manzil (so'rov yuborilgan server), qabul qiluvchi manzil (resolver), qabul qiluvchi port (so'rovning manba porti), DNS ID, savol nomi, sinfi va turi. Mos kelmasa javob yaroqsiz.

Qoida shu: shu atributlarni to'g'ri ko'rsatgan va birinchi bo'lib yetib kelgan paket qabul qilinadi. Shuning uchun xavfsizlik shu atributlarning taxmin qilib bo'lmasligiga tayanadi.

### Entropiya: ID va port

DNS ID 16 bit. RFC 5452 4.3: ID to'liq va tasodifiy ishlatilsa taxmin qilish uchun o'rtacha 32768 urinish kerak; ayrim implementatsiyalar 14 bit ishlatadi, bunda o'rtacha 8192. Agar resolver barcha so'rovni bitta qat'iy portdan yuborsa (RFC bunday holat ko'p uchrashini aytadi, ba'zan 53 portdan), port qo'shimcha himoya bermaydi. Tasodifiy port esa "qo'shimcha ID" kabi ishlaydi: 1024 dan yuqori ~64512 port, ya'ni yana 16 bitga yaqin.

RFC xavfni formula bilan baholaydi: `P_s = D * F / (N * P * I)`. Bu yerda `I` - ID soni, `P` - ishlatilgan manba portlar soni, `N` - zona uchun autoritativ serverlar soni, `D` - bir xil kutilayotgan so'rovlar soni, `F` - javob oynasida (`W`, autoritativ javob kelishigacha bo'lgan vaqt) resolver'ga yetgan paketlar. Birinchi blok shu formula bilan har bir himoya chorasi qidiruv fazosini qancha kengaytirishini hisoblaydi.

### Nega keshga tushgan yozuv xavfliroq

Resolver javobni keshlaydi (68-dars), shuning uchun bitta qabul qilingan soxta javob TTL tugaguncha hamma mijozga beriladi. Himoyachi uchun ikki natija:

- Har TTL tugashi yangi imkoniyat oynasi ochadi. RFC 5452 7-bo'limda `P_cs = 1 - (1 - P_s)^(T / TTL)` bilan ko'rsatadi: faqat TTL'ni oshirish himoya beradi, kichik TTL esa oynalarni ko'paytiradi.
- Resolver yangi, keshda yo'q nomlarni so'rashga majbur bo'lsa, har so'rov o'z oynasini ochadi: samarali TTL nolga tushadi (8.1-bo'lim). Shuning uchun faqat TTL'ga tayanib bo'lmaydi; tasodifiy ID va portlar kerak.

### Amplification (reflection)

Uchta shart birga bo'lganda mexanizm ishlaydi: UDP (manba manzil soxta bo'lishi mumkin), server so'rovchi kimligidan qat'i nazar javob beradi, javob so'rovdan ancha katta. RFC 5358 shuni yozadi: ochiq rekursiv serverda EDNS0 yordamida javob/so'rov hajmi nisbati (kuchaytirish koeffitsienti) 80 atrofida bo'lishi mumkin. Autoritativ serverlarni ham kuchaytirgich qilish mumkin, lekin ular rekursiyani taqdim etmagani uchun potentsial kamroq; ularga kirishni cheklab ham bo'lmaydi (RFC 5358).

## Chuqurroq: himoya qatlamlari

Cache poisoning'ga qarshi:

| Himoya | Nima qiladi | Manba |
|---|---|---|
| Tasodifiy ID (16 bit, kriptografik RNG) | ID'ni taxmin qilishni qiyinlashtiradi; oddiy increment yoki zaif RNG holati bashorat qilinadi | RFC 5452 9.2, 9.2.1 |
| Tasodifiy manba port, keng diapazon | Qidiruv fazosini ~64000 baravar oshiradi | RFC 5452 8, 9.2 |
| Hamma atributni moslash | Qisman mos paket rad etiladi | RFC 5452 9.1 |
| Bir xil savolni parallel yubormaslik | `D` ni kamaytiradi (birthday) | RFC 5452 5 |
| Spoof aniqlansa TCP'ga o'tish | TCP ketma-ketlik raqamlari tufayli soxta qilish ancha qiyin | RFC 5452 9.3 |
| DNSSEC validatsiyasi | Javob manbasini va yaxlitligini kriptografik tekshiradi | RFC 4033 |

Birinchi uch qator ehtimolni kamaytiradi, ammo nolga tushirmaydi: RFC 5452 o'zi bu tavsiyalar kriptografik himoyaning o'rnini bosmasligini aytadi. DNSSEC (69-dars) boshqa yo'nalishda: u qaysi paket qabul qilinganidan qat'i nazar, imzosi noto'g'ri javobni rad etadi.

Amplification'ga qarshi:

- **Rekursiyani cheklash.** RFC 5358: rekursiv xizmatni faqat mo'ljallangan mijozlarga bering: IP manzil ACL'i, kiruvchi interfeys, yoki TSIG imzolangan so'rovlar. Faqat autoritativ bo'lgan serverda rekursiyani butunlay o'chiring va rekursiv hamda autoritativ xizmatni ajrating.
- **Soxta manbali paketni tarmoq chetida to'xtatish.** Ingress filtering (RFC 2827, BCP 38) provayder chegarasida o'z mijozlaridan faqat o'z manzillari bilan paket chiqishiga ruxsat beradi. Bu manba soxtalashtirishni yo'qotadi.
- **Javob hajmini nazorat qilish.** EDNS0 UDP hajmini sozlash va keraksiz katta javoblardan qochish koeffitsientni kamaytiradi. RFC 7873 DNS Cookies yo'ldan tashqaridagi (off-path) soxta manbali so'rovlarda kuchaytirishni keskin cheklaydi: majburiy cookie bo'lganda qurbonga faqat qisqa, tezligi cheklanadigan xato javoblari boradi.

## Misol: o'lchash va tekshirish

Hamma tajriba lokal network namespace'da: ichida Python'da yozilgan kichik UDP DNS server (`api.example.com` uchun A va `big.example.com` uchun 1.2 KB atrofidagi TXT; EDNS'siz so'rovga 512 baytdan katta javob o'rniga `TC=1`). Bu shu dars uchun yozilgan lokal server, tashqi tarmoqqa hech narsa yuborilmadi.

Avval resolver'larning tasodifiyligi: `dig` har so'rovga yangi ID va yangi manba port tanlaydi. Beshta ketma-ket so'rovdan so'ng:

```bash
tcpdump -i lo -nn -w l72.pcap udp port 53          # alohida terminalda
for i in 1 2 3 4 5; do dig @127.0.0.1 api.example.com A +norecurse > /dev/null; done
tshark -r l72.pcap -Y "dns.flags.response == 0" -T fields -e udp.srcport -e dns.id
```

```text
40399	0xfadc
54957	0xa232
48499	0x4110
51774	0xfa2c
44604	0xa0d2
```

Port ham, ID ham har safar boshqa. Qat'iy manba port bo'lganda ustun bir xil bo'lardi va qidiruv fazosi faqat ID'dan iborat bo'lardi. Birinchi blok shu farqni hisoblaydi.

```net run
// RFC 5452 7-bo'lim: P_s = D * F / (N * P * I)  (himoyachi uchun xavf modeli)
//   I - ID soni (<= 65536), P - manba portlar soni, N - autoritativ serverlar soni, D - bir xil kutilayotgan so'rovlar,
//   F - javob oynasida (W) resolver'ga yetgan soxta paketlar. Bir oynada 50% ehtimol uchun kerak F = 0.5 * N * P * I / D.
const N = 2, D = 1;
const configs = [
  { nom: "ID tasodifiy, port qat'iy (53)", I: 65536, P: 1 },
  { nom: "ID 14 bit, port qat'iy", I: 16384, P: 1 },
  { nom: "ID tasodifiy, port tasodifiy (1024-65535)", I: 65536, P: 64512 },
];
net.table(configs.map((c) => ({
  himoya: c.nom,
  "qidiruv fazosi N*P*I": N * c.P * c.I,
  "F (50%, bir oyna)": Math.round((0.5 * N * c.P * c.I) / D),
  "bit": Math.log2(c.P * c.I).toFixed(1),
})));
```

```text
 himoya                                    | qidiruv fazosi N*P*I | F (50%, bir oyna) | bit
-------------------------------------------+----------------------+-------------------+------
 ID tasodifiy, port qat'iy (53)            | 131072               | 65536             | 16.0
 ID 14 bit, port qat'iy                    | 32768                | 16384             | 14.0
 ID tasodifiy, port tasodifiy (1024-65535) | 8455716864           | 4227858432        | 32.0
```

Qat'iy port bilan qidiruv fazosi 131072 (N=2 server x 65536 ID), tasodifiy port bilan 8.4 milliard: bir oynada 50% ehtimol uchun kerakli paketlar soni 65536 dan 4.2 milliardgacha o'sadi, ya'ni 64512 baravar. 14 bitlik ID zaif implementatsiyada fazoni yana 4 barobar qisqartiradi. Hisob modeli RFC 5452 7-bo'limdan; haqiqiy resolver uchun `N`, `P`, `W` boshqa bo'ladi.

Endi amplification. Server `big.example.com TXT` ga javob beradi; o'sha so'rovni `dig` bilan yuborib, UDP uzunliklarini ushladik:

```bash
dig @127.0.0.1 big.example.com TXT +bufsize=4096          # EDNS bilan
dig @127.0.0.1 big.example.com TXT +noedns +ignore        # EDNS'siz
tshark -r l72.pcap -Y "frame.number >= 11 && frame.number <= 14" -T fields -e frame.number -e udp.srcport -e udp.dstport -e udp.length -e dns.flags.truncated
```

```text
11	44919	53	64	False
12	53	44919	1258	False
13	40383	53	41	False
14	53	40383	41	True
```

UDP uzunligi 8 baytlik header'ni o'z ichiga oladi: EDNS bilan so'rov (11-freym) 56 bayt DNS xabari (dig cookie ham qo'shadi), javob (12-freym) 1250 bayt, ya'ni koeffitsient 22.3. EDNS'siz so'rovda (13-14-freymlar) server 512 baytdan katta javob o'rniga bo'sh javobni `TC=1` bilan qaytardi (33 bayt DNS xabari): mijoz TCP bilan qayta so'rashi kerak, TCP esa manba manzilni handshake bilan tasdiqlaydi. Aynan shu tufayli EDNS UDP hajmini oshirish va UDP javob hajmini cheklash qarama-qarshi qarorlar.

Laboratoriyada xuddi shu hisob (dig cookie'siz, siqishsiz nom bilan, shuning uchun raqamlar biroz boshqacha):

```net run
// Kuchaytirish koeffitsienti = javob hajmi / so'rov hajmi. O'z serveringiz uchun shuni o'lchab, ochiq so'rovlarga
// berish mumkin bo'lgan javob hajmini cheklash kerak (RFC 5358).
const strings = Array.from({ length: 5 }, () => "x".repeat(240)); // bitta TXT yozuvi, 5 ta 240 baytlik satr
const withEdns = net.dns.query("big.example.com", "TXT", { id: 1, edns: 1232 });
const plain = net.dns.query("big.example.com", "TXT", { id: 1 });
const resp = net.dns.response({ id: 1, name: "big.example.com", type: "TXT", answers: [{ name: "big.example.com", type: "TXT", ttl: 300, data: strings }] });
net.table([
  { "so'rov": "EDNS bilan (1232)", "so'rov, bayt": withEdns.length, "javob, bayt": resp.length, koeffitsient: (resp.length / withEdns.length).toFixed(1) },
  { "so'rov": "EDNS'siz", "so'rov, bayt": plain.length, "javob, bayt": resp.length > 512 ? "TC (qisqartirilgan)" : resp.length, koeffitsient: "-" },
]);
```

```text
 so'rov            | so'rov, bayt | javob, bayt         | koeffitsient
-------------------+--------------+---------------------+--------------
 EDNS bilan (1232) | 44           | 1265                | 28.8
 EDNS'siz          | 33           | TC (qisqartirilgan) | -
```

EDNS bilan 44 baytlik so'rovga 1265 baytlik javob: koeffitsient 28.8. Bu qiymatni o'z serveringiz uchun o'lchab ko'ring: eng katta javob beradigan nomlar (katta TXT, ko'p A) koeffitsientni belgilaydi. RFC 5358 80 atrofidagi qiymatni ochiq rekursiv server uchun keltiradi.

### Mashq: javobni qabul qilish tekshiruvi

Starter barcha paketni qabul qiladi. `verdict` ni RFC 5452 9.1 qoidalari bo'yicha yozing. Starterdagi `real` baytlari yuqoridagi ushlashdan olingan haqiqiy javob.

```net run
// Resolver kutayotgan so'rov (pending) va tarmoqdan kelgan paket. RFC 5452 9.1: javob so'rovning hamma atributiga mos kelishi shart.
type Pending = { resolver: string; server: string; port: number; id: number; name: string; type: string };
type Packet = { src: string; dst: string; dstPort: number; dns: Uint8Array };

const pending: Pending = { resolver: "127.0.0.1", server: "127.0.0.1", port: 40399, id: 0xfadc, name: "api.example.com.", type: "A" };
// tcpdump bilan ushlangan haqiqiy javob (UDP payload).
const real = net.hex("fadc8580000100010000000003617069076578616d706c6503636f6d0000010001c00c000100010000001e0004c000020a");

// "accept" yoki birinchi mos kelmagan atribut: "not-response", "source", "destination", "port", "id", "question".
function verdict(p: Pending, pkt: Packet): string {
  // TODO: tartib bilan tekshiring: QR bit, manba manzil, qabul qiluvchi manzil, manzil porti, ID, savol (nom, tur, sinf).
  return "accept";
}

console.log(verdict(pending, { src: "127.0.0.1", dst: "127.0.0.1", dstPort: 40399, dns: real }));
console.log(verdict(pending, { src: "127.0.0.1", dst: "127.0.0.1", dstPort: 40400, dns: real }));
```

```net test
const ok = { src: "127.0.0.1", dst: "127.0.0.1", dstPort: 40399, dns: real };
const forged = (over: object, bytes = real) => ({ ...ok, ...over, dns: bytes });
const withId = (id: number) => Uint8Array.of(id >> 8, id & 255, ...real.subarray(2));
const other = net.dns.response({ id: 0xfadc, name: "evil.example.com", type: "A", answers: [{ name: "evil.example.com", type: "A", ttl: 30, data: "192.0.2.66" }] });
check("haqiqiy javob qabul qilinadi", () => verdict(pending, ok) === "accept");
check("noto'g'ri ID rad etiladi", () => verdict(pending, forged({}, withId(0xfadd))) === "id");
check("noto'g'ri port rad etiladi", () => verdict(pending, forged({ dstPort: 51774 })) === "port");
check("boshqa manbadan kelgan javob rad etiladi", () => verdict(pending, forged({ src: "192.0.2.66" })) === "source");
check("savol mos kelmasa rad etiladi (ID va port to'g'ri bo'lsa ham)", () => verdict(pending, forged({}, other)) === "question");
check("so'rov paketi (QR=0) javob emas", () => verdict(pending, forged({}, net.dns.query("api.example.com", "A", { id: 0xfadc }))) === "not-response");
```

## Qachon qo'llamaslik kerak

Bu yerda "qo'llamaslik" noto'g'ri tasavvurlar:

- **"DoT/DoH yoqildi, poisoning yo'q."** DoT/DoH faqat stub va rekursiv resolver orasini yopadi (70-dars). Poisoning rekursiv resolver va autoritativ server orasidagi UDP bo'lagida sodir bo'ladi; uni tasodifiy ID va port hamda DNSSEC validatsiyasi himoyalaydi.
- **"Manba port tasodifiy, demak xavfsiz."** Firewall faqat bitta DNS manba portidan chiquvchi so'rovga ruxsat bersa, tasodifiy port ishlamaydi: RFC 5452 (8-bo'lim) bunday firewall'ni qayta sozlash kerakligini eslatadi. Tasodifiy port ehtimolni kamaytiradi, kafolat bermaydi: DNSSEC kerak.
- **"TTL'ni oshirsam yetarli."** Katta TTL oynalarni kamaytiradi (7-bo'lim), lekin yangi, keshda yo'q nomlar baribir oyna ochadi. TTL operatsion qaror, himoya emas (68-dars).
- **"Rekursiyani IP ACL bilan cheklash yetarli."** ACL tashqi so'rovni to'xtatadi, lekin ichki tarmoqdagi soxta manbali paketni to'xtatmaydi: ingress filtering ham kerak.
- **"Bu faqat provayderlar muammosi."** Ichki resolver yoki Kubernetes CoreDNS xizmati noto'g'ri sozlangan firewall tufayli tashqariga ochiq qolsa, u ham reflector bo'ladi.

## Production'da

- **O'z resolver'ingizni tashqaridan tekshiring.** Tarmog'ingizdan tashqaridagi mashinadan `dig @<resolver IP> example.com A` ga `REFUSED` yoki javobsizlik kutiladi. Javob kelsa, resolver ochiq.
- **Tasodifiylikni ko'ring.** O'z resolver'ingizdan chiqayotgan so'rovlarni `tcpdump -nn -i <if> udp dst port 53` bilan ushlab, manba port va ID taqsimotini (`tshark -T fields -e udp.srcport -e dns.id`) tekshiring: ketma-ketlik yoki bir xil portlar zaiflik belgisi.
- **DNSSEC validatsiyasini yoqing.** Validatsiya qiladigan resolver javobda `ad` bayrog'ini qo'yadi (`dig +dnssec`): soxta javob imzo tekshiruvidan o'tmaydi va `SERVFAIL` bo'ladi (69-dars).
- **Javob/so'rov nisbatini kuzating.** Bitta mijoz manziliga uning so'rovlariga nisbatan juda katta javob trafigi, yoki bir manzildan kelayotgan so'rovlar oqimi reflection belgisi bo'lishi mumkin. Server logi yoki `nstat`/interfeys hisoblagichlarida chiquvchi/kiruvchi bayt nisbatini ko'ring.
- **Ingress filtering.** Provayder yoki bulut chegarasida soxta manbali paketni chiqarmaslik (RFC 2827) o'z tarmog'ingizdan reflection'ni boshlash imkoniyatini yo'qotadi; chiquvchi filtrni o'z chegarangizda ham tekshiring.

## Xulosa

- UDP DNS'da resolver javobni faqat o'z kutayotgan so'rovi bilan solishtiradi (manba, qabul qiluvchi, port, ID, savol): xavfsizlik shu atributlarning taxmin qilib bo'lmasligiga tayanadi.
- Qidiruv fazosi ID (16 bit) va manba portga (~16 bit) bog'liq: `P_s = D*F/(N*P*I)`. Tasodifiy ID va port, bir xil savolni parallel yubormaslik ehtimolni kamaytiradi, ammo kafolat bermaydi.
- Keshga tushgan soxta yozuv TTL davomida hamma mijozga tegadi; kesh uchun yangi nomlar yangi imkoniyat oynalari ochadi. To'liq javob: DNSSEC validatsiyasi.
- Amplification uchta shartning kesishmasi: soxta manba, hammaga javob beradigan server, katta javob. Koeffitsient javob hajmi / so'rov hajmi (lokal serverda 22, laboratoriya modelida 29).
- Himoya: rekursiyani faqat o'z mijozlariga ochish (RFC 5358), ingress filtering (RFC 2827), javob hajmini cheklash; DNS Cookies (RFC 7873) yo'ldan tashqaridagi soxta manbali so'rovlarda kuchaytirishni cheklaydi.
- DoT/DoH poisoning'dan to'liq himoya qilmaydi: ular faqat stub va rekursiv resolver orasini shifrlaydi.
