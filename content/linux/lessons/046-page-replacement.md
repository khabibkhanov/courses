---
n: 46
slug: page-replacement
title: "Page replacement: LRU, Clock, Linux LRU ro'yxatlari va MGLRU"
summary: "Xotira to'lganda qaysi sahifani chiqarish kerak: OPT, FIFO (Belady anomaliyasi), LRU va Clock algoritmlari laboratoriyada solishtiriladi. Linux LRU'ni accessed bit bilan yaqinlashtiradi: anon va file uchun active va inactive ro'yxatlar, ikkinchi murojaatda faollashtirish, workingset refault, kswapd va direct reclaim. Real cgroup'da 64 MB kesh ichida bir marta va ikki marta o'qilgan fayl, keyin 256 MB oqim: birinchisi chiqarib yuboriladi, ikkinchisi saqlanadi. MGLRU (multi-gen LRU) va min_ttl_ms qisqacha ko'riladi. Mashqda ikki ro'yxatli keshning soddalashtirilgan modeli yoziladi."
duration: 55
sources:
  - id: ostep
    note: "Beyond Physical Memory: Policies bobi: OPT, FIFO, LRU, Clock (second chance), Belady anomaliyasi, ketma-ket o'qishda LRU'ning yomonligi"
  - id: k-mglru
    note: "Multi-Gen LRU: yoqish kaliti /sys/kernel/mm/lru_gen/enabled, avlodlar, min_ttl_ms (thrashing'dan himoya), ishchi to'plamni baholash"
  - id: k-mm-concepts
    note: "reclaim va sahifalarning turlari (anon, file), kernel'ning sahifalarni tashlash g'oyasi"
