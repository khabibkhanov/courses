---
n: 49
slug: xotira-metrikalari
title: "Xotira metrikalari: RSS, PSS, /proc/meminfo va \"available\""
summary: "Jarayon xotirasi bitta son emas: VSZ, RSS (RssAnon, RssFile, RssShmem), PSS va USS nimani sanashi, nega RSS yig'indisi RAM'dan katta chiqishi. /proc/meminfo maydonlari, free ustunlari qanday hisoblanishi (used = total - available, buff/cache = Buffers + Cached + SReclaimable) va MemAvailable nima uchun MemFree'dan farq qilishi. Real mashinada fork qilingan to'rt jarayonning RSS yig'indisi 226 MB, PSS yig'indisi 57 MB bo'lib chiqadi, smaps_rollup bilan o'lchanadi. Laboratoriyada mm.System fork va shared mapping bilan PSS'ni, os.proc bilan status va meminfo namunalarini o'qiymiz. Mashqda free ustunlari va RSS ortiqcha sanash yoziladi."
duration: 55
sources:
  - id: man-proc-meminfo
    note: "/proc/meminfo maydonlari: MemTotal, MemFree, MemAvailable (yangi ilovalar uchun swap'siz baho), Buffers, Cached, SReclaimable, Shmem, AnonPages, Mapped"
  - id: man-free
    note: "free(1) ustunlari: total, used, free, shared, buff/cache, available va -w, -h kalitlari"
  - id: man-proc-pid-status
    note: "/proc/<pid>/status dagi VmSize, VmRSS, RssAnon, RssFile, RssShmem, VmSwap maydonlari"
  - id: k-proc
    note: "kernel hujjati: VmRSS = RssAnon + RssFile + RssShmem, PSS ta'rifi (1000 shaxsiy + 1000 umumiy sahifa = 1500), smaps_rollup va Private/Shared hisobi, MemAvailable ta'rifi"
quiz:
  - q: "Nginx'ning 4 ta worker'i bor, har birining `VmRSS` qiymati 55 MB, jami 220 MB. Lekin `free` hammasi uchun atigi 70 MB atrofida `used` ko'rsatadi. Qarama-qarshilik qayerdan?"
    options:
      - "`free` kam ko'rsatadi, chunki u kernel xotirasini sanaydi, jarayonlarnikini emas"
      - "Umumiy sahifalar (kutubxonalar, COW) har bir worker'ning RSS'ida qayta sanaladi"
      - "Worker'lar RSS'ining katta qismi swap'da turibdi, `free` esa uni `used` ga qo'shmaydi"
      - "RSS virtual xotira hajmini ko'rsatadi, `free` esa band bo'lgan fizik xotirani"
    answer: 1
    explain: "RSS fizik sahifalarni sanaydi (virtual emas), lekin har jarayon uchun alohida. fork'dan keyin worker'lar bir xil kod, kutubxona va hali yozilmagan (COW) sahifalarni umumiy ishlatadi, ularning har biri hamma worker'ning RSS'iga to'liq kiradi. Shuning uchun RSS yig'indisi haqiqiy bandlikdan katta bo'ladi. PSS umumiy sahifani sharerlar soniga bo'lib sanaydi va yig'indisi haqiqatga yaqin. Swap RSS'dan chiqariladi, shunda RSS kamayadi, ko'paymaydi."
  - q: "procps-ng 4.0.4 da `free -k` ning `total` 16000, `free` 2000, `buff/cache` 10000, `available` 11000 (shartli kB). `used` ustuni nimaga teng?"
    options:
      - "4000: total - free - buff/cache - available"
      - "6000: total - free - buff/cache"
      - "2000: total - free"
      - "5000: total - available"
    answer: 3
    explain: "Bu mashinada tekshirildi: `free` ning `used` ustuni `MemTotal - MemAvailable` ga teng (kB gacha aniq). Eski procps versiyalarida `used = total - free - buffers - cache` deb hisoblangan (bu mashinada tekshirilmagan), bu raqamlar bilan 4000 chiqardi. Yangi hisob `available` ga asoslangan, shuning uchun kernel 'qaytarib bo'lmaydigan' deb hisoblagan qismni ham used'ga qo'shadi."
  - q: "Nima uchun `MemAvailable` odatda `MemFree + Buffers + Cached + SReclaimable` yig'indisidan KICHIK?"
    options:
      - "Kernel page cache'ning bir qismi va low watermark'lar kerakligini hisobga olib ayiradi"
      - "MemAvailable anonim xotirani sanaydi, page cache va slab esa unga umuman kirmaydi"
      - "MemAvailable swap'ga chiqarilgan sahifalar hajmini ham bo'sh xotiradan ayirib tashlaydi"
      - "Farq o'lchash xatosi: maydonlar har xil paytda yangilanadi, aslida ular teng bo'lishi kerak"
    answer: 0
    explain: "Kernel hujjati: MemAvailable MemFree, SReclaimable, file LRU ro'yxatlari hajmi va har zone'dagi low watermark'lardan hisoblangan baho. Baho ba'zi page cache tizimga kerakligini va slab'ning hammasi qaytarilmasligini hisobga oladi. Ikki o'lchovda ham farq 320 MB atrofida chiqdi: 324948 kB (namuna matnida) va 328544 kB (bu mashinada real o'lchov)."
  - q: "Jarayonning 1000 sahifasi faqat o'ziga tegishli, yana 1000 sahifa u bilan boshqa bitta jarayon o'rtasida umumiy. Uning PSS'i necha sahifa?"
    options:
      - "1000"
      - "2000"
      - "1500"
      - "3000"
    answer: 2
    explain: "Hujjatdagi aynan shu misol: har umumiy sahifa uni ishlatayotgan jarayonlar soniga bo'linadi. 1000 + 1000 / 2 = 1500. RSS esa 2000 bo'lardi (har sahifa to'liq), USS (faqat shaxsiy qism) 1000."
  - q: "Python'da 16 MiB `mmap.mmap(-1, 16 << 20, flags=MAP_SHARED | MAP_ANONYMOUS)` yaratilib hamma sahifasiga yozildi. `/proc/<pid>/status` da qaysi maydon o'sadi?"
    options:
      - "`RssAnon`, chunki mapping'ning orqasida diskdagi fayl yo'q, u anonim"
      - "`RssFile`, chunki `MAP_SHARED` mapping'lar fayl sahifasi deb sanaladi"
      - "`VmSwap`, chunki shared mapping avval swap'da joy band qilib qo'yadi"
      - "`RssShmem`: shared anonim mapping shmem sifatida hisoblanadi"
    answer: 3
    explain: "Hujjat: RssShmem SysV shm, tmpfs mapping va shared anonymous mapping'larni o'z ichiga oladi. Bu mashinada tajriba: 32 MiB oddiy bytearray `RssAnon`'ni, 16 MiB shared mmap esa `RssShmem`'ni (16384 kB) oshirdi. Shuning uchun RssAnon'ga qarab 'heap o'lchami' deb o'ylash shared xotirani o'tkazib yuboradi."
  - q: "Monitoring 'MemFree 5% dan kam bo'lsa alert' qoidasi qo'ydi va tez-tez yolg'on signal beradi. Eng to'g'ri tuzatish?"
    options:
      - "Alert chegarasini 1% ga tushirish: shunda signal faqat xavfli holatda keladi"
      - "`MemAvailable` (yoki PSI) bo'yicha alert: page cache qaytarilishi mumkin"
      - "Page cache'ni har soatda `drop_caches` bilan tozalab, `MemFree` ni yuqori saqlash"
      - "Serverga RAM qo'shish: `MemFree` kichik bo'lishi xotira yetmayotganini bildiradi"
    answer: 1
    explain: "MemFree odatda kichik bo'lishi normal: kernel bo'sh RAM'ni page cache bilan to'ldiradi (45-dars), kerak bo'lsa qaytaradi. MemAvailable aynan shu qaytariladigan qismni hisobga olgan baho. drop_caches zararli (keyin disk o'qish ko'payadi), RAM qo'shish esa sabab emas. Bu mashinada o'lchovda MemFree 12.5 GB, MemAvailable 14.5 GB, jami 16.4 GB edi."
