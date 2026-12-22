---
n: 55
slug: deadlock
title: "Deadlock: shartlar, aniqlash va oldini olish"
summary: "Jarayon tirik, CPU 0%, hamma kutmoqda. Deadlock'ning to'rt sharti (Coffman), wait-for graph va sikl, ikki lock'ning teskari tartibi, faylasuflar masalasi. Laboratoriyada hamma interleaving sanalib, deadlock yo'llari topiladi va to'rt shartning har biri buziladi (lock tartibi, trylock bilan orqaga qaytish, assimetriya). Real C dasturi qotadi: wchan, gdb va ThreadSanitizer (lock-order-inversion, hali yuz bermagan deadlock). Node.js'dagi async deadlock va Linux lockdep g'oyasi."
duration: 55
sources:
  - id: coffman-deadlock
    note: "Coffman, Elphick, Shoshani (1971): deadlock'ning to'rt sharti (o'zaro istisno, hold and wait, preemption yo'q, circular wait), graf modeli, oldini olish, aniqlash va tiklash"
  - id: ostep
    note: "32-bob (Common Concurrency Problems): deadlock bug'lari, to'rt shart, lock tartibi, trylock, deadlock'dan qochish; faylasuflar masalasi (31-bob)"
  - id: k-lockdep
    note: "Runtime locking correctness validator: lock-class, dependency graph, inversion; sikl topilsa, deadlock hali yuz bermagan bo'lsa ham xabar beradi"
quiz:
  - q: "Servis so'rovlarga javob bermayapti, `top` da CPU 0%, jarayon tirik. `/proc/<pid>/task/*/wchan` hamma thread'da `futex_do_wait`. Bu holatning eng aniq tashxisi qaysi?"
    options:
      - "Ish yo'qligi uchun uxlayapti: `futex_do_wait` bo'sh thread pool'ning normal holati, xolos"
      - "Kernel deadlock'i: hung task detector uni 120 soniyadan keyin `dmesg` ga o'zi yozib beradi"
      - "Deadlock yoki yo'qolgan uyg'otish: `gdb thread apply all bt` bilan tekshirish"
      - "Xotira yetishmayapti: thread'lar sahifa kutmoqda va OOM killer hozir ishga tushadi"
    answer: 2
    explain: "Futex kutish `S` holati: foydalanuvchi mutex deadlock'i hung task detector'ga ko'rinmaydi (u faqat `D` holatdagi task'larni, `hung_task_timeout_secs` = 120 bu muhitda, ko'radi). `gdb` backtrace har thread qaysi lock'ni kutayotganini ko'rsatadi, siklni o'zingiz yig'asiz. Bo'sh pool ham futex'da uxlashi mumkin, lekin bu yerda servis so'rovlarga javob bermayapti, shuning uchun tekshirish kerak. OOM tashxisiga dalil yo'q."
  - q: "T0 `A` ni ushlab `B` ni kutadi, T1 `B` ni ushlab `A` ni kutadi. Qaysi Coffman sharti lock tartibini (har doim A keyin B) kiritish bilan buziladi?"
    options:
      - "O'zaro istisno (mutual exclusion)"
      - "Halqali kutish (circular wait)"
      - "Tortib olmaslik (no preemption)"
      - "Ushlab turib kutish (hold and wait)"
    answer: 1
    explain: "Hamma oqim lock'larni bir xil global tartibda olsa, kutish grafida sikl bo'la olmaydi: har kutish yuqori tartibli lock'ga qarab yo'nalgan. Laboratoriyada tartibli variantda 2 yo'ldan 0 tasi qotdi. O'zaro istisno lock'ning mohiyati, no preemption lock'ni majburan olib bo'lmasligi, hold and wait esa trylock bilan buziladi."
  - q: "Laboratoriyada `trylock` va orqaga qaytish (ikkinchi lock band bo'lsa birinchisini qaytarish) deadlock'ni yo'q qildi, lekin ayrim yo'llarda ikkala oqim ham `voz kechdi` natijasini berdi. Bu nima?"
    options:
      - "Livelock: oqimlar harakatda, lekin ish siljimaydi; backoff yoki tartiblash kerak"
      - "Yana deadlock: ikkala oqim lock kutib bloklangan, `trylock` uni shunchaki yashirgan"
      - "Memory ordering xatosi: oqimlar `trylock` natijasining eskirgan qiymatini ko'rmoqda"
      - "Starvation: bitta oqim lock'ni doim yutib oladi, ikkinchisiga navbat umuman yetmaydi"
    answer: 0
    explain: "Oqimlar qotmaydi, CPU yonadi, lekin ikkalasi ham bir-biriga to'sqinlik qilib urinishlarini tugatadi. Bu livelock. Deadlock'da oqimlar bloklangan. Starvation'da bittasi doim ishlaydi. Davosi: tasodifiy backoff, urinishlar sonini cheklash yoki lock tartibi."
  - q: "ThreadSanitizer `lock-order-inversion (potential deadlock)` xabarini berdi, lekin dastur muvaffaqiyatli tugadi va qotmadi. Bu ogohlantirishga qanday munosabat to'g'ri?"
    options:
      - "Yolg'on ogohlantirish: dastur tugadi, demak bu ikki lock hech qachon to'qnashmaydi"
      - "Ogohlantirishni o'chirish: ketma-ket olingan teskari tartib deadlock bera olmaydi"
      - "Hozircha qoldirish: production'da qotish kuzatilsa, o'shanda tartibni tuzatish"
      - "Haqiqiy xato: lock'lar teskari tartibda olinmoqda, tartibni bir xil qilish kerak"
    answer: 3
    explain: "TSan (va kernel'dagi lockdep) lock tartibi grafini qurib, deadlock yuz berishini kutmasdan siklni topadi. Dastur shu safar omadli tartibda ishlagan. Yuklama ostida oqimlar bir vaqtda kelganda aynan shu juft qotadi."
  - q: "PostgreSQL'da ikki tranzaktsiya bir xil ikki qatorni teskari tartibda `UPDATE` qiladi va biri `ERROR: deadlock detected` bilan to'xtadi. Eng to'g'ri tuzatish qaysi?"
    options:
      - "`deadlock_timeout` ni kattalashtirish: tranzaktsiyalar bir-birini kutib o'tib ketadi"
      - "Izolyatsiya darajasini pasaytirish: shunda `UPDATE` qator lock'ini olmay yozadi"
      - "Bazaga ko'proq CPU berish: tez bajarilgan tranzaktsiyalar kutish halqasini yasamaydi"
      - "Barcha joyda qatorlarni bir xil tartibda qulflash va xatoda tranzaktsiyani qayta urinish"
    answer: 3
    explain: "Bu aynan lock tartibi muammosi: ikki tranzaktsiya A->B va B->A tartibda kutadi. DB sikl detektori bittasini bekor qiladi (shuning uchun deadlock tugaydi), ilova esa qayta urinishi kerak. Doimiy yechim tartibni birlashtirish. Timeout, izolyatsiya darajasi va CPU sabab emas."
  - q: "Node.js'da ikki async funksiya o'zingiz yozgan ikkita `Mutex` obyektini teskari tartibda oladi. Skript top-level `await` ichida va jim tugadi, chiqish kodi 13. Nima bo'ldi?"
    options:
      - "Node.js promise'lar orasidagi deadlock'ni aniqlab, jarayonni majburan to'xtatdi"
      - "Event loop'da ish qolmadi, promise'lar hal bo'lmaydi: `unsettled top-level await`"
      - "Node.js uzoq kutilgan mutex'larni avtomatik bo'shatib, skriptni xato bilan yopdi"
      - "Ikkala promise bir vaqtda hal bo'lib, mutual exclusion buzildi va Node chiqib ketdi"
    answer: 1
    explain: "Bitta oqimli bo'lsa ham deadlock bo'ladi: ikki promise bir-birini kutadi. Skriptda event loop bo'shab, Node 'unsettled top-level await' bilan 13 qaytaradi. HTTP serverda esa loop boshqa ishlar bilan band bo'lib turadi va faqat shu so'rovlar javobsiz qoladi; aniqlash faqat timeout bilan mumkin."
