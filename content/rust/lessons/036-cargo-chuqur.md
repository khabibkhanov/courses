---
n: 36
slug: cargo-chuqur
title: "Cargo chuqur: workspace, features, profile va Cargo.lock"
summary: "Workspace va [workspace.dependencies] bilan ko'p crate'li loyiha, features va ularning additive tabiati (feature unification), dev va release profile'larining haqiqiy farqi, maxsus profile, resolver versiyalari va Cargo.lock'ning vazifasi."
duration: 45
sources:
  - id: cargo-book
    note: "Reference: Workspaces, Features (feature unification), Profiles (default dev va release qiymatlari, inherits), Dependency Resolution (Resolver versions), Guide: Cargo.toml vs Cargo.lock, FAQ: Why have Cargo.lock in version control"
  - id: rust-book
    note: "14-bob: 14.1 Release profiles (opt-level), 14.3 Cargo workspaces (umumiy Cargo.lock va target papkasi)"
  - id: edition-guide
    note: "Rust 2024 bo'limi: Cargo (resolver 3 va rust-version bilan bog'liq o'zgarishlar)"
quiz:
  - q: "Workspace'da `cargo build -p ingest` xato beradi (`ingest` `geo_lite::checked` ni ishlatadi, u `strict` feature ortida), lekin `cargo build` (hamma a'zo) muvaffaqiyatli o'tadi. Sabab nima?"
    options:
      - "`-p` bayrog'i boshqa a'zolar xatosini yashiradi, umumiy build esa ogohlantirish beradi"
      - "Feature unification: boshqa a'zo yoqqan feature umumiy build'da birlashadi"
      - "`-p` release profile'ni tanlaydi, release'da esa `strict` kabi feature'lar o'chiriladi"
      - "`Cargo.lock` `-p` build'da qayta hisoblanib, `geo_lite`ning eski versiyasi olinadi"
    answer: 1
    explain: "Features additive: bir build ichida bir crate'ning feature'lari uni so'ragan barcha a'zolardan birlashtiriladi. Bitta a'zo ishlashi boshqasi yoqqan feature'ga tayanib qolishi mumkin. Har bir crate o'zi kerakli feature'ni Cargo.toml'da e'lon qilsin va `cargo build -p` yoki CI'da a'zolarni alohida tekshiring."
  - q: "Quyidagi kod `cargo run` (dev) da panic, `cargo run --release` da jimgina `4` beradi: `let total: u8 = black_box(200) + black_box(60);`. Nima uchun?"
    options:
      - "Release optimizatori kodni noto'g'ri qisqartiradi: bu `black_box` bilan bog'liq compiler bug"
      - "Release'da `u8` amali `u16`da bajariladi va natija chiqarishda oxirgi raqamga qisqaradi"
      - "Release'da `black_box` o'chiriladi va compiler yig'indini `u8::MAX`dan ayirib beradi"
      - "Dev profile'da `overflow-checks` yoqiq, release'da o'chiq: qiymat 256 modulida o'raladi"
    answer: 3
    explain: "Cargo default'lari: dev'da overflow-checks va debug-assertions yoqilgan, release'da o'chirilgan. 260 mod 256 = 4. Bu hujjatlangan xatti-harakat (4-dars), xato emas. Hisob ikkala rejimda bir xil bo'lsin desangiz `checked_add`/`wrapping_add` yoki profile'da `overflow-checks = true` ishlating."
  - q: "`[workspace.dependencies] thiserror = \"2.0.21\"` root'da yozilgan. A'zo crate'da bu qaysi yozuv bilan ishlatiladi?"
    options:
      - "`[dependencies] thiserror = \"workspace\"`"
      - "`[dependencies] thiserror = { path = \"..\" }`"
      - "`[dependencies] thiserror.workspace = true`"
      - "Avtomatik: a'zolar root'dagi dependency'larni o'zi ko'radi"
    answer: 2
    explain: "`[workspace.dependencies]` faqat versiyani markazlashtiradi, a'zo esa uni `nom.workspace = true` (yoki `{ workspace = true, features = [...] }`) bilan tanlab oladi. Avtomatik emas: shu sababli a'zo qaysi dependency'ni ishlatishini o'zi ko'rsatadi."
  - q: "`[features] strict = [\"validate\", \"dep:thiserror\"]` da `dep:thiserror` nima qiladi?"
    options:
      - "Optional `thiserror` dependency'sini yoqadi va shu nomli implicit feature yaratmaydi"
      - "`thiserror`ni `[dev-dependencies]`ga o'tkazib, faqat testlar va example'larda ulaydi"
      - "`thiserror` feature'ini yoqqan foydalanuvchida `strict` ham avtomatik yoqiladi"
      - "`thiserror`ni `strict` yoqilganda dependency daraxtidan chiqarib tashlaydi"
    answer: 0
    explain: "`dep:` sintaksisi optional dependency'ni aniq yoqadi. Shu yozuv ishlatilsa, Cargo optional dependency nomi bilan avtomatik feature yaratmaydi: feature nomlari faqat o'zingiz e'lon qilgan narsalar bo'ladi va ichki dependency tafsiloti public feature'ga aylanib qolmaydi."
  - q: "`[profile.profiling] inherits = \"release\"` / `debug = true` profile'ini qanday ishga tushirasiz va u qayerga yoziladi?"
    options:
      - "`cargo build --release --profiling`, `target/release/`"
      - "`cargo build --profile profiling`, `target/profiling/`"
      - "`cargo profiling`, `target/debug/`"
      - "Maxsus profile'ni ishga tushirib bo'lmaydi"
    answer: 1
    explain: "Maxsus profile `--profile nom` bilan tanlanadi va natija `target/<nom>/` papkasiga tushadi (dev uchun istisno: `target/debug`). `inherits` qaysi profile'dan boshlanishini belgilaydi, bu yerda release optimizatsiyalari saqlanib, faqat debug ma'lumot qo'shiladi (profiling uchun qulay)."
  - q: "Servis binary'si uchun `Cargo.lock` haqida qaysi gap to'g'ri?"
    options:
      - "Commit qilinmaydi: Cargo uni har build'da eng yangi versiyalar bilan qayta yaratadi"
      - "Faqat library crate'lar commit qiladi: binary versiyalari deploy paytida tanlanadi"
      - "Commit qilinadi: shunda CI va serverdagi deploy bir xil versiyalar bilan build bo'ladi"
      - "Commit qilinadi, lekin versiyalar `Cargo.toml` o'rniga shu faylda qo'lda tahrirlanadi"
    answer: 2
    explain: "Cargo hujjati: shubha bo'lsa `Cargo.lock`ni VCS'ga qo'shing. U build'ni qayta takrorlanadigan qiladi (git bisect, CI barqarorligi). `--locked` lockfile yangilanishi kerak bo'lsa xato beradi. Fayl Cargo tomonidan yoziladi, qo'lda tahrirlanmaydi."
