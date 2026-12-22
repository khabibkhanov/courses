---
n: 57
slug: signal
title: "Signal: turlar va default harakat"
summary: "Signal nima va u jarayonga qanday yetib boradi: standart va real-time signal'lar, har birining default harakati (Term, Core, Ign, Stop, Cont), SIGKILL va SIGSTOP nega ushlanmaydi, kill() ruxsat qoidalari va PID 1 himoyasi. Pending to'plam va nega standart signal'lar navbatga turmaydi (3 ta SIGUSR1 bitta bo'lib yetadi, real-time esa 3 ta), jarayon signal bilan o'lganda wait status va shell'dagi 128+n kodi (143, 137, 139). Laboratoriyada default harakatlar jadvali, wait natijalari va signal birlashishi o'lchanadi, real strace, kill va C dasturi chiqishlari bilan solishtiriladi."
duration: 55
sources:
  - id: man-signal
    note: "Signal dispositions, standard signals jadvali (Action ustuni), queueing va delivery semantics, real-time signals, signal numbering"
  - id: man-kill
    note: "kill(2): pid qiymatlari (musbat, 0, -1, manfiy), sig=0 tekshiruvi, ruxsat qoidalari, PID 1 haqida eslatma"
  - id: posix
    note: "Signal Concepts (XSH 2.4): generation, delivery, pending, blocked tushunchalari va kill()"
quiz:
  - q: "Kubernetes'da pod'ning oxirgi holati `Exit Code: 143`. Bu nimani bildiradi?"
    options:
      - "Jarayon 143 raqamli xato kodi bilan o'zi chiqib ketdi"
      - "Jarayon SIGTERM (15) bilan o'ldirilgan: 128 + 15 = 143"
      - "Jarayon SIGKILL bilan o'ldirilgan, chunki xotira tugagan"
      - "Jarayon segmentation fault bergan"
    answer: 1
    explain: "Shell va konteyner runtime'lari signal bilan o'lgan jarayon uchun 128 + signal raqamini ko'rsatadi: SIGTERM 15, shuning uchun 143. SIGKILL 9 va 137 beradi (OOM kill ham shunday), segmentation fault SIGSEGV 11 va 139. Kernel wait status'da 'exit code' va 'signal' alohida maydonlar; 128+n shell kelishuvi."
  - q: "Jarayon SIGUSR1 ni blokladi. Boshqa jarayon unga shu signal'ni 5 marta yubordi, keyin jarayon blokni olib tashladi. Handler necha marta ishlaydi?"
    options:
      - "5 marta: blok paytida kelgan har bir signal navbatga yozilib, keyin yetkaziladi"
      - "0 marta: bloklangan paytda yuborilgan signal'lar saqlanmasdan tashlab yuboriladi"
      - "1 marta: standart signal navbatga turmaydi, pending'da bitta bit"
      - "2 marta: kernel birinchi va oxirgi signal'ni saqlab, oradagilarini tashlaydi"
    answer: 2
    explain: "Standart signal'lar uchun pending to'plam oddiy bit maskasi: signal allaqachon pending bo'lsa, yangisi yo'qoladi. Real-time signal'lar (SIGRTMIN va undan yuqori) esa navbatga turadi va har biri alohida yetkaziladi. Shuning uchun signal bilan 'hodisalarni sanab' bo'lmaydi."
  - q: "Konteynerda Node.js ilovasi PID 1. Tashqaridan `kill -TERM 1` yuborildi, ilovada `process.on('SIGTERM')` yo'q. Nima bo'ladi?"
    options:
      - "Ilova darhol o'ladi, chunki SIGTERM'ning default harakati PID 1 uchun ham Term bo'ladi"
      - "Signal e'tiborsiz: PID 1 ga handler'siz signal'ning default harakati qo'llanmaydi"
      - "Kernel signal'ni PID 1 o'rniga uning birinchi bola jarayoniga yo'naltiradi"
      - "Docker buni sezib, jarayonga darhol SIGKILL yuboradi va konteynerni yopadi"
    answer: 1
    explain: "kill(2) bo'yicha PID 1 ga faqat u handler o'rnatgan signal'lar yetib boradi (SIGKILL va SIGSTOP istisno: ota namespace'dan yuborilsa majburan yetkaziladi). Shu sabab handler yozmagan PID 1 SIGTERM ga javob bermaydi va `docker stop` 10 soniya kutib SIGKILL yuboradi (59-darsda batafsil)."
  - q: "`kill -0 4242` buyrug'i 0 qaytardi. Bu nimani isbotlaydi?"
    options:
      - "4242 jarayoni ishlayapti va so'rovlarga javob bera oladigan sog'lom holatda"
      - "4242 jarayonida signal handler bor va u kelgan signal'ga javob qaytardi"
      - "4242 jarayoni hozir `T` holatida to'xtatilgan va `SIGCONT` ni kutib turibdi"
      - "4242 PID mavjud va signal yuborishga ruxsat bor, sog'lomligi isbotlanmaydi"
    answer: 3
    explain: "sig=0 hech narsa yubormaydi, faqat mavjudlik va ruxsat tekshiriladi. Zombie jarayon ham mavjud, shuning uchun u ham 0 beradi, osilib qolgan jarayon ham. Sog'lomlik uchun aniq health tekshiruv (HTTP, socket) kerak. Ruxsat yo'q bo'lsa EPERM, mavjud bo'lmasa ESRCH."
  - q: "Worker jarayoni `kill -9` bilan o'ldirilgandan keyin vaqtinchalik fayllari va lock fayli qolib ketdi. Nega?"
    options:
      - "SIGKILL ilova kodiga yetib bormagan: jarayon hali tirik va fayllarni ushlab turibdi"
      - "Kernel SIGKILL paytida ilovaning cleanup handler'ini chaqiradi, lekin u ulgurmagan"
      - "SIGKILL'ni ushlab bo'lmaydi: cleanup kodi ishlamaydi va fayllar diskda qoladi"
      - "SIGKILL fd'larni yopmay qoldiradi, shu sabab kernel ochiq fayllarni o'chira olmaydi"
    answer: 2
    explain: "SIGKILL kernel tomonidan bajariladi: handler yo'q, finally yo'q, `exit` event yo'q. Kernel fd'larni yopadi va xotirani qaytaradi, lekin ilova darajasidagi tozalash (lock fayli, temp fayl, ochiq tranzaksiya) bajarilmaydi. Shuning uchun avval SIGTERM, faqat kutish muddati tugagandan keyin SIGKILL."
  - q: "`ps` chiqishida jarayon holati `T`. Uni qanday davom ettirasiz va nima bo'lganini qanday bilasiz?"
    options:
      - "`kill -CONT <pid>`: jarayon SIGSTOP yoki SIGTSTP (Ctrl+Z) bilan to'xtatilgan"
      - "`kill -TERM <pid>`: `T` terminated degani, jarayonni yakuniy o'chirish kerak"
      - "`kill -HUP <pid>`: `T` uzilgan terminal degani, HUP uni qayta ulab beradi"
      - "Davom ettirib bo'lmaydi: `T` jarayon tugagan va ota `wait` qilishini kutyapti"
    answer: 0
    explain: "T - stopped. Uni SIGSTOP, SIGTSTP, SIGTTIN yoki SIGTTOU to'xtatadi va SIGCONT davom ettiradi. SIGKILL esa to'xtatilgan jarayonni ham o'ldiradi. SIGTERM handler yoki default harakat bilan o'ldirishi mumkin, lekin 'T = terminated' noto'g'ri tasavvur: o'lgan jarayon Z (zombie) holatida bo'ladi."
