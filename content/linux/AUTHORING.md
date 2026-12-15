# Dars yozish qoidalari (Linux va operatsion tizimlar kursi)

Bu fayl `/linux` kursidagi har bir darsni yozish uchun yagona standart. Format Clean Code, DSA, PostgreSQL va Networking kurslari bilan bir xil (`format: clean-code`): har dars bitta `.md` fayl, test va topshiriq frontmatter ichida. Tuzilma namunasi: `content/linux/lessons/001-os-nima.md` (frontmatter, bo'limlar va laboratoriya bloklari uchun).

## Fayl

- Yo'l: `content/linux/lessons/NNN-slug.md` (NNN - uch xonali raqam, slug - `course.yaml`dagi bilan bir xil).
- Frontmatter sxemasi: `src/lib/content/loaders/clean-code.ts` (`n`, `slug`, `title`, `summary`, `duration`, `sources`, `quiz`, `task`). `title` `course.yaml`dagi bilan aynan bir xil. `sources` dagi id'lar `course.yaml`dagi shu dars uchun berilganlar (kerak bo'lsa `sources.yaml`dagi boshqa id ham qo'shish mumkin).
- Tekshiruv (repo ildizida, ikkalasi ham xatosiz o'tishi shart):
  - `npx tsx scripts/validate.ts linux N M` - struktura, so'z soni, taqiqlangan tirelar, quiz formati, lug'at.
  - `node scripts/os-check.mjs content/linux/lessons/NNN-*.md` - har bir ` ```os run ` blokni brauzerdagi bilan bir xil muhitda (TypeScript + `os` kutubxonasi, 5 soniya chegarasi) ishga tushiradi va chiqishni keyingi ` ```text ` blok bilan solishtiradi; mashqda starter testdan yiqilishini va `task.solution` testlardan to'liq o'tishini tekshiradi. `--print` bilan har blok chiqishini ko'rsatadi: ` ```text ` blokni shu chiqishdan nusxalang, o'zingiz yozmang.
- Agent faqat o'z dars fayllarini va o'z lug'at faylini yozadi. `course.yaml`, `sources.yaml`, `src/lib/oslab/*`, `src/lib/labkit.ts`, skriptlar va boshqa darslarga tegmaydi. git, npm install va build ishga tushirmaydi. Yangi manba kerak bo'lsa, hisobotda so'raydi (id, sarlavha, muallif, yil, kind, tekshirilgan URL). Laboratoriyada kerakli imkoniyat yo'q yoki xato bo'lsa, uni aylanib o'tmang: hisobotda aniq yozing (nima kerak edi, qanday kod bilan qaytariladi).

## Til va uslub

- O'zbek tili, lotin yozuvi. Apostrof oddiy `'` (o', g', ma'no).
- Texnik terminlar inglizcha: kernel, user space, system call, process, thread, scheduler, page, page table, page fault, cache, inode, file descriptor, mount, namespace, cgroup, signal, pipe, socket, lock, mutex, deadlock, race condition, throughput, latency. Birinchi uchraganda qisqa o'zbekcha izoh berish mumkin. Syscall, funksiya, fayl yo'li, sysctl, maydon nomlari `inline code` ichida (`fork()`, `/proc/meminfo`, `vm.swappiness`, `VmRSS`).
- **Em-dash (—) va en-dash (–) taqiqlangan.** Faqat oddiy defis `-`. Oraliqlar ham defis bilan: "8-15 darslar". Validator tekshiradi.
- Emoji yo'q. Maqtov va bo'sh so'zlar yo'q. To'g'ridan-to'g'ri, aniq. "deylik", "taxminan", "xotiradan" so'zlari yo'q (taxminiy qiymat kerak bo'lsa "100 ms atrofida", "tartibi bo'yicha" deng).
- O'quvchi: Node.js backend dasturchi. Linux serverga SSH qilgan, `docker run` va `kubectl` ishlatgan, lekin jarayon, xotira, fayl tizimi va konteyner ostida nima bo'layotganini tizimli o'rganmagan. Dasturlash asoslarini tushuntirmang. OS mexanizmini esa to'liq tushuntiring: nima, nega shunday loyihalangan, qanday ko'rinadi (laboratoriyada va real asbob chiqishida), qachon muammo beradi, nimani o'lchash yoki sozlash mumkin.
- Har yangi mexanizm uchun tartib: (1) real muammo yoki savol (production'da nima ko'rinadi: `OOMKilled`, CPU throttling, `EMFILE`, zombie jarayonlar, disk to'la lekin `du` kam ko'rsatadi, load average yuqori lekin CPU bo'sh), (2) mexanizmning o'zi va nega shunday, (3) laboratoriyada isbot (` ```os run ` blok va natijasi), (4) chegara holatlar va narxi, (5) amaliy xulosa: nimani o'lchash, qaysi asbob bilan, nimani sozlash.
- Avvalgi darslarda o'rgatilmagan tushunchaga tayanmang; kerak bo'lsa "(42-darsda batafsil)" deb havola bering va bir gap bilan izoh qo'shing. Havola raqami va mavzusi `course.yaml`ga mos bo'lsin.
- Misollar domeni: backend dasturchi duch keladigan vaziyatlar (Node.js API servisi, worker jarayonlar, PostgreSQL, Redis, Nginx, cron vazifalar, GPS trekerlardan telemetriya qabul qiluvchi servis, Kubernetes pod'lari, CI runner, log fayllar). Kompaniya nomi yo'q. foo/bar yo'q. "iQuariX" so'zi taqiqlangan. Ilova kodi kerak bo'lsa Node.js (` ```ts `), C (` ```c `), shell (` ```bash `) oddiy blokda (ishga tushirilmaydi).

## Aniqlik va manbalar

- Birlamchi manbalar ustun: Linux kernel hujjatlari (docs.kernel.org) va kernel manba kodi, man-pages (man7.org), POSIX, systemd/util-linux/procps hujjatlari, Node.js hujjatlari. Kitoblar (OSTEP, TLPI, Gregg) fon uchun.
- Mahalliy nusxalar (shell tarmog'ida man7.org va docs.kernel.org yopiq): man sahifalari `/opt/refs/x/usr/share/man/` (man-pages, util-linux, procps, systemd; `zcat .../man2/fork.2.gz | man -l -` yoki `zcat` bilan o'qing), kernel hujjatlari `/opt/refs/linux/Documentation/` (rst manba; URL `https://docs.kernel.org/<yo'l>.html`). Kernel manba kodi kerak bo'lsa `raw.githubusercontent.com/torvalds/linux/master/<yo'l>` orqali `curl` bilan oling. Boshqasi uchun WebFetch (byudjet barcha agentlarga umumiy, tejang).
- Kernel default qiymatlari (`vm.swappiness` 60, `vm.overcommit_ratio` 50, `kernel.pid_max`, `fs.file-max`, scheduler `base_slice`, pipe buffer 65536 bayt) faqat kernel hujjati, man sahifa yoki manba kodi bilan. Bu muhitdagi qiymatni `sysctl <nom>` bilan ko'rsatish mumkin, lekin bu mashina sozlangan bo'lishi mumkinligini yodda tuting.
- Raqamlar (ms, MB, sahifa soni, context switch) faqat o'zingiz o'lchagan (laboratoriya yoki bu muhitdagi real asbob), hujjatda yozilgan, yoki aniq hisoblangan bo'lsa. Model natijasini real Linux natijasi sifatida taqdim etmang: "modelda" deb ayting va real Linux farqini matnda tushuntiring.
- Mualliflik huquqi: manbadan uzun iqtibos yo'q. Bitta manbadan ko'pi bilan bitta, 15 so'zdan qisqa iqtibos. Hujjat matnini ko'chirmang: o'z so'zingiz bilan tushuntiring.

### Real asboblar chiqishi

Bu muhit: Ubuntu 24.04, kernel 6.18 (Firecracker VM, `uname -r` = `6.18.44-fc-v1782`), x86-64, 4 CPU, 16 GB RAM, swap yo'q, root. PID 1 - systemd emas (`process_api`), shuning uchun `systemctl` bilan xizmat boshqarib bo'lmaydi: systemd darslarida unit fayllarni ko'rsating, `systemd-analyze verify` va `systemd-run` ishlasa ishlating, ishlamasa chiqishni hujjat bo'yicha tushuntiring va buni matnda aytmang (real chiqish o'rniga namuna bermang). cgroup: v1 controller'lar `/sys/fs/cgroup/<controller>` da, cgroup v2 `/sys/fs/cgroup/unified` da (bu hybrid rejim; zamonaviy distributivlarda faqat v2 `/sys/fs/cgroup` da).

- O'rnatilgan: `strace`, `gdb`, `lsof`, `perf` (`/usr/lib/linux-tools/6.8.0-155-generic/perf`, kernel versiyasi farq qiladi, ogohlantirish berishi mumkin), `bpftrace` (faqat tracepoint'lar: oldin `mount -t tracefs nodev /sys/kernel/tracing`; kprobe ishlamaydi), `iostat`/`pidstat`/`mpstat`/`sar` (sysstat), `vmstat`, `free`, `top`, `ps`, `pmap`, `slabtop`, `pstree`, `ip`, `unshare`, `nsenter`, `chrt`, `taskset`, `ionice`, `prlimit`, `flock`, `lslocks`, `lsblk`, `findmnt`, `losetup`, `mkfs.ext4`, `mkfs.btrfs`, `debugfs`, `dumpe2fs`, `filefrag`, `setfacl`/`getfacl`, `getcap`/`setcap`/`capsh`, `inotifywait`, `stress-ng`, `fio`, `numactl`, `ltrace`, `readelf`, `objdump`, `nm`, `ldd`, `gcc`, `xxd`, `tini`, `runc`, `docker` (daemon ishlamasligi mumkin), `sshd`/`ssh`, `tmux`, `node` 22, `python3`.
- Loop qurilma bilan haqiqiy fayl tizimi yaratish mumkin: `truncate -s 64M /tmp/l67.img && mkfs.ext4 -q /tmp/l67.img && mkdir -p /tmp/l67mnt && mount -o loop /tmp/l67.img /tmp/l67mnt`. Ishingiz tugagach `umount` qiling, keyin `rm /tmp/l67.img` va `rmdir /tmp/l67mnt` (keng `rm -rf` ishlatmang).
- Real asbob chiqishi darsda oddiy ` ```text ` blokda (oldidan ` ```bash ` blokda buyruq) beriladi va u **haqiqatan shu muhitda olingan** bo'lishi shart. O'zgaruvchan qiymatlarni (PID, vaqt, manzil) chiqishda qoldirish mumkin. Uzun chiqishni qisqartirsangiz `...` qatori bilan belgilang.
- Nomlar to'qnashmasligi: siz yaratadigan fayl, katalog, cgroup, namespace, loop qurilma, foydalanuvchi va jarayon nomlariga dars raqamini qo'shing (`/tmp/l67`, `l95-app`, cgroup `l35`). Bir vaqtda boshqa agentlar ham shu mashinada ishlaydi. Ishingiz tugagach o'zingiz yaratganlarni o'chiring, boshqalarnikiga tegmang. Mashinani qayta yuklamang, `sysctl -w` bilan global sozlamani o'zgartirsangiz darhol eski qiymatga qaytaring, `kill -9 -1` kabi keng buyruqlar yo'q.

## Tuzilma (majburiy `##` bo'limlar, shu tartibda)

1. `## Muammo` - production'da ko'rinadigan aniq vaziyat yoki savol. Mexanizmni bilmasdan nega hal qilib bo'lmasligi.
2. `## Asosiy g'oya` - mexanizmning o'zi, nega shunday loyihalangan. Kerak bo'lsa `###` kichik bo'limlar.
3. `## Chuqurroq: ...` - ichki tafsilotlar (kernel ma'lumot tuzilmalari, holat o'tishlari, algoritm qadamlari, konstantalar), chegara holatlar, versiyalar orasidagi farqlar (masalan CFS va EEVDF, cgroup v1 va v2), parametrlar.
4. `## Misol: ...` - laboratoriya: ` ```os run ` bloklar va ularning natijasi, har natija bo'yicha izoh; real asbob chiqishlari. Shu bo'lim ichida (yoki undan keyin `### Mashq: ...`) bitta mashq: ` ```os run ` starter + ` ```os test ` testlar.
5. `## Qachon qo'llamaslik kerak` - mexanizm yoki sozlama zarar qiladigan holatlar, noto'g'ri tasavvurlar, trade-off'lar, alternativalar. (Mazmuni "keng tarqalgan noto'g'ri qarorlar" bo'lishi mumkin.)
6. `## Production'da` (tavsiya etiladi) - nimani o'lchash (qaysi asbob, qaysi fayl yoki maydon: `/proc/<pid>/status`, `vmstat 1`, `memory.events`, `cpu.stat`, `pidstat -w`), qaysi signal muammo belgisi, nimani sozlash.
7. `## Xulosa` - 4-6 ta qisqa band.

- Matn hajmi: kamida 1100 so'z (kod bloklarisiz), maqsad 1500-2200. Og'ir mavzularda (page table, page fault, CFS/EEVDF, memory ordering, journaling, cgroup memory, namespace) ko'proq.
- Prose ichida uchta backtick (` ``` `) yozmang, inline ham: validator kod bloklarini shu belgi bo'yicha ajratadi va bo'limlar yo'qolib qoladi. Blok turini aytish kerak bo'lsa `os run` blok deb yozing.
- Mermaid diagramma (` ```mermaid `): qatlamlar (user space, kernel, hardware), holat mashinasi (jarayon holatlari), `sequenceDiagram` (syscall, page fault, fork/exec/wait, signal yetkazilishi), ierarxiya (cgroup daraxti, mount daraxti). Tugun matnida qavs yoki maxsus belgi bo'lsa qo'shtirnoqqa oling: `A["kernel (ring 0)"]`.
- Jadval: maydonlar (offset, uzunlik, ma'no), parametrlar, taqqoslashlar.

## Laboratoriya (` ```os run `)

` ```os run ` - TypeScript kod; oldiga `os` kutubxonasi qo'shiladi (`src/lib/oslab/lib.ts`, har funksiyada izoh bor - API bo'yicha shubha bo'lsa o'sha faylni o'qing). Brauzerda Web Worker'da ishlaydi, chegara 5 soniya, `import`/`require`, `fetch`, Node global'lari (`Buffer`, `process`) yo'q. Haqiqiy kernelga chiqish yo'q: hammasi deterministik **o'quv modellari** va bayt tahlili. Real Linux bilan farqni matnda aniq ayting.

### Umumiy

- `os.hex(s)`, `os.toHex(b)`, `os.hexdump(b)`, `os.ascii(b)`, `os.fromAscii(s)`, `os.concat(...)`; `new os.Reader(bytes, offset, { little: true })` (`u8 u16 u32 u64` (BigInt) `u64n` (son) `take skip rest`; default big-endian, x86 ma'lumotlari uchun `{ little: true }` bering), `new os.Writer({ little })`.
- `os.table(rows, columns?)` - jadvalni **o'zi chop etadi** (`console.log` ichiga olmang); `os.plot({ nom: [[x, y], ...] }, { width, height, title })` - ASCII grafik; `os.prng(seed)` - deterministik tasodif; `os.human(bayt)`.
- Jadvallar: `os.syscalls` (x86-64 nom -> raqam, `syscall_64.tbl` dan), `os.syscallName(n)`, `os.signals` (`{ SIGTERM: { n: 15, action: "term" }, ... }`), `os.signalName(n)`, `os.signalNumber(nom)`, `os.errno` (`ENOENT: 2`, ...), `os.errnoName(n)`.

### Jarayonlar: `new os.Kernel({ trace, init, pipeSize, fs })`

Dastur - generator funksiya; har `yield sys.<syscall>(...)` - bitta system call, natija `yield` ning qiymati. Kernel round robin bilan har navbatda bitta syscall bajaradi va strace uslubidagi log yozadi (`k.logs`, `trace: true` bo'lsa konsolga ham).

```ts
const k = new os.Kernel();                         // default: PID 1 - oddiy init (bolalarni yig'adi)
k.spawn(function* sh(sys) {
  const [r, w] = yield sys.pipe();
  const pid = yield sys.fork(function* (s) {       // fork: bola dasturi argument (C'dagi `if (fork() == 0)` shoxchasi)
    yield s.dup2(w, 1); yield s.close(r); yield s.close(w);
    yield s.write(1, "salom\n");
    return 0;                                      // return = exit(0)
  }, "echo");
  yield sys.close(w);
  const data = yield sys.read(r);
  const st = yield sys.wait();                      // { pid, code } yoki { pid, signal, core }
  return 0;
});
k.run();                                            // { reason: "idle" | "maxSteps", steps, blocked: [...] }
console.log(k.logs.join("\n"));
```

- syscall'lar: `getpid getppid getuid fork(prog, nom?) clone(prog, { newpid, name }) exec(prog, argv, nom) exit(code) wait() waitpid(pid, { nohang }) kill(pid, sig) raise(sig) signal(sig, handler | "ign" | "dfl", { restart }) sigprocmask("block" | "unblock" | "set", [sig...]) pause() sleep(ms) pipe() read(fd, n?) write(fd, s) close(fd) dup(fd) dup2(old, new) open(path, "r" | "w" | "a" | "rw", { cloexec, mode }) lseek(fd, off) unlink(path) setsid() setpgid(pid, pgid) getpgid(pid) getsid() yield()`. Xato bo'lsa `-1` qaytadi va `sys.errno` da nom (`"ECHILD"`, `"EPIPE"`, `"EINTR"`, `"EBADF"`, `"ENOENT"`, `"EACCES"`).
- Handler ham generator: `function* (s, sig) { yield s.write(1, "SIGTERM\n"); }`. Handler davomida signal maskalanadi; bloklangan syscall `EINTR` bilan uziladi (`{ restart: true }` - SA_RESTART). Model `errno`ni handler'dan keyin tiklaydi (C'da bu handlerning vazifasi).
- Modeldagi qoidalar (Linux bilan bir xil): fd'lar fork'da meros qoladi (bitta open file description, umumiy offset), `exec` fd'larni saqlaydi (`cloexec`dan tashqari) va handler'larni default'ga qaytaradi; bola o'lsa ota `SIGCHLD` oladi va bola `wait` qilinguncha zombie (`Z`); ota o'lsa bolalar namespace init'iga o'tadi; `SIGCHLD` `"ign"` bo'lsa zombie qolmaydi; PID 1 handler o'rnatmagan signal'larni e'tiborsiz qoldiradi, SIGKILL/SIGSTOP ham faqat ota namespace'dan (yoki tashqaridan `k.kill`) ichki namespace init'iga yetadi, root init'ga esa hech qachon; to'xtagan (`T`) jarayon SIGCONT kelguncha signallarni kutishda saqlaydi (SIGKILL'dan tashqari); yozuvchisi qolmagan bo'sh pipe'dan `read` - EOF (`""`); o'quvchisi yo'q pipe'ga `write` - `SIGPIPE` va `EPIPE`; pipe to'lsa (`pipeSize`, default 65536) `write` bloklanadi; `clone(..., { newpid: true })` yangi PID namespace (ichida PID 1), namespace init'i o'lsa ichidagilar SIGKILL oladi.
- `k.spawn(prog, { name, argv, uid })`, `k.kill(pid, sig)` (tashqaridan, terminal kabi), `k.ps({ from: pid })` (jadval chop etadi; `from` - shu jarayon namespace'idan ko'rinish), `k.tree()`, `k.fds(pid)`, `k.status(pid)`, `k.procs`, `k.logs`, `k.terminal` (tty'ga yozilgan hamma matn; tty'ga yozish `console.log` qatorlari ham bo'ladi). `new os.Kernel({ init: false })` - init yo'q, birinchi `spawn` PID 1 bo'ladi (konteynerda ilova PID 1 bo'lishi holati). `fs: new os.fs.FileSystem()` - `open/read/write/unlink` shu fayl tizimida.
- Model chegarasi: bitta CPU, vaqt `sleep` uchun mantiqiy soat; thread, `mmap`, socket, terminal job control signal'lari (SIGTTIN) yo'q.

### Scheduler: `os.sched.run(tasks, policy, opts)`

- `tasks`: `{ name, arrival, burst }` yoki `bursts: [cpu, io, cpu, ...]` (ms), `nice` (-20..19), `prio` ("prio" siyosati uchun), `rt` (1..99) + `rtPolicy: "fifo" | "rr"`, `cpus` (affinity), `cpu`, `cgroup`.
- `policy`: `"fifo" | "sjf" | "stcf" | "rr" | "prio" | "mlfq" | "cfs" | "eevdf"` yoki o'z siyosatingiz `{ name, pick(ready, ctx), slice?(t, ctx), preempt? }` (mashqlar uchun).
- `opts`: `quantum` (RR, default 10), `cpus` (yadrolar soni), `switchCost` (context switch narxi, ms), `mlfq: { levels, quanta, allotment, boost }`, `cfs: { latency, minGranularity, wakeupGranularity }`, `eevdf: { baseSlice, runToParity }`, `cgroups: { nom: { quota, period } }` (cpu.max), `balance: { interval }`, `until`, `trace`.
- Natija: `res.tasks` (har task: `arrival start finish turnaround response wait cpu throttled voluntary involuntary migrations`), `res.avg("turnaround")`, `res.table(cols?)`, `res.gantt({ scale, from, to })` (`#` ishlaydi, ko'p yadroda yadro raqami; `.` navbatda; `~` I/O; `x` throttled), `res.utilization()`, `res.cgroups` (`nr_periods nr_throttled throttled_time`), `res.logs`, `res.timeline`. `os.sched.weight(nice)` - `sched_prio_to_weight` jadvali (nice 0 = 1024).
- Model: CFS/EEVDF formulalari kernel'dagi g'oyaga mos, lekin soddalashtirilgan (bitta runqueue yoki oddiy load balancing, tick yo'q). Vaqt ms.

### Xotira

- `os.vm.split(addr, { levels, pageBits, indexBits })` - virtual manzilni x86-64 indekslariga bo'lish (`PGD PUD PMD PTE offset`, canonical tekshiruvi, BigInt ham qabul qiladi). `new os.vm.PageTable(geom)`: `map(vaddr, pfn, { write, user, nx })`, `unmap`, `entry`, `translate(vaddr, { write, user, exec })` -> `{ ok, paddr, paddrHex, steps, memoryAccesses }` yoki `{ ok: false, fault: "not-present" | "protection" }`, `tables`, `bytes`. `new os.vm.TLB({ entries, ways })`: `lookup(vpn, asid)`, `insert`, `flush(asid?)`, `hits`, `misses`, `hitRate`. `os.vm.replace({ frames, refs, policy: "fifo" | "lru" | "clock" | "opt" | "random" | { name, victim(frames, ctx) } })` -> `{ faults, hits, hitRate, rows, table() }`.
- `os.mem`: `new Buddy({ pages, maxOrder })` (`alloc(order)`, `release(block)`, `info()` - `/proc/buddyinfo` uslubi), `new Slab({ name, objSize })` (`alloc`, `release`, `info()` - slabinfo ustunlari), `new Heap({ fit: "first" | "best" | "next", align, header, brkStep, mmapThreshold })` (`malloc(n)`, `free(ptr)`, `stats()`, `dump()`, `calls` - brk/mmap chaqiruvlari).
- `new os.mm.System({ ram, swap, overcommit: 0 | 1 | 2, overcommitRatio, swappiness, pageKb, trace })` (o'lchamlar sahifada): `file(nom, pages)`, `cgroup(nom, { max, high })`, `spawn(nom, { oomScoreAdj, cgroup })` -> jarayon: `mmap(pages, { file, shared, write, name })`, `touch(region, from, count, { write })` (page fault), `fork()` (copy-on-write), `munmap`, `exit`, `status()` (`VmSize VmRSS RssAnon RssFile VmSwap Pss minflt majflt`); tizim: `read/write(p, file, ...)`, `sync`, `dropCaches`, `meminfo()` (kB), `ps()`, `stats`, `logs` (OOM xabari `Out of memory: Killed process ...` ko'rinishida). Model: LRU reclaim, swap, overcommit tekshiruvi, OOM badness (`rss + swap + oom_score_adj`), cgroup `memory.max`/`memory.high`.

### Fayl tizimi: `new os.fs.FileSystem({ blocks, inodes, blockSize, journal: "none" | "ordered" | "writeback" | "data", trace })`

- `mkdir writeFile appendFile readFile stat lstat ls lsl tree link symlink readlink mkfifo unlink rmdir rename chmod chown access open df`, `resolve(path, { steps })` (yo'l qidiruvi qadamlari), `as({ uid, gid })` (shu foydalanuvchi nomidan), `deletedOpen()` (o'chirilgan lekin ochiq), `sync()`/`fsync()` (diskka yozish rejasi), `crash({ afterWrites })` (n ta blok yozuvidan keyin quvvat uzildi; journal replay), `fsck()`. Xatolar `os.fs.FsError` (`code`: `ENOENT EEXIST ENOTDIR EISDIR ENOTEMPTY EACCES EPERM ENOSPC EXDEV ELOOP`).
- `os.perm`: `string(mode)` (`-rwsr-xr-x`), `parse("rwxr-x---")`, `check(cred, owner, "rwx")`, `umask(mode, mask)`, `octal(mode)`.

### Parallellik

- `os.threads.explore({ shared: { x: 0 }, sems: { s: 1 }, threads: [function* (t, id) { const v = yield t.load("x"); yield t.store("x", v + 1); }, ...] }, { maxRuns })` - hamma interleaving'ni sanaydi. Amallar: `load store add(x, d) (atomik fetch_add) cas(x, eski, yangi) xchg lock(m) trylock unlock wait(cv, m) signal(cv) broadcast(cv) semWait(s) semPost(s) yield print`. Har `yield` - bitta atomik qadam. Natija: `outcomes` (`final returns deadlock waiting schedule trace count`), `print()`, `find(pred)`, `deadlocks`, `runs`. `os.threads.run(spec, { schedule: [0, 1, 1, 0], seed })` - bitta bajarilish. Model: spurious wakeup yo'q, `signal` eng birinchi kutayotganni uyg'otadi. Diqqat: `outcomes` yakuniy holat, `returns` va deadlock bo'yicha guruhlanadi, `print` chiqishi bo'yicha emas; "hamma interleaving'da X" deb yozish uchun natijani thread'dan `return` qiling yoki `shared`ga yozing. rwlock, futex, RCU primitivlari yo'q: semaphore va hisoblagich bilan quring. `maxRuns` default 20000, oshib ketsa natijada `truncated` bayrog'i bo'ladi. Bitta yo'l `maxSteps` (default 1000) da to'xtasa (cheksiz spin) u deadlock emas: outcome'da `truncated: true`, `print()` da `maxSteps:` belgisi, ular `cutoff` ro'yxatida va `find` ularni o'tkazib yuboradi.
- `os.litmus.run(test, "sc" | "tso")` - xotira modeli: `{ init: { x: 0 }, threads: [[["st", "x", 1], ["ld", "y", "r1"]], ...] }` (`["fence"]` - mfence, `["xchg", var, val, reg]` - locked). Tayyor testlar: `os.litmus.tests.SB`, `["SB+mfence"]`, `MP`. Natija: `outcomes`, `allowed({ r1: 0, r2: 0 })`, `print()`. ARM kabi zaif modellar yo'q (matnda tushuntiring).

### Baytlar va /proc

- `os.elf.parse(bytes)` - ELF64 little-endian: `header`, `segments`, `sections`, `symbols`, `mapping`, `printHeader() printSegments() printSections() printSymbols()` (readelf uslubi), `section(nom)`. `os.elf.sample()` - shu muhitda `as` + `ld` bilan yig'ilgan 9080 baytlik statik dastur (write + exit; `.text .rodata .data .bss .symtab`).
- `os.proc.status(text)`, `maps(text)`, `stat(text)` (`/proc/<pid>/stat` maydonlari nomi bilan), `meminfo(text)`, `loadavg(text)`; `os.proc.samples` - shu muhitda `sleep` jarayonidan olingan haqiqiy `status maps stat`, `/proc/meminfo`, `/proc/loadavg` matnlari.
- `os.caps.names`, `decode("000001fffeffffff")`, `encode([...])`, `missing(hex)`, `number(nom)`.
- `os.bpf` - klassik BPF: konstantalar (`os.bpf.LD | os.bpf.W | os.bpf.ABS`, `JMP JEQ K RET` ...), `stmt(code, k)`, `jump(code, k, jt, jf)`, `run(prog, bytes, { little, trace })`, `disasm(prog)` (tcpdump -d uslubi). `os.seccomp`: `RET` (`ALLOW ERRNO KILL_PROCESS TRAP LOG ...`), `ARCH`, `data({ name | nr, arch, args })` (64 baytlik `struct seccomp_data`), `run(prog, { name })` -> `{ ret, action: "ALLOW" | "ERRNO(EPERM)" | ... }`, `allowList(nomlar, default)`.

### Qoidalar

- Har blok mustaqil: kerakli hamma narsani o'zi yaratadi.
- Determinizm: `Math.random()`, `Date.now()` ishlatmang (`os.prng(seed)`).
- Hajm: blok 1-2 soniyadan tez ishlasin (brauzer chegarasi 5 s). `threads.explore` da 3 tadan ortiq oqim yoki uzun sikl state space'ni portlatadi: 2-3 oqim, har birida 2-6 qadam yetarli. `Kernel` logini 40 qatordan oshirmang (`k.logs.slice(...)` yoki `filter`).
- Har natijaga keyingi ` ```text ` blok qo'ying (os-check `--print` dan nusxa). Qisqa chiqishni afzal ko'ring.
- Har darsda kamida ikkita ` ```os run ` blok (bittasi mashq starteri bo'lishi mumkin). Modulga to'g'ridan-to'g'ri mos model bo'lmagan darslarda (shell, paketlar, systemd, SSH) laboratoriyani mavzuga yaqin hisoblashga qarating: masalan bash expansion tartibini TypeScript'da modellash, `/proc` matnini parse qilish, unit fayldagi dependency grafidan start tartibini topish, `os.perm` bilan ruxsat tekshirish. Laboratoriyaga sig'maydigan narsa (haqiqiy C kodi, konfiguratsiya, real asbob chiqishi) - oddiy ` ```c `, ` ```bash `, ` ```text `, ` ```ini ` blok.

### Mashq

- Har darsda bitta mashq (`## Misol` ichida yoki undan keyin `### Mashq: ...`):
  - ` ```os run ` - starter: tayyor ma'lumot va o'quvchi to'ldiradigan funksiya(lar) (`function parseX(...) { // TODO }`). Starter xatosiz ishlashi, lekin kamida bitta testdan yiqilishi shart.
  - darhol keyin ` ```os test ` - testlar: o'quvchi kodi bilan bir muhitda ishlaydi, `check(nom, () => boolean)`:

    ```ts
    check("VmRSS kB da o'qiladi", () => rssKb(os.proc.samples.status) === 1744);
    check("LRU 12 ta page fault beradi", () => lruFaults(refs, 3) === 12);
    ```

    4-6 ta test, o'zbekcha aniq nom bilan. Kamida bitta test starter'dagi misoldan boshqa kirish ma'lumoti bilan (yodlab qo'yilgan javob o'tmasin). Testlar `os` kutubxonasidan etalon sifatida foydalanishi mumkin.
- `task` (frontmatter) - shu mashqning o'zi: `lang: ts` (ishga tushiriladigan til `os`, lekin task kodi `ts` sifatida ko'rsatiladi), `starter` - body'dagi mashq starter'i bilan aynan bir xil, `solution` - to'liq to'g'ri yechim (os-check uni testlar bilan tekshiradi), `solutionNotes` - markdown ro'yxat: g'oya, nega ishlaydi, nozik joylar. `checklist` - 3-6 ta band. `prompt` - masala sharti, nima yozish kerak, natija qanday tekshiriladi.

## Mashqlar (quiz)

- `quiz`: 5-7 savol. Yodlash emas, tushunish: "bu `ps` chiqishida qaysi jarayon zombie va nega", "bu konteyner nega OOMKilled bo'ldi", "throttling qayerdan", "bu `strace` qatorida nima bo'ldi", "qaysi sozlamani o'zgartirish kerak". Noto'g'ri variantlar ishonarli bo'lsin (keng tarqalgan noto'g'ri tasavvurlar). `answer` - 0 dan boshlanadigan indeks. **To'g'ri javob o'rnini aralashtiring** (0, 1, 2, 3 hammasi uchrasin, bitta darsda bir xil indeks ikki martadan ko'p takrorlanmasin). `explain` nega to'g'ri va nega boshqalari noto'g'ri ekanini aytadi.

## YAML ehtiyotkorligi

- `: ` yoki `#` bor, yoki `"`/`'`/`[`/`{`/`-`/`&`/`*`/`!`/`>`/`|`/`%`/`@`/`` ` `` bilan boshlanadigan qiymatlarni qo'shtirnoqqa oling. Kod va ko'p qatorli matn uchun `|` block scalar, bir xil chekinish bilan.
- Qo'shtirnoq ichida `"` bo'lsa `\"` qiling. Kod ichidagi template literal (`` ` ``) `|` block scalar ichida o'zgarishsiz qoladi.
- Frontmatter ichida tab yo'q (`/proc` chiqishlaridagi tab'larni bo'shliqqa almashtiring), 2 yoki 4 bo'shliq chekinish (izchil).

## Atamalar lug'ati

Dars yangi texnik atamani tushuntirsa, uni lug'at fayliga qo'shing (fayl nomi topshiriqda beriladi, masalan `content/glossary/linux-m05.yaml`):

```yaml
- term: page fault
  aliases: [page fault'lar, sahifa xatosi]
  uz: "Jarayon xotirasidagi sahifaga murojaat qilganda u fizik xotiraga bog'lanmagan bo'lsa protsessor beradigan exception. Kernel sahifani topib (yoki yaratib) bog'laydi va ko'rsatmani qayta bajaradi."
  course: linux
  lesson: 40
```

- `term` va `aliases` - darslar matnida (prose'da, frontmatter va kodda emas) aynan shu ko'rinishda uchraydigan shakllar, o'zbekcha qo'shimchalar bilan ham topiladi. Atama o'z darsida (`lesson`) matnda albatta uchrashi kerak (validator tekshiradi).
- `uz` - 1-2 gap, oddiy matn. `lesson` - atama batafsil tushuntirilgan dars.
- Juda keng so'zlarni (fayl, xotira, dastur) qo'shmang. Takror taqiqlangan: avval `grep -ri "term: <atama>" content/glossary/linux-*` bilan tekshiring (boshqa kurslarda shu atama bo'lsa ham, `linux` uchun alohida yozuv mumkin).

## Hisobot (agent oxirida, qisqa)

- Yozilgan fayllar va har birining so'z soni.
- Har dars uchun `validate.ts` va `os-check.mjs` natijasi.
- Real asbob chiqishlari qaysi buyruq bilan olingani (qisqa).
- Ishonchsiz yoki tekshirib bo'lmagan faktlar.
- Laboratoriyadagi kamchilik yoki xato (bo'lsa).
- Qo'shilishi so'ralgan yangi manbalar (id, sarlavha, muallif, yil, kind, tekshirilgan URL).
