---
n: 41
slug: closurelar
title: "Closure'lar: capture rejimlari va Fn, FnMut, FnOnce"
summary: "Closure atrofdagi o'zgaruvchilarni qanday ushlaydi (borrow, mutable borrow, move), nega har closure o'z tipiga ega, Fn/FnMut/FnOnce qanday tanlanadi va bu bilan bog'liq to'rtta tipik compiler xatosini qanday o'qish kerak."
duration: 45
sources:
  - id: rust-book
    note: "Functional Language Features bobi: Closures bo'limi (tip aniqlash, capture, Fn traitlari)"
  - id: rust-ref
    note: "Closure types bo'limi: capture modes, capture precision; closure tipi ushlangan qiymatlardan iborat struct kabi"
  - id: rust-std
    note: "std::ops modulidagi Fn, FnMut va FnOnce trait hujjatlari: qaysi trait qachon amalga oshiriladi"
  - id: edition-guide
    note: "Rust 2021 bo'limi: Disjoint capture in closures"
quiz:
  - q: "`let consume = move || name;` (name: String) closure'i qaysi traitlarni amalga oshiradi?"
    options:
      - "`Fn`, `FnMut`, `FnOnce`: `name`ni o'zgartirmaydi, faqat qaytaradi"
      - "`FnMut` va `FnOnce`: `move` bilan ushlangan qiymat o'zgaruvchan"
      - "`Fn` va `FnOnce`: `move` tufayli qiymat closure ichida qoladi"
      - "Faqat `FnOnce`: tana `name`ni move qilib chiqaradi"
    answer: 3
    explain: "Qaysi trait amalga oshirilishini closure tanasi qiladi: qiymatni move qilib chiqarsa, faqat FnOnce. `move` kalit so'zi trait'ga emas, faqat qiymat qanday ushlanishiga ta'sir qiladi. Ikkinchi chaqirishda compiler E0382 (use of moved value) beradi."
  - q: "`let add = |x: u32| total += x; add(5);` kompilyatsiya bo'lmaydi (E0596). Eng kichik tuzatish qaysi?"
    options:
      - "`let add = move |x: u32| total += x;` deb `move` qo'shish"
      - "`let mut add = ...`: chaqiruv `&mut` talab qiladi"
      - "`total`ni `static` qilib, uni closure'dan tashqariga chiqarish"
      - "`add(5)` o'rniga `add.call_mut(5)` deb trait metodini chaqirish"
    answer: 1
    explain: "Closure o'zgaruvchini mutable borrow bilan ushlagani uchun u FnMut bo'ladi, FnMut chaqirish &mut self talab qiladi, demak closure bog'lanishi mut bo'lishi shart. move bilan ham xato qoladi (total Copy bo'lgani uchun nusxa o'zgaradi va tashqi total yangilanmaydi)."
  - q: "`fn make_filter(limit: f32) -> impl Fn(f32) -> bool { |s| s > limit }` nega E0373 beradi va qanday tuzatiladi?"
    options:
      - "`impl Fn` closure ushlagan qiymatni o'qiy olmaydi: `impl FnMut` yozish kerak"
      - "`impl Fn` closure qaytara olmaydi: natijani `Box<dyn Fn(f32) -> bool>` qilish kerak"
      - "Closure `limit`ni borrow qiladi, `limit` yo'qoladi; `move` kerak"
      - "`limit` `&f32` parametr bo'lishi kerak: shunda tana o'zgarmasdan kompilyatsiya bo'ladi"
    answer: 2
    explain: "Closure default bo'yicha eng yengil rejimni (shared borrow) tanlaydi, qaytarilgan closure esa funksiyadan uzoq yashaydi. `move` limit'ni (Copy tip, nusxa) closure ichiga ko'chiradi, shuning uchun osilgan reference yo'q. impl Fn qaytarish ruxsat etilgan."
  - q: "Kutubxona funksiyasi callback'ni aynan bir marta chaqiradi (masalan, ish tugaganda hisobot yuboradi). Parametr uchun qaysi bound eng ko'p closure'ni qabul qiladi?"
    options:
      - "F: FnOnce()"
      - "F: Fn()"
      - "F: FnMut()"
      - "Hammasi bir xil qabul qiladi"
    answer: 0
    explain: "Har Fn closure FnMut ham, FnOnce ham. FnOnce eng yumshoq talab: u bir marta chaqirishni ta'minlaydi, shuning uchun egalikni olib chiqib ketadigan closure'lar ham o'tadi. Fn eng qattiq talab, uni faqat o'qiydigan closure'lar bajaradi."
  - q: "Rust 2021 va undan keyingi edition'larda `let mut add = |s| fleet.speeds.push(s); println!(\"{}\", fleet.name);` kompilyatsiya bo'ladimi?"
    options:
      - "Yo'q: `push` uchun closure butun `fleet`ni mutable ushlab turadi"
      - "Ha: closure faqat `fleet.speeds` maydonini ushlaydi"
      - "Faqat `Fleet` `Copy` bo'lsa: shunda closure nusxa bilan ishlaydi"
      - "Faqat `println!` `add` closure'idan oldinga ko'chirilsa"
    answer: 1
    explain: "Edition 2021 dan closure'lar disjoint capture qiladi: faqat ishlatilgan maydon yo'li ushlanadi. Rust 2018 va undan eskida butun o'zgaruvchi ushlanardi va bu kod xato berardi."
  - q: "Quyidagilardan qaysi biri to'g'ri? (closure ichida faqat ushlangan `f32` o'qiladi)"
    options:
      - "`move` closure doim `FnOnce`, chunki qiymat egaligi unga o'tadi"
      - "`move` closure'ni bir martadan ortiq chaqirib bo'lmaydi"
      - "`move || x > limit` `Fn` bo'ladi va `Copy` ham bo'la oladi"
      - "Bunday closure'ning tipi aynan `Box<dyn Fn() -> bool>` hisoblanadi"
    answer: 2
    explain: "move faqat ushlash usulini belgilaydi. Tana qiymatni faqat o'qisa, closure Fn va ushlangan barcha qiymat Copy bo'lsa, closure o'zi ham Copy. Box<dyn Fn> esa heap'dagi trait object (45-dars), closure'ning o'z (anonim) tipi emas."
