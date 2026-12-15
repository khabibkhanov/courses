---
n: 77
slug: epoll
title: "epoll ichida: level va edge triggered, eventfd va timerfd"
summary: "epoll instance'ining ichki tuzilishi: interest list, ready list va fd'ning kutish navbatiga o'rnatiladigan callback. Level va edge triggered farqi kernel manba kodidagi qayta ro'yxatga qo'yish qoidasi bilan tushuntiriladi va haqiqiy epoll bilan isbotlanadi: 2 KB kelib 1 KB o'qilganda LT yana hodisa beradi, ET esa yo'q. EPOLLONESHOT, EPOLLEXCLUSIVE (8 ta jarayonning hammasi uyg'onishi o'lchanadi), dup va fork bilan bog'liq tuzoqlar, eventfd va timerfd sanagichlari (hodisalar qo'shilib kelishi) ko'rsatiladi. Node.js jarayonining /proc/PID/fdinfo'si libuv ro'yxatini ochib beradi. Modelda LT/ET, ET starvation va sanagichlar ko'rsatiladi, mashqda budget bilan drain yoziladi."
duration: 60
sources:
  - id: man-epoll
    note: "epoll(7): interest va ready list, LT/ET misoli (2 KB yozildi, 1 KB o'qildi), starvation va event cache tuzoqlari, max_user_watches, Q&A (dup, close)"
  - id: man-epoll-wait
    note: "epoll_wait(2): timeout yaxlitlanishi, epoll_pwait2 (5.11), maxevents"
  - id: man-eventfd
    note: "eventfd(2): 64 bitli sanagich, read/write semantikasi, EFD_SEMAPHORE, EFD_NONBLOCK, maksimal qiymat"
  - id: man-timerfd
    note: "timerfd_create(2) va timerfd_settime(2): muddat tugash soni 8 baytli read bilan qaytishi"
