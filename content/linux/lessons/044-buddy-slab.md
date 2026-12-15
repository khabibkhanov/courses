---
n: 44
slug: buddy-slab
title: "Kernel allocator: buddy va slab"
summary: "Kernel o'zi uchun xotirani qanday ajratadi: sahifa darajasida buddy allocator (order, split va merge, zone, migrate type, tashqi fragmentatsiya) va kichik obyektlar uchun slab (kmalloc o'lcham sinflari, dentry va inode cache, SReclaimable va SUnreclaim). Real /proc/buddyinfo, /proc/slabinfo va slabtop chiqishlari o'qiladi, 30 ming fayl yaratilganda slab o'sishi o'lchanadi. Laboratoriyada Buddy bloklarni bo'lib-birlashtiradi, fragmentatsiya sabab bo'sh xotira bo'la turib order-1 so'rov muvaffaqiyatsiz bo'ladi, Slab obyekt va sahifa hisobini yuritadi."
duration: 55
sources:
  - id: k-memory-allocation
    note: "kmalloc, kmem_cache, vmalloc va kvmalloc tanlovi; GFP_KERNEL va GFP_ATOMIC farqi; KMALLOC_MAX_SIZE MAX_PAGE_ORDER bilan cheklangani"
  - id: k-physical-memory
    note: "node, zone, watermark'lar, per-CPU pageset va buddy allocator free area tuzilmasi"
  - id: man-slabtop
    note: "slabtop ustunlari (OBJS, ACTIVE, USE, OBJ SIZE, SLABS, OBJ/SLAB, CACHE SIZE) va /proc/slabinfo asosida ishlashi"
  - id: love-lkd
    note: "slab layer va page allocator bo'limlari: nega kichik obyektlar uchun alohida qatlam kerak"
quiz:
  - q: "Serverda `free` 8 GB bo'sh xotira ko'rsatadi, lekin dmesg'da `page allocation failure: order:9` chiqdi. `/proc/buddyinfo` da Normal zone'ning order 0-3 ustunlarida minglab blok, order 9 va 10 ustunlarida 0 turibdi. Bu nima?"
    options:
      - "RAM yetishmayapti, sahifalar swap'ga chiqishi kerak"
      - "Kernel xotirani noto'g'ri hisoblagan, `free` yolg'on aytyapti"
      - "Tashqi fragmentatsiya: bo'sh sahifalar ko'p, lekin 2 MiB uzluksiz blok yo'q"
      - "Ichki fragmentatsiya: har blokning oxiri ishlatilmay qolgan"
    answer: 2
    explain: "Order 9 bu 512 ta uzluksiz sahifa (2 MiB). Bo'sh xotira jami katta bo'lsa ham u mayda bloklarga bo'lingan bo'lishi mumkin, shunda katta uzluksiz so'rov bajarilmaydi. Bu RAM tanqisligi emas (swap yordam bermaydi), `free` ham to'g'ri: u jami hisobni ko'rsatadi, uzluksizlikni emas. Ichki fragmentatsiya boshqa narsa: ajratilgan blok ichidagi ishlatilmagan qism."
  - q: "Buddy allocator'da order 2 (4 sahifalik) blok, boshlang'ich sahifasi 12, bo'shatildi. Birlashish uchun qaysi blok bo'sh bo'lishi kerak?"
    options:
      - "8-sahifadan boshlanadigan order 2 blok (12 XOR 4)"
      - "16-sahifadan boshlanadigan order 2 blok (12 + 4)"
      - "Istalgan qo'shni 4 sahifalik bo'sh blok"
      - "13-sahifadan boshlanadigan order 0 blok"
    answer: 0
    explain: "Buddy manzili `blok XOR 2^order` bilan topiladi: 12 XOR 4 = 8. Faqat shu juft birlashib, 8-sahifadan boshlanadigan order 3 blok beradi. 16 hizalanishni buzadi (order 3 blok 8 ga karrali joydan boshlanishi kerak), ixtiyoriy qo'shni ishlamaydi, chunki birlashgan blok o'z o'lchamiga hizalangan bo'lishi shart."
  - q: "Kechasi `find /` ishlagandan keyin `Slab: 3 GB`, `SReclaimable` esa deyarli shuncha. Monitoring 'xotira oqishi' deb signal berdi. To'g'ri baho?"
    options:
      - "Kernel oqishi: `echo 3 > /proc/sys/vm/drop_caches` har soatda bajarilsin"
      - "`vm.vfs_cache_pressure` ni 0 ga tushirib dentry cache'ni saqlab qolish kerak"
      - "Kernel yangilanishi kerak: slab hech qachon bo'shamaydi"
      - "Normal holat: dentry va inode cache qayta ishlatiladigan kesh, xotira kerak bo'lsa reclaim qilinadi"
    answer: 3
    explain: "`SReclaimable` kernel qaytarib olishi mumkin bo'lgan slab (dentry, inode). U `MemAvailable` hisobiga qisman kiradi. Ogohlantirishni `SUnreclaim` o'sishiga qo'yish kerak. `drop_caches` ni doimiy ishlatish keshni yo'qotib disk yukini oshiradi, `vfs_cache_pressure=0` esa hujjatda yozilganidek OOM'ga olib kelishi mumkin."
  - q: "`/proc/slabinfo` da `task_struct`: objsize 5952, objperslab 5, pagesperslab 8. Sahifa o'lchami 4096. Har slab'da obyektlar sig'magan qoldiq necha bayt?"
    options:
      - "0 bayt: slab obyektlarga aniq bo'linadi"
      - "3008 bayt: 8 * 4096 - 5 * 5952"
      - "5952 bayt: bitta obyektga joy qoladi"
      - "4096 bayt: bitta sahifa qoldiq bo'ladi"
    answer: 1
    explain: "Slab 8 * 4096 = 32768 bayt, ichida 5 * 5952 = 29760 bayt obyekt, qoldiq 3008 bayt (9% atrofida). Qoldiq oltinchi obyektga yetmaydi (5952 > 3008). Slab order'i shu qoldiqni kamaytirishga qarab tanlanadi: kerak bo'lsa bir necha sahifa birlashtiriladi."
  - q: "Nima uchun 64 baytlik obyekt uchun kernel buddy allocator'dan bevosita sahifa olmaydi, balki slab ishlatadi?"
    options:
      - "Buddy allocator faqat user space uchun ishlaydi"
      - "Buddy allocator 64 baytga bo'la olmaydi, chunki bloklari faqat 1 MiB dan boshlanadi"
      - "Kamida 4096 baytlik sahifa beradi: 64 baytli obyekt uchun 98% isrof bo'lardi, slab esa bitta sahifadan 64 ta obyekt kesadi"
      - "Slab tezroq, chunki disk bilan ishlaydi"
    answer: 2
    explain: "Buddy'ning eng kichik birligi sahifa (order 0, 4 KiB). 64 baytli obyektga butun sahifa berish 4032 baytni (98.4%) isrof qiladi. Slab sahifani bir xil o'lchamli obyektlarga bo'lib, bo'sh obyektlar ro'yxatini yuritadi: ajratish va bo'shatish tez, isrof minimal. Slab diskka tegmaydi, buddy esa kernel ichida ham ishlaydi."
  - q: "Kernel kodida `GFP_ATOMIC` bilan order-4 sahifa so'ralganda ba'zan muvaffaqiyatsiz bo'ladi, `GFP_KERNEL` bilan esa odatda kutib bo'lsa ham muvaffaqiyatli bo'ladi. Sabab?"
    options:
      - "`GFP_ATOMIC` faqat order 0 ni qo'llaydi"
      - "`GFP_ATOMIC` uxlay olmaydi: direct reclaim va compaction qilolmaydi, faqat zaxira sahifalardan foydalanadi"
      - "`GFP_KERNEL` zaxira sahifalardan ham foydalanadi, shuning uchun hamisha muvaffaqiyatli"
      - "`GFP_ATOMIC` user space uchun ajratadi, shuning uchun cheklangan"
    answer: 1
    explain: "Interrupt kontekstida kod uxlay olmaydi, shuning uchun allocator xotira bo'shatish yoki bo'laklarni siqish uchun kuta olmaydi va tezkor yo'lda yoki zaxirada topilmasa xato qaytaradi. `GFP_KERNEL` uxlashi va reclaim qilishi mumkin. Zaxiradan foydalanish `GFP_ATOMIC` ning xususiyati, `GFP_KERNEL` ning emas."