task:
  title: "wait status'ni shell kodiga aylantirish"
  prompt: |
    `wait()` bola jarayon haqida `{ pid, code }` (o'zi chiqdi) yoki `{ pid, signal, core }` (signal bilan o'ldi) qaytaradi. Uchta funksiya yozing:

    1. `shellStatus(st)` - shell'dagi `$?` qiymati: signal bilan o'lgan bo'lsa `128 + signal`, aks holda `code`.
    2. `describeStatus(st)` - matn: `exit 3`, `killed by SIGTERM`, core bo'lsa `killed by SIGSEGV (core dumped)`. Signal nomini `os.signalName` beradi.
    3. `guessSignal(code)` - `$?` qiymatidan signal nomini taxmin qiladi: 129 dan 192 gacha bo'lsa `os.signalName(code - 128)`, aks holda `undefined`. 137 ni ilova o'zi `exit(137)` bilan qaytargan bo'lishi ham mumkin, shuning uchun bu faqat taxmin.

    Testlar uchala funksiyani turli kirishlar bilan tekshiradi.
  lang: ts
  starter: |
    type Wait = { pid: number; code?: number; signal?: number; core?: boolean };

    function shellStatus(st: Wait): number {
      // TODO: signal bilan o'lgan bo'lsa 128 + signal, aks holda code
      return st.code ?? 0;
    }

    function describeStatus(st: Wait): string {
      // TODO: "exit 3" | "killed by SIGTERM" | "killed by SIGSEGV (core dumped)"
      return "";
    }

    function guessSignal(code: number): string | undefined {
      // TODO: 129..192 oralig'ida os.signalName(code - 128), aks holda undefined
      return undefined;
    }

    const sample: Wait[] = [{ pid: 7, code: 3 }, { pid: 8, signal: 15 }, { pid: 9, signal: 11, core: true }];
    for (const st of sample) console.log(st.pid, shellStatus(st), describeStatus(st), guessSignal(shellStatus(st)));
  solution: |
    type Wait = { pid: number; code?: number; signal?: number; core?: boolean };

    function shellStatus(st: Wait): number {
      return st.signal !== undefined ? 128 + st.signal : st.code ?? 0;
    }

    function describeStatus(st: Wait): string {
      if (st.signal === undefined) return `exit ${st.code ?? 0}`;
      return `killed by ${os.signalName(st.signal)}${st.core ? " (core dumped)" : ""}`;
    }

    function guessSignal(code: number): string | undefined {
      return code >= 129 && code <= 192 ? os.signalName(code - 128) : undefined;
    }

    const sample: Wait[] = [{ pid: 7, code: 3 }, { pid: 8, signal: 15 }, { pid: 9, signal: 11, core: true }];
    for (const st of sample) console.log(st.pid, shellStatus(st), describeStatus(st), guessSignal(shellStatus(st)));
  solutionNotes: |
    - Kernel wait status'ida ikki alohida holat bor: jarayon `exit()` bilan chiqdi (exit code) yoki signal bilan o'ldi (signal raqami va core bayrog'i). `128 + n` bu ikkisini bitta 0-255 raqamga siqadigan shell kelishuvi.
    - `code ?? 0` va `signal !== undefined` tekshiruvi muhim: SIGHUP (1) yoki exit code 0 kabi qiymatlar JavaScript'da noto'g'ri tekshiruvga tushmasligi kerak, shuning uchun `if (st.signal)` emas, `!== undefined` ishlating.
    - `guessSignal` faqat taxmin: `exit(137)` qaytargan ilova va SIGKILL bilan o'lgan jarayon `$?` da bir xil ko'rinadi. Aniq javob uchun wait status'ning o'zi kerak (Node.js'da `close` event'ining ikkinchi argumenti `signal`).
    - `os.signalName` raqamni nomga aylantiradi (15 -> SIGTERM), ro'yxatda yo'q raqam uchun `SIG<n>` qaytadi.
  checklist:
    - "`shellStatus` signal bilan o'lganda `128 + signal` qaytaradi"
    - "Signal raqami 0 dan farqli bo'lmasa ham `!== undefined` bilan tekshiriladi"
    - "`describeStatus` core bayrog'ini `(core dumped)` deb ko'rsatadi"
    - "`guessSignal` faqat 129-192 oralig'ida nom qaytaradi"
---

## Muammo

Kubernetes'dagi pod qayta-qayta ishga tushmoqda. `kubectl describe pod` oxirgi holatni ko'rsatadi: `Exit Code: 137`. Boshqa bir servisda `Exit Code: 143`, uchinchisida `139`. Ilova kodida `process.exit(137)` yo'q, lekin raqamlar har safar aynan shu: 130, 137, 139, 143. CI'da esa `timeout 60 npm test` buyrug'i vaqt tugaganda 124 qaytaradi, `docker stop` esa ilovani 10 soniya kutib, keyin "nimadir" bilan o'ldiradi. Bu "nimadir" - signal.

Signal'ni bilmasdan bu holatlarni hal qilib bo'lmaydi. Nega `Ctrl+C` bitta jarayonni to'xtatadi-yu, boshqasini to'xtatmaydi? Nega `kill -9` hammasini o'ldiradi, lekin ilova yopilishidan oldin ma'lumotni saqlab ulgurmaydi? Nega konteynerdagi Node.js ilovasi `docker stop` ga javob bermaydi, lekin xuddi shu ilova oddiy terminalda `Ctrl+C` ga javob beradi? Bu darsda signal'ning o'zini ko'ramiz: u nima, nechta turi bor, har birining default harakati qanday, kernel uni qayerda saqlaydi va jarayon signal bilan o'lganda boshqa jarayon buni qanday ko'radi. Handler yozish va maska keyingi darsda (58), graceful shutdown undan keyin (59).

## Asosiy g'oya

### Signal nima

**Signal** (signal) - kernel yoki boshqa jarayon tomonidan jarayonga yuboriladigan qisqa asinxron xabar. U ma'lumot tashimaydi: faqat raqami bor (1 dan 64 gacha). Jarayon signal'ni qachon olishini bilmaydi: u oddiy kod bajarayotgan paytda istalgan lahzada uzilishi mumkin. Shunga o'xshash narsa - protsessor interrupt'i, faqat bu yerda uzilish jarayon darajasida.

Signal uch manbadan keladi. Birinchisi - foydalanuvchi va boshqa jarayonlar: terminalda `Ctrl+C` (SIGINT), `kill -TERM 4242`, `docker stop`, systemd'ning `systemctl stop` (hammasi oxir-oqibat `kill()` yoki `tgkill()` system call'iga olib keladi). Ikkinchisi - kernel o'zi, jarayonning xatosiga javoban: noto'g'ri xotira manzili (SIGSEGV), nol'ga bo'lish (SIGFPE), o'quvchisi yo'q pipe'ga yozish (SIGPIPE, 60-dars). Uchinchisi - hodisalar: bola jarayon tugadi (SIGCHLD), taymer ishladi (SIGALRM), terminal o'lchami o'zgardi (SIGWINCH).

