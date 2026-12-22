---
n: 2
slug: rustup-cargo
title: "Toolchain: rustup, cargo, Cargo.toml va crate tuzilishi"
summary: "rustup toolchain'ni qanday boshqaradi (kanallar, komponentlar, rust-toolchain.toml), cargo nima qiladi (build, run, check, test), Cargo.toml va Cargo.lock farqi, package va crate tushunchalari, src/ tuzilishi, dev va release profillari va ularning real farqi."
duration: 40
sources:
  - id: rustup-book
    note: "Overrides bo'limi (toolchain tanlash tartibi, rust-toolchain.toml formati) va Profiles bo'limi (minimal, default, complete)"
  - id: cargo-book
    note: "Cargo Guide: Package Layout, Cargo.toml vs Cargo.lock; Reference: Specifying Dependencies (version requirement), Profiles (dev va release default'lari), Rust Version"
  - id: rust-book
    note: "Chapter 1.3 (Hello, Cargo!) va Chapter 7.1 (Packages and Crates)"
quiz:
  - q: "Loyiha ildizidagi rust-toolchain.toml ichida [toolchain] bo'limi va channel = \"nightly\" yozilgan. Terminalda `cargo +beta build` yozdingiz. Qaysi toolchain ishlaydi?"
    options:
      - "Fayldagi channel (nightly): fayl har doim command-line shorthand'dan ustun"
      - "Default toolchain, chunki cargo + bilan boshlangan argumentni e'tiborsiz qoldiradi"
      - "beta: command-line shorthand rust-toolchain.toml dan ustun turadi"
      - "Xato: ikkita toolchain ko'rsatilgan"
    answer: 2
    explain: "rustup toolchain'ni quyidagi tartibda tanlaydi: `+toolchain` shorthand, RUSTUP_TOOLCHAIN o'zgaruvchisi, directory override, rust-toolchain.toml, default. Birinchi aniqlangani ishlatiladi, shuning uchun `cargo +beta` fayldagi sozlamani vaqtincha bekor qiladi."
  - q: "Servisingiz uchun CI'da faqat kompilyatsiya xatosini tez topmoqchisiz, ishga tushiriladigan binary kerak emas. Qaysi buyruq mos?"
    options:
      - "cargo run --release"
      - "cargo check"
      - "cargo build --release"
      - "cargo doc"
    answer: 1
    explain: "cargo check kodni tahlil qiladi va tiplarni tekshiradi, lekin mashina kodi yaratmaydi: shu sabab build'dan tezroq. Xato topish uchun u yetarli. run va build binary quradi, doc esa hujjat yaratadi."
  - q: "Cargo.toml'da `tracing = \"0.1.40\"` yozilgan. `cargo update` hozir qaysi versiyalarni tanlashi mumkin?"
    options:
      - ">=0.1.40 va <0.2.0 oralig'idagi eng yangi versiya"
      - "Aynan 0.1.40, boshqa hech qaysi"
      - ">=0.1.40 va <1.0.0 oralig'idagi eng yangi versiya"
      - "Faqat 0.1.40 dan eski versiyalar"
    answer: 0
    explain: "Versiya satri caret talabi (^0.1.40): chap tomondagi birinchi nolga teng bo'lmagan komponent (bu yerda minor, 1) o'zgarmasligi kerak. Shuning uchun 0.1.40 <= v < 0.2.0. 1.2.3 kabi major nolga teng bo'lmasa, oraliq <2.0.0 bo'lardi."
  - q: "Jamoadosh sizning binary servisingizni o'zida qursa, siz bilan bir xil versiyalarni olishi uchun nima kerak?"
    options:
      - "target/ papkasi repozitoriyda bo'lishi"
      - "Cargo.toml'dagi barcha versiyalar aniq `=1.2.3` ko'rinishida yozilishi shart"
      - "Hech narsa kerak emas: Cargo har doim eng yangi versiyani oladi"
      - "Cargo.lock repozitoriyga qo'shilgan bo'lishi"
    answer: 3
    explain: "Cargo.lock yechilgan aniq versiyalarni saqlaydi va Cargo.toml dagi oraliqlar bo'yicha qayta yechishni to'xtatadi. Cargo Book ikkilanib qolsangiz uni repozitoriyga qo'shishni tavsiya qiladi. target/ yig'ilgan artefaktlar, uni commit qilinmaydi (cargo new yaratgan .gitignore'da /target bor)."
  - q: "Quyidagi paket tuzilmasida `cargo run` qaysi faylni ishga tushiradi? Fayllar: src/lib.rs, src/main.rs, src/bin/import.rs"
    options:
      - "src/lib.rs, chunki kutubxona paketning asosiy target'i hisoblanadi"
      - "src/bin/import.rs, chunki bin/ papkasidagi binary'lar ustuvor turadi"
      - "src/main.rs, chunki paket nomidagi default binary doim ustun turadi"
      - "Xato beradi: ikkita binary bor, `--bin` yoki `default-run` ko'rsatilishi kerak"
    answer: 3
    explain: "Bu paketda ikkita binary bor: src/main.rs (paket nomida) va src/bin/import.rs (`import`). src/lib.rs kutubxona, uni ishga tushirib bo'lmaydi. `default-run` kaliti bo'lmasa, `cargo run` qaysi birini tanlashni bilmaydi va 'could not determine which binary to run' xatosini beradi. `cargo run --bin import` kabi aniq ko'rsating yoki Cargo.toml'ga `default-run` yozing."
  - q: "Servisni release profilida qurish nima uchun production uchun shart, dev profilida emas?"
    options:
      - "Dev profilida optimizatsiya yo'q (opt-level = 0): binary sekin"
      - "Dev profilida standart kutubxona bog'lanmaydi, binary serverda ishlamaydi"
      - "Release profilida xotira xavfsizligi tekshiruvlari o'chadi va kod tezlashadi"
      - "Dev profilida qurilgan dastur faqat bitta thread'da ishlay oladi"
    answer: 0
    explain: "Default dev: opt-level 0, debug-assertions va overflow-checks yoqilgan, debug ma'lumotlari to'liq. Release: opt-level 3, ular o'chirilgan. Xotira xavfsizligi (borrow checker) kompilyatsiya vaqtida tekshiriladi va profilga bog'liq emas. Thread'lar soniga profil ta'sir qilmaydi."
