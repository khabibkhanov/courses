---
n: 88
slug: clippy-ci
title: "Sifat: clippy, rustfmt, cargo-deny va CI"
summary: "Code review'dan mayda gaplarni mashinaga o'tkazish: rustfmt bilan format, clippy lint guruhlari va [lints] jadvali, #[expect], build.warnings bilan CI'da ogohlantirishni xatoga aylantirish, cargo-deny bilan advisory, litsenziya, dublikat va manba tekshiruvi va hammasini bitta CI pipeline'ga yig'ish."
duration: 40
sources:
  - id: clippy
    note: "Usage va Lints bo'limlari: lint guruhlari va default darajalari (correctness - deny; suspicious, complexity, perf, style - warn; pedantic, restriction, nursery, cargo - allow), -D warnings va CARGO_BUILD_WARNINGS=deny, cargo clippy --fix; Configuration: clippy.toml, msrv, Cargo.toml [lints.clippy]"
  - id: cargo-deny
    note: "README va cargo-deny kitobi (docs/src): check turlari (advisories, licenses, bans, sources), deny.toml qidiruv yo'llari, [advisories], [licenses], [bans], [sources] kalitlari. Lokal ishga tushirilmagan"
  - id: rustfmt
    note: "rustfmt repozitoriysi va Edition Guide (rust-2024, Rustfmt: style edition): 2024 edition'da style edition default'da edition bilan bir xil"
quiz:
  - q: "Quyidagi guruhlardan qaysi biri default'da xato (deny) beradi va kompilyatsiyani to'xtatadi?"
    options:
      - "`clippy::style`: idiomatik bo'lmagan yozuv xato sanaladi"
      - "`clippy::pedantic`: eng qattiqqo'l guruh, shuning uchun u deny holatida"
      - "`clippy::correctness`: aniq noto'g'ri yoki ma'nosiz kodni ushlaydi"
      - "`clippy::perf`: tezlikka zarar yetkazadigan kod default'da to'xtatiladi"
    answer: 2
    explain: "Clippy hujjatiga ko'ra correctness yagona deny-by-default guruh. style, complexity, perf, suspicious default'da warn; pedantic, restriction, nursery va cargo esa default'da o'chiq (allow)."
  - q: "`Cargo.toml`da `pedantic = \"warn\"` va `cast_precision_loss = \"allow\"` bir xil priority bilan yozilgan. Nima bo'ladi?"
    options:
      - "`cast_precision_loss` o'chadi: jadvalda pastroq yozilgan sozlama har doim ustun keladi"
      - "`lint_groups_priority` xatosi chiqadi: guruhga `priority = -1` qo'yish kerak"
      - "Muammo yo'q: Cargo alohida lint'ni guruhdan aniqroq deb bilib, o'zi ustun qo'yadi"
      - "Cargo jadvalda birinchi yozilgan sozlamani oladi, keyingi `allow` esa e'tiborsiz qoladi"
    answer: 1
    explain: "Cargo jadvaldagi tartibni hisobga olmaydi (haqiqiy chiqish: 'the order of the lints in the table is ignored by Cargo'). Ikkalasi bir xil priority'da bo'lgani uchun clippy `lint_groups_priority` xatosini beradi. Guruhni `{ level = \"warn\", priority = -1 }` qilsangiz, alohida lint guruhdan ustun bo'ladi."
  - q: "`#[allow(clippy::cast_precision_loss)]` o'rniga `#[expect(clippy::cast_precision_loss, reason = \"...\")]` yozish nimasi bilan yaxshi?"
    options:
      - "Lint ishlamay qolsa `expect` ogohlantiradi, shunda eskirgan istisno kodda qolmaydi"
      - "`expect` lint'ni butun crate'da o'chiradi, `allow` esa faqat yozilgan item'da"
      - "`expect` faqat clippy lint'lariga ishlaydi, `allow` esa rustc lint'lariga ham"
      - "`expect` bostirilgan lint'ni release build'da xatoga aylantirib, majburan tuzattiradi"
    answer: 0
    explain: "`#[expect]` Rust 1.81 dan barqaror (RFC 2383): lint kutilganidek ishga tushsa, jim; ishga tushmasa, `unfulfilled_lint_expectations` ogohlantirishi. Biz tajribada `expect`ni olib tashlab, lint ishga tushishini ko'rdik: kutilma bajariladi. `reason` esa review'ga sabab ko'rsatadi."
  - q: "CI'da clippy ogohlantirishlarini xatoga aylantirishning zamonaviy usuli qaysi va nima uchun `cargo clippy -- -D warnings` dan afzal?"
    options:
      - "CI'da har PR uchun `cargo clippy --fix`: ogohlantirishlar kodda o'zi tuzatiladi"
      - "`RUSTFLAGS=-Awarnings`: u ham build keshini saqlab, ogohlantirishlarni xato qiladi"
      - "`cargo clippy --release`: release rejimida ogohlantirishlar avtomatik xato bo'ladi"
      - "`CARGO_BUILD_WARNINGS=deny`: `-D warnings` dan farqli, u build keshini bekor qilmaydi"
    answer: 3
    explain: "Rust 1.97 release notes: `build.warnings` barqarorlashdi va CI'da `-Dwarnings` o'rnini bosadi; clippy hujjatiga ko'ra `-D warnings` build keshini bekor qiladi. Chiqishda 'error: warnings are denied by `build.warnings` configuration' ko'rinadi va exit code 101 qaytadi (biz tekshirdik). `--fix` CI'da kodni jimgina o'zgartiradi, `-Awarnings` esa muammoni yashiradi."
  - q: "PR yangi dependency qo'shdi: shaxsiy GitHub fork'dan git dependency. Qaysi cargo-deny tekshiruvi buni ushlaydi?"
    options:
      - "`advisories`: RustSec'da yo'q har qanday fork zaif sanaladi"
      - "`sources`: registry va git manbalarni nazorat qiladi (`unknown-git`)"
      - "`licenses`: git dependency'ni registry litsenziyasi yo'qligi uchun rad etadi"
      - "`bans`: fork'ni crates.io nusxasining avtomatik taqiqlangan dublikati deydi"
    answer: 1
    explain: "sources tekshiruvi crate qayerdan kelayotganini nazorat qiladi: `unknown-registry` va `unknown-git` (default `warn`, CI uchun `deny`), `allow-git` ro'yxati. advisories ma'lum zaifliklar uchun, licenses ruxsat etilgan SPDX litsenziyalar uchun, bans esa taqiqlangan crate'lar va dublikat versiyalar uchun."
  - q: "Loyiha edition 2024. `rustfmt` bilan formatlash qaysi style edition'da ishlaydi?"
    options:
      - "2015 style edition'da: rustfmt orqaga moslik uchun har doim eski uslubni saqlab qoladi"
      - "Hech qaysida: `rustfmt.toml` da `style_edition` yozilmasa, rustfmt xato chiqaradi"
      - "Default'da Rust edition bilan bir xil (2024), `style_edition` uni o'zgartiradi"
      - "2024 uslubi faqat nightly rustfmt'da bor, stable versiya esa 2021 uslubida formatlaydi"
    answer: 2
    explain: "Edition Guide (2024): rustfmt default'da parsing edition bilan bir xil Style Edition'ni ishlatadi, uni alohida sozlash mumkin. Eski edition'da qolgan loyiha eski uslubda formatlanadi, shuning uchun edition ko'tarilganda formatlash farqlari paydo bo'lishi mumkin."
