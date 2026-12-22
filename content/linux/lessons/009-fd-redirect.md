---
n: 9
slug: fd-redirect
title: "File descriptor, stdin/stdout/stderr va redirect"
summary: "Har jarayonda file descriptor jadvali bor: 0, 1, 2 raqamlari stdin, stdout va stderr, qolganlari open, pipe, socket natijasi. Dars jadvaldan open file description va inode'gacha zanjirni, dup2 nima qilishini, shell redirect'larni (>, >>, <, 2>&1, &>, >|, exec) fork va exec orasida qanday bajarishini va nega `2>&1 > f` bilan `> f 2>&1` boshqa natija berishini ko'rsatadi. strace bilan haqiqiy bash chaqiruvlari, `/proc/<pid>/fd` va o'chirilgan lekin ochiq log fayl ko'riladi, Kernel modelida redirect tartibi, umumiy offset va O_APPEND sinaladi."
duration: 55
sources:
  - id: man-open
    note: "DESCRIPTION: open file description va file descriptor farqi, O_APPEND, O_TRUNC, O_CLOEXEC, eng kichik bo'sh fd qaytishi"
  - id: man-dup
    note: "dup, dup2: yangi descriptor eski bilan bir description'ga ishora qiladi va offset, flag'larni bo'lishadi; dup2 oldin newfd ni yopadi"
  - id: bash-manual
    note: "3.6 Redirections (tartib, 2>&1, &>, >|, noclobber), 3.7.1 Simple command expansion, yangi fd'lar uchun exec"
  - id: tlpi
    note: "5-bob (File I/O: Further Details), 5.4 file descriptor va open file description munosabati"
quiz:
  - q: "Ikki buyruq: `ls /yoq /etc/hostname > out 2>&1` va `ls /yoq /etc/hostname 2>&1 > out`. Ikkinchisida xato xabari qayerga tushadi?"
    options:
      - "`out` fayliga: `2>&1` ikkala oqimni birlashtiradi, uning turgan o'rni ahamiyatsiz"
      - "Terminalga: `2>&1` paytida fd 1 hali terminal edi, `> out` keyin keldi"
      - "Hech qayerga: stderr yopilgan fd 1 ga nusxalanadi va xato xabari butunlay yo'qoladi"
      - "`out` fayliga: shell `> out` kabi fayl redirect'ini avval, `2>&1` ni keyin bajaradi"
    answer: 1
    explain: "Redirect'lar chapdan o'ngga ketma-ket bajariladi. `2>&1` \"fd 2 hozirgi fd 1 ning ko'rsatgan joyiga ishora qilsin\" degani, joriy lahzada fd 1 terminal. Keyingi `> out` faqat fd 1 ni o'zgartiradi. Birinchi buyruqda tartib teskari, shuning uchun ikkalasi faylga tushadi."
  - q: "Oddiy foydalanuvchi `sudo echo 1 > /etc/l09.conf` ni bajaradi va `Permission denied` oladi. Sudo parol so'ramagan bo'lsa ham nega?"
    options:
      - "`echo` shell builtin'i, sudo uni root huquqi bilan emas, oddiy `sh` ichida ishlatadi"
      - "`/etc` fayl tizimi himoyalangan: unga yozish uchun sudo ham yetmaydi, `su -` kerak"
      - "sudo xavfsizlik uchun `>` operatorini filtrlaydi va faylni ochishga ruxsat bermaydi"
      - "`>` ni sudo emas, foydalanuvchining shell'i sudo'dan oldin o'z huquqi bilan bajaradi"
    answer: 3
    explain: "Shell har redirect'ni buyruqni exec qilishdan oldin o'zi bajaradi. Shuning uchun `open` chaqiruvi sudo'ning huquqi bilan emas, shell'ning (oddiy foydalanuvchi) huquqi bilan ketadi. To'g'ri yo'li: `echo 1 | sudo tee /etc/l09.conf`, bunda `tee` sudo ostida ishlaydi va faylni root sifatida ochadi."
  - q: "Ikkita cron vazifa bitta `/var/log/jobs.log` ga yozadi. Biri `> jobs.log`, ikkinchisi `>> jobs.log` ishlatadi va ikkalasi bir vaqtda ishlaydi. Nima uchun `>>` ishonchli, `>` esa yozuvlarni bir-birining ustidan yozadi?"
    options:
      - "`>>` ma'lumotni xotirada yig'ib, jarayon tugaganda bir marta yozadi, `>` esa darhol yozadi"
      - "`>` faylni faqat bitta yozuvchiga bloklaydi, `>>` esa navbat (lock) bilan birga ochadi"
      - "`>>` O_APPEND bilan har yozuvni oxiriga qo'yadi, `>` da offsetlar alohida"
      - "`>>` ikkala jarayonga umumiy bitta offset beradi, `>` esa har biriga alohida fayl yaratadi"
    answer: 2
    explain: "Ikki alohida `open` ikkita alohida open file description beradi, har birida o'z offseti. Append rejimida kernel har yozuvdan oldin offsetni fayl oxiriga qo'yadi va yozadi (bir atomik qadam), shuning uchun yozuvlar aralashmaydi. `>` bilan ikkinchi jarayon boshiga qaytib, oldingisini bosib ketadi."
  - q: "`ls -l /proc/<pid>/fd` da `4 -> /var/log/app.log (deleted)` ko'rinadi, `df` esa disk to'la ekanini ko'rsatadi, `du` esa kam. Nima bo'lgan?"
    options:
      - "Log o'chirilgan, lekin ochiq qolgan fd uning bloklarini hali ushlab turibdi"
      - "Fayl tizimi buzilgan: inode yo'qolib, bloklar band qolgan, `fsck` kerak"
      - "Kernel o'chirilgan fayllarni tiklash uchun 24 soat davomida diskda saqlaydi"
      - "`du` ochiq fayllarni yarim hajmda sanaydi, chunki ularning buferi xotirada"
    answer: 0
    explain: "unlink faqat katalog yozuvini olib tashlaydi. Inode va bloklar hech bir nom va hech bir ochiq description qolmaganda bo'shaydi. Ochiq fd ushlab turgani uchun `df` band joyni ko'rsatadi, `du` esa nomlari bor fayllarni yuradi va shu faylni ko'rmaydi. Yechim: jarayonni log faylini qayta ochishga majburlash (signal, reload) yoki restart."
  - q: "`python3 yozuvchi.py > out.txt 2>&1` ishlatganda faylda stderr satrlari stdout satrlaridan oldin turadi, garchi dastur ularni teskari tartibda yozgan. Buyruq tartibi to'g'ri. Sabab?"
    options:
      - "Kernel stderr'ni ustuvor oqim deb biladi va uni diskka stdout'dan oldin yozadi"
      - "stdout faylda blok bo'yicha buferlanadi, stderr esa darhol yoziladi"
      - "`2>&1` faylni ikki marta ochadi va ikki offset tufayli satrlar o'rni almashadi"
      - "Shell stderr redirect'ini avval ulaydi, shuning uchun uning satrlari boshga tushadi"
    answer: 1
    explain: "Redirect ikkala fd'ni bitta description'ga ulaydi, tartib esa dasturning `write` chaqiruvlari ketma-ketligiga bog'liq. Python (va C stdio) stdout'ni terminal bo'lmasa katta blok bilan buferlaydi, chiqish chiqish vaqtida yoki bufer to'lganda `write` qilinadi. `PYTHONUNBUFFERED=1`, `python3 -u` yoki `stdbuf` bilan tartib tiklanadi."
  - q: "Dastur stdin'i yopilgan holda ishga tushirildi (`exec <&-`), keyin u oddiy `open` bilan fayl ochadi. Kutilmagan xatti-harakat nima bo'lishi mumkin?"
    options:
      - "Fayl fd 3 ni oladi: 0, 1, 2 raqamlari yopilgan bo'lsa ham kernel'da band turadi"
      - "`open` xato beradi: stdin yopilgan jarayon yangi fayl deskriptori ola olmaydi"
      - "Fayl eng kichik bo'sh fd 0 ni oladi va stdin'dan o'qiydigan kod endi shu faylni o'qiydi"
      - "Kernel yopilgan fd 0 ni `/dev/null` ga ulaydi, fayl esa odatdagidek fd 3 ni oladi"
    answer: 2
    explain: "open va dup har doim eng kichik bo'sh fd raqamini qaytaradi (open(2)). Agar 0 yopilgan bo'lsa, birinchi ochilgan fayl 0 bo'ladi. Shu sababli demonlar stdin, stdout, stderr ni yopmasdan `/dev/null` ga yo'naltirishadi: yopilgan standart fd'lar keyin ochilgan fayl yoki socket'ni tasodifan o'z o'ringa oladi."