task:
  title: "Test yiqilmoqda: tezlik formulasini tuzating"
  prompt: |
    Telemetriya servisi o'rtacha tezlikni (km/soat) masofa (km) va vaqt (daqiqa) bo'yicha hisoblaydi. Dasturchi `minutes`ni soatga aylantirishni unutgan, shu sabab ikkala unit test ham yiqiladi.

    `rustc --edition 2024 --test fayl.rs && ./fayl` (yoki `cargo test`) bilan ishga tushirib testlar yiqilayotganini ko'ring, keyin `speed_kmh` ni tuzating. Testlar va funksiya imzosiga tegmang.

    Qo'shimcha: dastur `main` ichida natijani bir xonali aniqlik bilan chiqaradi. Tuzatishdan keyin `cargo test` qanday ishlashini va `cargo run` bilan farqini o'zingiz qayd qiling.
  lang: rust
  starter: |
    /// Bosib o'tilgan masofa (km) va sarflangan vaqt (daqiqa) bo'yicha
    /// o'rtacha tezlik (km/soat).
    fn speed_kmh(distance_km: f64, minutes: f64) -> f64 {
        distance_km / minutes
    }

    fn main() {
        println!("tezlik: {:.1} km/soat", speed_kmh(120.0, 90.0));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn half_hour_trip() {
            assert_eq!(speed_kmh(45.0, 30.0), 90.0);
        }

        #[test]
        fn one_and_half_hours() {
            assert_eq!(speed_kmh(120.0, 90.0), 80.0);
        }
    }
  solution: |
    /// Bosib o'tilgan masofa (km) va sarflangan vaqt (daqiqa) bo'yicha
    /// o'rtacha tezlik (km/soat).
    fn speed_kmh(distance_km: f64, minutes: f64) -> f64 {
        distance_km / (minutes / 60.0)
    }

    fn main() {
        println!("tezlik: {:.1} km/soat", speed_kmh(120.0, 90.0));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn half_hour_trip() {
            assert_eq!(speed_kmh(45.0, 30.0), 90.0);
        }

        #[test]
        fn one_and_half_hours() {
            assert_eq!(speed_kmh(120.0, 90.0), 80.0);
        }
    }
  solutionNotes: |
    - Asl xato birlik: `distance_km / minutes` km/daqiqa beradi, funksiya hujjati esa km/soat va'da qiladi. Daqiqani 60 ga bo'lib soatga aylantiramiz.
    - Test yozish xatoni darhol ko'rsatdi: `cargo test` (yoki `rustc --test`) yiqilgan test nomini va kutilgan hamda haqiqiy qiymatni chiqaradi.
    - `cargo run` faqat `main`ni ishga tushiradi, `#[cfg(test)]` bloki oddiy build'ga umuman kirmaydi. Shu sabab test kodi production binary'ga ta'sir qilmaydi.
    - `assert_eq!` bilan `f64` tengligi bu misolda aniq (45/0.5 va 120/1.5 ikkilik kasrda aniq ifodalanadi). Umuman olganda suzuvchi nuqtali sonlarni `==` bilan solishtirish xavfli: 3-darsda ko'ramiz.
  checklist:
    - "Ikkala test o'tadi (`cargo test` yoki `rustc --test`)"
    - "`cargo run` `tezlik: 80.0 km/soat` chiqaradi"
    - "Funksiya imzosi va testlar o'zgarmagan"
    - "Tuzatish formulada: daqiqa soatga aylantirilgan"
