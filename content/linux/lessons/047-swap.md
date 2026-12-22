---
n: 47
slug: swap
title: "Swap, zram va swappiness"
summary: "Swap nima uchun bor va qachon zarar qiladi: anonim sahifalar uchun zaxira saqlash joyi, swap-out va swap-in (major fault), swap cache, page-cluster va swap prioriteti. vm.swappiness nimani anglatadi (0 swap'ni o'chirmaydi), zram (RAM'dagi siqilgan blok qurilma) va zswap (swap oldidagi siqilgan kesh) farqi. Real mashinada 128 MB swap fayl yoqilib, 48 MB cgroup ichidagi 96 MB'lik jarayon swap'ga chiqarilib, VmSwap, major fault va sekinlashish o'lchanadi. Laboratoriyada swap-out, qayta kirish (thrashing) va swappiness bilan anon yoki file sahifalarni tanlash modellanadi."
duration: 55
sources:
  - id: k-sysctl-vm
    note: "swappiness (0 dan 200 gacha, default 60, nisbiy I/O narxi, 0 ning aniq ma'nosi), page-cluster (swap readahead, logarifmik)"
  - id: k-zram
    note: "zram: RAM'dagi siqilgan blok qurilma, /sys/block/zram<id>/ sozlamalari, swap sifatida ishlatilishi"
  - id: k-zswap
    note: "zswap: swap sahifalari uchun siqilgan RAM keshi, backing swap qurilmasi talab qilinishi, LRU bo'yicha eviction, enabled parametri"
  - id: man-swapon
    note: "swapon(2): swap maydoni prioriteti (default past, yangi maydon yana past, teng prioritetda round-robin), CAP_SYS_ADMIN talabi; mkswap(8) swap fayl cheklovlari"
