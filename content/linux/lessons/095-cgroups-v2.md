---
n: 95
slug: cgroups-v2
title: "cgroups v2: ierarxiya va controller'lar"
summary: "cgroup - jarayonlarni daraxtga joylab, har tugun uchun CPU, xotira, I/O va jarayon soni chegaralarini beradigan kernel mexanizmi. Dars v1 va v2 farqini, yagona ierarxiyani, cgroup.controllers va cgroup.subtree_control orqali controller'larni pastga taqsimlashni, 'no internal process' qoidasini, cgroup.events, cgroup.freeze, cgroup.kill va per-cgroup PSI fayllarini real tizimda (hybrid rejim) ko'rsatadi. Weight, limit va protection modellari tushuntiriladi. Laboratoriyada controller qoidalari, cpu.max throttling va /proc/self/cgroup tahlili yoziladi."
duration: 60
sources:
  - id: k-cgroup-v2
    note: "Yagona ierarxiya, controller'larni yoqish (cgroup.subtree_control), top-down va no internal process qoidalari, weight/limit/protection modellari, cpu.weight (1-10000, default 100), cpu.max, cgroup.kill, cgroup.events"
  - id: man-cgroups
    note: "cgroup v1 va v2 farqlari, hybrid rejim, /proc/<pid>/cgroup formati, cgroup namespace"
  - id: man-systemd-cgls
    note: "systemd'ning cgroup daraxtini ko'rsatishi (systemd-cgls)"
quiz:
  - q: "Kubernetes node'da `cat /proc/<pid>/cgroup` bitta `0::/kubepods.slice/kubepods-burstable.slice/pod1/cri-containerd-abc.scope` qator beradi. Bu qanday cgroup rejimi va xotira chegarasi qayerda?"
    options:
      - "cgroup v1: har controller o'z ierarxiyasida, chegara `memory` katalogida"
      - "Hybrid rejim: `0::` qatori v1, chegara esa ikkala ierarxiyaga yoziladi"
      - "cgroup v2: yagona ierarxiya, chegara esa shu yo'ldagi `memory.max` faylida"
      - "cgroup qo'llanmagan: `0::` jarayon root cgroup'da ekanini bildiradi"
    answer: 2
    explain: "v2'da `/proc/<pid>/cgroup` faqat `0::<yo'l>` qatorini beradi, chunki hamma controller bitta daraxtda. Xotira chegarasi `/sys/fs/cgroup/<yo'l>/memory.max`. v1 yoki hybrid rejimda esa har controller uchun `4:memory:/...` kabi alohida qator bo'ladi."
  - q: "Siz `/sys/fs/cgroup/svc` ichida `api` va `worker` bolalarini yaratdingiz va `svc` ga bir jarayonni qo'shdingiz. Endi `echo +memory > /sys/fs/cgroup/svc/cgroup.subtree_control` `Device or resource busy` beradi. Sabab?"
    options:
      - "Yadroda memory controller yoqilmagan, shuning uchun uni bolalarga berib bo'lmaydi"
      - "`svc` da jarayon bor: u holda controller'ni bolalarga taqsimlab bo'lmaydi"
      - "Bolalar cgroup'lari allaqachon yaratilgan, controller ulardan oldin yoqilishi shart"
      - "`subtree_control` ga yozishdan oldin `svc` dagi jarayonni freeze qilish kerak"
    answer: 1
    explain: "Root bo'lmagan cgroup o'z jarayonlari bo'lsa, domain controller'larni bolalariga taqsimlay olmaydi: aks holda bolalar ota ichidagi jarayonlar bilan raqobatlashardi. Yechim: jarayonlarni bolalar cgroup'iga ko'chirib, keyin controller'ni yoqish. Controller yo'q bo'lsa xato `ENOENT` bo'lardi."
  - q: "Ikki konteyner bir xil ota cgroup ostida: `api` uchun `cpu.weight=200`, `worker` uchun `cpu.weight=100`. CPU to'liq band bo'lganda taqsimot qanday, `worker` o'chiq (bo'sh) bo'lsa-chi?"
    options:
      - "CPU band paytda 2:1, `worker` bo'sh bo'lsa esa `api` CPU'ning hammasini oladi"
      - "`api` 200 ms, `worker` 100 ms qat'iy chegara oladi, bo'sh vaqt ishlatilmay qoladi"
      - "Doim 2:1 saqlanadi: `worker` bo'sh bo'lsa ham `api` uchdan ikkidan oshmaydi"
      - "`api` to'liq ustuvor: `worker` faqat `api` uxlagan paytlarda CPU vaqtini oladi"
    answer: 0
    explain: "Weight - proportional model: faqat faol bolalar ishtirok etadi va ulushlar nisbatiga ko'ra taqsimlanadi, bo'sh resurs yo'qolmaydi. Qat'iy chegara (`cpu.max`) esa boshqa mexanizm: u limit modeli. Weight diapazoni 1-10000, default 100."
  - q: "Pod `cpu.max` `50000 100000` bilan ishga tushgan. Ichida 4 oqimli Node.js worker pool CPU'ni to'liq yuklaydi. Node 100 ms davrida qancha CPU vaqti oladi va nima ko'rinadi?"
    options:
      - "To'rt yadroda 100 ms to'liq ishlaydi, chunki quota har yadroga alohida beriladi"
      - "Har oqim doimiy tezlikda silliq sekinlashadi va throttling umuman qayd etilmaydi"
      - "Bitta yadroga qadaladi va 100 ms davomida to'xtovsiz ishlab, latency tekis qoladi"
      - "50 ms CPU vaqti tez sarflanib, davr oxirigacha throttle bo'ladi, latency sakraydi"
    answer: 3
    explain: "cpu.max quota ishlatilgan CPU vaqtini sanaydi: 4 oqim parallel ishlasa 50 ms quota 12.5 ms real vaqtda tugaydi, qolgan 87.5 ms cgroup to'xtatiladi. Silliq sekinlashish emas, ketma-ket ishlash va to'xtash. `cpu.stat` dagi `nr_throttled` va `throttled_usec` shuni ko'rsatadi."
  - q: "`ls /sys/fs/cgroup/svc/api` ichida `memory.max` yo'q, lekin `cgroup.procs` bor. `memory` controller yadroda mavjud. Eng ehtimolli sabab?"
    options:
      - "`svc` cgroup'ining `cgroup.subtree_control` faylida `memory` hali yoqilmagan"
      - "`api` cgroup root huquqisiz yaratilgan, shuning uchun unga memory fayli berilmagan"
      - "`memory.max` faqat root cgroup'da bo'ladi, bolalarda `memory.current` yetarli"
      - "`memory.*` fayllari `api` ga birinchi jarayon yozilgach kernel tomonidan yaratiladi"
    answer: 0
    explain: "Controller interfeys fayllari bolada ota controller'ni yoqqanda yaratiladi: ular `cgroup.` bilan boshlanmaydigan fayllar ota tomonidan egalik qilinadi. `cgroup.subtree_control` ga `+memory` yozilmaguncha bolada `memory.*` fayllari yo'q. `cgroup.controllers` ham bolada bo'sh bo'ladi."
  - q: "Konteyner ichida `process.constrainedMemory()` 14338265088 (13.4 GiB atrofida), `os.totalmem()` esa 16868548608 qaytardi. Qaysi qiymat ilovaning haqiqiy xotira chegarasi, va nima uchun ikki xil?"
    options:
      - "`totalmem()`: u cgroup chegarasini hisobga oladi, ikkinchisi faqat V8 heap'ini"
      - "Ikkalasi ham chegara: farq faqat o'lchov paytidagi band kesh hajmidan kelib chiqadi"
      - "`constrainedMemory()`: u cgroup limiti, `totalmem()` esa butun host xotirasi"
      - "`totalmem()` chegarani swap bilan qo'shib beradi, `constrainedMemory()` swap'siz"
    answer: 2
    explain: "`/proc/meminfo` konteynerda host qiymatini ko'rsatadi (cgroup uni cheklamaydi), shuning uchun `os.totalmem()` chegarani bilmaydi. `process.constrainedMemory()` cgroup'ning limit faylini o'qiydi. Heap hajmini va kesh o'lchamini hisoblaganda shu qiymatni ishlating."
