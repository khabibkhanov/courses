---
n: 27
slug: scheduling-metrikalar
title: "Scheduling maqsadlari va metrikalar: FIFO va SJF"
summary: "CPU scheduler nimani hal qiladi va uni qanday baholaymiz: turnaround, response time, wait, throughput va fairness metrikalari, mexanizm va siyosat farqi. Eng sodda siyosatlar (FIFO, SJF, STCF) laboratoriyada Gantt diagramma bilan ko'riladi, convoy effect va SJF'ning optimalligi isbotlanadi. Real Linux'da SCHED_FIFO bilan convoy o'lchanadi va /proc/<pid>/schedstat dan jarayonning CPU'da va navbatda o'tkazgan vaqti o'qiladi. Oxirida nega Linux'ning o'zi SJF qila olmasligi (burst'ni oldindan bilmaslik, starvation) tushuntiriladi."
duration: 55
sources:
  - id: ostep
    note: "7-bob (Scheduling: Introduction): turnaround va response time, FIFO, SJF, STCF; 8-bob boshi (response time bilan almashinuv)"
  - id: man-sched
    note: "sched(7): SCHED_FIFO qoidalari (time slicing yo'q, bloklanguncha, preempt bo'lguncha yoki sched_yield gacha ishlaydi) va API umumiy ko'rinishi"
