---
n: 76
slug: io-modellari
title: "I/O modellari: blocking, non-blocking, multiplexing va async"
summary: "Bitta thread qanday qilib minglab ulanishga xizmat qiladi: blocking read() jarayonni uxlatadi, O_NONBLOCK uni EAGAIN bilan qaytaradi, select/poll/epoll esa ko'p fd'dan qaysi biri tayyor ekanini so'raydi. Node.js serverining haqiqiy strace'i ko'rsatadi: tarmoq I/O epoll_pwait bilan, fayl I/O esa threadpool'da va eventfd orqali uyg'otish bilan bajariladi. Readiness va completion farqi, regular file nega epoll'ga qo'shilmasligi, select'ning 1024 chegarasi va poll bilan epoll narxi real o'lchanadi. Laboratoriyada blocking server'ning head-of-line blocking'i, busy loop bilan readiness modelining syscall hisobi ko'rsatiladi va strace qatorini parse qiluvchi mashq beriladi."
duration: 55
sources:
  - id: man-select
    note: "select(2): fd_set, FD_SETSIZE (1024), 'tayyor' deyilgan fd'da keyingi read bloklanishi mumkinligi haqidagi ogohlantirish"
  - id: man-poll
    note: "poll(2): pollfd massivi, nfds va RLIMIT_NOFILE bilan bog'liq xato"
  - id: man-epoll
    note: "epoll(7): interest list va ready list, level va edge triggered farqi"
  - id: tlpi
    note: "63-bob (Alternative I/O Models): multiplexing, signal-driven I/O va epoll'ning solishtirilishi"
  - id: libuv-design
    note: "I/O loop iteratsiyasi (poll timeout qoidalari), fayl I/O threadpool'da bajarilishi va threadpool default hajmi"