task:
  title: "free ustunlari va RSS ortiqcha sanash"
  prompt: |
    Ikki funksiya yozing.

    1. `freeColumns(text)` - `/proc/meminfo` matnidan procps-ng 4.0.4 ning `free -k` ustunlarini qaytaradi: `{ total, used, free, shared, buffCache, available }`.
       - `total` = `MemTotal`, `free` = `MemFree`, `shared` = `Shmem`, `available` = `MemAvailable`.
       - `buffCache` = `Buffers + Cached + SReclaimable`.
       - `used` = `MemTotal - MemAvailable`.
       - Matnni `os.proc.meminfo(matn)` o'qiydi (hamma qiymat kB).
    2. `overcount(rows)` - `rows` jarayonlar ro'yxati `{ name, rss, pss }`. Qaytaradi: `{ sumRss, sumPss, extra }`, bunda `extra = sumRss - sumPss` (RSS yig'indisi haqiqiy bandlikdan qancha ortiq sanayotgani). Bo'sh ro'yxatda hammasi 0.
  lang: ts
  starter: |
    const mk = (m: Record<string, number>) => Object.entries(m).map(([k, v]) => `${k}:${String(v).padStart(12)} kB`).join("\n") + "\n";

    function freeColumns(text: string) {
      const m = os.proc.meminfo(text);
      const buffCache = m.Buffers + m.Cached; // TODO: SReclaimable ham kiradi
      return { total: m.MemTotal, used: m.MemTotal - m.MemFree - buffCache, free: m.MemFree, shared: m.Shmem, buffCache, available: m.MemAvailable };
    }

    function overcount(rows: { name: string; rss: number; pss: number }[]) {
      // TODO: RSS va PSS yig'indilari va ularning farqi (RSS yig'indisi qancha ortiqcha sanaydi)
      return { sumRss: 0, sumPss: 0, extra: 0 };
    }

    const text = mk({ MemTotal: 16000, MemFree: 2000, MemAvailable: 11000, Buffers: 1000, Cached: 7000, SReclaimable: 2000, Shmem: 300 });
    console.log(freeColumns(text));
    const workers = [{ name: "w1", rss: 1000, pss: 400 }, { name: "w2", rss: 1000, pss: 300 }, { name: "w3", rss: 1000, pss: 300 }];
    console.log(overcount(workers));
  solution: |
    const mk = (m: Record<string, number>) => Object.entries(m).map(([k, v]) => `${k}:${String(v).padStart(12)} kB`).join("\n") + "\n";

    function freeColumns(text: string) {
      const m = os.proc.meminfo(text);
      const buffCache = m.Buffers + m.Cached + m.SReclaimable;
      return { total: m.MemTotal, used: m.MemTotal - m.MemAvailable, free: m.MemFree, shared: m.Shmem, buffCache, available: m.MemAvailable };
    }

    function overcount(rows: { name: string; rss: number; pss: number }[]) {
      const sumRss = rows.reduce((n, r) => n + r.rss, 0);
      const sumPss = rows.reduce((n, r) => n + r.pss, 0);
      return { sumRss, sumPss, extra: sumRss - sumPss };
    }

    const text = mk({ MemTotal: 16000, MemFree: 2000, MemAvailable: 11000, Buffers: 1000, Cached: 7000, SReclaimable: 2000, Shmem: 300 });
    console.log(freeColumns(text));
    const workers = [{ name: "w1", rss: 1000, pss: 400 }, { name: "w2", rss: 1000, pss: 300 }, { name: "w3", rss: 1000, pss: 300 }];
    console.log(overcount(workers));
  solutionNotes: |
    - `used` endi `MemTotal - MemAvailable`: starterdagi eski formula (`total - free - buffers - cache`) bu qiymatni kernel 'qaytarib bo'lmaydi' deb hisoblagan qismisiz beradi, shuning uchun u `free` chiqishidan farq qiladi.
    - `buff/cache` ga `SReclaimable` ham kiradi (reclaim qilinadigan slab: dentry va inode keshlari). Starter faqat `Buffers + Cached` ni oldi.
    - `overcount` ichida PSS'ni o'zimiz hisoblamaymiz: tayyor `pss` qiymatlarini (`smaps_rollup`dan) qo'shamiz. Farq `extra` umumiy sahifalar necha marta qayta sanalganini ko'rsatadi.
    - Bo'sh ro'yxatda `reduce` boshlang'ich 0 bilan ishlaydi, alohida shart kerak emas.
  checklist:
    - "`buffCache` ga SReclaimable ham qo'shilgan"
    - "`used` = MemTotal - MemAvailable (MemFree emas)"
    - "`os.proc.meminfo` bilan matn o'qiladi"
    - "`overcount` RSS va PSS yig'indisi hamda farqini qaytaradi"
    - "Bo'sh ro'yxat va bitta jarayon holati to'g'ri"
