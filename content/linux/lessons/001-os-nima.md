---
n: 1
slug: os-nima
title: "Kurs, laboratoriya va operatsion tizim nima: kernel va user space"
summary: "Kurs qanday ishlashi va brauzerdagi `os` laboratoriyasi: `os run` va `os test` bloklari, deterministik o'quv modellari, generator dasturlar va strace uslubidagi log. Operatsion tizim nima uchun kerak, kernel va user space chegarasi nimani himoya qiladi, dastur kernel'dan faqat system call orqali nima so'raydi. Real `strace`, `ps` va `dd` o'lchovlari bilan baytma-bayt yozish nega 100 000 martaga qimmat ekani ko'rsatiladi, laboratoriyada esa bir xil ish turli sondagi system call bilan bajariladi."
duration: 60
sources:
  - id: ostep
    note: "2-bob (virtualization, concurrency, persistence uch g'oyasi) va 6-bob (limited direct execution: user mode, kernel mode, system call)"
  - id: tlpi
    note: "2-bob (kernel vazifalari, kernel mode va user mode, system call va library function farqi)"
  - id: love-lkd
    note: "1-bob (Linux kernel'ga kirish, monolit kernel) va 5-bob (system call)"
quiz:
  - q: "Node.js jarayoni ustida `strace` ishlatdingiz va `write(1, \"salom\\n\", 6) = 6` qatorini ko'rdingiz. Bu qatorda aynan nima sodir bo'ldi?"
    options:
      - "Node.js 1-raqamli faylga ketma-ket 6 marta yozdi va har safar muvaffaqiyatli tugatdi"
      - "libuv terminalga 6 baytni o'zi chiqardi, kernel'ga esa bu haqda faqat xabar berdi"
      - "Jarayon fd 1 ga 6 bayt yozishni so'radi, kernel 6 bayt yozilganini qaytardi"
      - "Kernel jarayonning xotirasidan 6 bayt o'qidi va ularni PID'i 1 bo'lgan jarayonga uzatdi"
    answer: 2
    explain: "`write(fd, buf, count)` - system call: birinchi argument file descriptor (1 - stdout), oxirgi argument so'ralgan bayt soni, `= 6` esa kernel qaytargan haqiqatda yozilgan bayt soni. Terminalga chiqarishni libuv emas, kernel bajaradi, jarayon esa faqat so'raydi. 1-raqam PID emas, file descriptor."
  - q: "Darsdagi `dd` o'lchovida 4 MiB `bs=1` bilan ko'chirilganda `sys` vaqti 0.475 s, `bs=4096` bilan esa deyarli nol bo'ldi. Ikkala holatda ham ma'lumot bir xil. Nega farq shunchalik katta?"
    options:
      - "`bs=1` da read va write 4 milliondan chaqiriladi, `bs=4096` da esa 1024 martadan"
      - "`bs=1` da disk sekin ishlaydi, chunki har bir baytlik yozuv fizik diskka alohida tushadi"
      - "`bs=4096` da kernel katta bloklarni bir nechta yadroga bo'lib, parallel ravishda ko'chiradi"
      - "`bs=4096` da `dd` system call ishlatmaydi: xotira ichida nusxalaydi"
    answer: 0
    explain: "`/dev/zero` va `/dev/null` disk emas, shuning uchun vaqt ma'lumot hajmiga emas, system call soniga bog'liq. Har chaqiruv rejim o'tishi va kernel'ning kirish-chiqish kodini talab qiladi. Katta blok chaqiruvlar sonini 4096 marta kamaytiradi. `dd` har ikki holatda ham `read` va `write` ishlatadi."
  - q: "`ps -eo pid,ppid,comm` chiqishida `kthreadd` (PID 2) va uning bolalari `kworker/...`, `ksoftirqd/0` ko'rinadi. Ular haqida qaysi gap to'g'ri?"
    options:
      - "Bu oddiy user space dasturlari: nomidagi `k` ular kernel bilan ishlashini bildiradi, xolos"
      - "Bu foydalanuvchi ishga tushirgan fon xizmatlari: root ularni `kill -9` bilan o'chira oladi"
      - "Bular jarayon emas, kernel hisoblagichlari: `ps` ko'rsatish uchun ularga PID o'ylab topadi"
      - "Bular kernel thread'lari: user address space'i yo'q, kernel mode'da ishlaydi"
    answer: 3
    explain: "Kernel thread'lar fon ishlarni (workqueue, softirq, RCU) bajarish uchun kernel ichida yaratiladi, `ps` ularni qavs ichida (`[kthreadd]`) ko'rsatadi, PPID 2. Ularda foydalanuvchi dasturining xotirasi yo'q. Ularni foydalanuvchi o'chira olmaydi va ular oddiy dastur emas."
  - q: "Node.js dasturi `fs.readFileSync('/var/log/app.log')` chaqirdi. Diskdan baytlarni haqiqatda kim o'qiydi?"
    options:
      - "V8 dvigateli: JavaScript kodini u bajaradi, demak diskdan baytlarni ham o'zi o'qiydi"
      - "Kernel: Node.js va libc undan `openat`, `read` kabi system call'lar orqali so'raydi"
      - "libuv: u fayl kirish-chiqishini thread pool'da o'zi amalga oshiradi, kernel'siz"
      - "Shell: jarayonni u ishga tushirgani uchun fayllarni ham jarayon nomidan u o'qiydi"
    answer: 1
    explain: "User space kodi (V8, libuv, libc) qurilmaga to'g'ridan-to'g'ri murojaat qila olmaydi: protsessor bunga ruxsat bermaydi. Fayl tizimi, page cache va disk drayveri kernel'da. Ilova faqat system call chaqiradi. libuv thread pool ishlatsa ham, o'sha thread'lar ham oxirida `read` system call'ini chaqiradi."
  - q: "Laboratoriya logida `open(\"/nope\", \"r\") = -1 ENOENT`, real `strace` da esa o'xshash chaqiruv `openat(AT_FDCWD, ...)` ko'rinadi. Bu farq haqida to'g'ri xulosa qaysi?"
    options:
      - "Model xato ishlagan: real Linux'da `open` nomli system call umuman mavjud emas, xolos"
      - "Ikkalasi turli xatti-harakat: `openat` relativ yo'l talab qiladi, `open` esa absolyut yo'l"
      - "Model soddalashtirilgan: real Linux'da glibc `open()` ni `openat` system call bilan bajaradi"
      - "`ENOENT` modelning o'z belgisi: real kernel mavjud bo'lmagan fayl uchun boshqa kod beradi"
    answer: 2
    explain: "Model system call nomlarini soddalashtirgan (`open`, `fork`, `exit`), real x86-64 jadvalida ular `openat`, `clone`, `exit_group` kabi ko'rinadi (darsdagi `os.syscalls`). Xatolik qoidasi (qaytish qiymati -1, sabab `errno`'da) haqiqiy Linux bilan bir xil. Modelni real natija deb qabul qilmang."
  - q: "Linux monolit kernel: fayl tizimlari, tarmoq steki va drayverlar bitta kernel address space'ida ishlaydi. Bundan nima kelib chiqadi?"
    options:
      - "Drayverdagi xato faqat o'sha drayverni ishdan chiqaradi, kernel'ning qolgan qismi ishlayveradi"
      - "Kernel'dagi xato butun tizimni to'xtatishi mumkin, jarayonniki esa odatda faqat o'zini"
      - "Kernel kodi drayverlar bilan birga sandbox ichida ishlaydi, shuning uchun uning xatosi xavfsiz"
      - "User space dasturlari ham o'sha address space'da bo'lgani uchun kernel xotirasiga erkin yozadi"
    answer: 1
    explain: "Kernel mode'da hech qanday ichki to'siq yo'q: kernel kodi barcha xotiraga murojaat qila oladi, shuning uchun uning xatosi tizim darajasidagi buzilishga olib boradi (`kernel panic`). User space xatosi (masalan, noto'g'ri ko'rsatkich) esa protsessor tomonidan ushlanadi va kernel faqat o'sha jarayonga signal yuboradi. Kernel xotirasi user kodidan yopiq, shuning uchun user space dasturlari unga erkin yozadi degan fikr ham noto'g'ri."
