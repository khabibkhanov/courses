---
n: 18
slug: fork-exec-wait
title: "fork, exec va wait"
summary: "Unix'da yangi dastur ikki qadamda ishga tushadi: fork() jarayonni nusxalaydi, exec() nusxa ichidagi dasturni almashtiradi, ota esa wait() bilan natijani kutadi. Dars har chaqiruv aynan nimani nusxalashini va nimani saqlab qolishini (PID, ochiq fd'lar, signal handler'lar), shell pipeline qanday qurilishini, exit status (wait status, 128 + signal) qanday kodlanishini ko'rsatadi. Real strace chiqishi sh -c 'ls | wc' dagi clone, dup2, execve, wait4 ketma-ketligini va dash bilan bash orasidagi farqni (Dockerfile'dagi shell form muammosi) ochadi. Laboratoriya modelida pipe EOF xatosi, exec'da handler reset va cloexec, status bitlari ko'rsatiladi."
duration: 55
sources:
  - id: man-fork
    note: "DESCRIPTION: bola ota'dan nimasi bilan farq qiladi (PID, pending signal'lar, timer'lar, memory lock'lar), ko'p thread'li ota bilan fork, NOTES"
  - id: man-execve
    note: "DESCRIPTION va 'Effect on process attributes' qismlari: signal'lar, fd'lar, FD_CLOEXEC, setuid dasturlar; interpreter script'lar"
  - id: man-wait
    note: "wait/waitpid/waitid, status makrolari (WIFEXITED, WEXITSTATUS, WIFSIGNALED, WTERMSIG, WCOREDUMP), ECHILD, zombie haqidagi NOTES"
  - id: man-posix-spawn
    note: "posix_spawn nima uchun fork + exec o'rnini bosadi, file actions va attributes"
  - id: ostep
    note: "5-bob (Process API: fork, wait, exec va shell nega ikki qadamga ajratadi)"
quiz:
  - q: "Dockerfile'da `CMD node server.js` (shell form) yozilgan, image Debian asosida. `docker stop` har safar 10 soniya kutib, keyin konteynerni SIGKILL bilan o'ldiradi. Nima bo'lyapti?"
    options:
      - "Node.js SIGTERM'ni qabul qila olmaydi: V8 bu signalni ichida yutib yuboradi"
      - "`docker stop` jarayon holatidan qat'i nazar 10 soniya kutib, SIGKILL yuboradi"
      - "PID 1 `sh -c` bo'lib qolgan: u SIGTERM'ni bolasi node'ga uzatmaydi"
      - "Shell form'da node zombie bo'ladi va zombie'ga SIGTERM yetib bormaydi"
    answer: 2
    explain: "Shell form `/bin/sh -c \"node server.js\"` degani. Bu muhitdagi kabi dash oddiy buyruq uchun vfork + wait qiladi (exec emas), shuning uchun PID 1 shell, node uning bolasi. PID 1 handler'siz signal'ni e'tiborsiz qoldiradi, bolaga uzatmaydi. Yechim: exec form (`CMD [\"node\", \"server.js\"]`), unda node o'zi PID 1 bo'ladi. Node SIGTERM'ni qabul qila oladi; 10 soniya `docker stop` ning default kutish muddati, butun muddat kutilishiga sabab esa shell PID 1 bo'lgani."
  - q: "Shell'ni modellaymiz: `ls | wc` uchun ota pipe ochdi, ikkita bola fork qildi, har birida dup2 qildi. `wc` natijani chiqarmay osilib qoldi, `ls` esa tugagan. Qaysi xato?"
    options:
      - "Ota pipe'ning yozish uchini yopmagan, `wc` EOF ko'rmaydi"
      - "`ls` chiqishi pipe buferiga sig'magan, qolgani `wc` ga yetmagan"
      - "`wc` da `exec` `dup2` dan oldin chaqirilib, stdin ulanmay qolgan"
      - "Ota `wait()` ni bir marta chaqirgan, ikkinchi bola yig'ilmagan"
    answer: 0
    explain: "EOF yozuvchilar soni nolga tushganda keladi. Yozish uchining nusxasi ota'da ochiq qolsa, ls tugaganda ham yozuvchi bor deb hisoblanadi. Shu sabab shell fork'dan keyin ikkala uchni yopadi, bolalar ham dup2'dan so'ng asl fd'larni yopadi. wc'ning o'qishi bloklangan holat laboratoriyada ko'rinadi."
  - q: "CI skriptida bosqich `echo $?` bilan 137 chiqardi. Bu nimani bildiradi?"
    options:
      - "Dastur o'zi `exit(137)` chaqirgan: signal bo'lsa `$?` manfiy bo'lardi"
      - "Dastur topilmagan: shell buni 128 + 9 ko'rinishidagi kod bilan bildiradi"
      - "Faylda ijro ruxsati yo'q: kernel `exec` ni rad etib, 137 qaytargan"
      - "Odatda SIGKILL: 128 + 9 (masalan, OOM killer yoki `kill -9`)"
    answer: 3
    explain: "`wait` status'ida signal bilan tugagan bola exit code emas, signal raqamini beradi; shell uni 128 + 9 = 137 qilib ko'rsatadi. Dastur topilmasa 127, ruxsat bo'lmasa 126 chiqadi. Faqat `$?` dan `exit(137)` va SIGKILL farqini ajratib bo'lmaydi, shuning uchun Node'da `exit` hodisasidagi `signal` argumenti kerak."
  - q: "`execve()` dan keyin quyidagilardan qaysi biri o'zgarmaydi?"
    options:
      - "Address space va unda ochilgan `mmap` hududlari"
      - "PID, PPID va FD_CLOEXEC belgilanmagan ochiq fd'lar"
      - "O'rnatilgan signal handler funksiyalari"
      - "Heap va global o'zgaruvchilardagi qiymatlar"
    answer: 1
    explain: "exec jarayonni yangidan yaratmaydi: PID va PPID qoladi, ochiq fd'lar (cloexec'dan tashqari) qoladi, shuning uchun shell redirect'ni fork bilan exec orasida sozlaydi. Address space butunlay almashadi, handler funksiyalari yangi kodda yo'q, shuning uchun ular default'ga qaytadi (ignore qilingan signal'lar ignore bo'lib qoladi)."
  - q: "Nega Unix'da yangi dastur ishga tushirish bitta `spawn` chaqiruvi emas, `fork` va `exec` ikki qadamga bo'lingan?"
    options:
      - "Eski mashinalarda xotira kam edi, `spawn` esa ikki baravar ko'p joy talab qilardi"
      - "`fork` doim `exec` dan tez: ajratish sekin qismini keyinga surishga va tezlashtirishga imkon beradi"
      - "Ikki qadam orasida bola o'z muhitini (dup2, chdir, setuid) sozlay oladi"
      - "Debugger yangi dastur kodi yuklanishidan oldin bolaga ulanib olishi uchun shunday qilingan"
    answer: 2
    explain: "Ajratish shell'ning kuchi: redirect, pipe, process group, cwd, huquqlarni pasaytirish hammasi bolada oddiy chaqiruvlar bilan, `exec` dan oldin bajariladi. Bitta spawn'da bularning hammasi parametr bo'lishi kerak edi (`posix_spawn` aynan shunday: file actions va attributes). Xotira va tezlik sababi emas."
  - q: "Node.js'da `child.on('exit', (code, signal) => ...)` da `code === null` va `signal === 'SIGSEGV'`. Bu `wait` status'ida nimaga mos keladi?"
    options:
      - "WIFSIGNALED: bola signal (SIGSEGV) bilan o'lgan"
      - "WIFEXITED: bola normal chiqqan, WEXITSTATUS = 0"
      - "WIFSTOPPED: bola SIGSEGV bilan vaqtincha to'xtagan"
      - "`wait` xatosi ECHILD: kutiladigan bola topilmagan"
    answer: 0
    explain: "Node bu ikki maydonni `wait` status'idan oladi: normal tugasa `code` to'ladi va `signal` null, signal bilan o'lsa teskari. SIGSEGV C kengaytmasi yoki native modulning xotira xatosi belgisi. WIFSTOPPED holatida `exit` hodisasi chiqmaydi, ECHILD esa kutish xatosi."
  - q: "Ko'p thread'li C dasturi `fork()` chaqirdi va bolada `malloc()` bilan osilib qoldi. Eng ehtimol sabab?"
    options:
      - "Boshqa thread ushlab turgan `malloc` lock'i bolaga yopiq holatida nusxalanib qolgan"
      - "`fork` ko'p thread'li dasturda bolaga bo'sh address space beradi, heap yo'qoladi"
      - "Bola ota'ning hamma thread'larini oladi va ular bitta heap uchun deadlock qiladi"
      - "`malloc` `fork` dan keyin ota jarayondan xotira ruxsatini kutib bloklanadi"
    answer: 0
    explain: "man fork: bola bitta thread bilan yaratiladi, lekin butun address space, shu jumladan mutex'lar holati nusxalanadi. Boshqa thread'ning lock'i bolada hech qachon bo'shamaydi. Shuning uchun ko'p thread'li dasturda fork'dan keyin exec'gacha faqat async-signal-safe chaqiruvlar mumkin (`malloc` ularga kirmaydi)."