quiz:
  - q: "Bitta yadroda 3 ta job hammasi t=0 da keldi: 90 ms, 10 ms, 20 ms. FIFO tartibi shu (90, 10, 20). SJF'ga o'tilsa o'rtacha turnaround qanday o'zgaradi?"
    options:
      - "O'zgarmaydi: jami ish bir xil, demak o'rtacha ham bir xil"
      - "(90+100+120)/3 = 103.3 dan (10+30+120)/3 = 53.3 ga tushadi"
      - "103.3 dan 53.3 ga tushadi, va eng uzun job ham 120 dan 100 ga tezlashadi"
      - "103.3 dan 80 ga tushadi, chunki SJF har job'ni teng bo'ladi"
    answer: 1
    explain: "Tugash vaqti 120 ms bo'lgan eng uzun job uchun turnaround ikkala tartibda ham 120 (hammasi t=0 da keldi). O'rtacha esa qisqa job'lar oldin tugagani uchun kamayadi: FIFO'da tugash vaqtlari 90, 100, 120, SJF'da 10, 30, 120. Jami ish bir xil, lekin o'rtacha tugash vaqti tartibga bog'liq. Eng uzun job 120 dan 100 ga tezlashadi degan da'vo noto'g'ri: uzun job'ning turnaround'i kamaymaydi. Har job teng bo'ladi degan variant SJF'ni 'adolatli' deb tasvirlaydi, aslida u adolatni emas, o'rtacha turnaround'ni optimallashtiradi."
  - q: "Nega SJF (non-preemptive) job'lar turli vaqtda kelganda optimal bo'lmay qolishi mumkin?"
    options:
      - "SJF bitta yadro uchun yozilgan, turli vaqtdagi kelishni hisobga olmaydi"
      - "SJF turli vaqtda kelgan job'larning burst uzunligini qo'shib hisoblaydi"
      - "Ishlayotgan uzun job to'xtatilmaydi, keyin kelgan qisqa job'lar kutib qoladi"
      - "SJF kech kelgan job'lar orasidan eng uzunini birinchi bo'lib tanlaydi"
    answer: 2
    explain: "t=0 da 100 ms'lik job keldi va CPU'ni oldi, t=10 da 10 ms'lik ikkita job keldi. Non-preemptive SJF'da ularni 100 ms kutishdan hech narsa qutqarmaydi (laboratoriyada 103.3 ms o'rtacha turnaround). STCF (preemptive SJF) esa yangi kelgan qisqa job'ni darhol ishga tushiradi. Bu siyosatning xatosi emas, preemption yo'qligining natijasi."
  - q: "`/proc/<pid>/schedstat` da `4200000000 1800000000 950` ko'rindi. Bu jarayon haqida nima deyish to'g'ri?"
    options:
      - "4.2 s CPU'da, 1.8 s runqueue'da kutgan, 950 marta CPU olgan"
      - "4.2 s CPU'da, 1.8 s disk kutgan, 950 ta page fault bo'lgan"
      - "4.2 s real vaqt, 1.8 s uyqu, 950 ta system call bo'lgan"
      - "4.2 s user, 1.8 s kernel mode'da, 950 ta signal olgan"
    answer: 0
    explain: "sched-stats hujjatiga ko'ra uch maydon: CPU'da o'tgan vaqt (ns), runqueue'da kutgan vaqt (ns) va CPU'da ishlagan 'timeslice'lar soni. Ikkinchi maydon aynan scheduling kechikishi: I/O yoki uyqu u yerga kirmaydi. Shu sabab u 'CPU yetishmayapti' degan savolga to'g'ridan-to'g'ri javob beradi."
  - q: "SCHED_FIFO'da uchta job bir xil priority va bir yadroda: A (600 ms CPU), keyin B va C (100 ms). A boshlanib ketgan. B va C qachon ishga tushadi?"
    options:
      - "Har 100 ms da navbat bilan, chunki Linux hamma job'ni time slice qiladi"
      - "B darhol kiradi, chunki qisqaroq job bir xil priority'da oldinga o'tadi"
      - "A bloklanguncha, tugaguncha yoki `sched_yield()` qilguncha kutadi"
      - "A 100 ms ishlagach, CFS uni chetga surib, B ga CPU beradi va navbat tuzadi"
    answer: 2
    explain: "sched(7): SCHED_FIFO time slicing'siz; job faqat bloklanganda, yuqoriroq priority'li job tomonidan siqib chiqarilganda yoki sched_yield() da CPU'ni beradi. Shu sabab darsdagi real o'lchovda B va C, A tugamaguncha (t=613 ms gacha) ishga tusha olmadi. CFS/EEVDF faqat SCHED_OTHER uchun, real-time siyosatlar ulardan oldin turadi."
  - q: "O'rtacha response time'ni kamaytirish uchun scheduler nima qilishi kerak va bu nimaga olib kelishi mumkin?"
    options:
      - "Job'larni tez-tez almashtirishi kerak: turnaround va switch narxi o'sadi"
      - "Job'larni bittadan oxirigacha yuritishi kerak: turnaround ham birga kamayadi"
      - "Uzun job'larning priority'sini oshirishi kerak: boshqa metrikalar o'zgarmaydi"
      - "CPU chastotasini oshirishi kerak: scheduler algoritmi bunga deyarli ta'sir qilmaydi"
    answer: 0
    explain: "Response time birinchi marta ishga tushishgacha vaqt. Uni kamaytirish uchun hamma job tezda navbat olishi kerak, ya'ni time slice'lar qisqa bo'ladi (28-darsdagi Round Robin). Natijada job'lar bir-birining tugashini kechiktiradi: turnaround o'sadi. Bu ikki metrika o'rtasidagi klassik almashinuv. Job'larni bitta-bitta tugatish esa response'ni aksincha yomonlashtiradi."
  - q: "Production'da CPU 100% emas (60%), lekin API p99 latency yuqori va `/proc/<pid>/schedstat` ning ikkinchi maydoni tez o'smoqda. Eng ehtimolli sabab?"
    options:
      - "Disk sekin: D holatdagi kutish `schedstat` ning ikkinchi maydoniga yoziladi"
      - "Xotira yetishmaydi: page fault kutishi shu ikkinchi maydonda to'planadi"
      - "Tarmoq paketlari yo'qolmoqda: retransmit kutishi shu maydonni oshiradi"
      - "Burst'larda yadrolar band bo'ladi: jarayon tayyor, lekin navbatda kutadi"
    answer: 3
    explain: "O'rtacha foydalanish ('60%') navbatdagi kutishni yashiradi: bir daqiqada 4 yadro 100% band bo'lib, keyingi daqiqada bo'sh turishi mumkin, yoki job'lar bitta yadroga yig'ilgan bo'lishi mumkin (32-dars). schedstat'ning ikkinchi maydoni aynan 'tayyor, lekin CPU yo'q' vaqtni o'lchaydi. Disk va xotira muammosi bo'lsa, vaqt boshqa maydonlarda (D holat, page fault) ko'rinardi."
