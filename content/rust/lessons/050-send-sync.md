---
n: 50
slug: send-sync
title: "Send va Sync: compiler data race'ni qanday taqiqlaydi"
summary: "Send va Sync marker trait'lari nima ekanini, ular avtomatik (auto trait) qanday hosil bo'lishini, nega Rc, Cell, RefCell va raw pointer thread'lar orasida ishlatilmasligini, compiler xatolarini (E0277) qanday o'qishni va unsafe impl Send qachon to'g'ri bo'lishini o'rganasiz."
duration: 40
sources:
  - id: rust-nomicon
    note: "Send and Sync bo'limi: ta'riflar, auto trait'lar, asosiy istisnolar (raw pointer, UnsafeCell, Rc), unsafe impl; Races bo'limi: data race ta'rifi"
  - id: rust-std
    note: "std::marker::Send va std::marker::Sync hujjatlari, Rc, Cell, RefCell, Arc va Mutex tiplarining Send/Sync implementatsiyalari"
  - id: atomics-book
    note: "1-bob (Basics of Rust Concurrency): Thread Safety, Send va Sync bo'limi"
quiz:
  - q: "Nima uchun `Rc<T>` `thread::spawn` ichiga o'tkazib bo'lmaydi?"
    options:
      - "Rc heap'da saqlanadi, spawn qilingan thread esa boshqa thread heap'ini ko'rmaydi"
      - "Rc sanagichi sinxronlashtirilmagan: data race xavfi bor, shuning uchun Send emas"
      - "Rc faqat bitta thread'ning stack'idagi qiymatlarga reference saqlay oladi"
      - "Rc Copy emas, thread'ga esa faqat Copy tiplarni ko'chirib o'tkazish mumkin"
    answer: 1
    explain: "Rc clone va drop paytida sanagichni oddiy (atomic bo'lmagan) amal bilan o'zgartiradi. Ikki thread'dagi clone'lar sanagichni buzishi mumkin, shuning uchun Rc: !Send. Heap thread'lar uchun umumiy, Copy esa Send bilan bog'liq emas."
  - q: "`T: Sync` ning aniq ma'nosi qaysi?"
    options:
      - "T ni egaligi bilan boshqa thread'ga ko'chirish xavfsiz"
      - "T ichida Mutex yoki boshqa lock bor va kirish sinxronlangan"
      - "T faqat bitta thread'da yaratiladi va o'sha yerda drop bo'ladi"
      - "&T ni boshqa thread'ga yuborish xavfsiz (ya'ni &T: Send)"
    answer: 3
    explain: "Nomicon ta'rifi: T Sync, agar &T Send bo'lsa. Ya'ni bir nechta thread bir vaqtda T'ga shared reference ushlab tursa xavfsiz. T'ni egaligi bilan boshqa thread'ga ko'chirish mumkinligi Send'ning ta'rifi; Mutex borligi yoki qaysi thread'da yaratilishi Sync ta'rifiga kirmaydi."
  - q: "`Cell<i32>` uchun qaysi gap to'g'ri?"
    options:
      - "Send ham, Sync ham bor, chunki ichidagi i32 ikkalasiga ham ega"
      - "Send bor, Sync yo'q: ko'chadi, lekin &Cell ulashilmaydi"
      - "Sync bor, Send yo'q: &Cell ulashiladi, o'zi esa ko'chmaydi"
      - "Ikkalasi ham yo'q, chunki Cell interior mutability beradi"
    answer: 1
    explain: "Cell ichidagi UnsafeCell Sync emas, shuning uchun Cell: !Sync. Lekin Cell butunlay bitta thread'ga ko'chirilsa, uni faqat o'sha thread ishlatadi, shuning uchun Send. Compiler tekshiruvi: Cell<i32>: Send ok, Cell<i32>: Sync xato."
  - q: "`Arc<RefCell<Vec<String>>>` ni `thread::spawn(move || ...)` ga berdingiz. Compiler nima deydi?"
    options:
      - "Kompilyatsiya bo'ladi, chunki Arc ichidagi har qanday tipni thread-safe qiladi"
      - "`Rc<Vec<String>>` cannot be sent between threads safely: Arc ichida Rc bor"
      - "`RefCell<Vec<String>>` cannot be shared between threads safely"
      - "Arc<RefCell<..>> tipini yaratib bo'lmaydi: Arc ichiga RefCell qo'yish taqiqlangan"
    answer: 2
    explain: "Arc<T>: Send faqat T: Send + Sync bo'lganda. RefCell Sync emas (borrow bayrog'i sinxronlashtirilmagan), shuning uchun butun Arc ham Send emas. Arc o'zi thread-safe sanagichga ega, lekin ichidagini thread-safe qilmaydi. Yechim: Arc<Mutex<...>>."
  - q: "`unsafe impl Send for Handle {}` yozishdan oldin nimani isbotlashingiz kerak?"
    options:
      - "Handle ichida barcha maydonlarni himoya qiladigan Mutex borligini"
      - "Uni boshqa thread'da ishlatish data race yoki UB keltirmasligini"
      - "Handle Copy ekanini, ya'ni har bir thread o'z nusxasini olishini"
      - "Handle'da xom pointer yoki boshqa hech qanday maydon yo'qligini"
    answer: 1
    explain: "Send unsafe trait: uni qo'lda implement qilish compiler'ga 'bu xavfsiz, ishon' deyishdir va noto'g'ri bo'lsa UB. Mutex, Copy va maydonsizlik talab emas. Misol: yagona egalikdagi xom pointer odatda Send bo'la oladi."
  - q: "Quyidagi kod thread::scope ichida ikki thread'dan bitta `Cell<i32>`ga yozmoqchi. Qaysi xato chiqadi va nega?"
    options:
      - "E0373: closure 'static emas, chunki `Cell` stack'da yashayapti"
      - "E0499: `Cell` dan ikki thread uchun ikki marta &mut olinyapti"
      - "E0382: `Cell` birinchi closure'ga ko'chib, ikkinchisiga qolmagan"
      - "E0277: `Cell<i32>` Sync emas, uni thread'lar ulasha olmaydi"
    answer: 3
    explain: "Cell::set &self oladi, shuning uchun &mut talab qilinmaydi (E0499 emas) va scope 'static talab qilmaydi (E0373 emas). Closure &Cell ushlaydi, spawn esa closure Send bo'lishini talab qiladi, &Cell: Send uchun Cell: Sync kerak, u yo'q."