quiz:
  - q: "Serverda 8 GB swap bor. `vmstat 1` da `si` va `so` ustunlari uzoq vaqt minglab, CPU asosan `id` (bo'sh) va `wa`, load average yuqori, API javoblari soniyalar oladi. Nima bo'layotgan bo'lishi mumkin?"
    options:
      - "Swap yetarli emas: uni 16 GB ga oshirsangiz sahifalar almashinuvi to'xtab, kechikish yo'qoladi"
      - "`si`/`so` katta bo'lsa swap foydali ishlayapti, sekinlik esa disk emas, dastur kodidan"
      - "`vm.swappiness` ni 200 ga ko'tarish kerak: swap faolroq ishlasa RAM tezroq bo'shaydi"
      - "Thrashing: ishchi to'plam RAM'ga sig'mayapti; xotira talabini kamaytirish yoki RAM qo'shish"
    answer: 3
    explain: "Doimiy yuqori `si` va `so` swap-in va swap-out bir vaqtda ketayotganini bildiradi: jarayonlar kerakli sahifalarni disk'dan kutib turibdi (load yuqori, CPU esa bo'sh). Ko'proq swap muammoni cho'zadi, swappiness'ni oshirish esa ko'proq anonim sahifani chiqaradi. Swap bu yerda foydali ish qilmayapti, u shunchaki disk tezligida ishlayapti."
  - q: "Muhandis `vm.swappiness=0` qo'ydi va 'swap endi ishlamaydi' deb hisobladi. Hujjatga ko'ra to'g'rimi?"
    options:
      - "Yo'q: 0 da ham fayl va bo'sh sahifalar juda kamayib ketsa, kernel baribir swap qilaveradi"
      - "Ha: 0 qiymati swap'ni butunlay o'chiradi, natijasi `swapoff` bilan bir xil bo'ladi"
      - "Yo'q: 0 aksincha kernel'ni anonim sahifalarni imkon qadar ko'p swap'ga yozishga undaydi"
      - "Ha: lekin 0 qiymati cgroup ichidagi jarayonlarga ta'sir qiladi, host'ga ta'sir qilmaydi"
    answer: 0
    explain: "Hujjat: 0 da kernel bo'sh va file sahifalari soni zone'ning high watermark'idan kam bo'lmaguncha swap'ni boshlamaydi. Bu qattiq taqiq emas. Swap'ni haqiqatan o'chirish uchun `swapoff` (yoki cgroup'da `memory.swap.max=0`). Qiymat 0 dan 200 gacha nisbiy I/O narxi (swap va fayl tizimi), 60 default."
  - q: "Mashinada zram yoki zswap'dan birini tanlash kerak. Qaysi ta'rif to'g'ri?"
    options:
      - "Ikkalasi aslida bitta mexanizm: zswap bu zram'ning yangi kernel'lardagi nomi, sozlamasi ham bir xil"
      - "zswap RAM'dagi alohida blok qurilma, zram esa haqiqiy swap qurilma oldida turadigan siqilgan kesh"
      - "zram RAM'dagi siqilgan blok qurilma; zswap esa haqiqiy swap qurilma oldida turadigan siqilgan kesh"
      - "zram siqilgan sahifalarni diskka yozadi, zswap esa ularni RAM'da saqlaydi va diskka mutlaqo chiqarmaydi"
    answer: 2
    explain: "zram `/dev/zram<id>` degan blok qurilma: unga yozilgan sahifalar siqilib xotiraning o'zida saqlanadi, uni swap sifatida `swapon` qilish mumkin. zswap esa swap-out jarayoniga ulanadi: sahifani siqib RAM pool'ga qo'yadi, pool to'lsa LRU bo'yicha eskilarini backing swap qurilmaga yozadi, shuning uchun uning uchun swap qurilmasi kerak."
  - q: "`/proc/<pid>/status` da `VmRSS: 56336 kB`, `RssAnon: 48076 kB`, `VmSwap: 53368 kB`. Jarayonning haqiqiy anonim xotira hajmi qancha?"
    options:
      - "48 MB atrofida: `RssAnon` jarayonning barcha anonim sahifalarini o'z ichiga oladi"
      - "99 MiB atrofida: `RssAnon` + `VmSwap`, chunki swap'dagi sahifalar ham jarayonniki"
      - "53 MB atrofida: anonim xotira swap'ga chiqqach, faqat `VmSwap` da hisoblanadi"
      - "56 MB atrofida: `VmRSS` swap'dagi sahifalarni ham qo'shgan jami xotiradir"
    answer: 1
    explain: "`VmRSS` faqat RAM'dagi sahifalarni sanaydi. Swap'ga chiqarilgan anonim sahifalar RSS'dan tushadi, lekin jarayon hali ularga egalik qiladi: ularning hajmi `VmSwap` da. Jami anon = 48076 + 53368 = 101444 kB, ya'ni 99 MiB atrofida (bu mashinadagi tajriba: 96 MiB massiv va interpreter xotirasi). Faqat RSS'ga qarasangiz jarayon haqiqatdan kichik ko'rinadi."
  - q: "Swap'ga chiqarilgan sahifaga jarayon murojaat qildi. Kernel'da nima bo'ladi?"
    options:
      - "SIGSEGV yuboriladi, chunki swap'ga chiqqan sahifa jarayon manzil maydonidan o'chirilgan"
      - "Major page fault: kernel sahifani swap'dan o'qib, jarayonni davom ettiradi"
      - "Fault bo'lmaydi: MMU sahifani swap qurilmadan to'g'ridan-to'g'ri, kernel'siz o'qiydi"
      - "Jarayon bloklanadi va swap'dan o'qish o'rniga OOM killer uni o'ldiradi"
    answer: 1
    explain: "Swap-out paytida sahifa jadvali yozuvi 'present emas' qilinadi va unda sahifa swap'dagi qayerda ekani saqlanadi. Murojaat page fault beradi (40-dars), kernel sahifani o'qib qaytaradi. Bu disk I/O talab qilgani uchun major fault. Shu sabab `majflt` swap-in sonini ham ko'rsatadi. SIGSEGV va OOM bu holatda sodir bo'lmaydi."
  - q: "Swap hech qachon to'lmaydigan serverda ham u foydali bo'lishi mumkin. Qaysi sabab to'g'ri?"
    options:
      - "Swap yoqilsa kernel disk navbatini qayta tashkil qilib, fayl o'qishlarini tezlashtiradi"
      - "Swap dasturlarga RAM'dan katta xotira beradi, page cache'ga esa ta'siri bo'lmaydi"
      - "Swap'siz kernel OOM killer'ni ishlata olmaydi va tizim shunchaki qotib qoladi"
      - "Sovuq anonim sahifalar swap'ga chiqib, RAM'ni page cache uchun bo'shatadi"
    answer: 3
    explain: "Anonim sahifaning fayldagi nusxasi yo'q, shuning uchun swap'siz uni RAM'dan chiqarib bo'lmaydi va u reclaim'ga yaramaydi. Swap bo'lsa kernel sovuq anon sahifalarni chiqarib, ularning joyini foydali page cache'ga beradi. Swap OOM'ni yo'qotmaydi, faqat kechiktiradi, diskni tezlashtirmaydi."