---

## Muammo

Dushanba ertalab alert keladi: "server xotirasi 95%". `free -m` ga qarasangiz `free` ustuni 200 MB, `top` da esa jarayonlar RSS'i yig'indisi RAM'dan ham katta. Kimdir "memory leak bor" deydi, boshqasi "page cache bu, tashvish yo'q". Bir jamoa `ps aux` ning RSS ustunini qo'shib chiqadi va 40 GB oladi, mashinada esa 16 GB RAM bor. Qaysi son to'g'ri?

Javob: hammasi to'g'ri, lekin har biri boshqa narsani sanaydi. "Jarayon qancha xotira ishlatadi" degan savolning bitta javobi yo'q, chunki sahifalar jarayonlar o'rtasida umumiy bo'lishi mumkin, ba'zilari diskdagi fayl nusxasi bilan qaytariladi, ba'zilari yo'q. Bu dars kernel beradigan sonlarni (VSZ, RSS, PSS, USS, `MemFree`, `MemAvailable`, `free` ustunlari) ajratib o'qishni o'rgatadi va real mashinada ularning orasidagi aniq munosabatlarni o'lchaydi.

## Asosiy g'oya

### Jarayon uchun to'rt son

Bu darsda 36-43 darslarda ko'rilgan narsalarga tayanamiz: virtual manzil maydoni, page table, demand paging va COW. Jarayonni "o'lchash" uchun to'rt asosiy son bor.

**VSZ** (`VmSize`) - jarayonning virtual manzil maydoni hajmi: hamma mapping, hatto hali tegilmaganlari ham. U demand paging tufayli (40-dars) real bandlik haqida deyarli hech narsa demaydi: 12 GiB `mmap` qilingan, lekin tegilmagan jarayonda VSZ 12 GiB, RAM'da esa deyarli hech narsa.

**RSS** (resident set size, `VmRSS`) - jarayonning hozir RAM'da turgan sahifalari soni. Kernel hujjatiga ko'ra `VmRSS = RssAnon + RssFile + RssShmem`: anonim sahifalar (heap, stack), fayl mapping'lari (kod, kutubxonalar, `mmap` qilingan fayllar) va shmem (SysV shm, tmpfs va shared anonymous mapping'lar). Swap'ga chiqarilgan sahifalar RSS'dan tushadi va `VmSwap` da ko'rinadi (47-dars).

**PSS** (proportional set size) - RSS ning "adolatli" varianti: har sahifa uni mapping qilgan jarayonlar soniga bo'linadi. Hujjatdagi misol: 1000 sahifa faqat o'ziga tegishli, 1000 sahifa yana bitta jarayon bilan umumiy bo'lsa, PSS 1500. Hamma jarayonlarning PSS yig'indisi haqiqiy bandlikka teng (yaxlitlash xatosigacha), RSS yig'indisi esa yo'q.

**USS** (unique set size) - faqat shu jarayonga tegishli sahifalar (`Private_Clean + Private_Dirty`): jarayon o'lsa aniq qancha xotira qaytadi. Kernel hujjati "private" ni shunday ta'riflaydi: sahifa aynan bir marta mapping qilingan bo'lsa private, ko'p marta bo'lsa shared. Bu `MAP_SHARED` dan mustaqil hisob.

```mermaid
flowchart LR
    A["VSZ<br/>virtual hajm"] --> B["RSS<br/>RAM'dagi sahifalar"]
    B --> C["RssAnon"]
    B --> D["RssFile"]
    B --> E["RssShmem"]
    B --> F["PSS<br/>umumiylar bo'lingan"]
    F --> G["USS<br/>faqat shaxsiy"]
```

Qaysi biri qachon kerak: nima uchun jarayon "katta" ko'rinadi (VSZ, ko'pincha ahamiyatsiz), cgroup limiti va OOM uchun jarayon qancha hisoblanadi (rss, 48-dars), bitta jarayon o'lsa qancha qaytadi (USS), ko'p worker'li tizimda umumiy xarajat (PSS yig'indisi). Konteyner limiti bilan taqqoslash uchun esa cgroup'ning o'z hisobi (`memory.current` yoki v1 da `memory.usage_in_bytes`) ishonchliroq: 96-dars.

### /proc/meminfo va free

Tizim darajasida asosiy manba `/proc/meminfo`. Undagi maydonlar (kB): `MemTotal` (kernel ishlata oladigan RAM), `MemFree` (butunlay bo'sh), `Buffers` (blok qurilma metama'lumotlari keshi), `Cached` (page cache, tmpfs va shmem'ni ham o'z ichiga oladi, `SwapCached`siz), `SReclaimable` (reclaim qilinadigan slab: dentry va inode keshlari, 44-dars), `Shmem`, `AnonPages` va `Mapped`. Page cache (45-dars) bu mashinada bo'sh xotirani ataylab to'ldiradi, shuning uchun `MemFree` kichik bo'lishi normal.

