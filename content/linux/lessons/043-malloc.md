---
n: 43
slug: malloc
title: "malloc ichida: brk, mmap, arena va fragmentation"
summary: "malloc yadro emas, foydalanuvchi kutubxonasi: u yadrodan faqat ikki yo'l bilan xotira oladi, kichik so'rovlar uchun brk (heap), 128 KiB dan kattalar uchun mmap. free() esa xotirani odatda yadroga qaytarmaydi, shuning uchun RSS tushmaydi. Real C dasturlari bilan strace'da brk va mmap chegarasini, dinamik threshold'ni, malloc_trim va madvise'ni, fragmentation tufayli heap o'sishini (5 MB bo'sh bo'lsa ham 4 MB kengayish) va thread arena'larini (40 thread, 32 arena, VmSize 2.3 GB, RSS 2 MB) o'lchaymiz. Laboratoriyada os.mem.Heap modelida first, best va next fit, coalescing va fragmentation hisobi."
duration: 55
sources:
  - id: glibc-malloc
    note: "glibc malloc ichki tuzilishi: arena, heap, chunk, bin'lar va thread'lar bilan ishlash"
  - id: man-malloc
    note: "malloc(3): MMAP_THRESHOLD 128 kB, sbrk va mmap ishlatilishi, thread arena'lari, ko'p thread'da mutex bahosi"
  - id: man-mallopt
    note: "mallopt(3): M_MMAP_THRESHOLD, M_TRIM_THRESHOLD, M_TOP_PAD (hammasi 128*1024), dinamik threshold, M_ARENA_MAX va MALLOC_ARENA_MAX"
  - id: man-brk
    note: "brk(2) va sbrk(2): program break, heap'ni kengaytirish va qisqartirish"
  - id: ostep
    note: "bo'sh xotirani boshqarish: first, best, next fit va coalescing"
