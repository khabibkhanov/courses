---
n: 42
slug: iterator-trait
title: "Iterator trait'i: next, lazy baholash, iter, iter_mut va into_iter"
summary: "Iterator trait'i faqat next() dan iborat, for sikli uning ustiga qurilgan, adapter'lar nega hech narsa qilmaydi (lazy), va iter(), iter_mut(), into_iter() reference yoki qiymat berishi borrow checker bilan qanday bog'liq."
duration: 40
sources:
  - id: rust-book
    note: "Functional Language Features bobi: Processing a Series of Items with Iterators bo'limi (Iterator trait, next, iter/iter_mut/into_iter, consuming va adapter metodlar)"
  - id: rust-std
    note: "std::iter modul hujjati: Iterator trait, IntoIterator, laziness, by_ref, size_hint, FusedIterator haqida"
  - id: rust-ref
    note: "for loop expressions bo'limi: for sikli IntoIterator::into_iter va next orqali"
quiz:
  - q: "Iterator trait'ida majburiy metod nechta va u qaysi?"
    options:
      - "Bitta: `next` metodi, qolgan hamma metodlar default yozilgan"
      - "Ikkita: `next` va `size_hint`, chunki `collect` uzunlikni so'raydi"
      - "Bitta: `iter(&self)`, u elementlar ketma-ketligini qaytaradi"
      - "Uchta: `next`, `map` va `collect`, boshqalari shularga tayanadi"
    answer: 0
    explain: "Iterator'ni amalga oshirish uchun faqat associated type Item va next() kerak. map, filter, sum, collect va boshqa ko'p metodlar trait'da next() asosida tayyor yozilgan. Shuning uchun o'z iterator'ingiz bitta metod bilan yuzlab metod oladi."
  - q: "Kod: `speeds.iter().map(|s| println!(\"{s}\"));` Ekranga nima chiqadi?"
    options:
      - "Har bir tezlik alohida qatorda, `map` closure'ni darhol chaqiradi"
      - "Compile xatosi: `map` closure'i `()` qaytarishi mumkin emas"
      - "Hech narsa: `map` lazy, bu iterator esa iste'mol qilinmagan"
      - "Faqat birinchi element: `map` bir marta `next` chaqirib to'xtaydi"
    answer: 2
    explain: "Adapter (map, filter) yangi iterator qaytaradi va hech narsa hisoblamaydi. Hisoblash next() chaqirilganda boshlanadi (for, collect, sum, count va h.k.). Yon ta'sir kerak bo'lsa for_each yoki oddiy for sikli."
  - q: "`let v = vec![1, 2, 3]; for x in v { } println!(\"{}\", v.len());` nega kompilyatsiya bo'lmaydi?"
    options:
      - "`len()` faqat slice'larda bor, `Vec` uchun avval `&v[..]` olish kerak"
      - "`for x in v` `v`ni move qiladi, shuning uchun uni keyin ishlatolmaysiz (E0382)"
      - "Sikl tanasi bo'sh bo'lgani uchun compiler `x` tipini aniqlay olmaydi (E0282)"
      - "`for` sikli `v`ni mutable borrow qiladi va bu borrow sikldan keyin ham qoladi"
    answer: 1
    explain: "`for x in v` v'ni qiymat sifatida beradi, Vec<T> uchun IntoIterator (Item = T) egalikni oladi. Compiler 'moved due to this implicit call to .into_iter()' deydi va &v yozishni tavsiya qiladi. `for x in &v` esa v'ni qarz oladi."
  - q: "`for r in &readings { if *r > 70.0 { readings.push(*r); } }` nega E0502 beradi?"
    options:
      - "`push` sikl ichida taqiqlangan metod, u faqat sikldan tashqarida ishlaydi"
      - "`*r` elementni `Vec`dan move qiladi, shuning uchun `push` bo'shagan joyni talab qiladi"
      - "`readings` `mut` e'lon qilinmagan bo'lsa, compiler aynan E0502 kodini beradi"
      - "Iterator `readings`ni borrow qilib turadi, `push` esa `&mut` so'raydi"
    answer: 3
    explain: "Iterator ichida Vec'ga reference bor va u keyingi next()'larda ishlatiladi. Siklda Vec'ni o'zgartirish iterator'ni invalidatsiya qilardi (C++ da UB). Rust compile vaqtida to'xtatadi. Yechim: o'zgarishlarni alohida Vec'ga yig'ish yoki indeks bilan yurish."
  - q: "Quyidagi qaysi chaqiruv `Vec<String>` elementlarini nusxalamasdan, egalikni olib chiqib ketadi?"
    options:
      - "v.into_iter()"
      - "v.iter()"
      - "v.iter_mut()"
      - "v.iter().cloned()"
    answer: 0
    explain: "into_iter() Vec'ni iste'mol qiladi va Item = String (qiymat) beradi: elementlar ko'chiriladi, clone yo'q. iter() &String, iter_mut() &mut String beradi, cloned() esa har elementni nusxalaydi."
  - q: "`let mut it = [1, 2, 3, 4].iter(); let head: Vec<_> = it.by_ref().take(2).collect(); let tail: Vec<_> = it.collect();` natijasi qanday?"
    options:
      - "`head` = [1, 2], `tail` = []: `take` qolgan elementlarni tashlab yuboradi"
      - "Kompilyatsiya bo'lmaydi: `by_ref`dan keyin `it` borrow qilingan bo'lib qoladi"
      - "`head` = [1, 2], `tail` = [1, 2, 3, 4]: `by_ref` nusxa ustida yuradi"
      - "`head` = [1, 2], `tail` = [3, 4]: `it` to'xtagan joyidan bemalol davom etadi"
    answer: 3
    explain: "by_ref() &mut Self qaytaradi (&mut I ham Iterator). take(2) shu qarzni oladi, collect uni tugatadi, `it` esa yana mavjud va 3-elementdan davom etadi. by_ref'siz take(2) `it`ni move qilib yuborardi."
