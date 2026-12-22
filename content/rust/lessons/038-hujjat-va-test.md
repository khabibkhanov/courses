---
n: 38
slug: hujjat-va-test
title: "Hujjat va testlar: doc comment, doctest, unit va integration test"
summary: "/// va //! hujjat izohlari, Errors/Panics/Examples bo'limlari, rustdoc'ning doctest'lari (yashirin qatorlar, should_panic), #[test] va assert makroslari, #[cfg(test)] unit testlar, tests/ papkasidagi integration testlar va cargo test'ning haqiqiy chiqishini o'qish."
duration: 45
sources:
  - id: rust-book
    note: "11-bob: 11.1 testlar yozish (#[test], assert!, assert_eq!, should_panic, Result qaytaradigan testlar), 11.2 testlarni ishga tushirish (parallel, filtrlash, ignore), 11.3 test tashkil qilish (unit va integration, tests/common/mod.rs); 14.2 hujjat izohlari va doctest"
  - id: rustdoc-book
    note: "How to write documentation (intra-doc link'lar) va Documentation tests: example'lar main bilan o'ralishi, # bilan yashirin qatorlar, should_panic, no_run, compile_fail, ignore"
  - id: cargo-book
    note: "cargo test: unit, integration va doc testlar, doc testlar faqat library target uchun; test filtrlash va --lib, --doc, --test bayroqlari; cargo-targets: integration tests"
quiz:
  - q: "`///` va `//!` izohlari orasidagi farq nima?"
    options:
      - "`///` oddiy kod izohi, `//!` esa rustdoc chiqaradigan hujjat izohidir"
      - "`///` public elementlarni, `//!` esa private elementlarni hujjatlaydi"
      - "`///` keyingi elementni, `//!` o'zini o'rab turganini hujjatlaydi"
      - "`///` ichidagi kodlar doctest bo'ladi, `//!` ichidagilar esa faqat matn hisoblanadi"
    answer: 2
    explain: "`///` outer doc comment: keyingi element haqida. `//!` inner doc comment: qamrab turgan element (odatda `lib.rs` boshida crate, yoki modul fayli boshida modul) haqida. Ikkalasi ham Markdown va ikkalasidagi kod bloklari doctest bo'ladi."
  - q: "Doc comment ichidagi quyidagi kod blokida `# ` bilan boshlanuvchi qator nimani anglatadi?\n\n```text\n/// let reading = parse_reading(\"17, 42.5\")?;\n/// # Ok::<(), ParseError>(())\n```"
    options:
      - "Qator Markdown sarlavhasi: HTML'da bo'lim nomi bo'ladi, testga kirmaydi"
      - "Qator hujjatda yashirin, lekin doctest'da kompilyatsiya qilinadi"
      - "Qator o'chirilgan hisoblanadi: hujjatda ham, doctest'da ham qatnashmaydi"
      - "Qator hujjatda ko'rinadi, lekin doctest kompilyatsiyasida tashlab ketiladi"
    answer: 1
    explain: "rustdoc `# ` bilan boshlangan qatorlarni chiqarilgan HTML'dan yashiradi, lekin test uchun saqlaydi. Bu `?`ni ishlatish uchun odatiy: doctest `fn main()` ichiga o'raladi va u `()` qaytaradi, shuning uchun oxirgi `Ok::<(), E>(())` yashirin qatori kerak."
  - q: "`#[test] fn parses() { assert_eq!(parse(\"x\"), Ok(1)); }` yiqilganda `cargo test` chiqishida nima ko'rinadi?"
    options:
      - "Faqat test nomi va `FAILED`: qiymatlar `--nocapture` berilgandagina chiqadi"
      - "`rustc` uslubidagi E0308 diagnostikasi: ikkala qiymatning tipi va qatori"
      - "Faqat umumiy hisob (`0 passed; 1 failed`) va jarayonning exit kodi"
      - "Test nomi, panic joyi (fayl:qator) va `left`/`right` qiymatlari"
    answer: 3
    explain: "`assert_eq!` yiqilganda panic qiladi va ikkala qiymatni `left:` va `right:` bilan chiqaradi. Test harness har bir testning stdout'ini ushlab, faqat yiqilgan testlar uchun `---- nom stdout ----` bo'limida ko'rsatadi."
  - q: "Integration test `tests/pipeline.rs` ichida `check_range` (private funksiya) ni chaqirib bo'ladimi?"
    options:
      - "Ha: `tests/` papkasi ham crate ichida, shuning uchun private'lar ko'rinadi"
      - "Yo'q: u alohida crate bo'lib, faqat public API'ni ko'radi"
      - "Faqat `check_range` `pub(crate)` bo'lsa: testlar o'sha crate tarkibiga kiradi"
      - "Ha, agar test fayli boshiga `#[cfg(test)]` atributi yozib qo'yilsa"
    answer: 1
    explain: "Integration testlar kutubxonaga boshqa foydalanuvchi kabi tashqaridan murojaat qiladi. Private ichki funksiyani sinash uchun unit test (`src/` ichidagi `#[cfg(test)] mod tests`) ishlatiladi, chunki bola modul ota modulning private elementlarini ko'radi (35-dars)."
  - q: "`#[should_panic(expected = \"sig'im musbat\")]` testi qachon o'tadi?"
    options:
      - "Funksiya istalgan xabar bilan panic qilsa: `expected` faqat izoh"
      - "Funksiya `Err` qaytarsa va xato matnida `sig'im musbat` bo'lsa"
      - "Funksiya panic qilsa va panic xabarida `sig'im musbat` matni bo'lsa"
      - "Funksiya panic qilmasa va `sig'im musbat` matnini chop etsa"
    answer: 2
    explain: "`should_panic` panic kutadi, `expected` esa xabarda shu qism bo'lishini talab qiladi: noto'g'ri sababdan panic bo'lgan test o'tib ketmasligi uchun. `expected`siz har qanday panic testni o'tkazadi, bu esa tasodifiy xatolarni (masalan, indeks chegarasi) yashirishi mumkin."
  - q: "`cargo test` ning uchta guruhi qaysilar va doctest'lar qaysi crate turida ishlaydi?"
    options:
      - "Unit, integration va doc testlar; doctest'lar library crate'da ishlaydi"
      - "Unit, integration va bench; doctest'lar binary va library'da ishlaydi"
      - "Unit va integration; doctest'lar faqat `cargo doc --test` buyrug'ida ishlaydi"
      - "Unit, doc va property testlar; doctest'lar faqat binary crate'da ishlaydi"
    answer: 0
    explain: "`cargo test` unit testlarni (`src/`), integration testlarni (`tests/`) va doctest'larni ishga tushiradi. Cargo hujjati: doc testlar library target'ning hujjat izohlaridan olinadi. Binary crate'ning hujjat kodi sinalmaydi, shuning uchun sinalishi kerak mantiq alohida library crate'ga chiqariladi."