task:
  title: "Chunk bilan yozuvchi dastur"
  prompt: |
    `makeWriter(total, chunk)` funksiyasini yozing. U `os.Kernel` uchun dastur (generator funksiya) qaytaradi. Dastur tty'ga jami `total` ta `"x"` belgisini yozadi, har `write` system call'ida ko'pi bilan `chunk` bayt (oxirgisi qisqaroq bo'lishi mumkin) va `0` bilan tugaydi.

    Misol: `makeWriter(10, 4)` uchta `write` bajaradi (4, 4 va 2 bayt), `makeWriter(100, 25)` to'rtta, `makeWriter(0, 8)` bitta ham emas.

    Starter har doim bir baytdan yozadi: natija to'g'ri, lekin system call soni ortiqcha. Testlar kernel'ni ishga tushirib, logdagi `write(` qatorlari sonini va terminalga yozilgan umumiy bayt sonini tekshiradi.
  lang: ts
  starter: |
    // total ta "x" belgini tty'ga yozadigan dastur; har write'da ko'pi bilan chunk bayt.
    function makeWriter(total: number, chunk: number) {
      return function* writer(sys: any) {
        // TODO: har chaqiruvda chunk baytgacha yozing (hozir har doim 1 bayt).
        let left = total;
        while (left > 0) {
          yield sys.write(1, "x");
          left -= 1;
        }
        return 0;
      };
    }

    function syscallCount(total: number, chunk: number) {
      const k = new os.Kernel();
      k.spawn(makeWriter(total, chunk), { name: "writer" });
      k.run();
      return k.logs.filter((l) => l.includes("] write(")).length;
    }

    console.log("12 bayt, chunk 4:", syscallCount(12, 4), "write");
  solution: |
    // total ta "x" belgini tty'ga yozadigan dastur; har write'da ko'pi bilan chunk bayt.
    function makeWriter(total: number, chunk: number) {
      return function* writer(sys: any) {
        let left = total;
        while (left > 0) {
          const n = Math.min(chunk, left);
          yield sys.write(1, "x".repeat(n));
          left -= n;
        }
        return 0;
      };
    }

    function syscallCount(total: number, chunk: number) {
      const k = new os.Kernel();
      k.spawn(makeWriter(total, chunk), { name: "writer" });
      k.run();
      return k.logs.filter((l) => l.includes("] write(")).length;
    }

    console.log("12 bayt, chunk 4:", syscallCount(12, 4), "write");
  solutionNotes: |
    - Har `yield sys.write(...)` bitta system call. Bitta chaqiruvda `chunk` baytgacha uzatish chaqiruvlar sonini `ceil(total / chunk)` ga tushiradi, yozilgan ma'lumot esa o'zgarmaydi.
    - Oxirgi blok qisqa bo'lishi mumkin: `Math.min(chunk, left)` ortiqcha bayt yozishdan saqlaydi (10 bayt, chunk 4: 4, 4, 2).
    - `total = 0` da sikl bajarilmaydi va bitta ham `write` yo'q: bo'sh chaqiruv yuborish ham system call narxini to'laydi.
    - Bu `dd bs=1` va `bs=4096` farqining modeldagi ko'rinishi: vaqt baytga emas, chaqiruvga bog'liq.
  checklist:
    - "Har `write` ko'pi bilan `chunk` bayt uzatadi"
    - "Oxirgi qisqa blok to'g'ri yoziladi (`Math.min`)"
    - "`total` ga teng bayt yoziladi, ortiq ham kam ham emas"
    - "`total = 0` da `write` chaqirilmaydi"
