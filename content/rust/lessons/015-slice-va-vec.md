---
n: 15
slug: slice-va-vec
title: "Slice va Vec: egalik va qarz olish amaliyotda"
summary: "Vec<T> egalik qiladigan o'sadigan massiv, &[T] va &mut [T] esa uning (yoki massivning) qarz olingan ko'rinishi. Funksiya parametrida nega &Vec emas &[T] ishlatiladi, element reference'i bilan push to'qnashuvi (E0502), for sikli Vec'ni ko'chirishi (E0382), slice'lar bilan ishlashning amaliy metodlari."
duration: 45
sources:
  - id: rust-book
    note: "Ch. 4.3 The Slice Type va Ch. 8.1 Storing Lists of Values with Vectors (indekslash va get, iteratsiya paytida o'zgartirish taqiqi)"
  - id: rust-std
    note: "std::vec::Vec va primitive slice hujjatlari: Deref<Target=[T]>, get, first, last, windows, chunks, split_at, sort_by, retain, remove, swap_remove"
  - id: api-guidelines
    note: "Flexibility bo'limi: C-GENERIC va C-CALLER-CONTROL (funksiya imzosi qabul qiladigan tipni cheklamasligi); aniq qoida nomi tekshirilmagan, Clippy ptr_arg ogohlantirishi bilan mos"
quiz:
  - q: "`fn o_rtacha(v: &Vec<f64>) -> f64` o'rniga `fn o_rtacha(v: &[f64]) -> f64` yozishning asosiy foydasi nima?"
    options:
      - "`&[f64]` tezroq ishlaydi, chunki `&Vec<f64>` chaqiruvda butun Vec'ni nusxalaydi"
      - "Funksiya `&[f64]` orqali Vec'ga yangi element qo'sha oladi, `&Vec<f64>` da esa yo'q"
      - "Vec'ni ham, massivni ham, `&v[1..3]` kabi bo'lakni ham uzatish imkoni paydo bo'ladi"
      - "`&Vec<f64>` parametri kompilyatsiya bo'lmaydi, slice esa yagona ruxsat etilgan yo'l"
    answer: 2
    explain: "Ikkala variantda ham nusxalash yo'q. Farq moslashuvchanlikda: `&Vec<f64>` aynan Vec'ni talab qiladi (massiv uchun E0308), `&[f64]` esa Vec, massiv va sub-slice uchun ishlaydi, `&Vec` esa deref coercion bilan avtomatik `&[f64]`ga aylanadi. Qo'shimcha: `&Vec` ham, `&[f64]` ham o'zgartirishga ruxsat bermaydi (`push` yoki element yozish uchun `&mut` kerak), shuning uchun `&Vec` ning qo'shimcha imkoniyati yo'q."
  - q: |
      Nega bu kod kompilyatsiya bo'lmaydi?

      ```rust
      let mut v = vec![40.5, 38.0];
      let birinchi = &v[0];
      v.push(39.0);
      println!("{birinchi}");
      ```
    options:
      - "`push` `f64` qiymatni qabul qilmaydi, chunki `v` elementlari tipi aniq yozilmagan"
      - "`birinchi` mutable emas, shuning uchun Vec o'zgarganda uni yangilab bo'lmaydi"
      - "`&v[0]` elementni Vec'dan ko'chirib oladi va `push` yaroqsiz Vec'ga tegadi"
      - "E0502: `push` buferni ko'chirishi mumkin, `birinchi` esa hali undan qarz olgan"
    answer: 3
    explain: "Bu 12-darsdagi qoidaning aynan Vec ko'rinishi: element reference'i butun bufer ustidan shared borrow. `push` `&mut` talab qiladi va bufer kengayishi mumkin. Xabar uchta yorliqni ko'rsatadi: `&v[0]`, `push`, va `birinchi`ning keyingi ishlatilishi."
  - q: |
      Quyidagi kod nima qiladi?

      ```rust
      let nomlar = vec![String::from("a"), String::from("b")];
      for n in nomlar {
          println!("{n}");
      }
      println!("{}", nomlar.len());
      ```
    options:
      - "Kompilyatsiya bo'ladi: `for` Vec'ning nusxasi ustida aylanadi va 2 chiqadi"
      - "E0382: `for n in nomlar` Vec'ni ko'chiradi, sikldan keyin `nomlar` yaroqsiz"
      - "E0502: sikl olgan shared borrow `len()` chaqirilganda ham hali tirik"
      - "Run-time panic: sikl elementlarni olib ketgach `len()` bo'sh joyni o'qiydi"
    answer: 1
    explain: "`for x in v` `v.into_iter()`ni chaqiradi va Vec egaligini oladi: har element qiymat bilan (String) beriladi. Faqat o'qish kerak bo'lsa `for x in &v` (elementlar `&T`), o'zgartirish uchun `for x in &mut v`. Xabarda compiler aynan shuni taklif qiladi."
  - q: "`let mut v = vec![1, 2, 3, 4]; let qism = &mut v[1..3]; let butun = &v; qism[0] = 9;` ni qanday baholaysiz?"
    options:
      - "Kompilyatsiya bo'ladi: `qism` 1..3 ni oladi, `butun` faqat o'qiydi"
      - "Kompilyatsiya bo'ladi, lekin `qism[0] = 9` da run-time panic"
      - "E0499: `&v` `v` ustidan ikkinchi mutable borrow hosil qiladi"
      - "E0502: `qism` butun `v`ni &mut qarz olgan va hali ham ishlatilmoqda"
    answer: 3
    explain: "Slice yaratish indeks bo'yicha reference emas, butun Vec'dan borrow: compiler elementlarni alohida kuzatmaydi. Bir Vec'ning ikki qismini bir vaqtda `&mut` olish uchun `split_at_mut` kerak (19-dars)."
  - q: "`let v = vec![String::from(\"x\")]; let birinchi = v[0];` qaysi xatoni beradi?"
    options:
      - "E0507: indeks orqali String ko'chirilmaydi"
      - "E0382: butun `v` Vec'i `birinchi`ga ko'chib ketadi"
      - "Xato yo'q: `birinchi` element nusxasini avtomatik oladi"
      - "E0502: indekslash Vec'ni mutable qarz olib qo'yadi"
    answer: 0
    explain: "`v[0]` Vec ichidagi joy; String Copy emas, uni ko'chirish Vec'da 'teshik' qoldirardi. 10-darsdagi E0507. Elementlar Copy (masalan, `f64`) bo'lsa `let x = v[0];` ishlaydi."
  - q: "`v.get(10)` va `v[10]` (v da 3 element bor) farqi nima?"
    options:
      - "Ikkalasi ham panic qiladi, farqi faqat xato xabarida"
      - "`get(10)` `None` beradi, `v[10]` panic qiladi"
      - "`v[10]` `None` qaytaradi, `get(10)` esa panic qiladi"
      - "Ikkalasi ham indeks sabab kompilyatsiya xatosi beradi"
    answer: 1
    explain: "Indekslash `[]` chegaradan chiqsa panic qiladi (xotiraga noto'g'ri murojaat o'rniga). `get` `Option<&T>` qaytaradi: tashqaridan keladigan indekslar uchun to'g'ri tanlov. Compiler indeksni ko'pincha oldindan tekshira olmaydi, shuning uchun bu run-time xato."
