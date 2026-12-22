---
n: 49
slug: threadlar
title: "Thread'lar: spawn, join, move closure va scoped thread'lar"
summary: "OS thread'ni thread::spawn bilan ishga tushirish, JoinHandle va join natijasi, thread ichidagi panic, nega spawn closure'i 'static bo'lishi va move talab qilishi, thread::scope bilan stack'dagi ma'lumotni qarz olish va Builder orqali nom berish."
duration: 40
sources:
  - id: rust-book
    note: "16-bob (Fearless Concurrency), thread'lar bo'limi: 1:1 modeli, spawn, join va move closure'lar"
  - id: rust-std
    note: "std::thread modul hujjati: detached thread, JoinHandle::join natijasi, Builder, nom va default stack hajmi; thread::scope va Scope"
  - id: atomics-book
    note: "1-bob (Basics of Rust Concurrency): thread'lar, scoped thread'lar va panic bilan bog'liq qismlar"
quiz:
  - q: "Quyidagi kod nima uchun kompilyatsiya bo'lmaydi? `let speeds = vec![60.0, 72.5]; let h = thread::spawn(|| println!(\"{:?}\", speeds)); h.join().unwrap();`"
    options:
      - "println! stdout'ni ishlatgani uchun uni thread ichida chaqirib bo'lmaydi"
      - "closure `speeds`ni faqat qarz oladi, spawn esa 'static talab qiladi (E0373)"
      - "Vec<f64> Send emas, chunki f64 qiymatlarni thread'lar orasida uzatib bo'lmaydi"
      - "join() faqat qiymat qaytaradigan thread'ning handle'ida chaqirilishi mumkin"
    answer: 1
    explain: "Compiler E0373 beradi: closure `speeds`ga reference ushlaydi, lekin spawn'ning `F: 'static` sharti reference'larni qabul qilmaydi. Yechim: `move` bilan egalikni thread'ga berish yoki thread::scope ishlatish. println! va Vec<f64> bilan muammo yo'q, join esa qiymat qaytarmaydigan thread uchun ham chaqiriladi."
  - q: "Thread ichida panic bo'ldi va siz `handle.join()` chaqirdingiz. Nima bo'ladi?"
    options:
      - "Asosiy thread ham darhol panic qiladi: panic join orqali o'zi ko'chadi"
      - "Butun dastur jimgina tugaydi va join() umuman qaytmaydi"
      - "join() Err(payload) qaytaradi, asosiy thread esa davom eta oladi"
      - "join() abadiy kutadi, chunki panic bo'lgan thread natija bermaydi"
    answer: 2
    explain: "Panic faqat o'sha thread'ni to'xtatadi (stack unwind qilinadi). join() Err ichida panic'ga berilgan qiymatni (Box<dyn Any + Send>) qaytaradi. Agar natijada unwrap() chaqirsangiz, panic asosiy thread'ga ko'chadi, lekin buni siz tanlaysiz."
  - q: "`thread::spawn(move || { ... })` chaqirildi, handle saqlanmadi (`let _ = ...` ham yo'q) va main funksiyasi tugadi. Spawn qilingan thread hali ishlayotgan edi. Nima bo'ladi?"
    options:
      - "Dastur main tugagach ham spawn qilingan thread tugashini kutib turadi"
      - "Compiler ishlatilmay qolgan JoinHandle uchun kompilyatsiya xatosi beradi"
      - "Thread'ni operatsion tizim saqlab qoladi va u fon rejimida ishlayveradi"
      - "Thread detached bo'ladi, main tugagach dastur bilan birga uzilib qoladi"
    answer: 3
    explain: "std hujjati: main thread tugasa, boshqa thread'lar ishlayotgan bo'lsa ham butun dastur to'xtaydi. Handle tashlab yuborilsa thread detached bo'ladi, uni kutish uchun yo'l qolmaydi. Compiler bu uchun xato bermaydi, JoinHandle #[must_use] emas."
  - q: "Nima uchun thread::scope ichida `s.spawn(|| ...)` stack'dagi `readings` vektoriga reference'ni `move`siz ushlay oladi?"
    options:
      - "scope chiqishdan oldin thread'larni join qiladi, reference'lar yashaydi"
      - "scope ichidagi thread'lar uchun borrow checker tekshiruvi o'chirib qo'yiladi"
      - "Scoped thread'lar OS thread emas, shuning uchun ular reference bilan xavfsiz"
      - "scope vektorni yashirincha clone qilib, har bir thread'ga nusxa beradi"
    answer: 0
    explain: "thread::scope qaytishidan oldin barcha scoped thread'larni kutadi. Shu sababli closure'ga 'static emas, scope'ning o'z lifetime'i yetarli. Borrow checker o'chirilmaydi: ikki thread bitta vektorni o'zgartirmoqchi bo'lsa E0499 beradi. Scoped thread'lar oddiy OS thread'lar va clone qilinmaydi."
  - q: "Ikki thread'ga `println!` qildingiz. Siz bir marta ishga tushirganda 'A' qatorlari birinchi, keyingi safar aralash chiqdi. Bu nimani anglatadi?"
    options:
      - "Rust standart kutubxonasida bug bor: tartib har safar bir xil bo'lishi shart"
      - "println! thread-safe emas va ikki thread bir qator ichidagi baytlarni buzadi"
      - "Bu faqat debug rejimga xos: release build'da thread tartibi qat'iy bo'ladi"
      - "Tartibni OS scheduler belgilaydi, Rust uni umuman kafolatlamaydi"
    answer: 3
    explain: "Thread'lar mustaqil rejalashtiriladi, chiqish tartibi har ishga tushirishda farq qilishi mumkin. println! stdout'ni lock qiladi, shuning uchun bitta chaqiruv qatorlari bir-biriga aralashib ketmaydi (lekin qatorlar tartibi baribir kafolatlanmagan). Bu bug emas, concurrency'ning tabiati. Tartib kerak bo'lsa, join yoki sinxronizatsiya ishlatiladi."
  - q: "Quyidagilardan qaysi biri spawn qilingan thread'dan natija olishning to'g'ri usuli?"
    options:
      - "Thread ichida global o'zgaruvchiga yozish va main'da `sleep` bilan kutish"
      - "closure'dan qiymat qaytarish va handle.join().unwrap() bilan olish"
      - "handle.result() chaqirish"
      - "Thread'ni `return` bilan to'xtatib, qiymatni stderr'dan o'qish"
    answer: 1
    explain: "JoinHandle<T> thread closure'ining qaytarish tipi T'ni saqlaydi. join() uni Result<T, ...> ichida beradi. Sleep bilan kutish noaniq (race), `result()` metodi mavjud emas."
