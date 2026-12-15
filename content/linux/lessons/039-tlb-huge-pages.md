---
n: 39
slug: tlb-huge-pages
title: "TLB va huge pages (THP)"
summary: "TLB tarjimalar keshi: nega har murojaat page table'ni yurmaydi, TLB reach (yozuvlar soni x sahifa o'lchami) va working set katta bo'lganda TLB miss'lar. Huge page'lar (2 MiB va 1 GiB) bitta TLB yozuvi bilan ko'p xotirani qamraydi. Linux'da ikki mexanizm: hugetlbfs (oldindan ajratilgan pool) va Transparent Huge Pages (enabled, defrag, khugepaged). Real C dasturi 512 MiB'ni 4 KiB va THP bilan to'ldirib page fault'lar soni (131138 va 322) va tasodifiy o'qish vaqtini solishtiradi. Laboratoriyada TLB'ning hit rate'i modellanadi. THP'ning narxi: compaction to'xtashlari, xotira shishishi, fork va copy-on-write."
duration: 55
sources:
  - id: k-thp
    note: "Transparent Hugepage Support: enabled va defrag rejimlari (always, madvise, never, defer), khugepaged, sysfs va /proc/vmstat hisoblagichlari"
  - id: k-hugetlb
    note: "HugeTLB: /proc/meminfo dagi HugePages_* maydonlari, nr_hugepages pool, reserved va surplus sahifalar"
  - id: drepper-memory
    note: "TLB va virtual xotira narxi: tarjima keshi, miss narxi"
  - id: ostep
    note: "TLB mexanizmi: hit va miss, locality, TLB'ni jarayonlar orasida boshqarish"
