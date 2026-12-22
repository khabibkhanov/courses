---
n: 53
slug: mutex-futex
title: "Mutex, spinlock va futex"
summary: "Lock ichida nima bor: uncontended holatda faqat bitta atomik buyruq, contended holatda futex system call. Futex so'zining uch holati (0, 1, 2) va nega unlock har doim system call chaqirmaydi. Test-and-set bilan CAS farqi, spinlock'ning kernel va user space'dagi o'rni, preemption paytida lock ushlab turuvchi oqim (lock holder preemption) tufayli spinlock'ning 10 baravargacha sekinlashishi, `strace -f -e futex` bilan ko'rinadigan WAIT/WAKE va uyg'otish narxi (10-15 mikrosekund atrofida) real o'lchovlar bilan ko'rsatiladi."
duration: 60
sources:
  - id: man-futex
    note: "futex(2): futex so'zi, FUTEX_WAIT atomik compare-and-block, FUTEX_WAKE, private va shared futex"
  - id: man-futex7
    note: "futex(7): futex asosidagi lock'larning tuzilishi va ishlatilishi"
  - id: k-mutex
    note: "Generic Mutex Subsystem: fastpath (cmpxchg), midpath (optimistic spinning), slowpath (sleep); owner semantikasi"
  - id: k-locktypes
    note: "Sleeping lock, spinning lock va CPU-local lock kategoriyalari; spinlock preemption'ni o'chiradi"
  - id: ostep
    note: "28-bob (Locks): test-and-set, compare-and-swap, spin lock'ning sekinligi, futex asosidagi lock; 29-bob"
quiz:
  - q: "Bir oqimli test dasturi 1 000 000 marta `pthread_mutex_lock/unlock` chaqiradi. `strace -f -c -e trace=futex` faqat 1 ta futex chaqiruvi ko'rsatdi, bu ham lock bilan bog'liq emas. Bu nimani anglatadi?"
    options:
      - "strace user space'dagi futex chaqiruvlarini yashiradi va faqat bittasini ko'rsatib qoladi"
      - "Har lock'da kernel'ga chiqiladi, lekin strace takrorlangan bir xil chaqiruvni bir marta sanaydi"
      - "Raqobat yo'q: lock va unlock kernel'ga chiqmay, user space'dagi atomik amal bilan bajariladi"
      - "glibc bir oqimli dasturda mutex'ni spinlock'ka almashtirib, kernel'da kutishni o'chirgan"
    answer: 2
    explain: "Futex'ning g'oyasi: uncontended holatda hammasi user space'da (`lock cmpxchg`), kernel faqat uxlash va uyg'otish uchun kerak. Ko'rinadigan bitta `FUTEX_WAIT_BITSET` chaqiruvi lock bilan bog'liq emas: bu `pthread_join` ning thread tugashini kutishi. strace hech narsani yashirmaydi."
  - q: "`strace` da `futex(0x...060, FUTEX_WAIT_PRIVATE, 2, NULL) = -1 EAGAIN` ko'rindi. Argument `2` nimani bildiradi va nega `EAGAIN`?"
    options:
      - "`2` kutayotgan oqimlar soni, `EAGAIN` esa kernel'da yangi kutuvchiga xotira yetmaganini bildiradi"
      - "`2` kutilgan qiymat: so'z o'zgarib bo'lgan, kernel uxlatmay `EAGAIN` qaytargan"
      - "`2` kutish muddati (soniyada), `EAGAIN` esa shu muddat lock bo'shamasdan tugaganini bildiradi"
      - "`2` mutex egasining thread ID'si, `EAGAIN` esa ega hali lock'ni bo'shatmaganini bildiradi"
    answer: 1
    explain: "`FUTEX_WAIT` atomik compare-and-block: kernel so'z hali kutilgan qiymatda bo'lsagina uxlatadi. Ikkala tekshiruv orasida lock bo'shagan bo'lsa, oqim yo'qolgan uyg'otishni kutib qolmasligi uchun uxlamaydi va qayta urinadi. `EAGAIN` bu xato emas, oddiy hodisa."
  - q: "8 oqim 2 ta yadroga bog'langan (`taskset -c 0,1`) va bitta lock'ni olib turib qisqa vaqtga ushlaydi. Spinlock 202-758 ms, mutex 54-68 ms oldi. Spinlock'ning sekinligining asosiy sababi?"
    options:
      - "Spinlock'da `lock` prefiksi yo'q, shu sabab oqimlar qayta-qayta urinib vaqt yo'qotadi"
      - "Lock egasi preemption qilinadi, kutuvchilar esa o'z time slice'ini bo'sh aylanib sarflaydi"
      - "Mutex butunlay kernel ichida bajariladi, shuning uchun u user space'dagi spin'dan tezroq"
      - "Spinlock bir nechta yadroda ishlay olmaydi: 8 oqim navbat bilan bitta yadroda bajariladi"
    answer: 1
    explain: "Lock holder preemption: egasi CPU'dan olinsa, lock bo'shamaydi, spinner'lar esa CPU'ni yoqib turadi. Mutex'da kutuvchi uxlaydi va egasiga CPU beradi. Spinlock'da ham `lock` prefiksi bor, mutex user space'da ishlaydi, spinlock bir nechta yadroda ishlay oladi."
  - q: "Nima uchun glibc mutex'ning unlock'ida futex so'zi 0 ga qaytarilganda har safar `FUTEX_WAKE` chaqirilmaydi?"
    options:
      - "So'z 1 bo'lsa kutuvchi yo'q: wake faqat 2 (kutuvchilar bor deb belgilangan) holatida kerak"
      - "`FUTEX_WAKE` mutex umrida bir marta ishlaydi, keyingi unlock'larda uni chaqirib bo'lmaydi"
      - "Kernel futex so'zini o'zi davriy tekshirib, 0 ni ko'rsa uxlayotgan oqimni uyg'otadi"
      - "Unlock asinxron bajariladi va `FUTEX_WAKE` ni keyinroq glibc'ning yordamchi oqimi yuboradi"
    answer: 0
    explain: "Uch holatli so'z: 0 bo'sh, 1 qulflangan va kutuvchi yo'q, 2 qulflangan va kutuvchi bor. Unlock so'zni 0 qiladi va eski qiymat 2 bo'lsagina wake chaqiradi. Ikki holatli variantda har unlock'da system call bo'lardi (laboratoriyadagi birinchi model: 1000 lock uchun 1000 chaqiruv)."
  - q: "Servisingizdagi qisqa critical section 50 ns, lekin lock bir necha oqim orasida kuchli raqobatda. Boshqa yadrodagi oqimni uyg'otish real o'lchovda 10-15 mikrosekund oldi. Qaysi strategiya mantiqli?"
    options:
      - "Darhol uxlash: raqobat kuchli bo'lsa, spin har doim CPU'ni bekorga yoqib sarflaydi"
      - "Umuman spin qilmaslik: spin qilish faqat kernel kodida ishlaydi, user space'da emas"
      - "Lock bo'shaguncha spin qilish: uyg'otish 10 mikrosekund, shu sabab uxlash zarar"
      - "Qisqa muddat spin qilib, lock bo'shamasa uxlash (adaptive mutex usuli)"
    answer: 3
    explain: "Kutish uyg'otish narxidan ancha qisqa bo'lsa spin yutadi, uzun bo'lsa uxlash yutadi. Linux kernel mutex'i ham shunday: avval owner ishlayotgan bo'lsa optimistic spin, keyin sleep. Doim uxlash 50 ns ishga 10 mikrosekund qo'shadi, doim spin esa preemption ostida CPU yoqadi."
  - q: "Node.js worker'larida `Atomics.compareExchange` va `Atomics.wait/notify` bilan o'zingiz lock yozdingiz. `unlock`da `Atomics.notify` har safar chaqirilsa nima o'zgaradi?"
    options:
      - "Lock buziladi: ortiqcha `notify` ikkita worker'ni bir vaqtda critical section'ga kiritadi"
      - "Hech narsa o'zgarmaydi: kutuvchi bo'lmasa `notify` chaqiruvining narxi aynan nolga teng"
      - "To'g'ri ishlayveradi, lekin har bir unlock'ga ortiqcha va narxi bor chaqiruv qo'shiladi"
      - "Deadlock ehtimoli oshadi: ortiqcha `notify` keyingi `Atomics.wait` ni abadiy uxlatadi"
    answer: 2
    explain: "Ortiqcha uyg'otish xavfsiz: kutuvchilar so'zni qayta tekshiradi. Faqat narx oshadi. Uch holatli so'z (Drepper'ning 'Futexes Are Tricky' sxemasi) uncontended yo'lni kernel'siz qoldiradi. Mutual exclusion CAS bilan ta'minlanadi, notify bilan emas."
