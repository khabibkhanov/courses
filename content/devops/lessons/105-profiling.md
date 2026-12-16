---
n: 105
slug: profiling
title: "Continuous profiling va eBPF asosidagi observability"
summary: "Metrika CPU yuqori deydi, trace sekin span'ni ko'rsatadi, lekin span ichidagi qaysi funksiya va satr aybdor ekanini faqat profil aytadi. Sampling profiler stack namunalarini yig'adi: folded stack, flame graph (kenglik namunalar ulushi, vaqt emas), self va total, rekursiyada bitta namuna bir marta. Real `node --cpu-prof` bilan `handleBatch` self 60.7% chiqdi, sababi V8 inlining: haqiqiy aybdor `dedupeSlow` chaqiruv satrida. Real Pyroscope 2.5.1 va Node SDK bilan slow va fast versiya taqqoslandi: self 87.7% bashorat qilgan 8.1x tezlanish o'lchovda 8.3x chiqdi. Continuous profiling (label'lar, push va pull, SDK push'ning 60 s flush'i), OpenTelemetry profiles (Alpha), eBPF agent (faqat CPU, Linux, privileged) va ularning cheklovlari. Laboratoriyada namunalar soni aniqlikni qanday belgilashi ko'rsatiladi, mashqda self va total (rekursiya bilan) hamda before/after diff hisoblanadi."
duration: 60
sources:
  - id: flamegraphs
    note: "flame graph: kenglik namunalar ulushi, x o'qi vaqt emas; sampling profiler g'oyasi"
  - id: pyroscope
    note: "continuous profiling tizimi: SDK push, Alloy pull va eBPF, label'lar, profil turlari; eBPF profiler cheklovlari"
  - id: otel-profiles
    note: "profiles signali (Alpha): namunalar, profil turlari, trace bilan bog'lanish, OTLP"
  - id: ebpf
    note: "eBPF: yadroda xavfsiz dasturlar, kuzatuv uchun ishlatilishi (109-Linux darsi bilan bog'liq)"
quiz:
  - q: "`node --cpu-prof` natijasida `handleBatch` ning self ulushi 60.7%, `dedupeSlow` esa atigi 10.3%. Kodda `handleBatch` ichida faqat chaqiruvlar bor. Nima bo'lgan va keyingi qadam qaysi?"
    options:
      - "Profiler xato qilgan: `dedupeSlow` ni hisobga olmagan, qayta ishga tushirish kerak"
      - "V8 optimizatsiyasi (inlining) `dedupeSlow` ni `handleBatch` ichiga qo'shib yuborgan, shuning uchun vaqt chaqiruvchiga yozilgan. `positionTicks` dagi eng issiq satrga (`dedupeSlow(ev)` chaqiruvi) qarash va shu chaqiruv ichini tekshirish kerak"
      - "`handleBatch` ning o'zi 60% CPU ishlatadi, uni bo'laklarga bo'lish kerak"
      - "Garbage collector vaqti `handleBatch` ga yozilgan, kodni o'zgartirish kerak emas"
    answer: 1
    explain: "Sampling profiler stack'ning tepasidagi frame'ga self yozadi. Inlining'da callee alohida frame bo'lmaydi, uning namunalari chaqiruvchining chaqiruv satriga tushadi. Real profilda `handleBatch:35` 130 tick oldi va bu aynan `dedupeSlow(ev)` satri edi; `--no-opt` bilan esa `dedupeSlow` o'zi 62.8% self oldi. GC alohida `(garbage collector)` frame'i sifatida ko'rinadi (10.3%)."
  - q: "Flame graph'da `validate` bloki chapda, `summarize` o'ngda turibdi. To'g'ri xulosa qaysi?"
    options:
      - "`validate` `summarize` dan oldin bajarilgan"
      - "`validate` kamroq vaqt olgan, chunki u chapda"
      - "Rang qanchalik qizil bo'lsa, funksiya shunchalik sekin"
      - "Joylashuv tartibi vaqtni bildirmaydi (odatda alifbo yoki ulush bo'yicha); muhimi blok kengligi: shu frame'ni o'z ichiga olgan namunalar ulushi"
    answer: 3
    explain: "Flame graph'da x o'qi namunalar ulushi: kenglik = total. Chapdan o'ngga vaqt emas, tartib faqat bloklarni birlashtirish uchun. Rang odatda faqat ajratish uchun (yoki til/modul), tezlikni bildirmaydi. Vaqt bo'yicha ketma-ketlik kerak bo'lsa trace (103) ishlatiladi."
  - q: "10 namunada stack `main;f;f;f;g` uchrayapti (hammasi shu). `f` rekursiv. To'g'ri hisob qaysi?"
    options:
      - "`f` total = 10, self = 0; `g` self = 10"
      - "`f` total = 30, self = 0; `g` self = 10"
      - "`f` total = 10, self = 10; `g` self = 0"
      - "`f` total = 30, self = 30; `g` self = 10"
    answer: 0
    explain: "Total: namuna stack'da frame bor bo'lsa bir marta sanaladi (rekursiyada ham), aks holda total 100% dan oshib ketadi. Self faqat oxirgi frame'ga: bu `g`. Mashqdagi `selfTotal` shu qoidani `Set` bilan bajaradi."
  - q: "Production'da 10 Hz bilan 10 soniyalik profil oldingiz (100 namuna). Biror funksiya 2% ko'rindi. Laboratoriya natijasiga ko'ra bu haqda nima deyish mumkin?"
    options:
      - "Funksiya aniq 2% CPU oladi"
      - "Funksiyaning haqiqiy ulushi 0% bo'lgan, 2% xato"
      - "100 namunada ulush qo'pol baholanadi (laboratoriyada haqiqiy 9% frame 200 ta profilda 2% dan 17% gacha chiqdi). Ishonchli xulosa uchun ko'p namuna kerak: uzoqroq oyna yoki ko'p pod'larni birlashtirish, aynan shuni continuous profiling beradi"
      - "Namunalar sonidan qat'i nazar natija bir xil"
    answer: 2
    explain: "Namunalar tasodifiy, shuning uchun baho shovqinli: 100 namunada haqiqiy 9% ulush 2.0% dan 17.0% gacha, 10000 namunada 8.3% dan 9.9% gacha chiqdi. Continuous profiling ko'p instansiya va uzoq vaqtni bir label to'plamiga yig'ib ishonchli ulush beradi."
  - q: "Node.js ilovaga `@pyroscope/nodejs` ulandi, 25 soniya ishladi va chiqdi. Pyroscope'da bu servis umuman ko'rinmayapti. Eng ehtimoliy sabab?"
    options:
      - "Pyroscope Node.js ni qo'llamaydi"
      - "SDK profilni yig'adi-yu, serverga `flushIntervalMs` oralig'ida yuboradi (default 60000 ms); ilova birinchi yuborishdan oldin tugagan. `PYROSCOPE_FLUSH_INTERVAL_MS` ni kamaytirish yoki ilovani uzoqroq ishlatish kerak"
      - "SDK faqat Linux'da ishlaydi"
      - "Serverda eBPF yoqilmagan"
    answer: 1
    explain: "Darsdagi real tajribada aynan shu bo'ldi: 25 s ishlagan ilova hech narsa yubormadi, `PYROSCOPE_FLUSH_INTERVAL_MS=10000` bilan ma'lumot paydo bo'ldi. Default qiymat SDK manba kodida `DEFAULT_FLUSH_DURATION_MS = 60000`. SDK usuli eBPF'ga bog'liq emas."
  - q: "Jamoa Pyroscope'ning eBPF profiler'ini Kubernetes'da DaemonSet qilib yoqmoqchi. Quyidagilardan qaysi biri hujjatdagi cheklovga mos?"
    options:
      - "Heap va lock profillarini ham yig'adi, kodni o'zgartirish shart emas"
      - "Windows va macOS node'larida ham ishlaydi"
      - "Faqat Go ilovalarini qo'llaydi"
      - "Faqat CPU profillarini yig'adi, Linux'da ishlaydi va host'da root huquqi talab qiladi; xotira va lock profillari uchun SDK kerak"
    answer: 3
    explain: "Pyroscope eBPF hujjati: CPU profillari, Linux, root kerak; xotira va lock profillari yo'q. Qo'llab-quvvatlanadigan tillar C/C++, Go, Rust, Zig, shuningdek Java, .NET, Python, Ruby, PHP, Node.js va Perl. Natija: privileged DaemonSet (xavfsizlik siyosati bilan kelishish kerak), simvollar topilmasa funksiya nomi o'rniga manzil chiqadi."
  - q: "Profilda `dedupeSlow` 40% total oldi. Uni mutlaqo yo'q qilib (0 ga tushirib) hamma boshqa narsani o'zgartirmasangiz, eng ko'pi bilan qancha tezlanish kutish mumkin?"
    options:
      - "2.5x ga yaqin"
      - "40% tezlanish, ya'ni 1.4x"
      - "1/(1-0.4) = 1.67x: qolgan 60% o'zgarmaydi"
      - "Cheksiz, chunki funksiya yo'qoladi"
    answer: 2
    explain: "Amdahl qonuni: vaqtning p ulushini 0 ga tushirsangiz tezlanish chegarasi 1/(1-p). Darsdagi real misolda `handleBatch` self 87.7% edi: chegara 8.1x, o'lchangan 8.3x (136 va 1125 batch/30 s). Profil ulushi qayerga e'tibor berishni ko'rsatadi, bonus ham shu ulush bilan cheklangan."
