---
n: 46
slug: rc-refcell
title: "Rc va RefCell: umumiy egalik va interior mutability"
summary: "Bitta qiymatga bir nechta egasi kerak bo'lganda Rc<T> qanday ishlaydi (strong count, clone arzonligi, make_mut), nega Rc ichidagini o'zgartirib bo'lmaydi, RefCell va Cell borrow qoidalarini compile vaqtidan runtime'ga qanday ko'chiradi va Rc<RefCell<T>> naqshining xavflari."
duration: 45
sources:
  - id: rust-book
    note: "Smart Pointers bobi: Rc<T>, the Reference Counted Smart Pointer va RefCell<T> and the Interior Mutability Pattern bo'limlari"
  - id: rust-std
    note: "std::rc::Rc va std::cell hujjatlari: strong_count, make_mut, try_unwrap; RefCell borrow/borrow_mut/try_borrow_mut; Cell; 'Introducing mutability inside of something immutable' bo'limi"
  - id: rust-nomicon
    note: "Send va Sync bo'limi: Rc nega Send emas (qisqa havola), interior mutability va UnsafeCell haqida umumiy fikr"
quiz:
  - q: "`let a = Rc::new(Vehicle { .. }); let b = Rc::clone(&a); b.odometer += 50;` nega kompilyatsiya bo'lmaydi?"
    options:
      - "`Rc::clone` chuqur nusxa beradi va nusxa o'zgarmas deb belgilanadi (E0594)"
      - "`odometer` private, `Rc` orqali private maydonga faqat o'qish mumkin"
      - "`b` `mut` emas: `let mut b` deb yozilsa, shu qator kompilyatsiya bo'ladi"
      - "`Rc<T>`da `DerefMut` yo'q: u faqat shared kirish beradi (E0594)"
    answer: 3
    explain: "Rc ko'p egaga ruxsat beradi, demak qiymatga &mut berish mumkin emas (bir vaqtda ko'p & va &mut taqiqlangan). Compiler 'trait DerefMut is required to modify through a dereference, but it is not implemented for Rc<Vehicle>' deydi. O'zgartirish kerak bo'lsa ichiga RefCell/Cell qo'yiladi."
  - q: "`Rc::clone(&a)` nima qiladi?"
    options:
      - "Ichidagi qiymatni chuqur klonlab, mustaqil yangi `Rc` qaytaradi"
      - "Qiymatni klonlamaydi: faqat strong count'ni oshirib, yangi pointer qaytaradi"
      - "Count'ni atomic oshirib, qiymatni boshqa thread'ga yuborishga tayyorlaydi"
      - "Count'ni o'zgartirmaydigan `Weak` havola yaratib, uni `Rc` sifatida beradi"
    answer: 1
    explain: "Rc::clone faqat hisoblagichni oshiradi va bir xil heap blokiga ishora qiluvchi yangi Rc beradi. Qiymat oxirgi Rc drop bo'lganda (count 0) bo'shatiladi. Shu sababli `Rc::clone(&a)` yozish deyarli bepul, va `a.clone()` dan farqli o'laroq 'bu arzon pointer nusxasi' ekanini ko'rsatadi."
  - q: "Quyidagi kod nima qiladi? `let log = RefCell::new(vec![1]); let w = log.borrow_mut(); println!(\"{}\", log.borrow().len());`"
    options:
      - "Kompilyatsiya xatosi E0502: `log` allaqachon mutable borrow qilingan"
      - "1 chop etadi: o'qish uchun `borrow()` yozuvchiga xalaqit bermaydi"
      - "Run vaqtida panic: `RefCell` allaqachon mutably borrowed"
      - "`w` bo'shashini kutib qoladi: `RefCell` ichida deadlock bo'ladi"
    answer: 2
    explain: "RefCell borrow qoidalarini compile vaqtida emas, run-time'da tekshiradi. Bir vaqtda faqat bitta borrow_mut yoki ko'p borrow ruxsat. Qoida buzilsa panic (bu mashinada: 'RefCell already mutably borrowed'). Panic o'rniga Result kerak bo'lsa try_borrow/try_borrow_mut ishlatiladi. Deadlock emas: bitta thread'da kutish yo'q."
  - q: "Qaysi vaziyatda Cell<T> (RefCell o'rniga) mos?"
    options:
      - "Qiymat `Copy` va faqat get/set kerak: borrow tekshiruvi yo'q"
      - "Qiymat `String` yoki `Vec` va ichiga reference olish kerak"
      - "Qiymat thread'lar orasida bo'lishilib, o'zgartirilishi kerak"
      - "Qiymat `Drop`ga ega va o'zgarishlar run vaqtida kuzatiladi"
    answer: 0
    explain: "Cell qiymatni ichidan reference bermasdan almashtiradi (get nusxa oladi, set yangisini qo'yadi), shuning uchun borrow tekshiruvi kerak emas. Reference kerak bo'lgan (String, Vec) holatda RefCell. Ikkalasi ham Sync emas: thread'lar orasida emas."
  - q: "Nega `Rc<T>` thread'ga yuborib bo'lmaydi (thread::spawn E0277)?"
    options:
      - "`Rc` ko'rsatgan blok spawn qilgan thread'ning stack'ida turadi"
      - "`Rc` count'i atomic emas, data race xavfi bor: u `!Send`"
      - "`Rc<T>` hech qachon `'static` bo'la olmaydi, `spawn` esa uni so'raydi"
      - "`Rc` faqat shared kirish beradi, `spawn` esa `&mut` talab qiladi"
    answer: 1
    explain: "Rc hisoblagichi atomic emas, shuning uchun u sekin emas, lekin thread-safe ham emas. Compiler Send trait orqali buni taqiqlaydi: `Rc<i32>` cannot be sent between threads safely. Thread'lar orasida bo'lishish uchun Arc (atomic count), o'zgartirish uchun Arc<Mutex<T>> (51-dars)."
  - q: "`let mut mine = Rc::clone(&route); Rc::make_mut(&mut mine).push(x);` (route ham shu Rc'ni ushlab turibdi) natijasi?"
    options:
      - "Run vaqtida panic: `make_mut` umumiy (count > 1) `Rc`da ishlamaydi"
      - "`route` ham o'zgaradi: ikkalasi bitta qiymatga ishora qilgani uchun `push` umumiy"
      - "`mine` uchun qiymat klonlanadi (clone-on-write), `route` esa eski holida qoladi"
      - "Kompilyatsiya xatosi: `Rc` ichidagi qiymatga `&mut` olishning iloji yo'q"
    answer: 2
    explain: "make_mut: agar boshqa strong Rc bo'lsa ichki qiymatni klonlaydi (T: Clone talab qiladi) va yangi blokka o'tadi, yagona egasi bo'lsa joyida beradi. Natijada route o'zgarmaydi (clone-on-write), ptr_eq false, count 1/1."