quiz:
  - q: "Dastur 10000 ta 1000 baytlik blok oldi (RSS 11740 kB), so'ng 9999 tasini free qildi, lekin oxirgisi tirik qoldi. RSS 11740 kB bo'lib qolaveradi. `malloc_trim(0)` dan keyin esa 1908 kB. Nega free RSS'ni tushirmadi?"
    options:
      - "free() bloklarni allocator'ning bo'sh ro'yxatiga qaytaradi, yadroga emas; heap tepasida tirik blok turgani uchun brk'ni qisqartirib bo'lmaydi. malloc_trim ichki bo'sh sahifalarni madvise(MADV_DONTNEED) bilan qaytaradi"
      - "Yadro RSS'ni faqat jarayon tugaganda yangilaydi"
      - "Dastur xotira oqizgan (leak), shuning uchun RSS tushmaydi"
      - "malloc_trim bloklarni ma'lumotlarini nollaydi, shuning uchun RSS tushadi"
    answer: 0
    explain: "free() yadro chaqiruvi emas, u blokni allocator'ning bo'sh ro'yxatiga qo'yadi (mallinfo2'da fordblks 10123248 bayt bo'sh, uordblks 14352 band). brk faqat tepadagi bo'sh qismni qaytara oladi, tepada esa tirik blok turibdi. `strace` malloc_trim(0) da `madvise(..., 10067968, MADV_DONTNEED)` ni ko'rsatdi: sahifalar qaytdi, manzil esa heap'ga tegishli bo'lib qoldi."
  - q: "`strace` da `malloc(131000)` faqat `brk` chaqirdi, `malloc(200000)` esa `mmap(NULL, 200704, ...)` chaqirdi. Nega aynan 200704 bayt va nega har xil yo'l?"
    options:
      - "Yadro har doim 200000 ni 200704 ga yaxlitlaydi, malloc'dan qat'i nazar"
      - "131000 qattiq diskka yoziladi, 200000 esa RAM'da qoladi"
      - "200000 bayt boshlang'ich threshold (128 KiB = 131072) dan katta, shuning uchun alohida mmap; uzunlik 200000 + 16 bayt sarlavha, sahifaga (4096) yaxlitlanib 49 sahifa, ya'ni 200704"
      - "131000 ni kichik deb hisoblanadi, chunki malloc faqat 100000 bayt gacha brk ishlatadi"
    answer: 2
    explain: "Chegara 131072 bayt: 131000 undan kichik, shuning uchun heap'dan beriladi (brk bilan heap kengaydi). 200000 + 16 = 200016 bayt, 4096 ga bo'lganda 48.8, ya'ni 49 sahifa = 200704 bayt. Qaytgan pointer mmap manzilidan 0x10 (16) bayt keyin: malloc(200000)=0x7fcd840aa010, mmap esa 0x7fcd840aa000."
  - q: "`malloc(1 MiB)` birinchi marta mmap qildi, `free` esa munmap qildi. Ikkinchi `malloc(1 MiB)` brk bilan heap'dan berildi, uchinchisida hech qanday syscall bo'lmadi. Nima o'zgardi?"
    options:
      - "Yadro mmap'ni o'chirib qo'ydi"
      - "malloc ikkinchi chaqiruvda heap'ga o'tishni tasodifiy tanlaydi"
      - "RLIMIT_DATA tugadi"
      - "Dinamik threshold: mmap qilingan blok free qilinganda glibc threshold'ni shu blok o'lchamiga ko'taradi (va trim threshold'ni uning ikki baravariga), keyingi shunday so'rovlar heap'dan beriladi"
    answer: 3
    explain: "mallopt(3): threshold'dan katta va DEFAULT_MMAP_THRESHOLD_MAX'dan kichik (64 bitda 4*1024*1024*sizeof(long)) blok free qilinsa, threshold yuqoriga suriladi, trim threshold esa uning ikki baravariga. Uchinchi so'rov heap'da qolgan bo'sh joydan berildi, shuning uchun syscall chiqmadi. M_MMAP_THRESHOLD yoki boshqa tegishli parametr qo'lda berilsa, bu moslashuv o'chadi."
  - q: "Heap'da 5000 ta 1000 baytlik teshik bor (jami 5 MB bo'sh). Dastur 40 ta 100000 baytlik blok so'radi: heap yana 3.98 MB o'sdi, bo'sh joy esa deyarli kamaymadi (5.09 MB dan 5.06 MB ga). Bu nima?"
    options:
      - "Tashqi fragmentation: bo'sh joy yetarli, lekin bo'laklarga bo'lingan, hech bir teshik 100000 baytga sig'maydi, shuning uchun allocator heap'ni kengaytirdi"
      - "Ichki fragmentation: har blok sarlavhasi 100000 bayt"
      - "Xotira oqishi: free qilingan teshiklar yadroga qaytib ketgan"
      - "Page cache heap'ni to'ldirgan"
    answer: 0
    explain: "Jami bo'sh 5089888 bayt, lekin bo'sh bloklarning aksariyati 1008 baytlik teshik, tepada esa bor-yo'g'i 51312 bayt qoldiq (boshlang'ich fordblks). 100000 baytlik so'rov uchun hech biri yetmaydi, teshiklar yonma-yon emas (orasida tirik bloklar), coalescing ularni birlashtira olmaydi. Natija: arena 10137600 dan 14118912 bayt gacha o'sdi (3981312 bayt), bo'sh 5064928 bayt bo'lib qoldi."
  - q: "40 thread malloc qildi. malloc_info 32 arena ko'rsatdi (mashinada 4 CPU), VmSize 2362164 kB, VmRSS esa 2264 kB. `MALLOC_ARENA_MAX=1` bilan VmSize 330548 kB. Qaysi xulosa to'g'ri?"
    options:
      - "RSS 2.3 GB, chunki VmSize xotira sarfini aniq ko'rsatadi"
      - "Arena'lar sonini cheklash faqat tezlikni oshiradi, xotiraga ta'sir qilmaydi"
      - "Har arena 64 MiB manzil maydonini oldindan zahiralaydi (VmSize o'sadi), jismoniy xotira (RSS) esa faqat tegilgan sahifalar uchun; haqiqiy xavf shundaki, bir arena'da bo'shagan xotira boshqa thread'ga ketmaydi, ko'p arena esa ko'proq RSS beradi"
      - "Arena'lar faqat thread soni 32 dan oshganda yaratiladi"
    answer: 2
    explain: "Maps'da thread arena'si 64 MiB chegarasiga tekislangan hudud: boshida kichik rw-p qismi (0x21000), qolgani ---p (zahira). VmSize shuning uchun katta, RSS esa kichik. MALLOC_ARENA_MAX=1 VmSize'ni 2362164 dan 330548 kB gacha tushirdi, lekin barcha thread'lar bitta mutex uchun bahslashadi. Konteyner limiti va RSS uchun muhimi: har arena o'z bo'sh ro'yxatini ushlab turadi."
  - q: "Servisda `mallinfo2` ko'rsatdi: uordblks 800 MB, fordblks 3 GB, RSS 3.9 GB. Dastur xotirasi oqayotganga o'xshaydi. Birinchi navbatda nima to'g'ri?"
    options:
      - "Darhol `vm.overcommit_memory` ni 0 ga qaytarish"
      - "Bu oqish emas: 3 GB allocator ichida bo'sh turibdi (fragmentation yoki trim bo'lmagan heap). malloc_trim(0), arena'lar sonini cheklash yoki boshqa allocator bilan sinab ko'rish kerak, band hajm (800 MB) esa kuzatiladi"
      - "uordblks'ni oshirish uchun ko'proq RAM qo'shish"
      - "Konteyner limitini 4 GB dan oshirish: muammo hal bo'ladi"
    answer: 1
    explain: "uordblks - dastur ushlab turgan band bloklar, fordblks - allocator ichidagi bo'sh bloklar (yadroga qaytarilmagan). Haqiqiy oqishda uordblks o'sadi. Bu yerda band 800 MB, bo'sh 3 GB: bu fragmentation/qaytarilmagan xotira. Real o'lchovda (10000 blok) malloc_trim(0) RSS'ni 11736 dan 1904 kB ga tushirdi."
  - q: "Laboratoriya modelida `os.mem.Heap` next fit bilan 300 ta so'rovdan keyin heap'ni 36864 baytga kengaytirdi, first va best fit esa 0 ga. Nega next fit kengaydi?"
    options:
      - "Next fit har safar eng kichik mos teshikni qidiradi, shuning uchun u sekin"
      - "Next fit oxirgi ajratilgan joydan qidirishni davom ettiradi va oldingi teshiklarni o'tkazib yuboradi; teshiklar to'planib, ishlatilmay qoladi va heap kengayadi"
      - "Next fit coalescing qilmaydi"
      - "Next fit mmap ishlatadi"
    answer: 1
    explain: "Next fit qidiruvni oxirgi ajratilgan blokdan keyingi joydan boshlaydi (modelda `nextAt`), shuning uchun heap boshidagi bo'sh teshiklar kech ishlatiladi. Shu sinovda u heap'ni 36864 bayt kengaytirdi, first va best esa mavjud teshiklarga sig'dirdi. Coalescing hamma siyosatda bir xil ishlaydi, mmap esa faqat 128 KiB dan katta so'rovlarda."