task:
  title: "FIFO va SJF'ni o'zingiz hisoblang"
  prompt: |
    `avgTurnaround(jobs, policy)` funksiyasini yozing. `jobs` - `{ name, arrival, burst }` massivi (ms), `policy` - `"fifo"` yoki `"sjf"`. Bitta CPU, **preemption yo'q**: tanlangan job oxirigacha ishlaydi. Funksiya o'rtacha turnaround'ni (tugash vaqti minus kelish vaqti) qaytaradi.

    Qoidalar:

    1. Har qadamda `now` paytda kelib bo'lgan (`arrival <= now`) job'lar orasidan tanlanadi. `fifo` da eng erta kelgani, `sjf` da eng kichik `burst`'lisi; teng bo'lsa massivdagi tartib.
    2. Tayyor job bo'lmasa CPU bo'sh turadi va `now` keyingi kelish vaqtiga suriladi.
    3. Natija `os.sched.run` bilan bir xil bo'lishi kerak. Siz `os.sched.run` ni chaqirmaysiz, u faqat testlarda etalon.

    Starter FIFO'ni to'g'ri hisoblaydi, lekin massivdagi birinchi tayyor job'ni oladi, shuning uchun tartiblanmagan kirish va SJF buziladi.
  lang: ts
  starter: |
    type Job = { name: string; arrival: number; burst: number };

    // Bitta CPU, preemption yo'q: tanlangan job oxirigacha ishlaydi.
    function avgTurnaround(jobs: Job[], policy: "fifo" | "sjf"): number {
      const todo = [...jobs];
      let now = 0;
      const turnarounds: number[] = [];
      while (todo.length) {
        const ready = todo.filter((j) => j.arrival <= now);
        if (!ready.length) {
          now = Math.min(...todo.map((j) => j.arrival)); // CPU bo'sh, keyingi kelishni kutamiz
          continue;
        }
        // TODO: "fifo" da eng erta kelgan, "sjf" da eng qisqa burst'li job tanlansin
        const job = ready[0];
        todo.splice(todo.indexOf(job), 1);
        now += job.burst;
        turnarounds.push(now - job.arrival);
      }
      return turnarounds.reduce((a, b) => a + b, 0) / turnarounds.length;
    }

    const jobs: Job[] = [
      { name: "export", arrival: 0, burst: 100 },
      { name: "ping1", arrival: 0, burst: 10 },
      { name: "ping2", arrival: 0, burst: 10 },
    ];
    console.log("fifo:", avgTurnaround(jobs, "fifo"));
    console.log("sjf:", avgTurnaround(jobs, "sjf"));
  solution: |
    type Job = { name: string; arrival: number; burst: number };

    // Bitta CPU, preemption yo'q: tanlangan job oxirigacha ishlaydi.
    function avgTurnaround(jobs: Job[], policy: "fifo" | "sjf"): number {
      const todo = [...jobs];
      let now = 0;
      const turnarounds: number[] = [];
      while (todo.length) {
        const ready = todo.filter((j) => j.arrival <= now);
        if (!ready.length) {
          now = Math.min(...todo.map((j) => j.arrival)); // CPU bo'sh, keyingi kelishni kutamiz
          continue;
        }
        const key = (j: Job) => (policy === "sjf" ? j.burst : j.arrival);
        const job = ready.reduce((a, b) => (key(b) < key(a) ? b : a));
        todo.splice(todo.indexOf(job), 1);
        now += job.burst;
        turnarounds.push(now - job.arrival);
      }
      return turnarounds.reduce((a, b) => a + b, 0) / turnarounds.length;
    }

    const jobs: Job[] = [
      { name: "export", arrival: 0, burst: 100 },
      { name: "ping1", arrival: 0, burst: 10 },
      { name: "ping2", arrival: 0, burst: 10 },
    ];
    console.log("fifo:", avgTurnaround(jobs, "fifo"));
    console.log("sjf:", avgTurnaround(jobs, "sjf"));
  solutionNotes: |
    - Ikkala siyosat bitta sikl: faqat tanlash kaliti farq qiladi (`arrival` yoki `burst`). Shu uchun `ready.reduce` bilan minimum olinadi va teng kalitda birinchi job qoladi (`<` qat'iy).
    - CPU bo'sh qolishi mumkin: hech bir job kelmagan bo'lsa `now` ni eng yaqin kelishga surish kerak. Aks holda sikl cheksiz aylanadi.
    - SJF "kelib bo'lgan" job'lar orasidan tanlaydi. Hali kelmagan qisqa job'ni kutib turmaydi, shuning uchun late arrival'da u optimal emas (STCF kerak).
    - Turnaround tugash vaqti minus kelish vaqti, bekor turish ham unga kiradi. O'rtacha ham katta job, ham kichik job'ni bir xil og'irlikda hisoblaydi.
  checklist:
    - "Tayyor job'lar faqat `arrival <= now` bo'yicha tanlanadi"
    - "`sjf` da eng kichik `burst`, `fifo` da eng erta `arrival` olinadi"
    - "Hech bir job tayyor bo'lmasa `now` keyingi kelishga suriladi"
    - "Turnaround = tugash vaqti - kelish vaqti, o'rtachasi qaytariladi"
---

## Muammo

GPS trekerlardan telemetriya qabul qiluvchi servisingiz bitta yadroli kichik konteynerda ishlaydi. Kechasi 02:00 da hisobot eksporti boshlanadi: bu jarayon ~100 ms CPU yeydi. Aynan shu paytda `/health` va `/ingest` so'rovlari ham keladi, har biri 10 ms CPU talab qiladi. Eksport o'zi tez tugaydi va hech qanday xato yo'q, lekin monitoringda `/health` kechikishi 2 ms dan 100 ms dan ko'proqqa sakraydi va load balancer instansiyani "o'lik" deb belgilaydi.

Hech narsa buzilmagan: scheduler shunchaki job'lar tartibini tanlagan. Boshqa tartib tanlansa, o'sha CPU, o'sha ish, lekin so'rovlar 10 ms da javob olgan bo'lardi. Demak "scheduler yaxshi ishlayapti" degan gap o'zida ma'no bermaydi: nimani yaxshi deb hisoblaymiz: o'rtacha tugash vaqtini, eng sekin so'rovni yoki CPU bandligini? Metrikasiz algoritmlarni taqqoslab bo'lmaydi, shuning uchun bu darsda avval o'lchov asboblarini, keyin eng sodda ikki siyosatni (FIFO va SJF) ko'ramiz. Keyingi darslarda (28-35) o'sha o'lchovlar bilan Linux'ning haqiqiy scheduler'ini baholaymiz.

## Asosiy g'oya

### Mexanizm va siyosat

Scheduler ikki qismdan iborat. **Mexanizm** (dispatcher) tanlangan jarayonga CPU'ni berish texnikasi: registrlarni saqlash va tiklash, address space almashtirish (context switch, 33-darsda). **Siyosat** (policy) esa "keyingi kim ishlaydi va qancha" savoliga javob. Bu dars faqat siyosat haqida. Ajratish foydali: Linux'da mexanizm bitta, siyosat esa bir nechta ("scheduling class"lar: real-time, deadline, fair, idle) va ularni `sched(7)` dagi API (`sched_setscheduler`, `sched_setattr`, `nice`) orqali tanlash mumkin.

### Ish yuki modeli

Algoritmlarni taqqoslash uchun job'ni ikki son bilan tasvirlaymiz: **arrival** (tayyor bo'lgan vaqt) va **burst** (to'xtamay ishlashga kerak CPU vaqti). Dastlab hamma job faqat CPU ishlatadi va burst'ini biz bilamiz deb olamiz. Bu soddalashtirish keyin bosqichma-bosqich olib tashlanadi: 28-darsda scheduler burst'ni bilmaydi, jarayonlar I/O'ga ketib qaytadi.

### Metrikalar

Hammasi bitta job uchun, keyin o'rtacha olinadi:

| Metrika | Formula | Nimani o'lchaydi |
|---|---|---|
| turnaround | tugash - arrival | job so'ralganidan natija tayyor bo'lguncha |
| response | birinchi ishga tushish - arrival | interaktiv "javob boshlandi" hissi |
| wait | turnaround - CPU vaqti - I/O vaqti | tayyor bo'lib, navbatda turgan vaqt |
| throughput | tugagan job'lar / vaqt | tizim qancha ish bitiradi |
| utilization | CPU band vaqt / jami vaqt | CPU bekor turmayaptimi |
| fairness | job'lar olgan CPU ulushi bir-biriga yaqinmi | hech kim och qolmayaptimi |

Turnaround va response ko'pincha bir-biriga zid. Turnaround'ni kamaytirish uchun job'ni boshlagach tugatish (tez almashtirish bo'lmaydi), response'ni kamaytirish uchun esa hamma job tezroq navbat olishi kerak, ya'ni job'lar bir-birini tez-tez to'xtatadi. Bu almashinuvni 28-darsda ko'ramiz. Fairness ham ular bilan to'qnashadi: eng yaxshi o'rtacha turnaround uchun uzun job'ni oxiriga surish "adolatsiz".