quiz:
  - q: "Server `EPOLLET` bilan ishlaydi. Mijoz 2 KB yubordi, handler `read(fd, buf, 1024)` ni bir marta chaqirdi. Mijoz javob kutmoqda, server esa `epoll_wait` da uxlab yotibdi. Nega?"
    options:
      - "Kernel qolgan 1 KB uchun hodisani 1 soniyadan keyin takrorlaydi"
      - "ET rejimida hodisa fd holati o'zgarganda keladi; buferda qolgan 1 KB yangi o'zgarish emas, shuning uchun handler `EAGAIN` kelguncha o'qishi kerak edi"
      - "`read` fd'ni epoll'dan avtomatik o'chirib qo'ygan"
      - "ET faqat bitta chaqiruvda 1 KB gacha ma'lumot beradi, qolganini ikkinchi epoll instance oladi"
    answer: 1
    explain: "man epoll aynan shu stsenariyni keltiradi: ET'da `epoll_wait` osilib qoladi, chunki hodisa yozuv paytida bir marta berilgan va iste'mol qilingan. Laboratoriya va real o'lchovda ham ET hodisa bermadi, LT esa berdi. Kernel hech qanday taymer bilan hodisani takrorlamaydi, `read` fd'ni ro'yxatdan chiqarmaydi, ikkinchi instance tushunchasi bu yerda yo'q."
  - q: "Node.js `fs.readFile` ni bajarganda worker thread eventfd'ga `write(19, \"\\1\\0\\0\\0\\0\\0\\0\\0\", 8)` yozadi. To'rt worker bir-birining ketidan shunday yozdi, loop band edi. Loop eventfd'dan bitta `read` qilsa (`EFD_SEMAPHORE`siz) nima oladi va bundan qanday xulosa?"
    options:
      - "1: har yozuv alohida o'qilishi kerak, shuning uchun loop yana 3 marta uyg'onadi"
      - "Hech narsa: eventfd faqat birinchi yozuvni eslab qoladi"
      - "4 baytli ma'lumot: har worker o'z natijasini yozadi"
      - "4 (sanagich qo'shilgan va nolga tushgan); bitta uyg'onish to'rt tugallanishni bildirishi mumkin, shuning uchun callback navbatdagi hamma tayyor ishni qayta ishlashi kerak"
    answer: 3
    explain: "eventfd - 64 bitli sanagich: `write` qo'shadi, oddiy `read` yig'indini qaytarib, sanagichni nolga tushiradi (real o'lchovda 3 va 4 yozildi, `read` 7 berdi). Shu sabab uyg'onishlar qo'shilib ketadi. `EFD_SEMAPHORE` bilan har `read` 1 qaytaradi va sanagichni 1 ga kamaytiradi, ya'ni uyg'onishlar soni yozuvlar soniga teng bo'ladi."
  - q: "10 ms intervalli `timerfd` asosida ishlaydigan loop 55 ms davomida band bo'ldi. Keyin `read(tfd)` nechani qaytaradi va bu nimani anglatadi?"
    options:
      - "5: o'tkazib yuborilgan muddatlar soni; callback bir marta chaqiriladi, tick'lar yo'qolmaydi, lekin ular vaqtida ishlanmagan"
      - "1: faqat oxirgi tick qoladi, qolganlari bekor bo'ladi"
      - "5 ta alohida hodisa: loop beshta `epoll_wait` ni ketma-ket oladi"
      - "`EAGAIN`: band loop timerfd'ni o'qiy olmaydi"
    answer: 0
    explain: "`read(timerfd)` oxirgi o'qishdan beri o'tgan muddat tugashlari sonini qaytaradi (real o'lchovda 55 ms uxlagandan keyin 5). Tick'lar navbatga ketma-ket tushmaydi, bitta sanagichga qo'shiladi. Natijada ilova qancha tick o'tkazib yuborganini biladi, lekin ularni qayta 'o'ynash' kerak yoki yo'qligini o'zi hal qiladi."
  - q: "To'rt thread bitta epoll instance'da `epoll_wait` qiladi va bir socket'ga ketma-ket ikki paket keldi: ikkala thread ham shu socket'ni bir vaqtda qayta ishlab, javoblar aralashib ketdi. Eng to'g'ri tuzatish?"
    options:
      - "Hamma thread'lar uchun `EPOLLET` ni yoqish"
      - "`maxevents` ni 1 qilish"
      - "Socket'ni `EPOLLONESHOT` bilan ro'yxatga qo'yish va qayta ishlash tugagach `EPOLL_CTL_MOD` bilan qayta yoqish"
      - "`epoll_wait` o'rniga `select` ishlatish"
    answer: 2
    explain: "`EPOLLONESHOT` hodisa berilgandan keyin fd'ni o'chirib qo'yadi (modelda va real o'lchovda 2-yozuv hodisa bermadi), `EPOLL_CTL_MOD` esa uni qayta yoqadi. Shunda bir vaqtda faqat bitta thread shu socket bilan ishlaydi. ET yoki `maxevents` buni kafolatlamaydi, `select` esa bu muammoni hal qilmaydi."
  - q: "8 ta worker jarayonning har biri o'z epoll instance'ida umumiy tinglovchi socket'ni kuzatadi. Bitta yangi ulanish kelganda hammasi uyg'onadi (o'lchovda 8 tadan 8 tasi). Siz `EPOLLEXCLUSIVE` qo'shmoqchisiz. Mavjud ro'yxatga olingan fd uchun `epoll_ctl(EPOLL_CTL_MOD, fd, EPOLLIN|EPOLLEXCLUSIVE)` chaqirsangiz nima bo'ladi?"
    options:
      - "Hammasi bir zumda eksklyuziv rejimga o'tadi"
      - "`EPOLL_CTL_MOD` xato beradi: `EPOLLEXCLUSIVE` faqat `EPOLL_CTL_ADD` da o'rnatiladi, shuning uchun fd'ni avval `EPOLL_CTL_DEL` bilan olib, so'ng yangi flag bilan qo'shish kerak"
      - "Chaqiruv muvaffaqiyatli, lekin flag e'tiborsiz qoladi"
      - "Kernel fd'ni boshqa epoll instance'ga ko'chiradi"
    answer: 1
    explain: "epoll_ctl(2) hujjati: `EPOLLEXCLUSIVE` faqat `EPOLL_CTL_ADD` bilan ishlatiladi, `MOD` xato beradi. Shuningdek u bilan faqat `EPOLLIN`, `EPOLLOUT`, `EPOLLET`, `EPOLLWAKEUP` (va doim keladigan `EPOLLERR`, `EPOLLHUP`) birga berilishi mumkin, boshqalari `EINVAL`. O'lchovda eksklyuzivsiz 8 ta, eksklyuziv bilan 1 ta jarayon uyg'ondi."
  - q: "Servis parent jarayonda socket'ni epoll'ga qo'shgan, keyin `fork()` qilgan. Parent `close(fd)` chaqirdi va `EPOLL_CTL_DEL` chaqirmadi, lekin epoll shu fd uchun hodisa berishda davom etmoqda. Sabab?"
    options:
      - "epoll kaliti fd raqami va open file description juftligi; bola jarayon hali o'sha open file description'ga havola ushlab turibdi, shuning uchun `close` uni epoll ro'yxatidan chiqarmaydi"
      - "Kernel'dagi xato: `close` har doim epoll yozuvini o'chirishi kerak"
      - "Parent `close`dan keyin fd raqami qayta ishlatilgan, shuning uchun hodisalar boshqa fd'ga tegishli"
      - "`EPOLLET` yoqilgan bo'lsa, `close` ta'sir qilmaydi"
    answer: 0
    explain: "man epoll Q&A: fd yopilganda epoll'dan chiqariladi, lekin faqat shu open file description'ning hamma nusxalari (dup, fork) yopilganda. Bola jarayon nusxani ushlab tursa, parent'ning `epoll_wait`'i hodisalarni olishda davom etadi. Shuning uchun `close`dan oldin `EPOLL_CTL_DEL` chaqirish kerak. Fd raqami qayta ishlatilsa, bu boshqa muammo; `EPOLLET` bu qoidaga aloqasiz."
  - q: "Node.js jarayonining `/proc/PID/fdinfo/15` (epoll fd) ichida `tfd: 21 events: 19 data: 15` qatori bor. Hex `19` = `EPOLLIN|EPOLLERR|EPOLLHUP`. Bu qatordan nima xulosa qilish mumkin?"
    options:
      - "Socket 21 edge-triggered rejimda ro'yxatga olingan"
      - "Socket 21 faqat yozishga (`EPOLLOUT`) kuzatilyapti"
      - "Socket 21 level-triggered: `EPOLLET` biti (0x80000000) yo'q; `EPOLLERR` va `EPOLLHUP` ni kernel o'zi qo'shadi, ilova faqat `EPOLLIN` so'ragan. `data: 15` esa hex bo'lib, 21 ga teng"
      - "Socket 21 ikkita epoll instance'da turibdi"
    answer: 2
    explain: "`fdinfo`dagi `events` maydoni hex: 0x19 = 0x1 (EPOLLIN) + 0x8 (EPOLLERR) + 0x10 (EPOLLHUP). ET biti 0x80000000 bo'lsa son `80000019` ko'rinardi. `epoll_ctl` hamma yozuvga `EPOLLERR|EPOLLHUP` ni o'zi qo'shadi (kernel manba kodi). `data` ham hex: 0x15 = 21, ya'ni fd raqamining o'zi."