---

## Muammo

Boshqa tillardan kelgan dasturchi uchun "til" va "uning atrofidagi vositalar" odatda alohida narsa: Node.js uchun npm va nvm, Python uchun pip va venv, Go uchun go buyrug'i. Rust'da bu qatlam ikkiga bo'lingan va ikkalasi ham rasmiy: `rustup` (qaysi kompilyator versiyasi o'rnatilgan va faol) va `cargo` (loyihani qurish, bog'liqliklarni boshqarish, test). Bu ikkalasini bilmasdan Rust yozish mumkin emas, chunki real loyiha hech qachon bitta `.rs` faylni qo'lda `rustc` bilan kompilyatsiya qilishdan iborat emas.

Bilmaslikning odatiy oqibatlari: jamoadoshingizning mashinasida boshqa kompilyator versiyasi bo'lgani uchun "menda ishlaydi" holati. CI'da `cargo test` o'tadi, lekin production binary dev profilida qurilib, bir necha baravar sekin ishlaydi. `Cargo.lock` repozitoriyda yo'qligi sababli bir xil commit ikki kunda ikki xil bog'liqlik versiyalari bilan qurilishi. `rust-version` yozilmagani uchun eski kompilyatorda tushunarsiz sintaksis xatosi chiqishi.

Bu dars toolchain'ning to'liq xaritasini beradi: rustup nima qiladi va qanday sozlanadi, cargo'ning kundalik buyruqlari, `Cargo.toml` va `Cargo.lock` farqi, package va crate tushunchalari, `src/` tuzilishi va ikkala asosiy profil (dev va release) o'rtasidagi haqiqiy farq. Hamma buyruqlar real mashinada, Rust 1.100.1 bilan ishga tushirilgan.

## Asosiy g'oya

### rustup: toolchain menejeri

Rust'ni o'rnatish rasmiy `rustup` orqali bajariladi. U kompilyatorning o'zini emas, kompilyatorlar to'plamini boshqaradi. Toolchain deganda `rustc`, `cargo`, standart kutubxona va boshqa komponentlarning bir versiyadagi to'plami tushuniladi. Uchta kanal bor (1-darsda ko'rgan release poyezdi): `stable`, `beta`, `nightly`. Aniq versiyani ham o'rnatish mumkin (`1.100.1`).