task:
  title: "/proc/self/cgroup dan chegara fayli yo'li"
  prompt: |
    `cgroupInfo(text)` va `limitFile(info, controller)` funksiyalarini yozing.

    `cgroupInfo` `/proc/<pid>/cgroup` matnini tahlil qiladi va `{ mode, v2Path, v1 }` qaytaradi:
    - `0::<yo'l>` qatori cgroup v2 yo'li (`v2Path`);
    - `<raqam>:<controllerlar>:<yo'l>` (raqam 0 emas) v1 qatori: vergul bilan ajratilgan har controller uchun `v1[controller] = yo'l` (masalan `cpu,cpuacct` ikkala nom uchun). `name=systemd` kabi nomli ierarxiyalar ham shu tartibda, nomi bilan saqlanadi;
    - `mode`: faqat `0::` qatori bo'lsa `"v2"`, faqat v1 qatorlari bo'lsa `"v1"`, ikkalasi ham bo'lsa `"hybrid"`.

    `limitFile(info, controller)` shu controller chegarasi yoziladigan fayl yo'lini qaytaradi. Faqat `"memory"` va `"cpu"` qo'llab-quvvatlanadi. Agar `v1[controller]` bor bo'lsa v1 fayli: xotira uchun `/sys/fs/cgroup/memory<yo'l>/memory.limit_in_bytes`, CPU uchun `/sys/fs/cgroup/cpu<yo'l>/cpu.cfs_quota_us`. Aks holda `mode === "v2"` bo'lsa v2 fayli: `/sys/fs/cgroup<yo'l>/memory.max` yoki `/sys/fs/cgroup<yo'l>/cpu.max` (yo'l `/` bo'lsa `/sys/fs/cgroup/memory.max`, qo'shaloq slash'siz). Boshqa hollarda `undefined`.
  lang: ts
  starter: |
    type Info = { mode: "v1" | "v2" | "hybrid"; v2Path?: string; v1: Record<string, string> };

    function cgroupInfo(text: string): Info {
      const v1: Record<string, string> = {};
      let v2Path: string | undefined;
      for (const line of text.split("\n").filter(Boolean)) {
        const [id, ctrls, ...rest] = line.split(":");
        const path = rest.join(":");
        // TODO: id === "0" bo'lsa v2Path, aks holda har controller uchun v1[nom] = path
      }
      // TODO: mode ni aniqlang
      return { mode: "v1", v2Path, v1 };
    }

    function limitFile(info: Info, controller: "memory" | "cpu"): string | undefined {
      // TODO
      return undefined;
    }

    const hybrid = `9:name=systemd:/
    8:pids:/process_api/cc-shell
    4:memory:/process_api/l95-sess/job
    2:cpuacct:/
    1:cpu:/
    0::/`;
    const info = cgroupInfo(hybrid);
    console.log(info.mode, limitFile(info, "memory"));
  solution: |
    type Info = { mode: "v1" | "v2" | "hybrid"; v2Path?: string; v1: Record<string, string> };

    function cgroupInfo(text: string): Info {
      const v1: Record<string, string> = {};
      let v2Path: string | undefined;
      for (const line of text.split("\n").filter(Boolean)) {
        const [id, ctrls, ...rest] = line.trim().split(":");
        const path = rest.join(":");
        if (id === "0") v2Path = path;
        else for (const c of ctrls.split(",")) v1[c] = path;
      }
      const hasV1 = Object.keys(v1).length > 0;
      const mode = v2Path !== undefined && hasV1 ? "hybrid" : v2Path !== undefined ? "v2" : "v1";
      return { mode, v2Path, v1 };
    }

    function limitFile(info: Info, controller: "memory" | "cpu"): string | undefined {
      const p1 = info.v1[controller];
      if (p1 !== undefined) {
        const file = controller === "memory" ? "memory.limit_in_bytes" : "cpu.cfs_quota_us";
        return `/sys/fs/cgroup/${controller}${p1 === "/" ? "" : p1}/${file}`;
      }
      if (info.mode === "v2") {
        const file = controller === "memory" ? "memory.max" : "cpu.max";
        return `/sys/fs/cgroup${info.v2Path === "/" ? "" : info.v2Path}/${file}`;
      }
      return undefined;
    }

    const hybrid = `9:name=systemd:/
    8:pids:/process_api/cc-shell
    4:memory:/process_api/l95-sess/job
    2:cpuacct:/
    1:cpu:/
    0::/`;
    const info = cgroupInfo(hybrid);
    console.log(info.mode, limitFile(info, "memory"));
  solutionNotes: |
    - v2'da hamma controller bitta `0::` qatorida, v1'da har controller (yoki `cpu,cpuacct` kabi juftlik) o'z ierarxiyasi va yo'liga ega. Hybrid rejim ikkalasini bir vaqtda ko'rsatadi; bu mashinada memory v1'da, `unified` esa nomsiz v2.
    - Yo'l `/` bo'lsa, `/sys/fs/cgroup/memory/` kabi qo'sh slash chiqmasligi uchun yo'lni alohida qayta ishlaymiz.
    - `limitFile` avval v1'ni tekshiradi: hybrid rejimda controller v1'ga bog'langan bo'lsa, v2 (`unified`) uni ko'rmaydi. Faqat controller v1'da yo'q va tizim sof v2 bo'lsagina `memory.max` yoziladi.
    - Qator ichida `:` yo'lning o'zida bo'lishi mumkin (`rest.join(":")`), shuning uchun faqat birinchi ikki maydon ajratiladi.
  checklist:
    - "`0::` qatori v2Path, qolganlari v1 controller yo'llari"
    - "`cpu,cpuacct` kabi juftlik har bir controller nomi bilan saqlanadi"
    - "mode: faqat v2, faqat v1 yoki hybrid"
    - "Yo'l `/` bo'lganda qo'sh slash chiqmaydi"
    - "Qo'llab-quvvatlanmagan holatda `undefined`"
