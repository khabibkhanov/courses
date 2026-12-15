---
n: 56
slug: rwlock-rcu
title: "Reader-writer lock, RCU va priority inversion"
summary: "O'qish ko'p, yozish kam bo'lganda mutex ortiqcha ketma-ketlik beradi. Reader-writer lock o'quvchilarni birga kiritadi, lekin glibc'da default siyosat writer'ni 1000 ms kuttiradi va qisqa o'qishda mutex'dan sekin ham chiqadi. RCU o'quvchidan lock'ni butunlay olib tashlaydi: yozuvchi nusxa tayyorlab pointer'ni almashtiradi va eski nusxani grace period'dan keyin bo'shatadi. Laboratoriyada rwlock, RCU (joyida yangilash, darrov free va grace period) va priority inversion modeli sinaladi; real C dasturi inheritance'siz 480 ms, inheritance bilan 80 ms kutishni ko'rsatadi. Node.js'da o'zgarmas snapshot va pointer almashtirish RCU'ga o'xshaydi."
duration: 60
sources:
  - id: k-rcu
    note: "What is RCU? Beshta asosiy API (rcu_read_lock, rcu_read_unlock, synchronize_rcu, call_rcu, rcu_assign_pointer, rcu_dereference), reader'lar bloklanmasligi kerakligi, synchronize_rcu faqat avvaldan mavjud reader'larni kutishi"
  - id: k-rt-mutex
    note: "RT-mutex va PI-futex: past priority'li ega yuqori priority'li kutuvchining priority'sini oladi, zanjir bo'ylab tarqaladi va unlock'da qaytariladi; pthread_mutex'ning PTHREAD_PRIO_INHERIT atributi shu ustida qurilgan"
  - id: perfbook
    note: "McKenney: reader-writer lock'ning narxi va RCU'ning o'qish-ko'p holatlarga mosligi, grace period g'oyasi"
quiz:
  - q: "O'qish ko'p, yozish kam bo'lgan keshni `mutex` dan `rwlock` ga o'tkazdingiz, lekin o'qish bo'limi bir necha nanosekund va 4 thread'da dastur tezlashmadi, hatto sekinlashdi. Eng aniq sabab qaysi?"
    options:
      - "rwlock o'quvchilarni baribir bittadan kiritadi, shuning uchun mutex bilan farqi yo'q"
      - "Bo'lim juda qisqa bo'lganda rwlock'ning o'z hisoblagichi (kim ichkarida) hamma o'quvchilar uchun bitta cache line'da atomik o'zgaradi: parallellik foyda bermaydi, qo'shimcha ish va cache line almashinuvi qoladi"
      - "rwlock futex ishlatmaydi va doim spin qiladi"
      - "rwlock faqat bitta yozuvchi bilan ishlaydi va o'quvchilarni bloklaydi"
    answer: 1
    explain: "Bu muhitda 4 thread'da mutex 51.6 va 62.1 ns, rwlock 128.3 va 104.5 ns / o'qish chiqdi. Rwlock o'quvchilarni haqiqatan birga kiritadi (modelda ko'rdik), lekin har kirish va chiqish umumiy hisoblagichni atomik o'zgartiradi, 52-darsdagi cache line ping-pong shu yerda ham. Rwlock uzoqroq o'qish bo'limlarida foyda beradi."
  - q: "To'rt reader doim ichkarida (har biri 2 ms ushlab qayta kiradi), writer `pthread_rwlock_wrlock` ni chaqirdi va 1002 ms kutdi. `PTHREAD_RWLOCK_PREFER_WRITER_NONRECURSIVE_NP` bilan 2 ms. Nima o'zgardi?"
    options:
      - "Writer'ga yuqori scheduler priority berildi"
      - "Reader'lar soni kamaytirildi"
      - "Lock spin qiladigan bo'ldi"
      - "Default siyosat reader'ni afzal ko'radi: writer navbatda turganda ham yangi reader'lar kiraveradi va ichkaridagilar hech qachon nolga tushmaydi (writer starvation). Writer-afzal kind'da yangi reader'lar writer o'tguncha kutadi"
    answer: 3
    explain: "Man pthread_rwlockattr_setkind_np: default PTHREAD_RWLOCK_PREFER_READER_NP, writer'lar starvation'ga uchrashi mumkin. Bu o'lchovda writer faqat reader'lar o'z-o'zidan to'xtagach (1 soniya) o'tdi. Scheduler priority'si bilan bog'liq emas: hamma thread bir xil siyosatda."
  - q: "RCU'da writer eski tugunni `kfree` qilishdan oldin `synchronize_rcu()` ni chaqiradi. U aynan nimani kutadi?"
    options:
      - "Chaqirilgan paytda allaqachon boshlangan read-side critical section'lar tugashini (grace period). Keyin boshlangan reader'lar yangi pointer'ni ko'radi va ularni kutish shart emas"
      - "Tizimdagi hamma reader thread'lar tugashini"
      - "Boshqa writer'lar lock'ni bo'shatishini"
      - "Hamma CPU'larda kamida bitta mutex unlock bo'lishini"
    answer: 0
    explain: "whatisRCU: synchronize_rcu hamma avvaldan mavjud read-side critical section'lar tugaguncha bloklanadi va keyin boshlangan section'larni kutishi shart emas. Pointer allaqachon almashgani uchun keyingi reader'lar eski tugunni ko'ra olmaydi, shuning uchun uni bo'shatish xavfsiz."
  - q: "Quyidagilardan qaysi biri RCU read-side critical section ichida qilib bo'lmaydigan ish?"
    options:
      - "`rcu_dereference` bilan pointer'ni o'qish va maydonlarini o'qish"
      - "Ikkita RCU himoyalangan ro'yxatni ketma-ket aylanish"
      - "Bloklanish: sleep, mutex yoki I/O kutish. Reader'ning section'i tugamaguncha grace period tugamaydi, ya'ni yozuvchilar va xotirani bo'shatish to'xtab qoladi"
      - "Ichma-ich `rcu_read_lock` chaqirish"
    answer: 2
    explain: "whatisRCU: RCU read-side critical section ichida bloklanish noqonuniy (CONFIG_PREEMPT_RCU kernel'larda preempt qilinishi mumkin, lekin bloklanishi mumkin emas). Ichma-ich va ustma-ust tushgan section'lar ruxsat etilgan, pointer'ni o'qish esa RCU'ning asosiy ishi."
  - q: "Modelda H (30), M (20), L (10): L lock'ni ushlagan, H kutmoqda, M 400 tick CPU yeydi. Inheritance'siz H 480 tick kutdi, inheritance bilan 80. Inheritance aynan nima qildi?"
    options:
      - "H'ni lock'ni kutmasdan o'tkazib yubordi"
      - "M'ni to'xtatib qo'ydi"
      - "Lock'ni L dan tortib oldi"
      - "H kutayotgan davrda L'ni vaqtincha H priority'siga ko'tardi: L o'rta M'ni siqib chiqarib critical section'ni tugatdi va H kutishi faqat L'ning qolgan ishi (80) bilan chegaralandi, M'ning 400 siga bog'liq emas"
    answer: 3
    explain: "Bu priority inheritance: past priority'li ega yuqori priority'li kutuvchining priority'sini unlock'gacha oladi. Real o'lchovda ham xuddi shu: PTHREAD_PRIO_NONE 480-526 ms, PTHREAD_PRIO_INHERIT 80 ms. Lock hech kimdan tortib olinmaydi va M to'xtatilmaydi, faqat L ustun bo'ladi."
  - q: "Servisda `PTHREAD_PRIO_INHERIT` mutex'i ishlatiladi. Real-time thread (SCHED_FIFO 30) shu mutex'ni kutganda, strace'da qaysi futex operatsiyasi ko'rinadi va bu nimani bildiradi?"
    options:
      - "`FUTEX_WAIT_PRIVATE`: oddiy kutish, inheritance user space'da hisoblanadi"
      - "`FUTEX_LOCK_PI_PRIVATE`: kernel PI-futex (rt-mutex) ishlatilmoqda, ega priority'ni kernel o'zi ko'taradi"
      - "`FUTEX_WAKE_PRIVATE`: kutuvchilar uyg'otiladi"
      - "Hech narsa ko'rinmaydi: PI mutex tizim chaqiruvisiz ishlaydi"
    answer: 1
    explain: "Bu muhitda ./pi p da `strace -f -e trace=futex` FUTEX_LOCK_PI_PRIVATE chiqardi, oddiy rejimda esa hech qanday PI operatsiyasi yo'q edi. PI mutex raqobatsiz holatda user space'dagi atomik operatsiya bilan olinadi (kernel hujjati: fastpath'da kernel ishi yo'q), raqobatda kernel rt-mutex'ga o'tadi."
  - q: "Node.js'da konfiguratsiya `let config = {...}`. Har so'rov boshida `const c = config` oladi va oxirigacha `c` bilan ishlaydi. Yangilash `config = { ...config, port: 443 }` bilan yangi obyekt tayinlaydi. Bu qaysi g'oyaga eng yaqin?"
    options:
      - "RCU: reader pointer'ni bir marta o'qib o'zgarmas snapshot bilan ishlaydi, writer yangi nusxani pointer almashtirib e'lon qiladi, eski nusxani GC reader'lar qo'yib yuborgach tozalaydi (grace period vazifasini bajaradi)"
      - "Reader-writer lock: o'quvchilar yozuvchini kutadi"
      - "Spinlock: yangilash tugaguncha band kutish"
      - "Priority inheritance: yangilovchi so'rov priority'sini oshiradi"
    answer: 0
    explain: "Reader hech narsa kutmaydi va hech qachon yarim yangilangan obyektni ko'rmaydi (laboratoriyada "pointer almashtirish + snapshot" qatori). Eski obyektni GC o'zi, unga havola qolmaganda bo'shatadi: bu RCU'dagi grace period + free'ning avtomatik varianti. Reader global'ni ikki marta o'qisa (orada await), yarim yangi holat ko'rinadi; snapshot bilan esa butun eski yoki butun yangi holat."