task:
  title: "Uch holatli futex so'zi"
  prompt: |
    `countSyscalls(events)` funksiyasini yozing. U bitta mutex ustida hodisalar ro'yxatini (`"A:lock"`, `"B:lock"`, `"A:unlock"` shaklida: oqim nomi, ikki nuqta, amal) ketma-ket bajaradi va `{ syscalls, word }` qaytaradi. Mutex glibc'dagi kabi **uch holatli futex so'zi** bilan ishlaydi:

    - `lock`: so'z `0` bo'lsa, `1` ga o'tadi, oqim egasi bo'ladi, system call yo'q. Aks holda so'z `2` ga o'tadi, `FUTEX_WAIT` hisoblanadi (`syscalls` 1 ga oshadi) va oqim kutuvchilar navbatiga qo'shiladi.
    - `unlock` (faqat egasi): so'z `1` bo'lsa, `0` ga qaytadi, system call yo'q. So'z `2` bo'lsa, `0` ga qaytadi va `FUTEX_WAKE` hisoblanadi (`syscalls` 1 ga oshadi); navbatdagi birinchi kutuvchi uyg'onib lock'ni oladi: u so'zni `2` qiladi (uyg'ongan oqim boshqa kutuvchilar bor-yo'qligini bilmaydi) va yangi egasi bo'ladi.

    Kutuvchi oqim `lock`dan keyin to'xtab qoladi, ya'ni uning keyingi hodisalari lock olinmaguncha kelmaydi. Birinchi misolda 1000 marta `A:lock` va `A:unlock` juftligi 0 system call berishi kerak.
  lang: ts
  starter: |
    type Result = { syscalls: number; word: number };

    function countSyscalls(events: string[]): Result {
      let word = 0;              // 0 bo'sh, 1 qulflangan, 2 qulflangan va kutuvchilar bor
      let owner: string | null = null;
      const waiters: string[] = [];
      let syscalls = 0;
      for (const ev of events) {
        const [who, op] = ev.split(":");
        if (op === "lock") {
          if (word === 0) { word = 1; owner = who; }
          // TODO: aks holda word = 2, FUTEX_WAIT, navbatga qo'shish
        } else {
          // TODO: unlock: word 1 bo'lsa 0 ga; 2 bo'lsa FUTEX_WAKE va navbatdagi kutuvchiga o'tkazish
          word = 0; owner = null;
        }
      }
      return { syscalls, word };
    }

    const quick = Array.from({ length: 1000 }, () => ["A:lock", "A:unlock"]).flat();
    console.log(countSyscalls(quick));
    console.log(countSyscalls(["A:lock", "B:lock", "A:unlock", "B:unlock"]));
  solution: |
    type Result = { syscalls: number; word: number };

    function countSyscalls(events: string[]): Result {
      let word = 0;              // 0 bo'sh, 1 qulflangan, 2 qulflangan va kutuvchilar bor
      let owner: string | null = null;
      const waiters: string[] = [];
      let syscalls = 0;
      for (const ev of events) {
        const [who, op] = ev.split(":");
        if (op === "lock") {
          if (word === 0) { word = 1; owner = who; }
          else { word = 2; syscalls++; waiters.push(who); }
        } else {
          if (word === 1) { word = 0; owner = null; }
          else {
            word = 0; syscalls++;
            const next = waiters.shift();
            if (next !== undefined) { word = 2; owner = next; } else owner = null;
          }
        }
      }
      return { syscalls, word };
    }

    const quick = Array.from({ length: 1000 }, () => ["A:lock", "A:unlock"]).flat();
    console.log(countSyscalls(quick));
    console.log(countSyscalls(["A:lock", "B:lock", "A:unlock", "B:unlock"]));
  solutionNotes: |
    - So'z `1` holatida unlock'ning o'zi bitta atomik almashtirish: kutuvchi yo'q, kernel kerak emas. Shu uncontended yo'lni tezlatadi.
    - So'z `2` bo'lganda unlock `FUTEX_WAKE` chaqiradi. Uyg'ongan oqim lock'ni olganda so'zni `2` qiladi, chunki boshqa kutuvchilar bor-yo'qligini bilmaydi. Shuning uchun oxirgi kutuvchi ham unlock'da keraksiz wake chaqiradi: A, B uchun jami 3 ta chaqiruv (B wait, A wake, B wake).
    - Uch oqim (A, B, C) kutganda: B wait, C wait, A wake, B wake, C wake = 5.
    - Kutuvchi ro'yxati FIFO: birinchi kelgan birinchi uyg'onadi. Real kernel'da tartib kafolatlanmaydi, lekin model uchun yetarli.
  checklist:
    - "`lock` so'z 0 bo'lsa system call'siz o'tadi"
    - "Band lock'da so'z 2 ga o'tadi va bitta FUTEX_WAIT hisoblanadi"
    - "`unlock` so'z 1 bo'lsa kernel'siz tugaydi, 2 bo'lsa bitta FUTEX_WAKE hisoblaydi"
    - "Uyg'ongan kutuvchi lock'ni so'z 2 bilan oladi"
