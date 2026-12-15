---
n: 41
slug: mmap
title: "mmap: file-backed va anonymous xotira"
summary: "mmap system call jarayon address space'ida yangi hudud (VMA) yaratadi. Hudud ikki o'q bo'yicha tasniflanadi: fayl yoki anonymous (backing), private yoki shared. Real strace libc kutubxonasi mmap bilan qanday yuklanishini, real C dasturi MAP_SHARED va MAP_PRIVATE farqini, madvise (DONTNEED, FREE) RSS'ga ta'sirini, Committed_AS hisobi qoidalarini ko'rsatadi. RssAnon, RssFile va RssShmem ajratiladi. Laboratoriyada kutubxona sahifalarini ulashish (Pss), dirty page va commit hisobi modellanadi. mmap qachon read'dan yomonroq."
duration: 55
sources:
  - id: man-mmap
    note: "mmap(2): flags (MAP_SHARED, MAP_PRIVATE, MAP_ANONYMOUS, MAP_FIXED_NOREPLACE, MAP_POPULATE, MAP_NORESERVE), prot, offset va SIGBUS holatlari"
  - id: man-madvise
    note: "madvise(2): MADV_DONTNEED, MADV_FREE, MADV_WILLNEED, MADV_HUGEPAGE, MADV_DONTFORK semantikasi va cheklovlari"
  - id: tlpi
    note: "Memory mappings bobi: to'rt mapping turi, shared va private semantikasi, fork'dan keyingi xulq"