### FIFO va convoy effect

Eng sodda siyosat **FIFO** (FCFS): kelish tartibida, har biri tugaguncha. Ish yuki bir xil uzunlikdagi job'lardan iborat bo'lsa, u yaxshi ishlaydi. Lekin bitta uzun job oldinda tursa, orqasidagi qisqa job'lar uni kutadi. Bu **convoy effect**: sekin yuk mashinasi ortidagi yengil mashinalar kolonnasi. Muammo bo'limidagi eksport va `/health` aynan shu.

### SJF: eng qisqasi birinchi

**SJF** (shortest job first) tayyor job'lar orasidan eng qisqa burst'lisini tanlaydi. Hammasi bir vaqtda kelganda u o'rtacha turnaround bo'yicha optimal. Isbot oddiy "almashtirish" argumenti: ikki ketma-ket job'dan uzuni oldin turgan bo'lsa, ularning o'rnini almashtirsak, qisqa job ancha oldin tugaydi, uzuni esa faqat qisqaning burst'i qadar kechikadi, lekin ikkalasining tugash vaqti yig'indisi kamayadi (qisqa job'ning kutishi uzun burst'ga teng edi, endi uzun job'ning kechikishi qisqa burst'ga teng). Har ikki qo'shni juftlikni shunday tuzatib, tartiblangan ro'yxatga yetamiz.