task:
  title: "Profile'ga bog'liq bo'lmagan hisob"
  prompt: |
    `add_liters` bak hajmini qo'shadi. Debug build'da overflow panic beradi, release build'da esa jimgina o'raladi (`200 + 80` `24` chiqaradi): bir xil kod ikki profile'da turlicha ishlaydi, bu production'da bilinmay qolishi mumkin.

    Vazifa:
    - `add_liters`ni `Option<u8>` qaytaradigan qiling va ichida `checked_add` ishlating: overflow ikkala profile'da ham `None` bersin.
    - Funksiya boshiga `debug_assert!(refill > 0, ...)` qo'shing (faqat debug'da tekshiriladigan invariant).
    - `main`da natijani `match` bilan chiqaring: `Some` bo'lsa `bak: N`, `None` bo'lsa `bak to'lib ketdi`.
    - `main`ga faqat debug build'da chiqadigan `[debug] tank=..., refill=...` qatorini `cfg!(debug_assertions)` bilan qo'shing.
    Tekshirish: `rustc` (debug) va `rustc -O` (release) ikkalasida natija qatori bir xil bo'lsin.
  lang: rust
  starter: |
    use std::hint::black_box;

    fn add_liters(tank: u8, refill: u8) -> u8 {
        tank + refill
    }

    fn main() {
        let tank = black_box(200u8);
        let refill = black_box(80u8);
        println!("bak: {}", add_liters(tank, refill));
    }
  solution: |
    use std::hint::black_box;

    fn add_liters(tank: u8, refill: u8) -> Option<u8> {
        debug_assert!(refill > 0, "refill nol bo'lmasligi kerak");
        tank.checked_add(refill)
    }

    fn main() {
        let tank = black_box(200u8);
        let refill = black_box(80u8);
        if cfg!(debug_assertions) {
            println!("[debug] tank={tank}, refill={refill}");
        }
        match add_liters(tank, refill) {
            Some(total) => println!("bak: {total}"),
            None => println!("bak to'lib ketdi"),
        }
    }
  solutionNotes: |
    - `checked_add` overflow'da `None` qaytaradi, profile'dan qat'i nazar. Bu "xatti-harakat build sozlamasiga emas, kodga bog'liq bo'lsin" qoidasi.
    - `debug_assert!` release'da kompilyatsiya qilinmaydi (`debug-assertions` o'chiq), shuning uchun faqat dasturchi xatosini (`refill == 0` shartnoma buzilishi) debug'da topishga mo'ljallangan, kirish validatsiyasi o'rniga ishlatilmaydi.
    - `cfg!(debug_assertions)` run vaqtida emas, kompilyatsiya vaqtida `true`/`false` ga aylanadi: release'da `if` tanasi butunlay olib tashlanadi. Natija qatori (`bak to'lib ketdi`) ikkala profile'da bir xil, faqat `[debug]` qatori farq qiladi.
    - Alternativa: `Cargo.toml`da `[profile.release] overflow-checks = true`, shunda release ham panic qiladi. Bu qimmatroq, lekin hisob-kitob uchun xavfsiz tanlov; `checked_*` esa xatoni qiymat sifatida qaytaradi (31-dars) va panic qilmaydi.
  checklist:
    - "`add_liters` `Option<u8>` qaytaradi va `checked_add` ishlatadi"
    - "`debug_assert!` bilan `refill > 0` invariant tekshiriladi"
    - "`main` `Some`/`None` ni `match` bilan chiqaradi"
    - "`[debug]` qatori faqat `cfg!(debug_assertions)` ichida"
    - "`rustc` va `rustc -O` ikkalasida `bak to'lib ketdi` chiqadi"
