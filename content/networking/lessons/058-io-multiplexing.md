---
n: 58
slug: io-multiplexing
title: "Blocking va non-blocking IO: select, poll, epoll"
summary: "Bitta thread minglab ulanishni qanday boshqaradi: blocking va non-blocking IO farqi, nega faqat non-blocking yetmaydi, select (FD_SETSIZE 1024 chegarasi), poll va epoll (interest list va ready list). Level-triggered va edge-triggered rejimlar va ET tuzoqlari, event loop sxemasi. Real strace va /proc fdinfo, select'ning descriptor chegarasidagi xatosi, poll va epoll narxining ulanishlar soniga bog'liqligi o'lchovi. Simulyatorda blocking, thread pool va event loop taqqoslanadi, o'quvchi mini epoll yozadi."
duration: 50
sources:
  - id: man-epoll7
    note: "epoll(7): epoll instance'ning interest list va ready list'i, level-triggered va edge-triggered rejimlar, ET uchun non-blocking descriptor va EAGAIN gacha o'qish qoidasi; epoll_ctl(2): EPOLLET, EPOLLEXCLUSIVE (Linux 4.5 dan), EPOLLHUP va EPOLLERR har doim xabar qilinishi, EPERM; epoll_wait(2): timeout millisekundda"
  - id: man-select2
    note: "select(2): fd_set va FD_SETSIZE (1024) chegarasi, yadroda qat'iy chegara yo'q (glibc fd_set o'lchami), 1023 dan katta descriptor'lar uchun poll yoki epoll tavsiyasi"
  - id: unp
    note: "I/O Multiplexing bobi: select va poll modeli, blocking, non-blocking va multiplexing IO modellari taqqoslashi (kitob fon manbasi sifatida, matni shu mashinada tekshirilmagan)"
quiz:
  - q: "Dasturchi 10 000 ta ulanishni bitta thread'da boshqarish uchun hamma socket'ni non-blocking qildi va ularni sikl bilan ketma-ket `recv()` qilib chiqyapti. CPU 100%, lekin ko'p chaqiruv `EAGAIN` qaytaryapti. Muammo nimada?"
    options:
      - "Non-blocking rejim sekin ishlaydi: har bir socket'ni blocking rejimga qaytarish kerak"
      - "`recv()` non-blocking socket'da EAGAIN qaytarmasligi kerak, demak socket'lar buzilgan"
      - "Qaysi socket tayyorligi noma'lum, shuning uchun hammasini bekorga aylanib chiqyapti"
      - "Kernel har EAGAIN'da buferni tozalaydi va ma'lumotni qayta-qayta kutishga majbur qiladi"
    answer: 2
    explain: "Non-blocking rejim faqat 'tayyor emas, kutmayman' deydi. Qaysi socket tayyorligini bilish uchun I/O multiplexing kerak (select, poll, epoll): thread tayyor socket paydo bo'lguncha uxlaydi va uyg'onganda faqat tayyorlarni ishlaydi. Aks holda band kutish (busy loop) 100% CPU yeydi."
  - q: "Eski kod `select()` ishlatadi. Ulanishlar 1000 dan oshgach yangi ulanishlarda `filedescriptor out of range in select()` xatosi chiqdi. Sabab va yechim?"
    options:
      - "fd raqami FD_SETSIZE (1024) dan oshgan; poll yoki epoll ishlatish kerak"
      - "Kernel bir jarayonga 1024 dan ortiq socket bermaydi; jarayonni bo'lish kerak"
      - "select() timeout'i 1000 ulanishga yetmayapti; timeout'ni oshirish kerak"
      - "Listen navbati 1024 da to'lgan; `somaxconn` qiymatini oshirish kerak"
    answer: 0
    explain: "Linux yadrosi descriptor sonini select uchun cheklamaydi, lekin glibc'dagi fd_set 1024 bitli massiv va FD_SETSIZE 1024. Raqami 1023 dan katta descriptor'ni unga qo'yib bo'lmaydi (Python buni ValueError bilan aytadi). Bu `ulimit -n` yoki somaxconn bilan bog'liq emas. poll va epoll bu chegarani bilmaydi."
  - q: "Edge-triggered epoll'da server 10 bayt kelgan socket'dan 4 bayt o'qidi va keyingi `epoll_wait()` ga o'tdi. Boshqa ma'lumot kelmadi. Nima bo'ladi?"
    options:
      - "epoll_wait() darhol qaytadi, chunki 6 bayt hali o'qilmay buferda turibdi"
      - "epoll_wait() yangi hodisa kutib uxlaydi, 6 bayt o'qilmay qoladi va mijoz osiladi"
      - "Kernel o'qilmay qolgan 6 baytni tashlaydi va keyingi ma'lumotni kuta boshlaydi"
      - "epoll_wait() EAGAIN qaytaradi va socket interest list'dan o'chirib yuboriladi"
    answer: 1
    explain: "ET faqat holat o'zgarganda (yangi ma'lumot kelganda) hodisa beradi. 6 bayt bufer'da qolgan, lekin yangi 'o'zgarish' yo'q. Shuning uchun ET rejimida socket non-blocking bo'lishi va hodisadan keyin read() EAGAIN qaytarguncha o'qilishi kerak. Level-triggered rejimda esa epoll_wait() 6 bayt turganda ham darhol qaytardi."
  - q: "Server 20 000 ta asosan jim turgan ulanishni ushlab turadi, har lahzada ularning bir nechtasi faol. Nega `poll()` va `epoll_wait()` narxi bunchalik farq qiladi?"
    options:
      - "epoll hodisalarni bir nechta thread'da parallel tekshiradi, poll esa bitta thread'da"
      - "poll har chaqiruvda 20 000 yozuvni tekshiradi, epoll esa faqat tayyorlarini qaytaradi"
      - "poll har ulanishga alohida syscall qiladi, epoll ularni bitta paketga birlashtiradi"
      - "epoll descriptor holatini bir marta keshlaydi va keyin uni umuman tekshirmaydi"
    answer: 1
    explain: "poll'da narx ro'yxat uzunligiga (hamma ulanishga), epoll'da tayyor hodisalar soniga proporsional. Darsdagi o'lchovda 4000 ta socket-pair'da bitta tayyor fd bilan poll ~292 mks, epoll ~0.5 mks oldi. Ikkala chaqiruv ham bitta thread'da ishlaydi, epoll oddiy kesh emas: kernel tayyorlikni hodisalar orqali yangilaydi."
  - q: "Node.js serverining yagona thread'ida bitta so'rov 300 ms sinxron hisoblash (masalan katta JSON.parse) qilmoqda. Shu paytda ulangan boshqa mijozlar nimani ko'radi?"
    options:
      - "Hech narsa sezmaydi: har biriga Node alohida thread'da xizmat ko'rsatadi"
      - "Kernel javobsiz qolgan ulanishlarni 300 ms davomida RST bilan uzib tashlaydi"
      - "Ularning so'rovlari 300 ms gacha kutadi: event loop hodisalarni olib ishlay olmaydi"
      - "Yangi ulanishlar kutadi, mavjud ulanishlardagi so'rovlar esa ta'sirlanmaydi"
    answer: 2
    explain: "Event loop bitta thread: handler to'xtamaguncha keyingi epoll_wait() chaqirilmaydi. Mavjud ulanishlardagi so'rovlar ham, yangi ulanishlar ham (ular accept queue'da turadi) kutadi. Shuning uchun event loop handler'lari qisqa bo'lishi yoki og'ir ish worker thread'ga berilishi kerak (59-dars)."
  - q: "Bir nechta worker jarayon bitta listening socket'ni o'zining epoll instance'iga qo'shgan. Yangi ulanish kelganda hammasi uyg'onadi, bittasi accept qiladi, qolganlari bekorga uyg'ongan. Bu muammo va yechim?"
    options:
      - "Thundering herd; EPOLLEXCLUSIVE bilan hammasi emas, bir qismi uyg'onadi"
      - "Memory leak; har ulanishdan keyin epoll instance'ni qayta yaratish kerak"
      - "Deadlock; listening socket'da accept() ni blocking rejimga o'tkazish kerak"
      - "Starvation; EPOLLONESHOT bilan worker'larni qat'iy navbatga qo'yish kerak"
    answer: 0
    explain: "Bir nechta epoll instance'i bitta fd'ni kuzatganda standart holatda hammasiga hodisa keladi (thundering herd). epoll_ctl hujjatiga ko'ra EPOLLEXCLUSIVE bilan bir yoki bir nechta instance uyg'otiladi, hammasi emas. EPOLLONESHOT esa boshqa vazifa: hodisadan keyin fd'ni o'chirib qo'yadi, qayta yoqmaguncha boshqa hodisa kelmaydi."