task:
  title: "Wait status dekoderi"
  prompt: |
    `decode(status)` funksiyasini to'ldiring. Kirish - `wait(2)` qaytargan xom status (butun son). Natija:

    - jarayon normal tugagan bo'lsa (past 7 bit nol): `kind: "exited"`, `code` - 8-15 bitlar, `shell` shu kodning o'zi;
    - signal bilan o'lgan bo'lsa (past 7 bit 0 ham, 0x7f ham emas): `kind: "signaled"`, `signal` - `os.signalName` bilan nomi, `core` - 0x80 biti, `shell` = 128 + signal raqami;
    - to'xtatilgan bo'lsa (past bayt aynan 0x7f): `kind: "stopped"`, `signal` - to'xtatuvchi signal (8-15 bitlar), `shell` = 128 + shu raqam.

    Testlar `0x0300`, `0x008b`, `0x137f` kabi qiymatlar bilan tekshiradi.
  lang: ts
  starter: |
    // wait(2) qaytargan xom status (16 bitli son) ni ochib bering.
    type Decoded = { kind: "exited" | "signaled" | "stopped"; code?: number; signal?: string; core?: boolean; shell: number };

    function decode(status: number): Decoded {
      // Bit tuzilishi: past 7 bit - signal; 0x80 - core dump; 8-15 bitlar - exit code (yoki to'xtatuvchi signal).
      // 0x7f past bayti - jarayon to'xtagan (stopped).
      // TODO: signaled va stopped holatlarini ham ajrating.
      const code = (status >> 8) & 0xff;
      return { kind: "exited", code, shell: code };
    }

    console.log(decode(0x0300));
    console.log(decode(0x008b));
  solution: |
    // wait(2) qaytargan xom status (16 bitli son) ni ochib bering.
    type Decoded = { kind: "exited" | "signaled" | "stopped"; code?: number; signal?: string; core?: boolean; shell: number };

    function decode(status: number): Decoded {
      const low = status & 0x7f;
      if ((status & 0xff) === 0x7f) {
        const sig = (status >> 8) & 0xff;
        return { kind: "stopped", signal: os.signalName(sig), shell: 128 + sig };
      }
      if (low === 0) {
        const code = (status >> 8) & 0xff;
        return { kind: "exited", code, shell: code };
      }
      return { kind: "signaled", signal: os.signalName(low), core: (status & 0x80) !== 0, shell: 128 + low };
    }

    console.log(decode(0x0300));
    console.log(decode(0x008b));
  solutionNotes: |
    - Tartib muhim: avval "stopped" (past bayt 0x7f) tekshiriladi, chunki 0x7f past 7 bitga qo'shilganda nol emas va signal raqami sifatida talqin qilinib qolishi mumkin.
    - `exited` holatida past 7 bit nol, kod esa 8-15 bitlarda. Shuning uchun `0x0f00` exit kodi 15, signal emas, `0x000f` esa SIGTERM.
    - Core dump biti (0x80) past bayt ichida, signal raqamidan alohida. Signal raqamini olish uchun `0x7f` bilan niqoblash kerak.
    - Shell `$?` qiymati ikki holatda ikki xil quriladi: exit kodi o'zi, signal bo'lsa 128 + raqam. Shu sabab 143 (SIGTERM) va 137 (SIGKILL) ko'p uchraydi.
  checklist:
    - "To'xtatilgan (`0x7f` past bayt) holati birinchi ajratiladi"
    - "Exit kodi 8-15 bitlardan olinadi, signal raqami past 7 bitdan"
    - "Core dump biti 0x80 alohida o'qiladi"
    - "`shell` qiymati: exit kodi yoki 128 + signal"
