---
n: 80
slug: quic
title: "QUIC: connection ID, handshake, loss recovery, migration"
summary: "QUIC UDP ustida qurilgan, TLS 1.3 handshake'ni ichiga olgan transport: stream'lar, ulanishni IP manzildan ajratadigan connection ID, paket sarlavhalari (long va short header, variable-length integer), Initial kalitlari va header protection, 1200 baytlik datagram va anti-amplification chegarasi, packet number space, yo'qolishni aniqlash va PTO, connection migration va path validation. Real handshake, yo'qotilgan paket va NAT rebinding aioquic va tshark bilan ushlanadi, laboratoriyada varint o'qiladi, sarlavhalar ochiladi va PTO hisoblanadi."
duration: 70
sources:
  - id: rfc9000
    note: "1-bo'lim (umumiy ko'rinish: stream, handshake, migration), 5.1 (connection ID), 8, 8.1, 8.2.1, 8.2.2 (anti-amplification va path validation), 9, 9.3, 9.5 (migration va maxfiylik), 10.1 (idle timeout), 10.3 (stateless reset), 14.1 (1200 bayt), 16 (variable-length integer), 17.2 va 17.3.1 (long va short header), 19.17 va 19.18 (PATH_CHALLENGE/PATH_RESPONSE), 18.2 (max_ack_delay default)"
  - id: rfc9001
    note: "5.2 (Initial kalitlari DCID va qat'iy salt'dan), 5.4 (header protection), 8.1 (ALPN majburiy), 9.2 (0-RTT replay xavfi)"
  - id: rfc9002
    note: "5.3 (RTT hisobi), 6.1 (packet va time threshold), 6.2 (PTO), 7.2 (boshlang'ich va minimal congestion window), 7.6 (persistent congestion)"
quiz:
  - q: "Mijozning Initial paketida Length maydoni `44 96` baytlardan iborat. Qiymat nima va u nimani o'lchaydi?"
    options:
      - "17558 baytga teng: bu butun UDP datagramning o'lchami"
      - "1174: birinchi ikki bit `01` maydon 2 baytli ekanini bildiradi, qolgan 14 bit qiymatni beradi; qiymat Length maydonidan keyingi baytlarni (packet number va himoyalangan payload) sanaydi"
      - "0x44 = 68 va 0x96 = 150 alohida maydonlar: paketlar soni va payload uzunligi"
      - "1174: bu butun paketning, ya'ni birinchi baytdan boshlab, o'lchami"
    answer: 1
    explain: "Variable-length integer'da birinchi baytning yuqori ikki biti uzunlikni beradi: 00 - 1 bayt, 01 - 2 bayt, 10 - 4 bayt, 11 - 8 bayt. 0x4496 dan prefiks bitlarini olib tashlasak 0x0496 = 1174 qoladi. Initial'da bu Length maydonidan keyingi qism (packet number va payload) uzunligi: sarlavha unga kirmaydi, shuning uchun butun paket 1174 dan katta. Datagram o'lchamini UDP header aytadi."
  - q: "Server mijozdan 1200 baytlik Initial datagram oldi. Mijoz manzili hali tasdiqlanmagan. Server handshake yakunlanguncha shu manzilga ko'pi bilan necha bayt yuborishi mumkin?"
    options:
      - "1200 bayt: javob so'rovdan katta bo'lmasligi kerak"
      - "2400 bayt: ikki baravar"
      - "3600 bayt: qabul qilgan baytlarning uch baravari (anti-amplification chegarasi)"
      - "Cheklov yo'q: handshake paytida server istalgancha yuboradi"
    answer: 2
    explain: "UDP'da manba manzili soxtalashtirilishi mumkin: server kichik so'rovga katta javob yuborsa, hujumchi uni uchinchi tomonga yo'naltira oladi. Shuning uchun manzil tasdiqlanguncha server qabul qilgan baytlarning 3 baravaridan ko'p yubormaydi. Mijoz Initial'ni 1200 baytgacha to'ldirishi (padding) shu chegarani serverga yetarli qiladi. Chegara handshake'da ham amal qiladi, u manzil tasdiqlanganda (masalan mijozning Handshake paketi qayta ishlanganda yoki Retry token qaytganda) olib tashlanadi."
  - q: "Telefon Wi-Fi'dan LTE'ga o'tdi: QUIC mijozining paketlari serverga boshqa IP va portdan keldi, lekin Destination Connection ID oldingisi. Server nima qiladi?"
    options:
      - "Paketni ulanishga tegishli deb biladi (ID bo'yicha), yangi manzilni tekshirish uchun PATH_CHALLENGE yuboradi va tasdiqlanguncha anti-amplification chegarasi ostida yuboradi"
      - "Paketni tashlaydi, chunki 4-tuple o'zgargan: mijoz yangi handshake qilishi kerak"
      - "Mijozga stateless reset yuboradi, chunki manzil o'zgargan"
      - "Yangi manzilni darrov ishonchli deb qabul qiladi va tekshirmaydi"
    answer: 0
    explain: "QUIC ulanishni 4-tuple bilan emas, connection ID bilan taniydi. Yangi manzildan kelgan paket migration yoki NAT rebinding bo'lishi mumkin, shuning uchun server manzilni path validation bilan tekshiradi (PATH_CHALLENGE, javobda PATH_RESPONSE). Tekshiruv tugaguncha ortiqcha trafik yo'naltirilishidan himoya sifatida 3 baravar chegarasi amal qiladi. Stateless reset ulanish holati yo'qolganda ishlatiladi, bu holatda esa holat bor."
  - q: "Server 7-raqamli paketni yubordi, u yo'qoldi va ichida javob stream'ining ma'lumoti bor edi. QUIC buni qanday tuzatadi?"
    options:
      - "O'sha 7-raqamli paketni aynan o'sha packet number bilan qayta yuboradi"
      - "Stream'ni yopadi va mijoz yangi stream ochishi kerak"
      - "Yo'qolgan ma'lumotni TCP kabi sequence raqami bo'yicha ilovaga qaytarib so'raydi"
      - "Paket ichidagi frame'larni (masalan STREAM) yangi, kattaroq packet number bilan yangi paketda qayta yuboradi; packet number hech qachon takrorlanmaydi"
    answer: 3
    explain: "QUIC'da qayta yuboriladigan narsa paket emas, undagi frame'lar. Har yangi paket yangi packet number oladi, shuning uchun ACK'ning noaniqligi (retransmission ambiguity) yo'q va RTT namunasi aniq. Darsdagi ushlashda server 7-paketni yubordi, u tashlandi, 38 ms atrofida 9-paketda PING va xuddi o'sha HEADERS/DATA frame'larini qayta yubordi. Ma'lumot stream offset'i bo'yicha joylashadi, packet number bo'yicha emas."
  - q: "Kuzatuvchi mijozning birinchi Initial paketini ushladi. U Destination Connection ID'ni ko'radi. Initial paketning payload'ini o'qiy oladimi?"
    options:
      - "Yo'q: Initial paketlar server sertifikati kaliti bilan shifrlangan"
      - "Yo'q: kalit faqat mijoz va serverda bor, DCID esa uni berishga yetmaydi"
      - "Ha: Initial kalitlari DCID va standartda yozilgan qat'iy salt'dan hosil qilinadi, ya'ni ular maxfiylik emas, faqat soddalashtirilgan yaxlitlik himoyasi beradi"
      - "Ha, lekin faqat mijozning IP manzili ma'lum bo'lsa"
    answer: 2
    explain: "RFC 9001 5.2: Initial secret HKDF-Extract bilan ochiq salt va mijoz tanlagan DCID'dan olinadi, shuning uchun paketni ko'rgan har kim kalitni hisoblay oladi. Darsda DCID'dan hp kalit hosil qilib, birinchi baytdagi himoyani yechdik. Maxfiylik Handshake va 1-RTT kalitlarida (TLS 1.3 almashinuvi natijasi). Initial'da ClientHello ochiq: shuning uchun SNI ko'rinadi (ECH, 88-dars)."
  - q: "Ulanishda srtt = 20 ms, rttvar = 5 ms, peer'ning max_ack_delay'i 25 ms. Application data (1-RTT) uchun PTO nechaga teng?"
    options:
      - "40 ms: srtt + 4 * rttvar"
      - "65 ms: srtt + max(4 * rttvar, 1 ms) + max_ack_delay"
      - "100 ms: 5 * srtt"
      - "20 ms: srtt, chunki PTO RTT'ga teng"
    answer: 1
    explain: "RFC 9002 6.2.1: PTO = srtt + max(4 * rttvar, kGranularity) + max_ack_delay. 20 + max(20, 1) + 25 = 65 ms. max_ack_delay Initial va Handshake space'larida 0 deb olinadi, 1-RTT space'da peer e'lon qilgan qiymat (default 25 ms) qo'shiladi. Ketma-ket har PTO muddati ikki baravar oshadi va ACK kelganda boshlang'ich qiymatga qaytadi."
  - q: "Darsdagi hisobda 0-9 raqamli paketlardan 4 va 8 tasdiqlanmadi, eng katta tasdiqlangan raqam 9. Nega 20 ms da faqat 4 yo'qolgan deb belgilandi, 8 esa 40 ms da?"
    options:
      - "4 eng katta tasdiqlangandan 5 ta orqada: packet threshold (3) darrov ishlaydi. 8 esa faqat 1 ta orqada: unga time threshold (9/8 * max(srtt, oxirgi RTT) = 22.5 ms) o'tishi kerak, 20 ms da u hali o'tmagan"
      - "4 ma'lumotli paket, 8 esa ACK paketi edi"
      - "4 va 8 bir xil vaqtda yo'qolgan, 20 ms dagi chiqish xato"
      - "Time threshold har doim 40 ms ga teng"
    answer: 0
    explain: "RFC 9002 6.1: paket yo'qolgan deb sanaladi, agar undan kattaroq raqamli paket tasdiqlangan bo'lsa va (eng katta tasdiqlangandan kPacketThreshold = 3 yoki undan ko'p orqada bo'lsa YOKI kTimeThreshold = 9/8 ga ko'paytirilgan RTT vaqti o'tgan bo'lsa). 8-paket 16 ms da yuborilgan: 20 ms da 4 ms, 40 ms da 24 ms o'tgan, bu 22.5 dan katta. Time threshold qat'iy 40 ms emas, RTT'ga bog'liq. 4 va 8 turi (ma'lumot/ACK) bu qoidada ishtirok etmaydi."