task:
  title: "Wait-for graf'dagi sikl"
  prompt: |
    `cycleMembers(waiting)` funksiyasini yozing. Argument - `os.threads.explore` natijasidagi `waiting` kabi satrlar ro'yxati. Har satr bitta bloklangan oqimni tasvirlaydi: `T0: lock("B") (egasi T1)` - T0 lock'ni kutmoqda va uni T1 ushlab turibdi (T0 -> T1 qirrasi). `egasi` bo'lmagan satr (masalan `T2: wait("cv", "m") (signal kutmoqda)`) chiquvchi qirraga ega emas.

    Funksiya wait-for grafidagi **sikl ichida turgan** oqimlarning raqamlarini o'sish tartibida, takrorlarsiz qaytaradi. Siklga olib boruvchi, lekin o'zi siklda bo'lmagan oqim (masalan T0 -> T1, T1 <-> T2 da T0) natijaga kirmaydi. Sikl yo'q bo'lsa bo'sh ro'yxat qaytadi.

    Starterda satrlarni qirralarga o'giradigan kod tayyor, siklni topish qismi (TODO) sizniki. Har oqim ko'pi bilan bitta narsani kutadi, ya'ni chiquvchi qirra bitta.
  lang: ts
  starter: |
    function cycleMembers(waiting: string[]): number[] {
      // qirralar: kim -> kimni kutmoqda
      const next = new Map<number, number>();
      for (const line of waiting) {
        const m = line.match(/^T(\d+):.*egasi T(\d+)\)/);
        if (m) next.set(Number(m[1]), Number(m[2]));
      }
      // TODO: har oqimdan qirralar bo'ylab yuring; avval ko'rilgan oqimga qaytsangiz, shu joydan siklni yig'ing
      return [];
    }

    console.log(cycleMembers(['T0: lock("B") (egasi T1)', 'T1: lock("A") (egasi T0)']));
  solution: |
    function cycleMembers(waiting: string[]): number[] {
      // qirralar: kim -> kimni kutmoqda
      const next = new Map<number, number>();
      for (const line of waiting) {
        const m = line.match(/^T(\d+):.*egasi T(\d+)\)/);
        if (m) next.set(Number(m[1]), Number(m[2]));
      }
      const inCycle = new Set<number>();
      for (const start of next.keys()) {
        const path: number[] = [];
        let cur: number | undefined = start;
        while (cur !== undefined && !path.includes(cur)) {
          path.push(cur);
          cur = next.get(cur);
        }
        if (cur !== undefined) {
          for (const n of path.slice(path.indexOf(cur))) inCycle.add(n);
        }
      }
      return [...inCycle].sort((a, b) => a - b);
    }

    console.log(cycleMembers(['T0: lock("B") (egasi T1)', 'T1: lock("A") (egasi T0)']));
  solutionNotes: |
    - Har oqimning chiquvchi qirrasi bitta, shuning uchun `start` dan boshlab yurish oddiy zanjir: yo oxiri yo'q (ega yoki kutmaydi), yo avval ko'rilgan oqimga qaytadi.
    - Qaytgan oqim (`cur`) `path` ichida topilsa, siklning boshi shu joy: `path.slice(path.indexOf(cur))` faqat siklga tegishli oqimlar. Siklga yetaklovchi `T0 -> T1` kabi dum natijaga kirmaydi.
    - Bir nechta alohida sikl bo'lsa (T0, T1 va T2, T3), har `start` o'z siklini topadi va `Set` takrorni yo'qotadi.
    - Bu aynan deadlock detektorlari (DB, lockdep) ishlatadigan g'oya: wait-for grafda sikl bor degani deadlock bor degani (har oqim bitta resursni kutganda).
  checklist:
    - "`egasi Tk` bo'lmagan satr qirra yaratmaydi"
    - "Yurish avval ko'rilgan oqimga qaytganda to'xtaydi (cheksiz tsikl yo'q)"
    - "Faqat siklning o'zidagi oqimlar qaytariladi, dum kirmaydi"
    - "Natija tartiblangan va takrorsiz"