task:
  title: "Priority inheritance: samarali priority"
  prompt: |
    `effectivePriority(name, tasks)` funksiyasini yozing. Har task'ning asosiy priority'si (`prio`), ushlab turgan lock'lari (`holds`) va kutayotgan lock'i (`waits`, yo'q bo'lishi mumkin) berilgan. Priority inheritance qoidasi: task'ning **samarali** priority'si - o'zining priority'si va u ushlab turgan lock'ni kutayotgan har bir task'ning samarali priority'sining eng kattasi. Qoida tranzitiv: L ushlagan lock'ni M kutadi, M ushlagan lock'ni H kutsa, L ham H'ning priority'sini oladi.

    Starterda `me` topilgan va asosiy priority qaytariladi, ya'ni inheritance yo'q. TODO sizniki: kutuvchilarni topib, ularning samarali priority'sini hisobga oling. Sikl (deadlock) bo'lishi mumkin, cheksiz rekursiyaga tushmang.
  lang: ts
  starter: |
    type Task = { name: string; prio: number; holds: string[]; waits?: string };

    function effectivePriority(name: string, tasks: Task[]): number {
      const me = tasks.find((t) => t.name === name)!;
      // TODO: me ushlab turgan lock'ni kutayotgan task'larni toping va ularning samarali priority'sini (tranzitiv) hisobga oling
      return me.prio;
    }

    console.log(effectivePriority("L", [
      { name: "L", prio: 10, holds: ["m"] },
      { name: "H", prio: 30, holds: [], waits: "m" },
    ]));
  solution: |
    type Task = { name: string; prio: number; holds: string[]; waits?: string };

    function effectivePriority(name: string, tasks: Task[], seen: Set<string> = new Set()): number {
      const me = tasks.find((t) => t.name === name)!;
      if (seen.has(name)) return me.prio;          // sikl (deadlock): qayta aylanmaymiz
      seen.add(name);
      let best = me.prio;
      for (const w of tasks) {
        if (w.waits !== undefined && me.holds.includes(w.waits)) {
          best = Math.max(best, effectivePriority(w.name, tasks, seen));
        }
      }
      return best;
    }

    console.log(effectivePriority("L", [
      { name: "L", prio: 10, holds: ["m"] },
      { name: "H", prio: 30, holds: [], waits: "m" },
    ]));
  solutionNotes: |
    - Kutuvchi `w` ni topish sharti: `w.waits` shu task ushlab turgan lock'lardan biri. Bunday kutuvchining samarali priority'sini rekursiv hisoblaymiz va maksimum olamiz.
    - Rekursiya tranzitivlikni beradi: L -> M -> H zanjirida H'ning priority'si M orqali L'gacha yetadi. Aynan shunday rt-mutex zanjir bo'ylab boosting'ni tarqatadi.
    - `seen` to'plami deadlock siklida (A B'ni kutadi, B A'ni kutadi) cheksiz rekursiyadan saqlaydi. Har task bitta lock kutgani uchun kutuvchilar grafi daraxt shaklida, shuning uchun `seen` ni umumiy ishlatish natijani buzmaydi.
    - Kutuvchi bo'lmasa `best` o'z priority'sida qoladi: inheritance faqat kimdir kutganda ishlaydi va unlock'dan keyin priority o'z qiymatiga qaytadi (kutuvchi yo'q).
  checklist:
    - "Kutuvchi bo'lmasa task o'z priority'sini saqlaydi"
    - "Bevosita kutuvchining priority'si olinadi (maksimum)"
    - "Zanjir bo'ylab tranzitiv tarqaladi (L -> M -> H)"
    - "Sikl bo'lsa cheksiz rekursiya yo'q"
