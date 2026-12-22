---
n: 29
slug: nice-priority
title: "nice, priority va real-time siyosatlar"
summary: "Linux'da CPU uchun kurashayotgan jarayonlarni ajratish vositalari: nice (SCHED_OTHER ichidagi og'irlik), scheduling class'lar (deadline, real-time, fair, idle) va SCHED_FIFO, SCHED_RR, SCHED_DEADLINE. nice qadami nega 1.25 marta ta'sir qilishi, +19 nega 1.5% olishi, ps va /proc dagi priority raqamlari qanday farqlanishi real chiqishlar bilan ko'rsatiladi. Real o'lchovda nice 5 jarayon CPU'ning 3 dan bir qismini oladi, lekin alohida sessiyalarda autogroup tufayli nice butunlay ta'sirsiz qoladi. Laboratoriyada nice og'irliklari, RT siyosatlar va priority scheduling'dagi starvation hamda aging ko'riladi."
duration: 55
sources:
  - id: man-sched
    note: "sched(7): scheduling policy'lar, nice qiymati (har birlik 1.25 marta), SCHED_FIFO/RR/DEADLINE qoidalari, RLIMIT_RTPRIO, sched_rt_period_us va sched_rt_runtime_us, autogroup bo'limi"
  - id: man-chrt
    note: "chrt(1): -f, -r, -o, -b, -i, -d, -p, -m, --sched-runtime/--sched-deadline/--sched-period, -R"
  - id: k-sched-nice
    note: "Scheduler Nice Design: nice +19 uchun 1.5%, nice darajalarining multiplikativ (nisbiy) tabiati, nice -5 va -4 ning 55% / 45% bo'linishi"
  - id: k-sched-rt
    note: "Real-Time group scheduling: sched_rt_period_us / sched_rt_runtime_us default 1 s / 0.95 s, 5% fair server uchun"
  - id: k-sched-deadline
    note: "Deadline Task Scheduling: runtime, deadline, period va admission control (umumiy foydalanish chegarasi)"