task:
  title: "Umumiy log: Rc<RefCell<..>> va panic'siz tekshiruv"
  prompt: |
    Servisning bir necha komponenti bitta umumiy xabarlar logiga yozadi (bitta thread, shuning uchun `Rc` kifoya). Log `Rc<RefCell<Vec<String>>>`. Uchta funksiya kerak. Starter kompilyatsiya bo'ladi, lekin testlar yiqiladi. Testlarga va imzolarga tegmang.

    1. `make_logger(log, prefix)`: `impl Fn(&str)` qaytaradi; chaqirilganda logga `"{prefix}: {msg}"` qo'shadi. Closure `Rc` nusxasini ushlashi kerak.
    2. `drain_log(log)`: log ichidagi hamma xabarni olib, logni bo'sh qoldiradi (Vec ni nusxalamang).
    3. `try_append(log, msg)`: log boshqa joyda borrow qilingan bo'lsa `false` qaytaradi (panic qilmaydi), aks holda qo'shib `true` qaytaradi.
  lang: rust
  starter: |
    use std::cell::RefCell;
    use std::rc::Rc;

    type Log = Rc<RefCell<Vec<String>>>;

    fn make_logger(log: &Log, prefix: &'static str) -> impl Fn(&str) {
        // TODO: log'ning Rc nusxasini closure ichiga ko'chiring
        let _ = (log, prefix);
        |_msg| {}
    }

    fn drain_log(log: &Log) -> Vec<String> {
        // TODO: ichidagini olib, o'rniga bo'sh Vec qoldiring
        let _ = log;
        Vec::new()
    }

    fn try_append(log: &Log, msg: &str) -> bool {
        // TODO: try_borrow_mut
        let _ = (log, msg);
        false
    }

    fn main() {
        let log: Log = Rc::new(RefCell::new(Vec::new()));
        let gps = make_logger(&log, "gps");
        let fuel = make_logger(&log, "fuel");
        gps("signal yo'qoldi");
        fuel("kam: 8 l");
        println!("egalar: {}", Rc::strong_count(&log));
        println!("{:?}", drain_log(&log));
        println!("{}", try_append(&log, "yangi"));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn loggers_share_one_log() {
            let log: Log = Rc::new(RefCell::new(Vec::new()));
            let a = make_logger(&log, "a");
            let b = make_logger(&log, "b");
            a("1");
            b("2");
            a("3");
            assert_eq!(*log.borrow(), vec!["a: 1", "b: 2", "a: 3"]);
            assert_eq!(Rc::strong_count(&log), 3);
        }

        #[test]
        fn drain_empties_log() {
            let log: Log = Rc::new(RefCell::new(vec!["x".to_string(), "y".to_string()]));
            assert_eq!(drain_log(&log), vec!["x", "y"]);
            assert!(log.borrow().is_empty());
            assert!(drain_log(&log).is_empty());
        }

        #[test]
        fn try_append_does_not_panic() {
            let log: Log = Rc::new(RefCell::new(Vec::new()));
            assert!(try_append(&log, "ok"));
            let reader = log.borrow();
            assert!(!try_append(&log, "bloklangan"));
            drop(reader);
            assert!(try_append(&log, "yana ok"));
            assert_eq!(log.borrow().len(), 2);
        }
    }
  solution: |
    use std::cell::RefCell;
    use std::rc::Rc;

    type Log = Rc<RefCell<Vec<String>>>;

    fn make_logger(log: &Log, prefix: &'static str) -> impl Fn(&str) {
        let log = Rc::clone(log);
        move |msg| log.borrow_mut().push(format!("{prefix}: {msg}"))
    }

    fn drain_log(log: &Log) -> Vec<String> {
        std::mem::take(&mut *log.borrow_mut())
    }

    fn try_append(log: &Log, msg: &str) -> bool {
        match log.try_borrow_mut() {
            Ok(mut v) => {
                v.push(msg.to_string());
                true
            }
            Err(_) => false,
        }
    }

    fn main() {
        let log: Log = Rc::new(RefCell::new(Vec::new()));
        let gps = make_logger(&log, "gps");
        let fuel = make_logger(&log, "fuel");
        gps("signal yo'qoldi");
        fuel("kam: 8 l");
        println!("egalar: {}", Rc::strong_count(&log));
        println!("{:?}", drain_log(&log));
        println!("{}", try_append(&log, "yangi"));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn loggers_share_one_log() {
            let log: Log = Rc::new(RefCell::new(Vec::new()));
            let a = make_logger(&log, "a");
            let b = make_logger(&log, "b");
            a("1");
            b("2");
            a("3");
            assert_eq!(*log.borrow(), vec!["a: 1", "b: 2", "a: 3"]);
            assert_eq!(Rc::strong_count(&log), 3);
        }

        #[test]
        fn drain_empties_log() {
            let log: Log = Rc::new(RefCell::new(vec!["x".to_string(), "y".to_string()]));
            assert_eq!(drain_log(&log), vec!["x", "y"]);
            assert!(log.borrow().is_empty());
            assert!(drain_log(&log).is_empty());
        }

        #[test]
        fn try_append_does_not_panic() {
            let log: Log = Rc::new(RefCell::new(Vec::new()));
            assert!(try_append(&log, "ok"));
            let reader = log.borrow();
            assert!(!try_append(&log, "bloklangan"));
            drop(reader);
            assert!(try_append(&log, "yana ok"));
            assert_eq!(log.borrow().len(), 2);
        }
    }
  solutionNotes: |
    - `Rc::clone(log)` closure ichiga ko'chirilgan nusxa yaratadi. `move` closure uni ushlaydi: shuning uchun logger boshqa komponentga berilsa ham log tirik qoladi. Har logger strong count'ni bittaga oshiradi (testda 3: asl log va ikkita logger).
    - Closure `Fn`: u `log` ni o'zgartirmaydi, `RefCell::borrow_mut` esa `&self` oladi (interior mutability). `&mut` kerak bo'lmagani uchun `impl Fn(&str)` qaytarish mumkin.
    - `std::mem::take(&mut *log.borrow_mut())` Vec'ni `Default` (bo'sh Vec) bilan almashtirib, eskisini qaytaradi: nusxa yo'q. `*` `RefMut` dan `Vec` ga o'tadi (deref), `&mut` uni qarz oladi (19-dars).
    - `try_borrow_mut` `Result<RefMut, BorrowMutError>` qaytaradi: panic o'rniga xatoni qiymat sifatida ko'rasiz. `Ok(mut v)` da `RefMut` `v` scope'i tugaganda avtomatik qo'yib yuboriladi.
  checklist:
    - "`make_logger` `Rc::clone` + `move` bilan closure ichida log'ni ushlaydi"
    - "Ikkita logger bitta logga yozadi va `strong_count` kutilganidek"
    - "`drain_log` `mem::take` (yoki `replace`) ishlatadi, ma'lumotni nusxalamaydi"
    - "`try_append` `try_borrow_mut` ishlatadi va panic qilmaydi"
    - "Uchala test o'tadi"