task:
  title: "Iterator turlari: joyida o'zgartirish, egalikni ko'chirish va qarz"
  prompt: |
    Telemetriya paketini qayta ishlash uchun uchta funksiya kerak. Starter kompilyatsiya bo'ladi, lekin bo'sh qiymat qaytaradi va testlar yiqiladi. Testlarga va imzolarga tegmang.

    1. `scale_in_place(speeds, k)`: har bir tezlikni `k` ga ko'paytirib joyida o'zgartiradi (`iter_mut` yoki `&mut`).
    2. `take_texts(alerts)`: `Alert` (Clone emas!) ro'yxatidan faqat `text` maydonlarini Vec<String> qilib, klonlamasdan qaytaradi (`into_iter`).
    3. `first_batch(it, n)`: iterator'dan birinchi `n` elementni oladi, lekin iterator'ni iste'mol qilib yubormaydi: chaqiruvchi qolganini keyin o'qiydi (`by_ref`).
  lang: rust
  starter: |
    struct Alert {
        vehicle: String,
        text: String,
    }

    fn scale_in_place(speeds: &mut [f32], k: f32) {
        // TODO
        let _ = (speeds, k);
    }

    fn take_texts(alerts: Vec<Alert>) -> Vec<String> {
        // TODO: Alert Clone emas, matnlarni ko'chiring
        let _ = alerts;
        Vec::new()
    }

    fn first_batch(it: &mut impl Iterator<Item = u32>, n: usize) -> Vec<u32> {
        // TODO: iterator'ni iste'mol qilmang
        let _ = (it, n);
        Vec::new()
    }

    fn main() {
        let mut speeds = [60.0, 80.0];
        scale_in_place(&mut speeds, 2.0);
        println!("{speeds:?}");
        let mut ids = 1..=5;
        let batch = first_batch(&mut ids, 2);
        println!("{batch:?} qoldi: {:?}", ids.collect::<Vec<_>>());
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn scales() {
            let mut v = [10.0, 20.5];
            scale_in_place(&mut v, 2.0);
            assert_eq!(v, [20.0, 41.0]);
        }

        #[test]
        fn moves_texts() {
            let alerts = vec![
                Alert { vehicle: "AB-101".into(), text: "tezlik".into() },
                Alert { vehicle: "CD-202".into(), text: "datchik".into() },
            ];
            assert_eq!(take_texts(alerts), vec!["tezlik", "datchik"]);
        }

        #[test]
        fn batch_keeps_rest() {
            let mut it = 10..16;
            assert_eq!(first_batch(&mut it, 2), vec![10, 11]);
            assert_eq!(it.next(), Some(12));
            assert_eq!(first_batch(&mut it, 10), vec![13, 14, 15]);
        }
    }
  solution: |
    struct Alert {
        vehicle: String,
        text: String,
    }

    fn scale_in_place(speeds: &mut [f32], k: f32) {
        for s in speeds.iter_mut() {
            *s *= k;
        }
    }

    fn take_texts(alerts: Vec<Alert>) -> Vec<String> {
        let mut out = Vec::with_capacity(alerts.len());
        for alert in alerts {
            let Alert { text, .. } = alert;
            out.push(text);
        }
        out
    }

    fn first_batch(it: &mut impl Iterator<Item = u32>, n: usize) -> Vec<u32> {
        it.by_ref().take(n).collect()
    }

    fn main() {
        let mut speeds = [60.0, 80.0];
        scale_in_place(&mut speeds, 2.0);
        println!("{speeds:?}");
        let mut ids = 1..=5;
        let batch = first_batch(&mut ids, 2);
        println!("{batch:?} qoldi: {:?}", ids.collect::<Vec<_>>());
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn scales() {
            let mut v = [10.0, 20.5];
            scale_in_place(&mut v, 2.0);
            assert_eq!(v, [20.0, 41.0]);
        }

        #[test]
        fn moves_texts() {
            let alerts = vec![
                Alert { vehicle: "AB-101".into(), text: "tezlik".into() },
                Alert { vehicle: "CD-202".into(), text: "datchik".into() },
            ];
            assert_eq!(take_texts(alerts), vec!["tezlik", "datchik"]);
        }

        #[test]
        fn batch_keeps_rest() {
            let mut it = 10..16;
            assert_eq!(first_batch(&mut it, 2), vec![10, 11]);
            assert_eq!(it.next(), Some(12));
            assert_eq!(first_batch(&mut it, 10), vec![13, 14, 15]);
        }
    }
  solutionNotes: |
    - `iter_mut()` har element uchun `&mut f32` beradi, `*s *= k` joyida o'zgartiradi. Slice (`&mut [f32]`) uzunligini o'zgartirib bo'lmaydi, shuning uchun bu yerda realloc xavfi yo'q.
    - `for alert in alerts` `into_iter()` ni chaqiradi va har `Alert` ni qiymat sifatida beradi. Destructuring (`let Alert { text, .. } = alert`) faqat `text` ni ko'chiradi, `vehicle` shu qadam oxirida drop bo'ladi. `.iter()` bilan `text.clone()` kerak bo'lardi.
    - `it.by_ref()` iterator'ni `&mut` qarz sifatida beradi: `take(n)` shu qarzni iste'mol qiladi, asl iterator esa 3-elementdan davom etadi. Bu yerda parametr o'zi `&mut` bo'lgani uchun `it.take(n)` ham ishlaydi (`&mut I` ham `Iterator`), lekin `by_ref` niyatni aniq ko'rsatadi va iterator qiymat sifatida turgan joyda (`let mut it = ...; it.take(2)`) majburiy: aks holda `it` move bo'lib E0382 chiqadi.
    - Eng ko'p uchraydigan xato: `for a in &alerts` yozib `a.text` ni qaytarishga urinish, bu E0507 (cannot move out of borrowed content) beradi.
  checklist:
    - "`scale_in_place` `iter_mut` (yoki `&mut` sikl) bilan joyida o'zgartiradi, yangi Vec yaratmaydi"
    - "`take_texts` hech qanday `clone` ishlatmaydi va `Alert` ga `Clone` qo'shilmagan"
    - "`first_batch` iterator'ni move qilmaydi: undan keyin `it.next()` davom etadi"
    - "`n` qolgan elementdan katta bo'lsa `first_batch` panic qilmaydi"
    - "Uchala test o'tadi"
