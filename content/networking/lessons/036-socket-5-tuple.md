---
n: 36
slug: socket-5-tuple
title: "Port, socket va 5-tuple"
summary: "Transport qatlami ilovalarni qanday ajratadi: 16 bitli port raqami, RFC 6335 diapazonlari (system, user, dynamic) va Linux ephemeral port oralig'i. Socket nima (listening va connected socket), 5-tuple (protokol, manba IP va port, manzil IP va port) ulanishni qanday yagona aniqlaydi, kernel kelgan segmentni qaysi socket'ga topshirishni qanday hal qiladi, wildcard va aniq IP bilan bind, EADDRINUSE, ECONNREFUSED va RST. Real ss chiqishi, bir xil 4-tuple'ni qayta ochishga urinish va NAT ortidagi ikki pod'ning bir xil manba porti simulyatorda ko'rsatiladi."
duration: 45
sources:
  - id: rfc6335
    note: "6-bo'lim: port raqamlari diapazonlari (System 0-1023, User 1024-49151, Dynamic 49152-65535) va ularni IANA qanday boshqarishi"
  - id: rfc9293
    note: "Ulanish ikki socket (IP va port) juftligi bilan aniqlanishi; yopiq port'ga kelgan segmentga RST yuborilishi (3.5.2)"
  - id: man-socket7
    note: "socket(7): socket abstraksiyasi va umumiy socket parametrlari (SO_REUSEADDR, SO_REUSEPORT 61-darsda batafsil)"