---

## Muammo

Servisingiz bitta yadroli test mashinasida 20 ns da lock olardi. Production'da to'rt yadroda ish oshdi, lekin throughput deyarli o'smadi. `top` da CPU'ning yarmi `sys`, `pidstat -w` da sekundiga o'n minglab `context switch`. Boshqa holat: Node.js ildizidan C++ addon `pthread_spin_lock` ishlatadi va konteynerda CPU limiti 2 yadro, lekin 8 oqim bor: dastur "ishlaydi", lekin 10 baravar sekin. Uchinchisi: kimdir "mutex sekin, kernel'ga kirib chiqadi" deb hamma joyga spinlock qo'ydi.

Ularni hal qilish uchun lock ichida nima borligini bilish kerak. 51-darsda ko'rdik: critical section'ni mutex yoki atomic himoya qiladi. 52-darsda atomik amal protsessorda qanday ishlashini ko'rdik. Endi mutex shu atomik amal ustiga qanday qurilgani, qachon kernel'ga chiqishi va nega spinlock ba'zan mutex'dan tez, ba'zan 10 baravar sekin bo'lishini ko'ramiz.

## Asosiy g'oya

### Eng sodda lock va uning muammosi

Eng sodda lock bitta so'z: `0` bo'sh, `1` band. Olish: `0` ni `1` ga atomik almashtir (compare-and-swap yoki `xchg`). Muvaffaqiyatsiz bo'lsa, qayta urinish. Bu **spinlock**: kutuvchi oqim CPU'ni yoqib, so'zni aylanib tekshiradi. Uncontended holatda ajoyib: bitta atomik buyruq. Lekin lock band bo'lsa, kutuvchi hech narsa qilmasdan CPU vaqtini sarflaydi. Egasi preemption qilinsa yoki sekin bo'lsa, bu isrof uzun davom etadi.

Muqobil: kutuvchi uxlaydi (kernel uni run queue'dan olib qo'yadi) va lock bo'shaganda uyg'otiladi. Bu **sleeping lock**, mutex shunday. Uxlash CPU'ni bo'shatadi, lekin uxlash va uyg'otish system call va context switch talab qiladi, ya'ni mikrosekundlar.

Ideal lock ikkala dunyoni birlashtiradi: uncontended holatda faqat atomik buyruq, contended holatda kernel yordami. Buni **futex** (fast user-space mutex) beradi.

### Futex

Futex - kernel obyekti emas, 32 bitli oddiy so'z (futex word) va unga bog'langan ikki amal. `futex(2)` man sahifasiga ko'ra:

