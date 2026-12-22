---
n: 109
slug: ebpf
title: "eBPF va bpftrace"
summary: "strace har syscall'ni sekinlashtiradi, perf faqat CPU'dagi vaqtni namuna qiladi: eBPF esa kernel ichida xavfsiz tekshirilgan kichik dasturlarni tracepoint'larga ulaydi, natijani kernel ichida yig'adi (hist, count) va faqat yakunni user space'ga beradi. Darsda BPF dasturining yo'li (bytecode, verifier, JIT, map), klassik BPF'dan farqi, bpftrace sintaksisi (probe, filtr, map, hist) va real chiqishlar: read o'lchamlari gistogrammasi, ENOENT va ENOTDIR xatolari soni, stress-ng ostida scheduler run queue latency gistogrammasi va yuklangan program'ning bpftool ko'rinishi. Laboratoriyada klassik BPF paket filtri bajariladi va bpftrace hist() ning log2 bucket mantiqi mashq sifatida yoziladi."
duration: 60
sources:
  - id: k-bpf
    note: "Klassik va kengaytirilgan BPF farqi (registrlar, JIT), verifier (loop va instruktsiya chegaralari), stack hajmi, bpf_design_QA"
  - id: bpftrace
    note: "Probe turlari (tracepoint, kprobe, uprobe, interval), filtrlar, o'zgaruvchilar (comm, pid, args, nsecs), map funksiyalari (count, hist, delete, clear)"
  - id: gregg-bpf
    note: "bpftrace bilan syscall tahlili, run queue latency (runqlat) va histogram talqini"
  - id: man-bpf
    note: "bpf(2): BPF_MAP_CREATE, BPF_PROG_LOAD, ruxsat (CAP_BPF, CAP_PERFMON) va unprivileged_bpf_disabled"