task:
  title: "Thread'lar orasida yuboriladigan hodisa tipini tuzatish"
  prompt: |
    Servis telemetriya hodisalarini qayta ishlaydi. Starter kodi kompilyatsiya bo'ladi, lekin `process` asosiy thread'da ishlaydi. Uni `thread::spawn(move || process(events))` bilan worker thread'ga o'tkazing va natijani `join()` bilan oling.

    Buni to'g'ridan-to'g'ri yozsangiz, `Event` ichidagi `Rc<String>` (qurilma nomi) sababli E0277 chiqadi. Xatoni o'qing va tuzating: `Event` va `process` nomi va imzosini saqlang, `Rc` o'rniga thread'lar orasida ishlatsa bo'ladigan tipdan foydalaning. Qurilma nomi nusxalanmasdan bo'lishilishi kerak: yuborishdan oldin `strong_count` clone'lardan keyin 3 chiqishi kerak. Faqat std ishlating, unsafe yozmang.
  lang: rust
  starter: |
    use std::rc::Rc;

    struct Event {
        device: Rc<String>,
        speed: f64,
    }

    fn process(events: Vec<Event>) -> Vec<String> {
        events
            .iter()
            .map(|e| format!("{}: {:.1}", e.device, e.speed))
            .collect()
    }

    fn main() {
        let device = Rc::new(String::from("truck-7"));
        println!("clone'dan oldin: {}", Rc::strong_count(&device));
        let events = vec![
            Event {
                device: Rc::clone(&device),
                speed: 61.5,
            },
            Event {
                device: Rc::clone(&device),
                speed: 64.0,
            },
        ];
        println!("clone'dan keyin: {}", Rc::strong_count(&device));

        // TODO: process'ni worker thread'da ishga tushiring
        let lines = process(events);
        for line in lines {
            println!("{line}");
        }
    }
  solution: |
    use std::sync::Arc;
    use std::thread;

    struct Event {
        device: Arc<String>,
        speed: f64,
    }

    fn process(events: Vec<Event>) -> Vec<String> {
        events
            .iter()
            .map(|e| format!("{}: {:.1}", e.device, e.speed))
            .collect()
    }

    fn main() {
        let device = Arc::new(String::from("truck-7"));
        println!("clone'dan oldin: {}", Arc::strong_count(&device));
        let events = vec![
            Event {
                device: Arc::clone(&device),
                speed: 61.5,
            },
            Event {
                device: Arc::clone(&device),
                speed: 64.0,
            },
        ];
        println!("clone'dan keyin: {}", Arc::strong_count(&device));

        let worker = thread::spawn(move || process(events));
        let lines = worker.join().unwrap();
        for line in lines {
            println!("{line}");
        }
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        fn assert_send<T: Send>() {}

        #[test]
        fn event_is_send() {
            assert_send::<Event>();
        }

        #[test]
        fn processes_in_thread() {
            let device = Arc::new(String::from("bus-1"));
            let events = vec![Event {
                device: Arc::clone(&device),
                speed: 50.0,
            }];
            let lines = thread::spawn(move || process(events)).join().unwrap();
            assert_eq!(lines, vec!["bus-1: 50.0".to_string()]);
            assert_eq!(Arc::strong_count(&device), 1);
        }
    }
  solutionNotes: |
    - `Rc<String>` Send emas (sanagichi atomic emas), `Arc<String>` esa Send va Sync, chunki `String: Send + Sync`. `Event` faqat Send maydonlardan iborat bo'lgani uchun auto trait qoidasi bo'yicha o'zi ham Send bo'ladi, hech narsa implement qilish shart emas.
    - Nom nusxalanmaydi: `Arc::clone` faqat sanagichni atomik oshiradi, `String` yagona qoladi. Shuning uchun `strong_count` clone'lardan keyin 3.
    - Thread tugagach (`join`) hodisalar drop qilinadi va sanagich qaytib kamayadi: testdagi oxirgi `assert_eq!` shuni tekshiradi.
    - `Arc<String>` o'zgarmas: o'zgartirish kerak bo'lsa `Arc<Mutex<String>>` ishlatiladi (51-dars). Bu yerda faqat o'qiladi, shuning uchun Mutex ortiqcha.
    - `unsafe impl Send` yozish noto'g'ri yechim bo'lardi: Rc'ning sanagichi baribir sinxronlashtirilmagan va natija data race bo'ladi.
  checklist:
    - "`Rc` o'rniga `Arc` ishlatilgan va kod kompilyatsiya bo'ladi"
    - "`process` thread ichida chaqirilgan (`thread::spawn(move || process(events))`)"
    - "`Arc::strong_count` clone'lardan keyin 3 chiqaradi"
    - "unsafe kod yo'q, `Event` uchun qo'lda `Send` implement qilinmagan"
    - "Mutex ishlatilmagan, chunki ma'lumot faqat o'qiladi"
