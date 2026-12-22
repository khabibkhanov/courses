---
n: 16
slug: ipv4-header
title: "IPv4 header maydonma-maydon va header checksum"
summary: "IPv4 paketining 20 baytlik header'i maydonma-maydon: version va IHL, DSCP/ECN, total length, identification, flags va fragment offset, TTL, protocol, header checksum va manzillar, options va 60 baytlik chegara. Internet checksum algoritmi (RFC 1071) qo'lda hisoblanadi, router TTL'ni kamaytirganda checksum'ni qanday yangilashi veth orqali ulangan namespace'lar orasida ushlangan bir xil paketning ikki nusxasida (yuboruvchida va router'dan keyin) ko'rsatiladi. Mashqda router'ning uzatish qadamini (checksum tekshiruvi, TTL, incremental update) yozasiz."
duration: 45
sources:
  - id: rfc791
    note: "3.1 Internet Header Format: har maydonning uzunligi va ma'nosi (Version, IHL, Type of Service, Total Length, Identification, Flags, Fragment Offset, TTL, Protocol, Header Checksum, options va padding), record route option, header 60 oktetdan oshmaydi"
  - id: rfc1071
    note: "Internet checksum algoritmi: 16-bitli so'zlarning one's complement yig'indisi, tekshirishda natija hammasi 1 bit bo'lishi, byte order'dan mustaqillik va incremental update texnikasi (TTL kamaytirish misoli)"
  - id: rfc3168
    note: "5-bo'lim: IP header'dagi ECN maydoni TOS baytining 6 va 7-bitlari, to'rt codepoint: 00 Not-ECT, 01 ECT(1), 10 ECT(0), 11 CE (Congestion Experienced)"
quiz:
  - q: "Server tomonida ushlangan paketda `ttl 57` ko'rinyapti. Mijoz Linux, TTL'ni 64 dan boshlaydi. Bu nimani bildiradi?"
    options:
      - "Paket yo'lda 7 soniya bo'lgan: TTL har soniyada 1 ga kamayadi"
      - "Paketni 7 ga yaqin router uzatgan: har biri TTL'ni 1 ga kamaytiradi"
      - "Server paketning 57 baytini qabul qildi, qolgan 7 bayti yo'lda kesilgan"
      - "Mijoz TTL'i aslida 57: yo'ldagi router'lar bu maydonni o'zgartirmaydi"
    answer: 1
    explain: "TTL har uzatuvchi router'da 1 ga kamayadi, soniyalarni o'lchamaydi (RFC 791 dagi 'soniya' ma'nosi amalda hop hisoblagichiga aylangan). 64 - 57 = 7 router. Faqat mijozning boshlang'ich TTL'i 64 ekani ma'lum bo'lsa shu xulosa to'g'ri: boshqa tizimlar boshqa boshlang'ich qiymat ishlatishi mumkin, shuning uchun bu yo'l uzunligining bahosi, aniq o'lchov emas."
  - q: "Router paketni bir interfeysdan olib boshqasiga uzatdi. Header'dagi qaysi maydonlar albatta o'zgargan bo'ladi (NAT va options yo'q deb oling)?"
    options:
      - "Identification va total length"
      - "Source address va header checksum"
      - "Protocol va TTL"
      - "TTL va header checksum"
    answer: 3
    explain: "Router TTL'ni 1 ga kamaytiradi, TTL header'ning bir qismi bo'lgani uchun header checksum ham o'zgaradi. Identification, total length, protocol va manzillar paket bilan birga o'zgarmay boradi (laboratoriyada ikki nusxa solishtirilgan). Manzillarni faqat NAT o'zgartiradi (23-dars), u router'ning oddiy uzatish ishi emas."
  - q: "Ikki router orasidagi link'da paketning payload qismida bir bit buzildi, IP header sog'. IP header checksum buni aniqlaydimi?"
    options:
      - "Ha: checksum header'ni ham, payload'ni ham to'liq qoplaydi"
      - "Yo'q: u faqat header'niki; payload'ni FCS yoki TCP/UDP checksum'i tekshiradi"
      - "Ha, lekin DF biti yoqilgan paketlarda: shunda checksum payload'ni ham hisobga oladi"
      - "Yo'q, payload'dagi buzilishni hech bir qatlam aniqlamaydi va ilova uni o'zi topishi kerak"
    answer: 1
    explain: "IPv4 header checksum faqat header baytlarini qoplaydi (RFC 791). Link'dagi buzilishni Ethernet FCS (8-dars) ushlaydi va frame tashlanadi; undan o'tib ketgan xatoni TCP yoki UDP checksum'i aniqlaydi (37, 39-darslar). Ilovagacha buzilgan ma'lumot yetmasligining sababi shu qatlamli himoya."
  - q: "Paket header'ida `IHL = 8`, `total length = 100`. Transport qatlami ma'lumoti (payload) necha bayt va qayerdan boshlanadi?"
    options:
      - "68 bayt, paketning 32-baytidan boshlab"
      - "92 bayt, paketning 8-baytidan boshlab (IHL = 8)"
      - "80 bayt, 20 baytlik header'dan keyin, 20-baytdan"
      - "100 bayt, total length header'siz, 0-baytdan"
    answer: 0
    explain: "IHL 32-bitli so'zlarda o'lchanadi: 8 * 4 = 32 bayt header (20 bayt asosiy qism + 12 bayt options). Payload 32-baytdan boshlanadi va total length header'ni ham o'z ichiga oladi: 100 - 32 = 68 bayt. 20 baytni qat'iy deb hisoblagan parser options bor paketlarda payload'ni noto'g'ri joydan o'qiydi."
  - q: "tcpdump -v chiqishida `tos 0xbb` ko'rindi. Bu nimani bildiradi?"
    options:
      - "DSCP 46 (EF), ECN = CE: router tiqilishni belgilagan"
      - "DSCP 187, ECN yo'q: butun 0xbb bayti ustuvorlik sinfi deb o'qiladi"
      - "Paket ikki marta fragmentlangan: `tos` fragmentlar sonini saqlaydi"
      - "DSCP 11 va ECN 46: header noto'g'ri, ECN bunday katta bo'lmaydi"
    answer: 0
    explain: "0xbb = 1011 1011. Yuqori 6 bit 101110 = 46 (DSCP EF), pastki 2 bit 11 = CE (RFC 3168 5-bo'lim). CE belgisi ECN yoqilgan oqimda router navbati to'lib borayotganini xabar qiladi (53-dars). 187 butun baytning qiymati, DSCP emas; maydonlar teskari tartibda emas."
  - q: "Router TTL'ni 1 ga kamaytirdi, lekin header checksum'ni yangilashni unutdi. Keyingi router nima qiladi?"
    options:
      - "Paketni uzataveradi: header checksum'ni yo'ldagi router'lar emas, oxirgi host tekshiradi"
      - "TTL'ni yana kamaytiradi va paketni jim o'tkazib yuboradi"
      - "Header checksum mos kelmagani uchun paketni buzilgan deb tashlaydi"
      - "TTL o'zgarganini sezib, checksum'ni o'zi qayta hisoblab tuzatadi va paketni uzatadi"
    answer: 2
    explain: "Har router paketni uzatishdan oldin header checksum'ni tekshiradi (shu sababli u qayta hisoblanadi, RFC 791). Mos kelmasa paket tashlanadi: yo'qolish ilova uchun timeout yoki qayta yuborish ko'rinishida chiqadi. Router checksum'ni 'tuzata' olmaydi, chunki qaysi bit buzilganini bilmaydi."
