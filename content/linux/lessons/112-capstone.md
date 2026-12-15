---
n: 112
slug: capstone
title: "Capstone: sekin va xotirasi o'sayotgan Node.js servisni Linux asboblari bilan tahlil qilish"
summary: "Kurs yakuni: bitta Node.js servisi (har so'rovda `pbkdf2Sync` bilan imzo, hech qachon tozalanmaydigan `history` massivi) ustida butun metodologiya bosqichma-bosqich ishlatiladi: USE tekshiruvi (`uptime`, `vmstat`, `mpstat -P ALL`, `pidstat`, PSI) bitta thread'ning to'yinganini ko'rsatadi, `perf record -g` va `--perf-basic-prof` CPU'ni `signPacket` ga bog'laydi, `strace -c` syscall farazini rad etadi, `VmRSS` qiyaligi va `process.memoryUsage()` xotira o'sishining heap'dan tashqari Buffer'larda ekanini aniqlaydi. So'ng ikki tuzatish (async `pbkdf2`, cheklangan `history`) qo'llanib, p50, p99, event loop lag va RSS qayta o'lchanadi. Laboratoriyada mpstat jadvali parse qilinadi, haqiqiy `memoryUsage` loglari `history` soni bilan solishtiriladi va `leakEta` (RSS qiyaligi va OOM'gacha vaqt) mashq qilinadi."
duration: 75
sources:
  - id: gregg-sysperf
    note: "Tizimli yondashuv: avval resurs holati (USE), keyin chuqurlashish; profiling va tracing'ni qachon ishlatish, o'lchovdan oldin va keyin"
  - id: use-method
    note: "USE: har resurs uchun utilization, saturation, errors; bitta o'rtacha son (barcha CPU) qisman to'yinishni yashiradi"
  - id: node-cli
    note: "Node.js CLI: `--perf-basic-prof`, `--cpu-prof`, `--heap-prof`, `--heapsnapshot-signal`, `--report-on-signal`, `--max-old-space-size`"
  - id: k-psi
    note: "/proc/pressure/cpu: some va full, avg10/avg60/avg300 va total"