---

## Muammo

Oldingi darsda thread'lar yaratish oson ekanini ko'rdik. Haqiqiy muammo shundan keyin boshlanadi: ikki thread bir xil ma'lumotga bir vaqtda tegsa nima bo'ladi? Ikki thread'dan biri o'zgartirsa, ikkinchisi o'qisa yoki ikkalasi ham yozsa, natija oldindan aytib bo'lmaydigan bo'ladi. Bunday vaziyatning nomi data race. The Rustonomicon uni shunday ta'riflaydi: bir xil xotira joyiga ikki yoki undan ko'p thread bir vaqtda murojaat qiladi, ulardan kamida bittasi yozadi va kamida bittasi sinxronlashtirilmagan. Data race Rust'da undefined behavior hisoblanadi, ya'ni dastur xohlagan narsani qilishi mumkin: xotira buziladi, hisob noto'g'ri chiqadi, xato esa faqat yuklama ostida va faqat ba'zan chiqadi.

C va C++ da bu muammoni dasturchi hal qiladi: lock'larni to'g'ri qo'yish, hujjatda "bu klass thread-safe emas" deb yozish. Go'da race detector bor, lekin u faqat ishga tushirilgan kodni va faqat sinov davomida sodir bo'lgan race'larni topadi. Node.js bu muammodan o'zining bitta thread'li modeli bilan qochadi.

Rust uchinchi yo'lni tanlagan: har bir tip "thread'lar orasida xavfsizmi" degan savolga tip tizimi orqali javob beradi, va compiler javobni tekshiradi. Bu javob ikkita trait'da: `Send` va `Sync`. Ularni tushunmasdan thread'li kodda chiqadigan eng ko'p uchraydigan xato (`cannot be sent between threads safely`) tushunarsiz bo'lib qoladi. Bu dars shu trait'larni va xatolarni o'qishni o'rgatadi.

