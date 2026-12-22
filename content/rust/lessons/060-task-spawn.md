---
n: 60
slug: task-spawn
title: "Task'lar: spawn, JoinHandle, JoinSet va 'static talabi"
summary: "tokio::spawn nima qiladi, JoinHandle va JoinError (panic, abort) qanday ishlaydi, JoinSet bilan ko'p task'ni qanday boshqarish kerak, nega spawn qilingan future 'static va Send bo'lishi shart va bu xatolarni compiler xabarlaridan qanday o'qish kerak."
duration: 50
sources:
  - id: tokio-docs
    note: "tokio::spawn, task::JoinHandle, task::JoinSet va task::LocalSet hujjatlari: spawn kafolatlari, drop va abort semantikasi, !Send qiymatlar haqidagi bo'lim"
  - id: tokio-tutorial
    note: "Spawning bo'limi: task'lar, 'static bound, Send bound va await orqali saqlanadigan qiymatlar"
  - id: rust-std
    note: "std::marker::Send va 'static bound haqida: thread::spawn bilan solishtirish uchun"
quiz:
  - q: "Quyidagi kod nima uchun kompilyatsiya bo'lmaydi (E0373)? `let nom = String::from(\"AB\"); tokio::spawn(async { println!(\"{nom}\"); });`"
    options:
      - "`println!` makrosini `async` blok ichida ishlatib bo'lmaydi"
      - "Async blok `nom`ni qarz oladi, spawn esa `'static` talab qiladi"
      - "String Send emas, shuning uchun uni task ichiga olib bo'lmaydi"
      - "`spawn` natijasidagi `JoinHandle` `.await` qilinmagani uchun"
    answer: 1
    explain: "`tokio::spawn` future'dan `Send + 'static` talab qiladi. Task detach qilinishi va chaqirgan funksiyadan uzoq yashashi mumkin, shuning uchun u lokal o'zgaruvchiga reference ushlay olmaydi. Compiler yechimni ham aytadi: `async move`. String o'zi Send, xato shu sababdan emas."
  - q: "Spawn qilingan task ichida `Rc<i32>` yaratilib, so'ng `sleep(...).await` chaqirildi va undan keyin Rc ishlatildi. Nima bo'ladi?"
    options:
      - "Kompilyatsiya bo'ladi: Rc task ichida yaratilgani uchun thread almashmaydi"
      - "Runtime panic: task boshqa worker'ga ko'chganda Rc buni aniqlab to'xtatadi"
      - "Kompilyatsiya xatosi: Rc await orqali yashaydi, shuning uchun future Send emas"
      - "Kompilyatsiya bo'ladi, faqat Rc sanagichi ba'zan noto'g'ri qiymat beradi"
    answer: 2
    explain: "State machine await nuqtasidan o'tib yashaydigan qiymatlarni o'zida saqlaydi. Rc saqlansa, future Send bo'lmaydi, chunki multi-thread runtime task'ni keyingi poll'da boshqa worker'ga ko'chirishi mumkin va Rc'ning non-atomic sanagichi data race beradi. Compiler buni runtime'ga qoldirmaydi: tipni tekshiradi. Yechim: Rc'ni await'dan oldin yopiladigan blokka olish yoki Arc ishlatish."
  - q: "`let handle = tokio::spawn(async { ...uzoq ish... }); drop(handle);` dan keyin task nima qiladi?"
    options:
      - "Darhol bekor qilinadi, chunki handle drop bo'lishi `abort()` bilan teng"
      - "Panic qiladi, chunki natijasini qabul qiladigan hech kim qolmaydi"
      - "To'xtab turadi: handle'siz task'ni runtime boshqa poll qilmaydi"
      - "Ishlayveradi: task detach bo'ladi, faqat natijasi yo'qolib ketadi"
    answer: 3
    explain: "JoinHandle drop qilinsa task detach bo'ladi: u mustaqil yashaydi, faqat natijasini olishning iloji qolmaydi. Bekor qilish uchun alohida `abort()` chaqirish kerak (yoki JoinSet drop qilinsa, ichidagi hamma task abort bo'ladi). Detach qilingan task xatosi ham jim yo'qoladi, shuning uchun uni log qilish kerak."
  - q: "Spawn qilingan task panic qildi. Uni kutayotgan `handle.await` nima qaytaradi va main task'ga nima bo'ladi?"
    options:
      - "`Err(JoinError)` qaytadi, main task esa o'z ishini davom ettiraveradi"
      - "Panic `handle.await` orqali main'ga o'zi ko'chib, dasturni to'xtatadi"
      - "`Ok(())` qaytadi, chunki task ichidagi panic jimgina yutib yuboriladi"
      - "`handle.await` abadiy kutadi, chunki runtime butunlay to'xtab qoladi"
    answer: 0
    explain: "Tokio har task'ning panic'ini ushlaydi va uni `JoinError` ko'rinishida handle'ga uzatadi: `is_panic()` bilan ajratiladi. Boshqa task'lar va runtime ishlaydi. Shu sababli panic'ni e'tiborsiz qoldirib bo'lmaydi: handle'ni kutmasangiz, panic faqat stderr'da ko'rinadi."
  - q: "Uchta task spawn qilindi, ular 120, 40 va 80 ms kutadi. Vec<JoinHandle> ni ketma-ket await qilsak va JoinSet.join_next() bilan kutsak, natijalar tartibi qanday?"
    options:
      - "Ikkalasi ham spawn tartibida beradi: 120, 40, 80"
      - "Vec spawn tartibida, `join_next` tugash tartibida"
      - "Ikkalasi ham tugash tartibida beradi: 40, 80, 120"
      - "Vec tugash tartibida, `join_next` spawn tartibida"
    answer: 1
    explain: "Handle'larni Vec'dan ketma-ket await qilsangiz, natijalar spawn tartibida (120, 40, 80) keladi: birinchisini kutib turasiz, qolganlar allaqachon tugagan bo'lsa ham. JoinSet::join_next birinchi tugagan task natijasini beradi (40, 80, 120). Xatolarga tezroq javob kerak bo'lsa, JoinSet qulay."
  - q: "Ikkita async funksiya bitta lokal `Vec<f64>`ni slice sifatida qarz olib, bir vaqtda ishlashi kerak. Eng oddiy mos yo'l qaysi?"
    options:
      - "`tokio::join!`: future'lar shu task'da, qarz olish mumkin"
      - "Har biriga `tokio::spawn`, `async move` bilan Vec ko'chiriladi"
      - "`Box::leak` bilan `'static` qilib, ikkalasini `spawn` qilish"
      - "Yo'li yo'q: async funksiya reference argument qabul qilolmaydi"
    answer: 0
    explain: "`join!` future'larni spawn qilmaydi, ularni bitta task ichida bir vaqtda poll qiladi. Shuning uchun `'static` va `Send` talab qilinmaydi va lokal ma'lumot qarz olinadi. Bu parallelizm emas (ular bitta thread'da navbatma-navbat poll qilinadi), lekin kutish vaqtlari ustma-ust tushadi. CPU bo'yicha parallellik kerak bo'lsa, spawn va Arc ishlatiladi."