quiz:
  - q: "`mpstat -P ALL` da `all` qatori `%idle 62.81`, lekin CPU 0 da `%usr 99.00`, `%idle 0.00`. Bu nimani bildiradi?"
    options:
      - "Mashina bo'sh, tashvishga o'rin yo'q: umumiy idle 62% dan yuqori"
      - "Bitta thread (bu yerda Node.js'ning main thread'i) bitta yadroni to'liq band qilgan: o'rtacha son shu to'yinishni yashiradi, o'sha thread'ning kechikishi esa real"
      - "CPU 0 buzilgan va qayta o'chirilishi kerak"
      - "Kernel hamma yadrolarni teng yuklay olmaydi, shuning uchun `sysctl` bilan balanslash kerak"
    answer: 1
    explain: "USE har resursni alohida ko'rishni talab qiladi: barcha yadrolar o'rtachasi (37% band) bitta yadro 100% bo'lganini ko'rsatmaydi. Node.js'ning JS kodi bitta thread'da bajariladi, shuning uchun uning to'yinishi (`pidstat` da `%CPU` 100) butun servisning navbatiga aylanadi. Kernel balansi bu yerda aybdor emas: yagona thread bir vaqtda bitta yadroda ishlay oladi."
  - q: "`perf report --children` da `JS:^signPacket` 97.5%, `--no-children` (self) da esa uning ulushi deyarli 0, eng yuqorida `sha256_block_data_order_shaext` (61%) turibdi. Qanday xulosa to'g'ri?"
    options:
      - "`signPacket` ahamiyatsiz: self ulushi deyarli 0"
      - "`sha256_block_data_order_shaext` ni qayta yozish kerak: u OpenSSL'ning xatosi"
      - "perf noto'g'ri ishlagan, ikki hisobot bir xil bo'lishi kerak edi"
      - "`signPacket` o'zi hisoblamaydi, lekin uning chaqiruvlari (`pbkdf2Sync` -> OpenSSL) CPU vaqtining deyarli hammasini sarflaydi: 'children' yig'indisi qaysi funksiya qimmat ekanini, 'self' esa vaqt aynan qayerda o'tayotganini ko'rsatadi"
    answer: 3
    explain: "Self - funksiyaning o'z kodidagi vaqt, children esa uning ostidagi hamma chaqiruvlarni qo'shadi. `signPacket` va `pbkdf2Sync` o'zi deyarli hisoblamaydi, ammo ular `pbkdf2` (40000 iteratsiya) ni chaqiradi va u SHA-256 bloklarida vaqt o'tkazadi. Tuzatish `sha256` ni emas, uni ishlatayotgan chaqiruvni (sinxron, har so'rovda) o'zgartiradi. OpenSSL kodi odatda to'g'ri va tez."
  - q: "`process.memoryUsage()` da `rss=160MB`, `heapUsed=9MB`, `arrayBuffers=100MB`. Xotira qayerda o'smoqda va `--heapsnapshot-signal` bilan qaysi qatlamni tekshirasiz?"
    options:
      - "O'sish asosan Buffer'larda (`arrayBuffers`), JS heap'ida emas. Buffer'larni ushlab turgan JS obyektlari (massiv, Map) retainer sifatida heap snapshot'da ko'rinadi, shuning uchun snapshot'dan kimdir ularni ushlab turganini topasiz"
      - "O'sish heap'da: GC'ni ko'proq ishga tushirish kerak"
      - "Xotira swap'ga chiqmoqda"
      - "Kernel page cache o'sayapti, ilovada muammo yo'q"
    answer: 0
    explain: "`heapUsed` 6-10 MB'da tekis, `arrayBuffers` esa 12 dan 100 MB gacha o'sdi: Buffer ma'lumoti V8 heap'idan tashqarida. Lekin har Buffer'ni JS obyekti (bu yerda `history` massivining elementi) ushlab turadi: shu retainer zanjiri heap snapshot'da ko'rinadi. `RssFile` o'zgarmadi (42 MB atrofida) va swap 0, shuning uchun page cache yoki swap emas, anonim xotira (`RssAnon`) o'sdi."
  - q: "RSS 160 MB, o'sish tezligi 3 MB/s, konteyner xotira chegarasi 512 MB. OOM killer qachon ishga tushadi va qaysi log izini kutasiz?"
    options:
      - "Hech qachon: RSS o'sishi cheksiz bo'la olmaydi"
      - "Darhol, chunki 160 > 512 / 4"
      - "Bir necha daqiqadan keyin: (512 - 160) / 3 = 117 soniya atrofida; `dmesg` da `Memory cgroup out of memory: Killed process` va `oom-kill:constraint=CONSTRAINT_MEMCG`; Node'da esa faqat `exit code 137`"
      - "Chegara oshganda Node.js `heap out of memory` xatosini yozadi"
    answer: 2
    explain: "(512 - 160) / 3 = 117 soniya: shu mantiq `leakEta` mashqida. Chegaraga yetganda kernel cgroup ichidan qurbon tanlab SIGKILL yuboradi (110-dars): Node jarayoni hech narsa yozmaydi, faqat `exit code 137` va `dmesg` da hisobot qoladi. `heap out of memory` V8 heap chegarasi (`--max-old-space-size`) oshganda chiqadi, bu yerda esa heap 10 MB, o'sish Buffer'larda."
  - q: "`strace -c -f -p` jadvalida `futex` vaqtning 99.8% ni egallaydi (220 chaqiruv, 25 xato), `read` va `writev` ~730 tadan. Bu CPU muammosi sababi haqida nima deydi?"
    options:
      - "Hech narsa: `futex` jadvaldagi vaqt idle worker thread'lar sinxronizatsiyasi (kutish va uyg'otish), bottleneck emas; qimmat ish user space'da (perf ko'rsatdi), syscall'lar arzon (`read`/`writev` 0 usecs/call)"
      - "`futex` shu sekinlikning sababi: lock kurashi bor"
      - "`read` va `writev` soni teng bo'lgani uchun tarmoq buzilgan"
      - "99.8% CPU yuk degani"
    answer: 0
    explain: "`strace -c` default'da syscall'larda sarflangan tizim vaqtini yig'adi (`-w` bilan devor soati vaqtini); ko'p thread'li (`-f`) kuzatuvda `futex` jadvalni to'ldiradi, vaholanki bu parallel thread'lar nofaol turgan vaqt, foydali ish emas. Haqiqiy javob: `read` va `writev` ~0 usecs/call, ya'ni syscall'lar bottleneck emas, CPU `perf` ko'rsatganidek user space'da (SHA-256 hisoblash). 107-darsdagi qoida: `-c` jadvalidagi eng katta vaqtga ko'r-ko'rona ishonmang."
  - q: "Tuzatishdan keyin (async `crypto.pbkdf2` + chegaralangan `history`) p99 79 dan 35 ms ga, event loop p99 lag ~45 dan ~15 ms ga tushdi, lekin `mpstat` da umumiy CPU 92% ga chiqdi. Nega bu yomon emas?"
    options:
      - "Bu regressiya: CPU oshgani sekinlashishni bildiradi"
      - "Ish hajmi o'zgarmadi (40000 iteratsiya baribir hisoblanadi), lekin u main thread'dan libuv thread pool'iga ko'chdi: event loop bloklanmaydi (lag pasayadi), bir nechta yadro parallel ishlaydi va throughput oshadi. Bu CPU-bound yuk uchun kutilgan natija"
      - "mpstat noto'g'ri o'lchagan"
      - "Async funksiya CPU'ni ko'proq yeydi, shuning uchun kam ishlatish kerak"
    answer: 1
    explain: "Async `pbkdf2` hisoblashni libuv thread pool'iga beradi (default 4 thread), main thread esa boshqa so'rovlarni qabul qilaveradi. Shuning uchun so'rov tezligi ~188/s dan ~559/s ga ko'tarildi, CPU yuklanishi esa butun mashinaga yoyildi. CPU 92% xavfli bo'lishi mumkin: endi capacity yadrolar soni bilan cheklangan, yuk oshsa navbat paydo bo'ladi (kerak bo'lsa instansiyalarni ko'paytiring). Birinchi va to'rtinchi variantlar ish hajmi va parallelizmni adashtiradi."
  - q: "Diagnostika uchun nega avval `uptime`, `vmstat`, `mpstat -P ALL`, PSI (USE) va faqat keyin `perf` ishlatildi?"
    options:
      - "`perf` hamma kernel'larda ishlamaydi"
      - "Tartib ahamiyatsiz, hozir hammasi bir vaqtda ishlatiladi"
      - "`perf` va `strace` har doim sekinlashtiradi, shuning uchun ularni umuman ishlatmaslik kerak"
      - "USE arzon va keng: qaysi resurs (CPU, xotira, disk, tarmoq) to'yinganini aytadi va keyingi (qimmatroq, aniq) asbobni tanlashga yordam beradi. Bu yerda 'CPU, bitta thread' ekani ma'lum bo'lgach `perf` bilan nuqtaga zarba berildi, disk va tarmoq esa chetlatildi"
    answer: 3
    explain: "Metodologiyaning mohiyati shu: arzon va keng o'lchovdan qimmat va aniqqa. USE yo'nalishni beradi (CPU to'yingan, xotira o'smoqda, disk va swap tinch), `perf` esa CPU'ni funksiyalarga bog'laydi, `strace -c` syscall farazini tekshiradi. Aks holda tasodifiy asbobni tanlab, noto'g'ri joyda vaqt sarflaysiz. `perf` ishlash uchun faqat kerakli ruxsat (`perf_event_paranoid`) kerak, `strace` esa haqiqatan sekinlashtiradi (107-dars)."
