---
n: 92
slug: namespaces
title: "Namespace'lar: umumiy ko'rinish va unshare"
summary: "Konteyner kernel'dagi maxsus obyekt emas: u bir nechta namespace va cgroup'larning yig'indisi. Dars sakkiz namespace turini (mnt, uts, ipc, net, pid, user, cgroup, time), ularning clone/unshare/setns flag'larini va /proc/<pid>/ns ichidagi inode raqamlarini ko'rsatadi. unshare yordamida real izolyatsiya quriladi, namespace bind mount bilan jarayonsiz ham tirik qolishi o'lchanadi, time namespace uptime'ni o'zgartirishi ko'rsatiladi. Laboratoriyada flag dekoderi va namespace hayot davri modeli yoziladi."
duration: 55
sources:
  - id: man-namespaces
    note: "Namespace turlari jadvali, /proc/<pid>/ns ichidagi havolalar, bind mount bilan umrni uzaytirish, /proc/sys/user/max_*_namespaces limitlari"
  - id: man-unshare1
    note: "--uts=fayl kabi doimiy namespace opsiyalari, --fork, --mount-proc, --map-root-user"
  - id: man-unshare2
    note: "CLONE_NEW* flag'lari, CAP_SYS_ADMIN talabi, CLONE_NEWPID faqat bolalarga ta'sir qilishi"
  - id: man-lsns
    note: "lsns ustunlari: NS, TYPE, NPROCS, PID, COMMAND"
  - id: kerrisk-namespaces
    note: "Namespace'lar API'si (clone, unshare, setns) va maqsadi haqida umumiy tavsif"
