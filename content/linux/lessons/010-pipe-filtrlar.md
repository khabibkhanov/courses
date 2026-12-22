---
n: 10
slug: pipe-filtrlar
title: "Pipe va filtrlar: grep, sort, uniq, cut, xargs"
summary: "Pipe - kernel'dagi bufer (Linux'da 65536 bayt) orqali ulangan ikki file descriptor, `a | b | c` esa bir vaqtda ishlaydigan jarayonlar zanjiri. Dars shell pipeline'ni pipe, fork va dup2 qadamlariga ajratadi (strace bilan), EOF, backpressure, SIGPIPE (chiqish kodi 141) va yopilmagan uch tufayli osilib qolish holatlarini Kernel modelida sinaydi. grep, sort, uniq, cut va xargs real nginx loglarida ishlatiladi: nega uniq'dan oldin sort kerak, `grep` buferlashi nima uchun natijani kechiktiradi, xargs bo'shliqli nomlar va ARG_MAX bilan nima qiladi."
duration: 60
sources:
  - id: man-pipe7
    note: "Pipe capacity (16 sahifa, 65536 bayt, F_SETPIPE_SZ), PIPE_BUF va atomik yozuv (Linux'da 4096), /proc/sys/fs/pipe-max-size"
  - id: gnu-grep
    note: "Regular expressions, -E, -c, -l, -v, --line-buffered, chiqish kodi (0 topildi, 1 topilmadi, 2 xato)"
  - id: coreutils
    note: "sort (-n, -r, -k, -u, tartiblash va locale), uniq (-c, faqat qo'shni qatorlar), cut (-d, -f), head, tail, wc, tr"
  - id: findutils
    note: "xargs: -0, -n, -P, -I, -r, --show-limits; find -print0"
quiz:
  - q: "CI skriptida `set -o pipefail` yoqilgan va `yes | head -1` buyrug'i `141` bilan tugadi. Nima bo'ldi?"
    options:
      - "`head` bir qatordan keyin EOF kutib xato bilan chiqdi, pipefail shu kodni ko'rsatdi"
      - "`yes` cheksiz chiqishi bilan xotirani tugatdi va OOM killer uni o'ldirdi: kodi 141"
      - "`head` chiqib ketgach `yes` SIGPIPE (13) oldi, pipefail esa 141 kodni ko'rsatib berdi"
      - "Pipe buferi to'lib ketgani uchun kernel `yes` ni SIGTERM bilan to'xtatdi: 128 + 13"
    answer: 2
    explain: "O'quvchisi qolmagan pipe'ga yozuv SIGPIPE beradi, default harakat jarayonni tugatish. Shell signal bilan o'lgan jarayon kodini 128 + signal raqami deb beradi. Odatda pipeline kodi oxirgi buyruqniki (head - 0), pipefail esa noldan farqli eng o'ngdagi kodni qaytaradi. Bu yerda xato yo'q, faqat kutilgan yon ta'sir."
  - q: "`ls *.txt | xargs rm` ikki xabar chiqardi: `rm: cannot remove 'my'` va `rm: cannot remove 'report.txt'`, o'chirishi kerak bo'lgan fayl `my report.txt` edi. Sabab va to'g'ri yo'l?"
    options:
      - "xargs nomni bo'shliqdan ham bo'ladi: `find . -name '*.txt' -print0 | xargs -0 rm`"
      - "`rm` bo'shliqli nomni ocholmaydi: `ls *.txt | xargs rm -f` bilan majburlash kerak"
      - "xargs hamma nomni bitta argument qiladi: `ls *.txt | xargs -P 4 rm` kerak"
      - "`ls` nomlarni qo'shtirnoqsiz beradi: `ls -l *.txt | xargs rm` ishlatish kerak"
    answer: 0
    explain: "xargs kirishni blank (bo'shliq, tab) va yangi qator bo'yicha ajratadi, shuning uchun `my report.txt` ikki argument bo'ladi. `find -print0` va `xargs -0` NUL bayt bilan ajratadi: fayl nomida NUL bo'la olmaydi, shuning uchun ishonchli. `-P` parallellik uchun, ajratishga aloqasi yo'q."
  - q: "`tail -f access.log | grep ' 500 ' | cut -d' ' -f1` uzoq vaqt hech narsa chiqarmaydi, keyin birdan ko'p satr chiqadi. Yechim?"
    options:
      - "`cut` chiqishni fayl oxirigacha ushlaydi: uni `awk '{print $1}'` ga almashtirish"
      - "`tail -f` aylantirilgan faylni yo'qotyapti: uning o'rniga `tail -F` ishlatish"
      - "Pipe buferi juda kichik: `ulimit -p` bilan uning hajmini kattalashtirish"
      - "`grep --line-buffered`: grep har satrni buferda ushlamay darhol yuboradi"
    answer: 3
    explain: "Dastur stdout'i terminal bo'lsa satr bo'yicha, pipe yoki fayl bo'lsa katta blok (odatda 4096 bayt) bilan buferlanadi. Zanjir o'rtasidagi grep bufer to'lmaguncha yozmaydi. `--line-buffered` (yoki `stdbuf -oL`) buni almashtiradi. `tail -F` fayl aylantirilganda kuzatishni davom ettiradi, buferlashga aloqasi yo'q."
  - q: "Deploy skriptida `build.sh | tee build.log` bor. `build.sh` xato bilan tugasa ham skript `0` bilan davom etadi. Nega va qanday tuzatiladi?"
    options:
      - "`tee` faylga yozayotib xato kodini 0 ga almashtiradi: uni olib tashlash kerak"
      - "Pipeline kodi oxirgi buyruqniki (`tee`): `set -o pipefail` kerak"
      - "`|` chap tomonni subshell'da ishlatadi va uning kodini butunlay yo'qotadi"
      - "`build.sh` xatoni stderr'ga yozadi: `2>&1` qo'shilsa kod ham saqlanadi"
    answer: 1
    explain: "Pipe faqat stdout baytlarini uzatadi, chiqish kodini emas. Standart qoida: pipeline holati oxirgi buyruqniki. `pipefail` noldan farqli oxirgi kodni qaytaradi, `PIPESTATUS` esa hamma kodlar massivi (13-darsda ham ko'ramiz)."
  - q: "Ishlab chiqaruvchi jarayon 1 GB ma'lumotni pipe'ga yozmoqda, iste'molchi esa har soniyada 1 KB o'qiydi. Operativ xotira sarfi qanday bo'ladi?"
    options:
      - "Kernel o'qilmagan ma'lumotning hammasini RAM'da saqlaydi, sarf 1 GB gacha o'sadi"
      - "Bufer to'lgach kernel ortiqcha ma'lumotni vaqtinchalik diskka yozib turadi"
      - "Bufer (65536 bayt) to'lgach yozuvchi bloklanadi, xotira sarfi cheklangan"
      - "Bufer to'lgach eng eski baytlar tashlab yuboriladi, yozuvchi to'xtamay ishlaydi"
    answer: 2
    explain: "Pipe cheklangan buferga ega va bu tabiiy backpressure (orqaga bosim) beradi: sekin iste'molchi tez yozuvchini to'xtatadi. Ma'lumot hech qachon yo'qolmaydi va diskka yozilmaydi. Fayl oraliq saqlash esa butun ma'lumotni diskda ushlaydi."
  - q: "Log fayldan ko'p uchraydigan IP'larni topmoqchisiz. `cut -d' ' -f1 access.log | uniq -c | sort -rn | head` natijasi soxta ko'rinadi: bir IP bir necha marta, son 1-2. Nima noto'g'ri?"
    options:
      - "`cut` bo'sh joyni ajratgich sifatida ko'rmaydi va IP'ni noto'g'ri joydan kesadi"
      - "`sort -rn` faqat birinchi 10 qatorni saralaydi, qolganlari tartibsiz qoladi"
      - "`head` eng katta emas, oxirgi qatorlarni oladi: `tail` bilan almashtirish kerak"
      - "`uniq` faqat ketma-ket kelgan qo'shni takrorlarni birlashtiradi: undan oldin `sort` kerak"
    answer: 3
    explain: "`uniq` xotirada hamma qatorni saqlamaydi: faqat oldingi qator bilan solishtiradi. Shuning uchun `sort | uniq -c` juftligi klassik. Darsdagi modelda `uniq -c` ni saralanmagan kirishda sinab ko'rdik: bir IP to'rt marta alohida (har safar 1) sanaldi."