---

## Muammo

Dockerfile'da `CMD node server.js` yozilgan. `docker stop` har safar o'n soniya osilib turadi va oxirida konteynerni majburan o'ldiradi: Node.js'dagi graceful shutdown kodi hech qachon ishlamaydi. Boshqa kuni CI bosqichi `exit code 137` bilan yiqiladi va hech kim 137 nimani bildirishini bilmaydi. Uchinchi holat: `child_process.spawn` bilan ishga tushirilgan ishchi jarayon `exit` hodisasida `code: null, signal: 'SIGSEGV'` beradi, ya'ni "kod" yo'q, faqat signal.

Uchala holatning ildizi bitta: Unix'da yangi dastur ishga tushirish va uning natijasini olish uchta system call'ning birgalikdagi harakati: `fork()`, `execve()` va `wait()`. Shell'ning har buyrug'i, `docker run`, systemd, Node.js'ning `child_process`i, cron, CI runner - hammasi shu uchlikda. Darsda ularning har biri aniq nimani qilishini, nimani saqlab qolishini va natija qanday kodlanishini ko'ramiz.

## Asosiy g'oya

### Ikki qadam: nusxalash va almashtirish

Windows'dagi `CreateProcess` kabi bitta chaqiruv o'rniga Unix ikkita oddiy amal beradi:

- `fork()` chaqiruvchi jarayonning deyarli to'liq nusxasini yaratadi. Ota'da qaytish qiymati bola PID'i, bolada 0. Shu bir chaqiruv ikki marta qaytadi (bir marta har jarayonda).
- `execve(path, argv, envp)` joriy jarayonning dastur kodini yangi dastur bilan almashtiradi: address space yangidan quriladi, lekin PID, ochiq fd'lar va boshqa jarayon atributlari qoladi.
- `wait()` / `waitpid()` ota'ni bola tugaguncha bloklaydi va bolaning tugash holatini (exit kodi yoki signal) qaytaradi.

```mermaid
sequenceDiagram
    participant P as "ota (shell)"
    participant C as "bola"
    P->>C: "fork()"
    Note over C: "ota'ning nusxasi, hali shell kodi"
    C->>C: "dup2, setpgid, chdir (o'z muhitini sozlaydi)"
    C->>C: "execve(ls)"
    Note over C: "kod almashdi, PID shu"
    P->>P: "wait4() (bloklanadi)"
    C-->>P: "exit_group(0), SIGCHLD"
    P->>P: "wait4() qaytadi: status"
```

Nega bitta chaqiruv emas? Fork bilan exec orasida bola hali shell kodini bajarmoqda va o'z jarayoni ustida oddiy system call'lar chaqira oladi: `dup2` bilan stdout'ni faylga yoki pipe'ga ulaydi, `setpgid` bilan yangi process group yaratadi, `chdir` bilan katalogni almashtiradi, `setuid` bilan huquqni pasaytiradi. Hammasi tugagach `exec`. Shell redirect va pipe'ni aynan shunday quradi. Bitta `spawn` chaqiruvida bularning hammasi parametr bo'lishi kerak edi; POSIX'ning `posix_spawn` funksiyasi aynan shu yo'ldan boradi ("file actions" va "attributes" ro'yxati).

### Fork nimani nusxalaydi

`fork(2)` sahifasi bolani ota'ning "aniq nusxasi, quyidagi farqlardan tashqari" deb ta'riflaydi. Muhim tomonlari:

| Nima | Bolada |
|---|---|
| address space | alohida nusxa (amalda copy-on-write, 42-dars); yozish ikkinchisiga ta'sir qilmaydi |
| PID | yangi; PPID - ota'ning PID'i |
| ochiq fd'lar | nusxalanadi, lekin har fd ota'dagi bilan **bitta open file description** ga ko'rsatadi: offset umumiy (65-dars) |
| signal handler'lar, mask | meros qoladi |
| pending signal'lar | bo'sh |
| timer'lar (`alarm`, `setitimer`) | meros qolmaydi |
| memory lock (`mlock`) | meros qolmaydi |
| resurs sarfi (`getrusage`) | nolga tushadi |
| cwd, environment, credentials, nice | meros qoladi |
| thread'lar | faqat `fork` chaqirgan thread |

Oxirgi qator ko'p thread'li dasturlarda tuzoq: bola bitta thread bilan boshlanadi, lekin butun xotira, jumladan boshqa thread'lar ushlab turgan mutex'larning holati ham nusxalanadi. Boshqa thread `malloc` ichida lock ushlab turgan paytda fork bo'lsa, bolada o'sha lock hech qachon bo'shamaydi. Shuning uchun ko'p thread'li dasturda fork'dan keyin `exec` gacha faqat async-signal-safe chaqiruvlar xavfsiz (58-dars).

### Exec nimani saqlaydi

`execve(2)` dasturni almashtiradi, lekin jarayonni emas. Saqlanadigan narsalar: PID va PPID, process group va session, cwd, ochiq fd'lar (`FD_CLOEXEC` belgilanganlari tashqari), kutilayotgan (pending) signal'lar va signal mask, resurs limitlari, credentials (setuid-root fayl bo'lsa effective UID o'zgaradi). Almashadigan narsalar: butun address space (kod, heap, stack, mmap hududlari), signal handler'lar (handler funksiya manzili yangi dasturda mazmunsiz, shuning uchun ular default'ga qaytadi; ignore qilingan signal'lar ignore bo'lib qoladi), thread'lar (faqat chaqiruvchi qoladi), `comm` (yangi fayl nomidan). Bu ro'yxatdan bir muhim narsa kelib chiqadi: exec'ga fd'larni "meros berish" o'zi tabiiy mexanizm, lekin kerak bo'lmagan fd'lar bolaga sizib o'tmasligi uchun `O_CLOEXEC` bayrog'i bilan ochish kerak.

