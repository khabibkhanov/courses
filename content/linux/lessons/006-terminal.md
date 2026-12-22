---
n: 6
slug: terminal
title: "Terminal, TTY, PTY va shell buyruqni qanday bajaradi"
summary: "Klaviaturadagi tugmadan `ls | wc` natijasigacha bo'lgan yo'l: terminal emulyatori, PTY (master va slave), kernel'dagi line discipline (echo, qatorli kiritish, Ctrl-C), session, process group va controlling terminal, shell'ning `fork`, `pipe`, `dup2`, `exec`, `wait` tsikli. Real `script` ostidagi PTY, `stty` bayroqlari, `isatty` ta'siri va `bash` ning `strace` izi ko'rsatiladi. Laboratoriyada pipeline va job control modellanadi, mashqda line discipline yoziladi."
duration: 60
sources:
  - id: man-pty
    note: "pty(7): master va slave, `/dev/ptmx`, `/dev/pts/*`, `posix_openpt`, `/proc/sys/kernel/pty/max` va `nr`, master'ga yozilgan Ctrl-C foreground process group'ga SIGINT beradi"
  - id: tlpi
    note: "The Linux Programming Interface: process group, session va job control (34-bob), terminallar (62-bob), pseudoterminallar (64-bob)"
  - id: bash-manual
    note: "Bash Reference Manual: shell'ning buyruqni o'qish, kengaytirish (expansion) va bajarish tartibi, builtin'lar, exit status"
  - id: man-credentials7
    note: "credentials(7): session, process group, controlling terminal, foreground va background job, SIGTTIN/SIGTTOU, terminal signal tugmalari foreground job'ga ketishi"
quiz:
  - q: "Python'dan `cat` ishlayotgan PTY'ning master tomoniga `salom\\n` yozdingiz va undan `salom\\r\\nsalom\\r\\n` o'qidingiz. Nega ikki marta?"
    options:
      - "PTY master har yozilgan ma'lumotni yozuvchiga ikki nusxada qaytaradi, `\\r` ni ham qo'shib"
      - "`cat` PTY ostida ishlaganda har qatorni ikki marta chiqaradi: stdout va stderr'ga alohida"
      - "Biri line discipline echo'si, ikkinchisi `cat` chiqishi; `\\r\\n` esa `onlcr` natijasi"
      - "Ikkinchi nusxa `bash` ning history yozuvi: shell har kiritilgan qatorni ekranga takrorlaydi"
    answer: 2
    explain: "Terminal rejimida (`echo` va `onlcr` yoqilgan) kernel kiritilgan belgilarni o'zi qaytaradi, shuning uchun foydalanuvchi yozganini ko'radi: bu dastur ishi emas. `cat` esa o'qigan qatorini chiqaradi. `termios(3)` bo'yicha ONLCR chiqishdagi NL ni CR-NL ga aylantiradi. Real o'lchovda ham `salom` ikki marta, har biri `\\r\\n` bilan keldi."
  - q: "`sleep 100 | sleep 100` ishlayotganda Ctrl-C bosildi. Nima bo'ladi va nega?"
    options:
      - "Faqat birinchi `sleep` SIGINT oladi, ikkinchisi pipe yopilgani uchun SIGPIPE bilan tugaydi"
      - "Ikkalasi ham SIGINT oladi: ular bitta foreground process group'da, signal shu group'ga boradi"
      - "Faqat `bash` SIGINT oladi va uni faqat oxirgi `sleep` ga uzatadi, birinchisi ishlashda davom etadi"
      - "SIGINT terminalning o'ziga qaytadi: `sleep` stdin'dan o'qimagani uchun hech narsa bo'lmaydi"
    answer: 1
    explain: "credentials(7): shell bitta buyruq yoki pipeline uchun yangi process group yaratadi (`ls | wc` ikki jarayoni bitta group'da); signal tugmalari foreground job'ning hamma jarayonlariga yuboriladi. Laboratoriyada `kill(-pgid, SIGINT)` bir group'dagi ikkala jarayonni to'xtatdi, background group'ni esa tegmadi."
  - q: "`ls --color=auto` ekranda rangli, `ls --color=auto | cat` rangsiz chiqadi. `ls` buni qanday biladi?"
    options:
      - "`ls` `$TERM` o'zgaruvchisiga qaraydi: shell pipe ochganda uni `dumb` qiymatiga almashtiradi"
      - "Pipe orqali o'tayotgan ma'lumotdan kernel rang kodlarini avtomatik ravishda olib tashlaydi"
      - "`ls` rang kodlarini ikkala holatda ham yozadi, pipe'da ularni `cat` o'qiyotib o'chirib yuboradi"
      - "`ls` stdout terminalmi deb `isatty(1)` bilan tekshiradi: pipe bo'lsa, rang kodlarini yozmaydi"
    answer: 3
    explain: "`isatty` file descriptor terminal qurilmasimi, shuni tekshiradi. Real o'lchov: `script` ostida `ls --color=auto -d /etc` natijasida `^[[01;34m/etc^[[0m` rang kodlari keldi, pipe orqali esa oddiy `/etc`. Shu sabab skriptlarda va CI loglarida chiqish ko'rinishi terminaldagidan farq qiladi."
  - q: "`cd` buyrug'i nega alohida dastur (`/usr/bin/cd`) emas, shell'ning builtin'i?"
    options:
      - "Eskidan shunday qolgan an'ana: texnik sabab yo'q, `/usr/bin/cd` ham xuddi shunday ishlagan bo'lardi"
      - "Ish katalogi jarayonning o'z holati: bola jarayondagi `cd` ota shell'ning katalogini o'zgartirmaydi"
      - "`cd` juda tez ishlashi kerak: alohida dastur uchun `fork` va `exec` qilish sezilarli sekin bo'lardi"
      - "Kernel ish katalogini o'zgartirishni shell'ga ruxsat etadi, boshqa dasturlarga esa taqiqlaydi"
    answer: 1
    explain: "Shell buyruqni `fork` + `exec` bilan bola jarayonda ishga tushiradi, bola tugagach holati yo'qoladi. Ish katalogi esa jarayonga xos, bolaniki otaga o'tmaydi. Shu sabab `cd`, `exit`, o'zgaruvchi o'rnatish shell'ning o'zida bajariladi. Real `type cd echo ls` natijasida `cd` va `echo` builtin, `ls` esa `/usr/bin/ls` chiqdi."
  - q: "SSH server (`sshd`) va terminal emulyatori PTY'ning qaysi tomonini ushlab turadi, shell esa qaysi tomonini?"
    options:
      - "Ikkalasi ham slave tomonni ochadi, master tomonini esa faqat kernel'ning o'zi ushlab turadi"
      - "Shell master'ni ochib buyruq yuboradi, emulyator yoki `sshd` esa slave'dan chiqishni o'qiydi"
      - "Emulyator yoki `sshd` master'ni, shell va bolalari slave'ni (`/dev/pts/N`) ushlaydi"
      - "Ikkalasi ham bitta `/dev/tty` faylini ochadi: master va slave farqi faqat o'qish yo'nalishida"
    answer: 2
    explain: "pty(7): master'ni ochgan dastur slave'dagi jarayonni xuddi terminalda yozilgandek boshqaradi: master'ga yozilgan ma'lumot slave'da kiritilgan matn bo'ladi, slave'ga yozilgan esa master'dan o'qiladi. `sshd` va terminal emulyatorlari shunday ishlaydi (pty(7) NOTES). Shell va uning bolalari slave'ni stdin, stdout va stderr qilib oladi."
  - q: "`stty raw -echo` dan keyin terminal bayroqlari `-icanon -echo -isig -opost` bo'lib qoldi. Dasturga amalda nima o'zgaradi?"
    options:
      - "Deyarli hech narsa: bayroqlar faqat ekranga ta'sir qiladi, `read` hamon Enter'ni kutadi"
      - "Faqat rang kodlari o'chadi: matn avvalgidek qatorlab keladi va Ctrl-C SIGINT beradi"
      - "Dastur terminalga ulana olmay qoladi: `raw` rejimida `read` va `write` ishlamaydi"
      - "Har tugma darrov keladi, echo yo'q, Ctrl-C SIGINT bermaydi, `\\n` o'girilmaydi"
    answer: 3
    explain: "`-icanon`: qatorli kiritish va tahrirlash (erase, kill) yo'q, `read` har belgida qaytadi. `-echo`: kernel yozilganni qaytarmaydi. `-isig`: `termios(3)` bo'yicha INTR, QUIT, SUSP belgilari signal yaratmaydi, dastur ularni oddiy bayt sifatida oladi. Interaktiv dasturlar (`vim`, `less`, parol so'rash) shu rejimdan foydalanadi va chiqishda eski rejimni tiklaydi."
  - q: "Skript `bash -c 'nonexistent'` va `bash -c '/etc/passwd'` ni ishga tushirdi. Exit kodlari qanday va farq nimada?"
    options:
      - "127: buyruq topilmadi; 126: fayl topildi, lekin bajarib bo'lmaydi"
      - "Ikkalasi ham 1: bash farqni kod bilan emas, faqat xabar matni bilan bildiradi"
      - "126: buyruq topilmadi; 127: fayl topildi, lekin ruxsat yo'q"
      - "Ikkalasi ham 2: bash ishga tushirolmagan buyruqni sintaksis xatosi deb biladi"
    answer: 0
    explain: "Bash'ning an'anaviy kodlari: 127 - buyruq topilmadi, 126 - topildi, lekin bajarib bo'lmaydi. Bu darsda real o'lchov ham shuni berdi: `command not found` uchun `kod=127`, `/etc/passwd` uchun `Permission denied` va `kod=126`. Skriptda `$?` ni tekshirib, 127 ni PATH muammosi, 126 ni ruxsat yoki fayl turi muammosi deb ajratish mumkin."
