---
n: 96
slug: memory-cgroup
title: "Memory cgroup: memory.max, memory.high va konteynerdagi OOM"
summary: "Konteynerdagi OOM host'dagi OOM'dan farq qiladi: kernel cgroup chegarasiga urilganda faqat shu cgroup ichidan qurbon tanlaydi. Dars memory.max (qattiq chegara), memory.high (yumshoq, hech qachon o'ldirmaydi), memory.events hisoblagichlari, page cache'ning cgroup'ga hisoblanishi va working set tushunchasini ko'rsatadi. Real tizimda (v1 memory cgroup) 64 MB chegarada python OOM bilan o'ldiriladi (dmesg bilan), 200 MB fayl yozish esa o'ldirmaydi, Node.js'ning default heap limiti 64 MB cgroup'da ham 259 MB bo'lib qolishi o'lchanadi. Laboratoriyada cgroup modeli va memory.events tahlili yoziladi."
duration: 60
sources:
  - id: k-cgroup-v2
    note: "Memory controller: memory.max, memory.high, memory.low, memory.events maydonlari (high, max, oom, oom_kill), memory.oom.group; high hech qachon OOM killer'ni chaqirmaydi"
  - id: k-psi
    note: "PSI: some/full ulushlari, avg10/avg60/avg300 va total, per-cgroup memory.pressure"
  - id: k8s-resources
    note: "Memory limit OOM kill bilan, CPU limit throttling bilan; OOMKilled sababi"
  - id: man-systemd-oomd
    note: "systemd-oomd: PSI va memory.high asosida cgroup darajasidagi foydalanuvchi maydoni OOM"