quiz:
  - q: "Laboratoriyada 1 2 3 4 1 2 5 1 2 3 4 5 ketma-ketligida FIFO 3 ramkada 9, 4 ramkada esa 10 fault berdi. LRU 3 ramkada 10, 4 ramkada 8. Bundan qanday xulosa?"
    options:
      - "Laboratoriya modeli xato ishlayapti: ramka ko'payganda fault soni kamayishi shart"
      - "LRU umuman FIFO'dan yomon, chunki 3 ramkada ko'proq fault (10) berib qo'ydi"
      - "FIFO'da ramka oshsa fault ham oshishi mumkin (Belady), LRU'da esa bunday emas"
      - "4 ramkada 10 fault 3 ramkadagi 9 dan yaxshiroq, chunki ramka soni kattaroq"
    answer: 2
    explain: "Belady anomaliyasi FIFO'ga xos: eng eski sahifani chiqarish sahifaning qanchalik kerakligiga bog'liq emas, ramka qo'shilganda tartib o'zgarib, foydali sahifalar ertaroq chiqishi mumkin. LRU 'stack' xossasiga ega: katta xotiradagi sahifalar kichigidagilarning ustki to'plami, shuning uchun ramka oshsa faultlar oshmaydi. Model to'g'ri, bu klassik misol."
  - q: "cgroup'da 64 MB limit, `hot` fayl (24 MB) bir marta o'qilib, keyin 256 MB `cold` fayl oqim bilan o'qildi: `hot` keshdan to'liq chiqib ketdi. Agar `hot` ikki marta o'qilsa, u 24 MB to'liq keshda qoldi. Nega?"
    options:
      - "Ikkinchi o'qishda sahifa active ro'yxatga o'tadi, oqim esa inactive'ni aylantiradi"
      - "Ikkinchi o'qishda sahifa swap'ga ham nusxalanadi va keyin u yerdan qaytarib olinadi"
      - "Kernel `hot` nomli faylni tez-tez ishlatiladigan deb tanib, reclaim'dan himoya qiladi"
      - "Kernel ikki marta o'qilgan faylga alohida cgroup ajratib, limitdan tashqarida saqlaydi"
    answer: 0
    explain: "Yangi fayl sahifasi inactive ro'yxatga tushadi. Reclaim inactive ro'yxatning oxiridan oladi, shuning uchun bir marta ko'rilgan oqim sahifalari bir-birini siqib chiqaradi. Ikkinchi murojaat sahifani active ro'yxatga ko'taradi, u oqim tugaguncha tegilmaydi. Natijada active_file = 24 MB. Swap fayl sahifalari uchun ishlatilmaydi, kernel nom bo'yicha qaror qilmaydi."
  - q: "`/proc/meminfo`: `Active(file): 683424 kB`, `Inactive(file): 672276 kB`, `/proc/vmstat` da `pgscan_kswapd 0`, `pgscan_direct 0`. Server sog'lommi?"
    options:
      - "Yo'q: active va inactive ro'yxatlar teng bo'lmasa, bu xotira yetishmasligining belgisi"
      - "Yo'q: `pgscan` qiymatlarining nol bo'lishi reclaim mexanizmi ishdan chiqqanini bildiradi"
      - "Yo'q: Inactive(file) Active(file) ga bunchalik yaqin, demak kesh tez orada chiqariladi"
      - "Ha: reclaim hali ishga tushmagan, ro'yxatlar shunchaki keshni saqlayapti"
    answer: 3
    explain: "`pgscan_*` kernel reclaim uchun sahifalarni ko'rib chiqishi hisobi. Nol bo'lsa, hech qachon xotira yetishmagan. Active va Inactive nisbatining o'zi muammo emas. Muammo belgisi: `pgscan_direct` va `allocstall_*` o'sishi, `workingset_refault_*` o'sishi, `kswapd` CPU'ning ko'p qismini olishi."
  - q: "Clock algoritmi (second chance) sahifa murojaatini qanday biladi, har murojaatda OS kodi ishga tushmasa ham?"
    options:
      - "Har `read` va `write` system call'i ichida kernel tegilgan sahifani belgilab qo'yadi"
      - "MMU sahifa jadvalidagi accessed bit'ni o'rnatadi, OS uni o'qib tozalaydi"
      - "Har murojaatda protsessor exception beradi va kernel sahifaga vaqt belgisini yozadi"
      - "Dastur o'zi qaysi sahifani ishlatgani haqida jadval yuritib, kernel'ga uzatadi"
    answer: 1
    explain: "Sahifa jadvali yozuvida accessed (referenced) bit bor, protsessor sahifaga murojaat qilganda uni apparat darajasida o'rnatadi. OS bit'ni tekshiradi: 1 bo'lsa tozalab sahifani qoldiradi (ikkinchi imkoniyat), 0 bo'lsa chiqaradi. Aniq LRU har murojaatda vaqtni yangilashni talab qilardi, bu hech qanday apparat bilan arzon emas."
  - q: "Node.js servis xotirasi 100% ga yaqin, `vmstat` da `si/so` 0 (swap yo'q), lekin `kswapd0` CPU'da doimiy, `pgscan_direct` va `workingset_refault_file` tez o'sadi, sekin o'qishlar ko'paydi. Bu nima?"
    options:
      - "Disk sekinlashgan yoki buzilgan: fayllarni tezroq tarmoq fayl tizimiga ko'chirish kerak"
      - "Swap yo'qligi sabab reclaim umuman ishlay olmayapti: swap qo'shilsa fayl refault'i tugaydi"
      - "Kesh ishchi to'plamdan kichik (thrashing): xotira qo'shish yoki to'plamni kamaytirish kerak"
      - "Page cache haddan tashqari katta: uni davriy ravishda `drop_caches` bilan tozalash kerak"
    answer: 2
    explain: "Refault: yaqinda chiqarilgan sahifa yana kerak bo'ldi, demak ishchi to'plam keshga sig'mayapti. Direct reclaim sekinlashadi, `kswapd` ish bilan band. Swap yo'qligi anon sahifalarni chiqarib bo'lmasligini bildiradi, file kesh esa baribir reclaim qilinadi. `drop_caches` muammoni og'irlashtiradi: yana ko'proq sovuq o'qish."
  - q: "Nega OPT (Belady'ning optimal algoritmi) real operatsion tizimda ishlatilmaydi, lekin darsliklarda va laboratoriyada ko'rsatiladi?"
    options:
      - "U juda sekin ishlaydi, chunki har bir page fault'da tanlangan sahifani diskka yozib, keyin qayta o'qib olishi kerak bo'ladi"
      - "U kelajakdagi murojaatlarni bilishni talab qiladi, lekin boshqa algoritmlarni baholash uchun quyi chegara beradi"
      - "U faqat bitta ramkali modelda to'g'ri natija beradi, ko'p ramkada esa Belady anomaliyasiga uchraydi"
      - "U patent bilan himoyalangan, shu sabab ochiq kodli kernel'larga kiritib bo'lmaydi"
    answer: 1
    explain: "OPT eng uzoq vaqt keyin kerak bo'ladigan sahifani chiqaradi, bu kelajakni bilishni talab qiladi. Eng kam faultni garantiyalaydi, shu sabab FIFO, LRU, Clock natijasi unga nisbatan o'lchanadi (laboratoriyada 9 fault va LRU 12). Ishlash tezligi yoki ramka soni cheklovi uning sababi emas."