task:
  title: "Telemetriya yozuvlaridan maksimal tezlikni parallel topish"
  prompt: |
    Avtopark platformasi bir mashinaning minglab tezlik o'lchovini saqlaydi. `max_speed_parallel` funksiyasi hozir hammasini bitta thread'da ketma-ket ko'rib chiqadi. Kod kompilyatsiya bo'ladi va to'g'ri ishlaydi, lekin parallel emas.

    Funksiyani `std::thread::scope` yordamida qayta yozing: `speeds` bo'lagini `parts` ta teng (oxirgisi qisqaroq bo'lishi mumkin) qismga bo'ling, har qismni alohida scoped thread'da qayta ishlang va natijalarni birlashtiring. Ma'lumotni clone qilmang va Arc ishlatmang: thread'lar `speeds` bo'laklarini to'g'ridan-to'g'ri qarz olsin. Bo'sh `speeds` yoki `parts == 0` uchun `None` qaytaring. Imzoni o'zgartirmang.
  lang: rust
  starter: |
    fn max_speed_parallel(speeds: &[f64], parts: usize) -> Option<f64> {
        if speeds.is_empty() || parts == 0 {
            return None;
        }
        // TODO: parallel qiling
        speeds.iter().cloned().reduce(f64::max)
    }

    fn main() {
        let speeds: Vec<f64> = (0..1000).map(|i| (i % 97) as f64 + 0.5).collect();
        println!("{:?}", max_speed_parallel(&speeds, 4));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn finds_max() {
            let speeds: Vec<f64> = (0..1000).map(|i| (i % 97) as f64 + 0.5).collect();
            assert_eq!(max_speed_parallel(&speeds, 4), Some(96.5));
            assert_eq!(max_speed_parallel(&speeds, 7), Some(96.5));
            assert_eq!(max_speed_parallel(&speeds, 5000), Some(96.5));
        }

        #[test]
        fn empty_and_zero() {
            assert_eq!(max_speed_parallel(&[], 4), None);
            assert_eq!(max_speed_parallel(&[1.0], 0), None);
        }
    }
  solution: |
    use std::thread;

    fn max_speed_parallel(speeds: &[f64], parts: usize) -> Option<f64> {
        if speeds.is_empty() || parts == 0 {
            return None;
        }
        let chunk_size = speeds.len().div_ceil(parts);
        thread::scope(|s| {
            let handles: Vec<_> = speeds
                .chunks(chunk_size)
                .map(|chunk| s.spawn(move || chunk.iter().cloned().fold(f64::MIN, f64::max)))
                .collect();
            handles
                .into_iter()
                .map(|h| h.join().expect("worker panic qildi"))
                .reduce(f64::max)
        })
    }

    fn main() {
        let speeds: Vec<f64> = (0..1000).map(|i| (i % 97) as f64 + 0.5).collect();
        println!("{:?}", max_speed_parallel(&speeds, 4));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn finds_max() {
            let speeds: Vec<f64> = (0..1000).map(|i| (i % 97) as f64 + 0.5).collect();
            assert_eq!(max_speed_parallel(&speeds, 4), Some(96.5));
            assert_eq!(max_speed_parallel(&speeds, 7), Some(96.5));
            assert_eq!(max_speed_parallel(&speeds, 5000), Some(96.5));
        }

        #[test]
        fn empty_and_zero() {
            assert_eq!(max_speed_parallel(&[], 4), None);
            assert_eq!(max_speed_parallel(&[1.0], 0), None);
        }
    }
  solutionNotes: |
    - `chunks(chunk_size)` bo'lakni nusxalamasdan `&[f64]` bo'laklariga ajratadi. `div_ceil` qismlar sonini `parts`dan oshirmaydi va `chunks(0)` panic'idan saqlaydi (bo'sh holat oldindan qaytarilgan).
    - `thread::scope` ichidagi thread'lar scope tugashidan oldin join qilinadi, shuning uchun closure `speeds`ni `move`siz, 'static talabisiz qarz olishi mumkin. Bu yerdagi `move` faqat `chunk` reference'ini (Copy) closure'ga ko'chiradi.
    - Handle'lar avval `collect` qilinadi, keyin join qilinadi. Agar `spawn` va `join`ni bir iteratorda ketma-ket chaqirsangiz, har thread keyingisi boshlanishidan oldin tugab, parallellik yo'qoladi.
    - Natijalar `reduce(f64::max)` bilan birlashtiriladi. `parts` ko'p bo'lganda (5000) bo'laklar soni `speeds.len()`dan oshmaydi.
  checklist:
    - "Natija ketma-ket versiya bilan bir xil (Some(96.5))"
    - "`thread::scope` va `s.spawn` ishlatilgan, `Arc` va `clone` yo'q"
    - "Bo'sh kirish va `parts == 0` uchun `None`"
    - "Barcha handle'lar join qilingandan keyingina natija birlashtirilgan"
    - "`parts` kirish uzunligidan katta bo'lganda ham panic yo'q"
