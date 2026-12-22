---
n: 43
slug: iterator-adapterlar
title: "Iterator adapter'lari: map, filter, fold, collect va zero-cost abstraction"
summary: "Iterator zanjirlari ma'lumotni bir o'tishda qanday qayta ishlaydi: map, filter, enumerate, zip, flat_map, fold, collect (Vec, HashMap, Result'ga), f32 uchun max nega ishlamaydi, 'type annotations needed' xatosi va zero-cost abstraction nimani anglatadi."
duration: 45
sources:
  - id: rust-std
    note: "std::iter modul hujjati va Iterator trait metodlari: map, filter, filter_map, fold, zip, enumerate, take, skip, flat_map, max_by, sum; FromIterator va collect; f32::total_cmp"
  - id: rust-book
    note: "Functional Language Features bobi: Processing a Series of Items with Iterators va Performance in Loops vs. Iterators bo'limlari (zero-cost abstraction)"
  - id: perf-book
    note: "Iterators bo'limi: collect va oraliq Vec'lardan qochish, impl Iterator qaytarish, size_hint"
quiz:
  - q: "`let top = speeds.iter().max();` (speeds: Vec<f32>) nega kompilyatsiya bo'lmaydi va qanday tuzatiladi?"
    options:
      - "`max` slice metodi, iterator'da yo'q: avval `speeds.sort()` qilib `last()` oling"
      - "`iter()` reference beradi, `max` ishlamaydi: `into_iter().max()` kifoya"
      - "`f32` `Ord` emas (NaN): `copied().max_by(f32::total_cmp)` kabi yo'l kerak"
      - "`max` `Option<f32>` kutadi, `iter()` esa `&f32` beradi: `map(Some)` qo'shish kerak"
    answer: 2
    explain: "Ord to'liq tartibni talab qiladi, NaN esa hech narsa bilan taqqoslanmaydi, shuning uchun f32 va f64 faqat PartialOrd. Compiler E0277 beradi (f32: Ord is not satisfied). total_cmp NaN'ni ham joylashtiradigan to'liq tartib beradi, f32::max esa NaN'ni e'tiborsiz qoldiradi."
  - q: "`let fast = speeds.iter().filter(|s| **s > 80.0).collect(); println!(\"{}\", fast.len());` qanday xato beradi?"
    options:
      - "E0382: `filter` `speeds`ni move qilgani uchun uni keyin ishlatib bo'lmaydi"
      - "E0502: `filter` closure'i `speeds`ni `&mut` qarzga olib, `collect` bilan to'qnashadi"
      - "Xato yo'q: `len()` chaqirilgani uchun `collect` avtomatik `Vec` yasaydi"
      - "E0282: `collect` qaysi tipga yig'ishini bilmaydi, `Vec<_>` yozing"
    answer: 3
    explain: "collect() FromIterator'ni amalga oshirgan har qanday tipni yasay oladi, shuning uchun natija tipi kontekstdan aniq bo'lishi shart. `.len()` chaqirig'i o'zi tipni aniqlamaydi. Annotatsiya (let fast: Vec<_>) yoki turbofish (::<Vec<_>>) kerak."
  - q: "`raw.iter().map(|l| parse(l)).collect::<Result<Vec<Reading>, String>>()` da bir nechta qator yaroqsiz bo'lsa nima bo'ladi?"
    options:
      - "Yaroqsiz qatorlar tashlab yuboriladi va qolganlari `Ok(Vec)` bo'lib qaytadi"
      - "Birinchi uchragan `Err`da to'xtaydi va aynan shu `Err`ni qaytaradi"
      - "Hamma qator parse qilinadi va barcha xatolar bitta `String`ga ulanib qaytadi"
      - "Birinchi yaroqsiz qatorda `collect` panic qiladi va `Result` hosil bo'lmaydi"
    answer: 1
    explain: "Result<V, E>: FromIterator<Result<A, E>> birinchi Err'da to'xtaydi (short-circuit), butun natija Err bo'ladi. Yaroqsizlarni tashlash uchun filter_map(|l| parse(l).ok()) ishlatiladi."
  - q: "Quyidagilardan qaysi biri zero-cost abstraction ma'nosini to'g'ri ifodalaydi?"
    options:
      - "Release build'da zanjir qo'lda yozilgan siklga yaqin mashina kodiga aylanadi"
      - "Iterator zanjiri hech qachon heap ishlatmaydi, hatto `collect` chaqirilganda ham"
      - "Iterator zanjiri har doim qo'lda yozilgan sikldan tezroq ishlashi kafolatlanadi"
      - "Debug rejimda ham har bir adapter inline qilinib, sikl bilan bir xil tezlik beradi"
    answer: 0
    explain: "The Rust Book: iterator yuqori darajali abstraksiya, lekin taxminan past darajali kod bilan bir xil kodga kompilyatsiya qilinadi. Bu optimizatsiya (inline, monomorphization) natijasi: dev profile (opt-level = 0) da bu qatlamlar inline qilinmaydi va chain sekinroq bo'lishi mumkin. Tezroq degan kafolat yo'q."
  - q: "`let by_vehicle: HashMap<&str, f32> = readings.iter().map(|r| (r.vehicle, r.speed)).collect();` bir mashinaning bir nechta o'lchovi bo'lsa nima bo'ladi?"
    options:
      - "Takroriy kalit uchraganda `collect` panic qiladi"
      - "Har kalit uchun oxirgi qiymat qoladi"
      - "Har kalit uchun birinchi qiymat qoladi"
      - "Bitta kalit qiymatlari `Vec`ga yig'iladi"
    answer: 1
    explain: "HashMap: FromIterator<(K, V)> har juftni insert qiladi; takroriy kalitda oxirgisi yutadi. Hammasini yig'ish kerak bo'lsa, fold yoki for bilan entry(k).or_default().push(v) ishlatiladi (40-dars)."
  - q: "`let it = v.iter().map(f); let a: Vec<_> = it.collect(); let b: Vec<_> = it.collect();` nima bo'ladi?"
    options:
      - "E0382: birinchi `collect` `it`ni move qilib iste'mol qiladi"
      - "Ikkala `Vec` ham to'ladi: `collect` `it`ni faqat borrow qiladi"
      - "`b` bo'sh bo'ladi: `it` birinchi `collect`da oxiriga yetgan"
      - "Runtime panic: tugagan iterator'da `next` qayta chaqiriladi"
    answer: 0
    explain: "collect(self) iterator'ni qiymat sifatida oladi. Qayta ishlatish uchun iterator yaratuvchi ifodani qayta chaqiring (v.iter().map(f)) yoki iterator Clone bo'lsa it.clone() ishlating."
