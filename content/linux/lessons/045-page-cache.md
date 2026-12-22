---
n: 45
slug: page-cache
title: "Page cache, dirty page va writeback"
summary: "Fayl o'qish va yozish diskka emas, kernel'ning page cache'iga boradi: nega `free` deyarli hamma xotirani band ko'rsatadi, nega `write()` tez qaytadi va ma'lumot hali diskda emas, dirty page'lar qachon va kim tomonidan diskka yoziladi (vm.dirty_* sozlamalari, flusher thread'lar, fsync). Real dd bilan 512 MB yozish, Dirty va Cached o'sishi, sovuq va issiq o'qish farqi o'lchanadi. Laboratoriyada page cache hit, dirty page, sync, drop_caches va kesh sig'imidan katta faylni ketma-ket o'qishda keshning foydasiz bo'lib qolishi modellanadi."
duration: 55
sources:
  - id: k-page-cache
    note: "page cache fayl tizimi va xotira orasidagi asosiy yo'l (o'qish, yozish va mmap shu orqali o'tadi), O_DIRECT bundan chetlab o'tadi"
  - id: k-sysctl-vm
    note: "dirty_background_ratio, dirty_ratio, dirty_expire_centisecs, dirty_writeback_centisecs, drop_caches, vfs_cache_pressure ta'riflari"
  - id: man-proc-meminfo
    note: "Buffers, Cached, Dirty, Writeback, Mapped, Shmem, MemAvailable maydonlari"