task:
  title: "Bo'sh blok tanlash va fragmentation"
  prompt: |
    Ikkita funksiyani yozing.

    `pickHole(policy, holes, need, start = 0)`: `holes` manzil tartibidagi bo'sh bloklar o'lchamlari. `need` bayt kerak. Natija: tanlangan blok indeksi, mos blok bo'lmasa `-1`.
    - `"first"`: sig'adigan birinchi blok.
    - `"best"`: sig'adigan eng kichik blok. O'lchamlar teng bo'lsa indeksi kichigi.
    - `"next"`: `start` indeksidan boshlab, oxirigacha, so'ng boshidan aylanib sig'adigan birinchi blok.

    `fragmentation(holes)`: `1 - eng_katta / jami`, 3 xonagacha yaxlitlangan. Bo'sh ro'yxatda `0`.
  lang: ts
  starter: |
    type Policy = "first" | "best" | "next";

    function pickHole(policy: Policy, holes: number[], need: number, start = 0): number {
      // TODO: siyosatga qarab indeksni toping
      return -1;
    }

    function fragmentation(holes: number[]): number {
      // TODO: 1 - eng katta / jami, 3 xona
      return 0;
    }

    const holes = [100, 500, 200, 300];
    console.log(pickHole("first", holes, 150), pickHole("best", holes, 150), pickHole("next", holes, 150, 2));
    console.log(fragmentation(holes));
  solution: |
    type Policy = "first" | "best" | "next";

    function pickHole(policy: Policy, holes: number[], need: number, start = 0): number {
      if (policy === "first") return holes.findIndex((h) => h >= need);
      if (policy === "best") {
        let best = -1;
        holes.forEach((h, i) => {
          if (h >= need && (best < 0 || h < holes[best])) best = i;
        });
        return best;
      }
      for (let k = 0; k < holes.length; k++) {
        const i = (start + k) % holes.length;
        if (holes[i] >= need) return i;
      }
      return -1;
    }

    function fragmentation(holes: number[]): number {
      const total = holes.reduce((a, b) => a + b, 0);
      if (total === 0) return 0;
      return Math.round((1 - Math.max(...holes) / total) * 1000) / 1000;
    }

    const holes = [100, 500, 200, 300];
    console.log(pickHole("first", holes, 150), pickHole("best", holes, 150), pickHole("next", holes, 150, 2));
    console.log(fragmentation(holes));
  solutionNotes: |
    - First fit birinchi mosni oladi, best fit hammasini ko'rib eng kichik mosini: katta teshiklar saqlanadi, lekin juda mayda qoldiqlar paydo bo'ladi.
    - Next fit qidiruvni oxirgi joydan davom ettiradi va aylanib o'tadi (`%` bilan), shuning uchun `start` dan oldingi teshiklar keyin ko'riladi.
    - Best fit'da `<` (`<=` emas) teng o'lchamda birinchi indeksni qoldiradi.
    - Fragmentation bo'sh joyning qanchasi eng katta blokdan tashqarida ekanini ko'rsatadi. Bitta blok bo'lsa 0, to'rt teng blok bo'lsa 0.75. Jami bo'sh yetarli bo'lsa ham `need` ga sig'maslik shu qiymat yuqori bo'lganda yuz beradi.
  checklist:
    - "`first`: `findIndex` bilan birinchi `h >= need`"
    - "`best`: eng kichik mos blok, teng bo'lsa kichik indeks"
    - "`next`: `start` dan aylanib qidirish, topilmasa `-1`"
    - "`fragmentation`: bo'sh ro'yxatda 0, aks holda 1 - eng katta / jami, 3 xonagacha"
---

## Muammo

Servis ishlayotganda `RSS` o'sadi: 3 GB, 4 GB, konteyner limitiga yetadi va OOM. Dasturchi hamma `free()` chaqiruvlarini tekshiradi, profiler xotira oqishini topmaydi, tirik ob'ektlar 800 MB. Baribir jarayon 3.9 GB egallaydi. Yana bir holat: 40 thread'li servis `top` da 2.3 GB `VIRT` ko'rsatadi, `RSS` esa 2 MB. Bu raqamlarning qaysi biri to'g'ri?

Ikkala holatda ham javob `malloc` ichida. Bu funksiya yadro chaqiruvi emas: u foydalanuvchi kutubxonasining (glibc) bo'lib, ichida o'zining bo'sh bloklar ro'yxati, thread'lar uchun o'z hovuzlari (arena) va yadro bilan ikki xil muloqot yo'li bor. `free()` esa blokni dasturga yadroning emas, shu allocator'ning ro'yxatiga qaytaradi. Quyida shu mexanizmni 36-42 darslardagi address space, `mmap` va page fault bilan bog'laymiz va real o'lchovlarda ko'ramiz.

## Asosiy g'oya

### malloc yadro bilan nima orqali gaplashadi