---

## Muammo

Bitta crate bilan Cargo oddiy: `cargo build`, `cargo run`, `cargo test`. Servis o'sganda uch savol chiqadi. Birinchisi: kod bir nechta crate'ga bo'linsa (geo yordamchilari, ingest mantig'i, binary), ularni qanday birga build qilish, bir xil versiyalarni ishlatish va har birini alohida qayta kompilyatsiya qilmaslik kerak? Ikkinchisi: har bir foydalanuvchi hamma narsani kerak qilmaydi. `thiserror` bog'liqligini faqat qat'iy rejim talab qilsa, boshqalar uni yuklashi shartmi? Uchinchisi: bir xil kod `cargo run` da bir xil, `cargo run --release` da boshqacha ishlashi mumkin (4-darsdagi overflow shunday), va buni yaxshi bilib qo'yish kerak.

Node.js'da bu `npm workspaces`, `package-lock.json` va `NODE_ENV` bilan hal qilinadi, Go'da `go.work`, `go.mod` va build tag'lar bilan. Cargo hammasini bitta vosita va bitta fayl formatida (`Cargo.toml`) hal qiladi. Bu dars to'rtta narsani ko'rsatadi: workspace, features, profile'lar va `Cargo.lock`. Hammasi haqiqiy workspace'da sinab ko'rildi (Rust 1.100.1, `cargo build --offline`).

## Asosiy g'oya

### Workspace: bir nechta crate, bitta build

Workspace root'dagi `Cargo.toml`da `[workspace]` bo'limi bor, a'zolar (`members`) ro'yxati bilan. Barcha a'zolar bitta `Cargo.lock` va bitta `target/` papkasini baham ko'radi (book 14.3): umumiy dependency bir marta kompilyatsiya qilinadi va versiyalar bir-biriga mos bo'lishi kafolatlanadi. Root'da `[package]` bo'lmasa, bu virtual workspace.

Mana uch crate'li servisning asosiy qismi: `geo-lite` (koordinata yordamchilari), `ingest` (qabul mantig'i) va `collector` (binary). Root manifest:

```toml
# Cargo.toml
[workspace]
resolver = "3"
members = ["crates/geo-lite", "crates/ingest", "crates/collector"]

[workspace.package]
version = "0.1.0"
edition = "2024"
license = "MIT"

[workspace.dependencies]
thiserror = "2.0.21"
geo-lite = { path = "crates/geo-lite" }
ingest = { path = "crates/ingest" }

[profile.release]
lto = "thin"
codegen-units = 1

[profile.profiling]
inherits = "release"
debug = true
```