### Wait va exit status

Bola tugagach, kernel uni darhol butunlay o'chirmaydi: exit holatini saqlab, ota'ga `SIGCHLD` yuboradi va jarayonni zombie holatida qoldiradi (19-20-darslar). `wait()` shu holatni ota'ga topshiradi va yozuvni olib tashlaydi. Status 16 bitli son:

| Bitlar | Ma'no |
|---|---|
| past 7 bit nol, 8-15 bitlar | normal tugash, exit kodi (`WIFEXITED`, `WEXITSTATUS`) |
| past 7 bit - signal raqami, 0x80 - core dump | signal bilan o'ldirilgan (`WIFSIGNALED`, `WTERMSIG`, `WCOREDUMP`) |
| past bayt 0x7f, 8-15 bitlar - signal | to'xtatilgan (`WIFSTOPPED`) |

Shell bu statusni `$?` ga ikki xil yo'l bilan aylantiradi: normal tugasa exit kodining o'zi, signal bo'lsa 128 + signal raqami. Shu sababli 137 = 128 + 9 (SIGKILL: ko'pincha OOM killer yoki `kill -9`), 139 = 128 + 11 (SIGSEGV), 143 = 128 + 15 (SIGTERM). Yana ikkita shell konventsiyasi: 127 - buyruq topilmadi, 126 - topildi, lekin bajarib bo'lmaydi. Bola qolmagan bo'lsa `wait` `ECHILD` xatosini beradi.

## Chuqurroq: fork narxi, vfork va posix_spawn

`fork()` address space'ni nusxalamaydi, lekin page table'ni nusxalaydi va hamma yozish mumkin sahifalarni copy-on-write deb belgilaydi. 8 GB heap'li servisda bu page table'ning o'zi katta ish. Birinchi yozishda esa page fault va sahifa nusxasi kerak bo'ladi. Narxning aniq o'lchovi va nega Redis `BGSAVE` kabi fork'lar latency'ga ta'sir qilishi 42-darsda. Shu yerda esa shuni bilish yetarli: fork-keyin-darhol-exec naqshida nusxalash behuda ish.

Buni kamaytirish uchun ikki yo'l bor. `vfork()` bolani ota'ning address space'ida ishga tushiradi va ota'ni bola `exec` yoki `_exit` qilguncha to'xtatib turadi: nusxalash umuman bo'lmaydi, lekin bola faqat shu ikki chaqiruvni xavfsiz bajara oladi. `posix_spawn()` shu g'oyani standart interfeysga o'rab beradi: glibc uni ichkarida `clone(CLONE_VM | CLONE_VFORK)` bilan bajaradi. Tez-tez dastur ishga tushiradigan servislar uchun (va katta xotirali ota uchun) bu `fork + exec` dan arzon. Node.js'ning `child_process.spawn` funksiyasi libuv'ning `uv_spawn`iga tayanadi va Linux'da u o'zi fork qilib, bolada fd'larni sozlab, `execvp` chaqiradi; exec muvaffaqiyatsiz bo'lsa xato `FD_CLOEXEC` bilan belgilangan pipe orqali otaga yetadi. Shuning uchun `spawn` yo'q buyruqda `ENOENT` hodisasini bergan holda 'error' chiqaradi, `exit` emas.

Modernroq ikkita imkoniyat ham bor. `clone3()` fork'ning umumlashmasi (21-dars): har bir resursni (xotira, fd'lar, signal handler'lar, namespace) bo'lishish yoki nusxalashni tanlash mumkin. `pidfd_open()` jarayon uchun fayl deskriptor beradi: PID qayta ishlatilishi xavfisiz, `poll`/`epoll` bilan kutish mumkin.

## Misol: fork, exec va wait amalda

### Real strace: `sh -c 'ls | wc -l'`

Shell pipeline'ni qanday quradi? `strace -f` bilan kuzatamiz (faqat tegishli chaqiruvlar):

```bash
strace -f -e trace=pipe2,clone,dup2,execve,wait4 -o /tmp/l18trace.txt sh -c 'ls /etc/hostname | wc -l'
```

```text
814   execve("/usr/bin/sh", ["sh", "-c", "ls /etc/hostname | wc -l"], 0x7ffec555ef58 /* 221 vars */) = 0
814   pipe2([3, 4], 0)                  = 0
814   clone(child_stack=NULL, flags=CLONE_CHILD_CLEARTID|CLONE_CHILD_SETTID|SIGCHLD, child_tidptr=0x7f72b2495a10) = 815
815   dup2(4, 1)                        = 1
815   execve("/usr/bin/ls", ["ls", "/etc/hostname"], 0x55c97bb32e18 /* 221 vars */ <unfinished ...>
814   clone(child_stack=NULL, flags=CLONE_CHILD_CLEARTID|CLONE_CHILD_SETTID|SIGCHLD, child_tidptr=0x7f72b2495a10) = 816
815   <... execve resumed>)             = 0
814   wait4(-1,  <unfinished ...>
816   dup2(3, 0)                        = 0
816   execve("/usr/bin/wc", ["wc", "-l"], 0x55c97bb32e48 /* 221 vars */) = 0
815   +++ exited with 0 +++
814   <... wait4 resumed>[{WIFEXITED(s) && WEXITSTATUS(s) == 0}], 0, NULL) = 815
814   wait4(-1,  <unfinished ...>
816   +++ exited with 0 +++
814   <... wait4 resumed>[{WIFEXITED(s) && WEXITSTATUS(s) == 0}], 0, NULL) = 816
814   wait4(-1, 0x7ffc19a030dc, WNOHANG, NULL) = -1 ECHILD (No child processes)
814   +++ exited with 0 +++
```

