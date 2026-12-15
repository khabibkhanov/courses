---
n: 42
slug: copy-on-write
title: "Copy-on-write va fork narxi"
summary: "fork() jarayon xotirasini nusxalamaydi: u page table'larni nusxalaydi va sahifalarni yozishdan himoyalab ulashadi, nusxa faqat birinchi yozuvda olinadi (copy-on-write). Real C dasturi fork vaqti xotira hajmiga chiziqli o'sishini (2 GiB uchun 19 ms), vfork va posix_spawn esa deyarli o'zgarmasligini o'lchaydi; Node.js child_process 2 GiB RSS'da 2.5 ms o'rniga 42 ms ketkazishi ko'rsatiladi. smaps'da Pss ulashishni, COW fault narxini, MADV_WIPEONFORK va THP bilan o'zaro ta'sirini ko'ramiz. Laboratoriyada COW sanoq modeli, fork va overcommit rejimi, fork vaqtini ekstrapolyatsiya qilish."
duration: 55
sources:
  - id: man-fork
    note: "fork(2): bola nusxasi, copy-on-write tavsifi, ota va bola xotirasi, ENOMEM, ko'p oqimli jarayonda fork"
  - id: man-vfork
    note: "vfork(2): ota to'xtatiladi, address space ulashiladi, bola exec yoki _exit dan boshqa narsa qilmasligi kerak"
  - id: man-posix-spawn
    note: "posix_spawn(3): fork+exec ning samarali o'rnini bosuvchi, glibc'da CLONE_VM va CLONE_VFORK asosida"
  - id: ostep
    note: "fork va exec ajratilgan loyiha, copy-on-write g'oyasi"
