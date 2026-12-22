---
n: 25
slug: dhcp
title: "DHCP"
summary: "Yangi ulangan host IP manzilni, subnet mask'ni, default gateway'ni va DNS serverni qaerdan oladi. DHCP DISCOVER-OFFER-REQUEST-ACK almashinuvi bayt-bayt (BOOTP maydonlari, magic cookie, options), nega birinchi xabarlar broadcast, lease, T1 va T2 bilan yangilash (RENEWING va REBINDING), relay agent, pool tugashi va yolg'on DHCP server xavfi, DHCPv6 farqi. Real xabarlar network namespace'da ushlanadi, lease boshqaruvi va pool bandligi modellashtiriladi."
duration: 50
sources:
  - id: rfc2131
    note: "2-bo'lim (xabar maydonlari, 236 baytli sobit qism), 3-bo'lim (magic cookie, DHCPDISCOVER/OFFER/REQUEST/ACK/NAK/DECLINE/RELEASE/INFORM), 4.1 (BROADCAST bayrog'i, giaddr va relay), 4.3.2 (RENEWING unicast, REBINDING broadcast), 4.4.5 (T1 = 0.5 va T2 = 0.875 default, qayta urinish oralig'i), DHCPNAK broadcast, ARP bilan manzil tekshiruvi va DHCPDECLINE"
  - id: rfc2132
    note: "options: 1 subnet mask, 3 router, 6 DNS, 12 host name, 15 domain name, 50 requested IP, 51 lease time, 53 message type (1-8), 54 server identifier, 55 parameter request list, 58 T1, 59 T2, 61 client identifier, 255 end"
  - id: rfc8415
    note: "DHCPv6: client 546 va server 547 UDP portlari, All_DHCP_Relay_Agents_and_Servers (ff02::1:2), Solicit/Advertise/Request/Reply xabarlari, stateless DHCP (Information-request)"
quiz:
  - q: "Yangi ulangan noutbuk DHCPDISCOVER yuboradi. Uning IP manzili hali yo'q. Paket qanday manzillar bilan chiqadi va nega?"
    options:
      - "Manba 0.0.0.0, manzil 255.255.255.255: client o'z va server manzilini hali bilmaydi"
      - "Manba 169.254.0.1, manzil DNS server: client avval link-local manzil olib oladi"
      - "Manba MAC'dan hosil qilingan IP, manzil gateway: router so'rovni serverga beradi"
      - "Paket IP'siz, oddiy Ethernet frame: DHCP to'liq link qatlamida ishlaydigan protokol"
    answer: 0
    explain: "DHCP UDP ustida (client 68, server 67) va oddiy IP paket. Manba 0.0.0.0, chunki manzil hali yo'q, manzil 255.255.255.255, chunki serverni bilmaydi. Gateway va DNS ham shu javobdan keyin ma'lum bo'ladi. 169.254.x.x (18-dars) DHCP muvaffaqiyatsiz bo'lgandagina paydo bo'ladi."
  - q: "OFFER dump'ida `flags = 0x8000` va `ciaddr = 0.0.0.0`, `yiaddr = 10.25.0.100`. Server javobni nega unicast qila olmayapti va yiaddr ni qayerdan o'qish kerak?"
    options:
      - "Server unicast qila oladi, flags ahamiyatsiz; manzil option 50 ichidan o'qiladi"
      - "Client BROADCAST bayrog'ini qo'ygan; taklif qilingan manzil `yiaddr` maydonida"
      - "0x8000 xabar shifrlanganini bildiradi; `yiaddr` qiymatini DNS orqali olish kerak"
      - "Server relay ortida ekanini 0x8000 bildiradi; taklif manzili `ciaddr` maydonida"
    answer: 1
    explain: "`flags` maydonining chap biti BROADCAST bayrog'i. Server taklif qilayotgan manzil `yiaddr` (your address) maydonida; `ciaddr` faqat client o'zida manzil bor paytda (RENEW, REBIND) to'ldiriladi. Option 50 (requested IP) esa clientning REQUEST xabarida bo'ladi."
  - q: "Lease 8 soat, T1 va T2 default qiymatlarda. Client RENEWING holatiga qachon o'tadi va REQUEST'ni qayerga yuboradi?"
    options:
      - "2 soatda; broadcast bilan, tarmoqdagi javob bera oladigan istalgan serverga"
      - "7 soatda; lease bergan serverga unicast, `ciaddr` maydoni to'ldirilgan holda"
      - "4 soatda; lease bergan serverga unicast, `ciaddr` maydoni to'ldirilgan holda"
      - "8 soatda, lease tugagach; broadcast bilan yangidan DISCOVER xabarini yuboradi"
    answer: 2
    explain: "T1 = 0.5 * lease: RENEWING'da REQUEST serverga unicast, ciaddr joriy manzil, server identifier option'i yo'q. T2 = 0.875 * lease (7 soat): javob kelmasa REBINDING, broadcast REQUEST, istalgan server javob bera oladi. Lease tugashini kutib INIT'ga tushish hamma ulanishni uzib qo'yadi."
  - q: "Mehmon Wi-Fi'da 200 manzilli pool, lease 8 soat. Tushlik vaqtida yangi qurilmalar IP ola olmayapti, garchi hozir ofisda 40 ta qurilma bor. Eng arzon to'g'ri tuzatish?"
    options:
      - "Poolni /23 ga kengaytirish: lease uzunligi pool bandligiga deyarli ta'sir qilmaydi"
      - "DHCP serverni qayta ishga tushirish: ketgan qurilmalarning lease'lari shunda o'chadi"
      - "Pool'ni 40 manzilga qisqartirish: server bo'sh manzillarni tezroq qayta taqsimlaydi"
      - "Lease'ni 30 daqiqaga tushirish: ketganlarning manzili tezroq bo'shaydi"
    answer: 3
    explain: "Pool bandligi lease uzunligi va kelish tezligiga bog'liq (Little qonuni). Laboratoriya modelida bir xil yuklamada 8 soatlik lease 200 manzilni to'ldirdi (368 rad), 30 daqiqalik esa cho'qqisi 40 bo'ldi. Poolni kengaytirish ishlaydi, lekin sabab lease'da. Qayta ishga tushirish odatda lease bazasini saqlaydi. Pool'ni qisqartirish muammoni kuchaytiradi."
  - q: "Client REBINDING holatida. Qaysi xabar to'g'ri?"
    options:
      - "Lease bergan serverga unicast REQUEST, server identifier option'i bilan"
      - "Broadcast REQUEST: `ciaddr` to'ldirilgan, server identifier yo'q"
      - "Broadcast DHCPDISCOVER, chunki REBINDING holati INIT bilan bir xil ishlaydi"
      - "Avval DHCPRELEASE, so'ng broadcast REQUEST bilan yangi manzil so'raladi"
    answer: 1
    explain: "RENEWING (T1) unicast va faqat original server bilan, REBINDING (T2) esa original server bilan aloqa tiklanmaganda broadcast: shu tarmoqdagi istalgan server lease'ni uzaytira oladi. RELEASE manzilni qaytarish uchun, DISCOVER esa lease tugagandan keyin."
  - q: "Ofis tarmog'iga kimdir uy routerini ulab qo'ydi, uning DHCP serveri yoqilgan. Bir qancha noutbuk 192.168.1.x manzil va noto'g'ri gateway oldi. Nega bu mumkin va nima himoya qiladi?"
    options:
      - "Client birinchi kelgan OFFER'ni serverni tekshirmay qabul qiladi; himoya: switch'da DHCP snooping"
      - "DHCP faqat imzolangan OFFER'ni qabul qiladi, demak ofis serveri kaliti o'g'irlangan; himoya: kalitni almashtirish"
      - "Client OFFER'lardan eng kichik manzillisini tanlaydi; himoya: ofis pool'ini kichik manzillarga surish"
      - "Bu DHCP emas, ARP muammosi: gateway'ni ARP javobi almashtiradi; himoya: switch'da port security"
    answer: 0
    explain: "DHCPv4'da server autentifikatsiyasi yo'q: client odatda birinchi (yoki o'zi tanlagan) OFFER bilan davom etadi. Himoya tarmoq qurilmasida: DHCP snooping faqat ishonchli portlardan kelgan OFFER/ACK'ni o'tkazadi. Yolg'on server gateway va DNS'ni almashtirib trafikni o'ziga burishi mumkin."
