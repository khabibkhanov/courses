---
n: 17
slug: jarayon
title: "Jarayon nima: task_struct, PID va address space"
summary: "Jarayon (process) - ishlayotgan dastur nusxasi: kernel uni bitta task_struct va unga bog'langan address space, ochiq fayllar, signal holati va credentials (kimning nomidan ishlayotgani) bilan ifodalaydi. Dars PID, PPID, TGID, process group va session identifikatorlarini, real, effective va saved UID farqini, PID qayta ishlatilishi (pid_max) va PID namespace'dagi ikki xil raqamni o'rgatadi. /proc/<pid>/status va stat matnlari parse qilinadi, laboratoriya modelida fork qilingan worker'lar va konteyner ichidagi PID 1 ko'rinadi, real mashinada ps, pstree, unshare va 15 belgilik comm chegarasi o'lchanadi."
duration: 55
sources:
  - id: ostep
    note: "4-bob (jarayon abstraksiyasi, jarayon holati va jarayon ro'yxati) va 5-bob (process API)"
  - id: love-lkd
    note: "3-bob (Process Management): task_struct, PID, jarayon oilasi, jarayon yaratilishi"
  - id: man-credentials
    note: "PID, PPID, process group va session ID, real/effective/saved/filesystem user va group ID'lar, supplementary group'lar"
quiz:
  - q: "Konteyner ichida `ps` Node.js jarayonini PID 1 deb ko'rsatadi, host'da esa `ps` uni 18734 deb ko'rsatadi. `/proc/18734/status` da qaysi qator buni tushuntiradi va bu nimani bildiradi?"
    options:
      - "`PPid: 1`: jarayon host init'ining bolasi, shuning uchun konteynerda ham 1"
      - "`Tgid: 18734`: konteyner runtime'i thread guruhini ichkarida 1 deb nomlaydi"
      - "`NSpid: 18734 1`: bitta jarayonning ikki PID namespace'dagi raqami"
      - "`NStgid: 1 18734`: ikkita jarayon bor, ichki PID 1 tashqisini boshqaradi"
    answer: 2
    explain: "`NSpid` jarayonning har bir ichma-ich PID namespace'dagi raqamini tashqaridan ichkariga qarab sanaydi. Bu ikki jarayon emas, bitta `task_struct`ga ikki xil nom. `PPid` va `Tgid` ham boshqa narsani bildiradi, `FDSize` esa fd jadvali hajmi."
  - q: "Monitoring skripti servis PID'ni faylga yozib qo'ygan. Bir hafta o'tib `kill $(cat service.pid)` serverdagi butunlay boshqa jarayonni o'ldirdi. Nima bo'lgan?"
    options:
      - "Kernel PID'ni qayta ishlatmaydi: demak `service.pid` fayli diskda buzilgan"
      - "Servis o'lgan, uning bo'shagan PID raqami keyinroq yangi jarayonga berilgan"
      - "`kill` PID'ni thread guruhi deb olib, guruhning boshqa a'zosini tanlagan"
      - "Servis `exec` qilgach yangi PID olgan, eski raqam esa darhol boshqaga o'tgan"
    answer: 1
    explain: "PID - 1 dan `pid_max` gacha aylanuvchi hisoblagich, bo'shagan raqam keyingi aylanishda qayta beriladi. Shuning uchun PID'ni fayl sifatida ishonchli identifikator deb bo'lmaydi: supervisor (systemd, Kubernetes) bola bilan bog'liq holda ishlashi, yoki `stat` dagi `starttime` bilan birga tekshirish kerak. `exec` PID'ni o'zgartirmaydi."
  - q: "`status` da `Uid: 1000 0 0 0` ko'rinyapti. Bu jarayon haqida nima to'g'ri?"
    options:
      - "Real UID 1000, effective va saved UID 0: setuid-root holati"
      - "Effective UID 1000, qolgan uchtasi 0: jarayon root huquqidan voz kechgan"
      - "Jarayon 1000 ta fayl ochgan, qolgan uchta nol esa xato hisoblagichlari"
      - "Konteyner ichida UID 1000, host'da esa 0, 0, 0 bo'lib ko'rinadigan jarayon"
    answer: 0
    explain: "To'rt qiymat: real, effective, saved set-user-ID va filesystem UID. Linux fayl ruxsatlarini filesystem UID (odatda effective bilan teng) bo'yicha tekshiradi, shuning uchun bu jarayon fayllarga root kabi kiradi, egasi esa 1000 foydalanuvchi. Bu raqamlar UID qiymatlari, ochilgan fayllar hisoblagichi emas."
  - q: "`pgrep -x my-company-api-server` hech narsa topmaydi, lekin jarayon ishlayapti va `ps` uni ko'rsatadi. Eng ehtimol sabab?"
    options:
      - "`pgrep` boshqa foydalanuvchilarning jarayonlarini root huquqisiz ko'rsatmaydi"
      - "Jarayon zombie holatida: `ps` uni ko'rsatadi, `pgrep` esa o'tkazib yuboradi"
      - "`comm` nomi 15 belgigacha qisqargan, `-x` esa aynan shu nom bilan solishtiradi"
      - "`-x` naqshni jarayonning to'liq `cmdline` matni bilan, argumentlari bilan birga solishtiradi"
    answer: 2
    explain: "Jarayon nomi (`comm`) 16 baytlik massiv, oxirgi bayt nol, shuning uchun 15 belgi. To'liq nom `cmdline` da bor, uni `pgrep -f` qidiradi. Zombie jarayon ham `pgrep` da ko'rinadi, `-x` esa nom bo'yicha aniq moslik, PID emas."
  - q: "Bir xil `/usr/bin/node` dasturidan to'rtta worker ishga tushirildi. Ular haqida qaysi gap to'g'ri?"
    options:
      - "To'rttasi bitta jarayonning thread'lari: dastur fayli bitta bo'lsa PID ham bitta"
      - "To'rtta jarayon, lekin heap'i umumiy, chunki bitta dasturdan ishga tushgan"
      - "To'rtta jarayon, birinchisi ochgan har bir fd qolganlarida ham paydo bo'ladi"
      - "To'rtta alohida jarayon: har birining o'z PID, address space va fd jadvali bor"
    answer: 3
    explain: "Dastur - diskdagi fayl, jarayon - uning ishlayotgan nusxasi. Har jarayon o'z `task_struct`i va address space'iga ega, heap va fd jadvali alohida. Faqat faylga bog'langan read-only sahifalar (kod) page cache orqali fizik xotirada bir nusxa bo'lishi mumkin; bu virtual xotira darslarida (37-dars)."
  - q: "Thread'li servisning `/proc/4521/status` da `Threads: 12`, `/proc/4521/task` da 12 ta katalog bor. Servis ichida istalgan thread `getpid()` chaqirsa nima qaytadi?"
    options:
      - "Har bir thread o'zining noyob raqamini oladi: 12 xil qiymat qaytadi"
      - "Hamma thread'da 4521 (TGID) qaytadi, noyob raqamni esa `gettid()` beradi"
      - "Faqat asosiy thread 4521 oladi, qolgan 11 tasida `getpid()` -1 qaytaradi"
      - "Har biri `PPid` ni oladi: thread uchun `getpid()` yaratuvchini ko'rsatadi"
    answer: 1
    explain: "Linux'da har thread alohida `task_struct` va alohida TID oladi, lekin bitta thread guruhi umumiy TGID'ga ega, `getpid()` aynan TGID qaytaradi. `ps` va `top` odatda TGID bilan ko'rsatadi, `ps -L` yoki `/proc/<pid>/task` har bir thread'ni ochadi (21-darsda batafsil)."