quiz:
  - q: "Redis jarayoni 20 GB xotira ishlatadi. `BGSAVE` (fork) paytida so'rovlar bir necha o'nlab millisekundga to'xtaydi, lekin bola jarayon hali hech narsa yozmagan va RAM ham o'smagan. Nega fork baribir sekin?"
    options:
      - "Kernel 20 GB ni bolaga nusxalaydi, shuning uchun hali RAM o'sishi ko'rinmaydi"
      - "Fork ma'lumot sahifalarini emas, ularning page table'larini (va VMA'larni) nusxalaydi: jadval hajmi xotira hajmiga proporsional (20 GB uchun o'nlab megabaytlar: 5 million PTE x 8 bayt), shuning uchun vaqt ham o'sadi"
      - "Fork bola jarayonni diskka yozadi"
      - "Fork faqat birinchi chaqiruvda sekin"
    answer: 1
    explain: "COW sahifa nusxasini yozishgacha kechiktiradi, lekin tarjima jadvallarini nusxalash va har bir yozilishi mumkin bo'lgan sahifani yozishdan himoyalash fork vaqtida bajariladi. O'lchovda fork 2 GiB uchun 19 ms, 16 MiB uchun 0.2 ms oldi. RAM esa haqiqatan o'smaydi."
  - q: "Fork'dan keyin ota va bola bir xil 256 MiB sahifalarni ulashadi. Bola 128 MiB ga yozgach, bola `Pss` i 131240 dan 196783 kB ga o'sdi. Nega aynan shuncha?"
    options:
      - "Kernel qolgan sahifalarni ham nusxalaydi"
      - "Pss fork'dan keyin har doim ikki baravar o'sadi"
      - "Bolaning yozilgan 128 MiB si shaxsiy nusxa bo'ldi (Pss = to'liq), yozilmagan 128 MiB esa hamon ota bilan ulashiladi (Pss = yarmi): 128 + 64 = 192 MiB atrofida"
      - "Pss bolaning RSS'iga teng bo'lishi shart"
    answer: 2
    explain: "Pss ulashilgan sahifani ulashuvchilar soniga bo'ladi. Yozilgan 128 MiB endi faqat bolaniki (to'liq hisoblanadi), yozilmagan 128 MiB ikkala jarayon orasida (har biriga yarmi). Jami 196783 kB, 128 + 64 MiB ga yaqin. RSS esa o'zgarmadi (263420 kB atrofida), shuning uchun RSS COW'ni ko'rsatmaydi, Pss va Private_Dirty ko'rsatadi."
  - q: "Katta Node.js jarayoni (2 GiB RSS) `child_process.spawnSync('/bin/true')` ni chaqirganda 42 ms ketdi, kichik jarayonda esa 2.5 ms. `strace` da `clone(... SIGCHLD)` ko'rindi. Bu natijani nima tushuntiradi va nimani o'zgartirish mumkin?"
    options:
      - "libuv fork-uslubidagi `clone` (CLONE_VM yo'q) ishlatadi: ota page table'lari nusxalanadi, narx RSS'ga proporsional. Yechim: bunday ishlarni kichik yordamchi jarayonga (yoki alohida spawn-service'ga) ko'chirish yoki RSS'ni kamaytirish"
      - "`/bin/true` 2 GiB RSS bo'lgani uchun sekin ishga tushadi; yechimi yo'q"
      - "Spawn faqat birinchi chaqiruvda sekin"
      - "Kernel 2 GiB ni nusxalaydi, shuning uchun RAM ikki baravar oshadi"
    answer: 0
    explain: "`CLONE_VM` bayrog'i yo'qligi address space nusxalanishini bildiradi (fork semantikasi), vfork/posix_spawn kabi ulashilmaydi. Narx exec'dan oldin ham, bola address space'i yo'q qilinganida ham RSS'ga bog'liq. RAM o'smaydi (COW), lekin vaqt o'sadi. Katta jarayondan tez-tez spawn qiladigan servislarda alohida kichik 'spawner' jarayoni ishlatiladi."
  - q: "`vfork()` dan keyin bola `y = 2` qildi va `_exit(0)` chaqirdi: otada `y` 2 bo'ldi. `fork()` da esa 1 qoldi. Nega bunday va vfork qachon xavfli?"
    options:
      - "vfork xato qiladi, kernel xatosi"
      - "Ota jarayon yozuvni yo'qotadi"
      - "vfork faqat o'qish uchun nusxa beradi"
      - "vfork bolaga ota address space'ining o'zini beradi (nusxasiz, otaning ish to'xtatilgan holda); bola faqat `exec` yoki `_exit` qilishi kerak, aks holda ota stack va ma'lumotini buzadi"
    answer: 3
    explain: "`vfork` ota va bolaning address space'i bitta; ota bola `exec` yoki `_exit` qilgunicha to'xtab turadi. Shuning uchun bola dasturi ota xotirasiga yozsa, ota buni ko'radi. Funksiyadan return qilish yoki boshqa funksiyalarni chaqirish ota stack'ini buzishi mumkin. Zamonaviy o'rnini `posix_spawn` yoki `clone(CLONE_VM|CLONE_VFORK)` bosadi."
  - q: "Konteynerda `vm.overcommit_memory = 2` va jarayon RAM'ning yarmidan ko'proq private yoziladigan xotira olgan. `fork()` `Cannot allocate memory` (ENOMEM) berdi, garchi bola deyarli hech narsa yozmasa ham. Sababi?"
    options:
      - "Fork zaxira PID tugagani uchun"
      - "COW fork'da ishlamaydi"
      - "Kernel fork'da bola uchun ham commit hisobini oshiradi (private yoziladigan sahifalar yozilishi mumkin), jami `CommitLimit` dan oshsa rad etadi"
      - "ENOMEM faqat swap yoqilmagan bo'lsa"
    answer: 2
    explain: "COW sahifalarni nusxalamasa-da, bola yozishi mumkin, shuning uchun strict rejimda kernel bola uchun xotira va'da qiladi (Committed_AS fork'da hisobga olinadi, modelda ham shunday). Shu sababli Redis hujjatlari `vm.overcommit_memory=1` ni tavsiya qiladi (48-dars)."
  - q: "Ota jarayon fork qildi va bola hali ishlayapti. Ota `mmap(MAP_SHARED|MAP_ANONYMOUS)` hududga yozdi. Bola buni ko'radimi va copy-on-write ishtirok etadimi?"
    options:
      - "Ko'rmaydi: COW har doim yozuvni ajratadi"
      - "Ko'radi; shared mapping COW'ga tobe emas, ota va bola bir xil frame'larni xaritalaydi va ikkalasi yozuvlarni ko'radi"
      - "Ko'rmaydi, chunki bola faqat o'qish nusxasini oladi"
      - "Faqat `msync` dan keyin"
    answer: 1
    explain: "COW private mapping'lar uchun: fork'dan keyin ular yozishdan himoyalanadi. Shared mapping'lar esa haqiqatan ulashiladi, real o'lchovda bola yozgan `2` ni ota ham ko'rdi (41-dars). PostgreSQL buffer'lari va jarayonlararo shared memory shunga tayanadi."
