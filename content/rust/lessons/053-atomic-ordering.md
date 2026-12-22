---
n: 53
slug: atomic-ordering
title: "Atomic'lar va memory ordering: Relaxed, Acquire/Release, SeqCst"
summary: "Atomic tiplar (AtomicUsize, AtomicBool), load/store/fetch_add/compare_exchange, nega har amal Ordering talab qilishi, happens-before munosabati, Relaxed, Acquire/Release va SeqCst farqi, ma'lumotni e'lon qilish (publish) namunasi va qachon Mutex yaxshiroq ekanligi."
duration: 55
sources:
  - id: atomics-book
    note: "2-bob (Atomics): load/store, fetch-and-modify, compare-and-exchange, fetch_update; 3-bob (Memory Ordering): reordering, happens-before, Relaxed, Release va Acquire, SeqCst"
  - id: rust-std
    note: "std::sync::atomic modul hujjati: C++20 modeliga mosligi, Ordering variantlari, load/store/compare_exchange'ning panic qoidalari, try_update va update (Rust 1.95)"
  - id: rust-nomicon
    note: "Atomics bo'limi: atomic'lar va Rust xotira modeli haqida umumiy tushuncha"
quiz:
  - q: "Nega `let v = c.load(Ordering::SeqCst); c.store(v + 1, Ordering::SeqCst);` hisoblagichni xavfsiz oshirmaydi?"
    options:
      - "SeqCst ham yetarli emas, buning uchun undan kuchliroq ordering kerak"
      - "load va store orasiga boshqa thread kirsa, yangilanish yo'qoladi"
      - "AtomicUsize'dan o'qilgan qiymatga `+ 1` qo'shish qo'llab-quvvatlanmaydi"
      - "Rust bitta atomic'ga ketma-ket load va store yozishni kompilyatsiya qilmaydi"
    answer: 1
    explain: "Har bir atomic amal alohida bo'linmas, lekin ketma-ket ikki amal birgalikda bo'linmas emas. Ikki thread bir xil qiymatni o'qib, ikkalasi ham v+1 yozishi mumkin va bir oshirish yo'qoladi. Bu data race emas (UB yo'q), balki mantiqiy race condition. Ordering kuchi buni tuzatmaydi: bitta bo'linmas fetch_add yoki compare_exchange kerak."
  - q: "Quyidagi umumiy ID generatori uchun qaysi ordering yetarli? `static NEXT: AtomicU64 = ...; fn id() -> u64 { NEXT.fetch_add(1, ???) }` Boshqa ma'lumot ID bilan birga ulashilmaydi."
    options:
      - "Relaxed: bu yerda atomiklikning o'zi yetarli"
      - "Release: ID'lar takrorlanmasligi uchun shart"
      - "Consume: ID qiymatga bog'liqlikni saqlab beradi"
      - "SeqCst: undan zaifida ID takrorlanishi mumkin"
    answer: 0
    explain: "Relaxed har bir fetch_add bo'linmasligini va hamma thread'lar shu o'zgaruvchining bir xil modifikatsiya tartibini ko'rishini kafolatlaydi, noyob ID'lar uchun shu yetadi: boshqa xotirani tartiblash shart emas. Release noyoblik uchun hech narsa qo'shmaydi (u boshqa ma'lumotni e'lon qilish uchun). Consume Rust'da mavjud emas. SeqCst ishlaydi, lekin ortiqcha."
  - q: "Producer `DATA.store(42, Relaxed); READY.store(true, Release);` bajaradi. Consumer `while !READY.load(Acquire) {}; DATA.load(Relaxed)`. Consumer nima ko'radi va nega?"
    options:
      - "0 yoki 42: DATA amallari Relaxed bo'lgani uchun tartib kafolatlanmaydi"
      - "42: Release'dan oldingi yozuvlar Acquire'dan so'ng ko'rinadi (happens-before)"
      - "Kompilyatsiya xatosi: ikki xil ordering'ni aralashtirib bo'lmaydi"
      - "42 faqat READY SeqCst bo'lsa, Release/Acquire bilan 0 ham chiqishi mumkin"
    answer: 1
    explain: "Release/Acquire juftligi happens-before hosil qiladi: Acquire load true'ni ko'rsa, store'dan oldingi barcha yozuvlar ko'rinadi, shu jumladan Relaxed DATA. Ordering'lar aralashtirilishi mumkin va kerak. SeqCst shart emas."
  - q: "`counter.load(Ordering::Release)` yozsangiz nima bo'ladi?"
    options:
      - "Bu eng kuchli ordering hisoblanadi, shuning uchun load xatosiz ishlayveradi"
      - "Compiler load uchun Release'ni jimgina Acquire'ga almashtirib qo'yadi"
      - "`invalid_atomic_ordering` lint kompilyatsiyani xato bilan to'xtatadi"
      - "Hech narsa bo'lmaydi: load uchun ordering argumenti e'tiborsiz qoladi"
    answer: 2
    explain: "Load uchun faqat Relaxed, Acquire, SeqCst; store uchun Relaxed, Release, SeqCst; RMW uchun hammasi. Noto'g'ri variant hujjatda panic bilan belgilangan va literal bo'lsa deny-by-default invalid_atomic_ordering lint xato beradi: 'atomic loads cannot have Release or AcqRel ordering'. Ordering o'zgaruvchi orqali berilsa, runtime'da panic bo'lishi mumkin."
  - q: "Qaysi holatda `compare_exchange` tsikli (yoki try_update) `fetch_add` o'rniga zarur?"
    options:
      - "Qiymatni 1 ga oshirish kerak bo'lib, uni ko'p thread bir vaqtda bajarganda"
      - "Hisoblagich AtomicUsize bo'lganda, chunki unda `fetch_add` mavjud emas"
      - "Yangi qiymat eskisiga qarab, chegara kabi shart bilan hisoblanganda kerak bo'ladi"
      - "Bunday holat yo'q: `fetch_add` har qanday yangilanishni ifodalay oladi"
    answer: 2
    explain: "compare_exchange 'agar hozir X bo'lsa Y qilib qo'y' amalini bo'linmas bajaradi: o'qigan qiymat bo'yicha ixtiyoriy hisob qilib, faqat o'zgarmagan bo'lsa yozasiz, o'zgargan bo'lsa qayta urinasiz. Chegarali hisoblagich, bir martalik da'vo va holat mashinalari shunday quriladi. Oddiy oshirish uchun fetch_add soddaroq va tezroq."
  - q: "Servisda har so'rovda ikkita maydon (so'rovlar soni va oxirgi xato matni) birgalikda yangilanishi kerak. Qaysi yondashuv to'g'ri?"
    options:
      - "AtomicU64 va AtomicPtr, ikkalasi Relaxed: bitta funksiyada yozilsa yetadi"
      - "Ikkita atomic, ikkalasi SeqCst: shunda ikkala maydon birga yangilanadi"
      - "Atomic ham, Mutex ham yaramaydi: matnni thread'lar orasida ulashib bo'lmaydi"
      - "Mutex<Stats>: ikkala maydon bitta lock ostida birga, izchil yangilanadi"
    answer: 3
    explain: "Har bir atomic o'zi bo'linmas, lekin ikki atomic birgalikda emas: reader soni yangilangan, matn eski holatni ko'rishi mumkin, SeqCst ham buni o'zgartirmaydi. Bir nechta maydon bog'liq bo'lsa Mutex (yoki RwLock) bilan himoyalang. Atomic'lar yakka qiymatlar (hisoblagich, bayroq) uchun."
