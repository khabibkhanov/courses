---
n: 54
slug: condvar-oncelock
title: "Condvar, Barrier, OnceLock va LazyLock"
summary: "Mutex bilan shartni kutish uchun Condvar (wait_while, notify, spurious wakeup), thread'larni bir nuqtada uchrashtiradigan Barrier, bir martalik initsializatsiya uchun OnceLock va LazyLock, ularning poisoning qoidalari va qachon kanal yoki atomic yaxshiroq ekanligi."
duration: 45
sources:
  - id: rust-std
    note: "std::sync::Condvar (wait, wait_while, wait_timeout_while, spurious wakeups, bitta Mutex qoidasi), Barrier va BarrierWaitResult, OnceLock va LazyLock hujjatlari (poisoning qoidalari)"
  - id: atomics-book
    note: "1-bob (Basics of Rust Concurrency): Waiting - Parking and Condition Variables bo'limi"
  - id: rust-releases
    note: "OnceLock (Rust 1.70), LazyLock va LazyCell (1.80), Barrier::new const (1.78), OnceLock::wait (1.86) barqarorlashgan versiyalar"
quiz:
  - q: "Nega Condvar::wait har doim sikl ichida (yoki wait_while bilan) chaqirilishi kerak?"
    options:
      - "Siklsiz `wait` chaqirilsa, compiler kodni kompilyatsiya qilmaydi"
      - "`wait` bir marta chaqirilsa uxlamaydi, uni sikl o'zi uxlatib turadi"
      - "Spurious wakeup bo'lishi mumkin, shartni qayta tekshirish shart"
      - "Siklsiz `wait` uyg'onganda Mutex'ni qayta lock qilmasdan qaytadi"
    answer: 2
    explain: "std hujjati: wait spurious wakeup'larga moyil, shuning uchun shart qaytganda tekshiriladi. Sikl (yoki wait_while) buni avtomatlashtiradi. Kompilyator siklni talab qilmaydi va wait Mutex'ni qaytib kelganda har doim qayta lock qilib qaytaradi."
  - q: "Quyidagi kod nima uchun xato? `let guard = m.lock().unwrap(); cv.wait(guard).unwrap(); println!(\"{}\", *guard);`"
    options:
      - "Condvar Mutex bilan emas, faqat RwLock guard'i bilan ishlatiladi"
      - "`wait` guard'ni egalik bilan oladi, eski `guard` ko'chgan (E0382)"
      - "`wait` Result qaytarmaydi, shuning uchun unga `unwrap()` chaqirib bo'lmaydi"
      - "MutexGuard Display emas, shuning uchun `println!` uni chiqara olmaydi"
    answer: 1
    explain: "wait(guard) guard'ni iste'mol qiladi: ichkarida lock ochiladi, thread uxlaydi, uyg'onganda lock qayta olinib, yangi guard qaytariladi. Kod `borrow of moved value: guard` (E0382) beradi, shuning uchun natijani qayta o'zgaruvchiga olish kerak: `let guard = cv.wait(guard).unwrap();`. Lock'siz wait qilib bo'lmaydi: shart lock ostida tekshiriladi."
  - q: "Producer `cv.notify_one()` ni chaqirdi, lekin consumer hali `wait`ga kirmagan edi. Shart Mutex ichidagi holatda saqlanmagan (faqat notify). Nima bo'ladi?"
    options:
      - "Notify yo'qoladi va keyin `wait` ga kirgan consumer abadiy kutib qolishi mumkin"
      - "Notify navbatda saqlanib turadi va consumer'ning keyingi wait'ini uyg'otadi"
      - "`notify_one` kutayotgan thread topolmasa, producer thread'da panic beradi"
      - "Condvar signalni Mutex ichiga yozib qo'yadi va consumer uni o'shandan o'qiydi"
    answer: 0
    explain: "Condvar holatni saqlamaydi, u faqat 'uyg'otish' signali. Kutayotgan yo'q bo'lsa notify yo'qoladi (lost wakeup). Shuning uchun haqiqiy holat (bool, navbat) Mutex ichida turadi, consumer avval shartni tekshiradi, kerak bo'lsagina wait qiladi (wait_while shuni qiladi)."
  - q: "`static CONFIG: OnceCell<u32> = OnceCell::new();` nima uchun kompilyatsiya bo'lmaydi va nima bilan almashtiriladi?"
    options:
      - "OnceCell faqat String saqlaydi; u32 uchun `OnceLock<u32>` olinadi"
      - "static ichida `new()` chaqirib bo'lmaydi; `thread_local!` kerak"
      - "OnceCell Send emas; uni `Rc<OnceCell<u32>>` bilan o'rash kerak"
      - "OnceCell Sync emas, static esa Sync talab qiladi; OnceLock kerak"
    answer: 3
    explain: "static o'zgaruvchi hamma thread'lardan ko'rinadi, shuning uchun tipi Sync bo'lishi kerak. std::cell::OnceCell Sync emas (ichki o'zgaruvchanlik sinxronlashtirilmagan); compiler aynan OnceLock'ni taklif qiladi. OnceCell o'zi Send, shuning uchun 'Send emas' noto'g'ri."
  - q: "8 thread bir vaqtda birinchi marta `static TABLE: LazyLock<Vec<u32>> = LazyLock::new(|| load())` ga murojaat qiladi. `load()` necha marta chaqiriladi?"
    options:
      - "8 marta: har bir thread o'z nusxasini o'zi initsializatsiya qiladi"
      - "Aniq 1 marta: bitta thread bajaradi, qolganlari uni kutib turishadi"
      - "Noma'lum: thread'lar poygasiga qarab 1 dan 8 martagacha chaqiriladi"
      - "0 marta: LazyLock faqat bitta thread murojaat qilganda ishlaydi"
    answer: 1
    explain: "LazyLock (Rust 1.80 dan) thread-safe: init closure aniq bir marta ishlaydi, boshqa thread'lar kutadi. Agar closure panic qilsa, LazyLock poisoned bo'ladi va keyingi barcha murojaatlar panic qiladi (Mutex'dan farqli, qutqarib bo'lmaydi)."
  - q: "`Barrier::new(4)` va to'rtta thread `barrier.wait()` chaqirdi. Nima bo'ladi va BarrierWaitResult::is_leader() nechta thread'da true?"
    options:
      - "Hech kim kutmay darhol davom etadi va `is_leader()` to'rttasida true bo'ladi"
      - "Birinchi kelgan davom etadi, qolganlari esa uning tugashini kutib turadi"
      - "Hammasi to'rtinchisini kutadi, `is_leader()` aynan bittasida true"
      - "Barrier ikkitadan juftlab qo'yib yuboradi, `is_leader()` ikkitasida true"
    answer: 2
    explain: "Barrier n ta thread uchrashguncha hammasini kutdiradi, so'ng birdaniga qo'yib yuboradi. Aynan bitta thread 'leader' deb belgilanadi (qaysi biri ekani belgilanmagan), bu bir martalik ishlar (masalan faza natijasini chop etish) uchun qulay."