quiz:
  - q: "Production serverda `free -m` bo'sh xotirani 300 MB, `buff/cache` ni 12 GB ko'rsatadi, `available` esa 12.5 GB. API normal ishlayapti. To'g'ri xulosa?"
    options:
      - "Xotira tugayapti: `drop_caches` bilan keshni tezda bo'shatish kerak"
      - "Muammo yo'q: toza page cache kerak bo'lsa, kernel uni darhol qaytaradi"
      - "Xotira oqishi bor: jarayonlardan biri keshni qaytarmayapti"
      - "Swap yoqish kerak, aks holda kesh o'sib API'ni siqib chiqaradi"
    answer: 1
    explain: "Kernel bo'sh xotirani bo'sh qoldirmaydi: fayllarni keshlaydi va xotira kerak bo'lganda toza sahifalarni zumda qaytaradi. `MemAvailable` shuni hisobga oladi. Kesh jarayonga tegishli emas, shuning uchun oqish emas. Swap keshni saqlash uchun kerak emas (kesh swap'ga yozilmaydi, fayl uning o'zi). `drop_caches` keshni bekorga tashlab disk yukini oshiradi."
  - q: "Servis `write(fd, buf, n)` dan muvaffaqiyatli qaytdi va foydalanuvchiga 'saqlandi' dedi. 2 soniyadan keyin server quvvati uzildi. Fayl diskda bo'lmasligi mumkinmi?"
    options:
      - "Yo'q: `write` muvaffaqiyatli qaytdi, demak baytlar allaqachon diskda"
      - "Yo'q: kernel har bir `write` da journal'ga ham darhol yozib qo'yadi"
      - "Faqat `ext4` bo'lmasa: `ext4` qaytishdan oldin sync qiladi"
      - "Ha: `fsync` siz ma'lumot page cache'da dirty qolgan bo'lishi mumkin"
    answer: 3
    explain: "`write` ma'lumotni page cache'ga nusxalab dirty deb belgilaydi va qaytadi. Diskka yozishni flusher thread keyinroq qiladi (`dirty_expire_centisecs` default 3000, ya'ni 30 soniya). Kritik ma'lumot uchun `fsync` yoki `fdatasync` yoki `O_SYNC` kerak. Journal ham `fsync` yoki commit intervalidan keyin diskda bo'ladi, har `write` da emas."
  - q: "`vm.dirty_background_ratio=10`, `vm.dirty_ratio=20`. Dirty sahifalar mavjud xotiraning 12% ga yetdi. Nima bo'ladi?"
    options:
      - "Flusher thread'lar fonda yozadi, `write()` hali bloklanmaydi"
      - "Hamma `write()` chaqiruvlari writeback tugaguncha bloklanadi"
      - "Kernel eng ko'p dirty sahifali jarayonga OOM killer yuboradi"
      - "Hech narsa: diskka yozish faqat 20% chegaradan keyin boshlanadi"
    answer: 0
    explain: "10% - fon yozuvining boshlanish chegarasi: flusher thread'lar dirty sahifalarni yozadi, yozuvchi jarayon esa to'xtamaydi. Faqat 20% (`dirty_ratio`) ga yetganda yozuvchi jarayonning o'zi writeback bilan band bo'ladi va `write()` sekinlashadi. OOM dirty sahifa chegarasi bilan bog'liq emas."
  - q: "Laboratoriyada 100 sahifalik kesh va 150 sahifali faylni ketma-ket 3 marta o'qiganimizda har o'tishda 150 ta o'qish diskdan bo'ldi (keshdan 0). Faylning 80 sahifasini o'qiganimizda esa 2- va 3-o'tish butunlay keshdan o'tdi. Sabab?"
    options:
      - "LRU faqat birinchi o'qishni saqlaydi, 80 sahifa o'sha paytda sig'gan"
      - "150 sahifali fayl keshga bo'linmaydi, 80 sahifali fayl esa karrali"
      - "Fayl keshdan katta: LRU sahifani kerak bo'lishidan oldin chiqaradi"
      - "150 sahifada disk readahead keshni o'chiradi, 80 sahifada yoqmaydi"
    answer: 2
    explain: "Ketma-ket siklik o'qishda eng uzoq vaqt ishlatilmagan sahifa aynan keyingi o'tishda kerak bo'ladigan sahifa: LRU eng yomon holatga tushadi (hit rate 0). Ish to'plami keshga sig'sa, hamma narsa keshda qoladi. Bu real serverda katta fayllarni skan qiluvchi `cp` yoki zaxira jarayonlarining muammosi: ular foydali keshni siqib chiqaradi."
  - q: "Serverda `Dirty: 2 GB`. Muhandis `echo 3 > /proc/sys/vm/drop_caches` ni ishga tushirdi. Hujjatga ko'ra nima bo'ladi?"
    options:
      - "Dirty sahifalar ham yo'qoladi, chunki bu fayl butun page cache'ni tozalaydi"
      - "Toza sahifalar va qaytariladigan slab tashlanadi, dirty sahifalar qoladi"
      - "Dirty sahifalar shu zahoti diskka yozilib, keyin toza kesh bilan birga tashlanadi"
      - "Kernel xato qaytaradi: dirty sahifa borida amal rad etiladi"
    answer: 1
    explain: "`drop_caches` toza keshni va reclaimable slab'ni (dentry, inode) tashlaydi, dirty obyektlarga tegmaydi. Ko'proq tashlash uchun avval `sync` ishga tushiriladi. Dirty sahifalarni tashlash ma'lumot yo'qotish bo'lardi, kernel buni qilmaydi. Bundan tashqari bu fayl keshning o'sishini boshqarish vositasi emas va hujjat ishlab chiqarishda ishlatishni tavsiya qilmaydi."
  - q: "`free` da `buff/cache` 6.2 GB, `/proc/meminfo` da esa `Buffers` + `Cached` yig'indisi 5.0 GB. Farq qayerdan?"
    options:
      - "`free` swap'dan qaytib kelgan sahifalar keshini (`SwapCached`) ham qo'shib ko'rsatadi"
      - "`free` shared memory'ni ikki marta sanaydi: `Cached` ichida va alohida yana bir marta"
      - "meminfo yig'indisi eskirgan: kernel bu maydonlarni `free` kabi tez-tez yangilamaydi"
      - "`free` ning `cache` iga qaytariladigan slab (`SReclaimable`) ham qo'shib hisoblanadi"
    answer: 3
    explain: "man sahifaga ko'ra `free` da `cache` = `Cached` + `SReclaimable`, `buff/cache` esa unga `Buffers` qo'shilgan. Farq dentry va inode cache hajmi. `SwapCached` alohida maydon, shared memory (`Shmem`) esa `Cached` ning ichida bo'lib, qo'shimcha sanalmaydi. meminfo har o'qishda yangi qiymat beradi."