quiz:
  - q: "Node.js server'ining `strace -f` chiqishida `epoll_pwait(15, [], 1024, 200, NULL, 8) = 0` qatori bor. Bu qator nimani bildiradi?"
    options:
      - "Server 200 ta hodisani qayta ishladi, 0 tasi xato bilan tugadi"
      - "epoll 15 ta fd'ni kuzatmoqda va 200 tasi tayyor emas"
      - "Loop 200 ms gacha uxlashga tayyor edi (eng yaqin timer shuncha vaqtdan keyin), hech qaysi fd tayyor bo'lmadi va 200 ms o'tib qaytdi"
      - "Chaqiruv xato bilan tugadi, chunki qaytish qiymati 0"
    answer: 2
    explain: "To'rtinchi argument (200) - timeout (ms), libuv uni eng yaqin timer'dan hisoblaydi (`setTimeout`). Ikkinchi argumentdagi `[]` - tayyor fd'lar ro'yxati, bo'sh. Qaytish qiymati tayyor fd'lar soni, 0 - timeout tugadi. Birinchi argument - epoll instance'ining o'z fd raqami (15), kuzatilayotgan fd'lar soni emas."
  - q: "`fs.readFile` chaqirilganda strace'da `openat`, `statx`, `read`, `close` turli thread'larda ko'rinadi va har biridan keyin eventfd'ga `write(19, ...)` bo'ladi. Nega fayl I/O socket kabi epoll bilan qilinmaydi?"
    options:
      - "Regular file doim tayyor hisoblanadi va epoll uni qabul qilmaydi (`EPERM`), shuning uchun libuv bloklovchi chaqiruvlarni threadpool'da bajaradi va loop'ni eventfd bilan uyg'otadi"
      - "Fayl I/O socket I/O'dan sekin, shuning uchun alohida thread kerak"
      - "Node.js epoll'ni faqat socket'lar uchun ishlatishni tanlagan, kernel esa fayllarni ham qabul qiladi"
      - "Disk I/O'da kernel doim `O_NONBLOCK` ni e'tiborga olib, `EAGAIN` qaytaradi"
    answer: 0
    explain: "`epoll_ctl` regular file uchun `EPERM` qaytaradi, `poll` esa uni har doim tayyor deydi, ya'ni 'tayyorlik' haqidagi savol fayl uchun ma'nosiz. `open(2)` ga ko'ra `O_NONBLOCK` regular file'larga ta'sir qilmaydi, shuning uchun to'rtinchi variant noto'g'ri. Ikkinchi va uchinchi variantlar sababni noto'g'ri ko'rsatadi: gap tezlikda emas, interfeys qobiliyatida."
  - q: "Server `select()` ishlatadi. 1500 ta ulanish ochilganda, yangi ulanishlar uchun xatti-harakat noaniq bo'lib qoladi (xotira buzilishi yoki xato). Sabab nima?"
    options:
      - "select() bir chaqiruvda ko'pi bilan 1024 ta hodisa qaytaradi"
      - "Kernel select() uchun `RLIMIT_NOFILE` ni 1024 qilib qo'yadi"
      - "select() faqat TCP socket'lar bilan ishlaydi"
      - "`fd_set` glibc'da 1024 bitli, `FD_SET` esa raqami 1024 va undan katta fd uchun noaniq xatti-harakat beradi; muhimi ulanishlar soni emas, fd raqami"
    answer: 3
    explain: "Chegara `FD_SETSIZE` (1024) fd raqamiga qo'yilgan: raqami 1024 dan katta bo'lgan har qanday fd (masalan 3 ta ulanish bor, lekin fd 1100) muammo beradi. Kernel'ning o'zi cheklov qo'ymaydi, cheklov glibc'ning `fd_set` turida. `poll` va `epoll` fd raqamiga bog'liq emas."
  - q: "Non-blocking socket'lar bilan yozilgan loop: `while (true) { for (const fd of fds) read(fd) }`. Trafik deyarli yo'q, lekin `top` da bu jarayon 100% CPU yeydi. Eng to'g'ri tuzatish?"
    options:
      - "Har read'dan oldin `sleep(1)` qo'yish: shunda kechikish nolga yaqin qoladi"
      - "Sikl o'rniga epoll_wait chaqirib, tayyor fd bo'lmaguncha kernel'da uxlash (timeout bilan), faqat tayyor fd'larni o'qish"
      - "Socket'larni yana blocking rejimga o'tkazish va har biriga thread ochish shart"
      - "O'qish buferini kattalashtirish"
    answer: 1
    explain: "Band sikl har aylanishda hammasi `EAGAIN` bo'lgan syscall'lar bilan CPU'ni yoqadi. `sleep` CPU'ni kamaytiradi, lekin kechikishni uyqu davriga teng qiladi. Multiplexing aynan shu uchun: kernel jarayonni uxlatadi va birinchi tayyor bo'lgan fd'da uyg'otadi. Thread-per-connection ishlaydi, lekin 'shart' emas, buferni kattalashtirish esa muammoga tegmaydi."
  - q: "10 000 ta ulanishdan har lahzada 5 tasida ma'lumot bor. `poll()` va `epoll_wait()` ning har chaqiruvdagi kernel ishi haqida to'g'ri gap qaysi?"
    options:
      - "Ikkalasida ham bir xil: ikkalasi 10 000 ta fd'ni tekshiradi"
      - "epoll sekinroq, chunki interest list'ni saqlaydi"
      - "poll har chaqiruvda butun massivni (10 000 fd) ko'rib chiqadi, epoll esa tayyor ro'yxatdagi (5) elementlarni qaytaradi"
      - "poll tezroq, chunki massivni nusxalash kerak emas"
    answer: 2
    explain: "Dars o'lchovida `poll` vaqti fd soniga chiziqli o'sdi (4000 fd'da 24 mikrosekund), `epoll_wait` esa 0.16 mikrosekundda qoldi. Sababi: poll har safar hamma fd'ning holatini so'raydi va massivni user space'dan o'qiydi; epoll kuzatuvlar ro'yxatini kernel'da saqlaydi va tayyor bo'lganlarini alohida ro'yxatga qo'shib boradi."
  - q: "Developer soket'ni `O_NONBLOCK` bilan ochgani kabi, 8 GB fayl uchun ham `open(path, O_RDONLY | O_NONBLOCK)` qilib, `read()` event loop'ni bloklamaydi deb o'ylaydi. Real holat qanday?"
    options:
      - "Fayl uchun `read()` xuddi socket kabi `EAGAIN` qaytaradi"
      - "Flag regular file'larga ta'sir qilmaydi: ma'lumot page cache'da yo'q bo'lsa `read()` baribir diskni kutib thread'ni uxlatadi"
      - "Kernel faylni avtomatik background thread'ga topshiradi"
      - "`open` xato bilan tugaydi: regular file uchun `O_NONBLOCK` taqiqlangan"
    answer: 1
    explain: "`open(2)` hujjatida aytilgan: regular file va block device'larda bu flag ta'sirsiz, disk faoliyati kerak bo'lsa I/O qisqa vaqtga bloklanadi. Shuning uchun fayl I/O uchun threadpool (libuv) yoki io_uring (78-dars) kerak. Birinchi va uchinchi variant mavjud bo'lmagan xatti-harakat, to'rtinchi variantdagi xato ham yo'q."
  - q: "Node.js ilovasida `UV_THREADPOOL_SIZE` default (4) va bir vaqtda 6 ta `fs.readFile` (har biri bir necha ms) hamda 4 ta `crypto.pbkdf2` (har biri 80 ms atrofida) boshlandi. Event loop va HTTP javoblari haqida nima to'g'ri?"
    options:
      - "Event loop 80 ms ga bloklanadi, chunki pbkdf2 asosiy thread'da hisoblanadi"
      - "Threadpool hajmi cheksiz kengayadi, shuning uchun hammasi bir vaqtda bajariladi"
      - "pbkdf2 chaqiruvlari o'zi kutadi, fs chaqiruvlari esa alohida pool'da"
      - "Loop bloklanmaydi, lekin 4 ta worker band bo'lgani uchun fayl operatsiyalari navbatda turadi va `readFile` 80 ms atrofida kechikishi mumkin"
    answer: 3
    explain: "libuv fayl operatsiyalari, `getaddrinfo` va crypto ishlarini bitta umumiy pool'da (default 4 thread) bajaradi. Loop thread'i bloklanmaydi, lekin pool to'lsa navbat paydo bo'ladi: tez fayl operatsiyalari og'ir crypto ishining orqasida kutadi. Alohida pool'lar yo'q, hajm esa `UV_THREADPOOL_SIZE` bilan belgilanadi (maksimum 1024)."