Dastur `malloc(100)` chaqirsa, yadroga har safar borilmaydi. Yadro faqat sahifalar bilan ishlaydi (37-dars), 100 baytni berolmaydi. Allocator yadrodan katta bo'laklarni oladi va ularni mayda bloklarga bo'lib dasturga beradi. Yadro bilan faqat ikki yo'l bor:

- **`brk` (heap).** Jarayonning `[heap]` hududi (36-dars) tepasiga qarab o'sadi. `brk(addr)` *program break*'ni, ya'ni heap oxirini suradi. Kichik so'rovlar shundan beriladi.
- **`mmap` (alohida hudud).** Katta so'rovlar uchun har biriga alohida anonim mapping (41-dars).

Real C dasturi shu oltita o'lchamda `malloc` qiladi (`gcc a.c`, so'ng `strace -e trace=brk,mmap,munmap ./a`; dastur kutubxonalarni yuklaydigan qatorlar tushirib qoldirilgan):

```text
brk(NULL)                               = 0x55bd65e18000
brk(0x55bd65e39000)                     = 0x55bd65e39000
malloc(100)=0x55bd65e182a0
malloc(1000)=0x55bd65e18310
malloc(100000)=0x55bd65e18700
brk(0x55bd65e71000)                     = 0x55bd65e71000
malloc(131000)=0x55bd65e30db0
mmap(NULL, 200704, PROT_READ|PROT_WRITE, MAP_PRIVATE|MAP_ANONYMOUS, -1, 0) = 0x7fcd840aa000
malloc(200000)=0x7fcd840aa010
mmap(NULL, 1052672, PROT_READ|PROT_WRITE, MAP_PRIVATE|MAP_ANONYMOUS, -1, 0) = 0x7fcd83cff000
malloc(1048576)=0x7fcd83cff010
```

Bir nechta xulosa:

- Birinchi `malloc(100)` uchun `brk` 0x21000 = 135168 baytga (132 KiB) suradi, ya'ni so'ralgan 100 baytga emas, katta zahira bilan. Keyingi `malloc(1000)` va `malloc(100000)` yadroga umuman bormadi: ular shu zahiradan berildi.
- `malloc(131000)` ham heap'dan beriladi (zahira tugagani uchun `brk` yana suradi), `malloc(200000)` esa alohida `mmap` bilan. Chegara **128 KiB = 131072 bayt**: `man malloc` da `MMAP_THRESHOLD` shunday ko'rsatilgan (128 kB), `mallopt(3)` esa `M_MMAP_THRESHOLD`, `M_TRIM_THRESHOLD` va `M_TOP_PAD` hammasining boshlang'ich qiymati `128*1024` ekanini yozadi.
- mmap uzunligi 200704 = 49 sahifa: 200000 bayt va sarlavha 16 bayt sahifaga yaxlitlandi. Qaytgan pointer mmap manzilidan 0x10 keyinda: sarlavha hududning boshida.

### Chunk: blok va uning sarlavhasi

Allocator har blokni **chunk** sifatida saqlaydi: boshida o'lcham maydoni, keyin dastur ma'lumoti. Shuning uchun `malloc(100)` aslida 100 baytdan ko'proq oladi. Yuqoridagi manzillardan: `malloc(100)` 0x...2a0 da, keyingi blok 0x...310 da, farq 0x70 = 112 bayt. `malloc_usable_size` bilan o'lchagan real natija:

```text
malloc(     1) -> usable=    24
malloc(    24) -> usable=    24
malloc(    25) -> usable=    40
malloc(   100) -> usable=   104
malloc(  1000) -> usable=  1000
malloc(100000) -> usable=100008
```

Eng kichik blok 24 bayt foydalanuvchiga beriladi, undan keyin 16 baytlik qadam bilan o'sadi (24, 40, ...). Chunk 112 bayt, foydalanuvchiga 104: sarlavha va tekislash hisobiga yo'qotish 8 bayt (bu ayirma o'lchovdan chiqarilgan). Laboratoriya modeli soddaroq: sarlavha 16 bayt va o'lcham 16 ga yaxlitlanadi, shuning uchun raqamlar real glibc bilan bir xil emas, lekin mexanizm bir xil.

### free() xotirani qaytarmaydi

`free(p)` blokni bo'sh deb belgilaydi va uni qo'shni bo'sh bloklar bilan **birlashtiradi** (coalescing). Yadroga qaytarish faqat ikki holda bo'ladi: mmap qilingan blok bo'lsa `munmap`, yoki heap'ning eng tepasida katta bo'sh qism to'plansa (`M_TRIM_THRESHOLD`, default 128 KiB) `brk` pastga suriladi. Heap o'rtasidagi bo'sh blok `brk` bilan qaytmaydi.

Real tajriba (`b.c`): 10000 ta 1000 baytlik blok olinadi va yoziladi, so'ng 9999 tasi free qilinadi, oxirgisi tirik qoladi. Har qadamda `mallinfo2` va `/proc/self/statm` dagi RSS:

```text
start                              RSS=  1564 kB  arena=      0  uordblks=      0  fordblks=      0  hblks=0
10000 x malloc(1000) yozildi       RSS= 11740 kB  arena=10137600  uordblks=10086288  fordblks=  51312  hblks=0
9999 tasi free, oxirgisi tirik     RSS= 11740 kB  arena=10137600  uordblks=  14352  fordblks=10123248  hblks=0
malloc_trim(0)                     RSS=  1908 kB  arena=10088448  uordblks=  14352  fordblks=10074096  hblks=0
oxirgisi ham free                  RSS=  1904 kB  arena=   147456  uordblks=  13344  fordblks=   134112  hblks=0
yana malloc_trim(0)                RSS=  1900 kB  arena=    16384  uordblks=  13344  fordblks=     3040  hblks=0
```

Bu jadval darsning asosiy dalili:

- 9999 ta free'dan keyin ham RSS 11740 kB. Band bloklar 14352 bayt, bo'sh 10123248 bayt: xotira allocator ichida bo'sh turibdi, jarayon yadroga hech narsa qaytarmadi.
- Sababi: heap'ning eng tepasida tirik blok turibdi, shuning uchun `brk` qisqarmaydi (`brk` faqat heap oxirini suradi, o'rtadan joy qaytara olmaydi).
- `malloc_trim(0)` ichki bo'sh sahifalarni qaytardi: RSS 1908 kB. `strace` shu paytda `madvise(0x55a4ca7b0000, 10067968, MADV_DONTNEED) = 0` ni ko'rsatdi (`man malloc_trim` ham `sbrk` yoki `madvise` deb yozadi). Hudud heap'ning o'zida qoldi (`arena=10088448`), lekin sahifalar yadroga qaytdi.
- Oxirgi blok ham free bo'lgach, bo'sh qism tepada birlashdi va `brk` pastga surildi: `arena` 147456 ga tushdi.