task:
  title: "Birlashtirilgan QUIC paketlarni ajratish"
  prompt: |
    `splitDatagram(d, shortDcidLen)` funksiyasini yozing. U bitta UDP datagram ichidagi (birlashtirilgan, coalesced) QUIC paketlarni ajratadi va har biri uchun `Pkt` qaytaradi: `{ form, type?, dcid, scid?, size }`.

    - Birinchi baytning eng yuqori biti `1` bo'lsa long header, aks holda short header.
    - Long header: birinchi bayt, 4 baytli version, DCID uzunligi (1 bayt) va DCID, SCID uzunligi (1 bayt) va SCID. Tur birinchi baytning 4-5 bitlaridan: 0 `Initial`, 1 `0-RTT`, 2 `Handshake`, 3 `Retry`.
    - `Initial` da SCID'dan keyin Token Length (variable-length integer) va shuncha bayt token keladi. `Initial`, `0-RTT` va `Handshake` da keyin Length (variable-length integer) bor: u o'zidan keyingi baytlar soni. Paket o'lchami = (Length maydoni tugagan joygacha sarlavha) + Length.
    - `Retry` da Length yo'q: paket datagramning oxirigacha davom etadi.
    - Short header'da DCID uzunligi yozilmaydi: uni `shortDcidLen` beradi. Short header paketi datagramning oxirigacha davom etadi, undan keyin boshqa paket bo'lmaydi.
    - `dcid` va `scid` kichik harfli hex satr, `size` - paketning datagramdagi bayt o'lchami.

    `readVarint` tayyor. Ichki payload'ni ochish (shifrlangan) shart emas: faqat ochiq maydonlar.
  lang: ts
  starter: |
    type Pkt = { form: "long" | "short"; type?: string; dcid: string; scid?: string; size: number };

    function readVarint(r: net.Reader): number {
      const first = r.u8();
      let v = first & 0x3f;
      for (let i = 1; i < 1 << (first >> 6); i++) v = v * 256 + r.u8();
      return v;
    }

    // UDP datagram ichidagi (birlashtirilgan) QUIC paketlarni ajratadi. Faqat sarlavhalarni o'qiydi.
    // shortDcidLen: qisqa sarlavhada DCID uzunligi yozilmaydi, uni endpoint o'zi biladi.
    function splitDatagram(d: Uint8Array, shortDcidLen: number): Pkt[] {
      // TODO: har paket uchun birinchi baytdan form bitini aniqlang, long header'da version, DCID, SCID,
      // (Initial'da token) va Length'ni o'qib paket o'lchamini hisoblang, keyingi paketga o'ting.
      return [];
    }

    const head = net.hex(`ce0000000108e34465e9c40e53170851b6c078decfd8e000403707aa4ed08f5591b6a0c1446f2d377c458b4654107ae50e999fe3662d9cffe3123fe540891ecb811ece86c0468abff42386676dedf18b93ed0000000108e34465e9c40e53170851b6c078decfd8e042bfa56fc050aff4`);
    console.log(splitDatagram(head, 8).map((p) => `${p.type}:${p.size}`));
  solution: |
    type Pkt = { form: "long" | "short"; type?: string; dcid: string; scid?: string; size: number };

    function readVarint(r: net.Reader): number {
      const first = r.u8();
      let v = first & 0x3f;
      for (let i = 1; i < 1 << (first >> 6); i++) v = v * 256 + r.u8();
      return v;
    }

    // UDP datagram ichidagi (birlashtirilgan) QUIC paketlarni ajratadi. Faqat sarlavhalarni o'qiydi.
    function splitDatagram(d: Uint8Array, shortDcidLen: number): Pkt[] {
      const out: Pkt[] = [];
      let pos = 0;
      while (pos < d.length) {
        const r = new net.Reader(d, pos);
        const b0 = r.u8();
        if (!(b0 & 0x80)) {
          out.push({ form: "short", dcid: net.toHex(r.take(shortDcidLen), ""), size: d.length - pos });
          break; // qisqa sarlavhali paket datagramning oxirigacha davom etadi
        }
        r.u32(); // version
        const dcid = net.toHex(r.take(r.u8()), "");
        const scid = net.toHex(r.take(r.u8()), "");
        const type = ["Initial", "0-RTT", "Handshake", "Retry"][(b0 >> 4) & 3];
        if (type === "Retry") {
          out.push({ form: "long", type, dcid, scid, size: d.length - pos });
          break; // Retry'da Length maydoni yo'q
        }
        if (type === "Initial") r.skip(readVarint(r)); // token
        const length = readVarint(r);
        const size = r.offset - pos + length;
        out.push({ form: "long", type, dcid, scid, size });
        pos += size;
      }
      return out;
    }

    const head = net.hex(`ce0000000108e34465e9c40e53170851b6c078decfd8e000403707aa4ed08f5591b6a0c1446f2d377c458b4654107ae50e999fe3662d9cffe3123fe540891ecb811ece86c0468abff42386676dedf18b93ed0000000108e34465e9c40e53170851b6c078decfd8e042bfa56fc050aff4`);
    console.log(splitDatagram(head, 8).map((p) => `${p.type}:${p.size}`));
  solutionNotes: |
    - Birinchi baytning yuqori biti paket turini ajratadi: `b0 & 0x80`. Long header'da tur `(b0 >> 4) & 3`. Bu bitlar header protection ostida emas (himoyalangan faqat past 4 bit), shuning uchun shifrni ochmasdan o'qiladi.
    - Paket o'lchami Length'dan keladi: `r.offset - pos` Length maydoni tugagan joygacha sarlavha, unga `length` qo'shiladi. Shundan keyin `pos += size` keyingi birlashtirilgan paketga o'tkazadi.
    - `Initial` paketda token uzunligi ham variable-length integer: uni o'tkazib yuborish uchun `r.skip(readVarint(r))`.
    - `Retry` va short header paketlari datagramni tugatadi, shuning uchun siklni `break` bilan to'xtatamiz. Short header'da DCID uzunligini paketning o'zi aytmaydi.
    - `readVarint` da `v * 256` ishlatilgan (siljitish emas): JavaScript'ning `<<` operatori 32 bitda ishlaydi. 8 baytli qiymatlar uchun `bigint` kerak bo'lardi, sarlavhada esa bunday uzunliklar uchramaydi.
  checklist:
    - "Long va short header birinchi baytning yuqori biti bo'yicha ajratiladi"
    - "Initial'da token uzunligi o'qilib, token o'tkazib yuboriladi"
    - "Paket o'lchami Length maydonidan hisoblanadi va pos shunga siljiydi"
    - "Retry va short header datagram oxirigacha ketadi"
    - "Connection ID uzunligi 0 va 20 bo'lgan holatlar ham to'g'ri"