task:
  title: "Holatli ogohlantirgich va qoidalar to'plami"
  prompt: |
    Telemetriya servisi ikkita closure asosidagi yordamchiga muhtoj:

    1. `make_counter(limit)`: har chaqirilganda tezlik `limit` dan oshgan o'lchovlar sonini (shu closure ichida to'planadigan) qaytaradigan closure qaytaradi. Har bir `make_counter` chaqirig'i o'z, mustaqil hisoblagichiga ega.
    2. `triggered(rules, speed)`: `rules` ichida nechta qoida berilgan tezlik uchun `true` qaytarishini sanaydi.

    Starter kompilyatsiya bo'ladi, lekin funksiyalar to'g'ri ishlamaydi. Funksiya imzolari va testlarga tegmang.
  lang: rust
  starter: |
    fn make_counter(limit: f32) -> impl FnMut(f32) -> u32 {
        // TODO: ichki hisoblagichli closure qaytaring
        let _ = limit;
        |_speed| 0
    }

    fn triggered(rules: &[Box<dyn Fn(f32) -> bool>], speed: f32) -> usize {
        // TODO: nechta qoida true qaytaradi
        let _ = (rules, speed);
        0
    }

    fn main() {
        let mut counter = make_counter(90.0);
        for s in [80.0, 95.0, 101.0, 70.0] {
            println!("{s} -> {}", counter(s));
        }
        let rules: Vec<Box<dyn Fn(f32) -> bool>> = vec![
            Box::new(|s| s > 60.0),
            Box::new(|s| s > 110.0),
        ];
        println!("{}", triggered(&rules, 95.0));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn counter_accumulates() {
            let mut c = make_counter(90.0);
            assert_eq!(c(80.0), 0);
            assert_eq!(c(95.0), 1);
            assert_eq!(c(70.0), 1);
            assert_eq!(c(101.0), 2);
        }

        #[test]
        fn counters_are_independent() {
            let mut a = make_counter(50.0);
            let mut b = make_counter(50.0);
            a(60.0);
            a(70.0);
            assert_eq!(b(60.0), 1);
            assert_eq!(a(10.0), 2);
        }

        #[test]
        fn counts_triggered_rules() {
            let limit = 100.0;
            let rules: Vec<Box<dyn Fn(f32) -> bool>> = vec![
                Box::new(|s| s > 60.0),
                Box::new(move |s| s > limit),
                Box::new(|s| s < 0.0),
            ];
            assert_eq!(triggered(&rules, 120.0), 2);
            assert_eq!(triggered(&rules, 80.0), 1);
            assert_eq!(triggered(&[], 80.0), 0);
        }
    }
  solution: |
    fn make_counter(limit: f32) -> impl FnMut(f32) -> u32 {
        let mut count = 0;
        move |speed| {
            if speed > limit {
                count += 1;
            }
            count
        }
    }

    fn triggered(rules: &[Box<dyn Fn(f32) -> bool>], speed: f32) -> usize {
        rules.iter().filter(|rule| rule(speed)).count()
    }

    fn main() {
        let mut counter = make_counter(90.0);
        for s in [80.0, 95.0, 101.0, 70.0] {
            println!("{s} -> {}", counter(s));
        }
        let rules: Vec<Box<dyn Fn(f32) -> bool>> = vec![
            Box::new(|s| s > 60.0),
            Box::new(|s| s > 110.0),
        ];
        println!("{}", triggered(&rules, 95.0));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn counter_accumulates() {
            let mut c = make_counter(90.0);
            assert_eq!(c(80.0), 0);
            assert_eq!(c(95.0), 1);
            assert_eq!(c(70.0), 1);
            assert_eq!(c(101.0), 2);
        }

        #[test]
        fn counters_are_independent() {
            let mut a = make_counter(50.0);
            let mut b = make_counter(50.0);
            a(60.0);
            a(70.0);
            assert_eq!(b(60.0), 1);
            assert_eq!(a(10.0), 2);
        }

        #[test]
        fn counts_triggered_rules() {
            let limit = 100.0;
            let rules: Vec<Box<dyn Fn(f32) -> bool>> = vec![
                Box::new(|s| s > 60.0),
                Box::new(move |s| s > limit),
                Box::new(|s| s < 0.0),
            ];
            assert_eq!(triggered(&rules, 120.0), 2);
            assert_eq!(triggered(&rules, 80.0), 1);
            assert_eq!(triggered(&[], 80.0), 0);
        }
    }
  solutionNotes: |
    - `make_counter` `move` closure qaytaradi: `limit` (Copy) va `count` closure ichiga ko'chadi. `move` bo'lmasa E0373 chiqardi, chunki closure funksiyadan uzoq yashaydi.
    - Closure `count` ni o'zgartiradi, shuning uchun u `FnMut`; qaytarish tipi `impl FnMut(f32) -> u32` va chaqiruvchi `let mut counter` e'lon qilishi shart.
    - Har `make_counter` chaqirig'i o'z `count` nusxasini yaratadi, shuning uchun hisoblagichlar mustaqil.
    - `triggered` da `rule(speed)` `Box<dyn Fn>` ni to'g'ridan-to'g'ri chaqiradi (`&Box<dyn Fn>` ham chaqiriladi). `filter` closure'i `&&Box<..>` oladi, lekin chaqirish sintaksisi avtomatik deref qiladi.
  checklist:
    - "`make_counter` `move` closure qaytaradi va hisoblagich closure ichida saqlanadi"
    - "Ikkita `make_counter` natijasi bir-biriga ta'sir qilmaydi"
    - "`triggered` qoidalar ro'yxatini iterator bilan sanaydi"
    - "Imzolar va testlar o'zgarmagan, hammasi o'tadi"
    - "Kod `rustc --edition 2024 --test` bilan ogohlantirishsiz kompilyatsiya bo'ladi"
