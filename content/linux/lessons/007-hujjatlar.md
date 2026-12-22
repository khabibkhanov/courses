---
n: 7
slug: hujjatlar
title: "Hujjatlar va interfeyslar: man bo'limlari, /proc, /sys"
summary: "Linux'da javobni qayerdan qidirish: man sahifa bo'limlari (1-8) va sahifa tuzilishi, bir xil nomli sahifalar (`kill(1)` va `kill(2)`), kernel hujjatlari. Kernel ma'lumotni fayl ko'rinishida beradigan ikki virtual fayl tizimi: `/proc` (jarayonlar va kernel holati) va `/sys` (qurilmalar va kernel obyektlari), ularning o'qilishi, yozilishi va barqarorlik darajalari (ABI). Real `ps` va `free` aslida `/proc` ni o'qishini ko'rsatamiz. Laboratoriyada `/proc` fayllarini tahlil qilamiz va `/sys` symlink'larini hal qilamiz, mashqda `/proc/<pid>/stat` tahlilchisini yozamiz."
duration: 60
sources:
  - id: man-man-pages
    note: "man-pages(7): bo'limlar (1-8) ta'rifi, sahifa tuzilishi (NAME, SYNOPSIS, DESCRIPTION, RETURN VALUE, ERRORS, STANDARDS, NOTES, SEE ALSO) va `.TH` sarlavhasidagi manba maydoni"
  - id: man-proc
    note: "proc(5): `/proc` pseudo-filesystem, `/proc/<pid>`, `/proc/self`, `/proc/sys`; fayllar diskda emas, kernel o'qish paytida hosil qiladi"
  - id: man-proc-pid-stat
    note: "proc_pid_stat(5): `/proc/<pid>/stat` maydonlari: comm qavs ichida va 16 baytgacha qisqartiriladi, utime va stime soat tiklarida (`sysconf(_SC_CLK_TCK)`), rss sahifalarda"
  - id: man-proc-meminfo
    note: "proc_meminfo(5): `/proc/meminfo` maydonlari va o'lchov birliklari (kB)"
  - id: k-sysfs
    note: "sysfs: RAM'dagi fayl tizimi, atribut ASCII matn fayli va bitta qiymat, `show()` va `store()` metodlari"
  - id: k-sysfs-rules
    note: "sysfs qoidalari: `/sys` har doim shu joyda, qurilma bu faqat qurilma, devpath, subsystem va driver symlink'ning oxirgi elementidan olinadi, ichki tuzilma barqaror emas"
