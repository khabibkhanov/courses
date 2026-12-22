---
n: 60
slug: pipe-fifo
title: "Pipe va FIFO ichida: buffer va SIGPIPE"
summary: "Pipe kernel ichidagi cheklangan bufer: 16 sahifa (65536 bayt), bo'sh pipe'dan o'qish bloklanadi, to'la pipe'ga yozish bloklanadi. Yozuvchilar yopilsa o'quvchi EOF oladi, o'quvchilar yopilsa yozuvchi SIGPIPE yoki EPIPE oladi, shuning uchun bola jarayonda ortiqcha fd'ni yopish shart. PIPE_BUF (4096) atomarligi real 3 yozuvchi bilan o'lchanadi, F_SETPIPE_SZ va pipe-max-size, FIFO ochilishidagi kutish (wait_for_partner), yes | head'dagi 141, Node.js'da SIGPIPE ignore bo'lgani uchun EPIPE xatosi va spawn'dagi stdout o'qilmasa bola qotib qolishi. Laboratoriyada bufer to'lishi, EOF va SIGPIPE modellanadi."
duration: 60
sources:
  - id: man-pipe7
    note: "pipe(7): bloklanish qoidalari, EOF va SIGPIPE/EPIPE, pipe capacity, PIPE_BUF atomarligi, /proc/sys/fs/pipe-* fayllari"
  - id: man-pipe
    note: "pipe(2), pipe2(2): O_NONBLOCK, O_CLOEXEC, O_DIRECT (packet rejimi)"
  - id: man-fifo
    note: "fifo(7): ochilish blokirovkasi, O_NONBLOCK bilan ochish, SIGPIPE, mkfifo"
  - id: man-fcntl
    note: "fcntl(2): F_GETPIPE_SZ, F_SETPIPE_SZ va ularning cheklovlari"
