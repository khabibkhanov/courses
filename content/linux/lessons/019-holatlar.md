---
n: 19
slug: holatlar
title: "Jarayon holatlari: R, S, D, Z, T; ps va top"
summary: "Jarayon umrining har lahzasida bitta holatda bo'ladi: R (ishga tayyor yoki ishlayotgan), S (signal bilan uyg'otiladigan uyqu), D (uzilmaydigan uyqu, odatda disk I/O), T va t (to'xtatilgan, trace qilinayotgan), Z (zombie), I (kernel thread'ning bo'sh turishi). Dars shu holatlarni kernel'dagi task state bayroqlari bilan bog'laydi, ps STAT va WCHAN ustunlari, top sarlavhasi va /proc/<pid>/stat dagi harfni o'qishni o'rgatadi. Real mashinada har holat yaratiladi: dd oflag=direct bilan D, SIGSTOP bilan T, gdb bilan t, bola wait qilinmasa Z, D jarayonning kernel stack'i ko'riladi. Laboratoriya modelida jarayon R, S, T, Z orqali o'tadi, D holatini uzoq ushlab turgan jarayonlarni ps suratlaridan topadigan funksiya yoziladi."
duration: 55
sources:
  - id: man-ps
    note: "PROCESS STATE CODES (D, I, R, S, T, t, X, Z) va STAT ustunidagi qo'shimcha belgilar (<, N, L, s, l, +), -o stat, wchan"
  - id: man-top
    note: "sarlavhadagi Tasks qatori (running, sleeping, stopped, zombie) va S ustuni"
  - id: man-proc-pid-stat
    note: "/proc/<pid>/stat 3-maydon (state) qiymatlari va ularning versiyalar bo'yicha o'zgarishi; status faylidagi State qatori"
  - id: k-proc
    note: "/proc fayl tizimi: jarayon holati va wchan qanday chiqarilishi (fs/proc/array.c)"