task:
  title: "Mini epoll: level-triggered va edge-triggered"
  prompt: |
    `MiniEpoll` klassida `wait()` metodini yozing. Klass epoll'ning faqat bitta jihatini modellashtiradi: o'qishga tayyorlik.

    - `add(fd, mode)` - descriptor'ni `"LT"` (level-triggered) yoki `"ET"` (edge-triggered) rejimda ro'yxatga oladi.
    - `deliver(fd, n)` - kernel fd'ga `n` bayt yetkazdi (bufer o'sadi).
    - `read(fd, n)` - ilova ko'pi bilan `n` bayt o'qiydi; bufer bo'sh bo'lsa `-1` (EAGAIN).
    - `wait()` - `epoll_wait`: tayyor descriptor'lar raqamlari, o'sish tartibida.

    Qoidalar: bufer bo'sh descriptor hech qachon tayyor emas. LT descriptor bufer bo'sh bo'lmaguncha har `wait()` da qaytadi. ET descriptor faqat oxirgi `wait()` dan beri unga yangi ma'lumot kelgan (`deliver`) bo'lsa va bufer bo'sh bo'lmasa qaytadi, o'qilmay qolgan ma'lumot yangi hodisa hosil qilmaydi.

    Testlar bu modelni shu darsda real `select.epoll` bilan tekshirilgan xatti-harakat bilan solishtiradi.
  lang: ts
  starter: |
    type Mode = "LT" | "ET";

    class MiniEpoll {
      private buffered = new Map<number, number>(); // fd -> o'qilmagan bayt (kernel buferida)
      private mode = new Map<number, Mode>();
      private fresh = new Set<number>(); // oxirgi wait'dan beri yangi ma'lumot kelgan fd'lar

      add(fd: number, mode: Mode) {
        this.mode.set(fd, mode);
        this.buffered.set(fd, 0);
      }
      /** Kernel: fd'ga n bayt keldi. */
      deliver(fd: number, n: number) {
        this.buffered.set(fd, (this.buffered.get(fd) ?? 0) + n);
        this.fresh.add(fd);
      }
      /** Ilova: fd'dan ko'pi bilan n bayt o'qiydi. Bufer bo'sh bo'lsa -1 (EAGAIN). */
      read(fd: number, n: number): number {
        const have = this.buffered.get(fd) ?? 0;
        if (have === 0) return -1;
        const k = Math.min(n, have);
        this.buffered.set(fd, have - k);
        return k;
      }
      /** epoll_wait: tayyor fd'lar, o'sish tartibida. */
      wait(): number[] {
        // TODO: ET descriptor faqat yangi ma'lumot kelgan bo'lsa qaytadi; wait'dan keyin hodisalar tozalanadi
        const ready: number[] = [];
        for (const [fd, bytes] of this.buffered) if (bytes > 0) ready.push(fd);
        return ready.sort((a, b) => a - b);
      }
    }

    const ep = new MiniEpoll();
    ep.add(3, "LT");
    ep.add(4, "ET");
    ep.deliver(3, 10);
    ep.deliver(4, 10);
    console.log(ep.wait()); // [3, 4]
    ep.read(3, 4);
    ep.read(4, 4);
    console.log(ep.wait()); // LT: [3]. ET: [] bo'lishi kerak
  solution: |
    type Mode = "LT" | "ET";

    class MiniEpoll {
      private buffered = new Map<number, number>(); // fd -> o'qilmagan bayt (kernel buferida)
      private mode = new Map<number, Mode>();
      private fresh = new Set<number>(); // oxirgi wait'dan beri yangi ma'lumot kelgan fd'lar

      add(fd: number, mode: Mode) {
        this.mode.set(fd, mode);
        this.buffered.set(fd, 0);
      }
      /** Kernel: fd'ga n bayt keldi. */
      deliver(fd: number, n: number) {
        this.buffered.set(fd, (this.buffered.get(fd) ?? 0) + n);
        this.fresh.add(fd);
      }
      /** Ilova: fd'dan ko'pi bilan n bayt o'qiydi. Bufer bo'sh bo'lsa -1 (EAGAIN). */
      read(fd: number, n: number): number {
        const have = this.buffered.get(fd) ?? 0;
        if (have === 0) return -1;
        const k = Math.min(n, have);
        this.buffered.set(fd, have - k);
        return k;
      }
      /** epoll_wait: tayyor fd'lar, o'sish tartibida. */
      wait(): number[] {
        const ready: number[] = [];
        for (const [fd, bytes] of this.buffered) {
          if (bytes === 0) continue;
          if (this.mode.get(fd) === "LT" || this.fresh.has(fd)) ready.push(fd);
        }
        this.fresh.clear();
        return ready.sort((a, b) => a - b);
      }
    }

    const ep = new MiniEpoll();
    ep.add(3, "LT");
    ep.add(4, "ET");
    ep.deliver(3, 10);
    ep.deliver(4, 10);
    console.log(ep.wait()); // [3, 4]
    ep.read(3, 4);
    ep.read(4, 4);
    console.log(ep.wait()); // LT: [3]. ET: [] bo'lishi kerak
  solutionNotes: |
    - Har descriptor uchun ikki holatni saqlaymiz: bufer uzunligi va `fresh` bayrog'i (oxirgi `wait()` dan beri yangi ma'lumot kelganmi). LT faqat buferga qaraydi, ET bufer va `fresh` ikkalasiga.
    - Bufer bo'sh descriptor ET'da ham qaytmaydi: ma'lumot kelib, `wait()` dan oldin to'liq o'qilgan bo'lsa, tayyor emas. Real epoll ham tayyorlikni qaytarishdan oldin qayta tekshiradi, shuning uchun hodisa bor, lekin o'qiladigan narsa yo'q holda ET descriptor'ni ham qaytarmaydi (darsdagi Python tajribasida oxirgi qadam).
    - `wait()` oxirida `fresh` ni tozalash ET'ning "hodisa bir marta" xususiyatini beradi: 10 baytdan 4 tasi o'qilgach, 6 bayt bufer'da qoladi, lekin yangi `deliver` bo'lmaguncha ET uni ko'rsatmaydi. Shuning uchun ET'da `EAGAIN` gacha o'qish shart.
    - Natijani raqam bo'yicha saralash testlarni aniq qiladi: `Map` tartibi qo'shilish tartibi bo'yicha, epoll esa tayyorlik tartibida beradi, bizning modelda esa fd tartibi aniqlik uchun tanlangan.
  checklist:
    - "Bufer bo'sh descriptor tayyor emas (LT ham, ET ham)"
    - "LT: bufer bo'sh bo'lmaguncha har wait() da qaytadi"
    - "ET: faqat oxirgi wait() dan beri yangi ma'lumot kelgan bo'lsa qaytadi"
    - "wait() ET hodisalarini tozalaydi, natija o'sish tartibida"
