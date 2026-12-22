---
n: 51
slug: arc-mutex-rwlock
title: "Arc, Mutex va RwLock: umumiy holat"
summary: "Bir nechta thread'dan o'zgartiriladigan umumiy holatni Arc<Mutex<T>> bilan qurish: Mutex ma'lumotni o'z ichida saqlashi, guard va uning scope'i, temporary'lar tuzog'i (edition 2024 o'zgarishi bilan), RwLock qachon foydali va lock'ni qancha ushlab turish kerakligi."
duration: 45
sources:
  - id: rust-std
    note: "std::sync::Mutex, MutexGuard, RwLock, TryLockError, Arc hujjatlari: lock/try_lock, guard Drop'i, RwLock'ning ustuvorlik siyosati, Arc::try_unwrap va get_mut"
  - id: atomics-book
    note: "1-bob (Basics of Rust Concurrency): Shared Ownership and Reference Counting, Locking: Mutexes and RwLocks, Lock Poisoning bo'limlari"
  - id: rust-book
    note: "16-bob (Fearless Concurrency), shared-state concurrency bo'limi: Mutex<T> va Arc<T>"
quiz:
  - q: "Rust'dagi `Mutex<T>` C++ yoki Go'dagi mutex'dan qaysi muhim jihati bilan farq qiladi?"
    options:
      - "U lock olishni OS'ga murojaat qilmasdan, ancha tez bajaradi"
      - "Rust'da Mutex faqat sonlar kabi Copy tiplarni himoya qila oladi"
      - "Mutex ma'lumotni o'z ichida saqlaydi: lock'siz unga tegib bo'lmaydi"
      - "Rust'da Mutex olingan lock'ni dastur tugaguncha ushlab turadi"
    answer: 2
    explain: "C++ va Go'da mutex va uni himoya qiladigan ma'lumot alohida o'zgaruvchilar: lock olishni unutish mumkin. Rust'da `Mutex<T>` T'ni ichiga oladi va unga faqat `lock()` qaytargan guard orqali kirish mumkin, shuning uchun lock'siz kirish tip darajasida imkonsiz."
  - q: "Nima uchun `let total = Mutex::new(0); for _ in 0..3 { thread::spawn(move || { *total.lock().unwrap() += 1; }); }` kompilyatsiya bo'lmaydi?"
    options:
      - "Mutex Send emas, shuning uchun uni yangi thread ichiga o'tkazib bo'lmaydi"
      - "Mutex birinchi iteratsiyada closure'ga ko'chadi (E0382), Arc kerak"
      - "lock() faqat Mutex yaratilgan thread'da, ya'ni main'da chaqirilishi mumkin"
      - "`+=` MutexGuard orqali ishlamaydi, buning uchun AtomicU32 bo'lishi shart"
    answer: 1
    explain: "Mutex<u32>: Send, muammo Send'da emas: egalik. Har iteratsiyada closure ko'chirib olgan qiymat keyingi iteratsiyada yo'q (E0382, 'value moved into closure here, in previous iteration of loop'). Yechim: `Arc<Mutex<u32>>` va har thread uchun `Arc::clone`."
  - q: "Quyidagi kodda nima bo'ladi (edition 2021)? `if let Some(x) = queue.lock().unwrap().first().copied() { .. } else { queue.lock().unwrap().push(1); }` Edition 2024'da-chi?"
    options:
      - "Ikkala edition'da ham deadlock: guard butun if let/else davomida yashaydi"
      - "Ikkala edition'da ham ishlaydi: guard else'ga kirishdan oldin tashlanadi"
      - "2021 da kompilyatsiya xatosi chiqadi, 2024 da esa runtime'da deadlock bo'ladi"
      - "2021 da else'da deadlock, 2024 da guard else'dan oldin tashlanadi"
    answer: 3
    explain: "Edition 2024 `if let` scrutinee'dagi temporary'larni else shoxiga kirishdan oldin drop qiladi. 2021 da guard butun if let/else tugaguncha yashaydi, shuning uchun else ichidagi ikkinchi lock() o'sha thread o'zini kutadi. Bu tekshirib ko'rilgan xatti-harakat."
  - q: "`fn first(m: &Mutex<Vec<f64>>) -> &f64 { &m.lock().unwrap()[0] }` nima uchun xato (E0515)?"
    options:
      - "Guard funksiya oxirida drop bo'ladi, reference esa undan uzoq yashay olmaydi"
      - "Mutex ichidagi qiymatga reference olib bo'lmaydi, faqat clone qilinadi"
      - "f64 Copy bo'lgani uchun uni Mutex ichida reference orqali o'qib bo'lmaydi"
      - "unwrap() qiymatni egalik bilan qaytaradi, undan reference olib bo'lmaydi"
    answer: 0
    explain: "Reference guard orqali olingan, shuning uchun u guard'dan uzoq yashay olmaydi. Guard esa ifoda tugashi bilan drop qilinadi (lock ochiladi). Bu aynan lock bilan himoya qilingan ma'lumotga lock'siz reference chiqib ketishining oldini oladi. Yechim: qiymatni qaytaring (`*guard.first()...` yoki `copied()`)."
  - q: "Qachon `RwLock<T>` `Mutex<T>`dan ko'ra mosroq?"
    options:
      - "Ma'lumot kam o'zgarib, ko'p thread uni uzoq o'qisa"
      - "Ma'lumot kichik bo'lib, deyarli har bir thread unga tez-tez yozsa"
      - "Deyarli har doim: RwLock har qanday yuklamada Mutex'dan tezroq"
      - "T Sync bo'lmasa, chunki RwLock bunday tipni himoyalab beradi"
    answer: 0
    explain: "RwLock ko'p reader'ga bir vaqtda ruxsat beradi, bu faqat o'qishlar ko'p va uzoq bo'lganda foyda beradi. RwLock murakkabroq (va std hujjatiga ko'ra ustuvorlik siyosati OS'ga bog'liq), shuning uchun yozuvlar ko'p bo'lsa Mutex oddiyroq va ko'pincha tezroq. RwLock<T> Sync bo'lishi uchun T: Send + Sync kerak, shuning uchun Sync bo'lmagan T uchun Mutex mos."
  - q: "Servis har so'rovda umumiy `Mutex<Vec<Event>>`ni lock qiladi, keyin lock ushlab turilgan holda tarmoqqa ma'lumot yuboradi. Asosiy muammo nima va qanday tuzatiladi?"
    options:
      - "Mutex thread'lar orasida o'tmaydi, shuning uchun uni Arc bilan almashtirish kerak"
      - "Lock tarmoq kutishida band qoladi: ma'lumotni olib, lock'ni tashlab yuboring"
      - "Tarmoq I/O oddiy thread'larda ishlamaydi, shuning uchun kodni async qilish shart"
      - "Muammo yo'q: guard tarmoq chaqiruvi boshlanganda avtomatik tashlab yuboriladi"
    answer: 1
    explain: "Guard blok oxirigacha yashaydi, shuning uchun uzoq amal (I/O, sleep, og'ir hisob) davomida butun lock band va boshqa thread'lar bloklanadi. Qisqa kritik bo'lim qoidasi: lock ichida faqat kerakli ma'lumotni oling (clone yoki mem::take), guard'ni tashlang (blok yoki drop), ishni lock'siz bajaring."