quiz:
  - q: "Nega eBPF dasturi kernel'ni osib qo'ya olmaydi yoki ixtiyoriy xotirani o'qiy olmaydi?"
    options:
      - "Kernel har eBPF dasturini `ptrace` orqali qadam-baqadam kuzatib, xatoda to'xtatadi"
      - "Verifier yuklashdan oldin xotira va sikllarni tekshirib, xavflisini rad etadi"
      - "eBPF user space'dagi sandbox'da ishlaydi va kernel xotirasiga umuman tegmaydi"
      - "Dasturni yuklash uchun kernel'ga ishonchli dasturchining imzosi talab qilinadi"
    answer: 1
    explain: "`BPF_PROG_LOAD` paytida verifier barcha yo'llarni tahlil qiladi: sikllar chegaralangan bo'lishi, xotira kirishi tekshirilgan bo'lishi, registrlarning turlari izchil bo'lishi kerak. Faqat shundan keyin JIT va ulanish. Himoya `ptrace` kuzatuvi yoki muallif imzosiga asoslanmaydi, dastur esa user space'da emas, kernel ichida ishlaydi."
  - q: "`@bytes = hist(args->ret)` natijasida `[8K, 16K)` qatori 101 ni ko'rsatdi. Bu nima degani?"
    options:
      - "101 ta `read` 8 KB dan 16 KB gacha (16 KB kirmaydi) qaytargan"
      - "Shu oraliqda jami 101 KB ma'lumot o'qilgan, `read` soni noma'lum"
      - "101 ta `read` chaqiruvining har biri 8 dan 16 ms gacha davom etgan"
      - "8 KB va 16 KB so'ragan jarayonlar jami 101 marta `read` qilgan"
    answer: 0
    explain: "`hist()` qiymatlarni 2 ning darajalari bo'yicha bucket'larga taqsimlaydi: `[8K, 16K)` - 8192 dan 16383 gacha qiymatlar, son esa shu oraliqqa tushgan hodisalar soni. Qiymat o'lchovi hist argumentidan keladi (bu yerda qaytarilgan baytlar), vaqt emas, jarayon soni ham emas."
  - q: "`bpftrace` skriptida `tracepoint:syscalls:sys_exit_openat /comm == \"python3\" && args->ret < 0/ { @fail[args->ret] = count(); }` natijasida `@fail[-2]: 100` chiqdi, ammo siz ishga tushirgan skript atigi 7 marta ochishga urindi. Nega?"
    options:
      - "`bpftrace` yuk ostida namuna olib, sonni taxminan ko'paytirib ko'rsatadi"
      - "Python har `open` ni kernel ichida o'n martadan ortiq qayta urinib ko'radi"
      - "`comm` shu nomli hamma jarayonni tutadi: `pid` bo'yicha ajratish kerak"
      - "Map oldingi ishga tushirishlardan kernelda qolib, sonlar ustiga qo'shilgan"
    answer: 2
    explain: "tracepoint tizim bo'ylab ishlaydi va `comm` faqat 15 belgili jarayon nomi. Bir mashinada bir nechta `python3` bo'lsa, hammasi sanaladi. `pid == $1` bilan filtrlaganda natija aniq 7 ta `-2` (ENOENT) va 3 ta `-20` (ENOTDIR) bo'ldi. Boshqa variantlar sanash mexanizmini noto'g'ri tushunadi."
  - q: "Stress ostida run queue latency gistogrammasida asosiy cho'qqi `[8K, 16K)` mikrosoniyada (8-16 ms). USE nuqtai nazaridan bu nimani bildiradi?"
    options:
      - "Disk so'rovlari 8-16 ms da bajarilyapti: I/O saturation o'lchovi"
      - "Thread'lar CPU'da har safar 8-16 ms ishlayapti: utilization o'lchovi"
      - "Sahifalar 8-16 ms davomida swap'dan o'qilyapti: xotira saturation'i"
      - "Tayyor thread'lar CPU'ni olguncha 8-16 ms navbat kutgan: CPU saturation"
    answer: 3
    explain: "Skript thread'ning uyg'onishi (yoki preemption) dan boshlab `sched_switch` orqali CPU'ni olishigacha vaqtni o'lchaydi: bu aynan run queue kutishi. Tinch holatda deyarli hamma qiymat 1 ms dan past, yuk ostida asosiy massa 8-16 ms ga siljiydi. Disk, tarmoq va swap boshqa tracepoint'larda o'lchanadi."
  - q: "`bpftrace -e 'kprobe:vfs_read {...}'` bu muhitda `open(/sys/kernel/tracing/kprobe_events): No such file or directory` xatosi berdi, `tracepoint:syscalls:sys_enter_read` esa ishladi. Nima uchun va nima qilish kerak?"
    options:
      - "`kprobe_events` bu kernel'da yo'q: skriptni tracepoint'larga o'tkazish kerak"
      - "bpftrace eski va `vfs_read` imzosini tanimaydi: yangi versiyani o'rnatish kerak"
      - "Foydalanuvchida `CAP_SYS_ADMIN` yo'q: kprobe uchun `sudo` bilan qayta ishga tushirish"
      - "`vfs_read` kernel'da mavjud emas: kprobe'ni `sys_read` funksiyasiga ko'chirish kerak"
    answer: 0
    explain: "kprobe istalgan kernel funksiyasiga dinamik ulanadi va tracefs'dagi `kprobe_events` ni talab qiladi; bu kernel'da u yo'q. Tracepoint'lar esa kodda oldindan joylashtirilgan statik nuqtalar va ishladi. Bu holatda root ekani isbot qilingan, versiya masalasi emas, `vfs_read` esa umuman mavjud funksiya."
  - q: "`/proc/sys/kernel/unprivileged_bpf_disabled` qiymati 2. Oddiy foydalanuvchi (root emas, capability yo'q) `bpftrace` ni ishga tushirsa nima bo'ladi?"
    options:
      - "Ishlaydi: tracepoint faqat o'qiydi, shuning uchun verifier ruxsat beradi"
      - "`bpf()` `EPERM` qaytaradi: `CAP_BPF` va `CAP_PERFMON` yoki root kerak"
      - "Yuklanadi, lekin har foydalanuvchiga 2 ta dasturdan ortiq ruxsat bermaydi"
      - "Ishlaydi, lekin faqat shu foydalanuvchining o'z jarayonlaridagi hodisalarni ko'radi"
    answer: 1
    explain: "2 qiymati unprivileged `bpf()` chaqiruvlarini o'chiradi (admin keyinroq o'zgartirishi mumkin). Shuning uchun `BPF_PROG_LOAD` `CAP_BPF` yoki `CAP_SYS_ADMIN` talab qiladi, tracing uchun odatda `CAP_PERFMON` ham. Boshqa variantlar bunday filtr yo'qligini ko'rsatadi."
  - q: "Klassik BPF (tcpdump filtri, seccomp) va eBPF o'rtasida qaysi farq to'g'ri?"
    options:
      - "Klassik BPF 64-bit registrlarda ishlaydi, eBPF esa 32-bit registrlarga o'tgan"
      - "Klassik BPF'da map va helper'lar bor, eBPF esa ularni soddalik uchun olib tashlagan"
      - "Ikkalasi bitta narsa: eBPF faqat klassik BPF'ning kengaytirilmagan yangi nomi"
      - "eBPF'da 64-bit registrlar, map va helper'lar bor; klassik BPF'da A va X bilan filtr"
    answer: 3
    explain: "eBPF klassik BPF'ning kengaytmasi: 64-bit registrlar (R0-R10), map'lar (kernel va user space o'rtasida umumiy ma'lumot), helper'lar, bir nechta program turi va native kodga JIT. Klassik BPF 2 ta 32-bit registr (A, X) bilan paket yoki ma'lumot ustida filtrlaydi. Map va helper'larni klassik BPF'ga yoki 32-bit registrlarni eBPF'ga berish farqni teskari qiladi."