Ammo SJF'ning ikki sharti bor: (1) job'lar bir vaqtda kelishi, (2) burst oldindan ma'lum. Birinchi shart buzilsa, nima bo'lishini laboratoriyada ko'ramiz. Ikkinchisi haqida "Chuqurroq" bo'limida.

### STCF: preemption bilan SJF

Late arrival muammosini hal qilish uchun scheduler yangi job kelganda ishlayotganini to'xtatib, qolgan vaqti (remaining) eng kichikni tanlaydi. Bu **STCF** (shortest time-to-completion first, yoki preemptive SJF). Preemption uchun timer interrupt va context switch kerak (33-dars): ya'ni mexanizm siyosatga imkon beradi.

## Chuqurroq: burst noma'lum bo'lganda, starvation va Linux

### Burst'ni oldindan bilib bo'lmaydi

Haqiqiy scheduler `read()` chaqirgan jarayon CPU'ni 50 ms ishlatadimi yoki 50 mikrosekundmi, bilmaydi. Klassik yechim: o'tgan burst'lardan bashorat. Eksponensial o'rtacha: `tau_next = alpha * t_last + (1 - alpha) * tau_prev`. Lekin Linux buni qilmaydi. Uning scheduler'i (30-31-darslar) bashoratga emas, adolatli taqsimotga asoslangan: kim kam CPU olgan bo'lsa, shu navbat oladi. Natijada qisqa burst'li (ko'p uxlaydigan) jarayonlar o'z-o'zidan afzallik oladi, chunki ular CPU'ni kam ishlatadi. Ya'ni SJF'ning foydali tomoni, bashoratsiz, bilvosita olinadi.

### Starvation

SJF va STCF'da qisqa job'lar oqimi to'xtamasa, uzun job hech qachon ishga tushmasligi mumkin: u "och qoladi" (starvation). Real tizimda so'rovlar oqimi tez-tez shunday: har millisekundda 1 ms'lik ish keladi, 100 ms'lik eksport esa hech qachon navbat olmaydi. Shuning uchun real scheduler'lar qisqalikni mukofotlaydi, lekin uzun job'ga ham kafolatlangan ulush beradi (28-darsda MLFQ boost, 30-darsda vruntime).

### Linux'da bu o'lchovlar qayerda