task:
  title: "epoll_pwait qatorini o'qiydigan parser"
  prompt: |
    `strace` chiqishidagi `epoll_wait`, `epoll_pwait` yoki `epoll_pwait2` qatorini tahlil qiluvchi `parseEpollWait(line)` funksiyasini yozing.

    Qator oldida PID bo'lishi mumkin (`strace -f`). Funksiya quyidagini qaytaradi:

    - `epfd`: birinchi argument (epoll fd);
    - `ready`: tayyor fd'lar ro'yxati, har biri `{ fd, events }`, bunda `fd` - `data={u32=...}` dagi son, `events` - hodisa nomlari massivi (`EPOLLIN|EPOLLRDHUP` bo'lsa ikki element);
    - `timeout`: timeout argumenti (ms, `-1` mumkin);
    - `ret`: `=` dan keyingi qaytish qiymati.

    Qator tugallanmagan bo'lsa (`<unfinished ...>`), boshqa syscall bo'lsa yoki `=` dan keyin natija bo'lmasa `null` qaytaring. Natija har chaqiruvda yangi massiv/obyekt bo'lsin, qatorlar testda har xil bo'ladi.
  lang: ts
  starter: |
    type Ready = { fd: number; events: string[] };
    type EpollCall = { epfd: number; ready: Ready[]; timeout: number; ret: number };

    function parseEpollWait(line: string): EpollCall | null {
      const m = line.match(/epoll_p?wait2?\((\d+), \[(.*)\], (\d+), (-?\d+)[^)]*\) = (-?\d+)/);
      if (!m) return null;
      // TODO: m[2] ichidan {events=..., data={u32=N, ...}} elementlarini ajrating
      return { epfd: Number(m[1]), ready: [], timeout: Number(m[4]), ret: Number(m[5]) };
    }

    const sample = '15573 epoll_pwait(15, [{events=EPOLLIN, data={u32=21, u64=21}}, {events=EPOLLOUT, data={u32=22, u64=22}}], 1024, 0, NULL, 8) = 2';
    console.log(JSON.stringify(parseEpollWait(sample)));
  solution: |
    type Ready = { fd: number; events: string[] };
    type EpollCall = { epfd: number; ready: Ready[]; timeout: number; ret: number };

    function parseEpollWait(line: string): EpollCall | null {
      const m = line.match(/epoll_p?wait2?\((\d+), \[(.*)\], (\d+), (-?\d+)[^)]*\) = (-?\d+)/);
      if (!m) return null;
      const ready: Ready[] = [];
      for (const e of m[2].matchAll(/\{events=([A-Z_|]+), data=\{u32=(\d+)/g))
        ready.push({ fd: Number(e[2]), events: e[1].split("|") });
      return { epfd: Number(m[1]), ready, timeout: Number(m[4]), ret: Number(m[5]) };
    }

    const sample = '15573 epoll_pwait(15, [{events=EPOLLIN, data={u32=21, u64=21}}, {events=EPOLLOUT, data={u32=22, u64=22}}], 1024, 0, NULL, 8) = 2';
    console.log(JSON.stringify(parseEpollWait(sample)));
  solutionNotes: |
    - Qator ikki qismdan iborat: argumentlar va `= N` natija. Bitta regex ularni ajratadi; `<unfinished ...>` qatorida `= N` yo'q, shuning uchun regex mos kelmaydi va `null` chiqadi. Boshqa syscall nomi (`read(...)`) ham shu tarzda chetlanadi.
    - `[(.*)\]` ochko'z (greedy) bo'lgani uchun u oxirgi `], 1024, ...` gacha ketadi; shu sabab elementlar ichidagi `}}` va `, ` ajratuvchilariga tegmaydi.
    - Hodisalar `EPOLLIN|EPOLLRDHUP` kabi `|` bilan birlashgan: `split("|")` ularni ajratadi. Hodisa nomi ichida kichik harf yoki raqam yo'q, shuning uchun `[A-Z_|]+` yetarli.
    - `epoll_wait` (eski, 4 argument) va `epoll_pwait` (6 argument) bir xil prefiksga ega; `[^)]*` timeout'dan keyingi `NULL, 8` bo'lagini yutib yuboradi.
  checklist:
    - "`ready` massivi har tayyor fd uchun bitta element beradi, `fd` `data={u32=...}` dan olinadi"
    - "`|` bilan birlashgan hodisalar alohida nomlarga ajraladi"
    - "Timeout `-1` bo'lganda ham to'g'ri son qaytadi"
    - "`<unfinished ...>` va boshqa syscall qatorlari uchun `null` qaytadi"
    - "PID prefiksi bor va yo'q qatorlar ikkalasi ham ishlaydi"
---

## Muammo

Node.js API servisingiz bitta jarayon, bitta asosiy thread. U bir vaqtda minglab ulanishni ushlab turadi va `top -H` da bu thread 3% CPU yeydi. Boshqa kuni xuddi shu servis sekinlashadi: javoblar 80 ms ga kechikadi, CPU esa hali ham bo'sh. Yana bir holat: yangi ulanish ochilganda `EMFILE` emas, balki jim `select` xatolari. Va nihoyat, `fs.readFile` "asinxron" deb yoziladi, lekin `strace` da uning ostida boshqa thread'lar ishlayotgani ko'rinadi.

Bu savollarga javob berish uchun "asinxron" so'zining kernel ichidagi ma'nosini bilish kerak. Thread read() chaqirganda uch narsa bo'lishi mumkin: kernel uni ma'lumot kelguncha uxlatadi, darhol xato bilan qaytaradi, yoki "tayyor bo'lganda xabar ber" deb so'raladi. Har biri boshqa dasturlash modeliga olib keladi. Bu darsda to'rt tushunchani ajratamiz: blocking, non-blocking, multiplexing va async, keyin Node.js (libuv) bularni qanday birlashtirishini haqiqiy `strace` bilan ko'ramiz.

## Asosiy g'oya

### Blocking I/O

Oddiy `read(fd, buf, n)`, agar fd'da ma'lumot bo'lmasa, thread'ni uxlatadi. Kernel uni scheduler'ning ishga tayyor ro'yxatidan chiqaradi, holati `S` (sleeping) bo'ladi va ma'lumot kelganda uyg'otadi. Thread uxlab turganda CPU sarflamaydi, bu blocking I/O'ning yaxshi tomoni. Yomon tomoni: shu thread boshqa hech narsa qila olmaydi. Bitta thread bir nechta mijozga xizmat qilsa, birinchi mijozning sekin so'rovi hammani kutdiradi. Bu head-of-line blocking deyiladi: navbatdagi birinchi element ketguncha qolganlar kutadi, ular tayyor bo'lsa ham.

Klassik yechim: har ulanishga alohida thread yoki jarayon. Har biri o'z read()'ida uxlaydi, scheduler tayyor bo'lganini ishga tushiradi. Bu ishlaydi va soddaligi uchun hozir ham ko'p joyda qo'llanadi, lekin har thread'ning stack'i va scheduler narxi bor (ko'p minglab ulanishda bu sezilarli bo'ladi).

### Non-blocking I/O va EAGAIN

`O_NONBLOCK` flag'i fd'ni shunday o'zgartiradi: operatsiya darhol bajarilmasa, kernel kutmaydi va `-1` bilan `EAGAIN` qaytaradi (Linux'da `EWOULDBLOCK` bilan bir xil). Real serverlar socket'ni boshidan shunday ochadi. Node.js `strace`'ida buni ko'rasiz: `accept4(21, NULL, NULL, SOCK_CLOEXEC|SOCK_NONBLOCK)`. Lekin non-blocking rejimning o'zi muammoni hal qilmaydi: endi savol "qachon qayta urinish kerak?" bo'ladi. Hamma fd'ni siklda aylanib `read()` qilish (busy loop) CPU'ni bekorga yoqadi, `sleep` qo'ysangiz kechikish paydo bo'ladi.