## Asosiy g'oya

### Ikkita marker trait

Ikkala trait'ning ta'rifi qisqa (The Rustonomicon, "Send and Sync"):

- Tip `T: Send`, agar `T` qiymatini boshqa thread'ga yuborish (ko'chirish, egalikni berish) xavfsiz bo'lsa.
- Tip `T: Sync`, agar `T`ga bir nechta thread'dan bir vaqtda shared reference (`&T`) ushlab turish xavfsiz bo'lsa. Aniqrog'i, `T: Sync` faqat va faqat `&T: Send` bo'lganda.

Bular marker trait'lar: ularda metod yo'q, ular faqat tipning xususiyatini belgilaydi. Ikkinchi ta'rifni bir marta o'ylab ko'ring. `&T`ni boshqa thread'ga yuborish aynan "T'ni ikki thread bir vaqtda ko'rishi" degani. Shuning uchun `Sync` aslida `Send`ning reference uchun versiyasi.

Ular qayerda ishlatiladi? `thread::spawn` imzosini eslang (49-dars): `F: FnOnce() -> T + Send + 'static`, `T: Send + 'static`. Closure Send bo'lishi uchun u ushlagan har bir o'zgaruvchi Send bo'lishi kerak. Thread'ni ishga tushiradigan har bir API (spawn, `thread::scope`, tokio'ning `spawn`i) shu bound'ni yozadi, va butun thread-safety shu bitta tekshiruvga tayanadi.

### Auto trait'lar: hech narsa yozmaysiz

`Send` va `Sync` "auto trait". Boshqa trait'lardan farqli, ularni `impl` qilish shart emas: agar struct (yoki enum, tuple, closure) faqat Send maydonlardan iborat bo'lsa, u avtomatik Send. Xuddi shunday Sync. Nomicon yozganidek, deyarli barcha primitivlar Send va Sync, shuning uchun siz yozadigan ko'pchilik tip ikkalasi ham bo'ladi.

Teskarisi ham ishlaydi: bitta maydon Send emas bo'lsa, butun struct Send emas. Bu qoida zanjir bo'ylab tarqaladi: `Vec<Rc<i32>>` ham, `Option<Rc<i32>>` ham, ichida `Rc` ushlagan closure ham Send emas. Shu sababli compiler xatolari ko'pincha "required because it appears within the type ..." qatorlari bilan keladi: ular zanjirni ko'rsatadi.

### Asosiy istisnolar

Nomicon asosiy istisnolarni sanaydi. Quyidagi jadvalning har bir qatori `rustc` bilan tekshirilgan (`fn assert<T: Send>() {}` ni shu tip bilan chaqirish):

| Tip | Send | Sync | Sabab |
|---|---|---|---|
| `i32`, `String`, `Vec<T>` (T Send/Sync bo'lsa) | ha | ha | oddiy qiymatlar |
| `Rc<T>`, `rc::Weak<T>` | yo'q | yo'q | sanagich sinxronlashtirilmagan |
| `Cell<T>`, `RefCell<T>` | ha (T: Send) | yo'q | `UnsafeCell` Sync emas |
| `*const T`, `*mut T` | yo'q | yo'q | xavfsizlik kafolati yo'q |
| `Arc<T>` | T: Send + Sync bo'lsa | T: Send + Sync bo'lsa | atomic sanagich, lekin ichidagi qiymat ham xavfsiz bo'lishi shart |
| `Mutex<T>` | T: Send bo'lsa | T: Send bo'lsa | lock kirishni ketma-ketlashtiradi |
| `RwLock<T>` | T: Send bo'lsa | T: Send + Sync bo'lsa | ko'p reader bir vaqtda `&T` oladi |
| `MutexGuard<T>` | yo'q | ha (T: Sync) | lock'ni ochgan thread'da ochilishi kerak |
| `mpsc::Sender<T>` | T: Send bo'lsa | T: Send bo'lsa (Rust 1.72 dan) | kanal ichi sinxronlashtirilgan |
| `mpsc::Receiver<T>` | T: Send bo'lsa | yo'q | bitta iste'molchi |
| `AtomicUsize` | ha | ha | atomic amallar |
| `OnceLock<T>` | T: Send bo'lsa | T: Send + Sync bo'lsa | bir martalik sinxronlashtirilgan init |

Bu jadvaldan uchta tamoyil chiqadi. Birinchisi, **ichki o'zgaruvchanlik** (interior mutability, 46-dars) sinxronlashtirilmagan bo'lsa Sync emas: `Cell` va `RefCell` bitta thread uchun. Ularning thread-safe qarindoshlari `Mutex`, `RwLock` va `Atomic*`. Ikkinchisi, **Arc ichidagini tekshiradi**: `Arc<T>` sanagichni atomik oshiradi, lekin ichidagi `T`ni o'zi thread-safe qilmaydi. Uchinchisi, **Send va Sync mustaqil**: `Cell<i32>` Send, lekin Sync emas, `MutexGuard` esa teskarisi.

## Chuqurroq: xatolarni o'qish

### Rc thread'ga o'tmaydi

Eng klassik xato: umumiy hisoblagich kerak va `Rc`ni (46-dars) thread'ga berish.

```rust
use std::rc::Rc;
use std::thread;

fn main() {
    let counter = Rc::new(5);
    let c = Rc::clone(&counter);
    let handle = thread::spawn(move || {
        println!("{}", c);
    });
    handle.join().unwrap();
}
```

Bu kod kompilyatsiya bo'lmaydi. Haqiqiy `rustc` chiqishi (qisqartirilgan):

```text
error[E0277]: `Rc<i32>` cannot be sent between threads safely
   --> a1.rs:7:32
    |
  7 |       let handle = thread::spawn(move || {
    |                    ------------- ^------
    |                    |             |
    |  __________________|_____________within this `{closure@a1.rs:7:32: 7:39}`
    | |                  |
    | |                  required by a bound introduced by this call
  8 | |         println!("{}", c);
  9 | |     });
    | |_____^ `Rc<i32>` cannot be sent between threads safely
    |
    = help: within `{closure@a1.rs:7:32: 7:39}`, the trait `Send` is not implemented for `Rc<i32>`
note: required because `c` is used within this closure
note: required by a bound in `spawn`
    |
128 |     F: Send + 'static,
    |        ^^^^ required by this bound in `spawn`
```

Qatorlarni quyidan yuqoriga o'qing. "required by a bound in `spawn`": `F: Send` sharti buzildi. "required because `c` is used within this closure": closure `c`ni ushlagani uchun closure Send emas. "the trait `Send` is not implemented for `Rc<i32>`": aybdor aniq tip. Compiler sizga zanjirning oxirini (ya'ni muammoli tipni) va boshini (qaysi chaqiruv talab qilgan) ko'rsatadi, siz o'rtasini tuzatasiz.

Nega Rc xavfli? `Rc::clone` ichki sanagichni oddiy `+1` bilan oshiradi, `drop` esa `-1` bilan kamaytiradi. Ikki thread bir vaqtda clone qilsa, ikki o'qish-o'zgartirish-yozish amali bir-birini ustiga yozib, sanagich haqiqatdan kam bo'lib qolishi mumkin. Sanagich haddan oldin nolga tushsa, qiymat tirik reference'lar turganda bo'shatiladi (use-after-free). `Arc` aynan shu sanagichni atomik amallar bilan o'zgartiradi (atomic'lar 53-darsda), shuning uchun u Send va Sync (ichidagi tip bo'lsa).

### Arc yetarli emas: RefCell

Keyingi urinish: "Arc thread-safe ekan, ichiga RefCell qo'yaman".

```rust
use std::sync::Arc;
use std::cell::RefCell;
use std::thread;

fn main() {
    let log = Arc::new(RefCell::new(Vec::<String>::new()));
    let l = Arc::clone(&log);
    thread::spawn(move || l.borrow_mut().push("x".to_string())).join().unwrap();
}
```

Bu ham kompilyatsiya bo'lmaydi:

```text
error[E0277]: `RefCell<Vec<String>>` cannot be shared between threads safely
   --> a3.rs:8:19
    |
  8 |     thread::spawn(move || l.borrow_mut().push("x".to_string())).join().unwrap();
    |     ------------- ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^ `RefCell<Vec<String>>` cannot be shared between threads safely
    |
    = help: the trait `Sync` is not implemented for `RefCell<Vec<String>>`
    = note: if you want to do aliasing and mutation between multiple threads, use `std::sync::RwLock` instead
    = note: required for `Arc<RefCell<Vec<String>>>` to implement `Send`
```

Diqqat qiling: xato matni "cannot be shared" (Sync) deydi, lekin bound `Send`. "required for `Arc<RefCell<...>>` to implement `Send`" qatori sababni aytadi: `Arc<T>: Send` uchun `T: Send + Sync` kerak. Nega? Chunki Arc'ni clone qilib bir nechta thread'ga berish, aslida `&T`ni bir nechta thread'ga berish bilan teng. `RefCell` esa ichki `borrow` bayrog'ini sinxronlashtirmasdan o'zgartiradi, shuning uchun Sync emas. Compiler hatto yechimni ham taklif qiladi: `RwLock` (bir xil maqsadda `Mutex` ham mos, 51-dars).

### Sync va `&T`

`Sync` xatosini scoped thread'da ham ko'rish mumkin. Bu yerda `Arc` yo'q, faqat reference:

```rust
use std::cell::Cell;
use std::thread;

fn main() {
    let processed = Cell::new(0);
    thread::scope(|s| {
        s.spawn(|| processed.set(processed.get() + 1));
        s.spawn(|| processed.set(processed.get() + 1));
    });
    println!("{}", processed.get());
}
```

Kompilyatsiya bo'lmaydi:

```text
error[E0277]: `Cell<i32>` cannot be shared between threads safely
   --> a2.rs:7:17
    |
  7 |         s.spawn(|| processed.set(processed.get() + 1));
    |           ----- ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^ `Cell<i32>` cannot be shared between threads safely
    |           |
    |           required by a bound introduced by this call
    |
    = help: the trait `Sync` is not implemented for `Cell<i32>`
    = note: if you want to do aliasing and mutation between multiple threads, use `std::sync::RwLock` or `std::sync::atomic::AtomicI32` instead
    = note: required for `&Cell<i32>` to implement `Send`
```

Mana ta'rifning amaliy ko'rinishi: closure `&Cell<i32>` ushlaydi, closure Send bo'lishi uchun `&Cell<i32>: Send` kerak, bu esa `Cell<i32>: Sync` ni talab qiladi. Compiler `AtomicI32`ni ham taklif qiladi: oddiy hisoblagich uchun atomic eng yengil yechim (53-dars).

Bu xatolar Rust'ning asosiy va'dasini ko'rsatadi: **safe Rust'da data race yozib bo'lmaydi**. Siz `Rc`ni thread'ga bermoqchi bo'lsangiz, compiler to'xtatadi. Bu "umumiy holat" muammosini yo'qotmaydi (mantiqiy race, ya'ni noto'g'ri tartib yoki deadlock hali mumkin: 55-dars), lekin xotira xavfsizligini kafolatlaydi.