task:
  title: "&Vec va Vec parametrlarini slice'ga o'tkazing"
  prompt: |
    Starter kod kompilyatsiya bo'ladi, lekin API qattiq: `maks` Vec'ni egalik bilan oladi (shuning uchun `main`da `.clone()` kerak), `yuqori_qiymatlar` `&Vec`, `nolga_tushir` `&mut Vec` kutadi. Bu funksiyalarni massiv yoki Vec'ning bir qismi uchun chaqirib bo'lmaydi.

    Vazifa: uchala funksiya imzosini slice'larga o'zgartiring (`&[f64]`, `&mut [f64]`) va `main`dagi `maks(o_qishlar.clone())` chaqiruvidan `.clone()` ni olib tashlang (`nusxa` uchun olingan `.clone()` qoladi: o'zgartiriladigan alohida nusxa kerak). Keyin `main`ga qo'shing: massiv uchun `maks(&massiv)`, Vec'ning o'rta qismi uchun `maks(&o_qishlar[1..3])` va `nolga_tushir(&mut nusxa[..2])` (faqat dastlabki ikki element).
  lang: rust
  starter: |
    fn maks(v: Vec<f64>) -> Option<f64> {
        let mut eng = *v.first()?;
        for &x in &v {
            if x > eng {
                eng = x;
            }
        }
        Some(eng)
    }

    fn yuqori_qiymatlar(v: &Vec<f64>, chegara: f64) -> usize {
        v.iter().filter(|&&x| x > chegara).count()
    }

    fn nolga_tushir(v: &mut Vec<f64>) {
        for x in v.iter_mut() {
            if *x < 0.0 {
                *x = 0.0;
            }
        }
    }

    fn main() {
        let o_qishlar = vec![40.5, -1.0, 38.0, 41.25, 39.0];
        println!("{:?}", maks(o_qishlar.clone()));
        println!("{}", yuqori_qiymatlar(&o_qishlar, 39.0));
        let mut nusxa = o_qishlar.clone();
        nolga_tushir(&mut nusxa);
        println!("{nusxa:?}");
    }
  solution: |
    fn maks(v: &[f64]) -> Option<f64> {
        let mut eng = *v.first()?;
        for &x in v {
            if x > eng {
                eng = x;
            }
        }
        Some(eng)
    }

    fn yuqori_qiymatlar(v: &[f64], chegara: f64) -> usize {
        v.iter().filter(|&&x| x > chegara).count()
    }

    fn nolga_tushir(v: &mut [f64]) {
        for x in v.iter_mut() {
            if *x < 0.0 {
                *x = 0.0;
            }
        }
    }

    fn main() {
        let o_qishlar = vec![40.5, -1.0, 38.0, 41.25, 39.0];
        println!("{:?}", maks(&o_qishlar));
        println!("{}", yuqori_qiymatlar(&o_qishlar, 39.0));
        let mut nusxa = o_qishlar.clone();
        nolga_tushir(&mut nusxa);
        println!("{nusxa:?}");

        let massiv = [3.5, 7.0, 1.0];
        println!("{:?}", maks(&massiv));
        println!("{:?}", maks(&o_qishlar[1..3]));
        let mut boshqa = o_qishlar.clone();
        nolga_tushir(&mut boshqa[..2]);
        println!("{boshqa:?}");
        assert_eq!(maks(&[]), None);
        assert_eq!(boshqa[1], 0.0);
    }
  solutionNotes: |
    - `&[f64]` parametri `&Vec<f64>`, `&[f64; N]` va `&v[a..b]` ni qabul qiladi (`&Vec` deref coercion bilan `&[f64]`ga aylanadi). Egalik olmaydi, shuning uchun `maks(&o_qishlar)` dan keyin ham `o_qishlar` yashaydi va `.clone()` kerak emas.
    - `*v.first()?`: `first()` bo'sh slice uchun `None` qaytaradi, `?` esa shu holatda funksiyadan `None` qaytaradi (32-dars). Elementlar Copy bo'lgani uchun `*` bilan qiymat olinadi.
    - `&mut [f64]` o'zgartirish ruxsatini beradi, lekin uzunlikni o'zgartirib bo'lmaydi (push yo'q): funksiya faqat elementlarga tegishini imzo kafolatlaydi.
    - `&mut boshqa[..2]` faqat birinchi ikki elementni o'zgartiradi, qolganlariga tegmaydi.
  checklist:
    - "`maks`, `yuqori_qiymatlar` va `nolga_tushir` slice parametr qabul qiladi"
    - "`main`da `maks` uchun `.clone()` yo'q"
    - "Funksiyalar massiv va Vec'ning sub-slice'i uchun ham chaqiriladi"
    - "`nolga_tushir(&mut boshqa[..2])` faqat dastlabki ikki elementga ta'sir qiladi"