task:
  title: "clippy ogohlantirishlarini xatti-harakatni o'zgartirmay tuzating"
  prompt: |
    Quyidagi kod kompilyatsiya bo'ladi va testlari o'tadi, lekin `cargo clippy` (default guruhlar) yettita ogohlantirish beradi: `needless_return`, `ptr_arg`, `needless_range_loop`, `clone_on_copy`, `len_zero`, `needless_bool` va `bool_comparison`.

    Har birini clippy tavsiya qilgan idiomatik shaklga o'tkazing. Testlar o'zgarmasin va o'tishda davom etsin; `#[allow]` qo'shmang. Tekshiruv: `clippy-driver -D warnings` (yoki `cargo clippy -- -D warnings`) xatosiz tugashi kerak.
  lang: rust
  starter: |
    #[derive(Debug, Clone, Copy, PartialEq)]
    pub struct Reading {
        pub device: u16,
        pub fuel: f32,
    }

    pub fn total_fuel(readings: &Vec<Reading>) -> f32 {
        let mut sum = 0.0;
        for i in 0..readings.len() {
            sum += readings[i].fuel;
        }
        return sum;
    }

    pub fn first_low(readings: &[Reading], limit: f32) -> Option<Reading> {
        for r in readings {
            if r.fuel < limit {
                return Some(r.clone());
            }
        }
        None
    }

    pub fn is_empty_report(readings: &[Reading]) -> bool {
        readings.len() == 0
    }

    pub fn has_device(readings: &[Reading], device: u16) -> bool {
        if readings.iter().any(|r| r.device == device) == true {
            true
        } else {
            false
        }
    }

    fn main() {
        let data = vec![
            Reading {
                device: 1,
                fuel: 40.0,
            },
            Reading {
                device: 2,
                fuel: 8.5,
            },
        ];
        println!("{}", total_fuel(&data));
        println!("{:?}", first_low(&data, 10.0));
        println!("{}", is_empty_report(&data));
        println!("{}", has_device(&data, 2));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        fn data() -> Vec<Reading> {
            vec![
                Reading {
                    device: 1,
                    fuel: 40.0,
                },
                Reading {
                    device: 2,
                    fuel: 8.5,
                },
            ]
        }

        #[test]
        fn total() {
            assert_eq!(total_fuel(&data()), 48.5);
            assert_eq!(total_fuel(&Vec::new()), 0.0);
        }

        #[test]
        fn low() {
            assert_eq!(first_low(&data(), 10.0).map(|r| r.device), Some(2));
            assert_eq!(first_low(&data(), 1.0), None);
        }

        #[test]
        fn empty_and_device() {
            assert!(!is_empty_report(&data()));
            assert!(is_empty_report(&[]));
            assert!(has_device(&data(), 1));
            assert!(!has_device(&data(), 9));
        }
    }
  solution: |
    #[derive(Debug, Clone, Copy, PartialEq)]
    pub struct Reading {
        pub device: u16,
        pub fuel: f32,
    }

    pub fn total_fuel(readings: &[Reading]) -> f32 {
        readings.iter().map(|r| r.fuel).sum()
    }

    pub fn first_low(readings: &[Reading], limit: f32) -> Option<Reading> {
        readings.iter().find(|r| r.fuel < limit).copied()
    }

    pub fn is_empty_report(readings: &[Reading]) -> bool {
        readings.is_empty()
    }

    pub fn has_device(readings: &[Reading], device: u16) -> bool {
        readings.iter().any(|r| r.device == device)
    }

    fn main() {
        let data = vec![
            Reading {
                device: 1,
                fuel: 40.0,
            },
            Reading {
                device: 2,
                fuel: 8.5,
            },
        ];
        println!("{}", total_fuel(&data));
        println!("{:?}", first_low(&data, 10.0));
        println!("{}", is_empty_report(&data));
        println!("{}", has_device(&data, 2));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        fn data() -> Vec<Reading> {
            vec![
                Reading {
                    device: 1,
                    fuel: 40.0,
                },
                Reading {
                    device: 2,
                    fuel: 8.5,
                },
            ]
        }

        #[test]
        fn total() {
            assert_eq!(total_fuel(&data()), 48.5);
            assert_eq!(total_fuel(&Vec::new()), 0.0);
        }

        #[test]
        fn low() {
            assert_eq!(first_low(&data(), 10.0).map(|r| r.device), Some(2));
            assert_eq!(first_low(&data(), 1.0), None);
        }

        #[test]
        fn empty_and_device() {
            assert!(!is_empty_report(&data()));
            assert!(is_empty_report(&[]));
            assert!(has_device(&data(), 1));
            assert!(!has_device(&data(), 9));
        }
    }
  solutionNotes: |
    - `&Vec<Reading>` parametri `&[Reading]` ga almashtirildi (`ptr_arg`): funksiya Vec'ning faqat o'qish qismini ishlatadi, slice esa `Vec`, massiv va boshqa slice'larni qabul qiladi. Test `total_fuel(&Vec::new())` hamon kompilyatsiya bo'ladi (deref coercion).
    - Indeksli sikl o'rniga iterator (`needless_range_loop`), `return sum;` o'rniga oxirgi ifoda (`needless_return`).
    - `Reading` `Copy`, shuning uchun `.clone()` ortiqcha (`clone_on_copy`): `find(...).copied()` qiymatni nusxalaydi va `Option<Reading>` beradi.
    - `len() == 0` o'rniga `is_empty()` (`len_zero`); `if cond == true { true } else { false }` o'rniga bevosita `cond` (`bool_comparison`, `needless_bool`).
    - Tavsiya: bunday mexanik tuzatishlarning ko'pini `cargo clippy --fix` o'zi qila oladi, lekin natijani har doim ko'zdan kechiring va testlarni ishga tushiring.
  checklist:
    - "`cargo clippy -- -D warnings` (default guruhlar) xatosiz tugaydi"
    - "Testlar o'zgarmagan va o'tadi"
    - "`#[allow]` ishlatilmagan"
    - "`total_fuel` parametri slice (`&[Reading]`), indeksli sikl yo'q"
    - "`first_low` `clone()` o'rniga `copied()` ishlatadi"