`rustup`ning o'zi ham muhim detal: `~/.cargo/bin/` ichidagi `rustc`, `cargo`, `rustfmt` kabi fayllar haqiqiy kompilyator emas, `rustup`ning o'ziga ishora qiluvchi proxy'lar. Siz `cargo build` desangiz, aslida rustup ishga tushadi, u sizning kataloging uchun qaysi toolchain faol ekanini aniqlaydi va haqiqiy `cargo`ni shu toolchain ichidan chaqiradi. Shu mexanizm tufayli turli loyihalar turli versiyalardan foydalana oladi.

Kundalik buyruqlar:

- `rustup update` - o'rnatilgan toolchain'larni va rustup'ni yangilaydi.
- `rustup toolchain install nightly` - yana bir toolchain o'rnatadi.
- `rustup show` - faol toolchain va uni nima faol qilganini ko'rsatadi.
- `rustup component add clippy` - komponent qo'shadi (`rustfmt`, `clippy`, `rust-src`, `rust-docs`).
- `rustup target add <nom>` - boshqa platforma uchun standart kutubxona qo'shadi (cross-compile, 89-dars).
- `rustup doc --book` - The Rust Book'ni brauzerda ochadi, internet kerak emas. Bu kursda biz offline hujjatlarga shunday tayanamiz.

### Profil: nimalar o'rnatiladi

Rustup Book "profile" tushunchasini beradi: toolchain o'rnatishda qaysi komponentlar tushishini aniqlovchi to'plam. Uchta: `minimal` (kompilyator, standart kutubxona va cargo, CI uchun tavsiya etiladi), `default` (minimal + rust-docs, rustfmt, clippy; umumiy foydalanish uchun) va `complete` (kitob bu profilni hech qachon ishlatmaslikni tavsiya qiladi). Boshqa vositalar (masalan Miri yoki rust-analyzer) kerak bo'lsa, `default` profilda ularni `rustup component add` bilan alohida qo'shasiz.

### Qaysi toolchain ishlaydi: tanlov tartibi

Bu qism jamoada eng ko'p chalkashlik tug'diradi. Rustup Book toolchain tanlash tartibini aniq beradi, birinchi mosi ishlatiladi:

1. Command-line shorthand: `cargo +beta test`.
2. `RUSTUP_TOOLCHAIN` muhit o'zgaruvchisi.
3. Directory override: `rustup override set nightly` (rustup uyidagi sozlamada saqlanadi).
4. `rust-toolchain.toml` fayli.
5. Default toolchain.

Directory override va `rust-toolchain.toml` kataloglar daraxti bo'ylab yuqoriga qarab qidiriladi va joriy katalogga yaqini ustun. Loyihani jamoaviy "qotirish" uchun `rust-toolchain.toml` repozitoriyga commit qilinadi:

```toml
[toolchain]
channel = "1.100.1"
components = ["rustfmt", "clippy"]
profile = "minimal"
```

`[toolchain]` bo'limi majburiy, kamida bitta kalit bo'lishi kerak; `channel` va `path` bir-biriga zid. Bu faylni ishga tushirib sinab ko'rdik: `nightly` kanalini yozib, `rustup show active-toolchain` ishlatganda chiqish:

```text
nightly-x86_64-unknown-linux-gnu (overridden by '/tmp/r/fleet/rust-toolchain.toml')
```

Faylni o'chirgach, rustup yana default'ga qaytdi (`stable-x86_64-unknown-linux-gnu (default)`). Rustup Book yana bir tavsiya beradi: toolchain aniq releasega qotirilgan bo'lsa, `Cargo.lock` ham repozitoriyda bo'lishi kerak, aks holda bog'liqliklar bilan moslik muammolari chiqishi mumkin.