quiz:
  - q: "Pod `OOMKilled` bilan o'ldi, node esa xotiraga to'la emas (MemAvailable 9 GB). Kernel jurnalida `Memory cgroup out of memory: Killed process ...` bor. Bu nimani anglatadi?"
    options:
      - "Node xotirasi amalda tugagan va global OOM killer tasodifiy jarayonni tanlagan"
      - "Konteynerning `memory.max` chegarasiga urildi: qurbon shu cgroup ichidan tanlandi"
      - "Kubelet node'ni asrash uchun pod'ni evict qilgan, kernel esa shuni log'ga yozgan"
      - "Node'da swap tugagan, shuning uchun kernel eng katta konteynerni o'ldirgan"
    answer: 1
    explain: "`Memory cgroup out of memory` xabari cgroup-darajasidagi OOM: cgroup'ning `memory.max` qiymatiga yetildi va reclaim yordam bermadi. Global OOM esa `Out of memory:` bilan boshlanadi. Bu holatda host'da bo'sh xotira ko'p bo'lishi mumkin: chegara cgroup'ning o'zida."
  - q: "Konteyner limiti 512 MB. Nginx cache yoki log yozuvlari tufayli `memory.current` 500 MB atrofida turibdi, lekin jarayon o'lmayapti va `memory.stat` da `file` 400 MB. Nega OOM yo'q?"
    options:
      - "Page cache cgroup'ga hisoblanmaydi, `memory.current` uni faqat ko'rsatib turadi"
      - "Kernel fayl keshi ko'payganda `memory.max` ni vaqtincha o'zi oshirib turadi"
      - "Kesh qaytariladigan xotira: kernel avval uni tashlaydi, OOM undan keyin keladi"
      - "OOM killer faqat anonim xotirani sanaydi, fayl keshi limitga umuman kirmaydi"
    answer: 2
    explain: "`memory.current` page cache'ni ham o'z ichiga oladi. Kernel chegaraga yetganda avval reclaim qiladi: toza kesh sahifalari darhol tashlanadi, dirty sahifalar yoziladi. Shuning uchun `memory.current` ning limitga yaqinligi o'z-o'zidan muammo emas. Monitoring uchun working set (current minus inactive_file) va `memory.events` dagi `oom_kill` ni qarang."
  - q: "`memory.max` 1 GB, `memory.high` 768 MB bo'lgan cgroup'da jarayon xotirani 900 MB gacha oshirdi. Nima bo'ladi?"
    options:
      - "Reclaim va throttle tufayli sekinlashadi, OOM bo'lmaydi"
      - "Darhol OOM kill: `high` dan oshgan zahoti kernel o'ldiradi"
      - "Hech narsa sezilmaydi: `high` faqat statistika chegarasi"
      - "Keyingi `malloc` `ENOMEM` qaytaradi, jarayon 768 MB da qoladi"
    answer: 0
    explain: "`memory.high` yumshoq chegara: oshganda jarayonlar throttle qilinadi va og'ir reclaim ostiga tushadi, lekin OOM killer chaqirilmaydi. Hujjat uni tashqi monitor (masalan systemd-oomd) bor holatlar uchun tavsiya qiladi. OOM faqat `memory.max` ga yetib, reclaim yordam bermaganda."
  - q: "Node.js 22 konteynerda 128 MB limit bilan ishlaydi, V8 heap limiti sozlanmagan. Ilova JS heap'ini 1.5 GB gacha ko'taradigan so'rov oldi. Nima kutiladi?"
    options:
      - "V8 128 MB ga yetganda `Reached heap limit` xatosi bilan o'zi yiqiladi"
      - "Node cgroup'ni o'qib heap'ni 128 MB ga cheklaydi va so'rovga xato qaytaradi"
      - "Ortiqcha xotira swap'ga chiqadi va jarayon sekinroq bo'lsa ham yakunlaydi"
      - "Jarayonni cgroup OOM o'ldiradi: V8 heap limiti chegaradan baland"
    answer: 3
    explain: "Darsdagi o'lchovda 64 MB cgroup ichida `process.constrainedMemory()` 67108864 qaytardi, lekin `heap_size_limit` 259 MB: default chegara kichik limitdan pastga tushmaydi (50-dars). Shuning uchun heap V8 chegarasiga yetmasdan kernel limiti tugaydi va jarayon `SIGKILL` (137) bilan o'ladi. `--max-old-space-size` ni konteyner limitidan pastroq (heap dan tashqari xotira uchun joy qoldirib) qo'ying."
  - q: "`memory.events` da `max 3412`, `oom 0`, `oom_kill 0`. Konteyner hech qachon o'lmagan, lekin so'rovlar latency'si o'sgan. Bu nimani bildiradi?"
    options:
      - "Konteyner 3412 marta OOM bilan o'lgan va har safar qayta ishga tushirilgan"
      - "Ilova limitda ishlayapti, doimiy reclaim uni sekinlashtiryapti"
      - "3412 ta allocation rad etilib, ilovaga `ENOMEM` xatosi qaytarilgan"
      - "Xotira chegarasiga aloqasi yo'q: `oom_kill` nol ekan, sabab CPU'da"
    answer: 1
    explain: "`max` allocation chegaraga urilganini, `oom` va `oom_kill` esa reclaim yetmay OOM holatiga kirilganini sanaydi. `max` yuqori, `oom_kill` nol: tizim tirik, lekin doimiy reclaim ostida. Bu limit juda past yoki ilova xotirani ko'p ishlatishining signali; PSI `memory.pressure` shu paytda ham noldan katta bo'ladi."
  - q: "`memory.oom.group=1` qo'yilgan konteynerda API jarayoni OOM bilan o'ldiriladi. Ichida yana worker va sidecar jarayonlari bor edi. Nima bo'ladi?"
    options:
      - "Faqat eng katta `oom_score` li jarayon o'ladi, qolganlari ishlashda davom etadi"
      - "Jarayonlar o'ldirilmaydi: `oom.group` guruh bo'yicha hodisani log'ga yozadi"
      - "Cgroup'dagi hamma jarayon birga o'ldiriladi, yarim ishlaydigan holat qolmaydi"
      - "API bilan birga faqat uning bola jarayonlari o'ladi, sidecar'ga tegilmaydi"
    answer: 2
    explain: "`memory.oom.group` cgroup'ni bo'linmas ish yuki deb hisoblaydi: OOM killer uni yoki to'liq, yoki umuman o'ldirmaydi. Aks holda faqat bitta jarayon o'ladi va konteyner qisman ishlaydigan, tuzalmaydigan holatda qolishi mumkin. Cgroup tashqarisidagi jarayonlarga tegilmaydi."