- `FUTEX_WAIT(uaddr, val)`: kernel so'zni o'qiydi va faqat u `val` ga teng bo'lsa, oqimni uxlatadi. Tekshiruv va uxlatish atomik: orada boshqa oqim so'zni o'zgartirib ulgurmaydi. Qiymat boshqacha bo'lsa chaqiruv darhol `EAGAIN` bilan qaytadi.
- `FUTEX_WAKE(uaddr, n)`: shu so'zda uxlayotgan oqimlardan ko'pi bilan `n` tasini uyg'otadi.

Kernel lock holatini bilmaydi: uni user space'dagi so'z saqlaydi. Kernel faqat "shu manzilda kimlar uxlayapti" ro'yxatini yuritadi (kutuvchilar manzil bo'yicha hash jadvalida turadi) va faqat uxlayotgan oqimlar bo'lgandagina mavjud bo'ladi. `FUTEX_WAIT_PRIVATE` va `FUTEX_WAKE_PRIVATE` variantlari so'z faqat shu jarayon ichida (oqimlar orasida) ishlatilishini bildiradi va tezroq: kernel manzilni jarayonning xotira xaritasi bilan bog'laydi. Jarayonlar orasida bo'lishilgan so'z (shared memory) uchun private bo'lmagan variant kerak.

### Uch holatli so'z

Futex bilan mutex yasashning eng oddiy yo'li ikki holat: `0` bo'sh, `1` band. Unlock so'zni `0` qiladi va har doim `FUTEX_WAKE` chaqiradi (kutuvchi bormi-yo'qmi bilmaydi). Bu to'g'ri, lekin har unlock system call: laboratoriyada ko'ramiz, 1000 lock uchun 1000 chaqiruv.

Yaxshiroq sxema (Drepper, "Futexes Are Tricky") uch holat ishlatadi:

| So'z | Ma'no |
|---|---|
| 0 | bo'sh |
| 1 | band, kutuvchi yo'q |
| 2 | band, kutuvchilar bo'lishi mumkin |