---

## Muammo

Dushanba ertalab servisga so'rovlar javobsiz qola boshladi. `curl` osilib turibdi, health check ham. `top` da jarayon tirik, lekin CPU 0%, xotira o'zgarmagan, log'da xato yo'q. Qayta ishga tushirish yordam beradi, ikki soatdan keyin yana shunday. Boshqa kuni PostgreSQL log'ida `ERROR: deadlock detected` paydo bo'ldi va ilovada yechim qilgan to'lov tranzaktsiyalarining bir qismi bekor bo'ldi. Uchinchi holat: Node.js skripti batch ishini bajarib, hech narsa chop etmasdan `exit code 13` bilan tugadi.

Ularning umumiy sababi **deadlock**: bir nechta oqim (yoki tranzaktsiya) bir-birining resursini kutadi va hech biri davom eta olmaydi. 53-darsda mutex ichini ko'rdik, 54-da kutish mexanizmlarini. Endi shu vositalar noto'g'ri birlashsa nima bo'lishini, uni qanday aniqlash va butunlay oldini olishni ko'ramiz.

## Asosiy g'oya

### To'rt shart

Coffman, Elphick va Shoshani (1971) deadlock bo'lishi uchun to'rt shartning **hammasi** bir vaqtda bajarilishi kerakligini ko'rsatdi:

1. **O'zaro istisno** (mutual exclusion): resursni bir vaqtda faqat bitta oqim ushlay oladi.
2. **Hold and wait**: oqim bitta resursni ushlab turib, boshqasini kutadi.
3. **No preemption**: resursni egasidan majburan olib bo'lmaydi, faqat u o'zi qaytaradi.
4. **Circular wait**: oqimlar halqa hosil qiladi: T0 T1 ni kutadi, T1 T2 ni, ..., oxirgisi T0 ni.

Eng sodda misol ikkita lock: T0 `A` ni olib `B` ni kutadi, T1 `B` ni olib `A` ni kutadi. To'rt shart bajarilgan: lock'lar bir vaqtda bitta oqimniki, har biri biridan ushlab kutadi, lock'ni tortib olib bo'lmaydi va ular halqa.

### Wait-for graf

Deadlock'ni graf bilan tasvirlash qulay: tugunlar oqimlar, qirra `Ti -> Tj` "Ti ni Tj ushlab turgan resursni kutayapti". Har oqim bitta narsani kutganda, deadlock = grafda sikl. Aniqlash algoritmi oddiy: har oqimdan qirralar bo'ylab yurib, avval ko'rilgan tugunga qaytsa, sikl topildi. Shu g'oya hamma detektorda: PostgreSQL deadlock detektori, JVM'ning `ThreadMXBean.findDeadlockedThreads`, Linux lockdep (u lock'larni emas, ularning *tartibi* grafini quradi).

```mermaid
flowchart LR
    T0["T0: A ni ushlaydi"] -->|"B ni kutadi"| T1["T1: B ni ushlaydi"]
    T1 -->|"A ni kutadi"| T0
```