---

## Muammo

GPS trekerlarni boshqaradigan mobil ilovangiz HTTP/2 bilan ishlaydi. Haydovchi uydan chiqib ketadi: telefon Wi-Fi'dan uyali tarmoqqa o'tadi. Ulanish uzilmaydi, lekin ilovadagi ochiq TCP ulanish o'ladi: u (manba IP, manba port, manzil IP, manzil port) to'rtligi bilan aniqlanadi, to'rtlikning bir qismi o'zgargan. Ilova yangi ulanish ochadi: TCP handshake bir RTT, TLS 1.3 handshake yana bir RTT, shundan keyingina birinchi so'rov ketadi. RTT 100 ms bo'lsa, so'rov yuborilguncha 200 ms, javobgacha 300 ms o'tadi, va bu hisob faqat tarmoq vaqti.

Ikkinchi muammo ko'rinmas. Yo'qolgan bitta TCP segment butun ulanishni to'xtatadi: HTTP/2 uchun u bitta bayt oqimi, shuning uchun tashlangan paket orqasidagi barcha stream'lar, hatto boshqa so'rovlarga tegishlilari ham, qayta yuborish kelguncha kutadi (79-darsda batafsil). TCP yadroda yashaydi, uni ilova yangilay olmaydi, o'rtadagi qurilmalar uning header'larini o'qiydi va ba'zan o'zgartiradi.

QUIC shu uch narsani birga hal qiladi: ulanishni IP manzildan ajratadi, kriptografiya va transportni bitta handshake'ga birlashtiradi, stream'larni transport darajasida mustaqil qiladi. Narxi: protokol UDP ustida, foydalanuvchi maydonida ishlaydi, deyarli hamma narsasi shifrlangan, shuning uchun uni tcpdump bilan o'qib bo'lmaydi. Bu darsda biz sarlavhalarni bayt-bayt o'qiymiz, kalitlarni qanday hosil bo'lishini ko'ramiz va real ushlangan handshake, yo'qolgan paket va manzil o'zgarishini tshark bilan ochamiz.

## Asosiy g'oya

QUIC (RFC 9000) ulanishga yo'naltirilgan, ishonchli, shifrlangan transport. Uning paketlari UDP datagramlar ichida yuradi. Bu tanlov chuqur: UDP o'rtadagi NAT'lar va firewall'lar o'tkazadigan, yadroni o'zgartirmasdan yangi transport qurish mumkin bo'lgan yagona qatlam. TCP'ning vazifalari QUIC ichida qayta qurilgan: ishonchli yetkazish (ACK va qayta yuborish), congestion control, oqim boshqaruvi. Ustiga uchta yangilik qo'shilgan.

### Stream'lar transport ichida

QUIC bir ulanishda ko'p stream'ni biladi: ikki tomonlama va bir tomonlama, tartibli bayt oqimlari. Har stream o'z offset'iga ega, shuning uchun yo'qolgan paket faqat o'sha paketdagi stream'larning ma'lumotini kechiktiradi, boshqa stream'lar o'qiladi. HTTP/3 har so'rovni alohida stream'ga qo'yadi (81-dars). TCP'dagi head-of-line blocking (48-dars) transport darajasida yo'qoladi.

### Connection ID

QUIC ulanishni manzil bilan emas, **connection ID** bilan taniydi. Har endpoint o'zi uchun ID tanlaydi va peer'dan kelgan paketlar shu ID bilan yo'llanadi. Shuning uchun server manzili yoki mijoz manzili o'zgarganda ulanish yashaydi (migration, quyida), va ID bo'yicha yo'llaydigan load balancer paketni to'g'ri backend'ga yuboradi (RFC 9000 5.1 shu holatni nazarda tutadi, 92-dars). Ulanish davomida endpoint yangi ID'larni `NEW_CONNECTION_ID` frame'i bilan beradi, eskilarini `RETIRE_CONNECTION_ID` bilan qaytarib oladi: shu bilan ikkita turli manzildagi paketlarni kuzatuvchi bog'lay olmaydi. ID uzunligi 0 dan 20 baytgacha (RFC 9000 5.1, 17.2).

### Handshake va TLS 1.3

QUIC TLS 1.3 handshake xabarlarini (ClientHello, ServerHello va boshqalar) alohida record'larda emas, o'z `CRYPTO` frame'larida tashiydi va kalitlarni shu handshake'dan oladi (86-dars). TCP+TLS 1.3 da ikki RTT kerak edi, QUIC'da transport parametrlari va kriptografiya birga kelishadi: mijoz birinchi so'rovini serverning birinchi javobidan keyin yuboradi (1 RTT). ALPN majburiy: ilova protokoli (HTTP/3 uchun `h3`) kelishilmasa, ulanish yopiladi (RFC 9001 8.1). Oldin gaplashgan server bilan 0-RTT: mijoz birinchi parvozdayoq ilova ma'lumotini yuboradi, lekin bu ma'lumot replay hujumiga ochiq va faqat idempotent so'rovlarga mos (RFC 9001 9.2).

```mermaid
sequenceDiagram
    participant C as Mijoz
    participant S as Server
    C->>S: Initial: CRYPTO (ClientHello), 1200 bayt gacha to'ldirilgan
    S->>C: Initial: ACK, CRYPTO (ServerHello)
    S->>C: Handshake: CRYPTO (sertifikat, Finished)
    C->>S: Initial: ACK
    C->>S: Handshake: ACK, CRYPTO (Finished)
    S->>C: 1-RTT: HANDSHAKE_DONE, NEW_CONNECTION_ID
    C->>S: 1-RTT: STREAM (HTTP/3 so'rov)
    S->>C: 1-RTT: STREAM (javob)
```

Diagramma darsda ushlangan handshake tartibiga mos (quyida tshark chiqishi bilan), faqat paketlar birlashtirilgani va ACK'lar soddalashtirilgan.

## Chuqurroq: sarlavhalar, kalitlar, yo'qolishni tiklash

### Variable-length integer

QUIC maydon uzunliklarini va ko'p raqamlarni (stream ID, Length, Token Length) **variable-length integer** (varint) bilan yozadi: birinchi baytning yuqori ikki biti butun maydonning uzunligini beradi, qolgan bitlar qiymat (RFC 9000, 16-bo'lim). Baytlar network order'da (big-endian).

| Prefiks | Uzunlik | Foydali bit | Eng katta qiymat |
|---|---|---|---|
| `00` | 1 bayt | 6 | 63 |
| `01` | 2 bayt | 14 | 16383 |
| `10` | 4 bayt | 30 | 1073741823 |
| `11` | 8 bayt | 62 | 4611686018427387903 |

Qiymat eng qisqa shaklda yozilishi shart emas (`25` ham, `40 25` ham 37), lekin amalda qisqasi ishlatiladi.

### Long va short header

Handshake paytida paketlar **long header** bilan keladi: unda version, ikkala connection ID va uzunlik bor. Handshake tugagach **short header** ishlatiladi: faqat birinchi bayt, DCID va himoyalangan qism. Short header'da DCID uzunligi yozilmaydi: uni qabul qiluvchi o'zi tanlagan ID uzunligidan biladi.

| Maydon | Long header | Short header (1-RTT) |
|---|---|---|
| Birinchi bayt | `1` (form), `1` (fixed), 2 bit tur, 2 bit reserved, 2 bit packet number uzunligi | `0` (form), `1` (fixed), spin bit, 2 bit reserved, key phase, 2 bit packet number uzunligi |
| Version | 4 bayt (`00000001` = QUIC v1) | yo'q |
| DCID | uzunligi 1 bayt, 0-20 bayt | uzunligi yozilmaydi |
| SCID | uzunligi 1 bayt, 0-20 bayt | yo'q |
| Tur | 0 Initial, 1 0-RTT, 2 Handshake, 3 Retry | yo'q (yagona 1-RTT) |
| Token | faqat Initial: varint uzunlik va token | yo'q |
| Length | Initial, 0-RTT, Handshake: varint | yo'q: paket datagram oxirigacha |

