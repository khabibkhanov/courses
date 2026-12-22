---
n: 34
slug: load-average
title: "Load average va CPU metrikalari: us, sy, wa, si, st"
summary: "Load average nimani sanaydi: kernel har 5 soniyada nr_running + nr_uninterruptible ni olib, 1, 5 va 15 daqiqalik eksponensial o'rtachani fixed-point hisoblaydi. 6 ta hog bilan o'lchangan egri chiziq kernel formulasi bilan 33 ta qiymatda bir xil chiqadi, disk kutayotgan 6 ta task esa CPU 0.1% bo'lsa ham load'ni 1.6 dan 3.7 gacha oshiradi. /proc/stat ustunlari (us, ni, sy, id, wa, hi, si, st), mpstat va vmstat, PSI (6 hog 4 CPU'da: some = 50%) va load'ni CPU soniga nisbatan o'qish."
duration: 60
sources:
  - id: man-proc-loadavg
    note: "proc(5): /proc/loadavg maydonlari: uch o'rtacha, runnable/jami entity'lar va oxirgi PID"
  - id: man-uptime
    note: "uptime(1): 1, 5 va 15 daqiqalik load average va uning /proc/loadavg dan o'qilishi"
  - id: man-vmstat
    note: "vmstat(8): r, b, us, sy, id, wa, st ustunlarining ma'nosi"
  - id: k-psi
    note: "accounting/psi: /proc/pressure/cpu formati (some, avg10/60/300, total) va CPU full'ning tizim darajasida aniqlanmaganligi"
  - id: gregg-sysperf
    note: "Systems Performance: load average, utilization va saturation'ni ajratish; CPU metrikalarini talqin qilish"
quiz:
  - q: "4 CPU'li mashinada 6 ta hog 100 soniya ishladi. 1 daqiqalik load average qaysi qiymatga intiladi va nega?"
    options:
      - "4 ga: load CPU sonidan oshib keta olmaydi, ortig'i sanalmaydi"
      - "6 ga: CPU kutayotganlar ham sanaladi, CPU soni chegara emas"
      - "1.5 ga: kernel task sonini CPU soniga bo'lib hisoblaydi"
      - "100 ga: hog ishlagan har soniya load'ga 1 qo'shadi"
    answer: 1
    explain: "Kernel navbatdagi va ishlayotgan task'larni birga sanaydi (calc_load, nr_active = nr_running + nr_uninterruptible). 6 hog bo'lsa nr_active = 6 va eksponensial o'rtacha 6 ga intiladi. O'lchovda 100 soniyadan keyin 1 daqiqalik qiymat 5.25 ga yetdi (2.00 dan boshlab), 5 va 15 daqiqalik sekinroq o'sdi. 1.5 faqat load'ni CPU soniga bo'lib talqin qilishdir, kernel'ning o'zi bunday bo'lmaydi."
  - q: "6 ta dd diskni kutib D holatida turibdi: mpstat %usr 0.1, %iowait 88-94, lekin load average 1.59 dan 3.74 gacha o'sdi. Nima uchun?"
    options:
      - "`dd` CPU'ni yashirincha band qilgan, `mpstat` buni ko'rsatmaydi"
      - "iowait load'ga qo'shiladi, D holatidagi task'lar esa qo'shilmaydi"
      - "Load disk I/O so'rovlari sonidan hisoblanadi, task'lar sanalmaydi"
      - "Linux load'ga D holatidagi task'larni ham qo'shib sanaydi"
    answer: 3
    explain: "calc_load nr_running + nr_uninterruptible ni sanaydi, shuning uchun disk kutayotgan task'lar ham load'ga kiradi. 40 soniyada 6 - (6 - 1.59) * e^(-40/60) = 3.7 chiqadi, o'lchov 3.74. CPU deyarli bo'sh edi: load CPU band emas, tizimga umumiy talab. Shuning uchun yuqori load'ni ko'rsangiz vmstat'dagi r (runnable) va b (D) ustunlarini ajrating."
  - q: "uptime 'load average: 8.0, 3.0, 2.0' (4 CPU) ko'rsatdi. Bu qanday vaziyat?"
    options:
      - "Yuk yaqinda keskin oshgan: 1 daqiqalik 15 daqiqalikdan baland"
      - "Yuk uzoq vaqtdan beri barqaror: 8.0 asosiy, qolgani eski qoldiq"
      - "Yuk kamayib bormoqda: 15 daqiqalikdan 1 daqiqalikka qarab o'qiladi"
      - "Uch raqam turli manbadan olinadi, ularni o'zaro solishtirib bo'lmaydi"
    answer: 0
    explain: "Uchala raqam bir xil nr_active oqimining turli tezlikdagi (vaqt doimiysi 1, 5, 15 daqiqa) eksponensial o'rtachasi. 1 daqiqalik tez javob beradi, 15 daqiqalik sekin. 8 > 3 > 2 yaqinda o'sishni bildiradi; teskari tartib (2, 3, 8) yuk kamayayotganini."
  - q: "Laboratoriyada 6 ta CPU task 4 CPU'da ishlaganda 12 namunadan (bir vaqt doimiysi) keyin load 3.79 ga yetdi, 6 ga emas. Nega?"
    options:
      - "Model xato: 6 task bo'lsa, load 12 namunada 6.0 ga teng bo'lishi shart"
      - "Load CPU sonidan oshsa, kernel uni 4 ga yaqin qiymatda ushlab turadi"
      - "Bir vaqt doimiysida o'rtacha maqsadning atigi 63% iga yetadi"
      - "12 namuna davomida task'larning bir qismi tugab, o'rtacha 3.79 bo'lgan"
    answer: 2
    explain: "Boshlang'ich load 0, nr_active = 6, 12 namuna = bir vaqt doimiysi: 6 * (1 - e^(-1)) = 3.79 (jadvalda aynan shu). Real o'lchovda ham 1 daqiqalik qiymat 61 soniyada 4.53 edi: 2.00 dan 6 gacha masofaning atigi 63% i. Shuning uchun 1 daqiqalik load 'hozirgi' yukni emas, so'nggi daqiqaning o'rtachasini ko'rsatadi."
  - q: "6 ta hog 4 CPU'da ishlaganda /proc/pressure/cpu 'some' 50% atrofiga intildi (avg10 = 42.89, 20 soniyadan keyin). Nega 100% emas?"
    options:
      - "4 ta CPU'da 6 task'dan 2 tasi kechikib qoladi: 2 / 4 = 50%"
      - "PSI `cpu` fayli I/O kutishni ham qo'shib, ikkiga bo'ladi"
      - "`avg10` hali to'lmagan, yetarli kutilsa 100% ga chiqadi"
      - "Hog'larning yarmi ishlamagan, shuning uchun `some` 50%"
    answer: 0
    explain: "psi.c izohi: threads = min(nr_nonidle_tasks, nr_cpus), SOME = min(nr_delayed_tasks / threads, 1). 6 task, 4 CPU: kechikkan 2 ta, threads 4, SOME = 50%. total (mikrosekund) ham 20 soniyada 10.03 soniyaga o'sdi, ya'ni 50%. avg10 = 42.89 esa 50 * (1 - e^(-2)) = 43.2 ga mos: 20 soniya = ikki vaqt doimiysi."
  - q: "Bu mashinada mpstat 6 ta hog bilan '%steal 0.30' ko'rsatdi, %irq har doim 0.00. Qaysi gap to'g'ri?"
    options:
      - "Steal faqat konteynerda chiqadi; `%irq` 0, chunki interrupt bo'lmagan"
      - "Steal: hypervisor olgan vaqt; `%irq` 0, chunki u alohida o'lchanmaydi"
      - "Steal CPU qizib sekinlashgan vaqt; `%irq` 0, chunki u `%sys` ga qo'shiladi"
      - "Steal boshqa jarayonlar siqib olgan vaqt; `%irq` 0, chunki VM'da irq yo'q"
    answer: 1
    explain: "/proc/stat 8-ustun steal: VM'ning vCPU'si tayyor, lekin host unga fizik CPU bermagan vaqt. Bu mashinada config'da CONFIG_TICK_CPU_ACCOUNTING=y va IRQ_TIME_ACCOUNTING o'rnatilmagan: hisob tick (HZ=250) paytidagi holatga qarab yoziladi, hardirq vaqti alohida o'lchanmaydi. Shuning uchun hi/irq ustuni nol, softirq (si) esa tick shu paytda softirq'da bo'lsa yoziladi."
  - q: "Laboratoriyada B stsenariy: 8 task, har biri 10 ms CPU + 90 ms disk kutish. CPU band 0.208 (21%), load esa 5 dan oshdi. Amaliy xulosa?"
    options:
      - "CPU yetishmayapti: load CPU sonidan pastga tushguncha yadro qo'shing"
      - "Scheduler xato: 21% band CPU bilan load 1 dan oshmasligi kerak"
      - "Sababi CPU emas, D holatidagi task'lar: `r`, `b`, iowait va PSI'ni ko'ring"
      - "Load 5 dan oshgani tizim nosozligi: servisni qayta ishga tushiring"
    answer: 2
    explain: "Modelda har task vaqtining 90% ini disk kutishda o'tkazadi. Load har namunadagi tirik task sonini (ishlayotgan + navbatda + disk kutayotgan) sanaydi, shuning uchun 8 ga intiladi, CPU esa 21% band. Bu real o'lchovdagi dd (CPU 0.1%, load o'sdi) bilan bir xil naqsh. Qaror: avval yuk turini ajrating (r va b), keyin PSI cpu va io bilan tasdiqlang."