task:
  title: "buddyinfo tahlilchisi"
  prompt: |
    `/proc/buddyinfo` matnini tahlil qiling. `summarize(text)` har qator (zone) uchun obyekt qaytaradi: `{ node, zone, freeKb, largestOrder }`.

    - Har qator `Node <n>, zone <nom> <c0> <c1> ... <c10>` ko'rinishida: `ck` - `k` order'idagi bo'sh bloklar soni, har blok `4 * 2^k` KiB (sahifa 4 KiB).
    - `freeKb` - zone'dagi jami bo'sh xotira KiB hisobida.
    - `largestOrder` - bo'sh bloki bor eng katta order, hech bo'sh blok yo'q bo'lsa `-1`.
    - Qatorlar kirishdagi tartibda qaytadi. Bo'sh qatorlar o'tkazib yuboriladi. Ustunlar soni 11 dan farq qilishi mumkin: ularning hammasi hisobga olinadi.
  lang: ts
  starter: |
    const sample = `Node 0, zone      DMA      0      0      0      0      0      0      0      0      1      1      3
    Node 0, zone    DMA32      2      3      4      3      3      3      2      3      2      1    753
    Node 0, zone   Normal   6200   4950   2208    891    592    231     55     18     15    103    667`;

    type Row = { node: number; zone: string; freeKb: number; largestOrder: number };

    function summarize(text: string): Row[] {
      // TODO: har qatorni "Node N, zone NOM c0 c1 ..." deb ajrating.
      // freeKb = sum(ck * 4 * 2^k), largestOrder = bo'sh bloki bor eng katta k (yo'q bo'lsa -1).
      return [];
    }

    console.table(summarize(sample));
  solution: |
    const sample = `Node 0, zone      DMA      0      0      0      0      0      0      0      0      1      1      3
    Node 0, zone    DMA32      2      3      4      3      3      3      2      3      2      1    753
    Node 0, zone   Normal   6200   4950   2208    891    592    231     55     18     15    103    667`;

    type Row = { node: number; zone: string; freeKb: number; largestOrder: number };

    function summarize(text: string): Row[] {
      const rows: Row[] = [];
      for (const line of text.split("\n")) {
        const m = line.trim().match(/^Node\s+(\d+),\s+zone\s+(\S+)\s+(.*)$/);
        if (!m) continue;
        const counts = m[3].trim().split(/\s+/).map(Number);
        let freeKb = 0, largestOrder = -1;
        counts.forEach((c, k) => {
          freeKb += c * 4 * 2 ** k;
          if (c > 0) largestOrder = k;
        });
        rows.push({ node: Number(m[1]), zone: m[2], freeKb, largestOrder });
      }
      return rows;
    }

    console.table(summarize(sample));
  solutionNotes: |
    - Qatorni regex bilan bo'lamiz: zone nomi bo'shliqsiz so'z (`DMA32`, `Normal`), qolgani sonlar. Ustun sonini qat'iy 11 deb olmaymiz: `forEach` indeksi order'ning o'zi.
    - Har blok `4 * 2^k` KiB: order 10 bitta blok 4096 KiB (4 MiB). Shu sabab `DMA32` dagi 753 ta order-10 blok jami xotiraning deyarli hammasini beradi.
    - `largestOrder` bo'sh ustunlarni o'tkazib, oxirgi musbat indeksni eslab qoladi. Hammasi nol bo'lsa `-1` qoladi.
    - Bu hisob jami hajm va uzluksizlikni ajratadi: ikki zone'da `freeKb` bir xil bo'lib, `largestOrder` keskin farq qilishi mumkin. Aynan shu fragmentatsiya belgisi.
  checklist:
    - "Qator `Node N, zone NOM` bilan boshlanishi regex orqali ajratiladi"
    - "`freeKb` har order uchun `4 * 2^k` ga ko'paytirib yig'iladi"
    - "`largestOrder` bo'sh bloki bor eng katta order, yo'q bo'lsa `-1`"
    - "Bo'sh qatorlar va ustunlar soni 11 dan farq qilganda ham ishlaydi"