task:
  title: "Ikki ro'yxatli kesh"
  prompt: |
    Linux'ning active va inactive ro'yxatlarini soddalashtirib modellang. `twoList(refs, capacity)` sahifa murojaatlari ketma-ketligini qayta ishlaydi va `{ hits, faults, active, inactive }` qaytaradi. Ro'yxatlarda eng yangi sahifa (head) 0-indeksda, eng eskisi oxirida.

    Qoidalar (`activeMax = Math.floor(capacity / 2)`):

    - Sahifa **active** ro'yxatda bo'lsa: hit, u active head'ga ko'chadi.
    - Sahifa **inactive** ro'yxatda bo'lsa: hit, u inactive'dan olinib active head'ga qo'yiladi. Active ro'yxat `activeMax` dan oshsa, active'ning oxirgi (eng eski) sahifasi inactive head'ga tushiriladi.
    - Sahifa hech qaysida yo'q bo'lsa: fault. Agar jami sahifalar soni `capacity` ga teng bo'lsa, chiqariladigan sahifa inactive oxiridan olinadi (inactive bo'sh bo'lsa active oxiridan). Yangi sahifa inactive head'ga qo'yiladi.

    Natijada ikki marta ko'rilgan sahifalar bir martalik oqimdan himoyalanadi.
  lang: ts
  starter: |
    type State = { hits: number; faults: number; active: number[]; inactive: number[] };

    function twoList(refs: number[], capacity: number): State {
      const activeMax = Math.floor(capacity / 2);
      const active: number[] = [];   // head - 0-indeks
      const inactive: number[] = [];
      let hits = 0, faults = 0;
      for (const p of refs) {
        // TODO: active'da hit -> head'ga; inactive'da hit -> active head'ga (active to'lsa oxirgisini inactive head'ga);
        // fault -> kerak bo'lsa chiqarish (inactive oxiri, bo'lmasa active oxiri), keyin inactive head'ga qo'yish
      }
      return { hits, faults, active, inactive };
    }

    const hot = [1, 2, 1, 2];
    const scan = Array.from({ length: 10 }, (_, i) => 100 + i);
    console.log(twoList([...hot, ...scan], 6));
  solution: |
    type State = { hits: number; faults: number; active: number[]; inactive: number[] };

    function twoList(refs: number[], capacity: number): State {
      const activeMax = Math.floor(capacity / 2);
      const active: number[] = [];   // head - 0-indeks
      const inactive: number[] = [];
      let hits = 0, faults = 0;
      for (const p of refs) {
        const ai = active.indexOf(p);
        if (ai >= 0) {
          hits++;
          active.splice(ai, 1);
          active.unshift(p);
          continue;
        }
        const ii = inactive.indexOf(p);
        if (ii >= 0) {
          hits++;
          inactive.splice(ii, 1);
          active.unshift(p);
          if (active.length > activeMax) inactive.unshift(active.pop()!);
          continue;
        }
        faults++;
        if (active.length + inactive.length >= capacity) {
          if (inactive.length) inactive.pop();
          else active.pop();
        }
        inactive.unshift(p);
      }
      return { hits, faults, active, inactive };
    }

    const hot = [1, 2, 1, 2];
    const scan = Array.from({ length: 10 }, (_, i) => 100 + i);
    console.log(twoList([...hot, ...scan], 6));
  solutionNotes: |
    - Ikki ro'yxat scan-resistance beradi: yangi sahifa faqat inactive'ga tushadi, shuning uchun bir martalik oqim bir-birini siqib chiqaradi va active'dagi sahifalarga tegmaydi.
    - Inactive'dan active'ga o'tish "ikkinchi murojaat" qoidasi. Linux'da buni referenced belgisi va accessed bit amalga oshiradi, modelda bu to'g'ridan-to'g'ri ikkinchi hit.
    - Active ro'yxat cheklangan (`activeMax`): u cheksiz o'ssa, inactive'ga joy qolmaydi. To'lganda active'ning eng eski sahifasi qaytib inactive head'ga tushadi, ya'ni unga yana imkoniyat beriladi.
    - Chiqarish tartibi: avval inactive oxiri. Inactive bo'sh bo'lgan chekka holda (hamma sahifa active) active oxiri chiqariladi, aks holda joy topilmaydi.
  checklist:
    - "Active hit sahifani active head'ga ko'chiradi"
    - "Inactive hit sahifani active'ga ko'taradi, active `activeMax` dan oshsa oxirgisi inactive head'ga tushadi"
    - "Fault inactive oxiridan chiqaradi (bo'sh bo'lsa active oxiridan)"
    - "Yangi sahifa inactive head'ga qo'yiladi"
---

## Muammo

Kechasi PostgreSQL serverida zaxira nusxa jarayoni (`tar` yoki `pg_dump`) 200 GB ni o'qiydi. Ertalab API sekin: so'rovlar diskka tegayotgan ko'rinadi, vaholanki bazaning ishchi ma'lumoti avvalgi kuni to'liq keshda edi. Boshqa holat: Node.js servislar bilan to'lgan serverda xotira 100% ga yaqin, swap yo'q, `top` da `kswapd0` doimo CPU olayapti va fayl o'qishlar sekinlashgan. Uchinchisi: deploydan keyin konteyner xotirasi limitga yetadi, lekin OOM bo'lmaydi, shunchaki hamma narsa sekinlashadi.