---

## Muammo

Backend kodining katta qismi "elementlar ketma-ketligi bilan ish": ro'yxatdagi har buyurtmani tekshirish, fayldan har qatorni o'qish, har GPS nuqtasini filtrlash. Tillar buni turlicha hal qiladi. C'da indeks bilan sikl (`for (i = 0; i < n; i++)`), unda chegaradan chiqib ketish oson xato. JavaScript'da `array.map(...)` har safar yangi massiv yasaydi, ketma-ket uchta `map/filter/map` esa uchta oraliq massiv. Python generator'lari lazy, lekin ularning xatti-harakati tilga yashirin singdirilgan.

Rust'da bu muammo bitta trait bilan hal qilingan: `Iterator`. U indeksni ham, oraliq massivlarni ham yo'qotadi, lekin evaziga ownership qoidalari bilan kelishishni talab qiladi: iterator elementlarni qarz oladimi yoki egalikka oladimi, uni kim ushlab turadi, sikl ichida kolleksiyani o'zgartirsa bo'ladimi. Bu darsda Iterator trait'ining o'zi, `for` sikli uning ustiga qanday qurilgani, lazy baholash va uchta iteratsiya usuli (`iter`, `iter_mut`, `into_iter`) ko'riladi. Adapter'lar (`map`, `filter`, `fold`) keyingi darsda (43).