---

## Muammo

Node.js API servisingiz ishlayotgan serverda `free -m` 8 GB bo'sh xotira ko'rsatadi, lekin dmesg'da `page allocation failure: order:9` yozuvi chiqadi va THP yoki hugepage so'rovi bajarilmaydi. Boshqa serverda teskarisi: servis jarayonlarining RSS yig'indisi 4 GB, lekin `free` 7 GB band deydi, `top` esa bu xotirani hech bir jarayonga bog'lamaydi. Uchinchi holat: konteyner cheklovida pod'ning ichidagi jarayonlar 300 MB ishlatadi, node esa tobora kamroq xotira qoldirmoqda va sabab `find` yoki log aylantirish skriptidan keyin hosil bo'lgan millionlab fayl yozuvlari.

Uchala holatda xotira user space jarayonida emas, kernel'ning o'zida ishlatilgan yoki kernel uni uzluksiz holda topa olmayapti. Kernel ham xotira so'raydi: har jarayon uchun `task_struct`, har ochiq fayl uchun `struct file`, har katalog yozuvi uchun dentry, har soket uchun buferlar. Bu darsda kernel o'z xotirasini qanday boshqarishini ko'ramiz: sahifa darajasida buddy allocator, kichik obyektlar uchun slab. Foydalanuvchi xotirasi (malloc, mmap) 36-43 darslarda ko'rilgan, ularning ostida ham aynan shu sahifa allocator turadi.

## Asosiy g'oya

### Ikki qatlam

Kernel xotira ajratishni ikki qatlamga bo'lgan:

```mermaid
flowchart TD
  K1["kmalloc(n), kmem_cache_alloc()"] --> SL["slab (SLUB): bir xil o'lchamli obyektlar"]
  SL --> BU["buddy allocator: 2^order sahifalik bloklar"]
  K2["alloc_pages(order), vmalloc()"] --> BU
  BU --> Z["zone: DMA, DMA32, Normal"]
  Z --> R["fizik RAM"]
```

Pastki qatlam - **buddy allocator**. U fizik xotirani sahifalar (x86-64 da 4 KiB) bo'yicha boshqaradi va faqat 2 ning darajasi bo'lgan o'lchamdagi bloklar beradi: `order` k bo'lsa blok 2^k ta uzluksiz sahifadan iborat. Yuqori qatlam - **slab allocator**: u buddy'dan sahifa olib, uni bir xil o'lchamli obyektlarga bo'ladi. Kernel kodi `kmalloc()` yoki `kmem_cache_alloc()` chaqiradi, to'g'ridan-to'g'ri sahifa kerak bo'lsa `alloc_pages()`.

### Buddy: bo'lish va birlashtirish

Buddy g'oyasi sodda. Xotira avval eng katta bloklarga ajratilgan. `order` 0 (bitta sahifa) so'ralganda, order 0 ro'yxati bo'sh bo'lsa, allocator eng kichik mavjud katta blokni oladi va uni ikkiga bo'ladi: bir yarmi so'rovga beriladi, ikkinchisi tegishli order ro'yxatiga qo'yiladi. Kerak bo'lsa bu qadam takrorlanadi. Bo'shatishda teskarisi: blokning **buddy**'si (xuddi shu o'lchamdagi qo'shni yarim) ham bo'sh bo'lsa, ikkalasi birlashib bitta katta blok bo'ladi va jarayon yuqoriga davom etadi.