Uchala holat bitta savolga qaytadi: xotira to'lganda qaysi sahifani chiqarib yuborish kerak? Yomon tanlov foydali sahifani chiqaradi va uni darhol qayta o'qishga majbur qiladi. Bu dars sahifa almashtirish algoritmlarini (OPT, FIFO, LRU, Clock) laboratoriyada solishtiradi, so'ng Linux ularni qanday amalga oshirishini ko'rsatadi: active va inactive ro'yxatlar, real cgroup'da o'lchangan scan-resistance, thrashing belgilari va MGLRU.

## Asosiy g'oya

### Siyosat savoli

Fizik xotira (ramkalar) to'la, yangi sahifa kerak: biror sahifa chiqarilishi kerak (anonim bo'lsa swap'ga yoziladi, fayl sahifasi bo'lsa dirty bo'lmasa shunchaki tashlanadi, 45-dars). Tanlov siyosati faultlar sonini belgilaydi. Asosiy algoritmlar:

- **OPT (Belady'ning MIN algoritmi):** kelajakda eng kech kerak bo'ladigan sahifani chiqaradi. Eng kam fault beradi, lekin kelajakni bilishni talab qiladi, shuning uchun amalda qurilmaydi. U boshqa algoritmlarni o'lchash uchun mezon.
- **FIFO:** eng birinchi kirgan sahifani chiqaradi. Oddiy, lekin sahifaning foydaliligini hisobga olmaydi va Belady anomaliyasiga ega.
- **LRU (least recently used):** eng uzoq vaqt murojaat qilinmagan sahifani chiqaradi, o'tmish kelajakni ko'rsatadi deb faraz qiladi. Aniq LRU har xotira murojaatida vaqtni yozishni talab qiladi, buni hech qanday protsessor arzon qila olmaydi.
- **Clock (second chance):** LRU'ning arzon yaqinlashuvi. Har sahifa uchun bitta accessed (referenced) bit.

### Clock va accessed bit

Sahifa jadvali yozuvida (38-dars) accessed bit bor: protsessor sahifaga murojaat qilganda uni apparat o'zi o'rnatadi, OS kodi ishga tushmaydi. Clock sahifalarni aylana bo'ylab "soat strelkasi" bilan ko'radi. Strelka ko'rsatgan sahifada bit 1 bo'lsa, OS uni 0 ga tushiradi va keyingisiga o'tadi (ikkinchi imkoniyat), 0 bo'lsa sahifani chiqaradi. Yaqinda ishlatilgan sahifa strelka bir aylanguncha bit'ini qayta o'rnatib ulguradi, ishlatilmagan sahifa esa chiqariladi. Aniq vaqt yozilmaydi, faqat "oxirgi aylanishdan beri ishlatildimi" degan bir bit.

### Linux: ikki ro'yxat

Linux Clock g'oyasini LRU ro'yxatlar bilan birlashtirgan. Har sahifa ro'yxatlardan birida turadi: anonim sahifalar uchun active va inactive, fayl sahifalari uchun active va inactive, yana unevictable (`mlock` va shunga o'xshash, tashlab bo'lmaydigan sahifalar). Hammasi `/proc/meminfo` da: `Active(anon)`, `Inactive(anon)`, `Active(file)`, `Inactive(file)`, `Unevictable`.

```mermaid
flowchart LR
  N["yangi sahifa"] --> I["inactive ro'yxat"]
  I -->|"ikkinchi murojaat"| A["active ro'yxat"]
  A -->|"active shishsa: eng eskisi"| I
  I -->|"reclaim: oxiridan"| E["chiqariladi (tashlanadi yoki swap)"]
```

Yangi sahifa inactive'ga tushadi. Reclaim inactive ro'yxatning oxiridan sahifa oladi. Bu vaqtda sahifa yaqinda ishlatilgan bo'lsa (accessed bit yoki referenced belgisi), u chiqarilmaydi va ko'tariladi, ishlatilmagan bo'lsa chiqariladi. Ikkinchi murojaatga erishgan sahifa active ro'yxatga o'tadi. Active ro'yxat kattalashsa, uning eng eski sahifalari inactive'ga tushiriladi, ularga yana bir imkoniyat. Natija: bir marta ko'rilgan sahifalar (oqim) bir-biri bilan almashadi va ikki marta ishlatilganlarga tegmaydi. Bu scan-resistance.

## Chuqurroq: reclaim, refault va MGLRU

### kswapd va direct reclaim

Bo'sh xotira zone'ning `low` watermark'idan tushsa, `kswapd` fon thread'i uyg'onib reclaim qiladi va `high` ga yetguncha davom etadi (44-dars). Bo'sh xotira `min` ga yaqinlashsa, ajratish so'ragan jarayonning o'zi reclaim qiladi: bu **direct reclaim**, jarayon sahifa topilguncha to'xtaydi. `/proc/vmstat` da `pgscan_kswapd` va `pgscan_direct` (ko'rilgan sahifalar), `pgsteal_kswapd` va `pgsteal_direct` (haqiqatan qaytarilgan), `allocstall_*` (direct reclaim hisobi) bor. Bu mashinada ularning hammasi 0, chunki global xotira hech qachon tugamagan (16 GB, yuk kam). Reclaim cgroup ichida ham bo'ladi: cgroup limitiga yetsa, shu cgroup sahifalari reclaim qilinadi (50-dars).

