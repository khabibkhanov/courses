---
n: 78
slug: io-uring
title: "io_uring"
summary: "io_uring: user space va kernel o'rtasidagi ikkita umumiy xotira halqasi (submission va completion queue), bitta io_uring_enter bilan ko'p operatsiya topshirish. Haqiqiy C dasturi halqani qo'lda mmap qiladi, uchta SQE (NOP, o'qish, xato fd) topshiradi va CQE'larni o'qiydi, xato esa manfiy res bilan keladi. Syscall soni o'lchanadi (16384 pread64 o'rniga 256 io_uring_enter), fio bilan psync, libaio va io_uring solishtiriladi va chuqurlik (queue depth) asl sababi ekani ko'rsatiladi. SQPOLL rejimida kernel thread (iou-sqp) halqani o'zi o'qiydi va NEED_WAKEUP qoidasi ko'rinadi. Node.js'dagi libuv io_uring'ni faqat epoll_ctl batch uchun ishlatishi izdan ko'rsatiladi. Modelda halqa indekslari va tartibsiz completion, mashqda halqa buferi yoziladi."
duration: 60
sources:
  - id: io-uring-pdf
    note: "Axboe, Efficient IO with io_uring: ikki halqa, SQE/CQE tuzilishi, SQPOLL va IOPOLL, linked SQE, fixed fayl va buferlar"
  - id: liburing
    note: "liburing: halqa boshqaruvini o'rab oluvchi yordamchi kutubxona; bu darsda uning o'rniga xom syscall'lar ishlatilgan"
quiz:
  - q: "strace'da `io_uring_enter(16, 3, 3, IORING_ENTER_GETEVENTS, NULL, 0) = 3` qatori bor. U nimani bildiradi?"
    options:
      - "16 ta SQE'dan 3 tasi topshirildi va 3 soniya kutildi"
      - "Ring'ning uchinchi fd'si ochildi va 16 ta CQE o'qildi"
      - "16-fd dagi ring'ga 3 ta SQE topshirildi va kamida 3 ta completion kutildi; qaytish qiymati kernel qabul qilgan SQE soni"
      - "Kernel 3 ta xato qaytardi, shuning uchun qaytish qiymati 3"
    answer: 2
    explain: "Argumentlar: ring fd (16), `to_submit` (3), `min_complete` (3), flag'lar (`IORING_ENTER_GETEVENTS`: completion'larni kut). Qaytish qiymati nechta SQE iste'mol qilingani. Xatolar bu qiymatda emas, har operatsiyaning CQE'sida (`res`) keladi. 16 - SQ hajmi emas, fd raqami."
  - q: "Dastur `IORING_OP_READ` ni noto'g'ri fd (999) bilan topshirdi. CQE'da `res=-9` keldi. Bu nimani bildiradi?"
    options:
      - "Operatsiya `EBADF` (9) bilan tugadi: io_uring xatoni global `errno` orqali emas, `res` ichida manfiy errno sifatida qaytaradi"
      - "9 bayt o'qildi, minus belgisi yo'nalishni bildiradi"
      - "Kernel operatsiyani rad etdi va CQE'ga hech narsa yozmadi"
      - "`errno` o'zgaruvchisini tekshirish kerak, `res` doim manfiy bo'ladi"
    answer: 0
    explain: "CQE'dagi `res` muvaffaqiyatda natija (o'qilgan bayt soni), xatoda `-errno`. Darsdagi dasturda NOP uchun 0, to'g'ri o'qish uchun 3 (`vm\\n`) va noto'g'ri fd uchun -9 qaytdi. Syscall'ning o'zi (`io_uring_enter`) 3 qaytardi: xato batch'ning boshqa SQE'larini to'xtatmadi."
  - q: "Sahifa keshidagi (page cache) 64 MB fayldan 16384 ta 4 KB o'qish `pread64` bilan 9.3 ms, io_uring (64 tadan batch) bilan 8.9 ms oldi, garchi syscall soni 16384 dan 256 gacha kamaygan. Nega tezlik deyarli o'zgarmadi?"
    options:
      - "io_uring har doim sekinroq ishlaydi, shuning uchun tejalgan vaqt yo'qoldi"
      - "Kernel batch'larni baribir bitta-bitta bajaradi"
      - "Faylni o'qish diskka bog'liq, shuning uchun CPU qismi sezilmaydi"
      - "Keshdan nusxa ko'chirish (memcpy) vaqtning ko'p qismi; syscall chaqiruvi bu mashinada mikrosekundning bir qismini oladi, shuning uchun 16 ming marta tejash ham sezilarli emas"
    answer: 3
    explain: "Ma'lumot keshda bo'lgani uchun disk ishtirok etmaydi. 16384 o'qish uchun 9 ms atrofida, ya'ni bitta o'qishga 0.5 mikrosekund, bunda asosiy ish 4 KB nusxalash. io_uring afzalligi operatsiya bloklanganda (disk, tarmoq) va juda ko'p mayda operatsiyada paydo bo'ladi, keshdan tez o'qishda emas."
  - q: "fio, `direct=1`, 4 KB tasodifiy o'qish: `psync` (chuqurlik 1) 28 ming IOPS atrofida, `libaio` va `io_uring` (chuqurlik 32) ikkalasi 250-275 ming IOPS berdi. Bundan qanday xulosa?"
    options:
      - "io_uring libaio'dan ancha tez, shuning uchun hamma joyda almashtirish kerak"
      - "O'sishning asosiy sababi bir vaqtda kutayotgan so'rovlar soni (queue depth); O_DIRECT bilan libaio ham shuni beradi, io_uring ning farqi buffered I/O, socket va operatsiyalarni zanjirlashda"
      - "psync noto'g'ri sozlangan, uni ham 250 ming IOPS qilish mumkin"
      - "Chuqurlik IOPS'ga ta'sir qilmaydi, farq faqat engine nomida"
    answer: 1
    explain: "Chuqurlik 1 da har so'rov oldingisi tugagach boshlanadi: IOPS ~ 1 / kechikish. Chuqurlik 32 da qurilma bir nechta so'rovni parallel bajaradi. Ikkala asinxron engine ham shuni ishlatgani uchun natijalari yaqin (takror o'lchovlarda ularning tartibi almashdi). io_uring ning afzalliklari kengroq operatsiyalar to'plami va zanjirlash, shuning uchun uchinchi variant ham, birinchisi ham noto'g'ri."
  - q: "Servis `IORING_SETUP_SQPOLL` bilan halqa ochdi: SQE yozadi, tail'ni suradi va `io_uring_enter` chaqirmaydi. Yuk pasayganda ba'zi so'rovlar abadiy osilib qola boshladi. Nimani tekshirish kerak?"
    options:
      - "CQ halqasi kichikligi: uni 2 barobar oshirish"
      - "SQ thread'ni majburan har 1 ms da uyg'otish uchun taymer qo'yish"
      - "SQE yozgandan keyin SQ flag'larida `IORING_SQ_NEED_WAKEUP` bor-yo'qligini tekshirish; bor bo'lsa `io_uring_enter(..., IORING_ENTER_SQ_WAKEUP)` chaqirish, chunki kernel thread idle vaqtidan keyin uxlab qolgan"
      - "`io_uring_disabled` sysctl'ini 0 qilish"
    answer: 2
    explain: "SQPOLL'da kernel thread (`iou-sqp-PID`) SQ'ni o'zi o'qiydi, lekin `sq_thread_idle` dan keyin ish bo'lmasa uxlaydi va `NEED_WAKEUP` bitini qo'yadi. Dars dasturida 0.4 s uxlagandan keyin flag 1 bo'ldi; strace ostida esa thread yozish paytida allaqachon uxlagan edi va dastur `SQ_WAKEUP` bilan enter chaqirdi. CQ hajmi yoki sysctl bu holatga aloqasiz."
  - q: "Administrator ishlab turgan serverda `sysctl kernel.io_uring_disabled=2` qildi. Servis allaqachon ochgan halqalar va yangi so'rovlar uchun nima bo'ladi?"
    options:
      - "Hamma halqalar darhol yopiladi va servis `EPERM` oladi"
      - "Mavjud halqalar ishlashda davom etadi, yangi `io_uring_setup` chaqiruvlari hamma uchun `EPERM` bilan tugaydi"
      - "Faqat root bo'lmagan jarayonlar ta'sirlanadi"
      - "O'zgarish faqat reboot'dan keyin kuchga kiradi"
    answer: 1
    explain: "Kernel hujjati: 2 qiymati hamma jarayon uchun yangi halqa yaratishni taqiqlaydi, mavjudlari ishlashda davom etadi. 1 qiymatida esa `CAP_SYS_ADMIN` yoki `io_uring_group` a'zosi bo'lmagan jarayonlar uchun cheklov bor. Shuning uchun servis `io_uring_setup` xatosini ushlab, oddiy yo'lga (epoll/threadpool) qaytishi kerak."
  - q: "SQ halqasida `head` va `tail` erkin o'sadigan 32 bitli sanagichlar, slot indeksi esa `index & mask`. Nega indekslarni har safar `mask` bilan saqlamay, erkin o'stirishadi?"
    options:
      - "Bu faqat tezlik uchun: `&` operatsiyasi ayirishdan tez"
      - "32 bitli sanagich hech qachon to'lmaydi, shuning uchun o'ralish hisobga olinmaydi"
      - "Kernel halqa hajmini bilmaydi, shuning uchun mask'ni user space beradi"
      - "Masklangan indekslarda to'la halqa ham bo'sh halqa ham `head == tail` bo'lardi; erkin o'sganda `tail - head` (modul 2^32) band joyni beradi: 0 bo'sh, `entries` to'la"
    answer: 3
    explain: "Halqa hajmi 2 ning darajasi bo'lgani uchun `& (entries - 1)` slotni beradi, band joy esa `tail - head` ayirmasi (2^32 modulida o'ralganda ham to'g'ri). Shu sabab 8 elementli halqada 8 ta yozuv sig'adi va ayirma 8 bo'ladi. Mashqda aynan shu yoziladi, uchinchi test indekslar 2^32 ga yaqin bo'lgandagi o'ralishni tekshiradi."