## Asosiy g'oya

### Iterator: bitta metod

Standart kutubxonadagi trait mohiyati shu (soddalashtirilgan):

```text
trait Iterator {
    type Item;
    fn next(&mut self) -> Option<Self::Item>;
    // ... yuzlab default metod: map, filter, sum, collect, ...
}
```

`Item` associated type (28-dars): iterator beradigan element tipi. `next` har chaqirilganda `Some(element)` yoki ketma-ketlik tugagan bo'lsa `None` qaytaradi. `&mut self`: iterator o'zida joriy holatni (qayerga yetganini) saqlaydi va har `next` uni o'zgartiradi. Slice iterator'i, masalan, ichida joriy va oxirgi element manzilini saqlaydi.

Faqat `next` majburiy: qolgan metodlar (`map`, `filter`, `sum`, `count`, `collect`) trait'da `next` orqali yozib qo'yilgan. Shuning uchun o'z iterator'ingizga bitta metod yozasiz va yuzlab metod bepul olasiz (44-darsda).

`None` qaytgandan keyin yana `next` chaqirilsa nima bo'lishi hujjatda aniq: har bir implementatsiya o'zi tanlaydi, ba'zilari qaytadan `Some` bera boshlashi mumkin. Shuning uchun "tugagan iterator doim `None` beradi" deb tayanmang; kafolat kerak bo'lsa `fuse()` adapter'i yoki `FusedIterator` marker trait'i bor.

### for sikli iterator ustiga qurilgan

`for` sikli `Iterator` ustidagi sintaksis. `for x in expr { body }` quyidagiga mos keladi: `expr` ga `IntoIterator::into_iter` chaqiriladi va natija iterator bo'ladi, keyin `next()` `None` qaytarguncha takrorlanadi. Qo'lda:

```rust run
fn main() {
    let speeds = [62, 95, 88, 101, 90];

    // Qo'lda next() chaqirish
    let mut it = speeds.iter();
    println!("{:?}", it.next());
    println!("{:?}", it.next());
    println!("{:?}", it.size_hint());

    // for sikli aslida shu: into_iter(), keyin next() takrorlanadi
    let mut it = speeds.into_iter();
    while let Some(s) = it.next() {
        if s > 100 {
            println!("topildi: {s}");
            break;
        }
    }
    println!("qolgani: {:?}", it.collect::<Vec<_>>());
}
```

```text
Some(62)
Some(95)
(3, Some(3))
topildi: 101
qolgani: [90]
```

