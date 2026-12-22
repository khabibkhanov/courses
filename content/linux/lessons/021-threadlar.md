---
n: 21
slug: threadlar
title: "Thread'lar: clone, NPTL va Node.js libuv threadpool"
summary: "Linux'da thread alohida tur emas: u address space, fd jadvali va signal handler'larni ulashadigan task. Dars clone flag'larini, PID, TID va TGID farqini, NPTL modelini va Node.js'dagi libuv threadpool'ni ko'rsatadi. Real mashinada strace bilan clone3 flag'lari, ps -L va /proc/PID/task orqali thread'lar, Node.js'da UV_THREADPOOL_SIZE ta'siri va to'rtta band worker ortida qolgan fs.readFile hamda dns.lookup o'lchanadi. Laboratoriyada race condition va deadlock interleaving'lari sanaladi, mashqda threadpool navbati modellanadi."
duration: 55
sources:
  - id: man-clone
    note: "CLONE_VM, CLONE_FILES, CLONE_SIGHAND, CLONE_THREAD flag'lari: nima ulashiladi; thread guruhi va uning TID/PID qoidalari"
  - id: man-pthreads
    note: "Thread'lar ulashadigan atributlar (PID, fd'lar, signal handler'lar, resurs limitlari) va har biriga xos narsalar; NPTL va 1:1 model"
  - id: libuv-threadpool
    note: "libuv threadpool: fayl tizimi va getaddrinfo ishlari shu yerda bajariladi, o'lchami UV_THREADPOOL_SIZE bilan beriladi (dars buni real o'lchovda tekshiradi)"
  - id: libuv-design
    note: "Event loop bitta thread'da ishlaydi, bloklovchi ishlar thread pool'ga beriladi"
quiz:
  - q: "Ko'p thread'li dasturda `getpid()` har thread'da bir xil, `gettid()` esa turlicha chiqdi. Nima uchun?"
    options:
      - "`getpid()` guruh raqamini (TGID), `gettid()` esa task'ning o'z raqamini beradi"
      - "Kernel har thread'ni alohida jarayon qilib, `getpid()` da uning PID'ini yashiradi"
      - "`gettid()` main thread'dan boshqa thread'larda tasodifiy vaqtinchalik raqam beradi"
      - "Bu xato: bitta jarayon ichida ikkala chaqiruv ham bir xil raqam berishi kerak"
    answer: 0
    explain: "Kernel'da har thread o'z `task_struct`iga ega va o'z TID'i bor. `getpid()` guruh boshlig'ining raqamini, ya'ni TGID'ni qaytaradi. Main thread uchun TID = TGID. Dars tajribasida `getpid=27300`, thread'ning `gettid=27301` chiqdi."
  - q: "Thread yaratish uchun glibc `clone3` ga qaysi flag'lar to'plamini beradi?"
    options:
      - "Faqat `SIGCHLD`: thread ham `fork` kabi flag'siz nusxa sifatida ochiladi"
      - "`CLONE_NEWPID|CLONE_NEWNS`: thread'ga yangi PID va mount namespace beriladi"
      - "`CLONE_VFORK|SIGCHLD`: ota thread tugaguncha to'xtab turadi"
      - "`CLONE_VM|CLONE_FILES|CLONE_SIGHAND|CLONE_THREAD` va boshqa ulashish flag'lari"
    answer: 3
    explain: "`strace` real chaqiruvni ko'rsatdi: `CLONE_VM|CLONE_FS|CLONE_FILES|CLONE_SIGHAND|CLONE_THREAD|...` va `exit_signal=0`. `fork` esa ulashishsiz nusxa oladi va tugaganda ota'ga `SIGCHLD` yuboradi. `CLONE_NEW*` namespace flag'lari (92-93-darslar) thread bilan aloqasiz."
  - q: "Node.js servisida `fs.readFile` odatda 1-2 ms, lekin to'rtta og'ir `crypto.pbkdf2` ishlayotgan paytda 770 ms kutdi. Sabab nima?"
    options:
      - "Disk `pbkdf2` paytida CPU bandligi sabab sekin javob bergan"
      - "`pbkdf2` event loop'da hisoblanib, `readFile` callback'ini to'sgan"
      - "`pbkdf2` lar libuv pool'ining 4 ta worker'ini ham band qilgan"
      - "Node.js async amallarni bittadan bajaradi, `readFile` navbat kutgan"
    answer: 2
    explain: "Default pool 4 thread. `pbkdf2` ham, `fs.readFile` ham shu pool'dan o'tadi, shuning uchun beshinchi ish worker bo'shashini kutadi. Event loop'ning o'zi band emas: `net.connect` shu paytda 2 ms oldi. Yechim: og'ir ishni alohida `worker_threads`'ga yoki `UV_THREADPOOL_SIZE`ni oshirish (CPU yadrolari chegarasida)."
  - q: "Ikki thread bitta `n` hisoblagichiga `load`, keyin `store(v+1)` qiladi. Modelda 6 ta interleaving'dan nechtasi `n = 1` beradi va nega bu yomon?"
    options:
      - "Hech biri: `load` va `store` atomik, demak natija doim `n = 2`"
      - "6 tasining hammasi: `+1` atomik emas, demak parallel yozuv doim yo'qoladi"
      - "2 tasi, lekin zararsiz: yo'qolgan qiymat keyingi `load` da tiklanadi"
      - "4 tasi: ikkala thread eski qiymatni o'qib, bittasining yozuvi yo'qoladi"
    answer: 3
    explain: "`load` va `store` orasida ikkinchi thread kirsa, ikkalasi bir xil `v` ni ko'radi va ikkita `+1` dan bittasi yo'qoladi. Modelda 2 jadval `n = 2`, 4 tasi `n = 1` berdi. `add` (atomik fetch_add) yoki mutex bilan hamma jadvalda `n = 2`."
  - q: "Ikki thread ikkita mutex'ni qarama-qarshi tartibda (A,B va B,A) oladi. Modelda nima chiqdi va uni qanday oldini olish mumkin?"
    options:
      - "Bitta interleaving'da deadlock; bir xil lock tartibi uni yo'qotadi"
      - "Deadlock chiqmadi: kernel mutex'larni manzil bo'yicha o'zi tartiblaydi"
      - "Hamma interleaving'da deadlock; lock tartibi bunga yordam bermaydi"
      - "Ikkinchi thread `EDEADLK` olib o'ladi; qayta urinish sikli uni yo'qotadi"
    answer: 0
    explain: "6 ta jadvaldan bittasida (`[0,1]`) thread 1 A'ni, thread 2 B'ni oladi va har biri ikkinchisini kutadi. Ikkalasi ham A, keyin B'ni olsa, hech qaysi jadval deadlock bermadi. Qoida: mutex'lar uchun global tartib belgilang."
  - q: "Bitta thread `SIGSEGV` bilan qulasa, ko'p thread'li jarayonga nima bo'ladi?"
    options:
      - "Faqat shu thread tugaydi, qolgan thread'lar ishlashda davom etadi"
      - "Butun jarayon tugaydi: signal disposition jarayon darajasida"
      - "Kernel qulagan thread o'rniga o'sha joydan yangisini yaratadi"
      - "Jarayon `T` holatiga o'tib, debugger ulanishini kutib turadi"
    answer: 1
    explain: "man pthreads: signal dispositions jarayon bo'yicha umumiy. Handler'siz o'ldiruvchi signal butun thread guruhini tugatadi. Shuning uchun thread'dagi xato (masalan, noto'g'ri pointer) butun servisni o'chiradi, jarayonlar orasidagi izolyatsiya esa bu yerda yo'q."
  - q: "`ps -L` natijasida `NLWP` ustuni 4 chiqdi. Bu nima?"
    options:
      - "Jarayonning tirik farzand jarayonlari soni"
      - "Jarayonning scheduler'dagi nice qiymati"
      - "Jarayondagi thread'lar (LWP) umumiy soni"
      - "Jarayon hozir ochib turgan fd'lar soni"
    answer: 2
    explain: "NLWP - number of lightweight processes, ya'ni thread'lar soni. Dars namunasida bitta main va uchta worker, jami 4. `/proc/PID/status` dagi `Threads:` qatori ham shu sonni beradi."