### Multiplexing: tayyor bo'lganini so'rash

Multiplexing savolni teskari qo'yadi: bitta chaqiruvda ko'p fd'ni berasiz va kernel ulardan birortasi tayyor bo'lguncha thread'ni uxlatadi. Chaqiruv qaytganda qaysi fd'lar tayyor ekani ma'lum, ularda `read()` bloklanmaydi. Linux'da shu uchun uch interfeys bor: `select`, `poll` va `epoll`. Ular bir vazifani bajaradi, lekin narxi va chegaralari farq qiladi (pastda).

Signal-driven I/O (`O_ASYNC` va `SIGIO`) ham bor: kernel tayyor bo'lganda signal yuboradi. Signal'lar navbatlanmaydi va handler ichida deyarli hech narsa qilib bo'lmaydi (58-darsda async-signal-safe qoidalari), shuning uchun u amalda kam ishlatiladi.

### Readiness va completion

Yuqoridagi hamma narsa readiness modeli: kernel "o'qisang bloklanmaysan" deydi, o'qishni esa o'zingiz bajarasiz va ma'lumot nusxasi sizning thread'ingizda ko'chiriladi. Async modelda (completion) operatsiyani kernel'ga topshirasiz va u tugagach natijani oladi: ma'lumot allaqachon buferda. Farq muhim: readiness uchun "tayyor" tushunchasi mavjud bo'lishi kerak. Socket, pipe, terminal uchun mavjud, regular file uchun yo'q: fayl "har doim tayyor" (diskdan o'qish baribir kutish talab qilishi mumkin). Shu sabab fayl I/O'ni readiness bilan qilib bo'lmaydi, completion mexanizmi (threadpool, Linux AIO, io_uring) kerak.

| Model | Ma'lumot kutish bosqichi | Kernel'dan nusxa olish | Linux'da |
|---|---|---|---|
| Blocking | thread uxlaydi | thread uxlaydi/ishlaydi | oddiy `read()` |
| Non-blocking | `EAGAIN` va qayta urinish | thread bajaradi | `O_NONBLOCK` |
| Multiplexing | `poll`/`epoll_wait` da uxlaydi | thread bajaradi | `select`, `poll`, `epoll` |
| Signal-driven | thread erkin, signal keladi | thread bajaradi | `O_ASYNC`, `SIGIO` |
| Async (completion) | kernel o'zi kutadi | kernel o'zi bajaradi | `io_uring` (78-dars) |

## Chuqurroq: select, poll, epoll va libuv

### Uchta interfeys narxi

`select(2)` bitmask (`fd_set`) oladi. glibc'da bu massiv 1024 bitli (`FD_SETSIZE`), va man sahifa buni "o'zgarmaydi" deb yozadi: raqami 1024 va undan katta fd'ni `FD_SET` ga berish aniqlanmagan xatti-harakat. E'tibor bering: chegara ulanishlar soniga emas, **fd raqamiga** qo'yilgan. Kernel o'zi cheklov qo'ymaydi, cheklov glibc turida. Bundan tashqari `select` mask'ni joyida o'zgartiradi, ya'ni har chaqiruvdan oldin uni qayta to'ldirish kerak.

`poll(2)` `struct pollfd` massivi oladi: fd raqami chegarasi yo'q, hodisalar `revents` maydonida qaytadi. Lekin ikkalasida ham kernel har chaqiruvda hamma fd'ni boshidan ko'radi: har bir fd'ning holatini so'raydi, uni kutish navbatiga qo'yadi va qaytayotganda olib tashlaydi. Ish miqdori kuzatilayotgan fd soniga proporsional, tayyor bo'lganlariga emas.