task:
  title: "memory.events va working set bo'yicha tashxis"
  prompt: |
    `memoryVerdict(events, current, stat)` funksiyasini yozing. `events` - `memory.events` matni (`low 0`, `high 0`, `max 0`, `oom 0`, `oom_kill 0` kabi `kalit son` qatorlari), `current` - `memory.current` (bayt), `stat` - `memory.stat` matni (`kalit son` qatorlari; kerakli kalit `inactive_file`, bo'lmasa 0).

    Natija: `{ state, workingSet }`.
    - `workingSet` = `current - inactive_file`, noldan past bo'lmaydi.
    - `state`: `oom_kill > 0` bo'lsa `"oom-killed"`; aks holda `max > 0` bo'lsa `"at-limit"`; aks holda `high > 0` bo'lsa `"throttled"`; aks holda `"ok"`. Tekshiruv shu tartibda bajariladi.
    Qatorlar bo'sh yoki ortiqcha bo'shliqli bo'lishi mumkin. Starter'dagi `parseKv` tayyor.
  lang: ts
  starter: |
    function parseKv(text: string): Record<string, number> {
      const out: Record<string, number> = {};
      for (const line of text.split("\n")) {
        const [k, v] = line.trim().split(/\s+/);
        if (k && v !== undefined) out[k] = Number(v);
      }
      return out;
    }

    type Verdict = { state: "oom-killed" | "at-limit" | "throttled" | "ok"; workingSet: number };

    function memoryVerdict(events: string, current: number, stat: string): Verdict {
      const e = parseKv(events), s = parseKv(stat);
      // TODO: workingSet = current - inactive_file (>= 0); state: oom_kill > 0, keyin max > 0, keyin high > 0
      return { state: "ok", workingSet: current };
    }

    const events = "low 0\nhigh 0\nmax 3412\noom 0\noom_kill 0";
    const stat = "anon 20000000\nfile 480000000\ninactive_file 400000000\nactive_file 80000000";
    console.log(memoryVerdict(events, 500_000_000, stat));
  solution: |
    function parseKv(text: string): Record<string, number> {
      const out: Record<string, number> = {};
      for (const line of text.split("\n")) {
        const [k, v] = line.trim().split(/\s+/);
        if (k && v !== undefined) out[k] = Number(v);
      }
      return out;
    }

    type Verdict = { state: "oom-killed" | "at-limit" | "throttled" | "ok"; workingSet: number };

    function memoryVerdict(events: string, current: number, stat: string): Verdict {
      const e = parseKv(events), s = parseKv(stat);
      const workingSet = Math.max(0, current - (s.inactive_file ?? 0));
      const state = (e.oom_kill ?? 0) > 0 ? "oom-killed" : (e.max ?? 0) > 0 ? "at-limit" : (e.high ?? 0) > 0 ? "throttled" : "ok";
      return { state, workingSet };
    }

    const events = "low 0\nhigh 0\nmax 3412\noom 0\noom_kill 0";
    const stat = "anon 20000000\nfile 480000000\ninactive_file 400000000\nactive_file 80000000";
    console.log(memoryVerdict(events, 500_000_000, stat));
  solutionNotes: |
    - `memory.current` page cache'ni ham o'z ichiga oladi, shuning uchun u limitga yaqin bo'lishi xavf emas. Working set (`current - inactive_file`) oson qaytariladigan keshni hisobdan chiqaradi; Kubernetes eviction va ko'p dashboard'lar shu ko'rsatkichni ishlatadi.
    - Tashxis tartibi og'irlikdan engilga: o'lgan (`oom_kill`) hammasidan muhim, keyin chegarada ishlash (`max`), keyin yumshoq chegara (`high`).
    - Kalit yo'q bo'lsa (`inactive_file`, `oom_kill`) 0 deb olinadi: eski kernel yoki cgroup'da maydon bo'lmasligi mumkin.
    - `Math.max(0, ...)`: tezkor yozishda `inactive_file` bir lahzada `current` dan katta ko'rinishi mumkin.
  checklist:
    - "events va stat `kalit son` qatorlari parse qilinadi"
    - "workingSet = current - inactive_file, noldan past emas"
    - "Tashxis tartibi: oom_kill, max, high, ok"
    - "Yo'q kalit uchun 0"
---

## Muammo

Pod `OOMKilled` bilan o'ldi va `kubectl describe` `Exit Code: 137` ko'rsatdi. Dashboard'da esa node xotirasining yarmi bo'sh. Boshqa pod'da `memory.current` doim limitning 98% atrofida, lekin `OOMKilled` yo'q. Uchinchisida Node.js servisining RSS'i limit ostida, lekin heap'i o'sib borib, GC kech ishga tushadi va jarayon baribir o'ladi.

Bularning hammasi bitta mexanizmning turli tomonlari: **memory cgroup**. Kernel xotirani har cgroup bo'yicha hisoblaydi va chegaralaydi. Chegara bor, reclaim bor, OOM killer bor, lekin ularning o'zaro bog'liqligini bilmasdan, "bo'sh xotira bor, nega o'ldi" yoki "limitga yaqin, nega o'lmadi" savollariga javob berib bo'lmaydi. Bu darsda cgroup chegaralari (`memory.max`, `memory.high`), hisob (page cache nimaga kiradi), hodisa hisoblagichlari va Node.js bilan bog'liq tuzoqni real tizimda ko'ramiz. Xotira modeli (page cache, reclaim, OOM) 38-50-darslarda o'tilgan; bu yerda ularning cgroup ichidagi ko'rinishi.

## Asosiy g'oya

### Hisob: cgroup nimani sanaydi

Memory controller cgroup'ga tegishli sahifalarni **charge** qiladi: jarayonning anonim xotirasi (heap, stack), fayl keshi (page cache, shu cgroup birinchi marta o'qigan yoki yozgan sahifalar), kernel xotirasi (slab, tarmoq buferlari, page table'lar) va tmpfs/shmem. `memory.current` (v1'da `memory.usage_in_bytes`) shu yig'indi. `memory.stat` uni turlarga ajratadi: `anon`, `file`, `kernel`, `slab`, `inactive_file` va boshqalar.