### Har signal'ning dispozitsiyasi

Har signal uchun jarayonda **disposition** (dispozitsiya, signalga javob usuli) bor. Uchta variant: default harakat, e'tiborsiz qoldirish (ignore) yoki o'z handler funksiyasini chaqirish. Yangi jarayonda hamma narsa default. Default harakat signal turiga bog'liq va besh xil bo'ladi:

| Harakat | Ma'nosi | Misol |
| --- | --- | --- |
| Term | jarayonni tugatadi | SIGTERM, SIGINT, SIGHUP, SIGKILL, SIGUSR1, SIGPIPE, SIGALRM |
| Core | tugatadi va core dump yozadi | SIGSEGV, SIGABRT, SIGQUIT, SIGBUS, SIGFPE, SIGILL |
| Ign | hech narsa qilmaydi | SIGCHLD, SIGURG, SIGWINCH |
| Stop | jarayonni to'xtatadi (holat `T`) | SIGSTOP, SIGTSTP, SIGTTIN, SIGTTOU |
| Cont | to'xtatilgan jarayonni davom ettiradi | SIGCONT |

Muhim istisno: **SIGKILL** va **SIGSTOP** ni ushlab ham, bloklab ham, e'tiborsiz qoldirib ham bo'lmaydi. Ular jarayon kodini umuman ishga tushirmaydi: kernel o'zi ishni bajaradi. Shu sabab "oxirgi chora" sifatida faqat shular ishonchli. Python'da `signal.signal(signal.SIGKILL, h)` aniq `OSError: [Errno 22] Invalid argument` beradi (quyida real chiqish).