task:
  title: "Polling o'rniga Condvar: eshik (gate)"
  prompt: |
    `Gate` bir nechta worker'ni "ochiq" signalini kutishga majbur qiladi. Starter versiyasi `wait_open` ichida har millisekundda holatni tekshirib (polling) CPU'ni va vaqtni behuda sarflaydi.

    Vazifa: `Gate`ni `Mutex<bool>` + `Condvar` bilan qayta yozing. `wait_open(&self)` eshik ochilgunga qadar thread'ni uxlatsin (polling va `sleep` yo'q). `open(&self)` barcha kutayotganlarni uyg'otsin. `wait_open_timeout(&self, d: Duration) -> bool` eshik `d` ichida ochilsa `true`, aks holda `false` qaytarsin. Spurious wakeup'ga chidamli bo'ling (`wait_while` yoki sikl). Ochilgan eshik ochiq qoladi: keyingi `wait_open` darhol qaytadi. Imzolarni o'zgartirmang.
  lang: rust
  starter: |
    use std::sync::Mutex;
    use std::thread;
    use std::time::{Duration, Instant};

    pub struct Gate {
        open: Mutex<bool>,
    }

    impl Gate {
        pub fn new() -> Self {
            Gate {
                open: Mutex::new(false),
            }
        }

        pub fn open(&self) {
            *self.open.lock().unwrap() = true;
        }

        pub fn wait_open(&self) {
            while !*self.open.lock().unwrap() {
                thread::sleep(Duration::from_millis(1));
            }
        }

        pub fn wait_open_timeout(&self, d: Duration) -> bool {
            let start = Instant::now();
            while !*self.open.lock().unwrap() {
                if start.elapsed() >= d {
                    return false;
                }
                thread::sleep(Duration::from_millis(1));
            }
            true
        }
    }

    fn main() {
        let gate = Gate::new();
        thread::scope(|s| {
            let w = s.spawn(|| {
                gate.wait_open();
                "worker ishga tushdi"
            });
            thread::sleep(Duration::from_millis(10));
            gate.open();
            println!("{}", w.join().unwrap());
        });
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn all_waiters_released() {
            let gate = Gate::new();
            let released = thread::scope(|s| {
                let hs: Vec<_> = (0..4)
                    .map(|_| {
                        s.spawn(|| {
                            gate.wait_open();
                            1
                        })
                    })
                    .collect();
                thread::sleep(Duration::from_millis(20));
                gate.open();
                hs.into_iter().map(|h| h.join().unwrap()).sum::<i32>()
            });
            assert_eq!(released, 4);
            gate.wait_open();
        }

        #[test]
        fn timeout_when_closed() {
            let gate = Gate::new();
            assert!(!gate.wait_open_timeout(Duration::from_millis(30)));
            gate.open();
            assert!(gate.wait_open_timeout(Duration::from_millis(30)));
        }
    }
  solution: |
    use std::sync::{Condvar, Mutex};
    use std::thread;
    use std::time::Duration;

    pub struct Gate {
        open: Mutex<bool>,
        changed: Condvar,
    }

    impl Gate {
        pub fn new() -> Self {
            Gate {
                open: Mutex::new(false),
                changed: Condvar::new(),
            }
        }

        pub fn open(&self) {
            *self.open.lock().unwrap() = true;
            self.changed.notify_all();
        }

        pub fn wait_open(&self) {
            let _open = self
                .changed
                .wait_while(self.open.lock().unwrap(), |open| !*open)
                .unwrap();
        }

        pub fn wait_open_timeout(&self, d: Duration) -> bool {
            let (open, _result) = self
                .changed
                .wait_timeout_while(self.open.lock().unwrap(), d, |open| !*open)
                .unwrap();
            *open
        }
    }

    fn main() {
        let gate = Gate::new();
        thread::scope(|s| {
            let w = s.spawn(|| {
                gate.wait_open();
                "worker ishga tushdi"
            });
            thread::sleep(Duration::from_millis(10));
            gate.open();
            println!("{}", w.join().unwrap());
        });
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn all_waiters_released() {
            let gate = Gate::new();
            let released = thread::scope(|s| {
                let hs: Vec<_> = (0..4)
                    .map(|_| {
                        s.spawn(|| {
                            gate.wait_open();
                            1
                        })
                    })
                    .collect();
                thread::sleep(Duration::from_millis(20));
                gate.open();
                hs.into_iter().map(|h| h.join().unwrap()).sum::<i32>()
            });
            assert_eq!(released, 4);
            gate.wait_open();
        }

        #[test]
        fn timeout_when_closed() {
            let gate = Gate::new();
            assert!(!gate.wait_open_timeout(Duration::from_millis(30)));
            gate.open();
            assert!(gate.wait_open_timeout(Duration::from_millis(30)));
        }
    }
  solutionNotes: |
    - Holat (`bool`) Mutex ichida, Condvar faqat uyg'otish signali. `open` avval holatni o'zgartiradi, keyin `notify_all` chaqiradi: kutayotgan thread uyg'onsa, holat allaqachon `true`.
    - `wait_while(guard, |open| !*open)` shartni lock ostida tekshiradi, kerak bo'lsa uxlaydi va har uyg'onishda shartni qayta tekshiradi, shuning uchun spurious wakeup va yo'qolgan notify muammosi yo'q (eshik oldindan ochilgan bo'lsa, wait umuman uxlamaydi).
    - `notify_all` (notify_one emas): eshik barcha kutayotganlarni qo'yib yuboradi.
    - `wait_timeout_while` `(guard, WaitTimeoutResult)` qaytaradi; to'g'ri natija shart holati (`*open`), `timed_out()` emas: timeout bilan bir vaqtda eshik ochilgan bo'lishi mumkin.
    - Polling versiyasi har millisekundda lock olib CPU yeydi va ochilish kechikishi 1 ms gacha bo'ladi; Condvar thread'ni signal kelguncha uxlatadi va darhol uyg'otadi.
  checklist:
    - "`wait_open` polling va `sleep`siz, `Condvar` bilan kutadi"
    - "`open` holatni Mutex ichida o'zgartiradi va `notify_all` chaqiradi"
    - "Shart har uyg'onishda lock ostida qayta tekshiriladi (`wait_while` yoki sikl)"
    - "`wait_open_timeout` eshik ochilganida `true`, aks holda `false` qaytaradi"
    - "Oldindan ochilgan eshikda `wait_open` darhol qaytadi"
---

## Muammo

51-52 darslarda umumiy holat (`Mutex`) va xabar uzatish (`channel`) ni ko'rdik. Lekin bir nechta oddiy holat bu ikkisiga sig'maydi.

Birinchisi: thread biror shart bajarilishini kutishi kerak. "Navbatda ish paydo bo'lsin", "ulanish tayyor bo'lsin". Eng sodda yechim polling: `loop { if shart { break } sleep(1ms) }`. U ishlaydi, lekin ikkita yomon xususiyatga ega: CPU'ni behuda yeydi (har uyg'onishda lock olinadi) va kechikish sleep intervali bilan chegaralanadi. Intervalni kichraytirsangiz CPU yuki oshadi, kattalashtirsangiz kechikish oshadi.