task:
  title: "ET uchun drain: budget bilan o'qish"
  prompt: |
    Edge-triggered serverda bitta hodisa kelganda fd'ni `EAGAIN` kelguncha o'qish kerak, lekin bitta "semiz" fd boshqalarni ochlikda qoldirmasligi uchun o'qiladigan bayt miqdori `budget` bilan cheklanadi (ET starvation: epoll(7) pitfalls).

    `drain(c, chunk, budget)` funksiyasini yozing. `c.read(n)` - `n` baytgacha o'qiydi va nechta bayt o'qilganini yoki `"EAGAIN"` qaytaradi. Funksiya:

    - sikl ichida `c.read(Math.min(chunk, budget - bytes))` ni chaqiradi (hech qachon `budget` dan ortiq o'qimaydi);
    - `"EAGAIN"` kelsa to'xtaydi va `more: false` qaytaradi (hamma ma'lumot o'qildi);
    - `bytes === budget` bo'lib qolsa to'xtaydi va `more: true` qaytaradi (EAGAIN ko'rilmadi, fd'ni ilova o'z ready ro'yxatiga qaytarishi kerak);
    - `calls` - `c.read` chaqiruvlari soni (EAGAIN beradigan chaqiruv ham hisoblanadi);
    - `bytes` - jami o'qilgan bayt.

    Natija `{ bytes, calls, more }`.
  lang: ts
  starter: |
    class Conn {
      constructor(public pending: number) {}
      read(n: number): number | "EAGAIN" {
        if (this.pending === 0) return "EAGAIN";
        const k = Math.min(n, this.pending);
        this.pending -= k;
        return k;
      }
    }
    type Drain = { bytes: number; calls: number; more: boolean };

    function drain(c: Conn, chunk: number, budget: number): Drain {
      // TODO: EAGAIN kelguncha yoki budget tugaguncha o'qing
      const r = c.read(chunk);
      return r === "EAGAIN" ? { bytes: 0, calls: 1, more: false } : { bytes: r, calls: 1, more: true };
    }

    const c = new Conn(2500);
    console.log(drain(c, 1024, 1_000_000), "qoldi:", c.pending);
  solution: |
    class Conn {
      constructor(public pending: number) {}
      read(n: number): number | "EAGAIN" {
        if (this.pending === 0) return "EAGAIN";
        const k = Math.min(n, this.pending);
        this.pending -= k;
        return k;
      }
    }
    type Drain = { bytes: number; calls: number; more: boolean };

    function drain(c: Conn, chunk: number, budget: number): Drain {
      let bytes = 0, calls = 0;
      while (bytes < budget) {
        const r = c.read(Math.min(chunk, budget - bytes));
        calls++;
        if (r === "EAGAIN") return { bytes, calls, more: false };
        bytes += r;
      }
      return { bytes, calls, more: true };
    }

    const c = new Conn(2500);
    console.log(drain(c, 1024, 1_000_000), "qoldi:", c.pending);
  solutionNotes: |
    - ET'da hodisa qaytib kelmaydi, shuning uchun funksiya `EAGAIN` ni ko'rmaguncha fd'ni "tugagan" deb hisoblamaydi. `more: false` faqat `EAGAIN` ko'rilganda qaytadi.
    - `budget` - adolat uchun: katta fd bir hodisada cheksiz o'qilsa, boshqa fd'lar navbat kutadi. Budget tugaganda `more: true` ilovaga fd'ni o'z ready ro'yxati oxiriga qo'yishni aytadi (round robin).
    - Oxirgi `read` ning hajmi `Math.min(chunk, budget - bytes)`, shuning uchun budget chunk'ning karrali bo'lmasa ham ortiqcha bayt o'qilmaydi.
    - Budget aynan buferdagi baytga teng bo'lsa, EAGAIN hali ko'rilmagan: konservativ `more: true` qaytadi va keyingi chaqiruv bitta `EAGAIN` beradigan `read` bilan tugaydi. Bu to'g'ri: ET'da bo'sh ekanini faqat `EAGAIN` isbotlaydi.
  checklist:
    - "`EAGAIN` kelganda `more: false` va `calls` shu chaqiruvni ham hisoblaydi"
    - "Budget tugaganda `more: true`, `c.pending` ga ortiqcha tegilmagan"
    - "Oxirgi chaqiruv `Math.min(chunk, budget - bytes)` bilan cheklanadi"
    - "Bo'sh fd uchun `{ bytes: 0, calls: 1, more: false }`"
---

## Muammo

Reverse proxy yozdingiz: epoll, hamma socket non-blocking, throughput uchun `EPOLLET` yoqilgan. Test muhitida hammasi yaxshi, production'da esa ba'zi mijozlar so'rovi javobsiz qoladi: ulanish ochiq, serverda CPU bo'sh, `ss -tn` da bu socket'ning `Recv-Q` ustunida baytlar turibdi, lekin jarayon uni o'qimayapti. Boshqa servis: sakkizta worker jarayon bitta tinglovchi socket'ni kutadi, har ulanishda hammasi uyg'onadi va faqat bittasi `accept` qila oladi, qolganlari `EAGAIN` oladi. Uchinchi savol: Node.js'da `setTimeout` va worker thread natijasi event loop'ga qanday yetib keladi, axir loop `epoll_wait` ichida uxlab yotibdi?

Bu uchala muammo epoll'ning aniq qoidalariga borib taqaladi: hodisa qachon beriladi, kim uyg'onadi, loop'ni fd'siz hodisalar (taymer, boshqa thread) qanday uyg'otadi. Oldingi darsda (76) epoll'ni "tayyor ro'yxatni qaytaradi" deb qisqa ko'rdik. Endi uning ichiga kiramiz.

## Asosiy g'oya

### Uch chaqiruv va ikki ro'yxat

`epoll_create1` instance yaratadi va uni fd sifatida qaytaradi. `epoll_ctl(epfd, op, fd, &event)` bilan kuzatuv ro'yxatiga (interest list) fd qo'shiladi (`EPOLL_CTL_ADD`), o'zgartiriladi (`MOD`) yoki olib tashlanadi (`DEL`). `epoll_wait` esa tayyor ro'yxatni (ready list) ilovaga beradi: har element `events` (nima bo'ldi) va `data` (ilova qo'ygan 64 bitli qiymat, odatda fd yoki ko'rsatkich) dan iborat. Tayyor ro'yxat kuzatuv ro'yxatining qismi: kernel uni fd'dagi faoliyat natijasida to'ldiradi, ilova esa `epoll_wait`da uni oladi.

Kalit muhim: kuzatuv ro'yxatida fd yozuvi fd raqami va open file description (65-dars) juftligi bilan aniqlanadi. Shuning uchun bitta fd'ni ikki marta qo'shsangiz `EEXIST` olasiz, lekin `dup` qilingan nusxani alohida qo'shish mumkin. Bu ikki holatning oqibatini pastda ko'ramiz.

### Level-triggered va edge-triggered

Level-triggered (LT, default) rejimda `epoll_wait` fd hozir tayyor ekan, har chaqiruvda uni qaytaraveradi: `poll` bilan bir xil mantiq. Edge-triggered (ET, `EPOLLET`) rejimda hodisa fd holati o'zgarganda, ya'ni yangi ma'lumot kelganda bir marta beriladi. Buferda qolgan baytlar yangi o'zgarish emas.

LT xavfsiz: handler to'liq o'qimasa, keyingi `epoll_wait` yana eslatadi. ET tezroq bo'lishi mumkin (kamroq uyg'onish va `epoll_wait` chaqiruvlari), lekin qoida qattiq: har hodisada fd non-blocking bo'lishi va `EAGAIN` kelguncha o'qish (yoki yozish) shart. man epoll shu stsenariyni keltiradi: 2 KB yozildi, `epoll_wait` fd'ni qaytardi, handler 1 KB o'qidi, keyingi `epoll_wait` ET'da qolgan 1 KB'ga qaramay osilib qolishi mumkin, mijoz esa javob kutib turadi.

### Fd'siz hodisalar: eventfd va timerfd

Loop `epoll_wait` ichida uxlaganda uni faqat fd hodisasi uyg'ota oladi. Boshqa thread'dan "ish tugadi" demoqchi bo'lsangiz yoki taymer kerak bo'lsa, bu hodisalar ham fd bo'lishi kerak. Shu uchun Linux'da maxsus fd turlari bor:

- `eventfd(2)` 64 bitli sanagichli obyekt yaratadi. `write` unga son qo'shadi, `read` esa sanagichni qaytarib, nolga tushiradi (yoki `EFD_SEMAPHORE` bilan 1 qaytarib, 1 ga kamaytiradi). Sanagich noldan katta bo'lsa fd o'qishga tayyor. Maksimal qiymat 0xfffffffffffffffe.
- `timerfd_create(2)` va `timerfd_settime(2)` taymerni fd sifatida beradi: birinchi muddat va ixtiyoriy interval. Fd'dan `read` oxirgi o'qishdan beri nechta muddat tugaganini 8 baytli son bilan qaytaradi.
- `signalfd` signal'larni fd orqali o'qish imkonini beradi (58-dars).

Bularning hammasi oddiy fd, shuning uchun epoll ularni socket kabi kuzatadi. 76-darsdagi Node.js izida worker'lar aynan eventfd'ga yozib loop'ni uyg'otgan edi.

## Chuqurroq: kernel ichida

### eventpoll, epitem va callback

Kernel'da har epoll instance `struct eventpoll`: unda kuzatuv ro'yxati qizil-qora daraxtda (`rbr`, tez qidirish va qo'shish uchun), tayyor ro'yxat bog'langan ro'yxatda (`rdllist`) va `epoll_wait` kutayotgan thread'lar uchun kutish navbati (`wq`) bor. Har kuzatilayotgan fd uchun `struct epitem` yaratiladi. `epoll_ctl(ADD)` fd'ning o'z kutish navbatiga bitta callback (`ep_poll_callback`) qo'yadi, bir marta.

Fd'da hodisa bo'lganda (masalan socket'ga ma'lumot keldi) kernel shu navbatni uyg'otadi va callback ishga tushadi. U hodisa maskasini kuzatilayotgan maska bilan solishtiradi va mos bo'lsa epitem'ni `rdllist` ga qo'shib, `epoll_wait` kutayotgan thread'ni uyg'otadi. Muhim: callback fd'ning holatini qayta o'qimaydi, faqat "o'zgarish bo'ldi" deb belgilaydi. Shuning uchun poll'dan farqli, hodisa kelishida narx fd soniga emas, o'zgarish soniga bog'liq. Yuqoridagi 76-dars o'lchovida buning natijasi `epoll_wait` narxining doimiyligi edi.

### ET va LT: bir qoida, qayta ro'yxatga qo'yish

`epoll_wait` kelganda kernel `rdllist` ni olib, har elementni qayta tekshiradi (fd'ning hozirgi holatini so'rab, haqiqatan tayyorligini bilish uchun). Hodisa qolmagan bo'lsa element userga berilmaydi va ro'yxatda qolmaydi. Berilgan elementlar uchun qoida shunday (kernel manba kodi, `fs/eventpoll.c`, `ep_send_events`):

- `EPOLLONESHOT` bo'lsa: kuzatuv maskasidan hodisalar o'chiriladi, fd keyingi `EPOLL_CTL_MOD` gacha sukut saqlaydi.
- ET bo'lmasa (LT): epitem tayyor ro'yxat oxiriga qaytariladi. Keyingi `epoll_wait` uni yana tekshiradi va hodisa qolgan bo'lsa yana beradi.
- ET bo'lsa: epitem qaytarilmaydi. Uni faqat fd'ning yangi hodisasi (callback) yana ro'yxatga qo'shadi.

Hammasi shu. "LT doim eslatadi" aslida "LT har safar qayta tekshiradi", "ET bir marta beradi" esa "ET qayta tekshirishga qaytarmaydi". Bu ro'yxat oxiriga qaytarish yana bir foyda beradi: `maxevents` kichik bo'lsa, LT fd'lar aylanib navbat bilan xizmat oladi.

Cheklov: kuzatuvlar kernel xotirasini egallaydi. man epoll bir fd uchun 160 bayt atrofida (64 bitli yadroda) deb yozadi va `/proc/sys/fs/epoll/max_user_watches` bilan har foydalanuvchiga umumiy limit qo'yiladi. Default shunday: mavjud past xotiraning 4% ini yozuv narxiga bo'lingani. Bu mashinada u 3661868.

### EPOLLEXCLUSIVE va thundering herd

Bir tinglovchi socket'ni kuzatuvchi bir nechta epoll instance bo'lsa (har worker jarayonda alohida), yangi ulanish hammasining callback'ini ishga tushiradi va hamma worker uyg'onadi (thundering herd). Faqat bittasi `accept` qiladi, qolganlari bekor uyg'ongan. `EPOLLEXCLUSIVE` (Linux 4.5) bu holatni o'zgartiradi: bir yoki bir nechta instance uyg'onadi, hammasi emas. Qoidalari qattiq: faqat `EPOLL_CTL_ADD` da beriladi (`MOD` xato qaytaradi) va u bilan faqat `EPOLLIN`, `EPOLLOUT`, `EPOLLET`, `EPOLLWAKEUP` (hamda doim keladigan `EPOLLERR`, `EPOLLHUP`) ishlatiladi.

### dup, fork va close tuzog'i

Kalit "fd + open file description" bo'lgani uchun `close(fd)` fd'ni epoll'dan faqat shu open file description'ning hamma nusxalari yopilganda chiqaradi. `fork` qilingan bola yoki `dup` nusxa tirik bo'lsa, parent `close` qilgan fd uchun ham hodisalar kelaveradi. Yechim: `close`dan oldin `EPOLL_CTL_DEL`. Shuningdek man epoll ogohlantiradi: bitta `epoll_wait` 100 hodisa bersa va 47-hodisani qayta ishlash 13-fd'ni yopib qo'ysa, qo'lingizdagi ro'yxatdagi 13-hodisa eskirgan bo'ladi, shuning uchun ro'yxatni "yopilgan" belgisi bilan yuritish kerak.

### Qayerda ET, qayerda LT

Node.js ostidagi libuv'ning hamma socket fd'lari LT. Buni jonli jarayondan ko'rish mumkin: `/proc/PID/fdinfo/<epoll fd>` har kuzatuv uchun `events` maydonini hex ko'rsatadi.

```bash
cat /proc/PID/fdinfo/15
```

```text
pos:	0
flags:	02000002
mnt_id:	17
ino:	1039
tfd:       21 events:       19 data:               15  pos:0 ino:ac37 sdev:9
tfd:       19 events:       19 data:               13  pos:0 ino:40f sdev:10
tfd:       17 events:       19 data:               11  pos:0 ino:ac32 sdev:f
```

Uch kuzatuv: fd 21 (tinglovchi socket), 19 (eventfd) va 17 (pipe). `events: 19` hex = `EPOLLIN` (0x1) + `EPOLLERR` (0x8) + `EPOLLHUP` (0x10). ET biti (0x80000000) yo'q, ya'ni level-triggered. `EPOLLERR` va `EPOLLHUP` ni ilova so'ramagan: `epoll_ctl` ularni har yozuvga o'zi qo'shadi. `data` ham hex: 0x15 = 21, ya'ni libuv `data` ga fd raqamini qo'ygan (76-darsdagi strace'da `u64=21`). Eslatma: libuv'ning yangiroq manba kodida eventfd uchun ET yoqilgan (har uyg'onishda `read` qilmaslik uchun), lekin bu mashinadagi libuv 1.51 da `events` ET'siz va strace'da har uyg'onishdan keyin `read(19)` bor.