### cargo: build tizimi va paket menejeri

`cargo` bir vaqtda uchta rolni bajaradi: build tizimi (kompilyatorni to'g'ri argumentlar bilan chaqiradi), paket menejeri (bog'liqliklarni crates.io'dan yuklaydi, versiyalarni yechadi) va umumiy vazifalar uchun yagona kirish nuqtasi (test, hujjat, formatlash). Kundalik buyruqlar:

| Buyruq | Nima qiladi |
|---|---|
| `cargo new nom` | Yangi binary paket yaratadi (`--lib` bilan kutubxona) |
| `cargo build` | dev profilida quradi, natija `target/debug/` |
| `cargo build --release` | optimallashtirilgan build, natija `target/release/` |
| `cargo run` | quradi va ishga tushiradi |
| `cargo check` | faqat tahlil va tip tekshiruvi, mashina kodisiz: tezroq |
| `cargo test` | unit, integration va doc testlarni ishga tushiradi (38-dars) |
| `cargo fmt`, `cargo clippy` | formatlash va lint (88-dars) |
| `cargo tree` | bog'liqliklar daraxti |

Kundalik ish tsikli odatda `cargo check` (tez fikr-mulohaza) va `cargo test`, `cargo run` ni almashtirib turish.

## Chuqurroq: Cargo.toml, package va crate, profillar

### cargo new nima yaratadi

`cargo new fleet` quyidagilarni yaratadi (Rust 1.100.1 bilan tekshirilgan):

```text
fleet/
├── Cargo.toml
├── .gitignore        (ichida: /target)
└── src/
    └── main.rs
```

Agar katalog git repozitoriy ichida bo'lmasa, `cargo new` `git init` ham qiladi. `Cargo.toml` mazmuni:

```toml
[package]
name = "fleet"
version = "0.1.0"
edition = "2024"

[dependencies]
```

Birinchi `cargo build` dan keyin yana ikki narsa paydo bo'ladi: `target/` (build artefaktlari, `.gitignore`da) va `Cargo.lock`. Mana shu so'nggisi muhim: bog'liqliksiz paketda ham u bor (`version = 4` format versiyasi va paketning o'zi).

### Cargo.toml va Cargo.lock

Cargo Book ikkalasini aniq ajratadi. `Cargo.toml` - siz yozadigan manifest: bog'liqliklarni "keng ma'noda" tasvirlaydi. `Cargo.lock` - cargo o'zi yuritadigan fayl: har bir bog'liqlikning aniq versiyasi (git bog'liqliklar uchun aniq commit) yozilgan, qo'lda tahrirlanmaydi. Bu ikkisi birgalikda takrorlanuvchi (reproducible) build beradi: jamoadoshingiz yoki CI sizdagi bilan bir xil versiyalarni oladi. Cargo Book'ning tavsiyasi: ikkilanib qolsangiz, `Cargo.lock`ni version control'ga qo'shing. Servis (binary) uchun bu deyarli doim to'g'ri tanlov.

Bog'liqlik versiyalari oraliq sifatida yoziladi. `tracing = "0.1.40"` caret talabi (`^0.1.40`) deb o'qiladi, ya'ni versiya `>=0.1.40, <0.2.0` bo'lishi mumkin: chap tomondagi birinchi nolga teng bo'lmagan komponent o'zgarmaydi. `serde = "1.0.230"` esa `>=1.0.230, <2.0.0`. Boshqa shakllar ham bor: tilde (`~1.2.3` faqat patch yangilanishi), wildcard (`1.*`), aniq (`=1.2.3`). Real loyihada ko'pincha eng sodda shakl yetarli. `cargo update` `Cargo.lock`ni shu oraliqlar ichida yangilaydi.

Bog'liqlik faqat crates.io'dan bo'lishi shart emas. Lokal paketga yo'l ko'rsatish mumkin va bu internet kerak bo'lmagan oddiy tajriba:

```toml
[package]
name = "fleet"
version = "0.1.0"
edition = "2024"
rust-version = "1.85"

[dependencies]
geo = { path = "../geo" }

[profile.release]
lto = true
```

Shu tuzilmada `cargo run` ikkala paketni qurdi (`Compiling geo v0.1.0`, keyin `Compiling fleet v0.1.0`), `cargo tree` esa daraxtni ko'rsatdi: `fleet` ostida `geo`. `Cargo.lock` ga ikkala paket ham yozildi.

### rust-version va edition: ikki xil chegara

`edition` va `rust-version` ikki turli narsa. `edition` kodingiz qaysi til qoidalari bilan tahlil qilinishini aytadi (1-dars). Agar Cargo versiyasi bu edition'ni bilmasa, parse qilmaydi. `edition = "2030"` yozib sinaganimizda xato:

```text
error: failed to parse manifest at `/tmp/r/demo/fleet/Cargo.toml`

Caused by:
  failed to parse the `edition` key

Caused by:
  this version of Cargo is older than the `2030` edition, and only supports `2015`, `2018`, `2021`, and `2024` editions.
```

`rust-version` esa paketni qo'llab-quvvatlaydigan eng eski kompilyatorni belgilaydi (MSRV). Cargo Book: mos kelmaydigan toolchain'da cargo to'g'ridan-to'g'ri tushunarli xato beradi, ba'zi sintaksis yoki standart kutubxona xatolari o'rniga. `rust-version = "1.200"` yozib build qilsak:

```text
error: rustc 1.100.1 is not supported by the following package:
  fleet@0.1.0 requires rustc 1.200
```

Kutubxona yozayotgan bo'lsangiz `rust-version` deyarli majburiy (37-darsda). Servis uchun esa odatda `rust-toolchain.toml` yetarli.

### Package, crate, target

Terminlar chalkashtiriladi, shuning uchun ularni ajratamiz. Crate - kompilyator bir marta kompilyatsiya qiladigan birlik: binary yoki library. Package - `Cargo.toml` bor bitta yoki bir nechta crate to'plami. Package'da bir nechta binary crate va ko'pi bilan bitta library crate bo'lishi mumkin (Rust Book 7.1). Cargo konvensiyalari (Cargo Book, Package Layout):

```text
fleet/
├── Cargo.toml
├── Cargo.lock
├── src/
│   ├── lib.rs          kutubxona crate (asosiy)
│   ├── main.rs         binary crate, paket nomida
│   └── bin/
│       └── import.rs   qo'shimcha binary
├── tests/              integration testlar
├── examples/           misollar
└── benches/            benchmark'lar
```

Binary bitta bo'lsa, `cargo run` shuni ishga tushiradi. `src/main.rs` yonida `src/bin/import.rs` ham bo'lsa, tanlashni o'zingiz aytasiz: `cargo run --bin import` yoki Cargo.toml'dagi `default-run`; aks holda cargo xato beradi. Real servisda `lib.rs` ichida mantiq, `main.rs` ichida esa faqat ishga tushirish kodi bo'ladi: bunday bo'lganda mantiqni testlash va qayta ishlatish osonroq. Keyingi bo'limdagi misol aynan shunday.

### dev va release profillari

Cargo Book default profillarni sanaydi. `dev` (oddiy `cargo build`): `opt-level = 0`, `debug-assertions = true`, `overflow-checks = true`, to'liq debug ma'lumotlari, inkremental kompilyatsiya. `release` (`--release`): `opt-level = 3`, `debug-assertions = false`, `overflow-checks = false`, debug ma'lumotlari yo'q. Ya'ni dev profili tez kompilyatsiya va qulay diagnostika uchun, release esa tezlik uchun. Aynan shu sababli "dastur sekin" deb shikoyat qilishdan oldin `--release` bilan o'lchash shart (85-dars).

Kichik `fleet` paketida (lib + main) ikkala buildni ishga tushirdik. Linux x86_64, Rust 1.100.1, standart sozlamalar:

```text
target/debug/fleet    4530416 bayt
target/release/fleet   470776 bayt
```

Farqning aksari debug ma'lumotlaridan. Bu faqat shu kichik dasturning o'lchovi, boshqa loyihada boshqacha bo'ladi. Muhim xulosa: `overflow-checks` va `debug-assertions` profilga bog'liq, `borrow checker` esa emas: xotira xavfsizligi tekshiruvlari kompilyatsiya vaqtida ishlaydi va ikkala profilda bir xil.

## Misol: lib + bin paketi va testlar

Bir paket, ikkita fayl: `src/lib.rs` ichida mantiq va test, `src/main.rs` ichida chaqiruv. Bu `cargo new fleet --lib` bilan boshlanadi (lib.rs avtomatik yaratiladi), `main.rs`ni o'zingiz qo'shasiz.

`src/lib.rs`:

```rust
/// O'rtacha tezlikni km/soat hisoblaydi.
pub fn speed_kmh(distance_km: f64, minutes: f64) -> f64 {
    distance_km / (minutes / 60.0)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn half_hour_trip() {
        assert_eq!(speed_kmh(45.0, 30.0), 90.0);
    }
}
```

`src/main.rs`:

```rust
fn main() {
    let v = fleet::speed_kmh(120.0, 90.0);
    println!("tezlik: {v:.1} km/soat");
}
```

Bu yerda `fleet::speed_kmh` paket nomi bilan boshlanadi: `main.rs` va `lib.rs` bitta paketdagi ikki alohida crate, shu sababli `main.rs` kutubxonani "tashqi crate" sifatida ishlatadi va faqat `pub` narsalarni ko'radi (35-dars). Real chiqish:

```text
$ cargo run
   Compiling fleet v0.1.0 (/tmp/r/fleet)
    Finished `dev` profile [unoptimized + debuginfo] target(s) in 0.14s
     Running `target/debug/fleet`
tezlik: 80.0 km/soat

$ cargo test
running 1 test
test tests::half_hour_trip ... ok

test result: ok. 1 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s
```

`cargo test` ning to'liq chiqishida yana ikkita bo'lim bor (`src/main.rs` va doc-testlar uchun, ikkalasida 0 ta test): cargo har bir crate'ni alohida sinaydi. Hammasi to'g'ri ishlashi uchun `cargo run` ishga tushirgan `main` va `cargo test` ishga tushirgan test bloki bir-biriga ta'sir qilmaydi: `#[cfg(test)]` bloki oddiy build'ga umuman kirmaydi.

Profil farqini yagona faylda ko'rsatadigan kichik dastur (Playground debug rejimda ishlaydi, shu sabab "dev" chiqadi; `rustc -O` bilan yoki release'da boshqa qator chiqadi):

```rust run
fn profile() -> &'static str {
    if cfg!(debug_assertions) {
        "dev (debug_assertions yoqilgan)"
    } else {
        "release (debug_assertions o'chirilgan)"
    }
}

fn main() {
    println!("profil: {}", profile());
}
```

```text
profil: dev (debug_assertions yoqilgan)
```

Lokal `rustc --edition 2024 prof.rs` ham shunday natija beradi, `rustc -O` bilan esa ikkinchi qator chiqadi. `cfg!(debug_assertions)` kompilyatsiya vaqtida hal bo'ladigan shart (74-darsda `cfg` batafsil).

## Qachon qo'llamaslik kerak