task:
  title: "COW fault'larini sanash"
  prompt: |
    `cowCount(nPages, ops)` funksiyasini yozing. `fork()` dan keyin ota va bola `nPages` sahifani ulashadi. `ops` - yozuvlar ketma-ketligi: `{ who: "parent" | "child", page: number }`. Natija: `{ faults, frames }`.

    Qoidalar:
    - Sahifa hamon ulashilgan bo'lsa, birinchi yozuvchi nusxa oladi: `faults` va `frames` bittaga oshadi, sahifa ulashilmagan deb belgilanadi.
    - Sahifa ulashilmagan bo'lsa (kimdir allaqachon nusxa olgan), yozuv fault bermaydi: ikkinchi jarayon sahifaning yagona egasi bo'lib qolgan.
    - Dastlabki `frames` = `nPages` (fork nusxa olmaydi).
    - Takror yozuv, shu jumladan bir xil sahifaga, qo'shimcha fault bermaydi.
  lang: ts
  starter: |
    type Op = { who: "parent" | "child"; page: number };

    function cowCount(nPages: number, ops: Op[]): { faults: number; frames: number } {
      // TODO: ulashilgan sahifalar to'plamini yuriting
      return { faults: 0, frames: nPages };
    }

    const ops: Op[] = [
      { who: "child", page: 0 }, { who: "child", page: 0 },
      { who: "parent", page: 0 }, { who: "parent", page: 1 }, { who: "child", page: 1 },
    ];
    console.log(cowCount(4, ops));
  solution: |
    type Op = { who: "parent" | "child"; page: number };

    function cowCount(nPages: number, ops: Op[]): { faults: number; frames: number } {
      const shared = new Set<number>();
      for (let i = 0; i < nPages; i++) shared.add(i);
      let faults = 0;
      let frames = nPages;
      for (const op of ops) {
        if (shared.has(op.page)) {
          shared.delete(op.page);
          faults++;
          frames++;
        }
      }
      return { faults, frames };
    }

    const ops: Op[] = [
      { who: "child", page: 0 }, { who: "child", page: 0 },
      { who: "parent", page: 0 }, { who: "parent", page: 1 }, { who: "child", page: 1 },
    ];
    console.log(cowCount(4, ops));
  solutionNotes: |
    - Birinchi yozuv har sahifaga bitta fault va bitta yangi frame beradi, kim yozishining ahamiyati yo'q. Ikkinchi jarayonda o'sha sahifa endi ulashilmagan: u yagona egasi va nusxasiz yoza oladi (kernelda `mapcount == 1` bo'lganda yozish ruxsati qayta beriladi).
    - Shuning uchun ikkala jarayon ham bir sahifaga yozsa, jami faqat bitta fault va bitta qo'shimcha frame.
    - Yozilmagan sahifalar hech qachon nusxalanmaydi: `frames` faqat yozilgan noyob sahifalar soniga oshadi.
    - `who` bu modelda natijaga ta'sir qilmaydi, lekin real tizimda fault yozuvchi jarayon nomidan hisoblanadi (`minflt`).
  checklist:
    - "Dastlab hamma sahifa ulashilgan (`Set`)"
    - "Ulashilgan sahifaga yozuv: fault va frame +1, sahifa ulashilmagan deb belgilanadi"
    - "Ulashilmagan sahifaga yozuv fault bermaydi"
    - "Natija `{ faults, frames }`, dastlab `frames = nPages`"
---

## Muammo

Redis (yoki xotirada ma'lumot saqlovchi boshqa servis) 20 GB ishlatadi. Snapshot olish uchun u `fork()` qiladi. Fork qaytguncha asosiy jarayon bir necha o'nlab millisekund to'xtaydi: so'rovlar kutadi va p99 sakraydi, garchi RAM o'smagan bo'lsa ham. Snapshot davomida esa yozuvlar ko'p bo'lgan sari jarayonlar xotirasi o'sib boradi va oxirida OOM killer keladi. Boshqa holat: Node.js servisi `child_process.spawn` bilan tashqi dastur chaqiradi va RSS katta bo'lganda har spawn bir necha o'nlab millisekund oladi. Uchinchi holat: `fork: retry: Cannot allocate memory`, garchi `free` da RAM yetarli ko'rinadi.

Uchala muammoning manbai bitta mexanizm: **copy-on-write** (COW). `fork` jarayonning to'liq nusxasini yaratadi deyiladi, lekin 20 GB ni nusxalash soniyalar va 20 GB qo'shimcha RAM talab qilardi. Bu darsda aslida nima nusxalanishi, qachon va qanchaga tushishini real o'lchovlar bilan ko'ramiz.

## Asosiy g'oya

### Sodda fork va uning narxi

`fork()` yangi jarayon yaratadi: bola ota jarayonning xotirasi, ochiq fayllari va holatining nusxasini oladi (17 va 18-darslardagi jarayon modeli). Eng sodda realizatsiya bu: ota address space'idagi har sahifani yangi frame'ga nusxalash. Muammolar ikkita:

- **Vaqt va xotira hajmga proporsional.** 20 GB nusxa soniyalar oladi va RAM ni ikki baravar qiladi.
- **Ko'pincha behuda.** Kodning katta qismi `fork` dan darhol keyin `exec` chaqiradi (shell buyruq ishga tushiradi), exec esa butun nusxani tashlab yuboradi. Bola ko'p holatda ota xotirasining ozgina qismini yozadi yoki umuman o'qimaydi.

### Copy-on-write

Kernel sahifalarni nusxalamaydi, ularni ulashadi. Fork paytida:

1. Kernel bola uchun yangi VMA ro'yxati va yangi page table daraxtini yaratadi, ota PTE'larini nusxalaydi (38-dars).
2. Private yoziladigan sahifalarning PTE'larida **ikkala jarayon uchun ham** yozish ruxsati (R/W biti) o'chiriladi. Frame'lar bitta, har frame'ga ikkala jarayon ulangan.
3. Biror jarayon ulashilgan sahifaga yozsa, protsessor page fault beradi (ruxsat buzilishi: sahifa mavjud, lekin yozish taqiqlangan). Kernel VMA ruxsatini tekshiradi: hudud yoziladigan, demak bu COW. Kernel yangi frame ajratadi, sahifani nusxalaydi, yozuvchining PTE'sini yangi frame'ga yo'naltirib yozish ruxsatini qaytaradi va instruktsiya qayta bajariladi.
4. Ikkinchi jarayonda o'sha frame endi faqat unga ulangan: u yozganda nusxa olinmaydi, kernel faqat yozish ruxsatini qaytaradi.

```mermaid
sequenceDiagram
    participant P as "ota"
    participant K as "kernel"
    participant C as "bola"
    P->>K: "fork()"
    K->>K: "VMA va page table nusxasi, PTE'lar yozishdan himoyalangan, frame'lar bitta"
    K-->>C: "bola ishga tushdi, xotira ulashilgan"
    C->>K: "sahifaga yozish: page fault (himoyalangan)"
    K->>K: "yangi frame, nusxa, bolaning PTE'si unga, R/W yoqiladi"
    K-->>C: "instruktsiya qayta bajariladi"
    P->>P: "o'z sahifasiga yozadi: nusxa kerak emas (yagona ega)"
```

Natijada fork vaqti nusxalanadigan **jadval** hajmiga, xotira sarfi esa **keyin yoziladigan sahifalar** soniga bog'liq. Shu mexanizm Linux'da `fork` ni arzon qiladi, to'liq arzon emas.

### Real: fork vaqti hajmga bog'liq

Quyidagi C dasturi xotirani to'ldirib (`memset`, THP o'chirilgan) `fork`, `vfork` va `posix_spawn` ning ota jarayon tomonidagi vaqtini o'lchaydi (5 urinishning eng yaxshisi, mikrosoniya):

```text
     MiB    fork (us)   vfork (us) posix_spawn(us)     VmPTE kB
      16          228           48             99           76
     256         1751           67            117          556
    1024         9301           64            136         2096
    2048        19035           78            168         4148
```

`fork` vaqti hajmga deyarli chiziqli: 1024 MiB dan 2048 MiB ga o'tganda 9.3 ms dan 19 ms ga. 1 MiB ga to'g'ri keladigan vaqt 9 mikrosoniya atrofida. Bu `VmPTE` bilan mos: 2 GiB uchun jadval 4148 kB, ya'ni kernel 2 GiB ni 4 KiB li 524288 sahifa uchun PTE'larni nusxalashi kerak. `vfork` va `posix_spawn` esa hajmga deyarli bog'liq emas: 48-78 va 99-168 mikrosoniya. 16 MiB dan 2 GiB gacha 128 barobar ko'p xotira, vfork vaqti deyarli bir xil.

Bu ota jarayonning vaqti. Exec bilan birga to'liq spawn narxini Node.js misolida ko'ramiz. `strace -f` ko'rsatganidek Node'ning `child_process` Linux'da `clone` ni `CLONE_VM` bayrog'isiz (fork semantikasida) chaqiradi:

```text
[pid 16664] clone(child_stack=NULL, flags=CLONE_CHILD_CLEARTID|CLONE_CHILD_SETTID|SIGCHLD, child_tidptr=0x7f9832320b50) = 16671
[pid 16671] execve("/bin/true", ["/bin/true"], 0xc5ccd60 /* 221 vars */) = 0
```

Va `spawnSync('/bin/true')` ning eng yaxshi vaqti (7 urinish) jarayon RSS'iga qarab o'sadi:

```text
bo'sh jarayon: spawnSync('/bin/true') eng yaxshi 2547 us, RSS 45 MiB
512 MiB Buffer ushlanganda: 10799 us, RSS 558 MiB
1024 MiB Buffer ushlanganda: 21600 us, RSS 1070 MiB
2048 MiB Buffer ushlanganda: 41742 us, RSS 2094 MiB
```

Spawn 2 GiB RSS bilan 2.5 ms dan 42 ms ga o'sdi. Bu `fork` narxiga bola address space'ini `exec` paytida yo'q qilish narxi ham qo'shilgan jami.

### Real: COW xotirada

Quyidagi C dasturi 256 MiB ni to'ldiradi, fork qiladi, bola 128 MiB ga yozadi. `smaps_rollup` dan `Pss` (ulashilgan sahifalar bo'lingan holda), `Private_Dirty` va `Shared_Dirty` olinadi:

```text
fork'dan oldin:
  ota    Rss= 263896 kB  Pss= 262420 kB  Private_Dirty= 262272 kB  Shared_Dirty=      0 kB
fork'dan keyin (bola hali yozmagan):
  bola   Rss= 263288 kB  Pss= 131240 kB  Private_Dirty=     40 kB  Shared_Dirty= 262228 kB
bola 128 MiB (32768 sahifa) ga yozdi: 71.1 ms, minflt=32770, sahifa boshiga 2.17 us
  bola   Rss= 263420 kB  Pss= 196783 kB  Private_Dirty= 131112 kB  Shared_Dirty= 131156 kB
bola chiqqandan keyin:
  ota    Rss= 264152 kB  Pss= 262441 kB  Private_Dirty= 262272 kB  Shared_Dirty=      0 kB
```

- **Fork'dan keyin RSS bir xil** (263288 kB), lekin `Pss` ikki baravar kamaydi (131240 kB) va hamma sahifa `Shared_Dirty` (262228 kB): sahifalar ikkala jarayon o'rtasida ulashilgan. Haqiqiy xotira o'smadi.
- Bola 32768 ta sahifaga yozdi: 32770 minor fault, 71.1 ms, sahifa boshiga 2.17 mikrosoniya. 40-darsdagi yangi nollangan anonymous sahifa (1.2 mikrosoniya) dan qimmatroq, chunki 4 KiB nusxa ko'chiriladi.
- Yozgandan keyin bolaning `Private_Dirty` i 131112 kB (yozilgan 128 MiB), `Pss` 196783 kB: yozilgan qismi to'liq bolaniki, yozilmagan qismi hamon ulashilgan (yarmi hisoblanadi).
- Bola chiqqach ota sahifalari yana `Private_Dirty` (yagona ega): ularga yozish endi nusxa talab qilmaydi.
- `RSS` COW'ni ko'rsatmaydi, shuning uchun fork'ni kuzatishda `Pss` va `Private_Dirty` kerak (49-dars).