task:
  title: "Swap iste'molchilarini topish"
  prompt: |
    `topSwap(statuses)` funksiyasini yozing. `statuses` - bir nechta `/proc/<pid>/status` matni (massiv, har element bitta jarayon). Funksiya swap'da joyi bor jarayonlarni `VmSwap` kamayish tartibida qaytaradi: `[{ pid, name, swapKb }]`.

    - `os.proc.status(matn)` maydonlarni ajratib beradi: `Name`, `Pid`, `VmSwap` (kB, son).
    - `VmSwap` 0 bo'lgan yoki yo'q (masalan, yadro thread'i) jarayonlar natijaga kirmaydi.
    - Tenglik bo'lsa `pid` kichigi oldin turadi.
    - `limit` berilsa faqat birinchi `limit` ta natija qaytadi (default hammasi).
  lang: ts
  starter: |
    const mk = (name: string, pid: number, swap?: number) =>
      `Name:\t${name}\nPid:\t${pid}\n` + (swap === undefined ? "" : `VmSwap:\t${String(swap).padStart(8)} kB\n`);

    function topSwap(statuses: string[], limit = Infinity) {
      // TODO: har matnni os.proc.status bilan o'qing, VmSwap > 0 bo'lganlarini tartiblang
      return [] as { pid: number; name: string; swapKb: number }[];
    }

    const sample = [mk("node", 101, 53368), mk("postgres", 202, 0), mk("redis", 303, 800), mk("kworker", 4)];
    console.log(topSwap(sample));
  solution: |
    const mk = (name: string, pid: number, swap?: number) =>
      `Name:\t${name}\nPid:\t${pid}\n` + (swap === undefined ? "" : `VmSwap:\t${String(swap).padStart(8)} kB\n`);

    function topSwap(statuses: string[], limit = Infinity) {
      const rows: { pid: number; name: string; swapKb: number }[] = [];
      for (const text of statuses) {
        const s = os.proc.status(text);
        const swapKb = Number(s.VmSwap ?? 0);
        if (swapKb > 0) rows.push({ pid: Number(s.Pid), name: String(s.Name), swapKb });
      }
      rows.sort((a, b) => b.swapKb - a.swapKb || a.pid - b.pid);
      return rows.slice(0, limit);
    }

    const sample = [mk("node", 101, 53368), mk("postgres", 202, 0), mk("redis", 303, 800), mk("kworker", 4)];
    console.log(topSwap(sample));
  solutionNotes: |
    - Yadro thread'larida `VmSwap` maydoni umuman yo'q (ular user xotirasiga ega emas), shuning uchun `?? 0` bilan 0 deb olamiz va natijaga kiritmaymiz.
    - Tartiblash ikki kalit bilan: avval `swapKb` kamayish bo'yicha, tenglikda `pid` o'sish bo'yicha. Aks holda tartib kirish ro'yxatiga bog'liq bo'lib qoladi.
    - Bu `for f in /proc/*/status; do grep VmSwap $f; done | sort` ning ixchamlashtirilgan varianti. `VmSwap` jarayonning swap'dagi sahifalari yig'indisi, `VmRSS` esa faqat RAM'dagilar.
    - `limit` oxirida `slice` bilan qo'llanadi: avval tartiblash, keyin kesish.
  checklist:
    - "`os.proc.status` bilan `Name`, `Pid`, `VmSwap` o'qiladi"
    - "VmSwap yo'q yoki 0 bo'lgan jarayonlar tashlanadi"
    - "Kamayish tartibi, tenglikda kichik pid oldin"
    - "`limit` natijani kesadi"
---

## Muammo

Server swap'siz ishlayotgan edi: bir kuni Node.js servisining xotirasi spike berdi va OOM killer ikkita jarayonni o'ldirdi. Jamoa swap qo'shdi. Endi boshqa muammo: kechalari ko'rinmas sekinlashishlar, `vmstat` da `si` va `so` ustunlari son-sanoqsiz, load average 20, CPU esa deyarli bo'sh. Uchinchi savol: Kubernetes node'ida swap o'chiq (kubelet tarixan swap yoqilgan node'da ishga tushmaydi, `failSwapOn` sozlamasi), nega, va u bilan nima yo'qotiladi?

Swap ikki yuzli. U OOM'dan himoya qilishi va foydali page cache uchun joy ochishi mumkin, lekin disk tezligida ishlaydi va noto'g'ri sharoitda tizimni "qotirib" qo'yadi. Bu dars swap qanday ishlashini, `vm.swappiness` nimani boshqarishini, zram va zswap nimani almashtirishini ko'rsatadi va real mashinada swap'ning narxini o'lchaydi.

## Asosiy g'oya

### Anonim sahifa uchun joy

Fayl sahifasi (page cache, kod) RAM'dan chiqarilganda yo'qolmaydi: uning nusxasi diskdagi faylda bor. **Anonim** sahifa (heap, stack, `malloc` natijasi) esa faqat RAM'da: uni chiqarish uchun yozib qo'yadigan joy kerak. Shu joy **swap**: maxsus diskdagi bo'lim yoki fayl. Swap bo'lmasa anonim sahifalar reclaim'ga yaramaydi: xotira bosimida kernel faqat fayl keshini chiqara oladi, u tugagach OOM (48-dars).