Buddy'ni topish arzon: boshlang'ich sahifa raqami `p` va `order` k bo'lsa, buddy `p XOR 2^k` da turadi. Shu sabab blok o'z o'lchamiga hizalangan bo'ladi (order 3 blok 8 ga karrali sahifadan boshlanadi) va birlashish tekshiruvi bitta XOR va ro'yxatga qarash bilan tugaydi. Real kernel'da bu `free_area[order]` ro'yxatlari va har zone uchun alohida yuritiladi (`Documentation/mm/physical_memory.rst`).

### Zone va per-CPU ro'yxatlar

Fizik xotira zone'larga bo'lingan: `DMA` (x86'da birinchi 16 MB), `DMA32` (4 GB gacha), `Normal` va boshqalar. Zone ajratish tarixiy: eski qurilmalar faqat past manzillarga DMA qila oladi. Har zone o'z `min`, `low` va `high` watermark'lariga ega: bo'sh sahifalar `low` dan tushsa `kswapd` fon reclaim'ini boshlaydi, `min` dan tushsa so'rovchi o'zi reclaim qilishga majbur (direct reclaim). Chastotali ajratishlar uchun har CPU o'z kichik sahifa ro'yxatini (per-CPU pageset) yuritadi va markaziy buddy bilan partiyalab almashadi, shunda lock uchun kurash kamayadi.

### Slab: kichik obyektlar

Buddy eng kichik birligi 4 KiB. Kernel esa 64 baytlik `struct` ni millionlab ajratadi. Har biriga sahifa berilsa 98% isrof bo'lardi. **Slab** buddy'dan bir necha sahifalik blokni oladi (slab) va uni bir xil o'lchamli obyektlarga bo'ladi, bo'sh obyektlar ro'yxatini saqlaydi. Har obyekt turi uchun alohida **cache** bor (`dentry`, `ext4_inode_cache`, `task_struct`, `vm_area_struct`). Umumiy maqsadli `kmalloc(n)` esa `kmalloc-64`, `kmalloc-128`, `kmalloc-192`, `kmalloc-256` kabi o'lcham sinflari cache'laridan so'ralganga eng yaqin kattasini beradi. Ajratish deyarli bepul: bo'sh obyektni ro'yxatdan olish. Bundan tashqari cache'dagi obyekt "issiq" qoladi: u yaqinda ishlatilgan, uning ma'lumoti CPU keshida bo'lishi mumkin.

Bu qatlamdagi bir nechta yo'qotish manbai bor. `kmalloc(130)` 192 baytli sinfdan oladi: 62 bayt ichki isrof. Slab'ning oxirida obyektga yetmaydigan qoldiq bo'ladi. Kernel'ning hozirgi versiyalarida slab implementatsiyasi faqat SLUB (SLAB va SLOB olib tashlangan), shuning uchun `/sys/kernel/slab/<nom>/` ostida har cache'ning sozlamalari va holati turadi.

## Chuqurroq: order, fragmentatsiya va GFP

### Order'lar va chegaralar

Real mashinadagi `/proc/buddyinfo` 11 ustun beradi: order 0 dan 10 gacha. Order 10 = 1024 sahifa = 4 MiB, bu `MAX_PAGE_ORDER`. `kmalloc` ham shu chegaraga bog'liq: hujjatga ko'ra uning eng katta bloki `MAX_PAGE_ORDER` bilan mos. Undan katta yoki fizik uzluksiz bo'lishi shart bo'lmagan so'rovlar uchun `vmalloc()` (virtual uzluksiz, fizik tarqoq) va `kvmalloc()` (avval `kmalloc`, bo'lmasa `vmalloc`) bor.

Order'ning ma'nosi narx bilan bog'liq. Order 0-3 "arzon" hisoblanadi (`PAGE_ALLOC_COSTLY_ORDER` 3), ularni allocator deyarli doim topadi. Order 4 va undan katta so'rovlar uzluksizlikka bog'liq va fragmentatsiyada yiqiladi. Slab o'z order'ini cache'ning obyekt o'lchamidan tanlaydi: `dentry` uchun 0 (bitta sahifa), `ext4_inode_cache` va `task_struct` uchun 3 (sakkiz sahifa), chunki katta obyektni sig'dirish uchun ko'proq sahifa kerak.

### Tashqi fragmentatsiya, migrate type va compaction

Buddy ichki fragmentatsiyani boshqarmaydi (blok o'lchami so'ralganidan katta bo'lishi mumkin), asosiy muammo **tashqi fragmentatsiya**: bo'sh sahifalar ko'p, lekin hammasi yakka. Ketma-ket order-0 ajratishlar va tasodifiy bo'shatishlar xotirani shunday "teshik-teshik" qiladi. Kernel buni sekinlashtirish uchun sahifalarni **migrate type** bo'yicha guruhlaydi: ko'chirib bo'ladigan (`Movable`, masalan user anon sahifalar va page cache), qaytarib olinadigan (`Reclaimable`, slab'ning qaytariladigan qismi: dentry, inode cache) va ko'chmaydigan (`Unmovable`, kernel ma'lumotlari). Shunda ko'chmaydigan sahifa harakatchan hudud ichiga kirib uni buzmaydi. `/proc/pagetypeinfo` shu bo'linishni ko'rsatadi. Fragmentatsiya paydo bo'lsa **compaction** harakatchan sahifalarni bir tomonga ko'chirib, bo'sh joyni bitta blokka yig'adi (`kcompactd` fon jarayoni yoki direct compaction). Statistikasi `/proc/vmstat` da: `compact_stall`, `compact_success`, `compact_fail`.