task:
  title: "DHCP xabaridan kerakli options'ni o'qing"
  prompt: |
    `dhcpInfo(msg)` funksiyasini yozing. `msg` - DHCP xabarining UDP payload'i. U `{ type, yiaddr, lease, router, dns }` obyektini qaytaradi.

    - Sobit qism 236 bayt, undan keyin magic cookie (4 bayt), keyin options: `kod`, `uzunlik`, `qiymat`. `0` (Pad) bitta bayt, `255` (End) options'ni tugatadi.
    - `53` message type (`TYPES` jadvalidagi nom), `51` lease (soniya, 32 bit), `3` router (birinchi manzil), `6` DNS (har 4 bayt bitta server). Option yo'q bo'lsa `lease` va `router` `null`, `dns` bo'sh massiv.
    - `yiaddr` sobit qismning 16-baytidan boshlanadi (4 bayt).
    - Testlar boshqa xabarlar bilan ham tekshiradi: Pad options, ikkita DNS server, NAK va End'dan keyingi ma'lumot.
  lang: ts
  starter: |
    type Info = { type: string; yiaddr: string; lease: number | null; router: string | null; dns: string[] };
    const TYPES = ["", "DISCOVER", "OFFER", "REQUEST", "DECLINE", "ACK", "NAK", "RELEASE", "INFORM"];

    // DHCP xabaridan (UDP payload) kerakli maydonlarni oladi.
    function dhcpInfo(msg: Uint8Array): Info {
      const info: Info = { type: "?", yiaddr: net.ipv4.format(new net.Reader(msg.subarray(16, 20)).u32()), lease: null, router: null, dns: [] };
      let off = 240; // 236 baytli sobit qism + 4 baytli magic cookie
      while (off < msg.length) {
        const code = msg[off];
        // TODO: 0 (Pad) bitta bayt, 255 (End) tugatadi, qolganlari: kod, uzunlik, qiymat.
        // 53 -> type, 51 -> lease (soniya), 3 -> router (birinchisi), 6 -> dns (har 4 bayt bitta server)
        off += 1;
      }
      return info;
    }

    const hdr = (yi: number[]) => new Uint8Array([2, 1, 6, 0, 1, 2, 3, 4, 0, 0, 0, 0, 0, 0, 0, 0, ...yi, ...new Array(216).fill(0), 99, 130, 83, 99]);
    const msg = net.concat(hdr([10, 25, 0, 100]), net.hex("35 01 02 33 04 00 00 00 78 03 04 0a 19 00 01 06 04 0a 19 00 01 ff"));
    console.log(dhcpInfo(msg));
  solution: |
    type Info = { type: string; yiaddr: string; lease: number | null; router: string | null; dns: string[] };
    const TYPES = ["", "DISCOVER", "OFFER", "REQUEST", "DECLINE", "ACK", "NAK", "RELEASE", "INFORM"];

    // DHCP xabaridan (UDP payload) kerakli maydonlarni oladi.
    function dhcpInfo(msg: Uint8Array): Info {
      const info: Info = { type: "?", yiaddr: net.ipv4.format(new net.Reader(msg.subarray(16, 20)).u32()), lease: null, router: null, dns: [] };
      let off = 240; // 236 baytli sobit qism + 4 baytli magic cookie
      while (off < msg.length) {
        const code = msg[off];
        if (code === 255) break; // End
        if (code === 0) { off += 1; continue; } // Pad: uzunlik maydoni yo'q
        const len = msg[off + 1];
        const v = msg.subarray(off + 2, off + 2 + len);
        const r = new net.Reader(v);
        if (code === 53) info.type = TYPES[v[0]] ?? String(v[0]);
        else if (code === 51) info.lease = r.u32();
        else if (code === 3 && len >= 4) info.router = net.ipv4.format(r.u32());
        else if (code === 6) for (let i = 0; i + 4 <= len; i += 4) info.dns.push(net.ipv4.format(r.u32()));
        off += 2 + len;
      }
      return info;
    }

    const hdr = (yi: number[]) => new Uint8Array([2, 1, 6, 0, 1, 2, 3, 4, 0, 0, 0, 0, 0, 0, 0, 0, ...yi, ...new Array(216).fill(0), 99, 130, 83, 99]);
    const msg = net.concat(hdr([10, 25, 0, 100]), net.hex("35 01 02 33 04 00 00 00 78 03 04 0a 19 00 01 06 04 0a 19 00 01 ff"));
    console.log(dhcpInfo(msg));
  solutionNotes: |
    - Options TLV: `kod`, `uzunlik`, qiymat. Faqat `0` va `255` uzunlik maydoniga ega emas: Pad'da `off += 1`, End'da to'xtash.
    - Keyingi option'ga `off += 2 + len` bilan o'tiladi; noma'lum kodlar ham shu usul bilan o'tkazib yuboriladi.
    - Bir option bir nechta qiymat tashishi mumkin (router, DNS ro'yxati): DNS uchun uzunlikni 4 ga bo'lib aylanish kerak.
    - End'dan keyingi baytlar (padding yoki axlat) o'qilmaydi: `break` tsiklni to'xtatadi.
  checklist:
    - "Pad (0) bir bayt sifatida o'tkazib yuboriladi"
    - "End (255) tsiklni to'xtatadi"
    - "Option uzunligi bo'yicha keyingisiga o'tiladi (`2 + len`)"
    - "DNS ro'yxatidagi har 4 bayt alohida server"
    - "Option bo'lmasa `null` yoki bo'sh massiv"
---

## Muammo

Kubernetes tugunlaridan biri qayta ishga tushdi va 40 soniya o'tgach ham ilovaga ulana olmayapti: `ip addr` da `inet` qatori yo'q, faqat `fe80::...`. Boshqa safar mehmon Wi-Fi'ga ulangan telefon "IP manzil olinmadi" deydi, chunki tushlik paytida manzillar tugagan. Uchinchi holat jiddiyroq: ofisdagi bir nechta noutbukning default gateway'i birdan boshqa qurilma bo'lib qoldi va trafik uning orqali o'tmoqda.

Uchala muammoning ildizi bir: host tarmoqqa ulanganda uning IP manzili, subnet mask'i, default gateway'i va DNS serveri qayerdan keladi? Qo'lda yozish 5000 qurilmada mumkin emas. **DHCP** (Dynamic Host Configuration Protocol, RFC 2131) shu sozlamalarni tarmoq serveridan avtomatik olish va ma'lum muddatga "ijaraga" olish protokoli.

## Asosiy g'oya

### Tovuq va tuxum: manzilsiz client

DHCP'ni qiyinlashtiradigan narsa: client manzil so'rayapti, lekin manzili yo'q, server manzilini ham bilmaydi. Shuning uchun birinchi xabarlar broadcast: manba `0.0.0.0`, manzil `255.255.255.255`, UDP port client uchun 68, server uchun 67. Bu oddiy IP paket, lekin router'dan o'tmaydi: broadcast faqat shu link (broadcast domain, 9-dars) ichida qoladi.

### To'rt xabar: DISCOVER, OFFER, REQUEST, ACK

1. **DHCPDISCOVER**: client "bu yerda DHCP server bormi?" deb broadcast qiladi. Ichida client identifikatori, so'ralayotgan option'lar ro'yxati (parameter request list) bor.
2. **DHCPOFFER**: server o'z taklifini yuboradi: `yiaddr` maydonida taklif qilingan manzil va option'larda sozlamalar. Tarmoqda bir nechta server bo'lsa, bir nechta OFFER keladi.
3. **DHCPREQUEST**: client bittasini tanlaydi va tanlangan serverni (option 54, server identifier) va manzilni (option 50) ko'rsatib broadcast REQUEST yuboradi. Broadcast bo'lgani uchun rad etilgan serverlar o'z taklifini qaytarib oladi.
4. **DHCPACK**: server tasdiqlaydi. Endi client manzilni ishlata oladi. RFC 2131 clientga manzilni ishlatishdan oldin uni (masalan ARP bilan, 10-dars) tekshirishni tavsiya qiladi: manzil band chiqsa client **DHCPDECLINE** yuboradi va qaytadan boshlaydi. Server manzilni berolmasa yoki client noto'g'ri manzilni so'rasa, **DHCPNAK** yuboradi. Bu to'rt bosqich ko'pincha "DORA" (Discover, Offer, Request, Ack) deb ataladi.

Qolgan xabarlar: DHCPRELEASE (client manzilni qaytaradi), DHCPINFORM (manzil boshqa usulda olingan, faqat qolgan sozlamalar kerak).

### Lease va yangilash

Manzil abadiy berilmaydi: server **lease** (ijara muddati) beradi, option 51 soniyalarda. `0xffffffff` qiymati "cheksiz" ma'nosida zaxiralangan. Client lease tugamasidan oldin uni yangilashi kerak, vaqtlar ikki taymer bilan boshqariladi (RFC 2131 4.4.5):

- **T1** (default 0.5 * lease): client RENEWING holatiga o'tadi va manzilni bergan serverga **unicast** REQUEST yuboradi (`ciaddr` joriy manzil, server identifier option'i yo'q).
- **T2** (default 0.875 * lease): javob kelmasa REBINDING holati: **broadcast** REQUEST, shu tarmoqdagi istalgan server uzaytirishi mumkin.
- Lease tugasa: INIT, client darhol tarmoq ishini to'xtatadi va yangidan DISCOVER yuboradi.

Server T1 va T2 ni option 58 va 59 bilan o'zi belgilashi mumkin; RFC ularni tasodifiy siljitishni tavsiya qiladi, shunda minglab client bir vaqtda yangilamaydi.

## Chuqurroq: xabar tuzilishi

### Sobit qism

DHCP xabari BOOTP'dan meros: 236 baytli sobit qism va undan keyingi options.

| Maydon | O'lcham (bayt) | Ma'no |
|---|---|---|
| `op` | 1 | 1 so'rov (client), 2 javob (server) |
| `htype`, `hlen` | 1 + 1 | link turi (1 Ethernet) va MAC uzunligi (6) |
| `hops` | 1 | relay agent'lar oshiradi |
| `xid` | 4 | transaction ID: so'rov va javobni bog'laydi |
| `secs`, `flags` | 2 + 2 | client ishga tushgandan beri o'tgan vaqt; `flags` chap biti BROADCAST |
| `ciaddr` | 4 | clientning joriy manzili (faqat u bor bo'lsa) |
| `yiaddr` | 4 | server taklif qilayotgan manzil |
| `siaddr` | 4 | keyingi server (boot uchun) |
| `giaddr` | 4 | relay agent manzili |
| `chaddr` | 16 | client hardware manzili (MAC 6 bayt, qolgani nol) |
| `sname`, `file` | 64 + 128 | server nomi, boot fayl (ko'pincha nol) |

Sobit qismdan keyin 4 baytli magic cookie `99.130.83.99` (`63 82 53 63`) va options keladi. Option: 1 bayt kod, 1 bayt uzunlik, qiymat; `0` (Pad) va `255` (End) uzunliksiz. Eng muhim kodlar (RFC 2132): `1` subnet mask, `3` router (default gateway), `6` DNS serverlar, `12` host name, `15` domain name, `50` requested IP, `51` lease, `53` message type (1 DISCOVER ... 8 INFORM), `54` server identifier, `55` parameter request list, `58` T1, `59` T2, `61` client identifier. Client `55` bilan qaysi sozlamalarni xohlashini aytadi; server faqat so'ralganlarni (va majburiylarni) qaytaradi. Client kamida 312 baytli options maydonini va 576 baytgacha xabarni qabul qila olishi kerak.

Server javobni kim va qayerga yuborishini ham RFC belgilaydi. Client BROADCAST bayrog'ini qo'yadi, agar u hali manzil olmaguncha unicast IP paketni qabul qila olmasa: server unda 255.255.255.255 ga yuboradi. DHCPNAK ham, `giaddr` nol bo'lsa, broadcast qilinadi, chunki client to'g'ri manzilga ega bo'lmasligi mumkin.

### Relay agent

Broadcast router'dan o'tmaydi, ammo korxonada bitta DHCP server o'nlab subnet'ga xizmat qiladi. **DHCP relay** (odatda router yoki L3 switch) clientning broadcast'ini ushlaydi va uni serverga unicast qiladi, `giaddr` ga o'z manzilini yozadi. Server `giaddr` bo'yicha qaysi subnet pool'idan manzil berishni biladi va javobni relay'ga yuboradi, relay esa uni clientga yetkazadi. Relay agent qo'shimcha ma'lumot ham qo'shishi mumkin (option 82, RFC 3046: qaysi port yoki circuit'dan kelgani). Kubernetes va bulut tarmoqlarida xuddi shunday: bitta DHCP xizmati ko'p subnet'ga javob beradi.

### DHCPv6

IPv6 uchun alohida protokol (RFC 8415): client UDP 546, server va relay 547 portlarida tinglaydi, client serverni `ff02::1:2` (All_DHCP_Relay_Agents_and_Servers) multicast manziliga Solicit yuborib qidiradi. Xabarlar: Solicit, Advertise, Request, Reply. DHCPv4 dan farqi: DHCPv6 default gateway'ni bermaydi (u router advertisement bilan keladi, 27-dars), va stateless rejimda (Information-request) manzilni boshqa yo'l bilan olgan client faqat DNS kabi sozlamalarni so'raydi. DHCPv6 va SLAAC o'rtasidagi tanlov 27-darsda.

## Misol: haqiqiy DHCP almashinuvi

Bu muhitda `dhclient` ham, `dnsmasq` ham o'rnatilmagan, shuning uchun almashinuvni namespace ichida Python'da yozilgan minimal server va client bilan o'tkazdik: `c25` client (interfeysi manzilsiz), `s25` server (`10.25.0.1`, pool `10.25.0.100-101`), lease 120 soniya, T1 60, T2 105. Xabarlar server tomonda `tcpdump -nn -t -r d.pcap` bilan ko'rilgan; ularning formati RFC bo'yicha, shuning uchun real client va server xabarlariga bayt-bayt mos keladi (tshark `Dynamic Host Configuration Protocol (Offer)` deb to'g'ri ochdi), lekin option'lar to'plami minimal.

```bash
ip netns exec s25 tcpdump -i v25s -nn -w d.pcap 'udp port 67 or udp port 68' &
ip netns exec c25 python3 dhcp_cli.py
tcpdump -nn -t -r d.pcap
```

```text
OFFER 10.25.0.100 from 10.25.0.1
ACK 10.25.0.100 lease 120 T1 60 T2 105
RENEW ACK 10.25.0.100
```

```text
reading from file d.pcap, link-type EN10MB (Ethernet), snapshot length 262144
IP 0.0.0.0.68 > 255.255.255.255.67: BOOTP/DHCP, Request from 02:00:00:00:25:aa, length 273
IP 10.25.0.1.67 > 255.255.255.255.68: BOOTP/DHCP, Reply, length 299
IP 0.0.0.0.68 > 255.255.255.255.67: BOOTP/DHCP, Request from 02:00:00:00:25:aa, length 285
IP 10.25.0.1.67 > 255.255.255.255.68: BOOTP/DHCP, Reply, length 299
IP 10.25.0.100.68 > 10.25.0.1.67: BOOTP/DHCP, Request from 02:00:00:00:25:aa, length 273
IP 10.25.0.1.67 > 10.25.0.100.68: BOOTP/DHCP, Reply, length 299
```

Birinchi ikki qator: DISCOVER va OFFER (`0.0.0.0` dan broadcast, server `10.25.0.1` dan broadcast). Uchinchi va to'rtinchi: REQUEST (285 bayt: ichida option 50 va 54) va ACK. Beshinchi va oltinchi qator: T1 da unicast yangilash, manba va manzil endi oddiy manzillar. Client manzilni `ip addr add ... valid_lft 120` bilan o'rnatdi:

```bash
ip netns exec c25 ip -4 addr show dev v25c
```

```text
232: v25c@if231: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UP group default qlen 1000 link-netns s25
    inet 10.25.0.100/24 scope global dynamic v25c
       valid_lft 118sec preferred_lft 118sec
```

`dynamic` bayrog'i va `valid_lft` hisoblagichi lease bilan sanaydi: shu hisoblagich nolga yetsa kernel manzilni olib tashlaydi.

### Xabarni bayt-bayt o'qish

DISCOVER va OFFER ning UDP payload'i (sobit qismning 44 bayti va options; `sname` va `file` ikkala xabarda ham nol, shuning uchun laboratoriyada 192 nol bayt bilan to'ldiramiz):

```net run
// Haqiqiy DISCOVER va OFFER: UDP payload'ning birinchi 44 bayti va options qismi.
// sname (64) va file (128) maydonlari ikkala xabarda ham nol: ularni qisqartirish uchun qayta yig'amiz.
const dhcp = (fixed: string, options: string) => net.concat(net.hex(fixed), new Uint8Array(192), net.hex(options));
const discover = dhcp(
  "01 01 06 00 25 25 25 25 00 00 80 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 02 00 00 00 25 aa 00 00 00 00 00 00 00 00 00 00",
  "63 82 53 63 35 01 01 3d 07 01 02 00 00 00 25 aa 0c 09 77 6f 72 6b 65 72 2d 32 35 37 07 01 03 06 0f 33 3a 3b ff");
const offer = dhcp(
  "02 01 06 00 25 25 25 25 00 00 80 00 00 00 00 00 0a 19 00 64 0a 19 00 01 00 00 00 00 02 00 00 00 25 aa 00 00 00 00 00 00 00 00 00 00",
  "63 82 53 63 35 01 02 36 04 0a 19 00 01 33 04 00 00 00 78 3a 04 00 00 00 3c 3b 04 00 00 00 69 01 04 ff ff ff 00 03 04 0a 19 00 01 06 04 0a 19 00 01 0f 0b 65 78 61 6d 70 6c 65 2e 6e 65 74 ff");

const names: Record<number, string> = { 1: "subnet mask", 3: "router", 6: "DNS server", 12: "host name", 15: "domain name", 51: "lease time", 53: "message type", 54: "server id", 55: "parameter request list", 58: "T1", 59: "T2", 61: "client id" };
const types = ["", "DISCOVER", "OFFER", "REQUEST", "DECLINE", "ACK", "NAK", "RELEASE", "INFORM"];
function show(label: string, m: Uint8Array) {
  const r = new net.Reader(m);
  const op = r.u8(); r.skip(1); r.skip(1); r.skip(1);
  const xid = r.u32(), secs = r.u16(), flags = r.u16();
  const ciaddr = net.ipv4.format(r.u32()), yiaddr = net.ipv4.format(r.u32()), siaddr = net.ipv4.format(r.u32()), giaddr = net.ipv4.format(r.u32());
  const chaddr = net.mac.format(r.take(6));
  r.skip(10 + 64 + 128);
  const cookie = net.toHex(r.take(4), "");
  const opts: string[] = [];
  while (!r.eof) {
    const c = r.u8();
    if (c === 255) break;
    if (c === 0) continue;
    const v = r.take(r.u8());
    let s = net.toHex(v, " ");
    if (c === 53) s = types[v[0]];
    else if ([1, 3, 6, 54].includes(c)) s = net.ipv4.format(new net.Reader(v).u32());
    else if ([51, 58, 59].includes(c)) s = new net.Reader(v).u32() + " s";
    else if ([12, 15].includes(c)) s = net.ascii(v);
    else if (c === 55) s = Array.from(v).join(",");
    opts.push(`  ${String(c).padStart(2)} ${(names[c] ?? "?").padEnd(22)} ${s}`);
  }
  console.log(`${label}: op=${op} xid=0x${xid.toString(16)} broadcast=${(flags & 0x8000) !== 0} ciaddr=${ciaddr} yiaddr=${yiaddr} siaddr=${siaddr} giaddr=${giaddr} chaddr=${chaddr} cookie=${cookie}`);
  console.log(opts.join("\n"));
}
show("DISCOVER", discover);
show("OFFER", offer);
```

```text
DISCOVER: op=1 xid=0x25252525 broadcast=true ciaddr=0.0.0.0 yiaddr=0.0.0.0 siaddr=0.0.0.0 giaddr=0.0.0.0 chaddr=02:00:00:00:25:aa cookie=63825363
  53 message type           DISCOVER
  61 client id              01 02 00 00 00 25 aa
  12 host name              worker-25
  55 parameter request list 1,3,6,15,51,58,59
OFFER: op=2 xid=0x25252525 broadcast=true ciaddr=0.0.0.0 yiaddr=10.25.0.100 siaddr=10.25.0.1 giaddr=0.0.0.0 chaddr=02:00:00:00:25:aa cookie=63825363
  53 message type           OFFER
  54 server id              10.25.0.1
  51 lease time             120 s
  58 T1                     60 s
  59 T2                     105 s
   1 subnet mask            255.255.255.0
   3 router                 10.25.0.1
   6 DNS server             10.25.0.1
  15 domain name            example.net
```

DISCOVER'da client `yiaddr` ni nolda qoldirdi va "men MACni ID sifatida ishlataman (61), host name worker-25, menga mask, router, DNS, domain, lease, T1 va T2 kerak" dedi (parameter request list `1,3,6,15,51,58,59`). OFFER'da `yiaddr = 10.25.0.100`, server `10.25.0.1`, hamma so'ralgan option bor. `xid` ikkala xabarda bir xil (`0x25252525`): shu bilan client javobni o'zinikiga bog'laydi. `broadcast=true`: client BROADCAST bayrog'ini qo'ygan, shuning uchun server OFFER'ni ham broadcast qildi.

### Lease taymerlari

RFC 2131 qayta urinishlarni ham belgilaydi: RENEWING va REBINDING'da javob kelmasa client navbatdagi urinishgacha RENEWING'da T2 gacha qolgan vaqtning yarmini, REBINDING'da lease tugashigacha qolgan vaqtning yarmini kutadi, lekin 60 soniyadan kam emas. Quyidagi model 3600 soniyalik lease uchun uch holatni ko'rsatadi: server tirik, asosiy server T1 dan keyin o'chgan (ikkinchi server bor) va ikkala server o'chgan:

```net run
// Lease boshqaruvi modeli (RFC 2131 4.4.5). Vaqt soniyada, lease 3600 s, T1 = 0.5, T2 = 0.875.
type World = { name: string; primaryUp: (t: number) => boolean; otherUp: (t: number) => boolean };
function timeline(w: World) {
  const lease = 3600, T1 = lease * 0.5, T2 = lease * 0.875;
  const log: string[] = [];
  let t = T1, state = "RENEWING";
  while (true) {
    if (state === "RENEWING") {
      const ok = w.primaryUp(t);
      log.push(`${t} s  RENEWING: unicast REQUEST -> ${ok ? "ACK, lease uzaydi" : "javob yo'q"}`);
      if (ok) return { stsenariy: w.name, natija: "BOUND (T1 da yangilandi)", log };
      const next = t + Math.max(60, (T2 - t) / 2);
      if (next >= T2) { t = T2; state = "REBINDING"; } else t = next;
    } else {
      const ok = w.primaryUp(t) || w.otherUp(t);
      log.push(`${t} s  REBINDING: broadcast REQUEST -> ${ok ? "ACK, lease uzaydi" : "javob yo'q"}`);
      if (ok) return { stsenariy: w.name, natija: "BOUND (T2 da yangilandi)", log };
      const next = t + Math.max(60, (lease - t) / 2);
      if (next >= lease) { log.push(`${lease} s  lease tugadi: INIT, tarmoq to'xtatiladi`); return { stsenariy: w.name, natija: "INIT (manzil yo'qoldi)", log }; }
      t = next;
    }
  }
}
const scenarios: World[] = [
  { name: "server tirik", primaryUp: () => true, otherUp: () => true },
  { name: "asosiy server 1000-3400 s o'chiq, ikkinchisi tirik", primaryUp: (t) => t < 1000 || t > 3400, otherUp: () => true },
  { name: "ikkala server 1000 s dan keyin o'chiq", primaryUp: (t) => t < 1000, otherUp: (t) => t < 1000 },
];
const results = scenarios.map(timeline);
for (const r of results) console.log(`# ${r.stsenariy}\n${r.log.join("\n")}`);
net.table(results.map((r) => ({ stsenariy: r.stsenariy, natija: r.natija, urinishlar: r.log.length })));
```

```text
# server tirik
1800 s  RENEWING: unicast REQUEST -> ACK, lease uzaydi
# asosiy server 1000-3400 s o'chiq, ikkinchisi tirik
1800 s  RENEWING: unicast REQUEST -> javob yo'q
2475 s  RENEWING: unicast REQUEST -> javob yo'q
2812.5 s  RENEWING: unicast REQUEST -> javob yo'q
2981.25 s  RENEWING: unicast REQUEST -> javob yo'q
3065.625 s  RENEWING: unicast REQUEST -> javob yo'q
3125.625 s  RENEWING: unicast REQUEST -> javob yo'q
3150 s  REBINDING: broadcast REQUEST -> ACK, lease uzaydi
# ikkala server 1000 s dan keyin o'chiq
1800 s  RENEWING: unicast REQUEST -> javob yo'q
2475 s  RENEWING: unicast REQUEST -> javob yo'q
2812.5 s  RENEWING: unicast REQUEST -> javob yo'q
2981.25 s  RENEWING: unicast REQUEST -> javob yo'q
3065.625 s  RENEWING: unicast REQUEST -> javob yo'q
3125.625 s  RENEWING: unicast REQUEST -> javob yo'q
3150 s  REBINDING: broadcast REQUEST -> javob yo'q
3375 s  REBINDING: broadcast REQUEST -> javob yo'q
3487.5 s  REBINDING: broadcast REQUEST -> javob yo'q
3547.5 s  REBINDING: broadcast REQUEST -> javob yo'q
3600 s  lease tugadi: INIT, tarmoq to'xtatiladi
 stsenariy                                          | natija                   | urinishlar