Natijaga qarang. Birinchi `iter()` ikki element berdi: `Some(62)`, `Some(95)`, va `size_hint()` qolgan elementlar sonini `(3, Some(3))` deb qaytardi: pastki chegara 3, yuqori chegara ham 3. `size_hint` faqat maslahat, `collect` shu bilan oldindan joy ajratadi (39-dars). Ikkinchi qismda `while let Some(s) = it.next()` aynan `for` ning ichki ko'rinishi. Sikl 101 da to'xtadi, iterator esa o'z holatini saqlab qoldi: `it.collect()` qolgan `[90]` ni berdi. Iterator o'zida "qayerdaman" ni saqlaydi, shuning uchun siklni `break` bilan to'xtatib, keyin davom ettirish mumkin.

E'tibor bering: `speeds.into_iter()` massiv uchun `s` ni qiymat (`i32`) beradi, `&i32` emas. Bu Rust 2021 edition'idan massivlar uchun `IntoIterator` qiymat bo'yicha ishlaydi (Edition Guide: IntoIterator for arrays). Eski edition'larda `array.into_iter()` reference berardi.

### Lazy baholash

Adapter metodlari (`map`, `filter`, `take`, `enumerate`) iterator'ni oladi va yangi iterator qaytaradi. Ular hech qanday elementni darhol qayta ishlamaydi: faqat "bu iterator'ni o'rab olaman" deb eslab qoladi. Haqiqiy ish `next()` chaqirilganda boshlanadi. Hisoblashni haydaydigan metodlar iste'mol qiluvchi (consuming) deyiladi: `for`, `sum`, `count`, `collect`, `last`, `next()` ning o'zi.

Bu ikki jihatdan muhim. Birinchisi, yon ta'sirli closure'li adapter iste'mol qilinmasa, kod ishlamaydi. Bu kod kompilyatsiya bo'ladi, lekin ogohlantirish beradi va hech narsa chop etmaydi:

```rust
fn main() {
    let speeds = vec![62.5, 71.0, 88.0];
    speeds.iter().map(|s| println!("{s}"));
}
```

```text
warning: unused `Map` that must be used
 --> src/main.rs:3:5
  |
3 |     speeds.iter().map(|s| println!("{s}"));
  |     ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  |
  = note: iterators are lazy and do nothing unless consumed
  = note: `#[warn(unused_must_use)]` (part of `#[warn(unused)]`) on by default
help: use `let _ = ...` to ignore the resulting value
  |
3 |     let _ = speeds.iter().map(|s| println!("{s}"));
  |     +++++++
```

Compiler (Rust 1.100.1) bu holatda ikkita ogohlantirish beradi: yuqorida ko'rsatilgani `unused_must_use`, ikkinchisi esa `map` ning `()` qaytaradigan closure bilan chaqirilishi haqida va `for_each` ni tavsiya qiladi. Ogohlantirishlarni e'tiborsiz qoldirmang: ular aynan shu xatoni ushlaydi. Ikkinchi jihat foydali: lazy bo'lgani uchun zanjir kerakli joygacha yuradi va to'xtaydi. Quyidagi misol buni ko'rsatadi.

```rust run
fn main() {
    let speeds = [62, 95, 88, 101, 90];

    // Adapter'lar kutadi: hech narsa chop etilmaydi
    let doubled = speeds.iter().map(|s| {
        println!("  map({s})");
        s * 2
    });
    println!("map yaratildi, hali ishlamadi");

    // filter va next() faqat kerakli elementlargacha yuradi
    let first_big = doubled.filter(|s| *s > 150).next();
    println!("birinchi katta: {first_big:?}");

    // by_ref: iterator'ni qarzga berib, qolganini davom ettirish
    let mut it = speeds.iter();
    let head: Vec<_> = it.by_ref().take(2).collect();
    let tail: Vec<_> = it.collect();
    println!("boshi: {head:?}, dumi: {tail:?}");
}
```

```text
map yaratildi, hali ishlamadi
  map(62)
  map(95)