task:
  title: "RSS sizish tezligi va OOM'gacha vaqt"
  prompt: |
    `leakEta(samples, warmupSec, limitKb)` funksiyasini yozing. `samples` - `{ t, kb }` massivi: `t` sekundlarda vaqt, `kb` - jarayonning `VmRSS` qiymati (kB).

    Qoidalar:

    1. Faqat `t >= warmupSec` bo'lgan namunalar hisobga olinadi (ishga tushish davridagi sakrash tashlab yuboriladi).
    2. O'sish tezligi (`slopeKbPerSec`) shu namunalar bo'yicha eng kichik kvadratlar usuli (OLS) qiyaligi: `sum((t - tMean) * (kb - kbMean)) / sum((t - tMean)^2)`. Natija 1 o'nlik xonagacha yaxlitlanadi (`Math.round(x * 10) / 10`).
    3. Agar hisobga olingan namunalar 2 tadan kam bo'lsa, `slopeKbPerSec` = 0.
    4. `etaSec` - OOM chegarasiga (`limitKb`) yetguncha qolgan vaqt: `Math.ceil((limitKb - oxirgiKb) / slope)`, bu yerda `oxirgiKb` - hisobga olingan eng katta `t` dagi `kb`, `slope` esa yaxlitlanmagan qiymat. Agar `oxirgiKb >= limitKb` bo'lsa, `etaSec` = 0. Agar `slope <= 0` bo'lsa (va chegaraga hali yetilmagan bo'lsa), `etaSec` = `Infinity`.

    Natija: `{ slopeKbPerSec, etaSec }`.
  lang: ts
  starter: |
    type Sample = { t: number; kb: number };

    function leakEta(samples: Sample[], warmupSec: number, limitKb: number): { slopeKbPerSec: number; etaSec: number } {
      // TODO: warm-up namunalarini tashlang va OLS qiyaligini hisoblang
      const first = samples[0];
      const last = samples[samples.length - 1];
      const slope = (last.kb - first.kb) / (last.t - first.t);
      const eta = slope > 0 ? Math.ceil((limitKb - last.kb) / slope) : Infinity;
      return { slopeKbPerSec: Math.round(slope * 10) / 10, etaSec: eta };
    }

    // haqiqiy o'lchov: server.js ishga tushgandan beri har 5 soniyada VmRSS (kB)
    const real: Sample[] = [
      { t: 0, kb: 44316 }, { t: 5, kb: 72100 }, { t: 10, kb: 88100 }, { t: 15, kb: 103032 },
      { t: 20, kb: 119256 }, { t: 25, kb: 135840 }, { t: 30, kb: 149676 }, { t: 35, kb: 167676 },
    ];
    console.log(leakEta(real, 5, 512 * 1024));
  solution: |
    type Sample = { t: number; kb: number };

    function leakEta(samples: Sample[], warmupSec: number, limitKb: number): { slopeKbPerSec: number; etaSec: number } {
      const use = samples.filter((s) => s.t >= warmupSec).sort((a, b) => a.t - b.t);
      if (use.length < 2) return { slopeKbPerSec: 0, etaSec: Infinity };
      const n = use.length;
      const tMean = use.reduce((a, s) => a + s.t, 0) / n;
      const kMean = use.reduce((a, s) => a + s.kb, 0) / n;
      let num = 0;
      let den = 0;
      for (const s of use) {
        num += (s.t - tMean) * (s.kb - kMean);
        den += (s.t - tMean) ** 2;
      }
      const slope = den === 0 ? 0 : num / den;
      const lastKb = use[n - 1].kb;
      let eta: number;
      if (lastKb >= limitKb) eta = 0;
      else if (slope <= 0) eta = Infinity;
      else eta = Math.ceil((limitKb - lastKb) / slope);
      return { slopeKbPerSec: Math.round(slope * 10) / 10, etaSec: eta };
    }

    // haqiqiy o'lchov: server.js ishga tushgandan beri har 5 soniyada VmRSS (kB)
    const real: Sample[] = [
      { t: 0, kb: 44316 }, { t: 5, kb: 72100 }, { t: 10, kb: 88100 }, { t: 15, kb: 103032 },
      { t: 20, kb: 119256 }, { t: 25, kb: 135840 }, { t: 30, kb: 149676 }, { t: 35, kb: 167676 },
    ];
    console.log(leakEta(real, 5, 512 * 1024));
  solutionNotes: |
    Birinchi namuna ishga tushish davriga tegishli (44 MB dan 72 MB ga sakrash: runtime, modullar va JIT yuklanishi), shuning uchun u o'sish tezligini buzadi. Starter faqat birinchi va oxirgi nuqtani oladi: warm-up sakrashi qiyalikka kirib ketadi (3185.9 kB/s o'rniga) va shovqinli ma'lumotda mutlaqo beqaror. Yechim avval `t >= warmupSec` bilan filtrlaydi, so'ng barcha nuqtalar bo'yicha OLS qiyaligini hisoblaydi (haqiqiy ma'lumotda 3162.1 kB/s) va `etaSec` ni yaxlitlanmagan qiyalik bilan chiqaradi (112.8 soniya, `ceil` bilan 113). Chekka holatlar: chegaradan oshib ketgan RSS uchun 0, tekis yoki kamayayotgan RSS uchun `Infinity`.
  checklist:
    - "`t >= warmupSec` bo'yicha filtrlanadi, 2 tadan kam namunada slope 0"
    - "Qiyalik OLS formulasi bilan hisoblanadi (faqat birinchi va oxirgi nuqta emas)"
    - "`etaSec` yaxlitlanmagan qiyalik va oxirgi namuna bilan `ceil` qilinadi"
    - "`oxirgiKb >= limitKb` uchun 0, `slope <= 0` uchun `Infinity`"
---

## Muammo