Long header'dagi Length maydoni UDP datagram ichida bir nechta paketni **birlashtirishga** (coalescing) imkon beradi: qabul qiluvchi Length bo'yicha bir paket tugagan joyni biladi. Short header paketida Length yo'q, shuning uchun u datagramdagi oxirgi paket bo'lishi shart. Retry paketida ham Length yo'q.

### Initial kalitlari va header protection

Handshake boshlanmasdan oldin hech qanday umumiy sir yo'q, lekin Initial paketlarni ham himoya qilish kerak. Initial kalitlari **ochiq ma'lumotdan** hosil qilinadi: mijoz birinchi DCID'ni tanlaydi, undan va standartda yozilgan qat'iy salt'dan HKDF-Extract bilan "initial secret" olinadi, undan mijoz va server uchun alohida kalitlar chiqariladi (RFC 9001 5.2). Natijada Initial'ni paketni ko'rgan har kim ochishi mumkin: bu maxfiylik emas, faqat tasodifiy buzilishdan va oddiy aralashuvdan himoya. Maxfiylik Handshake va 1-RTT kalitlaridan boshlanadi.

Qo'shimcha qatlam - **header protection** (5.4): paketning payload'i shifrlangandan keyin, paketdan namuna olinadi (packet number maydonidan 4 bayt keyin boshlanadigan 16 bayt), undan maska hosil qilinadi va birinchi baytning past bitlari hamda packet number XOR qilinadi. Long header'da birinchi baytning past 4 biti, short header'da past 5 biti yashiriladi: reserved bitlar, packet number uzunligi (va short header'da key phase). Shu sababli kuzatuvchi packet number'ni ham, uning uzunligini ham ko'rmaydi. Tur bitlari va connection ID ochiq qoladi, ular yo'llash uchun kerak.

### Datagram qoidalari

Mijoz Initial paket joylashgan datagramni kamida 1200 baytgacha to'ldiradi (8.1: PADDING frame'lari qo'shiladi), shuningdek server ham ack-eliciting Initial yuborganda (14.1). Maqsad ikkita: yo'l 1200 baytli UDP datagramni o'tkazishini birinchi paketdayoq tekshirish va anti-amplification'ni mumkin qilish. **Anti-amplification chegarasi** (8.1): server mijoz manzilini tasdiqlamaguncha qabul qilgan baytlarning 3 baravaridan ko'p yubormaydi. Server mijoz manzilini tasdiqlangan deb hisoblaydi, masalan, mijozning Handshake paketini muvaffaqiyatli qayta ishlagach (8.1), yoki mijoz Retry paketidagi tokenni qaytarsa (8.1.2).

### Packet number space va yo'qolishni aniqlash

Paketlar uchta **packet number space**'ga bo'linadi: Initial, Handshake va ilova ma'lumoti (0-RTT va 1-RTT). Har space'ning o'z raqamlari va o'z ACK'lari bor, kalitlar ham alohida. Packet number faqat o'sadi va hech qachon takrorlanmaydi: yo'qolgan ma'lumot yangi paketda, yangi raqam bilan qayta yuboriladi. Shuning uchun ACK qaysi yuborilganini aniq aytadi va TCP'dagi retransmission ambiguity (44-dars, Karn qoidasi) yo'q.

RFC 9002 yo'qolishni ikki yo'l bilan aniqlaydi (6.1). Birinchisi: tasdiqlangan eng katta raqamdan 3 yoki undan ko'proq orqada qolgan paket yo'qolgan (`kPacketThreshold = 3`). Ikkinchisi: kamroq orqada qolgan, lekin `9/8 * max(srtt, oxirgi RTT)` dan uzoq vaqt kutilgan paket ham yo'qolgan (`kTimeThreshold`). Agar ACK umuman kelmasa, **PTO** (probe timeout) ishga tushadi: `srtt + max(4 * rttvar, 1 ms) + max_ack_delay`. `max_ack_delay` default 25 ms (18.2), Initial va Handshake space'larida 0 deb olinadi. PTO tugaganda endpoint probe paket yuboradi (odatda PING yoki eski frame'lar) va keyingi muddatni ikki baravar oshiradi. RTT namunalari hali yo'q bo'lsa, `kInitialRtt = 333 ms` ishlatiladi, shundan boshlang'ich PTO 999 ms (5.3, 6.2).

RTT hisobi (5.3) TCP'nikiga o'xshash: birinchi namunada `srtt = latest`, `rttvar = latest / 2`; keyingilarida `srtt = 7/8 * srtt + 1/8 * adjusted`, `rttvar = 3/4 * rttvar + 1/4 * |srtt - adjusted|`. Farqi: `adjusted` peer ACK'ni qancha kechiktirganini (ack delay) hisobga oladi, TCP'da esa bu kechikish namunaga kirib qoladi (46-dars, delayed ACK).

### Congestion control

RFC 9002 NewReno'ga o'xshash boshqaruvchini tasvirlaydi, lekin ilova uni almashtirishi mumkin: amalda CUBIC va BBR ham ishlatiladi (50-52-darslar). Boshlang'ich window `10 * max_datagram_size`, lekin `max(14720, 2 * max_datagram_size)` bilan cheklangan; minimal window `2 * max_datagram_size` (7.2). Persistent congestion (uzoq muddat davomida yuborilgan hamma paket yo'qolgani, muddat `(srtt + max(4 * rttvar, 1 ms) + max_ack_delay) * 3`) window'ni minimumga tushiradi (7.6). Congestion control foydalanuvchi maydonida bo'lgani uchun uni server qayta kompilyatsiya bilan o'zgartiradi, yadro yangilanishi kerak emas.

### Migration, path validation, stateless reset

Mijoz yangi manzildan paket yuborsa, server uni ID bo'yicha ulanishga bog'laydi va yangi yo'lni **path validation** bilan tekshiradi (8.2): `PATH_CHALLENGE` (tasodifiy 8 bayt) yuboradi, mijoz ularni `PATH_RESPONSE` da qaytaradi. Tekshiruv tugaguncha 3 baravar chegarasi amal qiladi. Ikkala frame ham 1200 baytga to'ldirilgan datagramda yuboriladi, agar chegara ruxsat bersa. Faqat mijoz ixtiyoriy ravishda migration boshlaydi (handshake tasdiqlangandan keyin), server esa faqat tahlil qiladi. NAT rebinding ham xuddi shunday ko'rinadi: mijoz bilmaydi, NAT portni o'zgartirgan (23- va 47-darslar), server esa yangi manbadan paketni ko'radi. Kuzatuvchi ikki yo'ldagi trafikni bog'lamasligi uchun mijoz ongli migration'da yangi connection ID ishlatadi: bitta ID'ni bir necha manzildan yuborish taqiqlangan (9.5). NAT rebinding esa mijozning ixtiyorisiz sodir bo'ladi, shuning uchun ID o'zgarmaydi (quyidagi ushlashda shunday).

Server qayta ishga tushib holatni yo'qotsa, mijozning paketlariga javob berolmaydi. U **stateless reset** yuboradi: tasodifiy ko'rinadigan datagram, oxirgi 16 bayti ulanish uchun oldindan berilgan reset token (kamida 21 bayt, 10.3). Va nihoyat **idle timeout**: ikki endpoint e'lon qilgan qiymatlarning kichigi, lekin PTO'ning 3 baravaridan kam emas (10.1). NAT jadvallari UDP yozuvlarini TCP'ga qaraganda tezroq o'chiradi (37- va 47-darslar), shuning uchun keepalive uchun PING yuborish kerak bo'lishi mumkin.

## Misol: ushlangan handshake va sarlavhalar

Hamma real ushlashlar shu mashinada loopback'da olindi: server va mijoz aioquic (Python) kutubxonasida, HTTP/3 so'rov (`GET /`), tcpdump bilan yozilgan datagramlar, `SSLKEYLOGFILE` uslubidagi kalit fayli bilan tshark'da ochilgan. aioquic bitta amalga oshirish: uning vaqtlari va qarorlari RFC'ning umumiy qoidalariga mos, lekin har bir konstanta bilan bir xil emas.

### Handshake paketlari

```bash
tshark -r l80.pcap -o tls.keylog_file:keys-l80.log -d udp.port==4433,quic \
  -T fields -e frame.number -e frame.time_relative -e udp.srcport -e udp.length -e _ws.col.info |
  sed -E 's/Protected Payload \(KP0\)/1-RTT/; s/, (DCID|SCID)=[0-9a-f]+//g; s/(NCI, )+NCI/NCI x7/' |
  awk -F'\t' '{printf "%2d %6.4f %5s %5d  %s\n",$1,$2,$3,$4-8,$5}'
```

```text
 1 0.0000 36883  1200  Initial, PKN: 0, CRYPTO
 2 0.0000 36883  1200  Initial, PKN: 1, CRYPTO
 3 0.0063  4433    50  Initial, PKN: 0, ACK
 4 0.0090  4433  1200  Initial, PKN: 1, ACK, CRYPTO
 5 0.0091  4433  1200  Handshake, PKN: 3, CRYPTO
 6 0.0096 36883  1200  Initial, PKN: 2, ACK
 7 0.0136 36883  1200  Handshake, PKN: 4, ACK, CRYPTO
 8 0.0137  4433  1200  Handshake, PKN: 6, CRYPTO
 9 0.0140 36883    50  Handshake, PKN: 6, ACK
10 0.0145  4433   224  1-RTT, PKN: 7, DONE, NCI x7
11 0.0160  4433    33  1-RTT, PKN: 8, ACK
12 0.0163 36883    32  1-RTT, PKN: 7, ACK
13 0.2155 36883    58  1-RTT, PKN: 8, STREAM(0), HEADERS: GET /
14 0.2192  4433    60  1-RTT, PKN: 9, STREAM(0), HEADERS: 200 OK, DATA
15 0.2206  4433    33  1-RTT, PKN: 10, ACK
16 0.2209 36883    32  1-RTT, PKN: 9, ACK
17 0.5206 36883    30  1-RTT, PKN: 10, CC
```

Ustunlar: tartib raqami, vaqt (soniya), manba porti (36883 mijoz, 4433 server), UDP payload baytlari, tshark ochgan paketlar. Mijoz ClientHello'si ikki datagramga sig'adi (1 va 2): u post-kvant guruhli key share (X25519MLKEM768) olib yuradi, shuning uchun bitta 1200 baytlik paketga sig'maydi. Server 3-4-5-datagramlarda Initial va Handshake'ni yuboradi, mijoz 6-7 da javob beradi (Handshake `Finished` bilan), 10-datagramda server `HANDSHAKE_DONE` va 7 ta `NEW_CONNECTION_ID` yuboradi. Mijozning birinchi 1-RTT so'rovi 13-datagramda: `GET /` (bu yerda mijoz so'rovdan oldin 0.2 soniya kutdi, shuning uchun vaqt bo'shlig'i). 14-da javob, 17-da `CC` (CONNECTION_CLOSE). 1200 baytlik datagramlar mijozdan (1, 2, 6, 7) va serverdan (4, 5, 8) keladi. Hatto 6-datagram ichidagi Initial ACK atigi 49 baytli, qolgan baytlari nol bilan to'ldirilgan: Initial paket joylashgan datagram 1200 baytdan kichik bo'lmasligi kerak.

