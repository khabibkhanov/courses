---
n: 54
slug: semaphore-condvar
title: "Semaphore va condition variable"
summary: "Kutish mexanizmlari: semaphore (hisoblagich, sem_wait va sem_post, egasi yo'q) va condition variable (mutex + predicate + wait/signal). Nega condvar'da `while` kerak (spurious wakeup), yo'qolgan signal real C dasturini abadiy qotirib qo'yishi va gdb hamda /proc/<pid>/task/*/wchan bilan qanday ko'rinishi, semaphore tartibi noto'g'ri bo'lsa deadlock. Laboratoriyada hamma interleaving sanaladi: producer-consumer, signal va broadcast farqi. Node.js'da event loop ichidagi semaphore (concurrency limiter) va strace ostida futex."
duration: 55
sources:
  - id: ostep
    note: "30-bob (Condition Variables): while sikli, producer-consumer; 31-bob (Semaphores): binary semaphore, ordering, bounded buffer"
  - id: man-sem-overview
    note: "sem_overview(7): semaphore butun son, nolga tushmaydi; sem_wait va sem_post; unnamed va named semaphore"
  - id: man-pthreads
    note: "pthreads(7): POSIX thread'lar, sinxronizatsiya primitivlari, NPTL (Linux'da futex asosida)"
quiz:
  - q: "Consumer `pthread_cond_wait(&cv, &m)` ni predicate tekshirmasdan chaqiradi. Producer esa consumer kelishidan oldin `signal` yubordi. Natija?"
    options:
      - "Signal condvar ichida saqlanib qoladi va consumer kelganda uni darhol uyg'otadi"
      - "Consumer abadiy uxlashi mumkin: kutuvchi yo'q paytda yuborilgan signal yo'qoladi"
      - "`pthread_cond_wait` o'tkazib yuborilgan signal'ni sezib, darhol xato kodi qaytaradi"
      - "Kernel yetkazilmagan signal'ni eslab qolib, consumer kelgach qayta yuboradi"
    answer: 1
    explain: "Condvar'da xotira yo'q: signal faqat o'sha paytda kutayotgan oqimlarni uyg'otadi. Real dastur `timeout 3` bilan 124 kod bilan o'ldirildi va gdb `___pthread_cond_wait`da turgan consumer'ni ko'rsatdi. Semaphore'dan farqi: u hisoblagichda 'eslab qoladi'."
  - q: "Nega `pthread_cond_wait` doim `while (!ready) wait(...)` ichida bo'lishi kerak, `if (!ready)` yetmaydi?"
    options:
      - "`while` kutishni tezlashtiradi: u `if` ga qaraganda kamroq context switch qiladi"
      - "Kompilyator `wait` oldidagi `if` ni optimallashtirib olib tashlashi mumkin"
      - "`if` C'da yetadi, sikl C++ dagi exception'lar sabab uyg'onishlar uchun kerak"
      - "Uyg'onganda shart kafolatsiz: spurious wakeup bor, boshqa oqim ham o'zgartiradi"
    answer: 3
    explain: "Uyg'onish 'shart bajarildi' degani emas, 'qayta tekshir' degani. Mutex qayta olingandan keyin shart qayta tekshirilishi kerak. Sikl shu uchun. Tezlik, kompilyator va til bilan bog'liq emas."
  - q: "Ikkita consumer bir condvar'da `go` bayrog'ini kutmoqda. Producer `go = 1` qo'yib `pthread_cond_signal` chaqirdi. Laboratoriyada 8 yo'ldan 2 tasi qotib qoldi. Nega va nima qilish kerak?"
    options:
      - "`signal` bitta kutuvchini uyg'otadi; shart hammaga tegishli bo'lsa `broadcast` kerak"
      - "Bitta mutex yetmaydi: har bir consumer uchun alohida mutex ajratish kerak"
      - "Consumer'lar `while`siz yozilgan: `signal` kelsa ular shartni qayta tekshirmaydi"
      - "Bu laboratoriya modelining xatosi: real dasturda `signal` ikkalasini ham uyg'otadi"
    answer: 0
    explain: "Model va real semantika bir xil: `signal` ko'pi bilan bitta kutuvchini uyg'otadi. Ikkala consumer ham kutayotgan yo'llarda ikkinchisi qoladi. Consumer'lar `while` bilan yozilgan edi, mutex ham bor edi. `broadcast` bilan qotgan yo'l 0."
  - q: "Bounded buffer'da producer avval mutex semaphore'ini, keyin `empty` semaphore'ini kutadi (`wait(mtx); wait(empty)`). Consumer ham `wait(mtx); wait(full)`. Buffer to'lganda nima bo'ladi?"
    options:
      - "Producer `empty` da uxlaganda mutex avtomatik bo'shaydi va consumer davom etadi"
      - "Consumer `full` ni olishi bilan `empty` o'zi oshadi va producer uyg'onib ketadi"
      - "Producer mutex'ni ushlab `empty` ni kutadi, consumer mutex'ni ololmaydi: deadlock"
      - "Deadlock bo'lmaydi: semaphore'larni qaysi tartibda kutish natijaga ta'sir qilmaydi"
    answer: 2
    explain: "Laboratoriyada 48 yo'ldan 16 tasi qotib qoldi. Kutadigan semaphore'larni (`empty`, `full`) har doim mutex'dan oldin olish kerak: avval 'joy bormi' kutiladi, keyin qisqa critical section uchun mutex olinadi. Kutish paytida lock ushlab turish deadlock tayyorlaydi."
  - q: "Node.js servisingiz 1000 ta mijozga bir vaqtda DB so'rovi yuborib, DB ulanishlari tugab qolmoqda (limit 20). Qaysi sinxronizatsiya mexanizmi mos?"
    options:
      - "Mutex: so'rovlarni bittadan bajarish, shunda ulanish limiti buzilmaydi"
      - "Sig'imi 20 bo'lgan counting semaphore: ortig'i `release` bo'lguncha navbatda"
      - "Condition variable: 20 ta so'rov yig'ilgach `broadcast` bilan hammasini uyg'otish"
      - "Event loop'da `Atomics.wait`: ulanish bo'shaguncha asosiy oqimni kutdirib turish"
    answer: 1
    explain: "Counting semaphore resurs sonini cheklaydi: 20 tagacha parallel, qolgani navbatda. Darsdagi misolda 10 so'rov, limit 3: bir vaqtda eng ko'pi 3, jami 81 ms (4 to'lqin). Mutex 20 emas, 1 ga cheklaydi. `Atomics.wait` event loop'ni bloklaydi."
  - q: "`strace -f -c -e trace=futex` 12 ta element uzatuvchi semaphore'li producer-consumer dasturida atigi 14 ta futex chaqiruvi ko'rsatdi. Bu nimani bildiradi?"
    options:
      - "Semaphore kernel'dan butunlay mustaqil: kutish ham user space'da spin bilan bo'ladi"
      - "Har `sem_wait` kernel'ga chiqadi, lekin strace takroriy chaqiruvlarning ko'pini yashiradi"
      - "Elementlarning bir qismi yo'qolgan: 12 elementga kamida 24 ta futex bo'lishi kerak edi"
      - "Kernel'ga (futex) faqat kutish yoki uyg'otish kerak bo'lganda chiqiladi"
    answer: 3
    explain: "Linux'da glibc semaphore'i futex ustiga qurilgan: raqobatsiz yoki hisoblagich musbat bo'lganda hammasi user space'da. 14 chaqiruv kutish va uyg'otish paytlari hamda thread'lar tugashini kutish. Semaphore kernel'siz emas, lekin kernel'ga faqat zarur bo'lganda murojaat qiladi."