---

## Muammo

Avtopark monitoring platformasiga har soniyada minglab GPS nuqtalari keladi. Ularni bitta thread'da ketma-ket qayta ishlasangiz, zamonaviy protsessorning sakkiz yoki o'n olti yadrosidan faqat bittasi ishlaydi, qolganlari bekor turadi. Ish bir-biriga bog'liq bo'lmagan bo'laklarga bo'linadigan bo'lsa (har mashinaning statistikasi, har fayl bo'lagi), uni bir necha thread'ga taqsimlash tezlikni sezilarli oshiradi.

Lekin thread'lar yangi xato turini olib keladi. C va C++ da ikki thread bir xil xotiraga bir vaqtda yozsa, natija noaniq bo'ladi (data race), va dastur ba'zan ishlab, ba'zan tasodifiy buziladi. Go'da `go func()` yozish juda oson, lekin umumiy xotiraga sinxronizatsiyasiz kirish ham shunchalik oson. Node.js'da esa asosiy kod bitta thread'da ishlaydi va CPU og'ir ishlar uchun `worker_threads` kerak bo'ladi, unda xotira umumiy emas, xabarlar nusxalanadi.

Rust thread'larni standart kutubxonada beradi va xavfsizlik qoidalarini kompilyatsiya vaqtida tekshiradi. Bu dars thread'ni yaratish va kutishning asosiy mexanikasini, ownership qoidalari thread chegarasida qanday ko'rinishini va compiler xatolarini o'qishni o'rgatadi. Umumiy holat (Mutex), thread'lar orasida xabar almashish (channel) va compiler thread-safety'ni aynan qanday tekshirishi keyingi darslarda keladi.