`epoll(7)` buni o'zgartiradi. Kernel ichida epoll instance bor, u ikki ro'yxatni saqlaydi: interest list (nimani kuzatayapsiz) va ready list (hozir tayyor bo'lganlar). `epoll_ctl` bilan fd'ni bir marta qo'shasiz, kernel esa fd'ning kutish navbatiga bir marta callback o'rnatadi. Hodisa kelganda shu callback fd'ni ready list'ga qo'shadi, `epoll_wait` esa shu ro'yxatni olib qaytadi. Shu sabab chaqiruv narxi tayyor fd soniga bog'liq (77-darsda ichkarisi to'liq).

Buni o'lchadik. Bitta tayyor pipe va qolgan hammasi bo'sh holatda, 20 000 ta chaqiruvning o'rtacha vaqti (C dasturi, `poll(pf, n, 0)` va `epoll_wait(ep, ev, 8, 0)`):

```text
   N   poll_us  epoll_us
   10       0.18       0.16
  100       0.71       0.16
 1000       5.82       0.16
 4000      24.03       0.16
```

`poll` fd soniga chiziqli o'sdi, `epoll_wait` esa o'zgarmadi. 10 ta fd'da farq sezilmaydi, shuning uchun kichik serverlarda `poll` ham yetarli bo'lishi mumkin. 10 000 ulanishli proxy yoki WebSocket gateway'da har chaqiruv uchun 60 mikrosekund atrofida hisob-kitob bor (chiziqli ekstrapolyatsiya, bu o'lchangan emas), ya'ni loop'ning katta qismi bekorga sarflanadi.

### "Tayyor" kafolat emas

Man sahifa `select(2)` da ogohlantiradi: kernel socket'ni o'qishga tayyor deyishi mumkin, lekin keyingi `read()` baribir bloklanishi mumkin (masalan ma'lumot kelgan, lekin checksum xato bo'lib tashlangan). Shuning uchun ishonchli dastur fd'ni har doim non-blocking qiladi va `EAGAIN` ni normal holat sifatida qaraydi. Blocking fd + multiplexing kombinatsiyasi kamdan-kam hollarda osilib qolishga olib keladi.

### Regular file va epoll

Python orqali tekshirdik:

```text
epoll_ctl(regular file): EPERM
poll(regular file): [(3, 1)]
read(non-blocking empty pipe): EAGAIN
poll(empty pipe, 0 ms): []
poll(after write): [(5, 1)]
select(fd=1106): filedescriptor out of range in select()
```

Birinchi qator: `epoll_ctl` regular file'ni `EPERM` bilan rad etadi. Ikkinchi qator: `poll` regular file'ni har doim tayyor (`POLLIN` = 1) deydi, bu tayyorlik haqida hech narsa bildirmaydi. Keyingi qatorlar: bo'sh non-blocking pipe `EAGAIN` beradi, `poll` bo'sh ro'yxat qaytaradi, yozilgandan keyin pipe tayyor bo'ladi. Oxirgi qator: Python `select` fd raqami 1024 dan oshganda xato beradi, C'da bu aniqlanmagan xatti-harakat. Bundan tashqari `open(2)` hujjatiga ko'ra `O_NONBLOCK` regular file va block device'larda ta'sirsiz: disk faoliyati kerak bo'lsa `read()` qisqa vaqtga baribir bloklanadi.

### libuv: socket epoll'da, fayl threadpool'da

Node.js ostidagi libuv ikki yo'lni birlashtiradi. libuv hujjatiga ko'ra tarmoq I/O har bir loop'ning o'z thread'ida non-blocking socket'lar va epoll bilan bajariladi, fayl operatsiyalari esa platforma uchun yagona primitiv bo'lmagani sababli threadpool'da bloklovchi chaqiruv sifatida ishlaydi. Pool'ning default hajmi 4 (`UV_THREADPOOL_SIZE`, maksimum 1024), u hamma loop'lar uchun umumiy va fayl operatsiyalari hamda `getaddrinfo`/`getnameinfo` shu yerda bajariladi. Node.js unga o'zining ishlarini ham (masalan `crypto.pbkdf2`) qo'yadi, quyidagi o'lchovda shu ko'rinadi.

Loop iteratsiyasida I/O kutish timeout'i shunday hisoblanadi: bajarilishi kerak bo'lgan ish (idle handle, yopilayotgan handle) bo'lsa 0, aks holda eng yaqin timer'gacha qolgan vaqt, timer bo'lmasa cheksiz. Shu qoida `epoll_pwait` ning to'rtinchi argumentini beradi.

Eslatma: bu mashinadagi Node 22 (libuv 1.51) loop'ning o'zi uchun `epoll_ctl` ni ham `io_uring` orqali batch qiladi: shu sabab `strace`'da `epoll_ctl` o'rniga `io_uring_enter` qatorlari ko'rinadi. libuv manba kodida (`src/unix/linux.c`) `epoll_ctl` operatsiyasi `IORING_OP_EPOLL_CTL` sifatida navbatga qo'yiladi. Fayl operatsiyalari uchun alohida io_uring halqasi esa libuv manba kodiga ko'ra faqat loop `UV_LOOP_USE_IO_URING_SQPOLL` bilan sozlanganda yaratiladi, default holatda yaratilmaydi: shuning uchun fayl ishi threadpool'da qoladi. io_uring o'zi 78-darsda.

## Misol: Node.js loop'i, blocking server va modellar

### Haqiqiy strace

Test servisi bitta jarayonda ham server, ham mijoz: 200 ms dan keyin `http.get` qiladi, server esa `fs.readFile('/etc/hostname')` bilan javob beradi.

```bash
strace -f -tt -o t2.txt -e trace=accept4,epoll_pwait,io_uring_enter,read,pread64,write,writev,pwrite64,openat,statx,fstat,close,recvfrom node srv2.js
```

Vaqt ustuni olib tashlangan, birinchi ustun - thread ID:

```text
15573 epoll_pwait(15, [], 1024, 0, NULL, 8) = 0
15573 epoll_pwait(15, [], 1024, 200, NULL, 8) = 0
15573 io_uring_enter(16, 1, 1, IORING_ENTER_GETEVENTS, NULL, 0) = 1
15573 epoll_pwait(15, [{events=EPOLLIN, data={u32=21, u64=21}}, {events=EPOLLOUT, data={u32=22, u64=22}}], 1024, 0, NULL, 8) = 2
15573 accept4(21, NULL, NULL, SOCK_CLOEXEC|SOCK_NONBLOCK) = 23
15573 write(22, "GET / HTTP/1.1\r\nHost: 127.0.0.1:"..., 64) = 64
15573 io_uring_enter(16, 2, 2, IORING_ENTER_GETEVENTS, NULL, 0) = 2
15573 io_uring_enter(16, 1, 1, IORING_ENTER_GETEVENTS, NULL, 0) = 1
15573 epoll_pwait(15, [{events=EPOLLIN, data={u32=23, u64=23}}], 1024, 0, NULL, 8) = 1
15573 read(23, "GET / HTTP/1.1\r\nHost: 127.0.0.1:"..., 65536) = 64
15616 openat(AT_FDCWD, "/etc/hostname", O_RDONLY|O_CLOEXEC) = 24
15616 write(19, "\1\0\0\0\0\0\0\0", 8) = 8
15573 epoll_pwait(15, [{events=EPOLLIN, data={u32=19, u64=19}}], 1024, 0, NULL, 8) = 1
15573 read(19, "\1\0\0\0\0\0\0\0", 1024) = 8
15573 epoll_pwait(15, [], 1024, 0, NULL, 8) = 0
15573 epoll_pwait(15,  <unfinished ...>
15617 statx(24, "", AT_STATX_SYNC_AS_STAT|AT_EMPTY_PATH, STATX_ALL, ...) = 0
15617 write(19, "\1\0\0\0\0\0\0\0", 8 <unfinished ...>
15573 <... epoll_pwait resumed>[{events=EPOLLIN, data={u32=19, u64=19}}], 1024, 4993, NULL, 8) = 1
15617 <... write resumed>) = 8
15573 read(19, "\1\0\0\0\0\0\0\0", 1024) = 8
15573 epoll_pwait(15, [], 1024, 0, NULL, 8) = 0
15573 epoll_pwait(15,  <unfinished ...>
15618 read(24, "vm\n", 3) = 3
15618 write(19, "\1\0\0\0\0\0\0\0", 8) = 8
15573 <... epoll_pwait resumed>[{events=EPOLLIN, data={u32=19, u64=19}}], 1024, 4993, NULL, 8) = 1
```

O'qish tartibi. Birinchi ikki qator: loop 200 ms timeout bilan uxladi (`setTimeout(..., 200)`), hech narsa kelmadi. Keyin ikki fd bir vaqtda tayyor: 21 (tinglovchi socket, `EPOLLIN`) va 22 (mijoz socket, ulanish tugadi: `EPOLLOUT`). `accept4` yangi socket'ni `SOCK_NONBLOCK` bilan qaytaradi (23), mijoz so'rovni `write` bilan yuboradi, keyingi `epoll_pwait` 23 ni tayyor deydi va `read(23)` 64 bayt oladi. Hammasi bitta asosiy thread'da (15573), `read` bloklanmadi, chunki epoll oldin tayyor degan.

Keyin `fs.readFile`. `openat(...)` boshqa thread'da (15616), natijadan keyin u fd 19 ga 8 bayt yozadi: bu `eventfd` (pastdagi `ls -l /proc/PID/fd` da `anon_inode:[eventfd]`), loop uni epoll'da kuzatadi va uyg'onib, `read(19)` bilan hisoblagichni o'qiydi. Har qadam (`statx`, `read`, `close`) alohida worker thread'da va har birining ostida yana eventfd bilan uyg'otish. Ya'ni `readFile` kernel'ga bitta so'rov emas, to'rt alohida bloklovchi chaqiruv va to'rt marta loop uyg'onishi. eventfd 77-darsda.

Jarayonning fd'lari (`ls -l /proc/PID/fd`, faqat 3 dan boshlanganlari) va thread'larining holati (`/proc/PID/task/*/comm` bilan `wchan`):

```text
3 -> anon_inode:[eventpoll]
4 -> anon_inode:[io_uring]
5 -> pipe:[44079]
6 -> pipe:[44079]
7 -> pipe:[44080]
8 -> pipe:[44080]
9 -> anon_inode:[eventfd]
10 -> anon_inode:[eventpoll]
11 -> anon_inode:[io_uring]
12 -> pipe:[38840]
13 -> pipe:[38840]
14 -> anon_inode:[eventfd]
15 -> anon_inode:[eventpoll]
16 -> anon_inode:[io_uring]
17 -> pipe:[44082]
18 -> pipe:[44082]
19 -> anon_inode:[eventfd]
20 -> /dev/null
21 -> socket:[44087]
```

```text
16684 node do_epoll_wait
16686 DelayedTaskSche do_epoll_wait
16687 node futex_do_wait
16688 node futex_do_wait
16689 node futex_do_wait
16690 node futex_do_wait
16691 node futex_do_wait
```

Hamma thread uxlab yotibdi: asosiy thread `do_epoll_wait` ichida (kutish nuqtasi), qolgan worker'lar `futex_do_wait` da navbat kutmoqda.

### Blocking server'ning head-of-line blocking'i

Endi shu g'oyani laboratoriyada ko'ramiz: ikki mijoz, server bitta jarayon. A mijozning so'rovi 100 ms da keladi, B ning so'rovi 10 ms da. Server A'dan boshlab blocking `read()` bilan xizmat qiladi. Ikkinchi variantda har mijozga alohida bola jarayon (thread-per-connection o'rniga):

