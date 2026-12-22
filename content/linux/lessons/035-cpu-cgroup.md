---
n: 35
slug: cpu-cgroup
title: "CPU cgroup va throttling: cpu.max va Kubernetes limitlari"
summary: "CFS bandwidth control: har period ichida cgroup quota mikrosekund CPU oladi, tugagach keyingi period'gacha throttle bo'ladi. Bu mashinada cgroup v1 cpu kontrolleri bilan o'lchangan: quota qattiq tavan (50 ms / 100 ms = 0.50 CPU, 200 ms / 100 ms = 2.01 CPU), 3 hog va probe bitta cgroup'da quota 100 ms / 100 ms bo'lsa uyg'onish kechikishi 74 ms gacha, 10 ms / 10 ms da kamroq; cpu.shares 2048 va 1024 raqobatda 6.65 : 3.33 s. Kubernetes requests va limits ning cpu.shares, cpu.weight, cpu.cfs_quota_us va cpu.max ga aylanishi, cpu.stat dan throttle ulushini hisoblash."
duration: 60
sources:
  - id: k-cgroup-v2
    note: "cgroup-v2, CPU bo'limi: cpu.weight (standart 100), cpu.max ('$MAX $PERIOD', standart 'max 100000'), cpu.max.burst va cpu.stat (nr_periods, nr_throttled, throttled_usec)"
  - id: k-sched-bwc
    note: "CFS Bandwidth Control: quota va period, per-CPU slice (5 ms), throttling, burst, v1 fayllari (cpu.cfs_quota_us, cpu.cfs_period_us, cpu.stat) va keng ko'lamli misollar"
  - id: k8s-resources
    note: "Kubernetes: cpu limitlari throttling bilan amalga oshiriladi, 1 CPU = 1 yadro, 100m = 0.1 CPU (millicpu)"
quiz:
  - q: "Kubernetes'da container uchun limits.cpu: 500m yozildi. Default period bilan kernel'da (cgroup v1) qanday qiymat paydo bo'ladi?"
    options:
      - "`cpu.shares = 500`: limit nisbiy og'irlik sifatida yoziladi"
      - "`cfs_quota_us` 500000, period 1000000: har 1 s da 500 ms"
      - "`cfs_quota_us` 50000, period 100000: 100 ms da 50 ms"
      - "Hech qanday qiymat: limit scheduler'ga maslahat, xolos"
    answer: 2
    explain: "kubelet'ning MilliCPUToQuota funksiyasi: quota = milliCPU * period / 1000, period = 100000 mikrosekund (kubelet'dagi helpers_linux.go). 500m uchun 50000. Bu qattiq tavan: k8s-resources 'cpu limit kernel majburlaydigan qattiq limit' deydi. cpu.shares esa requests'dan olinadi (500m uchun 512). cgroup v2 da xuddi shu qiymatlar `cpu.max` = '50000 100000' ko'rinishida yoziladi."
  - q: "3 ta hog va 1 ta probe bitta cgroup'da, quota 100 ms / period 100 ms (1 CPU, mashinada 4 CPU bor). Probe 1 ms uxlab p50 = 1.08 ms, p99 = 28.23 ms, max = 74.39 ms oldi (cheklovsizda p99 = 1.17). Sabab nima?"
    options:
      - "3 hog quota'ni 33 ms da yeb, butun cgroup throttle bo'ladi"
      - "Probe Python'da yozilgan, interpretator sekin uyg'ongan"
      - "4 CPU'ning uchtasi band, probe'ga bo'sh yadro yetmaydi"
      - "`sleep` aniqligi past: 1 ms uyqu 28 ms gacha cho'ziladi"
    answer: 0
    explain: "Quota cgroup bo'yicha umumiy: 3 ta hog parallel ishlab 100 ms quota'ni atigi 100/3 = 33 ms devor vaqtida yeydi, keyin period tugaguncha butun cgroup (probe ham) to'xtatiladi. cpu.stat: nr_periods 101, nr_throttled 100: deyarli har period'da throttle. CPU yetishmasligi emas: boshqa 3 CPU bo'sh edi, probe vaqt o'tgani uchun emas, cgroup limiti uchun to'xtadi."
  - q: "cpu.shares 2048 va 1024 bo'lgan ikki cgroup, ikkalasida bittadan hog, hammasi CPU 3 ga mixlangan: 6.65 s va 3.33 s oldi (nisbat 2:1). Agar ikkinchi cgroup bo'sh turganda birinchisi yolg'iz ishlasa nima bo'ladi?"
    options:
      - "U 66% CPU oladi, qolgani bo'sh cgroup uchun zaxirada turadi"
      - "U CPU'ning 50% ini oladi: 2048 bitta yadroning yarmiga teng"
      - "Nisbat 2:1 saqlanadi: vaqtning uchdan biri bekor o'tadi"
      - "U butun CPU'ni oladi: shares raqobatdagina ta'sir qiladi"
    answer: 3
    explain: "cpu.shares (v2 da cpu.weight) nisbiy og'irlik: scheduler uni faqat bir necha runnable entity CPU uchun raqobatlashganda ishlatadi (30-31-darslardagi weight). Raqobat yo'q bo'lsa hamma CPU bitta cgroup'ga ketadi. Qattiq tavan uchun cpu.max (v1 da cpu.cfs_quota_us) kerak, u bo'sh CPU bo'lsa ham to'xtatadi."
  - q: "4 ta hog, quota 200 ms / 100 ms, 10 soniya. cpu.stat: nr_periods 100, nr_throttled 100, throttled_time 19.76 s. Throttled vaqt 10 soniyalik devor vaqtidan ancha katta. Nega?"
    options:
      - "O'lchov xato: throttle vaqti devor vaqtidan katta bo'la olmaydi"
      - "Quota sabab hog'lar 20 soniya ishlagan va shu vaqt hisobga kirgan"
      - "Vaqt har CPU runqueue'si bo'yicha alohida qo'shiladi: 4 x 5 s atrofida"
      - "`throttled_time` millisekundda yoziladi, shuning uchun 19.76 aslida kichik"
    answer: 2
    explain: "throttled_time (v2 da throttled_usec) per-CPU cfs_rq'larning throttle vaqti yig'indisi. Har hog 10 s ning yarmini ishladi (CPU 5.0 s atrofida) va yarmini throttled holatda o'tkazdi: 4 * 5 = 20 s, o'lchov 19.76. Shuning uchun throttled_time / devor vaqti 'o'rtacha necha runqueue throttled' ni beradi (1.98), foiz emas. Umumiy CPU 2.01 CPU, ya'ni quota 200 ms / 100 ms = 2 CPU."
  - q: "Servis o'rtacha 25% CPU ishlatadi (limit 1000m), lekin p99 latency yuqori va container_cpu_cfs_throttled_periods_total tez o'smoqda. Eng to'g'ri tushuntirish?"
    options:
      - "Monitoring xato: o'rtacha 25% bo'lsa, throttle bo'lishi mumkin emas"
      - "Quota har period'da hisoblanadi: qisqa burst uni tugatib qo'yadi"
      - "1000m limit juda katta, scheduler shunday limitni bo'lib-bo'lib beradi"
      - "Throttle xotira limitiga yaqinlashganda CPU'ni sekinlatish uchun yoqiladi"
    answer: 1
    explain: "Darsdagi o'lchov shuni ko'rsatadi: bitta cgroup'da 3 hog quota'ni 33 ms da yeydi va 67 ms to'xtaydi. O'rtacha band bo'lish (CPU time / devor vaqti) period ichidagi burst'ni yashiradi. Tekshiruv: nr_throttled / nr_periods va throttled vaqt. Chora: limitni oshirish, quota'ni burst'ni qoplaydigan qilish, thread'lar sonini cheklash, kichikroq period yoki cpu.max.burst."
  - q: "Laboratoriyada 3 hog va qisqa so'rovlar bitta cgroup'da. Quota 100 / period 100 da so'rov max 59 ms, quota 10 / period 10 da (bir xil 1 CPU) 8.75 ms. Nega?"
    options:
      - "quota 10 va period 10 jami ko'proq CPU beradi, shuning uchun so'rov tezlashadi"
      - "Period qisqa bo'lsa, throttle holatida kutish oralig'i ham qisqa bo'ladi"
      - "Qisqa period'da cgroup umuman throttle bo'lmaydi, hog'lar navbat bilan ishlaydi"
      - "Model xatosi: bir xil 1 CPU limitda max kechikish bir xil chiqishi kerak"
    answer: 1
    explain: "k-sched-bwc: kichik period izchil latency beradi, burst imkoniyati hisobiga. Modelda ham, real o'lchovda ham shu: 100 ms / 100 ms da probe max 74.39 ms, 10 ms / 10 ms da 19.98 ms (boshqa safar 11.87 ms). Narxi: nr_periods 1004 va nr_throttled 1003 (10 soniyada), ya'ni ko'proq throttle hodisalari va per-CPU slice'lar bilan hisob."
  - q: "requests.cpu: 250m va requests.cpu: 1000m bo'lgan ikki pod bitta tugunda CPU uchun raqobatlashmoqda. Qaysi gap to'g'ri?"
    options:
      - "250m pod har soniyada 250 ms CPU oladi va undan ortig'ini ishlata olmaydi"
      - "Requests faqat pod joylashtirish uchun, kernel'ga hech narsa yozilmaydi"
      - "Requests CFS quota'ga aylanadi: 250m va 1000m qattiq tavan bo'lib qoladi"
      - "Ular weight'ga aylanadi: raqobatda 1:4, raqobatsiz tavan qo'ymaydi"
    answer: 3
    explain: "kubelet requests'ni cpu.shares ga o'giradi (milliCPU * 1024 / 1000), cgroup v2 da runtime uni cpu.weight ga o'tkazadi (1024 -> 100). Bu nisbiy og'irlik: faqat CPU uchun raqobat bo'lganda ishlaydi va tavan emas. Tavan limits'dan (cpu.max). Shuning uchun requests to'g'ri qo'yilgan, limits'siz pod'lar noisy neighbor'dan weight orqali himoyalanadi, lekin throttle bo'lmaydi."