task:
  title: "Line discipline modeli"
  prompt: |
    `ldisc(input)` funksiyasini yozing. U terminalga (canonical mode, ECHO, ISIG yoqilgan) yozilgan belgilar ketma-ketligini oladi va qaytaradi:
    - `echo`: terminal ekranga qaytargan matn;
    - `lines`: dasturga (`read` orqali) yetkazilgan qatorlar;
    - `signals`: yaratilgan signallar;
    - `eof`: dastur `read` dan 0 oladimi;
    - `pending`: hali yetkazilmagan (Enter bosilmagan) matn.

    Qoidalar:
    - Oddiy belgi qator buferiga qo'shiladi va echo'ga yoziladi.
    - `\n` (Enter): echo'ga `\r\n` yoziladi (onlcr), qator `\n` bilan birga `lines` ga qo'shiladi, bufer bo'shatiladi.
    - `\x7f` (erase) yoki `\b`: bufer bo'sh bo'lmasa oxirgi belgi o'chadi va echo'ga `\b \b` yoziladi; bo'sh bo'lsa hech narsa.
    - `\x15` (Ctrl-U, kill): butun bufer o'chadi, har belgi uchun echo'ga `\b \b` yoziladi.
    - `\x03` (Ctrl-C), `\x1c` (Ctrl-\) va `\x1a` (Ctrl-Z) mos ravishda `SIGINT`, `SIGQUIT`, `SIGTSTP` yaratadi. Echo'ga `^C`, `^\`, `^Z` yoziladi (belgi kodiga 64 qo'shilgan harf), bufer tashlanadi.
    - `\x04` (Ctrl-D): bufer bo'sh bo'lmasa u qatorning oxirisiz `lines` ga o'tadi (Enter kutilmaydi); bo'sh bo'lsa `eof` true bo'ladi va keyingi belgilar qayta ishlanmaydi. Ctrl-D echo qilinmaydi.

    Starter raw rejimdagi terminalni modellaydi: har belgi darrov yetkaziladi, echo ham signal ham yo'q.
  lang: ts
  starter: |
    type Out = { echo: string; lines: string[]; signals: string[]; eof: boolean; pending: string };

    function ldisc(input: string): Out {
      const out: Out = { echo: "", lines: [], signals: [], eof: false, pending: "" };
      for (const ch of input) {
        // TODO: canonical rejim: echo, qator buferi, erase, kill, signal tugmalari va EOF.
        out.lines.push(ch);
      }
      return out;
    }

    console.log(ldisc("ls -l\n"));
    console.log(ldisc("sleep 9\x03"));
  solution: |
    type Out = { echo: string; lines: string[]; signals: string[]; eof: boolean; pending: string };

    const SIGNAL_KEYS: Record<string, string> = { "\x03": "SIGINT", "\x1c": "SIGQUIT", "\x1a": "SIGTSTP" };

    function ldisc(input: string): Out {
      const out: Out = { echo: "", lines: [], signals: [], eof: false, pending: "" };
      let buf = "";
      for (const ch of input) {
        if (ch in SIGNAL_KEYS) {
          out.signals.push(SIGNAL_KEYS[ch]);
          out.echo += "^" + String.fromCharCode(ch.charCodeAt(0) + 64);
          buf = "";
        } else if (ch === "\n") {
          out.echo += "\r\n";
          out.lines.push(buf + "\n");
          buf = "";
        } else if (ch === "\x7f" || ch === "\b") {
          if (buf.length > 0) {
            buf = buf.slice(0, -1);
            out.echo += "\b \b";
          }
        } else if (ch === "\x15") {
          out.echo += "\b \b".repeat(buf.length);
          buf = "";
        } else if (ch === "\x04") {
          if (buf.length > 0) {
            out.lines.push(buf);
            buf = "";
          } else {
            out.eof = true;
            break;
          }
        } else {
          buf += ch;
          out.echo += ch;
        }
      }
      out.pending = buf;
      return out;
    }

    console.log(ldisc("ls -l\n"));
    console.log(ldisc("sleep 9\x03"));
  solutionNotes: |
    - Kernel'dagi line discipline kiritishni qatorlarga yig'adi: `read` faqat Enter (yoki Ctrl-D) dan keyin qaytadi, shuning uchun `pending` qismi dasturga ko'rinmaydi. Bu `termios(3)` dagi ICANON rejimi: raw rejimda (starter) har belgi darrov yetadi.
    - Signal belgilari (`INTR`, `QUIT`, `SUSP`) faqat ISIG yoqilganda signal beradi va dasturga bayt sifatida yetmaydi. Ular echo'da `^C` ko'rinishida chiqadi (ECHOCTL): belgi kodiga 64 qo'shilsa shu harf chiqadi (`0x03 + 64 = "C"`).
    - Ctrl-D "qatorni yetkaz" ma'nosida: bufer bo'sh bo'lmasa u qatorning o'zi (`\n` siz) yetkaziladi; bo'sh bo'lsa `read` 0 qaytaradi (EOF). Shu sabab `cat` ga qator oxirida Ctrl-D ikki marta kerak bo'lishi mumkin.
    - Real kernel yana ko'p narsani qiladi (ICRNL, ECHOE, ECHOKE, VWERASE, uzun qatorlar chegarasi): mashq asosiy mexanizmni modellaydi.
  checklist:
    - "Oddiy qator: echo `\\r\\n` bilan tugaydi, qator `\\n` bilan yetkaziladi, `pending` bo'sh"
    - "Erase bufer bo'sh bo'lmasa oxirgi belgini o'chiradi va `\\b \\b` echo qiladi; bo'sh buferda hech narsa qilmaydi"
    - "Ctrl-U butun buferni o'chiradi, har belgi uchun `\\b \\b` echo qiladi"
    - "Ctrl-C, Ctrl-\\ va Ctrl-Z signal beradi, `^X` echo qiladi, buferni tashlaydi"
    - "Ctrl-D: bo'sh bo'lmagan buferni `\\n` siz yetkazadi, bo'sh bo'lsa `eof` true qiladi va to'xtaydi"