----------------------------------------------------+--------------------------+------------
 server tirik                                       | BOUND (T1 da yangilandi) | 1
 asosiy server 1000-3400 s o'chiq, ikkinchisi tirik | BOUND (T2 da yangilandi) | 7
 ikkala server 1000 s dan keyin o'chiq              | INIT (manzil yo'qoldi)   | 11
```

Server tirik bo'lsa bitta REQUEST yetadi. Asosiy server o'chganda client RENEWING'da 5 marta unicast urinadi (oraliqlar qisqarib boradi), 3150 soniyada (T2) broadcast qiladi va ikkinchi server lease'ni uzaytiradi. Ikkala server ham yo'q bo'lsa lease 3600 soniyada tugaydi va client INIT'ga tushadi, ya'ni manzil bir zumda yo'qoladi. Shuning uchun real tarmoqda DHCP serverni juft qilish va lease'ni server ta'mirlash oynasidan uzunroq tanlash kerak.

### Pool bandligi

Manzillar sanoqli, ularni lease uzunligi band qiladi. Mehmon Wi-Fi: 200 manzilli pool, sakkiz soat davomida o'rtacha daqiqasiga 1.2 yangi qurilma, ketgan qurilma RELEASE yubormaydi. Faqat lease uzunligini o'zgartiramiz:

```net run
// Mehmon Wi-Fi: /24 pool'da 200 manzil. Har daqiqada o'rtacha 1.2 yangi qurilma keladi (sakkiz soat davomida).
// Qurilma tez ketadi, lekin ketgan qurilma RELEASE yubormaydi: manzil lease tugaguncha band turadi.
function simulate(leaseMin: number, seed: number) {
  const rnd = net.prng(seed);
  const pool = 200;
  const leases: number[] = []; // har lease'ning tugash vaqti (daqiqa)
  let rejected = 0, peak = 0, arrivals = 0;
  for (let minute = 0; minute < 480; minute++) {
    while (leases.length && leases[0] <= minute) leases.shift();
    const n = rnd() < 0.2 ? 2 : 1; // o'rtacha 1.2 qurilma/daqiqa
    for (let i = 0; i < n; i++) {
      arrivals++;
      if (leases.length >= pool) { rejected++; continue; }
      leases.push(minute + leaseMin);
      leases.sort((a, b) => a - b);
    }
    peak = Math.max(peak, leases.length);
  }
  return { lease: leaseMin >= 60 ? leaseMin / 60 + " soat" : leaseMin + " daqiqa", qurilmalar: arrivals, eng_ko_p_band: peak, manzil_topilmadi: rejected };
}
net.table([simulate(30, 7), simulate(120, 7), simulate(480, 7)]);
```

```text
 lease     | qurilmalar | eng_ko_p_band | manzil_topilmadi