task:
  title: "Median uchun testlar yozish va xatoni topish"
  prompt: |
    `median` funksiyasi juft sonli qiymatda noto'g'ri natija beradi (`[4, 1, 3, 2]` uchun `2.5` o'rniga `3.0`): kod "ishlayotgandek" ko'rinadi, lekin test yo'q.

    Vazifa:
    - Fayl oxiriga `#[cfg(test)] mod tests` qo'shing va kamida beshta test yozing: toq sonli qiymat, juft sonli qiymat, bo'sh ro'yxat, bitta element va `percent(1.0, 4.0)`. `rustc --test` bilan ishga tushirganda juft sonli test yiqilishi kerak.
    - `median`ni tuzating: juft sonda ikkita o'rta qiymatning o'rtachasi qaytarilsin.
    - `percent` `total <= 0.0` bo'lsa `assert!` bilan panic qilsin (xabarda `total musbat` matni bo'lsin), uni `#[should_panic(expected = "...")]` testi bilan tekshiring.
    - Ikkala funksiyaga `///` hujjat izohi yozing; `percent`da `# Panics` bo'limi bo'lsin.
  lang: rust
  starter: |
    fn median(values: &[f64]) -> Option<f64> {
        if values.is_empty() {
            return None;
        }
        let mut sorted = values.to_vec();
        sorted.sort_by(|a, b| a.partial_cmp(b).unwrap());
        Some(sorted[sorted.len() / 2])
    }

    fn percent(part: f64, total: f64) -> f64 {
        part / total * 100.0
    }

    fn main() {
        println!("{:?}", median(&[3.0, 1.0, 2.0]));
        println!("{:?}", median(&[4.0, 1.0, 3.0, 2.0]));
        println!("{}", percent(1.0, 4.0));
    }
  solution: |
    /// Qiymatlarning medianasi. Bo'sh ro'yxat uchun `None`.
    ///
    /// Juft sonli qiymatda ikkita o'rta qiymatning o'rtachasi olinadi.
    fn median(values: &[f64]) -> Option<f64> {
        if values.is_empty() {
            return None;
        }
        let mut sorted = values.to_vec();
        sorted.sort_by(|a, b| a.partial_cmp(b).unwrap());
        let mid = sorted.len() / 2;
        if sorted.len() % 2 == 0 {
            Some((sorted[mid - 1] + sorted[mid]) / 2.0)
        } else {
            Some(sorted[mid])
        }
    }

    /// `part` ning `total` ga nisbatini foizda qaytaradi.
    ///
    /// # Panics
    ///
    /// `total` nol yoki manfiy bo'lsa panic qiladi.
    fn percent(part: f64, total: f64) -> f64 {
        assert!(total > 0.0, "total musbat bo'lishi kerak: {total}");
        part / total * 100.0
    }

    fn main() {
        println!("{:?}", median(&[3.0, 1.0, 2.0]));
        println!("{:?}", median(&[4.0, 1.0, 3.0, 2.0]));
        println!("{}", percent(1.0, 4.0));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn median_of_odd_count() {
            assert_eq!(median(&[3.0, 1.0, 2.0]), Some(2.0));
        }

        #[test]
        fn median_of_even_count_is_average_of_middle_two() {
            assert_eq!(median(&[4.0, 1.0, 3.0, 2.0]), Some(2.5));
        }

        #[test]
        fn median_of_empty_is_none() {
            assert_eq!(median(&[]), None);
        }

        #[test]
        fn median_of_single_value() {
            assert_eq!(median(&[7.5]), Some(7.5));
        }

        #[test]
        fn percent_of_quarter() {
            assert_eq!(percent(1.0, 4.0), 25.0);
        }

        #[test]
        #[should_panic(expected = "total musbat")]
        fn percent_rejects_zero_total() {
            percent(1.0, 0.0);
        }
    }
  solutionNotes: |
    - Testlar avval yozilgani uchun xato darhol ko'rinadi: `median(&[4.0, 1.0, 3.0, 2.0])` starter kodida `3.0` qaytaradi (`sorted[len / 2]` yuqori o'rtani oladi), test `left: Some(3.0), right: Some(2.5)` bilan yiqiladi.
    - Tuzatish: juft uzunlikda `mid - 1` va `mid` indekslaridagi qiymatlarning o'rtachasi, toq uzunlikda `sorted[mid]`.
    - Bo'sh ro'yxat va bitta element chegaraviy holatlar: ular `if values.is_empty()` va `len % 2` tarmoqlarini qoplaydi.
    - `percent` nolga bo'lishda jimgina `inf` (yoki `NaN`) qaytarardi. `assert!` bilan panic qilish shartnoma buzilishini (chaqiruvchi xatosi) ochiq ko'rsatadi, `# Panics` bo'limi esa buni hujjatlaydi (C-FAILURE).
    - `should_panic(expected = "total musbat")` panic xabarining bir qismini tekshiradi, shuning uchun boshqa sababdan (masalan, indeks) bo'lgan panic testni o'tkazib yubormaydi.
    - Testlar `rustc --test` yoki `cargo test` bilan ishga tushadi; oddiy `rustc` va Playground'da faqat `main` ishlaydi.
  checklist:
    - "`#[cfg(test)] mod tests` va kamida beshta `#[test]` yozilgan"
    - "`median` juft sonli qiymatda ikki o'rtaning o'rtachasini qaytaradi (`2.5`)"
    - "`percent` `total <= 0.0` bo'lsa panic qiladi va `# Panics` bo'limi bor"
    - "`#[should_panic(expected = \"...\")]` testi bor"
    - "Ikkala funksiyada `///` hujjat izohi bor"
