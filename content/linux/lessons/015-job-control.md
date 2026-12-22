---
n: 15
slug: job-control
title: "Job control: fg, bg, nohup va tmux"
summary: "Shell har buyruq yoki quvurni job sifatida alohida process group'da ishga tushiradi va terminal tugmalari (Ctrl-C, Ctrl-Z) faqat foreground group'ga signal yuboradi. Dars &, jobs, fg, bg, kill %n, to'xtatilgan va fon job'larni, SIGHUP va nohup'ning ta'sirini (SigIgn bitlari bilan), disown, set -m ning skriptdagi ta'sirini hamda tmux server'ining alohida session'da yashashini real bash 5.2 va tmux 3.4 chiqishlari bilan ko'rsatadi. Laboratoriyada kernel modelida group'ga SIGSTOP/SIGCONT/SIGHUP yuboriladi, tugma-signal marshruti ko'rsatiladi va jobs jadvali (+ va - belgilari) yoziladi."
duration: 55
sources:
  - id: bash-manual
    note: "Job Control bo'limi: jobs, fg, bg, disown, %n job spetsifikatsiyalari, current va previous job, set -m; SIGHUP bilan bog'liq huponexit"
  - id: man-setpgid
    note: "setpgid(2): process group yaratish va unga qo'shilish, job control uchun asos; foreground group tushunchasi"
  - id: tmux-man
    note: "tmux(1): server, session, window, pane; new-session -d, list-sessions, list-panes, kill-server, -L soket nomi"
  - id: tlpi
    note: "Process group'lar, session'lar va job control haqidagi bob: terminal tugmalari, foreground va background group, SIGHUP, SIGTSTP va SIGCONT"
quiz:
  - q: "Terminalda `grep ERROR big.log | sort | uniq -c` ishlayapti va siz Ctrl-C bosdingiz. Signal kimga yetadi?"
    options:
      - "Faqat `grep` ga: u quvurning birinchi jarayoni va terminalni o'qiydi"
      - "Faqat shell'ga: u signalni olib, job'larni keyinroq o'zi to'xtatadi"
      - "Terminaldan ochilgan hamma jarayonga, shu jumladan `&` job'larga ham"
      - "Foreground process group'dagi hamma jarayonga (uchala buyruqqa)"
    answer: 3
    explain: "Terminal drayveri Ctrl-C ni SIGINT'ga aylantirib foreground group'ning hammasiga yuboradi. Laboratoriyada fg-A va fg-B ikkalasi SIGINT bilan o'ldi (`$?` = 130), fon bg-C esa tegilmay qoldi."
  - q: "Terminal oynasi yopilganda (SIGHUP) `sleep 300 &` o'ladi, `nohup sleep 300 &` esa yashaydi. Real tajribada nima ko'rindi?"
    options:
      - "`nohup` SIGHUP'ni e'tiborsiz qiladi: `SigIgn` da HUP biti ham yonadi"
      - "`nohup` jarayonni tizim xizmatiga aylantiradi: uning otasi darhol systemd bo'ladi"
      - "`nohup` SIGHUP va SIGKILL'ni bloklaydi: `SigBlk` da ikkala bit ko'rinadi"
      - "Ikkalasi ham o'ldi: `nohup` faqat chiqishni `nohup.out` ga yozib qoladi"
    answer: 0
    explain: "Real chiqish: `SigIgn oddiy : 0000000000000006`, `SigIgn nohup : 0000000000000007`; `kill -HUP` dan keyin oddiy sleep `kod=129` (128 + 1) berdi, nohup'niki `tirik`. SIGKILL ni hech narsa e'tiborsiz qoldira olmaydi."
  - q: "`bash -c 'sleep 1 & fg'` nega `fg: no job control` xatosini beradi?"
    options:
      - "`fg` root huquqini talab qiladi: oddiy foydalanuvchida job control yopiq"
      - "`sleep 1` `fg` dan oldin tugab ulguradi va job ro'yxati bo'shab qoladi"
      - "Non-interactive shell'da job control (monitor mode) o'chiq bo'ladi"
      - "`&` bilan ochilgan jarayonni bash umuman `fg` qila olmaydi: faqat `wait`"
    answer: 2
    explain: "Real xabar: `bash: line 1: fg: no job control`, kod 1. `set -m` bilan job'lar alohida process group'ga tushadi (`PGID` = job birinchi jarayonining PID'i), ammo terminal bo'lmagani uchun `fg` ma'nosiz."
  - q: "Server'ga SSH bilan kirib `tmux new -d -s work 'make'` ishga tushirdingiz va SSH uzildi. Nega `make` davom etadi?"
    options:
      - "tmux `make` ga SIGHUP yetmasligi uchun uni `nohup` orqali ishga tushirib qo'yadi"
      - "`make` alohida tmux server'ida, o'z PTY'sida ishlaydi: SSH unga bog'liq emas"
      - "`new -d` `make` ni oddiy fon job qiladi, fon job'lar esa SIGHUP olmaydi"
      - "SSH uzilganda kernel hech bir jarayonga signal yubormaydi: hamma jarayon yashayveradi"
    answer: 1
    explain: "Real `ps`: `tmux: server` PPID=1, SID=o'z PID'i, TTY `?`; `sleep` pane'i PPID=server, o'z SID'i, TTY `pts/0`. Uzilgan SSH faqat client'ni yo'qotadi. Aynan shu uchun uzoq ishlar tmux'da bajariladi."
  - q: "Uchta fon job (`[1] [2] [3]`) ichida `kill -STOP %1` qilindi. `jobs` qanday belgilar ko'rsatadi?"
    options:
      - "`[1]+`, `[3]-`: to'xtagan job joriy bo'ladi"
      - "`[3]+`, `[2]-`: `STOP` belgilarni o'zgartirmaydi"
      - "`[3]+`, `[1]-`: to'xtagan job oldingi bo'ladi"
      - "`[2]+`, `[3]-`: `[1]` to'xtagach belgisiz qoladi"
    answer: 0
    explain: "Real chiqish: `[1]+  Stopped`, `[2]   Running`, `[3]-  Running`. To'xtatilgan job joriy bo'ladi va avvalgi joriy `-` bo'lib qoladi. `kill -CONT` esa belgilarni o'zgartirmaydi."
  - q: "Foreground'da ishlayotgan `sleep 300` ni Ctrl-C bilan to'xtatgandan keyin `echo $?` nima chop etadi?"
    options:
      - "0: foydalanuvchi o'zi to'xtatgani uchun shell buni xato deb hisoblamaydi"
      - "1: uzilgan har qanday buyruq uchun shell umumiy xato kodini yozadi"
      - "130: SIGINT (2) bilan o'lgani uchun shell 128 + 2 qiymatini yozadi"
      - "2: shell `$?` ga jarayonni o'ldirgan signalning raqamini o'zini yozadi"
    answer: 2
    explain: "Shell signal bilan o'lgan bolaning kodini 128 + signal deb yozadi (13-dars). Bu darsda Ctrl-C laboratoriyada ham `$? = 130` berdi, real `sh -c 'kill -INT $$'` ham 130 chop etgan."