task:
  title: "Erkin o'sadigan indeksli halqa"
  prompt: |
    io_uring'ning SQ/CQ halqalari kabi ishlaydigan `Ring<T>` sinfini yozing. `head` va `tail` - 32 bitli erkin o'sadigan sanagichlar (har yozuvda `tail` 1 ga oshadi, har o'qishda `head` 1 ga oshadi), slot esa `index & mask` bilan topiladi. `entries` 2 ning darajasi.

    - `size()`: band joylar soni, `(tail - head) >>> 0` (indekslar 2^32 ga o'ralishi mumkin);
    - `push(v)`: halqa to'la bo'lsa (`size() === entries`) `false`, aks holda qiymatni `tail & mask` slotiga yozib, `tail` ni 32 bitda oshiradi va `true` qaytaradi;
    - `pop()`: bo'sh bo'lsa `undefined`, aks holda `head & mask` slotidagi qiymatni qaytarib, `head` ni 32 bitda oshiradi.

    Konstruktorga berilgan `start` qiymati `head` va `tail` ning boshlang'ich qiymati (o'ralishni sinash uchun).
  lang: ts
  starter: |
    class Ring<T> {
      head: number;
      tail: number;
      private slots: (T | undefined)[];
      constructor(public entries: number, start = 0) {
        this.head = this.tail = start >>> 0;
        this.slots = new Array(entries);
      }
      get mask() { return this.entries - 1; }
      size(): number {
        // TODO: band joylar soni (32 bitli o'ralish bilan)
        return 0;
      }
      push(v: T): boolean {
        // TODO: to'la bo'lsa false; aks holda slotga yozib tail'ni oshiring
        return false;
      }
      pop(): T | undefined {
        // TODO: bo'sh bo'lsa undefined; aks holda head'ni oshiring
        return undefined;
      }
    }

    const r = new Ring<number>(4);
    console.log([1, 2, 3, 4, 5].map((x) => r.push(x)), r.size(), r.pop());
  solution: |
    class Ring<T> {
      head: number;
      tail: number;
      private slots: (T | undefined)[];
      constructor(public entries: number, start = 0) {
        this.head = this.tail = start >>> 0;
        this.slots = new Array(entries);
      }
      get mask() { return this.entries - 1; }
      size(): number {
        return (this.tail - this.head) >>> 0;
      }
      push(v: T): boolean {
        if (this.size() === this.entries) return false;
        this.slots[this.tail & this.mask] = v;
        this.tail = (this.tail + 1) >>> 0;
        return true;
      }
      pop(): T | undefined {
        if (this.size() === 0) return undefined;
        const v = this.slots[this.head & this.mask];
        this.head = (this.head + 1) >>> 0;
        return v;
      }
    }

    const r = new Ring<number>(4);
    console.log([1, 2, 3, 4, 5].map((x) => r.push(x)), r.size(), r.pop());
  solutionNotes: |
    - To'la va bo'sh halqani ajratishning kaliti erkin o'sadigan indekslar: `tail - head` bo'sh halqada 0, to'la halqada `entries`. Indekslar mask bilan saqlansa, ikkala holatda ham `head === tail` bo'lardi.
    - `(tail - head) >>> 0` indekslar 2^32 dan o'tib nolga qaytganda ham to'g'ri: masalan `head = 4294967294`, `tail = 2` bo'lsa farq 4. JavaScript'da manfiy natijani `>>> 0` 32 bitli musbat songa aylantiradi.
    - Slot indeksi `index & mask`: halqa hajmi 2 ning darajasi bo'lgani uchun bu `index % entries` bilan teng, lekin tezroq va 32 bitli indekslarda o'ralish bilan mos tushadi (2^32 ham entries'ga karrali).
    - Haqiqiy io_uring'da user space va kernel ikkala tomon shu indekslarni umumiy xotirada o'qiydi/yozadi: faqat `tail` ni yozuvchi, faqat `head` ni o'quvchi o'zgartiradi (SQ'da user `tail`, kernel `head`; CQ'da aksincha). Model bitta thread'da, shuning uchun memory barrier'lar kerak emas.
  checklist:
    - "`size()` 32 bitli o'ralishni `>>> 0` bilan to'g'ri hisoblaydi"
    - "To'la halqada `push` `false` qaytaradi va hech narsani buzmaydi"
    - "`pop` FIFO tartibida qaytaradi, bo'sh halqada `undefined`"
    - "Slot `index & mask` bilan topiladi, `head` va `tail` esa mask'lanmaydi"
    - "Boshlang'ich `start` 2^32 ga yaqin bo'lganda ham ishlaydi"
---

## Muammo

Telemetriya qabul qiluvchi servisingiz sekundiga yuz minglab kichik yozuv bajaradi: log fayliga yozish, ma'lumotlar fayllaridan o'qish, ulanishlardan qabul qilish. `strace -c` har yozuv uchun alohida `write` va `read` ko'rsatadi, `perf` esa vaqtning katta qismini syscall kirish-chiqish yo'lida topadi. Muammo bitta chaqiruvning narxida emas, chaqiruvlar sonida va ularning ketma-ketligida: har biri kernel'ga o'tadi, natijani kutadi va faqat keyin keyingisini boshlaydi.

Mavjud "asinxron" yechimlarning har birining kamchiligi bor. `epoll` fayl bilan ishlamaydi (76-dars). libuv'ning threadpool'i har fayl ishi uchun thread almashtirishni talab qiladi (4 ta thread bilan cheklangan). Linux'ning eski native AIO'si (`io_submit`) asosan `O_DIRECT` bilan haqiqiy asinxron, buffered I/O'da kernel ichida bloklanib qoladi. Savol: fayl ham, socket ham uchun bitta mexanizm bo'lib, ko'p operatsiyani bitta syscall bilan topshirib, tugaganini boshqa syscall'siz bilib bo'ladimi? 76-darsdagi Node.js izida `io_uring_setup` va `io_uring_enter` qatorlari ko'rinardi: shu mexanizm. Bu darsda uni xom syscall darajasida ochamiz.

## Asosiy g'oya

### Ikki halqa umumiy xotirada

`io_uring_setup(entries, &params)` kernel'da bitta io_uring instance yaratadi va fd qaytaradi. Keyin dastur `mmap` bilan uch maydonni o'z xotirasiga ulaydi: submission queue (SQ) halqasi, completion queue (CQ) halqasi va SQE massivi. Shundan keyin so'rov topshirish va natija olish xotiraga yozish/o'qishdan iborat: syscall faqat kernel'ga "ko'rib chiq" deyish uchun kerak.

```mermaid
sequenceDiagram
    participant U as "user space"
    participant SQ as "SQ halqa (umumiy xotira)"
    participant K as "kernel"
    participant CQ as "CQ halqa (umumiy xotira)"
    U->>SQ: "SQE yozish, tail'ni oshirish (x3)"
    U->>K: "io_uring_enter(to_submit=3, min_complete=3)"
    K->>SQ: "head'dan SQE'larni olish"
    K->>CQ: "tugagan operatsiya uchun CQE yozish"
    U->>CQ: "head'dan CQE'larni o'qish (syscall'siz)"
```

SQE (submission queue entry) - 64 baytlik tavsif: `opcode` (`IORING_OP_READ`, `IORING_OP_WRITE`, `IORING_OP_ACCEPT`, `IORING_OP_NOP` va hokazo), `fd`, `off` (fayldagi joy), `addr` va `len` (bufer), flag'lar va `user_data`. CQE (completion queue entry) - 16 bayt: ilova SQE'ga qo'ygan `user_data` o'zgarishsiz qaytadi, `res` natijani beradi (muvaffaqiyatda o'qilgan bayt soni, xatoda manfiy errno), `flags` esa qo'shimcha ma'lumot.

Tugash tartibi topshirish tartibi bilan bir xil bo'lishi shart emas: tez operatsiya sekin operatsiyadan oldin tugaydi, CQE'lar tugash tartibida keladi. Shu sabab `user_data` bor: CQE qaysi so'rovga tegishli ekanini ilova shu bilan topadi (odatda so'rov strukturasining ko'rsatkichi yoki raqami).

### Halqa indekslari

Halqa hajmi 2 ning darajasi. `head` va `tail` 32 bitli erkin o'sadigan sanagichlar: slot indeksi `index & mask`, band joylar `tail - head`. Erkin o'sish to'la va bo'sh halqani ajratadi (ayirma `entries` va 0), mask'langan indekslarda ikkalasida ham `head == tail` bo'lib qolardi. SQ'da dastur `tail` ni, kernel `head` ni suradi; CQ'da aksincha. Har tomon faqat o'z sanagichini yozgani uchun halqa lock'siz ishlaydi, lekin tartib muhim: dastur SQE'ni to'liq yozib bo'lgandan keyingina `tail` ni release semantikasi bilan yozadi, kernel esa uni acquire bilan o'qiydi (52-darsda memory ordering).

## Chuqurroq: bajarish yo'llari, rejimlar va chegaralar

### Operatsiya qanday bajariladi

`io_uring_enter` SQE'ni olgach, kernel avval uni bloklanmasdan bajarishga urinadi (inline). Ma'lumot tayyor bo'lsa (masalan keshdagi fayl, bo'sh socket buferi), CQE darhol yoziladi. Agar tayyor bo'lmasa, yo'l operatsiya turiga bog'liq: socket va pipe kabi poll qilinadigan fd'larda kernel fd'ni o'zi kuzatuvga qo'yadi va tayyor bo'lganda qayta urinadi (`IORING_FEAT_FAST_POLL`, ilova uchun thread kerak emas). Poll qilib bo'lmaydigan ish (masalan keshda yo'q fayl sahifasi) kernel ichidagi worker thread'larga (`iou-wrk-PID` nomli io-wq) uzatiladi. Pastda ko'rinadigan `io_uring_setup` chiqishidagi `IORING_FEAT_NATIVE_WORKERS` va `IORING_FEAT_FAST_POLL` aynan shu imkoniyatlarni e'lon qiladi.

### Rejimlar

Default rejim: har batch uchun bitta `io_uring_enter`. `IORING_SETUP_SQPOLL` bilan kernel o'zining thread'ini (`iou-sqp-PID`) ishga tushiradi, u SQ'ni doim o'qiydi, shuning uchun ilova yozib, tail'ni surgach syscall chaqirmaydi. Narxi: thread CPU yeydi. `sq_thread_idle` millisekund ish bo'lmasa thread uxlaydi va SQ flag'lariga `IORING_SQ_NEED_WAKEUP` qo'yadi; ilova har topshirgandan keyin shu bitni tekshirishi va bor bo'lsa `IORING_ENTER_SQ_WAKEUP` bilan enter chaqirishi shart. `IORING_SETUP_IOPOLL` esa `O_DIRECT` bilan qurilmani interrupt o'rniga so'rab turadi (kam kechikish, ko'p CPU).