task:
  title: "Jarayon pasporti"
  prompt: |
    `passport(statusText)` funksiyasini to'ldiring. Kirish - `/proc/<pid>/status` matni. Funksiya `Passport` obyektini qaytaradi:

    - `name`, `pid`, `ppid`, `threads` - mos qatorlardan (starter'da tayyor).
    - `ruid` va `euid` - `Uid` qatoridagi birinchi ikki qiymat (real va effective), son sifatida.
    - `setuid` - `ruid` bilan `euid` farq qilsa `true`.
    - `rssMb` - `VmRSS` (kB) ni 1024 ga bo'lib, bir xonali kasrgacha yaxlitlang (`1744 kB` -> `1.7`). `VmRSS` qatori yo'q bo'lsa (kernel thread'larda shunday) `0`.

    Testlar `os.proc.samples.status` bilan va qo'lda yozilgan boshqa matn bilan tekshiradi.
  lang: ts
  starter: |
    // /proc/<pid>/status matnidan jarayon pasportini chiqaring.
    type Passport = { name: string; pid: number; ppid: number; ruid: number; euid: number; setuid: boolean; threads: number; rssMb: number };

    function passport(statusText: string): Passport {
      const st = os.proc.status(statusText);
      // Uid qatori: "real effective saved fs", tab bilan ajratilgan
      // TODO: ruid va euid ni Uid dan oling, setuid - ular farq qilsa true
      // TODO: rssMb - VmRSS (kB) ni MB ga (1024 ga) aylantirib, bir xonali kasrgacha yaxlitlang
      return { name: String(st.Name), pid: Number(st.Pid), ppid: Number(st.PPid), ruid: 0, euid: 0, setuid: false, threads: Number(st.Threads), rssMb: 0 };
    }

    console.log(passport(os.proc.samples.status));
  solution: |
    // /proc/<pid>/status matnidan jarayon pasportini chiqaring.
    type Passport = { name: string; pid: number; ppid: number; ruid: number; euid: number; setuid: boolean; threads: number; rssMb: number };

    function passport(statusText: string): Passport {
      const st = os.proc.status(statusText);
      const [ruid, euid] = String(st.Uid).split(/\s+/).map(Number);
      const rssKb = Number(st.VmRSS ?? 0);
      return {
        name: String(st.Name), pid: Number(st.Pid), ppid: Number(st.PPid), ruid, euid, setuid: ruid !== euid,
        threads: Number(st.Threads), rssMb: Math.round((rssKb / 1024) * 10) / 10,
      };
    }

    console.log(passport(os.proc.samples.status));
  solutionNotes: |
    - `os.proc.status` qiymatlarni parse qiladi, lekin `Uid` qatori bir nechta son bo'lgani uchun matn bo'lib qoladi: uni bo'shliq (tab ham) bo'yicha ajratib, birinchi ikkitasini olamiz.
    - Real UID jarayon egasini, effective UID esa ruxsat tekshiruvlarida ishlatiladigan identifikatorni bildiradi; setuid dasturda ular farq qiladi.
    - `VmRSS` kernel thread'larda bo'lmaydi (ularda address space yo'q), shuning uchun `?? 0` kerak.
    - Yaxlitlash `Math.round(x * 10) / 10` bilan: 92160 kB aniq 90 MB beradi, 1744 kB esa 1.7.
  checklist:
    - "`Uid` qatori tab/bo'shliq bo'yicha ajratiladi va sonlarga aylantiriladi"
    - "`setuid` real va effective UID taqqoslashidan chiqadi"
    - "`rssMb` kB dan MB ga 1024 bo'yicha o'tadi"
    - "`VmRSS` yo'q bo'lsa natija 0"
---

## Muammo

Serverda `ps aux | grep node` beshta qator chiqaradi: ikkitasi API, ikkitasi worker, bittasi `grep`ning o'zi. Ulardan qaysi birini o'chirish kerak? `kill 4321` buyrug'i aynan nimani to'xtatadi: dasturnimi, xotirani, ulanishlarnimi? Boshqa kuni monitoring skripti servis PID'ini faylga yozib qo'ygan edi, bir hafta o'tib `kill $(cat service.pid)` butunlay boshqa jarayonni o'ldirdi. Uchinchi holat: Docker konteynerida Node.js jarayoni `ps` da PID 1 bo'lib turibdi, host'da esa o'sha jarayon 18734 raqami bilan ko'rinadi. Bu ikki jarayonmi yoki bitta?

Bu savollarga javob berish uchun jarayon nima ekanini aniq bilish kerak: kernel uni qanday ifodalaydi, unga qanday raqam beradi va bu raqam qancha vaqt unikal qoladi, jarayon qaysi resurslarning egasi. Bu darsda jarayonni bitta kernel obyekti (`task_struct`) va unga bog'langan resurslar to'plami sifatida ko'ramiz, identifikatorlarni (PID, PPID, TGID, process group, session, UID) ajratamiz va ularni `/proc` orqali o'qiymiz.

## Asosiy g'oya

### Dastur va jarayon

Dastur (program) - diskdagi fayl: ELF formatidagi baytlar, ya'ni kod va boshlang'ich ma'lumotlar (24-darsda batafsil). U o'zi hech narsa qilmaydi. Jarayon (process) - shu dasturning ishlayotgan nusxasi. `/usr/bin/node` faylidan to'rtta worker ishga tushirsangiz, bitta dastur va to'rtta jarayon bo'ladi: har birining o'z xotirasi, o'z ochiq fayllari va o'z holati bor. Bir jarayon umri davomida boshqa dasturga o'tib ketishi ham mumkin (`exec`, 18-dars): jarayon o'zgarmaydi, uning ichidagi kod almashadi.

OSTEP kitobi jarayonni "ishlayotgan dastur" deb ta'riflab, uning holatini ikki qismga ajratadi: xotira (kod, ma'lumot, stack) va registrlar (program counter, stack pointer). Operatsion tizim har jarayonga alohida protsessor va alohida xotira bor degan xayolni beradi (virtualizatsiya), amalda esa bitta CPU vaqt bo'yicha bo'linib ishlatiladi (scheduling, 27-dars) va xotira virtual manzillar orqali ajratiladi (37-dars).