---

## Muammo

Servisda konfiguratsiya keshi bor: u juda ko'p o'qiladi va kamdan-kam yangilanadi. Birinchi yechim: hammasini bitta mutex bilan himoyalash. 53-darsda ko'rdik, mutex to'g'ri, lekin o'quvchilar bir-birini kutadi, garchi bir-biriga zarar bermasa ham. Ikkinchi urinish: mutex'ni reader-writer lock bilan almashtirish. Profil'da hech narsa yaxshilanmadi, 4 thread'da hatto yomonlashdi. Uchinchi hodisa boshqa joyda: boshqaruv thread'i (yuqori priority) kerakli lock'ni oladi, lekin ba'zan lock'ni ushlab turgan thread ishlaydigan vaqtdan ancha uzoq kutadi. O'lchovni quyida ko'ramiz.

Bu dars shu uch savolga javob beradi: o'qish ko'p bo'lganda ketma-ketlikdan qanday qutulish, nega oddiy rwlock bunga har doim yetmaydi, va yuqori priority'li thread'ni past priority'li thread qanday ushlab turishi mumkin.

## Asosiy g'oya

### Reader-writer lock

O'quvchilar ma'lumotni o'zgartirmaydi, shuning uchun ularni bir vaqtda ichkariga kiritish xavfsiz. Faqat yozuvchi yolg'iz bo'lishi kerak. **Reader-writer lock** (rwlock) shu qoidani beradi: istalgancha o'quvchi yoki bitta yozuvchi. Zichroq aytganda: yozuvchi ichkarida bo'lsa hech kim bo'lmasligi kerak, o'quvchilar ichkarida bo'lsa yozuvchi kirmaydi.

OSTEP'ning klassik qurilishi ikkita semaphore bilan: `lock` o'quvchilar hisoblagichini himoyalaydi, `wl` esa yozuvchini. Birinchi kirgan o'quvchi `wl` ni oladi (yozuvchilarni to'sadi), oxirgi chiqqan qaytaradi. Shu qurilishda yashirin muammo bor: o'quvchilar uzluksiz kelsa, hisoblagich hech qachon nolga tushmaydi va `wl` hech qachon qaytarilmaydi. Yozuvchi kutaveradi. Bu **writer starvation** (55-darsdagi starvation'ning aniq ko'rinishi).

### RCU: o'quvchidan lock'ni olib tashlash

Rwlock'da o'quvchi ham lock'ga tegadi: hisoblagichni o'zgartiradi. Ko'p yadroli mashinada shu umumiy hisoblagich cache line ping-pong'ga aylanadi (52-dars). **RCU** (read-copy-update) boshqa yo'ldan boradi: o'quvchi umuman yozmaydi. U pointer'ni o'qiydi va ko'rsatilgan strukturani o'qiydi, xolos. Yozuvchi esa uch ish qiladi:

1. **Copy**: eski strukturaning nusxasini oladi va nusxani o'zgartiradi (hech kim hali ko'rmaydi).
2. **Update**: bitta atomik yozish bilan pointer'ni yangi nusxaga almashtiradi. Bundan keyin boshlangan o'quvchilar yangisini ko'radi.
3. **Reclaim**: eski nusxani bo'shatishdan oldin kutadi: eski pointer'ni o'qib ulgurgan o'quvchilar hali ishlayotgan bo'lishi mumkin. Kutish muddati - **grace period**: avvaldan boshlangan hamma **read-side critical section**'lar tugagunga qadar.

O'quvchi pointer'ni ushlab turgan davri `rcu_read_lock()` va `rcu_read_unlock()` oralig'ida. Bu chaqiruvlar kernel'da deyarli narxsiz: o'quvchi hech narsa yozmaydi. Kafolat bitta: bu oraliqda o'qilgan struktura bo'shatilmaydi.

### Priority inversion va inheritance

29-darsda priority inversion'ni ko'rgan edik: yuqori priority'li H past priority'li L ushlagan lock'ni kutadi. Bu o'z-o'zidan yomon emas, L tugatishi bilan H ketadi. Xavfli variant: o'rtadagi M kelib L'ni siqib chiqaradi. M ni H bilan hech qanday lock bog'lamaydi, lekin M ishlagan sari L lock'ni qaytara olmaydi va H M'ning ishi tugaguncha kutadi. Kutish muddati L'ning ishiga emas, tasodifiy o'rta thread'ga bog'liq bo'lib qoladi: kernel hujjati buni *unbounded priority inversion* deydi.

Davo: **priority inheritance**. H lock'ni kutayotgan davrda L'ning priority'si H'nikiga ko'tariladi. M endi L'ni siqib chiqara olmaydi, L critical section'ni tugatadi, lock bo'shaydi va L o'z priority'siga qaytadi. Linux'da bu **rt-mutex** (real-time mutex) bilan amalga oshadi, `pthread_mutex` esa `PTHREAD_PRIO_INHERIT` atributi bilan shu mexanizmga ulanadi (PI-futex).

## Chuqurroq: har usulning narxi

### Rwlock'ning narxi va siyosati