Dasturchi nuqtai nazaridan: tirik ob'ektlar 14 KB, jarayon esa 11.7 MB ushlab turibdi. Bu oqish emas, allocator siyosati.

### Dinamik threshold

128 KiB doimiy emas. `mallopt(3)`: mmap qilingan blok free qilinsa va u threshold'dan katta bo'lsa (yuqori chegara 64 bitda `4*1024*1024*sizeof(long)`), threshold shu blok o'lchamigacha ko'tariladi, trim threshold esa uning ikki baravariga. Real tajriba (`g.c`): uch marta `malloc(1 MiB)` va `free`:

```text
mmap(NULL, 1052672, PROT_READ|PROT_WRITE, MAP_PRIVATE|MAP_ANONYMOUS, -1, 0) = 0x7fdd16aff000
0: malloc(1 MiB)=0x7fdd16aff010
munmap(0x7fdd16aff000, 1052672)         = 0
0: free
brk(0x55c89bcbe000)                     = 0x55c89bbbe000
1: malloc(1 MiB)=0x55c89bb9d2a0
1: free
2: malloc(1 MiB)=0x55c89bb9d2a0
2: free
```

Birinchi 1 MiB mmap bilan keldi va free'da `munmap` bo'ldi. Threshold ko'tarilgach, ikkinchisi heap'dan berildi (`brk` yana 1 MiB surdi), uchinchisi esa mavjud heap'dan, yadroga umuman bormay. Natija: bir xil o'lchamdagi so'rov dastur vaqtida har xil yo'l bilan ketishi mumkin. Latency o'lchovlarida bu e'tiborga olinishi kerak: mmap yo'li har safar page fault va sahifalarni nollash narxini to'laydi (40-dars).

## Chuqurroq: fragmentation, siyosatlar va arena'lar

### Tashqi fragmentation

Bo'sh joy yetarli, lekin bo'laklarga bo'lingan: hech bir bo'lak so'ralgan blokka sig'maydi. Allocator heap'ni kengaytiradi, garchi jami bo'sh joy bor. Real tajriba (`d.c`): 10000 ta 1000 baytlik blok olinadi, har ikkinchisi free qilinadi (5000 ta teshik, orasida tirik bloklar). Keyin 40 ta 100000 baytlik blok so'raladi:

```text
oldin : arena=10137600 used=5047712 free=5089888 RSS=11544 kB
keyin : arena=14118912 used=9053984 free=5064928 RSS=15644 kB (40 x 100000 = 4000000 bayt)
```

Bo'sh 5 MB bor edi, lekin teshiklar 1008 baytdan, tepadagi qoldiq esa atigi 51 KB atrofida (birinchi `mallinfo2` qatoridagi `fordblks`). 40 ta 100 KB blok uchun hech bir teshik yaramadi: heap 3981312 bayt o'sdi, RSS 4.1 MB ga ko'tarildi, bo'sh joy esa deyarli o'zgarmadi (5089888 dan 5064928 ga). Bu tashqi fragmentation. Ichki fragmentation boshqa narsa: blok ichida ishlatilmagan baytlar (masalan, `malloc(25)` uchun 40 bayt chunk, yuqorida ko'rdik).

### First, best va next fit

Bo'sh teshiklar orasidan qaysi birini tanlash (OSTEP bobi):

- **First fit**: sig'adigan birinchi teshik. Tez, ammo heap boshida mayda qoldiqlar to'planadi.
- **Best fit**: sig'adigan eng kichik teshik. Katta teshiklar saqlanadi, ammo hamma ro'yxatni ko'rish kerak va juda mayda qoldiqlar paydo bo'ladi.
- **Next fit**: oxirgi ajratilgan joydan qidirishni davom ettiradi. Qidiruv qisqa, ammo boshidagi teshiklar kech ishlatiladi.

### Arena'lar: thread'lar uchun alohida hovuz