task:
  title: "Threadpool navbati"
  prompt: |
    `poolFinish(durations, size)` funksiyasini to'ldiring. U libuv threadpool'ni modellaydi: vazifalar FIFO tartibida keladi, pool'da `size` ta worker bor. Har vazifani hozir bo'sh bo'lgan, eng erta bo'shaydigan worker oladi va darhol boshlaydi.

    Funksiya har vazifaning TUGASH vaqtini qaytaradi (vazifalar kelish tartibida; hammasi 0 vaqtida keladi).

    1. Har worker uchun "qachon bo'shaydi" vaqtini saqlang (boshida 0).
    2. Vazifa uchun eng erta bo'shaydigan worker'ni toping.
    3. Tugash vaqti = o'sha worker'ning bo'shash vaqti + vazifa davomiyligi; worker'ni yangilang.

    Testlar bir nechta holatni tekshiradi: pool yetarli, to'lib ketgan, `size = 1` va tez vazifa sekinlar orqasida qolgan holat.
  lang: ts
  starter: |
    // libuv threadpool modeli: vazifalar FIFO tartibida keladi, bo'sh thread birinchi navbatdagini oladi.
    // poolFinish(durations, size) har vazifaning TUGASH vaqtini (vazifalar tartibida) qaytaradi.
    function poolFinish(durations: number[], size: number): number[] {
      // TODO 1: size ta worker; har birining "bo'sh bo'ladigan vaqti" (boshida 0)
      // TODO 2: har vazifa uchun eng erta bo'shaydigan worker'ni toping: vazifa shu paytda boshlanadi
      // TODO 3: tugash vaqti = boshlanish + davomiylik; worker'ning bo'shash vaqtini yangilang
      return durations.slice();
    }

    console.log(poolFinish([100, 100, 100, 100, 100], 4));
  solution: |
    // libuv threadpool modeli: vazifalar FIFO tartibida keladi, bo'sh thread birinchi navbatdagini oladi.
    // poolFinish(durations, size) har vazifaning TUGASH vaqtini (vazifalar tartibida) qaytaradi.
    function poolFinish(durations: number[], size: number): number[] {
      const free: number[] = new Array(Math.max(1, size)).fill(0);
      return durations.map((d) => {
        let w = 0;
        for (let i = 1; i < free.length; i++) if (free[i] < free[w]) w = i;
        const end = free[w] + d;
        free[w] = end;
        return end;
      });
    }

    console.log(poolFinish([100, 100, 100, 100, 100], 4));
  solutionNotes: |
    - Worker holati bitta massiv: `free[i]` - i-worker qachon bo'shaydi. Vazifa hozir bo'lgan eng kichik `free[i]` da boshlanadi.
    - Starter hamma vazifani parallel tugatadi deb hisoblaydi (davomiyliklarni qaytaradi), shuning uchun beshinchi vazifa kutishini ko'rsatmaydi va testlardan yiqiladi.
    - Bu libuv'ning aniq algoritmi emas, faqat FIFO navbat modeli. Real o'lchovda vaqtlar CPU yadrolari soniga ham bog'liq.
    - `size = 1` da hamma ketma-ket, tez vazifa uzoq vazifa orqasida kutadi: mashqdagi `1000, 1000, 1000, 1000, 1` holati aynan `readFile` ning 770 ms kutishi.
  checklist:
    - "Worker'lar bo'shash vaqti massivda saqlanadi"
    - "Vazifa eng erta bo'shaydigan worker'ga beriladi"
    - "Tugash vaqti = bo'shash vaqti + davomiylik"
    - "Natija vazifalar kelish tartibida qaytariladi"