---

## Muammo

Uchta kuzatuv bir-biriga bog'liq emasdek ko'rinadi. Birinchisi: `ls` ekranda rangli, `ls | cat` esa rangsiz. Ikkinchisi: `sleep 100 | sleep 100` ni Ctrl-C bilan to'xtatsangiz, ikkalasi ham to'xtaydi, boshqa oynadagi `sleep` esa tegmaydi. Uchinchisi: `ssh host buyruq` buyrug'ida parol so'ragan dastur ishlamaydi, `ssh -t host buyruq` esa ishlaydi. Bularning hammasi bitta mexanizmning izlari: dastur terminalga ulanganmi yo'qmi, va kernel terminal ustida nima qiladi.

Foydalanuvchi uchun "terminal" va "shell" bitta narsa kabi tuyuladi. Aslida ular to'rt xil qatlam: klaviatura bilan ekranni ko'rsatadigan **terminal** (emulyator yoki `ssh` klienti), kernel'dagi **TTY** qurilmasi, uning ichidagi **line discipline** va foydalanuvchi buyrug'ini o'qib bajaradigan **shell** (oddiy jarayon). Production'da ular alohida muammo beradi: `docker exec` ning `-it` kaliti nima qiladi, nega skript CI'da boshqacha ishlaydi, nega `tmux` yoki `screen` ichida sessiya saqlanib qoladi. Bu darsda har qatlamni real buyruqlar bilan ochamiz va shell buyruqni qanday bajarishini Kernel modelida takrorlaymiz.

## Asosiy g'oya

### Terminal, TTY va PTY

Tarixan terminal fizik qurilma bo'lgan: klaviatura va ekran kabel orqali kompyuterga ulangan. Kernel'da u TTY drayveri sifatida modellangan va hozir ham shunday. Hozirgi "terminal" odatda dastur: terminal emulyatori yoki `ssh` klienti. Emulyatorni kernel'ga bog'lash uchun **PTY** (pseudoterminal) bor. `pty(7)` uni "ikki virtual character qurilma, ikki tomonlama kanal" deb ta'riflaydi: bir uchi **master**, ikkinchisi **slave**. Slave tomoni haqiqiy terminalday ko'rinadi, shuning uchun terminal kutadigan dastur uni ochib, master'ni ushlab turgan dastur tomonidan boshqarilishi mumkin: master'ga yozilgan hamma narsa slave'dagi jarayonga terminalda terilgandek keladi, slave'ga yozilgani esa master'dan o'qiladi.

```mermaid
flowchart LR
  U["Foydalanuvchi: klaviatura, ekran"] --> E["Terminal emulyatori yoki sshd"]
  E <--> M["PTY master: /dev/ptmx"]
  M <--> L["Kernel: line discipline (echo, qator, Ctrl-C)"]
  L <--> S["PTY slave: /dev/pts/N"]
  S --> SH["bash: fd 0, 1, 2 = /dev/pts/N"]
  SH --> C["ls, wc, vim: fd'lar meros"]
```