---

## Muammo

Production'da siz bir necha marta shunday vaziyatga duch kelgansiz: Node.js servis log yozadi, CPU yuklamasi yuqori, lekin profayler "sizning kodingiz" ulushini kichik ko'rsatadi. `top` da `us` (user) ustuni kichik, `sy` (system) ustuni katta. Yoki konteyner `OOMKilled` bo'ladi, ilova esa o'z xotirasini atigi 300 MB deb hisoblagan. Yoki `ls` buyrug'i ishlaydi, lekin `strace` ostida yuzlab qator chiqaradi va ularning ko'pi nimaga kerakligi tushunarsiz.

Bu savollarning umumiy ildizi bitta: dasturingiz mashinada yagona ijrochi emas. Uning ostida kernel turibdi, va dastur kernel'siz deyarli hech narsa qila olmaydi: faylni ochish, tarmoqqa yozish, xotira olish, yangi jarayon yaratish, hatto "hozir soat necha" deb so'rash ham kernel bilan muloqot. Bu muloqot qanday tuzilgani, nima uchun shunday loyihalangani va qancha turishini bilmasdan, yuqoridagi savollarga javob izlash topishmoqqa aylanadi.

Bu kurs shu qatlamni tizimli o'rgatadi. Birinchi darsda ikki narsa qilamiz: kurs va brauzerdagi laboratoriya qanday ishlashini ko'rsatamiz, so'ng operatsion tizimning eng asosiy g'oyasini - kernel va user space chegarasini - real asbob chiqishlari va laboratoriya bilan ochamiz.

## Asosiy g'oya

### Kurs qanday tuzilgan

Kurs 112 ta darsdan iborat va 13 ta modulga bo'lingan. Har modul oldingisiga tayanadi.

| Modul | Darslar | Mavzu |
|-------|---------|-------|
| 1 | 1-7 | Asoslar: kernel, CPU rejimlari, system call, boot, terminal, hujjatlar |
| 2 | 8-16 | Shell va buyruq qatori |
| 3 | 17-26 | Jarayonlar: fork, exec, wait, zombie, thread, ELF, limitlar |
| 4 | 27-35 | CPU scheduling: CFS, EEVDF, cgroup throttling |
| 5 | 36-50 | Xotira: page table, page fault, mmap, page cache, OOM |
| 6 | 51-56 | Sinxronizatsiya: race, atomic, futex, deadlock |
| 7 | 57-62 | Signal va IPC |
| 8 | 63-75 | Fayl tizimlari: inode, ext4, journaling, fsync |
| 9 | 76-82 | I/O: epoll, io_uring |
| 10 | 83-91 | Foydalanuvchilar va xavfsizlik |
| 11 | 92-100 | Konteynerlar ostida: namespace va cgroup |
| 12 | 101-105 | systemd |
| 13 | 106-112 | Performance va debugging |

Har dars bir xil tartibda yoziladi: avval production'dagi aniq muammo, so'ng mexanizm, uning ichki tafsiloti, laboratoriyadagi isbot, mexanizm zarar beradigan holatlar, oxirida nimani o'lchash kerakligi. Har darsda bitta mashq va qisqa test bor.

### Laboratoriya: `os run` va `os test`