---

## Muammo

Node.js API servisi oddiy yuk ostida yaxshi ishlaydi. Keyin ertalab parol hash'lash (`crypto.pbkdf2`) bilan ro'yxatdan o'tish to'lqini keladi va bog'liq bo'lmagan so'rovlar ham sekinlashadi: faylni o'qiydigan sahifa soniyaga yaqin kutadi, tashqi servisga `dns.lookup` orqali ulanish ham. CPU 100% emas, event loop'ning o'zi band emas, tarmoq tez. Nima uchun faqat ma'lum amallar sekinlashadi?

Javob thread'larda yashiringan. JavaScript kodi bitta thread'da ishlaydi, lekin Node.js ichida kamida bitta yashirin pool bor: libuv threadpool. Fayl tizimi, `dns.lookup` va og'ir kriptografiya amallari shu pool'ga tushadi, pool esa default'da juda kichik. Uni tushunish uchun avval thread Linux'da aslida nima ekanini ko'rish kerak. Bu darsda `clone` flag'larini, PID bilan TID farqini, thread'lar nimani ulashishini real mashinada o'lchaymiz, libuv threadpool'ni to'ldirib ko'ramiz va modelda ikki klassik xavfni (race condition va deadlock) sanab chiqamiz.

## Asosiy g'oya

### Thread - bu ulashadigan task

17-darsda jarayon `task_struct` bilan ifodalanishini ko'rdik. 18-darsda `fork` shu strukturaning nusxasini yaratdi: yangi address space, fd jadvalining nusxasi. Thread yaratish ham xuddi shu mexanizm, faqat `clone` chaqiruviga qaysi resurslarni nusxalamasdan **ulashish** kerakligi flag'lar bilan aytiladi. Linux'da "jarayon" va "thread" uchun alohida ma'lumot turi yo'q: ikkalasi ham `task_struct`, farqi ulashishda.

`man 2 clone` asosiy flag'larni sanaydi:

- `CLONE_VM` - address space umumiy: bitta thread yozgan qiymatni boshqasi ko'radi.
- `CLONE_FILES` - fd jadvali umumiy: bir thread ochgan fd'ni ikkinchisi ishlata oladi.
- `CLONE_FS` - ishchi katalog va root umumiy.
- `CLONE_SIGHAND` - signal handler'lar umumiy (u `CLONE_VM` ni talab qiladi).
- `CLONE_THREAD` - yangi task shu **thread guruhiga** kiradi: u ota-bola emas, tenglar guruhining a'zosi (u `CLONE_SIGHAND` ni talab qiladi).

`fork` bularning birortasini ishlatmaydi va tugaganda ota'ga `SIGCHLD` yuboradi. Thread esa `exit_signal=0` bilan yaratiladi: u tugaganda hech kimga SIGCHLD kelmaydi, chunki u bola emas. Real chaqiruvni pastda `strace` bilan ko'ramiz.

### PID, TID va TGID

Raqamlar bu yerda eng ko'p adashtiradi. Har task kernel'da o'z raqamiga ega: bu **TID** (thread ID). Thread guruhining birinchi task'i (main thread) uchun TID guruh raqamiga teng bo'ladi, bu raqam **TGID** (thread group ID). Foydalanuvchi ko'radigan "PID" aslida TGID: `getpid()` hamma thread'da bir xil guruh raqamini qaytaradi, `gettid()` esa har thread'ning o'zinikini. `/proc/<PID>/task/` katalogida har thread'ning papkasi bor, `ps -L` va `top -H` ham thread'larni alohida qatorda ko'rsatadi. `/proc/<PID>/task/<TID>/status` ichida `Tgid:` guruh raqamini, `Pid:` esa shu thread'ning TID'ini beradi (nom chalkash, lekin shunday).