Master'ni `/dev/ptmx` ni ochish orqali olinadi (`posix_openpt(3)`), slave esa `/dev/pts/N` nomi bilan paydo bo'ladi. `sshd`, terminal emulyatorlari, `script`, `tmux`, `expect` hammasi shu mexanizm ustida ishlaydi (`pty(7)`, NOTES).

### Line discipline: kernel terminal uchun nima qiladi

Master va slave orasida kernel **line discipline** deb ataladigan qatlam turadi. U `termios(3)` bayroqlari bilan sozlanadi va uch ishni bajaradi. Birinchisi **qatorli kiritish** (ICANON, canonical mode): `read` Enter bosilgunicha qaytmaydi, Backspace va Ctrl-U (erase, kill) bufer ichida ishlaydi, Ctrl-D qatorni yetkazadi yoki qator bo'sh bo'lsa EOF beradi. Ikkinchisi **echo** (ECHO): yozilgan belgilar ekranga qaytariladi. Aynan shu sabab terminalda o'zingiz yozayotganingizni ko'rasiz: bu dasturning ishi emas. Uchinchisi **signal tugmalari** (ISIG): Ctrl-C (`INTR`), Ctrl-\ (`QUIT`), Ctrl-Z (`SUSP`) belgilari dasturga bayt bo'lib kelmaydi, signalga aylanadi. Chiqishda esa ONLCR `\n` ni `\r\n` ga o'giradi.

Dasturlar bu rejimni o'zgartira oladi. `vim` yoki `less` canonical rejimni, echo'ni va ISIG ni o'chirib "raw" rejimga o'tadi va har tugmani darrov oladi. Parol so'rovida faqat ECHO o'chadi. Real ko'rinish Misol bo'limida.

### Session, process group va controlling terminal

Terminal signalini kim oladi? `credentials(7)` bunga javob beradi. **Process group** (job) bir xil process group ID'ga ega jarayonlar to'plami; shell bitta buyruq yoki pipeline uchun yangi group yaratadi (`ls | wc` ning ikki jarayoni bitta group'da). **Session** process group'lar to'plami; yangi session `setsid(2)` bilan yaratiladi va session leader (yaratgan jarayon) bo'ladi. Session'ning **controlling terminal**'i bor: u session leader terminalni birinchi marta ochganda o'rnatiladi va bir terminal faqat bitta session'ga tegishli bo'la oladi.

Session'dagi group'lardan bittasi **foreground job**, qolganlari **background job**. Faqat foreground job terminaldan o'qiy oladi: background jarayon o'qishga urinsa SIGTTIN oladi va to'xtaydi (`TOSTOP` o'rnatilgan bo'lsa yozishda SIGTTOU). Signal tugmalari ham faqat foreground group'ga yuboriladi: shu sabab Ctrl-C bir terminaldagi hamma narsani emas, aynan joriy job'ni to'xtatadi. Bu mexanizm `fg`, `bg`, `jobs` va Ctrl-Z ning asosi (`bash-manual` job control bo'limi).

### Shell: oddiy jarayon va uning tsikli

Shell maxsus kernel qismi emas, oddiy dastur (`bash`, `sh`, `zsh`). U stdin'dan qator o'qiydi, tahlil qiladi (tokenlarga bo'ladi, kengaytirishlarni bajaradi: figurali qavslar, tilda, o'zgaruvchilar, buyruq almashtirish, nomlar andozasi) va bajaradi. Buyruq tashqi dastur bo'lsa, shell `fork` bilan bola yaratadi, bolada kerakli fayl deskriptorlarini tayyorlaydi (`dup2` bilan yo'naltirish va pipe), `exec` bilan dasturni yuklaydi va ota `wait` bilan tugashini kutadi, so'ng exit statusini `$?` ga yozadi. Pipeline `a | b` uchun shell `pipe` yaratadi, ikkita bola ochadi: birinchisining stdout'ini pipe yozish uchiga, ikkinchisining stdin'ini o'qish uchiga ulaydi, ikkalasini bitta process group'ga qo'yadi va ikkalasini ham kutadi.

Hamma buyruq ham jarayon emas: `cd`, `exit`, `export` kabi **builtin**'lar shell jarayonining o'zida bajariladi. Sabab oddiy: ish katalogi va muhit o'zgaruvchilari jarayonga xos holat. Bola katalogni o'zgartirsa, ota shell'ga ta'sir qilmaydi, shuning uchun `cd` bola jarayon bo'la olmaydi.

## Chuqurroq: PTY limitlari, isatty va exit status

**`isatty`.** Dastur o'z fd'si terminalmi, shuni `isatty(3)` bilan biladi (ichida terminal atributlarini o'qishga urinadi). Natija xatti-harakatni o'zgartiradi: `ls` faqat terminalda ranglaydi, `git` va `less` faqat terminalda pager ochadi, Python stdout'ni terminalda qatorli, pipe'da to'liq buferlaydi (shu sabab `python script.py | tee log` da chiqish kechikib keladi). `ssh -t`, `docker run -t` va `docker exec -t` aynan PTY ajratish uchun: usiz masofadagi dastur `isatty` dan `false` oladi.

**PTY resursi.** Har PTY slave bitta `/dev/pts/N` yozuvi, ularning umumiy soni kernel'da cheklangan: `pty(7)` bo'yicha limit `/proc/sys/kernel/pty/max`, hozirgi band soni `/proc/sys/kernel/pty/nr`. Terminal sessiya ko'p ochiladigan serverda (CI, ko'p `ssh -t`, `expect`) bu limit tugab, yangi sessiya ochilmay qolishi mumkin; shu holda `max` ni ko'tarish yoki ochiq PTY'larni yopish kerak.

**Exit status.** Shell `wait` natijasidan exit statusni oladi va `$?` ga yozadi. Tashqi dastur 0 qaytarsa muvaffaqiyat, aks holda xato; bash'da 127 buyruq topilmaganda, 126 fayl topilib bajarib bo'lmaganda. Signal bilan o'lgan jarayon uchun shell `128 + signal raqami` beradi (SIGINT bo'lsa 130). Pipeline'ning statusi oxirgi buyruqniki, agar `pipefail` o'rnatilmagan bo'lsa.

