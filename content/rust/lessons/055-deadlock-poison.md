---
n: 55
slug: deadlock-poison
title: "Deadlock, lock poisoning va lock dizayni"
summary: "Deadlock'ning to'rt sababi va uni lock tartibi bilan oldini olish, bir thread'ning o'zini bloklashi, lock poisoning (PoisonError, into_inner, clear_poison) qachon va qanday tutiladi, MutexGuard nega Send emas va ishlab chiqarish servisi uchun lock dizayni qoidalari."
duration: 50
sources:
  - id: rust-std
    note: "std::sync::Mutex va RwLock hujjatlari: Poisoning bo'limi (advisory xususiyati, PoisonError::into_inner, clear_poison), lock'ni ichma-ich olish haqidagi ogohlantirishlar; std::sync::poison va nonpoison modullari"
  - id: atomics-book
    note: "1-bob (Basics of Rust Concurrency): Lock Poisoning bo'limi; Mutex guard'ining yashash muddati va 'Locking: Mutexes and RwLocks' bo'limi"
  - id: rust-nomicon
    note: "Races bo'limi (Data Races and Race Conditions): Rust data race'ni oldini oladi, lekin umumiy race condition va deadlock'dan himoya qilmaydi"
quiz:
  - q: "T1: lock(A) so'ng lock(B). T2: lock(B) so'ng lock(A). Eng ishonchli tuzatish qaysi?"
    options:
      - "Ikkala Mutex'ni ham RwLock bilan almashtirib, `write()` bilan lock olish"
      - "Ikkala thread ham ikkala lock'ni doim bir xil global tartibda olishi kerak"
      - "Ikki lock orasiga `sleep` qo'yib, thread'lar to'qnashuvining oldini olish"
      - "`lock().unwrap()` o'rniga `unwrap_or_else(PoisonError::into_inner)` yozish"
    answer: 1
    explain: "Deadlock sikli (T1 B'ni kutadi, T2 A'ni kutadi) tsiklni bartaraf qiladigan yagona tartib bilan yo'qoladi. RwLock bu muammoni hal qilmaydi (writer'lar baribir bir-birini kutadi), sleep tasodifiy yashiradi, unwrap_or_else poisoning bilan bog'liq."
  - q: "Thread Mutex guard'ini ushlab turgan paytda panic qildi. Keyin boshqa thread `m.lock()` chaqirsa nima bo'ladi?"
    options:
      - "Abadiy kutadi, chunki panic bo'lgan thread lock'ni ochmay qoladi"
      - "`lock()` chaqiruvining o'zi panic qiladi, ma'lumotni qutqarib bo'lmaydi"
      - "`Ok(guard)` qaytadi: unwind lock'ni ochgan, panic esa iz qoldirmaydi"
      - "Err(PoisonError) qaytadi, `into_inner()` guard'ni beradi"
    answer: 3
    explain: "Guard unwind paytida drop qilinadi (lock ochiladi), lekin Mutex zaharlangan deb belgilanadi. lock() `Err(PoisonError)` qaytaradi, unwrap() esa panic qiladi; PoisonError guard'ni ichida saqlaydi, uni e.into_inner() bilan olish mumkin. Poisoning faqat ogohlantirish (advisory): ma'lumot noizchil (invariant buzilgan bo'lishi mumkin) degani."
  - q: "`let g = m.lock().unwrap(); thread::spawn(move || println!(\"{}\", *g));` nega kompilyatsiya bo'lmaydi?"
    options:
      - "MutexGuard Send emas, uni boshqa thread'ga ko'chirib yuborib bo'lmaydi"
      - "MutexGuard Display emas, shuning uchun uni `println!` chiqara olmaydi"
      - "Mutex Arc ichiga o'ralmagan bo'lsa, undan guard olishning o'zi mumkin emas"
      - "`move` closure ichida `*g` orqali guard'ni deref qilish taqiqlangan"
    answer: 0
    explain: "MutexGuard: !Send (50-darsdagi jadval), xato E0277. Sabab: ba'zi platformalarda lock'ni faqat uni olgan thread ocha oladi. Guard'ni yuborish o'rniga, ma'lumotni clone/copy qilib yuboring yoki Arc<Mutex<T>> ni thread'ga bering."
  - q: "Servis har so'rovda `Mutex<Vec<Event>>`ni lock qiladi va lock ushlab turgan holda tashqi callback `on_event(&event)` ni chaqiradi. Eng xavfli oqibat?"
    options:
      - "Callback sekin ishlasa, faqat shu so'rovning javobi biroz kechikadi, xolos"
      - "Callback ichida lock olinsa, self-deadlock yoki lock tartibi buzilishi mumkin"
      - "Callback Send bo'lmagani uchun lock ostida chaqirilganda data race beradi"
      - "MutexGuard tirikligida closure chaqirilsa, lock muddatidan oldin ochiladi"
    answer: 1
    explain: "Begona kod nima qilishini bilmaysiz: u bir xil lock'ni olsa (self-deadlock), boshqa lock'ni olsa (tartib buziladi, tsikl) yoki sekin I/O qilsa (hamma kutadi). Qoida: lock ushlab turib begona kodni chaqirmang; ma'lumotni lock ichida oling (clone/take), lock'ni tashlang, keyin callback'ni chaqiring."
  - q: "Poisoned Mutex'dan keyin `unwrap_or_else(PoisonError::into_inner)` qachon oqilona (ma'qul) qaror?"
    options:
      - "Deyarli har doim: poisoning'ni e'tiborsiz qoldirish xavfsiz odat"
      - "Bunday holat yo'q: poisoned ma'lumotni qayta ishlatish UB beradi"
      - "Mutex ichidagi tip Copy bo'lsa, masalan `Mutex<i32>` kabi holatda"
      - "Invariant buzilishi mumkin bo'lmasa yoki holatni o'zingiz tiklasangiz"
    answer: 3
    explain: "Poisoning buzilgan invariant xavfi haqida ogohlantiradi. Agar amal yarim holatda qolishi mumkin bo'lmasa (masalan, bitta push) yoki siz holatni tekshirish va tiklash mantig'ini yozsangiz, into_inner ma'qul. Murakkab invariantli holatda (ikki yozuv birga o'zgarishi kerak) panic'ni tarqatish yoki holatni tekshirish xavfsizroq. Bu qaror holatga bog'liq."
  - q: "Ikki hisob o'rtasida o'tkazma: `transfer(a, b)` va parallel `transfer(b, a)`. Qaysi dizayn deadlock'dan xoli?"
    options:
      - "Har transfer avval 'from', keyin 'to' hisobni lock qiladi"
      - "Har transfer avval 'to', keyin 'from'ni lock qiladi"
      - "Har transfer lock'larni yo'nalishidan qat'i nazar hisob id'sining o'sish tartibida oladi"
      - "Har transfer 'from'ni lock qiladi, 'to' uchun try_lock qilib, bo'lmasa kutmaydi (lekin hech qachon qayta urinmaydi)"
    answer: 2
    explain: "Har doim 'from'dan yoki har doim 'to'dan boshlash yo'nalishga bog'liq: qarama-qarshi transfer'lar hisoblarni teskari tartibda oladi va deadlock bo'lishi mumkin. Id bo'yicha tartib hamma uchun bir xil, shuning uchun tsikl hosil bo'lmaydi. try_lock'li, qayta urinmaydigan yechim deadlock'ni yo'q qiladi, lekin o'tkazmani bajarmay qoldiradi, bu to'g'ri dizayn emas."