Bu faylda to'rtta muhim narsa bor:

- `resolver = "3"`: virtual workspace'da resolver versiyasini o'zingiz yozishingiz kerak. Cargo hujjati: edition 2024 default resolver `"3"` (Rust 1.84 dan), lekin virtual workspace'da `[package]` yo'q, shuning uchun edition yo'q va default `"1"` bo'lib qoladi. Agar yozmasangiz, Cargo ogohlantiradi: `virtual workspace defaulting to resolver = "1" despite one or more workspace members being on edition 2024 which implies resolver = "3"`.
- `[workspace.package]`: a'zolar uchun umumiy metadata (versiya, edition, litsenziya). A'zo uni `version.workspace = true` bilan oladi.
- `[workspace.dependencies]`: umumiy dependency versiyalari. `thiserror = "2.0.21"` bir joyda yoziladi, a'zolar `thiserror.workspace = true` bilan oladi: versiyani yangilash bitta qatorni o'zgartirish.
- `[profile.*]` faqat root'da ishlaydi: a'zo manifestlaridagi profile sozlamalari Cargo tomonidan e'tiborsiz qoldiriladi (workspace bo'limi: profile'lar faqat root'dan).

A'zolarning o'z manifestlari qisqa:

```toml
# crates/ingest/Cargo.toml
[package]
name = "ingest"
version.workspace = true
edition.workspace = true
license.workspace = true

[features]
strict = ["geo-lite/strict"]

[dependencies]
geo-lite.workspace = true
```

### Features: shartli kompilyatsiya

Feature (xususiyat) nom bilan belgilangan ixtiyoriy imkoniyat. U kodning bir qismini shartli kompilyatsiya qiladi (`#[cfg(feature = "...")]`) va ixtiyoriy dependency'ni yoqadi. `geo-lite` crate'i ikki feature'ga ega:

```toml
# crates/geo-lite/Cargo.toml
[package]
name = "geo-lite"
version.workspace = true
edition.workspace = true
license.workspace = true

[features]
default = ["validate"]
validate = []
strict = ["validate", "dep:thiserror"]

[dependencies]
thiserror = { workspace = true, optional = true }
```