Muhim: page cache cgroup'ga hisoblanadi, lekin u **reclaimable**. Konteyner katta faylni o'qisa yoki yozsa, `memory.current` o'sadi, lekin jarayon xotira tugamasdan o'lmaydi: chegaraga yetganda kernel avval toza kesh sahifalarini tashlaydi. Shuning uchun `memory.current` ning limitga yaqinligi o'z-o'zidan muammo emas; tashxis uchun working set (`memory.current` minus `inactive_file`) va hodisa hisoblagichlari ishlatiladi.

### Uch chegara

cgroup v2 memory controller'ining asosiy fayllari (hujjat bo'yicha):

| Fayl | Rol | Oshganda |
|---|---|---|
| `memory.max` | qattiq chegara (default `max`) | direct reclaim; yordam bermasa OOM killer shu cgroup ichidan |
| `memory.high` | yumshoq chegara | throttling va og'ir reclaim; OOM killer **chaqirilmaydi** |
| `memory.low`, `memory.min` | himoya (protection) | himoyadan past cgroup'dan reclaim qilinmaydi (best effort yoki hard) |

`memory.high` hujjatda tashqi monitor bor stsenariylar uchun tavsiya etiladi: jarayon sekinlashadi, monitor (masalan `systemd-oomd`, PSI asosida) qaror qabul qiladi. `memory.max` esa "oxirgi chiziq": undan oshib bo'lmaydi, kernel reclaim qiladi, bo'lmasa cgroup OOM holatiga kiradi.

### Cgroup ichidagi OOM

Cgroup chegarasiga yetilganda va reclaim yordam bermaganda kernel OOM killer'ni **shu cgroup ichida** ishga tushiradi: qurbon faqat cgroup'ning o'z jarayonlari orasidan tanlanadi (`oom_score` va RSS bo'yicha). Host'ning bo'sh xotirasi qarorga ta'sir qilmaydi. Jurnalda bu `Memory cgroup out of memory: Killed process ...` deb ko'rinadi (global OOM'da `Out of memory:`); jarayon `SIGKILL` oladi va chiqish kodi 137 (128 + 9).

`memory.oom.group=1` cgroup'ni bo'linmas deb hisoblaydi: OOM bo'lsa cgroup (va avlodlari) ichidagi **hamma** jarayon birgalikda o'ldiriladi. Bu konteyner qisman ishlaydigan holatda qolmasligi uchun foydali: aks holda API jarayoni o'lib, sidecar yoki worker tirik qolishi va konteyner "yarim o'lik" turishi mumkin.

```mermaid
flowchart TB
    A["jarayon xotira so'raydi (page fault)"] --> B{"cgroup.current + 1 > memory.max?"}
    B -- "yo'q" --> C{"current > memory.high?"}
    C -- "yo'q" --> D["sahifa beriladi"]
    C -- "ha" --> E["throttling + direct reclaim (events.high++)"]
    E --> D
    B -- "ha" --> F["direct reclaim (events.max++)"]
    F --> G{"reclaim yetdimi?"}
    G -- "ha" --> D
    G -- "yo'q" --> H["cgroup OOM killer (events.oom++, oom_kill++)"]
```

## Chuqurroq: hisoblagichlar, v1 va v2, bosim

### memory.events

v2'da `memory.events` (ierarxik) va `memory.events.local` fayllari hodisalarni sanaydi:

- `low`: himoyalangan chegaradan past bo'lsa ham reclaim qilingan (low over-commit belgisi).
- `high`: jarayonlar `memory.high` oshgani uchun throttle qilingan va direct reclaim'ga yo'naltirilgan.
- `max`: usage `memory.max` dan oshishiga yaqin bo'lgan holatlar soni.
- `oom`: cgroup chegaraga yetgan va ajratish muvaffaqiyatsiz bo'lishi arafasida bo'lgan holatlar.
- `oom_kill`: OOM killer o'ldirgan jarayonlar soni (`oom_group_kill` guruhli OOM'lar soni).

Qoida: `max` yuqori, `oom_kill` nol: cgroup chegarada, lekin reclaim bilan yashamoqda (kesh va swap hisobiga sekinlashib). `oom_kill > 0`: jarayon o'ldirilgan. v1'da bunga mos: `memory.failcnt` (limitga urilish soni), `memory.max_usage_in_bytes` va `memory.oom_control` ichidagi `oom_kill` (bu mashinada shu fayllar bilan ishlaymiz).

### v1 va v2 farqlari