task:
  title: "Zaharlangan Mutex'dan tiklanadigan registr"
  prompt: |
    `Registry` qurilma id'larini Mutex ichidagi `Vec<String>`da saqlaydi. Worker thread ro'yxatga yozayotib panic qilsa, Mutex zaharlanadi va starter versiyadagi `register`/`count` har safar `unwrap()` tufayli panic qiladi: bitta xato butun servisni to'xtatadi.

    Vazifa: (1) `register` va `count`ni zaharlanishga chidamli qiling (`PoisonError::into_inner`). (2) `reset_if_poisoned(&self) -> bool` ni yozing: Mutex zaharlangan bo'lsa, bo'sh (yaroqsiz) id'larni ro'yxatdan olib tashlasin, zaharni `clear_poison` bilan tozalasin va `true` qaytarsin; zaharlanmagan bo'lsa hech narsa qilmasdan `false`. Starter testlari hozir yiqiladi: ularni o'tkazing. Imzolarni o'zgartirmang.
  lang: rust
  starter: |
    use std::sync::Mutex;

    pub struct Registry {
        devices: Mutex<Vec<String>>,
    }

    impl Registry {
        pub fn new() -> Self {
            Registry {
                devices: Mutex::new(Vec::new()),
            }
        }

        pub fn register(&self, id: &str) {
            self.devices.lock().unwrap().push(id.to_string());
        }

        pub fn count(&self) -> usize {
            self.devices.lock().unwrap().len()
        }

        /// Zaharlangan bo'lsa: yaroqsiz (bo'sh) yozuvlarni olib tashlaydi, zaharni tozalaydi va true qaytaradi.
        pub fn reset_if_poisoned(&self) -> bool {
            // TODO
            false
        }
    }

    fn main() {
        let r = Registry::new();
        r.register("truck-1");
        println!("{}", r.count());
    }

    #[cfg(test)]
    mod tests {
        use super::*;
        use std::thread;

        fn poison(r: &Registry) {
            let _ = thread::scope(|s| {
                s.spawn(|| {
                    let mut g = r.devices.lock().unwrap();
                    g.push(String::new());
                    panic!("registratsiya yarmida uzildi");
                })
                .join()
            });
        }

        #[test]
        fn survives_poison() {
            let r = Registry::new();
            r.register("a");
            poison(&r);
            assert!(r.devices.is_poisoned());
            r.register("b");
            assert_eq!(r.count(), 3);
        }

        #[test]
        fn reset_cleans_and_clears() {
            let r = Registry::new();
            r.register("a");
            assert!(!r.reset_if_poisoned());
            poison(&r);
            assert!(r.reset_if_poisoned());
            assert!(!r.devices.is_poisoned());
            assert_eq!(r.count(), 1);
            assert!(!r.reset_if_poisoned());
        }
    }
  solution: |
    use std::sync::{Mutex, PoisonError};

    pub struct Registry {
        devices: Mutex<Vec<String>>,
    }

    impl Registry {
        pub fn new() -> Self {
            Registry {
                devices: Mutex::new(Vec::new()),
            }
        }

        pub fn register(&self, id: &str) {
            self.devices
                .lock()
                .unwrap_or_else(PoisonError::into_inner)
                .push(id.to_string());
        }

        pub fn count(&self) -> usize {
            self.devices
                .lock()
                .unwrap_or_else(PoisonError::into_inner)
                .len()
        }

        /// Zaharlangan bo'lsa: yaroqsiz yozuvlarni olib tashlaydi, zaharni tozalaydi va true qaytaradi.
        pub fn reset_if_poisoned(&self) -> bool {
            if !self.devices.is_poisoned() {
                return false;
            }
            let mut guard = self.devices.lock().unwrap_or_else(PoisonError::into_inner);
            guard.retain(|id| !id.is_empty());
            drop(guard);
            self.devices.clear_poison();
            true
        }
    }

    fn main() {
        let r = Registry::new();
        r.register("truck-1");
        println!("{}", r.count());
    }

    #[cfg(test)]
    mod tests {
        use super::*;
        use std::thread;

        fn poison(r: &Registry) {
            let _ = thread::scope(|s| {
                s.spawn(|| {
                    let mut g = r.devices.lock().unwrap();
                    g.push(String::new());
                    panic!("registratsiya yarmida uzildi");
                })
                .join()
            });
        }

        #[test]
        fn survives_poison() {
            let r = Registry::new();
            r.register("a");
            poison(&r);
            assert!(r.devices.is_poisoned());
            r.register("b");
            assert_eq!(r.count(), 3);
        }

        #[test]
        fn reset_cleans_and_clears() {
            let r = Registry::new();
            r.register("a");
            assert!(!r.reset_if_poisoned());
            poison(&r);
            assert!(r.reset_if_poisoned());
            assert!(!r.devices.is_poisoned());
            assert_eq!(r.count(), 1);
            assert!(!r.reset_if_poisoned());
        }
    }
  solutionNotes: |
    - `lock().unwrap_or_else(PoisonError::into_inner)` zaharlangan Mutex'dan guard'ni oladi: `PoisonError` guard'ni ichida saqlaydi. Poisoning faqat ogohlantirish, ma'lumotga kirish baribir mumkin.
    - Ma'lumot tiklanishdan oldin tekshirilishi kerak: panic bo'lgan thread bo'sh id qo'shgan, shuning uchun `reset_if_poisoned` yaroqsiz yozuvlarni (`retain(|id| !id.is_empty())`) tozalaydi. Tozalashsiz poison'ni o'chirish ogohlantirishni yashiradi, xatoni tuzatmaydi.
    - `clear_poison` (Rust 1.77 dan) guard tashlangandan keyin chaqiriladi (`drop(guard)`): shu tartibda guard ushlab turilgan paytda holat boshqa thread'larga ko'rinmaydi va lock'ni qayta olish bilan deadlock bo'lmaydi.
    - `is_poisoned()` oldindan tekshiriladi: zaharlanmagan registrda funksiya hech narsa qilmaydi va `false` qaytaradi, ikkinchi chaqiruvda ham (poison allaqachon tozalangan).
    - Bu strategiya faqat invariant oddiy bo'lganda ma'qul: bu yerda har id mustaqil. Ikki yozuv birga o'zgarishi kerak bo'lgan holatda tiklash mantig'i murakkabroq yoki panic'ni tarqatgan ma'qul.
  checklist:
    - "`register` va `count` zaharlangan Mutex'da panic qilmaydi"
    - "`reset_if_poisoned` bo'sh id'larni olib tashlaydi"
    - "Zaharlanmagan holatda `false` qaytadi va holat o'zgarmaydi"
    - "`clear_poison` guard tashlangandan keyin chaqirilgan"
    - "Imzolar va `Registry` tuzilmasi o'zgarmagan"