Bunga 17-darsdagi `task_struct` maydonlari mos: `pid` har task'ning o'z raqami, `tgid` guruh raqami, `mm` (address space), `files` (fd jadvali), `signal` va `sighand` (signal holati va handler'lar) thread'lar orasida bitta obyektga ishora qiladi.

### Nimani ulashadi, nimasi alohida

`man 7 pthreads` ro'yxat beradi. Jarayon bo'yicha umumiy: PID, parent PID, process group va session, controlling terminal, user va group ID'lar, ochiq fd'lar, signal handler'lar (disposition), ishchi katalog, resurs limitlari (26-dars). Har thread'da alohida: TID, signal mask, `errno`, o'z stack'i, scheduling siyosati va ustuvorligi.

Natija: thread yaratish `fork` dan arzon (address space nusxalanmaydi, `mm` ulashiladi), thread'lar orasida ma'lumot almashish oddiy xotira o'qish-yozish. Narxi: izolyatsiya yo'q. Bitta thread'ning noto'g'ri pointer'i butun jarayonni `SIGSEGV` bilan o'ldiradi, chunki handler'siz o'ldiruvchi signal butun guruhga ta'sir qiladi. Ikki thread bir xotira joyiga bir vaqtda yozsa, natija interleaving'ga bog'liq (race condition).

### NPTL: 1:1 model

Linux'dagi POSIX thread kutubxonasi NPTL (Native POSIX Threads Library) deb ataladi. U **1:1** model: har `pthread_create` kernel'da bitta task yaratadi, scheduler ularni oddiy task kabi yadrolarga taqsimlaydi. `man pthreads` NPTL'ni LinuxThreads'dan farqlaydi: NPTL'da thread guruhi bir PID'ni ulashadi va alohida "manager thread" yo'q. Muhim natija: thread'lar kernel scheduler uchun jarayon bilan teng huquqli (27-30-darslar) va ko'p yadroda haqiqiy parallel ishlay oladi.

## Chuqurroq: libuv threadpool, stack va signal'lar

### Node.js va libuv threadpool

Node.js JavaScript'ni bitta thread'da (event loop) bajaradi (libuv dizayni: loop bitta thread'da yashaydi). Tarmoq I/O'si (`net`, `http`) loop ichida epoll orqali ishlaydi va thread talab qilmaydi. Lekin kernel'ning bloklovchi chaqiruvlari (oddiy fayl o'qish, `getaddrinfo`) event loop'ni to'xtatib qo'ygan bo'lardi. Shuning uchun libuv ularni **threadpool** ga beradi: bu doimiy worker thread'lar to'plami va umumiy navbat. Pool'ga fayl tizimi amallari (`fs.*`), `dns.lookup` (ichkarida `getaddrinfo`) va `crypto.pbkdf2` kabi og'ir async amallar tushadi; bu darsda aynan shu uchtasi o'lchanadi (Node.js hujjati ro'yxatni uzunroq beradi, masalan `scrypt` va `zlib` ham).

Pool o'lchami default'da **4** (buni pastda real o'lchovda tasdiqlaymiz) va `UV_THREADPOOL_SIZE` muhit o'zgaruvchisi bilan o'zgaradi. Hamma ish bitta umumiy navbatdan olinadi. Demak beshinchi ish to'rt worker'dan biri bo'shashini kutadi, ish turi har xil bo'lsa ham: parol hash'lash va 2 baytlik fayl o'qish bir navbatda turadi. Bu "head-of-line blocking": tez ish sekin ishlar orqasida qoladi.

Bu `dns.lookup` ni ham zaharlaydi: u tarmoq amali kabi ko'rinadi, lekin aslida pool'dagi `getaddrinfo`. IP bilan to'g'ridan-to'g'ri `net.connect` esa pool'ga umuman tushmaydi.

### Thread stack va resurs limitlari

Thread stack'ini kernel emas, user-space kutubxona (glibc) `mmap` bilan ajratadi va `clone3` ga stack manzilini beradi. Pastda `strace` bu `mmap` ni ko'rsatadi: 8392704 bayt, ya'ni 8 MiB (8388608) va bitta sahifalik himoya hududi. `man pthread_create` ga ko'ra thread stack'ining default hajmi, RLIMIT_STACK `unlimited` bo'lmasa, shu limitdan olinadi (bu mashinada `ulimit -s` 8192 KiB, 26-dars). Bu virtual xotira, haqiqiy sahifalar faqat ishlatilganda band bo'ladi (37-dars), lekin ming thread ming stack hududi demak. Bundan tashqari jarayon yaratish va thread yaratish bir xil limitlarga bog'liq: `kernel.threads-max`, `kernel.pid_max` (har thread bitta raqam oladi, 17-dars) va cgroup `pids.max` thread'larni ham sanaydi.

### Signal'lar va exit_group

Signal disposition jarayon bo'yicha umumiy, signal mask esa thread'ga xos. Jarayonga yuborilgan signal (`kill(pid, ...)`) uni bloklamagan ixtiyoriy thread'ga yetkaziladi. Muayyan thread'ga yuborish uchun `tgkill` yoki `pthread_kill` kerak. Jarayon tugashi ham guruh amali: `exit_group` hamma thread'ni tugatadi (`strace` dastur oxirida `exit_group(0)` ni ko'rsatadi), shuning uchun main thread'dan `return` butun jarayonni tugatadi, qolgan thread'larni kutmaydi.

## Misol: thread'larni real va modelda ko'rish

### Real: clone3 flag'lari

Eng kichik C dasturi: main thread bitta thread yaratadi, ikkalasi `getpid` va `gettid` ni chiqaradi, thread global o'zgaruvchiga yozadi. (`gcc -pthread` bilan kompilyatsiya qilingan, manba `/tmp/l21/l21-th.c`.)

```c
static int shared = 0;
static void *work(void *a) {
    printf("thread: getpid=%d gettid=%ld\n", getpid(), (long)syscall(SYS_gettid));
    shared = 42;
    return NULL;
}
int main(void) {
    printf("main:   getpid=%d gettid=%ld\n", getpid(), (long)syscall(SYS_gettid));
    pthread_t t;
    pthread_create(&t, NULL, work, NULL);
    pthread_join(t, NULL);
    printf("main sees shared=%d\n", shared);
    return 0;
}
```

```bash
cd /tmp/l21 && ./l21-th
strace -f -e trace=clone3 ./l21-th 2>&1 | grep -o 'flags=[A-Z_|]*\|exit_signal=[0-9]*'
```