---

## Muammo

Pod `OOMKilled` bilan qayta ishga tushdi, lekin `kubectl top` va Node'ning `process.memoryUsage().rss` limitdan ancha past ko'rsatgan edi. Boshqa holat: `docker stats` konteyner uchun 512 MB limit ko'rsatadi, ichkarida esa `free -m` 16 GB host xotirasini beradi va `os.totalmem()` ham shuni qaytaradi: ilova kesh hajmini noto'g'ri hisoblab, limitga urilib o'ladi. Uchinchi: bir konteyner CPU'ni yeb qo'yib, qo'shni konteynerlar latency'sini ikki baravar oshirdi, chunki ularning CPU ulushi hech qanday belgilanmagan edi.

Bu hodisalarning hammasi jarayonlar guruhi uchun resurs hisobi va chegaralari kerakligini bildiradi. Namespace (92-93-darslar) nimani **ko'rishni** belgilaydi, **cgroup** (control group) esa qancha **ishlatishni** va kim qancha oladi. Konteyner shu ikkisining yig'indisi. Bu darsda cgroup daraxtining tuzilishi, controller'larni yoqish qoidalari va asosiy fayllarni ko'ramiz; xotira cgroup'i alohida (96-dars), konteynerni qo'lda yig'ish esa 97-darsda.