quiz:
  - q: "Server 443 portda tinglayapti va 3 ta mijoz ulandi. Server tarafda nechta socket bor va ulanishlarni nima ajratib turadi?"
    options:
      - "Bitta socket: hamma mijozlar shu socket orqali gaplashadi, ular faqat ma'lumot ichidagi identifikator bilan ajratiladi"
      - "3 ta socket, har biri alohida local port oladi (443, 444, 445)"
      - "4 ta socket: bitta listening va 3 ta connected. Hammasining local porti 443, connected socket'larni peer IP va peer port ajratadi"
      - "3 ta socket, chunki listening socket ulanish o'rnatilgach yopiladi"
    answer: 2
    explain: "accept() har ulanish uchun yangi socket qaytaradi, lekin uning local porti o'zgarmaydi. Kernel segmentni 5-tuple (bu yerda manba IP va manba port farq qiladi) bo'yicha topadi. Listening socket ulanishlar tugamagani holda ham ochiq qoladi va yangi SYN'larni qabul qilaveradi. Local portlar har ulanishga alohida berilmaydi: bu mijoz tomonning ishi."
  - q: "Mijoz 192.0.2.10:50000 porti bilan 192.0.2.20:8080 ga ulandi. Xuddi shu manba port bilan yana shu serverning 8080 portiga ulanmoqchi bo'ldi va EADDRNOTAVAIL oldi, 8081 portiga esa muvaffaqiyatli ulandi. Nega?"
    options:
      - "Ikkinchi urinishda (192.0.2.10, 50000, 192.0.2.20, 8080) to'rtligi band: ulanish shu to'rtlik bilan yagona aniqlanadi. 8081 da manzil port boshqa, shuning uchun to'rtlik boshqa"
      - "Server bir manba portdan faqat bitta ulanish qabul qiladi, 8081 da esa bu chegara yo'q"
      - "50000 port ikkinchi marta ishlatilsa kernel uni 60 soniya bloklaydi"
      - "EADDRNOTAVAIL faqat 8080 porti system port bo'lgani uchun chiqadi"
    answer: 0
    explain: "Ulanish (protokol, manba IP, manba port, manzil IP, manzil port) beshligi bilan aniqlanadi va u yagona bo'lishi shart. Bir komponent farq qilsa (manzil port 8081) beshlik boshqa va ulanish ochiladi. 8080 system port emas (1024 dan katta), server esa manba port bo'yicha cheklov qo'ymaydi: cheklov mijoz kernel'ining o'z jadvalida."
  - q: "Bir jarayon 192.0.2.20:8080 da tinglayapti. Boshqa jarayon 0.0.0.0:8080 ga bind qilmoqchi bo'ldi va EADDRINUSE oldi. Nega bu to'qnashuv deb hisoblanadi?"
    options:
      - "Linux bir portni faqat bitta jarayonga beradi, IP manzildan qat'i nazar"
      - "0.0.0.0 manzili faqat loopback interfeysni bildiradi, shuning uchun 192.0.2.20 bilan to'qnashadi"
      - "Ikkinchi jarayon boshqa foydalanuvchi nomidan ishga tushgan"
      - "Wildcard 0.0.0.0 serverning barcha IPv4 manzillarini qamrab oladi, shu jumladan 192.0.2.20 ni: ikkala socket bir xil (IP, port) ni talab qiladi. Boshqa aniq IP (127.0.0.1) bilan to'qnashuv bo'lmaydi"
    answer: 3
    explain: "bind to'qnashuvi manzillar qamrovi kesishishiga qarab hal qilinadi. Darsdagi tajribada 127.0.0.1:8080 muvaffaqiyatli bind bo'ldi, 0.0.0.0:8080 va ikkinchi marta 192.0.2.20:8080 esa EADDRINUSE berdi. 0.0.0.0 loopback emas, barcha manzillar ma'nosini bildiradi. Bir nechta jarayon bir portga bind qilishi SO_REUSEPORT bilan mumkin (61-dars)."
  - q: "Ikki pod (10.0.0.11 va 10.0.0.12) NAT orqali bir xil manba port 50000 bilan 203.0.113.10:443 ga ulandi. Server nimani ko'radi va nega ikkala ulanish ishlaydi?"
    options:
      - "Server ikkala ulanishni bitta deb hisoblaydi va ikkinchisini RST bilan rad etadi"
      - "NAT har pod uchun manba portni boshqa tashqi portga almashtiradi (61000, 61001), shuning uchun serverdagi 5-tuple'lar farq qiladi"
      - "NAT ikkinchi pod'ning ulanishini birinchisi yopilguncha kutdiradi"
      - "Server pod'larning haqiqiy IP manzillarini ko'radi, shuning uchun 5-tuple'lar o'zi farq qiladi"
    answer: 1
    explain: "NAPT (23-dars) manba IP va portni almashtiradi: ikkala ulanish ham tashqariga bir xil public IP bilan chiqadi, shuning uchun farq manba portda bo'lishi kerak. Server ichki manzillarni ko'rmaydi. Agar NAT portni almashtirmasa, ikki ulanish serverda bir xil 5-tuple bo'lib, to'qnashardi."
  - q: "Mijoz tinglovchisi yo'q portga ulanmoqchi. TCP'da nima bo'ladi va UDP'da xuddi shu holatda nima?"
    options:
      - "Ikkala protokolda ham paket jim tashlanadi, mijoz faqat timeout bilan biladi"
      - "TCP'da server RST yuboradi (mijozda ECONNREFUSED), UDP'da ICMP port unreachable qaytadi"
      - "TCP'da ICMP port unreachable, UDP'da RST yuboriladi"
      - "TCP'da ulanish o'rnatiladi va keyin yopiladi, UDP'da hech narsa bo'lmaydi"
    answer: 1
    explain: "Yopiq TCP port'ga kelgan SYN'ga kernel RST bilan javob beradi (RFC 9293 3.5.2), mijoz darhol ECONNREFUSED oladi: darsdagi real tajribada shunday bo'ldi. UDP'da ulanish tushunchasi yo'q, shuning uchun kernel ICMP 'port unreachable' yuboradi (37-dars). Jim tashlash firewall'ning DROP qoidasi uchun xos, kernel'ning yopiq port uchun xatti-harakati emas."
  - q: "Mijoz mashinasi bitta server IP:portga (masalan 203.0.113.10:443) bir vaqtda ochishi mumkin bo'lgan ulanishlar soni nima bilan cheklanadi?"
    options:
      - "Ephemeral port oralig'i hajmi bilan: har ulanish uchun manba port kerak (Linux'da standart 32768-60999, ya'ni 28232 ta), chunki qolgan to'rt komponent o'zgarmaydi"
      - "Faqat server xotirasi bilan: mijoz tarafda cheklov yo'q"
      - "Serverning listen backlog'i bilan"
      - "65535 ta, chunki har port bir marta ishlatiladi"
    answer: 0
    explain: "Beshlikning to'rt komponenti (protokol, mijoz IP, server IP, server port) o'zgarmasa, farq faqat manba portda bo'lishi mumkin. Shuning uchun bitta mijoz IP dan bitta server manzilga 28232 ga yaqin ulanish ochiladi (62-darsda batafsil). Boshqa server IP yoki portga ulanishlar esa shu portlarni qayta ishlatadi, shuning uchun umumiy ulanish soni bundan ko'p bo'lishi mumkin. 65535 raqami to'g'ri emas: oraliq kichikroq va 0 port ishlatilmaydi."