Server datagramlari ham birlashtirilgan. 5-datagram ichida nechta paket borligini tshark o'zi ko'rsatadi:

```bash
tshark -r l80.pcap -o tls.keylog_file:keys-l80.log -d udp.port==4433,quic \
  -Y 'frame.number==5' -T fields -e quic.long.packet_type -e quic.packet_length
```

```text
0,2	81,728
```

Tur 0 (Initial) 81 bayt, tur 2 (Handshake) 728 bayt. Ikkalasining yig'indisi 809, datagram esa 1200 bayt. Qolgan 391 baytni tshark paket sifatida ko'rsatmaydi (uni "random padding" deb belgilaydi, chunki ocholmaydi), lekin birinchi baytlari `5b e34465e9c40e5317`: yuqori bit `0` (short header), fixed bit `1`, undan keyin mijoz tanlagan ID. Demak bu serverning birinchi 1-RTT paketi: unda Length yo'q, shuning uchun u datagramdagi oxirgi paket. Serverdan mijozga ketayotgan har paketning DCID'i qabul qiluvchi (mijoz) tanlagan ID. Bu 1-RTT paketni TLS kalit fayli bilan qo'lda ochib, ichidagi HTTP/3 boshqaruv stream'larini 81-darsda ko'ramiz.

### Variable-length integer'ni o'qish

RFC 9000 16-bo'limdagi misollar (`c2197c5eff14e88c`, `9d7f3e7d`, `7bbd`, `25`) va eng qisqa kodlash:

```net run
function readVarint(r: net.Reader): bigint {
  const first = r.u8();
  const len = 1 << (first >> 6); // 2 yuqori bit: uzunlikning ikki asosli logarifmi
  let v = BigInt(first & 0x3f);
  for (let i = 1; i < len; i++) v = v * BigInt(256) + BigInt(r.u8());
  return v;
}
function writeVarint(v: number): Uint8Array {
  const w = new net.Writer();
  if (v < 64) w.u8(v);
  else if (v < 16384) w.u16(0x4000 | v);
  else if (v < 1073741824) w.u32(0x80000000 + v);
  else throw new Error("bu misolda 30 bitdan katta qiymat yo'q");
  return w.toBytes();
}
const samples = ["c2197c5eff14e88c", "9d7f3e7d", "7bbd", "25", "4025"];
net.table(samples.map((s) => {
  const b = net.hex(s);
  const v = readVarint(new net.Reader(b));
  return { bayt: net.toHex(b), uzunlik: b.length, qiymat: v.toString(), eng_qisqa_kodlash: Number(v) < 1e9 ? net.toHex(writeVarint(Number(v))) : "(30 bitdan katta)" };
}));
net.table([0, 63, 64, 1500, 16383, 16384, 1073741823].map((n) => ({ qiymat: n, kodlash: net.toHex(writeVarint(n)) })));
```

```text
 bayt                    | uzunlik | qiymat             | eng_qisqa_kodlash
-------------------------+---------+--------------------+-------------------
 c2 19 7c 5e ff 14 e8 8c | 8       | 151288809941952652 | (30 bitdan katta)
 9d 7f 3e 7d             | 4       | 494878333          | 9d 7f 3e 7d
 7b bd                   | 2       | 15293              | 7b bd
 25                      | 1       | 37                 | 25
 40 25                   | 2       | 37                 | 25
 qiymat     | kodlash
------------+-------------
 0          | 00
 63         | 3f
 64         | 40 40
 1500       | 45 dc
 16383      | 7f ff
 16384      | 80 00 40 00
 1073741823 | bf ff ff ff
```

Birinchi baytdagi `c2` ning yuqori ikki biti `11`: uzunlik 8 bayt, qiymat 151288809941952652. `9d` da `10`: 4 bayt, 494878333. `7b bd`: `01` va 15293. `25` va `40 25` ikkalasi 37: uzunlik prefiksi qiymatning o'zini emas, shu yozuvning uzunligini beradi. Ikkinchi jadvalda chegaralar: 63 bir bayt, 64 allaqachon ikki bayt (`40 40`), 1500 `45 dc`, 16384 to'rt bayt. Mijozning Initial paketidagi Length `44 96` ham shu qoidaga mos: `01` prefiksi 2 bayt, qiymat 0x0496 = 1174.

### Long va short header'ni ochish

Ushlangan datagramlardan uchtasi: mijozning birinchi Initial'i (frame 1), serverning ACK'li Initial'i (frame 3) va 1-RTT paketi (frame 14). Har birining faqat ochiq maydonlari o'qiladi, hech narsa shifrdan ochilmaydi.