task:
  title: "Ketma-ket tahlil o'rniga JoinSet va panic'ni ushlash"
  prompt: |
    Servis beshta mashinaning datchik ma'lumotini `tahlil(id)` bilan tahlil qiladi. Hozirgi kod ularni ketma-ket kutadi va 3-datchik buzilganda (`panic!`) butun `main` panic bilan to'xtaydi, qolgan natijalar yo'qoladi.

    Kod kompilyatsiya bo'ladi, lekin ishga tushganda panic qiladi. `main`ni qayta yozing: hamma beshta `tahlil`ni `JoinSet`ga spawn qiling (`tahlil` funksiyasiga tegmang), natijalarni `join_next()` bilan yig'ing, panic bo'lgan task'larni `JoinError::is_panic()` bilan ajratib sanang. Chiqish: `muvaffaqiyatli: 4, panic: 1, jami: 1200`, va dastur o'zi panic bilan to'xtamasin (3-task panic xabari stderr'da chiqishi kutiladi).
  lang: rust
  starter: |
    use std::time::Duration;

    async fn tahlil(id: u32) -> u32 {
        tokio::time::sleep(Duration::from_millis(20)).await;
        if id == 3 {
            panic!("datchik {id} buzilgan");
        }
        id * 100
    }

    #[tokio::main]
    async fn main() {
        let mut jami = 0;
        for id in 1..=5 {
            jami += tahlil(id).await;
        }
        println!("jami: {jami}");
    }
  solution: |
    use std::time::Duration;
    use tokio::task::JoinSet;

    async fn tahlil(id: u32) -> u32 {
        tokio::time::sleep(Duration::from_millis(20)).await;
        if id == 3 {
            panic!("datchik {id} buzilgan");
        }
        id * 100
    }

    #[tokio::main]
    async fn main() {
        let mut set = JoinSet::new();
        for id in 1..=5 {
            set.spawn(tahlil(id));
        }

        let mut jami = 0;
        let mut muvaffaqiyatli = 0;
        let mut panic_soni = 0;
        while let Some(natija) = set.join_next().await {
            match natija {
                Ok(qiymat) => {
                    jami += qiymat;
                    muvaffaqiyatli += 1;
                }
                Err(xato) if xato.is_panic() => panic_soni += 1,
                Err(_) => {}
            }
        }
        println!("muvaffaqiyatli: {muvaffaqiyatli}, panic: {panic_soni}, jami: {jami}");
        assert_eq!((muvaffaqiyatli, panic_soni, jami), (4, 1, 1200));
    }
  solutionNotes: |
    - `JoinSet::spawn` beshta task'ni darhol ishga tushiradi, ular parallel kutadi: umumiy vaqt 5 x 20 ms emas, taxminan 20 ms.
    - `join_next()` har tugagan task uchun `Result<T, JoinError>` beradi. `Err(xato) if xato.is_panic()` panic'ni ajratadi: task'ning panic'i chaqirgan task'ga tarqalmaydi, faqat `JoinError` bo'lib keladi.
    - Natijalar tugash tartibida keladi, shuning uchun yig'indi (`jami`) tartibga bog'liq emas. Tartib kerak bo'lsa, natija bilan birga id qaytarish yoki `Vec<JoinHandle>` ishlatish kerak.
    - `JoinSet` drop qilinganda ichidagi tugamagan task'lar abort qilinadi. Bu yerda `while let` hammasini tugatadi.
    - `Err(_) => {}` shoxi abort qilingan (cancelled) task uchun: bu misolda uchramaydi, lekin `match` to'liq bo'lishi kerak.
  checklist:
    - "Beshta task bir vaqtda ishlaydi (`JoinSet::spawn`)"
    - "Panic `JoinError::is_panic()` bilan ajratilgan va `main`ni to'xtatmaydi"
    - "Chiqish `muvaffaqiyatli: 4, panic: 1, jami: 1200`"
    - "`tahlil` funksiyasi o'zgarmagan"
---

## Muammo

59-darsda `main` runtime ichida ishlashini ko'rdik. Lekin `main` ichida ketma-ket `.await` yozish bitta ishni boshqasini kutib bajarish degani. Servis esa bir vaqtda ko'p mustaqil ishni bajarishi kerak: har ulanishga alohida xizmat, har mashinadan keladigan ma'lumotni alohida tahlil qilish. 57-darsdagi `join!` buni qisman hal qiladi, lekin faqat ishlar soni oldindan ma'lum bo'lsa va hammasi bitta joyda kutilsa.

Mustaqil ish uchun Tokio `task` tushunchasini beradi. Task runtime'ga topshiriladigan va undan keyin sizning kodingizdan mustaqil yashaydigan yuqori darajadagi future. Bu mavzuda yangi savollar paydo bo'ladi: task natijasini qanday olaman? Task panic qilsa nima bo'ladi? Uni qanday to'xtataman? Va eng asosiysi: nega spawn qilingan future'da lokal o'zgaruvchiga reference ishlatolmayman (`'static`) va nega `Rc` ni await orqali ushlab turolmayman (`Send`)? Bu ikki xato async Rust'da boshlovchilar duch keladigan eng ko'p compiler xabarlaridir. Bu dars ularni tushuntiradi va o'qishni o'rgatadi.

## Asosiy g'oya

### spawn va JoinHandle

`tokio::spawn(future)` future'ni yangi task qilib runtime'ga topshiradi va `JoinHandle<T>` qaytaradi. Hujjatdagi kafolatlar:

- Task fonda darhol ishlay boshlaydi, handle'ni await qilmasangiz ham.
- Task joriy thread'da yoki boshqa worker'da ishlashi mumkin (multi-thread runtime'da).
- `spawn` task'ni sinxron poll qilmaydi. Shuning uchun lock ushlab turib spawn qilish spawn qilingan task bilan deadlock xavfini tug'dirmaydi.
- Task oxirigacha ishlashiga kafolat yo'q: runtime yopilganda hamma tugamagan task tashlab yuboriladi (59-darsda ko'rdik).

`JoinHandle<T>` o'zi future: uni `.await` qilsangiz, `Result<T, JoinError>` olasiz. Xato ikki xil bo'ladi: task panic qilgan yoki bekor qilingan (abort).

```mermaid
flowchart LR
    S["tokio::spawn(fut)"] --> Q["navbatda"]
    Q --> R["worker poll qiladi"]
    R -->|"Pending"| W["kutadi (waker)"]
    W -->|"wake"| Q
    R -->|"Ready(T)"| D["tugadi: natija JoinHandle'da"]
    R -->|"panic"| P["JoinError (is_panic)"]
    A["handle.abort()"] -.-> C["bekor qilindi (is_cancelled)"]
```

### Panic izolyatsiyasi

Thread'larda (49-dars) bunday: thread panic qilsa, `join()` `Err` qaytaradi. Tokio task'lari uchun ham shunga o'xshash: panic task ichida ushlanadi va `JoinError` bo'lib kelib, boshqa task'larga tegmaydi.

```rust run
use std::time::Duration;

async fn tahlil(id: u32) -> u32 {
    tokio::time::sleep(Duration::from_millis(10)).await;
    if id == 3 {
        panic!("datchik {id} buzilgan");
    }
    id * 100
}

#[tokio::main]
async fn main() {
    std::panic::set_hook(Box::new(|_| {}));

    let handlelar: Vec<_> = (1..=4).map(|id| tokio::spawn(tahlil(id))).collect();

    for (i, handle) in handlelar.into_iter().enumerate() {
        match handle.await {
            Ok(qiymat) => println!("task {}: natija {qiymat}", i + 1),
            Err(xato) if xato.is_panic() => println!("task {}: panic bo'ldi", i + 1),
            Err(xato) => println!("task {}: boshqa xato: {xato}", i + 1),
        }
    }
    println!("main ishlashda davom etdi");
}
```

```text
task 1: natija 100
task 2: natija 200
task 3: panic bo'ldi
task 4: natija 400
main ishlashda davom etdi
```

Dasturning boshida `panic::set_hook` bilan panic xabarini o'chirdik, chunki standart hook xabarni stderr'ga yozadi va uning ichida thread raqami bor, ya'ni har ishga tushirishda boshqacha. Haqiqiy servisda hook'ni o'chirmang: panic'ni log qiling. Muhim narsa: 3-task panic qildi, lekin 4-task natija berdi va `main` davom etdi. Bu Go'dan farq: goroutine'da ushlanmagan panic butun dasturni to'xtatadi (`recover` bo'lmasa).