### CQ to'lishi va boshqa imkoniyatlar

CQ hajmi default SQ'dan 2 barobar katta: darsdagi o'lchovlarda `sq_entries=8` bilan `cq_entries=16`, Node.js halqasida 256 va 512. CQ to'lib qolsa yangi CQE'lar kernel ichidagi overflow ro'yxatida saqlanadi (`IORING_FEAT_NODROP`), ilova ularni o'qishi kerak. Ilova yuz minglab so'rovni batch'lab yuborganda CQ'ni o'qimasa, bu ro'yxat o'sadi: `/proc/PID/fdinfo/<ring fd>` dagi `CqOverflowList` buni ko'rsatadi.

SQE'larni `IOSQE_IO_LINK` bilan zanjirlash mumkin (masalan o'qi, keyin shuni yoz: bittasi xato bersa qolganlari bekor qilinadi). Fixed files va fixed buffers fd va buferni oldindan ro'yxatdan o'tkazib, har operatsiyadagi qidirish va sahifalarni qayta pin qilishni olib tashlaydi. Multishot operatsiyalar (masalan `accept`) bitta SQE'dan ko'p CQE beradi. Opcode'lar to'plami kernel versiyalari bilan o'sib borgan (bu mashinadagi sarlavhada 50 dan ortiq `IORING_OP_*`), shuning uchun dastur kerakli opcode'ni `IORING_REGISTER_PROBE` bilan tekshirishi kerak.