task:
  title: "jobs jadvali: + va - belgilari"
  prompt: |
    `JobTable` sinfini tugallang: u bash'ning `jobs` buyrug'i ko'rsatadigan jadvalni yuritadi. Metodlar: `start(cmd)` (fon job, raqamini qaytaradi), `stop(n)` (Ctrl-Z yoki `kill -STOP`), `cont(n)` (`kill -CONT`), `finish(n)` (job tugadi va xabar berildi), `list()` (`jobs` qatorlari).

    Qoidalar (real bash 5.2 bilan tekshirilgan):

    1. Qator formati: `[n]` + belgi (`+`, `-` yoki bo'shliq) + 2 bo'shliq + holat (24 belgigacha to'ldirilgan) + buyruq; `Running` job oxirida ` &` bor, `Stopped` da yo'q.
    2. Job raqami eng kichik bo'sh raqam (1 dan).
    3. Yangi job joriy (`+`) bo'ladi, avvalgi joriy oldingi (`-`) bo'ladi.
    4. To'xtatilgan job joriy bo'ladi va avvalgi joriy oldingi bo'ladi (agar u allaqachon joriy bo'lmasa). `cont` belgilarni o'zgartirmaydi.
    5. Joriy job tugasa oldingi joriy bo'ladi, yangi oldingi esa qolganlar ichida eng katta raqamlisi. Oldingi job tugasa joriy qoladi, yangi oldingi qolganlardan (joriydan boshqa) eng katta raqamli.

    Tekshiruv: testlar real bash `jobs` chiqishlaridagi ketma-ketliklarni solishtiradi.
  lang: ts
  starter: |
    type State = "Running" | "Stopped";
    interface Job { n: number; cmd: string; state: State }

    // bash'ning `jobs` jadvali. Hozir: faqat oxirgi ishga tushgan job '+' belgisini oladi va belgilar boshqa o'zgarmaydi.
    // TODO: bash qoidalari: '+' joriy (current) va '-' oldingi (previous) job; to'xtatilgan job joriy bo'ladi;
    // joriy job tugasa oldingi joriy bo'ladi; job raqami eng kichik bo'sh raqam.
    class JobTable {
      jobs: Job[] = [];
      start(cmd: string): number {
        const n = this.jobs.length + 1;
        this.jobs.push({ n, cmd, state: "Running" });
        return n;
      }
      stop(n: number) { this.jobs.find((j) => j.n === n)!.state = "Stopped"; }
      cont(n: number) { this.jobs.find((j) => j.n === n)!.state = "Running"; }
      finish(n: number) { this.jobs = this.jobs.filter((j) => j.n !== n); }
      list(): string[] {
        const last = this.jobs.length ? this.jobs[this.jobs.length - 1].n : 0;
        return this.jobs.map((j) => {
          const mark = j.n === last ? "+" : " ";
          return `[${j.n}]${mark}  ${j.state.padEnd(24)}${j.cmd}${j.state === "Running" ? " &" : ""}`;
        });
      }
    }

    const t = new JobTable();
    t.start("sleep 311"); t.start("sleep 312");
    t.stop(1);
    console.log(t.list().join("\n"));
  solution: |
    type State = "Running" | "Stopped";
    interface Job { n: number; cmd: string; state: State }

    // bash'ning `jobs` jadvali: cur ('+') va prev ('-') job raqamlari, 0 = yo'q.
    class JobTable {
      jobs: Job[] = [];
      cur = 0;
      prev = 0;
      private top(exclude: number[]): number {           // qolganlardan eng katta raqamlisi
        return Math.max(0, ...this.jobs.map((j) => j.n).filter((n) => !exclude.includes(n)));
      }
      start(cmd: string): number {
        let n = 1;
        while (this.jobs.some((j) => j.n === n)) n++;     // eng kichik bo'sh raqam
        this.jobs.push({ n, cmd, state: "Running" });
        this.jobs.sort((a, b) => a.n - b.n);
        this.prev = this.cur;
        this.cur = n;
        return n;
      }
      stop(n: number) {
        this.jobs.find((j) => j.n === n)!.state = "Stopped";
        if (this.cur !== n) { this.prev = this.cur; this.cur = n; }   // to'xtatilgan job joriy bo'ladi
      }
      cont(n: number) { this.jobs.find((j) => j.n === n)!.state = "Running"; }   // belgilar o'zgarmaydi
      finish(n: number) {
        this.jobs = this.jobs.filter((j) => j.n !== n);
        if (this.cur === n) {                              // oldingi joriy bo'ladi
          this.cur = this.prev || this.top([]);
          this.prev = this.top([this.cur]);
        } else if (this.prev === n) {
          this.prev = this.top([this.cur]);
        }
      }
      list(): string[] {
        return this.jobs.map((j) => {
          const mark = j.n === this.cur ? "+" : j.n === this.prev ? "-" : " ";
          return `[${j.n}]${mark}  ${j.state.padEnd(24)}${j.cmd}${j.state === "Running" ? " &" : ""}`;
        });
      }
    }

    const t = new JobTable();
    t.start("sleep 311"); t.start("sleep 312");
    t.stop(1);
    console.log(t.list().join("\n"));
  solutionNotes: |
    - Ikki ko'rsatkich yetarli: `cur` ('+') va `prev` ('-') job raqamlari. Hamma qoida shu ikkitasini yangilashdan iborat.
    - `start`: yangi job joriy, eski joriy oldingi. `stop`: to'xtatilgan job joriy bo'ladi (agar u oldingi bo'lsa, ular o'rin almashadi: eski joriy oldingi bo'ladi). `cont` hech narsa o'zgartirmaydi: real bash'da `kill -CONT %1` markerlarni saqlab qoldi.
    - `finish`: joriy tugasa oldingi joriy bo'ladi, yangi oldingi esa qolgan eng katta raqamli job. Faqat oldingi tugasa joriy turaveradi. Real bash'da `[1] [2] [3]` dan `%3` o'chirilganda `[1]-`, `[2]+` qoldi.
    - Raqam uchun "eng kichik bo'sh": `%3` tugagach yangi job yana `[3]` oldi. `jobs` tartibi raqam bo'yicha, shuning uchun `start` dan keyin saralanadi.
    - Format `padEnd(24)`: `[1]+  ` 6 belgi, buyruq 30-ustundan boshlanadi (real chiqishdan o'lchangan). Starter xatosi: `+` ni faqat oxirgi ro'yxat elementiga qo'yadi, `-` ni bilmaydi va to'xtatishda markerni yangilamaydi.
  checklist:
    - "cur va prev raqamlarini yuritadi"
    - "Yangi va to'xtatilgan job joriy bo'ladi, eskisi oldingi"
    - "cont belgilarni o'zgartirmaydi"
    - "Joriy yoki oldingi tugasa ko'rsatkichlar qolganlardan eng katta raqamli job bo'yicha qayta tanlanadi"
    - "Qator formati: [n]belgi, 2 bo'shliq, holat 24 gacha to'ldirilgan, Running uchun ' &'"
---

## Muammo

Server'ga SSH bilan kirib 40 daqiqalik migratsiya ishga tushirdingiz. 20-daqiqada Wi-Fi uzildi va migratsiya SIGHUP bilan yarim yo'lda o'ldi. Boshqa holat: siz `make` ni ishga tushirdingiz va Ctrl-Z bosdingiz, keyin terminalni yopdingiz, to'xtatilgan job esa ertasigacha qolib ketdi. Uchinchi: skriptda `sleep 1 & fg` yozdingiz va `fg: no job control` xatosini oldingiz.

Uchalasi bitta mexanizmga tegishli: shell jarayonlarni **job** larga bo'ladi, terminal esa signalni faqat bitta job'ga, ya'ni foreground process group'ga yuboradi. Bu dars shu mexanizmni (process group'lar va session'lar uchun 6-dars va 22-dars) amaliy tomondan ko'rsatadi: `&`, `jobs`, `fg`, `bg`, Ctrl-C va Ctrl-Z nima qilishi, SIGHUP nima uchun o'ldirishi, `nohup` va `tmux` buni qanday hal qilishi.

## Asosiy g'oya

### Job: process group va foreground

**Job** bu shell uchun bitta buyruq yoki quvur: `a | b | c` ning uchala jarayoni bitta process group'da. Bash qo'llanmasi (Job Control) shell terminalning foreground process group'ini boshqarishini aytadi: terminalga yozilgan tugmalar faqat o'sha group'ga signal bo'lib boradi. Real tajriba (skript `15a.sh`, `set -m` bilan job control yoqilgan, PID'lar har ishga tushirishda boshqacha):

```bash
set -m
sleep 301 &
sleep 302 | sleep 303 &
jobs -l
ps -o pid,pgid,sid,stat,args --ppid $$ | grep sleep | sed 's/  */ /g'
kill -STOP %1
sleep 0.2
jobs
kill -CONT %1
sleep 0.2
jobs
```

```text
[1]- 15451 Running                 sleep 301 &
[2]+ 15452 Running                 sleep 302
     15453                       | sleep 303 &
15451 15451 15447 S sleep 301
15452 15452 15447 S sleep 302
15453 15452 15447 S sleep 303
[1]+  Stopped                 sleep 301
[2]-  Running                 sleep 302 | sleep 303 &
[1]+  Running                 sleep 301 &
[2]-  Running                 sleep 302 | sleep 303 &
```

Ikkinchi job'ning ikki jarayoni (15452 va 15453) bitta `PGID` = 15452 ga ega: group'ning ID'si birinchi jarayonning PID'i. Birinchi job o'z group'ida (15451). Hammasi bitta session'da (`SID` 15447). `kill -STOP %1` job'ni to'xtatdi (`jobs` da `Stopped`), `kill -CONT %1` esa davom ettirdi. `%1`, `%2` job spetsifikatsiyalari: `%+` joriy, `%-` oldingi, `%nom` buyruq boshi bo'yicha.

### Interaktiv: Ctrl-Z, bg, fg, Ctrl-C

Interaktiv shell terminal bilan ishlaydi. Terminal drayveri Ctrl-C ni SIGINT'ga, Ctrl-Z ni SIGTSTP'ga, Ctrl-\ ni SIGQUIT'ga aylantirib foreground group'ga yuboradi. Real seans pseudo-terminal orqali olindi (`script` bilan tugmalar yuborildi, boshqaruv belgilari tozalangan):

```text
bash-5.2# PS1='$ '
$ sleep 300
^Z
[1]+  Stopped                 sleep 300
$ jobs -l
[1]+ 17055 Stopped                 sleep 300
$ bg
[1]+ sleep 300 &
$ jobs
[1]+  Running                 sleep 300 &
$ fg
sleep 300
^C
$ jobs; echo "kod=$?"
kod=0
```

Ctrl-Z `sleep` ni to'xtatdi (`Stopped`) va shell promptga qaytdi. `bg` uni SIGCONT bilan fonda davom ettirdi (`&`), `fg` yana foreground'ga qaytardi (terminal qayta unga berildi). Ctrl-C SIGINT bilan o'ldirdi va `jobs` bo'sh. Fonda terminaldan o'qiy boshlagan job'ni ham drayver to'xtatadi: shu seansda `cat &` dan keyin `jobs` `Stopped cat` ko'rsatdi (SIGTTIN, signal(7) jadvalidagi Stop harakati).

`fg` va `bg` faqat job control yoqilganda ishlaydi, u esa interaktiv shell'da yoqiq: skriptda `bash -c 'sleep 1 & fg'` real chiqishda `bash: line 1: fg: no job control` va kod 1 berdi. Skriptda fon jarayonni `$!` bilan eslab, `wait $!` bilan kuting.

## Chuqurroq: SIGHUP, nohup, disown va tmux

### SIGHUP: terminal yopilganda nima bo'ladi

Terminal (SSH ulanishi yoki oyna) yopilganda session leader (shell) SIGHUP oladi, interaktiv bash uni o'z job'lariga qayta yuboradi (bash qo'llanmasi) va SIGHUP'ning default harakati jarayonni tugatish. Shuning uchun `./migrate.sh &` ham SSH uzilganda o'ladi: `&` faqat shell kutmasligini bildiradi, terminalga bog'liqlikni emas. `nohup` jarayonni SIGHUP'ni e'tiborsiz qoldiradigan qilib ishga tushiradi. Real tajriba (skript `15b.sh`):

```bash
sleep 300 & a=$!
nohup sleep 300 >/dev/null 2>&1 & b=$!
sleep 0.3
echo "SigIgn oddiy : $(grep SigIgn /proc/$a/status | cut -f2)"
echo "SigIgn nohup : $(grep SigIgn /proc/$b/status | cut -f2)"
kill -HUP $a $b
sleep 0.3
wait $a; echo "oddiy sleep: kod=$?"
kill -0 $b 2>/dev/null && echo "nohup sleep: tirik"
kill $b
```

```text
SigIgn oddiy : 0000000000000006
SigIgn nohup : 0000000000000007
15b.sh: line 7: 15994 Hangup                  sleep 300
oddiy sleep: kod=129
nohup sleep: tirik
```

`SigIgn` e'tiborsiz qoldiriladigan signallar maskasi (23-dars): bit 0 SIGHUP, bit 1 SIGINT, bit 2 SIGQUIT. Oddiy fon `sleep` da `6` (INT va QUIT: job control o'chiq shell fon buyruqlarda ularni e'tiborsiz qoldiradi), nohup'da `7`, ya'ni SIGHUP ham. `kill -HUP` oddiy `sleep` ni o'ldirdi (`Hangup`, `$?` = 129 = 128 + 1), nohup'ni esa yo'q. Terminal bo'lsa `nohup` chiqishni `nohup.out` ga yo'naltiradi: real pty seansida `nohup sleep 1 &` `nohup: ignoring input and appending output to 'nohup.out'` chop etdi. Odatiy shakl: `nohup buyruq > out.log 2>&1 &`, shunda `nohup.out` yaratilmaydi.

`disown` job'ni shell'ning jadvalidan chiqaradi: real `bash -c 'sleep 300 & disown; jobs'` bo'sh `jobs` berdi, shell chiqqanda unga SIGHUP yuborilmaydi (`disown -h` jadvalda qoldirib faqat SIGHUP yubormaslikni belgilaydi). Lekin terminal o'zi yo'qolganda drayverning SIGHUP'i baribir keladi, shuning uchun to'liq himoya uchun `nohup` yoki alohida session kerak.

### tmux: session shell'dan mustaqil

`tmux` terminaldan ajralgan session'larni boshqaradi. U **server** jarayonini ishga tushiradi: server alohida session'da, terminalsiz yashaydi, har pane uchun o'z pseudo-terminalini beradi va client (siz ko'rgan oyna) faqat shunga ulanadi. Client yoki SSH uzilsa, server va pane jarayonlari davom etadi. Real tajriba (skript `15d.sh`, `-L l15` bilan o'z soketi, buyruq oxirida `kill-server`):

```bash
T="tmux -L l15"
bash -c "$T new-session -d -s work 'sleep 300'"       # bu bash tugaydi, tmux qoladi
$T ls | sed 's/ (created.*//'
srv=$($T display-message -p '#{pid}')
pane=$($T list-panes -t work -F '#{pane_pid}')
ps -o pid,ppid,sid,pgid,tty,comm -p $srv,$pane
$T list-panes -t work -F 'pane_pid=#{pane_pid} tty=#{pane_tty} buyruq=#{pane_current_command}'
$T kill-server
```

```text
work: 1 windows
  PID  PPID   SID  PGID TT       COMMAND
17614     1 17614 17614 ?        tmux: server
17615 17614 17615 17615 pts/0    sleep
pane_pid=17615 tty=/dev/pts/0 buyruq=sleep
```

Server (17614) ota-onasi PID 1, o'z session'ining rahbari va `TT` `?` (controlling terminali yo'q). Pane jarayoni (17615) server'ning bolasi, yana o'z session'i va tmux ochgan `pts/0` da. `new-session -d` ni chaqirgan `bash` allaqachon tugagan, session esa turibdi. Foydalanishda: `tmux new -s work` (yoki `-d`), `Ctrl-b d` ajralish, `tmux ls`, `tmux attach -t work`. Misolimizda server `-L l15` soketi bilan alohida, shuning uchun `kill-server` faqat uni to'xtatdi.

### Job spetsifikatsiyalari va kutish

`%1` job raqami bo'yicha, `%+` (yoki `%%`) joriy, `%-` oldingi job, `%?matn` buyruq ichidagi matn bo'yicha murojaat qiladi: `kill %1`, `fg %-`, `bg %2`. Skriptda fon jarayonni `$!` (oxirgi fon jarayonning PID'i) bilan eslab qolib `wait` bilan kutiladi, `wait` esa kutilgan jarayonning chiqish kodini qaytaradi. Real tajriba: `(sleep 0.3; exit 4) &` dan keyin `wait %1` `kod: 4` berdi, ikkinchi job `sleep 0.5 &` uchun `wait $!` esa 0. Shu usul bilan bir nechta fon ishni parallel ishga tushirib, keyin har birining natijasini tekshirish mumkin: `a & pa=$!; b & pb=$!; wait $pa || echo "a yiqildi"; wait $pb || echo "b yiqildi"`.

Bash'ning interaktiv shell'dan chiqishdagi xatti-harakati `huponexit` opsiyasi bilan boshqariladi: bu mashinada `shopt huponexit` `off` ko'rsatdi, ya'ni oddiy `exit` job'larga SIGHUP yubormaydi. Shu sababli "terminal yopildi" (drayver SIGHUP yuboradi) va "shell'dan `exit` qildim" ikki xil holat: birinchisida job'lar o'ladi, ikkinchisida (huponexit o'chiq bo'lsa) yashab qoladi va ota-onasi PID 1 ga o'tadi (20-dars).

## Misol: kernel modelida job va terminal

Birinchi laboratoriya job'ni kernel modelida ko'rsatadi: ikki jarayonli job `setpgid` bilan bitta group'ga qo'yilgan, `kill(-pgid, ...)` esa signalni butun group'ga yuboradi. Birinchi jadvalda job ishga tushgan, ikkinchisida `SIGSTOP` dan keyin ikkalasi `T`, uchinchisida `SIGCONT` dan keyin yana `S`. So'ng `SIGHUP`: A signal bilan o'ladi (`$?` = 129), B esa signalni e'tiborsiz qoldirgani uchun (nohup g'oyasi) tirik qoladi. Bu real `kill -STOP %1`/`-CONT` va `kill -HUP` natijalari bilan mos. Model chegarasi: bitta CPU, terminal yo'q, `nohup` o'rniga jarayon o'zi `signal("SIGHUP", "ign")` chaqiradi:

```os run
const k = new os.Kernel();
const snap = (title: string) => { console.log("# " + title); k.ps(); };
k.spawn(function* sh(sys) {
  // job = bitta process group: "A | B &" (B nohup kabi SIGHUP'ni e'tiborsiz qoldiradi)
  const a = yield sys.fork(function* (c) { yield c.pause(); return 0; }, "A");
  const b = yield sys.fork(function* (c) { yield c.signal("SIGHUP", "ign"); yield c.pause(); return 0; }, "B-nohup");
  yield sys.setpgid(a, a);
  yield sys.setpgid(b, a);
  yield sys.yield();
  snap("job ishga tushdi (PGID = A ning PID'i)");

  yield sys.kill(-a, "SIGSTOP");              // kill -STOP %1
  yield sys.yield();
  snap("kill(-pgid, SIGSTOP): butun group T holatida");

  yield sys.kill(-a, "SIGCONT");              // bg %1
  yield sys.yield();
  snap("kill(-pgid, SIGCONT): yana ishlaydi");

  yield sys.kill(-a, "SIGHUP");               // terminal yopildi
  yield sys.yield();
  const st = yield sys.waitpid(a);
  console.log(`# SIGHUP: A -> signal=${st.signal} (${os.signalName(st.signal)}), shell \$? = ${128 + st.signal}`);
  snap("SIGHUP'dan keyin: B (nohup) tirik qoldi");
  yield sys.kill(b, "SIGKILL");
  yield sys.waitpid(b);
  return 0;
}, { name: "sh" });
k.run();
```

```text
# job ishga tushdi (PGID = A ning PID'i)
 PID | PPID | PGID | SID | STAT | WCHAN | CMD
-----+------+------+-----+------+-------+---------
 1   | 0    | 1    | 1   | Ss   | wait  | init
 2   | 1    | 1    | 1   | R    |       | sh
 3   | 2    | 3    | 1   | S    | pause | A
 4   | 2    | 3    | 1   | S    | pause | B-nohup
# kill(-pgid, SIGSTOP): butun group T holatida
 PID | PPID | PGID | SID | STAT | WCHAN | CMD
-----+------+------+-----+------+-------+---------
 1   | 0    | 1    | 1   | Ss   | wait  | init
 2   | 1    | 1    | 1   | R    |       | sh
 3   | 2    | 3    | 1   | T    |       | A
 4   | 2    | 3    | 1   | T    |       | B-nohup
# kill(-pgid, SIGCONT): yana ishlaydi
 PID | PPID | PGID | SID | STAT | WCHAN | CMD
-----+------+------+-----+------+-------+---------
 1   | 0    | 1    | 1   | Ss   | wait  | init
 2   | 1    | 1    | 1   | R    |       | sh
 3   | 2    | 3    | 1   | S    | pause | A
 4   | 2    | 3    | 1   | S    | pause | B-nohup
# SIGHUP: A -> signal=1 (SIGHUP), shell $? = 129
# SIGHUP'dan keyin: B (nohup) tirik qoldi
 PID | PPID | PGID | SID | STAT | WCHAN | CMD
-----+------+------+-----+------+-------+---------
 1   | 0    | 1    | 1   | Ss   | wait  | init
 2   | 1    | 1    | 1   | R    |       | sh
 4   | 2    | 3    | 1   | S    | pause | B-nohup
```

Ikkinchi laboratoriya terminal drayverini ko'rsatadi: Ctrl-Z va Ctrl-C tugmalari signalga aylanib faqat foreground group'ga (`fg-A | fg-B`) yuboriladi. Fon job (`bg-C`) tegilmaydi. Ctrl-Z da ikkala foreground jarayon `T`, `fg` dan keyingi Ctrl-C da ikkalasi SIGINT bilan o'ladi va shell `$?` = 130 hisoblaydi, `bg-C` esa `S` holatida qoladi:

```os run
// Terminal drayveri tugmani signalga aylantiradi va FAQAT foreground process group'ga yuboradi.
const KEYS: Record<string, string> = { "^C": "SIGINT", "^Z": "SIGTSTP", "^\\": "SIGQUIT" };
const k = new os.Kernel();
const out: string[] = [];
k.spawn(function* sh(sys) {
  const mk = function* (c: any) { yield c.pause(); return 0; };
  const a = yield sys.fork(mk, "fg-A");           // foreground job: fg-A | fg-B
  const b = yield sys.fork(mk, "fg-B");
  const c = yield sys.fork(mk, "bg-C");           // background job: bg-C &
  yield sys.setpgid(a, a); yield sys.setpgid(b, a); yield sys.setpgid(c, c);
  const fg = a;                                    // terminalning foreground group'i
  const tty = function* (key: string) { yield sys.kill(-fg, KEYS[key]); yield sys.yield(); };
  yield sys.yield();

  yield* tty("^Z");
  k.ps();
  yield sys.kill(-fg, "SIGCONT"); yield sys.yield();   // fg %1
  yield* tty("^C");
  for (let i = 0; i < 2; i++) {
    const st = yield sys.wait();
    out.push(`pid ${st.pid} (${st.pid === a ? "fg-A" : "fg-B"}): ${os.signalName(st.signal)} -> $? = ${128 + st.signal}`);
  }
  console.log(out.join("\n"));
  k.ps();
  yield sys.kill(c, "SIGKILL"); yield sys.waitpid(c);
  return 0;
}, { name: "sh" });
k.run();
```

```text
 PID | PPID | PGID | SID | STAT | WCHAN | CMD
-----+------+------+-----+------+-------+------
 1   | 0    | 1    | 1   | Ss   | wait  | init
 2   | 1    | 1    | 1   | R    |       | sh
 3   | 2    | 3    | 1   | T    |       | fg-A
 4   | 2    | 3    | 1   | T    |       | fg-B
 5   | 2    | 5    | 1   | S    | pause | bg-C
pid 3 (fg-A): SIGINT -> $? = 130
pid 4 (fg-B): SIGINT -> $? = 130
 PID | PPID | PGID | SID | STAT | WCHAN | CMD
-----+------+------+-----+------+-------+------
 1   | 0    | 1    | 1   | Ss   | wait  | init
 2   | 1    | 1    | 1   | R    |       | sh
 5   | 2    | 5    | 1   | S    | pause | bg-C
```

Bu ikki laboratoriya yuqoridagi real seans bilan mos: Ctrl-Z `Stopped`, Ctrl-C `130`. Model chegarasi: SIGTTIN/SIGTTOU va tcsetpgrp modellanmagan, foreground group'ni laboratoriya o'zi belgilaydi.

### Mashq: jobs jadvali

Starter `+` belgisini faqat ro'yxatdagi oxirgi job'ga qo'yadi, `-` ni bilmaydi va to'xtatishda markerlarni yangilamaydi. Bash qoidalariga moslang:

```os run
type State = "Running" | "Stopped";
interface Job { n: number; cmd: string; state: State }

// bash'ning `jobs` jadvali. Hozir: faqat oxirgi ishga tushgan job '+' belgisini oladi va belgilar boshqa o'zgarmaydi.
// TODO: bash qoidalari: '+' joriy (current) va '-' oldingi (previous) job; to'xtatilgan job joriy bo'ladi;
// joriy job tugasa oldingi joriy bo'ladi; job raqami eng kichik bo'sh raqam.
class JobTable {
  jobs: Job[] = [];
  start(cmd: string): number {
    const n = this.jobs.length + 1;
    this.jobs.push({ n, cmd, state: "Running" });
    return n;
  }
  stop(n: number) { this.jobs.find((j) => j.n === n)!.state = "Stopped"; }
  cont(n: number) { this.jobs.find((j) => j.n === n)!.state = "Running"; }
  finish(n: number) { this.jobs = this.jobs.filter((j) => j.n !== n); }
  list(): string[] {
    const last = this.jobs.length ? this.jobs[this.jobs.length - 1].n : 0;
    return this.jobs.map((j) => {
      const mark = j.n === last ? "+" : " ";
      return `[${j.n}]${mark}  ${j.state.padEnd(24)}${j.cmd}${j.state === "Running" ? " &" : ""}`;
    });
  }
}

const t = new JobTable();
t.start("sleep 311"); t.start("sleep 312");
t.stop(1);
console.log(t.list().join("\n"));
```

```os test
const L = (t: JobTable) => t.list().join("|");
const mk = () => { const t = new JobTable(); t.start("sleep 311"); t.start("sleep 312"); t.start("sleep 313"); return t; };
check("uchta fon job: [1] belgisiz, [2]-, [3]+", () => L(mk()) === [
  "[1]   Running                 sleep 311 &", "[2]-  Running                 sleep 312 &", "[3]+  Running                 sleep 313 &",
].join("|"));
check("stop(1): to'xtatilgan job + oladi, avvalgi joriy (3) - bo'ladi; Stopped da ' &' yo'q", () => {
  const t = mk(); t.stop(1);
  return L(t) === ["[1]+  Stopped                 sleep 311", "[2]   Running                 sleep 312 &", "[3]-  Running                 sleep 313 &"].join("|");
});
check("keyin stop(2): [1]-, [2]+; cont(1) belgilarni o'zgartirmaydi; finish(3) ta'sir qilmaydi", () => {
  const t = mk(); t.stop(1); t.stop(2);
  const a = L(t);
  t.cont(1); t.finish(3);
  return a === ["[1]-  Stopped                 sleep 311", "[2]+  Stopped                 sleep 312", "[3]   Running                 sleep 313 &"].join("|")
    && L(t) === ["[1]-  Running                 sleep 311 &", "[2]+  Stopped                 sleep 312"].join("|");
});
check("joriy job tugasa oldingi joriy bo'ladi: finish(3) -> [1]-, [2]+", () => {
  const t = mk(); t.finish(3);
  return L(t) === ["[1]-  Running                 sleep 311 &", "[2]+  Running                 sleep 312 &"].join("|");
});
check("eng kichik bo'sh raqam; oldingi tugasa joriy qoladi; oxirgi qolgan joriy bo'ladi", () => {
  const t = mk(); t.finish(3);
  const n = t.start("sleep 314");
  const a = L(t);
  t.finish(2);
  const b = L(t);
  t.finish(3);
  return n === 3 && a === ["[1]   Running                 sleep 311 &", "[2]-  Running                 sleep 312 &", "[3]+  Running                 sleep 314 &"].join("|")
    && b === ["[1]-  Running                 sleep 311 &", "[3]+  Running                 sleep 314 &"].join("|")
    && L(t) === "[1]+  Running                 sleep 311 &";
});
check("hamma job tugasa jadval bo'sh, raqam yana 1 dan boshlanadi", () => {
  const t = new JobTable(); t.start("a"); t.finish(1);
  return t.list().length === 0 && t.start("b") === 1;
});
```

Testlar real bash'dagi `jobs` ketma-ketliklarini takrorlaydi: uch fon job, `kill -STOP`, ikkinchi stop, `kill -CONT`, `%3` ni o'ldirish va yangi job raqami.

## Qachon qo'llamaslik kerak

- **Uzoq ishlarni `&` bilan terminalga bog'lab qoldirmang.** SSH uzilsa o'ladi. Bir martalik ish uchun `nohup` yoki `tmux`, doimiy xizmat uchun servis menejeri (systemd, supervisor), u qayta ishga tushirish, log va resurs chegarasini ham beradi.
- **`nohup` ni xizmat menejeri o'rnida ishlatmang.** U jarayon yiqilganda qayta ishga tushirmaydi, holatini ko'rsatmaydi, loglarni aylantirmaydi.
- **Skriptda `fg`, `bg`, `jobs` ga tayanmang.** Non-interactive shell'da job control o'chiq. Fon jarayonlar uchun `$!` va `wait`.
- **tmux ichida parol va maxfiy ma'lumotni qoldirmang.** Session server'da uzoq yashaydi, uni shu foydalanuvchi (va root) `attach` qila oladi.
- **Interaktiv dasturni (`vim`, `top`) `nohup` va `&` bilan ishga tushirmang.** Ular terminalni kutadi va SIGTTIN/SIGTTOU bilan to'xtatiladi.

## Production'da

- **Uzoq buyruq:** `tmux new -s migratsiya` ichida ishga tushiring, `Ctrl-b d` bilan ajraling. Qaytganda `tmux ls` va `tmux attach -t migratsiya`. Tmux session'iga ism bering, boshqa odam ham tushunadi.
- **Loglar:** `nohup buyruq > /var/log/ish.log 2>&1 &` shaklida stdout va stderr'ni aniq yo'naltiring: `nohup.out` joriy katalogda kutilmagan joyda paydo bo'ladi.
- **To'xtatilgan job'larni qoldirmang:** `jobs` ni tekshiring, shell'dan chiqishda to'xtatilgan job haqidagi ogohlantirishni e'tiborsiz qoldirmang. Kerak bo'lsa `kill %1`: bash to'xtatilgan job'ga SIGTERM'dan keyin SIGCONT ham yuboradi (real bash 5.2 da job tugadi). Oddiy `kill PID` esa SIGCONT yubormaydi: to'xtatilgan jarayon `State: T` holatida qoladi va SIGTERM'ni SIGCONT kelguncha bajarmaydi (`kill -CONT PID` yoki `kill -9 PID`).
- **Fon job'ni topish:** boshqa terminaldan `ps -o pid,pgid,sid,stat,tty,args -u $USER`; `STAT` dagi `T` to'xtatilgan, `TTY` `?` terminalsiz (nohup yoki tmux server) degani.
- **Signal yuborish group'ga:** `kill -TERM -- -PGID` butun job'ga (manfiy PID group'ni bildiradi), shunda quvurning hamma a'zosi to'xtaydi.
- **Hamma narsa tmux emas:** avtomatik, takrorlanadigan ish uchun cron yoki systemd timer, chunki tmux session'i server qayta yuklanganda yo'qoladi.

## Xulosa

- Job bu shell uchun bitta buyruq yoki quvur: alohida process group'da. Terminal tugmalari (Ctrl-C SIGINT, Ctrl-Z SIGTSTP, Ctrl-\ SIGQUIT) faqat foreground group'ga boradi, fon job'larga emas.
- `&` fonda ishga tushiradi, `jobs` ro'yxat, `fg`/`bg` oldingi plan va SIGCONT, `kill -STOP/-CONT %n` to'xtatish va davom ettirish. Job control faqat interaktiv shell'da (yoki `set -m`) bor: skriptda `fg` xato beradi.
- Terminal yopilganda SIGHUP keladi va default harakat o'ldirish (`$?` = 129). `nohup` SIGHUP'ni e'tiborsiz qoldiradi (`SigIgn` da `7`), `disown` job'ni shell jadvalidan chiqaradi, lekin asosiy yechim alohida session.
- tmux server'i terminalsiz, PID 1 ostida o'z session'ida yashaydi, pane'lar o'z pseudo-terminalida. SSH uzilsa client yo'qoladi, ish davom etadi.
- `jobs` belgilari: to'xtatilgan va yangi job `+` (joriy), avvalgisi `-` bo'ladi, `kill -CONT` belgilarni o'zgartirmaydi.