Birinchi qator - shell'ning o'zi ishga tushishi. 814 (shell) `pipe2` bilan ikki uchni yaratadi (fd 3 o'qish, fd 4 yozish), keyin ikkita `clone`: glibc'ning `fork()` si Linux'da `clone` chaqiruvi, flag'larda `SIGCHLD` - bola tugaganda ota'ga yuboriladigan signal. Bola 815 `dup2(4, 1)` bilan stdout'ni pipe'ning yozish uchiga ulaydi, keyin `execve("ls")`; bola 816 `dup2(3, 0)` bilan stdin'ni o'qish uchiga ulaydi va `wc` ga o'tadi. Aynan shu fork bilan exec orasidagi `dup2` - ikki qadamlik loyihaning foydasi. Shell esa ikkala bolani `wait4(-1)` bilan kutadi: status `WIFEXITED && WEXITSTATUS == 0`. Oxirgi `wait4` `WNOHANG` bilan `ECHILD` qaytaradi: yig'ilmagan bola qolmagan. (`unfinished` va `resumed` qatorlari `strace -f` ning parallel jarayonlarni aralash ko'rsatishi, ikki chaqiruv emas.)

Ikkinchi kuzatuv - Dockerfile muammosi. Oddiy `sh -c 'sleep 1'` ni `vfork` ham qo'shib kuzatamiz:

```bash
strace -f -e trace=vfork,clone,execve,wait4 -o /tmp/l18t3.txt sh -c 'sleep 1'
```

```text
1675  execve("/usr/bin/sh", ["sh", "-c", "sleep 1"], 0x7ffebdb0d258 /* 221 vars */) = 0
1675  vfork( <unfinished ...>
1676  execve("/usr/bin/sleep", ["sleep", "1"], 0x556071d87de8 /* 221 vars */ <unfinished ...>
1675  <... vfork resumed>)              = 1676
1675  wait4(-1,  <unfinished ...>
1676  <... execve resumed>)             = 0
1676  +++ exited with 0 +++
1675  <... wait4 resumed>[{WIFEXITED(s) && WEXITSTATUS(s) == 0}], 0, NULL) = 1676
1675  wait4(-1, 0x7ffde44ad9fc, WNOHANG, NULL) = -1 ECHILD (No child processes)
1675  +++ exited with 0 +++
```

`/bin/sh` bu muhitda dash. Hatto bitta oddiy buyruq uchun ham dash o'zi qolib, `vfork` bilan bola ochadi va `wait4` da kutadi (`bash -c 'sleep 1'` esa bu muhitda `fork` va `vfork` siz to'g'ridan-to'g'ri `execve` qildi: PID o'sha qoldi). Dockerfile'ning shell form'i `/bin/sh -c "node server.js"` ni ishga tushiradi: PID 1 shell bo'lib qoladi, node uning bolasi. `docker stop` SIGTERM'ni PID 1 ga yuboradi, handler'i yo'q PID 1 uni e'tiborsiz qoldiradi (20-dars), 10 soniyadan keyin SIGKILL keladi. Yechim: exec form `CMD ["node", "server.js"]`, yoki shell script'da `exec node server.js`.

Real tizimdagi `$?` qiymatlari:

```bash
sh -c "exit 3"; echo $?
sh -c 'kill -KILL $$'; echo $?
sh -c 'kill -SEGV $$'; echo $?
sh -c 'kill -TERM $$'; echo $?
/nonexistent/x; echo $?
/etc/hostname; echo $?
```

```text
3
137
139
143
127
126
```

Birinchi qiymat - exit kodi, keyingi uchtasi 128 + signal (9, 11, 15). `/nonexistent/x` topilmadi (127), `/etc/hostname` esa mavjud, lekin bajariladigan fayl emas (126).

### Model: fork ikki marta qaytadi

Laboratoriyada fork bola dasturini argument sifatida oladi: C'dagi `if (fork() == 0) { ... }` shoxchasi shu funksiya. Ota PID oladi, bola o'z kodini bajaradi, ota `wait()` bilan 7 exit kodini oladi:

```os run
// fork modelda: bola dasturi argument; ota bola PID'ini oladi
const k = new os.Kernel();
k.spawn(function* shell(sys) {
  const pid = yield sys.fork(function* child(s) {
    const me = yield s.getpid();
    const par = yield s.getppid();
    yield s.write(1, `bola: pid=${me}, ppid=${par}\n`);
    return 7;
  }, "ls");
  yield sys.write(1, `ota: fork() = ${pid}\n`);
  const st = yield sys.wait();
  yield sys.write(1, `ota: wait() = ${JSON.stringify(st)}\n`);
  return 0;
}, { name: "sh" });
k.run();
console.log("--- syscall logi (init'siz)");
console.log(k.logs.filter((l) => !l.startsWith("[pid   1]")).slice(0, 9).join("\n"));
```

```text
ota: fork() = 3
bola: pid=3, ppid=2
ota: wait() = {"pid":3,"code":7}
--- syscall logi (init'siz)
[pid   2] fork(child, "ls") = 3
[pid   2] write(1, "ota: fork() = 3\n") = 16
[pid   3] getpid() = 3
[pid   2] wait() <bloklandi: wait>
[pid   3] getppid() = 2
[pid   3] write(1, "bola: pid=3, ppid=2\n") = 20
[pid   3] +++ exited with 7 +++
[pid   2] <... wait resumed> = {"pid":3,"code":7}
[pid   2] --- SIGCHLD ---
```

