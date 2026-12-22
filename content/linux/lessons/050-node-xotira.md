---
n: 50
slug: node-xotira
title: "Node.js xotirasi: V8 heap, RSS va konteyner limiti"
summary: "Node.js jarayonining xotirasi V8 heap'idan ancha ko'p: heapUsed, heapTotal, external va arrayBuffers, native xotira, kod va kutubxonalar. process.memoryUsage() va v8.getHeapStatistics() maydonlari, --max-old-space-size va --max-old-space-size-percentage nimani cheklashi. Eng muhim farq: heap chegarasiga yetsa V8 o'zi abort qiladi (JavaScript heap out of memory, exit 134), konteyner (cgroup) limitiga yetsa kernel SIGKILL yuboradi (exit 137, OOMKilled). Real mashinada default heap limit cgroup limitining yarmi atrofida, lekin 259 MB dan past tushmasligi, 128 MB cgroup ichida heap leak va Buffer leak qanday o'lishi, --max-old-space-size 96 dan 112 ga o'tganda 134 dan 137 ga sakrash o'lchanadi. Mashqda o'lim sababini aniqlovchi diagnose() yoziladi."
duration: 55
sources:
  - id: node-cli
    note: "--max-old-space-size va --max-old-space-size-percentage bayroqlari (bu mashinada node --help orqali ham tekshirildi)"
  - id: v8-gc
    note: "V8 heap young va old generation'ga bo'linishi, Scavenger (young) va Mark-Compact (old) GC'lar, GC to'xtashlari"
  - id: k-cgroup-v2
    note: "memory.max (qattiq limit, OOM killer shu cgroup ichida), memory.high (yumshoq, OOM yo'q), memory.events (max, oom, oom_kill hisoblagichlari)"
  - id: node-process
    note: "process.memoryUsage() maydonlari (rss, heapTotal, heapUsed, external, arrayBuffers), process.constrainedMemory()"
quiz:
  - q: "Node.js servisi Kubernetes'da `memory: 256Mi` limit bilan ishlaydi, hech qanday `--max-old-space-size` berilmagan. Heap leak sabab pod vaqti-vaqti bilan `OOMKilled` (exit 137) bo'ladi, loglarda esa hech qanday JavaScript xatosi yo'q. Nega V8 o'zi xato bermadi?"
    options:
      - "V8 heap xatosini `--trace-gc` yoqilgandagina loglarga yozib chiqaradi"
      - "Node cgroup limitini umuman o'qiy olmaydi va host'dagi bo'sh RAM'ni kutadi"
      - "Kichik limitda default heap chegarasi undan baland: kernel oldin o'ldirdi"
      - "137 aslida V8'ning heap xatosi kodi, faqat xabar stderr'ga yetib bormaydi"
    answer: 2
    explain: "Node limitni ko'radi (`process.constrainedMemory()` 64 va 256 MB qaytardi), lekin default heap chegarasi kichik limitda undan past tushmaydi: `heap_size_limit` 64, 256 va 512 MB cgroup'da bir xil, 259 MB edi (1 GB'da 524 MB). 256 MB konteynerda heap chegarasiga yetmasdan cgroup limiti tugaydi: SIGKILL ushlanmaydi, JavaScript kodiga ham, logga ham yetmaydi. 137 = 128 + 9 (SIGKILL), V8 kodi emas."
  - q: "Jarayon `FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory` yozib, exit code 134 bilan tugadi. Bu nimani anglatadi?"
    options:
      - "V8 o'z heap chegarasiga yetib, o'zi abort qildi (SIGABRT), bu cgroup OOM emas"
      - "Kernel OOM killer konteyner limiti tugagani uchun jarayonni `SIGKILL` bilan o'ldirdi"
      - "Jarayon tashqaridan `SIGTERM` oldi va graceful shutdown'ni 134 kodi bilan tugatdi"
      - "Disk to'ldi: V8 heap'ni diskka bo'shata olmay, jarayonni 134 kodi bilan yopdi"
    answer: 0
    explain: "Bu V8 ning ichki chegarasi (`--max-old-space-size` yoki default). Jarayonni kernel emas, V8 o'zi `abort()` bilan to'xtatadi, shuning uchun stderr'da xabar bor va exit code 134 (SIGABRT). Kernel OOM'i 137 (SIGKILL) beradi va dmesg'da `Memory cgroup out of memory` bo'ladi. Bu mashinada ikkala holat ham o'lchandi."
  - q: "Node'da `Buffer.alloc(100 * 1024 * 1024, 1)` chaqirilgandan keyin `process.memoryUsage()` da nima o'zgaradi?"
    options:
      - "`heapUsed` taxminan 100 MB ga o'sadi, `external` esa deyarli o'zgarmaydi"
      - "`heapTotal` taxminan 100 MB ga o'sadi, `rss` esa deyarli o'zgarmay qoladi"
      - "Hech narsa: sahifalar o'qilmaguncha Buffer fizik xotira egallamay turadi"
      - "`external` va `rss` o'sadi, `heapUsed` deyarli o'zgarmaydi"
    answer: 3
    explain: "Buffer ma'lumoti V8 heap'idan tashqarida, native xotirada turadi. Bu mashinada: `heapUsed` 3.5 dan 4.1 MB ga, `external` 1.2 dan 101.5 MB ga, `arrayBuffers` 0 dan 100 MB ga, `rss` 36 dan 140 MB ga o'zgardi. Shuning uchun `--max-old-space-size` bunday xotirani cheklamaydi."
  - q: "128 MB cgroup ichida `--max-old-space-size=96` bilan heap leak `exit 134` bilan tugadi, `--max-old-space-size=112` bilan esa `exit 137` bilan. Eng to'g'ri xulosa?"
    options:
      - "112 qiymati 128 MB'lik cgroup uchun yaroqsiz, shuning uchun V8 uni e'tiborsiz qoldiradi"
      - "Bayroq butun jarayon xotirasini cheklamaydi, uni limitdan ancha past qo'ying"
      - "`--max-old-space-size` 100 dan katta qiymatlarda ishlamaydi va default chegara qaytadi"
      - "cgroup limiti jarayon ishga tushganda tekshiriladi, keyingi o'sishni esa V8 boshqaradi"
    answer: 1
    explain: "Real o'lchov: 32, 64, 80 va 96 da jarayonni V8 to'xtatdi (134), 112 da esa V8 chegarasiga yetmasdan cgroup limiti tugadi (137, `oom_kill` 1). Ya'ni `--max-old-space-size` jarayon xotirasining bir qismi: unga young generation, native va tashqi xotira qo'shiladi. Shu sababli chegarani konteyner limitidan ancha past qo'yish kerak. Aniq nisbat ilovaga bog'liq, o'lchang."
  - q: "Konteyner limiti 256 MB. `node --max-old-space-size-percentage=50` ishga tushirilganda `heap_size_limit` nechaga yaqin bo'ldi va bu nimani ko'rsatadi?"
    options:
      - "6885 MB atrofida: foiz konteyner limitidan emas, host'ning mavjud xotirasidan olinadi"
      - "259 MB atrofida: cgroup ichida bu bayroq e'tiborsiz qoladi va default chegara ishlaydi"
      - "131 MB atrofida: foiz konteynerning cheklangan xotirasidan, ya'ni 256 MB limitidan olinadi"
      - "256 MB atrofida: foizdan qat'i nazar heap chegarasi cgroup limitiga tenglashtiriladi"
    answer: 2
    explain: "Bu mashinada: 256M cgroup ichida percentage=50 bilan `heap_size_limit` 131 MB, 75 bilan 195 MB bo'ldi, cgroup'siz percentage=50 bilan esa 6885 MB. Demak bayroq 'available memory' ni cgroup limitidan oladi va konteynerga moslashadigan chegarani beradi. Faqat bu bayroq `node --help` da bor Node 22.23.5 da tekshirildi; boshqa versiyalarda mavjudligini tekshirib ko'ring."
  - q: "Heap'dagi 1 mln obyekt tashlanib, `gc()` chaqirilgach `heapUsed` 98 MB dan 3.7 MB ga tushdi, lekin `rss` 265 dan atigi 242 MB ga tushdi. Sabab nima bo'lishi mumkin?"
    options:
      - "RSS jarayon tugaguncha kamaymaydi, ko'ringan 23 MB farq esa o'lchash xatosi xolos"
      - "V8'ning `gc()` chaqiruvi obyektlarni belgilaydi, lekin ularning xotirasini bo'shatmaydi"
      - "RSS asosan `heapUsed` dan iborat, shuning uchun GC shunchaki hali to'liq tugamagan"
      - "RSS'da tirik Buffer ham bor va V8 bo'sh sahifalarni darhol OS'ga qaytarmasligi mumkin"
    answer: 3
    explain: "RSS = heap + external (Buffer) + native + kod. Tajribada 100 MB'lik Buffer tirik edi, shuning uchun RSS 100 MB'dan pastga tushmadi. Heap'ning o'zi 118 dan 38 MB gacha kichraydi, lekin RSS 23 MB'ga tushdi: sahifalarning hammasi darhol OS'ga qaytmagan ko'rinadi (bu darsda sababni to'liq o'lchamadik). GC'dan keyin RSS pasaymasa ham heap 'bo'shagan' bo'lishi mumkin."
  - q: "Konteyner limiti 128 MB. `--max-old-space-size=64`, lekin kod 16 MB'lik Buffer'larni ushlab turib to'playdi. Jarayon qanday tugaydi?"
    options:
      - "Exit 137: Buffer heap'dan tashqarida, shu sabab cgroup limiti tugab SIGKILL keladi"
      - "Exit 134: Buffer'lar heap chegarasiga kiradi va V8 'heap out of memory' beradi"
      - "Hech qachon tugamaydi: eski Buffer'lar limitga yetganda swap'ga chiqib turaveradi"
      - "Exit 0: limitga yetganda `Buffer.alloc` `null` qaytaradi va sikl tinch tugaydi"
    answer: 0
    explain: "Bu mashinada aynan shu tajriba: 112 MB Buffer'ga yetganda `heapUsed` 4 MB edi (64 MB chegaradan uzoq), `external` 113 MB, jarayon exit 137 bilan o'ldi, cgroup `oom_kill` 1 ga oshdi. Heap chegarasi tashqi xotirani nazorat qilmaydi."