---

## Muammo

51-54 darslarda lock, kanal va atomic'larni ko'rdik. Ularning hammasi bir xil xavfga ega: noto'g'ri ishlatilsa, dastur xato bermaydi, qotib qoladi. Servis so'rovlarni qabul qilishdan to'xtaydi, CPU 0%, log jim, thread'lar tirik. Bu deadlock, va u production'da eng yomon xato turlaridan: takrorlash qiyin, faqat yuklama ostida chiqadi, yechim kodni qayta o'ylashni talab qiladi.

Ikkinchi muammo: thread lock ushlab turib panic qilsa nima bo'ladi? Himoyalanayotgan ma'lumot yarim o'zgargan holatda qolgan bo'lishi mumkin. Boshqa thread'lar uni ishonib o'qisa, noto'g'ri qiymatlar tarqaladi. Rust bunga lock poisoning bilan javob beradi: lock "zaharlanadi" va keyingi `lock()` chaqiruvlari bu haqda xabar beradi.

Nomicon'ning "Data Races and Race Conditions" bo'limi chegarani aniq qo'yadi: safe Rust'da data race (UB) mumkin emas, lekin umumiy race condition'lardan, jumladan deadlock'dan, Rust himoya qilmaydi. Bu mantiqiy xato, uni tip tizimi ko'rmaydi. Bu dars deadlock'ning sabablarini va undan saqlanish qoidalarini, poisoning'ni qachon tutish va qachon tarqatish kerakligini, va lock dizaynining umumiy qoidalarini beradi.