quiz:
  - q: "Ikki Node.js worker bir xil `libnode.so` ni yuklagan. `ps` da har birining RSS'i 40 MB, `free` da esa jami o'sish 40 MB atrofida. Nega?"
    options:
      - "RSS noto'g'ri hisoblanadi, haqiqiy qiymat har doim bitta jarayonniki"
      - "Kutubxona kodi file-backed private mapping: ikkala jarayon bir xil page cache sahifalarini xaritalaydi, frame'lar bitta; RSS har jarayonda to'liq sanaladi, PSS esa bo'lib hisoblaydi"
      - "Ikkinchi jarayon kutubxonani yuklamaydi"
      - "Kernel ikkinchi nusxani siqadi"
    answer: 1
    explain: "File-backed sahifalar page cache'da bitta nusxada turadi va har jarayonga o'z PTE'si orqali ulanadi. RSS har jarayon uchun uni to'liq sanaydi, shuning uchun RSS yig'indisi haqiqiy sarfdan katta. PSS (proportional set size) ulashilgan sahifani jarayonlar soniga bo'ladi. Siqish yo'q, ikkala jarayon ham kutubxonani xaritalaydi."
  - q: "Dastur faylni `MAP_PRIVATE|PROT_WRITE` bilan mmap qilib, mapping orqali bir necha baytni o'zgartirdi, `munmap` qildi. Disk'dagi fayl o'zgaradimi?"
    options:
      - "Ha: o'zgarish page cache orqali diskka yoziladi"
      - "Faqat `msync(MS_SYNC)` chaqirilsa"
      - "Yo'q: private mapping'ga yozish copy-on-write nusxa yaratadi, fayl va uni ko'radigan boshqa jarayonlar o'zgarishni ko'rmaydi"
      - "Fayl o'zgaradi, lekin faqat fayl nomi bilan emas, inode bo'yicha"
    answer: 2
    explain: "MAP_PRIVATE yozishda sahifaning shaxsiy anonymous nusxasini hosil qiladi (real chiqishda `read()` yangi qiymatni ko'rmadi). Faylni o'zgartirish uchun MAP_SHARED kerak. msync faqat shared mapping'ning dirty sahifalarini diskka yozishni tezlatadi, private uchun ma'nosi yo'q."
  - q: "Real o'lchovda 64 MiB anonymous hududga yozilgach `madvise(MADV_FREE)` dan keyin `RssAnon` o'zgarmadi, `MADV_DONTNEED` dan keyin esa 124 kB ga tushdi. Bu farq nimani bildiradi?"
    options:
      - "MADV_FREE sahifalarni 'bo'shatish mumkin' deb belgilaydi, lekin kernel ularni faqat xotira bosimi ostida oladi; MADV_DONTNEED esa darhol tashlaydi va RSS tushadi"
      - "MADV_FREE ishlamadi: u xatolik qaytargan"
      - "MADV_DONTNEED sahifalarni swap'ga yozadi"
      - "Ikkala holatda ham sahifalar RAM'da qoladi, faqat hisob farq qiladi"
    answer: 0
    explain: "MADV_FREE lazy: sahifa kerak bo'lguncha qoladi (yozilsa, 'bo'shatiladigan' belgisi olib tashlanadi). MADV_DONTNEED darhol sahifalarni qaytaradi va keyingi murojaat nolga to'ldirilgan sahifa beradi (real chiqishda `a[100]` 0 bo'ldi). Swap'ga yozish bu ikkalasida ham yo'q."
  - q: "Konteynerda `docker stats` xotirasi 300 MB o'sdi, lekin jarayonning `RssAnon` kichik. `RssShmem` 280 MB. Eng ehtimolli manba?"
    options:
      - "Heap oqishi (malloc)"
      - "Stack overflow"
      - "Page cache faqat o'qilgan fayllar"
      - "Shared anonymous mapping yoki `/dev/shm` / tmpfs: u RAM'da turadi, RssShmem hisoblanadi va cgroup xotirasiga kiradi"
    answer: 3
    explain: "MAP_SHARED|MAP_ANONYMOUS (real o'lchovda `RssShmem=65540` kB chiqdi) va tmpfs fayllari shmem hisoblanadi: ular `RssAnon` ga kirmaydi, lekin cgroup'ning `memory.current` ga kiradi. Docker'da /dev/shm default 64 MiB bilan cheklangan. Heap `RssAnon` ni oshirardi."
  - q: "`mmap` bilan 64 MiB `MAP_SHARED|MAP_ANONYMOUS` olindi va `/proc/meminfo` dagi `Committed_AS` 65536 kB ga oshdi. Fayl-backed shared mapping uchun esa 0 qo'shildi. Nega farq?"
    options:
      - "Fayl mapping'lari hisobga olinmaydi, chunki ular sekin"
      - "Anonymous shared xotira swap'siz saqlanadigan joyi yo'q, shuning uchun uning uchun RAM yoki swap ajratilishi kafolatlanishi kerak (commit); fayl-backed shared mapping uchun zaxira fayl o'zi"
      - "Shared anonymous Committed_AS'ni ikki marta sanaydi"
      - "Bu faqat 64-bitli tizimlarda"
    answer: 1
    explain: "Kernel hujjatidagi qoida: fayl-backed shared yoki read-only mapping 0 narxli (fayl o'zi zaxira), private yozish mumkin bo'lgan mapping (anonymous yoki fayl) va anonymous shared o'lchamicha hisoblanadi. Bu `vm.overcommit_memory=2` da oshib ketganda mmap'ni `ENOMEM` bilan rad etishning asosi (48-dars)."
  - q: "Backend dasturchi 2 GB faylni bir marta ketma-ket o'qib, hash hisoblamoqchi. mmap + sahifalab o'qish yoki `read()` buferi (1 MiB)? Qaysi tavsiya to'g'ri?"
    options:
      - "mmap har doim tezroq, chunki nusxa ko'chirmaydi"
      - "mmap faqat yozish uchun"
      - "Bir martalik ketma-ket o'qishda read() bilan katta bufer odatda yetarli va oddiy: mmap har 4 KiB (yoki fault-around) uchun page fault, jadval yozuvlari va TLB bosimini qo'shadi, SIGBUS xavfi ham bor"
      - "read() 2 GB ni page cache'ga o'qimaydi"
    answer: 2
    explain: "mmap nusxa ko'chirishni tejaydi, lekin fault va jadval narxini to'laydi. Bir martalik oqim uchun readahead bilan read() odatda raqobatbardosh. mmap tasodifiy kirish, katta fayl ustida ko'p marta ishlash yoki jarayonlararo ulashish uchun foydali. read() ham sahifalarni page cache'ga o'qiydi."