-----------+------------+---------------+------------------
 30 daqiqa | 568        | 40            | 0
 2 soat    | 568        | 147           | 0
 8 soat    | 568        | 200           | 368
```

30 daqiqalik lease'da bir vaqtda ko'pi bilan 40 manzil band. 8 soatlik lease'da pool to'ldi va 568 qurilmadan 368 tasi manzil ola olmadi. Qurilmalar soni va pool o'zgarmagan: farq faqat ketgan qurilmalarning manzillari qancha vaqt "osilib" turishida. Bu model, real mehmon tarmog'ida qurilmalar tez-tez qayta ulanadi va server shu MAC'ga oldingi manzilni qaytarishi mumkin, shuning uchun real bandlik boshqacha bo'ladi, lekin yo'nalish bir xil.

### Mashq: DHCP options'ni o'qish

Starter `yiaddr` ni sobit qismdan o'qiydi, lekin options'ni o'tkazib yuboradi. Tsiklni to'ldiring: Pad va End, TLV uzunligi, router va DNS ro'yxati.

```net run
type Info = { type: string; yiaddr: string; lease: number | null; router: string | null; dns: string[] };
const TYPES = ["", "DISCOVER", "OFFER", "REQUEST", "DECLINE", "ACK", "NAK", "RELEASE", "INFORM"];