task:
  title: "calc_load(): fixed-point load average"
  prompt: |
    `loadSeries(active, which, start)` funksiyasini yozing. U kernel'ning `calc_load()` hisobini takrorlaydi:

    - `active` - har 5 soniyalik namunadagi `nr_running + nr_uninterruptible` (butun sonlar massivi),
    - `which` - `1`, `5` yoki `15` (daqiqa): mos ravishda `EXP_1 = 1884`, `EXP_5 = 2014`, `EXP_15 = 2037`,
    - `start` - boshlang'ich load (o'nlik son, masalan `1.5`), standart `0`.

    Hisob butun sonlarda, `FIXED_1 = 2048` (`FSHIFT = 11`). Har namunada `load = (load * exp + active * FIXED_1 * (FIXED_1 - exp))` ni `FIXED_1` ga bo'ling (pastga), lekin `active * FIXED_1 >= load` bo'lsa bo'lishdan oldin `FIXED_1 - 1` qo'shing. Natija har qadamdan keyingi load, `/proc/loadavg` kabi `"butun.yuzlik"` matn ko'rinishida (kasr qismi `LOAD_FRAC`: `(load & 2047) * 100 / 2048`, qirqiladi, yaxlitlanmaydi).

    Starter oddiy `Math.exp` bilan hisoblaydi va kernel'dan farq qiladi.
  lang: ts
  starter: |
    // active: har 5 soniyalik namunadagi nr_running + nr_uninterruptible. which: 1, 5 yoki 15 (minut). start: boshlang'ich load (o'nlik son).
    // Natija: har qadamdan keyingi load, /proc/loadavg kabi "butun.yuzlik" matn ko'rinishida.
    function loadSeries(active: number[], which: 1 | 5 | 15, start = 0): string[] {
      const e = Math.exp(-5 / (which * 60));
      let load = start;
      // TODO: kernel haqiqiy sonlar bilan emas, fixed-point butun sonlar bilan hisoblaydi, shuning uchun raqamlar farq qiladi.
      //   Kerak: FIXED_1 = 2048, EXP_1/5/15 = 1884/2014/2037, calc_load() (active >= load bo'lsa +FIXED_1-1)
      //   va ko'rsatishda LOAD_INT/LOAD_FRAC (yuzlik qirqiladi, yaxlitlanmaydi).
      return active.map((a) => {
        load = load * e + a * (1 - e);
        return load.toFixed(2);
      });
    }

    console.log(loadSeries([4, 4, 4], 1).join(" "));
    console.log(loadSeries([0], 1, 5).join(" "));
  solution: |
    // active: har 5 soniyalik namunadagi nr_running + nr_uninterruptible. which: 1, 5 yoki 15 (minut). start: boshlang'ich load (o'nlik son).
    // Natija: har qadamdan keyingi load, /proc/loadavg kabi "butun.yuzlik" matn ko'rinishida.
    function loadSeries(active: number[], which: 1 | 5 | 15, start = 0): string[] {
      const F = 2048; // FIXED_1 = 1 << FSHIFT
      const exp = which === 1 ? 1884 : which === 5 ? 2014 : 2037;
      let load = Math.round(start * F);
      return active.map((a) => {
        const act = a * F;
        let n = load * exp + act * (F - exp);
        if (act >= load) n += F - 1; // o'sayotganda yuqoriga yaxlitlanadi
        load = Math.floor(n / F);
        const frac = Math.floor(((load & (F - 1)) * 100) / F); // LOAD_FRAC: qirqiladi
        return (load >> 11) + "." + String(frac).padStart(2, "0");
      });
    }

    console.log(loadSeries([4, 4, 4], 1).join(" "));
    console.log(loadSeries([0], 1, 5).join(" "));
  solutionNotes: |
    - Kernel haqiqiy sonlardan foydalanmaydi: yadro ichida float yo'q, shuning uchun `FIXED_1 = 2048` (11 bit kasr) va `EXP_n = 2048 * e^(-5 / (60 * n))` ning butun qiymatlari. Shu sabab ko'rsatilgan raqamlar oddiy `Math.exp` natijasidan bir-ikki yuzlikka farq qiladi (masalan 5.00 dan 1 qadamda 4.59, `Math.exp` bilan 4.60).
    - `active >= load` bo'lganda `FIXED_1 - 1` qo'shish natijani yuqoriga yaxlitlaydi: load o'sayotganda u asta-sekin o'sishdan qolib ketmaydi, kamayayotganda esa pastga qirqiladi. Bu 12 qadamlik qatorlarda ko'rinadi (15 daqiqalikda 0.17 va 0.16).
    - `LOAD_FRAC` kasrni yaxlitlamaydi, yuzlikka qirqadi: 4.5996 ko'rinishi 4.59 bo'ladi.
    - Hisob `nr_active` ning har namunadagi oniy qiymatiga tayanadi: 5 soniya orasida tug'ilib o'lgan qisqa task'lar load'da ko'rinmaydi.
  checklist:
    - "FIXED_1 = 2048 va EXP_1/5/15 = 1884/2014/2037 butun sonlarda ishlatiladi"
    - "active * FIXED_1 >= load bo'lganda FIXED_1 - 1 qo'shiladi"
    - "Kasr qismi LOAD_FRAC kabi qirqiladi (yaxlitlanmaydi)"
    - "which va start parametrlari to'g'ri qo'llanadi"