task:
  title: "Telemetriya paketini iterator zanjirlari bilan qayta ishlash"
  prompt: |
    Uchta funksiyani iterator zanjirlari bilan yozing (qo'lda `for` va o'zgaruvchan yig'uvchilarsiz). Starter kompilyatsiya bo'ladi, lekin funksiyalar bo'sh natija qaytaradi va testlar yiqiladi. Testlarga va imzolarga tegmang.

    1. `parse_speeds(lines)`: har qatordan `f32` o'qiydi. Birinchi yaroqsiz qatorda to'xtab, shu `ParseFloatError`ni qaytaradi (`collect` `Result`ga).
    2. `peak(speeds)`: eng katta tezlik, bo'sh bo'lsa `None`. `f32` uchun `max()` ishlamaydi, shuning uchun `total_cmp` yoki `fold` ishlating.
    3. `moving_avg(speeds, k)`: uzunligi `k` bo'lgan har oynaning o'rtachasi (`windows`). `k == 0` yoki `k > speeds.len()` bo'lsa bo'sh Vec.
  lang: rust
  starter: |
    use std::num::ParseFloatError;

    fn parse_speeds(lines: &[&str]) -> Result<Vec<f32>, ParseFloatError> {
        // TODO: parse + collect Result'ga
        let _ = lines;
        Ok(Vec::new())
    }

    fn peak(speeds: &[f32]) -> Option<f32> {
        // TODO: f32 uchun max_by(total_cmp) yoki fold
        let _ = speeds;
        None
    }

    fn moving_avg(speeds: &[f32], k: usize) -> Vec<f32> {
        // TODO: windows(k) + map
        let _ = (speeds, k);
        Vec::new()
    }

    fn main() {
        let lines = ["62.5", "91.0", " 88.5 "];
        let speeds = parse_speeds(&lines).unwrap();
        println!("{speeds:?} peak={:?}", peak(&speeds));
        println!("{:?}", moving_avg(&speeds, 2));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn parses_and_trims() {
            assert_eq!(parse_speeds(&["1.5", " 2 "]).unwrap(), vec![1.5, 2.0]);
        }

        #[test]
        fn stops_at_first_error() {
            assert!(parse_speeds(&["1.0", "x", "3.0"]).is_err());
            assert_eq!(parse_speeds(&[]).unwrap(), Vec::<f32>::new());
        }

        #[test]
        fn finds_peak() {
            assert_eq!(peak(&[62.5, 91.0, 88.5]), Some(91.0));
            assert_eq!(peak(&[]), None);
            assert_eq!(peak(&[-3.0, -1.0]), Some(-1.0));
        }

        #[test]
        fn averages_windows() {
            assert_eq!(moving_avg(&[10.0, 20.0, 40.0], 2), vec![15.0, 30.0]);
            assert!(moving_avg(&[1.0], 2).is_empty());
            assert!(moving_avg(&[1.0, 2.0], 0).is_empty());
        }
    }
  solution: |
    use std::num::ParseFloatError;

    fn parse_speeds(lines: &[&str]) -> Result<Vec<f32>, ParseFloatError> {
        lines.iter().map(|l| l.trim().parse::<f32>()).collect()
    }

    fn peak(speeds: &[f32]) -> Option<f32> {
        speeds.iter().copied().max_by(|a, b| a.total_cmp(b))
    }

    fn moving_avg(speeds: &[f32], k: usize) -> Vec<f32> {
        if k == 0 {
            return Vec::new();
        }
        speeds
            .windows(k)
            .map(|w| w.iter().sum::<f32>() / k as f32)
            .collect()
    }

    fn main() {
        let lines = ["62.5", "91.0", " 88.5 "];
        let speeds = parse_speeds(&lines).unwrap();
        println!("{speeds:?} peak={:?}", peak(&speeds));
        println!("{:?}", moving_avg(&speeds, 2));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn parses_and_trims() {
            assert_eq!(parse_speeds(&["1.5", " 2 "]).unwrap(), vec![1.5, 2.0]);
        }

        #[test]
        fn stops_at_first_error() {
            assert!(parse_speeds(&["1.0", "x", "3.0"]).is_err());
            assert_eq!(parse_speeds(&[]).unwrap(), Vec::<f32>::new());
        }

        #[test]
        fn finds_peak() {
            assert_eq!(peak(&[62.5, 91.0, 88.5]), Some(91.0));
            assert_eq!(peak(&[]), None);
            assert_eq!(peak(&[-3.0, -1.0]), Some(-1.0));
        }

        #[test]
        fn averages_windows() {
            assert_eq!(moving_avg(&[10.0, 20.0, 40.0], 2), vec![15.0, 30.0]);
            assert!(moving_avg(&[1.0], 2).is_empty());
            assert!(moving_avg(&[1.0, 2.0], 0).is_empty());
        }
    }
  solutionNotes: |
    - `map(|l| l.trim().parse::<f32>())` har qator uchun `Result<f32, ParseFloatError>` beradi. `collect()` natija tipi `Result<Vec<f32>, _>` bo'lgani uchun birinchi `Err` da to'xtaydi va shu xatoni qaytaradi. Tipni funksiya qaytarish tipi aniqlaydi, annotatsiya kerak emas.
    - `f32` `Ord` emas, shuning uchun `iter().max()` kompilyatsiya bo'lmaydi. `max_by(|a, b| a.total_cmp(b))` NaN'ni ham joylashtiradi. `copied()` `&f32` ni `f32` ga aylantiradi va `Some(f32)` qaytarishga imkon beradi.
    - `windows(0)` panic qiladi (hujjatda: oyna hajmi nol bo'lmasligi shart), shuning uchun `k == 0` alohida tekshiriladi. `k > len` da `windows` bo'sh iterator beradi, qo'shimcha tekshiruv kerak emas.
    - `w.iter().sum::<f32>() / k as f32`: turbofish `sum` tipini aniqlaydi (`sum` generic natija tipiga ega).
  checklist:
    - "`parse_speeds` `collect::<Result<..>>` (yoki funksiya tipi orqali) ishlatadi va birinchi xatoda to'xtaydi"
    - "`peak` `max()` ishlatmaydi: `total_cmp` yoki `fold` bilan ishlaydi, bo'sh ro'yxatda `None`"
    - "`moving_avg` `windows` ishlatadi va `k == 0` da panic qilmaydi"
    - "Funksiyalarda qo'lda `for` sikl va `mut` yig'uvchi yo'q"
    - "To'rtala test o'tadi"
---

## Muammo

42-darsda iterator'ning o'zi bilan tanishdik: `next()`, `for`, lazy baholash. Real kod esa iterator'larning o'zi bilan emas, ularni zanjirlash bilan ishlaydi: "satrlarni o'qi, yaroqsizlarini tashla, son ga aylantir, 60 dan tezlarini ol, o'rtachasini hisobla". Bu ishni `for` sikli bilan ham yozish mumkin, lekin ichida bir nechta `mut` o'zgaruvchi (`sum`, `count`, `result`), shartlar va `continue`lar to'planadi, va nima qilinayotgani siklni o'qib chiqqandan keyingina ayon bo'ladi.

Iterator adapter'lari bu ishni deklarativ qiladi: har qadam bitta nom (`filter`, `map`, `sum`) bilan aytiladi. Savol tabiiy: bu chiroyli yozuv tezlikka zarar qilmaydimi? Rust'ning javobi: qilmaydi, shu sababli u "zero-cost abstraction" deb ataladi. Darsning vazifasi ham ikki: adapter'larni va ularning tipik xatolarini o'rganish, hamda "zero-cost" aynan nimani anglatishini, nimani anglatmasligini ajratish.

## Asosiy g'oya

### Adapter va iste'mol qiluvchi metodlar

Metodlar ikki guruhga bo'linadi (42-dars): adapter'lar yangi iterator qaytaradi (lazy), iste'mol qiluvchilar esa iterator'ni oxirigacha haydab, qiymat qaytaradi.

| Guruh | Metodlar | Vazifasi |
|---|---|---|
| Adapter | `map(f)` | har elementni o'zgartiradi |
| | `filter(p)` | `p` true bo'lganlarni qoldiradi |
| | `filter_map(f)` | `Option` qaytaradi: `Some` qoladi, `None` tashlanadi |
| | `enumerate()` | `(indeks, element)` juftlari |
| | `zip(other)` | ikki iterator'dan juft yasaydi, qisqasi tugaguncha |
| | `take(n)`, `skip(n)` | boshidan n tasini oladi / o'tkazib yuboradi |
| | `take_while(p)`, `skip_while(p)` | shart bajarilguncha |
| | `chain(other)` | ikki iterator'ni ketma-ket ulaydi |
| | `flat_map(f)` | `f` iterator qaytaradi, natijalar tekislanadi |
| | `rev()` | teskari tartib (`DoubleEndedIterator` bo'lsa) |
| Iste'mol qiluvchi | `sum()`, `product()` | yig'indi, ko'paytma |
| | `count()`, `last()`, `nth(n)` | son, oxirgi, n-element |
| | `fold(init, f)` | umumiy yig'ish (pastda) |
| | `any(p)`, `all(p)`, `find(p)`, `position(p)` | qisqa tutashuvli qidirish |
| | `min()`, `max()`, `min_by_key`, `max_by` | eng kichik/katta |
| | `collect()` | kolleksiyaga yig'ish |
| | `for_each(f)` | yon ta'sir uchun |

Barchasi `std::iter::Iterator` trait'ining default metodlari: faqat `next` yozilgan iterator hammasiga ega bo'ladi.

### fold: umumiy yig'ish

`fold(boshlang'ich, |yig'uvchi, element| yangi_yig'uvchi)` ro'yxatni bitta qiymatga keltiradi. `sum`, `count`, `max` kabi ko'p iste'mol qiluvchi aslida `fold`ning xususiy holi. Yig'uvchi tuple bo'lsa, bir o'tishda bir nechta qiymat hisoblanadi (yig'indi va maksimum). `fold` ning afzalligi: o'zgaruvchan tashqi o'zgaruvchi yo'q, yig'uvchi closure ichida qiymat sifatida ko'chadi.

### collect: natija tipini siz tanlaysiz

`collect()` `FromIterator` ni amalga oshirgan har qanday tipga yig'a oladi: `Vec<T>`, `String`, `HashMap<K, V>` (juftlardan), `HashSet<T>`, `BTreeMap`, hatto `Result<Vec<T>, E>` va `Option<Vec<T>>`. Aynan shu sababli compiler qaysi tipni tanlashni o'zi bilmaydi, va uni siz aytishingiz kerak (E0282, pastda).

`Result<Vec<T>, E>` ga yig'ish alohida diqqatga loyiq: iterator `Result<T, E>` elementlarini bersa, birinchi `Err` uchragan zahoti yig'ish to'xtaydi va butun natija shu `Err` bo'ladi. Bu xatolar bilan ishlashdagi (32-dars) `?` operatorining iterator'dagi analogi: "hammasi muvaffaqiyatli bo'lsa Ok, aks holda birinchi xato".

## Chuqurroq: ikkita tipik xato va zero-cost

### E0282: collect tipi aniqlanmagan

Bu kod kompilyatsiya bo'lmaydi:

```rust
fn main() {
    let speeds = [62.5_f32, 91.0, 88.5];
    let fast = speeds.iter().filter(|s| **s > 80.0).collect();
    println!("{}", fast.len());
}
```

```text
error[E0282]: type annotations needed
 --> src/main.rs:3:9
  |
3 |     let fast = speeds.iter().filter(|s| **s > 80.0).collect();
  |         ^^^^
4 |     println!("{}", fast.len());
  |                    ---- type must be known at this point
  |
help: consider giving `fast` an explicit type
  |
3 |     let fast: Vec<_> = speeds.iter().filter(|s| **s > 80.0).collect();
  |             ++++++++
```

`fast.len()` chaqirig'i tipni aniqlamaydi: `len` ko'p tipda bor. Compiler qaysi `FromIterator` kerakligini topa olmaydi. Tuzatish ikki xil: `let fast: Vec<_> = ...` yoki turbofish `.collect::<Vec<_>>()`. `_` elementlar tipini compiler'ga qoldiradi: konteyner (`Vec`) ni siz aytasiz, ichidagini u o'zi topadi. Compiler ko'rsatmasi shu: "consider giving `fast` an explicit type".

### E0277: f32 uchun max ishlamaydi

```rust
fn main() {
    let speeds = vec![62.5_f32, 91.0, 88.5];
    let top = speeds.iter().max();
    println!("{top:?}");
}
```

Bu kod ham kompilyatsiya bo'lmaydi:

```text
error[E0277]: the trait bound `f32: Ord` is not satisfied
    --> src/main.rs:3:29
     |
   3 |     let top = speeds.iter().max();
     |                             ^^^ the trait `Ord` is not implemented for `f32`
     |
     = help: the following other types implement trait `Ord`:
               i128
               i16
               i32
               i64
               i8
               isize
               u128
               u16
             and 4 others
     = note: required for `&f32` to implement `Ord`
note: required by a bound in `std::iter::Iterator::max`
```

Xato o'qish: `max` `Self::Item: Ord` talab qiladi (note'da "required by a bound in `Iterator::max`"). `Ord` to'liq tartib, `f32` esa `NaN` tufayli faqat `PartialOrd` (40-darsda `f64` kalit bo'la olmaganining sababi xuddi shu). Tuzatish yo'llari:

- `speeds.iter().copied().max_by(|a, b| a.total_cmp(b))`: `total_cmp` NaN ni ham joylashtiradigan to'liq tartib beradi (IEEE 754 totalOrder), natija `Option<f32>`.
- `speeds.iter().copied().fold(f32::MIN, f32::max)`: `f32::max` NaN'ni e'tiborsiz qoldiradi. Bo'sh ro'yxatda `f32::MIN` qaytadi, `Option` yo'q.

Qaysi biri to'g'ri? Bo'sh ro'yxat `None` bo'lishi kerak bo'lsa, birinchisi. Xato kodi sodda, ammo xabar uzun: `help` ro'yxatini emas, `note: required by a bound` qatorini o'qing, u qaysi metod qaysi bound'ni talab qilayotganini aytadi.

### Zero-cost abstraction nima

The Rust Book iterator va oddiy sikl'ni taqqoslaydi: qidiruv funksiyasining `for` va iterator variantlari taxminan bir xil tezlikda ishlagan (Book'dagi o'lchovda 19,6 va 19,2 million ns, qiyosiy ma'noda; bu o'lchov Book mualliflarining mashinasida va kodida olingan, siz uni o'z kodingizga ko'chirmang). Book xulosasi: iterator'lar yuqori darajali abstraksiya bo'lsa-da, past darajali qo'lda yozilgan kodga taxminan teng kodga kompilyatsiya qilinadi.

Buni mexanizm darajasida tushunish uchun nima bo'layotganini ko'ramiz. Har adapter alohida struct, closure esa o'z tipiga ega (41-dars), shuning uchun butun zanjir bitta aniq tip: bu tip compile vaqtida ma'lum, generic'lar monomorphization qilinadi (30-dars) va har `next()` chaqiruvi statik aniqlanadi, ya'ni inline qilinishi mumkin. Misol:

```rust run
use std::any::type_name_of_val;
use std::mem::size_of_val;

fn main() {
    let speeds = [62.5_f32, 91.0, 88.5, 101.0];
    let limit = 90.0_f32;

    let chain = speeds
        .iter()
        .map(|s| s * 1.1)
        .filter(|s| *s > limit)
        .take(2);
    println!("{}", type_name_of_val(&chain));
    println!("chain o'lchami: {} bayt", size_of_val(&chain));

    // Xuddi shu ish qo'lda
    let mut found = 0;
    let mut manual = Vec::new();
    for s in speeds.iter() {
        let v = s * 1.1;
        if v > limit {
            manual.push(v);
            found += 1;
            if found == 2 {
                break;
            }
        }
    }
    let by_iter: Vec<f32> = chain.collect();
    println!("{} {}", by_iter == manual, manual.len());
}
```

```text
core::iter::adapters::take::Take<core::iter::adapters::filter::Filter<core::iter::adapters::map::Map<core::slice::iter::Iter<'_, f32>, playground::main::{{closure}}>, playground::main::{{closure}}>>
chain o'lchami: 32 bayt
true 2
```

Birinchi qatorda zanjirning haqiqiy tipi: `Take<Filter<Map<Iter<f32>, closure>, closure>>`, ya'ni uchta qatlam, hammasi struct. Hech qaysi qatlam heap'da emas: butun zanjir stack'da 32 bayt (slice iterator'ning ikki pointer'i, `limit` ga reference va `take` hisoblagichi). Ikkala variant bir xil natija berdi (`true 2`). Crate nomi (`playground`) Playground'dagi nom: lokal loyihada u sizning crate nomingiz bo'ladi. `type_name` hujjatga ko'ra faqat diagnostika uchun va uning matni versiyadan versiyaga o'zgarishi mumkin, uni mantiqda ishlatmang.

"Zero-cost" ning aniq ma'nosi va chegaralari:

- Bu optimizatsiya natijasi: `--release` (yoki `opt-level` 1 va undan yuqori) da LLVM struct qatlamlarini inline qiladi va zanjir bitta siklga aylanadi. Dev profile'da (Cargo Book: default `opt-level = 0`) optimizatsiya yo'q, qatlamlar haqiqiy funksiya chaqiruvlari bo'lib qoladi va iterator zanjiri `for` siklidan sekinroq bo'lishi mumkin. Playground va `cargo run` default'i debug.
- Bu "har doim tezroq" degani emas, "qo'shimcha xarajat yo'q" degani. Qo'lda yozilgan kod ham xuddi shu tezlikda.
- `collect` esa zero-cost emas: u allocation qiladi (39-dars). Zanjir lazy, lekin har `collect()` yangi Vec yasaydi. `perf-book` shuni ta'kidlaydi: oraliq `Vec`'lardan qochish uchun `collect` o'rniga zanjirni davom ettiring yoki funksiyadan `impl Iterator` qaytaring (44-dars).

## Misol: telemetriya satrlarini qayta ishlash

Quyidagi dastur xom satrlarni parse qiladi, yaroqsizlarini tashlaydi, statistikani bir o'tishda hisoblaydi va uch xil `collect` ko'rsatadi.

```rust run
use std::collections::HashMap;

#[derive(Debug)]
struct Reading<'a> {
    vehicle: &'a str,
    speed: f32,
}

fn parse(line: &str) -> Result<Reading<'_>, String> {
    let (vehicle, speed) = line
        .split_once(',')
        .ok_or_else(|| format!("vergul yo'q: {line:?}"))?;
    let speed = speed
        .trim()
        .parse::<f32>()
        .map_err(|e| format!("{vehicle}: {e}"))?;
    Ok(Reading { vehicle, speed })
}

fn main() {
    let raw = [
        "AB-101,62.5",
        "CD-202,91.0",
        "AB-101,x71",
        "EF-303,55.0",
        "CD-202, 88.5",
        "oxirgi satr buzilgan",
        "AB-101,66.5",
    ];

    // filter_map: yaroqsizlarini tashlab, Ok qiymatlarni oladi
    let valid: Vec<Reading> = raw.iter().filter_map(|l| parse(l).ok()).collect();
    println!("yaroqli: {}", valid.len());

    // fold: bir o'tishda yig'indi va maksimum
    let (sum, max) = valid.iter().fold((0.0_f32, f32::MIN), |(sum, max), r| {
        (sum + r.speed, max.max(r.speed))
    });
    println!("o'rtacha {:.1}, maksimum {max}", sum / valid.len() as f32);

    // map + filter + collect
    let fast: Vec<&str> = valid
        .iter()
        .filter(|r| r.speed > 60.0)
        .map(|r| r.vehicle)
        .collect();
    println!("60 dan tez: {fast:?}");

    // HashMap'ga yig'ish: takroriy kalitda oxirgisi yutadi
    let last: HashMap<&str, f32> = valid.iter().map(|r| (r.vehicle, r.speed)).collect();
    let mut pairs: Vec<_> = last.iter().collect();
    pairs.sort_by(|a, b| a.0.cmp(b.0));
    println!("{pairs:?}");

    // Result'ga yig'ish: birinchi xatoda to'xtaydi
    let all: Result<Vec<Reading>, String> = raw.iter().map(|l| parse(l)).collect();
    println!("{:?}", all.map(|v| v.len()));
}
```

```text
yaroqli: 5
o'rtacha 72.7, maksimum 91
60 dan tez: ["AB-101", "CD-202", "CD-202", "AB-101"]
[("AB-101", 66.5), ("CD-202", 88.5), ("EF-303", 55.0)]
Err("AB-101: invalid float literal")
```

Qatorma-qator. `parse` `Result` qaytaradi: `?` bilan ikki xil xatoni bir xil `String` ga aylantiradi (`ok_or_else`, `map_err`). `filter_map(|l| parse(l).ok())` yetti qatordan yaroqsiz ikkitasini (`x71` va "oxirgi satr buzilgan") jimgina tashlab, beshta `Reading` qoldirdi. Eslang: bunday jimlik xavfli bo'lishi mumkin, haqiqiy servisda yaroqsizlar sonini hisoblash yoki log qilish kerak. `fold` tuple yig'uvchi bilan bir o'tishda yig'indi va maksimumni berdi: o'rtacha 72.7 (yig'indi 363.5, elementlar 5 ta). `fast` zanjiri uch qadam: o'qish, filter, qiymatni (`&str`) ajratib olish, hammasi bitta o'tishda va oraliq `Vec`siz. `HashMap`ga yig'ishda `CD-202` uchun ikkita yozuv bor edi, oxirgisi (88.5) qoldi. Oxirgi qator `Result`ga yig'ishni ko'rsatadi: birinchi yaroqsiz qator (`x71`) xato bilan to'xtatdi, qolgan qatorlar parse qilinmadi.

Ikkinchi misol ketma-ket o'lchovlar ustida: oynalar, indekslash va ikki ro'yxatni juftlash.

```rust run
fn main() {
    let speeds = [62.5_f32, 91.0, 55.0, 88.5, 66.5];

    // windows: qo'shni juftlar orasidagi farq
    let jumps: Vec<f32> = speeds.windows(2).map(|w| w[1] - w[0]).collect();
    println!("sakrashlar: {jumps:?}");

    // enumerate + skip + take: 2-dan boshlab ikki element
    for (i, s) in speeds.iter().enumerate().skip(1).take(2) {
        println!("#{i}: {s}");
    }

    // zip: har oraliq uzunligi (soat) bo'yicha masofa
    let hours = [0.5_f32, 0.5, 1.0];
    let dist: f32 = speeds.iter().zip(hours.iter()).map(|(v, h)| v * h).sum();
    println!("masofa: {dist} km (zip qisqasida to'xtadi)");

    // max_by + total_cmp va position: eng tez o'lchov indeksi
    let top = speeds.iter().copied().max_by(|a, b| a.total_cmp(b));
    let at = speeds.iter().position(|&s| Some(s) == top);
    println!("eng tez: {top:?} indeks {at:?}");
}
```

```text
sakrashlar: [28.5, -36.0, 33.5, -22.0]
#1: 91
#2: 55
masofa: 131.75 km (zip qisqasida to'xtadi)
eng tez: Some(91.0) indeks Some(1)
```

`windows(2)` slice metodi (iterator emas, lekin iterator qaytaradi) har qo'shni juftni qarz sifatida beradi: nusxasiz. `enumerate().skip(1).take(2)` indeks va qiymatni saqlab, bir va ikkinchi indeksni oldi. `zip` uch element tugagach to'xtadi: `speeds` da besh, `hours` da uch element bor, ortiqcha ikkitasi jimgina tashlandi: `zip` uzunliklar mos kelmasligini xato deb hisoblamaydi. Natija `0.5*62.5 + 0.5*91 + 1.0*55 = 131.75`.

## Qachon qo'llamaslik kerak

Zanjir uzun va murakkab bo'lsa (har qadam ichida yana shart, nested closure), `for` sikli aniqroq bo'lishi mumkin. Qoida: zanjirning har qadamini bir qatorda tushuntira olsangiz, zanjir yaxshi; yigirma qatorli closure ichida mantiq yashirinsa, ajratib nomli funksiyaga chiqaring.

Xatolarni jimgina yutadigan `filter_map(... .ok())` va `flatten()` ni ehtiyot bilan ishlating: ular buzilgan ma'lumotni ko'rinmas qiladi. Yaroqsizlar soni muhim bo'lsa, `partition` yoki alohida hisoblagich kerak. `collect::<Result<..>>` esa "hammasi to'g'ri bo'lishi shart" holatlarida to'g'ri tanlov. Yon ta'sir uchun `map` emas, `for_each` yoki `for` ishlating. `collect` ni bir zanjirning o'rtasiga qo'yib, keyin yana `.iter()` qilish ortiqcha allocation: zanjirni uzmay davom ettiring.

Zero-cost va'dasini dev rejimida sinamang: `cargo run` (debug) da zanjir sekin ko'rinishi mumkin, bu abstraksiya muammosi emas, optimizatsiya o'chirilgani. Performance savolini faqat release rejimida, `criterion` bilan o'lchab hal qiling (85-dars).

## Boshqa tillar bilan: JavaScript, Go va Python

JavaScript'da `arr.filter(...).map(...).reduce(...)` har qadamda yangi massiv yaratadi, ya'ni zanjir uzunligicha allocation. Rust'da zanjir lazy va bitta o'tishda ishlaydi, allocation faqat `collect` da. `reduce` ning Rust analogi `fold`. Go'da iterator zanjiri tilning markaziy qismi emas: odatda `for range` va slice'lar bilan yoziladi (Go 1.23 da range-over-func va `iter` paketi qo'shilgan, lekin shu versiyada `map`/`filter` kabi adapter'lar standart kutubxonada yo'q). Python'ning generator ifodalari va `itertools` lazy, lekin ularning har elementi interpreter orqali o'tadi, Rust'da esa zanjir mashina kodi darajasida siklga aylanadi.

C++ ranges (C++20) va Java Streams ham xuddi shu g'oyani ifodalaydi. Rust'dagi farq: ownership va borrow checker zanjirga ham tegishli. Zanjir ichidagi reference'lar manba kolleksiyadan uzoq yashay olmaydi va kolleksiyani zanjir ishlayotganda o'zgartirib bo'lmaydi.

## Xulosa

- Adapter'lar (`map`, `filter`, `enumerate`, `zip`, `take`, `flat_map`) lazy; iste'mol qiluvchilar (`sum`, `fold`, `collect`, `find`) zanjirni haydaydi va ko'pchiligi qisqa tutashadi.
- `fold` umumiy yig'ish: bir o'tishda bir nechta qiymat (tuple yig'uvchi), tashqi `mut` kerak emas.
- `collect` natija tipini siz tanlaysiz: annotatsiya yoki turbofish bo'lmasa E0282. `Result<Vec<T>, E>` ga yig'ish birinchi `Err` da to'xtaydi, `HashMap` ga yig'ishda takroriy kalitning oxirgisi qoladi.
- `f32` va `f64` `Ord` emas: `max`/`min` o'rniga `max_by(total_cmp)` yoki `fold(f32::MIN, f32::max)`.
- Zero-cost: optimizatsiyadan keyin zanjir qo'lda yozilgan sikl bilan bir xil kodga aylanadi. Bu debug rejimda va `collect` allocation'ida amal qilmaydi.
- `zip` qisqasida to'xtaydi, `filter_map(.ok())` xatolarni yutadi: bu ikkala jimgina xatti-harakatni bilib ishlating.