quiz:
  - q: "Backup jarayoni `ps` da `D` holatida qotib qolgan, `kill -9` esa hech narsa o'zgartirmadi. Nima uchun?"
    options:
      - "`kill -9` uchun root kerak: `sudo` siz SIGKILL kernel tomonidan rad etiladi"
      - "Jarayon uzilmaydigan uyquda: signal I/O tugagandan keyingina yetkaziladi"
      - "`D` - zombie belgisi: jarayon o'lib bo'lgan, shuning uchun SIGKILL ta'sir qilmaydi"
      - "`D` - dastur `sigprocmask` bilan SIGKILL'ni bloklab qo'ygan degani"
    answer: 1
    explain: "D holatida jarayon kernel ichida muhim joyda (masalan sahifa yoki lock ushlab I/O tugashini kutmoqda) va signal bilan uzilmaydi: bu kernel ma'lumot tuzilmalarini yarim holatda qoldirmaslik uchun. Signal kutilayotgan bo'lib turadi va kutish tugagach yetkaziladi. NFS yoki o'lik disk bo'lsa bu juda uzoq davom etishi mumkin. `Z` esa boshqa holat va SIGKILL uni zombie bo'lishdan to'xtata olmaydi, chunki jarayon allaqachon o'lgan."
  - q: "4 yadroli serverda `top` CPU 95% idle ko'rsatadi, lekin load average 14. Qaysi tushuntirish eng ehtimol?"
    options:
      - "Load average RAM bandligidan hisoblanadi: 14 xotira yetishmayotganini bildiradi"
      - "Hyper-threading har bir task'ni ikki marta sanab, load'ni sun'iy ko'taradi"
      - "Kernel load'ni 5 daqiqada bir yangilaydi: 14 allaqachon eskirgan qiymat"
      - "Ko'p task `D` holatida: ular CPU ishlatmaydi, lekin load average'ga qo'shiladi"
    answer: 3
    explain: "Linux load average ishga tayyor (R) va uzilmaydigan uyquda (D) turgan task'larni sanaydi. Shuning uchun disk sekinlashganda CPU bo'sh bo'lsa ham load o'sadi. Tekshirish: `ps -eo pid,stat,wchan:25,comm | awk '$2 ~ /^D/'` va `/proc/<pid>/stack`. Yangilanish oralig'i va hyper-threading bu farqni bermaydi (34-darsda load average batafsil)."
  - q: "Terminalda uzoq buyruq ishlayotganda Ctrl+Z bosildi, jarayon `T` holatiga o'tdi. Uni qanday davom ettirish mumkin?"
    options:
      - "SIGCONT yuborish: `fg`, `bg` yoki `kill -CONT <pid>`"
      - "Faqat `kill -9`: to'xtatilgan jarayon davom ettirilmaydi"
      - "Qayta ishga tushirish: `T` - jarayon tugaganini bildiradi"
      - "Kutish kifoya: kernel uni bir necha soniyada o'zi uyg'otadi"
    answer: 0
    explain: "Ctrl+Z terminal drayveri SIGTSTP yuboradi; jarayon T holatiga o'tadi va SIGCONT kelguncha CPU olmaydi. `fg` va `bg` shell tomonidan SIGCONT yuboradi. T o'lim emas, kernel o'zi qaytarmaydi, `kill -9` esa uni o'ldiradi."
  - q: "`ps` da bir nechta `Z` (`<defunct>`) qator bor. Ular haqida to'g'ri gap qaysi?"
    options:
      - "Ular xotira va CPU'ni to'liq ushlab turadi, `kill -9` bilan tozalash kerak"
      - "Ular ishlayotgan jarayonlar: `exec` paytida nomi vaqtincha `<defunct>` bo'ladi"
      - "Ular tugagan: faqat PID va exit status yozuvi qolgan, ota `wait()` qilishi kerak"
      - "Ular uzilmaydigan uyquda: I/O tugashi bilan o'zlari ishlashda davom etadi"
    answer: 2
    explain: "Zombie o'lgan jarayon: kodi, xotirasi, fd'lari yo'q, faqat `task_struct`ning kichik qismi va exit status qolgan, ota `wait()` qilmaguncha. `kill -9` yordam bermaydi (o'ldiriladigan narsa yo'q). Ota'ni to'g'ri `wait` qildiring yoki ota'ni to'xtating: u o'lsa zombie PID 1 ga o'tadi va yig'iladi (20-dars)."
  - q: "`ps -eo pid,stat,comm` da servis `Ssl` belgilari bilan turibdi. Bu nimani bildiradi?"
    options:
      - "S - stopped, s - swap'ga chiqarilgan, l - xotirada qulflangan"
      - "S - interruptible sleep, s - session leader, l - ko'p thread"
      - "S - uyqu, s - chuqur uyqu, l - juda uzoq davom etayotgan uyqu"
      - "S - ishga tushgan, s - shell ichida, l - log faylga yozayotgan"
    answer: 1
    explain: "Birinchi harf asosiy holat, keyingilari qo'shimcha belgilar: `s` - session leader, `l` - `CLONE_THREAD` bilan ko'p thread'li, `<` va `N` - priority, `L` - xotirada qulflangan sahifalar, `+` - foreground process group. Node.js servisning `Ssl` bo'lishi odatiy: uxlayapti (epoll'da hodisa kutmoqda), thread pool bor."
  - q: "`ps` da 'sleep' jarayoni `t` holatida, `/proc/<pid>/status` da `TracerPid: 4812` ko'rinadi. Nima bo'lgan?"
    options:
      - "Jarayon Ctrl+Z bilan to'xtatilgan: 4812 - uni to'xtatib qo'ygan shell'ning PID'i"
      - "Jarayonni OOM killer belgilab qo'ygan: 4812 - uning navbatdagi qurbonining raqami"
      - "4812 (masalan gdb yoki strace) uni ptrace orqali to'xtatib turibdi"
      - "Jarayon zombie bo'lgan: 4812 - uni hozir `wait` qilayotgan ota"
    answer: 2
    explain: "Kichik `t` - debugger yoki tracer to'xtatgan holat (Linux 2.6.33 dan), katta `T` esa job control signal'i bilan to'xtatish. `TracerPid` shu kuzatuvchining PID'i. Debuggerni ajratsangiz (detach) jarayon davom etadi. Production'da `gdb -p` bilan ulanib qo'yib ketilgan jarayon xizmatni qotirib qo'yishi mumkin."
  - q: "`dd oflag=direct` yozayotganda 8 ta namuna olindi: 6 tasida `D`, 2 tasida `R`. Bu natijadan qanday xulosa to'g'ri?"
    options:
      - "Jarayon vaqtining katta qismini disk kutishda o'tkazadi, ya'ni u I/O-bound"
      - "Jarayon nosoz: `D` holati faqat disk yoki drayver xatosida paydo bo'ladi"
      - "Jarayon CPU-bound: `D` holati diskdan emas, CPU navbatidan kutishni bildiradi"
      - "Xulosa chiqmaydi: 8 ta namunadagi holat tasodifiy, vaqt ulushini bermaydi"
    answer: 0
    explain: "Davriy `ps` suratlari jarayon vaqtini qaysi holatda o'tkazayotganining statistik bahosini beradi. D ulushi yuqori bo'lsa jarayon I/O kutadi, R yuqori bo'lsa CPU kerak. D normal holat: sinxron disk yozish aynan shunday ko'rinadi. Faqat uzoq (daqiqalab) D bo'lsa va WCHAN o'zgarmasa muammo."