`free` shu fayldan hisoblab ustun chiqaradi. Bu mashinada (procps-ng 4.0.4) quyidagi munosabatlar kB gacha aniq tasdiqlandi:

| free ustuni | `/proc/meminfo` dan |
| --- | --- |
| `total` | `MemTotal` |
| `free` | `MemFree` |
| `shared` | `Shmem` |
| `buff/cache` | `Buffers + Cached + SReclaimable` |
| `available` | `MemAvailable` |
| `used` | `MemTotal - MemAvailable` |

`free -w` bitta `buff/cache` ustunini `buffers` va `cache` ga ajratadi. Eski procps versiyalarida `used` boshqacha (`total - free - buffers - cache`) hisoblangan deb bilamiz, shuning uchun turli distributivlarda `used` ustuni bir xil mashinada ham farq qilishi mumkin. Bu darsda faqat 4.0.4 ni tekshirdik.

### MemAvailable nima

`MemFree` "hozir hech kim ishlatmayotgan" xotira. Lekin page cache'ning katta qismi va reclaim qilinadigan slab kerak bo'lsa tez qaytariladi (kernel ularni bo'shatadi, 46-dars). Shuning uchun yangi dastur ishga tushirish uchun qancha xotira bor degan savolga `MemFree` yaroqsiz. **MemAvailable** aynan shu baho: hujjatga ko'ra swap'siz yangi ilovalar uchun mavjud xotira, `MemFree`, `SReclaimable`, file LRU hajmi va zone'lardagi low watermark'lardan hisoblanadi. Baho ikki narsani hisobga oladi: tizim yaxshi ishlashi uchun ma'lum miqdor page cache kerak, va reclaim qilinadigan slab'ning hammasi ham haqiqatda qaytarilmaydi. Ya'ni `MemAvailable` odatda `MemFree + Buffers + Cached + SReclaimable` dan kichik. Bu baho, kafolat emas: ishchi to'plam keshdagi bo'lsa uni bo'shatish sekinlashishga olib keladi.

## Chuqurroq: status, smaps_rollup va farqlar

### Jarayon fayllari

`/proc/<pid>/status` jarayon xotirasining qisqa ko'rinishi: `VmSize`, `VmPeak`, `VmRSS`, `VmHWM` (RSS cho'qqisi), `RssAnon`, `RssFile`, `RssShmem`, `VmSwap`, `VmData`, `VmStk`. `VmSwap` anonim xususiy ma'lumotning swap'dagi qismi, shmem swap'i unga kirmaydi.

PSS esa `status` da yo'q. U `/proc/<pid>/smaps` (har mapping uchun) va `/proc/<pid>/smaps_rollup` (jami, bir marta o'qiladi) da: `Rss`, `Pss`, `Pss_Anon`, `Pss_File`, `Pss_Shmem`, `Shared_Clean`, `Shared_Dirty`, `Private_Clean`, `Private_Dirty`, `Swap`. Hujjatga ko'ra `smaps_rollup` ning hamma ma'lumotini `smaps` dan olish mumkin, lekin ancha yuqori narxda. Shuning uchun faqat jami kerak bo'lsa rollup o'qiladi. Hujjat yana ta'kidlaydi: `status` dagi RSS tez, lekin asinxron hisob tufayli aniq bo'lmasligi mumkin, `smaps` esa sekin va aniq.

### Nima xato qiladi odamlarni

**RSS'ni qo'shish.** Eng keng tarqalgan xato. Prefork'li serverlarda (gunicorn, nginx, PHP-FPM) worker'lar fork'dan keyin ko'p sahifani COW bilan umumiy ushlaydi (42-dars), RSS har birida to'liq sanaladi. Quyidagi real tajribada to'rt jarayon RSS yig'indisi 226 MB, PSS yig'indisi 57 MB.

**RssAnon'ni "heap" deb olish.** Shared anonymous mapping `RssShmem` ga tushadi. Shmem va tmpfs fayllari (`/dev/shm`) `Cached` ichida ham, `Shmem` da ham ko'rinadi, `free` da `shared` ustuni shu.

**`MemFree` ga qarab qaror qilish.** Sog'lom Linux serverida `MemFree` doimo kichik: kernel bo'sh RAM'ni keshga beradi. Alert uchun `MemAvailable` yoki bosim (PSI, 46-dars) mosroq.

**Konteynerda `free` ga ishonish.** `free` va `/proc/meminfo` konteyner ichida odatda host'ning sonlarini ko'rsatadi, cgroup limitini emas (bu mashinada konteyner ichida tekshirmadik, shuning uchun o'z muhitingizda sinab ko'ring). Konteyner limitini cgroup fayllaridan o'qing (50-dars).

**`status` va `smaps_rollup` ni bir-biriga teng deb o'ylash.** Ikkalasi ham RSS beradi, lekin kernel hujjati ogohlantiradi: RSS hisobi kengayuvchanlik uchun asinxron yuritiladi va `status` dagi qiymat unchalik aniq bo'lmasligi mumkin, aniq lahza suratini `smaps` beradi (sekin, lekin juda aniq). Bu mashinadagi tajribada ham shunday ko'rindi: parent jarayonda `VmRSS` 61200 kB, `Rss` (smaps_rollup) 61448 kB chiqdi, bolalarda esa ikkalasi teng. Farq sababini aniq o'lchamadik: u hujjatdagi asinxron hisobga yoki ikki faylning ketma-ket o'qilishiga bog'liq bo'lishi mumkin.

## Misol: o'lchaymiz

### Laboratoriya: fork va PSS