### Xavfsizlik chegarasi

io_uring kernel hujum yuzasini kengaytiradi. Kernel hujjatida shu uchun `kernel.io_uring_disabled` sysctl'i bor: 0 - hamma uchun ochiq (default, bu mashinada ham 0), 1 - `CAP_SYS_ADMIN` yoki `io_uring_group` a'zosi bo'lmaganlar uchun yangi halqa yaratish `EPERM` bilan tugaydi, 2 - hamma uchun taqiqlangan. Mavjud halqalar ishlashda davom etadi. Konteyner runtime'larning seccomp profillari ham shu syscall'larni cheklashi mumkin, shuning uchun ishlab chiqarishda `io_uring_setup` xatosiga tayyor bo'lish kerak.

## Misol: halqani qo'lda ochish va o'lchash

### Xom syscall'lar bilan halqa

liburing o'rniga (bu mashinada o'rnatilmagan) sarlavha va syscall'larning o'zi bilan ishlaymiz. Dastur halqani `mmap` qiladi, uchta SQE yozadi (NOP, `/etc/hostname`dan o'qish, noto'g'ri fd 999 dan o'qish), bitta `io_uring_enter` bilan topshiradi va CQE'larni o'qiydi. SQE yozish va tugaganini kutishning yadrosi:

```c
struct io_uring_sqe *s = get_sqe(&r);      // sqes[tail & mask], tail++ (release bilan)
s->opcode = IORING_OP_READ; s->fd = fd;
s->addr = (uintptr_t)buf; s->len = sizeof buf - 1; s->off = 0;
s->user_data = 200;
/* ... yana ikki SQE ... */
io_uring_enter(r.fd, /*to_submit*/ 3, /*min_complete*/ 3, IORING_ENTER_GETEVENTS);
while (reap(&r, &c)) printf("CQE user_data=%llu res=%d\n", c.user_data, c.res);
```