task:
  title: "Atomic bilan cheklangan resurs hisoblagichi"
  prompt: |
    Servis bir vaqtda ko'pi bilan `max` ta og'ir so'rovni qabul qiladi. Starter `Permits` tipi Mutex bilan ishlaydi. Uni `AtomicUsize` bilan qayta yozing: lock'siz, `&self` metodlari bilan.

    `try_acquire(&self) -> bool` agar band slotlar `max`dan kam bo'lsa slotni band qilib `true` qaytarsin, aks holda hech narsani o'zgartirmasdan `false`. `release(&self)` bitta slotni bo'shatsin (agar band slot yo'q bo'lsa hech narsa qilmasin, qiymat 0 dan pastga tushmasin). `in_use(&self) -> usize` joriy bandlarni qaytarsin. `load` va `store` ketma-ketligini ishlatmang: tekshiruv va o'zgartirish bitta bo'linmas amalda bo'lishi kerak (`compare_exchange` yoki `try_update`). Ordering'larni tanlang va solutionNotes'dagi tushuntirishni o'qing.
  lang: rust
  starter: |
    use std::sync::Mutex;

    pub struct Permits {
        max: usize,
        used: Mutex<usize>,
    }

    impl Permits {
        pub fn new(max: usize) -> Self {
            Permits {
                max,
                used: Mutex::new(0),
            }
        }

        pub fn try_acquire(&self) -> bool {
            let mut used = self.used.lock().unwrap();
            if *used < self.max {
                *used += 1;
                true
            } else {
                false
            }
        }

        pub fn release(&self) {
            let mut used = self.used.lock().unwrap();
            *used = used.saturating_sub(1);
        }

        pub fn in_use(&self) -> usize {
            *self.used.lock().unwrap()
        }
    }

    fn main() {
        let p = Permits::new(2);
        println!(
            "{} {} {}",
            p.try_acquire(),
            p.try_acquire(),
            p.try_acquire()
        );
        p.release();
        println!("{}", p.in_use());
    }

    #[cfg(test)]
    mod tests {
        use super::*;
        use std::thread;

        #[test]
        fn never_exceeds_max() {
            let p = Permits::new(5);
            let granted: usize = thread::scope(|s| {
                let hs: Vec<_> = (0..16)
                    .map(|_| s.spawn(|| p.try_acquire() as usize))
                    .collect();
                hs.into_iter().map(|h| h.join().unwrap()).sum()
            });
            assert_eq!(granted, 5);
            assert_eq!(p.in_use(), 5);
        }

        #[test]
        fn release_does_not_underflow() {
            let p = Permits::new(1);
            p.release();
            assert_eq!(p.in_use(), 0);
            assert!(p.try_acquire());
            p.release();
            p.release();
            assert_eq!(p.in_use(), 0);
        }
    }
  solution: |
    use std::sync::atomic::{AtomicUsize, Ordering};

    pub struct Permits {
        max: usize,
        used: AtomicUsize,
    }

    impl Permits {
        pub fn new(max: usize) -> Self {
            Permits {
                max,
                used: AtomicUsize::new(0),
            }
        }

        pub fn try_acquire(&self) -> bool {
            self.used
                .try_update(Ordering::AcqRel, Ordering::Relaxed, |n| {
                    if n < self.max { Some(n + 1) } else { None }
                })
                .is_ok()
        }

        pub fn release(&self) {
            let _ = self
                .used
                .try_update(Ordering::AcqRel, Ordering::Relaxed, |n| n.checked_sub(1));
        }

        pub fn in_use(&self) -> usize {
            self.used.load(Ordering::Relaxed)
        }
    }

    fn main() {
        let p = Permits::new(2);
        println!(
            "{} {} {}",
            p.try_acquire(),
            p.try_acquire(),
            p.try_acquire()
        );
        p.release();
        println!("{}", p.in_use());
    }

    #[cfg(test)]
    mod tests {
        use super::*;
        use std::thread;

        #[test]
        fn never_exceeds_max() {
            let p = Permits::new(5);
            let granted: usize = thread::scope(|s| {
                let hs: Vec<_> = (0..16)
                    .map(|_| s.spawn(|| p.try_acquire() as usize))
                    .collect();
                hs.into_iter().map(|h| h.join().unwrap()).sum()
            });
            assert_eq!(granted, 5);
            assert_eq!(p.in_use(), 5);
        }

        #[test]
        fn release_does_not_underflow() {
            let p = Permits::new(1);
            p.release();
            assert_eq!(p.in_use(), 0);
            assert!(p.try_acquire());
            p.release();
            p.release();
            assert_eq!(p.in_use(), 0);
        }
    }
  solutionNotes: |
    - `try_update` (Rust 1.95 dan; eski nomi `fetch_update` deprecated) `compare_exchange_weak` tsiklini o'zi yozadi: qiymatni o'qiydi, closure bilan yangisini hisoblaydi va faqat o'zgarmagan bo'lsa yozadi. Closure `None` qaytarsa yozuv bo'lmaydi va `Err(joriy qiymat)` qaytadi: shunday `max` hech qachon oshmaydi, `load` + `store` bilan esa oshib ketardi.
    - `release` `checked_sub(1)` bilan 0 dan pastga tushmaydi: `None` yozuvni bekor qiladi, `let _ =` natijani ataylab e'tiborsiz qoldiradi.
    - Ordering: slot olish va qaytarish "kritik bo'lim" chegarasini belgilaydi, shuning uchun muvaffaqiyatli yozuvga `AcqRel` berildi (olish Acquire, qaytarish Release g'oyasi). Muvaffaqiyatsiz o'qishga `Relaxed` yetadi. Bu hisoblagich boshqa ma'lumotni e'lon qilmasa, hammasi `Relaxed` bo'lsa ham to'g'ri bo'lardi.
    - `in_use` faqat ma'lumot beruvchi qiymat: `Relaxed` load yetarli. U keyingi `try_acquire` natijasini kafolatlamaydi (o'qish bilan keyingi amal orasida holat o'zgarishi mumkin).
    - Test 16 thread'dan 5 ta ruxsatni so'raydi: aynan 5 ta `true` bo'lishi bo'linmas tekshiruvning isboti.
  checklist:
    - "Mutex yo'q: `AtomicUsize` ishlatilgan va metodlar `&self` oladi"
    - "`try_acquire` tekshiruv va oshirishni bitta bo'linmas amalda bajaradi (`try_update` yoki `compare_exchange`)"
    - "Parallel chaqiruvlarda band slotlar `max`dan hech qachon oshmaydi"
    - "`release` qiymatni 0 dan pastga tushirmaydi"
    - "Tanlangan ordering'lar tushuntirilgan, `SeqCst` ortiqcha ishlatilmagan"
---

## Muammo

51-darsda umumiy hisoblagichni `Arc<Mutex<u64>>` bilan qurdik. Bu to'g'ri, lekin bitta sonni oshirish uchun lock olish, kutish va qaytarish og'ir. Servisda bunday qiymatlar ko'p: yuborilgan so'rovlar soni, keyingi ID, "to'xtat" bayrog'i, ulanish chegarasi. Mutex bu yerda ortiqcha: ichida hech qanday murakkab ma'lumot yo'q, faqat bitta son yoki bitta `bool`.

Protsessor bunday holat uchun maxsus buyruqlarga ega: bo'linmas (atomic) o'qish, yozish va "o'qib o'zgartirib yozish". Rust ularni `std::sync::atomic` modulida beradi. Lekin bu yerda ikkinchi, ancha nozik mavzu bor: **xotira tartibi (memory ordering)**. Zamonaviy protsessor va compiler tezlik uchun buyruqlar tartibini o'zgartiradi, va bitta thread'da bu sezilmaydi. Boshqa thread'dan qaraganda esa yozuvlar boshqa tartibda ko'rinishi mumkin. Har atomic amal shu sababli `Ordering` argumentini oladi: u "bu amal atrofida qanday tartib kafolatlansin" degan savolga javob.

Node.js dasturchi uchun bu yangi: JavaScript'da `Atomics` faqat `SharedArrayBuffer` bilan ishlaydi. C++ dasturchi uchun `std::atomic` va `memory_order` tanish. Muhimi: std hujjati aytganidek, Rust atomic'lari C++20 atomic'lari bilan bir xil qoidalarga amal qiladi. Bu dars atomic amallarni, asosiy ordering'larni (Relaxed, Acquire, Release, SeqCst, va ikkalasini birlashtiruvchi AcqRel) va ularni tanlashni o'rgatadi. Mavzu qiyin; Mara Bos kitobining 3-bobi to'liq tushuntiradi, biz uning asosiy g'oyalarini amaliy misollar bilan olamiz.

## Asosiy g'oya

### Atomic tiplar va amallar

`std::sync::atomic` modulida butun sonlar uchun `AtomicU8` dan `AtomicU64`, `AtomicUsize`, `AtomicI*`, shuningdek `AtomicBool` va `AtomicPtr<T>` bor. Ularning hammasi `&self` oladi: ichki o'zgaruvchanlik (46-dars), shuning uchun umumiy reference orqali (`static` yoki `Arc` ichida) o'zgartirish mumkin. Atomic'lar `Send + Sync` (50-dars).

Asosiy amallar:

- `load(order)` va `store(v, order)`: bo'linmas o'qish va yozish.
- `swap(v, order)`: yangi qiymatni yozib, eskisini qaytaradi.
- `fetch_add`, `fetch_sub`, `fetch_max`, `fetch_min`, `fetch_and`, `fetch_or` va boshqalar: bo'linmas "o'qi-o'zgartir-yoz", eski qiymatni qaytaradi.
- `compare_exchange(kutilgan, yangi, success_order, failure_order)`: "agar hozirgi qiymat `kutilgan` bo'lsa, `yangi` yoz". `Result<eski, eski>` qaytaradi: `Ok` bo'lsa almashtirildi, `Err(joriy)` bo'lsa qiymat boshqacha edi va tegilmadi. `compare_exchange_weak` ba'zi platformalarda tezroq, lekin qiymat mos bo'lsa ham ba'zan `Err` qaytarishi mumkin (spurious failure), shuning uchun tsiklda ishlatiladi.
- `try_update(set_order, fetch_order, f)` (Rust 1.95 dan barqaror): `compare_exchange_weak` tsiklini sizning o'rningizga yozadi. Closure `Some(yangi)` qaytarsa, yozishga urinadi; `None` qaytarsa to'xtaydi va `Err` qaytaradi. Eski nomi `fetch_update` Rust 1.99 dan deprecated va `try_update`ga o'zgartirilgan. `update` (ham 1.95 dan) closure doim yangi qiymat qaytaradigan sodda variant.

### Nega fetch_add kerak, load + store yetmaydi

Eng ko'p uchraydigan xato: ikki amalni birlashtirish.

```rust
use std::sync::atomic::{AtomicUsize, Ordering};
use std::thread;

fn main() {
    let counter = AtomicUsize::new(0);
    thread::scope(|s| {
        for _ in 0..4 {
            s.spawn(|| {
                for _ in 0..1000 {
                    // XATO: load va store alohida atomic amallar, orasida boshqa thread yozishi mumkin.
                    let v = counter.load(Ordering::SeqCst);
                    counter.store(v + 1, Ordering::SeqCst);
                }
            });
        }
    });
    println!("{}", counter.load(Ordering::SeqCst) <= 4000);
}
```

Har bir `load` va `store` alohida bo'linmas, lekin ular orasida boshqa thread yozishi mumkin. Ikki thread bir xil qiymatni o'qib, ikkalasi ham `v + 1` yozsa, bitta oshirish yo'qoladi. Natija 4000 dan kam chiqishi mumkin (chop etilgan `true` faqat yuqori chegarani tekshiradi). Bu data race emas, undefined behavior yo'q: bu mantiqiy race condition, va uni hech qanday ordering tuzatmaydi (SeqCst ham). To'g'ri yo'l: `counter.fetch_add(1, ...)`, ya'ni butun "o'qi-hisobla-yoz" bitta bo'linmas amal.

Oddiy `static mut` o'rniga atomic ishlatish sababi ham shu: `static mut` ga yozish unsafe va thread'lar orasida UB:

```rust
static mut STARTED: u32 = 0;

fn main() {
    STARTED += 1;
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0133]: use of mutable static is unsafe and requires unsafe block
 --> a1.rs:4:5
  |
4 |     STARTED += 1;
  |     ^^^^^^^ use of mutable static
  |
  = note: mutable statics can be mutated by multiple threads: aliasing violations or data races will cause undefined behavior
```

`static COUNTER: AtomicU32 = AtomicU32::new(0)` esa safe va thread'lar orasida to'g'ri.

## Chuqurroq: memory ordering

### Nega tartib muammo

Kitobning 3-bobi sababni shunday ochadi: protsessor va compiler dastur xatti-harakatini o'zgartirmasa, buyruqlarni boshqa tartibda bajarishi yoki qayta yozishi mumkin. Bitta thread ichida bu sezilmaydi, lekin boshqa thread'ning nuqtai nazaridan sezilishi mumkin. Rust (C++20 kabi) buni abstrakt xotira modeli bilan hal qiladi. Model protsessor keshlari yoki buyruqlar haqida gapirmaydi, faqat bitta tushunchani belgilaydi: **happens-before**, ya'ni "bu amal ta'siri ikkinchisiga ko'rinishi kafolatlangan" holatlar. Qolgan hamma narsa belgilanmagan.

Asosiy qoidalar kitobdan: bir thread ichidagi hamma narsa dastur tartibida happens-before. Thread'lar orasida happens-before faqat bir necha holatda bo'ladi: thread yaratish (spawn) va kutish (join), mutex'ni unlock va lock qilish (shuning uchun Mutex ichidagi ma'lumot xavfsiz), va atomic amallar orqali. Ordering'lar atomic amallar orqali qanday happens-before hosil bo'lishini belgilaydi.

