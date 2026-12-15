---
n: 108
slug: perf
title: "perf va flame graph"
summary: "CPU 100% band, lekin qaysi funksiya yeyayotganini top ko'rsatmaydi: perf sampling profiler sifatida jarayonning stack'ini sekundiga yuzlab marta suratga oladi va flame graph shu suratlarni kengligi vaqt ulushini bildiradigan bloklar sifatida ko'rsatadi. Darsda perf stat, perf record -g, perf report (self va children), VM'da hardware counter'lar yo'qligi, perf_event_paranoid va Node.js uchun --perf-basic-prof real chiqishlari ko'rsatiladi: C dastur profilida scan funksiyasi 60% self vaqt oladi, lekin uni ikki xil chaqiruvchi bo'lishi faqat call graph'da ko'rinadi. Laboratoriyada folded stack'lardan flame graph daraxti yig'iladi, namuna soni va xato munosabati modellashtiriladi, mashqda self va total vaqt (rekursiya bilan) hisoblanadi."
duration: 60
sources:
  - id: k-perf-tool
    note: "perf stat, record, report, script buyruqlari; -F, -g, -p, -a opsiyalari"
  - id: perf-wiki
    note: "Tutorial: sampling va counting rejimlari, call graph (frame pointer, dwarf), hodisa turlari"
  - id: flame-graphs
    note: "Flame graph o'qish qoidalari: x o'qi alifbo tartibi va namuna ulushi (vaqt emas), y o'qi stack chuqurligi; folded stack formati"
  - id: man-perf-event-open
    note: "perf_event_open(2): hodisa turlari, sampling (sample_freq), /proc/sys/kernel/perf_event_paranoid qiymatlari"
  - id: k-perf-security
    note: "perf_event_paranoid darajalari (-1, 0, 1, 2) va CAP_PERFMON"