Natija (oxirida halqa fd'ining `fdinfo` fayli ham chop etiladi):

```text
sq_entries=8 cq_entries=16 sizeof(sqe)=64 sizeof(cqe)=16
SQ tail=3 (3 ta SQE ring'ga yozildi, kernel hali ko'rmagan), CQ tail=0
io_uring_enter(to_submit=3, min_complete=3) = 3
CQE user_data=100 res=0
CQE user_data=200 res=3
CQE user_data=300 res=-9
o'qilgan: vm
SQ head=3 tail=3, CQ head=3 tail=3
pos:	0
flags:	02000002
mnt_id:	17
ino:	235590
SqMask:	0x7
SqHead:	3
SqTail:	3
CachedSqHead:	3
CqMask:	0xf
CqHead:	3
CqTail:	3
CachedCqTail:	3
SQEs:	0
CQEs:	0
SqThread:	-1
SqThreadCpu:	-1
SqTotalTime:	0
SqWorkTime:	0
UserFiles:	0
UserBufs:	0
PollList:
CqOverflowList:
NAPI:	disabled
```

Tartib bilan o'qing. `entries=8` so'ralgan edi, CQ 16 (2 barobar), SQE 64 bayt va CQE 16 bayt. Yozish bosqichida `SQ tail=3`, lekin kernel hali hech narsani ko'rmagan: syscall bo'lmaguncha bu faqat umumiy xotiradagi yozuv. Bitta `io_uring_enter` uchala SQE'ni oldi (qaytish qiymati 3). CQE'lar: NOP uchun `res=0`, o'qish uchun `res=3` (`vm\n` uch bayt), noto'g'ri fd uchun `res=-9`, ya'ni `-EBADF`: xato syscall'ning o'zida emas, shu operatsiyaning CQE'sida va batch'ning qolgani buzilmadi. `fdinfo` kernel nuqtai nazarini beradi: `SqHead`, `SqTail`, `CqHead`, `CqTail` hammasi 3, `SqMask=0x7` va `CqMask=0xf` halqa hajmlarini tasdiqlaydi, `CqOverflowList` bo'sh, `SqThread: -1` ya'ni SQPOLL yo'q.

### Syscall soni va tezlik

Endi bir xil ish ikki usulda: 64 MB fayldan (sahifa keshida) 16384 ta 4 KB o'qish. Birinchisi `pread64` sikli, ikkinchisi 64 tadan batch bilan io_uring:

```bash
strace -f -c -e trace=pread64,io_uring_enter ./bench2 p data.bin
strace -f -c -e trace=pread64,io_uring_enter ./bench2 u data.bin
```

```text
% time     seconds  usecs/call     calls    errors syscall
------ ----------- ----------- --------- --------- ----------------
100.00    0.076298           4     16386           pread64
------ ----------- ----------- --------- --------- ----------------
100.00    0.076298           4     16386           total

% time     seconds  usecs/call     calls    errors syscall
------ ----------- ----------- --------- --------- ----------------
100.00    0.006900          26       256           io_uring_enter
  0.00    0.000000           0         2           pread64
------ ----------- ----------- --------- --------- ----------------
100.00    0.006900          26       258           total
```

`pread64` 16386 marta (ikkitasi dastur yuklash paytidagi), io_uring esa 256 ta `io_uring_enter` (16384 / 64). Syscall soni 64 barobar kamaydi. Vaqt qanday o'zgardi?

```text
pread64 : 16384 ta o'qish, 67108864 bayt, 9.3 ms
io_uring: 16384 ta o'qish, 67108864 bayt, 8.9 ms
pread64 : 16384 ta o'qish, 67108864 bayt, 9.4 ms
io_uring: 16384 ta o'qish, 67108864 bayt, 8.9 ms
```

Deyarli bir xil: 9 ms atrofida ikkalasi ham. Sababi: ma'lumot sahifa keshida, bitta o'qish 0.5 mikrosekund ichida tugaydi va uning katta qismi 4 KB nusxalash. Syscall o'tishi bu mashinada shu vaqtning kichik qismi, shuning uchun 16 ming marta tejash ham ko'rinmaydi. io_uring foydasi operatsiya haqiqatan kutganda (disk, tarmoq) paydo bo'ladi: bir vaqtda ko'p so'rov havoda turadi. Buni `fio` bilan o'lchadik (`O_DIRECT`, 4 KB tasodifiy o'qish, 256 MB fayl, har engine 3 soniya):

```bash
fio --name=t --filename=/tmp/l78/fio.dat --size=256m --rw=randread --bs=4k --direct=1 \
    --ioengine=io_uring --iodepth=32 --runtime=3 --time_based
```

```text
ENGINE    IODEPTH  IOPS     CLAT_AVG_US
psync     1        27342    36.1
io_uring  1        29971    22.8
libaio    32       274825   114.5
io_uring  32       250210   125.5
```

Navbat chuqurligi (queue depth), ya'ni bir vaqtda kutayotgan so'rovlar soni, shu jadvalning asosiy o'zgaruvchisi. Chuqurlik 1 da `psync` va `io_uring` yaqin natija beradi (har so'rov oldingisi tugagach boshlanadi: IOPS = 1 / kechikish). Chuqurlik 32 da IOPS 10 barobar atrofida oshdi (27-30 mingdan 250-275 minggacha) va kechikish 23-36 dan 115-125 mikrosekundgacha o'sdi. Qiziq tomoni: `libaio` va `io_uring` bir xil chuqurlikda yaqin natija berdi (takror o'lchovlarda ularning tartibi almashdi). Ya'ni `O_DIRECT` yuklamasida asosiy yutuq yangi API'dan emas, parallel kutayotgan so'rovlar sonidan; io_uring esa buni buffered fayl I/O'ga, socket'larga va zanjirlangan operatsiyalarga ham kengaytiradi. Kutayotgan so'rovlar, kechikish va IOPS orasidagi bog'liqlik 81-darsda aniq formula bo'lib chiqadi.