- `default`: foydalanuvchi hech narsa aytmasa yoqiladigan feature'lar ro'yxati. O'chirish: `--no-default-features`.
- `validate = []`: dependency yoqmaydigan, faqat kod bayrog'i.
- `strict = ["validate", "dep:thiserror"]`: `validate`ni yoqadi (feature `strict` o'zidan oldingisiga tayanadi) va optional `thiserror` dependency'sini `dep:` sintaksisi bilan aniq yoqadi. `dep:` ishlatilsa, `thiserror` nomli implicit feature yaratilmaydi: public feature'lar faqat siz e'lon qilganlaringiz.

Kod tomonida feature'lar `cfg` bilan tekshiriladi:

```rust
// crates/geo-lite/src/lib.rs
#[derive(Debug, PartialEq)]
pub struct Point {
    pub lat: f64,
    pub lon: f64,
}

#[cfg(feature = "validate")]
pub fn is_valid(point: &Point) -> bool {
    (-90.0..=90.0).contains(&point.lat) && (-180.0..=180.0).contains(&point.lon)
}

#[cfg(feature = "strict")]
#[derive(Debug, thiserror::Error)]
#[error("koordinata diapazondan tashqarida: {lat}, {lon}")]
pub struct OutOfRange {
    pub lat: f64,
    pub lon: f64,
}

#[cfg(feature = "strict")]
pub fn checked(lat: f64, lon: f64) -> Result<Point, OutOfRange> {
    let point = Point { lat, lon };
    if is_valid(&point) {
        Ok(point)
    } else {
        Err(OutOfRange { lat, lon })
    }
}

pub fn enabled_features() -> Vec<&'static str> {
    let mut features = Vec::new();
    #[cfg(feature = "validate")]
    features.push("validate");
    #[cfg(feature = "strict")]
    features.push("strict");
    features
}
```

`is_valid` faqat `validate` bilan mavjud. `OutOfRange` va `checked` esa faqat `strict` bilan, shuning uchun `thiserror` ham faqat shunda kerak. `enabled_features` har bir feature'ni `cfg` bilan tekshirib, qaysilari yoqilganini qaytaradi: bu pastdagi tajribada ko'rinadi.

### Features additive

Cargo hujjatining asosiy qoidasi: features additive bo'lishi kerak. Feature yoqish imkoniyat qo'shadi, hech narsani olib tashlamaydi, va ikki feature birga yoqilsa ham ishlashi kerak. Sabab shu: bitta build'da bir crate'ni bir necha boshqa crate ishlatadi va har biri o'z feature'larini so'raydi. Cargo ularning birlashmasini (union) olib, crate'ni bir marta kompilyatsiya qiladi. Buni feature unification deyiladi.

`collector` `ingest`ni `strict` feature bilan ishlatadi, u esa `geo-lite/strict`ni yoqadi. Shu tufayli `cargo run -p collector` da `geo-lite`ning `strict` imkoniyatlari ham bor:

```rust
// crates/ingest/src/lib.rs
pub fn geo_features() -> Vec<&'static str> {
    geo_lite::enabled_features()
}
```

```rust
// crates/collector/src/main.rs
use std::hint::black_box;

fn main() {
    println!("geo-lite features: {:?}", ingest::geo_features());
    println!("{:?}", geo_lite::checked(41.31, 69.24));
    println!("{:?}", geo_lite::checked(141.31, 69.24));

    let first: u8 = black_box(200);
    let second: u8 = black_box(60);
    println!("jami: {}", first + second);
}
```

```toml
# crates/collector/Cargo.toml
[package]
name = "collector"
version.workspace = true
edition.workspace = true
license.workspace = true

[dependencies]
geo-lite.workspace = true
ingest = { workspace = true, features = ["strict"] }
```

`cargo run -p collector` (dev profile) natijasi:

```text
geo-lite features: ["validate", "strict"]
Ok(Point { lat: 41.31, lon: 69.24 })
Err(OutOfRange { lat: 141.31, lon: 69.24 })

thread 'main' (15203) panicked at crates/collector/src/main.rs:11:26:
attempt to add with overflow
note: run with `RUST_BACKTRACE=1` environment variable to display a backtrace
```

Dastur oxirgi qatorda ataylab panic qiladi: bu profile'larga bog'liq. Pastdagi bo'limda ko'ramiz. `cargo tree -p collector` esa dependency daraxtini ko'rsatadi (qisqartirilgan):

```text
collector v0.1.0 (/tmp/l36/tp/crates/collector)
├── geo-lite v0.1.0 (/tmp/l36/tp/crates/geo-lite)
│   └── thiserror v2.0.21
│       └── thiserror-impl v2.0.21 (proc-macro)
└── ingest v0.1.0 (/tmp/l36/tp/crates/ingest)
    └── geo-lite v0.1.0 (/tmp/l36/tp/crates/geo-lite) (*)
```

`thiserror` faqat `strict` yoqilgani uchun bor. `ingest`ni alohida tekshirsak (`cargo tree -p ingest`), `geo-lite` ostida `thiserror` yo'q: u yoqilmagan.

## Chuqurroq: unification tuzog'i, profile'lar va lockfile

### Feature unification tuzog'i

Additive qoida kod yozayotganda zid ishlashi mumkin. Aytaylik, `ingest` kodida `geo_lite::checked(...)` ni chaqirasiz, lekin `ingest`ning o'z feature gate'i yo'q. Workspace'ni to'liq build qilsangiz hammasi o'tadi, chunki `collector` `strict`ni yoqadi. Lekin faqat `ingest`ni build qilsangiz:

```rust
pub fn geo_features() -> Vec<&'static str> {
    geo_lite::enabled_features()
}

pub fn parse_point(lat: f64, lon: f64) -> bool {
    geo_lite::checked(lat, lon).is_ok()
}
```

```text
error[E0425]: cannot find function `checked` in crate `geo_lite`
  --> crates/ingest/src/lib.rs:6:15
   |
 6 |     geo_lite::checked(lat, lon).is_ok()
   |               ^^^^^^^ not found in `geo_lite`
   |
note: found an item that was configured out
  --> crates/geo-lite/src/lib.rs:22:8
   |
21 | #[cfg(feature = "strict")]
   |       ------------------ the item is gated behind the `strict` feature
22 | pub fn checked(lat: f64, lon: f64) -> Result<Point, OutOfRange> {
   |        ^^^^^^^
```

Bu `cargo build -p ingest` natijasi (lokal tekshirilgan); `cargo build` esa xatosiz o'tdi. Compiler xabari yaxshi: "found an item that was configured out" va qaysi feature ortida ekanini aytadi. Yechim: `ingest`da `geo-lite`ning `strict` feature'ini o'zi talab qilish yoki bu kodni o'z `strict` feature'i ortiga olish (`#[cfg(feature = "strict")]`). Qoida: har bir crate o'ziga kerak feature'larni o'z `Cargo.toml`ida e'lon qilsin, boshqa crate yoqib qo'yishiga tayanmasin. CI'da bu `cargo build -p <crate>` bilan va (muhim bo'lsa) `--no-default-features` bilan har bir a'zoni alohida tekshirish orqali ushlanadi.

