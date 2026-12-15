---
n: 38
slug: page-table
title: "Page table: x86-64 da ko'p darajali tarjima"
summary: "Virtual manzil fizik manzilga qanday aylanadi: x86-64 ning 4 darajali page table'i (PGD, PUD, PMD, PTE), har darajada 9 bit indeks va 12 bit offset, har jadval aynan bitta sahifa. Nega bir tekis jadval iloji yo'q va ko'p daraja xotirani qanday tejaydi, PTE bitlari (present, write, user, accessed, dirty, NX), 2 MiB va 1 GiB sahifalar, 5 darajali variant. Real C dasturi VmPTE orqali tarqoq tegish page table xotirasini 2 MiB ga oshirishini ko'rsatadi; laboratoriyada walk, jadval xotirasi va 5 darajali bo'linish hisoblanadi."
duration: 55
sources:
  - id: k-page-tables
    note: "Documentation/mm/page_tables.rst: PGD, P4D, PUD, PMD, PTE ierarxiyasi va huge sahifalar daraja o'rtasida tugashi"
  - id: intel-sdm
    note: "4 darajali paging: CR3, yozuv formati (P, R/W, U/S, A, D, PS, NX bitlari), 4 KiB, 2 MiB va 1 GiB sahifalar"
  - id: k-5level
    note: "5 darajali paging: 57 bitli virtual manzil, user manzillari default 47 bitda qoladi, yuqori manzil faqat hint orqali"
  - id: ostep
    note: "ko'p darajali page table g'oyasi va bir tekis jadvalning xotira narxi"
