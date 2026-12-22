---
n: 58
slug: signal-handling
title: "Signal handling: handler, mask, async-signal-safe va signalfd"
summary: "Signal'ni ushlash mexanizmi: sigaction va flag'lar (SA_RESTART, SA_NODEFER, SA_SIGINFO), handler chaqirilganda kernel stack'da nima yaratadi, signal mask va 'blocked' bilan 'ignored' farqi, EINTR va qaysi system call'lar SA_RESTART'dan keyin ham uziladi. Nega handler ichida printf va malloc chaqirib bo'lmaydi (async-signal-safe), self-pipe usuli va signalfd (128 baytlik signalfd_siginfo, bayt-bayt o'qiladi). Node.js'da signal event loop orqali keladi va band sikl uni kechiktiradi. /proc/<pid>/status dagi SigBlk, SigIgn, SigCgt maskalari real jarayonlardan o'qiladi."
duration: 60
sources:
  - id: man-sigaction
    note: "sigaction(2): sa_flags (SA_RESTART, SA_NODEFER, SA_SIGINFO, SA_RESETHAND, SA_ONSTACK), sa_mask va siginfo_t maydonlari"
  - id: man-signal-safety
    note: "signal-safety(7): async-signal-safe funksiyalar ro'yxati va stdio misolidagi sabab"
  - id: man-signalfd
    note: "signalfd(2): struct signalfd_siginfo (128 bayt), read() signal'ni iste'mol qilishi, signal'larni oldindan bloklash zarurati"
  - id: man-sigprocmask
    note: "sigprocmask(2): SIG_BLOCK, SIG_UNBLOCK, SIG_SETMASK; fork va exec'da maska meros qolishi"
  - id: man-signal
    note: "signal(7): handler bajarilish qadamlari, 'Interruption of system calls' bo'limi (SA_RESTART bilan ham qayta boshlanmaydigan interfeyslar)"
quiz:
  - q: "Python va C ilovangiz `Interrupted system call` (EINTR) xatosi bilan tasodifiy ishdan chiqmoqda. Ilova SIGCHLD handler'i o'rnatgan va `read()` ni pipe'dan chaqiradi. Eng to'g'ri tuzatish?"
    options:
      - "SIGCHLD handler'ini olib tashlash: shunda bolalar o'zi yig'ilib, xato yo'qoladi"
      - "`SA_RESTART` qo'yish yoki `EINTR` bo'lganda `read()` ni siklda qayta chaqirish"
      - "`read()` dan oldin `sleep()` qo'yib, signal'lar kelib bo'lishini kutib turish"
      - "Pipe'ni nonblocking qilib, `read()` qaytargan har qanday xatoni e'tiborsiz qoldirish"
    answer: 1
    explain: "Handler chaqirilganda bloklangan `read()` EINTR bilan uziladi, agar handler SA_RESTART'siz o'rnatilgan bo'lsa. Ikki yo'l bor: SA_RESTART qo'yish (read, write, wait kabilar o'zi davom etadi) yoki `EINTR` ni tekshirib qayta chaqirish. Nonblocking pipe boshqa xato (EAGAIN) beradi va poll/epoll kerak bo'ladi; signal'ni olib tashlash SIGCHLD'ni yo'qotadi."
  - q: "Signal handler ichida `printf(\"got signal\\n\")` va `malloc()` ishlatilgan. Servis kamdan-kam, tasodifiy qotib qolmoqda. Sabab?"
    options:
      - "`printf` va `malloc` async-signal-safe emas: handler'da ichki lock'da qotish mumkin"
      - "Handler ichida bittadan ortiq system call chaqirilsa, kernel jarayonni to'xtatib qo'yadi"
      - "Signal tez-tez kelganda `printf` buferi to'lib, keyingi chaqiruv joy bo'shashini kutadi"
      - "Kernel handler ishlayotganda stdout'ni yopib qo'yadi va `printf` javob kutib qoladi"
    answer: 0
    explain: "Handler asosiy kodni istalgan nuqtada, shu jumladan malloc yoki printf ichida uzishi mumkin. Ular global holat va lock ishlatadi, qayta kirishga mo'ljallanmagan (signal-safety(7)). Qoida: handler faqat `volatile sig_atomic_t` flag qo'yadi yoki `write()` bilan pipe'ga bayt yozadi. Muammo kamdan-kam bo'lgani uchun testlarda topilmaydi."
  - q: "Node.js jarayonida `process.on('SIGTERM', shutdown)` bor, lekin kimdir `for(;;){}` ga o'xshash uzoq sinxron hisob-kitob ishlatmoqda. `kill -TERM` yuborildi. Nima kuzatiladi?"
    options:
      - "Jarayon darhol o'ladi: handler band bo'lsa, kernel SIGTERM'ning default harakatini bajaradi"
      - "Kernel signal'ni tashlab yuboradi, chunki jarayonning asosiy oqimi hisob-kitob bilan band"
      - "`shutdown` sinxron siklni o'rtasida uzib, darhol ishga tushadi, keyin sikl davom etadi"
      - "Jarayon tirik turadi: `shutdown` sinxron kod tugab, event loop'ga qaytilguncha kutib turadi"
    answer: 3
    explain: "Node.js signal'ni C darajasida libuv handler'i bilan ushlaydi va pipe orqali event loop'ga xabar beradi. JavaScript listener faqat loop aylanganda chaqiriladi. Shuning uchun SigPnd bo'sh, SigCgt'da SIGTERM biti bor, lekin jarayon javob bermaydi. Natija: `docker stop` kutib, SIGKILL yuboradi. Sinxron og'ir ishni bo'laklash yoki worker thread'ga o'tkazish kerak."
  - q: "`/proc/<pid>/status` da `SigIgn: 0000000001001000` ko'rsatilgan. Qaysi signal'lar e'tiborsiz?"
    options:
      - "SIGHUP (1) va SIGINT (2): maskadagi ikkita bit birinchi ikki signal'ga mos keladi"
      - "SIGPIPE (13) va SIGXFSZ (25): n-signal maskaning n-1 raqamli bitiga mos"
      - "SIGILL (4) va SIGTRAP (5): maskadagi `1001` qismi shu raqamlarni to'g'ridan bildiradi"
      - "Hech qaysi: nol bo'lmagan maska shu signal'larga handler o'rnatilganini bildiradi"
    answer: 1
    explain: "Maska bit bo'yicha o'qiladi: signal raqamidan 1 ayriladi. 0x1000 = 2^12 -> 13-signal SIGPIPE, 0x1000000 = 2^24 -> 25-signal SIGXFSZ. Bu real Node.js jarayoni: runtime SIGPIPE'ni o'zi ignore qiladi. Handler borligini `SigCgt`, bloklanganini `SigBlk` ko'rsatadi."
  - q: "Jarayon SIGUSR1 ni `SIG_IGN` qildi, boshqasi esa `sigprocmask` bilan blokladi. Ikkalasiga SIGUSR1 yuborildi, keyin ikkalasi ham himoyasini olib tashladi (SIG_DFL, blokdan chiqarish). Nima bo'ladi?"
    options:
      - "Ikkalasi ham o'ladi: pending signal har ikkala himoya usulida saqlanib turadi"
      - "Ikkalasi ham tirik qoladi: himoya paytida kelgan signal har ikkalasida tashlanadi"
      - "Faqat ignore qilgani o'ladi: `SIG_DFL` qaytganda kutib turgan signal yetkaziladi"
      - "Faqat bloklagani o'ladi: unda signal pending edi, ignore qilganda esa tashlangan"
    answer: 3
    explain: "Bloklangan signal pending to'plamda kutadi va blok olinganda yetkaziladi (default harakat Term). Ignore qilingan signal esa kernel tomonidan yaratilgan zahoti tashlanadi, keyin SIG_DFL qilsangiz ham qaytib kelmaydi. Shuning uchun 'bloklash = kechiktirish', 'ignore = yo'qotish'."
  - q: "Event loop'li serverda (epoll) SIGTERM'ni handler bilan emas, `signalfd` bilan qabul qilmoqchisiz. Ishlamaydi: SIGTERM jarayonni baribir o'ldiradi. Nima unutilgan?"
    options:
      - "`signalfd` faqat foydalanuvchi signal'lari bo'lgan SIGUSR1 va SIGUSR2 bilan ishlaydi"
      - "`epoll` signalfd'ni kuzata olmaydi: uni alohida oqimda bloklanib o'qish kerak"
      - "SIGTERM avval `sigprocmask` bilan bloklanmagan, shuning uchun default harakat ishlaydi"
      - "`signalfd` faqat root jarayonda signal'ni ushlaydi, oddiy foydalanuvchida e'tiborsiz"
    answer: 2
    explain: "signalfd pending signal'larni o'qiydi. Signal bloklanmagan bo'lsa, kernel uni darhol default harakat bilan yetkazadi va fd'da hech narsa qolmaydi. Odatiy tartib: `sigprocmask(SIG_BLOCK, ...)` keyin `signalfd(-1, ...)`, so'ng fd'ni epoll'ga qo'shish. epoll signalfd'ni to'liq qo'llaydi va root shart emas."
