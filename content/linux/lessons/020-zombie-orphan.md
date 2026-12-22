---
n: 20
slug: zombie-orphan
title: "Zombie, orphan va PID 1 (konteynerda tini)"
summary: "Zombie - tugagan, lekin ota wait() qilmagan jarayon; orphan - ota'si o'lgan tirik jarayon. Dars ikkalasini ajratadi, orphan'lar kimga o'tishini (PID 1 yoki subreaper), nega konteynerda ilovaning o'zi PID 1 bo'lganda zombie to'planishini va signal'lar yo'qolishini ko'rsatadi. Real mashinada unshare bilan yangi PID namespace ochiladi: wait qilmaydigan PID 1 ostida zombie'lar to'planadi, tini ostida yig'iladi; handler'siz PID 1 SIGTERM'ni e'tiborsiz qoldiradi va faqat SIGKILL o'ldiradi; PR_SET_CHILD_SUBREAPER orphan'ni boshqa ota'ga yo'naltiradi. Laboratoriyada zombie, orphan va PID 1 xatti-harakatlari modellanadi va minimal tini yoziladi."
duration: 55
sources:
  - id: man-wait
    note: "NOTES: bola tugagach zombie holati, SIGCHLD ni ignore qilish (SA_NOCLDWAIT) va wait natijalari, ECHILD"
  - id: man-pid-namespaces
    note: "'The namespace init process' bo'limi: PID 1 signal qoidalari (handler'siz signal yetkazilmaydi, SIGKILL/SIGSTOP istisno), init o'lsa namespace'dagi hammaga SIGKILL, orphan'lar kimga o'tadi"
  - id: tini
    note: "README: tini nima qiladi (bitta bola, zombie yig'ish, signal uzatish), -s subreaper rejimi, -g, exit code, docker run --init"
  - id: man-prctl
    note: "PR_SET_CHILD_SUBREAPER va PR_GET_CHILD_SUBREAPER: orphan avlodlarni yaqin subreaper'ga yo'naltirish"