2000 sahifalik RAM. `parent` 200 sahifalik heap'ga yozadi va 100 sahifalik shared mapping'ga ham yozadi, keyin uchta bola `fork` qiladi. Heap fork'dan keyin COW bilan umumiy, shared mapping esa ta'rifi bo'yicha umumiy. Keyin `child1` heap'ning 50 sahifasini yozadi:

```os run
const sys = new os.mm.System({ ram: 2000, swap: 0 });
const parent = sys.spawn("parent");
const heap = parent.mmap(200, { name: "heap" });
parent.touch(heap!, 0, 200, { write: true });
const shm = parent.mmap(100, { shared: true, name: "shm" });
parent.touch(shm!, 0, 100, { write: true });
const kids = [1, 2, 3].map((i) => parent.fork(`child${i}`));
const all = [parent, ...kids];
const sum = (k: "VmRSS" | "Pss") => all.reduce((n, p) => n + p.status()[k], 0);
const report = (title: string) => {
  const m = sys.meminfo();
  console.log(title);
  sys.ps();
  console.log(`RSS yig'indisi: ${sum("VmRSS")} kB | PSS yig'indisi: ${sum("Pss")} kB | RAM'da band: ${m.MemTotal - m.MemFree} kB`);
};
report("fork'dan keyin:");
kids[0].touch(kids[0].regions[0], 0, 50, { write: true });
report("child1 heap'ning 50 sahifasini yozgandan keyin:");
```

```text
fork'dan keyin:
 PID | NAME   | VSZ(kB) | RSS(kB) | PSS(kB) | SWAP(kB) | MINFLT | MAJFLT
-----+--------+---------+---------+---------+----------+--------+--------
 100 | parent | 1200    | 1200    | 300     | 0        | 300    | 0
 101 | child1 | 1200    | 1200    | 300     | 0        | 0      | 0
 102 | child2 | 1200    | 1200    | 300     | 0        | 0      | 0
 103 | child3 | 1200    | 1200    | 300     | 0        | 0      | 0
RSS yig'indisi: 4800 kB | PSS yig'indisi: 1200 kB | RAM'da band: 1200 kB
child1 heap'ning 50 sahifasini yozgandan keyin:
 PID | NAME   | VSZ(kB) | RSS(kB) | PSS(kB) | SWAP(kB) | MINFLT | MAJFLT
-----+--------+---------+---------+---------+----------+--------+--------
 100 | parent | 1200    | 1200    | 317     | 0        | 300    | 0
 101 | child1 | 1200    | 1200    | 450     | 0        | 50     | 0
 102 | child2 | 1200    | 1200    | 317     | 0        | 0      | 0
 103 | child3 | 1200    | 1200    | 317     | 0        | 0      | 0
RSS yig'indisi: 4800 kB | PSS yig'indisi: 1401 kB | RAM'da band: 1400 kB
```

To'rtta jarayonning har birida RSS 1200 kB (300 sahifa), yig'indisi 4800 kB. Lekin RAM'da band atigi 1200 kB: 300 sahifa, hammasi to'rt jarayon o'rtasida umumiy. PSS har birida 300 kB (1200 / 4), yig'indisi 1200 kB, ya'ni RSS yig'indisidan to'rt baravar kam va haqiqatga teng. `child1` 50 sahifani yozganda COW (42-dars) unga o'z nusxasini berdi: tizimning band xotirasi 200 kB ga o'sdi (350 sahifa, 1400 kB) va endi `child1` PSS'i 450 kB, qolgan uchtaniki 317 kB (heap'ning 150 sahifasi hali to'rttasida umumiy, 50 tasi esa uchtasida). PSS yig'indisi 1401 kB, haqiqiy band 1400 kB: bir kB farq yaxlitlashdan. RSS yig'indisi esa o'zgarmadi (4800 kB) va bu o'zgarishni umuman ko'rmadi. Shu sababli prefork'li serverda "worker xotirasi qancha o'sdi" degan savolga RSS emas, PSS (yoki USS) javob beradi. Model soddalashtirilgan: faqat anonim va shared mapping, fayl mapping'lari va slab yo'q.

### Laboratoriya: status va meminfo namunalari

`os.proc.samples` ichida tayyor namunalar bor: `sleep` jarayoni `status` matni va `/proc/meminfo`. Birinchi qatorda `VmRSS` ning uch qismdan iboratligini tekshiramiz, qolganida `free` ning ustunlarini qo'lda hisoblaymiz:

```os run
const m = os.proc.meminfo(os.proc.samples.meminfo);
const s = os.proc.status(os.proc.samples.status);
console.log("VmRSS", s.VmRSS, "= RssAnon", s.RssAnon, "+ RssFile", s.RssFile, "+ RssShmem", s.RssShmem, "=>", Number(s.RssAnon) + Number(s.RssFile) + Number(s.RssShmem));
const cache = m.Buffers + m.Cached + m.SReclaimable;
console.log("free 'used'      :", m.MemTotal - m.MemAvailable);
console.log("eski formula used:", m.MemTotal - m.MemFree - cache);
console.log("buff/cache       :", cache);
console.log("MemFree + cache  :", m.MemFree + cache, "| MemAvailable:", m.MemAvailable, "| farq:", m.MemFree + cache - m.MemAvailable);
```

```text
VmRSS 1744 = RssAnon 116 + RssFile 1628 + RssShmem 0 => 1744
free 'used'      : 1648368
eski formula used: 1323420
buff/cache       : 3652632
MemFree + cache  : 15149772 | MemAvailable: 14824824 | farq: 324948
```

`sleep` jarayonida RSS 1744 kB, uning 1628 kB fayl sahifalari (`RssFile`): kod va libc, anonim qismi atigi 116 kB. Shu sabab bunday jarayonning RSS'i kutubxonalar bilan to'la, haqiqiy xarajati esa kichik (keyingi real tajribada ko'ramiz). Meminfo namunasida yangi `used` 1648368 kB, eski formula esa 1323420 kB beradi: farq 324948 kB, ya'ni aynan `MemAvailable` va `MemFree + buff/cache` orasidagi farq. Demak eski va yangi `used` bir-biridan kernel "qaytarib bo'lmaydi" deb saqlagan qismga farq qiladi.

### Real tizim: free va meminfo

Bu mashinada (16 GB, swap yo'q, procps-ng 4.0.4) `free -k` va `/proc/meminfo` ni bir lahzada o'qib, ustunlarni qo'lda hisoblaymiz. Ikki o'qish orasida meminfo o'zgarsa qayta urinadigan skript:

```python
import subprocess
def mem():
    return {l.split(":")[0]: int(l.split()[1]) for l in open("/proc/meminfo")}