task:
  title: "Pipeline yig'uvchi (shell qismi)"
  prompt: |
    `runPipeline(sys, stages)` generator funksiyasini yozing: u shell'ning vazifasini bajaradi va `a | b | c` ko'rinishidagi zanjirni yig'adi. `stages` - bosqich dasturlari (generator funksiyalar), har biri `function* (sys)` va chiqish kodini `return` qiladi.

    Qadamlar:

    1. `n - 1` ta pipe yarating (`sys.pipe()` `[o'qish, yozish]` qaytaradi).
    2. Har bosqich uchun `fork` qiling. Bola ichida: `i > 0` bo'lsa oldingi pipe'ning o'qish uchini fd 0 ga, `i < n - 1` bo'lsa o'z pipe'ining yozish uchini fd 1 ga `dup2` qiling, keyin **hamma** pipe uchlarini yoping va bosqich dasturini ishga tushiring (`return yield* stages[i](c)`).
    3. Fork'lardan keyin shell o'zi ham hamma pipe uchlarini yopadi.
    4. `n` marta `wait()` qiling. Natija: har bosqichning chiqish kodi, bosqichlar tartibida; signal bilan o'lgan bo'lsa `128 + signal`.

    Tekshiruv: testlar pipeline'ni modelda ishga tushirib, ma'lumot oxirigacha yetib borishini, `head -1` holatida SIGPIPE (141) kelishini, o'rtadagi bosqich kodi saqlanishini va shell'da ochiq pipe uchlari qolmasligini tekshiradi.
  lang: ts
  starter: |
    type Stage = (sys: any) => Generator<any, number, any>;

    // stages[i] ning stdout'i stages[i+1] ning stdin'iga ulanadi (a | b | c).
    // Natija: har bosqichning chiqish kodi, bosqichlar tartibida (signal bilan o'lgan bo'lsa 128 + signal).
    function* runPipeline(sys: any, stages: Stage[]): Generator<any, number[], any> {
      const n = stages.length;
      const pipes: [number, number][] = [];
      for (let i = 0; i < n - 1; i++) pipes.push(yield sys.pipe());
      const pids: number[] = [];
      for (let i = 0; i < n; i++) {
        const pid = yield sys.fork(function* (c: any) {
          if (i > 0) yield c.dup2(pipes[i - 1][0], 0);
          if (i < n - 1) yield c.dup2(pipes[i][1], 1);
          // TODO: bola jarayonda hamma pipe uchlarini yoping, aks holda o'quvchi EOF ko'rmaydi.
          return yield* stages[i](c);
        }, "stage" + i);
        pids.push(pid);
      }
      // TODO: shell'ning o'zi ham hamma pipe uchlarini yopishi kerak.
      const status = new Map<number, number>();
      for (let i = 0; i < n; i++) {
        const r = yield sys.wait();
        status.set(r.pid, r.signal !== undefined ? 128 + r.signal : r.code);
      }
      return pids.map((p) => status.get(p) as number);
    }

    // Namuna: producer | upper | printer
    const producer: Stage = function* (s) { for (const w of ["salom", "linux"]) yield s.write(1, w + "\n"); return 0; };
    const upper: Stage = function* (s) {
      for (;;) { const d = yield s.read(0); if (d === "") return 0; yield s.write(1, d.toUpperCase()); }
    };
    const printer: Stage = function* (s) {
      let all = "";
      for (;;) { const d = yield s.read(0); if (d === "") break; all += d; }
      yield s.write(1, "oxirgi bosqich oldi: " + JSON.stringify(all) + "\n");
      return 0;
    };
    let statuses: number[] | undefined;
    const demo = new os.Kernel();
    demo.spawn(function* sh(sys) { statuses = yield* runPipeline(sys, [producer, upper, printer]); }, { name: "sh" });
    const res = demo.run();
    console.log("chiqish kodlari:", statuses, "| tugagan jarayonlar kutmoqda:", res.blocked.length);
  solution: |
    type Stage = (sys: any) => Generator<any, number, any>;

    // stages[i] ning stdout'i stages[i+1] ning stdin'iga ulanadi (a | b | c).
    // Natija: har bosqichning chiqish kodi, bosqichlar tartibida (signal bilan o'lgan bo'lsa 128 + signal).
    function* runPipeline(sys: any, stages: Stage[]): Generator<any, number[], any> {
      const n = stages.length;
      const pipes: [number, number][] = [];
      for (let i = 0; i < n - 1; i++) pipes.push(yield sys.pipe());
      const pids: number[] = [];
      for (let i = 0; i < n; i++) {
        const pid = yield sys.fork(function* (c: any) {
          if (i > 0) yield c.dup2(pipes[i - 1][0], 0);
          if (i < n - 1) yield c.dup2(pipes[i][1], 1);
          // Bola ichida hamma asl uchlar yopiladi: kerakli nusxalar 0 va 1 da qoldi.
          for (const [r, w] of pipes) { yield c.close(r); yield c.close(w); }
          return yield* stages[i](c);
        }, "stage" + i);
        pids.push(pid);
      }
      // Shell o'zi ham yopadi, aks holda yozuvchi uchi ochiq qoladi va o'quvchi hech qachon EOF olmaydi.
      for (const [r, w] of pipes) { yield sys.close(r); yield sys.close(w); }
      const status = new Map<number, number>();
      for (let i = 0; i < n; i++) {
        const r = yield sys.wait();
        status.set(r.pid, r.signal !== undefined ? 128 + r.signal : r.code);
      }
      return pids.map((p) => status.get(p) as number);
    }

    // Namuna: producer | upper | printer
    const producer: Stage = function* (s) { for (const w of ["salom", "linux"]) yield s.write(1, w + "\n"); return 0; };
    const upper: Stage = function* (s) {
      for (;;) { const d = yield s.read(0); if (d === "") return 0; yield s.write(1, d.toUpperCase()); }
    };
    const printer: Stage = function* (s) {
      let all = "";
      for (;;) { const d = yield s.read(0); if (d === "") break; all += d; }
      yield s.write(1, "oxirgi bosqich oldi: " + JSON.stringify(all) + "\n");
      return 0;
    };
    let statuses: number[] | undefined;
    const demo = new os.Kernel();
    demo.spawn(function* sh(sys) { statuses = yield* runPipeline(sys, [producer, upper, printer]); }, { name: "sh" });
    const res = demo.run();
    console.log("chiqish kodlari:", statuses, "| tugagan jarayonlar kutmoqda:", res.blocked.length);
  solutionNotes: |
    - Eng nozik joy: har pipe'ning **ikkala** uchi bir necha jarayonda ochiq (shell, bola 0, bola 1 va hokazo). EOF faqat yozuvchi uchlari soni nolga tushganda keladi, shuning uchun har jarayon o'ziga kerak bo'lmagan uchlarni yopishi shart. Shell yozuvchi uchini yopmasa, o'quvchi abadiy kutadi (laboratoriyadagi `leak` rejimi).
    - Bola ichida `dup2` dan keyin hamma asl uchlarni yopish xavfsiz: 0 va 1 raqamlari boshqa raqamlarga (>= 3) tegishli nusxalar bo'lib, ular yopilmaydi.
    - `fork` ning bola funksiyasi `i` o'zgaruvchisini yopib oladi: `let i` har iteratsiyada yangi, shuning uchun to'g'ri bosqich ishga tushadi.
    - Kutish tartibi pid'lar bo'yicha emas, tugash bo'yicha keladi (`wait()` har safar birinchi tugagan bolani beradi). Shuning uchun natijani `pid -> kod` jadvaliga yig'ib, bosqichlar tartibida qayta tuzamiz.
    - Signal bilan o'lgan bola `{ signal }` qaytaradi; shell qoidasi `128 + signal` (SIGPIPE uchun 141).
  checklist:
    - "`n - 1` ta pipe yaratiladi, `n` ta bola fork qilinadi"
    - "Bola ichida avval dup2, keyin hamma pipe uchlari yopiladi"
    - "Shell ham hamma pipe uchlarini yopadi (keyingi pipe() 3 va 4 qaytaradi)"
    - "Chiqish kodlari bosqichlar tartibida qaytadi, signal uchun 128 + signal"
    - "Bitta bosqichli zanjir (pipe yo'q) ham ishlaydi"