quiz:
  - q: "`ls -l /proc/meminfo` hajmi 0 ko'rsatadi, lekin `cat /proc/meminfo` 54 qator, 1503 bayt matn chiqaradi (`wc -l -c`). Nega?"
    options:
      - "Fayl tizimida inode buzilgan: hajm yozuvi yo'qolgan, `fsck` ishga tushirish kerak"
      - "Fayl diskda siqib saqlanadi: `ls` siqilgan hajmni, `cat` esa ochilganini ko'rsatadi"
      - "Kernel faylni har 1 soniyada tozalaydi: `ls` aynan bo'sh paytiga to'g'ri kelib qolgan"
      - "Bu pseudo-filesystem: kernel matnni `read` paytida yasab beradi, inode'dagi hajm 0"
    answer: 3
    explain: "proc(5) `/proc` ni pseudo-filesystem deb ataydi: kernel ma'lumotlariga fayl interfeysi. `stat -f -c %T /proc` bu mashinada `proc` turini beradi. `read(2)` kernel funksiyasini chaqiradi va u joriy holatni matnga yozadi. Shu sabab `stat` hajmi 0, `wc -c` esa o'qilgan baytlarni sanaydi (bu o'lchovda 1503; qiymat har o'qishda o'zgarishi mumkin)."
  - q: "Monitoring skripti `/proc/<pid>/stat` ni `split(' ')` bilan bo'ladi va `Web Content` nomli jarayonda noto'g'ri `utime` oladi. Nima uchun va qanday tuzatiladi?"
    options:
      - "`comm` qavs ichida va unda bo'sh joy bo'lishi mumkin: maydonlarni oxirgi `)` dan keyin bo'lish kerak"
      - "`stat` maydonlari tab bilan ajratilgan: bo'sh joy o'rniga `\\t` bo'yicha bo'lish kerak"
      - "`utime` faqat root'ga ko'rsatiladi: skriptni `sudo` bilan ishga tushirish kerak"
      - "Kernel `comm` ni 16 baytga to'ldiradi: qatorni bo'shliqsiz, pozitsiya bo'yicha kesish kerak"
    answer: 0
    explain: "proc_pid_stat(5): ikkinchi maydon `comm` qavs ichida, 16 baytgacha qisqartiriladi va ichida bo'sh joy yoki `)` bo'lishi mumkin (jarayon o'z nomini o'zgartira oladi). Qolgan maydonlar bo'sh joy bilan ajratilgan, shuning uchun to'g'ri yo'l: birinchi `(` va oxirgi `)` orasini `comm` deb olib, qolganini `)` dan keyin boshlab bo'lish. Mashq aynan shuni talab qiladi."
  - q: "`echo 7 > /sys/class/net/lo/ifindex` root sifatida `Permission denied` berdi. Sabab nima?"
    options:
      - "Kernel sysfs'da root'ning yozishini ham taqiqlaydi: buning uchun `netlink` kerak"
      - "`/sys` xavfsizlik uchun `ro` mount qilinadi: avval `rw` qilib qayta mount qilish kerak"
      - "`ifindex` da `store` usuli yo'q: atribut faqat o'qiladi (`-r--r--r--`)"
      - "`lo` interfeysi ishlab turibdi: indeksni o'zgartirishdan oldin uni `down` qilish kerak"
    answer: 2
    explain: "k-sysfs: atribut kernel obyektining fayl ko'rinishi; o'qish `show()` metodiga, yozish `store()` metodiga yo'naltiriladi. `ifindex` da `store` yo'q, shuning uchun fayl `-r--r--r--` va yozish rad etiladi. Yozish mumkin atributlar (masalan `mtu`: `-rw-r--r--`) boshqacha. `/sys` o'zi `rw` mount qilingan (bu mashinada `mount` shuni ko'rsatadi)."
  - q: "Ilova tarmoq interfeysining MTU sini `/sys/devices/pci0000:00/0000:00:0a.0/virtio9/net/eth0/mtu` yo'li bilan o'qiydi. Bu nega xavfli?"
    options:
      - "`mtu` atributi devpath ostida bo'lmaydi: u faqat `/proc/net` ichida e'lon qilinadi"
      - "Devpath mashina va kernel'ga xos, barqaror yo'l esa `/sys/class/net/eth0/mtu` yoki `ip link`"
      - "`/sys/devices` ni o'qish root talab qiladi: oddiy ilova `/proc` orqali o'qishi kerak"
      - "Uzun yo'l har safar symlink'larni yechishga majbur qiladi va ilovani sezilarli sekinlatadi"
    answer: 1
    explain: "k-sysfs-rules: qurilma yo'li (devpath) o'sha paytdagi kernel yo'li, ichki driver-core tuzilmasi barqaror deb hisoblanmaydi; sinflash (`/sys/class`, `/sys/bus`, `/sys/block`) esa `/sys/devices` ga symlink'lar ro'yxati. Laboratoriyadagi `eth0` ning haqiqiy devpath'i `pci0000:00/0000:00:0a.0/virtio9/...` bu mashinaga xos; boshqa mashinada boshqacha."
  - q: "Terminalda `man kill` kill(1) ni (jarayonga signal yuboradigan buyruq) ochdi, siz esa C funksiyasi hujjatini qidiryapsiz. Nima qilasiz?"
    options:
      - "`man 2 kill`: system call'lar bo'limidagi sahifani bo'lim raqami bilan aniq ochaman"
      - "`man -k kill`: bu buyruq `kill` ning C funksiyasi sahifasini o'zi ochib beradi"
      - "`man KILL`: bosh harfli nom system call sahifasini buyruqnikidan ajratadi"
      - "`man kill` dagi sahifaning o'zi yetarli: bitta nom uchun bitta sahifa bo'ladi"
    answer: 0
    explain: "man-pages(7): 1 - foydalanuvchi buyruqlari, 2 - system call'lar, 3 - kutubxona funksiyalari, 4 - maxsus fayllar, 5 - fayl formatlari, 7 - umumiy sharhlar, 8 - tizim boshqaruvi. Bir nom bir necha bo'limda bo'la oladi: bu mashinadagi sahifalarda `kill` ham 1-bo'limda (procps-ng), ham 2-bo'limda (Linux man-pages). Oddiy `man kill` odatda birinchi topilganini ochadi; kerak bo'limni `man 2 kill` yoki `man 7 signal` kabi yozing."
  - q: "Kernel `Documentation/ABI` da interfeys `testing/` ostida turibdi. Skriptingiz unga tayansa bo'ladimi?"
    options:
      - "Yo'q: `testing/` dagi interfeys tajribaviy, keyingi release'da ogohlantirishsiz o'zgaradi"
      - "Ha: u `stable/` bilan bir xil kafolatga ega, hech qachon o'zgartirilmaydi va kengaytirilmaydi"
      - "Yo'q: `testing/` olib tashlanadigan interfeyslar ro'yxati, o'rniga `stable/` kerak"
      - "Ha, ehtiyot bo'lib: u barqaror hisoblanadi, lekin yangi imkoniyat qo'shilishi mumkin"
    answer: 3
    explain: "ABI/README to'rt darajani tasvirlaydi: `stable/` (kamida 2 yil kafolat, masalan system call'lar), `testing/` (barqaror deb hisoblanadi, yangi imkoniyat qo'shilishi mumkin, o'zgarish bo'lsa e'lon qilinadi), `obsolete/` (olib tashlanadi), `removed/`. sysfs qoidalari esa umumiy ichki tuzilma barqaror emasligini ogohlantiradi, shuning uchun hujjatlangan atribut nomlariga tayaning, yo'llarga emas."
  - q: "`ps -p 1` va `free -k` buyruqlari ma'lumotni qayerdan oladi (real `strace` natijasi bo'yicha)?"
    options:
      - "Maxsus `getproc` va `getmem` system call'laridan: kernel tayyor jadvalni qaytaradi"
      - "`/proc` fayllaridan: oddiy `openat` + `read` (`/proc/1/stat`, `/proc/meminfo`)"
      - "`/var/lib/ps` dagi fayldan: fon xizmati uni har soniyada jarayon ma'lumoti bilan yangilaydi"
      - "`/sys` dagi qurilma fayllaridan: `ioctl` orqali jarayon va xotira jadvali so'raladi"
    answer: 1
    explain: "Linux'da `ps`, `top`, `free`, `uptime` kabi asboblarning ko'pi `/proc` ni o'qiydigan oddiy dasturlar: alohida system call yo'q. Shu sabab ularning chiqishini o'zingiz ham ko'ra olasiz (`cat /proc/meminfo`) va o'zingizning monitoring skriptingizni yoza olasiz. strace `ps -p 1` ning `/proc/1/stat` ni, `free` ning `/proc/meminfo` ni ochganini ko'rsatdi."
