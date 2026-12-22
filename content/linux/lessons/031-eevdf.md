---
n: 31
slug: eevdf
title: "EEVDF: Linux'ning hozirgi scheduler'i"
summary: "Earliest Eligible Virtual Deadline First: lag (task o'z ulushidan qancha oldinda yoki orqada), eligible task'lar, virtual deadline = vruntime + slice / weight va eng erta deadline'ni tanlash. Lag'ning uyquda saqlanishi, run-to-parity va qisqa slice'li task'ning wakeup preemption'i. Real Linux 6.18 da se.slice = 2.1 ms ko'rsatiladi, sched_setattr bilan slice so'ralganda 0.1 ms dan 100 ms gacha qisqartiriladi va qisqa slice uyg'onish kechikishining p99 qiymatini 2.7 ms dan 0.1 ms gacha tushiradi, lekin slice tugashini tick (4 ms) belgilaydi. Laboratoriyada baseSlice va runToParity'ning latency va context switch narxi ko'riladi, mashqda eligible va deadline bo'yicha tanlash yoziladi."
duration: 60
sources:
  - id: k-eevdf
    note: "sched-eevdf: lag, eligible task'lar, eng erta virtual deadline, deferred dequeue va lag decay, sched_setattr bilan slice so'rash"
  - id: eevdf-paper
    note: "Stoica va Abdel-Wahab (1995): EEVDF algoritmi, ulushga mutanosib taqsimot va chegaralangan lag"
  - id: k-sched-fair
    note: "kernel/sched/fair.c: entity_lag, place_entity, update_deadline, __setparam_fair (slice 0.1 ms dan 100 ms gacha), pick_eevdf, features.h"
  - id: man-sched-setattr
    note: "sched_setattr(2): struct sched_attr, size maydoni va chaqiruv qoidalari. sched_runtime'ning oddiy (SCHED_OTHER) task uchun slice ma'nosi fair.c dan olingan"
quiz:
  - q: "EEVDF'da task'ning lag'i musbat (lag >= 0) bo'lsa nima deyiladi va nima ma'noni anglatadi?"
    options:
      - "Priority'si ko'tarilgan: u navbatdagi har qanday task'dan oldin tanlanadi"
      - "Ulushidan ortiq CPU olgan: boshqalar quvib yetguncha kutadi"
      - "Eligible: u adolatli ulushidan ko'p olmagan, tanlanishi mumkin"
      - "Uxlayapti: lag musbat ekan, vruntime'i o'smay turadi"
    answer: 2
    explain: "lag = ideal ulush minus haqiqiy olgan CPU, ya'ni w * (V - vruntime). V - barcha tayyor task'lar vruntime'ining og'irlikli o'rtachasi. lag >= 0 bo'lsa vruntime <= V, task eligible. Musbat lag 'sizga CPU qarz' degani, priority emas: tanlashda baribir eligible task'lar ichidan eng erta deadline'lisi yutadi. Manfiy lag (vruntime > V) ulushdan ortiq olganlikni bildiradi."
  - q: "EEVDF tanlash qoidasi qaysi?"
    options:
      - "Eligible task'lar orasidan eng erta virtual deadline'lisi"
      - "Hamma tayyor task'lar orasidan eng kichik vruntime'lisi"
      - "Eng uzun kutgan task"
      - "Eng qisqa qolgan burst'li task"
    answer: 0
    explain: "k-eevdf: 'lag >= 0 bo'lgan task'lar tanlanadi, har biri uchun virtual deadline hisoblanadi va eng erta deadline'li ishga tushadi'. Eng kichik vruntime CFS qoidasi edi (30-dars). Kutish vaqti yoki burst uzunligi to'g'ridan-to'g'ri ishlatilmaydi: scheduler burst'ni bilmaydi."
  - q: "Ikki task'ning vruntime'i teng. A: nice 0 (weight 1024), B: nice 5 (weight 335), ikkalasi 3 ms slice so'ragan. Virtual deadline = vruntime + slice * 1024 / weight. Qaysi biri qachon tanlanadi?"
    options:
      - "Deadline'lari teng, chunki slice bir xil: CPU navbat bilan teng bo'linadi"
      - "B avval: og'irligi kichik task'ning deadline'i yaqinroq hisoblanib chiqadi"
      - "Hech biri: vruntime teng bo'lsa lag nol, nol lag'li task tanlanmaydi"
      - "A avval (deadline 3, B da 9.2); B kamroq, lekin to'liq 3 ms ishlaydi"
    answer: 3
    explain: "Og'irlik slice'ni emas, virtual deadline'ning uzoqligini o'zgartiradi: kichik og'irlik slice'ni virtual vaqtda cho'zadi, B ning deadline'i uzoqroq, shuning uchun u kamroq tanlanadi. Laboratoriyada nice 5 task har ~12 ms da 3 ms ishladi va 1000 ms da 247 ms oldi (kutilgan 247)."
  - q: "Real Linux 6.18 da dars skripti sched_setattr bilan sched_runtime = 50000 (50 mikrosekund) berdi. /proc/self/sched da se.slice nima ko'rsatdi?"
    options:
      - "50000: so'ralgan qiymat o'zgarishsiz yoziladi"
      - "100000: kernel slice'ni 0.1 ms dan pasaytirmaydi"
      - "2100000: so'rov rad etilib, standart qiymat qoladi"
      - "0: juda kichik qiymat slice'ni butunlay o'chiradi"
    answer: 1
    explain: "fair.c da __setparam_fair slice'ni clamp(sched_runtime, 0.1 ms, 100 ms) bilan cheklaydi. O'lchovda 50000 -> 100000, 200000000 -> 100000000, 0 esa standart 2100000 ga qaytardi. so'rov rad etilmaydi (xato qaytmadi), shunchaki chegaraga keltiriladi."
  - q: "Ikki hog bir CPU'da, ikkalasi ham slice = 0.1 ms so'ragan. Darsdagi o'lchovda 2 soniyada nr_switches nechta bo'ldi?"
    options:
      - "20000 atrofida, har 0.1 ms da almashadi"
      - "0 ta, juda qisqa slice e'tiborga olinmaydi"
      - "250 atrofida, slice tick'da tekshiriladi"
      - "2 ta, har bir hog CPU'ga bir martadan qo'yiladi"
    answer: 2
    explain: "Standart slice (2.1 ms) bilan 250 va 251, slice 0.1 ms bilan 254 va 252 ta almashish: har jarayonda sekundiga 125 ta, ikkalasida birgalikda sekundiga 250, ya'ni har ~4 ms da. Kernel hujjati ham base_slice tick'dan kichik bo'lsa ta'siri kam deb yozadi. Qisqa slice asosan uyg'onishdagi preemption qarorlariga ta'sir qiladi, ishlayotgan task'ni tick'dan tez almashtirmaydi."
  - q: "RUN_TO_PARITY nima uchun kerak?"
    options:
      - "Joriy task 0-lag yoki slice oxirigacha uyg'ongan task'ga o'rin bermasin"
      - "Runqueue'dagi hamma task'larning vruntime'i bitta qiymatga tenglansin"
      - "Real-time task'lar SCHED_OTHER task'larini darhol siqib chiqara olsin"
      - "Band CPU'dagi task slice'i tugamasdan bo'sh CPU'ga ko'chirib o'tkazilsin"
    answer: 0
    explain: "features.h izohi: wakeup preemption 'joriy task 0-lag nuqtasiga yetguncha yoki slice'ini tugatguncha' to'xtatiladi; PREEMPT_SHORT esa shu to'siqni qisqaroq slice'li uyg'ongan task uchun bekor qiladi. Laboratoriyada to'siqni o'chirishning o'zi web'ga yordam bermadi (baseSlice=3 da o'rtacha kutish 1.95 va 1.96 ms), almashishlar esa ko'paydi (764 dan 816 ga): web'ning slice'i hog'larniki bilan bir xil, shuning uchun uyg'onganda uning deadline'i erta bo'lmaydi."
  - q: "Laboratoriyada baseSlice 3 dan 0.3 ms ga tushirilganda (runToParity=true) web'ning o'rtacha kutishi 1.95 dan 0.29 ms ga tushdi, lekin almashishlar 764 dan 8078 ga o'sdi va hog1 tugashi 2459 dan 2825 ms ga cho'zildi (har almashish 0.05 ms). Xulosa?"
    options:
      - "Qisqa slice sof foyda: latency ham, throughput ham birga yaxshilanadi"
      - "Latency kamayadi, throughput tushadi: faqat sezgir task'ga qisqartiring"
      - "Slice latency'ga ta'sir qilmaydi: kutish kamayishi o'lchov tasodifi"
      - "Slice faqat priority bilan ishlaydi: hog'larning nice'ini oshirish kerak"
    answer: 1
    explain: "Bu EEVDF'ning asosiy savdosi: latency va overhead. Hamma uchun global kichik slice 'adolatli' ko'rinadi, lekin 8078 almashish hog1 ning tugash vaqtini 15% cho'zdi (2459 dan 2825 gacha). sched_setattr slice'ni task bo'yicha belgilash imkonini beradi: faqat web/audio kabi task qisqa slice so'raydi, hog'lar standartda qoladi."