quiz:
  - q: "`strace` chiqishida `unshare(CLONE_NEWUTS|CLONE_NEWPID) = 0` qatori bor, keyin `clone(...) = 25849`. `unshare` chaqirgan jarayonning o'zi qaysi namespace'larga o'tdi?"
    options:
      - "Ikkalasiga ham: jarayon UTS va PID namespace'ga darhol ko'chib o'tdi"
      - "Faqat PID'ga o'tdi: UTS o'zgarishi birinchi bola yaratilganda kuchga kiradi"
      - "Faqat UTS'ga: PID namespace'ga kirish uchun jarayon `setns` chaqirishi kerak"
      - "UTS'ga o'tdi, PID namespace esa faqat keyingi bolalar uchun o'zgardi"
    answer: 3
    explain: "Jarayonning PID namespace'i butun umri davomida o'zgarmaydi: PID uning kernel obyektlarida allaqachon yozilgan. `CLONE_NEWPID` faqat `pid_for_children` ni almashtiradi, shuning uchun birinchi bola yangi namespace'da PID 1 bo'ladi. Shu sabab `unshare --pid` doim `--fork` bilan ishlatiladi. UTS esa jarayonning o'ziga darhol qo'llanadi."
  - q: "Serverda `lsns -t uts` ikkita qator ko'rsatdi: birinchisida NPROCS 120, ikkinchisida NPROCS 0 va PID bo'sh. Ikkinchi qator nimani bildiradi?"
    options:
      - "Unda zombie jarayonlar to'plangan, ularni `wait` bilan yig'ish kerak"
      - "Bu `lsns` xatosi: jarayonsiz namespace yashay olmaydi, eski kesh ko'rinmoqda"
      - "Namespace hali tirik: uni bind mount yoki ochiq fd hanuz ushlab turibdi"
      - "Namespace o'chirilgan, kernel uni keyingi tozalashda yo'qotadi"
    answer: 2
    explain: "Namespace kernel'da reference count bilan yashaydi. Jarayonlar uni ushlab turishi shart emas: `/proc/<pid>/ns/uts` ga bind mount qilingan fayl yoki ochiq file descriptor ham shunday havola. Konteyner runtime'lari network namespace'ni aynan shunday saqlaydi (`ip netns add`)."
  - q: "Konteynerdagi Node.js servisi `ps` da PID 3 ko'rinadi, hostda esa 48211. Bu qaysi mexanizmning natijasi va `kill 3` hostda nima qiladi?"
    options:
      - "PID namespace: unda ikkita PID bor, hostdagi `kill 3` esa boshqa jarayonga tegadi"
      - "Docker PID jadvalini qayta raqamlaydi, hostdagi `kill 3` ham shu Node'ga yetadi"
      - "User namespace: PID ham UID kabi map qilinadi, `kill 3` xaritadan o'tib yetadi"
      - "cgroup namespace: PID'lar cgroup ichida raqamlanadi, `kill 3` hostda rad qilib qo'yiladi"
    answer: 0
    explain: "Har bir PID namespace o'z raqamlar fazosiga ega; jarayon ichki va tashqi namespace'larning har birida alohida PID oladi. Konteyner ichidagi `kill 3` shu namespace'dagi 3-jarayonga yo'naladi va tashqi namespace'dagi 3-raqamli jarayonga tegmaydi. User namespace UID/GID'ni map qiladi, cgroup namespace faqat cgroup yo'lining ko'rinishini."
  - q: "Rootless foydalanuvchi `unshare --net --map-root-user` ishlata oldi, lekin `unshare --uts` (user namespace'siz) `Operation not permitted` berdi. Nega?"
    options:
      - "`--net` xavfsizroq namespace, shuning uchun kernel undan imtiyoz so'ramaydi"
      - "`--map-root-user` user namespace ochadi, unda CAP_SYS_ADMIN beriladi"
      - "UTS namespace'ni kernel faqat konteyner runtime'i so'raganda yaratib beradi"
      - "`--map-root-user` jarayonni hostda ham haqiqiy root qiladi, `--net` uchun shu yetadi"
    answer: 1
    explain: "User namespace yaratish uchun imtiyoz kerak emas (Linux 3.8 dan). `--map-root-user` yangi user namespace ochadi, uning ichida jarayon CAP_SYS_ADMIN kabi capability'larga ega bo'ladi va shu orqali unga tegishli network namespace'ni yarata oladi. Haqiqiy root bo'lmaydi: capability faqat shu namespace'ga tegishli resurslar uchun amal qiladi (94-darsda batafsil)."
  - q: "Node.js servisi konteynerda `os.hostname()` ni o'zgartirdi (`hostname api-1`). Host va qo'shni konteynerlarda hostname o'zgaradimi?"
    options:
      - "Hostda o'zgaradi, chunki u yerda yoziladi, qo'shni konteynerlarda esa yo'q"
      - "Hamma joyda o'zgaradi: hostname yadroda bitta global o'zgaruvchi sifatida turadi"
      - "O'z UTS namespace'ida bo'lsa, faqat shu konteynerda o'zgaradi, hostda yo'q"
      - "Hech qayerda o'zgarmaydi: `sethostname` konteyner ichidan doim rad etiladi"
    answer: 2
    explain: "`sethostname` UTS namespace obyektiga yozadi. Docker default'da har konteynerga o'z UTS namespace'ini beradi, shuning uchun o'zgarish faqat o'sha konteynerda ko'rinadi. `docker run --uts=host` bilan host namespace'iga ulansangiz, o'zgarish hostda va uni ulashgan hamma jarayonlarda ko'rinadi. Shuning uchun namespace'ni ulashish ham izolyatsiya qarori."
  - q: "Ikkita jarayonning `readlink /proc/<pid>/ns/net` natijasi bir xil: `net:[4026532314]`, lekin `.../ns/mnt` farq qiladi. Bu nimani bildiradi?"
    options:
      - "Network stack umumiy (interfeys, route, port), mount ko'rinishi esa har xil"
      - "Ular bitta konteynerning ikki jarayoni, `mnt` farqi tasodifiy raqam xolos"
      - "Fayl tizimi ko'rinishi umumiy, lekin har biri alohida tarmoq stack'ida ishlaydi"
      - "Bunday holat bo'lmaydi: namespace'lar doim to'liq to'plam bo'lib yaratiladi"
    answer: 0
    explain: "Har namespace turi mustaqil: bir xil inode raqami bir xil namespace degani. Kubernetes pod'ida konteynerlar shu sabab bitta network namespace'ni ulashadi (`localhost` orqali gaplashadi), lekin mount namespace'lari boshqa-boshqa (har birining o'z image fayl tizimi bor)."
  - q: "Time namespace'ni `unshare --time --boottime 100000` bilan yaratdingiz. Ichkarida `/proc/uptime` 102187 s ko'rsatdi, hostda 2187 s. Keyin ichkarida `date` ni qaytarib bo'ladimi?"
    options:
      - "Ha: time namespace `CLOCK_REALTIME` ni ham alohida ofset bilan beradi"
      - "Yo'q: ofset faqat monotonic va boottime'ga, wall clock umumiy"
      - "Ha, ichki root `date -s` bilan faqat shu namespace vaqtini o'zgartira oladi"
      - "Ha, lekin `unshare` `--fork` bilan chaqirilgan bo'lsa, ofset `date` ga ham o'tadi"
    answer: 1
    explain: "Time namespace faqat monotonic va boottime soatlariga ofset qo'shadi (konteynerni boshqa mashinaga ko'chirganda uptime uzilib qolmasligi uchun). Real vaqt soati (`CLOCK_REALTIME`) bitta va uni o'zgartirish `CAP_SYS_TIME` talab qiladi. 105-darsda soatlar farqi batafsil."
