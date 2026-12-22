---
n: 7
slug: konteyner-nima
title: "Konteyner nima: namespace, cgroup va root filesystem"
summary: "Konteyner kichik virtual mashina emas, balki oddiy Linux jarayoni: namespace'lar uning nimani ko'rishini, cgroup uning qancha resurs ishlatishini, root filesystem esa qaysi fayllarni ko'rishini belgilaydi. Dars Docker 29 bilan haqiqiy konteynerni ochadi: host'dagi PID va ichkaridagi PID 1, namespace inode'lari, cgroup fayllaridagi limitlar, ichkarida ko'rinadigan host'ning 4 CPU va 16 GB xotirasi (`nproc`, `os.cpus()`), default capability va seccomp. Laboratoriyada image qatlamlari ustidagi yoziladigan qatlam ikki konteynerni bir-biridan ajratishi ko'rsatiladi, mashqda esa Docker flag'larini cgroup v2 fayllariga aylantirasiz."
duration: 60
sources:
  - id: man-namespaces
    note: "Namespace turlari (mount, UTS, IPC, PID, network, user, cgroup, time) va har biri qaysi resursni izolyatsiya qilishi"
  - id: man-cgroups
    note: "cgroup ierarxiyasi, controller'lar va v1/v2 farqi"
  - id: k-cgroup-v2
    note: "memory.max, cpu.max, pids.max fayllarining ma'nosi va yozilish qoidalari"
  - id: man-pivot-root
    note: "pivot_root: jarayonning ildiz fayl tizimini almashtirish"
  - id: oci-runtime-spec
    note: "config.json: process, root, mounts, linux.namespaces, linux.resources"
