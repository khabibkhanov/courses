---
n: 2
slug: qatlamlar
title: "Qatlamlar: OSI va TCP/IP modeli, inkapsulatsiya"
summary: "Tarmoq funksiyalari nega qatlamlarga bo'lingan va qatlam modeli debugging'da nimaga yaradaydi. OSI (7 qatlam) va TCP/IP (RFC 1122, 4 qatlam) modellari, ularning mos kelishi, L2/L3/L4/L7 atamalari. Inkapsulatsiya va decapsulation: HTTP xabari segment, packet va frame'ga qanday o'raladi, qabul qiluvchi keyingi header'ni EtherType, IP protocol va port maydonlari bo'yicha qanday topadi (demultiplexing). Router'dan o'tgan haqiqiy paket ikki interfeysda ushlanib solishtiriladi: MAC va TTL o'zgaradi, TCP va HTTP baytlari o'zgarmaydi. Xatoning qatlamini ENETUNREACH, ECONNREFUSED, timeout va 404 bo'yicha aniqlash."
duration: 45
sources:
  - id: kurose
    note: "1-bob: protokol qatlamlari va ularning xizmat modellari, inkapsulatsiya (message, segment, datagram, frame), qatlamlarning afzalligi va kamchiligi (fon sifatida)"
  - id: rfc1122
    note: "1.1.3 'Internet Protocol Suite': to'rt qatlam (application, transport, internet, link), ilova qatlami OSI'ning yuqori qatlamlarini birlashtirishi, host va OSI End-System mosligi"
  - id: stevens
    note: "1-bob: qatlamlar, inkapsulatsiya va demultiplexing (fon sifatida)"
quiz:
  - q: "Node.js klientingiz bir xil serverning ikki portiga ulanadi. 8081 portga darhol `ECONNREFUSED` keladi, 8080 portga ulanish esa 3 soniya jim turib timeout bilan tugaydi. Qaysi xulosa to'g'ri?"
    options:
      - "Ikkalasida ham server o'chiq: farq faqat klient qancha vaqt kutganida"
      - "8081 da host RST qaytardi, ya'ni yetib boryapti va tinglovchi yo'q; 8080 ga SYN javobsiz qolyapti"
      - "8081 da DNS nomni topa olmadi, 8080 da esa HTTP javobi kechikib qoldi"
      - "8080 da ilova sekin ishlayapti va accept qilmayapti, 8081 da esa klient bilan server orasidagi tarmoq uzilgan"
    answer: 1
    explain: "ECONNREFUSED ulanishni rad etuvchi RST kelganini bildiradi: demak paket manzilga yetib borgan va u yerdagi TCP stack javob bergan. Timeout esa javob umuman kelmaganini bildiradi: SYN yo'lda yo'qolgan, firewall uni jim tashlagan yoki server javobi qaytib kelmagan. Ikkala holatda server o'chiq deyish ikki xil xatoni aralashtiradi, DNS esa bu yerda ishtirok etmaydi (IP bilan ulanilgan), ilova sekin bo'lsa ulanish baribir o'rnatilgan bo'lardi."
  - q: "Paket client'dan server'ga bitta router orqali o'tdi. Router'dan oldin va keyin ushlangan nusxalarni solishtirsangiz, qaysi maydonlar farq qiladi?"
    options:
      - "Faqat TTL: router uni 1 ga kamaytiradi, header'larning qolgan baytlari o'zgarmay o'tadi"
      - "IP manzillar va portlar: oddiy router har hop'da manba manzili va portini o'zinikiga almashtiradi"
      - "Hech narsa: router paketni faqat o'qiydi va frame'ni keyingi link'ga aynan o'sha holda uzatadi"
      - "MAC manzillar, TTL va IPv4 header checksum; TCP segment va HTTP baytlari o'zgarmaydi"
    answer: 3
    explain: "Router har link uchun yangi Ethernet frame yasaydi (MAC manzillar shu link'ning ikki uchi), TTL'ni 1 ga kamaytiradi va header o'zgargani uchun IPv4 checksum'ni qayta hisoblaydi. IP manzil va portlar oddiy router'da o'zgarmaydi (ularni faqat NAT o'zgartiradi, 23-dars). Faqat TTL deyilsa checksum'ni unutgan bo'lasiz, 'hech narsa' esa MAC va TTL'ni inkor qiladi."
  - q: "Tarmoq kartasi 60 baytli Ethernet frame (FCS'siz) qabul qildi, ichida IPv4 va TCP header'lari 20 baytdan, qolgani nol baytlar. IPv4 total length maydoni 40. Segment nechta ilova bayti olib yuribdi?"
    options:
      - "0 bayt: 14 + 20 + 20 = 54, qolgan 6 bayt minimal o'lcham uchun padding"
      - "6 bayt: frame 60 bayt, header'lar 54 bayt, qoldiq ilova ma'lumoti"
      - "26 bayt: 46 baytlik Ethernet payload'idan TCP header'i ayiriladi"
      - "46 bayt: Ethernet payload'ining minimal o'lchami ilova ma'lumotiga teng"
    answer: 0
    explain: "Ilova ma'lumotining uzunligi IPv4 total length (40) dan IP header (20) va TCP header (20) ayirib topiladi: 0. Ethernet minimal frame uchun qisqa payload'ga padding qo'shadi, padding IP paketning bir qismi emas. Frame uzunligidan hisoblash (6 bayt) padding'ni ma'lumot deb xato qabul qiladi."
  - q: "Qabul qiluvchi host Ethernet frame'ni oldi, ichida IPv4 paket. Paket ichidagi segment TCPmi yoki UDPmi ekanini qaysi maydon aytadi?"
    options:
      - "Ethernet header'idagi EtherType: u transport protokolini aytadi"
      - "Manzil portining raqami: 80 va 443 TCP'ga, 53 esa UDP'ga tegishli ekani shundan bilinadi"
      - "IPv4 header'idagi protocol maydoni: undagi 6 qiymati TCP, 17 qiymati esa UDP"
      - "TCP yoki UDP header'ining birinchi bayti: unda protokol turi turadi"
    answer: 2
    explain: "EtherType faqat frame ichida IPv4, IPv6 yoki ARP borligini aytadi (0x0800, 0x86dd, 0x0806). Keyingi qatlamni IP protocol maydoni tanlaydi. Port esa segment allaqachon TCP yoki UDP deb aniqlangandan keyin ilovani (socket'ni) tanlaydi, shuning uchun port bo'yicha transport protokolini aniqlab bo'lmaydi (53 port DNS'da ikkala protokolda ham ishlatiladi). Transport header'ning o'zi turini aytmaydi: uni o'qish uchun turi oldindan ma'lum bo'lishi kerak."
  - q: "100 baytli JSON'ni TCP orqali Ethernet'da yuboryapsiz (TCP options yo'q, IPv4 options yo'q). FCS bilan hisoblaganda Ethernet, IPv4 va TCP header'lari jami necha bayt qo'shadi va frame'ning qancha qismi foydali ma'lumot?"
    options:
      - "40 bayt (20 + 20): Ethernet header'i hisoblanmaydi, foydali ulush 100 / 140, ya'ni 71%"
      - "58 bayt (14 + 20 + 20 + 4), foydali ulush 100 / 158, ya'ni 63%"
      - "54 bayt (14 + 20 + 20): FCS header emas, foydali ulush 100 / 154, ya'ni 65%"
      - "78 bayt (1-darsdagi HTTP so'rov uzunligi kabi), foydali ulush 100 / 178, ya'ni 56%"
    answer: 1
    explain: "Ethernet header 14, IPv4 20, TCP 20 va Ethernet FCS 4: jami 58 bayt, frame 158 bayt. 54 baytda FCS hisobga olinmagan, 40 faqat IP va TCP, 78 esa HTTP so'rov uzunligi bo'lib (1-darsdagi misol) header yig'indisi emas. Kichik xabarlarda header'lar ulushi katta, shuning uchun ko'p mayda so'rovlar o'rniga ularni birlashtirish samaraliroq."
  - q: "Ilovangiz TLS'ni o'zi boshqaradi (Node.js `tls`). Yo'ldagi router bu trafikdan nimani o'qiy oladi?"
    options:
      - "Hamma narsani: TLS kalitlari ulanish boshida ochiq yuborilgani uchun router HTTP'ni ocha oladi"
      - "Faqat Ethernet header'ini: TLS IP va TCP header'larini ham HTTP baytlari bilan birga shifrlaydi"
      - "HTTP URL va header'larini o'qiydi, chunki TLS faqat so'rov va javob tanasini shifrlaydi"
      - "Ethernet va IPv4 header'larini, odatda TCP portlarini ham; TLS ichidagi HTTP'ni esa o'qiy olmaydi"
    answer: 3
    explain: "TLS faqat TCP segmentning payload'ini shifrlaydi. IP va TCP header'lari ochiq, shuning uchun router, firewall va ECMP hash manzil va portlarni ko'radi. HTTP so'rovi (URL, header'lar, tana) TLS ichida va yo'ldagi qurilmalarga ko'rinmaydi. IP header'ni shifrlash router'ni yo'nalishsiz qoldirardi: shifrlangan IP tunnel (VPN) alohida ichki va tashqi header'lar bilan ishlaydi (98-dars)."
