---
n: 37
slug: virtual-memory
title: "Virtual memory: page, frame va nega kerak"
summary: "Virtual memory nima uchun ixtiro qilingan va u qanday ishlaydi: virtual page va fizik frame, page table, MMU va tarjima. Real C dasturi /proc/self/pagemap orqali fork'dan keyin bir xil virtual manzil ikki xil fizik frame'ga aylanishini ko'rsatadi, 4 GiB mmap esa VmSize bilan VmRSS orasidagi farqni (demand paging) isbotlaydi. Himoya, soddalik, lazy allocation, sharing va overcommit foydalari, narxi (tarjima, page fault, page table xotirasi) va noto'g'ri tasavvurlar. Laboratoriyada ikki address space, tarjima va yetishmayotgan sahifalar modellanadi."
duration: 55
sources:
  - id: ostep
    note: "address space abstraktsiyasi, tarjima mexanizmi (base-bounds dan paging gacha) va demand paging g'oyasi"
  - id: k-mm-concepts
    note: "Virtual Memory Primer: page frame, page table ierarxiyasi, demand paging, huge page, page cache va anonymous memory"
  - id: drepper-memory
    note: "virtual manzil tarjimasi va uning xotira ierarxiyasidagi narxi"
quiz:
  - q: "Ikkita Node.js jarayoni ishlamoqda. Birining `/proc/<pid>/maps` ida `0x7f0000400000` manzilda `rw-p` hudud bor, ikkinchisida ham xuddi shu manzil. Birinchisi u yerga `111` yozdi. Ikkinchisi o'sha manzildan nimani o'qiydi?"
    options:
      - "111, chunki manzil bir xil"
      - "Ikkinchining o'z page table'iga bog'liq: u o'z frame'ini ko'radi, birinchining yozuvi unga ko'rinmaydi"
      - "SIGSEGV, chunki bir manzilni ikki jarayon ishlata olmaydi"
      - "Har doim 0, kernel manzilni tozalaydi"
    answer: 1
    explain: "Virtual manzil faqat o'z address space ichida ma'noga ega. Har jarayonning o'z page table'i bor, bir xil virtual manzil turli (yoki umuman bog'lanmagan) fizik frame'larga tushadi. Birinchi variant virtual manzilni global deb o'ylaydi, uchinchi variant esa ikkala jarayon ham o'z xaritasida bu manzilga ega bo'lishi mumkinligini unutadi. 0 qiymat faqat yangi anonymous sahifa uchun, va u ham o'sha jarayon uchun."
  - q: "`mmap` 4 GiB anonymous hudud olgandan keyin `VmSize` 4 GiB ga o'sdi, `VmRSS` deyarli o'zgarmadi. 100 MiB ga `memset` qilingach `VmRSS` ~100 MiB ga chiqdi. Bu nima ko'rsatadi?"
    options:
      - "mmap xotirani darhol ajratadi, RSS hisobi kechikadi"
      - "Kernel 4 GiB ni swap'ga yozib qo'ydi"
      - "mmap faqat manzillar oralig'ini (VMA) rasmiylashtiradi; RAM frame'i birinchi murojaatda, page fault ichida beriladi (demand paging)"
      - "memset RSS'ni noto'g'ri sanaydi"
    answer: 2
    explain: "mmap VMA yaratadi, page table yozuvlari esa bo'sh qoladi. Birinchi yozuvda protsessor page fault beradi va kernel nollangan frame ajratib bog'laydi. Shuning uchun faqat tegilgan sahifalar RSS'ga kiradi. Swap tizimda yo'q edi; mmap'ning o'zi ajratmaydi, RSS esa to'g'ri hisoblanadi."
  - q: "Konteyner 2 GiB RAM bilan ishlaydi. Jarayon `malloc(8 GiB)` chaqirdi va u muvaffaqiyatli qaytdi (overcommit `0` rejimi). Eng to'g'ri izoh?"
    options:
      - "malloc faqat virtual manzillar oralig'ini beradi; frame'lar tegilganda ajratiladi, haqiqiy yetishmovchilik keyin (page fault paytida) OOM killer bilan oshkor bo'ladi"
      - "Kernel malloc'ni rad qilishi kerak edi, bu xato"
      - "Tizim 8 GiB ni haqiqatan ajratdi va swap'ga yozdi"
      - "Konteyner limiti virtual manzil bo'yicha tekshiriladi, shuning uchun 8 GiB ruxsat etilgan"
    answer: 0
    explain: "Heuristic overcommit (48-dars) faqat ko'rinib turgan absurd so'rovlarni rad qiladi. Frame'lar sahifalar tegilganda ajratiladi, shuning uchun muvaffaqiyatli malloc xotira borligini kafolatlamaydi: yetishmovchilik keyinroq OOM yoki cgroup limiti sifatida chiqadi. cgroup limiti RSS va page cache sahifalarini sanaydi, virtual hajmni emas."
  - q: "`fork()` dan keyin bola jarayon sahifaga yozdi. Real `pagemap` chiqishida yozishdan oldin ota va bola PFN'i bir xil (`0x1ca7ae`), keyin bolada `0x24617f` bo'ldi. Nima bo'ldi?"
    options:
      - "Bola sahifani boshqa virtual manzilga ko'chirdi"
      - "Kernel sahifani yozishdan oldin ikki jarayon o'rtasida bitta frame sifatida ulashgan; yozishda bola uchun nusxa olib, uning page table'i yangi frame'ga yo'naltirildi"
      - "Ota jarayon sahifani boy berdi"
      - "PFN har o'qishda tasodifiy o'zgaradi"
    answer: 1
    explain: "Virtual manzil o'zgarmadi (ikkala chiqishda bir xil), faqat uning ostidagi frame o'zgardi. Bu copy-on-write (42-dars): fork nusxa olmaydi, yozish paytida nusxa oladi. Ota o'z frame'ini saqlab qoldi (qiymat 111), PFN tasodifiy emas."
  - q: "Quyidagilardan qaysi biri virtual memory tizimining ASOSIY foydasi emas?"
    options:
      - "Jarayonlarni bir-biridan himoya qilish"
      - "Har dasturga bir xil, uzluksiz ko'rinadigan manzillar maydoni"
      - "Faqat kerak bo'lgan sahifalarni RAM'da saqlash (demand paging) va kutubxona sahifalarini ulashish"
      - "Xotiraga murojaat tezligini oshirish: virtual manzil fizik manzildan tezroq o'qiladi"
    answer: 3
    explain: "Tarjima har murojaatga qo'shimcha ish qo'shadi, uni TLB yashiradi (39-dars), lekin tezroq qilmaydi. Qolgan uchtasi virtual memory beradigan haqiqiy foydalar: himoya, soddalik va tejamkorlik (lazy allocation, sharing)."
  - q: "Mijoz Node servisi `OOMKilled` bo'ldi, lekin `docker stats` da avvalgi soniyalarda RSS 300 MB (limit 512 MB) edi. Dasturchi: 'virtual memory ko'p edi, shuning uchun'. Tekshirish uchun qaysi o'lchov to'g'ri yo'nalish?"
    options:
      - "`VmSize` ga qarash: u limitdan katta bo'lsa OOM sababi shu"
      - "`free` dagi `buff/cache` ni nolga tushirish"
      - "cgroup `memory.current` va `memory.events` ga, shuningdek jarayonning RSS (RssAnon, RssFile) o'sishiga qarash: limit virtual hajmni emas, haqiqiy sahifalarni sanaydi"
      - "`vm.swappiness` ni oshirish"
    answer: 2
    explain: "OOM va cgroup limiti jismoniy sahifalar (anonymous va page cache) bo'yicha ishlaydi. VmSize katta bo'lishi odatiy va OOM sababi emas. Keskin sakrash RSS yoki memory.current'da, sampling oralig'ida bo'lgan bo'lishi mumkin. Cache'ni tozalash yoki swappiness bu holatni tuzatmaydi (45 va 47-darslar)."