task:
  title: "Profil hisobi: self, total va before/after diff"
  prompt: |
    Profil namunalari: har namuna bitta stack (frame'lar ildizdan barg tomon). Uchta funksiya yozing yoki tuzating:

    - `fold(samples)`: bir xil stack'larni `a;b;c` ko'rinishida birlashtirib sanaydi, bo'sh stack'ni tashlaydi (starterda tayyor).
    - `selfTotal(folded)`: har frame uchun `self` (stack'ning oxirgi frame'i) va `total` (frame stack'da bor namunalar soni). Rekursiv frame bitta namunada bir necha marta uchrasa ham, `total` ga bir marta qo'shiladi.
    - `diffPct(before, after)`: har frame uchun `total` ulushining foiz o'zgarishi (`after%` minus `before%`), ulush o'sha profilning umumiy namunalar soniga nisbatan. Faqat bir tomonda bor frame ham hisoblanadi.

    Starter `selfTotal` da rekursiyani ikki marta sanaydi va `diffPct` da foiz o'rniga xom sonlar ayirmasini qaytaradi. Tuzating.
  lang: ts
  starter: |
    // Har namuna: bitta stack, frame'lar ildizdan barg tomon.
    function fold(samples: string[][]): Map<string, number> {
      const m = new Map<string, number>();
      for (const s of samples) {
        if (s.length === 0) continue;
        const k = s.join(";");
        m.set(k, (m.get(k) ?? 0) + 1);
      }
      return m;
    }

    type Stat = { self: number; total: number };

    // self: stack'ning oxirgi frame'i. total: frame stack'da bor namunalar.
    function selfTotal(folded: Map<string, number>): Map<string, Stat> {
      const r = new Map<string, Stat>();
      const get = (f: string): Stat => {
        let s = r.get(f);
        if (!s) { s = { self: 0, total: 0 }; r.set(f, s); }
        return s;
      };
      for (const [k, c] of folded) {
        const fr = k.split(";");
        get(fr[fr.length - 1]).self += c;
        for (const f of fr) get(f).total += c;
      }
      return r;
    }

    // frame total ulushining (foiz) o'zgarishi: after% - before%
    function diffPct(before: Map<string, number>, after: Map<string, number>): Map<string, number> {
      const r = new Map<string, number>();
      const sb = selfTotal(before);
      const sa = selfTotal(after);
      for (const f of new Set([...sb.keys(), ...sa.keys()])) {
        r.set(f, (sa.get(f)?.total ?? 0) - (sb.get(f)?.total ?? 0));
      }
      return r;
    }

    const rec = fold([["main", "walk", "walk", "walk", "parse"], ["main", "walk", "walk", "parse"]]);
    console.log("walk:", selfTotal(rec).get("walk"));
  solution: |
    // Har namuna: bitta stack, frame'lar ildizdan barg tomon.
    function fold(samples: string[][]): Map<string, number> {
      const m = new Map<string, number>();
      for (const s of samples) {
        if (s.length === 0) continue;
        const k = s.join(";");
        m.set(k, (m.get(k) ?? 0) + 1);
      }
      return m;
    }

    type Stat = { self: number; total: number };

    // self: stack'ning oxirgi frame'i. total: frame stack'da bor namunalar.
    function selfTotal(folded: Map<string, number>): Map<string, Stat> {
      const r = new Map<string, Stat>();
      const get = (f: string): Stat => {
        let s = r.get(f);
        if (!s) { s = { self: 0, total: 0 }; r.set(f, s); }
        return s;
      };
      for (const [k, c] of folded) {
        const fr = k.split(";");
        get(fr[fr.length - 1]).self += c;
        for (const f of new Set(fr)) get(f).total += c;
      }
      return r;
    }

    // frame total ulushining (foiz) o'zgarishi: after% - before%
    function diffPct(before: Map<string, number>, after: Map<string, number>): Map<string, number> {
      const r = new Map<string, number>();
      const sb = selfTotal(before);
      const sa = selfTotal(after);
      const nb = [...before.values()].reduce((a, c) => a + c, 0);
      const na = [...after.values()].reduce((a, c) => a + c, 0);
      for (const f of new Set([...sb.keys(), ...sa.keys()])) {
        const pb = nb ? ((sb.get(f)?.total ?? 0) * 100) / nb : 0;
        const pa = na ? ((sa.get(f)?.total ?? 0) * 100) / na : 0;
        r.set(f, pa - pb);
      }
      return r;
    }

    const rec = fold([["main", "walk", "walk", "walk", "parse"], ["main", "walk", "walk", "parse"]]);
    console.log("walk:", selfTotal(rec).get("walk"));
  solutionNotes: |
    - Rekursiya: `main;walk;walk;walk;parse` bitta namunada `walk` ni uch marta o'z ichiga oladi. `new Set(fr)` har frame'ni namunada bir marta sanaydi, aks holda total 100% dan oshadi. Flame graph'da ham shunday: blok kengligi namunalar ulushi.
    - Self faqat `fr[fr.length - 1]` ga yoziladi, shuning uchun hamma frame'lar self yig'indisi namunalar soniga teng.
    - Diff'da ikkala profil turli sondagi namunadan iborat bo'lishi mumkin (10 s va 60 s, 3 va 30 pod), shuning uchun xom sonlar emas, ulushlar ayiriladi. Faqat bir tomonda bor frame uchun ikkinchi tomon 0.
    - Real Pyroscope'ning diff ko'rinishi ham normalizatsiya qilingan ulushlarga asoslanadi; qo'lda hisoblash uning mantig'ini tushunishga yordam beradi.
    - Chegara holatlar: bo'sh profil (`na = 0`) uchun nolga bo'lishdan saqlaning.
  checklist:
    - "Rekursiyada total bir namunada bir marta qo'shiladi (`Set`)"
    - "Self faqat oxirgi frame'ga yoziladi"
    - "diffPct ulushlarni (foiz) ayiradi, xom sonlarni emas"
    - "Faqat bir profilda bor frame hisobga olinadi, bo'sh profil nolga bo'lmaydi"
---

## Muammo

`ingest-api` ning CPU'si 90% da turibdi. Metrikalar (99-dars, USE) buni aytadi: protsessor to'yingan. Trace (103-dars) ham yordam beradi: sekin so'rovlarda `handleBatch` span'i 200 ms davom etadi va uning self time'i deyarli to'liq span'ning o'ziga tegishli, bolalarida emas. Lekin ikkala signal ham shu yerda to'xtaydi. `handleBatch` ichida o'nlab funksiya va yuzlab satr bor, ularning qaysi biri vaqt yeyayotganini metrika ham, trace ham bilmaydi: ular funksiya ichiga kirmaydi.

Dasturchi kompyuterida bu osongina hal bo'lardi: `--cpu-prof` bilan ishga tushirib, profilga qaraydi. Production'da esa uch to'siq bor. Muammo faqat real trafikda va real ma'lumot shaklida chiqadi. Spike kecha tunda bo'ldi va hozir yo'q, shuning uchun "endi profil olaylik" kech. Va ishlayotgan pod'ga profiler ulash o'zi xavfli (uni qayta ishga tushirish kerak bo'lishi mumkin, ya'ni muammoni ham yo'qotadi).

Bu dars to'rtinchi signalni, profilni ko'rsatadi: u kodning qaysi qismi resursni yeyayotganini aytadi. Avval bitta profil qanday tuziladi va o'qiladi (real `node --cpu-prof`), keyin uni doimiy, ko'p instansiyadan va label'lar bilan yig'ish (continuous profiling, real Pyroscope), eBPF bilan kod o'zgartirmasdan yig'ish va OpenTelemetry'dagi o'rni. Laboratoriyada namunalar soni aniqlikni qanday belgilashi ko'rsatiladi.

## Asosiy g'oya

### Sampling profiler: stack namunalari

Profiler dasturning har funksiyasiga timer qo'ymaydi (bu instrumentation bo'lib, o'zi sekinlashtiradi). U davriy ravishda to'xtab, joriy chaqiruv stack'ini yozib oladi: `main;handle;dedupe;Array.includes`. Node.js'da default oraliq 1000 mikrosekund (`--cpu-prof-interval`, `node --help` da ko'rsatilgan), ya'ni har millisekundda bitta namuna. Natija: stack va uning necha marta ko'rilgani. Funksiya o'zining vaqtini bilmaydi: biz uning namunalar ulushini ko'ramiz. Ulush ko'p bo'lsa, vaqt ko'p.

Namunalarni saqlashning eng sodda shakli folded stack: har satrda stack (frame'lar `;` bilan) va son. `main;handle;dedupe 22`. Bu format matn, grep va diff bilan ishlaydi va flame graph shundan chiziladi.

### Flame graph'ni o'qish

Flame graph (flamegraphs manbasi) folded stack'larning rasmi. Qoidalar oddiy, lekin ko'pincha noto'g'ri o'qiladi:

- Y o'qi: chaqiruv chuqurligi. Pastda `main`, tepada barg funksiyalar.
- Blok **kengligi** shu frame'ni stack'da o'z ichiga olgan namunalar ulushi (total).
- X o'qi vaqt **emas**. Chapdan o'ngga tartib faqat bir xil frame'larni birlashtirish uchun (odatda alifbo bo'yicha). Vaqt bo'yicha ketma-ketlik trace'da ko'rinadi.
- Rang odatda faqat bloklarni ajratish uchun, tezlikni bildirmaydi.
- Qidirish ketma-ketligi: eng keng va tepada bo'sh joyi yo'q (o'zi ishlaydigan) bloklarni toping.

Ikki hisob doim ajratiladi. **self**: frame stack'ning eng oxirgisi bo'lgan namunalar, ya'ni vaqt aynan shu funksiyaning o'z kodida o'tgan. **total**: frame stack'ning istalgan joyida bo'lgan namunalar, ya'ni funksiya va u chaqirgan hamma narsa. `handleBatch` total 78% va self 60% bo'lishi mumkin. Rekursiyada bitta namuna frame'ni bir necha marta o'z ichiga oladi, lekin total'ga bir marta qo'shiladi, aks holda ulush 100% dan oshib ketadi. Mashqda aynan shu yoziladi.

### Profil turlari

Namuna nimani o'lchashiga qarab profil turi o'zgaradi:

- **On-CPU**: protsessorda bajarilayotgan kod. CPU yuqori bo'lganda shu kerak.
- **Wall (wall-clock)**: protsessor ishlayaptimi yoki kutayaptimi (I/O, lock), hammasi sanaladi. Node SDK'ning profili shunday (quyida Pyroscope'da turi `wall`).
- **Off-CPU**: faqat kutish vaqti. Sekin, lekin CPU bo'sh bo'lgan holatni tushuntiradi.
- **Heap va allocations**: xotira ishlatilishi va ajratishlar (56-darsdagi OOM tahlili uchun). Node'da `--heap-prof` va default oraliq 512 KiB (`--heap-prof-interval`).
- **Lock/mutex**: bloklanish.

OpenTelemetry profiles hujjati ham shu turlarni (On-CPU, Off-CPU, Heap, Allocations) sanaydi. Turini adashtirish eng keng tarqalgan xato: CPU profil tashqi servisni kutayotgan so'rovni umuman ko'rsatmaydi.

## Chuqurroq: continuous profiling va eBPF

### Continuous profiling

Bitta profil bir lahzaning surati. Continuous profiling esa har doim kichik chastotada profil olib, ularni label'lar bilan saqlaydi va vaqt oralig'i bo'yicha birlashtiradi. Pyroscope hujjati uni Loki, Mimir va Tempo kabi aggregatsiya tizimi sifatida tasvirlaydi: profillar object storage'da saqlanadi, so'rovda tanlangan label'lar va vaqt oynasi bo'yicha birlashtiriladi (merge). Foyda uchta:

1. **Kecha bo'lgan spike'ni ko'rish.** Profil allaqachon saqlangan.
2. **Aniqlik.** Namunalar soni oshadi: bitta pod'ning 10 soniyasi o'rniga butun flotning bir soati (laboratoriyada ko'rinadi).
3. **Taqqoslash.** `version` label'i bilan deploy'dan oldin va keyingi profillarning diff'i: qaysi funksiya o'sdi.

Label'larga 98-darsdagi cardinality qoidasi tatbiq etiladi: `service_name`, `version`, `region` kerak, `pod` yoki `request_id` odatda kerak emas.

Yig'ishning uch usuli bor (Pyroscope hujjati): **SDK push** (ilova profilni o'zi serverga yuboradi), **Grafana Alloy pull** (Alloy ilovaning pprof endpoint'idan oladi, Go uchun) va **Alloy orqali eBPF** (ilova o'zgarmaydi). Alloy OpenTelemetry Collector'ning distributivi (104-dars), shuning uchun u metrika, log va profilni bitta agentga yig'adi.

### eBPF bilan profil

eBPF yadro ichida xavfsiz tekshirilgan kichik dasturlarni ishga tushiradi (Linux kursi, 109-dars). Profiling uchun u perf event'lar bilan yadroda stack'larni yig'adi: ilovani qayta yig'ish, SDK qo'shish, qayta ishga tushirish kerak emas, bitta DaemonSet (60-dars) butun node'dagi hamma jarayonni ko'radi. Bu eng katta afzallik, ayniqsa 40 ta servisli flotda yoki o'zgartirib bo'lmaydigan kodda.

Pyroscope eBPF hujjatiga ko'ra cheklovlar bor: faqat CPU profillari (xotira va lock yo'q), faqat Linux, host'da root huquqi kerak. Til qo'llovi: C/C++, Go, Rust, Zig (frame pointer shart emas, `.eh_frame` ishlatiladi) va shuningdek Java, .NET, Python, Ruby, PHP, Node.js, Perl. Symbolization muammosi tez-tez uchraydi: stripped binar yoki JIT kodda funksiya nomi o'rniga manzil chiqadi (hujjat "unknown symbols" bo'limini beradi). Perf, flame graph va eBPF'ning o'zini Linux kursining 108 va 109-darslarida ko'rgansiz; bu yerda ular observability platformasining bir qismi sifatida chiqadi.

### OpenTelemetry profiles

OpenTelemetry profiles signalini to'rtinchi signal sifatida qo'shmoqda. Hujjatga ko'ra uning holati Alpha: profil namunalar (stack trace'lar) va metadata'dan iborat, tur sifatida On-CPU, Off-CPU, Heap, Allocations sanaladi, OTLP orqali yuboriladi, va profilni trace yoki span bilan bog'lash mumkin. Linux uchun alohida eBPF profiling agenti (`opentelemetry-ebpf-profiler`) bor. Alpha degani format va API o'zgarishi mumkin: bugun ishlab chiqarishda Pyroscope yoki boshqa vendor formatlari (pprof) ishlatiladi, OTel profiles esa yo'nalishni ko'rsatadi: 103-darsdagi "span ichida self time katta" dan to shu span davridagi profilga bevosita o'tish.

## Misol: real profil, real continuous profiling

### Real: `node --cpu-prof` va folded stack

Ish: `ingest105.js` 50000 ta JSON hodisani qabul qiladi: parse, regex bilan tekshirish, takrorlarni olib tashlash (`dedupeSlow` yoki `dedupeFast`), 95-percentile bo'yicha qisqa hisobot. `dedupeSlow` ataylab yomon: `Array.includes` bilan O(n^2).

```js
// ingest105.js (qisqartirilmagan; `fast` argumenti dedupe'ni almashtiradi)
const fast = process.argv[2] === "fast";
function makeEvents(n) {
  const out = [];
  let s = 12345;
  const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (let i = 0; i < n; i++) {
    out.push(JSON.stringify({ id: "u" + Math.floor(rnd() * n * 0.8), path: "/api/v1/items/" + Math.floor(rnd() * 500), ms: Math.floor(rnd() * 900), ok: rnd() > 0.02 }));
  }
  return out;
}
function parseAll(lines) { return lines.map((l) => JSON.parse(l)); }
function validate(ev) { return ev.filter((e) => /^\/api\/v\d+\/items\/\d+$/.test(e.path)); }
function dedupeSlow(ev) {
  const seen = [];
  const out = [];
  for (const e of ev) { if (!seen.includes(e.id)) { seen.push(e.id); out.push(e); } }
  return out;
}
function dedupeFast(ev) {
  const seen = new Set();
  const out = [];
  for (const e of ev) { if (!seen.has(e.id)) { seen.add(e.id); out.push(e); } }
  return out;
}
function summarize(ev) {
  const by = new Map();
  for (const e of ev) { const a = by.get(e.path) || []; a.push(e.ms); by.set(e.path, a); }
  const res = [];
  for (const [p, a] of by) { a.sort((x, y) => x - y); res.push([p, a[Math.floor(a.length * 0.95)]]); }
  return res.sort((x, y) => y[1] - x[1]).slice(0, 3);
}
function handleBatch(lines) {
  const ev = validate(parseAll(lines));
  const u = fast ? dedupeFast(ev) : dedupeSlow(ev);
  return summarize(u);
}
const lines = makeEvents(50000);
const t0 = process.hrtime.bigint();
const r = handleBatch(lines);
const ms = Number(process.hrtime.bigint() - t0) / 1e6;
console.log((fast ? "fast" : "slow") + " handleBatch: " + ms.toFixed(0) + " ms, top:", JSON.stringify(r[0]));
```

`node --cpu-prof` ishga tushirish tugagach `.cpuprofile` yozadi: JSON, `nodes` (chaqiruv daraxti, har tugunda `callFrame` va satr bo'yicha `positionTicks`) va `samples` (har namuna uchun tugun id'si). Uni folded stack va self/total jadvaliga aylantiruvchi qisqa skript:

```js
// fold105.js: .cpuprofile -> folded stack va self/total jadvali
const fs = require("fs");
const p = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const byId = new Map(p.nodes.map((n) => [n.id, n]));
const parent = new Map();
for (const n of p.nodes) for (const c of n.children || []) parent.set(c, n.id);
const name = (n) => (n.callFrame.functionName || "(anonymous)");
const stackOf = (id) => { const s = []; for (let x = id; x !== undefined; x = parent.get(x)) s.push(name(byId.get(x))); return s.reverse(); };
const folded = new Map();
for (const id of p.samples) {
  const k = stackOf(id).join(";");
  folded.set(k, (folded.get(k) || 0) + 1);
}
const total = p.samples.length;
const self = new Map(), tot = new Map();
for (const [k, c] of folded) {
  const fr = k.split(";");
  self.set(fr[fr.length - 1], (self.get(fr[fr.length - 1]) || 0) + c);
  for (const f of new Set(fr)) tot.set(f, (tot.get(f) || 0) + c);
}
console.log("samples:", total, " interval ~", Math.round((p.endTime - p.startTime) / total), "us");
console.log("func".padEnd(22), "self%".padStart(6), "total%".padStart(7));
for (const [f, c] of [...self].sort((a, b) => b[1] - a[1]).slice(0, 6))
  console.log(f.padEnd(22), (100 * c / total).toFixed(1).padStart(6), (100 * tot.get(f) / total).toFixed(1).padStart(7));
const ticks = new Map();
for (const n of p.nodes) for (const t of n.positionTicks || []) { const k = name(n) + ":" + t.line; ticks.set(k, (ticks.get(k) || 0) + t.ticks); }
const [hk, hv] = [...ticks].sort((a, b) => b[1] - a[1])[0];
console.log("eng issiq satr:", hk, "(" + hv + " tick)");
if (process.argv[3]) fs.writeFileSync(process.argv[3], [...folded].map(([k, c]) => k + " " + c).join("\n") + "\n");
```

Real ishga tushirish (node v22.23.5, `slow` va `fast`):

```bash
node --cpu-prof --cpu-prof-name=slow.cpuprofile ingest105.js
node fold105.js slow.cpuprofile slow.folded
node --cpu-prof --cpu-prof-name=fast.cpuprofile ingest105.js fast
node fold105.js fast.cpuprofile fast.folded
```

```text
slow handleBatch: 210 ms, top: ["/api/v1/items/96",899]
samples: 214  interval ~ 1166 us
func                    self%  total%
handleBatch              60.7    78.5
(garbage collector)      10.3    10.3
dedupeSlow               10.3    10.3
(anonymous)               9.3    89.3
makeEvents                5.1     6.1
rnd                       0.9     0.9
eng issiq satr: handleBatch:35 (130 tick)
fast handleBatch: 55 ms, top: ["/api/v1/items/96",899]
samples: 66  interval ~ 1507 us
func                    self%  total%
(anonymous)              31.8    69.7
(garbage collector)      28.8    28.8
makeEvents               22.7    22.7
dedupeFast                6.1     6.1
handleBatch               3.0    36.4
(program)                 1.5     1.5
eng issiq satr: makeEvents:8 (15 tick)
```

Diqqat qiling: `handleBatch` self 60.7% va `dedupeSlow` atigi 10.3%, holbuki `handleBatch` faqat chaqiruvlardan iborat. Sabab V8 optimizatsiyasi (inlining): JIT funksiyani chaqiruvchining ichiga qo'shib yuboradi va uning kodi alohida frame bo'lmay qoladi, shuning uchun vaqt chaqiruvchiga yoziladi. Yo'l: `positionTicks` ga qarang. Eng issiq satr `handleBatch:35` (130 tick), bu `ingest105.js` dagi `const u = fast ? dedupeFast(ev) : dedupeSlow(ev);` satri, ya'ni `dedupeSlow` chaqiruvi. Tekshirish: optimizatsiyani o'chirib (`node --no-opt --cpu-prof ...`) o'sha ishni qayta yurgizsak, `dedupeSlow` self 62.8% chiqdi va `handleBatch` yo'qoldi. Xulosa: profil sizni to'g'ri joyga (chaqiruv satriga) olib boradi, lekin funksiya nomi optimizatsiya tufayli noto'g'ri bo'lishi mumkin, shuning uchun satrni o'qing. Hamma bayroq ham sababni ajratmaydi: `--no-turbo-inlining` yoki `--no-maglev` o'zi natijani o'zgartirmadi, shuning uchun ularni "to'g'ri bayroq" deb o'ylamang.

Folded faylning eng katta satrlari (uzun `executeUserEntryPoint` prefiksi qisqartirilgan):

```text
main;handleBatch 130
main;handleBatch;dedupeSlow 22
(root);(garbage collector) 22
main;makeEvents 11
main;handleBatch;parseAll;(anonymous) 11
main;(anonymous) 4
```

`fast` profilida namunalar 214 dan 66 gacha tushdi: `dedupeSlow` yo'q bo'lgach asosiy vaqt `JSON.parse` va GC'ga o'tdi. Sizda sonlar boshqacha chiqadi (namunalar tasodifiy, mashina boshqa), lekin tartib va xulosa takrorlanadi.

### Real: Pyroscope 2.5.1 va Node SDK, slow va fast yonma-yon

Endi continuous profiling. Pyroscope serverini Docker'da, ilovalarni esa SDK bilan ishga tushiramiz: `slow` va `fast` versiya bir vaqtda, `version` label'i bilan. SDK (`@pyroscope/nodejs` 0.7.2) profilni `PYROSCOPE_FLUSH_INTERVAL_MS` oralig'ida serverga yuboradi.

```bash
docker run -d --name l105-pyro -p 14040:4040 grafana/pyroscope:latest
# server tayyor bo'lguncha ~15 s kutadi: curl localhost:14040/ready
npm i @pyroscope/nodejs
```

```js
// app105.js boshi; qolgani ingest105.js dagi makeEvents ... handleBatch, `fast = version === "fast"`
const Pyroscope = require("@pyroscope/nodejs");
const version = process.argv[2] || "slow";
Pyroscope.init({ serverAddress: "http://127.0.0.1:14040", appName: "ingest-api-l105", tags: { version } });
Pyroscope.start();
// ... 30 soniya davomida handleBatch(lines) ni setImmediate bilan takrorlaydi va batch sonini chiqaradi
```

Birinchi urinishda ilova 25 soniya ishlab tugadi va Pyroscope'da servis umuman ko'rinmadi. Sabab SDK manba kodida: `DEFAULT_FLUSH_DURATION_MS = 60000`, ya'ni birinchi yuborish 60 soniyadan keyin, ilova esa undan oldin tugagan. Bu production'da ham uchraydi: qisqa ishlaydigan Job profil yubormaydi. `PYROSCOPE_FLUSH_INTERVAL_MS=10000` bilan:

```bash
export PYROSCOPE_FLUSH_INTERVAL_MS=10000
(node app105.js slow & node app105.js fast & wait)
# so'rov: wall profil, label bo'yicha; format=json flame graph'ni raqamlar bilan beradi
curl -s -G localhost:14040/pyroscope/render \
  --data-urlencode 'query=wall:wall:nanoseconds:wall:nanoseconds{service_name="ingest-api-l105",version="slow"}' \
  --data-urlencode from=now-10m --data-urlencode until=now --data-urlencode format=json > r_slow.json
# xuddi shunday version="fast" -> r_fast.json
node flat105.js r_slow.json; node flat105.js r_fast.json
```

`flat105.js` flamebearer JSON'ini (har sathda `[x, total, self, nomIndeksi]` to'rtliklari) self bo'yicha yig'adi:

```js
const fb = JSON.parse(require("fs").readFileSync(process.argv[2], "utf8")).flamebearer;
const self = new Map();
for (const lvl of fb.levels)
  for (let i = 0; i < lvl.length; i += 4) self.set(fb.names[lvl[i + 3]], (self.get(fb.names[lvl[i + 3]]) || 0) + lvl[i + 2]);
console.log(process.argv[2].replace(/\.json$/, ""), "numTicks:", fb.numTicks);
for (const [n, s] of [...self].sort((a, b) => b[1] - a[1]).slice(0, 5)) console.log("  " + (100 * s / fb.numTicks).toFixed(1).padStart(5) + "%  " + n);
```

```text
fast: 1125 batch
slow: 136 batch
r_slow numTicks: 30231444000
   87.7%  ./app105.js:handleBatch:40
    7.7%  ./app105.js:(anonymous:L#19:C#45):19
    1.8%  :Garbage Collection:0
    0.6%  ./app105.js:(anonymous:L#20:C#42):20
    0.5%  ./app105.js:validate:20
r_fast numTicks: 30051668000
   59.1%  ./app105.js:(anonymous:L#19:C#45):19
   17.3%  :Garbage Collection:0
    5.7%  ./app105.js:dedupeFast:27
    4.1%  ./app105.js:validate:20
    4.0%  ./app105.js:(anonymous:L#20:C#42):20
```