Taymerlar uchun libuv timerfd ishlatmaydi: 76-darsdagi izda `epoll_pwait` ning timeout argumenti (200, keyin 4993 ms) eng yaqin taymergacha qolgan vaqt edi. Timeout millisekundlarda va `epoll_wait(2)` ga ko'ra tizim soati granularligigacha yaxlitlanadi (nanosekund aniqligi uchun `epoll_pwait2`, Linux 5.11).

## Misol: LT va ET isbot, modellar va mashq

### Haqiqiy epoll: 2 KB keldi, 1 KB o'qildi

man epoll'dagi stsenariy Python orqali haqiqiy kernel'da (socket juftligi, non-blocking, `epoll.poll(0)` hodisalarni sanaydi):

```text
LT  2 KB kelgach: 1 hodisa | 1 KB o'qilgach: 1 hodisa | qolgan 1024 bayt o'qilgach: 0 | yangi 10 bayt: 1
ET  2 KB kelgach: 1 hodisa | 1 KB o'qilgach: 0 hodisa | qolgan 1024 bayt o'qilgach: 0 | yangi 10 bayt: 1
```

Har ikki qatorda birinchi hodisa bor (2 KB kelganda). Ikkinchi ustun farq qiladi: 1 KB o'qilgach LT yana hodisa beradi, ET esa 0. Qolgan 1024 bayt o'qilgach ikkalasi ham jim, yangi 10 bayt kelganda esa ikkalasi hodisa beradi: ET aynan "yangi o'zgarish" bo'lgani uchun. Agar ET handler 1 KB o'qib to'xtasa, qolgan 1 KB keyingi yozuvgacha buferda yotadi.