quiz:
  - q: "Node.js servisi `--memory 64m --cpus 0.5` bilan ishga tushgan konteynerda `os.cpus().length` 4 va `os.totalmem()` 16 GB qaytardi. Servis worker pool hajmini shu sonlardan hisoblaydi. Nima bo'lyapti?"
    options:
      - "Docker limit qo'llamagan: cgroup limitlari VM ichida ishlaydi, konteyner esa VM emas"
      - "Limit cgroup'da qo'llangan, lekin `/proc` host'ning sonlarini ko'rsatadi"
      - "Node.js eski qiymatni keshlagan: `--cpus` flag'ini image build paytida ham berish kerak"
      - "Bu Docker Desktop VM'iga xos: Linux server'da konteyner o'ziga berilgan CPU sonini ko'radi"
    answer: 1
    explain: "Namespace faqat nomlar va identifikatorlar (PID, mount, tarmoq, hostname) uchun. CPU soni va umumiy xotira `/proc` orqali host'dan keladi. Haqiqiy limit cgroup'da (`cpu.max`, `memory.max`), uni dastur o'zi o'qishi kerak (`process.constrainedMemory()` kabi). Docker limitni qo'llagan, shuning uchun CPU'ni oshiq ishlatganda throttling bo'ladi."
  - q: "Host'dagi `ps` konteynerning asosiy jarayonini PID 23687 deb ko'rsatadi, `docker exec` ichidagi `ps` esa PID 1. Bu qanday mumkin?"
    options:
      - "Docker har konteynerga alohida kernel beradi, shuning uchun PID'lar mustaqil sanaladi"
      - "Bular ikki jarayon: host'dagisi proxy bo'lib, konteynerdagi PID 1 ga signallarni uzatadi"
      - "Bitta jarayon ikki PID namespace'da ko'rinadi va har birida o'z PID raqamiga ega"
      - "Docker `ps` chiqishidagi raqamni qayta yozadi, kernel esa jarayonni faqat 23687 deb biladi"
    answer: 2
    explain: "Konteyner kernelni host bilan bo'lishadi. Jarayon bitta, uning `NSpid` qatori `23687 1` bo'lib ikkala ko'rinishni ham saqlaydi. Shuning uchun host'dan `kill -9 23687` konteynerni darhol o'ldiradi. Alohida kernel faqat virtual mashinada bo'ladi."
  - q: "Konteyner image'ining `server.js` fayli `docker exec` bilan o'zgartirildi. Xuddi shu image'dan ikkinchi konteyner ishga tushirildi. Ikkinchisi qaysi versiyani ko'radi?"
    options:
      - "O'zgargan versiyani, chunki image qatlamlari konteynerlar o'rtasida umumiy"
      - "Hech birini: Docker fayl image'dan farq qilgani uchun xato beradi"
      - "O'zgargan versiyani, chunki yoziladigan qatlam image'ga qaytib yoziladi"
      - "Asl versiyani: o'zgarish birinchisining yoziladigan qatlamida"
    answer: 3
    explain: "Image qatlamlari o'zgarmas va ko'p konteyner orasida umumiy. Har konteyner o'zining bo'sh yoziladigan qatlamini oladi, o'zgarish (copy-up) faqat shu yerga tushadi. Konteyner o'chirilganda yoziladigan qatlam ham yo'qoladi."
  - q: "Konteynerda `--memory 64m` berilgan. Cgroup v2 hostda qaysi fayl va qiymat bu limitni ifodalaydi?"
    options:
      - "`memory.max` ichida `67108864`"
      - "`memory.max` ichida `64`"
      - "`memory.high` ichida `64m`"
      - "`cpu.max` ichida `67108864 100000`"
    answer: 0
    explain: "Memory limit baytlarda yoziladi: 64 * 1024 * 1024 = 67108864. `memory.high` yumshoq chegara (throttle), `--memory` esa qattiq chegara `memory.max`'ni o'rnatadi. `cpu.max` CPU kvotasi uchun, formati `<quota> <period>`."
  - q: "`docker run --cpus 0.5` bilan to'xtovsiz hisoblaydigan jarayon ishga tushirildi. `docker stats` 50% atrofida CPU ko'rsatdi, `cpu.stat`da `nr_throttled` deyarli `nr_periods`ga teng. Bu qanday o'qiladi?"
    options:
      - "Host band: jarayon boshqa jarayonlar bilan CPU'ni bo'lishib, navbatda kutib qolyapti"
      - "Xotira yetishmayapti: jarayon har davrda sahifalar bo'shashini kutib, to'xtab qolyapti"
      - "Cgroup bergan CPU kvotasi har davrda tugab, jarayon keyingi davrgacha to'xtatib turilyapti"
      - "`--cpus` tavsiya xolos: kernel limitni qo'llamaydi, `nr_throttled` esa ortiqcha so'rovni sanaydi"
    answer: 2
    explain: "`--cpus 0.5` quota 50000, period 100000 mikrosekund degani. Hisoblagich har davrda kvotani tugatadi va qolgan vaqt throttle qilinadi, shuning uchun `nr_throttled` ~ `nr_periods`. Bu cgroup mexanizmi (Linux kursining 35-darsida), xotira yoki host yuklamasi emas."
  - q: "Quyidagilardan qaysi biri konteyner izolyatsiyasining qismi emas, shuning uchun konteyner ichidan host'ga ta'sir qilishi mumkin?"
    options:
      - "Kernelni host bilan bo'lishish: kernel zaifligi yoki `--privileged` chegarani buzadi"
      - "Hostname'ni o'zgartira olish: UTS namespace ichidagi o'zgarish host nomiga ham o'tadi"
      - "Alohida tarmoq interfeysi: konteyner u orqali host'ning tarmoq sozlamalarini o'zgartiradi"
      - "Alohida mount ro'yxati: konteynerda qilingan har mount host'ning ro'yxatida ham paydo bo'ladi"
    answer: 0
    explain: "Namespace va cgroup kernelning o'zida bajariladigan qoidalar. Kernel umumiy bo'lgani uchun uning xatosi yoki `--privileged` (hamma capability, seccomp yo'q, qurilmalar ochiq) chegarani yo'qotadi. Boshqa uchta variant aynan izolyatsiya qilinadigan narsalar."