task:
  title: "EEVDF tanlovi: eligible va eng erta deadline"
  prompt: |
    `pickEevdf(tasks)` funksiyasini yozing. Har task: `{ name, vruntime, weight, slice }`, bunda `vruntime` so'rov (request) boshlanishidagi virtual vaqt, `slice` so'ralgan CPU vaqti (ms), `weight` nice'dan (nice 0 = 1024). Funksiya ishga tushadigan task nomini qaytaradi.

    Qoidalar:

    1. `V = sum(weight * vruntime) / sum(weight)` (og'irlikli o'rtacha).
    2. Task eligible, agar `vruntime <= V` (lag >= 0).
    3. Eligible task uchun `virtual deadline = vruntime + slice * 1024 / weight`.
    4. Eligible'lar ichidan eng kichik deadline'li task qaytariladi (teng bo'lsa massivda oldingisi).

    Starter eski CFS qoidasini (eng kichik vruntime) qo'llaydi: `c` kabi qisqa slice'li task uning uchun hech qachon foyda bermaydi.
  lang: ts
  starter: |
    // tasks: { name, vruntime, weight, slice } - vruntime so'rov boshlanishidagi qiymat, slice - so'ralgan vaqt (ms).
    type Req = { name: string; vruntime: number; weight: number; slice: number };
    function pickEevdf(tasks: Req[]): string {
      // TODO 1: V = sum(w * vruntime) / sum(w); vruntime > V bo'lgan task eligible emas
      // TODO 2: eligible task'lar orasidan eng kichik virtual deadline: vd = vruntime + slice * 1024 / weight
      // Hozir CFS qoidasi: faqat eng kichik vruntime
      return tasks.reduce((a, b) => (b.vruntime < a.vruntime ? b : a)).name;
    }

    const slices: Record<string, number> = { a: 3, b: 3, c: 0.5 };
    const policy = {
      name: "eevdf-slice",
      pick: (ready: any[]) => {
        const name = pickEevdf(ready.map((t) => ({ name: t.name, vruntime: t.vruntime, weight: os.sched.weight(t.nice), slice: slices[t.name] })));
        return ready.find((t) => t.name === name);
      },
      slice: (t: any) => slices[t.name],
    };
    const r = os.sched.run(["a", "b", "c"].map((name) => ({ name, arrival: 0, burst: 600 })), policy as any, { until: 300 });
    const gap: Record<string, number> = {}, last: Record<string, number> = {};
    for (const s of r.timeline) {
      if (last[s.task] !== undefined) gap[s.task] = Math.max(gap[s.task] ?? 0, s.start - last[s.task]);
      last[s.task] = s.end;
    }
    os.table(r.tasks.map((t) => ({ task: t.name, slice: slices[t.name], cpu: t.cpu, "eng uzun kutish": gap[t.name] })));
  solution: |
    // tasks: { name, vruntime, weight, slice } - vruntime so'rov boshlanishidagi qiymat, slice - so'ralgan vaqt (ms).
    type Req = { name: string; vruntime: number; weight: number; slice: number };
    function pickEevdf(tasks: Req[]): string {
      const W = tasks.reduce((s, t) => s + t.weight, 0);
      const V = tasks.reduce((s, t) => s + t.weight * t.vruntime, 0) / W;   // og'irlikli o'rtacha vruntime
      let best: Req | null = null;
      let bestVd = Infinity;
      for (const t of tasks) {
        if (t.vruntime > V + 1e-9) continue;                 // lag < 0: eligible emas
        const vd = t.vruntime + (t.slice * 1024) / t.weight;  // virtual deadline = ve + r / w
        if (vd < bestVd) { best = t; bestVd = vd; }
      }
      return best!.name;
    }

    const slices: Record<string, number> = { a: 3, b: 3, c: 0.5 };
    const policy = {
      name: "eevdf-slice",
      pick: (ready: any[]) => {
        const name = pickEevdf(ready.map((t) => ({ name: t.name, vruntime: t.vruntime, weight: os.sched.weight(t.nice), slice: slices[t.name] })));
        return ready.find((t) => t.name === name);
      },
      slice: (t: any) => slices[t.name],
    };
    const r = os.sched.run(["a", "b", "c"].map((name) => ({ name, arrival: 0, burst: 600 })), policy as any, { until: 300 });
    const gap: Record<string, number> = {}, last: Record<string, number> = {};
    for (const s of r.timeline) {
      if (last[s.task] !== undefined) gap[s.task] = Math.max(gap[s.task] ?? 0, s.start - last[s.task]);
      last[s.task] = s.end;
    }
    os.table(r.tasks.map((t) => ({ task: t.name, slice: slices[t.name], cpu: t.cpu, "eng uzun kutish": gap[t.name] })));
  solutionNotes: |
    - Birinchi qadam V: barcha tayyor task'lar vruntime'ining og'irlikli o'rtachasi. `vruntime <= V` bo'lgan task ulushidan kam yoki aniq olgan (lag >= 0), shuning uchun tanlanishi mumkin. Deadline'i eng erta bo'lsa ham eligible bo'lmagan task o'tkazib yuboriladi: aynan shu uni ulushidan ortiq CPU olishdan saqlaydi.
    - Deadline = `vruntime + slice * 1024 / weight`. Slice qisqa yoki og'irlik katta bo'lsa deadline erta: latency-sezgir task shu yo'l bilan oldinga chiqadi. Ulush esa o'zgarmaydi, chunki vruntime hamon og'irlikka bo'linib o'sadi.
    - CFS'dan farq bitta qator: `eng kichik vruntime` o'rniga `eligible ichida eng kichik deadline`. Teng vruntime'da CFS birinchisini oladi, EEVDF esa kimning so'rovi qisqaligiga qaraydi.
    - Haqiqiy kernel'da bu tanlov augmented red-black tree'da O(log n) da bajariladi (`pick_eevdf`): daraxt vruntime bo'yicha tartiblangan va har tugun o'z pastki daraxtidagi eng erta deadline'ni saqlaydi. Massiv bilan sikl O(n), g'oya bir xil.
  checklist:
    - "V og'irlikli o'rtacha sifatida hisoblanadi"
    - "vruntime > V bo'lgan task chiqarib tashlanadi (eligible emas)"
    - "Deadline = vruntime + slice * 1024 / weight"
    - "Eligible'lar ichidan eng kichik deadline tanlanadi, teng bo'lsa oldingisi"
---

## Muammo

Bir serverda ikki xil ish bor. Birinchisi: ma'lumotlar bazasi so'rovini hal qiluvchi thread, har so'rov 0.3 ms CPU yeydi va foydalanuvchi javobni kutib turadi. Ikkinchisi: fon kompressiyasi, u to'xtamay CPU yeydi. CFS davrida (30-dars) bu ikkalasi haqida scheduler'ga ikkita narsa deyish mumkin edi: `nice` va cgroup og'irligi. Ikkalasi ham **ulushni** o'zgartiradi: kim 1000 ms ning qancha qismini oladi. Lekin so'rov thread'i uchun ulush muhim emas (u CPU'ning 5% ini ham to'ldirmaydi), unga **kutish** muhim: uyg'onganida CPU'ga qancha tezlikda chiqadi. Kutishni boshqaradigan tugma faqat global bo'lgan: `sched_latency_ns` va `sched_min_granularity_ns`, ular hamma task uchun birdek ta'sir qilardi.

Kernel 6.6 dan boshlab Linux tanlash qoidasini almashtirdi va shu savolga javob topdi: **EEVDF** (Earliest Eligible Virtual Deadline First). Unda har task o'z ulushini nice orqali oladi, kutish esa alohida son bilan belgilanadi: task so'ragan CPU bo'lagi (slice). Qisqa slice so'ragan task uyg'onganda erta deadline oladi va navbatda oldinga chiqadi, CPU ulushi esa o'zgarmaydi. Bu dars shu g'oyani, uning kernel'dagi formulalarini va 6.18 kernelli shu mashinada `sched_setattr` bilan o'lchangan natijalarni ko'rsatadi.

## Asosiy g'oya

### Lag: kimga CPU qarz

CFS'dan bitta narsa o'zgarmagan: har task `vruntime` to'playdi, `vruntime += delta * 1024 / weight`. EEVDF unga yana bir son qo'shadi: `V`, ya'ni runqueue'dagi tayyor task'lar vruntime'ining **og'irlikli o'rtachasi**: `V = sum(w_j * v_j) / sum(w_j)`. Kernel (`fair.c`) kommentariyasi buni shunday yozadi: `lag_i = S - s_i = w_i * (V - v_i)`. Ya'ni task'ning lag'i uning ideal ulushi bilan haqiqiy olgan CPU'si orasidagi farq.

Mantiqiy ma'nosi sodda. Agar task'ning vruntime'i o'rtachadan kichik (`v_i < V`), u o'z ulushidan kam olgan: lag musbat, unga CPU "qarz". Agar vruntime o'rtachadan katta bo'lsa, u ortiqcha olgan: lag manfiy. Kernel hujjati (k-eevdf) shuni aytadi: musbat lag task'ga CPU qarz, manfiy lag esa ulushidan oshganini bildiradi. `lag >= 0` bo'lgan task **eligible** (tanlanishga loyiq) deyiladi, ya'ni `vruntime <= V`.

### Virtual deadline va tanlash

Har task scheduler'dan bitta so'rov (request) qiladi: "menga `r` ms CPU kerak". Standart holda `r` = `base_slice`. Virtual deadline shunday hisoblanadi:

`vd = ve + r / w`

Bu yerda `ve` so'rov boshlanishidagi vruntime, `r / w` esa slice'ning og'irlikka bo'lingan virtual uzunligi. Kernel kodida: `se->deadline = se->vruntime + calc_delta_fair(se->slice, se)`. Task o'z so'rovini to'liq sarflasa (`vruntime` deadline'ga yetsa), yangi so'rov ochiladi va deadline yana suriladi.