---

## Muammo

Jamoa kattalashgan sari code review'ning yarmi mayda gaplarga ketadi: "bu yerda `&Vec` emas, `&[T]`", "chekinish noto'g'ri", "`unwrap()` qoldirmanglar". Bunday izohlar kerak, lekin ularni odam aytmasligi kerak: mashina bir xil, charchamasdan va hamma PR'da aytadi. Ikkinchi muammo tashqi dunyodan keladi. Bugun yaxshi ishlayotgan dependency ertaga RustSec bazasida zaiflik sifatida paydo bo'ladi, boshqa dependency litsenziyasini o'zgartiradi, uchinchisi `tokio`ning ikkinchi versiyasini olib kiradi va binary hajmi ikki baravar oshadi. Buni faqat "kimdir esda tutadi" deb ishonib bo'lmaydi.

Bu darsda to'rtta vosita bitta CI pipeline'ga yig'iladi: `rustfmt` (format), `clippy` (kod sifati), `cargo-deny` (dependency'lar), `cargo test` (to'g'rilik). 90-dars yakuniy loyihasi shu pipeline bilan tekshiriladi.

## Asosiy g'oya

### rustfmt: format haqidagi bahsni tugatish

`cargo fmt` kodni Rust Style Guide bo'yicha qayta formatlaydi, `cargo fmt --check` esa hech narsani o'zgartirmaydi, farq bo'lsa nolga teng bo'lmagan exit code bilan tugaydi: aynan CI uchun. Konfiguratsiya `rustfmt.toml` (yoki `.rustfmt.toml`) faylida; ko'p loyihalar uni umuman yozmaydi, chunki default'ning o'zi hamma uchun bir xil, va bu maqsadning o'zi. Edition 2024'da rustfmt default'da parsing edition bilan bir xil Style Edition'ni ishlatadi (Edition Guide), shuning uchun eski loyiha edition'ni ko'targanda formatlash biroz o'zgarishi mumkin: bu alohida commit bo'lishi kerak. Bir narsani bilib qo'ying: struct literal kabi qisqa ifodani bitta qatorga yig'ish yoki ko'p qatorga ochish `use_small_heuristics` bilan boshqariladi; biz bu darsda kuzatdik: `Point { lat: 41.3, lon: 69.2 }` default'da ko'p qatorga ochildi. Shu sababli kod namunalarini `rustfmt --check` bilan tekshirish kerak, qo'lda "chiroyli" yozish bilan emas.

