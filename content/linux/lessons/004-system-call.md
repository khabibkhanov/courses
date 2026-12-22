---
n: 4
slug: system-call
title: "System call: syscall instruktsiyasi, vDSO va strace"
summary: "Dastur kernel'dan xizmatni qanday so'raydi: x86-64 `syscall` instruksiyasi, registrlar (`rax` raqam, `rdi rsi rdx r10 r8 r9` argumentlar), natija va `-errno` konvensiyasi, glibc wrapper'ning roli. vDSO nega `clock_gettime` ni system call'siz qiladi va `strace` uni ko'rmaydi. Real o'lchovlar: raw `syscall`, vDSO, `getpid` narxi, `strace` ostida sekinlashish. Laboratoriyada dispatch jadvali va `-errno` qoidasi modellanadi, mashqda real `strace` chiqishidan `strace -c` kabi hisobot tuzasiz."
duration: 60
sources:
  - id: man-syscall
    note: "syscall(2): `syscall()` funksiyasi, x86-64 jadvallari (instruksiya `syscall`, raqam `rax`, natija `rax`, argumentlar `rdi rsi rdx r10 r8 r9`), ENOSYS"
  - id: man-syscalls
    note: "syscalls(2): Linux system call'lari ro'yxati; raqamlar va nomlar kernel versiyasi bilan qo'shilib borishi"
  - id: man-vdso
    note: "vdso(7): vDSO nima, x86-64 da eksport qilinadigan funksiyalar (clock_gettime, getcpu, gettimeofday, time), strace va seccomp'dan yashirinligi"
  - id: strace-man
    note: "strace(1): `-c` (hisobot), `-f` (bola jarayon va thread'lar), `-e trace=` (filtr), `-T` (chaqiruv vaqti), `-p` (ishlayotgan jarayonga ulanish)"
  - id: k-syscall-table
    note: "arch/x86/entry/syscalls/syscall_64.tbl: raqam, abi, nom va kernel kirish nuqtasi formati"
  - id: x86-64-abi
    note: "A.2 (AMD64 Linux Kernel Conventions): kernel interfeysi registrlari va `syscall` instruksiyasi `rcx` va `r11` ni buzishi"
quiz:
  - q: "C dasturi `syscall(SYS_write, 99, buf, 6)` ni chaqirdi (99 - ochilmagan file descriptor). Raw kernel qaytishi va glibc `syscall()` funksiyasining natijasi qanday?"
    options:
      - "Kernel `-1` qaytaradi va user space'dagi `errno` ni o'zi yozadi, glibc qiymatni o'zgartirmaydi"
      - "Kernel `0` qaytaradi va xatoni faqat `errno` ga yozadi, glibc esa shunga qarab `-1` beradi"
      - "Kernel `-9` (`-EBADF`) qaytaradi, glibc esa uni `-1` qiymat va `errno = EBADF` ga aylantiradi"
      - "Kernel jarayonga `SIGSEGV` yuboradi, glibc signalni ushlab, `-1` va `errno = EBADF` qaytaradi"
    answer: 2
    explain: "System call'ning o'zi (raw) xatoni manfiy son, `-errno`, sifatida `rax` da beradi (`-4095..-1` oralig'i xato hisoblanadi). `errno` o'zgaruvchisi va `-1` qaytish qiymati - user space kutubxonasining qulayligi: wrapper manfiy qiymatni musbatga o'girib `errno` ga yozadi. Bu darsdagi C misolida ham raw natija `-9` bo'ldi."
  - q: "Node.js dasturi siklda `Date.now()` ni 1 000 000 marta chaqirdi. `strace -c -f` natijasida `clock_gettime` qatori umuman yo'q. Nima uchun?"
    options:
      - "Chaqiruvlar vDSO orqali user space'da bajarilgan: kernel'ga o'tilmagani uchun strace ko'rmaydi"
      - "Node.js vaqtni kernel'dan so'ramaydi: ishga tushgandagi vaqtga CPU sikllarini qo'shib boradi"
      - "strace bir xil chaqiruvlarni filtrlaydi: `-c` jadvalida millionlab takrorlar yashirib qo'yiladi"
      - "Node.js'da vaqt `futex` orqali olinadi, shuning uchun jadvalda faqat `futex` qatori ko'payadi"
    answer: 0
    explain: "vDSO kernel xaritalagan kichik kutubxona bo'lib, vaqt ma'lumotini jarayon o'qiy oladigan xotirada saqlaydi: `clock_gettime` oddiy funksiya chaqiruvi va bir necha xotira o'qishiga aylanadi. vdso(7) ham, o'lchovimiz ham buni tasdiqlaydi: vDSO funksiyalari strace va seccomp'ga ko'rinmaydi. Natijada Node.js'da 1M `Date.now()` jami 727 ta system call bilan tugadi (ishga tushish va thread'lar), ularning birortasi `clock_gettime` emas."
  - q: "Production serveriga `strace -p <pid>` ulanganingizdan keyin servis kutilmaganda deyarli to'xtab qoldi. Nega va nima qilish kerak?"
    options:
      - "strace jarayonga ta'sir qilmaydi, sabab ilovaning o'zida: uzib, ilova loglarini tekshirish kerak"
      - "strace kernel'ning hamma jarayonlarini kuzatadi: `-p` o'rniga `-f` bilan ulanish kerak edi"
      - "strace logni sinxron yozgani uchun sekinlashtiradi: chiqishni `-o /dev/null` ga yo'naltirish kifoya"
      - "`ptrace` har syscall'da jarayonni to'xtatadi: qisqa, filtr bilan yoki `perf trace` ishlating"
    answer: 3
    explain: "`strace` `ptrace` mexanizmidan foydalanadi: har system call'da jarayon kirishda va chiqishda to'xtaydi va tracer'ga context switch bo'ladi. O'lchovda 2M chaqiruv 0.2 s o'rniga 37 s oldi. Natijani faylga yozish bunga sezilarli ta'sir qilmaydi. Shuning uchun qisqa vaqtga, `-e trace=` filtri bilan ishlating yoki `perf trace`, `bpftrace` kabi arzonroq vositani tanlang (13-modul)."
  - q: "Konteynerdagi dastur logida `Function not implemented` (`ENOSYS`) va `strace` da `syscall_0x1b3(...) = -1 ENOSYS` ko'rindi. Bu nimani anglatadi?"
    options:
      - "Dastur o'z kutubxonasida yo'q funksiyani chaqirgan: bu linker xatosi, kernel bilan aloqasi yo'q"
      - "Kernel yoki seccomp filtri bu raqamdagi system call'ni tanimaydi yoki amalga oshirmagan"
      - "Jarayonda bu system call uchun huquq yo'q: `ENOSYS` permission denied'ning boshqa nomi"
      - "Chaqiruvga berilgan yo'ldagi fayl topilmadi: `strace` nomni bilmagani uchun raqam yozadi"
    answer: 1
    explain: "Kernel noma'lum raqam uchun `-ENOSYS` qaytaradi (kernel hujjatidagi dispatch shabloni ham natijani shu qiymatdan boshlaydi). `strace` chaqiruv nomini bilmasa `syscall_0xNNN` deb yozadi. Ruxsat yo'qligi `EPERM`/`EACCES`, fayl yo'qligi `ENOENT` bo'lardi. Yangi syscall (`clone3`, `io_uring_*`) eski host kernel'da yoki cheklovchi konteyner profilida shunday ko'rinadi."
  - q: "x86-64 da system call argumentlari qaysi registrlarda uzatiladi va nega 4-argument `rcx` emas, `r10`da?"
    options:
      - "`rdi, rsi, rdx, rcx, r8, r9`: kernel ham oddiy C funksiya chaqiruvi konvensiyasini qo'llaydi"
      - "Hammasi stack'da: `rcx` va `r10` faqat stack ko'rsatkichini saqlash uchun ishlatiladi, xolos"
      - "`rdi, rsi, rdx, r10, r8, r9`: `syscall` instruksiyasi `rcx` ga qaytish manzilini yozib yuboradi"
      - "`rax, rbx, rcx, rdx, rsi, rdi`: `rcx` band emas, `r10` esa system call raqami uchun ajratilgan"
    answer: 2
    explain: "man syscall(2) x86-64 uchun `rdi rsi rdx r10 r8 r9` jadvalini beradi (`rax` - raqam va natija). `syscall` instruksiyasi `rcx` va `r11` ni buzadi (ABI qo'llanmasi A.2), shuning uchun oddiy funksiya konvensiyasidagi `rcx` o'rniga `r10` ishlatiladi; glibc wrapper `rcx` ni `r10` ga ko'chiradi. Eski 32-bit `int $0x80` boshqa registrlardan (`ebx, ecx, edx...`) foydalanadi."
  - q: "`strace -c` jadvalida `futex` vaqtning 74% ini, `epoll_pwait` 18% ini egallagan. Servis sekin deb o'ylaysizmi?"
    options:
      - "Ha: `futex` va `epoll_pwait` CPU'ning 92% ini yeyapti, birinchi navbatda shularni optimallashtirish kerak"
      - "Xulosa erta: bu vaqt asosan kutish bo'lishi mumkin, CPU ishi ekanini alohida tekshirish kerak"
      - "Xulosa erta: jadval faqat xato bilan tugagan chaqiruvlar vaqtini yig'adi, muvaffaqiyatlisini emas"
      - "Ha: 74% `futex` degani CPU 74% yuklangan va thread'lar lock uchun aylanib (spin) turibdi"
    answer: 1
    explain: "`strace -c` chaqiruv ichida o'tgan vaqtni yig'adi, jumladan kutishni. Node.js'da ishchi thread'lar `futex` da, event loop `epoll_pwait` da tinch kutadi: bu yuqori foiz sog'lom ishlashning belgisi bo'lishi mumkin. Real qiymatni `strace -c -w` (wall clock) bilan va CPU vaqtini `pidstat`, `perf` bilan solishtiring."