---

## Muammo

GPS trekerlar uchun server yozyapsiz. Har treker TCP ulanishni ochib qo'yadi va har 10 soniyada 80 baytlik nuqta yuboradi. 10 000 treker degani 10 000 ochiq ulanish, ularning aksariyati har lahzada jim. Birinchi, eng sodda g'oya: har ulanishga alohida thread. `accept()` yangi ulanish olsa, thread yaratamiz, u `read()` da uxlaydi, ma'lumot kelganda uyg'onadi. Kod oddiy, lekin 10 000 thread har biri o'z stekini (virtual xotira) va kernel rejalashtiruvchisidagi yozuvni talab qiladi, kernel esa ular orasida CPU'ni almashtirib turishi kerak.

Node.js bitta thread'da shu ulanishlarning hammasiga xizmat qiladi. Qanday? Va nega bitta sekin handler butun serverni to'xtatib qo'yadi? Javob I/O multiplexing'da: bitta thread ko'p socket'ni kuzatadi va faqat tayyor bo'lganlarini ishlaydi.

## Asosiy g'oya

### Blocking va non-blocking

Standart holatda socket **blocking**: `recv()` ma'lumot kelguncha, `accept()` ulanish kelguncha thread'ni to'xtatadi. Thread uxlayotganda boshqa ish qila olmaydi. Bu tushunarli, lekin bitta thread bitta socket'ga bog'lanib qoladi.