task:
  title: "OOM sababini aniqlash"
  prompt: |
    Ikki funksiya yozing.

    1. `parseUsage(line)` - skript chiqargan satrdan `{ rss, heapUsed, external }` (MB, sonlar) ajratadi. Satr ko'rinishi: `112 MB Buffer: rss 152 MB, heapUsed 4 MB, external 113 MB` yoki `400000 obyekt: rss 136 MB, heapUsed 91 MB`. `external` yo'q bo'lsa 0 bo'ladi. `rss` yoki `heapUsed` yo'q bo'lsa ham 0.
    2. `diagnose(r)` - tugagan jarayon haqidagi ma'lumotdan sababni qaytaradi. `r = { exitCode, stderr, oomKillBefore, oomKillAfter, last }`, bunda `last` - `parseUsage` natijasi. Qoidalar (tartib bilan):
       - `exitCode === 0` -> `"ok"`.
       - `exitCode === 134` va `stderr` da `heap out of memory` bor -> `"heap-limit"` (V8 o'z chegarasiga yetdi).
       - `exitCode === 137` va `oomKillAfter > oomKillBefore` -> cgroup OOM: `last.external >= last.heapUsed` bo'lsa `"cgroup-oom-external"`, aks holda `"cgroup-oom-heap"`.
       - `exitCode === 137` va hisoblagich o'zgarmagan -> `"sigkill-other"` (masalan, orkestrator yoki qo'lda `kill -9`).
       - Qolgan hamma holat -> `"other"`.
  lang: ts
  starter: |
    function parseUsage(line: string) {
      // TODO: "rss 152 MB", "heapUsed 4 MB", "external 113 MB" maydonlarini ajrating (yo'q bo'lsa 0)
      return { rss: 0, heapUsed: 0, external: 0 };
    }

    type Run = { exitCode: number; stderr: string; oomKillBefore: number; oomKillAfter: number; last: { rss: number; heapUsed: number; external: number } };

    function diagnose(r: Run): string {
      if (r.exitCode === 0) return "ok";
      // TODO: 134 va 137 holatlari
      return "other";
    }

    const last = parseUsage("112 MB Buffer: rss 152 MB, heapUsed 4 MB, external 113 MB");
    console.log(last);
    console.log(diagnose({ exitCode: 137, stderr: "", oomKillBefore: 0, oomKillAfter: 1, last }));
  solution: |
    function parseUsage(line: string) {
      const num = (name: string) => Number(line.match(new RegExp(`${name} (\\d+) MB`))?.[1] ?? 0);
      return { rss: num("rss"), heapUsed: num("heapUsed"), external: num("external") };
    }

    type Run = { exitCode: number; stderr: string; oomKillBefore: number; oomKillAfter: number; last: { rss: number; heapUsed: number; external: number } };

    function diagnose(r: Run): string {
      if (r.exitCode === 0) return "ok";
      if (r.exitCode === 134 && r.stderr.includes("heap out of memory")) return "heap-limit";
      if (r.exitCode === 137) {
        if (r.oomKillAfter > r.oomKillBefore) return r.last.external >= r.last.heapUsed ? "cgroup-oom-external" : "cgroup-oom-heap";
        return "sigkill-other";
      }
      return "other";
    }

    const last = parseUsage("112 MB Buffer: rss 152 MB, heapUsed 4 MB, external 113 MB");
    console.log(last);
    console.log(diagnose({ exitCode: 137, stderr: "", oomKillBefore: 0, oomKillAfter: 1, last }));
  solutionNotes: |
    - `parseUsage` uchun har maydonga alohida regex yaxshiroq: satrda maydonlar bo'lmasligi mumkin, shuning uchun mos kelmasa 0 beramiz (`match?.[1] ?? 0`). Bitta katta regex maydonlardan biri yo'q bo'lsa butunlay yiqiladi.
    - `diagnose` da tartib muhim: avval `ok`, keyin 134, keyin 137. 137 da `oom_kill` hisoblagichi farqi asosiy dalil: u kernel cgroup OOM'ini boshqa SIGKILL manbalaridan (orkestrator timeout, `kill -9`) ajratadi.
    - `external >= heapUsed` oddiy evristika: Buffer yoki native xotira heap'dan katta bo'lsa, `--max-old-space-size` ni kamaytirish yordam bermaydi, tashqi xotirani topish kerak.
    - Real tizimda `oomKillBefore/After` konteyner cgroup'ining `memory.events` (v2) yoki `memory.oom_control` (v1) fayllaridan olinadi.
  checklist:
    - "`parseUsage` rss, heapUsed va external ni ajratadi, yo'q maydonga 0 beradi"
    - "134 va `heap out of memory` -> heap-limit"
    - "137 va oom_kill oshgan -> external heapUsed'dan katta/kichikligiga qarab ikki xil sabab"
    - "137 va hisoblagich o'zgarmagan -> sigkill-other"
    - "0 -> ok, boshqa kodlar -> other"