task:
  title: "Kelgan segmentni qaysi socket oladi"
  prompt: |
    `lookup(socks, p)` funksiyasini yozing: kernel kelgan paketni qaysi socket'ga topshirishini modellashtiring. Javob socket nomi yoki `"RST"`.

    - `estab` socket (ulangan) faqat to'rtala maydon mos kelsa oladi: uning `ip` va `port` i paketning `dst` va `dport` iga, `peerIp` va `peerPort` i `src` va `sport` ga teng. Bunday socket bo'lsa, paketda `syn` bo'lsa-bo'lmasa ham u oladi.
    - Aks holda, faqat `syn` paket `listen` socket'ga boradi: uning `port` i `dport` ga teng va `ip` i `dst` ga teng yoki wildcard `"0.0.0.0"`. Aniq IP wildcard'dan ustun.
    - Qolgan hamma holatda `"RST"`.

    Testlar jadvalni va paketlarni o'zgartirib tekshiradi.
  lang: ts
  starter: |
    type Sock = { name: string; kind: "listen" | "estab"; ip: string; port: number; peerIp?: string; peerPort?: number };
    type Pkt = { src: string; sport: number; dst: string; dport: number; syn: boolean };

    // Kelgan paketni qaysi socket oladi? Socket nomini yoki "RST" ni qaytaring.
    function lookup(socks: Sock[], p: Pkt): string {
      // TODO: 1) ulangan (estab) socket: to'rtala maydon mos kelishi kerak;
      //       2) aks holda faqat SYN uchun listener: aniq IP wildcard "0.0.0.0" dan ustun;
      //       3) hech narsa topilmasa "RST".
      const l = socks.find((s) => s.kind === "listen" && s.port === p.dport);
      return l ? l.name : "RST";
    }

    const table: Sock[] = [
      { name: "listener", kind: "listen", ip: "0.0.0.0", port: 8080 },
      { name: "conn-1", kind: "estab", ip: "192.0.2.20", port: 8080, peerIp: "192.0.2.10", peerPort: 50000 },
    ];
    console.log(lookup(table, { src: "192.0.2.10", sport: 50000, dst: "192.0.2.20", dport: 8080, syn: false }));
    console.log(lookup(table, { src: "192.0.2.10", sport: 50001, dst: "192.0.2.20", dport: 8080, syn: true }));
    console.log(lookup(table, { src: "192.0.2.10", sport: 50001, dst: "192.0.2.20", dport: 9999, syn: true }));
  solution: |
    type Sock = { name: string; kind: "listen" | "estab"; ip: string; port: number; peerIp?: string; peerPort?: number };
    type Pkt = { src: string; sport: number; dst: string; dport: number; syn: boolean };

    // Kelgan paketni qaysi socket oladi? Socket nomini yoki "RST" ni qaytaring.
    function lookup(socks: Sock[], p: Pkt): string {
      const est = socks.find((s) => s.kind === "estab" && s.ip === p.dst && s.port === p.dport && s.peerIp === p.src && s.peerPort === p.sport);
      if (est) return est.name;
      if (!p.syn) return "RST";
      const ls = socks.filter((s) => s.kind === "listen" && s.port === p.dport && (s.ip === p.dst || s.ip === "0.0.0.0"));
      const best = ls.find((s) => s.ip === p.dst) ?? ls[0];
      return best ? best.name : "RST";
    }

    const table: Sock[] = [
      { name: "listener", kind: "listen", ip: "0.0.0.0", port: 8080 },
      { name: "conn-1", kind: "estab", ip: "192.0.2.20", port: 8080, peerIp: "192.0.2.10", peerPort: 50000 },
    ];
    console.log(lookup(table, { src: "192.0.2.10", sport: 50000, dst: "192.0.2.20", dport: 8080, syn: false }));
    console.log(lookup(table, { src: "192.0.2.10", sport: 50001, dst: "192.0.2.20", dport: 8080, syn: true }));
    console.log(lookup(table, { src: "192.0.2.10", sport: 50001, dst: "192.0.2.20", dport: 9999, syn: true }));
  solutionNotes: |
    - Qidirish tartibi muhim: avval ulangan socket'lar (aniq 5-tuple), keyin listener'lar. Aks holda mavjud ulanish segmenti listener'ga tushib ketadi.
    - Listener faqat SYN uchun mos. Ulanishi yo'q manbadan kelgan oddiy ACK segment kernel'da RST bilan javoblanadi: nima ekanini bilmaydigan segmentga listener javob bermaydi.
    - Listener tanlashda ikkita nomzod bo'lishi mumkin (aniq IP va wildcard): aniq IP ustun. Haqiqiy kernel ham aniqroq mos kelgan socket'ni afzal ko'radi.
    - Wildcard `"0.0.0.0"` faqat listener uchun mantiqli: ulangan socket har doim aniq manzilga ega.
  checklist:
    - "Ulangan socket 4 maydon bo'yicha qidiriladi (ip, port, peerIp, peerPort)"
    - "Ulangan socket listener'dan oldin tekshiriladi"
    - "Listener faqat syn paket uchun, aniq IP wildcard'dan ustun"
    - "Hech narsa mos kelmasa RST qaytariladi"
---

## Muammo

API gateway'ingiz 443 portda ishlaydi va bir vaqtda o'n minglab mijoz bilan gaplashadi. Ularning hammasi bitta IP va bitta portga ulangan. Kernel server tomonda kelgan har segmentni qaysi ulanishga tegishli ekanini qanday biladi? Boshqa tomondan, bitta mikroservis ma'lumotlar bazasiga yuzlab ulanish ochganda, nega ular bir-biriga aralashmaydi, va nega bir kuni `connect` xatosi `EADDRNOTAVAIL` bilan tugaydi? Ikkinchi servisni xuddi shu portda ishga tushirsangiz `EADDRINUSE` chiqadi, lekin boshqa IP ga bind qilsangiz ishlaydi: bu qoidaning mantig'i nima? Va nega yopiq portga ulanishda javob darhol `ECONNREFUSED` bo'ladi, firewall ortidagi portda esa 30 soniya osilib `ETIMEDOUT` bilan tugaydi?

