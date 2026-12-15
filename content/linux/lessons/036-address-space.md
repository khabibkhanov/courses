---
n: 36
slug: address-space
title: "Address space: text, data, heap, stack va mmap hududlari"
summary: "Har jarayon o'z virtual manzillar maydoniga ega: kernel uni /proc/<pid>/maps da ko'rinadigan hududlar (VMA) ro'yxati sifatida saqlaydi. Bu darsda real C dasturining maps chiqishi hudud-hudud o'qiladi: text, rodata, data va bss, heap (brk), mmap hududi, kutubxonalar, stack, vdso. ASLR manzillarni har ishga tushirishda nega o'zgartirishi, x86-64 da foydalanuvchi va kernel yarmi, canonical manzil, stack limiti va SIGSEGV, VSZ bilan RSS farqi ko'rsatiladi. Laboratoriyada maps matni tahlil qilinadi va hududlar turlarga ajratiladi."
duration: 55
sources:
  - id: man-proc-pid-maps
    note: "maps formati: manzil oralig'i, ruxsatlar (r, w, x, p yoki s), offset, qurilma, inode, yo'l; [heap], [stack], [vdso] nomlari"
  - id: k-x86-64-mm
    note: "x86-64 virtual manzillar xaritasi: 47 bitli foydalanuvchi yarmi, canonical bo'lmagan teshik, kernel yarmi"
  - id: k-process-addrs
    note: "VMA tushunchasi va process address space kernel ichida qanday tavsiflanishi"
  - id: ostep
    note: "address space abstraktsiyasi (text, heap, stack) va nega kerakligi"