Ikkinchisi: bir necha thread birgalikda bosqichlarga bo'lingan ishni bajaradi va keyingi bosqichga hamma tugatgandan keyingina o'tish kerak. Uchinchisi: global resurs (konfiguratsiya, qidiruv jadvali) birinchi murojaatda bir marta yuklanishi kerak, ko'p thread bir vaqtda so'rasa ham. Bu uchta holat uchun std'da to'rtta vosita bor: `Condvar` (shartni kutish), `Barrier` (uchrashuv nuqtasi), `OnceLock` va `LazyLock` (bir martalik initsializatsiya). Ular 51-53 darslardagi Mutex va atomic'lar ustiga qurilgan.

## Asosiy g'oya

### Condvar: shart bajarilguncha uxlash

`Condvar` (condition variable) `Mutex` bilan juft ishlaydi. G'oya: kutayotgan thread lock'ni qo'yib yuboradi va uxlaydi; boshqa thread holatni o'zgartirib, uni uyg'otadi; uyg'ongan thread lock'ni qayta oladi va shartni tekshiradi. Mara Bos kitobi (1-bob) buni thread parking bilan bir qatorda "boshqa thread signal berguncha kutish" usuli sifatida beradi: park/unpark soddaroq, lekin Condvar bir nechta kutuvchi va murakkab shartlar uchun mos.