quiz:
  - q: "CI skriptida `set -eo pipefail` yoqilgan va `./generate-report | head -1` buyrug'i ba'zan butun skriptni 141 kodi bilan to'xtatadi. Nima bo'lyapti?"
    options:
      - "`head` bitta qatorni o'qib bo'lgach xato beradi, `pipefail` esa shu xatoni ko'rsatadi"
      - "`generate-report` xotira yetmay o'ldirilgan: 141 kodi OOM killer signal'iga to'g'ri keladi"
      - "`head` chiqib ketgach yozuvchi SIGPIPE oladi: 128 + 13 = 141, `pipefail` buni ushlaydi"
      - "141 `head` ning standart kodi: u kirishda ortiqcha qator qolganini shunday bildiradi"
    answer: 2
    explain: "Pipeline o'quvchisi tugasa, yozuvchi keyingi `write` da SIGPIPE oladi va default harakat bilan o'ladi. `pipefail` pipeline'ning har qismining kodini hisobga oladi. Yechim: 141 ni kutilgan holat deb qabul qilish (masalan, yozuvchi jarayonning kodini alohida tekshirish) yoki `head` o'rniga butun chiqishni o'qib, keyin kesadigan usul."
  - q: "Ota jarayon pipe yaratdi, `fork()` qildi. Bola yozadi va chiqadi, ota esa `read()` siklida EOF kutadi, lekin abadiy bloklanib qoladi. Nima unutilgan?"
    options:
      - "Bola yozib bo'lgach `fsync()` chaqirmagan, ma'lumot pipe buferida tiqilib qolgan"
      - "Ota o'zidagi yozuv uchini yopmagan: yozuvchilar soni nolga tushmaydi, EOF kelmaydi"
      - "Pipe sig'imi `F_SETPIPE_SZ` bilan oshirilmagan, shuning uchun EOF belgisi sig'may qolgan"
      - "Ota `SIGPIPE` ni ignore qilmagan, shuning uchun bola chiqqach `read()` uyg'onmaydi"
    answer: 1
    explain: "EOF faqat pipe'ning HAMMA yozuv uchlari yopilgandagina keladi. `fork()` fd'larni nusxalaydi, ota o'zida ham yozuv uchini ushlab turibdi, demak yozuvchilar soni 1 qoladi. Laboratoriyada ham `read` bloklanib qoldi. Qoida: har jarayon o'ziga keraksiz uchini yopadi."
  - q: "Node.js skripti `node gen.js | head -1` bilan ishga tushirildi va `Error: write EPIPE` bilan ishdan chiqdi, SIGPIPE'dan jim o'lgan C dasturidan farqli. Nega?"
    options:
      - "Node.js SIGPIPE'ni ignore qiladi: `write` EPIPE qaytaradi va 'error' event chiqadi"
      - "Node.js pipe o'rniga vaqtinchalik fayl ishlatadi va fayl yopilsa EPIPE chiqadi"
      - "`head` chiqishda Node.js'ga SIGTERM yuboradi, Node uni EPIPE xatosi deb ko'rsatadi"
      - "Node.js SIGPIPE'ni EPIPE'ga aylantirib ko'rsatadi, jarayon esa baribir 141 bilan chiqadi"
    answer: 0
    explain: "Real Node.js jarayonida `SigIgn` maskasida SIGPIPE biti yoqilgan (58-dars). `write(2)` SIGPIPE ignore bo'lsa EPIPE qaytaradi, Node bu xatoni stream 'error' event'iga aylantiradi, handler yo'q bo'lsa jarayon 1 kod bilan tugaydi. Yechim: `process.stdout.on('error', ...)` da `EPIPE` ni jimgina qabul qilish."
  - q: "Ikkita jarayon bitta pipe'ga ketma-ket log qatorlari yozmoqda. Qatorlar 200 bayt. Yozuvchilar soni oshirilganda ba'zan qatorlar aralashib ketdi. Qaysi shartda bu bo'lishi MUMKIN emas?"
    options:
      - "Har qator bitta `write()` bilan yozilsa: n <= PIPE_BUF (4096) yozuv atomar"
      - "Har qator `printf` stdio buferi orqali bir necha `write` ga bo'linib chiqsa"
      - "Har bir qator 200 KB bo'lib, baribir bitta `write()` chaqiruvi bilan yozilsa"
      - "Pipe sig'imi 64 KB dan kichik qilinib, qatorlar bir necha bo'lakda yozilsa"
    answer: 0
    explain: "POSIX va Linux: PIPE_BUF (4096) baytgacha bo'lgan yozuv atomar. Agar qator bir necha `write` ga bo'linsa (stdio bufer tugab, yarim qator yozilsa), yarmi boshqa jarayon yozuvi bilan aralashishi mumkin. Real o'lchovda 60000 baytlik yozuvlar uch yozuvchida yuzlab marta aralashdi, 100 va 4096 baytlilar bir marta ham."
  - q: "`ls -l` chiqishida `prw-r--r-- 1 root root 0 ... /var/run/app.fifo`. Fayl hajmi 0. Dastur unga yozayotgan paytda hech kim o'qimasa nima bo'ladi?"
    options:
      - "Ma'lumot diskdagi faylga yoziladi va o'quvchi uni keyin o'qiydi"
      - "`open()` o'quvchini kutib bloklanadi (O_NONBLOCK: `ENXIO`)"
      - "Kernel ma'lumotni tashlaydi va yozuvchi xatosiz davom etaveradi"
      - "Kernel FIFO'ni oddiy faylga aylantirib, baytlarni unda saqlaydi"
    answer: 1
    explain: "FIFO fayl tizimida faqat nom; ma'lumot kernel bufer'ida, diskka tushmaydi (hajm 0). Ochilishda ikkala uch kerak: blokirovkali `open` sherikni kutadi (real tajribada wchan `wait_for_partner`). O_NONBLOCK bilan faqat o'qish uchun ochish darhol o'tadi, faqat yozish uchun ochish (o'quvchi yo'q bo'lsa) `ENXIO` beradi."
  - q: "Node.js `child_process.spawn` bilan ishga tushirilgan bola 200 KB stdout yozadi, ota jarayon `stdout` ga 'data' listener qo'shmagan. Bola nima qiladi?"
    options:
      - "Bola bufer to'lgach ortiqcha chiqishni tashlab yuboradi va ishini davom ettiradi"
      - "Node.js ota tomonda cheksiz bufer ajratadi, shuning uchun bola to'xtamasdan tugaydi"
      - "Bola darhol SIGPIPE oladi, chunki ota 'data' listener qo'shmagani uchun o'qish uchi yopiq"
      - "Bola bufer to'lganda `write` da bloklanadi va ota o'qishni boshlagach davom etadi"
    answer: 3
    explain: "Real tajribada bola `sock_alloc_send_pskb` da qotib qoldi (libuv stdio uchun pipe emas, socketpair ishlatadi) va ota o'qishni boshlagach 200000 baytni to'liq berdi. Xulosa: bola jarayonning stdout va stderr'ini har doim o'qing yoki `stdio: 'ignore'`/`'inherit'` qiling."
  - q: "Nega pipe kapasitetiga tayanib dastur yozish tavsiya etilmaydi (masalan, 'bir marta 64 KB yozsam bloklanmayman')?"
    options:
      - "Pipe sig'imi hamma tizimda 4096 bayt, kattaroq yozuv esa doim bloklanib qoladi"
      - "Pipe'ga yozish hech qachon bloklanmaydi, ortiqcha baytlar jimgina tashlab yuboriladi"
      - "Sig'im amalga oshirishga bog'liq va sozlama, limit yoki rejim bilan o'zgaradi"
      - "Sig'imni faqat root o'qiy oladi, oddiy dastur uni oldindan bila olmaydi"
    answer: 2
    explain: "man sahifa aniq aytadi: ilova sig'imga tayanmasligi, o'quvchi ma'lumotni imkon qadar tez iste'mol qilishi kerak. Real o'lchovda default 65536, `F_SETPIPE_SZ(100000)` 131072 ga yaxlitlandi, packet rejimida bir baytlik yozuvlar bilan faqat 16 ta joy bor. Boshqa tizimlarda (macOS, BSD) sig'im boshqacha."