### Model: epoll instance

Shu mantiqni laboratoriyada modellashtiramiz: kuzatuv ro'yxati, tayyor ro'yxat, callback (`arrive`) va qayta tekshiruv bilan `wait`. Uch holat: LT va faqat 1 KB o'qish, ET va faqat 1 KB o'qish, ET va to'liq drain. Mijoz 2 KB yuboradi, ikki marta `wait`, keyin yana 10 bayt keladi va yana bitta `wait`:

```os run
// epoll instance modeli: interest list, ready list va ep_poll_callback / ep_send_events mantiqi.
type Mode = "LT" | "ET" | "ONESHOT";
class Epoll {
  interest = new Map<string, { mode: Mode; armed: boolean }>();
  ready: string[] = [];                      // ready list (rdllist)
  buf: Record<string, number> = {};          // har fd'ning receive buferi (bayt)
  add(fd: string, mode: Mode) { this.interest.set(fd, { mode, armed: true }); this.buf[fd] = 0; }
  arrive(fd: string, n: number) {            // ma'lumot keldi: kernel callback'i ready list'ga qo'shadi
    this.buf[fd] += n;
    const e = this.interest.get(fd)!;
    if (e.armed && !this.ready.includes(fd)) this.ready.push(fd);
  }
  wait(): string[] {                         // epoll_wait: ready list'ni olib, har birini qayta tekshiradi
    const out: string[] = [];
    for (const fd of this.ready.splice(0)) {
      if (this.buf[fd] === 0) continue;      // hodisa qolmagan: userga berilmaydi
      out.push(fd);
      const e = this.interest.get(fd)!;
      if (e.mode === "ONESHOT") e.armed = false;
      else if (e.mode === "LT") this.ready.push(fd);   // LT: keyingi wait'da yana tekshiriladi
    }
    return out;
  }
  read(fd: string, n: number): number | "EAGAIN" {
    if (this.buf[fd] === 0) return "EAGAIN";
    const k = Math.min(n, this.buf[fd]); this.buf[fd] -= k; return k;
  }
}

function scenario(mode: Mode, drain: boolean) {
  const ep = new Epoll(); ep.add("c", mode);
  const cells: string[] = [];
  const step = () => {
    const ev = ep.wait(); let got = 0;
    for (const fd of ev) {
      if (drain) { for (;;) { const r = ep.read(fd, 1024); if (r === "EAGAIN") break; got += r; } }
      else got += ep.read(fd, 1024) as number;       // faqat 1 KB o'qiladi
    }
    cells.push(`${ev.length} hodisa/${got} B`);
  };
  ep.arrive("c", 2048);                      // mijoz 2 KB yubordi
  step(); step();
  ep.arrive("c", 10);                        // keyin yana 10 bayt
  step();
  return { rejim: mode + (drain ? " + drain" : " + 1 KB"), wait1: cells[0], wait2: cells[1], wait3_yangi_10B: cells[2], buferda_qoldi: ep.buf["c"] };
}
os.table([scenario("LT", false), scenario("ET", false), scenario("ET", true)]);
```