quiz:
  - q: "Flame graph'da `scan` bloki eng keng, uning ustida boshqa blok yo'q. Bu nimani bildiradi?"
    options:
      - "`scan` eng tez ishlaydigan funksiya"
      - "`scan` eng oxirgi chaqirilgan funksiya, shuning uchun x o'qi vaqtni ko'rsatadi"
      - "Namunalarning katta ulushida stack'ning eng yuqorisida `scan` bo'lgan: CPU vaqti aynan `scan`ning o'zida sarflangan (self time), u boshqa funksiyani chaqirmagan"
      - "`scan` eng ko'p marta chaqirilgan funksiya"
    answer: 2
    explain: "Kenglik namunalar ulushi, ya'ni CPU'da o'tkazilgan vaqt ulushi, chaqiruvlar soni emas va tezlik emas. Bloklar tepasi bo'sh bo'lsa, vaqt funksiyaning o'zida o'tgan. x o'qi vaqt bo'yicha emas, alifbo tartibida joylashadi, shuning uchun ikkinchi variant ham noto'g'ri."
  - q: "`perf stat -e cycles,instructions ./app` VM ichida `<not supported>` chiqardi, lekin `task-clock` ishladi. Nima qilish kerak?"
    options:
      - "Hardware PMU virtual mashinaga ulanmagan; profiling uchun software hodisa (`task-clock`, `cpu-clock`) bilan sampling qilish yetarli: `perf record` o'zi shuni tanlaydi"
      - "perf'ni qayta o'rnatish kerak"
      - "Kernel versiyasini yangilash kerak, aks holda perf ishlamaydi"
      - "`perf_event_paranoid` ni -1 qilish hamma counter'larni ochadi"
    answer: 0
    explain: "Ko'p virtual mashinalarda hypervisor guest'ga hardware performance counter'larini ko'rsatmaydi. Taymer asosidagi software hodisalar (`task-clock`) har holda ishlaydi va flame graph uchun yetarli. Faqat IPC, cache-miss kabi mikroarxitektura raqamlari yo'qoladi. `paranoid` huquqni boshqaradi, PMU yo'qligini tuzatmaydi."
  - q: "`perf report --no-children` da `scan` 60% self, `parse_json` 0%. `--children` da `parse_json` 51.7% ni ko'rsatadi. `parse_json` ni tezlashtirish kerakmi?"
    options:
      - "Yo'q, uning self vaqti 0%, demak unda muammo yo'q"
      - "Ha, faqat `parse_json`ni qayta yozish kerak, `scan` tegmaydi"
      - "`--children` xato, ishonib bo'lmaydi"
      - "`parse_json` vaqtni o'zi sarflamaydi, lekin uning `scan` chaqiruvi 51.7% ni oladi: optimizatsiya nuqtasi `scan`ning o'zi yoki uni chaqirish usuli (kamroq chaqirish, algoritmni almashtirish)"
    answer: 3
    explain: "Self vaqt - funksiyaning o'z kodi, children (total) - uning ostidagi chaqiruvlar bilan birga. `parse_json` shu daraxtning bir shoxi: vaqt uning ichidagi `scan` chaqiruvida ketadi. Self 0% 'muammo yo'q' degani emas, shuning uchun birinchi variant noto'g'ri; ikkinchisi ildizni (`scan`) o'tkazib yuboradi; to'rtinchisi uchun asos yo'q."
  - q: "Node.js jarayonini `perf record -g` bilan profil qildingiz, lekin hisobotda JavaScript funksiya nomlari o'rniga `[JIT] tid 1234` va hex manzillar bor. Nima yetishmaydi?"
    options:
      - "`perf record` ga `-a` flag'i"
      - "V8 JIT kodi uchun symbol map: `node --perf-basic-prof` bilan ishga tushirsa `/tmp/perf-<pid>.map` yoziladi va perf JIT manzillarini funksiya nomiga aylantiradi"
      - "Kernel'ni qayta kompilyatsiya qilish"
      - "JavaScript'ni profil qilib bo'lmaydi, faqat C++ ni"
    answer: 1
    explain: "JIT kodi diskdagi ELF faylda yo'q, shuning uchun perf symbol topa olmaydi. `--perf-basic-prof` V8 bergan har funksiya manzilini perf kutadigan map faylga yozadi. `-a` system-wide qiladi, symbol masalasini hal qilmaydi. To'rtinchi variant noto'g'ri: shu usul bilan JS funksiyalari ko'rinadi."
  - q: "30 soniya davomida `perf record -F 99` bilan bitta yadroda ishlayotgan jarayon profili olindi. Nechta namuna kutiladi va nega 99, 100 emas?"
    options:
      - "30 ta namuna; perf sekundiga bir marta oladi"
      - "99 ta namuna, har soniya uchun bittadan"
      - "Cheksiz namuna: perf har instruktsiyani yozadi"
      - "3000 ta namuna atrofida (99 Hz × 30 s); 99 tanlanadi, chunki 100 Hz taymer chastotasi bilan sinxron bo'lib, davriy ish bilan 'lockstep' xatosini beradi"
    answer: 3
    explain: "99 Hz × 30 s ≈ 2970 namuna (bir yadro to'liq band bo'lsa). 99 ni tanlash amaliyoti: ko'p periodik faoliyat 100 yoki 1000 Hz ga mos keladi, namuna doim bir xil joyga tushib qolishi mumkin. Boshqa variantlar sampling mexanizmini noto'g'ri tushunadi: perf instruktsiya bo'yicha emas, chastota bo'yicha namuna oladi."
  - q: "Jarayon `perf_event_paranoid = 2` bo'lgan serverda, root bo'lmagan foydalanuvchi sifatida `perf record -a -g -- sleep 5` ishga tushirdi va rad etildi. Eng to'g'ri izoh?"
    options:
      - "`-a` system-wide monitoring, uni oddiy foydalanuvchi uchun `perf_event_paranoid` darajasi (yoki `CAP_PERFMON`) cheklaydi; o'z jarayonini profil qilish ruxsat etiladi"
      - "Server perf'ni qo'llamaydi"
      - "Faqat 5 soniya juda qisqa"
      - "`sleep` perf bilan ishlamaydi"
    answer: 0
    explain: "perf_event'larning ruxsati `perf_event_paranoid` va `CAP_PERFMON`/`CAP_SYS_ADMIN` bilan boshqariladi. Paranoid 2 da oddiy foydalanuvchi faqat user-space o'lchovlarini qila oladi, kernel va system-wide monitoring uchun capability (yoki sozlamani pasaytirish) kerak. Boshqa variantlarda asos yo'q."
  - q: "Flame graph ikki yangi deploy orasida solishtirildi: bitta funksiya bloki 2 baravar kengaydi. Bu nimani anglatadi?"
    options:
      - "Funksiya 2 baravar sekinlashgan, deb xulosa qilish mumkin"
      - "Funksiya endi 2 baravar ko'p chaqirilgan"
      - "Funksiya CPU namunalarining 2 baravar ko'p ulushini oldi; bu sekinlashish, chaqiruvlar ko'payishi yoki boshqa qismlar tezlashgani sababli bo'lishi mumkin (ulush nisbiy), mutlaq vaqt uchun namunalar umumiy sonini ham solishtirish kerak"
      - "Bu ikkala flame graph'ning vaqti bir xil degani"
    answer: 2
    explain: "Kenglik umumiy namunalarga nisbatan ulush. Qolgan qismlar tezlashsa ham bu funksiyaning ulushi o'sadi. Mutlaq vaqt uchun umumiy namunalar soni va yuk (so'rov/s) bilan solishtirish yoki differential flame graph kerak. Shuning uchun birinchi va ikkinchi variantlar ortiqcha xulosa chiqaradi."