---

## Muammo

Pager'da `load average: 9.40, 7.10, 3.20` yozilgan, server 4 CPU'li. Bu yomonmi? Ikkinchi holat: load 6 ga yaqin, lekin `top` da CPU deyarli bo'sh turibdi va hech bir jarayon CPU yemayapti. Uchinchisi: load 0.5, ammo foydalanuvchilar sekinlikdan shikoyat qilmoqda. Bu uch holatning umumiy ildizi bitta: `load average` raqami nimani sanashini ko'pchilik bilmaydi, `us`, `sy`, `wa`, `si`, `st` ustunlari esa qaysi vaqt qaysi guruhga tushishini tanlovchi tick hisobiga bog'liq.

Bu dars load average'ni uch tomondan ko'rsatadi. Birinchi, kernel kodidan: `kernel/sched/loadavg.c` va `include/linux/sched/loadavg.h` (v6.18) dagi formula. Ikkinchi, haqiqiy o'lchovdan: bu mashinada (4 CPU) 6 ta hog bilan va disk kutayotgan 6 ta task bilan. Uchinchi, laboratoriyadan: kernel formulasini TypeScript'da qayta yozib, uni o'lchangan qatorga qarshi tekshiramiz. Keyin CPU ustunlarini (`mpstat`, `vmstat`, `/proc/stat`) va PSI'ni (13-modulda umumiy tanishtirilgan) CPU nuqtai nazaridan ko'rib chiqamiz. 33-darsdagi `softirq` va 27-darsdagi runqueue shu yerda `si` ustuni va `r` ustuni bo'lib qaytadi.

## Asosiy g'oya

### /proc/loadavg nima beradi

`uptime`, `top` va `w` load average'ni bitta fayldan oladi. Bu faylni, mashinadagi CPU sonini, `/proc/stat` ning CPU qatorini va tick birligini bitta buyruq bilan ko'ramiz:

```bash
cat /proc/loadavg; uptime; nproc; getconf CLK_TCK; head -1 /proc/stat
```

```text
3.37 2.97 2.46 1/270 16373
 18:48:49 up  1:37,  0 user,  load average: 3.37, 2.97, 2.46
4
100
cpu  396472 371 67998 1810653 40882 0 16706 3226 0 0
```

`/proc/loadavg` beshta maydondan iborat. Birinchi uchtasi 1, 5 va 15 daqiqalik load average (`3.37 2.97 2.46`). To'rtinchisi `1/270`: `/` dan oldingi son hozir runnable bo'lgan kernel scheduling entity'lar soni (jarayonlar va thread'lar), keyingisi mavjud entity'larning jami soni. Bu yerda `1` buyruqning o'zi: faylni o'qiyotgan `cat` hozir ishlab turibdi. Beshinchisi oxirgi yaratilgan jarayonning PID'i. `uptime` shu uch o'rtachani aynan shu fayldan o'qiydi (`man-uptime`).

`nproc` 4 ni berdi. Load average CPU soniga bo'linmaydi: `uptime` ham, kernel ham xom sonni yozadi. `/proc/stat` ning birinchi qatori esa har CPU holatining kumulyativ hisoblagichi: `user nice system idle iowait irq softirq steal guest guest_nice` tartibida, `getconf CLK_TCK` ko'rsatgan `USER_HZ` = 100 birlikda (soniyasiga 100 tick). Bu ustunlarga pastroqda qaytamiz.

### Kernel load'ni qanday sanaydi

`kernel/sched/loadavg.c` ning sarlavha izohi qoidani aytib beradi: global load average `nr_running + nr_uninterruptible` ning eksponensial so'nuvchi o'rtachasi. Har `LOAD_FREQ = 5*HZ+1` tick'da (HZ=250 da 1251 tick, ya'ni 5.004 soniya) kernel hamma CPU'lardagi `nr_running + nr_uninterruptible` ni yig'adi va uch o'rtachani yangilaydi:

```text
avenrun[n] = avenrun[n] * exp_n + nr_active * (1 - exp_n)
```

Kernel ichida float yo'q, shuning uchun hisob fixed-point butun sonlarda: `FSHIFT = 11` (11 bit kasr), `FIXED_1 = 2048`, `EXP_1 = 1884`, `EXP_5 = 2014`, `EXP_15 = 2037`. Bu sonlar `2048 * e^(-5/60)`, `2048 * e^(-5/300)` va `2048 * e^(-5/900)` ning yaxlitlangan qiymatlari (1884.25, 2014.15 va 2036.65). `calc_load()` yana bir mayda tafsilotga ega: `active >= load` bo'lsa (load o'sayotgan bo'lsa) bo'lishdan oldin `FIXED_1 - 1` qo'shiladi, ya'ni o'sishda natija yuqoriga, kamayishda pastga yaxlitlanadi. Ko'rsatishda `LOAD_INT` butun qismni, `LOAD_FRAC` esa kasrni yuzlikka qirqib beradi.