Bitta heap va bitta mutex ko'p thread'da bo'g'iladi. `man malloc`: glibc qo'shimcha **arena** yaratadi, har biri o'z mutexi bilan. Real tajriba (`e.c`): N ta thread har biri bitta `malloc(1000)` qiladi va kutadi; arena'lar soni `malloc_info` dagi `<heap nr=` yozuvlaridan sanaladi:

```text
threads=1  arenas(malloc_info)=2  VmSize=76440 kB VmRSS=1772 kB
threads=4  arenas(malloc_info)=5  VmSize=297636 kB VmRSS=1812 kB
threads=8  arenas(malloc_info)=9  VmSize=592564 kB VmRSS=1860 kB
threads=40  arenas(malloc_info)=32  VmSize=2362164 kB VmRSS=2264 kB
```

Bu mashinada 4 CPU. Bitta thread'dan keyin ikkita arena (asosiy va thread'niki), 4 thread bilan 5, 8 bilan 9, ammo 40 thread'da 41 emas, 32 ta. `man mallopt` chegarani "CPU soniga ko'paytma sifatida hisoblanadi" deydi (`M_ARENA_TEST` tavsifi); bu mashinada 4 CPU bilan 32 chiqdi, ya'ni CPU sonidan 8 marta ko'p. `man malloc` arena'lar "mutex bahosi aniqlanganda" yaratiladi deydi, lekin bu o'lchovda har yangi thread birinchi `malloc`'dayoq o'z arena'sini oldi, ya'ni bahs bo'lmasa ham. Eslatma: bu tajriba bitta glibc 2.39 va 4 CPU uchun.

Maps'da thread arena'si ikki qismga bo'lingan (yuqoridagi dastur ikkinchi `heap` thread bilan, `f.c`):

```text
559aab1f5000-559aab216000 rw-p [heap]
7f05cc000000-7f05cc021000 rw-p 
7f05cc021000-7f05d0000000 ---p 
```

Asosiy heap `[heap]` deb nomlangan, thread arena'si esa anonim hudud: 0x7f05cc000000 dan 64 MiB (0x4000000) chegarasigacha. Faqat boshidagi 0x21000 (132 KiB) `rw-p`, qolgani `---p`: manzil zahirada, jismoniy xotirasiz. Shuning uchun 40 thread'da `VmSize` 2.3 GB, `VmRSS` 2.2 MB. `VIRT` raqamiga qarab xavotirlanish noto'g'ri: u arena zahirasi va thread stack'larini (har biri 8 MiB) o'z ichiga oladi.

Lekin arena'larning xarajati haqiqiy: har arena o'z bo'sh bloklarini ushlab turadi va bir arena'da bo'shagan xotira boshqasiga o'tmaydi. `MALLOC_ARENA_MAX=1` bilan shu sinov:

```text
threads=40  arenas(malloc_info)=1  VmSize=330548 kB VmRSS=2156 kB
threads=40  arenas(malloc_info)=2  VmSize=396084 kB VmRSS=2160 kB
```

`VmSize` 2362164 dan 330548 kB gacha tushdi. Narxi: hamma thread bitta mutex uchun kurashadi. `M_ARENA_MAX` va `MALLOC_ARENA_MAX` o'rtasidagi muvozanatni `mallopt(3)` shunday tavsiflaydi: arena ko'p bo'lsa thread bahsi kam, ammo xotira ko'p.

## Misol: malloc va fragmentation modelda

### brk, mmap va chegara modelda

`os.mem.Heap` shu tuzilmaning modeli: heap kengayishi `brk`, 128 KiB dan katta so'rovlar `mmap` (sozlanadigan `mmapThreshold`). Birinchi blok real tajriba bilan bir xil o'lchamlarni ishlatadi:

```os run
const h = new os.mem.Heap();
for (const n of [100, 1000, 100000, 131000, 200000, 1048576]) {
  const p = h.malloc(n);
  console.log("malloc(" + n + ") -> 0x" + p.toString(16));
}
console.log(h.calls);
console.log(h.stats());
```

```text
malloc(100) -> 0x10
malloc(1000) -> 0x90
malloc(100000) -> 0x490
malloc(131000) -> 0x18b40
malloc(200000) -> 0x7f0000000010
malloc(1048576) -> 0x7f0000031010
{
  "brk": 2,
  "mmap": 2,
  "munmap": 0
}
{
  "heap": 270336,
  "used": 232192,
  "free": 38144,
  "freeChunks": 1,
  "largestFree": 38144,
  "fragmentation": 0,
  "mmapped": 1253376
}
```

Model ham 131000 ni heap'dan (`brk`), 200000 va 1 MiB ni `mmap` dan berdi (`calls.mmap` = 2), real `strace` bilan mos. Model farqlari: heap `brkStep` = 132 KiB qadam bilan o'sadi (real glibc'da shunga o'xshash 132 KiB, yuqorida 0x21000), sarlavha 16 bayt, dinamik threshold, trim va arena'lar yo'q. Shuning uchun pointer qiymatlari real bilan bir xil emas.

### Siyosatlarni solishtirish

Quyidagi sinov uchta siyosatni bir xil seed bilan solishtiradi: 300 ta tasodifiy o'lchamli (100-2000 bayt) blok, har birining orasiga 32 baytlik "to'siq", so'ng 300 ta blok free, keyin 300 ta yangi so'rov (100-1500 bayt):