---

## Muammo

Telemetriya servisida bir xil sikl turli xatti-harakatni talab qiladi: ba'zan tezligi 90 dan oshgan nuqtalarni sanash, ba'zan 110 dan oshganlarini yig'ish, ba'zan har bir chegara buzilishida alert yuborish. Xatti-harakat ma'lumotdan tashqarida o'zgaradi, shuning uchun uni funksiyaga argument sifatida berish kerak. Oddiy `fn` bunga yarashadi, lekin bitta kamchiligi bor: u atrofdagi o'zgaruvchilarni ko'ra olmaydi. `limit` ni har chaqiruvga alohida argument qilib o'tkazish kerak bo'ladi, hisoblagich yoki bufer esa umuman uzatib bo'lmaydi.

Closure shu ikkala muammoni hal qiladi: u xatti-harakat va uning atrofidagi o'zgaruvchilarni birga paketlaydi. Bu Node.js'dagi `arr.filter(x => x > limit)` ga o'xshaydi. Farq: JavaScript'da closure atrofdagi o'zgaruvchiga bog'lanadi va garbage collector uni tirik saqlaydi. Rust'da esa closure o'zgaruvchini qarz oladimi yoki egalikka oladimi, bu ownership qoidalariga bo'ysunadi. Natijada closure'lar bilan bog'liq compiler xatolari ko'p va ularning hammasi ownership va borrow qoidalaridan chiqadi: bu darsda shularni ko'rib chiqamiz.