## Misol: pipeline, job control va line discipline

### Laboratoriya: shell `ls | wc` ni qanday bajaradi

Kernel modelida shell dasturini yozamiz. U `pipe` yaratadi, ikki bola ochadi, ularni bitta process group'ga qo'yadi (`setpgid`), `dup2` bilan pipe uchlarini 1 va 0 ga ulaydi, keraksiz uchlarni yopadi va `exec` bilan dasturlarni almashtiradi. Oxirida ota ikkala bolani `wait` qiladi. Ish dasturlari: `ls` uch qator yozadi, `wc` esa stdin'dan oxirigacha o'qib qatorlar sonini chiqaradi.

```os run
const k = new os.Kernel();
function* ls(sys) {
  yield sys.write(1, "a\nb\nc\n");
  return 0;
}
function* wc(sys) {
  let n = 0;
  for (;;) {
    const d = yield sys.read(0);
    if (d === "") break;
    n += d.split("\n").length - 1;
  }
  yield sys.write(1, n + "\n");
  return 0;
}
function* shell(sys) {
  const [r, w] = yield sys.pipe();
  const first = yield sys.fork(function* (s) {
    yield s.setpgid(0, 0);
    yield s.dup2(w, 1);
    yield s.close(r);
    yield s.close(w);
    yield s.exec(ls, ["ls"], "ls");
  });
  const second = yield sys.fork(function* (s) {
    yield s.setpgid(0, first);
    yield s.dup2(r, 0);
    yield s.close(r);
    yield s.close(w);
    yield s.exec(wc, ["wc", "-l"], "wc");
  });
  yield sys.close(r);
  yield sys.close(w);
  yield sys.wait();
  yield sys.wait();
  return 0;
}
k.spawn(shell, { name: "shell" });
k.run();
console.log(k.logs.filter((l) => /pipe\(\)|fork\(|setpgid|dup2|exec\(|wait\(\) =|<\.\.\. wait/.test(l)).join("\n"));
```

```text
3
[pid   2] pipe() = [3,4]
[pid   2] fork(fn) = 3
[pid   2] fork(fn) = 4
[pid   3] setpgid(0, 0) = 0
[pid   3] dup2(4, 1) = 1
[pid   4] setpgid(0, 3) = 0
[pid   4] dup2(3, 0) = 0
[pid   3] exec(ls, ["ls"], "ls") = 0
[pid   4] exec(wc, ["wc","-l"], "wc") = 0
[pid   2] <... wait resumed> = {"pid":3,"code":0}
[pid   2] <... wait resumed> = {"pid":4,"code":0}
[pid   1] <... wait resumed> = {"pid":2,"code":0}
[pid   1] wait() = -1 ECHILD
```

