---
n: 32
slug: kop-yadro
title: "Ko'p yadro: load balancing, affinity va NUMA"
summary: "Linux'da har CPU'ning o'z runqueue'si bor, shuning uchun task'larni yadrolar o'rtasida kernel tenglashtiradi: wakeup va fork paytida joylashtirish, bo'shagan CPU'ning tortib olishi (newidle) va tick'dan chaqiriladigan davriy balans, sched domain ierarxiyasi (SMT, MC, NUMA) va balans intervallari. Affinity (taskset, sched_setaffinity) balansni cheklaydi: real o'lchovda 6 ishchi bitta CPU'ga mixlanganda 10.7 s, erkin holatda 2.8 s. Cache-hot qoidasi (0.5 ms), NUMA balancing va bu mashinada NUMA yo'qligi (1 node, numa_balancing=0) ko'rsatiladi. Laboratoriyada balans intervali va affinity maskasi, mashqda ko'chirishni tanlovchi balancer yoziladi."
duration: 60
sources:
  - id: k-sched-domains
    note: "sched-domains: domain va group, balans group'lar o'rtasida, sched_balance_trigger va SCHED_SOFTIRQ orqali davriy balans, SMT/MC/NUMA ierarxiyasi"
  - id: man-sched-setaffinity
    note: "sched_setaffinity(2): CPU maskasi, bola jarayon merosi, maska bo'sh bo'lmasligi kerak"
  - id: man-taskset
    note: "taskset(1): -c ro'yxat, -p mavjud jarayonning maskasi, -a barcha thread'lar"
  - id: ostep
    note: "Multiprocessor Scheduling: yagona navbat va ko'p navbat, cache affinity, load imbalance va migratsiya"
quiz:
  - q: "Nega Linux har CPU uchun alohida runqueue ishlatadi (yagona global navbat o'rniga)?"
    options:
      - "Global navbatni kernel'da bir nechta CPU uchun amalga oshirib bo'lmaydi"
      - "Lock raqobatini kamaytirish va task cache'ini saqlab qolish uchun"
      - "Har CPU'ning navbatida boshqacha scheduler algoritmini ishlatish uchun"
      - "Vruntime faqat per-CPU navbatda hisoblanadi, boshqa asosiy sabab yo'q"
    answer: 1
    explain: "OSTEP: yagona navbat (SQMS) sodda, lekin lock raqobati va cache affinity yo'qligi miqyoslanmaydi; ko'p navbat (MQMS) miqyoslanadi, lekin yuk nomutanosibligi yuzaga keladi va uni migratsiya bilan tuzatish kerak. Linux ikkinchi yo'lni tanlagan. Vruntime'ning runqueue'ga xosligi natija, sabab emas."
  - q: "Kernel task'ni boshqa CPU'ga qaysi holatlarda ko'chirishi mumkin?"
    options:
      - "Faqat administrator `taskset` bilan affinity maskasini o'zgartirganda"
      - "Faqat task blokdan uyg'onganda, ishlashga tayyor turgani ko'chirilmaydi"
      - "Faqat NUMA mashinalarida, chunki bitta node'da balans o'chirilgan bo'ladi"
      - "Fork/exec/wakeup'da, newidle balansda va tick'dan davriy balans paytida"
    answer: 3
    explain: "k-sched-domains: sched_balance_trigger() har CPU'da sched_tick() orqali davriy ishlaydi va SCHED_SOFTIRQ ko'taradi; softirq ichida sched_balance_domains() sched_balance_rq() ni chaqiradi. Bundan tashqari, bo'shayotgan CPU sched_balance_newidle() bilan tortib oladi va fork/exec/wakeup'da select_task_rq CPU tanlaydi (sd_init: SD_BALANCE_FORK va SD_BALANCE_EXEC yoqilgan)."
  - q: "taskset -c 3 bilan 6 ta bir xil hisoblash jarayoni bitta CPU'ga mixlandi. Erkin holat bilan solishtirganda wall time qanday o'zgardi (darsdagi o'lchov)?"
    options:
      - "2.8 s dan 10.7 s ga: hammasi bitta yadroni bo'lishdi"
      - "Deyarli 2.8 s: scheduler ularni baribir boshqa yadrolarga oldi"
      - "2.8 s dan 2 s ga: cache affinity sababli ish tezlashdi"
      - "2.8 s dan 0.5 s ga: almashishlar kamayib, 6 baravar tezlashdi"
    answer: 0
    explain: "Erkin: 2.8 s (6 * 1.7 s CPU / 4 yadro = 2.55 s atrofida), CPU 3 ga mixlangan: 10.7 s (6 * 1.7 = 10.2 s atrofida), ya'ni deyarli ketma-ket. Affinity maskasidan tashqariga kernel task'ni ko'chirmaydi. Cache affinity foydasi bor, lekin 4 yadro o'rniga 1 yadroda ishlashning narxini qoplamaydi."
  - q: "Laboratoriyada 8 task CPU 0 da boshlandi, 4 CPU. Balans oralig'i 50 ms bo'lganda makespan 370, 2 ms bo'lganda 206 ms (ideal 200). Nima uchun?"
    options:
      - "Katta interval balansni aniqroq qiladi, lekin har qadam uzoqroq davom etadi"
      - "Har intervalda bitta task ko'chadi, shuning uchun CPU'lar uzoq bo'sh turadi"
      - "Kichik intervalda task'lar sekinroq ishlaydi, lekin navbat tezroq aylanadi"
      - "Interval makespan'ga ta'sir qilmaydi: farq tasodifiy shovqindan kelib chiqqan"
    answer: 1
    explain: "Modelda har balans qadami eng yuklangan CPU'dan eng bo'shiga bitta task ko'chiradi (farq kamida 2 bo'lsa). 8 task uchun 7 ta ko'chirish kerak: 50 ms intervalda oxirgisi 350 ms da ko'chadi, shuning uchun makespan 370. Real kernel'da interval domain o'lchamiga bog'liq (min_interval = sd_weight ms) va band CPU uchun 16 baravar uzoq (busy_factor)."
  - q: "mpstat -P ALL 2 1 CPU 1 va CPU 2 ga mixlangan ikki hog bilan: natija qanday bo'ldi?"
    options:
      - "To'rttala CPU taxminan 50% %usr: balans hog'larni aylantirib turdi"
      - "To'rttala CPU'da `%idle` 0: ikki hog hamma yadroni to'ldirdi"
      - "CPU 0 da 100% %usr, qolgan uchta CPU esa butunlay bo'sh turdi"
      - "CPU 1 va 2 deyarli 100% %usr, qolgan ikkita CPU esa band emas"
    answer: 3
    explain: "Darsdagi chiqishda CPU 1: 99.50 %usr, CPU 2: 100.00 %usr, CPU 0 va 3 esa 11.68 va 16.42 %usr (mashinadagi boshqa jarayonlar). Mixlangan task'lar yadroni 100% band qiladi, boshqa yadrolar bo'sh qoladi: shuning uchun per-CPU ko'rsatkich umumiy 'all' dan ko'proq ma'lumot beradi."
  - q: "Bu mashinada numactl -H '1 nodes' deydi, /proc/sys/kernel/numa_balancing esa 0. Bundan nima kelib chiqadi?"
    options:
      - "NUMA effekti kuchli, lekin balans o'chiq: uni sysctl orqali yoqish shart"
      - "Kernel NUMA'siz yig'ilgan, shuning uchun sysctl qiymati 0 bo'lib turibdi"
      - "Bitta node: xotira hamma yadroga bir xil uzoqlikda, sozlashdan foyda yo'q"
      - "`numactl` noto'g'ri sanayapti: 0 qiymat node'lar aniqlanmaganini bildiradi"
    answer: 2
    explain: "lscpu ham 'NUMA node(s): 1' ko'rsatadi, node distances jadvalida faqat 10 (o'zi). Kernel config'da CONFIG_NUMA=y va CONFIG_NUMA_BALANCING=y bor, ya'ni qo'llab-quvvatlanadi, lekin sysctl 0. NUMA effektlarini (remote access ustiga jarima) bu mashinada o'lchab bo'lmaydi: ko'p node'li fizik server kerak."
  - q: "Kernel task_hot() qoidasi bo'yicha qanday task'ni balans paytida ko'chirishdan qochadi?"
    options:
      - "So'nggi ~0.5 ms ichida ishlagan, cache'i issiq task'ni"
      - "CPU'da jami eng uzoq vaqt ishlagan eski task'ni"
      - "nice qiymati eng kichik, ya'ni og'irligi katta task'ni"
      - "Real-time siyosatda ishlayotgan yuqori priority task'ni"
    answer: 0
    explain: "fair.c (v6.18) task_hot: agar task so'nggi sysctl_sched_migration_cost (standart 500000 ns) ichida ishlagan bo'lsa cache-hot hisoblanadi va davriy balans uni ko'chirishga urinmaydi, balans qayta-qayta muvaffaqiyatsiz bo'lsagina (cache_nice_tries) ko'chiradi. SMT sibling'lar cache'ni bo'lishgani uchun ular orasida task_hot doim 0."