---

## Muammo

Telemetriya servisi har soniyada yoqilg'i o'qishlarini yig'adi: son oldindan noma'lum, shuning uchun massiv emas, `Vec<f64>`. Bu Vec ustida bir necha operatsiya kerak: maksimumni topish, oxirgi 60 soniyani tahlil qilish, qiymatlarni joyida tuzatish, ro'yxatga yangi o'qish qo'shish. Har biri ownership savolini beradi: funksiya Vec'ni olishi kerakmi (move), yoki qarz olish yetadimi? Vec ichidagi bitta elementga reference ushlab turib, Vec'ga yozish mumkinmi? Bu 12-dars qoidalarining eng tez-tez uchraydigan ko'rinishi, shuning uchun amaliyotda ko'rib chiqamiz.

## Asosiy g'oya

### Vec - egasi, slice - ko'rinish

`Vec<T>` heap'dagi buferga egalik qiladi (pointer, len, capacity; 9-dars). **Slice** `[T]` esa ketma-ket joylashgan elementlar ketma-ketligining o'zi, lekin uning o'lchami tipda yo'q, shuning uchun u har doim pointer orqali ishlatiladi: `&[T]` (o'qish) yoki `&mut [T]` (o'zgartirish). Bu 9-darsdagi `&str`ning umumiy ko'rinishi: pointer va uzunlik, jami 16 bayt.