```text
main:   getpid=27300 gettid=27300
thread: getpid=27300 gettid=27301
main sees shared=42
flags=CLONE_VM|CLONE_FS|CLONE_FILES|CLONE_SIGHAND|CLONE_THREAD|CLONE_SYSVSEM|CLONE_SETTLS|CLONE_PARENT_SETTID|CLONE_CHILD_CLEARTID
exit_signal=0
```

Uch narsa ko'rinadi. `getpid` ikkala thread'da bir xil (27300, TGID), `gettid` esa farqli: main uchun 27300, thread uchun 27301. Thread yozgan `shared = 42` ni main ko'rdi: `CLONE_VM` tufayli address space umumiy. Va `clone3` ga `CLONE_VM|CLONE_FS|CLONE_FILES|CLONE_SIGHAND|CLONE_THREAD` berildi, `exit_signal=0`: bola emas, guruh a'zosi. (Bu flag'larga qo'shimcha: `CLONE_SETTLS` thread-local storage uchun, `CLONE_SYSVSEM` System V semafor tuzatishlarini ulashish, `CLONE_PARENT_SETTID` va `CLONE_CHILD_CLEARTID` esa TID'ni yozish va `pthread_join` ni uyg'otish uchun ishlatiladi.) Bu glibc'ning `pthread_create` ichidagi real chaqiruv. 18-darsdagi `fork` esa `clone(... SIGCHLD)` ko'rinishida ulashishsiz edi.

Thread'ning stack'i ham shu paytda ajratildi:

```bash
cd /tmp/l21 && strace -f -e trace=mmap ./l21-th 2>&1 | grep MAP_STACK
```

```text
mmap(NULL, 8392704, PROT_NONE, MAP_PRIVATE|MAP_ANONYMOUS|MAP_STACK, -1, 0) = 0x7f55915ff000
```

`8392704 = 8388608 + 4096`: 8 MiB stack va bitta himoya sahifasi. Dastlab `PROT_NONE`, keyin glibc stack qismini `mprotect` bilan o'qish-yozishga ochadi (bu `strace` chiqishida alohida qatorda ko'rinadi).

### Real: ps -L va /proc/PID/task

Ikkinchi dastur (`l21-sl`) uchta thread yaratadi, ularga `l21-worker` nomini beradi va hammasi `sleep` da turadi. Asosiy thread nomi dastur nomi.

```bash
cd /tmp/l21 && ./l21-sl & sleep 1; P=$(pgrep -n -x l21-sl)
ps -L -o pid,tid,nlwp,stat,comm,wchan:20 -p $P
ls /proc/$P/task
grep -E "^(Name|Tgid|Pid|Threads)" /proc/$P/task/$(ls /proc/$P/task | tail -1)/status
pstree -p -t $P
kill $P
```

```text
  PID   TID NLWP STAT COMMAND         WCHAN
26680 26680    4 Sl   l21-sl          hrtimer_nanosleep
26680 26681    4 Sl   l21-worker      hrtimer_nanosleep
26680 26682    4 Sl   l21-worker      hrtimer_nanosleep
26680 26683    4 Sl   l21-worker      hrtimer_nanosleep
26680
26681
26682
26683
Name:	l21-worker
Tgid:	26680
Pid:	26683
Threads:	4
l21-sl(26680)-+-{l21-worker}(26681)
              |-{l21-worker}(26682)
              `-{l21-worker}(26683)
```

Hamma qator `PID` 26680 (TGID), `TID` esa har xil. `NLWP` (number of lightweight processes) = 4. STAT dagi `l` harfi "multi-threaded" belgisi. `/proc/26680/task/` da to'rt papka bor. Oxirgi thread'ning `status` faylida `Tgid` guruh raqami, `Pid` esa shu thread'ning TID'i, `Threads: 4` guruh hajmi. `pstree -p -t` thread'larni jingalak qavs bilan chiqaradi: ular farzand emas, shu guruhning a'zolari.

### Real: Node.js threadpool

Endi Node.js. Skript `/proc/self/task` ni sanaydi, bitta `pbkdf2` ni ishlatadi va thread'larni nomi bilan chiqaradi.

```bash
cd /tmp/l21 && cat l21-idle.js && node l21-idle.js
```

```text
const fs = require("fs");
const n = () => fs.readdirSync("/proc/self/task").length;
console.log("boshida threadlar:", n());
const crypto = require("crypto");
crypto.pbkdf2("a", "b", 1, 8, "sha256", () => {
  console.log("pbkdf2'dan keyin:", n());
  const names = fs.readdirSync("/proc/self/task").map(t => fs.readFileSync(`/proc/self/task/${t}/comm`, "utf8").trim());
  console.log(names.join(" "));
});
boshida threadlar: 7
pbkdf2'dan keyin: 11
node DelayedTaskSche node node node node node libuv-worker libuv-worker libuv-worker libuv-worker
```

Node.js jarayoni "bitta thread" emas: boshidayoq 7 ta thread bor (Node.js ning o'z yordamchi thread'lari, nomlari yuqorida). Birinchi pool vazifasidan keyin 4 ta `libuv-worker` paydo bo'ldi: pool birinchi ish kelganda to'ldirildi, default o'lcham 4. (`libuv-worker` nomi shu Node.js 22 versiyasida; boshqa versiyada boshqacha bo'lishi mumkin.)

Endi o'lcham ta'sirini o'lchaymiz. Sakkizta bir xil `pbkdf2` (har biri bir worker'da ~120 ms CPU) ishga tushiriladi va tugash vaqti chiqariladi. Skript `l21-pool.js` (pastda) har tugaganda `#i tugadi: <ms> ms` chiqaradi. Mashinada 4 CPU bor va boshqa jarayonlar ham ishlayapti, shuning uchun vaqtlar har safar biroz o'zgaradi; shakl barqaror.