- `rustc` ni to'g'ridan-to'g'ri chaqirish. Bitta faylli tajribada `rustc --edition 2024 fayl.rs` qulay, lekin edition'ni har safar qo'lda yozishingiz kerak (rustc default'i 2015) va bog'liqliklarni boshqarib bo'lmaydi. Real loyiha uchun doim cargo.
- Hamma narsani bitta `main.rs` ga yozish. Mantiq `lib.rs` ga chiqarilsa testlash osonlashadi. Juda kichik skript uchun bu ortiqcha, lekin servis uchun tavsiya.
- `Cargo.lock`ni kutubxona uchun commit qilish haqida. Cargo FAQ: `cargo new` lock faylni kuzatishni default qiladi, lekin buni paketning ehtiyoji hal qiladi. Kutubxonaning iste'molchilari baribir o'z lock faylini yaratadi, shuning uchun u yerda bu qaror bahsli. Servis (binary) uchun commit qiling.
- `nightly` ni production'da ishlatish. Nightly'da barqaror bo'lmagan imkoniyatlar bor va ular istalgan vaqt o'zgarishi yoki o'chirilishi mumkin. Stable'ga qotiring (`rust-toolchain.toml` da aniq versiya), nightly'ni faqat aniq ehtiyoj bo'lsa (masalan, Miri, 70-dars) alohida ishlating.
- dev profilida o'lchash. Tezlik o'lchovlari faqat `--release` da ma'noga ega.
- `cargo check` ga ortiqcha ishonish. U mashina kodi yaratmaydi, shuning uchun linker xatolarini va ba'zi build-vaqti muammolarini topmaydi: CI'da baribir `cargo build` va `cargo test` kerak.

## Boshqa tillar bilan: nima tanish, nima yangi

Node.js'da `package.json` va `package-lock.json` juftligi Rust'ning `Cargo.toml` va `Cargo.lock` juftligiga juda yaqin, `npm ci` ga esa `cargo build --locked` o'xshaydi. Farqi: Rust bog'liqliklari kompilyatsiya qilinadi, shuning uchun birinchi build uzoqroq, lekin keyingi build'lar faqat o'zgargan qismni qayta quradi (`target/` ichidagi cache). `nvm` roli `rustup` ga to'g'ri keladi, lekin loyiha darajasidagi `rust-toolchain.toml` `.nvmrc` ning aniqroq ko'rinishi.

Go'dan: `go.mod` va `go.sum` o'rnida `Cargo.toml` va `Cargo.lock`. Go'da toolchain go.mod ichidagi `go` va `toolchain` qatorlari bilan boshqariladi (Go kursi, 2-dars), Rust'da buning o'rniga alohida fayl: `rust-toolchain.toml` (rustup o'qiydi), `rust-version` esa (cargo o'qiydi) minimal versiya talabi. Go'da `go build` yagona buyruq, Rust'da `check`, `build`, `test` bir-biridan ajralgan va `check` ning mavjudligi tezlikda katta farq beradi.

C/C++'dan: `cargo` CMake, make va paket menejerini bitta vositaga yig'adi. Header fayllar yo'q, kompilyatsiya birligi crate, bog'lash tartibini cargo o'zi hal qiladi.

## Xulosa

- `rustup` toolchain'larni boshqaradi, `~/.cargo/bin` dagi `rustc`/`cargo` aslida unga proxy. Toolchain tanlash tartibi: `+toolchain`, `RUSTUP_TOOLCHAIN`, directory override, `rust-toolchain.toml`, default.
- Jamoada versiyani `rust-toolchain.toml` bilan qotiring, paketning minimal talabini esa `rust-version` bilan belgilang. Edition va rust-version ikki xil narsa.
- `Cargo.toml` oraliqlarni (caret: `0.1.40` = `>=0.1.40, <0.2.0`), `Cargo.lock` esa aniq versiyalarni saqlaydi. Servis uchun ikkalasini commit qiling, `target/` ni emas.
- Package - `Cargo.toml` bor to'plam, crate - kompilyatsiya birligi. `src/lib.rs`, `src/main.rs`, `src/bin/`, `tests/` konvensiyalari cargo tomonidan avtomatik topiladi.
- Kundalik tsikl: `cargo check` (tez), `cargo test`, `cargo run`. O'lchash va deploy faqat `--release` bilan: dev profilida opt-level 0, debug-assertions va overflow-checks yoqilgan.