### clippy: guruhlar va darajalar

Clippy yuzlab lint'ni guruhlarga ajratadi. Hujjat bo'yicha:

- **correctness**: aniq noto'g'ri yoki ma'nosiz kod. Yagona deny-by-default guruh, false positive'lar deyarli yo'q.
- **suspicious, complexity, perf, style**: default'da warn. Suspicious "ehtimol xato", complexity "soddalashtirish mumkin", perf "kompilyator o'zi optimallashtirmaydigan sekin shakl", style esa idiomatik yozuv (eng "didli" guruh).
- **pedantic, restriction, nursery, cargo**: default'da o'chiq. Pedantic qattiqqo'l, ba'zan atayin false positive beradi; restriction tilning ma'lum qismlarini taqiqlaydi (hujjat butun guruhni yoqmaslikni, kerakli lint'larni tanlab olishni tavsiya qiladi: masalan, `unwrap_used`); nursery hali xatolari bor lint'lar; cargo esa `Cargo.toml` uchun.

Haqiqiy chiqish. Quyidagi kod kompilyatsiya bo'ladi va ishlaydi:

```rust
#[derive(Clone, Copy)]
struct Point {
    lat: f64,
    lon: f64,
}

fn total_fuel(readings: &Vec<f32>) -> f32 {
    let mut sum = 0.0;
    for i in 0..readings.len() {
        sum += readings[i];
    }
    sum
}

fn parse_fuel(s: &str) -> f32 {
    s.trim().parse().unwrap()
}

fn main() {
    let p = Point {
        lat: 41.3,
        lon: 69.2,
    };
    let q = p.clone();
    let fuel = vec![1.0, 2.5];
    println!("{} {}", total_fuel(&fuel), parse_fuel("3.5"));
    println!("{}", q.lat + q.lon);
}
```

