---
n: 33
slug: context-switch
title: "Context switch, interrupt, softirq va preemption"
summary: "Context switch nimani saqlaydi va qancha turadi: bu mashinada pipe ping-pong bitta CPU'da 1.1 mikrosekund, ikki CPU orasida 14-17 mikrosekund (rescheduling IPI tufayli). Voluntary va involuntary almashishlar (pidstat -w, nr_voluntary_switches), hardirq, softirq, tasklet va workqueue (kworker) farqi, /proc/interrupts va /proc/softirqs, timer tick (HZ=250) va preemption modellari (PREEMPT_NONE, VOLUNTARY, FULL, PREEMPT_DYNAMIC). Laboratoriyada switchCost narxi va preemption bor-yo'qligi, mashqda /proc/stat'dan ctxt, intr va softirq tezliklari hisoblanadi."
duration: 60
sources:
  - id: love-lkd
    note: "Robert Love, 4-bob (Process Scheduling): context_switch(), switch_mm va switch_to, need_resched va user/kernel preemption"
  - id: k-irq
    note: "core-api/irq/concepts: IRQ nima, IRQ raqami va interrupt controller"
  - id: k-workqueue
    note: "core-api/workqueue: work item, worker (kworker) va concurrency-managed workqueue; process context'da bajariladi"
  - id: gregg-sysperf
    note: "Systems Performance: context switch, interrupt va CPU utilization'ni vmstat, pidstat va mpstat bilan o'lchash"
quiz:
  - q: "Darsdagi o'lchovda ikkita hog bitta CPU'ga mixlangan, pidstat -w har biri uchun cswch/s = 0.00 va nvcswch/s = 125.00 ko'rsatdi. Bu nimani bildiradi?"
    options:
      - "Hog'lar I/O kutayotgan edi"
      - "Hog'lar sleep() chaqirgan"
      - "Hog'lar hech qachon bloklanmaydi, ularni tick (HZ=250) siqib chiqaradi: ikki hog uchun jami 250 almashish/s, har biriga 125"
      - "Ikkala hog bir vaqtda ishlayapti"
    answer: 2
    explain: "cswch/s - voluntary (task o'zi blok bo'ldi), nvcswch/s - involuntary (scheduler siqib chiqardi). Hog bloklanmaydi, shuning uchun voluntary 0. Tick har 4 ms da (HZ=250) slice tugaganini ko'radi va task'ni almashtiradi: 250 / 2 = 125 har biriga. Bu 31-darsdagi o'lchovga mos: slice 0.1 ms bo'lsa ham almashish tick bilan cheklangan."
  - q: "Pipe ping-pong bitta CPU'da 2.3 mikrosekund/aylanish, ikki turli CPU orasida 28.7 dan 34.7 gacha chiqdi (va rescheduling IPI soni 47-63 dan 21712-41992 ga sakradi). Sabab nima?"
    options:
      - "Boshqa CPU'dagi task uyg'onishi uchun bo'sh CPU'ni IPI bilan uyg'otish kerak: bu (ayniqsa virtual mashinada) bir necha o'n marta qimmatroq, bitta CPU'da esa wakeup shunchaki navbatga qo'yiladi"
      - "Boshqa CPU sekinroq ishlaydi"
      - "Pipe boshqa CPU'larda ishlamaydi"
      - "Python boshqa CPU'da sekinroq"
    answer: 0
    explain: "RES (Rescheduling interrupts) /proc/interrupts da IPI'ni sanaydi: bitta CPU'da +47, ikki CPU'da +41992. Bo'sh CPU'ni uyg'otish (IPI, hypervisor orqali HLT'dan chiqish) bu o'lchovda har almashishga 14-17 mikrosekund qo'shdi, bitta CPU'da esa 1.1 mikrosekund atrofida (pipe chaqiruvlari bilan). Dastur bir xil, farq faqat uyg'otish yo'lida."
  - q: "Softirq va workqueue haqida qaysi gap to'g'ri?"
    options:
      - "Ikkalasi ham hardirq kontekstida ishlaydi"
      - "Workqueue handler'i interrupt kontekstida ishlaydi va uxlay olmaydi"
      - "Softirq doim kworker thread'da ishlaydi"
      - "Workqueue handler'i kworker thread'ida (process context) ishlaydi va uxlay oladi; softirq esa interrupt chiqishida ishlaydi va uxlay olmaydi (juda ko'p bo'lsa ksoftirqd'ga o'tadi)"
    answer: 3
    explain: "k-workqueue: work item mustaqil worker thread (kworker) kontekstida bajariladi, shuning uchun u process kontekstida: uxlashi, lock olishi mumkin. Softirq hardirq tugagach yoki ksoftirqd/N'da ishlaydi va uxlay olmaydi. kernel/softirq.c (v6.18): softirq 10 marta qayta ishlansa yoki 2 ms o'tsa ksoftirqd uyg'otiladi."
  - q: "Bu mashinada uname -v 'PREEMPT_DYNAMIC' deydi, config'da CONFIG_PREEMPT_NONE=y, cmdline'da preempt= yo'q. PREEMPT_NONE rejimi nimani anglatadi?"
    options:
      - "User-mode kod ham preempt qilinmaydi"
      - "Kernel-mode kod faqat aniq nuqtalarda (cond_resched()) preempt qilinadi, user-mode kod esa istalgan paytda siqib chiqarilishi mumkin"
      - "Hech qanday preemption yo'q, scheduler faqat task bloklanganda ishlaydi"
      - "Faqat real-time task'lar preempt qilinadi"
    answer: 1
    explain: "kernel-parameters: 'none - Limited to cond_resched() calls'. Bu faqat kernel ichidagi uzoq yo'llarga tegishli. User-mode kodni tick va wakeup preemption har doim siqib chiqaradi (pidstat'dagi nvcswch/s shuning uchun bor). Runtime rejim debugfs'dagi sched/preempt faylida, u bu mashinada ulanmagan, shuning uchun biz faqat build standartini bilamiz."
  - q: "Laboratoriyada bulk (30 ms ishi bor, arrival 0) ishlayotganda t=5 da urgent (1 ms, eng yuqori priority) keldi. fifo da urgent 25 ms kutdi, prio da 0. Nima uchun?"
    options:
      - "fifo da urgent'ning priority'si past"
      - "prio siyosati ishni tezroq bajaradi"
      - "fifo da preemption yo'q: bulk tugaguncha (t=30) urgent kutadi, 30 - 5 = 25 ms; prio uyg'onishda hozirgini siqib chiqaradi"
      - "fifo da urgent bulk bilan teng bo'linadi"
    answer: 2
    explain: "fifo non-preemptive: uzoq kernel yo'li (30 ms) preempt qilinmaydigan modelga o'xshaydi. prio uyg'onish paytida solishtiradi va bulk'ni siqib chiqaradi: urgent 0 ms kutadi va t=6 da tugaydi; bulk 1 marta siqilib 31 da tugaydi. rr q=4 oralig'ida: urgent tick'gacha 3 ms kutdi. Real kernel'da farq PREEMPT_NONE (cond_resched'gacha) va PREEMPT/FULL o'rtasida."
  - q: "vmstat'da cs = 898172/s va sy = 17% ko'rindi (ping-pong ishlayotganda), bo'sh mashinada cs 222-229/s edi. To'g'ri xulosa?"
    options:
      - "cs yuqori bo'lsa darhol nosozlik: kernel'ni yangilash kerak"
      - "cs o'zi nosozlik emas: kim chiqarayotganini pidstat -w bilan toping; bu yerda bitta ping-pong jarayoni 227 mingdan ortiq voluntary va 215 ming involuntary almashish/s bergan"
      - "cs faqat disk bilan bog'liq"
      - "sy doim cs ga teng"
    answer: 1
    explain: "Yuqori cs faqat belgi. Manbani topish uchun pidstat -w -p <pid> (cswch/s, nvcswch/s) va tarkibi (voluntary: bloklanish, involuntary: preemption). Bu o'lchovda bitta ping-pong jarayoni 227421 voluntary va 215132 involuntary almashish/s hosil qildi va bir yadroni to'liq band qildi, 'sy' ulushi 17-20%. 900 ming almashish * 1.1 mikrosekund bir CPU-soniya/soniya atrofida."
  - q: "Laboratoriyada ping-pong'da har ish 5 mikrosekund, switchCost 1 mikrosekund bo'lsa foydali ulush 0.83, 12 mikrosekund bo'lsa 0.30. Amaliy xulosa?"
    options:
      - "Switch narxi ahamiyatsiz"
      - "Ishni kichik bo'laklarga bo'lish yaxshiroq"
      - "Task'larni ko'proq CPU'ga tarqatish kerak"
      - "Har uyg'otishda ishni to'plab (batching) kattaroq bo'lakda bajarish, ya'ni uyg'onishlar sonini kamaytirish va bitta CPU'da ushlab turish narxni ulushga nisbatan kichraytiradi"
    answer: 3
    explain: "Foydali ish 5 mikrosekundga teng bo'lganda har almashishning 12 mikrosekundlik narxi 70% ni yeydi. Narxni ish miqdoriga nisbatan kamaytirishning ikki yo'li bor: har uyg'onishda ko'proq ish qilish (batching, vectored I/O) va uyg'otish yo'lini arzonlashtirish (bir CPU'ga mixlash, busy-polling). Bu bir CPU'da 1.1 va ikki CPU'da 14-17 mikrosekund o'lchoviga mos."