Resolver "2" va undan keyingisi unification'ning ba'zi holatlarini ajratadi (masalan, build-dependency va proc-macro feature'lari oddiy dependency feature'lari bilan birlashmaydi), lekin umumiy qoida o'zgarmaydi: bitta build ichida feature'lar birlashadi. Shuning uchun "ikki feature bir-birini istisno qiladi" dizayni (masalan, `backend-a` va `backend-b`) xavfli: ikki crate har biri o'zinikini so'rasa, ikkalasi birga yoqiladi va crate'ingiz kompilyatsiya bo'lmaydi.

### Profile'lar: dev va release haqiqatan nimada farq qiladi

Profile kompilyatsiya sozlamalari to'plami. Cargo hujjatidagi default qiymatlar:

| Sozlama | dev | release |
|---|---|---|
| `opt-level` | 0 | 3 |
| `debug` | true | false |
| `debug-assertions` | true | false |
| `overflow-checks` | true | false |
| `lto` | false | false |
| `panic` | unwind | unwind |
| `incremental` | true | false |
| `codegen-units` | 256 | 16 |

Dastlabki to'rt satr kod xatti-harakatiga eng katta ta'sir qiladi: `opt-level` tezlikni, `debug` ma'lumot hajmini, `debug-assertions` va `overflow-checks` esa natijaning o'zini o'zgartiradi. Oxirgi to'rt satr (`lto`, `panic`, `incremental`, `codegen-units`) asosan build vaqti va binary hajmiga tegadi. `overflow-checks` farqi yuqoridagi `collector`da ko'rinadi:

```text
$ cargo run -q --release -p collector
geo-lite features: ["validate", "strict"]
Ok(Point { lat: 41.31, lon: 69.24 })
Err(OutOfRange { lat: 141.31, lon: 69.24 })
jami: 4
```

`200u8 + 60u8` dev'da panic, release'da `4` (260 ni 256 ga bo'lgandagi qoldiq). Bu xato emas, hujjatlangan xatti-harakat (4-dars), lekin test dev'da o'tib, production'da noto'g'ri natija berishi mumkin. Agar release'da ham tekshiruv kerak bo'lsa (hisob-kitob servislarida odatiy), `[profile.release]` ga `overflow-checks = true` yozish mumkin: shunda release ham panic qiladi. Yoki kodda `checked_add` ishlatiladi, bu profile'ga bog'liq emas va xatoni qiymat sifatida qaytaradi.

Ikkinchi muhim sozlama: `lto` (link time optimization): u crate'lar chegarasidan o'tib optimizatsiya qiladi, linking sekinlashadi. `"thin"` va `true`/`"fat"` bor: fat to'liq tahlil qiladi, thin arzonroq va ko'pincha shunga yaqin natija beradi. `codegen-units` esa kodni nechta bo'lakka bo'lib parallel kompilyatsiya qilishni belgilaydi: kam bo'lak sekinroq kompilyatsiya, lekin yaxshiroq optimizatsiya. Yuqoridagi root manifestda `lto = "thin"` va `codegen-units = 1` shu sababli (87-darsda o'lchov bilan tahlil qilinadi, hozir faqat sozlama qayerda turishini bilish yetarli).

`panic = "abort"` (31-dars) ham profile sozlamasi: u unwinding jadvallarini olib tashlaydi, lekin Drop ishlamaydi va `catch_unwind` ishlamaydi.

Maxsus profile `inherits` bilan yaratiladi. Root manifestdagi `profiling` release'dan boshlanadi va faqat debug ma'lumot qo'shadi: flamegraph kabi vositalar (86-dars) uchun optimizatsiya saqlanib, funksiya nomlari qoladi. Ishga tushirish: `cargo build --profile profiling`, natija `target/profiling/` papkasida (lokal tekshirilgan: `target/` ichida `debug`, `profiling`, `release`).