// DHCP xabaridan (UDP payload) kerakli maydonlarni oladi.
function dhcpInfo(msg: Uint8Array): Info {
  const info: Info = { type: "?", yiaddr: net.ipv4.format(new net.Reader(msg.subarray(16, 20)).u32()), lease: null, router: null, dns: [] };
  let off = 240; // 236 baytli sobit qism + 4 baytli magic cookie
  while (off < msg.length) {
    const code = msg[off];
    // TODO: 0 (Pad) bitta bayt, 255 (End) tugatadi, qolganlari: kod, uzunlik, qiymat.
    // 53 -> type, 51 -> lease (soniya), 3 -> router (birinchisi), 6 -> dns (har 4 bayt bitta server)
    off += 1;
  }
  return info;
}

const hdr = (yi: number[]) => new Uint8Array([2, 1, 6, 0, 1, 2, 3, 4, 0, 0, 0, 0, 0, 0, 0, 0, ...yi, ...new Array(216).fill(0), 99, 130, 83, 99]);
const msg = net.concat(hdr([10, 25, 0, 100]), net.hex("35 01 02 33 04 00 00 00 78 03 04 0a 19 00 01 06 04 0a 19 00 01 ff"));
console.log(dhcpInfo(msg));
```

```net test
const mk = (yi: number[], opts: string) => net.concat(hdr(yi), net.hex(opts));
check("OFFER: tur, yiaddr, lease, router va bitta DNS", () => {
  const i = dhcpInfo(msg);
  return i.type === "OFFER" && i.yiaddr === "10.25.0.100" && i.lease === 120 && i.router === "10.25.0.1" && i.dns.join() === "10.25.0.1";
});
check("ikkita DNS server ro'yxatga olinadi", () =>
  dhcpInfo(mk([192, 168, 5, 20], "35 01 05 06 08 c0 a8 05 01 c0 a8 05 02 ff")).dns.join() === "192.168.5.1,192.168.5.2");