quiz:
  - q: "64 yozuvli TLB va 4 KiB sahifalar bilan jarayon 512 MiB ni tasodifiy tartibda o'qiydi. TLB hit rate qanday bo'ladi va nega?"
    options:
      - "Yuqori: TLB har doim 90% dan oshadi, chunki u kesh"
      - "Juda past: TLB reach 64 x 4 KiB = 256 KiB, working set 512 MiB, tasodifiy murojaat deyarli har safar miss beradi"
      - "Nolga teng: TLB tasodifiy murojaatlarni umuman keshlamaydi"
      - "Hit rate faqat RAM hajmiga bog'liq"
    answer: 1
    explain: "Kesh samarali bo'lishi uchun locality kerak. Qamrov (reach) 256 KiB, working set 2048 baravar katta, tasodifiy murojaat uchun hit ehtimoli reach / working set atrofida bo'ladi. U nol emas (kichik ehtimol bilan hit bo'ladi) va RAM hajmiga bog'liq emas. Huge page reach'ni 512 baravar oshiradi."
  - q: "THP yoqilgan (`enabled = madvise`) tizimda Node.js servisi hech qachon `madvise(MADV_HUGEPAGE)` chaqirmaydi. Uning heap'i THP oladimi?"
    options:
      - "Ha: kernel hamma anonymous xotirani avtomatik 2 MiB bloklarga aylantiradi"
      - "Ha, lekin faqat swap yoqilgan bo'lsa"
      - "Yo'q: `madvise` rejimida THP faqat `MADV_HUGEPAGE` bilan belgilangan hududlarga beriladi; boshqa hududlar oddiy 4 KiB sahifalarda qoladi"
      - "Yo'q: THP faqat kernel xotirasi uchun"
    answer: 2
    explain: "`enabled` ning uchta qiymati: `always` (hamma mos hudud), `madvise` (faqat so'ragan hudud), `never`. Bu mashinada default `madvise`. THP anonymous va shmem uchun ishlaydi, kernel xotirasi uchun emas. Swap THP rejimiga ta'sir qilmaydi."
  - q: "512 MiB xotirani to'ldirishda `perf stat` 4 KiB sahifa bilan 131138, THP bilan 322 ta page-fault ko'rsatdi. Nega THP bilan to'ldirish tezroq (0.098 s ga qarshi 0.190 s)?"
    options:
      - "Har 2 MiB ga bitta fault (512 baravar kamroq kernelga kirish-chiqish va jadval yozuvlari), shuningdek jadval yurishlari kamayadi"
      - "THP xotirani nolga to'ldirmaydi"
      - "THP RAM o'rniga disk ishlatadi"
      - "Protsessor THP sahifalarga tezroq yozadi, chunki ular fizik jihatdan boshqacha"
    answer: 0
    explain: "512 MiB / 2 MiB = 256 ta fault (yana ~66 ta dasturning o'zi), 4 KiB bilan 131072 ta. Har fault kernelga o'tish va yozuv o'rnatish. Nollash baribir bajariladi (kernel 2 MiB ni nollaydi), shuning uchun yutuq fault sonining kamayishidan. Disk ishtirok etmaydi, fizik jihatdan farq yo'q."
  - q: "`fork()` dan keyin ota jarayon THP bilan qoplangan hududning bitta baytiga yozdi. Bu kernelda (6.18) real o'lchovda nima kuzatildi?"
    options:
      - "Hech narsa: huge sahifalar copy-on-write'dan ozod"
      - "Fork'dan keyin THP butun jarayon uchun o'chadi"
      - "Kernel butun 2 MiB ni nusxalaydi va jarayon xotirasi 2 MiB ga o'sadi"
      - "Kernel ulashilgan 2 MiB sahifani PTE darajasiga bo'ladi (split) va faqat 4 KiB nusxa oladi; shu hudud huge sahifa bo'lib qolmaydi (`AnonHugePages` kamayadi), birinchi yozuv esa oddiy 4 KiB copy-on-write'dan qimmatroq"
    answer: 3
    explain: "Ulashilgan huge sahifaga yozuv fault beradi, kernel PMD yozuvini bo'ladi va oddiy 4 KiB sahifa kabi nusxa oladi (42-darsda o'lchanadi: AnonHugePages 100 ta tegilgan 2 MiB hududga 204800 kB ga kamaydi). Yutuq: kam nusxa. Narx: huge sahifa yo'qoladi va yozuv sekinroq. Fork'dan keyin THP o'chib qolmaydi, qolgan hududlar huge bo'lib turadi."
  - q: "PostgreSQL'da `shared_buffers = 32GB`, 400 ta backend. THP emas, aynan hugetlbfs (`huge_pages = on`) tavsiya etilishining asosiy sababi?"
    options:
      - "hugetlbfs sahifalari swap'ga chiqadi va tezroq tiklanadi"
      - "Oldindan ajratilgan pool kafolatlangan (compaction'ga bog'liq emas), swap'ga tushmaydi va 2 MiB sahifalar page table hajmini 512 baravar kamaytiradi"
      - "hugetlbfs TLB'ni butunlay o'chiradi"
      - "THP shared memory bilan umuman ishlamaydi"
    answer: 1
    explain: "hugetlbfs pool'i boshdan ajratiladi, bo'laklanish tufayli ajratish muvaffaqiyatsiz bo'lishi mumkin emas (pool to'lmasa, ishga tushish xato bilan tugaydi), sahifalar swap'lanmaydi. 2 MiB sahifa bilan 400 backend uchun jadval hajmi 4 KiB'dagiga nisbatan 512 baravar kichik. THP shmem bilan ishlay oladi, lekin kafolat bermaydi."
  - q: "`/proc/vmstat` da `thp_fault_fallback` tez o'sib bormoqda, `AnonHugePages` esa kutilganidan kichik. Bu nimani bildiradi?"
    options:
      - "THP o'chirilgan"
      - "Dastur ko'p swap ishlatmoqda"
      - "Kernel 2 MiB sahifa so'ragan, lekin uzluksiz bo'sh 2 MiB blok topa olmagan (xotira bo'laklangan) va oddiy 4 KiB sahifaga qaytgan"
      - "TLB to'lgan"
    answer: 2
    explain: "Fallback - THP urinishi bo'ldi, lekin hozir mos bo'sh blok yo'q (yoki hududning tekislanishi mos emas). Sabab odatda bo'laklangan xotira (`defrag` sozlamasi compaction qanchalik tirishishini belgilaydi). THP o'chirilgan bo'lsa urinish ham bo'lmasdi (`thp_fault_alloc` ham o'smaydi)."