## Asosiy g'oya

### Deadlock: to'rt shart

Deadlock uchun to'rt shart bir vaqtda bajarilishi kerak (klassik Coffman shartlari): resurs bir vaqtda faqat bitta thread'da (mutual exclusion), thread bitta resursni ushlab turib boshqasini kutadi (hold and wait), resurs majburan olib qo'yilmaydi (no preemption) va kutish tsikl hosil qiladi (circular wait). Mutex birinchi uch shartni o'zi beradi. Amalda deadlock'dan saqlanish aksar to'rtinchisini yo'qotishdir: kutish tsikli bo'lmasligi kerak.

```mermaid
flowchart LR
    T1["Thread 1"] -- "ushlab turadi" --> A["lock A"]
    T1 -. "kutadi" .-> B["lock B"]
    T2["Thread 2"] -- "ushlab turadi" --> B
    T2 -. "kutadi" .-> A
```

Ikki turdagi deadlock ko'p uchraydi.

**1. O'zini bloklash.** Bir thread bir Mutex'ni ikkinchi marta lock qiladi. std hujjati aniq: thread o'zi ushlab turgan lock'ni qayta olishga urinsa, `lock` panic qilishi yoki deadlock bo'lishi mumkin, aniq xatti-harakat kafolatlanmagan. Odatda bu yashirin: bir funksiya lock oladi va ichkaridan boshqa funksiyani chaqiradi, u ham xuddi shu lock'ni oladi. 51-darsdagi `if let` temporary tuzog'i (edition 2021) ham shu turdan.

**2. Teskari tartib.** T1 A'ni, so'ng B'ni oladi; T2 B'ni, so'ng A'ni. Agar T1 A'ni, T2 B'ni olib ulgursa, ikkalasi ham abadiy kutadi.

Bunday dasturni ishga tushirib bo'lmaydi (u qotadi), shuning uchun mexanizmni `try_lock` bilan ko'rsatamiz: `try_lock` kutmaydi va band bo'lsa `Err` qaytaradi, shu orqali "lock() bu yerda abadiy kutardi" holatini deterministik tarzda ko'ramiz. Ikkita `Barrier` ikkala thread birinchi lock'ni ushlab turganida va ikkinchisini sinab ko'rganida uchrashishini kafolatlaydi.

```rust run
use std::sync::{Arc, Barrier, Mutex};
use std::thread;

fn main() {
    // Bir thread'da o'zini bloklash: ikkinchi lock() deadlock yoki panic bo'lardi.
    let m = Mutex::new(0);
    let first = m.lock().unwrap();
    println!("ikkinchi lock olinadimi: {}", m.try_lock().is_ok());
    drop(first);

    // Ikki thread, teskari tartib: har biri birinchi lock'ni ushlab turadi.
    let a = Arc::new(Mutex::new("A"));
    let b = Arc::new(Mutex::new("B"));
    // Ikkita uchrashuv nuqtasi: birinchisi "ikkalasi ham birinchi lock'ni oldi",
    // ikkinchisi "ikkalasi ham ikkinchisini sinab ko'rdi".
    let held = Arc::new(Barrier::new(2));
    let tried = Arc::new(Barrier::new(2));

    let t1 = {
        let (a, b) = (Arc::clone(&a), Arc::clone(&b));
        let (held, tried) = (Arc::clone(&held), Arc::clone(&tried));
        thread::spawn(move || {
            let _ga = a.lock().unwrap();
            held.wait();
            // lock() bu yerda abadiy kutardi; try_lock holatni ko'rsatadi.
            let blocked = b.try_lock().is_err();
            tried.wait();
            blocked
        })
    };
    let t2 = {
        let (a, b) = (Arc::clone(&a), Arc::clone(&b));
        let (held, tried) = (Arc::clone(&held), Arc::clone(&tried));
        thread::spawn(move || {
            let _gb = b.lock().unwrap();
            held.wait();
            let blocked = a.try_lock().is_err();
            tried.wait();
            blocked
        })
    };

    let r1 = t1.join().unwrap();
    let r2 = t2.join().unwrap();
    println!("1-thread ikkinchi lock'ni ola olmadi: {r1}");
    println!("2-thread ikkinchi lock'ni ola olmadi: {r2}");
    println!("lock() ishlatilsa ikkalasi ham abadiy kutardi: deadlock");
}
```