Asosiy API:

- `cv.wait(guard)`: `MutexGuard`ni oladi, lock'ni ochadi, thread'ni uxlatadi, uyg'ongach lock'ni qayta olib, yangi guard qaytaradi (`LockResult<MutexGuard<T>>`).
- `cv.wait_while(guard, |holat| shart_hali_bajarilmagan)`: shart `true` bo'lgan (ya'ni hali kutish kerak) paytda kutishni takrorlaydi.
- `wait_timeout` va `wait_timeout_while`: vaqt chegarasi bilan; `WaitTimeoutResult::timed_out()` timeout bo'lganini bildiradi.
- `notify_one()` bitta kutuvchini, `notify_all()` hammasini uyg'otadi.

Muhim qoidalar, hammasi std hujjatidan:

1. **Spurious wakeup.** `wait` hech kim notify qilmasa ham uyg'onishi mumkin. Shuning uchun shart har safar uyg'onganda qayta tekshiriladi: `wait` sikl ichida, yoki `wait_while`.
2. **Shart Mutex ichidagi holatda.** Condvar o'zi hech narsani eslab qolmaydi. Kutayotgan thread bo'lmasa, `notify` yo'qoladi. Agar consumer shartni tekshirmasdan darhol `wait`ga kirsa va producer shu orada notify qilib ulgurgan bo'lsa, consumer abadiy uxlaydi (lost wakeup). Haqiqiy holat (bool, navbat) Mutex ichida, consumer avval shartni tekshiradi, shart bajarilmagan bo'lsagina uxlaydi.
3. **Bitta Condvar - bitta Mutex.** Bir Condvar'ni turli Mutex'lar bilan ishlatish panic qilishi mumkin.

### wait guard'ni iste'mol qiladi