task:
  title: "Pipe'ga nechta yozuv sig'adi"
  prompt: |
    `completed(pipeSize, chunk)` funksiyasini yozing: `pipeSize` sig'imli pipe'ga `chunk` uzunlikdagi matnni ketma-ket yozadigan jarayon yarating va to'lgunga qadar **tugagan** `write` chaqiruvlari sonini qaytaring.

    Model qoidasi (Linux bilan bir xil): joy bo'lsa `write` darhol tugaydi; joy yetmasa pipe'ga sig'ganini yozadi va qolgani uchun bloklanadi (bunday `write` tugamagan hisoblanadi). Reader yo'q, shuning uchun jarayon abadiy bloklanadi va `k.run()` `idle` bilan qaytadi.

    Natija: `completed(100, 1) = 100` (bir baytlik yozuvlar sig'imni aniq beradi), `completed(100, 30) = 3` (to'rtinchisi qisman yozildi va bloklandi). Shu farq nega katta yozuv bilan sig'imni o'lchab bo'lmasligini ko'rsatadi.
  lang: ts
  starter: |
    function completed(pipeSize: number, chunk: number): number {
      const k = new os.Kernel({ pipeSize });
      let done = 0;
      k.spawn(function* writer(sys) {
        const [r, w] = yield sys.pipe();
        // TODO: chunk uzunlikdagi matnni ketma-ket yozing va har tugagan write'ni sanang.
        // To'lganda write bloklanadi va natija qaytmaydi.
        return 0;
      }, { name: "writer" });
      k.run();
      return done;
    }

    console.log(completed(100, 1), completed(100, 30));
  solution: |
    function completed(pipeSize: number, chunk: number): number {
      const k = new os.Kernel({ pipeSize });
      let done = 0;
      k.spawn(function* writer(sys) {
        const [r, w] = yield sys.pipe();
        for (;;) {
          yield sys.write(w, "x".repeat(chunk));
          done++;
        }
      }, { name: "writer" });
      k.run();
      return done;
    }

    console.log(completed(100, 1), completed(100, 30));
  solutionNotes: |
    - `write` bloklangach generator `yield` dan qaytmaydi, shuning uchun `done++` faqat tugagan chaqiruvlar uchun bajariladi. Sikl `for (;;)` bo'lsa ham cheksiz aylanmaydi: bloklangan jarayon scheduler'da to'xtab turadi va `k.run()` `idle` bilan tugaydi.
    - Bir baytlik yozuvlar bilan tugagan chaqiruvlar soni sig'imga teng. Katta bo'lakda oxirgi `write` pipe'ning qolgan joyini to'ldirib, keyin bloklanadi: bu bayt'lar pipe'da bor, lekin sanalmaydi. Shu sabab `completed(100, 30)` 3 beradi, garchi pipe'da 100 bayt turgan bo'lsa ham.
    - Bu real Linux'ning blokirovkali `write` xulq-atvoriga mos: n > PIPE_BUF bo'lgan yozuv to'liq yozilguncha bloklanadi va sig'ganini oldin yozadi.
    - Modelda joy faqat bayt hisobida; real Linux'da pipe 16 sahifa slotli halqa va packet rejimida har yozuv alohida slot egallaydi (darsdagi real o'lchov: 16 ta).
  checklist:
    - "Pipe va yozuvchi jarayon yaratiladi, `pipeSize` `new os.Kernel` ga beriladi"
    - "Har tugagan `write` dan keyin hisoblagich oshadi"
    - "To'lganda `write` bloklanadi va sikl o'zi to'xtaydi (qo'shimcha chiqish sharti kerak emas)"
    - "`chunk` pipe'ga bo'linmasa oxirgi qisman yozuv sanalmaydi"
---

## Muammo

CI skriptingiz `generate-report | head -1` ni ishlatadi va `set -o pipefail` yoqilgan: ba'zan butun skript sababsiz 141 kodi bilan to'xtaydi. Node.js dasturingiz `child_process.spawn` bilan `ffmpeg` ishga tushiradi, kichik fayllar bilan hammasi yaxshi, 200 KB dan katta chiqishda esa bola jarayon qotib qoladi va CPU'ni ishlatmaydi. `node gen.js | head -1` esa `Error: write EPIPE` bilan yiqiladi, xuddi shu mantiqli C dasturi jimgina o'ladi. Log aggregator uchun yaratilgan FIFO'ga `echo` qilsangiz terminal osilib qoladi.

Bularning hammasi bitta mexanizm: **pipe**, jarayonlar orasidagi kernel ichidagi cheklangan bufer. Shell'dagi `|` belgisi uni har kuni ishlatadi, lekin uning qoidalari (bufer to'lganda nima bo'ladi, EOF qachon keladi, nega SIGPIPE) ko'pchilik tomonidan bilinmaydi. Bu darsda pipe va nomli turi FIFO'ning ichini, laboratoriyada modelni va real Linux'da o'lchovlarni ko'ramiz.

## Asosiy g'oya

### Pipe nima

**Pipe** (konveyer) - bir yo'nalishli bayt oqimi: bir uchi (write end) ga yozilgan ma'lumot ikkinchi uchi (read end) dan o'qiladi. `pipe(2)` system call'i ikkita fd qaytaradi: `fd[0]` o'qish, `fd[1]` yozish uchun. Pipe anonim: unga fayl nomi yo'q, shuning uchun unga faqat fd'ni meros qilib olgan jarayonlar (odatda `fork()` dan keyin ota va bola) ega bo'ladi. Shell `a | b` da pipe yaratadi, ikkita bola `fork` qiladi va `dup2` bilan birining stdout'ini, ikkinchisining stdin'ini pipe'ga ulaydi (shell tomoni 10-darsda, `fork` va `dup2` mexanizmi 18 va 65-darslarda).

```mermaid
flowchart LR
    A["jarayon a (write end, fd 1)"] -->|"write()"| P["kernel pipe buferi, 16 sahifa"]
    P -->|"read()"| B["jarayon b (read end, fd 0)"]
```

Pipe **bayt oqimi**: xabar chegaralari yo'q. Yozuvchi 100 + 200 bayt yozsa, o'quvchi 300 bayt bitta `read` bilan olishi ham, 7 baytdan olishi ham mumkin. Chegara kerak bo'lsa, o'zingiz belgilaysiz (uzunlik prefiksi yoki ajratuvchi qator). Pipe'ga `lseek` qilib bo'lmaydi va ma'lumot hech qachon diskka tushmaydi: u faqat kernel xotirasida.

