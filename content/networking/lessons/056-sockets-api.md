---
n: 56
slug: sockets-api
title: "Berkeley sockets API: socket, bind, listen, accept, connect"
summary: "Ilova tarmoq bilan operatsion tizim chaqiruvlari orqali gaplashadi: socket, bind, listen, accept, connect. Socket file descriptor ekani, listening socket va connected socket farqi, accept nega yangi descriptor qaytarishi, handshake'ni kernel bajarishi, blocking va non-blocking rejimda connect va accept xatti-harakati. Real strace chiqishi (Python server va klient), ss bilan LISTEN va ESTAB juftligi, EADDRINUSE va ECONNREFUSED, simulyatorda listen/connect va bitta portdagi ko'p ulanish, strace logini o'qish mashqi."
duration: 45
sources:
  - id: unp
    note: "Elementary TCP Sockets bobi: TCP klient va server uchun socket, connect, bind, listen, accept chaqiruvlarining tartibi va rollari (kitob fon manbasi sifatida, matni shu mashinada tekshirilmagan)"
  - id: man-socket7
    note: "socket(7) Linux socket interfeysi: sockfd = socket(family, type, protocol), SO_ERROR (kutilayotgan xatoni olish va tozalash)"
  - id: man-tcp7
    note: "tcp(7): TCP socket'ning Linux parametrlari (tcp_syn_retries, tcp_max_syn_backlog, tcp_abort_on_overflow); listen(2), accept(2), connect(2), bind(2) man sahifalari bilan birga o'qildi"
quiz:
  - q: "Server `listen(8080)` qilgan va uchta mijoz ulangan, server har biri uchun `accept()` chaqirgan. Serverda nechta socket bor va ularning lokal porti qanday?"
    options:
      - "Bitta socket: accept() har safar shu socket'ni qaytaradi, mijozlar undagi turli oqimlar"
      - "Uchta socket, har biri o'zining yangi porti bilan (8081, 8082, 8083)"
      - "To'rtta socket: bitta listening va uchta connected, hammasining lokal porti 8080"
      - "Uchta connected socket; listening socket accept'dan keyin yopiladi"
    answer: 2
    explain: "accept() yangi file descriptor qaytaradi: u ulangan (connected) socket, lokal porti 8080 bo'lib qoladi. Ulanishlar bir-biridan 5-tuple (mijozning IP va porti) bilan ajraladi. Listening socket ochiq qoladi va keyingi mijozlarni qabul qiladi. Har ulanishga yangi port berilmaydi, shuning uchun 8081 variant noto'g'ri."
  - q: "Yangi versiyani deploy qilganda `Error: listen EADDRINUSE: address already in use :::8080` chiqdi. Eng ehtimoliy sabab nima?"
    options:
      - "Shu portda boshqa socket (odatda eski jarayon) LISTEN holatida turibdi"
      - "Port'da TIME_WAIT holatidagi ulanishlar bor, kernel ularni 60 soniya tozalamaguncha bind qilib bo'lmaydi"
      - "Server ulanishlar soni limitiga yetgan"
      - "Klientlar hali ulanmagan, shuning uchun port band emas"
    answer: 0
    explain: "EADDRINUSE bind() yoki listen() da paydo bo'ladi, agar shu manzilda boshqa socket tinglayotgan bo'lsa. Node'da server socket'lari SO_REUSEADDR bilan ochiladi, shuning uchun TIME_WAIT holatidagi eski ulanishlar bind'ga to'sqinlik qilmaydi. Limit bilan bu xato bog'liq emas."
  - q: "`strace` da klient uchun `connect(3, {...port 9056...}, 16) = -1 EINPROGRESS (Operation now in progress)` ko'rinadi. Bu nimani bildiradi?"
    options:
      - "Server ulanishni rad etdi: klient socket'ni yopib, ulanishni qaytadan boshlashi kerak"
      - "Handshake boshlandi, socket non-blocking; natija keyin SO_ERROR bilan tekshiriladi"
      - "Tarmoqqa yo'l topilmadi: SYN yuborilmagan va ulanish bu socket'da o'rnatilmaydi"
      - "Bu socket'da connect() oldinroq chaqirilgan va kernel ikkinchi chaqiruvni rad etdi"
    answer: 1
    explain: "Non-blocking socket'da connect() handshake tugashini kutmaydi va -1 EINPROGRESS qaytaradi. Bu xato emas: ilova socket'ni poll/epoll bilan yozish uchun kuzatadi, tayyor bo'lgach `getsockopt(SO_ERROR)` natijasi 0 bo'lsa ulanish o'rnatilgan. Rad etish ECONNREFUSED bilan ko'rinadi."
  - q: "Mijoz `connect()` dan muvaffaqiyatli qaytdi va ma'lumot yubordi, server ilovasi esa hali `accept()` chaqirmagan. Nima sodir bo'ldi?"
    options:
      - "Handshake accept() chaqirilganda tugaydi, shuning uchun connect() aslida qaytmagan"
      - "Ma'lumot yo'qoladi: accept() gacha server tomonda ulanish uchun socket mavjud emas"
      - "Kernel ma'lumotni accept() kutmasdan ilovaga signal orqali to'g'ridan yetkazadi"
      - "Handshake'ni kernel tugatgan: ulanish accept queue'da, ma'lumot qabul buferida kutadi"
    answer: 3
    explain: "Handshake'ni kernel bajaradi, accept() esa tayyor ulanishni navbatdan olib, unga file descriptor beradi. Shuning uchun mijoz tomonda connect() muvaffaqiyatli bo'ladi va ma'lumot ketadi, server ilovasi esa uni o'qish uchun avval accept() qilishi kerak. Tayyor ulanishlar navbati 57-darsda batafsil."
  - q: "Mijoz kodi `bind()` chaqirmagan, lekin `getsockname()` lokal port 44162 ekanini ko'rsatdi. Portni kim tanlagan?"
    options:
      - "Server accept() paytida mijozga port beradi"
      - "Router NAT orqali port tayinlaydi"
      - "Kernel connect() paytida ephemeral port oralig'idan tanlagan"
      - "Node.js yoki Python runtime'i o'zining ichki generatori bilan tanlagan"
    answer: 2
    explain: "bind() chaqirilmagan socket uchun kernel connect() paytida bo'sh lokal portni `ip_local_port_range` oralig'idan tanlaydi. Server portni tayinlamaydi (u faqat mijoz portini ko'radi), runtime ham tanlamaydi. NAT bo'lsa tashqi port boshqacha bo'lishi mumkin, lekin mijozning o'z socket'idagi port kerneldan."
  - q: "Ikki xil muammo: (a) `connect()` bir zumda `ECONNREFUSED` bilan qaytdi, (b) `connect()` ikki daqiqadan ortiq osilib turib `ETIMEDOUT` bilan tugadi. Ikkala holat nimani anglatadi?"
    options:
      - "(a) portda hech kim tinglamayapti, RST keldi; (b) SYN'ga umuman javob kelmadi"
      - "(a) server o'chiq yoki tarmoqda yo'q; (b) server ishlayapti, lekin juda band"
      - "(a) va (b) bir xil hodisa: ikkalasida ham server SYN'ga hech qanday javob bermagan"
      - "(a) firewall DROP SYN'ni jim tashlagan; (b) port yopiq va RST kechikib kelgan"
    answer: 0
    explain: "RST faqat manzil host'i ishlayotgan va paket yetib borgan holda keladi: ECONNREFUSED tez qaytadi. SYN'ga hech narsa kelmasa (host o'chiq, firewall DROP, marshrut yo'q) kernel SYN'ni `tcp_syn_retries` marta qayta yuboradi va oxirida ETIMEDOUT beradi (standart sozlamada 131 soniya atrofida). Firewall DROP aynan uzoq osilib turishni beradi, darhol rad etishni emas."
  - q: "Nega `ss -ltn` da LISTEN qatori uchun Recv-Q 0 va Send-Q 16, ESTAB qatorida esa Recv-Q 6 bo'lishi normal?"
    options:
      - "Ikkalasida ham ular bayt hisoblagichi: 6 bayt o'qilmagan, 16 bayt yuborilmagan"
      - "LISTEN'da Send-Q backlog chegarasi, ESTAB'da Recv-Q ilova o'qimagan baytlar"
      - "Recv-Q har qatorda ulanishlar soni, Send-Q esa shu socket'dagi portlar soni"
      - "Bu ustunlar ESTAB uchun mo'ljallangan, LISTEN qatoridagi qiymatlar tasodifiy"
    answer: 1
    explain: "LISTEN socket'da Send-Q listen(backlog) qiymati (kernel somaxconn bilan cheklaganidan keyin), Recv-Q esa accept() kutayotgan ulanishlar soni. ESTAB socket'da Recv-Q ilova o'qimagan baytlar, Send-Q yuborilgan, lekin tasdiqlanmagan baytlar. Bir xil nomli ustunlar holatga qarab turli ma'no beradi (57-darsda batafsil)."