### GFP bayroqlari

Har ajratish `GFP` bayroqlari bilan keladi va u allocator'ga qanchalik urinishni aytadi. `GFP_KERNEL` uxlashi va reclaim qilishi mumkin: kerak bo'lsa xotira bo'shatilguncha kutadi. `GFP_ATOMIC` uxlay olmaydi (interrupt kontekstida), shuning uchun faqat tezkor yo'l va zaxira sahifalar bilan ishlaydi va yuqori order'da yiqilishi mumkin. `GFP_NOWAIT` reclaim qilmaydi, faqat `kswapd`ni uyg'otishi mumkin. Dmesg'dagi `page allocation failure` ning `mode:` maydoni va `order:` qiymati ikkalasi birgalikda sababni aytadi: kutishga ruxsat yo'q edimi yoki uzluksiz blok topilmadimi.

### Slab holati: active, partial va to'liq

Slab uch holatdan birida: to'liq band, qisman band yoki bo'sh. `/proc/slabinfo` da `active_objs` ishlatilayotgan obyektlar, `num_objs` ajratilgan slab'lardagi jami joy. Ikkisining farqi cache ichidagi bo'sh joy. Bo'sh slab sahifalari buddy'ga qaytariladi, lekin qisman band slab'lar ushlab turiladi. Cache obyektlarini ajratgan jarayon o'lsa ham ularni mavjud boshqa obyektlar "qisman band" slab'da ushlab turishi mumkin. Shu sabab `rm` dan keyin slab bir zumda butunlay kichraymasligi mumkin.

## Misol: buddy va slab laboratoriyada

### Bo'lish va birlashish

64 sahifalik xotira (order 6 gacha). Bitta order-0 va bitta order-3 so'raymiz, keyin ikkalasini qaytaramiz. `info()` har order uchun bo'sh bloklar sonini beradi (`/proc/buddyinfo` ustunlari):

```os run
const b = new os.mem.Buddy({ pages: 64, maxOrder: 6 });
console.log("boshlang'ich:", b.info().join(" "), "bo'sh sahifa:", b.freePages);
const a = b.alloc(0)!;
console.log("alloc(0) ->", a, "|", b.info().join(" "));
const c = b.alloc(3)!;
console.log("alloc(3) ->", c, "|", b.info().join(" "));
console.log(b.log.join("\n"));
b.release(a);
console.log("release(a) |", b.info().join(" "));
b.release(c);
console.log("release(c) |", b.info().join(" "));
console.log(b.log.slice(-5).join("\n"));
```

```text
boshlang'ich: 0 0 0 0 0 0 1 bo'sh sahifa: 64
alloc(0) -> 0 | 1 1 1 1 1 1 0
alloc(3) -> 8 | 1 1 1 0 1 1 0
order 6 blok 0 ikkiga bo'lindi: 0 va 32
order 5 blok 0 ikkiga bo'lindi: 0 va 16
order 4 blok 0 ikkiga bo'lindi: 0 va 8
order 3 blok 0 ikkiga bo'lindi: 0 va 4
order 2 blok 0 ikkiga bo'lindi: 0 va 2
order 1 blok 0 ikkiga bo'lindi: 0 va 1
alloc(order 0) -> 0
alloc(order 3) -> 8
release(a) | 0 0 0 1 1 1 0
release(c) | 0 0 0 0 0 0 1
0 va do'sti 2 birlashdi (order 2)
0 va do'sti 4 birlashdi (order 3)
8 va do'sti 0 birlashdi (order 4)
0 va do'sti 16 birlashdi (order 5)
0 va do'sti 32 birlashdi (order 6)
```

Boshida hamma xotira bitta order-6 blok (`0 0 0 0 0 0 1`). Order-0 so'rovi uni oltita bo'lish bilan parchalaydi: 0-sahifa beriladi, qolgan yarimlar har order'da bittadan qoladi (`1 1 1 1 1 1 0`). Keyin order-3 so'rovi order 3 ro'yxatidagi 8-sahifadan boshlanadigan blokni oladi va ro'yxat bo'shaydi (`1 1 1 0 1 1 0`). Bo'shatishda `release(a)` 0 va 1 ni, keyin 0-1 va 2-3 ni, 0-3 va 4-7 ni birlashtirishga urinadi. Oxirgi qatorlarda `8 va do'sti 0 birlashdi` ko'rinadi: 8 bilan 0 order 3 da buddy, birlashgach order 4 blok bo'ladi. Oxirida hammasi yana bitta order-6 blok: bo'linish qaytariladigan.

### Fragmentatsiya: bo'sh xotira bor, blok yo'q

32 sahifani order 0 bilan ajratamiz, juft raqamlilarini qaytaramiz. Yarmi bo'sh, lekin har bo'sh sahifaning buddy'si (toq qo'shni) band:

```os run
const b = new os.mem.Buddy({ pages: 32, maxOrder: 5 });
const pages: number[] = [];
for (let i = 0; i < 32; i++) pages.push(b.alloc(0)!);
console.log("hammasi band:", b.info().join(" "));
for (const p of pages) if (p % 2 === 0) b.release(p);
console.log("16 sahifa bo'sh:", b.freePages, "| info:", b.info().join(" "));
console.log("alloc(1):", b.alloc(1));
for (const p of pages) if (p % 2 === 1) b.release(p);
console.log("hammasi qaytdi:", b.info().join(" "));
console.log("alloc(5):", b.alloc(5));
```

```text
hammasi band: 0 0 0 0 0 0
16 sahifa bo'sh: 16 | info: 16 0 0 0 0 0
alloc(1): null
hammasi qaytdi: 0 0 0 0 0 1
alloc(5): 0
```

16 sahifa bo'sh (`16 0 0 0 0 0`), lekin hammasi order 0: ikki sahifalik `alloc(1)` `null` qaytaradi. Aynan shu real serverdagi `order:9` xatosining kichik modeli. Toq sahifalar qaytgach hamma narsa tiklanadi va `alloc(5)` butun 32 sahifani oladi. Real kernel'da bunday holatda compaction ishga tushadi: u band sahifalarni ko'chirib (agar ular `Movable` bo'lsa) bo'sh joyni birlashtiradi. Modelda compaction yo'q.

### Slab obyektlari

`dentry` cache: 192 baytli obyekt, bitta sahifaga 21 ta sig'adi (4096 / 192 = 21.33). 50 ta obyekt ajratamiz, 30 tasini qaytaramiz. `kmalloc` sinflari ro'yxatini real `slabinfo` dagi sinflar (`kmalloc-8` dan `kmalloc-8k` gacha, 96 va 192 ham bor) bo'yicha tuzdik:

```os run
const s = new os.mem.Slab({ name: "dentry", objSize: 192 });
const objs = Array.from({ length: 50 }, () => s.alloc());
console.log(s.info());
for (const o of objs.slice(0, 30)) s.release(o);
console.log(s.info());
const kmalloc = (n: number) => [8, 16, 32, 64, 96, 128, 192, 256, 512, 1024, 2048, 4096].find((c) => c >= n)!;
for (const n of [50, 100, 130, 600]) console.log(`kmalloc(${n}) -> kmalloc-${kmalloc(n)}, ortiqcha: ${kmalloc(n) - n} bayt`);
```

```text
{
  "name": "dentry",
  "active_objs": 50,
  "num_objs": 63,
  "objsize": 192,
  "objperslab": 21,
  "num_slabs": 3
}
{
  "name": "dentry",
  "active_objs": 20,
  "num_objs": 63,
  "objsize": 192,
  "objperslab": 21,
  "num_slabs": 3
}
kmalloc(50) -> kmalloc-64, ortiqcha: 14 bayt
kmalloc(100) -> kmalloc-128, ortiqcha: 28 bayt
kmalloc(130) -> kmalloc-192, ortiqcha: 62 bayt
kmalloc(600) -> kmalloc-1024, ortiqcha: 424 bayt
```

50 ta obyekt uchun 3 ta slab kerak (21 + 21 + 8), jami joy 63 obyekt: 13 obyektlik "bo'sh joy" cache ichida. 30 tasi qaytgach `active_objs` 20 ga tushadi, lekin `num_slabs` 3 qoladi: model slab sahifalarini buddy'ga qaytarmaydi (real SLUB to'liq bo'sh slab'larni qaytaradi, lekin chegaralari bor). `kmalloc(130)` 192 baytli sinfga tushib 62 bayt, `kmalloc(600)` 1024 baytli sinfga tushib 424 bayt isrof qiladi: shu sabab hajmi 2 ning darajasidan ozgina katta struct'lar qimmatga tushadi.

### Real tizim: 30 ming fayl va slab o'sishi

Real mashinada dentry va inode cache'lar o'sishini o'lchadik: 30 000 bo'sh fayl yaratdik (`: > fN` sikli, `ext4`) va keyin o'chirdik. Qiymatlar `/proc/slabinfo` dan:

```bash
g() { grep -E "^(dentry|ext4_inode_cache) " /proc/slabinfo | awk '{printf "%-18s active=%s num=%s objsize=%s slabs=%s\n",$1,$2,$3,$4,$14}'; }
g
mkdir /tmp/l44 && cd /tmp/l44 && for i in $(seq 1 30000); do : > f$i; done
echo after-create; g
cd / && rm -rf /tmp/l44
echo after-rm; g
```

```text
ext4_inode_cache   active=173098 num=173101 objsize=1128 slabs=5969
dentry             active=226410 num=228018 objsize=192 slabs=10858
after-create
ext4_inode_cache   active=203116 num=203116 objsize=1128 slabs=7004
dentry             active=256368 num=256368 objsize=192 slabs=12208
after-rm
ext4_inode_cache   active=173176 num=173246 objsize=1128 slabs=5974
dentry             active=226543 num=228186 objsize=192 slabs=10866
```