## Chuqurroq: oldini olish, aniqlash va o'xshash holatlar

### To'rt shartni buzish

Deadlock'ning oldini olish uchun shartlardan bittasini buzish yetadi. Amalda:

- **Circular wait'ni buzish: lock tartibi.** Barcha lock'lar uchun global tartib belgilanadi va hamma oqim ularni shu tartibda oladi. Eng ishonchli va eng keng ishlatiladigan usul. Dinamik lock'lar bo'lsa (ikki hisob o'rtasida o'tkazma) tartib manzil yoki ID bo'yicha: doim kichik ID birinchi. DB'da `SELECT ... ORDER BY id FOR UPDATE`.
- **Hold and wait'ni buzish: `trylock` va orqaga qaytish.** Ikkinchi lock band bo'lsa, birinchisini qaytarib qayta urin. Kamchiligi: livelock (quyida). Yoki hamma lock'larni bir vaqtda olish (bitta katta lock yoki "hammasi yoki hech narsa").
- **No preemption'ni buzish: timeout.** `pthread_mutex_timedlock` yoki DB'da `lock_timeout`: kutish uzoq davom etsa, vazifa bekor qilinadi va lock'lar qaytariladi. Deadlock'ni bartaraf qilmaydi, lekin qotishni xatoga aylantiradi, bu esa ko'p hollarda yetarli.
- **O'zaro istisnoni buzish:** ma'lumotni bo'lishmaslik, o'zgarmas ma'lumot, lock-free tuzilmalar (52-dars) yoki bitta egasi bor oqim (actor modeli). Bu eng radikal yechim: lock yo'q, deadlock ham yo'q.

Qochish (avoidance) algoritmlari ham bor: banker's algorithm har so'rovdan oldin "xavfsiz holat" qolishini tekshiradi. Resurslar oldindan ma'lum bo'lsagina ishlaydi va ma'lumot uchun ko'p hisob talab qiladi, shuning uchun umumiy dasturlarda kam ishlatiladi.

### Aniqlash va tiklash

Ba'zi tizimlar deadlock'ni oldini olmaydi, uni topib bartaraf qiladi. PostgreSQL buni qiladi: tranzaktsiya lock kutganda `deadlock_timeout` (default 1 s) dan keyin wait-for grafni tekshiradi, sikl topsa tranzaktsiyalardan birini `deadlock detected` xatosi bilan bekor qiladi. Ilova xatoni ushlab, tranzaktsiyani qayta urinishi kerak. Operatsion tizim mutex'lari esa odatda detektorga ega emas: user space mutex deadlock'i qotib qoladi.

### lockdep: yuz bermagan deadlock'ni topish