Socket'ni **non-blocking** qilsak (`O_NONBLOCK`), chaqiruvlar hech qachon kutmaydi: tayyor bo'lmasa darhol xato bilan qaytadi. 56-darsda ko'rdik: `accept()` navbat bo'sh bo'lsa `EAGAIN`, `connect()` esa `EINPROGRESS` qaytaradi. `recv()` ham shunday: bufer bo'sh bo'lsa `EAGAIN`. Endi bitta thread ko'p socket bilan ishlay oladi, lekin yangi savol paydo bo'ladi: qaysi socket'ga hozir murojaat qilish kerak? Hammasini sikl bilan aylanib chiqsak, 10 000 ta chaqiruvning deyarli hammasi `EAGAIN` beradi va CPU 100% bandligicha qoladi (busy loop).

### Readiness: "tayyor bo'lganda ayt"

Yechim: kernel'dan so'rash "mana bu 10 000 descriptor ichida qaysi biri hozir o'qishga yoki yozishga tayyor? Hech biri tayyor bo'lmasa, tayyor bo'lguncha meni uxlat". Bu **I/O multiplexing**. Thread bitta chaqiruvda ko'p descriptor'ni kuzatadi, ko'rsatilgan hodisa bo'lganda uyg'onadi va faqat tayyor descriptor'lar bilan non-blocking `recv()`/`send()` bajaradi (ular endi `EAGAIN` bermaydi). Linux'da bunday uch mexanizm bor: `select`, `poll`, `epoll`.

```mermaid
flowchart TD
    W["epoll_wait / poll / select"] -->|"tayyor ro'yxat"| L["Handler'lar: har tayyor fd uchun recv, ish, send"]
    L -->|"keyingi iteratsiya"| W
    T["Taymerlar"] -.->|"wait timeout = eng yaqin taymerga qolgan vaqt"| W
```

Bu **event loop**: `wait`, tayyor fd'larni ishla, yana `wait`. Barcha ilova kodi (handler'lar) shu bitta thread'da ketma-ket bajariladi. Taymerlar uchun ham alohida thread yo'q: `wait` chaqiruvining timeout argumenti eng yaqin taymergacha qolgan vaqtga qo'yiladi (epoll_wait'da timeout millisekundlarda).

## Chuqurroq: uch mexanizm

### select

`select()` descriptor'larni uch `fd_set` ga (o'qish, yozish, istisno) oladi. `fd_set` - bitlar massivi, har descriptor raqami bitta bit. Ikki muammo bor:

- **Chegara.** `select(2)` hujjatiga ko'ra u faqat `FD_SETSIZE` (1024) dan kichik raqamli descriptor'larni kuzata oladi va bu chegara o'zgarmaydi. Linux yadrosi qat'iy chegara qo'ymaydi, ammo glibc `fd_set` ni qat'iy o'lchamli qiladi. Raqami 1023 dan katta descriptor uchun hujjat noaniq xatti-harakat deydi, va zamonaviy dasturlarga `poll` yoki `epoll` tavsiya qiladi.
- **Narx.** Hujjatga ko'ra `select` qaytganda to'plamlar joyida o'zgartiriladi (tayyorlarni ko'rsatadi), shuning uchun tsiklda ularni har chaqiruvdan oldin qaytadan to'ldirish shart. `nfds` argumenti (eng katta descriptor raqami + 1) kernel qancha bitni ko'rib chiqishini belgilaydi, ya'ni narx descriptor raqamlariga bog'liq.

### poll

`poll()` `pollfd` massivini oladi (fd, kuzatiladigan hodisalar, qaytgan hodisalar). 1024 chegarasi yo'q, hodisalar o'qish va yozishni alohida belgilaydi. Lekin masshtab muammosi qoladi: har chaqiruvda butun massiv kernel'ga nusxalanadi va kernel hammasini tekshiradi. 10 000 ulanishdan 5 tasi faol bo'lsa ham, ish 10 000 ga proporsional.

### epoll

`epoll` bu muammoni holatni kernel'da saqlash bilan hal qiladi. epoll(7) hujjatiga ko'ra **epoll instance** kernel ichidagi struktura bo'lib, ikki ro'yxatni saqlaydi:

- **interest list** - kuzatilayotgan descriptor'lar. `epoll_ctl(ADD, MOD, DEL)` bilan o'zgartiriladi. Bir marta qo'shiladi va keyingi chaqiruvlarda qayta uzatilmaydi.
- **ready list** - interest list'ning tayyor qismi. Kernel uni I/O faolligi natijasida dinamik to'ldiradi.

`epoll_wait()` ready list'dan olingan hodisalarni qaytaradi. Narx tayyor hodisalar soniga proporsional, kuzatilayotganlar soniga emas. Shuning uchun epoll "ko'p ulanish, kam faol" holat uchun mos: aynan GPS trekerlar, WebSocket'lar, keep-alive HTTP.

### Level-triggered va edge-triggered