task:
  title: "cpu.stat dan throttle ulushi"
  prompt: |
    `throttleReport(before, after, wallSec)` funksiyasini yozing. `before` va `after` - cgroup'ning `cpu.stat` matni (ikki marta, `wallSec` soniya oraliq bilan). Format ikki xil bo'lishi mumkin:

    - cgroup v1: `nr_periods`, `nr_throttled`, `throttled_time` (nanosekund),
    - cgroup v2: `nr_periods`, `nr_throttled`, `throttled_usec` (mikrosekund), qo'shimcha `usage_usec` va boshqalar.

    Hisoblagichlar boot'dan (cgroup yaratilganidan) beri kumulyativ, shuning uchun ikki surat farqi olinadi. Funksiya qaytaradi:

    - `periods`: `nr_periods` farqi,
    - `throttled`: `nr_throttled` farqi,
    - `ratio`: `throttled / periods` (agar `periods` 0 bo'lsa, ya'ni cheklovsiz cgroup, `0`),
    - `throttledMs`: throttle vaqtining o'sishi millisekundda (v1 va v2 birliklarini hisobga oling),
    - `parallel`: `throttledMs / (wallSec * 1000)`, ya'ni o'rtacha necha runqueue bir vaqtda throttle bo'lgan.

    Kalitlar tartibi har xil bo'lishi mumkin. Starter faqat v1 ni qo'llaydi va `periods = 0` da xato beradi.
  lang: ts
  starter: |
    // before/after: cpu.stat matni (ikki marta, wallSec soniya oraliq bilan). v1 va v2 formati.
    function throttleReport(before: string, after: string, wallSec: number) {
      const parse = (t: string) => {
        const m: Record<string, number> = {};
        for (const line of t.split("\n")) {
          const p = line.trim().split(/\s+/);
          if (p.length === 2) m[p[0]] = Number(p[1]);
        }
        return m;
      };
      const a = parse(before), b = parse(after);
      const periods = b.nr_periods - a.nr_periods;
      const throttled = b.nr_throttled - a.nr_throttled;
      // TODO: v2 da kalit throttled_usec (mikrosekund), v1 da throttled_time (nanosekund).
      //   Cheklovsiz cgroup'da nr_periods = 0 bo'ladi: ratio NaN emas, 0 bo'lishi kerak.
      const ms = (b.throttled_time - a.throttled_time) / 1e6;
      return { periods, throttled, ratio: throttled / periods, throttledMs: ms, parallel: ms / (wallSec * 1000) };
    }

    // namuna: 4 hog, quota 200 ms / 100 ms, 10 s (v1 formati)
    const before = "nr_periods 0\nnr_throttled 0\nthrottled_time 0\nnr_bursts 0\nburst_time 0\n";
    const after = "nr_periods 100\nnr_throttled 100\nthrottled_time 19763670777\nnr_bursts 0\nburst_time 0\n";
    const r = throttleReport(before, after, 10);
    console.log({ ...r, throttledMs: Math.round(r.throttledMs), parallel: +r.parallel.toFixed(2) });
  solution: |
    // before/after: cpu.stat matni (ikki marta, wallSec soniya oraliq bilan). v1 va v2 formati.
    function throttleReport(before: string, after: string, wallSec: number) {
      const parse = (t: string) => {
        const m: Record<string, number> = {};
        for (const line of t.split("\n")) {
          const p = line.trim().split(/\s+/);
          if (p.length === 2) m[p[0]] = Number(p[1]);
        }
        return m;
      };
      const a = parse(before), b = parse(after);
      const d = (k: string) => (b[k] ?? 0) - (a[k] ?? 0);
      const periods = d("nr_periods");
      const throttled = d("nr_throttled");
      // v2: throttled_usec (mikrosekund); v1: throttled_time (nanosekund)
      const ms = "throttled_usec" in b ? d("throttled_usec") / 1000 : d("throttled_time") / 1e6;
      return { periods, throttled, ratio: periods > 0 ? throttled / periods : 0, throttledMs: ms, parallel: ms / (wallSec * 1000) };
    }

    // namuna: 4 hog, quota 200 ms / 100 ms, 10 s (v1 formati)
    const before = "nr_periods 0\nnr_throttled 0\nthrottled_time 0\nnr_bursts 0\nburst_time 0\n";
    const after = "nr_periods 100\nnr_throttled 100\nthrottled_time 19763670777\nnr_bursts 0\nburst_time 0\n";
    const r = throttleReport(before, after, 10);
    console.log({ ...r, throttledMs: Math.round(r.throttledMs), parallel: +r.parallel.toFixed(2) });
  solutionNotes: |
    - v1 da `throttled_time` nanosekund, v2 da `throttled_usec` mikrosekund: birliklarni aralashtirsangiz natija 1000 baravar xato bo'ladi. Funksiya kalit nomiga qarab tanlaydi (`"throttled_usec" in b`).
    - `nr_periods = 0` cheklovsiz cgroup'da bo'ladi (yoki period hali o'tmagan): 0 ga bo'lish `NaN` beradi va ogohlantirish tizimini buzadi, shuning uchun `ratio` 0 ga tenglashtiriladi.
    - Hisoblagichlar kumulyativ: bitta surat ma'noga ega emas. Bu cAdvisor'ning `container_cpu_cfs_throttled_periods_total / container_cpu_cfs_periods_total` ni `rate()` bilan olishiga mos.
    - `throttledMs` per-CPU runqueue'lar yig'indisi: 4 hog 10 s da 19.76 s beradi, `parallel` = 1.98. Foiz sifatida talqin qilmang.
  checklist:
    - "Ikki suratning farqi olinadi (kumulyativ hisoblagich)"
    - "v1 (nanosekund) va v2 (mikrosekund) throttle vaqti millisekundga o'tkaziladi"
    - "periods = 0 bo'lsa ratio 0 (NaN emas)"
    - "Kalitlar nomi bo'yicha o'qiladi, tartibga bog'liq emas"
---

## Muammo

Kubernetes'dagi servis `limits.cpu: 500m` bilan ishlayapti. Grafana'da o'rtacha CPU 25% atrofida, `kubectl top` ham ko'pi bilan 150m ko'rsatadi, lekin p99 latency har necha daqiqada sakraydi va `container_cpu_cfs_throttled_periods_total` o'sib bormoqda. "Limitga yetmayapmiz, nima uchun throttle?" degan savol tug'iladi. Ikkinchi savol: bir pod'ga `requests.cpu: 250m`, boshqasiga `1000m` yozilgan, ular CPU uchun raqobatlashganda aslida nima bo'ladi? Uchinchisi: `limits` ni butunlay olib tashlash xavfsizmi?

Javob 30-31-darslardagi scheduler va cgroup (m11) o'rtasidagi ulanishda: CPU cgroup'i ikki alohida mexanizm beradi. Biri nisbiy og'irlik (`cpu.weight`, v1 da `cpu.shares`): faqat raqobatda ishlaydi. Ikkinchisi mutlaq tavan (`cpu.max`, v1 da `cpu.cfs_quota_us` va `cpu.cfs_period_us`): CFS bandwidth control, bo'sh CPU bo'lsa ham to'xtatadi. Bu dars ikkalasini shu mashinada o'lchaydi va Kubernetes'dagi `requests` va `limits` qaysi kernel qiymatiga aylanishini kubelet kodidan ko'rsatadi.

## Asosiy g'oya

### Ikki mexanizm va ularning fayllari

Bu mashinada cgroup hybrid rejimda: v1 `cpu` kontrolleri `/sys/fs/cgroup/cpu` da, v2 daraxti `/sys/fs/cgroup/unified` da. Fayllar, standart qiymatlar va v2 daraxtidagi kontrollerlar:

```bash
ls /sys/fs/cgroup/cpu | grep -E '^cpu\.(cfs|shares|stat)'
cat /sys/fs/cgroup/cpu/cpu.cfs_quota_us /sys/fs/cgroup/cpu/cpu.cfs_period_us /sys/fs/cgroup/cpu/cpu.shares /proc/sys/kernel/sched_cfs_bandwidth_slice_us
cat /sys/fs/cgroup/unified/cgroup.controllers
grep -E "cpu|unified" /proc/self/cgroup
```

```text
cpu.cfs_burst_us
cpu.cfs_period_us
cpu.cfs_quota_us
cpu.shares
cpu.stat
cpu.stat.local
-1
100000
1024
5000
hugetlb
3:cpuset:/
2:cpuacct:/
1:cpu:/
```

Ildiz cgroup'da `cpu.cfs_quota_us = -1` (cheklov yo'q), `cpu.cfs_period_us = 100000` (100 ms) va `cpu.shares = 1024`. `sched_cfs_bandwidth_slice_us` = 5000 (5 ms) pastda tushuntiriladi. `cpu.cfs_burst_us` v1 da ham bor (burst, pastda). Muhim: v2 daraxtining `cgroup.controllers` faylida faqat `hugetlb` bor, ya'ni bu mashinada v2 `cpu` kontrolleri yoqilmagan va `cpu.max` yozib bo'lmaydi. Sabab kernel hujjatida (cgroup-v2): v1 iyerarxiyasiga bog'langan kontroller v2 ildizida ko'rinmaydi, bu yerda `cpu` v1 ga bog'langan. Shuning uchun real o'lchovlar v1 fayllari bilan qilindi. Ular bir xil quota va period tushunchalarini beradi: `cpu.max` = `$MAX $PERIOD` (standart `max 100000`) v1 dagi `cpu.cfs_quota_us` va `cpu.cfs_period_us` ning juftligi (`k-cgroup-v2`).