```net run
function readVarint(r: net.Reader): number {
  const first = r.u8();
  let v = first & 0x3f;
  for (let i = 1; i < 1 << (first >> 6); i++) v = v * 256 + r.u8();
  return v;
}
const datagrams: Record<string, string> = {
  "1: mijoz Initial": "cc00000001088f9f95eac9129ff708e34465e9c40e531700449652e244f5247215cbafadbd82f818419698c42dadb016ea1b1bd7e5a96aa8db19",
  "3: server Initial": "c90000000108e34465e9c40e53170851b6c078decfd8e00040181745b6a45a91",
  "14: server 1-RTT": "43e34465e9c40e5317ae26659064974a98f7d2d9c45605a9b44c4a9bae572d8d2865557c98800e4b1ea516cd4618ba79cffd03db3c9eb484168cda3b",
};
for (const [nom, h] of Object.entries(datagrams)) {
  const r = new net.Reader(net.hex(h));
  const b0 = r.u8();
  if (b0 & 0x80) {
    const type = ["Initial", "0-RTT", "Handshake", "Retry"][(b0 >> 4) & 3];
    const version = r.u32();
    const dcid = net.toHex(r.take(r.u8()), "");
    const scid = net.toHex(r.take(r.u8()), "");
    const tokenLen = type === "Initial" ? readVarint(r) : -1;
    const length = readVarint(r);
    console.log(`${nom}: long header, ${type}, byte0=0x${b0.toString(16)}, version=${version}, dcid=${dcid}, scid=${scid}, token=${tokenLen}, length=${length}`);
  } else {
    const dcid = net.toHex(r.take(8), "");
    console.log(`${nom}: short header, byte0=0x${b0.toString(16)}, fixed=${(b0 >> 6) & 1}, spin=${(b0 >> 5) & 1}, dcid(8 bayt)=${dcid}, qolgan=${r.remaining} bayt`);
  }
}
```

```text
1: mijoz Initial: long header, Initial, byte0=0xcc, version=1, dcid=8f9f95eac9129ff7, scid=e34465e9c40e5317, token=0, length=1174
3: server Initial: long header, Initial, byte0=0xc9, version=1, dcid=e34465e9c40e5317, scid=51b6c078decfd8e0, token=0, length=24
14: server 1-RTT: short header, byte0=0x43, fixed=1, spin=0, dcid(8 bayt)=e34465e9c40e5317, qolgan=51 bayt
```

Mijozning Initial'i: `dcid` 8 baytlik tasodifiy qiymat (`8f9f95ea...`) - uni mijoz o'zi tanladi va server hali o'z ID'sini aytmadi; `scid` mijozning o'zi uchun tanlagani. Token uzunligi 0 (Retry bo'lmadi), Length 1174. Serverning javobida ID'lar o'rin almashgan: DCID endi mijozning `e34465e9c40e5317` ID'si, SCID serverning o'zi tanlagani `51b6c078decfd8e0`. Short header'da (14-datagram) uzunlik maydoni yo'q: `r.take(8)` ni biz yozdik, chunki mijoz bergan ID shu uzunlikda ekanini bilamiz. Birinchi baytlar `cc` va `c9` ning past 4 biti himoyalangan, shuning uchun u yerdan packet number uzunligini o'qish mumkin emas. Quyida uni qanday ochish ko'rsatilgan.

### Initial kalitlari: DCID'dan hp kalitgacha

Mijozning birinchi paketidan DCID'ni olib, RFC 9001 5.2 bo'yicha kalitlarni hosil qilamiz va birinchi baytdagi himoyani yechamiz. Skript `hp.py` (Python, `cryptography` kutubxonasi): HKDF-Extract (salt `38762cf7f55934b34d179ae6a4c80cadccbb7f0a`), "client in", "quic hp", AES-ECB bilan maska va birinchi bayt.

```bash
P=$(tshark -r l80.pcap -d udp.port==4433,quic -Y 'frame.number==1' -T fields -e udp.payload | tr -d ':')
python3 hp.py "$P"
```

```text
DCID       8f9f95eac9129ff7
client_initial_secret 377b7bb19ec31536aec99f436634997fa276405e1a3ea69ed8563350cc14b2dc
hp key     5b1c0852ffe4f69727c1f0799713b939
wire first byte  cc
mask[0]          dd
clear first byte c1 -> packet number length 2 bytes
```

Maska birinchi baytiga `mask[0] & 0x0f = 0x0d` bilan qo'llanadi: `0xcc XOR 0x0d = 0xc1`. Past ikki bit `01`: packet number 2 bayt. Yuqori bitlar (`1100`, ya'ni long header, fixed bit, tur Initial) ochiq edi. Kalitni bu yerda hisoblash qiyin emas, chunki kirish ma'lumoti paketning o'zida: shuning uchun Initial maxfiylik bermaydi.

### PTO va yo'qolishni aniqlash

RTT hisobi va PTO formulalarini RFC 9002 bo'yicha laboratoriyada hisoblaymiz, so'ngra yo'qolgan paketlarni belgilaymiz.

```net run
// RFC 9002 5.3 (RTT hisobi) va 6.2.1 (PTO)
const kInitialRtt = 333, kGranularity = 1, maxAckDelay = 25; // ms
class Rtt {
  srtt = kInitialRtt; rttvar = kInitialRtt / 2; minRtt = Infinity; first = true;
  sample(latest: number, ackDelay: number) {
    this.minRtt = Math.min(this.minRtt, latest);
    if (this.first) { this.srtt = latest; this.rttvar = latest / 2; this.first = false; return; }
    ackDelay = Math.min(ackDelay, maxAckDelay);
    const adjusted = latest >= this.minRtt + ackDelay ? latest - ackDelay : latest;
    this.srtt = (7 / 8) * this.srtt + (1 / 8) * adjusted;
    this.rttvar = (3 / 4) * this.rttvar + (1 / 4) * Math.abs(this.srtt - adjusted);
  }
  pto(ackDelayMax: number) { return this.srtt + Math.max(4 * this.rttvar, kGranularity) + ackDelayMax; }
}
const rows: object[] = [];
const e = new Rtt();
rows.push({ holat: "namuna yo'q (Initial)", srtt: e.srtt.toFixed(1), rttvar: e.rttvar.toFixed(1), pto_ms: e.pto(0).toFixed(1) });
for (const [rtt, delay] of [[20, 0], [22, 2], [21, 1], [60, 0], [20, 0]]) {
  e.sample(rtt, delay);
  rows.push({ holat: `namuna ${rtt} ms (ack delay ${delay})`, srtt: e.srtt.toFixed(1), rttvar: e.rttvar.toFixed(1), pto_ms: e.pto(maxAckDelay).toFixed(1) });
}
net.table(rows);
const base = e.pto(maxAckDelay);
net.table([0, 1, 2, 3, 4].map((n) => ({ ketma_ket_PTO: n, kutish_ms: (base * 2 ** n).toFixed(1) })));

// Paket va vaqt chegarasi bilan yo'qolgan deb belgilash (RFC 9002 6.1)
const kPacketThreshold = 3, kTimeThreshold = 9 / 8;
function lostPackets(sentAt: number[], acked: Set<number>, now: number, srtt: number, latest: number) {
  const largest = Math.max(...acked);
  const lossDelay = Math.max(kTimeThreshold * Math.max(srtt, latest), kGranularity);
  return sentAt.map((t, pn) => ({ pn, t })).filter(({ pn, t }) => !acked.has(pn) && pn < largest &&
    (largest - pn >= kPacketThreshold || now - t >= lossDelay)).map((x) => x.pn);
}
const sent = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => i * 2); // har 2 ms da bitta paket
const acked = new Set([0, 1, 2, 3, 5, 6, 7, 9]);               // 4 va 8 tasdiqlanmadi
console.log("now=20 ms:", lostPackets(sent, acked, 20, 20, 20));

console.log("now=40 ms:", lostPackets(sent, acked, 40, 20, 20));
```

```text
 holat                      | srtt  | rttvar | pto_ms
----------------------------+-------+--------+--------
 namuna yo'q (Initial)      | 333.0 | 166.5  | 999.0
 namuna 20 ms (ack delay 0) | 20.0  | 10.0   | 85.0
 namuna 22 ms (ack delay 2) | 20.0  | 7.5    | 75.0
 namuna 21 ms (ack delay 1) | 20.0  | 5.6    | 67.5
 namuna 60 ms (ack delay 0) | 25.0  | 13.0   | 101.9
 namuna 20 ms (ack delay 0) | 24.4  | 10.8   | 92.7
 ketma_ket_PTO | kutish_ms
---------------+-----------
 0             | 92.7
 1             | 185.3
 2             | 370.6
 3             | 741.3
 4             | 1482.5
now=20 ms: [
  4
]
now=40 ms: [
  4,
  8
]
```

