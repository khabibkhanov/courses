---
n: 107
slug: strace
title: "strace bilan syscall darajasida debugging"
summary: "Ilova logi jim, lekin servis noto'g'ri ishlayapti: strace jarayonning kernel bilan barcha muloqotini ko'rsatadi. Dars strace qanday ishlashini (ptrace, har syscall'da ikki to'xtash), satr formatini (argumentlar, qaytish qiymati, errno, vaqt), asosiy flag'larni (-f, -p, -e trace, -e status=failed, -T, -c, -y) va uning narxini ko'rsatadi: haqiqiy o'lchovda dd 0.034 s o'rniga 10.3 s, --seccomp-bpf bilan esa 0.040 s. Node.js servisi try/catch bilan yashirgan ENOENT va ishlayotgan servisga ulanish real ushlanadi. Laboratoriyada strace uslubidagi log kernel modelidan olinadi va haqiqiy strace -T matni parse qilinib, strace -c kabi jadval yig'iladi."
duration: 55
sources:
  - id: strace-man
    note: "Opsiyalar: -f, -p, -e trace=, -e status=, -T, -tt, -c, -y/-yy, -s, -o, --seccomp-bpf; chiqish formati"
  - id: man-ptrace
    note: "PTRACE_SYSCALL (har syscall'ning kirish va chiqishida to'xtash), PTRACE_O_TRACESECCOMP, Yama ptrace_scope, EPERM holatlari"
  - id: man-errno
    note: "errno nomlari (ENOENT, EACCES, EAGAIN, EINPROGRESS) va ma'nolari"