Chiqishning birinchi qatori `3`: `wc` uch qatorni sanadi. Shell (PID 2) `pipe()` bilan ikki fd (3 va 4) oldi, so'ng ikki marta `fork` qildi (PID 3 va 4). Birinchi bola `setpgid(0, 0)` bilan o'z group'ini yaratdi (group ID uning PID'iga teng), ikkinchisi `setpgid(0, 3)` bilan unga qo'shildi: ikkalasi bitta job. Birinchi bola `dup2(4, 1)` bilan stdout'ni pipe yozish uchiga, ikkinchisi `dup2(3, 0)` bilan stdin'ni o'qish uchiga ulab, `exec` qildi. `wc` EOF ni (bo'sh `read`) faqat barcha yozish uchlari yopilgandan keyin oladi: shuning uchun shell o'zining `r` va `w` nusxalarini ham yopadi (aks holda `wc` abadiy kutardi). Real `bash` aynan shu ketma-ketlikni bajaradi (quyida `strace` bilan ko'rsatilgan).

### Laboratoriya: Ctrl-C faqat foreground group'ga yetadi

Ikki job yaratamiz: foreground (ikki jarayon) va background (bitta). "Terminal" Ctrl-C bosilganini `kill(-pgid, SIGINT)` ko'rinishida foreground group'ga yuboradi, bunda manfiy raqam process group'ga murojaat qiladi.

```os run
const k = new os.Kernel();
function* job(sys) {
  yield sys.sleep(1000);
  return 0;
}
k.spawn(function* shell(sys) {
  yield sys.setsid();
  const spawnJob = function* (n: number) {
    let leader = 0;
    for (let i = 0; i < n; i++) {
      const pid = yield sys.fork(function* (s) {
        yield s.setpgid(0, leader);
        yield s.exec(job, ["job"], "job");
      });
      if (leader === 0) leader = pid;
      yield sys.setpgid(pid, leader);
    }
    return leader;
  };
  const fg = yield* spawnJob(2);
  const bg = yield* spawnJob(1);
  yield sys.sleep(1);
  yield sys.write(1, "foreground group=" + fg + ", background group=" + bg + "\n");
  yield sys.write(1, "terminal: Ctrl-C -> kill(-" + fg + ", SIGINT)\n");
  yield sys.kill(-fg, 2);
  for (let i = 0; i < 2; i++) {
    const r = yield sys.wait();
    yield sys.write(1, "wait: pid=" + r.pid + " signal=" + r.signal + "\n");
  }
  yield sys.write(1, "background job tirik: kill(" + bg + ", 0) = " + (yield sys.kill(bg, 0)) + "\n");
  yield sys.kill(-bg, 15);
  yield sys.wait();
  return 0;
}, { name: "shell" });
k.run();
```

```text
foreground group=3, background group=5
terminal: Ctrl-C -> kill(-3, SIGINT)
wait: pid=3 signal=2
wait: pid=4 signal=2
background job tirik: kill(5, 0) = 0
```

Shell avval `setsid()` bilan yangi session boshladi (u session leader), keyin ikkita job yaratdi. `kill(-3, SIGINT)` ikkala foreground jarayonga (PID 3 va 4) signal yetkazdi: `wait` ikkalasi ham `signal=2` (SIGINT) bilan tugaganini ko'rsatdi. Background jarayon (PID 5) tegilmadi: `kill(5, 0)` (signal yubormay mavjudligini tekshiradi) `0` qaytardi. Real terminalda bu ishni kernel'ning line discipline'i qiladi: Ctrl-C belgisi kelganda terminalning foreground process group'iga SIGINT yuboradi. Shuning uchun Ctrl-C hamma jarayonni emas, faqat joriy job'ni to'xtatadi.

### Real: PTY, session va echo

Avval terminal bor-yo'qligini ko'ramiz. Bu muhitning stdin'i `/dev/null`, shuning uchun `tty` terminal yo'qligini aytadi. `script` buyrug'i PTY yaratadi va buyruqni shu PTY ichida ishga tushiradi; `tr -d '\r'` PTY'ning qo'shgan `\r` belgilarini olib tashlaydi.

```bash
tty < /dev/null
script -qec 'tty; ps -o pid,ppid,pgid,sid,tpgid,tty,stat,comm; true' /dev/null | tr -d '\r'
```

```text
not a tty
/dev/pts/0
  PID  PPID  PGID   SID TPGID TT       STAT COMMAND
31204 31202 31204 31204 31204 pts/0    Ss+  bash
31206 31204 31204 31204 31204 pts/0    R+   ps
```

PTY slave `/dev/pts/0` bo'ldi. `bash` va uning bolasi `ps` bitta session'da (`SID` bir xil) va bitta process group'da (`PGID`). `bash` `PID = PGID = SID`, ya'ni session leader (`s` belgisi). `TPGID` terminalning foreground group'i va u `PGID` ga teng: `+` belgisi shuni bildiradi. Endi PTY'ning master tomonini o'zimiz ushlaymiz. Dastur `pty.fork()` bilan PTY va bola ochadi; bolada `cat` ishlaydi, ota master'ga yozadi va o'qiydi:

```python
import os, pty, time, signal, select

def read_all(fd, t=0.5):
    out = b""
    while select.select([fd], [], [], t)[0]:
        try:
            d = os.read(fd, 1024)
        except OSError:
            break
        if not d:
            break
        out += d
    return out

# 1) cat slave tomonda, biz master tomonda
pid, m = pty.fork()
if pid == 0:
    os.execvp("cat", ["cat"])
time.sleep(0.3)
os.write(m, b"salom\n")
print("master o'qidi:", repr(read_all(m)))
os.write(m, b"\x03")           # Ctrl-C
_, st = os.waitpid(pid, 0)
print("cat holati: signal", os.WTERMSIG(st) if os.WIFSIGNALED(st) else None, signal.Signals(os.WTERMSIG(st)).name)
os.close(m)

# 2) slave nomi va tty
pid, m = pty.fork()
if pid == 0:
    os.execvp("sh", ["sh", "-c", "tty; ps -o pid,pgid,sid,tty,comm -p $$"])
print(read_all(m, 0.5).decode().replace("\r\n", "\n").strip())
os.waitpid(pid, 0)
```

```bash
python3 /tmp/l06/p.py
```


```text
master o'qidi: b'salom\r\nsalom\r\n'
cat holati: signal 2 SIGINT
/dev/pts/0
  PID  PGID   SID TT       COMMAND
31278 31278 31278 pts/0    sh
```

Master'ga `salom\n` yozdik va ikki nusxa o'qidik: birinchisi line discipline'ning echo'si, ikkinchisi `cat` ning o'z chiqishi, ikkalasi ham `\r\n` bilan (onlcr). Keyin master'ga bitta `\x03` bayti yozildi va `cat` SIGINT bilan o'ldi: bu `pty(7)` da yozilgan xatti-harakat. `cat` uni bayt sifatida ko'rmadi, signalni kernel yaratdi. Ikkinchi qismda slave nomi yana `/dev/pts/0`: birinchi PTY yopilgach, uning raqami qayta ishlatildi. Bola `sh` `PID = PGID = SID` bo'lib chiqdi: `pty.fork()` bolani yangi session leader qilib, PTY slave'ni uning controlling terminal'iga aylantiradi.

Line discipline bayroqlarini `stty` ko'rsatadi. Oddiy holatda va `stty raw -echo` dan keyin (har ikki holat ham alohida PTY ichida, shuning uchun tashqi terminalga ta'sir qilmaydi):

```bash
script -qec 'stty -a' /dev/null | tr -d '\r' | tr ' ' '\n' | grep -E '^-?(icanon|isig|echo|opost|onlcr|icrnl)$' | tr '\n' ' '; echo
script -qec 'stty raw -echo; stty -a' /dev/null | tr -d '\r' | tr ' ' '\n' | grep -E '^-?(icanon|isig|echo|opost|onlcr|icrnl)$' | tr '\n' ' '; echo
```

```text
icrnl opost onlcr isig icanon echo 
-icrnl -opost onlcr -isig -icanon -echo 
```

Oddiy rejimda `icanon`, `echo`, `isig`, `onlcr` yoqilgan. Raw rejimda `-icanon -echo -isig -opost`: dastur har tugmani darrov va o'zgartirishsiz oladi, kernel echo qilmaydi, Ctrl-C signal bermaydi va chiqishda `\n` ni `\r\n` ga o'girmaydi (`onlcr` yozuvi qolgan, lekin `-opost` uni o'chirgan). `vim`, `less` va parol so'rovi shu bayroqlarni vaqtincha o'zgartiradi. Dastur terminalga yozayotganini `isatty` bilan biladi, uni `ls` misolida ko'ramiz:

```bash
ls --color=auto -d /etc | cat -v
script -qec 'ls --color=auto -d /etc' /dev/null | tr -d '\r' | cat -v
```

```text
/etc
^[[0m^[[01;34m/etc^[[0m
```

Pipe'ga yozilganda `ls` oddiy matn chiqardi. PTY'da esa rang kodlari (`ESC[01;34m` - qalin ko'k, `ESC[0m` - tiklash) qo'shildi: `cat -v` ESC belgisini `^[` deb ko'rsatadi. Xuddi shu `isatty` tekshiruvi `git` va `less` pager'ini, `grep --color=auto` ranglarini va Python'ning stdout buferlashini boshqaradi. Endi real `bash` ning `ls /etc | wc -l` ni bajarishi. `strace -f` bash'ning bolalarini ham kuzatadi, `-e trace=` faqat kerakli chaqiruvlarni qoldiradi:

```bash
strace -f -e trace=pipe2,clone,dup2,execve,wait4 -o /tmp/l06/sh.tr bash -c 'ls /etc | wc -l' > /dev/null
grep -v -E '^[0-9]+ (\+\+\+|---)' /tmp/l06/sh.tr
```

```text
31284 execve("/usr/bin/bash", ["bash", "-c", "ls /etc | wc -l"], 0x7ffd9c8f9e88 /* 221 vars */) = 0
31284 pipe2([3, 4], 0)                  = 0
31284 clone(child_stack=NULL, flags=CLONE_CHILD_CLEARTID|CLONE_CHILD_SETTID|SIGCHLD, child_tidptr=0x7f63b7215a10) = 31285
31284 clone(child_stack=NULL, flags=CLONE_CHILD_CLEARTID|CLONE_CHILD_SETTID|SIGCHLD, child_tidptr=0x7f63b7215a10) = 31286
31285 dup2(4, 1)                        = 1
31284 wait4(-1,  <unfinished ...>
31286 dup2(3, 0)                        = 0
31285 execve("/usr/bin/ls", ["ls", "/etc"], 0x56020473c550 /* 221 vars */) = 0
31286 execve("/usr/bin/wc", ["wc", "-l"], 0x56020473c550 /* 221 vars */) = 0
31284 <... wait4 resumed>[{WIFEXITED(s) && WEXITSTATUS(s) == 0}], 0, NULL) = 31285
31284 wait4(-1,  <unfinished ...>
31284 <... wait4 resumed>[{WIFEXITED(s) && WEXITSTATUS(s) == 0}], 0, NULL) = 31286
31284 wait4(-1, 0x7fff2f8987d0, WNOHANG, NULL) = -1 ECHILD (No child processes)
```

Bu laboratoriyadagi ketma-ketlikning aynan o'zi. `bash` (31284) `pipe2` bilan ikki fd (3 va 4) oldi, `clone` (glibc `fork` ni shu chaqiruv bilan bajaradi, 4-darsdagi nomlar farqi) ikki marta ishladi. Birinchi bola `dup2(4, 1)` bilan stdout'ni pipe'ga, ikkinchisi `dup2(3, 0)` bilan stdin'ni pipe'dan oladi, so'ng `execve` bilan `ls` va `wc` ga o'tadi. Ota `wait4` bilan har ikkala bolani kutadi va oxirgi `wait4` `ECHILD` qaytaradi: bola qolmadi. Bu yerda `setpgid` ko'rinmaydi, chunki `bash -c` interaktiv emas va job control yoqilmagan: interaktiv shell har pipeline uchun yangi process group yaratadi. Oxirida exit status va builtin'lar:

```bash
bash -c 'nonexistent-l06' 2>&1; echo "kod=$?"
bash -c '/etc/passwd' 2>&1; echo "kod=$?"
bash -c 'type cd echo ls'
bash -c 'x=a,b; echo {$x}'
```

```text
bash: line 1: nonexistent-l06: command not found
kod=127
bash: line 1: /etc/passwd: Permission denied
kod=126
cd is a shell builtin
echo is a shell builtin
ls is /usr/bin/ls
{a,b}
```

`command not found` uchun 127, topilgan lekin bajarib bo'lmaydigan fayl uchun 126. `type` `cd` va `echo` shell'ning builtin'i ekanini, `ls` esa tashqi dastur ekanini ko'rsatadi. Oxirgi qator kengaytirish tartibini ko'rsatadi: `{$x}` da figurali qavs kengaytirish o'zgaruvchini almashtirishdan oldin bajariladi, shuning uchun `{a,b}` ichidagi vergul endi qavs kengaytirishiga qatnashmaydi va natija so'zma-so'z chiqadi. Nihoyat, PTY resurslari:

```bash
cat /proc/sys/kernel/pty/max /proc/sys/kernel/pty/nr
ls -l /dev/ptmx
ls /dev/pts
```

```text
4096
0
crw-rw-rw- 1 root root 5, 2 Dec 15 18:16 /dev/ptmx
ptmx
```

Limit 4096 ta PTY, hozir 0 tasi band (bu so'rov chog'ida `script` ishlamayotgan edi). `/dev/ptmx` hamma yozishi mumkin bo'lgan character qurilma (major 5, minor 2), chunki istalgan jarayon yangi PTY ochishi kerak. `/dev/pts` da hozir faqat `ptmx` yozuvi bor: ochiq slave yo'q.

### Mashq: line discipline modeli

`ldisc` ni yozing: u kernel'ning terminal uchun qiladigan ishini modellaydi. Starter raw rejimni beradi: har belgi darhol yetkaziladi, echo ham signal ham yo'q.

```os run
type Out = { echo: string; lines: string[]; signals: string[]; eof: boolean; pending: string };

function ldisc(input: string): Out {
  const out: Out = { echo: "", lines: [], signals: [], eof: false, pending: "" };
  for (const ch of input) {
    // TODO: canonical rejim: echo, qator buferi, erase, kill, signal tugmalari va EOF.
    out.lines.push(ch);
  }
  return out;
}

console.log(ldisc("ls -l\n"));
console.log(ldisc("sleep 9\x03"));
```

```os test
const a = ldisc("salom\n");
check("oddiy qator: echo CR-NL bilan tugaydi, qator '\\n' bilan yetkaziladi", () => a.echo === "salom\r\n" && a.lines.join("|") === "salom\n" && a.pending === "");
const b = ldisc("abx\x7fc\n");
check("erase oxirgi belgini o'chiradi, echo '\\b \\b' beradi", () => b.lines.join("|") === "abc\n" && b.echo === "abx\b \bc\r\n");
const c = ldisc("xyz\x15ok\n");
check("Ctrl-U butun buferni o'chiradi (har belgi uchun '\\b \\b')", () => c.lines.join("|") === "ok\n" && c.echo === "xyz" + "\b \b".repeat(3) + "ok\r\n");
const d = ldisc("sleep 9\x03");
const e = ldisc("a\x1a\x1c");
check("Ctrl-C SIGINT beradi, '^C' echo qiladi, bufer tashlanadi; Ctrl-Z va Ctrl-\\ ham signal", () => d.signals.join() === "SIGINT" && d.echo === "sleep 9^C" && d.lines.length === 0 && d.pending === "" && e.signals.join() === "SIGTSTP,SIGQUIT" && e.echo === "a^Z^\\");
const f = ldisc("ab\x04\x04x");
const g = ldisc("ab\x04");
const h = ldisc("\x04x\n");
check("Ctrl-D: to'liqsiz qatorni yetkazadi, bo'sh buferda EOF; EOF'dan keyingisi qayta ishlanmaydi", () => f.lines.join("|") === "ab" && f.eof === true && f.pending === "" && g.eof === false && h.eof === true && h.lines.length === 0);
const i = ldisc("par\x7f\x7f\x7f\x7f");
const j = ldisc("hali tugamagan");
check("bo'sh buferda erase hech narsa qilmaydi; Enter bosilmagan matn 'pending' da qoladi", () => i.pending === "" && i.echo === "par\b \b\b \b\b \b" && j.pending === "hali tugamagan" && j.lines.length === 0);
```

Tuzatish uchun belgilarni birma-bir ko'rib chiqing: avval signal belgilarini, so'ng `\n`, erase, `\x15` va `\x04` ni ajrating, qolgan belgilarni buferga va echo'ga yozing. Tsikl oxirida buferda qolganini `pending` ga o'tkazing.

## Qachon qo'llamaslik kerak

- **Skriptda terminal bor deb faraz qilish.** `ssh host buyruq`, cron, CI, `docker exec` (`-t` siz): stdin va stdout terminal emas. `isatty` ga tayanadigan dasturlar rang, progress bar va pager'ni o'chiradi yoki, aksincha, parol so'rab osilib qoladi. Skript uchun dasturning terminalsiz rejimini (`--no-color`, `--yes`, `--batch`) aniq ko'rsating.
- **Hamma narsa uchun `-t` berish.** `ssh -t` yoki `docker exec -t` stdout va stderr'ni birlashtiradi, `\n` ni `\r\n` ga o'giradi va chiqishni pipe orqali qayta ishlashni buzadi (`\r` qoladi). Interaktiv ish uchun `-t`, mashina uchun uni berma.
- **Uzoq ishni terminalga bog'lab qoldirish.** Foreground job controlling terminal'ga bog'liq: SSH uzilsa terminal yopiladi va job signal (SIGHUP) olishi mumkin. Uzoq ish uchun `tmux`, `screen`, `systemd-run` yoki `nohup` ishlating, shu holatda sessiya terminaldan ajraladi.
- **Shell skriptini "dasturlash tili" deb bilish.** Shell jarayon yaratish va fayl yo'naltirish uchun ajoyib, murakkab ma'lumot tuzilmalari va xatolarni boshqarish uchun yomon. Bir necha yuz qatordan oshsa va massivlar, JSON, parallellik kerak bo'lsa, Python yoki Go qulayroq.
- **`$?` ni keyingi buyruqdan keyin tekshirish.** Har buyruq `$?` ni qayta yozadi: `cmd; echo "x"; if [ $? ... ]` da tekshirilayotgani `echo` ning statusi. Natijani darrov `rc=$?` ga saqlang yoki `if cmd; then` shaklini ishlating.

## Production'da

- **Terminal bormi:** `tty` (yo'lni yoki `not a tty` ni beradi), `[ -t 1 ]` skriptda stdout terminalmi. `ps -o pid,tty,stat,comm` da `?` jarayonning controlling terminal'i yo'qligini bildiradi (daemon).
- **`ssh` va `docker`:** interaktiv ish uchun `ssh -t`, `docker exec -it` / `docker run -it`; pipe yoki skript uchun `-t` siz. `-i` stdin'ni ochiq qoldiradi, `-t` PTY ajratadi: ikkalasi bir-biriga bog'liq emas.
- **Sessiyani saqlash:** `tmux` / `screen` o'z PTY'ini ushlab turadi, SSH uzilsa ham ichidagi dastur ishlashda davom etadi. Bir xil natija uchun `nohup buyruq &` (SIGHUP'ni e'tiborsiz qoldiradi) yoki `setsid buyruq` (yangi session, controlling terminal yo'q).
- **Ctrl-C ishlamasa:** dastur SIGINT'ni ushlab olgan bo'lishi mumkin yoki raw rejimda (`stty sane` terminalni oddiy holatga qaytaradi). Boshqa terminaldan `kill -TERM -<pgid>` bilan butun group'ni to'xtatish mumkin.
- **PTY yetishmasa:** `cat /proc/sys/kernel/pty/nr` va `max`; ko'p `ssh -t` yoki `expect` ishlatadigan CI'da `nr` `max` ga yaqinlashsa, sessiyalarni yoping yoki `sysctl kernel.pty.max` ni oshiring.
- **Exit status:** skriptda `set -e`, `set -o pipefail`, `$?` ni darrov saqlash; 126 va 127 PATH va ruxsat muammosini ajratadi, 128+N signal bilan o'lganini bildiradi (130 - SIGINT, 137 - SIGKILL, 143 - SIGTERM).

## Xulosa

- Terminal bu foydalanuvchi tomoni (emulyator yoki `ssh`), TTY kernel qurilmasi, PTY ularni dasturiy bog'laydigan master va slave jufti (`/dev/ptmx` va `/dev/pts/N`). Shell shu slave'ni stdin, stdout, stderr qilib oladigan oddiy jarayon.
- Line discipline master va slave orasida: qatorli kiritish (ICANON), echo (ECHO), signal tugmalari (ISIG), `\n` ni `\r\n` ga o'girish (ONLCR). Dastur rejimni o'zgartira oladi: `vim` va `less` raw rejimga o'tadi.
- Session, process group va controlling terminal job control asosi: Ctrl-C faqat foreground process group'ga SIGINT beradi; background jarayon o'qiy olmaydi (SIGTTIN). `isatty` dastur terminalda ishlayotganini biladi va rang, pager, buferlashni shunga qarab tanlaydi.
- Shell tashqi buyruq uchun `fork`, kerakli `dup2` va `pipe`, `exec`, `wait` tsiklini bajaradi: laboratoriya modeli va real `strace` bir xil ketma-ketlikni ko'rsatdi. `cd` kabi buyruqlar shell holatini o'zgartirgani uchun builtin.
- `127` buyruq topilmadi, `126` bajarib bo'lmadi, `128+N` signal bilan o'ldi. Skriptda `$?` ni darrov saqlang, terminal bor deb faraz qilmang, `-t` ni faqat interaktiv ish uchun ishlating.