task:
  title: "Sahifa jadvali bo'yicha tarjima"
  prompt: |
    Ikki funksiyani yozing. `translate(vaddr, pt, pageSize)` virtual manzilni fizik manzilga aylantiradi: `pt` - `Map` (virtual sahifa raqami `vpn` -> frame raqami `pfn`), `vpn = floor(vaddr / pageSize)`, `offset = vaddr % pageSize`, natija `pfn * pageSize + offset`. Sahifa jadvalda yo'q bo'lsa `null` qaytaring (page fault).

    `framesNeeded(addrs, pageSize)` - berilgan virtual manzillarga murojaat qilish uchun nechta turli sahifa (demand paging bo'yicha nechta frame) kerakligini qaytaradi. Bir sahifaga tushgan manzillar bir marta sanaladi.

    Testlar `pageSize` ning 4096 va boshqa qiymatlarida va o'zgacha jadvalda tekshiradi.
  lang: ts
  starter: |
    function translate(vaddr: number, pt: Map<number, number>, pageSize = 4096): number | null {
      // TODO: vpn va offset ni ajrating, jadvaldan pfn ni toping
      return null;
    }

    function framesNeeded(addrs: number[], pageSize = 4096): number {
      // TODO: nechta turli sahifa?
      return 0;
    }

    const pt = new Map([[0x400, 0x1ca], [0x401, 0x246]]);
    console.log(translate(0x400123, pt));
    console.log(translate(0x402000, pt));
    console.log(framesNeeded([0x400000, 0x400fff, 0x401000, 0x500000]));
  solution: |
    function translate(vaddr: number, pt: Map<number, number>, pageSize = 4096): number | null {
      const vpn = Math.floor(vaddr / pageSize);
      const offset = vaddr % pageSize;
      const pfn = pt.get(vpn);
      return pfn === undefined ? null : pfn * pageSize + offset;
    }

    function framesNeeded(addrs: number[], pageSize = 4096): number {
      return new Set(addrs.map((a) => Math.floor(a / pageSize))).size;
    }

    const pt = new Map([[0x400, 0x1ca], [0x401, 0x246]]);
    console.log(translate(0x400123, pt));
    console.log(translate(0x402000, pt));
    console.log(framesNeeded([0x400000, 0x400fff, 0x401000, 0x500000]));
  solutionNotes: |
    - Manzil ikki qismga bo'linadi: `vpn` (qaysi sahifa) va `offset` (sahifa ichida qayerda). Offset tarjimada o'zgarmaydi, faqat sahifa raqami almashadi.
    - `pfn === undefined` tekshiruvi muhim: `pfn` nol bo'lishi mumkin (nolinchi frame), `!pfn` shartida u xato fault deb sanalardi.
    - `framesNeeded` demand paging'ni ifodalaydi: RAM'ga faqat tegilgan sahifalar tushadi, shuning uchun turli `vpn` lar soni olinadi.
    - `pageSize` parametr bo'lgani uchun 2 MiB sahifa (huge page) bilan ham ishlaydi: 39-darsda aynan shu hisob TLB qamrovini o'zgartiradi.
  checklist:
    - "`vpn = floor(vaddr / pageSize)`, `offset = vaddr % pageSize`"
    - "Natija `pfn * pageSize + offset`, offset o'zgarmaydi"
    - "Jadvalda yo'q sahifa uchun `null`, `pfn = 0` esa to'g'ri tarjima"
    - "`framesNeeded` turli `vpn` larni `Set` bilan sanaydi"
---

## Muammo

Serveringizda 200 ta jarayon ishlayapti: nginx worker'lari, Node.js klasterlari, PostgreSQL backend'lari. Jismoniy RAM 16 GB. Lekin har jarayon o'z xaritasida `0x7f...` manzillarda kutubxonalarini ko'radi, har biri o'zini yagona xotira egasi deb hisoblaydi va bittasining `0x7f0000400000` manzildagi qiymati ikkinchisinikiga umuman ta'sir qilmaydi. Shu bilan birga bitta jarayon xato pointer bilan boshqasining xotirasini o'qiy olmaydi: kernel unga `SIGSEGV` beradi.

Savollar: bu qanday qilib mumkin, qaysi mexanizm manzillarni ajratib turibdi? Nega `malloc(4 GiB)` 2 GiB RAM li konteynerda muvaffaqiyatli bo'ladi va faqat keyin `OOMKilled` keladi? Nega 20 GB lik jarayonni `fork` qilish soniyaning ulushida tugaydi, 20 GB nusxa olinmaydi? Hammasining javobi bitta g'oyada: **virtual memory**, ya'ni dasturlar jismoniy xotirani emas, kernel tomonidan tarjima qilinadigan virtual manzillarni ko'radi.

## Asosiy g'oya

### Muammo: jismoniy manzillar bilan to'g'ridan-to'g'ri ishlash

Eng sodda tizimda dastur RAM manzillarini bevosita ishlatadi. Bunday tizimning to'rtta muammosi bor:

1. **Himoya yo'q.** Bir dastur xato qilib boshqasining (yoki kernelning) xotirasini buzishi mumkin.
2. **Joylashuv qattiq.** Dastur qaysi manzilga yuklanishini oldindan bilishi kerak. Ikki dastur bir manzilni kutsa, ular birga ishlay olmaydi.
3. **Uzluksizlik.** Dastur 1 GB uzluksiz maydon so'rasa-yu, RAM'da bunday bo'sh blok bo'lmasa (bo'sh joy bo'laklarga bo'linib ketgan), tizim jami xotirasi yetsa ham rad etadi.
4. **Hajm.** Dasturlar jami RAM'dan katta bo'lsa, ishlamaydi. Aslida dastur o'z xotirasining kichik qismini (working set) ishlatadi, lekin to'liq yuklash talab etiladi.

Yechim - orada tarjimani qo'yish. Dastur **virtual manzil** bilan ishlaydi, protsessorning **MMU** (memory management unit) bloki har murojaatda uni **fizik manzil**ga aylantiradi. Tarjima qoidalarini kernel yozadi: har jarayonga o'z jadvali beriladi.

### Page va frame

Tarjima bayt-baytga qilinmaydi, blok-blokka qilinadi. Virtual manzillar maydoni teng bo'laklarga, **page**'larga bo'linadi; fizik xotira shunday o'lchamdagi **frame**'larga (page frame). x86-64 da standart o'lcham 4096 bayt (`getconf PAGESIZE` buni ko'rsatadi). Virtual manzil ikki qismdan iborat:

```text
virtual manzil  = [ vpn (virtual page number) | offset (12 bit) ]
fizik manzil    = [ pfn (physical frame number) | offset (12 bit) ]
```

Tarjima faqat sahifa raqamini almashtiradi (`vpn` -> `pfn`), offset o'zgarmaydi. `vpn` -> `pfn` moslik jadvali **page table** deyiladi. Uning ichki tuzilishi (nega ko'p darajali) 38-darsda.

```mermaid
flowchart LR
    cpu["CPU: virtual manzil"] --> mmu["MMU: tarjima"]
    mmu -->|"jadvalda bor"| ram["RAM: fizik manzil"]
    mmu -->|"jadvalda yo'q yoki ruxsat yo'q"| pf["page fault: kernel hal qiladi"]
    pt["page table (har jarayonda o'zi)"] --> mmu
```

Bitta frame bir necha virtual sahifaga bog'lanishi mumkin: shu tarzda libc ning kodi barcha jarayonlarda bitta nusxada turadi. Aksincha, bir virtual sahifa umuman frame'ga bog'lanmagan bo'lishi mumkin: u hali ajratilmagan, diskda yoki swap'da.

### Virtual memory nima beradi

- **Himoya.** Jarayon faqat o'z page table'idagi sahifalarni ko'radi. Boshqasining frame'iga yetib bo'lmaydi, chunki unga bog'langan yozuv yo'q. Har yozuvda ruxsatlar ham bor (o'qish, yozish, bajarish, user yoki kernel).
- **Soddalik.** Har dastur xuddi yagona egadek bir xil manzillarni ishlatadi (36-darsdagi xarita). Linker va kompilyator manzillar to'qnashuvini o'ylamaydi.
- **Lazy allocation (demand paging).** `mmap` yoki `malloc` frame ajratmaydi. Sahifa birinchi marta tegilganda page fault bo'ladi va kernel shunda frame beradi (40-dars). Natijada kod va ma'lumotning ishlatilmaydigan qismlari RAM yemaydi.
- **Sharing.** Bir frame ko'p jarayon sahifasiga ulanadi: kutubxonalar, fork'dagi copy-on-write (42-dars), page cache dagi fayl sahifalari.
- **Overcommit.** Virtual hajm jismoniydan katta bo'lishi mumkin, chunki hamma sahifa bir vaqtda ishlatilmaydi (48-dars).

Narxi ham bor: har murojaatga tarjima qo'shiladi (uni TLB keshlab yashiradi, 39-dars), page table'larning o'zi xotira oladi, page fault'lar vaqt oladi.

### Real kuzatuv: fork'dan keyin bir manzil, ikki frame

Quyidagi C dasturi bir sahifa oladi, unga 111 yozadi, `fork` qiladi, bola 222 yozadi. Har qadamda `/proc/self/pagemap` dan sahifaning fizik frame raqamini (PFN) o'qiydi. Bu faylni root yoki `CAP_SYS_ADMIN` bilan o'qish mumkin: oddiy foydalanuvchiga PFN nol qilib ko'rsatiladi (Rowhammer sabab).

```c
static uint64_t pfn_of(void *p) {
    int fd = open("/proc/self/pagemap", O_RDONLY);
    uint64_t e = 0;
    pread(fd, &e, 8, ((uintptr_t)p / 4096) * 8);
    close(fd);
    if (!(e >> 63)) return 0;          /* 63-bit: present */
    return e & ((1ULL << 55) - 1);     /* 0..54 bitlar: PFN */
}
```

```text
[ota]   vaddr=0x7fa77259c000 qiymat=111 pfn=0x1ca7ae
[bola]  vaddr=0x7fa77259c000 qiymat=111 pfn=0x1ca7ae (yozishdan oldin)
[bola]  vaddr=0x7fa77259c000 qiymat=222 pfn=0x24617f (yozgandan keyin)
[ota]   vaddr=0x7fa77259c000 qiymat=111 pfn=0x1ca7ae
```

To'rt qatorning ma'nosi: virtual manzil hamma joyda bir xil (`0x7fa77259c000`), lekin yozuvdan oldin ota va bola bitta frame'ni ulashadi (PFN `0x1ca7ae`). Bola yozganda kernel yangi frame (`0x24617f`) ajratdi, bola jadvalini unga yo'naltirdi, ota o'z frame'ida 111 ni saqlab qoldi. Bir manzil, ikki jarayon, ikki xil qiymat: virtual memory shu degani.

### Real kuzatuv: mmap va VmSize

Ikkinchi dastur 4 GiB anonymous hudud oladi (`MAP_NORESERVE` bilan, 48-dars) va 100 MiB ga yozadi:

```text
boshida     :  VmSize=2708 kB  VmRSS=1548 kB
mmap 4 GiB  :  VmSize=4197012 kB  VmRSS=1748 kB
100 MiB yozildi:  VmSize=4197012 kB  VmRSS=104148 kB
```

`VmSize` mmap'dayoq 4 GiB ga o'sdi (4194304 kB hudud qo'shildi), `VmRSS` esa 100 MiB yozilgandan keyingina (100 MiB, ya'ni 102400 kB) ko'tarildi. Birinchi chiziqdan ikkinchisigacha RSS'ning 200 kB ga farqi dasturning o'z buferlariga tegishli: mmap sabab emas.

## Chuqurroq: tarjima va xotira hisobi

### Page table kimniki

Page table'ni kernel yozadi va o'qiydi, protsessor esa uni tarjima paytida (hardware walk) o'qiydi. Jadvalning tepasiga ko'rsatkich protsessorning maxsus registrida turadi (x86 da `CR3`). Jarayonlar almashganda kernel `CR3` ga yangi jarayonning jadvalini yozadi: shu paytdan boshlab bir xil virtual manzillar boshqa frame'larga tushadi. Kernelning o'zi ham virtual manzillar bilan ishlaydi: kernel yarmi (36-dars) barcha jadvallarda bir xil ko'rinadi.

### Qaysi sahifalar frame'ga ega

Virtual sahifa to'rt holatdan birida bo'ladi:

| Holat | Tarjima | Qachon |
| --- | --- | --- |
| Frame'ga bog'langan (present) | ishlaydi | ishlatilgan, RAM'da turibdi |
| Hali tegilmagan anonymous | page fault, nollangan frame | mmap yoki malloc'dan keyin birinchi murojaat |
| Fayl sahifasi, cache'da yo'q | page fault, diskdan o'qish | file-backed mmap, binary kodi |
| Swap'ga yozilgan | page fault, swap'dan o'qish | RAM tanqis bo'lganda (47-dars) |

Kernel har jismoniy frame uchun `struct page` yozuvi saqlaydi (qaysi jarayon sahifasiga bog'langani, nechta xaritalash borligi, dirty yoki yo'qligi). Shu orqali `kpagecount` va `pagemap` kabi interfeyslar ishlaydi.

### Nega bu ishlaydi: locality

Demand paging va kichik RAM bilan katta dasturlar ishlashi dasturlarning murojaat xususiyatiga tayanadi (OSTEP bu holatni locality deydi). Dastur odatda oz sondagi sahifalar bilan ishlaydi: shu to'plam (working set) RAM'da tursa, qolgani diskda yoki umuman yaratilmagan bo'lishi mumkin. Working set RAM'ga sig'masa, tizim doimiy page fault va swap bilan ishlaydi (thrashing, 46-dars).

### Page table xotirasi

Page table'lar ham xotira. `/proc/meminfo` da `PageTables` qatori ularning umumiy hajmini beradi; bu mashinada o'lchanganda 20400 kB chiqdi. Har jarayonning `VmPTE` maydoni uning o'z jadvalini ko'rsatadi (36-darsdagi `sleep` uchun 44 kB). Sahifalar kamayganda jadval ham kichik, katta va tarqoq xaritada kattalashadi. Bu 38-darsning asosiy mavzusi.

## Misol: ikki address space

Birinchi blok `os.vm.PageTable` bilan ikki jarayon jadvalini quradi. Ikkalasi `0x400000` virtual manzilni xaritalaydi, lekin turli frame'larga (real pagemap'dagi kabi). Jadvalga kiritilmagan sahifa (`0x401000`) fault beradi.