quiz:
  - q: "Node.js supervisor'ining bolasi `ps` da `Z` holatida va supervisor ishlab turibdi. `kill -9 <zombie_pid>` hech narsa o'zgartirmadi. To'g'ri chora qaysi?"
    options:
      - "Server'ni qayta yuklash: zombie yozuvi kernel'da boshqa yo'l bilan o'chmaydi"
      - "Zombie'ga `kill -STOP`, keyin `kill -CONT` yuborib, uni uyg'otib tugatish"
      - "`pid_max` ni oshirish: shunda kernel zombie'ning PID'ini qaytarib oladi"
      - "Supervisor `wait` qilishi kerak; bo'lmasa supervisor'ni qayta ishga tushirish"
    answer: 3
    explain: "Zombie allaqachon o'lgan: o'ldiriladigan narsa yo'q, faqat PID va exit status yozuvi qolgan. U ota `wait()` qilganda yoki ota o'lib, zombie PID 1 ga o'tganda yo'qoladi. STOP/CONT va `pid_max` ga aloqasi yo'q, qayta yuklash esa ortiqcha."
  - q: "Konteynerda `CMD [\"node\", \"app.js\"]` ishlayapti. Ilova vaqti-vaqti bilan ffmpeg ishga tushiradi, ffmpeg esa yordamchi jarayon qoldirib o'ladi. Hafta oxiriga ps'da yuzlab `<defunct>` bor. Sababi nima?"
    options:
      - "Orphan'lar PID 1 bo'lgan Node'ga o'tadi, u esa ularni `wait` qilmaydi"
      - "ffmpeg xotira sizdiradi: bo'shatilmagan sahifalari `<defunct>` bo'lib qoladi"
      - "Docker loglar uchun zombie yozuvlarini konteyner to'xtaguncha ataylab saqlaydi"
      - "Kernel orphan zombie'larni darhol emas, haftalik tozalashda yig'adi"
    answer: 0
    explain: "Konteynerda ilovaning o'zi PID 1, orphan'lar shu namespace'ning init'iga o'tadi. libuv faqat o'zi spawn qilgan bolalarni kuzatadi; begona orphan'larni `wait` qiladigan kod yo'q. tini (yoki `--init`) PID 1 bo'lib, hammasini yig'adi. Xotira yoki Docker sozlamasi bunga aloqasiz."
  - q: "Konteyner PID 1'i `sleep 30` (handler'siz). Host'dan `kill -TERM <host_pid>` yuborildi, jarayon tirik qoldi; `kill -KILL` esa uni o'ldirdi. Nima uchun?"
    options:
      - "`sleep` SIGTERM'ni tanimaydi: u faqat SIGKILL va SIGINT bilan tugaydi"
      - "Handler'siz PID 1 ga SIGTERM yetkazilmaydi, SIGKILL esa majburan yetadi"
      - "Host'dan konteynerga oddiy signallar o'tmaydi, kernel faqat SIGKILL'ni o'tkazadi"
      - "`kill -TERM` host PID bilan ishlamaydi: namespace ichidagi PID kerak edi"
    answer: 1
    explain: "Kernel namespace init'ini tasodifiy o'ldirilishdan himoya qiladi: handler'siz signal'ning default harakati (jarayonni tugatish) PID 1 uchun bajarilmaydi. SIGKILL va SIGSTOP istisno. Shuning uchun `docker stop` handler'siz PID 1 uchun 10 soniya kutib, SIGKILL yuboradi. tini signal'ni o'zi qabul qilib, bolaga uzatadi."
  - q: "Ota jarayon tirik bolasini qoldirib tugadi. Keyin bola haqida nima to'g'ri?"
    options:
      - "Kernel bolani ham SIGKILL bilan o'ldiradi: otasiz jarayon yashay olmaydi"
      - "Bola darhol zombie bo'ladi va kimdir `wait` qilguncha kod bajarmaydi"
      - "Bola ishlashda davom etadi, subreaper yoki PID 1 uning yangi otasi bo'ladi"
      - "Bola `T` holatida to'xtab, yangi ota unga SIGCONT yuborishini kutadi"
    answer: 2
    explain: "Orphan - tirik jarayon; zombie esa tugagan. Orphan reparent qilinadi (kernel'da `find_new_reaper`): avval eng yaqin `PR_SET_CHILD_SUBREAPER` belgilagan ajdod, bo'lmasa PID namespace'ning PID 1'i. Shuning uchun daemon'lar shu yo'ldan ota'sizlanib, init'ga o'tadi."
  - q: "Konteynerning PID 1 jarayoni (PID namespace init'i) kutilmaganda tugadi. Shu namespace'dagi boshqa jarayonlarga nima bo'ladi?"
    options:
      - "Ular yangi PID 1 tayinlanguncha `T` holatida to'xtab kutadi"
      - "Ular host'ning init'iga o'tadi va ishlashda davom etadi"
      - "Ulardan eng kattasi namespace'ning yangi PID 1'iga aylanadi"
      - "Kernel hammasiga SIGKILL yuboradi, namespace yo'q bo'ladi"
    answer: 3
    explain: "man pid_namespaces: namespace init'i tugasa, shu namespace'dagi hamma jarayon SIGKILL oladi (kernel'da `zap_pid_ns_processes`). Shuning uchun konteynerda PID 1 tugashi butun konteynerning tugashi. Orphan'lar host init'iga o'tmaydi: ular namespace'dan chiqib keta olmaydi."
  - q: "Supervisor jarayon boshida `prctl(PR_SET_CHILD_SUBREAPER, 1)` chaqirdi. Uning bolasi nevarasini qoldirib tugadi. Nevaraning PPID'i nima?"
    options:
      - "1: orphan jarayon subreaper bo'lsa ham init'ga o'tadi"
      - "Supervisor'ning PID'i: eng yaqin subreaper u"
      - "0: otasi o'lgan jarayonning otasi qolmaydi"
      - "O'lgan bolaning PID'i: PPID o'zgarmaydi"
    answer: 1
    explain: "Subreaper PID 1 o'rniga orphan avlodlarning ota'si bo'ladi, shuning uchun u `wait` qilishi shart. systemd va konteyner runtime'lari shunday ishlatadi, tini `-s` bayrog'i bilan PID 1 bo'lmasa ham zombie yig'a oladi. Dars real tajribasida oddiy ishga tushirishda nevara PPID'i 1 bo'ldi, subreaper bilan esa subreaper'ning PID'i bo'ldi."
  - q: "tini bilan ishlayotgan konteynerga `docker stop` yuborildi: SIGTERM tini'ga keldi, ilova tugadi. Konteyner chiqish kodi 143. Bu nimani anglatadi?"
    options:
      - "tini signal olgani uchun o'z ichki xatosi bilan tugagan"
      - "Ilova SIGTERM bilan tugagan: 128 + 15, tini shuni qaytardi"
      - "143 - `docker stop` muddati tugaganini bildiradigan kod"
      - "Ilova SIGKILL olgan: 128 + 15, `docker stop` majburlagan"
    answer: 1
    explain: "tini bolaning tugash holatini o'zining chiqish kodi qiladi; signal bilan o'lgan bo'lsa shell konventsiyasi: 128 + signal. 143 - normal toza to'xtash belgisi (graceful shutdown handler'i bo'lmagan ilovada). Agar 143 sizga xato bo'lib ko'rinsa, tini'ning `-e 143` bayrog'i uni 0 ga o'zgartiradi (Java kabi ilovalarda foydali)."