epoll ikki rejimda ishlaydi. **Level-triggered (LT)**, standart: descriptor o'qishga tayyor bo'lgan holat davom etguncha (buferda ma'lumot bor) har `epoll_wait()` uni qaytaradi. Bu `poll` bilan bir xil semantika: hujjat aytishicha, LT rejimida epoll shunchaki tezroq `poll`. **Edge-triggered (ET)**, `EPOLLET` bayrog'i bilan: hodisa faqat holat o'zgarganda, ya'ni yangi ma'lumot kelganda beriladi. Hujjatdagi tuzoq: 2 KB yozilgan, ilova 1 KB o'qidi va yana `epoll_wait()` chaqirdi: ET'da u osilib qolishi mumkin, chunki bufer'da ma'lumot bor, lekin yangi hodisa yo'q, narigi tomon esa javob kutayotgan bo'lishi mumkin. Shuning uchun hujjat ET'dan faqat ikki shartda foydalanishni aytadi: non-blocking descriptor'lar bilan, va `read`/`write` `EAGAIN` qaytarganidan keyingina keyingi hodisani kutish bilan.

`EPOLLONESHOT` esa hodisadan keyin descriptor'ni o'chirib qo'yadi, qayta yoqmaguncha boshqa hodisa kelmaydi (ko'p thread bir socket'ni bir vaqtda o'qimasligi uchun). `EPOLLEXCLUSIVE` (Linux 4.5 dan) ko'p epoll instance bitta fd'ni kuzatganda hammasi emas, bir yoki bir nechtasi uyg'onishini ta'minlaydi: bir nechta jarayon bitta listening socket'ni kuzatganda **thundering herd** (hammasi bekorga uyg'onishi) ni kamaytiradi. `EPOLLHUP` va `EPOLLERR` ni ko'rsatish shart emas: epoll_wait ularni har doim xabar qiladi. Oddiy fayl yoki katalog descriptor'ni epoll'ga qo'shib bo'lmaydi (`EPERM`): faylni "tayyor emas" deb bo'lmaydi, shuning uchun libuv fayl I/O ni thread pool'da bajaradi (59-dars).