task:
  title: "Commit hisobi"
  prompt: |
    `commitCharge(maps)` funksiyasini yozing. U mapping'lar ro'yxati bo'yicha `Committed_AS` ga qo'shiladigan jami sahifalar sonini qaytaradi. Har mapping: `{ pages, backing: "file" | "anon", shared, write }`.

    Qoidalar (kernel hujjati, "Overcommit Accounting"):
    - fayl, shared yoki faqat o'qish - 0;
    - fayl, private va yoziladigan - `pages`;
    - anonymous, shared - `pages`;
    - anonymous, private va faqat o'qish - 0;
    - anonymous, private va yoziladigan - `pages`.

    `commitFits(maps, ram, swap, ratio = 50)` - `vm.overcommit_memory = 2` rejimida CommitLimit (`swap + floor(ram * ratio / 100)`) dan oshmasligini tekshiradi (`ram` va `swap` sahifalarda).
  lang: ts
  starter: |
    type Map1 = { pages: number; backing: "file" | "anon"; shared: boolean; write: boolean };

    function commitCharge(maps: Map1[]): number {
      // TODO: har mapping uchun qoida bo'yicha narx
      return 0;
    }

    function commitFits(maps: Map1[], ram: number, swap: number, ratio = 50): boolean {
      // TODO: CommitLimit = swap + floor(ram * ratio / 100)
      return true;
    }

    const maps: Map1[] = [
      { pages: 100, backing: "anon", shared: false, write: true },
      { pages: 50, backing: "file", shared: true, write: true },
      { pages: 30, backing: "file", shared: false, write: true },
      { pages: 20, backing: "anon", shared: true, write: true },
    ];
    console.log(commitCharge(maps), commitFits(maps, 400, 0));
  solution: |
    type Map1 = { pages: number; backing: "file" | "anon"; shared: boolean; write: boolean };

    function commitCharge(maps: Map1[]): number {
      let total = 0;
      for (const m of maps) {
        if (m.backing === "file") total += !m.shared && m.write ? m.pages : 0;
        else total += m.shared || m.write ? m.pages : 0;
      }
      return total;
    }

    function commitFits(maps: Map1[], ram: number, swap: number, ratio = 50): boolean {
      return commitCharge(maps) <= swap + Math.floor((ram * ratio) / 100);
    }

    const maps: Map1[] = [
      { pages: 100, backing: "anon", shared: false, write: true },
      { pages: 50, backing: "file", shared: true, write: true },
      { pages: 30, backing: "file", shared: false, write: true },
      { pages: 20, backing: "anon", shared: true, write: true },
    ];
    console.log(commitCharge(maps), commitFits(maps, 400, 0));
  solutionNotes: |
    - Fayl uchun qoida: faqat private va yoziladigan mapping narx oladi, chunki yozish nusxa (swap yoki RAM) talab qiladi. Shared yoki faqat o'qiladigan fayl mapping'ida zaxira fayl o'zi.
    - Anonymous: private va yoziladigan, shuningdek shared (zaxirasi yo'q) narx oladi; faqat o'qiladigan private anonymous (nollar) 0.
    - `commitFits` mode 2 chegarasi: `CommitLimit = swap + floor(ram * ratio / 100)`; teng bo'lsa sig'adi.
    - Bu hisob jismoniy ishlatishga emas, va'da qilingan hajmga qaraydi: tegilmagan sahifalar ham `Committed_AS` da.
  checklist:
    - "Fayl: faqat private va yoziladigan mapping hisoblanadi"
    - "Anonymous shared har doim `pages`"
    - "Anonymous private: yoziladigan bo'lsa `pages`, faqat o'qish - 0"
    - "`commitFits`: `jami <= swap + floor(ram * ratio / 100)`"
---

## Muammo

Production serverda ikki Node.js worker bir xil native kutubxonani yuklagan. `ps aux` da har birining RSS'i 40 MB, ikkalasini qo'shsangiz 80 MB, lekin `free` jami xotira atigi 40 MB atrofida o'sganini ko'rsatadi. Aksincha, konteynerda `docker stats` 300 MB oshganini aytadi, jarayonning heap'i esa kichik. Boshqa holat: SQLite yoki LMDB kabi mmap bilan ishlaydigan ombor faylni tashqaridan qisqartirgandan keyin `Bus error` bilan o'ladi. Uchinchi holat: dasturchi faylga `MAP_PRIVATE` bilan yozdi, `munmap` qildi, fayl esa o'zgarmadi.

Hammasining ildizi bitta system call: `mmap`. Bu dars uning to'rt turini, ular qanday xotira hisobiga tushishini va qachon foydali ekanini ko'rsatadi. 36-darsda `maps` dagi hududlarni ko'rdik, 37 va 40-darslarda sahifa tegilganda nima bo'lishini bildik. Endi hududning o'zini yaratamiz.

## Asosiy g'oya

### mmap nima qiladi

```c
void *mmap(void *addr, size_t length, int prot, int flags, int fd, off_t offset);
```

`mmap` jarayon address space'ida `length` uzunlikdagi yangi hudud (VMA) yaratadi. U xotira ajratmaydi: birinchi tegishda page fault bo'ladi va kernel sahifani keltiradi (40-dars). `prot` ruxsatlarni beradi (`PROT_READ`, `PROT_WRITE`, `PROT_EXEC` yoki `PROT_NONE`: tegsa SIGSEGV, guard sahifa uchun). `mprotect` ruxsatni keyinroq o'zgartiradi. Hududning o'zi `flags` bilan ikki o'q bo'yicha tavsiflanadi:

- **Backing (nima ta'minlaydi)**: fayl (`fd` va `offset` beriladi) yoki anonymous (`MAP_ANONYMOUS`, sahifalar nol bilan boshlanadi, zaxirasi yo'q).
- **Sharing (kim ko'radi)**: `MAP_SHARED` - o'zgarishlar boshqa mapping'lar va (fayl uchun) fayl o'ziga ko'rinadi; `MAP_PRIVATE` - o'zgarishlar yozishda nusxa (copy-on-write) bo'ladi va faqat shu jarayonga ko'rinadi.

To'rt kombinatsiya, to'rt xil vazifa:

| | private | shared |
| --- | --- | --- |
| **fayl** | dastur va kutubxonalar (kod, data), fayl ichidan o'qish | faylga mmap orqali yozish (LMDB, SQLite mmap), jarayonlararo fayl ulashish |
| **anonymous** | `malloc` ning katta bloklari, thread stack'lari, heap | fork'dan keyin ota-bola orasida shared memory, POSIX shm va tmpfs shu mexanizm ustida |

### Real: kutubxona qanday yuklanadi

Dastur ishga tushganda dinamik loader har kutubxonani ochib, uning segmentlarini `mmap` bilan xaritalaydi. `/bin/true` ning `strace` natijasi (qisqartirilgan):

```bash
strace -e trace=openat,mmap,mprotect,munmap,brk /bin/true
```

```text
openat(AT_FDCWD, "/lib/x86_64-linux-gnu/libc.so.6", O_RDONLY|O_CLOEXEC) = 3
mmap(NULL, 2174352, PROT_READ, MAP_PRIVATE|MAP_DENYWRITE, 3, 0) = 0x7f7319200000
mmap(0x7f7319228000, 1609728, PROT_READ|PROT_EXEC, MAP_PRIVATE|MAP_FIXED|MAP_DENYWRITE, 3, 0x28000) = 0x7f7319228000
mmap(0x7f73193b1000, 323584, PROT_READ, MAP_PRIVATE|MAP_FIXED|MAP_DENYWRITE, 3, 0x1b1000) = 0x7f73193b1000
mmap(0x7f7319400000, 24576, PROT_READ|PROT_WRITE, MAP_PRIVATE|MAP_FIXED|MAP_DENYWRITE, 3, 0x1ff000) = 0x7f7319400000
mmap(0x7f7319406000, 52624, PROT_READ|PROT_WRITE, MAP_PRIVATE|MAP_FIXED|MAP_ANONYMOUS, -1, 0) = 0x7f7319406000
```

Bu 36-darsdagi `libc.so.6` ning to'rt-besh `maps` qatori. Birinchi chaqiruv butun faylga joy zahiralaydi, keyingilari `MAP_FIXED` bilan uni bo'laklaydi: kod (`PROT_READ|PROT_EXEC`, fayl offset `0x28000`), faqat o'qish (rodata), yoziladigan data (`PROT_READ|PROT_WRITE`, private: yozilsa nusxa olinadi) va oxirgi anonymous qism (bss). Hammasi file-backed private: bir kutubxonani yuzlab jarayon xaritalasa ham, kod sahifalari page cache'da bitta nusxada turadi va har jarayonga o'z PTE'si orqali ulanadi.

### Real: shared va private

Quyidagi C dasturi 4 KiB faylni mmap qiladi, mapping orqali `salom-mmap` yozadi va faylni `read` bilan tekshiradi. Keyin ikki anonymous mapping'ni fork bilan sinaydi (bola `2` yozadi, ota `*x` ni o'qiydi):

```text
MAP_SHARED   mapping: salom-mmap | faylni read() bilan: salom-mmapAAAAAA
MAP_PRIVATE  mapping: salom-mmap | faylni read() bilan: AAAAAAAAAAAAAAAA
anon SHARED   fork'dan keyin ota *x = 2
anon PRIVATE  fork'dan keyin ota *x = 1
```

Natija: `MAP_SHARED` da yozuv fayldan ko'rinadi (`read()` yangi baytlarni qaytardi, ya'ni mapping va `read` bir xil page cache sahifasidan foydalanadi). `MAP_PRIVATE` da mapping o'zgargan, fayl esa avvalgicha qoldi. Fork'dan keyin shared anonymous hududda bola yozuvi otaga ko'rindi (`*x = 2`), private'da esa yo'q (`*x = 1`). Shuning uchun PostgreSQL kabi ko'p jarayonli tizimlar shared buffer'larni `MAP_SHARED` xotirada saqlaydi.