task:
  title: "TLB hit rate simulyatori"
  prompt: |
    `hitRate(addrs, entries, pageSize)` funksiyasini yozing. `os.vm.TLB` ning `entries` yozuvli nusxasini yarating (to'liq assotsiativ, LRU). Har manzil uchun `vpn = floor(addr / pageSize)` ni hisoblang: `lookup(vpn)` natijasi `undefined` bo'lsa (miss), `insert(vpn, vpn)` bilan qo'shing. Natija - hit'lar ulushi (`tlb.hitRate`).

    Qo'shimcha: `reach(entries, pageSize)` - TLB qamrovi (bayt): `entries * pageSize`.

    Testlar ketma-ket va aylanma (cyclic) murojaatlar, shuningdek 2 MiB sahifa bilan tekshiradi.
  lang: ts
  starter: |
    function hitRate(addrs: number[], entries: number, pageSize = 4096): number {
      const tlb = new os.vm.TLB({ entries });
      // TODO: har manzil uchun lookup, miss bo'lsa insert
      return tlb.hitRate;
    }

    function reach(entries: number, pageSize = 4096): number {
      // TODO
      return 0;
    }

    const seq = Array.from({ length: 1024 }, (_, i) => i * 8);
    console.log("ketma-ket:", hitRate(seq, 4), "reach:", os.human(reach(64)));
  solution: |
    function hitRate(addrs: number[], entries: number, pageSize = 4096): number {
      const tlb = new os.vm.TLB({ entries });
      for (const a of addrs) {
        const vpn = Math.floor(a / pageSize);
        if (tlb.lookup(vpn) === undefined) tlb.insert(vpn, vpn);
      }
      return tlb.hitRate;
    }

    function reach(entries: number, pageSize = 4096): number {
      return entries * pageSize;
    }

    const seq = Array.from({ length: 1024 }, (_, i) => i * 8);
    console.log("ketma-ket:", hitRate(seq, 4), "reach:", os.human(reach(64)));
  solutionNotes: |
    - Miss bo'lganda yozuv TLB'ga kiritiladi: keyingi murojaat shu sahifaga hit bo'ladi. Faqat birinchi murojaat miss.
    - 8 baytlik qadam bilan 1024 murojaat 2 sahifani qamraydi: 2 miss, 1022 hit, ya'ni 0.998 (locality).
    - Aylanma murojaat sahifalar soni yozuvlardan bittaga ko'p bo'lganda LRU uchun eng yomon holat: har safar eng eskisi chiqarib yuboriladi, kerak bo'lgani esa aynan o'sha. Hit rate nol.
    - `pageSize` ni 2 MiB qilsak, bir xil manzillar kamroq sahifaga tushadi va reach 512 baravar oshadi.
  checklist:
    - "`vpn = floor(addr / pageSize)`"
    - "Miss bo'lsa `insert` chaqiriladi"
    - "Natija `tlb.hitRate` (hit / jami)"
    - "`reach = entries * pageSize`"
---

## Muammo

Servis 200 GB li yirik in-memory indeks bilan ishlaydi (Redis, JVM heap yoki o'zingiz yozgan kesh). RAM yetarli, swap yo'q, CPU ham band emas, lekin latency kutilganidan yuqori va `perf` TLB miss'lar ulushi katta ekanini ko'rsatadi. Boshqa kuni sizdan oldin kimdir THP'ni `always` qilib qo'ygan va Redis log'ida ogohlantirish chiqdi, `BGSAVE` paytida p99 sakrab ketdi. Uchinchi holat: PostgreSQL katta `shared_buffers` bilan ishga tushmayapti, xatosi `could not map anonymous shared memory`.

Uchalasi bitta mavzuga tegishli: tarjima keshi (TLB) va undan unumli foydalanish uchun katta sahifalar. 38-darsda har murojaat to'rt jadval o'qishiga aylanishini ko'rdik. Bu darsda shu narxni nima yashiradi va u qachon yetmay qoladi, huge page'lar nimani tuzatadi va nimani buzadi.

## Asosiy g'oya

### TLB: tarjimalar keshi

**TLB** (translation lookaside buffer) protsessor ichidagi kichik kesh: u yaqinda qilingan tarjimalarni (`vpn` -> `pfn` va ruxsat bitlari) saqlaydi. Murojaat paytida protsessor avval TLB'ga qaraydi. **Hit** bo'lsa tarjima bir necha nanosekundlarning ulushida tugaydi va jadval o'qilmaydi. **Miss** bo'lsa protsessor page table'ni yuradi (walk, 38-dars), natijani TLB'ga kiritadi va davom etadi. Miss narxi walk'ning o'zi: to'rtta xotira o'qishi, ularning ko'pi protsessor keshlarida topiladi, lekin baribir hit'dan qimmat.

TLB kichik (o'nlab yuzlab yozuv, ko'p darajali), chunki u protsessorning tezkor qismida joylashgan. Uning samaradorligi ikkita narsaga bog'liq:

- **Locality.** Ketma-ket yoki qayta-qayta bir joyga murojaat hit beradi: 4 KiB sahifa ichida 512 ta 8 baytli o'qish bitta miss va 511 hit.
- **TLB reach (qamrov)**: yozuvlar soni x sahifa o'lchami. 64 yozuv va 4 KiB sahifa bilan reach 256 KiB. Working set shundan katta va murojaat tarqoq bo'lsa, TLB doimiy miss beradi.

Working set (aktiv ishlatiladigan xotira) gigabaytlarda bo'lsa, 4 KiB sahifalar bilan TLB hech qachon yetmaydi. Ikki yo'l bor: yozuvlar sonini oshirish (protsessor ishlab chiqaruvchisi qiladi) yoki har yozuv qamrab oladigan hajmni oshirish: katta sahifalar.

### Huge page'lar

x86-64 da uchta sahifa o'lchami: 4 KiB (PTE), 2 MiB (PMD yozuvi PS biti bilan), 1 GiB (PUD yozuvi). Huge sahifada walk qisqaradi (2 MiB uchun 3 o'qish) va, eng muhimi, bitta TLB yozuvi 2 MiB ni qamraydi: 64 yozuv x 2 MiB = 128 MiB reach (4 KiB bilan 256 KiB edi), ya'ni 512 baravar ko'p. Qo'shimcha foyda: page table kichrayadi (PTE jadvallari yo'q) va 2 MiB uchun bitta page fault.