task:
  title: "/proc/<pid>/stat tahlilchisi"
  prompt: |
    `parseStat(line)` va `cpuSeconds(stat, hz)` funksiyalarini yozing.

    `parseStat` `/proc/<pid>/stat` bitta qatorini oladi va quyidagini qaytaradi: `{ pid, comm, state, ppid, utime, stime, threads, rssPages }`. Maydon raqamlari `proc_pid_stat(5)` bo'yicha: (1) pid, (2) comm, (3) state, (4) ppid, (14) utime, (15) stime, (20) num_threads, (24) rss (sahifalarda). `comm` qavslarsiz, qiymati to'liq saqlanadi: u bo'sh joy va qavslarni saqlashi mumkin (`Web Content`, `(sd-pam)`, hatto `a) S 9 (b`).

    `cpuSeconds(stat, hz = 100)` jarayon foydalangan CPU soniyalarini qaytaradi: `(utime + stime) / hz` (`hz` - `sysconf(_SC_CLK_TCK)`, bu mashinada `getconf CLK_TCK` 100 beradi).

    Starter qatorni bo'sh joy bo'yicha bo'ladi va `cpuSeconds` da `stime` ni qo'shishni unutadi.
  lang: ts
  starter: |
    type Stat = { pid: number; comm: string; state: string; ppid: number; utime: number; stime: number; threads: number; rssPages: number };

    function parseStat(line: string): Stat {
      const f = line.trim().split(" ");
      // TODO: comm qavs ichida va ichida bo'sh joy yoki qavs bo'lishi mumkin: oxirgi ")" dan keyin bo'ling.
      return { pid: Number(f[0]), comm: f[1].replace(/^\(|\)$/g, ""), state: f[2], ppid: Number(f[3]), utime: Number(f[13]), stime: Number(f[14]), threads: Number(f[19]), rssPages: Number(f[23]) };
    }

    function cpuSeconds(s: Stat, hz = 100): number {
      return s.utime / hz; // TODO: stime ham kerak
    }

    const line = os.proc.samples.stat;
    const s = parseStat(line);
    console.log(s, cpuSeconds(s));
  solution: |
    type Stat = { pid: number; comm: string; state: string; ppid: number; utime: number; stime: number; threads: number; rssPages: number };

    function parseStat(line: string): Stat {
      const t = line.trim();
      const a = t.indexOf("(");
      const z = t.lastIndexOf(")");
      // z dan keyin: " state ppid ..." - 3-maydondan boshlanadi.
      const rest = t.slice(z + 2).split(" ");
      const f = (n: number) => rest[n - 3];
      return {
        pid: Number(t.slice(0, a).trim()),
        comm: t.slice(a + 1, z),
        state: f(3),
        ppid: Number(f(4)),
        utime: Number(f(14)),
        stime: Number(f(15)),
        threads: Number(f(20)),
        rssPages: Number(f(24)),
      };
    }

    function cpuSeconds(s: Stat, hz = 100): number {
      return (s.utime + s.stime) / hz;
    }

    const line = os.proc.samples.stat;
    const s = parseStat(line);
    console.log(s, cpuSeconds(s));
  solutionNotes: |
    - `comm` foydalanuvchi boshqaradigan matn (jarayon nomini `prctl` bilan o'zgartira oladi), shuning uchun u bo'sh joy, `(` va `)` ni saqlashi mumkin. Birinchi `(` dan oldingisi pid, oxirgi `)` dan keyingisi qolgan maydonlar: shu sabab `lastIndexOf(")")`.
    - `)` dan keyin " state ppid ..." keladi: `slice(z + 2)` bo'sh joyni tashlaydi va `rest[0]` 3-maydon (state) bo'ladi. `f(n)` maydon raqamini indeksga o'giradi: `rest[n - 3]`.
    - `utime` va `stime` soat tiklarida; soniyaga o'tkazish uchun `hz` ga bo'linadi. `hz` ni qattiq 100 deb yozmang: u `getconf CLK_TCK` / `sysconf(_SC_CLK_TCK)` dan olinadi (Linux'da odatda 100, lekin bu ABI kafolati emas, foydalanuvchi interfeysi uchun doim shu).
    - `rss` sahifalarda, baytga o'tkazish uchun `getconf PAGESIZE` ga (bu mashinada 4096) ko'paytiriladi. proc_pid_stat(5) bu qiymatni noaniq deb ataydi; aniqrog'i `/proc/<pid>/statm` va `status` dagi `VmRSS`.
  checklist:
    - "`comm` birinchi `(` va oxirgi `)` orasidan olinadi, ichidagi bo'sh joy va qavslar saqlanadi"
    - "Qolgan maydonlar oxirgi `)` dan keyin boshlab raqamlanadi (state 3-maydon)"
    - "`utime`, `stime`, `num_threads` va `rss` to'g'ri maydon raqamidan olinadi"
    - "`cpuSeconds` `utime` va `stime` yig'indisini `hz` ga bo'ladi"
    - "Haqiqiy `os.proc.samples.stat` qatori kutubxona natijasi (`os.proc.stat`) bilan mos keladi"
---

## Muammo

Linux'da javobni qayerdan olish kerakligini bilmaslik ko'p vaqt oladi. Tipik holatlar: `man kill` siz so'ragan sahifani emas, boshqasini ochadi. `ls -l /proc/meminfo` hajmi nol bo'lgan faylni ko'rsatadi, `cat` esa 1 KB dan ortiq matn chiqaradi. Monitoring skripti `/proc/<pid>/stat` ni `split(" ")` bilan bo'ladi va brauzer jarayonining nomida bo'sh joy bo'lgani uchun noto'g'ri raqam beradi. Bir kernel yangilanishidan keyin `/sys/devices/...` ning uzun yo'liga qattiq bog'langan skript ishlamay qoladi.

Hamma bu holatlarning ildizi bir: Linux o'z holatini fayllar orqali ochadi, lekin bu fayllar oddiy fayllar emas, va ularning har birining o'z qoidalari bor (kim yozgan, qanday format, qanchalik barqaror). Dars shu qoidalarni beradi: man sahifa bo'limlari va ularning tuzilishi, `/proc` va `/sys` nima ekanini, o'qish va yozishning ma'nosini, hamda qaysi interfeysga tayanish xavfsiz ekanini.

## Asosiy g'oya

### man sahifa: bo'limlar va tuzilish

`man-pages(7)` bo'limlarni quyidagicha belgilaydi:

| Bo'lim | Mazmuni |
|--------|---------|
| 1 | User commands: shell'dan ishga tushiriladigan dasturlar |
| 2 | System calls: kernel operatsiyalarini o'rab turuvchi funksiyalar |
| 3 | Library calls: system call wrapper'lardan boshqa kutubxona funksiyalari |
| 4 | Special files: `/dev` dagi qurilma fayllari |
| 5 | File formats: fayl formatlari va sozlama fayllari |
| 6 | Games |
| 7 | Overview, conventions: sharhlar, konvensiyalar, protokollar, `signal(7)`, `pty(7)` kabi |
| 8 | System management commands: `mount(8)` kabi, ko'pi faqat root uchun |

Bir nom bir necha bo'limda bo'la oladi: `kill` ham buyruq (1), ham system call (2). Shu sabab sahifani `kill(2)` ko'rinishida yoziladi (nom va bo'lim), ochish uchun esa `man 2 kill`. Sahifa ichida bo'limlar ham deyarli doim bir xil: NAME (bir qator tavsif), SYNOPSIS (chaqirish shakli), DESCRIPTION, RETURN VALUE, ERRORS, VERSIONS, STANDARDS, HISTORY, NOTES, BUGS, SEE ALSO. Dastur yozayotganda eng foydali qismlar: RETURN VALUE va ERRORS (xato kodlarining to'liq ro'yxati: 4-darsdagi `-errno`), NOTES (wrapper va raw chaqiruv farqi, kernel versiyasi cheklovlari) va SEE ALSO (qo'shni sahifalar).