---

## Muammo

Nginx access log'ida 5xx xatolar ko'payayotganini bilishingiz kerak. Siz terminalda `tail -f access.log | grep ' 500 ' | cut -d' ' -f1` yozasiz va ekran bir necha daqiqa bo'sh turadi, keyin birdan 40 satr chiqadi. Boshqa kuni `ls *.txt | xargs rm` ikki xato beradi va bitta fayl o'chmay qoladi. CI'dagi skript `yes | head -1` kabi buyruqda `141` kodi bilan yiqiladi. Yana bir skript `build.sh | tee build.log` qilib, build buzilsa ham `0` bilan "muvaffaqiyatli" tugaydi. Ekran statistikasi esa `sort | uniq -c` siz foydasiz natija beradi.

Bu holatlar bitta narsaga tayanadi: pipeline - bu bir vaqtda ishlayotgan jarayonlar zanjiri, ularni ulagan esa kernel buferi. Bufer to'lishi, yozuvchi uchi yopilishi, o'quvchi tugashi va dasturlarning o'z buferlashi natijani aniqlaydi. Buni tushunmasdan pipeline "ba'zan ishlaydi".

## Asosiy g'oya

### Pipe nima

**Pipe** - kernel xotirasidagi bir yo'nalishli bufer va unga ulangan ikkita file descriptor: biri o'qish, biri yozish uchun (9-dars). `pipe()` system call ikkalasini bir vaqtda yaratadi. Yozuvchi `write(w, ...)` qilgan baytlarni o'quvchi `read(r, ...)` bilan xuddi shu tartibda oladi (FIFO). Pipe'da fayl nomi yo'q (nomli varianti `mkfifo`), u faqat uni ochgan jarayonlar fd'lari orqali mavjud. Ikki jarayon uni bo'lishishi uchun ularning umumiy ajdodi pipe'ni yaratib, `fork` qilishi kerak: bola fd jadvalini meros oladi.

Pipe uchta qoida bilan ishlaydi (`pipe(7)`):

- **Bo'sh pipe'dan o'qish bloklanadi**, to'g'rirog'i yozuvchi uchlari hali ochiq bo'lsa. Barcha yozuvchi uchlari yopilgach `read` 0 qaytaradi: bu **EOF**.
- **To'la pipe'ga yozish bloklanadi.** Linux'da sig'im 16 sahifa, ya'ni 65536 bayt (`F_SETPIPE_SZ` bilan o'zgaradi). Bu tabiiy **backpressure**: sekin o'quvchi tez yozuvchini to'xtatadi, xotira cheksiz o'smaydi.
- **O'quvchisi qolmagan pipe'ga yozish** `SIGPIPE` signalini va `EPIPE` xatosini beradi. Default harakat jarayonni tugatish.

### Pipeline: bir vaqtda ishlaydigan jarayonlar

`a | b | c` yozganda shell ikkita pipe yaratadi, uch jarayon fork qiladi va ularni **bir vaqtda** ishga tushiradi: `a` ning stdout'i birinchi pipe'ning yozish uchiga, `b` ning stdin'i uning o'qish uchiga ulanadi va hokazo. Ketma-ket emas: `b` `a` tugashini kutmaydi, ma'lumot kelishi bilan ishlaydi. Shu sababli `sleep 1 | sleep 1` ikki soniya emas, bir soniya oladi (bu mashinada `real 0m1.002s` o'lchandi). Oraliq fayl yo'q, xotira ham bufer hajmi bilan cheklangan: 10 GB logni `grep | sort | uniq` ga bergan holda ham `grep` va `uniq` oqim bilan ishlaydi.

Haqiqiy bash qadamlarini `strace -ff` bilan ko'ramiz: har jarayon alohida faylga yoziladi (`tr.<pid>`), `echo hi | tr a-z A-Z` uchun:

```bash
strace -ff -e trace=pipe2,clone,dup2,execve -o tr bash -c 'echo hi | tr a-z A-Z' >/dev/null
for f in $(ls tr.* | sort); do echo "== $f"; grep -E "pipe2|clone|dup2|execve" $f | sed 's/child_stack=NULL, //; s/, child_tidptr=0x[0-9a-f]*//; s/ \/\* [0-9]* vars \*\///'; done
```

```text
== tr.20653
execve("/usr/bin/bash", ["bash", "-c", "echo hi | tr a-z A-Z"], 0x7ffc769dcdb8) = 0
pipe2([3, 4], 0)                        = 0
clone(flags=CLONE_CHILD_CLEARTID|CLONE_CHILD_SETTID|SIGCHLD) = 20654
clone(flags=CLONE_CHILD_CLEARTID|CLONE_CHILD_SETTID|SIGCHLD) = 20655
== tr.20654
dup2(4, 1)                              = 1
== tr.20655
dup2(3, 0)                              = 0
execve("/usr/bin/tr", ["tr", "a-z", "A-Z"], 0x564378c36550) = 0
```

Shell (`20653`) `pipe2` bilan ikkita fd (3 o'qish, 4 yozish) oladi, ikki marta `clone` (fork) qiladi. Birinchi bola (`20654`, `echo` bash'ning ichki buyrug'i, shuning uchun alohida `execve` yo'q) `dup2(4, 1)` bilan stdout'ni pipe'ning yozish uchiga ulaydi. Ikkinchi bola (`20655`) `dup2(3, 0)` bilan stdin'ni o'qish uchiga ulab, `tr` ni `execve` qiladi. Aynan shu ketma-ketlikni quyidagi laboratoriya modelda qayta quramiz.

### Filtr falsafasi

Unix an'anasi: kichik dastur bitta ishni qiladi, matnni stdin'dan o'qib stdout'ga yozadi, va pipe'lar ularni birlashtiradi. Bunday dasturlar **filtr** deyiladi. Asosiy filtrlar:

| Dastur | Vazifasi | Muhim opsiyalar |
|---|---|---|
| `grep` | qatorlarni andoza bo'yicha tanlaydi | `-E` (kengaytirilgan regex), `-v` (teskari), `-c` (sanash), `-l` (fayl nomlari), `-i` |
| `cut` | har qatordan ustun yoki maydonni kesadi | `-d` (ajratgich), `-f` (maydonlar), `-c` (belgilar) |
| `sort` | qatorlarni saralaydi | `-n` (son), `-r` (teskari), `-k` (kalit), `-u` (noyob), `-t` (ajratgich) |
| `uniq` | **qo'shni** takror qatorlarni birlashtiradi | `-c` (sanash), `-d` (faqat takrorlar) |
| `head`, `tail` | boshi yoki oxiridan N qator | `-n`, `tail -f` (kuzatish) |
| `wc` | qator, so'z, bayt sanash | `-l` |
| `tr` | belgilarni almashtirish yoki o'chirish | `tr a-z A-Z`, `-d` |
| `xargs` | kirishni buyruq argumentlariga aylantiradi | `-0`, `-n`, `-P`, `-I`, `-r` |

## Chuqurroq: EOF, SIGPIPE, atomiklik, buferlash va xargs

### Yopilmagan uch: osilib qoluvchi pipeline

