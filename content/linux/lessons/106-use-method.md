---
n: 106
slug: use-method
title: "Metodologiya: USE method va birinchi 60 soniya"
summary: "Production'da \"servis sekin\" degan shikoyatga qanday asboblar tartibi bilan yondashish kerak: har resurs (CPU, xotira, disk, tarmoq) uchun utilization, saturation va errors'ni tekshiradigan USE method va Netflix'ning 60 soniyalik o'nta buyruqli ro'yxati. Haqiqiy vmstat, mpstat, pidstat, iostat va PSI chiqishlari stress-ng va fio yuklamasi ostida olinadi: CPU saturation (run queue yadrolar sonidan katta, pidstat'da %wait) va disk saturation (aqu-sz) ajratib ko'rsatiladi. Laboratoriyada scheduler modeli band lekin to'yinmagan va to'yingan holatni, vmstat matnini parse qilish esa USE hukmini chiqarishni ko'rsatadi."
duration: 55
sources:
  - id: use-method
    note: "Method ta'rifi: resurslar ro'yxati, har biri uchun utilization, saturation va errors; resurs bo'yicha tekshiruv ro'yxati"
  - id: netflix-60s
    note: "O'nta buyruq: uptime, dmesg, vmstat, mpstat, pidstat, iostat, free, sar -n DEV, sar -n TCP, top va ularning tartibi"
  - id: gregg-sysperf
    note: "Metodologiyalar bobi: USE, workload characterization, drill-down; tool-based yondashuvdagi streetlight anti-metod"