## Asosiy g'oya

### OS thread va 1:1 model

The Rust Book 16-bobi aytganidek, Rust standart kutubxonasi 1:1 modelidan foydalanadi: har bir `std::thread` operatsion tizimning bitta haqiqiy thread'iga mos keladi. Rust'da "green thread" yoki o'z rejalashtiruvchisi std ichida yo'q. Demak thread yaratish tizim chaqiruvi, har thread'ning o'z stack'i bor va rejalashtirishni OS bajaradi. std hujjatiga ko'ra default stack hajmi platformaga bog'liq va o'zgarishi mumkin, hozir barcha Tier-1 platformalarda 2 MiB. Main thread'ning stack hajmini Rust belgilamaydi.

Bu birinchi muhim xulosa: thread arzon emas. Ular minglab emas, odatda yadro soniga yaqin yoki bir necha baravar ko'p sondagi og'ir ishlar uchun. Minglab bir vaqtdagi I/O ulanishlar uchun async Rust ishlatiladi (57-dars).

### spawn va JoinHandle

Yangi thread `thread::spawn` bilan yaratiladi. U closure qabul qiladi va `JoinHandle<T>` qaytaradi, bunda `T` closure'ning qaytarish tipi. `handle.join()` chaqirilgan thread tugashini kutadi va `Result<T, Box<dyn Any + Send>>` qaytaradi.

Muhim nuqtalar std hujjatidan:

- Handle'ni tashlab yuborsangiz, thread "detached" bo'ladi: uni kutish yo'li qolmaydi.
- Main thread tugasa, boshqa thread'lar hali ishlayotgan bo'lsa ham butun dastur to'xtaydi, thread'lar stack'idagi destructor'lar bajarilmasligi mumkin.
- Thread'lar orasida ota-bola munosabati yo'q: thread'ni yaratgan thread tugagan bo'lsa ham yangi thread davom etadi (main bundan mustasno).

Thread tartibi haqida: ikkita thread `println!` qilsa, qaysi qator birinchi chiqishini OS scheduler belgilaydi. Quyidagi kod to'g'ri, lekin chiqish tartibi har ishga tushirishda farq qilishi mumkin:

```rust
use std::thread;

fn main() {
    let a = thread::spawn(|| {
        for i in 0..3 {
            println!("A: {i}");
        }
    });
    let b = thread::spawn(|| {
        for i in 0..3 {
            println!("B: {i}");
        }
    });
    a.join().unwrap();
    b.join().unwrap();
}
```

Bu yerda qisqa ish bo'lgani uchun odatda A qatorlari avval chiqadi, lekin buni hech narsa kafolatlamaydi. Natijani deterministik qilish kerak bo'lsa, thread'lar natijani qaytaradi va asosiy thread ularni belgilangan tartibda `join` qiladi. Quyida shunday qilamiz.

## Chuqurroq: 'static, move va compiler xatolari

### Nega closure `move` talab qiladi