task:
  title: "Folded stack'lardan self va total"
  prompt: |
    `selfTotal(folded)` funksiyasini yozing. `folded` - massiv, har element `"a;b;c 12"` ko'rinishida: `;` bilan ajratilgan stack (chap tomon - eng pastki frame) va oxirida namunalar soni. Funksiya har funksiya uchun `{ name, self, total }` qaytaradi.

    Qoidalar:

    1. `self` - shu funksiya stack'ning **eng yuqorisida** (oxirgi frame) turgan namunalar yig'indisi.
    2. `total` - shu funksiya stack'ning **istalgan joyida** uchragan namunalar yig'indisi. Bir stack'da funksiya bir necha marta uchrasa (rekursiya), namunalar `total` ga faqat **bir marta** qo'shiladi.
    3. Natija `total` bo'yicha kamayish tartibida; teng bo'lsa `name` bo'yicha alifbo tartibida.
    4. Bo'sh qatorlar va soni noto'g'ri satrlarni e'tiborsiz qoldiring.
  lang: ts
  starter: |
    type Row = { name: string; self: number; total: number };

    function selfTotal(folded: string[]): Row[] {
      const acc = new Map<string, Row>();
      const get = (n: string) => acc.get(n) ?? acc.set(n, { name: n, self: 0, total: 0 }).get(n)!;
      for (const line of folded) {
        const i = line.lastIndexOf(" ");
        if (i < 0) continue;
        const count = Number(line.slice(i + 1));
        const frames = line.slice(0, i).split(";");
        // TODO: self - oxirgi frame; total - har noyob frame bir marta (rekursiyada ikki marta qo'shmang)
        for (const f of frames) get(f).total += count;
      }
      return [...acc.values()];
    }

    const folded = [
      "app;main;handle;parse;scan 1429",
      "app;main;handle;compress;checksum 940",
      "app;main;handle;compress;scan 240",
    ];
    console.log(selfTotal(folded));
  solution: |
    type Row = { name: string; self: number; total: number };

    function selfTotal(folded: string[]): Row[] {
      const acc = new Map<string, Row>();
      const get = (n: string) => acc.get(n) ?? acc.set(n, { name: n, self: 0, total: 0 }).get(n)!;
      for (const line of folded) {
        const i = line.lastIndexOf(" ");
        if (i < 0) continue;
        const count = Number(line.slice(i + 1));
        if (!Number.isFinite(count)) continue;
        const frames = line.slice(0, i).split(";");
        get(frames[frames.length - 1]).self += count;
        for (const f of new Set(frames)) get(f).total += count;
      }
      return [...acc.values()].sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
    }

    const folded = [
      "app;main;handle;parse;scan 1429",
      "app;main;handle;compress;checksum 940",
      "app;main;handle;compress;scan 240",
    ];
    console.log(selfTotal(folded));
  solutionNotes: |
    - `self` faqat stack'ning oxirgi frame'iga yoziladi: bu CPU shu funksiyaning o'zida o'tgan namunalar.
    - `total` uchun `new Set(frames)` bilan noyob funksiyalar olinadi. Rekursiv funksiya (`fib;fib;fib`) bitta namunani uch marta emas, bir marta sanaydi; aks holda `total` 100% dan oshib ketadi.
    - `lastIndexOf(" ")` bilan oxirgi bo'sh joy ajratiladi: funksiya nomlarida bo'sh joy bo'lishi mumkin (C++ imzolari), son esa doim oxirida.
    - Tartiblashda `localeCompare` teng `total` da barqaror, aniq natija beradi. `Number.isFinite` soni noto'g'ri qatorlarni tashlaydi.
  checklist:
    - "`self` faqat oxirgi frame'ga yoziladi"
    - "`total` har namunada funksiya uchun bir marta qo'shiladi (rekursiyada ham)"
    - "Natija `total` kamayishi, teng bo'lsa nom bo'yicha tartiblanadi"
    - "Bo'sh yoki sonsiz qatorlar tashlanadi"
---

## Muammo

Node.js servisi 100% CPU'da, `top` jarayonni aniq ko'rsatadi, `mpstat` bitta yadro to'lganini tasdiqlaydi (106-dars). USE bo'yicha CPU saturated: tor bo'g'in aniq. Lekin keyingi savol: **jarayon CPU'ni nima uchun yeyapti?** `top` hech narsa aytmaydi. `strace` (107-dars) ham: syscall'lar deyarli yo'q, jarayon vaqtni user space'da o'tkazyapti. Log'lar shubhali joyga ishora qilmaydi, kodda esa o'nlab funksiya bor. Taxmin bilan optimizatsiya qilsangiz, ko'pincha 2% vaqt oladigan funksiyani tezlashtirib, 70% oladiganini o'tkazib yuborasiz.

Kerakli narsa: CPU vaqti qaysi funksiyalar va qaysi chaqiruv yo'llari bo'yicha taqsimlanganini ko'rsatadigan o'lchov. Buni sampling profiler beradi. Linux'da asosiysi `perf`: kernel'ning `perf_event` interfeysiga tayanadi, jarayonni to'xtatmaydi: yuk namuna chastotasiga bog'liq, strace'dagi 300 baravar sekinlashish bu yerda yo'q. Natijani o'qish uchun esa flame graph: yuzlab namunani bitta rasmda ko'rsatadi.

## Asosiy g'oya