| | select | poll | epoll |
|---|---|---|---|
| Descriptor chegarasi | FD_SETSIZE = 1024 | yo'q | yo'q |
| Har chaqiruvda uzatiladi | uchta bit to'plam | butun massiv | faqat o'zgarishlar (`epoll_ctl`) |
| Narx | kuzatilganlar soniga | kuzatilganlar soniga | tayyorlar soniga |
| Rejimlar | faqat level | faqat level | level va edge |
| Platforma | hamma Unix | hamma Unix | faqat Linux (BSD'da kqueue) |

## Misol: real chaqiruvlar va model

### epoll'ning ishlashi: strace va fdinfo

Python'da eng kichik epoll echo server: listening socket va ulanishlar epoll'da, hammasi non-blocking.

```python
import socket, select
srv = socket.socket(); srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
srv.bind(("127.0.0.1", 9058)); srv.listen(16); srv.setblocking(False)
ep = select.epoll()
ep.register(srv.fileno(), select.EPOLLIN)
conns = {}
done = 0
while done < 2:
    for fd, ev in ep.poll(2):
        if fd == srv.fileno():
            c, _ = srv.accept(); c.setblocking(False)
            conns[c.fileno()] = c; ep.register(c.fileno(), select.EPOLLIN)
        else:
            c = conns[fd]
            data = c.recv(100)
            if data: c.send(b"echo:" + data)
            else:
                ep.unregister(fd); c.close(); done += 1
```

```bash
strace -f -e trace=epoll_create1,epoll_ctl,epoll_wait,accept4,recvfrom,sendto -o ep.trace python3 ep.py &
python3 cl.py      # ikki mijoz ulanadi, "hi0" va "hi1" yuboradi, yopadi
cat ep.trace
```

Jarayon raqami (pid) ustuni va `import socket` paytida Python ochib yopadigan vaqtincha birinchi `epoll_create1` qatori olib tashlangan:

```text
epoll_create1(EPOLL_CLOEXEC)      = 4
epoll_ctl(4, EPOLL_CTL_ADD, 3, {events=EPOLLIN, data={u32=3, u64=3}}) = 0
epoll_wait(4, [{events=EPOLLIN, data={u32=3, u64=3}}], 1023, 2000) = 1
accept4(3, {sa_family=AF_INET, sin_port=htons(38176), sin_addr=inet_addr("127.0.0.1")}, [16], SOCK_CLOEXEC) = 5
epoll_ctl(4, EPOLL_CTL_ADD, 5, {events=EPOLLIN, data={u32=5, u64=5}}) = 0
epoll_wait(4, [{events=EPOLLIN, data={u32=3, u64=3}}, {events=EPOLLIN, data={u32=5, u64=5}}], 1023, 2000) = 2
accept4(3, {sa_family=AF_INET, sin_port=htons(38186), sin_addr=inet_addr("127.0.0.1")}, [16], SOCK_CLOEXEC) = 6
epoll_ctl(4, EPOLL_CTL_ADD, 6, {events=EPOLLIN, data={u32=6, u64=6}}) = 0
recvfrom(5, "hi0", 100, 0, NULL, NULL) = 3
sendto(5, "echo:hi0", 8, 0, NULL, 0)   = 8
epoll_wait(4, [{events=EPOLLIN, data={u32=6, u64=6}}], 1023, 2000) = 1
recvfrom(6, "hi1", 100, 0, NULL, NULL) = 3
sendto(6, "echo:hi1", 8, 0, NULL, 0)   = 8
epoll_wait(4, [{events=EPOLLIN, data={u32=5, u64=5}}, {events=EPOLLIN, data={u32=6, u64=6}}], 1023, 2000) = 2
recvfrom(5, "", 100, 0, NULL, NULL) = 0
epoll_ctl(4, EPOLL_CTL_DEL, 5, 0x7ffc88deb804) = 0
recvfrom(6, "", 100, 0, NULL, NULL) = 0
epoll_ctl(4, EPOLL_CTL_DEL, 6, 0x7ffc88deb844) = 0
```

Qadamlarni o'qiymiz. `epoll_create1` instance yaratadi (descriptor `4`), listening socket `3` interest list'ga qo'shiladi. Birinchi `epoll_wait` ga hodisa listening socket'da: yangi ulanish bor. Keyin `accept4` yangi descriptor `5` ni qaytaradi va u ham `epoll_ctl(ADD)` bilan qo'shiladi. Ikkinchi `epoll_wait` bir vaqtda ikkita tayyor descriptor beradi (`= 2`): listening socket'da ikkinchi mijoz va `5` da ma'lumot. Har tayyor descriptor uchun `recvfrom` bajariladi va EAGAIN bo'lmaydi, chunki tayyorlik allaqachon ma'lum. Oxirida `recvfrom` `0` qaytaradi (narigi tomon yopdi) va descriptor `EPOLL_CTL_DEL` bilan olib tashlanadi. Oxirgi argument (`2000`) timeout: 2000 ms. Interest list'ning ichini `/proc` ko'rsatadi:

```text
pos:	0
flags:	02000002
mnt_id:	17
ino:	17
tfd:        3 events:       19 data:                3  pos:0 ino:530c4 sdev:9
tfd:        5 events: 80000019 data:                5  pos:0 ino:530c6 sdev:9
```

Bu `cat /proc/self/fdinfo/<epfd>` natijasi (ikki socket-pair'dan birinchisi LT, ikkinchisi `EPOLLET` bilan ro'yxatga olingan; mnt_id va inode raqamlari har ishga tushirishda boshqacha). `tfd` - kuzatilayotgan descriptor, `events` - maska: `0x19` = `EPOLLIN` (0x1) bilan kernel qo'shadigan `EPOLLERR` (0x8) va `EPOLLHUP` (0x10), `0x80000019` esa shuning ustiga `EPOLLET` (0x80000000). Interest list haqiqatan kernel'da yashaydi.

### select'ning chegarasi va narx o'lchovi

Descriptor raqami katta bo'lgan holatni qayta yaratish oson: 600 ta socket-pair ochamiz (1200 descriptor, eng kattasi 1201):

```python
select.select(fds, [], [], 0)     # fds ichida raqami 1024 dan katta descriptor bor
```

```text
max fd: 1201
select: filedescriptor out of range in select()
poll ready: 0
epoll ready: 0
```

`select` rad etdi, `poll` va `epoll` 1201 gacha bo'lgan raqamlarda xatosiz ishladi. Endi narx: N ta socket-pair, faqat bittasiga ma'lumot yozilgan, `poll(0)` va `epoll.poll(0)` ni 300 marta chaqirib o'rtacha vaqtni o'lchadik (Python orqali, shu mashinada; sonlar mashinaga bog'liq, nisbat muhim):

```text
fd soni | poll, mks | epoll, mks
    100 |       1.8 |       0.5
   1000 |      24.9 |       0.4
   4000 |     292.5 |       0.5
```

epoll vaqti kuzatilayotgan descriptor soniga bog'liq emas (tayyor hodisa bitta). poll vaqti N ga qarab tez o'sadi. 10 000 ulanishli serverda poll har iteratsiyada millisekundlab ish qiladi, epoll esa deyarli hech narsa.

LT va ET farqini ham real epoll bilan tekshiramiz. Socket-pair, bitta tomon `10` bayt yozadi, ikkinchi tomonda har qadamdan keyin `epoll.poll(0)` natijasi (nechta tayyor descriptor):

```text
LT [1, 1, 1, 0, 0]
ET [1, 0, 1, 0, 0]
```

Qadamlar: (1) 10 bayt yozildi, (2) 4 bayt o'qildi, 6 qoldi, (3) yana 1 bayt yozildi, (4) hammasi o'qildi, (5) 1 bayt yozildi va `wait`'dan oldin o'qib olindi. LT ikkinchi qadamda hamon tayyor (1): bufer bo'sh emas. ET esa 0: yangi hodisa yo'q, garchi 6 bayt qolgan. Uchinchi qadamda yangi bayt kelgani uchun ET ham qaytaradi. Oxirgi qadamda ikkalasi ham 0: ET'da hodisa bo'lgan, lekin o'qish uchun hech narsa qolmagan. Mashq aynan shu modelni yozishni so'raydi.

### Simulyator: blocking, thread pool va event loop

Endi nega event loop yutadi, uni hisoblaymiz. 50 ta so'rov bir vaqtda keladi. Har biri 2 ms CPU ishlaydi, keyin ma'lumotlar bazasi javobini 100 ms kutadi, keyin 1 ms CPU ishlaydi. Uch model: bitta thread blocking (DB kutayotganda thread band), 8 thread pool (har biri bitta so'rovni boshidan oxirigacha blocking bajaradi, 8 yadro bor deb faraz qilinadi), bitta thread event loop (kutish paytida boshqa so'rovga o'tadi):

```net run
// 50 ta so'rov bir vaqtda keladi. Har biri: 2 ms CPU, keyin 100 ms DB javobini kutish, keyin 1 ms CPU.
const N = 50, CPU1 = 2, WAIT = 100, CPU2 = 1;

// 1) Bitta thread, blocking: so'rovlar ketma-ket, thread DB kutayotganda band.
function blockingSingle() {
  let t = 0;
  for (let i = 0; i < N; i++) t += CPU1 + WAIT + CPU2;
  return t;
}

// 2) Thread pool: P ta thread, har biri bir so'rovni boshidan oxirigacha blocking bajaradi.
function blockingPool(P: number) {
  const free = new Array(P).fill(0);
  let last = 0;
  for (let i = 0; i < N; i++) {
    const k = free.indexOf(Math.min(...free));
    free[k] += CPU1 + WAIT + CPU2;
    last = Math.max(last, free[k]);
  }
  return last;
}

// 3) Event loop: bitta thread faqat CPU ishini bajaradi, kutish vaqtida boshqa so'rovga o'tadi.
function eventLoop() {
  const sim = new net.Sim({ seed: 1 });
  let cpuFree = 0, last = 0;
  const cpu = (dur: number, then: () => void) => {
    const start = Math.max(sim.now, cpuFree);
    cpuFree = start + dur;
    sim.at(cpuFree, then);
  };
  for (let i = 0; i < N; i++) {
    cpu(CPU1, () => sim.after(WAIT, () => cpu(CPU2, () => (last = sim.now))));
  }
  sim.run();
  return last;
}

net.table([
  { model: "1 thread, blocking", "oxirgi so'rov tugadi, ms": blockingSingle() },
  { model: "8 thread pool, blocking", "oxirgi so'rov tugadi, ms": blockingPool(8) },
  { model: "1 thread, event loop", "oxirgi so'rov tugadi, ms": eventLoop() },
]);
```

```text
 model                   | oxirgi so'rov tugadi, ms
-------------------------+--------------------------
 1 thread, blocking      | 5150
 8 thread pool, blocking | 721
 1 thread, event loop    | 201
```

Bitta blocking thread 5150 ms oladi: `50 * 103`, kutish vaqti ham thread'ga yozilgan. 8 thread bilan `ceil(50/8) = 7` to'lqin, `7 * 103 = 721` ms. Event loop esa 201 ms: bitta thread 50 ta so'rovning 2 ms'lik birinchi qismini ketma-ket bajaradi (100 ms), DB javoblari parallel kutiladi (kutish uchun thread kerak emas), so'nggi so'rov 100 ms'lik kutishni tugatgach, 1 ms ishlanadi. Muhim: bu modelda DB kutishi serverdan tashqarida, ya'ni socket'da javob kutishdir va bu aynan epoll bilan kuzatiladi. CPU ishi ko'p bo'lsa (masalan har so'rovda 50 ms hisoblash), event loop'ning bitta thread'i qiyinchilikka uchraydi, bunda thread pool yoki bir nechta jarayon kerak. Bu hisob yagona event loop'ning yuklama turini ko'rsatadi: I/O-bound ish.

### Mashq: mini epoll

`MiniEpoll` klassida `wait()` metodini yozing. Starter faqat level-triggered xatti-harakatni biladi: har bufer to'lgan descriptor'ni qaytaradi.

```net run
type Mode = "LT" | "ET";

class MiniEpoll {
  private buffered = new Map<number, number>(); // fd -> o'qilmagan bayt (kernel buferida)
  private mode = new Map<number, Mode>();
  private fresh = new Set<number>(); // oxirgi wait'dan beri yangi ma'lumot kelgan fd'lar

  add(fd: number, mode: Mode) {
    this.mode.set(fd, mode);
    this.buffered.set(fd, 0);
  }
  /** Kernel: fd'ga n bayt keldi. */
  deliver(fd: number, n: number) {
    this.buffered.set(fd, (this.buffered.get(fd) ?? 0) + n);
    this.fresh.add(fd);
  }
  /** Ilova: fd'dan ko'pi bilan n bayt o'qiydi. Bufer bo'sh bo'lsa -1 (EAGAIN). */
  read(fd: number, n: number): number {
    const have = this.buffered.get(fd) ?? 0;
    if (have === 0) return -1;
    const k = Math.min(n, have);
    this.buffered.set(fd, have - k);
    return k;
  }
  /** epoll_wait: tayyor fd'lar, o'sish tartibida. */
  wait(): number[] {
    // TODO: ET descriptor faqat yangi ma'lumot kelgan bo'lsa qaytadi; wait'dan keyin hodisalar tozalanadi
    const ready: number[] = [];
    for (const [fd, bytes] of this.buffered) if (bytes > 0) ready.push(fd);
    return ready.sort((a, b) => a - b);
  }
}

const ep = new MiniEpoll();
ep.add(3, "LT");
ep.add(4, "ET");
ep.deliver(3, 10);
ep.deliver(4, 10);
console.log(ep.wait()); // [3, 4]
ep.read(3, 4);
ep.read(4, 4);
console.log(ep.wait()); // LT: [3]. ET: [] bo'lishi kerak
```

```net test
check("LT: bufer to'lguncha tayyor, qisman o'qishdan keyin ham", () => {
  const e = new MiniEpoll();
  e.add(3, "LT");
  e.deliver(3, 10);
  const a = e.wait();
  e.read(3, 4);
  const b = e.wait();
  return a.join() === "3" && b.join() === "3";
});
check("ET: o'qilmay qolgan ma'lumot yangi hodisa emas", () => {
  const e = new MiniEpoll();
  e.add(4, "ET");
  e.deliver(4, 10);
  const a = e.wait();
  e.read(4, 4);
  const b = e.wait();
  return a.join() === "4" && b.length === 0;
});
check("ET: yangi ma'lumot kelsa yana tayyor", () => {
  const e = new MiniEpoll();
  e.add(4, "ET");
  e.deliver(4, 10);
  e.wait();
  e.read(4, 4);
  e.deliver(4, 1);
  return e.wait().join() === "4";
});
check("hammasi o'qib bo'lingan descriptor tayyor emas (LT ham, ET ham)", () => {
  const e = new MiniEpoll();
  e.add(3, "LT");
  e.add(4, "ET");
  e.deliver(3, 5);
  e.deliver(4, 5);
  e.read(3, 100);
  e.read(4, 100);
  return e.wait().length === 0;
});
check("aralash rejim: tartib o'sish bo'yicha, ET faqat bir marta", () => {
  const e = new MiniEpoll();
  e.add(7, "ET");
  e.add(5, "LT");
  e.add(6, "LT");
  for (const fd of [7, 5, 6]) e.deliver(fd, 3);
  const a = e.wait();
  const b = e.wait();
  return a.join() === "5,6,7" && b.join() === "5,6";
});
```

Starter ET descriptor'ni ham har safar qaytaradi, shuning uchun ET testlari yiqiladi. `fresh` to'plami allaqachon to'ldirilmoqda: uni `wait()` da ishlating va tozalashni unutmang.

## Qachon qo'llamaslik kerak

- **Fayl I/O va hisoblash multiplexing bilan tezlashmaydi.** Oddiy fayllar epoll'ga qo'shilmaydi (`EPERM`), CPU-bound ish esa event loop thread'ini band qiladi. Ular uchun thread pool yoki alohida jarayon kerak. Loop'dagi bitta sekin handler hamma ulanishning kechikishini oshiradi.
- **Edge-triggered ni "tezroq" deb tanlamang.** U kamroq hodisa beradi, lekin to'liq o'qish (`EAGAIN` gacha), non-blocking descriptor va yangi hodisani yo'qotmaslik tartibini talab qiladi. Bitta xato jim osilgan ulanishga aylanadi. Ko'pchilik uchun level-triggered kifoya, ET ni o'lchov ko'rsatsa ishlating.
- **Kam ulanishda (o'nlab) thread-per-connection oddiy va yetarli.** 50 ta ulanishli ichki xizmat uchun event loop murakkabligi kerak emas. Multiplexing 1000+ ulanish va ko'p jim ulanish holatida foyda beradi.
- **"epoll tezroq" degani "hamma narsa tezroq" emas.** Hamma ulanish doim faol bo'lsa (masalan 100 ta fd, hammasi tayyor), poll va epoll orasidagi farq kichik. epoll ning yutug'i "ko'p kuzatilgan, kam tayyor" holatda.

## Production'da

- **Ochiq descriptor'lar:** `ls /proc/<pid>/fd | wc -l` va `cat /proc/<pid>/limits` ("Max open files"). Event loop'li serverda yuz minglab ulanish bo'lishi mumkin, chegara `ulimit -n` (yoki systemd `LimitNOFILE`) bilan belgilanadi.
- **Loop'ning kechikishi:** event loop bandligining to'g'ridan-to'g'ri o'lchovi bor: handler'lar oralig'idagi vaqt. Node.js'da `perf_hooks.monitorEventLoopDelay()`, tashqaridan esa p99 so'rov kechikishi bilan CPU taqqoslanadi. Bitta thread'da CPU 100% va past throughput event loop to'yinishini bildiradi.
- **Interest list'ni ko'rish:** `cat /proc/<pid>/fdinfo/<epfd>` har kuzatilgan fd, uning maskasi va rejimini ko'rsatadi. Epoll descriptor'i `ls -l /proc/<pid>/fd` da `anon_inode:[eventpoll]` deb ko'rinadi.
- **Chaqiruvlarni kuzatish:** `strace -f -e trace=epoll_wait,epoll_ctl -p <pid>` (qisqa vaqtga). `epoll_wait` doim darhol `0` bilan qaytayotgan bo'lsa, loop band kutish (busy loop) bilan aylanyapti. Ko'p `epoll_ctl(MOD)` har yozishda hodisa maskasi o'zgartirilayotganini bildiradi.
- **Chegara:** bitta thread'ning kechikishi uchun ishlov berish vaqtini qisqa tuting (millisekundlar), og'ir ishni worker thread yoki alohida xizmatga bering.

## Xulosa

- Non-blocking rejim chaqiruvlarni to'xtatmaydi, lekin "qaysi socket tayyor" savoliga javob bermaydi. Buning uchun I/O multiplexing: bitta chaqiruvda ko'p descriptor kuzatiladi, thread tayyor bo'lguncha uxlaydi.
- `select` 1024 descriptor'dan oshmaydi (`FD_SETSIZE`) va har chaqiruvda hamma bitni tekshiradi. `poll` chegarasi yo'q, lekin hamma ro'yxatni har safar uzatadi. `epoll` interest list'ni kernel'da saqlaydi va faqat tayyor hodisalarni qaytaradi.
- O'lchovda 4000 kuzatilgan fd'da bitta tayyor hodisa uchun poll 500 baravardan ko'proq sekin chiqdi (292 va 0.5 mks): narx kuzatilganlar soniga emas, tayyorlarga bog'liqligi muhim.
- LT: tayyor holat davom etguncha xabar beradi. ET: faqat o'zgarishda. ET'da socket non-blocking bo'lishi va hodisadan keyin `EAGAIN` gacha o'qish shart.
- Event loop: `wait`, tayyor fd'larni ishla, qayta `wait`. Hamma handler bitta thread'da ketma-ket: bitta sekin handler butun serverni to'xtatadi. I/O-bound ishda bu juda samarali (simulyatorda 50 so'rov 201 ms), CPU-bound ishda emas.
- Taymerlar ham shu loop'ga kiradi: `wait` ning timeout argumenti eng yaqin taymergacha qolgan vaqt. Node.js buni libuv orqali qanday qilishini 59-darsda ko'ramiz.