Lock: so'zni `0` dan `1` ga CAS qilishga urinadi. Muvaffaqiyatsiz bo'lsa so'zni `2` qiladi va `FUTEX_WAIT(so'z, 2)` chaqiradi. Unlock: so'zni `0` qiladi va eski qiymat `2` bo'lgandagina `FUTEX_WAKE` chaqiradi. Eski qiymat `1` bo'lsa, uyg'otadigan hech kim yo'q va kernel'ga chiqmaymiz. Uyg'ongan oqim lock'ni olayotganda so'zni `2` qiladi, chunki boshqa kutuvchilar bor-yo'qligini bilmaydi: shuning uchun ba'zan keraksiz wake bo'ladi, lekin yo'qolgan uyg'otish hech qachon bo'lmaydi.

## Chuqurroq: spin, sleep va lock holder preemption

### Kernel'dagi spinlock va mutex

Linux kernel ikkita asosiy oilaga ega (`locktypes`): **sleeping lock** (`mutex`, `rw_semaphore`, `semaphore`) faqat preemptible task kontekstida olinadi, va **spinning lock** (`spinlock_t`, `raw_spinlock_t`) ushlab turilganda preemption o'chiriladi. Spinlock'ni ushlab turgan kod uxlay olmaydi, shuning uchun u uxlamaydigan joyda (interrupt handler ichida) ishlatiladi va qisqa bo'lishi kerak. Mutex esa uzun critical section'larda yaxshi.

Kernel mutex'ining ichi (`mutex-design`) uch yo'ldan iborat: **fastpath** (`cmpxchg` bilan egalik o'rniga joriy task'ni yozish), **midpath** (optimistic spinning: lock egasi hozir boshqa yadroda ishlayotgan bo'lsa, kutuvchi uxlamasdan qisqa aylanadi, chunki ega tez bo'shatadi), **slowpath** (kutish ro'yxatiga qo'shilib uxlash). Ya'ni eng yaxshi lock'lar ham gibrid: avval qisqa spin, keyin uxlash. Userspace'da shu g'oya `PTHREAD_MUTEX_ADAPTIVE_NP` kabi variantlarda, va Java, Go'ning o'z runtime'larida uchraydi.

### Lock holder preemption

Spinlock'ning asosiy xavfi: lock egasi CPU'dan olinishi. Egasi ustida taymer uzilishi kelib, scheduler boshqa oqimga o'tadi. Endi lock band, ega CPU'da emas, kutuvchilar esa aylanib CPU'ni yoqib turadi va o'zlarining butun vaqt bo'lagini (time slice) bekorga sarflaydi. Yadrolar soni kam, oqimlar ko'p bo'lganda (konteynerda CPU limiti, oversubscription) bu hodisa tez-tez bo'ladi. Mutex'da kutuvchi uxlaydi va CPU egasiga qoladi. Pastda real o'lchov: 8 oqim va 2 yadro.

### Narx: nima qancha turadi

Bu mashinada o'lchandi (4 yadroli Xeon VM, bitta oqim): `pthread_mutex_lock` va `unlock` juftligi 13-14 ns, bitta atomik `test_and_set` spinlock 7 ns atrofida. FUTEX_WAIT bilan uxlab, boshqa oqim `FUTEX_WAKE` qilganda uyg'onishgacha: bir yadroda 660-680 ns, turli yadrolarda 10-15 mikrosekund (bo'sh yadroni uyg'otish va yadrolararo xabar kerak). Ya'ni uncontended lock 14 ns, contended lock hand-off 100 baravar qimmat. Shuning uchun lock'ni qisqa ushlash va raqobatni kamaytirish (lock'ni bo'lish, per-worker ma'lumot) asosiy tezlashtirish.

## Misol: laboratoriya va real o'lchovlar

### Laboratoriya: atomiksiz lock buziladi

"Test-and-set"ni load'ga keyin store'ga ajratsak (ikki qadam), ikki oqim ham lock'ni bo'sh deb ko'rib, ikkalasi kiradi. Haqiqiy atomik CAS esa bunga yo'l qo'ymaydi. Model har ikki oqim uchun lock'ni olishga ko'pi bilan ikki urinish beradi (cheksiz spin state space'ni portlatardi) va critical section ichida kimdir allaqachon borligini `inside` hisoblagichi bilan tekshiradi.

```os run
function* crit(t: any) {
  const k = yield t.add("inside", 1);          // kirishdan oldingi qiymat
  if (k > 0) yield t.store("violation", 1);    // kimdir allaqachon ichkarida
  yield t.add("inside", -1);
}
const broken = function* (t: any) {
  for (let a = 0; a < 2; a++) {
    const v = yield t.load("L");               // 1-qadam: tekshirish
    if (v === 0) { yield t.store("L", 1);      // 2-qadam: olish (atomik emas)
      yield* crit(t); yield t.store("L", 0); return "kirdi"; }
  }
  return "voz kechdi";
};
const good = function* (t: any) {
  for (let a = 0; a < 2; a++) {
    if (yield t.cas("L", 0, 1)) { yield* crit(t); yield t.store("L", 0); return "kirdi"; }
  }
  return "voz kechdi";
};
for (const [name, f] of [["load+store", broken], ["CAS", good]] as const) {
  const r = os.threads.explore({ shared: { L: 0, inside: 0, violation: 0 }, threads: [f, f] });
  const bad = r.outcomes.filter((o) => o.final.violation === 1).reduce((s, o) => s + o.count, 0);
  console.log(name.padEnd(11), "yo'llar:", String(r.runs).padStart(3), " mutual exclusion buzilgan yo'llar:", bad);
}
```

```text
load+store  yo'llar: 208  mutual exclusion buzilgan yo'llar: 120
CAS         yo'llar:  20  mutual exclusion buzilgan yo'llar: 0
```

`load+store` variantida 208 yo'ldan 120 tasida ikkala oqim ham `L == 0` ni ko'rib, ichkariga kirdi: mutual exclusion buzildi. CAS variantida (20 yo'l) tekshirish va yozish bitta bo'linmas qadam, buzilgan yo'l yo'q. Shuning uchun lock'ning asosi atomik read-modify-write (52-dars).

### Laboratoriya: ikki holatli futex so'zi hamma unlock'da system call qiladi

Quyida ikki holatli (0/1) futex mutex'ning modeli. `FUTEX_WAIT` va `FUTEX_WAKE` chaqiruvlarini sanaymiz. Birinchi stsenariy: bitta oqim 1000 marta lock va unlock qiladi. Ikkinchisi: raqobat (A ushlab turganda B keladi).

```os run
function naive(events: string[]) {
  let word = 0, owner: string | null = null, syscalls = 0;
  const waiters: string[] = [];
  for (const ev of events) {
    const [who, op] = ev.split(":");
    if (op === "lock") {
      if (word === 0) { word = 1; owner = who; }
      else { syscalls++; waiters.push(who); }          // FUTEX_WAIT
    } else {
      word = 0; owner = null;
      syscalls++;                                      // FUTEX_WAKE: kutuvchi bormi, bilmaymiz
      const next = waiters.shift();
      if (next) { word = 1; owner = next; }
    }
  }
  return syscalls;
}
const quick = Array.from({ length: 1000 }, () => ["A:lock", "A:unlock"]).flat();
console.log("1000 lock/unlock, raqobatsiz:", naive(quick), "ta system call");
console.log("A, B raqobati:", naive(["A:lock", "B:lock", "A:unlock", "B:unlock"]), "ta system call");
```

```text
1000 lock/unlock, raqobatsiz: 1000 ta system call
A, B raqobati: 3 ta system call
```

Raqobatsiz holatda ham har unlock `FUTEX_WAKE` chaqiradi: 1000 ta keraksiz system call. Uch holatli so'z (mashq) bu raqamni nolga tushiradi.

### Real: raqobatsiz mutex kernel'ga chiqmaydi

Real dasturda (`mx.c`: `pthread_mutex_lock/unlock` sikli) futex chaqiruvlarini sanaymiz. Birinchi holat: bitta oqim, 1 000 000 lock/unlock:

```bash
strace -f -c -e trace=futex ./mx 1 mutex 1000000
```

```text
% time     seconds  usecs/call     calls    errors syscall
------ ----------- ----------- --------- --------- ----------------
  0.00    0.000000           0         1           futex