quiz:
  - q: "Ikki CPU-bound jarayon bitta yadroda, bir sessiyada: biri nice 0, ikkinchisi nice 5. Darsdagi og'irliklar jadvaliga ko'ra ularning CPU ulushi qanday bo'ladi?"
    options:
      - "50% va 50%: nice faqat navbat tartibini belgilaydi, ulushni emas"
      - "90% va 10%: ikki jarayon orasida har bir nice qadami 8% qo'shadi"
      - "100% va 0%: nice 0 jarayon bor ekan, nice 5 jarayon navbat olmaydi"
      - "75% va 25% atrofida: og'irliklar 1024 va 335 ga mutanosib bo'ladi"
    answer: 3
    explain: "nice 0 ning og'irligi 1024, nice 5 niki 335 (sched_prio_to_weight jadvali). Ulush og'irlik / jami og'irlik: 1024 / 1359 = 75.3% va 24.7%. Real o'lchovda 3 soniyada 2.25 s va 0.74 s CPU olishdi (nisbat 3.04, jadvalda 3.06). nice quota emas, nisbiy og'irlik, shuning uchun hech qaysi jarayon nolga tushmaydi."
  - q: "Backup skripti `nice -n 19` bilan ishga tushirilgan, lekin API baribir sekin: `top` da skript hali ham CPU'ning ~50% ini yeyapti. Eng ehtimolli sabab?"
    options:
      - "nice 19 eng kichik og'irlik bermaydi: buning uchun `renice 20` kerak edi"
      - "nice faqat disk I/O navbatiga ta'sir qiladi, CPU ulushini o'zgartirmaydi"
      - "Ular turli autogroup'da: nice qiymati faqat guruh ichida ta'sir qiladi"
      - "Skript SCHED_RR'ga o'tib qolgan: `nice -n 19` real-time siyosatini yoqadi"
    answer: 2
    explain: "sched(7): autogroup yoqilgan bo'lsa (bu mashinada `/proc/sys/kernel/sched_autogroup_enabled` = 1) har sessiya o'z task group'iga ega va CPU guruhlar o'rtasida teng taqsimlanadi. Darsdagi o'lchovda alohida sessiyalardagi nice 0 va nice 5 jarayonlar 1.51 s dan teng CPU oldi. Yechim: guruh nice'ini `/proc/<pid>/autogroup` orqali o'zgartirish yoki cgroup `cpu.weight` (35-dars) ishlatish."
  - q: "`ps -o pid,cls,ni,pri,rtprio,comm` da jarayon `FF  -  50  10` ko'rsatdi, `/proc/<pid>/sched` da esa `prio : 89`. Bu jarayon haqida nima deyish to'g'ri?"
    options:
      - "SCHED_FIFO, RT priority 10; kernel ichida prio 89"
      - "SCHED_RR, RT priority 89; kernel ichida prio 10"
      - "SCHED_OTHER, nice 10; kernel ichida prio 89"
      - "SCHED_FIFO, RT priority 50; kernel ichida prio 89"
    answer: 0
    explain: "`cls FF` SCHED_FIFO. `rtprio 10` foydalanuvchi ko'radigan RT priority (1-99, katta - ustun). Kernel ichida real-time priority teskari: 99 - rtprio = 89, oddiy jarayonlar 100-139 (120 + nice). `ps` ning PRI ustuni boshqa formula, shuning uchun uni kernel prio'si bilan adashtirmang."
  - q: "Servis `SCHED_FIFO` priority 20 da, tsiklda bloklanmasdan ishlayapti va bir yadroda. Boshqa oddiy jarayonlar (ssh, cron) uchun nima kutiladi?"
    options:
      - "Ular RT servis bilan har 100 ms da teng navbat oladi"
      - "Ular kernel qoldirgan kichik ulushda (default 5%) ishlaydi"
      - "Ular butunlay to'xtaydi: RT jarayon uchun chegara yo'q"
      - "Kernel servisni 1 s dan keyin o'zi SCHED_OTHER'ga tushiradi"
    answer: 1
    explain: "sched_rt_runtime_us (950000, period 1 s) RT va deadline jarayonlar uchun 95% chegara qo'yadi, qolgan 5% oddiy jarayonlarga. Darsdagi o'lchovda bir yadroda RT hog bilan raqobatlashgan oddiy jarayon har ~1 s da ~53 ms oldi. Bu 'aqlli adolat' emas, falokatga qarshi minimal zaxira: ssh orqali kirib jarayonni o'ldirishga yetadi, lekin servislar uchun emas."
  - q: "Ikkita SCHED_FIFO job bir xil priority'da, bir yadroda: A boshlangan va to'xtamay hisoblayapti, B navbatda. B qachon ishlaydi?"
    options:
      - "100 ms dan keyin, chunki FIFO ham teng priority'da time slicing qiladi"
      - "Darhol, chunki navbatga keyin kelgan task'ga kernel ustunlik beradi"
      - "`A` bloklanganda, tugaganda yoki `sched_yield()` funksiyasini chaqirganda"
      - "Hech qachon: A ishlayotgan yadroda kernel teng priority'li B ni o'chiradi"
    answer: 2
    explain: "sched(7): FIFO time slicing'siz; teng priority'dagi job navbat oxirida kutadi. SCHED_RR farqi faqat shunda: teng priority'dagi job'lar o'rtasida quantum (default 100 ms) bilan aylanadi. Shu sabab FIFO job'ning cheksiz sikli bir yadroni bloklaydi."
  - q: "Priority scheduling'da (kichik raqam - yuqori ustuvorlik) past ustuvorlikdagi job hech qachon ishga tushmayapti, yuqori ustuvorlikdagilar oqimi to'xtamayapti. Nima qilinadi?"
    options:
      - "Past job'ning priority'sini administrator qo'lda eng yuqoriga ko'taradi"
      - "Aging: job kutgan sari uning samarali priority'si oshib boradi"
      - "Yuqori job'larga manfiy nice berib, ularni tezroq tugatib yuboriladi"
      - "Hech narsa: starvation priority scheduling'da tuzatib bo'lmaydigan holat"
    answer: 1
    explain: "Aging starvation'ning klassik davosi: kutish vaqti samarali priority'ga qo'shiladi. Darsdagi mashqda aging'siz past job 120 ms da ishga tushdi (oqim tugagach), aging bilan 80 ms da. Linux'ning fair sinfi bu muammoni boshqacha hal qiladi: har job og'irligiga mutanosib ulush oladi, hech kim nolga tushmaydi (30-dars)."
  - q: "`chrt -d --sched-runtime 50000000 --sched-deadline 10000000 --sched-period 10000000 0 cmd` nega `Invalid argument` bilan rad etiladi?"
    options:
      - "SCHED_DEADLINE faqat root'ga ruxsat etilgan, huquqsizlikka `EINVAL` qaytadi"
      - "`chrt` SCHED_DEADLINE'ni qo'llamaydi, `-d` bayrog'ini noto'g'ri deb biladi"
      - "Priority argumenti 0 berilgan, SCHED_DEADLINE esa 1-99 ni talab qiladi"
      - "runtime (50 ms) deadline (10 ms) dan katta, shart esa `runtime <= deadline`"
    answer: 3
    explain: "sched(7): sched_runtime <= sched_deadline <= sched_period bo'lishi shart, aks holda sched_setattr(2) EINVAL qaytaradi. Real mashinada runtime 5 ms, deadline va period 10 ms bilan buyruq muvaffaqiyatli bajarildi. Ruxsat masalasi (CAP_SYS_NICE) boshqa xato (EPERM) beradi, admission control esa EBUSY."