```mermaid
flowchart LR
    subgraph Stack
        V["o_qishlar: Vec<f64><br/>ptr, len = 5, cap = 5"]
        S1["butun: &[f64]<br/>ptr, len = 5"]
        S2["o_rta: &[f64]<br/>ptr + 8, len = 2"]
    end
    subgraph Heap["Heap bufer"]
        E["40.5 | -1.0 | 38.0 | 41.25 | 39.0"]
    end
    V --> E
    S1 --> E
    S2 --> E
```

Slice yaratish ma'lumotni nusxalamaydi: `&v[1..3]` buferning ichiga ishora qiladigan yangi pointer va uzunlik. `Vec<T>` `Deref<Target = [T]>` implement qiladi, ya'ni Vec'da barcha slice metodlari (`len`, `iter`, `first`, `windows`, `sort`) bevosita ishlaydi.

### Funksiya parametri: &[T], &Vec<T> emas

`&Vec<f64>` parametri faqat Vec qabul qiladi. `&[f64]` esa Vec (deref coercion bilan), massiv va sub-slice'ni qabul qiladi. Shuning uchun o'qiydigan funksiyalarda `&[T]`, o'zgartiradigan lekin uzunligini o'zgartirmaydigan funksiyalarda `&mut [T]` ishlatiladi. `&mut Vec<T>` faqat funksiya elementlar qo'shsa yoki olib tashlasa kerak. Clippy `&Vec<T>` parametriga ogohlantirish beradi (`ptr_arg`).

```rust
fn o_rtacha(v: &Vec<f64>) -> f64 {
    v.iter().sum::<f64>() / v.len() as f64
}

fn main() {
    let a = [1.0, 2.0, 3.0];
    println!("{}", o_rtacha(&a));
}
```

```text
error[E0308]: mismatched types
 --> src/main.rs:7:29
  |
7 |     println!("{}", o_rtacha(&a));
  |                    -------- ^^ expected `&Vec<f64>`, found `&[{float}; 3]`
  |                    |
  |                    arguments to this function are incorrect
  |
  = note: expected reference `&Vec<f64>`
             found reference `&[{float}; 3]`
note: function defined here
 --> src/main.rs:1:4
  |
1 | fn o_rtacha(v: &Vec<f64>) -> f64 {
  |    ^^^^^^^^ ------------
```

Bu kod kompilyatsiya bo'lmaydi: E0308 `expected `&Vec<f64>`, found `&[{float}; 3]``. Massiv Vec emas, tuzatish esa parametrni `&[f64]` qilish. Xabarda aynan shu moslik buzilgani ko'rsatilgan.

```rust run
fn o_rtacha(v: &[f64]) -> f64 {
    v.iter().sum::<f64>() / v.len() as f64
}

fn main() {
    let vec = vec![40.5, 38.0, 41.25, 39.0];
    let massiv = [1.0, 2.0, 3.0];

    println!("{:.3}", o_rtacha(&vec));
    println!("{:.3}", o_rtacha(&massiv));
    println!("{:.3}", o_rtacha(&vec[1..3]));
}
```

```text
39.688
2.000
39.625
```

Bitta funksiya uchala holatda ishladi, hech narsa nusxalanmadi.

## Chuqurroq: Vec bilan ishlashdagi egalik xatolari

### Element reference'i va push

Eng ko'p uchraydigan tuzoq: elementga reference olib turib, Vec'ga yozish.

```rust
fn main() {
    let mut o_qishlar = vec![40.5, 38.0, 41.25];
    let birinchi = &o_qishlar[0];
    o_qishlar.push(39.0);
    println!("{birinchi}");
}
```

```text
error[E0502]: cannot borrow `o_qishlar` as mutable because it is also borrowed as immutable
 --> src/main.rs:4:5
  |
3 |     let birinchi = &o_qishlar[0];
  |                     --------- immutable borrow occurs here
4 |     o_qishlar.push(39.0);
  |     ^^^^^^^^^^^^^^^^^^^^ mutable borrow occurs here
5 |     println!("{birinchi}");
  |                -------- immutable borrow later used here
```