task:
  title: "Dirty chegaralari"
  prompt: |
    `/proc/meminfo` matni va `vm.dirty_background_ratio`, `vm.dirty_ratio` qiymatlaridan writeback holatini aniqlang.

    `dirtyState(text, bgRatio, ratio)` funksiyasini yozing. Hisob (darsdagi soddalashtirilgan model):

    - `dirtyable` (kB) = `MemFree` + `Active(file)` + `Inactive(file)`.
    - `backgroundKb` = `Math.floor(dirtyable * bgRatio / 100)`, `limitKb` = `Math.floor(dirtyable * ratio / 100)`.
    - `dirtyKb` = `Dirty` + `Writeback`.
    - `state`: `dirtyKb < backgroundKb` bo'lsa `"idle"`, `backgroundKb <= dirtyKb < limitKb` bo'lsa `"background"` (flusher thread'lar yozadi), `dirtyKb >= limitKb` bo'lsa `"throttled"` (yozuvchi jarayon sekinlashadi).

    Natija: `{ dirtyableKb, backgroundKb, limitKb, dirtyKb, state }`. `os.proc.meminfo(matn)` maydonlarni son sifatida (kB) beradi.
  lang: ts
  starter: |
    const text = os.proc.samples.meminfo;

    function dirtyState(text: string, bgRatio: number, ratio: number) {
      const m = os.proc.meminfo(text);
      // TODO: dirtyable = MemFree + Active(file) + Inactive(file)
      // TODO: backgroundKb, limitKb, dirtyKb va state ("idle" | "background" | "throttled")
      return { dirtyableKb: 0, backgroundKb: 0, limitKb: 0, dirtyKb: 0, state: "idle" };
    }

    console.log(dirtyState(text, 10, 20));
  solution: |
    const text = os.proc.samples.meminfo;

    function dirtyState(text: string, bgRatio: number, ratio: number) {
      const m = os.proc.meminfo(text);
      const dirtyableKb = m.MemFree + m["Active(file)"] + m["Inactive(file)"];
      const backgroundKb = Math.floor((dirtyableKb * bgRatio) / 100);
      const limitKb = Math.floor((dirtyableKb * ratio) / 100);
      const dirtyKb = m.Dirty + m.Writeback;
      const state = dirtyKb >= limitKb ? "throttled" : dirtyKb >= backgroundKb ? "background" : "idle";
      return { dirtyableKb, backgroundKb, limitKb, dirtyKb, state };
    }

    console.log(dirtyState(text, 10, 20));
  solutionNotes: |
    - "Mavjud xotira" jami RAM emas: bo'sh xotira va qaytariladigan fayl sahifalari. Yig'indi `MemFree + Active(file) + Inactive(file)`. Anonim sahifalar (`Active(anon)`) bunga kirmaydi, chunki ularni diskka yozmay qaytarib bo'lmaydi.
    - Holat chegaralari yarim ochiq: `dirtyKb` aynan `backgroundKb` ga teng bo'lsa fon yozuvi boshlanadi. Tekshiruvni yuqoridan pastga (`throttled`, keyin `background`) yozish solishtirishni soddalashtiradi.
    - `Dirty` va `Writeback` ni ikkalasini qo'shish kerak: diskka yozilayotgan sahifalar ham hali "toza" emas va chegara hisobida qatnashadi.
    - Floor muhim: kernel ham butun sahifalar bilan ishlaydi, kasr qismi tashlanadi.
  checklist:
    - "`dirtyable` = MemFree + Active(file) + Inactive(file), anonim sahifalarsiz"
    - "`background` va `limit` `Math.floor` bilan hisoblanadi"
    - "`dirtyKb` = Dirty + Writeback"
    - "Chegaralar: `<` background - idle, `>=` limit - throttled"
---

## Muammo

Servis `access.log` ga ko'p yozadi, ba'zan so'rovlarning latency'si bir necha soniyaga sakraydi: CPU bo'sh, tarmoq bo'sh, `write()` esa bloklanib turgan. Boshqa serverda ma'lumotlar bazasi hajmidan 3 marta katta fayl nusxalandi va undan keyin API sekin ishlay boshladi: `cp` hech narsani "o'qimaganday" ko'rinadi, lekin sovuq o'qishlar ko'paydi. Uchinchi savol har kuni so'raladi: `free` bo'sh xotirani 300 MB ko'rsatadi, qolgani `buff/cache` da, nima, xotira tugadimi?

Uchala holatda ham fayl I/O to'g'ridan-to'g'ri diskka bormaydi. Hamma narsa kernel'ning **page cache**'idan o'tadi. Bu dars shu qatlamning ishini ko'rsatadi: o'qish keshdan, yozish keshga, diskka yozish esa keyin. Bu xatti-harakat tezlikni beradi, lekin ma'lumot yo'qotish va kutilmagan kechikishlar manbai ham.

## Asosiy g'oya

### Hamma I/O keshdan o'tadi

Kernel hujjatiga ko'ra page cache foydalanuvchi va kernel qolgan qismi fayl tizimlari bilan ishlashining asosiy yo'li: oddiy `read`, `write` va `mmap` hammasi undan o'tadi, faqat `O_DIRECT` uni chetlab o'tadi. Kesh fayl ichidagi joy (offset) bo'yicha indekslangan sahifalarni saqlaydi. Sahifa 4 KiB, kernel yangi versiyalarida ular katta bo'lishi mumkin (folio, bir necha sahifadan iborat guruh).

```mermaid
sequenceDiagram
    participant A as "ilova"
    participant C as "page cache"
    participant F as "flusher thread"
    participant D as "disk"
    A->>C: "write(): sahifaga nusxa, dirty"
    C-->>A: "qaytadi (diskda hali yo'q)"
    Note over C,F: "dirty_background_ratio, dirty_expire_centisecs"
    F->>D: "dirty sahifalarni yozadi"
    D-->>F: "tugadi, sahifa toza"
    A->>C: "read(): keshda bor, disk kerak emas"
```

**O'qish.** `read()` avval keshdan qidiradi. Sahifa bo'lsa, ma'lumot RAM'dan nusxalanadi (hit). Yo'q bo'lsa, kernel bo'sh sahifa ajratadi, diskdan o'qiydi, keshga qo'yadi (miss). Ketma-ket o'qish payqalsa, kernel keyingi sahifalarni oldindan o'qiydi (**readahead**): bu mashinadagi disk uchun `/sys/block/vda/queue/read_ahead_kb` 128 KiB. Keshga tushgan sahifa keyingi o'qish uchun tayyor.

**Yozish.** `write()` ma'lumotni keshdagi sahifaga nusxalaydi, sahifani **dirty** deb belgilaydi va qaytadi. Disk bu paytda hali yangilanmagan. Shu tufayli yozish xotira tezligida bo'ladi, lekin `write()` ning muvaffaqiyati "ma'lumot diskda" degani emas. Diskka yozish **writeback**: kernel'ning flusher thread'lari (jarayon ro'yxatida odatda `kworker/u8:3-flush-253:0` kabi, qurilma major:minor raqami bilan ko'rinadi; nomi kernel versiyasiga qarab farq qiladi) dirty sahifalarni yozib, ularni yana toza qiladi.

### Writeback qachon boshlanadi

Bir nechta triggerlar bor, ularning hammasi `vm.dirty_*` sozlamalarida (`Documentation/admin-guide/sysctl/vm.rst`):

| Sozlama | Default (bu mashina) | Ma'nosi |
| --- | --- | --- |
| `dirty_background_ratio` | 10 | mavjud xotiraning shu foizi dirty bo'lganda flusher thread'lar fonda yozishni boshlaydi |
| `dirty_ratio` | 20 | shu foizga yetganda yozuvchi jarayonning o'zi writeback bilan band bo'ladi (throttling) |
| `dirty_expire_centisecs` | 3000 | dirty ma'lumot shundan (30 soniya) eskirsa, keyingi uyg'onishda yoziladi |
| `dirty_writeback_centisecs` | 500 | flusher thread'lar har 5 soniyada uyg'onadi |

"Mavjud xotira" jami RAM emas: bo'sh va qaytariladigan sahifalar. `dirty_bytes` va `dirty_background_bytes` foiz o'rniga bayt beradi (bittasi berilsa ikkinchisi 0 ko'rinadi). Bundan tashqari to'g'ridan-to'g'ri talab bor: `fsync(fd)` fayl ma'lumotini va metama'lumotini diskka yozib, tugamaguncha bloklaydi, `fdatasync` faqat kerakli metama'lumotni yozadi, `sync` hamma narsani yozadi. Ma'lumotlar bazalari va xabarlar navbatlari tranzaksiya "commit" qilinganini aytishdan oldin aynan `fsync` chaqiradi.

## Chuqurroq: Cached, Buffers, reclaim va throttling

### meminfo maydonlari

`/proc/meminfo` da keshga oid maydonlar: `Cached` - fayllardan o'qilgan sahifalar, `Buffers` - xom blok qurilma metama'lumotlari uchun vaqtinchalik xotira (man sahifa 20 MB atrofida deb yozadi), `Dirty` - yozilishini kutayotgan, `Writeback` - hozir yozilayotgan, `Mapped` - `mmap` qilingan fayl sahifalari (kutubxonalar), `Shmem` - tmpfs va shared memory. Muhim nuqta: `Shmem` ham `Cached` ichida sanaladi, lekin u diskdagi fayl emas, uni tashlab bo'lmaydi (swap kerak). Shuning uchun "kesh qaytariladi" degan umumiy qoida tmpfs va `/dev/shm` ga to'g'ri kelmaydi.

`free` dagi `buff/cache` ustuni man sahifaga ko'ra `Buffers` + `Cached` + `SReclaimable`, ya'ni meminfo'ning faqat `Cached` maydonidan kattaroq (dentry va inode cache ham kiradi, 44-dars). `vmstat` ning `cache` ustuni ham shunday. Haqiqiy zaxirani `MemAvailable` ko'rsatadi (49-darsda batafsil).

### Sahifani tashlash va dirty sahifa

Kesh sahifalari kernel xotira kerak bo'lganda qaytaradigan sahifalar. Toza sahifa uchun reclaim arzon: u diskda nusxasiga ega, shunchaki tashlanadi. Dirty sahifani tashlashdan oldin diskka yozish kerak, shuning uchun reclaim sekinroq va I/O talab qiladi. Xotira bosimi ostida kernel avval toza sahifalarni oladi, dirty'lar ko'p bo'lsa writeback'ni tezlashtiradi. Qaysi sahifa tashlanishini LRU ro'yxatlari hal qiladi (46-dars).

### Throttling: nega `write()` bloklanadi

Dirty sahifalar `dirty_background_ratio` dan oshsa, flusher thread'lar yozadi. Agar ilova disk yozishidan tezroq yozsa, dirty sahifalar o'sishda davom etadi va `dirty_ratio` ga yetadi. Shunda yozuvchi jarayonning o'zi sekinlashtiriladi (hujjat buni jarayon o'zi dirty ma'lumotni yoza boshlaydi deb ta'riflaydi). Ilova nuqtai nazaridan `write()` kutilmaganda 100 ms yoki soniyalar oladi. Bu muammo log yozuvchilari, katta `cp`, `tar` va ma'lumotlar bazasi checkpoint'larida uchraydi. Kesh sig'imi katta bo'lgani sari (katta RAM) chegara ham absolyut qiymatda katta bo'ladi: 16 GB li mashinada 10% bir necha GB ni tashkil qiladi, bu bilan disk yozishni ushlab turmasdan ancha ma'lumot yig'ilishi mumkin va keyin to'satdan sekin yozilishi mumkin.

### O_DIRECT va fadvise

`O_DIRECT` bilan ochilgan fayl keshni chetlab o'tadi: ma'lumot ilova buferidan diskka (hizalash talablari bilan) yuboriladi. Ma'lumotlar bazasi o'z buffer pool'ini yuritganda ikki marta keshlashni oldini olish uchun ishlatiladi (masalan, MySQL InnoDB `innodb_flush_method=O_DIRECT`; PostgreSQL esa odatda OS keshiga tayanadi). `posix_fadvise(DONTNEED)` esa muayyan fayl sahifalarini keshdan chiqarishni so'raydi (dirty bo'lmasa), `dd iflag=nocache` shu chaqiruvni ishlatadi. Ikkala vosita ham keshni boshqarish uchun to'g'ri yo'l, global `drop_caches` esa yomon.

## Misol: kesh va dirty sahifalar

### Laboratoriya: kesh, dirty, sync va drop_caches

`os.mm.System` ga 1000 sahifalik RAM, 300 sahifalik `access.log` faylini beramiz. Bir jarayon o'qiydi, keyin 100 sahifani yozadi, `sync` qiladi, keyin keshni tashlaymiz:

```os run
const sys = new os.mm.System({ ram: 1000, swap: 0 });
sys.file("access.log", 300);
const p = sys.spawn("reader");
const show = (t: string) => { const m = sys.meminfo(); console.log(t.padEnd(24), `Cached=${m.Cached / 4} sahifa, Dirty=${m.Dirty / 4}, MemFree=${m.MemFree / 4}`); };
show("boshida");
console.log("1-o'qish :", JSON.stringify(sys.read(p, "access.log")));
show("o'qishdan keyin");
console.log("2-o'qish :", JSON.stringify(sys.read(p, "access.log")));
sys.write(p, "access.log", 0, 100);
show("100 sahifa yozilgach");
console.log("sync yozdi:", sys.sync("access.log"), "sahifa");
show("sync dan keyin");
console.log("dropCaches tashladi:", sys.dropCaches(), "sahifa");
show("dropCaches dan keyin");
console.log("3-o'qish :", JSON.stringify(sys.read(p, "access.log")));
```

```text
boshida                  Cached=0 sahifa, Dirty=0, MemFree=1000
1-o'qish : {"fromDisk":300,"fromCache":0}
o'qishdan keyin          Cached=300 sahifa, Dirty=0, MemFree=700
2-o'qish : {"fromDisk":0,"fromCache":300}
100 sahifa yozilgach     Cached=300 sahifa, Dirty=100, MemFree=700
sync yozdi: 100 sahifa
sync dan keyin           Cached=300 sahifa, Dirty=0, MemFree=700
dropCaches tashladi: 300 sahifa
dropCaches dan keyin     Cached=0 sahifa, Dirty=0, MemFree=1000
3-o'qish : {"fromDisk":300,"fromCache":0}
```

Birinchi o'qishda hamma 300 sahifa diskdan keladi (`fromDisk: 300`), `Cached` 300 ga ko'tariladi va `MemFree` shuncha kamayadi: xotira "yo'qolmaydi", keshga o'tadi. Ikkinchi o'qish to'liq keshdan. 100 sahifa yozilganda ular keshda qoladi (`Cached` o'zgarmadi, chunki sahifalar allaqachon bor edi), lekin `Dirty=100`. `sync` ularni yozadi va `Dirty` nolga tushadi. `dropCaches` hamma toza sahifalarni tashlaydi, shundan keyin keyingi o'qish yana diskdan: bu "sovuq" boshlanish. Modelda dirty throttling (`dirty_ratio`) va flusher thread yo'q: dirty sahifalar faqat `sync` yoki reclaim paytida yoziladi. Real kernel'da ular vaqt (30 soniya) yoki chegara bo'yicha o'zi yoziladi. Model faqat hisobni ko'rsatadi.

### Laboratoriya: kesh sig'imidan katta fayl

100 sahifalik RAM va 150 sahifalik fayl. Faylni ketma-ket 3 marta o'qiymiz. Taqqoslash uchun 80 sahifalik qismni o'qiymiz:

```os run
const sys = new os.mm.System({ ram: 100, swap: 0 });
sys.file("data.bin", 150);
const p = sys.spawn("scanner");
for (let pass = 1; pass <= 3; pass++) console.log(`${pass}-o'tish:`, JSON.stringify(sys.read(p, "data.bin")));
console.log("pgsteal_file:", sys.stats.pgsteal_file, "| cache:", sys.meminfo().Cached / 4, "sahifa");
const sys2 = new os.mm.System({ ram: 100, swap: 0 });
sys2.file("data.bin", 150);
const q = sys2.spawn("scanner");
for (let pass = 1; pass <= 3; pass++) console.log(`80 sahifa, ${pass}-o'tish:`, JSON.stringify(sys2.read(q, "data.bin", 0, 80)));
```

```text
1-o'tish: {"fromDisk":150,"fromCache":0}
2-o'tish: {"fromDisk":150,"fromCache":0}
3-o'tish: {"fromDisk":150,"fromCache":0}
pgsteal_file: 350 | cache: 100 sahifa
80 sahifa, 1-o'tish: {"fromDisk":80,"fromCache":0}
80 sahifa, 2-o'tish: {"fromDisk":0,"fromCache":80}
80 sahifa, 3-o'tish: {"fromDisk":0,"fromCache":80}
```

150 sahifali fayl 100 sahifalik keshga sig'maydi. Ketma-ket o'qishda har yangi sahifa eng eski sahifani siqib chiqaradi, va keyingi o'tishda aynan siqib chiqarilgan boshlanish kerak bo'ladi: har o'tishda 150 ta o'qish diskdan, keshdan 0, jami 350 ta sahifa chiqarildi (`pgsteal_file`). Ish to'plami 80 sahifa bo'lganda esa birinchi o'tishdan keyin hamma narsa keshda va diskka umuman murojaat yo'q. Bu real serverda katta zaxira nusxa yoki `cp` kesh foydali sahifalarini chiqarib yuborishini ko'rsatadi: ular bir marta o'qib tashlanadigan ma'lumot bilan keshni to'ldiradi.

### Real tizim: dd bilan 512 MB

Bu muhitda 512 MB yozamiz, `Dirty` va `Cached` ni kuzatamiz, `sync` qilamiz, keyin faylni keshdan chiqarib (`dd iflag=nocache count=0`) sovuq va issiq o'qishni solishtiramiz:

```bash
m() { awk '/^(Cached|Dirty|Writeback):/{printf "%s %d MB  ", $1, $2/1024}' /proc/meminfo; echo; }
mkdir -p /tmp/l45 && cd /tmp/l45
echo "yozishdan oldin";       m
dd if=/dev/zero of=big bs=1M count=512 2>&1 | tail -1
echo "yozishdan keyin";       m
sync
echo "sync dan keyin";        m
dd if=big iflag=nocache count=0 2>/dev/null
echo "keshdan chiqarilgach";  m
dd if=big of=/dev/null bs=1M 2>&1 | tail -1
echo "sovuq o'qishdan keyin"; m
dd if=big of=/dev/null bs=1M 2>&1 | tail -1
cd / && rm -f /tmp/l45/big && rmdir /tmp/l45
```

```text
yozishdan oldin
Cached: 958 MB  Dirty: 0 MB  Writeback: 0 MB  
536870912 bytes (537 MB, 512 MiB) copied, 0.128903 s, 4.2 GB/s
yozishdan keyin
Cached: 1470 MB  Dirty: 512 MB  Writeback: 0 MB  
sync dan keyin
Cached: 1470 MB  Dirty: 0 MB  Writeback: 0 MB  
keshdan chiqarilgach
Cached: 958 MB  Dirty: 0 MB  Writeback: 0 MB  
536870912 bytes (537 MB, 512 MiB) copied, 0.17102 s, 3.1 GB/s
sovuq o'qishdan keyin
Cached: 1470 MB  Dirty: 0 MB  Writeback: 0 MB  
536870912 bytes (537 MB, 512 MiB) copied, 0.0673229 s, 8.0 GB/s
```

Tartib bilan: `dd` 512 MB ni 0.13 soniyada yozdi (4.2 GB/s: bu diskka emas, keshga yozish), `Cached` 958 dan 1470 MB ga (+512), `Dirty` 0 dan 512 MB ga. `sync` dan keyin `Dirty` 0, lekin `Cached` o'zgarmadi: sahifalar toza bo'lib keshda qoldi. `dd iflag=nocache count=0` ni chaqirgach `Cached` 958 MB ga qaytdi: fayl keshdan chiqdi. Sovuq o'qish 3.1 GB/s (virtual diskdan; host tomonidagi keshni ajratmadik), shundan keyin kesh yana 1470 MB. Issiq o'qish 8.0 GB/s: RAM'dan. Bu virtual disk tez, shuning uchun farq bor-yo'g'i 2.6 baravar. Sekinroq diskda farq katta bo'ladi, lekin buni bu muhitda o'lchamadik.

### Real sozlamalar

```bash
for k in dirty_ratio dirty_background_ratio dirty_expire_centisecs dirty_writeback_centisecs vfs_cache_pressure; do printf "%s=" $k; cat /proc/sys/vm/$k; done
```

```text
dirty_ratio=20
dirty_background_ratio=10
dirty_expire_centisecs=3000
dirty_writeback_centisecs=500
vfs_cache_pressure=100
```

### Mashq: dirty chegaralari

Namunaviy `/proc/meminfo` (`os.proc.samples.meminfo`) bo'yicha `vm.dirty_background_ratio=10` va `vm.dirty_ratio=20` chegaralarini kB da hisoblang va hozirgi `Dirty + Writeback` qaysi holatda ekanini ayting.

```os run
const text = os.proc.samples.meminfo;

function dirtyState(text: string, bgRatio: number, ratio: number) {
  const m = os.proc.meminfo(text);
  // TODO: dirtyable = MemFree + Active(file) + Inactive(file)
  // TODO: backgroundKb, limitKb, dirtyKb va state ("idle" | "background" | "throttled")
  return { dirtyableKb: 0, backgroundKb: 0, limitKb: 0, dirtyKb: 0, state: "idle" };
}

console.log(dirtyState(text, 10, 20));
```

```os test
check("dirtyable 14824196 kB", () => dirtyState(text, 10, 20).dirtyableKb === 14824196);
check("background chegarasi 1482419 kB", () => dirtyState(text, 10, 20).backgroundKb === 1482419);
check("limit 2964839 kB", () => dirtyState(text, 10, 20).limitKb === 2964839);
check("namunada Dirty 444 kB: idle", () => dirtyState(text, 10, 20).dirtyKb === 444 && dirtyState(text, 10, 20).state === "idle");
const busy = `MemFree: 1000000 kB\nActive(file): 500000 kB\nInactive(file): 500000 kB\nDirty: 300000 kB\nWriteback: 20000 kB\n`;
check("boshqa kirish: 15% dirty background holati", () => {
  const r = dirtyState(busy, 10, 20);
  return r.dirtyableKb === 2000000 && r.dirtyKb === 320000 && r.state === "background";
});
check("limitdan oshsa throttled", () => dirtyState(busy.replace("300000", "450000"), 10, 20).state === "throttled");
```

## Qachon qo'llamaslik kerak

**`drop_caches` ni "tozalash" uchun ishlatmang.** Hujjatning o'zi ishlab chiqarishda tavsiya qilmaydi: u keshni tashlaydi va keyin hamma narsa diskdan qayta o'qiladi, bu tashlangan keshni yig'ish xarajati bilan CPU va I/O yuklaydi. Test va benchmark'da sovuq holatni olish uchun foydali, ishlayotgan serverda esa kesh o'zi boshqariladi.

**`write()` ni saqlash kafolati deb hisoblamang.** Xabarlar navbati, ma'lumotlar bazasi yoki to'lov yozuvlarini saqlashda `fsync` (yoki `fdatasync`) kerak va u qimmat: har chaqiruv diskni kutadi. Yangi fayl yaratilganda esa katalog yozuvi uchun katalogning o'zini ham `fsync` qilish kerak (man sahifa buni alohida aytadi). Ommaviy yozishda `fsync` ni har yozuvga emas, guruhga chaqirish ("group commit") odatiy yechim.

**Dirty chegaralarini bir marta o'zgartirib qo'yib ketmang.** Katta RAMli mashinada `dirty_ratio=20` bir necha GB ni bildiradi: disk sekin bo'lsa to'satdan uzoq blokirovka bo'lishi mumkin. Pastroq `dirty_background_ratio` (yoki `dirty_background_bytes`) yozuvni erta va tekis qiladi. Ammo bu yozuv tezligini oshirmaydi, faqat uni tekislaydi, va juda past qiymat ko'p mayda yozuvlarga va diskka ortiqcha yukka olib keladi.

**Keshga ishonib o'lchamang.** Ikkinchi marta ishga tushirilgan benchmark keshdan o'qiydi va dastur "tez" ko'rinadi. Ishlab chiqarishda sovuq kesh holati (yangi restart, yangi pod, katta xotira bosimi) ham bo'ladi va sizning p99 ko'rsatkichingiz shu holat bilan belgilanadi. O'lchovda sovuq va issiq natijani alohida oling.

**Keshni ilova ichida takrorlamang.** Agar siz xotirada katta fayl ma'lumotini ushlasangiz (masalan, Node.js jarayonida butun faylni `Buffer` ga o'qib), ikkita nusxa bo'ladi: bittasi page cache'da, bittasi jarayon heap'ida. Oqim (stream) bilan o'qish yoki `mmap` bitta nusxa bilan ishlaydi (41-dars).

## Production'da

- **Hozirgi holat:** `grep -E '^(Cached|Buffers|Dirty|Writeback|Mapped|Shmem|MemAvailable)' /proc/meminfo`. Ogohlantirishni `free` ga emas, `MemAvailable` ga qo'ying. `Dirty` va `Writeback` ning doimiy yuqori qiymati disk yozishga yetmayotganini bildiradi.
- **Disk yozish va o'qish:** `vmstat 1` ustunlari `bi` (blok qurilmadan o'qish, KiB/s) va `bo` (yozish). Kesh bo'lsa `bi` past bo'ladi: ilova o'qiydi, disk emas. `iostat -x 1` bilan `await` va `%util`.
- **Throttling belgisi:** `write()` yoki `fsync` kechikishi (strace `-T` yoki `perf trace`), `Dirty` esa `dirty_ratio` chegarasiga yaqin. Chegarani shunday baholash mumkin: `(MemFree + Active(file) + Inactive(file)) * dirty_ratio / 100` (mashqdagi soddalashtirilgan model, kernel hisobi bundan biroz farq qiladi).
- **Kesh va konteyner:** cgroup `memory.max` page cache'ni ham hisoblaydi. Pod'ning RSS'i kichik bo'lsa ham, katta fayl yozish `memory.current` ni oshiradi, kernel esa shu cgroup ichidagi keshni qaytarib hal qiladi (48 va 50-darslar).
- **Kerak bo'lganda keshni boshqarish:** zaxira nusxa jarayonlarini `dd iflag=nocache`/`posix_fadvise(DONTNEED)` bilan yoki `O_DIRECT` bilan ishlating, shunda ular ishchi to'plamni siqib chiqarmaydi.

## Xulosa

- Fayl `read`, `write` va `mmap` page cache orqali o'tadi. `free` dagi katta `buff/cache` normal holat: toza sahifalar kerak bo'lsa qaytariladi, haqiqiy zaxira `MemAvailable`.
- `write()` ma'lumotni keshga qo'yib qaytadi, sahifa dirty bo'ladi. Diskka yozish writeback: flusher thread'lar `dirty_background_ratio`, `dirty_expire_centisecs` va `dirty_writeback_centisecs` bo'yicha yozadi. Kafolat faqat `fsync` bilan.
- `dirty_ratio` ga yetilsa yozuvchi jarayonning o'zi sekinlashtiriladi: `write()` kutilmaganda uzoq bloklanadi.
- Kesh sig'imidan katta faylni ketma-ket o'qish LRU uchun eng yomon holat: hit rate nolga tushadi va foydali keshni siqib chiqaradi.
- `drop_caches` faqat toza sahifalarni tashlaydi va ishlab chiqarishda tavsiya qilinmaydi. Keshni nuqtali boshqarish uchun `fadvise`, `O_DIRECT`, `iflag=nocache` bor.
- `free` dagi `cache` ustuni `Cached` + `SReclaimable`, meminfo maydonlaridan farq qiladi. Hisoblashda qaysi birini o'qiyotganingizni bilib oling.