### Relaxed: faqat atomiklik

`Ordering::Relaxed` happens-before hosil qilmaydi. U faqat ikki narsani kafolatlaydi: amalning o'zi bo'linmas, va **bitta** atomic o'zgaruvchining hamma o'zgartirishlari uchun hamma thread'lar bir xil tartibni (total modification order) ko'radi. Boshqa o'zgaruvchilar bilan tartib kafolatlanmaydi.

Qachon yetarli: hisoblagichlar, statistika, noyob ID generatori, "to'xtat" bayrog'i (agar bayroq bilan birga hech qanday ma'lumot ulashilmasa). Quyidagi misol 4 thread'dan 4000 ta noyob ID oladi va qayta ishlangan nuqtalarni sanaydi. Barcha amallar `Relaxed`:

```rust run
use std::sync::atomic::{AtomicU64, AtomicUsize, Ordering};
use std::thread;

static NEXT_REQUEST_ID: AtomicU64 = AtomicU64::new(1);

fn next_id() -> u64 {
    NEXT_REQUEST_ID.fetch_add(1, Ordering::Relaxed)
}

fn main() {
    let processed = AtomicUsize::new(0);

    let mut ids = thread::scope(|s| {
        let handles: Vec<_> = (0..4)
            .map(|_| {
                s.spawn(|| {
                    let mut mine = Vec::new();
                    for _ in 0..1000 {
                        mine.push(next_id());
                        processed.fetch_add(1, Ordering::Relaxed);
                    }
                    mine
                })
            })
            .collect();
        handles
            .into_iter()
            .flat_map(|h| h.join().unwrap())
            .collect::<Vec<u64>>()
    });

    ids.sort();
    ids.dedup();
    println!("qayta ishlangan: {}", processed.load(Ordering::Relaxed));
    println!("noyob id'lar: {}", ids.len());
    println!("birinchi {}, oxirgi {}", ids[0], ids[ids.len() - 1]);
}
```