quiz:
  - q: "48 bitli virtual manzil, 4 KiB sahifa va 8 baytli yozuv bilan bir tekis (bitta darajali) page table har jarayon uchun qancha xotira talab qilardi?"
    options:
      - "4 KiB: bitta sahifa yetadi"
      - "2^36 ta yozuv x 8 bayt = 512 GiB, shuning uchun amaliy emas"
      - "2^48 bayt, ya'ni manzillar maydonining o'zicha"
      - "Faqat ishlatilgan sahifalar soniga proporsional, ya'ni katta emas"
    answer: 1
    explain: "48 - 12 = 36 bit sahifa raqami, ya'ni 2^36 yozuv, har biri 8 bayt: 512 GiB. Bir tekis massiv hamma yozuvni oldindan talab qiladi, ishlatilmaganlarini ham. Ko'p darajali daraxt faqat band hududlar uchun pastki jadvallarni yaratadi, shu bilan to'rtinchi variantga erishadi."
  - q: "`0x00007f12_3456_7890` manzilni 4 darajali jadvalda ajratishda eng pastki 12 bit (`0x890`) qayerga ketadi?"
    options:
      - "PGD indeksi sifatida ishlatiladi"
      - "PTE indeksi sifatida ishlatiladi"
      - "Offset: tarjimada o'zgarmaydi va frame boshiga qo'shiladi"
      - "TLB tegi sifatida saqlanadi va jadvalda ishlatilmaydi"
    answer: 2
    explain: "4 KiB sahifa ichidagi 4096 ta bayt o'rnini 12 bit belgilaydi. Qolgan 36 bit to'rtta 9-bitli indeksga bo'linadi (PGD, PUD, PMD, PTE). Offset frame boshiga qo'shilib fizik manzilni beradi."
  - q: "Bo'sh jarayon 1 GiB mmap qildi va tegmadi: `VmPTE` 48 kB. Keyin 512 ta sahifaga ketma-ket tegdi: 56 kB (+8 kB). Yana 512 ta sahifaga har 2 MiB da bittadan tegdi: 2100 kB (+2044 kB). Nega ikkinchi holatda jadval 255 barobar ko'p o'sdi?"
    options:
      - "Ikkinchi holatda page fault'lar sekinroq, shuning uchun kernel ko'proq jadval ajratadi"
      - "Har 2 MiB lik hudud o'zining PTE jadvaliga (4 KiB) muhtoj; ketma-ket 512 sahifa bitta (yoki ikkita) jadvalga sig'adi, tarqoq 512 sahifa 512 ta jadval talab qiladi"
      - "Tarqoq murojaat RSS'ni oshiradi, VmPTE esa RSS'ning ko'rinishi"
      - "Kernel tarqoq sahifalar uchun 2 MiB huge page ishlatadi"
    answer: 1
    explain: "Bitta PTE jadvali 512 yozuv (2 MiB) qamraydi va 4 KiB turadi. 512 ta alohida 2 MiB hudud 512 jadval, ya'ni 2 MiB page table beradi, ko'rilgan 2044 kB shunga mos. RSS ikkala holatda 2 MiB ga o'sdi. Huge page testda `MADV_NOHUGEPAGE` bilan o'chirilgan edi."
  - q: "PTE da `present` biti 0. Protsessor bu yozuvga murojaat qilganda nima bo'ladi va kernel yozuvning qolgan bitlarini qanday ishlatadi?"
    options:
      - "Page fault; qolgan bitlarni protsessor e'tiborsiz qoldiradi, kernel ularni o'zi xohlagan ma'lumot (masalan swap'dagi o'rin) uchun ishlatadi"
      - "Protsessor 0 qiymatni qaytaradi"
      - "Protsessor jarayonni darhol SIGKILL bilan o'ldiradi"
      - "Murojaat tezlashadi, chunki TLB'ga yozuv kiritiladi"
    answer: 0
    explain: "present = 0 bo'lsa protsessor yozuvning boshqa bitlarini ko'rmaydi va page fault chiqaradi. Kernel esa ularda sahifa swap'da turgan joyni (swap entry) saqlaydi, shu tufayli fault paytida qayerdan o'qishni biladi (47-dars)."
  - q: "Ikki jarayon bir xil 2 GiB lik shared memory mapping'ini ishlatadi va ikkalasi ham uni to'liq tegib chiqdi. Page table xotirasi bo'yicha to'g'ri xulosa?"
    options:
      - "Jadvallar ham ulashiladi, shuning uchun qo'shimcha xotira yo'q"
      - "Shared memory uchun page table kerak emas, chunki u RAM'da"
      - "Page table faqat birinchi jarayonda bo'ladi"
      - "Frame'lar bitta, lekin har jarayonning o'z page table'i bor: har biri o'z jadvallari uchun xotira sarflaydi (4 KiB sahifalarda 2 GiB uchun 4 MiB)"
    answer: 3
    explain: "Frame'lar umumiy, lekin tarjima qoidalari (PTE'lar) jarayon bo'yicha. 2 GiB / 4 KiB = 524288 sahifa x 8 bayt = 4 MiB jadval har jarayon uchun. PostgreSQL kabi ko'p backend va katta shared_buffers'li tizimlarda shuning uchun huge page tavsiya etiladi (39-dars)."
  - q: "Nega 5 darajali paging yoqilgan tizimda ham dastur odatda 47 bitdan baland manzilni ko'rmaydi?"
    options:
      - "5 darajali paging faqat kernel uchun"
      - "Protsessor yuqori bitlarni e'tiborsiz qoladi"
      - "Kernel ataylab, mavjud dasturlarni (masalan yuqori bitlarda ma'lumot saqlovchi JIT) buzmaslik uchun 47 bitdan yuqorisini faqat dastur hint bergandagina beradi"
      - "5 daraja hozircha hech qaysi protsessorda yo'q"
    answer: 2
    explain: "Hujjat bo'yicha 56 bitli user manzili mumkin, lekin kompatibillik uchun default 47 bitda qolinadi: yuqoriroq manzil `mmap` ga shu hududdan hint berilganda ajratiladi. Boshqa variantlar bu qoidaga mos kelmaydi."