### Counting va sampling

`perf` ikki xil ishlaydi. **Counting** (`perf stat`) hodisalarni sanaydi va oxirida yig'indi beradi: kontekst almashinuvlari, page fault'lar, CPU vaqti (va hardware bo'lsa tsikllar, instruktsiyalar, cache miss). **Sampling** (`perf record`) har N hodisadan keyin yoki sekundiga F marta jarayonni "to'xtatib" instruktsiya ko'rsatkichini (IP) va (so'rasangiz) butun stack'ni yozib oladi. Natijada `perf.data` fayli: namunalar ro'yxati. Namuna ulushi funksiyaga ketgan vaqt ulushiga statistik mos keladi: 1000 namunadan 600 tasida CPU `scan` ichida bo'lsa, vaqtning 60% i shu yerda.

```mermaid
flowchart LR
    A["perf record -F 999 -g"] --> B["perf_event_open(2): sampling hodisa"]
    B --> C["Kernel: har 1 ms taymer yoki PMU overflow"]
    C --> D["Namuna: IP, pid, vaqt, call chain"]
    D --> E["ring buffer, mmap orqali perf'ga"]
    E --> F["perf.data"]
    F --> G["perf report: jadval"]
    F --> H["perf script, folded stack, flame graph"]
```

Kernel namunani qanday oladi? Hardware PMU mavjud bo'lsa, `cycles` hodisasi har N tsiklda overflow interrupt beradi. Virtual mashinalarda PMU ko'pincha yo'q (quyida o'lchanadi), u holda kernel taymerga asoslangan software hodisadan (`cpu-clock`, `task-clock`) foydalanadi: taymer tick bo'yicha qaysi jarayon CPU'da edi, shuni yozadi. Flame graph uchun bu yetarli.

### Stack'ni yig'ish

Funksiya nomi yetarli emas: `scan` ni kim chaqirganini bilish kerak. Buning uchun har namunada **call chain** (stack) yoziladi (`-g`). Linux'da stack'ni yig'ishning bir necha usuli bor:

| Usul | Qanday ishlaydi | Narxi va cheklovi |
|---|---|---|
| Frame pointer (`-g`, default) | har funksiya `rbp` zanjirini saqlaydi, kernel zanjir bo'ylab yuradi | arzon; kompilyator `-fno-omit-frame-pointer` bilan qurilgan bo'lishi kerak, aks holda zanjir uziladi |
| DWARF (`--call-graph dwarf`) | stack'ning nusxasi (default 8 KB) yoziladi, keyin debug ma'lumot bilan tahlil qilinadi | frame pointer yo'q kodda ishlaydi, lekin `perf.data` ancha katta va sekin |
| LBR (`--call-graph lbr`) | Intel hardware zanjiri | PMU talab qiladi, shuning uchun VM'da odatda yo'q |

Node.js uchun ikkinchi masala: V8 JIT kodni runtime'da yaratadi va diskda ELF fayl yo'q, shuning uchun perf symbol topa olmaydi. `node --perf-basic-prof` V8 yaratgan har funksiya manzilini `/tmp/perf-<pid>.map` fayliga yozadi va perf shundan nomlarni oladi.

### Flame graph

Namunalar minglab, har birida o'nlab frame: matn hisobotida adashib ketasiz. Flame graph'ning g'oyasi: bir xil stack prefiksli namunalarni birlashtirib, har funksiyani **blok** sifatida chizish.

- **Y o'qi** - stack chuqurligi: pastda `main`, tepada eng ichki funksiya.
- **X o'qi** - **vaqt emas**. Bir daraja ichidagi bloklar alifbo tartibida joylashadi, shuning uchun bir xil stack'lar yonma-yon qo'shiladi.
- **Kenglik** - shu funksiya (va uning ostidagilar) ishtirok etgan namunalar ulushi.
- Tepasi **bo'sh** keng blok: vaqt funksiyaning o'zida (self time) ketgan. Tepasi boshqa bloklar bilan qoplangan blok: vaqtning bir qismi ostidagi funksiyalarda.

Flame graph'ni chizish uchun oraliq format: **folded stack**: har qator `a;b;c 12` (stack chapdan o'ngga, pastdan yuqoriga; oxirida namunalar soni). `perf script` chiqishidan buni bir necha satrli skript yig'adi (Brendan Gregg'ning `stackcollapse-perf.pl` yoki o'zingiz yozgan `awk`), flame graph generatori esa SVG chizadi.

## Chuqurroq: perf'ning o'qish usullari va cheklovlari

### perf stat: counting va VM

```bash
perf stat -e task-clock,context-switches,cpu-migrations,page-faults,cycles,instructions ./app
```

```text
 Performance counter stats for './app':
           2398.60 msec task-clock                       #    0.993 CPUs utilized             
                33      context-switches                 #   13.758 /sec                      
                 1      cpu-migrations                   #    0.417 /sec                      
                60      page-faults                      #   25.015 /sec                      
   <not supported>      cycles                                                                
   <not supported>      instructions                                                          
       2.415831166 seconds time elapsed
       2.390057000 seconds user
       0.000000000 seconds sys
```