---

## Muammo

Ownership qoidasi sodda: har qiymatning bitta egasi bor (10-dars). Lekin ba'zan bu haqiqatan yetmaydi. Telemetriya servisida bitta `Vehicle` yozuvini ikkita komponent bilan bo'lishish kerak: flot ro'yxati va dispetcher paneli. Ikkalasi ham uni ko'radi, flot yangilanishlarni yozadi. Graf yoki daraxtda bir tugunga bir nechta qo'shni ishora qiladi. Hodisa bildirgichlarida bir xil log bir nechta handler tomonidan to'ldiriladi.

Rust'da bunga ikki to'siq bor. Birinchisi: bir nechta egasi yo'q. Ikkinchisi: borrow checker bir vaqtda faqat bitta `&mut` ni ruxsat etadi, shuning uchun "ko'p egasi va hammasi o'zgartira oladi" compile vaqtida rad etiladi. Yechim ikki bosqichli. `Rc<T>` (reference counted) ko'p egalikni beradi. `RefCell<T>` esa borrow qoidalarini compile vaqtidan run-time'ga ko'chirib, `&T` orqali ham o'zgartirishga imkon beradi (interior mutability). Ikkalasi birlashtirilganda `Rc<RefCell<T>>` paydo bo'ladi: ko'p egalik va o'zgaruvchanlik. Bu kuchli, lekin Rust'ning asosiy xavfsizlik kafolatini compile vaqtidan run-time'ga surishdir: xatolar panic bo'lib chiqadi. Darsda bu kelishuvning aniq chegaralarini o'rganamiz. Thread'lar uchun bunday vositalar `Arc` va `Mutex` (51-dars).

