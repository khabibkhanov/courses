---
n: 22
slug: session
title: "Session, process group va controlling terminal"
summary: "Jarayonlar bir-biridan alohida emas: ular process group'larga, group'lar session'larga, session esa controlling terminal'ga bog'lanadi. Dars shell job control'ning kernel asosini ko'rsatadi: nega Ctrl+C butun pipeline'ni to'xtatadi, fon jarayon terminaldan o'qiganda nega T holatiga o'tadi, nega SSH uzilganda jarayon SIGHUP bilan o'ladi va setsid, nohup hamda double fork buni qanday hal qiladi. Real mashinada pty ichida pipeline guruhi, SIGTTIN, SIGHUP va setsid o'lchanadi, Node.js'da detached spawn tekshiriladi. Laboratoriyada guruhga signal yuborish va setsid qoidalari modellanadi, mashqda daemonize yoziladi."
duration: 55
sources:
  - id: man-setsid
    note: "setsid(2): yangi session, uning lideri va yangi process group; process group lideri bo'lsa EPERM"
  - id: man-setpgid
    note: "setpgid(2): jarayonni guruhga o'tkazish qoidalari va EACCES, EPERM, ESRCH xatolari"
  - id: man-credentials
    note: "'Process group ID and session ID' bo'limi: guruh, session, controlling terminal, foreground va background job, SIGTTIN"
  - id: tlpi
    note: "Kerrisk kitobining process group, session va job control hamda daemon yaratish boblari: dars shu g'oyalarning real tajribasi"
quiz:
  - q: "Interaktiv shell'da `sleep 100 | sleep 200 &` ishga tushirildi. Ikkala `sleep` haqida nima to'g'ri?"
    options:
      - "Ikkalasi ham interaktiv shell bilan bitta process group'da"
      - "Har biri alohida process group'da va o'z guruhining lideri"
      - "Ikkalasi bitta yangi process group'da, session esa shell'niki"
      - "Ikkalasi yangi session'da, birinchi `sleep` session lideri"
    answer: 2
    explain: "man credentials: shell har buyruq yoki pipeline uchun yangi process group yaratadi, guruh ichida PGID = lider PID. Real tajribada ikki `sleep` PGID 21294 (birinchisining PID'i), SID esa shell'ning 21293 qoldi. Yangi session faqat `setsid` bilan ochiladi."
  - q: "Foreground'da ishlayotgan pipeline'da Ctrl+C bosildi. Signal kimga yetadi?"
    options:
      - "Pipeline'ning birinchi jarayoniga, qolganlari SIGPIPE oladi"
      - "Foreground process group'dagi hamma jarayonga"
      - "Session'dagi hamma jarayonga, shu jumladan fon job'larga"
      - "Shell'ga, u esa pipeline jarayonlarini o'zi o'ldiradi"
    answer: 1
    explain: "man credentials: interrupt tugmasi bosilsa, signal foreground job'dagi jarayonlarga yuboriladi. Modelda ham `kill(-pgid, SIGINT)` guruhning ikkala a'zosini o'ldirdi, shell guruhidagi fon `cmd-bg` esa tirik qoldi."
  - q: "Fon jarayon `cat` terminaldan o'qishga urindi. `ps` da uning holati nima bo'ladi va nima uchun?"
    options:
      - "`R`: fon job ham terminaldan foreground bilan navbatlashib o'qiydi"
      - "`Z`: kernel ruxsatsiz o'qigan jarayonni SIGKILL bilan o'ldiradi"
      - "`D`: terminal bo'shashini uzilmaydigan uyquda kutib turadi"
      - "`T`: kernel fon guruhga SIGTTIN yuboradi va u to'xtaydi"
    answer: 3
    explain: "Terminaldan faqat foreground job o'qiy oladi; fon job o'qisa, uning guruhiga SIGTTIN keladi va u to'xtatiladi (man credentials). Real tajribada `cat` holati `T`, WCHAN `do_signal_stop`, TPGID boshqa guruhning raqami edi."
  - q: "SSH ulanishi uzildi, `node server.js &` bilan ishga tushirilgan servis tugadi. Eng to'g'ri tushuntirish qaysi?"
    options:
      - "Terminal yopilgach SIGHUP tarqaladi, uning default harakati tugatish"
      - "Node.js SSH tarmoq socket'ini meros olgan, socket yopilgach event loop tugaydi"
      - "Fon jarayonga SIGHUP bormaydi: uni xotira bo'shatayotgan OOM killer o'ldirgan"
      - "Kernel uzilgan session'dagi hamma jarayonga ushlab bo'lmas SIGKILL yuboradi"
    answer: 0
    explain: "signal(7): SIGHUP - controlling terminal'da hangup yoki controlling jarayon o'limi, default harakati Term. Tajribada pty'ning master tomoni yopilganda session lideri `sleep` signal 1 bilan o'ldi, SIGHUP'ni e'tiborsiz qoldirgani esa tirik qoldi (`nohup` shuni qiladi). Yechimlar: `nohup`, `setsid`, tmux yoki systemd."
  - q: "`setsid` chaqirgan jarayon `ps` da qanday ko'rinadi?"
    options:
      - "TT `?`, SID va PGID o'z PID'iga teng, STAT'da `s` belgisi"
      - "SID eskicha qoladi, faqat PGID o'z PID'iga teng bo'ladi"
      - "TT'da yangi `pts` raqami, SID esa o'sha `pts` niki"
      - "PPID 1 bo'ladi, SID va PGID esa eskicha qoladi"
    answer: 0
    explain: "man setsid: yangi session'ning ID'si chaqiruvchi PID'iga teng, u yangi guruhning ham lideri va yangi session'ning controlling terminal'i yo'q. Real tajribada `setsid -f sleep` qatorida PID=PGID=SID=14224 va TT `?`, STAT `Ss`. PPID 1 bo'lgani `-f` (fork) ning natijasi, `setsid`ning emas."
  - q: "Daemon yaratishda `setsid` dan keyin yana bir marta `fork` qilinadi (double fork). Ikkinchi fork nima uchun kerak?"
    options:
      - "Daemon PID'i kichikroq va barqaror bo'lishi uchun"
      - "Oraliq zombie yaratib, init'ni daemon'dan xabardor qilish uchun"
      - "Daemon session lideri bo'lmasin, shunda terminalni qayta ololmaydi"
      - "Bitta `fork` dan keyin `setsid` ishlamaydi: lider bola kerak"
    answer: 2
    explain: "man credentials: controlling terminal session lideri terminal ochganda o'rnatiladi (`O_NOCTTY` berilmasa). `setsid` chaqirgan jarayon lider bo'ladi; uning bolasi esa lider emas (modelda `sid != pid`), shuning uchun terminalni tasodifan olmaydi. `setsid` aksincha, guruh lideri bo'lmagan jarayonda ishlaydi, bu uchun birinchi fork kerak."