---

## Muammo

Kod yozilib, "ishlayapti" deb topshirilishi oson. Bir oydan keyin kimdir funksiyaga tegadi va hech narsa uni to'xtatmaydi: buzilgan xatti-harakat production'da bilinadi. Ikkinchi muammo: kutubxonaning API'si hujjatlanmasa, foydalanuvchi har bir funksiya qanday xato qaytarishini va qachon panic qilishini kod o'qib topishga majbur. Uchinchi: hujjatdagi misol vaqt o'tib eskiradi. Funksiya imzosi o'zgaradi, hujjatdagi kod esa o'zgarmaydi va kompilyatsiya bo'lmay qoladi.

Rust bu uch muammoni bitta vosita zanjirida hal qiladi. Testlar tilning o'zida (`#[test]`) va `cargo test`da. Hujjat `///` izohlaridan `cargo doc` bilan hosil bo'ladi. Eng muhimi, hujjatdagi kod bloklari avtomatik test sifatida kompilyatsiya qilinadi va ishga tushadi (doctest), shuning uchun eskirgan misol CI'da yiqiladi. Node.js'da buning uchun Jest, JSDoc va alohida vositalar kerak; Go'da `go test` va `ExampleXxx` funksiyalari shunga o'xshash (`// Output:` izohi bilan). Bu darsda uchala turni haqiqiy loyihada ko'ramiz: `fuelstat` kutubxonasi (Rust 1.100.1, `cargo test --offline`).

## Asosiy g'oya

### Hujjat izohlari

Hujjat izohi oddiy izohdan farq qiladi: u Markdown sifatida yoziladi va `rustdoc` tomonidan HTML'ga aylanadi. Ikki shakl bor:

- `///` (outer): keyingi elementni (funksiya, struct, enum, maydon) hujjatlaydi.
- `//!` (inner): o'z ichida turgan elementni hujjatlaydi, odatda `lib.rs` boshida crate'ni yoki modul faylining boshida modulni.