Rwlock'ning ikki zaif joyi bor. **Birinchisi** - siyosat: yozuvchi navbatda turganda yangi o'quvchini kiritish kerakmi? Kiritsa, o'qish tez, lekin yozuvchi starvation'ga uchraydi. Kiritmasa, yozuvchi tez o'tadi, lekin o'quvchilar yozuvchi ortida kutadi va rekursiv o'qish (o'quvchi ichkarida yana `rdlock` qiladi) deadlock berishi mumkin. glibc'da default - o'quvchini afzal ko'rish. `man pthread_rwlockattr_setkind_np`: default `PTHREAD_RWLOCK_PREFER_READER_NP` va yozuvchilar starvation'ga uchrashi mumkin. Shu sahifada yana: `PTHREAD_RWLOCK_PREFER_WRITER_NP` glibc'da e'tiborga olinmaydi, yozuvchini afzal ko'rish uchun `PTHREAD_RWLOCK_PREFER_WRITER_NONRECURSIVE_NP` kerak.

**Ikkinchisi** - narx. Rwlock o'quvchilarni birga kiritadi, lekin kirish va chiqish umumiy so'zni atomik o'zgartiradi. Bo'lim qisqa bo'lsa (bir necha nanosekund), umumiy so'z uchun cache line almashinuvi bo'limning o'zidan qimmat. Shuning uchun "ko'p o'qish, kam yozish" avtomatik ravishda rwlock degani emas: o'lchash kerak. Quyida real o'lchov bor.

### RCU API va qoidalar

Kernel hujjatidagi beshta asosiy API: `rcu_read_lock()` va `rcu_read_unlock()` (o'quvchi chegarasi), `synchronize_rcu()` va `call_rcu()` (grace period'ni kutish: birinchisi bloklanadi, ikkinchisi grace period'dan keyin callback'ni chaqiradi va bloklanmaydi), `rcu_assign_pointer()` (yozuvchi pointer'ni e'lon qiladi, store-release ma'nosida: yangi struktura to'liq yozilgandan keyingina ko'rinadi, 52-dars) va `rcu_dereference()` (o'quvchi pointer'ni o'qiydi).

Muhim qoida: **read-side critical section ichida bloklanish mumkin emas**. Sabab oddiy: grace period shu section'lar tugashini kutadi, bloklangan o'quvchi uni cheksiz cho'zadi. `synchronize_rcu` esa faqat chaqirilgan paytda allaqachon boshlangan section'larni kutadi, undan keyin boshlanganlarni kutish shart emas (ular yangi pointer'ni ko'radi).

Kernel'ning bu muhitdagi holati real: `CONFIG_TREE_RCU=y`, `CONFIG_PREEMPT_RCU=y` (RCU section'lari preempt qilinishi mumkin, bloklanishi mumkin emas) va `rcu_preempt`, `rcu_exp_gp_kthread_worker`, `rcu_tasks_kthread` kabi kernel thread'lar ishlab turibdi. Quyida real chiqish bor.

### Priority inheritance'ning chegarasi

Inheritance sehr emas. rt-mutex hujjati: "priority inheritance is not a magic bullet for poorly designed applications". U faqat lock bilan bog'langan inversion'ni davolaydi: H lock'dan boshqa narsani (masalan, pipe orqali kelishi kerak bo'lgan ma'lumotni) kutsa, inheritance buni bilmaydi va yordam bermaydi. Zanjir bo'lsa (L ushlagan lock'ni M kutadi, M ushlagan lock'ni H kutadi) boosting zanjir bo'ylab tarqaladi va unlock'da darrov olib tashlanadi. Narxi: PI lock'i raqobatda kernel'ga o'tadi (`FUTEX_LOCK_PI`), shuning uchun oddiy futex'dan sekinroq. Odatda faqat real-time thread'lar ishtirok etgan lock'larda yoqiladi.

## Misol: o'lchash va modellash

### Lab: reader-writer lock (ikki semaphore)

Model: ikki o'quvchi bir vaqtda ichkarida bo'la oladimi (`overlap`) va yozuvchi bilan o'quvchi to'qnashadimi (`violation`).

```os run
// reader-writer lock: ikki semaphore (OSTEP 31-bob): "lock" readers hisoblagichini himoyalaydi, "wl" yozuvchini
const reader = (id: number) => function* (t: any) {
  yield t.semWait("lock");
  const n = yield t.add("readers", 1);
  if (n === 0) yield t.semWait("wl");               // birinchi reader yozuvchilarni to'sadi
  yield t.semPost("lock");
  const k = yield t.add("inside", 1);                // critical section: o'qish
  if (k > 0) yield t.store("overlap", 1);           // boshqa reader ham ichkarida
  yield t.add("inside", -1);
  yield t.semWait("lock");
  const m = yield t.add("readers", -1);
  if (m === 1) yield t.semPost("wl");                // oxirgi reader yozuvchilarni qo'yib yuboradi
  yield t.semPost("lock");
};
const writer = function* (t: any) {
  yield t.semWait("wl");
  const r = yield t.load("inside");
  if (r > 0) yield t.store("violation", 1);          // yozuvchi ichkarida, reader ham ichkarida bo'lsa: xato
  yield t.semPost("wl");
};
const init = { readers: 0, inside: 0, violation: 0, overlap: 0 };
const A = os.threads.explore({ shared: { ...init }, sems: { lock: 1, wl: 1 }, threads: [reader(0), reader(1)] });
console.log("ikki reader:   yo'llar:", A.runs, A.truncated ? "(kesilgan)" : "(to'liq)", " bir vaqtda ichkarida bo'lgan natijalar:", A.outcomes.filter((o) => o.final.overlap === 1).length, " deadlock:", A.deadlocks.length);
const B = os.threads.explore({ shared: { ...init }, sems: { lock: 1, wl: 1 }, threads: [reader(0), writer] });
console.log("reader+writer: yo'llar:", B.runs, B.truncated ? "(kesilgan)" : "(to'liq)", " to'qnashuv:", B.outcomes.filter((o) => o.final.violation === 1).length, " deadlock:", B.deadlocks.length);
```

```text
ikki reader:   yo'llar: 454 (to'liq)  bir vaqtda ichkarida bo'lgan natijalar: 1  deadlock: 0
reader+writer: yo'llar: 14 (to'liq)  to'qnashuv: 0  deadlock: 0
```

