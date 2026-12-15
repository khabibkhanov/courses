---
n: 40
slug: page-fault
title: "Page fault: demand paging, minor va major"
summary: "Page fault xato emas, kernelning ishlash mexanizmi: sahifaga birinchi tegilganda protsessor exception beradi va kernel frame ajratadi, fayldan o'qiydi, swap'dan qaytaradi yoki jarayonga SIGSEGV/SIGBUS yuboradi. Minor va major fault farqi (real o'lchov: anonymous minor fault 1 mikrosoniya atrofida, diskdan major fault 39 mikrosoniya), zero page, fault-around va readahead, xato kodi, dmesg dagi segfault qatori. Real C dasturlari fault'larni sanaydi va SEGV_MAPERR, SEGV_ACCERR, BUS_ADRERR farqini ko'rsatadi. Laboratoriyada fault turlari modellanadi."
duration: 55
sources:
  - id: k-mm-concepts
    note: "demand paging, anonymous va file-backed xotira, page cache'dan xaritalash"
  - id: man-proc-pid-stat
    note: "minflt, majflt, cminflt, cmajflt maydonlari (10-13) ta'rifi"
  - id: ostep
    note: "page fault tutish (page-fault handler), swap'dan sahifa qaytarish va demand paging oqimi"
  - id: man-getrlimit
    note: "RLIMIT_AS va RLIMIT_STACK: virtual hajm va stack limitlari, ularning buzilishi"
quiz:
  - q: "`ps -o min_flt,maj_flt` da yangi ishga tushgan jarayon uchun `min_flt` 4000, `maj_flt` 0. Nima bo'lgan?"
    options:
      - "Dastur 4000 marta xato qilgan va sinib qolgan"
      - "Jarayon ishga tushishda kod, kutubxona va stack sahifalariga birinchi marta tegdi; kernel ularni (cache'dan yoki yangi nollangan frame sifatida) xaritaladi, diskka murojaat kerak bo'lmadi"
      - "Kernel 4000 sahifani swap'ga yozdi"
      - "TLB 4000 marta to'ldi"
    answer: 1
    explain: "Page fault odatiy hodisa: demand paging har birinchi tegishda fault beradi. Minor fault diskdan o'qishni talab qilmagan fault, major esa diskka murojaat qilgan. Swap'ga yozish fault emas (eviction), TLB miss esa fault emas (protsessor o'zi jadvalni yuradi)."
  - q: "Sovuq (cache'da yo'q) 64 MiB faylni `MADV_RANDOM` bilan tasodifiy o'qishda 1867 major fault, ~39 mikrosoniyadan chiqdi; xuddi shu sahifalarga qayta tegilganda 0 fault. Nega qayta fault yo'q?"
    options:
      - "Kernel fault'larni hisoblashni to'xtatadi"
      - "Fayl RAM'dan o'chirildi"
      - "Birinchi fault sahifani page cache'ga o'qidi va page table yozuvini o'rnatdi; ikkinchi murojaatda tarjima muvaffaqiyatli, kernelga kirish kerak emas"
      - "Dastur ikkinchi marta boshqa sahifalarni o'qidi"
    answer: 2
    explain: "Fault'dan keyin PTE (present = 1) o'rnatiladi, keyingi murojaat protsessor tomonidan to'g'ridan-to'g'ri hal qilinadi. Sahifa bosim ostida chiqarib yuborilmaguncha qayta fault bo'lmaydi. Hisoblagich to'xtamagan, fayl o'chmagan, sahifalar bir xil."
  - q: "C dasturi `mmap` qilingan faylning oxirgi sahifasini o'qiyotganda `Bus error` (SIGBUS) oldi; fayl 8 KiB edi, boshqa jarayon uni 4 KiB gacha qisqartirdi. SIGSEGV emas, aynan SIGBUS nega?"
    options:
      - "VMA mavjud va ruxsati to'g'ri, lekin fayl ostida bu sahifa endi yo'q: kernel sahifani hosil qila olmaydi va SIGBUS beradi"
      - "Manzil hech qanday VMA'ga kirmaydi"
      - "Dastur yozish ruxsati bo'lmagan hududga yozmoqchi bo'ldi"
      - "Xotira (RAM) tugadi"
    answer: 0
    explain: "SIGSEGV manzil VMA'da yo'q (SEGV_MAPERR) yoki ruxsat yetmaydi (SEGV_ACCERR) holatlarida. SIGBUS esa manzil to'g'ri VMA'da, lekin uni ta'minlovchi ob'ekt (fayl) sahifani bera olmaganida. mmap qilingan fayl bilan ishlaganda truncate shu xatoga olib keladi (LMDB kabi kutubxonalar buni hisobga oladi)."
  - q: "`ulimit -v 400000` bilan ishga tushirilgan jarayon 300 MiB `malloc` ni muvaffaqiyatli oldi, keyingi 300 MiB `mmap` esa `Cannot allocate memory` berdi. RAM bo'sh edi. Nega?"
    options:
      - "RAM tugagan, OOM killer ishlamagan"
      - "Demand paging 300 MiB dan keyin to'xtaydi"
      - "malloc va mmap bir xil bloklarni qayta ishlatadi"
      - "RLIMIT_AS jarayonning jami virtual hajmini cheklaydi; ikkinchi hudud qo'shilganda VmSize limitdan oshadi, mmap darhol ENOMEM qaytaradi (hali hech qaysi sahifaga tegilmagan)"
    answer: 3
    explain: "RLIMIT_AS (`ulimit -v`) VMA yig'indisini (VmSize) cheklaydi va tekshiruv mmap vaqtida, ya'ni tegishdan oldin bo'ladi. Bu RSS yoki cgroup xotira limitidan farq qiladi. Node.js kabi runtime'lar katta virtual hajmni oldindan zahiralaydi, shuning uchun `ulimit -v` ko'pincha ularni ishga tushirmaydi."
  - q: "`dmesg` da `segfault at 0 ip ... error 6` chiqdi. Xato kodi 6 (ikkilik 110). Bu nimani bildiradi?"
    options:
      - "Kernel rejimda xato, sahifa xaritalangan, o'qish"
      - "User rejim, o'qish, ruxsat buzilishi"
      - "User rejim (bit 2), yozish (bit 1), sahifa mavjud emas (bit 0 = 0): nol manzilga yozish urinishi"
      - "Instruction fetch (bit 4) xatosi"
    answer: 2
    explain: "x86 page fault xato kodining bitlari: bit 0 - 1 bo'lsa ruxsat buzilishi, 0 bo'lsa sahifa mavjud emas; bit 1 - yozish; bit 2 - user rejim; bit 4 - instruction fetch. 6 = 0b110: user, yozish, mavjud emas. `at 0` null pointer'ga yozishni ko'rsatadi."
  - q: "Anonymous 64 MiB hudud faqat o'qildi (`s += b[i]`), yozilmadi. 16394 ta minor fault bo'ldi, lekin `RssAnon` o'smadi. Nega?"
    options:
      - "O'qish fault bermaydi, bu hisoblagich xato"
      - "Kernel birinchi o'qishda har sahifani bitta umumiy nollangan 'zero page' ga xaritalaydi: frame ajratilmaydi; haqiqiy frame faqat yozishda (copy-on-write) beriladi"
      - "O'qilgan sahifalar darhol swap'ga ketadi"
      - "RSS hisobi o'qishni sanamaydi"
    answer: 1
    explain: "Anonymous hudud nol bilan boshlanadi, shuning uchun o'qishga umumiy zero page yetarli. Fault bo'ldi (PTE o'rnatildi), lekin yangi frame ajratilmadi. Yozish urinishida ikkinchi fault bo'ladi va kernel haqiqiy nollangan frame beradi."