```os run
function run(fit: "first" | "best" | "next") {
  const rnd = os.prng(7);
  const size = (lo: number, hi: number) => lo + Math.floor(rnd() * (hi - lo));
  const h = new os.mem.Heap({ fit, brkStep: 4096 });
  const big: number[] = [];
  for (let i = 0; i < 300; i++) { big.push(h.malloc(size(100, 2000))); h.malloc(32); }
  for (const p of big) h.free(p);
  const before = h.stats();
  for (let i = 0; i < 300; i++) h.malloc(size(100, 1500));
  const after = h.stats();
  return { fit, heap_oldin: before.heap, bosh_oldin: before.free, brk_kengayish: after.heap - before.heap, fragmentation: after.fragmentation, bosh_keyin: after.free, bosh_bloklar: after.freeChunks };
}
os.table([run("first"), run("best"), run("next")]);
```

```text
 fit   | heap_oldin | bosh_oldin | brk_kengayish | fragmentation | bosh_keyin | bosh_bloklar
-------+------------+------------+---------------+---------------+------------+--------------
 first | 352256     | 337856     | 0             | 0.976         | 82480      | 234
 best  | 352256     | 337856     | 0             | 0.975         | 82224      | 126
 next  | 352256     | 337856     | 36864         | 0.99          | 119696     | 293
```

Natijani o'qish:

- Boshida 337856 bayt bo'sh, ammo 300 ta teshikka bo'lingan, orasida 32 baytlik tirik to'siqlar.
- First va best fit hamma 300 so'rovni mavjud teshiklarga sig'dirdi (`brk_kengayish` = 0). Next fit esa heap'ni 36864 bayt kengaytirdi. Sabab: u oldingi teshiklarni o'tkazib yuboradi va ularni ishlatmay qoladi.
- Best fit oxirida eng kam bo'sh bloklarni (126) qoldirdi, first 234 ta, next 293 ta: best fit teshiklarni "to'liqroq" to'ldirgan. Fragmentation ko'rsatkichi esa first va best uchun deyarli bir xil (0.976 va 0.975), shuning uchun "best fit har doim yaxshi" degan xulosa bu sinovdan chiqmaydi: u faqat teshiklar soni va heap kengayishi bo'yicha farq qildi.

Coalescing esa fragmentation'ni tuzatuvchi asosiy vosita: yonma-yon ikki bo'sh blok bittaga qo'shiladi. Quyidagi blokda to'rtta blok olinadi, avval `a` va `c`, so'ng `b`, oxirida `d` free qilinadi va har qadamda bo'sh bloklar soni (`freeChunks`) bilan fragmentation chop etiladi:

```os run
const h = new os.mem.Heap({ brkStep: 4096 });
const a = h.malloc(500), b = h.malloc(500), c = h.malloc(500), d = h.malloc(500);
const show = (t: string) => { const s = h.stats(); console.log(t + ": bo'sh bloklar " + s.freeChunks + ", fragmentation " + s.fragmentation); };
h.free(a);
h.free(c);
show("a va c free");
h.dump();
h.free(b);
show("b ham free");
h.dump();
h.free(d);
show("d ham free");
h.dump();
```

```text
a va c free: bo'sh bloklar 3, fragmentation 0.347
 addr | size | holat
------+------+-------
 0    | 528  | bo'sh
 528  | 528  | band
 1056 | 528  | bo'sh
 1584 | 528  | band
 2112 | 1984 | bo'sh
b ham free: bo'sh bloklar 2, fragmentation 0.444
 addr | size | holat
------+------+-------
 0    | 1584 | bo'sh
 1584 | 528  | band
 2112 | 1984 | bo'sh
d ham free: bo'sh bloklar 1, fragmentation 0
 addr | size | holat
------+------+-------
 0    | 4096 | bo'sh
```

`a` va `c` orasida band `b` turganda ular birlasha olmaydi. `b` free bo'lgach `a`, `b` va `c` bitta 1584 baytlik blokka qo'shildi: bo'sh bloklar soni 3 dan 2 ga tushdi. E'tibor bering, bu qadamda fragmentation ko'rsatkichi tushmadi, aksincha o'sdi (0.347 dan 0.444 ga): ko'rsatkich "bo'sh joyning qancha qismi eng katta blokdan tashqarida" degani, `b` esa tepadagi katta blokka tutashmagan yangi bo'sh joy qo'shdi. Faqat `d` ham free bo'lganda hamma narsa bitta 4096 baytlik blokka birlashdi va fragmentation 0 ga tushdi. Demak coalescing hamma vaqt ko'rsatkichni darhol tushirmaydi, lekin teshiklar soni va kelajakdagi imkoniyatni yaxshilaydi.

### Mashq: bo'sh blok tanlash

```os run
type Policy = "first" | "best" | "next";

function pickHole(policy: Policy, holes: number[], need: number, start = 0): number {
  // TODO: siyosatga qarab indeksni toping
  return -1;
}

function fragmentation(holes: number[]): number {
  // TODO: 1 - eng katta / jami, 3 xona
  return 0;
}

const holes = [100, 500, 200, 300];
console.log(pickHole("first", holes, 150), pickHole("best", holes, 150), pickHole("next", holes, 150, 2));
console.log(fragmentation(holes));
```