Boshlovchilar ko'pincha `wait`ni "o'rnida" kutadi deb o'ylaydi. Aslida u guard'ni egalik bilan oladi:

```rust
use std::sync::{Condvar, Mutex};

fn main() {
    let ready = Mutex::new(false);
    let cv = Condvar::new();

    let guard = ready.lock().unwrap();
    cv.wait(guard).unwrap();
    println!("{}", *guard);
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0382]: borrow of moved value: `guard`
   --> a1.rs:9:21
    |
  7 |     let guard = ready.lock().unwrap();
    |         ----- move occurs because `guard` has type `std::sync::MutexGuard<'_, bool>`, which does not implement the `Copy` trait
  8 |     cv.wait(guard).unwrap();
    |             ----- value moved here
  9 |     println!("{}", *guard);
    |                     ^^^^^ value borrowed here after move
```

Bu tasodif emas, dizayn: kutish paytida lock ochiq bo'lishi kerak (aks holda boshqa thread holatni o'zgartira olmaydi), shuning uchun eski guard iste'mol qilinadi, qaytgan yangi guard esa lock qayta olinganini bildiradi. Tip tizimi "lock'siz wait" va "lock yo'qligida holatni o'qish"ni imkonsiz qiladi. To'g'ri yozuv: `let guard = cv.wait(guard).unwrap();` yoki `wait_while`.

## Misol: ish navbati

Mutex ichida navbat va "yopilgan" bayrog'i, yonida Condvar. Uchta worker navbatdan raqam oladi va yig'indisini hisoblaydi. Producer 1 dan 100 gacha raqamlarni qo'yib, navbatni yopadi.

```rust run
use std::collections::VecDeque;
use std::sync::{Arc, Condvar, Mutex};
use std::thread;

struct Queue {
    items: VecDeque<u32>,
    closed: bool,
}

fn main() {
    let shared = Arc::new((
        Mutex::new(Queue {
            items: VecDeque::new(),
            closed: false,
        }),
        Condvar::new(),
    ));

    let mut workers = Vec::new();
    for _ in 0..3 {
        let shared = Arc::clone(&shared);
        workers.push(thread::spawn(move || {
            let (lock, cv) = &*shared;
            let mut sum = 0u32;
            loop {
                let mut q = cv
                    .wait_while(lock.lock().unwrap(), |q| q.items.is_empty() && !q.closed)
                    .unwrap();
                match q.items.pop_front() {
                    Some(n) => {
                        drop(q);
                        sum += n;
                    }
                    None => break, // bo'sh va yopilgan
                }
            }
            sum
        }));
    }

    {
        let (lock, cv) = &*shared;
        for n in 1..=100 {
            lock.lock().unwrap().items.push_back(n);
            cv.notify_one();
        }
        lock.lock().unwrap().closed = true;
        cv.notify_all();
    }

    let total: u32 = workers.into_iter().map(|w| w.join().unwrap()).sum();
    println!("jami: {total}");
}
```

```text
jami: 5050
```

Qaysi worker qaysi raqamni olishi har safar farq qiladi, lekin hamma raqam aynan bir marta olinadi, shuning uchun yig'indi har doim 5050.

Qarorlar:

- `Queue { items, closed }` bitta Mutex ichida: navbat va yopilish holati birga o'zgaradi (invariant). Condvar'ga hech qanday ma'lumot berilmaydi.
- `wait_while(lock.lock().unwrap(), |q| q.items.is_empty() && !q.closed)` navbat bo'sh va hali yopilmagan bo'lsa uxlaydi. Elementi bor yoki yopilgan bo'lsa darhol qaytadi: lost wakeup va spurious wakeup bu yerda zarar keltirmaydi.
- `drop(q)` summani lock'siz hisoblash uchun: 51-darsdagi qoida (lock'ni qisqa ushlash).
- `closed = true` va `notify_all()`: kutayotgan hamma worker uyg'onadi, navbat bo'sh va yopilgan, ular chiqadi. `notify_one` bu yerda yetmasdi: faqat bitta worker tugardi, qolgani abadiy kutib qolardi.
- Bu mantiq 52-darsdagi kanal bilan bir xil natija beradi. Oddiy "navbat" uchun kanal soddaroq; Condvar shart kanalga sig'maganda kerak (masalan, "navbat bo'sh VA konfiguratsiya yangilangan").

Vaqt chegarasi bilan kutish:

```rust run
use std::sync::{Condvar, Mutex};
use std::time::Duration;