task:
  title: "Fault turini aniqlovchi"
  prompt: |
    `classifyFault(addr, write, vmas)` funksiyasini yozing. U sahifaga birinchi tegishdagi fault'ning natijasini qaytaradi. `vmas` - hududlar ro'yxati: `{ start, end, perms, file? }` (`end` kiritilmaydi, `perms` masalan `"rw"` yoki `"r"`). Fayl hududida `file: { size, offset, cached }` bor: `size` - fayl o'lchami (bayt), `offset` - hududning fayldagi boshlanishi (bayt), `cached` - `Set` (fayl ichidagi sahifa raqamlari, sahifa 4096 bayt).

    Qoidalar shu tartibda:
    1. Manzil hech bir hududga tushmasa - `"SEGV_MAPERR"`.
    2. Yozish va `perms` da `w` yo'q yoki o'qish va `perms` da `r` yo'q - `"SEGV_ACCERR"`.
    3. Fayl hududida fayl sahifa raqami `idx = floor((offset + (addr - start)) / 4096)`. `idx * 4096 >= size` bo'lsa - `"SIGBUS"`.
    4. Fayl hududida `idx` `cached` ichida bo'lsa - `"minor"`, bo'lmasa - `"major"`.
    5. Anonymous hudud (fayl yo'q) - `"minor"`.
  lang: ts
  starter: |
    type Vma = { start: number; end: number; perms: string; file?: { size: number; offset: number; cached: Set<number> } };

    function classifyFault(addr: number, write: boolean, vmas: Vma[]): string {
      // TODO: MAPERR, ACCERR, SIGBUS, minor, major
      return "minor";
    }

    const vmas: Vma[] = [
      { start: 0x1000, end: 0x5000, perms: "rw" },
      { start: 0x10000, end: 0x14000, perms: "r", file: { size: 10000, offset: 0, cached: new Set([0]) } },
    ];
    for (const [a, w] of [[0x2000, true], [0x9000, false], [0x10100, false], [0x11000, false], [0x12100, false], [0x10000, true]] as [number, boolean][])
      console.log(a.toString(16), w ? "yozish" : "o'qish", classifyFault(a, w, vmas));
  solution: |
    type Vma = { start: number; end: number; perms: string; file?: { size: number; offset: number; cached: Set<number> } };

    function classifyFault(addr: number, write: boolean, vmas: Vma[]): string {
      const v = vmas.find((x) => addr >= x.start && addr < x.end);
      if (!v) return "SEGV_MAPERR";
      if (write ? !v.perms.includes("w") : !v.perms.includes("r")) return "SEGV_ACCERR";
      if (!v.file) return "minor";
      const idx = Math.floor((v.file.offset + (addr - v.start)) / 4096);
      if (idx * 4096 >= v.file.size) return "SIGBUS";
      return v.file.cached.has(idx) ? "minor" : "major";
    }

    const vmas: Vma[] = [
      { start: 0x1000, end: 0x5000, perms: "rw" },
      { start: 0x10000, end: 0x14000, perms: "r", file: { size: 10000, offset: 0, cached: new Set([0]) } },
    ];
    for (const [a, w] of [[0x2000, true], [0x9000, false], [0x10100, false], [0x11000, false], [0x12100, false], [0x10000, true]] as [number, boolean][])
      console.log(a.toString(16), w ? "yozish" : "o'qish", classifyFault(a, w, vmas));
  solutionNotes: |
    - Tekshiruv tartibi kernel mantig'iga mos: avval VMA topiladi (yo'q bo'lsa SEGV_MAPERR), keyin ruxsat (SEGV_ACCERR), keyin sahifa manbai.
    - Fayl hududida sahifa raqami hududning boshlanishidan emas, fayl boshidan olinadi: `offset + (addr - start)`.
    - SIGBUS sharti sahifa boshining fayl oxiridan keyinligi: 10000 baytli fayl uchun idx 2 (8192..12287) hali fayl ichida (qisman), idx 3 esa tashqarida. Sahifa yarim bo'lsa ham tegish mumkin: qolgan qismi nol bilan to'ldiriladi.
    - Anonymous hudud uchun hamma birinchi fault minor: diskka bormaydi (zero page yoki nollangan frame).
  checklist:
    - "VMA `start <= addr < end` oralig'i bilan topiladi"
    - "Yozishda `w`, o'qishda `r` ruxsati tekshiriladi"
    - "Fayl sahifa raqami fayl boshidan hisoblanadi (`offset + addr - start`)"
    - "`idx * 4096 >= size` bo'lsa SIGBUS, aks holda `cached` bo'yicha minor yoki major"
---

## Muammo

Yangi versiyani deploy qildingiz. Konteyner qayta ishga tushdi va birinchi daqiqada API'ning p99 kechikishi odatdagidan o'n baravar yuqori, keyin o'zi tushib ketadi. CPU bo'sh, ma'lumotlar bazasi sog'lom. `pidstat -r` yoki `/proc/<pid>/stat` ko'rsatadiki, jarayon minglab **major page fault** qilgan: Node binary'si, kutubxonalar va `node_modules` sahifalari hali disk page cache'ida yo'q edi.

Ikkinchi holat: C yoki Rust'da yozilgan ma'lumotlar xizmati mmap qilingan fayl bilan ishlaydi. Boshqa jarayon (yoki log rotatsiya skripti) faylni qisqartirdi. Xizmat `Bus error` bilan o'ladi, `Segmentation fault` bilan emas. Uchinchi holat: `dmesg` da `segfault at 7ffd38220d50 ... error 6` qatori bor va dasturchi bu raqamlar nimani anglatishini bilmaydi.

Hammasi **page fault** mexanizmi. U xato emas: demand paging (37-dars) har sahifaga birinchi tegishda uni ishga tushiradi. Bu darsda fault'ning yo'li, turlari va narxini o'rganamiz.

## Asosiy g'oya

### Page fault nima

Protsessor virtual manzilni tarjima qilayotganda page table'dagi yozuv yo'q (present = 0) yoki ruxsat yetmasa (masalan faqat o'qiladigan sahifaga yozish), tarjimani to'xtatadi va **exception** (x86 da #14) ko'taradi. Protsessor xato qilgan manzilni `CR2` registriga va sababni xato kodiga yozadi, boshqaruv kernelning fault handler'iga o'tadi (3-dars: exception). Handler muammoni hal qilsa, qaytib o'sha instruktsiyani qayta bajaradi: dastur hech narsani sezmaydi. Hal qila olmasa, jarayonga signal yuboradi.

### Kernel nima qiladi

```mermaid
flowchart TD
    A["page fault: manzil, yozish yoki o'qish"] --> B{"manzil VMA ichidami?"}
    B -->|"yo'q"| S1["SIGSEGV, SEGV_MAPERR"]
    B -->|"ha"| C{"ruxsat yetadimi?"}
    C -->|"yo'q"| S2["SIGSEGV, SEGV_ACCERR"]
    C -->|"ha"| D{"sahifa qayerda?"}
    D -->|"anonymous, hech qachon tegilmagan"| E["nollangan frame ajrat, PTE o'rnat: MINOR"]
    D -->|"fayl sahifasi page cache'da"| F["PTE'ni cache sahifasiga ulash: MINOR"]
    D -->|"fayl sahifasi cache'da yo'q"| G["diskdan o'qish, kutish: MAJOR"]
    D -->|"swap'da"| H["swap'dan o'qish: MAJOR"]
    D -->|"yozish, ulashilgan (COW)"| I["nusxa olib yangi frame: MINOR"]
    D -->|"fayl tugagan joydan keyin"| S3["SIGBUS"]
    E --> R["instruktsiyani qayta bajar"]
    F --> R
    G --> R
    H --> R
    I --> R
```

Eng muhimi ikki tur: **minor fault** diskka murojaat qilmasdan hal qilinadi (frame ajratish va nollash, cache'da turgan sahifani ulash, copy-on-write nusxasi). **Major fault** esa diskdan o'qishni kutadi (fayl sahifasi cache'da yo'q yoki sahifa swap'da). `man proc` shunday ta'riflaydi: `minflt` diskdan sahifa yuklashni talab qilmagan fault'lar, `majflt` talab qilganlari. Har jarayonning hisoblagichlari `/proc/<pid>/stat` ning 10 va 12 maydonlarida (`minflt`, `majflt`), farzandlariniki 11 va 13 da (`cminflt`, `cmajflt`).

### Narx: o'lchov

Bitta C dasturida uch xil fault o'lchandi. Anonymous 64 MiB ga yozish 16387 ta minor fault berdi va 0.0203 s oldi, ya'ni fault boshiga 1.2 mikrosoniya atrofida. Sovuq faylni (page cache'dan `posix_fadvise(DONTNEED)` bilan chiqarilgan) `MADV_RANDOM` bilan tasodifiy o'qishda 1867 major fault bo'ldi va 2000 murojaatning har biri o'rtacha 39 mikrosoniya oldi (0.0779 s / 2000): bu VM'ning virtual diski uchun, jismoniy disklarda ancha sekinroq bo'lishi mumkin (SSD'da o'nlab, HDD'da millisekundlar).

```text
anon yozish 64 MiB           minflt= 16387 majflt=    0  0.0203 s
anon o'qish 64 MiB           minflt= 16394 majflt=    0  0.0059 s
fayl sovuq (cache'da yo'q)   minflt=   518 majflt=    1  0.0231 s
fayl issiq (cache'da bor)    minflt=   516 majflt=    0  0.0007 s
tasodifiy 2000 sahifa (MADV_RANDOM): minflt=3 majflt=1867  0.0779 s  (39.0 us/fault)
xuddi shu sahifalar qayta: minflt=0 majflt=0  0.0000 s
```

Qatorlarni izohlash:

- **Anonymous yozish**: har sahifa uchun bitta minor fault (16384 ta sahifa + dasturning o'zi).
- **Anonymous o'qish**: 16394 minor fault, lekin RSS o'smadi (tekshirilganda `RssAnon` yozilgan 64 MiB ga mos 65656 kB edi, o'qilgan ikkinchi hudud uni ko'paytirmadi). Kernel hech qachon yozilmagan anonymous sahifani o'qishda umumiy nollangan "zero page" ga xaritalaydi: frame ajratmaydi. Yozish urinishida ikkinchi fault bo'ladi va haqiqiy frame beriladi.
- **Fayl sovuq va issiq (ketma-ket o'qish)**: 16384 sahifa bo'lsa-da atigi 518 minor va 1 major fault. Sababi ikki optimallashtirish: **readahead** (kernel faylni oldindan va katta bloklarda o'qiydi, shuning uchun keyingi sahifalar allaqachon page cache'da) va **fault-around** (bitta fault cache'da turgan qo'shni sahifalarni ham xaritalaydi; odatiy `fault_around_bytes` 64 KiB, ya'ni 16 sahifagacha. Bu mashinada alohida sinovda 64 MiB ni ketma-ket o'qish 1024 minor fault berdi, ya'ni 16 sahifaga bitta; yuqoridagi 518 ning aniq sababi qayta tekshirilmagan). Cache issiq bo'lganda vaqt 0.0231 dan 0.0007 s ga tushdi.
- **Tasodifiy o'qish `MADV_RANDOM` bilan**: readahead va fault-around o'chiq, har sahifa o'z major fault'ini beradi (2000 ta tasodifiy tanlovda takrorlar bo'lgani uchun 1867 ta noyob sahifa). Qayta tegishda fault yo'q: PTE o'rnatilgan.

Nega bu muhim: cold start paytida major fault'lar sonini kamaytirish mumkin (fayllarni oldindan `cat > /dev/null` yoki `vmtouch` bilan cache'ga o'qish, 45-dars), tasodifiy mmap o'qishlar esa har safar disk kechikishini to'laydi.

## Chuqurroq: xato kodi, dmesg, signal turlari va limitlar

### x86 xato kodi

Protsessor fault bilan birga sababni kodlaydi. Asosiy bitlar:

| Bit | 0 bo'lsa | 1 bo'lsa |
| --- | --- | --- |
| 0 (P) | sahifa mavjud emas | ruxsat buzilishi |
| 1 (W/R) | o'qish | yozish |
| 2 (U/S) | kernel rejim | user rejim |
| 4 (I/D) | ma'lumot murojaati | instruction fetch |

Kernel jarayon o'lganda shu kodni `dmesg` ga chiqaradi. Bu mashinada ikki haqiqiy qator:

```text
null[31569]: segfault at 0 ip 0000557d4cb77136 sp 00007ffd29e979d0 error 6 in null[1136,557d4cb77000+1000]
rec[31523]: segfault at 7ffd38220d50 ip 000056117a7db18e sp 00007ffd38220d50 error 6 in rec[118e,56117a7db000+1000]
```

Birinchisi null pointer'ga yozish: manzil 0, `error 6` = 0b110 (user, yozish, mavjud emas). Ikkinchisi 36-darsdagi cheksiz rekursiya: xato manzil (`at`) va stack pointer (`sp`) bir xil `7ffd38220d50`. Bu stack overflow'ning klassik belgisi: stack pointer o'zi chegaradan chiqib ketgan. `ip` va `in rec[118e,...]` xatoli instruktsiya qaysi binary'ning qaysi offset'ida ekanini aytadi: `addr2line -e rec 0x118e` kodda qatorni topadi.

### SIGSEGV va SIGBUS: signal ichidagi sabab

Kernel signal bilan birga `siginfo_t.si_code` ni beradi va u sababni aniqlaydi. Quyidagi dastur ushlagich o'rnatadi va besh holatni sinaydi. Natija:

```text
1) NULL ga yozish:
  signal=SIGSEGV si_code=SEGV_MAPERR (hech qanday VMA yo'q)
2) mmap qilingan, PROT_READ hududga yozish:
  signal=SIGSEGV si_code=SEGV_ACCERR (VMA bor, ruxsat yo'q)
3) munmap'dan keyin o'qish:
  signal=SIGSEGV si_code=SEGV_MAPERR (hech qanday VMA yo'q)
4) fayl 4096 bayt, 2-sahifani o'qish (fayldan tashqari):
  signal=SIGBUS si_code=BUS_ADRERR (faylda bu sahifa yo'q)
5) fayl mmap qilingan, keyin boshqasi kesib tashladi (truncate), o'qish:
  signal=SIGBUS si_code=BUS_ADRERR (faylda bu sahifa yo'q)
```

Ma'no: `SEGV_MAPERR` - manzil hech qanday VMA'da emas, `SEGV_ACCERR` - VMA bor, ruxsat yo'q, `BUS_ADRERR` - VMA bor, lekin uni ta'minlovchi fayl bu sahifani bera olmaydi. Uchinchi holat (`munmap` dan keyin o'qish) use-after-free'ning mmap varianti. Beshinchi holat production'da uchraydi: LMDB, SQLite (mmap rejimi) va log tail'ing dasturlari faylni mmap qilganda tashqaridan `truncate` ularni o'ldiradi.

### Stack o'sishi ham fault

36-darsda ko'rgan stack o'sishi: stack hududidan pastdagi manzilga tegish fault beradi, kernel manzil `RLIMIT_STACK` ichida bo'lsa VMA'ni pastga kengaytiradi. Aks holda SIGSEGV. Shuning uchun stack overflow'da `at` manzili `sp` ga teng.

### RLIMIT_AS: virtual hajm limiti

`ulimit -v` (`RLIMIT_AS`, `man getrlimit`) jarayonning jami virtual hajmini cheklaydi. Tekshiruv `mmap`/`brk` paytida bo'ladi, sahifaga tegishdan oldin. Quyidagi dastur 300 MiB `malloc` va 300 MiB `mmap` qilishga urinadi:

```bash
./as                      # cheklovsiz
(ulimit -v 400000; ./as)  # 400000 kB virtual
```

```text
RLIMIT_AS soft=-1
malloc 300 MiB: ok
mmap 300 MiB:   ok
RLIMIT_AS soft=409600000
malloc 300 MiB: ok
mmap 300 MiB:   Cannot allocate memory
```

Birinchi hudud limitga sig'di, ikkinchisi jami VmSize'ni 400000 kB dan oshirdi va `mmap` darhol `ENOMEM` bilan qaytdi. RAM bo'sh edi va birorta sahifaga ham tegilmagan. Bu cgroup `memory.max` dan boshqa narsa: cgroup tegilgan (jismoniy) sahifalarni sanaydi, `RLIMIT_AS` esa virtual hajmni (48-dars). Node.js yoki JVM kabi virtual hajmni oldindan zahiralaydigan runtime'lar uchun `ulimit -v` odatda mos emas.

## Misol: fault'larni modelda ko'rish

Birinchi blok `os.mm.System` bilan anonymous va fayl hududlarini taqqoslaydi. Ikkinchi jarayon xuddi shu faylni xaritalaganda faqat minor fault oladi, cache tozalangandan keyin esa yana major. (Modelda sahifa kattaligi 4 kB, jami 64 sahifa RAM.)

```os run
const sys = new os.mm.System({ ram: 64, swap: 0 });
sys.file("data.bin", 32);
const p = sys.spawn("reader");
const anon = p.mmap(16, { name: "heap" })!;
const f = p.mmap(32, { file: "data.bin", write: false })!;
const rows: Record<string, string | number>[] = [];
const snap = (pr: typeof p, qadam: string) => {
  const s = pr.status();
  rows.push({ jarayon: pr.name, qadam, minflt: s.minflt, majflt: s.majflt, VmRSS: s.VmRSS });
};
snap(p, "mmap'dan keyin");
p.touch(anon, 0, 16, { write: true });
snap(p, "anon 16 sahifa yozildi");
p.touch(f, 0, 32);
snap(p, "fayl o'qildi (cache sovuq)");
const q = sys.spawn("second");
const f2 = q.mmap(32, { file: "data.bin", write: false })!;
q.touch(f2, 0, 32);
snap(q, "xuddi shu fayl (cache issiq)");
p.munmap(f);
q.munmap(f2);
sys.dropCaches();
const r = sys.spawn("third");
const f3 = r.mmap(32, { file: "data.bin", write: false })!;
r.touch(f3, 0, 32);
snap(r, "cache tozalangandan keyin");
os.table(rows);
```

```text
 jarayon | qadam                        | minflt | majflt | VmRSS
---------+------------------------------+--------+--------+-------
 reader  | mmap'dan keyin               | 0      | 0      | 0
 reader  | anon 16 sahifa yozildi       | 16     | 0      | 64
 reader  | fayl o'qildi (cache sovuq)   | 16     | 32     | 192
 second  | xuddi shu fayl (cache issiq) | 32     | 0      | 128
 third   | cache tozalangandan keyin    | 0      | 32     | 128
```

Anonymous sahifalar faqat minor fault bergan (16 ta). Fayl birinchi marta o'qilganda barcha 32 sahifa major: diskdan page cache'ga kelgan. Ikkinchi jarayon uchun hammasi minor: sahifalar cache'da, faqat PTE ulangan. `dropCaches` (hech kim xaritalamagan toza sahifalarni tashlaydi) dan keyin uchinchi jarayon yana major oldi. Model fault-around va readahead'ni hisobga olmaydi: har sahifa o'z fault'i. Real Linux'da ketma-ket o'qishda major fault'lar kamroq (yuqorida 1 ta).

Ikkinchi blok swap'dan major fault'ni va xato turlarini ko'rsatadi. RAM 8 sahifa, swap 16: jarayon 12 sahifaga yozadi, 4 tasi swap'ga tushadi, qayta tegilganda major fault bo'ladi. Keyin noto'g'ri murojaatlar model xatolari sifatida ushlanadi (real Linux'da bular signal).

```os run
const sys = new os.mm.System({ ram: 8, swap: 16 });
const p = sys.spawn("api");
const r = p.mmap(12, { name: "buf" })!;
p.touch(r, 0, 12, { write: true });
console.log("yozishdan keyin: RSS", p.status().VmRSS, "kB, swap", p.status().VmSwap, "kB, pswpout", sys.stats.pswpout);
const t = p.touch(r, 0, 12);
console.log("qayta o'qish: minor", t.minor, "major", t.major, "pswpin", sys.stats.pswpin);

sys.file("log.db", 4);
const ro = sys.spawn("db");
const m = ro.mmap(2, { name: "ro", write: false })!;
const fm = ro.mmap(6, { file: "log.db", write: false })!;
const tries: [string, () => unknown][] = [
  ["o'qish ro hududini", () => ro.touch(m, 0, 1)],
  ["ro hududga yozish", () => ro.touch(m, 0, 1, { write: true })],
  ["hududdan tashqari (5-sahifa, hudud 2 sahifa)", () => ro.touch(m, 5, 1)],
  ["fayl oxiridan keyin (4-sahifa, fayl 4 sahifa)", () => ro.touch(fm, 4, 1)],
];
for (const [nom, fn] of tries) {
  try { fn(); console.log(nom + ": ok"); } catch (e) { console.log(nom + ": " + String(e).replace(/^Error: os\.mm: /, "")); }
}
```

```text
yozishdan keyin: RSS 32 kB, swap 16 kB, pswpout 4
qayta o'qish: minor 0 major 12 pswpin 12
o'qish ro hududini: ok
ro hududga yozish: ro: faqat o'qish uchun mapping'ga yozish (SIGSEGV)
hududdan tashqari (5-sahifa, hudud 2 sahifa): ro: 5-sahifa mapping'dan tashqarida (SIGSEGV)
fayl oxiridan keyin (4-sahifa, fayl 4 sahifa): log.db: 4-sahifa fayl oxiridan keyin (SIGBUS)
```

RAM 8 sahifa, jarayon 12 ta yozdi: kernel 4 ta eng eski sahifani swap'ga yozdi (RSS 32 kB, swap 16 kB). Hammasini qayta o'qishda 12 ta sahifaning hammasi major fault berdi (`pswpin` 12): eng eski sahifa chiqarib yuborilganda aynan keyin kerak bo'ladigani u bo'lib chiqdi, ya'ni RAM'ga sig'maydigan hududni ketma-ket aylanib o'qishda LRU'ning eng yomon holati. Bu thrashing'ning kichik ko'rinishi (46-dars). Xato turlari yuqoridagi C natijalariga mos: ruxsatsiz yozish va hududdan tashqarisi SIGSEGV, fayl oxiridan keyin SIGBUS.

### Mashq: fault turini aniqlash

```os run
type Vma = { start: number; end: number; perms: string; file?: { size: number; offset: number; cached: Set<number> } };

function classifyFault(addr: number, write: boolean, vmas: Vma[]): string {
  // TODO: MAPERR, ACCERR, SIGBUS, minor, major
  return "minor";
}

const vmas: Vma[] = [
  { start: 0x1000, end: 0x5000, perms: "rw" },
  { start: 0x10000, end: 0x14000, perms: "r", file: { size: 10000, offset: 0, cached: new Set([0]) } },
];
for (const [a, w] of [[0x2000, true], [0x9000, false], [0x10100, false], [0x11000, false], [0x12100, false], [0x10000, true]] as [number, boolean][])
  console.log(a.toString(16), w ? "yozish" : "o'qish", classifyFault(a, w, vmas));
```

```os test
const V: Vma[] = [
  { start: 0x1000, end: 0x5000, perms: "rw" },
  { start: 0x10000, end: 0x14000, perms: "r", file: { size: 10000, offset: 0, cached: new Set([0]) } },
];
check("anonymous hududga yozish: minor", () => classifyFault(0x2000, true, V) === "minor");
check("hech qanday VMA yo'q: SEGV_MAPERR", () => classifyFault(0x9000, false, V) === "SEGV_MAPERR");
check("faqat o'qiladigan hududga yozish: SEGV_ACCERR", () => classifyFault(0x10000, true, V) === "SEGV_ACCERR");
check("cache'dagi fayl sahifasi: minor", () => classifyFault(0x10100, false, V) === "minor");
check("cache'da yo'q fayl sahifasi: major", () => classifyFault(0x11000, false, V) === "major");
check("fayl oxiridan keyingi sahifa: SIGBUS", () => classifyFault(0x13000, false, V) === "SIGBUS");
check("offset hisobga olinadi", () => {
  const W: Vma[] = [{ start: 0x20000, end: 0x22000, perms: "r", file: { size: 20000, offset: 8192, cached: new Set([2]) } }];
  return classifyFault(0x20000, false, W) === "minor" && classifyFault(0x21000, false, W) === "major";
});
```

## Qachon qo'llamaslik kerak

Page fault'ni "yomon narsa" deb o'ylab, uni yo'qotishga urinish noto'g'ri. Quyidagi holatlarda xatolar bo'ladi:

- **Fault soniga qarab sog'liqni baholash.** Minor fault'lar normal: yangi jarayon ishga tushganda minglab, har `malloc` o'sishida ko'p. Muhimi major fault'lar va ularning kechikishi. `minflt` ko'pligining o'zi muammo emas.
- **Hammasini oldindan "isitish" (pre-fault).** `MAP_POPULATE` yoki oldindan yozish fault'larni qisqa vaqtga to'playdi (start sekinlashadi) va ishlatilmaydigan sahifalarni ham RAM'ga tushiradi. Latency-kritik buffer'lar uchun mantiqli, umumiy holda esa demand paging tejamliroq.
- **`mlock` ni ko'p ishlatish.** Qotirilgan sahifalar swap'ga chiqmaydi, lekin boshqa jarayonlar uchun RAM kamayadi (`RLIMIT_MEMLOCK` ham bor).
- **Faylni mmap qilib, tashqi o'zgarishlarga tayanish.** Boshqa jarayon uni qisqartirsa SIGBUS. Himoya: faylga yopiq lock (`flock`), `fallocate` bilan joyni oldindan ajratish yoki signal ushlagich (qiyin).
- **`ulimit -v` bilan xotirani cheklash.** U virtual hajmni cheklaydi, bu GC va arena'li runtime'larda mavjud xotira bilan bog'liq emas. Konteynerda cgroup `memory.max` ishlating (48-dars).
- **Segfault'ni darrov "xotira yetishmadi" deb o'ylash.** Xotira yetishmovchiligi OOM killer (SIGKILL, 137) bilan keladi. SIGSEGV (139) va SIGBUS (135) manzil yoki ruxsat bilan bog'liq.

## Production'da

- `ps -o pid,min_flt,maj_flt,cmd -p <pid>` yoki `/proc/<pid>/stat` ning 10 va 12 maydonlari: jarayon fault'lari. `pidstat -r 1` da `minflt/s`, `majflt/s` ustunlari tezlikni ko'rsatadi.
- `perf stat -e page-faults,minor-faults,major-faults <buyruq>`: buyruq bo'yicha fault'lar. Software hisoblagichlar virtual mashinada ham ishlaydi (bu mashinada `true` buyrug'i 53 minor fault berdi).
- `vmstat 1` (`si`/`so` ustunlari) va `/proc/vmstat` (`pgfault`, `pgmajfault`, `pswpin`): tizim bo'yicha. `pgmajfault` doimiy o'sishi disk yoki swap'ga qaramlikni bildiradi.
- Cold start uchun: major fault'larni kamaytirish uchun binary va ma'lumot fayllarini oldindan o'qing (`cat file > /dev/null`), konteyner yangi tugunda ko'tarilganda page cache sovuq bo'lishini hisobga oling.
- `dmesg | grep segfault`: `at` (manzil), `ip` (instruktsiya), `sp` (stack), `error` kodi. `addr2line -e <binary> <offset>` bilan qatorni toping. `at` va `sp` bir xil bo'lsa, stack overflow.
- Exit kodi: 139 = SIGSEGV, 135 = SIGBUS, 137 = SIGKILL (ko'pincha OOM).

## Xulosa

- Page fault - protsessor exception'i: tarjima yoki ruxsat muvaffaqiyatsiz bo'lganda kernel handler'i ishlaydi, muammoni hal qilsa instruktsiyani qayta bajaradi.
- Minor fault diskka bormaydi (yangi nollangan frame, cache'dagi sahifani ulash, COW nusxa); major fault diskdan yoki swap'dan o'qishni kutadi. Bu laboratoriya mashinasida minor fault 1 mikrosoniya atrofida, major fault 39 mikrosoniya oldi.
- Kernel qarorlari: VMA yo'q - SIGSEGV (SEGV_MAPERR), ruxsat yo'q - SIGSEGV (SEGV_ACCERR), fayl sahifa bera olmaydi - SIGBUS.
- Zero page, readahead va fault-around fault'larni sezilarli kamaytiradi; tasodifiy mmap o'qishda bu optimallashtirishlar ishlamaydi.
- `dmesg` dagi `error` kodi (bit 0, 1, 2, 4) va `at` bilan `sp` solishtirish segfault sababini topadi.
- `RLIMIT_AS` virtual hajmni mmap vaqtida cheklaydi; jismoniy xotira limiti (cgroup) tegilgan sahifalarga qaraydi.