task:
  title: "Page table jadvallari soni"
  prompt: |
    `tablesNeeded(addrs, levels)` funksiyasini yozing. U berilgan virtual manzillar (har biri 4 KiB sahifa) xaritalangandan keyin ko'p darajali page table'da jami nechta jadval sahifasi bo'lishini qaytaradi. Har jadval 512 yozuvli (9 bit indeks), sahifa 4096 bayt. Ildiz jadval (PGD) har doim mavjud va bitta sanaladi. `levels` - jami daraja soni (default 4: PGD, PUD, PMD, PTE).

    G'oya: `vpn = floor(addr / 4096)`. Chuqurlik `d` (1 dan `levels - 1` gacha) dagi jadvallar soni - `floor(vpn / 512^(levels - d))` ning turli qiymatlari soni. Hamma chuqurlik yig'indisiga ildizni (1) qo'shing.

    Testlar `os.vm.PageTable` ning `tables` maydoni bilan ham solishtiradi.
  lang: ts
  starter: |
    function tablesNeeded(addrs: number[], levels = 4): number {
      // TODO: ildiz + har chuqurlikdagi turli prefikslar soni
      return 1;
    }

    const dense = Array.from({ length: 512 }, (_, i) => 0x40000000 + i * 4096);
    const sparse = Array.from({ length: 512 }, (_, i) => 0x40000000 + i * 0x200000);
    console.log("zich:", tablesNeeded(dense), "tarqoq:", tablesNeeded(sparse));
  solution: |
    function tablesNeeded(addrs: number[], levels = 4): number {
      let total = 1;
      for (let d = 1; d < levels; d++) {
        const span = 512 ** (levels - d);
        total += new Set(addrs.map((a) => Math.floor(Math.floor(a / 4096) / span))).size;
      }
      return total;
    }

    const dense = Array.from({ length: 512 }, (_, i) => 0x40000000 + i * 4096);
    const sparse = Array.from({ length: 512 }, (_, i) => 0x40000000 + i * 0x200000);
    console.log("zich:", tablesNeeded(dense), "tarqoq:", tablesNeeded(sparse));
  solutionNotes: |
    - `d`-chuqurlikdagi jadval manzilning yuqori `9 * d` bitiga (sahifa raqamida: `vpn >> 9 * (levels - d)`) mos keladi. Turli prefiks - turli jadval.
    - Ildiz har doim bitta: bo'sh jarayonda ham `CR3` ko'rsatadigan PGD bor.
    - Zich xaritada pastki jadvallar to'ldiriladi (bitta PTE jadvali 512 sahifani qamraydi), tarqoq xaritada har manzil o'z PTE jadvalini talab qiladi.
    - `levels = 3` yoki `5` bilan ham ishlaydi: formula daraja soniga bog'liq emas, faqat `512 ** (levels - d)` o'zgaradi.
  checklist:
    - "`vpn = floor(addr / 4096)` olinadi"
    - "Har chuqurlik `d` uchun bo'luvchi `512 ** (levels - d)`"
    - "Turli prefikslar `Set` bilan sanaladi"
    - "Ildiz jadval (1) qo'shiladi"
---

## Muammo

Production'dagi PostgreSQL serverida 500 ta backend jarayon va 32 GB `shared_buffers`. `free -m` da band xotira kutilgandan ancha katta, `/proc/meminfo` da esa `PageTables:` qatori gigabaytlarda. Hech bir jarayon bu xotirani "ajratmagan", `malloc` ham chaqirmagan. Boshqa holat: JVM yoki V8 yuz minglab kichik hududlarni mmap qilib, tarqoq joylarga tegadi va RSS kichik bo'lgani holda xotira sarfi ko'p. Uchinchi holat: katta jarayonni `fork` qilganda vaqt hajmga proporsional o'sadi, garchi sahifalar nusxalanmasa ham.

Hamma holatning umumiy sababi: virtual manzilni fizik manzilga aylantiruvchi jadvalning o'zi xotira oladi va uning tuzilishi (nega ko'p darajali ekani) xarajatni belgilaydi. 37-darsda tarjima g'oyasini ko'rdik: `vpn` -> `pfn`. Bu darsda jadvalning haqiqiy x86-64 tuzilishini va uning narxini o'rganamiz.

## Asosiy g'oya

### Nega bir tekis jadval iloji yo'q

Eng sodda jadval: har virtual sahifa uchun bitta yozuv, massiv sifatida. x86-64 da 48 bitli manzil, 12 bit offset, ya'ni 36 bit sahifa raqami: 2^36 = 68 719 476 736 yozuv. Har yozuv 8 bayt, jami 512 GiB, va har jarayon uchun alohida. Jarayonning haqiqiy xotirasi megabaytlarda bo'lsa-da, bir tekis massiv butun manzillar maydoni uchun joy talab qiladi. Bu amaliy emas.