### Standart va real-time signal'lar

Linux'da ikki oila bor. **Standart signal'lar** 1-31 (x86-64'da; SIGHUP 1, SIGINT 2, SIGKILL 9, SIGSEGV 11, SIGPIPE 13, SIGTERM 15, SIGCHLD 17, SIGCONT 18, SIGSTOP 19). Har birining qat'iy ma'nosi bor. **Real-time signal'lar** 34-64 (`SIGRTMIN` dan `SIGRTMAX` gacha): ma'nosi yo'q, ilova o'zi belgilaydi, default harakati Term. Kernel 32 dan boshlaydi, lekin glibc'ning thread kutubxonasi 32-33 ni ichki ishlatadi va `SIGRTMIN` ni 34 ga suradi. Real-time signal'larni raqami bilan emas, `SIGRTMIN+n` shaklida yozish kerak (`kill -l` chiqishida 32 va 33 yo'qligi shundan).

Ikki oila orasidagi asosiy farq - navbat. Standart signal pending bo'lib turganda xuddi shu signal yana kelsa, yangisi yo'qoladi. Real-time signal'lar navbatga turadi, tartibi saqlanadi va `sigqueue()` bilan ma'lumot (butun son yoki ko'rsatkich) tashiydi. Pastdagi laboratoriyada bu farq o'lchanadi.

### Kim kimga yubora oladi

`kill(pid, sig)` system call'i nomiga qaramang: u har qanday signal yuboradi. `pid` qiymatiga qarab:

- `pid > 0`: aynan shu jarayonga;
- `pid == 0`: chaqiruvchi jarayon guruhining hammasiga;
- `pid < -1`: `-pid` raqamli jarayon guruhiga (shell'da `kill -TERM -- -4242`);
- `pid == -1`: ruxsat bor hamma jarayonga (PID 1 dan tashqari).

Ruxsat: yuboruvchi privileged bo'lishi (`CAP_KILL`, ya'ni oddiy holatda root) yoki uning real yoki effective UID'i qabul qiluvchining real yoki saved UID'iga teng bo'lishi kerak. Boshqa foydalanuvchi jarayoniga yuborsangiz `EPERM`, mavjud bo'lmagan PID uchun `ESRCH`. Maxsus holat: `sig = 0` hech narsa yubormaydi, faqat mavjudlik va ruxsatni tekshiradi. Node.js'da `process.kill(pid, 0)` aynan shu.

Terminaldagi `Ctrl+C` esa bitta jarayonga emas, terminalning foreground jarayon guruhiga SIGINT yuboradi (session va process group: 22-dars). Shuning uchun pipeline'ning hamma jarayoni to'xtaydi, fon (`&`) jarayonlari esa to'xtamaydi, chunki ular boshqa guruhda.

PID 1 ga alohida qoida: unga faqat u o'zi handler o'rnatgan signal'lar yetib boradi. Tizimni tasodifan yiqitmaslik uchun shunday qilingan. Konteynerda ilovangiz PID 1 bo'lsa, bu qoida sizga ham tegadi.

## Chuqurroq: pending, yetkazish va wait status

### Signal yetkazish yo'li

Signal'ni yuborish uni darhol bajarish degani emas. Kernel jarayon tuzilmasida (`task_struct` ichidagi signal ma'lumotlari) signal'ni **pending** deb belgilaydi. Jarayon kernel rejimidan user rejimiga qaytayotgan paytda (system call tugaganda yoki scheduler uni CPU'ga qo'yganda) kernel pending va bloklanmagan signal borligini tekshiradi. Bor bo'lsa, dispozitsiyaga qarab harakat qiladi.