## Chuqurroq: qaysi mapping'lar, vfork, posix_spawn va xavflar

### COW qayerda qo'llanadi

- **Private anonymous va private file mapping'lar** (heap, stack, data, kutubxona data qismi): COW.
- **Shared mapping'lar** (`MAP_SHARED`, 41-dars): haqiqatan ulashiladi, COW yo'q. Fork'dan keyin bolaning yozuvi otaga ko'rinadi (real: `fork'dan keyin ota *x = 2`).
- **Fayl-backed read-only sahifalar** (kod): fork paytida ko'p holatda jadvalga nusxalanmaydi, bola ularni birinchi tegishda fault bilan oladi (page cache'dan). Shuning uchun fork vaqti asosan anonymous sahifalar bilan o'sadi.
- **Hugepage'lar**: THP bilan qoplangan hududga yozishda kernel PMD yozuvini bo'ladi va faqat 4 KiB sahifani nusxalaydi (39-dars). O'lchov (256 MiB THP hududi, fork'dan keyin ota yozadi):

```text
4K : fork'dan keyin ota bitta baytga yozdi: 3.9 us (AnonHugePages=0 kB), 100 ta turli 2 MiB hududga yozish o'rtacha 2.1 us
THP: fork'dan keyin ota bitta baytga yozdi: 15.1 us (AnonHugePages=55296 kB), 100 ta turli 2 MiB hududga yozish o'rtacha 8.0 us
```

THP bilan birinchi yozuv qimmatroq (8 mikrosoniya 2.1 ga qarshi), va `AnonHugePages` 262144 kB dan 55296 kB ga tushdi: 262144 - 55296 = 206848 kB, ya'ni 101 x 2048 kB: tegilgan 101 ta 2 MiB hududning har biri huge sahifa bo'lib qolmadi. Demak THP COW'ni butunlay arzonlashtirmaydi, lekin 4 KiB nusxa bilan cheklaydi; narxi huge sahifadan ayrilish.

### exec va fork'ning ajratilgani

Unix'da jarayon yaratish ikki qadam: `fork` (nusxa) va `exec` (boshqa dasturga almashish). Bu ajratish qulay (bola `fork` va `exec` orasida fd'lar, signal, cwd'ni sozlay oladi, 18-dars), lekin katta jarayon uchun ortiqcha ish: nusxalangan jadval darhol tashlanadi. COW buni arzonlashtiradi, lekin nolga tushirmaydi (yuqoridagi 19 ms).

### vfork va posix_spawn

`vfork` bolaga ota address space'ining o'zini beradi (nusxa umuman yo'q) va ota bola `exec` yoki `_exit` qilgunicha to'xtatiladi. Real natija:

```text
fork:  bola x=2 qildi, ota x=1
vfork: bola y=2 qildi, ota y=2
```

`vfork` da bola o'zgaruvchiga yozdi va ota buni ko'rdi. Shuning uchun `vfork` dan keyin bola faqat `exec` yoki `_exit` ni chaqirishi kerak: funksiyadan qaytish yoki boshqa chaqiruv ota stack'ini buzadi. `posix_spawn` (glibc'da `clone(CLONE_VM|CLONE_VFORK)` asosida) shu usulni xavfsiz interfeys bilan beradi: fd harakatlari va signal sozlamalari ro'yxat bilan beriladi. Yuqoridagi jadvalda uning vaqti hajmga bog'liq emas (99-168 mikrosoniya).