task:
  title: "Frame'ni qatlamlarga ajratish"
  prompt: |
    `walk(frame)` funksiyasini yozing. U Ethernet frame baytlarini qatlamlarga ajratib, har qatlam uchun `[nom, header uzunligi]` juftini ro'yxatda tartib bilan qaytaradi. Oxirgi element `["data", n]`: n - ilova ma'lumoti baytlari soni.

    - Ethernet: EtherType `0x8100` bo'lsa VLAN tag bor (header 18 bayt), aks holda 14 bayt.
    - EtherType `0x0800` bo'lmasa (masalan ARP), keyingi qatlam yo'q: `["Ethernet", ...]` va `["data", frame qolgan qismi]`.
    - IPv4: header uzunligi IHL maydonidan (4 baytli so'zlar), keyingi qatlam protocol maydonidan: `6` - `"TCP"`, `17` - `"UDP"` (header 8 bayt), `1` - `"ICMP"` (header 8 bayt).
    - TCP header uzunligi data offset maydonidan (4 baytli so'zlar, options bilan).
    - Ilova ma'lumoti uzunligini IPv4 total length'dan hisoblang: Ethernet padding'i unga kirmaydi.

    Testlar frame'larni `net.ethernet.encode`, `net.ipv4.encode`, `net.tcp.encode` va boshqalar bilan yasab, natijangizni aniq kutilgan ro'yxat bilan solishtiradi.
  lang: ts
  starter: |
    type Layer = [name: string, headerBytes: number];

    // Frame'ni qatlamlarga ajratadi: har qatlam uchun [nom, header uzunligi], oxirida ["data", ilova bayti].
    function walk(frame: Uint8Array): Layer[] {
      const r = new net.Reader(frame);
      const out: Layer[] = [];
      // TODO: keyingi qatlamni EtherType (VLAN tag bo'lishi mumkin) va IP "protocol" maydoni bo'yicha tanlang,
      // header uzunligini IHL va TCP data offset maydonlaridan oling, "data" uzunligini IPv4 total length'dan hisoblang.
      r.skip(12);
      r.u16();
      out.push(["Ethernet", 14]);
      out.push(["data", frame.length - 14]);
      return out;
    }

    const mac = { dst: "02:00:00:00:00:02", src: "02:00:00:00:00:01" };
    const syn = net.ethernet.encode({ ...mac, type: 0x0800, payload: net.ipv4.encode({ src: "10.0.0.1", dst: "10.0.0.2", protocol: 6,
      payload: net.tcp.encode({ srcPort: 40000, dstPort: 80, flags: "S", options: { mss: 1460, sackOk: true } }) }) });
    console.log(JSON.stringify(walk(syn)));
  solution: |
    type Layer = [name: string, headerBytes: number];

    // Frame'ni qatlamlarga ajratadi: har qatlam uchun [nom, header uzunligi], oxirida ["data", ilova bayti].
    function walk(frame: Uint8Array): Layer[] {
      const r = new net.Reader(frame);
      const out: Layer[] = [];
      r.skip(12);
      let type = r.u16();
      let ethLen = 14;
      if (type === 0x8100) { // VLAN tag: 2 bayt TCI, keyin haqiqiy EtherType
        r.skip(2);
        type = r.u16();
        ethLen = 18;
      }
      out.push(["Ethernet", ethLen]);
      if (type !== 0x0800) {
        out.push(["data", frame.length - ethLen]);
        return out;
      }
      const start = r.offset;
      const ihl = (r.u8() & 0x0f) * 4;
      r.skip(1);
      const total = r.u16(); // Ethernet padding'i total length'dan keyin turadi, uni "data"ga qo'shmaymiz
      r.skip(5);
      const proto = r.u8();
      out.push(["IPv4", ihl]);
      const l4 = start + ihl;
      const end = start + total;
      let name = "";
      let hdr = 0;
      if (proto === 6) {
        name = "TCP";
        hdr = (frame[l4 + 12] >> 4) * 4; // data offset: 32-bitli so'zlarda
      } else if (proto === 17) {
        name = "UDP";
        hdr = 8;
      } else if (proto === 1) {
        name = "ICMP";
        hdr = 8;
      } else {
        out.push(["data", end - l4]);
        return out;
      }
      out.push([name, hdr]);
      out.push(["data", end - l4 - hdr]);
      return out;
    }

    const mac = { dst: "02:00:00:00:00:02", src: "02:00:00:00:00:01" };
    const syn = net.ethernet.encode({ ...mac, type: 0x0800, payload: net.ipv4.encode({ src: "10.0.0.1", dst: "10.0.0.2", protocol: 6,
      payload: net.tcp.encode({ srcPort: 40000, dstPort: 80, flags: "S", options: { mss: 1460, sackOk: true } }) }) });
    console.log(JSON.stringify(walk(syn)));
  solutionNotes: |
    - Har qatlam o'z header'ida keyingi qatlam haqida ma'lumot saqlaydi: Ethernet - EtherType, IPv4 - protocol, TCP/UDP - port. Parser shu zanjir bo'yicha yuradi va har qadamda o'z header uzunligini bilishi kerak.
    - Header uzunligi qat'iy emas: VLAN tag Ethernet'ni 4 baytga uzaytiradi, IPv4 options IHL'ni oshiradi (IHL * 4 bayt), TCP options data offset'ni oshiradi. Uzunlikni konstanta deb yozish options bor paketda xato beradi.
    - Ilova ma'lumotini frame uzunligidan emas, IPv4 total length'dan hisoblash kerak: Ethernet qisqa frame'ga padding qo'shadi va u IP paketga tegishli emas.
    - EtherType IPv4 bo'lmasa (ARP, IPv6) bu parser keyingi qatlamni bilmaydi va to'xtaydi: noma'lum protokol uchun to'g'ri xatti-harakat.
  checklist:
    - "VLAN tag (0x8100) Ethernet header'ni 18 baytga oshiradi"
    - "IPv4 header uzunligi IHL * 4 dan olinadi (options hisobga olinadi)"
    - "TCP header uzunligi data offset * 4 dan olinadi, UDP va ICMP uchun 8 bayt"
    - "Ilova ma'lumoti IPv4 total length'dan hisoblanadi, Ethernet padding'i kirmaydi"
    - "IPv4 bo'lmagan EtherType uchun parser to'xtaydi"
---

## Muammo

Ertalab monitoring "to'lov servisi ochilmayapti" deb xabar beradi. Slack'da uch xil gap: biri "tarmoq yiqildi" deydi, biri "servis crash bo'ldi", uchinchisi "load balancer'da sozlama o'zgargandi". Node.js loglarida esa to'rt xil xato: `ENETUNREACH`, `ECONNREFUSED`, 30 soniyadan keyin `ETIMEDOUT` va oddiy `404`. Hammasi "servis ochilmayapti" ko'rinadi, lekin to'rttasi to'rt xil joyda: birinchisida kompyuterda manzilga yo'l yo'q, ikkinchisida manzil javob beryapti-yu hech kim portni tinglamayapti, uchinchisida paket yo'lda yo'qolyapti, to'rtinchisida esa tarmoq mukammal ishlayapti va xato ilova mantiqida.

Bu xatolarni ajratish uchun tarmoqni bitta "quti" deb emas, bir-birining ustiga qurilgan qatlamlar to'plami deb ko'rish kerak. "Bu L4 muammosi" yoki "L7 load balancer" degan gaplarni tushunish ham shu modelga bog'liq. Bu darsda qatlamlar nega kerak, ular qanday o'raladi va qabul qiluvchi ularni qanday ajratadi, so'ng esa haqiqiy paketda hammasini o'z ko'zimiz bilan ko'ramiz.

## Asosiy g'oya

### Nega qatlamlar

Brauzer HTTP so'rov yuborganda uning kodi Wi-Fi radiosi, optik tola yoki mobil tarmoqni bilmaydi. U faqat "baytlarni ishonchli yetkaz" deb so'raydi. Bu mumkin, chunki tarmoq funksiyalari **qatlamlarga** (layer) bo'lingan: har qatlam o'zidan pastdagi qatlamning xizmatidan foydalanadi va o'zidan yuqoridagiga o'z xizmatini beradi. Ikki host'ning bir xil qatlamlari o'zaro **protokol** orqali "gaplashadi": TCP bir host'dan ikkinchisiga sequence raqamli segment yuboradi, ikkinchisidagi TCP uni tushunadi. Quyidagi qatlamlar bu gapni faqat tashuvchi sifatida ko'radi.

Bu bo'linishning amaliy foydasi almashtirish mumkinligi. HTTP/1.1 ham, HTTP/2 ham TCP ustida ishlaydi va TCP IPv4 ustida ham, IPv6 ustida ham ishlaydi. IP Ethernet'da ham, Wi-Fi'da ham, WireGuard tunneli ichida ham yuradi. Qatlam o'z ichki tafsilotlarini o'zgartirishi mumkin, qo'shnilariga tegmasa bo'ldi. Narxi: har qatlam o'z header'ini qo'shadi (ortiqcha bayt) va qatlamlar bir-biridan to'liq ajralmagan, ba'zan quyidagi qatlamning xususiyati yuqoriga "sizib" chiqadi (buni quyida ko'ramiz).

### OSI va TCP/IP

Ikkita model ishlatiladi. **OSI modeli** yetti qatlamli nazariy model: physical (1), data link (2), network (3), transport (4), session (5), presentation (6), application (7). **TCP/IP modeli** Internet'ning o'zidan chiqqan amaliy tavsif. RFC 1122 (1.1.3 bo'lim) uni to'rt qatlam deb tasvirlaydi: application, transport, internet va link. U OSI'ning yuqori qatlamlari ilova qatlamiga birlashtirilganini ham alohida aytadi: amalda sessiya va ma'lumot ko'rinishini ilovaning o'zi hal qiladi.

| OSI | TCP/IP (RFC 1122) | Misollar | Birlik nomi | Manzil |
|---|---|---|---|---|
| 7, 6, 5 | Application | HTTP, DNS, TLS handshake'i, gRPC | message | URL, domen nomi |
| 4 Transport | Transport | TCP, UDP | segment (TCP), datagram (UDP) | port |
| 3 Network | Internet | IPv4, IPv6, ICMP | packet | IP manzil |
| 2 Data link | Link | Ethernet, Wi-Fi, ARP | frame | MAC manzil |
| 1 Physical | Link | kabel, optik tola, radio | bit | - |

Sanoatda gaplashganda OSI raqamlari ishlatiladi: "L2 switch" (frame'ni MAC bo'yicha uzatadi), "L3 router" (paketni IP bo'yicha), "L4 load balancer" (TCP ulanishlarini IP va port bo'yicha taqsimlaydi), "L7 proxy" (HTTP so'rovning mazmuniga qarab qaror qiladi). Shuning uchun ikkala modelni bilish kerak: TCP/IP real protokollarni tasvirlaydi, OSI raqamlari esa umumiy til.

### Inkapsulatsiya

Ilova xabarini yuborganda har qatlam uni o'z header'iga **o'raydi**. Bu **inkapsulatsiya** (encapsulation). Qabul qilganda teskari jarayon: har qatlam o'z header'ini olib tashlab, qolganini yuqoriga uzatadi (decapsulation). O'ralayotgan qism o'sha qatlam uchun **payload** deyiladi.

```mermaid
flowchart TB
  A["HTTP xabari (message)"] --> B["TCP header + HTTP = segment"]
  B --> C["IPv4 header + segment = packet"]
  C --> D["Ethernet header + packet + FCS = frame"]
  D --> E["Link orqali bitlar sifatida uzatiladi"]
```

Ethernet oxiriga header emas, **trailer** ham qo'shadi: 4 baytli FCS (CRC32) frame buzilmaganini tekshiradi (8-dars). Birlik nomlari qat'iy emas: kundalik gapda "packet" deb IP paketni ham, butun frame'ni ham aytishadi. Aniq muhokamada esa segment, packet va frame'ni ajrating, chunki ularning manzillari boshqa: segment portga, packet IP manzilga, frame MAC manzilga qarab ishlaydi.

## Chuqurroq: demultiplexing, hop va overhead

### Keyingi header'ni qanday topadi

Qabul qiluvchi baytlar oqimidan keyingi header qaysi protokolniki ekanini bilishi kerak. Har qatlam o'z header'ida shu savolga javob saqlaydi. Bu **demultiplexing**: bitta pastki qatlam bir nechta yuqori protokolga xizmat qiladi, tanlovni maydon qiymati qiladi.

| Qayerda | Maydon | Qiymat | Keyingi qatlam |
|---|---|---|---|
| Ethernet header | EtherType | `0x0800` | IPv4 |
| | | `0x86dd` | IPv6 |
| | | `0x0806` | ARP |
| | | `0x8100` | VLAN tag, keyin yana EtherType (11-dars) |
| IPv4 header | protocol | `6` | TCP |
| | | `17` | UDP |
| | | `1` | ICMP |
| TCP / UDP header | destination port | `8080` | shu portni tinglayotgan socket (36-dars) |

Shunday qilib bitta frame ichidagi yo'l: EtherType IPv4 deydi, IPv4 protocol maydoni TCP deydi, TCP destination port esa qaysi socket'ga (qaysi jarayonga) berilishini aytadi. Header uzunligi ham o'zgaruvchan: IPv4 header uzunligini IHL maydoni 4 baytli so'zlarda beradi (minimum 5, ya'ni 20 bayt), TCP'da xuddi shunday data offset maydoni bor. Parser shu maydonlarsiz payload qayerdan boshlanishini bilolmaydi (mashqda aynan shuni yozasiz).

### Hop-by-hop va end-to-end

Paket yo'lda bir nechta link'dan o'tadi va qatlamlarning manzillari turli masofada amal qiladi:

- **Ethernet (MAC) manzillar bitta link ichida.** Router paketni oladi, Ethernet header'ni tashlaydi, keyingi link uchun yangi frame yasaydi: boshqa manba va manzil MAC bilan. Shuning uchun har hop'da MAC o'zgaradi.
- **IP manzillar manbadan manzilgacha.** Router ularni o'qiydi va marshrutlaydi, lekin o'zgartirmaydi (NAT bundan istisno, 23-dars). Router TTL'ni 1 ga kamaytiradi, header o'zgargani uchun IPv4 checksum ham qayta hisoblanadi (16-dars).
- **TCP, TLS va HTTP faqat chekka host'lar orasida.** Oddiy router transport header'ini hatto ochmaydi ham: u uchun bu IP payload.

Bu tafovut debugging uchun muhim: "ARP ishlamayapti" muammosi faqat bitta link'ga tegishli, "TCP retransmission ko'p" esa chekka host'lar orasidagi butun yo'lga.

### Qatlam narxi: overhead

Har qatlam o'z baytlarini qo'shadi. Eng kichik holatda (options yo'q) TCP/IPv4/Ethernet 14 + 20 + 20 = 54 bayt header va 4 bayt FCS beradi. Foydali ulush ma'lumot hajmiga bog'liq: 1460 baytlik payload (Ethernet'da TCP segmentning odatiy maksimumi, 14-dars) uchun 1460 / 1518 = 96.2%, 100 baytlik JSON uchun 100 / 158 = 63.3%, 1 baytlik payload uchun Ethernet minimal o'lchamga padding qo'shadi va foydali ulush bir foizdan ham kam. Shuning uchun GPS trekerdan har sekundda bir nuqtani alohida so'rov bilan yuborish trafikning katta qismini header'ga sarflaydi.

### Qatlamlar aralashganda

Model toza, haqiqat esa yo'q. TLS ilova va transport orasida turadi: TCP ustida ishlaydi, lekin ilova uchun "kanal" yaratadi. ARP Ethernet va IP orasida, "2.5 qatlam" deb ham ataladi. ICMP IP ichida yuradi, lekin IP'ning bir qismi sifatida ishlaydi. Tunnellarda (VPN, VXLAN, 98-dars) butun stack boshqa stack ichida takrorlanadi: ichki IP paket tashqi IP paketning payload'iga aylanadi. Modelning vazifasi har protokolga "to'g'ri" raqam berish emas, balki xatoni va mas'uliyatni ajratishdir.

## Misol: bir paket, ikki interfeys

Ikkita Linux network namespace (client va server) orasida router namespace turibdi: client `192.0.2.10`, router `192.0.2.1` va `198.51.100.1`, server `198.51.100.20`. Client `curl` bilan serverning 8080 portiga HTTP so'rov yubordi, `tcpdump` esa shu so'rov paketini router'ning ikkala interfeysida ushladi:

```bash
ip netns exec l2r tcpdump -i v2ra -nn -U -w l2a.pcap 'tcp port 8080' &   # client tomoni
ip netns exec l2r tcpdump -i v2rb -nn -U -w l2b.pcap 'tcp port 8080' &   # server tomoni
ip netns exec l2c curl -s -o /dev/null http://198.51.100.20:8080/
tcpdump -nn -XX -r l2a.pcap    # tegishli paket
```

Quyida bir xil HTTP so'rov paketi: birinchisi router'ga kirishda, ikkinchisi chiqishda. Ularni yonma-yon ochamiz:

```net run
const before = net.hex(`
  0x0000:  e206 d22a 831b 229c f42b 67da 0800 4500  ...*.."..+g...E.
  0x0010:  0085 ef8c 4000 4006 5e94 c000 020a c633  ....@.@.^......3
  0x0020:  6414 e8c8 1f90 82d2 5828 1685 eed0 8018  d.......X(......
  0x0030:  003f 7734 0000 0101 080a 58ca a75b 5bc7  .?w4......X..[[.
  0x0040:  0f4b 4745 5420 2f20 4854 5450 2f31 2e31  .KGET./.HTTP/1.1
  0x0050:  0d0a 486f 7374 3a20 3139 382e 3531 2e31  ..Host:.198.51.1
  0x0060:  3030 2e32 303a 3830 3830 0d0a 5573 6572  00.20:8080..User
  0x0070:  2d41 6765 6e74 3a20 6375 726c 2f38 2e35  -Agent:.curl/8.5
  0x0080:  2e30 0d0a 4163 6365 7074 3a20 2a2f 2a0d  .0..Accept:.*/*.
  0x0090:  0a0d 0a`);
const after = net.hex(`
  0x0000:  06da 5b35 4fce b6ee 0a4b b93c 0800 4500  ..[5O....K.<..E.
  0x0010:  0085 ef8c 4000 3f06 5f94 c000 020a c633  ....@.?._......3
  0x0020:  6414 e8c8 1f90 82d2 5828 1685 eed0 8018  d.......X(......
  0x0030:  003f 7734 0000 0101 080a 58ca a75b 5bc7  .?w4......X..[[.
  0x0040:  0f4b 4745 5420 2f20 4854 5450 2f31 2e31  .KGET./.HTTP/1.1
  0x0050:  0d0a 486f 7374 3a20 3139 382e 3531 2e31  ..Host:.198.51.1
  0x0060:  3030 2e32 303a 3830 3830 0d0a 5573 6572  00.20:8080..User
  0x0070:  2d41 6765 6e74 3a20 6375 726c 2f38 2e35  -Agent:.curl/8.5
  0x0080:  2e30 0d0a 4163 6365 7074 3a20 2a2f 2a0d  .0..Accept:.*/*.
  0x0090:  0a0d 0a`);

function layers(frame: Uint8Array) {
  const eth = net.ethernet.decode(frame);
  const ip = net.ipv4.decode(eth.payload);
  const tcp = net.tcp.decode(ip.payload, ip);
  return { eth, ip, tcp };
}
const a = layers(before), b = layers(after);
const hex16 = (n: number) => "0x" + n.toString(16);
const equal = (x: Uint8Array, y: Uint8Array) => (net.toHex(x) === net.toHex(y) ? "bir xil" : "farq qiladi");
net.table([
  { qatlam: "L2 Ethernet", maydon: "src MAC", kirishda: a.eth.src, chiqishda: b.eth.src },
  { qatlam: "L2 Ethernet", maydon: "dst MAC", kirishda: a.eth.dst, chiqishda: b.eth.dst },
  { qatlam: "L3 IPv4", maydon: "src IP", kirishda: a.ip.src, chiqishda: b.ip.src },
  { qatlam: "L3 IPv4", maydon: "dst IP", kirishda: a.ip.dst, chiqishda: b.ip.dst },
  { qatlam: "L3 IPv4", maydon: "TTL", kirishda: a.ip.ttl, chiqishda: b.ip.ttl },
  { qatlam: "L3 IPv4", maydon: "header checksum", kirishda: hex16(a.ip.checksum), chiqishda: hex16(b.ip.checksum) },
  { qatlam: "L4 TCP", maydon: "portlar", kirishda: `${a.tcp.srcPort} > ${a.tcp.dstPort}`, chiqishda: `${b.tcp.srcPort} > ${b.tcp.dstPort}` },
  { qatlam: "L4 TCP", maydon: "segment baytlari", kirishda: "-", chiqishda: equal(a.ip.payload, b.ip.payload) },
  { qatlam: "L7 HTTP", maydon: "payload baytlari", kirishda: "-", chiqishda: equal(a.tcp.payload, b.tcp.payload) },
]);
```

```text
 qatlam      | maydon           | kirishda          | chiqishda
-------------+------------------+-------------------+-------------------
 L2 Ethernet | src MAC          | 22:9c:f4:2b:67:da | b6:ee:0a:4b:b9:3c
 L2 Ethernet | dst MAC          | e2:06:d2:2a:83:1b | 06:da:5b:35:4f:ce
 L3 IPv4     | src IP           | 192.0.2.10        | 192.0.2.10
 L3 IPv4     | dst IP           | 198.51.100.20     | 198.51.100.20
 L3 IPv4     | TTL              | 64                | 63
 L3 IPv4     | header checksum  | 0x5e94            | 0x5f94
 L4 TCP      | portlar          | 59592 > 8080      | 59592 > 8080
 L4 TCP      | segment baytlari | -                 | bir xil
 L7 HTTP     | payload baytlari | -                 | bir xil
```

Router'ning ish tartibi shu jadvalda ko'rinadi. Ethernet qatlamida har ikki MAC almashgan: kirishda frame client va router orasidagi link uchun, chiqishda router va server orasidagi link uchun. IPv4'da manzillar o'zgarmagan, lekin TTL 64 dan 63 ga tushgan va header checksum shunga mos `0x5e94` dan `0x5f94` ga o'zgargan (TTL bayti 1 ga kamaydi, checksum esa 0x0100 ga oshdi). TCP segmentning ichi, portlari va HTTP so'rov esa bayt-baytiga bir xil: router u yerga qaramaydi ham. Ikkala checksum `net.tcp.decode` bilan tekshirilgan: ushlash checksum offload o'chirilgan veth'da qilingan, shuning uchun TCP checksum `tcpdump`da to'g'ri ko'rinadi (16 va 39-darslar).

Endi teskari yo'nalish: HTTP xabarini boshidan o'zimiz o'raymiz va har qatlam necha bayt qo'shishini o'lchaymiz. Keyin qabul qiluvchi tomondan demultiplexing zanjirini yuramiz:

```net run
const body = '{"device":17,"lat":41.2995,"lon":69.2401}';
const http = net.fromAscii(
  "POST /telemetry HTTP/1.1\r\nHost: api.example.com\r\nContent-Type: application/json\r\nContent-Length: " + body.length + "\r\n\r\n" + body);

const src = "192.0.2.10", dst = "198.51.100.20";
const segment = net.tcp.encode({ srcPort: 50000, dstPort: 8080, seq: 1000, ack: 1, flags: "PA", window: 502, payload: http, src, dst });
const packet = net.ipv4.encode({ src, dst, protocol: 6, ttl: 64, df: true, id: 1, payload: segment });
const frame = net.ethernet.encode({ dst: "e2:06:d2:2a:83:1b", src: "22:9c:f4:2b:67:da", type: 0x0800, payload: packet });

net.table([
  { qatlam: "HTTP (ilova)", birlik: "message", bayt: http.length, qoshildi: http.length },
  { qatlam: "TCP", birlik: "segment", bayt: segment.length, qoshildi: segment.length - http.length },
  { qatlam: "IPv4", birlik: "packet", bayt: packet.length, qoshildi: packet.length - segment.length },
  { qatlam: "Ethernet", birlik: "frame", bayt: frame.length, qoshildi: frame.length - packet.length },
]);

// Qabul qiluvchi tomonda teskari tartib: har qatlam o'z header'ini olib tashlaydi.
const eth = net.ethernet.decode(frame);
const ip = net.ipv4.decode(eth.payload);
const tcp = net.tcp.decode(ip.payload, ip);
console.log("EtherType 0x" + eth.type.toString(16).padStart(4, "0"), "->", eth.typeName);
console.log("IP protocol", ip.protocol, "->", ip.protocolName);
console.log("TCP port", tcp.dstPort, "-> ilova");
console.log(net.ascii(tcp.payload).split("\r\n")[0]);

// Juda kichik segment: Ethernet minimal frame uchun padding qo'shadi.
const tiny = net.ethernet.encode({ dst: "e2:06:d2:2a:83:1b", src: "22:9c:f4:2b:67:da", type: 0x0800,
  payload: net.ipv4.encode({ src, dst, protocol: 6, payload: net.tcp.encode({ srcPort: 50000, dstPort: 8080, flags: "A", src, dst }) }) });
console.log("ACK frame:", tiny.length, "bayt (14 + 20 + 20 = 54, padding bilan 60)");
```

```text
 qatlam       | birlik  | bayt | qoshildi
--------------+---------+------+----------
 HTTP (ilova) | message | 144  | 144
 TCP          | segment | 164  | 20
 IPv4         | packet  | 184  | 20
 Ethernet     | frame   | 198  | 14
EtherType 0x0800 -> IPv4
IP protocol 6 -> TCP
TCP port 8080 -> ilova
POST /telemetry HTTP/1.1
ACK frame: 60 bayt (14 + 20 + 20 = 54, padding bilan 60)
```

144 baytli HTTP xabarga TCP 20, IPv4 20 va Ethernet 14 bayt qo'shildi (FCS hisobga olinmagan, uni odatda tarmoq kartasi qo'shadi). Qabul qiluvchi tomonda zanjir aniq: EtherType `0x0800` frame ichida IPv4 borligini, IP protocol `6` segment TCP ekanini, port `8080` esa ilova kimligini aytadi. Oxirgi qator padding'ni ko'rsatadi: ilova ma'lumoti bo'lmagan ACK ham 60 baytlik frame (FCS'siz) bo'lib ketadi, chunki Ethernet qisqa frame'ni to'ldiradi. Haqiqiy ushlashda esa yuboruvchi tomonda padding ko'rinmasligi mumkin: ushbu namespace'larda RST segmenti `tcpdump`da 54 bayt deb chiqdi, chunki padding'ni veth emas, fizik tarmoq kartasi qo'shadi.

### Mashq: frame'ni qatlamlarga ajratish

`walk(frame)` funksiyasini yozing: u Ethernet frame'ni qatlamlarga ajratsin, har qatlam uchun `[nom, header uzunligi]` va oxirida `["data", ilova baytlari]` qaytarsin. Starter faqat Ethernet'ni ajratadi. VLAN tag, IPv4 options, TCP options va Ethernet padding'i uchun testlar yozilgan.

```net run
type Layer = [name: string, headerBytes: number];

// Frame'ni qatlamlarga ajratadi: har qatlam uchun [nom, header uzunligi], oxirida ["data", ilova bayti].
function walk(frame: Uint8Array): Layer[] {
  const r = new net.Reader(frame);
  const out: Layer[] = [];
  // TODO: keyingi qatlamni EtherType (VLAN tag bo'lishi mumkin) va IP "protocol" maydoni bo'yicha tanlang,
  // header uzunligini IHL va TCP data offset maydonlaridan oling, "data" uzunligini IPv4 total length'dan hisoblang.
  r.skip(12);
  r.u16();
  out.push(["Ethernet", 14]);
  out.push(["data", frame.length - 14]);
  return out;
}

const mac = { dst: "02:00:00:00:00:02", src: "02:00:00:00:00:01" };
const syn = net.ethernet.encode({ ...mac, type: 0x0800, payload: net.ipv4.encode({ src: "10.0.0.1", dst: "10.0.0.2", protocol: 6,
  payload: net.tcp.encode({ srcPort: 40000, dstPort: 80, flags: "S", options: { mss: 1460, sackOk: true } }) }) });
console.log(JSON.stringify(walk(syn)));
```

```net test
const eq = (a: Layer[], b: Layer[]) => JSON.stringify(a) === JSON.stringify(b);
const m = { dst: "02:00:00:00:00:02", src: "02:00:00:00:00:01" };
const ip = (protocol: number, payload: Uint8Array, extra: object = {}) =>
  net.ipv4.encode({ src: "10.0.0.1", dst: "10.0.0.2", protocol, payload, ...extra });

check("TCP SYN: options header'ga kiradi", () => {
  const seg = net.tcp.encode({ srcPort: 1, dstPort: 2, flags: "S", options: { mss: 1460, sackOk: true, ts: [1, 0], wscale: 7 } });
  const f = net.ethernet.encode({ ...m, type: 0x0800, payload: ip(6, seg) });
  return eq(walk(f), [["Ethernet", 14], ["IPv4", 20], ["TCP", 40], ["data", 0]]);
});
check("UDP datagram: DNS so'rovi ilova ma'lumoti", () => {
  const q = net.dns.query("example.com", "A", { id: 7 });
  const f = net.ethernet.encode({ ...m, type: 0x0800, payload: ip(17, net.udp.encode({ srcPort: 5353, dstPort: 53, payload: q })) });
  return eq(walk(f), [["Ethernet", 14], ["IPv4", 20], ["UDP", 8], ["data", q.length]]);
});
check("VLAN tag Ethernet header'ni 18 baytga oshiradi", () => {
  const f = net.ethernet.encode({ ...m, type: 0x0800, vlan: 100, payload: ip(1, net.icmp.encode({ type: 8, id: 1, seq: 1, payload: new Uint8Array(32) })) });
  return eq(walk(f), [["Ethernet", 18], ["IPv4", 20], ["ICMP", 8], ["data", 32]]);
});
check("IPv4 options: header uzunligi IHL'dan", () => {
  const f = net.ethernet.encode({ ...m, type: 0x0800, payload: ip(17, net.udp.encode({ srcPort: 1, dstPort: 2, payload: new Uint8Array(10) }), { options: new Uint8Array(4) }) });
  return eq(walk(f), [["Ethernet", 14], ["IPv4", 24], ["UDP", 8], ["data", 10]]);
});
check("Ethernet padding ilova ma'lumoti hisoblanmaydi", () => {
  const f = net.ethernet.encode({ ...m, type: 0x0800, payload: ip(6, net.tcp.encode({ srcPort: 1, dstPort: 2, flags: "A" })) });
  return f.length === 60 && eq(walk(f), [["Ethernet", 14], ["IPv4", 20], ["TCP", 20], ["data", 0]]);
});
check("IP bo'lmagan EtherType (ARP): faqat Ethernet va data", () => {
  const f = net.ethernet.encode({ ...m, type: 0x0806, payload: net.arp.encode({ op: 1, sha: m.src, spa: "10.0.0.1", tpa: "10.0.0.2" }) });
  return eq(walk(f), [["Ethernet", 14], ["data", f.length - 14]]);
});
```

Starter hamma frame'ni "Ethernet + data" deb qaytaradi: birinchi paketda `IPv4` va `TCP` yo'q, shuning uchun testlar yiqiladi (ARP bundan mustasno). Avval EtherType'ni, so'ng IHL va protocol maydonlarini o'qing. TCP data offset header'ning 12-baytining yuqori 4 bitida turadi.

## Qachon qo'llamaslik kerak

Qatlam modeli fikrlash vositasi, qonun emas. Undan kelib chiqadigan bir nechta xato qaror va tasavvur:

- **OSI'ning 5 va 6-qatlamini kodda qidirish.** Real protokol stack'larida alohida "session" va "presentation" qatlami yo'q: TLS, HTTP/2 stream'lari yoki gRPC bu vazifalarni ilova qatlamida bajaradi. TLS'ni "L5", "L6" yoki "L4.5" deb tortishish foydasiz: u TCP ustida va HTTP ostida ishlaydi, yetarli.
- **"Pastki qatlam ishonchli bo'lsa, yuqorisiga kerak emas."** Ishonchlilik end-to-end: Ethernet FCS buzilgan frame'ni tashlaydi, lekin yo'qolgan paketni hech kim qaytarmaydi. Baytlarning to'liq va tartibli yetishi faqat chekka host'lardagi TCP (yoki ilova) mas'uliyati (1-dars, best-effort).
- **Har muammoni pastdan tekshirish.** "Avval kabel, keyin ARP, keyin IP..." ketma-ketligi to'g'ri, lekin sekin. Alomat qaysi qatlam xatosiga o'xshashini aniqlab (quyidagi jadval) o'sha yerdan boshlang va kerak bo'lsa ikkala tomonga yuring.
- **Qatlamlar to'liq mustaqil degan tasavvur.** Qatlamlar bir-biriga sizadi (leaky abstraction). MTU pastda belgilanadi, lekin TCP segment o'lchamiga ta'sir qiladi (14 va 20-darslar). Wi-Fi'dagi radio yo'qolishi TCP'ga congestion kabi ko'rinadi (13 va 49-darslar). NAT IP qatlamida turadi-yu, TCP ulanishining "jim" uzilishiga sabab bo'ladi (47-dars). Ilovaning timeout'i, TCP retransmission'i va NAT timeout'i bir-biridan bexabar.
- **"L7 load balancer yaxshiroq, L4 oddiy" degan fikr.** Bular boshqa vazifalar: L4 ulanish darajasida tez va oddiy, L7 so'rov mazmuniga qarab qaror qiladi, lekin TLS'ni ochishi va xotira sarflashi kerak (92-dars).

## Production'da

Xato qaysi qatlamdan kelayotganini Node.js xato kodi, kernel javobi va oddiy asboblar tez ajratadi. Quyida shu darsdagi namespace'larda (client `192.0.2.10`, server `198.51.100.20`) olingan to'rt xil holat. Node.js klienti uchun kichik tekshiruvchi:

```ts
const s = net.connect({ host: "198.51.100.20", port: Number(process.argv[2]) });
s.on("connect", () => { console.log("connect: ok"); s.destroy(); });
s.on("error", (e) => console.log("error:", e.code, "-", e.syscall));
```

```bash
# 1. client'da default route yo'q
ip netns exec l2c ip route del default; ip netns exec l2c node probe.js 8080
# 2. marshrut bor, server 8081 portni tinglamaydi
ip netns exec l2c node probe.js 8081
# 3. server 8080 porti SYN'larni jim tashlaydi (nft drop), 4. server HTTP 404 qaytaradi
ip netns exec l2c curl -sS -m 3 -o /dev/null http://198.51.100.20:8080/
ip netns exec l2c curl -sS -m 3 -o /dev/null -w '%{http_code}\n' http://198.51.100.20:8080/nope
```

```text
error: ENETUNREACH - connect
error: ECONNREFUSED - connect
curl: (28) Connection timed out after 3002 milliseconds
404
```

| Alomat | Qatlam | Nima bo'lgan | Birinchi tekshiruv |
|---|---|---|---|
| `ENETUNREACH`, `EHOSTUNREACH` | L3 (IP, routing) | manzilga marshrut yo'q yoki next hop'ga yetib bo'lmaydi | `ip route get <ip>`, `ip neigh` |
| `ECONNREFUSED` | L4 (TCP) | manzil javob berdi, portni hech kim tinglamaydi (RST) | server'da `ss -ltn` |
| timeout, `ETIMEDOUT` | L3 yoki L4 | SYN yoki javobi yo'lda yo'qoldi, firewall jim tashladi | ikkala tomonda `tcpdump`, firewall qoidalari |
| HTTP 4xx, 5xx | L7 (HTTP) | tarmoq ishlayapti, javobni ilova qaytardi | `curl -v`, ilova loglari |

Qatlam bo'yicha qisqa asboblar xaritasi: link darajasida `ip -s link` (xato va drop hisoblagichlari), `ethtool` va `ip neigh` (ARP/NDP jadvali); IP darajasida `ip route get`, `ping`, `mtr`; transport darajasida `ss -tn`, `ss -ltn`, `nstat`; ilova va TLS darajasida `curl -v`, `openssl s_client`. Hammasini 7-darsda xaritaga yig'amiz, ushlash esa `tcpdump` bilan (6-dars): "qaysi qatlam" savoliga paketning o'zi javob beradi.

Yana bir amaliy qoida: so'rov qatlam bo'yicha vaqtga bo'linadi. DNS (qaysi manzil), TCP handshake (L4), TLS handshake, birinchi baytgacha vaqt (L7). Metrikada faqat "umumiy vaqt" bo'lsa qaysi qatlam sekinlashganini ko'rib bo'lmaydi (4-dars).

## Xulosa

- Tarmoq funksiyalari qatlamlarga bo'lingan: har qatlam pastdagi xizmatdan foydalanadi va o'zining chekkadagi tengdoshi bilan o'z protokoli orqali gaplashadi. Shu sababli HTTP Wi-Fi'ni, IP esa HTTP'ni bilmaydi.
- TCP/IP modeli (RFC 1122) to'rt qatlam: application, transport, internet, link. OSI yetti qatlamli, lekin sanoatda L2, L3, L4, L7 raqamlari ishlatiladi: switch L2, router L3, load balancer L4 yoki L7.
- Inkapsulatsiyada har qatlam payload'ni o'z header'iga o'raydi (message, segment, packet, frame); Ethernet trailer'da FCS qo'shadi. Kichik xabarlarda header'lar ulushi katta bo'ladi.
- Qabul qiluvchi keyingi header'ni maydonlardan topadi: EtherType, IP protocol, port. Header uzunligi o'zgaruvchan (VLAN, IHL, data offset), ilova baytlari soni esa IPv4 total length'dan olinadi.
- Paket router'dan o'tganda MAC, TTL va IPv4 checksum o'zgaradi, IP manzillar, TCP va HTTP baytlari o'zgarmaydi: MAC hop-by-hop, IP end-to-end, TCP va undan yuqori faqat chekka host'lar orasida.
- Xatoni qatlamga bog'lash vaqtni tejaydi: `ENETUNREACH` - L3, `ECONNREFUSED` - L4 (manzil javob beryapti), timeout - yo'lda yo'qolish, 404 - tarmoq ishlayapti.