for _ in range(20):
    a = mem(); out = subprocess.run(["free", "-k"], capture_output=True, text=True).stdout; b = mem()
    row = out.splitlines()[1].split()
    if a == b: break
print(out, end="")
m = b
print(f"MemTotal - MemAvailable            = {m['MemTotal'] - m['MemAvailable']}  (free 'used': {row[2]})")
print(f"Buffers + Cached + SReclaimable    = {m['Buffers'] + m['Cached'] + m['SReclaimable']}  (free 'buff/cache': {row[5]})")
print(f"MemFree                            = {m['MemFree']}  (free 'free': {row[3]})")
print(f"Shmem                              = {m['Shmem']}  (free 'shared': {row[4]})")
print(f"MemFree + Buffers + Cached + SReclaimable = {m['MemFree'] + m['Buffers'] + m['Cached'] + m['SReclaimable']}  (MemAvailable: {m['MemAvailable']})")
```

```text
               total        used        free      shared  buff/cache   available
Mem:        16473192     1942700    12542800       16684     2316236    14530492
Swap:              0           0           0
MemTotal - MemAvailable            = 1942700  (free 'used': 1942700)
Buffers + Cached + SReclaimable    = 2316236  (free 'buff/cache': 2316236)
MemFree                            = 12542800  (free 'free': 12542800)
Shmem                              = 16684  (free 'shared': 16684)
MemFree + Buffers + Cached + SReclaimable = 14859036  (MemAvailable: 14530492)
```

`used` aniq `MemTotal - MemAvailable` ga teng (1942700 kB), `buff/cache` aniq `Buffers + Cached + SReclaimable` ga (2316236 kB). Eng muhimi oxirgi qator: `MemFree + Buffers + Cached + SReclaimable` 14859036 kB, `MemAvailable` esa 14530492 kB, ya'ni baho 328544 kB (320 MB atrofida) kichikroq: kernel shuncha qismni qaytarib bo'lmaydi yoki kerak deb hisoblagan. Bu farqning aniq tarkibini (watermark'lar, qaysi qismi page cache) bu yerda ayrim-ayrim o'lchamadik. Shuningdek: `free` ning `free` ustuni 12.5 GB, ya'ni 16.4 GB ning 76%, lekin `available` 14.5 GB: bo'sh xotira deb ko'rsatilgan sondan 2 GB ko'p qaytariladigan xotira bor.

### Real tizim: RSS va PSS to'rt jarayonda

Python skript: parent 32 MiB oddiy xotira (bytearray) va 16 MiB shared anonymous mmap'ga yozadi, uchta bola fork qiladi (bolalar shared mmap'ni o'qiydi), har bir jarayonning `status` va `smaps_rollup` ni o'qiymiz. Keyin child1 o'ldiriladi va yangi bola butun 32 MiB'ni qayta yozadi (COW nusxalari):

```python
import os, mmap, time, sys

def roll(pid):
    d = {}
    for line in open(f"/proc/{pid}/smaps_rollup"):
        p = line.split()
        if p[0] in ("Rss:", "Pss:", "Pss_Anon:", "Pss_Shmem:", "Shared_Dirty:", "Private_Dirty:"):
            d[p[0][:-1]] = int(p[1])
    return d

def stat(pid):
    d = {}
    for line in open(f"/proc/{pid}/status"):
        k, _, v = line.partition(":")
        if k in ("VmRSS", "RssAnon", "RssFile", "RssShmem"):
            d[k] = int(v.split()[0])
    return d

MB = 1 << 20
buf = bytearray(32 * MB)
for i in range(0, 32 * MB, 4096): buf[i] = 1
shm = mmap.mmap(-1, 16 * MB, flags=mmap.MAP_SHARED | mmap.MAP_ANONYMOUS)
for i in range(0, 16 * MB, 4096): shm[i] = 1

kids = []
for n in range(3):
    pid = os.fork()
    if pid == 0:
        for i in range(0, 16 * MB, 4096): shm[i]
        time.sleep(20); os._exit(0)
    kids.append(pid)
time.sleep(0.5)

def table(title, pids):
    print(title)
    print(f"{'role':8} {'VmRSS':>7} {'RssAnon':>8} {'RssShmem':>9} {'Rss':>7} {'Pss':>7} {'Pss_Anon':>9} {'Pss_Shmem':>10}")
    tot = [0, 0]
    for name, pid in pids:
        s, r = stat(pid), roll(pid)
        print(f"{name:8} {s['VmRSS']:7} {s['RssAnon']:8} {s['RssShmem']:9} {r['Rss']:7} {r['Pss']:7} {r['Pss_Anon']:9} {r['Pss_Shmem']:10}")
        tot[0] += s['VmRSS']; tot[1] += r['Pss']
    print(f"{'JAMI':8} {tot[0]:7} {'':8} {'':9} {'':7} {tot[1]:7}")

pids = [("parent", os.getpid())] + [(f"child{i+1}", k) for i, k in enumerate(kids)]
table("--- fork'dan keyin (kB)", pids)

# child1 o'ldiriladi, yangi bola butun 32 MiB'ni qayta yozadi (COW nusxalari)
os.kill(kids[0], 9); os.waitpid(kids[0], 0)
pid = os.fork()
if pid == 0:
    for i in range(0, 16 * MB, 4096): shm[i]
    for i in range(0, 32 * MB, 4096): buf[i] = 2
    time.sleep(20); os._exit(0)