### Kernel jarayonni qanday ifodalaydi

Linux'da har bajarilish birligi uchun kernel bitta `struct task_struct` saqlaydi. U `include/linux/sched.h` faylida e'lon qilingan va yuzlab maydonga ega, lekin mazmuni kichik to'plamga yig'iladi. Eng muhim maydonlar:

| Maydon | Ma'no | `/proc` da qayerda ko'rinadi |
|---|---|---|
| `pid`, `tgid` | thread'ning o'z raqami va thread guruhi (jarayon) raqami | `status`: `Pid`, `Tgid` |
| `real_parent`, `children` | oila daraxti | `status`: `PPid` |
| `__state` | bajarilmoqda, uxlamoqda, zombie va hokazo | `status`: `State` |
| `mm` | address space (`mm_struct`): hamma virtual hududlar va page table | `maps`, `status`: `VmSize`, `VmRSS` |
| `files` | ochiq fayllar jadvali (fd -> open file) | `fd/`, `status`: `FDSize` |
| `fs` | joriy katalog va root katalog | `cwd`, `root` |
| `signal`, `sighand` | signal handler'lar, kutilayotgan va bloklangan signallar | `status`: `SigPnd`, `SigBlk`, `SigCgt` |
| `cred` | kim nomidan ishlayapti: UID, GID, capabilities | `status`: `Uid`, `Gid`, `CapEff` |
| `nsproxy` | qaysi namespace'larda (PID, mount, network) turibdi | `ns/`, `status`: `NSpid` |
| `comm` | jarayon nomi, 16 bayt | `comm`, `stat` ikkinchi maydon |