```js
const crypto = require("crypto");
const t0 = Date.now();
for (let i = 0; i < 8; i++) {
  crypto.pbkdf2("parol", "tuz", 300000, 32, "sha512", () => {
    console.log(`#${i} tugadi: ${Date.now() - t0} ms`);
  });
}
```

```bash
cd /tmp/l21
for s in 1 4 8; do echo "UV_THREADPOOL_SIZE=$s"; UV_THREADPOOL_SIZE=$s node l21-pool.js; done
echo "default"; node l21-pool.js
```

```text
UV_THREADPOOL_SIZE=1
#0 tugadi: 122 ms
#1 tugadi: 252 ms
#2 tugadi: 369 ms
#3 tugadi: 498 ms
#4 tugadi: 612 ms
#5 tugadi: 747 ms
#6 tugadi: 863 ms
#7 tugadi: 993 ms
UV_THREADPOOL_SIZE=4
#1 tugadi: 117 ms
#2 tugadi: 123 ms
#3 tugadi: 148 ms
#0 tugadi: 149 ms
#4 tugadi: 232 ms
#5 tugadi: 238 ms
#7 tugadi: 265 ms
#6 tugadi: 269 ms
UV_THREADPOOL_SIZE=8
#2 tugadi: 118 ms
#7 tugadi: 204 ms
#3 tugadi: 222 ms
#5 tugadi: 224 ms
#1 tugadi: 237 ms
#4 tugadi: 238 ms
#0 tugadi: 246 ms
#6 tugadi: 255 ms
default
#2 tugadi: 119 ms
#0 tugadi: 119 ms
#3 tugadi: 119 ms
#1 tugadi: 120 ms
#4 tugadi: 231 ms
#7 tugadi: 236 ms
#6 tugadi: 236 ms
#5 tugadi: 247 ms
```

O'lcham 1 da ish ketma-ket: ~125 ms qadam bilan sakkiz marta. O'lcham 4 va default bir xil: to'rttasi ~120 ms da, qolgan to'rttasi ~235 ms da, ya'ni ikki to'lqin. Bu default 4 ekanining isboti. O'lcham 8 da hammasi bir to'lqinda boshlandi, lekin tugash ~250 ms: mashinada bor-yo'g'i 4 CPU, CPU-bound ishlarni to'rttadan ortiq worker tezlashtira olmaydi. Thread soni yadro soni emas, **ish turi** bilan tanlanadi: hash'lash kabi CPU ishi uchun pool'ni yadro sonidan oshirishdan foyda yo'q, bloklanuvchi (disk, DNS) ishlar uchun foyda bor.

### Real: to'lgan pool boshqa ishlarni to'xtatadi

Endi muammoning o'zi: to'rtta og'ir `pbkdf2` (har biri bir soniyaga yaqin) ishga tushadi, 50 ms keyin kichik fayl o'qiladi. Birinchi xatda hech qanday band ish yo'q (`busy=0`), ikkinchisida pool to'la (`busy=4`).

```js
const crypto = require("crypto");
const fs = require("fs");
const busy = Number(process.argv[2]);
for (let i = 0; i < busy; i++) crypto.pbkdf2("parol", "tuz", 2000000, 32, "sha512", () => {});
setTimeout(() => {
  const t1 = Date.now();
  fs.readFile("/etc/hostname", () => console.log(`busy=${busy}: readFile ${Date.now() - t1} ms kutdi`));
}, 50);
```

```bash
cd /tmp/l21 && for b in 0 4; do node l21-starve.js $b; done
```

```text
busy=0: readFile 0 ms kutdi
busy=4: readFile 770 ms kutdi
```

Bir xil `readFile` 0 ms o'rniga 770 ms kutdi. Disk tez, CPU'da joy bor, event loop ham band emas; faqat pool'dagi to'rt worker band. `dns.lookup` ham xuddi shunday, tarmoqqa to'g'ridan-to'g'ri ulanish esa to'lgan pool'dan zarar ko'rmaydi:

```js
const crypto = require("crypto");
const dns = require("dns");
const net = require("net");
const srv = net.createServer((s) => s.end()).listen(0, "127.0.0.1", () => {
  for (let i = 0; i < 4; i++) crypto.pbkdf2("parol", "tuz", 2000000, 32, "sha512", () => {});
  setTimeout(() => {
    const a = Date.now();
    dns.lookup("localhost", () => console.log(`dns.lookup: ${Date.now() - a} ms`));
    const b = Date.now();
    const c = net.connect(srv.address().port, "127.0.0.1", () => {
      console.log(`net.connect (IP, lookup yo'q): ${Date.now() - b} ms`);
      c.destroy();
    });
  }, 50);
});
setTimeout(() => process.exit(0), 3000).unref();
```

```bash
cd /tmp/l21 && node l21-dns.js
```

```text
net.connect (IP, lookup yo'q): 2 ms
dns.lookup: 812 ms
```

`net.connect` IP manziliga 2 ms'da ulandi (pool'ga kirmadi), `dns.lookup("localhost")` esa 812 ms navbatda turdi. Bu Muammo qismidagi sirning yechimi: sekinlashgan amallar bir pool'ni bo'lishadi.

### Model: race condition

Kernel modeli (`os.Kernel`) jarayonlar bilan ishlaydi, shuning uchun thread'lar uchun alohida model bor: `os.threads.explore` bir nechta thread'ning hamma mumkin bo'lgan almashinuvlarini (interleaving) sanaydi. Har `yield` bitta atomar qadam. Ikki thread bitta hisoblagichni oshiradi: `load`, keyin `store(v + 1)`:

```os run
// Ikki thread bitta `n` hisoblagichni oshiradi: load, keyin store(v + 1).
const inc = function* (t: any) {
  const v = yield t.load("n");
  yield t.store("n", v + 1);
};
const r = os.threads.explore({ shared: { n: 0 }, threads: [inc, inc] }, { maxRuns: 100 });
console.log("interleaving soni:", r.runs);
for (const o of r.outcomes) console.log("n =", o.final.n, " marta:", o.count, " birinchi jadval:", JSON.stringify(o.schedule));
const fix = function* (t: any) { yield t.add("n", 1); };
const r2 = os.threads.explore({ shared: { n: 0 }, threads: [fix, fix] }, { maxRuns: 100 });
console.log("atomik add bilan:", r2.outcomes.map((o: any) => `n=${o.final.n} (${o.count})`).join(", "));
```

```text
interleaving soni: 6
n = 2  marta: 2  birinchi jadval: [0,0,1,1]
n = 1  marta: 4  birinchi jadval: [0,1,0,1]
atomik add bilan: n=2 (2)
```

Ikki thread, har birida ikki qadam: 6 ta interleaving. Ikkitasida (har thread o'qishdan yozishgacha bajarilgan) `n = 2`, to'rttasida `n = 1`: ikkala thread ham `0` ni o'qib, `1` yozgan, bitta `+1` yo'qolgan (lost update). `add` (atomik fetch_add) bilan bitta qadamda o'qish va yozish bajariladi, hamma interleaving'da `n = 2`. Ya'ni xato kod ba'zan to'g'ri ishlaydi, shuning uchun bunday xatolarni topish qiyin. **Bu model**: real protsessorlarda xotira tartiblash (TSO va boshqalar) va keshlar ham qatnashadi, lekin lost update mexanizmi aynan shu.

### Model: deadlock

Ikkinchi xavf: ikki thread ikkita mutex'ni qarama-qarshi tartibda oladi. Birinchisi A, keyin B; ikkinchisi B, keyin A.

```os run
// Ikki thread ikkita mutex'ni qarama-qarshi tartibda oladi.
const t1 = function* (t: any) { yield t.lock("A"); yield t.lock("B"); yield t.unlock("B"); yield t.unlock("A"); };
const t2 = function* (t: any) { yield t.lock("B"); yield t.lock("A"); yield t.unlock("A"); yield t.unlock("B"); };
const r = os.threads.explore({ shared: {}, threads: [t1, t2] }, { maxRuns: 200 });
console.log("interleaving:", r.runs, " deadlock'li:", r.deadlocks.length);
console.log("deadlock jadvali:", JSON.stringify(r.deadlocks[0].schedule));
// Ikkalasi ham avval A, keyin B'ni olsa:
const t3 = function* (t: any) { yield t.lock("A"); yield t.lock("B"); yield t.unlock("B"); yield t.unlock("A"); };
const r2 = os.threads.explore({ shared: {}, threads: [t1, t3] }, { maxRuns: 200 });
console.log("bir xil tartib: deadlock'li", r2.deadlocks.length, "ta, jami", r2.runs);
```

```text
interleaving: 6  deadlock'li: 1
deadlock jadvali: [0,1]
bir xil tartib: deadlock'li 0 ta, jami 2
```

Oltita jadvaldan birida (`[0,1]`: birinchi thread A'ni oladi, ikkinchisi B'ni) har biri ikkinchisining mutex'ini kutadi va hech qachon ketmaydi. Ikkalasi mutex'larni bir xil tartibda (avval A, keyin B) olganda hech qaysi jadval deadlock bermadi. Qoida: bir nechta mutex kerak bo'lsa, global tartib belgilang va hamma joyda unga amal qiling.

### Mashq: threadpool navbati

Real o'lchovdagi 770 ms ni oddiy navbat modeli tushuntiradi. `poolFinish(durations, size)` ni yozing: vazifalar FIFO tartibida keladi, eng erta bo'shaydigan worker keyingisini oladi, funksiya har vazifaning tugash vaqtini qaytaradi. Starter hamma vazifani parallel deb hisoblaydi, shuning uchun navbat kutishini ko'rsatmaydi:

```os run
// libuv threadpool modeli: vazifalar FIFO tartibida keladi, bo'sh thread birinchi navbatdagini oladi.
// poolFinish(durations, size) har vazifaning TUGASH vaqtini (vazifalar tartibida) qaytaradi.
function poolFinish(durations: number[], size: number): number[] {
  // TODO 1: size ta worker; har birining "bo'sh bo'ladigan vaqti" (boshida 0)
  // TODO 2: har vazifa uchun eng erta bo'shaydigan worker'ni toping: vazifa shu paytda boshlanadi
  // TODO 3: tugash vaqti = boshlanish + davomiylik; worker'ning bo'shash vaqtini yangilang
  return durations.slice();
}

console.log(poolFinish([100, 100, 100, 100, 100], 4));
```

```os test
const same = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => x === b[i]);
check("pool yetarlicha katta bo'lsa hamma vazifa parallel tugaydi", () => same(poolFinish([100, 100, 100, 100], 4), [100, 100, 100, 100]));
check("beshinchi vazifa birinchi to'lqin tugashini kutadi", () => same(poolFinish([100, 100, 100, 100, 100], 4), [100, 100, 100, 100, 200]));
check("size = 1 bo'lsa hammasi ketma-ket", () => same(poolFinish([30, 20, 10], 1), [30, 50, 60]));
check("bo'shagan thread keyingi vazifani oladi (boshqa kirish)", () => same(poolFinish([50, 10, 10, 10], 2), [50, 10, 20, 30]));
check("tez vazifa to'rtta sekin vazifa orqasida qolib ketadi", () => same(poolFinish([1000, 1000, 1000, 1000, 1], 4), [1000, 1000, 1000, 1000, 1001]));
check("bo'sh ro'yxat uchun bo'sh natija", () => poolFinish([], 4).length === 0);
```

## Qachon qo'llamaslik kerak

Thread har masalaning javobi emas. Agar ishlar bir-biridan to'liq mustaqil bo'lsa va bitta thread'ning qulashi boshqalarga ta'sir qilmasligi kerak bo'lsa, alohida jarayon xavfsizroq: xotira izolyatsiyasi bor, xato bitta jarayonni o'ldiradi (Node.js'da `cluster` yoki bir nechta konteyner replikasi). Bu ayniqsa tashqi, ishonchsiz kodni bajarganda muhim.

Ikkinchisi, CPU ishini threadpool'ga yuklash. Pool kichik va umumiy: bitta og'ir endpoint butun servisning fayl va DNS amallarini to'xtatadi (yuqoridagi 770 ms). Uzoq CPU ishlari uchun `worker_threads` yoki alohida servis ishlating. `UV_THREADPOOL_SIZE` ni oshirish simptomni yumshatadi, lekin CPU-bound ish uchun yadro sonidan ortiq foyda bermaydi (8 worker 4 CPU da ~250 ms).

Uchinchisi, "ko'proq thread = tezroq". Thread'lar soni yadrolardan oshgach, scheduler ularni almashtirib turadi (context switch, 33-dars), umumiy ish o'smaydi. Ko'p thread yana kerakli xotira (har biri uchun stack), PID va kernel obyektlarini oshiradi. Va nihoyat, thread'lar orasidagi ulashilgan holatni mutex'siz o'zgartirish: yuqorida ko'rsatilgan lost update va deadlock aynan shu yerdan keladi.

## Production'da

- Jarayondagi thread soni: `ps -o pid,nlwp,comm -p <PID>`, `grep Threads /proc/<PID>/status`, yoki `ls /proc/<PID>/task | wc -l`. Kutilmagan o'sish thread sizib chiqayotganini bildiradi.
- Thread'larni ko'rish: `ps -L -p <PID>`, `top -H -p <PID>` (har thread uchun CPU) va `pstree -p -t <PID>`. Bitta thread 100% CPU olsa (event loop yoki bitta worker), umumiy jarayon CPU'si bu yadrolar sonida ko'rinmaydi.
- Node.js'da sekin `fs`, `dns.lookup` yoki `crypto` amallari bir vaqtda sekinlashsa, avval pool to'lganini tekshiring: bitta og'ir async amalni ajrating yoki `UV_THREADPOOL_SIZE` ni muhit o'zgaruvchisi sifatida jarayon ishga tushishidan oldin bering (dars tajribasida shunday qilindi) va o'zgarishni `/proc/<PID>/task` dagi `libuv-worker` soni bilan tekshiring.
- Limitlar: `cat /proc/sys/kernel/threads-max` (bu mashinada 128518), `kernel.pid_max` va cgroup'dagi `pids.max` thread'larni ham cheklaydi. Konteynerda "fork: retry: Resource temporarily unavailable" ko'pincha thread bo'ronini ham bildiradi (95-dars).
- Stack hajmi: har thread virtual stack oladi (bu mashinada 8 MiB). Ming thread bo'lsa, virtual xotira ko'p, lekin RSS faqat ishlatilgan sahifalarga bog'liq (37, 49-darslar).
- Qotib qolgan thread'larni ko'rish: `gdb -p <PID>` ichida `info threads` va `thread apply all bt`, yoki `/proc/<PID>/task/<TID>/wchan` (19-dars) har thread nimani kutayotganini ko'rsatadi.

## Xulosa

- Linux'da thread - `CLONE_VM|CLONE_FS|CLONE_FILES|CLONE_SIGHAND|CLONE_THREAD` bilan `clone` qilingan `task_struct`: address space, fd jadvali va signal handler'lar jarayon bilan ulashiladi.
- `getpid()` thread guruhining raqamini (TGID) qaytaradi, `gettid()` - har task'ning o'z TID'ini. `ps -L`, `/proc/PID/task` va `top -H` thread'larni ko'rsatadi.
- NPTL 1:1 model: har POSIX thread - kernel task'i, scheduler uchun jarayonga teng.
- Thread'larda izolyatsiya yo'q: o'ldiruvchi signal butun jarayonni tugatadi, ulashilgan xotirada race condition va deadlock bo'lishi mumkin; yechim atomik amallar va mutex'lar uchun global tartib.
- Node.js'da fs, `dns.lookup` va og'ir crypto amallari libuv threadpool'idan o'tadi: default 4 worker, bitta umumiy navbat. To'rtta og'ir ish `readFile` ni 770 ms kutdirdi, IP orqali `net.connect` esa to'xtamadi.
- Diagnostika: `ps -o nlwp`, `/proc/PID/status` dagi `Threads:`, `ps -L`, `UV_THREADPOOL_SIZE` va worker'larni pool'dan alohida ajratish.