task:
  title: "Docker flag'larini cgroup v2 fayllariga aylantirish"
  prompt: |
    `cgroupV2(flags)` funksiyasini yozing. U Docker flag'lariga mos uchta cgroup v2 faylining qiymatini qaytaradi:

    - `memory.max`: `memoryMiB` bo'lsa baytlarda qator (`64` MiB -> `"67108864"`), aks holda `"max"`.
    - `cpu.max`: `cpus` bo'lsa `"<quota> <period>"`, bunda `period` doim `100000`, `quota = Math.round(cpus * 100000)`. `cpus` yo'q bo'lsa `"max 100000"`.
    - `pids.max`: `pids` bo'lsa shu son qator sifatida, aks holda `"max"`.

    Starter memory'ni MiB'dan baytga o'girmaydi, `cpu.max`da period'ni tashlab ketadi va `pids`ni e'tiborsiz qoldiradi. Testlar bo'sh flag'larni, kasr `cpus`ni va hamma flag berilgan holni tekshiradi.
  lang: ts
  starter: |
    type Flags = { memoryMiB?: number; cpus?: number; pids?: number };

    // Docker flag'lari -> cgroup v2 fayllari (qiymatlar qator sifatida).
    function cgroupV2(f: Flags): Record<string, string> {
      // TODO: memory.max (bayt), cpu.max ("quota period"), pids.max
      return {
        "memory.max": f.memoryMiB === undefined ? "max" : String(f.memoryMiB),
        "cpu.max": f.cpus === undefined ? "max" : String(Math.round(f.cpus * 100000)),
        "pids.max": "max",
      };
    }

    console.log(cgroupV2({ memoryMiB: 64, cpus: 0.5, pids: 100 }));
    console.log(cgroupV2({}));
  solution: |
    type Flags = { memoryMiB?: number; cpus?: number; pids?: number };

    // Docker flag'lari -> cgroup v2 fayllari (qiymatlar qator sifatida).
    function cgroupV2(f: Flags): Record<string, string> {
      const period = 100000;
      const memory = f.memoryMiB === undefined ? "max" : String(f.memoryMiB * 1024 * 1024);
      const cpu = f.cpus === undefined ? `max ${period}` : `${Math.round(f.cpus * period)} ${period}`;
      const pids = f.pids === undefined ? "max" : String(f.pids);
      return { "memory.max": memory, "cpu.max": cpu, "pids.max": pids };
    }

    console.log(cgroupV2({ memoryMiB: 64, cpus: 0.5, pids: 100 }));
    console.log(cgroupV2({}));
  solutionNotes: |
    - Memory limit baytlarda yoziladi: MiB * 1024 * 1024. `64` ni to'g'ridan-to'g'ri yozish cgroup'ni 64 baytga cheklaydi va jarayon ishga tushmaydi.
    - `cpu.max` ikki sondan iborat: `quota period`. Cheklov yo'q bo'lsa quota o'rniga `max` yoziladi, period esa qoladi (`max 100000`).
    - `Math.round` kerak: `0.3 * 100000` suzuvchi nuqta sababli `30000.000000000004` bo'lishi mumkin, cgroup esa butun son kutadi.
    - Cheklov berilmagan bo'lsa `undefined` tekshiriladi, `0` emas: `pids: 0` haqiqiy qiymat (hech qanday jarayon yaratib bo'lmaydi), `cpus` va `memoryMiB` uchun ham shunday.
  checklist:
    - "Memory MiB'dan baytga o'giriladi"
    - "cpu.max har doim ikki qismdan iborat: quota (yoki max) va period 100000"
    - "pids.max berilgan songa teng, berilmasa max"
    - "Qiymatlar qator sifatida qaytadi, cheklov yo'qligi undefined orqali aniqlanadi"
---

## Muammo

`ingest-api` servisi Docker'da ishga tushgan: `docker run --memory 64m --cpus 0.5`. Dasturchi konteynerga kirib `nproc` yozdi va 4 ni ko'rdi. `free -m` host'ning 16 GB xotirasini ko'rsatdi. Node.js ichida `os.cpus().length` ham 4. Servis worker pool hajmini shu songa qarab tanlaydi, natijada 4 ta worker yarim CPU'ga sig'maydi va har so'rovda throttling boshlanadi. Boshqa kuni `docker stats`dagi PID'ni qidirib host'da `ps aux | grep node` qildi va konteynerdagi jarayonni oddiy host jarayoni sifatida topdi. `kill -9` uni o'ldirdi, `docker ps` esa bir soniyadan keyin konteyner `Exited (137)` ekanini ko'rsatdi.

Bunday xatti-harakat konteyner kichik virtual mashina degan tasavvurga zid. Virtual mashinada alohida kernel, alohida CPU soni va xotira bo'ladi. Bu dars konteyner aslida nima ekanini kernel darajasida ochadi: u nimadan yig'iladi, nima izolyatsiya qilinadi va nima qilinmaydi. Bu bilimsiz `OOMKilled`, CPU throttling, "konteynerdan chiqib ketish" xavfi va image qatlamlari haqidagi keyingi darslarni tushunib bo'lmaydi.

## Asosiy g'oya

Konteyner kernelda alohida obyekt emas. Kernelda "konteyner" degan tushuncha yo'q. Konteyner runtime oddiy Linux jarayonini yaratadi va unga to'rtta narsa qo'shadi:

| Mexanizm | Savol | Kernel vositasi |
|---|---|---|
| Namespace | Jarayon nimani **ko'radi**? | `clone`, `unshare`, `setns` bilan yaratiladigan namespace'lar |
| cgroup | Jarayon qancha resurs **ishlata oladi**? | cgroup fayl tizimi (`memory.max`, `cpu.max`, `pids.max`) |
| Root filesystem | Jarayon qaysi **fayllarni** ko'radi? | mount namespace, `pivot_root`, overlayfs |
| Xavfsizlik filtrlari | Jarayon nima **qila oladi**? | capabilities, seccomp, AppArmor yoki SELinux |

Namespace'lar, cgroup'lar, `pivot_root` va capability'larni Linux kursi batafsil o'rgatgan: namespace'lar 92-darsda, PID va mount namespace hamda `pivot_root` 93-darsda, user namespace 94-darsda, cgroup v2 95-darsda, memory cgroup 96-darsda, konteynerni qo'lda yasash 97-darsda. Bu yerda ularni qaytadan o'rgatmaymiz. Vazifamiz: `docker run` ularni qanday yig'ishini ko'rish va DevOps ishida nima uchun muhimligini tushunish.

### Namespace: ko'rinish

`man 7 namespaces` bo'yicha kernel sakkiz turdagi namespace'ni biladi: mount, UTS (hostname), IPC, PID, network, user, cgroup va time. Har bir tur bitta global resursni "o'raydi": PID namespace jarayon raqamlarini, mount namespace mount ro'yxatini, network namespace tarmoq interfeyslari va marshrutlarini. `docker run` default holatda yangi mount, UTS, IPC, PID va network namespace yaratadi (yangi Docker'da time namespace ham qo'shiladi). Muhim istisno: **user namespace default'da ulashilgan**. Konteyner ichidagi `root` (uid 0) host'dagi root bilan bir xil uid, faqat capability'lar kamaytirilgan.

Jarayon boshqa namespace'dagi narsani ko'ra olmaydi: konteyner ichida `ps` faqat o'z PID namespace'idagi jarayonlarni ko'rsatadi. Lekin namespace "devor" emas, "ko'zoynak": host'dan qaraganda konteyner jarayoni oddiy jarayon, faqat boshqa namespace'larda yashaydi.

### cgroup: miqdor

Namespace jarayon nimani ko'rishini o'zgartiradi, lekin qancha CPU va xotira olishini cheklamaydi. Buni cgroup qiladi: kernel jarayonlarni daraxt tuzilishidagi guruhlarga joylaydi va har guruhga limit yozadi. Docker har konteyner uchun alohida cgroup yaratadi (cgroup v1 hostda `/docker/<id>`) va `--memory`, `--cpus`, `--pids-limit` flag'larini shu guruhdagi fayllarga yozadi. cgroup namespace'dan mustaqil: namespace ko'rinishni, cgroup miqdorni boshqaradi. Shuning uchun `nproc` 4 qaytaradi, lekin 0.5 CPU'dan ortiq ishlata olmaysiz.

### Root filesystem: fayllar

Konteyner o'z fayllarini image'dan oladi. Runtime image qatlamlarini overlayfs bilan bitta katalogga birlashtiradi (10-darsda batafsil), mount namespace ichida shu katalogni `pivot_root` bilan ildiz (`/`) qiladi va eski ildizni ajratib tashlaydi. Jarayon `/` ni ko'radi, lekin host'ning `/etc` yoki `/home` kataloglariga yo'li yo'q. Bu mexanizm `chroot`ga o'xshaydi, lekin `pivot_root` mount namespace ichida eski ildizni umuman olib tashlaydi, shuning uchun u oddiy `chroot` kabi chetlab o'tilmaydi.

```mermaid
flowchart LR
  CLI["docker run --memory 64m --cpus 0.5"] --> RT["runtime (runc)"]
  RT --> NS["clone: yangi mnt, pid, net, uts, ipc namespace"]
  RT --> CG["cgroup: memory.max, cpu.max, pids.max"]
  RT --> FS["overlayfs + pivot_root"]
  RT --> SEC["capabilities + seccomp"]
  NS --> P["jarayon (PID 1 ichkarida)"]
  CG --> P
  FS --> P
  SEC --> P
```

## Chuqurroq: nima izolyatsiya qilinmaydi

Konteyner izolyatsiyasining chegaralarini bilish production uchun namespace'larni bilishdan muhimroq.

