---
n: 65
slug: open-file
title: "fd jadvali, open file description va offset"
summary: "File descriptor oddiy son bo'lib ko'rinadi, lekin uning ortida uch daraja turadi: jarayonning fd jadvali, tizim bo'yicha umumiy open file description (offset va status flag'lar shu yerda) va inode. open() har safar yangi description yaratadi, dup() va fork() esa mavjudini bo'lishadi. Darsda C dasturi va /proc/PID/fdinfo bilan offset bo'lishishi o'lchanadi, ikkita jarayon bitta logga alohida open bilan yozganda faylning yarmi yo'qolishi ko'rsatiladi, cmd 2>&1 > f tartibi strace bilan ochiladi, EMFILE va Node.js jarayonining fd'lari ko'riladi. Laboratoriyada Kernel modelida fork, dup, dup2 va O_APPEND sinaladi."
duration: 55
sources:
  - id: man-open
    note: "open(2): open file description (NOTES), O_APPEND atomikligi, O_CLOEXEC va eng kichik bo'sh fd qoidasi"
  - id: man-dup
    note: "dup(2), dup2(2), dup3(2): bir xil description'ni bo'lishish, FD_CLOEXEC har fd'ga alohida"
  - id: man-lseek
    note: "lseek(2): offset, SEEK_END, fayl oxiridan keyingi offset va teshiklar"
  - id: tlpi
    note: "5-bob: File I/O: Further Details (fd, open file description, i-node orasidagi munosabat)"
quiz:
  - q: "Skriptda `cmd 2>&1 > out.txt` yozilgan. `cmd` xato xabarini stderr'ga chiqaradi. Xabar qayerga tushadi?"
    options:
      - "`out.txt` ga: `2>&1` stderr'ni stdout bilan birga faylga ergashtirib boradi"
      - "Hech qayerga: `2>&1` va `>` birga kelsa, shell ikkala oqimni ham yopib qo'yadi"
      - "Terminalga: `2>&1` paytida stdout hali terminal edi, faylga faqat stdout o'tadi"
      - "`out.txt` ga, lekin ikki oqim alohida offset bilan bir-birining ustiga yozadi"
    answer: 2
    explain: "Redirect'lar chapdan o'ngga bajariladi. Avval `dup2(1, 2)`: fd 2 stdout'ning o'sha paytdagi description'iga (terminal) ko'rsatadi. Keyin `dup2(fd_of_out_txt, 1)` faqat fd 1 ni almashtiradi, fd 2 esa terminalda qoladi. Fayl uchun to'g'ri tartib `> out.txt 2>&1`. Darsdagi strace buni dup2 qatorlari tartibida ko'rsatadi."
  - q: "Ikki worker jarayoni har biri `/var/log/app.log` ni alohida `open(path, O_WRONLY)` bilan ochib, 20 000 tadan 16 baytlik satr yozdi. Fayl 320 000 bayt, kutilgan esa 640 000. Sabab?"
    options:
      - "Har `open` o'z offset'ini 0 dan boshlaydi: jarayonlar bir-birining ustiga yozdi"
      - "Disk to'lib qolgan: yozuvlarning yarmi `ENOSPC` bilan jimgina yo'qolib ketgan"
      - "Har bir `write` chaqiruvi 16 baytning faqat 8 baytini yozib, qolganini tashlagan"
      - "Kernel bitta faylga ikkinchi jarayonning parallel yozuvlarini tashlab yuborgan"
    answer: 0
    explain: "Alohida `open` yangi open file description yaratadi va uning offset'i 0 dan boshlanadi. Ikkala jarayon bir xil 320 000 baytlik oraliqni yozadi, shuning uchun fayl yarim hajmda va satrlar aralash. Yechim: `O_APPEND` (har `write` oldidan offset atomik ravishda fayl oxiriga qo'yiladi) yoki fork'dan oldin ochilgan umumiy description. `ENOSPC` xato qaytargan bo'lardi, kernel esa hech narsani tashlamaydi."
  - q: "Ota jarayon fd 3 ni ochib, `fork()` qildi. Bola fd 3 dan 4 bayt o'qidi (`ABCD`). Ota ham fd 3 dan 4 bayt o'qiganda nima oladi?"
    options:
      - "`ABCD`: `fork` har jarayonga alohida offset beradi, ota faylni boshidan o'qiydi"
      - "`EFGH`: ikkala fd bitta open file description'ga ko'rsatadi, offset umumiy"
      - "`EBADF` xatosi: bola o'qigandan keyin kernel otadagi fd'ni yopib qo'yadi"
      - "Bo'sh satr: bola birinchi o'qishdayoq faylni oxirigacha tugatib qo'ygan"
    answer: 1
    explain: "`fork()` fd jadvalini nusxalaydi, lekin description'larni emas: ikkala jadval bir xil obyektga ko'rsatadi. Offset description'da turadi, shuning uchun bola surgan offsetdan ota davom etadi. Shu sababli ota-bola umumiy log ochiq bo'lsa, yozuvlar bir-birini bosmaydi. Har jarayon o'z offset'ini xohlasa, ularning har biri `open` ni o'zi chaqirishi kerak."
  - q: "`bash` da `exec 3< data.txt; read -N 6 x <&3` dan keyin `cat <&3` faylni 7-baytdan chiqaradi, `cat /proc/$$/fd/3` esa boshidan. Nega?"
    options:
      - "`/proc` ichidagi har qanday fayl offset'ni e'tiborsiz qoldirib, boshidan o'qiladi"
      - "`<&3` offset'ni bo'lishadi, `/proc` yo'li esa faylni offset 0 bilan yangidan ochadi"
      - "`cat` ga yo'l argument qilib berilsa, u avval `lseek` bilan offset'ni 0 ga qaytaradi"
      - "`read -N` offset'ni surmaydi, 7-baytdan chiqishiga `<&3` ning o'zi sabab bo'ladi"
    answer: 1
    explain: "`/proc/PID/fd/N` magic link: uni ochish yo'l orqali yangi `open` chaqiradi va yangi open file description yaratadi (faylning o'zi bir xil, offset alohida). `<&3` esa fd 3 ni stdin ga `dup2` qiladi va description umumiy qoladi. `read -N 6` offset'ni 6 ga surgan edi (fdinfo `pos: 6`)."
  - q: "Node.js servisi `EMFILE: too many open files` bilan yiqildi. `ls /proc/PID/fd | wc -l` 1020, `ulimit -n` 1024. Eng to'g'ri birinchi qadam?"
    options:
      - "`fs.file-max` ni oshirish: `EMFILE` tizim bo'yicha fayl jadvali to'lganini bildiradi"
      - "Servisni 4 ta jarayonga bo'lish: har jarayonga yukning chorak qismi to'g'ri keladi"
      - "`/proc/PID/fd` dan nima oqayotganini topish, limitni faqat shundan keyin oshirish"
      - "Kernel'ni qayta yuklash: yopilgan fd'lar kernel jadvalida osilib qolgan bo'lishi mumkin"
    answer: 2
    explain: "`EMFILE` jarayonning `RLIMIT_NOFILE` chegarasi (per-process) tugagani, tizim chegarasi (`fs.file-max`, xato `ENFILE`) emas. 1020 ga yaqin fd odatda oqish belgisi: avval `ls -l /proc/PID/fd | sort | uniq -c` bilan qaysi turdagi fd ko'payayotganini ko'ring. Faqat chegarani oshirish oqishni yashiradi. Node.js'ning o'zi ham boshida o'nlab fd (epoll, pipe, eventfd) ushlab turadi."
  - q: "Parent jarayon `fcntl(fd, F_SETFL, O_NONBLOCK)` chaqirdi, keyin fd'ni `dup()` qildi va `fork()` qildi. Qaysi fd'lar non-blocking bo'ladi?"
    options:
      - "Faqat asl fd: `dup` va `fork` yaratgan nusxalar flag'siz, blocking holatda boshlanadi"
      - "Faqat boladagi nusxalar: `fork` flag'ni ko'chiradi, otadagisi esa o'zgarmay qoladi"
      - "Faqat `dup` bergan yangi fd: flag aynan nusxa olish paytida kuchga kiradi"
      - "Hammasi: `O_NONBLOCK` umumiy open file description'da turadi, fd'da emas"
    answer: 3
    explain: "File status flag'lar (`O_APPEND`, `O_NONBLOCK`) description'ga tegishli va `dup`/`fork` orqali bo'lishiladi. Shu sababli terminalga ulangan umumiy stdout'ni non-blocking qilgan dastur shell va boshqa dasturlarni buzishi mumkin. `FD_CLOEXEC` (`dup(2)`) esa fd yozuvining flag'i: `dup` nusxasida o'chirilgan holda boshlanadi."