### Cargo.lock

`Cargo.toml` "qaysi versiyalar mos" ni (`thiserror = "2.0.21"`) aytadi, `Cargo.lock` esa "aynan qaysilari tanlandi" ni yozadi. Workspace'imizda u shunday boshlanadi:

```text
# This file is automatically @generated by Cargo.
# It is not intended for manual editing.
version = 4

[[package]]
name = "collector"
version = "0.1.0"
dependencies = [
 "geo-lite",
 "ingest",
]
```

Har bir paket uchun aniq versiya va (registry paketlari uchun) manba yozilgan. Cargo hujjati: lockfile build'ni deterministik qiladi: bir xil dependency'lar va versiyalar turli vaqt va mashinada. Foydasi amaliy: `git bisect` bilan xatoni topish, CI faqat yangi commit tufayli yiqilishi (tashqi yangilanish emas) va hamkorlar bir xil xatti-harakatni ko'rishi. Hujjat tavsiyasi: shubha bo'lsa `Cargo.lock`ni version control'ga qo'shing, `cargo new` ham default'da uni kuzatadi. Servis va binary uchun bu shubhasiz. Kutubxona uchun hujjat bu qarorni paketning ehtiyojiga qoldiradi.

Foydali buyruqlar: `cargo update` lockfile'ni yangilaydi (yangi mos versiyalar), `cargo update -p thiserror` bittasini, `cargo build --locked` lockfile'ni o'zgartirish kerak bo'lsa xato beradi (CI'da shu ishlatiladi), `cargo tree` va `cargo tree -e features -i geo-lite` esa kim qaysi feature'ni yoqqanini ko'rsatadi (chiqish qisqartirilgan: `collector` bo'yicha shoxlar tushirilgan):

```text
geo-lite v0.1.0 (/tmp/l36/tp/crates/geo-lite)
├── geo-lite feature "default" (command-line)
├── geo-lite feature "strict"
│   └── ingest feature "strict" (*)
└── geo-lite feature "validate"
    ├── geo-lite feature "default" (command-line) (*)
    └── geo-lite feature "strict" (*)
```

Daraxt `strict` yoqilishi sababini ko'rsatadi: `ingest feature "strict"`. Bu "nega bu dependency build'da?" savoliga javob.

## Misol: bir xil kod, ikki profile

Yuqorida overflow farqini workspace ichida ko'rdik. Endi uni "sinov" sifatida mustaqil dastur bilan mustahkamlaymiz va to'g'ri yo'lni ko'rsatamiz. Quyidagi dastur debug va release'da bir xil natijani beradi, chunki hisob `checked_add` bilan qilingan, profile'ga bog'liq faqat ataylab qo'yilgan diagnostika qatori:

```rust run
use std::hint::black_box;

fn add_liters(tank: u8, refill: u8) -> Option<u8> {
    debug_assert!(refill > 0, "refill nol bo'lmasligi kerak");
    tank.checked_add(refill)
}

fn main() {
    let tank = black_box(200u8);
    let refill = black_box(80u8);
    if cfg!(debug_assertions) {
        println!("[debug] tank={tank}, refill={refill}");
    }
    match add_liters(tank, refill) {
        Some(total) => println!("bak: {total}"),
        None => println!("bak to'lib ketdi"),
    }
}
```

```text
[debug] tank=200, refill=80
bak to'lib ketdi
```

Bu natija Playground'dagi (debug) chiqish. `rustc -O` bilan (release) birinchi qator chiqmaydi, ikkinchisi esa bir xil. `cfg!(debug_assertions)` kompilyatsiya vaqtida `true` yoki `false` ga aylanadi, shuning uchun release'da `if` tanasi butunlay olib tashlanadi. `debug_assert!` ham xuddi shunday: faqat dasturchi xatosi (`refill == 0` shartnoma buzilishi) uchun, kirish validatsiyasi uchun emas (31-dars), chunki release'da u yo'q bo'ladi. `black_box` compiler qiymatni oldindan bilib olmasligi uchun kerak: oddiy `200u8 + 80u8` yozilsa compiler overflow'ni kompilyatsiya vaqtida topib, `arithmetic_overflow` lint xatosi beradi va dastur umuman build bo'lmaydi (yuqoridagi `collector`da ham shu sababli ishlatilgan).