Loyihaning `Cargo.toml`ida `[lints.clippy]` jadvali bor: `all = { level = "warn", priority = -1 }` va `unwrap_used = "warn"` (jadval haqida pastda). Shu sharoitda `cargo clippy` (Rust 1.100.1) to'rtta ogohlantirish beradi (chiqish qisqartirilgan, xato kodlari va asosiy qatorlar o'zgartirilmagan). Jadvalsiz, default'da `cargo clippy` uchtasini ko'rsatadi: `unwrap_used` restriction guruhida, shuning uchun default'da o'chiq, va `note` qatorlari `#[warn(clippy::ptr_arg)]` on by default ko'rinishida chiqadi.

```text
warning: writing `&Vec` instead of `&[_]` involves a new object where a slice will do
 --> src/main.rs:7:25
7 | fn total_fuel(readings: &Vec<f32>) -> f32 {
  = note: `-W clippy::ptr-arg` implied by `-W clippy::all`
help: change this to
7 + fn total_fuel(readings: &[f32]) -> f32 {

warning: the loop variable `i` is only used to index `readings`
 9 |     for i in 0..readings.len() {
  = note: `-W clippy::needless-range-loop` implied by `-W clippy::all`
help: consider using an iterator
 9 +     for <item> in &readings {

warning: used `unwrap()` on a `Result` value
16 |     s.trim().parse().unwrap()
  = note: if this value is an `Err`, it will panic

warning: using `clone` on type `Point` which implements the `Copy` trait
24 |     let q = p.clone();
  = note: `-W clippy::clone-on-copy` implied by `-W clippy::all`
```

Har ogohlantirishda uchta narsa bor: nima uchun (xabar), qayerda (qator) va qanday tuzatish (`help`). Oxirgi qatorda `cargo clippy --fix` bilan avtomatik tuzatiladiganlari soni ham yoziladi (bizda 1 ta: `clone` ni olib tashlash). Nozik joy: `for <item> in &readings` tavsiyasi shablon; `readings` allaqachon reference bo'lgani uchun to'g'ri shakl `for item in readings` (ya'ni, tavsiyani o'ylamasdan ko'chirmang).

### Cargo.toml dagi [lints] jadvali

Lint darajalarini `#![warn(...)]` bilan har faylga yozish o'rniga `Cargo.toml`da bir joyda berish mumkin (Rust 1.74 dan, `[lints]` jadvali). Workspace'da `[workspace.lints]` va a'zo crate'da `lints.workspace = true` (MSRV 1.74) bilan meros olinadi.

```toml
[package]
name = "ingest"
version = "0.1.0"
edition = "2024"
rust-version = "1.100"

[lints.rust]
unsafe_code = "forbid"

[lints.clippy]
all = { level = "warn", priority = -1 }
pedantic = { level = "warn", priority = -1 }
unwrap_used = "warn"
dbg_macro = "deny"
module_name_repetitions = "allow"
```

`priority = -1` kerak: Cargo jadvaldagi tartibni hisobga olmaydi, shuning uchun guruh va alohida lint bir xil priority'da (0) bo'lsa, qaysi biri ustun ekani noaniq. Clippy buni o'zi tekshiradi. `pedantic = "warn"` va `cast_precision_loss = "allow"` yozilsa, haqiqiy xato chiqadi:

```text
error: lint group `pedantic` has the same priority (0) as a lint
  = note: the order of the lints in the table is ignored by Cargo
  = note: `#[deny(clippy::lint_groups_priority)]` on by default
help: to have lints override the group, set `pedantic` to a lower priority
7 + pedantic = { level = "warn", priority = -1 }
```

Pedantic'ni butunlay yoqish ko'p `#[allow]` talab qiladi (hujjat buni ochiq aytadi), shuning uchun yangi loyihada `all` bilan boshlab, keyin kerakli pedantic lint'larni qo'shish mumkin. Eski kodga pedantic qo'shsangiz, yuzlab ogohlantirish chiqadi: bunday holda lint'larni bittalab yoqing, bitta PR'da bitta lint.

## Chuqurroq: CI, ogohlantirish siyosati va cargo-deny

### Ogohlantirishni xatoga aylantirish

CI'da ogohlantirish xato bo'lishi kerak, aks holda ular yig'ilib qoladi va hech kim qaramaydi. Eski usul `cargo clippy -- -D warnings`. Clippy hujjati endi boshqa yo'lni tavsiya qiladi: Rust 1.97 dan `build.warnings` config (release notes: "CI'da `-Dwarnings` o'rnini bosadi"):