task:
  title: "bpftrace hist() bucket'lari"
  prompt: |
    `log2Hist(values)` funksiyasini yozing. `values` - manfiy bo'lmagan butun sonlar. Funksiya bpftrace `hist()` ga o'xshash gistogramma qaytaradi: `{ range, count }` qatorlari, birinchi bo'sh bo'lmagan bucket'dan oxirgisigacha (oradagi bo'sh bucket'lar `count: 0` bilan).

    Bucket qoidalari:

    1. `0` qiymati `[0]` bucket'iga, `1` esa `[1]` bucket'iga tushadi.
    2. `v >= 2` uchun bucket `[2^k, 2^(k+1))`, `k = floor(log2 v)`: `[2, 4)`, `[4, 8)`, ...
    3. Chegara yorlig'i 1024 ning darajalari bilan qisqartiriladi: 1024 - `1K`, 1048576 - `1M`, 1073741824 - `1G`. Masalan `[512, 1K)`, `[1K, 2K)`, `[8K, 16K)`, `[1M, 2M)`. 1024 dan kichik chegara oddiy son: `[8, 16)`.
    4. Bo'sh `values` uchun bo'sh massiv qaytadi.

    Tekshiruv: `[8, 16)`, `[512, 1K)`, `[1K, 2K)`, `[1M, 2M)` yorliqlari, 0 va 1 bucket'lari va oradagi bo'sh bucket'lar tekshiriladi.
  lang: ts
  starter: |
    type Bucket = { range: string; count: number };

    function label(n: number): string {
      // TODO: 1024, 1048576, 1073741824 ning karrali darajalarini K, M, G bilan qisqartiring
      return String(n);
    }

    function log2Hist(values: number[]): Bucket[] {
      if (values.length === 0) return [];
      const counts = new Map<number, number>();
      for (const v of values) {
        // TODO: 0 va 1 uchun alohida bucket; v >= 2 uchun floor(log2 v)
        const k = Math.floor(Math.log2(Math.max(v, 1)));
        counts.set(k, (counts.get(k) ?? 0) + 1);
      }
      const ks = [...counts.keys()];
      const out: Bucket[] = [];
      for (let k = Math.min(...ks); k <= Math.max(...ks); k++) {
        out.push({ range: `[${label(2 ** k)}, ${label(2 ** (k + 1))})`, count: counts.get(k) ?? 0 });
      }
      return out;
    }

    console.log(log2Hist([10, 12, 100, 100, 9000]));
  solution: |
    type Bucket = { range: string; count: number };

    function label(n: number): string {
      if (n >= 1024 ** 3 && n % 1024 ** 3 === 0) return n / 1024 ** 3 + "G";
      if (n >= 1024 ** 2 && n % 1024 ** 2 === 0) return n / 1024 ** 2 + "M";
      if (n >= 1024 && n % 1024 === 0) return n / 1024 + "K";
      return String(n);
    }

    function log2Hist(values: number[]): Bucket[] {
      if (values.length === 0) return [];
      // bucket kaliti: 0 -> -2, 1 -> -1, v >= 2 -> floor(log2 v)
      const counts = new Map<number, number>();
      for (const v of values) {
        const k = v === 0 ? -2 : v === 1 ? -1 : Math.floor(Math.log2(v));
        counts.set(k, (counts.get(k) ?? 0) + 1);
      }
      const ks = [...counts.keys()];
      const out: Bucket[] = [];
      for (let k = Math.min(...ks); k <= Math.max(...ks); k++) {
        if (k === 0) continue; // 1 -> [1] bucket'i, [1, 2) bucket'i yo'q
        const range = k === -2 ? "[0]" : k === -1 ? "[1]" : `[${label(2 ** k)}, ${label(2 ** (k + 1))})`;
        out.push({ range, count: counts.get(k) ?? 0 });
      }
      return out;
    }

    console.log(log2Hist([10, 12, 100, 100, 9000]));
  solutionNotes: |
    - `0` va `1` uchun maxsus kalitlar (`-2`, `-1`) berilgan: `log2(0)` cheksiz manfiy, `log2(1)` esa 0 bo'lib `[1, 2)` ga tushardi, bpftrace esa `[1]` ni alohida ko'rsatadi.
    - Bucket'lar birinchi bo'sh bo'lmagandan oxirgisigacha uzluksiz chiqariladi, oradagi bo'sh bucket'lar `count: 0` bilan: bpftrace hist ham shunday (yuqoridagi real chiqishlarda nol qatorlar bor).
    - `k === 0` o'tkazib yuboriladi: `1` qiymati `[1]` bucket'iga tushadi, shuning uchun `[1, 2)` bucket'i hech qachon bo'lmaydi.
    - Yorliq: 1024 darajasiga karrali bo'lsagina qisqartiriladi, shuning uchun `2 ** k` har doim to'g'ri keladi (`512` va `1K` farqlanadi).
    - `Math.log2` butun darajalar uchun aniq: 2 ning darajalari chegarasida yaxlitlash xatosi yo'q, shuning uchun `floor` to'g'ri bucket beradi.
  checklist:
    - "`0` va `1` alohida bucket'lar: `[0]` va `[1]`"
    - "`v >= 2` uchun `floor(log2 v)` bucket'i, chegara yorlig'i K, M, G bilan"
    - "Birinchi bo'sh bo'lmagan va oxirgi bucket orasidagi bo'sh bucket'lar `count: 0` bilan chiqadi"
    - "Bo'sh kirishda bo'sh massiv qaytadi"
---

## Muammo

106-darsdan beri tashxis zanjiri shunday: `vmstat`, `mpstat`, `iostat` resurs saturated ekanini aytadi, `strace` bitta jarayonning syscall'larini ko'rsatadi (lekin 300 baravar sekinlashtirib), `perf` CPU'da vaqt qayerga ketayotganini beradi. Hali javobsiz savollar qoladi. Servis ishlayotgan mashinada **qaysi jarayonlar** sekundiga eng ko'p fayl ochyapti? `read` chaqiruvlari qanday o'lchamlarda: hammasi 1 baytlik (noto'g'ri bufer) yoki 64 KB lik? Qaysi jarayon `ENOENT` olyapti va qancha marta? Thread'lar CPU'ni olishdan oldin qancha navbatda kutyapti (taqsimot, o'rtacha emas)?

`strace` bitta jarayon uchun va juda qimmat. `perf` namunalar beradi, hodisalarni emas. Kerak bo'lgani: istalgan hodisaga (syscall, scheduler o'tishi, paket) kichik kodni ulash, kodni **kernel ichida** bajarish va natijani (hisoblagichlar, gistogrammalar) shu yerning o'zida yig'ish, foydalanuvchiga faqat yakunni berish. Va bu kodni production kernel'ni qayta yuklamasdan, xavfsiz tarzda qilish. Shu eBPF.

## Asosiy g'oya

### BPF dasturining yo'li