### abort va drop

`handle.abort()` task'ni bekor qiladi. Bekor qilish future'ni keyingi `.await` nuqtasida tashlab yuborish bilan amalga oshadi (62-darsda batafsil: bu cancellation). Handle'ning o'zini drop qilish esa task'ni bekor qilmaydi, balki detach qiladi.

```rust run
use std::sync::Arc;
use std::sync::atomic::{AtomicU32, Ordering};
use std::time::Duration;

#[tokio::main]
async fn main() {
    let sanoq = Arc::new(AtomicU32::new(0));

    // 1. abort: task bekor qilinadi, JoinHandle Err(cancelled) qaytaradi
    let uzoq = tokio::spawn(async {
        tokio::time::sleep(Duration::from_secs(60)).await;
    });
    uzoq.abort();
    let xato = uzoq.await.unwrap_err();
    println!(
        "abort qilingan task: is_cancelled = {}",
        xato.is_cancelled()
    );

    // 2. JoinHandle drop qilinsa, task detach bo'ladi va ishlashda davom etadi
    let sanoq2 = Arc::clone(&sanoq);
    let handle = tokio::spawn(async move {
        tokio::time::sleep(Duration::from_millis(20)).await;
        sanoq2.fetch_add(1, Ordering::SeqCst);
    });
    drop(handle);
    tokio::time::sleep(Duration::from_millis(100)).await;
    println!(
        "handle drop qilingandan keyin ham task ishladi: {}",
        sanoq.load(Ordering::SeqCst) == 1
    );
}
```