check("Pad (0) optionlar o'tkazib yuboriladi", () => {
  const i = dhcpInfo(mk([192, 168, 5, 20], "00 00 35 01 05 00 33 04 00 00 0e 10 ff"));
  return i.type === "ACK" && i.lease === 3600;
});
check("NAK: lease va router yo'q (null), yiaddr 0.0.0.0", () => {
  const i = dhcpInfo(mk([0, 0, 0, 0], "35 01 06 ff"));
  return i.type === "NAK" && i.lease === null && i.router === null && i.yiaddr === "0.0.0.0" && i.dns.length === 0;
});
check("End (255) dan keyingi baytlar e'tiborga olinmaydi", () => dhcpInfo(mk([10, 0, 0, 7], "35 01 05 ff 33 04 00 00 00 3c")).lease === null);
```

Starter `type`ni `?` deb qoldiradi va lease'ni o'qimaydi, shuning uchun to'rtta test o'tmaydi. Pad option'ida uzunlik baytini o'qimang: u bitta bayt.

## Qachon qo'llamaslik kerak

- **Server va infratuzilma manzillari uchun beqaror lease.** DNS server, database va load balancer manzili o'zgarmasligi kerak. Ularga qo'lda (static) manzil bering yoki DHCP reservation (MAC bo'yicha doimiy manzil) ishlating. Lease o'zgarsa, qaror hamma joyda eskirib qoladi.
- **"DHCP xavfsiz" tasavvuri.** DHCPv4'da server autentifikatsiyasi yo'q: client o'z tarmog'idagi birinchi OFFER'ga ishonadi. Yolg'on server gateway va DNS'ni almashtirib trafikni o'ziga burishi mumkin; boshqa tomondan, hujumchi soxta MAC'lar bilan hamma manzillarni band qilib poolni tugatishi mumkin (DHCP starvation). Himoya tarmoq qurilmasida: DHCP snooping (faqat ishonchli portdan OFFER/ACK o'tadi) va port bo'yicha MAC cheklovi.
- **Uzun lease hamma muammoni hal qiladi degan fikr.** Uzun lease server uzilishiga chidamli, lekin tez-tez almashadigan qurilmalar (mehmon Wi-Fi) pool'ni tugatadi va manzil o'zgarishi (masalan, VLAN o'zgargach) kech sezilishi mumkin. Tarmoq turiga qarab tanlang.
- **Bulut va Kubernetes pod'lari.** Pod manzillarini DHCP bermaydi: ularni CNI plugin ajratadi (97-dars). DHCP tugun va VM darajasida ishlaydi.
- **Hamma narsani DHCP orqali yetkazish.** Option 121 (classless routes) kabi kengaytmalar qulay, lekin noto'g'ri sozlangan server clientlar routing jadvalini buzadi. Muhim route'larni konfiguratsiya boshqaruvi bilan ham kuzating.

## Production'da

- Clientda: `ip -4 addr show` (`dynamic` bayrog'i va `valid_lft`), `ip route` (default route qaysi manbadan), tizim jurnali. Manzil `169.254.x.x` bo'lsa DHCP javob bermagan (18-dars).
- DHCP "bor-yo'qligini" tekshirish: `tcpdump -nn -i <iface> 'udp port 67 or udp port 68'` va clientni qayta ulang. Faqat DISCOVER ko'rinsa, OFFER yo'q: server yoki relay muammo. Bir nechta har xil `siaddr`/server identifier bilan OFFER ko'rinsa, ortiqcha (yolg'on) server bor. `tshark -Y bootp` har option'ni ochib beradi.
- Serverda: pool bandligini (band manzillar / jami) kuzating va 80% dan oshganda ogohlantiring; lease statistikasi, `DHCPDECLINE` soni (manzil to'qnashuvi belgisi) va `DHCPNAK` soni (clientlar boshqa tarmoqqa ko'chgan yoki baza yo'qolgan).
- Relay'larni tekshirish: har subnet uchun relay serverga yetib boryaptimi (`giaddr` to'g'rimi) va server shu `giaddr` uchun pool'ga egami. Yangi subnet qo'shilganda eng ko'p unutiladigan joy shu.
- Switch'larda DHCP snooping yoqilgan bo'lsa, server portlarini trusted qiling, boshqa portlardan kelgan OFFER'lar jurnalga yozilsin.
- Jim yangilanish muammosi: DHCP server qayta ishga tushgach lease bazasini yo'qotsa, clientlar T1 da NAK yoki to'qnashuv oladi va manzillarini yo'qotadi. Baza saqlanishini va juft serverni (failover) tekshiring.

## Xulosa

- DHCP manzilsiz clientga manzil, mask, gateway va DNS beradi. Dastlabki xabarlar broadcast (`0.0.0.0` dan `255.255.255.255` ga, UDP 68 va 67), shuning uchun faqat shu link ichida ishlaydi; boshqa subnet'lar uchun relay agent (`giaddr`) kerak.
- Almashinuv: DISCOVER, OFFER, REQUEST, ACK (DORA). Tanlangan serverni REQUEST'dagi option 54 aytadi, rad etilgan serverlar o'z takliflarini qaytarib oladi. Manzil band chiqsa DHCPDECLINE.
- Xabar: 236 baytli BOOTP qismi, magic cookie va TLV options (53 tur, 51 lease, 3 router, 6 DNS, 58 va 59 taymerlar). `yiaddr` taklif qilingan manzil, `flags` chap biti BROADCAST.
- Manzil lease bilan beriladi: T1 = 0.5 * lease da unicast RENEW, T2 = 0.875 * lease da broadcast REBIND, lease tugasa INIT. Server o'chganda lease uzunligi sizni himoya qiladi; uzun lease esa pool'ni band qiladi.
- DHCPv4'da server autentifikatsiyasi yo'q: yolg'on server va starvation xavfi, himoya DHCP snooping. DHCPv6 (546 va 547 portlar, `ff02::1:2`) gateway bermaydi, uni router advertisement beradi.