task:
  title: "Daemonize"
  prompt: |
    `daemonize(s, app)` generator'ini to'ldiring. U launcher jarayoni ichida chaqiriladi (`yield* daemonize(ls, app)`) va `app` ni klassik usulda daemon qiladi:

    1. Oraliq bola `fork` qiling.
    2. Oraliq bolada `setsid()` chaqiring: yangi session ochiladi.
    3. Oraliq bola `app` ni `"daemon"` nomi bilan `fork` qilsin va tugasin. Shunda daemon session lideri emas, uning ota'si esa yo'q bo'ladi.
    4. Launcher oraliq bolani `waitpid` bilan yig'sin: launcher'da zombie qolmasin.

    Testlar daemon'ning session'ini, lider emasligini, orphan sifatida PID 1 ga o'tishini va launcher'da zombie qolmasligini tekshiradi.
  lang: ts
  starter: |
    // Klassik daemon: ikki marta fork + setsid. Chaqiruvchi (launcher) daemon ishga tushgach davom etadi.
    type Prog = (s: any) => Generator<any, any, any>;

    function* daemonize(s: any, app: Prog): Generator<any, any, any> {
      // TODO 1: oraliq bola yarating (fork)
      // TODO 2: oraliq bolada setsid() chaqiring, keyin app'ni "daemon" nomi bilan fork qiling va oraliq bola tugasin
      // TODO 3: launcher oraliq bolani kutib yig'sin (zombie qolmasin)
      yield s.fork(app, "daemon");
    }

    const k = new os.Kernel({ init: false });
    k.spawn(function* (s: any) {
      const l: number = yield s.fork(function* (ls: any) {
        yield* daemonize(ls, function* (ds: any) {
          yield ds.sleep(5);
          console.log("daemon: sid =", yield ds.getsid(), " pid =", yield ds.getpid(), " ppid =", yield ds.getppid());
        });
        return 0;
      }, "launcher");
      for (;;) { if ((yield s.wait()) === -1) break; }
      return 0;
    }, { name: "init" });
    k.run();
  solution: |
    // Klassik daemon: ikki marta fork + setsid. Chaqiruvchi (launcher) daemon ishga tushgach davom etadi.
    type Prog = (s: any) => Generator<any, any, any>;

    function* daemonize(s: any, app: Prog): Generator<any, any, any> {
      const mid: number = yield s.fork(function* (m: any) {
        yield m.setsid();                 // yangi session: controlling terminal'dan ajraladi
        yield m.fork(app, "daemon");      // ikkinchi fork: daemon session lideri bo'lmaydi
        return 0;                         // oraliq bola tugaydi, daemon orphan bo'lib init'ga o'tadi
      }, "mid");
      yield s.waitpid(mid);               // oraliq bolani yig'amiz: zombie qolmaydi
    }

    const k = new os.Kernel({ init: false });
    k.spawn(function* (s: any) {
      const l: number = yield s.fork(function* (ls: any) {
        yield* daemonize(ls, function* (ds: any) {
          yield ds.sleep(5);
          console.log("daemon: sid =", yield ds.getsid(), " pid =", yield ds.getpid(), " ppid =", yield ds.getppid());
        });
        return 0;
      }, "launcher");
      for (;;) { if ((yield s.wait()) === -1) break; }
      return 0;
    }, { name: "init" });
    k.run();
  solutionNotes: |
    - `setsid()` oraliq bolada chaqiriladi, chunki u guruh lideri emas (PGID ota'niki). Launcher'ning o'zi shell guruhining lideri bo'lishi mumkin va `setsid` unda EPERM beradi.
    - Daemon oraliq bolaning farzandi: u session'ga kiradi, lekin lider emas (`sid != pid`) va guruhi oraliq bolaning guruhi (`pgid === sid`).
    - Oraliq bola tugagach daemon orphan bo'ladi va PID 1 ga o'tadi (20-dars); `waitpid(mid)` esa launcher'da zombie qoldirmaydi.
    - Starter oddiy `fork` qiladi: daemon launcher'ning session'ida qoladi va oraliq bola yo'q, shuning uchun testlardan yiqiladi.
    - Haqiqiy daemon yana `chdir("/")`, `umask(0)` va fd 0,1,2 ni `/dev/null` ga qayta yo'naltiradi; model bu qismlarni qamramaydi.
  checklist:
    - "Oraliq bola `setsid()` chaqiradi"
    - "Daemon ikkinchi `fork` bilan yaratiladi va lider emas"
    - "Oraliq bola daemon'ni yaratgach tugaydi"
    - "Launcher oraliq bolani `waitpid` bilan yig'adi"
---

## Muammo

Siz SSH orqali serverga ulanib, `node server.js &` bilan servisni fonga yubordingiz va laptop'ni yopdingiz. Ertasiga servis o'lik: SSH uzilishi bilan u ham tugagan. `nohup` qo'shsangiz tirik qoladi, lekin nega? Ikkinchi sahna: terminalda `cat | grep x` ishlayapti, Ctrl+C bosdingiz va ikkala dastur birdan to'xtadi, vaholanki Ctrl+C aslida bitta jarayonga emas, terminalga ishlaydi. Uchinchisi: fonga yuborilgan `python script.py` terminaldan input so'rab, "Stopped (tty input)" bilan jim qotib qoldi.

Uchalasining ildizi bitta: Unix jarayonlarni faqat ota-bola daraxtiga emas, yana ikki darajali guruhlash tizimiga ham joylaydi: process group, session va ularga bog'liq controlling terminal. Bu mexanizm shell'ning job control'i uchun yaratilgan va daemon'lar, konteynerlar, `systemd`, tmux hamda `child_process.spawn({detached: true})` ostida hozir ham ishlaydi. Bu darsda hamma narsani real mashinada (pty ichida) o'lchaymiz, so'ng modelda guruhga signal yuborishni va daemon yaratishni takrorlaymiz.

## Asosiy g'oya

### Process group va session

`man 7 credentials` ikki ID ni ta'riflaydi. **Process group** (PGID) - bir xil guruh ID'siga ega jarayonlar to'plami; uni "job" ham deyishadi. Shell har buyruq yoki pipeline uchun yangi guruh yaratadi: `ls | wc` ning ikki jarayoni bitta guruhga tushadi. PID'i guruh ID'siga teng jarayon guruh **lideri**. **Session** (SID) - bir xil session ID'li jarayonlar to'plami; guruhning hamma a'zosi bir session'da bo'ladi, shuning uchun session va guruhlar qat'iy ikki darajali iyerarxiya hosil qiladi.

Yangi session `setsid(2)` bilan ochiladi: chaqiruvchi session'ning **lideri** bo'ladi, session ID'i uning PID'iga teng, shuningdek u yangi process group'ning ham yagona a'zosi va lideri bo'ladi. `fork` ota'ning PGID va SID'ini meros qiladi, `execve` ularni saqlaydi. `ps` da buni `-o pid,ppid,pgid,sid` bilan ko'rasiz, `ps` ning STAT ustunidagi `s` belgisi "session leader" degani.

Bu ID'lar jarayon darajasidagi atribut: `man pthreads` ko'ra bitta jarayonning hamma thread'lari PGID va SID'ni ulashadi (21-dars).

### Controlling terminal va foreground job

Session'dagi hamma jarayon bitta **controlling terminal**'ni ulashadi. U session lideri terminalni ochganda o'rnatiladi (`O_NOCTTY` berilmasa), va terminal bir vaqtda faqat bitta session'ning controlling terminal'i bo'la oladi. Yangi `setsid` qilingan session'da controlling terminal yo'q (`man setsid`). Session ichida bitta job **foreground**, qolganlari **background**.

Terminalning ikki qoidasi hamma narsani belgilaydi (`man credentials`):

- Terminaldan faqat foreground job o'qiy oladi. Fon job o'qishga urinsa, uning guruhiga `SIGTTIN` yuboriladi va guruh to'xtatiladi. Terminal `TOSTOP` rejimida bo'lsa, fon job yozganda ham `SIGTTOU` keladi.
- Signal beruvchi tugmalar (Ctrl+C, Ctrl+Z) bosilganda signal terminalning foreground job'idagi **hamma** jarayonlarga yuboriladi.

Shu sabab Ctrl+C butun pipeline'ni to'xtatadi: u guruhga yuboriladigan signal, bitta PID'ga emas. `kill(2)` ham xuddi shunday ishlaydi: manfiy PID (`kill(-pgid, sig)`, shell'da `kill -- -PGID`) butun guruhga signal yuboradi.