```os run
// Bitta jarayonli server, ikki mijoz. A so'rovi 100 ms da, B so'rovi 10 ms da keladi.
// Server mijozlarga A, B tartibida blocking read() bilan xizmat qiladi.
function scenario(mode: "ketma-ket" | "har mijozga bola") {
  const k = new os.Kernel();
  const served: Record<string, number> = {};
  k.spawn(function* server(sys) {
    const [ra, wa] = yield sys.pipe();
    const [rb, wb] = yield sys.pipe();
    yield sys.fork(function* (s) { yield s.sleep(100); yield s.write(wa, "A\n"); return 0; }, "mijoz-A");
    yield sys.fork(function* (s) { yield s.sleep(10); yield s.write(wb, "B\n"); return 0; }, "mijoz-B");
    const conns: [string, number][] = [["A", ra], ["B", rb]];
    if (mode === "ketma-ket") {
      for (const [name, fd] of conns) {
        yield sys.read(fd);              // blocking: ma'lumot kelguncha jarayon uxlaydi
        served[name] = k.clock;
      }
    } else {
      for (const [name, fd] of conns)
        yield sys.fork(function* (s) { yield s.read(fd); served[name] = k.clock; return 0; }, "ishchi-" + name);
      for (let i = 0; i < 4; i++) yield sys.wait();
    }
    return 0;
  }, "server");
  k.run();
  return served;
}
const ready = { A: 100, B: 10 };
const rows = (["ketma-ket", "har mijozga bola"] as const).flatMap((mode) => {
  const s = scenario(mode);
  return ["A", "B"].map((c) => ({ rejim: mode, mijoz: c, tayyor_ms: ready[c as "A" | "B"], xizmat_ms: s[c], kutdi_ms: s[c] - ready[c as "A" | "B"] }));
});
os.table(rows);
```

```text
 rejim            | mijoz | tayyor_ms | xizmat_ms | kutdi_ms
------------------+-------+-----------+-----------+----------
 ketma-ket        | A     | 100       | 100       | 0
 ketma-ket        | B     | 10        | 100       | 90
 har mijozga bola | A     | 100       | 100       | 0
 har mijozga bola | B     | 10        | 10        | 0
```

Birinchi rejimda B so'rovi 10 ms da tayyor edi, lekin server A ning `read()` ida uxlab yotgani uchun B 100 ms da xizmat oldi: 90 ms bekorga kutdi. Ikkinchi rejimda har mijozning o'z `read()`'i bor, B darhol xizmat oldi. Model bitta CPU'li va mantiqiy soatli: haqiqiy Linux'da bola jarayonlarni scheduler turli yadrolarda ishlatadi, lekin tasavvur shu.