Tanlash qoidasi ikki qadam. Birinchi: faqat eligible task'lar qoladi. Ikkinchi: ular orasidan eng erta virtual deadline'lisi ishga tushadi. Hujjat yozganidek, aynan shu qisqa slice'li task'larga ustunlik beradi: ular erta deadline oladi va javobi tez bo'ladi.

Slice vaqtini bu mashinada ko'ramiz: `/proc/self/sched` da `se.slice : 2100000`, ya'ni 2.1 ms. `fair.c` da `sysctl_sched_base_slice` boshlang'ich qiymati 0.7 ms, u yadro soniga qarab ko'paytiriladi: `1 + log2(min(CPU, 8))` = 3 (4 yadro). 0.7 * 3 = 2.1 ms. Eslatma: formulalar `fair.c` ning v6.18 teg'idan olingan (shu mashinaning kernel'i 6.18.44), qiymatlarni esa shu mashinaning `/proc` idan o'qidik.

### Og'irlik slice'ni emas, deadline'ni cho'zadi

Nice 5 (weight 335) task 3 ms so'rasa, uning virtual deadline'i `3 * 1024 / 335 = 9.2` virtual ms ga suriladi, nice 0 task uchun esa 3. Shuning uchun nice 5 task kamroq tanlanadi, lekin har tanlanganda haqiqiy vaqtda to'liq 3 ms ishlaydi. Yuqoridagi lab buni aniq ko'rsatadi.