task:
  title: "Minimal init (tini)"
  prompt: |
    `makeInit(app)` funksiyasini to'ldiring. U PID 1 sifatida ishlaydigan dasturni (generator) qaytaradi:

    1. `app` ni `fork` qiladi (nomi `"app"`).
    2. `SIGTERM` va `SIGINT` uchun handler o'rnatadi: handler signalni ilovaga `kill` bilan uzatadi (`{ restart: true }` ishlating, aks holda `wait()` signaldan `EINTR` bilan uziladi).
    3. Siklda `wait()` qiladi: hamma tugagan bolalarni (orphan zombie'lar ham) yig'adi, `EINTR` bo'lsa davom etadi.
    4. Ilova tugaganda sikldan chiqadi va uning holatini o'ziga kod qilib qaytaradi: signal bilan o'lgan bo'lsa `128 + signal`, aks holda exit kodi.

    Testlar kodni turli ilovalar bilan tekshiradi: exit kodi, signal bilan o'lish, orphan zombie'lar, SIGTERM va SIGINT uzatilishi.
  lang: ts
  starter: |
    // Minimal PID 1 (tini kabi): ilovani fork qiladi, SIGTERM/SIGINT'ni unga uzatadi,
    // orphan zombie'larni yig'adi va ilovaning tugash holatini o'zi ham qaytaradi.
    type Prog = (s: any) => Generator<any, any, any>;

    function makeInit(app: Prog): Prog {
      return function* init(sys: any) {
        const child: number = yield sys.fork(app, "app");
        // TODO 1: SIGTERM va SIGINT uchun handler o'rnating: u signalni child'ga kill bilan uzatsin ({ restart: true })
        // TODO 2: sikl ichida wait() qiling: orphan'larni ham yig'ing; child tugaganda to'xtang
        // TODO 3: exit kod: child signal bilan o'lgan bo'lsa 128 + signal, aks holda uning kodi
        const r = yield sys.waitpid(child);
        return r.code ?? 0;
      };
    }

    const k = new os.Kernel({ init: false });
    k.spawn(makeInit(function* (s: any) { yield s.sleep(3); return 5; }), { name: "init" });
    k.run();
    console.log(k.status(1).exit);
  solution: |
    // Minimal PID 1 (tini kabi): ilovani fork qiladi, SIGTERM/SIGINT'ni unga uzatadi,
    // orphan zombie'larni yig'adi va ilovaning tugash holatini o'zi ham qaytaradi.
    type Prog = (s: any) => Generator<any, any, any>;

    function makeInit(app: Prog): Prog {
      return function* init(sys: any) {
        const child: number = yield sys.fork(app, "app");
        const forward = function* (s: any, sig: number) {
          yield s.kill(child, sig);
        };
        yield sys.signal("SIGTERM", forward, { restart: true });
        yield sys.signal("SIGINT", forward, { restart: true });
        for (;;) {
          const r = yield sys.wait();
          if (r === -1) {
            if (sys.errno === "EINTR") continue;
            return 1;
          }
          if (r.pid === child) return r.signal ? 128 + r.signal : r.code;
        }
      };
    }

    const k = new os.Kernel({ init: false });
    k.spawn(makeInit(function* (s: any) { yield s.sleep(3); return 5; }), { name: "init" });
    k.run();
    console.log(k.status(1).exit);
  solutionNotes: |
    - Handler'lar `fork` dan keyin o'rnatiladi, shuning uchun `child` raqami ularga ma'lum. Handler generator: ichida `s.kill(child, sig)`.
    - `{ restart: true }` bo'lmasa `wait()` signal kelganda `-1` va `errno === "EINTR"` bilan qaytadi; yechim shu holatni sikl ichida davom ettirish bilan ham himoyalangan.
    - `waitpid(child)` faqat ilovani kutadi va orphan zombie'larni yig'maydi: starter shuning uchun testlardan yiqiladi. `wait()` (hamma bola) ikkalasini ham bajaradi.
    - Natija holatini farqlash: `r.signal` bor bo'lsa shell konventsiyasi 128 + signal, aks holda `r.code`. Haqiqiy tini ham shunday qiladi.
    - Modelda PID 1 handler'siz signalni e'tiborsiz qoldiradi; testning SIGTERM bandi aynan shu: handler bo'lmasa ilova hech qachon uyg'onmaydi.
  checklist:
    - "`SIGTERM` va `SIGINT` handler'lari ilovaga signalni uzatadi"
    - "`wait()` sikli orphan zombie'larni ham yig'adi"
    - "`EINTR` va `{ restart: true }` to'g'ri ishlatiladi"
    - "Chiqish kodi: signal bo'lsa 128 + signal, aks holda exit kodi"
---

## Muammo

Node.js API konteyneri bir necha oy muammosiz ishladi. Keyin deploy'dan keyin `fork: retry: Resource temporarily unavailable` xatolari paydo bo'ldi, yangi jarayon yaratib bo'lmay qoldi. Konteyner ichida `ps` yuzlab `<defunct>` qatorni ko'rsatadi: ilova vaqti-vaqti bilan `ffmpeg` ishga tushiradi va u yordamchi jarayon qoldirib o'ladi. Bu zombie'lar xotira yemaydi, lekin har biri PID raqamini va kernel'dagi `task_struct`ni ushlab turadi, PID maydoni (yoki cgroup `pids.max`) to'lganda yangi jarayon tug'ilmaydi.

Ikkinchi muammo: `docker stop` har safar o'n soniya kutib, SIGKILL bilan tugaydi va chiqish kodi 137, Node.js'ning graceful shutdown kodi esa ishlamaydi. Uchinchisi: host'dan `kill -TERM` yuborilgan konteyner jarayoni umuman javob bermaydi, `kill -9` esa o'ldiradi.

Uchalasining ildizi bitta: konteynerda ilovaning o'zi PID 1, PID 1 esa oddiy jarayon emas. Bu darsda zombie va orphan'ni ajratamiz, PID 1 nimaga mas'ul ekanini va nega alohida signal qoidalariga ega ekanini ko'ramiz, so'ng real mashinada yangi PID namespace ochib uni isbotlaymiz va `tini` ning ishini modelda o'zimiz yozamiz.

## Asosiy g'oya

### Zombie va orphan: ikki tomonlama farq

Ikki tushuncha tez-tez aralashtiriladi:

- **Zombie** - jarayon tugagan (`exit`), lekin ota hali `wait()` chaqirmagan. Kernel faqat yozuvni saqlaydi: PID va tugash holati. Xotira, fd'lar, address space bo'shagan. `ps` da `Z`, `<defunct>`. Zombie o'ldirib bo'lmaydi: u allaqachon o'lik.
- **Orphan** - jarayon tirik, lekin ota o'lgan. U ishlashda davom etadi, faqat PPID'i o'zgaradi.

Nega zombie kerak? Ota tugash holatini (exit kodi yoki signal) keyinroq so'rashi mumkin. Agar kernel bola tugashi bilan hamma narsani o'chirib yuborsa, `wait()` natija topolmasdi. Shu sabab Unix tugagan bola haqidagi minimal ma'lumotni saqlab turadi va `wait()` uni topshirib, yozuvni o'chiradi (18-dars). Muammo ota `wait()` ni chaqirmasa yoki kechiksa: yozuvlar to'planadi. Har zombie bitta PID raqamini egallaydi, PID maydoni cheklangan (`kernel.pid_max`, cgroup `pids.max`, 17-dars).

### Orphan kimga o'tadi

Ota o'lganda kernel uning tirik bolalarini boshqa ota'ga bog'laydi (reparenting). Qoida (kernel'dagi `find_new_reaper`, `kernel/exit.c`): avval o'sha thread guruhining boshqa thread'lari, bo'lmasa eng yaqin ajdod-**subreaper** (`prctl(PR_SET_CHILD_SUBREAPER)` bilan belgilangan jarayon), bo'lmasa shu PID namespace'ning **PID 1** jarayoni. Reparent qilingan orphan tugaganda uni yangi ota `wait()` qilishi kerak: shu sababli PID 1 vazifasi yetim jarayonlarni yig'ish.