Linux metrikalarning bir qismini to'g'ridan-to'g'ri beradi. `/proc/<pid>/schedstat` uch maydon: CPU'da o'tgan vaqt (ns), runqueue'da kutgan vaqt (ns) va CPU'da ishlagan "timeslice"lar soni (kernel hujjati `Documentation/scheduler/sched-stats.rst`). Ikkinchi maydon aynan scheduling kechikishi: wait metrikasining kernel versiyasi. `/proc/<pid>/sched` esa `nr_switches`, `nr_voluntary_switches` (jarayon o'zi bloklandi) va `nr_involuntary_switches` (uni siqib chiqarishdi) ni beradi.

`sched(7)` Linux'ning asosiy siyosatini SCHED_OTHER deb atasa-da, uning yonida FIFO'ning aniq o'zi ham bor: `SCHED_FIFO`. U time slicing'siz: jarayon faqat bloklanganda, yuqoriroq priority'li job kelganda yoki `sched_yield()` da CPU'ni beradi. Ya'ni real Linux'da FIFO siyosatini real kernel'da ko'rish mumkin, va convoy effect uni ham chetlab o'tmaydi.

## Misol: laboratoriya va real o'lchov

### Hammasi t=0 da kelganda: FIFO va SJF

Muammo bo'limidagi vaziyat: bitta 100 ms'lik `export` va ikkita 10 ms'lik so'rov. FIFO tartibi `export` birinchi bo'lishini bildiradi (massivda oldin turadi), SJF esa uni oxiriga qo'yadi:

```os run
const jobs = [
  { name: "export", arrival: 0, burst: 100 },
  { name: "ping1", arrival: 0, burst: 10 },
  { name: "ping2", arrival: 0, burst: 10 },
];
for (const policy of ["fifo", "sjf"] as const) {
  const r = os.sched.run(jobs, policy);
  console.log(policy.toUpperCase());
  r.table(["name", "start", "finish", "turnaround", "response", "wait"]);
  console.log("o'rtacha turnaround:", r.avg("turnaround"), " response:", r.avg("response"));
}
```

```text
FIFO
 name   | start | finish | turnaround | response | wait
--------+-------+--------+------------+----------+------
 export | 0     | 100    | 100        | 0        | 0
 ping1  | 100   | 110    | 110        | 100      | 100
 ping2  | 110   | 120    | 120        | 110      | 110
o'rtacha turnaround: 110  response: 70
SJF
 name   | start | finish | turnaround | response | wait
--------+-------+--------+------------+----------+------
 export | 20    | 120    | 120        | 20       | 20
 ping1  | 0     | 10     | 10         | 0        | 0
 ping2  | 10    | 20     | 20         | 10       | 10
o'rtacha turnaround: 50  response: 10
```

FIFO'da ikkala so'rov 100 ms dan ko'proq kutadi (`wait` ustuni), SJF'da `export` 20 ms kechikadi, so'rovlar esa 10 va 20 ms da tugaydi. Jami ish bir xil (120 ms), lekin o'rtacha turnaround 110 ms o'rniga 50 ms. Eslang: modelda burst'larni siz berasiz, real Linux ularni bilmaydi.

### Turli vaqtda kelganda: nega SJF yetmaydi

Endi uzun job birinchi kelgan va CPU'ni olgan, qisqalar 10 ms'dan keyin keladi. Gantt'da `#` ishlayapti, `.` tayyor lekin navbatda:

```os run
const jobs = [
  { name: "A", arrival: 0, burst: 100 },
  { name: "B", arrival: 10, burst: 10 },
  { name: "C", arrival: 10, burst: 10 },
];
for (const policy of ["fifo", "sjf", "stcf"] as const) {
  const r = os.sched.run(jobs, policy);
  console.log(policy.toUpperCase(), "turnaround:", r.avg("turnaround"), "response:", r.avg("response"));
  r.gantt({ scale: 5 });
}
```

```text
FIFO turnaround: 103.333 response: 63.333
A |####################
B |  ..................##
C |  ....................##
  +------------------------
   0                    120  ms (1 belgi = 5 ms)
SJF turnaround: 103.333 response: 63.333
A |####################
B |  ..................##
C |  ....................##
  +------------------------
   0                    120  ms (1 belgi = 5 ms)
STCF turnaround: 50 response: 3.333
A |##....##################
B |  ##
C |  ..##
  +------------------------
   0                    120  ms (1 belgi = 5 ms)
```

SJF bu yerda FIFO bilan aynan bir xil: A allaqachon ishlayapti va uni to'xtatib bo'lmaydi, B va C 100 ms kutadi. STCF A'ni t=10 da to'xtatadi, B va C'ni oldin bajaradi va A qolgan 90 ms ni tugatadi. O'rtacha turnaround 103.3 dan 50 ga, response 63.3 dan 3.3 ga tushdi. Narxi: A 20 ms kechikdi va bitta qo'shimcha context switch. Bu modelda switch narxi 0 deb olingan; real tizimda u nolga teng emas (33-dars).

### CPU bandligi va I/O

Burst'lar I/O bilan almashganda scheduler CPU'ni bo'sh qoldirmay boshqa job'ga beradi. Shu orqali `utilization` oshadi:

```os run
const jobs = [
  { name: "db", arrival: 0, bursts: [10, 40, 10] },   // CPU 10, I/O 40, CPU 10
  { name: "calc", arrival: 0, burst: 50 },
];
const r = os.sched.run(jobs, "stcf");
r.gantt({ scale: 5 });
r.table(["name", "finish", "turnaround", "cpu", "wait"]);
console.log("CPU band:", r.utilization()[0]);
```

```text
db   |##~~~~~~~~..##
calc |..##########
     +--------------
      0           70  ms (1 belgi = 5 ms)
 name | finish | turnaround | cpu | wait
------+--------+------------+-----+------
 db   | 70     | 70         | 20  | 10
 calc | 60     | 60         | 50  | 10
CPU band: 1
```

`db` I/O'ga ketgach (`~`) `calc` CPU'ni oladi, shuning uchun jami 70 ms ish 70 ms ichida tugaydi va CPU bir lahza ham bo'sh turmaydi. Agar scheduler I/O paytida kutib tursa edi, jami 110 ms ketardi. Bu CPU-bound va I/O-bound job'larni aralashtirishning asosiy foydasi.

### Real Linux: SCHED_FIFO convoy

Bu mashinada (4 yadro, kernel 6.18) uchta job'ni bitta yadroga (`taskset -c 3`) va `SCHED_FIFO` priority 10 ga qo'ydik. Job'lar CPU'ni belgilangan vaqt band qiladi (`process_time`), tugagach o'zining bitish vaqtini yozadi. Ular 50 ms oraliq bilan ishga tushirilgan:

```bash
cat > busy.py <<'PY'
import sys, time
ms, name, t0 = float(sys.argv[1]), sys.argv[2], float(sys.argv[3])
start = time.process_time()
while time.process_time() - start < ms / 1000: pass
print(f"{name}: CPU {ms:.0f} ms, bitdi t={1000*(time.time()-t0):.0f} ms", flush=True)
PY
T0=$(python3 -c 'import time;print(time.time())')
for n in A:600 B:100 C:100; do
  ( taskset -c 3 chrt -f 10 python3 busy.py ${n#*:} ${n%%:*} $T0 & ); sleep 0.05
done; wait
```

```text
A: CPU 600 ms, bitdi t=613 ms
B: CPU 100 ms, bitdi t=725 ms
C: CPU 100 ms, bitdi t=838 ms
```

A t=0 da, B 50 ms da, C 100 ms da kelgan. Turnaround'lar: A 613, B 725-50 = 675, C 838-100 = 738 ms, o'rtacha 675 ms. B va C CPU'da jami 100 ms ishlagan, qolgani navbatda: sof convoy. Endi aynan shu job'lar, lekin qisqalar birinchi kelgan:

```text
B: CPU 100 ms, bitdi t=113 ms
C: CPU 100 ms, bitdi t=224 ms
A: CPU 600 ms, bitdi t=837 ms
```

Turnaround: B 113, C 224-50 = 174, A 837-100 = 737 ms, o'rtacha 341 ms. Jami ish va tugash vaqti (837 va 838 ms) deyarli bir xil, lekin o'rtacha turnaround ikki baravar kam. Ko'rinib turgan ~13 ms qo'shimcha har job'ning Python'ni ishga tushirishi.

Oddiy (SCHED_OTHER) jarayonning o'z hisobi shunday ko'rinadi (yarim soniya CPU yeb, o'z `schedstat` va `sched` fayllarini o'qigan jarayon, boshqa jarayonlar bilan umumiy mashinada):

```text
510396002 10549238 28
se.sum_exec_runtime                          :           510.396002
nr_switches                                  :                   27
nr_voluntary_switches                        :                    1
nr_involuntary_switches                      :                   26
```

510 ms CPU'da, 10.5 ms runqueue'da kutgan, 28 timeslice. 26 ta majburiy almashtirish: scheduler uni vaqti-vaqti bilan siqib chiqargan. 33-darsda majburiy va ixtiyoriy almashtirishlarni batafsil ko'ramiz.

### Mashq: avgTurnaround

`os.sched.run` ni qora quti sifatida emas, uning mantig'ini o'zingiz yozing. Starter FIFO'ni faqat kirish tartiblangan bo'lsa to'g'ri hisoblaydi va SJF'ni umuman qilmaydi:

```os run
type Job = { name: string; arrival: number; burst: number };

// Bitta CPU, preemption yo'q: tanlangan job oxirigacha ishlaydi.
function avgTurnaround(jobs: Job[], policy: "fifo" | "sjf"): number {
  const todo = [...jobs];
  let now = 0;
  const turnarounds: number[] = [];
  while (todo.length) {
    const ready = todo.filter((j) => j.arrival <= now);
    if (!ready.length) {
      now = Math.min(...todo.map((j) => j.arrival)); // CPU bo'sh, keyingi kelishni kutamiz
      continue;
    }
    // TODO: "fifo" da eng erta kelgan, "sjf" da eng qisqa burst'li job tanlansin
    const job = ready[0];
    todo.splice(todo.indexOf(job), 1);
    now += job.burst;
    turnarounds.push(now - job.arrival);
  }
  return turnarounds.reduce((a, b) => a + b, 0) / turnarounds.length;
}

const jobs: Job[] = [
  { name: "export", arrival: 0, burst: 100 },
  { name: "ping1", arrival: 0, burst: 10 },
  { name: "ping2", arrival: 0, burst: 10 },
];
console.log("fifo:", avgTurnaround(jobs, "fifo"));
console.log("sjf:", avgTurnaround(jobs, "sjf"));
```

```os test
const ref = (jobs: Job[], p: "fifo" | "sjf") => os.sched.run(jobs, p).avg("turnaround");
const j1: Job[] = [
  { name: "a", arrival: 0, burst: 30 },
  { name: "b", arrival: 0, burst: 5 },
  { name: "c", arrival: 0, burst: 15 },
];
const j2: Job[] = [
  { name: "x", arrival: 20, burst: 10 },
  { name: "y", arrival: 0, burst: 40 },
  { name: "z", arrival: 5, burst: 3 },
  { name: "w", arrival: 5, burst: 2 },
];
const j3: Job[] = [
  { name: "p", arrival: 100, burst: 10 },
  { name: "q", arrival: 0, burst: 10 },
];
check("FIFO: hammasi t=0 da", () => Math.abs(avgTurnaround(j1, "fifo") - ref(j1, "fifo")) < 0.01);
check("SJF: hammasi t=0 da kam o'rtacha beradi", () => Math.abs(avgTurnaround(j1, "sjf") - ref(j1, "sjf")) < 0.01);
check("FIFO: tartiblanmagan kirish", () => Math.abs(avgTurnaround(j2, "fifo") - ref(j2, "fifo")) < 0.01);
check("SJF: turli vaqtda kelish (non-preemptive)", () => Math.abs(avgTurnaround(j2, "sjf") - ref(j2, "sjf")) < 0.01);
check("CPU bo'sh turgan davr hisobga olinadi", () => Math.abs(avgTurnaround(j3, "sjf") - ref(j3, "sjf")) < 0.01);
```

## Qachon qo'llamaslik kerak

- **SJF/STCF burst'ni bilishni talab qiladi.** Haqiqiy tizimda scheduler uni bilmaydi va bashorat xato qilishi mumkin: uzun job'ni qisqa deb hisoblab, convoy'ni qaytadan yaratadi. Shuning uchun amalda SJF g'oyasi bilvosita ishlatiladi (kam CPU olganga ustunlik), to'g'ridan-to'g'ri emas.
- **O'rtacha turnaround yagona maqsad emas.** Interaktiv servis uchun p99 response muhim, batch uchun throughput. Bitta raqamni optimallashtirish boshqasini buzadi. Qaysi metrika biznes uchun muhimligini oldin hal qiling.
- **FIFO bir xil uzunlikdagi job'larda yetarli.** Barcha burst'lar bir tartibda bo'lsa, murakkab siyosat foyda bermaydi, faqat context switch qo'shadi.
- **SCHED_FIFO'ni oddiy servisga qo'ymang.** Bloklanmaydigan bitta FIFO job yadroni to'liq egallaydi. Linux buni `sched_rt_runtime_us` (bu mashinada 950000, ya'ni davrning 95%) bilan cheklaydi, lekin baribir qolgan job'lar 5% bilan yashashga majbur.
- **Model natijasi real Linux natijasi emas.** Gantt'dagi aniq millisekundlar bashorat qilish uchun emas, mexanizmni ko'rish uchun: real tizimda tick, context switch narxi va boshqa jarayonlar shovqin qo'shadi.