`task-clock` 2398 ms va `0.993 CPUs utilized`: dastur ~2.4 s davomida deyarli bitta yadroni to'liq band qilgan. Kontekst almashinuvi 33, page fault 60: dastur hisoblash bilan band, tizim bilan kam muloqot qiladi (strace kerak emas). `cycles` va `instructions` esa `<not supported>`: bu Firecracker VM, hypervisor guest'ga hardware performance counter'larini bermaydi. Shuning uchun IPC (instruktsiya/tsikl), cache miss kabi mikroarxitektura ko'rsatkichlarini bu muhitda olib bo'lmaydi, lekin taymerga asoslangan sampling to'liq ishlaydi.

### perf record va perf report

Profil qilinadigan dastur: C'da yozilgan kichik servis modeli, `handle_request` ichida `parse_json`, `compress` (uning ichida `checksum` va `scan`) va `write_log`. Frame pointer saqlangan bo'lishi uchun `gcc -O0 -fno-omit-frame-pointer` bilan qurilgan.

```bash
perf record -F 999 -g -o p2.data ./app
perf report -i p2.data --no-children --stdio -g none --sort symbol
```

```text
    60.24%  [.] scan                             -      -            
    33.86%  [.] checksum                         -      -            
     2.03%  [.] __printf_buffer                  -      -            
     0.83%  [.] _itoa_word                       -      -            
     0.58%  [.] __printf_buffer_write            -      -            
     0.40%  [.] write_log                        -      -            
```

`-F 999` sekundiga 999 namuna, `-g` call chain, `--no-children` esa faqat self vaqtni beradi. Yozuvda 2764 namuna bor edi (2.8 s davomida). Flat ro'yxat bo'yicha ayblanuvchi aniq: `scan` 60%, `checksum` 34%. Lekin `scan` ni kim chaqirayotgani flat ro'yxatda yo'q. `--children` (inclusive) shuni ko'rsatadi:

```bash
perf report -i p2.data --children --stdio -g none --sort symbol
```

```text
    60.38%    60.24%  [.] scan                             -      -        
    51.70%     0.00%  [.] parse_json                       -      -        
    42.69%     0.00%  [.] compress                         -      -        
    34.01%    33.86%  [.] checksum                         -      -        
     5.57%     0.40%  [.] write_log                        -      -        
     5.03%     0.36%  [.] __GI___snprintf                  -      -        
     4.63%     0.36%  [.] __vsnprintf_internal             -      -        
     2.93%     2.03%  [.] __printf_buffer                  -      -        
```

Birinchi ustun `children` (total, ostidagilar bilan), ikkinchisi `self`. `parse_json` self 0.00%, total 51.70%: o'zi vaqt yemaydi, lekin `scan` chaqiruvi orqali yarmini oladi. `compress` total 42.69%: ichida `checksum` (34%) va `scan` (8.7%). Ya'ni `scan` ikki joydan chaqirilgan va uning 60% vaqti ikkita turli yo'lga bo'linadi. Callee tomonidan ko'rish:

```bash
perf report -i p2.data --no-children --stdio -S scan -g caller,0.5,callee --percent-limit 5
```

```text
    60.24%  app      app          
            |
            ---scan
               |          
               |--51.56%--parse_json
               |          handle_request
               |          main
               |          __libc_start_call_main
               |          __libc_start_main@@GLIBC_2.34
               |          _start
               |          
                --8.68%--compress
                          handle_request
                          main
                          __libc_start_call_main
                          __libc_start_main@@GLIBC_2.34
                          _start
```

`scan` ning 60.24% vaqtidan 51.56% `parse_json` orqali, 8.68% `compress` orqali. Optimizatsiya nuqtasi aniq: `parse_json` chaqiradigan `scan` (u yerda 900000 iteratsiya), `compress` ichidagisi esa kichik. Birinchi funksiyani tezlashtirmasdan ikkinchisini tezlashtirish ahamiyatsiz bo'lardi. Flame graph bu daraxtni bir qarashda ko'rsatadi.

### Node.js: perf-basic-prof

```bash
perf record -F 499 -g -o perf.data node --perf-basic-prof hot.js
perf report -i perf.data --no-children --stdio -g none --sort symbol --percent-limit 3
```

```text
    55.84%  [.] JS:*fib /tmp/l108/hot.js:1:13
    36.52%  [.] v8::internal::MaybeHandle<v8::internal::Object> v8::internal::JsonParser<unsigned char>::ParseJsonValue<...
```