### Sahifalarni fork'dan chiqarish

`madvise(MADV_DONTFORK)` hududni bolaga umuman bermaydi (bolada u hudud yo'q). `MADV_WIPEONFORK` bolaga nol bilan to'ldirilgan hudud beradi (kriptografik kalitlar, RNG holati va boshqa sirlar fork'ni kesib o'tmasligi uchun). Real natija:

```text
bola WIPEONFORK hududda w[0]=0
ota w[0]=7
```

Bola ota yozgan `7` ni ko'rmadi, nol oldi; ota o'z qiymatini saqlab qoldi. Fork qiluvchi serverlar (prefork modeli) uchun foydali.

### Ko'p oqimli jarayonda fork

Fork'dan keyin bolada faqat fork'ni chaqirgan oqim qoladi. Boshqa oqim lock ushlab turgan bo'lsa (masalan `malloc` ichida), bolada u lock hech qachon ochilmaydi. Shuning uchun ko'p oqimli dasturda `fork` dan keyin bola faqat async-signal-safe funksiyalarni chaqirishi (aslida darhol `exec`) kerak. Node.js bu masalani libuv ichida hal qiladi: fork va exec o'rtasida faqat oddiy system call'lar.

### fork va overcommit

Private yoziladigan sahifalar fork'da bola uchun ham "va'da qilinadi": `vm.overcommit_memory = 2` da kernel fork'ni `CommitLimit` bo'yicha tekshiradi va oshsa `ENOMEM` beradi (48-dars). Hatto bola hech narsa yozmasa ham. Shu sababli katta xotirali fork qiluvchi servislar (Redis) uchun `overcommit_memory = 1` tavsiya etiladi.

## Misol: COW va fork modelda

Birinchi blok `os.mm.System` bilan fork'dan keyin ulashishni va COW fault'larini ko'rsatadi. Ota 100 sahifaga yozadi, fork qiladi. Bola 30 sahifaga yozadi, keyin ota 10 ta ulashilgan va 10 ta bola allaqachon nusxalagan sahifaga yozadi.

```os run
const sys = new os.mm.System({ ram: 1000, swap: 0 });
const parent = sys.spawn("redis");
const heap = parent.mmap(100, { name: "heap" })!;
parent.touch(heap, 0, 100, { write: true });
const rows: Record<string, string | number>[] = [];
const snap = (qadam: string, ...ps: typeof parent[]) => {
  for (const p of ps) {
    const s = p.status();
    rows.push({ qadam, jarayon: p.name, RSS: s.VmRSS, Pss: s.Pss, minflt: s.minflt, "frame'lar (AnonPages)": sys.meminfo().AnonPages });
  }
};
snap("fork'dan oldin", parent);
const child = parent.fork("redis-child")!;
snap("fork'dan keyin", parent, child);
child.touch(child.regions[0], 0, 30, { write: true });
snap("bola 30 sahifa yozdi", parent, child);
parent.touch(heap, 0, 10, { write: true });
parent.touch(heap, 30, 10, { write: true });
snap("ota 0-9 va 30-39 yozdi", parent, child);
os.table(rows);
```

```text
 qadam                  | jarayon     | RSS | Pss | minflt | frame'lar (AnonPages)
------------------------+-------------+-----+-----+--------+-----------------------
 fork'dan oldin         | redis       | 400 | 400 | 100    | 400
 fork'dan keyin         | redis       | 400 | 200 | 100    | 400
 fork'dan keyin         | redis-child | 400 | 200 | 0      | 400
 bola 30 sahifa yozdi   | redis       | 400 | 260 | 100    | 520
 bola 30 sahifa yozdi   | redis-child | 400 | 260 | 30     | 520
 ota 0-9 va 30-39 yozdi | redis       | 400 | 280 | 110    | 560
 ota 0-9 va 30-39 yozdi | redis-child | 400 | 280 | 30     | 560
```

Fork'dan keyin RSS ikkala jarayonda 400 kB (100 sahifa), `Pss` esa 200 kB: ulashish. Frame'lar soni (`AnonPages`) hali 400 kB, ya'ni 100 sahifa. Bola 30 sahifaga yozdi: 30 minor fault, frame'lar 130 sahifaga chiqdi. Ota ulashilmagan 0-9 sahifalarga yozganda fault bermadi (u endi yagona ega: bola ularni allaqachon nusxalagan), ulashilgan 30-39 sahifalar uchun esa 10 ta COW fault oldi va frame'lar 140 ga yetdi. Jami nusxalangan sahifalar 30 + 10 = 40, qolgan 60 sahifa hamon ulashilgan. Bu COW'ning asosiy xossasi: xotira sarfi yozilgan sahifalar soniga bog'liq, hajmga emas.

Ikkinchi blok fork'ni strict overcommit (`vm.overcommit_memory = 2`) rejimida sinaydi. RAM 1000 sahifa, `overcommitRatio` 50: CommitLimit 500 sahifa. Ota 300 sahifa private yoziladigan xotira oladi (commit 300). Fork bola uchun yana 300 talab qiladi: 600 > 500, shuning uchun fork rad etiladi.

```os run
const strict = new os.mm.System({ ram: 1000, swap: 0, overcommit: 2, overcommitRatio: 50 });
const p = strict.spawn("redis");
p.mmap(300, { name: "dataset" });
console.log("CommitLimit", strict.meminfo().CommitLimit, "kB, Committed_AS", strict.meminfo().Committed_AS, "kB");
const c = p.fork("child");
console.log("fork natijasi:", c === null ? "null (ENOMEM)" : "ok");
console.log(strict.logs.join("\n"));

const loose = new os.mm.System({ ram: 1000, swap: 0, overcommit: 0 });
const q = loose.spawn("redis");
q.mmap(300, { name: "dataset" });
console.log("overcommit 0:", loose.spawn && q.fork("child") ? "fork ok" : "fork rad");
```

```text
CommitLimit 2000 kB, Committed_AS 1200 kB
fork natijasi: null (ENOMEM)
fork(redis): ENOMEM (Committed_AS 300 + 300 > CommitLimit 500)
overcommit 0: fork ok
```

Strict rejimda fork `ENOMEM` bilan tugadi: log sababni ko'rsatadi (`Committed_AS 300 + 300 > CommitLimit 500`, kBda 1200 + 1200 > 2000). Heuristic rejimda (default) fork o'tdi. Real Linux'da ham aynan shu: `fork` `Cannot allocate memory` bilan tugaydi, RAM esa bo'sh bo'lishi mumkin.

Uchinchi blok yuqoridagi real o'lchovlarga (C dasturi, 16-2048 MiB) eng kichik kvadratlar bo'yicha chiziq o'tkazib, katta jarayonlar uchun fork vaqtini ekstrapolyatsiya qiladi. Bu hisob, o'lchov emas: haqiqiy qiymat protsessor, xotira turi va THP'ga bog'liq.

```os run
const pts: [number, number][] = [[16, 228], [256, 1751], [1024, 9301], [2048, 19035]];
const n = pts.length;
const sx = pts.reduce((a, p) => a + p[0], 0), sy = pts.reduce((a, p) => a + p[1], 0);
const sxx = pts.reduce((a, p) => a + p[0] * p[0], 0), sxy = pts.reduce((a, p) => a + p[0] * p[1], 0);
const slope = (n * sxy - sx * sy) / (n * sxx - sx * sx);
const icpt = (sy - slope * sx) / n;
console.log("eng kichik kvadratlar: fork_us = " + icpt.toFixed(0) + " + " + slope.toFixed(2) + " * MiB");
os.table([8, 20, 32].map((gib) => ({
  "xotira (GiB)": gib,
  "fork, ms (ekstrapolyatsiya)": Math.round((icpt + slope * gib * 1024) / 1000),
  "vfork yoki posix_spawn": "48-168 us (o'lchangan), hajmga deyarli bog'liq emas",
})));
```

```text
eng kichik kvadratlar: fork_us = -277 + 9.40 * MiB
 xotira (GiB) | fork, ms (ekstrapolyatsiya) | vfork yoki posix_spawn
--------------+-----------------------------+-----------------------------------------------------
 8            | 77                          | 48-168 us (o'lchangan), hajmga deyarli bog'liq emas
 20           | 192                         | 48-168 us (o'lchangan), hajmga deyarli bog'liq emas
 32           | 308                         | 48-168 us (o'lchangan), hajmga deyarli bog'liq emas
```

Qiymatlar real jarayonlar uchun emas, shu mashinadagi 16-2048 MiB nuqtalari chizig'ini davom ettirish: 20 GiB uchun 192 ms atrofida to'xtash chiqadi, bu fork qiladigan katta servislarda p99 sakrashining ko'rinadigan sababi bo'la oladi. Chiziq shu VM'da (THP madvise rejimida) olingan; boshqa mashinada koeffitsiyent boshqacha bo'ladi, shuning uchun o'z mashinangizda o'lchang.

### Mashq: COW sanash

```os run
type Op = { who: "parent" | "child"; page: number };

function cowCount(nPages: number, ops: Op[]): { faults: number; frames: number } {
  // TODO: ulashilgan sahifalar to'plamini yuriting
  return { faults: 0, frames: nPages };
}

const ops: Op[] = [
  { who: "child", page: 0 }, { who: "child", page: 0 },
  { who: "parent", page: 0 }, { who: "parent", page: 1 }, { who: "child", page: 1 },
];
console.log(cowCount(4, ops));
```

```os test
const w = (who: "parent" | "child", page: number): Op => ({ who, page });
check("yozuvsiz: fault yo'q, frame'lar o'zgarmaydi", () => { const r = cowCount(10, []); return r.faults === 0 && r.frames === 10; });
check("bir sahifaga takror yozuv: 1 fault", () => cowCount(5, [w("child", 2), w("child", 2), w("child", 2)]).faults === 1);
check("ikkala jarayon bir sahifaga yozsa: baribir 1 fault", () => { const r = cowCount(5, [w("child", 3), w("parent", 3)]); return r.faults === 1 && r.frames === 6; });
check("turli sahifalar: har biriga bittadan", () => cowCount(8, [w("child", 0), w("parent", 1), w("child", 2), w("parent", 3)]).faults === 4);
check("namunaviy ketma-ketlik: 2 fault, 6 frame", () => { const r = cowCount(4, [w("child", 0), w("child", 0), w("parent", 0), w("parent", 1), w("child", 1)]); return r.faults === 2 && r.frames === 6; });
check("hamma sahifa yozilsa frame'lar ikki baravar", () => cowCount(6, Array.from({ length: 6 }, (_, i) => w("child", i))).frames === 12);
```

## Qachon qo'llamaslik kerak

- **Katta, tez-tez fork qiluvchi jarayondan spawn qilmang.** Har `child_process.spawn` RSS'ga proporsional narx to'laydi (2 GiB da 42 ms). Alohida kichik "spawner" jarayoni (yoki `posix_spawn` ishlatuvchi yordamchi) ishni arzonlashtiradi.
- **Snapshot paytida yozuv ko'p bo'lsa fork ishonchli emas.** Har yozilgan sahifa yangi frame oladi: eng yomon holatda xotira ikki baravar bo'ladi (Redis'da `BGSAVE` paytida OOM). `vm.overcommit_memory = 1`, yetarli zaxira RAM va yozuv oqimini kuzatish kerak.
- **vfork'ni to'g'ridan-to'g'ri ishlatmang.** Kichik xato ota stack'ini buzadi. Kerak bo'lsa `posix_spawn`.
- **COW'ga haddan tashqari tayanmang.** Fork'dan keyin ham ota va bola uzoq vaqt ishlasa, ulashish tezda yo'qoladi. Prefork serverlar (Gunicorn, Nginx worker'lar) ko'p ulashadi, chunki o'qiladigan ma'lumot yozilmaydi; Python'da reference counting sahifalarni "yozadi" va COW'ni buzadi.
- **THP + fork tavsiyasi.** Katta fork qiluvchi servislar uchun THP'ni o'lchang: bo'linish va huge sahifa yo'qolishi bor (yuqoridagi o'lchov).
- **Sirlar fork'ni kesib o'tadi.** Bola ota xotirasini ko'radi (kalitlar, RNG holati). `MADV_WIPEONFORK` yoki `exec` ishlating.

## Production'da

- `perf stat -e page-faults <buyruq>` yoki `pidstat -r`: `minflt/s`. Snapshot paytida ota va bola jarayonlarning `minflt` o'sishi COW ko'lamini ko'rsatadi.
- `grep -E 'Rss|Pss|Private_Dirty|Shared_Dirty' /proc/<pid>/smaps_rollup`: ulashish. Fork'dan keyin `Shared_Dirty` katta, bola yozgan sari `Private_Dirty` o'sadi.
- `redis-cli info stats` dagi `latest_fork_usec`: fork vaqti (mikrosoniya). Hajmga proporsional o'sishini kuzating. Boshqa servislarda `strace -T -e trace=clone,clone3,fork,vfork` fork davomiyligini beradi.
- `sysctl vm.overcommit_memory`: strict (2) rejimda fork ENOMEM berishi mumkin.
- `strace -f -e trace=clone,clone3,execve <buyruq>`: dastur qanday jarayon yaratayotganini (CLONE_VM bor yoki yo'qligi) ko'rsatadi.
- `grep -E 'VmPTE|VmRSS' /proc/<pid>/status`: jarayon jadvali hajmi fork narxining baholovchisi.

## Xulosa

- `fork` xotirani nusxalamaydi: VMA va page table'larni nusxalab, private sahifalarni yozishdan himoyalab ulashadi; nusxa birinchi yozuvda page fault ichida olinadi (copy-on-write).
- Fork vaqti xotira hajmiga chiziqli (bu mashinada 2 GiB uchun 19 ms), xotira sarfi esa keyin yoziladigan sahifalar soniga bog'liq.
- RSS fork'dan keyin o'zgarmaydi; ulashishni `Pss`, `Shared_Dirty` va `Private_Dirty` ko'rsatadi. COW fault 4 KiB nusxa tufayli oddiy fault'dan qimmatroq (2.17 va 1.2 mikrosoniya).
- `vfork` va `posix_spawn` address space'ni nusxalamaydi va vaqti hajmga deyarli bog'liq emas; Node'ning `child_process` esa fork-uslubida va RSS'ga proporsional.
- Strict overcommit'da fork `ENOMEM` berishi mumkin; THP bilan fork'dan keyin yozuv huge sahifani bo'ladi.
- Shared mapping'lar COW'ga tobe emas; sirlar `MADV_WIPEONFORK` bilan fork'dan himoyalanadi.