### Qo'lda implement: unsafe impl Send

`Send` va `Sync` `unsafe trait`'lar: ularni implement qilish unsafe, chunki compiler isbotlay olmagan narsani siz kafolatlaysiz. Tipik holat: raw pointer ushlagan struct (masalan C kutubxonasi handle'i). Raw pointer ichida bo'lgani uchun u avtomatik Send emas:

```rust
use std::thread;

struct DeviceHandle {
    raw: *mut u8,
}

fn main() {
    let mut byte = 0u8;
    let dev = DeviceHandle { raw: &mut byte };
    thread::spawn(move || {
        let _d = &dev;
    })
    .join()
    .unwrap();
}
```

Kompilyatsiya bo'lmaydi:

```text
error[E0277]: `*mut u8` cannot be sent between threads safely
   --> a4.rs:10:19
    |
    = help: within `{closure@a4.rs:10:19: 10:26}`, the trait `Send` is not implemented for `*mut u8`
note: required because it appears within the type `DeviceHandle`
   --> a4.rs:4:5
    |
  4 |     raw: *mut u8,
    |     ^^^^^^^^^^^^ required by this field
```

Nomicon ta'kidlaganidek, raw pointer'lar qat'iy aytganda lint sifatida thread-unsafe belgilangan: pointer o'zi xavfli emas, lekin u ko'rsatayotgan narsaga kimlar tegishini compiler bilmaydi. Agar siz bilsangiz (masalan, struct pointer ko'rsatgan xotiraga yagona egalik qilsa), `unsafe impl Send` yozasiz va **nega xavfsiz ekanini `// SAFETY:` izohida** yozasiz. Noto'g'ri `unsafe impl Send` UB'ga olib keladi. Unsafe kod batafsil 68-darsda.