`hot.js` ichida rekursiv `fib(24)` va `JSON.parse` aylanib turadi. Hisobotda JS funksiya `JS:*fib` sifatida ko'rinadi: `JS:` prefiksi - JIT kod, `*` - V8'ning optimizatsiya qilingan versiyasi (boshqa tier'larda `^` va boshqa belgilar uchraydi), keyin fayl va qator. Ikkinchi qatorda `JSON.parse` ning ichki C++ funksiyasi turibdi (V8 ning o'zi). Shu tarzda JavaScript, V8 runtime va kernel bitta stack'da ko'rinadi. Node'ning o'z profilini V8 CPU profiler bilan ham olish mumkin (`node --cpu-prof`, `.cpuprofile` faylini DevTools yoki speedscope ochadi), lekin u kernel va native kutubxona qismlarini ko'rsatmaydi. perf ikkalasini birlashtiradi, shuning uchun native bog'liq muammolarda (masalan, OpenSSL, zlib) perf aniqroq.

### Namunalar va xato

Sampling statistik: namunalar kam bo'lsa ulushlar tebranadi. Funksiyaning haqiqiy ulushi p bo'lsa, N ta namunadagi bahoning standart xatosi `sqrt(p(1-p)/N)`. 100 namunada p=0.6 uchun xato ±5 foiz punkt, 10000 namunada ±0.5. Shuning uchun 5 soniyalik, 99 Hz profil (500 namuna) 10% li funksiyani ishonchli ko'rsatadi, lekin 1% li funksiya haqida xulosa chiqarib bo'lmaydi. Tezlik tanlashda `-F 99` (100 emas) odat: davriy ishlarga (100 Hz, 1000 Hz) namuna doim bir fazaga tushmasligi uchun.

### Ruxsat: perf_event_paranoid

`/proc/sys/kernel/perf_event_paranoid` perf'ni kim ishlata olishini belgilaydi (k-perf-security): `-1` cheklovsiz, `0` va undan yuqori qiymatlarda tobora ko'proq cheklov; `2` - oddiy foydalanuvchi faqat user-space o'lchovlarini qila oladi (kernel hujjatiga ko'ra default 2). Bu muhitda qiymat 2, root esa cheklanmagan. Production'da oddiy foydalanuvchiga ruxsat berish uchun `CAP_PERFMON` capability (5.8 dan) ishlatiladi: u `CAP_SYS_ADMIN` dan torroq (86-dars). Konteynerda perf ishlashi uchun capability va seccomp profili ham `perf_event_open` ga ruxsat berishi kerak.

## Misol: namunalardan flame graph daraxti

Asosiy profil (yuqoridagi `app`) folded formatga aylantirilgan: bu yerda kamroq namunali qatorlar (interrupt va `snprintf` ichki qatorlari) o'z ota funksiyasiga birlashtirilgan, jami 2764 namuna saqlangan. Daraxtni yig'amiz va matn ko'rinishida (flame graph'ning 90 daraja burilgani) chop etamiz: ostida namunalar soni, ulush va ulush uzunligiga mos `#`.

```os run
const folded = [
  "app;main;handle_request;parse_json;scan 1429",
  "app;main;handle_request;compress;checksum 940",
  "app;main;handle_request;compress;scan 240",
  "app;main;handle_request;write_log 154",
  "app;main;handle_request;snprintf@plt 1",
];
type Node = { name: string; count: number; kids: Map<string, Node> };
const root: Node = { name: "all", count: 0, kids: new Map() };
for (const line of folded) {
  const i = line.lastIndexOf(" ");
  const n = Number(line.slice(i + 1));
  let cur = root;
  root.count += n;
  for (const f of line.slice(0, i).split(";")) {
    if (!cur.kids.has(f)) cur.kids.set(f, { name: f, count: 0, kids: new Map() });
    cur = cur.kids.get(f)!;
    cur.count += n;
  }
}
const total = root.count;
const lines: string[] = [];
const walk = (node: Node, depth: number) => {
  const pct = (100 * node.count) / total;
  lines.push(`${"  ".repeat(depth)}${node.name} ${node.count} (${pct.toFixed(1)}%) ${"#".repeat(Math.max(1, Math.round(pct / 4)))}`);
  [...node.kids.values()].sort((a, b) => b.count - a.count).forEach((k) => walk(k, depth + 1));
};
walk(root, 0);
console.log(lines.join("\n"));
```

```text
all 2764 (100.0%) #########################
  app 2764 (100.0%) #########################
    main 2764 (100.0%) #########################
      handle_request 2764 (100.0%) #########################
        parse_json 1429 (51.7%) #############
          scan 1429 (51.7%) #############
        compress 1180 (42.7%) ###########
          checksum 940 (34.0%) #########
          scan 240 (8.7%) ##
        write_log 154 (5.6%) #
        snprintf@plt 1 (0.0%) #
```

Daraxtda `handle_request` 100%, uning ikkita yirik shoxi: `parse_json` 51.7% (ichida faqat `scan`) va `compress` 42.7% (ichida `checksum` 34% va `scan` 8.7%). Matn ko'rinishida ham bitta funksiya (`scan`) ikki joyda ko'rinadi: flat hisobot ularni birlashtirib 60% ko'rsatgan edi.

### Namuna soni va aniqlik (model)