task:
  title: "strace logini o'qish"
  prompt: |
    `summarize(trace)` funksiyasini yozing. U `strace -e trace=network` chiqishini (bir nechta qator, matn) tahlil qiladi va jarayonning rolini aniqlaydi.

    - `role`: logda `listen(` chaqiruvi bo'lsa `"server"`, aks holda `"client"`.
    - `port`: `bind(` (server) yoki `connect(` (klient) qatoridagi `sin_port=htons(N)` dan N. Topilmasa 0.
    - `accepted`: muvaffaqiyatli tugagan `accept` yoki `accept4` chaqiruvlari soni (qaytish qiymati 0 yoki undan katta). `-1 EAGAIN` kabi xatolar hisobga olinmaydi.
    - `error`: `connect(` qatori `= -1 ECONNREFUSED (...)` kabi haqiqiy xato bilan tugagan bo'lsa shu xato nomi. Non-blocking socket'dagi `EINPROGRESS` xato emas: u holda bo'sh satr.

    Log qatorlari oldida `-f` bilan olingan jarayon raqami (pid) bo'lishi mumkin. Testlar shu mashinada olingan real loglar va ulardan yasalgan variantlar ustida ishlaydi.
  lang: ts
  starter: |
    type Summary = { role: "server" | "client"; port: number; accepted: number; error: string };

    const serverLog = `
    socket(AF_INET, SOCK_STREAM|SOCK_CLOEXEC, IPPROTO_IP) = 3
    setsockopt(3, SOL_SOCKET, SO_REUSEADDR, [1], 4) = 0
    bind(3, {sa_family=AF_INET, sin_port=htons(9056), sin_addr=inet_addr("127.0.0.1")}, 16) = 0
    listen(3, 16)                           = 0
    accept4(3, {sa_family=AF_INET, sin_port=htons(44162), sin_addr=inet_addr("127.0.0.1")}, [16], SOCK_CLOEXEC) = 4
    recvfrom(4, "ping", 100, 0, NULL, NULL) = 4
    accept4(3, {sa_family=AF_INET, sin_port=htons(44170), sin_addr=inet_addr("127.0.0.1")}, [16], SOCK_CLOEXEC) = 4`;

    const refusedLog = `
    socket(AF_INET, SOCK_STREAM|SOCK_CLOEXEC, IPPROTO_IP) = 3
    connect(3, {sa_family=AF_INET, sin_port=htons(9056), sin_addr=inet_addr("127.0.0.1")}, 16) = -1 ECONNREFUSED (Connection refused)`;

    function summarize(trace: string): Summary {
      const lines = trace.trim().split("\n");
      const role = lines.some((l) => l.includes("listen(")) ? "server" : "client";
      // TODO: port (bind yoki connect qatoridan), accepted (muvaffaqiyatli accept/accept4), error (connect xatosi nomi)
      return { role, port: 0, accepted: 0, error: "" };
    }

    console.log(summarize(serverLog));
    console.log(summarize(refusedLog));
  solution: |
    type Summary = { role: "server" | "client"; port: number; accepted: number; error: string };

    const serverLog = `
    socket(AF_INET, SOCK_STREAM|SOCK_CLOEXEC, IPPROTO_IP) = 3
    setsockopt(3, SOL_SOCKET, SO_REUSEADDR, [1], 4) = 0
    bind(3, {sa_family=AF_INET, sin_port=htons(9056), sin_addr=inet_addr("127.0.0.1")}, 16) = 0
    listen(3, 16)                           = 0
    accept4(3, {sa_family=AF_INET, sin_port=htons(44162), sin_addr=inet_addr("127.0.0.1")}, [16], SOCK_CLOEXEC) = 4
    recvfrom(4, "ping", 100, 0, NULL, NULL) = 4
    accept4(3, {sa_family=AF_INET, sin_port=htons(44170), sin_addr=inet_addr("127.0.0.1")}, [16], SOCK_CLOEXEC) = 4`;

    const refusedLog = `
    socket(AF_INET, SOCK_STREAM|SOCK_CLOEXEC, IPPROTO_IP) = 3
    connect(3, {sa_family=AF_INET, sin_port=htons(9056), sin_addr=inet_addr("127.0.0.1")}, 16) = -1 ECONNREFUSED (Connection refused)`;

    function summarize(trace: string): Summary {
      const lines = trace.trim().split("\n");
      const role = lines.some((l) => l.includes("listen(")) ? "server" : "client";
      const portLine = lines.find((l) => /\b(bind|connect)\(/.test(l));
      const port = Number(portLine?.match(/sin_port=htons\((\d+)\)/)?.[1] ?? 0);
      // muvaffaqiyatli accept: qator manfiy bo'lmagan son bilan tugaydi
      const accepted = lines.filter((l) => /\baccept4?\(.*\)\s+= \d+\s*$/.test(l)).length;
      const connErr = lines.map((l) => l.match(/\bconnect\(.*\)\s+= -1 (E[A-Z]+)/)?.[1]).find((e) => e && e !== "EINPROGRESS");
      return { role, port, accepted, error: connErr ?? "" };
    }

    console.log(summarize(serverLog));
    console.log(summarize(refusedLog));
  solutionNotes: |
    - Rolni `listen(` borligidan aniqlaymiz: faqat passive socket listen chaqiradi, klient esa hech qachon.
    - Port `bind` (server) yoki `connect` (klient) qatoridan olinadi. Ikkala qatorda ham manzil `sin_port=htons(N)` ko'rinishida, shuning uchun bitta regex yetadi. Pid prefiksi regex'ga xalaqit bermaydi, chunki biz qator boshiga bog'lanmaymiz.
    - `accepted` ni sanashda qatorning oxiriga qaraymiz: muvaffaqiyatli accept `= 4` kabi manfiy bo'lmagan son bilan tugaydi, xato esa `= -1 EAGAIN (...)`. Faqat `accept` so'zini sanasak, non-blocking server logida xatolar ham hisobga kirib ketadi.
    - `EINPROGRESS` ni xato deb hisoblamaslik muhim: non-blocking connect har doim shu bilan boshlanadi va natija keyinroq `SO_ERROR` orqali olinadi. Haqiqiy rad etish yoki timeout alohida nom bilan ko'rinadi.
  checklist:
    - "Rol `listen(` chaqiruvi bo'yicha aniqlanadi"
    - "Port bind yoki connect qatoridagi `htons(N)` dan olinadi"
    - "Faqat muvaffaqiyatli accept/accept4 sanaladi (`= -1` hisobga olinmaydi)"
    - "EINPROGRESS xato sifatida qaytarilmaydi, ECONNREFUSED qaytariladi"
---

## Muammo

Yangi versiyani deploy qilasiz va jarayon `Error: listen EADDRINUSE: address already in use :::8080` bilan yiqiladi. Boshqa safar API gateway loglarida `connect ECONNREFUSED 10.0.1.5:8080`, uchinchi safar esa so'rov ikki daqiqa osilib turib `ETIMEDOUT` bilan tugaydi. Uchala xato ham "tarmoq muammosi" deb ataladi, lekin ular uch xil joydan keladi va uch xil narsani bildiradi.

Bu xatolarni ajratish uchun Node.js'ning `net.createServer` va `net.connect` chaqiruvlari ostida nima borligini bilish kerak. Ularning ostida ilova va operatsion tizim yadrosi (kernel) orasidagi bir necha oddiy chaqiruv turadi: **Berkeley sockets API**. Node.js, Python, Go, Java, nginx, PostgreSQL, hammasi tarmoq bilan shu chaqiruvlar orqali gaplashadi. Kutubxonalar ularni o'rab oladi, lekin xato nomlari (`EADDRINUSE`, `ECONNREFUSED`, `ETIMEDOUT`) va ularning ma'nosi to'g'ridan-to'g'ri shu chaqiruvlardan keladi.

## Asosiy g'oya

### Socket - file descriptor

**Socket** - ilovaning tarmoq oxirgi nuqtasi. Unix tizimlarida u oddiy fayl kabi **file descriptor** (butun son, masalan `3`) bilan ifodalanadi: jarayon `socket()` chaqirganda kernel ichida socket obyekti yaratadi va jarayonga uning raqamini beradi. Keyingi hamma chaqiruv (`bind`, `listen`, `connect`, `read`, `write`, `close`) shu raqam bilan ishlaydi. Shuning uchun `ulimit -n` (ochiq descriptor'lar limiti) tarmoq ulanishlari sonini ham cheklaydi: "too many open files" xatosi ko'pincha fayllar emas, socket'lar tugagani haqida.

`socket()` chaqirilganda uch narsa tanlanadi: manzillar oilasi (`AF_INET` - IPv4), turi (`SOCK_STREAM` - TCP kabi oqim, `SOCK_DGRAM` - UDP kabi datagram) va protokol. Hozircha yaratilgan socket hech qayerga bog'lanmagan va hech kim bilan gaplashmaydi.

### Server va klient chaqiruvlari

Server (passive tomon) to'rt qadam bajaradi:

1. `socket()` - socket yaratadi.
2. `bind()` - socket'ni lokal manzilga (IP va port) bog'laydi.
3. `listen()` - socket'ni "ulanishlarni qabul qiladi" holatiga o'tkazadi va kutayotgan ulanishlar navbati uzunligini (`backlog`) beradi.
4. `accept()` - tayyor ulanishni navbatdan oladi va **yangi** descriptor qaytaradi.

Klient (active tomon) ikki qadam bajaradi: `socket()` va `connect()`. Keyin ikki tomon `read`/`write` (yoki `recv`/`send`) bilan ma'lumot almashadi va `close()` bilan tugatadi.

```mermaid
sequenceDiagram
    participant S as "Server ilovasi"
    participant KS as "Server kernel"
    participant KC as "Klient kernel"
    participant C as "Klient ilovasi"
    S->>KS: "socket, bind, listen"
    C->>KC: "socket, connect"
    KC->>KS: "SYN"
    KS->>KC: "SYN-ACK"
    KC->>KS: "ACK"
    KC-->>C: "connect() qaytdi"
    S->>KS: "accept()"
    KS-->>S: "yangi descriptor"
    C->>S: "write / read"
```

Diagrammadagi muhim nuqta: handshake'ni (SYN, SYN-ACK, ACK) ikki tomonning **kernel**'i bajaradi. Klient `connect()` dan handshake tugagach qaytadi, server ilovasi esa shu paytda hali `accept()` chaqirmagan bo'lishi mumkin. `accept()` handshake o'tkazmaydi: u kernel allaqachon o'rnatib bo'lgan ulanishni navbatdan olib, ilovaga beradi. Bu navbat 57-darsda batafsil.

### Listening socket va connected socket

Server tomonda ikki xil socket bor va ularni adashtirmaslik muhim:

- **Listening socket** - `listen()` chaqirilgan socket. U ma'lumot tashimaydi, faqat yangi ulanishlarni qabul qiladi. Bitta bo'ladi va server ishlaguncha ochiq turadi.
- **Connected socket** - `accept()` qaytargan descriptor. Har mijoz uchun bittadan, ma'lumot shu orqali o'qiladi va yoziladi.

Bu ikki socket bir xil lokal portga ega. Mijozlar sonidan qat'i nazar, server faqat bitta port (`8080`) ishlatadi: ulanishlar bir-biridan to'rtlik (lokal IP, lokal port, masofadagi IP, masofadagi port) bilan ajraladi. Bu **5-tuple** (protokol bilan birga) mavzusi, 36-darsda batafsil. Klient tomonda `bind()` odatda chaqirilmaydi: kernel `connect()` paytida bo'sh lokal portni o'zi tanlaydi (62-darsda ephemeral port).

## Chuqurroq: har chaqiruv nima qiladi va qanday yiqiladi

| Chaqiruv | Kim chaqiradi | Kernel nima qiladi | Tipik xato |
|---|---|---|---|
| `socket()` | ikkalasi | socket obyekti va descriptor yaratadi | `EMFILE` (descriptor limiti) |
| `bind()` | server (klient ixtiyoriy) | socket'ga lokal IP va port biriktiradi | `EADDRINUSE`, `EACCES` (imtiyozli port, root emas) |
| `listen()` | server | LISTEN holatiga o'tkazadi, navbatni yaratadi | `EADDRINUSE` |
| `accept()` | server | tayyor ulanishni olib, yangi descriptor beradi | `EAGAIN` (non-blocking, navbat bo'sh), `EMFILE` |
| `connect()` | klient | SYN yuboradi, handshake tugashini kutadi | `ECONNREFUSED`, `ETIMEDOUT`, `EINPROGRESS` |

### EADDRINUSE

`bind()` yoki `listen()` `EADDRINUSE` qaytaradi, agar shu manzilda boshqa socket allaqachon tinglayotgan bo'lsa. Deploy paytida eng keng tarqalgan sabab: eski jarayon hali tugamagan. Eski jarayonning TIME_WAIT holatidagi ulanishlari esa to'siq emas: Node.js har server socket'ni `SO_REUSEADDR` bilan ochadi (61-darsda batafsil). Shuning uchun xato chiqsa, avval `ss -ltnp 'sport = :8080'` bilan portni kim tinglayotganini ko'ring.

### ECONNREFUSED va ETIMEDOUT

`connect()` ikki xil yo'l bilan yiqiladi va ular tashxis uchun juda foydali. Agar manzil host'iga paket yetib borsa, lekin portda hech kim tinglamasa, host `RST` qaytaradi va `connect()` bir zumda `ECONNREFUSED` bilan tugaydi. Agar SYN'ga umuman javob kelmasa (host o'chiq, firewall paketni jim tashlayapti, marshrut yo'q), kernel SYN'ni qayta yuboradi. Linux'da `tcp_syn_retries` standart qiymati 6 va kernel hujjatiga ko'ra bu urinishning oxirgi qayta yuborilishidan keyin umumiy timeout 131 soniya (`tcp_syn_linear_timeouts` 4 bo'lganda). Shundan keyin `connect()` `ETIMEDOUT` qaytaradi. Demak "tez rad etish" va "uzoq osilish" bir xil muammo emas: birinchisida host javob beryapti, ikkinchisida paketlar yo'lda yo'qolyapti. Bu xatolar tahlili 63-darsda.

### Blocking va non-blocking

Standart holatda socket **blocking**: `accept()` navbat bo'sh bo'lsa thread'ni to'xtatib kutadi, `connect()` handshake tugaguncha kutadi, `read()` ma'lumot kelguncha kutadi. Socket'ni **non-blocking** qilish (`SOCK_NONBLOCK` yoki `O_NONBLOCK`) chaqiruvlarni kutmaydigan qiladi: `accept()` navbat bo'sh bo'lsa `EAGAIN` qaytaradi, `connect()` `EINPROGRESS` qaytaradi va handshake fonda davom etadi. `connect()` ning tugashini socket yozishga tayyor bo'lganda `SO_ERROR` ni o'qib bilamiz: 0 bo'lsa ulanish o'rnatilgan, aks holda u xato kodini beradi. Qachon socket tayyor bo'lishini bilish mexanizmi (select, poll, epoll) 58-darsda, Node.js buni qanday ishlatishi 59-darsda.

## Misol: real chaqiruvlar va simulyator

### strace bilan real chaqiruvlar

Python `socket` moduli chaqiruvlarni kernel'ga deyarli o'zgartirmasdan uzatadi, shuning uchun `strace` bilan ularni to'g'ridan-to'g'ri ko'rish mumkin. Server ikkita mijozni qabul qilib, har biriga `pong:` qo'shib qaytaradi:

```python
import socket
s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
s.bind(("127.0.0.1", 9056))
s.listen(16)
for _ in range(2):
    c, addr = s.accept()
    data = c.recv(100)
    c.sendall(b"pong:" + data)
    c.close()
s.close()
```

```bash
strace -e trace=network -o srv.trace python3 srv.py &
python3 cli.py; python3 cli.py     # ikki mijoz: connect, send "ping", recv
cat srv.trace
```

```text
socket(AF_INET, SOCK_STREAM|SOCK_CLOEXEC, IPPROTO_IP) = 3
setsockopt(3, SOL_SOCKET, SO_REUSEADDR, [1], 4) = 0
bind(3, {sa_family=AF_INET, sin_port=htons(9056), sin_addr=inet_addr("127.0.0.1")}, 16) = 0
listen(3, 16)                           = 0
accept4(3, {sa_family=AF_INET, sin_port=htons(44162), sin_addr=inet_addr("127.0.0.1")}, [16], SOCK_CLOEXEC) = 4
getsockname(4, {sa_family=AF_INET, sin_port=htons(9056), sin_addr=inet_addr("127.0.0.1")}, [128 => 16]) = 0
recvfrom(4, "ping", 100, 0, NULL, NULL) = 4
sendto(4, "pong:ping", 9, 0, NULL, 0)   = 9
accept4(3, {sa_family=AF_INET, sin_port=htons(44170), sin_addr=inet_addr("127.0.0.1")}, [16], SOCK_CLOEXEC) = 4
getsockname(4, {sa_family=AF_INET, sin_port=htons(9056), sin_addr=inet_addr("127.0.0.1")}, [128 => 16]) = 0
recvfrom(4, "ping", 100, 0, NULL, NULL) = 4
sendto(4, "pong:ping", 9, 0, NULL, 0)   = 9
+++ exited with 0 +++
```

Logda aynan darslikdagi ketma-ketlik: `socket` descriptor `3` ni beradi, `bind` unga `127.0.0.1:9056` ni biriktiradi, `listen(3, 16)` backlog 16 bilan LISTEN holatiga o'tkazadi. `accept4` (zamonaviy `accept`, qo'shimcha flag'lar bilan) **yangi** descriptor `4` qaytaradi, `3` esa listening socket bo'lib qoladi. `accept4` argumentida mijozning manzili: ikki ulanishda mijoz portlari turlicha (`44162`, `44170`, kernel tanlagan ephemeral portlar), serverning porti esa ikkalasida `9056` (`getsockname(4, ...)`). Ikkinchi ulanish uchun ham descriptor yana `4`: birinchisi `close()` bo'lgani uchun raqam qayta ishlatilgan. `trace=network` faqat tarmoq chaqiruvlarini ko'rsatadi, `close` chiqmaydi (uni `trace=desc` bilan ko'rish mumkin). Port raqamlari har ishga tushirishda boshqacha.

Klient tomon ham xuddi shunday olingan:

```text
socket(AF_INET, SOCK_STREAM|SOCK_CLOEXEC, IPPROTO_IP) = 3
connect(3, {sa_family=AF_INET, sin_port=htons(9056), sin_addr=inet_addr("127.0.0.1")}, 16) = 0
sendto(3, "ping", 4, 0, NULL, 0)        = 4
recvfrom(3, "pong:ping", 100, 0, NULL, NULL) = 9
+++ exited with 0 +++
```

Klientda `bind` yo'q: lokal portni kernel `connect` ichida tanlaydi. Rad etish ham real log'da ko'rinadi. Tinglovchi yo'q portga ulanish:

```text
socket(AF_INET, SOCK_STREAM|SOCK_CLOEXEC, IPPROTO_IP) = 3
connect(3, {sa_family=AF_INET, sin_port=htons(9056), sin_addr=inet_addr("127.0.0.1")}, 16) = -1 ECONNREFUSED (Connection refused)
+++ exited with 0 +++
```

Non-blocking klient esa `connect` dan `EINPROGRESS` oladi, tugashini `SO_ERROR` bilan tekshiradi (0 - muvaffaqiyat) va ulanish manzillarini so'raydi:

```text
socket(AF_INET, SOCK_STREAM|SOCK_CLOEXEC, IPPROTO_IP) = 3
connect(3, {sa_family=AF_INET, sin_port=htons(9056), sin_addr=inet_addr("127.0.0.1")}, 16) = -1 EINPROGRESS (Operation now in progress)
getsockopt(3, SOL_SOCKET, SO_ERROR, [0], [4]) = 0
getsockname(3, {sa_family=AF_INET, sin_port=htons(36220), sin_addr=inet_addr("127.0.0.1")}, [16]) = 0
getpeername(3, {sa_family=AF_INET, sin_port=htons(9056), sin_addr=inet_addr("127.0.0.1")}, [16]) = 0
+++ exited with 0 +++
```

`EADDRINUSE` ni ham ko'rish oson: server `9056` da tinglab turganda xuddi shu portga ikkinchi socket'ni `bind()` qilish Python'da `OSError: [Errno 98] Address already in use` beradi. Va `ss` bir vaqtda LISTEN va ESTAB socket'larni bir port ustida ko'rsatadi:

```bash
ss -tan state listening state established 'sport = :9056 or dport = :9056'
```

```text
State  Recv-Q Send-Q Local Address:Port  Peer Address:Port Process
LISTEN 0      16         127.0.0.1:9056       0.0.0.0:*           
ESTAB  0      0          127.0.0.1:9056     127.0.0.1:43756       
ESTAB  0      0          127.0.0.1:43756    127.0.0.1:9056
```

Bitta LISTEN qatori (listening socket) va ulanishning ikki uchi: server tomoni `127.0.0.1:9056`, klient tomoni `127.0.0.1:43756`. LISTEN qatoridagi `Send-Q 16` - `listen(3, 16)` dagi backlog (57-dars).

### Simulyatorda listen va connect

Simulyatorda `b.tcp.listen(port, onConn)` socket, bind va listen'ni birlashtiradi, `onConn` esa har ulanish `ESTABLISHED` bo'lganda chaqiriladi (accept'ning modeldagi ekvivalenti). Klient `a.tcp.connect(ip, port)` chaqiradi. Bitta tinglanayotgan va bitta tinglanmayotgan portga ulanamiz:

```net run
const sim = new net.Sim({ seed: 1 });
const a = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
const b = sim.host("server", { ip: "10.0.0.3/24", gateway: "10.0.0.1" });
const sw = sim.switch("sw");
sim.connect(a, sw, { delay: 1 });
sim.connect(b, sw, { delay: 1 });

// server: listen (8080), onConn - accept'ning modeldagi ekvivalenti
const accepted: string[] = [];
b.tcp.listen(8080, (c) => accepted.push(`${sim.now.toFixed(1)} ms: accept -> ${c.key}`));

// klient: connect() ikki portga: biri tinglanyapti, biri yo'q
const ok = a.tcp.connect("10.0.0.3", 8080);
const bad = a.tcp.connect("10.0.0.3", 9999);
sim.run({ until: 100 });

console.log(accepted.join("\n"));
net.table([
  { ulanish: "8080 (listen bor)", holat: ok.state, xato: ok.error ?? "-" },
  { ulanish: "9999 (listen yo'q)", holat: bad.state, xato: bad.error ?? "-" },
]);
```

```text
10.0 ms: accept -> 10.0.0.3:8080|10.0.0.2:49152
 ulanish            | holat       | xato
--------------------+-------------+--------------
 8080 (listen bor)  | ESTABLISHED | -
 9999 (listen yo'q) | CLOSED      | ECONNREFUSED
```

Birinchi ulanish `ESTABLISHED`, server tomonda `onConn` chaqirilgan va ulanish kaliti `10.0.0.3:8080|10.0.0.2:49152`: lokal manzil, masofadagi manzil. 9999-portga yuborilgan SYN'ga serverning kernel'i `RST` qaytaradi, klient `ECONNREFUSED` bilan `CLOSED` holatiga o'tadi: real logdagi `connect(...) = -1 ECONNREFUSED` bilan bir xil mexanizm. 10 ms'dan ko'pi uchun ARP (switch orqali manzilni aniqlash) va handshake'ning uch paketi sabab bo'ladi.

Endi bitta server portiga to'rtta ulanish: ikkitasi bitta host'dan, ikkitasi boshqalardan. Server qancha socket ushlab turishini ko'ramiz:

```net run
const sim = new net.Sim({ seed: 1 });
const sw = sim.switch("sw");
const srv = sim.host("server", { ip: "10.0.0.10/24" });
sim.connect(srv, sw, { delay: 1 });
const clients = [2, 3, 4].map((i) => {
  const h = sim.host("c" + i, { ip: `10.0.0.${i}/24` });
  sim.connect(h, sw, { delay: 1 });
  return h;
});

srv.tcp.listen(8080, () => {});
// c2 ikkita ulanish ochadi (ikki ephemeral port), c3 va c4 bittadan
[clients[0], clients[0], clients[1], clients[2]].forEach((h) => h.tcp.connect("10.0.0.10", 8080));
sim.run({ until: 200 });

const rows = [...srv.tcp.conns.values()].map((c) => ({
  local: `${c.localIp}:${c.localPort}`,
  remote: `${c.remoteIp}:${c.remotePort}`,
  holat: c.state,
}));
net.table(rows);
console.log("listening socket'lar:", [...srv.tcp.listeners.keys()].join(", "));
```

```text
 local          | remote         | holat
----------------+----------------+-------------
 10.0.0.10:8080 | 10.0.0.2:49152 | ESTABLISHED
 10.0.0.10:8080 | 10.0.0.3:49152 | ESTABLISHED
 10.0.0.10:8080 | 10.0.0.4:49152 | ESTABLISHED
 10.0.0.10:8080 | 10.0.0.2:49153 | ESTABLISHED
listening socket'lar: 8080
```

To'rtta ulanish, to'rtalasining lokal manzili `10.0.0.10:8080`. Ularni faqat masofadagi manzil ajratadi: `10.0.0.2` dan kelgan ikki ulanishning portlari turlicha (`49152` va `49153`). Listening socket esa bitta. Shuning uchun server bitta port bilan o'n minglab mijozga xizmat qila oladi, cheklov port emas, descriptor limiti va xotira.

### Mashq: strace logini o'qish

Production'da `strace -p <pid> -e trace=network` bilan noma'lum jarayon nima qilayotganini bilish mumkin. `summarize` funksiyasini yozing: log matnidan jarayon rolini, portini, qabul qilingan ulanishlar sonini va `connect` xatosini chiqarsin. Testlar shu darsdagi real loglar va ulardan yasalgan variantlar ustida ishlaydi.

```net run
type Summary = { role: "server" | "client"; port: number; accepted: number; error: string };

const serverLog = `
socket(AF_INET, SOCK_STREAM|SOCK_CLOEXEC, IPPROTO_IP) = 3
setsockopt(3, SOL_SOCKET, SO_REUSEADDR, [1], 4) = 0
bind(3, {sa_family=AF_INET, sin_port=htons(9056), sin_addr=inet_addr("127.0.0.1")}, 16) = 0
listen(3, 16)                           = 0
accept4(3, {sa_family=AF_INET, sin_port=htons(44162), sin_addr=inet_addr("127.0.0.1")}, [16], SOCK_CLOEXEC) = 4
recvfrom(4, "ping", 100, 0, NULL, NULL) = 4
accept4(3, {sa_family=AF_INET, sin_port=htons(44170), sin_addr=inet_addr("127.0.0.1")}, [16], SOCK_CLOEXEC) = 4`;

const refusedLog = `
socket(AF_INET, SOCK_STREAM|SOCK_CLOEXEC, IPPROTO_IP) = 3
connect(3, {sa_family=AF_INET, sin_port=htons(9056), sin_addr=inet_addr("127.0.0.1")}, 16) = -1 ECONNREFUSED (Connection refused)`;

function summarize(trace: string): Summary {
  const lines = trace.trim().split("\n");
  const role = lines.some((l) => l.includes("listen(")) ? "server" : "client";
  // TODO: port (bind yoki connect qatoridan), accepted (muvaffaqiyatli accept/accept4), error (connect xatosi nomi)
  return { role, port: 0, accepted: 0, error: "" };
}

console.log(summarize(serverLog));
console.log(summarize(refusedLog));
```

```net test
check("serverning roli va porti aniqlanadi", () => {
  const s = summarize(serverLog);
  return s.role === "server" && s.port === 9056;
});
check("ikkita muvaffaqiyatli accept4 sanaladi", () => summarize(serverLog).accepted === 2);
check("ECONNREFUSED klient xatosi sifatida qaytadi", () => {
  const s = summarize(refusedLog);
  return s.role === "client" && s.port === 9056 && s.error === "ECONNREFUSED";
});
check("non-blocking connect: EINPROGRESS xato emas", () => {
  const log = `socket(AF_INET, SOCK_STREAM|SOCK_CLOEXEC, IPPROTO_IP) = 3
connect(3, {sa_family=AF_INET, sin_port=htons(8443), sin_addr=inet_addr("10.0.0.5")}, 16) = -1 EINPROGRESS (Operation now in progress)
getsockopt(3, SOL_SOCKET, SO_ERROR, [0], [4]) = 0`;
  const s = summarize(log);
  return s.port === 8443 && s.error === "" && s.accepted === 0;
});
check("strace -f pid prefiksi va EAGAIN: faqat muvaffaqiyatli accept", () => {
  const log = `4821 bind(5, {sa_family=AF_INET, sin_port=htons(3000), sin_addr=inet_addr("0.0.0.0")}, 16) = 0
4821 listen(5, 511)                   = 0
4821 accept4(5, NULL, NULL, SOCK_CLOEXEC|SOCK_NONBLOCK) = -1 EAGAIN (Resource temporarily unavailable)
4821 accept4(5, NULL, NULL, SOCK_CLOEXEC|SOCK_NONBLOCK) = 7
4821 accept4(5, NULL, NULL, SOCK_CLOEXEC|SOCK_NONBLOCK) = -1 EAGAIN (Resource temporarily unavailable)`;
  const s = summarize(log);
  return s.role === "server" && s.port === 3000 && s.accepted === 1;
});
```

Starter rolni to'g'ri aniqlaydi, lekin port, `accepted` va `error` ni to'ldirmaydi. Loglardagi qator formatiga qarang: `htons(N)` yozuvi, qatorning oxiridagi `= 4` yoki `= -1 ECONNREFUSED`.

## Qachon qo'llamaslik kerak

Past darajali socket chaqiruvlari bilan to'g'ridan-to'g'ri ishlash ko'pchilik backend dasturchi uchun kerak emas va bir nechta noto'g'ri tasavvurlarga olib keladi.

- **Socket kodini o'zingiz yozmang, agar protokol tayyor bo'lsa.** HTTP, gRPC, PostgreSQL uchun tayyor klient va serverlar ulanish pulini, timeout'larni, qayta ulanishni hal qiladi. Xom `net.Socket` kerak bo'lsa: GPS trekerlarning o'z binary protokoli, ichki TCP xizmat, proxy.
- **"Bitta ulanish - bitta port" tasavvuri noto'g'ri.** Server hamma ulanish uchun bitta portni ishlatadi, farq mijoz tomonda. Aksincha, mijoz bitta server manziliga juda ko'p ulanish ochsa, ephemeral port'lar tugashi mumkin (62-dars).
- **`accept()` handshake'ning bir qismi emas.** Ilova accept'ni kechiktirsa ham mijoz "ulandim" deb hisoblaydi va ma'lumot yuboradi. Server ilovasi sekin yoki osilib qolgan bo'lsa, mijozda connect timeout emas, o'qish timeout'i (yoki keyingi darslardagi navbat to'lishi) ko'rinadi.
- **`ECONNREFUSED` ni "server ishlamayapti" deb o'qimang.** Faqat manzil host'i ishlayotganini va portda hech kim tinglamayotganini bildiradi. Server jarayoni tinglash boshlamagan, boshqa portda yoki boshqa interfeysda (`127.0.0.1` ga bog'langan servisga tashqi IP orqali ulanib bo'lmaydi) tinglayotgan bo'lishi mumkin.
- **Blocking chaqiruvlarni ko'p thread bilan "ko'paytirish"** har ulanishga thread berishdir va minglab ulanishda xotira va kontekst almashishda qimmat. Muqobil: non-blocking socket va bitta thread'da ko'p ulanishni boshqarish (58-dars).

## Production'da

- **Kim tinglayapti:** `ss -ltnp` LISTEN socket'larni jarayon nomi va PID bilan ko'rsatadi. `EADDRINUSE` da birinchi buyruq.
- **Ulanishlar holati:** `ss -tan state established '( sport = :8080 )'` server tomonidagi ulanishlar. `ss -s` umumiy hisob: holatlar bo'yicha socket soni.
- **Descriptor limiti:** `cat /proc/<pid>/limits` ("Max open files") va `ls /proc/<pid>/fd | wc -l` ochiq descriptor'lar soni. Limitga yaqinlashish `EMFILE` ("too many open files") beradi: `accept()` ulanishni qabul qila olmaydi.
- **Noma'lum jarayon nima qilayotganini ko'rish:** `strace -f -e trace=network -p <pid>`. Ishlab turgan production jarayonida ehtiyot bo'ling: `strace` jarayonni sekinlashtiradi, qisqa vaqtga ulang.
- **Xato turini ajratish:** `ECONNREFUSED` bir zumda, `ETIMEDOUT` esa uzoq osilgandan keyin. Birinchisi uchun portni tinglash kerak, ikkinchisi uchun yo'lni (firewall, security group, marshrut) tekshirish kerak (99-darsda debugging metodologiyasi).

## Xulosa

- Socket kernel ichidagi obyekt, ilovada esa file descriptor. Server `socket`, `bind`, `listen`, `accept`, klient `socket`, `connect` chaqiradi.
- Listening socket yangi ulanishlarni qabul qiladi, `accept()` esa har ulanish uchun yangi connected socket (yangi descriptor) qaytaradi. Hammasining lokal porti bir xil, ulanishlarni 5-tuple ajratadi.
- Handshake'ni kernel bajaradi: mijoz `connect()` dan qaytganda server ilovasi hali `accept()` chaqirmagan bo'lishi mumkin.
- `EADDRINUSE` - portda boshqa socket tinglayapti, `ECONNREFUSED` - host javob berdi, lekin port yopiq (RST), `ETIMEDOUT` - SYN'ga javob kelmadi va kernel urinishni to'xtatdi.
- Non-blocking socket'da `connect()` `EINPROGRESS`, `accept()` `EAGAIN` qaytaradi: bu xato emas, "keyinroq" degani, tayyorlikni esa poll mexanizmi bildiradi.
- Tashxis asboblari: `ss -ltnp`, `ss -tan`, `strace -e trace=network`, `/proc/<pid>/limits`.