Ota (PID 2) `fork(...) = 3` oladi, bola (PID 3) `getppid() = 2` ko'radi. Bola `return 7` qilganda log `+++ exited with 7 +++` yozadi, ota esa `wait()` dan `{pid: 3, code: 7}` oladi va `SIGCHLD` keladi. Modelda round robin har navbatda bitta syscall bajargani uchun satrlar aralash, real Linux'da ikki CPU'da parallel bo'lardi.

### Model: shell `ls | wc` ni quradi

Yuqoridagi `strace` ketma-ketligini modelda takrorlaymiz: pipe, ikkita fork, har bolada `dup2`, keyin `exec`, ota esa ikkala uchni yopib `wait` qiladi. Faqat bolalar (PID 3 va 4) qatorlarini ko'rsatamiz:

```os run
// `ls | wc` ni shell kabi bajarish: pipe, fork, dup2 (fork bilan exec orasida), exec, wait
const k = new os.Kernel();
function* ls(s: any) {
  yield s.write(1, "a.txt\nb.txt\nc.txt\n");
  return 0;
}
function* wc(s: any) {
  let lines = 0;
  for (;;) {
    const chunk = yield s.read(0);
    if (chunk === "") break;
    lines += chunk.split("\n").length - 1;
  }
  yield s.write(1, `${lines} qator\n`);
  return 0;
}
k.spawn(function* sh(sys) {
  const [r, w] = yield sys.pipe();
  const left = yield sys.fork(function* (s) {
    yield s.dup2(w, 1); yield s.close(r); yield s.close(w);   // stdout -> pipe
    yield s.exec(ls, ["ls"], "ls");
  }, "sh");
  const right = yield sys.fork(function* (s) {
    yield s.dup2(r, 0); yield s.close(r); yield s.close(w);   // stdin <- pipe
    yield s.exec(wc, ["wc", "-l"], "wc");
  }, "sh");
  yield sys.close(r); yield sys.close(w);                     // ota ikkala uchini yopadi
  yield sys.wait(); yield sys.wait();
  return 0;
}, { name: "sh" });
k.run();
console.log(k.logs.filter((l) => /pid\s+[34]\]/.test(l) && !/<\.\.\./.test(l)).join("\n"));
```

```text
3 qator
[pid   3] dup2(4, 1) = 1
[pid   3] close(3) = 0
[pid   4] dup2(3, 0) = 0
[pid   3] close(4) = 0
[pid   4] close(3) = 0
[pid   3] exec(ls, ["ls"], "ls") = 0
[pid   4] close(4) = 0
[pid   3] write(1, "a.txt\nb.txt\nc.txt\n") = 18
[pid   4] exec(wc, ["wc","-l"], "wc") = 0
[pid   3] +++ exited with 0 +++
[pid   4] read(0) = "a.txt\nb.txt\nc.txt\n"
[pid   4] read(0) = ""
[pid   4] write(1, "3 qator\n") = 8
[pid   4] +++ exited with 0 +++
```

`ls` bolasi (PID 3) `dup2(4, 1)` bilan stdout'ni pipe'ga ulaydi, `wc` bolasi `dup2(3, 0)` bilan stdin'ni. Ikkalasi ham asl fd'larni yopadi. `exec(...) = 0` PID'ni o'zgartirmaydi: PID 3 `ls` bo'ldi, `[pid 3] write` qatori shuni ko'rsatadi. `wc` ikkinchi `read(0)` da `""` (EOF) oladi: hamma yozish uchi yopilgani uchun. Natija `3 qator`.

Endi shu kodda ota'ning `close(w)` qatorini olib tashlaymiz. Bu ko'p uchraydigan xato: `ls` tugaydi, lekin pipe'ning yozish uchi ota'da ochiq qoladi, shuning uchun `wc` EOF kutib abadiy bloklanadi:

```os run
// Xato: ota pipe'ning yozish uchini yopishni unutdi -> wc hech qachon EOF ko'rmaydi
const k = new os.Kernel();
function* ls(s: any) { yield s.write(1, "a.txt\nb.txt\n"); return 0; }
function* wc(s: any) {
  let lines = 0;
  for (;;) {
    const chunk = yield s.read(0);
    if (chunk === "") break;
    lines += chunk.split("\n").length - 1;
  }
  yield s.write(1, `${lines} qator\n`);
  return 0;
}
k.spawn(function* sh(sys) {
  const [r, w] = yield sys.pipe();
  yield sys.fork(function* (s) { yield s.dup2(w, 1); yield s.close(r); yield s.close(w); yield s.exec(ls, ["ls"], "ls"); }, "sh");
  yield sys.fork(function* (s) { yield s.dup2(r, 0); yield s.close(r); yield s.close(w); yield s.exec(wc, ["wc"], "wc"); }, "sh");
  yield sys.close(r);                                          // w yopilmadi!
  yield sys.wait(); yield sys.wait();
  return 0;
}, { name: "sh" });
const res = k.run();
console.log(res.reason, res.blocked);
k.ps();
```

```text
idle [
  "2 sh: wait",
  "4 wc: read pipe:[1]"
]
 PID | PPID | PGID | SID | STAT | WCHAN         | CMD
-----+------+------+-----+------+---------------+-------
 1   | 0    | 1    | 1   | Ss   | wait          | init
 2   | 1    | 1    | 1   | S    | wait          | sh
 4   | 2    | 1    | 1   | S    | read pipe:[1] | wc wc
```

`run()` `idle` qaytardi: hech kim oldinga siljiy olmaydi. `blocked` ro'yxatida ikkita jarayon: `sh` (PID 2) `wait` da `wc` ni kutyapti, `wc` (PID 4) esa `read pipe:[1]` da. `ps` ning `WCHAN` ustuni nima kutilayotganini ko'rsatadi. Real Linux'da ham shunday: bu mashinada `sleep 5 | cat` ishlayotganda `ps -o pid,stat,wchan:20,comm` `cat` ni `S` holatida, `WCHAN` da `anon_pipe_read` bilan ko'rsatdi. Yozuvchi soni nolga tushmaguncha EOF kelmaydi, bu haqda pipe darsida (60).