### SQPOLL: syscall'siz topshirish

SQPOLL bilan xuddi shu dastur uch NOP ni `io_uring_enter` chaqirmay topshiradi (SQ thread ularni o'zi oladi):

```text
yozgandan keyin SQ flags=0
CQE user_data=10 res=0
CQE user_data=11 res=0
CQE user_data=12 res=0
SQ flags=0 (NEED_WAKEUP=0)
thread 21798: sqpoll
thread 21799: iou-sqp-21798
0.4 s dan keyin SQ flags=1 (NEED_WAKEUP=1)
```

`iou-sqp-PID` thread'i `/proc/self/task` ichida ko'rinadi. CQE'lar enter'siz keldi. Eng muhim satr oxirgisi: 0.4 soniya (`sq_thread_idle` 200 ms) ish bo'lmagach thread uxlab qoldi va `NEED_WAKEUP=1`. Shundan keyin yozilgan SQE enter chaqirilmaguncha o'qilmaydi. Shuning uchun SQPOLL'li kod yozgandan keyin bu bitni tekshiradi. `strace` ostida bu aynan sodir bo'ldi: dastur yozish paytida thread allaqachon uxlagan edi va `io_uring_enter(3, 0, 0, IORING_ENTER_SQ_WAKEUP, NULL, 0) = 0` chaqirildi.

### Node.js ichida io_uring

76-darsdagi izda `io_uring_enter(16, 3, 3, IORING_ENTER_GETEVENTS, ...) = 3` qatorlari bor edi. Ularga tegishli `io_uring_setup` ni Node.js serverini `strace -f -e trace=io_uring_setup,io_uring_enter node srv.js` bilan ishga tushirib ko'ramiz (`sq_off` va `cq_off` maydonlari qisqartirilgan):

```text
io_uring_setup(256, {flags=IORING_SETUP_NO_SQARRAY, sq_thread_cpu=0, sq_thread_idle=0, sq_entries=256, cq_entries=512, features=IORING_FEAT_SINGLE_MMAP|IORING_FEAT_NODROP|IORING_FEAT_SUBMIT_STABLE|IORING_FEAT_RW_CUR_POS|IORING_FEAT_CUR_PERSONALITY|IORING_FEAT_FAST_POLL|IORING_FEAT_POLL_32BITS|IORING_FEAT_SQPOLL_NONFIXED|IORING_FEAT_EXT_ARG|IORING_FEAT_NATIVE_WORKERS|IORING_FEAT_RSRC_TAGS|IORING_FEAT_CQE_SKIP|IORING_FEAT_LINKED_FILE|IORING_FEAT_REG_REG_RING|0x3c000}) = 4
```

Halqa 256 SQE va 512 CQE, ya'ni CQ yana 2 barobar. `IORING_SETUP_SQPOLL` yo'q, demak har batch uchun `io_uring_enter` kerak. Bu libuv'ning `epoll_ctl` chaqiruvlarini batch qilishi: bir nechta `EPOLL_CTL_ADD/MOD` SQE bo'lib, bitta enter bilan topshiriladi. Fayl operatsiyalari esa threadpool'da qoldi. Ya'ni ilovangiz io_uring'ni bilmasdan ham ishlatayotgan bo'lishi mumkin va `strace`'da `epoll_ctl` o'rniga `io_uring_enter` ko'rasiz.

### Model: SQ, CQ va tartibsiz tugash

Endi shu halqani modelda ko'ramiz. Qurilma kechikishi har SQE'da berilgan (100, 20 va 60 mikrosekund); `enter` mantiqiy soatni oldinga suradi va CQE'larni tugash tartibida yozadi:

```os run
// io_uring modeli: SQ va CQ halqalari, erkin o'sadigan head/tail, user_data va tartibsiz tugash.
type Sqe = { op: string; user_data: number; us: number };           // us: qurilma kechikishi (mikrosekund)
class Uring {
  sq: (Sqe | undefined)[]; cq: { user_data: number; res: number }[];
  sqHead = 0; sqTail = 0; cqHead = 0; cqTail = 0; now = 0; enters = 0;
  inflight: { done: number; sqe: Sqe }[] = [];
  constructor(public entries: number) { this.sq = new Array(entries); this.cq = new Array(entries * 2); }  // CQ = 2 * SQ
  getSqe(s: Sqe): boolean {                                         // user space: SQE yozish, keyin tail'ni suradi
    if (this.sqTail - this.sqHead === this.entries) return false;
    this.sq[this.sqTail & (this.entries - 1)] = s; this.sqTail++; return true;
  }
  enter(toSubmit: number, minComplete: number): number {            // yagona syscall
    this.enters++;
    let n = 0;
    while (n < toSubmit && this.sqHead !== this.sqTail) {
      const sqe = this.sq[this.sqHead & (this.entries - 1)]!; this.sqHead++; n++;
      this.inflight.push({ done: this.now + sqe.us, sqe });
    }
    this.inflight.sort((a, b) => a.done - b.done);
    while (this.cqTail - this.cqHead < minComplete && this.inflight.length) {
      const f = this.inflight.shift()!; this.now = f.done;
      this.cq[this.cqTail & (this.entries * 2 - 1)] = { user_data: f.sqe.user_data, res: 4096 }; this.cqTail++;
    }
    return n;
  }
  reap() { return this.cqHead === this.cqTail ? undefined : this.cq[this.cqHead++ & (this.entries * 2 - 1)]; }
}
const r = new Uring(4);
console.log("SQE yozish:", [[1, 100], [2, 20], [3, 60]].map(([id, us]) => r.getSqe({ op: "read", user_data: id, us })).join(" "));
console.log(`enter'dan oldin: sqHead=${r.sqHead} sqTail=${r.sqTail}, cqTail=${r.cqTail}`);
console.log("enter(3, 3) =", r.enter(3, 3), "| syscall soni:", r.enters, "| soat:", r.now, "us");
const order: number[] = [];
for (let c = r.reap(); c; c = r.reap()) order.push(c.user_data);
console.log("CQE tartibi (user_data):", order.join(", "), "| sqHead/sqTail:", r.sqHead + "/" + r.sqTail, "| cqHead/cqTail:", r.cqHead + "/" + r.cqTail);
console.log("halqa to'lganda getSqe:", [5, 6, 7, 8, 9].map((id) => r.getSqe({ op: "read", user_data: id, us: 10 })).join(" "));
```

```text
SQE yozish: true true true
enter'dan oldin: sqHead=0 sqTail=3, cqTail=0
enter(3, 3) = 3 | syscall soni: 1 | soat: 100 us
CQE tartibi (user_data): 2, 3, 1 | sqHead/sqTail: 3/3 | cqHead/cqTail: 3/3
halqa to'lganda getSqe: true true true true false
```

SQE'lar `user_data` 1, 2, 3 tartibida topshirildi (kechikish 100, 20, 60), CQE'lar esa 2, 3, 1 tartibida keldi, ya'ni tugash tartibida. Bitta `enter` uchala operatsiyani topshirdi va soat 100 mikrosekundda to'xtadi (eng sekini tugaguncha), ketma-ket bajarilsa 180 bo'lardi. Halqa 4 ta SQE sig'diradi: beshinchi `getSqe` `false` qaytardi, ya'ni ilova to'lgan halqada yozmasligi, avval `enter` bilan bo'shatishi kerak.

Ikkinchi model - chuqurlik va syscall soni. Qurilma bir vaqtda 32 ta so'rovni bajaradi (model), har so'rov 100 mikrosekund, har `io_uring_enter` 2 mikrosekund:

```os run
// Syscall va navbat chuqurligi: 100 000 ta 4 KB o'qish. Qurilma bir vaqtda 32 ta so'rovga xizmat qiladi (model),
// har so'rov 100 us, har io_uring_enter 2 us. Chuqurlik = bir batch'dagi SQE soni.
const N = 100000, L = 100, P = 32, SYS = 2;
const rows = [1, 4, 16, 32, 64].map((depth) => {
  const batchUs = L * Math.ceil(depth / P) + SYS;       // bir batch: qurilma to'lqinlari + bitta enter
  const iops = Math.round((depth / batchUs) * 1e6);
  return { depth, enter_soni: Math.ceil(N / depth), batch_us: batchUs, IOPS: iops, kechikish_us: batchUs, kutayotgan: +(iops * batchUs / 1e6).toFixed(1) };
});
os.table(rows);
```

```text
 depth | enter_soni | batch_us | IOPS   | kechikish_us | kutayotgan
-------+------------+----------+--------+--------------+------------
 1     | 100000     | 102      | 9804   | 102          | 1
 4     | 25000      | 102      | 39216  | 102          | 4
 16    | 6250       | 102      | 156863 | 102          | 16
 32    | 3125       | 102      | 313725 | 102          | 32
 64    | 1563       | 202      | 316832 | 202          | 64
```

Chuqurlik 1 dan 32 gacha IOPS chiziqli o'sadi (9804 dan 313725 gacha), `enter` soni esa 100 000 dan 3125 gacha tushadi. Chuqurlik 64 da qurilma 32 tadan ikki to'lqinda ishlaydi: IOPS deyarli o'smaydi (316832), kechikish esa ikki baravar (202 mikrosekund). Oxirgi ustun IOPS va kechikish ko'paytmasi, ya'ni havodagi so'rovlar soni chuqurlikka teng. Bu real fio natijasiga ham o'xshaydi: chuqurlikni qurilma parallelligidan oshirish faqat kechikishni oshiradi. Model soddalashtirilgan (bir xil kechikish, ideal parallellik), real raqamlar yuqoridagi fio jadvalida.

### Mashq: erkin o'sadigan halqa

Starter `Ring` sinfini beradi, `size`, `push` va `pop` ni siz yozasiz. `head` va `tail` 32 bitli, mask'lanmaydi, slot `index & mask` bilan topiladi:

```os run
class Ring<T> {
  head: number;
  tail: number;
  private slots: (T | undefined)[];
  constructor(public entries: number, start = 0) {
    this.head = this.tail = start >>> 0;
    this.slots = new Array(entries);
  }
  get mask() { return this.entries - 1; }
  size(): number {
    // TODO: band joylar soni (32 bitli o'ralish bilan)
    return 0;
  }
  push(v: T): boolean {
    // TODO: to'la bo'lsa false; aks holda slotga yozib tail'ni oshiring
    return false;
  }
  pop(): T | undefined {
    // TODO: bo'sh bo'lsa undefined; aks holda head'ni oshiring
    return undefined;
  }
}

const r = new Ring<number>(4);
console.log([1, 2, 3, 4, 5].map((x) => r.push(x)), r.size(), r.pop());
```

```os test
check("to'ldirilganda beshinchi push false, size 4", () => {
  const r = new Ring<number>(4); const res = [1, 2, 3, 4, 5].map((x) => r.push(x));
  return res.join() === "true,true,true,true,false" && r.size() === 4;
});
check("pop FIFO tartibida, bo'shda undefined", () => {
  const r = new Ring<string>(8); ["a", "b", "c"].forEach((x) => r.push(x));
  return r.pop() === "a" && r.pop() === "b" && r.pop() === "c" && r.pop() === undefined && r.size() === 0;
});
check("indekslar 2^32 dan o'raladi: size to'g'ri, tartib saqlanadi", () => {
  const r = new Ring<number>(4, 4294967294);
  const ok = [10, 20, 30, 40].every((x) => r.push(x));
  const sizeFull = r.size();
  const out = [r.pop(), r.pop(), r.pop(), r.pop()];
  return ok && sizeFull === 4 && out.join() === "10,20,30,40" && r.head === 2 && r.tail === 2;
});
check("slotlar qayta ishlatiladi: 3 yozib 3 o'qilgach yana 8 ta sig'adi", () => {
  const r = new Ring<number>(8); [1, 2, 3].forEach((x) => r.push(x)); r.pop(); r.pop(); r.pop();
  const ok = [1, 2, 3, 4, 5, 6, 7, 8].every((x) => r.push(x));
  return ok && r.size() === 8 && r.push(9) === false;
});
check("boshqa hajm: 16 elementli halqa 16 tadan keyin to'ladi", () => {
  const r = new Ring<number>(16); let n = 0;
  while (r.push(n)) n++;
  return n === 16 && r.size() === 16 && r.pop() === 0;
});
check("head va tail mask'lanmaydi (erkin o'sadi)", () => {
  const r = new Ring<number>(4); for (let i = 0; i < 6; i++) { r.push(i); r.pop(); }
  return r.head === 6 && r.tail === 6;
});
```

Yechim g'oyasi: `size` - `(tail - head) >>> 0`. `push` to'lganlikni shu ayirma bilan tekshiradi, slotga `tail & mask` bilan yozadi va `tail` ni `>>> 0` bilan oshiradi. `pop` bo'shlikni tekshirib, `head & mask` dan o'qiydi.

## Qachon qo'llamaslik kerak

io_uring har yuklama uchun tezlashtirish emas. Keshdagi fayldan o'qishda yuqoridagi o'lchovda 64 barobar kam syscall hech qanday yutuq bermadi. `O_DIRECT` yuklamasida libaio bilan farq kichik edi: asosiy yutuq chuqurlikdan. Ko'pgina servislarda ilova kodi (Node.js, Go, Java) io_uring'ni bevosita ishlatmaydi: runtime ichki mexanizmini tanlaydi va libuv hozir uni faqat `epoll_ctl` batch uchun ishlatadi.

Qo'shimcha narx: murakkablik (SQ/CQ to'lishi, `user_data` boshqaruvi, `NEED_WAKEUP`), xavfsizlik (kernel hujum yuzasi; `kernel.io_uring_disabled` va seccomp), versiyalar farqi (opcode'lar va feature'lar kernel bilan o'sadi, eski kernel'lar yoki cheklangan konteynerlar `io_uring_setup` da xato beradi) va SQPOLL rejimida bo'sh turganda ham CPU sarfi. Shuning uchun amaliy tavsiya: yangi kod uchun `io_uring_setup` xatosida epoll/threadpool'ga qaytadigan yo'lni saqlang va kernel/konteyner siyosatini tekshiring.

Noto'g'ri tasavvur: "io_uring disk'ni tezlashtiradi". U qurilma tezligini o'zgartirmaydi, faqat ilovaga ko'p so'rovni parallel va kam overhead bilan berish imkonini beradi.

## Production'da

Mavjudlik: `cat /proc/sys/kernel/io_uring_disabled` (0, 1 yoki 2) va konteynerda seccomp profili. Ishlatilishini ko'rish: `ls -l /proc/PID/fd | grep io_uring` va `cat /proc/PID/fdinfo/<fd>` (`SqHead`/`SqTail`, `CqOverflowList`, `SqThread`). `ps -L -p PID -o tid,comm` da `iou-sqp-PID` va `iou-wrk-PID` thread'lari io_uring ishlayotganining belgisi: `iou-wrk` ko'p bo'lsa ko'p operatsiya inline bajarilmayapti va worker'larga tushmoqda.

O'lchash: `strace -c -f -p PID` bilan `io_uring_enter` va boshqa syscall'lar soni, `fio --ioengine=io_uring --iodepth=N` bilan o'z qurilmangizda chuqurlikni sinash (yuqoridagi kabi IOPS o'sishi to'xtagan joydan keyin faqat kechikish oshadi), `iostat -x` da `aqu-sz` (81-dars). Overflow: `CqOverflowList` bo'sh bo'lmasa ilova CQE'larni sekin o'qiyapti. Cheklash: `kernel.io_uring_disabled=1` va `io_uring_group` bilan faqat ishonchli servislarga ruxsat bering.

## Xulosa

- io_uring - umumiy xotiradagi ikki halqa (SQ va CQ): ilova SQE yozib `tail` ni suradi, `io_uring_enter` bilan topshiradi, CQE'larni syscall'siz o'qiydi.
- `user_data` SQE'dan CQE'ga o'zgarishsiz o'tadi, chunki CQE tugash tartibida keladi; xato `res` ichida manfiy errno sifatida qaytadi va batch'ning qolganini to'xtatmaydi.
- Indekslar 32 bitli erkin o'sadi, slot `index & mask`, band joy `tail - head`: shunday to'la va bo'sh halqa ajratiladi.
- O'lchovda syscall 64 barobar kamaydi (16384 dan 256 ga), lekin keshdagi o'qishda tezlik o'zgarmadi; haqiqiy yutuq so'rovlar chuqurligidan keladi (fio: 27 mingdan 250 mingdan ko'pgacha IOPS), shuning uchun libaio bilan `O_DIRECT` da farq kichik.
- SQPOLL syscall'siz topshirishni beradi, lekin ilova `NEED_WAKEUP` ni tekshirishi shart; `kernel.io_uring_disabled` kernel hujum yuzasini boshqaradi.
- libuv io_uring'ni epoll_ctl batch uchun ishlatadi, fayl I/O esa threadpool'da qoladi.