**Swap-out** (reclaim): kernel sovuq anonim sahifani (inactive anon ro'yxatdan, 46-dars) tanlaydi, swap'dagi bo'sh joyga yozadi, sahifa jadvali yozuvini "present emas" qilib o'zgartiradi (unda endi sahifa swap'ning qayerida ekani yozilgan) va ramkani bo'shatadi. **Swap-in:** jarayon sahifaga murojaat qiladi, protsessor page fault beradi (40-dars), kernel yozuvdan swap manzilini o'qiydi, sahifani diskdan o'qib RAM'ga qaytaradi va yozuvni tiklaydi. Disk'dan o'qigani uchun bu **major fault**.

```mermaid
sequenceDiagram
    participant P as "jarayon"
    participant K as "kernel (reclaim)"
    participant S as "swap (disk)"
    K->>S: "sovuq anon sahifani yozadi"
    K->>K: "PTE: present=0, swap yozuvi, ramka bo'shaydi"
    P->>K: "sahifaga murojaat: page fault"
    K->>S: "sahifani o'qiydi (major fault)"
    S-->>K: "ma'lumot"
    K-->>P: "PTE tiklandi, davom etadi"
```

### Swap maydonlari

Swap bo'lim yoki oddiy fayl bo'lishi mumkin: `mkswap` uni formatlaydi, `swapon` yoqadi (`swapon(2)` uchun `CAP_SYS_ADMIN` kerak), `swapoff` o'chiradi. `/proc/swaps` va `swapon --show` ro'yxatni beradi. Bir nechta maydon bo'lsa, **prioritet** tartibni belgilaydi: man sahifaga ko'ra default prioritet past, yangi qo'shilgan maydon eskisidan ham pastroq, qo'lda belgilangan prioritet esa har doim yuqori (nomanfiy son), katta raqam avval ishlatiladi, teng prioritetli maydonlar navbat bilan (round-robin). Quyidagi tajribada fayl avtomatik `-2` oldi. Swap fayl uchun cheklovlar bor: teshiklarsiz va oldindan ajratilgan bo'lishi kerak (`mkswap` va `swapon` man sahifalari buni alohida eslatadi), shuning uchun `dd` bilan yaratiladi, `truncate` (seyrak fayl) bilan emas.

### swappiness

`vm.swappiness` reclaim paytida anonim va fayl sahifalari orasidagi muvozanatni boshqaradi. Hujjatga ko'ra bu "swap I/O va fayl tizimi I/O'sining nisbiy narxi": qiymat 0 dan 200 gacha, default 60. 100 da kernel narxlarni teng deb hisoblaydi va ikkala turga bir xil bosim beradi, pastroq qiymat swap qimmatroq deb hisoblaydi (kamroq swap), yuqoriroq qiymat arzonroq. Zram yoki zswap kabi tez swap bo'lsa 100 dan katta qiymatlar mantiqiy, hujjatda swap 2 baravar tezroq bo'lsa 133 misol keltirilgan. **0 swap'ni o'chirmaydi:** hujjatga ko'ra 0 da kernel bo'sh va fayl sahifalari zone'ning high watermark'idan kam bo'lmaguncha swap'ni boshlamaydi, ya'ni qattiq xotira bosimida u baribir ishlaydi. Swap'ni to'liq o'chirish uchun `swapoff` kerak. Har cgroup uchun alohida `memory.swappiness` ham bor (cgroup v1 da shunday fayl bor).

## Chuqurroq: zram, zswap, swap cache va cgroup

### zram va zswap

Ikkalasi swap I/O'ni qimmat diskdan arzon CPU siqishga almashtiradi, lekin turlicha qurilgan:

| | zram | zswap |
| --- | --- | --- |
| Nima | RAM'dagi siqilgan blok qurilma `/dev/zram<id>` | swap sahifalari uchun siqilgan RAM keshi |
| Ishlatilishi | `swapon /dev/zram0` bilan swap sifatida | mavjud swap qurilma oldiga qo'yiladi |
| Backing qurilma | kerak emas (sahifalar RAM'da siqilib turadi) | kerak: pool to'lsa sahifalar swap qurilmaga yoziladi |
| Yoqish | modul va `/sys/block/zram<id>/` sozlamalari | `/sys/module/zswap/parameters/enabled` |

zram hujjatiga ko'ra unga yozilgan sahifalar siqilib xotiraning o'zida saqlanadi, bu `/tmp`, kesh va swap sifatida ishlatiladi. zswap hujjatiga ko'ra u swap-out qilinayotgan sahifalarni siqib dinamik RAM pool'ga qo'yadi va pool chegarasiga yetganda eng eski sahifalarni backing swap'ga LRU bo'yicha yozadi: "CPU sikllarini swap I/O'ga almashtiradi". Siqish koeffitsienti ma'lumotga bog'liq: matn va nollar yaxshi siqiladi, allaqachon siqilgan ma'lumot yomon. Ikkalasi ham xotira kamligida kichik serverlar va noutbuklarda foydali, lekin siqilgan sahifa ham RAM'da joy oladi.

Bu mashinada zswap moduli bor, lekin o'chiq (`/sys/module/zswap/parameters/enabled` = `N`, `/proc/meminfo` da `Zswap` va `Zswapped` 0), zram esa yo'q (`/sys/block` da `zram` qurilma ko'rinmaydi, modul yuklanmaydi), shuning uchun bu ikkisini real o'lchamadik. Ular haqida yuqoridagilar kernel hujjatlaridan.

### Swap cache va readahead

Swap'dan o'qilgan sahifa darhol swap'dan o'chirilmaydi: u **swap cache**'da turadi (`SwapCached` meminfo'da). Shu sabab bir sahifani ikki jarayon bir vaqtda swap'dan so'rasa disk bir marta o'qiladi va sahifa umumiy bo'lib qoladi. `vm.page-cluster` (default 3) swap readahead hajmini belgilaydi: hujjatga ko'ra u logarifmik, 3 degani bir urinishda 8 sahifagacha, 0 esa readahead'ni o'chiradi. Ketma-ketlik virtual manzilda emas, swap'dagi joyda: birga chiqarilgan sahifalar birga o'qiladi. Pastroq qiymat birinchi fault latency'sini kamaytiradi, lekin keyingi fault'larni ko'paytirishi mumkin.

### cgroup va swap

cgroup v2 da swap alohida boshqariladi: `memory.swap.current` (hozirgi swap), `memory.swap.max` (qattiq chegara: yetganda anonim xotira endi swap'ga chiqarilmaydi), `memory.swap.high` (yumshoq: oshgach ajratishlar sekinlashtiriladi) va `memory.zswap.max`. `memory.swap.max=0` konteyner uchun swap'ni to'liq o'chiradi. cgroup v1 da shunga mos `memory.memsw.limit_in_bytes` (RAM + swap yig'indisi) va `memory.swappiness`. Kubernetes limit va `memory.max` haqida 50-darsda.

## Misol: swap'ni o'lchaymiz

### Laboratoriya: swap-out va qayta kirish

100 sahifalik RAM va 200 sahifalik swap. `api` 60 sahifa yozadi. `worker` ham 60 sahifa yozganda RAM to'ladi va `api`ning eng eski sahifalari swap'ga chiqadi. Keyin `api` hammasiga qayta murojaat qiladi:

```os run
const sys = new os.mm.System({ ram: 100, swap: 200 });
const api = sys.spawn("api");
const worker = sys.spawn("worker");
const a = api.mmap(60, { name: "api-heap" });
const w = worker.mmap(60, { name: "worker-heap" });
api.touch(a!, 0, 60, { write: true });
console.log("api yozdi    :", JSON.stringify(api.status()));
worker.touch(w!, 0, 60, { write: true });
const show = (t: string) => { const m = sys.meminfo(); console.log(t.padEnd(16), `MemFree=${m.MemFree / 4} sahifa, SwapFree=${m.SwapFree / 4}`, JSON.stringify(sys.stats)); };
show("worker yozgach");
sys.ps();
const r = api.touch(a!, 0, 60);
console.log("api qaytdi   :", JSON.stringify(r));
show("api qaytgach");
sys.ps();
```

```text
api yozdi    : {"pid":100,"name":"api","alive":true,"VmSize":240,"VmRSS":240,"RssAnon":240,"RssFile":0,"VmSwap":0,"Pss":240,"minflt":60,"majflt":0,"rssPages":60,"swapPages":0}
worker yozgach   MemFree=0 sahifa, SwapFree=180 {"pgfault":120,"pgmajfault":0,"pswpin":0,"pswpout":20,"pgsteal_file":0,"pgsteal_anon":20,"writeback":0,"oom_kill":0}
 PID | NAME   | VSZ(kB) | RSS(kB) | PSS(kB) | SWAP(kB) | MINFLT | MAJFLT
-----+--------+---------+---------+---------+----------+--------+--------
 100 | api    | 240     | 160     | 160     | 80       | 60     | 0
 101 | worker | 240     | 240     | 240     | 0        | 60     | 0
api qaytdi   : {"minor":0,"major":60}
api qaytgach     MemFree=0 sahifa, SwapFree=180 {"pgfault":180,"pgmajfault":60,"pswpin":60,"pswpout":80,"pgsteal_file":0,"pgsteal_anon":80,"writeback":0,"oom_kill":0}
 PID | NAME   | VSZ(kB) | RSS(kB) | PSS(kB) | SWAP(kB) | MINFLT | MAJFLT
-----+--------+---------+---------+---------+----------+--------+--------
 100 | api    | 240     | 240     | 240     | 0        | 60     | 60
 101 | worker | 240     | 160     | 160     | 80       | 60     | 0
```

`worker` 60 sahifa yozganda RAM'da joy yetmadi va 20 ta `api` sahifasi swap'ga chiqdi (`pswpout: 20`): `ps` da `api` ning RSS 160 kB (40 sahifa), `SWAP` 80 kB (20 sahifa), `SwapFree` 180. `api` qaytib kelib hamma sahifasiga murojaat qilganda 60 ta **major fault** bo'ldi (`major: 60`, `pswpin: 60`). Lekin RAM hali to'la, shuning uchun har swap-in uchun yana bir sahifa chiqarilishi kerak: bu safar `worker` sahifalari swap'ga ketdi (`pswpout` 20 dan 80 gacha, `worker` SWAP 80 kB). Ikkala jarayon ham ishchi to'plamini doimiy ravishda ushlab tura olmaydi: bu thrashing'ning kichik shakli (46-dars): sahifalar bir jarayondan ikkinchisiga swap orqali "aylanib" yuradi. Modelda sahifalar LRU (oxirgi murojaat) bo'yicha tanlanadi va swap I/O vaqti yo'q, faqat hisoblar bor.

### Laboratoriya: swappiness va tanlov

Bitta jarayon: avval 60 sahifalik anon heap yozadi, keyin 80 sahifalik faylni o'qiydi (RAM 100). Anon sahifalar fayl sahifalaridan eskiroq. Model uchun `swappiness > 0` anon sahifalar ham reclaim nomzodi degani, 0 esa faqat fayl sahifalari:

```os run
function run(swappiness: number) {
  const sys = new os.mm.System({ ram: 100, swap: 100, swappiness });
  sys.file("db.dat", 80);
  const db = sys.spawn("db");
  const heap = db.mmap(60, { name: "heap" });
  db.touch(heap!, 0, 60, { write: true });
  sys.read(db, "db.dat");
  return { swappiness, pswpout: sys.stats.pswpout, pgsteal_file: sys.stats.pgsteal_file, cache: sys.meminfo().Cached / 4, VmSwap: db.status().VmSwap / 4 };
}
os.table([run(60), run(0)]);
```

```text
 swappiness | pswpout | pgsteal_file | cache | VmSwap
------------+---------+--------------+-------+--------
 60         | 40      | 0            | 80    | 40
 0          | 0       | 40           | 40    | 0
```

`swappiness 60`: eng eski sahifalar anon heap'niki edi, shuning uchun 40 ta heap sahifasi swap'ga ketdi (`pswpout 40`), kesh esa to'liq 80 sahifa. `swappiness 0`: anon sahifalarga tegilmadi, 40 ta fayl sahifasi chiqarildi (`pgsteal_file 40`), kesh 40 sahifaga qisqardi. Model faqat ikki holatni bilan ishlaydi, real kernel'da swappiness nisbat (0 dan 200 gacha) va u bo'sh joy va watermark'lar bilan birga ishlaydi. Model asosiy g'oyani ko'rsatadi: past qiymat keshni, yuqori qiymat anon sahifalarni qurbon qiladi.

### Real tizim: swap fayl va cgroup ichida jarayon

Bu mashinada swap yo'q, shuning uchun 128 MB swap fayl yaratib vaqtincha yoqdik, `l47` cgroup'iga 48 MB `memory.limit_in_bytes` qo'ydik va 96 MB anonim xotira yozadigan Python skriptini shu cgroup ichida ishga tushirdik. Skript (`l47.py`) o'zining `/proc/self/status` va fault hisoblarini yozadi:

```python
import os, time
def vm(keys=("VmRSS","RssAnon","VmSwap")):
    d = dict(l.split(":",1) for l in open("/proc/self/status") if ":" in l)
    return " ".join(f"{k}={d[k].strip()}" for k in keys)
def flt():
    f = open("/proc/self/stat").read().rsplit(")",1)[1].split()
    return f"minflt={f[7]} majflt={f[9]}"
n = 96 * 1024 * 1024
buf = bytearray(n)
for i in range(0, n, 4096): buf[i] = 1
print("96 MiB yozilgach :", vm(), flt())
t = time.time(); s = 0
for i in range(0, n, 4096): s += buf[i]
print("qayta o'qishdan keyin:", vm(), flt(), f"{time.time()-t:.2f} s")
```

```bash
mkdir -p /tmp/l47 && cd /tmp/l47
dd if=/dev/zero of=swapfile bs=1M count=128 2>/dev/null && chmod 600 swapfile
mkswap -q swapfile && swapon swapfile
swapon --show
CG=/sys/fs/cgroup/memory/l47
mkdir -p $CG && echo 48M > $CG/memory.limit_in_bytes
v() { grep -E "^(pswpin|pswpout) " /proc/vmstat | tr '\n' ' '; echo; }
echo "# vmstat oldin:"; v
( echo $BASHPID > $CG/cgroup.procs; python3 l47.py )
echo "# vmstat keyin:"; v
swapoff swapfile
```

```text
NAME              TYPE SIZE USED PRIO
/tmp/l47/swapfile file 128M   0B   -2
# vmstat oldin:
pswpin 25654 pswpout 35983 
96 MiB yozilgach : VmRSS=56336 kB RssAnon=48076 kB VmSwap=53368 kB minflt=47111 majflt=3319
qayta o'qishdan keyin: VmRSS=53308 kB RssAnon=44920 kB VmSwap=56532 kB minflt=68601 majflt=6618 0.29 s
# vmstat keyin:
pswpin 51319 pswpout 72310
```

(Tajriba oxirida `swapoff` qilindi, cgroup va fayl o'chirildi.) Birinchi qatorlardan: swap fayl 128 MB, prioritet `-2`. 96 MB yozilganda cgroup 48 MB'ga sig'maydi: jarayonning RAM'dagi anonim qismi (`RssAnon`) 48076 kB, qolgani swap'da (`VmSwap` 53368 kB), ular yig'indisi 101444 kB (96 MiB va interpreter). `bytearray(n)` xotirani nollar bilan to'ldiradi (birinchi tegish), shundan keyingi yozish sikli allaqachon swap'ga chiqqan sahifalarga qayta tegadi va 3319 major fault beradi. Ikkinchi sikl faqat o'qiydi, lekin har sahifa swap'da bo'lishi mumkin: `majflt` 6618 ga, `minflt` 68601 ga o'sdi va 96 MB'ni bir marta aylanib chiqish 0.29 soniya oldi. `/proc/vmstat` da bu jarayon davomida 25665 sahifa swap-in va 36327 sahifa swap-out bo'ldi: o'qish ham yozishga olib keladi (har swap-in uchun joy ochish kerak). `pswpin` major faultlardan ko'p, chunki swap readahead (`page-cluster`) bir faultda bir necha sahifa o'qiydi.

Taqqoslash uchun xuddi shu skript cgroup'siz, RAM yetarli bo'lganda: `VmSwap=0 kB`, `majflt=0`, o'qish tsikli 0.00 soniya (millisekundlar). 0.00 soniya o'lchov aniqligida 5 millisekunddan kam degani: swap'ga tushgan ish kamida o'nlab marta sekinroq. Aniq koeffitsient virtual diskka bog'liq, lekin yo'nalish aniq.

### Mashq: swap iste'molchilarini topish

`for f in /proc/*/status` ning ixcham varianti: massivdagi `status` matnlaridan swap'da joy egallagan jarayonlarni tartiblab bering.

```os run
const mk = (name: string, pid: number, swap?: number) =>
  `Name:\t${name}\nPid:\t${pid}\n` + (swap === undefined ? "" : `VmSwap:\t${String(swap).padStart(8)} kB\n`);

function topSwap(statuses: string[], limit = Infinity) {
  // TODO: har matnni os.proc.status bilan o'qing, VmSwap > 0 bo'lganlarini tartiblang
  return [] as { pid: number; name: string; swapKb: number }[];
}

const sample = [mk("node", 101, 53368), mk("postgres", 202, 0), mk("redis", 303, 800), mk("kworker", 4)];
console.log(topSwap(sample));
```

```os test
check("faqat swap'dagilar: node va redis", () => topSwap(sample).map((r) => r.name).join() === "node,redis");
check("kamayish tartibi va qiymatlar", () => { const r = topSwap(sample); return r[0].swapKb === 53368 && r[1].swapKb === 800 && r[0].pid === 101; });
check("VmSwap yo'q (yadro thread'i) tashlanadi", () => !topSwap(sample).some((r) => r.name === "kworker"));
const more = [mk("a", 9, 100), mk("b", 3, 100), mk("c", 7, 500), mk("d", 1, 5)];
check("boshqa kirish: tenglikda kichik pid oldin", () => topSwap(more).map((r) => r.pid).join() === "7,3,9,1");
check("limit natijani kesadi", () => topSwap(more, 2).map((r) => r.name).join() === "c,b");
check("hamma 0 bo'lsa bo'sh ro'yxat", () => topSwap([mk("x", 1, 0), mk("y", 2)]).length === 0);
```

## Qachon qo'llamaslik kerak

**Swap'ni OOM'dan "qutqaruvchi" deb hisoblamang.** Swap kechiktiradi: xotira talabi doimiy RAM'dan katta bo'lsa, tizim OOM o'rniga thrashing'ga tushadi, bu ko'pincha yomonroq. Servis ichki yuklamasi bilan javob bermay qoladi, health check o'tmaydi, lekin jarayon "tirik" turadi va avtomatik qayta ishga tushmaydi. Production'da OOM'ni tez va aniq ko'rish (va servisni qayta ishga tushirish) ba'zan sekin ruhsatdan yaxshiroq.

**Latency-sezgir servislar (API, Redis) uchun swap'dan ehtiyot bo'ling.** Redis xotirasi swap'ga tushsa so'rovlar soniyalar oladi. Node.js'da V8 GC (50-dars) butun heap'ni yurib chiqadi: swap'ga chiqqan heap sahifalarining har biri GC paytida major fault beradi va to'liq GC bir necha soniyaga cho'ziladi. Bunday servislar uchun swap o'chirilishi yoki cgroup'da `memory.swap.max=0` qo'yilishi mumkin, yoki yumshoq variant: katta `vm.swappiness` o'rniga kichik qiymat.

**`swappiness=0` ni swap'ni o'chirish deb o'ylamang.** Hujjatga ko'ra bu qattiq taqiq emas. Ishonchli usul: `swapoff -a` yoki cgroup'da `memory.swap.max`.

**Swap faylni `truncate` yoki seyrak fayl sifatida yaratmang.** Teshikli fayl swap uchun yaroqsiz (man sahifalarda cheklovlar), `dd`/`fallocate` (fayl tizimiga qarab) ishlating, ruxsat `0600`. Kubernetes node'larida swap tarixan o'chiq: yoqish kubelet sozlamasi (`failSwapOn`) va qo'llab-quvvatlovchi versiyani talab qiladi, shuning uchun uni o'zingiz sinab ko'rmasdan production'ga qo'ymang.

**zram/zswap'ni bepul deb hisoblamang.** Siqish CPU oladi va siqilgan sahifa ham RAM egallaydi. Siqilmaydigan ma'lumotda (shifrlangan, JPEG) foyda kam.

## Production'da

- **Swap bormi va ishlatilyaptimi:** `swapon --show`, `free -m`, `grep -E 'Swap(Total|Free|Cached)' /proc/meminfo`. Swap `Used` turgan bo'lishi o'zi muammo emas (sovuq sahifalar). Muammo faol almashinuv.
- **Faol swap:** `vmstat 1` da `si` (swap-in) va `so` (swap-out). Doimiy nolmas `si` ishchi to'plam swap'da ekanini bildiradi. `/proc/vmstat` da `pswpin` va `pswpout` ni ayirib o'lchang.
- **Kim swap'da:** `grep VmSwap /proc/<pid>/status` yoki barcha jarayonlar bo'yicha `for f in /proc/*/status; do awk '/^(Name|VmSwap)/{printf "%s ", $2} END{print ""}' $f; done | sort -k2 -n`. `VmRSS` ga ishonmang: u swap'dagi qismni ko'rsatmaydi. Mashqdagi `topSwap` aynan shu.
- **Bosim:** `/proc/pressure/memory` `some` va `full`. Swap faol bo'lganda `full avg10` o'sadi.
- **Sozlash:** `vm.swappiness` (default 60) faqat o'lchovdan keyin o'zgartiring. Tez swap (zram, zswap, NVMe) bilan yuqoriroq qiymatlar mantiqiy. Konteynerlarda `memory.swap.max` (cgroup v2) yoki `memory.memsw.limit_in_bytes` (v1).
- **Qo'shimcha:** swap prioritetini `swapon -p`, readahead'ni `vm.page-cluster` bilan boshqaring. Bu qiymatlarni birinchi navbatda o'zgartirmang.

## Xulosa

- Swap anonim sahifalar uchun zaxira joy: fayl sahifasining diskda nusxasi bor, anonimniki yo'q. Swap'siz anon sahifalarni chiqarib bo'lmaydi.
- Swap-out sahifa jadvali yozuvini "present emas" qiladi, swap-in esa page fault va diskdan o'qish (major fault). `VmSwap` jarayonning swap'dagi qismini ko'rsatadi, `VmRSS` esa faqat RAM'dagini.
- `vm.swappiness` 0 dan 200 gacha, default 60: swap va fayl I/O'ning nisbiy narxi. 0 swap'ni o'chirmaydi, uni o'chirish uchun `swapoff` yoki cgroup `memory.swap.max`.
- zram - RAM'dagi siqilgan blok qurilma (swap sifatida), zswap - mavjud swap oldidagi siqilgan kesh. Ikkalasi CPU evaziga disk I/O'ni kamaytiradi.
- Real o'lchovda 48 MB cgroup ichidagi 96 MB'lik jarayon yarmidan ko'pi swap'da, 96 MB'ni bir marta o'qish 0.29 soniya olgan (cgroup'siz 0.00). Doimiy `si` va `so` thrashing belgisi.
- Swap OOM'ni yo'q qilmaydi, kechiktiradi: latency-sezgir servislarda uni cheklash yoki o'chirish, qolganida qisqa spike'larga zaxira sifatida qoldirish ma'qul.