```text
abort qilingan task: is_cancelled = true
handle drop qilingandan keyin ham task ishladi: true
```

Birinchi holatda `uzoq` task 60 soniya uxlashi kerak edi, lekin `abort()` uni darhol to'xtatdi va handle `Err` berdi (`is_cancelled()`). Ikkinchi holatda handle drop qilindi va task baribir tugadi (hisoblagich 1 ga o'sdi). Bundan amaliy xulosa: spawn qilib, handle'ni tashlab yuborsangiz, task xatosini ham, panic'ini ham ko'rmaysiz. Fon task'larida xatolarni ichkarida log qiling.

## Misol: JoinSet

Ko'p task'larni boshqarish uchun `JoinSet`. Uning farqi: `join_next()` birinchi tugagan task'ning natijasini beradi (tugash tartibida), `Vec<JoinHandle>` esa spawn tartibida kutadi va sekin birinchi task tezlarni ushlab turadi. JoinSet drop qilinganda ichidagi hamma task darhol abort qilinadi, ya'ni task'lar "ota" scope'ga bog'lanadi: scope tugasa, bola task'lar qolib ketmaydi. Bu structured concurrency'ning kichik shakli.

```rust run
use std::sync::Arc;
use std::time::Duration;
use tokio::task::JoinSet;

struct Nuqta {
    mashina: u32,
    tezlik: f64,
}

#[tokio::main]
async fn main() {
    let nuqtalar = Arc::new(vec![
        Nuqta {
            mashina: 1,
            tezlik: 62.5,
        },
        Nuqta {
            mashina: 2,
            tezlik: 88.0,
        },
        Nuqta {
            mashina: 3,
            tezlik: 41.0,
        },
    ]);

    let mut set = JoinSet::new();
    for indeks in 0..nuqtalar.len() {
        let nuqtalar = Arc::clone(&nuqtalar);
        set.spawn(async move {
            // Mashina raqami katta bo'lsa, tahlil tezroq tugaydi
            let nuqta = &nuqtalar[indeks];
            tokio::time::sleep(Duration::from_millis(40 * (4 - u64::from(nuqta.mashina)))).await;
            (nuqta.mashina, nuqta.tezlik > 60.0)
        });
    }

    println!("tugash tartibida:");
    let mut hammasi = Vec::new();
    while let Some(natija) = set.join_next().await {
        let (mashina, tez) = natija.unwrap();
        println!("  mashina {mashina}: tezlik oshgan = {tez}");
        hammasi.push((mashina, tez));
    }
    hammasi.sort();
    println!("tartiblangan: {hammasi:?}");
}
```