### Anon va file muvozanati

Reclaim qaysi turdan sahifa olishini hal qiladi: fayl sahifasini tashlash arzon (diskda nusxasi bor), anonim sahifani swap'ga yozish kerak (47-dars). `vm.swappiness` ikkalasi orasidagi nisbatni sozlaydi. Swap yo'q bo'lsa, faqat fayl sahifalari reclaim qilinadi: Node.js heap'i to'lib qolsa kesh siqib chiqariladi va anon sahifalarga tegib bo'lmaydi. 

### Workingset va refault

Sahifa chiqarilganda kernel uning o'rnida "soya" yozuvini (shadow entry) qoldiradi, unda sahifa qaysi vaqtda chiqarilgani bor. Agar sahifa tez orada yana o'qilsa, bu **refault**: kernel sahifa keshga sig'magan ishchi to'plamga tegishli bo'lishi mumkinligini bilib (chiqarilgandan beri o'tgan masofa active ro'yxat hajmidan oshmasa), uni to'g'ridan-to'g'ri active ro'yxatga qo'yadi. `workingset_refault_file` va `workingset_refault_anon` (`/proc/vmstat` va cgroup `memory.stat`) bu hodisalarni sanaydi. Refault'larning tez o'sishi thrashing belgisi: ishchi to'plam RAM'dan katta va kernel sahifalarni chiqarib, darhol qaytarib o'qiydi. Bu holatni bosim ko'rsatkichi (PSI) ham ushlaydi: `/proc/pressure/memory` da `some` va `full` qatorlari, bu mashinada `avg10=0.00`.

### MGLRU