task:
  title: "strace chiqishidan hisobot"
  prompt: |
    `summarize(trace)` funksiyasini yozing. U `strace -o fayl` yoki `strace -f -o fayl` chiqishi matnini oladi va `strace -c` ga o'xshash hisobotni massiv qiladi: har system call nomi uchun `{ name, calls, errors }`.

    Qoidalar:
    - Chaqiruv qatori: nom va `(`, oxirida `) = natija`. Natija: o'nlik son, `0x...` hex yoki `?`. Xato: natija `-1` va undan keyin errno nomi (`ENOENT`, `EAGAIN` ...).
    - Qator boshida ixtiyoriy prefiks bo'lishi mumkin: `[pid  123] ` yoki `123 ` (`-f` rejimida).
    - Yarim qoldirilgan chaqiruv (`read(3, <unfinished ...>`) hisoblanmaydi, uning davomi (`<... read resumed>...) = 3`) esa `read` chaqiruvi sifatida bir marta hisoblanadi.
    - `+++ exited ... +++` va `--- SIGCHLD ... ---` qatorlari hisobga kirmaydi.
    - `= ?` (masalan `exit_group(0) = ?`) chaqiruv hisoblanadi, lekin xato emas.
    - Natija `calls` kamayish bo'yicha, teng bo'lsa nom bo'yicha alifbo tartibida.

    Starter faqat qator boshidagi nomlarni sanaydi: errno, prefiks, `resumed` va saralashni hisobga olmaydi.
  lang: ts
  starter: |
    type Row = { name: string; calls: number; errors: number };

    function summarize(trace: string): Row[] {
      const rows = new Map<string, Row>();
      for (const line of trace.split("\n")) {
        // TODO: prefiks ([pid N] yoki N), <unfinished ...>, <... name resumed>, "= -1 EXXX" va "= ?" ni hisobga oling.
        const m = line.match(/^(\w+)\(/);
        if (!m) continue;
        const row = rows.get(m[1]) ?? { name: m[1], calls: 0, errors: 0 };
        row.calls++;
        rows.set(m[1], row);
      }
      return [...rows.values()];
    }

    const sample = [
      "openat(AT_FDCWD, \"/etc/ld.so.cache\", O_RDONLY|O_CLOEXEC) = 3",
      "close(3)                                = 0",
      "openat(AT_FDCWD, \"/nonexistent\", O_RDONLY) = -1 ENOENT (No such file or directory)",
      "write(2, \"cat: \", 5)                    = 5",
      "exit_group(1)                           = ?",
      "+++ exited with 1 +++",
    ].join("\n");
    console.log(summarize(sample));
  solution: |
    type Row = { name: string; calls: number; errors: number };

    function summarize(trace: string): Row[] {
      const rows = new Map<string, Row>();
      const re = /^(?:\[pid\s+\d+\]\s+|\d+\s+)?(?:(\w+)\(|<\.\.\. (\w+) resumed>).*\)\s+=\s+(-?\d+|0x[0-9a-f]+|\?)(?:\s+(E[A-Z0-9]+))?/;
      for (const line of trace.split("\n")) {
        const m = line.match(re);
        if (!m) continue;
        const name = m[1] ?? m[2];
        const row = rows.get(name) ?? { name, calls: 0, errors: 0 };
        row.calls++;
        if (m[3] === "-1" && m[4]) row.errors++;
        rows.set(name, row);
      }
      return [...rows.values()].sort((a, b) => b.calls - a.calls || a.name.localeCompare(b.name));
    }

    const sample = [
      "openat(AT_FDCWD, \"/etc/ld.so.cache\", O_RDONLY|O_CLOEXEC) = 3",
      "close(3)                                = 0",
      "openat(AT_FDCWD, \"/nonexistent\", O_RDONLY) = -1 ENOENT (No such file or directory)",
      "write(2, \"cat: \", 5)                    = 5",
      "exit_group(1)                           = ?",
      "+++ exited with 1 +++",
    ].join("\n");
    console.log(summarize(sample));
  solutionNotes: |
    - Bitta regex qator shaklini bayon qiladi: ixtiyoriy prefiks, keyin `nom(` yoki `<... nom resumed>`, keyin `) = natija` va ixtiyoriy errno nomi. `<unfinished ...>` qatorida `) = ` yo'q, shuning uchun u o'z-o'zidan hisoblanmaydi, davomi esa `resumed` shaklida bir marta sanaladi.
    - Xato: natija `-1` bo'lib, undan keyin `E` bilan boshlanuvchi nom kelsa. `= ?` (chaqiruvdan qaytmaydigan `exit_group`) va `0x...` (masalan `brk`) xato emas. Raw kernel qaytishi `-errno` edi: strace uni glibc kabi `-1 ENAME` shaklida chop etadi.
    - Argumentlarda qavs va `=` belgilari bo'lishi mumkin (`{rlim_cur=8192*1024}`), shuning uchun `.*\)\s+=\s+` ochko'z bo'lib oxirgi `) = ` ni topadi.
    - Saralash `calls` kamayish, teng bo'lsa nom: natija deterministik bo'ladi (`Array.sort` barqaror, lekin kalit aniq berilgani yaxshi).
  checklist:
    - "Prefiks (`[pid N]` yoki `N`) olib tashlanadi"
    - "`<unfinished ...>` sanalmaydi, `<... name resumed>` sanaladi"
    - "Xato faqat `-1` va errno nomi bo'lganda hisoblanadi, `= ?` xato emas"
    - "`+++` va `---` qatorlari tashlab ketiladi"
    - "Natija `calls` kamayish, keyin nom bo'yicha saralanadi"
---

## Muammo

Production'da bir necha xil savol bor, va hammasi system call'ga olib keladi. Servis nega sekin: `top` da `sy` yuqori, lekin profayler sizning kodingizni ko'rsatmayapti. Konteynerda ilova `Operation not permitted` yoki `Function not implemented` bilan yiqiladi, kod esa hech narsa o'zgarmagan. `ls` buyrug'i bir sahifa natija beradi, `strace ls` esa yuzlab qator. `strace` ni production'ga ulasangiz, servis o'n va yuz marta sekinlashadi. Va nihoyat: nega bir xil "kernel'dan vaqt so'rash" ba'zan 20 nanosekund, ba'zan 100 dan ortiq?

1-3 darslarda kernel va user space chegarasini ko'rdik. Endi shu chegaradan o'tish mexanizmining o'zini bayt va registr darajasida ochamiz: dastur kernel'ga nimani, qaysi registrda beradi, qanday javob oladi, xatoni qanday biladi, nega ba'zi chaqiruvlar chegaradan umuman o'tmaydi va `strace` bularni qanday ko'radi.

## Asosiy g'oya

### System call: kernel'ning ommaviy interfeysi

**System call** - user space'dagi dastur kernel'dan xizmat so'raydigan yagona rasmiy yo'l: fayl ochish, o'qish, yozish, xotira ajratish, jarayon yaratish, tarmoqqa chiqish. Har chaqiruvning o'z **raqami** bor. x86-64 uchun raqamlar kernel manbasidagi `arch/x86/entry/syscalls/syscall_64.tbl` jadvalida: har qator `raqam abi nom kirish_nuqtasi` (masalan `0 common read sys_read`, `1 common write sys_write`). Raqamlar o'zgarmaydi (barqaror interfeys, 2-dars), yangilari oxiriga qo'shiladi. Chaqiruvlar ro'yxati va qaysi versiyadan paydo bo'lgani `syscalls(2)` sahifasida.

Dasturchi odatda bu raqamlarni ko'rmaydi: `write(fd, buf, n)` aslida **libc wrapper**. `intro(2)` sahifasi wrapper nima qilishini aytadi: argumentlar va raqamni kernel kutgan registrlarga qo'yadi, kernel mode'ga o'tadi va xato bo'lsa `errno` ni o'rnatadi. Wrapper ba'zan ko'proq ish qiladi (argumentni oldindan ishlaydi, natijani o'zgartiradi), shuning uchun man sahifalarda "C kutubxona interfeysi" va "raw system call" farqlari NOTES bo'limida yoziladi. Wrapper'i yo'q yangi chaqiruvni `syscall(SYS_nom, ...)` funksiyasi orqali chaqirish mumkin.

### x86-64: `syscall` instruksiyasi va registrlar

Protsessorni user mode'dan kernel mode'ga o'tkazuvchi maxsus instruksiya x86-64 da aynan `syscall` deb ataladi (32-bit kodda `int $0x80` yoki `sysenter`). Qaysi registrda nima turishini `syscall(2)` sahifasi belgilaydi:

| Registr | Vazifa |
|---------|--------|
| `rax` | system call raqami (kirishda), natija (chiqishda) |
| `rdi` | 1-argument |
| `rsi` | 2-argument |
| `rdx` | 3-argument |
| `r10` | 4-argument |
| `r8` | 5-argument |
| `r9` | 6-argument |
| `rcx`, `r11` | `syscall` instruksiyasi ularni buzadi: `rcx` ga qaytish manzili, `r11` ga flag'lar yoziladi |

Oddiy funksiya chaqiruv konvensiyasida to'rtinchi argument `rcx` da bo'lardi. Kernel interfeysida u `r10` ga o'tgan, chunki `rcx` ni `syscall` instruksiyasining o'zi band qiladi (ABI qo'llanmasi A.2); glibc wrapper `rcx` ni `r10` ga ko'chirib qo'yadi. Argumentlar soni 6 tadan oshmaydi: ko'proq ma'lumot kerak bo'lsa, struktura ko'rsatkichi uzatiladi (masalan `clone3`).

```mermaid
sequenceDiagram
  participant A as "ilova (Node.js)"
  participant L as "libc wrapper write()"
  participant C as "CPU"
  participant K as "kernel entry_SYSCALL_64"
  A->>L: write(1, buf, 6)
  L->>L: rax=1, rdi=1, rsi=buf, rdx=6
  L->>C: syscall instruksiyasi
  C->>K: kernel mode, kernel stack
  K->>K: tracing, seccomp, audit tekshiruvlari
  K->>K: jadval[rax] -> sys_write()
  K->>C: natija rax da, sysret
  C->>L: user mode
  L->>A: 6 (yoki -1 va errno)
```

### Natija va xato: `-errno`

Raw chaqiruv natijani `rax` da qaytaradi. Xato bo'lsa `rax` da `-errno`, ya'ni manfiy son turadi: `-9` bu `EBADF`, `-2` bu `ENOENT`, `-38` bu `ENOSYS`. Kernel manbasi (`include/linux/err.h`) `MAX_ERRNO = 4095` belgilaydi: `-4095` dan `-1` gacha qiymatlar xato deb talqin qilinadi. libc wrapper `intro(2)` sahifasi aytganidek manfiy qiymatni musbatga o'giradi, `errno` ga yozadi va dasturga `-1` qaytaradi. Shu sabab C'da xatoni qaytish qiymatidan emas (`-1`), balki `errno` dan o'qiysiz; kernel esa `errno` o'zgaruvchisini bilmaydi.

Noma'lum raqam bo'lsa kernel `-ENOSYS` qaytaradi: kernel hujjatidagi (`core-api/entry.rst`) tavsiya etilgan dispatch shablonida natija registri dastlab `-ENOSYS` ga qo'yiladi va faqat raqam yaroqli bo'lsa chaqiruv bajariladi. Shu sabab yangi syscall eski kernel'da yoki cheklovchi konteyner profilida `Function not implemented` bo'lib ko'rinadi.

## Chuqurroq: vDSO, kernel ichidagi yo'l va strace

### Kernel ichida nima bo'ladi

`syscall` instruksiyasidan keyin protsessor kernel'ning `entry_SYSCALL_64` kirish nuqtasiga o'tadi (`entry_64.S`; kernel hujjati `Documentation/arch/x86/entry_64.rst`). U kernel stack'iga o'tib, registrlarni saqlaydi va umumiy C kodni chaqiradi. Bu kod avval kirish tekshiruvlarini bajaradi (tracing, seccomp, audit: 10-modul), so'ng `rax` raqami bo'yicha jadvaldan handler'ni topadi (`sys_write`, `sys_openat`...). Handler jarayon ko'rsatkichlarini `copy_from_user`/`copy_to_user` orqali ehtiyotkorlik bilan o'qiydi: noto'g'ri manzil `-EFAULT` beradi, kernel'ni yiqitmaydi. Natija `rax` ga qo'yilib, `sysret` bilan user mode'ga qaytiladi.

Chaqiruv ichida jarayon bloklanishi mumkin (fayldan o'qish, `epoll_wait`, `futex`). Bunda scheduler boshqa jarayonni ishga tushiradi va natija tayyor bo'lganda chaqiruv davom etadi. Shu sabab chaqiruvning "vaqti" ikki xil narsani o'z ichiga oladi: CPU'da ishlash va kutish.

### Narx: o'lchov

Chegaradan o'tishning narxini bu muhitda C dasturi bilan o'lchadik (`gcc -O1`, 1 000 000 iteratsiya, `CLOCK_MONOTONIC`):

| Chaqiruv | Narx |
|----------|------|
| `clock_gettime` (glibc, vDSO) | 22 ns atrofida |
| `syscall(SYS_getpid)` (haqiqiy system call) | 67 ns atrofida |
| `syscall(SYS_clock_gettime)` (vDSO'ni chetlab) | 107 ns atrofida |

Eng arzon system call (`getpid`, hech qanday ish yo'q) ham 67 ns. 1-darsdagi `dd bs=1` o'lchovi shu narxning katta songa ko'paytirilgan ko'rinishi edi. Ikkala qiymat mashinaga bog'liq (bu protsessorda 3-darsdagi PTI kerak emas), lekin tartib doim shunday: chegaradan o'tishning o'zi o'nlab nanosekund, undan keyin chaqiruvning o'z ishi.

### vDSO: chegaradan o'tmaslik

Ayrim chaqiruvlar shunchalik tez-tez ishlatiladiki, ularning narxi umumiy tezlikni belgilaydi. Vaqtni so'rash eng tipik misol: vaqt sir emas, istalgan jarayon bir xil javob oladi. Kernel shu sababli vaqt ma'lumotlarini jarayon o'qiy oladigan xotira sahifasiga yozib qo'yadi va o'qish kodini **vDSO** (virtual dynamic shared object) deb ataladigan kichik kutubxona sifatida har jarayonga xaritalaydi. `vdso(7)` bo'yicha shundan keyin `gettimeofday` kabi chaqiruv system call'dan oddiy funksiya chaqiruvi va bir necha xotira o'qishiga aylanadi.

x86-64 da `vdso(7)` to'rtta funksiyani sanaydi: `clock_gettime`, `getcpu`, `gettimeofday`, `time`. Bu mashinadagi 6.18 kernel'ning vDSO'sida (`nm -D` bilan tekshirildi) ularga qo'shimcha `clock_getres` va `getrandom` ham bor. Kutubxonani jarayon manzil bo'shlig'ida ko'rish mumkin: `[vdso]` (kod) va `[vvar]` (kernel yangilab turadigan ma'lumot). Uning manzili har `execve` da tasodifiy (ASLR), `AT_SYSINFO_EHDR` tegi bilan beriladi. glibc sizning o'rningizga vDSO'dan foydalanadi: kodda hech narsa o'zgarmaydi.

Oqibati: vDSO funksiyalari **strace'da ko'rinmaydi va seccomp filtrlariga ham ko'rinmaydi** (`vdso(7)`). Agar kernel'ning vaqt manbai (clocksource) vDSO'ni qo'llamasa, chaqiruv oddiy system call'ga qaytishi mumkin; bu mashinada manba `tsc`.

### strace qanday ishlaydi

`strace` `ptrace(2)` mexanizmi bilan ishlaydi: tracer jarayon kuzatilayotganning har system call'ida kirishda va chiqishda to'xtatadi, argumentlar va natijani o'qiydi, qaytadan ishga tushiradi. Har chaqiruvga ikkita to'xtash va tracer'ga context switch qo'shiladi, shuning uchun sekinlashish katta. Asosiy kalitlar (`strace(1)`):

- `-f`: `fork`/`clone` bilan yaratilgan jarayon va thread'larni ham kuzatish;
- `-c`: har chaqiruv uchun soni, xatolari va chaqiruv ichida o'tgan vaqtning jadvali;
- `-e trace=openat,read`: faqat tanlangan chaqiruvlar (filtr); `-T`: har chaqiruv davomiyligi; `-p PID`: ishlayotgan jarayonga ulanish; `-o fayl`: chiqishni faylga yozish.

## Misol: dispatch, -errno va real o'lchovlar

### Laboratoriya: dispatch jadvali va `-errno`

Quyidagi model kernel dispatch'ini ko'rsatadi: jadval raqam bo'yicha handler topadi, noma'lum raqam `-ENOSYS` beradi, xato `-errno` shaklida qaytadi. Keyin libc wrapper'i manfiy natijani `-1` va `errno` ga aylantiradi. Raqamlar `os.syscalls` jadvalidan olinadi. (`os.syscalls` x86-64 jadvalining eng ko'p uchraydigan qismi, hammasi emas.)

```os run
const fds = new Set([0, 1, 2]);
const table: Record<number, (a: number[]) => number> = {
  [os.syscalls.getpid]: () => 4242,
  [os.syscalls.close]: ([fd]) => (fds.delete(fd) ? 0 : -os.errno.EBADF),
  [os.syscalls.write]: ([fd, , len]) => (fds.has(fd) ? len : -os.errno.EBADF),
};
// "Kernel": raqam bo'yicha handler, noma'lum raqam -ENOSYS.
const kernel = (rax: number, ...args: number[]) => (table[rax] ? table[rax](args) : -os.errno.ENOSYS);
// libc wrapper: -4095..-1 xato, -1 va errno.
let errno = 0;
const wrap = (r: number) => {
  errno = 0;
  if (r >= -4095 && r <= -1) { errno = -r; return -1; }
  return r;
};
const calls: [string, number, number[]][] = [
  ["write(1, buf, 6)", os.syscalls.write, [1, 0, 6]],
  ["write(99, buf, 6)", os.syscalls.write, [99, 0, 6]],
  ["close(1)", os.syscalls.close, [1]],
  ["close(1) qayta", os.syscalls.close, [1]],
  ["getpid()", os.syscalls.getpid, []],
  ["syscall(9999)", 9999, []],
];
os.table(calls.map(([name, nr, args]) => {
  const raw = kernel(nr, ...args);
  const lib = wrap(raw);
  return { chaqiruv: name, rax: nr, raw_natija: raw, wrapper: lib, errno: errno ? os.errnoName(errno) : "-" };
}));
```

```text
 chaqiruv          | rax  | raw_natija | wrapper | errno
-------------------+------+------------+---------+--------
 write(1, buf, 6)  | 1    | 6          | 6       | -
 write(99, buf, 6) | 1    | -9         | -1      | EBADF
 close(1)          | 3    | 0          | 0       | -
 close(1) qayta    | 3    | -9         | -1      | EBADF
 getpid()          | 39   | 4242       | 4242    | -
 syscall(9999)     | 9999 | -38        | -1      | ENOSYS
```

`write(99, ...)` raw natija `-9`, wrapper esa `-1` va `errno = EBADF`. `close(1)` birinchi marta 0 beradi, ikkinchi urinishda `-9`: holat kernel'da (descriptor jadvalida) saqlanadi, chaqiruvning o'zida emas. `getpid()` va muvaffaqiyatli `write` musbat qiymat qaytaradi va wrapper uni o'zgartirmaydi. Mavjud bo'lmagan raqam `9999` `-38` (`ENOSYS`) beradi. Real Linux'da ham aynan shunday, faqat raqamlar jadvali to'liq.

### Real raw `syscall`

Aynan shu registr konvensiyasini C'da `syscall` instruksiyasi bilan qo'lda bajarish mumkin. Dastur raqamni `rax` ga, argumentlarni `rdi`, `rsi`, `rdx` ga qo'yadi va kernel qaytargan `-errno` ni to'g'ridan-to'g'ri oladi:

```c
static long sys3(long n, long a, long b, long c) {
  long ret;
  __asm__ volatile("syscall"
                   : "=a"(ret)
                   : "a"(n), "D"(a), "S"(b), "d"(c)
                   : "rcx", "r11", "memory");
  return ret;
}
int main(void) {
  const char msg[] = "salom\n";
  long n = sys3(1, 1, (long)msg, sizeof msg - 1);   /* write(1, msg, 6) */
  long e = sys3(1, 99, (long)msg, 6);                /* write(99, ...) */
  long x = sys3(9999, 0, 0, 0);                      /* mavjud bo'lmagan raqam */
  return (int)(n == 6 && e == -9 && x == -38) ? 0 : 1;
}
```

Dastur `rcx` va `r11` ni "buzilgan" deb e'lon qiladi (kernel ularni yozadi). `gcc -O1 -o raw raw.c` bilan yig'ib, avval oddiy, keyin `strace` ostida ishga tushiramiz:

```bash
./raw; echo "exit=$?"
strace -o /tmp/l04.tr ./raw >/dev/null; tail -4 /tmp/l04.tr
```

```text
salom
exit=0
write(99, "salom\n", 6)                 = -1 EBADF (Bad file descriptor)
syscall_0x270f(0, 0, 0, 0x7ffee5962350, 0xfffffffffffffff7, 0x6) = -1 ENOSYS (Function not implemented)
exit_group(0)                           = ?
+++ exited with 0 +++
```

Dastur 0 bilan chiqdi: ya'ni `write` 6 qaytardi, ikkinchi chaqiruv `-9`, uchinchisi `-38` olindi (shart `n == 6 && e == -9 && x == -38`). `strace` raw `-9` ni glibc kabi `-1 EBADF` shaklida ko'rsatadi. Noma'lum 9999 raqamini nom bilan emas, hex (`0x270f`) bilan yozadi: jadvalidan topa olmaydi. Qolgan argumentlardagi `0x7ffe...` va `0xfffffffffffffff7` registrlardagi ishlatilmagan "axlat". `strace` har `write` chaqiruvini ham ko'rsatgani uchun `-o fayl` bilan chiqishni dasturning o'z chiqishidan ajratdik.

### Real: chaqiruv nima va xatoni qanday ko'rinadi

Oddiy `cat` mavjud bo'lmagan faylni ochmoqchi bo'lganda kernel bilan nima gaplashadi? Butun trace 42 qator (yuklash, kutubxona xaritalash va hokazo); oxirgi qismi:

```bash
strace -o /tmp/l04.tr cat /nonexistent-l04 2>/dev/null; tail -9 /tmp/l04.tr
```

```text
openat(AT_FDCWD, "/nonexistent-l04", O_RDONLY) = -1 ENOENT (No such file or directory)
write(2, "cat: ", 5)                    = 5
write(2, "/nonexistent-l04", 16)        = 16
write(2, ": No such file or directory", 27) = 27
write(2, "\n", 1)                       = 1
close(1)                                = 0
close(2)                                = 0
exit_group(1)                           = ?
+++ exited with 1 +++
```

`openat` `-1 ENOENT` qaytardi. `cat` xabarni 2-raqamli descriptor (stderr) ga to'rtta alohida `write` bilan yozdi: `cat: `, fayl nomi, sabab matni va yangi qator. Xato matni (`No such file or directory`) kernel'dan emas: kernel faqat `-2` qaytardi, matnni libc'dagi `strerror` yaratdi. Oxirgi chaqiruv `exit_group(1)` hech qachon qaytmaydi, shuning uchun natija `?`. Bu qatorlar kod `1` bilan chiqishning sababini ham tushuntiradi. Shu trace'ning boshida `execve`, `openat("/etc/ld.so.cache")` va `libc.so.6` ni xaritalash (`mmap`) chaqiruvlari ham bor: ular dinamik linker ishi (25-dars).

### vDSO: o'lchov va xarita

vDSO xotirada qanday turadi va `strace` uni ko'radimi, shuni tekshiramiz. Avval `[vdso]` va `[vvar]` jarayonning xotira xaritasida (`/proc/self/maps`, 23-dars), va ularning manzili har ishga tushirishda boshqa:

```bash
grep -E 'vdso|vvar' /proc/self/maps
```

```text
7fa527a56000-7fa527a5a000 r--p 00000000 00:00 0                          [vvar]
7fa527a5a000-7fa527a5c000 r--p 00000000 00:00 0                          [vvar_vclock]
7fa527a5c000-7fa527a5e000 r-xp 00000000 00:00 0                          [vdso]
```

`[vdso]` 8 KiB (ikki sahifa) o'qish va bajarish ruxsati bilan, `[vvar]` faqat o'qish uchun: kernel unga vaqt ma'lumotlarini yozib turadi. Endi Node.js'da million marta `Date.now()`:

```bash
strace -c -f -o /tmp/l04.sum node -e "for (let i = 0; i < 1e6; i++) Date.now()" 2>/dev/null
grep -c clock_gettime /tmp/l04.sum
tail -1 /tmp/l04.sum
```

```text
0
100.00    0.036714          50       727        25 total
```

Million vaqt so'rovi `clock_gettime` qatorini bermadi. Jami 727 ta system call faqat dvigatelning ishga tushishi va thread'lari (`mmap`, `futex`, `epoll_pwait`...), 25 tasi xato bilan tugagan. Endi o'zimiz C'da uch usulni 1 000 000 marta chaqirib o'lchaymiz:

```c
#define _GNU_SOURCE
#include <stdio.h>
#include <time.h>
#include <unistd.h>
#include <sys/syscall.h>
#define N 1000000
static double now(void) { struct timespec t; clock_gettime(CLOCK_MONOTONIC, &t); return t.tv_sec + t.tv_nsec / 1e9; }
int main(void) {
  struct timespec ts; double t0, t1;
  t0 = now(); for (int i = 0; i < N; i++) clock_gettime(CLOCK_MONOTONIC, &ts); t1 = now();
  printf("clock_gettime (vDSO):      %6.1f ns/chaqiruv\n", (t1 - t0) / N * 1e9);
  t0 = now(); for (int i = 0; i < N; i++) syscall(SYS_clock_gettime, CLOCK_MONOTONIC, &ts); t1 = now();
  printf("syscall(clock_gettime):    %6.1f ns/chaqiruv\n", (t1 - t0) / N * 1e9);
  t0 = now(); for (int i = 0; i < N; i++) syscall(SYS_getpid); t1 = now();
  printf("syscall(getpid):           %6.1f ns/chaqiruv\n", (t1 - t0) / N * 1e9);
  return 0;
}
```

```bash
./v
```

```text
clock_gettime (vDSO):        21.4 ns/chaqiruv
syscall(clock_gettime):     109.3 ns/chaqiruv
syscall(getpid):             67.7 ns/chaqiruv
```

Bir xil ish (`clock_gettime`) vDSO'da 21 ns, haqiqiy system call sifatida 109 ns: 5 baravar farq. `getpid` chaqiruvi hech narsa qilmaydi, lekin chegaradan o'tish uchun 68 ns oladi: kichik chaqiruvlarning narxi ish emas, kirish va chiqish. Shu dastur `strace` ostida ishga tushirilsa, tafovut keskin kattalashadi:

```bash
( time ./v >/dev/null ) 2>&1 | grep real
( time strace -c -o /dev/null ./v >/dev/null ) 2>&1 | grep real
```

```text
real	0m0.195s
real	0m36.960s
```

Dastur 2 000 000 haqiqiy system call bajargan (vDSO chaqiruvlari hisobga kirmaydi): `strace` ostida 0.195 s o'rniga 36.96 s, ya'ni yuz martalab sekin. Har chaqiruv uchun ~18 mikrosekund qo'shimcha: ptrace to'xtashlari va tracer'ga o'tish. Shu sabab production'da `strace` ni uzoq va filtrsiz ulamang.

### Laboratoriya: har xato o'z errno'si bilan

Kernel modelida ham xato `-1` va `sys.errno` bilan qaytadi; quyidagi dastur bir nechta noto'g'ri chaqiruv qiladi va raw (`-errno`) ko'rinishini chiqaradi.

```os run
const k = new os.Kernel();
const rows: Record<string, unknown>[] = [];
k.spawn(function* app(sys) {
  const note = (name: string, r: number) => {
    const failed = r === -1;
    const code = failed ? os.errno[sys.errno as string] : 0;
    rows.push({ chaqiruv: name, qaytdi: r, errno: failed ? sys.errno : "-", raw_rax: failed ? -code : r });
  };
  note("close(99)", yield sys.close(99));
  note("read(99)", yield sys.read(99));
  note("wait()", yield sys.wait());
  note("kill(777, SIGTERM)", yield sys.kill(777, 15));
  note("getpid()", yield sys.getpid());
  yield sys.signal(13, "ign");
  const [r, w] = yield sys.pipe();
  yield sys.close(r);
  note("write(w), o'quvchi yo'q", yield sys.write(w, "x"));
  return 0;
});
k.run();
os.table(rows);
```

```text
 chaqiruv                | qaytdi | errno  | raw_rax
-------------------------+--------+--------+---------
 close(99)               | -1     | EBADF  | -9
 read(99)                | -1     | EBADF  | -9
 wait()                  | -1     | ECHILD | -10
 kill(777, SIGTERM)      | -1     | ESRCH  | -3
 getpid()                | 2      | -      | 2
 write(w), o'quvchi yo'q | -1     | EPIPE  | -32
```

Har xato o'zining `errno` nomiga ega: yopilmagan descriptor `EBADF` (9), bolasi yo'q jarayonning `wait()` chaqiruvi `ECHILD` (10), yo'q jarayonga `kill` `ESRCH` (3), o'quvchisi yo'q pipe'ga yozish `EPIPE` (32). Oxirgi holatda real tizim avval `SIGPIPE` yuboradi (default'da jarayon o'ladi); modelda uni `signal(13, "ign")` bilan o'chirdik, shundagina `EPIPE` ko'rinadi. Node.js'ning ham `EPIPE` xatosi aynan shu yo'ldan keladi. `getpid()` esa xato bermadi: `raw_rax` shunchaki natija. Shu nuqta: xato faqat `rax` ning ma'lum manfiy oralig'ida; muvaffaqiyatli natija ham son bo'lishi mumkin.

### Mashq: strace chiqishidan hisobot

`strace -c` jadvalini matn trace'dan o'zingiz tuzing. Starter qator boshidagi nomlarni sanaydi, lekin xatolar, `-f` prefiksi, `<unfinished ...>` va `resumed` qatorlari, `= ?` va saralashni hisobga olmaydi.

```os run
type Row = { name: string; calls: number; errors: number };

function summarize(trace: string): Row[] {
  const rows = new Map<string, Row>();
  for (const line of trace.split("\n")) {
    // TODO: prefiks ([pid N] yoki N), <unfinished ...>, <... name resumed>, "= -1 EXXX" va "= ?" ni hisobga oling.
    const m = line.match(/^(\w+)\(/);
    if (!m) continue;
    const row = rows.get(m[1]) ?? { name: m[1], calls: 0, errors: 0 };
    row.calls++;
    rows.set(m[1], row);
  }
  return [...rows.values()];
}

const sample = [
  "openat(AT_FDCWD, \"/etc/ld.so.cache\", O_RDONLY|O_CLOEXEC) = 3",
  "close(3)                                = 0",
  "openat(AT_FDCWD, \"/nonexistent\", O_RDONLY) = -1 ENOENT (No such file or directory)",
  "write(2, \"cat: \", 5)                    = 5",
  "exit_group(1)                           = ?",
  "+++ exited with 1 +++",
].join("\n");
console.log(summarize(sample));
```

```os test
const catTrace = [
  'execve("/usr/bin/cat", ["cat", "/nonexistent-l04"], 0x7ffe905a6db8 /* 221 vars */) = 0',
  "brk(NULL)                               = 0x55deaf919000",
  'mmap(NULL, 8192, PROT_READ|PROT_WRITE, MAP_PRIVATE|MAP_ANONYMOUS, -1, 0) = 0x7f3bbe1a3000',
  'access("/etc/ld.so.preload", R_OK)      = -1 ENOENT (No such file or directory)',
  'openat(AT_FDCWD, "/etc/ld.so.cache", O_RDONLY|O_CLOEXEC) = 3',
  "close(3)                                = 0",
  'mmap(NULL, 46752, PROT_READ, MAP_PRIVATE, 3, 0) = 0x7f3bbe197000',
  'prlimit64(0, RLIMIT_STACK, NULL, {rlim_cur=8192*1024, rlim_max=RLIM64_INFINITY}) = 0',
  'openat(AT_FDCWD, "/nonexistent-l04", O_RDONLY) = -1 ENOENT (No such file or directory)',
  'write(2, "cat: ", 5)                    = 5',
  'write(2, "\\n", 1)                       = 1',
  "close(1)                                = 0",
  "exit_group(1)                           = ?",
  "+++ exited with 1 +++",
].join("\n");
const by = (rows: Row[], n: string) => rows.find((r) => r.name === n);
const a = summarize(catTrace);
check("openat 2 marta chaqirilgan, 1 tasi xato (ENOENT)", () => by(a, "openat")?.calls === 2 && by(a, "openat")?.errors === 1);
check("access xatosi va hex natijali brk/mmap xato emas", () => by(a, "access")?.errors === 1 && by(a, "mmap")?.calls === 2 && by(a, "mmap")?.errors === 0);
check("exit_group = ? chaqiruv hisoblanadi, xato emas; +++ qatori sanalmaydi", () => by(a, "exit_group")?.calls === 1 && by(a, "exit_group")?.errors === 0 && a.every((r) => !r.name.startsWith("+")));
check("natija calls kamayish, teng bo'lsa nom bo'yicha: close, mmap, openat, write", () => a.slice(0, 4).map((r) => r.name).join(",") === "close,mmap,openat,write");
const fTrace = [
  "[pid  101] read(3, <unfinished ...>",
  '[pid  102] write(1, "x", 1) = 1',
  '[pid  101] <... read resumed>"abc", 8192) = 3',
  "1234 close(3) = 0",
  "5678 read(9, 0x7ffd1000, 64) = -1 EAGAIN (Resource temporarily unavailable)",
  "--- SIGCHLD {si_signo=SIGCHLD, si_code=CLD_EXITED} ---",
  "+++ exited with 0 +++",
].join("\n");
const b = summarize(fTrace);
check("-f rejimi: prefiks olinadi, unfinished sanalmaydi, resumed bir marta sanaladi", () => by(b, "read")?.calls === 2 && by(b, "write")?.calls === 1 && by(b, "close")?.calls === 1);
check("EAGAIN xato hisoblanadi; tartib: read (2) birinchi, keyin close, write", () => by(b, "read")?.errors === 1 && b.map((r) => r.name).join(",") === "read,close,write");
```

Tuzatish uchun bitta regex yozing: ixtiyoriy `[pid N] ` yoki `N ` prefiksi, keyin `nom(` yoki `<... nom resumed>`, oxirida `) = natija` va ixtiyoriy errno nomi. Xato faqat `-1` va errno birga kelganda hisoblanadi.

## Qachon qo'llamaslik kerak

- **"System call qimmat, ulardan qochish kerak".** Bitta chaqiruv o'nlab nanosekund; muammo million martalik takror yoki chaqiruv ichidagi kutish. Avval o'lchang (`strace -c`, `perf`), keyin kamaytiring: yozuvlarni buferlang, `read` o'rniga katta bloklar, `epoll` bilan ko'p descriptor'ni bitta chaqiruvda kuzatish.
- **Qo'lda `syscall()` yoki inline asm.** Wrapper kutubxonada bor bo'lsa, undan foydalaning: wrapper `errno`, signal bilan uzilgan chaqiruvni qayta urinish va arxitektura farqlarini hal qiladi. Qo'lda chaqiruv faqat wrapper'siz yangi chaqiruvlar uchun (man sahifa shunday maslahat beradi).
- **Production'da `strace -p` ni uzoq ulash.** Servis yuz martalab sekinlashishi mumkin (yuqoridagi o'lchov). Qisqa, filtrli (`-e trace=...`) ulang yoki `perf trace`, `bpftrace` ishlating.
- **`strace` natijasini mutlaq haqiqat deb olish.** vDSO chaqiruvlari ko'rinmaydi, `-c` dagi vaqt chaqiruv ichidagi kutishni ham o'z ichiga oladi, ko'p threadli dasturda `-f` siz thread'lar yo'qoladi.
- **Raw natijani "faqat 0 va -1" deb o'ylash.** Muvaffaqiyatli chaqiruv musbat son (o'qilgan bayt, yangi descriptor, PID) qaytaradi; xato faqat `-4095..-1` oralig'ida. Shu sabab `mmap` kabi manzil qaytaradigan chaqiruvlarda xatoni `MAP_FAILED` bilan tekshiriladi.

## Production'da

- **Kim ko'p chaqiryapti:** `strace -c -f -p <pid>` (qisqa vaqt), `strace -c buyruq`; jadvaldagi `calls` va `errors` ustunlari. Doimiy kuzatuv uchun `perf trace -s`, `bpftrace` (13-modul).
- **Sekin chaqiruv:** `strace -T -e trace=read,write -p <pid>` har chaqiruv davomiyligini ko'rsatadi (`<0.000028>`); `-w` bilan wall-clock vaqt bo'yicha jadval.
- **Xato oqimi:** `strace -f -e trace=all -e status=failed` (faqat xato bilan tugaganlar). `EMFILE`, `ENOENT`, `EACCES`, `EAGAIN` qaysi chaqiruvda va qaysi argumentda chiqayotganini ko'rasiz.
- **`ENOSYS` va `EPERM` konteynerda:** `syscall_0x...(...) = -1 ENOSYS` yangi syscall eski kernel'da ekanini bildiradi; `EPERM` esa ko'pincha seccomp yoki capability cheklovi (10-modul).
- **Vaqt chaqiruvlari:** `strace` da `clock_gettime` ko'p ko'rinsa, vDSO ishlamayapti: clocksource'ni tekshiring (`/sys/devices/system/clocksource/clocksource0/current_clocksource`, bu mashinada `tsc`).
- **Raqamdan nomga:** noma'lum `syscall_0x...` ni `/usr/include/x86_64-linux-gnu/asm/unistd_64.h` (yoki kernel manbasidagi `syscall_64.tbl`) dan qidiring; qiymatni o'nlikka aylantiring (`0x270f` bu 9999).

## Xulosa

- System call - user space'ning kernel'ga yagona rasmiy kirishi. x86-64 da `syscall` instruksiyasi: raqam `rax` da, argumentlar `rdi rsi rdx r10 r8 r9` da, natija `rax` da; `rcx` va `r11` buziladi.
- Raw kernel xatoni `-errno` (`-4095..-1`) shaklida qaytaradi; libc wrapper uni `-1` va `errno` ga aylantiradi. Noma'lum raqam `-ENOSYS` beradi.
- Eng arzon system call (`getpid`) bu mashinada 67 ns atrofida; chegaradan o'tishning o'zi narx. vDSO `clock_gettime` kabi chaqiruvlarni chegaradan o'tkazmaydi (22 ns), shu sabab ular `strace` va seccomp'ga ko'rinmaydi.
- `strace` `ptrace` bilan har chaqiruvni kirish va chiqishda to'xtatadi: o'lchovda 2M chaqiruv 0.2 s o'rniga 37 s oldi. `-c`, `-f`, `-e trace=`, `-T`, `-o` kalitlarini bilib, qisqa va filtrli ishlating.
- Laboratoriyada dispatch va `-errno` modellandi (`os.syscalls` jadvali to'liq emas, eng ko'p uchraydiganlari). Real asbob chiqishlari va modelni aralashtirmang: model mexanizmni, `strace` esa haqiqiy kernel'ni ko'rsatadi.