Bu kod kompilyatsiya bo'lmaydi: E0502. Sabab 9 va 12-darslarda: `push` capacity yetmasa yangi bufer ajratib, elementlarni ko'chiradi va eskisini bo'shatadi. `birinchi` bo'shatilgan joyga qarab qolardi. Compiler bu xavfni "butun Vec ustida shared borrow, shu paytda `&mut`" deb aniqlaydi. Tuzatish: qiymatni oldin nusxalash (`let birinchi = o_qishlar[0];`, f64 Copy) yoki reference'ni `push`dan oldin tugatish.

### for sikli: uch xil iteratsiya

`for` sikli Vec'ni uch xil yo'l bilan yura oladi. Farq ownership'da:

| Yozuv | Element tipi | Vec'ga ta'siri |
|---|---|---|
| `for x in &v` | `&T` | v saqlanadi (shared borrow) |
| `for x in &mut v` | `&mut T` | elementlarni o'zgartirish mumkin (mutable borrow) |
| `for x in v` | `T` | v ko'chiriladi (move), sikldan keyin yaroqsiz |

Uchinchisi ko'pincha kutilmaydi:

```rust
fn main() {
    let nomlar = vec![String::from("a"), String::from("b")];
    for n in nomlar {
        println!("{n}");
    }
    println!("{}", nomlar.len());
}
```

```text
error[E0382]: borrow of moved value: `nomlar`
   --> src/main.rs:6:20
    |
  2 |     let nomlar = vec![String::from("a"), String::from("b")];
    |         ------ move occurs because `nomlar` has type `Vec<String>`, which does not implement the `Copy` trait
  3 |     for n in nomlar {
    |              ------ `nomlar` moved due to this implicit call to `.into_iter()`
...
  6 |     println!("{}", nomlar.len());
    |                    ^^^^^^ value borrowed here after move
    |
note: the `for` loop is desugared into a call to `std::iter::IntoIterator::into_iter`, which takes ownership of the receiver `self`, which moves `nomlar`
   --> /root/.rustup/toolchains/stable-x86_64-unknown-linux-gnu/lib/rustlib/src/rust/library/core/src/iter/traits/collect.rs:312:18
    |
312 |     fn into_iter(self) -> Self::IntoIter;
    |                  ^^^^
help: consider iterating over a slice of the `Vec<String>`'s content to avoid moving into the `for` loop
    |
  3 |     for n in &nomlar {
    |              +
```

Bu kod kompilyatsiya bo'lmaydi. Yorliq: ``nomlar` moved due to this implicit call to `.into_iter()``. `for` sikli aslida `nomlar.into_iter()` chaqiradi, u `self` ni qiymat bilan oladi. Xabardagi `help` aynan to'g'ri tuzatishni aytadi: `for n in &nomlar`. Iterator'lar 42-darsda batafsil: hozircha uchta shaklning ownership ma'nosini yodlang.

### Slice ham butun Vec'ni qulflaydi

Slice'lar elementlarni alohida kuzatmaydi: `&mut v[1..3]` butun `v` bo'yicha mutable borrow.

```rust
fn main() {
    let mut v = vec![1, 2, 3, 4];
    let qism = &mut v[1..3];
    let butun = &v;
    qism[0] = 9;
    println!("{butun:?}");
}
```

```text
error[E0502]: cannot borrow `v` as immutable because it is also borrowed as mutable
 --> src/main.rs:4:17
  |
3 |     let qism = &mut v[1..3];
  |                     - mutable borrow occurs here
4 |     let butun = &v;
  |                 ^^ immutable borrow occurs here
5 |     qism[0] = 9;
  |     ------- mutable borrow later used here
```

Bu kod kompilyatsiya bo'lmaydi: E0502, `qism[0] = 9` da `mutable borrow later used here`. 1..3 va 0 indekslar aslida kesishmasa ham, compiler bu ma'lumotni bilmaydi. Bir Vec'ning ikki qismini bir vaqtda `&mut` olish kerak bo'lsa, `split_at_mut` bor (19-dars).

### Ichidan ko'chirib chiqarish

10-darsdagi E0507 bu yerda ham amal qiladi: `let x = v[0];` faqat Copy elementlar uchun ishlaydi. Copy bo'lmagan elementni olish uchun egalikni Vec'dan olib chiqadigan metodlar kerak:

- `v.remove(i)`: i-elementni olib, qolganlarni suradi (O(n));
- `v.swap_remove(i)`: oxirgi element bilan almashtirib olib tashlaydi (O(1), tartib buziladi);
- `v.pop()`: oxirgisini `Option<T>` sifatida oladi;
- `v.drain(a..b)`: diapazonni iteratsiya bilan chiqarib oladi (iterator, 42-dars).

Hammasi Vec'ni `&mut` oladi, chunki tarkib o'zgaradi. Indeks chegaradan chiqsa `remove` va `swap_remove` panic qiladi.

### Vec elementlariga egalik qiladi

`Vec<String>` har bir `String`ning egasi. `push` qiymatni Vec ichiga **ko'chiradi**: shu paytdan boshlab asl o'zgaruvchi yaroqsiz, element Vec'ga tegishli.

```rust
fn main() {
    let nom = String::from("truck-12");
    let mut royxat = Vec::new();
    royxat.push(nom);
    println!("{nom} {}", royxat.len());
}
```

```text
error[E0382]: borrow of moved value: `nom`
 --> src/main.rs:5:16
  |
2 |     let nom = String::from("truck-12");
  |         --- move occurs because `nom` has type `String`, which does not implement the `Copy` trait
3 |     let mut royxat = Vec::new();
4 |     royxat.push(nom);
  |                 --- value moved here
5 |     println!("{nom} {}", royxat.len());
  |                ^^^ value borrowed here after move
  |
help: consider cloning the value if the performance cost is acceptable
  |
4 |     royxat.push(nom.clone());
  |                    ++++++++
```

Bu kod kompilyatsiya bo'lmaydi: E0382, `value moved here` yorlig'i `royxat.push(nom)` qatorini ko'rsatadi. Vec yo'q bo'lganda (scope tugaganda) barcha elementlari ham drop qilinadi: 10-darsdagi qoidalar ichma-ich ishlaydi. Agar nomni Vec'dan tashqarida ham kerak bo'lsa, Vec'ga nusxa qo'shiladi (`royxat.push(nom.clone())`) yoki Vec referencelarni saqlaydi (`Vec<&str>`, lekin u manbaga bog'liq va lifetime talab qiladi, 17-dars).

### Vec'ni o'zgartiruvchi metodlar

Slice metodlari elementlarni o'qiydi yoki joyida o'zgartiradi, uzunlikni o'zgartirish esa `Vec`ning o'zida: `push`, `pop`, `insert`, `extend`, `truncate`, `retain`, `dedup`. Hammasi `&mut self` oladi, shuning uchun ularni chaqirishda boshqa hech qanday reference tirik bo'lmasligi kerak.

```rust run
fn main() {
    let mut sensorlar = vec![3, 1, 3, 3, 2];

    sensorlar.dedup();
    println!("dedup: {sensorlar:?}");

    sensorlar.sort();
    println!("sort: {sensorlar:?}");

    sensorlar.retain(|&id| id != 2);
    println!("retain: {sensorlar:?}");

    sensorlar.insert(1, 7);
    sensorlar.extend([8, 9]);
    println!("insert/extend: {sensorlar:?}");

    let oxirgi = sensorlar.pop();
    sensorlar.truncate(2);
    println!("pop: {oxirgi:?}, truncate: {sensorlar:?}");
    println!("7 bormi: {}", sensorlar.contains(&7));
}
```

```text
dedup: [3, 1, 3, 2]
sort: [1, 2, 3, 3]
retain: [1, 3, 3]
insert/extend: [1, 7, 3, 3, 8, 9]
pop: Some(9), truncate: [1, 7]
7 bormi: true
```