## Chuqurroq: hisob, madvise va chegara holatlar

### RSS ning uch qismi

`/proc/<pid>/status` da RSS uch qismga bo'lingan: `RssAnon` (anonymous private sahifalar), `RssFile` (file-backed sahifalar, kutubxonalar kodi), `RssShmem` (shared anonymous, tmpfs, SysV shm). Real o'lchov (har bosqichda `VmRSS` va uch qismi, kB):

```text
boshida                            VmRSS=   1896 RssAnon=    124 RssFile= 1768 RssShmem=    4 kB
64 MiB yozildi                     VmRSS=  67556 RssAnon=  65660 RssFile= 1892 RssShmem=    4 kB
MAP_SHARED|ANON 64 MiB yozildi     VmRSS=  67556 RssAnon=    124 RssFile= 1892 RssShmem=65540 kB
```

Oxirgi qator `MADV_DONTNEED` dan keyin olingan (anonymous 64 MiB allaqachon qaytarilgan, `RssAnon` yana kichik), shuning uchun shared anonymous 64 MiB `RssAnon` ga emas, `RssShmem` ga tushgani aniq ko'rinadi. Bu muhim: konteyner xotirasi (cgroup `memory.current`) shmem'ni ham sanaydi, `/dev/shm` va tmpfs'ga yozilgan fayl ham shu hisobga kiradi. Docker'da `/dev/shm` default 64 MiB bilan cheklangan, chunki u tmpfs.