Bu real continuous profilingning kichik nusxasi: `numTicks` 30 s wall vaqtni nanosekundlarda beradi (har profil 30 soniya), so'rov esa label bo'yicha. Uch narsa e'tiborga loyiq:

1. **Wall profil.** Node SDK turi `wall`: protsessor kutayotgan vaqt ham sanaladi. Bizning ish sof CPU, shuning uchun farq ko'rinmaydi, lekin I/O kutadigan servisda wall profilda kutish ham flame graph'da chiqadi.
2. **Optimizatsiya effekti yana.** `slow` da `handleBatch` self 87.7%: yana inlining, `dedupeSlow` alohida frame sifatida ko'rinmaydi. `fast` da `JSON.parse` chaqiruvchi arrow funksiya (`L#19`) 59.1% bilan yetakchi, GC 17.3%: muammo almashdi, yangi eng katta blok paydo bo'ldi.
3. **Profil bashoratni tekshiradi.** `slow` da 30 s ichida 136 batch, `fast` da 1125: 8.3x. Profildagi self 87.7% ni nolga tushirsak, tezlanish chegarasi 1/(1-0.877) = 8.1x (Amdahl, quyida). Bashorat va o'lchov bir-biriga yaqin, ya'ni profil shunchaki chiroyli rasm emas, hisob-kitob uchun asos.