### Uch qoida: bloklanish, EOF, SIGPIPE

Pipe xulq-atvori to'rt hodisa bilan to'liq tavsiflanadi (pipe(7)):

1. **Bo'sh pipe'dan o'qish** bloklanadi: ma'lumot yetib kelguncha jarayon uxlaydi.
2. **To'la pipe'ga yozish** bloklanadi: o'quvchi joy bo'shatguncha jarayon uxlaydi. Bu pipe'ning orqaga bosimi (backpressure): sekin o'quvchi tez yozuvchini avtomatik to'xtatadi.
3. **Hamma yozuv uchlari yopilsa**, o'quvchi `read` da `0` oladi, ya'ni EOF (fayl oxiri).
4. **Hamma o'qish uchlari yopilsa**, yozuvchi `write` da SIGPIPE oladi. Jarayon bu signal'ni ignore qilsa yoki ushlasa, `write` `EPIPE` xatosi bilan qaytadi.

Bu yerda eng ko'p xato qilinadigan nuqta: "hamma uchlari". `fork()` har fd'ni nusxalaydi, shuning uchun ota va bola ikkalasi ham ikkala uchni ushlab turadi. Hech kim ortiqchasini yopmasa, yozuvchilar soni hech qachon nolga tushmaydi va o'quvchi EOF'ni umuman ko'rmaydi. Shu sababli "har jarayon o'ziga keraksiz uchni yopadi" qoidasi.

### Sig'im va atomarlik

Pipe'ning bufer hajmi cheklangan. Linux 2.6.11 dan 16 sahifa, ya'ni 4096 baytlik sahifada 65536 bayt. Uni `fcntl(fd, F_SETPIPE_SZ, n)` bilan o'zgartirish mumkin (`F_GETPIPE_SZ` bilan o'qiladi). Oddiy foydalanuvchi uchun yuqori chegara `/proc/sys/fs/pipe-max-size` (default 1 MiB), undan ortig'iga `CAP_SYS_RESOURCE` kerak. Foydalanuvchi bo'yicha jami pipe sahifalari ham cheklangan (`pipe-user-pages-soft` va `pipe-user-pages-hard`). Man sahifa ilovaga sig'imga tayanmaslikni tavsiya etadi: o'quvchi ma'lumotni kelishi bilan iste'mol qilishi kerak.