Standart bo'limlar sarlavha bilan yoziladi (`# Errors`, `# Panics`, `# Examples`, `# Safety`). API Guidelines (C-FAILURE) funksiya hujjati xato, panic va xavfsizlik holatlarini yozishi kerak deydi; C-EXAMPLE esa har bir elementga misol, C-QUESTION-MARK misollarda `?` ishlatilishi, `unwrap` emas. Kitob ichidagi nomlarga `[`nom`]` shaklidagi intra-doc link bilan havola qilinadi: rustdoc ularni haqiqiy elementga bog'laydi va nom xato yozilsa ogohlantiradi.

Mana butun loyiha. Avval `Cargo.toml`:

```toml
# Cargo.toml
[package]
name = "fuelstat"
version = "0.1.0"
edition = "2024"
```

`src/lib.rs`: crate hujjati, ikki tip, uch funksiya, unit testlar. U uzun, lekin pastda har bir qismi alohida tahlil qilinadi:

```rust
// src/lib.rs
//! `fuelstat`: yoqilg'i datchiklari ko'rsatkichlarini o'qish va hisoblash.
//!
//! Asosiy elementlar: [`Reading`], [`parse_reading`] va [`mean`].
//!
//! # Misol
//!
//! ```
//! use fuelstat::{mean, parse_reading};
//!
//! let reading = parse_reading("17, 42.5")?;
//! assert_eq!(reading.vehicle_id, 17);
//! assert_eq!(mean(&[40.0, 45.0]), Some(42.5));
//! # Ok::<(), fuelstat::ParseError>(())
//! ```

use std::error::Error;
use std::fmt;

/// Yoqilg'i datchigidan bitta o'qish.
#[derive(Debug, PartialEq)]
pub struct Reading {
    /// Mashina raqami.
    pub vehicle_id: u32,
    /// Bakdagi yoqilg'i, litrda.
    pub liters: f64,
}

/// [`parse_reading`] qaytarishi mumkin bo'lgan xato.
#[derive(Debug, PartialEq)]
#[non_exhaustive]
pub enum ParseError {
    /// Satrda vergul yo'q.
    MissingComma,
    /// Mashina raqami butun son emas.
    BadId,
    /// Litr son emas.
    BadLiters,
    /// Litr 0 dan 600 gacha oraliqda emas.
    OutOfRange(f64),
}

impl fmt::Display for ParseError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            ParseError::MissingComma => f.write_str("vergul topilmadi"),
            ParseError::BadId => f.write_str("mashina raqami noto'g'ri"),
            ParseError::BadLiters => f.write_str("litr noto'g'ri"),
            ParseError::OutOfRange(v) => write!(f, "litr oraliqdan tashqarida: {v}"),
        }
    }
}

impl Error for ParseError {}

/// `"mashina_raqami, litr"` ko'rinishidagi satrni o'qiydi.
///
/// # Errors
///
/// - [`ParseError::MissingComma`]: satrda vergul yo'q;
/// - [`ParseError::BadId`] va [`ParseError::BadLiters`]: qiymat son emas;
/// - [`ParseError::OutOfRange`]: litr 0 dan 600 gacha emas.
///
/// # Examples
///
/// ```
/// use fuelstat::{parse_reading, ParseError};
///
/// let reading = parse_reading("17, 42.5")?;
/// assert_eq!(reading.liters, 42.5);
///
/// assert_eq!(parse_reading("17 42.5"), Err(ParseError::MissingComma));
/// # Ok::<(), ParseError>(())
/// ```
pub fn parse_reading(line: &str) -> Result<Reading, ParseError> {
    let (id_text, liters_text) = line.split_once(',').ok_or(ParseError::MissingComma)?;
    let vehicle_id = id_text.trim().parse().map_err(|_| ParseError::BadId)?;
    let liters: f64 = liters_text
        .trim()
        .parse()
        .map_err(|_| ParseError::BadLiters)?;
    check_range(liters)?;
    Ok(Reading { vehicle_id, liters })
}

fn check_range(liters: f64) -> Result<(), ParseError> {
    if (0.0..=600.0).contains(&liters) {
        Ok(())
    } else {
        Err(ParseError::OutOfRange(liters))
    }
}

/// Qiymatlarning o'rtachasi. Bo'sh ro'yxat uchun `None`.
///
/// ```
/// assert_eq!(fuelstat::mean(&[]), None);
/// assert_eq!(fuelstat::mean(&[10.0, 20.0, 30.0]), Some(20.0));
/// ```
pub fn mean(values: &[f64]) -> Option<f64> {
    if values.is_empty() {
        return None;
    }
    Some(values.iter().sum::<f64>() / values.len() as f64)
}