Server ishlab bo'lgach `docker rm -f l105-pyro` bilan olib tashlanadi.

### Laboratoriya: namunalar, flame graph va aniqlik

Real misolda bitta funksiya 87.7% edi, shuning uchun xato bo'lishi qiyin. Real tizimda ulushlar kichik va namuna kam. Laboratoriyada sintetik stack modeli (haqiqiy ma'lumot emas, vaznlar o'ylab topilgan): 1000 namuna seed bilan olinadi, daraxtga yig'iladi va matn ko'rinishida chiqariladi (bar kengligi total'ga mutanosib). Keyin shu modelda "validate;regex.test" ning haqiqiy ulushi 9% ekani ma'lum bo'lgani uchun, uni 100, 1000 va 10000 namunali 200 ta mustaqil profilda baholab, shovqinni o'lchaymiz. Oxirgi qatorda Amdahl chegarasi.

```ops run
// ingest-api'ning sintetik stack modeli: [stack, og'irlik]. Haqiqiy ma'lumot emas.
const model: [string, number][] = [
  ["main;handle;parse;JSON.parse", 18],
  ["main;handle;validate;regex.test", 9],
  ["main;handle;dedupe;Array.includes", 52],
  ["main;handle;dedupe", 4],
  ["main;handle;summarize;sort", 8],
  ["main;gc", 9],
];
function lcg(seed: number) {
  let s = seed;
  return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
}
function sample(m: [string, number][], n: number, rnd: () => number): string[] {
  const tot = m.reduce((a, [, w]) => a + w, 0);
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    let r = rnd() * tot;
    for (const [s, w] of m) { r -= w; if (r < 0) { out.push(s); break; } }
  }
  return out;
}
interface Node { name: string; total: number; kids: Map<string, Node> }
function tree(samples: string[]): Node {
  const root: Node = { name: "all", total: 0, kids: new Map() };
  for (const s of samples) {
    root.total++;
    let n = root;
    for (const f of s.split(";")) {
      let k = n.kids.get(f);
      if (!k) { k = { name: f, total: 0, kids: new Map() }; n.kids.set(f, k); }
      k.total++;
      n = k;
    }
  }
  return root;
}
function flame(n: Node, total: number, depth = 0, out: string[] = []): string[] {
  const pct = (100 * n.total) / total;
  out.push("#".repeat(Math.max(1, Math.round(pct / 2.5))).padEnd(40) + pct.toFixed(1).padStart(6) + "%  " + "  ".repeat(depth) + n.name);
  for (const k of [...n.kids.values()].sort((a, b) => b.total - a.total)) flame(k, total, depth + 1, out);
  return out;
}
const samples = sample(model, 1000, lcg(7));
console.log(flame(tree(samples), samples.length).join("\n"));

// Namunalar soni va aniqlik: "regex.test" ning haqiqiy ulushi 9%
const share = (s: string[]) => (100 * s.filter((x) => x.includes("regex.test")).length) / s.length;
for (const n of [100, 1000, 10000]) {
  const rnd = lcg(n);
  const est = Array.from({ length: 200 }, () => share(sample(model, n, rnd)));
  console.log(String(n).padStart(6) + " namuna: 200 ta profil, min " + Math.min(...est).toFixed(1) + "%, maks " + Math.max(...est).toFixed(1) + "%");
}

// Amdahl: funksiya ulushi p to'liq yo'qolsa, eng ko'p tezlanish 1/(1-p)
const bound = (p: number, left = 0) => 1 / (1 - p + left);
console.log("model: dedupe 56% -> " + bound(0.56).toFixed(2) + "x; real: handleBatch 87.7% -> " + bound(0.877).toFixed(1) + "x, o'lchangan " + (1125 / 136).toFixed(1) + "x");
```