quiz:
  - q: "`strace -f -e trace=openat -o /dev/null dd if=/dev/zero of=/dev/null bs=1 count=200000` 6 soniya ishladi, oddiy `dd` 0.04 s. Faqat `openat` kuzatilgan bo'lsa ham nega shuncha sekin va nima yordam beradi?"
    options:
      - "Tracee har syscall'da to'xtaydi; `--seccomp-bpf` esa faqat keraklisida to'xtatadi"
      - "Sekinlik `-o /dev/null` ga yozishdan; chiqishni xotiradagi faylga yo'naltirish kerak"
      - "`-f` har jarayonni 100 ms kutib ulanadi; uni olib tashlasangiz, sekinlik yo'qoladi"
      - "`-e trace=` filtri har syscall nomini satr bilan solishtiradi; `-c` qo'shish kerak"
    answer: 0
    explain: "ptrace bilan har syscall'ning kirishida va chiqishida tracee to'xtaydi, tracer uyg'onadi va yana ishga tushiradi: 400 mingdan ortiq syscall, har biri ikki context switch. `-e trace=` faqat chiqarishni filtrlaydi, to'xtashni emas. `--seccomp-bpf` kernel ichida seccomp filtri orqali faqat tanlangan syscall'larda tracer'ni uyg'otadi. Boshqa variantlar sababni noto'g'ri ko'rsatadi."
  - q: "Node.js servisi config fayli yo'qligi haqida hech narsa log qilmaydi. `strace -f -p <pid> -e trace=openat` da `openat(AT_FDCWD, \"/etc/app.json\", O_RDONLY|O_CLOEXEC) = -1 ENOENT (No such file or directory)` chiqdi. Qaysi xulosa to'g'ri?"
    options:
      - "Kernel faylni ochish paytida o'chirib yuborgan, shuning uchun `ENOENT` qaytgan"
      - "Fayl bu yo'lda yo'q, ilova esa xatoni yutib yuborgan, shuning uchun log bo'sh"
      - "`ENOENT` qidiruvda doim uchraydigan normal holat, config'ga aloqasi yo'q"
      - "Fayl bor, lekin o'qishga ruxsat yo'q: `ENOENT` permission denied degani"
    answer: 1
    explain: "`ENOENT` - yo'l mavjud emas; ruxsat yo'qligi `EACCES`. strace ilova va kernel chegarasida ishlagani uchun ilova ichida yutilgan xatoni (masalan `try/catch`) ko'rsatadi. Kernel faylni o'zi o'chirmaydi. `ENOENT` qidiruv yo'llari uchun normal bo'lishi mumkin, lekin kutilgan config fayl uchun emas."
  - q: "`strace -c -f -p <pid>` da `futex` vaqtning 99.3% ini egallagan (883 us/call), `read` va `writev` esa 0.00-0.08%. Servis 98% CPU'da (`pidstat`). Nima deb xulosa qilasiz?"
    options:
      - "Servis lock'larda to'silgan: CPU'ni `futex` yeyapti, lock'larni kamaytirish kerak"
      - "`futex` sekin syscall: uni libuv'da boshqa sinxronizatsiya usuliga almashtirish kerak"
      - "`futex` bu yerda thread'lar sinxronizatsiyasi, CPU esa user space'da: profiling kerak"
      - "Boshqa syscall'lar 0.1% dan kam, demak servis sog'lom va hech narsa qilish shart emas"
    answer: 2
    explain: "`-c` default'da syscall'larda sarflangan tizim vaqtini yig'adi (`-w` bilan devor soati davomiyligini). Ko'p thread'li (`-f`) kuzatuvda `futex` (libuv threadpool thread'larining kutish va uyg'otish sinxronizatsiyasi) jadvalni egallaydi, lekin bu ilovaning ishi emas. Jarayon 98% CPU yeb turgan bo'lsa (`pidstat` %usr), bu vaqt user space kodida o'tmoqda va profiling (108-dars) kerak. Bloklangan thread'larni to'siq deb bilish yoki `futex` ni almashtirishga urinish xato yo'l."
  - q: "Kubernetes pod'ida `strace -p 1` `Operation not permitted` beradi, jarayon esa o'sha konteynerniki va siz root'siz. Eng ehtimolli sabab?"
    options:
      - "strace host yadrosida ishlaydi, konteyner ichidan `ptrace` umuman chaqirilmaydi"
      - "PID 1 ni kernel himoya qiladi: unga hech qaysi jarayon `ptrace` qila olmaydi"
      - "`CAP_SYS_PTRACE` yo'q yoki seccomp profili `ptrace` ni cheklayapti"
      - "Pod image'ida strace to'liq o'rnatilmagan, shell shu xabarni qaytaradi"
    answer: 2
    explain: "`ptrace(PTRACE_ATTACH)` boshqa jarayonga qilinganda capability yoki oldindan belgilangan munosabat talab qilinadi; konteynerlarda `CAP_SYS_PTRACE` default'da yo'q va runtime'ning seccomp profili ptrace'ni cheklashi mumkin. Yechim: `kubectl debug` bilan ephemeral konteyner (kerakli capability bilan, process namespace'ni ulashib) yoki host'dan kuzatish. strace konteynerda ishlay oladi; o'rnatilmagan bo'lsa `command not found` chiqadi, `Operation not permitted` emas."
  - q: "`strace -T` chiqishida `connect(5<TCP:...>, {sin_port=htons(5432), ...}, 16) = 0 <3.004211>` va undan keyin darhol `read(...)`. Nima haqida aytadi?"
    options:
      - "`connect` 3 soniya olgan: ulanish o'rnatilishi sekin"
      - "`<3.004211>` qaytgan socket'ning ichki identifikator raqami"
      - "PostgreSQL so'rov javobini 3 soniya davomida yuborib bo'lgan"
      - "Ilova `connect` dan oldin 3 soniya CPU'da hisob qilgan"
    answer: 0
    explain: "`-T` har syscall'ning bajarilish vaqtini soniyada ko'rsatadi. Bloklanuvchi `connect` ichidagi 3.0 s ulanish o'rnatilishiga ketgan (3-way handshake'da SYN qayta yuborilishi). Bu CPU vaqti emas (syscall ichida jarayon uxlab turadi) va server javobi ham emas, chunki `read` alohida syscall."
  - q: "`read(3, \"\", 1024) = 0` satrini qanday o'qiysiz?"
    options:
      - "Xato: fayl bo'sh bo'lmasligi kerak edi, errno o'rniga 0 qaytgan"
      - "fd 3 allaqachon yopilgan, shuning uchun kernel hech narsa bermagan"
      - "Ma'lumot hali kelmagan: keyinroq `read` ni qayta chaqirish kerak"
      - "EOF: oqim tugagan, bu xato emas (xato bo'lsa `-1` va errno qaytadi)"
    answer: 3
    explain: "`read` ning 0 qaytarishi EOF belgisi. Xato holati `= -1 ERRNO`. Yopilgan fd `EBADF` bilan -1 beradi. 1024 - so'ralgan maksimal uzunlik, haqiqatda o'qilgan emas (qiymat `=` dan keyin turadi)."
  - q: "Qaysi buyruq production Node.js jarayonining nima uchun ishlamayotganini tez ko'rsatadi va xavfliligi kamroq: tugallanmagan, faqat xatolarni chiqaradi?"
    options:
      - "`strace -f -p PID -o /tmp/s.txt` bilan hamma syscall'ni faylga yozib, keyin qidirish"
      - "`timeout 10 strace -f -p PID -e trace=%file,%network -e status=failed`"
      - "`strace -c -f -p PID` ni 10 daqiqa ishlatib, xatolar jadvalini oxirida o'qish"
      - "`gdb -p PID` bilan jarayonni to'xtatib, `errno` qiymatini qo'lda ko'rib chiqish"
    answer: 1
    explain: "Production'da strace jarayonni sekinlashtiradi, shuning uchun filtr (`-e trace=` toifalari va `-e status=failed`) va qisqa oyna (`timeout 10`) bilan ishlatiladi. Hammasini faylga yozish yuk va disk narxi bilan xavfli. `-c` ni uzoq ishlatish ham sekinlashtiradi va natijani faqat oxirida, jamlanma holda beradi. `gdb -p` jarayonni to'xtatib qo'yadi."