Ikki o'quvchining 454 yo'lidan ba'zilarida ikkalasi ichkarida bir vaqtda bo'ladi (`overlap` = 1 bo'lgan yakuniy holat bor): bu mutex'dan farqi. Laboratoriya natijalarni yakuniy holat bo'yicha guruhlaydi, shuning uchun u 1 ta natija deb sanadi. Reader va writer juftligida barcha 14 yo'lda to'qnashuv yo'q. Model qisqa va to'liq sanalgan, shuning uchun bu "hamma interleaving'da" degan kafolat. Lekin model starvation'ni ko'rsatmaydi: u chekli oqimlar bilan ishlaydi, o'quvchilar tugaydi. Starvation uzluksiz o'quvchi oqimini talab qiladi, shuning uchun uni real dasturda o'lchaymiz.

### Real: writer starvation va rwlock narxi

`rw.c`: 4 reader har biri `rdlock` ostida 2 ms uxlab, to'xtamasdan qayta kiradi; writer `wrlock` ni chaqiradi va qancha kutganini o'lchaydi (reader'lar 1 soniyadan keyin to'xtaydi). Ikkinchi variant `PREFER_WRITER_NONRECURSIVE_NP`:

```bash
gcc -O2 -pthread rw.c -o rw
./rw; ./rw; ./rw writer; ./rw writer
```

```text
default (reader'ni afzal ko'radi): writer 1002 ms kutdi
default (reader'ni afzal ko'radi): writer 1002 ms kutdi
PREFER_WRITER_NONRECURSIVE_NP: writer 2 ms kutdi
PREFER_WRITER_NONRECURSIVE_NP: writer 2 ms kutdi
```

Default siyosatda writer faqat reader'lar o'zi to'xtagach (1000 ms) o'tdi: starvation. Writer-afzal kind'da 2 ms, ya'ni ichkaridagi reader'larning bittasining bo'limi tugashi. Endi narx: `rwbench.c` har thread 2 000 000 marta lock-o'qish-unlock qiladi, mutex va rwlock'ni solishtiradi:

```bash
gcc -O2 -pthread rwbench.c -o rwbench
for n in 1 4; do ./rwbench $n mutex 2000000; ./rwbench $n rwlock 2000000; done
./rwbench 4 mutex 2000000; ./rwbench 4 rwlock 2000000
```

```text
mutex  1 oqim: 29 ms (14.4 ns / o'qish)
rwlock 1 oqim: 31 ms (15.6 ns / o'qish)
mutex  4 oqim: 413 ms (51.6 ns / o'qish)
rwlock 4 oqim: 1026 ms (128.3 ns / o'qish)
mutex  4 oqim: 497 ms (62.1 ns / o'qish)
rwlock 4 oqim: 836 ms (104.5 ns / o'qish)
```

Bir thread'da rwlock mutex'dan biroz qimmat (15.6 va 14.4 ns). To'rt thread'da o'quvchilar parallel bo'lishi kerak edi, lekin rwlock ikki martaga yaqin sekinroq chiqdi (104-128 ns va 52-62 ns). Sabab: bo'lim bir necha nanosekund, ichkaridagilar soni esa bitta umumiy cache line'da atomik o'zgaradi. Bu o'lchov faqat shu kichik bo'limga tegishli: o'qish bo'limi mikrosekundlar davom etsa, rwlock'ning parallelligi yutadi. Bu yerda aniq chegarani o'lchamadik, shuning uchun o'z yukingizda o'lchash kerak.

### Lab: RCU modeli

Model uch variantni solishtiradi. Bitta reader pointer `ptr` ni o'qiydi, keyin tugunning ikki maydonini (`a`, `b`) o'qiydi va `a*10+b` ni qaytaradi. Boshida tugun 0 da `1,1`. Writer uni `2,2` bilan almashtiradi. Mumkin bo'lgan **to'g'ri** natijalar: 11 yoki 22. Qolgani xato.

- **Joyida yangilash**: writer to'g'ridan-to'g'ri tugunning maydonlarini yozadi.
- **Nusxa + darrov free**: yangi tugun tayyorlanadi, pointer almashadi, eski tugun darrov bo'shatiladi (`-1` bilan to'ldiriladi).
- **Nusxa + grace period**: xuddi shunday, lekin bo'shatishdan oldin writer reader tugashini kutadi (reader chiqishda `readers` hisoblagichini kamaytirib, oxirgisi `gp` semaphore'ni qo'yib yuboradi).

```os run
const reader = (rcu: boolean) => function* (t: any) {
  if (rcu) yield t.add("readers", 1);                // rcu_read_lock
  const p = yield t.load("ptr");                     // rcu_dereference
  const a = yield t.load("n" + p + "a");
  const b = yield t.load("n" + p + "b");
  if (rcu) { const old = yield t.add("readers", -1); if (old === 1) yield t.semPost("gp"); }  // rcu_read_unlock
  return a * 10 + b;
};
const inPlace = function* (t: any) { yield t.store("n0a", 2); yield t.store("n0b", 2); };
const publish = (grace: boolean) => function* (t: any) {
  yield t.store("n1a", 2); yield t.store("n1b", 2);   // yangi nusxa tayyor (hali ko'rinmaydi)
  yield t.store("ptr", 1);                            // rcu_assign_pointer
  if (grace) { const r = yield t.load("readers"); if (r > 0) yield t.semWait("gp"); }   // synchronize_rcu
  yield t.store("n0a", -1); yield t.store("n0b", -1); // eski tugun bo'shatildi
};
const init = { ptr: 0, n0a: 1, n0b: 1, n1a: 0, n1b: 0, readers: 0 };
const show = (name: string, res: any) => {
  const seen = [...new Set(res.outcomes.map((o: any) => o.returns[0] as number))].sort((x, y) => x - y);
  console.log(name.padEnd(22), "yo'llar:", String(res.runs).padStart(3), " reader ko'rgan:", seen.join(" "), " deadlock:", res.deadlocks.length);
};
show("joyida yangilash", os.threads.explore({ shared: { ...init }, threads: [reader(false), inPlace] }));
show("nusxa + darrov free", os.threads.explore({ shared: { ...init }, threads: [reader(false), publish(false)] }));
show("nusxa + grace period", os.threads.explore({ shared: { ...init }, sems: { gp: 0 }, threads: [reader(true), publish(true)] }));
```

```text
joyida yangilash       yo'llar:  10  reader ko'rgan: 11 12 21 22  deadlock: 0
nusxa + darrov free    yo'llar:  56  reader ko'rgan: -11 -9 9 11 22  deadlock: 0
nusxa + grace period   yo'llar: 349  reader ko'rgan: 11 22  deadlock: 0
```