task:
  title: "Redirect'larni ketma-ket qo'llovchi"
  prompt: |
    `applyRedirs(sys, redirs)` generator funksiyasini yozing: u bola jarayon ichida `fork` dan keyin, buyruq ishlashidan oldin chaqiriladi va redirect ro'yxatini **chapdan o'ngga** bajaradi. Har element `{ fd, op, target }`:

    - `">"`: `target` yo'lini `"w"` rejimida ochadi (kesadi) va `fd` ga ulaydi;
    - `">>"`: `"a"` rejimida ochadi (oxiriga yozish) va `fd` ga ulaydi;
    - `"<"`: `"r"` rejimida ochadi va `fd` ga ulaydi;
    - `">&"`: `target` (son) fd'ni `fd` ga `dup2` bilan nusxalaydi (fayl ochilmaydi).

    Fayl ochilganda vaqtinchalik fd `dup2` dan keyin yopiladi, lekin `open` aynan `fd` raqamini qaytargan bo'lsa (masalan, `0` yopilgan edi), yopmang. Biror qadam xato bersa (`open` yoki `dup2` `-1` qaytarsa) darhol `-1` qaytaring, aks holda `0`. Natija `yield*` bilan qaytadi.

    Tekshiruv: testlar bola jarayonni haqiqiy `os.Kernel` modelida ishga tushirib, fayllar va terminal mazmunini solishtiradi.
  lang: ts
  starter: |
    type Redir = { fd: number; op: ">" | ">>" | "<" | ">&"; target: string | number };

    // Redirect'larni chapdan o'ngga ketma-ket bajaradi. Muvaffaqiyatda 0, xatoda -1 (sys.errno da sabab).
    function* applyRedirs(sys: any, redirs: Redir[]): Generator<any, number, any> {
      for (const r of redirs) {
        // TODO: ">>" -> open(..., "a"), "<" -> open(..., "r"), ">&" -> dup2(target, fd) (open yo'q).
        // Xato bo'lsa (-1) darhol -1 qaytaring. Vaqtinchalik fd r.fd bilan bir xil bo'lsa, uni yopmang.
        if (r.op !== ">") continue;
        const tmp = yield sys.open(String(r.target), "w");
        yield sys.dup2(tmp, r.fd);
        yield sys.close(tmp);
      }
      return 0;
    }

    // Namuna: "cmd > /log.txt 2>&1"
    const fs = new os.fs.FileSystem();
    const k = new os.Kernel({ fs });
    k.spawn(function* sh(sys) {
      yield sys.fork(function* (c) {
        yield* applyRedirs(c, [{ fd: 1, op: ">", target: "/log.txt" }, { fd: 2, op: ">&", target: 1 }]);
        yield c.write(1, "OUT ");
        yield c.write(2, "ERR");
        return 0;
      }, "cmd");
      yield sys.wait();
    }, { name: "sh" });
    k.run();
    console.log(JSON.stringify(fs.readFile("/log.txt")));
  solution: |
    type Redir = { fd: number; op: ">" | ">>" | "<" | ">&"; target: string | number };

    // Redirect'larni chapdan o'ngga ketma-ket bajaradi. Muvaffaqiyatda 0, xatoda -1 (sys.errno da sabab).
    function* applyRedirs(sys: any, redirs: Redir[]): Generator<any, number, any> {
      for (const r of redirs) {
        if (r.op === ">&") {
          // N>&M: fd N endi M bilan bir xil open file description'ga ishora qiladi.
          const res = yield sys.dup2(Number(r.target), r.fd);
          if (res === -1) return -1;
          continue;
        }
        const mode = r.op === ">" ? "w" : r.op === ">>" ? "a" : "r";
        const tmp = yield sys.open(String(r.target), mode);
        if (tmp === -1) return -1;
        if (tmp !== r.fd) {
          yield sys.dup2(tmp, r.fd);
          yield sys.close(tmp);
        }
      }
      return 0;
    }

    // Namuna: "cmd > /log.txt 2>&1"
    const fs = new os.fs.FileSystem();
    const k = new os.Kernel({ fs });
    k.spawn(function* sh(sys) {
      yield sys.fork(function* (c) {
        yield* applyRedirs(c, [{ fd: 1, op: ">", target: "/log.txt" }, { fd: 2, op: ">&", target: 1 }]);
        yield c.write(1, "OUT ");
        yield c.write(2, "ERR");
        return 0;
      }, "cmd");
      yield sys.wait();
    }, { name: "sh" });
    k.run();
    console.log(JSON.stringify(fs.readFile("/log.txt")));
  solutionNotes: |
    - Redirect'lar hech qachon "parallel" emas: har biri fd jadvalini o'zgartiradi va keyingisi shu o'zgargan jadvalni ko'radi. `2>&1` o'sha lahzada fd 1 nimaga ishora qilayotgan bo'lsa, shunga ulaydi.
    - `>` fayl ochadi, `>&` esa faqat nusxa oladi: `dup2(target, fd)`. Ikkalasi ham yangi description yaratmaydi (`>&` ular uchun umumiy offset beradi, shuning uchun `> f 2>&1` da stdout va stderr bir faylga ketma-ket yoziladi).
    - Vaqtinchalik fd'ni yopish muhim: yopilmasa bola jarayonda ortiqcha fd qolib, pipe yoki faylning yozuvchilari soni oshadi va EOF kechikadi. Lekin `open` aynan kerakli raqamni qaytargan bo'lsa, `dup2(x, x)` hech narsa qilmaydi va `close` fd'ni yo'qotadi.
    - Xato yo'li: bash `bash: /etc/x: Permission denied` chiqarib, buyruqni umuman ishga tushirmaydi. Shu sababli `-1` qaytishi va bola jarayon chiqib ketishi kerak.
  checklist:
    - "Redirect'lar ro'yxat tartibida (chapdan o'ngga) bajariladi"
    - "`>>` uchun \"a\" rejimi, `<` uchun \"r\" rejimi ishlatiladi"
    - "`>&` fayl ochmaydi, faqat `dup2(target, fd)` qiladi"
    - "Vaqtinchalik fd `dup2` dan keyin yopiladi (aynan `fd` bo'lmasa)"
    - "Xato bo'lsa darhol -1 qaytadi"