`ext4_inode_cache` 30 018 ta obyekt qo'shdi (30 000 fayl va boshqa jarayonlarning yozuvlari). `slabs` 5969 dan 7004 gacha: 1035 ta slab, har biri 8 sahifa, jami 1035 * 8 * 4096 = 33.9 MB. Obyektlar bo'yicha hisob mos: 30 018 * 1128 bayt = 33.9 MB. O'chirilgandan keyin inode va dentry obyektlari qaytdi va slab'lar soni 5974 ga tushdi. Aytmoqchi bo'lganimiz: 30 ming bo'sh fayl 34 MB inode va 6 MB dentry xotirasi oladi, bu hech bir jarayonning RSS'ida ko'rinmaydi.

### slabtop va buddyinfo

Hozirgi holat `slabtop -o -s c` bilan (hajm bo'yicha tartiblangan):

```bash
slabtop -o -s c | head -14
```

```text
 Active / Total Objects (% used)    : 1097352 / 1110075 (98.9%)
 Active / Total Slabs (% used)      : 27588 / 27588 (100.0%)
 Active / Total Caches (% used)     : 133 / 226 (58.8%)
 Active / Total Size (% used)       : 290995.84K / 294513.48K (98.8%)
 Minimum / Average / Maximum Object : 0.01K / 0.26K / 8.00K

  OBJS ACTIVE  USE OBJ SIZE  SLABS OBJ/SLAB CACHE SIZE NAME                   
173101 173098  99%    1.10K   5969       29    191008K ext4_inode_cache       
228018 226338  99%    0.19K  10858       21     43432K dentry                 
330888 330882  99%    0.04K   3244      102     12976K extent_status          
181120 179425  99%    0.03K   1415      128      5660K lsm_inode_cache        
 47736  47736 100%    0.10K   1224       39      4896K buffer_head            
  8456   8433  99%    0.57K    302       28      4832K radix_tree_node        
  4669   4617  98%    0.68K    203       23      3248K proc_inode_cache       
```

Slab hajmining (jami 291 MB) asosiy qismi `ext4_inode_cache` va `dentry` da: bu 16 GB RAMli mashinada 191 MB va 43 MB. `USE` ustunidagi 99% esa shu cache'dagi obyektlarning qanchasi band ekanini bildiradi. `OBJ/SLAB` ustuni `objperslab`, `OBJ SIZE` obyekt o'lchami. Ustun nomlari `slabinfo(5)` dagi maydonlarga mos.

`/proc/buddyinfo` esa bu muhitda:

```bash
cat /proc/buddyinfo
```

```text
Node 0, zone      DMA      0      0      0      0      0      0      0      0      1      1      3 
Node 0, zone    DMA32      2      3      4      3      3      3      2      3      2      1    753 
Node 0, zone   Normal   6200   4950   2208    891    592    231     55     18     15    103    667 
```

11 ustun: order 0 dan 10 gacha. `DMA32` da deyarli hamma xotira order-10 bloklarda (753 ta, 4 MiB dan, jami 3 GiB atrofida), ya'ni fragmentatsiya yo'q. `Normal` da esa orqada minglab yakka sahifalar bor, lekin order 9-10 ustunlarida hali yuzlab blok. Bu muhitda 1 GiB anonim xotirani (Python `mmap`, har sahifaga yozib) band qilganimizda `Normal` zone'dagi order-9 bloklar 93 dan 0 gacha, order-10 bloklar 666 dan 470 gacha kamaydi, order 0 ustuni 7179 dan 4875 gacha: ajratish yirik bloklarni bo'lib oldi.

### Mashq: buddyinfo tahlilchisi

Yuqoridagi `buddyinfo` matnini o'qib, har zone uchun jami bo'sh xotirani va eng katta bo'sh blok order'ini topadigan funksiyani yozing. Jami hajm fragmentatsiyani ko'rsatmaydi, uni `largestOrder` ko'rsatadi.

```os run
const sample = `Node 0, zone      DMA      0      0      0      0      0      0      0      0      1      1      3
Node 0, zone    DMA32      2      3      4      3      3      3      2      3      2      1    753
Node 0, zone   Normal   6200   4950   2208    891    592    231     55     18     15    103    667`;

type Row = { node: number; zone: string; freeKb: number; largestOrder: number };

function summarize(text: string): Row[] {
  // TODO: har qatorni "Node N, zone NOM c0 c1 ..." deb ajrating.
  // freeKb = sum(ck * 4 * 2^k), largestOrder = bo'sh bloki bor eng katta k (yo'q bo'lsa -1).
  return [];
}

console.table(summarize(sample));
```

```os test
check("uch zone qaytadi", () => summarize(sample).length === 3);
check("DMA freeKb 15360", () => summarize(sample)[0].freeKb === 15360);
check("DMA32 freeKb 3091200", () => summarize(sample)[1].freeKb === 3091200);
check("Normal eng katta order 10", () => summarize(sample)[2].largestOrder === 10);
const frag = `Node 1, zone   Normal     5     0     3     0     0     0     0     0     0     0     0

Node 1, zone      DMA     0     0     0     0     0     0     0     0     0     0     0`;
check("boshqa kirish: node, freeKb va largestOrder", () => {
  const r = summarize(frag);
  return r.length === 2 && r[0].node === 1 && r[0].freeKb === 20 + 3 * 16 && r[0].largestOrder === 2;
});
check("bo'sh zone uchun largestOrder -1", () => summarize(frag)[1].largestOrder === -1 && summarize(frag)[1].freeKb === 0);
```

## Qachon qo'llamaslik kerak

Birinchi noto'g'ri qaror: `Slab` o'sishini oqish deb qabul qilib `echo 2 > /proc/sys/vm/drop_caches` ni cron'ga qo'yish. Dentry va inode cache qayta ishlatiladi: `find`, `git status`, log aylantirish yoki ko'p fayl ochadigan har ish shu keshdan foyda ko'radi. Uni muntazam tashlash keyingi so'rovlarni diskka yuboradi va kechikishni oshiradi. Xotira kerak bo'lganda kernel o'zi `SReclaimable` ni qaytaradi.

Ikkinchisi: `vm.vfs_cache_pressure` ni qiymatini 0 yoki juda kichik qilish. Hujjatga ko'ra 0 da kernel dentry va inode'larni xotira yetishmaganda ham qaytarib olmaydi, bu OOM'ga olib kelishi mumkin. Aksincha, juda katta qiymat reclaim kodini ko'p lock olishga majbur qiladi va unumdorlikni pasaytiradi. Default 100 bu mashinada ham shunday.

Uchinchisi: fragmentatsiyani "hamma xotirani ishlatish" bilan hal qilishga urinish. Order 9 xatosi RAM yetishmovchiligi emas, shuning uchun swap yoki ko'proq RAM ko'pincha yordam bermaydi. Yechim: kerak bo'lmasa katta uzluksiz ajratishdan voz kechish, THP'ni `madvise` rejimida ushlash (39-darsda), vaqti-vaqti bilan emas, kernel o'zi `kcompactd` bilan boshqarishi uchun `vm.min_free_kbytes` ni yetarli saqlash. Bu qiymatni ixtiyoriy oshirish ham zarar: zone'larning `min`, `low`, `high` watermark'lari uning asosida hisoblanadi va bo'sh turishi shart bo'lgan xotirani oshiradi.

To'rtinchisi: `slab` va buddy'ni user space'ga o'tkazib o'ylash. `malloc` (43-dars) bu qatlamlarni ishlatmaydi: u `brk` va `mmap` orqali kernel'dan sahifa oladi, kernel esa ularni page fault paytida buddy'dan beradi. Slab faqat kernel ichki obyektlari uchun.

## Production'da

- Jami kernel xotirasi: `grep -E 'Slab|SReclaimable|SUnreclaim|KernelStack|PageTables' /proc/meminfo`. Ogohlantirishni `SUnreclaim` o'sishiga yoki `Slab` ning RAM'ga nisbatan keskin ulushiga qo'ying, `SReclaimable` ga emas.
- Qaysi cache o'sdi: `slabtop -o -s c` (hajm bo'yicha). `dentry` va `*_inode_cache` odatda fayl ishlari, `kmalloc-*`, `skbuff_head_cache`, `sock_inode_cache` esa tarmoq yoki kernel modul oqishiga ishora qilishi mumkin. Vaqt bo'yicha tendensiya uchun ikki marta `/proc/slabinfo` ni oling va ayiring.
- Fragmentatsiya: `cat /proc/buddyinfo` da yuqori order'lar (9, 10) nolga yaqin va jami bo'sh xotira katta bo'lsa tashqi fragmentatsiya. `/proc/vmstat` da `compact_stall` va `compact_fail` o'sishi compaction'ga bosim belgisi. `dmesg | grep "page allocation failure"` da `order` va `mode`.
- Reclaim bosimi: `/proc/vmstat` dagi `allocstall_*` (direct reclaim) va `pgscan_direct` o'sishi jarayonlar o'zi xotira bo'shatayotganini bildiradi. Bu muhitda hozir `allocstall_normal` 0 va `compact_stall` 0.
- Konteynerlarda cgroup `memory.max` kernel xotirasini (slab, soket buferlari) ham hisoblaydi, shuning uchun juda ko'p fayl ochadigan pod'ning limiti `RSS` dan oldin tugashi mumkin (48 va 50-darslarda).