/// Bak to'liqligini foizda qaytaradi.
///
/// # Panics
///
/// `capacity` nol yoki manfiy bo'lsa panic qiladi.
///
/// ```
/// assert_eq!(fuelstat::fill_percent(30.0, 60.0), 50.0);
/// ```
///
/// Noto'g'ri sig'im panic beradi:
///
/// ```should_panic
/// fuelstat::fill_percent(30.0, 0.0);
/// ```
pub fn fill_percent(liters: f64, capacity: f64) -> f64 {
    assert!(capacity > 0.0, "sig'im musbat bo'lishi kerak: {capacity}");
    liters / capacity * 100.0
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_valid_line() {
        let reading = parse_reading("17, 42.5").unwrap();
        assert_eq!(
            reading,
            Reading {
                vehicle_id: 17,
                liters: 42.5
            }
        );
    }

    #[test]
    fn rejects_out_of_range() {
        assert_eq!(parse_reading("1, 900"), Err(ParseError::OutOfRange(900.0)));
    }

    #[test]
    fn check_range_is_inclusive() {
        assert!(check_range(0.0).is_ok());
        assert!(check_range(600.0).is_ok());
        assert!(check_range(600.1).is_err());
    }

    #[test]
    #[should_panic(expected = "sig'im musbat")]
    fn zero_capacity_panics() {
        fill_percent(10.0, 0.0);
    }

    #[test]
    fn question_mark_in_tests() -> Result<(), ParseError> {
        let reading = parse_reading("5, 10")?;
        assert_eq!(reading.vehicle_id, 5);
        Ok(())
    }

    #[test]
    #[ignore = "sekin: haqiqiy datchik kerak"]
    fn live_sensor() {
        panic!("faqat qo'lda ishga tushiriladi");
    }
}
```

### Doctest: hujjatdagi kod test bo'ladi

`///` yoki `//!` ichidagi uch backtick bilan yozilgan blok default'da Rust kodi hisoblanadi va `cargo test` uni kompilyatsiya qilib ishga tushiradi. rustdoc kodni avtomatik tayyorlaydi (rustdoc kitobidagi qoidalar): `extern crate fuelstat;` qo'shiladi va agar `fn main` bo'lmasa, kod `fn main() { ... }` ichiga o'raladi. Test "o'tadi", agar kompilyatsiya bo'lsa va panic qilmasa, shuning uchun natijani `assert_eq!` bilan tekshiring.

Ikki muhim texnika:

- **Yashirin qator.** `# ` bilan boshlangan qator HTML hujjatda ko'rinmaydi, lekin kompilyatsiyada ishtirok etadi. Misolda `?` ishlatish uchun `main` `Result` qaytarishi kerak: shuning uchun oxirgi qator `# Ok::<(), ParseError>(())` yashirin (C-QUESTION-MARK talabi shu usulni beradi). O'quvchi toza misol ko'radi, test esa to'liq.
- **Blok atributlari.** Uch backtick'dan keyin: `should_panic` (panic kutiladi, yuqoridagi `fill_percent` misolida), `no_run` (kompilyatsiya qilinadi, ishga tushmaydi: tarmoq yoki fayl kerak bo'lganda), `compile_fail` (kompilyatsiya bo'lmasligi kerak: "bu xato" misollari uchun) va `ignore` (o'tkazib yuboriladi: oxirgi chora).

Doctest faqat library target'ning hujjatlari uchun ishlaydi (Cargo kitobi). Binary crate'dagi `///` ichidagi kod sinalmaydi. Shuning uchun sinalishi kerak mantiqni `src/lib.rs`ga chiqarib, `main.rs`ni yupqa qoldirish odatiy usul.

### Unit testlar

Unit test sinalayotgan kod bilan bir faylda, `#[cfg(test)] mod tests` ichida yashaydi. `#[cfg(test)]` modulni faqat `cargo test` build'iga qo'shadi, oddiy build'da u yo'q. Bola modul bo'lgani uchun u ota modulning private elementlarini ko'radi (35-dars): yuqoridagi `check_range_is_inclusive` private `check_range`ni to'g'ridan-to'g'ri sinaydi. Test funksiyasi `#[test]` bilan belgilanadi va panic qilmasa o'tadi. Yordamchi makroslar:

- `assert!(shart)` va `assert!(shart, "xabar {x}")`: shart yolg'on bo'lsa panic.
- `assert_eq!(chap, o'ng)` va `assert_ne!`: ikkala qiymatni solishtiradi va yiqilganda ikkalasini ham chiqaradi (`Debug` va `PartialEq` kerak).
- `#[should_panic]` va `#[should_panic(expected = "matn")]`: panic kutiladi; `expected` xabarda shu qism bo'lishini talab qiladi, noto'g'ri sababdan o'tib ketmasligi uchun.
- Testning o'zi `Result<(), E>` qaytarishi mumkin (`question_mark_in_tests`): shunda ichida `?` ishlatiladi, `Err` bo'lsa test yiqiladi.
- `#[ignore = "sabab"]`: odatda o'tkazib yuboriladi, `-- --ignored` bilan ishga tushadi.

### Integration testlar