### madvise: kernelga maslahat

`madvise(addr, len, advice)` mavjud hudud haqida kernelga maslahat beradi (xulq o'zgarmaydi, faqat optimallashtirish yoki xotira qaytarish). Eng ko'p ishlatiladiganlari:

- `MADV_DONTNEED`: sahifalarni darhol tashlaydi. Keyingi murojaat anonymous private hududda nol sahifa beradi, file-backed hududda fayldan qayta o'qiydi. RSS darhol tushadi.
- `MADV_FREE`: private anonymous sahifalarni "kerak bo'lsa oling" deb belgilaydi. Xotira bosimi bo'lmasa sahifalar qoladi va RSS tushmaydi; yozilsa belgi bekor bo'ladi. jemalloc kabi allocator'lar xotirani shu usul bilan qaytaradi.
- `MADV_WILLNEED`, `MADV_SEQUENTIAL`, `MADV_RANDOM`: readahead haqida (oldindan o'qish, ketma-ket, tasodifiy); 40-darsdagi tasodifiy o'lchovda `MADV_RANDOM` fault-around'ni o'chirdi.
- `MADV_HUGEPAGE`, `MADV_NOHUGEPAGE`: THP boshqaruvi (39-dars).
- `MADV_DONTFORK`, `MADV_WIPEONFORK`: fork'da hududni bolaga bermaslik yoki nol bilan berish (42-dars).

Real o'lchov, 64 MiB anonymous hudud yozilgandan keyin:

```text
64 MiB yozildi                     VmRSS=  67556 RssAnon=  65660 RssFile= 1892 RssShmem=    4 kB
MADV_FREE'dan keyin                VmRSS=  67556 RssAnon=  65660 RssFile= 1892 RssShmem=    4 kB
MADV_DONTNEED'dan keyin            VmRSS=   2020 RssAnon=    124 RssFile= 1892 RssShmem=    4 kB
DONTNEED'dan keyin o'qilgan qiymat: 0
```

`MADV_FREE` RSS'ni o'zgartirmadi: bu mashinada xotira bosimi yo'q edi. `MADV_DONTNEED` esa RSS'ni 2020 kB ga tushirdi va qayta o'qilgan qiymat nol bo'ldi. Muhim amaliy xulosa: `free()` qilingan xotira RSS'da avtomatik kamaymaydi, allocator uni `MADV_DONTNEED`/`MADV_FREE` yoki `munmap` bilan qaytarishi kerak (43-dars).

### Commit hisobi

`mmap` har mapping uchun `Committed_AS` (vada qilingan xotira) ni oshirishi mumkin. Kernel hujjatidagi qoidalar real o'lchovda tasdiqlandi (har bir mapping 64 MiB):

```text
anon private rw 64 MiB:    Committed_AS +65536 kB
anon shared 64 MiB:        Committed_AS +65536 kB
fayl shared rw 64 MiB:     Committed_AS +0 kB
fayl private r 64 MiB:     Committed_AS +0 kB
fayl private rw 64 MiB:    Committed_AS +65536 kB
```

Qoida: zaxirasi fayl bo'lgan mapping (shared yoki faqat o'qish) hisoblanmaydi. Zaxirasi swap yoki RAM bo'lishi kerak bo'lgan mapping (anonymous, shuningdek private yoziladigan fayl mapping'i) o'lchamicha hisoblanadi. Bu hisob `vm.overcommit_memory = 2` da mmap'ni rad etish uchun ishlatiladi (48-dars). Eslatma: laboratoriya modeli faqat private yoziladigan mapping'larni sanaydi, anonymous shared uchun hisob qo'shmaydi; real Linux'da u ham hisoblanadi.

### Boshqa flag'lar va xavflar

- `MAP_FIXED` mavjud mapping'ni jimgina ustidan yozadi: shu sabab `MAP_FIXED_NOREPLACE` (Linux 4.17) xavfsizroq.
- `MAP_POPULATE` hududni darhol to'ldiradi (fault'siz keyingi kirish), `MAP_NORESERVE` commit hisobini o'tkazib yuboradi (mode 2 da e'tiborga olinmaydi), `MAP_HUGETLB` hugetlbfs sahifa oladi (39-dars), `MAP_STACK` va `MAP_GROWSDOWN` stack uchun.
- File-backed mapping'da fayl qisqartirilsa, o'chirilgan qismga tegish `SIGBUS` (40-dars). Fayl uzaytirilsa yangi qism ko'rinadi, lekin mapping uzunligidan tashqariga chiqmaydi.
- Shared mapping'ning dirty sahifalari diskka kernel tomonidan keyinroq yoziladi; darhol kerak bo'lsa `msync` (45-darsda dirty page va writeback).