quiz:
  - q: "`vmstat 1` ning 4 yadroli serverdagi chiqishida `r` ustuni bir necha soniya 9, `us+sy` 99-100, `id` 0. Bu CPU uchun qaysi xulosa to'g'ri?"
    options:
      - "CPU utilization 100% va saturation bor: bajarilishga tayyor 9 ta thread 4 yadroga navbat kutmoqda"
      - "Faqat utilization yuqori, saturation yo'q, chunki `r` yadro sonidan emas, RAM hajmidan hisoblanadi"
      - "Server normal ishlayapti: 100% foydalanish har doim yaxshi belgi"
      - "Muammo xotirada: `r` ustuni swap'ga yozilayotgan jarayonlar sonini bildiradi"
    answer: 0
    explain: "`r` run queue: hozir CPU'da ishlayotgan va navbat kutayotgan bajarilishga tayyor thread'lar. Uning yadro sonidan (4) doimiy katta bo'lishi saturation. `r` RAM hajmidan hisoblanmaydi; 100% foydalanish o'z-o'zidan yaxshi belgi emas, chunki utilization va saturation boshqa-boshqa narsa; swap faolligini esa `r` emas, `si/so` ustunlari ko'rsatadi."
  - q: "`iostat -xz 1` da NVMe-ga o'xshash disk uchun `%util` 87, `aqu-sz` esa 18. Qurilma parallel navbatlarni qo'llaydi va `r_await/w_await` 0.1 ms atrofida. Qaysi gap to'g'ri?"
    options:
      - "Disk to'yingan: `%util` 100% ga yaqin, demak u yangi so'rovlarni qabul qilolmaydi"
      - "`%util` bu yerda to'yinishni isbotlamaydi: `aqu-sz` va `await` o'sishiga qarang"
      - "`aqu-sz` faqat HDD navbati uchun hisoblanadi, NVMe'da bu ustunni e'tiborsiz qoldiring"
      - "`await` 0.1 ms ekan, disk to'liq bo'sh: `%util` va `aqu-sz` o'lchov xatosidir"
    answer: 1
    explain: "`%util` faqat \"vaqtning qancha qismida kamida bitta so'rov bor edi\" ni o'lchaydi. Parallel ishlay oladigan qurilma 100% band deb ko'rinsa ham yana ko'p so'rov qabul qiladi. Saturation uchun navbat uzunligi (`aqu-sz`) va kutish (`await`) o'sishi muhim. `%util` 100% ga yaqinligidan to'yinish chiqarish HDD modelini hamma qurilmaga ko'chiradi; `aqu-sz` NVMe'da ham ma'noli; `await` past bo'lishi esa qurilma butunlay bo'sh degani emas."
  - q: "Node.js servisining `top`'da CPU'si 100%, lekin `mpstat -P ALL` da umumiy `all` qatori 25% idle emas, 75% idle ko'rsatadi. Nega va qaysi USE xulosasi to'g'ri?"
    options:
      - "mpstat adashadi: u thread'larni sanamaydi, shuning uchun `top` ga ishonish kerak"
      - "CPU'da muammo yo'q: o'rtacha 75% idle bo'lsa, servisga yadro yetarli bo'ladi"
      - "Event loop bitta yadroni to'ldirgan: o'rtacha past bo'lsa ham u yadro to'yingan"
      - "Hyper-threading effekti: juft yadrolar ikki marta sanaladi, e'tibor kerak emas"
    answer: 2
    explain: "Node.js event loop bitta thread'da ishlaydi, shuning uchun u ko'pi bilan bitta yadroni to'ldiradi. Umumiy o'rtacha 75% idle chiqadi, o'sha bitta yadro esa 100% band. Shuning uchun USE'da CPU'ni per-CPU (`mpstat -P ALL`) ko'rish kerak. Faqat o'rtacha raqamga yoki faqat `top` ga tayanish xulosani buzadi, hyper-threading bilan izohlashga esa asos yo'q."
  - q: "`uptime` da load average 8.2, server 4 yadroli, `vmstat` da `r` 1, `b` 0, CPU 90% idle. Bu qanday bo'lishi mumkin?"
    options:
      - "Bu mumkin emas: load average CPU navbatidagi thread'larni sanaydi, `r` bilan teng bo'ladi"
      - "Load average yadro soniga bo'linmaydi, shuning uchun u doim 2 baravar katta chiqadi"
      - "`vmstat` bir lahzalik bo'lgani uchun xato, haqiqiy CPU navbatini `uptime` ko'rsatadi"
      - "Load'ga D holatdagilar ham kiradi: ko'p jarayon I/O kutayotgan bo'lishi mumkin"
    answer: 3
    explain: "Linux'da load average bajarilishga tayyor jarayonlarga qo'shimcha ravishda D (uninterruptible sleep) holatdagilarni ham sanaydi. Past `r` va idle CPU bilan baland load odatda I/O (yoki lock) kutayotgan jarayonlar degani; `vmstat` dagi `b`, `iostat`, `/proc/pressure/io` bilan tasdiqlanadi. Load'ni faqat CPU o'lchovi deb bilish bu xususiyatni hisobga olmaydi."
  - q: "Nega USE method'ni \"avval top'ni oching\" kabi odatiy yondashuvdan afzal deb hisoblaydilar?"
    options:
      - "U eBPF kabi yangi asboblarga tayanadi, shuning uchun eski `top` dan aniqroq"
      - "U so'rov latency'sini to'g'ridan-to'g'ri o'lchaydi, odatiy asboblar esa o'lchamaydi"
      - "U checklist bo'lgani uchun muammoning ildiz sababini albatta topib beradi"
      - "U har resursni tizimli tekshiradi, tanish asbobga yopishib qolishdan saqlaydi"
    answer: 3
    explain: "USE yo'nalish beradi: hamma resurs uchun utilization, saturation, errors tekshirilgach tor bo'g'in aniq bo'ladi yoki resurs muammosi yo'qligi ma'lum bo'ladi. U ildiz sababni kafolatlamaydi (keyingi qadam profiling), ma'lum asbobni talab qilmaydi va latency'ni o'zi o'lchamaydi."
  - q: "`dmesg` oxiri bo'sh, CPU, xotira, disk va tarmoq uchun utilization va saturation past, lekin so'rovlar baribir 2 soniya oladi. USE bo'yicha keyingi qadam?"
    options:
      - "Serverga ko'proq yadro va RAM qo'shib, latency o'zgarishini kuzatish"
      - "`vm.swappiness` ni 1 qilib, xotira yashirin bosimini yo'qotib ko'rish"
      - "Pool, lock, fd limiti va tashqi servislarni tekshirib, profiling qilish"
      - "Muammo yo'q deb yopish: resurslar sog'lom, demak o'lchov xato ko'rsatgan"
    answer: 2
    explain: "USE'ning kuchi resurs bo'yicha yo'q deb ayta olishda. Apparat resurslari toza bo'lsa, tor bo'g'in dasturiy navbatda (connection pool, thread pool, lock, file descriptor limiti) yoki tashqi servisda bo'lishi mumkin, keyin syscall va profiling darajasiga tushiladi (strace, perf, bpftrace). Yadro qo'shish yoki swappiness'ni o'zgartirish ma'lumotsiz qaror, muammo yo'q deyish esa foydalanuvchi shikoyatini e'tiborsiz qoldiradi."
  - q: "`pidstat 1` da bir nechta jarayon uchun `%CPU` 35-45, lekin `%wait` 55-68. Nima bo'layotganini eng aniq ko'rsatadigan izoh?"
    options:
      - "Jarayonlar disk I/O'ni kutyapti: `%wait` bu yerda iowait ulushini bildiradi"
      - "CPU saturation: jarayonlar tayyor, lekin bo'sh yadroni runqueue'da kutyapti"
      - "Jarayonlar tarmoq javobini kutyapti: `%wait` socket'dagi kutish ulushidir"
      - "`%wait` ota jarayonning bolalarini `wait()` bilan kutgan vaqt ulushini beradi"
    answer: 1
    explain: "`pidstat -u` dagi `%wait` jarayon CPU'ni olishni kutgan vaqt ulushi (runqueue'dagi kutish). Jarayon boshiga `%CPU` 40 va `%wait` 60 bo'lsa, ular yadro bo'sh bo'lganda 100% ishlay olardi: aniq CPU saturation. Disk yoki tarmoq kutishi `%wait` emas, uyqu (S yoki D holat) sifatida ko'rinadi."