### Model: exec nimani saqlaydi

Endi exec'ning ikki qoidasini bitta jarayonda tekshiramiz. Eski dastur ikkita fayl ochadi (biri `cloexec` bilan), `SIGUSR1` handler o'rnatadi va yangi dasturga `exec` qiladi. Yangi dastur: PID shu, fd 3 ochiq, fd 4 yopilgan, handler esa yo'q:

```os run
// exec: PID va ochiq fd'lar qoladi (cloexec'dan tashqari), signal handler'lar default'ga qaytadi
const k = new os.Kernel({ fs: new os.fs.FileSystem() });
k.fsys!.writeFile("/log.txt", "");
function* yangiDastur(s: any) {
  const pid = yield s.getpid();
  const a = yield s.write(3, "fd 3 ochiq\n");     // meros qolgan, cloexec yo'q
  const b = yield s.write(4, "fd 4 ochiq\n");     // cloexec: exec'da yopilgan
  yield s.write(1, `yangi dastur: pid=${pid}, write(3)=${a}, write(4)=${b} ${s.errno ?? ""}\n`);
  yield s.raise("SIGUSR1");                        // eski handler endi yo'q: default = jarayon o'ladi
  yield s.write(1, "bu qator chiqmaydi\n");
}
k.spawn(function* eskiDastur(sys) {
  yield sys.open("/log.txt", "w");                                  // fd 3
  yield sys.open("/log.txt", "a", { cloexec: true });               // fd 4
  yield sys.signal("SIGUSR1", function* (s) { yield s.write(1, "handler\n"); });
  const pid = yield sys.getpid();
  yield sys.write(1, `eski dastur: pid=${pid}\n`);
  yield sys.exec(yangiDastur, ["yangi"], "yangi");
}, { name: "eski" });
k.run();
console.log(k.logs.filter((l) => /exec|SIGUSR1|killed/.test(l)).join("\n"));
```

```text
eski dastur: pid=2
yangi dastur: pid=2, write(3)=11, write(4)=-1 EBADF
[pid   2] open("/log.txt", "a", {"cloexec":true}) = 4
[pid   2] signal("SIGUSR1", fn) = "dfl"
[pid   2] exec(yangiDastur, ["yangi"], "yangi") = 0
[pid   2] raise("SIGUSR1") = 0
[pid   2] --- SIGUSR1 ---
[pid   2] +++ killed by SIGUSR1 +++
```