### SIGHUP: terminal yo'qolganda

Terminal yo'q bo'lganda (SSH uzildi, terminal oynasi yopildi) kernel session lideriga `SIGHUP` yuboradi. `man 7 signal` uni "controlling terminal'da hangup yoki controlling jarayon o'limi" deb ataydi va default harakati `Term`: jarayon tugaydi. Shell odatda SIGHUP'ni oladi va o'z job'lariga uzatadi, shuning uchun `&` bilan fonga yuborilgan jarayon ham o'ladi. `&` jarayonni terminaldan ajratmaydi, faqat foreground qilmaydi.

Terminaldan ajralishning uch yo'li bor. Birinchisi, SIGHUP'ni e'tiborsiz qoldirish (`nohup`): 18-darsda ko'rdik, `exec` signal disposition'ni saqlaydi, "ignore" ham saqlanadi. Ikkinchisi, `setsid`: yangi session'da controlling terminal umuman yo'q, shuning uchun terminal hech qachon SIGHUP yubormaydi. Uchinchisi, jarayonni tmux, `systemd` yoki konteyner ichida boshqa session'da ishga tushirish.

## Chuqurroq: job control, setpgid poygasi va daemon

### Shell job control qanday ishlaydi

Interaktiv shell har pipeline uchun: `fork` qiladi, bola `setpgid(0, 0)` bilan yangi guruh ochadi (o'zi lider), keyingi bolalar `setpgid(0, lider_pid)` bilan unga qo'shiladi, so'ng shell terminalni shu guruhga beradi (foreground qiladi). Terminal bergan guruh `ps` da `TPGID` ustunida ko'rinadi: bu terminaldagi foreground guruhning ID'si. Ctrl+Z bosilsa, guruh `SIGTSTP` bilan to'xtaydi va shell terminalni o'ziga qaytaradi, `fg` esa uni qayta foreground qiladi va `SIGCONT` yuboradi.

Poyga haqida bitta nozik joy bor: shell va bola `setpgid` ni *ikkalasi ham* chaqiradi. Shell bolaga signal yuborishdan oldin guruh tayyor bo'lishi kerak, bola esa `exec` dan oldin o'zini o'zgartirishi kerak. `man setpgid` ota'ga bola `execve` qilgandan keyin uning guruhini o'zgartirishni taqiqlaydi (`EACCES`), shuning uchun faqat ota'ga tayanib bo'lmaydi. Ikkala tomon chaqirsa, qaysi biri birinchi kelishidan qat'i nazar natija bir xil. Boshqa xatolar: `EPERM` - boshqa session'dagi guruhga o'tkazish yoki session lider'ini ko'chirish, `ESRCH` - bunday jarayon yo'q.

### Daemon: setsid va double fork

Klassik daemon terminaldan ajralishi kerak. `setsid` chaqiruvchining guruh lideri bo'lmasligini talab qiladi (aks holda `EPERM`): shell'dan to'g'ridan-to'g'ri ishga tushgan jarayon ko'pincha o'z guruhining lideri bo'ladi, shuning uchun avval `fork`, bola esa lider emas (PGID ota'niki), unda `setsid` ishlaydi. Keyin yana bir `fork`: `setsid` chaqirgan jarayon session lideri, session lideri esa terminal ochsa uni controlling terminal qilib olishi mumkin. Ikkinchi fork'ning bolasi lider emas, shuning uchun terminalni tasodifan qayta egallay olmaydi. Oraliq jarayon tugaydi, daemon orphan bo'lib PID 1 ga o'tadi (20-dars) va uni init yig'adi.