`dedup` faqat **ketma-ket** takrorlarni olib tashlaydi (shuning uchun `[3, 1, 3, 3, 2]` dan `[3, 1, 3, 2]` qoldi; to'liq noyoblik uchun avval `sort`). `retain` closure bilan elementni saqlash shartini beradi (closure'lar 41-darsda). `sort` slice metodi: Vec uni Deref orqali oladi. Haqiqiy kodda `f64` ro'yxatni `sort()` bilan tartiblab bo'lmaydi (`f64` to'liq tartiblanmagan, `NaN` bor), `sort_by` bilan solishtirish funksiyasi beriladi (26-dars).

### Capacity: nega `push` reference'larni bekor qiladi

`Vec` ikkita son bilan ishlaydi: `len` (nechta element bor) va `capacity` (qayta ajratmasdan nechta elementga joy bor). `push` joy qolgan bo'lsa elementni shunchaki oxiriga yozadi. Joy qolmasa, `Vec` kattaroq heap buferini ajratadi, eski elementlarni unga ko'chiradi va eski buferni bo'shatadi. Eski buferga ishora qilgan har qanday reference osilib qolardi. Aynan shuning uchun yuqoridagi E0502 xatosi kerak: compiler `push` reference'larni bekor qilishi mumkinligini bilgani uchun, reference tirik ekan `push`ga ruxsat bermaydi, hatto bu safar qayta ajratma bo'lmasa ham.

Elementlar sonini oldindan bilsangiz, `Vec::with_capacity(n)` bilan joyni bir marta ajrating:

```rust run
fn main() {
    let mut v: Vec<u32> = Vec::with_capacity(8);
    println!("len = {}, sig'im >= 8: {}", v.len(), v.capacity() >= 8);

    let sig_im = v.capacity();
    for i in 0..8 {
        v.push(i);
    }
    println!("8 ta push'dan keyin sig'im o'zgarmadi: {}", v.capacity() == sig_im);

    v.push(8);
    println!("to'qqizinchi push'dan keyin len = {}, sig'im >= len: {}", v.len(), v.capacity() >= v.len());

    v.shrink_to_fit();
    println!("shrink_to_fit'dan keyin sig'im >= len: {}", v.capacity() >= v.len());
}
```

```text
len = 0, sig'im >= 8: true
8 ta push'dan keyin sig'im o'zgarmadi: true
to'qqizinchi push'dan keyin len = 9, sig'im >= len: true
shrink_to_fit'dan keyin sig'im >= len: true
```

Sig'imning aniq qiymatiga tayanmang: std hujjati faqat "kamida so'ralgancha" va "`shrink_to_fit` dan keyin ham `len`dan katta bo'lishi mumkin" deb va'da beradi, shuning uchun misol aniq sonlarni emas, shartlarni tekshiradi. Amaliy qoida: sikl ichida minglab `push` qiladigan bo'lsangiz va hajm ma'lum bo'lsa, `with_capacity` ortiqcha qayta ajratmalarni yo'qotadi; hajm noma'lum bo'lsa, `Vec` o'zi kattalashadi va bu odatda yetarli.

### Indeks va get

`v[i]` chegaradan chiqsa panic qiladi, `v.get(i)` esa `Option<&T>` qaytaradi. Tashqaridan kelgan indeks uchun (so'rov parametri, fayl formatidagi maydon) `get`ni ishlating.

## Misol: o'qishlarni tahlil qilish

Quyida bitta `Vec<f64>` ustida uch xil ish: o'qish (`&[f64]`), joyida tuzatish (`&mut [f64]`) va oynalar bo'yicha hisoblash. Hammasi Vec'ga egalik qilmaydi va nusxalamaydi.

```rust run
fn eng_yuqori(v: &[f64]) -> Option<f64> {
    let mut eng = *v.first()?;
    for &x in v {
        if x > eng {
            eng = x;
        }
    }
    Some(eng)
}

fn shovqinni_kes(v: &mut [f64], quyi: f64) {
    for x in v.iter_mut() {
        if *x < quyi {
            *x = quyi;
        }
    }
}

fn harakatlanuvchi_o_rtacha(v: &[f64], oyna: usize) -> Vec<f64> {
    v.windows(oyna)
        .map(|w| w.iter().sum::<f64>() / oyna as f64)
        .collect()
}

fn main() {
    let mut o_qishlar = vec![40.0, 38.0, -5.0, 41.0, 39.0, 120.0];

    println!("eng yuqori: {:?}", eng_yuqori(&o_qishlar));
    shovqinni_kes(&mut o_qishlar, 0.0);
    println!("tuzatilgan: {o_qishlar:?}");

    let ortacha = harakatlanuvchi_o_rtacha(&o_qishlar[..4], 2);
    println!("oyna 2: {ortacha:?}");

    let (chap, ong) = o_qishlar.split_at(3);
    println!("chap: {chap:?}, o'ng: {ong:?}");

    for paket in o_qishlar.chunks(4) {
        println!("paket: {} ta o'qish", paket.len());
    }

    o_qishlar.push(37.5);
    println!("jami: {}", o_qishlar.len());
}
```

```text
eng yuqori: Some(120.0)
tuzatilgan: [40.0, 38.0, 0.0, 41.0, 39.0, 120.0]
oyna 2: [39.0, 19.0, 20.5]
chap: [40.0, 38.0, 0.0], o'ng: [41.0, 39.0, 120.0]
paket: 4 ta o'qish
paket: 2 ta o'qish
jami: 7
```

`windows(2)` ketma-ket juft elementlarni (har juft bitta element bilan siljiydi), `chunks(4)` esa kesishmaydigan bo'laklarni beradi (oxirgisi qisqa bo'lishi mumkin: 6 ta o'qish uchun 4 va 2). `split_at(3)` ikki slice'ni bir vaqtda qaytaradi: ikkalasi shared, shuning uchun bir vaqtda mavjud bo'la oladi. Hamma slice'lar ishlatilgandan keyingina (`push`dan oldin tugagan) Vec'ga yozildi: NLL (13-dars) ularning borrow'ini oxirgi ishlatilishda tugatadi. `windows` va `chunks` iterator qaytaradi, `map`/`collect` esa 43-darsda.

## Qachon qo'llamaslik kerak

`Vec<T>` har doim heap ajratmasi. Uzunlik kompilyatsiya vaqtida ma'lum va kichik bo'lsa (masalan, `[f64; 3]` koordinata), massiv stack'da qoladi, ajratma yo'q. Funksiya `&[T]` qabul qilgani uchun massiv va Vec bir xil ishlaydi.

`Vec::remove(0)` har chaqiruvda qolgan elementlarni suradi (O(n)): navbat sifatida (boshidan olib, oxiriga qo'shib) Vec yomon, buning uchun `VecDeque` (39-dars). Slice'ni uzoq saqlash ham zarar: u butun Vec'ni qulflaydi. Uzoq yashaydigan qiymat kerak bo'lsa, indeks yoki nusxa saqlang (19-dars).

`&v[a..b]` chegaradan chiqsa panic qiladi (xuddi `v[i]` kabi). Tashqi ma'lumot bilan `get(a..b)` qo'llang, u `Option<&[T]>` qaytaradi.

## Boshqa tillar bilan: slice nima

- **TypeScript/Node.js:** `array.slice(1, 3)` yangi massiv yaratadi (nusxa); ikki o'zgaruvchi bitta massivga qarasa, birining o'zgarishi ikkinchisida ko'rinadi. Rust slice nusxa emas, ko'rinish, va aliasing qoida bilan cheklangan.
- **Go:** slice sarlavhasi (pointer, len, cap) Rust'ning `&[T]` ga o'xshaydi, lekin Go slice egalik qilmaydi va `append` kutilmaganda boshqa slice'larni o'zgartirishi yoki yo'q qilishi mumkin. Rust'da `&[T]` capacity'ni bilmaydi va `push` mumkin emas; `Vec` esa egalik qiladi.
- **C:** massiv funksiyaga pointer sifatida uzatilganda uzunlik yo'qoladi, uni alohida parametr qilib uzatish kerak. `&[T]` uzunlikni o'zida saqlaydi.
- **C++:** `std::span<T>` `&mut [T]`ga yaqin, lekin invalidation (push_back'dan keyin span) compiler tomonidan tekshirilmaydi.

## Xulosa

- `Vec<T>` heap buferiga egalik qiladi; `&[T]` va `&mut [T]` nusxasiz ko'rinishlar (pointer va uzunlik). Vec slice metodlarini Deref orqali oladi.
- O'qiydigan funksiyalarda `&[T]`, joyida o'zgartiradiganlarda `&mut [T]` ishlating; `&Vec<T>` massiv va sub-slice'ni qabul qilmaydi (E0308).
- Element yoki slice reference'i butun Vec'dan borrow: reference tirik ekan `push`, `clear` va boshqa `&mut` operatsiyalar E0502 beradi.
- `for x in v` Vec'ni ko'chiradi (E0382), `for x in &v` va `&mut v` esa qarz oladi.
- Copy bo'lmagan elementni Vec'dan faqat `remove`, `swap_remove`, `pop`, `drain` yoki `clone` bilan olish mumkin (E0507); tashqi indeks uchun `get` ishlating.