## Qachon qo'llamaslik kerak

- **Har bir tafsilot uchun feature.** Feature'lar kombinatsiyasi eksponensial o'sadi: 10 feature 1024 xil build. Har birini sinash mumkin emas, shuning uchun feature ko'paytirmang, haqiqiy ixtiyoriy dependency yoki og'ir imkoniyat uchun qo'ying.
- **Bir-birini istisno qiluvchi feature'lar.** Additive qoidaga zid va unification tufayli buziladi. Alohida crate yoki runtime konfiguratsiyasi yaxshiroq.
- **Feature orqali xatti-harakatni jimgina o'zgartirish.** Feature kod qo'shsin, mavjud xatti-harakatni teskarisiga o'zgartirmasin. Aks holda bitta dependency yoqqan feature butun daraxtdagi boshqa crate'larni sindiradi.
- **`--all-features` bilan CI.** U feature unification'ni yashiradi va bir-birini istisno qiluvchi kombinatsiyalarda yiqiladi. `--no-default-features`, default va tanlangan kombinatsiyalar alohida tekshirilgani yaxshi.
- **Ko'p a'zoli workspace har doim yaxshi emas.** Har yangi crate boshqaruv qo'shadi. Agar crate'lar doim birga o'zgarsa va alohida ishlatilmasa, modul yetarli (35-dars). Workspace mustaqil versiyalanadigan yoki alohida e'lon qilinadigan bo'laklar uchun.
- **`lto = "fat"` va `codegen-units = 1`ni har joyda.** Build vaqti sezilarli oshadi, foyda esa kod va yuklanishga bog'liq. Faqat o'lchov bilan (87-dars).
- **Cargo.lock'ni qo'lda tahrirlash.** Fayl Cargo tomonidan boshqariladi: versiyani o'zgartirish uchun `cargo update` ishlating.

## Boshqa tillar bilan: npm va Go

npm workspaces'da `workspaces` maydoni va yagona `package-lock.json` bor, Cargo workspace bilan g'oya bir xil. Farq: Cargo'da `[workspace.dependencies]` bilan versiyani markazlashtirish ichki, Node'da bu uchun odatda alohida vosita yoki `overrides` kerak. npm'ning `optionalDependencies` va `peerDependencies` g'oyalari Cargo features'iga qisman o'xshaydi, lekin Cargo features kodni ham shartli kompilyatsiya qiladi.

Go'da `go.work` bir nechta modulni birlashtiradi va `go.sum` lockfile vazifasini bajaradi. Go'ning build tag'lari (`//go:build`) Rust'dagi `cfg`ga mos, lekin ular dependency daraxtiga ta'sir qilmaydi. Profile tushunchasi Go'da yo'q: optimizatsiya darajasi o'zgarmaydi (`-gcflags` bilan boshqariladi), Rust'da esa dev va release orasidagi farq katta, shuning uchun "mening mashinamda ishlaydi" xatosi Rust'da profile bilan ham bog'liq bo'lishi mumkin.

## Xulosa

- Workspace bitta `Cargo.lock` va `target/`ni baham ko'radigan crate'lar to'plami. Virtual workspace'da `resolver = "3"`ni o'zingiz yozing, aks holda Cargo ogohlantiradi va `"1"` bilan ishlaydi.
- `[workspace.package]` va `[workspace.dependencies]` metadata va versiyalarni markazlashtiradi; a'zo `nom.workspace = true` bilan tanlab oladi.
- Features additive bo'lishi kerak: bir build ichida ular birlashadi (unification). Crate o'ziga kerak feature'ni o'zi e'lon qilsin, boshqa crate yoqishiga tayanmasin: `cargo build -p` bilan tekshiring.
- `dep:` optional dependency'ni aniq yoqadi; `cfg(feature = "...")` kodni shartli kompilyatsiya qiladi. `cargo tree -e features -i <crate>` kim nimani yoqqanini ko'rsatadi.
- dev va release farqi hujjatlangan: dev'da `overflow-checks` va `debug-assertions` yoqilgan, release'da yo'q. Natija profile'ga bog'liq bo'lmasligi kerak bo'lsa `checked_*` ishlating yoki profile'da `overflow-checks = true` yozing.
- Maxsus profile `inherits` bilan yaratiladi (`--profile nom`, natija `target/nom/`). `Cargo.lock`ni servis va binary uchun commit qiling, CI'da `--locked` ishlating.
