---
n: 59
slug: node-net
title: "Node.js tarmoq qatlami: libuv va net moduli"
summary: "net.createServer va net.connect ostida nima bor: JavaScript, C++ binding, libuv event loop va Linux syscall'lari. Tarmoq I/O libuv'ning loop thread'ida epoll orqali bajariladi, thread pool esa fayl va dns.lookup uchun. Real strace (socket, bind, listen(511), accept4, epoll_pwait timeout'i taymerga teng), bitta sinxron handler butun serverni to'xtatishi, net.Socket'da write() va drain, ikki bufer (Node va kernel Send-Q), sekin o'quvchi va TCP oynasi. Simulyatorda sekin o'quvchi, mashqda Writable'ning write/drain modeli."
duration: 50
sources:
  - id: node-net
    note: "net moduli: server.listen backlog (standart 511), socket.write() qaytarish qiymati (kernel buferiga to'liq o'tgan bo'lsa true, user xotirasida navbatda qolsa false) va 'drain' hodisasi, socket.bufferSize va xotira o'sishi haqida ogohlantirish, allowHalfOpen, socket.pause() va socket.resume()"
  - id: libuv-design
    note: "Design overview: loop iteration qadamlari (poll timeout eng yaqin taymerga teng hisoblanishi), tarmoq I/O har doim loop thread'ida epoll (Linux) orqali, thread pool fayl tizimi, getaddrinfo/getnameinfo va uv_queue_work uchun"
  - id: man-epoll7
    note: "epoll(7) va epoll_wait(2): Node'ning strace chiqishidagi epoll_pwait chaqiruvlarini o'qish uchun (timeout millisekundda, ready list)"
quiz:
  - q: "Node.js serveri 5000 ta ulanishni ushlab turibdi. Socket'lardan ma'lumotni qaysi mexanizm o'qiydi?"
    options:
      - "libuv thread pool'idagi thread'lar: har biri socket'larni blocking read() qiladi"
      - "Har ulanishga ochilgan alohida OS thread'i, u o'z socket'ini kutib turadi"
      - "Loop thread'i: epoll bilan kuzatib, tayyor non-blocking socket'dan read() qiladi"
      - "Kernel ma'lumotni JavaScript buferiga o'zi yozib, ilovaga signal yuboradi"
    answer: 2
    explain: "libuv hujjatiga ko'ra tarmoq I/O har doim bitta thread'da, loop thread'ida bajariladi va epoll bilan kuzatiladi. Thread pool faqat fayl tizimi, getaddrinfo/getnameinfo va uv_queue_work uchun. Real strace'da ham read va write loop thread'ida, epoll_pwait chaqiruvlari bilan almashinadi."
  - q: "`dns.lookup()` ni har so'rovda ko'p chaqirgan servis, DNS resolver sekinlashganda fayl o'qish operatsiyalarida ham kechikish ko'rdi. Eng ehtimoliy sabab?"
    options:
      - "TCP accept backlog to'lib, DNS javoblari va fayl hodisalari navbatda kutib qolgan"
      - "Event loop'dagi epoll_wait DNS javobini kutib bloklanib, fayllarni ham to'xtatgan"
      - "dns.lookup() UDP ephemeral portlarni tugatib, fayl descriptor'lari yetmay qolgan"
      - "dns.lookup() libuv thread pool'ini band qiladi, fayl amallari ham shu pool'da"
    answer: 3
    explain: "Node hujjati: dns.lookup() asinxron ko'rinadi, lekin getaddrinfo(3) ga sinxron chaqiruv sifatida libuv thread pool'ida bajariladi. Fayl tizimi operatsiyalari ham shu pool'da. Pool kichik bo'lgani uchun sekin DNS ularni ham to'sadi (dns.resolve* tarmoq so'rovi qiladi va pool'ni ishlatmaydi). 71-darsda batafsil."
  - q: "Handler `socket.write(chunk)` ni sikl ichida chaqiryapti va natijaga qaramayapti, mijoz esa sekin o'qiyapti. Nima kuzatiladi?"
    options:
      - "Ma'lumot Node'ning ichki navbatida to'planib, xotira o'sib boradi"
      - "Kernel buferi to'lgach write() xato tashlaydi va handler shu yerda to'xtaydi"
      - "Kernel Send-Q'dagi eng eski ma'lumotni tashlab, yangisiga joy ochib beradi"
      - "write() sikli kernel buferi bo'shaguncha bloklanadi, Node xotirasi o'zgarmaydi"
    answer: 0
    explain: "net.Socket'da write() har doim ishlaydi: kernel qabul qilmagan qism Node xotirasida navbatga turadi (hujjatdagi 'memory may grow'). Darsdagi o'lchovda 2000 ta 16 KiB chunk'dan keyin Node navbatida 28.8 MB turdi, kernel yo'lida esa atigi 4.0 MB. write() false qaytarsa, 'drain' ni kutish kerak."
  - q: "Node serveri `listen(8080)` bilan standart backlog'da ishga tushdi, lekin `ss -lnt` da Send-Q 128 ko'rinyapti. Nega?"
    options:
      - "Node.js'ning `listen()` uchun standart backlog qiymati aslida 128 ga teng"
      - "`somaxconn` 128 bo'lgani uchun so'ralgan 511 jim ravishda 128 ga tushirilgan"
      - "`tcp_max_syn_backlog` 128 bo'lgani uchun accept queue ham shunga kesilgan"
      - "Send-Q LISTEN socket'da backlog emas, yuborilmagan baytlarni ko'rsatadi"
    answer: 1
    explain: "Node hujjatiga ko'ra standart backlog 511 va haqiqiy uzunlikni OS belgilaydi. Backlog somaxconn'dan katta bo'lsa kernel uni jim kesadi (56-57 darslar), Send-Q esa LISTEN socket'da aynan shu kesilgan chegarani ko'rsatadi. Bu mashinada somaxconn 4096 bo'lgani uchun Send-Q 511 chiqdi."
  - q: "Production'da bitta so'rov 300 ms sinxron hisoblash bajaradi. Shu 300 ms ichida boshqa mijozning oddiy so'rovi qancha kutadi va nega?"
    options:
      - "Kutmaydi: handshake'ni kernel tugatadi va Node javobni boshqa thread'da beradi"
      - "Bir necha millisekund: epoll alohida thread'da ishlab, callback'larni bajaradi"
      - "300 ms gacha: yagona loop thread'i band, ma'lumot kernel buferida kutib turadi"
      - "Yangi ulanishda 300 ms, ochiq ulanishda esa so'rov darhol javob oladi"
    answer: 2
    explain: "Darsdagi o'lchovda tinch holatda 5 ms bo'lgan so'rov, 300 ms'lik handler ishlayotganda yuborilsa 252 ms oldi. Handshake kernel tomonidan tugaydi va ma'lumot kernel buferiga tushadi, lekin uni faqat loop thread'i o'qiy oladi. Yechim: og'ir ishni worker thread (worker_threads) yoki alohida jarayonga berish."
  - q: "`socket.write()` `false` qaytardi. To'g'ri harakat qaysi?"
    options:
      - "Yozishda davom etish: Node navbatni o'zi boshqarib, xotirani cheklaydi"
      - "Socket'ni darhol `destroy()` qilish, chunki ulanish endi yaroqsiz"
      - "Oxirgi write() ni qayta chaqirish, chunki o'sha ma'lumot yozilmagan"
      - "Yangi yozishni to'xtatib, 'drain' hodisasini kutish va keyin davom etish"
    answer: 3
    explain: "false ma'lumot qabul qilingan, lekin ichki navbat highWaterMark'ga yetgan degani (ma'lumot yo'qolmaydi, qayta yozish uni takrorlaydi). Hujjatga ko'ra 'drain' bufer yana bo'sh bo'lganda chiqadi. Shu tartib mijozning sekin o'qishini yozuvchiga yetkazadi: backpressure."