## Chuqurroq: lag saqlanishi, run-to-parity va slice so'rash

### Uyquda lag saqlanadi

CFS'da uyg'ongan task `min_vruntime - latency/2` bilan "sleeper kredit" olardi (30-dars). EEVDF'da bu o'rniga **lag saqlanadi**: task runqueue'dan chiqayotganda `se->vlag` yoziladi, qaytib kirganda `vruntime = V - vlag` qilib joylashtiriladi (`PLACE_LAG`). Ulushidan kam olgan task uyg'onganda o'z krediti bilan qaytadi, ortiqcha olgan esa qarzi bilan: uxlab "qarzni o'chirib" bo'lmaydi.

Kredit cheksiz emas. `update_entity_lag` (6.18) vlag'ni `+-max(2 * slice, tick)` oralig'iga cheklaydi (og'irlikka bo'lib masshtablanib). Hujjat qo'shimcha mexanizmni ham eslatadi: manfiy lag'li task uxlasa, u hamon runqueue'da "deferred dequeue" belgisi bilan qoladi va uning lag'i vaqt o'tishi bilan "so'nadi" (decay). Qisqa uyqu bilan qarzdan qutulish yo'li yopilgan, uzoq uxlagan task esa nihoyat lag'ini nolga tushiradi.

### Wakeup preemption va run-to-parity

Uyg'ongan task hozirgi task'ni qachon siqib chiqaradi? Hujjat: "agar deadline'i erta bo'lsa". Lekin kernel (`features.h`, v6.18) bir to'siq qo'shgan: `RUN_TO_PARITY` hozirgi task 0-lag nuqtasiga yetguncha yoki slice'ini tugatguncha wakeup preemption'ni to'xtatadi. Maqsad: ortiqcha context switch bo'lmasin. `check_preempt_wakeup_fair` da esa shu to'siq qisqa slice'li task uchun bekor qilinadi: uyg'ongan task hozirgidan qisqaroq slice so'ragan bo'lsa (`PREEMPT_SHORT`), hozirgi task'ning himoyasi olib tashlanadi va uyg'ongan task eng yaxshi kandidat (eligible va eng erta deadline) bo'lsa, darhol preempt qiladi. Natijada qisqa slice'li task uchun uyg'onish tez, hog'lar esa baribir to'liq bo'laklarda ishlaydi. Shu funksiyada yana bir qoida bor: SCHED_BATCH va SCHED_IDLE task'lar uyg'onganda hech kimni preempt qilmaydi. Yana ikki xususiyat: `PLACE_DEADLINE_INITIAL` yangi task'ga "yarim slice" beradi, `DELAY_DEQUEUE` yuqoridagi deferred dequeue'ni yoqadi. Ularning shu mashinadagi holatini ko'rib bo'lmaydi: debugfs (`/sys/kernel/debug/sched/features`) ulanmagan, faqat tracefs bor, shuning uchun v6.18 `features.h` dagi standart qiymatlarga tayanamiz.