```text
ikkinchi lock olinadimi: false
1-thread ikkinchi lock'ni ola olmadi: true
2-thread ikkinchi lock'ni ola olmadi: true
lock() ishlatilsa ikkalasi ham abadiy kutardi: deadlock
```

Birinchi qator: o'zi ushlab turgan lock'ni `try_lock` bilan olishga urinish `false` (band). Agar `lock()` chaqirilsa, bu o'zini bloklash bo'lardi. Keyingi ikki qator: ikkala thread ham ikkinchi lock'ni ola olmadi, chunki ikkinchisi uni ushlab turibdi. `lock()` bilan yozilgan haqiqiy kodda bu aynan deadlock. Natija har safar bir xil, chunki `Barrier` tartibni qat'iy belgilaydi.

### Davo: yagona lock tartibi

Tsiklni yo'q qilishning eng ishonchli yo'li: barcha thread'lar bir nechta lock'ni bir xil global tartibda olsin. Lock'lar o'rtasida tartib (hierarchy) belgilanadi (masalan, id yoki indeks bo'yicha o'sish) va uni buzish kodda xato hisoblanadi. Klassik misol: ikki hisob o'rtasida o'tkazma. `transfer(a, b)` va `transfer(b, a)` bir vaqtda ishlashi mumkin, shuning uchun "avval from, keyin to" tartibi deadlock beradi. Yechim: yo'nalishdan qat'i nazar, id kichigi birinchi lock qilinadi.

```rust run
use std::sync::{Arc, Mutex};
use std::thread;

struct Account {
    id: usize,
    balance: Mutex<i64>,
}

/// Lock'lar doim id o'sish tartibida olinadi: teskari tartib hech qachon yuzaga kelmaydi.
fn transfer(accounts: &[Account], from: usize, to: usize, amount: i64) -> bool {
    if from == to {
        return false;
    }
    let (first, second) = if accounts[from].id < accounts[to].id {
        (&accounts[from], &accounts[to])
    } else {
        (&accounts[to], &accounts[from])
    };
    let mut g1 = first.balance.lock().unwrap();
    let mut g2 = second.balance.lock().unwrap();
    let (src, dst) = if first.id == accounts[from].id {
        (&mut *g1, &mut *g2)
    } else {
        (&mut *g2, &mut *g1)
    };
    if *src < amount {
        return false;
    }
    *src -= amount;
    *dst += amount;
    true
}

fn main() {
    let accounts: Arc<Vec<Account>> = Arc::new(
        (0..4)
            .map(|id| Account {
                id,
                balance: Mutex::new(1000),
            })
            .collect(),
    );

    let handles: Vec<_> = (0..4)
        .map(|t| {
            let accounts = Arc::clone(&accounts);
            thread::spawn(move || {
                for i in 0..500 {
                    let from = (t + i) % 4;
                    let to = (t + 2 * i + 1) % 4;
                    transfer(&accounts, from, to, 7);
                }
            })
        })
        .collect();
    for h in handles {
        h.join().unwrap();
    }

    let total: i64 = accounts.iter().map(|a| *a.balance.lock().unwrap()).sum();
    println!("umumiy balans: {total}");
}
```

```text
umumiy balans: 4000
```