task:
  title: "Ikki jarayon qaysi namespace'larni ulashadi"
  prompt: |
    `sharedNamespaces(a, b)` funksiyasini yozing. Argumentlar - ikki jarayon uchun `ls -l /proc/<pid>/ns` dan olingan matn (har qatorda `nom -> tur:[inode]` ko'rinishi). Funksiya ikkala jarayonda ham bor va inode raqami bir xil bo'lgan namespace nomlarini alifbo tartibida qaytaradi.

    Qoidalar: matn qatorlarida `->` oldidagi so'z nom, undan keyin `[...]` ichidagi raqam inode. Faqat bir jarayonda uchraydigan nom hisobga olinmaydi. Bir xil nomning inode'lari farq qilsa, namespace ulashilmagan. Natija tekshiruvi: starter'dagi ikki matn uchun `["cgroup", "time", "user"]`, boshqa kirishlar uchun ham to'g'ri bo'lishi kerak.
  lang: ts
  starter: |
    // /proc/<pid>/ns ro'yxati matni: "uts -> uts:[4026531838]" kabi qatorlar.
    function parseNs(text: string): Record<string, string> {
      const out: Record<string, string> = {};
      for (const line of text.split("\n")) {
        const m = line.match(/(\w+)\s*->\s*\w+:\[(\d+)\]/);
        if (m) out[m[1]] = m[2];
      }
      return out;
    }

    function sharedNamespaces(a: string, b: string): string[] {
      const x = parseNs(a), y = parseNs(b);
      // TODO: ikkala jarayonda ham bor va inode bir xil bo'lgan nomlar, alifbo tartibida.
      return [];
    }

    const host = `
    cgroup -> cgroup:[4026531835]
    ipc -> ipc:[4026531839]
    mnt -> mnt:[4026531832]
    net -> net:[4026531833]
    pid -> pid:[4026531836]
    time -> time:[4026531834]
    user -> user:[4026531837]
    uts -> uts:[4026531838]`;
    const box = `
    cgroup -> cgroup:[4026531835]
    ipc -> ipc:[4026532312]
    mnt -> mnt:[4026532310]
    net -> net:[4026532314]
    pid -> pid:[4026532313]
    time -> time:[4026531834]
    user -> user:[4026531837]
    uts -> uts:[4026532311]`;
    console.log(sharedNamespaces(host, box));
  solution: |
    // /proc/<pid>/ns ro'yxati matni: "uts -> uts:[4026531838]" kabi qatorlar.
    function parseNs(text: string): Record<string, string> {
      const out: Record<string, string> = {};
      for (const line of text.split("\n")) {
        const m = line.match(/(\w+)\s*->\s*\w+:\[(\d+)\]/);
        if (m) out[m[1]] = m[2];
      }
      return out;
    }

    function sharedNamespaces(a: string, b: string): string[] {
      const x = parseNs(a), y = parseNs(b);
      return Object.keys(x).filter((k) => k in y && x[k] === y[k]).sort();
    }

    const host = `
    cgroup -> cgroup:[4026531835]
    ipc -> ipc:[4026531839]
    mnt -> mnt:[4026531832]
    net -> net:[4026531833]
    pid -> pid:[4026531836]
    time -> time:[4026531834]
    user -> user:[4026531837]
    uts -> uts:[4026531838]`;
    const box = `
    cgroup -> cgroup:[4026531835]
    ipc -> ipc:[4026532312]
    mnt -> mnt:[4026532310]
    net -> net:[4026532314]
    pid -> pid:[4026532313]
    time -> time:[4026531834]
    user -> user:[4026531837]
    uts -> uts:[4026532311]`;
    console.log(sharedNamespaces(host, box));
  solutionNotes: |
    - Faqat inode raqami namespace'ni aniqlaydi, tur nomi emas. Ikki jarayon bir namespace'da bo'lsa, `readlink` ikkalasida ham aynan bir xil `tur:[inode]` qaytaradi.
    - Nomlar bo'yicha kesishma olinadi: bir jarayonda yo'q yozuv (masalan eski kernel'da `time` yo'q) ulashilgan hisoblanmaydi.
    - Natija `sort()` bilan tartiblanadi, chunki `Object.keys` tartibi kirish matniga bog'liq.
    - Raqamlar qator sifatida solishtiriladi: 4026531835 JavaScript'da aniq ifodalanadi, lekin namespace ID'si hisob uchun emas, identifikator.
  checklist:
    - "Ikkala jarayonda ham bor nomlar olinadi"
    - "Inode raqami solishtiriladi, tur nomi emas"
    - "Natija alifbo tartibida"
    - "Bo'sh yoki kam qatorli kirish xato bermaydi"
---

## Muammo

Production'da Node.js servisingiz konteynerda ishlaydi. Ichkarida `ps` uni PID 1 deb ko'rsatadi, hostda esa PID 48211. `hostname` buyrug'i konteynerda `api-7f9c` deydi, hostda boshqa nom. Konteyner o'z `eth0` interfeysiga, o'z 3000 portiga va o'z `/` katalogiga ega, lekin hostda bu hech qayerda "konteyner" deb nomlangan obyekt sifatida ko'rinmaydi. Agar `ls /sys/kernel` ichidan `containers` degan katalog qidirsangiz, topolmaysiz.

Savol shu: izolyatsiyani nima beradi, agar kernel'da "konteyner" tushunchasi yo'q bo'lsa? Bu savolga javob bo'lmasa, konteyner xavfsizligi haqidagi har bir gap sehrga o'xshaydi: nega `--privileged` xavfli, nega `--net=host` tarmoq izolyatsiyasini olib tashlaydi, nega pod ichidagi konteynerlar bir-biriga `localhost` orqali ulanadi, nega `docker exec` yangi jarayonni aynan shu "devor" ichiga kiritadi. Javob: konteyner bir nechta mustaqil mexanizmning kombinatsiyasi. Birinchi mexanizm namespace'lar bo'lib, bu dars va keyingi uchtasi shu haqida.

## Asosiy g'oya

**Namespace** - global kernel resursini o'rab, o'sha namespace a'zolariga resursning shaxsiy nusxasi borday ko'rsatadigan abstraksiya. Namespace ichidagi o'zgarish faqat shu namespace a'zolariga ko'rinadi. Namespace resursni cheklamaydi (CPU, xotira cgroup'lar ishi, 95-darsdan), faqat nimani **ko'rishni** belgilaydi.