## Misol: kutubxona sahifalarini ulashish

Birinchi blok bitta kutubxonani (8 sahifa) uch jarayon xaritalaganda `RssFile`, `Pss` va page cache hajmini ko'rsatadi. `Pss` (proportional set size) ulashilgan sahifani ulashayotgan jarayonlar soniga bo'ladi.

```os run
const sys = new os.mm.System({ ram: 256, swap: 0 });
sys.file("libnode.so", 8);
const procs = ["worker-1", "worker-2", "worker-3"].map((n) => sys.spawn(n));
const rows: Record<string, string | number>[] = [];
procs.forEach((p, i) => {
  const r = p.mmap(8, { file: "libnode.so", write: false })!;
  p.touch(r, 0, 8);
  rows.push({ qadam: `${i + 1}-jarayon xaritaladi`, "RssFile (kB)": p.status().RssFile, "Cached (kB)": sys.meminfo().Cached, "w1 Pss (kB)": procs[0].status().Pss });
});
os.table(rows);
os.table(procs.map((p) => ({ jarayon: p.name, RssFile: p.status().RssFile, Pss: p.status().Pss, majflt: p.majflt, minflt: p.minflt })));
```

```text
 qadam                | RssFile (kB) | Cached (kB) | w1 Pss (kB)
----------------------+--------------+-------------+-------------
 1-jarayon xaritaladi | 32           | 32          | 32
 2-jarayon xaritaladi | 32           | 32          | 16
 3-jarayon xaritaladi | 32           | 32          | 11
 jarayon  | RssFile | Pss | majflt | minflt
----------+---------+-----+--------+--------
 worker-1 | 32      | 11  | 8      | 0
 worker-2 | 32      | 11  | 0      | 8
 worker-3 | 32      | 11  | 0      | 8
```