task:
  title: "Aging bilan priority scheduling"
  prompt: |
    `pickAging(ready, step)` funksiyasini yozing: u tayyor job'lar ro'yxatidan keyingisini tanlaydi. Har job'da `prio` (kichik son - yuqori ustuvorlik) va `waiting` (navbatda necha ms kutgani) bor.

    Qoida: **samarali priority** = `prio - Math.floor(waiting / step)`. Eng kichik samarali priority tanlanadi. Samarali priority teng bo'lsa, ko'proq kutgani tanlanadi (`waiting` kattasi). Hali ham teng bo'lsa, ro'yxatdagi birinchisi.

    Funksiya `os.sched.run` ga o'z siyosatingiz sifatida beriladi (`{ name, pick: (ready) => pickAging(ready, step) }`). `step = Infinity` bo'lsa aging yo'q, ya'ni oddiy priority scheduling. Starter ro'yxatdagi birinchi job'ni oladi va priority'ni umuman hisobga olmaydi.
  lang: ts
  starter: |
    type V = { name: string; prio: number; waiting: number };

    // Aging: har `step` ms kutish priority'ni 1 ga yaxshilaydi (kichik son - yuqori ustuvorlik).
    // Teng samarali priority'da ko'proq kutgani tanlanadi.
    function pickAging<T extends V>(ready: T[], step: number): T {
      // TODO: samarali priority = prio - floor(waiting / step); eng kichigini tanlang,
      // teng bo'lsa ko'proq kutganini.
      return ready[0];
    }

    const jobs = [
      { name: "lo", arrival: 0, burst: 10, prio: 5 },
      ...Array.from({ length: 12 }, (_, i) => ({ name: "hi" + i, arrival: i * 10, burst: 10, prio: 1 })),
    ];
    const run = (step: number) => os.sched.run(jobs, { name: "aging", pick: (ready) => pickAging(ready, step) });
    console.log("aging yo'q: lo boshlandi", run(Infinity).tasks[0].start);
    console.log("step=20:    lo boshlandi", run(20).tasks[0].start);
  solution: |
    type V = { name: string; prio: number; waiting: number };

    // Aging: har `step` ms kutish priority'ni 1 ga yaxshilaydi (kichik son - yuqori ustuvorlik).
    // Teng samarali priority'da ko'proq kutgani tanlanadi.
    function pickAging<T extends V>(ready: T[], step: number): T {
      const eff = (t: V) => t.prio - Math.floor(t.waiting / step);
      return ready.reduce((best, t) => {
        if (eff(t) < eff(best)) return t;
        if (eff(t) === eff(best) && t.waiting > best.waiting) return t;
        return best;
      });
    }

    const jobs = [
      { name: "lo", arrival: 0, burst: 10, prio: 5 },
      ...Array.from({ length: 12 }, (_, i) => ({ name: "hi" + i, arrival: i * 10, burst: 10, prio: 1 })),
    ];
    const run = (step: number) => os.sched.run(jobs, { name: "aging", pick: (ready) => pickAging(ready, step) });
    console.log("aging yo'q: lo boshlandi", run(Infinity).tasks[0].start);
    console.log("step=20:    lo boshlandi", run(20).tasks[0].start);
  solutionNotes: |
    - Samarali priority bitta formula: `prio - floor(waiting / step)`. `step = Infinity` da `waiting / Infinity` nol, shuning uchun aging o'chadi va oddiy priority scheduling qoladi: bitta kod ikkala rejimni beradi.
    - `reduce` bilan minimum tanlanadi. Tenglikda `waiting` kattasini olish muhim: aks holda bir xil samarali priority'dagi job'lardan birini doim chetlab o'tish mumkin va starvation boshqa shaklda qaytadi.
    - Aging kutish vaqtini priority'ga aylantiradi: oqim to'xtamasa ham past job oxiri yuqori job'lar bilan tenglashadi. Natijada start vaqti 120 ms dan 80 ms ga tushadi, yuqori job'lar esa faqat biroz kechikadi.
    - `os.sched.run` custom siyosatda `pick` tayyor job'lar ko'rinishini (`TaskView`) beradi: `prio` va `waiting` shu yerdan olinadi, funksiyaning o'zi holat saqlamaydi.
  checklist:
    - "Samarali priority `prio - floor(waiting / step)` bilan hisoblanadi"
    - "Eng kichik samarali priority tanlanadi"
    - "Teng bo'lsa ko'proq kutgani, undan keyin ro'yxatdagi birinchisi"
    - "`step = Infinity` aging'siz priority scheduling'ni beradi"
---

## Muammo

Kechasi 03:00 da backup skripti va `pg_dump` ishga tushadi. Siz ehtiyot bo'lib skriptni `nice -n 19` bilan boshladingiz, lekin ertalab monitoring API latency'si yomonlashganini ko'rsatadi, `top` da esa skript hali ham CPU'ning katta qismini oladi. Boshqa kuni, aksincha, kimdir "tezroq bo'lsin" deb telemetriya qabul qiluvchi servisni `chrt -f 80` bilan ishga tushirgan, servis ichida kutilmagan tsikl paydo bo'lgan va `ssh` orqali kirish minutlab qotib qolgan. Uchinchi savol: Kubernetes'dagi pod'da "priority" so'zi hamma joyda uchraydi, lekin Linux'dagi priority bilan qanday bog'liq?

Bu uch holat bitta savolga tayanadi: Linux CPU'ni jarayonlar o'rtasida qanday ierarxiya bilan bo'ladi va qaysi vosita (nice, real-time siyosat, cgroup) nimani kafolatlaydi? Bu darsda uchta mexanizmni ajratamiz: oddiy jarayonlar ichidagi nisbiy og'irlik (nice), undan yuqorida turuvchi siyosat sinflari (real-time, deadline) va ularning xavfi.

## Asosiy g'oya

### Scheduling class'lar: ierarxiya

Linux scheduler'i bitta algoritm emas, ustuvorlik tartibidagi bir necha **scheduling class**dan iborat. Kernel navbatdagi jarayonni tanlaganda avval eng yuqori class'ni so'raydi, unda tayyor task bo'lmasa keyingisiga o'tadi: deadline, real-time, fair (oddiy), idle. Har siyosat shu class'lardan biriga tegishli:

| Siyosat | Class | Priority parametri | Xususiyat |
|---|---|---|---|
| `SCHED_DEADLINE` | deadline | runtime, deadline, period | har davrda kafolatlangan CPU, eng yuqori |
| `SCHED_FIFO` | real-time | 1-99 | time slice yo'q, bloklanguncha ishlaydi |
| `SCHED_RR` | real-time | 1-99 | FIFO + teng priority'lar orasida quantum |
| `SCHED_OTHER` | fair | nice -20..19 | default, adolatli ulush |
| `SCHED_BATCH` | fair | nice | CPU-bound deb hisoblanadi, uyg'onishda biroz penalti |
| `SCHED_IDLE` | fair (eng past og'irlik) | yo'q | nice 19 dan ham past |

Muhim natija: real-time job tayyor bo'lganda u har qanday oddiy jarayonni darhol siqib chiqaradi (`sched(7)`), nice qanday bo'lishidan qat'i nazar. nice faqat fair class ichida ma'noga ega.

### nice: nisbiy og'irlik

`nice` qiymati -20 (eng yuqori) dan +19 (eng past) gacha. Kernel uni **weight** (og'irlik) ga aylantiradi: nice 0 uchun 1024, har bir qadam 1.25 marta atrofida (`sched(7)` shunday aytadi). nice 5 uchun 335, nice 10 uchun 110, nice 19 uchun 15. Bir yadro uchun CPU ulushi: o'zining og'irligi / raqobatchilar og'irliklari yig'indisi. Uchta jarayon nice 0, 0, 5 bo'lsa: 1024 / 2383 = 43%, 43%, 14%.

Ko'paytirish (mul'tiplikativ) shkala muhim: nice -5 va -4 orasidagi nisbat nice 10 va 11 orasidagi bilan bir xil. Kernel hujjati (`sched-nice-design`) buni misol bilan aytadi: har ikki holda 55% va 45%. nice +19 esa nice 0 raqobatchisiga qarshi 15 / 1039, ya'ni 1.5% oladi (hujjatda ham 1.5%).

Muhim chegara: nice faqat **raqobat bo'lganda** ishlaydi. CPU bo'sh bo'lsa nice 19 jarayon ham 100% oladi. nice quota emas, og'irlik.

### Real-time: FIFO va RR

Real-time siyosatda priority 1-99, katta son - yuqori ustuvorlik. Kernel mantig'i oddiy: eng yuqori priority'dagi tayyor job ishlaydi. Teng priority'dagilar uchun FIFO navbat bo'yicha bloklanguncha, RR esa quantum bilan aylanadi (28-dars). Kernel ichida real-time priority teskari saqlanadi (99 - rtprio), oddiy jarayonlar 100-139 oralig'ida (120 + nice), shuning uchun `/proc/<pid>/sched` dagi `prio` raqami kichik bo'lsa ustuvorligi yuqori.

### SCHED_DEADLINE

Bu siyosatda job'ga priority emas, talab beriladi: har `period` da kamida `runtime` CPU kerak va ish `deadline` gacha tugashi kerak. Kernel EDF (earliest deadline first) bilan CBS (constant bandwidth server) ni birlashtiradi. Job `runtime` dan ko'p sarflasa, keyingi davrgacha to'xtatiladi (throttling, 35-darsdagi cgroup throttling'ning real-time analogi). Eng muhimi: **admission control**. Yangi job qabul qilinishidan oldin kernel umumiy foydalanish sig'adimi, tekshiradi. Sig'masa `sched_setattr(2)` `EBUSY` qaytaradi. Shu bilan kafolat haqiqatan bajariladi.

## Chuqurroq: autogroup, inversiya, RT xavflari

### Autogroup: nice nega ba'zan ishlamaydi

`sched(7)` ga ko'ra (Linux 2.6.38 dan) har yangi sessiya (`setsid(2)`, masalan yangi terminal oynasi) o'z **autogroup**'iga ega, va fair class CPU'ni avval guruhlar o'rtasida tenglashtiradi, keyin guruh ichida jarayonlar o'rtasida. Hujjatdagi misol: `make -j10` guruhi va bitta video pleyer ikkalasi 50% oladi, pleyer 9% emas. nice faqat **bir guruh ichida** raqobatchilarni taqqoslaydi. Guruh nice'i alohida: `/proc/<pid>/autogroup` fayliga nice yozish bilan o'zgartiriladi.

Natijada: SSH seansidan skriptni `nice -n 19` bilan boshlasangiz, uning guruhida faqat o'zi bo'lsa, boshqa guruhlar (API servis, sessiyasi alohida) bilan 50% / 50% bo'ladi. cgroup CPU controller'i bilan jarayonlarni root bo'lmagan cgroup'ga qo'ysangiz, autogroup'ning ta'siri o'chadi (35-dars). Autogroup faqat fair siyosatlarni guruhlaydi: real-time va deadline'ni emas.

### Priority inversion

Past priority'li job (L) mutex'ni ushlab turadi, yuqori priority'li job (H) shu mutex'ni kutadi, o'rtadagi M job esa L'ni siqib chiqarib ishlayveradi. H aslida M ni kutayotgandek bo'lib qoladi: **priority inversion**. Yechim: priority inheritance, ya'ni L vaqtincha H'ning priority'sini oladi. POSIX'da `PTHREAD_PRIO_INHERIT` mutex protokoli, Linux'da `futex` PI mexanizmi shu uchun (sinxronizatsiya modulida). Real-time dasturlarda mutex'ni tanlash priority bilan birga o'ylanadi.