Linux'da sakkiz tur bor:

| Namespace | Flag | Nimani izolyatsiya qiladi | `/proc/<pid>/ns` |
|---|---|---|---|
| Mount | `CLONE_NEWNS` | mount nuqtalari ro'yxati | `mnt` |
| UTS | `CLONE_NEWUTS` | hostname va NIS domain nomi | `uts` |
| IPC | `CLONE_NEWIPC` | System V IPC va POSIX message queue | `ipc` |
| Network | `CLONE_NEWNET` | interfeyslar, route'lar, portlar, firewall | `net` |
| PID | `CLONE_NEWPID` | jarayon ID raqamlari | `pid` |
| User | `CLONE_NEWUSER` | UID va GID'lar, capability chegarasi | `user` |
| Cgroup | `CLONE_NEWCGROUP` | cgroup ierarxiyasining ildizi ko'rinishi | `cgroup` |
| Time | `CLONE_NEWTIME` | `CLOCK_MONOTONIC` va `CLOCK_BOOTTIME` ofseti | `time` |

Jadvaldagi ro'yxat `namespaces(7)` man sahifasiga mos. Mount namespace flagining nomi `CLONE_NEWNS` bo'lishining sababi tarixiy: u birinchi namespace turi edi va "NS" qisqartmasi faqat shuni bildirgan.

### Kernel'da qanday saqlanadi

Har jarayonning `task_struct`ida `nsproxy` ko'rsatkichi bor. `nsproxy` ichida `uts_ns`, `ipc_ns`, `mnt_ns`, `net_ns`, `cgroup_ns`, `time_ns` va `pid_ns_for_children` ko'rsatkichlari turadi (kernel manbasidagi `include/linux/nsproxy.h`). User namespace jarayonning credential'lari (`cred`) ichida yashaydi, PID namespace esa jarayonning PID obyektidan topiladi. Barcha namespace'larga bir xil bo'lgan jarayonlar bitta `nsproxy`ni ulashadi; bitta namespace almashtirilsa, `nsproxy` nusxalanadi va faqat bitta ko'rsatkich o'zgaradi.

```mermaid
flowchart LR
    A["jarayon A (host shell)"] --> P1["nsproxy 1"]
    B["jarayon B (konteyner)"] --> P2["nsproxy 2"]
    C["jarayon C (konteyner)"] --> P2
    P1 --> U1["uts_ns: host"]
    P1 --> N1["net_ns: host"]
    P1 --> M1["mnt_ns: host"]
    P2 --> U2["uts_ns: konteyner"]
    P2 --> N2["net_ns: konteyner"]
    P2 --> M2["mnt_ns: konteyner"]
```

Namespace bilan ishlash uchun to'rtta kirish nuqtasi bor:

- `clone(2)`: yangi jarayon yaratilganda `CLONE_NEW*` flag'lari bola uchun yangi namespace'lar yaratadi.
- `unshare(2)`: mavjud jarayon o'z namespace'laridan ajraladi.
- `setns(2)`: jarayon boshqa mavjud namespace'ga `/proc/<pid>/ns/<tur>` fayl descriptori orqali qo'shiladi. `docker exec` va `nsenter` shuni qiladi.
- `ioctl_ns(2)`: namespace'lar haqida ma'lumot oladi (ierarxiya, egasi).