### Quota qanday ishlaydi

`sched-bwc` hujjati mexanizmni shunday tasvirlaydi. Har `period` mikrosekundda guruhga `quota` mikrosekund CPU vaqti ajratiladi. Quota global hovuzda turadi va guruhning thread'lari runnable bo'lganda CPU'ning o'z navbatiga `slice` bo'laklarida beriladi (bu mashinada slice 5 ms). Hovuz tugagach guruhning hamma thread'lari throttle qilinadi va keyingi period boshida quota to'ldirilguncha ishlay olmaydi. Quota CPU soniga bog'liq emas: 4 CPU'li mashinada `quota = 200 ms`, `period = 100 ms` guruhga 2 CPU beradi, bu 2 CPU qaysi yadrolarda bo'lishi muhim emas.

Quota guruhning hamma thread'lari uchun umumiy. Shu sababli bir necha thread parallel ishlasa, quota devor vaqtida tezroq tugaydi: N ta thread `quota` ni `quota / N` devor vaqtida yeydi va period qolgan qismida butun guruh to'xtaydi. Bu pastdagi o'lchovlarning asosiy mavzusi. Throttle hisoblagichlari `cpu.stat` da: `nr_periods` (o'tgan period'lar), `nr_throttled` (throttle bo'lgan period'lar), `throttled_time` (v1 da nanosekund, v2 da `throttled_usec`: mikrosekund).