quiz:
  - q: "Node.js servisingiz uchun `ps aux` da VSZ 11 GB, RSS 180 MB ko'rsatmoqda. Konteyner limiti 512 MB, OOMKilled bo'lmayapti. Bu raqamlar haqida to'g'ri xulosa?"
    options:
      - "Jarayon 11 GB xotira egallagan, limit hisoblanmayotgani xato"
      - "VSZ - virtual manzillar maydonining umumiy o'lchami (mmap bilan zahiralangan, lekin tegilmagan hududlar ham), jismoniy xotirani RSS ko'rsatadi, limit RSS va page cache'ga nisbatan tekshiriladi"
      - "RSS faqat stack'ni sanaydi, shuning uchun haqiqiy ishlatish VSZ ga teng"
      - "VSZ - swap'dagi xotira, shuning uchun u 11 GB"
    answer: 1
    explain: "VSZ (VmSize) barcha VMA'lar yig'indisi: hali birorta sahifasiga tegilmagan mmap hududlari ham unga kiradi. RSS esa hozir RAM'da turgan sahifalar. Birinchi variant virtual va jismoniy xotirani aralashtiradi, uchinchi variant RSS ta'rifini buzadi, to'rtinchisi swap hisobini (VmSwap) VSZ bilan adashtiradi."
  - q: "Bir dasturning ikki marta ishga tushirilishida `main` funksiyasining manzili `0x561cdda8b219` va `0x5619b2375219` chiqdi. Oxirgi uch hex raqam bir xil, qolgani har xil. Nega?"
    options:
      - "Kompilyator har ishga tushirishda qayta kompilyatsiya qiladi"
      - "Kernel ikki marta turli fizik sahifa bergan, shuning uchun virtual manzil ham o'zgargan"
      - "ASLR: kernel PIE binary'ning yuklanish manzilini sahifa chegarasi bo'yicha tasodifiy suradi, sahifa ichidagi offset (12 bit) o'zgarmaydi"
      - "Bu xato: bir dastur har doim bir xil manzilga yuklanishi shart"
    answer: 2
    explain: "Surish 4096 baytga karrali bo'ladi, shuning uchun manzilning pastki 12 biti (0x219) o'zgarmaydi. Fizik sahifa virtual manzilni belgilamaydi, ular alohida (37-dars). Rekompilyatsiya manzillarni emas, kodni o'zgartiradi. `kernel.randomize_va_space=0` yoki `setarch -R` bilan manzillar barqaror bo'ladi."
  - q: "C dasturi cheksiz rekursiya qilib `Segmentation fault` bilan to'xtadi (exit kodi 139). `ulimit -s` 8192. Kernel nima qildi?"
    options:
      - "Stack hududi 8 MiB chegarasidan keyin o'smaydi: pastdagi tegilmagan manzil VMA'ga kirmaydi va stack o'sish qoidasiga ham to'g'ri kelmaydi, page fault SIGSEGV bilan tugaydi"
      - "RAM tugagani uchun OOM killer jarayonni o'ldirdi"
      - "Heap stack bilan to'qnashdi va kernel jarayonni to'xtatdi"
      - "Protsessor stack'ning to'lganini aniqlab SIGKILL yubordi"
    answer: 0
    explain: "Kernel stack VMA'sini RLIMIT_STACK gacha o'stiradi. Undan keyingi murojaat hech qanday VMA'ga tushmaydi va kernel jarayonga SIGSEGV yuboradi (128 + 11 = 139). OOM killer boshqa xabar (`Killed process`) va SIGKILL (137) beradi; heap va stack orasida katta bo'sh joy bor, ular to'qnashmaydi; protsessor stack to'lganini bilmaydi."
  - q: "`/proc/<pid>/maps` da `7f0f6ab46000-7f0f6ab48000 r-xp ... [vdso]` qatori bor. U nima va nega jarayon xaritasida?"
    options:
      - "Disk uchun virtual qurilma drayveri"
      - "Jarayonning ikkinchi stack'i"
      - "libc'ning yuklangan nusxasi"
      - "Kernel jarayonning address space'iga qo'shgan kichik kutubxona (masalan `clock_gettime` uchun): system call'siz chaqiriladi"
    answer: 3
    explain: "vDSO kernel tomonidan har jarayon xaritasiga qo'yiladigan kod sahifasi bo'lib, vaqt kabi so'rovlarni kernel'ga o'tmasdan bajaradi (4-dars). Fayl nomi yo'qligi uni oddiy mapping'dan farqlaydi. libc alohida `libc.so.6` nomi bilan ko'rinadi."
  - q: "Quyidagilardan qaysi manzilga murojaat protsessor darajasida darhol xato beradi (page table'ga qaramasdan), canonical qoidasi sababli?"
    options:
      - "`0x00007ffc17e8e000`"
      - "`0xffffffffff600000`"
      - "`0x0000800000000000`"
      - "`0x0000000000400000`"
    answer: 2
    explain: "4 darajali page table'da 48 bit ishlatiladi: 47-bit ustidagi barcha bitlar bir xil bo'lishi kerak. `0x0000800000000000` da 47-bit 1, undan yuqorilari 0, shuning uchun u canonical emas va protsessor general protection xatosi beradi. Birinchi manzil user yarmida (stack), ikkinchisi kernel yarmida va canonical (u eski vsyscall sahifasi: maps da `--xp`, ya'ni faqat bajarish ruxsati bilan ko'rinadi), to'rtinchisi oddiy past manzil."
  - q: "Jarayonning `maps` ida `[heap]` hududi 132 kB, lekin kod `malloc` bilan jami 300 MB so'ragan. Eng ehtimolli tushuntirish?"
    options:
      - "malloc 300 MB ni ham `brk` bilan beradi, `maps` esa noto'g'ri ko'rsatadi"
      - "Katta bloklar (odatda 128 KiB dan yuqorisi) glibc tomonidan `mmap` bilan olinadi va [heap] emas, nomsiz anonymous hududlarda ko'rinadi"
      - "300 MB hali ajratilmagan, malloc faqat va'da beradi va maps buni ko'rsatmaydi"
      - "300 MB swap'ga yozilgan"
    answer: 1
    explain: "glibc `brk` heap'ni faqat kichik so'rovlar uchun ishlatadi, katta bloklarni `mmap` qiladi (43-darsda batafsil). Natijada ular nomsiz `rw-p` VMA'lar bo'lib `maps` da alohida qatorlarda turadi. `maps` hamma VMA'ni to'g'ri ko'rsatadi. Uchinchi variant ham noto'g'ri: VMA mavjud, faqat sahifalari tegilmaguncha RAM olmaydi."