---

## Muammo

Ikki Node.js servisi ishlab chiqarishda yiqilmoqda. Birinchisi Kubernetes'da haftada bir marta `OOMKilled` bilan to'xtaydi: exit code 137, loglarda esa hech narsa: na xato, na stack trace. Ikkinchisi stderr'ga `FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory` yozib, exit code 134 bilan tugaydi. Jamoa ikkalasida ham "heap'ni kattalashtiramiz" deb `--max-old-space-size=4096` qo'ydi, va birinchi servis endi tez-tez o'la boshladi.

Bu ikki o'lim ikki xil chegaradan. Birini Node'ning o'zi (V8) tashlaydi, ikkinchisini kernel. Ular orasidagi farqni va ularning munosabatini bilmasdan sozlash noto'g'ri tomonga ketadi. Bu dars xotira modulining oxirgi qismi: oldingi darslardagi RSS (49-dars), cgroup limiti va OOM killer (48-dars) Node.js jarayoniga qo'llaniladi, real mashinada o'lchanadi.

## Asosiy g'oya

### Node jarayoni xotirasi nimalardan iborat

Node.js jarayoni oddiy Linux jarayoni: virtual manzil maydoni, anonim va fayl sahifalari (36-43 darslar). Uning ichida bir nechta "hovuz" bor:

- **V8 heap** - JavaScript obyektlari (obyekt, massiv, satr, closure) turgan joy. V8 blogidagi Orinoco tavsifiga ko'ra heap avlodlarga bo'lingan: **young generation** (yangi obyektlar, tez-tez va arzon "scavenge" GC) va **old generation** (omon qolganlar, kamdan-kam va qimmatroq mark-compact GC). Old generation hajmini `--max-old-space-size` cheklaydi.
- **external / ArrayBuffer** - `Buffer`, `ArrayBuffer`, typed array ma'lumoti V8 heap'idan tashqarida native xotirada turadi. Heap'da faqat kichik "dasta" obyekt bo'ladi.
- **native va boshqa** - Node va V8'ning o'z kodi va tuzilmalari, native addon'lar, `malloc` bilan olingan xotira, thread stack'lar, kutubxonalar va binary fayl sahifalari (`RssFile`).

`process.memoryUsage()` shularni ko'rsatadi: `rss` (jarayonning RAM'dagi jami sahifalari, 49-dars), `heapTotal` (V8 heap uchun ajratilgan), `heapUsed` (heap'dagi ishlatilgan qism), `external` (V8 kuzatadigan tashqi xotira) va `arrayBuffers` (ArrayBuffer va Buffer'lar uchun xotira, `external` ning bir qismi). `v8.getHeapStatistics()` yana chuqurroq: `heap_size_limit` (V8 ruxsat bergan eng katta heap), `total_available_size`, `used_heap_size` va boshqalar. `process.constrainedMemory()` jarayon uchun OS qo'ygan limitni (cgroup) qaytaradi.

### Ikki chegara, ikki xil o'lim

**V8 heap chegarasi.** `--max-old-space-size=<MB>` old generation'ning eng katta hajmini belgilaydi. Chegaraga yetganda va GC xotira bo'shata olmasa V8 o'zi `FATAL ERROR: ... JavaScript heap out of memory` yozadi va `abort()` qiladi: exit code 134 (128 + SIGABRT 6). Bu "tartibli" o'lim: stderr'da xabar bor, `--report-on-fatalerror` va core dump kabi vositalar ishlaydi (ularni bu darsda sinamadik).