---

## Muammo

Servisingiz `cron` orqali ishga tushadi: `0 * * * * /opt/app/sync.sh > /var/log/sync.log`. Vazifa ba'zan jim buziladi, logda esa hech narsa yo'q. Chunki stderr terminalga (cron'da, pochtaga) yo'naltirilgan, faylga emas. Siz buyruqni `> sync.log 2>&1` ga o'zgartirasiz va ishlaydi. Ikki hafta o'tib kimdir `2>&1 > sync.log` yozadi va xatolar yana yo'qoladi. Boshqa kuni `sudo echo "x" > /etc/app.conf` `Permission denied` beradi, garchi sudo ishlatilgan. Yana boshqa kuni logrotate log faylni o'chiradi, disk esa baribir to'la va `du` hech narsa topmaydi.

Bularning hammasi bitta mexanizmga olib boradi: **file descriptor**. Shell'dagi `>`, `2>&1`, `|` belgilari sehr emas, `open`, `dup2`, `pipe` system call'lari ketma-ketligi. Ularni tushunsangiz, redirect tartibi, "deleted" fayllar, buferlash va `sudo` bilan bog'liq muammolar mantiqiy bo'lib qoladi.

## Asosiy g'oya

### Uch daraja: descriptor, description, inode

Jarayon ochgan har narsa (fayl, pipe, socket, terminal) uning **file descriptor** (fd) jadvalida kichik butun son bilan ro'yxatga olinadi. Bu son jarayonga xos va faqat indeks. Jadval yozuvi esa **open file description** (OFD) ga ishora qiladi: kernel'dagi obyekt, unda joriy **offset**, ochish flag'lari (`O_APPEND`, `O_RDONLY`...) va fayl inode'iga havola turadi. Inode (8-darsda yo'l qidiruvida ko'rgan) esa faylning o'zi: egasi, rejimi va ma'lumot bloklari.

```mermaid
flowchart LR
    subgraph P1["jarayon A: fd jadvali"]
        A0["0"]
        A1["1"]
        A2["2"]
        A3["3"]
    end
    subgraph P2["jarayon B (fork bolasi)"]
        B1["1"]
    end
    T["OFD: terminal (/dev/pts/0)"]
    F["OFD: /var/log/app.log, offset 4096, O_APPEND"]
    I["inode 450659"]
    A0 --> T
    A2 --> T
    A1 --> F
    A3 --> F
    B1 --> F
    F --> I
```

Diagrammada A jarayonning 1 va 3 raqamlari **bitta** OFD ga ishora qiladi (`dup2` yoki `2>&1` natijasi), fork bolasining 1 raqami ham shu OFD'ga. Offset va flag'lar OFD'da turgani uchun hammasi birga siljiydi. Aksincha, bir faylni ikki marta `open` qilsangiz ikkita alohida OFD va ikkita mustaqil offset hosil bo'ladi, inode esa bitta.

### Standart uch fd

Kelishuv bo'yicha jarayon 0 (**stdin**, kirish), 1 (**stdout**, natija) va 2 (**stderr**, xato va diagnostika) bilan ishga tushadi. Dastur nima ekanini bilmaydi: terminalmi, faylmi, pipe'mi. Shuning uchun `cat` ham, Node.js `process.stdout` ham, `grep` ham redirect qilinadigan bo'ladi: ular faqat `read(0)` va `write(1)` qiladi. Ikkita chiqish oqimining ma'nosi: natijani (pipe orqali keyingi buyruqqa ketadigan) xato xabarlardan ajratish, shunda `cmd > natija.txt` da xatolar baribir ekranda ko'rinadi.

### Shell redirect'ni qanday bajaradi

Shell oddiy buyruqni ishga tushirishda `fork` qiladi. **Bola** jarayon (shell nusxasi) `exec` dan **oldin** redirect'larni o'zi bajaradi: fayl ochadi, `dup2` bilan kerakli raqamga qo'yadi, vaqtinchalik fd'ni yopadi. Keyin `exec` yangi dasturni yuklaydi. `exec` fd jadvalini saqlaydi (`O_CLOEXEC` bayrog'i bo'lgan fd'lardan tashqari), shuning uchun `ls` yoki `node` ishga tushganda fd 1 allaqachon faylga ulangan va dastur bundan bexabar. Bu `ls` ning o'zi `>` ni bilmasligini anglatadi: argv'da `>` ham, `out.txt` ham yo'q.

Haqiqiy bash'ning o'zini kuzatamiz. `strace -f` bilan `ls` ning xatosini faylga yo'naltirgan buyruqni ishga tushiramiz; faqat bola jarayon (pid 6135) qatorlarini olamiz, kutubxona yuklashlarini qisqartirdik:

```bash
strace -f -e trace=openat,dup2,dup3,close,execve,fcntl -o /tmp/l09.trace bash -c 'ls /nonexistent-l09 > /tmp/l09out 2>&1'
```

```text
6135  openat(AT_FDCWD, "/tmp/l09out", O_WRONLY|O_CREAT|O_TRUNC, 0666) = 3
6135  dup2(3, 1)                        = 1
6135  close(3)                          = 0
6135  dup2(1, 2)                        = 2
6135  fcntl(1, F_GETFD)                 = 0
6135  execve("/usr/bin/ls", ["ls", "/nonexistent-l09"], 0x56332884a560 /* 221 vars */) = 0
...
6135  close(1)                          = 0
6135  close(2)                          = 0
6135  +++ exited with 2 +++
```

Bu `> /tmp/l09out 2>&1` ning aniq tarjimasi: avval `open(..., O_WRONLY|O_CREAT|O_TRUNC)` fayl uchun 3-fd beradi (eng kichik bo'sh raqam), `dup2(3, 1)` uni 1 ga qo'yadi, `close(3)` vaqtinchalik raqamni tashlaydi, keyin `dup2(1, 2)` ikkinchi redirect uchun: fd 2 endi fd 1 bilan bir OFD'da. Faqat shundan keyin `execve("/usr/bin/ls")`. `ls` o'z xatosini stderr'ga yozadi va u faylga tushadi (`cat /tmp/l09out` shuni ko'rsatdi). Sodda `2>&1`, `>`, `>>`, `<` operatorlarining jadvali:

| Yozuv | Syscall ketma-ketligi | Ma'nosi |
|---|---|---|
| `> f` | `open(f, O_WRONLY\|O_CREAT\|O_TRUNC)`, `dup2(t, 1)`, `close(t)` | stdout faylga, fayl kesiladi |
| `>> f` | xuddi shunday, `O_APPEND` bilan | oxiriga qo'shish |
| `< f` | `open(f, O_RDONLY)`, `dup2(t, 0)` | stdin fayldan |
| `2>&1` | `dup2(1, 2)` | stderr hozir stdout ko'rsatgan joyga |
| `&> f` (bash) | `> f 2>&1` ga teng | ikkalasi faylga |
| `>\| f` | `noclobber` rejimini chetlab o'tadi | mavjud faylni baribir kesadi |
| `exec 3> f` | shell o'zi `open` va `dup2` qiladi, fork yo'q | shell'ning o'z fd 3'i, keyingi buyruqlar meros oladi |

## Chuqurroq: tartib, umumiy offset va O_APPEND

### Tartib hal qiluvchi

`2>&1` ning ma'nosi "stderr stdout bilan birlashsin" emas. U **hozir** fd 1 ko'rsatayotgan OFD'ga fd 2 ni ulaydi. Shu sababli:

- `cmd > f 2>&1`: avval fd 1 faylga o'tadi, keyin fd 2 shu faylga ulanadi. Ikkala oqim faylda.
- `cmd 2>&1 > f`: avval fd 2 hozirgi fd 1 (terminal) ga ulanadi, keyin fd 1 faylga o'tadi. Stderr terminalda qoladi.

Haqiqiy bash'da shu ikki buyruqni bir xil `ls /nonexistent-l09 /etc/hostname` bilan sinadik. Birinchisining faylida xato ham, `/etc/hostname` ham bor. Ikkinchisining faylida faqat `/etc/hostname`, xato xabari esa terminalga chiqdi. Aynan shunday natijani Kernel modelida ko'ramiz (quyida). Bash'dagi `&> f` yozuvi `> f 2>&1` ga teng, lekin POSIX `sh` (dash) da yo'q: `#!/bin/sh` skriptida uni ishlatmang.

### Umumiy offset: fork va dup

`fork` fd jadvalini nusxalaydi, lekin OFD'larni nusxalamaydi: ota va bola bir OFD'ga ishora qiladi va offset umumiy. Shuning uchun ota va bola bir `open`dan olingan fd'ga yozsa, ular ketma-ket yoziladi, bir-birining ustidan emas. Shu mexanizm `cmd1 > f; cmd2 >> f` ni emas, `{ cmd1; cmd2; } > f` ni mumkin qiladi: ikkala buyruq bitta OFD'ni meros oladi. Aksincha, ikki alohida `open` ikkita offset beradi: ikkalasi 0 dan boshlaydi va bir-birini bosib ketadi. Buni laboratoriyada ko'ramiz.

### O_APPEND va atomiklik

Bir nechta jarayon bitta log faylga yozganda `>>` ishonchli, chunki `O_APPEND` bilan kernel har `write` oldidan offsetni fayl oxiriga qo'yadi va yozishni bitta bo'linmas qadam sifatida bajaradi (`open(2)`). Qo'lda `lseek(fd, 0, SEEK_END)` keyin `write` bo'lsa, ikkala chaqiruv orasida boshqa jarayon yozib ulgurishi mumkin. Cheklov: bu kafolat bitta `write` ichida; bitta mantiqiy log qatori ikkita `write` ga bo'linsa, ular orasiga boshqa yozuv kirishi mumkin. Shuning uchun log kutubxonalari satrni to'liq bufer qilib, bitta `write` bilan yuboradi. NFS kabi ba'zi tarmoq fayl tizimlarida append atomikligi kafolatlanmaydi (`open(2)` bunga alohida ogohlantirish beradi).

### Buferlash: tartib redirect'dan emas, dasturdan

Redirect fd'larni ulaydi, lekin dastur qachon `write` qilishini hal qilmaydi. C stdio va Python stdout'ni **terminal** bo'lsa satr bo'yicha, **fayl yoki pipe** bo'lsa katta blok bilan buferlaydi; stderr esa buferlanmaydi. Shuning uchun `> f 2>&1` bilan stderr satrlari faylga oldin yetib borishi mumkin. Bu mashinada Python'da `PYTHONUNBUFFERED=1` o'rnatilgan, shuning uchun `env -u PYTHONUNBUFFERED` bilan sinaymiz. Dastur stdout'ga "1 stdout", stderr'ga "2 stderr", yana stdout'ga "3 stdout" yozadi:

```bash
env -u PYTHONUNBUFFERED python3 -c 'import sys; print("1 stdout"); sys.stderr.write("2 stderr\n"); print("3 stdout")' > /tmp/l09c 2>&1; cat /tmp/l09c
```

```text
2 stderr
1 stdout
3 stdout
```

Stderr oldinga o'tib ketdi, chunki stdout birinchi marta chiqish vaqtida (blok bufer) yuvildi. Xuddi shu dastur terminalda yoki `python3 -u` bilan to'g'ri tartibda yozadi (`-u` bilan sinadik, tartib saqlandi). Node.js'da esa shu bir xil tajriba (`process.stdout.write` va `process.stderr.write`, `> f 2>&1`) fayl uchun tartibni saqlab qoldi: bu mashinada node 22 shunday natija berdi. Tartibga ishonish uchun dasturning o'zi qanday buferlashini bilish kerak, redirect esa bu yerda aybdor emas.

### `/proc/<pid>/fd` va o'chirilgan fayllar

Jarayonning ochiq fd'lari `/proc/<pid>/fd` da symlink bo'lib ko'rinadi. `exec 3>` bilan shell'ning o'ziga yangi fd qo'shamiz (`</dev/null 2>&1 | cat` bilan stdin va stdout'ni aniq belgiladik):

```bash
bash -c 'exec 3>/tmp/l09e; echo hi >&3; ls -l /proc/$$/fd' </dev/null 2>&1 | cat | awk 'NR>1{print $1, $9, $10, $11}'
```

```text
lr-x------ 0 -> /dev/null
l-wx------ 1 -> pipe:[109985]
l-wx------ 2 -> pipe:[109985]
l-wx------ 3 -> /tmp/l09e
lr-x------ 4 -> /proc/8963/fd
```

Birinchi ustun symlink'ning o'z rejimi (`l-wx------` fd'ning o'qish yoki yozish uchun ochilganini bildiradi), fd 0 `/dev/null` ga, 1 va 2 bitta pipe'ga (`pipe:[109985]`), fd 3 yangi faylga. fd 4 esa `ls` ning o'zi `/proc/<pid>/fd` katalogini o'qish uchun ochgani. Endi fayl o'chirilsa:

```bash
bash -c 'exec 3>/tmp/l09g; echo data >&3; rm /tmp/l09g; ls -l /proc/$$/fd/3; lsof +L1 -a -p $$' </dev/null 2>&1 | cat
```

```text
l-wx------ 1 root root 64 Dec 15 17:51 /proc/8971/fd/3 -> /tmp/l09g (deleted)
COMMAND  PID USER   FD   TYPE DEVICE SIZE/OFF NLINK   NODE NAME
bash    8971 root    3w   REG  254,0        5     0 450659 /tmp/l09g (deleted)
```

`rm` faqat katalog yozuvini olib tashlaydi (`NLINK 0`), lekin OFD ochiq bo'lgani uchun inode va 5 baytlik ma'lumot disk'da qoladi. Production'da bu "logrotate fayl o'chirdi, jarayon eski faylga yozishda davom etayapti, disk to'lib boryapti" holatining aynan o'zi. Hajm `df` da ko'rinadi, `du` da yo'q.

## Misol: Kernel modelida redirect

`os.Kernel` modelida `fork` bola dasturini argument qilib oladi, `open`, `dup2`, `close` esa haqiqiy system call'larga mos. Quyida ikki tartibni bir xil buyruq bilan sinaymiz: bola `cmd` stdout'ga `"stdout satri"`, stderr'ga `"stderr satri"` yozadi.

```os run
const fs = new os.fs.FileSystem();
function* redirs(s: any, order: "a" | "b") {
  const fd = yield s.open("/out.txt", "w");
  if (order === "a") { yield s.dup2(fd, 1); yield s.dup2(1, 2); }   // > out.txt 2>&1
  else { yield s.dup2(1, 2); yield s.dup2(fd, 1); }                  // 2>&1 > out.txt
  yield s.close(fd);
}
for (const order of ["a", "b"] as const) {
  fs.writeFile("/out.txt", "");
  const k = new os.Kernel({ fs });
  k.spawn(function* sh(sys) {
    yield sys.fork(function* (c) {
      yield* redirs(c, order);
      yield c.write(1, "stdout satri\n");
      yield c.write(2, "stderr satri\n");
      return 0;
    }, "cmd");
    yield sys.wait();
  }, { name: "sh" });
  k.run();
  console.log(order, "faylda:", JSON.stringify(fs.readFile("/out.txt")), "terminalda:", JSON.stringify(k.terminal));
}
```

```text
a faylda: "stdout satri\nstderr satri\n" terminalda: ""
stderr satri
b faylda: "stdout satri\n" terminalda: "stderr satri\n"
```

Model natijasi real bash bilan mos: "a" tartibida (`> f 2>&1`) ikki satr ham faylda va terminal bo'sh. "b" tartibida (`2>&1 > f`) faqat stdout satri faylda, stderr satri terminalga tushdi (shuning uchun "stderr satri" o'z qatori sifatida alohida chop etilgan). Farq bitta narsada: `dup2` chaqiruvlari tartibi.

Endi fd jadvalini qarab chiqamiz. `dup2(fd, 1)` va `dup(1)` dan keyin uch raqam bir OFD'ga ishora qiladi, `offset` ustuni uchalasida bir xil:

```os run
const fs = new os.fs.FileSystem();
const k = new os.Kernel({ fs });
const pid = k.spawn(function* sh(sys) {
  const fd = yield sys.open("/data.log", "w");
  yield sys.dup2(fd, 1);
  yield sys.dup(1);
  yield sys.write(1, "abc");
  yield sys.pause();
}, { name: "sh" });
k.run();
os.table(k.fds(pid));
```

```text
 fd | target     | mode | offset
----+------------+------+--------
 0  | /dev/pts/0 | rw   |
 1  | /data.log  | w    | 3
 2  | /dev/pts/0 | rw   |
 3  | /data.log  | w    | 3
 4  | /data.log  | w    | 3
```

`fd 0` va `fd 2` terminalga ulangan, `1`, `3`, `4` raqamlari esa `/data.log` ga ishora qiladi va hammasida `offset 3`: bitta `write(1, "abc")` hammasining offsetini siljitdi. Bu "umumiy OFD" ning isboti. Endi fork va alohida `open` farqi:

```os run
const fs = new os.fs.FileSystem();
fs.writeFile("/shared.txt", "");
fs.writeFile("/own.txt", "");
const k = new os.Kernel({ fs });
k.spawn(function* sh(sys) {
  const a = yield sys.open("/shared.txt", "w");   // bitta open: ota va bola umumiy description
  yield sys.fork(function* (c) { yield c.write(a, "BOLA-1 "); yield c.write(a, "BOLA-2 "); return 0; }, "child");
  yield sys.write(a, "OTA-1 ");
  yield sys.write(a, "OTA-2 ");
  yield sys.wait();
  const b = yield sys.open("/own.txt", "w");      // ikkita alohida open: har birining o'z offseti
  const c2 = yield sys.open("/own.txt", "rw");
  yield sys.write(b, "AAAAAA");
  yield sys.write(c2, "bb");
  return 0;
}, { name: "sh" });
k.run();
console.log("umumiy offset:", JSON.stringify(fs.readFile("/shared.txt")));
console.log("alohida offset:", JSON.stringify(fs.readFile("/own.txt")));
```

```text
umumiy offset: "OTA-1 BOLA-1 OTA-2 BOLA-2 "
alohida offset: "bbAAAA"
```

Birinchi faylda ota va bola yozuvlari navbat bilan, hech qaysisi yo'qolmagan: umumiy offset hammasini ketma-ket joylashtirdi (ota va bola kernel navbati bo'yicha almashinadi). Ikkinchisida ikkita mustaqil OFD: `AAAAAA` yozilgandan keyin ikkinchi OFD o'z 0-offsetidan `bb` ni yozdi va faylning boshini bosib ketdi (`bbAAAA`). Aynan shu `> log` bilan ikkita jarayon yozganda ro'y beradi. Model chegarasi: haqiqiy `O_APPEND` va `write` atomikligi modelda soddalashtirilgan, shuning uchun bu yerda faqat umumiy offset va alohida offset farqini ko'rsatdik.

### Mashq: redirect ro'yxatini qo'llash

Shell'ning bola jarayondagi ishini yozing. Starter faqat `>` ni bajaradi va `>&` ni, `>>` ni, `<` ni e'tiborsiz qoldiradi, shuning uchun `2>&1` yo'q va xato terminalda qoladi:

```os run
type Redir = { fd: number; op: ">" | ">>" | "<" | ">&"; target: string | number };

// Redirect'larni chapdan o'ngga ketma-ket bajaradi. Muvaffaqiyatda 0, xatoda -1 (sys.errno da sabab).
function* applyRedirs(sys: any, redirs: Redir[]): Generator<any, number, any> {
  for (const r of redirs) {
    // TODO: ">>" -> open(..., "a"), "<" -> open(..., "r"), ">&" -> dup2(target, fd) (open yo'q).
    // Xato bo'lsa (-1) darhol -1 qaytaring. Vaqtinchalik fd r.fd bilan bir xil bo'lsa, uni yopmang.
    if (r.op !== ">") continue;
    const tmp = yield sys.open(String(r.target), "w");
    yield sys.dup2(tmp, r.fd);
    yield sys.close(tmp);
  }
  return 0;
}

// Namuna: "cmd > /log.txt 2>&1"
const fs = new os.fs.FileSystem();
const k = new os.Kernel({ fs });
k.spawn(function* sh(sys) {
  yield sys.fork(function* (c) {
    yield* applyRedirs(c, [{ fd: 1, op: ">", target: "/log.txt" }, { fd: 2, op: ">&", target: 1 }]);
    yield c.write(1, "OUT ");
    yield c.write(2, "ERR");
    return 0;
  }, "cmd");
  yield sys.wait();
}, { name: "sh" });
k.run();
console.log(JSON.stringify(fs.readFile("/log.txt")));
```

```os test
type Result = { rc: any; input: string; terminal: string; files: (p: string) => string };
function runCmd(redirs: Redir[], init: Record<string, string> = {}): Result {
  const lab = new os.fs.FileSystem();
  for (const [p, c] of Object.entries(init)) lab.writeFile(p, c);
  const kern = new os.Kernel({ fs: lab });
  const res: Result = { rc: undefined, input: "", terminal: "", files: (p) => lab.readFile(p) };
  kern.spawn(function* sh(sys) {
    yield sys.fork(function* (c) {
      res.rc = yield* applyRedirs(c, redirs);
      if (res.rc === -1) return 1;
      res.input = yield c.read(0);
      yield c.write(1, "OUT ");
      yield c.write(2, "ERR ");
      return 0;
    }, "cmd");
    yield sys.wait();
  }, { name: "sh" });
  kern.run();
  res.terminal = kern.terminal;
  return res;
}
check("> f 2>&1: ikkala oqim faylda, terminal bo'sh", () => {
  const r = runCmd([{ fd: 1, op: ">", target: "/a" }, { fd: 2, op: ">&", target: 1 }]);
  return r.files("/a") === "OUT ERR " && r.terminal === "";
});
check("2>&1 > f: stderr terminalda qoladi", () => {
  const r = runCmd([{ fd: 2, op: ">&", target: 1 }, { fd: 1, op: ">", target: "/a" }]);
  return r.files("/a") === "OUT " && r.terminal === "ERR ";
});
check(">> faylning oxiriga qo'shadi", () => {
  const r = runCmd([{ fd: 1, op: ">>", target: "/log" }], { "/log": "eski " });
  return r.files("/log") === "eski OUT ";
});
check("< fayl stdin bo'ladi", () => {
  const r = runCmd([{ fd: 0, op: "<", target: "/in" }], { "/in": "ma'lumot" });
  return r.input === "ma'lumot";
});
check("mavjud bo'lmagan katalogga > : -1 qaytadi, buyruq ishlamaydi", () => {
  const r = runCmd([{ fd: 1, op: ">", target: "/yoq/a" }]);
  return r.rc === -1 && r.terminal === "";
});
check("ochiq bo'lmagan fd'ga >& : -1 (EBADF)", () => runCmd([{ fd: 2, op: ">&", target: 7 }]).rc === -1);
```

Testlar `>` va `>&` tartibi, `>>`, `<` va ikki turdagi xatoni tekshiradi. Yechimda ikkita nozik joy bor: vaqtinchalik fd faqat u kerakli raqamdan farq qilsagina yopiladi va xato `-1` darhol qaytadi.

## Qachon qo'llamaslik kerak

- **`2>&1` ni "hamma xatolarni jim qilish" uchun ishlatmang.** `cmd > /dev/null 2>&1` xatoni ham yutadi. Cron'da bu "xato bor, lekin hech kim bilmaydi" degani. Faqat kerakli oqimni yo'nalting yoki xatoni alohida faylga yozing.
- **`>` bilan umumiy logga yozmang.** Ko'p jarayon yoki ketma-ket ishga tushirishlarda `>` oldingi yozuvlarni yo'q qiladi. Umumiy log uchun `>>` yoki logger (`systemd-cat`, `logger`) ishlating; ilovaning o'zida esa stdout'ga yozib, yig'ishni runtime'ga (Docker, systemd) qoldiring.
- **Redirect'ga ruxsat ostida bo'lmagan fayl bilan ishonmang.** `sudo cmd > file` da fayl sudo'siz ochiladi. `sudo tee`, `sudo sh -c 'cmd > file'` yoki `sudo -s` ishlating.
- **`noclobber` ni skriptlarda umumiy deb faraz qilmang.** `set -o noclobber` mavjud faylni `>` bilan kesishni taqiqlaydi (bu mashinada bash `cannot overwrite existing file` beradi, `>|` esa baribir kesadi), lekin uni yoqish yoki yoqmaslik shell sozlamasi. Ishonch kerak bo'lsa `>|` yoki `mktemp` bilan vaqtinchalik fayl.
- **Buferlashni redirect bilan aralashtirmang.** Chiqish tartibi buzilsa, avval dasturning buferlashini tekshiring (`stdbuf -oL`, `python3 -u`, `fflush`), shell'ni emas.

## Production'da

- **fd'lar ro'yxati:** `ls -l /proc/<pid>/fd` yoki `lsof -p <pid>`; ochiq fd'lar soni `ls /proc/<pid>/fd | wc -l`. Chegara: `ulimit -n` va `/proc/<pid>/limits` dagi `Max open files`; yetilganda dastur `EMFILE` ("Too many open files") oladi. Sabab ko'pincha yopilmagan socket'lar yoki fayllar.
- **O'chirilgan lekin ochiq fayllar:** `lsof +L1` (NLINK < 1) va `ls -l /proc/*/fd | grep deleted`. `df` band, `du` bo'sh bo'lsa shu birinchi gumon. Joyni darhol bo'shatish: jarayonni log'ni qayta ochishga majburlash (`logrotate` `postrotate` + signal yoki `copytruncate`) yoki restart; zarurat bo'lsa fayl hajmini `: > /proc/<pid>/fd/<n>` bilan kesish mumkin.
- **Demon va servislar:** stdin, stdout va stderr ni yopmasdan `/dev/null` yoki log fayliga yo'naltiring (systemd buni `StandardOutput=` bilan qiladi, Docker esa stdout/stderr'ni `docker logs` ga yig'adi). Yopilgan standart fd'lar keyin ochilgan faylni tasodifan 0, 1, 2 ga aylantirishi mumkin.
- **Cron va skriptlar:** har buyruqda `>> log 2>&1` (tartib: avval fayl, keyin `2>&1`) yoki skript boshida `exec >> log 2>&1` bilan butun skriptni yo'naltiring. Skript natijasi bo'yicha `$?` ni 13-darsda ko'ramiz.
- **Yangi fd'larni meros qoldirish:** child jarayonga fd 3+ o'tmasligi kerak bo'lsa, `O_CLOEXEC` bilan oching (Node.js kutubxonalari odatda buni o'zi qiladi); aks holda `exec` dan keyin ham ochiq qoladi.

## Xulosa

- Jarayon fd jadvali kichik son -> open file description (offset, flag'lar) -> inode zanjiri. `dup2` va `fork` description'ni bo'lishadi, ikki alohida `open` esa bo'lishmaydi.
- 0, 1, 2 faqat kelishuv: dastur `read(0)` va `write(1)` qiladi, ular nimaga ulangani shell'ning ishi.
- Shell redirect'ni fork'dan keyin, `exec` dan oldin chapdan o'ngga bajaradi: `> f 2>&1` ikkalasini faylga, `2>&1 > f` esa faqat stdout'ni faylga yo'naltiradi.
- `>>` O_APPEND bilan ochadi va umumiy logga yozish uchun ishonchli; `>` kesadi va har jarayon o'z offseti bilan bir-birining ustidan yozadi.
- Tartib buzilsa avval dastur buferlashini, so'ng redirect'ni tekshiring. O'chirilgan, lekin ochiq fayl diskni egallab turadi: `lsof +L1` va `/proc/<pid>/fd`.