Sahifa sarlavhasidagi `.TH` qatori manbani ham ko'rsatadi: kim yozgan va qaysi versiyada. Bu tasodif emas: `kill(1)` buyrug'ini procps-ng loyihasi yozadi, `kill(2)` ni esa Linux man-pages loyihasi. Man-pages loyihasi `man-pages(7)` ga ko'ra Linux kernel va GNU C kutubxonasining user-space API'sini hujjatlaydi: 2-bo'limning asosiy qismi, 3, 4 va 7 ning ko'pi. Boshqa dasturlarning sahifalarini o'sha loyihalar yozadi. Shuning uchun kernel hujjati (`Documentation/` katalogi, docs.kernel.org) va man sahifa bir-birini to'ldiradi: man sahifa user-space interfeysini, kernel hujjati ichki mexanizm va sozlamalarni tushuntiradi.

### /proc: jarayonlar va kernel holati

`proc(5)` `/proc` ni **pseudo-filesystem** deb ataydi: u kernel ma'lumot tuzilmalariga interfeys beradi va odatda `/proc` ga mount qilingan. Ichidagi fayllar diskda yo'q: ularni kernel `read(2)` paytida hosil qiladi. Shu sabab `ls -l` hajmni 0 deb ko'rsatadi, o'qiganda esa matn keladi. Ikki xil yozuv bor. Birinchisi raqamli kataloglar `/proc/<pid>/`: har jarayon uchun alohida (`status`, `stat`, `maps`, `fd/`, `cmdline`, `environ`...). `/proc/self` shu fayl ochgan jarayonning o'z katalogiga sehrli symlink. Ikkinchisi global fayllar: `meminfo`, `cpuinfo`, `loadavg`, `uptime`, `interrupts`, `cmdline` (5-darsdagi kernel buyruq qatori). `/proc/sys/` esa sozlamalar daraxti: ko'pi o'qishga ham yozishga ham ochiq (`sysctl` buyrug'i shu fayllarni o'qiydi va yozadi).

### /sys: kernel obyektlari

`sysfs` ham RAM'dagi fayl tizimi (`k-sysfs`): kernel ma'lumot tuzilmalari, ularning atributlari va aloqalarini userspace'ga fayl va katalog ko'rinishida beradi. Har obyekt (qurilma, bus, driver, class) katalog, atributi fayl. Qoida: atribut ASCII matn fayli, ideal holda **bitta qiymat**, ko'p qiymat va chiroyli formatlash qattiq qoralanadi. O'qish kernel'dagi `show()` metodiga, yozish `store()` metodiga yo'naltiriladi. `store()` bo'lmagan atribut o'qish uchun (`-r--r--r--`), bo'lgani yozish uchun ham ochiq.

`/sys` ning o'z tartibi bor. Haqiqiy qurilma ierarxiyasi faqat `/sys/devices/` ostida. `/sys/class/`, `/sys/bus/` va `/sys/block/` esa shu daraxtga symlink'lar bilan ko'rsatadigan sinflash ro'yxatlari. Misol: `/sys/class/net/lo` aslida `/sys/devices/virtual/net/lo` ga olib boruvchi symlink. Shuning uchun qurilmani sinf bo'yicha topib, so'ng symlink orqali atributini o'qish tavsiya etiladi, yo'lni qattiq yozish emas.

### Qaysi interfeysga tayanish mumkin