**PIPE_BUF** (Linux'da 4096 bayt) atomarlik chegarasi: ko'pi bilan shu uzunlikdagi bitta `write` ma'lumotni uzluksiz yozadi, ya'ni bir nechta yozuvchi bo'lsa ham boshqa yozuvlar uning o'rtasiga kirmaydi. Undan uzunroq yozuv bo'laklanib, boshqa yozuvchilar bilan aralashishi mumkin. Shuning uchun ko'p yozuvchili log pipe'iga qatorlarni bitta `write` bilan 4096 baytdan kam yozish kerak.

## Chuqurroq: kernel ichida, FIFO va signal

### Halqa bufer

Kernel pipe'ni `struct pipe_inode_info` ko'rinishida saqlaydi: ichida halqa (circular array) `bufs`, unda har bir element `struct pipe_buffer` va bitta sahifaga ko'rsatadi. Default 16 ta slot (`PIPE_DEF_BUFFERS = 16`), o'qiluvchi (`rd_wait`) va yozuvchi (`wr_wait`) uchun alohida kutish navbatlari, shuningdek `readers` va `writers` hisoblagichlari. EOF va SIGPIPE shu hisoblagichlar nolga tushishidan kelib chiqadi (`fs/pipe.c` da SIGPIPE `send_sig(SIGPIPE, current, 0)` bilan yuboriladi).

Yozuv kichik bo'lsa, kernel uni oxirgi sahifaga qo'shadi (`PIPE_BUF_FLAG_CAN_MERGE` bayrog'i), shuning uchun bir baytlik yozuvlar slotlarni yeb qo'ymaydi: darsdagi o'lchovda 1 baytlik yozuvlar bilan ham 65536 bayt sig'di. Istisno: `pipe2(O_DIRECT)` (Linux 3.4 dan) **packet rejimi**, har yozuv alohida paket va alohida slot: bir baytlik yozuvlar bilan faqat 16 ta paket sig'adi.

### FIFO

**FIFO** (named pipe) - fayl tizimida nomi bor pipe. `mkfifo` yoki `mknod` bilan yaratiladi, `ls -l` da turi `p`, hajmi har doim 0, chunki ma'lumot diskka yozilmaydi: nom faqat "uchrashuv nuqtasi". Kernel har ochilgan FIFO uchun bitta pipe obyekti yaratadi, undan keyingi I/O oddiy pipe bilan bir xil. Farq ochilishda: blokirovkali `open(O_RDONLY)` yozuvchi paydo bo'lguncha, `open(O_WRONLY)` esa o'quvchi paydo bo'lguncha kutadi. `O_NONBLOCK` bilan faqat o'qish uchun ochish darhol muvaffaqiyatli, faqat yozish uchun ochish esa `ENXIO` bilan yiqiladi. Linux'da `O_RDWR` bilan ochish doim o'tadi, bu o'quvchisiz yozish uchun ishlatiladigan nostandart hiyla va o'z-o'zi bilan deadlock xavfini tug'diradi.

### SIGPIPE va Node.js

SIGPIPE'ning default harakati Term, shuning uchun `yes | head -1` da `yes` o'ladi va `$?` 141 (128 + 13, 57-dars). Bu normal xulq: `head` o'z ishini tugatdi, yozuvchini to'xtatishning eng arzon yo'li. Lekin Node.js ishga tushganda SIGPIPE'ni ignore qiladi (58-darsdagi `SigIgn` maskasi: 0x1000 bit), shuning uchun yozuv xatosi signal emas, `EPIPE` xatosi sifatida qaytadi va stream'ning `'error'` event'iga aylanadi. Handler bo'lmasa bu ushlanmagan xato va jarayon 1 kodi bilan tugaydi.

Yana bir real tafsilot: `child_process.spawn` ning `'pipe'` stdio'si aslida pipe emas, **socketpair** (Unix domain socket juftligi, 61-dars). Bola jarayon fd'lari `/proc/<pid>/fd` da `socket:[...]` ko'rinadi, oddiy shell pipeline'idagi esa `pipe:[...]`. Sig'im qoidalari boshqa (socket bufer'i), lekin mantiq bir xil: o'qilmasa, yozuvchi to'lgach bloklanadi.

## Misol: bufer, EOF va SIGPIPE

Birinchi laboratoriya to'la pipe'dagi yozuvchini ko'rsatadi. Pipe sig'imi 100 bayt, yozuvchi 30 baytlik to'rtta yozuv qiladi. Uchtasi sig'adi (90 bayt), to'rtinchisi 10 baytni yozib, qolgan 20 uchun bloklanadi. Reader 20 birlikdan keyin 50 bayt o'qiydi va joy ochiladi.

```os run
const k = new os.Kernel({ pipeSize: 100 });
k.spawn(function* app(sys) {
  const [r, w] = yield sys.pipe();
  yield sys.fork(function* writer(s) {
    yield s.close(r);
    for (let i = 0; i < 4; i++) yield s.write(w, "a".repeat(30));
    yield s.write(1, "writer: hamma yozuv tugadi\n");
    return 0;
  }, "writer");
  yield sys.close(w);
  yield sys.sleep(20);
  const data = yield sys.read(r, 50);
  yield sys.write(1, `reader: ${data.length} bayt o'qidi\n`);
  yield sys.sleep(20);
  yield sys.read(r, 100);
  return 0;
}, { name: "reader" });
k.run();
console.log(k.logs.filter((l) => l.includes("write(4") || l.includes("write resumed") || l.includes("write pipe")).join("\n"));
```

```text
writer: hamma yozuv tugadi
reader: 50 bayt o'qidi
[pid   3] write(4, "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa") = 30
[pid   3] write(4, "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa") = 30
[pid   3] write(4, "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa") = 30
[pid   3] write(4, "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa") <bloklandi: write pipe:[1] (to'la)>
[pid   3] <... write resumed> = 30
```

To'rtinchi `write` qatori `<bloklandi: write pipe:[1] (to'la)>` bilan to'xtadi, uning natijasi (`= 30`) faqat reader o'qigandan keyin, `<... write resumed>` da paydo bo'ldi. Terminal qatorlari tartibi (writer yozuvi reader'dan oldin chiqdi) scheduler navbatidan: reader 50 bayt o'qiganda writer darhol davom etdi. Shu orqali orqaga bosim ko'rinadi: sekin reader writer'ni to'xtatadi va yozuvchi hech qachon ma'lumotni yo'qotmaydi.

Ikkinchi laboratoriya EOF qoidasi va ortiqcha uch xatosi: bola "salom" yozib chiqadi, ota EOF kutadi. Bir holatda ota o'zining yozuv uchini yopmaydi, ikkinchisida yopadi.

```os run
function trial(closeWriteEnd: boolean) {
  const k = new os.Kernel();
  k.spawn(function* app(sys) {
    const [r, w] = yield sys.pipe();
    yield sys.fork(function* child(s) {
      yield s.close(r);
      yield s.write(w, "salom");
      return 0;
    }, "child");
    if (closeWriteEnd) yield sys.close(w);
    let got = "";
    for (;;) {
      const chunk = yield sys.read(r);
      if (chunk === "") break;
      got += chunk;
    }
    yield sys.write(1, `  EOF: ${JSON.stringify(got)}\n`);
    return 0;
  }, { name: "parent" });
  const res = k.run();
  console.log(`  holat: ${res.reason}, bloklangan: ${JSON.stringify(res.blocked)}`);
}
console.log("ota yozuv uchini yopmaydi:"); trial(false);
console.log("ota yozuv uchini yopadi:"); trial(true);
```

```text
ota yozuv uchini yopmaydi:
  holat: idle, bloklangan: ["2 parent: read pipe:[1]"]
ota yozuv uchini yopadi:
  EOF: "salom"
  holat: idle, bloklangan: []
```

Birinchi holatda ota "salom" ni oldi (u `got` ga yig'ildi), lekin keyingi `read` abadiy bloklandi, shuning uchun `EOF:` qatori chiqmadi: o'zining yozuv uchi hali ochiq, yozuvchilar soni 1. Bu shell skriptlarda `exec 3>fifo` kabi qolib ketgan fd'lar va Node.js'da bolaga meros bo'lgan fd'lar bilan bir xil sabab. Ikkinchi holatda ota yozuv uchini yopdi, bola chiqqach yozuvchi qolmadi va `read` bo'sh satr (EOF) qaytardi.

Uchinchi laboratoriya SIGPIPE'ni ko'rsatadi: o'quvchisi yo'q pipe'ga yozish. Birinchi holatda default (jarayon o'ladi), ikkinchisida SIGPIPE ignore (Node.js kabi).

```os run
function trial(ignore: boolean) {
  const k = new os.Kernel();
  k.spawn(function* shell(sys) {
    const [r, w] = yield sys.pipe();
    yield sys.fork(function* writer(s) {
      yield s.close(r);                         // o'quvchi yo'q
      if (ignore) yield s.signal("SIGPIPE", "ign");
      const n = yield s.write(w, "log qatori");
      yield s.write(1, `  write -> ${n}, errno ${s.errno}\n`);
      return 0;
    }, "writer");
    yield sys.close(r);
    yield sys.close(w);
    const st = yield sys.wait();
    const code = st.signal !== undefined ? 128 + st.signal : st.code;
    yield sys.write(1, `  wait: ${JSON.stringify(st)}, $? = ${code}\n`);
    return 0;
  }, { name: "shell" });
  k.run();
}
console.log("SIGPIPE default (Term):"); trial(false);
console.log("SIGPIPE ignore (Node.js kabi):"); trial(true);
```

```text
SIGPIPE default (Term):
  wait: {"pid":3,"signal":13,"core":false}, $? = 141
SIGPIPE ignore (Node.js kabi):
  write -> -1, errno EPIPE
  wait: {"pid":3,"code":0}, $? = 0
```

Default holatda yozuvchi birinchi `write` da SIGPIPE oldi va 141 bilan o'ldi, ya'ni `pipefail` skriptlaridagi sirli 141. Ignore holatda `write` `-1` va `EPIPE` qaytardi, dastur esa o'zi qaror qiladi (bu yerda 0 bilan chiqdi). Node.js xuddi shu yo'lni tanlagan.

### Real Linux'da o'lchovlar

Hamma raqamlar quyidagi shu muhitda (kernel 6.18.44, sahifa 4096 bayt) olingan. Avval sig'im va uni o'zgartirish: Python'da `os.pipe2(os.O_NONBLOCK)` bilan to'lguncha yozdik va `fcntl` bilan `F_GETPIPE_SZ`, `F_SETPIPE_SZ` ni chaqirdik.

```bash
python3 cap.py; cat /proc/sys/fs/pipe-max-size
```

```text
F_GETPIPE_SZ: 65536
4096 baytlik yozuvlar: 65536 bayt
1 baytlik yozuvlar:    65536 bayt
O_DIRECT (paket) rejimi, 1 baytlik yozuvlar: 16 ta paket
F_SETPIPE_SZ(1) -> 4096 | to'ldirilgan: 4096
F_SETPIPE_SZ(4096) -> 4096 | to'ldirilgan: 4096
F_SETPIPE_SZ(100000) -> 131072 | to'ldirilgan: 131072
F_SETPIPE_SZ(1048576) -> 1048576 | to'ldirilgan: 1048576
F_SETPIPE_SZ(4194304) xato: EPERM
1048576
```

Default 65536 (16 sahifa). Bir baytlik yozuvlar ham 65536 bayt sig'dirdi (kernel ularni sahifaga qo'shadi), packet rejimida esa atigi 16 ta. `F_SETPIPE_SZ(1)` eng kamida bir sahifaga (4096) yaxlitlandi, 100000 esa 131072 ga: kernel so'ralgan hajmni ikkining darajasiga yuqoriga yaxlitlaydi (`roundup_pow_of_two`). `pipe-max-size` (1 MiB) dan katta qiymat bu muhitda `EPERM` berdi. Bu so'rovga yaxlitlangan qiymatni `F_GETPIPE_SZ` bilan qayta o'qish kerakligini ham ko'rsatadi.

Atomarlik: uchta jarayon (A, B, C) bitta pipe'ga ketma-ket bir xil harf bilan yozadi, bitta o'quvchi hammasini yig'adi va bir xil harfdan iborat ketma-ket bo'laklarning uzunligi yozuv hajmiga bo'linmasa, bu yozuv boshqasi bilan aralashganini bildiradi.

```text
yozuv    100 bayt: jami 90000 bayt, o'lchami 100 ga bo'linmaydigan bo'lak: 0
yozuv   4096 bayt: jami 3686400 bayt, o'lchami 4096 ga bo'linmaydigan bo'lak: 0
yozuv   8192 bayt: jami 7372800 bayt, o'lchami 8192 ga bo'linmaydigan bo'lak: 0
yozuv  60000 bayt: jami 54000000 bayt, o'lchami 60000 ga bo'linmaydigan bo'lak: 764
```

PIPE_BUF (4096) va undan kichik yozuvlarda aralashuv bo'lmadi. 60000 baytlik yozuvlar yuzlab marta aralashdi (aniq raqam har ishga tushirishda boshqacha). 8192 baytlik yozuvlar bu tajribada aralashmadi, lekin kafolat yo'q: atomarlik faqat PIPE_BUF gacha berilgan.

Endi `yes | head -1`: `strace` yozuvchining yoqasini ko'rsatadi, `PIPESTATUS` esa har jarayonning kodini.

```bash
yes | head -1; echo "PIPESTATUS: ${PIPESTATUS[@]}"
strace -f -e trace=write -e signal=SIGPIPE bash -c 'yes | head -1'
```

```text
y
PIPESTATUS: 141 0
4241  <... write resumed>)              = -1 EPIPE (Broken pipe)
4241  --- SIGPIPE {si_signo=SIGPIPE, si_code=SI_USER, si_pid=4241, si_uid=0} ---
4241  +++ killed by SIGPIPE +++
```

`yes` ning `write` `EPIPE` bilan tugadi, kernel SIGPIPE'ni shu jarayonning o'ziga yubordi (`si_pid` o'z PID'i, chunki kernel `send_sig(SIGPIPE, current, 0)` chaqiradi) va `yes` 141 bilan o'ldi, `head` esa 0. `pipefail` bo'lsa butun pipeline 141 beradi.

Node.js xuddi shu pipeline'da:

```bash
node nodepipe.js 2>err.txt | head -1; echo "PIPESTATUS: ${PIPESTATUS[@]}"; sed -n 1,5p err.txt
```

```text
x
PIPESTATUS: 1 0
node:events:497
      throw er; // Unhandled 'error' event
      ^

Error: write EPIPE
```

Node.js 141 emas, 1 bilan chiqdi: SIGPIPE ignore, xato ushlanmagan `'error'` event. Himoya: `process.stdout.on('error', (e) => { if (e.code !== 'EPIPE') throw e; process.exit(0); })`.

FIFO ochilishidagi kutish:

```bash
mkfifo /tmp/l60/f1; ls -l /tmp/l60/f1
echo salom > /tmp/l60/f1 &     # o'quvchi yo'q
cat /proc/$!/wchan; cat /tmp/l60/f1
```

```text
prw-r--r-- 1 root root 0 Dec 15 18:01 /tmp/l60/f1
yozuvchi holati: S, wchan: wait_for_partner
salom
yozuvchi chiqdi: 0
```

FIFO'ning turi `p`, hajmi 0. Yozuvchi `open` ichida uxladi (holat `S`, kernel funksiyasi `wait_for_partner`), `cat` o'quvchi sifatida ochilgach ikkalasi davom etdi. Xuddi shu holat, faqat teskari: o'quvchi `cat` birinchi ochilsa, u yozuvchini shu joyda kutadi.

Bufer holatini jonli ko'rish: yozuvchi 200000 bayt yozadi, o'quvchi hali o'qimaydi.

```text
yozuvchi wchan: anon_pipe_write
FIONREAD (o'qilmagan bayt): 65536
jami o'qildi: 200000
o'quvchi bo'sh pipe'da: anon_pipe_read
```

Yozuvchi `anon_pipe_write` da to'xtadi, `FIONREAD` ioctl'i pipe'da aynan 65536 bayt (to'liq sig'im) o'qilmay turganini ko'rsatdi. Bo'sh pipe'dan o'qiydigan jarayon `anon_pipe_read` da. `/proc/<pid>/wchan` shu yerda qotib qolgan jarayon qaysi pipe tomonida ekanini aytadi.

Va Node.js'ning real muammosi: `spawn` bilan ishga tushirilgan bola 200000 bayt yozadi, ota stdout'ni 1 soniya o'qimaydi.

```text
1 soniyadan keyin: done fayli bormi? false
  pid 6976 (sh) wchan: do_wait
  pid 6981 (head) wchan: sock_alloc_send_pskb
endi stdout o'qiladi...
bola chiqdi, kod: 0 | o'qilgan bayt: 200000 | done: true
```

`head` socket yuborish buferi to'lgani uchun `sock_alloc_send_pskb` da qotdi, shell esa `head` ni `do_wait` da kutmoqda. Ota o'qishni boshlagach hammasi tugadi. Bola stdout'i `/proc/<pid>/fd/1` da `socket:[...]` ko'rinadi (libuv socketpair ishlatadi), oddiy shell pipeline'idagi fd esa `pipe:[225018]` (yozuvchi va o'quvchi bir xil inode raqamini ko'rsatadi).

### Mashq: pipe'ga nechta yozuv sig'adi

`os.Kernel` modelida to'la pipe'ni o'lchang: `completed(pipeSize, chunk)` bloklangunga qadar tugagan `write` chaqiruvlari sonini qaytarsin.

```os run
function completed(pipeSize: number, chunk: number): number {
  const k = new os.Kernel({ pipeSize });
  let done = 0;
  k.spawn(function* writer(sys) {
    const [r, w] = yield sys.pipe();
    // TODO: chunk uzunlikdagi matnni ketma-ket yozing va har tugagan write'ni sanang.
    // To'lganda write bloklanadi va natija qaytmaydi.
    return 0;
  }, { name: "writer" });
  k.run();
  return done;
}

console.log(completed(100, 1), completed(100, 30));
```

```os test
check("100 baytlik pipe, bir baytlik yozuvlar: 100", () => completed(100, 1) === 100);
check("30 baytlik yozuvlar: 3 ta tugaydi, to'rtinchisi bloklanadi", () => completed(100, 30) === 3);
check("yozuv sig'imga teng: bitta yozuv sig'adi", () => completed(4096, 4096) === 1);
check("10 baytlik pipe, 3 baytlik yozuvlar: 3", () => completed(10, 3) === 3);
check("yozuv sig'imdan katta: birinchi write ham tugamaydi", () => completed(10, 25) === 0);
```

## Qachon qo'llamaslik kerak

Pipe xabar kanali emas, bayt oqimi. Xabar chegaralari kerak bo'lsa (har so'rov alohida bo'lak), uzunlik prefiksi yoki qator ajratuvchisi kerak, yoki chegarani o'zi saqlaydigan Unix datagram socket yoki `O_DIRECT` packet pipe. Bir nechta yozuvchili pipe'da bitta yozuvning PIPE_BUF'dan oshishi ma'lumotni aralashtiradi: uzun xabarlarni bitta `write` bilan yubormang yoki alohida kanal bering.

Pipe bir yo'nalishli. Ikki tomonlama aloqa uchun ikkita pipe yoki bitta `socketpair` kerak (61-dars). Pipe uzoq muddatli saqlash ham emas: ikkala uch yopilsa, ichidagi ma'lumot yo'qoladi va jarayon qayta ishga tushsa hech narsa qolmaydi. Bunday joyda fayl, navbat yoki baza kerak.

FIFO'ni ko'p o'quvchi bilan ishlatmang: har bayt faqat bitta o'quvchiga tushadi va qaysi biriga ekanini bilib bo'lmaydi. FIFO yozuvchi va o'quvchining uchrashishiga bog'liq: o'quvchi yo'q bo'lsa yozuvchi `open` da osilib qoladi yoki SIGPIPE oladi. Servislar orasidagi aloqa uchun Unix domain socket (`accept` bilan har mijozga alohida kanal) yaxshiroq: u ulanish holatini ham bildiradi. FIFO oddiy skript va log yo'naltirish uchun mos.

Noto'g'ri tasavvurlar: "pipe 64 KB, shuning uchun 64 KB bloklamay yozaman" (sig'im o'zgaradi, boshqa tizimlarda boshqacha); "`write` hamma baytni yozdi" (nonblocking rejimda qisman yozuv bo'ladi, qaytgan sonni tekshiring); "`| head` xavfsiz" (yozuvchiga SIGPIPE keladi); "bola jarayonning stdout'ini o'qimasam ham bo'ladi" (sig'im to'lgach u qotadi).

## Production'da

Qotib qolgan jarayon haqida: `cat /proc/<pid>/wchan` uning pipe'ning qaysi tomonida ekanini aytadi (`anon_pipe_read`: bo'sh pipe'ni kutmoqda, `anon_pipe_write`: to'la pipe, o'quvchi yo'q yoki sekin; `wait_for_partner`: FIFO'ning ikkinchi uchini kutmoqda). `ls -l /proc/<pid>/fd` va `lsof -p <pid>` da `pipe:[inode]` ni toping: bir xil inode raqamli boshqa jarayon pipe'ning narigi uchi. Hech kim narigi uchni ushlab turmasa, qolib ketgan fd yoki chiqib ketgan jarayon sababdir. Node.js `child_process`da `stdio` socket bo'ladi, `socket:[inode]` va `ss -x` bilan qarang.

Bufer to'lganini bilish uchun `ioctl(FIONREAD)` (o'qilmagan bayt), 100% to'lsa (`65536`) yozuvchi bloklangan. Sig'imni `fcntl(F_SETPIPE_SZ)` bilan oshirish faqat vaqtinchalik yechim, o'quvchini tezlashtirish yoki orqaga bosimni to'g'ri qayta ishlash asosiy yechim. Tizim chegaralari: `/proc/sys/fs/pipe-max-size`, `pipe-user-pages-soft` (bu muhitda 49152) va `pipe-user-pages-hard` (bu muhitda 0, ya'ni cheksiz). Bu limitlar `CAP_SYS_RESOURCE` ham, `CAP_SYS_ADMIN` ham yo'q foydalanuvchilarga tegishli. Juda ko'p pipe ochgan shunday servis soft limitga yetsa, yangi pipe'lar bitta sahifaga tushadi.

Skriptlarda: `set -o pipefail` bilan `cmd | head` 141 beradi, uni kutilgan holat deb ajrating; `${PIPESTATUS[@]}` har bosqichning kodini beradi. Node.js'da: har `spawn`dagi `stdout` va `stderr` ni o'qing yoki `stdio: 'ignore'` / `'inherit'` bering, CLI vositalarda `process.stdout.on('error')` bilan `EPIPE` ni qayta ishlang, katta oqimlar uchun `stream.pipeline` ishlating (u orqaga bosimni avtomatik boshqaradi: `write()` `false` qaytarsa, `'drain'` ni kutish kerak).

## Xulosa

- Pipe kernel ichidagi cheklangan bayt oqimi: default 16 sahifa (65536 bayt), halqa bufer. Bo'sh pipe'dan o'qish va to'la pipe'ga yozish bloklanadi, bu tabiiy orqaga bosim.
- EOF faqat hamma yozuv uchlari yopilganda keladi, SIGPIPE/EPIPE esa hamma o'qish uchlari yopilganda. `fork()` uchlarni nusxalaydi, shuning uchun har jarayon ortiqcha uchni yopishi shart.
- PIPE_BUF (4096) gacha yozuv atomar, undan uzunlari aralashishi mumkin (real: 60000 baytlik yozuvlar yuzlab marta aralashdi). Sig'imga tayanmang: `F_SETPIPE_SZ`, `pipe-max-size` va packet rejimi uni o'zgartiradi.
- FIFO fayl tizimidagi nomli pipe: hajmi 0, ochilishda sherikni kutadi (`wait_for_partner`), o'quvchisiz yozish SIGPIPE beradi.
- SIGPIPE default Term (`yes | head` da 141); Node.js uni ignore qiladi va `EPIPE` xatosi oladi. `spawn` stdio'si socketpair, o'qilmasa bola qotadi.
- Diagnostika: `/proc/<pid>/wchan`, `/proc/<pid>/fd` dagi `pipe:[inode]`, `FIONREAD`, `PIPESTATUS`, `/proc/sys/fs/pipe-*`.