Joyida yangilashda reader 12 va 21 ni ko'rdi: yarim eski, yarim yangi (torn read). Nusxa + darrov free'da yarim holatlar yo'q, lekin reader `-11`, `-9` va `9` ni ham ko'rdi: pointer'ni eski tugunga olgandan keyin tugun bo'shatildi (use-after-free). Faqat grace period variantida ikkita to'g'ri natija qoldi: 11 yoki 22. Bu RCU'ning butun g'oyasi: nusxa torn read'ni yo'qotadi, grace period esa use-after-free'ni.

Modelning cheklovi: u grace period'ni sodda "readers nolga tushguncha" bilan almashtiradi. Bu real RCU'dan konservativroq: real RCU faqat avvaldan mavjud o'quvchilarni kutadi, keyin boshlanganlarni emas. Shuningdek, model bitta o'quvchi bilan sanalgan: ikki o'quvchi bilan holatlar soni juda ortadi.

### Lab: priority inversion

Bu tick'li model (real o'lchov bilan solishtirish uchun 1 tick = 1 ms deb olamiz). Uch task: L (10) 0-tickda lock'ni oladi va 100 tick CPU ishlatadi; H (30) 20-tickda keladi va lock'ni so'raydi; M (20) 30-tickda keladi, 400 tick CPU yeydi va lock'ga tegmaydi. Bir CPU, qat'iy priority bo'yicha scheduler. `inherit` yoqilsa, lock egasi kutuvchilarning eng yuqori priority'sini oladi.

```os run
type Task = { name: string; prio: number; arrive: number; cpu: number; wantsLock: boolean };
function simulate(inherit: boolean): { hWait: number; order: string } {
  const tasks: Task[] = [
    { name: "L", prio: 10, arrive: 0, cpu: 100, wantsLock: true },   // lock'ni darrov oladi va butun ishi davomida ushlaydi
    { name: "H", prio: 30, arrive: 20, cpu: 1, wantsLock: true },
    { name: "M", prio: 20, arrive: 30, cpu: 400, wantsLock: false },
  ];
  const left = tasks.map((t) => t.cpu);
  let owner = -1;
  let hGot = -1;
  const blocked = new Set<number>();
  const order: string[] = [];
  for (let tick = 0; tick < 2000; tick++) {
    tasks.forEach((t, i) => {
      if (t.wantsLock && t.arrive === tick) {
        if (owner === -1) owner = i; else blocked.add(i);
      }
    });
    const eff = (i: number): number => {
      let p = tasks[i].prio;
      if (inherit && owner === i) for (const b of blocked) p = Math.max(p, tasks[b].prio);
      return p;
    };
    let pick = -1;
    tasks.forEach((t, i) => {
      if (t.arrive <= tick && left[i] > 0 && !blocked.has(i) && (pick === -1 || eff(i) > eff(pick))) pick = i;
    });
    if (pick === -1) break;
    left[pick]--;
    if (order[order.length - 1]?.[0] !== tasks[pick].name) order.push(tasks[pick].name + "@" + tick);
    if (pick === 0 && left[0] === 0) {                  // L critical section'ni tugatdi: lock H'ga o'tadi
      owner = -1;
      if (blocked.has(1)) { blocked.delete(1); owner = 1; hGot = tick + 1; }
    }
  }
  return { hWait: hGot - 20, order: order.join(" ") };
}
console.log("inheritance yo'q:", simulate(false));
console.log("inheritance bor: ", simulate(true));
```

```text
inheritance yo'q: {
  "hWait": 480,
  "order": "L@0 M@30 L@430 H@500"
}
inheritance bor:  {
  "hWait": 80,
  "order": "L@0 H@100 M@101"
}
```

Modelda inheritance'siz H 480 tick kutdi: 10 tick L ishlab turdi, keyin M 400 tick kelib L'ni siqib chiqardi (`M@30`) va L qolgan 70 tick'ni M'dan keyin tugatdi (`L@430`). Inheritance bilan 80: L H'ning priority'sini olib M'dan ustun keldi va faqat qolgan 80 tick ishladi. M esa H'dan keyin ishladi (`M@101`).

### Real: PTHREAD_PRIO_INHERIT

Xuddi shu stsenariy C'da (`pi.c`): SCHED_FIFO, hamma thread CPU 0 ga bog'langan; L (10) lock ichida 100 ms CPU ishlatadi, H (30) 20 ms da keladi, M (20) 30 ms da keladi va 400 ms CPU yeydi. `H` lock'ni qancha kutganini o'lchaydi:

```bash
gcc -O2 -pthread pi.c -o pi
for i in 1 2 3; do ./pi; done; for i in 1 2 3; do ./pi p; done
```

```text
PTHREAD_PRIO_NONE   : H lock'ni 483 ms kutdi (L critical section = 100 ms CPU, M = 400 ms CPU)
PTHREAD_PRIO_NONE   : H lock'ni 526 ms kutdi (L critical section = 100 ms CPU, M = 400 ms CPU)
PTHREAD_PRIO_NONE   : H lock'ni 480 ms kutdi (L critical section = 100 ms CPU, M = 400 ms CPU)
PTHREAD_PRIO_INHERIT: H lock'ni 80 ms kutdi (L critical section = 100 ms CPU, M = 400 ms CPU)
PTHREAD_PRIO_INHERIT: H lock'ni 80 ms kutdi (L critical section = 100 ms CPU, M = 400 ms CPU)
PTHREAD_PRIO_INHERIT: H lock'ni 80 ms kutdi (L critical section = 100 ms CPU, M = 400 ms CPU)
```

Real o'lchov modelga mos: 480-526 ms inheritance'siz (480 = 10 + 400 + 70) va har safar 80 ms inheritance bilan. Inheritance'siz kutish M'ning 400 ms'iga bog'liq, inheritance bilan bog'liq emas: M'ni 4000 ms qilsangiz, birinchisi 4000 ms ga cho'ziladi, ikkinchisi 80 da qoladi (buni alohida o'lchamadik, modeldan va ish mantig'idan kelib chiqadi). Kernel qaysi yo'l bilan ishlaganini `strace` ko'rsatadi:

```bash
for m in "" p; do strace -f -e trace=futex ./pi $m 2>&1 | grep -o "FUTEX_LOCK_PI[A-Z_]*" | sort | uniq -c; done
```