```text
qayta ishlangan: 4000
noyob id'lar: 4000
birinchi 1, oxirgi 4000
```

Natija har safar bir xil: `fetch_add` bo'linmas bo'lgani uchun hech qaysi ikki thread bir xil ID olmaydi (shuning uchun `dedup`dan keyin ham 4000 qoladi). ID'larning thread'lar orasida taqsimlanishi har safar boshqacha, lekin biz faqat to'plamni tekshiramiz. `thread::scope` (49-dars) `processed` ni `Arc`siz ulashishga imkon beradi. Thread'lar tugagach (`join`) asosiy thread'ning `load`i yakuniy qiymatni ko'radi: join happens-before hosil qiladi.

### Release va Acquire: ma'lumotni e'lon qilish

Ko'pincha atomic faqat qiymat emas, signal ham: "ma'lumot tayyor". Mana shu yerda Relaxed yetmaydi. Producer ma'lumotni yozadi, so'ng `READY = true` qo'yadi. Consumer `READY == true`ni ko'rsa, ma'lumotni o'qiydi. Relaxed bilan consumer `READY`ni true ko'rib, ma'lumotning eski qiymatini o'qishi mumkin, chunki modelda ikki o'zgaruvchi orasidagi tartib kafolatlanmagan.

Yechim: **Release** store va **Acquire** load juftligi. Kitob ta'rifi: release store'ga, acquire load'ga qo'llanadi va ular juft bo'lib thread'lar orasida happens-before hosil qiladi. Acquire-load Release-store yozgan qiymatni ko'rganda, store va undan oldingi hamma narsa load va undan keyingi hamma narsadan oldin sodir bo'lgan hisoblanadi.