```os run
const A = new os.vm.PageTable();
const B = new os.vm.PageTable();
A.map(0x400000, 0x1ca7ae);
B.map(0x400000, 0x24617f);
for (const [nom, pt] of [["A", A], ["B", B]] as const) {
  const r = pt.translate(0x400123);
  console.log(nom, "0x400123 ->", r.ok ? r.paddrHex : r.fault);
}
const f = A.translate(0x401000);
console.log("A 0x401000 ->", f.ok ? f.paddrHex : f.fault, "| jadvaldagi xotira kirishlari:", f.memoryAccesses);
const w = A.translate(0x400000, { exec: true });
console.log("A 0x400000 exec ->", w.ok ? "ok" : w.fault);
```

```text
A 0x400123 -> 0x1ca7ae123
B 0x400123 -> 0x24617f123
A 0x401000 -> not-present | jadvaldagi xotira kirishlari: 4
A 0x400000 exec -> ok
```

`A` va `B` bir xil virtual manzildan turli fizik manzilga o'tdi, ikkala holatda offset `0x123` saqlandi. `0x401000` hech qachon bog'lanmagan, shuning uchun `not-present` fault: jadval yo'li to'rtala darajadan o'tadi (`memoryAccesses: 4`), chunki yuqori darajalar qo'shni `0x400000` uchun allaqachon qurilgan, lekin oxirgi darajadagi yozuv yo'q. Oxirgi qatorda sahifa `nx` bayrog'siz xaritalangan, shuning uchun bajarish ruxsat etilgan: `nx: true` bilan xaritalansa `protection` fault bo'lardi.