## Asosiy g'oya

**cgroup** - jarayonlarni ierarxik guruhlarga ajratib, har guruh uchun resurslarni hisoblash va cheklash mexanizmi. Kernel'da u `cgroup` fayl tizimi (`cgroup2`) orqali ko'rsatiladi: katalog yaratish guruh yaratadi, katalog ichidagi fayllar interfeys. Kernel konsepsiyasi oddiy:

- cgroup'lar daraxt tashkil qiladi; har jarayon har ierarxiyada aynan bitta cgroup'da turadi (v2'da ierarxiya bitta, demak jarayon ham bitta cgroup'da).
- **Controller** (subsystem) bitta turdagi resursni boshqaradi: `cpu`, `memory`, `io`, `pids`, `cpuset`, `hugetlb` va boshqalar.
- Controller daraxtning aniq qismlarida yoqiladi va bolalarga resursni taqsimlaydi.

### v1 va v2

cgroup v1'da har controller (yoki bir nechtasi) o'z mustaqil ierarxiyasiga ega edi: `cpu` daraxti, `memory` daraxti, `pids` daraxti alohida. Bitta jarayon har daraxtda boshqa joyda turishi mumkin; bu `/proc/<pid>/cgroup` ichida har controller uchun qator berardi. Natija: controller'lar bir-biri bilan muvofiqlashmaydi (masalan, xotira reclaim'i va I/O writeback'ni bog'lab bo'lmaydi) va boshqarish murakkab.

cgroup v2 **yagona ierarxiya**: bitta daraxt, hamma controller shu daraxtda. Jarayon bitta cgroup'da, controller'lar daraxtning har tugunida yoqiladi yoki yoqilmaydi. Zamonaviy distributivlar v2 ni default qilgan, Kubernetes ham v2 ni qo'llab-quvvatlaydi; v1 eski. Bu mashina **hybrid**: `memory`, `cpu`, `pids` v1 ierarxiyalarida (`/sys/fs/cgroup/<controller>`), v2 esa `/sys/fs/cgroup/unified` da, unda faqat `hugetlb` controller bor. Shuning uchun quyida v2 mexanikasi shu yerda, xotira va CPU bilan real tajribalar esa v1'da ko'rsatiladi (96, 99-darslar); farqni har joyda aytamiz. Fayl nomlari ham farq qiladi: xotira chegarasi v1'da `memory.limit_in_bytes`, v2'da `memory.max`; CPU kvotasi v1'da `cpu.cfs_quota_us` va `cpu.cfs_period_us`, v2'da bitta `cpu.max` (`$MAX $PERIOD`); CPU ulushi v1'da `cpu.shares`, v2'da `cpu.weight`.

```mermaid
flowchart TB
    R["/ (root cgroup)"] --> S["system.slice"]
    R --> K["kubepods.slice"]
    K --> B["kubepods-burstable.slice"]
    B --> P["pod-1"]
    P --> C1["container api (memory.max, cpu.max)"]
    P --> C2["container sidecar"]
    R --> U["user.slice"]
```

### Controller'larni taqsimlash

Har cgroup'da uchta asosiy fayl bor:

- `cgroup.controllers`: shu cgroup uchun mavjud controller'lar (ota yoqqanlari).
- `cgroup.subtree_control`: bu cgroup o'z bolalariga taqsimlaydigan controller'lar. `echo "+cpu +memory" > cgroup.subtree_control` bilan yoqiladi.
- `cgroup.procs`: bu cgroup'dagi jarayonlar (PID'lar); PID yozish jarayonni ko'chiradi.

Qoida (kernel hujjati): "Controller interfeys fayllari bolalar uchun ota tomonidan egalik qilinadi". Ota `+memory` ni yoqsa, bolalarda `memory.max`, `memory.high`, `memory.current` fayllari paydo bo'ladi. Ota yoqmasa, bolada bu fayllar yo'q. Bu **top-down constraint**: controller yoqish uchun ota ham uni yoqqan bo'lishi kerak, va bolalarda yoqilgan controller'ni otadan o'chirib bo'lmaydi.

### No internal process

Ikkinchi muhim qoida: root bo'lmagan cgroup o'z jarayonlariga ega bo'lsa, u domain controller'larni bolalariga taqsimlay olmaydi. Boshqacha aytganda, jarayonlar faqat daraxtning bargida turadi. Sabab: agar ota ichida jarayon bo'lsa va bolalar ham bo'lsa, ota jarayonlari bolalar bilan qanday ulushda raqobatlashishi aniq emas edi. Root istisno: unda kernel jarayonlari va hisobsiz xotira bor.