```text
tugash tartibida:
  mashina 3: tezlik oshgan = false
  mashina 2: tezlik oshgan = true
  mashina 1: tezlik oshgan = true
tartiblangan: [(1, true), (2, true), (3, false)]
```

Bu misolda uchta narsa bor. Birinchisi, `Arc<Vec<Nuqta>>`: ma'lumot bir marta heap'da, har task o'z `Arc` nusxasini oladi (clone arzon: faqat sanagich). Ikkinchisi, `async move`: Arc nusxasi task'ga ko'chiriladi. Uchinchisi, tugash tartibi: mashina 3 eng qisqa kutdi (40 ms), 1 esa eng uzun (120 ms), natijalar shu tartibda keldi. Natijani spawn tartibida kerak bo'lsa, oxirida `sort()` yoki handle'lar vektori ishlatiladi.

## Chuqurroq: 'static va Send talablari

`tokio::spawn` imzosi: `F: Future + Send + 'static, F::Output: Send + 'static`. Ikkala bound ham thread'larda ko'rgan talabimizga o'xshaydi (`thread::spawn` ham `Send + 'static`), lekin async'da ular boshqa joylarda chiqadi.

### 'static: "abadiy yashaydi" emas

`'static` bu yerda "future ichida `'static`dan qisqa umrli reference yo'q" degani (18-dars). Sabab: task detach bo'lishi va `spawn`ni chaqirgan funksiyadan uzoq yashashi mumkin. Agar task funksiyaning lokal o'zgaruvchisiga reference ushlasa, funksiya tugagach reference osilib qoladi. Compiler buni oldini oladi.

```rust
#[tokio::main]
async fn main() {
    let mashina = String::from("AB-123");

    let handle = tokio::spawn(async {
        println!("mashina: {mashina}");
    });

    handle.await.unwrap();
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0373]: async block may outlive the current function, but it borrows `mashina`, which is owned by the current function
 --> src/main.rs:5:31
  |