task:
  title: "Writable'ning write va drain modeli"
  prompt: |
    `MiniWritable` klassini yozing: Node.js `Writable` oqimining yozish navbati va `write()`/`'drain'` qoidalari modeli.

    - `highWaterMark` - konstruktorga beriladi (bayt).
    - `write(n)` - `n` baytlik chunk'ni navbat oxiriga qo'shadi va `writableLength` ni `n` ga oshiradi. Qaytaradi: yozishdan keyin `writableLength < highWaterMark` bo'lsa `true`, aks holda `false` (va `drain` kutilayotgan bo'lib qoladi).
    - `finishOldest()` - eng eski chunk'ni to'liq qayta ishlandi (kernel qabul qildi) deb belgilaydi: uning o'lchamini `writableLength` dan ayiradi. Agar `drain` kutilayotgan bo'lsa va navbat butunlay bo'shagan (`writableLength === 0`) bo'lsa, `'drain'` chiqadi: metod `true` qaytaradi va drain kutilmaydi. Boshqa holatlarda `false`.

    Testlar bu qoidalarni Node.js `stream.Writable` bilan shu darsda real tekshirilgan natijalar bilan solishtiradi.
  lang: ts
  starter: |
    class MiniWritable {
      writableLength = 0;
      private sizes: number[] = [];
      private needDrain = false;
      constructor(readonly highWaterMark: number) {}

      /** Chunk qo'shadi. Qaytaradi: yana yozish mumkinmi (false bo'lsa 'drain' kutish kerak). */
      write(n: number): boolean {
        this.sizes.push(n);
        this.writableLength += n;
        // TODO: length < highWaterMark bo'lsa true, aks holda needDrain ni yoqib false
        return true;
      }

      /** Eng eski chunk kernel'ga to'liq o'tdi. Qaytaradi: 'drain' chiqdimi. */
      finishOldest(): boolean {
        const n = this.sizes.shift() ?? 0;
        this.writableLength -= n;
        // TODO: needDrain va navbat to'liq bo'sh bo'lsa drain
        return false;
      }
    }

    const w = new MiniWritable(100);
    console.log(w.write(40), w.write(40), w.write(40)); // true true false
    console.log(w.finishOldest(), w.finishOldest(), w.finishOldest()); // false false true
  solution: |
    class MiniWritable {
      writableLength = 0;
      private sizes: number[] = [];
      private needDrain = false;
      constructor(readonly highWaterMark: number) {}

      /** Chunk qo'shadi. Qaytaradi: yana yozish mumkinmi (false bo'lsa 'drain' kutish kerak). */
      write(n: number): boolean {
        this.sizes.push(n);
        this.writableLength += n;
        const ok = this.writableLength < this.highWaterMark;
        if (!ok) this.needDrain = true;
        return ok;
      }

      /** Eng eski chunk kernel'ga to'liq o'tdi. Qaytaradi: 'drain' chiqdimi. */
      finishOldest(): boolean {
        const n = this.sizes.shift() ?? 0;
        this.writableLength -= n;
        if (this.needDrain && this.writableLength === 0) {
          this.needDrain = false;
          return true;
        }
        return false;
      }
    }

    const w = new MiniWritable(100);
    console.log(w.write(40), w.write(40), w.write(40)); // true true false
    console.log(w.finishOldest(), w.finishOldest(), w.finishOldest()); // false false true
  solutionNotes: |
    - `write()` chunk o'lchamini darhol `writableLength` ga qo'shadi va ro'yxatga yozadi. Qaytarish qiymati `length < highWaterMark`: chegaraga aynan teng bo'lish ham `false` beradi (50 + 50, hwm 100).
    - `false` qaytganda `needDrain` bayrog'i yoqiladi. U faqat `drain` chiqqanda o'chadi, `write()` yana `true` qaytarsa ham saqlanadi (60, 60, tugatish, 10 holatidagi test).
    - `finishOldest()` navbatning boshidan chunk olib tashlaydi (FIFO). `drain` faqat ikki shart birga bo'lganda chiqadi: `needDrain` va `writableLength === 0`. Navbat qisman bo'shagani yetarli emas: yozuvchi to'liq bo'shashni kutadi.
    - Bu model net.Socket'ning ichki ikki buferidan faqat Node tomonini ko'rsatadi: haqiqiy socket'da `finishOldest` ni kernel'ning Send-Q'da joy bo'shatishi chaqiradi (mijoz o'qishi va TCP oynasi ochilishi bilan).
  checklist:
    - "write() qaytarishi `writableLength < highWaterMark` bo'yicha, chegaraga teng bo'lsa false"
    - "writableLength chunk o'lchamlari yig'indisi: qo'shishda oshadi, tugaganda kamayadi"
    - "drain faqat false qaytgandan keyin va navbat to'liq bo'shaganda chiqadi"
    - "chunk'lar FIFO tartibida tugaydi"
---

## Muammo

GPS trekerlar uchun yozilgan Node.js serveri uchta kutilmagan holatga duch keldi. Birinchisi: bitta mijozning og'ir so'rovi (katta JSON'ni sinxron tahlil qilish) ishlayotganda boshqa trekerlarning oddiy so'rovlari ham yuz millisekundlab kutadi. Ikkinchisi: dispetcher paneli sekin tarmoqdan ulanganda server jarayonining xotirasi o'sib, gigabaytlarga yetadi. Uchinchisi: yangi pod'lar ishga tushganda ba'zi ulanishlar bir soniya osiladi (57-dars).

Uchalasining ildizi bir joyda: `net.createServer` va `socket.write` ostida nima bor, ma'lumot Node'dan kernel'ga qanday o'tadi va bitta thread bu hammani qanday boshqaradi. Bu darsda yuqoridan pastga yuramiz: `net` moduli, libuv va event loop, keyin syscall'lar.

## Asosiy g'oya

### Qatlamlar

`net.createServer()` va `net.connect()` oddiy JavaScript chaqiruvlari, lekin ular to'rt qatlamdan o'tadi:

```mermaid
flowchart TD
    A["JavaScript: net.Server, net.Socket (stream)"] --> B["Node C++ binding (TCP wrap)"]
    B --> C["libuv: uv_tcp_t, event loop"]
    C --> D["Linux syscall'lar: socket, bind, listen, accept4, read, write, epoll_pwait"]
```

`net.Socket` Node'ning Duplex oqimi (stream): o'qish tomonida `'data'`, `'end'` hodisalari, yozish tomonida `write()` va `'drain'`. Uning ostidagi libuv tarmoq bilan ishlaydigan kutubxona, Node'dan tashqarida ham ishlatiladi. libuv'ning o'zi operatsion tizimning farqlarini yashiradi: Linux'da `epoll`, macOS va BSD'da `kqueue`, Windows'da IOCP (libuv hujjatidagi ro'yxat).

### Tarmoq I/O loop thread'ida

libuv hujjatidagi eng muhim qoida: tarmoq I/O har doim bitta thread'da, ya'ni loop thread'ida bajariladi. Barcha tarmoq socket'lari non-blocking rejimda ochiladi va epoll bilan kuzatiladi (58-dars), tayyor bo'lganda loop thread'i callback chaqiradi. Node'da bu callback sizning `'data'` handler'ingiz: u ham shu thread'da ishlaydi. JavaScript kodingiz va tarmoq I/O bitta thread'ni baham ko'radi.

Alohida **thread pool** ham bor, lekin u tarmoq uchun emas. libuv hujjatiga ko'ra pool'da uch xil ish bajariladi: fayl tizimi operatsiyalari (chunki oddiy fayl uchun epoll yo'q), `getaddrinfo` va `getnameinfo` DNS funksiyalari, va `uv_queue_work` orqali berilgan foydalanuvchi kodi. Node'ning `dns.lookup()` aynan `getaddrinfo(3)` ni shu pool'da sinxron chaqiradi (Node hujjati), `dns.resolve*()` esa tarmoq so'rovi qiladi va pool'ni ishlatmaydi. Pool hajmi cheklangan (`UV_THREADPOOL_SIZE` bilan sozlanadi), shuning uchun sekin `dns.lookup()` yoki og'ir fayl operatsiyalari bir-birini to'sishi mumkin (71-darsda DNS tafsilotlari).

### Loop iteratsiyasi

libuv hujjatidagi loop iteratsiyasi qadamlari: taymerlar ishlanadi, kutilayotgan callback'lar, idle va prepare handle'lar, keyin loop **I/O uchun bloklanadi** (epoll), undan keyin check handle'lar va yopish callback'lari. Bloklash vaqti qoidasi hujjatda aniq: faol handle yo'q, idle handle bor yoki yopilishi kutilayotgan handle bor bo'lsa timeout 0, aks holda eng yaqin taymerga qolgan vaqt, taymer bo'lmasa cheksiz. Bu real strace'da ko'rinadi (quyida): `setTimeout(..., 3000)` qo'ygan serverda `epoll_pwait` ning timeout argumenti 2993 ms.

## Chuqurroq: Node.js tarmoq xatti-harakati

### net.Server va backlog

`server.listen(port, host, backlog)` chaqirig'i syscall'larga aylanadi: `socket`, `bind`, `listen`. Node hujjati: `backlog` standarti 511 (512 emas), haqiqiy uzunlikni OS belgilaydi (`tcp_max_syn_backlog` va `somaxconn`). 57-darsdagi hamma narsa shu yerda amal qiladi: deploy burst'ida accept queue to'lsa, Node'ning o'zi hech narsa ko'rmaydi. `server.maxConnections` ulanishlar sonini ilova darajasida cheklaydi (limitga yetganda server yangi ulanishlarni tashlaydi va `'drop'` hodisasini chiqaradi). Server socket'lari `SO_REUSEADDR` bilan ochiladi (61-dars).

### net.Socket: hodisalar va xatolar

`'data'` o'qilgan bo'lak (Buffer) bilan chaqiriladi. Narigi tomon `FIN` yuborsa `'end'` chiqadi, `allowHalfOpen` standart `false` bo'lgani uchun Node navbatdagi yozuvlarni yuborib bo'lgach o'zi ham FIN yuboradi va descriptor'ni yopadi (hujjat bo'yicha). Ulanish to'liq yopilganda `'close'`. Xatolar `'error'` hodisasi sifatida `err.code` bilan keladi: `ECONNREFUSED` (56-dars), `ECONNRESET` (narigi tomon RST yubordi, Node hujjatiga ko'ra odatda timeout yoki qayta ishga tushish natijasi), `EPIPE` (yopilgan socket'ga yozish), `ETIMEDOUT`. `'error'` uchun handler bo'lmasa, jarayon yiqiladi: har socket'ga `socket.on("error", ...)` qo'yish shart (60 va 63-darslarda xatolar tahlili).

### write(): ikki bufer va backpressure

`socket.write(data)` ning ostida ma'lumot ikki joyda to'planishi mumkin:

1. **Kernel send buffer** (ss'da Send-Q). `write` syscall'i kernel qabul qila oladigan qismni oladi.
2. **Node'ning ichki yozish navbati** (`writableLength`). Kernel qabul qilmagan qism shu yerda user xotirasida kutadi.

Node hujjati `write()` qaytarishini shunday ta'riflaydi: ma'lumot kernel buferiga to'liq o'tgan bo'lsa `true`, butun yoki bir qismi user xotirasida navbatda qolgan bo'lsa `false`, va `'drain'` bufer yana bo'sh bo'lganda chiqadi. Bu yerda yana bir nuqta: hujjat `net.Socket` da `write()` har doim ishlashini ta'kidlaydi, ya'ni xato bermaydi, lekin xotira o'sishi mumkin. Navbat chegarasi `highWaterMark`: Node 22.23.5 da bu mashinada `stream.getDefaultHighWaterMark(false)` 65536 (64 KiB) qaytardi. `write()` navbat uzunligi shu chegaraga yetganda `false` qaytaradi, lekin ma'lumotni qabul qiladi: chegara majburlov emas, signal.

To'g'ri yozuvchi shunday ishlaydi:

```ts
import net from "node:net";

function sendAll(socket: net.Socket, chunks: Buffer[]) {
  let i = 0;
  const pump = () => {
    while (i < chunks.length) {
      const ok = socket.write(chunks[i++]);
      if (!ok) {
        socket.once("drain", pump); // navbat bo'shaguncha kutamiz
        return;
      }
    }
    socket.end();
  };
  pump();
}
```

`stream.pipeline()` va `readable.pipe()` bu tartibni o'zi bajaradi (60-darsda HTTP bilan ishlashda ko'ramiz).

### O'qish tomoni va TCP oynasi

Backpressure faqat Node ichida to'xtamaydi, u tarmoq orqali narigi tomonga uzatiladi. `socket.pause()` Node'ni o'qishdan to'xtatadi: kernel qabul buferi to'ladi, TCP qabul oynasi kichrayib 0 ga yetadi va yuboruvchi to'xtaydi (43-darsda sliding window). Xuddi shu zanjir teskari yo'nalishda sekin mijoz uchun ishlaydi: mijoz sekin o'qisa, uning oynasi yopiladi, serverning Send-Q to'ladi, so'ng Node navbati o'sadi. Zanjirning har halqasi (mijoz ilovasi, mijoz kernel'i, tarmoq, server kernel'i, Node navbati) o'z buferiga ega va ularning hammasini xotira bilan to'ldirish mumkin.

## Misol: real Node.js va simulyator

### Node server syscall darajasida

Eng kichik echo server, 3 soniyadan keyin yopiladi (`setTimeout(() => srv.close(), 3000)`):

```ts
import net from "node:net";
const srv = net.createServer((s) => { s.on("data", (d) => s.write(d)); s.on("error", () => {}); });
srv.listen(9059, "127.0.0.1", () => console.log("listening"));
setTimeout(() => srv.close(), 3000);
```

```bash
node srv.mjs &
ss -lnt 'sport = :9059'
```

```text
State  Recv-Q Send-Q Local Address:Port Peer Address:PortProcess
LISTEN 0      511        127.0.0.1:9059      0.0.0.0:*          
```

`Send-Q 511` Node'ning standart backlog'i (bu mashinada `somaxconn` 4096, shuning uchun cheklanmagan). Syscall'larni ko'rish uchun jarayonni `strace -f` ostida ishga tushirib, mijoz sifatida `hello` yuborib o'qiymiz. Chiqishdan jarayon raqami (pid) ustuni olib tashlangan va faqat asosiy thread'ning `socket` dan keyingi qismi berilgan:

```bash
strace -f -e trace=network,epoll_create1,epoll_ctl,epoll_wait,epoll_pwait,io_uring_enter,read,write -o node.trace node srv.mjs
```

```text
socket(AF_INET, SOCK_STREAM|SOCK_CLOEXEC|SOCK_NONBLOCK, IPPROTO_IP) = 21
setsockopt(21, SOL_SOCKET, SO_REUSEADDR, [1], 4) = 0
bind(21, {sa_family=AF_INET, sin_port=htons(9059), sin_addr=inet_addr("127.0.0.1")}, 16) = 0
listen(21, 511)                   = 0
write(1, "listening\n", 10)       = 10
io_uring_enter(16, 3, 3, IORING_ENTER_GETEVENTS, NULL, 0) = 3
epoll_pwait(15, [], 1024, 0, NULL, 8) = 0
epoll_pwait(15, [{events=EPOLLIN, data={u32=21, u64=21}}], 1024, 2993, NULL, 8) = 1
accept4(21, NULL, NULL, SOCK_CLOEXEC|SOCK_NONBLOCK) = 22
io_uring_enter(16, 1, 1, IORING_ENTER_GETEVENTS, NULL, 0) = 1
epoll_pwait(15, [{events=EPOLLIN, data={u32=22, u64=22}}], 1024, 0, NULL, 8) = 1
read(22, "hello", 65536)          = 5
write(22, "hello", 5)             = 5
epoll_pwait(15, [{events=EPOLLIN, data={u32=22, u64=22}}], 1024, 0, NULL, 8) = 1
read(22, "", 65536)               = 0
shutdown(22, SHUT_WR)             = 0
epoll_ctl(15, EPOLL_CTL_DEL, 22, 0x7fff0c622430) = 0
```

Bu 56 va 58-darslarning jonli isboti. Server socket `SOCK_NONBLOCK` bilan yaratiladi (`socket(... |SOCK_NONBLOCK)`), `SO_REUSEADDR` o'rnatiladi, `listen(21, 511)` Node'ning standart backlog'i. Loop bloklanadi: `epoll_pwait(15, ..., 1024, 2993, ...)`: timeout 2993 ms, ya'ni `setTimeout(..., 3000)` ga qolgan vaqt, aynan libuv qoidasi. Mijoz ulanganda epoll listening descriptor `21` da `EPOLLIN` ni beradi, Node `accept4(21, NULL, NULL, SOCK_CLOEXEC|SOCK_NONBLOCK)` bilan yangi descriptor `22` ni oladi (u ham non-blocking). Keyingi `epoll_pwait` da `22` tayyor: `read(22, ..., 65536)` 5 bayt o'qiydi (Node 65536 baytlik o'qish buferi bilan so'raydi), JavaScript'dagi `s.write(d)` esa `write(22, "hello", 5)` ga aylanadi. Mijoz yopgach `read` `0` qaytaradi (FIN), Node `shutdown(22, SHUT_WR)` qiladi (`allowHalfOpen: false`), so'ng descriptor `epoll_ctl(DEL)` bilan olib tashlanadi. Ushbu libuv versiyasida (`process.versions.uv` = 1.51.0) `epoll_ctl(ADD)` chaqiruvlari strace'da yo'q, o'rnida `io_uring_enter` bor: ular shu yo'l bilan uzatilgan ko'rinadi (bu fikrni libuv manbasida tekshirmadik), hodisalarni esa baribir `epoll_pwait` qaytaradi.

### Sinxron handler butun serverni to'xtatadi

Server `slow` so'rovida 300 ms band kutadi (`while (performance.now() - t < 300);`), boshqasiga darhol javob beradi. Klient alohida jarayonda: tinch holatda `fast` so'rovni o'lchaydi, keyin `slow` yuboradi va 50 ms dan keyin yana `fast` yuboradi:

```text
fast, server bo'sh: 5 ms
slow: 303 ms
fast, slow'dan 50 ms keyin yuborilgan: 252 ms
```

Tinch holatda 5 ms bo'lgan so'rov 252 ms oldi: `300 - 50` ga yaqin, ya'ni u slow tugagunicha kutdi. Kernel handshake'ni va ma'lumotni qabul qilishni davom ettirdi, lekin `fast` ni o'qib javob beradigan yagona thread band edi. Hech qanday paket yo'qolmagan, tarmoq "sekin" ham emas. Aynan shu manzara 57-darsdagi accept queue to'lishining ham sababi bo'lishi mumkin.

### Backpressure: ikki bufer

Server ulanish olgach 2000 ta 16 KiB chunk'ni `write()` ga javobga qaramay sikl bilan yozadi. Mijoz (Python) ulanadi, lekin `recv` chaqirmaydi:

```text
highWaterMark: 65536
write #246 false qaytardi; writableLength=65536, bytesWritten=4030464
2000 ta write'dan keyin: writableLength=28803072
```

`ss` bir lahzada server socket'ining Send-Q'sini ko'rsatdi (mijoz hali o'qimagan paytda):

```text
State Recv-Q Send-Q  Local Address:Port Peer Address:Port Process
ESTAB 0      3846144     127.0.0.1:9059    127.0.0.1:33638       
```

Birinchi `false` 246-yozuvda keldi: shu paytgacha 246 * 16384 = 4 030 464 bayt yozilgan va 65 536 tasi (hwm) Node navbatida turibdi, ya'ni kernel 3 964 928 baytni qabul qilgan. Kernel buferi (ikkala tomonning socket buferlari) to'lgach, qolgan hamma narsa Node navbatiga ketdi. Sikl `false` ga e'tibor bermaganligi uchun 2000 yozuvdan keyin Node navbatida 28 803 072 bayt (28.8 MB) turdi: `32 768 000 - 28 803 072 = 3 964 928`, ya'ni jami 32.8 MB dan faqat 4.0 MB kernel yo'lida, qolgani Node xotirasida. Mijoz o'qiy boshlagach `'drain'` keldi. `write()` natijasiga e'tibor berilmasa, har sekin mijoz uchun server xotirasi shu tezlikda o'sadi: 10 000 ulanishda bu o'nlab gigabayt.

### Simulyator: sekin o'quvchi va oyna

Endi shu zanjirning tarmoq qismini modelda ko'ramiz. API serveri konsumerga 1 000 000 bayt yuboradi, konsumer ilovasi ikki rejimda: darhol o'qiydi yoki sekin (100 KB/s) o'qiydi. `unsent` - yuboruvchi ilova yozgan, lekin hali yuborilmagan bayt (send buffer'ning modeldagi ekvivalenti), `peer oynasi` - narigi tomon e'lon qilgan qabul oynasi:

```net run
function run(readRate: number | undefined) {
  let got = 0, finished = 0;
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("api", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
  const r = sim.router("r1");
  const b = sim.host("consumer", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
  sim.connect(a, r, { delay: 1, bandwidth: 1e9 }, { b: "10.0.0.1/24" });
  sim.connect(r, b, { delay: 1, bandwidth: 1e9 }, { a: "10.0.1.1/24" });
  b.tcp.listen(9000, (s) => s.on("data", (n) => { got += n; if (got >= 1_000_000 && !finished) finished = sim.now; }), { rcvBuf: 65535, readRate });
  const c = a.tcp.connect("10.0.1.2", 9000);
  const rows: object[] = [];
  c.on("state", (s) => {
    if (s !== "ESTABLISHED") return;
    c.write(1_000_000);
    for (const t of [100, 500, 1000, 2000]) {
      sim.at(sim.now + t, () => {
        const i = c.info();
        rows.push({ ms: t, "yuborib bo'lingan": i.sndUna, "unsent (yuboruvchi bufer)": i.unsent, "peer oynasi": i.sndWnd });
      });
    }
  });
  sim.run({ until: 15000 });
  console.log(`1 MB to'liq o'qildi: ${finished.toFixed(0)} ms`);
  return rows;
}
console.log("o'quvchi darhol o'qiydi:");
net.table(run(undefined));
console.log("o'quvchi sekin (100 KB/s):");
net.table(run(100_000));
```

```text
o'quvchi darhol o'qiydi:
1 MB to'liq o'qildi: 79 ms
 ms   | yuborib bo'lingan | unsent (yuboruvchi bufer) | peer oynasi
------+-------------------+---------------------------+-------------
 100  | 998641            | 0                         | 65535
 500  | 1000001           | 0                         | 65535
 1000 | 1000001           | 0                         | 65535
 2000 | 1000001           | 0                         | 65535
o'quvchi sekin (100 KB/s):
1 MB to'liq o'qildi: 10006 ms
 ms   | yuborib bo'lingan | unsent (yuboruvchi bufer) | peer oynasi
------+-------------------+---------------------------+-------------
 100  | 72836             | 925705                    | 1460
 500  | 112256            | 886285                    | 1460
 1000 | 161896            | 836645                    | 2755
 2000 | 261176            | 737365                    | 2755
```

Darhol o'qiydigan konsumerda yuborish 100 ms da deyarli tugaydi, `unsent` 0. Sekin konsumerda 100 ms dan keyin faqat 72 KB tasdiqlangan, 926 KB hali yuboruvchi buferida (`unsent`) turibdi, narigi tomon oynasi esa 1460 bayt (bitta segment): qabul buferi to'lib, oyna deyarli yopilgan. Oyna ilova o'qigan sari faqat bir-ikki segmentga ochiladi, shuning uchun yuborish o'quvchining tezligiga tenglashadi: 2 soniyada 261 KB. Har jadval ustidagi satr 1 MB konsumer ilovasi tomonidan to'liq o'qilgan vaqtni beradi: darhol o'qiganda 79 ms, 100 KB/s o'qiganda 10006 ms, ya'ni `1 MB / 100 KB/s` ga mos 10 soniya. Aynan shu holatda real Node'da `write()` `false` qaytaradi va ma'lumot `writableLength` ga to'planadi: sekin iste'molchi tezligini butun zanjir bo'ylab yuboruvchiga yetkazadi.

### Mashq: write va drain modeli

Backpressure qoidalarini kod bilan yozamiz. `MiniWritable` Node'ning `Writable` oqimidagi hisobni modellashtiradi: navbat uzunligi, `write()` qaytarishi va `'drain'`. Qoidalarni siz Node'ning o'zida tekshirasiz: starter har doim `true` qaytaradi va `drain` chiqarmaydi.

```net run
class MiniWritable {
  writableLength = 0;
  private sizes: number[] = [];
  private needDrain = false;
  constructor(readonly highWaterMark: number) {}

  /** Chunk qo'shadi. Qaytaradi: yana yozish mumkinmi (false bo'lsa 'drain' kutish kerak). */
  write(n: number): boolean {
    this.sizes.push(n);
    this.writableLength += n;
    // TODO: length < highWaterMark bo'lsa true, aks holda needDrain ni yoqib false
    return true;
  }

  /** Eng eski chunk kernel'ga to'liq o'tdi. Qaytaradi: 'drain' chiqdimi. */
  finishOldest(): boolean {
    const n = this.sizes.shift() ?? 0;
    this.writableLength -= n;
    // TODO: needDrain va navbat to'liq bo'sh bo'lsa drain
    return false;
  }
}

const w = new MiniWritable(100);
console.log(w.write(40), w.write(40), w.write(40)); // true true false
console.log(w.finishOldest(), w.finishOldest(), w.finishOldest()); // false false true
```

```net test
check("40 + 40 + 40, hwm 100: false uchinchi yozuvda, drain oxirgi tugashda", () => {
  const w = new MiniWritable(100);
  const r = [w.write(40), w.write(40), w.write(40)];
  const d = [w.finishOldest(), w.finishOldest(), w.finishOldest()];
  return r.join() === "true,true,false" && d.join() === "false,false,true";
});
check("chegaraga teng uzunlik ham false: 50 + 50, hwm 100", () => {
  const w = new MiniWritable(100);
  return w.write(50) === true && w.write(50) === false;
});
check("hwm'ga yetmasa drain hech qachon chiqmaydi: 30 + 30", () => {
  const w = new MiniWritable(100);
  w.write(30);
  w.write(30);
  return w.finishOldest() === false && w.finishOldest() === false;
});
check("bitta katta chunk: 150 -> false, drain tugaganda", () => {
  const w = new MiniWritable(100);
  const a = w.write(150);
  const b = w.write(10);
  const c = w.write(10);
  const d = [w.finishOldest(), w.finishOldest(), w.finishOldest()];
  return !a && !b && !c && d.join() === "false,false,true";
});
check("qisman bo'shash drain emas; drain kutilishi saqlanadi", () => {
  const w = new MiniWritable(100);
  w.write(60);
  const second = w.write(60); // false
  const d1 = w.finishOldest(); // length 60: drain yo'q
  const third = w.write(10); // 70 < 100: true, lekin drain hali kutilmoqda
  const d2 = w.finishOldest(); // length 10
  const d3 = w.finishOldest(); // length 0: drain
  return second === false && d1 === false && third === true && w.writableLength === 0 && d2 === false && d3 === true && w.write(100) === false;
});
```

Starter `write()` har doim `true` qaytaradi va `finishOldest()` ni hech qachon drain bermaydi. Testlar natijalari Node.js `Writable` bilan solishtirilgan: masalan 60, 60, tugatish, 10 ketma-ketligida Node `[true, false, 60, 0, true, 70, ...]` qaytardi, ya'ni drain faqat navbat to'liq bo'shagandagina chiqdi.

## Qachon qo'llamaslik kerak

- **Event loop'da CPU-bound ish.** Katta JSON tahlili, shifrlash, sinxron `fs` chaqiruvlari loop'ni band qiladi va hamma ulanishning kechikishini oshiradi (o'lchovda 5 ms o'rniga 252 ms). Bunday ishni `worker_threads` yoki alohida jarayonga bering. "Node tez, chunki asinxron" tasavvuri faqat I/O kutish uchun to'g'ri.
- **`write()` natijasiga e'tibor bermaslik.** Kichik trafikda sezilmaydi, sekin mijoz va ko'p ulanishda esa xotira jarayonni o'ldiradi (OOM). Katta javoblarni `pipeline` bilan uzating, `false` bo'lsa `'drain'` ni kuting.
- **Thread pool'ni tarmoq uchun deb o'ylash.** `UV_THREADPOOL_SIZE` ni oshirish tarmoq throughput'ini oshirmaydi. U fayl va `dns.lookup()` kutishlarini yengillashtiradi. Tarmoq uchun ko'p yadro kerak bo'lsa, bir nechta jarayon (`cluster` yoki konteynerlar soni) ishlatiladi.
- **Backlog'ni Node'da "yechim" deb bilish.** `server.listen(port, host, 4096)` burst'ni yutadi, lekin loop band bo'lsa navbat to'lishda davom etadi (57-dars). Avval loop'ning bandligini o'lchang.
- **Qo'lda socket yozish, tayyor protokol bor bo'lsa.** HTTP uchun `http`/`undici`, ma'lumotlar bazasi uchun uning drayveri. Xom `net` GPS trekerning o'z binary protokoli kabi holatlar uchun: kadr chegaralari, qisman o'qishlar (TCP oqim, xabar emas) va xatolar o'zingizning ishingiz.

## Production'da

- **Loop kechikishi:** `perf_hooks.monitorEventLoopDelay()` histogramma beradi. p99 yuzlab ms bo'lsa, loop band. Tashqaridan `top -H -p <pid>` bitta thread 100% ni ko'rsatadi.
- **Ulanishlar va navbatlar:** `ss -ltn` (Recv-Q > Send-Q to'lgan accept queue, 57-dars), `ss -tn state established` da Send-Q katta bo'lgan ulanishlar sekin mijozlar. Jarayon ichida `server.getConnections()` va `socket.writableLength` yig'indisini metrikaga yozing.
- **Xotira:** `process.memoryUsage().rss` va heap'dan tashqari (buffers) o'sishi yozuv navbatlarining belgisi. `socket.bufferSize` eskirgan, `socket.writableLength` dan foydalaning.
- **Syscall darajasida:** `strace -f -p <pid> -e trace=network,epoll_pwait` (qisqa vaqtga) ulanishlar va to'xtashlarni ko'rsatadi: `epoll_pwait` uzoq vaqt `timeout` 0 va ko'p hodisa bilan aylansa, loop to'yingan.
- **Xatolar:** har socket'da `'error'` handler, `ECONNRESET` va `EPIPE` ni ogohlantirish emas, oddiy hodisa sifatida hisoblang va sanang (63-dars).
- **Server parametrlari:** `server.maxConnections`, `listen` backlog, `socket.setTimeout()` bilan bo'sh ulanishni yopish, `socket.setNoDelay()` (46-dars) va `socket.setKeepAlive()` (47-dars).

## Xulosa

- Node `net` JavaScript stream'i, ostida C++ binding, libuv event loop va oddiy syscall'lar: `socket(SOCK_NONBLOCK)`, `bind`, `listen(511)`, `accept4`, `read`, `write`, `epoll_pwait`.
- Tarmoq I/O libuv'ning loop thread'ida epoll bilan bajariladi. Thread pool fayl, `getaddrinfo` (`dns.lookup`) va foydalanuvchi ishi uchun, tarmoq uchun emas.
- Loop `epoll_pwait` da eng yaqin taymergacha kutadi: real strace'da timeout 2993 ms. JavaScript kodi va tarmoq I/O bitta thread'ni bo'lishadi, shuning uchun sinxron og'ir handler hamma ulanishni to'xtatadi (o'lchovda 5 ms o'rniga 252 ms).
- `socket.write()` xato bermaydi: kernel qabul qilmagan qism Node xotirasida to'planadi. `false` qaytsa yozishni to'xtatib `'drain'` ni kuting, aks holda xotira sekin mijoz soniga qarab o'sadi.
- Backpressure butun zanjirdan o'tadi: sekin o'quvchi, uning TCP oynasi, serverning Send-Q'si, Node navbati. Har halqada o'z buferi bor.
- Node'da backlog 511 (OS cheklaydi), accept queue to'lishi Node'ga ko'rinmaydi: `ss -lnt` va `nstat` (57-dars) bilan kuzating.