## Asosiy g'oya

### Closure nima

Closure ifodasi `|parametrlar| tana` ko'rinishida yoziladi. Rust Reference closure'ning tipi haqida shuni aytadi: har closure noyob, anonim tipga ega, uni yozib bo'lmaydi va u taxminan "ushlangan qiymatlardan iborat struct" ga teng. Compiler closure tanasi nimani ishlatayotganini ko'radi va shu uchun struct yasaydi, `Fn*` traitlaridan mosini amalga oshiradi. Shuning uchun ikki xil closure har doim ikki xil tip, hatto kodi bir xil bo'lsa ham.

Funksiyadan farqli, closure parametr va qaytish tiplarini ko'pincha yozish shart emas: compiler ularni closure ishlatilgan joydan aniqlaydi. Lekin aniqlangan tip qat'iy: `let echo = |x| x;` ni avval `echo(5)` bilan chaqirsangiz, keyin `echo("matn")` E0308 (mismatched types) beradi, chunki closure bitta konkret parametr tipiga ega, generic emas. Generic xatti-harakat kerak bo'lsa, oddiy generic `fn` yoziladi.

Natijada closure tipining o'lchami ushlangan qiymatlar o'lchamiga teng. Hech narsa ushlamaydigan closure nol baytli. Bu "zero-cost" ning asosi: closure'ni generic parametr sifatida qabul qilsangiz (`impl Fn(f32) -> bool`), compiler har closure tipi uchun funksiyaning alohida nusxasini yasaydi (monomorphization, 30-darsda) va chaqiruvni inline qilishi mumkin.

### Uch xil ushlash (capture) rejimi

Compiler har bir ishlatilgan o'zgaruvchini closure tanasi uni qanday ishlatishiga qarab, eng yengil rejim bilan ushlaydi (Reference: tana bilan mos keladigan birinchi rejim):

| Tanada o'zgaruvchi bilan nima qilinadi | Ushlash rejimi |
|---|---|
| Faqat o'qiladi (`s > limit`) | Shared borrow: `&limit` |
| O'zgartiriladi (`count += 1`, `v.push(..)`) | Mutable borrow: `&mut count` |
| Egalikka olinadi (qaytariladi, `drop` qilinadi, boshqa funksiyaga beriladi) | Move: qiymat closure ichiga ko'chadi |

`move` kalit so'zi (`move || ...`) har qanday ushlangan qiymatni majburan closure ichiga ko'chiradi. Bu closure o'zgaruvchilarni qarz olish o'rniga o'ziniki qilishini bildiradi. Copy tip (masalan `f32`) `move` bilan nusxalanadi, ya'ni original o'zgaruvchi hamon foydalanishga yaroqli.

### Fn, FnMut va FnOnce