```text
      1 FUTEX_LOCK_PI_PRIVATE
```

Chiqishda bitta qator bor, ya'ni faqat ikkinchi (`p`, ya'ni PRIO_INHERIT) rejimda `FUTEX_LOCK_PI_PRIVATE` chaqirildi; oddiy rejimda PI operatsiyasi umuman yo'q. Raqobat bo'lganda PI-mutex kernel'dagi rt-mutex'ga o'tadi va u egaga priority beradi. Kernel hujjati (`Documentation/locking/rt-mutex.rst`) buni aynan shunday tasvirlaydi.

### Real: kernel'dagi RCU

Bu VM'da `liburcu` o'rnatilmagan, shuning uchun user space RCU'ni o'lchamadik. Kernel tomonida RCU'ning o'zi ishlab turibdi:

```bash
ps -eo pid,comm | grep -E "rcu_preempt|rcu_tasks_kthread$|rcu_exp_gp_kthread_worker"
zcat /proc/config.gz | grep -E "^CONFIG_(TREE_RCU|PREEMPT_RCU|PREEMPT_NONE|PREEMPT_DYNAMIC)="
echo "rcu_expedited=$(cat /sys/kernel/rcu_expedited) rcu_normal=$(cat /sys/kernel/rcu_normal)"
```

```text
   15 rcu_preempt
   17 rcu_exp_gp_kthread_worker
   39 rcu_tasks_kthread
CONFIG_PREEMPT_NONE=y
CONFIG_PREEMPT_DYNAMIC=y
CONFIG_TREE_RCU=y
CONFIG_PREEMPT_RCU=y
rcu_expedited=0 rcu_normal=0
```

`rcu_preempt` grace period'larni boshqaradi. `rcu_exp_gp_kthread_worker` tezlashtirilgan (expedited) grace period uchun. `/sys/kernel/rcu_expedited` va `rcu_normal` nolga teng, ya'ni majburiy rejim sozlanmagan. RCU kernel'ning o'zida keng ishlatiladi: `Documentation/RCU/` katalogida `listRCU.rst`, `rculist_nulls.rst`, `NMI-RCU.rst` kabi alohida hujjatlar bor.

### Node.js: o'zgarmas snapshot

JavaScript'da RCU'ning aniq analogi bor: o'zgarmas obyekt va uning havolasini almashtirish. Reader havolani bir marta oladi (`const c = config`), writer obyektni o'zgartirmaydi, yangisini tayinlaydi. Eski obyektni GC, unga hech kim qaramay qolgach, o'zi tozalaydi. Bu RCU'dagi grace period + free'ning avtomatik varianti. Node bitta oqimli, shuning uchun to'qnashuv `await` orasida bo'ladi:

```os run
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let config = { host: "a.example", port: 80 };
const reset = () => { config = { host: "a.example", port: 80 }; };
// reader har ikki maydonni o'qiydi, orasida await (boshqa kod ishlashi mumkin)
const readTorn = async () => { const h = config.host; await sleep(5); return h + ":" + config.port; };
const readSnapshot = async () => { const c = config; await sleep(5); return c.host + ":" + c.port; };
const writeInPlace = async () => { await sleep(2); config.host = "b.example"; config.port = 443; };
const writeSwap = async () => { await sleep(2); config = { host: "b.example", port: 443 }; };
async function run(read: () => Promise<string>, write: () => Promise<void>) { reset(); const [r] = await Promise.all([read(), write()]); return r; }
console.log("joyida yangilash, ikki o'qish:     ", await run(readTorn, writeInPlace));
console.log("joyida yangilash, snapshot:         ", await run(readSnapshot, writeInPlace));
console.log("pointer almashtirish, ikki o'qish:  ", await run(readTorn, writeSwap));
console.log("pointer almashtirish, snapshot:     ", await run(readSnapshot, writeSwap));
```

```text
joyida yangilash, ikki o'qish:      a.example:443
joyida yangilash, snapshot:          b.example:443
pointer almashtirish, ikki o'qish:   a.example:443
pointer almashtirish, snapshot:      a.example:80
```

Ikkala "ikki o'qish" qatori yarim yangi qiymat (`a.example:443`) berdi, hatto pointer almashtirilganda ham: reader global `config` ni ikki marta o'qigani uchun. Faqat "pointer almashtirish + snapshot" to'liq eski qiymatni (`a.example:80`) berdi: reader yangilashdan oldin boshlangan, shuning uchun eski, lekin butun holatni ko'rdi. "Joyida yangilash + snapshot" to'liq yangi qiymat berdi (`b.example:443`), lekin bu bir oqimli JavaScript'da ikki yozish orasida `await` yo'qligidan: ko'p oqimli tilda bu yerda ham yirtilgan o'qish bo'lardi. Demak ikkalasi birga kerak: reader pointer'ni bir marta oladi va writer yangi obyektni almashtiradi.

### Mashq: samarali priority

`effectivePriority` funksiyasini to'ldiring.

```os run
type Task = { name: string; prio: number; holds: string[]; waits?: string };

function effectivePriority(name: string, tasks: Task[]): number {
  const me = tasks.find((t) => t.name === name)!;
  // TODO: me ushlab turgan lock'ni kutayotgan task'larni toping va ularning samarali priority'sini (tranzitiv) hisobga oling
  return me.prio;
}

console.log(effectivePriority("L", [
  { name: "L", prio: 10, holds: ["m"] },
  { name: "H", prio: 30, holds: [], waits: "m" },
]));
```

```os test
check("kutuvchi yo'q: o'z priority'si", () => effectivePriority("L", [{ name: "L", prio: 10, holds: ["m"] }]) === 10);
check("bitta kutuvchi: H ning priority'si", () => effectivePriority("L", [{ name: "L", prio: 10, holds: ["m"] }, { name: "H", prio: 30, holds: [], waits: "m" }]) === 30);
check("boshqa lock'ni kutuvchi hisobga olinmaydi", () => effectivePriority("L", [{ name: "L", prio: 10, holds: ["m"] }, { name: "H", prio: 30, holds: [], waits: "x" }]) === 10);
check("zanjir: L -> M -> H", () => effectivePriority("L", [
  { name: "L", prio: 10, holds: ["a"] },
  { name: "M", prio: 20, holds: ["b"], waits: "a" },
  { name: "H", prio: 40, holds: [], waits: "b" },
]) === 40);
check("ikki kutuvchidan kattasi", () => effectivePriority("L", [
  { name: "L", prio: 5, holds: ["a", "b"] },
  { name: "X", prio: 15, holds: [], waits: "a" },
  { name: "Y", prio: 25, holds: [], waits: "b" },
]) === 25);
check("sikl (deadlock) cheksiz rekursiya bermaydi", () => effectivePriority("A", [
  { name: "A", prio: 10, holds: ["x"], waits: "y" },
  { name: "B", prio: 30, holds: ["y"], waits: "x" },
]) === 30);
```