Barqarorlik darajasi bir xil emas. Kernel `Documentation/ABI/README` to'rt daraja belgilaydi: `stable/` (kamida 2 yil moslik kafolati, system call'lar kabi), `testing/` (barqaror deb hisoblanadi, lekin yangi imkoniyat qo'shilishi mumkin), `obsolete/` (olib tashlanadi), `removed/`. `sysfs-rules` esa sysfs haqida ogohlantiradi: u ichki kernel tuzilmalariga bog'liq va ba'zi jihatlari kernel versiyasi bilan o'zgarishi mumkin. Amaliy xulosa: hujjatlangan atribut nomlari (`mtu`, `operstate`) yo'llardan ishonchliroq; system call'lar (4-dars) esa eng barqaror.

## Chuqurroq: o'qish, atomiklik va birliklar

**Fayl o'qish = kernel kodi ishlashi.** `cat /proc/meminfo` oddiy `openat` + `read` + `close`: boshqa dastur o'qishi ham aynan shunday. Shu sabab `ps`, `top`, `free` va `uptime` kabi asboblar maxsus system call'larsiz ishlaydi: ular `/proc` ni o'qiydi (quyida `strace` bilan tasdiqlanadi). Muhim oqibat: o'qish bir lahzali "surat" emas. Bir faylni bir o'qishda kernel izchil matn beradi, lekin ikki xil faylni (masalan `status` va `stat`) ketma-ket o'qisangiz, ular turli vaqtdagi qiymat bo'ladi. Katta fayllar (`/proc/<pid>/smaps` kabi) esa uzoq hisoblanadi va ko'p jarayon uchun chaqirsangiz CPU yeydi.

**Birliklar.** `proc_meminfo(5)` bo'yicha `/proc/meminfo` qiymatlari kilobaytda (`kB`). `/proc/<pid>/stat` da vaqt (`utime`, `stime`) soat tiklarida: soniyaga o'tkazish uchun `sysconf(_SC_CLK_TCK)` ga bo'linadi. `rss` esa sahifalarda: baytga o'tkazish uchun sahifa o'lchamiga (`getconf PAGESIZE`) ko'paytiriladi. `/proc/<pid>/status` esa odam o'qishi uchun mo'ljallangan: `VmRSS: 1744 kB` shaklida. Bir qiymatning turli faylda turli birlikda bo'lishi tez-tez xato manbai.

**`comm` va nom.** `stat` ning ikkinchi maydoni `comm` qavs ichida, 16 baytgacha (oxiridagi nol bilan) qisqartiriladi. Jarayon nomini o'zgartira oladi: brauzer jarayonlari `Web Content`, systemd foydalanuvchi sessiyasi `(sd-pam)` nomini oladi. Shu sabab `comm` ichida bo'sh joy va qavs bo'lishi mumkin va tahlilchi oxirgi `)` bo'yicha ishlashi kerak.

## Misol: bitta jarayon, uchta interfeys

### Laboratoriya: /proc fayllarini tahlil qilish

Kutubxonadagi `os.proc` modulida namunaviy jarayon (`sleep 300`) uchun `/proc/<pid>/status`, `stat`, `maps`, `/proc/meminfo` va `/proc/loadavg` matnlari bor, hamda ularni tahlil qiluvchi funksiyalar. Quyidagi dastur bitta jarayonni ikki fayldan o'qib solishtiradi va tizim xotirasini hisoblaydi:

```os run
const st = os.proc.status(os.proc.samples.status);
const stat = os.proc.stat(os.proc.samples.stat);
const mem = os.proc.meminfo(os.proc.samples.meminfo);
const la = os.proc.loadavg("0.52 0.31 0.20 2/310 4361\n");
const PAGE_KB = 4;
os.table([
  { fayl: "/proc/4360/status", nom: st.Name, holat: st.State, rss: st.VmRSS + " kB" },
  { fayl: "/proc/4360/stat", nom: stat.comm, holat: stat.state, rss: Number(stat.rss) * PAGE_KB + " kB (" + stat.rss + " sahifa)" },
]);
const usedKb = mem.MemTotal - mem.MemAvailable;
console.log("MemTotal", mem.MemTotal, "kB; MemAvailable", mem.MemAvailable, "kB");
console.log("ishlatilgan:", usedKb, "kB =", ((usedKb / mem.MemTotal) * 100).toFixed(1) + "%");
console.log("loadavg:", la.load1, la.load5, la.load15, "| ishlayotgan/jami:", la.running + "/" + la.total);
```

```text
 fayl              | nom   | holat        | rss
-------------------+-------+--------------+----------------------
 /proc/4360/status | sleep | S (sleeping) | 1744 kB
 /proc/4360/stat   | sleep | S            | 1508 kB (377 sahifa)
MemTotal 16473192 kB; MemAvailable 14824824 kB
ishlatilgan: 1648368 kB = 10.0%
loadavg: 0.52 0.31 0.2 | ishlayotgan/jami: 2/310
```

Bir jarayon, ikki fayl, ikki birlik: `status` `VmRSS` ni kilobaytda beradi, `stat` esa sahifalarda (`377 * 4 kB`). Ikki qiymat farq qiladi (1744 kB va 1508 kB): `proc_pid_stat(5)` `stat` dagi `rss` ni noaniq deb ataydi, bundan tashqari ikki fayl alohida o'qiladi va bir lahzali surat emas. Aniq qiymat uchun `status` ning `VmRSS` qatori yoki `statm`. `MemAvailable` `MemFree` dan ancha katta: "bo'sh" faqat butunlay ishlatilmagan sahifalar, "mavjud" esa bo'shatiladigan keshni ham hisoblaydi. Tizim xotirasini baholashda `MemAvailable` ni ishlating, `MemFree` ni emas (5-modul). `loadavg` dagi `2/310` ishlayotgan va jami scheduling obyektlari soni.

### Laboratoriya: /sys symlink'lari va qurilma topish

`/sys` ning kichik modelini quramiz: oddiy fayl (atribut matni) va symlink (`-> yo'l`). Qiymatlar bu mashinaning haqiqiy `eth0` va `lo` interfeyslaridan olingan, symlink'lar ham haqiqiy ko'rinishida (nisbiy yo'l). Dastur sinf bo'yicha qurilmalarni topadi, symlink'ni hal qilib devpath'ni oladi, `subsystem` ni oxirgi element sifatida, atributlarni esa bir qiymatli matn sifatida o'qiydi:

```os run
const tree: Record<string, string> = {
  "/sys/class/net/eth0": "-> ../../devices/pci0000:00/0000:00:0a.0/virtio9/net/eth0",
  "/sys/class/net/lo": "-> ../../devices/virtual/net/lo",
  "/sys/devices/pci0000:00/0000:00:0a.0/virtio9/net/eth0/mtu": "1400\n",
  "/sys/devices/pci0000:00/0000:00:0a.0/virtio9/net/eth0/operstate": "up\n",
  "/sys/devices/pci0000:00/0000:00:0a.0/virtio9/net/eth0/subsystem": "-> ../../../../../../class/net",
  "/sys/devices/virtual/net/lo/mtu": "65536\n",
  "/sys/devices/virtual/net/lo/operstate": "unknown\n",
  "/sys/devices/virtual/net/lo/subsystem": "-> ../../../../class/net",
};
function normalize(p: string): string {
  const out: string[] = [];
  for (const s of p.split("/")) {
    if (s === "" || s === ".") continue;
    if (s === "..") out.pop();
    else out.push(s);
  }
  return "/" + out.join("/");
}
function resolve(path: string, depth = 0): string {
  if (depth > 8) throw new Error("symlink tsikli");
  const parts = path.split("/").filter(Boolean);
  for (let i = 1; i <= parts.length; i++) {
    const prefix = "/" + parts.slice(0, i).join("/");
    const v = tree[prefix];
    if (v?.startsWith("-> ")) {
      const target = v.slice(3);
      const abs = target.startsWith("/") ? target : "/" + parts.slice(0, i - 1).join("/") + "/" + target;
      const rest = parts.slice(i).join("/");
      return resolve(normalize(abs) + (rest ? "/" + rest : ""), depth + 1);
    }
  }
  return path;
}
const read = (p: string) => tree[resolve(p)]?.trim();
const devices = Object.keys(tree).filter((p) => /^\/sys\/class\/net\/[^/]+$/.test(p));
os.table(devices.map((p) => ({
  nom: p.split("/").pop(),
  devpath: resolve(p),
  subsystem: resolve(p + "/subsystem").split("/").pop(),
  mtu: Number(read(p + "/mtu")),
  operstate: read(p + "/operstate"),
})));
```

```text
 nom  | devpath                                               | subsystem | mtu   | operstate
------+-------------------------------------------------------+-----------+-------+-----------
 eth0 | /sys/devices/pci0000:00/0000:00:0a.0/virtio9/net/eth0 | net       | 1400  | up
 lo   | /sys/devices/virtual/net/lo                           | net       | 65536 | unknown
```

`/sys/class/net/eth0` ning o'zida atribut yo'q: u symlink va `resolve` uni `/sys/devices/pci0000:00/0000:00:0a.0/virtio9/net/eth0` ga aylantirdi. `mtu` va `operstate` aynan shu haqiqiy katalogdan o'qildi, ikkalasi bitta qiymatli matn. `subsystem` esa o'zi symlink bo'lib `/sys/class/net` ga ko'rsatadi: qoidaga ko'ra (`sysfs-rules`) uning oxirgi elementi (`net`) qurilmaning subsystem'i. Devpath (PCI manzil `0000:00:0a.0`, `virtio9`) bu mashinaga xos: boshqa uskunada boshqacha, shuning uchun skript `/sys/class/net/eth0/mtu` dan foydalanishi kerak, `/sys/devices/...` yo'lini yozmasligi.

### Real: man sahifa tuzilishi va manbasi

Bu muhitda `man` o'zi o'chirilgan (minimal Ubuntu image), shuning uchun sahifa manbalarini `/opt/refs` dagi nusxadan o'qiymiz. Avval bo'limlar ta'rifi (`man-pages(7)` dan), keyin bir xil nomli ikki sahifaning sarlavhasi va ularning NAME qatori:

```bash
man ls 2>&1 | head -2
zcat /opt/refs/x/usr/share/man/man7/man-pages.7.gz | grep -E '^\.B [1-8] '
cd /opt/refs/x/usr/share/man
for f in man1/kill.1.gz man2/kill.2.gz man7/signal.7.gz; do echo "$f: $(zcat $f | grep -m1 '^\.TH')"; done
```

```text
This system has been minimized by removing packages and content that are
not required on a system that users do not log into.
.B 1 User commands (Programs)
.B 2 System calls
.B 3 Library calls
.B 4 Special files (devices)
.B 5 File formats and configuration files
.B 6 Games
.B 7 Overview, conventions, and miscellaneous
.B 8 System management commands
man1/kill.1.gz: .TH KILL 1 "2023-01-16" "procps-ng" "User Commands"
man2/kill.2.gz: .TH kill 2 2023-10-31 "Linux man-pages 6.7"
man7/signal.7.gz: .TH signal 7 2023-10-31 "Linux man-pages 6.7"
```

Birinchi ikki qator real holat: minimallashtirilgan konteyner image'larida `man` o'rnatilmagan va sahifalar o'chirilgan. Kerak bo'lganda sahifalarni man7.org saytida o'qish yoki image'ni `unminimize` bilan qayta tiklash mumkin. `kill` nomli ikki sahifa bor: 1-bo'lim (procps-ng loyihasi) va 2-bo'lim (Linux man-pages 6.7); `.TH` qatorining 4-maydoni manbani aytadi. `signal(7)` esa 7-bo'lim sharhi. Endi sahifaning ichki tuzilishi (open(2) ning `.SH` sarlavhalari):

```bash
zcat /opt/refs/x/usr/share/man/man2/open.2.gz | grep -E '^\.SH' | tr '\n' ' '
```

```text
.SH NAME .SH LIBRARY .SH SYNOPSIS .SH DESCRIPTION .SH RETURN VALUE .SH ERRORS .SH VERSIONS .SH STANDARDS .SH HISTORY .SH NOTES .SH BUGS .SH SEE ALSO 
```

Standart tartib: NAME, SYNOPSIS, DESCRIPTION, RETURN VALUE, ERRORS, VERSIONS, STANDARDS, HISTORY, NOTES, BUGS, SEE ALSO. `LIBRARY` bo'limi (6.7 nashrida bor) funksiya qaysi kutubxonada ekanini aytadi.

### Real: /proc va /sys

Endi `/proc` va `/sys` ning faylligini tekshiramiz:

```bash
ls -l /proc/meminfo
wc -c < /proc/meminfo
stat -f -c '%n %T' /proc /sys
head -3 /proc/meminfo
cut -d' ' -f1-4 /proc/self/stat
```

```text
-r--r--r-- 1 root root 0 Dec 15 09:41 /proc/meminfo
1503
/proc proc
/sys sysfs
MemTotal:       16473192 kB
MemFree:        12017544 kB
MemAvailable:   14605976 kB
11251 (cat) R 11246
```

`ls` hajmni 0 deb ko'rsatdi, `wc` esa 1503 baytni sanadi: fayl diskda emas, `read` paytida to'ldiriladi. `stat -f` fayl tizimi turlarini `proc` va `sysfs` deb ko'rsatdi. `/proc/self/stat` ning boshi `11251 (cat) R 11246`: o'qiyotgan jarayonning o'zi (`cat`), uning holati `R` (running) va ota PID (shell). `ps` va `free` ham shu fayllarni o'qiydi, `strace` buni ko'rsatadi:

```bash
strace -f -e trace=openat -o /tmp/l07/ps.tr ps -p 1 > /dev/null
grep '"/proc/1/stat' /tmp/l07/ps.tr
strace -e trace=openat -o /tmp/l07/fr.tr free -k > /dev/null
grep /proc /tmp/l07/fr.tr
```

```text
20896 openat(AT_FDCWD, "/proc/1/stat", O_RDONLY) = 4
20896 openat(AT_FDCWD, "/proc/1/status", O_RDONLY) = 4
openat(AT_FDCWD, "/proc/meminfo", O_RDONLY) = 3
```

`ps -p 1` `/proc/1/stat` va `/proc/1/status` ni, `free` esa `/proc/meminfo` ni oddiy `openat` bilan ochdi: maxsus system call yo'q.

Endi `/sys` ni ko'ramiz: sinf katalogi, symlink va yozish mumkin va mumkin bo'lmagan atribut.

```bash
readlink /sys/class/net/eth0 /sys/class/net/lo
readlink -f /sys/class/net/lo
stat -c '%A %n' /sys/class/net/lo/ifindex /sys/class/net/lo/mtu
bash -c 'echo 7 > /sys/class/net/lo/ifindex'; echo "rc=$?"
cat /sys/class/net/lo/mtu
```

```text
../../devices/pci0000:00/0000:00:0a.0/virtio9/net/eth0
../../devices/virtual/net/lo
/sys/devices/virtual/net/lo
-r--r--r-- /sys/class/net/lo/ifindex
-rw-r--r-- /sys/class/net/lo/mtu
bash: line 1: /sys/class/net/lo/ifindex: Permission denied
rc=1
65536
```

`/sys/class/net/eth0` va `lo` nisbiy symlink'lar, `readlink -f` ularni haqiqiy devpath'ga aylantiradi: laboratoriyadagi model aynan shunday. `lo` virtual qurilma, shuning uchun devpath `/sys/devices/virtual/...` ostida. `ifindex` faqat o'qish uchun (`-r--r--r--`): root ham yoza olmadi va `Permission denied` oldi. `mtu` yozish mumkin (`-rw-r--r--`); uni o'zgartirmadik, chunki bu tarmoq holatini o'zgartirardi. Fayl tizimi ma'lumotlari ham real: `lo` ning MTU'si 65536.

### Mashq: /proc/<pid>/stat tahlilchisi

`parseStat` va `cpuSeconds` ni yozing. Starter qatorni oddiy bo'sh joy bo'yicha bo'ladi: `Web Content` kabi nomlarda siljiydi. Maydon raqamlari `proc_pid_stat(5)` bo'yicha. `hz` ni qattiq yozmasdan parametr qilib oling (`getconf CLK_TCK`).

```os run
type Stat = { pid: number; comm: string; state: string; ppid: number; utime: number; stime: number; threads: number; rssPages: number };

function parseStat(line: string): Stat {
  const f = line.trim().split(" ");
  // TODO: comm qavs ichida va ichida bo'sh joy yoki qavs bo'lishi mumkin: oxirgi ")" dan keyin bo'ling.
  return { pid: Number(f[0]), comm: f[1].replace(/^\(|\)$/g, ""), state: f[2], ppid: Number(f[3]), utime: Number(f[13]), stime: Number(f[14]), threads: Number(f[19]), rssPages: Number(f[23]) };
}

function cpuSeconds(s: Stat, hz = 100): number {
  return s.utime / hz; // TODO: stime ham kerak
}

const line = os.proc.samples.stat;
const s = parseStat(line);
console.log(s, cpuSeconds(s));
```

```os test
// 52 maydonli stat qatori: faqat kerakli maydonlarga qiymat beriladi (proc_pid_stat(5) raqamlari).
const mk = (pid: number, comm: string, state: string, ppid: number, utime: number, stime: number, threads: number, rss: number) => {
  const f: (string | number)[] = Array(52).fill(0);
  f[0] = pid; f[2] = state; f[3] = ppid; f[13] = utime; f[14] = stime; f[19] = threads; f[23] = rss;
  return f[0] + " (" + comm + ") " + f.slice(2).join(" ");
};
const a = parseStat(mk(4360, "sleep", "S", 4359, 12, 3, 1, 377));
check("oddiy nom: pid, comm, state, ppid", () => a.pid === 4360 && a.comm === "sleep" && a.state === "S" && a.ppid === 4359);
check("utime, stime, threads va rss to'g'ri maydonlardan olinadi", () => a.utime === 12 && a.stime === 3 && a.threads === 1 && a.rssPages === 377);
const b = parseStat(mk(2201, "Web Content", "R", 1990, 480, 20, 28, 91234));
check("comm ichida bo'sh joy: 'Web Content' butun, keyingi maydonlar siljimaydi", () => b.comm === "Web Content" && b.state === "R" && b.ppid === 1990 && b.utime === 480 && b.rssPages === 91234);
const c = parseStat(mk(77, "a) S 9 (b", "Z", 5, 7, 1, 2, 3));
const d = parseStat(mk(88, "(sd-pam)", "S", 1, 2, 2, 1, 10));
check("comm ichida qavs: '(sd-pam)' va 'a) S 9 (b' to'liq saqlanadi, state/ppid to'g'ri", () => c.comm === "a) S 9 (b" && c.state === "Z" && c.ppid === 5 && c.utime === 7 && d.comm === "(sd-pam)" && d.state === "S" && d.stime === 2);
check("cpuSeconds: (utime + stime) / hz, hz parametr", () => cpuSeconds(b, 100) === 5 && cpuSeconds(a, 250) === 0.06 && cpuSeconds(parseStat(mk(1, "x", "S", 0, 250, 50, 1, 0)), 250) === 1.2);
const real = os.proc.samples.stat;
const r = parseStat(real);
const ref = os.proc.stat(real);
check("haqiqiy namuna qatori kutubxona natijasi bilan mos", () => r.pid === ref.pid && r.comm === ref.comm && r.state === ref.state && r.ppid === ref.ppid && r.utime === ref.utime && r.stime === ref.stime && r.threads === ref.num_threads && r.rssPages === ref.rss);
```

Tuzatish uchun qatorni birinchi `(` va oxirgi `)` bo'yicha uch qismga ajrating: pid, comm va qolgan maydonlar. Qolganini bo'sh joy bo'yicha bo'lib, 3-maydondan boshlab raqamlang (`rest[n - 3]`).

## Qachon qo'llamaslik kerak

- **`/sys/devices/...` yo'llariga qattiq bog'lanish.** Devpath uskunaga va kernel'ga bog'liq. Sinf (`/sys/class/<nom>/<qurilma>/atribut`) yoki `ip`, `lsblk`, `udevadm` kabi vositalardan foydalaning.
- **`/proc` ni ma'lumotlar bazasi sifatida ishlatish.** Har o'qish kernel kodini ishga tushiradi. Sekundiga yuzlab marta `smaps` yoki barcha jarayonlarni aylanib chiqish CPU va qulflarga yuk. Qiymatni keshlang yoki eBPF va `perf` kabi maxsus vositani ishlating (13-modul).
- **Matnni tahlil qilishni sodda deb o'ylash.** Format kernel versiyasi bilan kengayadi: yangi maydonlar oxiriga qo'shiladi, `/proc/meminfo` da yangi qatorlar paydo bo'ladi. Qatorning tartibiga emas, maydon nomiga (`MemAvailable:`) tayaning, noma'lum maydonlarni e'tiborsiz qoldiring.
- **Man sahifani har doim joriy versiyaga to'g'ri deb olish.** Sahifada `Linux man-pages 6.7` yozilgan; sizning kernel'ingiz yangiroq yoki eskiroq bo'lishi mumkin. VERSIONS va HISTORY bo'limlari va `uname -r` ni solishtiring. Konteynerda esa host kernel'i emas, image'dagi sahifa o'qiladi.
- **sysfs'ga yozishni sozlama saqlash deb bilish.** `/sys` va `/proc/sys` ga yozish kernel holatini o'zgartiradi, lekin qayta yoqilgach yo'qoladi. Doimiy sozlama uchun `/etc/sysctl.d/` yoki udev qoidasi, kernel buyruq qatori (5-dars) kerak.

## Production'da

- **Tezkor ma'lumot:** `cat /proc/<pid>/status | grep -E 'Name|State|VmRSS|Threads'`, `cat /proc/loadavg`, `grep -E 'MemAvailable|SwapFree' /proc/meminfo`. Bu `ps`, `top`, `free` ning manbasi: ularni qayta yozish o'rniga ma'lumotni to'g'ridan-to'g'ri ko'ring.
- **Sozlamalarni o'qish va o'zgartirish:** `sysctl vm.swappiness` yoki `cat /proc/sys/vm/swappiness` (bu mashinada 60). Vaqtincha o'zgartirish: `sysctl -w vm.swappiness=10`; doimiy: `/etc/sysctl.d/*.conf`. Production'da avval qiymatni va natijani qayd qiling.
- **Qurilmalar:** `ls /sys/class/net`, `cat /sys/class/net/<nom>/mtu`, `/sys/devices/system/cpu/online` (bu mashinada `0-3`), `/sys/kernel/mm/transparent_hugepage/enabled` (`always [madvise] never`: qavs ichidagi joriy qiymat). Tez-tez monitoring agentlari (`node_exporter` kabi) aynan shu fayllarni o'qiydi.
- **Hujjat qidirish:** `man 2 syscall_nomi` (system call), `man 7 mavzu` (sharh: `signal`, `pty`, `credentials`), `man -k kalit` (kalit so'z bo'yicha qidirish, man-db va `mandb` indeksi kerak). Minimal image'larda `man` bo'lmasa man7.org yoki docs.kernel.org.
- **Konteynerda `/proc` va `/sys`:** ular odatda cheklangan yoki ba'zi qismlari yashirilgan (masalan, `/proc/sys` ko'pincha faqat o'qish uchun). `/proc/meminfo` konteynerda host xotirasini ko'rsatishi mumkin, cgroup cheklovini emas (11-modul).
- **Skript xavfsizligi:** `/proc/<pid>/` ichidagi jarayon tugab ketishi mumkin (fayl yo'qoladi): o'qish xatosini (`ENOENT`, `ESRCH`) kutilgan holat sifatida ishlang.

## Xulosa

- man sahifa bo'limlari: 1 buyruqlar, 2 system call'lar, 3 kutubxona, 4 qurilma fayllari, 5 formatlar, 7 sharhlar, 8 tizim boshqaruvi. Bir nom bir necha bo'limda bo'lishi mumkin (`kill(1)`, `kill(2)`): `man 2 kill`. Sahifa tuzilishi (NAME, SYNOPSIS, RETURN VALUE, ERRORS, NOTES, SEE ALSO) doim bir xil, `.TH` qatori manbani aytadi.
- `/proc` va `/sys` kernel yaratadigan virtual fayl tizimlari (`proc` va `sysfs` turlari): `ls` hajmi 0, `read` kernel kodini ishga tushiradi. `/proc` jarayonlar (`/proc/<pid>`) va global holat (`meminfo`, `loadavg`), `/sys` qurilmalar va kernel obyektlari. `ps` va `free` shu fayllarni o'qiydi.
- sysfs atributi ASCII matn, bitta qiymat; yozish `store()` borligiga bog'liq (`ifindex` ga yozib bo'lmadi). Haqiqiy ierarxiya `/sys/devices`, `/sys/class` esa symlink'lar; devpath uskunaga bog'liq, shuning uchun sinf bo'yicha yoki hujjatlangan atribut nomi bilan murojaat qiling.
- `stat` kabi fayllarda birliklar farq qiladi (soat tiklari, sahifalar, kB) va `comm` bo'sh joy va qavs saqlashi mumkin: tahlilchi maydon nomi va oxirgi `)` ga tayansin. ABI darajalari: `stable/`, `testing/`, `obsolete/`, `removed/`; system call'lar eng barqaror, sysfs yo'llari eng kam.