```text
 rejim      | wait1           | wait2           | wait3_yangi_10B | buferda_qoldi
------------+-----------------+-----------------+-----------------+---------------
 LT + 1 KB  | 1 hodisa/1024 B | 1 hodisa/1024 B | 1 hodisa/10 B   | 0
 ET + 1 KB  | 1 hodisa/1024 B | 0 hodisa/0 B    | 1 hodisa/1024 B | 10
 ET + drain | 1 hodisa/2048 B | 0 hodisa/0 B    | 1 hodisa/10 B   | 0
```

Birinchi qator real natijani takrorlaydi: LT ikkinchi `wait`da qolgan 1 KB'ni beradi, 10 bayt ham oxirida o'qiladi. Ikkinchi qator xavfli: ET + 1 KB da ikkinchi `wait` bo'sh, yangi 10 bayt kelganda yana 1 KB o'qiladi va buferda 10 bayt qoladi. Bu "fd'da ma'lumot bor, lekin hech kim o'qimayapti" holati: `ss -tn` da `Recv-Q` nolga tushmaydi. Uchinchi qator to'g'ri ET: `EAGAIN` kelguncha o'qish.

Model soddalashtirilgan: haqiqiy kernel hodisani fd'ning kutish navbati callback'i orqali oladi va ET uchun ham bufer holatini qayta so'raydi, lekin yuqorida ko'rsatilgan "qayta ro'yxatga qo'yish yoki yo'q" qoidasi aynan shu.

### Real: EPOLLONESHOT va EPOLLEXCLUSIVE

Bir xil socket'ni ikki thread bir vaqtda qayta ishlamasligi uchun `EPOLLONESHOT` (real kernel):

```text
1-yozuv: 1 hodisa
2-yozuv (qayta yoqilmadi): 0 hodisa
EPOLL_CTL_MOD dan keyin: 1 hodisa
```

Birinchi yozuv hodisa beradi va fd o'chadi: ikkinchi yozuv hodisa bermadi. `EPOLL_CTL_MOD` uni qayta yoqadi va buferdagi ma'lumot uchun hodisa chiqadi. Thread-per-event dizaynda handler ishini tugatgach shu `MOD` ni chaqiradi.

Thundering herd. 8 ta jarayon, har birida o'z epoll instance'i bir tinglovchi socket'da; bitta ulanish kelganda nechta jarayon uyg'onadi (timeout'dan oldin qaytgani bo'yicha, 20 urinish):

```text
oddiy EPOLLIN        8 jarayon, 20 urinish: uyg'ongan jarayonlar min 8, max 8, o'rtacha 8.0
EPOLLEXCLUSIVE bilan 8 jarayon, 20 urinish: uyg'ongan jarayonlar min 1, max 1, o'rtacha 1.0
```

Oddiy `EPOLLIN` bilan har urinishda 8 tadan 8 tasi uyg'ondi, `EPOLLEXCLUSIVE` bilan 1 tasi. Python `select` modulida `EPOLLEXCLUSIVE` nomi yo'q, shuning uchun skript qiymatni (`1 << 28`) o'zi beradi.

Peer yopilishi epoll hodisalarida qanday ko'rinadi (real socket, `EPOLLIN | EPOLLRDHUP` kuzatilgan):

```text
ulanish tinch: []
peer shutdown(SHUT_WR): ['EPOLLIN|EPOLLRDHUP'] | recv -> b''
peer close(): ['EPOLLIN|EPOLLRDHUP']
biz ham shutdown(SHUT_WR): ['EPOLLIN|EPOLLHUP|EPOLLRDHUP']
```

Peer `shutdown(SHUT_WR)` qilganda `EPOLLIN|EPOLLRDHUP` keladi va `recv` bo'sh `b''` (EOF) beradi: ya'ni yarim yopilgan ulanishni `read` qilmasdan ham `EPOLLRDHUP` bilan bilish mumkin. `EPOLLHUP` esa ikkala yo'nalish yopilganda paydo bo'ldi (ikkinchi tomon ham `SHUT_WR` qilgandan keyin).

### eventfd va timerfd

eventfd va timerfd sanagich semantikasini real kernel'da tekshirdik:

```text
bo'sh eventfd: read -> EAGAIN
3 va 4 yozildi: read -> 7
ikkinchi read -> EAGAIN
EFD_SEMAPHORE, 3 yozildi: uch read -> [1, 1, 1]
sanagich 0: epoll -> []
sanagich 1: epoll -> [(3, 1)]
timerfd (10 ms), 55 ms uxladik: read -> 5
darhol keyingi read -> EAGAIN
```

3 va 4 yozildi, bitta `read` 7 berdi va sanagich nolga tushdi, keyingi `read` `EAGAIN`. `EFD_SEMAPHORE` bilan 3 yozuv uch alohida `read` ga bo'linadi. Epoll eventfd'ni sanagich noldan katta bo'lganda tayyor deydi. timerfd'da 55 ms uxlagandan keyin bitta `read` 5 qaytardi (10 ms interval, 5 ta muddat), ikkinchi `read` esa `EAGAIN`: tick'lar alohida hodisa bo'lmay, sanagichga qo'shiladi.