## Chuqurroq: resurs modellari va yordamchi fayllar

### Taqsimot modellari

Kernel hujjati to'rt taqsimot modelini sanaydi (weights, limits, protections, allocations); amalda birinchi uchtasi ko'p uchraydi:

| Model | Ma'nosi | Misol |
|---|---|---|
| **Weight** | faol bolalar orasida nisbat bo'yicha taqsimlash; work-conserving | `cpu.weight` (1-10000, default 100) |
| **Limit** | bola bu miqdordan oshmaydi; limitlar yig'indisi otanikidan oshishi (overcommit) mumkin | `cpu.max`, `memory.max`, `io.max`, `pids.max` |
| **Protection** | ota ostidagi mablag' shu miqdorgacha himoyalanadi (best effort yoki hard) | `memory.low`, `memory.min` |

Weight'ning mohiyati: bo'sh resurs yo'qolmaydi. `api` weight 200, `worker` weight 100 bo'lsa, ikkalasi band bo'lganda 2:1 oladi; `worker` bo'sh bo'lsa `api` hammasini oladi. Limit esa qat'iy: `cpu.max` formati `$MAX $PERIOD` (default `max 100000`), ya'ni `$PERIOD` mikrosekundlik davrda `$MAX` mikrosekund CPU vaqti. Quota ishlatilgan CPU vaqtini sanaydi, shuning uchun ko'p oqimli dastur kvotani real vaqtdan tezroq sarflaydi va qolgan davr to'xtatiladi (throttling; 99-darsda to'liq).

### Yordamchi fayllar