Bu jadval jarayon tushunchasining o'zagi: jarayon - identifikatorlar, address space, fayl jadvali, signal holati va credentials'ning birgalikdagi egasi. `fork()` bu obyektlarni nusxalaydi yoki bo'lishadi (18-dars), `exec()` address space'ni almashtiradi, `exit()` hammasini bo'shatadi. Kernel ularni CPU'ga navbat berish uchun ham shu obyekt orqali yuritadi: scheduler `task_struct`ni runqueue'ga qo'yadi (27-30-darslar). Oxiri, `/proc/<pid>/` katalogi yangi fayl tizimi emas, aynan shu maydonlarning matn ko'rinishi (23-dars): `status` ichida identifikator, xotira va signal ma'lumotlari, `stat` da bir qatorli siqilgan variant.

```mermaid
flowchart LR
    T["task_struct (PID 4360)"]
    T --> M["mm_struct: address space"]
    T --> F["files_struct: fd jadvali"]
    T --> S["signal / sighand: signal holati"]
    T --> C["cred: UID, GID, capabilities"]
    T --> P["fs_struct: cwd, root"]
    T --> N["nsproxy: namespace'lar"]
    M --> V["VMA'lar va page table"]
```

### Identifikatorlar

`credentials(7)` sahifasi Linux'dagi jarayon identifikatorlarini sanaydi. Ular ikki guruhga bo'linadi.

Birinchisi, jarayon oilasi va guruhlari. **PID** - jarayon yaratilganda `fork()` bergan noyob musbat son. **PPID** - uni yaratgan jarayon raqami. **PGID** (process group) va **SID** (session) job control uchun: shell `ls | wc` ni bitta guruhga joylaydi, Ctrl+C esa terminalning oldingi planidagi guruhning hamma a'zosiga signal yuboradi (22-dars). Bolalar PGID va SID'ni meros qilib oladi, `exec` ularni o'zgartirmaydi. PID, PPID, PGID va SID `exec` dan keyin ham saqlanadi.

Ikkinchisi, kim nomidan. Har jarayonda bir nechta UID bor: **real UID** (jarayon egasi), **effective UID** (kernel ruxsat tekshiruvlarida, masalan signal yuborishda va IPC obyektlarida ishlatadigan), **saved set-user-ID** (setuid dastur uchun effective qiymat nusxasi) va Linux'ga xos **filesystem UID** (fayl ruxsatlarini tekshirish uchun; odatda effective bilan teng). GID uchun ham xuddi shu to'rtlik va qo'shimcha guruhlar ro'yxati bor. Oddiy dasturda to'rttasi bir xil. Setuid-root dastur (masalan `sudo` yoki `passwd`) ishga tushganda real UID chaqiruvchining qiymatida qoladi, effective va saved esa 0 bo'ladi: dastur root huquqlari bilan ishlaydi, lekin kim chaqirganini biladi. `status` faylidagi `Uid:` va `Gid:` qatorlari aynan shu to'rtlikni shu tartibda beradi.

### PID qayerdan keladi va qachon qaytadi

PID kernel'ning global hisoblagichidan olinadi. Keyingi bo'sh raqam oldingisidan keyin tanlanadi, hisoblagich `kernel.pid_max` ga yetsa boshiga qaytadi va band bo'lmagan raqamni qidiradi. Kernel hujjati buni "wrap value" deb ataydi: `pid_max` yoki undan katta PID berilmaydi. Default 32768 (`PID_MAX_DEFAULT`, `include/linux/threads.h`), 64 bitli tizimda yuqori chegara 4 millionga (4 * 1024 * 1024) yetishi mumkin; yadro CPU soniga qarab default'ni oshirishi ham mumkin. PID **thread**'lar bilan umumiy raqamlar maydonidan beriladi, shuning uchun ko'p thread'li servis PID'larni tezroq sarflaydi.