Shu semantikani modelda ko'ramiz. Birinchi qismda 4 worker eventfd'ga 1 dan yozadi. Ikkinchi qismda loop turli paytlarda timerfd'ni o'qiydi:

```os run
// eventfd (sanagich) va timerfd (muddatli sanagich) modellari.
class EventFd {
  counter = 0;
  constructor(public semaphore = false) {}
  write(n: number) { this.counter += n; }
  read(): number | "EAGAIN" {
    if (this.counter === 0) return "EAGAIN";
    if (this.semaphore) { this.counter -= 1; return 1; }
    const v = this.counter; this.counter = 0; return v;
  }
}
const plain = new EventFd(), sem = new EventFd(true);
for (const w of [1, 1, 1, 1]) { plain.write(w); sem.write(w); }      // 4 ta worker tugadi
const semReads: (number | "EAGAIN")[] = [];
for (let i = 0; i < 5; i++) semReads.push(sem.read());
console.log("oddiy eventfd, 4 yozuvdan keyin:", plain.read(), "keyin", plain.read());
console.log("EFD_SEMAPHORE, 5 ta read:", semReads.join(", "));

class TimerFd {
  last = 0;
  constructor(public interval: number) {}
  read(now: number): number | "EAGAIN" {
    const n = Math.floor(now / this.interval) - Math.floor(this.last / this.interval);
    this.last = now;
    return n === 0 ? "EAGAIN" : n;
  }
}
const t = new TimerFd(10);
os.table([5, 15, 55, 100].map((now) => ({ loop_read_qildi_ms: now, qaytdi: t.read(now) })));
```

```text
oddiy eventfd, 4 yozuvdan keyin: 4 keyin EAGAIN
EFD_SEMAPHORE, 5 ta read: 1, 1, 1, 1, EAGAIN
 loop_read_qildi_ms | qaytdi
--------------------+--------
 5                  | EAGAIN
 15                 | 1
 55                 | 4
 100                | 5
```

Oddiy eventfd to'rt yozuvni bitta uyg'onishga qo'shdi (4). `EFD_SEMAPHORE` bilan har yozuvga alohida `read` bor (1, 1, 1, 1, keyin `EAGAIN`). timerfd jadvali real o'lchovga mos: 5 ms da hali muddat tugamagan, 15 ms da 1, keyingi o'qishgacha (15 dan 55 gacha) 4 ta tick yig'ildi, 55 dan 100 gacha yana 5. Ilova uchun amaliy xulosa: eventfd/timerfd callback'i "bitta hodisa = bitta ish" deb emas, "navbatdagi hamma tayyor ish" deb yozilishi kerak.

### ET starvation

man epoll yana bir tuzoqni sanaydi: ET'da fd'ni to'liq drain qilish boshqa fd'larni ochlikka uchratadi. Modelda bitta semiz fd (1 MB) va uchta kichik fd (100 bayt) bor, har `read` 4096 bayt va bitta vaqt birligi oladi:

```os run
// Edge-triggered starvation: bitta "semiz" fd (1 MB) va uchta kichik fd (100 bayt). Har read() = 1 vaqt birligi, chunk = 4096 bayt.
function serve(budgetReads: number) {
  const left: Record<string, number> = { katta: 1_000_000, k1: 100, k2: 100, k3: 100 };
  const done: Record<string, number> = {};
  let t = 0;
  const queue = ["katta", "k1", "k2", "k3"];           // ilovaning o'z ready ro'yxati
  while (queue.length) {
    const fd = queue.shift()!;
    for (let i = 0; i < budgetReads && left[fd] > 0; i++) { t++; left[fd] -= Math.min(4096, left[fd]); }
    if (left[fd] > 0) queue.push(fd);                    // hali bor: ro'yxat oxiriga (round robin)
    else done[fd] = t;
  }
  return done;
}
const drain = serve(Infinity), budget = serve(4);
os.table(["katta", "k1", "k2", "k3"].map((fd) => ({ fd, drain_bilan_tugadi: drain[fd], budget_4_bilan_tugadi: budget[fd] })));
```

```text
 fd    | drain_bilan_tugadi | budget_4_bilan_tugadi
-------+--------------------+-----------------------
 katta | 245                | 248
 k1    | 246                | 5
 k2    | 247                | 6
 k3    | 248                | 7
```

To'liq drain qilinganda kichik fd'lar 246-248 vaqt birligida xizmat oldi, ya'ni katta fd tugaguncha kutdi. Har fd'ga 4 ta `read` budget bilan kichik fd'lar 5-7 da xizmat oldi, katta fd esa bir oz kechroq (248) tugadi: umumiy ish bir xil, lekin kechikish taqsimoti adolatli. Budget tugagan fd'ni ilova o'z ro'yxatiga qaytaradi (chunki ET qayta eslatmaydi). Aynan shu mashqda yoziladi.

### Mashq: budget bilan drain

`Conn.read(n)` n baytgacha qaytaradi yoki `"EAGAIN"`. Starter bitta `read` qiladi: ET uchun noto'g'ri. Uni `EAGAIN` yoki budget tugaguncha o'qiydigan qiling:

```os run
class Conn {
  constructor(public pending: number) {}
  read(n: number): number | "EAGAIN" {
    if (this.pending === 0) return "EAGAIN";
    const k = Math.min(n, this.pending);
    this.pending -= k;
    return k;
  }
}
type Drain = { bytes: number; calls: number; more: boolean };

function drain(c: Conn, chunk: number, budget: number): Drain {
  // TODO: EAGAIN kelguncha yoki budget tugaguncha o'qing
  const r = c.read(chunk);
  return r === "EAGAIN" ? { bytes: 0, calls: 1, more: false } : { bytes: r, calls: 1, more: true };
}

const c = new Conn(2500);
console.log(drain(c, 1024, 1_000_000), "qoldi:", c.pending);
```