Linux'da huge page olishning ikki yo'li bor:

1. **HugeTLB (hugetlbfs)**: oldindan ajratilgan alohida pool. Administrator `vm.nr_hugepages` bilan sahifalar sonini belgilaydi, dastur ularni `mmap(MAP_HUGETLB)` yoki hugetlbfs fayli orqali oladi. Pool'dagi sahifalar kafolatlangan, lekin ular oddiy RAM'dan ajratib olingan va swap'ga chiqmaydi. Holat `/proc/meminfo` da: `HugePages_Total`, `HugePages_Free`, `HugePages_Rsvd`, `HugePages_Surp`, `Hugepagesize`, `Hugetlb`.
2. **THP (Transparent Huge Pages)**: kernel o'zi, dastur o'zgarmagan holda 2 MiB sahifalarni beradi. Sozlamalar `/sys/kernel/mm/transparent_hugepage/`.

Bu mashinada pool bo'sh (`HugePages_Total: 0`, `Hugepagesize: 2048 kB`), THP esa quyidagicha:

```bash
cat /sys/kernel/mm/transparent_hugepage/enabled
cat /sys/kernel/mm/transparent_hugepage/defrag
cat /sys/kernel/mm/transparent_hugepage/hpage_pmd_size
```

```text
always [madvise] never
always defer defer+madvise [madvise] never
2097152
```

Qavs ichidagisi faol qiymat. `enabled = madvise` degani THP faqat `madvise(addr, len, MADV_HUGEPAGE)` bilan belgilangan hududlarda beriladi. `always` hamma mos anonymous hududda. `never` o'chirilgan. Katta sahifa hajmi `hpage_pmd_size` = 2097152 bayt (2 MiB).

## Chuqurroq: THP qanday ishlaydi

### Page fault ichida