```mermaid
sequenceDiagram
    participant P as Producer
    participant R as READY (atomic)
    participant C as Consumer
    P->>P: PAYLOAD.store(123, Relaxed)
    P->>R: store(true, Release)
    Note over P,R: Release: oldingi yozuvlar "chiqarib yuboriladi"
    C->>R: load(Acquire) -> false
    C->>R: load(Acquire) -> true
    Note over R,C: Acquire true'ni ko'rdi: happens-before
    C->>C: PAYLOAD.load(Relaxed) = 123
```

```rust run
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::thread;

static PAYLOAD: AtomicU64 = AtomicU64::new(0);
static READY: AtomicBool = AtomicBool::new(false);

fn main() {
    let producer = thread::spawn(|| {
        PAYLOAD.store(123, Ordering::Relaxed);
        // Release: yuqoridagi barcha yozuvlar READY'ni ko'rgan thread'ga ko'rinadi.
        READY.store(true, Ordering::Release);
    });

    let consumer = thread::spawn(|| {
        // Acquire: true ko'rinsa, producer'ning Release'dan oldingi yozuvlari ko'rinadi.
        while !READY.load(Ordering::Acquire) {
            std::hint::spin_loop();
        }
        PAYLOAD.load(Ordering::Relaxed)
    });

    producer.join().unwrap();
    let seen = consumer.join().unwrap();
    println!("consumer ko'rgan qiymat: {seen}");
}
```