**Kernel umumiy.** Konteyner ichida `uname -r` host'ning kernel versiyasini qaytaradi. Konteynerdagi dastur system call'ni to'g'ridan-to'g'ri host kernel'iga yuboradi. Shu sababli kernel zaifligi (privilege escalation) konteynerdan chiqish yo'li bo'lishi mumkin, virtual mashinada esa hypervisor oraliqda turadi. Kernel'ni alohida konteyner uchun yangilab bo'lmaydi: image'dagi "Ubuntu 22.04" yozuvi faqat userland fayllarni anglatadi.

**`/proc` va `/sys` qisman host'dan.** `/proc/cpuinfo`, `/proc/meminfo` va `/proc/stat` host'ning umumiy qiymatlarini beradi. `nproc` va `free` shundan o'qiydi. Node.js'da `os.cpus()` va `os.totalmem()` ham shu manbadan. Limit esa cgroup fayllarida (`cpu.max`, `memory.max`), dastur ularni o'zi o'qimasa bilmaydi. Node.js `process.constrainedMemory()` bilan cgroup limitini o'qiydi. `lxcfs` kabi vositalar `/proc` fayllarini cgroup'ga moslab qayta yozadi, lekin Docker ularni default'da ishlatmaydi.

**User namespace yo'q.** Default Docker'da konteyner ichidagi uid 0 host'dagi uid 0. Kuchsizlantirish ikki joyda: capability'lar 14 taga qisqartiriladi (to'liq `root` 40 dan ortiq capability'ga ega) va seccomp filtri xavfli system call'larni (`mount`, `reboot`, `kexec_load` va boshqalar) bloklaydi. `--privileged` bu himoyalarni olib tashlaydi va konteynerni amalda host'dagi root'ga aylantiradi. Rootless Docker va user namespace (94-dars) bu masalani hal qiladi: ichkaridagi root host'da oddiy uid'ga xaritalanadi.

**cgroup versiyasi.** Docker 29 cgroup v2 hostda v2 fayllarini (`memory.max`, `cpu.max`) ishlatadi. Bu muhitdagi VM esa gibrid cgroup'da va Docker v1 ishlatadi (`docker info`da `Cgroup Version: 1`), shuning uchun real chiqishda `memory.limit_in_bytes` va `cpu.cfs_quota_us` ko'rinadi. Ma'no bir xil, fayl nomlari boshqacha. containerd v2.2 dan boshlab cgroup v1 qo'llab-quvvatlashi eskirgan (deprecated) deb e'lon qilingan, yangi klasterlarda v2 kutiladi.

## Misol: haqiqiy konteynerni ochamiz

Konteynerni 64 MiB xotira, yarim CPU va 100 ta jarayon chegarasi bilan ishga tushiramiz (`l7-alpine` - `mirror.gcr.io/library/alpine:3.22` image'iga qo'yilgan qisqa nom):

```bash
docker run -d --name l7-demo --memory 64m --cpus 0.5 --pids-limit 100 l7-alpine:3.22 sleep 300 >/dev/null
PID=$(docker inspect -f '{{.State.Pid}}' l7-demo)
echo "host PID: $PID"
docker exec l7-demo ps -o pid,args
```

```text
host PID: 23687
PID   COMMAND
    1 sleep 300
   51 ps -o pid,args
```

Bitta jarayon ikki raqam bilan ko'rinadi: host'da 23687, konteyner ichida 1. Kernel `/proc/<pid>/status`dagi `NSpid` qatorida ikkalasini saqlaydi (`NSpid: 23687 1`). Endi namespace'larni host bilan solishtiramiz. `/proc/<pid>/ns/` ichidagi har fayl namespace'ga ishora, inode raqami bir xil bo'lsa namespace umumiy:

```bash
for n in pid mnt net uts ipc user cgroup; do
  printf '%-7s host=%s  konteyner=%s\n' $n \
    "$(readlink /proc/self/ns/$n | tr -dc 0-9)" "$(readlink /proc/$PID/ns/$n | tr -dc 0-9)"
done
```

```text
pid     host=4026531836  konteyner=4026532517
mnt     host=4026531832  konteyner=4026532514
net     host=4026531833  konteyner=4026532518
uts     host=4026531838  konteyner=4026532515
ipc     host=4026531839  konteyner=4026532516
user    host=4026531837  konteyner=4026531837
cgroup  host=4026531835  konteyner=4026531835
```