fn main() {
    let ready = Mutex::new(false);
    let cv = Condvar::new();

    let (guard, result) = cv
        .wait_timeout_while(ready.lock().unwrap(), Duration::from_millis(20), |ready| {
            !*ready
        })
        .unwrap();
    println!("ready: {}, timeout: {}", *guard, result.timed_out());
}
```

```text
ready: false, timeout: true
```

Hech kim `ready`ni o'zgartirmagani uchun 20 ms'dan keyin kutish tugaydi va `timed_out()` `true`. Kodda natija sifatida `timed_out()`ga emas, shart holatiga (`*guard`) tayaning: timeout bilan bir vaqtda holat ham o'zgargan bo'lishi mumkin.

## Chuqurroq: Barrier, OnceLock va LazyLock

### Barrier: uchrashuv nuqtasi

`Barrier::new(n)` `n` ta thread `wait()` chaqirmaguncha hammasini bloklaydi, oxirgisi kelishi bilan birdaniga qo'yib yuboradi. Bu fazali algoritmlar uchun: 1-faza hamma tugatsin, keyin 2-faza boshlansin. `wait()` `BarrierWaitResult` qaytaradi; aynan bitta thread'da `is_leader()` `true` (qaysi biri ekani belgilanmagan), bu faza natijasini bir marta chop etish yoki yig'ish uchun qulay. Barrier qayta ishlatiladi: n ta thread yana `wait` qilsa, yana uchrashadi. `Barrier::new` Rust 1.78 dan const fn.

### OnceLock va LazyLock: bir martalik initsializatsiya

Global holat yangi emas: Rust'da `static` faqat const ifoda bilan boshlanishi mumkin, `HashMap::new()` kabi ba'zi narsalar yoki fayldan o'qish buni to'sadi. Yechim: birinchi murojaatda initsializatsiya qiladigan thread-safe konteyner.

- `OnceLock<T>` (Rust 1.70 dan): bir marta yoziladigan joy. `set(v)` birinchisida `Ok(())`, keyingilarida `Err(v)` (qiymatni qaytaradi). `get()` `Option<&T>`, `get_or_init(|| ...)` kerak bo'lsa hisoblaydi. `wait()` (Rust 1.86 dan) qiymat paydo bo'lguncha kutadi. `OnceLock` panic'da zaharlanmaydi (hujjat: Mutex'dan farqli).
- `LazyLock<T, F>` (Rust 1.80 dan): `static X: LazyLock<T> = LazyLock::new(|| ...)`. Birinchi `deref`da closure bajariladi va natija saqlanadi; `&T` kabi ko'rinadi. Boshqa thread'lar initsializatsiya tugashini kutadi, shuning uchun closure aniq bir marta ishlaydi. `OnceLock` esa initsializatsiya qiymati tashqaridan kelganda (masalan, `main`da parsing qilingan konfiguratsiya) kerak.

Non-thread-safe qarindoshlari `std::cell::OnceCell` (1.70) va `LazyCell` (1.80) faqat bitta thread uchun. Ularni `static` qilmoqchi bo'lsangiz, 50-darsdagi `Sync` qoidasi ishlaydi:

```rust
use std::cell::OnceCell;
use std::thread;

static CONFIG: OnceCell<u32> = OnceCell::new();

fn main() {
    thread::spawn(|| {
        CONFIG.set(10).unwrap();
    })
    .join()
    .unwrap();
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0277]: `OnceCell<u32>` cannot be shared between threads safely
 --> a2.rs:4:16
  |
4 | static CONFIG: OnceCell<u32> = OnceCell::new();
  |                ^^^^^^^^^^^^^ `OnceCell<u32>` cannot be shared between threads safely
  |
  = help: the trait `Sync` is not implemented for `OnceCell<u32>`
  = note: if you want to do aliasing and mutation between multiple threads, use `std::sync::OnceLock` instead
  = note: shared static variables must have a type that implements `Sync`
```

Compiler yechimni o'zi aytadi: `OnceLock`. Quyidagi misol uchalasini birga ishlatadi: `OnceLock` (birinchi `set` g'olib), `LazyLock` (sakkiz thread bir vaqtda murojaat qiladi, init bir marta) va `Barrier` (hammasi bir vaqtda boshlashi uchun).

```rust run
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::{Barrier, LazyLock, Mutex, OnceLock};
use std::thread;