task:
  title: "maps hududlarini turlarga ajratuvchi"
  prompt: |
    `kindOf(r)` funksiyasini yozing. Argument - `/proc/<pid>/maps` ning bitta qatori (`os.proc.maps` natijasi): ruxsatlar qatori `perms` (masalan `r-xp`) va `path`. Funksiya hududning turini qaytaradi:

    - `[heap]` yo'li - `heap`; `[stack]` - `stack`;
    - `[vdso]`, `[vvar]`, `[vvar_vclock]`, `[vsyscall]` (qavs ichidagi boshqa nomlar ham) - `special`;
    - yo'li `/` bilan boshlanib `.so` ni o'z ichiga olsa - `lib` (ruxsatdan qat'i nazar);
    - yo'li `/` bilan boshlangan boshqa fayl (dastur binary'si): ruxsati `r-xp` bo'lsa `text`, `rw-p` bo'lsa `data`, aks holda (`r--p`) `rodata`;
    - yo'li bo'sh - `anon`.

    Tayyor `summarize(mapsText)` har tur bo'yicha kB yig'indisini hisoblaydi. Testlar `kindOf` ni alohida, shuningdek `summarize` ni namunaviy va boshqa maps matnida tekshiradi.
  lang: ts
  starter: |
    type Region = { perms: string; path: string };

    function kindOf(r: Region): string {
      // TODO: heap, stack, special, lib, text, data, rodata, anon
      return "anon";
    }

    function summarize(mapsText: string): Record<string, number> {
      const sum: Record<string, number> = {};
      for (const r of os.proc.maps(mapsText)) sum[kindOf(r)] = (sum[kindOf(r)] ?? 0) + r.kB;
      return sum;
    }

    console.log(summarize(os.proc.samples.maps));
  solution: |
    type Region = { perms: string; path: string };

    function kindOf(r: Region): string {
      if (r.path === "[heap]") return "heap";
      if (r.path === "[stack]") return "stack";
      if (r.path.startsWith("[")) return "special";
      if (r.path === "") return "anon";
      if (r.path.includes(".so")) return "lib";
      if (r.perms === "r-xp") return "text";
      if (r.perms === "rw-p") return "data";
      return "rodata";
    }

    function summarize(mapsText: string): Record<string, number> {
      const sum: Record<string, number> = {};
      for (const r of os.proc.maps(mapsText)) sum[kindOf(r)] = (sum[kindOf(r)] ?? 0) + r.kB;
      return sum;
    }

    console.log(summarize(os.proc.samples.maps));
  solutionNotes: |
    - Maxsus nomlar (`[heap]`, `[stack]`) avval, qolgan `[...]` nomlari ular tugagach `special` ga tushadi. Tartib muhim: umumiy `startsWith("[")` tekshiruvi oldin tursa heap va stack ham `special` bo'lib qoladi.
    - Kutubxona binary'dan yo'li bo'yicha ajraladi (`.so`), ruxsat bo'yicha emas: kutubxonaning ham `r-xp` kod hududi bor.
    - Binary uchun faqat ruxsat ajratadi: `r-xp` kod, `rw-p` data va bss, `r--p` rodata va ELF sarlavhalari (RELRO sabab bir nechta `r--p` hududlari chiqadi).
    - `path === ""` nomsiz anonymous mapping: mmap bilan olingan xotira yoki kutubxonalarning bss'i.
  checklist:
    - "`[heap]` va `[stack]` umumiy `[...]` qoidasidan oldin tekshiriladi"
    - "`.so` yo'lli fayllar ruxsatidan qat'i nazar `lib`"
    - "Dastur binary'si ruxsat bo'yicha `text`, `data`, `rodata` ga ajraladi"
    - "Yo'li bo'sh hudud `anon`"
    - "`summarize` namunaviy matnda `stack` uchun 148 kB beradi"
---

## Muammo

Node.js servisingiz production'da ishlayapti. `ps aux` da `VSZ` ustuni 11 GB, `RSS` esa 180 MB. Jamoadagi kimdir "servis 11 GB xotira yeyapti" deb alarm ochadi, boshqasi "yo'q, 180 MB" deydi. Kim haq? Ikkinchi holat: C bilan yozilgan kichik yordamchi dastur `Segmentation fault` bilan o'ladi va `dmesg` da `segfault at 7ffc...` degan manzil chiqadi. Bu manzil nima, nega xato? Uchinchi holat: xuddi shu dasturni ikki marta ishga tushirib `printf("%p", main)` qilsangiz, har safar boshqa son chiqadi, `gdb` esa har gal boshqa joyga breakpoint qo'yadi.

Uchala savol bitta tushunchaga borib taqaladi: jarayonning **address space** (manzillar maydoni) ichida nima bor, u qanday tuzilgan va kernel uni qanday boshqaradi. Bu modul butunlay shu mavzuga bag'ishlangan. Birinchi darsda xaritaning o'zini o'qishni o'rganamiz. Keyingi darslarda shu xarita ortida turgan mexanizmlar (page, page table, page fault, mmap) ochiladi.

## Asosiy g'oya

### Har jarayonning o'z xaritasi bor

Jarayon kodi `0x7ffc17e8e000` kabi manzillar bilan ishlaydi. Bu **virtual** manzillar: ular faqat shu jarayon uchun ma'noga ega va jismoniy RAM katakchalari bilan to'g'ridan-to'g'ri bog'liq emas. Ikki jarayon bir xil `0x555555555000` manzilni ishlatishi mumkin va ular har xil ma'lumotni ko'radi. Kernel har jarayon uchun alohida **address space** (manzillar maydoni) yuritadi. Nega bunday qilingani 37-darsda, manzil jismoniy xotiraga qanday aylanishi 38-darsda ko'riladi. Bu darsda faqat maydonning tuzilishini o'rganamiz.