task:
  title: "Balancer: eng yuklangandan eng bo'shga ko'chirish"
  prompt: |
    `rebalance(queues, allowed)` funksiyasini yozing. `queues[c]` - c-chi CPU runqueue'sidagi task nomlari (tartib bilan), `allowed[name]` - task'ning affinity maskasi (kalit yo'q bo'lsa task hamma CPU'da ishlay oladi). Funksiya `{ queues, moves }` qaytaradi, kiruvchi massivni o'zgartirmaydi.

    Qoidalar (har qadam):

    1. Eng uzun navbat `hi` va eng qisqa navbat `lo` topiladi (uzunligi teng bo'lsa kichik indeks).
    2. Agar `hi` uzunligi - `lo` uzunligi < 2 bo'lsa, tugadi.
    3. `hi` navbatidagi birinchi `lo` CPU'ga ruxsat etilgan task `lo` navbatining oxiriga ko'chiriladi (`moves` 1 ga oshadi).
    4. Bunday task bo'lmasa (hammasi mixlangan), tugadi.

    Starter bitta task'ni birinchi CPU'dan oxirgisiga ko'chiradi va affinity'ni hisobga olmaydi.
  lang: ts
  starter: |
    // queues[c] - c-chi CPU runqueue'sidagi task nomlari (tartib bilan); allowed[name] - ruxsat etilgan CPU'lar (yo'q bo'lsa hamma).
    function rebalance(queues: string[][], allowed: Record<string, number[]>): { queues: string[][]; moves: number } {
      const q = queues.map((x) => [...x]);
      let moves = 0;
      // TODO: takrorlang: eng uzun (hi) va eng qisqa (lo) navbatni toping (teng bo'lsa kichik indeks);
      //   farq < 2 bo'lsa to'xtang; hi dagi birinchi "lo ga ruxsat etilgan" task'ni lo ning oxiriga ko'chiring;
      //   bunday task yo'q bo'lsa to'xtang.
      // Hozir: faqat bitta task'ni 0 -> oxirgi CPU ga ko'chiradi va ruxsatni hisobga olmaydi.
      const last = q.length - 1;
      if (q[0].length >= 2) { q[last].push(q[0].shift()!); moves++; }
      return { queues: q, moves };
    }

    const r = rebalance([["p", "a", "b", "c"], [], [], []], { p: [0] });
    console.log(JSON.stringify(r.queues), "ko'chirishlar:", r.moves);
  solution: |
    // queues[c] - c-chi CPU runqueue'sidagi task nomlari (tartib bilan); allowed[name] - ruxsat etilgan CPU'lar (yo'q bo'lsa hamma).
    function rebalance(queues: string[][], allowed: Record<string, number[]>): { queues: string[][]; moves: number } {
      const q = queues.map((x) => [...x]);
      let moves = 0;
      for (;;) {
        let hi = 0, lo = 0;
        for (let c = 1; c < q.length; c++) {
          if (q[c].length > q[hi].length) hi = c;
          if (q[c].length < q[lo].length) lo = c;
        }
        if (q[hi].length - q[lo].length < 2) break;                       // yetarlicha nomutanosiblik yo'q
        const i = q[hi].findIndex((n) => !allowed[n] || allowed[n].includes(lo));
        if (i < 0) break;                                                 // hamma task lo ga ko'chishdan mahrum (mixlangan)
        q[lo].push(q[hi].splice(i, 1)[0]);
        moves++;
      }
      return { queues: q, moves };
    }

    const r = rebalance([["p", "a", "b", "c"], [], [], []], { p: [0] });
    console.log(JSON.stringify(r.queues), "ko'chirishlar:", r.moves);
  solutionNotes: |
    - Siklning har qadami kernel'ning `sched_balance_rq` g'oyasining sodda ko'rinishi: eng yuklangan navbatni topish, eng bo'shni topish va farq yetarli bo'lsa bitta task ko'chirish. Real kernel yukni task soni emas, `load`/`util` bilan o'lchaydi va bir qadamda bir nechta task ko'chirishi mumkin.
    - `allowed` tekshiruvi affinity'ning jazosi: mixlangan task `hi` boshida tursa ham o'tkazib yuboriladi, keyingi ruxsat etilgani ko'chadi. Hamma task mixlangan bo'lsa `findIndex` -1 qaytaradi va balans to'xtaydi: aynan shu sababdan hamma jarayonni bitta CPU'ga mixlash balansni ishdan chiqaradi.
    - Farq < 2 sharti uchun: 5 va 4 task bo'lsa ko'chirish ko'p foyda bermaydi va faqat cache'ni buzadi. Kernel ham `imbalance_pct` (standart 117) kabi chegaralar bilan "keraksiz ko'chirish"dan saqlanadi.
    - Funksiya kirishni nusxalaydi (`queues.map`), chunki balans holat o'zgartirishi haqiqiy runqueue'larda lock ostida bo'ladi, bu yerda esa test va qayta ishlatish uchun sof funksiya qulayroq.
  checklist:
    - "Eng uzun va eng qisqa navbat topiladi (teng bo'lsa kichik indeks)"
    - "Uzunlik farqi < 2 bo'lsa to'xtaydi"
    - "Faqat lo CPU'ga ruxsat etilgan task ko'chiriladi, mixlanganlar o'tkazib yuboriladi"
    - "Kiruvchi massiv o'zgarmaydi va moves to'g'ri sanaladi"
---

## Muammo

To'rt yadroli serverda sekinlashgan job'lar haqida shikoyat keladi. `top` ni ochasiz: bir yadro 100%, qolgan uchtasi deyarli bo'sh. Sakkizta bir xil ishchi jarayon bor, ammo ular bir-birini kutyapti. Sabab ikkita bo'lishi mumkin. Birinchisi: kimdir ularni `taskset -c 0` yoki Docker'ning `--cpuset-cpus=0` si bilan bitta yadroga mixlagan. Ikkinchisi: kernel hali ularni boshqa yadrolarga tarqatib ulgurmagan. Ikkala holatda ham savol bir xil: qaysi task qaysi CPU'da ishlashini kim hal qiladi, u qachon fikrini o'zgartiradi va uni qanday ko'rish mumkin?

Oldingi darslarda hamma gap bitta CPU haqida edi. Real mashinada esa task'larni yadrolar o'rtasida taqsimlash alohida masala, uning o'z qoidalari, narxi va nosozliklari bor. Bu darsda `taskset` bilan mixlashning narxini real o'lchaymiz (6 ishchi bitta CPU'da 10.7 s, erkin holatda 2.8 s), kernel'ning balans mexanizmini real jarayonlarda ko'ramiz va laboratoriyada balans oralig'i va affinity'ning ta'sirini sinaymiz.

## Asosiy g'oya

### Har CPU'ning o'z runqueue'si

Ko'p yadroli scheduler uchun ikki yo'l bor (OSTEP ularni yagona navbat va ko'p navbat deydi). Yagona global navbatda har bo'sh yadro navbatdan keyingi task'ni oladi: sodda, lekin hamma yadro bitta lock uchun kurashadi va task har safar boshqa yadroga tushib, uning cache'ini yo'qotadi. Ko'p navbatda har CPU'ning o'z navbati bor: lock raqobati yo'q, task odatda o'z yadrosida qoladi va cache'i issiq. Lekin navbatlar notekis to'lishi mumkin: bir yadroda to'rt task, boshqasida nol. Linux ikkinchi yo'lni tanlagan: har CPU'da `struct rq`, uning ichida fair class uchun `cfs_rq`. 30-31 darslardagi vruntime, `V` va lag shu navbatga xos: ular CPU'lar orasida taqqoslanmaydi. Yagona narx: nomutanosiblikni kimdir tuzatishi kerak.

### Task qachon ko'chadi

Kernel task'ni boshqa CPU'ga uch xil yo'l bilan o'tkazadi:

1. **Joylashtirish.** Task fork, exec yoki wakeup bo'lganda `select_task_rq` unga CPU tanlaydi. Domen parametrlarida (`kernel/sched/topology.c`, `sd_init`) fork va exec balansi yoqilgan (`SD_BALANCE_FORK`, `SD_BALANCE_EXEC`), wakeup uchun esa `SD_WAKE_AFFINE` yoqilgan: uyg'otgan task bilan bir yadro atrofida joylashtirish cache'ga foydali.
2. **Bo'shagan CPU tortib oladi.** Navbati bo'shayotgan CPU `sched_balance_newidle()` ni chaqirib, boshqa CPU'dan task tortadi. Bu balans intervalini hisobga olmaydi.
3. **Davriy balans.** Har CPU'da `sched_tick()` orqali `sched_balance_trigger()` ishlaydi va `SCHED_SOFTIRQ` ko'taradi. Softirq ichida `sched_balance_domains()` har domen uchun intervalni tekshiradi va muddati kelgan bo'lsa `sched_balance_rq()` ni chaqiradi: eng yuklangan group'ni, undan eng yuklangan navbatni topadi va farq kattaligicha task'larni o'z navbatiga ko'chiradi (k-sched-domains).

### Sched domain

Balans "hamma CPU'ni hamma bilan" taqqoslamaydi, ierarxiya bo'yicha ishlaydi. Har CPU'ning "asosiy" domain'i bor, uning ota-domain'lari esa kengroq oraliqni (span) qamraydi: SMT sibling'lar, bitta kesh (LLC) ni bo'lishgan yadrolar (MC), keyin NUMA node'lar. Balans domain ichida group'lar o'rtasida bo'ladi: group'ning yuki a'zolar yukining yig'indisi, va faqat group'lar nomutanosib bo'lsa task ko'chadi. Quyi domain'lar tez-tez, yuqori domain'lar kamroq balanslanadi, chunki uzoqroq ko'chirish qimmatroq.

Interval ham domain o'lchamidan kelib chiqadi. `topology.c` da `min_interval = sd_weight` (domen oralig'idagi CPU soni, millisekundda), `max_interval = 2 * sd_weight` va `busy_factor = 16`: CPU band bo'lsa, davriy balans 16 baravar kamroq bo'ladi. Bu mashinada (4 CPU, bitta L3 keshi va bitta NUMA node) domain'lar hammasi bitta MC daraja atrofida bo'lishi kutiladi, lekin to'g'ridan-to'g'ri ko'rib bo'lmaydi: domain'larni ko'rsatadigan debugfs ulanmagan.

### Affinity

Task'ning `cpus_mask` i qaysi CPU'larda ishlashi mumkinligini aytadi. U `sched_setaffinity()` (buyruq qatorida `taskset`) yoki cpuset cgroup bilan beriladi, bola jarayon uni meros qilib oladi. Balans maskadan tashqariga task'ni ko'chirmaydi: ko'chirishga ruxsati yo'q. Mixlash cache uchun foydali (task o'z yadrosida qoladi), lekin to'g'ri ishlatilmasa balansni o'chiradi.

```bash
taskset -cp $$
taskset -c 1,3 bash -c 'taskset -cp $$; grep Cpus_allowed /proc/self/status; nproc'
nproc
lscpu | grep -E "^CPU\(s\)|Thread|NUMA|^L3"
numactl -H
cat /proc/sys/kernel/numa_balancing
```

```text
pid 16997's current affinity list: 0-3
pid 16999's current affinity list: 1,3
Cpus_allowed:	a
Cpus_allowed_list:	1,3
2
4
CPU(s):                                  4
Thread(s) per core:                      1
L3 cache:                                260 MiB (1 instance)
NUMA node(s):                            1
NUMA node0 CPU(s):                       0-3
available: 1 nodes (0)
node 0 cpus: 0 1 2 3
node 0 size: 16087 MB
node 0 free: 11202 MB
node distances:
node   0 
  0:  10 
0
```

Oddiy jarayon 0-3 da ishlay oladi, `taskset -c 1,3` ostidagisi faqat 1 va 3 da: maska `Cpus_allowed: a` (ikkilik 1010, ya'ni CPU 1 va 3) va `nproc` ham faqat 2 ta CPU ko'radi (dasturlar `nproc` bilan thread soni tanlasa, affinity ularni ham cheklaydi). Mashinada 4 CPU, har yadroda bitta thread, bitta NUMA node va umumiy L3.

### NUMA

NUMA'da xotira node'larga bo'lingan: o'z node'idagi xotiraga murojaat tez, boshqasiga (remote) sekin. Kernel hujjatiga ko'ra, remote access'ga jarima bor va NUMA balancing sahifa xatolarini kuzatib, xotirani uni ko'p ishlatadigan node'ga ko'chiradi (`kernel.numa_balancing`). `/proc/<pid>/sched` ning oxirgi satrlari (`numa_faults`, `numa_preferred_nid`) shu hisobni ko'rsatadi. Bu mashinada kernel NUMA va NUMA balancing bilan yig'ilgan (`CONFIG_NUMA=y`, `CONFIG_NUMA_BALANCING=y`), lekin faqat bitta node bor va sysctl 0, shuning uchun NUMA effektini bu yerda o'lchab bo'lmaydi. Buni ochiq aytamiz va fizik ko'p node'li serverga qoldiramiz.

## Chuqurroq: cache-hot, ko'chirish narxi va nomutanosiblik

### Ko'chirish bepul emas

Task ko'chganda uning L1/L2 cache'i yo'qoladi va yangi yadro uni qayta to'ldiradi. Kernel buni `task_hot()` bilan hisobga oladi: task so'nggi `sysctl_sched_migration_cost` (standart 500000 ns, ya'ni 0.5 ms; v6.18 `fair.c`) ichida ishlagan bo'lsa u cache-hot, davriy balans uni ko'chirishga urinmaydi. Faqat balans qayta-qayta muvaffaqiyatsiz bo'lsagina (domenning `cache_nice_tries` hisobi) shu qoida bekor bo'ladi. SMT sibling'lar cache'ni bo'lishadi, shuning uchun ular orasida `task_hot` doim "sovuq". Bo'shayotgan CPU ham shu miqdor bilan o'lchanadi: avg_idle shu qiymatdan kichik bo'lsa, `newidle` balans qilib ham foyda yo'q (u tez uyg'onadi). Kengroq farq: ko'chirish ham EEVDF holatiga ta'sir qiladi. `PLACE_REL_DEADLINE` (features.h) ko'chirishda nisbiy virtual deadline'ni saqlaydi, lag esa boshqa navbatning V si bilan qayta joylanadi.

### Nomutanosiblik qanday o'lchanadi

Kernel faqat task sonini emas, har group'ning yukini (`load`, `util`) hisoblaydi va balans qilmoqchi bo'lgan farq yetarlicha katta bo'lishini kutadi: domen parametrlarida `imbalance_pct = 117` bor. Ya'ni ikki task bilan bitta task orasidagi kichik farq uchun ham har safar ko'chirish bo'lmaydi, chunki ko'chirishning o'zi narx. Va aksincha: hamma task bitta CPU'ga mixlangan bo'lsa, balans hech narsa qila olmaydi, hatto qolgan yadrolar butunlay bo'sh bo'lsa ham.

### Affinity va konteynerlar

Cpuset cgroup (Docker'da `--cpuset-cpus`) task'larni aynan shu `cpus_mask` mexanizmi bilan cheklaydi, `cpu.max` esa boshqa narsa: u CPU vaqtini cheklaydi, yadroni emas (35-dars). Dasturingiz "qancha CPU bor" deb `nproc` yoki `os.cpu_count()` dan so'rasa, ular har xil javob berishi mumkin: `nproc` affinity'ni hisobga oladi (yuqorida 2), `os.cpu_count()` esa mashinadagi hamma CPU'ni qaytaradi.

## Misol: laboratoriya va real o'lchovlar

### Balans oralig'i

Sakkizta task (har biri 100 ms) hammasi CPU 0 da boshlanadi. Model per-CPU navbatni yoqish uchun `balance` ni so'raydi va har interval eng yuklangan CPU'dan eng bo'shiga bitta task ko'chiradi (farq kamida 2 bo'lsa). Taqqoslash uchun yagona global navbat ham bor:

```os run
const mk = () => Array.from({ length: 8 }, (_, i) => ({ name: "j" + i, arrival: 0, burst: 100, cpu: 0 }));
const rows = ([
  ["global (yagona navbat)", { cpus: 4 }],
  ["balans yo'q", { cpus: 4, balance: { interval: 1e9 } }],
  ["balans 50 ms", { cpus: 4, balance: { interval: 50 } }],
  ["balans 10 ms", { cpus: 4, balance: { interval: 10 } }],
  ["balans 2 ms", { cpus: 4, balance: { interval: 2 } }],
] as const).map(([name, opts]) => {
  const r = os.sched.run(mk(), "rr", { quantum: 10, ...(opts as any) });
  return { rejim: name, makespan: r.end, migrations: r.migrations, util: r.utilization().map((x) => x.toFixed(2)).join(" ") };
});
os.table(rows);
os.sched.run(mk(), "rr", { quantum: 10, cpus: 4, balance: { interval: 10 } }).gantt({ scale: 5, to: 250 });
```

```text
 rejim                  | makespan | migrations | util
------------------------+----------+------------+---------------------
 global (yagona navbat) | 200      | 0          | 1.00 1.00 1.00 1.00
 balans yo'q            | 800      | 0          | 1.00 0.00 0.00 0.00
 balans 50 ms           | 370      | 7          | 0.97 0.68 0.51 0.00
 balans 10 ms           | 230      | 7          | 0.96 0.96 0.78 0.78
 balans 2 ms            | 206      | 7          | 0.97 0.97 0.97 0.97
j0 |00..222222..22..22..22..22..22..22
j1 |..111111..11..11..11..11..11..11..11
j2 |..00..333333..33..33..33..33..33..33
j3 |....00..11..11..11..11..11..11..11..1111
j4 |......00..22..22..22..22..22..22..222222
j5 |........00..33..33..33..33..33..33..333333
j6 |..........00..00..00..00..00..00..00..000000
j7 |............00..00..00..00..00..00..00..111111
   +--------------------------------------------------
    0                                              250  ms (1 belgi = 5 ms)
```

Yagona global navbatda ish 200 ms da tugaydi: 800 ms ish / 4 yadro, hamma yadro 100% band. Balanssiz per-CPU navbatda esa hamma task CPU 0 da qoladi: 800 ms, qolgan uch yadro 0%. Balans oralig'i qisqartirilsa makespan ideal 200 ga yaqinlashadi (50 ms da 370, 10 ms da 230, 2 ms da 206): modelda har interval faqat bitta task ko'chadi, shuning uchun 7 ta ko'chirish qancha tez tugasa, yadrolar shuncha kam bo'sh turadi. Gantt'da raqamlar CPU'ni bildiradi: dastlabki 60 ms da task'lar birin-ketin CPU 1, 2, 3 ga tarqaladi. Modelda ko'chirish narxi hisobga olinmaydi (`migrationCost` parametri e'lon qilingan, lekin ishlatilmaydi), real kernel'da esa har ko'chirish cache'ni buzadi, shuning uchun 2 ms oralig'i modeldagidek bepul emas.

### Affinity maskasi

To'rt task (har biri 100 ms), balans yoqilgan. Faqat maska o'zgaradi:

```os run
const mk = (cpus?: number[]) => ["db", "api", "log", "cron"].map((name) => ({ name, arrival: 0, burst: 100, cpus }));
const rows = ([["bo'sh (0-3)", undefined], ["0-1", [0, 1]], ["faqat 0", [0]]] as const).map(([name, mask]) => {
  const r = os.sched.run(mk(mask as any), "rr", { quantum: 10, cpus: 4, balance: { interval: 5 } });
  return { affinity: name, makespan: r.end, "o'rtacha turnaround": r.avg("turnaround"), util: r.utilization().map((x) => x.toFixed(2)).join(" ") };
});
os.table(rows);
```

```text
 affinity    | makespan | o'rtacha turnaround | util
-------------+----------+---------------------+---------------------
 bo'sh (0-3) | 100      | 100                 | 1.00 1.00 1.00 1.00
 0-1         | 200      | 195                 | 1.00 1.00 0.00 0.00
 faqat 0     | 400      | 385                 | 1.00 0.00 0.00 0.00
```

Maska toraygan sari makespan 100, 200 va 400 ms: to'rt yadro o'rniga ikkita yoki bittasi ishlaydi, qolganlari 0% bo'sh turadi. Balans aybdor emas: u mixlangan task'ni ko'chira olmaydi.

### Real: mixlash va erkin holat

Endi shuni haqiqiy kernel'da tekshiramiz. Olti ishchi har biri o'zgarmas hisob (30 million iteratsiya, ~1.7 s CPU) bajaradi, avval erkin, keyin hammasi CPU 3 ga mixlangan. `perf stat` ko'chirishlar va context switch'larni sanaydi:

```bash
cat > l32work.py <<'PY'
import time
t0 = time.process_time()
x = 0
for i in range(30_000_000):
    x += i * i
print(f"cpu={time.process_time() - t0:.2f}s")
PY
PERF=/usr/lib/linux-tools/6.8.0-155-generic/perf
W='for i in 1 2 3 4 5 6; do python3 l32work.py & done; wait'
echo "--- erkin: 6 ishchi, 4 CPU"
$PERF stat -e cpu-migrations,context-switches -- bash -c "$W" 2>&1 | grep -E "migrations|context-switches|elapsed"
echo "--- 6 ishchi, hammasi CPU 3 da"
$PERF stat -e cpu-migrations,context-switches -- taskset -c 3 bash -c "$W" 2>&1 | grep -E "migrations|context-switches|elapsed"
```

```text
--- erkin: 6 ishchi, 4 CPU
                20      cpu-migrations                                                        
              1319      context-switches                                                      
       2.820504702 seconds time elapsed
--- 6 ishchi, hammasi CPU 3 da
                 1      cpu-migrations                                                        
              2648      context-switches                                                      
      10.691635919 seconds time elapsed
```

Erkin holatda kernel 6 task'ni 4 yadroga taqsimladi: 2.8 s (6 * 1.7 / 4 = 2.55 s ideal), jarayon davomida 20 marta ko'chirdi. Hammasi CPU 3 da bo'lsa deyarli ketma-ket ishladi: 10.7 s (6 * 1.7 = 10.2 s), ko'chirish yo'q (bitta ko'chirish `taskset` o'zi jarayonni mixlagan paytga to'g'ri keladi, buni alohida tekshirmadik), context switch ikki baravar ko'p, chunki bitta yadroda 6 task bo'lak-bo'lak ishlaydi. Perf stat'ning `perf` binari bu yerda `/usr/lib/linux-tools/6.8.0-155-generic/perf` da: oddiy `perf` o'rami kernel versiyasi mos kelmagani uchun ogohlantiradi, lekin dasturiy hodisalar (`cpu-migrations`, `context-switches`) ishlaydi.

### Real: affinity kengaytirilganda kernel nima qiladi

To'rt hog CPU 1 ga mixlangan. Biz maskani 0-3 ga kengaytiramiz va `ps -o psr` (hozirgi CPU) bilan ularning qayerga tarqalishini kuzatamiz:

```bash
cat > l32hog.py <<'PY'
import sys, time
t0 = time.monotonic()
while time.monotonic() - t0 < float(sys.argv[1]): pass
PY
cat > l32spread.sh <<'SH'
show() { for p in $PIDS; do ps -o psr= -p $p; done | sort -n | uniq -c | awk '{printf "CPU%s:%s ", $2, $1}'; echo; }
PIDS=""
for i in 1 2 3 4; do taskset -c 1 python3 l32hog.py 6 & PIDS="$PIDS $!"; done
sleep 0.5; echo "mixlangan:  $(show)"
for p in $PIDS; do taskset -pc 0-3 $p > /dev/null; done
T0=$(date +%s%N)
for d in 0 0.01 0.05 0.2 1.0; do
  sleep $d
  echo "+$(( ($(date +%s%N) - T0) / 1000000 )) ms:  $(show)"
done
kill $PIDS; wait 2>/dev/null
SH
bash l32spread.sh 2>&1 | grep -v Terminated
```

```text
mixlangan:  CPU1:4 
+2 ms:  CPU1:2 CPU2:1 CPU3:1 
+59 ms:  CPU1:2 CPU2:1 CPU3:1 
+163 ms:  CPU1:2 CPU2:1 CPU3:1 
+419 ms:  CPU1:1 CPU2:2 CPU3:1 
+1521 ms:  CPU0:1 CPU1:1 CPU2:1 CPU3:1 
```

Maska kengayishi bilan 2 ms ichida ikki task bo'sh yadrolarga o'tdi (bo'sh CPU'lar tortib oldi). Lekin CPU 0 ga bu takrorda 1.5 s gacha hech kim kelmadi va to'rt task yadrolar bo'yicha 1.5 s da tenglashdi. Ikkinchi takrorda (alohida ishga tushirilgan, bu yerda keltirilmagan) 63 ms da CPU 0-3 ning hammasida bittadan bo'ldi. Farq sababini aniqlamadik: mashina boshqa jarayonlar bilan bo'lishilgan va CPU 0 ni ular band qilgan bo'lishi mumkin. Muhimi, tartib: bo'sh yadrolar tez tortib oladi, so'ngra davriy balans (interval ms'lar va undan ko'p, band CPU'da 16 baravar) taqsimotni to'g'rilaydi.

### Real: ko'chishlar va mpstat

Olti erkin hog va bitta CPU 2 ga mixlangan hog 3 soniya ishlaydi. Har biri `se.nr_migrations` ni va 20 ms da bir marta `/proc/self/stat` ning `processor` maydonini (qaysi CPU'dagi) o'qiydi:

```bash
cat > l32mig.py <<'PY'
import sys, time
name, secs, start = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
time.sleep(max(0, start - time.time()))
seen, t0, nxt = set(), time.monotonic(), 0.0
while time.monotonic() - t0 < secs:
    if time.monotonic() - t0 >= nxt:          # har 20 ms da qaysi CPU'dagimizni yozamiz
        seen.add(int(open("/proc/self/stat").read().rsplit(")", 1)[1].split()[36]))
        nxt += 0.02
f = {k.strip(): v.strip() for k, v in (l.split(":", 1) for l in open("/proc/self/sched") if ":" in l)}
print(f"{name}: nr_migrations={f['se.nr_migrations']:>3}  nr_switches={f['nr_switches']:>4}  ko'rilgan CPU'lar={sorted(seen)}")
PY
S=$(python3 -c 'import time; print(time.time() + 0.5)')
for i in 1 2 3 4 5 6; do python3 l32mig.py free$i 3 $S > mig$i.txt & done
taskset -c 2 python3 l32mig.py pinned-cpu2 3 $S > pin.txt
wait
cat mig?.txt pin.txt; rm -f mig?.txt pin.txt
```

```text
free1: nr_migrations=  3  nr_switches= 348  ko'rilgan CPU'lar=[0, 2]
free2: nr_migrations=  1  nr_switches= 359  ko'rilgan CPU'lar=[1]
free3: nr_migrations=  2  nr_switches= 383  ko'rilgan CPU'lar=[0, 1]
free4: nr_migrations=  6  nr_switches= 394  ko'rilgan CPU'lar=[0, 2, 3]
free5: nr_migrations=  5  nr_switches= 315  ko'rilgan CPU'lar=[0, 3]
free6: nr_migrations=  1  nr_switches= 323  ko'rilgan CPU'lar=[3]
pinned-cpu2: nr_migrations=  0  nr_switches= 362  ko'rilgan CPU'lar=[2]
```

Olti task to'rt yadroda 3 soniya aylandi va har biri 1 dan 6 gacha ko'chdi: bu ularning cache'ini buzadi, lekin yadrolar bo'sh qolmasligi uchun kerak. Mixlangan task 0 marta ko'chdi va faqat CPU 2 da ko'rindi. Boshqa takrorlarda mixlangan jarayonda `nr_migrations` 1 chiqdi, ya'ni boshlang'ich ko'chish ham sanaladi.

Per-CPU ko'rinish uchun `mpstat -P ALL 2 1`: CPU 1 va 2 ga mixlangan ikkita hog bilan:

```bash
taskset -c 1 python3 l32hog.py 4 &
taskset -c 2 python3 l32hog.py 4 &
sleep 0.5
mpstat -P ALL 2 1 | grep -E "^[0-9:]+ +(CPU|all|[0-3]) "
wait
```

```text
18:23:46     CPU    %usr   %nice    %sys %iowait    %irq   %soft  %steal  %guest  %gnice   %idle
18:23:48     all   56.02    0.00    1.60    0.00    0.00    1.84    0.25    0.00    0.00   40.29
18:23:48       0   11.68    0.00    3.74    0.00    0.00    6.54    0.47    0.00    0.00   77.57
18:23:48       1   99.50    0.00    0.00    0.00    0.00    0.00    0.50    0.00    0.00    0.00
18:23:48       2  100.00    0.00    0.00    0.00    0.00    0.00    0.00    0.00    0.00    0.00
18:23:48       3   16.42    0.00    2.49    0.00    0.00    0.50    0.00    0.00    0.00   80.60
```

CPU 1 va 2 yuz foizga yaqin band, CPU 0 va 3 da boshqa jarayonlarning kichik yuki. `all` qatori (56%) bu ikki yadroning to'liq bandligini yashiradi: bu ikki yadro hog uchun ajratilganligini faqat per-CPU qatorlar ko'rsatadi.

### Mashq: balancer

Balans algoritmi shunday: eng yuklangan va eng bo'sh navbatni toping, farq yetarli bo'lsa ruxsat etilgan bitta task'ni ko'chiring. Starter faqat bitta task'ni ko'chiradi va affinity'ni hisobga olmaydi:

```os run
// queues[c] - c-chi CPU runqueue'sidagi task nomlari (tartib bilan); allowed[name] - ruxsat etilgan CPU'lar (yo'q bo'lsa hamma).
function rebalance(queues: string[][], allowed: Record<string, number[]>): { queues: string[][]; moves: number } {
  const q = queues.map((x) => [...x]);
  let moves = 0;
  // TODO: takrorlang: eng uzun (hi) va eng qisqa (lo) navbatni toping (teng bo'lsa kichik indeks);
  //   farq < 2 bo'lsa to'xtang; hi dagi birinchi "lo ga ruxsat etilgan" task'ni lo ning oxiriga ko'chiring;
  //   bunday task yo'q bo'lsa to'xtang.
  // Hozir: faqat bitta task'ni 0 -> oxirgi CPU ga ko'chiradi va ruxsatni hisobga olmaydi.
  const last = q.length - 1;
  if (q[0].length >= 2) { q[last].push(q[0].shift()!); moves++; }
  return { queues: q, moves };
}

const r = rebalance([["p", "a", "b", "c"], [], [], []], { p: [0] });
console.log(JSON.stringify(r.queues), "ko'chirishlar:", r.moves);
```

```os test
const q = (a: string[][]) => JSON.stringify(a);
check("8 task bitta CPU'da, 4 CPU: har navbatda 2 task, 6 ko'chirish", () => {
  const r = rebalance([["a", "b", "c", "d", "e", "f", "g", "h"], [], [], []], {});
  return r.queues.every((x) => x.length === 2) && r.moves === 6;
});
check("hamma task CPU 0 ga mixlangan: ko'chirish yo'q", () => {
  const r = rebalance([["a", "b", "c", "d"], [], [], []], { a: [0], b: [0], c: [0], d: [0] });
  return r.moves === 0 && q(r.queues) === q([["a", "b", "c", "d"], [], [], []]);
});
check("mixlangan task boshida turadi, qolganlari ko'chadi", () => {
  const r = rebalance([["p", "a", "b", "c"], [], [], []], { p: [0] });
  return q(r.queues) === q([["p"], ["a"], ["b"], ["c"]]) && r.moves === 3;
});
check("farq 1 bo'lsa tegmaydi", () => {
  const r = rebalance([["a", "b"], ["c"], ["d", "e"], ["f"]], {});
  return r.moves === 0 && q(r.queues) === q([["a", "b"], ["c"], ["d", "e"], ["f"]]);
});
check("boshqa ma'lumot: 2 CPU, 5 va 1 task, a va b mixlangan", () => {
  const r = rebalance([["a", "b", "c", "d", "e"], ["f"]], { a: [0], b: [0] });
  return q(r.queues) === q([["a", "b", "e"], ["f", "c", "d"]]) && r.moves === 2;
});
check("kiruvchi massiv o'zgarmaydi", () => {
  const inp = [["a", "b", "c"], []];
  rebalance(inp, {});
  return q(inp) === q([["a", "b", "c"], []]);
});
```

## Qachon qo'llamaslik kerak

- **Hamma narsani mixlamang.** Darsdagi o'lchovda 6 ishchi bitta CPU'ga mixlanganda 10.7 s, erkin holatda 2.8 s. Mixlash faqat o'lchov ko'rsatsa, masalan latency-sezgir thread uchun alohida ajratilgan yadroda.
- **Maskani aniq yadro raqamlariga bog'lamang.** `taskset -c 0` boshqa mashinada (yoki cgroup cpuset ichida) boshqa ma'noga ega bo'lishi mumkin. Konteynerda CPU raqamlari host'nikidan farq qiladi.
- **Bitta node'li mashinada NUMA sozlamang.** `numactl -H` bitta node ko'rsatsa, `numactl --membind` yoki NUMA balancing sozlash mazmunsiz. Haqiqiy ko'p node'li serverda esa remote access'ni o'lchang va keyin qaror qiling.
- **`all` qatoriga ishonmang.** `mpstat` ning umumiy qatori mixlangan hog'ni yashiradi: per-CPU qatorlarni ko'ring.
- **Modelni haqiqat deb o'ylamang.** Laboratoriyada balans har intervalda bitta task'ni task sonidan kelib chiqib ko'chiradi, cache narxi, domain ierarxiyasi, `newidle` balans va NUMA yo'q.
- **Interval qiymatini ishlab chiqarishga ko'chirmang.** Real kernel'da u domen o'lchamiga bog'liq (`sd_weight` ms) va band CPU'da 16 baravar uzun, uni sysctl bilan sozlash bu darsda ko'rilmadi.

## Production'da

- **Maskani o'qish:** `taskset -cp <pid>` yoki `grep Cpus_allowed_list /proc/<pid>/status`. Hamma thread'lar uchun `taskset -acp <pid>`. Konteynerda cpuset cgroup'ning o'zini ham ko'ring (`/sys/fs/cgroup/.../cpuset.cpus`).
- **Task qaysi CPU'da:** `ps -o pid,psr,comm -p <pid>` va `pidstat -u -p <pid> 1` (CPU ustuni). Ko'chirishlar: `grep nr_migrations /proc/<pid>/sched` yoki `perf stat -e cpu-migrations -- <buyruq>` (software hodisa, ruxsatsiz ishlaydi).
- **Per-CPU yuk:** `mpstat -P ALL 1`. Bir yadro 100%, qolganlari bo'sh bo'lsa avval maskani tekshiring (`taskset`, cpuset), keyin task'lar bitta thread'li ekanligini (bitta thread bitta yadrodan oshib ketmaydi).
- **NUMA:** `numactl -H`, `lscpu | grep NUMA` va `cat /proc/sys/kernel/numa_balancing`. `numastat` va `/proc/<pid>/numa_maps` xotira qayerda turganini ko'rsatadi, bu mashinada ularni tekshirmadik, chunki bitta node.
- **Muammo belgisi:** `nr_migrations` juda tez o'syapti va ishlash tushsa, balans task'ni ping-pong qilyapti (cache buzilishi): maskani toraytirish yoki thread'larni kamaytirish yordam berishi mumkin. O'lchovsiz o'zgartirmang.

## Xulosa

- Linux'da har CPU'ning o'z runqueue'si bor (lock raqobati va cache affinity uchun), shuning uchun task'larni yadrolar o'rtasida kernel tenglashtiradi.
- Task ko'chadi: fork/exec/wakeup'da joylashtirishda, bo'shagan CPU tortib olganda (`newidle`) va tick'dan chaqiriladigan davriy balansda (`sched_balance_rq`), sched domain ierarxiyasi (SMT, MC, NUMA) bo'yicha.
- Affinity (`taskset`, `sched_setaffinity`, cpuset) balansni cheklaydi: real o'lchovda 6 ishchi bitta CPU'ga mixlanganda 10.7 s, erkin holatda 2.8 s.
- Ko'chirish cache'ni buzadi, shuning uchun kernel so'nggi 0.5 ms ishlagan (cache-hot) task'ni ko'chirmaslikka harakat qiladi.
- Bu mashinada bitta NUMA node va `numa_balancing` = 0: NUMA effektini shu yerda o'lchab bo'lmaydi, uni faqat ko'p node'li serverda tekshirish mumkin.