Birinchi urinish ko'pincha shunday bo'ladi: vektor bor, uni thread'da o'qimoqchimiz.

```rust
use std::thread;

fn main() {
    let readings = vec![12.5_f64, 13.1, 12.9];

    let handle = thread::spawn(|| {
        println!("o'rtacha: {}", readings.iter().sum::<f64>() / readings.len() as f64);
    });

    handle.join().unwrap();
}
```

Bu kod kompilyatsiya bo'lmaydi. Haqiqiy `rustc` chiqishi (qisqartirilgan):

```text
error[E0373]: closure may outlive the current function, but it borrows `readings`, which is owned by the current function
 --> a1.rs:6:32
  |
6 |     let handle = thread::spawn(|| {
  |                                ^^ may outlive borrowed value `readings`
7 |         println!("o'rtacha: {}", readings.iter().sum::<f64>() / readings.len() as f64);
  |                                  -------- `readings` is borrowed here
  |
note: function requires argument type to outlive `'static`
help: to force the closure to take ownership of `readings` (and any other referenced variables), use the `move` keyword
  |
6 |     let handle = thread::spawn(move || {
  |                                ++++
```

Xatoni o'qish: compiler closure `readings`ni reference orqali ushlaganini ("is borrowed here"), `spawn` esa argumentdan `'static` talab qilishini aytadi ("outlive `'static`"). Sababi `spawn` imzosida: `F: FnOnce() -> T + Send + 'static`. Yangi thread qachon tugashi noma'lum, u `main` funksiyasi (yoki uni chaqirgan funksiya) qaytib, `readings` yo'q bo'lganidan keyin ham ishlayotgan bo'lishi mumkin. Agar closure `readings`ga reference ushlab tursa, bu dangling reference bo'lardi. 'static lifetime ma'nosi 18-darsda: bu yerda uning amaliy ma'nosi "closure hech qanday lokal o'zgaruvchiga reference ushlamaydi".

Yechim compiler yordam matnida: `move`. U closure'ga ishlatilgan o'zgaruvchilarning egaligini ko'chiradi (10-dars), shundan keyin vektor thread'ning o'ziga tegishli bo'ladi. Bundan oqibat: ko'chirilgandan keyin asl o'zgaruvchidan foydalanib bo'lmaydi.

```rust
use std::thread;

fn main() {
    let readings = vec![12.5_f64, 13.1, 12.9];

    let handle = thread::spawn(move || readings.len());

    println!("{}", readings.len());
    handle.join().unwrap();
}
```

Bu ham kompilyatsiya bo'lmaydi:

```text
error[E0382]: borrow of moved value: `readings`
 --> a2.rs:8:20
  |
4 |     let readings = vec![12.5_f64, 13.1, 12.9];
  |         -------- move occurs because `readings` has type `Vec<f64>`, which does not implement the `Copy` trait
5 |
6 |     let handle = thread::spawn(move || readings.len());
  |                                ------- -------- variable moved due to use in closure
  |                                |
  |                                value moved into closure here
7 |
8 |     println!("{}", readings.len());
  |                    ^^^^^^^^ value borrowed here after move
```

Bu oddiy move xatosi (10-dars), faqat thread bilan: egalik boshqa thread'ga ketdi. Ikkala thread'ga bir xil ma'lumot kerak bo'lsa, uch yo'l bor: clone qilish (ma'lumot kichik bo'lsa), `Arc` orqali umumiy egalik (51-dars) yoki ma'lumot stack'da qolsin deb scoped thread'lardan foydalanish (quyida).

### Thread ichidagi panic

Thread panic qilsa, faqat o'sha thread'ning stack'i unwind qilinadi (destructor'lar ishlaydi). Boshqa thread'lar davom etadi. Xato `join()` natijasida ko'rinadi: `Err(payload)`, bunda payload `Box<dyn Any + Send>` va unda `panic!`ga berilgan qiymat bor (odatda `&'static str` yoki `String`). Bu Go'dagi `recover` yoki JavaScript'dagi `try/catch`ga o'xshab ko'rinsa ham, std hujjati ta'kidlaganidek, bu "try/catch mexanizmi" sifatida mo'ljallanmagan: panic'lar fatal mantiqiy xatolar uchun. Servisda sabab: worker panic qilsa, uni qayta ishga tushirish yoki butun jarayonni to'xtatish haqida qaror qabul qilish uchun join natijasi kerak.

Panic xabari stderr'ga chiqadi, join natijasi esa kodda qayta ishlanadi. Quyidagi misol ikkinchi thread'da panic'ni ataylab chaqiradi.

```rust run
use std::thread;

fn parse_speed(raw: &str) -> f64 {
    raw.parse().expect("tezlik son bo'lishi kerak")
}

fn main() {
    let good = thread::spawn(|| parse_speed("72.5"));
    let bad = thread::spawn(|| parse_speed("72,5"));

    match good.join() {
        Ok(v) => println!("birinchi: {v}"),
        Err(_) => println!("birinchi thread panic qildi"),
    }
    match bad.join() {
        Ok(v) => println!("ikkinchi: {v}"),
        Err(payload) => {
            let msg = payload
                .downcast_ref::<String>()
                .map(|s| s.as_str())
                .or_else(|| payload.downcast_ref::<&str>().copied())
                .unwrap_or("noma'lum");
            println!("ikkinchi thread panic qildi: {msg}");
        }
    }
    println!("main ishlashda davom etadi");
}
```

Stdout'dagi chiqish (panic xabari stderr'ga alohida chiqadi, u thread nomi va joyni ko'rsatadi):

```text
birinchi: 72.5
ikkinchi thread panic qildi: tezlik son bo'lishi kerak: ParseFloatError { kind: Invalid }
main ishlashda davom etadi
```

`expect` bilan chaqirilgan panic'ning payload'i formatlangan `String`, shuning uchun avval `String`ga downcast qilinadi, keyin `&str`ga (31-dars: panic va Result).

## Misol: har mashina uchun alohida thread

Endi haqiqiy shakl: har mashinaning o'lchovlarini alohida thread'da umumlashtiramiz. Thread'larga `Builder` orqali nom beramiz (panic xabarlarida va debug'da foydali), natijani qaytaramiz va handle'larni ro'yxat tartibida join qilamiz, shuning uchun chiqish deterministik.