Namespace yaratish (user namespace'dan tashqari) `CAP_SYS_ADMIN` talab qiladi, chunki yangi namespace ichida yaratuvchi global resursga o'xshash narsalarni o'zgartiradi. User namespace Linux 3.8 dan beri imtiyozsiz yaratiladi; shu sabab rootless konteynerlar ishlaydi (94-dars).

## Chuqurroq: ID, umr va chegaralar

### Namespace ID'si va /proc/<pid>/ns

Har jarayonda `/proc/<pid>/ns/` katalogi bor, uning ichida har tur uchun simvolik havola turadi. Havola matni `tur:[inode]` ko'rinishida; bir xil inode - bir xil namespace. Fayl tizimi turi `nsfs`. Shu havolani `open` qilsangiz, namespace'ga descriptor olasiz va uni `setns`ga bera olasiz.

`pid_for_children` va `time_for_children` havolalari alohida: ular yangi bolalar qaysi namespace'ga tushishini ko'rsatadi. Sababi, jarayonning o'zi PID va time namespace'ini almashtira olmaydi (umrbod bog'langan), faqat bolalar uchun almashtiradi. Shuning uchun `unshare --pid` ni `--fork`siz ishlatsangiz, `unshare` o'zi eski PID namespace'da qoladi, birinchi `fork` qilgan bolasi esa yangi namespace'da PID 1 bo'ladi.

### Namespace jarayonsiz ham yashaydi

Namespace kernel'da reference count bilan yashaydi. Uni ushlab turadigan narsalar: unda ishlayotgan jarayon, ochiq file descriptor (`/proc/<pid>/ns/...` ni `open` qilgan) va `/proc/<pid>/ns/...` fayliga bind mount. Hamma havola yo'qolsa, namespace yo'q qilinadi. Shu qoida bilan `ip netns add` ishlaydi: u `/run/netns/<nom>` faylini yaratib, unga yangi network namespace'ning `ns/net` faylini bind mount qiladi. Shundan keyin namespace jarayonsiz yashaydi, `ip netns exec` esa `setns` bilan unga qo'shiladi.

Bu konteyner runtime'lari uchun muhim: Kubernetes'da pod'ning network namespace'ini "pause" konteyneri ushlab turadi. Ilova konteyneri qayta ishga tushsa, network namespace (va IP manzil) o'zgarmaydi, chunki namespace ilova jarayoniga bog'liq emas.

### Limitlar va noto'g'ri tasavvurlar

`/proc/sys/user/max_*_namespaces` fayllari har user namespace uchun namespace turlari soniga chegara qo'yadi. Bu mashinada `max_user_namespaces` 64259; limitga yetsa, `clone` va `unshare` `ENOSPC` bilan tugaydi. Hosting va multi-tenant tizimlarda `0` qo'yib, rootless konteynerlarni o'chirish mumkin.

Ko'p kuzatiladigan noto'g'ri tasavvur: "namespace xavfsizlik chegarasi". Namespace faqat ko'rinishni o'zgartiradi. Jarayon baribir bitta kernel'da ishlaydi: kernel'dagi zaiflik, ruxsat berilgan `CAP_SYS_ADMIN` yoki `/proc`ga ulashilgan yozuv izolyatsiyani buzadi. Shuning uchun namespace capability'lar (86-dars), seccomp (90-dars) va MAC (89-dars) bilan birga ishlatiladi.

## Misol: unshare va namespace hayot davri

Avval real tizimda tekshiramiz. `unshare` buyrug'i `unshare(2)`/`clone(2)` ustidagi qobiq: `--uts --ipc --net --pid --mount --fork --mount-proc` besh namespace yaratadi va yangi `/proc` mount qiladi. Ichkarida jarayonlar va tarmoq ko'rinishini host bilan solishtiramiz:

```bash
unshare --uts --ipc --net --pid --mount --fork --mount-proc \
  bash -c 'ps -o pid,ppid,comm; ip -br link; hostname l92-box; hostname'
hostname
```

```text
    PID    PPID COMMAND
      1       0 bash
      2       1 ps
lo               DOWN           00:00:00:00:00:00 <LOOPBACK> 
l92-box
vm
```

Ichkarida `bash` PID 1, hostdagi barcha jarayonlar yo'q, tarmoqda faqat o'chiq `lo` bor, hostname o'zgardi, lekin tashqarida `vm` qoldi. Syscall darajasida bu bitta `unshare` va bitta `clone`:

```bash
strace -e trace=unshare,clone unshare --uts --pid --fork sleep 0
```

```text
unshare(CLONE_NEWUTS|CLONE_NEWPID) = 0
clone(child_stack=NULL, flags=CLONE_CHILD_CLEARTID|CLONE_CHILD_SETTID|SIGCHLD, child_tidptr=0x7f2ae12f0a10) = 25849
```

`unshare` jarayoni o'zi UTS namespace'ga o'tdi, PID uchun esa faqat keyingi `clone` bolasi yangi namespace'ga tushdi. Endi namespace jarayonsiz yashashini ko'ramiz: `unshare --uts=/tmp/l92/uts` yangi UTS namespace'ni fayl ustiga bind mount qiladi, buyruq tugagach jarayon yo'q:

```bash
touch /tmp/l92/uts
unshare --uts=/tmp/l92/uts hostname l92-persist
lsns -t uts -o NS,TYPE,NPROCS,PID,COMMAND
nsenter --uts=/tmp/l92/uts hostname
umount /tmp/l92/uts
```

```text
        NS TYPE NPROCS PID COMMAND
4026531838 uts     120   2 kthreadd
4026532310 uts       0     
l92-persist
```

Ikkinchi qatorda `NPROCS 0`, PID va COMMAND bo'sh: namespace tirik, lekin unda jarayon yo'q. `nsenter` unga `setns` bilan kirib, `hostname` o'qiydi va `l92-persist` ni ko'radi. `umount` dan keyin oxirgi havola yo'qoladi va namespace o'chadi. Bu mexanizmni laboratoriyada modellaymiz.

Birinchi blokda flag'lar: son sifatida `unshare(CLONE_NEWUTS|CLONE_NEWPID)` nimaga teng, docker kabi to'plam qanday bo'ladi. Qiymatlar `/usr/include/linux/sched.h` dan.

```os run
const NS = [
  { nom: "mnt", flag: 0x00020000, ism: "CLONE_NEWNS", izolyatsiya: "mount nuqtalari" },
  { nom: "cgroup", flag: 0x02000000, ism: "CLONE_NEWCGROUP", izolyatsiya: "cgroup ildizi" },
  { nom: "uts", flag: 0x04000000, ism: "CLONE_NEWUTS", izolyatsiya: "hostname" },
  { nom: "ipc", flag: 0x08000000, ism: "CLONE_NEWIPC", izolyatsiya: "SysV IPC, mqueue" },
  { nom: "user", flag: 0x10000000, ism: "CLONE_NEWUSER", izolyatsiya: "UID/GID" },
  { nom: "pid", flag: 0x20000000, ism: "CLONE_NEWPID", izolyatsiya: "PID raqamlari" },
  { nom: "net", flag: 0x40000000, ism: "CLONE_NEWNET", izolyatsiya: "tarmoq stack'i" },
  { nom: "time", flag: 0x00000080, ism: "CLONE_NEWTIME", izolyatsiya: "monotonic/boottime" },
];
const hex = (n: number) => "0x" + n.toString(16).padStart(8, "0");
const decode = (flags: number) => NS.filter((n) => (flags & n.flag) !== 0).map((n) => n.nom);
// Imtiyozsiz chaqiruvda CAP_SYS_ADMIN kerak, agar user namespace yaratilmasa: --user bor bo'lsa, qolganlari uning ichida yaratiladi.
const needsAdmin = (flags: number) => (flags & NS[4].flag) === 0 && (flags & NS.reduce((a, n) => a | n.flag, 0)) !== 0;

os.table(NS.map((n) => ({ nom: n.nom, flag: n.ism, qiymat: hex(n.flag), izolyatsiya: n.izolyatsiya })));
const calls: [string, number][] = [
  ["unshare --uts --pid --fork", 0x04000000 | 0x20000000],
  ["konteyner: mnt+uts+ipc+pid+net+cgroup", 0x00020000 | 0x04000000 | 0x08000000 | 0x20000000 | 0x40000000 | 0x02000000],
  ["unshare --user", 0x10000000],
  ["unshare --user --net", 0x10000000 | 0x40000000],
];
os.table(calls.map(([nom, f]) => ({ chaqiruv: nom, flags: hex(f), namespace: decode(f).join("+"), "CAP_SYS_ADMIN": needsAdmin(f) ? "kerak" : "kerak emas" })));
```

```text
 nom    | flag            | qiymat     | izolyatsiya
--------+-----------------+------------+--------------------
 mnt    | CLONE_NEWNS     | 0x00020000 | mount nuqtalari
 cgroup | CLONE_NEWCGROUP | 0x02000000 | cgroup ildizi
 uts    | CLONE_NEWUTS    | 0x04000000 | hostname
 ipc    | CLONE_NEWIPC    | 0x08000000 | SysV IPC, mqueue
 user   | CLONE_NEWUSER   | 0x10000000 | UID/GID
 pid    | CLONE_NEWPID    | 0x20000000 | PID raqamlari
 net    | CLONE_NEWNET    | 0x40000000 | tarmoq stack'i
 time   | CLONE_NEWTIME   | 0x00000080 | monotonic/boottime
 chaqiruv                              | flags      | namespace                  | CAP_SYS_ADMIN
---------------------------------------+------------+----------------------------+---------------
 unshare --uts --pid --fork            | 0x24000000 | uts+pid                    | kerak
 konteyner: mnt+uts+ipc+pid+net+cgroup | 0x6e020000 | mnt+cgroup+uts+ipc+pid+net | kerak
 unshare --user                        | 0x10000000 | user                       | kerak emas
 unshare --user --net                  | 0x50000000 | user+net                   | kerak emas
```

Birinchi jadval `sched.h` qiymatlarini beradi. `CLONE_NEWTIME` boshqalardan farqli kichik bit (0x80). Ikkinchi jadvalda `unshare --uts --pid` bitta son (0x24000000), `docker run` kabi to'plam esa olti bit. `--user` yolg'iz imtiyoz so'ramaydi. Oxirgi ustun soddalashtirilgan qoida: `--user --net` rootless foydalanuvchi uchun ishlaydi, chunki kernel avval user namespace yaratadi va `net` namespace'ni uning ichida, shu namespace'ning capability'lari bilan yaratadi. Haqiqiy tekshiruv kernel'da `ns_capable` orqali, yaratilayotgan namespace'ning egasi user namespace'iga nisbatan bajariladi.

Endi namespace hayot davrini modellaymiz: registrda har namespace uchun jarayonlar, ochiq descriptor'lar va bind mount'lar sanaladi. Hammasi nolga tushsa, namespace yo'q qilinadi. Boshlang'ich ID'lar shu mashinadagi `readlink` natijalari:

```os run
type Ns = { id: number; tur: string; procs: Set<number>; fds: number; mounts: string[] };
const all = new Map<number, Ns>();
const proc = new Map<number, Record<string, number>>();
let next = 4026532310;
const initial: Record<string, number> = { mnt: 4026531832, net: 4026531833, time: 4026531834, cgroup: 4026531835, pid: 4026531836, user: 4026531837, uts: 4026531838, ipc: 4026531839 };
for (const [tur, id] of Object.entries(initial)) all.set(id, { id, tur, procs: new Set([1]), fds: 0, mounts: [] });
proc.set(1, { ...initial });

const alive = (n: Ns) => n.procs.size + n.fds + n.mounts.length > 0;
function unshare(pid: number, tur: string) {
  const n: Ns = { id: next++, tur, procs: new Set([pid]), fds: 0, mounts: [] };
  all.set(n.id, n);
  const cur = proc.get(pid)!;
  all.get(cur[tur])!.procs.delete(pid);
  cur[tur] = n.id;
  return n;
}
function exit(pid: number) {
  for (const id of Object.values(proc.get(pid)!)) all.get(id)!.procs.delete(pid);
  proc.delete(pid);
}
function gc(log: string) {
  for (const [id, n] of all) if (!alive(n)) { all.delete(id); console.log(`  ${n.tur}:[${id}] yo'q qilindi (${log})`); }
}
function lsns(tur: string) {
  os.table([...all.values()].filter((n) => n.tur === tur).map((n) => ({ NS: n.id, TYPE: n.tur, NPROCS: n.procs.size, bind: n.mounts.join(",") || "-" })));
}

proc.set(100, { ...initial });
all.get(initial.uts)!.procs.add(100);
console.log("1) jarayon 100 unshare(CLONE_NEWUTS) chaqirdi");
const box = unshare(100, "uts");
lsns("uts");
console.log("2) /tmp/l92/uts ga bind mount qilindi");
box.mounts.push("/tmp/l92/uts");
console.log("3) jarayon 100 tugadi");
exit(100);
gc("hali havolalar bor");
lsns("uts");
console.log("4) umount /tmp/l92/uts");
box.mounts.length = 0;
gc("oxirgi havola yo'qoldi");
lsns("uts");
```

```text
1) jarayon 100 unshare(CLONE_NEWUTS) chaqirdi
 NS         | TYPE | NPROCS | bind