Bundan ikkita amaliy xulosa chiqadi. Birinchisi, o'lgan jarayonning raqami keyin boshqa jarayonga beriladi, demak PID umr bo'yi noyob emas: faylga yozilgan PID'ga ishonib `kill` qilish xavfli. Ishonchli yo'llar: bolani o'z supervisor'i (systemd, Kubernetes, `tini`) yuritishi, yoki PID bilan birga `stat` dagi `starttime` maydonini saqlash, yoki `pidfd` (`pidfd_open(2)` bilan olinadigan, jarayonga barqaror fayl deskriptor) ishlatish. Ikkinchisi, `fork` bomba yoki thread sizib ketishi PID maydonini to'ldirib, yangi jarayon yaratishni `EAGAIN` bilan to'xtatadi; bu `pid_max`, `threads-max` va cgroup `pids.max` bilan boshqariladi.

## Chuqurroq: thread, PID namespace va comm

### Thread - o'z `task_struct`iga ega jarayon

Linux yadrosida "jarayon" va "thread" alohida obyekt emas: ikkalasi ham `task_struct`. Farq faqat nima bilan bo'lishilgani. `clone()` chaqiruvi (21-dars) yangi `task_struct` yaratadi va bayroqlar orqali `mm`, `files`, `sighand`ni ota bilan umumiy qiladi: shunda yangi obyekt thread bo'ladi. Har task o'z `pid`iga (user space'da TID deyiladi) ega, guruh a'zolari esa guruh yetakchisining `pid`ini `tgid` sifatida ulashadi. `getpid()` aynan `tgid`ni qaytaradi, `gettid()` esa task'ning o'z raqamini. Shuning uchun 12 thread'li Node.js servisi `ps` da bitta qator, `/proc/<pid>/task` da esa 12 katalog.

### PID namespace: bitta jarayon, ikki raqam

PID namespace jarayon raqamlari maydonini ajratadi. Yangi namespace'dagi birinchi jarayon ichkarida PID 1 bo'ladi, lekin kernel uni ota namespace'da ham ro'yxatga oladi, ya'ni jarayon har namespace'da alohida raqamga ega. Konteyner runtime'i (`runc`, `docker`) har konteyner uchun shunday namespace yaratadi. Shu sababli konteynerdagi PID 1 va host'dagi 18734 bitta `task_struct` va uning ikki nomi. `/proc/<pid>/status` dagi `NSpid:` qatori buni tashqaridan ichkariga ketma-ketlikda ko'rsatadi. Namespace'ning PID 1'i alohida mas'uliyatga ega: u osilib qolgan bolalarni yig'ishi va signallarni boshqacha qabul qilishi kerak (20-dars). Namespace'larni 92-93-darslarda alohida ko'ramiz.

### comm: 15 belgi

`task_struct.comm` jarayonning qisqa nomi: `TASK_COMM_LEN` 16 bayt, oxirgisi nol, ya'ni 15 belgi. U `exec` paytida bajariladigan fayl nomidan (argv[0] dan emas) olinadi. `ps -o comm`, `top` va `pgrep -x` shu qisqargan nomni ishlatadi, to'liq buyruq qatori esa `/proc/<pid>/cmdline` da. Node.js API'si `my-company-api-server` nomli binar bilan ishga tushsa, `pgrep -x` uni topmaydi. Quyidagi misolda buni real mashinada ko'ramiz.

## Misol: jarayon pasporti

### Real asboblar: ps, pstree, unshare

Avval real tizimda. `sleep` dasturini 19 belgilik nom bilan nusxalab ishga tushiramiz, comm qisqarishini va `pgrep` xatti-harakatini ko'ramiz:

```bash
cp /usr/bin/sleep /tmp/l17-very-long-process-name
/tmp/l17-very-long-process-name 30 &
cat /proc/$!/comm
ps -o pid,comm,args -p $!
pgrep -x l17-very-long-process-name; echo "rc=$?"
pgrep -f l17-very-long-process-name
```