Multi-Gen LRU (MGLRU) kernel 6.1 dan beri mavjud alternativ implementatsiya. Ikki ro'yxat o'rniga sahifalar bir necha avlodga (generation) bo'linadi: eng yangi avlod yaqinda ishlatilganlar, eng eskisi reclaim nomzodlari. Hujjatga ko'ra uni `CONFIG_LRU_GEN=y` bilan yoqiladi va ish vaqtida `/sys/kernel/mm/lru_gen/enabled` orqali boshqariladi. Sahifa jadvali bitlarini katta partiyalarda tozalash va avlodlar bo'yicha statistika reclaim'ni aniqroq va arzonroq qiladi. Qiziqarli sozlama `min_ttl_ms`: u N millisekund ichida ishlatilgan ishchi to'plamni chiqarishdan himoya qiladi, bu mumkin bo'lmasa OOM killer ishga tushadi (thrashing o'rniga tez va aniq muvaffaqiyatsizlik). Bu mashinaning kernel'ida MGLRU yo'q (`/sys/kernel/mm/lru_gen` papkasi mavjud emas), shuning uchun real o'lchovlar klassik ikki ro'yxatniki.

## Misol: algoritmlar va Linux ro'yxatlari

### Belady anomaliyasi

Klassik ketma-ketlik `1 2 3 4 1 2 5 1 2 3 4 5` ni 3 va 4 ramka bilan to'rt algoritmda o'tkazamiz:

```os run
const refs = "1 2 3 4 1 2 5 1 2 3 4 5";
const rows = [];
for (const frames of [3, 4]) rows.push({ frames, fifo: os.vm.replace({ frames, refs, policy: "fifo" }).faults, lru: os.vm.replace({ frames, refs, policy: "lru" }).faults, clock: os.vm.replace({ frames, refs, policy: "clock" }).faults, opt: os.vm.replace({ frames, refs, policy: "opt" }).faults });
os.table(rows);
```

```text
 frames | fifo | lru | clock | opt
--------+------+-----+-------+-----
 3      | 9    | 10  | 9     | 7
 4      | 10   | 8   | 10    | 6
```

FIFO 3 ramkada 9, 4 ramkada 10 fault: ko'proq xotira ko'proq fault berdi. Clock'da ham xuddi shunday (9 va 10), LRU va OPT'da esa ramka oshganda fault kamaydi. Sababi: LRU va OPT stack xossasiga ega (kichik xotiradagi sahifalar to'plami katta xotiradagi to'plamning ichida), FIFO va Clock'da bunday kafolat yo'q. Bu ketma-ketlikda har sahifa yuklangach strelka kelguncha yana ishlatilmaydi, shuning uchun Clock FIFO kabi ishlaydi. OPT hamma holatda eng kam fault beradi (7 va 6): bu real algoritmlar uchun quyi chegara.

### Algoritmlar bir ketma-ketlikda

Darsliklardagi ketma-ketlik, 3 ramka. Clock jadvali bilan birga qisqa ketma-ketlik:

```os run
const refs = "7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1";
for (const policy of ["fifo", "lru", "clock", "opt"] as const) {
  const r = os.vm.replace({ frames: 3, refs, policy });
  console.log(policy.padEnd(6), "fault:", r.faults, "hit:", r.hits, "hitRate:", r.hitRate);
}
os.vm.replace({ frames: 3, refs: "1 2 3 1 4 1 2", policy: "clock" }).table();
```

```text
fifo   fault: 15 hit: 5 hitRate: 0.25
lru    fault: 12 hit: 8 hitRate: 0.4
clock  fault: 14 hit: 6 hitRate: 0.3
opt    fault: 9 hit: 11 hitRate: 0.55
 ref | natija | chiqarildi | ramkalar
-----+--------+------------+----------
 1   | FAULT  |            | 1
 2   | FAULT  |            | 1 2
 3   | FAULT  |            | 1 2 3
 1   | hit    |            | 1 2 3
 4   | FAULT  | 1          | 4 2 3
 1   | FAULT  | 2          | 4 1 3
 2   | FAULT  | 3          | 4 1 2
```

20 murojaatda FIFO 15, LRU 12, OPT 9 fault: tartib kutilganidek. Clock 14 fault bilan LRU va FIFO orasida: bir bit "oxirgi aylanishdan beri ishlatildimi" degan savolga javob beradi, LRU'ning aniq tartibini emas. Jadval Clock'ning zaif holatini ko'rsatadi. Yangi yuklangan sahifaning bit'i 1 (unga hozirgina murojaat bo'ldi). `1 2 3 1 4` da `4` kelganda uchala sahifaning bit'i 1: strelka bir aylanib hammasini 0 ga tushiradi va boshlagan joyidagi `1` ni chiqaradi, garchi `1` eng yaqinda ishlatilgan bo'lsa ham. Hamma bit o'rnatilgan bo'lsa Clock FIFO'ga aylanadi. Shuning uchun real tizimlar bit'larni fonda vaqti-vaqti bilan tozalaydi va bitta bit o'rniga ro'yxatlardan foydalanadi (pastda).

### Sof LRU va oqim

Endi sof LRU modelini (`os.mm.System` ning reclaim'i oxirgi murojaat vaqti bo'yicha) 64 sahifali kesh bilan sinaymiz. 24 sahifalik `hot` fayl ikki marta o'qiladi, keyin 256 sahifali `cold` fayl bir marta:

```os run
const sys = new os.mm.System({ ram: 64, swap: 0 });
sys.file("hot", 24); sys.file("cold", 256);
const p = sys.spawn("app");
sys.read(p, "hot"); sys.read(p, "hot");
console.log("hot keshda:", sys.cache.get("hot")!.size);
sys.read(p, "cold");
let hotLeft = 0; for (const pg of sys.cache.get("hot")!.values()) if (pg.inRam) hotLeft++;
let coldIn = 0; for (const pg of sys.cache.get("cold")!.values()) if (pg.inRam) coldIn++;
console.log("oqimdan keyin hot:", hotLeft, "cold:", coldIn);
```

```text
hot keshda: 24
oqimdan keyin hot: 0 cold: 64
```

Sof LRU'da `hot` ikki marta o'qilgani hisobga olinmaydi: faqat oxirgi murojaat vaqti muhim va oqim keyinroq bo'lgani uchun `hot` ning 24 sahifasining hammasi chiqarildi (0 qoldi), keshda `cold` ning oxirgi 64 sahifasi. Aynan shu sabab Linux ikki ro'yxat ishlatadi.

### Real cgroup'da: bir marta va ikki marta o'qilgan sahifa

Bu mashinada cgroup v1 memory controller'i bor (`/sys/fs/cgroup/memory`). `l46` cgroup'ini 64 MB limit bilan ochib, ichida `hot` (24 MB) va `cold` (256 MB) fayllarni o'qiymiz. Sahifa keshda bormi, `mincore()` bilan tekshiramiz (kichik Python skripti `res.py`):

```python
import ctypes, os, sys
libc = ctypes.CDLL("libc.so.6", use_errno=True)
libc.mmap.restype = ctypes.c_void_p
libc.mmap.argtypes = [ctypes.c_void_p, ctypes.c_size_t, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_long]
libc.mincore.argtypes = [ctypes.c_void_p, ctypes.c_size_t, ctypes.c_void_p]
for p in sys.argv[1:]:
    size = os.path.getsize(p); n = (size + 4095) // 4096
    fd = os.open(p, os.O_RDONLY)
    a = libc.mmap(None, size, 1, 1, fd, 0)        # PROT_READ, MAP_SHARED
    vec = (ctypes.c_ubyte * n)()
    libc.mincore(ctypes.c_void_p(a), size, vec)
    print(f"{os.path.basename(p)}: {sum(v & 1 for v in vec) * 4 // 1024} MiB of {size // 1048576} MiB resident")
```

Tajriba skripti: `reset` cgroup keshini bo'shatadi (`memory.force_empty`) va fayllarni keshdan chiqaradi (`dd iflag=nocache`), `run` jarayonni cgroup'ga qo'yib ishga tushiradi:

```bash
CG=/sys/fs/cgroup/memory/l46
cd /tmp/l46        # hot: 24 MB, cold: 256 MB, echo 64M > $CG/memory.limit_in_bytes
reset() { echo 0 > $CG/memory.force_empty; for f in hot cold; do dd if=$f iflag=nocache count=0 2>/dev/null; done; }
run() { ( echo $BASHPID > $CG/cgroup.procs; "$@" ); }
st() { python3 res.py hot cold; grep -E "^(inactive_file|active_file) " $CG/memory.stat | tr '\n' ' '; echo; }
echo "A: hot bir marta o'qildi, keyin cold oqimi"; reset
run bash -c 'cat hot > /dev/null; cat cold > /dev/null'; st
echo "B: hot ikki marta o'qildi, keyin cold oqimi"; reset
run bash -c 'cat hot > /dev/null; cat hot > /dev/null; cat cold > /dev/null'; st
```

```text
A: hot bir marta o'qildi, keyin cold oqimi
hot: 0 MiB of 24 MiB resident
cold: 62 MiB of 256 MiB resident
inactive_file 65798144 active_file 0 
B: hot ikki marta o'qildi, keyin cold oqimi
hot: 24 MiB of 24 MiB resident
cold: 38 MiB of 256 MiB resident
inactive_file 40632320 active_file 25165824 
```

Natija laboratoriyadagi sof LRU'dan ancha farq qiladi. **A:** `hot` bir marta o'qilgan, u inactive'da yotadi va oqim sahifalari bilan birga navbat bilan chiqarilgan: 24 MB dan 0 qoldi, cgroup to'liq inactive_file bilan to'lgan (62.75 MiB, limit 64 MiB). **B:** `hot` ikkinchi o'qishda active ro'yxatga ko'tarilgan va 256 MB oqim unga tegmagan: `active_file` 25165824 bayt (aynan 24 MiB), `hot` 24 MiB to'liq keshda. Oqim uchun faqat qolgan joy (38 MiB) qoldi. Shu farq backup jarayoni oqimi ishchi to'plamingizni qanchalik buzishini aniqlaydi: ishchi to'plam hech bo'lmaganda ikki marta ishlatilgan sahifalardan iborat bo'lsa u himoyalangan, bir marta o'qilgan ma'lumot esa ko'chib chiqadi.

### Mashq: ikki ro'yxatli kesh

Yuqoridagi ikki ro'yxat qoidalarini modellang. 6 sahifalik keshda `1 2 1 2` ni, keyin 10 ta bir martalik sahifani o'qiganda 1 va 2 active'da qolishi kerak.

```os run
type State = { hits: number; faults: number; active: number[]; inactive: number[] };

function twoList(refs: number[], capacity: number): State {
  const activeMax = Math.floor(capacity / 2);
  const active: number[] = [];   // head - 0-indeks
  const inactive: number[] = [];
  let hits = 0, faults = 0;
  for (const p of refs) {
    // TODO: active'da hit -> head'ga; inactive'da hit -> active head'ga (active to'lsa oxirgisini inactive head'ga);
    // fault -> kerak bo'lsa chiqarish (inactive oxiri, bo'lmasa active oxiri), keyin inactive head'ga qo'yish
  }
  return { hits, faults, active, inactive };
}

const hot = [1, 2, 1, 2];
const scan = Array.from({ length: 10 }, (_, i) => 100 + i);
console.log(twoList([...hot, ...scan], 6));
```

```os test
const r = twoList([1, 2, 1, 2, ...Array.from({ length: 10 }, (_, i) => 100 + i)], 6);
check("oqimdan keyin 1 va 2 active'da", () => r.active.includes(1) && r.active.includes(2));
check("hit va fault soni: 2 hit, 12 fault", () => r.hits === 2 && r.faults === 12);
check("jami sahifa capacity dan oshmaydi", () => r.active.length + r.inactive.length <= 6);
check("inactive'da oqimning oxirgi sahifasi head'da", () => r.inactive[0] === 109);
const r2 = twoList([1, 2, 3, 1, 2, 3, 4, 5, 6, 7, 8, 1], 4);
check("boshqa kirish: capacity 4, active max 2", () => r2.active.length <= 2 && r2.hits + r2.faults === 12);
check("active to'lganda eski sahifa inactive'ga tushadi", () => {
  const s = twoList([1, 2, 3, 1, 2, 3], 4);
  return s.active.join() === "3,2" && s.inactive.join() === "1";
});
```

## Qachon qo'llamaslik kerak

**Aniq LRU'ni qidirmang.** Real tizimda hech kim har murojaatda vaqt yozmaydi: apparat bitta accessed bit beradi va tizim ro'yxatlar bilan yaqinlashtiradi. Ilova darajasida ham shu: Node.js'da LRU kesh (`Map` bilan) oson, lekin sof LRU ketma-ket skan ostida (hamma kalit bir marta) foydasiz bo'lib qoladi. Hit rate 0 ga tushadi (45-darsda laboratoriyada ko'rilgan). Ikki ro'yxatli yoki TinyLFU kabi yondashuvlar skanga chidamli.

**`vm.swappiness` yoki `drop_caches` bilan thrashing'ni davolamang.** Refault yuqori bo'lsa, ishchi to'plam xotiraga sig'mayapti. Bu sozlama emas, hajm muammosi: xotira qo'shing, ishchi to'plamni qisqartiring (indeks, ma'lumot qismlash) yoki oqim jarayonlarini keshdan chetlab o'tkazing (`O_DIRECT`, `posix_fadvise(DONTNEED)`, `dd iflag=nocache`).

**MGLRU yoki `min_ttl_ms` ni ko'r-ko'rona yoqmang.** `min_ttl_ms` ishchi to'plam saqlanmasa OOM killer'ni ishga tushiradi. Bu foydali (tezkor muvaffaqiyatsizlik, sekinlashgan tizim o'rniga), lekin sizning servisingiz uchun noqulay bo'lishi mumkin. Avval PSI (`/proc/pressure/memory`) bilan bosimni o'lchang. Yana: bu mashinada MGLRU yo'q, har kernel'da sozlamani tekshirib ko'ring.

**"Active(file) kam yoki Inactive(file) ko'p, demak muammo" deb o'ylamang.** Nisbatning o'zi hech narsa aytmaydi: oqim yoki bir marta o'qilgan fayllar inactive'ni to'ldiradi. Reclaim bosimi bo'lmasa kernel ro'yxatlarni faol boshqarmaydi. Haqiqiy muammo belgisi bu hisoblagichlarning o'sishi.

## Production'da

- **Reclaim bor-yo'qligi:** `grep -E 'pgscan|pgsteal|allocstall|workingset_refault|pgrefill' /proc/vmstat` ni ikki marta oling va ayiring. `pgscan_direct` va `allocstall_*` o'sishi jarayonlar o'zi reclaim qilayotganini bildiradi (latency). `workingset_refault_file` o'sishi thrashing.
- **Bosim:** `cat /proc/pressure/memory`. `some` kamida bir vazifa xotira uchun kutganda, `full` hammasi kutganda vaqt ulushi. `full avg10` bir foizdan oshsa, bu jiddiy.
- **Ro'yxatlar:** `grep -E 'Active|Inactive|Unevictable|Mlocked' /proc/meminfo`. Konteyner ichida `memory.stat` (cgroup v1 da `active_file`, `inactive_file`, `workingset_refault_*`). Faqat nisbatga emas, o'zgarishga qarang.
- **kswapd:** `top`/`pidstat -p $(pgrep kswapd0) 1` da `kswapd0` ning doimiy CPU ishi uzoq davom etgan bosimni bildiradi.
- **Oqim ishlarini ajrating:** backup, katta `cp` va `tar` ni `ionice`, cgroup limiti va `iflag=nocache` bilan cheklang, shunda ular ishchi to'plamni siqib chiqarmaydi.

## Xulosa

- Xotira to'lganda qaysi sahifani chiqarish siyosat savoli: OPT eng yaxshi (kelajakni biladi, qurib bo'lmaydi), FIFO Belady anomaliyasiga ega, LRU yaxshi lekin aniq amalga oshirish qimmat, Clock accessed bit bilan uni yaqinlashtiradi.
- Linux yangi sahifani inactive'ga qo'yadi, ikkinchi murojaatda active'ga ko'taradi va reclaim'ni inactive oxiridan oladi. Anon va file uchun alohida ro'yxatlar bor (`Active(anon)`, `Inactive(file)` va boshqalar).
- Real cgroup'da bir marta o'qilgan 24 MB fayl 256 MB oqim bilan chiqarildi, ikki marta o'qilgani to'liq saqlandi (`active_file` 24 MiB). Sof LRU laboratoriyada bu himoyani bermaydi.
- Reclaim'ni `kswapd` (fonda) va direct reclaim (ajratuvchi jarayon ichida) bajaradi. `pgscan_direct`, `allocstall_*` va `workingset_refault_*` o'sishi bosim va thrashing belgisi.
- Thrashing hajm muammosi: ishchi to'plam keshdan katta. `drop_caches` va `swappiness` yordam bermaydi, xotira yoki ishchi to'plamni o'zgartirish kerak.
- MGLRU (kernel 6.1 dan) avlodlar va `min_ttl_ms` beradi, lekin har kernel'da yoqilmagan bo'lishi mumkin: `/sys/kernel/mm/lru_gen` borligini tekshiring.