------ ----------- ----------- --------- --------- ----------------
100.00    0.000000           0         1           total
```

Bir million lock uchun bitta futex chaqiruvi: u `pthread_join`ning oqim tugashini kutishi (`FUTEX_WAIT_BITSET`). Lock va unlock'ning o'zi kernel'ga chiqmadi. Endi to'rt oqim, har biri 200 000 lock (jami 800 000), raqobat bor:

```bash
strace -f -c -e trace=futex ./mx 4 mutex 200000
```

```text
% time     seconds  usecs/call     calls    errors syscall
------ ----------- ----------- --------- --------- ----------------
100.00    0.005694           9       571       218 futex
------ ----------- ----------- --------- --------- ----------------
100.00    0.005694           9       571       218 total
```

800 000 lock uchun 571 futex chaqiruvi, ya'ni lock'larning 99.9% idan ko'pi kernel'siz o'tdi (strace sekinlatgani sababli oqimlar tartibi o'zgaradi, aniq son har ishga tushirishda farq qiladi). 218 ta xato bu `EAGAIN`: kernel so'zni qayta o'qiganda lock allaqachon bo'shagan. Alohida qatorlarda WAIT va WAKE ko'rinadi:

```bash
strace -f -e trace=futex ./mx 4 mutex 200000 2>&1 | grep -E "FUTEX_WAIT_PRIVATE|FUTEX_WAKE_PRIVATE" | head -4
```

```text
[pid 13390] futex(0x555b16db4060, FUTEX_WAKE_PRIVATE, 1 <unfinished ...>
[pid 13389] futex(0x555b16db4060, FUTEX_WAIT_PRIVATE, 2, NULL) = -1 EAGAIN (Resource temporarily unavailable)
[pid 13389] futex(0x555b16db4060, FUTEX_WAKE_PRIVATE, 1) = 0
[pid 13390] futex(0x555b16db4060, FUTEX_WAKE_PRIVATE, 1 <unfinished ...>
```

Hamma chaqiruv bitta manzilga (`0x555b16db4060`, ya'ni mutex so'zining o'ziga) tushadi. `FUTEX_WAIT_PRIVATE, 2` ning `2` si: oqim so'z hali `2` (band, kutuvchi bor) bo'lsagina uxlashni so'raydi, va yuqoridagi uch holatli sxemaga mos. `= 0` bilan tugagan WAKE chaqiruvlar uyg'otilgan oqimlar sonini (bu yerda 0, chunki kutuvchi uxlab ulgurmagan) qaytaradi.

### Real: spinlock va mutex, 8 oqim 2 yadroda

Spinlock (`atomic_flag` bilan test-and-set, `pause` buyrug'i) va mutex bir xil ishni bajaradi: 8 oqim har biri 500 000 marta lock, counter++ va unlock. Dastur `taskset -c 0,1` bilan 2 yadroga bog'langan: oqimlar yadrolardan ko'p.

```bash
for i in 1 2 3; do taskset -c 0,1 ./mx 8 spin 500000; done
for i in 1 2 3; do taskset -c 0,1 ./mx 8 mutex 500000; done
```

```text
spin, 8 oqim, 500000 iteratsiya/oqim: counter=4000000, 758 ms (189.4 ns/lock)
spin, 8 oqim, 500000 iteratsiya/oqim: counter=4000000, 608 ms (152.0 ns/lock)
spin, 8 oqim, 500000 iteratsiya/oqim: counter=4000000, 202 ms (50.5 ns/lock)
mutex, 8 oqim, 500000 iteratsiya/oqim: counter=4000000, 68 ms (17.0 ns/lock)
mutex, 8 oqim, 500000 iteratsiya/oqim: counter=4000000, 54 ms (13.4 ns/lock)
mutex, 8 oqim, 500000 iteratsiya/oqim: counter=4000000, 64 ms (16.0 ns/lock)
```

Spinlock 202-758 ms, mutex 54-68 ms: farq 3-14 baravar va spinlock natijasi har ishga tushirishda keskin o'zgaradi. Sabab lock holder preemption. `perf stat` buni context switch va CPU vaqti bilan tasdiqlaydi (bu VM'da faqat software hodisalar bor):

```bash
perf stat -e context-switches,task-clock taskset -c 0,1 ./mx 8 spin 500000 2>&1 | grep -E "context|task-clock"
perf stat -e context-switches,task-clock taskset -c 0,1 ./mx 8 mutex 500000 2>&1 | grep -E "context|task-clock"
```

```text
               125      context-switches                 #  323.686 /sec                      
            386.18 msec task-clock                       #    1.496 CPUs utilized             
              5607      context-switches                 #   38.717 K/sec                     
            144.82 msec task-clock                       #    1.504 CPUs utilized             
```

Mutex'da 5607 context switch bor (kutuvchilar uxlaydi), spinlock'da 125 ta. Lekin mutex 2.7 baravar kam CPU vaqti sarfladi (144.82 ms ga qarshi 386.18 ms): spinlock'ning sarflagan vaqtining katta qismi bo'sh aylanish. Context switch ko'p bo'lgani yomon degani emas: bu yerda u foydali ish.

### Real: uyg'otish narxi

Ikki oqim `FUTEX_WAIT` va `FUTEX_WAKE` bilan navbat bilan o'ynaydi (ping-pong, 200 000 raund). Har uyg'otish:

```bash
for i in 1 2 3; do ./pp 0 1; ./pp 0 0; done
```

```text
cpu 0 <-> cpu 1: har uyg'otish 9959 ns
cpu 0 <-> cpu 0: har uyg'otish 676 ns
cpu 0 <-> cpu 1: har uyg'otish 11363 ns
cpu 0 <-> cpu 0: har uyg'otish 660 ns
cpu 0 <-> cpu 1: har uyg'otish 15480 ns
cpu 0 <-> cpu 0: har uyg'otish 665 ns
```

Turli yadrolarda 10-15 mikrosekund, bitta yadroda 660-680 ns. Bu raqamlar VM'ga xos (bo'sh vCPU'ni uyg'otish hypervisor orqali o'tadi), bare-metal'da pastroq bo'lishi mumkin, lekin tartibi shunday: uncontended 14 ns, contended uyg'otish mikrosekundlar.

### Laboratoriya: qachon spin, qachon sleep

Qaror oddiy hisob: kutish vaqti `h` uyg'otish narxi `W` dan ancha kichik bo'lsa spin arzon (CPU `h` qadar yonadi), katta bo'lsa uxlash arzon. Adaptive strategiya `W` gacha spin qiladi va undan keyin uxlaydi: eng yomon holatda optimaldan ikki baravar qimmat (competitive spinning). Pastda `W` = 10 mikrosekund (yuqoridagi o'lchovning pastki chegarasi) uchun jadval; narxlar CPU vaqtida (nanosekund), uyg'onish kechikishi `W` ga teng deb olingan.

```os run
const W = 10_000;                               // uyg'otish narxi, ns (yuqoridagi o'lchovdan)
const rows = [50, 500, 5_000, 10_000, 50_000, 500_000].map((h) => {
  const spin = h;                               // faqat kutish vaqti qadar CPU yonadi
  const sleep = W;                              // uxlab, uyg'otish narxini to'laymiz
  const adaptive = h <= W ? h : W + W;          // W gacha spin, keyin uxlash
  const best = Math.min(spin, sleep);
  return {
    "kutish h, ns": h, spin, sleep, adaptive,
    "yaxshisi": spin <= sleep ? "spin" : "sleep",
    "adaptive / optimal": (adaptive / best).toFixed(1),
  };
});
os.table(rows);
```

```text
 kutish h, ns | spin   | sleep | adaptive | yaxshisi | adaptive / optimal
--------------+--------+-------+----------+----------+--------------------
 50           | 50     | 10000 | 50       | spin     | 1.0
 500          | 500    | 10000 | 500      | spin     | 1.0
 5000         | 5000   | 10000 | 5000     | spin     | 1.0
 10000        | 10000  | 10000 | 10000    | spin     | 1.0
 50000        | 50000  | 10000 | 20000    | sleep    | 2.0
 500000       | 500000 | 10000 | 20000    | sleep    | 2.0
```

`h` qisqa bo'lsa (50 ns), spin 200 baravar arzon. `h` uzoq bo'lsa (500 000 ns), uxlash 50 baravar arzon (spin 500 mikrosekund CPU yoqadi). Adaptive strategiya hech qachon optimaldan 2 baravardan ortiq yomon emas: shuning uchun Linux kernel mutex'i va ko'p runtime'lar shu yo'lni tanlagan. Bu soddalashtirilgan model: uyg'onish paytidagi cache va scheduler ta'sirlarini hisobga olmaydi.

### Node.js: Atomics bilan o'z lock'ingiz

Node.js'da mutex obyekti yo'q, chunki bitta event loop ichida kod bir-birini bo'lmaydi. Worker'lar `SharedArrayBuffer` ustida ishlasa, uch holatli futex so'zini `Atomics.compareExchange` va `Atomics.wait/notify` bilan yozish mumkin (Drepper sxemasi):

```ts
function lock(v: Int32Array) {
  let c = Atomics.compareExchange(v, 0, 0, 1);
  if (c !== 0) {
    do {
      if (c === 2 || Atomics.compareExchange(v, 0, 1, 2) !== 0) Atomics.wait(v, 0, 2);
    } while ((c = Atomics.compareExchange(v, 0, 0, 2)) !== 0);
  }
}
function unlock(v: Int32Array) {
  if (Atomics.sub(v, 0, 1) !== 1) { Atomics.store(v, 0, 0); Atomics.notify(v, 0, 1); }
}
```

Shu lock bilan 4 worker, har biri 200 000 marta `v[1]++` qildi:

```text
lock holati: 0  hisoblagich: 800000  kutilgan: 800000  ms: 76
lock holati: 0  hisoblagich: 800000  kutilgan: 800000  ms: 68
lock holati: 0  hisoblagich: 800000  kutilgan: 800000  ms: 81
```

Hisoblagich aniq, lock holati oxirida `0`. `Atomics.wait(v, 0, 2)` aynan futex'ning "so'z 2 bo'lsa uxla" amali. Lekin amalda bu kod kamdan-kam kerak: katta ish uchun `worker_threads` orasida xabar almashish yoki ma'lumotni bo'lishmaslik oddiyroq.

### Mashq: uch holatli futex so'zi

`countSyscalls` funksiyasini to'ldiring: glibc'dagi kabi uch holatli so'z ustida lock/unlock hodisalarini bajarib, `FUTEX_WAIT` va `FUTEX_WAKE` chaqiruvlarini sanang.

```os run
type Result = { syscalls: number; word: number };

function countSyscalls(events: string[]): Result {
  let word = 0;              // 0 bo'sh, 1 qulflangan, 2 qulflangan va kutuvchilar bor
  let owner: string | null = null;
  const waiters: string[] = [];
  let syscalls = 0;
  for (const ev of events) {
    const [who, op] = ev.split(":");
    if (op === "lock") {
      if (word === 0) { word = 1; owner = who; }
      // TODO: aks holda word = 2, FUTEX_WAIT, navbatga qo'shish
    } else {
      // TODO: unlock: word 1 bo'lsa 0 ga; 2 bo'lsa FUTEX_WAKE va navbatdagi kutuvchiga o'tkazish
      word = 0; owner = null;
    }
  }
  return { syscalls, word };
}

const quick = Array.from({ length: 1000 }, () => ["A:lock", "A:unlock"]).flat();
console.log(countSyscalls(quick));
console.log(countSyscalls(["A:lock", "B:lock", "A:unlock", "B:unlock"]));
```

```os test
const r1 = countSyscalls(Array.from({ length: 500 }, () => ["X:lock", "X:unlock"]).flat());
check("raqobatsiz: system call yo'q", () => r1.syscalls === 0 && r1.word === 0);
const r2 = countSyscalls(["A:lock", "B:lock", "A:unlock", "B:unlock"]);
check("A va B: wait, wake, wake = 3", () => r2.syscalls === 3);
check("A va B tugagach so'z 0", () => r2.word === 0);
const r3 = countSyscalls(["A:lock", "B:lock", "C:lock", "A:unlock", "B:unlock", "C:unlock"]);
check("A, B, C: 5 ta system call", () => r3.syscalls === 5 && r3.word === 0);
check("kutuvchi yo'q holatda unlock chaqiruv qo'shmaydi", () => countSyscalls(["P:lock", "P:unlock", "Q:lock", "Q:unlock"]).syscalls === 0);
```

## Qachon qo'llamaslik kerak

**Spinlock.** User space'da oddiy spinlock deyarli doim noto'g'ri tanlov. Oqimlar yadrolardan ko'p bo'lsa, konteynerda CPU limiti bo'lsa (CPU throttling, 35-dars), yoki critical section qisqa deb kafolat berib bo'lmasa, lock holder preemption butun natijani buzadi (yuqorida 3-14 baravar). Spinlock faqat oqim soni yadrolardan oshmasligi aniq, preemption nazorat qilinadigan, va critical section nanosekundlar bo'lgan joyda (yoki kernel'da, preemption o'chirilgan joyda) o'rinli. Aksariyat hollarda `pthread_mutex` yetadi (oddiy mutex kutganda uxlaydi; kerak bo'lsa `PTHREAD_MUTEX_ADAPTIVE_NP` turi uxlashdan oldin qisqa spin qiladi).

**Mutex'ni mikro-qisqa narsalar uchun.** Bitta hisoblagich uchun mutex ortiqcha: atomic (52-dars) bitta buyruq. Aksincha, bir nechta o'zgaruvchining umumiy invarianti uchun atomic yetmaydi, mutex kerak.

**Lock'ni uzoq ushlash.** I/O, tarmoq chaqiruvi yoki `fsync` paytida lock'ni ushlab turmang: boshqa oqimlar hamma shu vaqt kutadi. Ma'lumotni lock ostida nusxalab, lock'siz ishlang.

**"Lock-free tez" degan fikr.** Lock-free algoritm bloklanmaydi, lekin umumiy o'zgaruvchiga bir necha yadro yozsa, cache line ping-pong (52-dars) hamon bor. Tezlik ko'pincha lock'ni yo'qotishdan emas, raqobatni yo'qotishdan keladi.

**Futex'ni o'zingiz yozish.** `futex` syscall'ni to'g'ridan-to'g'ri chaqirish xatoga juda moyil (yo'qolgan wake, spurious wakeup, memory ordering). glibc va libc++ mutex'lari buni to'g'ri qiladi. Faqat o'z sinxronizatsiya primitivingizni yaratayotgan bo'lsangiz va nima qilayotganingizni bilsangiz.

## Production'da

- Lock raqobatini ko'rish: `pidstat -w -p <pid> 1` da `cswch/s` (ixtiyoriy, kutish tufayli) va `nvcswch/s` (majburiy preemption). `strace -c -f -p <pid>` da `futex` qatori eng yuqorida bo'lsa va `-w` bilan vaqti katta bo'lsa, lock raqobati bor.
- `perf trace -s` yoki `strace -f -T -e trace=futex` uzoq `FUTEX_WAIT`larni ko'rsatadi: kim qancha kutdi. Bare-metal'da `perf lock record` va `perf lock report` (kernel lock'lar uchun) mavjud, user space uchun profilerlar (Go'da mutex profile, Java'da JFR) qaysi lock kutilganini aytadi.
- Konteynerda CPU limiti oqimlar sonidan kam bo'lsa (masalan `cpu.max` 2 yadro va 8 worker), oqim sonini limitga moslang; aks holda lock holder preemption va throttling ikkalasi ham chiqadi.
- Critical section'ni qisqartiring: nusxalab, lock'dan keyin ishlang. Bitta global lock o'rniga bo'laklarga bo'lish (sharding, har kalit bo'yicha lock) raqobatni kamaytiradi.
- `/proc/<pid>/stack` yoki `/proc/<pid>/wchan` qotib qolgan oqim `futex_wait_queue` ichida ekanini ko'rsatadi: bu mutex yoki condvar kutish belgisi (deadlock bo'lsa 55-dars).

## Xulosa

- Futex - 32 bitli oddiy so'z va ikki amal: `FUTEX_WAIT` (so'z kutilgan qiymatda bo'lsagina atomik uxla) va `FUTEX_WAKE`. Lock holati user space'da, kernel faqat kutuvchilarni boshqaradi.
- Uch holatli so'z (0, 1, 2) tufayli raqobatsiz lock va unlock kernel'ga chiqmaydi: 1 000 000 lock'da bitta futex chaqiruvi (u ham `join`ning), 800 000 raqobatli lock'da 571.
- Spinlock kutganda CPU yoqadi. Oqimlar yadrolardan ko'p bo'lsa, lock holder preemption tufayli u mutex'dan 3-14 baravar sekin chiqdi (8 oqim, 2 yadro).
- Uyg'otish narxi mikrosekundlarda (bu VM'da 10-15 mikrosekund, bitta yadroda 660-680 ns), raqobatsiz lock esa 14 ns. Shuning uchun yaxshi lock'lar gibrid: avval qisqa spin, keyin uxlash.
- Tekshirish va olish bitta atomik amal bo'lishi shart: load keyin store bilan yasalgan lock mutual exclusion'ni buzadi.
- Amaliy qoida: mutex ishlating, critical section'ni qisqa tuting, raqobatni lock'ni bo'lish bilan kamaytiring.