Oddiy Linux serverda PID 1 - systemd yoki shunga o'xshash init, u shu ishni doim bajaradi. Subreaper g'oyasi: supervisor jarayon (masalan systemd user instance yoki konteyner shim'i) o'zi PID 1 bo'lmasa ham, o'z avlodlari orphan bo'lganda ularni yig'ishni xohlaydi.

```mermaid
flowchart TD
    I["PID 1: init yoki tini (yig'uvchi)"]
    S["supervisor (subreaper)"]
    A["ilova"]
    W["worker (o'ldi)"]
    O["orphan (tirik)"]
    I --> S
    S --> A
    A --> W
    W -.->|"worker o'lganda"| O
    O -->|"yangi ota: eng yaqin subreaper"| S
```

### PID 1 ning maxsus qoidalari

PID 1 yig'uvchi bo'lgani uchun kernel unga ikki maxsus xatti-harakatni qo'llaydi (`pid_namespaces(7)`).

Birinchisi, signal himoyasi. Namespace init'iga boshqa a'zolar faqat shu signal uchun handler o'rnatilgan bo'lsagina signal yubora oladi: boshqa hamma signal (root'dan ham) yetkazilmaydi. Ancestor namespace'dan (masalan host'dan) kelgan signallar uchun ham xuddi shunday, faqat SIGKILL va SIGSTOP istisno: ular majburan yetkaziladi. Kernel kodida bu `SIGNAL_UNKILLABLE` bayrog'i: handler'si `SIG_DFL` bo'lgan signal init'ga ta'sir qilmaydi. Maqsad PID 1 ni tasodifan o'ldirib qo'ymaslik, chunki u tugasa butun namespace tugaydi.

Ikkinchisi, init tugashining oqibati: namespace init'i tugasa, kernel shu namespace'dagi barcha jarayonga SIGKILL yuboradi (`zap_pid_ns_processes`). Konteynerning PID 1 jarayoni tugashi butun konteynerning tugashi shundan.

Konteynerda ilovaning o'zi PID 1 bo'ladi, shuning uchun u: (1) orphan'larni yig'ishi, (2) SIGTERM'ni o'zi qayta ishlashi kerak. Node.js'ning o'zi birinchisini qilmaydi (libuv faqat o'zi `spawn` qilgan bolalar tugashini kuzatadi) va ikkinchisini faqat siz `process.on("SIGTERM", ...)` yozgandagina bajaradi.

### tini nima qiladi

`tini` - bir maqsadli kichik init: bitta bola jarayonni (sizning ilovangizni) ishga tushiradi, kelgan signallarni unga uzatadi, hamma orphan zombie'larni `wait` bilan yig'adi va bola tugagach uning holati bilan o'zi tugaydi (README ta'rifi). Natijada default signal handler'lar ishlaydi: ilova SIGTERM uchun handler yozmagan bo'lsa ham, tini SIGTERM'ni unga uzatadi va u default harakat bilan tugaydi. Docker'da `docker run --init` ham shu (Docker 1.13 dan, tini ichiga qurilgan), Dockerfile'da esa `ENTRYPOINT ["/sbin/tini", "--"]` yoki Debian'da `apt-get install tini` (`/usr/bin/tini`). Kubernetes'da ham xuddi shu: konteyner o'z PID namespace'iga ega bo'lgani uchun ilova PID 1 bo'ladi, shuning uchun tini'ni image ichiga qo'shish kerak (pod'da `shareProcessNamespace: true` bo'lsa, PID 1 pod'ning pause konteyneri bo'ladi va u yig'uvchi vazifasini bajaradi).

## Chuqurroq: SIGCHLD, subreaper va double fork

### SIGCHLD va wait'siz yig'ish

Bola tugaganda kernel otaga `SIGCHLD` yuboradi. Default harakat - e'tiborsiz (ignore), lekin signal zombie'ni olib tashlamaydi. Ikki yo'l bor: `SIGCHLD` uchun handler yoki sikl ichida `wait` chaqirish (to'g'ri yo'l), yoki `SIGCHLD` ni aniq `SIG_IGN` yoki `SA_NOCLDWAIT` bilan belgilash: shunda kernel bolani avtomatik yig'adi, zombie bo'lmaydi, lekin ota tugash holatini ololmaydi (`wait` oxirida `ECHILD` beradi). Laboratoriya modelida shu qoida bor.

`wait()` argumentsiz har qanday bolani kutadi, `waitpid(pid)` faqat bittasini: ikkinchisi orphan'larni yig'maydi. PID 1 uchun `wait(-1)` sikli to'g'ri.

### Subreaper

`PR_SET_CHILD_SUBREAPER` jarayonni orphan avlodlarning "yaqin ota"siga aylantiradi (Linux 3.4 dan). Reparent qoidasi shu: ajdodlar zanjirida birinchi subreaper, aks holda PID 1. systemd (user instance), konteyner runtime shim'lari va `tini -s` shunday ishlaydi. Jarayon PID 1 bo'lolmasa, lekin orphan'larni yig'ishi kerak bo'lsa, shu yo'lni tanlang. Subreaper `wait` qilmasa, u ham zombie to'playdi.

### Double fork va daemon

Eski daemon naqshi: jarayon fork qiladi, ota darhol tugaydi, bola yana fork qiladi. Natijada nevara ota'sizlanib PID 1 ga o'tadi va shell uni kuzatmaydi. Bu orphan reparenting'dan ataylab foydalanish: zamonaviy systemd bu naqshga muhtoj emas, chunki jarayonni o'zi yuritadi.

## Misol: zombie, orphan va PID 1

### Real mashinada yangi PID namespace

Konteynerni kernel darajasida takrorlaymiz: `unshare --pid --fork --mount-proc` yangi PID namespace yaratadi va unda bergan buyrug'ni PID 1 qilib ishga tushiradi. Skript uchta orphan yaratadi (har biri `( sleep 0.2 & )` bilan darhol ota'sizlanadi), bir soniyadan keyin `ps` ni chaqiradi va PID 1 ga aylanib `sleep` ga `exec` qiladi: `sleep` hech qachon `wait` chaqirmaydi.