task:
  title: "fd jadvali va open file description modeli"
  prompt: |
    `simulate(script, sizes)` funksiyasini to'ldiring. U bitta jarayonning fd jadvalini va open file description'larini modellaydi. fd'lar 3 dan boshlanadi (0-2 modelga kirmaydi). `sizes` - fayl yo'lidan hajmga xarita.

    Buyruqlar (har biri bitta satr):

    - `open PATH`: eng kichik bo'sh fd'ga yangi description (offset 0);
    - `dup FD`: eng kichik bo'sh fd'ga `FD` bilan bir xil description;
    - `dup2 OLD NEW`: `NEW` fd'ni `OLD` ning description'iga ko'rsatadi (`NEW` band bo'lsa avval yopiladi, `OLD` = `NEW` bo'lsa hech narsa o'zgarmaydi);
    - `close FD`: faqat shu fd o'chadi, description boshqa fd'larda saqlanadi;
    - `read FD N`: description offset'i `N` ga oshadi, lekin fayl hajmidan oshmaydi;
    - `seek FD OFF`: description offset'i `OFF` ga o'rnatiladi.

    Mavjud bo'lmagan fd bilan buyruqlar e'tiborga olinmaydi. Natija: oxirgi holatda hamma ochiq fd'lar `{ fd, path, offset }` ko'rinishida, fd bo'yicha o'sish tartibida.
  lang: ts
  starter: |
    type Row = { fd: number; path: string; offset: number };

    function simulate(script: string[], sizes: Record<string, number>): Row[] {
      type Ofd = { path: string; offset: number };
      const table = new Map<number, Ofd>();
      const lowestFree = () => {
        let fd = 3;
        while (table.has(fd)) fd++;
        return fd;
      };
      for (const line of script) {
        const [op, ...a] = line.split(" ");
        if (op === "open") table.set(lowestFree(), { path: a[0], offset: 0 });
        // TODO: dup FD, dup2 OLD NEW, close FD, read FD N (offset hajmdan oshmaydi), seek FD OFF
      }
      return [...table.entries()].sort((x, y) => x[0] - y[0]).map(([fd, o]) => ({ fd, path: o.path, offset: o.offset }));
    }

    const rows = simulate(["open /a", "dup 3", "open /a", "read 3 4", "read 5 2"], { "/a": 10 });
    console.log(rows);
  solution: |
    type Row = { fd: number; path: string; offset: number };

    function simulate(script: string[], sizes: Record<string, number>): Row[] {
      type Ofd = { path: string; offset: number };
      const table = new Map<number, Ofd>();
      const lowestFree = () => {
        let fd = 3;
        while (table.has(fd)) fd++;
        return fd;
      };
      for (const line of script) {
        const [op, ...a] = line.split(" ");
        const n = a.map(Number);
        if (op === "open") table.set(lowestFree(), { path: a[0], offset: 0 });
        else if (op === "dup") {
          const o = table.get(n[0]);
          if (o) table.set(lowestFree(), o);
        } else if (op === "dup2") {
          const o = table.get(n[0]);
          if (o && n[0] !== n[1]) table.set(n[1], o);
        } else if (op === "close") table.delete(n[0]);
        else if (op === "read") {
          const o = table.get(n[0]);
          if (o) o.offset = Math.min(o.offset + n[1], sizes[o.path] ?? 0);
        } else if (op === "seek") {
          const o = table.get(n[0]);
          if (o) o.offset = n[1];
        }
      }
      return [...table.entries()].sort((x, y) => x[0] - y[0]).map(([fd, o]) => ({ fd, path: o.path, offset: o.offset }));
    }

    const rows = simulate(["open /a", "dup 3", "open /a", "read 3 4", "read 5 2"], { "/a": 10 });
    console.log(rows);
  solutionNotes: |
    - Jadvalning qiymati description obyektining o'ziga ko'rsatkich (`Map` ichida bir xil `Ofd` obyekti): `dup` va `dup2` yangi obyekt yaratmaydi, shu sababli offset avtomatik umumiy bo'ladi. `open` esa har safar yangi obyekt yaratadi.
    - `lowestFree` har chaqiruvda 3 dan qidiradi: yopilgan fd raqami qayta ishlatiladi, aynan `open(2)` va `dup(2)` ning "eng kichik bo'sh raqam" kafolati.
    - `dup2` da `NEW` band bo'lsa `Map.set` eski yozuvni almashtiradi: bu kernel'dagi "avval yopadi, keyin atomik nusxalaydi" bilan bir xil natija. `OLD === NEW` istisnosini unutmang, aks holda hech narsa o'zgarmasligi kerak.
    - `close` faqat shu fd yozuvini o'chiradi. Boshqa fd hali description'ga ko'rsatib tursa, offset yo'qolmaydi.
  checklist:
    - "`open` yangi description yaratadi, `dup` va `dup2` mavjudini bo'lishadi"
    - "fd raqami eng kichik bo'sh raqamdan beriladi (`open` va `dup`)"
    - "`dup2` band `NEW` ni almashtiradi, `OLD = NEW` da o'zgarmaydi"
    - "`close` boshqa fd'larning offset'iga tegmaydi"
    - "`read` offset'i fayl hajmidan oshmaydi"