Darslardagi `os run` bloklari brauzerning o'zida ishlaydi. Bu TypeScript kod; unga `os` nomli kutubxona avtomatik ulanadi. Blokni tahrirlab qayta ishga tushirishingiz mumkin. `import`, `fetch`, `require` va Node.js global'lari (`Buffer`, `process`) yo'q, bitta blok 5 soniyadan ko'p ishlay olmaydi. Har blok mustaqil: boshqa blokdagi o'zgaruvchilar ko'rinmaydi.

Eng muhim qoida: laboratoriya haqiqiy kernel'ga chiqmaydi. `os` ichidagi hamma narsa deterministik **o'quv modeli**: jarayonlar, scheduler, virtual xotira, fayl tizimi, thread'lar uchun alohida model. Ularning natijasi har safar bir xil, shuning uchun dars matnidagi `text` blok blokning aynan shu chiqishi. Modellar real Linux'ning mexanizmini ko'rsatish uchun soddalashtirilgan: bitta CPU, mantiqiy vaqt, real tarmoq va diskka kirish yo'q. Modelning qayeri real Linux'dan farq qilishini har darsda aytib boramiz. Real asbob (`strace`, `ps`, `vmstat`, `/proc`) chiqishlari esa alohida, oddiy `bash` va `text` bloklarida, haqiqiy Ubuntu 24.04 mashinasida (kernel 6.18) olingan.

Mashq ikki blokdan iborat: `os run` (starter, to'ldirishingiz kerak bo'lgan funksiya bilan) va undan keyin `os test` (testlar). Starter xatosiz ishlaydi, lekin kamida bitta testdan yiqiladi. Testlar `check("nom", () => shart)` ko'rinishida. Hamma testdan o'tgach mashq tugaydi.

### Kernel modeli: generator dasturlar va strace logi

Jarayonlar, signal va pipe haqidagi darslarning ko'pi `os.Kernel` ustiga quriladi. Unda dastur - generator funksiya. Har `yield sys.<syscall>(...)` kernel'ga kirish, ya'ni bitta system call. Kernel uni bajaradi va natijani `yield` ifodasining qiymati sifatida qaytaradi:

- `yield sys.getpid()`, `yield sys.write(1, "matn")`, `yield sys.open(...)`, `yield sys.fork(bolaDastur)`, `yield sys.wait()` va hokazo.
- `return 0` - `exit(0)`. Xato bo'lsa chaqiruv `-1` qaytaradi va sabab `sys.errno` da (`"ENOENT"`, `"ECHILD"`, `"EPIPE"`).
- Kernel round robin bilan har navbatda bitta system call bajaradi va strace uslubidagi qator yozadi: `[pid   2] write(1, "salom\n") = 6`. Qatorlar `k.logs` massivida (yoki `trace: true` bilan darhol konsolda). Bloklangan chaqiruv `<bloklandi: wait>`, uyg'onishi `<... wait resumed>` bilan ko'rinadi.
- `new os.Kernel()` default holatda PID 1 sifatida oddiy `init` yaratadi: u yetim qolgan bolalarni yig'adi. `k.spawn(dastur)` yangi jarayonni shell'dan ishga tushirilgandek init'ning bolasi qiladi, `k.run()` hamma jarayon tugagunicha yoki bloklanguncha ishlatadi va `{ reason, steps, blocked }` qaytaradi.

Bu nega foydali? Haqiqiy tizimda jarayonning har bir tashqi ta'siri system call orqali o'tadi, va modelda ham shunday: generator ichida `yield` dan boshqa tashqi dunyoga chiqish yo'li yo'q. Shu sabab log - jarayonning kernel bilan butun yozishmasi.

### Operatsion tizim nima uchun kerak