Beshta namespace yangi (`pid`, `mnt`, `net`, `uts`, `ipc`), ikkitasi host bilan bir xil: `user` (yuqorida aytilgan default) va `cgroup` (cgroup v1 da cgroup namespace ishlatilmaydi). Endi cgroup tomoni:

```bash
ID=$(docker inspect -f '{{.Id}}' l7-demo); B=/sys/fs/cgroup
sed 's#/docker/[0-9a-f]\{64\}#/docker/<id>#' /proc/$PID/cgroup | grep -E "^(8|4|1|0):"
echo "memory.limit_in_bytes = $(cat $B/memory/docker/$ID/memory.limit_in_bytes)"
echo "cpu.cfs_quota_us/period = $(cat $B/cpu/docker/$ID/cpu.cfs_quota_us)/$(cat $B/cpu/docker/$ID/cpu.cfs_period_us)"
echo "pids.max = $(cat $B/pids/docker/$ID/pids.max)"
```

```text
8:pids:/docker/<id>
4:memory:/docker/<id>
1:cpu:/docker/<id>
0::/docker/<id>
memory.limit_in_bytes = 67108864
cpu.cfs_quota_us/period = 50000/100000
pids.max = 100
```

`--memory 64m` kernelda `67108864` bayt bo'ldi, `--cpus 0.5` esa 100000 mikrosekundlik davrda 50000 mikrosekund kvotaga aylandi. Konteyner jarayoni uchun alohida cgroup `/docker/<id>`. Endi ichkaridan ko'rinadigan "dunyo":

```bash
docker exec l7-demo sh -c 'nproc; uname -r; grep MemTotal /proc/meminfo'
uname -r; grep MemTotal /proc/meminfo
```

```text
4
6.18.44-fc-v2641
MemTotal:       16473156 kB
6.18.44-fc-v2641
MemTotal:       16473156 kB
```

Ichkarida ham, tashqarida ham bir xil kernel versiyasi va 16 GB xotira. 64 MiB limit faqat cgroup faylida. Node.js bilan ham shunday (`l7-node:22` - `node:22-alpine` image'iga qo'yilgan nom):

```bash
docker run --rm --memory 64m --cpus 0.5 l7-node:22 node -e '
const os = require("os");
console.log("cpus", os.cpus().length, "avail", os.availableParallelism(),
  "totalmem MB", Math.round(os.totalmem() / 2**20),
  "constrained MB", process.constrainedMemory() / 2**20)'
```

```text
cpus 4 avail 4 totalmem MB 16087 constrained 64
```

`os.cpus()` va `os.availableParallelism()` yarim CPU limitini ko'rmaydi, `process.constrainedMemory()` esa cgroup'dan 64 MiB ni o'qiydi. Va nihoyat, CPU kvotasi amalda:

```bash
docker run -d --name l7-demo2 --cpus 0.5 l7-alpine:3.22 sh -c 'while :; do :; done' >/dev/null
sleep 4
docker stats --no-stream --format '{{.Name}} {{.CPUPerc}}' l7-demo2
cat /sys/fs/cgroup/cpu/docker/$(docker inspect -f '{{.Id}}' l7-demo2)/cpu.stat | head -3
```

```text
l7-demo2 50.49%
nr_periods 52
nr_throttled 51
throttled_time 2396795610
```