Closure tanasi ushlangan qiymat bilan nima qilishi uni uchta traitdan biriga (yoki ko'pchiligiga) bog'laydi:

- **FnOnce**: bir marta chaqiriladi, `self` ni egalikka oladi (`call_once(self)`). Ushlangan qiymatni tashqariga olib chiqib ketadigan closure faqat shu.
- **FnMut**: ko'p marta chaqiriladi, `&mut self` oladi. Ushlangan qiymatni o'zgartirishi mumkin.
- **Fn**: ko'p marta chaqiriladi, `&self` oladi. Ushlanganlarni faqat o'qiydi (va bir vaqtda ko'p marta, ko'p joydan chaqirsa bo'ladi).

Ierarxiya: har bir `Fn` closure `FnMut` ham, `FnOnce` ham. Har bir `FnMut` `FnOnce` ham. Shuning uchun funksiya parametri uchun bound tanlashda qoida: callback bilan nima qilishingizga mos eng yumshoq bound'ni tanlang. Bir marta chaqirsangiz `FnOnce` (hamma closure o'tadi), bir necha marta chaqirib, o'zgartirishi mumkin bo'lsa `FnMut`, bir vaqtda ko'p joydan yoki qayta-qayta o'qish uchun chaqirsangiz `Fn`. Parametr uchun qattiq bound (`Fn`) chaqiruvchiga cheklov qo'yadi, yumshoq bound (`FnOnce`) esa funksiya ichida cheklov qo'yadi.

Muhim nozik fikr: trait'ni `move` emas, tana belgilaydi. `move || x > limit` closure'i `limit` ni ichiga ko'chirgan, lekin tanasi faqat o'qiydi, shuning uchun u `Fn`. Agar ushlangan barcha qiymat `Copy` bo'lsa, closure'ning o'zi ham `Copy`.

## Chuqurroq: to'rtta compiler xatosini o'qish

### E0596: closure mut emas

```rust
fn main() {
    let mut total = 0;
    let add = |x: u32| total += x;
    add(5);
    add(7);
    println!("{total}");
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0596]: cannot borrow `add` as mutable, as it is not declared as mutable
 --> src/main.rs:3:9
  |
3 |     let add = |x: u32| total += x;
  |         ^^^            ----- calling `add` requires mutable binding due to mutable borrow of `total`
  |         |
  |         not mutable
4 |     add(5);
  |     --- cannot borrow as mutable
5 |     add(7);
  |     --- cannot borrow as mutable
  |
help: consider changing this to be mutable
  |
3 |     let mut add = |x: u32| total += x;
  |         +++
```

Xato `add` haqida, `total` haqida emas: closure `total` ni `&mut` bilan ushladi, demak u `FnMut`, `FnMut` ni chaqirish `&mut self` talab qiladi, `&mut add` olish uchun bog'lanish `mut` bo'lishi shart. Tuzatish: `let mut add`. Bu xatoni ko'rganda closure o'zi o'zgaruvchan holatni saqlayotganini eslang.

### E0382: FnOnce ikki marta

```rust
fn main() {
    let name = String::from("AB-101");
    let consume = move || name;
    let first = consume();
    let second = consume();
    println!("{first} {second}");
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0382]: use of moved value: `consume`
 --> src/main.rs:5:18
  |
4 |     let first = consume();
  |                 --------- `consume` moved due to this call
5 |     let second = consume();
  |                  ^^^^^^^ value used here after move
  |
note: closure cannot be invoked more than once because it moves the variable `name` out of its environment
 --> src/main.rs:3:27
  |
3 |     let consume = move || name;
  |                           ^^^^
note: this value implements `FnOnce`, which causes it to be moved when called
 --> src/main.rs:4:17
  |
4 |     let first = consume();
  |                 ^^^^^^^
```

`consume` `name` ni chiqarib beradi, shuning uchun u `FnOnce`. `FnOnce` ni chaqirish closure'ning o'zini move qiladi (`call_once(self)`): birinchi chaqiruvdan keyin `consume` yo'q. Compiler aynan shuni ikkita note bilan tushuntiradi. Tuzatish: chaqirishni bir martaga tushirish yoki `name.clone()` qaytarish.

### E0507: Fn talab qilinganda qiymat olib chiqish

Funksiya `Fn` talab qilsa, lekin closure ushlangan qiymatni olib chiqib ketsa, compiler E0507 beradi:

```rust
fn run_twice<F: Fn()>(f: F) {
    f();
    f();
}

fn main() {
    let report = String::from("AB-101: 3 buzilish");
    run_twice(move || {
        let owned = report;
        println!("{owned}");
    });
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0507]: cannot move out of `report`, a captured variable in an `Fn` closure
 --> src/main.rs:9:21
  |
7 |     let report = String::from("AB-101: 3 buzilish");
  |         ------ captured outer variable
8 |     run_twice(move || {
  |               ------- captured by this `Fn` closure
9 |         let owned = report;
  |                     ^^^^^^ move occurs because `report` has type `String`, which does not implement the `Copy` trait
  |
help: `Fn` and `FnMut` closures require captured values to be able to be consumed multiple times, but `FnOnce` closures may consume them only once
 --> src/main.rs:1:17
  |
1 | fn run_twice<F: Fn()>(f: F) {
  |                 ^^^^
help: consider borrowing here
  |
9 |         let owned = &report;
  |                     +
```

Funksiya closure'ni ikki marta chaqirishni va'da qiladi (`Fn`), tana esa `report` ni ikkinchi marta bera olmaydi, chunki u birinchi chaqiruvda ko'chib ketgan. Compiler ikkita yo'l ko'rsatadi: bound'ni `FnOnce` ga yumshatish (agar funksiya ichida bir marta chaqirilsa) yoki closure ichida qiymatni olib chiqmaslik (`&report`).

### E0373: closure funksiyadan uzoq yashashi

```rust
fn make_filter(limit: f32) -> impl Fn(f32) -> bool {
    |speed| speed > limit
}

fn main() {
    let over = make_filter(90.0);
    println!("{}", over(95.0));
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0373]: closure may outlive the current function, but it borrows `limit`, which is owned by the current function
 --> src/main.rs:2:5
  |
2 |     |speed| speed > limit
  |     ^^^^^^^         ----- `limit` is borrowed here
  |     |
  |     may outlive borrowed value `limit`
  |
note: closure is returned here
 --> src/main.rs:2:5
  |
2 |     |speed| speed > limit
  |     ^^^^^^^^^^^^^^^^^^^^^
help: to force the closure to take ownership of `limit` (and any other referenced variables), use the `move` keyword
  |
2 |     move |speed| speed > limit
  |     ++++
```

Closure `limit` ni faqat o'qigani uchun uni shared borrow bilan ushladi. Lekin closure funksiyadan qaytariladi, `limit` esa funksiya tugaganda yo'qoladi: reference osilib qolardi (16-dars: lifetime). Compiler yechimni o'zi aytadi: `move`. `limit` Copy bo'lgani uchun nusxa closure ichida yashaydi.

### Disjoint capture

Rust 2021 edition'idan closure'lar butun o'zgaruvchini emas, faqat tanada ishlatilgan maydon yo'lini (`fleet.speeds`) ushlaydi. Edition Guide shu o'zgarishni "Disjoint capture in closures" deb ataydi: 2018 va undan eskida `|| a.x + 1` butun `a` ni ushlardi va boshqa maydonlarni ishlatishga to'sqinlik qilardi. Quyidagi misolda bu ko'rinadi.

## Misol: qoidalar, hisoblagichlar va fn pointer

Birinchi misol uchala `Fn*` traitni va closure o'lchamini ko'rsatadi.

```rust run
use std::mem::size_of_val;

fn count_matching(speeds: &[f32], pred: impl Fn(f32) -> bool) -> usize {
    speeds.iter().filter(|&&s| pred(s)).count()
}

fn for_each_reading(speeds: &[f32], mut f: impl FnMut(f32)) {
    for &s in speeds {
        f(s);
    }
}

fn finish(report: impl FnOnce() -> String) -> String {
    report()
}

fn main() {
    let speeds = [62.0, 95.5, 88.0, 101.2, 90.0];
    let limit = 90.0;

    // Fn: limit'ni faqat o'qiydi (immutable borrow)
    let over = |s| s > limit;
    println!("limitdan oshgan: {}", count_matching(&speeds, over));
    println!("limit hali bizda: {limit}");

    // FnMut: alerts'ni o'zgartiradi (mutable borrow)
    let mut alerts: Vec<String> = Vec::new();
    for_each_reading(&speeds, |s| {
        if s > limit {
            alerts.push(format!("{s} km/soat"));
        }
    });
    println!("ogohlantirishlar: {alerts:?}");

    // FnOnce: report'ni qaytaradi, ya'ni egalikni olib ketadi (move)
    let report = alerts.join("; ");
    let text = finish(move || report);
    println!("hisobot: {text}");

    // Closure o'lchami = ushlangan qiymatlar o'lchami
    let nothing = |s: f32| s * 2.0;
    let by_ref = |s: f32| s > limit;
    let by_move = move |s: f32| s > limit;
    println!(
        "o'lchamlar: {} {} {}",
        size_of_val(&nothing),
        size_of_val(&by_ref),
        size_of_val(&by_move)
    );
}
```

```text
limitdan oshgan: 2
limit hali bizda: 90
ogohlantirishlar: ["95.5 km/soat", "101.2 km/soat"]
hisobot: 95.5 km/soat; 101.2 km/soat
o'lchamlar: 0 8 4
```

`speeds.iter().filter(..).count()` iterator zanjiri: `filter` closure'ga mos elementlarni o'tkazadi, `count` ularni sanaydi (42-43-darslarda batafsil). Har blokni alohida o'qiymiz. `over` faqat `limit` ni o'qiydi, shuning uchun shared borrow va `Fn`. `count_matching(&speeds, over)` da `over` funksiyaga berilgach, uning qarzi tugaydi, shuning uchun keyingi qatorda `limit` hamon o'qiladi. Ikkinchi blokda closure `alerts.push` ni chaqiradi, shuning uchun `&mut alerts` ushlaydi: `FnMut` va `for_each_reading` uni `mut f` sifatida oladi. Closure funksiyadan qaytgach, qarz tugaydi va `alerts` yana bizniki. Uchinchi blokda `move || report` qiymatni olib chiqadi va faqat `FnOnce`: `finish` uni bir marta chaqiradi.

Oxirgi qator o'lchamlarni ko'rsatadi (64-bit platformada): hech narsa ushlamaydigan closure 0 bayt, `&limit` ushlaydigan 8 bayt (reference), `move` bilan `f32` nusxasini ushlaydigan 4 bayt. Bu Reference tavsifini tasdiqlaydi: closure tipi ushlangan qiymatlardan iborat struct.

Ikkinchi misol disjoint capture, qaytariladigan closure'lar va fn pointer'ni ko'rsatadi.

```rust run
struct Fleet {
    name: String,
    speeds: Vec<f32>,
}

fn make_filter(limit: f32) -> impl Fn(f32) -> bool {
    move |speed| speed > limit
}

fn double(s: f32) -> f32 {
    s * 2.0
}

fn main() {
    let mut fleet = Fleet {
        name: String::from("shimol"),
        speeds: vec![60.0, 75.0],
    };
    // Rust 2021+: closure faqat fleet.speeds ni ushlaydi, fleet.name erkin
    let mut add = |s: f32| fleet.speeds.push(s);
    println!("park: {}", fleet.name);
    add(82.5);
    add(91.0);
    println!("{}: {:?}", fleet.name, fleet.speeds);

    // Qaytariladigan closure: impl Fn va Box<dyn Fn>
    let rules: Vec<(&str, Box<dyn Fn(f32) -> bool>)> = vec![
        ("shahar", Box::new(make_filter(60.0))),
        ("magistral", Box::new(make_filter(110.0))),
    ];
    for (name, rule) in &rules {
        println!("{name}: 95 km/soat buzilishmi? {}", rule(95.0));
    }

    // Ushlamaydigan closure fn pointer'ga aylanadi
    let f: fn(f32) -> f32 = |s| s + 1.0;
    let g: fn(f32) -> f32 = double;
    println!("{} {}", f(1.0), g(1.0));
}
```

```text
park: shimol
shimol: [60.0, 75.0, 82.5, 91.0]
shahar: 95 km/soat buzilishmi? true
magistral: 95 km/soat buzilishmi? false
2 2
```

`add` yaratilgandan keyin `fleet.name` o'qiladi, va `add` hali ishlatiladi: bu faqat `fleet.speeds` ushlanganligi tufayli ishlaydi. `make_filter` yuqoridagi E0373 xatosining to'g'rilangan varianti: `move` qo'shilgan. Ikkita har xil closure tipini bitta `Vec` ga solish uchun ularni `Box<dyn Fn(f32) -> bool>` ga o'rab, trait object qilamiz (45-darsda, 29-darsda ham): umumiy tip yo'q, shuning uchun runtime dispatch va heap kerak. Eng oxirida ushlamaydigan closure `fn(f32) -> f32` pointer'ga aylanadi, xuddi oddiy funksiya kabi: pointer faqat kod manzilini saqlaydi, ushlangan holat yo'q.

## Qachon qo'llamaslik kerak

Closure'ni struct maydoniga qo'yish noqulay: closure tipini yozib bo'lmaydi, shuning uchun struct generic (`struct Rule<F: Fn(f32) -> bool>`) yoki `Box<dyn Fn>` bo'lishi kerak. Birinchisi har closure uchun alohida tip, ikkinchisi heap allocation va chaqiruv indirect. Hot path'da ikkinchisini o'ylab ishlating.

Closure hech narsa ushlamasa va qayta ishlatilsa, oddiy nomli `fn` aniqroq: u nomga, hujjatga va testga ega. Uzun (10 qatordan ortiq) closure tanasi o'qishni qiyinlashtiradi va compiler xatolarini noaniq qiladi: nomli funksiyaga chiqaring. `move` bilan katta qiymatni ko'chirish uni closure ichiga qamaydi: boshqa joyda ham kerak bo'lsa `clone()` yoki `Rc` / `Arc` (46-dars, 51-dars) ishlatiladi. Va nihoyat, closure o'zini rekursiv chaqira olmaydi (o'z nomi yo'q), rekursiya uchun nomli funksiya yozing.

## Boshqa tillar bilan: JavaScript, Go va C++

JavaScript'da closure atrofdagi o'zgaruvchining o'ziga bog'lanadi: `let count = 0; const inc = () => count++;` ikkala joyda ham bitta `count`. Rust'da bu `&mut count` bilan ushlash va `inc` tirik ekan, `count` ga boshqa kirish yo'q. Ya'ni JavaScript'da ruxsat etilgan (va ba'zan xato manbai bo'lgan) "ikki joydan bitta o'zgaruvchini o'zgartirish" Rust'da compile vaqtida xato. Go closure'lari ham o'zgaruvchilarni reference bilan ushlaydi: data race'ni ehtiyotkorlik bilan topish kerak, Rust esa bu muammoni borrow va `Send` qoidalari bilan yopadi (50-dars).

C++ lambda'larida ushlash ro'yxati qo'lda yoziladi (`[&]`, `[=]`, `[limit]`). Rust'da compiler tanadan biladi va faqat `move` ni qo'lda yozasiz. C++'da `[&]` bilan osilgan reference qaytarish UB, Rust'da bu E0373 xatosi.

## Xulosa

- Closure o'z noyob, anonim tipiga ega: ushlangan qiymatlardan iborat struct. Hech narsa ushlamasa, o'lchami nol.
- Ushlash rejimi tanadan kelib chiqadi: o'qish uchun shared borrow, o'zgartirish uchun mutable borrow, egalikni olish uchun move. `move` hammasini closure ichiga ko'chiradi.
- `Fn` (`&self`), `FnMut` (`&mut self`), `FnOnce` (`self`): trait'ni tana belgilaydi, `move` emas. Har Fn aslida FnMut va FnOnce ham.
- Parametr bound'ini mosi bilan eng yumshoq qilib tanlang (bir marta chaqirsangiz `FnOnce`).
- To'rtta xatoni o'qing: E0596 (closure `mut` emas), E0382 (FnOnce ikki marta), E0507 (Fn ichida move), E0373 (qaytarilgan closure qarz oladi, `move` kerak).
- Edition 2021 dan closure faqat ishlatilgan maydonni ushlaydi (disjoint capture).