Tracking servisi: Node.js'da yozilgan, har `POST /track` so'rovida paketni `pbkdf2Sync` bilan imzolaydi va yozuvni `history` massiviga saqlaydi (har yozuvda 16 KiB'lik xom Buffer). Mijozlar "sekin" deb shikoyat qilmoqda: p99 80 ms atrofida. Operatsiya jamoasi esa RSS soatlab o'sib, konteyner qayta ishga tushayotganini aytadi. Ikki alohida shikoyat, ehtimol ikki alohida sabab, bir kod bazasida.

Bu kurs yakuni. Oldingi darslarda yig'ilgan hamma asbob shu yerda bitta ish tartibiga ulanadi: USE (106), `strace` (107), `perf` (108), eBPF (109), kernel loglari (110) va sysctl (111). Maqsad: tasodifiy asbob tanlash o'rniga arzon va keng o'lchovdan qimmat va aniq o'lchovga o'tish, har bosqichda faraz qo'yish va uni isbotlash yoki rad etish, tuzatishdan keyin esa o'sha o'lchovni qayta olish.

Eksperiment shu mashinada (4 CPU, 16 GB RAM, Ubuntu 24.04, Node.js 22) o'tkazildi. `server.js` portni 18112 da tinglaydi, yuk generatori 8 ta keep-alive ulanish bilan ketma-ket `POST` yuboradi. Kod:

```js
const history = [];            // har so'rov qoldiradigan yozuv: hech qachon tozalanmaydi

function signPacket(body) {
  return crypto.pbkdf2Sync(body, "l112-salt", 40000, 32, "sha256");
}

http.createServer((req, res) => {
  // ... body'ni yig'ish ...
  const sig = signPacket(body);
  history.push({ at: Date.now(), raw: Buffer.alloc(16 * 1024, body[0] || 1), sig });
  res.end(sig.toString("hex").slice(0, 16) + "\n");
});
```

## Asosiy g'oya

### Ish tartibi

Tahlilning o'zi har doim bir xil: shikoyat bo'yicha aniq savol qo'yiladi, eng arzon o'lchov olinadi, natija bo'yicha faraz tuziladi va faqat keyin qimmatroq asbob ishlatiladi. Har bosqichda ikki narsa muhim: nimani isbotlaymiz va nimani chetga suramiz.

```mermaid
flowchart TD
  A["Shikoyat: sekin, RSS o'smoqda"] --> B["1. USE: uptime, vmstat, mpstat -P ALL, pidstat, PSI"]
  B --> C{"Qaysi resurs to'yingan?"}
  C -->|"CPU: bitta thread ~100%"| D["2. perf record -g: CPU vaqti kimda"]
  C -->|"RSS o'sadi"| E["3. VmRSS qiyaligi, memoryUsage: qayerda o'sadi"]
  D --> F["4. strace -c va kernel loglari: boshqa farazlarni rad etish"]
  E --> F
  F --> G["5. Tuzatish va xuddi shu o'lchovni qayta olish"]
```

Qoidalar: bir vaqtda bitta o'zgarish; har bosqichdan keyin natijani yozib qo'yish; "ehtimol shu" bilan kod o'zgartirmaslik; tuzatishdan keyin o'sha asbob bilan tekshirish.

### Nima o'lchanadi

| Savol | Asbob | Dars |
| --- | --- | --- |
| Qaysi resurs band yoki to'lgan? | `uptime`, `vmstat 1`, `mpstat -P ALL`, `pidstat`, `/proc/pressure/*` | 106 |
| Bu jarayon syscall'larda nima qiladi? | `strace -c -f -p` | 107 |
| CPU vaqti qaysi funksiyada? | `perf record -g`, `--perf-basic-prof` | 108 |
| Aniq hodisa taqsimoti (kechikish, run queue)? | `bpftrace` | 109 |
| Jarayon nega yo'qoldi? | `dmesg`, OOM hisoboti | 110 |
| Chegara (backlog, fd) yetarlimi? | `sysctl`, `ss`, `ulimit` | 111 |

Node.js'ning o'zida ham tayyor vositalar bor: `process.memoryUsage()`, `perf_hooks.monitorEventLoopDelay` va CLI bayroqlari `--perf-basic-prof`, `--cpu-prof`, `--heap-prof`, `--heapsnapshot-signal`, `--report-on-signal`. Ularning vazifasi tashqi asbob topgan nuqtani JS darajasida tushuntirishdir.

## Chuqurroq: tahlil bosqichlari

### 1. USE: birinchi daqiqa

Yuk ostida (8 keep-alive ulanish) avval umumiy holat. `uptime` 2.00 load, `vmstat` birinchi qatorda boot'dan beri o'rtachani beradi, keyingilarda joriy holatni (`r` 1-2, `id` 62-72):

```bash
uptime
vmstat 1 4
```

```text
 18:27:33 up  1:16,  0 user,  load average: 2.00, 1.51, 1.47
procs -----------memory---------- ---swap-- -----io---- -system-- -------cpu-------
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu
 2  0      0 11115388 303996 3464960   44   63  9676  5410 5464   33 14  3 82  0  0  0
 2  0      0 11149984 303996 3465012    0    0     0  1264 2140 2751 34  3 62  0  0  0
 1  0      0 11148264 303996 3465012    0    0     0     0 1162  931 26  1 72  0  0  0
 1  0      0 11142248 303996 3465012    0    0     0     4 1309 1145 28  2 70  0  0  0
```

Mashina umuman band emas: bo'sh vaqt 62-72%, `si`/`so` (swap) 0, `wa` (iowait) 0, run queue (`r`) 4 yadrodan oshmaydi. Lekin o'rtacha ko'rsatkich qisman to'yinishni yashiradi. Har yadro alohida:

```bash
mpstat -P ALL 1 1 | tail -6
pidstat -u -r -w -p $PID 1 2 | grep '^Average'
cat /proc/pressure/cpu
```

```text
Average:     CPU    %usr   %nice    %sys %iowait    %irq   %soft  %steal  %guest  %gnice   %idle
Average:     all   33.50    0.00    1.97    0.00    0.00    1.72    0.00    0.00    0.00   62.81
Average:       0   99.00    0.00    1.00    0.00    0.00    0.00    0.00    0.00    0.00    0.00
Average:       1   10.68    0.00    2.91    0.00    0.00    2.91    0.00    0.00    0.00   83.50
Average:       2   14.71    0.00    1.96    0.00    0.00    2.94    0.00    0.00    0.00   80.39
Average:       3   10.89    0.00    1.98    0.00    0.00    0.99    0.00    0.00    0.00   86.14
Average:      UID       PID    %usr %system  %guest   %wait    %CPU   CPU  Command
Average:        0     26903   99.50    0.50    0.00    0.00  100.00     -  node
Average:      UID       PID  minflt/s  majflt/s     VSZ     RSS   %MEM  Command
Average:        0     26903    933.50      0.00 1046906   86316   0.52  node
Average:      UID       PID   cswch/s nvcswch/s  Command
Average:        0     26903      2.00     15.50  node
some avg10=2.19 avg60=4.46 avg300=9.53 total=233573015
full avg10=0.00 avg60=0.00 avg300=0.00 total=0
```

Yagona hal qiluvchi qator: CPU 0 da `%usr 99.00`, `%idle 0.00`, boshqa yadrolar 80% dan ortiq bo'sh. `pidstat` ham `node` jarayoni uchun `%CPU 100` ni tasdiqlaydi (`%wait` 0: u CPU'ni kutmayapti, o'zi band). Xotira jihatidan `pidstat -r` da `minflt/s` 933 (yangi sahifalar tez-tez ajratilmoqda), `majflt/s` 0 (swap'dan o'qish yo'q). PSI `some avg10=2.19`, `full 0`: bosim past. Birinchi xulosa: bu CPU bo'yicha to'yinish, lekin mashina emas, bitta thread to'yingan (utilization 100%, saturation: so'rovlar uning navbatida kutadi). Disk va tarmoq tinch, swap yo'q.

### 2. perf: CPU kimda

Faraz: to'yingan thread JS kodini bajaryapti. `perf` JS funksiyalarni ko'rishi uchun Node'ni `--perf-basic-prof` bilan ishga tushirdik (u `/tmp/perf-PID.map` yaratadi, perf JIT kodini shu fayldan nomlaydi). 8 soniyalik yozuv, 499 Hz:

```bash
perf record -F 499 -g -p $PID -- sleep 8
perf report --no-children --stdio -g none | head
perf report --children --stdio -g none | grep -E 'JS:|pbkdf2'
```

```text
    61.15%  node     node               [.] sha256_block_data_order_shaext
     4.64%  node     node               [.] EVP_MD_CTX_copy_ex
     4.22%  node     node               [.] SHA256_Final
     3.64%  node     node               [.] kdf_pbkdf2_derive
     2.66%  node     node               [.] OPENSSL_cleanse
     2.36%  node     node               [.] sha256_copyctx
```