```os test
check("2500 bayt, katta budget: 3 ta read va EAGAIN", () => {
  const c = new Conn(2500); const r = drain(c, 1024, 1_000_000);
  return r.bytes === 2500 && r.calls === 4 && r.more === false && c.pending === 0;
});
check("budget tugaydi: 4096 bayt, more=true, qolgani buferda", () => {
  const c = new Conn(10000); const r = drain(c, 1024, 4096);
  return r.bytes === 4096 && r.calls === 4 && r.more === true && c.pending === 5904;
});
check("bo'sh fd: bitta EAGAIN", () => {
  const r = drain(new Conn(0), 512, 4096);
  return r.bytes === 0 && r.calls === 1 && r.more === false;
});
check("budget chunk'ning karrali emas: oxirgi read kichraytiriladi", () => {
  const c = new Conn(5000); const r = drain(c, 1024, 2500);
  return r.bytes === 2500 && r.calls === 3 && r.more === true && c.pending === 2500;
});
check("boshqa chunk: 250 bayt, chunk 100", () => {
  const c = new Conn(250); const r = drain(c, 100, 1000);
  return r.bytes === 250 && r.calls === 4 && r.more === false;
});
check("budget buferga teng: EAGAIN ko'rilmagani uchun more=true", () => {
  const c = new Conn(4096); const r = drain(c, 1024, 4096);
  return r.bytes === 4096 && r.calls === 4 && r.more === true && c.pending === 0;
});
```

## Qachon qo'llamaslik kerak

ET har doim tezroq emas: u faqat `epoll_wait` va uyg'onishlar soni qimmat bo'lgan, juda ko'p faol ulanishli yuklarda foyda beradi va buning evaziga har handler `EAGAIN` ga qadar o'qish/yozish va budget (starvation) mantiqini bilishi kerak. LT'da kechikkan o'qish faqat kechikish beradi, ET'da esa o'qilmay qolgan bayt mijozni abadiy kutishga olib keladi. Ko'pchilik servislar uchun LT yetarli va xavfsizroq: libuv ham shuni tanlagan.

`EPOLLONESHOT` har hodisadan keyin `epoll_ctl` chaqiruvini talab qiladi (qo'shimcha syscall), shuning uchun faqat bir socket'ni bir vaqtda bir nechta thread'ga bermaslik kerak bo'lganda ishlating. `EPOLLEXCLUSIVE` esa hamma kutayotganni emas, kamida bittasini uyg'otadi: uyg'ongan worker band bo'lsa, ish boshqasiga o'tmaydi, shuning uchun yuk notekis taqsimlanishi mumkin. Alternativa: `SO_REUSEPORT` bilan har worker'ga alohida tinglovchi socket (kernel ulanishlarni taqsimlaydi).

Noto'g'ri tasavvurlar: "epoll faylga ham ishlaydi" (yo'q, regular file `EPERM`, 76-dars), "epoll hodisa berganda `read` bloklanmaydi" (blocking fd'da kafolat yo'q, shuning uchun fd non-blocking bo'lsin), "close fd'ni epoll'dan olib tashlaydi" (faqat hamma nusxa yopilganda). eventfd va timerfd'ni alohida thread'larda blocking `read` bilan kutish ham mumkin, lekin shunda epoll'ning ma'nosi yo'q: ularni loop'ga qo'shing.

## Production'da

`/proc/PID/fdinfo/<epoll fd>` qaysi fd'lar nima bilan kuzatilayotganini ko'rsatadi: `events` hex'ida `80000000` biti ET degani. `ls -l /proc/PID/fd` da `anon_inode:[eventpoll]`, `[eventfd]` va `[timerfd]` yozuvlari bor. `strace -f -e trace=epoll_wait,epoll_pwait,epoll_ctl -p PID` hodisalar oqimini ko'rsatadi: ko'p `= 0` natijalar uyg'onish bo'sh ketayotganini bildiradi (herd), bir xil fd'ning takroriy `EPOLLIN` hodisasi LT'da buferdan o'qilmayotganini.

`ss -tn` ustunlari `Recv-Q` va `Send-Q` jarayon bufer'ni qanchalik tez bo'shatayotganini ko'rsatadi: ET servisida doimiy nolga tushmaydigan `Recv-Q` drain xatosining belgisi. Ko'p jarayonli tinglovchida `EPOLLEXCLUSIVE` yoki `SO_REUSEPORT`ni tekshiring. Kuzatuvlar sonini `max_user_watches` bilan solishtiring, xato `ENOSPC` bo'lib qaytadi. `epoll_ctl(DEL)` ni `close`dan oldin chaqirish va hodisalar ro'yxatini "yopilgan" belgisi bilan yuritish `fork` va thread'li serverlarda barqarorlik beradi.

## Xulosa

- epoll instance ikki ro'yxatdan iborat: kuzatuv (qizil-qora daraxt) va tayyor (bog'langan ro'yxat); `epoll_ctl(ADD)` fd'ning kutish navbatiga callback'ni bir marta qo'yadi, shuning uchun `epoll_wait` narxi o'zgarishlarga bog'liq.
- LT hodisani berilgandan keyin tayyor ro'yxatga qaytaradi va keyingi chaqiruvda qayta tekshiradi; ET qaytarmaydi, `EPOLLONESHOT` esa `EPOLL_CTL_MOD` gacha fd'ni o'chiradi.
- ET'da fd non-blocking bo'lishi va `EAGAIN` kelguncha o'qish (budget bilan, ochlikdan qochish uchun) shart; aks holda ma'lumot buferda qoladi va mijoz osilib turadi.
- `EPOLLEXCLUSIVE` thundering herd'ni kamaytiradi (o'lchovda 8 tadan 1 ta jarayon uyg'ondi), lekin faqat `ADD` bilan beriladi.
- eventfd va timerfd sanagichlari hodisalarni qo'shib yuboradi (7 = 3 + 4, 55 ms da 5 ta tick), shuning uchun callback navbatdagi hamma ishni qayta ishlashi kerak.
- Kuzatuv kaliti fd va open file description juftligi: dup yoki fork nusxasi tirik bo'lsa `close` yetarli emas, avval `EPOLL_CTL_DEL`.