time.sleep(1)
pids = [("parent", os.getpid()), ("child2", kids[1]), ("child3", kids[2]), ("writer", pid)]
table("--- yangi bola 32 MiB'ni qayta yozgandan keyin (kB)", pids)
for k in kids[1:] + [pid]:
    os.kill(k, 9); os.waitpid(k, 0)
```

```text
--- fork'dan keyin (kB)
role       VmRSS  RssAnon  RssShmem     Rss     Pss  Pss_Anon  Pss_Shmem
parent     61200    36172     16384   61448   15752      9476       4096
child1     55084    36176     16384   55084   13722      9232       4096
child2     55008    36176     16384   55008   13691      9219       4096
child3     55008    36176     16384   55008   13692      9220       4096
JAMI      226300                              56857
--- yangi bola 32 MiB'ni qayta yozgandan keyin (kB)
role       VmRSS  RssAnon  RssShmem     Rss     Pss  Pss_Anon  Pss_Shmem
parent     61512    36172     16384   61512   18478     12188       4096
child2     55008    36176     16384   55008   16495     12027       4096
child3     55008    36176     16384   55008   16496     12028       4096
writer     55072    36176     16384   55072   38541     34056       4096
JAMI      226600                              90010
```

Birinchi jadval: har jarayon uchun `VmRSS` 55 dan 61 MB gacha, jami 226300 kB. `Pss` yig'indisi esa 56857 kB: RSS yig'indisidan 4 baravar kam. Tafsilotlar: `Pss_Shmem` 4096 kB har jarayonda (16384 kB ni to'rt jarayon bo'lishdi), `Pss_Anon` har birida 9200 kB atrofida: 32 MiB (32768 kB) / 4 = 8192 kB va qolgani, ehtimol, interpreter'ning o'z anonim sahifalari. `RssAnon` hammada 36 MB atrofida, ya'ni har jarayon "o'zida" 36 MB ko'radi, aslida jismoniy nusxa bitta. Ikkinchi jadvalda yozuvchi bola 32 MiB'ni qayta yozdi: uning `Pss_Anon` 34056 kB ga sakradi (nusxalar faqat unga tegishli), qolgan uchta jarayonning `Pss_Anon` esa 12 MB atrofiga o'sdi (umumiy 32 MiB endi uchtaga bo'linadi: 32768 / 3 = 10923). RSS ikkinchi jadvalda deyarli o'zgarmadi (`RssAnon` 36 MB), ya'ni RSS bu o'zgarishni ko'rmaydi. PSS esa ko'radi.

### Real tizim: kichik jarayon va free -w

Eng oddiy jarayon: `sleep`. Uning RSS'i va PSS'i orasidagi farq:

```bash
sleep 30 &
pid=$!
sleep 0.2
grep -E '^(VmSize|VmRSS|RssAnon|RssFile|RssShmem|VmSwap):' /proc/$pid/status
echo "--- smaps_rollup"
cat /proc/$pid/smaps_rollup | sed '1d' | grep -E '^(Rss|Pss|Pss_Anon|Pss_File|Pss_Shmem|Shared_Clean|Shared_Dirty|Private_Clean|Private_Dirty|Swap):'
kill $pid
echo "--- free -wk"
free -wk
```

```text
VmSize:	    2724 kB
VmRSS:	    1768 kB
RssAnon:	     116 kB
RssFile:	    1652 kB
RssShmem:	       0 kB
VmSwap:	       0 kB
--- smaps_rollup
Rss:                1768 kB
Pss:                 181 kB
Pss_Anon:            116 kB
Pss_File:             65 kB
Pss_Shmem:             0 kB
Shared_Clean:       1652 kB
Shared_Dirty:          0 kB
Private_Clean:         0 kB
Private_Dirty:       116 kB
Swap:                  0 kB
--- free -wk
               total        used        free      shared     buffers       cache   available
Mem:        16473192     1933068    12552432       16684      294928     2021308    14540124
Swap:              0           0           0
```

`sleep` ning RSS'i 1768 kB, lekin PSS atigi 181 kB: 1652 kB `RssFile` (kod va libc) hamma jarayonlar o'rtasida umumiy (`Shared_Clean` 1652 kB), `Private_Dirty` 116 kB esa uning anonim xotirasi (USS 116 kB). Server'dagi yuzlab bunday jarayon RSS bilan sanalsa hayoliy hajm chiqadi. Eng pastda `free -w` bitta `buff/cache` ni `buffers` (294928 kB) va `cache` (2021308 kB) ga ajratdi; `cache` bu yerda `Cached + SReclaimable`.

### Mashq: free ustunlari va ortiqcha sanash

`freeColumns` hozir eski formula bilan ishlaydi, `overcount` esa bo'sh. Ikkalasini to'g'rilang:

```os run
const mk = (m: Record<string, number>) => Object.entries(m).map(([k, v]) => `${k}:${String(v).padStart(12)} kB`).join("\n") + "\n";

function freeColumns(text: string) {
  const m = os.proc.meminfo(text);
  const buffCache = m.Buffers + m.Cached; // TODO: SReclaimable ham kiradi
  return { total: m.MemTotal, used: m.MemTotal - m.MemFree - buffCache, free: m.MemFree, shared: m.Shmem, buffCache, available: m.MemAvailable };
}

function overcount(rows: { name: string; rss: number; pss: number }[]) {
  // TODO: RSS va PSS yig'indilari va ularning farqi (RSS yig'indisi qancha ortiqcha sanaydi)
  return { sumRss: 0, sumPss: 0, extra: 0 };
}