## Qachon qo'llamaslik kerak

- **Qisqa bo'limda rwlock.** Bir necha nanosekundlik o'qish uchun rwlock mutex'dan sekin bo'lishi mumkin (bu muhitda 4 thread'da 2 martaga yaqin). Avval o'lchang. Bo'lim uzoq yoki o'quvchilar juda ko'p bo'lgandagina rwlock foyda beradi.
- **Yozuvchi muhim bo'lganda default rwlock.** glibc'da default siyosatda uzluksiz o'quvchi oqimi yozuvchini starvation'ga olib boradi (bu yerda 1002 ms). Yozuvchi kam, lekin kechiktirib bo'lmasa, writer-afzal kind kerak, yoki rwlock kerak emas.
- **Rekursiv `rdlock`.** Writer-afzal siyosatda o'quvchi ichkarida yana `rdlock` qilsa, navbatdagi yozuvchi orada kelib deadlock beradi (55-dars).
- **Ko'p yozuvchi va katta struktura uchun RCU.** Har yangilash nusxa va grace period kutishni talab qiladi. Yangilash tez-tez bo'lsa, xotira sarfi va kutish o'qishdagi foydadan oshib ketadi.
- **RCU section ichida bloklanish.** Section'da sleep, mutex, I/O qilmang: grace period cho'ziladi va xotira to'planadi.
- **Priority inheritance'ni hamma mutex'ga yoqish.** U kernel'ga o'tadigan sekinroq yo'l (`FUTEX_LOCK_PI`) va faqat real-time priority'lar ishtirok etganda ma'noli. Oddiy SCHED_OTHER thread'larda foydasi yo'q.
- **Inheritance'ga hamma muammoni yuklash.** U lock bilan bog'langan inversion'ni davolaydi. Real-time thread'ning kritik bo'limi uzoq bo'lsa, inheritance kutishni L'ning ishi bilan chegaralaydi, lekin yo'qotmaydi: bo'limni qisqartirish kerak.

## Production'da

- Rwlock'ni almashtirishdan oldin o'zingizning yukingizda o'lchang: `perf stat -e task-clock,context-switches` yoki oddiy vaqt o'lchovi. Bu VM'da PMU yo'qligi uchun `instructions` va `cache-misses` `<not supported>`; real mashinada cache-miss ham ko'rinadi va ping-pong shu yerda ko'rinadi.
- Writer'ning kutish vaqtini metrika qiling (`wrlock` kutilgan vaqt). Uning keskin o'sishi starvation belgisi. glibc'da `pthread_rwlockattr_setkind_np` bilan `PTHREAD_RWLOCK_PREFER_WRITER_NONRECURSIVE_NP`; boshqa kutubxonalarda (masalan, Rust `std::sync::RwLock`) siyosat platformaga bog'liq va hujjatda tekshiriladi.
- Foydalanuvchi space'da RCU kerak bo'lsa, tayyor kutubxona: `liburcu` (bu muhitda o'rnatilmagan). Uni o'zingiz yozmang: grace period va memory ordering nozik. Yangi nusxa + atomik pointer almashtirish (C11 `atomic_store` release bilan, o'quvchida acquire) + sekin reclaim usuli esa ko'p holatlarda yetadi (hazard pointer yoki epoch asosida).
- Kernel kodida: RCU himoyalangan ro'yxatlarda `list_for_each_entry_rcu`, yozuvchi tomonda `list_add_rcu` va `kfree_rcu`/`call_rcu`. `synchronize_rcu` bloklanadi: uni spinlock ostida chaqirish mumkin emas.
- Real-time servislarda (audio, robototexnika, signal ishlov) umumiy lock ustida `PTHREAD_PRIO_INHERIT`, SCHED_FIFO thread'lar uchun. Kernel hujjatiga ko'ra, bu faqat user space lock'larida determinizm beradigan amaliy usul. 1997 yilda Mars Pathfinder'dagi mashhur priority inversion hodisasi ham aynan shu sababdan bo'lgan va uni inheritance yoqib tuzatishgan (bu tarixiy ma'lumotni biz shu dars uchun tekshirmadik).
- Node.js'da yangilanadigan konfiguratsiyani o'zgarmas obyekt sifatida saqlang va havolani almashtiring (`config = Object.freeze({...})`). Request ichida `const c = config` bilan snapshot oling.

## Xulosa

- Rwlock o'quvchilarni birga kiritadi (modelda ikki reader bir vaqtda ichkarida), lekin default glibc siyosatida writer 1002 ms kutdi, writer-afzal kind'da 2 ms. Qisqa bo'limda rwlock mutex'dan sekin (4 thread'da 104-128 ns va 52-62 ns).
- RCU o'quvchidan lock'ni oladi: yozuvchi nusxa tayyorlaydi, pointer'ni almashtiradi va eski nusxani grace period'dan keyin bo'shatadi. Modelda nusxa torn read'ni, grace period use-after-free'ni yo'qotdi.
- Read-side critical section'da bloklanish mumkin emas, `synchronize_rcu` faqat avvaldan mavjud reader'larni kutadi.
- Priority inversion'da o'rta priority'li thread yuqorini ushlab turadi: 480-526 ms. Priority inheritance (rt-mutex, `PTHREAD_PRIO_INHERIT`) uni 80 ms ga qisqartirdi, chunki kutish M'ga emas, L'ning ishiga bog'liq.
- Node.js'da o'zgarmas snapshot va havola almashtirish RCU'ga o'xshaydi, GC esa grace period + free'ni bajaradi.
- Amaliy qoida: o'qish ko'p bo'lsa avval o'lchang, keyin RCU yoki o'zgarmas snapshot'ni o'ylang; real-time lock'larda inheritance'ni yoqing.