```text
consumer ko'rgan qiymat: 123
```

Bu dastur har doim 123 chiqaradi. `PAYLOAD` o'zi `Relaxed`, lekin u `READY`dagi Release/Acquire juftligi bilan "o'ralgan": `consumer` `READY == true`ni ko'rishi bilan, `producer`ning Release'dan oldingi yozuvi (`PAYLOAD = 123`) ko'rinishi kafolatlanadi. Release/Acquire'siz (hammasi Relaxed) bu kafolat modelda yo'q. Xatoning amalda ko'rinmasligi uning yo'qligini bildirmaydi: kafolatni abstrakt model beradi, siz sinab ko'rgan protsessor emas. Shu sababli ordering'ni modelga qarab tanlang.

`AcqRel` o'qib-o'zgartirib-yozadigan amallar (`fetch_add`, `compare_exchange`) uchun: o'qish qismi Acquire, yozish qismi Release. Kitob qayd etadi: Acquire fetch-and-modify yoki compare-exchange'ning faqat o'qish qismiga, Release esa yozish qismiga qo'llanadi. Mutex ham shu bilan ishlaydi: lock Acquire, unlock Release.

### SeqCst: global tartib

`Ordering::SeqCst` Acquire (load uchun) va Release (store uchun) kafolatlarini beradi va qo'shimcha: barcha SeqCst amallar uchun hamma thread'lar kelishgan yagona global tartib bor. Bu ikki thread bir-biridan mustaqil o'zgaruvchilarga yozib, keyin bir-birinikini o'qiydigan holat uchun kerak (kitobdagi misol: ikki thread har biri o'z bayrog'ini qo'yib, so'ng boshqasinikini tekshiradi; Release/Acquire bilan ikkalasi ham "boshqasi hali qo'ymabdi" deb o'ylashi mumkin). Kitobning tavsiyasi: SeqCst amalda kamdan-kam kerak, deyarli hamma holatda acquire va release yetarli. Ikkala tomon ham SeqCst bo'lgandagina global tartibga kafolat bor.

Amaliy qoida: ishonchingiz komil bo'lmasa, `SeqCst` tanlang (u ortiqcha, lekin to'g'ri), keyin kerak bo'lsa pasaytiring. Noto'g'ri ordering'dagi xato (`Relaxed` yetmagan joyda) kamdan-kam ishlaydi va tasodifiy buziladi: testlar o'tishi mumkin. Shu sababli har bir atomic'ning ordering tanlovini izoh bilan hujjatlashtiring.

### Noto'g'ri ordering compiler tomonidan ushlanadi

Har ordering har amalga mos kelavermaydi: load uchun faqat Relaxed, Acquire, SeqCst; store uchun Relaxed, Release, SeqCst; compare_exchange'ning failure ordering'i esa Release yoki AcqRel bo'la olmaydi. Noto'g'ri variant hujjatda panic bilan belgilangan va literal bo'lsa lint xato beradi:

```rust
use std::sync::atomic::{AtomicUsize, Ordering};

fn main() {
    let c = AtomicUsize::new(1);
    println!("{}", c.load(Ordering::Release));
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error: atomic loads cannot have `Release` or `AcqRel` ordering
 --> a2.rs:5:27
  |
5 |     println!("{}", c.load(Ordering::Release));
  |                           ^^^^^^^^^^^^^^^^^
  |
  = help: consider using ordering modes `Acquire`, `SeqCst` or `Relaxed`
  = note: `#[deny(invalid_atomic_ordering)]` on by default
```

Rust'da `Ordering::Consume` yo'q: Nomicon aniq yozadi, C++ consume ordering'i ataylab ochilmagan. Shuning uchun ordering tanlovi beshta variantdan iborat: Relaxed, Acquire, Release, AcqRel va SeqCst.

## Misol: bo'linmas da'vo va chegarali hisoblagich

Ikkinchi darajali qurilish bloklari: `compare_exchange` (bir martalik da'vo), `try_update` (chegarali hisoblagich) va to'xtatish bayrog'i. Barchasi bitta dasturda:

```rust run
use std::sync::atomic::{AtomicBool, AtomicU32, Ordering};
use std::thread;
use std::time::Duration;

struct Limiter {
    in_flight: AtomicU32,
    max: u32,
}

impl Limiter {
    fn try_acquire(&self) -> bool {
        self.in_flight
            .try_update(Ordering::AcqRel, Ordering::Relaxed, |n| {
                if n < self.max { Some(n + 1) } else { None }
            })
            .is_ok()
    }

    fn release(&self) {
        self.in_flight.fetch_sub(1, Ordering::AcqRel);
    }
}

fn main() {
    // 1. compare_exchange: bir marta bajariladigan ishni "da'vo qilish".
    let started = AtomicBool::new(false);
    let winners: usize = thread::scope(|s| {
        let hs: Vec<_> = (0..8)
            .map(|_| {
                s.spawn(|| {
                    started
                        .compare_exchange(false, true, Ordering::AcqRel, Ordering::Acquire)
                        .is_ok()
                })
            })
            .collect();
        hs.into_iter().map(|h| h.join().unwrap() as usize).sum()
    });
    println!("ishni boshlagan thread'lar: {winners}");

    // 2. try_update: yuqori chegarali hisoblagich (concurrency limiter).
    let limiter = Limiter {
        in_flight: AtomicU32::new(0),
        max: 3,
    };
    let granted: usize = thread::scope(|s| {
        let hs: Vec<_> = (0..10)
            .map(|_| s.spawn(|| limiter.try_acquire() as usize))
            .collect();
        hs.into_iter().map(|h| h.join().unwrap()).sum()
    });
    println!("ruxsat berildi: {granted} / 10 (chegara 3)");
    limiter.release();
    println!("bittasi bo'shatilgach yana: {}", limiter.try_acquire());

    // 3. To'xtatish bayrog'i: faqat signal, boshqa ma'lumot ulashilmaydi.
    let stop = AtomicBool::new(false);
    let spins = thread::scope(|s| {
        let worker = s.spawn(|| {
            let mut n = 0u64;
            while !stop.load(Ordering::Relaxed) {
                n += 1;
                thread::sleep(Duration::from_millis(1));
            }
            n > 0
        });
        thread::sleep(Duration::from_millis(20));
        stop.store(true, Ordering::Relaxed);
        worker.join().unwrap()
    });
    println!("worker bayroqni ko'rib to'xtadi (kamida bir sikl ishladi): {spins}");
}
```

```text
ishni boshlagan thread'lar: 1
ruxsat berildi: 3 / 10 (chegara 3)
bittasi bo'shatilgach yana: true
worker bayroqni ko'rib to'xtadi (kamida bir sikl ishladi): true
```

Qismlarning tahlili:

1. `compare_exchange(false, true, AcqRel, Acquire)`: sakkiz thread bir vaqtda "men boshlayman" deb urinadi, lekin faqat bittasi `false -> true` almashtirishga ulguradi (`Ok`), qolganlari `Err(true)` oladi. Bu bir martalik ishni (masalan, tashqi resursni initsializatsiya qilish) bitta thread'ga berish usuli. Success ordering AcqRel (almashtirish kritik bo'limni boshlaydi), failure ordering Acquire (yutqazgan thread yutgan thread'ning oldingi yozuvlarini ko'rishi mumkin).
2. `try_update` tsikli chegarani oshirmaydi: o'nta thread uchta ruxsat uchun kurashadi va aynan uchta `true` chiqadi. `load` + `store` bilan bu mumkin emas edi. `release` bitta slotni qaytaradi va keyingi `try_acquire` muvaffaqiyatli. Bunday dizayn ulanishlar yoki parallel so'rovlar chegarasi uchun ishlatiladi.
3. To'xtatish bayrog'i `Relaxed`: bayroq faqat signal, u bilan birga hech qanday ma'lumot ulashilmaydi. Worker `stop`ni ko'rishi bilan tugaydi. Bayroq bilan birga natijani ham o'qimoqchi bo'lsangiz (masalan, "to'xtadim, natija tayyor"), Release/Acquire kerak yoki natija thread'dan `join` orqali olinadi.

`AtomicBool` bilan spin-loop (`while !READY.load(...) {}`) CPU yeb qo'yadi: kutish tez bo'lishi kafolatlangan holatdagina to'g'ri; boshqa hollarda kanal (52-dars) yoki Condvar (54-dars) bilan kuting. `std::hint::spin_loop()` protsessorga "men kutyapman" signalini beradi.

## Qachon qo'llamaslik kerak

- **Bir nechta bog'liq maydon.** Ikki atomic birgalikda bo'linmas yangilanmaydi: reader bir maydonning yangisini, boshqasining eskisini ko'rishi mumkin, SeqCst ham buni tuzatmaydi. Invariantni bir nechta qiymat saqlasa, `Mutex<Struct>` ishlating (51-dars).
- **Murakkab ma'lumot tuzilmalari.** Lock-free navbat, stack yoki xesh jadvali yozish juda qiyin (ABA muammosi, xotirani bo'shatish). Tayyor crate'dan foydalaning va o'zingiz yozmang; bu yo'lga faqat o'lchov sababli kiring.
- **"Mutex sekin" gumoni.** Lock'siz kod avtomatik tezroq emas: ko'p thread bir atomic'ga bir vaqtda urilsa, baribir bir-birini kutadi. Faqat o'lchov javob beradi (85-dars).
- **Ordering'ni taxmin qilish.** Noto'g'ri `Relaxed` kamdan-kam va faqat ma'lum arxitekturada buzadi: testlar o'tadi, production'da esa tasodifiy xato. Sababini tushuntira olmasangiz, SeqCst yoki Mutex ishlating.
- **Kutish va uyg'otish.** "Biror narsa bo'lguncha uxlash" uchun atomic bayroq bilan aylanish noto'g'ri; Condvar, kanal yoki `thread::park` ishlating (54-dars).

## Boshqa tillar bilan: C++, Go va JavaScript

C++ `std::atomic` va `memory_order_*` bilan deyarli bir xil model; Rust uni C++20 bilan bir xil qoidalarda qabul qilgan, farq: Rust'da `memory_order_consume` yo'q (Nomicon: ataylab ochilmagan) va noto'g'ri ordering lint orqali ushlanadi. `std::atomic<T>`ning default ordering'i seq_cst, Rust'da default yo'q: har chaqiruvda yozasiz, bu o'ylashga majbur qiladi.

Go'da `sync/atomic` paketi bor; Go xotira modeli atomic'larga C++ ketma-ket izchil (sequentially consistent) atomic'lari va Java `volatile` bilan bir xil semantikani beradi. Ordering tanlanmaydi: sodda, lekin zaifroq ordering'dan foydalana olmaysiz (batafsil Go kursining 43 va 46-darslarida).

JavaScript'da `Atomics.add/load/store` faqat `SharedArrayBuffer` ustida ishlaydi va amalda kam ishlatiladi: asosiy thread'da bitta thread'li model yetarli.

## Xulosa

- Atomic tiplar (`AtomicUsize`, `AtomicBool`, ...) `&self` bilan bo'linmas o'qish, yozish va "o'qi-o'zgartir-yoz" amallarini beradi; `static` va `Arc` ichida lock'siz ishlatiladi.
- Ikkita atomic amalni (`load` + `store`) ketma-ket chaqirish bo'linmas emas: `fetch_add`, `compare_exchange` yoki `try_update` ishlating (Rust 1.95 dan `try_update`, eski `fetch_update` deprecated).
- `Relaxed` faqat atomiklik va bitta o'zgaruvchi uchun yagona tartibni beradi: hisoblagich, ID, signal bayrog'i uchun.
- `Release` store va `Acquire` load juftligi happens-before hosil qiladi: ma'lumotni "tayyor" signali bilan xavfsiz e'lon qilish uchun; `AcqRel` o'qi-o'zgartir-yoz amallari uchun.
- `SeqCst` qo'shimcha global tartibni beradi, kamdan-kam kerak bo'ladi; shubhada undan boshlang, lekin murakkab qaror kodida sababini izohlang.
- Bir nechta bog'liq maydon, kutish va murakkab tuzilmalar uchun atomic emas, Mutex, Condvar yoki tayyor kutubxona.