static INIT_CALLS: AtomicUsize = AtomicUsize::new(0);

static SPEED_LIMITS: LazyLock<Vec<(&'static str, u32)>> = LazyLock::new(|| {
    INIT_CALLS.fetch_add(1, Ordering::Relaxed);
    vec![("shahar", 60), ("magistral", 110), ("hudud", 40)]
});

static REGION: OnceLock<String> = OnceLock::new();

fn main() {
    // OnceLock: birinchi set g'olib, ikkinchisi qiymatni qaytaradi.
    println!("{:?}", REGION.get());
    println!("{:?}", REGION.set("toshkent".to_string()));
    println!("{:?}", REGION.set("samarqand".to_string()));
    println!("{:?}", REGION.get());

    // LazyLock: 8 thread bir vaqtda birinchi marta murojaat qiladi, init bir marta.
    let barrier = Barrier::new(8);
    let leaders = Mutex::new(0);
    let sums: Vec<u32> = thread::scope(|s| {
        let hs: Vec<_> = (0..8)
            .map(|_| {
                s.spawn(|| {
                    if barrier.wait().is_leader() {
                        *leaders.lock().unwrap() += 1;
                    }
                    SPEED_LIMITS.iter().map(|(_, v)| v).sum::<u32>()
                })
            })
            .collect();
        hs.into_iter().map(|h| h.join().unwrap()).collect()
    });
    println!(
        "barcha thread'lar ko'rgan yig'indi: {:?}",
        sums.iter().all(|&x| x == 210)
    );
    println!("init chaqirilgan: {}", INIT_CALLS.load(Ordering::Relaxed));
    println!("barrier leader'lari: {}", leaders.lock().unwrap());
}
```

```text
None
Ok(())
Err("samarqand")
Some("toshkent")
barcha thread'lar ko'rgan yig'indi: true
init chaqirilgan: 1
barrier leader'lari: 1
```

Natijani o'qish: ikkinchi `set` `Err("samarqand")` qaytaradi (qiymat yo'qolmaydi va qaytariladi), `get()` esa birinchisini ko'rsatadi. `INIT_CALLS` hisoblagichi `LazyLock` ichidagi closure aniq bir marta ishlaganini ko'rsatadi, garchi `Barrier` sakkiz thread'ni bir vaqtda `SPEED_LIMITS`ga urishga majbur qilgan bo'lsa ham. Leader aynan bitta.

`LazyLock` zaharlanishi: agar init closure panic qilsa, LazyLock zaharlanadi va hujjatga ko'ra uni keyin ishlatishga urinish har gal panic qiladi. Mutex poisoning'idan farqli, bu tiklanmaydi. Shuning uchun `LazyLock` ichida xatosi bo'lishi mumkin bo'lgan ishni (fayl o'qish) qilmang; bunday holatda `OnceLock` + `get_or_init` yoki `main`da initsializatsiya qilib, xatoni tutish yaxshiroq.

### Condvar yoki thread::park: qaysi birini tanlash

Ikkalasi ham "boshqa thread signal berguncha uxlash" uchun, lekin ular har xil masalani hal qiladi. `thread::park()` va `Thread::unpark()` aniq bitta thread'ni uyg'otadi: sizda uning `Thread` dastasi (handle) bo'lishi kerak va kutuvchi odatda bitta bo'ladi. `park` ham spurious wakeup'ga moyil, shuning uchun u ham sikl ichida shartni tekshirish bilan ishlatiladi. Condvar esa dastasiz ishlaydi: kutuvchilar bir Condvar'ni kutadi, signal beruvchi ularning kimligini bilmaydi, kutuvchilar soni o'zgarishi mumkin va shart Mutex ostida bir nechta maydonga bog'liq bo'lishi mumkin. Qisqa qoida: bitta ma'lum thread'ni uyg'otish kerak bo'lsa `park`, "shart bajarildimi" degan savolga ko'p kutuvchi javob kutsa Condvar.

### Muddat (deadline) bilan kutish naqshi

`wait_timeout_while` har uyg'onishda qolgan vaqtni o'zi hisoblaydi, shuning uchun sikl yozishingiz shart emas. Agar uni qo'lda siklga o'ralgan `wait_timeout` bilan almashtirsangiz, har aylanishda qolgan muddatni qayta hisoblash kerak: aks holda har spurious wakeup kutish vaqtini noldan boshlab yuboradi va umumiy kutish kutilganidan ancha uzun bo'lib ketadi. Bundan ikki xulosa: (1) iloji bo'lsa `wait_timeout_while` ishlating; (2) kutish tugaganda natijani `timed_out()` bayrog'idan emas, shartning o'zidan (`*guard`) o'qing, chunki signal va timeout bir vaqtga tushishi mumkin.

## Qachon qo'llamaslik kerak

- **Faqat "ish keldi" signali kerak bo'lsa.** Kanal (52-dars) Condvar + Mutex + navbatning tayyor birikmasi: xatolar kam. Condvar murakkab shartlar uchun.
- **Bo'sh vaqtda polling.** Qisqa muddatli, kamdan-kam tekshiruvlar uchun `sleep` bilan tekshirish ham yaroqli (masalan, sekundiga bir marta konfiguratsiyani qayta o'qish). Kritik yo'lda esa Condvar.
- **notify_one o'rniga notify_all (va aksincha).** `notify_one` faqat bitta thread shartni qondira olsa; hamma uchun bo'lsa (yopish, eshik ochish) `notify_all`. Shubhada `notify_all` xavfsizroq: ortiqcha uyg'otish zarar keltirmaydi (shart qayta tekshiriladi), yetishmagan uyg'otish esa abadiy kutish.
- **Barrier va o'zgaruvchan thread soni.** Barrier `n` ta aniq ishtirokchi uchun. Thread'lardan biri panic qilsa yoki erta chiqsa, qolganlar `n` taga yetmagani uchun abadiy kutadi (`wait`ning timeout varianti yo'q). Ishtirokchilar soni o'zgarsa, kanal yoki `thread::scope` yaxshiroq.
- **LazyLock ichida xatoli ish.** Yuqorida: panic tiklanmas. Ko'p xatolar mumkin bo'lsa `OnceLock::get_or_init` + `Result`ni tashqarida boshqarish.
- **Global holat bilan haddan oshirish.** `static` + `OnceLock` testlarni qiyinlashtiradi (holat testlar orasida saqlanadi). Mumkin bo'lsa qiymatni parametr sifatida uzating.

## Boshqa tillar bilan: Go, C++ va JavaScript

Go'da `sync.Cond` aynan Condvar; `sync.Once` va `sync.OnceValue` bir martalik initsializatsiya uchun (Go kursining 45-darsi); `sync.WaitGroup` Barrier'ga yaqin (lekin "hamma tugasin" uchun, "hamma uchrashsin" uchun emas). Go'da ko'pincha Cond o'rniga kanal ishlatiladi.

C++ da `std::condition_variable` + `std::mutex`, `std::call_once`, `std::barrier` (C++20): konsepsiya bir xil, lekin C++ da Mutex ma'lumotni himoya qilmaydi va lock'siz `wait` qilishga urinish kompilyatsiyadan o'tadi. Rust'da guard iste'mol qilinishi bu xatoni yo'q qiladi.

JavaScript'da bunday vosita kam: `Promise` va `await` shartni kutadi, lekin bu bitta thread'ning navbati. Haqiqiy thread uyg'otish uchun `Atomics.wait/notify` (SharedArrayBuffer ustida).

## Xulosa

- `Condvar` + `Mutex`: holat Mutex ichida, Condvar faqat uyg'otish. `wait` guard'ni iste'mol qilib yangisini qaytaradi; lock'siz kutish tip darajasida imkonsiz.
- Spurious wakeup tufayli shart har uyg'onishda qayta tekshiriladi: `wait_while` yoki sikl. Notify yo'qolishi mumkin, shuning uchun shartning o'zi holatda saqlanadi.
- `notify_one` bitta, `notify_all` hammani uyg'otadi; yopish va eshik ochish kabi hodisalar uchun `notify_all`.
- `Barrier::new(n)` n ta thread'ni uchrashtiradi; aynan bittasi `is_leader()`. Ishtirokchi chiqib ketsa qolganlar osilib qoladi.
- `OnceLock` (1.70) va `LazyLock` (1.80) global qiymatni thread-safe bir marta initsializatsiya qiladi; `OnceCell` va `LazyCell` `static`da E0277 beradi.
- `LazyLock` init'i panic qilsa tiklanmas zaharlanadi; oddiy navbat uchun kanal Condvar'dan soddaroq.