------------+------+--------+------
 4026531838 | uts  | 1      | -
 4026532310 | uts  | 1      | -
2) /tmp/l92/uts ga bind mount qilindi
3) jarayon 100 tugadi
 NS         | TYPE | NPROCS | bind
------------+------+--------+--------------
 4026531838 | uts  | 1      | -
 4026532310 | uts  | 0      | /tmp/l92/uts
4) umount /tmp/l92/uts
  uts:[4026532310] yo'q qilindi (oxirgi havola yo'qoldi)
 NS         | TYPE | NPROCS | bind
------------+------+--------+------
 4026531838 | uts  | 1      | -
```

Jadval `lsns` ustunlarini takrorlaydi. Uchinchi qadamdan keyin `NPROCS 0`, lekin namespace jadvalda qolgan: uni mount ushlab turibdi. Faqat to'rtinchi qadamda yo'qoladi. Real kernel'da "havolalar" ko'proq (ochiq fd, ierarxiyadagi bolalar user namespace'lar, nsfs inode'lari), lekin asosiy qoida shu: umrni jarayonlar emas, referencelar belgilaydi.

### Mashq: ikki jarayon qaysi namespace'larni ulashadi

Quyida ikki `ls -l /proc/<pid>/ns` ro'yxati: host jarayoni va yuqoridagi `unshare` konteyneri. `sharedNamespaces` ni to'ldiring.

```os run
// /proc/<pid>/ns ro'yxati matni: "uts -> uts:[4026531838]" kabi qatorlar.
function parseNs(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of text.split("\n")) {
    const m = line.match(/(\w+)\s*->\s*\w+:\[(\d+)\]/);
    if (m) out[m[1]] = m[2];
  }
  return out;
}