### O'lchov 1: quota qattiq tavan

Bitta cgroup, N ta hog (har biri 10 soniya devor vaqtida bo'sh sikl), `period = 100 ms`. Hog o'zining CPU vaqtini (`time.process_time`) yozadi, skript `cpu.stat` ni o'qib cgroup'ni o'chiradi. Ikki holat: 1 hog va quota 50 ms, 4 hog va quota 200 ms:

```bash
cat > l35h.py <<'PY'
import sys, time
T = float(sys.argv[1])                      # necha soniya band turish
tag = sys.argv[2] if len(sys.argv) > 2 else ""
w0, c0 = time.perf_counter(), time.process_time()
while time.perf_counter() - w0 < T:
    pass
sys.stdout.write(f"cpu={time.process_time() - c0:.2f} s  devor={time.perf_counter() - w0:.2f} s  {tag}\n")
PY
# quota = qattiq tavan: bitta cgroup, N ta hog, 10 s; har hog o'zining CPU vaqtini yozadi
run() {  # run <hog soni> <quota_us> <izoh>
  G=/sys/fs/cgroup/cpu/l35
  mkdir $G
  echo 100000 > $G/cpu.cfs_period_us
  echo $2 > $G/cpu.cfs_quota_us
  rm -f l35o.txt
  for i in $(seq $1); do
    ( echo $BASHPID > $G/cgroup.procs; exec python3 l35h.py 10 >> l35o.txt ) &
  done
  wait
  echo "== $3"
  cat l35o.txt
  awk -F'[= ]' '{ s += $2 } END { printf "jami: %.2f CPU-soniya / 10 s = %.2f CPU\n", s, s / 10 }' l35o.txt
  echo "cpu.stat: $(tr '\n' ' ' < $G/cpu.stat)"
  rmdir $G
}
run 1 50000 "1 hog, quota 50 ms / 100 ms"
run 4 200000 "4 hog, quota 200 ms / 100 ms"
rm -f l35o.txt
```

```text
== 1 hog, quota 50 ms / 100 ms
cpu=5.01 s  devor=10.00 s
jami: 5.01 CPU-soniya / 10 s = 0.50 CPU
cpu.stat: nr_periods 101 nr_throttled 100 throttled_time 4958932703 nr_bursts 0 burst_time 0
== 4 hog, quota 200 ms / 100 ms
cpu=5.05 s  devor=10.00 s
cpu=5.10 s  devor=10.00 s
cpu=5.06 s  devor=10.00 s
cpu=4.94 s  devor=10.00 s
jami: 20.15 CPU-soniya / 10 s = 2.01 CPU
cpu.stat: nr_periods 100 nr_throttled 100 throttled_time 19763670777 nr_bursts 0 burst_time 0
```

1 hog 10 soniyada 5.01 soniya CPU oldi: 0.50 CPU, aynan 50 ms / 100 ms. `nr_periods 101`, `nr_throttled 100`: deyarli hamma period'larda throttle; `throttled_time` 4.96 s (hog devor vaqtining yarmini kutdi). 4 hog va 200 ms quota'da jami 20.15 CPU-soniya = 2.01 CPU, ya'ni quota 2 CPU'ga to'g'ri keldi, 4 CPU'dan ikkitasi bo'sh qolsa ham. `throttled_time` 19.76 soniya, 10 soniyalik devor vaqtidan katta: u per-CPU runqueue'larning throttle vaqti yig'indisi (4 hog har biri 5 soniya atrofida). `throttled_time` / devor vaqti = 1.98 "o'rtacha 2 runqueue throttled" degani, foiz emas.

### O'lchov 2: throttle latency'si

Eng muhim tajriba. Bitta cgroup'da 3 hog va 1 probe. Probe 1 ms uxlaydi va `perf_counter` bilan haqiqatan qancha kutganini o'lchaydi. Probe deyarli CPU yemaydi, lekin u hog'lar bilan bir cgroup'da. Uch rejim: cheklovsiz, `quota = period = 100 ms` (1 CPU) va `quota = period = 10 ms` (yana 1 CPU, qisqa period):

```bash
cat > l35probe.py <<'PY'
import sys, time
T = float(sys.argv[1])                       # necha soniya o'lchash
gaps, end = [], time.perf_counter() + T
while True:                                  # 1 ms uxlab, haqiqatan qancha kutganini o'lchaydi
    t0 = time.perf_counter()
    if t0 > end:
        break
    time.sleep(0.001)
    gaps.append((time.perf_counter() - t0) * 1000)
gaps.sort()
n = len(gaps)
print(f"uyg'onishlar={n}  p50={gaps[n // 2]:.2f} p99={gaps[int(n * 0.99)]:.2f} max={gaps[-1]:.2f} ms  >10ms: {sum(g > 10 for g in gaps)}")
PY
# cgroup v1 cpu kontrolleri: 3 ta hog + 1 ta probe bitta cgroup'da; probe 1 ms uxlab qancha kutganini o'lchaydi
run() {  # run <quota_us> <period_us> <izoh>
  G=/sys/fs/cgroup/cpu/l35
  mkdir $G
  echo $2 > $G/cpu.cfs_period_us
  echo $1 > $G/cpu.cfs_quota_us
  for i in 1 2 3; do
    ( echo $BASHPID > $G/cgroup.procs; exec timeout 12 python3 -c 'while True: pass' ) &
  done
  ( echo $BASHPID > $G/cgroup.procs; exec python3 l35probe.py 10 > l35p.txt )
  echo "$3 $(cat l35p.txt)"
  echo "$3 cpu.stat: $(tr '\n' ' ' < $G/cpu.stat)"
  wait
  rmdir $G
}
run -1 100000 "cheklovsiz  "
run 100000 100000 "100ms/100ms  "
run 10000 10000 "10ms/10ms    "
```

```text
cheklovsiz   uyg'onishlar=9206  p50=1.08 p99=1.17 max=4.20 ms  >10ms: 0
cheklovsiz   cpu.stat: nr_periods 0 nr_throttled 0 throttled_time 0 nr_bursts 0 burst_time 0
100ms/100ms   uyg'onishlar=5966  p50=1.08 p99=28.23 max=74.39 ms  >10ms: 99
100ms/100ms   cpu.stat: nr_periods 101 nr_throttled 100 throttled_time 22815699235 nr_bursts 0 burst_time 0
10ms/10ms     uyg'onishlar=8750  p50=1.08 p99=3.49 max=19.98 ms  >10ms: 3
10ms/10ms     cpu.stat: nr_periods 1004 nr_throttled 1003 throttled_time 20496329174 nr_bursts 0 burst_time 0
```

Cheklovsiz: p99 = 1.17 ms, hech bir kechikish 10 ms dan oshmadi. Quota 100 ms / 100 ms: p99 = 28.23 ms, maksimum 74.39 ms va 99 ta kechikish 10 ms dan uzun, ya'ni deyarli har period'da bitta. 3 hog 100 ms quota'ni 33 ms ichida yeydi va qolgan 67 ms ga butun cgroup, probe ham, to'xtatiladi, garchi mashinadagi 4 CPU ning to'rtinchisi bo'sh bo'lsa ham. 10 ms / 10 ms da maksimum 19.98 ms (xuddi shu skriptning oldingi bir ishga tushirishida 11.87 ms), faqat 3 ta kechikish 10 ms dan uzun: throttle oralig'i period'ning qismi, shuning uchun u qisqa. Narxi: `nr_periods 1004` va `nr_throttled 1003`, ya'ni 10 baravar ko'p throttle hodisasi. Shu qiymatlar bir xil CPU berishiga qaramay (ikkalasida 1 CPU) latency'ni belgilaydi. Mashina boshqa agentlar bilan bo'lingan, shuning uchun 10 ms / 10 ms dagi maksimum o'zgarib turadi (19.98 va 11.87), lekin 100 ms / 100 ms dagi 70 ms atrofi doimiy bo'ldi (69.73 va 74.39).

### O'lchov 3: cpu.shares nisbatga ishlaydi

Endi `cpu.shares`. Ikki cgroup (`l35a` shares 2048, `l35b` shares 1024), har birida bittadan hog, hammasi `taskset -c 3` bilan CPU 3 ga mixlangan, ya'ni ular bitta CPU uchun raqobatlashadi:

```bash
cat > l35h.py <<'PY'
import sys, time
T = float(sys.argv[1])                      # necha soniya band turish
tag = sys.argv[2] if len(sys.argv) > 2 else ""
w0, c0 = time.perf_counter(), time.process_time()
while time.perf_counter() - w0 < T:
    pass
sys.stdout.write(f"cpu={time.process_time() - c0:.2f} s  devor={time.perf_counter() - w0:.2f} s  {tag}\n")
PY
# cpu.shares: ikki cgroup, ikkalasida bittadan hog, hammasi CPU 3 ga mixlangan: faqat raqobat paytida nisbat bo'yicha bo'linadi
mkdir /sys/fs/cgroup/cpu/l35a /sys/fs/cgroup/cpu/l35b
echo 2048 > /sys/fs/cgroup/cpu/l35a/cpu.shares
echo 1024 > /sys/fs/cgroup/cpu/l35b/cpu.shares
rm -f l35s.txt
for g in a b; do
  ( echo $BASHPID > /sys/fs/cgroup/cpu/l35$g/cgroup.procs; exec taskset -c 3 python3 l35h.py 10 l35$g >> l35s.txt ) &
done
wait
sort -k4 l35s.txt
rm -f l35s.txt
rmdir /sys/fs/cgroup/cpu/l35a /sys/fs/cgroup/cpu/l35b
```

```text
cpu=6.65 s  devor=10.00 s  l35a
cpu=3.33 s  devor=10.00 s  l35b
```

6.65 va 3.33 soniya: nisbat 2:1, jami 9.98 soniya (CPU 3 ning deyarli hamma vaqti). Bu 30-31-darslardagi weight mantiqi: scheduler guruhni bitta entity deb ko'radi va og'irligi `cpu.shares` ga teng. Shares tavan emas: `l35b` bo'sh turganida `l35a` butun CPU'ni olardi (bu alohida o'lchanmadi, hujjat va weight formulasi shuni beradi).

### Kubernetes: requests va limits kernel'da

`k8s-resources` hujjati: `cpu` limit throttling bilan amalga oshiriladi va u kernel majburlaydigan qattiq limit; 1 CPU = 1 yadro, `100m` = 0.1 CPU (millicpu); `requests` esa CPU uchun raqobat paytida nisbat. Aniq o'tkazma kubelet kodida (`pkg/kubelet/cm/helpers_linux.go`): `shares = milliCPU * 1024 / 1000` (eng kami 2), `quota = milliCPU * period / 1000` (eng kami 1000 mikrosekund = 1 ms, standart period 100000). cgroup v2 da runtime shares'ni `cpu.weight` ga log-kvadrat formula bilan o'tkazadi (1024 -> 100). Pastdagi laboratoriya shu hisobni takrorlaydi.

## Chuqurroq: nima uchun o'rtacha past bo'lsa ham throttle bo'ladi

**Limit o'rtachaga emas, period'ga bog'liq.** Servis 25% o'rtacha CPU ishlatsa ham, har 100 ms ichida 4 ta thread bir vaqtda 50 ms CPU yesa (devor vaqti 12.5 ms), 500m limit quota'si tugaydi va qolgan 87.5 ms butun cgroup to'xtaydi. O'rtacha (CPU vaqti / devor vaqti) period ichidagi burst'ni yashiradi. Tekshiruv uchun `cpu.stat` dagi `nr_throttled / nr_periods` va throttle vaqtini ko'ring: dars oxiridagi mashq shuni hisoblaydi.

**Parallelizm throttle'ni tezlashtiradi.** Quota thread'lar bo'yicha bo'lingani uchun 16 thread'li ilova 500m limitda 50 ms quota'ni 50 / 16 = 3 ms atrofida devor vaqtida tugatadi va period'ning qolgan 97 ms ida to'xtaydi. Runtime'ning thread pool'larini (GOMAXPROCS, Java, `worker` soni) limitga moslab cheklash kerak: bu kernel'ning emas, ilovaning ishi.

**Qisqa period latency'ni yaxshilaydi.** O'lchovda 10 ms period 100 ms dan ancha qisqa kechikish berdi. `sched-bwc` ham misollarda aytadi: kichik period izchil latency beradi, burst imkoniyati hisobiga. Narxi ko'proq throttle hodisalari va hisob ishi. Kubernetes'da period `cpuCFSQuotaPeriod` (feature gate) bilan o'zgaradi, standart 100 ms.

**Burst.** `cpu.cfs_burst_us` (v2 da `cpu.max.burst`) guruhga ishlatilmagan quota'ni to'plab keyingi period'larda sarflashga ruxsat beradi, `quota` dan oshmagan miqdorda. Bu qisqa sakrashlarda throttle'ni kamaytiradi, lekin boshqa guruhlarga ta'sirini oshiradi (`sched-bwc`: "interference").

**Slice va per-CPU qoldiq.** Quota 5 ms bo'laklarda CPU'larga beriladi. Hujjat: to'liq ishlatilmagan slice period'lar orasida muddati tugamaydi, shu sababli ko'p thread'li, CPU-bound bo'lmagan ilova bir period'da quota'dan CPU boshiga 1 ms gacha oshishi mumkin (bu o'rtacha tavanni buzmaydi).

**Ierarxiya.** Ota cgroup'ning quota'si tugasa, bolasida quota qolgan bo'lsa ham bola ishlay olmaydi. Bola `cpu.stat` dagi throttle hisoblagichlari faqat o'z limitidan bo'lgan throttle'ni ko'rsatadi (`cpu.stat.local` esa ota'dan meros bo'lganini ham).

**Limitni olib tashlash.** Limitsiz pod throttle bo'lmaydi va bo'sh CPU'dan to'liq foydalanadi, lekin boshqa pod'lar bilan raqobatda faqat `requests` weight'i himoyalaydi. Ko'p jamoalar `requests`ni to'g'ri qo'yib, `limits`ni faqat kerakli joyga (shovqinli batch, ko'p-tenant) qo'yadi. Qaror o'lchovga tayanishi kerak (`nr_throttled` va PSI).

## Misol: laboratoriya va mashq

### Quota va period: so'rov kechikishi

Bir cgroup (`svc`) ichida 3 ta fon hog (har biri 400 ms CPU) va har 20 ms da kelib turadigan 20 ta 2 ms'lik so'rov, 4 CPU'da. Cheklovsiz holat, bir xil 1 CPU quota'sining ikki period varianti va 4 CPU quota'si:

```os run
// 4 CPU. Bitta cgroup'da 3 ta fon hog (400 ms CPU) va har 20 ms da keladigan 20 ta qisqa so'rov (2 ms CPU)
const mk = (cg?: string) => [
  ...[0, 1, 2].map((i) => ({ name: "hog" + i, arrival: 0, burst: 400, cgroup: cg })),
  ...Array.from({ length: 20 }, (_, i) => ({ name: "req" + String(i).padStart(2, "0"), arrival: 3 + i * 20, burst: 2, cgroup: cg })),
];
const cases: [string, { quota: number; period: number } | undefined][] = [
  ["cheklovsiz", undefined],
  ["quota 100 / period 100 (1 CPU)", { quota: 100, period: 100 }],
  ["quota 10 / period 10 (1 CPU)", { quota: 10, period: 10 }],
  ["quota 400 / period 100 (4 CPU)", { quota: 400, period: 100 }],
];
const rows = cases.map(([label, q]) => {
  const r = os.sched.run(mk(q ? "svc" : undefined), "eevdf", { cpus: 4, cgroups: q ? { svc: q } : undefined });
  const ta = r.tasks.filter((t) => t.name.startsWith("req")).map((t) => t.turnaround).sort((a, b) => a - b);
  const hogEnd = Math.max(...r.tasks.filter((t) => t.name.startsWith("hog")).map((t) => t.finish));
  return {
    rejim: label,
    "so'rov max (ms)": +ta[ta.length - 1].toFixed(2),
    "so'rov o'rtacha (ms)": +(ta.reduce((a, b) => a + b, 0) / ta.length).toFixed(2),
    "hog'lar tugadi (ms)": Math.round(hogEnd),
    "throttled / periods": q ? r.cgroups.svc.nr_throttled + " / " + r.cgroups.svc.nr_periods : "-",
  };
});
os.table(rows);
```

```text
 rejim                          | so'rov max (ms) | so'rov o'rtacha (ms) | hog'lar tugadi (ms) | throttled / periods
--------------------------------+-----------------+----------------------+---------------------+---------------------
 cheklovsiz                     | 2               | 2                    | 400                 | -
 quota 100 / period 100 (1 CPU) | 59              | 24.2                 | 1214                | 12 / 12
 quota 10 / period 10 (1 CPU)   | 8.75            | 8.75                 | 1233                | 123 / 123
 quota 400 / period 100 (4 CPU) | 2               | 2                    | 400                 | 0 / 4
```

Cheklovsizda so'rov 2 ms ga tugaydi va hog'lar 400 ms da tugaydi. Quota 100 / period 100 da hog'lar 1214 ms ga cho'ziladi (3 * 400 ms = 1200 ms CPU, 1 CPU), so'rovlar esa throttle oralig'ida qotib qoladi: maksimum 59 ms, o'rtacha 24.2 ms. Quota 10 / period 10 da bir xil 1 CPU, lekin so'rov maksimumi 8.75 ms: throttle oralig'i period'dan oshmaydi. Narxi: 12 o'rniga 123 ta period va 123 ta throttle. 400 / 100 (4 CPU) hog'lar yig'indisini sig'diradi: throttle yo'q va natija cheklovsizga teng. Real o'lchov bilan tartib bir xil (100 ms period uzun kechikish, 10 ms qisqa), absolyut sonlar boshqa: modelda hog'lar bir vaqtda to'xtaydi, real kernel'da slice va per-CPU navbatlar bor. Model burst, slice (5 ms), ierarxiya va v1/v2 farqini hisobga olmaydi.

### Kubernetes millicore'lari kernel qiymatlariga

kubelet formulalari (`MilliCPUToShares`, `MilliCPUToQuota`) va runc'ning shares -> weight o'tkazmasi:

```os run
// kubelet'ning MilliCPUToShares va MilliCPUToQuota formulalari (helpers_linux.go) va runc'ning shares -> cpu.weight o'tkazmasi
const shares = (m: number) => (m === 0 ? 2 : Math.min(262144, Math.max(2, Math.floor((m * 1024) / 1000))));
const weight = (s: number) => {
  if (s <= 2) return 1;
  if (s >= 262144) return 10000;
  const l = Math.log2(s);
  return Math.ceil(Math.pow(10, (l * l + 125 * l) / 612 - 7 / 34));
};
const quota = (m: number, period = 100000) => Math.max(1000, Math.floor((m * period) / 1000));
const rows = [10, 100, 250, 500, 1000, 2000, 4000].map((m) => ({
  "cpu (millicore)": m + "m",
  "requests: cpu.shares": shares(m),
  "cpu.weight (v2)": weight(shares(m)),
  "limits: cpu.cfs_quota_us": quota(m),
  "cpu.max (v2)": quota(m) + " 100000",
}));
os.table(rows);
console.log("limit 5m, period 100 ms:", quota(5), "mikrosekund (kubelet eng kichik quota = 1000, ya'ni 1 ms)");
console.log("1024 shares ->", weight(1024), "(cpu.weight standarti 100)");
```

```text
 cpu (millicore) | requests: cpu.shares | cpu.weight (v2) | limits: cpu.cfs_quota_us | cpu.max (v2)
-----------------+----------------------+-----------------+--------------------------+---------------
 10m             | 10                   | 4               | 1000                     | 1000 100000
 100m            | 102                  | 17              | 10000                    | 10000 100000
 250m            | 256                  | 35              | 25000                    | 25000 100000
 500m            | 512                  | 59              | 50000                    | 50000 100000
 1000m           | 1024                 | 100             | 100000                   | 100000 100000
 2000m           | 2048                 | 174             | 200000                   | 200000 100000
 4000m           | 4096                 | 303             | 400000                   | 400000 100000
limit 5m, period 100 ms: 1000 mikrosekund (kubelet eng kichik quota = 1000, ya'ni 1 ms)
1024 shares -> 100 (cpu.weight standarti 100)
```

`1000m` request `cpu.shares = 1024` (v2 da `cpu.weight = 100`, standart) beradi, `250m` esa 256 va 35: bu pod raqobatda 1000m pod'ning atigi 1/4 ga yaqin (shares nisbati 1:4) oladi. Limit `cpu.max` ga o'tadi: `500m` -> `50000 100000`. `10m` dan kichik limit kubelet'da 1000 mikrosekundga ko'tariladi: 5m limit aslida 10m bo'ladi. Jadvaldagi `cpu.weight` hisobi runc'ning formulasiga asoslangan va bu mashinada tekshirib bo'lmaydi (v2 `cpu` kontrolleri yo'q), `cpu.shares` va quota esa to'g'ridan-to'g'ri kubelet kodi.

### Mashq: cpu.stat dan throttle hisoboti

cAdvisor'ning `container_cpu_cfs_throttled_periods_total / container_cpu_cfs_periods_total` ni `rate()` bilan olganidek, `cpu.stat` ning ikki suratidan throttle ulushini hisoblang. v1 va v2 formati farq qiladi (nanosekund va mikrosekund). Starter faqat v1 ni biladi va cheklovsiz cgroup'da `NaN` beradi:

```os run
// before/after: cpu.stat matni (ikki marta, wallSec soniya oraliq bilan). v1 va v2 formati.
function throttleReport(before: string, after: string, wallSec: number) {
  const parse = (t: string) => {
    const m: Record<string, number> = {};
    for (const line of t.split("\n")) {
      const p = line.trim().split(/\s+/);
      if (p.length === 2) m[p[0]] = Number(p[1]);
    }
    return m;
  };
  const a = parse(before), b = parse(after);
  const periods = b.nr_periods - a.nr_periods;
  const throttled = b.nr_throttled - a.nr_throttled;
  // TODO: v2 da kalit throttled_usec (mikrosekund), v1 da throttled_time (nanosekund).
  //   Cheklovsiz cgroup'da nr_periods = 0 bo'ladi: ratio NaN emas, 0 bo'lishi kerak.
  const ms = (b.throttled_time - a.throttled_time) / 1e6;
  return { periods, throttled, ratio: throttled / periods, throttledMs: ms, parallel: ms / (wallSec * 1000) };
}

// namuna: 4 hog, quota 200 ms / 100 ms, 10 s (v1 formati)
const before = "nr_periods 0\nnr_throttled 0\nthrottled_time 0\nnr_bursts 0\nburst_time 0\n";
const after = "nr_periods 100\nnr_throttled 100\nthrottled_time 19763670777\nnr_bursts 0\nburst_time 0\n";
const r = throttleReport(before, after, 10);
console.log({ ...r, throttledMs: Math.round(r.throttledMs), parallel: +r.parallel.toFixed(2) });
```

```os test
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
check("v1: 4 hog, 10 s (nanosekund)", () => {
  const r = throttleReport("nr_periods 0\nnr_throttled 0\nthrottled_time 0\nnr_bursts 0\nburst_time 0\n", "nr_periods 100\nnr_throttled 100\nthrottled_time 19763670777\nnr_bursts 0\nburst_time 0\n", 10);
  return r.periods === 100 && r.throttled === 100 && near(r.ratio, 1) && near(r.throttledMs, 19763.670777) && near(r.parallel, 1.9763670777);
});
check("v2: throttled_usec (mikrosekund) va qo'shimcha kalitlar", () => {
  const b = "usage_usec 1000000\nuser_usec 900000\nsystem_usec 100000\nnr_periods 40\nnr_throttled 10\nthrottled_usec 500000\nnr_bursts 0\nburst_usec 0\n";
  const a = "usage_usec 6000000\nuser_usec 5800000\nsystem_usec 200000\nnr_periods 140\nnr_throttled 35\nthrottled_usec 3500000\nnr_bursts 0\nburst_usec 0\n";
  const r = throttleReport(b, a, 10);
  return r.periods === 100 && r.throttled === 25 && near(r.ratio, 0.25) && near(r.throttledMs, 3000) && near(r.parallel, 0.3);
});
check("cheklovsiz cgroup: nr_periods 0 bo'lsa ratio 0 (NaN emas)", () => {
  const z = "nr_periods 0\nnr_throttled 0\nthrottled_time 0\nnr_bursts 0\nburst_time 0\n";
  const r = throttleReport(z, z, 10);
  return r.periods === 0 && r.throttled === 0 && r.ratio === 0 && r.throttledMs === 0 && r.parallel === 0;
});
check("kumulyativ: boshlang'ich qiymatlar nolga teng emas (v1)", () => {
  const b = "nr_periods 200\nnr_throttled 50\nthrottled_time 4000000000\n";
  const a = "nr_periods 260\nnr_throttled 110\nthrottled_time 7000000000\n";
  const r = throttleReport(b, a, 5);
  return r.periods === 60 && r.throttled === 60 && near(r.ratio, 1) && near(r.throttledMs, 3000) && near(r.parallel, 0.6);
});
check("boshqa ma'lumot: kalitlar tartibi boshqacha (v2)", () => {
  const r = throttleReport("nr_throttled 5\nthrottled_usec 100000\nnr_periods 10\n", "throttled_usec 600000\nnr_throttled 15\nnr_periods 30\n", 2);
  return r.periods === 20 && r.throttled === 10 && near(r.ratio, 0.5) && near(r.throttledMs, 500) && near(r.parallel, 0.25);
});
```

## Qachon qo'llamaslik kerak

- **Limit qo'yishdan oldin o'lchang.** Bir cgroup'da 3 ta CPU-bound thread 1 CPU quota'sida uyg'onish kechikishini p99 1.17 dan 28 ms ga va maksimum 74 ms ga oshirdi. Latency-sezgir servisda `limits.cpu` ni o'rtacha CPU'ga emas, burst'ga moslang yoki umuman qo'ymang.
- **Shares'ni kafolat deb o'ylamang.** `cpu.shares`/`cpu.weight` faqat raqobatda nisbat beradi va bo'sh CPU'ni cheklamaydi. "250m requests = 250 ms CPU kafolati" deyish xato: kafolat faqat boshqalar ham ishlayotganda, nisbat sifatida.
- **O'rtacha CPU bo'yicha throttle haqida xulosa qilmang.** Past o'rtacha bilan ham `nr_throttled` yuqori bo'lishi mumkin. Throttle'ni faqat `cpu.stat` va PSI bilan baholang.
- **`throttled_time` ni foiz deb o'qimang.** U per-CPU runqueue'lar yig'indisi (19.76 s 10 s ichida). Ulush uchun `nr_throttled / nr_periods` ishlating.
- **Kichik period'ni har joyga qo'ymang.** 10 ms period latency'ni yaxshiladi, lekin 10 baravar ko'p throttle hodisasi va slice hisobini keltirdi. Kubernetes'da period ko'pincha butun tugun uchun bitta (`cpuCFSQuotaPeriod`).
- **Bu darsdagi sonlarni universal deb olmang.** O'lchovlar 4 CPU'li VM'da, 6.18 yadroda, cgroup v1 bilan va boshqa agentlar bilan bo'lishilgan mashinada qilindi. cgroup v2 ning `cpu.max` ini bu yerda sinab bo'lmadi, uning mantiqi v1 bilan bir xil deb hujjatga tayandik.
- **Modelni haqiqat deb o'ylamang.** Laboratoriyadagi quota modelida slice (5 ms), per-CPU qoldiq, burst va ierarxiya yo'q.

## Production'da

- **Kubernetes metrikalari (cAdvisor):** `container_cpu_cfs_periods_total`, `container_cpu_cfs_throttled_periods_total` va `container_cpu_cfs_throttled_seconds_total`. Throttle ulushi: `rate(throttled_periods) / rate(periods)`. Throttle'ning o'zi emas, uning latency'ga ta'siri muhim: p99 bilan birga ko'ring.
- **Tugunda to'g'ridan-to'g'ri:** cgroup'ning `cpu.stat` ni ikki marta oling (v2: `/sys/fs/cgroup/<yo'l>/cpu.stat`, v1: `/sys/fs/cgroup/cpu/<yo'l>/cpu.stat`) va farqini hisoblang (mashq). `nr_throttled` o'smayotgan bo'lsa limit sabab emas.
- **PSI:** cgroup v2 da `cpu.pressure` fayli har cgroup uchun; throttle ham, raqobat ham CPU kutish vaqtida ko'rinadi (34-dars). `cpu.stat.local` ota'dan meros throttle'ni ham ko'rsatadi.
- **Sozlash tartibi:** (1) `requests` ni haqiqiy o'rtacha/ p95 ga yaqin qo'ying; (2) `limits` ni burst'ga yetarli qiling yoki olib tashlang; (3) ilovaning thread/worker sonini limitga moslang; (4) o'zgartirishdan keyin throttle ulushini 24 soat kuzating.
- **Qisqa burst'lar uchun:** `cpu.max.burst` (v1: `cpu.cfs_burst_us`) va ko'p thread'li servislarda `GOMAXPROCS` yoki JVM `-XX:ActiveProcessorCount` ni limitga tenglang.
- **Eng kichik qiymatlar:** quota va period eng kami 1 ms, period eng ko'pi 1 s (`sched-bwc`). Kubernetes'da 10m dan kichik `limits.cpu` baribir 1 ms quota'ga (10m) ko'tariladi.
- **Tozalash:** tajriba cgroup'larini (`rmdir`) ishga tushirgan jarayonlar tugagach o'chiring: bo'sh bo'lmagan cgroup o'chmaydi.

## Xulosa

- CPU cgroup'ida ikki mexanizm bor: `cpu.weight`/`cpu.shares` nisbiy og'irlik (faqat raqobatda: 2048 va 1024 -> 6.65 : 3.33 s) va `cpu.max` (v1: `cpu.cfs_quota_us` + `cpu.cfs_period_us`) mutlaq tavan (50 ms / 100 ms -> 0.50 CPU, 200 ms / 100 ms -> 2.01 CPU).
- Quota cgroup'ning hamma thread'lari uchun umumiy va har period'da to'ldiriladi. N ta thread uni `quota / N` devor vaqtida yeydi, qolgan vaqt butun cgroup throttled: 3 hog bilan uyg'onish kechikishi p99 1.17 dan 28.23 ms ga, maksimum 74.39 ms ga chiqdi.
- Qisqa period throttle oralig'ini qisqartiradi (10 ms da 99 o'rniga 3 ta uzun kechikish), lekin hodisalar soni 10 baravar ko'p. `cpu.stat`: `nr_periods`, `nr_throttled`, `throttled_time` (v1 nanosekund, v2 `throttled_usec`).
- Kubernetes: `requests` -> `cpu.shares` (`m * 1024 / 1000`, v2 da `cpu.weight`), `limits` -> quota (`m * period / 1000`, eng kami 1 ms, period 100 ms). `500m` -> `50000 100000`.
- Throttle o'rtacha CPU'ga emas, period ichidagi burst'ga bog'liq. Diagnostika: `nr_throttled / nr_periods` va throttle vaqti (`throttled_time` per-CPU yig'indisi), PSI va p99. Bu mashinada v2 `cpu` kontrolleri yo'q, shuning uchun o'lchovlar v1 da.