## Asosiy g'oya

### Rc: sanaladigan egalik

`Rc<T>` qiymatni heap'ga qo'yadi va yonida hisoblagich saqlaydi: nechta `Rc` unga ishora qilayotgani (strong count). `Rc::clone(&a)` ichidagi qiymatni nusxalamaydi: faqat hisoblagichni oshiradi va xuddi shu heap blokiga ishora qiluvchi yangi pointer qaytaradi. Bu bir nechta qiymatning bitta ma'lumotga egalik qilishi: oxirgi `Rc` drop bo'lganda hisoblagich nolga tushadi va ichidagi qiymat bo'shatiladi. `Rc::strong_count(&a)` joriy sonni beradi.

Standart yozuv `Rc::clone(&a)`, `a.clone()` emas, ikkalasi bir xil ishlaydi. Lekin birinchisi "bu arzon pointer nusxasi, chuqur klon emas" ekanini aniq ko'rsatadi (`Vec` ustida `.clone()` esa qimmat).

Eng muhim cheklov: `Rc<T>` ichidagi `T` ga faqat shared (`&T`) kirish mumkin. Bu mantiqiy: ko'p egalar bor, ularning har biri `&mut T` olsa, aliasing qoidasi buzilardi (12-dars). Bu kod kompilyatsiya bo'lmaydi:

```rust
use std::rc::Rc;

struct Vehicle {
    plate: String,
    odometer: u32,
}

fn main() {
    let car = Rc::new(Vehicle {
        plate: "AB-101".to_string(),
        odometer: 1000,
    });
    let other = Rc::clone(&car);
    other.odometer += 50;
    println!("{} {}", car.odometer, car.plate);
}
```

```text
error[E0594]: cannot assign to data in an `Rc`
  --> src/main.rs:14:5
   |
14 |     other.odometer += 50;
   |     ^^^^^^^^^^^^^^^^^^^^ cannot assign
   |
   = help: trait `DerefMut` is required to modify through a dereference, but it is not implemented for `Rc<Vehicle>`
```