5 |     let handle = tokio::spawn(async {
  |                               ^^^^^ may outlive borrowed value `mashina`
6 |         println!("mashina: {mashina}");
  |                             ------- `mashina` is borrowed here
  |
  = note: async blocks are not executed immediately and must either take a reference or ownership of outside variables they use
help: to force the async block to take ownership of `mashina` (and any other referenced variables), use the `move` keyword
  |
5 |     let handle = tokio::spawn(async move {
  |                                     ++++

For more information about this error, try `rustc --explain E0373`.
```

Xabarni o'qiymiz. `async block may outlive the current function, but it borrows mashina` asosiy gap: blok `mashina`ni qarz oladi (`println!` reference oladi), blok esa funksiyadan uzoq yashashi mumkin. Pastdagi `help` yechimni beradi: `async move`, ya'ni blok `mashina`ga egalik qiladi (qiymat blok ichiga ko'chadi). Agar bir xil ma'lumot bir necha task'ga kerak bo'lsa, `Arc::clone` (yuqoridagi JoinSet misoli) ishlatiladi, `String`ni klonlash esa kichik ma'lumotlar uchun oddiyroq.

Alohida qiziq holat: ma'lumotni bir vaqtda ishlatish kerak, lekin ko'chirmaslik kerak. Bunda spawn emas, `join!`:

```rust run
use std::time::Duration;

async fn yoqilgi_hisobla(nom: &str, olchovlar: &[f64]) -> (String, f64) {
    tokio::time::sleep(Duration::from_millis(20)).await;
    (
        nom.to_string(),
        olchovlar.iter().sum::<f64>() / olchovlar.len() as f64,
    )
}

#[tokio::main]
async fn main() {
    let olchovlar = vec![41.0, 39.5, 38.0, 36.5];
    let nom = String::from("AB-123");

    // join! spawn emas: future'lar shu task ichida, qarz olinadi, 'static shart emas
    let (birinchi, ikkinchi) = tokio::join!(
        yoqilgi_hisobla(&nom, &olchovlar[..2]),
        yoqilgi_hisobla(&nom, &olchovlar[2..]),
    );
    println!("{birinchi:?}");
    println!("{ikkinchi:?}");
    println!("olchovlar hali ham bizniki: {}", olchovlar.len());
}
```

```text
("AB-123", 40.25)
("AB-123", 37.25)
olchovlar hali ham bizniki: 4
```

`tokio::join!` future'larni spawn qilmaydi, balki ikkalasini bitta task ichida bir vaqtda poll qiladi. Shuning uchun `'static` va `Send` kerak emas va `&nom`, `&olchovlar[..]` qarz olinadi. Bu parallelizm emas: ikkala future bitta task'da navbatma-navbat poll qilinadi, lekin kutish (sleep, tarmoq) ustma-ust tushadi. Tokio'da std'ning `thread::scope` kabi "scoped task" yo'q: lokal ma'lumotni parallel ishlatish uchun `join!`, `Arc` yoki ma'lumotni ko'chirish kerak.

### Send: await'dan o'tadigan qiymatlar

Multi-thread runtime task'ni har `.await`dan keyin boshqa worker'da davom ettirishi mumkin (59-dars). Shuning uchun `.await` nuqtasidan o'tib yashaydigan hamma qiymat `Send` bo'lishi kerak. Aksincha, `.await`gacha yaratilib, undan oldin drop bo'ladigan qiymat state machine'ga kirmaydi (58-darsdagi hajm tajribasi) va Send bo'lishi shart emas.

```rust
use std::rc::Rc;
use std::time::Duration;

#[tokio::main]
async fn main() {
    let handle = tokio::spawn(async {
        let hisoblagich = Rc::new(5);
        tokio::time::sleep(Duration::from_millis(10)).await;
        println!("qiymat: {hisoblagich}");
    });
    handle.await.unwrap();
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error: future cannot be sent between threads safely
   --> src/main.rs:6:18
    |
  6 |       let handle = tokio::spawn(async {
    |  __________________^
  7 | |         let hisoblagich = Rc::new(5);
  8 | |         tokio::time::sleep(Duration::from_millis(10)).await;
  9 | |         println!("qiymat: {hisoblagich}");
 10 | |     });
    | |______^ future created by async block is not `Send`
    |
    = help: within `{async block@src/main.rs:6:31: 6:36}`, the trait `Send` is not implemented for `Rc<i32>`
note: future is not `Send` as this value is used across an await
   --> src/main.rs:8:55
    |
  7 |         let hisoblagich = Rc::new(5);
    |             ----------- has type `Rc<i32>` which is not `Send`
  8 |         tokio::time::sleep(Duration::from_millis(10)).await;
    |                                                       ^^^^^ await occurs here, with `hisoblagich` maybe used later
note: required by a bound in `tokio::spawn`
   --> /root/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tokio-1.54.1/src/task/spawn.rs:176:21
    |
174 |     pub fn spawn<F>(future: F) -> JoinHandle<F::Output>
175 |     where
176 |         F: Future + Send + 'static,
    |                     ^^^^ required by this bound in `spawn`
```

Xato `error: future cannot be sent between threads safely` bilan boshlanadi va o'ziga yarasha ikkita qismdan iborat. Birinchi: `within async block, the trait Send is not implemented for Rc<i32>`: qaysi tip aybdor. Ikkinchi, eng foydali qism `note: future is not Send as this value is used across an await`: u `hisoblagich` o'zgaruvchisini (`has type Rc<i32> which is not Send`) va `await occurs here, with hisoblagich maybe used later` degan joyni ko'rsatadi, ya'ni aybdor o'zgaruvchi qayerda yaratilgani va qaysi await uni "uzib o'tgani". Oxirgi `note: required by a bound in tokio::spawn` talab qaerdan kelganini aytadi.

Yechimlar: (1) `Rc` o'rniga `Arc` (agar umumiy egalik kerak bo'lsa); (2) `Rc`ni await'dan oldin tugaydigan blokka olish: o'zgaruvchi await'dan oldin drop bo'lsa, future Send qoladi; (3) agar task albatta `!Send` qiymat bilan ishlashi kerak bo'lsa, `LocalSet` va `spawn_local`:

```rust run
use std::rc::Rc;
use std::time::Duration;
use tokio::task::LocalSet;

#[tokio::main(flavor = "current_thread")]
async fn main() {
    let local = LocalSet::new();
    local
        .run_until(async {
            let hisoblagich = Rc::new(5);
            let nusxa = Rc::clone(&hisoblagich);
            let handle = tokio::task::spawn_local(async move {
                tokio::time::sleep(Duration::from_millis(10)).await;
                println!(
                    "spawn_local ichida Rc: {nusxa}, nusxalar soni: {}",
                    Rc::strong_count(&nusxa)
                );
            });
            handle.await.unwrap();
        })
        .await;
}
```

```text
spawn_local ichida Rc: 5, nusxalar soni: 2
```

`spawn_local` Send talab qilmaydi, chunki task hech qachon boshqa thread'ga ko'chmaydi: `LocalSet` uni faqat o'zi ishga tushirilgan thread'da ishlatadi. Narxi: bu task'lar parallel emas va `LocalSet` ishlashi uchun `run_until` yoki `.await` bilan haydalishi kerak.

## Qachon qo'llamaslik kerak

- **Har kichik ish uchun spawn.** Task yaratish heap allocation va navbat operatsiyalarini talab qiladi. Ikki-uch kichik future'ni bir vaqtda kutish kerak bo'lsa, `join!` yengilroq va `'static` talabisiz ishlaydi.
- **Natijani kuzatmaslik.** Handle'ni tashlab yuborish xato va panic'ni ko'rinmas qiladi. Fon task'ni ongli ravishda spawn qiling va ichida log qiling, yoki JoinSet'ga qo'shib kuting.
- **Cheksiz spawn.** Tashqaridan kelgan har so'rov uchun spawn qilib, ularni cheklamasangiz, yuk ostida task'lar soni (va xotira) cheksiz o'sadi. Semaphore yoki bounded kanal bilan cheklang (66-dars).
- **CPU og'ir ishni oddiy task'da bajarish.** Bu worker thread'ni egallab oladi. `spawn_blocking` yoki rayon kerak (66-dars).
- **`!Send` future'larni multi-thread `spawn` ga berishga urinish.** Avval Rc/RefCell kabi qiymatlar kerakligini o'ylang: ko'pincha Arc/Mutex yoki ma'lumotni task'dan chiqarish oddiyroq.

## Boshqa tillar bilan: Promise.all va goroutine

JavaScript'da `Promise.all([...])` ko'p Promise'ni kutadi va Promise yaratilganda ular allaqachon ishlayotgan bo'ladi. Tokio'da `spawn` shunga mos, `JoinSet` esa `Promise.allSettled` ga yaqinroq: xato yoki panic bir task'da bo'lsa, qolganlar davom etadi va natijalarni alohida olasiz. `join!` esa Promise'siz variant, ma'lumotlarni qarz olish mumkin, chunki hamma bitta task'da. JavaScript'da `'static` va `Send` tushunchalari yo'q: GC hamma narsani tirik saqlaydi va bitta thread bo'lgani uchun data race muammosi tug'ilmaydi.

Go'da `go f()` goroutine'ni ishga tushiradi va natijani kanal yoki `sync.WaitGroup`/`errgroup` orqali olasiz. Goroutine'dagi `panic` ushlanmasa butun dasturni to'xtatadi, tokio task'ining panic'i esa `JoinError` bo'lib qoladi. Go'da goroutine closure orqali lokal o'zgaruvchilarni erkin ushlaydi va data race faqat race detector yoki testda topiladi; Rust'da shunga o'xshash holatlar kompilyatsiya vaqtida `'static` va Send xatolari bilan ushlanadi. Bu birinchi marta qiyin ko'rinadi, lekin xato production'ga yetib bormaydi.

## Xulosa

- `tokio::spawn` future'ni task qilib runtime'ga topshiradi, darhol fonda ishga tushadi (lekin sinxron poll qilinmaydi) va `JoinHandle<T>` qaytaradi.
- Handle `Result<T, JoinError>` beradi: task panic qilsa `is_panic()`, bekor qilinsa `is_cancelled()`. Panic faqat shu task'ga tegishli, qolganlar ishlaydi.
- Handle'ni drop qilish task'ni detach qiladi (bekor qilmaydi); bekor qilish uchun `abort()`. `JoinSet` drop bo'lganda ichidagi hamma task abort qilinadi.
- `JoinSet::join_next` natijalarni tugash tartibida beradi: Vec<JoinHandle> spawn tartibida kutadi.
- `spawn` future'dan `'static` talab qiladi (lokal reference yo'q: `async move` yoki `Arc`) va `Send` (await'dan o'tadigan qiymatlar thread'lararo yuborilishi mumkin bo'lishi shart: `Rc` yaramaydi).
- Qarz olish kerak bo'lsa `join!` (spawn emas), `!Send` kerak bo'lsa `LocalSet` va `spawn_local`.