## Xulosa

- Kernel xotirani ikki qatlamda boshqaradi: buddy sahifa bloklarini (2^order sahifa) beradi, slab shu sahifalardan bir xil o'lchamli obyektlar kesadi.
- Buddy bo'lish va birlashtirish bilan ishlaydi, juft blok manzili `p XOR 2^order`. Tashqi fragmentatsiya bo'sh xotira bor bo'lsa ham yuqori order so'rovlarni yiqitadi, belgisi `/proc/buddyinfo` da yuqori ustunlar nolligi.
- `GFP_KERNEL` kutishi va reclaim qilishi mumkin, `GFP_ATOMIC` kuta olmaydi. `page allocation failure` da `order` va `mode` ni birga o'qing.
- Slab cache'lar (`dentry`, `ext4_inode_cache`, `task_struct`, `kmalloc-*`) `/proc/slabinfo` va `slabtop` da ko'rinadi. Isrof manbalari: kmalloc o'lcham sinfi va slab oxiridagi qoldiq.
- `SReclaimable` kesh, `SUnreclaim` o'sishi tashvishli. `drop_caches` ni cron'ga qo'ymang, `vfs_cache_pressure` ni 0 qilmang.
- Kernel xotirasi hech bir jarayonning RSS'ida ko'rinmaydi: node'dagi "yo'qolgan" xotirani `/proc/meminfo` ning `Slab`, `PageTables`, `KernelStack` maydonlaridan qidiring.