```os test
check("first fit: sig'adigan birinchi blok", () => pickHole("first", [100, 500, 200, 300], 150) === 1);
check("best fit: eng kichik mos blok", () => pickHole("best", [100, 500, 200, 300], 150) === 2);
check("best fit: teng bo'lsa kichik indeks", () => pickHole("best", [300, 200, 200, 500], 150) === 1);
check("next fit: start'dan boshlaydi", () => pickHole("next", [100, 500, 200, 300], 150, 3) === 3);
check("next fit: aylanib o'tadi", () => pickHole("next", [100, 500, 200, 300], 450, 2) === 1);
check("hech biri sig'maydi: -1", () => (["first", "best", "next"] as const).every((p) => pickHole(p, [100, 500, 200, 300], 600) === -1));
check("fragmentation", () => fragmentation([100, 500, 200, 300]) === 0.545 && fragmentation([]) === 0 && fragmentation([400]) === 0 && fragmentation([100, 100, 100, 100]) === 0.75);
```


## Qachon qo'llamaslik kerak

- **Hamma narsani `malloc`/`free` bilan boshqarmang.** Hayot davri bir xil ko'p mayda ob'ekt uchun arena (region) yoki object pool ishlating: ularni birdaniga bo'shatish fragmentation'ni yo'q qiladi.
- **`malloc_trim(0)` ni har free'dan keyin chaqirmang.** U heap'ni to'liq aylanib chiqadi va `madvise` chaqiradi; keyingi `malloc` yana page fault to'laydi (40-dars). Uni faqat katta ma'lumot bo'shaganidan keyin, kamdan-kam chaqiring.
- **`MALLOC_ARENA_MAX=1` ni ko'r-ko'rona qo'ymang.** U `VmSize` ni kamaytiradi, lekin ko'p thread'li yuklamada mutex bahsini oshiradi. Avval o'lchang.
- **VIRT'ga qarab qaror qilmang.** 2.3 GB `VmSize` bilan 2 MB `RSS` yuqorida ko'rildi: arena zahirasi jismoniy xotira emas. Konteyner limiti RSS (va page cache) bilan o'lchanadi (48-50 darslar).
- **Modelga real raqam sifatida ishonmang.** `os.mem.Heap` mexanizmni ko'rsatadi: sarlavha 16 bayt, trim, dinamik threshold va arena yo'q. O'lchamlarni real glibc bilan solishtirmasdan xulosa qilmang.

## Production'da

- `strace -f -e trace=brk,mmap,munmap,madvise <buyruq>`: allocator yadroga qaerga borayotganini ko'rsatadi. Ko'p kichik `brk` yoki takrorlanuvchi `mmap`/`munmap` juftligi sekinlik belgisi.
- `grep -E 'VmRSS|VmSize|RssAnon' /proc/<pid>/status` va `/proc/<pid>/smaps_rollup`: haqiqiy sarf. `pmap -x <pid>` da 64 MiB chegarasiga tekislangan `rw-p` va `---p` juftliklari arena'lardir.
- `malloc_info(0, stderr)` yoki `mallinfo2()`: arena'lar soni, `uordblks` (band) va `fordblks` (bo'sh) nisbati fragmentation haqida birinchi tasavvur beradi.
- `MALLOC_ARENA_MAX=2 ./servis`: `mallopt(3)` ga ko'ra atrof-muhit o'zgaruvchisi birinchi `malloc` dan oldin bo'lishi kerak, setuid dasturlarda esa e'tiborga olinmaydi.
- Tirik ob'ektlar kichik, RSS katta bo'lsa: avval `malloc_trim(0)` ni sinab ko'ring (RSS tushsa, bu qaytarilmagan xotira), so'ng arena sonini cheklash yoki boshqa allocator.
- Boshqa tildagi servislarda (Node.js, Python) native kutubxonalar ham glibc `malloc` ishlatishi mumkin: ichki hisob (masalan, JS heap) va RSS orasidagi farqni `malloc_info` bilan tekshiring. Bu holatni shu mashinada o'lchamadik.

## Xulosa

- `malloc` foydalanuvchi kutubxonasi: yadro bilan faqat `brk` (kichik so'rovlar, heap) va `mmap` (katta, 128 KiB dan boshlab) orqali gaplashadi. Birinchi `malloc(100)` 132 KiB heap oladi.
- Chunk sarlavhasi tufayli har blok biroz kattaroq: `malloc(100)` 104 bayt foydali, 112 bayt chunk.
- `free()` xotirani odatda yadroga qaytarmaydi: tepadagi bo'sh qismni `brk` bilan, mmap bloklarini `munmap` bilan, ichkaridagilarni faqat `malloc_trim` bilan (`madvise`) qaytaradi. Shuning uchun 14 KB tirik ma'lumot bilan RSS 11.7 MB qolishi mumkin.
- mmap threshold dinamik: katta mmap bloki free bo'lgach, shu o'lchamdagi so'rovlar heap'dan beriladi.
- Tashqi fragmentation: 5 MB bo'sh bo'lsa ham 100 KB bloklar uchun heap 4 MB kengaydi. Siyosatlar (first, best, next fit) va coalescing uni boshqaradi, to'liq yo'qotmaydi.
- Thread'lar uchun arena'lar: har biri 64 MiB zahira (`VmSize` kattalashadi, RSS emas) va o'z bo'sh ro'yxati; `MALLOC_ARENA_MAX` xotira va bahs o'rtasidagi muvozanat.