```rust run
use std::thread;

#[derive(Debug)]
struct VehicleStats {
    vehicle: u32,
    worker: String,
    max_speed: f64,
    avg_speed: f64,
}

fn summarize(vehicle: u32, speeds: Vec<f64>) -> VehicleStats {
    let max_speed = speeds.iter().cloned().fold(f64::MIN, f64::max);
    let avg_speed = speeds.iter().sum::<f64>() / speeds.len() as f64;
    let worker = thread::current().name().unwrap_or("nomsiz").to_string();
    VehicleStats {
        vehicle,
        worker,
        max_speed,
        avg_speed,
    }
}

fn main() {
    let fleet = vec![
        (101, vec![62.0, 71.5, 80.0, 55.5]),
        (102, vec![40.0, 42.5, 38.0]),
        (103, vec![90.0, 95.5, 99.0, 101.5, 97.0]),
    ];

    let mut handles = Vec::new();
    for (vehicle, speeds) in fleet {
        let handle = thread::Builder::new()
            .name(format!("worker-{vehicle}"))
            .spawn(move || summarize(vehicle, speeds))
            .expect("thread yaratib bo'lmadi");
        handles.push(handle);
    }

    for handle in handles {
        let stats = handle.join().expect("worker panic qildi");
        println!(
            "{} ({}): max {:.1}, o'rtacha {:.1}",
            stats.vehicle, stats.worker, stats.max_speed, stats.avg_speed
        );
    }
}
```

Chiqish:

```text
101 (worker-101): max 80.0, o'rtacha 67.2
102 (worker-102): max 42.5, o'rtacha 40.2
103 (worker-103): max 101.5, o'rtacha 96.6
```

Kodda bir nechta qaror bor:

- `for` tsikli ichida `speeds` har iteratsiyada thread'ga ko'chadi (`move`). Har thread o'z ma'lumotiga ega, shuning uchun bahslashadigan hech narsa yo'q.
- `Builder::spawn` `io::Result<JoinHandle<T>>` qaytaradi, chunki OS thread yaratolmasligi mumkin (resurs tugagan). `thread::spawn` esa bunday holatda panic qiladi. Servisda xatoni qayta ishlash kerak bo'lsa, Builder to'g'ri tanlov.
- Thread'lar `println!` qilmaydi, natijani qaytaradi. Chop etish asosiy thread'da, aniq tartibda. Shu usul chiqishni takrorlanuvchi qiladi va test qilishni osonlashtiradi.
- Handle'larni avval ro'yxatga yig'ib, keyin join qilamiz. Agar har `spawn`dan keyin darhol `join` qilsak, thread'lar ketma-ket ishlab qolardi.

Yadro sonini bilish uchun `thread::available_parallelism()` bor (Rust 1.59 dan barqaror). U `io::Result<NonZero<usize>>` qaytaradi va chiqishi mashinaga bog'liq. Rust 1.61 release notes'iga ko'ra u cgroup kvotalarini hisobga oladi (konteynerda 8 virtual yadro va 50% kvota bo'lsa, 4 qaytaradi), shuning uchun worker soni uchun mos boshlang'ich qiymat.

## Chuqurroq: scoped thread'lar

`spawn`ning `'static` sharti noqulay: ma'lumot katta, uni clone qilish yoki `Arc`ga o'rash kerak emas. Aslida biz thread'larni funksiya tugamasidan oldin kutamiz. Rust 1.63 da barqarorlashgan `thread::scope` aynan shu holat uchun: scope ichida spawn qilingan thread'lar scope qaytishidan oldin avtomatik join qilinadi, shuning uchun ular stack'dagi ma'lumotga reference ushlab tura oladi.

```rust run
use std::thread;

fn main() {
    let readings: Vec<u32> = (1..=12).map(|i| i * 10).collect();
    let mut totals = Vec::new();

    thread::scope(|s| {
        let handles: Vec<_> = readings
            .chunks(4)
            .map(|chunk| s.spawn(move || chunk.iter().sum::<u32>()))
            .collect();
        for handle in handles {
            totals.push(handle.join().unwrap());
        }
    });

    println!("chunk yig'indilari: {:?}", totals);
    println!("umumiy: {}", totals.iter().sum::<u32>());
    println!("asl vektor hali ham bizniki: {}", readings.len());
}
```

```text
chunk yig'indilari: [100, 260, 420]
umumiy: 780
asl vektor hali ham bizniki: 12
```

Bu yerda `readings` na clone qilindi, na `Arc`ga o'raldi. `chunks(4)` bo'laklari `&[u32]` reference'lari, har bir scoped thread o'z bo'lagini oladi. Bu `move` faqat `chunk` reference'ini (u `Copy`) closure'ga ko'chiradi, vektorni emas. Scope tugagach, `readings` yana to'liq bizniki.

Scoped thread'lar borrow checker'ni o'chirmaydi. Ikki thread bir xil vektorni o'zgartirmoqchi bo'lsa, xato oddiy `&mut` qoidasi bilan chiqadi:

```rust
use std::thread;

fn main() {
    let mut readings = vec![12.5_f64, 13.1, 12.9];

    thread::scope(|s| {
        s.spawn(|| readings.push(1.0));
        s.spawn(|| readings.push(2.0));
    });
    println!("{}", readings.len());
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0499]: cannot borrow `readings` as mutable more than once at a time
   --> a3.rs:8:17
  7 |         s.spawn(|| readings.push(1.0));
    |         ------------------------------
    |         |       |  |
    |         |       |  first borrow occurs due to use of `readings` in closure
    |         |       first mutable borrow occurs here
    |         argument requires that `readings` is borrowed for `'1`
  8 |         s.spawn(|| readings.push(2.0));
    |                 ^^ -------- second borrow occurs due to use of `readings` in closure
    |                 |
    |                 second mutable borrow occurs here