function sharedNamespaces(a: string, b: string): string[] {
  const x = parseNs(a), y = parseNs(b);
  // TODO: ikkala jarayonda ham bor va inode bir xil bo'lgan nomlar, alifbo tartibida.
  return [];
}

const host = `
cgroup -> cgroup:[4026531835]
ipc -> ipc:[4026531839]
mnt -> mnt:[4026531832]
net -> net:[4026531833]
pid -> pid:[4026531836]
time -> time:[4026531834]
user -> user:[4026531837]
uts -> uts:[4026531838]`;
const box = `
cgroup -> cgroup:[4026531835]
ipc -> ipc:[4026532312]
mnt -> mnt:[4026532310]
net -> net:[4026532314]
pid -> pid:[4026532313]
time -> time:[4026531834]
user -> user:[4026531837]
uts -> uts:[4026532311]`;
console.log(sharedNamespaces(host, box));
```

```os test
const L = (rows: string[]) => rows.join("\n");
const full = L(["cgroup -> cgroup:[1]", "ipc -> ipc:[2]", "mnt -> mnt:[3]", "net -> net:[4]", "pid -> pid:[5]", "time -> time:[6]", "user -> user:[7]", "uts -> uts:[8]"]);
check("host va konteyner: cgroup, time, user ulashilgan", () => JSON.stringify(sharedNamespaces(host, box)) === JSON.stringify(["cgroup", "time", "user"]));
check("bir xil ro'yxat: sakkizta namespace, alifbo tartibida", () => JSON.stringify(sharedNamespaces(full, full)) === JSON.stringify(["cgroup", "ipc", "mnt", "net", "pid", "time", "user", "uts"]));
check("faqat net ulashilgan (pod kabi)", () => JSON.stringify(sharedNamespaces("net -> net:[9]\nuts -> uts:[1]", "net -> net:[9]\nuts -> uts:[2]")) === JSON.stringify(["net"]));
check("bir jarayonda yo'q nom hisobga olinmaydi", () => JSON.stringify(sharedNamespaces("time -> time:[6]\nuts -> uts:[8]", "uts -> uts:[8]")) === JSON.stringify(["uts"]));
check("hech narsa ulashilmasa bo'sh massiv", () => sharedNamespaces("uts -> uts:[1]", "uts -> uts:[2]").length === 0);
```

## Qachon qo'llamaslik kerak

Namespace'ni xavfsizlik chegarasi sifatida ishlatmang. Ishonchsiz kod uchun namespace + seccomp + capability'larni kamaytirish + MAC kombinatsiyasi yoki alohida virtualizatsiya (100-dars) kerak. Namespace hech qachon CPU, xotira, disk yoki tarmoq o'tkazuvchanligini cheklamaydi: kod xotirani tugatsa, qo'shni konteynerlar ham azob chekadi, to'g'ri chegara cgroup bilan beriladi.

Ikkinchi holat: har narsani host namespace'iga ulash (`--net=host`, `--pid=host`, `--ipc=host`). Bu ba'zan qonuniy: monitoring agentlari (node exporter) host PID'larini ko'rishi kerak, yuqori tezlikli tarmoq ilovalari bridge'ni chetlab o'tadi. Lekin bunda mos izolyatsiya yo'qoladi: `--pid=host` bilan konteyner hostdagi har jarayonga signal yubora oladi (capability'lar ruxsat bersa), `--net=host` bilan host portlari konteyner uchun ochiq.

Uchinchi holat: user namespace'siz root. Konteyner ichidagi UID 0 hostda ham UID 0 bo'lsa, ichkaridagi "root" faylga ruxsat tekshiruvlarida haqiqiy root. Namespace flag'ini yoqish yetmaydi: nima ulashilgani va qaysi UID ishlatilgani ham muhim.

## Production'da

Konteyner ichidan ko'rinadigan ma'lumotlar: `ls -l /proc/self/ns` (qaysi namespace'lar hostnikidan farq qiladi), `cat /proc/1/status | grep NSpid` (PID'ning har darajadagi qiymati). Hostdan: `lsns` (barcha namespace'lar, NPROCS va egasi), `lsns -t net` (faqat tarmoq), `nsenter -t <PID> -n ss -tlnp` (konteyner network namespace'ida host `ss`ni ishlatish: konteynerda `ss` o'rnatilmagan bo'lsa ham). Debugging uchun `nsenter -t <PID> -m -u -i -n -p` konteyner jarayonining barcha namespace'lariga kiradi, `docker exec`ning asosi shu.

Kuzatiladigan signal'lar: `lsns` da `NPROCS 0` namespace'lari ko'payib borsa, kimdir bind mount yoki descriptor'ni qoldirmoqda (`findmnt -t nsfs`). `ENOSPC` bilan `unshare` yiqilsa, `/proc/sys/user/max_*_namespaces` va hozirgi sonni (`lsns | wc -l`) tekshiring. Kubernetes'da `hostNetwork`, `hostPID`, `hostIPC` pod spetsifikatsiyasidagi flag'lar shu namespace ulashishini bildiradi; ularni audit qilish arzon xavfsizlik tekshiruvi.

## Xulosa

- Konteyner kernel obyekti emas: namespace'lar (nimani ko'rish) va cgroup'lar (qancha ishlatish) yig'indisi.
- Sakkiz tur bor: mnt, uts, ipc, net, pid, user, cgroup, time; har birining o'z `CLONE_NEW*` flag'i va `/proc/<pid>/ns/<tur>` havolasi.
- `clone` bola uchun, `unshare` jarayonning o'zi uchun, `setns` mavjud namespace'ga kirish uchun; PID va time namespace faqat bolalarga ta'sir qiladi.
- Namespace jarayonlarsiz ham yashaydi, agar bind mount yoki ochiq descriptor ushlab tursa (`ip netns`, pod'ning pause konteyneri shunga tayanadi).
- Namespace faqat ko'rinishni o'zgartiradi: resurs cheklovi cgroup'da, himoya capability, seccomp va MAC'da.