To'rtta thread har biri 500 marta turli hisoblar orasida o'tkazma qiladi, yo'nalishlar aralash. Deadlock yo'q va jami balans doim 4000: o'tkazma bir lock ostida ikkala hisobni o'zgartiradi (bo'linmas), shuning uchun pul yo'qolmaydi yoki paydo bo'lmaydi.

Tafsilotlar: `first`/`second` id bo'yicha tanlanadi, so'ng qaysi guard `from`, qaysi biri `to` ekani aniqlanadi. Bu qo'shimcha mantiq tartibni saqlash narxi. `from == to` alohida holat: bitta Mutex'ni ikki marta lock qilish o'zini bloklash bo'lardi, shuning uchun u oldindan rad etiladi. Id o'rniga hisob manzilini (pointer) ham ishlatish mumkin, lekin id soddaroq va aniqroq.

## Chuqurroq: lock poisoning

### Mexanizm

`Mutex` `lock()` natijasi `Result<MutexGuard, PoisonError<MutexGuard>>`. Thread lock ushlab turgan paytda panic qilsa, stack unwind bo'ladi, guard drop qilinadi (lock ochiladi), lekin Mutex "zaharlangan" deb belgilanadi. Keyingi `lock()` va `try_lock()` `Err(PoisonError)` qaytaradi. Kitob (1-bob) sababni tushuntiradi: bu ma'lumotni nomuvofiq holatda qoldirmaslik uchun mexanizm. Masalan, 100 ga bo'linadigan qiymat saqlanishi kerak, thread yarim yo'lda panic qilsa, qiymat kutilmagan holatda qoladi.

std hujjatidagi muhim jihatlar:

- Ko'pchilik kod `unwrap()` chaqiradi: panic zanjir bo'ylab tarqaladi va noto'g'ri invariant ko'rinmaydi.
- Poisoning faqat ogohlantirish (advisory): `PoisonError::into_inner()` guard'ni qaytaradi va ma'lumotga baribir kirish mumkin.
- `RwLock` faqat writer (eksklyuziv lock) panic qilganda zaharlanadi; reader panic'i uni zaharlamaydi.
- Panic aniqlash mukammal emas: lock panic davomida olingan bo'lsa (masalan, `Drop` ichida), yoki begona (foreign) exception'lar zaharlamaydi. `unsafe` kod xavfsizlik uchun poisoning'ga tayana olmaydi.
- `is_poisoned()` holatni tekshiradi; `clear_poison()` (Rust 1.77 dan, Mutex va RwLock uchun) zaharni tozalaydi.

Quyidagi dastur butun siklni ko'rsatadi: worker ma'lumotga `40` qo'shib, panic qiladi; asosiy thread xatoni ko'radi, ma'lumotni tekshiradi, noto'g'ri yozuvni tuzatadi va zaharni tozalaydi.

```rust run
use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let stats = Arc::new(Mutex::new(vec![10u32, 20, 30]));

    let worker = {
        let stats = Arc::clone(&stats);
        thread::spawn(move || {
            let mut guard = stats.lock().unwrap();
            guard.push(40);
            panic!("datchik xatosi lock ushlab turilganda");
        })
    };
    let result = worker.join();
    println!("worker panic qildi: {}", result.is_err());

    println!("zaharlanganmi: {}", stats.is_poisoned());
    match stats.lock() {
        Ok(_) => println!("lock ok"),
        Err(e) => {
            println!("lock Err: {e}");
            // Poisoning faqat ogohlantirish: ma'lumotga baribir kirish mumkin.
            let guard = e.into_inner();
            println!("ma'lumot: {:?}", *guard);
        }
    }

    // Holat tekshirilgach, zaharni tozalash (Rust 1.77 dan).
    stats.clear_poison();
    println!("tozalangach: {}", stats.is_poisoned());
    stats.lock().unwrap().retain(|&x| x != 40);
    println!("tiklangan holat: {:?}", stats.lock().unwrap());
}
```

```text
worker panic qildi: true
zaharlanganmi: true
lock Err: poisoned lock: another task failed inside
ma'lumot: [10, 20, 30, 40]
tozalangach: false
tiklangan holat: [10, 20, 30]
```

Stdout'dan tashqari, panic xabari stderr'ga chiqadi. Kodning mantiqi: `join()` `Err` qaytaradi (49-dars), `is_poisoned()` `true`; `lock()` `Err(e)`, `e.into_inner()` esa guard'ni beradi va panic oldidan qo'shilgan `40` ko'rinadi. Bu qiymat "yaroqsiz" deb hisoblangani uchun olib tashlanib, `clear_poison()` bilan holat qayta yaroqli deb belgilangan. Ketma-ketlik muhim: avval holatni tekshirish va tuzatish, keyin zaharni tozalash.

### Tutish yoki tarqatish

Qaror ma'lumotning invariantlariga bog'liq:

- **Tarqatish (`unwrap()`):** invariant murakkab (ikki maydon birga o'zgarishi kerak, moliyaviy summa), yarim holat xavfli. Bir thread panic qilsa, boshqa thread'lar ham panic qiladi: xato ko'rinadigan va tezda to'xtaydigan bo'ladi. Bu default va ko'pincha to'g'ri.
- **Tutish (`into_inner`):** har amal yagona, alohida yaroqli (masalan, hisoblagich yoki keshga bitta yozuv qo'shish), yoki siz holatni tekshirib tiklaysiz (yuqoridagi misol). Servis uchun bitta thread panic'i hamma narsani to'xtatmasligi kerak bo'lganda.
- **Mutex'ni poisoning'siz ishlatish:** std'da `std::sync::nonpoison` moduli bor, lekin u hozir barqaror emas (`sync_nonpoison` feature gate'i ostida). Barqaror Rust'da poisoning'ni `into_inner` bilan chetlab o'tasiz yoki boshqa kutubxonalar lock'laridan foydalanasiz.

Muhim ogohlantirish: poisoning panic'dan keyin boshqa thread'lar o'z xatolarini ko'rsin degan mexanizm, undan xavfsizlik uchun (ayniqsa `unsafe` kodda) tayanib bo'lmaydi, chunki aniqlash mukammal emas.

### MutexGuard Send emas

Lock dizaynida yana bir qoida tip tizimida: guard'ni boshqa thread'ga yuborish mumkin emas. 50-darsdagi jadvalda `MutexGuard` Send emas deb belgilangan edi:

```rust
use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let balance = Arc::new(Mutex::new(100i64));
    let guard = balance.lock().unwrap();
    let handle = thread::spawn(move || {
        println!("{}", *guard);
    });
    handle.join().unwrap();
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0277]: `std::sync::MutexGuard<'_, i64>` cannot be sent between threads safely
   --> a1.rs:7:32
    |
  7 |       let handle = thread::spawn(move || {
    |                    ------------- ^------
    |                    |             |
    |  __________________|_____________within this `{closure@a1.rs:7:32: 7:39}`
    | |                  |             
    = help: within `{closure@a1.rs:7:32: 7:39}`, the trait `Send` is not implemented for `std::sync::MutexGuard<'_, i64>`
note: required because `guard` is used within this closure
```

Sabab: lock'ni ochish shu lock'ni olgan thread'ning ishi bo'lishi mumkin (ba'zi platformalarda talab), shuning uchun guard thread'ga bog'langan. Bu qoida "lock ushlab turib boshqa thread'ga o'tish" kabi yomon dizaynlarni to'sadi. Kerak bo'lsa, guard'dan ma'lumotni nusxa qilib oling (`*guard` Copy bo'lsa) va nusxani yuboring, yoki `Arc<Mutex<_>>` ni thread'ga bering.

## Chuqurroq: lock dizayni qoidalari

Quyidagi qoidalar yuqoridagi barcha muammolarning amaliy xulosasi:

1. **Lock'ni qisqa ushlang.** Ichkarida faqat ma'lumotni o'qish yoki yozish. I/O, sleep, katta hisob va tashqi so'rovni lock tashqarisida bajaring (51-dars).
2. **Lock ushlab turib begona kodni chaqirmang.** Callback, trait metodi, `println!` (u stdout lock oladi) va boshqa lock'li funksiyalar nima qilishini bilmaysiz. Ma'lumotni oling (`clone`, `mem::take`), guard'ni tashlang, keyin chaqiring.
3. **Lock tartibi hujjatlashtirilgan va yagona bo'lsin.** Bir nechta lock zarur bo'lsa, tartibni kodda (masalan, id bo'yicha) belgilang va izohlang. Mumkin bo'lsa, bir vaqtda ikkita lock kerak bo'lmaydigan tarzda ma'lumotni qayta tuzing (masalan, ikkala hisobni bitta Mutex ichiga qo'yish yoki hisoblarni shard'lash).
4. **Kutish operatsiyalarini lock bilan aralashtirmang.** Lock ushlab turib `join()`, `recv()` yoki boshqa thread'dan natija kutish: kutilayotgan thread shu lock'ni olishi kerak bo'lsa, bu deadlock. Kanalga `send` (sync_channel to'lganida bloklaydi, 52-dars) ham shu qatorda.
5. **`try_lock` va timeout deadlock'ni aniqlashga yordam beradi.** `lock()` o'rniga `try_lock()` bilan qayta urinish, yoki Condvar'ning `wait_timeout` varianti (54-dars) qotib qolishni logda ko'rinadigan xatoga aylantiradi. Bu davo emas, diagnostika.
6. **Granulyarlik.** Bitta katta lock oddiy lekin sekin; ko'p mayda lock tez lekin deadlock xavfi yuqori. Avval oddiy variantni (bitta lock) yozing, o'lchov ko'rsatsa bo'laklarga ajrating (85-dars).
7. **Poisoning siyosatini oldindan belgilang.** Har `lock().unwrap()` bu qarorni yashirin qiladi. Qaysi Mutex'lar tarqatadi, qaysilari tiklaydi: bir joyda (yordamchi funksiyada) hal qiling.

## Misol: callback'ni lock tashqarisida chaqirish

2-qoidani amalda ko'ramiz. `Registry` handler nomlarini `Mutex<Vec<String>>`da saqlaydi va `notify_all` har handler uchun callback chaqiradi. Callback ichida yangi handler qo'shilishi mumkin, ya'ni u xuddi shu Mutex'ni oladi. Agar `notify_all` ro'yxatni lock ushlab turib aylansa, birinchi `add` chaqiruvi `lock()`da qotib qolardi (bir thread'li self-deadlock). Shuning uchun ro'yxat lock ichida `clone` qilinadi, guard bir ifodaning oxirida tashlanadi va callback'lar nusxa ustida, lock'siz ishlaydi.

```rust run
use std::sync::Mutex;

struct Registry {
    handlers: Mutex<Vec<String>>,
}

impl Registry {
    fn notify_all(&self, event: &str, call: impl Fn(&str, &str)) {
        // Lock ichida faqat nusxa olinadi, callback lock tashqarisida chaqiriladi.
        let names: Vec<String> = self.handlers.lock().unwrap().clone();
        for name in &names {
            call(name, event);
        }
    }

    fn add(&self, name: &str) {
        self.handlers.lock().unwrap().push(name.to_string());
    }
}

fn main() {
    let reg = Registry {
        handlers: Mutex::new(vec!["log".to_string()]),
    };
    // Callback ichida yana lock olinadi: nusxa olingani uchun deadlock yo'q.
    reg.notify_all("start", |name, event| {
        println!("{name} <- {event}");
        reg.add("late");
    });
    println!("{:?}", reg.handlers.lock().unwrap());
}
```

```text
log <- start
["log", "late"]
```

Birinchi qator: callback `log` handler'i uchun chaqirildi. Ikkinchi qator: callback ichidagi `reg.add("late")` lock'ni muammosiz oldi, chunki `notify_all` guard'ni allaqachon tashlagan edi. Narxi: callback faqat nusxa ko'radi, ya'ni `late` shu `notify_all` aylanishida chaqirilmaydi. Bu odatda to'g'ri kelishuv: lock ichida begona kodni ishlatishdan ko'ra, "snapshot semantikasi" bilan yashash xavfsizroq.

## Qachon qo'llamaslik kerak

- **Poisoning'ni "bezovta qiladi" deb ommaviy o'chirish.** Har joyda `unwrap_or_else(PoisonError::into_inner)` yozish xatoni yashiradi: buzilgan holat bilan ishlashda davom etasiz. Faqat invariant oddiy bo'lganda yoki tiklash mantig'i bor bo'lganda.
- **try_lock'ni asosiy mexanizm qilish.** Band lock bilan "keyinroq urinaman" tsikli busy-wait'ga aylanadi. Haqiqiy kutish uchun Condvar (54-dars).
- **Bir nechta lock'ni "ehtiyot shart" bilan olish.** Har ehtiyot lock yangi deadlock imkoniyatidir. Bitta lock yetarli bo'lsa, ikkinchisini qo'shmang.
- **Deadlock'ni testlar bilan ishonish.** Testlar o'tishi deadlock yo'qligini isbotlamaydi: u faqat ma'lum tartib va yuklamada chiqadi. Tartibni dizaynda kafolatlang.
- **Lock tartibini faqat izohga tayanish.** Imkon bo'lsa tartibni tip yoki funksiya orqali majburlang (masalan, `transfer` funksiyasi lock'larni o'zi oladi, tashqaridan bermaydi).

## Boshqa tillar bilan: Go, Java va C++

Go'da `sync.Mutex` poisoning'siz: goroutine panic qilsa va `defer Unlock` bo'lsa, lock ochiladi va hech kim xabar topmaydi; `defer` bo'lmasa lock abadiy band qoladi (Go kursining 44-darsiga qarang). Rust'da poisoning aynan shu "jim buzilgan holat" xavfini ko'rinadigan qiladi. Go'ning runtime'i "all goroutines are asleep - deadlock!" xatosini faqat barcha goroutine'lar bloklangan holatda aniqlaydi; qisman deadlock'ni (servis boshqa goroutine'lar bilan tirik) aniqlamaydi. Rust'da bunday umumiy detektor std'da yo'q.

Java'da `synchronized` bloklar panic (exception) paytida lock'ni qo'yib yuboradi va poisoning yo'q; deadlock'ni `jstack` thread dump ko'rsatadi. C++ da `std::scoped_lock` bir nechta mutex'ni deadlock'siz oladi (ichida algoritm bor); std Rust'da unga to'g'ridan-to'g'ri o'xshash vosita yo'q, shuning uchun tartibni o'zingiz belgilaysiz.

## Xulosa

- Rust data race'ni taqiqlaydi, lekin deadlock va boshqa mantiqiy race'larni emas; ular dizayn bilan oldini olinadi.
- Deadlock: kutish tsikli. Eng ishonchli davo: bir nechta lock'ni hamma thread'lar yagona global tartibda olsin (masalan, id bo'yicha); o'zini bloklashdan saqlaning (bir lock'ni ikki marta olmang).
- Lock ushlab turgan thread panic qilsa, Mutex zaharlanadi: `lock()` `Err(PoisonError)` qaytaradi. Poisoning ogohlantirish: `into_inner()` ma'lumotni beradi, `clear_poison()` (Rust 1.77) tozalaydi.
- Invariant murakkab bo'lsa `unwrap()` bilan panic'ni tarqating; oddiy yoki tiklanadigan bo'lsa `into_inner` bilan tutib, holatni tekshiring. `nonpoison` hali barqaror emas.
- `MutexGuard` Send emas: guard'ni boshqa thread'ga yuborib bo'lmaydi (E0277).
- Lock'ni qisqa ushlang, ichkarida begona kod, I/O, `join` va `recv` chaqirmang; ma'lumotni oling, lock'ni tashlang, keyin ishlang.