task:
  title: "strace -T chiqishidan syscall jadvali"
  prompt: |
    `summarize(text)` funksiyasini yozing. `text` - `strace -T` chiqishi (har qator `nom(argumentlar) = qaytish [ERRNO (izoh)] <vaqt>`). Funksiya `strace -c` ga o'xshash jadval satrlarini qaytaradi: `{ name, calls, errors, seconds }`.

    Qoidalar:

    1. Syscall nomi qatorning boshidan birinchi `(` gacha. `+++ exited ...` va `--- SIGxxx ...` qatorlarini e'tiborsiz qoldiring.
    2. Xato - qaytish qiymati `-1` bo'lgan qator (`= -1 ENOENT ...`).
    3. `seconds` - qator oxiridagi `<...>` vaqtlar yig'indisi (soniya). Oxirida `<...>` bo'lmagan qatorlar soni va xatolarga hisoblanadi, lekin vaqtga 0 qo'shadi.
    4. Natija `seconds` bo'yicha kamayish tartibida (teng bo'lsa `calls` bo'yicha kamayish).
    5. `seconds` ni 6 xona aniqlikda yaxlitlang (`Number(x.toFixed(6))`).

    Ko'p qatorli argumentlar (kernel buferi chiqishi `write(...` dan keyin yangi qatorda) bo'lmagan oddiy holat deb oling.
  lang: ts
  starter: |
    type Row = { name: string; calls: number; errors: number; seconds: number };

    function summarize(text: string): Row[] {
      const acc = new Map<string, Row>();
      for (const line of text.split("\n")) {
        const m = line.match(/^([a-z_0-9]+)\(/);
        if (!m) continue; // +++ exited, --- SIGCHLD
        const name = m[1];
        const row = acc.get(name) ?? { name, calls: 0, errors: 0, seconds: 0 };
        row.calls++;
        // TODO: xatolarni (= -1) va <vaqt> ni hisoblang
        acc.set(name, row);
      }
      // TODO: seconds bo'yicha kamayish, keyin calls bo'yicha kamayish tartibida qaytaring
      return [...acc.values()];
    }

    const sample = [
      'access("/etc/ld.so.preload", R_OK)      = -1 ENOENT (No such file or directory) <0.000022>',
      'openat(AT_FDCWD, "/etc/ld.so.cache", O_RDONLY|O_CLOEXEC) = 3 <0.000021>',
      'read(3, "nodev\\tsysfs\\n"..., 1024) = 351 <0.000030>',
      'read(3, "", 1024)                       = 0 <0.000018>',
      "+++ exited with 2 +++",
    ].join("\n");
    console.log(summarize(sample));
  solution: |
    type Row = { name: string; calls: number; errors: number; seconds: number };

    function summarize(text: string): Row[] {
      const acc = new Map<string, Row>();
      for (const line of text.split("\n")) {
        const m = line.match(/^([a-z_0-9]+)\(/);
        if (!m) continue; // +++ exited, --- SIGCHLD
        const name = m[1];
        const row = acc.get(name) ?? { name, calls: 0, errors: 0, seconds: 0 };
        row.calls++;
        if (/\)\s+= -1(\s|$)/.test(line)) row.errors++;
        const t = line.match(/<(\d+\.\d+)>\s*$/);
        if (t) row.seconds += Number(t[1]);
        acc.set(name, row);
      }
      return [...acc.values()]
        .map((r) => ({ ...r, seconds: Number(r.seconds.toFixed(6)) }))
        .sort((a, b) => b.seconds - a.seconds || b.calls - a.calls);
    }

    const sample = [
      'access("/etc/ld.so.preload", R_OK)      = -1 ENOENT (No such file or directory) <0.000022>',
      'openat(AT_FDCWD, "/etc/ld.so.cache", O_RDONLY|O_CLOEXEC) = 3 <0.000021>',
      'read(3, "nodev\\tsysfs\\n"..., 1024) = 351 <0.000030>',
      'read(3, "", 1024)                       = 0 <0.000018>',
      "+++ exited with 2 +++",
    ].join("\n");
    console.log(summarize(sample));
  solutionNotes: |
    - Nom regex'i `^([a-z_0-9]+)\(` bilan qatorning boshidan olinadi; `+++` va `---` bilan boshlanadigan qatorlar mos kelmaydi va tashlanadi.
    - Xato belgisi `) = -1`: qaytish qiymatidan oldingi `)` argumentlarning yopilishi. Shunchaki `-1` ni qidirish xato bo'lardi, chunki argumentlarda ham `-1` (masalan `AT_FDCWD` yoki `mmap(..., -1, 0)`) uchrashi mumkin.
    - Vaqt faqat qator oxiridagi `<...>` dan olinadi; argument ichidagi `<` belgilari (masalan `<TCP:[...]>` yoki `<pipe:[...]>`) ga qo'shilmaydi, chunki regex qator oxiriga bog'langan va faqat raqamni qabul qiladi.
    - Floating point yig'indisini `toFixed(6)` bilan yaxlitlash `0.1 + 0.2` kabi xatolardan saqlaydi. Tartiblashda teng vaqtda `calls` bo'yicha kamayish ishlatiladi.
  checklist:
    - "Nom qator boshidan birinchi `(` gacha olinadi, `+++` va `---` qatorlari tashlanadi"
    - "Xato `) = -1` bo'yicha aniqlanadi, argumentlardagi `-1` hisoblanmaydi"
    - "`<vaqt>` faqat qator oxiridan olinadi va yig'iladi"
    - "Natija `seconds` bo'yicha, teng bo'lsa `calls` bo'yicha kamayish tartibida"
---

## Muammo

Node.js servisingiz ishga tushadi, port ochiladi, lekin barcha so'rovlarda default sozlama bilan javob beradi: konfiguratsiya o'qilmagandek. Log'da xato yo'q: kod `try { readFileSync(...) } catch {}` bilan fayl yo'qligini yutib yuborgan. Boshqa kuni jarayon "osilib" qoladi: CPU bo'sh, log jim, `top`da holat `S`. Yoki `Error: connect ECONNREFUSED` ni ko'rasiz, lekin qaysi manzilga ulanishga urinayotganini kod ichidan topa olmaysiz, chunki manzil uchta konfiguratsiya qatlamidan yig'iladi.

Bu uchala holatda ham ilova ichida emas, ilova va kernel chegarasida nima bo'layotganini ko'rish kerak. Ilova faylni ochish, tarmoqqa ulanish, ma'lumot o'qish yoki uxlash uchun faqat system call'lar (4-dars) orqali kernel'ga murojaat qiladi. Shu sabab "jarayon aslida nima qilayotgan edi" savoliga eng to'g'ri javob syscall oqimidir: qaysi fayl ochildi va yo'qmi, qaysi manzilga `connect` qilindi, qaysi syscall'da jarayon bloklanib qoldi. `strace` shuni ko'rsatadi, ilova kodini o'zgartirmasdan va qayta ishga tushirmasdan.

## Asosiy g'oya

### strace qanday ishlaydi

`strace` - `ptrace(2)` system call'i ustida qurilgan foydalanuvchi dasturi. U `PTRACE_SEIZE` yoki `PTRACE_ATTACH` bilan jarayonni (tracee) o'ziga bog'laydi, so'ng `PTRACE_SYSCALL` bilan uni "keyingi syscall'ning kirishida yoki chiqishida to'xtaguncha" ishga tushiradi. Har syscall uchun tracee ikki marta to'xtaydi: kirishda (strace registrlardan syscall raqami va argumentlarni, kerak bo'lsa tracee xotirasidan satrlarni o'qiydi) va chiqishda (qaytish qiymati va errno). Har to'xtash tracer'ga signal beradi, tracer ishlov berib, tracee'ni yana ishga tushiradi.

```mermaid
sequenceDiagram
    participant T as Tracee (node)
    participant K as Kernel
    participant S as strace
    S->>K: ptrace(PTRACE_SYSCALL, pid)
    T->>K: syscall openat(...)
    K-->>S: tracee to'xtadi (syscall-enter-stop)
    S->>K: registrlar va argument satrlarini o'qiydi
    S->>K: ptrace(PTRACE_SYSCALL, pid)
    K->>K: openat bajariladi
    K-->>S: tracee to'xtadi (syscall-exit-stop)
    S->>K: qaytish qiymati va errno'ni o'qiydi
    S->>K: ptrace(PTRACE_SYSCALL, pid)
    K-->>T: -1, errno=ENOENT
```

Bu dizaynning ikkita oqibati bor. Birinchi: strace ilovaga hech narsa o'zgartirishni talab qilmaydi, har qanday dasturni (Node, Python, C, Go) kuzata oladi. Ikkinchi: har syscall'ga ikkita to'xtash va tracer'ga ikki o'tish qo'shiladi, shuning uchun syscall-intensiv dastur keskin sekinlashadi (quyida o'lchanadi). Va bitta jarayonni bir vaqtda faqat bitta tracer kuzata oladi: gdb bilan strace'ni bir vaqtda ulab bo'lmaydi (ptrace `EPERM` beradi, chunki jarayon allaqachon kuzatilmoqda).

### Satr formati

Har satr bitta syscall: `nom(argumentlar) = qaytish`. Xato bo'lsa qaytish `-1`, undan keyin errno nomi va izoh keladi (`man 3 errno` dagi ro'yxat).

```text
openat(AT_FDCWD, "/etc/app.json", O_RDONLY|O_CLOEXEC) = -1 ENOENT (No such file or directory) <0.000022>
```

Bu yerda `openat` - syscall, `AT_FDCWD` - joriy katalogga nisbatan yo'l, `O_RDONLY|O_CLOEXEC` - flag'lar (strace raqamlarni nomlarga aylantiradi), `-1 ENOENT` - xato, `<0.000022>` esa `-T` bilan qo'shiladigan syscall ichida o'tgan vaqt. Muvaffaqiyatda qiymat natija: `openat` yangi fd raqami, `read` o'qilgan baytlar soni, `0` esa `read` uchun EOF.

### Asosiy flag'lar

| Flag | Vazifasi |
|---|---|
| `-f` | `fork`, `clone` bilan yaratilgan bolalar va thread'larni ham kuzatadi (Node.js'da libuv thread'lari uchun shart) |
| `-p PID` | ishlab turgan jarayonga ulanadi (bir nechta `-p` mumkin) |
| `-e trace=...` | faqat tanlangan syscall yoki toifalar: `openat`, `%file`, `%network`, `%process`, `%desc` |
| `-e status=failed` (yoki `-Z`) | faqat xato bilan tugagan syscall'larni ko'rsatadi |
| `-T` | har syscall ichida o'tgan vaqt `<...>` |
| `-tt`, `-r` | mutlaq (mikrosoniya) yoki oldingi syscall'ga nisbatan vaqt tamg'asi |
| `-c` | chiqarish o'rniga yakuniy jadval: soni, xatolar, vaqt |
| `-y`, `-yy` | fd raqami yoniga fayl yo'li yoki soket manzilini qo'shadi |
| `-s N` | ko'rsatiladigan satr uzunligi (default 32 bayt, qisqa kesadi) |
| `-o fayl` | chiqishni faylga yozadi (stderr'ni buzmaydi) |
| `--seccomp-bpf` | faqat `-e trace=` dagi syscall'larda to'xtaydi (narxni kamaytiradi) |

## Chuqurroq: narxi, huquqlar va tuzoqlar

### Narxni o'lchaymiz

Syscall-intensiv ish: `dd` 1 baytlik bloklar bilan 200 000 marta `read` va `write` qiladi, ya'ni 400 000 dan ortiq syscall.

```bash
dd if=/dev/zero of=/dev/null bs=1 count=200000
strace -f -o /dev/null dd if=/dev/zero of=/dev/null bs=1 count=200000
```

```text
200000 bytes (200 kB, 195 KiB) copied, 0.0342587 s, 5.8 MB/s
200000 bytes (200 kB, 195 KiB) copied, 10.3453 s, 19.3 kB/s
```

Oddiy `dd` 0.034 s, strace ostida 10.3 s: 300 baravar atrofida sekin. `time` ning o'lchovi bo'yicha 10.35 s ning 8.3 s i `sys` vaqti, ya'ni ptrace to'xtashlari va tracer'ga o'tishlar kernel ichida sarflangan. Faqat bitta syscall kuzatilsa nima o'zgaradi?

```bash
strace -f -e trace=openat -o /dev/null dd if=/dev/zero of=/dev/null bs=1 count=200000
strace -f --seccomp-bpf -e trace=openat -o /dev/null dd if=/dev/zero of=/dev/null bs=1 count=200000
```

```text
200000 bytes (200 kB, 195 KiB) copied, 5.97524 s, 33.5 kB/s
200000 bytes (200 kB, 195 KiB) copied, 0.0403339 s, 5.0 MB/s
```

`-e trace=openat` natijani filtrlaydi, lekin tracee baribir har syscall'da to'xtaydi: 5.98 s. `--seccomp-bpf` bilan strace kernel'ga seccomp filtri o'rnatadi (`PTRACE_O_TRACESECCOMP`, 90-darsda ko'rilgan seccomp): faqat `openat` da tracer uyg'otiladi, qolgan 400 ming syscall to'xtamaydi va ish 0.040 s da tugaydi. Xulosa: `-e trace=` ni chiqishni qisqartirish uchun emas, narxni kamaytirish uchun ham ishlatish uchun `--seccomp-bpf` kerak. Production'da jarayon sekinlashishining sababi shu.

### Ruxsatlar: kim kimni kuzata oladi

Boshqa jarayonga ulanish `ptrace` huquqini talab qiladi. Root bo'lmagan foydalanuvchi o'z jarayonlarini ham, Yama LSM yoqilgan tizimlarda (`/proc/sys/kernel/yama/ptrace_scope`, default 1) faqat o'z avlodlarini kuzatadi, boshqasi uchun `CAP_SYS_PTRACE` kerak. Bu muhitda Yama yo'q, shuning uchun fayl ham yo'q. Konteynerda `CAP_SYS_PTRACE` default'da berilmaydi va runtime'ning seccomp profili `ptrace` ni cheklashi mumkin, shu sabab `strace -p 1` `Operation not permitted` beradi. Kubernetes'da yechim: `kubectl debug` bilan ephemeral konteyner (process namespace'ni ulashib, kerakli capability bilan, 92-93-darslar) yoki host'dan kuzatish.

### Thread'lar va `-c` jadvali

Node.js bitta event loop thread'i bilan birga libuv threadpool (default 4 ta) va V8 yordamchi thread'lariga ega: `strace -p PID` faqat asosiy thread'ni, `strace -f -p PID` hammasini kuzatadi. `-c` jadvali default'da syscall'larda sarflangan tizim vaqtini yig'adi (`-w` devor soati davomiyligini), ko'p thread'li kuzatuvda esa `futex` odatda jadvalni egallab oladi. Real 5 soniyalik o'lchov:

```text
% time     seconds  usecs/call     calls    errors syscall
------ ----------- ----------- --------- --------- ----------------
 99.31    0.173970         883       197        28 futex
  0.34    0.000587          17        34           munmap
  0.18    0.000324           0       695           writev
  0.08    0.000138           0       698           read
  0.04    0.000068           0        96           epoll_pwait
```

Node jarayoni shu paytda 98% CPU'da edi (`pidstat`), `futex` esa 99% "vaqt"ni egallagan: bu thread'lar sinxronizatsiyasi (`futex_wait` va `futex_wake`, 53-darsda futex), foydali ish emas. Haqiqiy ish `read` va `writev` bilan 695-698 ta so'rovga javob, ularning narxi mikrosoniyalarda. CPU esa user space'da sarflanmoqda: syscall tahlili "tor bo'g'in syscall emas" degan xulosani berdi, keyingi qadam profiling (108-dars). `-c` bilan birga `-w` bersangiz, jadval syscall'ning tizim vaqti o'rniga devor soati davomiyligini yig'adi (bloklangan thread'lar kutgan vaqt ham qo'shiladi, `futex` ulushi yanada oshadi), ma'no esa o'zgarmaydi: strace CPU sarfini emas, syscall chegarasini ko'rsatadi.

### Satr uzunligi, `unfinished` va signal'lar

Default'da satrlar 32 baytga qisqartiriladi (`"nodev\tsysfs\nnodev\ttmpfs\npr"...`): to'liq ma'lumot kerak bo'lsa `-s 256`. Ko'p thread'li kuzatuvda bitta syscall `<unfinished ...>` va `<... read resumed>` deb ikki qatorga bo'linadi, chunki boshqa thread orada ishlagan: vaqt tamg'alari (`-tt`) yordam beradi. Signal'lar `--- SIGCHLD {si_signo=SIGCHLD, ...} ---` qatorlari bilan ko'rinadi va ba'zi syscall'lar `-1 EINTR` bilan uziladi (58-dars). Non-blocking soketlarda `EAGAIN` va `EINPROGRESS` odatiy holat, xato emas: `epoll` (77-dars) ularni kutish uchun ishlatadi.

## Misol: yutilgan xatoni topish

Node.js servisi har so'rovda `/etc/l107-app.json` ni o'qishga urinadi va yo'qligini yutib yuboradi (`try/catch`). Servis ishlab turganda `strace` ga ulanamiz va bitta so'rov yuboramiz.

```bash
strace -f -p $SP -tt -e trace=accept4,openat,close
```

```text
26890 17:48:02.291452 accept4(21, NULL, NULL, SOCK_CLOEXEC|SOCK_NONBLOCK) = 22
26890 17:48:02.293966 openat(AT_FDCWD, "/etc/l107-app.json", O_RDONLY|O_CLOEXEC) = -1 ENOENT (No such file or directory)
26890 17:48:02.294497 openat(AT_FDCWD, "/etc/localtime", O_RDONLY|O_CLOEXEC) = 23
26890 17:48:02.294781 close(23)         = 0
26890 17:48:02.297629 close(22)         = 0
```

`accept4` yangi mijoz ulanishini (fd 22) qabul qildi, 2.5 ms keyin servis konfiguratsiya faylini ochmoqchi bo'ldi va `ENOENT` oldi. Ilova hech narsa log qilmadi, lekin kernel bilan muloqot yolg'on gapirmaydi. Faqat xatolarga qiziqsangiz filtr yanada qisqa bo'ladi:

```bash
strace -e trace=%file -e status=failed ls /nonexistent-l107
```

```text
access("/etc/ld.so.preload", R_OK)      = -1 ENOENT (No such file or directory)
statfs("/sys/fs/selinux", 0x7ffc3f859020) = -1 ENOENT (No such file or directory)
statfs("/selinux", 0x7ffc3f859020)      = -1 ENOENT (No such file or directory)
access("/etc/selinux/config", F_OK)     = -1 ENOENT (No such file or directory)
statx(AT_FDCWD, "/nonexistent-l107", AT_STATX_SYNC_AS_STAT|AT_NO_AUTOMOUNT, STATX_MODE, 0x7ffc3f858b00) = -1 ENOENT (No such file or directory)
statx(AT_FDCWD, "/nonexistent-l107", AT_STATX_SYNC_AS_STAT|AT_SYMLINK_NOFOLLOW|AT_NO_AUTOMOUNT, STATX_MODE, 0x7ffc3f858b00) = -1 ENOENT (No such file or directory)
```

Ko'rinib turibdiki, oddiy `ls` ham bir necha `ENOENT` oladi: `/etc/ld.so.preload` va SELinux fayllari bo'lmasligi normal (kutilgan, ixtiyoriy yo'llar), muhim qatorlar oxirgi ikkitasi: foydalanuvchi bergan yo'l. Shuning uchun har `ENOENT` xato emas: ma'noni shu syscall'ning maqsadidan tushunish kerak.

### Laboratoriya: modeldagi syscall log

Laboratoriya kernelida ham syscall oqimi strace uslubida yoziladi (`k.logs`). Bu real `ptrace` emas, deterministik model, lekin satr mantiqi bir xil: nom, argument, natija, errno.

```os run
const fs = new os.fs.FileSystem();
fs.writeFile("/etc.txt", "a");
const k = new os.Kernel({ fs });
k.spawn(function* api(sys) {
  const miss = yield sys.open("/etc/l107-app.json", "r");
  console.log("open natijasi:", miss, sys.errno);
  const f = yield sys.open("/etc.txt", "r");
  const data = yield sys.read(f);
  const eof = yield sys.read(f);
  yield sys.close(f);
  console.log("data:", JSON.stringify(data), "keyingi read:", JSON.stringify(eof));
  return 0;
}, { name: "api" });
k.run();
console.log(k.logs.join("\n"));
```

```text
open natijasi: -1 ENOENT
data: "a" keyingi read: ""
[pid   1] wait() <bloklandi: wait>
[pid   2] open("/etc/l107-app.json", "r") = -1 ENOENT
[pid   2] open("/etc.txt", "r") = 3
[pid   2] read(3) = "a"
[pid   2] read(3) = ""
[pid   2] close(3) = 0
[pid   2] +++ exited with 0 +++
[pid   1] <... wait resumed> = {"pid":2,"code":0}
[pid   1] --- SIGCHLD ---
[pid   1] wait() = -1 ECHILD
[pid   1] pause() <bloklandi: pause>
```

Birinchi `open` `-1` va `ENOENT` bilan tugadi (xuddi real satrdagidek), `read` birinchi chaqiruvda ma'lumot, ikkinchisida bo'sh qatorni qaytardi: bu EOF, ya'ni `read(...) = 0` ning modeldagi ko'rinishi.

Endi real `strace -T` matnini yig'ib `strace -c` ga o'xshash jadval chiqaramiz. Ma'lumot: `ls /nonexistent-l107` ning haqiqiy kuzatuvidan tanlangan qatorlar.

```os run
const text = [
  'access("/etc/ld.so.preload", R_OK)      = -1 ENOENT (No such file or directory) <0.000022>',
  'openat(AT_FDCWD, "/etc/ld.so.cache", O_RDONLY|O_CLOEXEC) = 3 <0.000021>',
  'openat(AT_FDCWD, "/lib/x86_64-linux-gnu/libselinux.so.1", O_RDONLY|O_CLOEXEC) = 3 <0.000022>',
  'read(3, "\\177ELF\\2\\1\\1\\0\\0\\0\\0\\0\\0\\0\\0\\0\\3\\0>\\0\\1\\0\\0\\0\\0\\0\\0\\0\\0\\0\\0\\0"..., 832) = 832 <0.000021>',
  'openat(AT_FDCWD, "/lib/x86_64-linux-gnu/libc.so.6", O_RDONLY|O_CLOEXEC) = 3 <0.000021>',
  'read(3, "\\177ELF\\2\\1\\1\\3\\0\\0\\0\\0\\0\\0\\0\\0\\3\\0>\\0\\1\\0\\0\\0\\220\\243\\2\\0\\0\\0\\0\\0"..., 832) = 832 <0.000020>',
  'openat(AT_FDCWD, "/proc/filesystems", O_RDONLY|O_CLOEXEC) = 3 <0.000025>',
  'read(3, "nodev\\tsysfs\\nnodev\\ttmpfs\\nnodev\\tpr"..., 1024) = 351 <0.000030>',
  'read(3, "", 1024)                       = 0 <0.000018>',
  'access("/etc/selinux/config", F_OK)     = -1 ENOENT (No such file or directory) <0.000024>',
  'statx(AT_FDCWD, "/nonexistent-l107", AT_STATX_SYNC_AS_STAT|AT_NO_AUTOMOUNT, STATX_MODE, 0x7fff57685110) = -1 ENOENT (No such file or directory) <0.000020>',
  "+++ exited with 2 +++",
].join("\n");
const acc = new Map<string, { calls: number; errors: number; sec: number }>();
for (const line of text.split("\n")) {
  const m = line.match(/^([a-z_0-9]+)\(/);
  if (!m) continue;
  const r = acc.get(m[1]) ?? { calls: 0, errors: 0, sec: 0 };
  r.calls++;
  if (/\)\s+= -1\s/.test(line)) r.errors++;
  r.sec += Number(line.match(/<(\d+\.\d+)>\s*$/)?.[1] ?? 0);
  acc.set(m[1], r);
}
const rows = [...acc].map(([name, r]) => ({ name, calls: r.calls, errors: r.errors, usec: Math.round(r.sec * 1e6) }));
rows.sort((a, b) => b.usec - a.usec);
os.table(rows);
```

```text
 name   | calls | errors | usec
--------+-------+--------+------
 openat | 4     | 0      | 89
 read   | 4     | 0      | 89
 access | 2     | 2      | 46
 statx  | 1     | 1      | 20
```

Bu jadval `strace -c` ning kichik nusxasi: eng ko'p vaqt olgan syscall yuqorida, xatolar alohida ustunda. `errors` ustunida `access` ning ikki va `statx` ning bitta `ENOENT` xatosi ko'rinadi: `access` fayllari ixtiyoriy tekshiruv bo'lgani uchun zararsiz, `statx` esa foydalanuvchi bergan yo'lga tegishli.

### Mashq: syscall jadvali

`summarize(text)` funksiyasini yozing: `strace -T` matnidan har syscall uchun chaqiruvlar soni, xatolar va jami vaqtni hisoblab, `seconds` bo'yicha kamayish tartibida qaytaradi. Starter faqat chaqiruvlarni sanaydi.

```os run
type Row = { name: string; calls: number; errors: number; seconds: number };

function summarize(text: string): Row[] {
  const acc = new Map<string, Row>();
  for (const line of text.split("\n")) {
    const m = line.match(/^([a-z_0-9]+)\(/);
    if (!m) continue; // +++ exited, --- SIGCHLD
    const name = m[1];
    const row = acc.get(name) ?? { name, calls: 0, errors: 0, seconds: 0 };
    row.calls++;
    // TODO: xatolarni (= -1) va <vaqt> ni hisoblang
    acc.set(name, row);
  }
  // TODO: seconds bo'yicha kamayish, keyin calls bo'yicha kamayish tartibida qaytaring
  return [...acc.values()];
}

const sample = [
  'access("/etc/ld.so.preload", R_OK)      = -1 ENOENT (No such file or directory) <0.000022>',
  'openat(AT_FDCWD, "/etc/ld.so.cache", O_RDONLY|O_CLOEXEC) = 3 <0.000021>',
  'read(3, "nodev\\tsysfs\\n"..., 1024) = 351 <0.000030>',
  'read(3, "", 1024)                       = 0 <0.000018>',
  "+++ exited with 2 +++",
].join("\n");
console.log(summarize(sample));
```

```os test
const t1 = [
  'openat(AT_FDCWD, "/a", O_RDONLY) = -1 ENOENT (No such file or directory) <0.000100>',
  'openat(AT_FDCWD, "/b", O_RDONLY) = 3 <0.000050>',
  'read(3, "x", 1) = 1 <0.000400>',
  'read(3, "", 1) = 0 <0.000010>',
  "--- SIGCHLD {si_signo=SIGCHLD} ---",
  "+++ exited with 0 +++",
].join("\n");
const t2 = [
  'connect(5<TCP:[1]>, {sa_family=AF_INET, sin_port=htons(5432)}, 16) = -1 EINPROGRESS (Operation now in progress) <0.000030>',
  'mmap(NULL, 4096, PROT_READ, MAP_PRIVATE, -1, 0) = 0x7f0000 <0.000005>',
  'epoll_wait(4, [], 1024, 100) = 0 <0.100200>',
  'write(1, "x", 1) = 1',
].join("\n");
const by = (rows: ReturnType<typeof summarize>, n: string) => rows.find((r) => r.name === n)!;
check("syscall'lar soni: openat 2, read 2", () => by(summarize(t1), "openat").calls === 2 && by(summarize(t1), "read").calls === 2);
check("xato faqat '= -1' bo'yicha: openat 1 ta xato, read 0", () => by(summarize(t1), "openat").errors === 1 && by(summarize(t1), "read").errors === 0);
check("vaqt yig'iladi: read 0.00041, openat 0.00015", () => by(summarize(t1), "read").seconds === 0.00041 && by(summarize(t1), "openat").seconds === 0.00015);
check("tartib: seconds kamayishi (read birinchi)", () => summarize(t1)[0].name === "read");
check("argumentdagi -1 xato emas (mmap), <TCP:[1]> vaqtga aralashmaydi", () => by(summarize(t2), "mmap").errors === 0 && by(summarize(t2), "connect").seconds === 0.00003);
check("vaqti yo'q qator hisoblanadi, lekin 0 qo'shadi; epoll_wait birinchi", () => by(summarize(t2), "write").calls === 1 && by(summarize(t2), "write").seconds === 0 && summarize(t2)[0].name === "epoll_wait");
```

Starter xatolar va vaqtni hisoblamaydi va tartiblamaydi. Xato belgisi uchun `) = -1` ni qidiring (faqat `-1` emas), vaqt uchun qator oxiriga bog'langan `<raqam>` regex'idan foydalaning.

## Qachon qo'llamaslik kerak

- **Yuqori yuklangan production jarayon.** Yuqorida 300 baravar sekinlashish o'lchandi. Filtrsiz `strace -p` real trafikdagi servisni to'xtatib qo'yishi mumkin. Agar strace kerak bo'lsa: `--seccomp-bpf` va tor `-e trace=` bilan, qisqa oyna (`timeout 10`), yoki to'g'ridan-to'g'ri eBPF (109-dars) kabi kam yuklovchi vosita.
- **CPU-bound muammo.** Jarayon user space'da hisoblash bilan band bo'lsa, syscall'lar kam va strace deyarli hech narsa ko'rsatmaydi (yuqoridagi `-c` jadvali shu holat). Profiling kerak: `perf` va flame graph (108-dars).
- **Vaqtni aniq o'lchash.** strace'ning o'zi vaqtni buzadi: `<...>` qiymatlari kuzatuv narxini ham o'z ichiga oladi va jarayonlar orasidagi vaqt munosabatlari o'zgaradi (race condition yo'qolishi yoki paydo bo'lishi mumkin). Aniq latency uchun tracepoint'li eBPF yoki `perf trace` ishonchliroq.
- **Himoyalangan muhit.** seccomp profili `ptrace` ni taqiqlagan yoki `CAP_SYS_PTRACE` olib tashlangan konteynerda strace ishlamaydi. Xavfsizlik chegarasini uni yoqish uchun bo'shatishdan oldin boshqa yo'lni (ephemeral debug konteyner, host'dan kuzatish) ko'ring.
- **Faqat natijaga qarab xulosa.** Har `ENOENT` yoki `EAGAIN` xato emas: loader kutilgan joylardan fayl qidiradi, non-blocking I/O `EAGAIN` ni normal kutish sifatida ishlatadi. Syscall'ning maqsadiga qarang.

## Production'da

- **Xato syscall'lar.** `strace -f -p PID -e trace=%file,%network -e status=failed -tt -o /tmp/s.txt` qisqa vaqtga: qaysi fayl yoki manzil yo'qligini va qaysi `connect` rad etilganini topadi.
- **Sekin syscall.** `-T` bilan va `-tt` bilan, so'ng `awk` yoki `sort -t'<' -k2 -nr | head` bilan eng uzun vaqtli qatorlarni ajrating. 100 ms dan oshgan `fsync`, `connect`, `read` odatiy gunohkorlar.
- **Jarayon osilib qolgan.** `strace -p PID` hech narsa chiqarmasa, jarayon bitta syscall'da bloklangan: oxirgi qator qaysi syscall'da turganini ko'rsatadi (`futex(...)`, `epoll_wait(...)`, `read(0, ...`). `cat /proc/PID/wchan` va `/proc/PID/stack` (root) kernel tomondagi sababni to'ldiradi.
- **Konteyner va Kubernetes.** `kubectl debug -it pod --image=... --target=app --profile=sysadmin` bilan ephemeral konteyner, `strace -f -p 1` shu pod'ning PID namespace'ida. Runtime default seccomp profili `ptrace` ni cheklagan bo'lsa, uni vaqtincha o'zgartirishdan avval host'dagi `strace -p` ni sinab ko'ring.
- **Ishga tushishni kuzatish.** Servis start paytida yiqilsa: `strace -f -tt -e trace=%file,%network,%process -o start.txt node app.js`. Xato oxirgi qatorlarda bo'ladi.
- **Mavjud alternativalar.** `ltrace` (kutubxona chaqiruvlari), `perf trace` (kam yuk bilan syscall'lar), `bpftrace` (109-dars) syscall bo'yicha gistogrammalar uchun.

## Xulosa

- strace `ptrace` orqali tracee'ni har syscall'ning kirishi va chiqishida to'xtatadi, shuning uchun ilova kodini o'zgartirmasdan syscall oqimini ko'rsatadi, lekin jiddiy sekinlashtiradi: bu muhitda `dd` bilan 0.034 s o'rniga 10.3 s.
- `-e trace=` yolg'iz narxni kamaytirmaydi (5.98 s); `--seccomp-bpf` bilan faqat tanlangan syscall'larda to'xtaydi (0.040 s).
- Satrni o'qish: `nom(args) = qaytish`, xato `= -1 ERRNO`, `read = 0` EOF, `<...>` syscall ichida o'tgan vaqt. `ENOENT` va `EAGAIN` har doim ham xato emas.
- `-f -p PID -e status=failed -e trace=%file,%network` ilova yutgan xatolarni ko'rsatadi; `-T` va `-tt` sekin syscall'larni topadi.
- `-c` jadvalini ehtiyotkorlik bilan o'qing: ko'p thread'li kuzatuvda `futex` sinxronizatsiyasi jadvalni egallaydi, CPU-bound dasturda esa syscall'lar tor bo'g'in emas. Bunday holda keyingi vosita profiling.
- Boshqa jarayonga ulanish `ptrace` huquqini talab qiladi: konteynerda `CAP_SYS_PTRACE` va seccomp profili, host'da Yama `ptrace_scope` ni tekshiring.