PID ikkala dasturda 2: exec jarayonni almashtirmaydi. `write(3)` 11 bayt yozdi, `write(4)` esa `-1 EBADF` qaytardi, chunki fd 4 `cloexec` bilan ochilgan va exec'da yopilgan. Oxirgi qatorlar eng muhimi: yangi dastur `SIGUSR1` oladi, lekin eski handler yo'q (log'da `signal(...) = "dfl"` va `exec(...) = 0` dan keyin `killed by SIGUSR1`): default harakat jarayonni tugatadi. Handler funksiyasi eski dasturning kodida edi, exec uni olib tashladi.

### Model: wait status

Endi wait natijasi va `$?` o'rtasidagi bog'lanishni ko'ramiz. Shell to'rtta bola ishga tushiradi: normal tugagan, exit kodi 3, SIGKILL bilan o'ldirilgan va SIGSEGV bilan (core dump):

```os run
// wait() natijasi va `$?` qiymati: exit code yoki 128 + signal
const k = new os.Kernel();
const natijalar: any[] = [];
k.spawn(function* sh(sys) {
  const bolalar: [string, (s: any) => Generator<any, any, any>][] = [
    ["ok", function* () { return 0; }],
    ["xato3", function* () { return 3; }],
    ["sigkill", function* (s) { yield s.raise("SIGKILL"); }],
    ["segv", function* (s) { yield s.raise("SIGSEGV"); }],
  ];
  for (const [nom, prog] of bolalar) yield sys.fork(prog, nom);
  for (let i = 0; i < bolalar.length; i++) natijalar.push(yield sys.wait());
  return 0;
}, { name: "sh" });
k.run();
os.table(natijalar.map((r) => {
  const raw = r.signal ? r.signal | (r.core ? 0x80 : 0) : r.code << 8;      // wait(2) status
  return {
    pid: r.pid, wait: JSON.stringify({ code: r.code, signal: r.signal, core: r.core }), raw: "0x" + raw.toString(16).padStart(4, "0"),
    shell_dollar_q: r.signal ? 128 + r.signal : r.code, signal: r.signal ? os.signalName(r.signal) : "-",
  };
}));
```

```text
 pid | wait                      | raw    | shell_dollar_q | signal
-----+---------------------------+--------+----------------+---------
 3   | {"code":0}                | 0x0000 | 0              | -
 4   | {"code":3}                | 0x0300 | 3              | -
 5   | {"signal":9,"core":false} | 0x0009 | 137            | SIGKILL
 6   | {"signal":11,"core":true} | 0x008b | 139            | SIGSEGV
```

Model `wait()` ni qulay obyekt sifatida qaytaradi, `raw` ustuni esa uni real `wait4` status'iga aylantiradi: exit kodi 3 bo'lsa `0x0300` (kod 8-15 bitlarda), SIGKILL `0x0009` (signal past bitlarda), SIGSEGV core bilan `0x008b` (`0x80` core biti + 11). `shell_dollar_q` shell `$?` qiymati: 0, 3, 137, 139 - xuddi yuqoridagi real tizim natijalari.

### Mashq: wait status dekoderi

Teskari vazifa: xom status raqamidan nima bo'lganini tiklang. Starter faqat `exited` holatini biladi, signal bilan o'lgan va to'xtatilgan jarayonlarni ajrata olmaydi:

```os run
// wait(2) qaytargan xom status (16 bitli son) ni ochib bering.
type Decoded = { kind: "exited" | "signaled" | "stopped"; code?: number; signal?: string; core?: boolean; shell: number };

function decode(status: number): Decoded {
  // Bit tuzilishi: past 7 bit - signal; 0x80 - core dump; 8-15 bitlar - exit code (yoki to'xtatuvchi signal).
  // 0x7f past bayti - jarayon to'xtagan (stopped).
  // TODO: signaled va stopped holatlarini ham ajrating.
  const code = (status >> 8) & 0xff;
  return { kind: "exited", code, shell: code };
}

console.log(decode(0x0300));
console.log(decode(0x008b));
```

```os test
check("0x0300: exit 3, shell 3", () => { const d = decode(0x0300); return d.kind === "exited" && d.code === 3 && d.shell === 3; });
check("0x0009: SIGKILL, shell 137", () => { const d = decode(0x0009); return d.kind === "signaled" && d.signal === "SIGKILL" && d.core === false && d.shell === 137; });
check("0x008b: SIGSEGV core bilan, shell 139", () => { const d = decode(0x008b); return d.kind === "signaled" && d.signal === "SIGSEGV" && d.core === true && d.shell === 139; });
check("0x137f: SIGSTOP to'xtatgan (stopped), signal 19", () => { const d = decode(0x137f); return d.kind === "stopped" && d.signal === "SIGSTOP" && d.shell === 147; });
check("0x0f00: exit 15 signal emas (exit kodi 15, SIGTERM bilan chalkashmaydi)", () => { const d = decode(0x0f00); return d.kind === "exited" && d.code === 15 && d.shell === 15; });
check("0x000f: SIGTERM, shell 143", () => { const d = decode(0x000f); return d.kind === "signaled" && d.signal === "SIGTERM" && d.shell === 143; });
```

## Qachon qo'llamaslik kerak

`fork()` har joyda ham yaxshi vosita emas. Katta xotirali (gigabaytlar) jarayondan tez-tez fork qilish page table nusxalash va copy-on-write xarajatini keltiradi; faqat boshqa dastur ishga tushirish kerak bo'lsa `posix_spawn` yoki `vfork` + exec arzonroq. Ko'p thread'li dasturda fork'dan keyin exec'siz ishlashga urinish lock holati nusxalanishi sababli osilishga olib keladi: `fork` ni `exec` bilan darhol juftlang yoki umuman ishlatmang.

`system()`, Node'ning `child_process.exec()` va `sh -c "..."` buyruq qatorini shell orqali yuboradi: bu yana bir qo'shimcha jarayon va shell injection xavfi (foydalanuvchi kiritgan matn `; rm -rf` bo'lsa). Argumentlarni ro'yxat sifatida bering: `spawn("git", ["clone", url])` yoki `execFile`. Dockerfile'da shell form o'rniga exec form ishlating, aks holda signal'lar o'rtadagi shell'da yo'qoladi (yuqorida ko'rdik).

Ikkita noto'g'ri tasavvur. Birinchisi, "`exit code` 0-255 oralig'idagi son, uni signal bilan aralashtirib bo'lmaydi". Status 16 bitli: exit kodi 15 va SIGTERM (15) bir-biridan farqli statuslar (`0x0f00` va `0x000f`), shell `$?` da ularni 15 va 143 qilib ajratadi. Ikkinchisi, "bola tugadi, demak resurslari tozalandi". Bola `wait` qilinmaguncha zombie bo'lib turadi va PID'ini egallaydi.

## Production'da

- Jarayon tug'ilishi va tugashini ko'rish: `strace -f -e trace=clone,clone3,vfork,execve,wait4 -p <pid>` (107-dars). `-f` bolalarni ham kuzatadi.
- Daraxt va holatlar: `pstree -p <pid>`, `ps -o pid,ppid,stat,wchan:20,args --forest`. Kutayotgan ota `wait` da, bola `S` yoki `R` da bo'ladi.
- Dockerfile va Kubernetes manifestda `CMD` / `command` ni exec form'da yozing; PID 1 ning o'zi dastur ekanligini `docker exec <c> cat /proc/1/cmdline` bilan tekshiring.
- Skriptda `$?` ni o'qishda 126, 127 va 128 + N qoidalarini bilib qo'ying: 137 odatda SIGKILL (OOM killer yoki majburiy to'xtatish), 139 SIGSEGV, 143 SIGTERM.
- Node.js'da `child.on('exit', (code, signal))` ikkalasini tekshiring: `code === null` bo'lsa jarayon signal bilan o'lgan. `error` hodisasi esa jarayon umuman ishga tushmaganini bildiradi (masalan `ENOENT`).
- Har `fork` qilgan kod `wait` qilishi (yoki `SIGCHLD` ni `ignore` qilishi) shart, aks holda zombie to'planadi (20-dars).

## Xulosa

- `fork()` jarayonni nusxalaydi (xotira copy-on-write, fd'lar umumiy open file description), `execve()` dasturni almashtiradi, `wait()` natijani yig'adi.
- Ikki qadamga bo'linish shell'ga fork va exec orasida `dup2`, `setpgid`, `chdir` kabi sozlashlarni bajarish imkonini beradi; pipeline va redirect shunday quriladi.
- `exec` PID, PPID, ochiq fd'lar (cloexec'siz) va signal mask'ni saqlaydi, address space va handler'larni almashtiradi.
- Pipe'ning yozish uchi ota'da ochiq qolsa, o'quvchi EOF ko'rmaydi: fork'dan keyin ortiqcha fd'larni yoping.
- `wait` status'i exit kodi, signal va core bitlarini tashiydi; shell `$?` da signal uchun 128 + raqam beradi (137, 139, 143), topilmasa 127, bajarib bo'lmasa 126.
- Dockerfile'da exec form ishlating: shell form'da PID 1 shell bo'lib, signal'lar dasturga yetmaydi.