```text
    98.92%     0.00%  node     [JIT] tid 30263    [.] JS:*processTicksAndRejections node:internal/process/task_queues:71:35
    98.80%     0.00%  node     [JIT] tid 30263    [.] JS:*emit node:events:466:44
    98.64%     0.00%  node     [JIT] tid 30263    [.] JS:^endReadableNT node:internal/streams/readable:1692:23
    98.57%     0.00%  node     [JIT] tid 30263    [.] JS:^ /tmp/l112/server.js:17:17
    97.54%     0.00%  node     [JIT] tid 30263    [.] JS:^pbkdf2Sync node:internal/crypto/pbkdf2:62:20
    97.54%     0.00%  node     [JIT] tid 30263    [.] JS:^signPacket /tmp/l112/server.js:9:20
    97.19%     0.00%  node     node               [.] ncrypto::pbkdf2(evp_md_st const*, ncrypto::Buffer<char const> const&, ncrypto::Buffer<unsigned c
    97.19%     0.00%  node     node               [.] ossl_pkcs5_pbkdf2_hmac_ex
```

Self ro'yxatida birinchi `sha256_block_data_order_shaext` (61%): vaqt aynan SHA-256 blok hisoblashida o'tadi, qolgan qismi ham OpenSSL ichida (`EVP_MD_CTX_copy_ex`, `SHA256_Final`, `kdf_pbkdf2_derive`). Children ro'yxati zanjirni tiklaydi: `JS:^ /tmp/l112/server.js:17:17` (so'rov handler'i) 98.6% -> `JS:^signPacket` (server.js:9) 97.5% -> `JS:^pbkdf2Sync` 97.5% -> `ncrypto::pbkdf2` 97.2%. Ya'ni CPU'ning deyarli hammasi, sinxron `pbkdf2Sync` orqali, main thread'da, har so'rovda 40000 iteratsiya hisoblashga ketmoqda. Bu 108-darsdagi self va children farqining aniq misoli: `signPacket` self'da deyarli 0, children'da 97.5%.

### 3. strace: boshqa farazni rad etish

Boshqa mumkin bo'lgan sabab: ilova syscall'larda (disk, tarmoq) kutmoqdami. `strace -c -f -p` 4 soniya:

```bash
timeout -s INT 4 strace -c -f -p $PID -o strace.txt
head -8 strace.txt
```

```text
% time     seconds  usecs/call     calls    errors syscall
------ ----------- ----------- --------- --------- ----------------
 99.80    0.128477         583       220        25 futex
  0.10    0.000135           0       729           writev
  0.06    0.000079           0       735           read
  0.02    0.000030           0        84           brk
  0.01    0.000010           0       101           epoll_pwait
  0.00    0.000001           0         5           getpid
```

`futex` 99.8% (220 chaqiruv, 25 xato) tasodifiy emas: bu parallel worker thread'larning kutish va uyg'otish sinxronizatsiyasi (107-dars: ko'p thread'li kuzatuvda `futex` `-c` jadvalini egallaydi). Muhimi boshqasi: `read` va `writev` 730 atrofida (so'rovlar bilan teng), har biri 0 usecs/call, `epoll_pwait` 101 marta. Syscall'lar arzon va kam, demak ilova I/O'da kutmayapti; vaqt user space'da yo'qolayapti (perf shuni ko'rsatdi). Faraz "I/O" rad etildi.