task:
  title: "/proc/stat dan ctxt, intr va softirq tezliklari"
  prompt: |
    `statRates(before, after, secs)` funksiyasini yozing. `before` va `after` - `/proc/stat` matni (ikki marta, `secs` soniya oraliq bilan). Funksiya soniyadagi o'zgarishni qaytaradi:

    - `ctxt`: `ctxt` qatori (context switch'lar soni),
    - `intr`: `intr` qatoridagi birinchi son (umumiy interrupt soni; qolgan sonlar alohida manbalar),
    - `softirq`: `softirq` qatoridagi birinchi son (umumiy),
    - `forks`: `processes` qatori (fork'lar soni).

    Har tezlik `(after - before) / secs`. Boshqa qatorlar (`cpu`, `btime` va h.k.) hisobga olinmaydi, qatorlar tartibi har xil bo'lishi mumkin.

    Starter faqat `ctxt` ni hisoblaydi.
  lang: ts
  starter: |
    // before/after - /proc/stat matni (ikki marta, secs soniya oraliq bilan). Soniyadagi tezlik qaytariladi.
    function statRates(before: string, after: string, secs: number) {
      const pick = (text: string, key: string) => {
        for (const line of text.split("\n")) {
          const p = line.trim().split(/\s+/);
          if (p[0] === key) return Number(p[1]);
        }
        return 0;
      };
      // TODO: har kalit uchun (after - before) / secs. Kalitlar: ctxt, intr, softirq va processes (fork).
      //   intr va softirq qatorida birinchi son umumiy hisob, qolganlari alohida manbalar.
      // Hozir: faqat ctxt, qolgani nol.
      return { ctxt: (pick(after, "ctxt") - pick(before, "ctxt")) / secs, intr: 0, softirq: 0, forks: 0 };
    }

    // namuna: /proc/stat formatida, qiymatlari o'ylab topilgan (real chiqish emas)
    const before = "cpu  100 0 50 900 0 0 0 0 0 0\nctxt 1000000\nintr 500000 0 12 7\nsoftirq 80000 1 2 3\nprocesses 1200\n";
    const after = "cpu  300 0 90 1700 0 0 0 0 0 0\nctxt 1600000\nintr 506000 0 15 9\nsoftirq 83000 1 2 3\nprocesses 1260\n";
    const r = statRates(before, after, 2);
    console.log("ctxt/s:", r.ctxt, " intr/s:", r.intr, " softirq/s:", r.softirq, " fork/s:", r.forks);
  solution: |
    // before/after - /proc/stat matni (ikki marta, secs soniya oraliq bilan). Soniyadagi tezlik qaytariladi.
    function statRates(before: string, after: string, secs: number) {
      const pick = (text: string, key: string) => {
        for (const line of text.split("\n")) {
          const p = line.trim().split(/\s+/);
          if (p[0] === key) return Number(p[1]);   // intr va softirq da birinchi son - umumiy
        }
        return 0;
      };
      const rate = (key: string) => (pick(after, key) - pick(before, key)) / secs;
      return { ctxt: rate("ctxt"), intr: rate("intr"), softirq: rate("softirq"), forks: rate("processes") };
    }

    // namuna: /proc/stat formatida, qiymatlari o'ylab topilgan (real chiqish emas)
    const before = "cpu  100 0 50 900 0 0 0 0 0 0\nctxt 1000000\nintr 500000 0 12 7\nsoftirq 80000 1 2 3\nprocesses 1200\n";
    const after = "cpu  300 0 90 1700 0 0 0 0 0 0\nctxt 1600000\nintr 506000 0 15 9\nsoftirq 83000 1 2 3\nprocesses 1260\n";
    const r = statRates(before, after, 2);
    console.log("ctxt/s:", r.ctxt, " intr/s:", r.intr, " softirq/s:", r.softirq, " fork/s:", r.forks);
  solutionNotes: |
    - `/proc/stat` da `intr` va `softirq` qatorlarining birinchi soni umumiy yig'indi, undan keyingilari har manba/har softirq turi uchun alohida hisob. Hamma sonlarni qo'shsangiz yig'indi ikki marta sanaladi.
    - Hamma hisoblagichlar boot'dan beri kumulyativ: bitta suratning o'zi ma'noga ega emas, shuning uchun ikki surat orasidagi farqni oraliqqa bo'lish kerak. Aynan shu `vmstat`, `sar` va `pidstat` ichida qiladigan ish.
    - Kalitni to'liq so'z sifatida solishtiring (`p[0] === key`): `cpu` va `cpu0` qatorlari ham `c` bilan boshlanadi, `startsWith("ctxt")` esa kelajakdagi yangi qator nomlarida xato berishi mumkin.
    - Tezlikni talqin qilishda `cs` o'zi nosozlik emas: uni `pidstat -w` bilan jarayonlar bo'yicha bo'ling va voluntary/involuntary tarkibini ko'ring.
  checklist:
    - "Kalit qatorning birinchi so'zi bo'yicha topiladi"
    - "intr va softirq uchun birinchi (umumiy) son olinadi"
    - "Tezlik (after - before) / secs"
    - "forks `processes` qatoridan olinadi"
---

## Muammo

`vmstat 1` da `cs` ustuni 900 000 ko'rsatyapti, `sy` 17%. Bu yaxshimi yoki yomonmi? Yana bir holat: DB serverining p99 latency'si vaqti-vaqti bilan sakrayapti va kimdir "kernel preempt qilmayapti, shuning uchun" deydi. Uchinchisi: `top` da `si` (softirq) yuqori, lekin hech bir jarayon CPU yemayapti. Bu uch savol bitta mavzuga tegadi: CPU task'dan task'ga qanday o'tadi, o'rtada interrupt nima qiladi va kernel kodi qachon to'xtatilishi mumkin.

Bu dars context switch'ning narxini haqiqiy o'lchov bilan beradi (bitta CPU'da 1.1 mikrosekund, ikki CPU orasida 14-17 mikrosekund), interrupt, softirq va workqueue o'rtasidagi farqni `/proc` da ko'rsatadi va preemption modellarini bu mashinaning kernel config'i bilan bog'laydi. 34-darsdagi `us`, `sy`, `si` ustunlari shu darsning davomi.

## Asosiy g'oya

### Context switch nima

Context switch: CPU bir task'ni to'xtatib, boshqasini davom ettirishi. Robert Love tasvirlaganidek (4-bob), `schedule()` yangi task'ni tanlagach `context_switch()` ikki ish qiladi: address space'ni almashtiradi (`switch_mm`, agar task boshqa jarayonga tegishli bo'lsa) va registrlar, stack pointer'ni saqlab-tiklaydi (`switch_to`). Thread'lar bitta jarayonda address space'ni bo'lishgani uchun ular orasida birinchi qadam kerak emas.

Narx ikki qismdan iborat. To'g'ridan-to'g'ri qism: registrlarni almashtirish, scheduler kodi, bir necha yuz nanosekunddan bir necha mikrosekundgacha. Bilvosita qism: yangi task'ning cache va TLB'si sovuq, ko'pincha to'g'ridan-to'g'ri qismdan katta, lekin uni to'g'ridan-to'g'ri o'lchash qiyin. Quyidagi ping-pong ikkita jarayon pipe orqali bir bayt almashadi: har aylanishda ikkita context switch bo'ladi. Ikki variant: ikkalasi bitta CPU'da yoki turli CPU'larda. Skript ota-jarayonning `nr_switches` va `/proc/interrupts` dagi rescheduling IPI (RES) sonini ham yozadi:

```bash
cat > l33pp.py <<'PY'
import os, sys, time

def res_ipi():  # /proc/interrupts dagi RES: rescheduling IPI soni (hamma CPU)
    for l in open("/proc/interrupts"):
        p = l.split()
        if p and p[0] == "RES:":
            return sum(int(x) for x in p[1:5])

N = int(sys.argv[3]) if len(sys.argv) > 3 else 100000
cpu_a, cpu_b = int(sys.argv[1]), int(sys.argv[2])
p2c, c2p = os.pipe(), os.pipe()
if os.fork() == 0:                      # bola: o'qiydi va javob yozadi
    os.sched_setaffinity(0, {cpu_b})
    for _ in range(N):
        os.read(p2c[0], 1)
        os.write(c2p[1], b"x")
    os._exit(0)
os.sched_setaffinity(0, {cpu_a})
r0, t0 = res_ipi(), time.perf_counter()
for _ in range(N):                      # ota: yozadi va javobni kutadi
    os.write(p2c[1], b"x")
    os.read(c2p[0], 1)
dt, r1 = time.perf_counter() - t0, res_ipi()
os.wait()
f = {k.strip(): v.strip() for k, v in (l.split(":", 1) for l in open("/proc/self/sched") if ":" in l)}
print(f"CPU {cpu_a}<->{cpu_b}: {dt / N * 1e6:5.2f} us/aylanish  ({dt / N / 2 * 1e6:5.2f} us/almashish)  "
      f"nr_switches={f['nr_switches']} voluntary={f['nr_voluntary_switches']}  RES IPI +{r1 - r0}")
PY
for i in 1 2; do python3 l33pp.py 2 2; python3 l33pp.py 1 2; done
```

```text
CPU 2<->2:  2.33 us/aylanish  ( 1.16 us/almashish)  nr_switches=100009 voluntary=64722  RES IPI +47
CPU 1<->2: 34.71 us/aylanish  (17.35 us/almashish)  nr_switches=99924 voluntary=99897  RES IPI +41992
CPU 2<->2:  2.32 us/aylanish  ( 1.16 us/almashish)  nr_switches=100011 voluntary=61317  RES IPI +63
CPU 1<->2: 28.73 us/aylanish  (14.37 us/almashish)  nr_switches=99814 voluntary=99785  RES IPI +21712
```

Bitta CPU'da bir almashish 1.16 mikrosekund (bu yuqori chegara: ichida ikkita `read`/`write` chaqiruvi va Python'ning o'z xarajati ham bor). Ikki CPU orasida esa 14-17 mikrosekund, o'n baravardan ko'p. Sabab `RES` ustunida: boshqa CPU'dagi task'ni uyg'otish uchun o'sha CPU (u bo'sh turgan bo'lsa) IPI bilan uyg'otilishi kerak, virtual mashinada bu hypervisor orqali o'tadi. Bitta CPU'da esa uyg'otish shunchaki navbatga qo'yish: IPI +47, +63. Dastur o'zgarmadi, farq faqat uyg'otish yo'lida.

Ikkinchi kuzatuv: bitta CPU'da `voluntary` faqat 61-65 ming, 100 mingdan kam. Qolgan 35-39 mingi involuntary, ya'ni preemption. Sababi 31-darsdagi wakeup preemption: ota pipe'ga yozib bolani uyg'otganda, bolaning deadline'i erta bo'lgani uchun u otani darhol siqib chiqaradi, ota hali o'z `read`'iga yetib bloklanmagan. Turli CPU'larda har task o'z navbatida bloklanadi va hammasi voluntary.

### Voluntary va involuntary

Task CPU'ni ikki xil yo'l bilan yo'qotadi. **Voluntary**: u o'zi bloklandi (I/O, `sleep`, lock, bo'sh pipe'dan o'qish). **Involuntary**: scheduler uni siqib chiqardi (slice tugadi yoki ustun task uyg'ondi). `/proc/<pid>/sched` da `nr_voluntary_switches` va `nr_involuntary_switches`, `/proc/<pid>/status` da `voluntary_ctxt_switches` va `nonvoluntary_ctxt_switches`, `pidstat -w` da `cswch/s` va `nvcswch/s`. Tarkib tashxis beradi: yuqori voluntary task I/O yoki lock bilan bog'liq, yuqori involuntary esa CPU uchun raqobat belgisi.

### Interrupt: hardirq, softirq, workqueue

Qurilma yoki taymer CPU'ga IRQ yuboradi (k-irq: IRQ - qurilmadan kelgan so'rov, IRQ raqami esa kernel'dagi identifikator). CPU hozirgi kodni to'xtatib, **hardirq** handler'ni bajaradi. Handler uxlay olmaydi va eng qisqa bo'lishi kerak, shuning uchun u ishning katta qismini kechiktiradi. Kechiktirishning uch usuli bor:

- **Softirq** (va ustiga qurilgan tasklet): hardirq tugagach darhol, interrupt kontekstida ishlaydi, uxlay olmaydi. Turlari `/proc/softirqs` da: `HI`, `TIMER`, `NET_TX`, `NET_RX`, `BLOCK`, `IRQ_POLL`, `TASKLET`, `SCHED`, `HRTIMER`, `RCU`. `SCHED` - bu 32-darsdagi load balancing softirq'i. Agar softirq 10 martadan ko'p qayta ishlansa yoki 2 ms dan oshsa (`kernel/softirq.c`, v6.18), qolgani har CPU'ning `ksoftirqd/N` thread'iga o'tkaziladi, shunda foydalanuvchi task'lari och qolmaydi.
- **Workqueue**: `kworker/*` thread'lari. Work item mustaqil worker kontekstida bajariladi (k-workqueue), ya'ni process kontekstida: uxlay oladi, lock olishi mumkin. Mas'uliyatli yoki uxlaydigan ish shu yerga tushadi.
- **Threaded IRQ**: handler'ning o'zi kernel thread'da ishlaydi. Config'da `CONFIG_IRQ_FORCED_THREADING=y`, lekin `threadirqs` cmdline'da yo'q, shuning uchun majburan yoqilmagan.

Interrupt context-switch emas (task almashmaydi), lekin hozirgi task'ning CPU vaqtini "qarzga oladi". Bu vaqt `mpstat` da `irq` va `soft` ustunlarida ko'rinadi.

### Timer tick va preemption

Kernel scheduler'ni uch xil sabab bilan chaqiradi. Task bloklanadi (voluntary). Taymer tick'i slice tugaganini ko'radi. Yoki biror task uyg'onib hozirgisidan ustun chiqadi (wakeup preemption). Ikkinchi va uchinchi holatda scheduler `TIF_NEED_RESCHED` bayrog'ini qo'yadi va haqiqiy almashish **keyingi preemption nuqtasida** bo'ladi: interrupt'dan yoki system call'dan user-mode'ga qaytishda. Kernel-mode kod esa preemption modeliga bog'liq. Kernel hujjati (kernel-parameters) `preempt=` uchun shunday yozadi: `none` - faqat `cond_resched()` chaqiruvlarida, `voluntary` - `cond_resched()` va `might_sleep()` da, `full` - preempt-disable qilinmagan har joyda.

Bu mashinada: `uname -v` = `PREEMPT_DYNAMIC`, build standarti `CONFIG_PREEMPT_NONE=y`, tick `CONFIG_HZ=250` (4 ms), tick'siz idle (`NO_HZ_IDLE`).

```bash
uname -v
zcat /proc/config.gz | grep -E "^CONFIG_(PREEMPT_NONE|PREEMPT_VOLUNTARY|PREEMPT|PREEMPT_DYNAMIC|HZ|NO_HZ_IDLE|IRQ_FORCED_THREADING)="
grep -o "preempt=[a-z]*\|threadirqs" /proc/cmdline || echo "cmdline da preempt= va threadirqs yo'q"
ps -eo pid,comm | grep -E "ksoftirqd/[0-3]|kworker/[0-3]:[0-9]+$" | head -8
```

```text
#1 SMP PREEMPT_DYNAMIC @0
CONFIG_IRQ_FORCED_THREADING=y
CONFIG_NO_HZ_IDLE=y
CONFIG_PREEMPT_NONE=y
CONFIG_PREEMPT_DYNAMIC=y
CONFIG_HZ=250
cmdline da preempt= va threadirqs yo'q
   14 ksoftirqd/0
   24 ksoftirqd/1
   29 ksoftirqd/2
   34 ksoftirqd/3
16548 kworker/3:2
```

`PREEMPT_DYNAMIC` rejimni boot'da `preempt=` bilan tanlashga imkon beradi. Cmdline'da u yo'q, shuning uchun build standarti (`none`) ishlashi kutiladi, lekin runtime qiymatini ko'rib bo'lmaydi: u debugfs ostidagi `sched/preempt` da, debugfs esa bu mashinada ulanmagan. Bu hisobotda ham aniq yoziladi.

## Chuqurroq: interrupt'lar jadvali va narxning ko'rinishi

### /proc/interrupts va /proc/softirqs

`/proc/interrupts` har IRQ uchun har CPU'dagi hisobni ko'rsatadi. Qurilma qatorlari (bu mashinada virtio-req, virtio-input, virtio-output va boshqalar) hamda maxsus qatorlar: `LOC` (local timer, tick), `RES` (rescheduling IPI), `CAL` (function call IPI: boshqa CPU'ga funksiya bajartirish), `TLB` (TLB shootdown). Tick `LOC` da ko'rinadi: band CPU'da soniyasiga HZ ga, ya'ni 250 ga yaqin, bo'sh CPU'da `NO_HZ_IDLE` tufayli kamroq. `/proc/softirqs` esa ularning ostidagi softirq turlari. Quyidagi skript ikki surat orasidagi farqni soniyaga hisoblaydi (CPU 1 ga mixlangan hog ishlayotganda):

```bash
cat > l33delta.py <<'PY'
import time

def snap():
    out = {}
    for l in open("/proc/interrupts"):
        p = l.split()
        if p and p[0] in ("LOC:", "RES:", "CAL:", "TLB:"):
            out[p[0][:-1]] = [int(x) for x in p[1:5]]
    for l in open("/proc/softirqs"):
        p = l.split()
        if p and p[0] in ("TIMER:", "SCHED:", "RCU:", "NET_RX:", "BLOCK:"):
            out[p[0][:-1]] = [int(x) for x in p[1:5]]
    for l in open("/proc/stat"):
        if l.startswith("ctxt "):
            out["ctxt"] = [int(l.split()[1])]
    return out

a = snap(); t0 = time.time(); time.sleep(2); b = snap(); dt = time.time() - t0
print(f"{'':8s}  CPU0   CPU1   CPU2   CPU3   (1 soniyada, {dt:.1f} s oraliq)")
for k in ("LOC", "RES", "CAL", "TLB", "TIMER", "SCHED", "RCU", "NET_RX", "BLOCK"):
    print(f"{k:8s}" + "".join(f"{(y - x) / dt:7.0f}" for x, y in zip(a[k], b[k])))
print("ctxt/s  ", round((b["ctxt"][0] - a["ctxt"][0]) / dt))
PY
taskset -c 1 python3 l32hog.py 4 & sleep 0.3; python3 l33delta.py; wait
```

```text
          CPU0   CPU1   CPU2   CPU3   (1 soniyada, 2.0 s oraliq)
LOC         302    254    314    263
RES        6812      4   3322      8
CAL       16028      4  12412    248
TLB          39      4     91    189
TIMER        47     22     66     54
SCHED       187      9    170     84
RCU         141    148    108    165
NET_RX        0      0     11     11
BLOCK         0      0      0  21675
ctxt/s   117433
```

Mashina boshqa jarayonlar bilan bo'lishilgan (CPU 3 da `BLOCK` 21675/s: kimdir diskka yozyapti, `ctxt/s` 117 mingga yetgan), shuning uchun faqat tartiblarni o'qing. CPU 1 (mixlangan hog) uchun `LOC` 254/s: tick HZ=250 ga mos. Boshqa CPU'larda `LOC` 263-314: ularda ham band task bor. `RES` va `CAL` CPU 1 da deyarli nol, chunki unga hech kim task yoki funksiya yubormayapti, CPU 0 va 2 da esa ko'p: sababi, ehtimol, mashinadagi boshqa jarayonlar (buni alohida tekshirmadik). `SCHED` softirq load balancing'ni bildiradi (32-dars), hog bo'lgan CPU 1 da 9/s: band CPU'da balans kam bo'ladi.

### Qaysi jarayon almashish chiqaryapti

Tarkibni jarayon bo'yicha ko'rish uchun `pidstat -w`. Quyida ikkita hog CPU 1 da, ping-pong CPU 2 da; avval bo'sh mashinada `vmstat`, keyin yuk bilan:

```bash
echo "--- ping-pong yo'q"
vmstat 1 3 | sed 3d                                         # birinchi qator: boot'dan beri o'rtacha, tashlaymiz
taskset -c 1 python3 l32hog.py 8 & H1=$!                  # ikkita hog bitta CPU'da
taskset -c 1 python3 l32hog.py 8 & H2=$!
python3 l33pp.py 2 2 3000000 > /dev/null & PP=$!           # ping-pong CPU 2 da
sleep 1
echo "--- hog, hog, ping-pong"
pidstat -w -p $H1,$H2,$PP 2 1 | grep -v Average | grep -E "UID|^[0-9:]+ +[0-9]+ "
vmstat 1 3 | sed 3d
wait
```

```text
--- ping-pong yo'q
procs -----------memory---------- ---swap-- -----io---- -system-- -------cpu-------
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu
 0  0      0 11703320 304020 3028324    0    0     0     0  257  222  0  0 100  0  0  0
 0  0      0 11703320 304020 3028324    0    0     0     0  267  229  0  0 100  0  0  0
--- hog, hog, ping-pong
18:33:26      UID       PID   cswch/s nvcswch/s  Command
18:33:28        0      4932      0.00    125.00  python3
18:33:28        0      4933      0.00    125.50  python3
18:33:28        0      4934 227421.00 215132.50  python3
procs -----------memory---------- ---swap-- -----io---- -system-- -------cpu-------
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu
 5  0      0 11687040 304020 3028356    0    0     0   204 1087 898172 37 17 45  0  0  0
 5  0      0 11622376 304020 3028368    0    0     0     0 1042 894871 55 20 25  0  0  0
```

Ikkita hog hech qachon bloklanmaydi: `cswch/s` = 0, `nvcswch/s` = 125 va 125.5. Tick 250 Hz da slice tugashini ko'radi va ikkala task orasida almashtiradi: 250 / 2 = 125 har biriga. Bu 31-darsdagi o'lchovga to'g'ri keladi: slice 0.1 ms bo'lsa ham ~4 ms da almashish. Ping-pong'ning ota jarayoni esa soniyasiga 227 mingdan ortiq voluntary va 215 mingdan ortiq involuntary almashish yaratdi; bola jarayon ham shunga yaqin (`pidstat` da u ko'rsatilmagan, chunki faqat uchta PID so'ralgan), ya'ni ikkalasi birgalikda ~885 ming: bu `vmstat` dagi `cs` = 898172 ning deyarli hammasi. Bo'sh mashinada `cs` 222-229/s edi. Shuning uchun "cs = 900 ming" faqat belgi, tashxis emas: bu yerda sabab bitta jarayon va hech qanday nosozlik yo'q (tezlikka 1.1 mikrosekund narxini ko'paytirsangiz, bir butun CPU-soniya/soniya atrofida chiqadi).

## Misol: laboratoriya va mashq

### Switch narxi va ish miqdori

Ikki task (A va B) navbatma-navbat 5 mikrosekund ishlab, 5 mikrosekund bloklanadi: pipe ping-pong'ning modeli. Har almashish `switchCost` ga tushadi. Real o'lchovdan: 0.001 ms (1 mikrosekund) bitta CPU'ga, 0.012 va 0.017 ms ikki CPU orasidagi uyg'otish narxiga (o'lchovda 14-17 mikrosekund) yaqin qiymatlar:

```os run
// ikki task navbatma-navbat 0.005 ms (5 mikrosekund) ishlaydi va 0.005 ms bloklanadi: pipe ping-pong
const mk = () => ["A", "B"].map((name, i) => ({ name, arrival: i * 0.005, bursts: Array.from({ length: 201 }, () => 0.005) }));
const rows = [0, 0.001, 0.005, 0.012, 0.017].map((c) => {
  const r = os.sched.run(mk(), "fifo", { switchCost: c });
  const sw = r.timeline.filter((s) => s.task === "(switch)");
  const swTime = sw.reduce((a, s) => a + s.end - s.start, 0);
  return { "switchCost (ms)": c, almashishlar: sw.length, "almashish vaqti": +swTime.toFixed(2), makespan: r.end, "foydali ulush": +(1 - swTime / r.end).toFixed(2) };
});
os.table(rows);
```

```text
 switchCost (ms) | almashishlar | almashish vaqti | makespan | foydali ulush
-----------------+--------------+-----------------+----------+---------------
 0               | 0            | 0               | 1.01     | 1
 0.001           | 201          | 0.2             | 1.211    | 0.83
 0.005           | 201          | 1               | 2.015    | 0.5
 0.012           | 201          | 2.41            | 3.422    | 0.3
 0.017           | 201          | 3.42            | 4.427    | 0.23
```

Almashishlar soni har safar bir xil (201), lekin ularning narxi ish miqdorining o'ziga yaqinlashgani sari foydali ulush tushadi: 1 mikrosekundda 0.83, 5 da 0.50, 12 da 0.30, 17 da 0.23. Real o'lchovdagi bitta CPU va ikki CPU orasidagi farq (1.1 ga qarshi 14-17 mikrosekund) shu jadvalning birinchi va to'rtinchi-beshinchi qatorlariga mos: CPU ishining 83% i yoki 23-30% i foydali. Shuning uchun mayda ish bo'laklari bilan ko'p thread orasida ping-pong qiladigan dasturlar bitta CPU'ga mixlanganda tezlashadi, katta bo'laklarga to'plansa esa narx ulushi kichrayadi. Modelning cheklovi: `switchCost` faqat to'g'ridan-to'g'ri narxni beradi (cache/TLB sovishi yo'q) va 1 mikrosekunddan ingichka qiymatda (men 0.0012 ni sinadim) "juda ko'p hodisa" xatosi bilan to'xtaydi, shuning uchun qiymatlar butun mikrosekundga yaxlitlandi.

### Preemption bor yo'qligi

`bulk` 30 ms CPU talab qiladi (uzoq kernel yo'li kabi), t=5 da kutilmagan `urgent` (1 ms ish, yuqori ustuvorlik) keladi. Uch xil siyosat: preemption yo'q (`fifo`), faqat tick'da (RR quantum 4 ms, tick = 4 ms) va uyg'onishda darhol (`prio`):

```os run
// bulk: 30 ms CPU (uzoq kernel yo'li); urgent: t=5 da keladi, 1 ms ishi bor va eng yuqori ustuvorlikda
const mk = () => [
  { name: "bulk", arrival: 0, burst: 30, prio: 5 },
  { name: "urgent", arrival: 5, burst: 1, prio: 1 },
];
const rows = ([
  ["fifo (preemption yo'q)", "fifo", {}],
  ["rr, quantum 4 (faqat tick'da)", "rr", { quantum: 4 }],
  ["prio (uyg'onishda preempt)", "prio", {}],
] as const).map(([name, policy, opts]) => {
  const r = os.sched.run(mk(), policy, { ...opts });
  const u = r.tasks.find((t) => t.name === "urgent")!;
  const b = r.tasks.find((t) => t.name === "bulk")!;
  return { rejim: name, "urgent kutdi": u.response, "urgent tugadi": u.finish, "bulk tugadi": b.finish, "bulk siqildi": b.involuntary };
});
os.table(rows);
os.sched.run(mk(), "prio", { trace: true }).gantt({ scale: 1, to: 34 });
```

```text
 rejim                         | urgent kutdi | urgent tugadi | bulk tugadi | bulk siqildi
-------------------------------+--------------+---------------+-------------+--------------
 fifo (preemption yo'q)        | 25           | 31            | 30          | 0
 rr, quantum 4 (faqat tick'da) | 3            | 9             | 31          | 1
 prio (uyg'onishda preempt)    | 0            | 6             | 31          | 1
bulk   |#####.#########################
urgent |     #
       +----------------------------------
        0                               34  ms (1 belgi = 1 ms)
```

`fifo` da `urgent` 25 ms kutdi: `bulk` tugamaguncha (t=30) hech narsa o'zgarmaydi, bu `PREEMPT_NONE` kernel'ning uzoq kernel yo'lidagi holatiga o'xshaydi. RR 4 ms tick'da 3 ms kutdi (keyingi tick t=8 da), `prio` esa darhol siqib chiqardi (0 ms). Narxi: `bulk` ikki holatda ham bir marta siqildi va 31 da tugadi. Real kernel'da farq faqat kernel-mode kod uchun: user-mode kod `PREEMPT_NONE` da ham tick va wakeup preemption bilan siqib chiqariladi (yuqoridagi `nvcswch/s`).

### Mashq: /proc/stat tezliklari

`vmstat`, `sar` va `pidstat` ichida qiladigan ishni o'zingiz bajaring: `/proc/stat` ning ikki surati orasidagi `ctxt`, `intr`, `softirq` va `processes` farqini soniyaga aylantiring. Starter faqat `ctxt` ni hisoblaydi:

```os run
// before/after - /proc/stat matni (ikki marta, secs soniya oraliq bilan). Soniyadagi tezlik qaytariladi.
function statRates(before: string, after: string, secs: number) {
  const pick = (text: string, key: string) => {
    for (const line of text.split("\n")) {
      const p = line.trim().split(/\s+/);
      if (p[0] === key) return Number(p[1]);
    }
    return 0;
  };
  // TODO: har kalit uchun (after - before) / secs. Kalitlar: ctxt, intr, softirq va processes (fork).
  //   intr va softirq qatorida birinchi son umumiy hisob, qolganlari alohida manbalar.
  // Hozir: faqat ctxt, qolgani nol.
  return { ctxt: (pick(after, "ctxt") - pick(before, "ctxt")) / secs, intr: 0, softirq: 0, forks: 0 };
}

// namuna: /proc/stat formatida, qiymatlari o'ylab topilgan (real chiqish emas)
const before = "cpu  100 0 50 900 0 0 0 0 0 0\nctxt 1000000\nintr 500000 0 12 7\nsoftirq 80000 1 2 3\nprocesses 1200\n";
const after = "cpu  300 0 90 1700 0 0 0 0 0 0\nctxt 1600000\nintr 506000 0 15 9\nsoftirq 83000 1 2 3\nprocesses 1260\n";
const r = statRates(before, after, 2);
console.log("ctxt/s:", r.ctxt, " intr/s:", r.intr, " softirq/s:", r.softirq, " fork/s:", r.forks);
```

```os test
const snap = (ctxt: number, intr: string, softirq: string, procs: number, order = 0) => {
  const lines = ["cpu  10 0 5 100 0 0 0 0 0 0", "cpu0 10 0 5 100 0 0 0 0 0 0", `ctxt ${ctxt}`, "btime 1700000000", `processes ${procs}`, `intr ${intr}`, `softirq ${softirq}`];
  if (order) lines.reverse();
  return lines.join("\n") + "\n";
};
check("ctxt tezligi", () => {
  const r = statRates(snap(1000, "50 1 2", "10 1", 100), snap(61000, "50 1 2", "10 1", 100), 2);
  return Math.abs(r.ctxt - 30000) < 1e-9;
});
check("intr: birinchi (umumiy) son, qolganlari emas", () => {
  const r = statRates(snap(0, "1000 500 500", "10 1", 0), snap(0, "1600 900 700", "10 1", 0), 3);
  return Math.abs(r.intr - 200) < 1e-9;
});
check("softirq: birinchi (umumiy) son", () => {
  const r = statRates(snap(0, "0", "5000 1 2 3", 0), snap(0, "0", "5600 9 9 9", 0), 2);
  return Math.abs(r.softirq - 300) < 1e-9;
});
check("forks: processes qatori", () => {
  const r = statRates(snap(0, "0", "0", 1200), snap(0, "0", "0", 1260), 2);
  return Math.abs(r.forks - 30) < 1e-9;
});
check("boshqa ma'lumot: kasr oraliq va qatorlar teskari tartibda", () => {
  const r = statRates(snap(200, "100 4", "50 1", 10, 1), snap(1200, "300 9", "90 2", 14, 1), 0.5);
  return Math.abs(r.ctxt - 2000) < 1e-9 && Math.abs(r.intr - 400) < 1e-9 && Math.abs(r.softirq - 80) < 1e-9 && Math.abs(r.forks - 8) < 1e-9;
});
```

## Qachon qo'llamaslik kerak

- **Yuqori `cs` ni darhol nosozlik deb hisoblamang.** Bu o'lchovda 898 ming almashish/s bitta oddiy ping-pong juftligidan (ota va bola) edi. Manbani `pidstat -w` bilan toping va voluntary/involuntary tarkibini ko'ring.
- **Narxni bitta raqamga bog'lamang.** 1.1 mikrosekund bitta CPU'da pipe ping-pong uchun, ikki CPU orasida 14-17, boshqa dasturda va boshqa mashinada (jismoniy server, boshqa hypervisor) boshqa bo'ladi. Qaror uchun o'z yukingizda o'lchang.
- **Preemption model'ini taxmin qilmang.** `uname -v` va config build standartini aytadi, `preempt=` cmdline uni o'zgartirishi mumkin, runtime qiymat debugfs'da. Ularni tekshirmasdan "kernel preempt qilmayapti" deyish xato.
- **Hardirq handler'ga og'ir ish qo'ymang.** U uxlay olmaydi va boshqa interrupt'larni kechiktiradi: ishni softirq yoki workqueue'ga o'tkazing. Uxlashi mumkin bo'lgan ish faqat workqueue (process context) yoki threaded IRQ'ga mos.
- **IPI'ni yashirin xarajat deb unutmang.** Ko'p CPU'li dasturda har uyg'otish IPI'ga olib kelishi mumkin (`RES`); mayda ping-pong ko'p CPU'da bitta CPU'dagidan o'n baravar qimmat bo'lishi o'lchandi.
- **Modelni haqiqat deb o'ylamang.** Laboratoriyada interrupt, softirq, cache/TLB sovishi va kernel preemption nuqtalari yo'q; `switchCost` faqat to'g'ridan-to'g'ri narxni beradi, preemption esa siyosat bo'yicha belgilanadi.

## Production'da

- **Umumiy tezlik:** `vmstat 1` (`in` = interrupts/s, `cs` = context switch/s, `sy`), `grep ctxt /proc/stat` ikki marta. `sar -w` ham `cswch/s` beradi (sysstat o'rnatilgan bo'lsa).
- **Jarayon bo'yicha:** `pidstat -w -p <pid> 1` (cswch/s, nvcswch/s), `pidstat -wt` thread'lar bo'yicha. Yuqori voluntary: I/O yoki lock kutish. Yuqori involuntary: CPU uchun raqobat yoki wakeup preemption.
- **Interrupt manbalari:** `/proc/interrupts` va `/proc/softirqs` ikki marta olib farqini hisoblang (mashq shu). Bir CPU'da ko'p `NET_RX` bo'lsa, tarmoq interrupt'lari bitta yadroga bog'langan bo'lishi mumkin: `/proc/irq/<n>/smp_affinity` ni ko'ring (k-irq va irq-affinity hujjatlari).
- **Kernel thread'lari:** `ps -eo pid,comm | grep -E "ksoftirqd|kworker"`. `ksoftirqd/N` CPU yeyotgan bo'lsa, softirq yuki hardirq chiqishidagi byudjetdan oshib ketgan (tarmoq yoki block).
- **Narxni baholash:** `perf stat -e context-switches,cpu-migrations -- <buyruq>` (software hodisalar). Narxning o'zi uchun shu darsdagidek ping-pong o'lchang, uni bir xil mixlash va turli mixlash bilan.
- **Latency tashxisi:** wakeup latency uchun avval uyg'onishdan CPU'ga chiqishgacha kechikishni o'lchang (31-darsdagi probe). Preemption model'ini o'zgartirishdan oldin `preempt=` va config'ni tekshiring, alohida server uchun emas, butun parkni yig'ib.

## Xulosa

- Context switch task'larni almashtiradi (`switch_mm`, `switch_to`): o'lchovda bitta CPU'da 1.1 mikrosekund atrofida, ikki CPU orasida 14-17 mikrosekund, chunki bo'sh CPU'ni IPI bilan uyg'otish kerak (RES hisobi).
- Voluntary almashish task bloklanganda, involuntary scheduler siqib chiqarganda bo'ladi (`pidstat -w`: cswch/s, nvcswch/s). Ikki hog bitta CPU'da har biri 125 nvcswch/s oldi: tick HZ=250 ni bo'lishdi.
- Hardirq qisqa, uxlay olmaydi. Ishning qolgani softirq'ga (interrupt chiqishida, ksoftirqd'ga o'tishi mumkin) yoki workqueue'ga (kworker, process context, uxlashi mumkin) o'tadi. `/proc/interrupts` va `/proc/softirqs` kumulyativ hisoblagich: tezlik ikki surat farqidan.
- Preemption bayroq (`TIF_NEED_RESCHED`) qo'yilgach keyingi preemption nuqtasida amalga oshadi. Bu mashinada `PREEMPT_DYNAMIC` va build standarti `PREEMPT_NONE`: kernel-mode kod `cond_resched()` nuqtalarida preempt qilinadi, user-mode kod esa tick va wakeup preemption bilan har doim.
- Yuqori `cs` o'zi nosozlik emas: manbani `pidstat -w` bilan topib, narxni ish miqdoriga nisbatan baholang.