task:
  title: "Bir yacheykali buffer semaphore bilan"
  prompt: |
    `build(n, start)` funksiyasi `os.threads` uchun spetsifikatsiya qaytaradi: producer `start, start + 1, ..., start + n - 1` qiymatlarini ketma-ket umumiy `slot` o'zgaruvchisiga yozadi, consumer ularni o'qib yig'adi va vergul bilan birlashtirilgan satr sifatida qaytaradi. Consumer allaqachon yozilgan va to'g'ri: u olgan qiymatlarni qaytaradi. Producer'ni semaphore'lar bilan yozing, shunda:

    - `empty` (boshlang'ich 1) va `full` (boshlang'ich 0) semaphore'lari ishlatiladi;
    - producer har qiymatdan oldin `empty`ni kutadi (`semWait`), yozadi (`store`), keyin `full`ni oshiradi (`semPost`);
    - hamma interleaving'da deadlock yo'q va consumer qiymatlarni aynan yozilgan tartibda oladi.

    Starterda producer faqat yozadi (semaphore'siz), shuning uchun consumer abadiy kutib qoladi.
  lang: ts
  starter: |
    function build(n: number, start: number) {
      const producer = function* (t: any) {
        for (let i = 0; i < n; i++) {
          // TODO: empty ni kuting, slot ga start + i ni yozing, full ni oshiring
          yield t.store("slot", start + i);
        }
      };
      const consumer = function* (t: any) {
        const got: number[] = [];
        for (let i = 0; i < n; i++) {
          yield t.semWait("full");
          got.push(yield t.load("slot"));
          yield t.semPost("empty");
        }
        return got.join(",");
      };
      return { shared: { slot: 0 }, sems: { empty: 1, full: 0 }, threads: [producer, consumer] };
    }

    const r = os.threads.explore(build(3, 1));
    console.log("yo'llar:", r.runs, " qotganlar:", r.deadlocks.length);
    console.log([...new Set(r.outcomes.map((o) => (o.returns as any[])[1]))]);
  solution: |
    function build(n: number, start: number) {
      const producer = function* (t: any) {
        for (let i = 0; i < n; i++) {
          yield t.semWait("empty");
          yield t.store("slot", start + i);
          yield t.semPost("full");
        }
      };
      const consumer = function* (t: any) {
        const got: number[] = [];
        for (let i = 0; i < n; i++) {
          yield t.semWait("full");
          got.push(yield t.load("slot"));
          yield t.semPost("empty");
        }
        return got.join(",");
      };
      return { shared: { slot: 0 }, sems: { empty: 1, full: 0 }, threads: [producer, consumer] };
    }

    const r = os.threads.explore(build(3, 1));
    console.log("yo'llar:", r.runs, " qotganlar:", r.deadlocks.length);
    console.log([...new Set(r.outcomes.map((o) => (o.returns as any[])[1]))]);
  solutionNotes: |
    - `empty` bir yacheyka bo'sh ekanini bildiradi: producer yozishdan oldin uni kutadi, shuning uchun consumer o'qimaguncha ikkinchi qiymatni yozolmaydi (ustiga yozish yo'q).
    - `full` ma'lumot tayyor ekanini bildiradi: consumer uni kutadi, shuning uchun yozilmagan `slot`ni o'qimaydi. Ikkala semaphore hisoblagich, ya'ni 'eslab qoladi': producer consumer kelishidan oldin `semPost` qilsa ham signal yo'qolmaydi (condvar'dan farqi).
    - Semaphore'larning o'zi tartibni belgilaydi, `slot` uchun alohida mutex kerak emas: bir vaqtda faqat bitta oqim `slot`ga tegadi.
    - Starterdagi xato: producer `full`ni hech qachon oshirmaydi, consumer birinchi `semWait("full")`da qotib qoladi.
  checklist:
    - "Producer har qiymatdan oldin `semWait(\"empty\")` chaqiradi"
    - "Yozishdan keyin `semPost(\"full\")` chaqiriladi"
    - "Hamma interleaving'da deadlock yo'q"
    - "Consumer qiymatlarni yozilgan tartibda, `start` dan boshlab oladi"
---

## Muammo

Telemetriya servisingizda ingest oqimi GPS paketlarini qabul qiladi va ularni ishlov beruvchi worker oqimiga uzatadi. Birinchi versiya: worker har 10 ms da navbatni tekshiradi (`while (queue.empty()) sleep(10ms)`). CPU bo'sh, lekin har paket o'rtacha 5 ms kutadi va 1000 ta worker 1000 ta `sleep` aylanasini yuritadi. Ikkinchi versiya: condition variable bilan, hammasi ishlaydi, lekin bir kuni qayta ishga tushirishdan keyin worker qotib qoladi: `top`da CPU 0%, jarayon tirik, navbat to'la. `gdb` esa worker `pthread_cond_wait`da turganini ko'rsatadi.

Uchinchi holat Node.js'da: 1000 ta so'rov bir vaqtda DB'ga chiqib, ulanish pooli (limit 20) tugaydi, `timeout` xatolari ketma-ket. Hammasi bir savol bilan bog'liq: oqim yoki so'rov biror shart bajarilishini yoki resurs bo'shashini qanday to'g'ri kutadi. 53-darsda mutex'ni ko'rdik, u faqat o'zaro istisnoni ta'minlaydi. Kutish uchun ikkita vosita bor: semaphore va condition variable.

## Asosiy g'oya

### Semaphore

**Semaphore** - hech qachon noldan kichik bo'lmaydigan butun son (hisoblagich) va ikki amal. `sem_wait` (klassik nomi P) hisoblagich musbat bo'lsa uni bittaga kamaytiradi va davom etadi, nol bo'lsa kutadi. `sem_post` (V) hisoblagichni bittaga oshiradi va kutuvchi bo'lsa uni uyg'otadi (`sem_overview(7)` shunday ta'riflaydi). Uchta ishlatilishi:

1. **Resurslar sonini cheklash.** Hisoblagich N dan boshlanadi: N ta oqim kira oladi, qolganlari navbatda (ulanish pooli, parallel so'rovlar limiti).
2. **Tartib o'rnatish.** Hisoblagich 0 dan boshlanadi: bir oqim "tayyor bo'ldim" deb `post` qiladi, ikkinchisi `wait` bilan kutadi.
3. **Mutex o'rnida** (hisoblagich 1, binary semaphore). Mumkin, lekin mutex yaxshiroq: mutex'ning egasi bor (faqat ushlagan oqim bo'shatadi), shuning uchun kernel xatolarni topadi va priority inheritance (56-dars) ishlaydi. Semaphore'ning egasi yo'q: istalgan oqim `post` qila oladi.

Semaphore hisoblagichda **eslab qoladi**: producer consumer kelishidan oldin `post` qilsa, hisoblagich 1 bo'lib turadi va consumer kelganda kutmasdan o'tadi. Bu condvar'dan asosiy farq.

### Condition variable

**Condition variable** (condvar) - oqimlar biror shart bajarilishini kutadigan navbat. Shart o'zi condvar'da emas, oddiy umumiy o'zgaruvchilarda (masalan `queue_size > 0`) va uni mutex himoya qiladi. Kutish naqshi:

```c
pthread_mutex_lock(&m);
while (!shart)                       // predicate
    pthread_cond_wait(&cv, &m);      // mutex'ni bo'shatib uxlaydi, uyg'ongach qayta oladi
// shart to'g'ri va mutex ushlangan: ishlang
pthread_mutex_unlock(&m);
```

`pthread_cond_wait` mutex'ni va uxlashni atomik bajaradi: oqim mutex'ni bo'shatib navbatga o'tadi, orada boshqa oqim kirib shartni o'zgartirishi va signal yuborishi mumkin. Shart tekshiruvi (mutex ostida) va uxlash orasida "signal teshigi" qolmasligi uchun shunday. Uyg'otuvchi tomon:

```c
pthread_mutex_lock(&m);
shart = 1;
pthread_cond_signal(&cv);            // bitta kutuvchi; hammasi uchun pthread_cond_broadcast
pthread_mutex_unlock(&m);
```

Uchta qoida: wait doim mutex ushlangan holda chaqiriladi; wait doim `while` ichida; shart o'zgaruvchisi mutex ostida o'zgaradi. Birinchi qoidaning sababi yuqorida. Uchinchisi shartni o'zgartirish bilan kutish tekshiruvi orasida race bo'lmasligi uchun.

### Nega while

POSIX standarti `pthread_cond_wait` **spurious wakeup** (sababsiz uyg'onish) berishi mumkinligini ochiq yozadi, va tekshiriladigan predicate har doim bo'lishini talab qiladi. Spurious wakeup'dan tashqari, oddiy "o'g'irlangan" uyg'onish bor: producer signal yuboradi, lekin consumer mutex'ni qayta olishdan oldin boshqa consumer kelib elementni olib ketadi. Birinchi consumer uyg'onadi va navbat yana bo'sh. `while` shu hollarning hammasini bir sikl bilan hal qiladi. Laboratoriya modeli spurious wakeup bermaydi (soddalashtirish), lekin "o'g'irlangan" holatlar ko'p oqim bilan chiqadi.

## Chuqurroq: yo'qolgan signal, signal va broadcast, tartib

### Condvar eslamaydi

Semaphore'dan farqli, condvar'da hisoblagich yo'q: `signal` shu daqiqada kutayotganlarni uyg'otadi, kutuvchi bo'lmasa u yo'qoladi. Shuning uchun faqat shart o'zgaruvchisi ("ready") haqiqatni saqlaydi. Wait'ni predicate'siz yozgan kod, producer oldinroq signal yuborsa, abadiy qotadi. Bu **lost wakeup** (yo'qolgan uyg'otish) va u faqat ma'lum tartibda chiqadi: shuning uchun testda o'tib, production'da yuklama ostida qotadi.

### signal va broadcast

`signal` kutuvchilardan ko'pi bilan bittasini uyg'otadi, `broadcast` hammasini. Shart faqat bitta kutuvchiga tegishli bo'lsa (navbatga bitta element qo'shildi), `signal` yetadi va arzonroq. Shart hammaga tegishli bo'lsa ("start berildi", "shutdown") yoki kutuvchilar har xil shartlarni kutayotgan bo'lsa, `broadcast` kerak: `signal` noto'g'ri oqimni uyg'otishi va to'g'risini qoldirishi mumkin.

### Linux'da ichi

Linux'da NPTL (glibc) semaphore va condvar'ni ham futex (53-dars) ustiga quradi. Semaphore: hisoblagich 32 bitli so'zda, `sem_wait` hisoblagich musbat bo'lsa uni atomik kamaytirib kernel'siz o'tadi, nol bo'lsa `FUTEX_WAIT` bilan uxlaydi; `sem_post` hisoblagichni oshiradi va faqat kutuvchi bo'lsa `FUTEX_WAKE` chaqiradi. Condvar uchun glibc o'z ichki hisoblagichlari va futex so'zlari bilan ishlaydi. `strace` da buni ko'ramiz (pastda).

## Misol: laboratoriya va real dasturlar

### Laboratoriya: yo'qolgan signal

Consumer mutex'ni oladi va `wait` qiladi; producer `ready=1` qo'yib `signal` yuboradi. Birinchi variantda consumer predicate tekshirmaydi, ikkinchisida `while (ready == 0) wait`. `os.threads.explore` hamma tartibni sanaydi (model: spurious wakeup yo'q, `signal` eng birinchi kutuvchini uyg'otadi).

```os run
const spec = (withPredicate: boolean) => ({
  shared: { ready: 0 },
  threads: [
    function* consumer(t: any) {
      yield t.lock("m");
      if (withPredicate) { while ((yield t.load("ready")) === 0) yield t.wait("cv", "m"); }
      else yield t.wait("cv", "m");
      yield t.unlock("m");
      return "davom etdi";
    },
    function* producer(t: any) {
      yield t.lock("m"); yield t.store("ready", 1); yield t.signal("cv"); yield t.unlock("m");
    },
  ],
});
for (const p of [false, true]) {
  const r = os.threads.explore(spec(p));
  const dead = r.deadlocks.reduce((s, o) => s + o.count, 0);
  console.log((p ? "while (!ready) wait" : "wait (predicate'siz)").padEnd(22), "yo'llar:", r.runs, " qotib qolgan yo'llar:", dead);
  if (dead) console.log("  misol:", r.deadlocks[0].waiting.join("; "));
}
```

```text
wait (predicate'siz)   yo'llar: 2  qotib qolgan yo'llar: 1
  misol: T0: wait("cv", "m") (signal kutmoqda)
while (!ready) wait    yo'llar: 2  qotib qolgan yo'llar: 0
```

Ikki yo'ldan biri: producer birinchi ishlab, `signal`ni kutuvchisiz yuboradi, keyin consumer `wait`ga kirib, hech qachon uyg'otilmaydi. `while` varianti bu holatda predicate'ni (`ready == 1`) ko'radi va uxlamaydi: qotgan yo'l 0.

### Real: yo'qolgan signal dasturni qotiradi

Xuddi shu naqsh C'da (`lost.c`): consumer 1 soniya kutib keladi (producer allaqachon signal yuborgan). `-DPREDICATE` bilan `while` qo'shiladi:

```bash
gcc -pthread lost.c -o lost_bad && gcc -pthread -DPREDICATE lost.c -o lost_ok
timeout 3 ./lost_bad; echo "chiqish kodi: $?"
timeout 3 ./lost_ok; echo "chiqish kodi: $?"
```

```text
chiqish kodi: 124
consumer: ready=1, davom etdi
tugadi
chiqish kodi: 0
```

`lost_bad` hech narsa chop etmadi va `timeout` uni 3 soniyadan keyin o'ldirdi (kod 124). `lost_ok` darhol tugadi. Qotgan jarayonni ko'rish: bu holat Linux jarayon holatlarida `S` (uyqu), CPU'ni yemaydi, `top`da bo'sh turadi. Har thread'ning kernel'da qayerda uxlayotganini `wchan` aytadi:

```bash
for t in /proc/$PID/task/*; do echo "$(basename $t) $(cat $t/comm) state=$(awk '/^State/{print $2}' $t/status) wchan=$(cat $t/wchan)"; done
```

```text
25611 lost_bad state=S wchan=futex_do_wait
25612 lost_bad state=S wchan=futex_do_wait
```

Ikkala thread futex'da uxlayapti: biri `pthread_join`da, ikkinchisi condvar'da. Qaysi kod qatorida ekanini `gdb` ko'rsatadi (`-g` bilan yig'ilgan bo'lsa):

```bash
gdb -p $PID -batch -ex "thread apply all bt" 2>&1 | grep -E '^Thread|___pthread_cond_wait|in consumer|in main' \
  | sed -E 's/0x[0-9a-f]+ in //; s/\(Thread 0x[0-9a-f]+ \(LWP [0-9]+\) /(/' | cut -c1-120
```

```text
Thread 2 ("lost_bad_g"):
#4  ___pthread_cond_wait (cond=0x55d58c324080 <cv>, mutex=0x55d58c324040 <m>) at ./nptl/pthread_cond_wait.c:627
#5  consumer (a=0x0) at lost.c:20
Thread 1 ("lost_bad_g"):
#4  main () at lost.c:29
```

`consumer` `lost.c:20` da, ya'ni predicate'siz `pthread_cond_wait`da turibdi. Bu qotgan servisni tashxislashning odatiy yo'li: `wchan` va `gdb thread apply all bt` (yoki production'da `eu-stack`/`pstack`).

### Laboratoriya: tartib, bounded buffer va noto'g'ri tartib

Uch tajriba. Birinchisi: semaphore 0 dan boshlanadi, T1 ishlab `post` qiladi, T0 `wait` qiladi; har oqim o'zi nechanchi bo'lib ishlaganini qaytaradi. Ikkinchisi: ikki yacheykali halqa buffer, producer 3 ta qiymat yozadi, `empty=2`, `full=0`. Uchinchisi: bir xil buffer, lekin producer va consumer avval mutex semaphore'ini (`mtx`), keyin `empty`/`full` ni kutadi.

```os run
// 1. tartib o'rnatish: semaphore 0 dan boshlanadi; har oqim o'zi nechanchi ishlaganini qaytaradi
const order = os.threads.explore({
  shared: { n: 0 }, sems: { done: 0 },
  threads: [
    function* (t: any) { yield t.semWait("done"); return yield t.add("n", 1); },
    function* (t: any) { const k = yield t.add("n", 1); yield t.semPost("done"); return k; },
  ],
});
console.log("tartiblar (T0, T1 raqami):", [...new Set(order.outcomes.map((o) => JSON.stringify(o.returns)))].join(", "), " yo'llar:", order.runs);

// 2. ikki yacheykali halqa buffer: empty=2, full=0; consumer olgan qiymatlarni qaytaradi
const N = 3;
const producer = function* (t: any) {
  for (let i = 1; i <= N; i++) { yield t.semWait("empty"); yield t.store("s" + (i % 2), i); yield t.semPost("full"); }
};
const consumer = function* (t: any) {
  const got: number[] = [];
  for (let i = 1; i <= N; i++) { yield t.semWait("full"); got.push(yield t.load("s" + (i % 2))); yield t.semPost("empty"); }
  return got.join(",");
};
const bb = os.threads.explore({ shared: { s0: 0, s1: 0 }, sems: { empty: 2, full: 0 }, threads: [producer, consumer] });
console.log("buffer: yo'llar", bb.runs, " consumer olganlar:", [...new Set(bb.outcomes.map((o) => (o.returns as any[])[1]))].join(" | "), " deadlock:", bb.deadlocks.length);

// 3. semaphore tartibi noto'g'ri: mutex avval, empty keyin
const badProducer = function* (t: any) {
  for (let i = 1; i <= N; i++) { yield t.semWait("mtx"); yield t.semWait("empty"); yield t.store("slot", i); yield t.semPost("mtx"); yield t.semPost("full"); }
};
const badConsumer = function* (t: any) {
  for (let i = 1; i <= N; i++) { yield t.semWait("mtx"); yield t.semWait("full"); yield t.load("slot"); yield t.semPost("mtx"); yield t.semPost("empty"); }
};
const bad = os.threads.explore({ shared: { s0: 0, s1: 0, slot: 0 }, sems: { mtx: 1, empty: 1, full: 0 }, threads: [badProducer, badConsumer] });
const dead = bad.deadlocks.reduce((s, o) => s + o.count, 0);
console.log("noto'g'ri tartib: yo'llar", bad.runs, " qotib qolgan yo'llar:", dead);
console.log(bad.deadlocks[0].waiting.join("; "));
```

```text
tartiblar (T0, T1 raqami): [1,0]  yo'llar: 1
buffer: yo'llar 400  consumer olganlar: 1,2,3  deadlock: 0
noto'g'ri tartib: yo'llar 48  qotib qolgan yo'llar: 16
T0: semWait("empty"); T1: semWait("mtx")
```

Birinchi tajriba: har oqim o'zi nechanchi ishlaganini qaytaradi va yagona natija T0 = 1, T1 = 0: hisoblagich nol bo'lgani uchun T0 T1 `post` qilmaguncha o'ta olmaydi. Ikkinchisida 400 ta interleaving'ning hammasida consumer `1,2,3` ni olgan (qaytgan qiymat bitta natijaga tushdi) va hech biri qotmadi: semaphore'lar buffer to'lib-bo'shashini to'g'ri nazorat qiladi, hatto `slot`ga mutex ham kerak emas. Uchinchi tajribada 48 yo'ldan 16 tasi qotdi: producer `mtx`ni ushlab `empty`ni kutadi (buffer to'la), consumer esa `mtx`ni olishga uringan va hech qachon `empty`ni oshirmaydi. Qoida: avval kutiladigan semaphore (`empty`, `full`), keyin mutex.

### Laboratoriya: signal yoki broadcast

Ikki kutuvchi bitta `go` shartini kutadi; producer `go = 1` qo'yib bitta `signal` yoki `broadcast` yuboradi.

```os run
// signal va broadcast: ikki kutuvchi
const waiter = function* (t: any) {
  yield t.lock("m");
  while ((yield t.load("go")) === 0) yield t.wait("cv", "m");
  yield t.unlock("m");
  return "o'tdi";
};
const mk = (wake: "signal" | "broadcast") => ({
  shared: { go: 0 },
  threads: [waiter, waiter, function* (t: any) { yield t.lock("m"); yield t.store("go", 1); yield t[wake]("cv"); yield t.unlock("m"); }],
});
for (const w of ["signal", "broadcast"] as const) {
  const r = os.threads.explore(mk(w), { maxRuns: 50000 });
  const dead = r.deadlocks.reduce((s, o) => s + o.count, 0);
  console.log(w.padEnd(9), "yo'llar:", r.runs, r.truncated ? "(kesilgan)" : "", " qotgan yo'llar:", dead);
}
```

```text
signal    yo'llar: 8   qotgan yo'llar: 2
broadcast yo'llar: 10   qotgan yo'llar: 0
```

`signal` bilan ikkala kutuvchi producer'dan oldin uxlagan yo'llarda bittasi uyg'onadi, ikkinchisi qoladi (qotgan yo'llar 2). `broadcast` bilan hamma yo'lda ikkalasi o'tadi. Kutuvchi allaqachon `go == 1` ni ko'rgan yo'llarda umuman uxlamagan, shuning uchun hammasi qotmaydi.

### Real: bounded buffer va futex

`bb.c`: producer 12 ta elementni 4 yacheykali buffer orqali consumer'ga beradi, `empty`/`full` semaphore'lari va mutex bilan. Natija to'g'ri, va kernel'ga chiqish soni:

```bash
gcc -pthread bb.c -o bb && ./bb
strace -f -c -e trace=futex ./bb 2>&1 | tail -5
```

```text
iste'mol qilindi: 12 ta, yig'indi 78 (kutilgan 78)
% time     seconds  usecs/call     calls    errors syscall
------ ----------- ----------- --------- --------- ----------------
  0.00    0.000000           0        14           futex
------ ----------- ----------- --------- --------- ----------------
100.00    0.000000           0        14           total
```

12 element uchun jami 48 ta `sem_wait`/`sem_post` va 24 ta mutex lock bor, lekin kernel'ga atigi 14 marta chiqildi (ishga tushirishlar orasida 14-15): boshqalari user space'da atomik hisoblagich o'zgarishi bilan o'tdi (thread'larni boshlash va join qilish ham futex chaqiradi). Semaphore yoki condvar, ikkalasi ham futex ustida: kerak bo'lganda uxlash, aks holda arzon.

### Node.js: event loop'dagi semaphore

Node.js'da bitta event loop ichida `Atomics.wait` kerak emas (u butun loop'ni bloklaydi). Resurslar sonini cheklash uchun semaphore'ni promise navbati bilan yozish mumkin: `acquire` limit to'lgan bo'lsa promise'ni navbatga qo'yadi, `release` navbatdagisini hal qiladi.

```ts
class Semaphore {
  private q: (() => void)[] = [];
  constructor(private n: number) {}
  acquire(): Promise<void> {
    if (this.n > 0) { this.n--; return Promise.resolve(); }
    return new Promise((res) => this.q.push(res));
  }
  release() {
    const next = this.q.shift();
    if (next) next(); else this.n++;
  }
}
```

10 ta "so'rov" (har biri 20 ms) va sig'im 3, Node.js 22 da:

```text
so'rovlar: 10, limit: 3, bir vaqtda eng ko'p: 3  vaqt: 81 ms
```

Bir vaqtda eng ko'pi 3 ta ishladi, jami 4 to'lqin (3+3+3+1) x 20 ms = 80 ms. Bu semaphore hisoblagichining aynan o'zi, faqat bloklanish o'rniga promise navbati. Worker thread'lar orasida haqiqiy bloklanuvchi kutish kerak bo'lsa `Atomics.wait`/`Atomics.notify` ishlatiladi; event loop'da bloklanmaslik uchun `Atomics.waitAsync` mavjud (Node.js 22'da `typeof Atomics.waitAsync` - `function`).

### Mashq: bir yacheykali buffer semaphore bilan

`build(n, start)` dagi producer'ni to'ldiring.

```os run
function build(n: number, start: number) {
  const producer = function* (t: any) {
    for (let i = 0; i < n; i++) {
      // TODO: empty ni kuting, slot ga start + i ni yozing, full ni oshiring
      yield t.store("slot", start + i);
    }
  };
  const consumer = function* (t: any) {
    const got: number[] = [];
    for (let i = 0; i < n; i++) {
      yield t.semWait("full");
      got.push(yield t.load("slot"));
      yield t.semPost("empty");
    }
    return got.join(",");
  };
  return { shared: { slot: 0 }, sems: { empty: 1, full: 0 }, threads: [producer, consumer] };
}

const r = os.threads.explore(build(3, 1));
console.log("yo'llar:", r.runs, " qotganlar:", r.deadlocks.length);
console.log([...new Set(r.outcomes.map((o) => (o.returns as any[])[1]))]);
```

```os test
const ok = (n: number, s: number) => {
  const r = os.threads.explore(build(n, s));
  const want = Array.from({ length: n }, (_, i) => s + i).join(",");
  return r.deadlocks.length === 0 && r.outcomes.length > 0 && r.outcomes.every((o) => (o.returns as any[])[1] === want);
};
check("3 ta qiymat 1 dan: 1,2,3 va deadlock yo'q", () => ok(3, 1));
check("4 ta qiymat 10 dan: 10,11,12,13", () => ok(4, 10));
check("bitta qiymat 7", () => ok(1, 7));
check("boshlang'ich semaphore'lar empty=1, full=0", () => { const b = build(2, 1); return b.sems.empty === 1 && b.sems.full === 0; });
check("5 ta qiymat 100 dan ham to'g'ri", () => ok(5, 100));
```

## Qachon qo'llamaslik kerak

- **Polling `sleep` bilan.** Kutish uchun `while (!ready) sleep(10ms)` kechikish (o'rtacha yarim interval) va keraksiz uyg'onishlar beradi. Condvar yoki semaphore darhol uyg'otadi va CPU'ni sarflamaydi.
- **Semaphore'ni mutex o'rnida.** Egasi yo'qligi uchun xatoni topish qiyin (bir oqim `post`ni ikki marta qilsa, ikki oqim critical section'ga kiradi), priority inheritance ishlamaydi. Kernel hujjati yangi kodda semaphore'ni ham serializatsiya, ham kutish uchun ishlatishni emas, mutex va alohida kutish mexanizmini (completion) tavsiya qiladi.
- **Condvar'ni predicate'siz.** Doim shart o'zgaruvchisi bilan, doim `while` ichida.
- **Signal'ni mutex'siz o'zgartirish.** Shart o'zgaruvchisini mutex'siz o'zgartirib `signal` chaqirish (yoki kutuvchi tekshirgandan keyin) yo'qolgan signalni qaytaradi.
- **Hammasini `broadcast` qilish.** Ishlaydi, lekin bitta elementga 100 ta kutuvchini uyg'otib, 99 tasini qayta uxlatish "thundering herd" (to'daning bostirib kirishi) beradi. Shart bitta kutuvchiga tegishli bo'lsa `signal`.
- **Qo'lda kutish o'rniga tayyor navbat.** Ko'p hollarda tayyor bloklanuvchi navbat (thread-safe queue, Node.js'da worker'lar orasida `MessagePort`) o'zingiz yozgan mutex + condvar'dan xavfsizroq.

## Production'da

- Qotgan jarayon: `ps -o pid,stat,wchan:30 -p <pid>` va `/proc/<pid>/task/*/wchan`. Hamma thread `futex_do_wait` ichida va CPU 0% bo'lsa, ehtimol kutish (lost wakeup yoki deadlock, 55-dars). `gdb -p <pid> -batch -ex "thread apply all bt"` (yoki `eu-stack -p`) qaysi kutish qatorida ekanini aytadi. Production'da `ptrace` ruxsati cheklangan bo'lishi mumkin (konteynerda `SYS_PTRACE` capability yoki `kernel.yama.ptrace_scope`).
- `strace -f -p <pid> -e trace=futex -T` qaysi futex'da qancha kutilganini ko'rsatadi. Bir manzilda uzoq `FUTEX_WAIT` va hech qachon `FUTEX_WAKE` bo'lmasa, uyg'otuvchi yo'q.
- Sem_wait signal bilan uzilishi mumkin (`EINTR`): C kodda `while (sem_wait(&s) == -1 && errno == EINTR)` ishlatiladi. Handler ichidan uyg'otish uchun `sem_post` async-signal-safe funksiyalardan biri (58-dars).
- Node.js'da DB pool, tashqi API yoki fayl ochish uchun parallel so'rovlar sonini semaphore (yoki tayyor `p-limit` kabi kutubxona) bilan cheklang: navbat uzunligi va kutish vaqtini metrika sifatida chiqaring.
- Worker oqimlarda tugatish signalini condvar'ga `broadcast` bilan yuboring va hamma kutuvchilar shartni (`shutdown`) tekshirishini ta'minlang: shutdown paytida qotgan consumer graceful shutdown'ni to'xtatadi (59-dars).

## Xulosa

- Semaphore - noldan kichik bo'lmaydigan hisoblagich: `wait` kamaytiradi yoki kutadi, `post` oshiradi va uyg'otadi. Hisoblagich eslab qoladi, egasi yo'q. Resurs sonini cheklash va tartib o'rnatish uchun mos.
- Condition variable shart o'zgaruvchisi (predicate), mutex va navbatdan iborat. Kutish doim mutex ostida va doim `while` ichida: spurious wakeup'ni POSIX ruxsat etadi, uyg'onish shartning bajarilganini kafolatlamaydi.
- Condvar signal'ni eslamaydi: predicate'siz `wait` va oldingi `signal` real C dasturini abadiy qotirdi (`timeout` kodi 124, `wchan=futex_do_wait`, gdb `lost.c:20`).
- `signal` bitta kutuvchini uyg'otadi, `broadcast` hammasini: shart hammaga tegishli bo'lsa laboratoriyada `signal` 2 yo'lda ikkinchi kutuvchini qoldirdi.
- Semaphore'larni tartiblash muhim: avval kutiladigan (`empty`, `full`), keyin mutex. Teskarisi 48 yo'ldan 16 tasida deadlock berdi.
- Linux'da ikkalasi ham futex ustida: 12 elementli bounded buffer 14 ta futex chaqiruvi bilan o'tdi. Node.js'da event loop ichida semaphore promise navbati bilan yoziladi.