## Misol: Send tekshiruvlari va yagona egalikdagi pointer

Quyidagi dastur ikki narsani ko'rsatadi. Birinchisi, `assert_send` va `assert_sync` yordamchi funksiyalar yordamida tip xususiyatlarini kompilyatsiya vaqtida tekshirish (agar tip mos kelmasa, kod kompilyatsiya bo'lmaydi). Ikkinchisi, `Box::into_raw` orqali olingan pointer'ga yagona egalik qiladigan `OwnedCounter` va uning uchun yozilgan asoslangan `unsafe impl Send`.

```rust run
use std::cell::{Cell, RefCell};
use std::sync::{Arc, Mutex, RwLock};
use std::thread;

fn assert_send<T: Send>() {}
fn assert_sync<T: Sync>() {}

/// Heap'dagi hisoblagichga yagona egalik qiladigan xom pointer.
struct OwnedCounter {
    raw: *mut u32,
}

impl OwnedCounter {
    fn new(start: u32) -> Self {
        OwnedCounter {
            raw: Box::into_raw(Box::new(start)),
        }
    }

    fn add(&mut self, n: u32) {
        // SAFETY: `raw` Box::into_raw'dan olingan, yaroqli va faqat shu struct egalik qiladi;
        // &mut self bo'lgani uchun bir vaqtda boshqa kirish yo'q.
        unsafe { *self.raw += n }
    }

    fn get(&self) -> u32 {
        // SAFETY: yuqoridagi kabi, `raw` yaroqli.
        unsafe { *self.raw }
    }
}

impl Drop for OwnedCounter {
    fn drop(&mut self) {
        // SAFETY: `raw` Box::into_raw'dan olingan va faqat bir marta bo'shatiladi.
        unsafe { drop(Box::from_raw(self.raw)) }
    }
}

// SAFETY: OwnedCounter xotiraga yagona egalik qiladi va uni hech kim bilan bo'lishmaydi,
// shuning uchun egalikni boshqa thread'ga o'tkazish xavfsiz. Sync implement qilinmagan.
unsafe impl Send for OwnedCounter {}

fn main() {
    assert_send::<Vec<String>>();
    assert_send::<Cell<i32>>();
    assert_send::<RefCell<Vec<f64>>>();
    assert_sync::<Arc<Mutex<Vec<f64>>>>();
    assert_sync::<RwLock<Vec<f64>>>();
    assert_sync::<Mutex<Cell<i32>>>();
    println!("Send/Sync tekshiruvlari kompilyatsiya vaqtida o'tdi");

    let mut counter = OwnedCounter::new(10);
    let handle = thread::spawn(move || {
        counter.add(5);
        counter
    });
    let counter = handle.join().unwrap();
    println!("hisoblagich: {}", counter.get());
}
```