Ikkinchi blok butun xotira tizimi modeli (`os.mm.System`) bilan demand paging'ni ko'rsatadi: 16 MiB RAM (4096 sahifa), swap yo'q. Jarayon 2000 sahifalik (8 MiB) hudud oladi, 50 sahifasiga yozadi. Keyin RAM + swap'dan katta so'rov qiladi.

```os run
const sys = new os.mm.System({ ram: 4096, swap: 0, overcommit: 0 });
const p = sys.spawn("api");
const buf = p.mmap(2000, { name: "buf" })!;
const show = (tag: string) => {
  const s = p.status();
  console.log(tag.padEnd(16), "VmSize", s.VmSize, "kB  VmRSS", s.VmRSS, "kB  minflt", s.minflt);
};
show("mmap'dan keyin");
p.touch(buf, 0, 50, { write: true });
show("50 sahifa yozildi");
p.touch(buf, 0, 50, { write: true });
show("qayta yozildi");
const katta = p.mmap(5000, { name: "katta" });
console.log("5000 sahifa so'rovi:", katta === null ? "ENOMEM" : "ok");
console.log(sys.logs.join("\n"));
```

```text
mmap'dan keyin   VmSize 8000 kB  VmRSS 0 kB  minflt 0
50 sahifa yozildi VmSize 8000 kB  VmRSS 200 kB  minflt 50
qayta yozildi    VmSize 8000 kB  VmRSS 200 kB  minflt 50
5000 sahifa so'rovi: ENOMEM
mmap(5000 sahifa) api: ENOMEM (bitta so'rov RAM + swap dan katta)
```