### Slice so'rash: sched_setattr

Task o'z slice'ini `sched_setattr()` bilan so'raydi: `struct sched_attr` ning `sched_runtime` maydoni SCHED_OTHER task uchun slice vazifasini bajaradi. `fair.c` dagi `__setparam_fair`: agar `sched_runtime != 0`, `se->slice = clamp(sched_runtime, 0.1 ms, 100 ms)`, nol bo'lsa standart qiymat tiklanadi. Struktura o'lchami (`size`) 48 bayt (eng kichik versiya), x86-64 da syscall raqami 314. Quyida buni Python `ctypes` bilan qildik (to'g'ridan-to'g'ri `syscall` orqali):

```bash
cat > l31slice.py <<'PY'
import ctypes, os, struct
libc = ctypes.CDLL(None, use_errno=True)

def set_slice(ns):  # sched_setattr(0, &attr, 0): SCHED_OTHER, sched_runtime = slice
    attr = ctypes.create_string_buffer(struct.pack("IIQiIQQQ", 48, 0, 0, 0, 0, ns, 0, 0), 48)
    if libc.syscall(314, 0, attr, 0) != 0:  # 314 = x86-64 da sched_setattr
        raise OSError(ctypes.get_errno(), os.strerror(ctypes.get_errno()))

def proc_slice():
    return next(int(l.split(":")[1]) for l in open("/proc/self/sched") if l.startswith("se.slice"))

print("boshlang'ich: se.slice =", proc_slice())
for ns in (500000, 50000, 200000000, 0):
    set_slice(ns)
    print("sched_runtime =", ns, "-> se.slice =", proc_slice())
PY
python3 l31slice.py
```

```text
boshlang'ich: se.slice = 2100000
sched_runtime = 500000 -> se.slice = 500000
sched_runtime = 50000 -> se.slice = 100000
sched_runtime = 200000000 -> se.slice = 100000000
sched_runtime = 0 -> se.slice = 2100000
```

50 mikrosekund 100 mikrosekundga, 200 ms esa 100 ms ga keltirildi, nol esa standart 2.1 ms ni qaytardi. Bu `fair.c` dagi `clamp` bilan aynan mos. So'rov rad etilmaydi: kernel qiymatni chegaraga keltiradi.

## Misol: laboratoriya va real o'lchovlar

### Slice, run-to-parity va latency narxi

`web` task 1 ms hisoblaydi, keyin 6 dan 10 ms gacha notekis kutadi (I/O). Ikkita hog har biri 1200 ms CPU talab qiladi. Modelda har almashishga 0.05 ms narx qo'yilgan. Jadval `baseSlice` va `runToParity` o'zgarganda `web` ning uyg'onishdan CPU'ga chiqishgacha kutishi, jami almashishlar soni va `hog1` ning tugash vaqtini beradi:

```os run
// web: 1 ms CPU, so'ng 6-9 ms I/O (notekis davr); ikkita hog 1200 ms CPU talab qiladi.
const mk = () => [
  { name: "hog1", arrival: 0, burst: 1200 },
  { name: "hog2", arrival: 0, burst: 1200 },
  { name: "web", arrival: 0, bursts: Array.from({ length: 41 }, (_, i) => (i % 2 === 0 ? 1 : 6 + ((i * 7) % 11) / 2.5)) },
];
function run(baseSlice: number, runToParity: boolean) {
  const r = os.sched.run(mk(), "eevdf", { trace: true, switchCost: 0.05, eevdf: { baseSlice, runToParity } });
  const waits: number[] = [];
  let woke = -1;
  for (const l of r.logs) {
    const t = Number(l.slice(0, 7)), msg = l.slice(9);
    if (msg === "web I/O dan qaytdi") woke = t;
    else if (woke >= 0 && msg.startsWith("CPU0: web ishga tushdi")) { waits.push(t - woke); woke = -1; }
  }
  const sw = r.tasks.reduce((s, t) => s + t.voluntary + t.involuntary, 0);
  return {
    baseSlice, runToParity,
    "web kutish o'rtacha": +(waits.reduce((s, x) => s + x, 0) / waits.length).toFixed(2),
    "web kutish max": +Math.max(...waits).toFixed(2),
    switches: sw,
    "hog1 tugadi": r.tasks[0].finish,
  };
}
os.table([run(3, true), run(1, true), run(0.3, true), run(3, false), run(0.3, false)]);
```

```text
 baseSlice | runToParity | web kutish o'rtacha | web kutish max | switches | hog1 tugadi
-----------+-------------+---------------------+----------------+----------+-------------
 3         | true        | 1.95                | 3.75           | 764      | 2459.15
 1         | true        | 2.06                | 3.7            | 2250     | 2533.45
 0.3       | true        | 0.29                | 0.8            | 8078     | 2824.85
 3         | false       | 1.96                | 6.2            | 816      | 2458.7
 0.3       | false       | 0.22                | 0.6            | 8079     | 2824.55
```