```text
l17-very-long-p
  PID COMMAND         COMMAND
24023 l17-very-long-p /tmp/l17-very-long-process-name 30
pgrep: pattern that searches for process name longer than 15 characters will result in zero matches
Try `pgrep -f' option to match against the complete command line.
rc=1
24023
```

`comm` 15 belgida kesilgan (`l17-very-long-p`), `args` esa to'liq yo'l va argumentni beradi. `pgrep -x` 15 belgidan uzun nomga hatto qidirishni rad etadi va `-f` ni tavsiya qiladi: u `cmdline` bo'yicha izlaydi.

Endi PID namespace. `unshare` yangi PID namespace yaratib, ichida `sleep` ishga tushiradi; host'dan o'sha jarayonning `status` faylini o'qiymiz:

```bash
unshare --pid --fork --mount-proc sleep 40 &
P=$(pgrep -n -x sleep)
grep -E "^(Pid|NSpid|NSpgid|NSsid)" /proc/$P/status
pstree -p $(pgrep -n -x unshare)
```

```text
Pid:	15070
NSpid:	15070	1
NSpgid:	15068	0
NSsid:	15067	0
unshare(15068)---sleep(15070)
```

`Pid` host'dagi raqam. `NSpid: 15070 1` - bitta jarayonning ikki raqami: host'da 15070, o'z namespace'ida 1. `NSpgid` va `NSsid` da ikkinchi qiymat 0: jarayon guruhi va sessiyasi namespace'dan tashqarida qolgan (`unshare` host'da edi), shuning uchun ichkaridan ular ko'rinmaydi. `pstree` esa host'dan oilani ko'rsatadi: `unshare` ota, `sleep` bola.

### /proc matnidan identifikatorlarni o'qish

Laboratoriya kutubxonasi shu muhitda `sleep 300` jarayonidan olingan haqiqiy `status` va `stat` matnlarini beradi (`os.proc.samples`). `os.proc.status` va `os.proc.stat` ularni maydon nomlari bilan parse qiladi:

```os run
const st = os.proc.status(os.proc.samples.status);
const uid = String(st.Uid).split(/\s+/);
os.table([
  { maydon: "Name", qiymat: st.Name },
  { maydon: "State", qiymat: st.State },
  { maydon: "Pid / Tgid", qiymat: `${st.Pid} / ${st.Tgid}` },
  { maydon: "PPid", qiymat: st.PPid },
  { maydon: "Uid (real, effective, saved, fs)", qiymat: uid.join(", ") },
  { maydon: "Threads", qiymat: st.Threads },
  { maydon: "FDSize", qiymat: st.FDSize },
  { maydon: "NSpid", qiymat: st.NSpid },
  { maydon: "VmSize", qiymat: os.human(Number(st.VmSize) * 1024) },
]);
const stat = os.proc.stat(os.proc.samples.stat);
console.log(`stat: pid=${stat.pid} comm=${stat.comm} state=${stat.state} ppid=${stat.ppid} pgrp=${stat.pgrp} session=${stat.session} threads=${stat.num_threads}`);
console.log(`stat vsize=${stat.vsize} bayt = ${Number(stat.vsize) / 1024} kB, status VmSize=${st.VmSize} kB`);
```

```text
 maydon                           | qiymat
----------------------------------+--------------
 Name                             | sleep
 State                            | S (sleeping)
 Pid / Tgid                       | 4360 / 4360
 PPid                             | 4359
 Uid (real, effective, saved, fs) | 0, 0, 0, 0
 Threads                          | 1
 FDSize                           | 64
 NSpid                            | 4360
 VmSize                           | 2.7M
stat: pid=4360 comm=sleep state=S ppid=4359 pgrp=4360 session=4359 threads=1
stat vsize=2789376 bayt = 2724 kB, status VmSize=2724 kB
```

`Pid` va `Tgid` teng: bu thread guruhining yetakchisi, yagona thread (`Threads: 1`). `PPid` 4359 - `sleep`ni ishga tushirgan shell. `Uid` to'rt qiymat, hammasi 0: root jarayon. `NSpid` bitta raqam, demak jarayon asosiy namespace'da. `stat` qatori xuddi shu ma'lumotni siqilgan holda beradi: ikkinchi maydon `comm` qavs ichida (qavs ichida bo'sh joy bo'lishi mumkin, shuning uchun parser oxirgi `)` bo'yicha bo'ladi), `pgrp` va `session` - process group va session. Oxirgi qatorda `vsize` baytda, `VmSize` esa kB da, ikkalasi bitta qiymatni bildiradi (virtual xotira hajmi, 36-darsda).

### Model: worker'lar va ularning PID'lari

Model kernelida jarayonlar oilasini ko'ramiz. `api` ikkita `worker` fork qiladi; ular bir xil dasturni bajaradi, lekin raqamlari boshqa. Bolalar uxlab turganda `ps` va daraxtni chop etamiz:

```os run
const k = new os.Kernel();
k.spawn(function* api(sys) {
  for (const n of [1, 2]) {
    yield sys.fork(function* (s) {
      const me = yield s.getpid();
      yield s.write(1, `worker ${n}: pid=${me}\n`);
      yield s.sleep(10);
      return 0;
    }, "worker");
  }
  yield sys.sleep(5);                 // bolalar uxlayotganda holatni suratga olamiz
  k.ps();
  k.tree();
  yield sys.wait();
  yield sys.wait();
  return 0;
}, { name: "api" });
k.run();
```

```text
worker 1: pid=3
worker 2: pid=4
 PID | PPID | PGID | SID | STAT | WCHAN    | CMD