`VmSize` 8000 kB (2000 sahifa), `VmRSS` esa nol edi: mmap'dan keyin hech narsa ajratilmagan. 50 sahifaga yozgandan keyin RSS 200 kB, `minflt` 50: har sahifa uchun bitta (minor) page fault. Qayta yozish yangi fault bermadi, sahifalar allaqachon frame'ga ega. Oxirgi so'rov (5000 sahifa, ya'ni 20000 kB) RAM'dan katta, model `ENOMEM` qaytardi. Real Linux'da heuristic overcommit shunga o'xshash "bir so'rov jami xotira va swap'dan katta" holatni rad etadi, lekin tekshiruv qoidalari batafsilroq (48-dars). Model esa faqat shu bitta qoidani qo'llaydi.

### Mashq: tarjima va kerakli frame'lar

```os run
function translate(vaddr: number, pt: Map<number, number>, pageSize = 4096): number | null {
  // TODO: vpn va offset ni ajrating, jadvaldan pfn ni toping
  return null;
}

function framesNeeded(addrs: number[], pageSize = 4096): number {
  // TODO: nechta turli sahifa?
  return 0;
}

const pt = new Map([[0x400, 0x1ca], [0x401, 0x246]]);
console.log(translate(0x400123, pt));
console.log(translate(0x402000, pt));
console.log(framesNeeded([0x400000, 0x400fff, 0x401000, 0x500000]));
```