Maydon bitta uzluksiz massiv emas, balki **VMA** (virtual memory area) deb ataladigan hududlar ro'yxati. Har VMA boshlanish va tugash manzili, ruxsatlari (`r`, `w`, `x`) va qayerdan kelgani (fayl yoki hech qayerdan) bilan tavsiflanadi. Kernel bu ro'yxatni jarayonning `mm_struct` obyektida saqlaydi, siz esa uni `/proc/<pid>/maps` orqali o'qiysiz: har qator bitta VMA.

### Real jarayon xaritasi

Quyidagi C dasturi global o'zgaruvchilar, `malloc` va `mmap` bilan xotira oladi, o'z manzillarini chop etadi va keyin o'z `maps` faylini chiqaradi.

```c
int g_init = 42;            // initialized data
int g_bss[1000];            // bss: nolga to'ldirilgan
const char *msg = "salom";  // satr literali rodata'da

int main(void) {
    int local = 1;                                   // stack
    char *h = malloc(100);                           // heap
    void *big = mmap(NULL, 1<<20, PROT_READ|PROT_WRITE,
                     MAP_PRIVATE|MAP_ANONYMOUS, -1, 0);
    printf("text   main   = %p\n", (void*)main);
    // ... qolgan printf'lar ...
}
```

Dasturni `gcc -O0 -o a a.c` bilan kompilyatsiya qilib ishga tushirganda shu muhitda quyidagi manzillar chiqdi:

```text
text   main   = 0x561cdda8b219
rodata msg    = 0x561cdda8c004
data   g_init = 0x561cdda8e010
bss    g_bss  = 0x561cdda8e040
heap   malloc = 0x561cfb8742a0
mmap   1MiB   = 0x7fc09e4ae000
libc   printf = 0x7fc09e260100
stack  local  = 0x7ffe6141f4ac
```

Ular `maps` dagi qatorlar bilan birga o'qiladi (ba'zi qatorlar qisqartirilgan):

```text
561cdda8a000-561cdda8b000 r--p 00000000 fe:00 853159    /tmp/l36/a
561cdda8b000-561cdda8c000 r-xp 00001000 fe:00 853159    /tmp/l36/a
561cdda8c000-561cdda8d000 r--p 00002000 fe:00 853159    /tmp/l36/a
561cdda8d000-561cdda8e000 r--p 00002000 fe:00 853159    /tmp/l36/a
561cdda8e000-561cdda8f000 rw-p 00003000 fe:00 853159    /tmp/l36/a
561cfb874000-561cfb895000 rw-p 00000000 00:00 0         [heap]
7fc09e228000-7fc09e3b1000 r-xp 00028000 fe:00 44        /usr/lib/x86_64-linux-gnu/libc.so.6
7fc09e4ae000-7fc09e5b1000 rw-p 00000000 00:00 0
7fc09e5c5000-7fc09e5c7000 r-xp 00000000 00:00 0         [vdso]
7ffe61400000-7ffe61425000 rw-p 00000000 00:00 0         [stack]
ffffffffff600000-ffffffffff601000 --xp 00000000 00:00 0 [vsyscall]
```