eBPF kernel ichidagi kichik virtual mashina: 64-bit registrlar, oddiy instruktsiya to'plami, bajarilish kernel hodisalariga ulanganda (tracepoint, kprobe, paket kelishi, cgroup hodisasi va boshqalar). Dastur foydalanuvchi tomonidan yoziladi, lekin kernel ishonmaydi: avval tekshiradi.

```mermaid
flowchart LR
    A["bpftrace skripti yoki C kodi"] --> B["BPF bytecode"]
    B --> C["bpf(BPF_PROG_LOAD)"]
    C --> D{"Verifier"}
    D -->|"rad etildi"| E["EACCES yoki EINVAL, log"]
    D -->|"o'tdi"| F["JIT: native x86-64 kod"]
    F --> G["Probe'ga ulanadi: tracepoint, kprobe, uprobe..."]
    G --> H["Hodisa bo'lganda bajariladi"]
    H --> I["BPF map: hisoblagich, gistogramma"]
    I --> J["User space map'ni o'qiydi"]
```

Bosqichlar:

1. **Bytecode.** bpftrace skriptni LLVM orqali BPF bytecode'ga aylantiradi (`bpf(2)` chaqiruvi bilan yuklanadi).
2. **Verifier.** `BPF_PROG_LOAD` paytida kernel dasturning barcha yo'llarini tahlil qiladi: sikllar chegaralangan bo'lishi, xotira o'qishlari tekshirilgan bo'lishi, registr turlari (ko'rsatkich yoki oddiy son) izchil bo'lishi kerak. Hujjatga ko'ra tahlilning bir ichki chegarasi 1 million ko'rib chiqiladigan instruktsiya. Shubhali dastur umuman yuklanmaydi.
3. **JIT.** Tekshirilgan bytecode native kodga kompilyatsiya qilinadi (`/proc/sys/net/core/bpf_jit_enable`, bu mashinada 1). eBPF registrlari x86-64 registrlariga birma-bir mos keladi, shuning uchun JIT'langan kod tez ishlaydi.
4. **Ulanish va map.** Dastur hodisaga ulanadi; ma'lumot BPF map'larda (kernel va user space o'rtasida umumiy hash yoki array) yig'iladi. `count()` va `hist()` aslida shu map'larni yangilaydi.

Natija: ko'p hodisali tracing'da ham har hodisa uchun user space'ga o'tish (strace'dagi ikki context switch) yo'q: dastur hodisa joyida bajariladi va faqat yig'ilgan natija user space'ga chiqadi.

### Klassik BPF'dan farq

BPF 1990-yillarda paket filtri sifatida paydo bo'lgan (tcpdump); seccomp filtrlari (90-dars) ham shu klassik format. Klassik BPF'da ikkita 32-bit registr (A va X) bor. eBPF (kengaytirilgan) 64-bit registrlarga (R0-R10), kernel helper funksiyalariga, map'larga va ko'p program turlariga ega: tracing, tarmoq (XDP, tc), cgroup, LSM. Kernel hujjati eBPF JIT bilan registrlari to'g'ridan-to'g'ri hardware registrlariga mos kelishini alohida ta'kidlaydi, shuning uchun u "native ga yaqin" tezlikda ishlaydi.

### bpftrace

Dastur bytecode yozish uchun C va LLVM kerak bo'lardi. **bpftrace** buni AWK uslubidagi qisqa tilga aylantiradi: `probe /filtr/ { amal }`.

| Element | Misol | Ma'nosi |
|---|---|---|
| Probe | `tracepoint:syscalls:sys_enter_openat` | qaysi hodisada ishga tushadi |
| Filtr | `/pid == $1/` | faqat shart rost bo'lganda bajariladi |
| Kontekst | `comm`, `pid`, `tid`, `nsecs`, `args->ret` | joriy jarayon, vaqt (ns), probe argumentlari |
| Map | `@bytes`, `@fail[args->ret]` | `@` bilan boshlanuvchi, skript oxirida avtomatik chop etiladi |
| Funksiya | `count()`, `sum()`, `avg()`, `hist()`, `delete()` | map ustida yig'ish |
| Vaqt | `interval:s:4 { exit(); }` | 4 soniyadan keyin to'xtash |

Bu muhitda `bpftrace v0.20.2`. U `tracepoint:syscalls:sys_enter_*` bo'yicha 360 ta probe topadi (`bpftrace -l` bilan ro'yxat). Probe turlari: **tracepoint** (kernel kodida oldindan joylashtirilgan statik nuqta, versiyalar orasida nisbatan barqaror), **kprobe** (istalgan kernel funksiyasiga dinamik ulanish, funksiya o'zgarsa buziladi), **uprobe** (user space funksiyasi), **usdt**, `interval`, `profile`. Bu muhitda kprobe ishlamaydi (quyida ko'rsatilgan), shuning uchun darsdagi misollar tracepoint'lar asosida.

## Chuqurroq: ruxsat, chegaralar va tuzoqlar

### Ruxsat

`bpf(2)` chaqiruvi huquq talab qiladi. `/proc/sys/kernel/unprivileged_bpf_disabled` qiymatlari: `0` - oddiy foydalanuvchiga ruxsat, `1` - o'chirilgan va qaytarib bo'lmaydi (reboot'gacha), `2` - o'chirilgan, lekin admin keyin o'zgartirishi mumkin. Bu mashinada qiymat 2: `bpf()` uchun `CAP_BPF` (tracing uchun odatda `CAP_PERFMON` ham), yoki root kerak. Konteynerda bpftrace ishlatish uchun bu capability'lar va seccomp ruxsati kerak (86, 90-darslar).

### Verifier cheklovlari

Hujjatga ko'ra verifier birinchi bosqichda dastur oqim grafini tekshiradi (yetib bo'lmaydigan instruktsiyalar, tsikllar), ikkinchisida har yo'lni modellashtirib registr va stack holatini kuzatadi. Dastur o'lchamiga cheklovlar bor (unprivileged uchun `BPF_MAXINSNS` 4096 instruktsiya; ichki chegara 1 million tahlil qilingan instruktsiya), stack kichik (interpreter uchun 512 bayt, x86-64 JIT'da hujjat 2 KiB gacha ko'rsatadi). Shuning uchun bpftrace'da murakkab o'zgaruvchan uzunlikdagi satr operatsiyalari yoki katta lokal massivlar cheklangan. Dastur xato qilsa, kernel'ni emas, yuklashni rad etadi.

### Yuk

Tracepoint'ga ulangan dastur har hodisada bajariladi. `openat` kabi kam sodir bo'ladigan hodisalarda yuk sezilmaydi, lekin sekundiga millionlab hodisa bo'ladigan nuqtada (masalan, har `sched_switch`, har paket) ham dastur kichik bo'lishi kerak. Map yangilash tez (hash yoki per-CPU), chop etish esa qimmat: `printf` har hodisada emas, `interval` bilan yoki yakunda ishlating. Aggregatsiya (`count`, `hist`) kernel ichida bo'lgani uchun aynan bpftrace'ning afzalligi.

### Qamrov va shovqin

Tracepoint tizim bo'ylab ishlaydi. `comm == "python3"` shu nomli har jarayonni tutadi (15 belgigacha qisqartirilgan nom, 17-dars). Aniq jarayon uchun `pid == $1` filtri va `bpftrace -e '...' PID` ko'rinishida argument bering. Quyidagi misollarda shu muhitda bir nechta agent ishlaydi, shuning uchun hamma filtrlar `pid` bo'yicha.

## Misol: real o'lchovlar

### Syscall o'lchamlari va xatolar

Python jarayoni (`w.py`) `/dev/zero` dan 5 xil o'lchamda (10, 100, 1000, 10000, 100000 bayt) 40 martadan `read` qiladi, 7 marta mavjud bo'lmagan yo'lni va 3 marta noto'g'ri yo'lni (`/etc/hostname/x`) ochishga urinadi. bpftrace unga `pid` bo'yicha ulanadi:

```bash
python3 w.py & PID=$!
bpftrace --no-warnings -e '
  tracepoint:syscalls:sys_exit_read /pid == $1/ { @bytes = hist(args->ret); }
  tracepoint:syscalls:sys_exit_openat /pid == $1 && args->ret < 0/ { @fail[args->ret] = count(); }
  interval:s:4 { exit(); }' $PID
```

```text
Attaching 3 probes...


@bytes: 
[8, 16)               40 |@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@|
[16, 32)               0 |                                                    |
[32, 64)               0 |                                                    |
[64, 128)             40 |@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@|
[128, 256)             0 |                                                    |
[256, 512)             0 |                                                    |
[512, 1K)             40 |@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@|
[1K, 2K)               0 |                                                    |
[2K, 4K)               0 |                                                    |
[4K, 8K)               0 |                                                    |
[8K, 16K)             40 |@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@|
[16K, 32K)             0 |                                                    |
[32K, 64K)             0 |                                                    |
[64K, 128K)           40 |@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@|
@fail[-20]: 3
@fail[-2]: 7
```

Gistogramma aniq ko'rsatadi: beshta o'lcham (10 bayt `[8, 16)` ga, 100 bayt `[64, 128)` ga, 1000 bayt `[512, 1K)` ga, 10000 bayt `[8K, 16K)` ga, 100000 bayt `[64K, 128K)` ga) har biriga 40 tadan chaqiruv. Bucket'lar 2 ning darajalari, shuning uchun qiymat aniq emas, oraliq beradi, lekin taqsimot shaklini ko'rish uchun yetarli. `@fail` ustida: `-2` (`ENOENT`) 7 marta va `-20` (`ENOTDIR`, `/etc/hostname/x`: `hostname` oddiy fayl, katalog emas) 3 marta, aynan skript bajargan sonlar. Shu skriptni `comm == "python3"` bilan yozganimizda boshqa python jarayonlari ham sanalib, `@fail[-2]` 100 chiqqan edi: filtr `pid` bo'yicha bo'lishi shart.

Bu skript `strace` kabi syscall'ni log qilmaydi, faqat kernel'dagi map'ni yangilaydi, jarayon esa sekinlashmaydi. Xuddi shu natijani strace bilan olish uchun yuz minglab satrni parse qilish kerak bo'lardi.

### Kernel kuzatuvi: run queue latency

106-darsda CPU saturation `vmstat` ning `r` ustuni va PSI orqali ko'rindi. Endi uni o'lchovning o'zi: har thread tayyor bo'lganda (`sched_wakeup`) yoki preemption bilan chiqarilganda vaqtni eslab qolib, `sched_switch` da CPU olgan paytdagi farqni hist'ga yozamiz. Bu `runqlat` asbobining mohiyati.

```bash
cat runqlat.bt
```

```text
tracepoint:sched:sched_wakeup, tracepoint:sched:sched_wakeup_new { @qtime[args->pid] = nsecs; }
tracepoint:sched:sched_switch {
  if (args->prev_state == 0) { @qtime[args->prev_pid] = nsecs; }
  $ns = @qtime[args->next_pid];
  if ($ns) { @usecs = hist((nsecs - $ns) / 1000); delete(@qtime[args->next_pid]); }
}
interval:s:3 { exit(); }
END { clear(@qtime); }
```

Skript 3 soniya ishlaydi. Birinchi o'lchov tinch mashinada:

```bash
bpftrace --no-warnings runqlat.bt
```

```text
Attaching 5 probes...



@usecs: 
[0]                  666 |@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@|
[1]                  617 |@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@    |
[2, 4)               628 |@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@   |
[4, 8)               512 |@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@             |
[8, 16)              615 |@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@    |
[16, 32)             489 |@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@              |
[32, 64)             336 |@@@@@@@@@@@@@@@@@@@@@@@@@@                          |
[64, 128)            241 |@@@@@@@@@@@@@@@@@@                                  |
[128, 256)           190 |@@@@@@@@@@@@@@                                      |
[256, 512)           129 |@@@@@@@@@@                                          |
[512, 1K)            116 |@@@@@@@@@                                           |
[1K, 2K)              76 |@@@@@                                               |
[2K, 4K)              69 |@@@@@                                               |
[4K, 8K)              30 |@@                                                  |
[8K, 16K)              2 |                                                    |
[16K, 32K)             1 |                                                    |
```

Ikkinchi o'lchov `stress-ng --cpu 8` (4 yadroga 8 ta band jarayon) ishlab turganda:

```text
Attaching 5 probes...



@usecs: 
[0]                  369 |@@@@@@@@@@@@@@                                      |
[1]                  251 |@@@@@@@@@                                           |
[2, 4)               392 |@@@@@@@@@@@@@@@                                     |
[4, 8)               647 |@@@@@@@@@@@@@@@@@@@@@@@@@                           |
[8, 16)              235 |@@@@@@@@@                                           |
[16, 32)             255 |@@@@@@@@@                                           |
[32, 64)             110 |@@@@                                                |
[64, 128)            100 |@@@                                                 |
[128, 256)            96 |@@@                                                 |
[256, 512)            63 |@@                                                  |
[512, 1K)             88 |@@@                                                 |
[1K, 2K)              44 |@                                                   |
[2K, 4K)             423 |@@@@@@@@@@@@@@@@                                    |
[4K, 8K)             259 |@@@@@@@@@@                                          |
[8K, 16K)           1335 |@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@|
[16K, 32K)           100 |@@@                                                 |
[32K, 64K)            13 |                                                    |
[64K, 128K)            0 |                                                    |
[128K, 256K)           2 |                                                    |
```

Tinch holatda massa 1 ms dan past (`[0]` dan `[512, 1K)` gacha), 8 ms dan ko'p kutgan atigi 3 ta thread. `stress-ng` bilan asosiy cho'qqi `[8K, 16K)` mikrosoniyaga, ya'ni 8-16 ms ga siljiydi (1335 ta hodisa): CPU'ni band qilgan 8 jarayon har biri o'z navbatini kutadi (scheduler time slice'lari bilan, 31-dars). Shu gistogramma o'rtachani emas, taqsimotni ko'rsatadi: `vmstat` dagi `r` faqat navbat uzunligini beradi, bu esa kutish vaqtini. Tinch o'lchovda ham bu mashinada boshqa jarayonlar ishlagani uchun kichik shovqin bor.

### kprobe va bpftool

Bu muhitda kprobe ishlamaydi:

```bash
bpftrace --no-warnings -e 'kprobe:vfs_read { @ = count(); } interval:s:1 { exit(); }'
```

```text
Attaching 2 probes...
create_probe_event: open(/sys/kernel/tracing/kprobe_events): No such file or directory
ERROR: Error attaching probe: 'kprobe:vfs_read'
```

Kernel'da `kprobe_events` yo'q, shuning uchun hamma skriptlar tracepoint'larga yozilgan. Skript ishlab turganda yuklangan program'ni `bpftool` ko'rsatadi:

```bash
bpftool prog show
```

```text
35: tracepoint  name tracepoint_syscalls_sys_enter_openat  tag 8a333962771659ac  gpl
	loaded_at 2026-12-15T17:49:38+0000  uid 0
	xlated 256B  jited 151B  memlock 4096B  map_ids 33
	btf_id 16
```

`tracepoint` - program turi, `xlated 256B` - verifier tekshirgan bytecode hajmi (32 instruktsiya), `jited 151B` - native kod, `map_ids 33` - `count()` yig'adigan map. Bu bpftrace'ning bitta qatorli skripti kernel ichida shunchalik kichik dastur ekanini ko'rsatadi.

### Laboratoriya: klassik BPF paket filtri

Klassik BPF'ni laboratoriya bajaradi: bu eBPF'ning ajdodi, lekin mantiq bir xil, dastur xavfsiz tekshiriladi, faqat oldinga sakraydi va qaytaradi. Quyidagi filtr "IPv4 TCP, dst port 5432" ni qabul qiladi (Ethernet 14 bayt, IP header uzunligi o'zgaruvchan, shuning uchun `ldxb 4*([14]&0xf)`).

```os run
const eth = (type: string) => "ffffffffffff" + "001122334455" + type;
const ip = (proto: string) => "45000028000140004006".replace("4006", "40" + proto) + "0000" + "0a000001" + "0a000002";
const tcp = (dport: string) => "9c40" + dport + "00000000" + "00000000" + "50020000" + "00000000";
const pktPg = os.hex(eth("0800") + ip("06") + tcp("1538"));    // TCP, dst 5432
const pktWeb = os.hex(eth("0800") + ip("06") + tcp("0050"));   // TCP, dst 80
const pktUdp = os.hex(eth("0800") + ip("11") + tcp("1538"));   // UDP
const { stmt, jump, LD, LDX, JMP, RET, H, B, ABS, MSH, IND, JEQ, K } = os.bpf;
const prog = [
  stmt(LD | H | ABS, 12),             // ethertype
  jump(JMP | JEQ | K, 0x0800, 0, 6),  // IPv4 emasmi -> reject
  stmt(LD | B | ABS, 23),             // ip proto
  jump(JMP | JEQ | K, 6, 0, 4),       // TCP emasmi -> reject
  stmt(LDX | B | MSH, 14),            // X = IP header uzunligi
  stmt(LD | H | IND, 16),             // TCP dst port = [x + 14 + 2]
  jump(JMP | JEQ | K, 5432, 0, 1),
  stmt(RET | K, 262144),              // qabul
  stmt(RET | K, 0),                   // rad
];
os.bpf.disasm(prog);
for (const [nom, p] of [["pg", pktPg], ["web", pktWeb], ["udp", pktUdp]] as const) {
  const r = os.bpf.run(prog, p);
  console.log(nom.padEnd(4), "ret =", r.ret, "qadamlar =", r.steps);
}
```

```text
(000) ldh      [12]
(001) jeq      #0x800           jt 2	jf 8
(002) ldb      [23]
(003) jeq      #0x6             jt 4	jf 8
(004) ldxb     4*([14]&0xf)
(005) ldh      [x + 16]
(006) jeq      #0x1538          jt 7	jf 8
(007) ret      #0x40000
(008) ret      #0x0
pg   ret = 262144 qadamlar = 8
web  ret = 0 qadamlar = 8
udp  ret = 0 qadamlar = 5
```

`disasm` tcpdump `-d` ko'rinishida chiqaradi. Postgres paketi (`dst 5432`) 262144 (qabul), `web` 0 (TCP, lekin port boshqa) va `udp` 0 (protokol TCP emas) bilan tugadi. Barcha sakrashlar faqat oldinga, shuning uchun dastur albatta tugaydi: klassik BPF'da sikl yo'q. eBPF verifier'i shu g'oyani kengaytiradi: sikllar ham, faqat chegaralangan bo'lsa (yuqorida 1 million instruktsiya chegarasi).

### Mashq: hist() bucket'lari

bpftrace `hist()` log2 bucket'lari bilan ishlaydi. `log2Hist(values)` funksiyasini yozing: qiymatlarni `[0]`, `[1]`, `[2, 4)`, ... bucket'lariga taqsimlaydi, yorliqlarda 1024 darajalarini `K`, `M`, `G` bilan qisqartiradi va birinchi bo'sh bo'lmagandan oxirgisigacha oradagi bo'sh bucket'larni ham chiqaradi. Starter `0` va `1` ni alohida bucket qilmaydi va yorliqlarni qisqartirmaydi.

```os run
type Bucket = { range: string; count: number };

function label(n: number): string {
  // TODO: 1024, 1048576, 1073741824 ning karrali darajalarini K, M, G bilan qisqartiring
  return String(n);
}

function log2Hist(values: number[]): Bucket[] {
  if (values.length === 0) return [];
  const counts = new Map<number, number>();
  for (const v of values) {
    // TODO: 0 va 1 uchun alohida bucket; v >= 2 uchun floor(log2 v)
    const k = Math.floor(Math.log2(Math.max(v, 1)));
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  const ks = [...counts.keys()];
  const out: Bucket[] = [];
  for (let k = Math.min(...ks); k <= Math.max(...ks); k++) {
    out.push({ range: `[${label(2 ** k)}, ${label(2 ** (k + 1))})`, count: counts.get(k) ?? 0 });
  }
  return out;
}

console.log(log2Hist([10, 12, 100, 100, 9000]));
```

```os test
const rng = (h: ReturnType<typeof log2Hist>) => h.map((b) => b.range).join(" ");
const cnt = (h: ReturnType<typeof log2Hist>) => h.map((b) => b.count).join(",");
check("oddiy: 10, 12 -> [8, 16) = 2; 100, 100 -> [64, 128) = 2", () => {
  const h = log2Hist([10, 12, 100, 100, 9000]);
  return h[0].range === "[8, 16)" && h[0].count === 2 && h.find((b) => b.range === "[64, 128)")!.count === 2;
});
check("oradagi bo'sh bucket'lar count 0 bilan (8..9000 oralig'i)", () => rng(log2Hist([10, 9000])) === "[8, 16) [16, 32) [32, 64) [64, 128) [128, 256) [256, 512) [512, 1K) [1K, 2K) [2K, 4K) [4K, 8K) [8K, 16K)");
check("0 va 1 alohida bucket'lar: [0], [1], [2, 4)", () => rng(log2Hist([0, 1, 1, 2, 3])) === "[0] [1] [2, 4)" && cnt(log2Hist([0, 1, 1, 2, 3])) === "1,2,2");
check("K yorlig'i: 1023 -> [512, 1K), 1024 -> [1K, 2K)", () => rng(log2Hist([1023, 1024])) === "[512, 1K) [1K, 2K)");
check("M va G yorliqlari: 1048576 -> [1M, 2M), 2**30 -> [1G, 2G)", () => rng(log2Hist([1048576])) === "[1M, 2M)" && rng(log2Hist([2 ** 30])) === "[1G, 2G)");
check("bo'sh kirish bo'sh massiv; bir xil qiymatlar bitta bucket", () => log2Hist([]).length === 0 && cnt(log2Hist([5, 5, 5, 6])) === "4");
```

Starter `0` va `1` ni bitta `[1, 2)` bucket'iga qo'shadi, oradagi bo'sh bucket'larni bo'lmasa ham chiqaradi va `1024` ni `1K` deb yozmaydi. Tuzatish: `0` va `1` uchun maxsus bucket kalitlari bering, yorliq funksiyasida `n % 1024 ** p === 0` bo'lganda `K`, `M`, `G` qo'shing.

## Qachon qo'llamaslik kerak

- **Oddiy savol uchun.** Jarayon qaysi faylni ochmayapti: bitta qisqa `strace -f -e trace=%file -e status=failed` yetadi. bpftrace skripti yozish va debug qilish ko'proq vaqt oladi. eBPF doimiy, ko'p jarayonli va yuqori yuk ostidagi kuzatuv uchun.
- **Kernel va ruxsat cheklovlari.** Eski kernel (bir qancha helper yo'q), `kprobe_events` yo'q yoki `bpf()` taqiqlangan konteyner (yuqorida kprobe ishlamadi) bpftrace'ni cheklaydi. Qo'shimcha asboblar (`bcc`, `bpftool`) ko'pincha qo'shimcha paket va kernel sarlavhalarini talab qiladi.
- **Barqarorlik.** kprobe va uprobe ichki funksiya nomlariga ulanadi va kernel yoki dastur yangilanganda buzilishi mumkin. Tracepoint'lar barqarorroq, lekin hamma narsa uchun mavjud emas. Production skriptlarini kernel versiyasi bo'yicha test qiling.
- **Yuk va ma'lumot hajmi.** Sekundiga millionlab hodisali probe'da (har paket, har `sched_switch`) dastur kichik va map yangilash arzon bo'lishi kerak. Har hodisada `printf` yuzlab MB/s chiqarishi va tizimni to'xtatishi mumkin.
- **Sezgir ma'lumot.** eBPF argumentlarni, fayl yo'llarini va ba'zan buferlarni o'qiy oladi. `CAP_BPF` va `CAP_PERFMON` ni faqat ishonchli administratorlarga bering.
- **Tushunish o'rniga skript nusxalash.** Gregg'ning kitobidagi tayyor asboblar (`opensnoop`, `runqlat`, `biolatency`) bor: ularni ishlatish yaxshi, lekin hodisa ma'nosini (`prev_state == 0` nega preemption) tushunmasdan nusxalash noto'g'ri xulosaga olib keladi.

## Production'da

- **Tayyor asboblardan boshlang.** `bcc-tools` yoki `bpftrace` paketidagi `opensnoop`, `execsnoop`, `biolatency`, `runqlat`, `tcpconnect`, `tcpretrans` ko'p savolga bitta buyruq bilan javob beradi. O'z skriptingiz esa aniq savol bo'lganda.
- **Filtr birinchi.** Har skriptda `pid`, `comm` yoki cgroup bo'yicha filtr qo'ying, aks holda butun mashina ma'lumoti aralashadi (yuqoridagi `@fail[-2]: 100` misoli).
- **Aggregatsiyani kernel'da qiling.** `count()`, `hist()`, `avg()` ni ishlating, hodisalarni emas. `interval:s:N` bilan davriy chop eting va `exit()` bilan cheklang, aks holda skript "unutilgan" qoladi.
- **Mavjud probe'larni ko'ring.** `bpftrace -l 'tracepoint:sched:*'`, `bpftrace -lv tracepoint:syscalls:sys_enter_openat` (argumentlar tuzilmasi) skript yozishdan oldin.
- **Doimiy kuzatuv.** Cilium/Hubble, Pixie, Parca va boshqa tizimlar eBPF'ni production'da uzoq muddat ishlatadi: tarmoq kuzatuvi va doimiy profiling. Ular yuqoridagi verifier va ruxsat modellariga tayanadi.
- **Kubernetes'da.** Node darajasida ishlaydigan DaemonSet yoki `kubectl debug node/...` orqali, `CAP_BPF`, `CAP_PERFMON`, `CAP_SYS_RESOURCE` va tracefs mount'i bilan. Pod'ning cgroup'i bo'yicha filtrlash (`cgroup == cgroupid(...)`) shovqinni kamaytiradi.

## Xulosa

- eBPF - kernel ichida xavfsiz bajariladigan kichik dasturlar: bytecode yuklanganda verifier tekshiradi, JIT native kodga aylantiradi, map'lar natijani saqlaydi. Natijada hodisa joyida aggregatsiya, user space'ga o'tish yo'q.
- Klassik BPF (tcpdump, seccomp) eBPF'ning ajdodi: 2 ta 32-bit registr va faqat oldinga sakrash; eBPF 64-bit registrlar, helper'lar, map'lar va ko'p program turlarini qo'shadi.
- bpftrace: `probe /filtr/ { amal }`, `@map`, `count()`, `hist()`. `hist` log2 bucket'lari (`[8K, 16K)`) taqsimot shaklini beradi, aniq qiymatni emas.
- Tracepoint'lar statik va barqaror; kprobe dinamik, lekin bu muhitda yo'q. Ruxsat `CAP_BPF` va `CAP_PERFMON`; `unprivileged_bpf_disabled` 2 da oddiy foydalanuvchi uchun taqiqlangan.
- Run queue latency gistogrammasi CPU saturation'ni to'g'ridan-to'g'ri o'lchaydi: yuk ostida massa 1 ms dan past qiymatlardan 8-16 ms ga siljiydi.
- Skriptni har doim `pid` yoki cgroup bo'yicha filtrlang, aggregatsiyani kernel'da qiling va tayyor asboblardan boshlang.