`tests/` papkasidagi har bir `.rs` fayl alohida crate sifatida kompilyatsiya qilinadi va kutubxonaga tashqaridan, faqat public API orqali murojaat qiladi. Bu "foydalanuvchi qanday ko'radi" ni sinaydi. Umumiy yordamchi kod `tests/common/mod.rs`ga qo'yiladi (kitobdagi usul): `tests/common.rs` esa o'zi test fayli bo'lib, chiqishda "running 0 tests" bo'limini hosil qilardi.

```rust
// tests/common/mod.rs
pub fn sample_lines() -> Vec<&'static str> {
    vec!["1, 40", "2, 45.5", "3, 31"]
}
```

```rust
// tests/pipeline.rs
mod common;

use fuelstat::{mean, parse_reading};

#[test]
fn average_of_parsed_lines() {
    let liters: Vec<f64> = common::sample_lines()
        .iter()
        .map(|line| parse_reading(line).unwrap().liters)
        .collect();
    let average = mean(&liters).unwrap();
    assert!((average - 38.833).abs() < 0.001, "o'rtacha: {average}");
}

#[test]
fn bad_line_is_reported() {
    let err = parse_reading("1; 40").unwrap_err();
    assert_eq!(err.to_string(), "vergul topilmadi");
}
```

Binary crate'ni integration testdan import qilib bo'lmaydi, bu yana mantiqni library'ga chiqarish uchun sabab.

## Chuqurroq: cargo test chiqishini o'qish

Hammasini ishga tushiramiz. Yo'llar qisqartirilgan (`...`), qolgani haqiqiy chiqish:

```text
$ cargo test
   Compiling fuelstat v0.1.0 (/tmp/l38/fuelstat)
    Finished `test` profile [unoptimized + debuginfo] target(s) in 0.33s
     Running unittests src/lib.rs (...)

running 6 tests
test tests::live_sensor ... ignored, sekin: haqiqiy datchik kerak
test tests::check_range_is_inclusive ... ok
test tests::question_mark_in_tests ... ok
test tests::parses_valid_line ... ok
test tests::rejects_out_of_range ... ok
test tests::zero_capacity_panics - should panic ... ok

test result: ok. 5 passed; 0 failed; 1 ignored; 0 measured; 0 filtered out; finished in 0.00s

     Running tests/pipeline.rs (...)

running 2 tests
test average_of_parsed_lines ... ok
test bad_line_is_reported ... ok

test result: ok. 2 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s

   Doc-tests fuelstat

running 5 tests
test src/lib.rs - mean (line 96) ... ok
test src/lib.rs - (line 8) ... ok
test src/lib.rs - fill_percent (line 119) - should panic ... ok
test src/lib.rs - fill_percent (line 113) ... ok
test src/lib.rs - parse_reading (line 66) ... ok

test result: ok. 5 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.15s
```

Uch guruh ketma-ket: unit (`unittests src/lib.rs`), integration (`tests/pipeline.rs`) va doctest'lar (`Doc-tests fuelstat`). Doctest nomi fayl va element ichidagi qator raqamini ko'rsatadi: `src/lib.rs - mean (line 96)`, `(line 8)` esa crate hujjati (`//!`) misoli. Testlar parallel thread'larda ishlaydi, shuning uchun ularning tartibi har safar farq qilishi mumkin. Bu muhim qoida: testlar bir-biriga bog'liq bo'lmasligi va umumiy holatni (fayl, global o'zgaruvchi) bo'lishmasligi kerak.

Bu loyihada bir-biriga kirishmagan testlar ko'p, lekin yiqilgan test qanday ko'rinadi? `check_range_is_inclusive`ga ataylab noto'g'ri tekshiruv (`assert_eq!(mean(&[1.0, 2.0]), Some(2.0))`) qo'shsak:

```text
test tests::check_range_is_inclusive ... FAILED

failures:

---- tests::check_range_is_inclusive stdout ----

thread 'tests::check_range_is_inclusive' (13479) panicked at src/lib.rs:153:9:
assertion `left == right` failed
  left: Some(1.5)
 right: Some(2.0)
note: run with `RUST_BACKTRACE=1` environment variable to display a backtrace


failures:
    tests::check_range_is_inclusive

test result: FAILED. 4 passed; 1 failed; 1 ignored; 0 measured; 0 filtered out; finished in 0.00s

error: test failed, to rerun pass `--lib`
```

Chiqishni o'qing: test nomi, panic joyi (`src/lib.rs:153:9`), `left` (haqiqiy natija, `1.5`) va `right` (kutilgan, `2.0`). Kitob konventsiyasi: `assert_eq!(haqiqiy, kutilgan)`, shu tartibda `left` doim haqiqiy bo'ladi. Oxirgi qator qaytadan ishga tushirish bayrog'ini beradi (`--lib`). Harness yiqilgan testning stdout'ini ushlab, faqat yiqilganda ko'rsatadi: muvaffaqiyatli testlardagi `println!` ko'rinmaydi, ko'rish uchun `cargo test -- --nocapture`.

Doctest yiqilganda shunga o'xshash. `mean` hujjatidagi misolni `assert_eq!(fuelstat::mean(&[]), Some(0.0))` ga o'zgartirsak:

```text
---- src/lib.rs - mean (line 96) stdout ----
Test executable failed (exit status: 101).

stderr:

thread 'main' (14038) panicked at /tmp/rustdoctestIWXhVC/doctest_bundle_2024.rs:35:1:
assertion `left == right` failed
  left: None
 right: Some(0.0)
```

Hujjat endi kod bilan zid bo'lib qolmaydi: misol eskirsa CI yiqiladi. Doctest'ning panic joyi vaqtinchalik fayl yo'lini ko'rsatadi, shuning uchun qidirish nomi bo'yicha (`mean (line 96)`).

Hujjat o'zi ham tekshiriladi. Intra-doc link'da nom xato yozilsa (`parse_readng`), `cargo doc` ogohlantiradi va yaqin nomni taklif qiladi:

```text
warning: unresolved link to `parse_readng`
 --> src/lib.rs:4:39
  |
4 | //! Asosiy elementlar: [`Reading`], [`parse_readng`] va [`mean`].
  |                                       ^^^^^^^^^^^^ no item named `parse_readng` in scope
  |
  = note: `#[warn(rustdoc::broken_intra_doc_links)]` on by default
help: there's a similarly named item `parse_reading`
```

Foydali buyruqlar (hammasi lokal tekshirilgan):

- `cargo test parses`: nomida `parses` bor testlarni ishga tushiradi (unit: 1 ta, qolganlari `filtered out`).
- `cargo test --lib`, `cargo test --doc`, `cargo test --test pipeline`: faqat bitta guruh yoki fayl.
- `cargo test -- --ignored`: `#[ignore]` testlarni ishga tushiradi (bizda `live_sensor` panic qiladi, chunki u shunday yozilgan).
- `cargo test -- --nocapture` va `--test-threads=1`: chiqishni ko'rsatish va ketma-ket ishlash.
- `cargo doc --no-deps --open`: hujjatni HTML'ga aylantirib ochadi.

## Misol: bitta fayl, unit testlar

Library yozmasdan ham testlarni ko'rish mumkin: `rustc --test` yoki `cargo test` faylni test harness sifatida kompilyatsiya qiladi. Quyidagi dastur ikkita funksiya, hujjat izohi va unit testlardan iborat. `fn main` oddiy ishga tushirishda (va Playground'da) ishlaydi, testlar esa faqat test rejimida:

```rust run
/// Yoqilg'i sarfini 100 km uchun litrda hisoblaydi.
///
/// # Panics
///
/// `distance_km` nol yoki manfiy bo'lsa panic qiladi.
pub fn consumption_per_100km(liters: f64, distance_km: f64) -> f64 {
    assert!(
        distance_km > 0.0,
        "masofa musbat bo'lishi kerak: {distance_km}"
    );
    liters / distance_km * 100.0
}

/// Sarfni so'z bilan baholaydi.
pub fn classify(consumption: f64) -> &'static str {
    if consumption < 8.0 {
        "tejamkor"
    } else if consumption <= 12.0 {
        "o'rtacha"
    } else {
        "yuqori"
    }
}

fn main() {
    for (liters, km) in [(30.0, 500.0), (52.0, 480.0), (90.0, 600.0), (10.0, 0.0)] {
        if km > 0.0 {
            let value = consumption_per_100km(liters, km);
            println!("{value:.1} l/100km: {}", classify(value));
        } else {
            println!("{liters} l, {km} km: masofa noldan katta bo'lishi kerak");
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn computes_per_100km() {
        assert_eq!(consumption_per_100km(30.0, 500.0), 6.0);
    }

    #[test]
    fn classifies_boundaries() {
        assert_eq!(classify(7.99), "tejamkor");
        assert_eq!(classify(8.0), "o'rtacha");
        assert_eq!(classify(12.0), "o'rtacha");
        assert_eq!(classify(12.01), "yuqori");
    }

    #[test]
    #[should_panic(expected = "masofa musbat")]
    fn zero_distance_panics() {
        consumption_per_100km(10.0, 0.0);
    }
}
```

```text
6.0 l/100km: tejamkor
10.8 l/100km: o'rtacha
15.0 l/100km: yuqori
10 l, 0 km: masofa noldan katta bo'lishi kerak
```

`rustc --test` bilan kompilyatsiya qilib ishga tushirsak, testlar ishlaydi (lokal tekshirilgan):

```text
running 3 tests
test tests::computes_per_100km ... ok
test tests::classifies_boundaries ... ok
test tests::zero_distance_panics - should panic ... ok

test result: ok. 3 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s
```

`classifies_boundaries` chegaraviy qiymatlarni (7.99, 8.0, 12.0, 12.01) sinaydi: xatolar aynan chegarada (`<` yoki `<=`) bo'ladi. `zero_distance_panics` shartnomani (nol masofa taqiqlangan) tekshiradi va `# Panics` hujjatiga mos. Testni kodning o'zidan keyin emas, undan oldin yozish (xato yo'qligini ko'rish uchun) ham mumkin: bu yerda mashq aynan shuni so'raydi.