task:
  title: "Uzoq D holatidagi jarayonlar"
  prompt: |
    `stuckInD(snapshots)` funksiyasini to'ldiring. Kirish - `ps -eo pid,stat,wchan:20,comm` chiqishining bir nechta ketma-ket suratlari (matn massivi). Funksiya **hamma suratda** mavjud va STAT'i `D` harfi bilan boshlanadigan (`D`, `D<`, `DN`, `DL` kabi) jarayonlarni qaytaradi: `{ pid, comm, wchan }` (`wchan` birinchi suratdagi qiymat). Natija PID bo'yicha o'sish tartibida.

    Bitta suratda D bo'lib, keyingisida R yoki S bo'lgan jarayon "uzoq D" emas. Qaysidir suratda umuman yo'q jarayon ham chiqarilmaydi. Starter faqat birinchi suratga qaraydi, shuning uchun testlardan yiqiladi. `parse` tayyor.
  lang: ts
  starter: |
    // `ps -eo pid,stat,wchan:20,comm` ning bir nechta suratidan uzoq D holatida turganlarni toping.
    type Row = { pid: number; stat: string; wchan: string; comm: string };
    type Stuck = { pid: number; comm: string; wchan: string };

    function parse(snapshot: string): Row[] {
      return snapshot.trim().split("\n").slice(1).map((line) => {
        const [pid, stat, wchan, comm] = line.trim().split(/\s+/);
        return { pid: Number(pid), stat, wchan, comm };
      });
    }

    function stuckInD(snapshots: string[]): Stuck[] {
      // TODO: faqat HAR BIR suratda mavjud va STAT'i "D" bilan boshlanadigan PID'larni qaytaring
      // (D, D<, DN, DL... hammasi D holati). Natija PID bo'yicha o'sish tartibida.
      const rows = parse(snapshots[0]);
      return rows.filter((r) => r.stat.startsWith("D")).map((r) => ({ pid: r.pid, comm: r.comm, wchan: r.wchan }));
    }

    const s1 = `  PID STAT WCHAN                COMMAND
      101 S    hrtimer_nanosleep    sleep
      202 D    iomap_dio_rw         dd
      303 R    -                    node
      404 D    nfs_wait_bit         backup`;
    const s2 = `  PID STAT WCHAN                COMMAND
      101 S    hrtimer_nanosleep    sleep
      202 R    -                    dd
      303 R    -                    node
      404 D    nfs_wait_bit         backup`;
    console.log(stuckInD([s1, s2]));
  solution: |
    // `ps -eo pid,stat,wchan:20,comm` ning bir nechta suratidan uzoq D holatida turganlarni toping.
    type Row = { pid: number; stat: string; wchan: string; comm: string };
    type Stuck = { pid: number; comm: string; wchan: string };

    function parse(snapshot: string): Row[] {
      return snapshot.trim().split("\n").slice(1).map((line) => {
        const [pid, stat, wchan, comm] = line.trim().split(/\s+/);
        return { pid: Number(pid), stat, wchan, comm };
      });
    }

    function stuckInD(snapshots: string[]): Stuck[] {
      const parsed = snapshots.map(parse);
      const first = parsed[0].filter((r) => r.stat.startsWith("D"));
      return first
        .filter((r) => parsed.every((rows) => rows.some((x) => x.pid === r.pid && x.stat.startsWith("D"))))
        .map((r) => ({ pid: r.pid, comm: r.comm, wchan: r.wchan }))
        .sort((a, b) => a.pid - b.pid);
    }

    const s1 = `  PID STAT WCHAN                COMMAND
      101 S    hrtimer_nanosleep    sleep
      202 D    iomap_dio_rw         dd
      303 R    -                    node
      404 D    nfs_wait_bit         backup`;
    const s2 = `  PID STAT WCHAN                COMMAND
      101 S    hrtimer_nanosleep    sleep
      202 R    -                    dd
      303 R    -                    node
      404 D    nfs_wait_bit         backup`;
    console.log(stuckInD([s1, s2]));
  solutionNotes: |
    - Bitta surat holatning lahzalik rasmi: jarayon D da bir lahza turishi normal (har sinxron I/O shunday). Muammo - bir necha ketma-ket suratda D va `wchan` o'zgarmasligi.
    - Birinchi suratdagi D'lardan boshlab, qolgan suratlarda xuddi shu PID'ning D ekanini `every` bilan tekshiramiz; shunda yo'qolgan yoki holati o'zgargan PID chiqib ketadi.
    - `startsWith("D")` kerak, chunki `ps` STAT'ga belgilar qo'shadi (`D<`, `DN`, `DL`).
    - Natijani PID bo'yicha saralash testlarda tartibni barqaror qiladi, chunki `ps` chiqishi turli tartibda kelishi mumkin.
  checklist:
    - "Hamma suratlar parse qilinadi, har birida PID bo'yicha qidiriladi"
    - "STAT `D` harfi bilan boshlanishi tekshiriladi (qo'shimcha belgilar bilan)"
    - "Faqat hamma suratda D bo'lganlar qoladi"
    - "Natija PID bo'yicha tartiblanadi, `wchan` birinchi suratdan olinadi"
---

## Muammo

Servisda yangilanish paytida backup jarayoni qotib qoldi. `ps` uning yonida `D` harfini ko'rsatadi, `kill -9` esa hech narsani o'zgartirmaydi. Boshqa safar monitoring load average 14 deb signal berdi, lekin `top` da CPU 95% bo'sh. Uchinchi holat: `ps` chiqishida o'nlab `<defunct>` qatorlar, ularni `kill -9` bilan ham tozalab bo'lmayapti. To'rtinchisi: Ctrl+Z bosilgan skript `T` holatida abadiy turibdi.

Bularning hammasi bitta savolga tayanadi: kernel jarayonning hozirgi holatini qanday yuritadi va `ps`, `top`, `/proc` bu holatni qanday ko'rsatadi. Har harf (R, S, D, T, t, Z, I) jarayon bilan nima bo'layotganini aniq bildiradi va har biri uchun boshqa tashxis va boshqa chora kerak. Bu darsda holatlarni kernel bayroqlari bilan bog'laymiz, real mashinada har birini yaratamiz va `ps`, `top` hamda `/proc/<pid>/stack` bilan ko'ramiz.

## Asosiy g'oya

### Holat nima uchun kerak