```text
CARGO_BUILD_WARNINGS=deny cargo clippy
```

yoki `.cargo/config.toml`da `[build] warnings = "deny"`. Hujjat sababini aytadi: `-D warnings` build keshini bekor qiladi, yangi usul yo'q. Bizning tekshiruv (yuqoridagi to'rt ogohlantirishli, `[lints.clippy]` jadvalli loyiha):

```text
error: `m10clippy` (bin "m10clippy") generated 4 warnings (run `cargo clippy --fix --bin "m10clippy" -p m10clippy -- ` to apply 1 suggestion)
error: warnings are denied by `build.warnings` configuration
```

va exit code 101. Release notes bu sozlama "mahalliy paketlardagi lint ogohlantirishlariga" tegishli ekanini aytadi, shuning uchun dependency'dagi ogohlantirishlar sizni to'xtatmaydi. Eslatma: bu rustc ogohlantirishlarini ham (masalan, `dead_code`) xatoga aylantiradi.

### cargo-deny: dependency'lar uchun clippy

Rust loyihasi ham yuzlab tranzitiv dependency'ni tortadi (90-dars loyihasi kabi axum va sqlx stack'i ham). `cargo-deny` ularni to'rt yo'nalishda tekshiradi:

- **advisories**: RustSec advisory bazasidagi zaifliklar, `unmaintained` va `unsound` belgilari, yanked versiyalar.
- **licenses**: har bir crate litsenziyasi ruxsat etilgan SPDX ro'yxatida bo'lishi kerak; default'da ro'yxatda bo'lmaganning hammasi taqiqlanadi.
- **bans**: taqiqlangan crate'lar va bir crate'ning bir nechta versiyasi (`multiple-versions`, default `warn`), wildcard (`*`) versiyalar.
- **sources**: crate qayerdan kelayotgani: noma'lum registry va git manbalar (`unknown-registry`, `unknown-git`).

Ishga tushirish: `cargo install --locked cargo-deny`, `cargo deny init` (namunaviy `deny.toml` yaratadi), `cargo deny check` (yoki `cargo deny check licenses` kabi bittasi). Konfiguratsiya fayli `deny.toml` (shuningdek `.deny.toml`, `.cargo/deny.toml`, `.config/deny.toml`) manifest papkasidan yuqoriga qarab qidiriladi. Telemetriya servisi uchun boshlang'ich `deny.toml` (hujjatdagi kalitlar bo'yicha yozilgan):

```toml
[graph]
targets = ["x86_64-unknown-linux-gnu"]

[advisories]
yanked = "deny"
ignore = []   # ataylab ignore qilingan RUSTSEC-... id'lari sababi bilan shu yerda

[licenses]
allow = ["MIT", "Apache-2.0", "Unicode-3.0", "ISC", "BSD-3-Clause", "Zlib"]

[bans]
multiple-versions = "warn"
wildcards = "deny"

[sources]
unknown-registry = "deny"
unknown-git = "deny"
```

**Halol eslatma:** bu muhitda `cargo-deny` o'rnatilmagan (uni o'rnatishga bu muhitda ruxsat berilmadi), shuning uchun yuqoridagi fayl ishga tushirilmagan: kalitlar va qiymatlar rasmiy hujjatdan olingan, lekin sizning dependency graph'ingizdagi litsenziyalarni `cargo deny check licenses` o'zi ko'rsatadi va `allow` ro'yxatini shunga moslab kengaytirasiz. Taxminiy tasavvur uchun: kursning tekshiruv loyihasidagi 306 paketning (criterion bilan) litsenziya ifodalarini `cargo metadata` bilan sanadik. Ularda MIT va Apache-2.0 ustun, lekin Unicode-3.0, ISC, Zlib, BSD-3-Clause, Unlicense, MIT-0, CC0-1.0, BSL-1.0 ham uchraydi: boshlang'ich `allow` ro'yxati tez-tez kengayadi, bu normal. Yana bir nozik joy: `[advisories]`da `ignore` ro'yxatiga kirgan har bir yozuvga sabab va muddat yozing, aks holda vaqtinchalik istisno doimiy bo'ladi.

### Pipeline

GitHub Actions uchun namuna (ishga tushirilmagan; sintaksis va qadamlar tartibi hujjatlarga asosan):