```text
######################################## 100.0%  all
######################################## 100.0%    main
####################################      90.6%      handle
#####################                     53.7%        dedupe
####################                      50.5%          Array.includes
########                                  18.9%        parse
########                                  18.9%          JSON.parse
####                                      10.0%        validate
####                                      10.0%          regex.test
###                                        8.0%        summarize
###                                        8.0%          sort
####                                       9.4%      gc
   100 namuna: 200 ta profil, min 2.0%, maks 17.0%
  1000 namuna: 200 ta profil, min 6.4%, maks 11.4%
 10000 namuna: 200 ta profil, min 8.3%, maks 9.9%
model: dedupe 56% -> 2.27x; real: handleBatch 87.7% -> 8.1x, o'lchangan 8.3x
```

Daraxt tuzilishi flame graph bilan bir xil: `handle` total 90.6%, uning ichida `dedupe` 53.7% (shundan `Array.includes` 50.5% va `dedupe`ning o'zi self ulushi), `parse` 18.9%, `validate` 10.0%, `summarize` 8.0%, `gc` esa `handle` dan tashqarida 9.4%. Sintetik vaznlardagi 52 va 4 dan sampling 50.5 va 3.2 (53.7 minus 50.5) chiqardi: namunada ham biroz og'ish bor. Bu og'ish quyidagi blokda kattalashadi: haqiqiy ulushi 9% bo'lgan `regex.test` 100 namunali 200 ta profilda 2.0% dan 17.0% gacha chiqdi, 1000 namunada 6.4% dan 11.4% gacha, 10000 namunada 8.3% dan 9.9% gacha. Standart og'ish `sqrt(p(1-p)/n)` ga mutanosib: namunalar 100 marta ko'paysa, shovqin 10 marta kamayadi. 10 Hz da 10 soniyalik profil (100 namuna) faqat yirik bloklar uchun ishonchli; kichik ulushni ko'rish uchun ko'p namuna kerak. Shu yerda continuous profiling'ning ikkinchi foydasi chiqadi: 30 pod x 1 soat namunalarni bitta so'rovda birlashtirish.

Oxirgi qator Amdahl chegarasi: modeldagi `dedupe` 56% ni yo'q qilsak, tezlanish 2.27x dan oshmaydi, real misolda 87.7% uchun 8.1x, o'lchangan 8.3x (136 va 1125 batch). O'lchangan chegaradan biroz oshdi, chunki 87.7% ham namunaviy baho va ikki jarayon bir mashinada ishlagan; muhimi tartib mos tushdi.

### Mashq: self, total va diff

Starter `fold` ni to'g'ri qiladi, lekin `selfTotal` rekursiyani ikki marta sanaydi (`total` 100% dan oshadi) va `diffPct` foiz o'rniga xom sonlar ayirmasini beradi. Tuzating. Avval starter bilan, so'ng o'zingiz yozgan variant bilan testlarni yurgizing.

```ops run
// Har namuna: bitta stack, frame'lar ildizdan barg tomon.
function fold(samples: string[][]): Map<string, number> {
  const m = new Map<string, number>();
  for (const s of samples) {
    if (s.length === 0) continue;
    const k = s.join(";");
    m.set(k, (m.get(k) ?? 0) + 1);
  }
  return m;
}

type Stat = { self: number; total: number };

// self: stack'ning oxirgi frame'i. total: frame stack'da bor namunalar.
function selfTotal(folded: Map<string, number>): Map<string, Stat> {
  const r = new Map<string, Stat>();
  const get = (f: string): Stat => {
    let s = r.get(f);
    if (!s) { s = { self: 0, total: 0 }; r.set(f, s); }
    return s;
  };
  for (const [k, c] of folded) {
    const fr = k.split(";");
    get(fr[fr.length - 1]).self += c;
    for (const f of fr) get(f).total += c;
  }
  return r;
}

// frame total ulushining (foiz) o'zgarishi: after% - before%
function diffPct(before: Map<string, number>, after: Map<string, number>): Map<string, number> {
  const r = new Map<string, number>();
  const sb = selfTotal(before);
  const sa = selfTotal(after);
  for (const f of new Set([...sb.keys(), ...sa.keys()])) {
    r.set(f, (sa.get(f)?.total ?? 0) - (sb.get(f)?.total ?? 0));
  }
  return r;
}

const rec = fold([["main", "walk", "walk", "walk", "parse"], ["main", "walk", "walk", "parse"]]);
console.log("walk:", selfTotal(rec).get("walk"));
```

```ops test
const S = (n: number, ...f: string[]) => Array.from({ length: n }, () => f);
const near = (a: number | undefined, b: number) => a !== undefined && Math.abs(a - b) < 1e-9;
check("fold: bir xil stack'lar birlashadi, bo'sh stack tashlanadi", () => {
  const m = fold([["a", "b"], ["a", "b"], ["a"], []]);
  return m.get("a;b") === 2 && m.get("a") === 1 && m.size === 2;
});
check("self faqat oxirgi frame'ga yoziladi", () => {
  const t = selfTotal(fold([...S(3, "a", "b"), ...S(1, "a", "c")]));
  return t.get("a")?.self === 0 && t.get("b")?.self === 3 && t.get("c")?.self === 1;
});
check("total stack'dagi har frame uchun hisoblanadi", () => {
  const t = selfTotal(fold([...S(3, "a", "b"), ...S(1, "a", "c")]));
  return t.get("a")?.total === 4 && t.get("b")?.total === 3;
});
check("rekursiya: bir namuna frame'ning total'iga faqat bir marta qo'shiladi", () => {
  const t = selfTotal(fold([...S(2, "main", "f", "f", "f", "g"), ...S(1, "main", "f")]));
  return t.get("f")?.total === 3 && t.get("f")?.self === 1 && t.get("g")?.self === 2;
});
check("diffPct foizda: 80% -> 50% = -30, 20% -> 50% = +30", () => {
  const before = fold([...S(8, "a", "x"), ...S(2, "a", "y")]);
  const after = fold([...S(2, "a", "x"), ...S(2, "a", "y")]);
  const d = diffPct(before, after);
  return near(d.get("x"), -30) && near(d.get("y"), 30) && near(d.get("a"), 0);
});
check("diffPct: faqat 'after' da bor frame ham hisoblanadi", () => {
  const before = fold(S(4, "a", "x"));
  const after = fold([...S(2, "a", "x"), ...S(2, "a", "z")]);
  const d = diffPct(before, after);
  return near(d.get("z"), 50) && near(d.get("x"), -50);
});
```

## Qachon qo'llamaslik kerak

- **CPU bo'sh, lekin so'rov sekin.** On-CPU profil kutishni ko'rsatmaydi: so'rov tashqi servis, DB yoki lock'ni kutayotgan bo'lsa profil toza chiqadi. Bunday holatda trace (103) kutish qayerda ekanini beradi, wall yoki off-CPU profil esa kutish ichida qaysi kod turganini. Qaysi turni olayotganingizni bilmay turib xulosa qilmang.
- **Kichik tizimda to'liq continuous profiling.** Bir-ikki servis uchun Pyroscope serveri, object storage, label siyosati ortiqcha. Kerak bo'lganda `--cpu-prof` (yoki `--heap-prof`) ni qisqa vaqt yoqib olish yetadi. Continuous profiling servis ko'p, muammo kamdan-kam va qaytarilmaydigan bo'lganda o'zini oqlaydi.
- **Shovqinli kichik ulushlar.** Laboratoriyada ko'rindi: 100 namunadagi 2% hech nimani isbotlamaydi. Kam namunali profildan mayda funksiyalar haqida xulosa chiqarmang va hech qachon bitta profildan "tezlashtirdik" demang: before/after'ni yetarli namuna bilan va yuklama o'xshash bo'lganda taqqoslang.
- **Profilni haqiqat deb o'qish.** Inlining va JIT nomlarni siljitadi (real misolda `handleBatch` va `dedupeSlow`), stripped binarda nom yo'q, sampling qisqa funksiyalarni o'tkazib yuborishi mumkin. Profil gipoteza beradi, tasdiq esa kodni o'zgartirib qayta o'lchash orqali keladi.
- **eBPF har joyda.** Privileged DaemonSet va root huquqi xavfsizlik siyosatiga to'g'ri kelmasligi mumkin, hujjatdagi cheklovlar (faqat CPU, faqat Linux) xotira muammosini hal qilmaydi. Shu hollarda SDK usuli yoki qisqa muddatli qo'lda profil to'g'ri tanlov.

## Production'da

- **Overhead'ni o'zingiz o'lchang.** Sampling tezligi va usul (SDK, eBPF) xarajatni belgilaydi; umumiy raqam bermaymiz. Bir xil yuklamada profil bilan va profilsiz so'rov kechikishi va CPU'ni solishtiring, ba'zi sozlamalarda (kichik interval, wall + heap) xarajat sezilarli bo'ladi. Bu darsda o'lchov shovqini farqdan katta chiqdi: profilsiz uch yurishda 221, 375 va 293 ms, `--cpu-prof` bilan 325, 206 va 195 ms. Shuning uchun o'lchovni ko'p marta takrorlang va median oling.
- **Label siyosati.** `service_name`, `version`, `region`, `env`. Pod nomi yoki so'rov id'si label emas: har yangi kombinatsiya yangi seriya (98-dars), saqlash va so'rov narxi oshadi. `version` label'i deploy diff'i uchun eng foydali.
- **Deploy bilan bog'lash.** Har release'da `version` yangilansin. Deploy'dan keyin CPU o'sgan bo'lsa, ikki versiyaning diff'i (mashqdagi `diffPct` ning katta varianti) qaysi frame o'sganini aytadi. Rollback (SLO yomonlashsa, 106-107 darslar) qarori uchun dalil bo'ladi.
- **Trace bilan bog'lash.** Sekin trace'dagi self time katta span'dan shu servis va vaqtdagi profilga o'ting. OpenTelemetry profiles (Alpha) buni standartlashtirmoqchi; bugun odatda `service_name` va vaqt oynasi bo'yicha qo'lda o'tiladi.
- **Simvollar va source map.** Minifikatsiyalangan JS, stripped binar yoki JIT kodda nomlar yo'qoladi. Release pipeline'da debug simvollari va source map'ni profil tizimiga yetkazing, aks holda flame graph manzillar bilan to'ladi.
- **Retention va narx.** Profillar object storage'da saqlanadi: saqlash muddatini belgilang (oxirgi hafta batafsil, undan keyin kam). Qisqa ishlaydigan Job'larda flush intervalini kamaytiring (real tajriba: default 60 s).
- **eBPF agent xavfsizligi.** DaemonSet privileged va node'dagi hamma jarayonni ko'radi: uning image'i, huquqlari va namespace'ini xavfsizlik jamoasi bilan kelishing, tarmoq yo'lini cheklang. Profil funksiya nomlari va stack'larni saqlaydi, argument qiymatlarini emas, lekin ichki kod tuzilishi sir bo'lishi mumkin.
- **Kubernetes CPU limit.** CPU limit throttling (56-dars) on-CPU profilda ko'rinmaydi: protsess "ishlamayapti" holatda kutadi. Wall profil yoki konteyner metrikasi bilan birga qarang.

## Xulosa

- Sampling profiler stack namunalarini yig'adi; folded stack va flame graph'da kenglik namunalar ulushi, vaqt emas. Self va total'ni ajrating, rekursiyada namuna bir marta sanaladi.
- Real `node --cpu-prof` da JIT optimizatsiyasi nomni chaqiruvchiga siljitdi (`handleBatch` self 60.7%): `positionTicks` satri va `--no-opt` bilan haqiqiy aybdor topildi.
- Real Pyroscope 2.5.1 va Node SDK bilan `version` label'i orqali slow va fast taqqoslandi: self 87.7% bashorat qilgan 8.1x tezlanish o'lchovda 8.3x chiqdi. SDK profili `wall` turida va birinchi yuborish default 60 s dan keyin.
- Namunalar soni aniqlikni belgilaydi: 100 namunada haqiqiy 9% ulush 2.0-17.0% chiqdi. Continuous profiling ko'p instansiya va uzoq vaqtni birlashtirib shovqinni kamaytiradi.
- eBPF kod o'zgartirmasdan butun node'ni profil qiladi, lekin Pyroscope'da faqat CPU, faqat Linux, root kerak. OpenTelemetry profiles hozircha Alpha: yo'nalishni ko'rsatadi, lekin ishlab chiqarishda pprof va Pyroscope formatlariga tayaning.
- Profil gipoteza beradi: natijani kodni o'zgartirib, yetarli namuna bilan qayta o'lchab tasdiqlang.