CPU'da bir vaqtda bitta jarayon (har yadroda bittadan) ishlaydi, qolganlari kutadi. Kutishning sabablari har xil: CPU navbati, ma'lumot (disk, tarmoq, pipe), vaqt (`sleep`), signal yoki ota'ning `wait()` chaqiruvi. Scheduler (27-dars) faqat CPU berishga tayyor jarayonlarni ko'rishi kerak, shuning uchun har `task_struct`da holat maydoni bor (`__state`). Jarayon CPU'ni berib uxlaganda holatini o'zgartiradi va kutilayotgan hodisa kelganda kernel uni yana tayyor holatga qaytaradi (wakeup). Sleep ichida jarayon CPU olmaydi, shuning uchun uxlayotgan o'n minglab jarayon serverni sekinlashtirmaydi.

### Holatlar jadvali

`/proc/<pid>/status` dagi `State:` qatori, `stat` ning 3-maydoni va `ps` ning `STAT` ustuni bir xil harflarni ishlatadi. Kernel manba kodida (`fs/proc/array.c`) ularning ro'yxati bor:

| Harf | Kernel nomi | Ma'no |
|---|---|---|
| R | running | CPU'da ishlayapti yoki runqueue'da navbat kutyapti |
| S | sleeping | hodisa kutyapti, signal bilan uyg'otilishi mumkin |
| D | disk sleep | uzilmaydigan uyqu, signal bilan uyg'onmaydi, odatda I/O |
| T | stopped | job control signal'i (SIGSTOP, SIGTSTP) bilan to'xtatilgan |
| t | tracing stop | debugger (ptrace) to'xtatgan |
| Z | zombie | tugagan, ota hali `wait()` qilmagan |
| X | dead | yo'q bo'lish arafasida, odatda ko'rinmaydi |
| I | idle | bo'sh turgan kernel thread (Linux 4.14 dan) |

`R` haqida muhim nuqta: `ps` ishlayotgan va navbat kutayotgan jarayonni ajratmaydi. 4 yadroli mashinada 12 ta `R` jarayon bo'lsa, ulardan faqat 4 tasi haqiqiy CPU olgan. Qolganlar navbatda turibdi va bu sekinlashuvning belgisi (30-33-darslar).

```mermaid
stateDiagram-v2
    [*] --> R: "fork()"
    R --> S: "kutish (read, sleep, futex)"
    S --> R: "hodisa yoki signal"
    R --> D: "kernel ichida uzilmas kutish (I/O)"
    D --> R: "I/O tugadi"
    R --> T: "SIGSTOP, SIGTSTP"
    T --> R: "SIGCONT"
    R --> t: "ptrace to'xtatdi"
    t --> R: "debugger davom ettirdi"
    R --> Z: "exit()"
    Z --> [*]: "ota wait() qildi"
```

### S va D: ikki xil uyqu

Jarayon kutganda kernel `set_current_state` bilan holatni o'zgartiradi va `schedule()` ni chaqiradi. Ikki asosiy variant bor.

**Interruptible sleep (S, `TASK_INTERRUPTIBLE`)**: kutish signal bilan uziladi. `read()` ichida uxlayotgan jarayonga SIGTERM kelsa, u uyg'onadi, signal handler ishlaydi va system call `EINTR` bilan qaytadi (yoki restart qilinadi). Hamma "normal" kutish shunday: `sleep`, pipe va socket'dan o'qish, `epoll_wait`, `futex`. Node.js servisining tinch holati ham `S`: event loop `epoll_wait` da uxlayapti.

**Uninterruptible sleep (D, `TASK_UNINTERRUPTIBLE`)**: signal uyg'otmaydi. Kernel buni jarayon yarim bajarilgan operatsiyada turganda ishlatadi: masalan ma'lumot sahifaga yozilmoqda va I/O tugamaguncha uni yarim holatda tashlab bo'lmaydi. Signal navbatga tushadi, lekin kutish tugagach yetkaziladi. Shu sababli `D` da qotgan jarayonni `kill -9` bilan o'ldirib bo'lmaydi. Kernel'da uning yumshoq varianti ham bor: `TASK_KILLABLE` (uzilmaydigan uyqu + faqat o'limga olib keluvchi signal uyg'otadi), NFS kabi uzoq kutishlarda ishlatiladi; `ps` uni baribir `D` deb ko'rsatadi. Disk sekin, NFS server o'lik yoki block device yomonlashganda D jarayonlar to'planadi. Load average'ga R va D birga qo'shiladi: D'dagi jarayon CPU olmasa ham "ish kutayotgan" hisoblanadi, shuning uchun CPU bo'sh bo'lsa ham load o'sishi mumkin (34-dars).

### T, t va Z

`T` - job control. Terminalda Ctrl+Z SIGTSTP yuboradi, `kill -STOP` SIGSTOP yuboradi; jarayon to'xtaydi va SIGCONT kelguncha CPU olmaydi (`fg` va `bg` shuni yuboradi, 22-dars). `t` - tracing stop: `gdb`, `strace` kabi tracer jarayonni `ptrace` bilan to'xtatdi; `status` dagi `TracerPid` kimligini ko'rsatadi. `Z` - zombie: jarayon o'lgan, kodi va xotirasi bo'shagan, faqat `task_struct` va exit status ota uchun saqlangan (18-dars). Zombie'ni o'ldirib bo'lmaydi, uni ota yig'adi yoki ota o'lganda PID 1 yig'adi (20-dars).

## Chuqurroq: ps ustunlari, wchan va top

### STAT qo'shimcha belgilari va WCHAN