task:
  title: "Router uzatish qadami: checksum, TTL va incremental update"
  prompt: |
    `forwardHop(pkt)` funksiyasini yozing. U router paketni keyingi hop'ga uzatishdan oldin bajaradigan ishni modellaydi.

    - Header uzunligini IHL maydonidan oling (options bo'lishi mumkin).
    - Header checksum noto'g'ri bo'lsa `null` qaytaring (paket tashlanadi).
    - TTL 1 yoki 0 bo'lsa `null` qaytaring (paket uzatilmaydi).
    - Aks holda TTL'ni 1 ga kamaytirib, **header'ni qayta yig'masdan** checksum'ni yangilang (RFC 1071 incremental update: TTL va protocol bitta 16-bitli so'zda turadi) va yangi paketni qaytaring. Boshqa baytlar o'zgarmasligi kerak.

    Testlar natijani `net.checksum` bilan to'liq qayta hisoblash va `net.ipv4.decode(...).checksumOk` bilan solishtiradi, shu jumladan carry (o'tish) paydo bo'ladigan holatni ham.
  lang: ts
  starter: |
    // Router paketni uzatishdan oldin: header checksum'ni tekshiradi, TTL'ni 1 ga kamaytiradi.
    // Natija: yangi paket (baytlar) yoki null (paket tashlanadi).
    function forwardHop(pkt: Uint8Array): Uint8Array | null {
      const out = pkt.slice();
      // TODO 1: header checksum noto'g'ri bo'lsa null qaytaring (header uzunligi IHL bilan aniqlanadi).
      // TODO 2: TTL 1 yoki 0 bo'lsa null qaytaring (router paketni uzatmaydi).
      // TODO 3: TTL'ni kamaytiring va checksum'ni YANGILANG (butun header'ni qayta yig'masdan).
      out[8] = out[8] - 1;
      return out;
    }

    const sample = net.hex("4500 0018 1c46 4000 4001 324d c000 020a c633 6414 0800 0000");
    const fwd = forwardHop(sample);
    console.log(fwd ? net.toHex(fwd.subarray(0, 20)) : "tashlandi");
    console.log(fwd ? "checksum to'g'ri: " + net.ipv4.decode(fwd).checksumOk : "");
  solution: |
    // Router paketni uzatishdan oldin: header checksum'ni tekshiradi, TTL'ni 1 ga kamaytiradi.
    // Natija: yangi paket (baytlar) yoki null (paket tashlanadi).
    function forwardHop(pkt: Uint8Array): Uint8Array | null {
      const out = pkt.slice();
      const ihl = (out[0] & 15) * 4;
      if (net.checksum(out.subarray(0, ihl)) !== 0) return null; // buzilgan header
      if (out[8] <= 1) return null;                              // TTL tugadi
      // TTL va protocol bitta 16-bitli so'zda (byte 8-9): TTL 1 ga kamayganda so'z 0x0100 ga kamayadi.
      // Yig'indi kamaysa, checksum (uning inversi) 0x0100 ga oshadi; carry qaytariladi.
      let c = ((out[10] << 8) | out[11]) + 0x0100;
      c = (c & 0xffff) + (c >>> 16);
      out[8] -= 1;
      out[10] = c >> 8;
      out[11] = c & 255;
      return out;
    }

    const sample = net.hex("4500 0018 1c46 4000 4001 324d c000 020a c633 6414 0800 0000");
    const fwd = forwardHop(sample);
    console.log(fwd ? net.toHex(fwd.subarray(0, 20)) : "tashlandi");
    console.log(fwd ? "checksum to'g'ri: " + net.ipv4.decode(fwd).checksumOk : "");
  solutionNotes: |
    - IHL `out[0] & 15` da, 32-bitli so'zlarda. Checksum faqat shu `IHL * 4` bayt ustida hisoblanadi; sog'lom header uchun `net.checksum` 0 qaytaradi (RFC 1071: tekshirishda yig'indi hammasi 1 bit).
    - TTL va protocol bitta 16-bitli so'zni tashkil qiladi (8-9 baytlar). TTL 1 ga kamaysa, so'z `0x0100` ga kamayadi, shuning uchun uning inversi bo'lgan checksum `0x0100` ga oshadi.
    - Qo'shishda 16 bitdan oshgan qism (carry) pastki bitlarga qaytarib qo'shiladi: bu one's complement arifmetikasi. Checksum yuqori bayti `0xff` bo'lgan paketlarda bu holat uchraydi, shuning uchun alohida test bor.
    - Incremental update butun header'ni qayta yig'maydi: har hop'da bir necha amal. Natijani har doim to'liq qayta hisob bilan solishtirib tekshirish mumkin.
  checklist:
    - "Header uzunligi IHL * 4 dan olinadi, 20 deb qat'iy yozilmagan"
    - "Checksum tekshiruvi qayta hisob orqali (natija 0) qilinadi"
    - "TTL <= 1 bo'lsa paket uzatilmaydi"
    - "Checksum 0x0100 ga oshiriladi va carry qaytariladi"
    - "Options bor paketda ham to'g'ri ishlaydi"
---

## Muammo

Servis loglarida va `tcpdump` chiqishida bunday qatorlar uchraydi:

```text
IP (tos 0xb8, ttl 57, id 41872, offset 0, flags [DF], proto TCP (6), length 60)
    203.0.113.50.52814 > 192.0.2.10.443: Flags [S], ...
```

Har bir qiymatning ma'nosi bor, va ular production'da real savollarga javob beradi. `ttl 57` mijoz serverdan qancha router narida ekanini aytadi. `flags [DF]` paketni bo'laklash mumkin emasligini bildiradi, shuning uchun MTU'dan katta paket jim yo'qolishi mumkin (20-dars). `tos 0xb8` nima ekanini bilmasangiz, nega ba'zi trafik ustuvor va ba'zisi ustuvor emasligini tushuntira olmaysiz. `proto TCP (6)` qabul qiluvchi yadro paketni qaysi protokolga berishini hal qiladi. Va hammasidan oldin: nega paketda ma'lumotlarning o'ziga emas, faqat header'ga tegishli alohida checksum bor, va router uni har hop'da qayta hisoblashga majbur?

Bu darsda IPv4 header'ini maydonma-maydon o'qiymiz, haqiqiy ushlangan paketni ikki joyda (yuboruvchida va bitta router'dan o'tgandan keyin) solishtiramiz va aynan nima o'zgarganini ko'ramiz. Keyin Internet checksum algoritmini qo'lda hisoblab, router uni butun header'ni qayta yig'masdan qanday yangilashini ko'rsatamiz.

## Asosiy g'oya

IPv4 paketi (datagram) - IP qatlamining ma'lumot birligi: header va undan keyin transport qatlamining ma'lumoti (payload). Header'ning vazifasi router'ga paket bilan nima qilishni aytishdir: qayerga yuborish, qancha yashashi mumkin, ichida nima bor, buzilmaganmi. Hamma maydonlar bu to'rt savoldan biriga javob beradi.

Eng kichik header 20 bayt. Maydonlar 32-bitli so'zlar qatoriga yig'ilgan (network byte order, 3-dars):

| Offset | Uzunlik | Maydon | Vazifasi |
|---|---|---|---|
| 0 | 4 bit | Version | Har doim 4 |
| 0 | 4 bit | IHL | Header uzunligi 32-bitli so'zlarda, eng kami 5 |
| 1 | 6 bit | DSCP | Xizmat sinfi (ustuvorlik) |
| 1 | 2 bit | ECN | Tiqilish belgisi |
| 2 | 16 bit | Total Length | Header va payload bilan butun paket uzunligi, baytlarda |
| 4 | 16 bit | Identification | Fragment'larni bir paketga yig'ish uchun belgi |
| 6 | 3 bit | Flags | Reserved, DF, MF |
| 6 | 13 bit | Fragment Offset | Fragment'ning joyi, 8 baytlik birliklarda |
| 8 | 8 bit | TTL | Qolgan hop soni |
| 9 | 8 bit | Protocol | Payload qaysi protokolniki |
| 10 | 16 bit | Header Checksum | Faqat header uchun nazorat yig'indisi |
| 12 | 32 bit | Source Address | Yuboruvchi |
| 16 | 32 bit | Destination Address | Qabul qiluvchi |
| 20 | 0-40 bayt | Options | Kam ishlatiladi |

Guruhlab o'qish osonroq. **Format**: Version, IHL, Total Length parserga paket qayerda tugashi va payload qayerdan boshlanishini aytadi. **Yo'l**: manzillar va TTL. **Ichidagi narsa**: Protocol. **Bo'laklash**: Identification, Flags, Fragment Offset (bu uchtasi 20-darsning mavzusi, bu yerda faqat o'qishni o'rganamiz). **Xizmat**: DSCP va ECN. **Butunlik**: header checksum.

Muhim loyiha qarori: header checksum faqat header'ni qoplaydi. Payload'ni transport qatlami (TCP, UDP) o'z checksum'i bilan, link'dagi buzilishni esa Ethernet FCS (8-dars) tekshiradi. Har hop'da payload'ni qayta o'qimaslik router'ni tez qiladi: u faqat 20 bayt bilan ishlaydi. Narxi shuki, TTL har hop'da o'zgargani uchun checksum ham har hop'da qayta hisoblanadi.

## Chuqurroq: maydonlar va checksum

### Version, IHL va Total Length

`Version` 4 bitda `4`. `IHL` (Internet Header Length) header uzunligini **so'zlarda** beradi: baytga aylantirish uchun 4 ga ko'paytiriladi. Eng kichik qiymat 5 (20 bayt); 4 bit ko'pi bilan 15 ni sig'dira oladi, ya'ni header eng ko'pi bilan 60 bayt. Parser payload'ni `IHL * 4` baytdan boshlab o'qishi kerak, 20 dan emas. `Total Length` header va payload bilan butun paketning uzunligi: 16 bit, ya'ni paket 65535 baytdan oshmaydi. Bu maydon kerak, chunki link qatlami frame'ni to'ldirishi (padding) mumkin: Ethernet'ga kichik paket solinsa, frame minimal o'lchamgacha nollar bilan to'ldiriladi va IP qatlami qaysi baytlar paketga tegishli ekanini faqat Total Length orqali biladi.

### DSCP va ECN

Header'ning ikkinchi baytining dastlabki nomi Type of Service edi. Hozir uning yuqori 6 biti **DSCP** (Differentiated Services Code Point), pastki 2 biti **ECN** (Explicit Congestion Notification). DSCP trafikni sinflarga ajratadi: masalan, `46` (EF) ovoz trafigi uchun ishlatiladi. Router'lar bu qiymatga qarab navbatni tanlashi mumkin, lekin bu faqat tarmoq operatori buni sozlagan bo'lsa ishlaydi; ochiq Internet'da unga tayanib bo'lmaydi.

ECN maydoni (RFC 3168, 5-bo'lim) to'rt qiymatga ega: `00` oqim ECN ishlatmaydi (Not-ECT), `10` va `01` oqim ECN'ni qo'llaydi (ECT(0), ECT(1)), `11` (CE, Congestion Experienced) esa yo'ldagi router navbati to'lib borayotganini bildiradi: router paketni tashlamasdan unga belgi qo'yadi. Qabul qiluvchi buni yuboruvchiga qaytaradi va yuboruvchi tezlikni kamaytiradi. Mexanizmning o'zi 53-darsda; bu yerda muhimi, `tos 0xbb` kabi qiymatni qo'lda yoyib o'qiy olish: `0xbb = 1011 1011`, DSCP `101110` = 46, ECN `11` = CE.

### TTL va Protocol

IP TTL (Time to Live) maydoni 8 bit. Asl niyat - paket tarmoqda necha soniya yashashi mumkinligi (RFC 791), lekin amalda har router uni 1 ga kamaytiradi va u hop hisoblagichiga aylangan. TTL 0 ga yetgan paketni router tashlaydi va yuboruvchiga ICMP "time exceeded" yuboradi (21-dars). Bu IP marshrutlash sirtmoqlarini cheksiz aylanishdan to'xtatadi va `traceroute` aynan shunga tayanadi (22-dars). Linux'da yuboruvchining default TTL'i `net.ipv4.ip_default_ttl` bilan o'rnatiladi: bu mashinada `64`.

`Protocol` payload qaysi protokolga tegishli ekanini aytadi: `1` ICMP, `6` TCP, `17` UDP. Qabul qiluvchi yadro shu raqam bo'yicha paketni tegishli modulga beradi. Ro'yxatni IANA yuritadi (RFC 791 ularni "Assigned Numbers" ga havola qiladi).

### Options

`IHL` 5 dan katta bo'lsa, 20-baytdan keyin options boshlanadi. Har option bir bayt `type`, ko'pincha bir bayt `length` va ma'lumotdan iborat; ikki option bir baytlik: `0` (End of Option List) va `1` (No Operation, to'ldirish uchun). Header 32-bitli so'z chegarasida tugashi kerak, shuning uchun oxiri nol bilan to'ldiriladi. Amalda options kam uchraydi; `ping -R` (record route option, `type 7`) ularni ko'rish uchun qulay usul. Option hajmi 40 baytdan oshmaydi, chunki umumiy header 60 baytdan oshmaydi: shuning uchun record route eng ko'pi bilan 9 ta manzil sig'diradi.

### Internet checksum

Header checksum algoritmi (RFC 1071) oddiy:

1. Checksum maydonini nolga tenglab, header'ni 16-bitli so'zlarga bo'ling.
2. Hammasini qo'shing. 16 bitdan oshgan qismni (carry) pastki 16 bitga qaytarib qo'shing: bu one's complement arifmetikasi.
3. Natijaning inversini (har bitni teskarisiga) checksum maydoniga yozing.

Tekshirishda checksum maydoni bilan birga hammasi qo'shiladi: to'g'ri header uchun yig'indi hamma bit `1` (`0xffff`) bo'ladi, inversi esa `0`. Shuning uchun kutubxonada `net.checksum(header) === 0` to'g'ri header belgisi.

Algoritmning foydali xususiyati: u qo'shishdan iborat, shuning uchun maydonlardan biri o'zgarganda butun header'ni qayta yig'ish shart emas. RFC 1071 incremental update'ni tasvirlaydi va misol sifatida aynan TTL kamaytirishni keltiradi. TTL va Protocol bitta 16-bitli so'zda turadi (8 va 9-baytlar). TTL 1 ga kamaysa so'z `0x0100` ga kamayadi, yig'indi kamayadi, uning inversi bo'lgan checksum esa `0x0100` ga oshadi. Router har hop'da shu bitta qo'shishni bajaradi.

```mermaid
flowchart LR
  A["paket keladi"] --> B["header checksum tekshiriladi"]
  B -->|noto'g'ri| X["tashlanadi"]
  B -->|to'g'ri| C["TTL <= 1 ?"]
  C -->|ha| Y["tashlanadi + ICMP time exceeded"]
  C -->|yo'q| D["TTL - 1, checksum yangilanadi"]
  D --> E["marshrut jadvalidan keyingi hop"]
```

## Misol: bir paket, ikki nuqta

Laboratoriyadagi dump'lar shu mashinada ikki namespace va ular orasidagi router namespace yordamida olingan: `l16a` (192.0.2.10) va `l16b` (198.51.100.20) orasida `l16r` router sifatida `net.ipv4.ip_forward=1` bilan ishlaydi. Bitta `ping` ikki joyda ushlandi: yuboruvchi interfeysida va qabul qiluvchi interfeysida (router'dan keyin). `-Q 0xb9` DSCP 46 va ECN `01` qo'yadi.

```bash
ip netns exec l16a tcpdump -i v16a -nn -v -XX -c1 'icmp[icmptype]==8' &
ip netns exec l16b tcpdump -i v16b -nn -v -XX -c1 'icmp[icmptype]==8' &
ip netns exec l16a ping -c1 -Q 0xb9 -s 32 198.51.100.20
```

```text
15:56:37.086822 IP (tos 0xb9,ECT(1), ttl 64, id 58595, offset 0, flags [DF], proto ICMP (1), length 60)
    192.0.2.10 > 198.51.100.20: ICMP echo request, id 32100, seq 1, length 40
	0x0000:  42fa c7d9 b5a4 226f 6584 9d3d 0800 45b9
	0x0010:  003c e4e3 4000 4001 68d2 c000 020a c633
	0x0020:  6414 0800 55b8 7d64 0001 3563 216b 0000
15:56:37.086840 IP (tos 0xb9,ECT(1), ttl 63, id 58595, offset 0, flags [DF], proto ICMP (1), length 60)
    192.0.2.10 > 198.51.100.20: ICMP echo request, id 32100, seq 1, length 40
	0x0000:  124a c64d 2d5e 2aa1 2a19 2882 0800 45b9
	0x0010:  003c e4e3 4000 3f01 69d2 c000 020a c633
	0x0020:  6414 0800 55b8 7d64 0001 3563 216b 0000
```

(Har ikki dump'ning oxirgi qatorlari qisqartirildi.) Ikki nusxani laboratoriyada maydonma-maydon solishtiramiz. Dump Ethernet header'idan (14 bayt) boshlanadi, shuning uchun `slice(14)` bilan IP qismi ajratiladi.

```net run
// tcpdump -XX: bir xil paket yuboruvchi tomonda (v16a) va router'dan o'tgach (v16b) ushlangan
const atSender = net.hex(`
0x0000:  42fa c7d9 b5a4 226f 6584 9d3d 0800 45b9
0x0010:  003c e4e3 4000 4001 68d2 c000 020a c633
0x0020:  6414 0800 55b8 7d64 0001 3563 216b 0000
0x0030:  0000 1453 0100 0000 0000 1011 1213 1415
0x0040:  1617 1819 1a1b 1c1d 1e1f`).slice(14);   // Ethernet header (14 bayt) tashlanadi
const afterRouter = net.hex(`
0x0000:  124a c64d 2d5e 2aa1 2a19 2882 0800 45b9
0x0010:  003c e4e3 4000 3f01 69d2 c000 020a c633
0x0020:  6414 0800 55b8 7d64 0001 3563 216b 0000
0x0030:  0000 1453 0100 0000 0000 1011 1213 1415
0x0040:  1617 1819 1a1b 1c1d 1e1f`).slice(14);
const h = (n: number) => "0x" + n.toString(16).padStart(4, "0");
const a = net.ipv4.decode(atSender), b = net.ipv4.decode(afterRouter);
net.table([
  ["version / IHL", `${a.version} / ${a.ihl} (${a.headerLength} bayt)`, `${b.version} / ${b.ihl}`],
  ["DSCP / ECN", `${a.dscp} / ${a.ecn}`, `${b.dscp} / ${b.ecn}`],
  ["total length", a.totalLength, b.totalLength],
  ["identification", h(a.id), h(b.id)],
  ["DF / MF / offset", `${a.flags.df} / ${a.flags.mf} / ${a.fragOffset}`, `${b.flags.df} / ${b.flags.mf} / ${b.fragOffset}`],
  ["TTL", a.ttl, b.ttl],
  ["protocol", `${a.protocol} (${a.protocolName})`, `${b.protocol} (${b.protocolName})`],
  ["header checksum", h(a.checksum), h(b.checksum)],
  ["checksum to'g'ri", a.checksumOk, b.checksumOk],
  ["src > dst", `${a.src} > ${a.dst}`, `${b.src} > ${b.dst}`],
].map(([maydon, yuboruvchida, router_dan_keyin]) => ({ maydon, yuboruvchida, router_dan_keyin })));
```

```text
 maydon           | yuboruvchida               | router_dan_keyin
------------------+----------------------------+----------------------------
 version / IHL    | 4 / 5 (20 bayt)            | 4 / 5
 DSCP / ECN       | 46 / 1                     | 46 / 1
 total length     | 60                         | 60
 identification   | 0xe4e3                     | 0xe4e3
 DF / MF / offset | true / false / 0           | true / false / 0
 TTL              | 64                         | 63
 protocol         | 1 (ICMP)                   | 1 (ICMP)
 header checksum  | 0x68d2                     | 0x69d2
 checksum to'g'ri | true                       | true
 src > dst        | 192.0.2.10 > 198.51.100.20 | 192.0.2.10 > 198.51.100.20
```

Faqat ikki maydon o'zgargan: TTL `64 -> 63` va header checksum `0x68d2 -> 0x69d2`. Identification, DF bayrog'i, DSCP/ECN, manzillar va protocol o'zgarmagan: router paketni ichidan ochmaydi, faqat o'z ishi uchun kerak maydonlarga tegadi. Checksum'ning farqi aynan `0x0100`. `DSCP 46 / ECN 1` ham o'tgan: bu laboratoriyada router hech narsani qayta yozmagani uchun (real operator tarmog'ida DSCP o'zgartirilishi mumkin).

Endi checksum'ni qo'lda hisoblaymiz va router'ning bir amalli yangilanishini butun header'ni qayta hisoblash bilan solishtiramiz.

```net run
const hdr = net.hex("45b9 003c e4e3 4000 4001 68d2 c000 020a c633 6414");
const r = new net.Reader(hdr);
const words: number[] = [];
while (!r.eof) words.push(r.u16());
const hx = (n: number) => n.toString(16).padStart(4, "0");

// 1) Qo'lda: checksum maydonini 0 deb, 16-bitli so'zlarni qo'shamiz, carry'ni qaytaramiz, inversini olamiz.
const zeroed = words.map((w, i) => (i === 5 ? 0 : w));
const raw = zeroed.reduce((s, w) => s + w, 0);
const folded = (raw & 0xffff) + (raw >>> 16);
console.log("so'zlar yig'indisi:", "0x" + raw.toString(16), "-> carry qo'shilgach: 0x" + hx(folded));
console.log("inversi (checksum):", "0x" + hx(~folded & 0xffff), "| net.checksum:", "0x" + hx(net.checksum(hdr.map((v, i) => (i === 10 || i === 11 ? 0 : v)))));
console.log("tekshiruv: checksum bilan birga qo'shsak:", "0x" + hx(net.checksum(hdr)), "(0 = to'g'ri)");

// 2) Router TTL'ni 1 ga kamaytiradi. Header'ni qayta yig'masdan checksum'ni yangilaymiz.
const m = (hdr[8] << 8) | hdr[9];            // TTL va protocol bitta 16-bitli so'zda: 0x4001
const m2 = m - 0x0100;                         // TTL 64 -> 63: 0x3f01
const oldC = (hdr[10] << 8) | hdr[11];
let c = oldC + m - m2;                         // so'z kamaysa, checksum oshadi
c = (c & 0xffff) + (c >>> 16);
console.log("TTL so'zi:", "0x" + hx(m), "->", "0x" + hx(m2), "| checksum:", "0x" + hx(oldC), "->", "0x" + hx(c));

// 3) To'liq qayta hisoblash bilan solishtirish.
const fwd = hdr.slice();
fwd[8] = 0x3f;
fwd[10] = 0; fwd[11] = 0;
const full = net.checksum(fwd);
console.log("to'liq qayta hisob:", "0x" + hx(full), full === c ? "(bir xil)" : "(farq!)");
```

```text
so'zlar yig'indisi: 0x3972a -> carry qo'shilgach: 0x972d
inversi (checksum): 0x68d2 | net.checksum: 0x68d2
tekshiruv: checksum bilan birga qo'shsak: 0x0000 (0 = to'g'ri)
TTL so'zi: 0x4001 -> 0x3f01 | checksum: 0x68d2 -> 0x69d2
to'liq qayta hisob: 0x69d2 (bir xil)
```

Yig'indi `0x3972a` 16 bitdan oshdi, ortiqcha `0x3` pastki qismga qo'shildi (`0x972a + 3 = 0x972d`), inversi `0x68d2` tcpdump ushlagan qiymat bilan bir xil. Router bir qo'shish bilan ham xuddi shu `0x69d2` ga keldi: shuning uchun yuqori tezlikli qurilmalar buni har paketda ahamiyatsiz xarajat bilan bajara oladi.

Endi options bor header. `ping -R` record route option'ini yoqadi; shu paket ham ushlangan:

```bash
ip netns exec l16a ping -c1 -R -s 8 198.51.100.20
```

```text
PING 198.51.100.20 (198.51.100.20) 8(76) bytes of data.
16 bytes from 198.51.100.20: icmp_seq=1 ttl=63
RR: 	192.0.2.10
	198.51.100.1
	198.51.100.20
	198.51.100.20
	192.0.2.1
	192.0.2.10
```

Javobda yo'ldagi manzillar ro'yxati: har router o'z manzilini option ichiga yozgan (borishda va qaytishda). Yuborilgan paketning header'i:

```net run
const pkt = net.hex(`
4f00 004c 9d90 4000 4001 bcb4 c000 020a c633 6414
0107 2708 c000 020a 0000 0000 0000 0000 0000 0000 0000 0000
0000 0000 0000 0000 0000 0000 0000 0000 0000 0000
0800 986e 5380 0001 0001 0203 0405 0607`);
const ip = net.ipv4.decode(pkt);
console.log("IHL:", ip.ihl, "-> header", ip.headerLength, "bayt; options", ip.options.length, "bayt; total", ip.totalLength);
console.log("checksum to'g'ri:", ip.checksumOk, "| payload:", ip.payload.length, "bayt (ICMP echo 8 + 8 data)");
const o = new net.Reader(ip.options);
while (!o.eof) {
  const type = o.u8();
  if (type === 1) { console.log("option 1: NOP (1 bayt)"); continue; }
  if (type === 0) { console.log("option 0: EOL"); break; }
  const len = o.u8();
  const body = o.take(len - 2);
  if (type === 7) {
    const ptr = body[0];
    const used = (ptr - 4) / 4;
    const addrs = [] as string[];
    for (let i = 0; i < used; i++) addrs.push(net.ipv4.format(body.subarray(1 + i * 4)));
    console.log(`option 7: record route, uzunlik ${len}, pointer ${ptr}, sig'im ${(len - 3) / 4} manzil, yozilgan: ${addrs.join(", ")}`);
  } else console.log(`option ${type}: uzunlik ${len}`);
}
```

```text
IHL: 15 -> header 60 bayt; options 40 bayt; total 76
checksum to'g'ri: true | payload: 16 bayt (ICMP echo 8 + 8 data)
option 1: NOP (1 bayt)
option 7: record route, uzunlik 39, pointer 8, sig'im 9 manzil, yozilgan: 192.0.2.10
```

`IHL = 15` header'ni 60 baytga yetkazgan (maksimum). 40 baytlik options maydonida bitta NOP, keyin `type 7` option: uzunligi 39, 9 ta manzil joyi, `pointer 8` esa keyingi bo'sh joy ikkinchi slot ekanini ko'rsatadi (eng kichik qiymat 4, har yozuvda 4 ga oshadi). Yuboruvchi birinchi slotga o'z manzilini yozgan, qolgani yo'ldagi router'lar uchun nol. Payload esa 20 emas, 60-baytdan boshlanadi: `net.ipv4.decode` buni IHL'dan hisoblaydi. Header'ni 20 bayt deb o'qiydigan parser bu paketda ICMP o'rniga option baytlarini o'qiydi.

### Mashq: router uzatish qadami

`forwardHop` funksiyasini yozing: IHL bo'yicha header uzunligini toping, checksum'ni tekshiring, TTL'ni kamaytiring va checksum'ni incremental yangilang. Starter TTL'ni kamaytiradi, lekin checksum'ni yangilamaydi va tekshirmaydi, shuning uchun uning natijasidagi header noto'g'ri.

```net run
// Router paketni uzatishdan oldin: header checksum'ni tekshiradi, TTL'ni 1 ga kamaytiradi.
// Natija: yangi paket (baytlar) yoki null (paket tashlanadi).
function forwardHop(pkt: Uint8Array): Uint8Array | null {
  const out = pkt.slice();
  // TODO 1: header checksum noto'g'ri bo'lsa null qaytaring (header uzunligi IHL bilan aniqlanadi).
  // TODO 2: TTL 1 yoki 0 bo'lsa null qaytaring (router paketni uzatmaydi).
  // TODO 3: TTL'ni kamaytiring va checksum'ni YANGILANG (butun header'ni qayta yig'masdan).
  out[8] = out[8] - 1;
  return out;
}