Birinchi jadval: hech qanday namuna bo'lmaganda `kInitialRtt = 333` dan PTO = 333 + 4 * 166.5 = 999 ms. Birinchi namunadan keyin `srtt = 20`, `rttvar = 10`, PTO 85 ms. Barqaror RTT'da `rttvar` kamayadi va PTO 67.5 ms gacha tushadi. 60 ms'lik bitta sekin namuna `srtt` ni 25 ga, `rttvar` ni 13 ga, PTO'ni 101.9 ms'ga ko'taradi: PTO tebranishga sezgir. Ikkinchi jadval: har ketma-ket PTO muddatni ikki baravar qiladi (92.7, 185.3, ... 1482.5 ms): shu bilan QUIC tarmoq tiklanishini kutadi va uni yuk bilan bosmaydi. Pastdagi hisobda 4-paket tasdiqlangan eng katta raqam 9 dan 5 ta orqada, shuning uchun 20 ms da (hali hech qanday vaqt chegarasi o'tmagan) packet threshold bilan yo'qolgan. 8-paket faqat 1 ta orqada; `lossDelay = 9/8 * 20 = 22.5 ms`, u 16 ms da yuborilgan, 20 ms da 4 ms o'tgan, 40 ms da esa 24 ms, shundagina belgilanadi.

### Real yo'qotilgan paket

`tc netem` bu kernelda yo'q, shuning uchun yo'qolishni kichik UDP proxy bilan yasadik: u serverdan mijozga ketayotgan birinchi 50-75 baytli short header datagramni (javob paketi) tashlaydi. tcpdump serverning yuborganini ko'radi, mijoz esa olmaydi. Server tomonidagi paketlar:

```bash
tshark -r loss4.pcap -o tls.keylog_file:keys-loss.log -d udp.port==4433,quic \
  -Y 'udp.srcport==4433 && frame.time_relative>0.012' \
  -T fields -e frame.time_relative -e udp.length -e _ws.col.info |
  sed -E 's/Protected Payload \(KP0\)/1-RTT/; s/, DCID=[0-9a-f]+//; s/(NCI, )+NCI/NCI x7/' |
  awk -F'\t' '{printf "%7.2f ms %4d  %s\n",$1*1000,$2-8,$3}'
```

```text
  14.74 ms  224  1-RTT, PKN: 5, DONE, NCI x7
  14.88 ms   33  1-RTT, PKN: 6, ACK
  16.04 ms   60  1-RTT, PKN: 7, STREAM(0), HEADERS: 200 OK, DATA
  16.78 ms   32  1-RTT, PKN: 8, ACK
  54.53 ms   61  1-RTT, PKN: 9, PING, STREAM(0), HEADERS: 200 OK, DATA
```

7-paket javobni olib yurgan (`STREAM(0)`, `HEADERS: 200 OK, DATA`) va tashlandi. Server 16.04 ms da yubordi va 54.53 ms da, ya'ni 38.5 ms o'tgach, 9-paketni yubordi: unda `PING` (probe) va aynan o'sha `STREAM` frame'lari. Raqam yangi (9), eskisi (7) takrorlanmadi. Ma'lumot stream offset'i bilan joylashadi, shuning uchun mijoz uni 7-paketdagidek qabul qiladi. Bu loopback RTT'da aioquic'ning o'z taymeri: qiymatni RFC'ning umumiy PTO formulasi bilan solishtirmang, konstantalar amalga oshirishga bog'liq.

### Real NAT rebinding

Manzil o'zgarishini ham proxy bilan yasadik: mijoz va server orasidagi proxy 1.5 soniyadan keyin serverga qaragan manba portini 59486 dan 50551 ga almashtiradi. Mijoz hech narsani bilmaydi (NAT rebinding). Server tomoni:

```bash
tshark -r mig2.pcap -o tls.keylog_file:keys-mig.log -d udp.port==4433,quic \
  -Y 'udp.port==4433 && frame.time_relative>1.5 && !(quic.long.packet_type)' \
  -T fields -e frame.time_relative -e udp.srcport -e udp.dstport -e udp.length -e _ws.col.info |
  sed -E 's/Protected Payload \(KP0\), //; s/DCID=[0-9a-f]+, //' |
  awk -F'\t' '{printf "%.4f  %5s > %-5s %5d  %s\n",$1,$2,$3,$4-8,$5}'
```

```text
2.0187  50551 > 4433     52  PKN: 9, STREAM(4), HEADERS: GET /2
2.0197   4433 > 50551   156  PKN: 11, PC, STREAM(4), HEADERS: 200 OK, DATA, PADDING
2.0208  50551 > 4433   1200  PKN: 10, PR, PADDING
2.0213   4433 > 50551    32  PKN: 12, ACK
2.0220  50551 > 4433    32  PKN: 11, ACK
2.3230  50551 > 4433    30  PKN: 12, CC
```

Ikkinchi so'rov (`GET /2`) yangi manba portidan (50551) keldi, DCID esa o'zgarmadi: server uni o'sha ulanishga bog'ladi va javobga `PC` (PATH_CHALLENGE) qo'shdi. Javob datagrami 156 bayt: 52 baytli so'rovning aynan 3 baravari. Qoida bo'yicha PATH_CHALLENGE datagrami 1200 baytgacha kengaytiriladi, agar chegara ruxsat bersa (8.2.1); bu yerda yangi manzildan faqat 52 bayt kelgan, chegara 156, va paket aynan shu chegaragacha to'ldirilgan (`PADDING`). Mijoz `PR` (PATH_RESPONSE) ni 1200 baytli datagramda qaytardi (8.2.2). Shundan keyin yangi yo'l tasdiqlandi va oddiy trafik davom etdi. Ilova uchun bu hech narsa o'zgarmadi: HTTP/3 so'rov muvaffaqiyatli bajarildi. TCP'da xuddi shu holat uzilgan ulanish bilan tugardi.

### Mashq: birlashtirilgan paketlarni ajratish

`splitDatagram` ni yozing. Misol: 5-datagramning boshi (112 bayt) ichida Initial va Handshake sarlavhalari bor. Funksiya har bir paketning turi, ID'lari va o'lchamini qaytaradi.

```net run
type Pkt = { form: "long" | "short"; type?: string; dcid: string; scid?: string; size: number };

function readVarint(r: net.Reader): number {
  const first = r.u8();
  let v = first & 0x3f;
  for (let i = 1; i < 1 << (first >> 6); i++) v = v * 256 + r.u8();
  return v;
}

// UDP datagram ichidagi (birlashtirilgan) QUIC paketlarni ajratadi. Faqat sarlavhalarni o'qiydi.
// shortDcidLen: qisqa sarlavhada DCID uzunligi yozilmaydi, uni endpoint o'zi biladi.
function splitDatagram(d: Uint8Array, shortDcidLen: number): Pkt[] {
  // TODO: har paket uchun birinchi baytdan form bitini aniqlang, long header'da version, DCID, SCID,
  // (Initial'da token) va Length'ni o'qib paket o'lchamini hisoblang, keyingi paketga o'ting.
  return [];
}

const head = net.hex(`ce0000000108e34465e9c40e53170851b6c078decfd8e000403707aa4ed08f5591b6a0c1446f2d377c458b4654107ae50e999fe3662d9cffe3123fe540891ecb811ece86c0468abff42386676dedf18b93ed0000000108e34465e9c40e53170851b6c078decfd8e042bfa56fc050aff4`);
console.log(splitDatagram(head, 8).map((p) => `${p.type}:${p.size}`));
```

```net test
function longPkt(type: number, dcid: string, scid: string, payload: number, token = 0) {
  const w = new net.Writer().u8(0xc0 | (type << 4)).u32(1);
  w.u8(dcid.length / 2).bytes(net.hex(dcid)).u8(scid.length / 2).bytes(net.hex(scid));
  if (type === 0) w.u8(token).zeros(token);
  const len = payload + 2;
  if (len < 64) w.u8(len); else w.u16(0x4000 | len);
  return w.zeros(len).toBytes();
}
function shortPkt(dcid: string, payload: number) {
  return new net.Writer().u8(0x43).bytes(net.hex(dcid)).zeros(payload).toBytes();
}
check("haqiqiy datagram: Initial va Handshake ajratiladi", () => {
  const p = splitDatagram(head, 8);
  return p.length === 2 && p[0].type === "Initial" && p[0].size === 81 && p[1].type === "Handshake";
});
check("token va Initial: size sarlavha + Length ga teng", () => {
  const d = longPkt(0, "0102030405060708", "aabb", 30, 5);
  const p = splitDatagram(d, 8);
  return p.length === 1 && p[0].size === d.length && p[0].scid === "aabb";
});
check("uchta birlashtirilgan paket: Initial, Handshake, 1-RTT", () => {
  const d = net.concat(longPkt(0, "0102030405060708", "aabb", 30), longPkt(2, "0102030405060708", "aabb", 20), shortPkt("11223344", 10));
  const p = splitDatagram(d, 4);
  return p.map((x) => x.form + (x.type ?? "")).join() === "longInitial,longHandshake,short" && p[2].dcid === "11223344";
});
check("2 baytli Length (payload 300) to'g'ri hisoblanadi", () => {
  const a = longPkt(2, "01", "02", 300), b = longPkt(2, "0a0b0c", "", 40);
  const p = splitDatagram(net.concat(a, b), 8);
  return p.length === 2 && p[0].size === a.length && p[1].dcid === "0a0b0c" && p[1].scid === "";
});
check("connection ID uzunligi 20 va 0 bo'lishi mumkin", () => {
  const long20 = "00112233445566778899aabbccddeeff00112233";
  const p = splitDatagram(net.concat(longPkt(2, long20, "", 10), shortPkt("", 12)), 0);
  return p.length === 2 && p[0].dcid === long20 && p[1].form === "short" && p[1].dcid === "";
});
check("Retry: Length yo'q, datagram oxirigacha", () => {
  const w = new net.Writer().u8(0xf0).u32(1).u8(4).bytes(net.hex("01020304")).u8(2).bytes(net.hex("0506")).zeros(40).toBytes();
  const p = splitDatagram(w, 8);
  return p.length === 1 && p[0].type === "Retry" && p[0].size === w.length;
});
```

Starter bo'sh ro'yxat qaytaradi, shuning uchun hamma testlar yiqiladi. Hal qilish tartibi: birinchi baytni o'qing, `0x80` bilan form'ni aniqlang; long header bo'lsa version, DCID va SCID, Initial'da token, so'ng Length'ni o'qib, `size` ni hisoblang va `pos` ni siljiting. Datagram boshining haqiqiy javobi `Initial:81, Handshake:728` bo'lishi kerak: tshark ham aynan shu o'lchamlarni ko'rsatgan (yuqorida).

## Qachon qo'llamaslik kerak

- **UDP yopiq tarmoqlarda.** Ba'zi korporativ firewall'lar va tarmoqlar UDP/443 ni o'tkazmaydi yoki yo'qotadi. HTTP/3 mijozlari TCP'ga qaytishi kerak (81-dars), shuning uchun server HTTP/2 yoki HTTP/1.1 ni ham saqlashi shart. Faqat QUIC'ga tayanadigan xizmat ba'zi foydalanuvchilarga umuman ochilmaydi.
- **Past RTT va barqaror ulanishli ichki servislar.** Ma'lumotlar markazidagi RTT 0.2 ms bo'lganda handshake va head-of-line blocking yutug'i sezilmaydi. QUIC esa foydalanuvchi maydonida ishlagani uchun CPU'ni ko'proq sarflaydi: har paket alohida shifrlanadi va TCP'dagi kabi yadro optimizatsiyalari (segmentation offload, kTLS) har doim ham mavjud emas. Servislararo trafikda sinab ko'rmasdan ko'chirmang.
- **"0-RTT har doim xavfsiz va tez" tasavvuri.** 0-RTT ma'lumoti replay hujumiga ochiq. Faqat idempotent so'rovlarga (GET) ruxsat bering, to'lov yoki yozuv amallarini 0-RTT'da qabul qilmang (RFC 9001 9.2).
- **tcpdump va oddiy diagnostikaga tayanish.** QUIC'da packet number, ACK'lar va ko'p frame'lar shifrlangan. Wireshark'da tushuntirish uchun kalit fayli kerak (`SSLKEYLOGFILE`). Ilova darajasidagi qlog yoki kutubxona logi ko'pincha yagona yo'l.
- **"Migration har qanday tarmoq o'zgarishini yashiradi" tasavvuri.** Ulanish ko'chishi uchun mijoz yangi yo'lni tekshirishi va server yangi connection ID'lari bo'lishi kerak; server tomoni migration `disable_active_migration` parametri bilan o'chirilishi mumkin va load balancer connection ID bo'yicha yo'llamasa, paketlar boshqa backend'ga tushadi va ulanish uziladi.

## Production'da

- QUIC statistikasini kutubxona beradi, yadro emas: RTT, yo'qotilgan paketlar, PTO soni va qayta yuborilgan baytlar (har kutubxonada nomi boshqa). Ilova metrikasiga shularni chiqaring va HTTP/2 bilan solishtiring: foyda yoki zarar o'lchovsiz ko'rinmaydi.
- Server oldidagi load balancer QUIC connection ID bo'yicha yo'llashni biladimi, tekshiring (92-dars). Aks holda mijoz manzili o'zgarganda paket boshqa backend'ga tushadi va ulanish uziladi (bu holatda server stateless reset yuboradi).
- UDP/443 ni firewall va security group'larda ochish kerak. Tarmoq yo'lidagi UDP buferlari kichik bo'lsa paketlar tashlanadi: Linux'da `net.core.rmem_max` va `net.core.wmem_max` chegaralarini ko'ring (55-dars), `nstat -az | grep -i udp` (`UdpRcvbufErrors`) bufer to'lib ketganini ko'rsatadi.
- NAT jadvalidagi UDP yozuvlari jim turgan oqim uchun o'chib ketishi mumkin (47-darsda batafsil): uzoq jim turadigan ulanishlarda idle timeout'ni va PING yuborish davrini NAT'ning o'z timeout'idan qisqa tanlang, aks holda NAT rebinding ko'payadi.
- Paketlarni ochish uchun TLS kalit log fayli kerak: tshark'da `-o tls.keylog_file:fayl`, nostandart portda QUIC ekanini `-d udp.port==4433,quic` bilan aytasiz (darsdagi buyruqlar shunday). Kalitni yozish ilova yoki kutubxona tarafida yoqiladi (aioquic'da `secrets_log_file`).