```text
Send/Sync tekshiruvlari kompilyatsiya vaqtida o'tdi
hisoblagich: 15
```

Qarorlarni ko'rib chiqamiz:

- `assert_sync::<Mutex<Cell<i32>>>()` o'tadi: `Cell` o'zi Sync emas, lekin `Mutex<T>` Sync bo'lishi uchun faqat `T: Send` kerak, chunki lock bir vaqtda faqat bitta thread'ga ichkariga kirishga ruxsat beradi. Mutex Sync bo'lmagan tipni Sync qilib beradi: bu shu tip'ning asosiy vazifasi.
- `OwnedCounter` faqat `Send`, `Sync` emas. `Sync` implement qilish ham mumkin edi, lekin `get(&self)` bir vaqtda ko'p thread'dan chaqirilsa va kimdir `add` qilsa, race bo'lardi. Faqat isbotlay oladigan narsani implement qiling.
- Counter thread ichiga ko'chadi va `join` orqali qaytariladi: egalik thread orqali "ketadi va qaytadi", bu Send'ning aynan ma'nosi.

Oddiy holatda esa `Rc`ning to'g'ri almashtiruvchisi `Arc<Mutex<...>>`:

```rust run
use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let log = Arc::new(Mutex::new(Vec::<String>::new()));

    let handles: Vec<_> = (1..=3)
        .map(|id| {
            let log = Arc::clone(&log);
            thread::spawn(move || {
                log.lock()
                    .unwrap()
                    .push(format!("datchik-{id}: tezlik o'lchandi"));
            })
        })
        .collect();

    for handle in handles {
        handle.join().unwrap();
    }

    let mut lines = log.lock().unwrap().clone();
    lines.sort();
    for line in &lines {
        println!("{line}");
    }
}
```