```mermaid
sequenceDiagram
    participant A as "yuboruvchi (kill)"
    participant K as "kernel"
    participant P as "qabul qiluvchi jarayon"
    A->>K: "kill(pid, SIGTERM)"
    K->>K: "ruxsat tekshiruvi, SIGTERM pending bitini yoqadi"
    Note over P: "user kodini bajarmoqda yoki uxlamoqda"
    K->>P: "uyg'otadi (uxlayotgan bo'lsa)"
    P->>K: "kernel'dan user rejimiga qaytish"
    K->>K: "pending va bloklanmagan signal bormi? dispozitsiya?"
    alt "default Term"
        K->>P: "jarayonni tugatadi"
    else "handler bor"
        K->>P: "handler chaqiriladi"
    end
```

Pending to'plam standart signal'lar uchun 64 bitli maska: har signalga bitta bit. Shu sababli standart signal'lar birlashadi: bit allaqachon yoqilgan bo'lsa, ikkinchi `kill()` hech narsa o'zgartirmaydi. Real-time signal'lar uchun kernel har yuborishda alohida `siginfo` yozuvini navbatga qo'yadi, shuning uchun ular yo'qolmaydi. Navbat chegarasi bor: per-user `RLIMIT_SIGPENDING` (`ulimit -i`, Linux 2.6.8 dan beri). Pending signal'larni `/proc/<pid>/status` dagi `SigPnd` (jarayon uchun) va `ShdPnd` (butun jarayon uchun) maydonlarida, bloklanganini `SigBlk`, e'tiborsizini `SigIgn`, handler o'rnatilganini `SigCgt` da ko'rasiz. Hammasi hex maska: `n`-signal `n-1`-bitga mos.

Yana bir nozik joy: Linux'da bir nechta signal pending bo'lsa, ularning yetkazilish tartibi standart signal'lar uchun kafolatlanmagan. Real-time signal'larda esa past raqam yuqori ustuvorlikka ega, bir xil raqamlilar yuborilgan tartibda keladi.

### Jarayon signal bilan o'lganda