### Real-time xavflari va 5% zaxira

Bloklanmaydigan RT job yadroni egallaydi, undagi oddiy jarayonlar ochlikdan o'ladi. Shuning uchun `sched_rt_period_us` (1 s) va `sched_rt_runtime_us` (950000) mavjud: RT va deadline job'lar birgalikda davrning 95% idan ko'prog'ini ololmaydi, qolgan 5% oddiy jarayonlarga qoldiriladi (`sched(7)`: "root shell jarayonni o'ldirishga yetsin" uchun). So'nggi kernel hujjatida (`sched-rt-group`) runtime / period nisbati 0.05 dan katta bo'lishi kerakligi aytilgan: bu fair server, ya'ni oddiy task'lar uchun zaxira bilan bog'liq. Boshqa himoyalar: `RLIMIT_RTTIME` (RT job bloklanmasdan sarflashi mumkin bo'lgan CPU vaqti) va `RLIMIT_RTPRIO` (root bo'lmagan foydalanuvchi ko'tara oladigan priority). RT siyosatni o'rnatish uchun `CAP_SYS_NICE` kerak, konteynerda bu qobiliyat default'da bo'lmaydi.

`fork()` uchun yana ikki qoida: bola ota siyosatini meros qiladi (`SCHED_RESET_ON_FORK` bayrog'i bilan RT va negativ nice bolada bekor qilinadi), `SCHED_DEADLINE` job esa bayroqsiz `fork()` qila olmaydi (`EAGAIN`).

## Misol: nice, RT va aging

### nice og'irliklari

nice qiymatlari uchun og'irliklar va to'rtta CPU-bound task bir yadroda 2 soniya raqobatlashganda real ulushlar (CFS modeli, 30-dars) formuladan kelib chiqadigan ulush bilan solishtiriladi:

```os run
const nices = [-5, 0, 5, 10];
const rows = nices.map((n) => ({ nice: n, weight: os.sched.weight(n), "nice 0 ga nisbatan": +(os.sched.weight(n) / 1024).toFixed(3) }));
os.table(rows);
const jobs = nices.map((n, i) => ({ name: "t" + i + "(n=" + n + ")", arrival: 0, burst: 10000, nice: n }));
const r = os.sched.run(jobs, "cfs", { until: 2000 });
const total = r.tasks.reduce((s, t) => s + t.cpu, 0);
os.table(r.tasks.map((t, i) => ({ task: t.name, cpuMs: t.cpu, ulush: +(t.cpu / total).toFixed(3), kutilgan: +(os.sched.weight(nices[i]) / nices.reduce((s, x) => s + os.sched.weight(x), 0)).toFixed(3) })));
```

```text
 nice | weight | nice 0 ga nisbatan
------+--------+--------------------
 -5   | 3121   | 3.048
 0    | 1024   | 1
 5    | 335    | 0.327
 10   | 110    | 0.107
 task     | cpuMs    | ulush | kutilgan
----------+----------+-------+----------
 t0(n=-5) | 1359.863 | 0.68  | 0.68
 t1(n=0)  | 445.887  | 0.223 | 0.223
 t2(n=5)  | 146.25   | 0.073 | 0.073
 t3(n=10) | 48       | 0.024 | 0.024
```

Qadam aniq 1.25 emas, jadval bo'yicha (nice -5 uchun 3.048, nice 5 uchun 0.327). Ulushlar formulaga 0.001 aniqlikda mos keladi. nice 10 task faqat 2.4% oldi: nice 0 task'ning o'ndan biri atrofida. Modelda har task cheksiz hisoblaydi (burst 10 s), shuning uchun hammasi raqobatlashadi. Real Linux'da bu hamma tayyor bo'lgan vaqtgagina to'g'ri.

### Real-time hamma narsadan oldin

Ikkita oddiy job va ikkita RT job. `rt-fifo` (priority 10) t=20 da, `rt-hi` (priority 50) t=40 da keladi. Oddiy job'lar RT tugamaguncha ishlay olmaydi:

```os run
const jobs = [
  { name: "web1", arrival: 0, burst: 60 },
  { name: "web2", arrival: 0, burst: 60 },
  { name: "rt-fifo", arrival: 20, burst: 50, rt: 10, rtPolicy: "fifo" as const },
  { name: "rt-hi", arrival: 40, burst: 20, rt: 50, rtPolicy: "fifo" as const },
];
const r = os.sched.run(jobs, "cfs");
r.gantt({ scale: 5 });
r.table(["name", "arrival", "start", "finish", "response"]);
```

```text
web1    |###..................###...###...###..
web2    |...#..............###...###...###...##
rt-fifo |    ####....######
rt-hi   |        ####
        +--------------------------------------
         0                                  190  ms (1 belgi = 5 ms)
 name    | arrival | start | finish | response
---------+---------+-------+--------+----------
 web1    | 0       | 0     | 190    | 0
 web2    | 0       | 3     | 189    | 3
 rt-fifo | 20      | 20    | 90     | 0
 rt-hi   | 40      | 40    | 60     | 0
```

`rt-fifo` t=20 da keldi va oddiy job'larni darhol siqib chiqardi (response 0). `rt-hi` t=40 da `rt-fifo` ni to'xtatdi, 20 ms ishladi va `rt-fifo` qolgan 30 ms bilan davom etdi. Oddiy job'lar faqat t=90 dan keyin qaytdi va 190 ms da tugadi. Modelda real Linux'dagi 5% zaxira yo'q: RT bor ekan, oddiy job nol oladi.

### RR bir xil priority ichida

Ikkita SCHED_RR job bir xil priority'da va bitta oddiy job:

```os run
const jobs = [
  { name: "rr-a", arrival: 0, burst: 300, rt: 10, rtPolicy: "rr" as const },
  { name: "rr-b", arrival: 0, burst: 300, rt: 10, rtPolicy: "rr" as const },
  { name: "normal", arrival: 0, burst: 50 },
];
const r = os.sched.run(jobs, "cfs");
r.gantt({ scale: 20 });
r.table(["name", "start", "finish", "involuntary"]);
```

```text
rr-a   |#####.....#####.....#####
rr-b   |.....#####.....#####.....#####
normal |..............................##
       +---------------------------------
        0                             650  ms (1 belgi = 20 ms)
 name   | start | finish | involuntary
--------+-------+--------+-------------
 rr-a   | 0     | 500    | 2
 rr-b   | 100   | 600    | 2
 normal | 600   | 650    | 0
```

`rr-a` va `rr-b` 100 ms (default quantum) dan navbatlashadi, `normal` esa ikkalasi tugagach (600 ms) ishga tushadi. Real Linux'da `normal` har soniyada 50 ms atrofida olardi. Bu kafolatni model qamrab olmaydi.

### Real nice: o'lchov

Ikki jarayon bir yadroga (`taskset -c 3`) qo'yildi, ikkalasi 3 soniya wall time davomida band sikl aylantirdi va oxirida `process_time()` bilan haqiqiy CPU vaqtini yozdi. Biri nice 0, ikkinchisi nice 5:

```bash
cat > cpufor.py <<'PY'
import sys, time
name, secs, start = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
time.sleep(max(0, start - time.time()))
t0 = time.monotonic()
while time.monotonic() - t0 < secs: pass
print(f"{name}: wall {time.monotonic()-t0:.2f} s, CPU {time.process_time():.2f} s", flush=True)
PY
S=$(python3 -c 'import time;print(time.time()+0.4)')
for n in "A 0" "B 5"; do set -- $n
  ( taskset -c 3 nice -n $2 python3 cpufor.py nice$2 3 $S > o$1.txt & ); done
sleep 4.2; cat oA.txt oB.txt
```

```text
nice0: wall 3.00 s, CPU 2.25 s
nice5: wall 3.00 s, CPU 0.74 s
```

Nisbat 2.25 / 0.74 = 3.04, jadvaldan kutilgan 1024 / 335 = 3.06 ga mos. Endi aynan shu juftlik, lekin har biri o'z sessiyasida (`setsid`):

```bash
S=$(python3 -c 'import time;print(time.time()+0.4)')
for n in "A 0" "B 5"; do set -- $n
  ( setsid taskset -c 3 nice -n $2 python3 cpufor.py nice$2 3 $S > o$1.txt & ); done
sleep 4.2; cat oA.txt oB.txt; cat /proc/sys/kernel/sched_autogroup_enabled /proc/self/autogroup
```

```text
nice0: wall 3.00 s, CPU 1.51 s
nice5: wall 3.00 s, CPU 1.51 s
1
/autogroup-7303 nice 0
```

nice 5 butunlay ta'sirsiz qoldi: ikkalasi 1.51 s. Sabab: ular turli autogroup'larda va CPU avval guruhlar o'rtasida teng bo'lindi, nice esa har guruhda yagona jarayonni ichkarida taqqosladi. Production'dagi "nice qildim, baribir yeyapti" holatining aniq ko'rinishi.

### Real siyosatlar: ps va /proc

Oltita `sleep` jarayoni turli siyosatda ishga tushirildi (`sleep 100`, `nice -n 10`, `chrt -f 10`, `chrt -r 50`, `chrt -b 0`, `chrt -i 0`), keyin `ps -o pid,cls,ni,pri,rtprio,comm` va `/proc/<pid>/sched` dan `se.load.weight`, `policy`, `prio` o'qildi:

```bash
ps -o pid,cls,ni,pri,rtprio,comm -p $P1,$P2,$P3,$P4,$P5,$P6
for p in $P1 $P2 $P3 $P4 $P5 $P6; do
  echo "$p: $(grep -E '^policy|^prio|se.load.weight' /proc/$p/sched | tr -s ' ' | tr '\n' ';')"
done
```

```text
  PID CLS  NI PRI RTPRIO COMMAND
27307  TS   0  19      - sleep
27308  TS  10   9      - sleep
27309  FF   -  50     10 sleep
27310  RR   -  90     50 sleep
27312   B   0  19      0 sleep
27313 IDL   -  19      0 sleep
27307: se.load.weight : 1048576;policy : 0;prio : 120;
27308: se.load.weight : 112640;policy : 0;prio : 130;
27309: se.load.weight : 1048576;policy : 1;prio : 89;
27310: se.load.weight : 1048576;policy : 2;prio : 49;
27312: se.load.weight : 1048576;policy : 3;prio : 120;
27313: se.load.weight : 3072;policy : 5;prio : 120;
```

`se.load.weight` 1024 ga ko'paytirilgan: nice 0 uchun 1048576 = 1024 * 1024, nice 10 uchun 112640 = 110 * 1024, `SCHED_IDLE` uchun 3072 = 3 * 1024. RT jarayonlarda `prio` 99 - rtprio: FIFO 10 uchun 89, RR 50 uchun 49; oddiylarda 120 + nice. `ps` ning `PRI` ustuni esa boshqa son: shu chiqishda RT'da `rtprio + 40` (FIFO 10 uchun 50), oddiylarda `19 - nice` (nice 10 uchun 9). U kernel prio'si emas.

SCHED_DEADLINE real ishlaydi (root kerak, `fork` cheklovi tufayli bitta jarayon ichidan tekshirildi). Parametrlar sched(7) shartiga bo'ysunmasa `Invalid argument`:

```bash
chrt -d --sched-runtime 5000000 --sched-deadline 10000000 --sched-period 10000000 0 python3 -c "
import os
print('policy', os.sched_getscheduler(0), 'SCHED_DEADLINE=6')
for l in open('/proc/self/sched'):
    if l.startswith(('policy','prio','dl.')): print(l.rstrip())"
chrt -d --sched-runtime 50000000 --sched-deadline 10000000 --sched-period 10000000 0 true
```

```text
policy 6 SCHED_DEADLINE=6
policy                                       :                    6
prio                                         :                   -1
dl.runtime                                   :              1038764
dl.deadline                                  :        2945964278404
chrt: failed to set pid 0's policy: Invalid argument
```

Deadline job'ning kernel prio'si -1: u hamma real-time job'lardan ham yuqori. `dl.runtime` joriy davrdagi qolgan byudjet (ns).

### Real-time hog va 5%

Bir yadroda `SCHED_FIFO` priority 10 da bloklanmaydigan jarayon va u bilan bir yadrodagi oddiy band jarayon 2.5 soniya raqobatlashdi. FIFO jarayon 5 ms dan uzun uzilishlarni yozadi (28-darsdagi `gaps.py`, oddiy jarayon esa shu darsdagi `cpufor.py`):

```bash
S=$(python3 -c 'import time;print(time.time()+0.4)')
( taskset -c 3 chrt -f 10 python3 gaps.py FIFO 2.5 $S > oA.txt & )
( taskset -c 3 python3 cpufor.py OTHER 2.5 $S > oB.txt & )
sleep 4; cat oA.txt
cat /proc/sys/kernel/sched_rt_period_us /proc/sys/kernel/sched_rt_runtime_us
```

```text
FIFO uzilishlar (t ms, davomiyligi ms): [(950, 53), (1953, 54)]
1000000
950000
```

Har ~1 s da bir marta, 53-54 ms: RT jarayon CPU'ni oddiy jarayonga berdi. Bu 1 s davrning 5% i va `sched_rt_runtime_us` = 950000 ga mos. Oddiy jarayon boshqa vaqtda ishlay olmadi. RT jarayon yolg'iz bo'lsa, 1.3 soniya davomida bunday uzilish bo'lmadi: zaxira oddiy task kutayotgandagina ishlatiladi. (Shu tajribada oddiy jarayonning o'z `process_time()` qiymatini keltirmaymiz: u bu rejimda kutilganidan katta chiqdi va ishonchli emas.)

### Mashq: aging

12 ta yuqori ustuvorlikdagi job har 10 ms da keladi, bitta past ustuvorlikdagi job 0 da. Oddiy priority scheduling past job'ni oqim tugamaguncha ishga tushirmaydi. Starter ro'yxatdagi birinchisini oladi:

```os run
type V = { name: string; prio: number; waiting: number };

// Aging: har `step` ms kutish priority'ni 1 ga yaxshilaydi (kichik son - yuqori ustuvorlik).
// Teng samarali priority'da ko'proq kutgani tanlanadi.
function pickAging<T extends V>(ready: T[], step: number): T {
  // TODO: samarali priority = prio - floor(waiting / step); eng kichigini tanlang,
  // teng bo'lsa ko'proq kutganini.
  return ready[0];
}

const jobs = [
  { name: "lo", arrival: 0, burst: 10, prio: 5 },
  ...Array.from({ length: 12 }, (_, i) => ({ name: "hi" + i, arrival: i * 10, burst: 10, prio: 1 })),
];
const run = (step: number) => os.sched.run(jobs, { name: "aging", pick: (ready) => pickAging(ready, step) });
console.log("aging yo'q: lo boshlandi", run(Infinity).tasks[0].start);
console.log("step=20:    lo boshlandi", run(20).tasks[0].start);
```

```os test
const A = [
  { name: "lo", arrival: 0, burst: 10, prio: 5 },
  ...Array.from({ length: 12 }, (_, i) => ({ name: "hi" + i, arrival: i * 10, burst: 10, prio: 1 })),
];
const B = [
  { name: "x", arrival: 0, burst: 20, prio: 3 },
  { name: "y", arrival: 0, burst: 20, prio: 1 },
  { name: "z", arrival: 5, burst: 20, prio: 2 },
  { name: "w", arrival: 10, burst: 20, prio: 1 },
];
const starts = (jobs: any[], step: number) =>
  os.sched.run(jobs, { name: "aging", pick: (rd) => pickAging(rd, step) }).tasks.map((t) => t.name + ":" + t.start).join(" ");
check("aging'siz: past job oqim tugagach (120)", () => starts(A, Infinity).startsWith("lo:120"));
check("step=20: past job 80 da boshlanadi", () => starts(A, 20).startsWith("lo:80"));
check("B to'plami, aging'siz: priority tartibi", () => starts(B, Infinity) === "x:60 y:0 z:40 w:20");
check("B to'plami, step=10", () => starts(B, 10) === "x:40 y:0 z:60 w:20");
check("tenglikda ko'proq kutgani tanlanadi", () => pickAging([{ name: "a", prio: 2, waiting: 0 }, { name: "b", prio: 4, waiting: 40 }], 20).name === "b");
```

## Qachon qo'llamaslik kerak

- **nice izolyatsiya emas.** U faqat raqobat bo'lganda, faqat fair class ichida va (autogroup yoqilgan bo'lsa) faqat bir guruh ichida ishlaydi. Jarayon yoki konteynerning CPU'ni qat'iy cheklash uchun cgroup `cpu.max` (35-dars), ulushni kafolatlash uchun `cpu.weight` kerak.
- **nice I/O'ni o'zgartirmaydi.** Disk uchun `ionice` va I/O scheduler bor. CPU nice'i batch skriptning diskni band qilishiga ta'sir qilmaydi.
- **Oddiy servisni real-time qilmang.** Latency yaxshilanadi, lekin bitta xatolik (cheksiz sikl, spinlock) butun yadroni egallaydi. Faqat deterministik latency shart bo'lgan va bloklanishi isbotlangan kod uchun (audio, robototexnika). Backend servislar uchun odatda nice va cgroup yetarli.
- **Priority'ni "tezlik" deb bilmang.** Yuqori priority job tezroq ishlamaydi, faqat birinchi tanlanadi. Hamma jarayon yuqori priority'da bo'lsa, farq yo'qoladi va RT'da faqat xavf qoladi.
- **DEADLINE'ni hisobsiz ishlatmang.** Noto'g'ri runtime job'ni o'z byudjetida to'xtatadi (throttling) va deadline'ni baribir o'tkazadi. Uni aniq WCET o'lchovi bilan ishlating.
- **Modelni Linux deb bilmang.** Laboratoriyada 5% zaxira, priority inheritance va autogroup yo'q.

## Production'da

- **Inventar:** `ps -eo pid,cls,ni,rtprio,pcpu,comm --sort=-pcpu | head`. `FF` yoki `RR` sinfdagi jarayonlar (`rtprio` ustuni) doim sababi bilan bo'lishi kerak. Kernel'ning o'zi `migration/N` kabi RT thread'larni ishlatadi, bu normal.
- **Bitta jarayon:** `chrt -p <pid>` siyosat va priority; `grep -E 'policy|prio|load.weight' /proc/<pid>/sched` kernel ko'rinishi; `cat /proc/<pid>/autogroup` guruh va uning nice'i.
- **O'zgartirish:** `renice -n 10 -p <pid>`, `nice -n 10 cmd`, `chrt -b 0 cmd` (batch siyosat), `chrt -i 0 cmd` (idle). Skript cron'da bo'lsa, autogroup alohida bo'lishini hisobga oling: skript sessiyasi guruhi bilan nice 19 bo'lsa ham teng bo'lishadi.
- **systemd (unit faylida):** `Nice=`, `CPUSchedulingPolicy=`, `CPUSchedulingPriority=` va `CPUWeight=` direktivalari shu mexanizmlarga mos keladi. Real-time siyosat qo'yishdan oldin `ulimit -r` / `RLIMIT_RTPRIO` va `CAP_SYS_NICE`ni tekshiring.
- **Belgi:** SSH qotib qolgan, lekin mavjud CPU'ning 95% i bitta `FF`/`RR` jarayonda: `chrt -o -p 0 <pid>` bilan uni oddiy siyosatga qaytaring (root kerak).

## Xulosa

- Linux scheduler'ida ierarxiya bor: deadline, real-time, fair, idle. Real-time job tayyor bo'lsa oddiy jarayonlarni nice'dan qat'i nazar siqib chiqaradi.
- nice -20..19 qiymatini og'irlikka aylantiradi (nice 0 = 1024, qadam ~1.25 marta): ulush = og'irlik / raqobatchilar yig'indisi. nice +19 nice 0 qarshisida 1.5% oladi. nice faqat raqobat bo'lganda va faqat fair class ichida ishlaydi.
- Autogroup yoqilgan bo'lsa (bu mashinada yoqilgan) CPU avval sessiya guruhlari o'rtasida teng bo'linadi, nice esa guruh ichida: alohida sessiyalardagi nice 0 va nice 5 jarayonlar o'lchovda 1.51 s dan teng CPU oldi.
- SCHED_FIFO/RR priority 1-99, kernel ichida teskari (99 - rtprio); FIFO'da time slice yo'q. Bloklanmaydigan RT job oddiy jarayonlarga faqat 5% (`sched_rt_runtime_us` 950000 / 1 s) qoldiradi.
- SCHED_DEADLINE runtime/deadline/period va admission control bilan kafolat beradi (`runtime <= deadline <= period`). Priority scheduling starvation'ni beradi, aging uni davolaydi.