| | v1 | v2 |
|---|---|---|
| Limit | `memory.limit_in_bytes` | `memory.max` |
| Yumshoq | `memory.soft_limit_in_bytes` (faqat global bosimda) | `memory.high` (throttling, doim) |
| Swap | `memory.memsw.limit_in_bytes` (RAM+swap yig'indisi) | `memory.swap.max` (swap alohida) |
| OOM | `memory.oom_control`, `oom_kill_disable` | `memory.oom.group`, `memory.events` |
| Himoya | yo'q | `memory.low`, `memory.min` |

`memory.high` v1'da yo'q, shuning uchun uni real mashinamizda ko'rsatib bo'lmaydi: u quyida modelda. `oom_kill_disable=1` (v1) jarayonni o'ldirish o'rniga bloklaydi (cgroup `under_oom` holatida qotadi): bu faqat tashqi monitor bor holatlar uchun.

### Bosim: PSI

Chegaraga yaqinlik va reclaim jarayonlarni sekinlashtiradi. Buni `memory.pressure` (v2, har cgroup uchun) va `/proc/pressure/memory` (global) o'lchaydi: `some` qatorida kamida bitta vazifa xotira kutgan vaqt ulushi, `full` qatorida hamma vazifa to'xtagan ulushi, `avg10`, `avg60`, `avg300` oynalarida va `total` mikrosekundlarda. PSI `OOMKilled` dan **oldin** keladigan signal: `memory.high` va PSI birgalikda `systemd-oomd` kabi vositalar uchun kirish ma'lumoti. Page cache va PSI 38-50-darslarda (xotira moduli) ko'rilgan.

## Misol: 64 MB cgroup'da real OOM va kesh

Bu mashinada memory controller v1 ierarxiyada (95-darsda tushuntirilganidek), shuning uchun real tajribalar v1 fayllari bilan. Avval 64 MB cgroup yaratamiz, ichida Node.js'ning chegarani qanday ko'rishini o'lchaymiz:

```bash
M=/sys/fs/cgroup/memory/l96; mkdir $M; echo 67108864 > $M/memory.limit_in_bytes
cat $M/memory.oom_control
unset NODE_OPTIONS
(echo $BASHPID > $M/cgroup.procs; node -e 'const v8=require("v8");console.log("ichkarida: constrainedMemory",process.constrainedMemory(),"heap_size_limit",v8.getHeapStatistics().heap_size_limit)')
node -e 'const v8=require("v8");console.log("tashqarida: constrainedMemory",process.constrainedMemory(),"heap_size_limit",v8.getHeapStatistics().heap_size_limit)'
```

```text
oom_kill_disable 0
under_oom 0
oom_kill 0
ichkarida: constrainedMemory 67108864 heap_size_limit 271581184
tashqarida: constrainedMemory 14338265088 heap_size_limit 2197815296
```

`process.constrainedMemory()` cgroup chegarasini (64 MiB) to'g'ri o'qidi, lekin V8'ning default `heap_size_limit` i 64 MiB cgroup ichida 259 MB bo'ldi (tashqarida 2 GB atrofida). Node chegarani cgroup'ga qarab kichraytirgan, lekin 64 MiB dan past qilmagan: bu heap V8 chegarasiga yetmasdan jarayon kernel tomonidan o'ldirilishi mumkinligini bildiradi. Endi xotira limitidan oshamiz: python 200 MB ni to'ldiradi.

```bash
(echo $BASHPID > $M/cgroup.procs; python3 -c 'b = bytearray(); [b.extend(b"x"*1048576) for _ in range(200)]; print("tugadi")'; echo "exit=$?")
echo "failcnt=$(cat $M/memory.failcnt) max_usage=$(cat $M/memory.max_usage_in_bytes)"
cat $M/memory.oom_control
dmesg | grep -E 'memory: usage|Memory cgroup out of memory|oom-kill:'
```

```text
Killed
exit=137
failcnt=107 max_usage=67108864
oom_kill_disable 0
under_oom 0
oom_kill 1
memory: usage 65536kB, limit 65536kB, failcnt 90
oom-kill:constraint=CONSTRAINT_MEMCG,nodemask=(null),cpuset=/,mems_allowed=0,oom_memcg=/l96,task_memcg=/l96,task=python3,pid=10736,uid=0
Memory cgroup out of memory: Killed process 10736 (python3) total-vm:102296kB, anon-rss:65008kB, file-rss:8140kB, shmem-rss:0kB, UID:0 pgtables:212kB oom_score_adj:0
```

Hammasi nazariyaga mos. Chiqish kodi 137, `failcnt` limitga urilishlarni sanadi (reclaim urinishlari), `max_usage_in_bytes` aynan 64 MiB (67108864), `oom_kill 1`. Jurnaldagi `constraint=CONSTRAINT_MEMCG` va `Memory cgroup out of memory` cgroup-darajasidagi OOM belgisi: `oom_memcg=/l96` qaysi cgroup chegarasiga yetilganini ko'rsatadi. `anon-rss` 65008 kB: o'ldirilgan jarayonning anonim xotirasi chegaraga deyarli teng. (Jurnaldagi PID, vaqt va `failcnt` har ishga tushirishda boshqacha bo'ladi; dmesg satrlari shu tajribadan, bir nechta satr qisqartirilgan, cgroup'ning to'liq `memory.stat` ro'yxati tushirilgan.) Endi aksi: 200 MB fayl yozish.

```bash
M=/sys/fs/cgroup/memory/l96b; mkdir $M; echo 67108864 > $M/memory.limit_in_bytes
(echo $BASHPID > $M/cgroup.procs; dd if=/dev/zero of=/tmp/l96.dat bs=1M count=200 2>&1 | tail -1)
echo "usage=$(cat $M/memory.usage_in_bytes) failcnt=$(cat $M/memory.failcnt)"
grep -E '^(cache|rss|dirty) ' $M/memory.stat; grep oom_kill $M/memory.oom_control
```

```text
209715200 bytes (210 MB, 200 MiB) copied, 0.0900311 s, 2.3 GB/s
usage=64991232 failcnt=140
cache 62918656
rss 0
dirty 53481472
oom_kill 0
```

`dd` 200 MiB yozdi, cgroup chegarasi 64 MiB, lekin `oom_kill 0`. `usage` chegaraga yaqin (64991232 bayt), `cache` 62.9 MB: usage'ning deyarli hammasi page cache. `failcnt 140`: limitga 140 marta urilgan va har safar kernel reclaim bilan joy ochgan. Bu "memory.current limitga yaqin, lekin OOM yo'q" holatining isboti: kesh qaytariladi, anonim xotira esa yo'q.

Endi shu uch ssenariyni modelda ko'ramiz, qo'shimcha ravishda v2'ning `memory.high` ini. `os.mm.System` sahifa o'lchamini `pageKb` bilan beradi: 1 MiB sahifa olamiz (shunda 1 sahifa = 1 MiB, tezroq).

```os run
const MB = 1; // model sahifasi 1 MiB (pageKb: 1024), shuning uchun 1 sahifa = 1 MiB
function run(nom: string, o: { max?: number; high?: number; swap?: number }, body: (sys: any, g: any, p: any) => void) {
  const sys = new os.mm.System({ pageKb: 1024, ram: 1024 * MB, swap: (o.swap ?? 0) * MB });
  const g = sys.cgroup("l96", { max: o.max ? o.max * MB : undefined, high: o.high ? o.high * MB : undefined });
  const p = sys.spawn("api", { cgroup: "l96" });
  body(sys, g, p);
  const e = g.events;
  return { holat: nom, "current(MB)": Math.round(g.current / MB), high: e.high, max: e.max, oom: e.oom, oom_kill: e.oom_kill, tirik: p.alive ? "ha" : "yo'q" };
}
const rows = [
  run("anon 200 MB, max=64MB, swap yo'q", { max: 64 }, (s, g, p) => { const r = p.mmap(200 * MB); p.touch(r, 0, 200 * MB, { write: true }); }),
  run("fayl yozish 200 MB, max=64MB", { max: 64 }, (s, g, p) => { s.file("data", 0); s.write(p, "data", 0, 200 * MB); }),
  run("anon 56 MB, high=48MB max=64MB, swap yo'q", { max: 64, high: 48 }, (s, g, p) => { const r = p.mmap(56 * MB); p.touch(r, 0, 56 * MB, { write: true }); }),
  run("anon 200 MB, max=64MB, swap=512MB", { max: 64, swap: 512 }, (s, g, p) => { const r = p.mmap(200 * MB); p.touch(r, 0, 200 * MB, { write: true }); }),
];
os.table(rows);
```

```text
 holat                                     | current(MB) | high | max | oom | oom_kill | tirik
-------------------------------------------+-------------+------+-----+-----+----------+-------
 anon 200 MB, max=64MB, swap yo'q          | 0           | 0    | 1   | 1   | 1        | yo'q
 fayl yozish 200 MB, max=64MB              | 64          | 0    | 136 | 0   | 0        | ha
 anon 56 MB, high=48MB max=64MB, swap yo'q | 56          | 8    | 0   | 0   | 0        | ha
 anon 200 MB, max=64MB, swap=512MB         | 64          | 0    | 136 | 0   | 0        | ha
```

Birinchi qator real tajribani takrorlaydi: anonim xotira reclaim qilinmaydi (swap yo'q), `max` hodisasidan keyin `oom` va `oom_kill` 1, jarayon o'ldi. Ikkinchi qator `dd` ni: `max` hisoblagichi yuzlab marta o'sdi (real `failcnt 140` ga mos), lekin `oom_kill 0`, cgroup 64 MB da turibdi: kesh almashtirilib turadi. Uchinchi qatorda `high` hodisasi 8 marta ishladi (56 MB dan 48 MB oshgan qismi), `max` hech qachon, jarayon tirik: `memory.high` o'ldirmaydi. To'rtinchisida swap bor, shuning uchun anonim sahifalar swap'ga ketadi va OOM yo'q, lekin bu qatordagi "64 MB" aslida diskka yozilgan 136 MB hisobiga: real tizimda throttling va latency katta bo'ladi.

Model faqat qoidani ko'rsatadi: real Linux'da reclaim sahifa tanlashi (active/inactive ro'yxatlar), `memory.high` throttling kechikishi va swap tezligi murakkabroq, bu raqamlar bahosi emas, mantiqiy hisob.

Endi `memory.oom.group` ning farqini va qurbon tanlashning cgroup bilan cheklanganligini kichik modelda ko'ramiz. Model oddiy: cgroup ichidagi jarayonlardan `oom_score` (bu yerda RSS MB'da) eng kattasi tanlanadi, `oom.group=1` bo'lsa hammasi o'ladi. Boshqa cgroup'dagi jarayonga tegilmaydi.

```os run
type Proc = { name: string; cg: string; rssMb: number };
const procs: Proc[] = [
  { name: "api", cg: "pod-a", rssMb: 48 },
  { name: "worker", cg: "pod-a", rssMb: 10 },
  { name: "sidecar", cg: "pod-a", rssMb: 4 },
  { name: "db", cg: "pod-b", rssMb: 900 },
];
function cgroupOom(cg: string, group: boolean): string[] {
  const inside = procs.filter(p => p.cg === cg);
  if (inside.length === 0) return [];
  if (group) return inside.map(p => p.name);
  return [inside.reduce((a, b) => (b.rssMb > a.rssMb ? b : a)).name];
}
os.table([
  { holat: "pod-a, oom.group=0", o_ldi: cgroupOom("pod-a", false).join(", ") },
  { holat: "pod-a, oom.group=1", o_ldi: cgroupOom("pod-a", true).join(", ") },
  { holat: "pod-b, oom.group=0", o_ldi: cgroupOom("pod-b", false).join(", ") },
]);
```

```text
 holat              | o_ldi
--------------------+----------------------
 pod-a, oom.group=0 | api
 pod-a, oom.group=1 | api, worker, sidecar
 pod-b, oom.group=0 | db
```

`pod-a` da faqat RSS'i eng katta `api` o'ladi, `worker` va `sidecar` tirik qoladi: konteyner yarim ishlaydigan holatga tushadi. `oom.group=1` bilan uchalasi birga ketadi. Eng katta jarayon (`db`, 900 MB) boshqa cgroup'da bo'lgani uchun `pod-a` OOM'ida unga tegilmaydi.

### Mashq: memory.events va working set bo'yicha tashxis

Kubelet va dashboard'lar "xotira ishlatilishi" sifatida `memory.current` emas, working set'ni ko'rsatadi. Tashxis funksiyasini yozing.

```os run
function parseKv(text: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const line of text.split("\n")) {
    const [k, v] = line.trim().split(/\s+/);
    if (k && v !== undefined) out[k] = Number(v);
  }
  return out;
}

type Verdict = { state: "oom-killed" | "at-limit" | "throttled" | "ok"; workingSet: number };

function memoryVerdict(events: string, current: number, stat: string): Verdict {
  const e = parseKv(events), s = parseKv(stat);
  // TODO: workingSet = current - inactive_file (>= 0); state: oom_kill > 0, keyin max > 0, keyin high > 0
  return { state: "ok", workingSet: current };
}

const events = "low 0\nhigh 0\nmax 3412\noom 0\noom_kill 0";
const stat = "anon 20000000\nfile 480000000\ninactive_file 400000000\nactive_file 80000000";
console.log(memoryVerdict(events, 500_000_000, stat));
```

```os test
check("max > 0, oom_kill = 0: at-limit va working set 100 MB", () => { const v = memoryVerdict(events, 500_000_000, stat); return v.state === "at-limit" && v.workingSet === 100_000_000; });
check("oom_kill > 0 hammasidan ustun", () => memoryVerdict("high 5\nmax 9\noom 2\noom_kill 1", 100, "inactive_file 0").state === "oom-killed");
check("faqat high > 0: throttled", () => memoryVerdict("low 0\nhigh 12\nmax 0\noom 0\noom_kill 0", 100, "inactive_file 0").state === "throttled");
check("hodisa yo'q: ok", () => memoryVerdict("low 0\nhigh 0\nmax 0\noom 0\noom_kill 0", 100, "inactive_file 0").state === "ok");
check("inactive_file current dan katta bo'lsa working set 0", () => memoryVerdict("max 0", 1000, "inactive_file 5000").workingSet === 0);
check("stat'da inactive_file yo'q: working set = current", () => memoryVerdict("max 0", 777, "anon 10").workingSet === 777);
```

## Qachon qo'llamaslik kerak

`memory.max` ni "ehtiyot uchun juda qattiq" qo'ymang. Limit oshirilsa jarayon o'ladi, shuning uchun uni ilovaning real maksimal ishlatilishiga (heap, native xotira, buferlar, kesh) va ustiga zaxira bilan qo'yish kerak. Node.js'da `--max-old-space-size` limitdan past bo'lishi shart, lekin heap'ning o'zi xotiraning bir qismi: Buffer'lar, native modullar va V8 kodi heap'dan tashqarida. Amaliy qoida: `--max-old-space-size` ni konteyner limitining 70-75% atrofida qo'ying va RSS'ni o'lchang. Default `heap_size_limit` kichik cgroup'da limitdan baland qolishi yuqorida o'lchandi.

Ikkinchi holat: `memory.high` ni monitorsiz ishlatish. U jarayonni o'ldirmaydi, faqat sekinlashtiradi; throttling uzoq davom etsa so'rovlar timeout'ga tushadi va OOM'dan ham yomon "yarim tirik" holat paydo bo'ladi. Faqat PSI yoki `systemd-oomd` kabi monitor bilan birga. Uchinchi holat: swap bilan limitlarni yashirish. Swap'li cgroup'da `memory.max` ga urilish OOM emas, diskka yozishga aylanadi: jarayon tirik, lekin juda sekin va xotira bosimi ko'rinmay qoladi. Kubernetes node'larida swap odatda o'chiriq va konteyner xotira limiti qat'iy kutiladi; uni yoqsangiz, `memory.swap.max` ni ham o'ylab belgilang.

Keng tarqalgan noto'g'ri tasavvur: "`memory.current` limitga yaqin bo'lsa, tez orada OOM". Yuqoridagi `dd` tajribasi aksini ko'rsatdi: kesh hisoblanadi, lekin qaytariladi. Aksincha, "RSS limitdan past, OOM bo'lmaydi" ham xato: cgroup RSS'dan tashqari kernel xotirasi va tmpfs'ni ham hisoblaydi (masalan memory-backed `emptyDir`).

## Production'da

Kuzatish: `memory.events` (`oom_kill` o'sishi sababni aniq ko'rsatadi, `max` yuqori bo'lsa bosim bor), `memory.stat` (`anon` va `file` nisbati, `inactive_file`), `memory.current` va working set (current minus `inactive_file`), `memory.pressure` (`some avg10 > 0` ilova sekinlashayotganini `OOMKilled` dan oldin bildiradi). v1 mashinalarda: `memory.failcnt`, `memory.max_usage_in_bytes`, `memory.oom_control`. Jurnal: `dmesg -T | grep -E 'Memory cgroup out of memory|oom-kill'` qaysi cgroup (`oom_memcg=`) va qaysi jarayon (`Killed process`) ekanini beradi; `anon-rss` va `file-rss` farqi xotira sizishi (anon) yoki kesh/mmap (file) ekanini ko'rsatadi.

Node.js: `--max-old-space-size` ni limitdan past qo'ying, `process.constrainedMemory()` va `process.memoryUsage()` ni metrikaga yuboring, `Buffer`/native xotirani ham hisobga oling. Kubernetes: memory `request` va `limit` ni teng qilish xotira uchun qulay (xotira siqilmaydi); `OOMKilled` + `Exit Code 137` ni qidirish uchun `kubectl describe pod`, node jurnalida `oom_memcg`. Kubernetes hujjati ta'kidlaganidek, memory limit reaktiv: jarayon darhol emas, kernel bosimni sezgandagina o'ldiriladi.

## Xulosa

- Memory cgroup anon, page cache va kernel xotirasini bitta hisobga yig'adi; cgroup'dagi OOM faqat shu cgroup ichidan qurbon tanlaydi (`Memory cgroup out of memory`, chiqish kodi 137), host'dagi bo'sh xotira ahamiyatsiz.
- `memory.max` qattiq chegara (reclaim, so'ng OOM), `memory.high` yumshoq (throttling, hech qachon OOM yo'q), `memory.low`/`min` himoya. v1'da bunga `limit_in_bytes`, `soft_limit_in_bytes` va `failcnt`/`oom_control` mos.
- Page cache hisobga kiradi, lekin qaytariladi: 200 MB fayl yozish 64 MB cgroup'ni o'ldirmaydi. Tashxis uchun working set va `memory.events` (`max`, `oom_kill`), PSI `memory.pressure` ni ishlating.
- V8'ning default heap limiti kichik cgroup chegarasidan baland qoladi (bu yerda 259 MB vs 64 MB): `--max-old-space-size` ni limitdan past qo'ying.
- `memory.oom.group=1` cgroup'ni bo'linmas qiladi, `memory.high` ni monitorsiz ishlatmang.