Jarayon `exit()` bilan chiqsa, ota `wait()` orqali exit code'ni oladi. Signal bilan o'lsa, kernel boshqa narsani yozadi: signal raqami va (Core harakat bo'lsa) core bayrog'i. Ota `wait()` qilmaguncha bola zombie bo'lib turadi (20-dars). Wait status'da ikki holat alohida: "chiqdi, kod N" va "o'ldi, signal M". Ularni bitta raqamga siqish shell'ning ishi: shell signal bilan o'lgan bola uchun `$?` ga `128 + M` qo'yadi. Shuning uchun 143 = 128+15 (SIGTERM), 137 = 128+9 (SIGKILL), 139 = 128+11 (SIGSEGV), 130 = 128+2 (SIGINT), 129 = 128+1 (SIGHUP). Konteyner runtime'lari va Kubernetes ham shu qoidani ishlatadi. Muammosi: `exit(137)` qaytargan ilova va SIGKILL'dan o'lgan jarayon `$?` da bir xil ko'rinadi. Node.js'da `child_process` buni to'g'ri ajratadi: `close` event'ida signal bilan o'lgan bola uchun `code` `null`, `signal` esa `'SIGTERM'` bo'ladi (quyida real chiqish).

`fork()` bilan yaratilgan bola ota dispozitsiyalarini nusxa qiladi, `execve()` esa handler o'rnatilgan signal'larni default'ga qaytaradi, ignore qilinganlarini o'zgartirmaydi. Pending signal to'plami `fork()` da bo'sh boshlanadi, `exec` da saqlanadi. Bu `nohup` ishlashining asosi: u SIGHUP'ni ignore qilib `exec` qiladi va yangi dastur ham ignore holatda ishga tushadi.

## Misol: default harakatlar, wait status va birlashish

Birinchi laboratoriya `os.signals` jadvalini harakat bo'yicha guruhlaydi. Bu `signal(7)` dagi x86-64 jadvalining o'zi.

```os run
const byAction: Record<string, string[]> = {};
for (const [name, s] of Object.entries(os.signals)) (byAction[s.action] ??= []).push(name);
for (const [a, names] of Object.entries(byAction)) console.log(a.padEnd(5), String(names.length).padStart(2), names.join(" "));
```

```text
term  13 SIGHUP SIGINT SIGKILL SIGUSR1 SIGUSR2 SIGPIPE SIGALRM SIGTERM SIGSTKFLT SIGVTALRM SIGPROF SIGIO SIGPWR
core  10 SIGQUIT SIGILL SIGTRAP SIGABRT SIGBUS SIGFPE SIGSEGV SIGXCPU SIGXFSZ SIGSYS
ign    3 SIGCHLD SIGURG SIGWINCH
cont   1 SIGCONT
stop   4 SIGSTOP SIGTSTP SIGTTIN SIGTTOU
```

Core harakatli 10 ta signal asosan dastur xatolari (SIGSEGV, SIGBUS, SIGILL, SIGFPE) va `SIGQUIT`, `SIGABRT`: ular jarayonni o'ldiradi va tahlil uchun xotira nusxasini qoldiradi. `Term` guruhida SIGTERM va SIGKILL yonma-yon, lekin ular bir xil emas: birinchisi ushlanadi, ikkinchisi yo'q. Jadval faqat default harakatni beradi, dispozitsiyani o'zgartirish mumkinligini aytmaydi.

Ikkinchi laboratoriyada "shell" uchta bola yaratadi, ularga uch xil signal yuboradi va `wait()` natijasini shell kabi `$?` ga aylantiradi. `SIGURG` ning default harakati Ign, shuning uchun uchinchi bola (`tail`) unga javob bermaydi va faqat keyingi `SIGKILL` bilan o'ladi.

```os run
const k = new os.Kernel();
k.spawn(function* sh(sys) {
  const api = yield sys.fork(function* (s) { yield s.pause(); }, "api");
  const worker = yield sys.fork(function* (s) { yield s.pause(); }, "worker");
  const tail = yield sys.fork(function* (s) { yield s.pause(); }, "tail");
  yield sys.sleep(1);
  yield sys.kill(api, "SIGTERM");
  yield sys.kill(worker, "SIGSEGV");
  yield sys.kill(tail, "SIGURG");
  yield sys.kill(tail, "SIGKILL");
  for (let i = 0; i < 3; i++) {
    const st = yield sys.wait();
    const code = st.signal !== undefined ? 128 + st.signal : st.code;
    yield sys.write(1, `pid ${st.pid}: ${JSON.stringify(st)} -> $? = ${code}\n`);
  }
  return 0;
}, { name: "sh" });
k.run();
```

```text
pid 3: {"pid":3,"signal":15,"core":false} -> $? = 143
pid 4: {"pid":4,"signal":11,"core":true} -> $? = 139
pid 5: {"pid":5,"signal":9,"core":false} -> $? = 137
```

Uchala bola signal bilan o'ldi, `code` maydoni yo'q. Faqat SIGSEGV'da `core: true`: default harakati Core. Modelda core dump yozilmaydi, real Linux'da u `core_pattern` sozlamasiga qarab fayl yoki `systemd-coredump` ga ketadi. PID'lar 3, 4, 5, chunki 1 - model init'i, 2 - "shell".

Uchinchi laboratoriya signal birlashishini ko'rsatadi: jarayon SIGUSR1 ni bloklaydi, o'ziga uch marta yuboradi, blokni oladi. Handler necha marta ishlaydi?

```os run
const k = new os.Kernel();
k.spawn(function* app(sys) {
  let calls = 0;
  yield sys.signal("SIGUSR1", function* (s, sig) { calls++; });
  yield sys.sigprocmask("block", ["SIGUSR1"]);
  for (let i = 0; i < 3; i++) yield sys.raise("SIGUSR1");
  yield sys.sigprocmask("unblock", ["SIGUSR1"]);
  yield sys.yield();
  yield sys.write(1, `3 marta yuborildi, handler ${calls} marta ishladi\n`);
  return 0;
}, { name: "app" });
k.run();
```

```text
3 marta yuborildi, handler 1 marta ishladi
```

Bu model, lekin qoidasi Linux'dagi bilan bir xil. Real Linux'da shu tajribani C dasturi bilan o'tkazdik: ikkita handler (`SIGUSR1` va `SIGRTMIN`), ikkalasi bloklangan, har biriga 3 marta `kill(getpid(), ...)`, keyin blok olib tashlanadi.

```bash
gcc -o l57q l57q.c && ./l57q
```

```text
SIGUSR1 handler: 1 marta, SIGRTMIN handler: 3 marta
```

Standart signal bitta bo'lib yetdi, real-time uchalasi alohida yetkazildi. Bundan amaliy xulosa: SIGUSR1 yoki SIGCHLD kabi signal'lar "hodisa bo'ldi" degan xabar, "necha marta" degan emas. SIGCHLD kelganda bitta emas, `waitpid(-1, WNOHANG)` ni tugamaguncha sikl bilan chaqirish kerak, chunki bir necha bola bitta signal'ga birlashgan bo'lishi mumkin.

### Real asboblar

`strace` jarayonga yetkazilgan signal'ni va uni kim yuborganini ko'rsatadi. Bu yerda `sleep 30` ishga tushirilib, boshqa jarayondan SIGTERM yuborildi:

```bash
strace -e trace=none -e signal=all sleep 30
```

```text
--- SIGTERM {si_signo=SIGTERM, si_code=SI_USER, si_pid=19866, si_uid=0} ---
+++ killed by SIGTERM +++
```

`si_code=SI_USER` signal `kill()` bilan foydalanuvchi jarayonidan kelganini, `si_pid` yuboruvchi PID'ni bildiradi. Kernel o'zi yuborgan signal'da (masalan SIGSEGV) boshqa `si_code` bo'ladi. Production'da "kim bizning jarayonimizni o'ldirdi" degan savolga javob shu `si_pid` da. Handler yo'q, shuning uchun `+++ killed by SIGTERM +++`.

Endi bir xil `sleep 30` uchun shell'ning `$?` qiymati. Node.js jarayoniga to'rt xil signal yuborib, `wait` natijasi o'lchandi:

```bash
node -e 'setTimeout(()=>{},30000)' & p=$!; kill -$S $p; wait $p; echo "$S -> $?"
```

```text
TERM -> 143
KILL -> 137
INT -> 130
HUP -> 129
```

Xuddi shu jarayonni `child_process.spawn` bilan ishga tushirib `c.kill("SIGTERM")` qilganda `close` event'i `code` va `signal` ni alohida beradi:

```text
{ code: null, signal: 'SIGTERM' }
```

To'xtatish va davom ettirish. `kill -STOP` jarayonni `T` holatiga o'tkazadi, `kill -CONT` qaytaradi, keyin SIGTERM va SIGKILL ning `wait` kodlari:

```text
20982 T    sleep
20982 S    sleep
wait status: 143
KILL status: 137
```

Va nihoyat, SIGKILL'ga handler o'rnatishga urinish (Python'da, real):

```text
SIGKILL handler: [Errno 22] Invalid argument
```

### Mashq: wait status'ni shell kodiga aylantirish

Bu darsning asosiy ko'nikmasi: `Exit Code: 143` ni ko'rganda uni signal nomiga qaytara olish va aksincha. Quyidagi uch funksiyani to'ldiring.

```os run
type Wait = { pid: number; code?: number; signal?: number; core?: boolean };

function shellStatus(st: Wait): number {
  // TODO: signal bilan o'lgan bo'lsa 128 + signal, aks holda code
  return st.code ?? 0;
}

function describeStatus(st: Wait): string {
  // TODO: "exit 3" | "killed by SIGTERM" | "killed by SIGSEGV (core dumped)"
  return "";
}

function guessSignal(code: number): string | undefined {
  // TODO: 129..192 oralig'ida os.signalName(code - 128), aks holda undefined
  return undefined;
}

const sample: Wait[] = [{ pid: 7, code: 3 }, { pid: 8, signal: 15 }, { pid: 9, signal: 11, core: true }];
for (const st of sample) console.log(st.pid, shellStatus(st), describeStatus(st), guessSignal(shellStatus(st)));
```

```os test
check("exit code 3 shell'da ham 3", () => shellStatus({ pid: 1, code: 3 }) === 3);
check("SIGTERM (15) -> 143", () => shellStatus({ pid: 1, signal: 15 }) === 143);
check("SIGHUP (1) -> 129, signal 1 ni 'yo'q' deb hisoblamaydi", () => shellStatus({ pid: 1, signal: 1 }) === 129);
check("describeStatus: oddiy chiqish", () => describeStatus({ pid: 1, code: 0 }) === "exit 0");
check("describeStatus: core dump belgilanadi", () => describeStatus({ pid: 1, signal: 6, core: true }) === "killed by SIGABRT (core dumped)");
check("guessSignal: 137 -> SIGKILL, 2 -> undefined, 255 -> undefined", () => guessSignal(137) === "SIGKILL" && guessSignal(2) === undefined && guessSignal(255) === undefined);
```

## Qachon qo'llamaslik kerak

Signal - boshqaruv kanali, ma'lumot kanali emas. Unga hodisa sanash, buyruq uzatish yoki ma'lumot yuborish yuklamang: standart signal'lar birlashadi, tartibi kafolatlanmagan va ichida faqat raqam bor. Jarayonlar orasida konfiguratsiya yoki xabar yuborish uchun pipe, Unix socket yoki fayl (60, 61-darslar), servislarda esa HTTP yoki navbat ishlating. Signal faqat "to'xta", "qayta o'qi" (SIGHUP, ko'p demon'larda konfiguratsiyani qayta yuklash), "log faylini qayta och" (SIGUSR1 yoki SIGHUP) kabi qisqa buyruqlar uchun mos.

`kill -9` ni birinchi chora qilmang. Handler yo'q, `finally` yo'q, `process.on('exit')` ishlamaydi: ochiq tranzaksiya, yarim yozilgan fayl, lock fayli va temp fayllar qoladi. Kernel xotira va fd'larni qaytaradi, lekin ilova darajasidagi holat tozalanmaydi. Tartib doim: SIGTERM, kutish, shundan keyingina SIGKILL.

`kill -0` "jarayon sog'lom" degani emas, faqat PID mavjud va ruxsat bor. PID qayta ishlatilishi ham mumkin: PID fayldagi eski raqam endi boshqa jarayonga tegishli bo'lishi mumkin va `kill $(cat app.pid)` begona jarayonni o'ldirishi ham mumkin. Keng pattern'li `pkill -f node` ham xavfli: butun serverdagi hamma Node.js jarayonlarini tanlaydi. Bunday joyda systemd unit yoki cgroup orqali boshqarish ishonchli.

Yana bir noto'g'ri tasavvur: "signal faqat jarayonga yuboriladi". Ko'p thread'li jarayonda process-directed signal'ni kernel bloklamagan istalgan thread'ga yetkazadi. Node.js bu masalani libuv orqali hal qiladi: signal'lar event loop'dagi `process.on('SIGTERM')` ga keladi, haqiqiy handler esa juda qisqa va ichida faqat pipe'ga yozadi (58-darsda self-pipe usuli).

## Production'da

Exit kodlarini o'qing. `docker ps -a`, `kubectl describe pod` (`Last State: Terminated`, `Exit Code`, `Reason`) va CI loglarida 137 ko'rsangiz: yoki OOM killer (Reason `OOMKilled`, 48-dars), yoki `docker stop` / pod o'chirishda SIGTERM'ga javob berilmagani uchun SIGKILL, yoki kimdir `kill -9` qilgan. 143 - jarayon SIGTERM bilan o'ldi, ya'ni handler yo'q yoki handler `process.exit` qilmadi. 139 - SIGSEGV, native modul yoki kernel darajasidagi xato: core dump va `dmesg` ga qarang. 130 - SIGINT (Ctrl+C), 129 - SIGHUP (terminal yopildi, `nohup` yo'q).

Jarayonning signal holatini `/proc/<pid>/status` dan o'qing: `grep -E '^(Sig|Shd)' /proc/<pid>/status`. `SigCgt` da SIGTERM biti (15-signal, ya'ni 14-bit, `0x4000`) yoqilmagan bo'lsa, ilova SIGTERM'ni ushlamaydi va graceful shutdown ishlamaydi. Istisno: Node.js o'zining ichki handler'ini (terminalni tiklab, signal bilan chiqadigan) SIGTERM va SIGINT ga doim o'rnatadi, shuning uchun u yerda bit `process.on` siz ham yoqilgan (bu muhitda `SigCgt: 0000000100004602`), va PID 1 bo'lganda bu ichki handler signal'ni baribir yo'q qila olmaydi; Node uchun `process.on('SIGTERM')` borligini kod yoki sinov bilan tekshiring. `SigIgn` da bit yoqilgan bo'lsa signal e'tiborsiz, `SigBlk` da bo'lsa jarayon uni bloklagan va u `SigPnd` da yig'ilib turibdi. 58-darsda bu maskalarni dasturda o'qiymiz.