```bash
cat > /tmp/l20z.sh <<'EOS'
#!/bin/sh
( sleep 0.2 & ); ( sleep 0.2 & ); ( sleep 0.2 & )
( sleep 1; ps -o pid,ppid,stat,comm ) &
exec sleep 3
EOS
chmod +x /tmp/l20z.sh
unshare --pid --fork --mount-proc /tmp/l20z.sh
```

```text
    PID    PPID STAT COMMAND
      1       0 S    sleep
      3       1 Z    sleep
      5       1 Z    sleep
      7       1 Z    sleep
      8       1 R    ps
```

PID 1 (`sleep`) uxlayapti va uchta orphan unga o'tgan (PPID 1): ular tugagan va `Z` holatida turibdi, chunki PID 1 `wait` qilmaydi. Aynan shu Node.js konteynerida to'planadigan zombie'lar. Xuddi shu skriptni `tini` orqali ishga tushiramiz:

```bash
unshare --pid --fork --mount-proc tini -- /tmp/l20z.sh
```

```text
    PID    PPID STAT COMMAND
      1       0 S    tini
      2       1 S    sleep
      9       2 R    ps
```

PID 1 endi `tini`, skript uning bolasi (PID 2, `exec` dan keyin `sleep`). Orphan'lar tini'ga o'tdi va yig'ildi: zombie yo'q. (`ps` PPID 2 chunki uni skriptning fon subshell'i ishga tushirdi.)

### PID 1 va signal'lar

Endi PID 1 ning signal himoyasini ko'ramiz. Host'dan `kill -TERM`, keyin `kill -KILL` yuboramiz:

```bash
unshare --pid --fork --mount-proc sleep 31 2>/dev/null &
P=$(pgrep -f "^sleep 31")
grep NSpid /proc/$P/status
kill -TERM $P; sleep 0.5; ps -o pid,stat,comm -p $P
kill -KILL $P; sleep 0.3; ps -o pid,stat,comm -p $P
```

```text
NSpid:	10385	1
  PID STAT COMMAND
10385 S    sleep
  PID STAT COMMAND
```

`NSpid: 10385 1` - jarayon host'da 10385, namespace'da 1. SIGTERM'dan keyin u tirik (`S`): handler yo'q, signal yetkazilmadi. SIGKILL'dan keyin ro'yxat bo'sh: jarayon o'ldi. Endi tini bilan:

```bash
(unshare --pid --fork --mount-proc tini -- sleep 32 2>/dev/null; echo "tini chiqish kodi: $?" > /tmp/l20rc) &
T=$(pgrep -x tini | tail -1)
kill -TERM $T; sleep 0.6; ps -o pid,stat,comm -p $T
cat /tmp/l20rc
```

```text
  PID STAT COMMAND
tini chiqish kodi: 143
```

tini'ga yuborilgan SIGTERM bolaga (`sleep`) uzatildi, `sleep` default harakat bilan tugadi va tini 128 + 15 = 143 kod bilan chiqdi. `docker stop` xuddi shu orqali tezda tugaydigan konteyner beradi (shu namuna `sleep` uchun; Node.js'da SIGTERM handler'i `server.close()` chaqirishi kerak, 59-dars).

Ichkaridan ham tekshiramiz: PID 1 `sh`, uning bolasi `sh` esa PID 1 ga SIGKILL va SIGTERM yuboradi:

```bash
unshare --pid --fork --mount-proc sh -c 'sh -c "kill -KILL 1; echo kill-rc=\$?; kill -TERM 1; echo term-rc=\$?"; sleep 0.3; echo "PID 1 hali tirik"'
```

```text
kill-rc=0
term-rc=0
PID 1 hali tirik
```

Ikkala `kill` ham xatosiz (kod 0) qaytdi, lekin PID 1 yashab qoldi: namespace ichidan yuborilgan SIGKILL handler'siz signal sifatida yetkazilmaydi. Host'dan esa SIGKILL o'ldiradi (yuqorida ko'rdik).

### Real subreaper

Python (`ctypes`) bilan `PR_SET_CHILD_SUBREAPER` (raqami 36) ni sinaymiz: asosiy jarayon o'rtadagi jarayonni fork qiladi, u nevarani fork qilib tugaydi, nevara o'z PPID'ini oldin va keyin chop etadi:

```bash
cat > /tmp/l20sub.py <<'EOS'
import ctypes, os, sys, time
if sys.argv[1] == "sub":
    ctypes.CDLL(None).prctl(36, 1, 0, 0, 0)   # PR_SET_CHILD_SUBREAPER
print("asosiy:", os.getpid(), flush=True)
pid = os.fork()
if pid == 0:
    if os.fork() == 0:
        before = os.getppid()
        time.sleep(0.5)                       # o'rtadagi jarayon shu orada tugaydi
        print("nevara:", os.getpid(), "ppid oldin =", before, "keyin =", os.getppid(), flush=True)
        os._exit(0)
    print("o'rta:", os.getpid(), flush=True)
    time.sleep(0.2)
    os._exit(0)
os.waitpid(pid, 0)
time.sleep(1)
EOS
python3 /tmp/l20sub.py plain
python3 /tmp/l20sub.py sub
```

```text
asosiy: 2835
o'rta: 2836
nevara: 2837 ppid oldin = 2836 keyin = 1
asosiy: 2859
o'rta: 2860
nevara: 2861 ppid oldin = 2860 keyin = 2859
```

Birinchi ishga tushirishda nevara orphan bo'lib, PPID 2836 (o'rta) dan 1 ga o'tdi. Ikkinchisida asosiy jarayon subreaper edi va PPID 2859 (asosiy) ga o'tdi: kernel orphan'ni eng yaqin subreaper'ga bog'ladi, 1 ga emas.

### Model: zombie va orphan

Laboratoriya modeli shu mexanizmlarni qayta ishlab chiqaradi. Birinchi tajriba: ota uchta bolani fork qiladi, ular darhol tugaydi, ota esa `wait` qilmaydi. `ps` ularni `Z` ko'rsatadi, `wait()` dan keyin yo'qoladi:

```os run
// Zombie: ota bolalarini wait qilmaydi. Keyin ota o'ladi va init zombie'larni yig'adi.
const k = new os.Kernel();
k.spawn(function* server(sys) {
  for (let i = 1; i <= 3; i++) {
    yield sys.fork(function* (s) { return i; }, `job${i}`);     // bola darhol tugaydi
  }
  yield sys.sleep(5);
  console.log("ota ishlayapti, bolalar tugagan, wait() chaqirilmagan:");
  k.ps();
  console.log("ota wait() qiladi:");
  for (let i = 0; i < 3; i++) yield sys.wait();
  k.ps();
  return 0;
}, { name: "server" });
k.run();
```

```text
ota ishlayapti, bolalar tugagan, wait() chaqirilmagan:
 PID | PPID | PGID | SID | STAT | WCHAN | CMD
-----+------+------+-----+------+-------+------------------
 1   | 0    | 1    | 1   | Ss   | wait  | init
 2   | 1    | 1    | 1   | R    |       | server
 3   | 2    | 1    | 1   | Z    |       | [job1] <defunct>
 4   | 2    | 1    | 1   | Z    |       | [job2] <defunct>
 5   | 2    | 1    | 1   | Z    |       | [job3] <defunct>
ota wait() qiladi:
 PID | PPID | PGID | SID | STAT | WCHAN | CMD
-----+------+------+-----+------+-------+--------
 1   | 0    | 1    | 1   | Ss   | wait  | init
 2   | 1    | 1    | 1   | R    |       | server
```

Uchta `[jobN] <defunct>` qatori `Z` holatida va PPID 2 (`server`). `wait()` dan keyin ular yo'q. Ikkinchi tajriba: orphan. Ota tugaydi, bola uxlab turibdi; kuzatuvchi jarayon o'rtada `ps` ni chop etadi:

```os run
// Orphan: ota bola tirik turganda o'ladi, bola init'ga o'tadi
const k = new os.Kernel();
k.spawn(function* ota(sys) {
  yield sys.fork(function* bola(s) {
    const oldin = yield s.getppid();
    yield s.sleep(10);
    const keyin = yield s.getppid();
    yield s.write(1, `bola: ppid oldin=${oldin}, keyin=${keyin}\n`);
    return 0;
  }, "bola");
  yield sys.sleep(2);
  return 0;                        // ota tugadi, bola hali uxlayapti
}, { name: "ota" });
k.spawn(function* kuzatuvchi(sys) {
  yield sys.sleep(5);
  console.log("ota o'lgandan keyin:");
  k.ps();
}, { name: "kuzatuvchi" });
k.run();
```

```text
ota o'lgandan keyin:
 PID | PPID | PGID | SID | STAT | WCHAN    | CMD
-----+------+------+-----+------+----------+------------
 1   | 0    | 1    | 1   | Ss   | wait     | init
 3   | 1    | 1    | 1   | R    |          | kuzatuvchi
 4   | 1    | 1    | 1   | S    | sleep 10 | bola
bola: ppid oldin=2, keyin=1
```

`bola` hali `S` (uxlayapti) va uning PPID'i endi 1: `init` yangi ota. Bolaning o'zi ham buni ko'radi: `ppid oldin=2, keyin=1`. U tugaganda init `wait` qiladi va zombie qolmaydi (modeldagi default init shunday).

### Model: konteynerda PID 1

Endi konteyner holati: `new os.Kernel({ init: false })` da birinchi spawn qilingan jarayon PID 1 bo'ladi. Ikkala variantni solishtiramiz: ilovaning o'zi PID 1 va tini kabi alohida init. Ilova `worker` ishga tushiradi, u uchta bola qoldirib o'ladi (ular orphan bo'ladi):