---

## Muammo

Production'da to'rt xil g'alati holat uchraydi. Birinchisi: ikki worker jarayoni bitta `app.log` ga yozadi, lekin fayl kutilganidan ancha kichik va satrlar bir-birini bosgan. Ikkinchisi: skriptda `cmd 2>&1 > out.txt` yozilgan, xato xabarlari esa fayl o'rniga terminalda chiqadi. Uchinchisi: Node.js servisi bir necha kundan keyin `EMFILE: too many open files` bilan yiqiladi, `ulimit -n` esa 1024 va yetarli ko'rinadi. To'rtinchisi: `cat /proc/PID/fd/3` ochiq fayl mazmunini boshidan chiqaradi, garchi jarayon uni allaqachon yarmigacha o'qigan bo'lsa ham.

Bularning hammasi bitta savolga bog'liq: `fd = 3` degan son aslida nimaga ko'rsatadi va ikki fd qachon bitta "o'qish joyini" bo'lishadi? Bu darsda file descriptor ortidagi uch darajali tuzilmani ochamiz: fd jadvali, open file description va inode.

## Asosiy g'oya

### Uch jadval

Jarayon `open("/var/log/app.log")` chaqirsa, kernel `3` kabi kichik butun son qaytaradi. Bu son uch darajali zanjirning boshlanishi:

1. **fd jadvali** (har jarayonda alohida, kernel'da `files_struct`). Indeksi fd raqami, qiymati - open file description'ga ko'rsatkich. Jadvalda har fd uchun yana bitta bit bor: close-on-exec (`FD_CLOEXEC`).
2. **open file description** (tizim bo'yicha umumiy jadval, kernel'da `struct file`; POSIX shunday ataydi, boshqa joyda "open file table entry" ham deyiladi). Unda joriy **offset**, ochish bayroqlari (`O_APPEND`, `O_NONBLOCK`), ruxsat rejimi (read/write), faylning yo'li (dentry va mount) va reference sanagich turadi.
3. **inode** (63-dars). Faylning o'zi: hajm, ruxsat, bloklar.

```mermaid
flowchart LR
    subgraph P1["jarayon 1: fd jadvali"]
        a3["fd 3"]
        a4["fd 4"]
        a5["fd 5"]
    end
    subgraph P2["jarayon 2 (fork bolasi)"]
        b3["fd 3"]
    end
    a3 --> D1["description A: offset 8, O_RDONLY"]
    a4 --> D1
    b3 --> D1
    a5 --> D2["description B: offset 0, O_RDONLY"]
    D1 --> I["inode 853560"]
    D2 --> I
```

Rasmda `fd 3` va `fd 4` (dup), shuningdek bolaning `fd 3` i bitta description'ga ko'rsatadi: ular bitta offset'ni bo'lishadi. `fd 5` esa aynan shu faylni alohida `open` bilan ochgan, shuning uchun uning offset'i mustaqil. Ikkala description bitta inode'ga olib boradi: fayl bitta, "o'qish joyi" ikkita. man `open(2)` aynan shuni aytadi: har `open` yangi description yaratadi, shuning uchun bitta inode'ga mos kelgan bir nechta description bo'lishi mumkin.

### Nima yangi description yaratadi, nima bo'lishadi

| Amal | fd jadvali | Description |
|---|---|---|
| `open`, `openat`, `creat` | yangi yozuv (eng kichik bo'sh raqam) | **yangi**, offset 0 |
| `dup(fd)`, `dup2`, `dup3`, `fcntl(F_DUPFD)` | yangi yozuv | **bir xil** (bo'lishiladi) |
| `fork()` | butun jadval nusxalanadi | **bir xil**: ota va bola bo'lishadi |
| `execve()` | `FD_CLOEXEC` bo'lmagan yozuvlar saqlanadi | saqlanadi |
| `close(fd)` | faqat shu yozuv o'chadi | reference kamayadi; oxirgisi yopilganda description ham yo'qoladi |
| `open("/proc/PID/fd/N")` | yangi yozuv | **yangi** (yo'l bo'yicha qayta ochish) |

Shell redirect'lari ham shu jadvalga tayanadi: `> f` fayl ochib `dup2(f, 1)` qiladi, `2>&1` esa `dup2(1, 2)`. `dup2(old, new)` `new` ni (band bo'lsa yopib) `old` ning description'iga ko'rsatadi va operatsiya atomik, shuning uchun hech qaysi lahzada `new` yo'q bo'lib qolmaydi.

### Offset va bayroqlar qayerda turadi

Ikki turdagi bayroq bor va ular turli joyda yashaydi (man `dup(2)`, `open(2)`):

- **fd bayrog'i**: faqat `FD_CLOEXEC`. U fd jadvalidagi yozuvga tegishli. `dup` natijasida yangi fd'da u **o'chiq** boshlanadi, `fork` esa uni nusxalaydi. `exec` da bu fd yopiladi.
- **status bayroqlari** (`O_APPEND`, `O_NONBLOCK`, `O_ASYNC`, `O_DIRECT`, `O_SYNC`) va **offset**: description'da. Ularni description'ni bo'lishgan hamma fd ko'radi.

Shu sababli bir jarayonda `fcntl(fd, F_SETFL, O_NONBLOCK)` qilinsa, o'sha description'ni bo'lishgan boshqa fd va boshqa jarayonlar ham non-blocking bo'lib qoladi. Terminalga ulangan stdout'ni non-blocking qilgan dastur shell'ning o'ziga `EAGAIN` olib kelgan holatlar shundan.

## Chuqurroq: offset, O_APPEND, chegaralar va /proc

### Offset qanday o'zgaradi

`read` va `write` description'ning offset'idan boshlaydi va o'qilgan yoki yozilgan bayt soniga suradi. `lseek(fd, off, whence)` offset'ni to'g'ridan-to'g'ri o'rnatadi (`SEEK_SET`, `SEEK_CUR`, `SEEK_END`). Fayl oxiridan keyingi offset'ga o'tish mumkin: keyingi `write` fayl ichida "teshik" (sparse fayl) qoldiradi, `read` esa fayl oxirida 0 bayt (EOF) qaytaradi. `pread` va `pwrite` offset'ni argument sifatida oladi va description'dagi offset'ni **o'zgartirmaydi**: shuning uchun bitta fd bilan bir nechta thread'dan to'g'ri o'qish uchun aynan ular ishlatiladi (Node.js `fs.read(fd, buf, off, len, position)` `position` berilganda `pread` ishlatadi).

### O_APPEND va umumiy offset atomikligi

`O_APPEND` bilan ochilgan description'da har `write` oldidan offset fayl oxiriga qo'yiladi va bu ikki harakat bitta atomik qadam (man `open(2)`). Shu bois ikki jarayon alohida `open(O_APPEND)` qilib bitta logga yozsa, satrlar bir-birini bosmaydi. Cheklov: NFS'da append'ni kernel mijoz tomonida simulyatsiya qiladi va bir nechta yozuvchi bo'lsa fayl buzilishi mumkin (man'da ogohlantirilgan).

Umumiy description (fork'dan oldin ochilgan yoki `dup`) uchun offset yangilanishi ham atomik: man `write(2)` ning BUGS bo'limiga ko'ra Linux 3.14 dan oldin umumiy description'ni bo'lishgan ikki jarayon bir vaqtda yozsa, yozuvlar offset yangilanishida bir-birini bosishi mumkin edi. 3.14 da bu tuzatildi (kernel `f_pos` ni lock bilan himoya qiladi). Pastdagi real o'lchovda ham umumiy description yo'qotishsiz ishladi.

### Raqamlar va chegaralar

- **Eng kichik bo'sh fd.** `open` va `dup` har doim eng kichik bo'sh raqamni qaytaradi. Shuning uchun `close(1)` dan keyin `open` natijasi 1 bo'ladi: shell redirect'lari shu qoidaga tayanadi (yangi ochilgan fd'ni kerakli raqamga ko'chirish uchun esa `dup2` ishlatiladi).
- **`RLIMIT_NOFILE`** jarayon bo'yicha chegara (`ulimit -n`, `/proc/PID/limits` dagi `Max open files`). Tugasa `EMFILE`. Tizim bo'yicha umumiy chegara `fs.file-max`, u tugasa `ENFILE`. `/proc/sys/fs/file-nr` uchta son beradi: ajratilgan description'lar, ishlatilmayotganlar (zamonaviy kernel'larda doim 0) va chegara. Bu muhitda `643  0  1644179`. Soft limit'ni jarayon o'zi hard limit'gacha ko'tara oladi; hard limit'ni faqat privilegiyali jarayon.
- **`FD_CLOEXEC` va fork+exec.** Konteyner yoki child process ichida `exec` qilingan dastur ota jarayonning ochiq fd'larini (DB socket, log fayl) meros qilib oladi. Shu sababli har ochishda `O_CLOEXEC` berish kerak: `open` va keyin `fcntl(FD_CLOEXEC)` ikki qadam, ular orasida boshqa thread `fork+exec` qilsa, fd oqib ketadi. Node.js (libuv) fayllarni `O_CLOEXEC` bilan ochadi, pastda ko'ramiz.
- **`/proc/PID/fd` va `/proc/PID/fdinfo/N`.** Birinchisi har fd uchun magic symlink (nishon: fayl yo'li, `pipe:[id]`, `socket:[id]`, `anon_inode:[eventpoll]`). Ikkinchisi description holatini matn qilib beradi: `pos` (offset), `flags` (sakkizlik sanoqda: `O_RDONLY` 0, `O_CLOEXEC` 02000000, `O_LARGEFILE` 0100000), `mnt_id`, `ino`.
- **fd'larni solishtirish.** Ikki fd bir description'ga ko'rsatadimi, `kcmp(2)` bilan tekshiriladi. Odatda `fdinfo` dagi `pos` va `flags` yetarli: bir description'ni bo'lishgan fd'larda ikkalasi ham hamisha bir xil bo'ladi.

## Misol: real kernel va model

### Offset bo'lishishi: C dasturi

Shu muhitda kichik C dasturi yozdik: bir fayl ikki marta ochiladi (`a`, `c`), `b = dup(a)`, keyin `fork`. 36 baytlik fayl `ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789`:

```c
int a = open("data.txt", O_RDONLY);   /* open #1 */
int b = dup(a);                       /* dup: a bilan bir xil description */
int c = open("data.txt", O_RDONLY);   /* open #2: yangi description */
read(a, buf, 4);                      /* ota o'qiydi */
/* ... offset'lar lseek(fd, 0, SEEK_CUR) bilan chop etiladi ... */
if (fork() == 0) { read(a, buf, 4); /* bola o'qiydi */ _exit(0); }
wait(NULL);                           /* ota yana offset'larni chop etadi */
```

```text
parent a    fd=3 offset=4
parent b    fd=4 offset=4
parent c    fd=5 offset=0
parent a    fd=3 offset=8
parent b    fd=4 offset=8
parent c    fd=5 offset=0
```

`a` dan 4 bayt o'qilgach `b` ning offset'i ham 4: ular bitta description. `c` alohida `open` bilan ochilgan, offset 0. Bola `a` dan yana 4 bayt o'qidi va ota qaytganda `a` va `b` offset'i 8, ya'ni bola surgan joydan davom etdi, `c` esa 0 da qoldi. Xuddi shu holatni kernel o'zi `fdinfo` orqali ko'rsatadi. `bash` da fd 3 ni ochib, fd 4 ni unga `dup` qilib, fd 5 ni alohida ochamiz va fd 3 dan 6 bayt o'qiymiz:

```bash
exec 3< data.txt
exec 4<&3
exec 5< data.txt
read -r -N 6 x <&3
for fd in 3 4 5; do echo "fd $fd:"; cat /proc/$$/fdinfo/$fd; done
```

```text
fd 3:
pos:	6
flags:	0100000
mnt_id:	28
ino:	853560
fd 4:
pos:	6
flags:	0100000
mnt_id:	28
ino:	853560
fd 5:
pos:	0
flags:	0100000
mnt_id:	28
ino:	853560
```

`fd 3` va `fd 4` da `pos: 6` (bir description), `fd 5` da `0`. `ino` uchalasida bir xil: fayl bitta. `flags: 0100000` sakkizlik `O_LARGEFILE` (o'qish rejimi `O_RDONLY` = 0). Endi `/proc/PID/fd/N` yangi description yaratishini ko'ramiz:

```bash
exec 3< data.txt; read -r -N 6 x <&3
cat /proc/$$/fd/3
echo ---
cat <&3
```

```text
ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789
---
GHIJKLMNOPQRSTUVWXYZ0123456789
```

`cat /proc/$$/fd/3` yo'l bo'yicha ochdi: yangi description, offset 0, hammasi chiqdi. `cat <&3` esa fd 3 ni `dup2` qildi: offset 6 dan davom etdi. Ochiq fayl ustida "men qayergacha o'qiganman" degan holatni saqlab qolish kerak bo'lsa, yo'l bo'yicha qayta ochish uni yo'qotadi, fd'ni nusxalash (`dup`) esa saqlaydi.

### Laboratoriya: fork, dup va ikkita open

Xuddi shu tajriba `os.Kernel` modelida. Model offset'ni `Ofd` obyektida saqlaydi, fork va dup uni bo'lishadi, `k.fds(pid)` esa `/proc/PID/fd` ning o'xshashi:

```os run
const fs = new os.fs.FileSystem();
fs.writeFile("/data.txt", "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789\n");
const k = new os.Kernel({ fs });
k.spawn(function* app(sys) {
  const a = yield sys.open("/data.txt", "r");
  const b = yield sys.dup(a);                 // bir xil open file description
  const c = yield sys.open("/data.txt", "r"); // yangi description
  console.log(`a o'qidi: ${yield sys.read(a, 4)}`);
  yield sys.fork(function* child(s) {
    console.log(`bola a orqali o'qidi: ${yield s.read(a, 4)}`);
    return 0;
  }, "child");
  yield sys.wait();
  console.log(`ota b orqali: ${yield sys.read(b, 4)} | c orqali: ${yield sys.read(c, 4)}`);
  os.table(k.fds(yield sys.getpid()));
  return 0;
}, { name: "app" });
k.run();
```

```text
a o'qidi: ABCD
bola a orqali o'qidi: EFGH
ota b orqali: IJKL | c orqali: ABCD
 fd | target     | mode | offset
----+------------+------+--------
 0  | /dev/pts/0 | rw   |
 1  | /dev/pts/0 | rw   |
 2  | /dev/pts/0 | rw   |
 3  | /data.txt  | r    | 12
 4  | /data.txt  | r    | 12
 5  | /data.txt  | r    | 4
```

Model real C natijasi bilan bir xil: `a` ni ota o'qidi (`ABCD`), bola `a` dan davom etdi (`EFGH`), ota `b` orqali `IJKL` oldi (umumiy offset), `c` esa alohida `open` bo'lgani uchun `ABCD` dan boshladi. Jadvalda `fd 3` va `4` offset'i 12, `fd 5` esa 4. Model fd jadvalida `fdinfo` dagi `ino` va `flags` ni ko'rsatmaydi, `mode` ustuni faqat o'qish/yozish rejimini beradi.

### Redirect tartibi: strace va model

`2>&1 > f` va `> f 2>&1` farqini real `strace` ko'rsatadi. `bash -c` da ikkala variantni ishga tushirdik (`ls` mavjud bo'lmagan yo'lni so'raydi va stderr'ga xato yozadi). Faqat redirect'ga tegishli qatorlar ko'rsatilgan (shared library'larni ochish `openat` qatorlari tushirilgan):

```bash
strace -f -e trace=openat,dup2 bash -c 'ls /yoq-l65 > out1.txt 2>&1'
strace -f -e trace=openat,dup2 bash -c 'ls /yoq-l65 2>&1 > out2.txt'
```

```text
openat(AT_FDCWD, "out1.txt", O_WRONLY|O_CREAT|O_TRUNC, 0666) = 3
dup2(3, 1)                        = 1
dup2(1, 2)                        = 2
```

```text
dup2(1, 2)                        = 2
openat(AT_FDCWD, "out2.txt", O_WRONLY|O_CREAT|O_TRUNC, 0666) = 3
dup2(3, 1)                        = 1
```

Birinchida avval fayl ochiladi (`fd 3`), `dup2(3, 1)` stdout'ni faylga ulaydi va `dup2(1, 2)` stderr'ni stdout'ning (ya'ni fayl) description'iga ko'rsatadi: ikkala oqim faylga ketadi, `out1.txt` da xato xabari bor. Ikkinchida `dup2(1, 2)` birinchi bajariladi, stdout o'sha paytda hali terminal, shuning uchun stderr terminal description'iga ulanadi. Keyin `dup2(3, 1)` faqat fd 1 ni faylga ko'chiradi. Natija: `out2.txt` bo'sh, xabar esa terminalga chiqdi (bu bo'sh fayl `cat out2.txt` da ko'rindi). Modelda bir xil:

```os run
const redirect = (order: "to-file-then-dup" | "dup-then-to-file") => {
  const fs = new os.fs.FileSystem();
  const k = new os.Kernel({ fs });
  k.spawn(function* sh(sys) {
    if (order === "dup-then-to-file") yield sys.dup2(1, 2);       // 2>&1 (hali 1 terminal)
    const f = yield sys.open("/out.txt", "w");
    yield sys.dup2(f, 1);                                           // > out.txt
    yield sys.close(f);
    if (order === "to-file-then-dup") yield sys.dup2(1, 2);       // 2>&1 (endi 1 fayl)
    yield sys.write(1, "stdout\n");
    yield sys.write(2, "stderr\n");
    return 0;
  }, { name: "sh" });
  k.run();
  return fs.readFile("/out.txt").trim().split("\n").join(" + ");
};
console.log("[terminal]");
const a = redirect("to-file-then-dup");
console.log("> out.txt 2>&1  -> out.txt ichida:", a);
console.log("[terminal]");
const b = redirect("dup-then-to-file");
console.log("2>&1 > out.txt  -> out.txt ichida:", b);
```

```text
[terminal]
> out.txt 2>&1  -> out.txt ichida: stdout + stderr
[terminal]
stderr
2>&1 > out.txt  -> out.txt ichida: stdout
```

Birinchi tartibda fayl ichida `stdout + stderr`, ikkinchisida faqat `stdout`, `stderr` esa terminalga (bu modelda tty'ga yozilgan qator darhol chop etiladi, shuning uchun `stderr` qatori ikkinchi sarlavhadan keyin ko'rinadi).

### Ikki yozuvchi, bitta log

Endi eng ko'p uchraydigan xato: ikki jarayon bitta logga yozadi. Real C dasturi (`lograce.c`) ikkita bola jarayon yaratadi, har biri 20 000 ta 16 baytlik satr yozadi, jami kutilgan hajm 640 000 bayt. Uch variant: har bola alohida `open(O_WRONLY)`, alohida `open(O_WRONLY|O_APPEND)`, va fork'dan oldin ochilgan umumiy description:

```bash
for m in 0 1 2; do ./lograce $m; done
```

```text
mode=0 kutilgan=640000 bayt, haqiqiy=320000 bayt
mode=1 kutilgan=640000 bayt, haqiqiy=640000 bayt
mode=2 kutilgan=640000 bayt, haqiqiy=640000 bayt
```

Birinchi variantda fayl aynan yarim hajm: ikkala jarayon description'i offset 0 dan boshladi va bir xil 320 000 baytlik oraliqni bir-birining ustidan yozdi (mode 0 ni yana uch marta ishga tushirdik, har safar 320 000). `O_APPEND` bilan hamma bayt saqlandi. Fork'dan oldin ochilgan umumiy description ham yo'qotishsiz ishladi: offset umumiy va atomik yangilanadi. Model buni kichik hajmda ko'rsatadi:

```os run
type Mode = "alohida open" | "alohida open, O_APPEND" | "fork'dan oldin open";
const run = (mode: Mode) => {
  const fs = new os.fs.FileSystem();
  fs.writeFile("/log", "");
  const k = new os.Kernel({ fs });
  const flags = mode === "alohida open, O_APPEND" ? "a" : "rw";
  const writer = (tag: string, shared?: number) => function* (s: any) {
    const f = shared ?? (yield s.open("/log", flags));
    for (let i = 1; i <= 3; i++) yield s.write(f, `${tag}${i}\n`);
    return 0;
  };
  k.spawn(function* sh(sys) {
    const shared = mode === "fork'dan oldin open" ? yield sys.open("/log", flags) : undefined;
    yield sys.fork(writer("A", shared), "A");
    yield sys.fork(writer("B", shared), "B");
    yield sys.wait(); yield sys.wait();
    return 0;
  }, { name: "sh" });
  k.run();
  return fs.readFile("/log").trim().split("\n").join(" ");
};
for (const m of ["alohida open", "alohida open, O_APPEND", "fork'dan oldin open"] as Mode[]) console.log(m.padEnd(24), run(m));
```

```text
alohida open             B1 B2 B3
alohida open, O_APPEND   A1 A2 B1 A3 B2 B3
fork'dan oldin open      A1 A2 B1 A3 B2 B3
```

Alohida `open` da faqat `B1 B2 B3` qoldi: `A` ning yozuvlari ustidan yozildi. `O_APPEND` va umumiy description'da hamma satr bor (`A` va `B` aralash tartibda, bu round-robin rejalashtirishdan).

### Node.js jarayoni nimalarni ushlab turadi

Node.js jarayoni birinchi `fs.openSync` dan oldin ham o'nlab fd'ga ega. Bitta fayl ochib `/proc/PID/fd` ni ko'ramiz (1 va 2 qatorlari qisqartirildi):

```bash
node -e 'require("fs").openSync("/tmp/l65/data.txt","r"); setTimeout(()=>{},3000)' &
for fd in $(ls /proc/$!/fd | sort -n); do echo "$fd -> $(readlink /proc/$!/fd/$fd)"; done
grep -E '^(pos|flags)' /proc/$!/fdinfo/20
```

```text
0 -> /dev/null
1 -> ...
2 -> ...
3 -> anon_inode:[eventpoll]
4 -> anon_inode:[io_uring]
5 -> pipe:[188494]
6 -> pipe:[188494]
7 -> pipe:[188495]
8 -> pipe:[188495]
9 -> anon_inode:[eventfd]
10 -> anon_inode:[eventpoll]
11 -> anon_inode:[io_uring]
12 -> pipe:[186194]
13 -> pipe:[186194]
14 -> anon_inode:[eventfd]
15 -> anon_inode:[eventpoll]
16 -> anon_inode:[io_uring]
17 -> pipe:[188497]
18 -> pipe:[188497]
19 -> anon_inode:[eventfd]
20 -> /tmp/l65/data.txt
pos:	0
flags:	02100000
```

Bizning fayl `20` raqamini oldi: 3-19 raqamlarini Node.js'ning o'zi band qilgan: `eventpoll`, `io_uring`, `eventfd` va pipe'lar to'plamlari (event loop'lar uchun ichki mexanizmlar, ularning aniq soni va vazifasi Node.js versiyasiga bog'liq; epoll va eventfd'ni 76-77-darslarda ko'ramiz). `fdinfo/20` shu faylning `flags: 02100000` ekanini ko'rsatdi: `O_CLOEXEC` (02000000) va `O_LARGEFILE` (0100000) bit'lari yoqilgan. Ya'ni Node.js ochgan fayl `exec` da avtomatik yopiladi. Bu chegara bilan bog'liq: `ulimit -n 32` qilib, Node.js'da fayl ochish tugaguncha takrorlasak:

```bash
(ulimit -n 32; node -e 'const fs=require("fs"); const fds=[]; try { for(;;) fds.push(fs.openSync("/tmp/l65/data.txt","r")); } catch(e) { console.log(e.code, "| ochilgan:", fds.length, "| birinchi fd:", fds[0], "oxirgi:", fds[fds.length-1]); }')
```

```text
EMFILE | ochilgan: 12 | birinchi fd: 20 oxirgi: 31
```

32 ta fd'dan 20 tasini Node.js'ning o'zi band qilgan edi, ilovaga atigi 12 ta qoldi. `EMFILE` jarayonning `RLIMIT_NOFILE` chegarasi, tizimniki emas. Haqiqiy servislarda (HTTP server, DB pool) fd'larning ko'pi socket'lar, ularni keyingi darslarda ko'ramiz, lekin ayni `/proc/PID/fd` tahlili bilan oqish aniqlanadi.

### Mashq: fd jadvali

Yuqoridagi qoidalarni bitta funksiyada yig'ing: jadval `fd -> description` va description'da offset. `open` yozilgan, `dup`, `dup2`, `close`, `read` va `seek` ni siz qo'shasiz:

```os run
type Row = { fd: number; path: string; offset: number };

function simulate(script: string[], sizes: Record<string, number>): Row[] {
  type Ofd = { path: string; offset: number };
  const table = new Map<number, Ofd>();
  const lowestFree = () => {
    let fd = 3;
    while (table.has(fd)) fd++;
    return fd;
  };
  for (const line of script) {
    const [op, ...a] = line.split(" ");
    if (op === "open") table.set(lowestFree(), { path: a[0], offset: 0 });
    // TODO: dup FD, dup2 OLD NEW, close FD, read FD N (offset hajmdan oshmaydi), seek FD OFF
  }
  return [...table.entries()].sort((x, y) => x[0] - y[0]).map(([fd, o]) => ({ fd, path: o.path, offset: o.offset }));
}

const rows = simulate(["open /a", "dup 3", "open /a", "read 3 4", "read 5 2"], { "/a": 10 });
console.log(rows);
```

```os test
const S = { "/a": 10, "/b": 5, "/c": 7 };
const rowsOf = (script: string[]) => simulate(script, S).map((r) => `${r.fd}:${r.path}:${r.offset}`).join(" ");
check("starter misoli: dup shu offset'ni bo'lishadi, alohida open esa yo'q", () =>
  rowsOf(["open /a", "dup 3", "open /a", "read 3 4", "read 5 2"]) === "3:/a:4 4:/a:4 5:/a:2");
check("yopilgan eng kichik fd qayta ishlatiladi", () =>
  rowsOf(["open /a", "open /b", "close 3", "open /c"]) === "3:/c:0 4:/b:0");
check("dup2 band fd'ni almashtiradi va offset umumiy bo'ladi", () =>
  rowsOf(["open /a", "open /b", "dup2 3 4", "read 4 3"]) === "3:/a:3 4:/a:3");
check("close boshqa fd'ning offset'ini saqlaydi", () =>
  rowsOf(["open /a", "dup 3", "close 3", "read 4 5"]) === "4:/a:5");
check("read fayl hajmidan oshmaydi, seek offset'ni o'rnatadi", () =>
  rowsOf(["open /b", "read 3 9", "seek 3 2", "read 3 1"]) === "3:/b:3");
check("dup2 old = new hech narsa o'zgartirmaydi; mavjud bo'lmagan fd e'tiborga olinmaydi", () =>
  rowsOf(["open /c", "dup2 3 3", "read 3 2", "dup 9", "close 8", "read 7 1"]) === "3:/c:2");
```

Starter faqat `open` ni biladi, shuning uchun `dup` hamda `read` ishlamaydi va testlar yiqiladi. `Map` qiymatlari bir xil `Ofd` obyektiga ko'rsatkich bo'lishi kerakligini unutmang: `dup` yangi obyekt yaratmaydi.

## Qachon qo'llamaslik kerak

"fd = fayl" degan tasavvurga tayanish xavfli. Ikki fd bir faylga ko'rsatishi uning bir description ekanini bildirmaydi: `open` ikki marta qilingan bo'lsa, offset'lar mustaqil. Aksincha, `dup` yoki `fork` orqali kelgan fd'lar offset'ni bo'lishadi va bir jarayon o'qishi boshqasining joyini suradi. Bir fd'ni bir nechta thread bir vaqtda `read`/`write` bilan ishlatish ham umumiy offset tufayli tartibsiz natija beradi: bunday holda `pread`/`pwrite` (Node.js'da `position` argumenti) yoki har thread uchun alohida `open`.

`O_APPEND` har joyda yechim emas. NFS'da bir nechta yozuvchi bilan ishonchsiz. `O_APPEND` kafolati faqat bitta `write` chaqiruvi ichida amal qiladi: ikkita `write` ga bo'lingan log satri boshqa jarayonning satri bilan aralashadi. Shuning uchun log satrini bitta `write` bilan yozing. Ko'p yozuvchi uchun alohida log fayl, `syslog`/`journald` yoki yagona yozuvchi jarayon yaxshiroq.

Chegarani (`LimitNOFILE`, `ulimit -n`) ko'tarish oqishni davolamaydi: kutilgan fd soni oshgandan keyin yangi chegara ham tugaydi. Avval `/proc/PID/fd` ni ko'rib, nima ko'payayotganini aniqlang. Va aksincha: chegarani juda past qoldirish (1024 soft limit ko'p ulanishli server uchun kichik) `EMFILE` ni ko'paytiradi. Soft limit'ning 1024 ekani tarixiy sabab bilan bog'liq (`select` uchun `FD_SETSIZE`), `epoll` ishlatadigan libuv uchun u shart emas.

Ochiq fayl nomi bo'yicha qayta ochish (`/proc/PID/fd/N`) offset'ni, `O_APPEND` ni va ruxsat rejimini nusxalamaydi: bu yangi description. Jarayon fd'ini boshqasiga uzatish uchun `fork`/`dup` yoki Unix socket orqali `SCM_RIGHTS` (61-dars) ishlatiladi, ikkalasi ham description'ni bo'lishadi.

## Production'da

- **Oqishni topish**: `ls /proc/PID/fd | wc -l` bilan hisoblang va vaqt bo'yicha kuzating; `ls -l /proc/PID/fd | awk '{print $NF}' | sed 's/\[.*//' | sort | uniq -c | sort -rn` turlar bo'yicha taqsimot (fayl yo'li, `socket:`, `pipe:`, `anon_inode:`) beradi. Bitta turning o'sishi oqish manbasini ko'rsatadi. `lsof -p PID` batafsil.
- **Chegara**: `grep 'Max open files' /proc/PID/limits` jarayonning haqiqiy soft/hard chegarasini beradi (shell'dagi `ulimit` jarayoniki emas). systemd'da `LimitNOFILE=`, Docker'da `--ulimit nofile=...`, Kubernetes'da container runtime'ning default'i. Tizim bo'yicha: `cat /proc/sys/fs/file-nr`.
- **Offset va bayroqlarni tekshirish**: `cat /proc/PID/fdinfo/N` (`pos`, `flags`, `ino`). Ikki fd bir description'mi, `pos` va `flags` har doim bir xil ekanidan bilinadi.
- **Log fayllar**: bir nechta jarayon bitta faylga yozsa `O_APPEND` (Node.js'da `fs.createWriteStream(path, { flags: "a" })` yoki `fs.appendFile`) ishlating va har satrni bitta `write` bilan yozing. `logrotate` fayl nomini almashtirganda eski description eski inode'da qoladi (75-dars), shuning uchun `copytruncate` yoki jarayonga signal bilan faylni qayta ochish kerak.
- **Child process va konteyner**: `O_CLOEXEC` ni doim yoqing (Node.js'da yoqilgan). Daemon ishga tushirishda keraksiz fd'larni (3 dan yuqori) yoping, aks holda ular bolaga meros bo'ladi (masalan, port'ni bo'shatmay ushlab turadi).
- **Redirect xatolari**: shell skriptlarda `> file 2>&1` (bu tartib), `&> file` bash'da qisqa shakl. Natijani ko'rish uchun `strace -f -e trace=openat,dup2,dup3`.

## Xulosa

- fd - fd jadvali indeksi. Jadval har jarayonda alohida, qiymati esa tizim bo'yicha umumiy open file description'ga ko'rsatkich. Offset, `O_APPEND` va `O_NONBLOCK` description'da turadi, `FD_CLOEXEC` esa fd yozuvida.
- `open` har safar yangi description (offset 0) yaratadi. `dup`, `dup2` va `fork` mavjud description'ni bo'lishadi: offset umumiy va bir jarayonning `read` i boshqasining o'qish joyini suradi.
- Bitta logga ikki jarayon alohida `open` bilan yozsa, har biri offset 0 dan boshlaydi va bir-birining ustidan yozadi (real o'lchovda 640 000 baytdan 320 000 qoldi). `O_APPEND` yoki fork'dan oldin ochilgan umumiy description bilan yo'qotish yo'q.
- Redirect'lar chapdan o'ngga `dup2` qatorlari: `> f 2>&1` ikkala oqimni faylga, `2>&1 > f` esa faqat stdout'ni faylga oladi, stderr terminalda qoladi.
- `open` va `dup` eng kichik bo'sh raqamni beradi. Chegara `RLIMIT_NOFILE` (xato `EMFILE`, jarayon bo'yicha) va `fs.file-max` (`ENFILE`, tizim bo'yicha). Node.js'ning o'zi boshida o'nlab fd ushlaydi.
- Tahlil `/proc/PID/fd` (nima ochiq) va `/proc/PID/fdinfo/N` (`pos`, `flags`, `ino`) orqali. `/proc/PID/fd/N` ni ochish yangi description beradi, `dup` esa mavjudini saqlaydi.