-----+------+------+-----+------+----------+--------
 1   | 0    | 1    | 1   | Ss   | wait     | init
 2   | 1    | 1    | 1   | R    |          | api
 3   | 2    | 1    | 1   | S    | sleep 10 | worker
 4   | 2    | 1    | 1   | S    | sleep 10 | worker
init(1)
  api(2)
    worker(3)
    worker(4)
```

`init` (PID 1) hamma narsaning ildizi, `api` uning bolasi (PID 2), ikkala `worker` esa `api`ning bolalari (PID 3 va 4, PPID 2). Kod bir xil, lekin PID va xotira alohida. `STAT` ustunida `api` `R` (hozir bajarilmoqda, ya'ni `ps` chaqirgan), workerlar `S` (uxlayapti), `WCHAN` ustuni nima kutayotganini ko'rsatadi: `sleep 10`. Modelda PGID va SID ota'dan meros bo'lgani uchun hammasida 1. Real Linux'da shell har pipeline uchun yangi process group yaratadi, bu ham 22-darsda.

Xuddi shu modelda PID namespace: runtime konteyner jarayonini `clone(..., { newpid: true })` bilan yaratadi. Ichkarida u PID 1, tashqarida boshqa raqam:

```os run
// PID namespace: bitta jarayon ikki raqam bilan ko'rinadi
const k = new os.Kernel();
k.spawn(function* runtime(sys) {
  yield sys.clone(function* app(s) {
    const me = yield s.getpid();
    yield s.write(1, `konteyner ichida app: getpid()=${me}\n`);
    yield s.sleep(10);
    return 0;
  }, { newpid: true, name: "node" });
  yield sys.sleep(5);
  console.log("host ko'rinishi:");
  k.ps();
  console.log("konteyner ichidan ko'rinish (from = host PID 3):");
  k.ps({ from: 3 });
  yield sys.wait();
  return 0;
}, { name: "runtime" });
k.run();
```

```text
konteyner ichida app: getpid()=1
host ko'rinishi:
 PID | PPID | PGID | SID | STAT | WCHAN    | CMD
-----+------+------+-----+------+----------+---------
 1   | 0    | 1    | 1   | Ss   | wait     | init
 2   | 1    | 1    | 1   | R    |          | runtime
 3   | 2    | 1    | 1   | S    | sleep 10 | node
konteyner ichidan ko'rinish (from = host PID 3):
 PID | PPID | PGID | SID | STAT | WCHAN    | CMD
-----+------+------+-----+------+----------+------
 1   | 0    | 1    | 1   | S    | sleep 10 | node
```

Konteyner ichidagi `getpid()` 1 qaytaradi, host jadvalida esa o'sha jarayon 3-raqamli va `PPID` 2 (runtime). `k.ps({ from: 3 })` ichkaridan ko'rinishni beradi: faqat bitta qator, `PID 1`, `PPID 0`: tashqi dunyo ko'rinmaydi. Real Linux'da ham shunday: `docker exec` ichidagi `ps` host jarayonlarini ko'rsata olmaydi, host'dagi `ps` esa hamma konteynerlarni ko'radi.

### Mashq: jarayon pasporti

`passport(statusText)` funksiyasi `status` matnidan identifikatorlarni oladi: real va effective UID, setuid belgisi va `VmRSS` ni MB'da. Starter ishlaydi, lekin UID va xotira qismi to'ldirilmagan:

```os run
// /proc/<pid>/status matnidan jarayon pasportini chiqaring.
type Passport = { name: string; pid: number; ppid: number; ruid: number; euid: number; setuid: boolean; threads: number; rssMb: number };

function passport(statusText: string): Passport {
  const st = os.proc.status(statusText);
  // Uid qatori: "real effective saved fs", tab bilan ajratilgan
  // TODO: ruid va euid ni Uid dan oling, setuid - ular farq qilsa true
  // TODO: rssMb - VmRSS (kB) ni MB ga (1024 ga) aylantirib, bir xonali kasrgacha yaxlitlang
  return { name: String(st.Name), pid: Number(st.Pid), ppid: Number(st.PPid), ruid: 0, euid: 0, setuid: false, threads: Number(st.Threads), rssMb: 0 };
}