```os run
// Konteyner: ilova PID 1. Ilova yordamchi jarayon (worker) ishga tushiradi, u esa 3 ta bola qoldirib o'ladi.
function ishlat(initTuri: "ilova" | "tini") {
  const k = new os.Kernel({ init: false });
  function* ilova(s: any) {                           // oddiy Node.js servis kabi: wait() chaqirmaydi
    yield s.fork(function* worker(w: any) {
      for (let i = 1; i <= 3; i++) yield w.fork(function* () { return 0; }, `bola${i}`);
      return 0;                                       // worker o'ladi, bolalari orphan bo'ladi
    }, "worker");
    yield s.sleep(20);
    return 0;
  }
  function* tini(s: any) {                            // minimal init: ilovani ishga tushiradi va hammani yig'adi
    const app = yield s.fork(ilova, "app");
    for (;;) {
      const r = yield s.wait();
      if (r === -1 || r.pid === app) return 0;
    }
  }
  k.spawn(initTuri === "ilova" ? ilova : tini, { name: initTuri === "ilova" ? "node" : "tini" });
  k.spawn(function* (s: any) {                        // kuzatuvchi
    yield s.sleep(10);
    console.log(`PID 1 = ${initTuri}:`);
    k.ps();
  }, { name: "ps" });
  k.run();
}
ishlat("ilova");
ishlat("tini");
```

```text
PID 1 = ilova:
 PID | PPID | PGID | SID | STAT | WCHAN    | CMD
-----+------+------+-----+------+----------+--------------------
 1   | 0    | 1    | 1   | Ss   | sleep 20 | node
 2   | 1    | 1    | 1   | R    |          | ps
 3   | 1    | 1    | 1   | Z    |          | [worker] <defunct>
 4   | 1    | 1    | 1   | Z    |          | [bola1] <defunct>
 5   | 1    | 1    | 1   | Z    |          | [bola2] <defunct>
 6   | 1    | 1    | 1   | Z    |          | [bola3] <defunct>
PID 1 = tini:
 PID | PPID | PGID | SID | STAT | WCHAN    | CMD
-----+------+------+-----+------+----------+--------------------
 1   | 0    | 1    | 1   | Ss   | wait     | tini
 2   | 1    | 1    | 1   | R    |          | ps
 3   | 1    | 1    | 1   | S    | sleep 20 | app
 4   | 3    | 1    | 1   | Z    |          | [worker] <defunct>
```

Birinchi jadvalda PID 1 `node` (ilova), `[worker]` va uchta `[bolaN]` hammasi `Z` va PPID 1: ilova hech kimni yig'maydi. Ikkinchi jadvalda PID 1 `tini`: orphan'lar (`bola1-3`) yig'ilgan, faqat `[worker] <defunct>` qolgan va uning PPID'i 3 (`app`): `worker` ilovaning o'z bolasi, uni `app` o'zi `wait` qilishi kerak edi. tini faqat o'ziga o'tgan orphan'larni yig'adi, ilovaning o'z xatosini tuzatmaydi.

### Mashq: minimal init

tini'ning uchta vazifasini o'zingiz yozing: ilovani ishga tushirish, SIGTERM va SIGINT'ni unga uzatish va hamma zombie'ni yig'ish; ilova holatini o'zi ham qaytarsin. Starter faqat bitta `waitpid` qiladi, shuning uchun testlardan yiqiladi:

```os run
// Minimal PID 1 (tini kabi): ilovani fork qiladi, SIGTERM/SIGINT'ni unga uzatadi,
// orphan zombie'larni yig'adi va ilovaning tugash holatini o'zi ham qaytaradi.
type Prog = (s: any) => Generator<any, any, any>;

function makeInit(app: Prog): Prog {
  return function* init(sys: any) {
    const child: number = yield sys.fork(app, "app");
    // TODO 1: SIGTERM va SIGINT uchun handler o'rnating: u signalni child'ga kill bilan uzatsin ({ restart: true })
    // TODO 2: sikl ichida wait() qiling: orphan'larni ham yig'ing; child tugaganda to'xtang
    // TODO 3: exit kod: child signal bilan o'lgan bo'lsa 128 + signal, aks holda uning kodi
    const r = yield sys.waitpid(child);
    return r.code ?? 0;
  };
}

const k = new os.Kernel({ init: false });
k.spawn(makeInit(function* (s: any) { yield s.sleep(3); return 5; }), { name: "init" });
k.run();
console.log(k.status(1).exit);
```

```os test
function ishga(app: (k: any) => Prog, driver?: Prog) {
  const k = new os.Kernel({ init: false });
  k.spawn(makeInit(app(k)), { name: "init" });
  if (driver) k.spawn(driver, { name: "driver" });
  const res = k.run();
  return { k, res, exit: k.status(1).exit as { code?: number; signal?: number } };
}
check("ilova kodi 3 bilan tugasa, init ham 3 bilan tugaydi", () => ishga(() => function* () { return 3; }).exit.code === 3);
check("ilova SIGKILL'dan o'lsa, init 128 + 9 = 137 qaytaradi", () => ishga(() => function* (s: any) { yield s.raise("SIGKILL"); }).exit.code === 137);
check("orphan zombie'lar init tomonidan yig'iladi", () => {
  let zombies = -1;
  ishga((k) => function* (s: any) {
    yield s.fork(function* (w: any) {
      for (let i = 0; i < 4; i++) yield w.fork(function* () { return 0; }, "orphan");
      return 0;
    }, "worker");
    yield s.sleep(10);
    zombies = [...k.procs.values()].filter((p: any) => p.state === "Z" && p.ppid === 1).length;
    return 0;
  });
  return zombies === 0;
});
check("SIGTERM init'ga kelsa, ilovaga yetkaziladi va ilova tugaydi", () => {
  let oldi = false;
  const r = ishga(() => function* (s: any) {
    yield s.signal("SIGTERM", function* () { oldi = true; });
    yield s.pause();
    return 0;
  }, function* (s: any) {
    yield s.sleep(5);
    yield s.kill(1, "SIGTERM");
  });
  return oldi && r.exit.code === 0 && r.res.reason === "idle" && r.res.blocked.length === 0;
});
check("SIGINT ham uzatiladi", () => {
  let oldi = false;
  ishga(() => function* (s: any) {
    yield s.signal("SIGINT", function* () { oldi = true; });
    yield s.pause();
    return 0;
  }, function* (s: any) {
    yield s.sleep(5);
    yield s.kill(1, "SIGINT");
  });
  return oldi;
});
```