Birinchi qator standart rejim (`baseSlice` 3 ms, `runToParity` yoqilgan): `web` uyg'onganda o'rtacha 1.95 ms, eng ko'pi bilan 3.75 ms kutadi. Sabab lag: uxlayotgan task lag yig'maydi, shuning uchun `web` har uyg'onishda o'zining 1 ms lik ishini navbatda turib "topishi" kerak (uch task navbatda bo'lganda V uning kutishining uchdan biri tezligida o'sadi). `baseSlice` 1 ms ga tushsa kutish deyarli o'zgarmaydi (2.06 ms), 0.3 ms da esa 0.29 ms gacha tushadi: `web` ning so'rovi kichik bo'laklarga bo'linadi va har bo'lak uchun deadline erta keladi. Narxi jadvalning keyingi ikki ustunida: almashishlar 764 dan 8078 ga o'sdi va `hog1` 2459 dan 2825 ms da tugadi, ya'ni 15% sekinroq, chunki har almashish 0.05 ms yeydi. `runToParity` ning o'chirilishi 3 ms da deyarli hech narsa bermadi (1.96 ga 1.95 ms), almashishlar esa ko'paydi (816 ga 764): `web` ning slice'i hog'larniki bilan bir xil bo'lgani uchun uyg'onganda uning deadline'i hog'nikidan erta emas va siqib chiqarish sharti bajarilmaydi. To'siqni olib tashlash yetarli emas: uyg'ongan task qisqaroq slice so'rashi kerak (`PREEMPT_SHORT` aynan shuni hisobga oladi). Global slice hamma task'ga bir xil ta'sir qiladi va latency uchun to'lovni hamma to'laydi. Real kernel buni task bo'yicha hal qiladi: faqat `web` qisqa slice so'raydi. Modelning o'zida bunday parametr yo'q, shuning uchun uni mashqda o'zimiz yozamiz.

### Og'irlik: ulush va deadline

Nice 0 va nice 5 ikkita to'xtamaydigan task. Laboratoriya EEVDF ularga nechtadan ulush berishini va birinchi 30 ms ni Gantt'da ko'rsatadi:

```os run
const mk = (nices: number[]) => nices.map((n, i) => ({ name: "t" + i + "(n" + n + ")", arrival: 0, burst: 10000, nice: n }));
const rows = [[0, 0], [0, 5], [0, 5, 10]].map((nices) => {
  const r = os.sched.run(mk(nices), "eevdf", { until: 1000 });
  const W = nices.reduce((s, n) => s + os.sched.weight(n), 0);
  return {
    nice: nices.join(","),
    "cpu ms": r.tasks.map((t) => t.cpu.toFixed(0)).join(" "),
    kutilgan: nices.map((n) => (1000 * os.sched.weight(n) / W).toFixed(0)).join(" "),
  };
});
os.table(rows);
os.sched.run(mk([0, 5]), "eevdf", { until: 30 }).gantt({ scale: 0.5, to: 30 });
```

```text
 nice   | cpu ms     | kutilgan
--------+------------+------------
 0,0    | 501 499    | 500 500
 0,5    | 753 247    | 753 247
 0,5,10 | 697 228 75 | 697 228 75
t0(n0) |######......##################......##################......
t1(n5) |......######..................######..................######
       +------------------------------------------------------------
        0                                                         30  ms (1 belgi = 0.5 ms)
```

Ulushlar og'irlikdan kutilgan bilan mos (nice 0 va 5 uchun 753 va 247). Gantt tushuntiradi: nice 5 task har safar to'liq 3 ms ishlaydi, lekin faqat har ~12 ms da, chunki uning virtual deadline'i 9.2 virtual ms ga suriladi, nice 0 niki esa 3 ga. Slice o'zgarmadi, deadline uzoqlashdi.

### Real: qisqa slice uyg'onish kechikishini kamaytiradi