```os test
const t = new Map([[0x400, 0x1ca], [0x401, 0x246]]);
check("0x400123 -> 0x1ca123", () => translate(0x400123, t) === 0x1ca123);
check("jadvalda yo'q sahifa null", () => translate(0x402000, t) === null);
check("pfn = 0 to'g'ri tarjima (fault emas)", () => translate(0x5ab, new Map([[0, 0]]), 4096) === 0x5ab);
check("boshqa sahifa o'lchami: 2 MiB", () => translate(0x200010, new Map([[1, 7]]), 0x200000) === 7 * 0x200000 + 0x10);
check("bir sahifadagi manzillar bir marta sanaladi", () => framesNeeded([0x1000, 0x1fff, 0x1004]) === 1);
check("turli sahifalar: 3 ta", () => framesNeeded([0x400000, 0x400fff, 0x401000, 0x500000]) === 3);
check("katta sahifada kamroq frame", () => framesNeeded([0, 0x1000, 0x2000, 0x3000], 0x200000) === 1);
```

## Qachon qo'llamaslik kerak

Virtual memory'ning o'zi hamma joyda yoqilgan va undan voz kechib bo'lmaydi, lekin uning ba'zi xususiyatlari muammo bo'ladi, shunga ko'ra sozlash yoki chetlab o'tish kerak bo'ladigan holatlar bor:

- **Kechikishga sezgir kod.** Page fault, ayniqsa major fault (diskdan o'qish), mikrosoniyalarni millisekundlarga aylantiradi. Real vaqt yoki past latency talab qilinadigan jarayonlar xotirasini `mlock`/`mlockall` bilan RAM'ga qotiradi va oldindan tegib chiqadi (pre-fault). Narxi: xotira swap'ga tusha olmaydi.
- **"Virtual katta, demak xotira bor" deb o'ylash.** Muvaffaqiyatli `malloc` xotira borligini kafolatlamaydi. Yetishmovchilik keyinroq, sahifa tegilganda chiqadi, ko'pincha OOM killer bilan.
- **Virtual memory'ni swap bilan adashtirish.** Swap virtual memory'ning bitta ishlatilishi (sahifani diskka chiqarish). Swap yo'q tizimda ham virtual memory ishlaydi (bu muhitda swap yo'q).
- **VSZ ni xotira iste'moli deb o'qish.** Bu 36-darsda ko'rilgan xato. Haqiqiy iste'mol RSS va PSS bilan, konteynerda cgroup hisobi bilan o'lchanadi.
- **Bir xil virtual manzilni "bir xil joy" deb bilish.** Bir xil manzil turli jarayonlarda turli ma'lumot. Jarayonlararo ma'lumot almashishda pointer yuborib bo'lmaydi: shared memory'da ham manzillar har jarayonda boshqa bo'lishi mumkin, offset yuboriladi.