Har ustun ma'noli: manzil oralig'i, ruxsatlar (to'rtinchi harf `p` - private, `s` - shared), fayl ichidagi offset, qurilma, inode va yo'l. Endi hududlarni birma-bir ko'ramiz.

- **text** (`r-xp`, `main` manzili `...b219` ikkinchi qatorga tushadi): mashina kodi. Faqat o'qish va bajarish ruxsati bor, yozish yo'q. Fayl bilan bog'langan (offset `00001000`): kernel uni ELF faylning shu qismidan o'qiydi.
- **rodata** (`r--p`): satr literallari (`msg` ko'rsatgan `"salom"` shu yerda, manzili `...c004`), konstantalar. ELF sarlavhalari ham `r--p`, shuning uchun binary'ning bir nechta `r--p` qatori bo'ladi.
- **data va bss** (`rw-p`, `g_init` va `g_bss` bir sahifada): `g_init` fayldan kelgan boshlang'ich qiymat bilan, `g_bss` esa nol bilan to'ldiriladigan (**bss**) qism. Ikkalasi yoziladigan private mapping.
- **heap** (`[heap]`): `brk` system call bilan o'sadigan hudud. `malloc(100)` natijasi (`0x561cfb8742a0`) shu hudud ichida.
- **mmap hududi**: kutubxonalar (`libc.so.6` ning to'rt-besh hududi: kod, rodata, relro, data), nomsiz anonymous mapping'lar (`mmap(NULL, 1<<20, ...)` natijasi `0x7fc09e4ae000` va kutubxonalarning bss'i) va dinamik loader `ld-linux`. Bu hudud yuqori manzillardan pastga qarab to'ladi.
- **stack** (`[stack]`): funksiya chaqiruvlari, lokal o'zgaruvchilar. Yuqoridan pastga qarab o'sadi.
- **vdso, vvar, vsyscall**: kernel jarayonga o'zi qo'yib beradigan sahifalar. Vaqtni system call'siz o'qish uchun `vdso` kodi va uning ma'lumot sahifasi `vvar` (4-darsda ko'rilgan). `vsyscall` eski mexanizm qoldig'i.

```mermaid
flowchart TB
    top["0x7fff...ffff: user yarmining yuqorisi"]
    st["stack: pastga o'sadi, RLIMIT_STACK gacha"]
    gap1["katta bo'sh oraliq"]
    mm["mmap hududi: kutubxonalar, anonymous, vdso"]
    gap2["bo'sh oraliq"]
    hp["heap: brk bilan yuqoriga o'sadi"]
    ds["data va bss"]
    tx["rodata va text"]
    zero["0x0000...: past manzillar"]
    top --> st --> gap1 --> mm --> gap2 --> hp --> ds --> tx --> zero
```

### ASLR: nega manzil har safar boshqa

Dasturni ikkinchi marta ishga tushirsak, `main` manzili `0x5619b2375219` bo'ldi: birinchisi `0x561cdda8b219`. Pastki uch hex raqam (`219`) bir xil, chunki surish sahifa chegarasi (4096 bayt) bo'yicha bo'ladi. Bu **ASLR** (address space layout randomization): kernel dastur yuklanayotganda binary, heap, mmap bazasi, stack va vdso manzillarini tasodifiy suradi. Maqsad xavfsizlik: zararli kiritish orqali funksiya manzilini oldindan taxmin qilib bo'lmasin (return-oriented dasturlash hujumlari shunga tayanadi).

Boshqaruv `kernel.randomize_va_space` sysctl'i bilan: 0 - o'chiq, 1 - mmap bazasi, stack va vdso (PIE binary'ning o'zi ham), 2 - qo'shimcha heap ham. Bu mashinada qiymat `2`. Heap uchun surish kattaligi kernel manba kodida (`arch_randomize_brk`) 64 bitli rejimda 1 GiB gacha: shuning uchun biz ko'rgan `[heap]` binary'dan yarim gigabayt uzoqda boshlandi. `setarch -R ./a` ASLR'ni shu jarayon uchun o'chiradi va ikki ishga tushirishda manzillar bir xil chiqdi:

```text
text   main   = 0x555555555219
heap   malloc = 0x5555555592a0
mmap   1MiB   = 0x7ffff7eac000
stack  local  = 0x7fffffffa1ac
```

Bu `gdb` ichida ham shunday ko'rinadi: debugger ASLR'ni o'zi o'chirib qo'yadi, shuning uchun siz `gdb` da ko'rgan manzillar production'dagi jarayonda boshqacha bo'ladi.

## Chuqurroq: manzil oralig'i, limitlar va VSZ

### x86-64 da foydalanuvchi va kernel yarmi

Manzil 64 bit, lekin 4 darajali page table faqat 48 bitni ishlatadi (38-dars). Shuning uchun tuzilma shunday: pastki yarim `0x0000000000000000` dan `0x00007fffffffffff` gacha (47 bit, 128 TiB) foydalanuvchiniki, yuqori yarim `0xffff800000000000` dan boshlab kernelniki. Orasidagi ulkan teshik **canonical bo'lmagan** manzillar: 47-bitdan yuqori barcha bitlar uning nusxasi bo'lishi kerak. `0x0000800000000000` ga murojaat protsessorni page table'ga qaramasdan xatoga olib keladi (general protection). Kernel yarmi har jarayon xaritasida bor, lekin user rejimdan ruxsatsiz, shuning uchun system call kirishida address space'ni almashtirish shart emas (3-darsdagi rejim o'tishi; Meltdown himoyasi KPTI yoqilgan tizimlarda kernel yarmi user rejimda qisman yashiriladi). Kernel hujjati (`Documentation/arch/x86/x86_64/mm.rst`) kernel yarmining ichki xaritasini beradi: u yerda barcha fizik xotiraning direct mapping'i, vmalloc hududi va kernel kodi turadi.

Quyidagi laboratoriyada `os.vm.split` manzillarni indekslarga ajratadi va canonical holatini aytadi. Shu muhitdagi `cpuinfo` da `address sizes: 52 bits physical, 57 bits virtual` yozilgan, lekin `la57` bayrog'i ko'rinmaydi: kernel 5 darajali jadvaldan foydalanmayapti va user manzillari 47 bitda qoladi (38-darsda 5 darajali variant ko'riladi).

### Stack, guard va limit

Stack VMA'si ishga tushirilganda kichik (yuqorida `[stack]` 148 kB edi, `VmStk` ham 148 kB). Dastur chuqurroq tushganda pastdagi, hali xaritalanmagan manzilga murojaat page fault beradi va kernel buni stack o'sishi deb tan oladi, VMA'ni pastga kengaytiradi. Bu `RLIMIT_STACK` gacha davom etadi (`ulimit -s`, bu muhitda 8192 kB). Chegaraga yetganda murojaat hech bir VMA'ga tushmaydi, kernel jarayonga `SIGSEGV` yuboradi. Rekursiv C dasturi (har chaqiruvda 1000 baytlik massiv) shunday tugadi:

```bash
./rec 2>&1 | tail -1     # oxirgi chiqarilgan chuqurlik hisoblagichi
./rec > /dev/null 2>&1; echo "status=$?"
```

```text
7168
status=139
```

Oxirgi chiqarilgan hisoblagich 7168 (har 1024 chaqiruvda yoziladi), ya'ni dastur 8 MiB stack'da 7168 dan 8192 gacha chaqiruvga yetdi (har chaqiruv 1000 baytlik massiv va xizmat maydonlari bilan 1 KiB dan sal ko'p); chiqish kodi 139 = 128 + 11 (`SIGSEGV`). Node.js'da vaziyat boshqa: V8 o'zining JavaScript stack chegarasini kuzatadi va `RangeError: Maximum call stack size exceeded` beradi, ya'ni jarayon o'lmaydi. Lekin native addon yoki tizim darajasidagi chuqur rekursiya baribir `SIGSEGV` beradi.

### VSZ, RSS va hududlar

`/proc/<pid>/status` dagi `VmSize` (`ps` da `VSZ`) barcha VMA'lar o'lchamlari yig'indisi: laboratoriyada buni tekshiramiz. `VmRSS` esa hozir jismoniy xotirada turgan sahifalar. Faqat zahiralangan, lekin tegilmagan hudud `VmSize` ga kiradi, `VmRSS` ga kirmaydi. Shuning uchun Go, JVM yoki glibc arena'lari yuzlab MB virtual xotirani oldindan zahiralaydi va `VSZ` kattaligidan hayratlanish asossiz. Real xotira iste'molini RSS, PSS va `memory.current` bilan o'lchash 49-darsda batafsil.

Eslatma: bir jarayon ichidagi hududlar orasidagi bo'shliqlar xaritada ko'rinmaydi. Bo'sh joy - hech narsa bilan bog'lanmagan manzillar; unga tegish `SIGSEGV`. Ruxsat buzilishi ham shunday: `r-xp` hududga yozish, `r--p` ga bajarish urinishi page fault orqali `SIGSEGV` bilan tugaydi (40-dars).

## Misol: maps ni turlarga ajratish

Birinchi blok `os.proc.samples.maps` (shu muhitda `sleep` jarayonidan olingan haqiqiy `maps`) ni hudud turlariga ajratadi va kB yig'indisini `VmSize` bilan solishtiradi. `vsyscall` sahifasi `VmSize` ga kirmaydi, shuning uchun uni chiqarib tashlaymiz.

```os run
const regions = os.proc.maps(os.proc.samples.maps);
function kind(r: { perms: string; path: string }) {
  if (r.path === "[heap]") return "heap";
  if (r.path === "[stack]") return "stack";
  if (r.path.startsWith("[")) return "special";
  if (r.path === "") return "anon";
  if (r.path.includes(".so")) return "lib";
  return r.perms === "r-xp" ? "text" : r.perms === "rw-p" ? "data" : "rodata";
}
const sum: Record<string, number> = {};
for (const r of regions) sum[kind(r)] = (sum[kind(r)] ?? 0) + r.kB;
os.table(Object.entries(sum).map(([tur, kB]) => ({ tur, kB })));
const total = regions.filter((r) => r.path !== "[vsyscall]").reduce((n, r) => n + r.kB, 0);
const st = os.proc.status(os.proc.samples.status);
console.log("maps yig'indisi:", total, "kB; VmSize:", st.VmSize, "kB; VmStk:", st.VmStk, "kB");
```

```text
 tur     | kB
---------+------
 rodata  | 16
 text    | 16
 data    | 4
 heap    | 132
 lib     | 2304
 anon    | 72
 special | 36
 stack   | 148
maps yig'indisi: 2724 kB; VmSize: 2724 kB; VmStk: 148 kB
```

Hududlar kB yig'indisi 2724 kB, `VmSize` bilan raqamma-raqam bir xil: kernel `VmSize` ni VMA'lar yig'indisi sifatida hisoblaydi. Stack 148 kB, `VmStk` bilan bir xil: bu ikki fayl bir VMA'ni ikki xil ko'rinishda aytadi. Eng katta ulush `lib` ga tushgan: libc va loader ko'p joy oladi, lekin ularning RSS'i ancha kichik, chunki kod sahifalari faqat kerak bo'lganda yuklanadi (40-dars).

Ikkinchi blok manzillarni 4 darajali page table indekslariga bo'ladi. Birinchi to'rttasi bevosita yuqorida ko'rgan hududlardan: stack, heap, libc va vdso manzillari. Oxirgi ikkitasi qoidani ko'rsatadi: kernel yarmi (`half: kernel`) va canonical bo'lmagan teshik.

```os run
const addrs: [string, string][] = [
  ["stack", "0x7ffc17e8e000"],
  ["heap", "0x55dc3607b000"],
  ["libc kodi", "0x7f0f6a828000"],
  ["vdso", "0x7f0f6ab46000"],
  ["vsyscall", "0xffffffffff600000"],
  ["teshik", "0x0000800000000000"],
];
os.table(addrs.map(([nom, a]) => {
  const s = os.vm.split(a);
  return { nom, half: s.half, canonical: s.canonical, PGD: s.PGD, PUD: s.PUD, PMD: s.PMD, PTE: s.PTE, offset: s.offset };
}));
```

```text
 nom       | half          | canonical | PGD | PUD | PMD | PTE | offset
-----------+---------------+-----------+-----+-----+-----+-----+--------
 stack     | user          | true      | 255 | 496 | 191 | 142 | 0
 heap      | user          | true      | 171 | 368 | 432 | 123 | 0
 libc kodi | user          | true      | 254 | 61  | 340 | 40  | 0
 vdso      | user          | true      | 254 | 61  | 341 | 326 | 0
 vsyscall  | kernel        | true      | 511 | 511 | 507 | 0   | 0
 teshik    | non-canonical | false     | 256 | 0   | 0   | 0   | 0
```

Birinchi to'rt manzilning `PGD` indeksi 0..255 oralig'ida (255, 171, 254, 254): bu user yarmi. `vsyscall` esa `PGD = 511`, ya'ni kernel yarmining oxirgi yozuvi. Teshikning `PGD` indeksi 256, chunki 47-bit yoqilgan. Teshikdagi manzilda `canonical: false`: protsessor uni page table'gacha ham yetkazmaydi. `PGD` jadvalining pastki 256 ta yozuvi user xaritasini, yuqori 256 tasi kernel xaritasini ifodalaydi, va kernel yarmi barcha jarayonlarda bir xil.

### Mashq: hududlarni tasniflash

Yuqoridagi `kind` funksiyasini o'zingiz yozing. Starter hamma narsani `anon` deb qaytaradi.

```os run
type Region = { perms: string; path: string };

function kindOf(r: Region): string {
  // TODO: heap, stack, special, lib, text, data, rodata, anon
  return "anon";
}

function summarize(mapsText: string): Record<string, number> {
  const sum: Record<string, number> = {};
  for (const r of os.proc.maps(mapsText)) sum[kindOf(r)] = (sum[kindOf(r)] ?? 0) + r.kB;
  return sum;
}

console.log(summarize(os.proc.samples.maps));
```

```os test
const base = (path: string, perms: string) => ({ path, perms });
check("[heap] heap deb tanilgan", () => kindOf(base("[heap]", "rw-p")) === "heap");
check("[stack] va [vdso] farqlanadi", () => kindOf(base("[stack]", "rw-p")) === "stack" && kindOf(base("[vdso]", "r-xp")) === "special");
check("kutubxona kodi ham, rodata'si ham lib", () => kindOf(base("/usr/lib/x86_64-linux-gnu/libm.so.6", "r-xp")) === "lib" && kindOf(base("/usr/lib/libz.so.1", "r--p")) === "lib");
check("dastur binary'si ruxsat bo'yicha ajraladi", () => kindOf(base("/usr/bin/node", "r-xp")) === "text" && kindOf(base("/usr/bin/node", "rw-p")) === "data" && kindOf(base("/usr/bin/node", "r--p")) === "rodata");
check("nomsiz hudud anon", () => kindOf(base("", "rw-p")) === "anon");
check("summarize: namunaviy maps'da stack 148 kB", () => summarize(os.proc.samples.maps).stack === 148);
check("summarize: boshqa matnda ham ishlaydi", () => {
  const t = "00400000-00401000 r-xp 00000000 fe:00 5 /app/srv\n00401000-00403000 rw-p 00001000 fe:00 5 /app/srv\n01000000-01021000 rw-p 00000000 00:00 0 [heap]\n";
  const s = summarize(t);
  return s.text === 4 && s.data === 8 && s.heap === 132;
});
```

## Qachon qo'llamaslik kerak

Bu darsdagi bilim "xarita" haqida, shuning uchun uni noto'g'ri qo'llash xavfi ham shu yerda:

- **VSZ bo'yicha alarm qo'ymang.** `VmSize` mmap bilan zahiralangan hududlarni ham sanaydi. Garbage-collected runtime'lar (Go, JVM, V8) bu raqamni katta qilib qo'yadi. Production monitoring'ida RSS va konteyner uchun cgroup xotira hisobi (`memory.current`) ishlatiladi.
- **ASLR'ni o'chirmang.** Debug qulayligi uchun `randomize_va_space=0` qilib qoldirsangiz, hujumchi manzillarni oldindan biladi. Kerak bo'lsa bitta jarayon uchun `setarch -R` yoki `gdb` ning standart xulqidan foydalaning.
- **Manzilni identifikator sifatida saqlamang.** Log'ga yozilgan `0x7f...` manzil boshqa ishga tushirishda ma'nosiz. Funksiyani aniqlash uchun `binary + offset` yoki symbol ishlating (`addr2line`, `gdb info symbol`).
- **Stack'ni katta massivlar uchun ishlatmang.** 8 MiB limit oddiy. 8 MiB dan katta lokal massiv (`char buf[16<<20]`) `SIGSEGV` beradi. Thread stack'i odatda ham shu limit atrofida bo'ladi (21-dars).
- **`maps` faylini tez-tez o'qimang.** Har o'qishda kernel jarayonning VMA daraxtini aylanadi va xotira lock'ini ushlaydi. Monitoring agentida har soniyada minglab jarayon uchun `maps` o'qish tizimni sekinlashtiradi; `smaps_rollup` yengilroq.

## Production'da

- `cat /proc/<pid>/maps` yoki `pmap -x <pid>`: hududlar ro'yxati. `pmap -x` qo'shimcha `RSS` va `Dirty` ustunlarini beradi, ya'ni qaysi hudud haqiqatan RAM yeyayotganini ko'rsatadi. Bu mashinadagi `sleep` uchun jami `Kbytes 2728`, `RSS 1756` chiqdi: virtual va jismoniy o'lchamlar ikki xil.
- `grep -E 'VmSize|VmRSS|VmData|VmStk|VmExe|VmLib' /proc/<pid>/status`: umumiy ko'rinish. `VmData` heap va data, `VmLib` kutubxonalar.
- Qayta-qayta o'sib borayotgan nomsiz `rw-p` hududlar soni (`maps` qatorlari soni) arena yoki mmap oqishini ko'rsatadi. Qatorlar soni `vm.max_map_count` (default 65530) chegarasiga yaqinlashsa, `mmap` `ENOMEM` bera boshlaydi: Elasticsearch kabi servislarda bu qiymat ko'tarilishi shu sabab.
- `kernel.randomize_va_space` ni `sysctl kernel.randomize_va_space` bilan ko'ring.
- Segfault log'idagi manzilni `maps` bilan solishtiring: u qaysi VMA'ga tushadi (yoki hech biriga), shunga qarab sabab (null pointer, stack overflow, ruxsat buzilishi) aniqlanadi.

## Xulosa

- Address space - jarayonga xos virtual manzillar maydoni; kernel uni VMA hududlari ro'yxati sifatida saqlaydi va `/proc/<pid>/maps` da ko'rsatadi.
- Asosiy hududlar: text va rodata (fayldan, o'qish va bajarish), data va bss (yoziladigan private), heap (`brk`), mmap hududi (kutubxonalar, anonymous), stack (pastga o'sadi, `RLIMIT_STACK` bilan chegaralangan), vdso va vvar.
- ASLR manzillarni har ishga tushirishda sahifa chegarasida suradi; `kernel.randomize_va_space`, `setarch -R` va `gdb` buni boshqaradi.
- x86-64 da user yarmi 47 bit (`0x00007fffffffffff` gacha), kernel yarmi yuqorida, orasi canonical bo'lmagan teshik.
- `VmSize` barcha VMA yig'indisi, `VmRSS` jismoniy xotirada turgani: ular boshqa narsalar, alarm RSS yoki cgroup hisobiga qo'yiladi.
- Hududga tushmagan yoki ruxsatni buzgan murojaat `SIGSEGV` bilan tugaydi (exit kodi 139).