birinchi katta: Some(190)
boshi: [62, 95], dumi: [88, 101, 90]
```

`map yaratildi, hali ishlamadi` birinchi turadi: `map` chaqirilganda closure ishlamagan. Keyin `.filter(..).next()` boshlanganda `map(62)` ishladi (62*2=124, filter o'tkazmaydi), `map(95)` (190, o'tadi) va to'xtadi: 88, 101 va 90 hech qachon hisoblanmadi. Bu qisqa tutashuv (short-circuit) lazy iterator'ning asosiy afzalligi: `find`, `any`, `take` kabi metodlar kerakli joydan keyin ishni to'xtatadi. Oxirgi qator `by_ref` ni ko'rsatadi: `take(2)` iterator'ni iste'mol qilmay, faqat qarzga olib ikki element berdi, `tail` esa qolganini oldi (bu haqda keyingi bo'limda).

## Chuqurroq: uch xil iteratsiya va borrow checker

Kolleksiya ustida yurishning uch usuli bor va ular elementni qaysi shaklda berishi bilan farqlanadi.

| Chaqiruv | `for` yozuvi | Item tipi (`Vec<T>` uchun) | Kolleksiyaga ta'siri |
|---|---|---|---|
| `v.iter()` | `for x in &v` | `&T` | v qarz olinadi (shared), v keyin ham ishlaydi |
| `v.iter_mut()` | `for x in &mut v` | `&mut T` | v mutable qarz olinadi, elementlarni o'zgartirish mumkin |
| `v.into_iter()` | `for x in v` | `T` | v ko'chiriladi (iste'mol qilinadi), keyin v yo'q |

Sabab trait'larda: `for x in expr` `IntoIterator::into_iter(expr)` ni chaqiradi. `IntoIterator` uch xil amalga oshirilgan: `Vec<T>` uchun (Item = `T`), `&Vec<T>` uchun (Item = `&T`) va `&mut Vec<T>` uchun (Item = `&mut T`). Shuning uchun `for x in &v` aslida `(&v).into_iter()`. Metod nomlari (`iter`, `iter_mut`) esa shu amalga oshirishlarga qulay yozuv. Slice (`&[T]`) uchun ham xuddi shunday.

### E0382: for sikli kolleksiyani iste'mol qiladi

Eng ko'p uchraydigan xato: `for x in v` yozish va keyin `v` dan foydalanish. Bu kod kompilyatsiya bo'lmaydi:

```rust
fn main() {
    let readings = vec![62.5, 71.0, 88.0];
    for r in readings {
        println!("{r}");
    }
    println!("{}", readings.len());
}
```

```text
error[E0382]: borrow of moved value: `readings`
   --> src/main.rs:6:20
    |
  2 |     let readings = vec![62.5, 71.0, 88.0];
    |         -------- move occurs because `readings` has type `Vec<f64>`, which does not implement the `Copy` trait
  3 |     for r in readings {
    |              -------- `readings` moved due to this implicit call to `.into_iter()`
...
  6 |     println!("{}", readings.len());
    |                    ^^^^^^^^ value borrowed here after move
    |
note: the `for` loop is desugared into a call to `std::iter::IntoIterator::into_iter`, which takes ownership of the receiver `self`, which moves `readings`
help: consider iterating over a slice of the `Vec<f64>`'s content to avoid moving into the `for` loop
    |
  3 |     for r in &readings {
    |              +
```

Xato matni deyarli o'zi o'rgatadi: "implicit call to `.into_iter()`" va "takes ownership of the receiver `self`". Ikkala qatorni qayd qiling: `for r in readings` ko'zga ko'rinmaydigan `into_iter()` chaqirig'i. Tuzatish: `for r in &readings`. (Eslatma: asl chiqishda `note` ostida std manba kodiga yo'l ham bor, biz uni qisqartirdik.)

### E0502: sikl ichida kolleksiyani o'zgartirish

Ikkinchi xato: sikl davomida o'sha kolleksiyani o'zgartirish. Bu kod kompilyatsiya bo'lmaydi:

```rust
fn main() {
    let mut readings = vec![62.5, 71.0, 88.0];
    for r in &readings {
        if *r > 70.0 {
            readings.push(*r);
        }
    }
}
```

```text
error[E0502]: cannot borrow `readings` as mutable because it is also borrowed as immutable
 --> src/main.rs:5:13
  |
3 |       for r in &readings {
  |       -        ---------
  |       |        |
  |       |        immutable borrow occurs here
  |  _____|        immutable borrow later used here
  | |
4 | |         if *r > 70.0 {
5 | |             readings.push(*r);
  | |             ^^^^^^^^^^^^^^^^^ mutable borrow occurs here
6 | |         }
7 | |     }
  | |_____- this for loop borrows `readings` immutably, preventing mutation within its body
  |
  = help: consider using an index-based loop instead, or collecting modifications into a separate collection
```

Sabab: `&readings` iterator'ni yaratdi va u ichida `readings` ga reference saqlaydi. Iterator har takrorda yana `next()` uchun ishlatiladi ("immutable borrow later used here"). Sikl ichida `push` esa `&mut readings` talab qiladi. 39-darsda ko'rgan holat: `push` realloc qilsa iterator osilib qolardi. C++'da bu iterator invalidation va UB, Rust compile vaqtida to'xtatadi. Compiler tavsiyasi to'g'ri: o'zgarishlarni alohida `Vec`ga yig'ib, sikldan keyin qo'shing.

### Egalikka olish va by_ref

Iterator ham qiymat, uni ham ko'chirish mumkin. `it.take(2)` `it` ni iste'mol qiladi: `take` iterator'ni qiymat sifatida oladi. Agar iterator'ning qolgan qismi kerak bo'lsa, `by_ref()` ishlatiladi: u `&mut Self` qaytaradi, va `&mut I` ham `Iterator` (bu std'dagi umumiy amalga oshirish), shuning uchun `take` shu qarzni iste'mol qiladi, asl iterator esa joyida qoladi.

## Misol: uchala usul amalda

Quyidagi misolda bir ma'lumot ustida uch usul ishlaydi: `iter()` bilan o'qish, `iter_mut()` bilan joyida o'zgartirish va `into_iter()` bilan egalikni ko'chirish (`Alert` Clone emas, shuning uchun nusxalash mumkin emas).

```rust run
struct Alert {
    vehicle: String,
    text: String,
}

fn alert(vehicle: &str, text: &str) -> Alert {
    Alert {
        vehicle: vehicle.to_string(),
        text: text.to_string(),
    }
}

fn main() {
    let mut speeds = vec![62.0_f32, 95.0, 88.0];

    // iter(): &T, faqat o'qish
    let total: f32 = speeds.iter().sum();
    println!("jami: {total}");

    // iter_mut(): &mut T, joyida o'zgartirish
    for s in speeds.iter_mut() {
        *s *= 1.1;
    }
    println!("{speeds:.1?}");

    // for x in &mut v: iter_mut() ning qisqa yozuvi
    for s in &mut speeds {
        *s = s.round();
    }
    for s in &speeds {
        print!("{s} ");
    }
    println!();

    // into_iter(): T, egalikni olib ketadi, nusxa kerak emas
    let alerts = vec![
        alert("AB-101", "tezlik oshdi"),
        alert("CD-202", "datchik uzildi"),
    ];
    let mut lines = Vec::new();
    for a in alerts {
        lines.push(a.vehicle + ": " + &a.text);
    }
    println!("{lines:?}");
}
```

```text
jami: 245
[68.2, 104.5, 96.8]
68 105 97 
["AB-101: tezlik oshdi", "CD-202: datchik uzildi"]
```

Qadamma-qadam: `speeds.iter().sum()` elementlarga `&f32` bilan qaraydi va `f32` yig'indisini beradi (`sum` iste'mol qiluvchi metod, `f32: Sum<&f32>`). `iter_mut()` har element uchun `&mut f32` beradi: `*s *= 1.1` qiymatni joyida o'zgartiradi, Vec'ning o'zi realloc qilmaydi, chunki uzunlik o'zgarmaydi. `for s in &mut speeds` xuddi shu amalning qisqa yozuvi. Oxirida `for a in alerts` har `Alert` ni qiymat sifatida oladi, `a.vehicle + ": " + &a.text` esa `a.vehicle` ni ko'chirib uzunroq satr yasaydi va `a.text` ni qarz oladi. `Alert` ga `Clone` kerak emas: egalik zanjir bo'ylab ko'chadi.

## Qachon qo'llamaslik kerak

Indeks kerak bo'lsa va bir vaqtda ro'yxatni o'zgartirish ham kerak bo'lsa (masalan, `v[i]` ni `v[i - 1]` ga qarab yangilash), iterator qulay emas: u butun kolleksiyani qarzga ushlab turadi. Bunday joyda indeksli sikl yoki `windows`, `split_at_mut` (19-dars) kabi usullar mos. Sikl davomida elementlarni qo'shish yoki o'chirish kerak bo'lsa, `retain`, `drain` yoki yangi Vec'ga yig'ish tavsiya etiladi (E0502 shuni aytadi).

Yon ta'sir uchun `map` ishlatmang: closure'ning asosiy vazifasi qiymat qaytarish. `speeds.iter().map(|s| println!(..))` lazy va ishlamaydi, hatto `.collect::<Vec<()>>()` bilan majburlansa ham, bu niyatni yashiradi. `for` yoki `for_each` aniqroq. Va juda sodda holat uchun (`for i in 0..3 { .. }`) iterator zanjirlarini ortiqcha murakkablashtirmang: o'qilishi oson narsa yaxshi.

## Boshqa tillar bilan: JavaScript, Python va C++

JavaScript'dagi `arr.map(f).filter(g)` har bosqichda to'liq massiv yasaydi (eager), Rust'da `iter().map(f).filter(g)` bitta o'tishda ishlaydi va hech qanday oraliq massiv yo'q. JavaScript'ning iterator protokoli (`next()` qaytaradi `{ value, done }`) Rust'ning `Option<Item>` iga juda o'xshaydi, lekin Rust'da natijani majburan tekshirasiz (`None` ni unutib bo'lmaydi). Python generator'lari ham lazy, ammo ular ichida GC mavjud va kolleksiya sikl davomida o'zgarsa runtime xatosi (yoki jimgina noto'g'ri natija) paydo bo'ladi: Rust buni compile vaqtida to'xtatadi.

C++'da iterator'lar pointer'ga o'xshash, `begin()` va `end()` juftligi. Kolleksiya o'zgarganda eski iterator'lardan foydalanish UB. Rust'da iterator reference ushlaydi va borrow checker kolleksiyaning o'zgarishini taqiqlaydi. C++ ranges (C++20) lazy va zanjirlanadigan, Rust iterator'larining g'oyasiga yaqin.

## Xulosa

- `Iterator` trait'ida majburiy faqat `next(&mut self) -> Option<Self::Item>`; qolgan metodlar default. `None` ketma-ketlik tugaganini bildiradi.
- `for x in expr` `IntoIterator::into_iter(expr)` va `next()` takroriga teng. Siklni `break` bilan to'xtatib, iterator'ni davom ettirish mumkin.
- Adapter'lar lazy: hisoblash iste'mol qiluvchi metod (`for`, `sum`, `collect`, `next`) chaqirilganda boshlanadi va kerakli joydan keyin to'xtaydi.
- `iter()` (`&T`), `iter_mut()` (`&mut T`), `into_iter()` (`T`): `for x in &v`, `&mut v`, `v`. Uchinchisi kolleksiyani iste'mol qiladi (E0382).
- Iterator kolleksiyani qarzga ushlab turadi: sikl ichida uni o'zgartirib bo'lmaydi (E0502), bu iterator invalidation xatosini compile vaqtida to'xtatadi.
- Iterator'ning qolgan qismi kerak bo'lsa `by_ref()` ishlating: u `take` kabi adapter'larga iterator'ni qarz beradi, iste'mol qilishga yo'l qo'ymaydi.