Ikki ma'noli joyi bor: load faqat ishlayotgan task'larni emas, `nr_uninterruptible` ni, ya'ni D holatidagi task'larni ham sanaydi (m03 dagi uninterruptible sleep). Bundan tashqari `nr_uninterruptible` har CPU'da alohida ma'noga ega emas: task bir CPU'da D ga ketib boshqasida uyg'onishi mumkin, shuning uchun u faqat barcha CPU'lar yig'indisida mazmunli. NO_HZ da bo'sh CPU'lar tick olmaydi, kernel o'tkazib yuborilgan `LOAD_FREQ` oraliqlarini `calc_load_n()` bilan keyin hisoblab qo'yadi.

### O'lchov 1: 6 ta hog, 4 CPU

Eksponensial o'rtacha qanday ko'rinishda ekanini real o'lchaymiz. 6 ta bo'sh sikl (`while True: pass`) 100 soniya ishlaydi va har 10 soniyada `/proc/loadavg` yoziladi. Boshida load oldingi tajribalardan qolgan edi (1 daqiqalik 2.00):

```bash
# 6 ta CPU hog 100 s ishlaydi; har 10 s da /proc/loadavg yoziladi
for i in 1 2 3 4 5 6; do timeout 100 python3 -c 'while True: pass' & done
T0=$(date +%s)
for k in 0 1 2 3 4 5 6 7 8 9 10; do
  echo "t=$(( $(date +%s) - T0 ))s  $(cut -d' ' -f1-4 /proc/loadavg)"
  sleep 10
done
wait
```

```text
t=0s  2.00 2.59 2.09 12/281
t=10s  2.61 2.70 2.13 9/291
t=21s  3.13 2.81 2.17 7/279
t=31s  3.58 2.92 2.22 7/282
t=41s  3.95 3.02 2.26 7/282
t=51s  4.26 3.12 2.30 7/286
t=61s  4.53 3.21 2.34 7/286
t=71s  4.76 3.30 2.38 7/283
t=81s  4.95 3.39 2.42 7/283
t=91s  5.11 3.48 2.46 7/286
t=101s  5.25 3.56 2.49 1/271
```

Uch o'rtacha bir xil `nr_active = 6` ga turli tezlikda intiladi. 1 daqiqalik qiymat 100 soniyada 2.00 dan 5.25 ga chiqdi, 5 daqiqalik 2.59 dan 3.56 ga, 15 daqiqalik 2.09 dan faqat 2.49 ga. Vaqt doimiysi 60 soniya bo'lgani uchun 1 daqiqalik o'rtacha 61 soniyada masofaning 63% ini bosib o'tdi: (4.53 - 2.00) / (6 - 2.00) = 0.63. Oxirgi qatordagi `1/271` hog'lar `timeout` bilan tugagandan keyin yozilgan. Oraliq qatorlarda `7/...`: 6 ta hog va `cut` jarayonining o'zi.

### O'lchov 2: disk kutayotgan task'lar ham load'ga kiradi