## Xulosa

- QUIC UDP ustidagi, TLS 1.3 ni ichiga olgan transport: handshake bir RTT, stream'lar mustaqil, yo'qolish faqat o'z stream'ini kechiktiradi.
- Ulanishni connection ID aniqlaydi, manzil emas: manzil o'zgarsa server path validation (PATH_CHALLENGE/PATH_RESPONSE) bilan yangi yo'lni tekshiradi va tasdiqlanguncha 3 baravar chegarasi ostida yuboradi.
- Long header handshake paytida, short header keyin. Maydon uzunliklari variable-length integer bilan, birinchi baytning past bitlari va packet number header protection ostida. Initial kalitlari ochiq ma'lumotdan hosil bo'ladi, maxfiylik keyingi kalitlardan boshlanadi.
- Mijoz Initial'ni 1200 baytgacha to'ldiradi; server manzil tasdiqlanmaguncha qabul qilganining 3 baravaridan ko'p yubormaydi; bir datagramga bir necha paket birlashtiriladi.
- Yo'qolgan ma'lumot yangi packet number bilan qayta yuboriladi. Yo'qolish packet threshold (3) yoki time threshold (9/8 RTT) bilan, ACK kelmasa PTO bilan aniqlanadi; PTO har ketma-ket muddatda ikki baravar oshadi.
- QUIC UDP yopiq tarmoqlarda ishlamaydi, shifrlangani uchun tcpdump yetmaydi va 0-RTT replay'ga ochiq: ulardan himoya (TCP'ga qaytish, kalit fayli, idempotent so'rovlar) kerak.