Linux kernel'ida runtime validator **lockdep** bor (`CONFIG_PROVE_LOCKING`). U har lock'ni emas, **lock-class**ni kuzatadi (bir tur lock'ning hamma nusxalari), va qaysi class qaysi birini ushlagan holda olinganini dependency graf sifatida yig'adi. `L1 -> L2` va `L2 -> L1` ikkalasi ham bir marta ko'rilsa, dastur hali qotmagan bo'lsa ham, hujjat aytganidek, validator buni lock inversion deadlock deb xabar qiladi: hatto orasida boshqa lock'lar bo'lsa ham u siklni topadi. Bu muhitning kernel'i shu opsiyasiz yig'ilgan (`/proc/config.gz` da `# CONFIG_PROVE_LOCKING is not set`), shuning uchun lockdep'ni bu yerda ishga tushirib bo'lmaydi. User space'da shunga o'xshash vosita ThreadSanitizer (pastda).

### Deadlock emas, lekin o'xshash

- **Self-deadlock:** oqim o'zi ushlagan oddiy (recursive bo'lmagan) mutex'ni qayta oladi. Lock'ni qayta olishni signal handler yoki callback ichida tasodifan qilish keng tarqalgan.
- **Livelock:** oqimlar bloklanmaydi, ishlaydi, lekin bir-birining harakatiga javob berib oldinga siljimaydi (ikki kishi koridorda yo'l berishga urinadi). CPU yonadi.
- **Starvation:** bitta oqim doim chetda qoladi (boshqalar lock'ni tez-tez olib turadi), tizim esa umuman ishlaydi.
- **Lost wakeup** (54-dars): kutish bor, lekin uyg'otuvchi yo'q. Alomati bir xil (hamma futex'da), sababi boshqa.
- **fork() va lock:** ko'p thread'li dasturda `fork()` qilinsa, bolada faqat chaqiruvchi thread qoladi. Boshqa thread ushlab turgan lock (masalan `malloc` ichidagi) bolada abadiy band bo'lib qoladi. `fork(2)` bunday bolada exec'gacha faqat async-signal-safe funksiyalarni chaqirishni talab qiladi.

## Misol: deadlock'ni ushlash va oldini olish

### Laboratoriya: ikki lock, teskari tartib

T0 `A`, keyin `B`; T1 `B`, keyin `A`. Hamma interleaving sanaladi:

```os run
const t1 = function* (t: any) { yield t.lock("A"); yield t.lock("B"); yield t.print("t1"); yield t.unlock("B"); yield t.unlock("A"); };
const t2 = function* (t: any) { yield t.lock("B"); yield t.lock("A"); yield t.print("t2"); yield t.unlock("A"); yield t.unlock("B"); };
const r = os.threads.explore({ threads: [t1, t2] });
const dead = r.deadlocks.reduce((s, o) => s + o.count, 0);
console.log("yo'llar:", r.runs, " deadlock yo'llari:", dead);
console.log("deadlock'dagi holat:");
console.log(r.deadlocks[0].waiting.join("\n"));
console.log("deadlock'ga olib boruvchi tartib:", r.deadlocks[0].schedule.join(","));
console.log(r.deadlocks[0].trace.join("\n"));
```

```text
yo'llar: 6  deadlock yo'llari: 2
deadlock'dagi holat:
T0: lock("B") (egasi T1)
T1: lock("A") (egasi T0)
deadlock'ga olib boruvchi tartib: 0,1
T0: lock("A")
T1: lock("B")
```

6 ta interleaving'dan 2 tasi qotadi: T0 `A` ni, T1 `B` ni olishga ulgurgan holat. Qotgan holatda `waiting` ro'yxati wait-for grafni beradi: T0 -> T1 va T1 -> T0, sikl. Qolgan 4 yo'lda bir oqim ikkala lock'ni olib ulguradi va hammasi tugaydi: shuning uchun deadlock "ba'zan" chiqadi va testda o'tib ketadi. Bu laboratoriya modeli: haqiqiy dasturda xuddi shu hodisa vaqtga bog'liq.

### Laboratoriya: tartib va trylock

Birinchi tajriba: ikkala oqim ham lock'larni bir xil tartibda (A keyin B) oladi. Ikkinchisi: har oqim o'z tartibida oladi (`A, B` va `B, A`), lekin ikkinchi lock band bo'lsa `trylock` muvaffaqiyatsiz bo'ladi, birinchisi qaytariladi va bir marta qayta uriniladi.

```os run
// 1. hamma oqimda bir xil tartib: A keyin B; har oqim nechanchi bo'lib kirganini qaytaradi
const mk = () => function* (t: any) { yield t.lock("A"); yield t.lock("B"); const k = yield t.add("n", 1); yield t.unlock("B"); yield t.unlock("A"); return k; };
const r = os.threads.explore({ shared: { n: 0 }, threads: [mk(), mk()] });
console.log("tartibli:", "yo'llar:", r.runs, " deadlock:", r.deadlocks.length, " (T0, T1) tartib raqamlari:", [...new Set(r.outcomes.map((o) => JSON.stringify(o.returns)))].join(" | "));

// 2. trylock + orqaga qaytish: ikkinchi lock band bo'lsa birinchisini qaytarib, bir marta qayta urinadi
const polite = (first: string, second: string) => function* (t: any) {
  for (let attempt = 0; attempt < 2; attempt++) {
    yield t.lock(first);
    if (yield t.trylock(second)) { yield t.unlock(second); yield t.unlock(first); return "tayyor"; }
    yield t.unlock(first);
  }
  return "voz kechdi";
};
const p = os.threads.explore({ threads: [polite("A", "B"), polite("B", "A")] });
console.log("trylock:", "yo'llar:", p.runs, " deadlock:", p.deadlocks.length, " natijalar:", [...new Set(p.outcomes.map((o) => (o.returns as string[]).join("/")))].join(" | "));
```

```text
tartibli: yo'llar: 2  deadlock: 0  (T0, T1) tartib raqamlari: [0,1] | [1,0]
trylock: yo'llar: 394  deadlock: 0  natijalar: tayyor/tayyor | tayyor/voz kechdi | voz kechdi/tayyor | voz kechdi/voz kechdi
```

Lock tartibi bilan 2 yo'lning ikkalasida ham deadlock yo'q: oqimlar navbat bilan kiradi (tartib raqamlari `[0,1]` yoki `[1,0]`). `trylock` varianti ham deadlock bermadi, lekin natijalar orasida `voz kechdi/voz kechdi` bor: ikkala oqim ikkala urinishda ham bir-birining lock'iga duch kelib ishni bajara olmadi. Bu **livelock** belgisi (oqimlar harakat qiladi, lekin hech narsa bajarmaydi); haqiqiy kodda urinishlar orasida tasodifiy kutish (jittered backoff) qo'yiladi, aks holda ikkalasi sinxron takrorlaydi.

### Laboratoriya: faylasuflar

Uch faylasuf aylana stolda, har ikki qo'shni orasida bitta vilka (lock). Faylasuf ikkala vilkani olgach yeydi. Klassik xato: hamma birinchi bo'lib o'z chap vilkasini oladi. Davosi: oxirgi faylasuf vilkalarni teskari tartibda oladi (assimetriya, ya'ni lock tartibi).

```os run
// 3 faylasuf, 3 vilka: har biri o'ng yoki chap vilkani birinchi oladi
const phil = (i: number, left: string, right: string, firstLeft: boolean) => function* (t: any) {
  const [a, b] = firstLeft ? [left, right] : [right, left];
  yield t.lock(a); yield t.lock(b); yield t.add("ate", 1); yield t.unlock(b); yield t.unlock(a);
};
const forks = ["f0", "f1", "f2"];
const build = (asym: boolean) => ({ shared: { ate: 0 }, threads: [0, 1, 2].map((i) => phil(i, forks[i], forks[(i + 1) % 3], !(asym && i === 2))) });
for (const asym of [false, true]) {
  const r = os.threads.explore(build(asym), { maxRuns: 100000 });
  const dead = r.deadlocks.reduce((s, o) => s + o.count, 0);
  console.log(asym ? "oxirgisi teskari" : "hammasi chapdan ", "yo'llar:", r.runs, r.truncated ? "(kesilgan)" : "", " deadlock yo'llari:", dead);
}
```

```text
hammasi chapdan  yo'llar: 234   deadlock yo'llari: 6
oxirgisi teskari yo'llar: 236   deadlock yo'llari: 0
```

Hammasi chapdan olganda 6 ta yo'lda (hammasi birinchi vilkani olib ulgurgan 3! tartib) halqa hosil bo'ladi va hech kim ikkinchi vilkani ololmaydi. Oxirgi faylasuf tartibni teskari qilganda `f0 < f1 < f2` global tartib hosil bo'ladi (hamma kichigini birinchi oladi) va qotgan yo'l yo'q.

### Real: C dasturi qotadi

Bu aynan shu naqsh C'da (`dl.c`): ikki thread teskari tartibda lock oladi, orada 100 ms `usleep` (halqani barqaror qilish uchun). `-DORDERED` bilan ikkalasi `A` keyin `B` oladi:

```bash
gcc -g -pthread dl.c -o dl && gcc -g -pthread -DORDERED dl.c -o dl_ordered
timeout 3 ./dl; echo "chiqish kodi: $?"
timeout 3 ./dl_ordered; echo "chiqish kodi: $?"
```

```text
chiqish kodi: 124
t2: ikkala lock olindi
t1: ikkala lock olindi
tugadi
chiqish kodi: 0
```

Teskari tartibli `dl` hech narsa chop etmadi va `timeout` uni o'ldirdi (kod 124). Tartibli variant tugadi. Qotgan jarayonda har thread'ning holati:

```bash
for t in /proc/$PID/task/*; do echo "$(basename $t) state=$(awk '/^State/{print $2}' $t/status) wchan=$(cat $t/wchan)"; done
```

```text
12861 state=S wchan=futex_do_wait
12862 state=S wchan=futex_do_wait
12863 state=S wchan=futex_do_wait
```

Uchala thread (main va ikki ishchi) `S` holatda, futex'da. Kim nimani kutayotganini `gdb` ko'rsatadi:

```bash
gdb -p $PID -batch -ex "thread apply all bt" 2>&1 | grep -E '^Thread|__pthread_mutex_lock |in t1|in t2|in main' \
  | sed -E 's/0x[0-9a-f]+ in //; s/\(Thread 0x[0-9a-f]+ \(LWP [0-9]+\) /(/' | cut -c1-130
```

```text
Thread 3 ("dl"):
#3  ___pthread_mutex_lock (mutex=0x55aabc906080 <B>) at ./nptl/pthread_mutex_lock.c:93
#4  t1 (x=0x0) at dl.c:6
Thread 2 ("dl"):
#3  ___pthread_mutex_lock (mutex=0x55aabc906040 <A>) at ./nptl/pthread_mutex_lock.c:93
#4  t2 (x=0x0) at dl.c:13
Thread 1 ("dl"):
#4  main () at dl.c:20
```

`t1` `dl.c:6` da `B` ni kutmoqda, `t2` `dl.c:13` da `A` ni kutmoqda; main esa `pthread_join`da. Bu to'liq wait-for graf: t1 `A` ni ushlagan (u `B`gacha `A` ni olgan) va `B` ni kutadi, t2 buning aksi. `<A>` va `<B>` simvollari mutex nomlari: debug ma'lumoti (`-g`) bor bo'lgani uchun ko'rinadi.

Laboratoriya modeli shu `waiting` ro'yxatni beradi; mashq shu ro'yxatdan siklni topadi.

### Real: ThreadSanitizer hali yuz bermagan deadlock'ni topadi

`potential.c` da ikki thread teskari tartibda lock oladi, lekin ketma-ket (birinchisi tugagach ikkinchisi boshlanadi): dastur hech qachon qotmaydi. TSan baribir lock tartibi grafini qurib, siklni topadi:

```bash
gcc -g -fsanitize=thread -pthread potential.c -o potential
./potential 2>&1 | grep -E "WARNING|Cycle|acquired here|#1 t[12]|SUMMARY|tugadi" | sed -E 's/ \(BuildId[^)]*\)//; s/ \(pid=[0-9]+\)//'
```

```text
WARNING: ThreadSanitizer: lock-order-inversion (potential deadlock)
  Cycle in lock order graph: M0 (0x5557b09e0040) => M1 (0x5557b09e0080) => M0
  Mutex M1 acquired here while holding mutex M0 in thread T1:
    #1 t1 /tmp/l55/potential.c:4 (potential+0x12a3)
  Mutex M0 acquired here while holding mutex M1 in thread T2:
    #1 t2 /tmp/l55/potential.c:5 (potential+0x130f)
SUMMARY: ThreadSanitizer: lock-order-inversion (potential deadlock) /tmp/l55/potential.c:4 in t1
tugadi: deadlock bo'lmadi
```

Dastur o'z ishini tugatdi, lekin TSan `M0 => M1 => M0` siklini va ikkala tomonning kod qatorini (`potential.c:4` va `:5`) berdi. Bu lockdep g'oyasining user space varianti. Uni CI'dagi testlarda ishlatsangiz, deadlock production'ga yetmasdan topiladi.

### Real: o'zi-o'zini bloklash

Oddiy mutex'ni bir thread ikki marta olsa, abadiy qotadi. `PTHREAD_MUTEX_ERRORCHECK` turi buni xato kodi bilan qaytaradi:

```bash
gcc -pthread self.c -o self && ./self
```

```text
ikkinchi lock: rc=35 (Resource deadlock avoided)
```

`EDEADLK` (35) qaytdi: mutex egasini biladi va o'ziga qayta berishni rad etadi. Bu debug uchun foydali (ba'zan production'da ham, agar kutilmagan qayta kirish xavfi bo'lsa), lekin umumiy deadlock'ni (ikki mutex) topmaydi.

### Node.js: async deadlock

Node.js bitta oqimli, lekin deadlock baribir mumkin: o'zingiz yozgan async mutex'larni teskari tartibda olsangiz, ikkala promise hech qachon hal bo'lmaydi.

```ts
class Mutex {
  #q: (() => void)[] = []; #held = false;
  lock() { if (!this.#held) { this.#held = true; return Promise.resolve(); } return new Promise<void>((r) => this.#q.push(r)); }
  unlock() { const n = this.#q.shift(); if (n) n(); else this.#held = false; }
}
async function t1() { await A.lock(); await sleep(10); await B.lock(); /* ... */ }
async function t2() { await B.lock(); await sleep(10); await A.lock(); /* ... */ }
await Promise.all([t1(), t2()]);
```

```text
Warning: Detected unsettled top-level await at file:///tmp/l55/nd2.mjs:10
await Promise.all([t1(), t2()]);
^
```

Skriptda event loop'da hech narsa qolmagani uchun Node.js jarayonni tugatdi (chiqish kodi 13) va `unsettled top-level await` haqida ogohlantirdi. HTTP serverda esa loop boshqa so'rovlar bilan band bo'lib turadi: faqat shu ikki so'rov abadiy javobsiz qoladi, jarayon o'lmaydi va metrikalarda faqat "so'rov kutish vaqti" o'sadi. Bu yerda ham yechim bir xil: lock tartibi (`A` keyin `B`) yoki bitta lock; kutishga timeout qo'yish (`Promise.race` + `AbortSignal.timeout`) esa qotishni xatoga aylantiradi.

### Mashq: wait-for graf'dagi sikl

`cycleMembers` funksiyasini to'ldiring.

```os run
function cycleMembers(waiting: string[]): number[] {
  // qirralar: kim -> kimni kutmoqda
  const next = new Map<number, number>();
  for (const line of waiting) {
    const m = line.match(/^T(\d+):.*egasi T(\d+)\)/);
    if (m) next.set(Number(m[1]), Number(m[2]));
  }
  // TODO: har oqimdan qirralar bo'ylab yuring; avval ko'rilgan oqimga qaytsangiz, shu joydan siklni yig'ing
  return [];
}

console.log(cycleMembers(['T0: lock("B") (egasi T1)', 'T1: lock("A") (egasi T0)']));
```

```os test
const L = (a: number, b: number) => `T${a}: lock("X") (egasi T${b})`;
check("ikki oqimli sikl: [0, 1]", () => JSON.stringify(cycleMembers([L(0, 1), L(1, 0)])) === "[0,1]");
check("uch oqimli sikl: [0, 1, 2]", () => JSON.stringify(cycleMembers([L(0, 1), L(1, 2), L(2, 0)])) === "[0,1,2]");
check("dum siklga kirmaydi: T0 -> T1 <-> T2", () => JSON.stringify(cycleMembers([L(0, 1), L(1, 2), L(2, 1)])) === "[1,2]");
check("egasiz kutish: sikl yo'q", () => cycleMembers([L(0, 1), 'T1: wait("cv", "m") (signal kutmoqda)']).length === 0);
check("ikkita alohida sikl", () => JSON.stringify(cycleMembers([L(0, 1), L(1, 0), L(2, 3), L(3, 2)])) === "[0,1,2,3]");
check("modeldagi haqiqiy deadlock (ikki lock)", () => {
  const a = function* (t: any) { yield t.lock("A"); yield t.lock("B"); yield t.unlock("B"); yield t.unlock("A"); };
  const b = function* (t: any) { yield t.lock("B"); yield t.lock("A"); yield t.unlock("A"); yield t.unlock("B"); };
  const r = os.threads.explore({ threads: [a, b] });
  return JSON.stringify(cycleMembers(r.deadlocks[0].waiting)) === "[0,1]";
});
```

## Qachon qo'llamaslik kerak

- **Timeout'ni davo deb bilish.** Timeout qotishni xatoga aylantiradi, lekin deadlock sababini yo'qotmaydi. Timeout qiymati katta bo'lsa, butun worker pooli kutishda to'ladi (hamma worker deadlock'da).
- **Hamma narsani bitta global lock bilan o'rash.** Deadlock yo'qoladi, lekin parallellik ham: bitta lock atrofida oqimlar navbatga turadi (53-dars). Lock'ni faqat kerakli joyda va qisqa ushlang.
- **`trylock` va orqaga qaytishni backoff'siz.** Ikkala oqim sinxron qayta urinsa livelock bo'ladi (laboratoriyada `voz kechdi/voz kechdi`). Tasodifiy kutish qo'shing yoki tartibga o'ting.
- **Lock ushlab turib begona kodni chaqirish.** Callback, plagin, log chaqiruvi yoki tarmoq chaqiruvi lock ostida bo'lsa, begona kod o'z lock'ini oladi va siz bilmagan tartib paydo bo'ladi. Qoida: lock ostida faqat o'zingizning qisqa kodingiz.
- **Recursive mutex'ga tayanish.** U o'zi-o'zini bloklashni yashiradi, lekin lock'ni qayta olish odatda dizayn xatosining belgisi.
- **Banker algoritmini umumiy dasturda qo'llash.** Resurs talablari oldindan ma'lum bo'lmaydi, shuning uchun amalda lock tartibi va timeout ishlatiladi.

## Production'da

- Qotgan servis alomati: CPU ~0%, so'rovlar timeout, thread'lar `S` holatda `futex_do_wait` da. `ps -L -o pid,tid,stat,wchan:30 -p <pid>` yoki `/proc/<pid>/task/*/wchan`. Alohida e'tibor: kernel'ning hung task detector'i (`kernel.hung_task_timeout_secs`, bu muhitda 120) faqat `D` holatdagi task'larni xabar qiladi, shuning uchun user space mutex deadlock'i `dmesg`da ko'rinmaydi.
- Tashxis: `gdb -p <pid> -batch -ex "thread apply all bt"` (konteynerda `SYS_PTRACE` capability kerak bo'lishi mumkin), `eu-stack -p <pid>`, `strace -f -p <pid>` (hamma thread bitta `futex(..., FUTEX_WAIT...)` da turgan bo'ladi). Backtrace'dan wait-for grafni qo'lda yig'ib, sikl qidiring: har thread qaysi lock'ni kutyapti va qaysi lock'ni ushlab turibdi.
- Oldini olish: lock tartibini koddagi izohda yozib qo'ying ("A keyin B"), yangi lock qo'shilganda tartibni tekshiring. CI'da `-fsanitize=thread` (lock-order-inversion topadi). Go'ning `go test -race` i esa data race'ni topadi, lock tartibini tekshirmaydi. Kernel kodida lockdep (`CONFIG_PROVE_LOCKING`) test build'larda yoqiladi.
- Ma'lumotlar bazasida: `log_lock_waits` va `deadlock_timeout`, `pg_locks` va `pg_stat_activity` (`wait_event_type = 'Lock'`) kim kimni kutayotganini ko'rsatadi. Ilovada `deadlock detected` (SQLSTATE 40P01) xatosini ushlab, tranzaktsiyani qayta urinish; qatorlarni doim bir xil tartibda yangilash.
- Mutex ushlab turish vaqtini va kutish vaqtini metrika qiling: "lock wait" ning keskin o'sishi deadlock'dan oldin contention belgisi.

## Xulosa

- Deadlock uchun to'rt shart birga kerak: o'zaro istisno, hold and wait, preemption yo'qligi va circular wait. Bittasini buzish deadlock'ni yo'q qiladi.
- Eng ishonchli usul: global lock tartibi (circular wait'ni buzadi). Laboratoriyada teskari tartib 6 yo'ldan 2 tasida qotdi, tartibli variantda 0, faylasuflar uchun assimetriya 6 qotgan yo'lni 0 ga tushirdi.
- Wait-for grafdagi sikl = deadlock. Shu g'oya DB detektorlarida, JVM'da va lockdep'da; mashqda `waiting` ro'yxatidan siklni o'zingiz topdingiz.
- `trylock` va orqaga qaytish hold and wait'ni buzadi, lekin backoff'siz livelock beradi. Timeout qotishni xatoga aylantiradi, sababni yo'qotmaydi.
- Qotgan dasturni `wchan` (`futex_do_wait`, `S` holat, CPU 0%) va `gdb thread apply all bt` bilan tashxis qiling: hung task detector `D` holatni ko'radi, `S` ni emas. ThreadSanitizer hali yuz bermagan inversiyani topadi.
- Node.js'da bitta oqimda ham async deadlock bo'ladi: promise'lar hal bo'lmaydi, skript 13 kod bilan, server jim osilib tugaydi.