- `cgroup.events`: `populated` (cgroup yoki bolalarida jarayon bor) va `frozen` maydonlari. Fayl o'zgarganda `inotify` yoki `poll` bilan kuzatish mumkin: runtime shu bilan konteyner tugaganini biladi.
- `cgroup.freeze`: `1` yozilsa, hamma jarayon muzlatiladi (signal'larsiz, jarayonga bilinmay).
- `cgroup.kill` (Linux 5.14): `1` yozilsa, cgroup va avlod cgroup'lardagi hamma jarayon `SIGKILL` oladi, parallel `fork` bilan ham to'g'ri ishlaydi. Eski usul (PID'larni o'qib `kill` qilish) poyga holatiga ega edi.
- `cgroup.max.depth`, `cgroup.max.descendants`: daraxt chuqurligi va soni cheklovi.
- `cgroup.pressure`, `cpu.pressure`, `memory.pressure`, `io.pressure`: PSI (pressure stall information) har cgroup uchun: `some`/`full` vaqt ulushlari. Resurs yetishmasligining eng aniq signali (96-darsda xotira uchun).
- `cgroup.type`: `domain` (default) yoki `threaded` (bitta jarayonning oqimlarini turli cgroup'larga ajratish uchun).

### cgroup namespace va delegation

**cgroup namespace** (92-darsdagi sakkizinchi tur) jarayonga cgroup daraxtini namespace yaratilgan nuqtadan boshlab ko'rsatadi: `/proc/self/cgroup` ichida yo'l `/` dan boshlanadi. Konteyner o'z yo'li va host orqali boshqa konteynerlar yo'lini ko'rmaydi. Delegation: root cgroup'ni boshqarish huquqini oddiy foydalanuvchiga berish, ya'ni uning katalogini `chown` qilish va `cgroup.procs`, `cgroup.subtree_control` ga yozish ruxsatini berish; rootless konteynerlar (94-dars) shu orqali resurs chegarasi qo'yadi. Hamma cgroup'ni systemd boshqaradigan tizimlarda daraxtni boshqa vosita bilan ham yozish ziddiyat tug'diradi: systemd o'zini daraxt egasi deb biladi (101-102-darslar).

## Misol: real v2 daraxti va controller qoidalari

Real v2 hierarchy'da (`/sys/fs/cgroup/unified`) ikki bola yaratamiz, bittasiga jarayon qo'shamiz, `events`, `freeze`, `kill` ni sinaymiz:

```bash
cd /sys/fs/cgroup/unified
mkdir -p l95/api l95/worker
cat l95/api/cgroup.events
sleep 300 & echo $! > l95/api/cgroup.procs
grep '^0::' /proc/$!/cgroup
cat l95/api/cgroup.events
rmdir l95/api
echo 1 > l95/api/cgroup.freeze; cat l95/api/cgroup.events
echo 0 > l95/api/cgroup.freeze
echo 1 > l95/api/cgroup.kill; cat l95/api/cgroup.events
```

```text
populated 0
frozen 0
0::/l95/api
populated 1
frozen 0
rmdir: failed to remove 'l95/api': Device or resource busy
populated 1
frozen 1
populated 0
frozen 0
```

`mkdir` yangi cgroup yaratdi (ichida `cgroup.*`, `cpu.stat`, `*.pressure` fayllari). Jarayon qo'shilganda `populated 1`, `/proc/<pid>/cgroup` esa `0::/l95/api` ko'rsatadi. Bo'sh bo'lmagan cgroup'ni `rmdir` qilib bo'lmaydi (`EBUSY`). `cgroup.freeze` muzlatdi (`frozen 1`), Muzlatishni qaytarib, `cgroup.kill` ga `1` yozdik: jarayon `SIGKILL` oldi va `populated 0` bo'ldi. Endi controller qoidalari. Root'da `hugetlb` ni yoqib (tajribadan keyin qaytardik), `l95` va `api` ni sinaymiz:

```bash
echo +hugetlb > cgroup.subtree_control
mkdir -p l95/api
echo +hugetlb > l95/cgroup.subtree_control
echo "l95/api controllers: $(cat l95/api/cgroup.controllers)"
sleep 60 & echo $! > l95/api/cgroup.procs
echo +hugetlb > l95/api/cgroup.subtree_control
echo $! > l95/cgroup.procs
echo +memory > cgroup.subtree_control
```

```text
l95/api controllers: hugetlb
echo: write error: Device or resource busy
echo: write error: Device or resource busy
echo: write error: No such file or directory
```

Birinchi qator: `l95` `hugetlb` ni yoqqani uchun `api` da controller mavjud. Keyin `api` ichida jarayon turgani sababli, u bolalariga `hugetlb` ni taqsimlashni yoqolmadi (`EBUSY`): no internal process. Ikkinchi `EBUSY`: `l95` da `subtree_control` yoqilgani uchun unga jarayon ko'chirib bo'lmaydi. Oxirgi buyruq root'da `memory` ni yoqishga urinadi, lekin bu mashinada memory v1 ierarxiyaga bog'langan, `cgroup.controllers` da yo'q (`ENOENT`). (Chiqishdagi bash qator raqamlari olib tashlangan.) Endi cgroup namespace ichida jarayon o'z yo'lini qanday ko'radi:

```bash
echo $$ > l95/api/cgroup.procs
grep '^0::' /proc/self/cgroup
unshare --cgroup bash -c 'grep "^0::" /proc/self/cgroup'
```

```text
0::/l95/api
0::/
```

Namespace ichida jarayon o'z cgroup'ini `/` deb ko'radi: runtime konteynerga host daraxtining qolgan qismini ko'rsatmaydi. Endi controller qoidalarini modelda qayta yozamiz: daraxt, `subtree_control`, jarayonlar va ikki qoida (top-down, no internal process).

```os run
type Cg = { path: string; avail: Set<string>; sub: Set<string>; procs: Set<number> };
const tree = new Map<string, Cg>();
const parentOf = (p: string) => (p.lastIndexOf("/") <= 0 ? "/" : p.slice(0, p.lastIndexOf("/")));
tree.set("/", { path: "/", avail: new Set(["cpu", "memory", "io", "pids"]), sub: new Set(), procs: new Set([1]) });
function mkdir(path: string) {
  const par = tree.get(parentOf(path))!;
  tree.set(path, { path, avail: new Set(par.sub), sub: new Set(), procs: new Set() });
}
function enable(path: string, ctrl: string) {
  const cg = tree.get(path)!;
  const cmd = `echo +${ctrl} > ${path === "/" ? "" : path}/cgroup.subtree_control`;
  if (!cg.avail.has(ctrl)) return `${cmd}  -> ENOENT`;
  if (path !== "/" && cg.procs.size > 0) return `${cmd}  -> EBUSY (cgroup'da jarayon bor)`;
  cg.sub.add(ctrl);
  for (const c of tree.values()) if (parentOf(c.path) === path && c.path !== path) c.avail.add(ctrl);
  return `${cmd}  -> ok`;
}
function move(pid: number, path: string) {
  const cg = tree.get(path)!;
  const cmd = `echo ${pid} > ${path === "/" ? "" : path}/cgroup.procs`;
  if (path !== "/" && cg.sub.size > 0) return `${cmd}  -> EBUSY (subtree_control yoqilgan)`;
  for (const c of tree.values()) c.procs.delete(pid);
  cg.procs.add(pid);
  return `${cmd}  -> ok`;
}
const log = (s: string) => console.log(s);
log(enable("/", "memory"));
mkdir("/svc"); mkdir("/svc/api"); mkdir("/svc/worker");
log(`/svc/api controllers: [${[...tree.get("/svc/api")!.avail]}] (svc hali yoqmagan)`);
log(move(100, "/svc"));
log(enable("/svc", "memory") + "  (100 jarayon svc ichida)");
log(move(100, "/svc/api"));
log(enable("/svc", "memory"));
log(`/svc/api controllers: [${[...tree.get("/svc/api")!.avail]}] -> memory.max shu cgroup'da paydo bo'ladi`);
log(move(101, "/svc"));
log(enable("/svc/api", "memory") + "  (api da jarayon bor)");
```

```text
echo +memory > /cgroup.subtree_control  -> ok
/svc/api controllers: [] (svc hali yoqmagan)
echo 100 > /svc/cgroup.procs  -> ok
echo +memory > /svc/cgroup.subtree_control  -> EBUSY (cgroup'da jarayon bor)  (100 jarayon svc ichida)
echo 100 > /svc/api/cgroup.procs  -> ok
echo +memory > /svc/cgroup.subtree_control  -> ok
/svc/api controllers: [memory] -> memory.max shu cgroup'da paydo bo'ladi
echo 101 > /svc/cgroup.procs  -> EBUSY (subtree_control yoqilgan)
echo +memory > /svc/api/cgroup.subtree_control  -> EBUSY (cgroup'da jarayon bor)  (api da jarayon bor)
```

Model real tajribadagi uchta natijani qaytaradi: ota yoqmaguncha bolada controller yo'q, jarayoni bor cgroup controller taqsimlay olmaydi, `subtree_control` yoqilgan cgroup jarayon qabul qilmaydi. Hujjat yo'riqnomasi shundan: avval jarayonlarni bolalarga ko'chirish, keyin controller'ni yoqish. Endi `cpu.max` ni scheduler modelida ko'ramiz: `api` cgroup'iga 100 ms davrda 20 ms quota, `worker` cheklovsiz, bitta CPU:

```os run
const res = os.sched.run(
  [
    { name: "api", arrival: 0, burst: 300, cgroup: "l95-api" },
    { name: "worker", arrival: 0, burst: 300 },
  ],
  "cfs",
  { cgroups: { "l95-api": { quota: 20, period: 100 } }, cpus: 1 },
);
res.gantt({ scale: 10, to: 600 });
res.table(["arrival", "start", "finish", "cpu", "throttled"]);
console.log("cpu.stat:", JSON.stringify(res.cgroups["l95-api"]));
```

```text
api    |..#.xxxxxx##xxxxxxxx##xxxxxxxx##xxxxxxxx##xxxxxxxx##xxxxxxxx
worker |##.#######..########..########..######
       +------------------------------------------------------------
        0                                                        600  ms (1 belgi = 10 ms)
 arrival | start | finish | cpu | throttled
---------+-------+--------+-----+-----------
 0       | 0     | 1420   | 300 | 1102
 0       | 3     | 380    | 300 | 0
cpu.stat: {"nr_periods":14,"nr_throttled":14,"throttled_time":1102}
```

Gantt'da `#` ishlash, `x` throttled. `api` har 100 ms davrning boshida 20 ms ishlaydi va qolgan 80 ms to'xtatiladi; `worker` bu bo'shliqlarni to'ldiradi va 380 ms da tugaydi. `api` 300 ms CPU'ni 1420 ms da oladi: 15 ta davr kerak (har birida 20 ms), oxirgisi 1400 ms da boshlanib 1420 ms da tugaydi, shuning uchun uning oxirida throttling kutilmaydi. Natija: 20% quota 300 ms ishni deyarli 5 barobar cho'zadi. `cpu.stat` ning `nr_periods`, `nr_throttled` va `throttled_time` ustunlari real `cpu.stat` fayli bilan bir xil nomli (model soddalashtirilgan: birliklari ms). Real Linux v2'da `cpu.stat` mikrosekundlarda (`throttled_usec`) va `nr_bursts` kabi qo'shimcha maydonlarni beradi.

### Mashq: cgroup yo'lidan chegara fayli

Node.js yoki monitoring agenti o'z cgroup'ini `/proc/self/cgroup` dan topadi. Funksiyalarni to'ldiring.

```os run
type Info = { mode: "v1" | "v2" | "hybrid"; v2Path?: string; v1: Record<string, string> };

function cgroupInfo(text: string): Info {
  const v1: Record<string, string> = {};
  let v2Path: string | undefined;
  for (const line of text.split("\n").filter(Boolean)) {
    const [id, ctrls, ...rest] = line.split(":");
    const path = rest.join(":");
    // TODO: id === "0" bo'lsa v2Path, aks holda har controller uchun v1[nom] = path
  }
  // TODO: mode ni aniqlang
  return { mode: "v1", v2Path, v1 };
}

function limitFile(info: Info, controller: "memory" | "cpu"): string | undefined {
  // TODO
  return undefined;
}

const hybrid = `9:name=systemd:/
8:pids:/process_api/cc-shell
4:memory:/process_api/l95-sess/job
2:cpuacct:/
1:cpu:/
0::/`;
const info = cgroupInfo(hybrid);
console.log(info.mode, limitFile(info, "memory"));
```

```os test
const pure = "0::/kubepods.slice/kubepods-burstable.slice/pod1/cri-containerd-abc.scope";
const v1only = "11:cpu,cpuacct:/docker/abc\n4:memory:/docker/abc\n1:name=systemd:/docker/abc";
check("hybrid: mode va memory v1 fayli", () => { const i = cgroupInfo(hybrid); return i.mode === "hybrid" && limitFile(i, "memory") === "/sys/fs/cgroup/memory/process_api/l95-sess/job/memory.limit_in_bytes"; });
check("sof v2: memory.max shu cgroup yo'lida", () => { const i = cgroupInfo(pure); return i.mode === "v2" && limitFile(i, "memory") === "/sys/fs/cgroup/kubepods.slice/kubepods-burstable.slice/pod1/cri-containerd-abc.scope/memory.max"; });
check("sof v2: cpu.max", () => limitFile(cgroupInfo(pure), "cpu")?.endsWith("/cri-containerd-abc.scope/cpu.max") === true);
check("v1: cpu,cpuacct juftligi ikkala nom uchun, cpu kvota fayli", () => { const i = cgroupInfo(v1only); return i.mode === "v1" && i.v1.cpuacct === "/docker/abc" && limitFile(i, "cpu") === "/sys/fs/cgroup/cpu/docker/abc/cpu.cfs_quota_us"; });
check("root cgroup: qo'sh slash chiqmaydi", () => limitFile(cgroupInfo("0::/"), "memory") === "/sys/fs/cgroup/memory.max");
check("v1'da yo'q controller hybrid'da undefined", () => limitFile(cgroupInfo("2:cpuacct:/\n0::/"), "memory") === undefined);
```

## Qachon qo'llamaslik kerak

cgroup chegarasi har doim yechim emas. CPU `limit` qo'yish (`cpu.max`) ko'p oqimli Node.js worker pool uchun zararli bo'lishi mumkin: throttling latency'da pog'onalar beradi, hatto CPU o'rtacha 30% bo'lsa ham. Ko'p jamoalar CPU `request` (weight) qo'yib, `limit` ni olib tashlaydi, chunki weight work-conserving, limit esa bo'sh CPU bo'lsa ham to'xtatadi (99-dars). Xotira uchun esa aksincha: limit kerak, chunki xotira siqiladigan resurs emas.

Ikkinchi holat: cgroup daraxtini qo'lda boshqarish systemd ishlaydigan tizimda. systemd cgroup daraxtining egasi; `/sys/fs/cgroup` ga to'g'ridan-to'g'ri yozish uning hisobi bilan to'qnashadi va qayta ishga tushirishda yo'qoladi. To'g'ri yo'l: `systemd-run --scope -p MemoryMax=...`, unit fayldagi `MemoryMax=`, `CPUQuota=` yoki cgroup delegation (`Delegate=yes`). Uchinchi: cgroup xavfsizlik chegarasi emas: u faqat resurs hisobi va cheklash, ko'rinish va ruxsatlarni namespace va capability'lar boshqaradi.

## Production'da

Jarayonning cgroup'ini topish: `cat /proc/<pid>/cgroup`; `systemd-cgls` yoki `systemd-cgtop` daraxt va resurs sarfini ko'rsatadi. Konteynerda: `cat /sys/fs/cgroup/memory.max`, `cat /sys/fs/cgroup/cpu.max`, `cat /sys/fs/cgroup/cpu.stat` (v2) yoki `/sys/fs/cgroup/memory/memory.limit_in_bytes` (v1). Node.js ichida `process.constrainedMemory()` cgroup chegarasini qaytaradi: bu mashinada `os.totalmem()` 16868548608, `constrainedMemory()` esa 14338265088 (13.4 GiB atrofida), chunki `/proc/meminfo` host qiymatini beradi, cgroup esa alohida.

Signal'lar: `cpu.stat` ichida `nr_throttled` o'sishi (CPU limiti), `memory.events` ichida `max` va `oom_kill` (96-dars), `cpu.pressure`/`memory.pressure` dagi `some avg10` noldan katta bo'lishi (resurs yetishmasligi). Kubernetes'da pod'ning cgroup yo'li `kubepods.slice/.../<pod>/<container>` ko'rinishida bo'ladi; node'da `systemd-cgls /kubepods.slice` bilan ko'rsa bo'ladi. cgroup versiyasini aniqlash: `stat -fc %T /sys/fs/cgroup` `cgroup2fs` bo'lsa sof v2.

## Xulosa

- cgroup jarayonlarni daraxtga joylab, controller orqali CPU, xotira, I/O va PID'larni hisoblaydi va cheklaydi; namespace esa faqat ko'rinishni belgilaydi.
- v2'da yagona ierarxiya: jarayon bitta cgroup'da, `/proc/<pid>/cgroup` da bitta `0::` qator. v1'da har controller o'z daraxtiga ega (bu mashina hybrid).
- Controller'lar `cgroup.subtree_control` orqali yuqoridan pastga yoqiladi; ota yoqmaguncha bolada interfeys fayllari yo'q (`ENOENT`), jarayoni bor cgroup controller taqsimlay olmaydi (`EBUSY`).
- Uch model: weight (proportional, work-conserving), limit (qat'iy, `cpu.max`), protection (`memory.low`). `cgroup.kill`, `cgroup.freeze`, `cgroup.events` va PSI fayllari boshqaruv va signal beradi.
- Chegarani cgroup fayllaridan o'qing: `/proc/meminfo` va `os.totalmem()` konteynerda host qiymatini ko'rsatadi.