task:
  title: "vmstat chiqishidan USE hukmi"
  prompt: |
    `parseVmstat(text, ncpu)` funksiyasini yozing. `text` - `vmstat 1 N` ning to'liq chiqishi (birinchi qator guruh sarlavhasi, ikkinchisi ustun nomlari, keyin ma'lumot qatorlari). Funksiya har ma'lumot qatori uchun `{ runq, util, saturated, swapping }` qaytaradi.

    Qoidalar:

    1. `vmstat` ning birinchi ma'lumot qatori boot'dan beri o'rtacha qiymatlarni beradi, uni natijaga **kiritmang**.
    2. `runq` - `r` ustuni; `util` - `us + sy`.
    3. `saturated` - `r` yadrolar sonidan (`ncpu`) qat'iy katta bo'lsa `true`.
    4. `swapping` - `si + so` noldan katta bo'lsa `true`.
    5. Ustunlarni o'rni bo'yicha emas, sarlavhadagi nom bo'yicha toping (`gu` kabi ustunlar kernel versiyasiga qarab bo'lishi ham, bo'lmasligi ham mumkin).

    Tekshiruv: sinov matnlari (shu jumladan boshqa ustun to'plami va swap bilan) bo'yicha qatorlar soni, `util`, `saturated` va `swapping` qiymatlari solishtiriladi.
  lang: ts
  starter: |
    type Row = { runq: number; util: number; saturated: boolean; swapping: boolean };

    function parseVmstat(text: string, ncpu: number): Row[] {
      const lines = text.trim().split("\n");
      const cols = lines[1].trim().split(/\s+/);
      const rows = lines.slice(2);
      // TODO: birinchi (boot'dan beri) qatorni tashlang, saturated va swapping'ni hisoblang.
      return rows.map((l) => {
        const v = l.trim().split(/\s+/).map(Number);
        const get = (name: string) => v[cols.indexOf(name)];
        return { runq: get("r"), util: get("us") + get("sy"), saturated: false, swapping: false };
      });
    }

    const sample = [
      "procs -----------memory---------- ---swap-- -----io---- -system-- -------cpu-------",
      " r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu",
      "12  0      0 13110916  90932 1752340    0    0   478  1608 1120    4  3  1 96  0  0  0",
      " 8  0      0 13104284  90928 1734380    0    0 16548  1280 1985 5644 94  6  0  0  1  0",
      " 9  0      0 13100236  91060 1734580    0    0   372    12 1648 2539 97  3  0  0  1  0",
    ].join("\n");
    console.log(parseVmstat(sample, 4));
  solution: |
    type Row = { runq: number; util: number; saturated: boolean; swapping: boolean };

    function parseVmstat(text: string, ncpu: number): Row[] {
      const lines = text.trim().split("\n");
      const cols = lines[1].trim().split(/\s+/);
      const rows = lines.slice(3); // lines[2] boot'dan beri o'rtacha qator
      return rows.map((l) => {
        const v = l.trim().split(/\s+/).map(Number);
        const get = (name: string) => v[cols.indexOf(name)];
        return {
          runq: get("r"),
          util: get("us") + get("sy"),
          saturated: get("r") > ncpu,
          swapping: get("si") + get("so") > 0,
        };
      });
    }

    const sample = [
      "procs -----------memory---------- ---swap-- -----io---- -system-- -------cpu-------",
      " r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu",
      "12  0      0 13110916  90932 1752340    0    0   478  1608 1120    4  3  1 96  0  0  0",
      " 8  0      0 13104284  90928 1734380    0    0 16548  1280 1985 5644 94  6  0  0  1  0",
      " 9  0      0 13100236  91060 1734580    0    0   372    12 1648 2539 97  3  0  0  1  0",
    ].join("\n");
    console.log(parseVmstat(sample, 4));
  solutionNotes: |
    - Ma'lumot qatorlari `lines[2]` dan boshlanadi, lekin birinchisi boot'dan beri o'rtacha, shuning uchun `lines.slice(3)` olinadi. Aks holda "hozir" holati o'rniga butun uptime o'rtachasi aralashadi.
    - Ustun indeksi sarlavhadagi nom bo'yicha (`cols.indexOf`) topiladi: `gu` yoki `st` bo'lmagan eski `vmstat` formatida ham ishlaydi.
    - CPU saturation sharti `r > ncpu` (qat'iy): `r` yadro soniga teng bo'lsa har thread yadro oladi, navbat yo'q.
    - Swap faolligi `si + so` bilan o'lchanadi (sahifa/s). Faqat `swpd` (ishlatilgan swap) saturation emas, o'tmishdan qolgan bo'lishi mumkin.
  checklist:
    - "Birinchi ma'lumot qatori (boot'dan beri) natijadan chiqarib tashlandi"
    - "`util` = `us + sy`, ustun nomi bo'yicha topiladi"
    - "`saturated` sharti `r > ncpu` (teng bo'lganda false)"
    - "`swapping` sharti `si + so > 0`"
---

## Muammo

Dushanba ertalab xabar keladi: "API sekin". Siz serverga SSH qilasiz va nima qilasiz? Ko'pchilik `top`'ni ochadi, eng yuqoridagi jarayonga qaraydi, keyin `htop`, keyin log, keyin tasodifiy `sysctl`. Har asbob o'z hikoyasini aytadi: `top`da `node` 100%, `free -m` da xotira "to'la" ko'rinadi (page cache hisobiga, 49-darsda tushuntirilgan), `iostat` da nimadir band. Qaysi biri sababchi, qaysi biri fon shovqini ekanini bilmasdan, vaqt ketadi va tanish asbob ko'rsatgan narsani tuzatishga o'tasiz. Brendan Gregg buni "streetlight anti-metod" deydi: yo'qotilgan kalitni qorong'ida emas, chiroq ostida qidirish, chunki u yerda yorug'.

Ikkinchi muammo: "sekin" belgisi o'zi bir necha butunlay boshqa holatni yashiradi. CPU yetishmayotgan, disk navbati to'lgan, xotira bosimi ostida kernel sahifalarni tashlayotgan, tarmoq buferi to'lgan yoki ilova ichida connection pool tugagan bo'lishi mumkin. Har biri alohida asbob va alohida tuzatishni talab qiladi. Tizimli yondashuvsiz siz yo ko'p narsani tekshirib vaqt yo'qotasiz, yo muhim narsani o'tkazib yuborasiz.

Bu darsda ikkita vosita: har resurs uchun uchta savol beradigan USE method va avvalo tekshiriladigan o'nta buyruqdan iborat "birinchi 60 soniya" ro'yxati. Ikkalasi ham taxmin qilishni kamaytiradi va keyingi darslardagi chuqur asboblarga (strace, perf, bpftrace) qayerdan tushishni ko'rsatadi.

## Asosiy g'oya

### USE method

USE method'ning qoidasi bitta jumla: **har bir resurs uchun utilization, saturation va errors'ni tekshiring.** Resurs deganda ish bajarishga qodir jismoniy komponent tushuniladi: CPU, xotira, disk (storage I/O), tarmoq interfeysi, shuningdek bog'lovchi yo'llar (CPU interconnect, bus). Har resurs uchun:

- **Utilization** - resurs band bo'lgan vaqt ulushi (yoki sig'imning foydalanilgan qismi). CPU 70% band, disk vaqtining 90% i band, xotiraning 85% i ishlatilgan.
- **Saturation** - resurs qo'shimcha ishni qabul qila olmasdan, ish navbatda turishi darajasi. CPU'da run queue, diskda navbat uzunligi, xotirada swap yoki reclaim, tarmoqda to'lgan buferlar.
- **Errors** - xato hodisalari soni: disk xatolari, paket tashlanishi, ECC xatolari, kernel logidagi ogohlantirishlar.

Nega aynan shu uchtasi? Utilization yuqori bo'lsa ham resurs hali muammo emas: 80% band CPU hali javob bera oladi. Muammo saturation boshlanganda paydo bo'ladi, chunki navbat latency'ni to'g'ridan-to'g'ri oshiradi. Errors esa ko'pincha eng arzon va eng tez topiladigan sabab, chunki ular bo'lmasa qolgan metrikalar ma'nosiz bo'lishi mumkin, lekin odatda e'tiborsiz qolib ketadi. Metod resurslar ro'yxatidan o'tadi, shuning uchun "bu resurs bilan muammo yo'q" degan xulosa ham natija bo'ladi va qidiruv maydonini toraytiradi.

| Resurs | Utilization | Saturation | Errors |
|---|---|---|---|
| CPU | `mpstat -P ALL` (`%usr+%sys`), `vmstat` (`us+sy`) | `vmstat` `r` > yadrolar soni, `pidstat` `%wait`, `/proc/pressure/cpu` | `dmesg` (MCE, throttling), `perf stat` ba'zi hodisalar |
| Xotira | `free -m`, `/proc/meminfo` (`MemAvailable`) | `vmstat` `si/so`, `/proc/pressure/memory`, `sar -B` page scan | `dmesg` OOM, `memory.events` |
| Disk I/O | `iostat -x` `%util` (ehtiyot bilan) | `iostat -x` `aqu-sz`, `await`; `/proc/pressure/io` | `dmesg` I/O error, `smartctl` |
| Tarmoq | `sar -n DEV` `rxkB/s` va `txkB/s` interfeys tezligiga nisbatan | `ss -s`, TCP backlog (`nstat`), qdisc `drops` | `ip -s link` (errors, dropped), `sar -n EDEV` |
| Dastur resurslari | fd soni / `RLIMIT_NOFILE`, thread soni | pool navbati, event loop lag | `EMFILE`, `EAGAIN` log'larda |

Oxirgi qator jismoniy resurs emas, lekin xuddi shu uchlik unga ham tatbiq etiladi: file descriptor limiti (26-dars) 1024 ning 1020 tasi band bo'lsa utilization 99%, yangi `accept` rad etilsa saturation, `EMFILE` esa error.

### Birinchi 60 soniya

Netflix muhandislari xuddi shu metodni amaliy ro'yxatga aylantirgan: serverga kirgach, bir daqiqa ichida o'nta oddiy buyruq ishga tushiriladi. Ular qimmat emas, har qanday distributivda bor (`sysstat` paketi bundan mustasno) va birgalikda deyarli har resursning USE jadvalini to'ldiradi.

| # | Buyruq | USE uchun nima beradi |
|---|---|---|
| 1 | `uptime` | load average 1, 5, 15 daqiqa: umumiy trend |
| 2 | `dmesg -T \| tail` | errors: OOM, I/O xato, TCP drop |
| 3 | `vmstat 1` | `r` (CPU saturation), `si/so` (swap), `us sy id wa st` |
| 4 | `mpstat -P ALL 1` | per-CPU utilization: bitta yadro band bo'lib qolganmi |
| 5 | `pidstat 1` | qaysi jarayon CPU yeyapti, `%wait` |
| 6 | `iostat -xz 1` | disk utilization, `await`, `aqu-sz` |
| 7 | `free -m` | xotira va `available` |
| 8 | `sar -n DEV 1` | tarmoq throughput, `%ifutil` |
| 9 | `sar -n TCP,ETCP 1` | TCP ulanish va retransmit tezligi |
| 10 | `top` | umumiy ko'rinish: yuqoridagilarni tasdiqlash |

Tartib ham ma'noga ega: avval eng arzon va eng keng ko'rinish (load, kernel xabarlari), keyin resurslar bo'yicha chuqurlashish. Maqsad muammoni hal qilish emas, bir daqiqada qidiruv yo'nalishini aniqlash: qaysi resurs saturated, qaysi toza.

```mermaid
flowchart TD
    A["Shikoyat: servis sekin"] --> B["dmesg, uptime: errors va trend"]
    B --> C{"Resurs tanlang"}
    C --> D["CPU: mpstat, vmstat r, pidstat %wait"]
    C --> E["Xotira: free, vmstat si/so, PSI memory"]
    C --> F["Disk: iostat aqu-sz, await, PSI io"]
    C --> G["Tarmoq: sar -n DEV, ss -s, ip -s link"]
    D --> H{"Saturation yoki errors bormi?"}
    E --> H
    F --> H
    G --> H
    H -->|"ha"| I["Chuqurlashish: perf, strace, bpftrace"]
    H -->|"hammasi toza"| J["Dastur resurslari va tashqi bog'liqliklar"]
```

## Chuqurroq: o'qishdagi tuzoqlar

### Load average nima o'lchaydi

34-darsda ko'rilganidek, Linux load average bajarilishga tayyor (R) jarayonlar sonini va uninterruptible sleep (D) holatdagilarni ham hisobga oladi, eksponensial tekislangan 1, 5 va 15 daqiqalik qiymatlar bilan. Shuning uchun 4 yadroli mashinada 8 load CPU saturation (8 tayyor thread) ham, 8 jarayon diskni kutayotgani ham bo'lishi mumkin. Farqni `vmstat` ajratadi: `r` tayyorlar, `b` uninterruptible uyquda bloklanganlar. Load 8, `r` 1 va `b` 7 bo'lsa muammo CPU'da emas, I/O'da. Load'ni yadrolar soniga bo'lib o'qish ham odat bo'lgan, lekin bu to'g'ri belgi emas: faqat trend (1 daqiqalik 5 va 15 daqiqalikdan katta yoki kichik) haqida aytadi.

### Utilization o'rtachasi va per-CPU

O'rtacha utilization noldan 100% gacha o'lchanadi, lekin tizim bitta yoki ikkita thread bilan cheklangan bo'lsa u yolg'on xotirjamlik beradi. Node.js'ning event loop'i bitta thread'da ishlaydi, shuning uchun 4 yadroli serverda bitta jarayon ko'pi bilan `all` bo'yicha 25% beradi. `mpstat -P ALL 1` esa bitta yadro 100% ekanini ko'rsatadi. Xuddi shu sabab bilan `top`'da `%CPU` ni 100 dan oshgan jarayonlar ko'p thread'li bo'ladi (jarayon yadrolar yig'indisi bo'yicha sanaladi).

### Disk: %util va aqu-sz

`iostat -x` dagi `%util` qurilma kamida bitta so'rov bilan band bo'lgan vaqt ulushi. Bitta so'rovni bajaruvchi eski HDD uchun bu saturation ko'rsatkichi edi. NVMe va virtio kabi qurilmalar yuzlab so'rovni parallel bajaradi, shuning uchun `%util` 90% bo'lsa ham u hali ko'proq ishni qabul qiladi. Haqiqiy saturation belgisi navbat: `aqu-sz` (o'rtacha navbat uzunligi) va `r_await` / `w_await` (so'rovning kutishi va bajarilishi bilan birga vaqti) ning yukka mutanosib bo'lmagan o'sishi. 81-darsda `await` va PSI chuqurroq ko'riladi.

### PSI: saturation'ning to'g'ridan-to'g'ri o'lchovi

Pressure Stall Information (`/proc/pressure/cpu`, `memory`, `io`) USE'dagi saturation'ni kernel darajasida o'lchaydi: `some` qatori kamida bitta vazifa resursni kutgan vaqt ulushi, `full` qatori hamma nol bo'lmagan vazifalar bir vaqtda kutgan ulushi. `avg10`, `avg60`, `avg300` oxirgi 10, 60 va 300 soniya bo'yicha foiz. Tizim darajasida CPU uchun `full` aniqlanmagan, shuning uchun noldir. PSI'ning afzalligi: u "yadro soniga nisbatan run queue" kabi hisob-kitobsiz va qurilma modeliga bog'liq bo'lmagan holda "resurs uchun ish kutmoqda" haqiqatini beradi.

### Errors: eng arzon tekshiruv

`dmesg -T | tail` (110-darsda chuqurroq) OOM kill, disk xatolari, TCP SYN flood xabarlari, CPU throttling va filesystem remount'larini ko'rsatadi. Bu bitta buyruq ko'p soatlik qidiruvni qisqartiradi, shuning uchun ro'yxatda ikkinchi o'rinda. Tarmoqda `ip -s link` `errors` va `dropped` ustunlari, `sar -n EDEV` esa xatolar tezligini beradi.

## Misol: yuk ostidagi real o'lchovlar

Bu muhit 4 yadroli, shuning uchun yadrolar sonidan ko'p CPU-bound jarayon ishga tushirsak, CPU saturation real ko'rinadi. Avval tinch holat: `vmstat 1` ning birinchi qatori boot'dan beri o'rtacha, keyingilari "hozir".

```bash
vmstat 1 4
```

```text
procs -----------memory---------- ---swap-- -----io---- -system-- -------cpu-------
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu
 1  0      0 13586392  90872 1333208    0    0   479  1611 1113    4  3  1 96  0  0  0
 0  0      0 13590568  90880 1333632    0    0    24   956 2390 2646 13  3 84  0  0  0
 1  0      0 13559536  90892 1334660    0    0  1100   396 2925 3981 29  6 64  0  0  0
 2  0      0 13580324  90892 1334912    0    0    32    32 2443 3227 19  5 76  0  0  0
```

Birinchi qatorda `id 96`, keyingilarida `id 64-84`: `r` 0-2, CPU saturated emas. Endi `stress-ng --cpu 8 --timeout 9s` bilan 4 yadroga 8 ta band jarayon beramiz va xuddi shu asboblarni ishga tushiramiz.

```bash
stress-ng --cpu 8 --timeout 9s &
sleep 3; vmstat 1 4
```

```text
procs -----------memory---------- ---swap-- -----io---- -system-- -------cpu-------
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu
12  0      0 13110916  90932 1752340    0    0   478  1608 1120    4  3  1 96  0  0  0
 8  0      0 13104284  90928 1734380    0    0 16548  1280 1985 5644 94  6  0  0  1  0
 9  0      0 13100236  91060 1734580    0    0   372    12 1648 2539 97  3  0  0  1  0
 9  0      0 13100184  91060 1734676    0    0   156   268 1762 2366 98  1  0  0  0  0
```

`us + sy` 98-100, `id` 0, `r` 8-9 (yadro soni 4 dan ikki baravar ko'p): utilization to'liq va saturation bor. Bu holat uchun `mpstat` va PSI ham xuddi shu rasmni tasdiqlaydi, `pidstat` esa har jarayon uchun navbatda kutish vaqtini ko'rsatadi:

```bash
mpstat 1 1 | tail -2
cat /proc/pressure/cpu
pidstat -u 1 1 | grep stress-ng-cpu
```

```text
Average:     all   94.51    0.00    4.49    0.00    0.00    0.00    0.50    0.00    0.00    0.50
some avg10=33.42 avg60=9.20 avg300=2.51 total=16198318
full avg10=0.00 avg60=0.00 avg300=0.00 total=0
17:47:06        0     22458   39.00    0.00    0.00   62.00   39.00     0  stress-ng-cpu
17:47:06        0     22459   35.00    0.00    0.00   65.00   35.00     2  stress-ng-cpu
17:47:06        0     22460   36.00    0.00    0.00   66.00   36.00     3  stress-ng-cpu
17:47:06        0     22461   40.00    0.00    0.00   61.00   40.00     2  stress-ng-cpu
```

Har `stress-ng-cpu` jarayoni vaqtining 35-40% ini CPU'da (`%CPU`), 61-66% ini navbatda (`%wait`) o'tkazgan. Ular faqat 4 yadro 8 jarayon orasida bo'lingani uchun to'liq tezlikda ishlay olmaydi. PSI `some avg10=33.42`: oxirgi 10 soniyaning 33% ida kamida bitta vazifa CPU kutgan (yuk ishga tushganiga bir necha soniya bo'lgani uchun `avg60` hali kichik). `full` nol: bu CPU uchun tizim darajasida aniqlanmaydi.

Disk uchun xuddi shu: `fio` bilan chuqur navbatli tasodifiy yozuv beramiz.

```bash
fio --name=l106 --filename=/tmp/l106/f --size=256m --rw=randwrite --bs=4k \
    --iodepth=32 --ioengine=libaio --direct=1 --runtime=7 --time_based &
sleep 2; iostat -xz -d vda 1 3
```

```text
Device            r/s     rkB/s   rrqm/s  %rrqm r_await rareq-sz     w/s     wkB/s   wrqm/s  %wrqm w_await wareq-sz     d/s     dkB/s   drqm/s  %drqm d_await dareq-sz     f/s f_await  aqu-sz  %util
vda             12.76    367.84     5.19  28.90    0.22    28.83  132.17   2069.29    87.16  39.74    0.21    15.66    2.58     67.46     0.00   0.00    0.19    26.14    0.00    0.00    0.03   0.45
vda              4.00    160.00    30.00  88.24    0.25    40.00 188688.00 754756.00     0.00   0.00    0.07     4.00    6.00     28.00     0.00   0.00    0.17     4.67    0.00    0.00   13.81  86.40
vda              0.00      0.00     0.00   0.00    0.00     0.00 213361.00 853448.00     0.00   0.00    0.09     4.00    5.00     24.00     0.00   0.00    0.20     4.80    0.00    0.00   18.40  87.60
```

Birinchi qator boot'dan beri o'rtacha (`%util 0.45`). Yuk ostida `w/s` 188-213 ming, `%util` 86-88%, `aqu-sz` 14-18, lekin `w_await` atigi 0.07-0.09 ms. Disk 87% band, navbat 18 ta so'rov, kutish esa o'sib ketmagan: virtio qurilma ko'p so'rovni parallel bajaryapti. HDD'dagi qoida ("`%util` 87% = deyarli saturated") bu yerda to'g'ri emas. Qurilma yana yukni ko'tara olishi mumkin, `await` o'sishi boshlansagina saturation haqiqiy. Shu sabab USE'da `%util` ni utilization deb, `aqu-sz`/`await` o'sishini saturation deb alohida o'qiymiz.

### Laboratoriya: band, lekin to'yinmagan va to'yingan

Scheduler modeli bu farqni ko'rsatadi: 4 yadroda 4 ta CPU-bound task (har biri 200 ms) bilan 8 ta task. Birinchi holat utilization 100%, saturation yo'q, ikkinchisida ham 100%, lekin har task kutadi.

```os run
const mk = (n: number) => Array.from({ length: n }, (_, i) => ({ name: "w" + i, arrival: 0, burst: 200 }));
for (const n of [4, 8]) {
  const res = os.sched.run(mk(n), "cfs", { cpus: 4 });
  const w = res.avg("wait");
  console.log(`${n} ta task, 4 yadro: utilization ${JSON.stringify(res.utilization())}, o'rtacha wait ${w} ms`);
}
```

```text
4 ta task, 4 yadro: utilization [1,1,1,1], o'rtacha wait 0 ms
8 ta task, 4 yadro: utilization [1,1,1,1], o'rtacha wait 199.75 ms
```

Ikkala holatda ham CPU band, lekin 8 task bo'lganda har task o'rtacha navbat kutadi: bu `pidstat` dagi `%wait` va `vmstat` dagi `r > ncpu` ning modeldagi ko'rinishi. Utilization yolg'iz holda saturation haqida hech narsa aytmaydi.

Endi real `vmstat` matnini o'qib, har qator uchun USE hukmini chiqaradigan kod yozamiz. Qoida soddaligi uchun: `saturated = r > ncpu`, `swapping = si + so > 0`.

```os run
const text = [
  "procs -----------memory---------- ---swap-- -----io---- -system-- -------cpu-------",
  " r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu",
  "12  0      0 13110916  90932 1752340    0    0   478  1608 1120    4  3  1 96  0  0  0",
  " 8  0      0 13104284  90928 1734380    0    0 16548  1280 1985 5644 94  6  0  0  1  0",
  " 9  0      0 13100236  91060 1734580    0    0   372    12 1648 2539 97  3  0  0  1  0",
  " 9  0      0 13100184  91060 1734676    0    0   156   268 1762 2366 98  1  0  0  0  0",
].join("\n");
const lines = text.split("\n");
const cols = lines[1].trim().split(/\s+/);
const out = lines.slice(3).map((l, i) => {
  const v = l.trim().split(/\s+/).map(Number);
  const g = (n: string) => v[cols.indexOf(n)];
  return { soniya: i + 1, r: g("r"), util: g("us") + g("sy"), runqOverCpu: g("r") > 4, swap: g("si") + g("so") };
});
os.table(out);
```

```text
 soniya | r | util | runqOverCpu | swap
--------+---+------+-------------+------
 1      | 8 | 100  | true        | 0
 2      | 9 | 100  | true        | 0
 3      | 9 | 99   | true        | 0
```

Jadvalda `lines.slice(3)` bilan birinchi (boot'dan beri) qator tashlangan: u `r 12` bo'lsa ham "hozir" holatini ifodalamaydi. Uchala "hozirgi" qatorda `r` 4 dan katta, swap nol: CPU saturation bor, xotira bosimi yo'q.

### Mashq: vmstat chiqishidan USE hukmi

`parseVmstat(text, ncpu)` funksiyasini yozing: birinchi (boot'dan beri) qatorni tashlab, har keyingi qator uchun `runq`, `util`, `saturated`, `swapping` qaytaradi. Starter ustunlarni nom bo'yicha topadi, lekin boot qatorini tashlamaydi va saturation bilan swap'ni hisoblamaydi.

```os run
type Row = { runq: number; util: number; saturated: boolean; swapping: boolean };

function parseVmstat(text: string, ncpu: number): Row[] {
  const lines = text.trim().split("\n");
  const cols = lines[1].trim().split(/\s+/);
  const rows = lines.slice(2);
  // TODO: birinchi (boot'dan beri) qatorni tashlang, saturated va swapping'ni hisoblang.
  return rows.map((l) => {
    const v = l.trim().split(/\s+/).map(Number);
    const get = (name: string) => v[cols.indexOf(name)];
    return { runq: get("r"), util: get("us") + get("sy"), saturated: false, swapping: false };
  });
}

const sample = [
  "procs -----------memory---------- ---swap-- -----io---- -system-- -------cpu-------",
  " r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu",
  "12  0      0 13110916  90932 1752340    0    0   478  1608 1120    4  3  1 96  0  0  0",
  " 8  0      0 13104284  90928 1734380    0    0 16548  1280 1985 5644 94  6  0  0  1  0",
  " 9  0      0 13100236  91060 1734580    0    0   372    12 1648 2539 97  3  0  0  1  0",
].join("\n");
console.log(parseVmstat(sample, 4));
```

```os test
const base = [
  "procs -----------memory---------- ---swap-- -----io---- -system-- -------cpu-------",
  " r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu",
  "12  0      0 13110916  90932 1752340    0    0   478  1608 1120    4  3  1 96  0  0  0",
  " 8  0      0 13104284  90928 1734380    0    0 16548  1280 1985 5644 94  6  0  0  1  0",
  " 9  0      0 13100236  91060 1734580    0    0   372    12 1648 2539 97  3  0  0  1  0",
].join("\n");
const idle = [
  "procs -----------memory---------- ---swap-- -----io---- -system-- -------cpu-------",
  " r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu",
  " 1  0      0 13586392  90872 1333208    0    0   479  1611 1113    4  3  1 96  0  0  0",
  " 0  0      0 13590568  90880 1333632    0    0    24   956 2390 2646 13  3 84  0  0  0",
  " 1  0      0 13559536  90892 1334660    0    0  1100   396 2925 3981 29  6 64  0  0  0",
].join("\n");
const swappy = [
  "procs -----------memory---------- ---swap-- -----io---- -system-- --cpu--",
  " r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st",
  " 3  1  80000   5000   1000  20000    1    1     0     0   10   10  1  1 98  0  0",
  " 8  2  90000   4000   1000  15000  500  900   100   100  300  900 70 20  5  5  0",
  " 4  0  90000   4000   1000  15000    0    0     0     0  100  100 50 10 40  0  0",
].join("\n");
check("boot'dan beri qator tashlanadi: 2 ta qator qoladi", () => parseVmstat(base, 4).length === 2);
check("util = us + sy (94 + 6 = 100)", () => parseVmstat(base, 4)[0].util === 100 && parseVmstat(base, 4)[1].util === 100);
check("r=8 va 9, ncpu=4: saturated true", () => parseVmstat(base, 4).every((r) => r.saturated === true));
check("tinch chiqishda r=0 va 1: saturated false", () => parseVmstat(idle, 4).every((r) => r.saturated === false));
check("r === ncpu bo'lganda saturated false (qat'iy katta)", () => parseVmstat(swappy, 4)[1].saturated === false && parseVmstat(swappy, 4)[1].runq === 4);
check("`gu` ustuni yo'q formatda ham ishlaydi, swapping si+so>0 bo'yicha", () => {
  const r = parseVmstat(swappy, 4);
  return r.length === 2 && r[0].swapping === true && r[1].swapping === false && r[0].runq === 8 && r[0].saturated === true;
});
```

Starter faqat ustunlarni nom bo'yicha topadi. Tuzatish uchun birinchi qatorni olib tashlang (`lines.slice(3)`), keyin `saturated` va `swapping` shartlarini qo'shing. Ustun nomi bo'yicha qidirish muhim: vmstat'ning ba'zi versiyalarida `gu` ustuni yo'q.

## Qachon qo'llamaslik kerak

USE method **resurs** muammolarini topadi, hamma muammolarni emas. Quyidagi holatlarda u yetarli emas:

- **Dastur mantiqi.** Resurslar toza bo'lsa-yu, so'rov sekin bo'lsa, tor bo'g'in dasturiy navbatda: connection pool tugagan, bitta lock ostida ko'p thread, tashqi API sekin, event loop sinxron kod bilan bloklangan. Bunda dasturni RED (Rate, Errors, Duration) kabi so'rov darajasidagi metrikalar bilan o'lchash va profiling (108-dars) kerak. USE'ning ichki dastur resurslari (pool, fd limiti) uchun kengaytmasi mumkin, lekin kernel asboblari ularni ko'rsatmaydi.
- **O'rtachalar qisqa spike'ni yutadi.** `vmstat 1` va `iostat 1` har soniyaga o'rtacha beradi. 200 ms davom etib 10 soniyada bir marta takrorlanadigan kechikish ularda ko'rinmasligi mumkin. Bunday holda tracing (109-dars) yoki PSI `total` hisoblagichi (mikrosoniya kumulyativ) yaxshiroq.
- **Utilization raqamiga ishonmaslik.** `%util` parallel qurilmada, o'rtacha CPU esa bitta thread'li jarayonda yolg'on xotirjamlik beradi (yuqorida ko'rilgan). Har metrikaning qanday hisoblanishini bilmasdan xulosa chiqarmang.
- **Taxmin bilan sozlash.** USE tashxis uchun. U saturation topsa ham, uni "sysctl bilan yechish" avtomatik emas: ko'pincha to'g'ri yechim yukni kamaytirish, kodni tuzatish yoki kapasitetni oshirish.
- **Qadamlarni tashlab ketish.** "Birinchi 60 soniya" ro'yxatini bir marta bajarib, 10 daqiqa o'tgach muammo qaytsa, qayta ishga tushirmaslik xato: spike o'tib ketgan bo'lishi mumkin. Ro'yxatni muammo paytida yoki uni yozib boruvchi monitoring (`sar`, node_exporter) bilan ishlating.

## Production'da

- **Har serverda `sysstat`.** `sar` kunlik tarixni saqlaydi: "kecha soat 03:00 da nima bo'lgan" savoliga javob beradi. `sar -u`, `sar -r`, `sar -d`, `sar -n DEV` USE jadvalining mos qatorlarini tarixiy ko'rinishda beradi.
- **Saturation'ni alohida monitoring qiling.** Faqat utilization grafigi yetarli emas: `node_load1` ni yadrolarga bo'lish, PSI (`node_pressure_cpu_waiting_seconds_total`) va `node_disk_io_time_weighted_seconds_total` (navbat) ni qo'shing. Alert utilization 95% da emas, saturation (PSI `some avg60` > 10-20% yoki run queue davomli > yadrolar) da bo'lsin.
- **Per-CPU va per-process.** Node.js servislarida `mpstat -P ALL` va `pidstat -u -p <pid> 1` standart. Event loop lag'ini (`perf_hooks.monitorEventLoopDelay`) CPU grafigi yoniga qo'shing.
- **Konteynerda.** Konteyner ichidagi `top` host CPU'ni ko'rsatadi, limit bo'yicha o'lchash uchun cgroup fayllari kerak (`cpu.stat` da `nr_throttled`, 35-dars; `memory.events`, 96-dars). Kubernetes'da `kubectl top` va node darajasidagi USE ni birga ishlating.
- **Natijani yozib boring.** Har tekshiruvdan keyin: qaysi resurs saturated, qaysi toza, qaysi qadam qolgan. Bu keyingi odamga (yoki o'zingizga ertaga) yo'l ko'rsatadi.

## Xulosa

- USE method har resurs uchun utilization (band vaqt), saturation (navbat) va errors'ni tekshiradi. Muammo odatda utilization emas, saturation boshlanganda paydo bo'ladi.
- "Birinchi 60 soniya": `uptime`, `dmesg`, `vmstat`, `mpstat`, `pidstat`, `iostat`, `free`, `sar -n DEV`, `sar -n TCP`, `top`. Maqsad bir daqiqada qaysi resurs saturated ekanini topish.
- CPU saturation: `vmstat` da `r` yadrolar sonidan doimiy katta, `pidstat` da `%wait`, PSI `cpu some`. Per-CPU ko'rinish (`mpstat -P ALL`) bitta thread'li jarayonlar uchun shart.
- Load average Linux'da D holatdagi jarayonlarni ham o'z ichiga oladi, shuning uchun uni `r`, `b` va PSI bilan solishtiring.
- Disk'da `%util` parallel qurilmada saturation emas; `aqu-sz` va `await` dinamikasi va `/proc/pressure/io` kerak.
- USE apparat resurslarini qoplaydi. Hammasi toza bo'lsa, qidiruv dastur resurslariga, tashqi bog'liqliklarga va keyingi darslardagi chuqur asboblarga (strace, perf, bpftrace) o'tadi.