task:
  title: "Parallel hisoblagichda lock ushlab turish vaqtini qisqartirish"
  prompt: |
    Servis har bir worker thread'da GPS nuqtalarini qayta ishlaydi va natijani umumiy `Report` ga yozadi. Starter kodi to'g'ri ishlaydi, lekin har nuqta uchun og'ir `classify` hisobini lock ichida bajaradi: butun hisob davomida boshqa worker'lar kutib turadi.

    Vazifa: `classify`ni lock'dan tashqariga chiqaring. Har thread avval o'z nuqtalarini lokal hisoblasin (lock'siz), keyin umumiy `Report`ni faqat bir marta, qisqa vaqtga lock qilib yangilasin. `Arc<Mutex<Report>>` tuzilmasini va `process` imzosini o'zgartirmang. Natija ketma-ket versiya bilan bir xil bo'lishi kerak.
  lang: rust
  starter: |
    use std::sync::{Arc, Mutex};
    use std::thread;

    #[derive(Debug, Default, PartialEq)]
    struct Report {
        fast: u32,
        slow: u32,
    }

    fn classify(speed: u32) -> bool {
        // og'ir hisobni taqlid qiladi
        (0..200).fold(speed, |acc, i| acc.wrapping_mul(31).wrapping_add(i)) % 2 == 0
    }

    fn process(chunks: Vec<Vec<u32>>) -> Report {
        let report = Arc::new(Mutex::new(Report::default()));
        let mut handles = Vec::new();
        for chunk in chunks {
            let report = Arc::clone(&report);
            handles.push(thread::spawn(move || {
                for speed in chunk {
                    let mut r = report.lock().unwrap();
                    if classify(speed) {
                        r.fast += 1;
                    } else {
                        r.slow += 1;
                    }
                }
            }));
        }
        for h in handles {
            h.join().unwrap();
        }
        Arc::try_unwrap(report).unwrap().into_inner().unwrap()
    }

    fn main() {
        let chunks: Vec<Vec<u32>> = (0..4)
            .map(|w| (0..1000).map(|i| w * 1000 + i).collect())
            .collect();
        println!("{:?}", process(chunks));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn matches_sequential() {
            let chunks: Vec<Vec<u32>> = (0..4)
                .map(|w| (0..500).map(|i| w * 500 + i).collect())
                .collect();
            let mut expected = Report::default();
            for chunk in &chunks {
                for &s in chunk {
                    if classify(s) {
                        expected.fast += 1;
                    } else {
                        expected.slow += 1;
                    }
                }
            }
            assert_eq!(process(chunks), expected);
        }
    }
  solution: |
    use std::sync::{Arc, Mutex};
    use std::thread;

    #[derive(Debug, Default, PartialEq)]
    struct Report {
        fast: u32,
        slow: u32,
    }

    fn classify(speed: u32) -> bool {
        // og'ir hisobni taqlid qiladi
        (0..200).fold(speed, |acc, i| acc.wrapping_mul(31).wrapping_add(i)) % 2 == 0
    }

    fn process(chunks: Vec<Vec<u32>>) -> Report {
        let report = Arc::new(Mutex::new(Report::default()));
        let mut handles = Vec::new();
        for chunk in chunks {
            let report = Arc::clone(&report);
            handles.push(thread::spawn(move || {
                let mut local = Report::default();
                for speed in chunk {
                    if classify(speed) {
                        local.fast += 1;
                    } else {
                        local.slow += 1;
                    }
                }
                let mut r = report.lock().unwrap();
                r.fast += local.fast;
                r.slow += local.slow;
            }));
        }
        for h in handles {
            h.join().unwrap();
        }
        Arc::try_unwrap(report).unwrap().into_inner().unwrap()
    }

    fn main() {
        let chunks: Vec<Vec<u32>> = (0..4)
            .map(|w| (0..1000).map(|i| w * 1000 + i).collect())
            .collect();
        println!("{:?}", process(chunks));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn matches_sequential() {
            let chunks: Vec<Vec<u32>> = (0..4)
                .map(|w| (0..500).map(|i| w * 500 + i).collect())
                .collect();
            let mut expected = Report::default();
            for chunk in &chunks {
                for &s in chunk {
                    if classify(s) {
                        expected.fast += 1;
                    } else {
                        expected.slow += 1;
                    }
                }
            }
            assert_eq!(process(chunks), expected);
        }
    }
  solutionNotes: |
    - Og'ir `classify` lock'siz, thread'ning lokal `Report`ida hisoblanadi. Lock faqat oxirida, ikkita qo'shish uchun olinadi: kritik bo'lim bir necha nanosekund.
    - `r` guard'i closure oxirida drop bo'ladi va lock ochiladi; alohida blok yozish shart emas, chunki lock'dan keyin boshqa ish yo'q.
    - Natija o'zgarmaydi: yig'indi komutativ, thread tartibi ahamiyatsiz. Test ketma-ket hisob bilan solishtiradi.
    - Starter versiyasida har nuqta uchun lock olinardi va `classify` davomida ushlab turilardi, shuning uchun thread'lar amalda ketma-ket ishlardi. Yechim haqiqiy parallelizm beradi.
    - `Arc::try_unwrap` faqat barcha clone'lar drop bo'lgandan keyin (join'dan so'ng) muvaffaqiyatli bo'ladi.
  checklist:
    - "`classify` Mutex guard ushlab turilmagan holda chaqiriladi"
    - "Har thread umumiy `Report`ni bir marta lock qiladi"
    - "Natija ketma-ket versiya bilan bir xil (test o'tadi)"
    - "`Arc<Mutex<Report>>` va `process` imzosi o'zgarmagan"
    - "Lock ichida I/O, sleep yoki og'ir hisob yo'q"
---

## Muammo

50-darsda compiler `Rc` va `RefCell`ni thread'lar orasida ishlatishni taqiqlashini ko'rdik. Lekin real servisda thread'lar baribir umumiy holatga muhtoj: yig'ilgan statistika, ulanishlar ro'yxati, konfiguratsiya, kesh. Masalan, avtopark monitoring platformasida har worker o'z GPS nuqtalarini qayta ishlaydi, lekin "bugun nechta nuqta keldi" degan hisoblagich bitta bo'lishi kerak.

Ikki xil xato bor. Birinchisi: lock'siz yozish, ya'ni data race. Bu Rust'da safe kodda mumkin emas. Ikkinchisi: lock'ni noto'g'ri ishlatish. C++ da `std::mutex` va u himoya qiladigan o'zgaruvchi alohida, shuning uchun lock olishni unutish yoki noto'g'ri mutex olish mumkin va compiler jim turadi. Go'da `sync.Mutex` ham alohida maydon va "bu maydon shu mutex bilan himoyalangan" degan kelishuv faqat izohda yashaydi.

Rust bu muammoni tip tizimi bilan hal qiladi: `Mutex<T>` ma'lumotning o'zini ichiga oladi. Lock'siz kirish imkoni yo'q. Bu dars `Arc` (umumiy egalik), `Mutex` (o'zaro chiqarib tashlash) va `RwLock` (ko'p reader, bitta writer) ni, ularning guard'lari qanday ishlashini, ko'p uchraydigan tuzoqlarni (jumladan edition 2024 dagi o'zgarishni) va lock'ni qancha ushlab turish kerakligini o'rgatadi.

## Asosiy g'oya

### Arc: umumiy egalik

46-darsda `Rc`ni ko'rgansiz: bir nechta egali qiymat, sanagich nolga tushganda bo'shatiladi. `Arc<T>` (atomically reference counted) xuddi shu, faqat sanagichi atomik amallar bilan o'zgartiriladi, shuning uchun thread'lar orasida xavfsiz. Narxi biroz qimmatroq clone va drop. 50-darsdagi qoida: `Arc<T>: Send + Sync` faqat `T: Send + Sync` bo'lganda.

Muhim farq: `Arc::clone(&a)` ma'lumotni nusxalamaydi, faqat sanagichni oshiradi va yangi pointer qaytaradi. Shuning uchun idiomatik yozuv `Arc::clone(&a)` (`a.clone()` ham ishlaydi, lekin bu "qimmat nusxa emas" ekanini aniq ko'rsatadi). Arc ichidagi qiymatga faqat `&T` orqali kirish mumkin, o'zgartirish uchun ichida `Mutex` kerak. Ba'zan umumiy egalik tugagach, qiymatni qaytarib olish kerak bo'ladi: `Arc::try_unwrap(arc)` faqat yagona egasi qolgan bo'lsa `Ok(T)` beradi, `Arc::get_mut` esa shunda `&mut T` beradi.

### Mutex: ma'lumotni qulf ichiga olish

`Mutex<T>` (mutual exclusion) bir vaqtda faqat bitta thread'ga ichkariga kirishga ruxsat beradi. Kirish usuli: `lock()`. U `LockResult<MutexGuard<T>>` qaytaradi: lock olingunga qadar thread bloklanadi, keyin guard qaytariladi. Guard'ning ikkita xususiyati bor:

1. `Deref` va `DerefMut` orqali u `T` kabi ishlatiladi: `guard.push(4)`, `*guard += 1`.
2. U RAII: guard drop bo'lganda lock avtomatik ochiladi (`Drop`, 10 va 48-darslar). `unlock()` metodi yo'q.

`lock()` qaytaradigan `Result`ning xato holati lock poisoning bilan bog'liq: boshqa thread lock ushlab turganda panic qilgan bo'lsa, `Err` keladi. Bu 55-darsda batafsil; hozircha `unwrap()` ishlatamiz va bu qaror "bunday holatda panic qilish ham to'g'ri" degan ma'noni bildiradi.

Mutex'ning eng muhim jihati: ma'lumot ichkarida. Quyidagi diagramma `Arc<Mutex<T>>` tuzilishini ko'rsatadi:

```mermaid
flowchart LR
    T1["thread 1: Arc"] --> H
    T2["thread 2: Arc"] --> H
    T3["main: Arc"] --> H
    subgraph H["heap: ArcInner"]
        C["strong count (atomic)"]
        subgraph M["Mutex"]
            L["lock holati"]
            D["T (ma'lumot)"]
        end
    end
```

Har thread o'z `Arc` pointer'iga ega, hammasi bitta heap blokiga qaraydi. Ma'lumotga yo'l faqat Mutex'dan o'tadi. C++/Go'dagi "lock alohida, ma'lumot alohida" modeli bu yerda yo'q.

## Chuqurroq: guard, temporary'lar va xatolar

### Mutex'ni to'g'ridan-to'g'ri thread'ga berib bo'lmaydi

Birinchi urinish ko'pincha shunday bo'ladi:

```rust
use std::sync::Mutex;
use std::thread;

fn main() {
    let total = Mutex::new(0u32);
    let mut handles = Vec::new();
    for _ in 0..3 {
        handles.push(thread::spawn(move || {
            *total.lock().unwrap() += 1;
        }));
    }
    for h in handles {
        h.join().unwrap();
    }
}
```

Bu kod kompilyatsiya bo'lmaydi. Haqiqiy `rustc` chiqishi:

```text
error[E0382]: use of moved value: `total`
 --> a1.rs:8:36
  |
5 |     let total = Mutex::new(0u32);
  |         ----- move occurs because `total` has type `std::sync::Mutex<u32>`, which does not implement the `Copy` trait
6 |     let mut handles = Vec::new();
7 |     for _ in 0..3 {
  |     ------------- inside of this loop
8 |         handles.push(thread::spawn(move || {
  |                                    ^^^^^^^ value moved into closure here, in previous iteration of loop
9 |             *total.lock().unwrap() += 1;
  |              ----- use occurs due to use in closure
```

Muammo Send'da emas (`Mutex<u32>` Send), egalikda: `move` closure birinchi iteratsiyada Mutex'ni olib ketdi. Yechim: Mutex'ni `Arc` ichiga olish va har thread uchun `Arc::clone` yaratish. To'liq ishlaydigan misol quyida.

### Guard referencesini lock'dan uzoq saqlab bo'lmaydi

Guard orqali olingan reference guard'dan uzoq yashay olmaydi, bu esa lock'siz kirishning oldini oladi:

```rust
use std::sync::Mutex;

fn first_speed(speeds: &Mutex<Vec<f64>>) -> &f64 {
    &speeds.lock().unwrap()[0]
}

fn main() {
    let speeds = Mutex::new(vec![60.0, 72.5]);
    println!("{}", first_speed(&speeds));
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0515]: cannot return value referencing temporary value
 --> a2.rs:4:5
  |
4 |     &speeds.lock().unwrap()[0]
  |     ^----------------------^^^
  |     ||
  |     |temporary value created here
  |     returns a value referencing data owned by the current function
```

`speeds.lock().unwrap()` temporary guard yaratadi, u funksiya tugashi bilan drop bo'ladi va lock ochiladi. Qaytarilgan reference esa shundan keyin lock'siz ma'lumotga ishora qilgan bo'lardi. Compiler buni to'xtatadi. To'g'ri yechim: reference o'rniga qiymatni qaytarish, ya'ni `fn first_speed(speeds: &Mutex<Vec<f64>>) -> f64 { speeds.lock().unwrap()[0] }`. `f64` `Copy` bo'lgani uchun nusxa olinadi, guard esa shundan keyin tashlanadi.

### Temporary guard'lar va edition 2024

Rust'da `a.lock().unwrap().len()` kabi ifodada guard temporary: ifoda tugagach drop bo'ladi. Bu qulay (lock qisqa), lekin `if let`, `match` va `while let` da temporary scrutinee'ning butun bloki davomida yashaydi. Quyidagi kod "navbat bo'sh bo'lsa, bitta element qo'sh" mantiqi:

```rust
use std::sync::Mutex;

fn main() {
    let queue = Mutex::new(Vec::<u32>::new());
    if let Some(first) = queue.lock().unwrap().first().copied() {
        println!("birinchi: {first}");
    } else {
        queue.lock().unwrap().push(1);
        println!("navbat bo'sh edi, 1 qo'shildi");
    }
    println!("tugadi: {:?}", queue.lock().unwrap());
}
```

Bu dasturni `--edition 2021` bilan kompilyatsiya qilib ishga tushirdik: u hech qachon tugamaydi (3 soniyalik taymautdan keyin to'xtatildik). Sabab: `queue.lock().unwrap()` guard'i `if let` ifodasining butun `else` shoxi tugaguncha yashaydi. `else` ichidagi ikkinchi `lock()` o'sha thread'ning o'zi ushlab turgan lock'ni kutadi. std hujjati ham thread o'zi ushlab turgan lock'ni qayta olishga urinsa, `lock` panic qilishi mumkinligini yozadi (aniq xatti-harakat kafolatlanmagan, amalda esa deadlock ham bo'ladi).

Edition 2024 da bu o'zgargan: Edition Guide'ning "if let temporary scope" bo'limiga ko'ra, `if let` scrutinee'sidan hosil bo'lgan temporary'lar `else` shoxiga kirishdan oldin drop qilinadi. Yuqoridagi kod edition 2024 da (bu kurs ishlatadigan edition) to'g'ri ishlaydi va chiqaradi:

```text
navbat bo'sh edi, 1 qo'shildi
tugadi: [1]
```

Lekin `match` ifodasida (`match queue.lock().unwrap().first() { ... }`) temporary hamon butun `match` davomida yashaydi. Bu tuzoqdan saqlanishning ishonchli usuli: guard'ni alohida `let` bilan oling yoki qiymatni oldin ajratib oling:

```rust
use std::sync::Mutex;

fn main() {
    let queue = Mutex::new(Vec::<u32>::new());
    let first = queue.lock().unwrap().first().copied(); // guard shu qatorda tashlanadi
    match first {
        Some(x) => println!("birinchi: {x}"),
        None => queue.lock().unwrap().push(1),
    }
    println!("{:?}", queue.lock().unwrap());
}
```

Qoida: lock ichida nima qilayotganingiz ko'rinib tursin. Guard uchun nom bering va uni yopuvchi blok bilan chegaralang yoki `drop(guard)` bilan aniq oching.

## Misol: umumiy statistika

Endi to'liq ish: to'rtta worker har 1000 ta nuqtani qayta ishlaydi va umumiy statistikaga yozadi. Guard har iteratsiyada olinadi va tashlanadi (bu misol maqsadi uchun; vazifada buni yaxshilaymiz).

```rust run
use std::sync::{Arc, Mutex};
use std::thread;

#[derive(Debug, Default)]
struct FleetStats {
    points: u64,
    max_speed: f64,
}

fn main() {
    let stats = Arc::new(Mutex::new(FleetStats::default()));
    let mut handles = Vec::new();

    for worker in 0..4u32 {
        let stats = Arc::clone(&stats);
        handles.push(thread::spawn(move || {
            for i in 0..1000u32 {
                let speed = f64::from((worker * 1000 + i) % 130);
                let mut guard = stats.lock().unwrap();
                guard.points += 1;
                if speed > guard.max_speed {
                    guard.max_speed = speed;
                }
            }
        }));
    }

    for handle in handles {
        handle.join().unwrap();
    }

    let stats = Arc::try_unwrap(stats).unwrap().into_inner().unwrap();
    println!("{stats:?}");
}
```

```text
FleetStats { points: 4000, max_speed: 129.0 }
```

Thread'lar qanday tartibda ishlashidan qat'i nazar, natija har safar bir xil: `points` aynan 4000, chunki `guard.points += 1` o'qish-o'zgartirish-yozishni bo'linmas qiladi. Lock bo'lmaganda (masalan C++ da oddiy `int` bilan) bu raqam 4000 dan kam chiqishi mumkin edi (yo'qolgan yangilanishlar), aslida esa bu undefined behavior. Kodning tafsilotlari:

- Har thread'ga alohida `Arc::clone` beriladi, closure uni `move` qiladi. Asl `stats` main'da qoladi.
- Guard har tsikl iteratsiyasida yangidan olinadi va iteratsiya oxirida tashlanadi. Ichkarida faqat ikkita oddiy amal bor, shuning uchun kritik bo'lim qisqa.
- Hamma thread'lar join bo'lgach, `Arc::try_unwrap` muvaffaqiyatli bo'ladi (yagona egasi qolgan), `into_inner()` Mutex'ni ochib `LockResult<T>` beradi. Lock'siz ochish xavfsiz: boshqa egasi yo'q.

Mutex'ning qolgan imkoniyatlari: `try_lock()` blok qilmaydi va band bo'lsa `TryLockError::WouldBlock` qaytaradi; `get_mut()` Mutex'ga `&mut` bor bo'lsa lock'siz `&mut T` beradi (kompilyator yagona kirishni kafolatlaydi); `Mutex::new` Rust 1.63 dan const fn, shuning uchun `static` bo'lishi mumkin. Quyidagi misol hammasini ko'rsatadi:

```rust run
use std::sync::{Arc, Mutex};

fn main() {
    let queue = Arc::new(Mutex::new(vec![1u32, 2, 3]));

    // 1. Vaqtinchalik guard: bitta ifoda ichida lock olinadi va tashlanadi.
    let len = queue.lock().unwrap().len();
    println!("uzunlik: {len}");

    // 2. Nomlangan guard: blok oxirigacha lock ushlab turiladi.
    {
        let mut guard = queue.lock().unwrap();
        guard.push(4);
        println!(
            "guard ichida try_lock xato: {:?}",
            queue.try_lock().is_err()
        );
    }
    println!(
        "guard tashlangach try_lock ok: {:?}",
        queue.try_lock().is_ok()
    );

    // 3. Mutex'ni yagona egalikda o'zgartirish: lock shart emas.
    let mut owned = Arc::try_unwrap(queue).unwrap();
    owned.get_mut().unwrap().push(5);
    let data = owned.into_inner().unwrap();
    println!("oxirgi holat: {data:?}");
}
```

```text
uzunlik: 3
guard ichida try_lock xato: true
guard tashlangach try_lock ok: true
oxirgi holat: [1, 2, 3, 4, 5]
```

## Chuqurroq: RwLock

Ko'p thread faqat o'qiydi va kamdan-kam yangilaydi (masalan tezlik limiti konfiguratsiyasi). `Mutex` o'quvchilarni ham ketma-ketlashtiradi. `RwLock<T>` bir vaqtda istalgancha reader yoki bitta writer'ga ruxsat beradi: `read()` `RwLockReadGuard`, `write()` `RwLockWriteGuard` qaytaradi. `RwLock<T>: Sync` bo'lishi uchun `T: Send + Sync` kerak (reader'lar bir vaqtda `&T` oladi), 50-darsdagi jadvalga qarang.

```rust run
use std::sync::{Mutex, RwLock};
use std::thread;

struct Limits {
    max_speed: f64,
    version: u32,
}

static REQUESTS: Mutex<u32> = Mutex::new(0);

fn main() {
    let limits = RwLock::new(Limits {
        max_speed: 90.0,
        version: 1,
    });

    thread::scope(|s| {
        let readers: Vec<_> = (0..3)
            .map(|id| {
                let limits = &limits;
                s.spawn(move || {
                    let guard = limits.read().unwrap();
                    *REQUESTS.lock().unwrap() += 1;
                    (id, guard.max_speed, guard.version)
                })
            })
            .collect();
        for r in readers {
            let (id, max, version) = r.join().unwrap();
            println!("reader {id}: limit {max} (v{version})");
        }
    });

    {
        let mut w = limits.write().unwrap();
        w.max_speed = 70.0;
        w.version += 1;
    }

    let r1 = limits.read().unwrap();
    let r2 = limits.read().unwrap();
    println!("ikki reader birga: {} va {}", r1.max_speed, r2.version);
    println!(
        "reader ushlab turilganda try_write: {:?}",
        limits.try_write().is_err()
    );
    drop(r1);
    drop(r2);
    println!(
        "readerlar tashlangach try_write: {:?}",
        limits.try_write().is_ok()
    );
    println!("so'rovlar: {}", REQUESTS.lock().unwrap());
}
```

```text
reader 0: limit 90 (v1)
reader 1: limit 90 (v1)
reader 2: limit 90 (v1)
ikki reader birga: 70 va 2
reader ushlab turilganda try_write: true
readerlar tashlangach try_write: true
so'rovlar: 3
```

Bu yerda uch narsa o'rgatiladi. Birinchisi, scoped thread'lar (49-dars) `&limits`ni `Arc`siz oladi: `RwLock<Limits>: Sync`, shuning uchun `&RwLock` thread'ga yuborilishi mumkin. Ikkinchisi, ikki reader bir vaqtda ushlab turilishi mumkin, writer esa ular tashlanmaguncha kira olmaydi (`try_write` xato). Uchinchisi, `static REQUESTS: Mutex<u32>` global Mutex: `Mutex::new` const bo'lgani uchun `Arc`siz ham ishlaydi.

RwLock'ning nozik joyi: std hujjatiga ko'ra ustuvorlik siyosati OS implementatsiyasiga bog'liq va kutayotgan writer yangi reader'larni bloklashi yoki bloklamasligi kafolatlanmagan. Hujjatdagi misol: bir thread birinchi `read()` guard'ini ushlab turibdi, boshqa thread `write()` ni kutmoqda, birinchi thread esa ikkinchi `read()` chaqiradi. Writer yangi reader'larni bloklasa, deadlock bo'ladi, bloklamasa yo'q: hujjat bu qaror OS'ga bog'liq ekanini aytadi. Qoida: bir thread ichida lock'ni ichma-ich olmang. Rust 1.92 dan `RwLockWriteGuard::downgrade` writer guard'ini lock'ni ochmasdan reader guard'ga aylantirish imkonini beradi.

## Qachon qo'llamaslik kerak

- **Hisoblagich yoki bayroq uchun Mutex.** Bitta sonni oshirish uchun lock og'ir: `AtomicUsize` yetarli (53-dars).
- **RwLock "tezroq Mutex" emas.** U murakkabroq, reader'lar qisqa bo'lsa foyda bermaydi, va yozuvlar ko'p bo'lsa ortiqcha xarajat. Avval Mutex, o'lchab bo'lgandan keyin RwLock.
- **Lock ichida sekin ish.** I/O, sleep, boshqa lock olish, katta hisob lock davomida boshqa thread'larni to'xtatadi. Lock ichida ma'lumotni oling (`clone`, `mem::take`, `drain`), guard'ni tashlang, keyin ishlang. Starter vazifasi aynan shu.
- **Hamma narsa uchun bitta katta lock.** Bitta Mutex butun servis holatini himoya qilsa, thread'lar navbatda turadi. Alohida holatlarga alohida lock bering yoki ma'lumotni worker'lar o'rtasida taqsimlang. (Bir nechta lock olish tartibi esa deadlock xavfini tug'diradi: 55-dars.)
- **Umumiy holat kerak emasmi?** Ko'pincha thread'lar o'z ma'lumotini hisoblab, natijani qaytarsa yoki channel orqali yuborsa (52-dars) soddaroq va tezroq.

## Boshqa tillar bilan: Go, C++ va Node.js

Go'da `sync.Mutex` va ma'lumot alohida: `mu.Lock(); defer mu.Unlock()` ni unutish xatosi runtime'da (race detector bilan) topiladi, kompilyatorda emas. Rust'da lock'siz kirish tip darajasida imkonsiz. Go'da `defer` guard'ning vazifasini bajaradi, lekin funksiya tugagunchagina, Rust'da guard scope bilan chegaralanadi, ya'ni lock'ni funksiyaning bir qismi uchun ushlab turish oson.

C++ da `std::lock_guard` ham RAII, lekin ma'lumot alohida va unga lock'siz tegish mumkin. Rust'ning `MutexGuard`i ma'lumotga yagona yo'l.

Node.js'da bunday muammo yo'q, chunki JS kodi bitta thread'da ishlaydi; umumiy holat atomiklik kerak bo'lmasa oddiy o'zgaruvchi. `worker_threads` va `SharedArrayBuffer` bilan esa `Atomics` kerak (53-darsdagi g'oyalar).

## Xulosa

- `Arc<T>` thread-safe umumiy egalik beradi (atomik sanagich); `Arc::clone` ma'lumotni nusxalamaydi. Ichidagiga faqat `&T` orqali kirish mumkin.
- `Mutex<T>` ma'lumotni o'z ichida saqlaydi; `lock()` guard qaytaradi, guard drop bo'lganda lock ochiladi. Lock'siz kirish tip darajasida imkonsiz.
- Umumiy o'zgaruvchan holat uchun standart shakl `Arc<Mutex<T>>`; Mutex'ni to'g'ridan-to'g'ri thread'ga berish E0382, lock'dan reference chiqarish E0515 beradi.
- Temporary guard'lar `if let` / `match` da uzoq yashashi mumkin; edition 2024 da `if let` temporary'lari `else`dan oldin tashlanadi (edition 2021 da shu kod deadlock qiladi).
- `RwLock<T>` ko'p reader yoki bitta writer beradi; uzoq o'qishlar ko'p, yozuvlar kam bo'lganda foyda, ustuvorlik siyosati OS'ga bog'liq.
- Lock'ni qisqa ushlang: ichkarida faqat kerakli ma'lumotni oling yoki yozing, sekin ishni lock'siz bajaring.