Operatsion tizimning ikki vazifasi bor. Birinchisi - **abstraksiya**: protsessor, RAM va disk jihozlari o'rniga dasturchiga qulay tushunchalar beradi: jarayon (o'z CPU'si bor deb o'ylaydigan dastur), address space (o'z xotirasi), fayl (nomlangan baytlar ketma-ketligi), socket. OSTEP kitobi buni uch g'oyaga ajratadi: virtualization (CPU va xotirani ko'p dasturga bo'lib berish), concurrency (bir vaqtda ishlash muammolari) va persistence (ma'lumotni saqlash). Kursning modullari shu uch o'qqa mos keladi.

Ikkinchi vazifa - **resurslarni boshqarish va himoya**. Ko'p dastur bir mashinada ishlaydi va bir-birining xotirasini o'qimasligi, diskni to'ldirib tashlamasligi, protsessorni egallab olmasligi kerak. Buni dasturlarning o'zi kelishib hal qilolmaydi: kimdir xato qiladi yoki yomon niyatli bo'ladi. Shuning uchun tartibni majburlaydigan vakolatli qatlam kerak va bu qatlam protsessorning o'zi qo'llab-quvvatlashi kerak.

### Kernel va user space

Protsessor kamida ikki rejimda ishlay oladi. **Kernel mode** da hamma instruksiya ruxsat etilgan: qurilma portlari, page table, interrupt'lar bilan ishlash. **User mode** da bu instruksiyalar taqiqlangan: ularni bajarishga urinish exception beradi. x86-64 da bu ring 0 va ring 3 (3-darsda batafsil). Kernel - kernel mode'da ishlaydigan kod; undan tashqari hamma narsa (sizning API servisingiz, `nginx`, `bash`, Node.js, PostgreSQL) - **user space**, ya'ni user mode.

Xotira ham shunday bo'linadi. 64 bitli x86-64 da virtual manzillar maydonining pastki yarmi user space uchun, yuqori yarmi kernel uchun. Kernel hujjatlariga ko'ra user qismi `0000000000000000` dan `00007fffffffefff` gacha (128 TB atrofida) va har jarayonda alohida, `ffff800000000000` dan boshlanadigan kernel qismi esa barcha jarayonlar uchun umumiy. User mode'dagi kod kernel manziliga murojaat qilsa, protsessor uni to'xtatadi.

```mermaid
flowchart TB
  subgraph US["user space (ring 3)"]
    A["Node.js servis (V8, libuv)"]
    B["nginx, PostgreSQL, bash"]
    L["libc (glibc)"]
  end
  subgraph KS["kernel space (ring 0)"]
    S["system call interfeysi"]
    P["scheduler, xotira boshqaruvi"]
    F["VFS, fayl tizimlari, tarmoq steki"]
    D["drayverlar"]
  end
  H["hardware: CPU, RAM, disk, NIC"]
  A --> L
  B --> L
  L -->|"syscall instruksiyasi"| S
  S --> P
  S --> F
  F --> D
  D --> H
```

Dastur kernel xizmatini **system call** orqali oladi: maxsus instruksiya protsessorni kernel mode'ga o'tkazadi va boshqaruvni kernel'ning oldindan belgilangan kirish nuqtasiga beradi. Dastur o'zi xohlagan manzilga sakray olmaydi, faqat raqami bo'yicha tanlangan chaqiruvlar ro'yxatiga kira oladi. 4-darsda bu mexanizmni to'liq ochamiz.

## Chuqurroq: chegaraning narxi va monolit kernel

Chegara bepul emas. Har system call: rejim o'zgarishi, kernel stack'iga o'tish, argumentlarni tekshirish (user ko'rsatkichlari xavfli), ishni bajarish va qaytish. Bitta chaqiruvning o'zi mikrosekundning bir qismi, lekin sikl ichida millionlab marta takrorlansa, jami vaqt kattalashadi. Shuning uchun real dasturlar yozuvlarni buferlaydi: libc `stdio` buferi, Node.js'da `fs.createWriteStream` ichki buferi, PostgreSQL'ning WAL buferlari bir xil g'oyani qo'llaydi: ko'p kichik ishni kamroq system call'ga yig'ish.

Linux **monolit kernel**: fayl tizimlari, tarmoq steki, drayverlar va scheduler bitta kernel address space'ida, bitta mode'da ishlaydi. Bu tez (modullar orasidagi chaqiruv oddiy funksiya chaqiruvi), lekin himoya ichkarida yo'q: kernel kodidagi noto'g'ri ko'rsatkich butun tizimni yiqitishi mumkin. Mikrokernel yondashuvida drayver va fayl tizimi user space jarayonlariga chiqariladi, himoya kuchliroq, lekin har amal ko'proq xabar almashinuvini talab qiladi. Linux'da yuklanadigan kernel modullari bor, lekin ular yuklangach baribir kernel mode'ning to'liq huquqiga ega.

Yana bir fakt, `ps` da ko'rinadi: kernel o'z fon ishlarini **kernel thread**'larda bajaradi. Ular jarayon ro'yxatida qavs ichida ko'rinadi, PPID 2 (`kthreadd`), user address space'i yo'q. Kernel thread'lar va ularning ko'pchiligi (`kworker`, `ksoftirqd`, `rcu_*`) 33-darsda (interrupt va softirq) va keyingi darslarda qayta uchraydi.

User space ichida ham qatlam bor: ilova -> kutubxona (libc) -> system call. `printf` yoki `fs.writeSync` o'zi system call emas, kutubxona funksiyasi; u argumentlarni tayyorlab, `write` system call'ini chaqiradi. Shuning uchun bir xil system call turli tillardan ko'rinadi: Node.js, Python va C dasturi `strace` ostida bir xil `write(1, ...)` qatorini beradi.

## Misol: kernel'ga faqat `yield` orqali chiqish

Birinchi blokda `api` nomli jarayon fayl o'qiydi, mavjud bo'lmagan faylni ochishga urinadi, bola jarayon yaratadi va uni kutadi. Logda uning kernel bilan butun muloqoti.

```os run
const fs = new os.fs.FileSystem();
fs.writeFile("/app.conf", "port=8080");
const k = new os.Kernel({ fs });
k.spawn(function* api(sys) {
  const bad = yield sys.open("/nope", "r");
  yield sys.write(1, "open: " + bad + " " + sys.errno + "\n");
  const f = yield sys.open("/app.conf", "r");
  const data = yield sys.read(f);
  yield sys.write(1, "config: " + data + "\n");
  yield sys.close(f);
  yield sys.fork(function* (s) {
    yield s.exec(function* (s2) { yield s2.write(1, "bola ishladi\n"); return 3; }, ["worker"], "worker");
  }, "child");
  yield sys.wait();
  return 0;
}, { name: "api" });
k.run();
console.log(k.logs.join("\n"));
```

```text
open: -1 ENOENT
config: port=8080
bola ishladi
[pid   1] wait() <bloklandi: wait>
[pid   2] open("/nope", "r") = -1 ENOENT
[pid   2] write(1, "open: -1 ENOENT\n") = 16
[pid   2] open("/app.conf", "r") = 3
[pid   2] read(3) = "port=8080"
[pid   2] write(1, "config: port=8080\n") = 18
[pid   2] close(3) = 0
[pid   2] fork(fn, "child") = 3
[pid   2] wait() <bloklandi: wait>
[pid   3] exec(fn, ["worker"], "worker") = 0
[pid   3] write(1, "bola ishladi\n") = 13
[pid   3] +++ exited with 3 +++
[pid   2] <... wait resumed> = {"pid":3,"code":3}
[pid   2] --- SIGCHLD ---
[pid   2] +++ exited with 0 +++
[pid   1] <... wait resumed> = {"pid":2,"code":0}
[pid   1] --- SIGCHLD ---
[pid   1] wait() = -1 ECHILD
[pid   1] pause() <bloklandi: pause>
```

Birinchi uch satr jarayon tty'ga yozgan matnning o'zi (u darhol chiqadi), keyingisi `k.logs`. Mavjud bo'lmagan fayl `-1 ENOENT` qaytardi: dastur xatoni kernel'dan natija sifatida oladi, istisno sifatida emas. `fork` `child` nomli bola yaratdi, bola `exec` bilan boshqa dasturga o'tdi va `3` kodi bilan chiqdi, ota `wait()` natijasida `{pid, code}` oldi. `init` (PID 1) doim `wait()` yoki `pause()` da turibdi: u `api` tugagach uni yig'adi. Model va real Linux farqi: model `open`, `fork`, `exit` nomlarini ishlatadi, real x86-64 da zamonaviy glibc bilan ular `openat`, `clone`, `exit_group`. Raqamlarni `os.syscalls` jadvalidan ko'rish mumkin (masalan, `os.syscalls.write` - 1, `os.syscalls.exit_group` - 231).

### Real `strace`

Bir xil g'oya haqiqiy tizimda: `sh -c 'echo salom'` jarayoni kernel'ga nima so'raydi?

```bash
strace -e trace=write -o /tmp/l01.tr sh -c 'echo salom'; cat /tmp/l01.tr
```

```text
salom
write(1, "salom\n", 6)                  = 6
+++ exited with 0 +++
```

`echo` shell'ning ichki buyrug'i: u 1-raqamli file descriptor'ga 6 bayt yozishni so'radi va kernel `6` qaytardi. Ekranga yozilgan `salom` ni kernel (terminal drayveri) chiqardi, `sh` emas. `-e trace=write` filtri faqat `write` ni qoldirdi; filtrsiz holda `execve`, kutubxonalarni ochish (`openat`, `mmap`) va boshqa yuzlab qator chiqadi. Node.js uchun bitta `console.log('salom')` shu mashinada `strace -f` ostida yetti yuz qatordan ko'p qator hosil qildi: ularning ko'pi dvigatelning ishga tushishi va thread'larning yaratilishi.

Kernel thread'lar va PID 1 esa `ps` da:

```bash
ps -eo pid,ppid,comm | head -6
```

```text
  PID  PPID COMMAND
    1     0 process_api
    2     0 kthreadd
    3     2 pool_workqueue_release
    4     2 kworker/R-rcu_gp
    5     2 kworker/R-sync_wq
```

Bu muhitda PID 1 - `process_api` (Firecracker virtual mashinasining init'i); oddiy serverda u `systemd` bo'ladi (5-darsda). PID 2 - `kthreadd`, uning bolalari kernel thread'lar.

### Chegaraning narxi: baytma-bayt va blok bilan

`dd` bir xil 4 MiB ma'lumotni `/dev/zero` dan `/dev/null` ga ko'chiradi, faqat blok o'lchami farq qiladi. Qurilmalar diskka bog'liq emas, shuning uchun vaqt faqat system call soniga bog'liq.

```bash
for bs in 1 4096; do echo "bs=$bs"; ( time dd if=/dev/zero of=/dev/null bs=$bs count=$((4194304/bs)) 2>/dev/null ) 2>&1 | grep -v '^$'; done
```

```text
bs=1
real	0m0.758s
user	0m0.280s
sys	0m0.475s
bs=4096
real	0m0.001s
user	0m0.001s
sys	0m0.000s
```

`bs=1` da `dd` 4 194 304 marta `read` va shuncha `write` chaqirdi: 0.758 s, shundan 0.475 s kernel mode'da (`sys`). `bs=4096` da 1024 ta chaqiruv va soniyaning mingdan biri. Ko'chirilgan ma'lumot bir xil, farq faqat chegaradan o'tishlar soni. Qiymatlar mashinaga va yuklamaga bog'liq. Chaqiruvlar soni 4096 marta kamaydi, vaqt esa yuzlab marta.

Modelda xuddi shu g'oyani ko'ramiz. Ikkita dastur bir xil 64 baytni yozadi: biri baytma-bayt, ikkinchisi bir chaqiruvda. Model vaqtni o'lchamaydi, system call sonini hisoblaydi.

```os run
function count(prog: (sys: any) => Generator<any, number, any>) {
  const k = new os.Kernel();
  k.spawn(prog, { name: "writer" });
  const r = k.run();
  const writes = k.logs.filter((l) => l.includes("] write(")).length;
  return { writes, steps: r.steps, bytes: k.terminal.length };
}
const oneByOne = function* (sys: any) {
  for (let i = 0; i < 64; i++) yield sys.write(1, "x");
  return 0;
};
const oneShot = function* (sys: any) {
  yield sys.write(1, "x".repeat(64));
  return 0;
};
os.table([
  { dastur: "baytma-bayt", ...count(oneByOne) },
  { dastur: "bir chaqiruv", ...count(oneShot) },
]);
```

```text
xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
 dastur       | writes | steps | bytes
--------------+--------+-------+-------
 baytma-bayt  | 64     | 69    | 64
 bir chaqiruv | 1      | 6     | 64
```

Ikkala dastur terminalga bir xil 64 bayt yozdi, lekin birinchisi 64 ta, ikkinchisi bitta `write` bajardi. `steps` ustuni butun kernel qadamlari: har qadam bitta system call va uning ustiga `init` va jarayon tugashi qadamlari. Real tizimda har qadamning o'z narxi bor; shu sabab buferlash zamonaviy dasturlarning odatiy qismi.

### Rejim chegarasi: manzil va ruxsat

Chegara protsessor darajasida majburlanadi. Modelda buni page table yozuvidagi `user` biti bilan ko'rsatish mumkin: kernel sahifasi `user: false`, user mode'dagi murojaat esa `protection` xatosiga (real tizimda page fault, so'ng `SIGSEGV`) olib keladi. Manzil qaysi yarmga tushishini `os.vm.split` aytadi.

```os run
const pt = new os.vm.PageTable();
pt.map(0x400000, 100, { user: true });
pt.map(0x800000, 200, { user: false });
const show = (name: string, va: number, user: boolean) => {
  const r = pt.translate(va, { user });
  console.log(name.padEnd(28), r.ok ? "OK paddr=" + r.paddrHex : "XATO: " + r.fault);
};
show("user kodi, user sahifasi", 0x400010, true);
show("kernel kodi, user sahifasi", 0x400010, false);
show("user kodi, kernel sahifasi", 0x800010, true);
show("kernel kodi, kernel sahifasi", 0x800010, false);
console.log(os.vm.split("0x00007ffd12345678").half, os.vm.split("0xffff888000000000").half, os.vm.split("0x0000800000000000").half);
```

```text
user kodi, user sahifasi     OK paddr=0x64010
kernel kodi, user sahifasi   OK paddr=0x64010
user kodi, kernel sahifasi   XATO: protection
kernel kodi, kernel sahifasi OK paddr=0xc8010
user kernel non-canonical
```

Faqat uchinchi qatorda murojaat rad etildi: user mode'dagi kod kernel sahifasiga tegmoqchi. Kernel o'z kodidan user sahifasiga murojaat qila oladi (system call argumentlarini o'qish uchun shu kerak). Oxirgi qator: `0x00007ffd...` user yarmi, `0xffff8880...` kernel yarmi, `0x0000800000000000` esa ikkala yarim orasidagi non-canonical teshik: x86-64 da 4 darajali page table 48 bitli manzilni ishlatadi va 63-48 bitlar 47-bitning nusxasi bo'lishi kerak. Real tizimda page table ko'p darajali va fizik xotira bilan bog'lanadi (5-modul); bu yerda faqat `user` bitining roli ko'rsatilgan.

### Mashq: chunk bilan yozuvchi

`makeWriter(total, chunk)` ni yozing: tty'ga jami `total` bayt, har `write` da ko'pi bilan `chunk` bayt. Starter har doim bir baytdan yozadi, shuning uchun chaqiruv soni ortiqcha.

```os run
// total ta "x" belgini tty'ga yozadigan dastur; har write'da ko'pi bilan chunk bayt.
function makeWriter(total: number, chunk: number) {
  return function* writer(sys: any) {
    // TODO: har chaqiruvda chunk baytgacha yozing (hozir har doim 1 bayt).
    let left = total;
    while (left > 0) {
      yield sys.write(1, "x");
      left -= 1;
    }
    return 0;
  };
}

function syscallCount(total: number, chunk: number) {
  const k = new os.Kernel();
  k.spawn(makeWriter(total, chunk), { name: "writer" });
  k.run();
  return k.logs.filter((l) => l.includes("] write(")).length;
}

console.log("12 bayt, chunk 4:", syscallCount(12, 4), "write");
```

```os test
const bytesOf = (total: number, chunk: number) => {
  const k = new os.Kernel();
  k.spawn(makeWriter(total, chunk), { name: "writer" });
  k.run();
  return k.terminal.length;
};
check("12 bayt, chunk 4: 3 ta write", () => syscallCount(12, 4) === 3);
check("100 bayt, chunk 25: 4 ta write", () => syscallCount(100, 25) === 4);
check("10 bayt, chunk 4: oxirgi qisqa blok bilan 3 ta write", () => syscallCount(10, 4) === 3);
check("chunk total'dan katta: bitta write", () => syscallCount(7, 64) === 1);
check("total 0: bitta ham write yo'q", () => syscallCount(0, 8) === 0);
check("yozilgan bayt soni total'ga teng (ortiqcha va kam emas)", () => bytesOf(10, 4) === 10 && bytesOf(100, 25) === 100 && bytesOf(5, 1) === 5);
```

Tuzatish uchun har iteratsiyada `Math.min(chunk, left)` bayt yozing. Bu darsning asosiy xulosasi: chegaradan o'tish soni ish hajmi emas, chaqiruvlar soniga bog'liq.

## Qachon qo'llamaslik kerak

Buferlash va "kamroq system call" g'oyasi har doim to'g'ri emas. Log yozuvi yoki to'lov tasdig'i kabi ma'lumotni darhol kernel'ga topshirish kerak bo'lganda katta bufer ma'lumotni xotirada ushlab qoladi: jarayon qulasa, bufer yo'qoladi. Shuning uchun buferlash tezlik va chidamlilik orasidagi savdo, va uni qayerda yoqishni aniq bilish kerak (`fsync` haqida 69-darsda).

Noto'g'ri tasavvurlar:

- **"System call - sekin, undan qochish kerak".** Yo'q. Bitta chaqiruv arzon; muammo millionlab keraksiz chaqiruvda yoki chaqiruv ichida bloklanishda. Oldin o'lchang (`strace -c`, `perf trace`), keyin optimallashtiring.
- **"Kernel - sehrli xavfsiz qatlam".** Kernel xatosiz emas va uning xatosi tizim darajasida oqibatga olib keladi. Shu sabab kernel yangilanishlari (xavfsizlik tuzatishlari) muhim.
- **"Laboratoriya natijasi - real Linux natijasi".** Yo'q. Model mexanizmni ko'rsatadi, raqamlar esa faqat real asbobda o'lchangan bo'lsa raqam hisoblanadi. Darslardagi vaqt va hajm raqamlari real chiqishlardan yoki aniq hisoblardan olinadi.

## Production'da

- **`user` va `system` vaqti:** `top` yoki `vmstat 1` da `us` va `sy` ustunlari. `sy` yuqori bo'lsa jarayon ko'p system call chaqirayotgani yoki kernel ishi (tarmoq, disk) og'ir ekanini bildiradi. `time ./buyruq` uch raqam beradi: `real`, `user`, `sys` (yuqoridagi `dd` kabi).
- **Qaysi system call ko'p:** `strace -c -f -p <pid>` (qisqa vaqtga: `strace` ilovani sekinlashtiradi) yoki `strace -c buyruq`. Jadvaldagi `calls` va `% time` ustunlari baytma-bayt yozuv kabi naqshlarni ochadi. Past ta'sirli alternativa - `perf trace` va `bpftrace` (13-modul).
- **Kernel thread'lar:** `ps -eo pid,ppid,comm` da PPID 2 bo'lganlar kernel'niki. Ularda yuqori CPU kernel ishi borligini bildiradi (masalan, `kswapd0` xotira bosimida), ilovadagi xato emas.
- **Versiya:** `uname -r` kernel versiyasini ko'rsatadi (bu mashinada `6.18.44-fc-v1782`). Ilova va konteyner kernel'ni host bilan ulashadi: Docker konteynerida ham `uname -r` host kernel'ini beradi.

## Xulosa

- Operatsion tizim ikki ish qiladi: apparatni qulay abstraksiyalarga (jarayon, address space, fayl) aylantiradi va resurslarni bo'lib, dasturlarni bir-biridan himoya qiladi.
- Kernel kernel mode'da, qolgan hamma narsa user mode'da ishlaydi. Chegarani protsessor majburlaydi: user kodi kernel xotirasiga tega olmaydi va taqiqlangan instruksiyani bajara olmaydi.
- Dastur kernel xizmatini faqat system call orqali oladi. Har chaqiruv chegaradan o'tish narxini to'laydi, shuning uchun ko'p kichik chaqiruv o'rniga kam katta chaqiruv afzal (`dd bs=1` va `bs=4096` o'lchovi).
- Linux monolit kernel: drayver va fayl tizimi kernel mode'da, shu sababli kernel kodidagi xato tizimni yiqitishi mumkin. Kernel thread'lar (`kthreadd`, `kworker/...`) `ps` da qavs ichida ko'rinadi.
- Laboratoriya (`os run`, `os test`) deterministik o'quv modeli: generator dastur faqat `yield sys.*` orqali kernel bilan gaplashadi, strace uslubidagi log esa shu muloqotning yozuvi. Modelni real Linux deb qabul qilmang.