```text
datchik-1: tezlik o'lchandi
datchik-2: tezlik o'lchandi
datchik-3: tezlik o'lchandi
```

Thread'lar qo'shilish tartibi aniq emas, shuning uchun natijani chop etishdan oldin tartiblaymiz. Bu kod keyingi darsning mavzusi (`Arc` va `Mutex` batafsil 51-darsda): hozircha asosiysi, `Arc<Mutex<Vec<String>>>` Send va Sync, shuning uchun compiler uni qabul qiladi.

## Qachon qo'llamaslik kerak

- **`unsafe impl Send/Sync` oxirgi chora.** Avval maydonlarni almashtiring (`Rc` o'rniga `Arc`, `RefCell` o'rniga `Mutex`). Qo'lda implement faqat FFI handle'lari va o'z past darajali tuzilmalaringiz uchun, va faqat izohlangan isbot bilan.
- **Sync'ni "kerak bo'lsa" implement qilmang.** Send ko'proq hollarda to'g'ri, Sync esa ko'p thread bir vaqtda `&self` metodlarini chaqirishini anglatadi. Bu ichki sinxronizatsiyasiz xavfsiz emas.
- **Send/Sync mantiqiy xatolardan himoya qilmaydi.** Ular xotira va data race xavfsizligini beradi. Deadlock, noto'g'ri tartib, yo'qolgan yangilanish (ikki thread o'qiydi, hisoblaydi va bir-birining natijasini ustiga yozadi, lekin har biri to'g'ri sinxronlashtirilgan) kompilyatsiyadan o'tadi. Bu xatolarni dizayn bilan oldini olasiz (51-55 darslar).
- **Thread'ga bo'lishmasdan ham bo'ladi.** Ko'pincha umumiy holat o'rniga har thread'ga ma'lumotning o'z qismini berib, natijani qaytarib olish oddiyroq va tezroq (49-dars: scoped thread'lar, 56-dars: rayon).

## Boshqa tillar bilan: Go, C++ va TypeScript

Go'da har qanday qiymatni goroutine'ga berish mumkin, va umumiy xotiraga ehtiyotsiz tegish data race'ga olib keladi: `go test -race` uni faqat dastur ishlaganda va race sodir bo'lgandagina topadi. Rust'da shu sinf xatolar kompilyatsiyadan oldin to'xtaydi. Evaziga siz tip darajasida "nima thread'larga mos" ekanini tushunishingiz kerak.

C++ da `std::shared_ptr` sanagichi atomik (Rust'dagi `Arc`ga o'xshash), lekin uning ichidagi obyektga yozish xavfsiz emas, va bu haqda compiler hech narsa demaydi. Rust'da bu `Arc<T>: Send` uchun `T: Sync` talabi.

TypeScript'da worker'lar o'rtasida obyektlar nusxalanadi (structured clone) yoki `SharedArrayBuffer` + `Atomics` ishlatiladi, ikkalasida ham xavfsizlik tip tizimida emas, dasturchi intizomida.

## Xulosa

- Data race (bir vaqtda kirish, kamida bitta yozuvchi, sinxronizatsiya yo'q) UB; Rust safe kodda uni tip tizimi bilan taqiqlaydi.
- `T: Send` - qiymatni boshqa thread'ga ko'chirish xavfsiz; `T: Sync` - `&T`ni bir nechta thread'ga berish xavfsiz (`T: Sync` faqat va faqat `&T: Send`).
- Ikkalasi auto trait: faqat Send/Sync maydonlardan iborat tip avtomatik shunday bo'ladi; bitta Send emas maydon butun tipni Send emas qiladi.
- `Rc`, `Weak` (rc), raw pointer'lar na Send, na Sync; `Cell` va `RefCell` Send, lekin Sync emas; thread-safe alternativalar: `Arc`, `Mutex`, `RwLock`, `Atomic*`.
- E0277 xatosini pastdan yuqoriga o'qing: qaysi bound talab qilgan (`spawn`), qaysi tip buzgan (`Rc<i32>`), va "required for ..." zanjiri.
- `unsafe impl Send` faqat tipning xavfsizligini o'zingiz isbotlay olsangiz va `// SAFETY:` izohi bilan yoziladi.