### Band sikl, uxlab-aylanish va readiness

Endi non-blocking variantlar. 4 ulanish, 1000 ms, har biriga 3 tadan xabar tasodifiy paytda keladi. Uch strategiya syscall soni va kechikish bo'yicha solishtiriladi:

```os run
// Model: 4 ulanish (fd 4-7), 1000 ms, har biriga 3 tadan xabar tasodifiy paytda keladi.
const rng = os.prng(76);
const arrivals: { t: number; fd: number }[] = [];
for (let fd = 4; fd < 8; fd++) for (let i = 0; i < 3; i++) arrivals.push({ t: Math.floor(rng() * 1000), fd });
arrivals.sort((a, b) => a.t - b.t);

// Non-blocking, har `period` ms da hamma fd'ni aylanib read() qiladi; EAGAIN kelguncha o'qiydi.
function sweep(period: number) {
  const left = arrivals.map((a) => ({ ...a }));
  let calls = 0, eagain = 0, delay = 0, handled = 0;
  for (let t = 0; t < 1000; t += period) {
    for (let fd = 4; fd < 8; fd++) {
      for (;;) {
        calls++;
        const i = left.findIndex((a) => a.fd === fd && a.t <= t);
        if (i < 0) { eagain++; break; }
        delay += t - left[i].t; handled++; left.splice(i, 1);
      }
    }
  }
  return { calls, eagain, avgDelay: delay / handled };
}

// Readiness: poll() xabar kelgan paytda uyg'onadi, tayyor fd'larni o'qiydi.
function readiness() {
  const times = [...new Set(arrivals.map((a) => a.t))];
  let calls = 0, eagain = 0;
  for (const t of times) {
    calls++;                                  // poll(): tayyor ro'yxatni qaytaradi
    for (const a of arrivals.filter((x) => x.t === t)) { calls += 2; eagain++; } // read() = ma'lumot, read() = EAGAIN
  }
  return { calls, eagain, avgDelay: 0 };
}

const fmt = (name: string, r: { calls: number; eagain: number; avgDelay: number }) =>
  ({ strategiya: name, syscall: r.calls, EAGAIN: r.eagain, o_rtacha_kechikish_ms: r.avgDelay.toFixed(1) });
os.table([fmt("band sikl (har 1 ms)", sweep(1)), fmt("uxlab-aylanish (har 10 ms)", sweep(10)), fmt("poll bilan", readiness())]);
```

```text
 strategiya                 | syscall | EAGAIN | o_rtacha_kechikish_ms
----------------------------+---------+--------+-----------------------
 band sikl (har 1 ms)       | 4012    | 4000   | 0.0
 uxlab-aylanish (har 10 ms) | 412     | 400    | 4.8
 poll bilan                 | 36      | 12     | 0.0
```