Bu savollarning hammasi bitta tushunchaga borib taqaladi: transport qatlami IP manzildan keyingi ikkinchi manzil, port, va uning ustiga qurilgan socket abstraksiyasi.

## Asosiy g'oya

### Port: ilovani tanlash

IP paketni to'g'ri host'ga yetkazadi (3-modul). Host ichida esa o'nlab jarayon tarmoq bilan ishlaydi: web server, ma'lumotlar bazasi, SSH, DNS resolver. Paket qaysi jarayonga tegishli? Buni **port** hal qiladi: TCP va UDP header'lardagi 16 bitli son (0 dan 65535 gacha). Header'da ikkita port bor: **source port** (yuboruvchi ilova) va **destination port** (qabul qiluvchi ilova).

RFC 6335 port raqamlarini uch diapazonga bo'ladi:

| Diapazon | Nomi | Ma'nosi |
|---|---|---|
| 0-1023 | System (well-known) | Standart xizmatlar: 22 SSH, 53 DNS, 80 HTTP, 443 HTTPS. Linux'da bind qilish uchun root yoki `CAP_NET_BIND_SERVICE` kerak |
| 1024-49151 | User (registered) | IANA ro'yxatidagi ilovalar (masalan 5432 PostgreSQL), lekin istalgan dastur ishlata oladi |
| 49152-65535 | Dynamic (private) | Ro'yxatga olinmaydi, mijoz tomon vaqtinchalik portlari uchun mo'ljallangan |

Linux'da mijoz tomon **ephemeral port**ni (vaqtincha port) `net.ipv4.ip_local_port_range` oralig'idan tanlaydi. Kernel hujjatida standart qiymat 32768-60999 deb yozilgan, bu mashinada ham shu. Bu RFC'dagi dynamic diapazondan farq qiladi: RFC tavsiya beradi, Linux o'z oralig'ini ishlatadi. "Privileged" chegarasi (`net.ipv4.ip_unprivileged_port_start`) ham sozlanadi, standarti 1024.

Port faqat protokol ichida mazmunga ega: TCP 8080 va UDP 8080 ikki alohida manzil. Darsdagi tajribada bir jarayon UDP 8080 va TCP 8080 ni birga ochdi, to'qnashuv bo'lmadi.

### Socket va ikki xil rol

**Socket** - ilovaning tarmoq oxirgi nuqtasi: kernel ichidagi obyekt, ilova unga fayl deskriptori orqali murojaat qiladi (56-darsda API batafsil). TCP serverda ikki xil socket bor va ularni aralashtirmaslik muhim:

- **Listening socket** `bind` va `listen` bilan yaratiladi. U faqat yangi ulanish so'rovlarini (SYN) kutadi, ma'lumot tashimaydi. Uning peer manzili yo'q (`ss` da `0.0.0.0:*`).
- **Connected socket** har bir o'rnatilgan ulanish uchun `accept` natijasida yaratiladi. U ma'lumotni tashiydi. Uning local porti listening socket'nikiga teng (masalan 8080), lekin peer IP va port bilan aniqlanadi.

Ya'ni "server 8080 portni ishlatayapti" jumlasi aldamchi: 8080 portda bitta listening va N ta connected socket bor. Bunda connected socket yangi port olmaydi. Tarmoqda ulanishlarni port ajratmaydi, to'liq 5-tuple ajratadi.

### 5-tuple

Ulanishni yagona aniqlaydigan beshlik:

1. protokol (TCP yoki UDP),
2. manba IP,
3. manba port,
4. manzil IP,
5. manzil port.

Server tarafdagi bitta ulanishni oling: (TCP, 192.0.2.10, 49010, 192.0.2.20, 8080). Yana bir mijoz ulansa, uning manba IP yoki manba porti farq qiladi, demak beshlik farq qiladi. Qoida oddiy: ikkita ulanish bir vaqtda bir xil beshlikka ega bo'la olmaydi. Shu sabab server 443 portda million mijozga xizmat qilishi mumkin: manzil tomon o'zgarmaydi, farq manba tomonda.

Teskari tomoni ham shu qoidadan chiqadi. Mijoz bitta server IP:portga ulanayotganda to'rt komponent (protokol, mijoz IP, server IP, server port) o'zgarmaydi, farq faqat manba portda. Ephemeral oraliq 32768-60999 bo'lsa, bitta mijoz IP dan bitta server manzilga bir vaqtda 28232 ga yaqin ulanish ochish mumkin. Bu chegara 62-darsda batafsil, ammo uning kelib chiqishi shu yerda: 5-tuple yagona bo'lishi kerak.