Cheksiz sikl butun CPU'ni olishi mumkin edi, lekin cgroup uni 50% da ushladi: 52 ta davrning 51 tasida kvota tugagan (`nr_throttled`), jami 2.4 soniya kutilgan (`throttled_time` nanosekundda). Shu sabab Node.js servisi CPU'ni to'liq ishlatishdan oldin ham latency'si oshadi: bu CPU throttling (Linux kursining 35-darsida va Kubernetes limit'lari bilan 56-darsda).

### Laboratoriya: konteyner = image + yoziladigan qatlam

Konteynerning fayl tomonini laboratoriyada ko'ramiz. Image ikkita o'zgarmas qatlamdan iborat. `ops.overlay.container` ular ustiga yoziladigan qatlam (upperdir) qo'yadi. Ikki konteyner bitta image'dan ishga tushadi, faqat birinchisi fayllarni o'zgartiradi:

```ops run
const base = ops.oci.layer({
  "/bin/busybox": { content: "ELF", mode: 0o755, size: 808712 },
  "/bin/sh": { link: "/bin/busybox" },
  "/etc/passwd": "root:x:0:0:root:/root:/bin/sh\n",
  "/etc/motd": "welcome\n",
  "/lib/libc.musl-x86_64.so.1": { content: "ELF", size: 654000 },
});
const app = ops.oci.layer({
  "/app/server.js": "console.log('ok')\n",
  "/app/node_modules/fastify/index.js": { content: "x", size: 120000 },
});
const image = ops.oci.image({ layers: [base, app], config: { Cmd: ["node", "server.js"], WorkingDir: "/app", User: "node" } });
const a = ops.overlay.container(image.layers);
const b = ops.overlay.container(image.layers);
console.log("root:", a.ls("/").join(" "));
a.write("/app/upload.bin", "x", { size: 5_000_000 });
a.append("/etc/passwd", "node:x:1000:1000::/home/node:/bin/sh\n");
a.remove("/etc/motd");
console.log("A diff:", a.diff().join(" | "));
console.log("B diff:", b.diff().length ? b.diff() : "(bo'sh)");
console.log("A motd:", a.read("/etc/motd"), " B motd:", JSON.stringify(b.read("/etc/motd")));
console.log("image layer'lari o'zgarmadi:", image.layers.every((l, i) => l.digest === [base, app][i].digest));
console.log("upper:", ops.bytesHuman(a.upperSize()), ops.bytesHuman(b.upperSize()));
```

```text
root: app bin etc lib
A diff: C /app | A /app/upload.bin | C /etc | D /etc/motd | C /etc/passwd
B diff: (bo'sh)
A motd: undefined  B motd: "welcome\n"
image layer'lari o'zgarmadi: true
upper: 4.8Mi 0
```

Birinchi konteyner `/etc/motd`ni o'chirdi (`D`), `/etc/passwd`ni o'zgartirdi (`C`) va yangi fayl yaratdi (`A`). Ikkinchi konteyner xuddi shu image'dan hech narsani o'zgartirmagan ko'rinishda ishlaydi, image qatlamlarining digest'lari ham o'zgarmagan. Bu overlayfs modeli: real tizimda `docker diff` xuddi shu A, C, D belgilarini beradi (10-darsda real chiqish bilan). Konteyner o'chirilganda yoziladigan qatlam yo'qoladi, shuning uchun doimiy ma'lumot uchun volume kerak (16-dars).

### Mashq: Docker flag'larini cgroup fayllariga aylantirish

Docker (aniqrog'i runc) flag'larni cgroup v2 fayllariga shu qoidalar bilan yozadi. Funksiyani to'ldiring:

```ops run
type Flags = { memoryMiB?: number; cpus?: number; pids?: number };

// Docker flag'lari -> cgroup v2 fayllari (qiymatlar qator sifatida).
function cgroupV2(f: Flags): Record<string, string> {
  // TODO: memory.max (bayt), cpu.max ("quota period"), pids.max
  return {
    "memory.max": f.memoryMiB === undefined ? "max" : String(f.memoryMiB),
    "cpu.max": f.cpus === undefined ? "max" : String(Math.round(f.cpus * 100000)),
    "pids.max": "max",
  };
}

console.log(cgroupV2({ memoryMiB: 64, cpus: 0.5, pids: 100 }));
console.log(cgroupV2({}));
```

```ops test
check("64 MiB 67108864 bayt bo'ladi", () => cgroupV2({ memoryMiB: 64 })["memory.max"] === "67108864");
check("0.5 CPU: quota 50000, period 100000", () => cgroupV2({ cpus: 0.5 })["cpu.max"] === "50000 100000");
check("cheklov yo'q: cpu.max 'max 100000'", () => cgroupV2({})["cpu.max"] === "max 100000" && cgroupV2({})["memory.max"] === "max");
check("pids limit qator sifatida", () => cgroupV2({ pids: 100 })["pids.max"] === "100" && cgroupV2({})["pids.max"] === "max");
check("kasr cpus: 0.3 CPU = 30000", () => cgroupV2({ cpus: 0.3 })["cpu.max"] === "30000 100000");
check("2.5 CPU, 512 MiB", () => { const r = cgroupV2({ cpus: 2.5, memoryMiB: 512 }); return r["cpu.max"] === "250000 100000" && r["memory.max"] === "536870912"; });
```

## Qachon qo'llamaslik kerak

Konteyner izolyatsiyasi har holatda kifoya qilmaydi:

- **Ishonchsiz kod.** Boshqa mijozlarning ixtiyoriy kodini ishga tushirsangiz, umumiy kernel xavf. Bunday holatlarda gVisor, Kata Containers yoki Firecracker kabi qo'shimcha chegara (foydalanuvchi fazosidagi kernel yoki yengil virtual mashina) ishlatiladi. Bu qiymatni to'laysiz: system call'lar sekinroq, ba'zi imkoniyatlar yo'q.
- **`--privileged` va host namespace'lar.** `--privileged`, `--pid=host`, `--net=host` yoki `/var/run/docker.sock`ni ulash konteyner chegarasini amalda yo'q qiladi. Docker socket'i bor konteyner host'da root bilan yangi konteyner yaratishi mumkin. CI'dagi "docker-in-docker" ko'pincha shu xavfni yashiradi.
- **Konteyner ichidagi `root` xavfsiz degan tasavvur.** User namespace'siz uid 0 host'dagi uid 0 bilan bir xil. Volume'ga yozilgan fayl host'da root egaligida qoladi, kernel zaifligi esa to'g'ridan-to'g'ri host'ga ta'sir qiladi. Image'da oddiy foydalanuvchi bilan ishlash (`USER node`) birinchi himoya qatlami.
- **Limit berilgan konteynerda hamma narsa o'zi moslashadi degan umid.** `nproc`, `os.cpus()` va `free` limitni ko'rmaydi. Thread pool, GC va worker soni limit asosida qo'lda yoki cgroup'ni o'qiydigan kutubxona bilan sozlanishi kerak.

## Production'da

Konteyner muammosini tekshirishda uchta savol: nima ko'ryapti (namespace), nima chegaralangan (cgroup), qaysi fayllar bor (qatlamlar).

- **Konteyner jarayonini host'da topish:** `docker inspect -f '{{.State.Pid}}' <nom>`, keyin `ls -l /proc/<pid>/ns` va `cat /proc/<pid>/cgroup`. Kubernetes'da shu mantiq ishlaydi, faqat konteyner nomi o'rniga `crictl inspect` ishlatiladi.
- **Limit qo'llanganini tekshirish:** cgroup faylini o'qing (`memory.max` yoki v1'da `memory.limit_in_bytes`), `docker inspect` konfiguratsiyasiga ishonib qolmang. `cpu.stat`dagi `nr_throttled` o'sib borayotgan bo'lsa, servis CPU limiti ostida sekinlashgan.
- **Node.js'da:** worker va thread pool hajmini `os.cpus().length`dan emas, cgroup limitidan yoki aniq konfiguratsiyadan oling. Xotira uchun `process.constrainedMemory()` va `--max-old-space-size`ni limitga mos qo'ying (50-dars Linux kursida).
- **Xavfsizlik bazasi:** `USER` bilan oddiy foydalanuvchi, `--cap-drop ALL` va kerakli capability'larni qaytarish, `--read-only` root filesystem, default seccomp'ni o'chirmaslik.
- **Checklist:** `--privileged` yo'q, Docker socket ulanmagan, user namespace yoki rootless imkoniyati ko'rib chiqilgan, har servisda xotira va CPU limiti bor, dastur limitni biladi.

Darsdagi konteynerlarni tozalaymiz:

```bash
docker rm -f l7-demo l7-demo2
```

## Xulosa

- Konteyner alohida kernelli virtual mashina emas, balki namespace, cgroup, root filesystem va xavfsizlik filtrlari qo'shilgan oddiy Linux jarayoni. Host'da u oddiy PID bilan ko'rinadi.
- Namespace jarayon **nimani ko'rishini** (PID, mount, network, hostname), cgroup **qancha ishlata olishini** (xotira, CPU, jarayonlar soni) belgilaydi. Ular bir-biridan mustaqil.
- `/proc/cpuinfo`, `/proc/meminfo` va kernel versiyasi host'dan keladi: `nproc`, `os.cpus()` va `free` limitni ko'rsatmaydi. Limitni cgroup fayllaridan o'qing.
- Image qatlamlari o'zgarmas va umumiy, har konteyner o'zining yoziladigan qatlamini oladi: o'zgarish boshqa konteynerga ta'sir qilmaydi va konteyner o'chirilganda yo'qoladi.
- Izolyatsiya kernel bilan bo'lishilgan, shuning uchun `--privileged`, Docker socket va user namespace'siz root uning eng zaif joylari. Ishonchsiz kod uchun gVisor yoki mikro-VM kerak.
- Keyingi dars (8) konteynerning ikkinchi yarmini ochadi: image va runtime formatlarini belgilaydigan OCI standartlari.