## Qachon qo'llamaslik kerak

Har konteynerga tini kerak emas. Ilova o'zi hech qachon jarayon ishga tushirmasa (sof Node.js HTTP servis, ffmpeg yoki shell chaqirmaydi) va SIGTERM uchun handler yozilgan bo'lsa, PID 1 bo'lishi xavfsiz. Lekin `child_process.spawn` ishlatadigan, `sh -c` orqali buyruq chaqiradigan yoki Puppeteer/Chromium kabi ko'p jarayonli kutubxona ishlatadigan servis uchun tini deyarli bepul sug'urta (bu mashinada `/usr/bin/tini` 27872 bayt).

tini yagona yechim emas: systemd konteynerlari, `s6-overlay` yoki `dumb-init` ham shu rolni bajaradi. Bir konteynerda bir nechta servis kerak bo'lsa, tini yetmaydi (u faqat bitta bola yuritadi); u yerda supervisor kerak, lekin bu odatda Kubernetes'da alohida konteyner bo'lishi kerakligini bildiradi.

Ikkita noto'g'ri tasavvur. Birinchisi, "zombie xotira yeydi, uni tozalash kerak": zombie xotira ishlatmaydi, faqat PID va kichik yozuvni ushlaydi. Xavfi - ommaviy to'planish. Ikkinchisi, "`kill -9` PID 1 ni hamma joydan o'ldiradi": faqat ancestor namespace'dan (host'dan) majburan yetkaziladi. Konteyner ichidan `kill -9 1` ham, `kill 1` ham xatosiz qaytadi (`kill` chiqish kodi 0), lekin PID 1 tirik qoladi (yuqoridagi tajribada ko'rdik). Shuning uchun konteynerni ichkaridan `kill 1` bilan to'xtatib bo'lmaydi.

## Production'da

- Zombie'larni topish: `ps -eo pid,ppid,stat,comm | awk '$3 ~ /^Z/'`. PPID ularning kimga tegishli ekanini aytadi: o'sha jarayon `wait` qilmayapti. Konteynerda PPID 1 bo'lsa, PID 1 yig'maydi.
- Konteynerning PID 1'ini tekshiring: `docker exec <c> cat /proc/1/cmdline` yoki `ps -o pid,args -p 1`. U `node` yoki `sh -c` bo'lsa va ilova jarayon ishga tushirsa, `docker run --init` yoki ENTRYPOINT'da tini qo'shing.
- PID maydonining holati: `cat /sys/fs/cgroup/pids/<cgroup>/pids.current` (cgroup v1) yoki v2'da `pids.current`/`pids.max` (95-dars); `cat /proc/sys/kernel/pid_max`.
- `docker stop` 10 soniya kutadigan bo'lsa, PID 1 signal'ni olayotganini tekshiring: `grep -E "SigCgt|SigIgn" /proc/<host_pid>/status` handler o'rnatilgan signal'larni ko'rsatadi. SIGTERM (15) biti, ya'ni `0x4000`, `SigCgt` da bo'lmasa, PID 1 uni qabul qilmaydi.
- Chiqish kodi 143 (SIGTERM) normal to'xtash: tini `-e 143` bilan uni 0 ga o'zgartirishi mumkin, agar ilovangiz (masalan Java) shunday tugasa.
- Kubernetes'da pod ichida ilova PID 1 bo'lsa ham `terminationGracePeriodSeconds` SIGTERM'dan keyin SIGKILL gacha muhlatni belgilaydi (59-dars).

## Xulosa

- Zombie - tugagan, lekin `wait` qilinmagan jarayon (faqat PID va holat yozuvi); orphan - ota'si o'lgan tirik jarayon. Zombie'ni o'ldirib bo'lmaydi, uni ota yig'adi.
- Orphan'lar eng yaqin subreaper'ga, bo'lmasa PID namespace'ning PID 1'iga o'tadi; yangi ota ularni `wait` qilishi shart.
- Namespace init'i handler'siz signal'ni olmaydi (SIGKILL/SIGSTOP istisno) va u tugasa, namespace'dagi hamma SIGKILL oladi.
- Konteynerda ilova PID 1 bo'lganda zombie to'planadi va SIGTERM yo'qoladi: yechim `docker run --init`, Dockerfile'da tini yoki o'zingiz yig'ish va signal handler yozish.
- tini bitta bolani yuritadi, signal'larni unga uzatadi, orphan'larni yig'adi va bolaning holati bilan chiqadi (signal bo'lsa 128 + raqam).
- Diagnostika: `ps ... | awk '$3 ~ /^Z/'`, PPID, `/proc/1/cmdline` va `SigCgt`.