const sample = net.hex("4500 0018 1c46 4000 4001 324d c000 020a c633 6414 0800 0000");
const fwd = forwardHop(sample);
console.log(fwd ? net.toHex(fwd.subarray(0, 20)) : "tashlandi");
console.log(fwd ? "checksum to'g'ri: " + net.ipv4.decode(fwd).checksumOk : "");
```

```net test
const mk = (ttl: number, id: number, proto: number, payload = 8) =>
  net.ipv4.encode({ id, df: true, ttl, protocol: proto, src: "192.0.2.10", dst: "203.0.113.7", payload: new Uint8Array(payload) });
check("TTL 1 ga kamayadi, qolgan maydonlar o'zgarmaydi", () => {
  const p = mk(64, 0x1c46, 6), o = forwardHop(p)!;
  return o !== null && o[8] === 63 && o[9] === 6 && net.toHex(o.subarray(12)) === net.toHex(p.subarray(12));
});
check("yangi header checksum'i to'g'ri", () => net.ipv4.decode(forwardHop(mk(64, 0x1c46, 17))!).checksumOk);
check("carry bo'lgan holat (checksum 0xff.. ga yaqin)", () => {
  for (let id = 0; id < 65536; id++) {
    const p = mk(5, id, 6);
    if (p[10] >= 0xff) { const o = forwardHop(p)!; return net.ipv4.decode(o).checksumOk; }
  }
  return false;
});
check("TTL 1 bo'lsa paket tashlanadi (null)", () => forwardHop(mk(1, 7, 6)) === null);
check("checksum buzilgan paket tashlanadi", () => {
  const p = mk(64, 9, 6); p[4] ^= 0x01; // id o'zgardi, checksum eskirgan
  return forwardHop(p) === null;
});
check("options bor header (IHL 6) ham to'g'ri yangilanadi", () => {
  const p = net.ipv4.encode({ ttl: 30, protocol: 1, src: "192.0.2.10", dst: "203.0.113.7", options: Uint8Array.of(1, 1, 1, 0), payload: new Uint8Array(8) });
  const o = forwardHop(p)!;
  return o[8] === 29 && net.ipv4.decode(o).checksumOk;
});
```

Starter'ning ikkinchi qatori `checksum to'g'ri: false` chiqaradi: TTL o'zgargan, checksum eski. Bu aynan "router checksum'ni yangilashni unutdi" holati; keyingi router bunday paketni tashlaydi.

## Qachon qo'llamaslik kerak

IPv4 header haqidagi bir nechta keng tarqalgan noto'g'ri tasavvur:

- **"TTL soniyalarni o'lchaydi."** RFC 791 shunday yozadi, lekin amalda har router uni 1 ga kamaytiradi, vaqt o'lchanmaydi. Paketning yo'lda qancha yashagani haqida TTL'dan xulosa chiqarmang.
- **"`ttl=57` aniq 7 hop degani."** Faqat yuboruvchining boshlang'ich TTL'i ma'lum bo'lsa. Boshqa operatsion tizimlar boshqa qiymatdan boshlashi mumkin, va ba'zi qurilmalar TTL'ni o'zi o'zgartiradi. Bu baho, o'lchov emas.
- **"DSCP bilan trafigim tezlashadi."** Faqat yo'ldagi har tarmoq uni hurmat qilsa. Yo'ldagi tarmoqlar DSCP'ni e'tiborsiz qoldirishi yoki qayta yozishi mumkin; unga faqat o'z tarmog'ingiz ichida (ma'lumotlar markazi, korporativ WAN) tayanish mumkin.
- **"IP checksum ma'lumotimni himoya qiladi."** U faqat 20-60 baytlik header'ni qoplaydi. Payload buzilishini TCP/UDP checksum'i va link FCS'i ushlaydi. Ilovada ma'lumot butunligi kerak bo'lsa, TLS (85-dars) kabi yuqori qatlam mexanizmlari kerak: checksum qasddan o'zgartirishdan himoya qilmaydi.
- **Header'ni 20 bayt deb o'qish.** Parser yozsangiz (masalan, raw socket yoki pcap tahlil), payload'ni doim `IHL * 4` dan boshlang. Options bor paket kamdan-kam keladi, lekin kelganda 20 baytga qat'iy kod xato beradi.
- **Options'ni production'da ishlatish.** Options header'ni uzaytiradi va uni qayta ishlash qo'shimcha ish; yo'ldagi qurilmalar ularga bir xil munosabatda bo'lmaydi, shuning uchun ilova trafigi options'ga tayanmasin. `ping -R` ishlamasa ajablanmang.

## Production'da

- Paketni ko'rish: `tcpdump -nn -v -i <interfeys>` har qatorda `tos`, `ttl`, `id`, `flags`, `proto`, `length` ni chiqaradi; `-XX` bilan baytlar. `tshark -r fayl.pcap -V` har maydonni nomi bilan yoyadi (`Differentiated Services Field`, `Header Checksum`).
- Filtrlar `tcpdump` da bevosita header baytlariga yoziladi: `ip[8] < 5` (TTL 5 dan kichik, ya'ni yo'lda "tugab borayotgan" paketlar), `ip[6] & 0x40 != 0` (DF yoqilgan). Offset'lar yuqoridagi jadvaldan.
- Checksum xatolari: `tcpdump`/`tshark` "bad cksum" ko'rsatsa, avval ushlash joyini tekshiring. Yuboruvchi mashinada ushlasangiz, checksum offload sababli checksum hali hisoblanmagan bo'lishi mumkin (shu laboratoriyadagi ushlashda `tshark` yuboruvchi paket uchun `validation disabled` deb yozdi). Ushlashni qabul qiluvchi tomonda ham takrorlang. `nstat -az | grep -i IpInHdrErrors` yoki `/proc/net/snmp` dagi `Ip: InHdrErrors` hisoblagichi qabul qilingan paketlar orasida header xatosi (jumladan noto'g'ri checksum) bilan tashlanganlar sonini ko'rsatadi.
- TTL'ni monitoring qiling: bir manzildan kelayotgan paketlarning TTL'i keskin o'zgarsa (64 dan 52 ga), yo'l o'zgargan: boshqa provayder yoki boshqa marshrut.
- `net.ipv4.ip_default_ttl` mashinaning yuboruvchi TTL'ini belgilaydi (bu mashinada 64). Uni o'zgartirishga kamdan-kam hojat bor; ko'p hop'li ichki tarmoqda "time exceeded" ko'rsangiz, avval marshrutlash sirtmog'ini qidiring.

## Xulosa

- IPv4 header 20 baytdan 60 baytgacha: Version, IHL, DSCP/ECN, Total Length, Identification, Flags, Fragment Offset, TTL, Protocol, Header Checksum, manzillar va options. Payload `IHL * 4` baytdan boshlanadi.
- Router paketga tegmaydi, faqat TTL'ni 1 ga kamaytiradi va header checksum'ni yangilaydi; manzillar, protocol, identification o'zgarmay boradi (NAT bundan mustasno, 23-dars).
- Header checksum Internet checksum (RFC 1071): 16-bitli so'zlarning one's complement yig'indisining inversi. U faqat header'ni qoplaydi, payload'ni transport qatlami tekshiradi. TTL o'zgarganda checksum bitta qo'shish bilan yangilanadi.
- TTL hop hisoblagichi: sirtmoqni to'xtatadi va `traceroute`ga asos bo'ladi. `ttl 57` yo'l uzunligining bahosi.
- `tos` baytidagi DSCP (yuqori 6 bit) va ECN (pastki 2 bit) ni qo'lda yoyib o'qiy olish kerak: `0xb9` = DSCP 46, ECN `01`.
- Options kam ishlatiladi va header'ni 60 baytgacha uzaytiradi; parser `IHL` ni hisobga olishi shart.