Anonymous hududga birinchi marta tegilganda kernel quyidagicha qaror qiladi (40-dars). Agar THP bu hudud uchun ruxsat etilgan bo'lsa, hududning bir 2 MiB tekislangan oralig'i to'liq VMA ichida bo'lsa va buddy allocator (44-dars) 2 MiB uzluksiz bo'sh blokni (order 9) bera olsa, kernel butun 2 MiB ni nollaydi va bitta PMD yozuvi bilan bog'laydi. Aks holda oddiy 4 KiB sahifaga qaytadi (**fallback**, `thp_fault_fallback`). `defrag` sozlamasi bo'sh blok topilmaganda nima qilinishini belgilaydi: `always` yoki `madvise` (so'ragan hududlar uchun) rejimida allocation to'g'ridan-to'g'ri reclaim va compaction (bo'sh joyni birlashtirish) qiladi, ya'ni jarayon kutadi. `defer` rejimida fon oqimlar (`kswapd`, `kcompactd`) ishlaydi va jarayon kutmasdan 4 KiB bilan davom etadi. `never` hech qachon urinmaydi.

### khugepaged va bo'linish

Fon oqim `khugepaged` mavjud 4 KiB sahifalarni vaqti-vaqti bilan skanerlaydi va bir 2 MiB oralig'ida ko'pi band bo'lsa, ularni birlashtirib bitta huge sahifaga ("collapse") aylantiradi. Teskari yo'nalish: huge sahifa **bo'linadi** (split), agar uning bir qismiga `munmap`, `mprotect`, `madvise(DONTNEED)` qilinsa, qismi swap'ga chiqarilsa yoki xotira bosimi ostida kam ishlatilgan deb topilsa. Bo'lingan sahifa oddiy 4 KiB sahifalar to'plamiga aylanadi.

Kernel THP uchun PTE jadvalini ham oldindan ajratib saqlaydi (deposit): bo'linish paytida ajratish muvaffaqiyatsiz bo'lmasligi uchun. Shu sababdan THP yoqilganda `VmPTE` kutilganchalik kamaymaydi: quyida o'lchovda ham shu ko'rinadi.

### mTHP va ma'lumotlar

Yangi yadrolarda multi-size THP (mTHP) ham bor: 16 KiB, 64 KiB kabi oraliq o'lchamlar, ular PTE orqali xaritalanadi, lekin fault'larni kamaytiradi va kechikish sakrashi 2 MiB variantidan kichikroq. Mavzuga chuqur kirmaymiz; o'lchamlar `hugepages-<size>kB/enabled` fayllarida.

### Narx: nima yomonlashadi

- **Compaction to'xtashlari.** Bo'laklangan xotirada 2 MiB blok topish uchun kernel sahifalarni ko'chiradi. `always` yoki `madvise` defrag rejimida bu fault ichida bo'ladi va latency spike beradi (`compact_stall`).
- **Xotira shishishi.** Hududdagi bitta bayt 2 MiB ni RAM'ga tushiradi: tarqoq tegadigan dasturlarda RSS kutilganidan katta bo'ladi.
- **Fork va copy-on-write.** Fork'dan keyin ulashilgan huge sahifaga yozuv kernelda PMD'ni bo'lishga (split) olib keladi: nusxa faqat 4 KiB, lekin hudud huge sahifaligini yo'qotadi va birinchi yozuv sekinroq (42-darsda o'lchanadi). Redis kabi fork qiladigan servislar hujjatlari THP'ni o'chirishni tavsiya qiladi; o'z kernelingizda ta'sirni o'lchang.
- **Nollash narxi.** Fault'lar kam, lekin har biri 2 MiB ni nollaydi: umumiy ish baravar, faqat bir joyga to'planadi (latency'ga ta'sir).

### Real o'lchov

Quyidagi C dasturi 512 MiB oladi (2 MiB ga tekislangan), `madvise` bilan ikki variantda (`MADV_NOHUGEPAGE` va `MADV_HUGEPAGE`) har sahifaga tegib chiqadi, keyin tasodifiy 40 million 8 baytli o'qish qiladi:

```c
char *a = (char*)(((uintptr_t)raw + al - 1) & ~(al - 1));   // 2 MiB tekislash
madvise(a, sz, huge ? MADV_HUGEPAGE : MADV_NOHUGEPAGE);
for (size_t i = 0; i < sz; i += 4096) a[i] = 1;              // to'ldirish
for (long i = 0; i < 40000000; i++) { /* xorshift */ s += w[x % n]; }
```

```text
4K     : to'ldirish 0.190 s, AnonHugePages=0 kB, VmPTE=1068 kB, VmRSS=525784 kB
4K     : 40M tasodifiy o'qish 0.630 s (s=0)
THP    : to'ldirish 0.098 s, AnonHugePages=524288 kB, VmPTE=1068 kB, VmRSS=525788 kB
THP    : 40M tasodifiy o'qish 0.410 s (s=0)
```

Page fault'lar soni `perf stat -e page-faults` bilan alohida o'lchandi:

```text
4K:   131138 page-faults
THP:     322 page-faults
```

Natijalar: THP bilan `AnonHugePages` 524288 kB, ya'ni hudud to'liq huge sahifalarda. Fault'lar 131138 dan 322 ga tushdi (512 MiB / 2 MiB = 256 ta fault va dasturning o'z fault'lari). To'ldirish 0.19 dan 0.098 s ga, tasodifiy o'qish 0.63 dan 0.41 s ga tushdi. `VmPTE` bir xil qoldi: THP uchun ajratilgan depozit jadvallar hisobga kiradi (yuqorida aytilgan). Bu bitta virtual mashinada (Firecracker, nested paging bilan) olingan natija va tezlashish ulushi servisingizda boshqacha bo'ladi. Virtual muhitda TLB miss yanada qimmat (walk ikki jadval ichida), shuning uchun THP foydasi odatda bu yerda kattaroq. `perf stat -e dTLB-load-misses` bu mashinada `<not supported>` chiqdi: virtual protsessorda hardware hisoblagichlar yo'q, shuning uchun miss sonini bevosita ko'rsata olmaymiz.

Global THP statistikasi `/proc/vmstat` da:

```bash
grep -E '^(thp_fault_alloc|thp_fault_fallback|thp_split_page|compact_stall) ' /proc/vmstat
```

```text
compact_stall 0
thp_fault_alloc 772
thp_fault_fallback 0
thp_split_page 0
```

`thp_fault_alloc` muvaffaqiyatli huge fault'lar, `thp_fault_fallback` urinish bo'ldi-yu, 2 MiB blok topilmagan holatlar. Bu hisoblagichlar tizim bo'yicha umumiy (bu mashinada boshqa jarayonlar ham ishlagan).

## Misol: TLB va reach

Birinchi blok turli sahifa o'lchamlari uchun reach'ni hisoblaydi: 64 yozuvli TLB va 1536 yozuvli TLB (yuz minglab sahifa uchun juda kam).

```os run
const sizes = [["4 KiB", 4096], ["2 MiB", 2 ** 21], ["1 GiB", 2 ** 30]] as const;
os.table(sizes.map(([nom, ps]) => ({
  sahifa: nom,
  "reach (64 yozuv)": os.human(64 * ps),
  "reach (1536 yozuv)": os.human(1536 * ps),
  "512 MiB uchun sahifalar": Math.ceil(2 ** 29 / ps),
})));
```

```text
 sahifa | reach (64 yozuv) | reach (1536 yozuv) | 512 MiB uchun sahifalar
--------+------------------+--------------------+-------------------------
 4 KiB  | 256.0K           | 6.0M               | 131072
 2 MiB  | 128.0M           | 3.0G               | 256
 1 GiB  | 64.0G            | 1.5T               | 1
```

4 KiB sahifa bilan 512 MiB ni 131072 ta sahifa tashkil qiladi, 64 yozuvli TLB esa 256 KiB ni qamraydi. 2 MiB sahifa bilan 256 ta sahifa yetarli, 1536 yozuvli TLB butun hududni sig'diradi. Real protsessorlarda TLB hajmlari boshqacha va sahifa o'lchamiga qarab bo'linadi, shuning uchun bu jadval tartibini ko'rsatadi, aniq qiymatni protsessor hujjatidan olish kerak.

Ikkinchi blok `os.vm.TLB` bilan uch murojaat naqshini 4 KiB va 2 MiB sahifalarda solishtiradi. Working set 512 MiB, 64 yozuvli to'liq assotsiativ LRU TLB.

```os run
const WS = 512 * 2 ** 20;
const rnd = os.prng(42);
const N = 100000;
const patterns: Record<string, number[]> = {
  "ketma-ket (8 bayt qadam)": Array.from({ length: N }, (_, i) => i * 8),
  "tasodifiy": Array.from({ length: N }, () => Math.floor(rnd() * WS)),
  "kichik working set (1 MiB)": Array.from({ length: N }, () => Math.floor(rnd() * 2 ** 20)),
};
const rows = Object.entries(patterns).map(([nom, addrs]) => {
  const res: Record<string, string | number> = { naqsh: nom };
  for (const [tag, ps] of [["4K", 4096], ["2M", 2 ** 21]] as const) {
    const tlb = new os.vm.TLB({ entries: 64 });
    for (const a of addrs) {
      const vpn = Math.floor(a / ps);
      if (tlb.lookup(vpn) === undefined) tlb.insert(vpn, vpn);
    }
    res["hit " + tag] = tlb.hitRate;
  }
  return res;
});
os.table(rows);
```

```text
 naqsh                      | hit 4K | hit 2M
----------------------------+--------+--------
 ketma-ket (8 bayt qadam)   | 0.998  | 1
 tasodifiy                  | 0      | 0.249
 kichik working set (1 MiB) | 0.251  | 1
```

Ketma-ket murojaat har ikki holatda yuqori hit beradi (locality): 4 KiB'da har 512 murojaatdan bittasi miss, 2 MiB'da undan ham kam. Kichik working set (1 MiB) 4 KiB sahifada 256 sahifa, TLB'dan katta, shuning uchun hit past; 2 MiB'da u bitta sahifa va hit deyarli 1. Tasodifiy murojaat 512 MiB bo'yicha: 4 KiB bilan hit rate deyarli nol, 2 MiB bilan esa 256 ta sahifadan 64 tasi TLB'da, ya'ni hit rate 64/256 = 0.25 atrofida. Bu real kuzatuvdagi tasodifiy o'qishning tezlashishini tushuntiradi: miss'lar ulushi keskin kamaydi. Modelda faqat hit rate o'lchanadi, real tezlik walk narxiga ham bog'liq.

Uchinchi blok 2 MiB sahifa uchun page table'ni 3 darajada quradi (PS biti PMD'da) va walk uzunligini solishtiradi.

```os run
const p4k = new os.vm.PageTable();
p4k.map(0x200000, 0x100);
const p2m = new os.vm.PageTable({ levels: 3, pageBits: 21 });
p2m.map(0x200000, 0x1);
const a = p4k.translate(0x200123);
const b = p2m.translate(0x200123);
os.table([
  { sahifa: "4 KiB", darajalar: 4, "walk o'qishlari": a.memoryAccesses, jadvallar: p4k.tables, fizik: a.ok ? a.paddrHex : a.fault },
  { sahifa: "2 MiB", darajalar: 3, "walk o'qishlari": b.memoryAccesses, jadvallar: p2m.tables, fizik: b.ok ? b.paddrHex : b.fault },
]);
```

```text
 sahifa | darajalar | walk o'qishlari | jadvallar | fizik
--------+-----------+-----------------+-----------+----------
 4 KiB  | 4         | 4               | 4         | 0x100123
 2 MiB  | 3         | 3               | 3         | 0x200123
```

2 MiB sahifada walk uch o'qish bilan tugaydi va PTE jadvali umuman yaratilmaydi (jadvallar 4 emas 3). Offset endi 21 bit: manzilning pastki 21 biti (shu jumladan `0x123`) frame boshiga qo'shiladi. Model 2 MiB sahifani uch darajali jadval sifatida ifodalaydi; haqiqiy protsessorda bu to'rt darajali daraxtning PMD yozuvida PS biti bilan to'xtashi.

### Mashq: TLB hit rate

```os run
function hitRate(addrs: number[], entries: number, pageSize = 4096): number {
  const tlb = new os.vm.TLB({ entries });
  // TODO: har manzil uchun lookup, miss bo'lsa insert
  return tlb.hitRate;
}

function reach(entries: number, pageSize = 4096): number {
  // TODO
  return 0;
}

const seq = Array.from({ length: 1024 }, (_, i) => i * 8);
console.log("ketma-ket:", hitRate(seq, 4), "reach:", os.human(reach(64)));
```

```os test
const cyc = Array.from({ length: 200 }, (_, i) => (i % 5) * 4096);
check("ketma-ket 8 bayt qadam: 2 miss, hit rate 0.998", () => hitRate(Array.from({ length: 1024 }, (_, i) => i * 8), 4) === 0.998);
check("aylanma 5 sahifa, 4 yozuv (LRU): hit 0", () => hitRate(cyc, 4) === 0);
check("aylanma 5 sahifa, 5 yozuv: faqat 5 ta miss", () => hitRate(cyc, 5) === 0.975);
check("2 MiB sahifa: xuddi shu manzillar bir sahifaga tushadi", () => hitRate(Array.from({ length: 100 }, (_, i) => i * 4096), 2, 2 ** 21) === 0.99);
check("reach 4 KiB bilan", () => reach(64) === 262144);
check("reach 2 MiB bilan", () => reach(64, 2 ** 21) === 134217728);
```

## Qachon qo'llamaslik kerak

- **THP `always` ni hamma uchun yoqmang.** Bu mashinada default `madvise` (kernel hujjatida `defrag` uchun `madvise` default deb yozilgan, `enabled` ning boshlang'ich qiymati esa kernel build sozlamasiga bog'liq): xotirani ko'p yeyish xavfi bor dasturlar o'zi tanlasin. Ma'lumotlar bazalari (Redis, MongoDB va boshqa), ayniqsa fork yoki tarqoq kichik obyekt bilan ishlaydiganlar, THP'ni o'chirishni tavsiya qiladi. Qaror o'z yukingizda o'lchov bilan qilinadi.
- **THP'ni kechikishga sezgir servisda sinamasdan yoqmang.** `defrag` rejimi (`always`, `defer+madvise`) allocation'ni compaction'ni kutishga majbur qilishi mumkin: bu p99 sakrashlari.
- **Kichik xotirali va qisqa umrli jarayonlarga foyda bermaydi.** 2 MiB dan kichik hududlar uchun THP ishlamaydi (tekislash va hajm talabi). Node.js worker'ida heap'ning katta qismi V8 tomonidan boshqariladi; foyda alohida o'lchanadi.
- **hugetlbfs pool'ni "ehtiyot uchun" katta qilmang.** Ajratilgan sahifalar boshqa maqsadga ishlatilmaydi va swap'ga chiqmaydi. Hajmni `shared_buffers` kabi aniq talab bo'yicha hisoblang; ortiqchasi oddiy xotirani kamaytiradi.
- **Konteyner ichida THP'ni o'zgartirib bo'lmaydi.** `/sys/kernel/mm/transparent_hugepage` host darajasida: bir hostdagi hamma konteyner bir sozlamani ko'radi. Kubernetes'da alohida huge page resursi (`hugepages-2Mi`) bor.
- **TLB miss muammosini taxmin qilmang.** Avval o'lchang: hardware hisoblagichlar bor mashinada `perf stat -e dTLB-load-misses,dTLB-loads`. Ko'p holatda sekinlik TLB'dan emas, keshdan yoki algoritmdan.

## Production'da

- `cat /sys/kernel/mm/transparent_hugepage/enabled` va `defrag`: joriy rejim. O'zgartirish `echo madvise > .../enabled` (qayta yuklashgacha, doimiy qilish uchun boot parametri yoki systemd tmpfiles).
- `grep -E 'AnonHugePages|HugePages_|Hugepagesize|Hugetlb' /proc/meminfo`: tizim bo'yicha THP va hugetlb. Jarayon bo'yicha `grep AnonHugePages /proc/<pid>/smaps_rollup`.
- `/proc/vmstat`: `thp_fault_alloc`, `thp_fault_fallback`, `thp_split_page`, `thp_collapse_alloc`, `compact_stall`. `thp_fault_fallback` va `compact_stall` o'sishi xotira bo'laklanganini va compaction kechikishini bildiradi.
- hugetlbfs: `sysctl vm.nr_hugepages=<n>` bilan pool ajratiladi (xotira bo'laklangan bo'lsa yuklangandan keyin kamroq bo'lishi mumkin: `HugePages_Total` ni tekshiring). PostgreSQL uchun `huge_pages = try` yoki `on`.
- `perf stat -e page-faults,dTLB-load-misses,dTLB-loads ./app`: fault'lar soni (software hisoblagich, hamma yerda ishlaydi) va TLB miss'lar (faqat hardware hisoblagich mavjud bo'lganda).
- Latency spike'ni THP bilan bog'lashda `compact_stall` va `thp_*` o'sishini sakrash vaqtiga solishtiring; tasdiqlansa `enabled=madvise` yoki `never` bilan sinab ko'ring.

## Xulosa

- TLB tarjimalarni keshlaydi: hit page table yurishini yo'qotadi, miss to'rt o'qishga tushadi. Samaradorlik locality va reach (yozuvlar x sahifa o'lchami) ga bog'liq.
- Working set reach'dan ancha katta va murojaat tarqoq bo'lsa, TLB miss'lar bottleneck bo'ladi. 2 MiB sahifa reach'ni 512 baravar oshiradi, page table'ni qisqartiradi va fault'larni kamaytiradi.
- Linux'da hugetlbfs (oldindan ajratilgan pool, kafolatli, swap'lanmaydi) va THP (avtomatik; `enabled`: always, madvise, never; `defrag`; khugepaged) bor.
- Real o'lchov: 512 MiB ni to'ldirishda fault'lar 131138 dan 322 ga, tasodifiy o'qish 0.63 dan 0.41 s ga tushdi (virtual mashinada, bir sinov).
- THP narxi: compaction to'xtashlari, xotira shishishi, fork'dan keyin huge sahifaning bo'linishi; shuning uchun default `madvise` va ma'lumotlar bazalarida ko'pincha o'chiriladi.
- Kuzatuv: `AnonHugePages`, `/proc/vmstat` dagi `thp_*` va `compact_stall`, `perf stat` fault va TLB hisoblagichlari.