Zamonaviy `systemd` bunga muhtoj emas: u servisni o'zi alohida session va cgroup'da ishga tushiradi. Lekin double fork hali ham ko'p eski daemon'larda uchraydi, `setsid` buyrug'i va Node.js'ning `detached` opsiyasi shu mexanizmning ustiga qurilgan.

## Misol: guruh, session va terminalni kuzatish

### Real: pipeline guruhi va guruhga signal

Terminal kerak bo'lgani uchun `script` yordamida pty ochamiz (u ostida controlling terminal bor). Skriptda `set -m` job control'ni yoqadi. Pipeline `sleep 33 | sleep 34` fonga ketadi, `ps -s $$` session'ning hamma jarayonini chiqaradi, so'ng `kill -TERM -- -PGID` butun guruhga signal yuboradi.

```bash
cd /tmp/l22 && cat l22-job.sh
script -qec "bash --norc --noprofile l22-job.sh" /dev/null | tr -d '\r'
```

```text
set -m
sleep 33 | sleep 34 &
sleep 0.5
echo "--- sessiya:"
ps -o pid,ppid,pgid,sid,tpgid,tty,stat,comm -s $$
PG=$(ps -o pgid= -p $! | tr -d ' ')
kill -TERM -- -$PG
sleep 0.5
echo "--- kill -TERM -- -$PG dan keyin:"
pgrep -g $PG -a || echo "(guruhda jarayon qolmadi)"
--- sessiya:
  PID  PPID  PGID   SID TPGID TT       STAT COMMAND
21293 21291 21293 21293 21418 pts/0    Ss   bash
21294 21293 21294 21293 21418 pts/0    S    sleep
21295 21293 21294 21293 21418 pts/0    S    sleep
21418 21293 21418 21293 21418 pts/0    R+   ps
[1]+  Terminated              sleep 33 | sleep 34
--- kill -TERM -- -21294 dan keyin:
(guruhda jarayon qolmadi)
```