task:
  title: "Signal maskasini o'qish"
  prompt: |
    `/proc/<pid>/status` dagi `SigBlk`, `SigIgn`, `SigCgt` maydonlari 64 bitli hex maska. Uchta funksiya yozing:

    1. `field(status, name)` - status matnidan `Name:\tqiymat` qatorini topib, qiymatni (tab'dan keyingi matn) qaytaradi. Topilmasa `""`.
    2. `maskNames(hex)` - hex maskadagi yoqilgan bitlarni signal nomlari ro'yxatiga aylantiradi, signal raqami o'sish tartibida. `n`-signal `n-1`-bitga mos. Nomni `os.signalName(n)` beradi. Maska 64 bitli: `BigInt` ishlating.
    3. `caught(status, sigName)` - `SigCgt` maskasida shu signal bormi (`os.signalNumber(sigName)`).

    Eslatma: `0000000000004002` kabi faqat raqamlardan iborat hex qiymat `Number()` ga o'girilsa noto'g'ri o'qiladi (o'nlik deb), shuning uchun maskani doim matn sifatida ushlang.
  lang: ts
  starter: |
    // Real Node.js jarayonining asosiy thread'i (process.on SIGTERM, SIGHUP, SIGUSR2 bilan):
    const nodeStatus = [
      "SigQ:\t0/64259", "SigPnd:\t0000000000000000", "ShdPnd:\t0000000000000000",
      "SigBlk:\t0000000000000000", "SigIgn:\t0000000001001000", "SigCgt:\t0000000100004e03",
    ].join("\n");

    function field(status: string, name: string): string {
      // TODO: "Name:\tvalue" qatoridan value ni qaytaring
      return "";
    }

    function maskNames(hex: string): string[] {
      // TODO: BigInt("0x" + hex); n-signal n-1 bitga mos; nom - os.signalName(n)
      return [];
    }

    function caught(status: string, sigName: string): boolean {
      // TODO: SigCgt maskasida shu signal bormi
      return false;
    }

    console.log(maskNames(field(nodeStatus, "SigIgn")));
    console.log(caught(nodeStatus, "SIGTERM"));
  solution: |
    // Real Node.js jarayonining asosiy thread'i (process.on SIGTERM, SIGHUP, SIGUSR2 bilan):
    const nodeStatus = [
      "SigQ:\t0/64259", "SigPnd:\t0000000000000000", "ShdPnd:\t0000000000000000",
      "SigBlk:\t0000000000000000", "SigIgn:\t0000000001001000", "SigCgt:\t0000000100004e03",
    ].join("\n");

    function field(status: string, name: string): string {
      for (const line of status.split("\n")) {
        const i = line.indexOf(":");
        if (i > 0 && line.slice(0, i) === name) return line.slice(i + 1).trim();
      }
      return "";
    }

    function maskNames(hex: string): string[] {
      const mask = BigInt("0x" + (hex || "0"));
      const names: string[] = [];
      for (let bit = 0; bit < 64; bit++) {
        if ((mask >> BigInt(bit)) & 1n) names.push(os.signalName(bit + 1));
      }
      return names;
    }

    function caught(status: string, sigName: string): boolean {
      return maskNames(field(status, "SigCgt")).includes(sigName);
    }

    console.log(maskNames(field(nodeStatus, "SigIgn")));
    console.log(caught(nodeStatus, "SIGTERM"));
  solutionNotes: |
    - Maska matn sifatida o'qiladi va `BigInt("0x" + hex)` bilan 64 bitli songa aylanadi. `Number` 53 bitdan keyin aniqligini yo'qotadi, 64-signal (`8000000000000000`) shu sababli oddiy son bilan o'qilmaydi.
    - `n`-signal `n-1`-bitda yotadi, chunki signal raqamlari 1 dan boshlanadi: SIGHUP (1) - nolinchi bit, SIGTERM (15) - 14-bit (`0x4000`).
    - `field` qatorni `:` bo'yicha bir marta ajratadi va qiymatni `trim` qiladi (tab va bo'shliqlar). Nom to'liq tenglik bilan solishtiriladi: `SigBlk` va `SigIgn` bir-biriga aralashmasligi kerak.
    - `os.proc.status()` bu maydon uchun yaramaydi: u faqat raqamdan iborat qiymatni songa o'giradi, `0000000000004002` kabi hex matn esa o'nlik 4002 bo'lib qoladi.
  checklist:
    - "`field` nomni to'liq solishtiradi va qiymatni tozalab qaytaradi"
    - "Maska `BigInt` bilan o'qiladi, 64-bit ham ishlaydi"
    - "Bit `n-1` signal `n` ga mos (nolinchi bit - SIGHUP)"
    - "Nomlar signal raqami o'sish tartibida chiqadi"
    - "`caught` faqat `SigCgt` maydonini tekshiradi"
---

## Muammo

Servisingiz production'da kamdan-kam qotib qoladi. Stack trace'da `malloc` yoki `printf` ichida turgan jarayon va uning ustida signal handler ko'rinadi. Bu faqat CI'da, ma'lum yuklamada va minglab ishga tushirishdan birida takrorlanadi. Boshqa servisda Python yoki C kutubxonasi `OSError: [Errno 4] Interrupted system call` tashlaydi: `read()` hech qanday ma'lumotsiz, "xato" bilan qaytdi, aslida esa hech narsa buzilmagan. Uchinchisida Node.js ilovasi `process.on('SIGTERM')` bilan yozilgan, handler to'g'ri, lekin ilova baribir `docker stop` ga javob bermaydi va 10 soniyadan keyin `SIGKILL` oladi.

Hammasi bir ildizdan: signal jarayonni istalgan paytda uzadi, handler asosiy kodning "ustiga" ishlaydi. Oldingi darsda (57) signal nima ekanini va default harakatlarini ko'rdik. Bu darsda signal'ni o'zimiz qayta ishlashni o'rganamiz: handler o'rnatish, signal'larni bloklash, system call uzilishi (EINTR), handler ichida nimaga ruxsat berilmagani va handler'siz usul, signalfd.

## Asosiy g'oya

### sigaction va handler

Handler o'rnatishning zamonaviy usuli - `sigaction()` system call'i (x86-64'da `rt_sigaction`). U signal raqami, handler funksiyasi, qo'shimcha maska (`sa_mask`) va bayroqlar (`sa_flags`) oladi. Eski `signal()` funksiyasi tizimlar orasida xulq-atvori farq qiladi, yangi kod uchun `sigaction()` ishlatiladi. Muhim bayroqlar:

| Bayroq | Ma'nosi |
| --- | --- |
| `SA_RESTART` | handler tugagach, uzilgan system call'ni qayta boshlaydi (EINTR o'rniga) |
| `SA_SIGINFO` | handler `siginfo_t` oladi: yuboruvchi PID, UID, `si_code`, xato manzili |
| `SA_NODEFER` | handler ichida shu signal bloklanmaydi (default: bloklanadi) |
| `SA_RESETHAND` | handler bir marta ishlaydi, keyin disposition default'ga qaytadi |
| `SA_ONSTACK` | handler alohida stack'da (`sigaltstack`) ishlaydi |

Kernel handler'ni chaqirganda jarayonning joriy holatini (registrlar, signal maskasi) user stack'ga "signal frame" sifatida saqlaydi, signal'ni pending'dan olib tashlaydi, `sa_mask` va signalning o'zini maskaga qo'shadi, so'ng boshqaruvni handler'ga beradi. Handler qaytganda maxsus trampolin kodi `rt_sigreturn` system call'ini chaqiradi va kernel stack'dagi frame'dan holatni tiklaydi. Kernel "jarayon hozir handler ichida" degan holatni alohida saqlamaydi: hammasi stack va registrlarda. Handler `longjmp` bilan sakrab chiqsa, maskani tiklash dasturchi zimmasida.

Handler asosiy kodni **istalgan** mashina ko'rsatmasi orasida uzishi mumkin. Shu bitta fakt qolgan hamma qoidalarning sababi.

### Signal mask: bloklash

Har thread'ning **signal mask**'i (bloklangan signal'lar to'plami) bor. Bloklangan signal yo'qolmaydi: pending to'plamda kutadi va blok olingach yetkaziladi. `sigprocmask()` (ko'p thread'li dasturda `pthread_sigmask()`) uni boshqaradi: `SIG_BLOCK` qo'shadi, `SIG_UNBLOCK` olib tashlaydi, `SIG_SETMASK` to'liq almashtiradi. Bloklash va e'tiborsiz qoldirish bir narsa emas:

- **bloklangan** (blocked) signal pending bo'ladi va keyin yetkaziladi: "kechiktirish";
- **ignore** (SIG_IGN) qilingan signal yaratilgan zahoti tashlanadi: "yo'qotish".

Bloklash kritik bo'limlarni signal'dan himoya qilish uchun ishlatiladi (masalan, global ma'lumotni yangilayotgan paytda). Maska `fork()` da bolaga ko'chadi va `execve()` dan keyin ham saqlanadi. Bu amaliy tuzoq: ota jarayon SIGTERM'ni bloklagan holda `exec` qilsa, yangi dastur ham SIGTERM'ni bloklangan holda boshlaydi va unga `kill -TERM` ta'sir qilmaydi. Bola jarayon ishga tushiruvchi kutubxonalar maskani tozalashi kerak.

### EINTR va SA_RESTART

Bloklangan system call (pipe'dan `read`, `wait`, `accept`) davomida handler chaqirilsa, kernel call'ni to'xtatadi. Handler tugagach ikki yo'l bor: call `EINTR` xatosi bilan qaytadi, yoki handler `SA_RESTART` bilan o'rnatilgan bo'lsa call qayta boshlanadi. `read`, `write`, `wait`, `open` (FIFO), `accept`, `connect`, `flock`, mutex va semaphore kutishlari `SA_RESTART` bilan qayta boshlanadi. Lekin signal(7) ro'yxatidagi qator interfeyslar `SA_RESTART` bilan ham doim `EINTR` beradi: `epoll_wait`, `poll`, `select`, `nanosleep`, `pause`, timeout qo'yilgan socket `recv`'lari va System V IPC. Shuning uchun C kodida har bloklovchi chaqiruvni `EINTR` bo'lganda qayta urinadigan siklga o'rash odat bo'lgan. Python 3.5 dan beri interpreter buni o'zi qiladi (PEP 475), shuning uchun yuqoridagi xato eski kodda yoki C kengaytmalarida uchraydi.

### Async-signal-safe

Handler asosiy kodni uzgani uchun, asosiy kod ichki holatni yarim yangilagan paytda handler xuddi shu holatga tegishi mumkin. `printf` ichida bufer va uning indekslari bor: asosiy kod `printf` o'rtasida uzilib, handler ham `printf` chaqirsa, ikkinchi chaqiruv buzilgan holatni ko'radi. `malloc` ham global ma'lumot tuzilmalari va lock ishlatadi: asosiy kod `malloc` ichida lock ushlab turganda handler `malloc` chaqirsa, bir thread o'zi ushlagan lock'ni kutib qotib qoladi (deadlock). Bu tasodifiy, kam uchraydigan va takrorlash qiyin xato.

POSIX **async-signal-safe** deb ataydigan funksiyalar ro'yxatini beradi (signal-safety(7)): ular qayta kirish xavfsiz yoki signal bilan atomar. Ro'yxatda `write`, `read`, `_exit`, `kill`, `sigaction`, `sem_post`, `dup2`, `open`, `close` bor, `printf`, `malloc`, `free`, `pthread_mutex_lock` va butun stdio yo'q. Shu sababli handler'da faqat uch ish qilinadi: `volatile sig_atomic_t` flag qo'yish, `write()` bilan pipe'ga bayt yozish yoki `_exit()`. Haqiqiy ishni asosiy kod bajaradi.

## Chuqurroq: self-pipe, signalfd va thread'lar

### Self-pipe va signalfd

Asosiy kodning o'zi qachon signal kelganini bilishi kerak. `poll` yoki `epoll_wait` ichida kutayotgan server flag'ni tekshira olmaydi. Klassik yechim - **self-pipe**: dastur pipe yaratadi, handler faqat unga bitta bayt yozadi (`write` async-signal-safe), asosiy sikl esa shu pipe'ning o'qish uchini boshqa fd'lar bilan birga `epoll` ga qo'yadi. Signal oddiy fd hodisasiga aylanadi. Node.js'ning libuv kutubxonasi shunday ishlaydi: C darajasida qisqa handler pipe'ga yozadi, event loop esa JavaScript listener'ni keyin chaqiradi.

Linux 2.6.22 dan **signalfd** buni kernel darajasida beradi: `signalfd(-1, &set, 0)` fd qaytaradi, unga `read()` pending signal'larni `struct signalfd_siginfo` (aniq 128 bayt) ko'rinishida beradi. Signal `read` bilan iste'mol qilinadi. Shart: shu signal'lar avval `sigprocmask` bilan bloklangan bo'lishi kerak, aks holda kernel ularni oddiy yetkazadi. signalfd `select`, `poll`, `epoll` bilan ishlaydi, shuning uchun event loop'li serverlar uchun qulay. `SIGKILL` va `SIGSTOP` signalfd'da ham olinmaydi. Boshqa sinxron variant - `sigwaitinfo()`/`sigtimedwait()`: signal kelguncha thread to'xtab turadi.

### Thread'lar va per-thread maska

Disposition (handler, ignore) jarayon bo'yicha umumiy, lekin maska har thread'da alohida. Jarayonga yo'naltirilgan signal'ni (`kill()`) kernel uni bloklamagan istalgan thread'ga yetkazadi. Shu sababli ko'p thread'li dasturlar odatda hamma thread'larda signal'larni bloklaydi va bitta maxsus thread `sigwait` bilan signal kutadi. Node.js jarayonida buni `/proc/<pid>/task/<tid>/status` da ko'rish mumkin (pastda, real chiqish).

### Siginfo

`SA_SIGINFO` bilan handler `siginfo_t` oladi. Unda `si_signo`, `si_code` (signal qanday paydo bo'lgan: `SI_USER` - `kill()`, `SI_KERNEL`, `SI_QUEUE` - `sigqueue`, `CLD_EXITED` - bola chiqdi), `si_pid` va `si_uid` (yuboruvchi). Xuddi shu ma'lumotni `strace` ham ko'rsatadi, signalfd esa o'z strukturasida beradi.

## Misol: EINTR, maska, self-pipe va signalfd

Birinchi laboratoriya EINTR va `SA_RESTART` farqini ko'rsatadi. Ikki jarayon: o'quvchi bo'sh pipe'dan o'qiydi, yozuvchi 10 birlikdan keyin unga SIGUSR1 yuboradi, yana 10 birlikdan keyin ma'lumot yozadi. O'quvchi `EINTR` bo'lsa qayta urinadi.

```os run
function run(restart: boolean) {
  const k = new os.Kernel();
  k.spawn(function* app(sys) {
    const [r, w] = yield sys.pipe();
    const me = yield sys.getpid();
    let handled = 0;
    yield sys.signal("SIGUSR1", function* (s, sig) { handled++; }, { restart });
    yield sys.fork(function* (s) {
      yield s.close(r);
      yield s.sleep(10);
      yield s.kill(me, "SIGUSR1");
      yield s.sleep(10);
      yield s.write(w, "hello");
      return 0;
    }, "writer");
    yield sys.close(w);
    let tries = 0;
    for (;;) {
      tries++;
      const data = yield sys.read(r);
      if (data === -1 && sys.errno === "EINTR") { yield sys.write(1, `  read -> -1 EINTR (handler: ${handled})\n`); continue; }
      yield sys.write(1, `  read -> ${JSON.stringify(data)} (read chaqiruvlari: ${tries}, handler: ${handled})\n`);
      break;
    }
    return 0;
  }, { name: "app" });
  k.run();
}
console.log("SA_RESTART yo'q:"); run(false);
console.log("SA_RESTART bor:"); run(true);
```

```text
SA_RESTART yo'q:
  read -> -1 EINTR (handler: 1)
  read -> "hello" (read chaqiruvlari: 2, handler: 1)
SA_RESTART bor:
  read -> "hello" (read chaqiruvlari: 1, handler: 1)
```

Handler ikkala holatda ham bir marta ishladi. Farq: birinchi variantda `read` `-1` va `EINTR` bilan qaytdi, ilova qayta chaqirdi (2 ta `read`). `SA_RESTART` bilan kernel call'ni o'zi davom ettirdi va ilova uzilishni umuman sezmadi. Bu model; real Linux'da xuddi shu tajriba C dasturida o'lchandi: `alarm(1)` bilan SIGALRM, ota pipe'dan o'qiydi, bola 2 soniyadan keyin yozadi. `strace` kernel ichidagi qarorni ko'rsatadi:

```bash
strace -f -e trace=rt_sigaction,read,rt_sigreturn ./l58r
```

```text
rt_sigaction(SIGALRM, {sa_handler=0x563a6d208309, sa_mask=[], sa_flags=SA_RESTORER, sa_restorer=0x7f2176045330}, NULL, 8) = 0
[pid  9223] read(3, 0x7fffaf101b00, 16) = ? ERESTARTSYS (To be restarted if SA_RESTART is set)
[pid  9223] --- SIGALRM {si_signo=SIGALRM, si_code=SI_KERNEL} ---
[pid  9223] rt_sigreturn({mask=[]})     = -1 EINTR (Interrupted system call)
read() = -1, errno = Interrupted system call, handler 1 marta ishladi
```

`ERESTARTSYS` kernel ichidagi kod: "call uzildi, SA_RESTART bo'lsa qayta boshla". `sa_flags` da `SA_RESTART` yo'q, shuning uchun `rt_sigreturn` natijasi `-1 EINTR`. `SA_RESTART` bilan (qator `sa_flags=SA_RESTORER|SA_RESTART`):

```text
[pid  9300] read(3, 0x7fff94024840, 16) = ? ERESTARTSYS (To be restarted if SA_RESTART is set)
[pid  9300] --- SIGALRM {si_signo=SIGALRM, si_code=SI_KERNEL} ---
[pid  9300] rt_sigreturn({mask=[]})     = 0
[pid  9300] read(3, "hello", 16)        = 5
```

Bu safar `read` yangidan chaqirildi va ma'lumotni oldi. (`SA_RESTORER` bayrog'ini libc o'zi qo'shadi: u `rt_sigreturn` trampolinini ko'rsatadi.)

Ikkinchi laboratoriya handler ichida shu signal'ning o'zini yana yuborganda nima bo'lishini ko'rsatadi. Default holatda handler davomida signal bloklangan, shuning uchun ikkinchisi pending bo'lib turadi va birinchi handler tugagach alohida ishlaydi (ichma-ich emas).

```os run
const k = new os.Kernel();
k.spawn(function* app(sys) {
  let depth = 0;
  yield sys.signal("SIGUSR1", function* (s, sig) {
    depth++;
    yield s.write(1, `handler kirdi (${depth}-chaqiruv)\n`);
    if (depth === 1) yield s.raise("SIGUSR1");
    yield s.write(1, `handler chiqdi (${depth}-chaqiruv)\n`);
  });
  yield sys.raise("SIGUSR1");
  yield sys.yield();
  yield sys.yield();
  yield sys.write(1, "main davom etdi\n");
  return 0;
}, { name: "app" });
k.run();
```

```text
handler kirdi (1-chaqiruv)
handler chiqdi (1-chaqiruv)
handler kirdi (2-chaqiruv)
handler chiqdi (2-chaqiruv)
main davom etdi
```

Birinchi chaqiruv "chiqdi" ni "ikkinchi kirdi" dan oldin yozdi: signal handler davomida bloklangan edi. `SA_NODEFER` shu qoidani o'chiradi va ichma-ich chaqiruvga yo'l beradi, bu odatda kerak emas.

Uchinchi laboratoriya async-signal-safe qoidasining sababini ko'rsatadi. Handler asosiy kodni load va store o'rtasida uzsa, hisoblagich yangilanishi yo'qoladi. Handler'ni ikkinchi "thread" deb modellaymiz, jadval esa handler asosiy kodning bir lahzasida to'liq ishlagan holatni ifodalaydi: asosiy kod `load`, handler to'liq (`load`, `store`), asosiy kod `store`.

```os run
const spec = {
  shared: { counter: 0 },
  threads: [
    function* (t: any) { const v = yield t.load("counter"); yield t.store("counter", v + 1); },
    function* (t: any) { const v = yield t.load("counter"); yield t.store("counter", v + 1); },
  ],
};
const r = os.threads.run(spec, { schedule: [0, 1, 1, 0] });
console.log("kutilgan: 2, hosil bo'lgan:", r.final.counter);
console.log(r.trace.join("\n"));
```

```text
kutilgan: 2, hosil bo'lgan: 1
T0: load("counter") -> 0
T1: load("counter") -> 0
T1: store("counter", 1)
T0: store("counter", 1)
```

Asosiy kod eski qiymatni (0) o'qib turgan paytda handler uni 1 qildi, keyin asosiy kod ham 1 yozdi: bir oshirish yo'qoldi. `printf` va `malloc` ichida xuddi shunday, lekin ko'p o'zgaruvchili va lock bilan. Shuning uchun handler'da global holatga tegmaslik kerak, faqat `sig_atomic_t` flag yoki `write`.

To'rtinchi laboratoriya self-pipe: handler faqat pipe'ga bayt yozadi, asosiy kod esa o'sha pipe'dan o'qib, tozalashni o'z kontekstida bajaradi. `SA_RESTART` bilan asosiy `read` handler'dan keyin davom etadi va yozilgan baytni oladi.

```os run
const k = new os.Kernel();
k.spawn(function* app(sys) {
  const [r, w] = yield sys.pipe();
  const me = yield sys.getpid();
  yield sys.signal("SIGTERM", function* (s, sig) { yield s.write(w, "T"); }, { restart: true });
  yield sys.fork(function* (s) { yield s.sleep(5); yield s.kill(me, "SIGTERM"); }, "sender");
  const b = yield sys.read(r, 1);
  yield sys.write(1, `main ${JSON.stringify(b)} o'qidi: tozalash va chiqish\n`);
  return 0;
}, { name: "app" });
k.run();
```

```text
main "T" o'qidi: tozalash va chiqish
```

Handler bitta `write` qildi, hamma haqiqiy ish (fayllarni yopish, ulanishlarni tugatish, loglarni yozish) asosiy kodda, signal-safe bo'lishi shart emas joyda bajarildi.

### signalfd: real bayt-bayt

Real Linux'da signalfd'ni C dasturi bilan tekshirdik: SIGUSR1 bloklangan, `signalfd` olingan, bola ota'ga `kill(getppid(), SIGUSR1)` qiladi, ota `read()` qiladi. `strace` ko'rsatadi:

```bash
strace -f -e trace=signalfd4,read,rt_sigprocmask ./l58s
```

```text
rt_sigprocmask(SIG_BLOCK, [USR1], NULL, 8) = 0
signalfd4(-1, [USR1], 8, 0)             = 3
[pid  2955] read(3, "\n\0\0\0\0\0\0\0\0\0\0\0\214\v\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0"..., 128) = 128
```

`read` aniq 128 bayt qaytardi. Dastur strace'siz ishga tushirilganda birinchi 32 baytni o'zi chop etdi:

```text
read() = 128 bayt, ssi_signo = 10, ssi_pid = 2949 (bola), ssi_uid = 0
0a 00 00 00 00 00 00 00 00 00 00 00 85 0b 00 00
00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00
```

Shu baytlarni `signalfd_siginfo` tuzilmasi bo'yicha o'qiymiz (little-endian: x86-64). Maydonlar man sahifadagi tartibda: `ssi_signo`, `ssi_errno`, `ssi_code`, `ssi_pid`, `ssi_uid`, `ssi_fd`, `ssi_tid`...

```os run
const bytes = new Uint8Array(128);
bytes.set(os.hex("0a000000 00000000 00000000 850b0000 00000000 00000000 00000000 00000000"));
const rd = new os.Reader(bytes, 0, { little: true });
const si = {
  ssi_signo: rd.u32(), ssi_errno: rd.u32(), ssi_code: rd.u32(), ssi_pid: rd.u32(),
  ssi_uid: rd.u32(), ssi_fd: rd.u32(), ssi_tid: rd.u32(), ssi_band: rd.u32(),
};
console.log(os.signalName(si.ssi_signo), "yuboruvchi PID", si.ssi_pid, "UID", si.ssi_uid, "si_code", si.ssi_code, "(0 = SI_USER, kill())");
console.log("struktura o'lchami:", bytes.length, "bayt");
```

```text
SIGUSR1 yuboruvchi PID 2949 UID 0 si_code 0 (0 = SI_USER, kill())
struktura o'lchami: 128 bayt
```

Maydonlar `os.signalName(10)` = SIGUSR1, `ssi_pid` = `0x0b85` = 2949 (little-endian: `85 0b 00 00`). Handler yozish o'rniga, struktura signal haqidagi hamma ma'lumotni oddiy `read()` bilan beradi va event loop'ga tabiiy ulanadi.

### Real jarayonlarning signal maskalari

`/proc/<pid>/status` jarayonning signal holatini beradi. Quyida real Node.js jarayoni (asosiy thread), unda `process.on` bilan `SIGTERM`, `SIGHUP` va `SIGUSR2` uchun listener o'rnatilgan.

```bash
node app.js & grep -E '^(SigPnd|ShdPnd|SigBlk|SigIgn|SigCgt)' /proc/$!/status
```

```text
SigPnd:	0000000000000000
ShdPnd:	0000000000000000
SigBlk:	0000000000000000
SigIgn:	0000000001001000
SigCgt:	0000000100004e03
```

`SigIgn` 0x1001000: 12-bit va 24-bit, ya'ni SIGPIPE (13) va SIGXFSZ (25): Node.js runtime'i SIGPIPE'ni o'zi ignore qiladi (60-darsda bu `EPIPE` xatosiga olib keladi). `SigCgt` 0x100004e03: bitlar 0, 1, 9, 10, 11, 14 va 32, ya'ni SIGHUP, SIGINT, SIGUSR1 (Node.js uni debugger uchun band qiladi), SIGSEGV (runtime o'zi o'rnatgan), SIGUSR2, SIGTERM va thread kutubxonasi ichki ishlatadigan 33-signal. Bizning uch handler (HUP, USR2, TERM) shu ro'yxatda. Mask thread bo'yicha alohida:

```bash
for t in /proc/$p/task/*; do echo "$(cat $t/comm): $(grep SigBlk $t/status)"; done
```

```text
node: SigBlk:	0000000000000000
DelayedTaskSche: SigBlk:	0000000000000200
node: SigBlk:	0000000000000200
node: SigBlk:	0000000000000200
node: SigBlk:	0000000000000200
node: SigBlk:	0000000000000200
node: SigBlk:	fffffffe7ffbfeff
```

Asosiy thread hech narsani bloklamaydi, yordamchi thread'larda `0x200` (10-signal SIGUSR1) bloklangan: shunda SIGUSR1 doim asosiy thread'ga yetadi. `SigIgn` va `SigCgt` esa jarayon uchun bitta, thread'lar orasida farq qilmaydi.

Endi Node.js'da JavaScript listener'ning kechikishi. Bu jarayon `for (;;) {}` bilan band, SIGTERM listener'i bor:

```bash
node busy.js & kill -TERM $!; sleep 1; kill -0 $! && echo "1 soniyadan keyin ham tirik"
```

```text
1 soniyadan keyin ham tirik
SigPnd:	0000000000000000
ShdPnd:	0000000000000000
SigCgt:	0000000100004602
```

`SigPnd` bo'sh: signal pending emas, kernel uni C darajasidagi libuv handler'iga bergan. `SigCgt` da SIGTERM biti (0x4000) bor. Lekin JavaScript listener'i faqat event loop aylanganda chaqiriladi, sikl esa hech qachon qaytmaydi. Jarayonni faqat SIGKILL (kod 137) to'xtatdi.

### Mashq: signal maskasini o'qish

`/proc/<pid>/status` maskalarini odam o'qiydigan ko'rinishga keltiradigan kichik asbob yozing. Maskalar 64 bitli hex, shuning uchun `BigInt` kerak.

```os run
// Real Node.js jarayonining asosiy thread'i (process.on SIGTERM, SIGHUP, SIGUSR2 bilan):
const nodeStatus = [
  "SigQ:\t0/64259", "SigPnd:\t0000000000000000", "ShdPnd:\t0000000000000000",
  "SigBlk:\t0000000000000000", "SigIgn:\t0000000001001000", "SigCgt:\t0000000100004e03",
].join("\n");

function field(status: string, name: string): string {
  // TODO: "Name:\tvalue" qatoridan value ni qaytaring
  return "";
}

function maskNames(hex: string): string[] {
  // TODO: BigInt("0x" + hex); n-signal n-1 bitga mos; nom - os.signalName(n)
  return [];
}

function caught(status: string, sigName: string): boolean {
  // TODO: SigCgt maskasida shu signal bormi
  return false;
}

console.log(maskNames(field(nodeStatus, "SigIgn")));
console.log(caught(nodeStatus, "SIGTERM"));
```

```os test
const sleepStatus = "SigBlk:\t0000000000000000\nSigIgn:\t0000000000000001\nSigCgt:\t0000000000000000";
check("field SigCgt qiymatini to'liq qaytaradi", () => field(nodeStatus, "SigCgt") === "0000000100004e03");
check("field mavjud bo'lmagan nom uchun bo'sh matn", () => field(nodeStatus, "SigXyz") === "");
check("SigIgn: SIGPIPE va SIGXFSZ", () => JSON.stringify(maskNames("0000000001001000")) === '["SIGPIPE","SIGXFSZ"]');
check("faqat raqamli hex (4002) bit bo'yicha o'qiladi: SIGINT, SIGTERM", () => JSON.stringify(maskNames("0000000000004002")) === '["SIGINT","SIGTERM"]');
check("64-bit: 8000000000000000 -> 64-signal", () => maskNames("8000000000000000").length === 1 && maskNames("8000000000000000")[0] === os.signalName(64));
check("caught: node SIGTERM'ni ushlaydi, sleep ushlamaydi", () => caught(nodeStatus, "SIGTERM") && !caught(sleepStatus, "SIGTERM"));
```

## Qachon qo'llamaslik kerak

Handler ichida murakkab ish qilmang. Log yozish, ulanishlarni yopish, ma'lumotlar bazasiga murojaat va hatto oddiy `printf` handler uchun xavfli. Faqat flag yoki bitta `write`. Node.js'da bu qoida o'zgaradi: JavaScript listener oddiy event loop kodida ishlaydi, shuning uchun u erkin (async ishlar, log, `server.close()`). Lekin bu ham xavfsizlik emas, kechikish: listener sinxron kod tugamaguncha chaqirilmaydi.

`SA_RESTART` hamma narsani hal qilmaydi. `epoll_wait`, `poll`, `select`, `nanosleep` unga qaramay `EINTR` beradi, shuning uchun event loop'lar `EINTR` ni o'zlari qayta ishlashi kerak. Signal'ni bloklashni ham ortiqcha ishlatmang: uzoq bloklangan signal (masalan SIGTERM) jarayonni o'chirib bo'lmaydigan qiladi, va maska `exec` dan keyin ham saqlanadi.

signalfd hamma narsaga mos emas: ko'p thread'li dasturda signal'ni bloklamagan thread'ga kernel baribir oddiy yetkazishi mumkin, shuning uchun maska hamma thread'larda o'rnatilishi kerak. Oddiy dasturlar uchun, ayniqsa Node.js'da, `process.on('SIGTERM')` yetarli, signalfd C, Rust va Go'dagi tizim dasturlari uchun. Go kabi runtime'lar signal'ni o'zi qayta ishlaydi va kanalga uzatadi.

Va nihoyat, signal'ni chaqiruv mexanizmi sifatida ishlatmang: standart signal birlashadi (57-dars), `SIGUSR1` Node.js'da debugger uchun band, real-time signal'lar esa portativ emas.

## Production'da

C, Python kengaytmasi yoki Go-cgo kodida `EINTR` ni tekshirmagan bloklovchi chaqiruvni toping: `strace -f -e trace=rt_sigaction,rt_sigprocmask -p <pid>` signal sozlamalarini va `ERESTARTSYS` / `EINTR` natijalarini ko'rsatadi. Kutubxona o'zi qayta urinishini hujjatdan tekshiring.

Jarayon `SIGTERM` ga javob bermasa: `grep -E '^(SigBlk|SigIgn|SigCgt|SigPnd)' /proc/<pid>/status`. `SigCgt` da 15-signal biti (`0x4000`) bo'lmasa, handler o'rnatilmagan. `SigBlk` da bo'lsa, jarayon uni bloklagan (ko'pincha `exec` dan oldin meros qolgan maska). `SigIgn` da bo'lsa, kimdir ignore qilgan (`nohup`, `trap '' TERM`). `SigPnd` va `ShdPnd` da bo'lsa, signal kutib turibdi va jarayon uni olmayapti. Node.js'da bundan tashqari event loop kechikishini ham o'lchang (`perf_hooks.monitorEventLoopDelay`): sinxron og'ir ish shutdown listener'ini kechiktiradi.

Bola jarayon ishga tushiradigan kod (Node.js `child_process`, supervisor, CI runner) bolaga bloklangan signal'lar maskasini meros qoldirmayotganiga ishonch hosil qiling. Konteynerlarda yana bir narsa: PID 1 handler'siz signal olmaydi (59-darsda batafsil).

## Xulosa

- Handler asosiy kodni istalgan joyda uzadi. Kernel signal frame'ni user stack'ga yozadi, `rt_sigreturn` uni tiklaydi. Shu sababli handler'da faqat async-signal-safe chaqiruvlar: `write`, `_exit`, `sig_atomic_t` flag. `printf` va `malloc` yo'q.
- Blocked signal pending bo'lib kutadi (kechikish), ignore qilingani yo'qoladi. Maska thread bo'yicha, `fork` va `exec`dan keyin ham saqlanadi.
- Bloklangan system call handler'dan keyin `EINTR` bilan qaytadi yoki `SA_RESTART` bilan qayta boshlanadi. `epoll_wait`, `poll`, `select`, `nanosleep` doim `EINTR` beradi, shuning uchun qayta urinish sikli kerak.
- Signal'ni fd hodisasiga aylantirish: self-pipe (libuv shunday qiladi) yoki `signalfd` (128 baytlik struktura, avval `sigprocmask` bilan bloklash shart).
- `/proc/<pid>/status` dagi `SigBlk`, `SigIgn`, `SigCgt`, `SigPnd` hex maskalari: `n`-signal `n-1`-bit. Node.js SIGPIPE'ni ignore qiladi, SIGTERM listener'i esa event loop band bo'lsa kechikadi.