const text = mk({ MemTotal: 16000, MemFree: 2000, MemAvailable: 11000, Buffers: 1000, Cached: 7000, SReclaimable: 2000, Shmem: 300 });
console.log(freeColumns(text));
const workers = [{ name: "w1", rss: 1000, pss: 400 }, { name: "w2", rss: 1000, pss: 300 }, { name: "w3", rss: 1000, pss: 300 }];
console.log(overcount(workers));
```

```os test
const real = freeColumns(os.proc.samples.meminfo);
check("used = MemTotal - MemAvailable (namuna)", () => real.used === 1648368);
check("buff/cache SReclaimable bilan (namuna)", () => real.buffCache === 3652632);
const c = freeColumns(text);
check("boshqa kirish: used 5000, buffCache 10000", () => c.used === 5000 && c.buffCache === 10000);
check("free, shared va available to'g'ridan-to'g'ri", () => c.free === 2000 && c.shared === 300 && c.available === 11000 && c.total === 16000);
check("overcount: RSS 3000, PSS 1000, farq 2000", () => { const o = overcount(workers); return o.sumRss === 3000 && o.sumPss === 1000 && o.extra === 2000; });
check("bitta jarayon va bo'sh ro'yxat: farq 0", () => overcount([{ name: "a", rss: 500, pss: 500 }]).extra === 0 && overcount([]).sumRss === 0);
```

## Qachon qo'llamaslik kerak

**RSS yig'indisini hisobotga qo'ymang.** `ps aux | awk '{s+=$6} END {print s}'` umumiy sahifalarni ko'p marta sanaydi va ko'p worker'li tizimda haqiqatdan bir necha baravar katta chiqadi. Umumiy bandlik uchun `MemAvailable`, jarayon guruhi uchun PSS yoki cgroup hisobi.

**PSS'ni har sekund o'lchamang.** `smaps` va `smaps_rollup` o'qilganda kernel jarayonning sahifa jadvalini yurib chiqadi: hujjat buni sekin, lekin juda aniq deb ataydi. Qisqa muddatli tashxis uchun yaxshi, doimiy monitoring'da `status` (`VmRSS`) yoki cgroup hisoblagichlari arzonroq (ularning narxini bu darsda o'lchamadik).

**`MemAvailable` ni kafolat deb o'ylamang.** Hujjatga ko'ra bu baho: kernel keshning bir qismi tizimga kerakligini taxmin qiladi, holbuki sizning ishchi to'plamingiz o'sha keshda bo'lishi mumkin. Keshni "bo'sh" deb hisoblab yuk qo'shsangiz sekinlashish (46-darsdagi refault) boshlanadi, OOM bo'lmasa ham.

**Konteyner ichida `free`ga tayanmang.** U odatda host sonlarini ko'rsatadi. Konteyner uchun cgroup fayllari (50-dars).

**PSS har doim ham "haqiqiy" emas.** U sahifani teng bo'ladi, lekin kim uni "kiritganini" hal qilmaydi: bitta jarayon o'lsa qolganlarining PSS'i oshadi. Jarayon o'lsa qaytadigan xotira USS.

## Production'da

- **Tizim:** `free -h` (qisqa), `grep -E '^(MemTotal|MemFree|MemAvailable|Buffers|Cached|SReclaimable|Shmem|AnonPages|Mapped|Swap)' /proc/meminfo`. Alert uchun `MemAvailable` ulushi va xotira bosimi (`/proc/pressure/memory`, 46-dars), `MemFree` emas.
- **Jarayon:** `grep -E '^(VmRSS|RssAnon|RssFile|RssShmem|VmSwap)' /proc/<pid>/status` (arzon), `cat /proc/<pid>/smaps_rollup` (PSS va USS: `Private_Clean + Private_Dirty`). `ps -o pid,rss,vsz,comm -p <pid>` RSS va VSZ'ni kB da beradi.
- **Leak qidirish:** RSS vaqt bo'yicha o'sib borsa (`VmHWM` cho'qqisini ham ko'ring), `RssAnon` o'sayotganmi yoki `RssFile` yoki `RssShmem` ekanini ajrating. Anon o'sishi odatda heap (50-dars), file o'sishi kesh yoki `mmap`, shmem esa `/dev/shm` va shared mapping.
- **Worker'lar:** prefork modeldagi umumiy xarajatni PSS yig'indisi bilan baholang. Har worker'ning USS'i uning haqiqiy qo'shimcha narxi.
- **Dashboard:** `used` ustunini ham `MemTotal - MemAvailable` deb hisoblang (yoki aynan free versiyangiz qanday hisoblashini tekshiring), shunda `free` va sizning grafigingiz mos keladi.
- **Eslatma:** bu darsdagi sonlar bitta lahza: kernel versiyasiga, procps versiyasiga va `free` tarjimasiga qarab tafsilotlar farq qilishi mumkin.

## Xulosa

- VSZ virtual hajm, RSS RAM'dagi sahifalar (`RssAnon + RssFile + RssShmem`), PSS umumiy sahifalarni ularni ishlatayotgan jarayonlar soniga bo'lib sanaydi, USS faqat shaxsiy qism. RSS yig'indisi qo'shib bo'lmaydi, PSS yig'indisi esa haqiqatga yaqin.
- Real o'lchovda fork qilingan to'rt jarayon: RSS yig'indisi 226 MB, PSS yig'indisi 57 MB. `sleep` jarayoni: RSS 1768 kB, PSS 181 kB.
- `free` ustunlari `/proc/meminfo` dan hisoblanadi: `buff/cache = Buffers + Cached + SReclaimable`, bu mashinadagi procps-ng 4.0.4 da `used = MemTotal - MemAvailable`.
- `MemAvailable` yangi dastur uchun swap'siz baho: `MemFree + Buffers + Cached + SReclaimable` dan kichik (bu mashinada 320 MB atrofida). Alert uchun `MemFree` emas, `MemAvailable` va bosim.
- `status` arzon va tez (RSS qismlari bilan), `smaps_rollup` PSS beradi va qimmatroq. Konteynerda `free` host sonlarini ko'rsatishi mumkin, limit uchun cgroup fayllari.