## Qachon qo'llamaslik kerak

- **Har bir funksiyaga doctest.** Doctest oddiy unit testdan ancha sekin: u hujjatdagi kod bloklarini alohida kompilyatsiya birligi sifatida quradi (2024 edition'da rustdoc mos bloklarni birlashtirib tezlatadi, lekin farq saqlanib qoladi), shuning uchun ko'p bo'lsa `cargo test` sekinlashadi. Doctest foydalanuvchiga qanday ishlatishni ko'rsatadi, to'liq xatti-harakatni sinash uchun unit test yoziladi.
- **Private ichki tafsilotni integration testda sinash.** U public API'ni qotirib qo'yadi va ichki o'zgarishda testlar buziladi. Ichki mantiq unit testda, xatti-harakat integration testda.
- **Testlarga umumiy holat.** Parallel ishlagani uchun fayl yoki global o'zgaruvchini bo'lishuvchi testlar tasodifiy yiqiladi (flaky). Har bir test o'z ma'lumotini (vaqtinchalik papka, alohida baza) oladi.
- **`#[ignore]` va `ignore` doctest'ni odatiy qilish.** Ularni ishga tushirmasangiz, eskirib qoladi. `no_run` yaxshiroq: kamida kompilyatsiya qilinadi.
- **`expected`siz `should_panic`.** Har qanday panic testni o'tkazadi, shu jumladan sinalmayotgan joydagi indeks xatosi. Doim `expected` yozing, yoki xato qiymat qaytaradigan API'ni `assert!(result.is_err())` bilan sinang.
- **Testlar sonini foizga tenglash.** Qamrov (coverage) tuzatish kerak joyni ko'rsatadi, sifat kafolati emas. Chegaraviy holatlar (bo'sh, bitta element, chegara qiymati) ko'p qamrovdan foydaliroq.
- **Tashqi tizimga (baza, tarmoq) tayanuvchi testlarni unit sifatida.** Ular sekin va beqaror. Bunday testlar uchun backend darslaridagi yondashuv (83-dars): test baza va fake'lar.

## Boshqa tillar bilan: Go va Node.js

Go'da `go test` va `_test.go` fayllari bor, Rust'da `#[test]` kod yonida yoki `tests/` ichida. Go'ning `ExampleXxx` funksiyalari (`// Output:` izohi bilan) doctest'ga eng yaqin g'oya: ular ham ishlaydi va hujjatda ko'rinadi. Farq: Rust'da misol hujjat izohining o'zida yoziladi, Go'da alohida funksiya sifatida. Go'da table-driven testlar odatiy, Rust'da ham sikl bilan yozish mumkin, lekin yiqilganda qaysi qator xato ekani panic xabaridan aniq bo'lishi uchun xabarni (`assert_eq!(a, b, "kirish: {input}")`) yozing.

Node.js'da Jest/Vitest alohida o'rnatiladi va hujjat (JSDoc) bilan test bog'liq emas: JSDoc'dagi misol eskirsa, hech kim bilmaydi. Rust'da hamma narsa `cargo` ichida va hujjat misollari majburiy tekshiriladi. Jest'ning `toThrow` Rust'dagi `should_panic`ga, snapshot testlar esa uchinchi tomon kutubxonalariga mos keladi (std'da yo'q).

## Xulosa

- `///` keyingi elementni, `//!` qamrab turgan elementni (crate yoki modul) hujjatlaydi. Standart bo'limlar: `# Errors`, `# Panics`, `# Examples`, `# Safety`.
- Hujjatdagi kod bloklari doctest sifatida kompilyatsiya qilinadi va ishga tushadi (`main` ga o'raladi). `# ` qatorlar yashirin bo'ladi, `?` uchun oxirgi `# Ok::<(), E>(())` ishlatiladi; `should_panic`, `no_run`, `compile_fail` atributlari bor.
- Doctest faqat library target uchun ishlaydi: sinalishi kerak mantiq `lib.rs`da bo'lsin.
- Unit test `#[cfg(test)] mod tests` ichida yashaydi va ota modulning private elementlarini ko'radi. Integration test `tests/*.rs` alohida crate bo'lib, faqat public API'ni ko'radi; umumiy kod `tests/common/mod.rs`da.
- `assert_eq!(haqiqiy, kutilgan)` yiqilganda `left`/`right` ni beradi; `#[should_panic(expected = "...")]` xabarni ham tekshiradi; test `Result` qaytarsa `?` ishlatsa bo'ladi.
- `cargo test` uch guruhni ishga tushiradi, testlar parallel (bir-biriga bog'liq bo'lmasin); `cargo test nom`, `--lib`, `--doc`, `--ignored`, `-- --nocapture` bilan boshqariladi.