## Chuqurroq: kernel segmentni qanday topadi

### Demultiplexing

Segment kelganda kernel **demultiplexing** qiladi: header'dagi beshlik bo'yicha qaysi socket'ga topshirishni hal qiladi. TCP uchun tartib quyidagicha:

```mermaid
flowchart TD
    A["kelgan segment: src IP, src port, dst IP, dst port"] --> B{"ulangan socket bilan 4 maydon mos?"}
    B -- ha --> C["shu connected socket'ga"]
    B -- yo'q --> D{"SYN va mos listening socket bor?"}
    D -- "ha: aniq IP wildcard'dan ustun" --> E["listener: yangi ulanish boshlanadi"]
    D -- yo'q --> F["RST (UDP bo'lsa ICMP port unreachable)"]
```

Avval mavjud ulanishlar qidiriladi (to'rt maydon mos kelishi kerak, protokol jadvalning o'zidan ma'lum), keyin listener'lar. Mos socket topilmasa, TCP'da RFC 9293 (3.5.2) bo'yicha yopiq holatdagi tomon RST yuboradi: mijoz buni `ECONNREFUSED` sifatida ko'radi. UDP'da ulanish tushunchasi yo'q, shuning uchun kernel ICMP "port unreachable" yuboradi (37 va 21-darslar). Firewall esa paketni jim tashlashi mumkin: bu holda javob umuman kelmaydi va mijoz timeout kutadi. `ECONNREFUSED` va `ETIMEDOUT` ning farqi shu.

UDP demultiplexing soddaroq: ulanmagan UDP socket uchun asosan manzil IP va manzil port yetarli (manba kimligidan qat'i nazar xabar oladi). `connect()` qilingan UDP socket esa faqat o'z peer'idan kelganini oladi.

### Wildcard va aniq IP bilan bind

`bind` ning IP argumenti "qaysi manzilga kelgan paketni olaman" degan ma'noni bildiradi. `0.0.0.0` (IPv6 da `::`) wildcard: hostning hamma manzillari. Aniq IP faqat shu manzil. Ikki socket manzillar qamrovi kesishsa, bir portga bind qila olmaydi. Darsdagi real tajriba (Python, `SO_REUSEPORT`siz):

```text
wildcard after specific: [Errno 98] Address already in use
same specific: [Errno 98] Address already in use
other specific ok
udp 8080 alongside tcp 8080 ok
```

Bu yerda birinchi socket `192.0.2.20:8080` ga bind va listen qilgan edi. `0.0.0.0:8080` kesishadi, ikkinchi marta `192.0.2.20:8080` ham, `127.0.0.1:8080` esa kesishmaydi. Bir portni bir nechta jarayon bilan bo'lishish `SO_REUSEPORT` bilan mumkin: bunda kernel yangi ulanishlarni ular orasida taqsimlaydi (61-dars). Bir xil tajribada ikkala listener `SO_REUSEPORT` bilan ochilganda birinchi ulanishni aniq manzilli listener oldi: aniq mos kelish wildcard'dan ustun. `SO_REUSEADDR` esa boshqa narsa: TIME_WAIT dagi eski ulanishlar bor portga qayta bind qilishga ruxsat beradi (41 va 61-darslar).

Node.js'da:

```ts
import net from "node:net";

const server = net.createServer((sock) => {
  // har connection: yangi socket, local port bir xil, peer farq qiladi
  console.log(sock.localPort, sock.remoteAddress, sock.remotePort);
});
server.on("error", (err: NodeJS.ErrnoException) => {
  if (err.code === "EADDRINUSE") console.error("port band: bind to'qnashuvi");
});
server.listen(8080, "0.0.0.0");
// listen(0): kernel bo'sh portni o'zi tanlaydi; server.address().port bilan o'qiladi
```

## Misol: portlar, socket'lar va 5-tuple laboratoriyada

### Real tizim: ss bilan ko'rish

Ikki network namespace orasidagi veth juftligida (`192.0.2.10` mijoz, `192.0.2.20` server) Python server 8080 da tinglaydi va mijoz uch marta ulanadi:

```bash
ip netns exec l36s ss -tan
```

```text
State  Recv-Q Send-Q Local Address:Port Peer Address:Port Process
LISTEN 0      16           0.0.0.0:8080      0.0.0.0:*           
ESTAB  0      0         192.0.2.20:8080   192.0.2.10:40440       
ESTAB  0      0         192.0.2.20:8080   192.0.2.10:40462       
ESTAB  0      0         192.0.2.20:8080   192.0.2.10:40456       
```

Bitta listening socket (`0.0.0.0:8080`, `Send-Q` ustunida backlog 16) va uchta connected socket: hammasining local porti 8080, farq faqat peer portda. Mijoz portlari 40440-40462 ephemeral oraliqdan. Yopiq portga ulanish urinishi shu muhitda darhol `ConnectionRefusedError(111, 'Connection refused')` berdi.

5-tuple yagonaligini ham kernel'ning o'zidan so'rash mumkin. Mijoz bir xil manba portni (50000) qo'lda bog'lab, ikki marta bir serverga ulandi:

```text
1-chi: 192.0.2.10:50000 -> :8080 ok
2-chi, bir xil 4-tuple: [Errno 99] Cannot assign requested address
3-chi: 192.0.2.10:50000 -> :8081 ok (boshqa dst port)
```

Ikkinchi urinishda beshlik band edi, kernel `EADDRNOTAVAIL` berdi. Uchinchida manzil port boshqa, beshlik ham boshqa: manba portni qayta ishlatish mumkin. Bu mijoz IP ning portlari "tugashi" ham beshlik bo'yicha ekanini ko'rsatadi: portlar bir-biriga bog'liq emas, har (manzil IP, manzil port) uchun alohida sanaladi.

### Simulyator: bitta server portda ko'p ulanish

Endi xuddi shuni simulyatorda ko'ramiz. Ikki mijoz host server'ning 8080 portiga ulanadi (biri uch marta), yana bir urinish tinglovchisi yo'q portga. Modelning ephemeral portlari 49152 dan boshlanadi (RFC 6335 dynamic diapazoni), Linux'nikidan farqli.

```net run
const sim = new net.Sim({ seed: 1 });
const sw = sim.switch("sw");
const srv = sim.host("server", { ip: "192.0.2.20/24" });
const a = sim.host("a", { ip: "192.0.2.10/24" });
const b = sim.host("b", { ip: "192.0.2.11/24" });
sim.connect(srv, sw, { delay: 1 });
sim.connect(a, sw, { delay: 1 });
sim.connect(b, sw, { delay: 1 });

srv.tcp.listen(8080);
const conns = [
  a.tcp.connect("192.0.2.20", 8080),
  a.tcp.connect("192.0.2.20", 8080),
  a.tcp.connect("192.0.2.20", 8080),
  b.tcp.connect("192.0.2.20", 8080),   // b ning ham birinchi ephemeral porti 49152
  a.tcp.connect("192.0.2.20", 9999),   // tinglovchi yo'q
];
sim.run({ until: 100 });

const rows = [...srv.tcp.conns.values()].map((c) => ({
  local: `${c.localIp}:${c.localPort}`, peer: `${c.remoteIp}:${c.remotePort}`, state: c.state,
}));
net.table(rows);
net.table(conns.map((c) => ({ client: `${c.localIp}:${c.localPort}`, server_port: c.remotePort, holat: c.state })));
```

```text
 local           | peer             | state
-----------------+------------------+-------------
 192.0.2.20:8080 | 192.0.2.10:49152 | ESTABLISHED
 192.0.2.20:8080 | 192.0.2.11:49152 | ESTABLISHED
 192.0.2.20:8080 | 192.0.2.10:49153 | ESTABLISHED
 192.0.2.20:8080 | 192.0.2.10:49154 | ESTABLISHED
 client           | server_port | holat
------------------+-------------+-------------
 192.0.2.10:49152 | 8080        | ESTABLISHED
 192.0.2.10:49153 | 8080        | ESTABLISHED
 192.0.2.10:49154 | 8080        | ESTABLISHED
 192.0.2.11:49152 | 8080        | ESTABLISHED
 192.0.2.10:49155 | 9999        | CLOSED
```

Server jadvalida to'rtta ulanish bor, hammasining local porti 8080. Ikki mijozning manba porti 49152 bir xil (a va b alohida host'lar, ularning portlari bog'liq emas), lekin IP farq qiladi, demak beshlik ham farq qiladi. Beshinchi urinish (9999 port) `CLOSED` da qoldi: server tarafda hech narsa saqlanmadi, kernel RST yubordi. Bu `ECONNREFUSED` ning o'zi.

### NAT ortida: portni almashtirish

Ikki pod bir xil manba port bilan bitta serverga ulanganda nima bo'ladi? NAT (23-dars) manba IP va portni almashtiradi: tashqi dunyo uchun ikkalasi bitta public IP dan chiqadi, shuning uchun beshlikdagi farq manba portda bo'lishi kerak.

```net run
const sim = new net.Sim({ seed: 1 });
const h1 = sim.host("pod1", { ip: "10.0.0.11/24", gateway: "10.0.0.1" });
const h2 = sim.host("pod2", { ip: "10.0.0.12/24", gateway: "10.0.0.1" });
const sw = sim.switch("sw");
const nat = sim.nat("nat", { publicIp: "203.0.113.1" });
const srv = sim.host("api", { ip: "203.0.113.10/24", gateway: "203.0.113.1" });
sim.connect(h1, sw, { delay: 1 });
sim.connect(h2, sw, { delay: 1 });
sim.connect(nat, sw, { delay: 1 }, { a: "10.0.0.1/24" });
sim.connect(nat, srv, { delay: 5 }, { a: "203.0.113.1/24" });

srv.tcp.listen(443);
// ikkala pod ham manba portni qo'lda 50000 qilib oldi
h1.tcp.connect("203.0.113.10", 443, { srcPort: 50000 });
h2.tcp.connect("203.0.113.10", 443, { srcPort: 50000 });
sim.run({ until: 200 });

console.log("server ko'rgan 5-tuple'lar (TCP):");
net.table([...srv.tcp.conns.values()].map((c) => ({ local: `${c.localIp}:${c.localPort}`, peer: `${c.remoteIp}:${c.remotePort}` })));
console.log("NAT jadvali:");
net.table(nat.natTable());
```

```text
server ko'rgan 5-tuple'lar (TCP):
 local            | peer
------------------+-------------------
 203.0.113.10:443 | 203.0.113.1:61000
 203.0.113.10:443 | 203.0.113.1:61001
NAT jadvali:
 proto | inside          | outside           | idleMs
-------+-----------------+-------------------+--------
 tcp   | 10.0.0.11:50000 | 203.0.113.1:61000 | 180
 tcp   | 10.0.0.12:50000 | 203.0.113.1:61001 | 180
```

Server `10.0.0.11` va `10.0.0.12` ni umuman ko'rmaydi: u ikki ulanishni `203.0.113.1:61000` va `203.0.113.1:61001` deb ko'radi. NAT jadvali ichki beshlikni tashqi beshlikka bog'laydi. Bu NAT'ning narxi ham: har ulanish NAT'ning tashqi port zaxirasidan bitta port yeydi va zaxira tugasa yangi ulanishlar ochilmaydi (23 va 62-darslar).

### Mashq: segmentni socket'ga yo'naltirish

`lookup` funksiyasini yozing: socket jadvali va kelgan paket berilganda kernel qaysi socket'ni tanlashini aniqlasin. Starter hozir faqat portga qaraydi, shuning uchun ulangan socket segmentini listener'ga yuboradi.

```net run
type Sock = { name: string; kind: "listen" | "estab"; ip: string; port: number; peerIp?: string; peerPort?: number };
type Pkt = { src: string; sport: number; dst: string; dport: number; syn: boolean };

// Kelgan paketni qaysi socket oladi? Socket nomini yoki "RST" ni qaytaring.
function lookup(socks: Sock[], p: Pkt): string {
  // TODO: 1) ulangan (estab) socket: to'rtala maydon mos kelishi kerak;
  //       2) aks holda faqat SYN uchun listener: aniq IP wildcard "0.0.0.0" dan ustun;
  //       3) hech narsa topilmasa "RST".
  const l = socks.find((s) => s.kind === "listen" && s.port === p.dport);
  return l ? l.name : "RST";
}

const table: Sock[] = [
  { name: "listener", kind: "listen", ip: "0.0.0.0", port: 8080 },
  { name: "conn-1", kind: "estab", ip: "192.0.2.20", port: 8080, peerIp: "192.0.2.10", peerPort: 50000 },
];
console.log(lookup(table, { src: "192.0.2.10", sport: 50000, dst: "192.0.2.20", dport: 8080, syn: false }));
console.log(lookup(table, { src: "192.0.2.10", sport: 50001, dst: "192.0.2.20", dport: 8080, syn: true }));
console.log(lookup(table, { src: "192.0.2.10", sport: 50001, dst: "192.0.2.20", dport: 9999, syn: true }));
```

```net test
const L = (name: string, ip: string, port: number): Sock => ({ name, kind: "listen", ip, port });
const E = (name: string, ip: string, port: number, peerIp: string, peerPort: number): Sock => ({ name, kind: "estab", ip, port, peerIp, peerPort });
const P = (src: string, sport: number, dst: string, dport: number, syn = false): Pkt => ({ src, sport, dst, dport, syn });
const base = [L("any", "0.0.0.0", 443), E("c1", "203.0.113.5", 443, "198.51.100.7", 50000), E("c2", "203.0.113.5", 443, "198.51.100.7", 50001)];

check("ulangan ulanish segmenti o'z socket'iga boradi", () => lookup(base, P("198.51.100.7", 50000, "203.0.113.5", 443)) === "c1");
check("noma'lum peer'dan SYN listener'ga boradi", () => lookup(base, P("198.51.100.8", 50000, "203.0.113.5", 443, true)) === "any");
check("aniq IP li listener wildcard'dan ustun", () => lookup([L("any", "0.0.0.0", 80), L("spec", "203.0.113.5", 80)], P("198.51.100.7", 40000, "203.0.113.5", 80, true)) === "spec");
check("boshqa IP ga kelgan SYN wildcard'ga boradi", () => lookup([L("any", "0.0.0.0", 80), L("spec", "203.0.113.5", 80)], P("198.51.100.7", 40000, "203.0.113.6", 80, true)) === "any");
check("tinglovchi yo'q port: RST", () => lookup(base, P("198.51.100.7", 50000, "203.0.113.5", 444, true)) === "RST");
check("ulanishsiz oddiy segment listener'ga emas: RST", () => lookup(base, P("198.51.100.9", 50000, "203.0.113.5", 443, false)) === "RST");
```

Starter birinchi so'rovda `listener` qaytaradi, lekin segment `50000` portli mavjud ulanishga tegishli: ulangan socket'ni oldin tekshirish kerak. Aniq IP wildcard'dan ustunligini va SYN bo'lmagan segmentga listener javob bermasligini ham hisobga oling.

## Qachon qo'llamaslik kerak

- **"Port - ilova identifikatori" tasavvuri.** Port faqat host ichida ilovani tanlaydi va faqat beshlik ichida mazmunga ega. Bir portda minglab ulanish ishlashi normal. "Portni band qilgan jarayon" deganda odatda listening socket nazarda tutiladi, connected socket'lar yangi port yemaydi.
- **Portni xavfsizlik chegarasi deb bilish.** "Faqat 443 ochiq" firewall qoidasi, protokol xususiyati emas. Non-standart portda ishlayotgan SSH ham SSH. Portga qarab ilovani aniqlash gumon, kafolat emas.
- **`0.0.0.0` bilan hamma joyga bind qilish.** Ichki admin API'ni wildcard'ga bog'lasangiz u tashqi interfeysdan ham ochiladi. Faqat kerakli manzilga (`127.0.0.1` yoki ichki interfeys IP) bind qiling. Boshqa tomondan, ikki jarayon bir xil portni aniq IP lar bilan bo'lishishi mumkin, wildcard bilan esa bo'lishmaydi.
- **Server tomon "port tugashi".** 65535 ta portdan ortiq ulanish bo'lmaydi degan tasavvur noto'g'ri: server tomon cheklovi xotira, fayl deskriptorlar va CPU. Port cheklovi mijoz tomonda, bitta (mijoz IP, server IP, server port) uchun. Load balancer ortidagi backend'ga ulanayotgan proxy aynan shu chegaraga urilishi mumkin.
- **Manba portni qo'lda bog'lash (`bind` mijozda).** Ba'zi dasturlar mijoz socket'ni aniq portga bog'laydi. Bu 5-tuple to'qnashuvi va TIME_WAIT bilan muammo beradi; imkoni bo'lsa kernel tanlasin.

## Production'da

- Qaysi jarayon qaysi portni tinglayapti: `ss -ltnp` (TCP) va `ss -lunp` (UDP). `Local Address` ustunida `0.0.0.0` yoki `*` bo'lsa servis hamma interfeysdan ochiq.
- Berilgan portdagi ulanishlar: `ss -tan 'sport = :443'`. Holat bo'yicha sanash: `ss -tan | awk 'NR>1 {c[$1]++} END {for (s in c) print s, c[s]}'`. `ss -s` umumiy hisobni beradi.
- Mijoz tomon portlari: `sysctl net.ipv4.ip_local_port_range`. Bitta server manzilga ko'p ulanish ochadigan servis (proxy, scraper) uchun shu oraliq va bitta manzildagi ulanishlar soni (`ss -tan dst 203.0.113.10 and dport = 443`) birga kuzatiladi (62-dars).
- `EADDRINUSE` chiqsa: `ss -ltnp 'sport = :8080'` kim tinglayotganini ko'rsatadi. Wildcard va aniq IP kesishishini unutmang.
- `ECONNREFUSED` darhol, `ETIMEDOUT` esa uzoq kutishdan keyin: birinchisi "u yerda host bor, port yopiq", ikkinchisi "javob kelmayapti" (firewall, yo'l, host o'chiq). Bunday xatolarning to'liq tahlili 63-darsda.

## Xulosa

- Port - TCP va UDP header'dagi 16 bitli son; RFC 6335 uch diapazon beradi, Linux mijoz portlarini standart 32768-60999 dan tanlaydi.
- Socket - ilovaning oxirgi nuqtasi. Serverda bitta listening socket va har ulanishga alohida connected socket bor, ularning local porti bir xil.
- Ulanishni 5-tuple (protokol, manba IP, manba port, manzil IP, manzil port) yagona aniqlaydi. Ikki ulanish bir xil beshlikka ega bo'la olmaydi.
- Kernel kelgan segmentni avval ulangan socket'lar, keyin listener'lar bo'yicha topadi, aniq IP wildcard'dan ustun. Mos socket yo'q bo'lsa TCP RST yuboradi, UDP uchun ICMP port unreachable qaytadi.
- Port cheklovi mijoz tomonda: bitta server manzilga ulanishlar soni ephemeral oraliq hajmi bilan chegaralanadi. NAT ortida ham 5-tuple farq qilishi uchun manba port almashtiriladi.