`ps` ning `STAT` ustuni asosiy holat harfidan keyin qo'shimcha belgilar qo'shadi: `<` yuqori priority, `N` past priority (nice), `L` xotirada qulflangan sahifalar, `s` session leader, `l` ko'p thread'li (`CLONE_THREAD`), `+` foreground process group. Node.js servisi uchun `Ssl` odatiy: uxlayapti, session leader, ko'p thread'li (libuv threadpool va V8 yordamchi thread'lari, 21-dars). Kernel thread'lar `S`, `I`, `I<` bo'ladi: `kworker` workqueue thread'lari ish bo'lmasa `I`.

`WCHAN` ("wait channel") ustuni jarayon kernel'ning qaysi funksiyasida uxlayotganini ko'rsatadi: `hrtimer_nanosleep` (`sleep`), `anon_pipe_read` (pipe'dan o'qish), `do_signal_stop` (T), `ptrace_stop` (t), `iomap_dio_rw` (direct I/O). Ustun bo'sh yoki `-` bo'lsa jarayon uxlamayapti. Bu D holatini tashxislashda eng arzon belgi: ko'p jarayon bir xil WCHAN'da turgan bo'lsa, kutish bitta manbada (masalan NFS yoki bitta disk). Root uchun `/proc/<pid>/stack` kernel stack'ni to'liq beradi.

### top va holat sanoqlari

`top` sarlavhasidagi `Tasks:` qatori holatlar bo'yicha yig'indi beradi: total, running, sleeping, stopped, zombie. D uchun hisoblagich yo'q: uni topish uchun `ps` ishlatiladi (quyida real tekshiruv). Har jarayon qatoridagi `S` ustuni xuddi `ps` dagi harf. `top` ning `%CPU` ustuni esa holat emas, kuzatuv oralig'idagi CPU vaqti ulushi: `R` jarayon `%CPU` 100 bo'lishi mumkin, `S` jarayon deyarli 0.

### Hung task detektori

D holatida qotgan jarayonlarni kernel o'zi ham kuzatadi (`CONFIG_DETECT_HUNG_TASK`): `kernel.hung_task_timeout_secs` dan ko'proq vaqt D'da turgan va hech qachon scheduler tomonidan tanlanmagan task haqida `dmesg` ga ogohlantirish yozadi. Bu mashinada qiymat 120 soniya; hujjatga ko'ra 0 tekshiruvni o'chiradi. Ogohlantirishda kernel stack ham chop etiladi, u disk yoki NFS aybini ko'rsatadi (110-darsda kernel loglari).

## Misol: holatlarni ko'rish

### Real mashinada hamma holatlar

Har holatni yaratamiz: `sleep` (S), `kill -STOP` (T), Python tsikli (R), ota `wait` qilmaydigan bola (Z) va `gdb` bilan ulangan jarayon (t):

```bash
sleep 300 & S=$!
sleep 300 & T=$!; sleep 0.3; kill -STOP $T
python3 -c 'while True: pass' & R=$!
sh -c 'sleep 0.2 & exec sleep 300' & Zp=$!       # exec: sh o'rniga sleep, bolani wait qilmaydi
sleep 300 & TR=$!
gdb -p $TR -batch -ex "shell ps -o pid,stat,wchan:20,comm -p $TR"
ps -o pid,ppid,stat,wchan:22,comm -p $R,$S,$T
ps -o pid,ppid,stat,comm -p $Zp --ppid $Zp
```

```text
--- asosiy holatlar
  PID  PPID STAT WCHAN                  COMMAND
18524 18522 S    hrtimer_nanosleep      sleep
18525 18522 T    do_signal_stop         sleep
18527 18522 R    -                      python3
--- zombie: ota exec qilib sleep'ga aylandi, bolani wait qilmaydi
  PID  PPID STAT COMMAND
18528 18522 S    sleep
18530 18528 Z    sleep
--- gdb ulangan jarayon
18531 t    ptrace_stop          sleep
```

`S` jarayon `hrtimer_nanosleep` da, ya'ni `sleep` ning kernel taymerida uxlayapti. `T` jarayon `do_signal_stop` da turibdi: SIGSTOP kelganda to'xtash funksiyasi. `R` ning `WCHAN` si `-`: u uxlamayapti. `Z` jarayon (18530) `sleep 0.2` ning o'zi: u tugagan, lekin ota (18528, `exec` bilan `sleep 300` ga aylangan sobiq shell) uni hech qachon `wait` qilmaydi, shuning uchun u `Z` va `ps` uni `<defunct>` deb ko'rsatadi. `gdb` ulangan jarayon `t` holatida, `ptrace_stop` da.

### D holati: dd bilan

D holatini yaratish qiyinroq: jarayon kernel ichida I/O kutishi kerak. `dd oflag=direct` page cache'ni chetlab diskka to'g'ridan-to'g'ri yozadi, shuning uchun vaqtining ko'pini D'da o'tkazadi. Uni 0,1 soniya oralig'ida sakkiz marta kuzatamiz:

```bash
dd if=/dev/zero of=/tmp/l19big bs=4M count=300 oflag=direct &
for i in 1 2 3 4 5 6 7 8; do ps -o pid,stat,wchan:25,comm -C dd | tail -n +2; sleep 0.1; done
```

```text
18761 D    iomap_dio_rw              dd
18761 D    iomap_dio_rw              dd
18761 D    iomap_dio_rw              dd
18761 R    -                         dd
18761 D    iomap_dio_rw              dd
18761 D    iomap_dio_rw              dd
18761 D    iomap_dio_rw              dd
18761 R    iomap_dio_rw              dd
```

Sakkizta namunadan oltitasi `D`, ikkitasi `R` (CPU'da qisqa ishlayapti: keyingi blokni tayyorlayapti). WCHAN doim `iomap_dio_rw`: jarayon direct I/O tugashini kutyapti. Yana bir kuzatuv: jarayon D'dayotganda `/proc/<pid>/stack` kernel stack'ni to'liq beradi (root bilan):

```bash
cat /proc/$(pgrep -x dd | head -1)/stack
```

```text
[<0>] __iomap_dio_rw+0x641/0x940
[<0>] iomap_dio_rw+0xe/0x40
[<0>] ext4_file_write_iter+0x39e/0xaa0
[<0>] vfs_write+0x28e/0x580
[<0>] ksys_write+0x77/0x110
[<0>] do_syscall_64+0x71/0x290
[<0>] entry_SYSCALL_64_after_hwframe+0x76/0x7e
```

Stack pastdan yuqoriga o'qiladi: user space'dan `write` system call'i kirdi (`do_syscall_64`), `vfs_write` VFS qatlamiga o'tdi (64-dars), ext4 fayl tizimi yozuvni oldi (`ext4_file_write_iter`) va `iomap_dio_rw` diskdan javob kutyapti. Bu real D tashxisining asosi: "nima kutyapti" degan savolga javob shu yerda. Faylni yozib bo'lgach o'chirib tashladik.

### top sarlavhasi

```bash
top -b -n1 | head -3
```

```text
top - 17:55:11 up 43 min,  0 user,  load average: 1.94, 2.03, 1.11
Tasks: 122 total,   2 running, 112 sleeping,   0 stopped,   8 zombie
%Cpu(s): 40.0 us,  2.5 sy,  0.0 ni, 55.0 id,  0.0 wa,  0.0 hi,  2.5 si,  0.0 st 
```

`Tasks:` qatori: 2 running, 112 sleeping, 0 stopped, 8 zombie. Load average 1.94 va CPU 55% idle: bu holda load R bilan bog'liq. Lekin bu qatorda D uchun hisoblagich yo'q. Buni tekshiramiz: uchta `dd oflag=direct` D holatida turganda bitta `top` chiqishini olib, sarlavhani va shu chiqishdagi `S` ustuni sanog'ini solishtiramiz (ikki alohida buyruq emas, shunda sonlar bir lahzaga tegishli bo'ladi):

```bash
top -b -n1 -w 200 > /tmp/l19top.txt
sed -n 2p /tmp/l19top.txt
awk 'NR>7 {print $8}' /tmp/l19top.txt | sort | uniq -c | tr '\n' ' '
```

```text
Tasks: 107 total,   1 running, 106 sleeping,   0 stopped,   0 zombie
      3 D      55 I       1 R      48 S 
```

Ro'yxatda uchta `D` bor (`dd` lar), lekin sarlavhada `D` uchun alohida hisoblagich yo'q: `106 sleeping` = 3 `D` + 55 `I` + 48 `S`. Demak `top` sarlavhasidagi "sleeping" uzilmaydigan uyquni (D) va kernel thread'larning `I` holatini ham o'z ichiga oladi va D'ni alohida ko'rsatmaydi: D jarayonlarni `ps` (`STAT` bo'yicha) yoki `vmstat` ning `b` ustuni bilan qidiring.

### Model: jarayon holatlari orqali

Laboratoriya modeli holatlarni R, S, T, Z bilan beradi (D yo'q: modelda disk I/O ham yo'q). Bola jarayonni kuzatamiz: u uxlaydi, pipe'da kutadi, ota uni SIGSTOP bilan to'xtatadi, SIGCONT bilan davom ettiradi, bola tugaydi va ota hali `wait` qilmaguncha zombie bo'ladi:

```os run
// Bitta jarayonning hayoti: R -> S -> T -> S -> Z -> (yig'ildi)
const k = new os.Kernel();
const rows: { daqiqa: string; STAT: string; WCHAN: string }[] = [];
k.spawn(function* sh(sys) {
  const [r, w] = yield sys.pipe();
  const c = yield sys.fork(function* (s) {
    yield s.sleep(10);                    // vaqtni kutadi
    yield s.read(r);                      // pipe'dan ma'lumot kutadi
    return 0;
  }, "worker");
  const snap = (daqiqa: string) => {
    const p = k.procs.get(c);
    rows.push({ daqiqa, STAT: p ? p.state : "-", WCHAN: p ? (p.blockWhat ?? "") : "" });
  };
  snap("fork'dan keyin");
  yield sys.sleep(2);   snap("sleep(10) ichida");
  yield sys.sleep(10);  snap("pipe'dan o'qimoqda");
  yield sys.kill(c, "SIGSTOP"); yield sys.yield(); snap("SIGSTOP yuborildi");
  yield sys.kill(c, "SIGCONT"); yield sys.yield(); snap("SIGCONT yuborildi");
  yield sys.write(w, "x");
  yield sys.sleep(1);   snap("tugadi, ota wait qilmadi");
  yield sys.wait();     snap("wait() dan keyin");
  return 0;
}, { name: "sh" });
k.run();
os.table(rows);
```

```text
 daqiqa                   | STAT | WCHAN
--------------------------+------+---------------
 fork'dan keyin           | R    |
 sleep(10) ichida         | S    | sleep 10
 pipe'dan o'qimoqda       | S    | read pipe:[1]
 SIGSTOP yuborildi        | T    | read pipe:[1]
 SIGCONT yuborildi        | S    | read pipe:[1]
 tugadi, ota wait qilmadi | Z    |
 wait() dan keyin         | -    |
```

`fork` dan keyin bola `R` (hali CPU olmagan, lekin tayyor). `sleep(10)` da `S`, `WCHAN` kutish sababini beradi: `sleep 10`. Keyin pipe'dan o'qishda `S` va `read pipe:[1]`. SIGSTOP dan keyin `T` (model eski `WCHAN` qiymatini saqlab qoladi, real Linux'da bu `do_signal_stop` bo'lardi), SIGCONT dan keyin yana `S`. Bola tugagach `Z`: ota hali `wait()` chaqirmagan. `wait()` dan keyin yozuv yo'q (`-`): PID bo'shadi. Bu jadval yuqoridagi real holat diagrammasining modeli.

### Namunalardan statistika

Bitta `ps` surati holatning lahzalik rasmi. Jarayon vaqtining qaysi qismini qaysi holatda o'tkazayotganini bilish uchun ko'p namuna olinadi (yuqoridagi `dd` kuzatuvi). Real sakkiz namunani hisoblaymiz va `status` hamda `stat` fayllaridagi holat maydonlarini o'qiymiz:

```os run
// `dd oflag=direct` ustida 0.1 s oralig'ida olingan 8 ta `ps -o stat,wchan` namunasi (real, shu mashinada)
const namunalar = [
  "D iomap_dio_rw", "D iomap_dio_rw", "D iomap_dio_rw", "R -",
  "D iomap_dio_rw", "D iomap_dio_rw", "D iomap_dio_rw", "R iomap_dio_rw",
];
const sanoq = new Map<string, number>();
for (const n of namunalar) {
  const [stat] = n.split(" ");
  sanoq.set(stat, (sanoq.get(stat) ?? 0) + 1);
}
os.table([...sanoq].map(([holat, soni]) => ({ holat, namuna: soni, ulush: `${Math.round((soni / namunalar.length) * 100)}%` })));

// /proc/<pid>/stat dagi 3-maydon (state) va status'dagi State: qatori
const stat = os.proc.stat(os.proc.samples.stat);
const st = os.proc.status(os.proc.samples.status);
console.log(`stat.state=${stat.state}  status.State="${st.State}"  voluntary=${st.voluntary_ctxt_switches} nonvoluntary=${st.nonvoluntary_ctxt_switches}`);
```

```text
 holat | namuna | ulush
-------+--------+-------
 D     | 6      | 75%
 R     | 2      | 25%
stat.state=S  status.State="S (sleeping)"  voluntary=1 nonvoluntary=0
```

Jadval: 75% namuna `D`, 25% `R`. Bu `dd` ning I/O-bound ekanini bildiradi: vaqtining to'rtdan uch qismini disk kutish bilan o'tkazadi. D o'z-o'zidan nosozlik emas, har sinxron disk operatsiyasi shunday ko'rinadi. Ikkinchi qator `sleep` jarayonining holat maydonlarini beradi: `stat` da bitta harf (`S`), `status` da `S (sleeping)`. `voluntary_ctxt_switches` jarayon o'zi uxlash uchun CPU'ni bergan marta, `nonvoluntary` - scheduler uni majburan almashtirgan marta (33-dars).

### Mashq: uzoq D'dagi jarayonlar

Amaliy vazifa: bitta suratda D oddiy, lekin bir necha ketma-ket suratda D va bir xil `wchan` qotib qolganlikning belgisi. `ps` suratlari massividan shunday jarayonlarni topadigan funksiya yozing. Starter faqat birinchi suratga qaraydi:

```os run
// `ps -eo pid,stat,wchan:20,comm` ning bir nechta suratidan uzoq D holatida turganlarni toping.
type Row = { pid: number; stat: string; wchan: string; comm: string };
type Stuck = { pid: number; comm: string; wchan: string };

function parse(snapshot: string): Row[] {
  return snapshot.trim().split("\n").slice(1).map((line) => {
    const [pid, stat, wchan, comm] = line.trim().split(/\s+/);
    return { pid: Number(pid), stat, wchan, comm };
  });
}

function stuckInD(snapshots: string[]): Stuck[] {
  // TODO: faqat HAR BIR suratda mavjud va STAT'i "D" bilan boshlanadigan PID'larni qaytaring
  // (D, D<, DN, DL... hammasi D holati). Natija PID bo'yicha o'sish tartibida.
  const rows = parse(snapshots[0]);
  return rows.filter((r) => r.stat.startsWith("D")).map((r) => ({ pid: r.pid, comm: r.comm, wchan: r.wchan }));
}

const s1 = `  PID STAT WCHAN                COMMAND
  101 S    hrtimer_nanosleep    sleep
  202 D    iomap_dio_rw         dd
  303 R    -                    node
  404 D    nfs_wait_bit         backup`;
const s2 = `  PID STAT WCHAN                COMMAND
  101 S    hrtimer_nanosleep    sleep
  202 R    -                    dd
  303 R    -                    node
  404 D    nfs_wait_bit         backup`;
console.log(stuckInD([s1, s2]));
```

```os test
check("ikki suratda ham D bo'lgan faqat 404", () => {
  const r = stuckInD([s1, s2]);
  return r.length === 1 && r[0].pid === 404 && r[0].comm === "backup" && r[0].wchan === "nfs_wait_bit";
});
check("bitta suratdagi D (dd 202) uzoq deb hisoblanmaydi", () => !stuckInD([s1, s2]).some((r) => r.pid === 202));
const a = `PID STAT WCHAN COMMAND
 7 D< io_schedule kworker
 5 DN folio_wait_bit rsync
 9 S pipe_read cat`;
const b = `PID STAT WCHAN COMMAND
 5 D folio_wait_bit rsync
 7 D< io_schedule kworker
 9 D pipe_read cat`;
const c = `PID STAT WCHAN COMMAND
 9 S pipe_read cat
 7 DL io_schedule kworker
 5 D folio_wait_bit rsync`;
check("D, D<, DN, DL hammasi D; natija PID bo'yicha tartiblangan", () => {
  const r = stuckInD([a, b, c]);
  return r.map((x) => x.pid).join(",") === "5,7";
});
check("PID bitta suratda yo'q bo'lsa, u uzoq D emas", () => stuckInD([a, b, "PID STAT WCHAN COMMAND\n 9 S x cat"]).length === 0);
check("bitta surat berilsa, shu suratdagi D'lar qaytadi", () => stuckInD([a]).map((x) => x.pid).join(",") === "5,7");
```

## Qachon qo'llamaslik kerak

Holat harfiga ko'r-ko'rona ishonmang. `S` "bo'sh" degani emas: Node.js'ning 100% yuklangan servisi ham ko'p vaqtini `epoll_wait` da (S) o'tkazishi mumkin, ishlayotgan paytlarini esa `ps` suratlari qisqa `R` sifatida ushlaydi. `R` ni "CPU'ni ishlatyapti" deb o'qish ham xato: u navbatda turgan bo'lishi mumkin. `D` har doim muammo emas: bir necha D namunasi yoki hatto 75% (yuqoridagi dd) yaxshi, dasturning o'zi disk kutadi. Muammo - uzoq vaqt D va WCHAN o'zgarmaydi.

`kill -9` bilan hamma narsani hal qilib bo'lmaydi. D'dagi jarayon signalga javob bermaydi: aybni kutilayotgan manbada izlang (NFS, disk, xotira bosimi). Zombie'ni `kill` bilan tozalab bo'lmaydi: ota'ni tuzating yoki to'xtating (20-dars). `T` ni `kill -9` bilan o'ldirmasdan avval `kill -CONT` urinib ko'ring: u shunchaki to'xtatilgan bo'lishi mumkin.

`top` va `ps` momentlik rasm beradi. Qisqa muddatli D'lar yoki tez o'tadigan R'lar bitta suratda ko'rinmaydi: aniq tashxis uchun `vmstat 1` (r va b ustunlari: runnable va uzilmaydigan uyqudagilar soni), `pidstat -d`, `perf` yoki eBPF (106-109-darslar) kerak.

## Production'da

- D jarayonlarni topish: `ps -eo pid,ppid,stat,wchan:30,comm | awk '$3 ~ /^D/'`. Ketma-ket bir necha marta (yuqoridagi mashqdagi g'oya) va WCHAN bo'yicha guruhlang: bir xil `wchan` bitta manbani ko'rsatadi.
- Kernel stack: `cat /proc/<pid>/stack` (root). `dmesg | grep -i "blocked for more than"` hung task xabarlarini topadi. `kernel.hung_task_timeout_secs` ni tekshiring.
- Load baland, CPU bo'sh: `vmstat 1` da `b` ustuni (D'dagilar) va `wa` ni qarang; `iostat -x 1` da disk `await` va `%util` (81-dars); NFS/network mount'larni tekshiring.
- `vmstat 1` ning `r` ustuni CPU soniga nisbatan: `r` doimiy yadrolar sonidan katta bo'lsa, CPU yetishmayapti (R navbati).
- Zombie: `ps -eo pid,ppid,stat,comm | awk '$3 ~ /^Z/'`; ular qaysi ota'ga tegishli ekanini PPID'dan bilib, o'sha ota'ni tuzating (20-dars).
- To'xtatilgan (`T`) va ptrace qilingan (`t`) jarayonlarni `grep -E "State|TracerPid" /proc/<pid>/status` bilan tekshiring: kimdir `gdb -p` bilan ulanib, ajratmay ketgan bo'lishi mumkin.

## Xulosa

- Jarayon holati `task_struct.__state` da turadi va `ps`, `top`, `/proc` uni harf bilan ko'rsatadi: R, S, D, T, t, Z, I.
- `S` signal bilan uyg'onadi; `D` uyg'onmaydi (kernel ichida I/O kabi muhim kutish), shuning uchun `kill -9` D'dagi jarayonga darhol ta'sir qilmaydi.
- `R` CPU'da ishlash va navbat kutishni birga bildiradi; R va D load average'ga qo'shiladi.
- `T` job control signal'i (SIGSTOP, Ctrl+Z) bilan, `t` ptrace tracer bilan to'xtatilgan; `Z` - tugagan, lekin ota yig'magan jarayon.
- `WCHAN` va `/proc/<pid>/stack` jarayon kernel'ning qayerida uxlayotganini ko'rsatadi: D tashxisining asosiy asbobi.
- Bitta surat lahzalik rasm: ko'p namuna oling, uzoq davom etgan D va o'zgarmas WCHAN'ni muammo deb hisoblang.