EOF faqat **hamma** yozuvchi uchlari yopilganda keladi. Pipe yaratgan shell har ikki uchni ham ochiq ushlab turadi, fork'dan keyin bolalar ham nusxasini oladi. Shuning uchun shell ham, har bola ham o'ziga kerak bo'lmagan uchlarni `close` qilishi kerak. Birortasi unutilsa (shell'ning o'zi yozuvchi uchini ushlab tursa), o'quvchi hech qachon EOF olmaydi va abadiy kutadi. Real tizimda buning belgisi: `cat | ...` ko'rinishdagi jarayon `read` da turib qolgani va `/proc/<pid>/fd` da pipe'ning yozish uchi boshqa jarayon (ko'pincha ota) da ochiqligi. Pastdagi laboratoriyada `leak` rejimi aynan shuni ko'rsatadi.

### SIGPIPE va chiqish kodi 141

`yes | head -1` da `head` bir satr o'qib chiqib ketadi. Pipe'ning o'qish uchi yopiladi, `yes` esa keyingi `write` da `SIGPIPE` oladi va tugaydi. Aynan shu mexanizm cheksiz generatorli pipeline'ni to'xtatadi. Shell signal bilan o'lgan jarayonning kodini `128 + signal raqami` qilib beradi: SIGPIPE 13, demak 141. Haqiqiy bash'da:

```bash
bash -c 'yes | head -1; echo "${PIPESTATUS[@]}"'
bash -c 'false | true; echo "${PIPESTATUS[@]}"; set -o pipefail; false | true; echo "rc=$?"'
```

```text
y
141 0
1 0
rc=1
```

`PIPESTATUS` pipeline'dagi har buyruq kodining massivi: `yes` 141, `head` 0. Oddiy rejimda pipeline'ning kodi oxirgi buyruqniki, shuning uchun `yes | head -1` `0` qaytaradi. Ikkinchi qatorda `false | true` massivi `1 0`, lekin pipeline kodi 0. `set -o pipefail` yoqilgach pipeline kodi noldan farqli eng o'ngdagi kod bo'ladi (`rc=1`), `yes | head -1` esa 141 beradi. Bu `pipefail` ning narxi: SIGPIPE'dan o'ladigan "to'g'ri" holatlar ham xato bo'lib ko'rinadi (13-darsda `set -euo pipefail` bilan birga ko'ramiz).

### Pipe sig'imi va atomik yozuv

Pipe sig'imini real o'lchadik: Python'da `F_GETPIPE_SZ` 65536 qaytardi va nonblocking yozuvchi aynan 65536 bayt yozib, `EAGAIN` oldi. Katta pipe kerak bo'lsa `F_SETPIPE_SZ`, lekin oddiy foydalanuvchi uchun yuqori chegara `/proc/sys/fs/pipe-max-size` (bu mashinada 1048576). `pipe(7)` dasturlarga sig'imga tayanmaslikni, o'quvchi ma'lumotni imkon qadar tez iste'mol qilishi kerakligini tavsiya qiladi.

Yana bir qoida: `PIPE_BUF` (Linux'da 4096) dan kichik `write` **atomik**: bir nechta jarayon bitta pipe'ga yozsa, har bir shunday yozuv uzluksiz bo'lak bo'lib tushadi. Undan katta yozuv aralashib ketishi mumkin. Shuning uchun ko'p ishchi jarayon bitta log pipe'iga yozganda satrlarni bitta `write` bilan va 4096 baytdan kichik yuborish kerak.

### Buferlash: nega zanjir "jim" turadi

Hamma dastur stdout'ni o'zi buferlaydi. C stdio qoidasi: stdout terminal bo'lsa satr bo'yicha, **pipe yoki fayl** bo'lsa katta blok bilan. Zanjir o'rtasidagi dasturning stdout'i pipe, shuning uchun u blok to'lguncha (yoki kirish tugaguncha) yozmaydi. Buni tekshirdik: har 0.3 soniyada bitta satr beruvchi sikl `grep` orqali o'qiluvchiga yuborildi, va har satr oxirgi bosqichga qachon yetib kelganini millisekundlarda yozdik:

```bash
s=$(date +%s%N); for i in 1 2 3; do echo $i; sleep 0.3; done | grep . | while read l; do echo "$(( ($(date +%s%N)-s)/1000000 )) ms: $l"; done
s=$(date +%s%N); for i in 1 2 3; do echo $i; sleep 0.3; done | grep --line-buffered . | while read l; do echo "$(( ($(date +%s%N)-s)/1000000 )) ms: $l"; done
```

```text
908 ms: 1
910 ms: 2
911 ms: 3
---
2 ms: 1
303 ms: 2
604 ms: 3
```

Oddiy `grep` da uchala satr bir vaqtda, 908-911 ms da (sikl tugagach) keldi: grep buferni faqat EOF'da yuvdi. `--line-buffered` bilan esa har satr 0, 300 va 600 ms da keldi. Real hayotda `tail -f | grep | cut` zanjirida bu "hech narsa chiqmayapti" holati. Yechim: har bosqichda satr buferlashi (`grep --line-buffered`, `sed -u`, `stdbuf -oL cmd`), yoki zanjirni qisqartirish. Faqat oxirgi bosqich terminalga ulangan bo'lsa u satr bo'yicha chiqaradi, oraliq bosqichlar esa pipe'ga yozadi.

### sort, uniq va locale

`uniq` xotirada saqlamaydi: u har qatorni faqat oldingisi bilan solishtiradi, shuning uchun faqat **qo'shni** takrorlarni birlashtiradi. Hamma takrorlar yonma-yon turishi uchun `sort` kerak: `sort | uniq -c` juftligi. `sort` esa filtrlar orasida yagona istisno: u butun kirishni o'qib bo'lgandan keyingina birinchi qatorni chiqara oladi (katta kirishda vaqtinchalik fayllarga yoziladi), shuning uchun zanjirdagi `sort` pipeline'ni "oqim"dan "partiya"ga aylantiradi.

Saralash tartibi **locale**'ga bog'liq: `en_US.UTF-8` da harflar registrsiz solishtiriladi, `C` yoki `POSIX` da esa bayt qiymati bo'yicha. Skriptlarda takrorlanuvchi natija uchun `LC_ALL=C sort` ishlating (tezroq ham). Darsdagi hamma buyruq `LC_ALL=C` bilan olindi. `sort -rn` teng sonli qatorlarda "oxirgi chora" sifatida butun qatorni ham teskari solishtiradi: real chiqishda `3 198.51.100.23` `3 192.0.2.55` dan oldin keldi. Bu tafsilot laboratoriya modelida ham qayta ishlangan.

### xargs: kirishni argumentga aylantirish

`xargs` stdin'dan o'qiganini buyruqning **argumentlari**ga aylantiradi. Ikki xavfli joyi bor. Birinchisi: kirishni bo'shliq va yangi qator bo'yicha bo'ladi, shuning uchun `my report.txt` ikkita argument bo'ladi. Haqiqiy chiqish:

```bash
touch 'my report.txt' other.txt
ls *.txt | xargs ls -l
find . -maxdepth 1 -name '*.txt' -print0 | xargs -0 -n1 echo
```

```text
ls: cannot access 'my': No such file or directory
ls: cannot access 'report.txt': No such file or directory
-rw-r--r-- 1 root root 0 Dec 15 17:56 other.txt
./my report.txt
./other.txt
```

`find -print0 | xargs -0` NUL bilan ajratadi va nomni butun saqlaydi. Ikkinchisi: jami argument uzunligi `ARG_MAX` (bu mashinada `getconf ARG_MAX` = 2097152) bilan cheklangan. `xargs` o'zi buyruqni bir necha marta chaqirib, cheklovdan oshmaydi (`--show-limits` bilan ko'rinadi: amalda 2 MB dan sal kam, bu mashinada 2060172 bayt), `-n N` esa har chaqiruvga N tadan argument beradi. `-P N` buyruqlarni N parallel ishga tushiradi: to'rtta `sleep 1` ketma-ket 4.013 s, `-P2` bilan 2.016 s oldi. `-I{}` har kirish qatorini shablonga qo'yadi, `-r` (GNU) bo'sh kirishda buyruqni umuman ishga tushirmaydi (`xargs echo bo'sh` kirishsiz ham bir marta ishlaydi, `-r` bilan yo'q). `rm -rf` bilan ishlatganda `-r` va `-0` xavfsizlik uchun muhim.

## Misol: pipeline modeli va filtrlar

Birinchi blok yuqoridagi strace'dagi shell'ni modelda takrorlaydi: `pipe`, ikkita `fork`, `dup2`, uchlarni yopish, `wait`. Model logi `strace` bilan deyarli bir xil ko'rinadi (shell `sh` pid 2, init pid 1 qatorlari tushirib qoldirilgan):

```os run
const k = new os.Kernel();
k.spawn(function* sh(sys) {
  const [r, w] = yield sys.pipe();
  yield sys.fork(function* (c) {
    yield c.dup2(w, 1); yield c.close(r); yield c.close(w);
    for (const line of ["alpha", "beta", "gamma"]) yield c.write(1, line + "\n");
    return 0;
  }, "producer");
  yield sys.fork(function* (c) {
    yield c.dup2(r, 0); yield c.close(r); yield c.close(w);
    let text = "";
    for (;;) { const d = yield c.read(0); if (d === "") break; text += d; }
    yield c.write(1, `consumer: ${text.split("\n").filter(Boolean).length} satr oldi\n`);
    return 0;
  }, "consumer");
  yield sys.close(r); yield sys.close(w);      // shell o'zi ikkala uchni yopadi
  yield sys.wait(); yield sys.wait();
  return 0;
}, { name: "sh" });
console.log(k.run());
console.log(k.logs.filter((l) => !l.includes("[pid   1]")).join("\n"));
```

```text
consumer: 3 satr oldi
{
  "reason": "idle",
  "steps": 27,
  "blocked": []
}
[pid   2] pipe() = [3,4]
[pid   2] fork(fn, "producer") = 3
[pid   2] fork(fn, "consumer") = 4
[pid   3] dup2(4, 1) = 1
[pid   2] close(3) = 0
[pid   3] close(3) = 0
[pid   4] dup2(3, 0) = 0
[pid   2] close(4) = 0
[pid   3] close(4) = 0
[pid   4] close(3) = 0
[pid   2] wait() <bloklandi: wait>
[pid   3] write(1, "alpha\n") = 6
[pid   4] close(4) = 0
[pid   3] write(1, "beta\n") = 5
[pid   4] read(0) = "alpha\nbeta\n"
[pid   3] write(1, "gamma\n") = 6
[pid   4] read(0) = "gamma\n"
[pid   3] +++ exited with 0 +++
[pid   4] read(0) = ""
[pid   2] <... wait resumed> = {"pid":3,"code":0}
[pid   2] --- SIGCHLD ---
[pid   2] wait() <bloklandi: wait>
[pid   4] write(1, "consumer: 3 satr oldi\n") = 22
[pid   4] +++ exited with 0 +++
[pid   2] <... wait resumed> = {"pid":4,"code":0}
[pid   2] --- SIGCHLD ---
[pid   2] +++ exited with 0 +++
```

Log'ni o'qing: `pipe() = [3,4]`, ikki `fork`, `dup2(4, 1)` (producer) va `dup2(3, 0)` (consumer), keyin hamma `close`'lar. Consumer `read(0)` ni `""` olganda EOF: bu faqat yozuvchi uchining oxirgi nusxasi yopilganidan keyin kelgan. Natijada `consumer: 3 satr oldi` chiqdi va `reason: "idle"`, `blocked: []` degani hech kim osilib qolmagan.

Endi uchta nosoz holat. `head`: iste'molchi bir marta o'qib chiqib ketadi (`head -1`), yozuvchi 200 marta yozmoqchi. `leak`: shell yozuvchi uchini yopmaydi. `full`: pipe 8 bayt, iste'molchi hech narsa o'qimaydi (`pause`):

```os run
type Mode = "head" | "leak" | "full";
function scenario(mode: Mode) {
  const k = new os.Kernel({ pipeSize: mode === "full" ? 8 : 65536 });
  const waited: string[] = [];
  k.spawn(function* sh(sys) {
    const [r, w] = yield sys.pipe();
    yield sys.fork(function* (c) {                       // producer (yes)
      yield c.dup2(w, 1); yield c.close(r); yield c.close(w);
      const chunk = mode === "full" ? "0123456789ABCDEFGHIJ" : "y\n";
      for (let i = 0; i < (mode === "full" ? 1 : 200); i++) yield c.write(1, chunk);
      return 0;
    }, "producer");
    yield sys.fork(function* (c) {                       // consumer (head -1 yoki oxirigacha o'quvchi)
      yield c.dup2(r, 0); yield c.close(r); yield c.close(w);
      if (mode === "head") { yield c.read(0, 2); return 0; }
      if (mode === "full") { yield c.pause(); return 0; }
      for (;;) { const d = yield c.read(0); if (d === "") break; }
      return 0;
    }, "consumer");
    yield sys.close(r);
    if (mode !== "leak") yield sys.close(w);             // "leak": shell yozuvchi uchini yopmaydi
    for (let i = 0; i < 2; i++) {
      const st = yield sys.wait();
      waited.push(st.signal !== undefined ? `pid ${st.pid}: ${os.signalName(st.signal)}` : `pid ${st.pid}: exit ${st.code}`);
    }
    return 0;
  }, { name: "sh" });
  const res = k.run({ maxSteps: 2000 });
  return { rejim: mode, tugadi: waited.join(", ") || "-", kutmoqda: res.blocked.join("; ") || "-" };
}
os.table(["head", "leak", "full"].map((m) => scenario(m as Mode)));
```

```text
 rejim | tugadi                        | kutmoqda
-------+-------------------------------+------------------------------------------------
 head  | pid 4: exit 0, pid 3: SIGPIPE | -
 leak  | pid 3: exit 0                 | 2 sh: wait; 4 consumer: read pipe:[1]
 full  | -                             | 2 sh: wait; 3 producer: write pipe:[1] (to'la)
```

Birinchi qatorda iste'molchi (pid 4) 0 bilan, yozuvchi (pid 3) esa SIGPIPE bilan tugadi, ya'ni `head -1` ssenariysi. Ikkinchi qator "yopilmagan uch": iste'molchi `read pipe:[1]` da, shell `wait` da kutmoqda va ikkalasi ham o'zgarmaydi: shell iste'molchi tugashini, iste'molchi esa shell'ning yopilmagan yozuvchi uchidan EOF kelishini kutadi (deadlock). Uchinchi qatorda yozuvchi `write pipe:[1] (to'la)` da bloklangan: 20 bayt sig'imi 8 bayt pipe'ga sig'madi va o'quvchi yo'q. Real Linux'da ham `strace -p` bunday jarayonni `write(1, ...)` yoki `read(0, ...)` da ko'rsatadi. Model chegarasi: bitta CPU, `PIPE_BUF` atomikligi va nonblocking rejim yo'q.

Endi filtrlar. Quyidagi blokda `cut`, `sort`, `uniq -c`, `sort -rn`, `head` va `grep -E` ni oddiy funksiyalar sifatida yozib, yuqoridagi real chiqishlar bilan taqqoslaymiz (kirish aynan `/tmp/l10/access.log`, 12 qator):

```os run
const log = `203.0.113.7 - - [15/Dec/2026:10:00:01 +0000] "POST /api/v1/telemetry HTTP/1.1" 204 0 0.012
198.51.100.23 - - [15/Dec/2026:10:00:02 +0000] "GET /api/v1/devices/118 HTTP/1.1" 200 812 0.034
203.0.113.7 - - [15/Dec/2026:10:00:03 +0000] "POST /api/v1/telemetry HTTP/1.1" 204 0 0.011
192.0.2.55 - - [15/Dec/2026:10:00:04 +0000] "POST /api/v1/telemetry HTTP/1.1" 500 91 0.870
203.0.113.7 - - [15/Dec/2026:10:00:05 +0000] "POST /api/v1/telemetry HTTP/1.1" 204 0 0.013
198.51.100.23 - - [15/Dec/2026:10:00:06 +0000] "GET /api/v1/devices/119 HTTP/1.1" 404 45 0.009
192.0.2.55 - - [15/Dec/2026:10:00:07 +0000] "POST /api/v1/telemetry HTTP/1.1" 500 91 0.910
203.0.113.9 - - [15/Dec/2026:10:00:08 +0000] "GET /healthz HTTP/1.1" 200 2 0.001
203.0.113.7 - - [15/Dec/2026:10:00:09 +0000] "POST /api/v1/telemetry HTTP/1.1" 204 0 0.012
198.51.100.23 - - [15/Dec/2026:10:00:10 +0000] "GET /api/v1/devices/118/track HTTP/1.1" 200 20480 0.212
192.0.2.55 - - [15/Dec/2026:10:00:11 +0000] "POST /api/v1/telemetry HTTP/1.1" 502 150 1.502
203.0.113.9 - - [15/Dec/2026:10:00:12 +0000] "GET /healthz HTTP/1.1" 200 2 0.001`.split("\n");

type Stage = (lines: string[]) => string[];
const cut = (d: string, f: number): Stage => (ls) => ls.map((l) => l.split(d)[f - 1] ?? "");
const grepE = (re: string): Stage => (ls) => ls.filter((l) => new RegExp(re).test(l));
const byBytes = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);          // LC_ALL=C
const sort: Stage = (ls) => [...ls].sort(byBytes);
const uniqC: Stage = (ls) => {                                                      // faqat QO'SHNI qatorlar
  const out: string[] = [];
  let prev: string | undefined, n = 0;
  for (const l of [...ls, undefined]) {
    if (l === prev) { n++; continue; }
    if (prev !== undefined) out.push(`${String(n).padStart(7)} ${prev}`);
    prev = l as string | undefined; n = 1;
  }
  return out;
};
const sortRn: Stage = (ls) => [...ls].sort((a, b) => parseInt(b) - parseInt(a) || -byBytes(a, b)); // teng bo'lsa butun qator teskari
const head = (n: number): Stage => (ls) => ls.slice(0, n);
const run = (input: string[], ...st: Stage[]) => st.reduce((x, s) => s(x), input);

console.log("cut -d' ' -f1 | sort | uniq -c | sort -rn | head -3");
console.log(run(log, cut(" ", 1), sort, uniqC, sortRn, head(3)).join("\n"));
console.log("\ngrep -E '\" 5[0-9][0-9] ' | cut -d' ' -f9 | sort | uniq -c");
console.log(run(log, grepE('" 5[0-9][0-9] '), cut(" ", 9), sort, uniqC).join("\n"));
console.log("\nsort'siz uniq -c (qo'shni bo'lmagan takrorlar birlashmaydi):");
console.log(run(log, cut(" ", 1), uniqC, head(4)).join("\n"));
```

```text
cut -d' ' -f1 | sort | uniq -c | sort -rn | head -3
      4 203.0.113.7
      3 198.51.100.23
      3 192.0.2.55

grep -E '" 5[0-9][0-9] ' | cut -d' ' -f9 | sort | uniq -c
      2 500
      1 502

sort'siz uniq -c (qo'shni bo'lmagan takrorlar birlashmaydi):
      1 203.0.113.7
      1 198.51.100.23
      1 203.0.113.7
      1 192.0.2.55
```

Birinchi natija real `cut -d' ' -f1 access.log | sort | uniq -c | sort -rn | head -3` bilan bir xil: `4 203.0.113.7`, so'ng teng 3 sonlilarda `198.51.100.23` `192.0.2.55` dan oldin (teskari tartib). Ikkinchi natija: `500` ikki marta, `502` bir marta. Uchinchisi `sort`siz `uniq -c` ning xatosi: `203.0.113.7` to'rtta alohida bo'lak bo'lib qoldi (bu yerda faqat birinchi to'rt qator ko'rsatilgan), har birining soni 1 (real `uniq -c` ham xuddi shu `1 203.0.113.7`, `1 198.51.100.23`, `1 203.0.113.7`, `1 192.0.2.55` deb boshlanadi).

### Mashq: pipeline yig'uvchi

`runPipeline` funksiyasini yozing: shell'ning `a | b | c` ni yig'ishi. Starter pipe'larni yaratadi, fork qiladi va dup2 qiladi, lekin hech qaysi jarayonda ortiqcha uchlarni yopmaydi. Natijada o'quvchilar EOF ko'rmaydi va zanjir osilib qoladi (namunadagi `statuses` `undefined` va kutayotgan jarayonlar bor):

```os run
type Stage = (sys: any) => Generator<any, number, any>;

// stages[i] ning stdout'i stages[i+1] ning stdin'iga ulanadi (a | b | c).
// Natija: har bosqichning chiqish kodi, bosqichlar tartibida (signal bilan o'lgan bo'lsa 128 + signal).
function* runPipeline(sys: any, stages: Stage[]): Generator<any, number[], any> {
  const n = stages.length;
  const pipes: [number, number][] = [];
  for (let i = 0; i < n - 1; i++) pipes.push(yield sys.pipe());
  const pids: number[] = [];
  for (let i = 0; i < n; i++) {
    const pid = yield sys.fork(function* (c: any) {
      if (i > 0) yield c.dup2(pipes[i - 1][0], 0);
      if (i < n - 1) yield c.dup2(pipes[i][1], 1);
      // TODO: bola jarayonda hamma pipe uchlarini yoping, aks holda o'quvchi EOF ko'rmaydi.
      return yield* stages[i](c);
    }, "stage" + i);
    pids.push(pid);
  }
  // TODO: shell'ning o'zi ham hamma pipe uchlarini yopishi kerak.
  const status = new Map<number, number>();
  for (let i = 0; i < n; i++) {
    const r = yield sys.wait();
    status.set(r.pid, r.signal !== undefined ? 128 + r.signal : r.code);
  }
  return pids.map((p) => status.get(p) as number);
}

// Namuna: producer | upper | printer
const producer: Stage = function* (s) { for (const w of ["salom", "linux"]) yield s.write(1, w + "\n"); return 0; };
const upper: Stage = function* (s) {
  for (;;) { const d = yield s.read(0); if (d === "") return 0; yield s.write(1, d.toUpperCase()); }
};
const printer: Stage = function* (s) {
  let all = "";
  for (;;) { const d = yield s.read(0); if (d === "") break; all += d; }
  yield s.write(1, "oxirgi bosqich oldi: " + JSON.stringify(all) + "\n");
  return 0;
};
let statuses: number[] | undefined;
const demo = new os.Kernel();
demo.spawn(function* sh(sys) { statuses = yield* runPipeline(sys, [producer, upper, printer]); }, { name: "sh" });
const res = demo.run();
console.log("chiqish kodlari:", statuses, "| tugagan jarayonlar kutmoqda:", res.blocked.length);
```

```os test
type Prog = (s: any) => Generator<any, number, any>;
const prod = (lines: string[]): Prog => function* (s) { for (const l of lines) yield s.write(1, l + "\n"); return 0; };
const many = (n: number): Prog => function* (s) { for (let i = 0; i < n; i++) yield s.write(1, "y\n"); return 0; };
const sink: Prog = function* (s) {
  let all = "";
  for (;;) { const d = yield s.read(0); if (d === "") break; all += d; }
  yield s.write(1, "got:" + all.replace(/\n/g, ",") + "\n");
  return 0;
};
const up: Prog = function* (s) { for (;;) { const d = yield s.read(0); if (d === "") return 0; yield s.write(1, d.toUpperCase()); } };
const head1: Prog = function* (s) { yield s.read(0, 2); return 0; };
const failing: Prog = function* (s) { for (;;) { const d = yield s.read(0); if (d === "") return 3; yield s.write(1, d); } };
function drive(stages: Prog[]) {
  const kern = new os.Kernel();
  let st: number[] | undefined;
  let nextFds: number[] | undefined;
  kern.spawn(function* sh(sys) {
    st = yield* runPipeline(sys, stages);
    nextFds = yield sys.pipe();
  }, { name: "sh" });
  kern.run({ maxSteps: 5000 });
  return { st, nextFds, terminal: kern.terminal };
}
check("ikki bosqich: ma'lumot oxirigacha yetadi, kodlar [0, 0]", () => {
  const r = drive([prod(["a", "b"]), sink]);
  return JSON.stringify(r.st) === "[0,0]" && r.terminal === "got:a,b,\n";
});
check("uch bosqich: o'rtadagi filtr ma'lumotni o'zgartiradi", () => {
  const r = drive([prod(["salom", "linux"]), up, sink]);
  return JSON.stringify(r.st) === "[0,0,0]" && r.terminal === "got:SALOM,LINUX,\n";
});
check("head -1: yozuvchi SIGPIPE oladi, kodi 141, o'quvchiniki 0", () => JSON.stringify(drive([many(300), head1]).st) === "[141,0]");
check("o'rtadagi bosqich kodi saqlanadi: [0, 3, 0]", () => JSON.stringify(drive([prod(["x"]), failing, sink]).st) === "[0,3,0]");
check("shell'da ochiq pipe uchi qolmaydi: keyingi pipe() 3 va 4 beradi", () => JSON.stringify(drive([prod(["a"]), sink]).nextFds) === "[3,4]");
check("bitta bosqichli zanjir (pipe'siz) ishlaydi", () => JSON.stringify(drive([prod(["q"])]).st) === "[0]");
```

Testlar kutilgan holatlarni sinaydi: ma'lumot oxirigacha, SIGPIPE, kodlar tartibi. Eng muhimi oxirgidan oldingisi: shell pipe uchlarini yopmasa, keyingi `pipe()` `[3, 4]` emas, undan katta raqamlarni beradi.

## Qachon qo'llamaslik kerak

- **Murakkab matn tuzilmasi uchun pipe-filtr zanjiri yaramaydi.** JSON, CSV (qo'shtirnoq ichida vergul), ko'p qatorli yozuvlar uchun `jq`, `csvkit` yoki Node.js skripti ishonchli. `cut -d,` tirnoqlangan maydonlarni buzadi.
- **`grep` natijasini kod bilan solishtirmang.** `grep` chiqish kodi 0 (topildi), 1 (topilmadi) yoki 2 (xato): `set -e` va `pipefail` bilan `grep -q` yoki `|| true` kombinatsiyasini ongli qo'llang. `grep -c` qatorlarni sanaydi, hodisalarni emas.
- **`sort | uniq` katta kirishda og'ir.** Butun kirish saralanadi; faqat noyob qiymatlar kerak bo'lsa `sort -u`, hisoblash uchun esa `awk '{c[$1]++}'` (11-dars) xotirada hash jadval bilan qator saralashsiz ishlaydi.
- **`xargs` bilan `-0` siz fayl nomlarini uzatmang.** Ayniqsa `rm`, `mv` bilan. Bo'shliq yoki yangi qator bor nom chalkashtiradi; `find ... -exec cmd {} +` ham xavfsiz alternativ.
- **Pipeline o'rtasida o'z buferingizga tayanmang.** Real vaqtda tahlil qilinadigan zanjirda har filtr buferlashini tekshiring: `grep --line-buffered`, `stdbuf -oL`. Muammo qaytsa, bitta uzun zanjir o'rniga ishlovchi servisga o'tish (log agentlari) mantiqli.

## Production'da

- **Pipeline holatini ko'ring:** `echo "${PIPESTATUS[@]}"` hamma bosqich kodini beradi. Skriptlarda `set -o pipefail` (13-dars) bilan birga ishlating va SIGPIPE (141) kutilgan holatini alohida tutting.
- **Osilgan zanjirni tashxislash:** `ps -o pid,stat,wchan:20,cmd` da bosqichlar `anon_pipe_read` yoki `anon_pipe_write` da turadimi (bu kernel'da `cat` va `yes` shunday ko'rindi; boshqa kernel versiyasida nom farq qilishi mumkin); `ls -l /proc/<pid>/fd` da pipe `inode` raqamlari (`pipe:[N]`) bir zanjirni bog'laydi; `lsof` yozuvchi uchini ushlab turgan ortiqcha jarayonni topadi.
- **Pipe sig'imi:** `fcntl(F_GETPIPE_SZ)` va `/proc/sys/fs/pipe-max-size`; katta sig'im throughput'ni oshirishi mumkin, lekin backpressure'ni kechiktiradi. Sozlashdan oldin o'lchang.
- **Katta kirishda:** `LC_ALL=C sort -S 1G -T /var/tmp` (`-S` xotira bufer, `-T` vaqtinchalik katalog; `/tmp` to'lib qolmasin), `sort --parallel=N`. `xargs -P` bilan parallellik CPU yadrolar soniga mos bo'lsin.
- **Chiqish yo'li:** log tahlilini doim takrorlanadigan qiling: `LC_ALL=C`, aniq `cut -d` va regex, natija uchun `| head` o'rniga `| head -n 20` kabi aniq son.

## Xulosa

- Pipe - kernel'dagi 65536 baytlik (default) bir yo'nalishli bufer; `a | b | c` esa bir vaqtda ishlaydigan jarayonlar, ularni shell `pipe`, `fork`, `dup2` va `close` bilan yig'adi.
- EOF faqat hamma yozuvchi uchlari yopilganda keladi; yopilmagan nusxa pipeline'ni osiltiradi. To'la pipe yozuvchini bloklaydi (backpressure), o'quvchisiz pipe'ga yozuv SIGPIPE beradi (kod 141).
- Pipeline kodi sukut bo'yicha oxirgi buyruqniki; `PIPESTATUS` hammasini beradi, `pipefail` noldan farqli eng o'ngdagisini qaytaradi.
- Zanjir o'rtasidagi dastur chiqishi pipe bo'lgani uchun blok bilan buferlanadi: `--line-buffered` yoki `stdbuf -oL` real vaqtda natija beradi. `sort | uniq -c` juftligida `uniq` faqat qo'shni takrorlarni birlashtiradi, `LC_ALL=C` tartibni takrorlanuvchi qiladi.
- `xargs` kirishni argumentga aylantiradi: bo'shliqli nomlar uchun `-0` (va `find -print0`), uzunlik chegarasi `ARG_MAX`, parallellik `-P`, bo'sh kirish uchun `-r`.