console.log(passport(os.proc.samples.status));
```

```os test
const a = passport(os.proc.samples.status);
const other = "Name:\tnode\nPid:\t9120\nPPid:\t1\nUid:\t1000\t0\t0\t0\nThreads:\t11\nVmRSS:\t  92160 kB\n";
const b = passport(other);
check("sleep: name, pid, ppid o'qiladi", () => a.name === "sleep" && a.pid === 4360 && a.ppid === 4359);
check("root jarayonda ruid va euid nol, setuid false", () => a.ruid === 0 && a.euid === 0 && a.setuid === false);
check("VmRSS 1744 kB = 1.7 MB", () => a.rssMb === 1.7);
check("boshqa matn: ruid 1000, euid 0, setuid true", () => b.ruid === 1000 && b.euid === 0 && b.setuid === true);
check("boshqa matn: 92160 kB = 90 MB, 11 thread", () => b.rssMb === 90 && b.threads === 11 && b.pid === 9120);
```

## Qachon qo'llamaslik kerak

PID'ga ishonish noto'g'ri bo'lgan joylar bor. Faylga yozilgan PID (pidfile) uzoq muddatli identifikator emas, yuqorida ko'rganimizdek raqam qayta ishlatiladi. Supervisor yo'q joyda `kill $(cat service.pid)` o'rniga `kill` dan oldin `/proc/<pid>/cmdline` yoki `starttime` ni tekshiring, yaxshisi servisni systemd yoki konteyner runtime'iga bering: ular bolani PID bilan emas, cgroup orqali kuzatadi.

Ikkinchi noto'g'ri tasavvur: "konteyner - bu virtual mashina, uning ichidagi jarayonlar boshqa narsa". Konteyner ichidagi jarayon host kernel'ida oddiy `task_struct`, faqat boshqa namespace'larda va cgroup'da turibdi. Shuning uchun host'dan `ps`, `top`, `strace -p`, `/proc/<pid>` bilan ko'rish mumkin va bu diagnostikada asosiy yo'l. PID namespace ham xavfsizlik chegarasi emas: u faqat ko'rinishni cheklaydi (kuchli izolyatsiya uchun capabilities, 86-dars, va seccomp, 90-dars, kerak).

Uchinchisi, jarayon sonini xotira o'lchovi deb bilish. Bitta jarayonda ko'p thread bo'lishi mumkin, shuning uchun `ps` qatorlari soni parallellik darajasini ko'rsatmaydi (`Threads:` ni qarang). Aksincha, `ps` dagi `VSZ` (virtual hajm) real xotira sarfi emas: u address space'ning katta qismi hali xotiraga bog'lanmagan (49-darsda RSS va PSS).

## Production'da

Kuzatish uchun qisqa ro'yxat:

- `ps -eo pid,ppid,pgid,sid,stat,nlwp,comm,args` jarayon oilasi va thread sonini ko'rsatadi; `pstree -p` daraxtni; `ps -L -p <pid>` thread'larni.
- `cat /proc/<pid>/status` identifikatorlar, `Uid`, `Threads`, `NSpid`, `VmRSS`, `CapEff` va signal holatini beradi. Konteynerdan host raqamini topish uchun `NSpid` ni o'qing.
- `cat /proc/sys/kernel/pid_max` va `/proc/sys/kernel/threads-max` joriy chegaralar; `ls /proc | grep -c '^[0-9]'` jarayonlar soni. Servis `fork: retry: Resource temporarily unavailable` bilan yiqilsa, avval PID maydonini (`pids.max` cgroup'da, 95-dars) tekshiring.
- Monitoring qoidalarida jarayonni nomi (`comm`, 15 belgi) emas, `cmdline` yoki systemd unit / cgroup bo'yicha toping.
- PID'ni faylda saqlashga majbur bo'lsangiz, `starttime` ni (`/proc/<pid>/stat` ning 22-maydoni) birga saqlang va `kill` oldidan solishtiring.

## Xulosa

- Jarayon - ishlayotgan dastur nusxasi; kernel uni bitta `task_struct` va unga bog'langan address space, fd jadvali, signal holati, credentials va namespace'lar bilan ifodalaydi.
- PID kernel hisoblagichidan beriladi va `pid_max` dan keyin aylanib, bo'shagan raqamni qayta ishlatadi: PID umr bo'yi noyob emas.
- Thread ham `task_struct`: har birining o'z TID'i bor, `getpid()` esa thread guruhi raqami TGID'ni qaytaradi.
- Real, effective, saved va filesystem UID'lar farq qilishi mumkin; fayl ruxsatlari effective (filesystem) UID bo'yicha tekshiriladi.
- PID namespace'da bir jarayon ikki raqamga ega: konteynerda PID 1, host'da boshqa; `NSpid` ikkalasini ko'rsatadi.
- `comm` 15 belgigacha qisqaradi: nom bo'yicha qidirishda `pgrep -f` va `cmdline` ishlating.