## Production'da

- **Navbatdagi kutish:** `/proc/<pid>/schedstat` ning ikkinchi maydoni (ns) vaqt bo'yicha o'sishi. Ikki marta o'qib farqini oling: o'sish tezligi 1 s ichida qancha ms jarayon CPU kutganini beradi. `pidstat -u -p <pid> 1` da `%wait` ustuni shu ma'lumotni ko'rsatadi.
- **Majburiy vs ixtiyoriy almashtirish:** `pidstat -w -p <pid> 1` da `cswch/s` (ixtiyoriy) va `nvcswch/s` (majburiy). Majburiy almashtirishlarning ko'pligi CPU uchun raqobatni bildiradi.
- **Butun tizim:** `vmstat 1` dagi `r` ustuni (tayyor va ishlayotgan job'lar soni) yadrolar sonidan doimiy katta bo'lsa, navbat bor. Bu 34-darsda load average bilan birga ko'riladi.
- **Convoy belgisi:** o'rtacha CPU past, lekin tail latency yuqori va bitta jarayon uzoq CPU burst qilmoqda. Davosi: uzun ishni alohida jarayon va past priority'ga (29-dars) yoki alohida cgroup'ga (35-dars) ko'chirish, ish bo'laklarga bo'lish (Node.js'da `setImmediate` bilan event loop'ga qaytish).

## Xulosa

- Scheduler'ni metrikalar bilan baholaymiz: turnaround (tugagunicha), response (birinchi ishga tushguncha), wait (navbatda kutish), throughput, utilization va fairness.
- Turnaround va response o'rtasida almashinuv bor: ularni bir vaqtda optimallashtirib bo'lmaydi.
- FIFO oddiy, lekin convoy effect beradi: uzun job ortidagi qisqa job'lar uzoq kutadi. Real `SCHED_FIFO` ham shunday.
- SJF hammasi bir vaqtda kelganda o'rtacha turnaround bo'yicha optimal, late arrival'da preemption (STCF) kerak. Narxi: burst'ni bilish va uzun job'ning starvation xavfi.
- Linux burst'ni bashorat qilmaydi; qisqa job'larga ustunlikni adolatli taqsimot orqali bilvosita beradi. Kutish vaqtini `/proc/<pid>/schedstat` va `pidstat` bilan o'lchang.