## Production'da

- `grep -E 'VmSize|VmRSS|RssAnon|RssFile|VmPTE' /proc/<pid>/status`: virtual va jismoniy hajm, shuningdek jarayon page table'i hajmi.
- `grep -E 'MemTotal|MemFree|PageTables' /proc/meminfo`: butun tizim bo'yicha jami RAM va page table'lar hajmi. Minglab jarayon yoki juda katta tarqoq xaritali jarayonlarda `PageTables` sezilarli o'sadi.
- `cat /proc/sys/vm/overcommit_memory`: 0 (heuristic), 1 (har doim ruxsat), 2 (qat'iy hisob). 48-darsda tafsiloti.
- `perf stat -e page-faults,minor-faults,major-faults` yoki `/proc/<pid>/stat` dagi `minflt` va `majflt`: demand paging qancha ish qilayotganini ko'rsatadi (40-dars).
- `/proc/<pid>/pagemap` (root) virtual sahifaning PFN va holatini beradi: `page-types`, `pagemap` kabi asboblar shu faylga tayanadi. Foydalanuvchi darajasida kamdan-kam kerak, lekin sharing va COW'ni isbotlashda foydali.
- Konteyner uchun limit `memory.max` va hisob `memory.current`: ular virtual emas, jismoniy sahifalarni sanaydi (45, 48-darslar).

## Xulosa

- Virtual memory dasturga jismoniy xotira o'rniga tarjima qilinadigan manzillar maydonini beradi; tarjimani MMU qiladi, qoidalarni kernel yozadi.
- Manzil `vpn` va `offset` dan iborat; tarjima faqat `vpn` ni `pfn` ga almashtiradi, moslik jadvali - page table, har jarayonda o'ziniki.
- Foydalari: himoya, bir xil manzillar, demand paging (faqat tegilgan sahifa RAM oladi), sharing (kutubxonalar, COW), overcommit.
- Real kuzatuv: fork'dan keyin bir virtual manzil ikki frame'ga ajraladi; 4 GiB mmap `VmSize` ni oshiradi, `VmRSS` ni emas.
- Narxi: har murojaatda tarjima (TLB yashiradi), page fault'lar, page table xotirasi.
- Muvaffaqiyatli `malloc` yoki `mmap` xotira borligini bildirmaydi: yetishmovchilik sahifa tegilganda chiqadi, o'lchov esa RSS va cgroup `memory.current` bilan qilinadi.