Endi shuni haqiqiy kernel'da tekshiramiz. Ikkita hog CPU 3 da aylanadi. `probe` shu CPU'ga mixlanib, 5 ms uxlaydi va uyg'onish kechikishini o'lchaydi (kutilgan 5 ms dan qancha ortiq o'tdi). U bir o'lchovda standart slice (2.1 ms), keyingisida `sched_setattr` bilan 0.1 ms so'raydi va ikkalasini 4 marta navbatma-navbat almashtiradi, shunda mashinadagi boshqa yuk ikki rejimga teng ta'sir qiladi:

```bash
cat > l31hog.py <<'PY'
import os, sys, time
os.sched_setaffinity(0, {3})          # CPU 3 ga mixlaymiz
t0 = time.monotonic()
while time.monotonic() - t0 < float(sys.argv[1]): pass
PY
cat > l31probe.py <<'PY'
import ctypes, os, struct, time
libc = ctypes.CDLL(None, use_errno=True)
def set_slice(ns):
    attr = ctypes.create_string_buffer(struct.pack("IIQiIQQQ", 48, 0, 0, 0, 0, ns, 0, 0), 48)
    assert libc.syscall(314, 0, attr, 0) == 0
os.sched_setaffinity(0, {3})
modes = [("default 2.1 ms", 0), ("slice 0.1 ms", 100000)]
res = {name: [] for name, _ in modes}
time.sleep(0.3)
for _ in range(4):                    # rejimlarni navbatma-navbat almashtiramiz
    for name, ns in modes:
        set_slice(ns)
        for _ in range(150):
            t0 = time.perf_counter_ns()
            time.sleep(0.005)         # 5 ms uxlab, uyg'onish kechikishini o'lchaymiz
            res[name].append((time.perf_counter_ns() - t0 - 5_000_000) / 1000)
for name, v in res.items():
    v.sort()
    print(f"{name:15s} n={len(v)}  mean={sum(v)/len(v):5.0f} us  p50={v[len(v)//2]:5.0f}  p99={v[int(len(v)*0.99)]:5.0f}  max={v[-1]:5.0f}")
PY
python3 l31hog.py 9 & python3 l31hog.py 9 & python3 l31probe.py; wait
```

```text
default 2.1 ms  n=600  mean=  130 us  p50=   65  p99= 2763  max= 5035
slice 0.1 ms    n=600  mean=   65 us  p50=   65  p99=   80  max=   92
```

Medianada farq yo'q (65 mikrosekund: bu taymer va uyg'onishning o'zi). Farq dumda: standart slice bilan p99 2763 mikrosekund, ya'ni hog'ning joriy slice'i tugashini kutish, 0.1 ms slice bilan 80 mikrosekund. Bir xil skriptni uch marta takrorlaganda p99 standartda 2.7 dan 3.9 ms gacha, 0.1 ms da 0.08 dan 1.4 ms gacha chiqdi, bir takrorda 0.1 ms rejimining `max` qiymati 947 mikrosekundga chiqdi: mashina boshqa agentlar bilan bo'lishilgan, shuning uchun mutlaq qiymatlarga emas, tartibga ishoning. Natija laboratoriyadagi jadvalga mos: qisqa slice uyg'onishni tezlashtiradi.

### Real: slice tick'dan tez almashtirmaydi

Savol: agar ikkala hog ham 0.1 ms so'rasa, kernel ularni har 0.1 ms da almashtiradimi? Hujjat (sched-design-CFS) `base_slice_ns` tick'dan kichik bo'lsa ta'siri kam deydi. Bu kernelda `CONFIG_HZ=250`, ya'ni tick 4 ms. Ikkita hog har biri CPU 3 da 2 soniya ishlaydi, bir safar standart slice bilan, bir safar 0.1 ms bilan:

```bash
cat > l31sw.py <<'PY'
import ctypes, os, struct, sys, time
libc = ctypes.CDLL(None, use_errno=True)
ns, secs, start = int(sys.argv[1]), float(sys.argv[2]), float(sys.argv[3])
os.sched_setaffinity(0, {3})
attr = ctypes.create_string_buffer(struct.pack("IIQiIQQQ", 48, 0, 0, 0, 0, ns, 0, 0), 48)
assert libc.syscall(314, 0, attr, 0) == 0
time.sleep(max(0, start - time.time()))
t0 = time.monotonic()
while time.monotonic() - t0 < secs: pass
f = {k.strip(): v.strip() for k, v in (l.split(":", 1) for l in open("/proc/self/sched") if ":" in l)}
print(f"slice={f['se.slice']:>8} ns  nr_switches={f['nr_switches']}  exec={float(f['se.sum_exec_runtime']):.0f} ms")
PY
for ns in 0 100000; do
  S=$(python3 -c 'import time; print(time.time() + 0.4)')
  python3 l31sw.py $ns 2 $S > o1.txt & python3 l31sw.py $ns 2 $S > o2.txt; wait
  cat o1.txt o2.txt
done; rm -f o1.txt o2.txt
```

```text
slice= 2100000 ns  nr_switches=250  exec=969 ms
slice= 2100000 ns  nr_switches=251  exec=972 ms
slice=  100000 ns  nr_switches=254  exec=1005 ms
slice=  100000 ns  nr_switches=252  exec=1008 ms
```

Har hog 1 soniyaga yaqin CPU oldi va ~250 marta almashdi: har ~4 ms da bitta, slice 2.1 ms yoki 0.1 ms bo'lishidan qat'i nazar. Demak, slice tugaganini scheduler tick paytida ko'radi, shuning uchun qisqa slice ishlayotgan task'ni tezroq almashtirmaydi (modeldagi 8078 almashish real kernelda bunday bo'lmaydi). Qisqa slice'ning foydasi boshqa joyda: uyg'onayotgan task'ning deadline'i erta bo'lishi, bu yuqoridagi probe'da ko'rindi.

### Mashq: eligible va eng erta deadline

Per-task slice modelda yo'q, shuning uchun `os.sched.run` ga o'z siyosatimizni beramiz: `pickEevdf` funksiyasi tayyor task'lardan birini tanlaydi, `slices` jadvali har task'ning so'rovini belgilaydi. `a` va `b` 3 ms, `c` esa 0.5 ms so'raydi, uchalasi to'xtamaydi. Starter CFS qoidasini (eng kichik vruntime) qo'llaydi, siz uni EEVDF qoidasiga almashtirasiz:

```os run
// tasks: { name, vruntime, weight, slice } - vruntime so'rov boshlanishidagi qiymat, slice - so'ralgan vaqt (ms).
type Req = { name: string; vruntime: number; weight: number; slice: number };
function pickEevdf(tasks: Req[]): string {
  // TODO 1: V = sum(w * vruntime) / sum(w); vruntime > V bo'lgan task eligible emas
  // TODO 2: eligible task'lar orasidan eng kichik virtual deadline: vd = vruntime + slice * 1024 / weight
  // Hozir CFS qoidasi: faqat eng kichik vruntime
  return tasks.reduce((a, b) => (b.vruntime < a.vruntime ? b : a)).name;
}

const slices: Record<string, number> = { a: 3, b: 3, c: 0.5 };
const policy = {
  name: "eevdf-slice",
  pick: (ready: any[]) => {
    const name = pickEevdf(ready.map((t) => ({ name: t.name, vruntime: t.vruntime, weight: os.sched.weight(t.nice), slice: slices[t.name] })));
    return ready.find((t) => t.name === name);
  },
  slice: (t: any) => slices[t.name],
};
const r = os.sched.run(["a", "b", "c"].map((name) => ({ name, arrival: 0, burst: 600 })), policy as any, { until: 300 });
const gap: Record<string, number> = {}, last: Record<string, number> = {};
for (const s of r.timeline) {
  if (last[s.task] !== undefined) gap[s.task] = Math.max(gap[s.task] ?? 0, s.start - last[s.task]);
  last[s.task] = s.end;
}
os.table(r.tasks.map((t) => ({ task: t.name, slice: slices[t.name], cpu: t.cpu, "eng uzun kutish": gap[t.name] })));
```

```os test
const T = (name: string, vruntime: number, weight: number, slice: number) => ({ name, vruntime, weight, slice });
check("teng vruntime: eng qisqa slice'li (c) tanlanadi", () => pickEevdf([T("a", 0, 1024, 3), T("b", 0, 1024, 3), T("c", 0, 1024, 0.5)]) === "c");
check("eligible bo'lmagan task erta deadline'li bo'lsa ham o'tkaziladi", () => pickEevdf([T("a", 0, 1024, 3), T("b", 4, 1024, 0.1)]) === "a");
check("og'irlik deadline'ni yaqinlashtiradi: katta weight yutadi", () => pickEevdf([T("a", 0, 1024, 3), T("b", 0, 3121, 3)]) === "b");
check("og'irlikli V: kichik weight'li, katta vruntime'li task eligible emas", () => pickEevdf([T("a", 0, 3121, 3), T("b", 10, 110, 0.1)]) === "a");
check("boshqa ma'lumot: 4 task, eligible'lar ichidan eng erta deadline", () => pickEevdf([T("x", 1, 1024, 2), T("y", 0.5, 1024, 4), T("z", 1.2, 1024, 1), T("u", 0, 1024, 6)]) === "y");
check("bitta task qaytariladi", () => pickEevdf([T("solo", 7, 1024, 3)]) === "solo");
```

Yechimdan keyin jadvalda uchala task ham CPU'ning uchdan birini oladi (100 ms atrofida), lekin `c` hech qachon 3 ms dan ortiq kutmaydi, `a` va `b` esa 6 ms gacha: qisqa slice ulushni emas, kutishni o'zgartiradi. `c` ikki baravar ko'p almashadi (33 ga 67 ta siqib chiqarish): qisqa slice'ning narxi shu.

## Qachon qo'llamaslik kerak

- **Slice hard real-time kafolat emas.** Qisqa slice faqat deadline tartibida oldinga chiqaradi. Aniq muddat kerak bo'lsa SCHED_FIFO/RR yoki SCHED_DEADLINE ishlating (29-dars).
- **Hamma jarayonga qisqa slice bermang.** Laboratoriyada 0.3 ms slice almashishlarni o'n baravar ko'paytirdi va hog 15% sekinlashdi. Slice'ni faqat latency-sezgir task uchun so'rang.
- **Slice ulushni o'zgartirmaydi.** CPU ulushini nice yoki `cpu.weight` belgilaydi (35-dars). `sched_setattr` bilan slice qisqartirib "ko'proq CPU" olib bo'lmaydi.
- **Tick'dan qisqa slice'dan almashishni kutmang.** Bu kernelda HZ=250 va o'lchovda ikki hog ham slice 0.1 ms bo'lganda ham ~4 ms da almashdi. Qisqa slice faqat uyg'onish preemption'ida ishlaydi.
- **Eski ko'rsatmalarni qidirmang.** `sched_latency_ns` va `sched_min_granularity_ns` EEVDF'dan keyingi kernel'larda yo'q, `/proc/sys/kernel/` da faqat `sched_rr_timeslice_ms`, RT va deadline sysctl'lari, `sched_autogroup_enabled` va `sched_cfs_bandwidth_slice_us` ko'rinadi. Slice'ni SCHED_OTHER uchun `sched_setattr` bilan qabul qilish bu dars yozilgan 6.18 da tekshirildi, eski kernel'larda ishlashiga kafolat yo'q.
- **Modelni haqiqat deb o'ylamang.** Laboratoriyada tick, cgroup, `DELAY_DEQUEUE`, lag clamp va per-task slice yo'q (mashqda o'zimiz qo'shdik), va hamma shu bitta yadroda ishlaydi.

## Production'da

- **Hozirgi slice:** `grep -E 'se.slice|nr_involuntary_switches|se.vruntime' /proc/<pid>/sched`. 6.18 da bu faylda `se.deadline` va lag ko'rinmaydi, ular faqat debugfs'da. `base_slice_ns` ham debugfs ostida (`/sys/kernel/debug/sched/base_slice_ns`), uni o'qish uchun `mount -t debugfs` kerak.
- **Kutish vaqti:** `/proc/<pid>/schedstat` ning ikkinchi maydoni (runqueue'da kutgan nanosekundlar) va `nr_involuntary_switches`. Kutish oshsa, task CPU uchun raqobatlashmoqda: avval nice yoki cgroup og'irligini tekshiring, slice'ni oxirgi chora sifatida qo'ying.
- **Slice'ni belgilash:** faqat o'zingiz yozgan latency-sezgir thread'lar uchun va doim `sched_runtime` ni 0.1 ms dan 100 ms gacha chegarada. Boshqa jarayonning slice'ini o'zgartirish huquqlari bu darsda tekshirilmadi: biz root sifatida faqat o'zimiz uchun qo'ydik.
- **Kernel versiyasi:** `uname -r`. 6.6 dan oldin CFS ishlaydi (30-dars), undan keyin EEVDF. Eski sysctl'larni sozlash haqidagi maslahatlar 6.6+ da amal qilmaydi.
- **Hisob:** `perf sched` bilan butun mashinani yozmang: bu mashinada bunday yozuv bir lahzada 135 MB fayl berdi. Bitta jarayon uchun `perf sched record -- <buyruq>` yoki `schedstat` yetarli.

## Xulosa

- EEVDF har task uchun lag'ni hisoblaydi: `lag = w * (V - vruntime)`. `lag >= 0` (ya'ni `vruntime <= V`) bo'lgan task eligible, ulushdan ortiq olganlar esa kutadi.
- Tanlash qoidasi: eligible task'lar orasidan eng erta virtual deadline, `vd = vruntime + slice * 1024 / weight`. Kichik og'irlik deadline'ni uzoqlashtiradi, qisqa slice yaqinlashtiradi.
- Uyquda lag saqlanadi (`PLACE_LAG`, `+-max(2 * slice, tick)` bilan cheklangan) va deferred dequeue qisqa uyqu bilan qarzni o'chirishga yo'l qo'ymaydi.
- Real 6.18: standart `se.slice` = 2.1 ms (0.7 ms * 3), `sched_setattr` bilan 0.1 ms dan 100 ms gacha so'rash mumkin, 0.1 ms slice uyg'onish kechikishining p99 sini 2763 dan 80 mikrosekundga tushirdi.
- Qisqa slice almashishlarni ko'paytiradi (laboratoriyada 764 dan 8078 gacha), ishlayotgan task'ni tick (4 ms) dan tez siqib chiqarmaydi, shuning uchun uni faqat latency-sezgir task uchun so'rang.