Event loop kechikishi servisning o'zida ham o'lchanadi (`monitorEventLoopDelay`, 10 ms resolution). Loglarda `loop_p99_ms=42.8...51.4`: main thread har so'rovda 40000 iteratsiyani ketma-ket hisoblagani uchun boshqa so'rovlar uni 45 ms atrofida kutadi. Mijoz tomonda p50 37.2 ms, p99 79.1 ms (8 parallel ulanish, 36 soniyada 6756 so'rov, ya'ni ~188 so'rov/s).

### 4. RSS: qayerda o'sadi

Ikkinchi shikoyat. Avval o'sish bormi va qanday tezlikda? Jarayon `VmRSS` ini 5 soniya oralig'ida o'qiymiz:

```bash
while true; do echo "$(date +%s) $(grep VmRSS /proc/$PID/status | tr -s ' ')"; sleep 5; done
```

```text
1797359249 VmRSS:  44316 kB
1797359254 VmRSS:  72100 kB
1797359259 VmRSS:  88100 kB
1797359264 VmRSS:  103032 kB
1797359269 VmRSS:  119256 kB
1797359274 VmRSS:  135840 kB
1797359279 VmRSS:  149676 kB
1797359284 VmRSS:  167676 kB
```

Birinchi namuna (44 MB) ishga tushish davri: undan keyin tekis o'sish, har 5 soniyada 14-18 MB, ya'ni ~3.2 MB/s. Oxirgi holat: `VmRSS 171320 kB`, `RssAnon 129092 kB`, `RssFile 42228 kB`. Fayl bilan bog'liq qism (kutubxonalar, binary) 42 MB da turibdi, anonim xotira esa o'sdi: bu page cache emas, ilovaning o'z ajratgan xotirasi. Swap yo'q (`vmstat` da `swpd 0`), shuning uchun "RSS ni kernel tushirib yuboradi" degan umid yo'q.

Anonim xotira JS heap'idami yoki heap'dan tashqarida? Buni `process.memoryUsage()` aytadi (`-r mu.js` bilan har 5 soniya):

```text
rss=66MB heapUsed=7MB external=14MB arrayBuffers=12MB
rss=83MB heapUsed=6MB external=29MB arrayBuffers=27MB
rss=97MB heapUsed=7MB external=43MB arrayBuffers=41MB
rss=113MB heapUsed=7MB external=58MB arrayBuffers=56MB
rss=129MB heapUsed=9MB external=72MB arrayBuffers=70MB
rss=148MB heapUsed=10MB external=87MB arrayBuffers=85MB
rss=160MB heapUsed=9MB external=102MB arrayBuffers=100MB
```

`heapUsed` 6-10 MB'da tekis turibdi. `external` va `arrayBuffers` esa 12 dan 100 MB gacha o'sdi: sizib chiqayotgan narsa V8 heap'ida emas, Buffer'larda. Bu muhim: GC chegarasini (`--max-old-space-size`) oshirish yoki heap'ni tozalash yordam bermaydi, chunki muammo heap'da emas. Sabab kodda ko'rinadi: har so'rov 16 KiB `Buffer.alloc` ni `history` ga qo'shadi va hech qachon o'chirmaydi. Hisob uni tasdiqlaydi: `history=6390` x 16 KiB = 99.8 MiB, bu loglardagi `arrayBuffers=100MB` bilan mos (quyidagi laboratoriyada barcha 7 nuqta bo'yicha).

Heap snapshot (`--heapsnapshot-signal=SIGUSR2` bilan signal yuborib olinadi) bu holatda ham foydali: u `history` massivini retainer sifatida ko'rsatadi, ya'ni "kim bu Buffer'larni ushlab turibdi" degan savolga javob beradi. Bu yerda kod o'qish ham yetarli bo'ldi, lekin murakkabroq kodda snapshot'ni salqin vaqtda va yuk past paytda oling: u jarayonni ko'p soniya to'xtatadi.

### 5. OOM prognozi

O'sish bor, chegara bor: oxiri nima bo'ladi? 512 MiB konteyner chegarasi bilan (512 x 1024 = 524288 kB), oxirgi namuna 167676 kB, qiyalik ~3162 kB/s bo'lsa qolgan vaqt (524288 - 167676) / 3162 = 112.8 soniya. Ya'ni bu tezlikda servis ikki daqiqa ichida chegaraga yetadi. Natijasi 110-darsdan ma'lum: kernel cgroup ichidan qurbon tanlab SIGKILL yuboradi, Node.js jarayoni hech narsa yozmaydi va `exit code 137` bilan to'xtaydi, izlari faqat `dmesg` da qoladi (`CONSTRAINT_MEMCG`, `Killed process`). Aynan shu hisob keyingi mashqda funksiya bo'ladi.

## Misol: tuzatish va qayta o'lchash

### Tuzatish va natija

Ikki sabab, ikki tuzatish. CPU: `pbkdf2Sync` ni `crypto.pbkdf2` (callback bilan, libuv thread pool'ida bajariladi) ga almashtiramiz: hisoblash hajmi o'zgarmaydi, lekin main thread bloklanmaydi. Xotira: `history` ni chegaralaymiz (500 ta yozuv) va xom Buffer'ni saqlamaymiz, faqat o'lchamni. Xuddi shu yuk generatori, xuddi shu o'lchovlar:

| Ko'rsatkich | Oldin (36 s yuk) | Keyin (21 s yuk) |
| --- | --- | --- |
| So'rov tezligi (so'rovlar / sekund) | 6756 / 36 = 187.7 | 11739 / 21 = 559.0 |
| p50 / p99 (mijoz) | 37.2 / 79.1 ms | 11.6 / 34.9 ms |
| Event loop p99 lag | 42.8-51.4 ms | 13.8-19.6 ms |
| VmRSS 5 soniya oralig'ida | 72 -> 168 MB (o'sadi) | 63 -> 70 MB (tekis) |
| `arrayBuffers` | 12 -> 100 MB | 0 MB |
| `mpstat` umumiy CPU | 37% (bitta yadro 99%) | 92% (4 yadro band) |

CPU 92% ga chiqishi regressiya emas: ish endi parallel bajariladi va main thread bo'sh turadi. Yangi cheklov esa aniq: endi capacity yadrolar soni bilan chegaralangan (libuv thread pool default 4 thread). Yuk oshsa navbat yana paydo bo'ladi, shuning uchun kerak bo'lsa instansiyalar ko'paytiriladi yoki hisoblash og'irligi (iteratsiyalar soni, algoritm) qayta ko'riladi. RSS esa ko'tarilishdan to'xtadi: 63-70 MB oralig'ida qoldi.

Sinov to'liq emasligini unutmang: 21 soniya xotira barqarorligini isbotlash uchun qisqa. Production'da bir necha soat RSS grafigini kuzating.

### Laboratoriya: mpstat jadvalini parse qilish

O'rtacha CPU tuzog'ini kod bilan tutamiz. Haqiqiy `mpstat -P ALL` ning `Average` qatorlari skriptga berilgan: har qatordan `100 - %idle` olinadi va eng band yadro umumiy o'rtacha bilan solishtiriladi.

```os run
const mpstat = `Average:     CPU    %usr   %nice    %sys %iowait    %irq   %soft  %steal  %guest  %gnice   %idle
Average:     all   33.50    0.00    1.97    0.00    0.00    1.72    0.00    0.00    0.00   62.81
Average:       0   99.00    0.00    1.00    0.00    0.00    0.00    0.00    0.00    0.00    0.00
Average:       1   10.68    0.00    2.91    0.00    0.00    2.91    0.00    0.00    0.00   83.50
Average:       2   14.71    0.00    1.96    0.00    0.00    2.94    0.00    0.00    0.00   80.39
Average:       3   10.89    0.00    1.98    0.00    0.00    0.99    0.00    0.00    0.00   86.14`;

const lines = mpstat.split("\n").map((l) => l.trim().split(/\s+/));
const header = lines[0];
const idleCol = header.indexOf("%idle");
const rows = lines.slice(1).map((c) => ({ cpu: c[1], util: Math.round((100 - Number(c[idleCol])) * 100) / 100 }));
for (const r of rows) console.log(r.cpu.padEnd(4), String(r.util).padStart(6), r.util >= 95 ? "  <- to'yingan" : "");
const all = rows.find((r) => r.cpu === "all")!;
const cpus = rows.filter((r) => r.cpu !== "all");
const hot = cpus.reduce((a, b) => (b.util > a.util ? b : a));
console.log(`o'rtacha band: ${all.util}%, eng band yadro: CPU${hot.cpu} ${hot.util}%`);
console.log("to'yingan yadrolar soni:", cpus.filter((r) => r.util >= 95).length, "/", cpus.length);
```

```text
all   37.19 
0       100   <- to'yingan
1      16.5 
2     19.61 
3     13.86 
o'rtacha band: 37.19%, eng band yadro: CPU0 100%
to'yingan yadrolar soni: 1 / 4
```

O'rtacha 37.19% "ishonchli" ko'rinadi, lekin bitta yadro 100% ga yaqin. Single-threaded runtime'da (Node.js JS kodi) shu bitta yadro butun servisning pastki chegarasi. Shuning uchun monitoring'da faqat umumiy CPU emas, `max` per-CPU (yoki jarayonning `%CPU` i, 100 dan yuqori bo'lmasa to'yingan) alert qilinadi.

### Laboratoriya: arrayBuffers = history x 16 KiB

Uchinchi bosqichdagi gipotezani raqam bilan tekshiramiz: `process.memoryUsage()` va `history` loglarining haqiqiy juftliklari, har biri uchun `history x 16 KiB`.

```os run
const samples = [
  { mu: "rss=66MB heapUsed=7MB external=14MB arrayBuffers=12MB", hist: 744 },
  { mu: "rss=83MB heapUsed=6MB external=29MB arrayBuffers=27MB", hist: 1698 },
  { mu: "rss=97MB heapUsed=7MB external=43MB arrayBuffers=41MB", hist: 2613 },
  { mu: "rss=113MB heapUsed=7MB external=58MB arrayBuffers=56MB", hist: 3558 },
  { mu: "rss=129MB heapUsed=9MB external=72MB arrayBuffers=70MB", hist: 4505 },
  { mu: "rss=148MB heapUsed=10MB external=87MB arrayBuffers=85MB", hist: 5456 },
  { mu: "rss=160MB heapUsed=9MB external=102MB arrayBuffers=100MB", hist: 6390 },
];
const KIB16 = 16 * 1024;
console.log("history  hisob(MiB)  arrayBuffers(MB)  heapUsed(MB)  farq");
for (const s of samples) {
  const f = Object.fromEntries([...s.mu.matchAll(/(\w+)=(\d+)MB/g)].map((m) => [m[1], Number(m[2])]));
  const calc = Math.round(((s.hist * KIB16) / 1048576) * 10) / 10;
  const diff = Math.round((calc - f.arrayBuffers) * 10) / 10;
  console.log(String(s.hist).padStart(7), String(calc).padStart(11), String(f.arrayBuffers).padStart(17), String(f.heapUsed).padStart(13), String(diff).padStart(6));
}
const last = samples[samples.length - 1];
console.log(`190 so'rov/s x 16 KiB = ${Math.round((190 * KIB16) / 1048576 * 10) / 10} MiB/s sizish tezligi`);
console.log("heap bilan qiyoslash: heapUsed", last.mu.match(/heapUsed=(\d+)MB/)![1], "MB, rss", last.mu.match(/rss=(\d+)MB/)![1], "MB");
```

```text
history  hisob(MiB)  arrayBuffers(MB)  heapUsed(MB)  farq
    744        11.6                12             7   -0.4
   1698        26.5                27             6   -0.5
   2613        40.8                41             7   -0.2
   3558        55.6                56             7   -0.4
   4505        70.4                70             9    0.4
   5456        85.3                85            10    0.3
   6390        99.8               100             9   -0.2
190 so'rov/s x 16 KiB = 3 MiB/s sizish tezligi
heap bilan qiyoslash: heapUsed 9 MB, rss 160 MB
```

Hisoblangan va o'lchangan qiymatlar 0.5 MB ichida mos keladi (loglar ikki alohida timer'dan chiqadi, shuning uchun ular bir lahzada olinmagan). `heapUsed` esa 6-10 MB'da qoladi. Sizish tezligi ~190 so'rov/s x 16 KiB = 3 MiB/s: yuqoridagi `VmRSS` qiyaligi (3.2 MB/s) bilan mos. Bu bir-birini mustaqil tasdiqlovchi uch o'lchov: `/proc` (RSS qiyaligi), Node ichidan (`memoryUsage`) va kod mantig'i (so'rovlar soni x 16 KiB).

### Mashq: RSS qiyaligi va OOM'gacha vaqt

`leakEta` funksiyasi yuqoridagi hisobni avtomatlashtiradi: RSS namunalari bo'yicha o'sish tezligini topadi va chegaraga yetguncha vaqtni chiqaradi. Starter faqat birinchi va oxirgi namunani oladi: ishga tushish davridagi sakrash natijaga kirib ketadi va shovqinli ma'lumotda qiyalik beqaror bo'ladi. Haqiqiy namunalar (`VmRSS`, kB) shu yerda.

```os run
type Sample = { t: number; kb: number };

function leakEta(samples: Sample[], warmupSec: number, limitKb: number): { slopeKbPerSec: number; etaSec: number } {
  // TODO: warm-up namunalarini tashlang va OLS qiyaligini hisoblang
  const first = samples[0];
  const last = samples[samples.length - 1];
  const slope = (last.kb - first.kb) / (last.t - first.t);
  const eta = slope > 0 ? Math.ceil((limitKb - last.kb) / slope) : Infinity;
  return { slopeKbPerSec: Math.round(slope * 10) / 10, etaSec: eta };
}

// haqiqiy o'lchov: server.js ishga tushgandan beri har 5 soniyada VmRSS (kB)
const real: Sample[] = [
  { t: 0, kb: 44316 }, { t: 5, kb: 72100 }, { t: 10, kb: 88100 }, { t: 15, kb: 103032 },
  { t: 20, kb: 119256 }, { t: 25, kb: 135840 }, { t: 30, kb: 149676 }, { t: 35, kb: 167676 },
];
console.log(leakEta(real, 5, 512 * 1024));
```

```os test
const line = (kb0: number, rate: number, ts: number[]) => ts.map((t) => ({ t, kb: kb0 + rate * t }));
check("aniq chiziqli o'sish: 50 kB/s, 4000 kB chegara -> 30 soniya", () => {
  const r = leakEta(line(1000, 50, [0, 5, 10, 15, 20, 25, 30]), 0, 4000);
  return r.slopeKbPerSec === 50 && r.etaSec === 30;
});
check("warm-up sakrashi tashlanadi: t=0 dagi 100 kB chiqindi qiyalikni buzmaydi", () => {
  const s = [{ t: 0, kb: 100 }, ...line(1000, 50, [5, 10, 15, 20, 25, 30])];
  const r = leakEta(s, 5, 4000);
  return r.slopeKbPerSec === 50 && r.etaSec === 30;
});
check("haqiqiy o'lchov: slope 3162.1 kB/s, 512 MiB gacha 113 soniya", () => {
  const real = [
    { t: 0, kb: 44316 }, { t: 5, kb: 72100 }, { t: 10, kb: 88100 }, { t: 15, kb: 103032 },
    { t: 20, kb: 119256 }, { t: 25, kb: 135840 }, { t: 30, kb: 149676 }, { t: 35, kb: 167676 },
  ];
  const r = leakEta(real, 5, 512 * 1024);
  return r.slopeKbPerSec === 3162.1 && r.etaSec === 113;
});
check("tekis yoki kamayayotgan RSS: eta Infinity", () => {
  const flat = leakEta(line(5000, 0, [0, 5, 10, 15]), 0, 9000);
  const down = leakEta(line(5000, -20, [0, 5, 10, 15]), 0, 9000);
  return flat.etaSec === Infinity && flat.slopeKbPerSec === 0 && down.etaSec === Infinity && down.slopeKbPerSec === -20;
});
check("RSS allaqachon chegaradan oshgan: eta 0", () => leakEta(line(8000, 10, [0, 5, 10]), 0, 8050).etaSec === 0);
check("warm-up dan keyin 2 tadan kam namuna: slope 0, eta Infinity", () => {
  const r = leakEta([{ t: 0, kb: 100 }, { t: 5, kb: 5000 }], 5, 9000);
  return r.slopeKbPerSec === 0 && r.etaSec === Infinity;
});
```

Starter ikki xato qiladi: `warmupSec` ni e'tiborsiz qoldiradi va faqat chekka nuqtalardan qiyalik oladi (shovqin va warm-up sakrashiga sezgir), ikkinchidan 2 tadan kam namunani va chegaradan oshgan RSS'ni ishlamaydi. Tuzatish: avval `t >= warmupSec` bilan filtrlang, so'ng barcha nuqtalar bo'yicha OLS formulasi bilan qiyalikni hisoblang va chekka holatlarni alohida ko'ring.

## Qachon qo'llamaslik kerak

- **Kam uchraydigan hodisa uchun bir martalik profil yetmaydi.** Soatda bir marta bo'ladigan sekinlik uchun 8 soniyalik `perf record` voqeani ko'rmaydi. Kerak: doimiy profiling (continuous profiling) yoki hodisa paytida avtomatik olinadigan namuna.
- **Production'da hamma narsani `strace -f` bilan kuzatmang.** `strace` har syscall'ni sekinlashtiradi (107-dars): yuk ostidagi servisda p99 buzilishi mumkin. `-c` va qisqa vaqt, yoki eBPF (109).
- **Profilerni ruxsatsiz va bilimsiz yoqmang.** `perf` va eBPF uchun `CAP_PERFMON`/`CAP_BPF` yoki root kerak (`perf_event_paranoid`, `unprivileged_bpf_disabled`). Konteynerda bunday ruxsat odatda berilmagan: avval node darajasida yoki maxsus debug pod'da ishlang.
- **Xotira chegarasini yoki sysctl ni "yechim" qilmang.** Sizish bo'lsa konteyner limitini oshirish faqat OOM'ni kechiktiradi. `vm.overcommit_memory` yoki `oom_score_adj` bilan "himoya qilish" ham sizishni tuzatmaydi (110- va 111-darslar).
- **Mikro-optimizatsiyadan oldin o'lchovsiz boshlamang.** Bu yerda `JSON.stringify` yoki `res.end` ni o'zgartirish foydasiz bo'lardi: CPU'ning 97.5% bitta chaqiruvda. Agar profil tekis bo'lsa (hech bir funksiya katta ulush bermasa), arxitektura darajasidagi o'zgarish (keshlash, ish hajmini kamaytirish) kerak.
- **Bitta o'lchovga ishonmang.** Kichik tajriba (bu yerda 21-36 soniya) yo'nalishni beradi, barqarorlikni emas. Production'ga chiqarishdan oldin uzoqroq sinov va canary kerak.

## Production'da

- **Metrikalarni oldindan chiqaring.** `process.memoryUsage()` (rss, heapUsed, external, arrayBuffers) va `monitorEventLoopDelay` (event loop lag, p99) metrikaga aylantirilsin. Yuqoridagi hodisada loglardagi `external` o'sishi va lag'ning 45 ms'ga ko'tarilishi muammoni soatlar oldin ko'rsatgan bo'lardi.
- **RSS qiyaligi bo'yicha alert qo'ying.** "RSS > 80%" kech xabar beradi, "RSS 10 daqiqada +X MB o'sib bormoqda" yoki ETA < 30 daqiqa esa sizishni erta ushlaydi (shu darsdagi `leakEta` mantiqi).
- **CPU to'yinishini per-CPU yoki jarayon bo'yicha kuzating.** Umumiy o'rtacha bitta thread to'yinishini yashiradi; `pidstat`'ning `%CPU` i (yoki cgroup `cpu.stat`) bilan birga event loop lag alert bo'lsin.
- **Diagnostika vositalarini oldindan tayyorlang.** Image'da `perf`, `sysstat`, `strace` bo'lishi, `--perf-basic-prof` yoki `--cpu-prof`/`--heap-prof` ni yoqish yo'li hujjatlashtirilgan bo'lishi, `--heapsnapshot-signal` va `--report-on-signal` yoqilgan debug rejimi kerak. Hodisa paytida paket o'rnatib bo'lmaydi.
- **Profiling fayllarini tozalang.** `--perf-basic-prof` har jarayon uchun `/tmp/perf-PID.map` yozadi, `perf.data` esa katta bo'lishi mumkin: ularni o'chirish rejasi bo'lsin.
- **Doimiy profiling ishlating.** Parca, Pyroscope kabi tizimlar yoki eBPF asosidagi yig'uvchilar uzoq muddat past yuk bilan namuna yig'adi va "o'tgan tungi sekinlik"ni keyin ham ko'rishga imkon beradi.
- **Hisobotni `dmesg` bilan yakunlang.** Servis qayta ishga tushgan bo'lsa, `exit code 137` bilan birga kernel logini tekshiring (110-dars) va OOM'ni metrikada (cgroup `oom_kill`) hisobga oling.
- **Tuzatishdan keyin o'sha ishni takrorlang.** Qanday o'lchagan bo'lsangiz xuddi shunday qayta o'lchang (bu darsda: bir xil yuk generatori, bir xil asboblar), natijani oldingi bilan jadvalda taqqoslang va o'zgarishni (nima, nega, qancha) hodisa hisobotiga yozing.

## Xulosa

- Tahlil ketma-ketligi: avval arzon va keng (USE: `uptime`, `vmstat`, `mpstat -P ALL`, `pidstat`, PSI), keyin faraz va qimmatroq aniq asbob (`perf`, `strace -c`), oxirida tuzatish va qayta o'lchash.
- Umumiy CPU o'rtachasi (37% band) bitta to'yingan thread'ni yashiradi: CPU 0 da 99% `%usr`. Node.js'ning JS kodi bitta thread'da, shuning uchun shu yadro servisning chegarasi va event loop lag (p99 ~45 ms) shundan.
- `perf record -g` va `--perf-basic-prof` CPU'ni JS funksiyasigacha bog'ladi: `signPacket` -> `pbkdf2Sync` 97.5% (children), self'da esa `sha256_block_data_order_shaext` 61%. `strace -c` esa syscall farazini rad etdi (`futex` vaqti idle thread'lar sinxronizatsiyasidan).
- Xotira: `VmRSS` qiyaligi ~3.2 MB/s, `heapUsed` tekis, `arrayBuffers` 12 dan 100 MB gacha o'sdi. Sizish `history` ushlab turgan 16 KiB Buffer'larda: 6390 x 16 KiB = 99.8 MiB, uch mustaqil o'lchov (proc, `memoryUsage`, kod hisobi) bir-birini tasdiqlaydi.
- 512 MiB chegarada ~113 soniyadan keyin OOM kutiladi: Node jarayoni jim `exit code 137` bilan o'ladi, guvoh `dmesg` hisoboti (`CONSTRAINT_MEMCG`).
- Tuzatish natijasi: async `pbkdf2` (thread pool) va cheklangan `history` bilan throughput 188 dan 559 so'rov/s ga, p99 79 dan 35 ms ga, event loop lag 45 dan ~15 ms ga, RSS esa tekis qoldi. Umumiy CPU 92% ga chiqdi: bu endi yadrolar soniga bog'liq capacity.
- Doimiy yechim: lag, `memoryUsage` va RSS qiyaligi metrikasi, per-CPU/jarayon bo'yicha CPU alert, tayyor diagnostika asboblari va doimiy profiling, har bir tuzatishdan keyin o'sha o'lchovni qayta olish.