Sampling profiler statistik. Modelda dastur vaqtining 60% i `A`, 30% i `B`, 10% i `C` da o'tadi (bu laboratoriya modeli, real profil emas). Namunalar tasodifiy olinadi (`os.prng`), N ni oshirib baholash haqiqiyga qanchalik yaqinlashishini ko'ramiz.

```os run
const rnd = os.prng(42);
const truth: [string, number][] = [["A", 0.6], ["B", 0.3], ["C", 0.1]];
const sample = () => {
  let r = rnd();
  for (const [n, p] of truth) { if (r < p) return n; r -= p; }
  return "C";
};
const rows = [];
for (const N of [10, 100, 1000, 10000]) {
  const c: Record<string, number> = { A: 0, B: 0, C: 0 };
  for (let i = 0; i < N; i++) c[sample()]++;
  rows.push({ N, A: (100 * c.A / N).toFixed(1), B: (100 * c.B / N).toFixed(1), C: (100 * c.C / N).toFixed(1) });
}
os.table(rows);
console.log("haqiqiy: A 60, B 30, C 10 (foiz)");
```

```text
 N     | A    | B    | C
-------+------+------+------
 10    | 50.0 | 50.0 | 0.0
 100   | 62.0 | 29.0 | 9.0
 1000  | 58.3 | 31.7 | 10.0
 10000 | 60.0 | 29.6 | 10.4
haqiqiy: A 60, B 30, C 10 (foiz)
```

10 namunada baho 20 foiz punktgacha chetlashishi mumkin, 10000 namunada esa haqiqiyga deyarli teng. Amalda 99 Hz va 30 soniya (3000 namuna atrofida) ko'p holatda yetarli, katta funksiyalar uchun hatto 5-10 soniya.

### Mashq: self va total

`selfTotal(folded)` funksiyasini yozing: folded stack'lar ro'yxatidan har funksiya uchun `self` va `total` ni hisoblaydi. Starter har frame'ni `total` ga qo'shadi, lekin `self` ni hisoblamaydi, rekursiyani ikki marta sanaydi va tartiblamaydi.

```os run
type Row = { name: string; self: number; total: number };

function selfTotal(folded: string[]): Row[] {
  const acc = new Map<string, Row>();
  const get = (n: string) => acc.get(n) ?? acc.set(n, { name: n, self: 0, total: 0 }).get(n)!;
  for (const line of folded) {
    const i = line.lastIndexOf(" ");
    if (i < 0) continue;
    const count = Number(line.slice(i + 1));
    const frames = line.slice(0, i).split(";");
    // TODO: self - oxirgi frame; total - har noyob frame bir marta (rekursiyada ikki marta qo'shmang)
    for (const f of frames) get(f).total += count;
  }
  return [...acc.values()];
}

const folded = [
  "app;main;handle;parse;scan 1429",
  "app;main;handle;compress;checksum 940",
  "app;main;handle;compress;scan 240",
];
console.log(selfTotal(folded));
```

```os test
const f1 = [
  "app;main;handle;parse;scan 1429",
  "app;main;handle;compress;checksum 940",
  "app;main;handle;compress;scan 240",
];
const f2 = ["node;fib;fib;fib;fib 10", "node;fib;fib 5", "node;parse 5", "", "xato qator"];
const get = (rows: ReturnType<typeof selfTotal>, n: string) => rows.find((r) => r.name === n)!;
check("self faqat oxirgi frame'da: scan 1669, parse 0", () => get(selfTotal(f1), "scan").self === 1669 && get(selfTotal(f1), "parse").self === 0);
check("total: scan 1669, compress 1180, handle 2609", () => get(selfTotal(f1), "scan").total === 1669 && get(selfTotal(f1), "compress").total === 1180 && get(selfTotal(f1), "handle").total === 2609);
check("tartib: total kamayishi (app, main, handle bir xil 2609, nom bo'yicha)", () => selfTotal(f1).slice(0, 3).map((r) => r.name).join() === "app,handle,main");
check("rekursiya: fib total 15, ikki marta sanalmaydi", () => get(selfTotal(f2), "fib").total === 15 && get(selfTotal(f2), "fib").self === 15);
check("bo'sh va sonsiz qatorlar tashlanadi (node total 20)", () => get(selfTotal(f2), "node").total === 20 && selfTotal(f2).every((r) => r.name !== "xato"));
check("root self 0, parse self 5", () => get(selfTotal(f2), "node").self === 0 && get(selfTotal(f2), "parse").self === 5);
```

Starter `self` ni umuman hisoblamaydi va rekursiv funksiyani (`fib;fib;fib;fib`) bir namunada bir necha marta qo'shadi. Tuzatish: oxirgi frame'ga `self` yozing, `total` uchun `new Set(frames)` ishlating va natijani tartiblang.

## Qachon qo'llamaslik kerak