Jadvaldan: `bash` session lideri (PID = PGID = SID = 21293, STAT'da `s`). Pipeline'ning ikki `sleep`'i shell guruhidan chiqib, o'z guruhini oldi: PGID 21294 (birinchi `sleep` PID'i), ikkinchisi unga qo'shilgan, SID esa hamma uchun 21293. Hamma bir terminalda (`pts/0`). `TPGID` 21418: terminalning foreground guruhi `ps` o'zining guruhi, pipeline fon guruhi. `kill -TERM -- -21294` ikkala `sleep`'ni bir chaqiruvda yo'q qildi: guruhda hech kim qolmadi.

### Real: fon jarayon terminaldan o'qiganda

Endi `cat` ni fonda ishga tushiramiz: uning stdin'i terminal.

```bash
cd /tmp/l22 && cat l22-ttin.sh
script -qec "bash --norc --noprofile l22-ttin.sh" /dev/null | tr -d '\r'
```

```text
set -m
cat > /dev/null &
sleep 1
ps -o pid,pgid,tpgid,stat,wchan:20,comm -s $$
kill -KILL %1
  PID  PGID TPGID STAT WCHAN                COMMAND
21463 21463 21500 Ss   do_wait              bash
21464 21464 21500 T    do_signal_stop       cat
21500 21500 21500 R+   -                    ps
```

`cat` o'z guruhida (PGID 21464), foreground esa boshqa guruh (TPGID 21500). U terminaldan o'qishga urindi, kernel unga `SIGTTIN` yubordi va u `T` holatida `do_signal_stop` da turibdi (19-dars: to'xtatilgan jarayon). Hech narsa o'ldirilmadi, jarayon shunchaki o'qiy olmaydi: `fg` qilinsa davom etadi.

### Real: terminal uzilganda SIGHUP

`pty.fork()` yangi session ochadi va slave tomonni controlling terminal qiladi, bola esa session lideri bo'ladi. Master tomonni yopish terminalni uzishga teng. Ikki holat: oddiy `sleep` va SIGHUP'ni oldindan e'tiborsiz qoldirib `exec` qilingan `sleep` (`nohup` aynan shunday ishlaydi).

```python
import os, pty, signal, time
def run(ignore_hup):
    pid, master = pty.fork()
    if pid == 0:
        if ignore_hup:
            signal.signal(signal.SIGHUP, signal.SIG_IGN)
        os.execvp("sleep", ["sleep", "5"])
    time.sleep(0.3)
    os.close(master)            # terminal "yopildi"
    time.sleep(0.3)
    done, status = os.waitpid(pid, os.WNOHANG)
    if done:
        print("SIGHUP ignore=%s: tugadi, signal=%d" % (ignore_hup, os.WTERMSIG(status)))
    else:
        print("SIGHUP ignore=%s: tirik" % ignore_hup)
        os.kill(pid, signal.SIGKILL); os.waitpid(pid, 0)
run(False)
run(True)
```

```bash
python3 /tmp/l22/l22-hup.py
```

```text
SIGHUP ignore=False: tugadi, signal=1
SIGHUP ignore=True: tirik
```

Birinchi holatda `sleep` signal 1 (SIGHUP) bilan o'ldi: kernel terminal uzilganini session lideriga SIGHUP bilan bildirdi, default harakat `Term`. Ikkinchisida u SIGHUP'ni e'tiborsiz qoldirgani uchun tirik qoldi. Bu `nohup` ning to'liq sirri.

### Real: setsid va Node.js detached

`setsid -f` buyrug'i session'ni almashtiradi (`-f` o'zi fork qiladi). Jarayon darhol alohida session lideri bo'ladi:

```bash
setsid -f sleep 3022; sleep 0.5
ps -o pid,ppid,pgid,sid,tty,stat,args -p $(pgrep -f "^sleep 3022")
pkill -f "^sleep 3022"
```

```text
  PID  PPID  PGID   SID TT       STAT COMMAND
14224     1 14224 14224 ?        Ss   sleep 3022
```

PID, PGID va SID bir xil (14224): jarayon o'z session'ining va guruhining lideri. TT `?`: controlling terminal yo'q. PPID 1: `-f` fork qilib ota'ni chiqarib yubordi, bola orphan bo'lib PID 1 ga o'tdi.

Node.js'da bu `detached: true`. Ikki bola: oddiy va detached.

```js
const { spawn, execSync } = require("child_process");
const norm = spawn("sleep", ["3023"], { stdio: "ignore" });
const det = spawn("sleep", ["3024"], { stdio: "ignore", detached: true });
setTimeout(() => {
  console.log(execSync(`ps -o pid,ppid,pgid,sid,tty,stat,args -p ${norm.pid},${det.pid}`).toString().trimEnd());
  console.log("node: pid", process.pid, "pgid/sid:", execSync(`ps -o pgid=,sid= -p ${process.pid}`).toString().trim());
  norm.kill(); det.kill();
}, 300);
```

```bash
node /tmp/l22/l22-det.js
```

```text
  PID  PPID  PGID   SID TT       STAT COMMAND
20521 20513 20513 20511 ?        S    sleep 3023
20522 20513 20522 20522 ?        Ss   sleep 3024
node: pid 20513 pgid/sid: 20513 20511
```

Oddiy bola Node.js'ning guruhida va session'ida qoldi (PGID 20513, SID 20511). `detached` bola esa PGID = SID = o'z PID'i 20522 oldi va `Ss` holatida: Node.js uni `setsid` bilan yangi session lideri qildi. Endi Node.js'ga yuborilgan Ctrl+C yoki uning guruhiga signal bu bolaga yetmaydi. Uni boshqarish uchun `child.kill()` yoki alohida `process.kill(-child.pid)` (butun guruh) kerak. (Bu mashinada tty yo'q, shuning uchun TT `?` hamma qatorda.)

### Model: guruhga signal

`os.Kernel` modelida controlling terminal yo'q, lekin guruhlar, session'lar, `setpgid`, `setsid` va `kill(-pgid, ...)` bor. "Shell" ikki bolani bitta guruhga qo'yadi (ota ham, bola ham `setpgid` chaqiradi), uchinchi fon jarayon esa shell guruhida qoladi. "Ctrl+C" o'rniga shell `kill(-pgid, SIGINT)` yuboradi.

```os run
// "Shell": pipeline'ning ikki buyrug'ini bitta process group'ga qo'yadi,
// uchinchi (fon) buyruq shell guruhida qoladi. "Ctrl+C" = kill(-pgid, SIGINT).
const sleeper = function* (s: any) { yield s.sleep(1000); return 0; };
const k = new os.Kernel({ init: false });

const shell = function* (s: any) {
  const a = yield s.fork(function* (c: any) {
    yield c.setpgid(0, 0);                 // bola: yangi guruh, o'zi lider
    yield* sleeper(c);
  }, "cmd-a");
  yield s.setpgid(a, a);                   // ota ham chaqiradi: kim birinchi bo'lsa ham guruh tayyor
  const b = yield s.fork(function* (c: any) {
    yield c.setpgid(0, a);                 // ikkinchi bola a'ning guruhiga kiradi
    yield* sleeper(c);
  }, "cmd-b");
  yield s.setpgid(b, a);
  yield s.fork(sleeper, "cmd-bg");         // guruhga qo'yilmadi: shell guruhida qoladi
  yield s.sleep(10);
  console.log("Ctrl+C oldidan:");
  k.ps();
  yield s.kill(-a, "SIGINT");              // butun guruhga
  yield s.sleep(5);
  console.log("Ctrl+C'dan keyin:");
  k.ps();
  console.log("cmd-a:", JSON.stringify(k.status(a).exit), " cmd-b:", JSON.stringify(k.status(b).exit));
  return 0;
};

k.spawn(shell, { name: "shell" });
k.run();
```

```text
Ctrl+C oldidan:
 PID | PPID | PGID | SID | STAT | WCHAN      | CMD
-----+------+------+-----+------+------------+--------
 1   | 0    | 1    | 1   | Rs   |            | shell
 2   | 1    | 2    | 1   | S    | sleep 1000 | cmd-a
 3   | 1    | 2    | 1   | S    | sleep 1000 | cmd-b
 4   | 1    | 1    | 1   | S    | sleep 1000 | cmd-bg
Ctrl+C'dan keyin:
 PID | PPID | PGID | SID | STAT | WCHAN      | CMD
-----+------+------+-----+------+------------+-------------------
 1   | 0    | 1    | 1   | Rs   |            | shell
 2   | 1    | 2    | 1   | Z    |            | [cmd-a] <defunct>
 3   | 1    | 2    | 1   | Z    |            | [cmd-b] <defunct>
 4   | 1    | 1    | 1   | S    | sleep 1000 | cmd-bg
cmd-a: {"signal":2,"core":false}  cmd-b: {"signal":2,"core":false}
```

`cmd-a` va `cmd-b` PGID 2 da (guruh lideri `cmd-a`), `cmd-bg` esa shell guruhida (PGID 1). `kill(-2, SIGINT)` ikkala a'zoni bir chaqiruvda o'ldirdi (`signal: 2`), fon `cmd-bg` tirik qoldi. SID hammada 1: yangi session ochilmadi. **Bu model**: controlling terminal, foreground guruh va avtomatik SIGHUP/SIGTTIN yo'q; terminal tugmasining ishini dasturning o'zi `kill(-pgid, ...)` bilan bajaradi.

### Model: setsid qoidalari

`setsid` guruh lideri bo'lmagan jarayondagina ishlaydi. Model buni ko'rsatadi: shell (PID 1, PGID 1) lider va `setsid` rad etiladi; bola lider emas va yangi session ochadi, lekin keyin o'zi lider bo'lgani uchun ikkinchi marta rad etiladi.

```os run
// setsid() faqat process group lideri bo'lmagan jarayonda ishlaydi.
const k = new os.Kernel({ init: false });
k.spawn(function* (s: any) {
  // shell o'zi guruh lideri (PID 1, PGID 1): setsid rad etiladi
  const r1 = yield s.setsid();
  console.log("lider setsid:", r1, s.errno);
  // bola guruh lideri emas (PGID ota'niki): setsid ishlaydi va yangi session ochadi
  const child = yield s.fork(function* (c: any) {
    const r = yield c.setsid();
    console.log("bola setsid ->", r, " getsid:", yield c.getsid(), " getpgid:", yield c.getpgid(0));
    const r2 = yield c.setsid();       // endi o'zi guruh lideri: ikkinchi marta EPERM
    console.log("takror setsid:", r2, c.errno);
    yield c.sleep(5);
    return 0;
  }, "bola");
  yield s.sleep(1);
  k.ps();
  yield s.wait();
  return 0;
}, { name: "shell" });
k.run();
```

```text
lider setsid: -1 EPERM
bola setsid -> 2  getsid: 2  getpgid: 2
takror setsid: -1 EPERM
 PID | PPID | PGID | SID | STAT | WCHAN   | CMD
-----+------+------+-----+------+---------+-------
 1   | 0    | 1    | 1   | Rs   |         | shell
 2   | 1    | 2    | 2   | Ss   | sleep 5 | bola
```

Bola `setsid` dan keyin PID 2 raqamini oldi: SID 2, PGID 2 va `ps` da `Ss`. Takror chaqiruv `EPERM`, `man setsid` bilan mos. Shell esa SID 1 da qoldi: bola uning session'idan chiqib ketdi.

### Mashq: daemonize

Endi klassik daemon yaratishni o'zingiz yozing: oraliq bola `setsid` qiladi, daemon'ni fork qilib tugaydi, launcher oraliq bolani yig'adi. Starter oddiy `fork` qiladi: daemon launcher'ning session'ida qoladi va testlardan yiqiladi.

```os run
// Klassik daemon: ikki marta fork + setsid. Chaqiruvchi (launcher) daemon ishga tushgach davom etadi.
type Prog = (s: any) => Generator<any, any, any>;

function* daemonize(s: any, app: Prog): Generator<any, any, any> {
  // TODO 1: oraliq bola yarating (fork)
  // TODO 2: oraliq bolada setsid() chaqiring, keyin app'ni "daemon" nomi bilan fork qiling va oraliq bola tugasin
  // TODO 3: launcher oraliq bolani kutib yig'sin (zombie qolmasin)
  yield s.fork(app, "daemon");
}

const k = new os.Kernel({ init: false });
k.spawn(function* (s: any) {
  const l: number = yield s.fork(function* (ls: any) {
    yield* daemonize(ls, function* (ds: any) {
      yield ds.sleep(5);
      console.log("daemon: sid =", yield ds.getsid(), " pid =", yield ds.getpid(), " ppid =", yield ds.getppid());
    });
    return 0;
  }, "launcher");
  for (;;) { if ((yield s.wait()) === -1) break; }
  return 0;
}, { name: "init" });
k.run();
```

```os test
function sinov(mk?: (rec: any) => Prog) {
  const rec: any = {};
  const asosiy = (r: any): Prog => function* (ds: any) {
    r.pid = yield ds.getpid();
    r.sid = yield ds.getsid();
    yield ds.sleep(20);
    r.ppid = yield ds.getppid();
    return 7;
  };
  const kk = new os.Kernel({ init: false });
  kk.spawn(function* (s: any) {
    yield s.fork(function* (ls: any) {
      rec.launcherSid = yield ls.getsid();
      yield* daemonize(ls, (mk ?? asosiy)(rec));
      const r = yield ls.waitpid(-1, { nohang: true });
      rec.qolgan = r === -1 && ls.errno === "ECHILD" ? 0 : 1;
      return 0;
    }, "launcher");
    for (;;) {
      const r = yield s.wait();
      if (r === -1) break;
      if (r.pid === rec.pid) rec.exit = r.code;
    }
    return 0;
  }, { name: "init" });
  const res = kk.run();
  return { rec, res };
}
check("daemon launcher'dan boshqa session'da", () => { const { rec } = sinov(); return rec.sid !== undefined && rec.sid !== rec.launcherSid; });
check("daemon session lideri emas (SID != PID): terminalni qayta ololmaydi", () => { const { rec } = sinov(); return rec.sid !== undefined && rec.sid !== rec.pid; });
check("launcher tugagach daemon PID 1 ga o'tadi", () => sinov().rec.ppid === 1);
check("launcher'da yig'ilmagan zombie qolmaydi", () => sinov().rec.qolgan === 0);
check("daemon kodi saqlanadi va hamma jarayon tugaydi", () => { const { rec, res } = sinov(); return rec.exit === 7 && res.blocked.length === 0; });
check("boshqa ilova bilan ham ishlaydi (boshqa kirish)", () => {
  const { rec } = sinov((r) => function* (ds: any) {
    r.pid = yield ds.getpid();
    r.sid = yield ds.getsid();
    r.pgid = yield ds.getpgid(0);
    return 3;
  });
  return rec.exit === 3 && rec.sid !== rec.pid && rec.sid !== rec.launcherSid && rec.pgid === rec.sid;
});
```

## Qachon qo'llamaslik kerak

Zamonaviy servislar uchun o'zingiz double fork yozish shart emas. `systemd` servisni alohida session va cgroup'da, terminalsiz ishga tushiradi; konteynerda ilova allaqachon alohida PID namespace'da va terminalsiz (92-93-darslar). Bunday joyda ilova `fork`/`setsid` bilan "daemonlashishga" urinsa, supervisor o'zi kuzatgan jarayondan ajraladi: konteynerda PID 1 chiqib ketsa, konteyner tugaydi (20-dars). Foreground'da qoling va supervisor'ga log hamda signal'larni qoldiring.

`nohup` va `&` ham jiddiy servis uchun yechim emas: chiqish `nohup.out` ga yoziladi, jarayon qayta ishga tushmaydi, log aylanmaydi. Qisqa interaktiv ish uchun `tmux` yoki `screen` o'rinli, doimiy servis uchun `systemd` unit'i.

Va nihoyat, `detached` bola Node.js'ning o'ziga bog'liq emas deb o'ylamang: u boshqa session'da bo'lsa ham, `unref()` qilinmasa va stdio meros qilinsa, ota event loop'i uni kutadi. Terminaldan ajralish (session) va ota'ga bog'liqlik (`wait`, event loop) alohida masalalar.

## Production'da

- Jarayonning guruhi va session'i: `ps -o pid,ppid,pgid,sid,tty,stat,comm -p <PID>`; session'ning hamma a'zosi: `ps -s <SID>`; guruhning a'zolari: `pgrep -g <PGID> -a`.
- Butun guruhni to'xtatish: `kill -TERM -- -<PGID>` (manfiy son). Faqat liderga yuborish farzandlarni qoldiradi, shuning uchun `npm start` kabi o'rovchi jarayon ishga tushirgan `node` bolasi bor holatda bu muhim: ikkalasi bitta guruhda bo'ladi.
- Fon ishning qotib qolishi: `ps` da `T` holati, `WCHAN` `do_signal_stop` va TPGID boshqa guruh bo'lsa, u terminaldan o'qishga urinayotgan bo'lishi mumkin; `fg` yoki stdin'ni `< /dev/null` bilan yo'naltirish yechadi.
- SSH uzilganda tugamasligi kerak bo'lgan ish: `tmux`, `systemd-run --user`, yoki `setsid -f` bilan boshlang. `nohup` faqat SIGHUP'dan himoya qiladi, boshqa signal'lardan emas. Doimiy servis uchun `systemd` unit.
- Konteynerda `docker run -it` terminal ajratadi (controlling terminal, pty), `docker run` (`-t`siz) ajratmaydi. Ilova `SIGHUP` ni konfiguratsiyani qayta yuklash uchun ishlatishi mumkin (nginx va boshqalar), shuning uchun u terminalsiz SIGHUP olsa, handler'ni tekshiring (57-59-darslar).
- `ps` da `?` TT ustuni daemon yoki konteyner jarayonini bildiradi (controlling terminal yo'q). Kutilmagan terminal'li jarayon servisda `ssh` sessiyasidan qolgan bo'lishi mumkin.

## Xulosa

- Jarayonlar ikki darajali guruhlanadi: process group (PGID, job) va session (SID); guruh lideri PID = PGID, session lideri PID = SID. `fork` ikkalasini meros qiladi, `exec` saqlaydi.
- Controlling terminal session'ga tegishli; foreground job'dagina terminaldan o'qiy oladi, fon job o'qisa `SIGTTIN` bilan `T` holatida to'xtaydi.
- Ctrl+C va Ctrl+Z foreground guruhning hammasiga signal yuboradi; `kill(-pgid, sig)` shuni qo'lda bajaradi.
- Terminal uzilganda session lideriga `SIGHUP` keladi; `nohup` uni e'tiborsiz qoldiradi, `setsid` esa terminalni umuman o'chiradi.
- `setsid` faqat guruh lideri bo'lmagan jarayonda ishlaydi (aks holda `EPERM`); daemon yaratishda `fork` + `setsid` + yana `fork` ishlatiladi, shunda daemon lider bo'lmaydi.
- Node.js `detached: true` bolani `setsid` bilan yangi session lideri qiladi; guruhni `kill(-pid)` bilan to'xtatish va `ps -o pgid,sid` bilan tekshirish mumkin.