Yechim: jadvalni daraxt qilish. Kerak bo'lmagan hududlar uchun pastki jadvallar umuman yaratilmaydi. x86-64 da daraxt radix tuzilishida: 36 bitli sahifa raqami to'rtta 9 bitli indeksga bo'linadi.

```text
virtual manzil (48 bit):
 47      39 38      30 29      21 20      12 11         0
 +---------+----------+----------+----------+------------+
 | PGD idx | PUD idx  | PMD idx  | PTE idx  | offset     |
 | (9 bit) | (9 bit)  | (9 bit)  | (9 bit)  | (12 bit)   |
 +---------+----------+----------+----------+------------+
```

Har jadvalda 2^9 = 512 yozuv, har yozuv 8 bayt: jadval 4096 bayt, ya'ni aynan bitta sahifa. Bu tasodif emas: jadval sahifa kabi ajratiladi va qaytariladi, maxsus allocator kerak emas. Yuqori daraja yozuvi pastki jadvalning fizik manzilini saqlaydi. Eng pastki (PTE) darajadagi yozuv esa ma'lumot frame'ining manzilini saqlaydi.

Linux nomlari: **PGD** (page global directory, ildiz), **PUD** (page upper directory), **PMD** (page middle directory), **PTE** (page table entry; jadvalning o'zi ham shunday deb ataladi). 5 darajali rejimda PGD va PUD orasida **P4D** qo'shiladi.

### Tarjima (page table walk)

Protsessor `CR3` registrida PGD ning fizik manzilini saqlaydi. Bir murojaat uchun yurish:

```mermaid
sequenceDiagram
    participant CPU
    participant PGD
    participant PUD
    participant PMD
    participant PTE
    participant RAM as "frame (ma'lumot)"
    CPU->>PGD: "CR3 + PGD idx"
    PGD-->>CPU: "PUD manzili"
    CPU->>PUD: "PUD idx"
    PUD-->>CPU: "PMD manzili"
    CPU->>PMD: "PMD idx"
    PMD-->>CPU: "PTE jadvali manzili"
    CPU->>PTE: "PTE idx"
    PTE-->>CPU: "pfn va bitlar"
    CPU->>RAM: "pfn x 4096 + offset"
```

Har daraja bitta xotira o'qishi: to'rtta jadval o'qishi va yana ma'lumotning o'zi, ya'ni bitta murojaat beshta xotira o'qishiga aylanadi. Shuning uchun protsessor oxirgi tarjimalarni TLB (translation lookaside buffer) da keshlaydi: kesh to'g'ri kelsa walk umuman bo'lmaydi (39-dars). Walk'ni protsessor o'zi qiladi, kernel faqat jadvalni to'ldiradi. Yozuv topilmasa yoki ruxsat yetmasa, protsessor page fault chiqaradi va kernel aralashadi (40-dars).

### Daraxt xotirani qanday tejaydi

Ko'p darajali jadvalning kuchi shundaki, pastki jadval faqat shu hudud ishlatilganda yaratiladi. Bitta PTE jadvali 512 sahifani, ya'ni 2 MiB manzillarni qamraydi. Bitta PMD jadvali 512 ta PTE jadvalini, ya'ni 1 GiB ni, PUD jadvali esa 512 GiB ni qamraydi. Jarayon 2 MiB dan kichik xotirani zich ishlatsa, jadval daraxti 4 ta sahifa (PGD, PUD, PMD, PTE: 16 KiB) dan iborat. 1 GiB mmap qilingan, lekin tegilmagan hudud umuman jadval olmaydi. Haqiqiy o'lchovni 4 darajadagi yozuv formatidan keyin ko'ramiz.

## Chuqurroq: yozuv formati, huge sahifalar va 5 daraja

### PTE bitlari

Har 64 bitli yozuv ikki xil narsani saqlaydi: pastki darajada frame manzili, yuqori darajalarda keyingi jadval manzili va hamma darajada nazorat bitlari. x86-64 uchun (Intel SDM bo'yicha) asosiylari:

| Bit | Nomi | Ma'nosi |
| --- | --- | --- |
| 0 | P (present) | 1 bo'lsa yozuv amal qiladi; 0 bo'lsa murojaat page fault beradi |
| 1 | R/W | 0 bo'lsa faqat o'qish |
| 2 | U/S | 1 bo'lsa user rejim ham murojaat qila oladi; 0 - faqat kernel |
| 5 | A (accessed) | protsessor sahifaga murojaat qilganda o'rnatadi |
| 6 | D (dirty) | protsessor sahifaga yozganda o'rnatadi |
| 7 | PS (page size) | PUD yoki PMD yozuvida 1 bo'lsa, yurish shu yerda tugaydi: 1 GiB yoki 2 MiB sahifa |
| 12-51 | frame manzili | keyingi jadval yoki ma'lumot frame'ining fizik manzili (sahifa bo'yicha tekislangan) |
| 63 | NX | 1 bo'lsa bu sahifadan kod bajarib bo'lmaydi |

Kernel bu bitlardan foydalanadi. **Present** biti kernel uchun demand paging'ning asosi: bo'sh yozuv bilan page fault keladi va kernel yozuvni to'ldiradi (40-dars). Present 0 bo'lganda protsessor boshqa bitlarni o'qimaydi, shuning uchun kernel ularda swap'dagi o'rinni saqlaydi (47-dars). **Accessed** va **dirty** bitlari kernel uchun bepul statistika: qaysi sahifa yaqinda ishlatilgan (page replacement, 46-dars), qaysi biri diskka yozilishi kerak (writeback, 45-dars). **R/W** biti copy-on-write'ning asosi: fork'dan keyin ikkala jarayonda ham yozuv "faqat o'qish" qilinadi, yozish page fault beradi va kernel nusxa oladi (42-dars). **NX** shellcode'ni stack va heap'dan bajarishni to'sadi.

### Huge sahifalar daraxtni qisqartiradi

PS bitidan foydalanib, PMD yozuvi to'g'ridan-to'g'ri 2 MiB lik frame'ga ishora qilishi mumkin va PTE darajasi umuman o'tkazib yuboriladi. PUD yozuvi esa 1 GiB lik frame'ga. Bunda walk uch (yoki ikki) xotira o'qishi bilan tugaydi va 2 MiB uchun PTE jadvali ham kerak emas. Linux'da bular **huge page**'lar (39-dars). Bu mashinada `pse` va `pdpe1gb` protsessor bayroqlari bor, ya'ni 2 MiB va 1 GiB sahifalar qo'llab-quvvatlanadi.

### 5 darajali paging

4 daraja 48 bit manzil (256 TiB) beradi. Katta xotirali serverlar uchun protsessor yana bitta daraja (P4D) qo'shadi: 57 bit, 128 PiB virtual maydon. Kernel hujjatiga ko'ra, mavjud dasturlarni buzmaslik uchun default tarzda user manzillari 47 bitda qoladi: ayrim JIT kompilyatorlar pointer'ning yuqori bitlarida o'z ma'lumotini saqlaydi. Yuqori manzilni dastur `mmap` ga 47 bitdan baland hint berib so'raydi. Bu mashinada `cpuinfo` 57 bit virtual manzil yozadi, lekin `la57` bayrog'i yo'q: kernel 4 darajada ishlayapti.

### Jarayon almashganda

Har jarayonning (aniqrog'i, `mm_struct` ning) o'z PGD'si bor. Context switch'da kernel `CR3` ga yangi jarayonning PGD'sini yozadi. PGD ning yuqori yarmi (kernel manzillari) barcha jarayonlarda bir xil pastki jadvallarga ishora qiladi, shuning uchun kernel kodi va ma'lumoti hamma joyda ko'rinadi. Almashtirishda TLB yozuvlari eskirmasligi uchun PCID (process-context identifier) bayrog'i ishlatiladi: bu mashinada `pcid` bor, ya'ni TLB'ni to'liq tozalamasdan jarayon teglari bilan ajratish mumkin.

### Real o'lchov: tarqoq tegish

Quyidagi C dasturi 1 GiB mmap qiladi (huge page o'chirilgan: `MADV_NOHUGEPAGE`) va `/proc/self/status` dagi `VmPTE` ni (jarayon page table xotirasi) uch bosqichda chiqaradi:

```c
char *a = mmap(NULL, 1UL << 30, PROT_READ|PROT_WRITE,
               MAP_PRIVATE|MAP_ANONYMOUS|MAP_NORESERVE, -1, 0);
madvise(a, 1UL << 30, MADV_NOHUGEPAGE);
for (int i = 0; i < 512; i++) a[(size_t)i * 4096] = 1;               // zich
for (int i = 0; i < 512; i++) a[(size_t)i * (2UL << 20) + 8192] = 1;  // tarqoq
```

```text
boshida (1 GiB mmap, tegilmagan)   VmSize= 1051284 kB  VmRSS=  1748 kB  VmPTE=   48 kB
512 ketma-ket sahifa (2 MiB)       VmSize= 1051284 kB  VmRSS=  3864 kB  VmPTE=   56 kB
yana 512 sahifa, har 2 MiB da bitta VmSize= 1051284 kB  VmRSS=  5908 kB  VmPTE= 2100 kB
```

Birinchi 1 GiB tegilmagan mmap `VmPTE` ni o'zgartirmadi (48 kB: dasturning o'z jadvallari). 512 ta ketma-ket sahifa (2 MiB) faqat 8 kB (ikkita jadval sahifasi) qo'shdi, chunki ular bir yoki ikki PTE jadvaliga sig'adi. Boshlang'ich manzil 2 MiB chegarasiga to'g'ri kelmagani uchun ikkita jadval kerak bo'ldi. Keyingi 512 ta sahifaga har 2 MiB da bittadan tegilganda RSS yana bir xil 2 MiB (512 x 4 kB) ga o'sdi, lekin `VmPTE` 2044 kB ga o'sdi: har tegilgan sahifa o'zining 4 kB lik PTE jadvalini ochdi. Jami 512 jadval x 4 kB = 2048 kB ga yaqin. Xotira bir xil, jadval 255 baravar farq qildi.

## Misol: walk va jadval xotirasi

Birinchi blok `os.vm.PageTable` bilan bitta tarjimaning to'rt qadamini ko'rsatadi. `translate` har daraja uchun indeks va "topildi" belgisini qaytaradi.

```os run
const pt = new os.vm.PageTable();
pt.map(0x7f1234567000, 0x5a5a5);
const va = 0x7f1234567890;
const s = os.vm.split(va);
console.log("manzil:", s.addr, "-> PGD", s.PGD, "PUD", s.PUD, "PMD", s.PMD, "PTE", s.PTE, "offset 0x" + s.offset.toString(16));
const r = pt.translate(va);
os.table(r.steps.map((x) => ({ daraja: x.level, indeks: x.index, topildi: x.found })));
console.log("fizik manzil:", r.ok ? r.paddrHex : r.fault, "| jadval o'qishlari:", r.memoryAccesses, "+ 1 ma'lumot o'qishi");
```

```text
manzil: 0x7f1234567890 -> PGD 254 PUD 72 PMD 418 PTE 359 offset 0x890
 daraja | indeks | topildi
--------+--------+---------
 PGD    | 254    | true
 PUD    | 72     | true
 PMD    | 418    | true
 PTE    | 359    | true
fizik manzil: 0x5a5a5890 | jadval o'qishlari: 4 + 1 ma'lumot o'qishi
```

Qadamlar jadvali `split` natijasidagi indekslar bilan bir xil. Offset `0x890` frame boshiga qo'shildi: fizik manzil `0x5a5a5890`. Bitta murojaat jami besh xotira o'qishi (4 + 1). TLB yo'q bo'lsa har load/store shuncha turadi.

Ikkinchi blok jadval xotirasini hisoblaydi: haqiqiy dasturdagi tajribaning modeli. `os.vm.PageTable` ning `tables` va `bytes` maydonlari yaratilgan jadval sahifalari sonini beradi.

```os run
const dense = new os.vm.PageTable();
const sparse = new os.vm.PageTable();
for (let i = 0; i < 512; i++) {
  dense.map(0x40000000 + i * 4096, i);
  sparse.map(0x40000000 + i * 0x200000, i);
}
os.table([
  { xaritalash: "512 ketma-ket sahifa", jadvallar: dense.tables, bytes: dense.bytes },
  { xaritalash: "har 2 MiB da bitta", jadvallar: sparse.tables, bytes: sparse.bytes },
]);
console.log("bir tekis jadval (36 bit sahifa raqami):", os.human(2 ** 36 * 8));
```

```text
 xaritalash           | jadvallar | bytes
----------------------+-----------+---------
 512 ketma-ket sahifa | 4         | 16384
 har 2 MiB da bitta   | 515       | 2109440
bir tekis jadval (36 bit sahifa raqami): 512.0G
```

Modelda zich holat 4 jadval (PGD, PUD, PMD va bitta PTE: 16 KiB) beradi, tarqoq holat 515 (PGD, PUD, PMD va 512 ta PTE jadvali, ya'ni 2 MiB dan sal ko'p). Real o'lchovdagi 8 kB va 2044 kB bilan bir yo'nalishda, kichik farq real dasturning o'z xaritasi va 2 MiB chegarasiga tekislanmagan boshlanishidan. Oxirgi qator bir tekis jadvalning hajmini beradi: 512 GiB.

Uchinchi blok 5 darajali variantda bitta manzilni bo'ladi va qamrab olinadigan maydonni hisoblaydi.

```os run
const a = "0x7f1234567890";
for (const levels of [4, 5]) {
  const s = os.vm.split(a, { levels });
  const bits = levels * 9 + 12;
  console.log(levels + " daraja:", JSON.stringify(s, (k, v) => (k === "addr" || k === "vpn" ? undefined : v)), "| maydon:", os.human(2 ** bits), "(" + bits + " bit)");
}
```

```text
4 daraja: {"PGD":254,"PUD":72,"PMD":418,"PTE":359,"offset":2192,"canonical":true,"half":"user"} | maydon: 256.0T (48 bit)
5 daraja: {"PGD":0,"P4D":254,"PUD":72,"PMD":418,"PTE":359,"offset":2192,"canonical":true,"half":"user"} | maydon: 131072.0T (57 bit)
```

Manzil bir xil, lekin 5 darajada eng yuqorida yangi `PGD` indeksi paydo bo'ladi (bu manzil uchun u 0, chunki 47 bitdan yuqori bitlar nol), avvalgi PGD indeksi (254) esa `P4D` ga aylanadi; qolgan indekslar o'zgarmaydi. Maydon 256 TiB dan 128 PiB ga ko'tariladi.

### Mashq: jadval sahifalari soni

```os run
function tablesNeeded(addrs: number[], levels = 4): number {
  // TODO: ildiz + har chuqurlikdagi turli prefikslar soni
  return 1;
}

const dense = Array.from({ length: 512 }, (_, i) => 0x40000000 + i * 4096);
const sparse = Array.from({ length: 512 }, (_, i) => 0x40000000 + i * 0x200000);
console.log("zich:", tablesNeeded(dense), "tarqoq:", tablesNeeded(sparse));
```

```os test
const dense2 = Array.from({ length: 512 }, (_, i) => 0x40000000 + i * 4096);
const sparse2 = Array.from({ length: 512 }, (_, i) => 0x40000000 + i * 0x200000);
check("zich 512 sahifa: 4 jadval", () => tablesNeeded(dense2) === 4);
check("tarqoq 512 sahifa: 515 jadval", () => tablesNeeded(sparse2) === 515);
check("bo'sh xarita: faqat ildiz", () => tablesNeeded([]) === 1);
check("ikki 2 MiB hudud: 5 jadval", () => tablesNeeded([0x400000, 0x600000]) === 5);
check("os.vm.PageTable bilan mos (tasodifiy manzillar)", () => {
  const r = os.prng(7);
  const addrs = Array.from({ length: 40 }, () => Math.floor(r() * 2 ** 40) * 4096);
  const pt = new os.vm.PageTable();
  addrs.forEach((a, i) => pt.map(a, i));
  return tablesNeeded(addrs) === pt.tables;
});
check("levels = 3 ham ishlaydi", () => {
  const addrs = [0x1000, 0x200000, 0x40000000];
  const pt = new os.vm.PageTable({ levels: 3 });
  addrs.forEach((a, i) => pt.map(a, i));
  return tablesNeeded(addrs, 3) === pt.tables;
});
```

## Qachon qo'llamaslik kerak

Page table xotirasi odatda e'tiborga olinmaydi, lekin quyidagi hollarda sezilarli bo'ladi:

- **Ko'p jarayon, katta shared mapping.** Frame'lar umumiy bo'lsa ham har jarayonning PTE'lari alohida. 32 GiB `shared_buffers` ni hammasi tegilgan holda 4 KiB sahifalar bilan ko'rsak, 8388608 sahifa x 8 bayt = 64 MiB jadval har backend uchun; 500 backend ~32 GB. Shu sabab katta PostgreSQL'da `huge_pages` yoqiladi (39-dars).
- **Tarqoq xaritalar.** Garbage-collected runtime'lar, `mmap`/`munmap` ni ko'p qiladigan allocator'lar va 64 bitli manzillarni tasodifiy ishlatuvchi dasturlar RSS dan ko'p jadval sarflaydi. `VmPTE` ni `VmRSS` bilan solishtiring.
- **Katta `fork`.** `fork` sahifalarni nusxalamaydi, lekin ota jarayonning jadvallarini nusxalaydi (anonymous sahifalar uchun). Vaqt va xotira jadval hajmiga proporsional. Redis'ning `BGSAVE` paytida kechikishi shundan (42-dars).
- **Huge sahifani universal yechim deb bilmang.** U jadvalni kichraytiradi va TLB'ni yaxshilaydi, lekin ichki fragmentatsiya va compaction kechikishlarini keltiradi (39-dars).
- **Page table'ni nazorat qilishga urinmang.** Dasturdan jadvalni to'g'ridan-to'g'ri o'zgartirib bo'lmaydi: faqat `mmap`, `madvise`, `mprotect` orqali VMA'lar o'zgaradi, jadvalni kernel o'zi yuritadi.

## Production'da

- `grep VmPTE /proc/<pid>/status`: jarayonning page table xotirasi (kB). `VmRSS` ga nisbatan katta bo'lsa, xarita tarqoq yoki shared mapping ko'p jarayonda takrorlangan.
- `grep PageTables /proc/meminfo`: butun tizim bo'yicha. Bu mashinada o'lchanganda `PageTables: 20400 kB` chiqqan edi; gigabaytga yetsa, sababni ko'p jarayonli shared mapping'da qidiring.
- `grep -E 'pse|pdpe1gb|pcid|la57' /proc/cpuinfo`: protsessor huge sahifa va 5 daraja imkoniyatini bildiradi (`la57` bayrog'i faqat kernel yoqqanda ko'rinadi).
- `perf stat -e dTLB-load-misses,dTLB-loads <buyruq>`: TLB xatolari soni, ya'ni walk'lar qanchalik ko'pligi. Bu laboratoriya mashinasi virtual (Firecracker): `dTLB-load-misses` `<not supported>` chiqdi, shuning uchun bu hisoblagichlarni faqat jismoniy serverda ko'rasiz.
- Jarayonning `maps` qatorlari soni va `VmPTE` o'sishi birga kuzatilsa, tarqoq mmap'ni topish osonlashadi (36-dars).

## Xulosa

- Bir tekis page table 48 bitli manzilda 512 GiB bo'lardi; ko'p darajali daraxt faqat ishlatilgan hududlar uchun jadval yaratadi.
- x86-64: 9+9+9+9 bit indeks (PGD, PUD, PMD, PTE) va 12 bit offset; har jadval 512 yozuv x 8 bayt = bitta sahifa.
- Walk to'rt xotira o'qishi; TLB uni keshlaydi, aks holda har murojaat besh o'qishga aylanadi.
- PTE'dagi bitlar (present, R/W, U/S, accessed, dirty, NX) himoya, demand paging, copy-on-write va page replacement'ning asosi.
- Huge sahifalar PS biti bilan yurishni PMD yoki PUD'da to'xtatadi; 5 daraja 57 bit beradi, lekin user manzillari default 47 bitda.
- Page table xotirasi `VmPTE` va `PageTables` da o'lchanadi: tarqoq tegish va ko'p jarayonli shared mapping uni RSS'dan ham katta qilishi mumkin.