Birinchi jadval: har jarayon 32 kB (8 sahifa) `RssFile` ko'radi, lekin page cache (`Cached`) 32 kB da qoladi: sahifalar bitta nusxada. `worker-1` ning `Pss` i 32 dan 16 ga, keyin 11 ga tushadi (32 / 3 ga yaxlitlangan): har kutubxona ulashuvchisi qo'shilganda uning ulushi kamayadi. Ikkinchi jadvalda faqat birinchi jarayon major fault oldi (diskdan o'qidi), qolganlari minor: sahifalar cache'da turardi. Bu aynan ikki Node worker misolining javobi: RSS har jarayonda to'liq, haqiqiy xotira esa bir marta.

Ikkinchi blok shared va private mapping'ga yozishni solishtiradi. Shared mapping orqali yozilgan sahifalar page cache'da dirty bo'ladi va `sync` diskka yozadi. Private mapping'ga yozish esa shaxsiy anonymous nusxa yaratadi: fayl va cache dirty bo'lmaydi.

```os run
const sys = new os.mm.System({ ram: 256, swap: 0 });
sys.file("shared.db", 4);
sys.file("private.db", 4);
const a = sys.spawn("shared-writer");
const sh = a.mmap(4, { file: "shared.db", shared: true, write: true })!;
a.touch(sh, 0, 4, { write: true });
console.log("shared yozuvdan keyin:", "Dirty", sys.meminfo().Dirty, "kB, RssFile", a.status().RssFile, "kB, RssAnon", a.status().RssAnon, "kB");
console.log("sync yozgan sahifalar:", sys.sync("shared.db"), "-> Dirty", sys.meminfo().Dirty, "kB");

const b = sys.spawn("private-writer");
const pr = b.mmap(4, { file: "private.db", shared: false, write: true })!;
b.touch(pr, 0, 4, { write: true });
console.log("private yozuvdan keyin:", "Dirty", sys.meminfo().Dirty, "kB, RssFile", b.status().RssFile, "kB, RssAnon", b.status().RssAnon, "kB");
```

```text
shared yozuvdan keyin: Dirty 16 kB, RssFile 16 kB, RssAnon 0 kB
sync yozgan sahifalar: 4 -> Dirty 0 kB
private yozuvdan keyin: Dirty 0 kB, RssFile 0 kB, RssAnon 16 kB
```

Shared yozuvdan keyin 4 sahifa (16 kB) cache'da dirty, `RssFile` 16 kB: jarayon cache sahifasining o'zini o'zgartirdi. `sync` ularni diskka yozdi va `Dirty` nolga tushdi. Private yozuvda `Dirty` nol, sahifa `RssFile` emas `RssAnon` ga tushdi: yozishda fayl sahifasi o'qiladi, so'ng uning anonymous nusxasi yaratiladi (copy-on-write). Fayl o'zgarmadi.

Uchinchi blok commit hisobini modelda ko'rsatadi: private yoziladigan mapping hisoblanadi, shared yoki faqat o'qiladigan fayl mapping'i esa yo'q.

```os run
const sys = new os.mm.System({ ram: 1024, swap: 0, overcommit: 0 });
sys.file("f.bin", 64);
const p = sys.spawn("app");
const steps: [string, () => unknown][] = [
  ["anon private rw, 64 sahifa", () => p.mmap(64)],
  ["fayl shared rw, 64 sahifa", () => p.mmap(64, { file: "f.bin", shared: true, write: true })],
  ["fayl private r, 64 sahifa", () => p.mmap(64, { file: "f.bin", write: false })],
  ["fayl private rw, 64 sahifa", () => p.mmap(64, { file: "f.bin", write: true })],
];
let prev = 0;
os.table(steps.map(([nom, fn]) => {
  fn();
  const c = sys.meminfo().Committed_AS;
  const row = { mapping: nom, "Committed_AS qo'shildi (kB)": c - prev };
  prev = c;
  return row;
}));
```

```text
 mapping                    | Committed_AS qo'shildi (kB)
----------------------------+-----------------------------
 anon private rw, 64 sahifa | 256
 fayl shared rw, 64 sahifa  | 0
 fayl private r, 64 sahifa  | 0
 fayl private rw, 64 sahifa | 256
```

Model natijalari real o'lchovlar (yuqorida) bilan mos: private yoziladigan ikkita mapping 256 kB (64 sahifa x 4 kB) qo'shdi, shared fayl va faqat o'qiladigan fayl mapping'i nol. Anonymous shared qatori modelda yo'q (real Linux'da ham 64 sahifa qo'shadi).

### Mashq: commit hisobini hisoblash

```os run
type Map1 = { pages: number; backing: "file" | "anon"; shared: boolean; write: boolean };

function commitCharge(maps: Map1[]): number {
  // TODO: har mapping uchun qoida bo'yicha narx
  return 0;
}

function commitFits(maps: Map1[], ram: number, swap: number, ratio = 50): boolean {
  // TODO: CommitLimit = swap + floor(ram * ratio / 100)
  return true;
}

const maps: Map1[] = [
  { pages: 100, backing: "anon", shared: false, write: true },
  { pages: 50, backing: "file", shared: true, write: true },
  { pages: 30, backing: "file", shared: false, write: true },
  { pages: 20, backing: "anon", shared: true, write: true },
];
console.log(commitCharge(maps), commitFits(maps, 400, 0));
```

```os test
const M = (pages: number, backing: "file" | "anon", shared: boolean, write: boolean): Map1 => ({ pages, backing, shared, write });
check("anonymous private yoziladigan: pages", () => commitCharge([M(100, "anon", false, true)]) === 100);
check("anonymous private faqat o'qish: 0", () => commitCharge([M(100, "anon", false, false)]) === 0);
check("anonymous shared: pages", () => commitCharge([M(20, "anon", true, true)]) === 20);
check("fayl shared va fayl faqat o'qish: 0", () => commitCharge([M(50, "file", true, true), M(40, "file", false, false)]) === 0);
check("fayl private yoziladigan: pages", () => commitCharge([M(30, "file", false, true)]) === 30);
check("aralash ro'yxat: 100 + 30 + 20", () => commitCharge([M(100, "anon", false, true), M(50, "file", true, true), M(30, "file", false, true), M(20, "anon", true, true)]) === 150);
check("commitFits: swap + ram * ratio / 100", () => commitFits([M(150, "anon", false, true)], 400, 0) && !commitFits([M(201, "anon", false, true)], 400, 0) && commitFits([M(250, "anon", false, true)], 400, 50));
```

## Qachon qo'llamaslik kerak

- **Bir martalik ketma-ket o'qish uchun mmap.** `read()` katta bufer bilan kernel readahead'dan foydalanadi va oddiy. mmap har 4 KiB uchun fault va jadval yozuvi to'laydi (minor fault 1 mikrosoniya atrofida, disk major fault'i bu mashinada 39 mikrosoniya). mmap tasodifiy kirish, bir xil katta ma'lumotni ko'p marta o'qish yoki jarayonlararo ulashish uchun foydali.
- **Xato boshqaruvi muhim bo'lsa.** `read()` xatoni `-1` va errno bilan qaytaradi, mmap esa `SIGBUS` bilan o'ldiradi (disk xatosi, fayl qisqartirilishi, to'lgan fayl tizimida yozish). Tarmoq fayl tizimlarida (NFS) bu xavf yuqori.
- **Fayl hajmi manzillar maydonidan katta bo'lsa** (32-bitli jarayon) yoki juda ko'p kichik mapping kerak bo'lsa: har mapping VMA, `vm.max_map_count` (65530) cheklaydi.
- **Node.js'da mmap kutmang.** Core `fs` mmap bermaydi, `fs.readFile` `read()` ishlatadi: ma'lumot page cache'dan JS buffer'ga nusxalanadi. mmap kerak bo'lsa native addon yoki LMDB kabi kutubxona orqali.
- **`MAP_SHARED` ni ehtiyotsiz ishlatmang.** Boshqa jarayon faylni o'zgartirsa yoki qisqartirsa, sizniki ham o'zgaradi yoki `SIGBUS` oladi. Sinxronizatsiya (lock, atomic) 51-53-darslarda.
- **`MADV_DONTNEED` ni ishlatilayotgan xotirada chaqirmang.** Anonymous private hudud nolga aylanadi: ma'lumot yo'qoladi.

## Production'da

- `pmap -x <pid>` va `/proc/<pid>/smaps`: har hudud uchun `Rss`, `Pss`, `Shared_Clean`, `Shared_Dirty`, `Private_Clean`, `Private_Dirty`. `Pss` yig'indisi (`smaps_rollup`) jarayonning haqiqiy ulushini beradi.
- `grep -E 'RssAnon|RssFile|RssShmem' /proc/<pid>/status`: RSS tarkibi. `RssShmem` katta bo'lsa, shared anonymous yoki tmpfs.
- `df -h /dev/shm` va `docker run --shm-size`: shared memory hajmi cheklangan; to'lsa `SIGBUS` yoki `ENOSPC`.
- `grep -E 'Committed_AS|CommitLimit' /proc/meminfo` va `vm.overcommit_memory`: mmap'ning commit hisobi.
- `strace -e trace=mmap,munmap,madvise -p <pid>`: dastur yoki allocator qanday mmap qilayotganini ko'rish.
- `wc -l /proc/<pid>/maps` va `vm.max_map_count`: mapping'lar soni chegaraga yaqinlashmayotganini tekshirish.

## Xulosa

- `mmap` address space'da VMA yaratadi, xotira ajratmaydi: sahifa tegilganda page fault bilan keladi.
- Hudud ikki o'q bilan aniqlanadi: fayl yoki anonymous, private yoki shared. To'rt tur: kutubxona va dastur (file private), mmap orqali I/O (file shared), malloc va stack (anonymous private), jarayonlararo xotira (anonymous shared).
- `MAP_PRIVATE` yozuvi copy-on-write: fayl o'zgarmaydi. `MAP_SHARED` yozuvi page cache'ga tushadi va faylda ko'rinadi.
- RSS `RssAnon`, `RssFile`, `RssShmem` ga bo'linadi; kutubxona sahifalari ulashiladi (PSS), shared anonymous va tmpfs konteyner xotirasiga kiradi.
- `madvise(DONTNEED)` RSS'ni darhol tushiradi, `MADV_FREE` esa lazy; `Committed_AS` zaxirasi swap yoki RAM bo'lgan mapping'larni o'lchamicha sanaydi.
- mmap har doim read'dan tez emas: fault va jadval narxi, SIGBUS xavfi bor; u tasodifiy kirish, ulashish va yirik ma'lumot uchun mos.