```yaml
name: ci
on:
  pull_request:
  push:
    branches: [main]

env:
  CARGO_TERM_COLOR: always
  CARGO_BUILD_WARNINGS: deny

jobs:
  check:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_PASSWORD: postgres
        ports: ["5432:5432"]
        options: >-
          --health-cmd "pg_isready -U postgres"
          --health-interval 5s
          --health-retries 10
    env:
      DATABASE_URL: postgres://postgres:postgres@localhost:5432/postgres
    steps:
      - uses: actions/checkout@v4
      - run: rustup toolchain install 1.100.1 --profile minimal --component rustfmt clippy
      - run: cargo fmt --all --check
      - run: cargo clippy --locked --all-targets --all-features
      - run: cargo test --locked

  deny:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: EmbarkStudios/cargo-deny-action@v2
```

Tartib mantiqiy: format va clippy tez, shuning uchun avval; testlar (ma'lumotlar bazasi bilan, 83-dars) uzoqroq; `cargo-deny` alohida job, chunki uning natijasi kodga emas, vaqtga bog'liq (advisory bazasi har kuni yangilanadi). Shu sababli `deny` ni jadval bo'yicha ham (`schedule: cron`) ishga tushirish foydali: kod o'zgarmagan bo'lsa ham yangi zaiflik e'lon qilinishi mumkin. `--locked` Cargo.lock o'zgarmasligini talab qiladi: CI "kompyuterimda ishlaydi" holatini yo'qotadi. `sqlx::query!` makroslaridan foydalansangiz, 80-darsdagi offline rejim (`cargo sqlx prepare --check`) ham pipeline'ga qo'shiladi, shunda `.sqlx` papkasi query'lar bilan sinxron ekani tekshiriladi. `cargo-deny-action` tegi (`@v2`) va rustup flaglarini o'z muhitingizda tekshiring: ular tashqi komponentlar va bu darsda ishga tushirilmagan.

## Misol: toza pedantic kod va #[expect]

Ba'zan lint to'g'ri, lekin sizning holatingizda ataylab buzish kerak. `#[allow(...)]` shu uchun, lekin u yillar o'tib ham qoladi, hatto kod o'zgarib, lint endi ishga tushmasa ham. `#[expect(...)]` (Rust 1.81 dan barqaror) lint ishga tushishini kutadi: ishga tushmasa, `unfulfilled_lint_expectations` ogohlantirishi chiqadi. `reason = "..."` esa review qiluvchiga sababni aytadi.

```rust run
#![warn(clippy::pedantic, clippy::unwrap_used)]

use std::collections::BTreeMap;
use std::num::ParseFloatError;

#[derive(Debug, Clone, Copy, PartialEq)]
struct Reading {
    device: u16,
    fuel_l: f32,
}

/// Qabul qilingan o'lchovlar yig'indisi (litr).
#[must_use]
fn total_fuel(readings: &[Reading]) -> f32 {
    readings.iter().map(|r| r.fuel_l).sum()
}

/// Datchik matnini songa aylantiradi; xato chaqiruvchiga qaytadi, panic yo'q.
fn parse_fuel(s: &str) -> Result<f32, ParseFloatError> {
    s.trim().parse()
}

/// Qurilma bo'yicha o'rtacha yoqilg'i.
#[must_use]
fn mean_fuel(readings: &[Reading]) -> BTreeMap<u16, f32> {
    let mut acc: BTreeMap<u16, (f32, u32)> = BTreeMap::new();
    for r in readings {
        let e = acc.entry(r.device).or_insert((0.0, 0));
        e.0 += r.fuel_l;
        e.1 += 1;
    }
    acc.into_iter()
        .map(|(device, (sum, n))| {
            // Batch 1000 tadan oshmaydi: n f32 da aniq ifodalanadi.
            #[expect(clippy::cast_precision_loss, reason = "n <= 1000, f32 da aniq")]
            let n = n as f32;
            (device, sum / n)
        })
        .collect()
}

fn main() -> Result<(), ParseFloatError> {
    let data = [
        Reading {
            device: 7,
            fuel_l: parse_fuel(" 40.0 ")?,
        },
        Reading {
            device: 7,
            fuel_l: parse_fuel("30.0")?,
        },
        Reading {
            device: 9,
            fuel_l: parse_fuel("12.5")?,
        },
    ];
    println!("jami: {:.1} l", total_fuel(&data));
    for (device, mean) in mean_fuel(&data) {
        println!("qurilma {device}: o'rtacha {mean:.1} l");
    }
    println!("xato: {:?}", parse_fuel("abc").is_err());
    Ok(())
}
```

```text
jami: 82.5 l
qurilma 7: o'rtacha 35.0 l
qurilma 9: o'rtacha 12.5 l
xato: true
```

Bu kod `clippy::pedantic` va `unwrap_used` bilan toza o'tdi (biz `clippy-driver` bilan tekshirdik). `parse_fuel` endi `Result` qaytaradi: oldingi `unwrap()` panic qilardi, xato esa `?` bilan chaqiruvchiga o'tadi (32-dars). `#[expect]`ni olib tashlab ko'rdik: clippy `casting u32 to f32 may cause a loss of precision` deb chiqardi, ya'ni kutilma haqiqatan bajariladi va `expect` ortiqcha emas. Oddiy `rustc` clippy lint'larini bilmaydi, shuning uchun bu kod Playground'da ham xatosiz ishlaydi.

## Qachon qo'llamaslik kerak

- **Hamma lint'ni `deny` qilmang.** `clippy::restriction` guruhi butun holda mos emas: lint'lari o'zaro to'qnashadi (hujjat shuni aytadi). Faqat jamoa qoidasiga aylangan bittalab lint'lar (`unwrap_used`, `dbg_macro`) yoqiladi.
- **Eski kodga pedantic'ni bir kechada yoqmang.** Yuzlab ogohlantirish "ovozni o'chirish" (`#![allow(clippy::all)]`) bilan tugaydi. Lint'ni bittalab yoqing va har birini alohida PR'da tuzating.
- **Clippy tavsiyasini ko'r-ko'rona qabul qilmang.** Biz kuzatgan `for <item> in &readings` shablon, to'g'ri shakl boshqacha. `cargo clippy --fix` natijasini review qiling.
- **cargo-deny false sense of security bermasin.** U faqat ma'lum advisory'larni topadi; yangi zaiflik e'lon qilinguncha dependency "toza" ko'rinadi. U supply chain'ning kichik qismini yopadi (dependency review, `cargo vet` kabi jarayonlar alohida).
- **Kichik loyihada pipeline'ni haddan tashqari murakkablashtirmang.** Uch qator (`fmt --check`, `clippy`, `test`) ko'pchilik uchun yetarli; `deny` dependency soni ko'payganda qo'shiladi.

## Boshqa tillar bilan: Go va TypeScript

Go'da `gofmt` til bilan birga keladi va sozlanmaydi: bu Rust'dagi `rustfmt` default'i bilan bir g'oya (bahsni olib tashlash). `go vet` va `staticcheck` clippy'ning `correctness`/`suspicious` qismiga yaqin, `govulncheck` esa cargo-deny'ning advisories qismiga. TypeScript'da ESLint + Prettier ikki alohida vosita, ularni konfiguratsiya qilish ko'p vaqt oladi: Rust'da lint darajalari `Cargo.toml`da, format esa deyarli sozlanmaydi. Node.js dunyosidagi `npm audit` advisory tekshiruvining analogi, litsenziya va "bir paketning ikki versiyasi" tekshiruvlari uchun esa alohida vositalar kerak, cargo-deny esa to'rttasini bir joyda beradi.

## Xulosa

- `cargo fmt --check` va `cargo clippy` CI'ning birinchi qadamlari: mayda review izohlarini mashinaga o'tkazadi. Clippy'da faqat correctness deny-by-default, pedantic/restriction/nursery/cargo default'da o'chiq.
- Lint sozlamalari `Cargo.toml`ning `[lints]` jadvalida (1.74 dan): guruhlarga `priority = -1`, workspace'da `[workspace.lints]`; istisnolar uchun `#[expect(..., reason = "...")]` (1.81 dan) `#[allow]`dan yaxshi, chunki eskirgan istisnoni ko'rsatadi.
- CI'da ogohlantirishni `CARGO_BUILD_WARNINGS=deny` (Cargo 1.97 dan) bilan xatoga aylantiring: `-D warnings` dan farqli, build keshini bekor qilmaydi.
- `cargo-deny` dependency'larni to'rt tekshiruv bilan nazorat qiladi: advisories, licenses, bans, sources; `deny.toml` repo bilan birga saqlanadi va istisnolar sabab bilan yoziladi (bu muhitda ishga tushirilmagan).
- Pipeline tartibi: fmt, clippy, test (`--locked`), alohida va davriy `deny`; tashqi action'lar va flag'larni o'z muhitingizda tekshiring.