Xato aniq: `Rc` `Deref` ni amalga oshirgan (o'qish uchun), lekin `DerefMut` ni emas, shuning uchun `other.odometer` ga yozib bo'lmaydi (48-dars Deref ni batafsil ko'radi). Yechim ikki xil: qiymat o'zgarmasa, `Rc<T>` yetarli; o'zgarishi kerak bo'lsa, ichiga `RefCell` yoki `Cell` qo'yiladi (pastda), yoki qiymat kam bo'lishgan bo'lsa `Rc::make_mut`.

### Rc ning qo'shimcha metodlari

`Rc::ptr_eq(&a, &b)` ikki `Rc` aynan bitta heap blokiga ishora qilishini tekshiradi (qiymatlar tengligi emas, manzil tengligi). `Rc::try_unwrap(rc)` yagona egasi bo'lsa ichidagi qiymatni qaytaradi (`Ok(T)`), aks holda `Err(rc)`. `Rc::make_mut(&mut rc)` clone-on-write: yagona egasi bo'lsa `&mut T` ni joyida beradi, boshqalar ham ushlab tursa, ichki qiymatni klonlab (`T: Clone`) yangi blokka o'tadi va boshqalarga tegmaydi. Quyidagi misol hammasini ko'rsatadi.

```rust run
use std::rc::Rc;

fn main() {
    let route = Rc::new(vec!["Chilonzor", "Yunusobod", "Sergeli"]);
    println!("boshida: strong={}", Rc::strong_count(&route));

    let a = Rc::clone(&route);
    {
        let b = route.clone();
        println!(
            "ichkarida: strong={}, ptr_eq={}",
            Rc::strong_count(&route),
            Rc::ptr_eq(&a, &b)
        );
    }
    println!("blokdan keyin: strong={}", Rc::strong_count(&route));

    // make_mut: umumiy bo'lsa klon qiladi (clone-on-write)
    let mut mine = Rc::clone(&route);
    Rc::make_mut(&mut mine).push("Mirzo Ulug'bek");
    println!("route: {:?}", route);
    println!("mine:  {:?}", mine);
    println!(
        "ptr_eq={}, route strong={}",
        Rc::ptr_eq(&route, &mine),
        Rc::strong_count(&route)
    );

    // try_unwrap: yagona egasi bo'lsa ichidagini oladi
    drop(a);
    match Rc::try_unwrap(route) {
        Ok(v) => println!("olindi: {} bekat", v.len()),
        Err(_) => println!("hali boshqalar ham ushlab turibdi"),
    }
}
```

```text
boshida: strong=1
ichkarida: strong=3, ptr_eq=true
blokdan keyin: strong=2
route: ["Chilonzor", "Yunusobod", "Sergeli"]
mine:  ["Chilonzor", "Yunusobod", "Sergeli", "Mirzo Ulug'bek"]
ptr_eq=false, route strong=2
olindi: 3 bekat
```

Hisoblagich ketma-ketligini kuzating: `route` bilan 1; `a` va `b` qo'shilgach 3; `b` blok oxirida drop bo'lib 2. `mine` yaratilganda yana bir egasi (3), lekin `make_mut` uni ajratdi: `mine` yangi blokka o'tdi, `route` va `a` eskisida qoldi (strong=2), `ptr_eq=false`. `route` o'zgarmadi, `mine` esa yangi bekatga ega. Oxirida `a` drop qilindi va `route` yagona egaga aylandi, shuning uchun `try_unwrap` `Ok` berdi.

Qiymat o'zgarmasa, `Rc<str>` va `Rc<[T]>` ham bor: `let plate: Rc<str> = Rc::from("AB-101");`. Bu bitta heap blok (hisoblagich va matn), `String` dagi alohida capacity maydoni yo'q, `Rc::clone` esa yana faqat hisoblagichni oshiradi. Bir xil mashina raqami yuz minglab yozuvda takrorlansa, har yozuvga alohida `String` berishdan ko'ra bitta `Rc<str>` ni bo'lishish xotirani tejaydi. Bu faqat o'qish uchun: ichidagi matnni o'zgartirib bo'lmaydi. Thread'lar orasida xuddi shu g'oya `Arc<str>` bilan (51-dars).

## Chuqurroq: interior mutability

### Cell va RefCell

Odatiy qoida: `&T` orqali o'zgartirib bo'lmaydi. Interior mutability uni bukadi: tip tashqaridan `&self` oladi, lekin ichida o'zgartirishga ruxsat beradi, qoidani esa o'zi tekshiradi. std shunday ikki tipni beradi:

- `Cell<T>`: `get` (nusxa olish, `T: Copy`) va `set` (almashtirish) bilan ishlaydi. Ichidan reference bermaydi, shuning uchun borrow tekshiruvi kerak emas. Kichik `Copy` qiymatlar (hisoblagich, bayroq) uchun.
- `RefCell<T>`: ichidagiga `borrow()` (`Ref<T>`, shared) va `borrow_mut()` (`RefMut<T>`, exclusive) orqali kiradi. Qoida o'sha: bir vaqtda yoki ko'p `Ref`, yoki bitta `RefMut`. Lekin tekshiruv run-time'da: ichida joriy faol borrow'lar hisoblagichi bor. Qoida buzilsa `borrow` va `borrow_mut` panic qiladi. `try_borrow` va `try_borrow_mut` esa `Result` qaytaradi.

Muhim: borrow qoidalari yo'qolmaydi, ular tekshiruv vaqti o'zgaradi. Compile vaqtida xato o'rniga run-time panic. Shuning uchun `RefCell` borrow checker'dan qochish usuli emas: u compiler isbotlay olmaydigan, lekin siz to'g'ri ekaniga ishonadigan holatlar uchun. Va `Ref`/`RefMut` scope'dan chiqqanda qo'yib yuboriladi (guard pattern).

### Panic'ni ko'rish

Bu kod kompilyatsiya bo'ladi, lekin ishga tushganda panic qiladi (bu lokal natija, Rust 1.100.1):

```rust
use std::cell::RefCell;
use std::rc::Rc;

fn main() {
    let log = Rc::new(RefCell::new(Vec::<String>::new()));
    let a = Rc::clone(&log);
    let first = log.borrow();
    println!("o'qilmoqda: {}", first.len());
    a.borrow_mut().push("yangi".to_string());
    println!("{}", first.len());
}
```

```text
o'qilmoqda: 0

thread 'main' (26915) panicked at src/main.rs:9:7:
RefCell already borrowed
```

`first` faol shared borrow, `a.borrow_mut()` esa exclusive talab qiladi: ikkalasi bir vaqtda mumkin emas. Tipik muammo: `Rc<RefCell<T>>` ni ikki joyga tarqatganingizda, bir joyda `borrow()` ni uzoq ushlab turib, boshqa joyda `borrow_mut()` chaqirasiz. Xato compile vaqtida ko'rinmaydi, shuning uchun tekshiruv qiyinroq. Qoida: borrow'ni qisqa tuting (bir ifoda ichida), `Ref`/`RefMut` ni o'zgaruvchiga saqlab uzoq yashatmang, va chaqiruvchi funksiya natijani qaytarib bo'lgach borrow'ni qo'yib yuboring. Teskari xabar ham bor: `borrow()` faol `RefMut` paytida chaqirilsa "RefCell already mutably borrowed" chiqadi.

### Yashirin Ref: vaqtinchalik qiymat umri

Panic'ning eng ayyor ko'rinishida `borrow()` ni o'zgaruvchiga saqlamaysiz ham, u baribir tirik qoladi. Qoida: ifodadagi vaqtinchalik qiymat ifoda oxirigacha yashaydi, `if let` va `match` da esa shu ifoda butun blok davomida. Bu kod kompilyatsiya bo'ladi va panic qiladi:

```rust
use std::cell::RefCell;

fn main() {
    let log = RefCell::new(vec![10, 20]);
    if let Some(first) = log.borrow().first() {
        log.borrow_mut().push(*first);
    }
    println!("{:?}", log.borrow());
}
```

```text
thread 'main' (17602) panicked at src/main.rs:6:13:
RefCell already borrowed
```

`log.borrow()` `Ref` yaratadi, `first()` undan reference oladi, shuning uchun `Ref` `if let` tanasi tugaguncha tirik turadi. Tanadagi `borrow_mut()` esa unga zid. Compiler buni ko'rmaydi, chunki `RefCell` borrow'ni run-time'ga ko'chirgan. Tuzatish: qiymatni nusxalab (yoki klonlab) borrow'ni alohida ifodada tugating, keyin blokka kiring.

```rust run
use std::cell::RefCell;

fn main() {
    let log = RefCell::new(vec![10, 20]);
    // Ref shu qatorning o'zida tugaydi: copied() qiymatni nusxalaydi
    let first = log.borrow().first().copied();
    if let Some(first) = first {
        log.borrow_mut().push(first);
    }
    println!("{:?}", log.borrow());
}
```

```text
[10, 20, 10]
```

Amaliy qoida: `RefCell` dan biror narsa kerak bo'lsa, uni `copied()`, `clone()` yoki `len()` kabi natija bilan darhol ajratib oling va `Ref` ni bir ifoda ichida tugating.

### Rc thread'ga yuborilmaydi

`Rc` hisoblagichi oddiy (atomic bo'lmagan) qo'shish bilan o'zgaradi. Ikki thread bir vaqtda clone/drop qilsa data race bo'lardi. Shuning uchun `Rc` `Send` emas. Compiler buni thread yaratganda ushlaydi (thread'lar 49-darsda):

```rust
use std::rc::Rc;
use std::thread;

fn main() {
    let shared = Rc::new(5);
    let handle = thread::spawn(move || {
        println!("{shared}");
    });
    handle.join().unwrap();
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0277]: `Rc<i32>` cannot be sent between threads safely
   --> src/main.rs:6:32
    |
  6 |       let handle = thread::spawn(move || {
    |                    ------------- ^------
    |                    |             |
    |  __________________|_____________within this `{closure@src/main.rs:6:32: 6:39}`
    | |                  |
    | |                  required by a bound introduced by this call
  7 | |         println!("{shared}");
  8 | |     });
    | |_____^ `Rc<i32>` cannot be sent between threads safely
    |
    = help: within `{closure@src/main.rs:6:32: 6:39}`, the trait `Send` is not implemented for `Rc<i32>`
note: required because `shared` is used within this closure
note: required by a bound in `spawn`
```

Chiqish `thread::spawn` ning `F: Send + 'static` bound'ini va `Rc<i32>` da `Send` yo'qligini aytadi. Yechim: atomic hisoblagichli `Arc` (51-dars). Send va Sync nima ekanini 50-darsda o'rganamiz; bu yerda faqat: bitta thread ichida `Rc`, ko'p thread uchun `Arc`.

## Misol: flot va dispetcher bitta Vehicle'ni ko'radi

Quyidagi dasturda `Vehicle` yozuvi flot ro'yxati va dispetcher panelida umumiy, flot orqali yangilanadi va dispetcher o'zgarishni ko'radi. `Cell` esa dispetcherning o'qishlar hisoblagichi: `report(&self)` o'zi `&self` oladi, lekin hisoblagichni oshiradi.

```rust run
use std::cell::{Cell, RefCell};
use std::rc::Rc;

struct Vehicle {
    plate: String,
    odometer: u32,
}

struct Dispatcher {
    name: &'static str,
    reads: Cell<u32>,
    watching: Vec<Rc<RefCell<Vehicle>>>,
}

impl Dispatcher {
    // &self: ichki o'zgaruvchanlik (Cell) sanagichni o'zgartiradi
    fn report(&self) -> String {
        self.reads.set(self.reads.get() + 1);
        let parts: Vec<String> = self
            .watching
            .iter()
            .map(|v| {
                let v = v.borrow();
                format!("{}={}", v.plate, v.odometer)
            })
            .collect();
        format!("{}: {}", self.name, parts.join(", "))
    }
}

fn main() {
    let car = Rc::new(RefCell::new(Vehicle {
        plate: "AB-101".to_string(),
        odometer: 1000,
    }));
    let fleet = vec![Rc::clone(&car)];
    let night = Dispatcher {
        name: "tungi smena",
        reads: Cell::new(0),
        watching: vec![Rc::clone(&car)],
    };
    println!("egalar: {}", Rc::strong_count(&car));

    // fleet orqali o'zgartiramiz, dispatcher o'zgarishni ko'radi
    fleet[0].borrow_mut().odometer += 50;
    println!("{}", night.report());
    println!("{}", night.report());
    println!("report chaqirildi: {}", night.reads.get());

    // Runtime tekshiruv: faol borrow paytida borrow_mut xato
    let reader = car.borrow();
    println!("try_borrow_mut: {}", car.try_borrow_mut().is_err());
    drop(reader);
    println!("reader'dan keyin: {}", car.try_borrow_mut().is_ok());
}
```

```text
egalar: 3
tungi smena: AB-101=1050
tungi smena: AB-101=1050
report chaqirildi: 2
try_borrow_mut: true
reader'dan keyin: true
```

Qadamlarni ko'ramiz. `car` ni uch joy ushlaydi: asl `Rc`, `fleet` va `night.watching` ichidagi nusxalar (egalar: 3). Hammasi bitta `Vehicle` ga ishora qiladi: `fleet[0].borrow_mut().odometer += 50` ni bajargandan keyin `night.report()` 1050 ni ko'rsatadi. `borrow_mut()` natijasi vaqtinchalik (`RefMut`), ifoda tugaganda qo'yib yuboriladi, shuning uchun keyingi `report` ichidagi `borrow()` panic qilmaydi. `report` ichida `let v = v.borrow();` closure ichida yashaydi va har iteratsiyada qo'yib yuboriladi. `Cell` `reads` ni `&self` bilan o'zgartirdi: `Dispatcher` immutable `night` o'zgaruvchisida turibdi, lekin hisoblagich o'sdi (2).

Oxirgi qismda `reader` faol bo'lganda `try_borrow_mut()` xato qaytardi (panic emas), `drop(reader)` dan keyin esa muvaffaqiyat. Bu xatti-harakat panic o'rniga boshqariladigan `Result` kerak bo'lgan joyda (masalan, qayta kirishdan himoya) ishlatiladi.

## Qachon qo'llamaslik kerak

`Rc<RefCell<T>>` ko'pincha dizayn xatosining belgisi: egalik tuzilmasi aniq emas, shuning uchun "hamma hammaga ishora qiladi". Birinchi yechim: ma'lumotni bitta egasiga bering, qolganlar `&` yoki `&mut` bilan qarz olsin yoki ID/indeks saqlasin (arena). Ikkinchi: `Rc<T>` yetarli bo'lsa (o'zgarmas, umumiy ma'lumot, masalan konfiguratsiya), `RefCell` qo'shmang. Uchinchi: faqat bir joyda o'zgartirilsa, qo'shni komponentlarga `Rc<T>` emas, `&T` bering.

`RefCell` ning run-time xarajatlari va panic xavfi bor: har `borrow` hisoblagichni tekshiradi va yangilaydi, qoida buzilishi test paytida ham ko'rinmasligi mumkin (faqat ma'lum kod yo'lida). `Rc<RefCell<T>>` ichida `Rc` sikllari xotira oqishiga olib keladi (47-dars). `Rc` va `RefCell` thread'lar orasida bo'lishilmaydi (`!Send`, `!Sync`): ko'p thread kerak bo'lsa `Arc<Mutex<T>>` (51-dars). `Cell` esa faqat `Copy` yoki almashtirish (`replace`, `take`) bilan ishlaydi: ichidan reference berolmaydi.

Chiqish yo'li ham bor: `RefCell` ni umuman ishlatmay, `Rc::get_mut` (yagona egasi bo'lsa `&mut`) yoki `Rc::make_mut` (clone-on-write) bilan yetarlicha natijaga erishish mumkin. Bu compile vaqtida tekshiriladi va panic xavfi yo'q.

## Boshqa tillar bilan: JavaScript, Python va C++

JavaScript va Python'da har ob'ekt allaqachon umumiy: bir nechta o'zgaruvchi bitta ob'ektga ishora qiladi va hamma uni o'zgartira oladi. Bu qulay, lekin "kim o'zgartirdi" savoliga javob berish qiyin (aliasing xatolari). Python'ning reference counting'i `Rc` ga o'xshaydi, lekin Python'da sikllarni GC alohida topadi; Rust'da `Rc` sikllarni topmaydi (47-dars). Rust'da umumiy o'zgaruvchanlikni ochiq tanlaysiz: `Rc<RefCell<T>>` yozuvining o'zi ogohlantirish.

C++'da `std::shared_ptr<T>` `Arc` ga yaqinroq (atomic hisoblagich, thread-safe), bir thread uchun yengil analog yo'q (`Rc` shu bo'shliqni to'ldiradi). `shared_ptr` ichidagi ob'ektni xohlagancha o'zgartirish mumkin va data race javobgarligi dasturchida; Rust'da bu `RefCell` run-time tekshiruvi va `Send`/`Sync` qoidalari bilan chegaralangan. Go'da bu masala yo'q: GC va `sync.Mutex` bilan hal qilinadi.

## Xulosa

- `Rc<T>` ko'p egalik beradi: `Rc::clone` faqat hisoblagichni oshiradi (chuqur nusxa emas), oxirgi egasi drop bo'lganda qiymat bo'shatiladi.
- `Rc<T>` ichidagiga faqat `&T` orqali kiriladi (E0594). Yagona egasi bo'lsa `get_mut`, umumiy bo'lsa `make_mut` (clone-on-write).
- `RefCell<T>` borrow qoidalarini run-time'da tekshiradi: bir vaqtda ko'p `borrow()` yoki bitta `borrow_mut()`, aks holda panic. `try_borrow*` panic o'rniga `Result` beradi.
- `Cell<T>` `Copy` qiymatlar uchun: `get`/`set`, reference yo'q, tekshiruv yo'q.
- `Rc<RefCell<T>>` ko'p egalik va o'zgaruvchanlikni birlashtiradi, lekin xatolarni compile vaqtidan run-time panic'ga suradi: avval egalikni soddalashtirishga harakat qiling.
- `Rc` va `RefCell` thread'lar uchun emas (`Rc: !Send`): thread'larda `Arc` va `Mutex` (51-dars).