Band sikl kechikishni nolga yaqin ushlaydi, lekin 4012 ta syscall qiladi, shulardan 4000 tasi `EAGAIN`, ya'ni 12 ta foydali ish uchun CPU doim band. Har 10 ms da aylanish syscall'ni 10 marta kamaytiradi, lekin o'rtacha kechikish 4.8 ms ga ko'tariladi (xabar uyqu davrining o'rtasida keladi, shuning uchun davrning yarmi atrofida). `poll` bilan 36 syscall va nol kechikish: thread xabar kelgunga qadar kernel'da uxlaydi. Model faqat sanashni ko'rsatadi: haqiqiy `poll` chaqiruvi tayyor fd'larni qaytarishi uchun kernel ishi ham bor (yuqoridagi o'lchovda), model uni hisobga olmaydi.

### Mashq: epoll_pwait qatorini parse qilish

Real `strace -f` chiqishidan epoll chaqiruvlarini hisoblash tez-tez kerak bo'ladi: nechta chaqiruv `timeout 0` bilan (loop band), nechtasi bo'sh qaytdi. Pastdagi funksiya bitta qatorni tahlil qiladi. Starter faqat `epfd`, `timeout` va `ret` ni oladi, tayyor fd'lar ro'yxatini siz to'ldirasiz:

```os run
type Ready = { fd: number; events: string[] };
type EpollCall = { epfd: number; ready: Ready[]; timeout: number; ret: number };

function parseEpollWait(line: string): EpollCall | null {
  const m = line.match(/epoll_p?wait2?\((\d+), \[(.*)\], (\d+), (-?\d+)[^)]*\) = (-?\d+)/);
  if (!m) return null;
  // TODO: m[2] ichidan {events=..., data={u32=N, ...}} elementlarini ajrating
  return { epfd: Number(m[1]), ready: [], timeout: Number(m[4]), ret: Number(m[5]) };
}

const sample = '15573 epoll_pwait(15, [{events=EPOLLIN, data={u32=21, u64=21}}, {events=EPOLLOUT, data={u32=22, u64=22}}], 1024, 0, NULL, 8) = 2';
console.log(JSON.stringify(parseEpollWait(sample)));
```

```os test
check("bo'sh ro'yxat va timeout 200", () => {
  const r = parseEpollWait("15573 epoll_pwait(15, [], 1024, 200, NULL, 8) = 0");
  return !!r && r.ready.length === 0 && r.timeout === 200 && r.ret === 0 && r.epfd === 15;
});
check("ikki tayyor fd va ularning hodisalari", () => {
  const r = parseEpollWait("15573 epoll_pwait(15, [{events=EPOLLIN, data={u32=21, u64=21}}, {events=EPOLLOUT, data={u32=22, u64=22}}], 1024, 0, NULL, 8) = 2");
  return !!r && r.ready.length === 2 && r.ready[0].fd === 21 && r.ready[0].events[0] === "EPOLLIN" && r.ready[1].fd === 22 && r.ready[1].events[0] === "EPOLLOUT";
});
check("`|` bilan birlashgan hodisalar ajraladi", () => {
  const r = parseEpollWait("epoll_pwait(7, [{events=EPOLLIN|EPOLLRDHUP, data={u32=40, u64=40}}], 64, 5000, NULL, 8) = 1");
  return !!r && r.ready[0].events.join(",") === "EPOLLIN,EPOLLRDHUP" && r.ready[0].fd === 40;
});
check("eski epoll_wait va timeout -1", () => {
  const r = parseEpollWait("4321 epoll_wait(5, [{events=EPOLLIN, data={u32=9, u64=9}}], 64, -1) = 1");
  return !!r && r.epfd === 5 && r.timeout === -1 && r.ret === 1 && r.ready[0].fd === 9;
});
check("tugallanmagan va boshqa syscall qatorlari null", () => {
  return parseEpollWait("15573 epoll_pwait(15,  <unfinished ...>") === null && parseEpollWait('15573 read(19, "\\1\\0\\0\\0\\0\\0\\0\\0", 1024) = 8') === null;
});
check("har chaqiruv yangi obyekt qaytaradi", () => {
  const l = "1 epoll_pwait(3, [{events=EPOLLIN, data={u32=8, u64=8}}], 8, 0, NULL, 8) = 1";
  const a = parseEpollWait(l), b = parseEpollWait(l);
  return !!a && !!b && a !== b && a.ready !== b.ready;
});
```

Yechim g'oyasi: `matchAll` bilan har `{events=..., data={u32=N` elementini topib, hodisalarni `|` bo'yicha ajrating. Argumentlar ichida `]` yoki `}` bo'lgan boshqa qatorlar uchun regex tugallangan `= N` natijani talab qiladi.

## Qachon qo'llamaslik kerak

Multiplexing har doim yaxshi emas. 50-100 ulanishli, har so'rovi CPU'ni ko'p yeydigan servisda thread-per-connection oddiyroq va kam xato beradi: event loop esa har ishning kichik bo'laklarga bo'linishini va bitta sinxron og'ir hisob hammani to'xtatishini talab qiladi (Node'da uzun `JSON.parse` yoki regex loop thread'ini egallaydi, shu vaqt hamma ulanish kutadi).

Boshqa noto'g'ri tasavvurlar. "Async" va "thread yo'q" bir narsa emas: libuv fayl ishi uchun thread'lar ishlatadi va pool 4 ta bilan cheklangan, shuning uchun to'rt og'ir `crypto.pbkdf2` fayl o'qishni ham kutdiradi. Pool hajmini oshirish (`UV_THREADPOOL_SIZE`) yordam beradi, lekin CPU yadrolari sonidan keyin foyda kamayadi. O'lchovda `UV_THREADPOOL_SIZE=1` bilan 8 ta `pbkdf2` chiziqli ketma-ket tugadi (85, 175, 253, 340, 419, 506, 586, 673 ms), default 4 bilan to'rttalik to'lqinlar paydo bo'ldi (79 ms atrofida to'rttasi, 154 ms atrofida qolganlari). Ikkinchi urinishda bu tartib biroz o'zgardi, chunki mashinada boshqa yuk bor: faqat to'lqinlar shaklini ko'ring.

`O_NONBLOCK` fayl uchun yordam bermaydi. `select` 1024 dan oshgan fd bilan ishlamaydi. Edge-triggered epoll'da qo'shimcha qoidalar bor (77-dars). Va yangi loyihada fayl I/O uchun threadpool o'rniga io_uring'ni ko'rib chiqish mumkin, lekin u ham o'z xarajati va xavfsizlik masalalariga ega (78-dars).

## Production'da

Node jarayoni sog'lom bo'lsa, asosiy thread ko'p vaqt `do_epoll_wait` da bo'ladi: `cat /proc/PID/task/*/wchan` yoki `top -H` bilan ko'ring. Agar asosiy thread doim `R` va 100% CPU bo'lsa, loop sinxron ish bilan band: `perf_hooks.monitorEventLoopDelay` bilan loop kechikishini o'lchang (p99 yuz millisekundlar bo'lsa muammo bor). Worker thread'lar doim band va fayl operatsiyalari kechiksa, `UV_THREADPOOL_SIZE` ni oshirish yoki crypto ishini boshqa jarayonga ajratishni ko'rib chiqing.

Qaysi syscall'lar ishlatilayotganini `strace -f -c -p PID` (umumiy hisob) yoki `-e trace=epoll_pwait,accept4` bilan ko'ring. Juda ko'p `epoll_pwait(..., 0, ...) = 0` qatorlari loop band aylanayotganining belgisi. `ls -l /proc/PID/fd` da `eventpoll`, `eventfd` va `socket` fd'larni ko'rasiz, `ulimit -n` esa ulanishlar soniga mos bo'lishi kerak (`EMFILE`). Fd raqami 1024 dan oshgan jarayonda `select` ishlatadigan eski kutubxonalarni qidiring.

## Xulosa

- Blocking `read()` thread'ni uxlatadi: oddiy, lekin bitta thread bitta ulanishga bog'lanadi va head-of-line blocking beradi.
- `O_NONBLOCK` kutishni `EAGAIN` ga almashtiradi; busy loop CPU'ni yeydi, uxlab-aylanish kechikish qo'shadi.
- `select`/`poll` har chaqiruvda hamma fd'ni ko'radi (narx fd soniga chiziqli, `select` da raqam chegarasi 1024), `epoll` esa tayyor ro'yxatni qaytaradi (o'lchovda narx o'zgarmadi).
- Readiness ("bloklanmaysan") va completion ("tugadi") farqli modellar; regular file uchun readiness ma'nosiz (`EPERM`, `O_NONBLOCK` ta'sirsiz).
- Node.js socket'larni bitta thread'da epoll bilan, fayl ishini threadpool'da (default 4) bajaradi va worker'lar loop'ni eventfd bilan uyg'otadi.
- `strace -f` va `/proc/PID/{fd,task/*/wchan}` loop sog'lig'ini ko'rsatadi: asosiy thread `do_epoll_wait` da bo'lishi normal.