- **Muammo CPU'da emas.** Jarayon uxlab, I/O yoki lock kutayotgan bo'lsa, on-CPU profil bo'sh qoladi: namunalar faqat CPU'da bo'lgan vaqtga tushadi. Bunday holda off-CPU tahlil (nima kutayotgani) kerak: `strace -T` (107-dars), `bpftrace` bilan scheduler tracepoint'lari (109-dars) yoki PSI.
- **Qisqa spike.** 99 Hz profil 50 ms davom etgan spike'ni 5 ta namuna bilan ko'radi: ishonchsiz. Spike paytida yuqori chastotada (`-F 999`) qisqa yozuv oling yoki tracing ishlating.
- **Frame pointer yo'q kod.** Distributiv paketlari ko'pincha frame pointer'siz kompilyatsiya qilingan, `-g` zanjiri uziladi va stack'lar qisqa (`[unknown]`) chiqadi. Chora: `--call-graph dwarf` (qimmatroq), paketni frame pointer bilan qayta qurish yoki flat profil bilan cheklanish.
- **Mikroarxitektura savollari VM'da.** Cache miss, branch misprediction, IPC haqida savol bo'lsa va hypervisor PMU bermasa, perf bu raqamlarni bermaydi (yuqorida `<not supported>`). Bare metal yoki PMU ulangan instance kerak.
- **Flame graph = sabab emas.** Keng blok "qayerda" ekanini aytadi, "nega" ni emas: ortiqcha chaqiruv, noto'g'ri algoritm yoki yuk oshishi bo'lishi mumkin. Rasm o'qigach, kodni o'qish va o'lchovni takrorlash kerak.
- **Nisbiy ulushni mutlaq deb o'qish.** Ikki flame graph'ni solishtirganda kenglik ulush ekanini unutmang: bir funksiya tezlashsa, qolganlarning ulushi o'sadi. Mutlaq o'zgarish uchun umumiy namunalar soni va yukni ham solishtiring.

## Production'da

- **Tez ro'yxat.** Jarayon uchun: `perf record -F 99 -g -p PID -- sleep 30`, keyin `perf report --no-children --stdio` va `perf script` dan folded stack. Sampling yuki past, ammo disk yozuvi `-g` bilan katta bo'lishi mumkin: `-o /tmp/...` va `perf.data` ni keyin o'chiring.
- **Node.js.** `--perf-basic-prof` flag'i jarayon boshida o'rnatiladi (ishlab turgan jarayonga qo'shib bo'lmaydi); `/tmp/perf-<pid>.map` fayli jarayon bilan o'sib boradi, yozuvdan keyin o'chirib turing yoki `--perf-basic-prof-path` bilan boshqa katalogni bering. Flag jarayon boshida o'rnatiladi, shuning uchun uni muammo paytida yoqish uchun jarayonni qayta ishga tushirish (yoki alohida replika ajratish) kerak bo'ladi.
- **Konteyner.** perf host'dagi PID'ni ko'radi: `perf record -p <host pid>`; symbol'lar konteyner fayl tizimida bo'lgani uchun `perf report` host'da noto'g'ri nom berishi mumkin (map faylini konteyner'dan nusxalash kerak). Pod ichida ishlatish uchun `CAP_PERFMON` va seccomp ruxsati kerak.
- **Doimiy profiling.** Parca, Pyroscope va shunga o'xshash tizimlar eBPF yoki perf namunalarini past chastotada doimiy yig'adi va deploylar orasida solishtirish imkonini beradi: regressiyani qidirish oson bo'ladi.
- **Differential flame graph.** Deploydan oldingi va keyingi profillar farqi (Gregg'ning `difffolded.pl`) qaysi funksiyalar kengayganini ranglar bilan ko'rsatadi.
- **O'lchovdan keyin.** Optimizatsiyadan oldin va keyin bir xil yuk bilan qayta profil oling va yuk sozlamasini yozib qo'ying: aks holda yaxshilanish o'lchovga kirmaydi.

## Xulosa

- `perf stat` sanaydi (counting), `perf record` namuna oladi (sampling); namuna ulushi CPU vaqti ulushiga statistik mos keladi, shuning uchun namunalar soni aniqlikni belgilaydi.
- `-g` call chain yig'adi; frame pointer arzon, DWARF qimmat. Node.js uchun `--perf-basic-prof` JIT funksiyalarini nom bilan ko'rsatadi.
- Self (o'z kodi) va children (ostidagilar bilan) ni ajrating: `parse_json` self 0%, total 51.7% bo'lsa ham u tor bo'g'inga yo'l. Flame graph shu daraxtni ko'rsatadi: kenglik ulush, x o'qi vaqt emas.
- Bu Firecracker VM'da `cycles` va `instructions` `<not supported>`, lekin taymer asosidagi `task-clock` sampling ishlaydi: flame graph olish mumkin, mikroarxitektura raqamlari yo'q.
- perf ruxsati `perf_event_paranoid` va `CAP_PERFMON` bilan boshqariladi; konteynerda seccomp ham ruxsat berishi kerak.
- On-CPU profil faqat CPU'da bo'lgan vaqtni ko'radi: kutish muammolari uchun off-CPU yondashuv va tracing (keyingi dars) kerak.