**Konteyner (cgroup) chegarasi.** Kubernetes `resources.limits.memory` ni cgroup limitiga aylantiradi: v2 da `memory.max`, v1 da `memory.limit_in_bytes` (bu mashinada faqat v1 bor, shuning uchun o'lchovlar shu fayl bilan). Hujjatga ko'ra cgroup `memory.max` ga yetsa va xotira kamaytirilmasa OOM killer shu cgroup ichida ishga tushadi (48-dars) va jarayonga `SIGKILL` yuboradi. exit code 137, JavaScript xatosi yo'q, `finally` ham, `process.on('SIGTERM')` ham ishlamaydi (59-dars).

```mermaid
flowchart TD
    A["Node xotirani oshiryapti"] --> B{"qaysi chegara oldin?"}
    B -->|"V8 heap_size_limit"| C["FATAL ERROR: heap out of memory<br/>abort, exit 134"]
    B -->|"cgroup memory.max"| D["kernel OOM killer<br/>SIGKILL, exit 137, OOMKilled"]
```

Ular bir-biridan mustaqil. Qaysi biri birinchi bo'lishi shu ikki sondan: heap chegarasi va konteyner limiti. Heap chegarasi konteyner limitidan baland bo'lsa yoki xotira heap'dan tashqarida to'planayotgan bo'lsa (Buffer, native), V8 hech qachon o'z xatosini bermaydi, kernel o'ldiradi.

### Default heap chegarasi kichik konteynerga mos emas

Intuitiv kutish: Node cgroup limitini ko'rib, heap'ni undan past qilib tanlaydi. Bu mashinada (Node 22.24.0, 16 GB RAM, cgroup v1) buni o'lchadik va kutish yarim to'g'ri chiqdi. 1 GB va undan katta limitda default `heap_size_limit` limitning yarmi atrofida. Lekin 64, 256 va 512 MB limitda u bir xil, 259 MB: 64 va 256 MB konteynerda heap chegarasi limitdan baland qoladi. Aniq `--max-old-space-size` yoki `--max-old-space-size-percentage` esa kichik konteynerga ham moslangan chegara beradi. Bu xulosa aynan shu Node versiyasi va cgroup v1 uchun tekshirildi; boshqa muhitda o'z-o'zingiz sinab ko'ring.

## Chuqurroq: o'lchovlar va cgroup hisobi

### memoryUsage maydonlari

Quyidagi real o'lchovda bir jarayon: boshlang'ich, 100 MB Buffer, 1 mln obyekt, keyin obyektlar tashlanib `gc()` chaqirilgan. Kuzating: Buffer `heapUsed` ni emas, `external` va `arrayBuffers` ni oshiradi; obyektlar esa `heapUsed` va `heapTotal` ni. `rss` ikkalasini ham oladi. GC'dan keyin `heapUsed` tushadi, lekin `rss` ning heap qismi to'liq qaytmaydi.

### cgroup: anonim va fayl sahifalari

Konteyner limitiga **anonim** sahifalar (heap, Buffer, malloc) ham, **fayl** sahifalari (Node binary, kutubxonalar, page cache) ham hisoblanadi. Farq: fayl sahifalari reclaim qilinadi (diskdagi nusxadan qayta o'qiladi, 45-46 darslar), anonim sahifalar esa swap'siz bo'lsa qaytarib bo'lmaydi (47-dars). Shu sababli limitga yetganda kernel avval fayl sahifalarini chiqaradi (RSS'dagi `RssFile` kamayadi), OOM faqat **anonim** xotira limitga yetgandagina. Real kill yozuvlarida ham shunday: 128 MB cgroup'da qurbon `anon-rss` 125-129 MB bo'lgan (`file-rss` esa 34-37 MB). Shuning uchun konteyner xotirasini rejalashtirishda RSS emas, anonim qism (`RssAnon`) hal qiluvchi.

cgroup v2 ning fayllari: `memory.max` (qattiq limit), `memory.high` (yumshoq: oshsa jarayon throttle qilinadi va reclaim bosimi ostida qoladi, lekin OOM killer chaqirilmaydi), `memory.events` ichida `high`, `max`, `oom`, `oom_kill` hisoblagichlari. v1 da `oom_kill` hisoblagichi `memory.oom_control` ichida, bu mashinada shundan foydalandik.

### Heap chegarasini qanday tanlash

Eng sodda qoida: heap chegarasi konteyner limitidan **sezilarli past** bo'lishi kerak, shunda V8 o'z "tartibli" xatosini cgroup SIGKILL'idan oldin beradi, va Buffer, native xotira va young generation uchun joy qoladi. Ko'rsatkich qiymati ilovaga bog'liq, shuning uchun uni o'lchaymiz. Real tajriba: 128 MB cgroup, heap leak, turli `--max-old-space-size`:

32, 64, 80, 96 -> exit 134 (V8 oldin to'xtadi), 112 -> exit 137 (kernel oldin). Bu aniq nisbat emas: u shu leak skripti, shu Node versiyasi va shu limit uchun. Boshqa ilovada young generation va native xotira boshqacha bo'ladi. Amaliy yo'l: konteyner limitining yarmi yoki uch choragi atrofidan boshlab, haqiqiy yuk ostida `rss` va `RssAnon` ni kuzatib moslashtirish. Bu "yarim yoki 75%" evristika, kernel yoki Node hujjatidan olingan kafolat emas. Konteynerga moslanadigan variant: `--max-old-space-size-percentage`, u foizni cheklangan xotira hajmidan hisoblaydi (bu mashinada tekshirilgan).

## Misol: Node'ni cgroup ichida o'ldiramiz

### Laboratoriya: heap chegarasi va cgroup

Modelda 1 "sahifa" = 1 MB (`pageKb: 1024`). `runNode` Node jarayonini 128 MB cgroup ichida ishga tushiradi va har qadamda 16 MB xotira oladi: yo heap (V8 chegarasi tekshiriladi), yo Buffer (tekshirilmaydi). V8 chegarasini lab kodining o'zida modellaymiz: `heapLimitMb` oshsa jarayon exit 134 bilan "abort" qiladi. cgroup chegarasini esa `os.mm.System` kernel tomondan qo'llaydi:

```os run
type Opt = { cgroupMb: number; heapLimitMb: number; leak: "heap" | "buffer" };
function runNode(o: Opt) {
  const sys = new os.mm.System({ ram: 16384, swap: 0, pageKb: 1024 });
  sys.cgroup("pod", { max: o.cgroupMb });
  const p = sys.spawn("node", { cgroup: "pod" });
  const base = p.mmap(8, { name: "runtime" });
  p.touch(base!, 0, 8, { write: true });
  let heap = 0, external = 0, exit = 0, msg = "";
  while (p.alive && exit === 0) {
    if (o.leak === "heap" && heap + 16 > o.heapLimitMb) { exit = 134; msg = "FATAL ERROR: JavaScript heap out of memory"; break; }
    const r = p.mmap(16, { name: o.leak });
    p.touch(r!, 0, 16, { write: true });
    if (!p.alive) break;
    if (o.leak === "heap") heap += 16; else external += 16;
  }
  if (!p.alive) { exit = 137; msg = "SIGKILL (cgroup OOM)"; }
  return { exit, msg, heapMb: heap, externalMb: external, oomKill: sys.cgroups.get("pod")!.events.oom_kill };
}
const rows = [
  { holat: "heap leak, chegara 8192 (default)", ...runNode({ cgroupMb: 128, heapLimitMb: 8192, leak: "heap" }) },
  { holat: "heap leak, chegara 64", ...runNode({ cgroupMb: 128, heapLimitMb: 64, leak: "heap" }) },
  { holat: "Buffer leak, chegara 64", ...runNode({ cgroupMb: 128, heapLimitMb: 64, leak: "buffer" }) },
];
for (const r of rows) console.log(JSON.stringify(r));
```

```text
{"holat":"heap leak, chegara 8192 (default)","exit":137,"msg":"SIGKILL (cgroup OOM)","heapMb":112,"externalMb":0,"oomKill":1}
{"holat":"heap leak, chegara 64","exit":134,"msg":"FATAL ERROR: JavaScript heap out of memory","heapMb":64,"externalMb":0,"oomKill":0}
{"holat":"Buffer leak, chegara 64","exit":137,"msg":"SIGKILL (cgroup OOM)","heapMb":0,"externalMb":112,"oomKill":1}
```

Birinchi qator: heap chegarasi cgroup limitidan ancha baland (8192 MB), shuning uchun jarayon heap 112 MB bo'lganda cgroup'da o'ldi: `exit: 137`, `oomKill: 1` va hech qanday V8 xabari yo'q. Ikkinchida chegara 64 MB: V8 oldin to'xtadi (`exit: 134`), cgroup'ga tegilmadi (`oomKill: 0`). Uchinchisida chegara 64 MB, lekin leak Buffer'da: heap 0 MB, `externalMb` 112 va `exit: 137`: V8 chegarasi bu xotirani ko'rmaydi. Modelda faqat xotira sanaladi: GC, young generation va real V8 xatti-harakati yo'q, faqat "qaysi chegara birinchi" mantig'i. Real o'lchov quyida.

### Laboratoriya: cgroup ichida fayl va anonim sahifalar

Jarayon 40 MB'lik binary faylni (fayl mapping) o'qiydi, keyin 16 MB'dan anonim xotira oladi. cgroup 128 MB:

```os run
const sys = new os.mm.System({ ram: 16384, swap: 0, pageKb: 1024 });
sys.file("node", 40);
sys.cgroup("pod", { max: 128 });
const p = sys.spawn("node", { cgroup: "pod" });
const bin = p.mmap(40, { file: "node", write: false, name: "node binary" });
p.touch(bin!, 0, 40);
let anon = 0;
console.log("anon(MB)  RssAnon  RssFile  tirik");
while (p.alive && anon < 160) {
  const r = p.mmap(16, { name: "heap" });
  p.touch(r!, 0, 16, { write: true });
  anon += 16;
  const s = p.status();
  console.log(String(anon).padStart(8), String(s.RssAnon / 1024).padStart(8), String(s.RssFile / 1024).padStart(8), p.alive);
}
console.log(sys.logs.join("\n"), JSON.stringify(sys.cgroups.get("pod")!.events));
```

```text
anon(MB)  RssAnon  RssFile  tirik
      16       16       40 true
      32       32       40 true
      48       48       40 true
      64       64       40 true
      80       80       40 true
      96       96       32 true
     112      112       16 true
     128      128        0 true
     144        0        0 false
Memory cgroup out of memory (pod): Killed process 100 (node) anon-rss:131072kB, file-rss:0kB, oom_score_adj:0 {"high":0,"max":41,"oom":1,"oom_kill":1}
```

Anonim xotira 80 MB gacha o'sganda 40 + 80 = 120 MB < 128, hamma sahifa joyida. 96 MB da jami 136 > 128: kernel OOM qilmaydi, o'rniga fayl sahifalarini chiqaradi (`RssFile` 40 dan 32 ga, keyin 16 ga, keyin 0 ga tushdi). Anonim 128 MB da fayl sahifalari butunlay tugadi, jarayon hali tirik. Keyingi 16 MB'da qaytariladigan hech narsa qolmadi va OOM killer ishga tushdi (`oom_kill: 1`). Qurbonning `anon-rss` i 131072 kB (128 MB), ya'ni limit qiymati. Aynan shu naqsh real kill yozuvlarida ham ko'rinadi (`anon-rss` 125-129 MB, `cgroup limiti 128 MB`). Model soddalashtirilgan: real kernel fayl sahifalarini butunlay tugatmaydi (real yozuvlarda `file-rss` 34-37 MB qolgan).

### Real tizim: heap chegarasi va cgroup limiti

`process.constrainedMemory()` va `v8.getHeapStatistics().heap_size_limit` ni turli sharoitda chiqaramiz. Skript:

```js
const v8 = require("v8");
const mb = (n) => Math.round(n / 1048576);
console.log(`constrainedMemory=${mb(process.constrainedMemory())} MB  heap_size_limit=${mb(v8.getHeapStatistics().heap_size_limit)} MB`);
```

va bash tsikli (`l50` cgroup'ining limitini 64M dan 2G gacha o'zgartiradi; avval `NODE_OPTIONS` bo'sh ekanini tekshiring):

```bash
unset NODE_OPTIONS
CG=/sys/fs/cgroup/memory/l50
mkdir $CG
show() { printf "%-42s" "$1"; shift; ( echo $BASHPID > $CG/cgroup.procs; "$@" ); }
for lim in 64M 256M 512M 1G 2G; do
  echo $lim > $CG/memory.limit_in_bytes
  show "cgroup $lim" node cm.js
done
echo 256M > $CG/memory.limit_in_bytes
show "cgroup 256M, --max-old-space-size=100" node --max-old-space-size=100 cm.js
show "cgroup 256M, percentage=50" node --max-old-space-size-percentage=50 cm.js
show "cgroup 256M, percentage=75" node --max-old-space-size-percentage=75 cm.js
show "cgroup 256M, NODE_OPTIONS (8192)" env NODE_OPTIONS=--max-old-space-size=8192 node cm.js
printf "%-42s" "cgroup'siz"; node cm.js
printf "%-42s" "cgroup'siz, percentage=50"; node --max-old-space-size-percentage=50 cm.js
rmdir $CG
```

```text
cgroup 64M                                constrainedMemory=64 MB  heap_size_limit=259 MB
cgroup 256M                               constrainedMemory=256 MB  heap_size_limit=259 MB
cgroup 512M                               constrainedMemory=512 MB  heap_size_limit=259 MB
cgroup 1G                                 constrainedMemory=1024 MB  heap_size_limit=524 MB
cgroup 2G                                 constrainedMemory=2048 MB  heap_size_limit=1048 MB
cgroup 256M, --max-old-space-size=100     constrainedMemory=256 MB  heap_size_limit=103 MB
cgroup 256M, percentage=50                constrainedMemory=256 MB  heap_size_limit=131 MB
cgroup 256M, percentage=75                constrainedMemory=256 MB  heap_size_limit=195 MB
cgroup 256M, NODE_OPTIONS (8192)          constrainedMemory=256 MB  heap_size_limit=8195 MB
cgroup'siz                                constrainedMemory=13674 MB  heap_size_limit=2096 MB
cgroup'siz, percentage=50                 constrainedMemory=13674 MB  heap_size_limit=6885 MB
```

`constrainedMemory` har safar cgroup limitiga teng (64 dan 2048 MB gacha), cgroup'siz 13674 MB (tashqi cgroup limiti bor ko'rinadi: bu 16 GB RAM'dan kam, sababini o'lchamadik). Default `heap_size_limit` 1 GB va 2 GB limitda uning yarmi atrofida (524 va 1048 MB), cgroup'siz 2096 MB. Lekin 64, 256 va 512 MB limitda u bir xil, 259 MB. Ya'ni limit 64 MB bo'lsa ham V8 heap'ni 259 MB gacha o'stirishga ruxsat beradi: Node cgroup'dan xabardor, lekin kichik konteynerda default chegara limitdan past emas (bu Node 22.24.0 uchun o'lchandi). `NODE_OPTIONS` muhitda turgan bo'lsa u default'ni jimgina almashtiradi: `--max-old-space-size=8192` bilan 256 MB konteynerda ham 8195 MB chiqdi, shuning uchun o'lchashdan oldin uni tekshiring. `--max-old-space-size=100` 103 MB chegarani berdi. `--max-old-space-size-percentage=50` 256 MB cgroup'da 131 MB (limitning yarmi atrofida), 75 bilan 195 MB, cgroup'siz esa 6885 MB (13674 MB ning yarmi atrofida) bo'ldi. Foiz variantida `heap_size_limit` konteynerga moslashdi.

### Real tizim: memoryUsage

```js
const mb = (n) => (n / 1048576).toFixed(1).padStart(7);
const show = (title) => {
  const m = process.memoryUsage();
  console.log(title.padEnd(26), "rss", mb(m.rss), "| heapTotal", mb(m.heapTotal), "| heapUsed", mb(m.heapUsed), "| external", mb(m.external), "| arrayBuffers", mb(m.arrayBuffers));
};
show("boshlanish");
const buf = Buffer.alloc(100 * 1024 * 1024, 1);
show("Buffer.alloc(100 MB)");
const objs = [];
for (let i = 0; i < 1_000_000; i++) objs.push({ id: i, name: "item" + i });
show("1 mln obyekt");
objs.length = 0;
global.gc?.();
show("obyektlar tashlandi + gc");
buf.fill(0); // buf hali tirik
console.log("buf.length", buf.length / 1048576, "MB");
```

```text
boshlanish                 rss    36.3 | heapTotal     5.1 | heapUsed     3.5 | external     1.2 | arrayBuffers     0.0
Buffer.alloc(100 MB)       rss   139.9 | heapTotal     5.4 | heapUsed     4.1 | external   101.5 | arrayBuffers   100.0
1 mln obyekt               rss   265.3 | heapTotal   118.4 | heapUsed    98.0 | external   101.5 | arrayBuffers   100.0
obyektlar tashlandi + gc   rss   242.3 | heapTotal    37.6 | heapUsed     3.7 | external   101.5 | arrayBuffers   100.0
buf.length 100 MB
```

`node --expose-gc mu.js`: boshlang'ich holat `rss` 36 MB, `heapUsed` 3.5 MB. `Buffer.alloc(100 MB, 1)` dan keyin `external` 101.5 MB (shundan `arrayBuffers` 100 MB), `heapUsed` esa deyarli o'zgarmadi (4.1 MB), `rss` 140 MB: Buffer to'ldirilgani uchun sahifalar haqiqatan yozilgan (`fill=1`). 1 mln obyekt `heapUsed` ni 98 MB ga va `rss` ni 265 MB ga oshirdi. Obyektlar tashlanib `gc()` dan keyin `heapUsed` 3.7 MB, `heapTotal` 38 MB ga tushdi, lekin `rss` 242 MB: ichida 100 MB'lik Buffer hali tirik va V8 heap sahifalarini darhol OS'ga to'liq qaytarmagan ko'rinadi. `rss` va `heapUsed` orasidagi bu farq monitoringda "heap kichik, xotira katta" muammosining sababi.

### Real tizim: heap leak va Buffer leak cgroup ichida

Ikki leak skripti: `leak.js` heap'da obyektlar to'playdi, `ext.js` esa Buffer'lar:

```js
// heap'da obyektlar to'playdi (kesh "leak"), har 100 000 tadan keyin holat chiqaradi
const mb = (n) => (n / 1048576).toFixed(0);
const keep = [];
for (let i = 1; ; i++) {
  keep.push({ id: i, text: "x".repeat(64) + i });
  if (i % 200000 === 0) {
    const m = process.memoryUsage();
    console.log(`${i} obyekt: rss ${mb(m.rss)} MB, heapUsed ${mb(m.heapUsed)} MB`);
  }
}

// Buffer'lar heap'dan tashqarida (external) ushlanadi: heap chegarasi ularni cheklamaydi
const mb = (n) => (n / 1048576).toFixed(0);
const keep = [];
for (let i = 1; ; i++) {
  keep.push(Buffer.alloc(16 * 1024 * 1024, 1));
  const m = process.memoryUsage();
  console.log(`${i * 16} MB Buffer: rss ${mb(m.rss)} MB, heapUsed ${mb(m.heapUsed)} MB, external ${mb(m.external)} MB`);
}
```

128 MB cgroup ichida uchta tajriba: default heap chegarasi bilan heap leak, `--max-old-space-size-percentage=50` bilan heap leak va `--max-old-space-size=64` bilan Buffer leak:

```bash
CG=/sys/fs/cgroup/memory/l50
mkdir $CG && echo 128M > $CG/memory.limit_in_bytes
n0=$(dmesg | wc -l)
run() {
  echo "=== $*"
  ( echo $BASHPID > $CG/cgroup.procs; "$@" 2>&1 | grep -E "obyekt|Buffer:|FATAL" | tail -3; exit ${PIPESTATUS[0]} )
  echo "exit=$?"
}
run node leak.js
run node --max-old-space-size-percentage=50 leak.js
run node --max-old-space-size=64 ext.js
echo "=== memory.oom_control"; grep '^oom_kill ' $CG/memory.oom_control
echo "=== dmesg"
dmesg | tail -n +$((n0 + 1)) | grep "Killed process" | sed 's/^\[[ 0-9.]*\] //; s/, shmem-rss.*//'
rmdir $CG
```

```text
=== node leak.js
200000 obyekt: rss 88 MB, heapUsed 49 MB
400000 obyekt: rss 136 MB, heapUsed 91 MB
exit=137
=== node --max-old-space-size-percentage=50 leak.js
200000 obyekt: rss 87 MB, heapUsed 47 MB
FATAL ERROR: Ineffective mark-compacts near heap limit Allocation failed - JavaScript heap out of memory
exit=134
=== node --max-old-space-size=64 ext.js
80 MB Buffer: rss 119 MB, heapUsed 4 MB, external 81 MB
96 MB Buffer: rss 135 MB, heapUsed 4 MB, external 97 MB
112 MB Buffer: rss 152 MB, heapUsed 4 MB, external 113 MB
exit=137
=== memory.oom_control
oom_kill 2
=== dmesg
Memory cgroup out of memory: Killed process 23830 (node) total-vm:1127408kB, anon-rss:125468kB, file-rss:37288kB
Memory cgroup out of memory: Killed process 23929 (node) total-vm:1143972kB, anon-rss:129180kB, file-rss:33876kB
```

Birinchi tajriba: default chegara (259 MB) cgroup'dan baland, jarayon heap 91 MB va `rss` 136 MB bo'lganda o'ldirildi: `exit=137`, V8 hech narsa yozmadi. Ikkinchisida foiz bayrog'i chegarani cgroup limitiga moslab (yarmi atrofida) V8'ning o'z xatosini berdi: `FATAL ERROR: ... JavaScript heap out of memory`, `exit=134`. Xabar boshi ikki xil bo'lishi mumkin: bu yerda `Ineffective mark-compacts near heap limit Allocation failed`, keyingi jadvalda esa `Reached heap limit Allocation failed` ham ko'rinadi. Uchinchi tajriba: chegara 64 MB, lekin Buffer'lar heap'dan tashqarida: `heapUsed` 4 MB, `external` 113 MB, jarayon `exit=137`. `memory.oom_control` dagi `oom_kill` 2: ikkala 137 hisoblangan, `exit=134` esa kernel OOM'ini chaqirmagan. dmesg'dagi ikki yozuvda qurbonlar `node`, `anon-rss` 125 va 129 MB (limit 128 MB), `file-rss` 37 va 34 MB: kernel fayl sahifalarini qisman qoldirgan.

### Real tizim: --max-old-space-size qiymati va natija

Xuddi shu 128 MB cgroup ichida heap leak, turli chegara. `leak.js` stderr'ga xabar yozib `exit` kodini qaytaradi:

```bash
CG=/sys/fs/cgroup/memory/l50
mkdir $CG && echo 128M > $CG/memory.limit_in_bytes
for L in 32 64 80 96 112; do
  ( echo $BASHPID > $CG/cgroup.procs
    node --max-old-space-size=$L leak.js > /dev/null 2> err.txt
    code=$?
    echo "--max-old-space-size=$L: exit=$code $(grep -m1 'FATAL ERROR' err.txt | cut -c14-75)" )
done 2>/dev/null
echo "cgroup oom_kill hisoblagichi: $(awk '/^oom_kill /{print $2}' $CG/memory.oom_control)"
rmdir $CG
```

```text
--max-old-space-size=32: exit=134 Reached heap limit Allocation failed - JavaScript heap out of 
--max-old-space-size=64: exit=134 Ineffective mark-compacts near heap limit Allocation failed - 
--max-old-space-size=80: exit=134 Ineffective mark-compacts near heap limit Allocation failed - 
--max-old-space-size=96: exit=134 Ineffective mark-compacts near heap limit Allocation failed - 
--max-old-space-size=112: exit=137 
cgroup oom_kill hisoblagichi: 1
```

32 dan 96 MB gacha jarayonni V8 to'xtatdi (134), 112 MB da esa cgroup limiti V8 chegarasidan oldin tugadi (137, `oom_kill` 1). Demak chegara cgroup limitining 128 MB'idan 16 MB past bo'lganda ham V8 young generation va native xotira uchun joy qoldirolmadi. Bu natija shu leak skripti uchun: boshqa dasturda chegara tor yoki keng bo'lishi mumkin.

### Mashq: o'lim sababini aniqlash

`parseUsage` va `diagnose` ni yozing. `diagnose` yuqoridagi uchta o'lim turini (heap-limit, cgroup-oom, sigkill-other) ajratadi. Starter hozir faqat 0 va 134 ni biladi:

```os run
function parseUsage(line: string) {
  // TODO: "rss 152 MB", "heapUsed 4 MB", "external 113 MB" maydonlarini ajrating (yo'q bo'lsa 0)
  return { rss: 0, heapUsed: 0, external: 0 };
}

type Run = { exitCode: number; stderr: string; oomKillBefore: number; oomKillAfter: number; last: { rss: number; heapUsed: number; external: number } };

function diagnose(r: Run): string {
  if (r.exitCode === 0) return "ok";
  // TODO: 134 va 137 holatlari
  return "other";
}

const last = parseUsage("112 MB Buffer: rss 152 MB, heapUsed 4 MB, external 113 MB");
console.log(last);
console.log(diagnose({ exitCode: 137, stderr: "", oomKillBefore: 0, oomKillAfter: 1, last }));
```

```os test
check("parseUsage: Buffer satri", () => { const u = parseUsage("112 MB Buffer: rss 152 MB, heapUsed 4 MB, external 113 MB"); return u.rss === 152 && u.heapUsed === 4 && u.external === 113; });
check("parseUsage: external yo'q bo'lsa 0", () => { const u = parseUsage("400000 obyekt: rss 136 MB, heapUsed 91 MB"); return u.rss === 136 && u.heapUsed === 91 && u.external === 0; });
check("parseUsage: bo'sh satr", () => { const u = parseUsage(""); return u.rss === 0 && u.heapUsed === 0 && u.external === 0; });
const heapKill = { exitCode: 137, stderr: "", oomKillBefore: 0, oomKillAfter: 1, last: parseUsage("400000 obyekt: rss 136 MB, heapUsed 91 MB") };
check("137 + oom_kill oshdi + heap katta -> cgroup-oom-heap", () => diagnose(heapKill) === "cgroup-oom-heap");
check("137 + oom_kill oshdi + external katta -> cgroup-oom-external", () => diagnose({ ...heapKill, last: parseUsage("112 MB Buffer: rss 152 MB, heapUsed 4 MB, external 113 MB") }) === "cgroup-oom-external");
check("137, hisoblagich o'zgarmagan -> sigkill-other", () => diagnose({ ...heapKill, oomKillAfter: 0 }) === "sigkill-other");
check("134 va heap out of memory -> heap-limit; 0 -> ok; 1 -> other", () => diagnose({ ...heapKill, exitCode: 134, oomKillAfter: 0, stderr: "FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory" }) === "heap-limit" && diagnose({ ...heapKill, exitCode: 0 }) === "ok" && diagnose({ ...heapKill, exitCode: 1 }) === "other");
```

## Qachon qo'llamaslik kerak

**`--max-old-space-size` ni konteyner limitidan baland yoki unga teng qo'ymang.** Misolda 112 MB chegara 128 MB cgroup'da V8 xabarisiz, SIGKILL bilan tugadi. Chegara jarayon xotirasining faqat old generation qismi.

**Chegarani oshirib leak'ni "davolamang".** Heap chegarasini 4 GB ga ko'tarish leak'ni yo'q qilmaydi, faqat o'limni kechiktiradi, konteynerda esa OOMKilled'ga aylantiradi (muammo qismidagi hol). Avval heap snapshot yoki o'sishni topish (kim `heapUsed` ni oshiryapti).

**`heapUsed` ni yagona ko'rsatkich qilmang.** Buffer, stream va native addon xotirasi heap'da ko'rinmaydi (`external`, `arrayBuffers`, `rss`). Misolda `heapUsed` 4 MB bo'lgan jarayon `rss` 152 MB bilan o'ldi.

**Foiz bayrog'iga ko'r-ko'rona ishonmang.** `--max-old-space-size-percentage` bu mashinadagi Node 22.23.5 da bor va ishladi, lekin boshqa versiyalarda bo'lmasligi mumkin va u ham faqat old generation'ni cheklaydi. Native va tashqi xotira uchun zaxira baribir kerak.

**Aniq nisbat uchun bu darsdagi sonlarga tayanmang.** 96 va 112 chegarasi shu leak va limit uchun. O'z ilovangizni yuk ostida o'lchang.

## Production'da

- **Metrika:** `process.memoryUsage()` (`rss`, `heapUsed`, `external`, `arrayBuffers`) va `v8.getHeapStatistics().heap_size_limit` ni vaqt bo'yicha yig'ing. Alert: `heapUsed / heap_size_limit` va `rss / konteyner limiti` nisbatlari. `process.constrainedMemory()` jarayon ichidan limitni beradi.
- **Chegara:** `--max-old-space-size` yoki `--max-old-space-size-percentage` ni aniq qo'ying, konteyner limitidan ancha past. Boshlang'ich nuqta sifatida yarim yoki 75% ni oling (evristika), keyin real yuk bilan `RssAnon` va OOM hisoblagichlarini kuzatib moslang. `NODE_OPTIONS` orqali bayroqlarni konteyner env'iga qo'yish mumkin.
- **Sababni ajratish:** exit code 134 + stderr'da `heap out of memory` = V8 chegarasi (heap leak yoki chegara kichik). 137 + cgroup `oom_kill` oshgan = konteyner limiti (heap, Buffer yoki native). 137 + hisoblagich o'zgarmagan = boshqa SIGKILL (orkestrator, qo'lda). Mashqdagi `diagnose` shu mantiq.
- **cgroup hisoblagichlari:** v2 da `memory.events` (`oom_kill`, `max`, `high`), `memory.current`, `memory.stat`; v1 da `memory.oom_control`, `memory.usage_in_bytes`. Xotira bosimi uchun `/proc/pressure/memory` (46-dars). Kubernetes'da `OOMKilled` va `Exit Code: 137` shu holat.
- **Graceful shutdown:** SIGKILL ushlanmaydi (59-dars), shuning uchun OOM'dan oldin ogohlantirish kerak: `heapUsed` yoki `rss` limitga yaqinlashganda healthcheck'ni fail qilish yoki bosqichma-bosqich yuklamani kamaytirish.
- **Qo'shimcha:** `--heapsnapshot-near-heap-limit`, `v8.writeHeapSnapshot()` va `--report-on-fatalerror` kabi vositalar mavjud, lekin bu darsda sinalmadi, ularni staging'da tekshiring.

## Xulosa

- Node jarayoni xotirasi V8 heap'idan (young va old generation) tashqari `external` va `arrayBuffers` (Buffer), native xotira va binary/kutubxona sahifalaridan iborat. `rss` hammasini yig'adi, `heapUsed` faqat heap.
- Ikki mustaqil chegara bor: V8 heap chegarasi (`--max-old-space-size`) -> V8 o'zi abort qiladi (`heap out of memory`, exit 134); cgroup limiti -> kernel SIGKILL (exit 137, `OOMKilled`, `oom_kill` hisoblagichi).
- Bu mashinada (Node 22.24.0, cgroup v1) default `heap_size_limit` 1 GB va 2 GB cgroup'da limitning yarmi atrofida, 64, 256 va 512 MB cgroup'da esa bir xil, 259 MB: kichik konteynerda u limitdan baland qoladi. `--max-old-space-size-percentage=50` 256 MB cgroup'da 131 MB berdi.
- 128 MB cgroup'da heap leak: chegara 32 dan 96 gacha V8 oldin to'xtadi (134), 112 da kernel oldin (137). Buffer leak'ni heap chegarasi umuman to'xtatmaydi: `heapUsed` 4 MB, `external` 113 MB, exit 137.
- cgroup limitiga fayl sahifalari ham, anonim sahifalar ham kiradi, lekin fayl sahifalari qaytariladi: OOM faqat anonim xotira limitga yetganda (kill yozuvlarida `anon-rss` 125-129 MB).
- Sozlash qoidasi: heap chegarasini konteyner limitidan ancha past qo'ying, `heapUsed`, `external`, `rss` va `oom_kill` ni birga kuzating, aniq nisbatni o'z yuklamangiz bilan o'lchang.