D holatini CPU yeyilmaydigan tarzda yasash uchun blkio cgroup'idan (cgroup v1, bu mashinada hybrid rejim) foydalanamiz: `/dev/vda` ga yozishni 1 MiB/s ga cheklaymiz va 6 ta `dd oflag=direct` yozuvchini shu cgroup'ga qo'yamiz. `dd` har 64 KiB bloki uchun disk javobini kutadi. Skript o'zi ishga tushirgan hamma narsani tozalaydi (cheklov nolga qaytariladi, cgroup va fayllar o'chiriladi):

```bash
G=/sys/fs/cgroup/blkio/l34            # cgroup v1 blkio (bu mashinada hybrid rejim)
mkdir $G
echo "254:0 1048576" > $G/blkio.throttle.write_bps_device    # /dev/vda ga yozish 1 MiB/s
for i in 1 2 3 4 5 6; do
  ( echo $BASHPID > $G/cgroup.procs; exec timeout 40 dd if=/dev/zero of=/tmp/l34d$i bs=64k count=100000 oflag=direct 2>/dev/null ) &
done
echo "boshlanishda: $(cut -d' ' -f1-4 /proc/loadavg)"
mpstat 10 3 > l34mp3.txt &
vmstat 10 3 > l34vm3.txt &
sleep 5
ps -eo state,pid,wchan:24,comm | awk '$1=="D"' | head -3
for k in 1 2 3 4; do
  sleep $((k == 1 ? 5 : 10))
  echo "t=${k}0s  D=$(ps -eo stat= | grep -c '^D')  R=$(ps -eo stat= | grep -c '^R')  $(cut -d' ' -f1-4 /proc/loadavg)"
done
wait
sed -n '3,6p' l34mp3.txt
sed 1d l34vm3.txt
echo "254:0 0" > $G/blkio.throttle.write_bps_device
rmdir $G
rm -f /tmp/l34d1 /tmp/l34d2 /tmp/l34d3 /tmp/l34d4 /tmp/l34d5 /tmp/l34d6
```

```text
boshlanishda: 1.59 2.55 2.34 1/275
D 16428 iomap_dio_rw             dd
D 16429 iomap_dio_rw             dd
D 16430 iomap_dio_rw             dd
t=10s  D=6  R=1  2.27 2.66 2.38 1/283
t=20s  D=6  R=1  2.84 2.78 2.42 1/285
t=30s  D=6  R=1  3.33 2.88 2.46 1/281
t=40s  D=6  R=1  3.74 2.99 2.49 1/281
18:49:33     CPU    %usr   %nice    %sys %iowait    %irq   %soft  %steal  %guest  %gnice   %idle
18:49:43     all    0.08    0.00    0.10   87.54    0.00    0.03    0.00    0.00    0.00   12.26
18:49:53     all    0.13    0.00    0.05   93.54    0.00    0.03    0.00    0.00    0.00    6.26
18:50:03     all    0.13    0.00    0.03   89.90    0.00    0.00    0.00    0.00    0.00    9.95
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu
 0  0      0 11861960 304328 2896292   34   49 16102  7211 5940   48 17  4 78  2  0  0
 0  6      0 11861068 304328 2896304    0    0     0  1103  194  189  0  0 12 88  0  0
 0  6      0 11864424 304328 2896304    0    0     0  1046  175  174  0  0  6 94  0  0
```

CPU deyarli bo'sh: `%usr` 0.08-0.13, `%idle` 6-12, `%iowait` 88-94. `ps` 6 ta `dd` ni `D` holatida ko'rsatadi, `WCHAN` (kernel'dagi kutish joyi) `iomap_dio_rw`: direct I/O tugashini kutish. `vmstat` da `b` (D holatidagi) ustuni 6, `r` esa 0, `wa` 88-94. Load esa 1.59 dan 3.74 gacha o'sdi: 40 soniya, 6 ta D task bo'lgan eksponensial o'rtacha `6 - (6 - 1.59) * e^(-40/60) = 3.74`. CPU yuki yo'q, load esa o'sdi. Shu sababli "load = CPU talabi" deb o'ylash noto'g'ri: Linux'da load `r` (CPU kutayotgan) va `b` (disk kutayotgan) yig'indisi. `vmstat` ning birinchi qatori (`0 0 ... 78 2`) boot'dan beri o'rtacha, shuning uchun uni e'tiborsiz qoldiring.

### CPU ustunlari: us, ni, sy, id, wa, hi, si, st

`mpstat`, `top` va `vmstat` ning foizlari `/proc/stat` dagi `cpu` qatoridan hisoblanadi: ikki surat orasidagi farqni jami farqqa bo'lish. Quyidagi skript shu hisobni `awk` bilan qiladi va `mpstat 5 1` bilan bir vaqtda solishtiradi (6 ta hog):

```bash
# /proc/stat 'cpu' qatoridan foizlar: ikki surat farqi (USER_HZ tick'lari)
pct() {
  awk 'NR==1 { for (i = 2; i <= 9; i++) a[i] = $i }
       NR==2 { t = 0; for (i = 2; i <= 9; i++) { d[i] = $i - a[i]; t += d[i] }
               printf "%%us=%.2f %%ni=%.2f %%sy=%.2f %%id=%.2f %%wa=%.2f %%hi=%.2f %%si=%.2f %%st=%.2f\n",
                      100*d[2]/t, 100*d[3]/t, 100*d[4]/t, 100*d[5]/t, 100*d[6]/t, 100*d[7]/t, 100*d[8]/t, 100*d[9]/t }'
}
echo "== 6 ta hog"
for i in 1 2 3 4 5 6; do timeout 10 python3 -c 'while True: pass' & done
sleep 2
mpstat 5 1 > l34mp.txt &
a=$(head -1 /proc/stat); sleep 5; b=$(head -1 /proc/stat)
printf '%s\n%s\n' "$a" "$b" | pct
wait
sed -n '3,4p' l34mp.txt
```

```text
== 6 ta hog
%us=99.70 %ni=0.00 %sy=0.00 %id=0.00 %wa=0.00 %hi=0.00 %si=0.00 %st=0.30
18:47:06     CPU    %usr   %nice    %sys %iowait    %irq   %soft  %steal  %guest  %gnice   %idle
18:47:11     all   99.70    0.00    0.00    0.00    0.00    0.00    0.30    0.00    0.00    0.00
```

Ikki manba bir xil: `%usr` 99.70 va `%steal` 0.30. Ustunlar ma'nosi:

- `us` (user): foydalanuvchi kodi (`guest` vaqti ham unga kiradi), `ni`: nice > 0 jarayonlarning user vaqti.
- `sy` (system): kernel kodi: syscall'lar va ularning ichidagi ish.
- `id` (idle) va `wa` (iowait): ikkalasi ham CPU'da bajariladigan task yo'q vaqt. `wa` da kamida bitta task shu CPU'dan I/O kutmoqda (yuqoridagi blkio tajribasida 88-94%). Bu CPU band degani emas va disk to'yinganini isbotlamaydi.
- `hi` va `si`: hardirq va softirq vaqti (33-dars). Bu yadroda `CONFIG_IRQ_TIME_ACCOUNTING` o'rnatilmagan, shuning uchun `hi` doim 0.00: hardirq vaqti alohida o'lchanmaydi.
- `st` (steal): vCPU ishga tayyor, lekin hypervisor unga fizik CPU bermagan vaqt. Bu VM'da `/proc/stat` da 3226 tick steal bor va 6 hog paytida 0.30% chiqdi.

Muhim eslatma: bu mashinada `CONFIG_TICK_CPU_ACCOUNTING=y` va HZ=250. Foizlar har tick'da (4 ms) "hozir CPU qaysi holatda" degan bitta namunaga asoslangan, ya'ni statistik baho. Uzoq oraliqda aniq, millisekund oralig'ida shovqinli.

### PSI: load'ning normallashtirilgan o'rnini bosuvchi

Load task'lar sonini sanaydi, PSI esa vaqtni: `/proc/pressure/cpu` dagi `some` qatori kamida bitta task CPU kutgan vaqt ulushini beradi. 6 ta hog 20 soniya ishlaganda, ishga tushirishdan oldin va keyin:

```bash
cat /proc/pressure/cpu
for i in 1 2 3 4 5 6; do timeout 22 python3 -c 'while True: pass' & done
sleep 20
cat /proc/pressure/cpu
grep -E '^procs_' /proc/stat
wait
```

```text
some avg10=0.22 avg60=3.83 avg300=12.07 total=414116181
full avg10=0.00 avg60=0.00 avg300=0.00 total=0
some avg10=42.89 avg60=16.60 avg300=14.51 total=424146001
full avg10=0.00 avg60=0.00 avg300=0.00 total=0
procs_running 8
procs_blocked 0
```

20 soniyadan keyin `some avg10` = 42.89, 100% emas. `kernel/sched/psi.c` ning izohi sababini aytadi: ko'p CPU'li tizimda `threads = min(nr_nonidle_tasks, nr_cpus)` va `SOME = min(nr_delayed_tasks / threads, 1)`. Bu yerda 6 task, 4 CPU: kechikkani 2, `threads` = 4, `SOME` = 2/4 = 50%. `total` (mikrosekund) ham 20 soniyada 10.03 soniyaga o'sdi, ya'ni aynan yarmi. `avg10` esa 50 * (1 - e^(-2)) = 43.2 ga yaqin: avg10 ham o'sha eksponensial o'rtacha, faqat 10 soniyalik vaqt doimiysi bilan. CPU uchun `full` qatori tizim darajasida aniqlanmagan va 5.13 dan beri nolga teng qilib beriladi (`k-psi`).

## Chuqurroq: load'ni qanday o'qish kerak

**Uch raqam trend beradi.** 1, 5 va 15 daqiqalik qiymat bir xil oqimning turli tezlikdagi o'rtachasi. `8.0, 3.0, 2.0` yaqinda keskin o'sishni bildiradi, `2.0, 3.0, 8.0` esa yuk tushayotganini. Birinchi raqamga bir o'lchov sifatida emas, uchalasini birga qarang.

**Load CPU soniga nisbatan o'qiladi, lekin qo'pol.** 4 CPU'li mashinada 6 ta hog load 6 ga olib keldi, ya'ni har CPU uchun 1.5 task. Oddiy qoida: runnable task'lar soni CPU sonidan oshsa, kimdir navbatda turibdi (saturation). Ammo D holatidagi task'lar ham sanalgani uchun (yuqoridagi `dd` tajribasi) load ning CPU soniga bo'linmasi sof CPU saturation'ini ko'rsatmaydi. Avval `vmstat 1` da `r` va `b` ni ajrating.

**Load va PSI bir narsani boshqacha o'lchaydi.** 6 hog / 4 CPU bo'lsa load = 6 (CPU'dan 1.5 baravar ko'p), PSI `some` = 50%. 257 hog / 256 CPU bo'lsa load = 257, PSI `some` = 0.4%. PSI "ish qancha kechikdi" ni beradi va yuk oshganda ham mantiqiy chegarada qoladi, load esa cheksiz o'sadi. Cgroup v2 da har cgroup uchun o'z `cpu.pressure` fayli bor (bu mashinada ildizda ham ko'rinadi), `/proc/loadavg` esa global: konteyner ichida ham xost'ning load'i ko'rinadi.

**Namuna oniy.** Har 5 soniyada `nr_active` ning bitta oniy qiymati olinadi. 5 soniya ichida tug'ilib o'lgan qisqa task'lar yoki aynan namuna paytiga to'g'ri kelmagan sakrashlar load'da ko'rinmaydi.

**Thread'lar ham sanaladi.** `1/270` dagi 270 jarayonlar emas, kernel scheduling entity'lar (thread'lar). 100 thread'li ilova 100 task bo'lib, hammasi runnable bo'lganda load ni 100 ga olib chiqishi mumkin.

## Misol: laboratoriya va mashq

### Kernel formulasi o'lchovga qarshi

Yuqoridagi 6 hog o'lchovini kernel'ning `calc_load()` formulasi bilan takrorlaymiz: `nr_active = 6`, har 5 soniyada `calc_load` (`FIXED_1 = 2048`, `EXP_1/5/15`), boshlang'ich load o'lchovning birinchi qatoridan. `/proc/loadavg` qiymatni yuzlikka qirqib ko'rsatgani uchun boshlang'ich holat sifatida `[x, x + 0.01)` oralig'ining o'rtasini olamiz:

```os run
// Kernel'ning calc_load() formulasi (fixed-point, FSHIFT = 11) va uni 6 ta hog bilan o'lchangan qatorga qo'llash
const F = 2048;                     // FIXED_1 = 1 << FSHIFT
const EXP = [1884, 2014, 2037];     // EXP_1, EXP_5, EXP_15 (har 5 soniyalik qadam uchun)
const calc = (load: number, exp: number, active: number) => {
  let n = load * exp + active * (F - exp);
  if (active >= load) n += F - 1;   // o'sayotganda yuqoriga yaxlitlanadi
  return Math.floor(n / F);
};
const show = (x: number) => (x >> 11) + "." + String(Math.floor(((x & 2047) * 100) / F)).padStart(2, "0");

// o'lchov (yuqoridagi skript chiqishi): [t soniya, 1 min, 5 min, 15 min]
const measured = [
  [0, 2.0, 2.59, 2.09], [10, 2.61, 2.7, 2.13], [21, 3.13, 2.81, 2.17], [31, 3.58, 2.92, 2.22],
  [41, 3.95, 3.02, 2.26], [51, 4.26, 3.12, 2.3], [61, 4.53, 3.21, 2.34], [71, 4.76, 3.3, 2.38],
  [81, 4.95, 3.39, 2.42], [91, 5.11, 3.48, 2.46], [101, 5.25, 3.56, 2.49],
];
// /proc/loadavg qiymatni o'ndan bir ulushga qirqib ko'rsatadi, shuning uchun boshlang'ich holat [x, x + 0.01) oralig'ining o'rtasi
let st = measured[0].slice(1).map((v) => Math.round((v + 0.005) * F));
const active = 6 * F;               // 6 ta hog: nr_running = 6
let t = 0;
const rows = measured.map(([sec, a, b, c]) => {
  while (t + 2 < sec) { st = st.map((x, i) => calc(x, EXP[i], active)); t += 5; }
  return { "t (s)": sec, "1m kernel": show(st[0]), "1m o'lchov": a.toFixed(2), "5m kernel": show(st[1]), "5m o'lchov": b.toFixed(2), "15m kernel": show(st[2]), "15m o'lchov": c.toFixed(2) };
});
os.table(rows);
```

```text
 t (s) | 1m kernel | 1m o'lchov | 5m kernel | 5m o'lchov | 15m kernel | 15m o'lchov
-------+-----------+------------+-----------+------------+------------+-------------
 0     | 2.00      | 2.00       | 2.59      | 2.59       | 2.09       | 2.09
 10    | 2.61      | 2.61       | 2.70      | 2.70       | 2.13       | 2.13
 21    | 3.13      | 3.13       | 2.81      | 2.81       | 2.17       | 2.17
 31    | 3.58      | 3.58       | 2.92      | 2.92       | 2.22       | 2.22
 41    | 3.95      | 3.95       | 3.02      | 3.02       | 2.26       | 2.26
 51    | 4.26      | 4.26       | 3.12      | 3.12       | 2.30       | 2.30
 61    | 4.53      | 4.53       | 3.21      | 3.21       | 2.34       | 2.34
 71    | 4.76      | 4.76       | 3.30      | 3.30       | 2.38       | 2.38
 81    | 4.95      | 4.95       | 3.39      | 3.39       | 2.42       | 2.42
 91    | 5.11      | 5.11       | 3.48      | 3.48       | 2.46       | 2.46
 101   | 5.25      | 5.25       | 3.56      | 3.56       | 2.49       | 2.49
```

Jadvaldagi 33 ta qiymatning hammasi (11 qator, uch ustun) o'lchov bilan mos tushdi: `calc_load` ni har 5 soniyada `nr_active = 6` bilan chaqirish kernel'ning ko'rsatganini aniq takrorlaydi. Demak o'sha 100 soniyada load'ni 6 ta runnable task belgilagan va hisob rostdan ham shu oddiy eksponensial o'rtacha. Ikki izoh: skriptdagi `t` 21, 31 kabi soniyalarga siljigan (`sleep 10` va buyruqlarning o'zi vaqt oladi), modelda esa har qator eng yaqin 5 soniyalik qadamga olinadi. Boshlang'ich holat esa `[x, x + 0.01)` oralig'ining o'rtasi sifatida tanlangan: bu tanlov mosligiga yordam bergan bo'lishi mumkin, shuning uchun bu mos kelish formulaning ishonchli ekanini ko'rsatadi, lekin boshqa agentlarning shu mashinadagi qisqa yukini istisno qilmaydi.

### Load nimani sanaydi: hog va disk kutish

Endi `os.sched.run` bilan ikki stsenariy, 4 CPU'da: A, 6 ta CPU task (har biri 600 ms) va B, 8 ta task: 10 ms CPU va 90 ms disk kutish (modelda `bursts` ning I/O qismi). Har 50 ms namunada kernel formulasidagi kabi `alive = ishlayotgan + navbatda + disk kutayotgan` sanaladi va eksponensial o'rtacha (12 namuna vaqt doimiysi: kernel'dagi 5 s / 60 s nisbati) hisoblanadi:

```os run
// 4 CPU. A: 6 ta hog (600 ms CPU). B: 8 ta task, har biri 10 ms CPU va 90 ms disk kutish (D holati), 6 marta
const hogs = Array.from({ length: 6 }, (_, i) => ({ name: "h" + i, arrival: 0, burst: 600 }));
const ios = Array.from({ length: 8 }, (_, i) => ({ name: "d" + i, arrival: 0, bursts: [10, 90, 10, 90, 10, 90, 10, 90, 10, 90, 10, 90, 10] }));
const E = Math.exp(-1 / 12);   // har 50 ms namuna, vaqt doimiysi 12 namuna: kernel'dagi 5 s / 60 s nisbati
function trace(tasks: any[]) {
  const r = os.sched.run(tasks, "eevdf", { cpus: 4 });
  const at = (t: number) => {
    const run = r.timeline.filter((s: any) => s.task !== "(switch)" && s.start <= t && t < s.end).length;
    const alive = r.tasks.filter((x: any) => x.arrival <= t && t < x.finish).length;
    return { run, alive };
  };
  return { r, at };
}
const A = trace(hogs), B = trace(ios);
let la = 0, lb = 0;
const rows: any[] = [];
for (let t = 0; t <= 600; t += 50) {
  const a = A.at(t), b = B.at(t);
  la = la * E + a.alive * (1 - E);
  lb = lb * E + b.alive * (1 - E);   // load = yugurayotgan + navbatda + disk kutayotgan (D)
  if (t % 100 === 50) rows.push({ "t (ms)": t, "A: ishlayapti": a.run, "A: navbatda": a.alive - a.run, "A: load": +la.toFixed(2), "B: ishlayapti": b.run, "B: kutmoqda": b.alive - b.run, "B: load": +lb.toFixed(2) });
}
os.table(rows);
os.table([
  { stsenariy: "A: 6 hog", "CPU band (har CPU)": A.r.utilization()[0], "tugadi (ms)": A.r.end },
  { stsenariy: "B: 8 disk-kutuvchi", "CPU band (har CPU)": B.r.utilization()[0], "tugadi (ms)": B.r.end },
]);
```

```text
 t (ms) | A: ishlayapti | A: navbatda | A: load | B: ishlayapti | B: kutmoqda | B: load
--------+---------------+-------------+---------+---------------+-------------+---------
 50     | 4             | 2           | 0.92    | 0             | 8           | 1.23
 150    | 4             | 2           | 1.7     | 0             | 8           | 2.27
 250    | 4             | 2           | 2.36    | 0             | 8           | 3.15
 350    | 4             | 2           | 2.92    | 0             | 8           | 3.89
 450    | 4             | 2           | 3.39    | 4             | 4           | 4.52
 550    | 4             | 2           | 3.79    | 4             | 4           | 5.06
 stsenariy          | CPU band (har CPU) | tugadi (ms)
--------------------+--------------------+-------------
 A: 6 hog           | 1                  | 900
 B: 8 disk-kutuvchi | 0.208              | 674
```

A da hamma vaqt 4 task ishlaydi va 2 task navbatda turadi, load 3.79 gacha o'sadi (12 namuna = bir vaqt doimiysi: 6 * (1 - e^(-1))). B da esa task'lar asosan disk kutadi, CPU atigi 0.208 (21%) band, lekin load A dan tez o'sadi va 5 dan o'tadi, chunki tirik task'lar soni 8. Bu real `dd` tajribasining modeli: CPU bo'sh bo'lsa ham load o'sadi. Model faqat sanalgan task'lar sonini beradi: u D va oddiy uyqu o'rtasidagi farqni bilmaydi (modelda disk kutayotgan task har doim load'ga kiradi, haqiqiy kernel'da faqat uninterruptible bo'lsa), `iowait` ni alohida hisoblamaydi va tick hisobini yo'q.

### Mashq: calc_load()

Kernel'ning fixed-point hisobini o'zingiz yozing. Starter `Math.exp` bilan hisoblaydi va kernel'dan bir-ikki yuzlikka farq qiladi:

```os run
// active: har 5 soniyalik namunadagi nr_running + nr_uninterruptible. which: 1, 5 yoki 15 (minut). start: boshlang'ich load (o'nlik son).
// Natija: har qadamdan keyingi load, /proc/loadavg kabi "butun.yuzlik" matn ko'rinishida.
function loadSeries(active: number[], which: 1 | 5 | 15, start = 0): string[] {
  const e = Math.exp(-5 / (which * 60));
  let load = start;
  // TODO: kernel haqiqiy sonlar bilan emas, fixed-point butun sonlar bilan hisoblaydi, shuning uchun raqamlar farq qiladi.
  //   Kerak: FIXED_1 = 2048, EXP_1/5/15 = 1884/2014/2037, calc_load() (active >= load bo'lsa +FIXED_1-1)
  //   va ko'rsatishda LOAD_INT/LOAD_FRAC (yuzlik qirqiladi, yaxlitlanmaydi).
  return active.map((a) => {
    load = load * e + a * (1 - e);
    return load.toFixed(2);
  });
}

console.log(loadSeries([4, 4, 4], 1).join(" "));
console.log(loadSeries([0], 1, 5).join(" "));
```

```os test
const eq = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);
check("0 dan 4 ta task, bir qadam (1 daqiqalik)", () => eq(loadSeries([4], 1), ["0.32"]));
check("kamayish: 5.00 dan active=0: qirqiladi, yaxlitlanmaydi", () => eq(loadSeries([0], 1, 5), ["4.59"]));
check("15 daqiqalik, 12 qadam (o'sishda yuqoriga yaxlitlanadi)", () => eq(loadSeries(Array(12).fill(8), 15), ["0.04", "0.08", "0.12", "0.17", "0.21", "0.25", "0.29", "0.33", "0.38", "0.42", "0.46", "0.50"]));
check("5 daqiqalik, start 1.5, avval kamayish keyin o'sish", () => eq(loadSeries([0, 0, 6, 6, 6], 5, 1.5), ["1.47", "1.45", "1.52", "1.60", "1.67"]));
check("boshqa ma'lumot: 6 task, 1 daqiqalik, 12 qadam", () => eq(loadSeries(Array(12).fill(6), 1), ["0.48", "0.92", "1.32", "1.70", "2.04", "2.36", "2.65", "2.92", "3.17", "3.39", "3.60", "3.79"]));
check("15 daqiqalik, start 0.5, active=1", () => eq(loadSeries(Array(6).fill(1), 15, 0.5), ["0.50", "0.50", "0.50", "0.51", "0.51", "0.51"]));
```

## Qachon qo'llamaslik kerak

- **Load average bilan sig'imni baholamang.** U CPU talabini, disk kutishni va thread'lar sonini aralashtiradi. Load 6 degani "2 ta CPU yetishmaydi" degani emas: 6 ta D holatidagi task ham load 6 beradi. Qaror uchun `r` va `b` ni ajrating, so'ng PSI `cpu` va `io` ni qo'shing.
- **Load'dan darhol kechikishni chiqarmang.** Quota bilan cheklangan konteyner (35-dars) load 0.5 bo'lsa ham throttle bo'lib sekinlashishi mumkin, chunki ish navbatda emas, vaqt cheklovida.
- **Konteynerda `uptime` ga ishonmang.** `/proc/loadavg` global va konteynerga xos emas. Konteyner uchun cgroup'ning `cpu.pressure` yoki `cpu.stat` ini o'qing.
- **Ustun foizlarini aniq deb o'ylamang.** `us/sy/si/st` tick'da sinab olinadi (HZ=250: 4 ms). Bu yadroda `hi` doim 0 va boshqa hisob (`IRQ_TIME_ACCOUNTING`) bilan boshqacha bo'lardi. Millisekundli hodisalarni bu ustunlar bilan tahlil qilmang.
- **`wa` ni disk tashxisi deb olmang.** Yuqori `iowait` disk to'yinganini isbotlamaydi: yuqorida sabab diskning o'zi emas, cgroup cheklovi edi. Asinxron I/O'da u nol bo'lishi ham mumkin. Disk uchun `iostat` (util, await, navbat uzunligi) ishlating.
- **Steal nol bo'lsa, hypervisor'ga ishonmang.** Ba'zi virtualizatsiyada `st` umuman hisoblanmaydi; bu VM'da hisoblanadi (3226 tick), lekin shovqinli.
- **Modelni haqiqat deb o'ylamang.** Laboratoriyada D va oddiy uyqu farqi, iowait, tick hisobi, NO_HZ va 5 soniyalik namuna aliasing'i yo'q; `alive` hisobi kernel'dagi `nr_running + nr_uninterruptible` ning soddalashtirilgan o'xshashi.

## Production'da

- **Tezkor ko'rinish:** `uptime` yoki `cat /proc/loadavg`, `nproc` bilan solishtiring. `vmstat 1` da `r` (runnable) va `b` (D) ustunlari, `us/sy/id/wa/st`; `mpstat -P ALL 1` CPU'lar bo'yicha (bitta CPU 100% bo'lib, qolganlari bo'sh bo'lishi mumkin).
- **D holatidagilarni toping:** `ps -eo state,pid,wchan:24,comm | awk '$1=="D"'` (yuqoridagidek, `WCHAN` qayerda kutayotganini ko'rsatadi: `iomap_dio_rw`).
- **Jarayon bo'yicha CPU:** `pidstat -u 1` (`%usr`, `%system`, `%wait`: runnable lekin CPU kutgan vaqt, `%CPU`). `perf` hodisalari bu dars doirasida emas.
- **PSI ogohlantirishlari:** `/proc/pressure/cpu` dagi `some avg60` ni kuzating. Load'ga qaraganda CPU soniga bog'liq emas va cgroup darajasida ham mavjud (`cpu.pressure`). Kubernetes va systemd'da throttle bilan birga ko'ring (35-dars).
- **Load ogohlantirishi qo'ysangiz:** CPU soniga normallashtirib va 5 yoki 15 daqiqalik qiymat bo'yicha (1 daqiqalik shovqinli), D holati manbalarini (disk, NFS) alohida kuzating.
- **Steal:** VM'da `%steal` ni doimiy kuzating (`mpstat`, `vmstat st`). Doimiy noldan katta bo'lsa, host oversubscribe qilingan bo'lishi mumkin.
- **Soniyalik hisob uchun:** `/proc/stat` ning ikki suratini o'zingiz olib farqini oling (yuqoridagi `awk`), hisoblagichlar boot'dan beri kumulyativ.

## Xulosa

- Load average = `nr_running + nr_uninterruptible` ning eksponensial so'nuvchi o'rtachasi, har 5 soniyada (`LOAD_FREQ = 5*HZ+1`) fixed-point `calc_load()` bilan (`FIXED_1 = 2048`, `EXP_1/5/15 = 1884/2014/2037`). 6 hog o'lchovi bu formula bilan 33 qiymatda mos tushdi.
- Linux load'ga D holatidagi task'lar ham kiradi: 6 ta disk kutayotgan `dd` CPU 0.1% bo'lsa ham load'ni 1.59 dan 3.74 ga ko'tardi. Shuning uchun load CPU talabi emas, tizimga umumiy yuk; `vmstat` ning `r` va `b` ustunlari sababini ajratadi.
- 1, 5, 15 daqiqalik qiymatlar bir oqimning turli vaqt doimiysidagi (60, 300, 900 soniya) o'rtachasi: ularning tartibi yukning o'sishi yoki kamayishini ko'rsatadi.
- `us/ni/sy/id/wa/hi/si/st` `/proc/stat` ning USER_HZ tick'laridan hisoblanadi va tick'da sinab olinadi (bu yadroda `hi` = 0). `wa` idle ning bir qismi, `st` hypervisor olgan vaqt.
- PSI `some` kechikkan task'lar ulushini CPU soniga nisbatan o'lchaydi: 6 hog / 4 CPU da 50%, load esa 6. Qaror uchun load, `r`/`b`, `mpstat` va PSI'ni birga ishlating.