`strace -f -e signal=all -p <pid>` bilan signal'larni jonli kuzating: `si_pid` yuboruvchini ko'rsatadi. `ps -o pid,stat,cmd` dagi `T` to'xtatilgan jarayon (Ctrl+Z, SIGSTOP) belgisi. Pending signal'lar ko'p yig'ilsa (real-time navbat), `ulimit -i` (RLIMIT_SIGPENDING) chegarasini eslang (bu muhitda `ulimit -i` 64259 va `SigQ` maydoni ham `0/64259` deb turadi). Va skriptlarda: `set -e` ostida signal bilan o'lgan bola noldan farqli `$?` beradi, `trap` esa shell'ning o'z signal'larini ushlaydi (`trap 'cleanup' TERM INT`).

## Xulosa

- Signal - ma'lumotsiz asinxron xabar (raqam 1-64). Kernel uni pending to'plamga yozadi va jarayon user rejimiga qaytayotganda yetkazadi.
- Har signalning default harakati beshta: Term, Core, Ign, Stop, Cont. SIGKILL va SIGSTOP ushlanmaydi, bloklanmaydi, e'tiborsiz qoldirilmaydi.
- Standart signal'lar navbatga turmaydi (bir nechta yuborilsa bitta yetadi), real-time signal'lar navbatga turadi. Hodisalarni signal bilan sanamang.
- `kill()` ruxsat qoidalari: UID mosligi yoki `CAP_KILL`. `kill -0` faqat mavjudlik va ruxsatni tekshiradi. PID 1 ga faqat handler o'rnatilgan signal'lar yetadi.
- Signal bilan o'lgan jarayon `$?` da `128 + n` beradi: 143 SIGTERM, 137 SIGKILL, 139 SIGSEGV, 130 SIGINT. Aniq ajratish uchun wait status (Node.js'da `close` event'idagi `signal`).
- Tartib: avval SIGTERM va kutish, oxirgi chora SIGKILL. Diagnostika: `strace -e signal=all`, `/proc/<pid>/status` dagi `Sig*` maydonlari, exit kodlari.