```

12-darsdagi qoida ("bir vaqtda bitta `&mut` yoki ko'p `&`") thread'larda ham xuddi shunday ishlaydi. C++ da bunday kod data race bilan kompilyatsiya bo'lardi, Rust esa uni dastur ishga tushishidan oldin to'xtatadi. Bir nechta thread'dan o'zgartirish kerak bo'lsa, `Mutex` ishlatiladi (51-dars), yoki har thread'ga ma'lumotning ajratilgan qismi beriladi (masalan `chunks_mut`).

## Qachon qo'llamaslik kerak

- **Ish juda kichik.** Thread yaratish va join qilish tizim chaqiruvlari. Bir necha mikrosekundlik hisob uchun thread yaratish uni sekinlashtiradi. Ishni bo'laklarga bo'lishdan oldin bitta thread'da o'lchang (benchmark: 85-dars).
- **Minglab bir vaqtdagi ulanishlar.** Har ulanishga alohida thread: har biri o'z stack'ini oladi, scheduler yuklanadi. Tarmoq I/O uchun async modeli mos (57-dars).
- **Har so'rovga `thread::spawn`.** Cheklanmagan thread soni resurslarni tugatishi mumkin. Cheklangan pool ishlating (rayon, 56-dars, yoki tokio runtime, 59-dars).
- **Ma'lumot parallel emas.** Agar har qadam avvalgisining natijasiga bog'liq bo'lsa, thread qo'shish foyda bermaydi.
- **Detached thread va tugash.** Handle'ni tashlab yuborib, thread tugashiga umid qilmang: main tugasa thread uziladi. Ish yakunlanishi kerak bo'lsa, join qiling.

## Boshqa tillar bilan: Node.js, Go va C++

Node.js asosiy kodni bitta thread'da ishga tushiradi, og'ir hisob uchun `worker_threads` bor. Worker'lar bilan xabarlar nusxalanadi (structured clone), umumiy xotira faqat `SharedArrayBuffer` orqali. Rust'da thread'lar bir xil jarayon xotirasini ko'radi, ma'lumotni ko'chirish yoki qarz olish tipi bilan boshqariladi.

Go'da goroutine'lar runtime scheduler boshqaradigan yengil vazifalar, minglab yaratish normal. `go f()` uchun na handle, na `'static` talabi bor; umumiy xotiraga sinxronizatsiyasiz kirish (data race) faqat runtime'da, masalan `go test -race` bilan topiladi. Rust'ning `std::thread` esa og'irroq, lekin har bir bunday xato kompilyatsiyada chiqadi. Rust'da goroutine'ga yaqin model async task'lar (60-dars).

C++ da `std::thread` Rust'ga o'xshaydi (OS thread, join), lekin join qilmasdan destruktor chaqirilsa `std::terminate` ishlaydi, reference'ni noto'g'ri ushlash esa jimgina UB. Rust'da bu holatlar kompilyatsiya xatosi (E0373) yoki ruxsat etilgan detached thread.

## Xulosa

- `thread::spawn` OS thread yaratadi (1:1 model) va `JoinHandle<T>` qaytaradi; `join()` natijani `Result` ichida beradi.
- Spawn qilingan closure `'static` bo'lishi shart: lokal o'zgaruvchilarga reference ushlay olmaydi, shuning uchun `move` bilan egalik beriladi (E0373, E0382).
- Thread ichidagi panic faqat o'sha thread'ni to'xtatadi va `join()` da `Err` bo'lib ko'rinadi; main tugasa, detached thread'lar uziladi.
- Chiqish tartibi scheduler'ga bog'liq; deterministik natija uchun thread'lardan qiymat qaytarib, `join`ni tartibda chaqiring.
- `thread::scope` (Rust 1.63) scoped thread'larga stack'dagi ma'lumotni qarz olishga ruxsat beradi, chunki scope ularni qaytishdan oldin join qiladi; `&mut` qoidalari baribir amal qiladi (E0499).
- Thread'lar og'ir va soni cheklangan ishlar uchun; I/O ko'p ulanishlar uchun async, ma'lumot parallelligi uchun rayon.
