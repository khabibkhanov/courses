---
n: 37
slug: semver-api
title: "Crate nashr qilish, semver va API guidelines"
summary: "Semver va Cargo'ning versiya talablari (0.x qoidasi), qaysi o'zgarish major va qaysi biri minor ekani, #[non_exhaustive] va sealed trait bilan API'ni kelajakda o'zgartirishga tayyorlash, API Guidelines'ning asosiy qoidalari, crates.io'ga nashr qilish va yank."
duration: 45
sources:
  - id: cargo-book
    note: "Reference: SemVer Compatibility (major, minor va possibly-breaking o'zgarishlar ro'yxati), Specifying Dependencies (default va caret requirement'lar, 0.x qoidasi), Publishing on crates.io, rust-version"
  - id: api-guidelines
    note: "Naming (C-CONV, C-GETTER), Interoperability (C-COMMON-TRAITS, C-GOOD-ERR), Future proofing (C-SEALED, C-STRUCT-PRIVATE), Necessities (C-STABLE), Documentation (C-METADATA)"
  - id: rust-book
    note: "14.2 Publishing a Crate to Crates.io: metadata (description, license), nashr doimiy ekani, cargo yank"
quiz:
  - q: "Crate `1.4.2` versiyada. Quyidagi o'zgarishlardan qaysi biri major (2.0.0) talab qiladi?"
    options:
      - "Yangi public funksiya qo'shish, chunki public API yuzasi kengayadi"
      - "Barcha maydoni `pub` bo'lgan public struct'ga yana bitta `pub` maydon qo'shish"
      - "Yangi ixtiyoriy Cargo feature qo'shish, chunki build variantlari o'zgaradi"
      - "Private funksiyaning ichki algoritmini, natijasi bir xil holda, qayta yozish"
    answer: 1
    explain: "Barcha maydonlari ochiq struct'ni boshqa crate'lar struct literal bilan yaratadi. Yangi maydon qo'shilsa, ular `missing field` (E0063) xatosi oladi. Yangi public item va yangi feature minor, private ichki o'zgarish esa patch. Struct'da kamida bitta private maydon bo'lsa, maydon qo'shish minor bo'lardi."
  - q: "`Cargo.toml`da `serde_like = \"0.3.5\"` yozilgan. Cargo qaysi diapazonni qabul qiladi?"
    options:
      - ">=0.3.5, <1.0.0"
      - "Aynan 0.3.5"
      - ">=0.3.5, <0.3.6"
      - ">=0.3.5, <0.4.0"
    answer: 3
    explain: "Cargo uchun versiya talabi default'da caret: chap tomondagi birinchi nolga teng bo'lmagan komponent o'zgarmasligi kerak. 0.3.5 uchun bu `>=0.3.5, <0.4.0`. Shu sababli 0.x crate'larda minor o'zgarish (0.3 -> 0.4) breaking hisoblanadi. `0.0.3` esa faqat `>=0.0.3, <0.0.4`."
  - q: "Kutubxona `#[non_exhaustive] pub enum SensorKind { Gps, Fuel }` e'lon qildi. Boshqa crate'da `match kind { SensorKind::Gps => .., SensorKind::Fuel => .. }` yozilsa?"
    options:
      - "E0004: enum non-exhaustive, shuning uchun `match`ga albatta `_` shoxini qo'shish kerak"
      - "Kompilyatsiya bo'ladi: ikkala mavjud variant yozilgani uchun `match` to'liq hisoblanadi"
      - "Faqat `non_exhaustive_omitted_patterns` ogohlantirishi chiqadi, build davom etadi"
      - "E0639: non-exhaustive enum'ni boshqa crate'da `match` qilish butunlay taqiqlangan"
    answer: 0
    explain: "`#[non_exhaustive]` boshqa crate'lardan `match` da `_` shoxini majbur qiladi. Shunda kutubxona keyingi minor versiyada variant qo'shsa, bu downstream kodni buzmaydi. E0639 esa non-exhaustive struct'ni boshqa crate'da struct literal bilan yaratishga urinishda chiqadi."
  - q: "Sealed trait'ning maqsadi nima?"
    options:
      - "Trait'ni faqat bitta tipga implement qilishga ruxsat berish (singleton)"
      - "Trait metodlarini yashirib, downstream crate'lar ularni chaqira olmasligini ta'minlash"
      - "Downstream crate'lar trait'ni implement qila olmasin: metod qo'shish buzuvchi bo'lmaydi"
      - "Trait'dan `dyn` object yasashni taqiqlab, faqat static dispatch qoldirish"
    answer: 2
    explain: "Trait'ga non-defaulted metod qo'shish major o'zgarish, chunki downstream implementatsiyalar buziladi. Agar trait sealed bo'lsa (supertrait'i private modulda), boshqa crate unga impl yoza olmaydi, shuning uchun kutubxona trait'ni erkin kengaytira oladi. Chaqirish (metodlardan foydalanish) hamon ochiq."
  - q: "`pub fn get_lat(&self) -> f64` va `pub fn lat(&self) -> f64` dan qaysi biri API Guidelines (C-GETTER)ga mos, va `to_`/`as_`/`into_` prefikslari qanday farqlanadi?"
    options:
      - "`get_lat`; `as_` qimmat konversiya, `to_` bepul, `into_` borrowed qiymat uchun"
      - "`lat`; `as_` bepul borrow, `to_` qimmat konversiya, `into_` esa egalikni oladi"
      - "`lat`; `as_` va `to_` sinonim (ikkalasi bepul), `into_` esa faqat `From` uchun"
      - "`get_lat`; `to_` egalikni iste'mol qiladi, `into_` esa borrowed -> borrowed o'tadi"
    answer: 1
    explain: "Getter nomida `get_` yozilmaydi (alohida holatlar bundan mustasno). C-CONV: `as_` bepul va borrowed -> borrowed (`str::as_bytes`), `to_` qimmat yoki egalik yaratadigan (`to_lowercase`), `into_` qiymatni iste'mol qiladi (`String::into_bytes`)."
  - q: "Crate nashr qilindi (`cargo publish`), keyin ichida jiddiy bug topildi. Nima qilish kerak?"
    options:
      - "Versiyani o'chirib, tuzatilgan kodni aynan shu raqam bilan qayta nashr etish"
      - "`cargo yank` qilish kifoya: u kodni crates.io'dan butunlay o'chirib tashlaydi"
      - "Hech narsa: nashr o'zgarmas va eski versiyani tanlovdan olib tashlash imkoni yo'q"
      - "Tuzatilgan yangi versiya chiqarish va eski buzuq versiyani `cargo yank` qilish"
    answer: 3
    explain: "Nashr doimiy: versiyani qayta yozib yoki o'chirib bo'lmaydi. `cargo yank` yangi `Cargo.lock`lar uchun versiyani yashiradi, mavjudlari ishlashda davom etadi. Yank kodni o'chirmaydi: tasodifan yuklangan sirni (token, parol) darhol almashtirish kerak."
task:
  title: "API'ni kelajakdagi o'zgarishlarga tayyorlash"
  prompt: |
    `api` moduli kutubxona vazifasini bajaradi (`consumer` esa uning mijozi). Hozirgi dizaynda har bir kelajakdagi o'zgarish breaking change bo'ladi: `Reading` maydonlari ochiq, `Alert` enum'iga variant qo'shib bo'lmaydi va `Sink` trait'ini har kim implementatsiya qila oladi.

    Vazifa:
    - `Reading` maydonlarini private qiling, `Reading::new(vehicle_id, liters)` konstruktor va `vehicle_id()` hamda `liters()` getter'larini qo'shing (`get_` prefiksi yo'q).
    - `Alert` enum'iga `#[non_exhaustive]` qo'shing. (Bitta crate ichida bu hali ta'sir qilmaydi: u faqat boshqa crate'dan ko'rinadi, shuning uchun mashqda faqat atribut yoziladi.)
    - `Sink` trait'ini sealed qiling: private `mod private { pub trait Sealed {} }` yarating, `Sink: private::Sealed` bo'lsin va `Threshold` uchun `Sealed`ni implementatsiya qiling. `Threshold`ning maydoni ham private bo'lsin, `Threshold::new(f64)` qo'shing.
    - `consumer`ni faqat ochiq API bilan ishlaydigan qilib o'zgartiring: struct literal va o'zining `Sink` implementatsiyasi bo'lmasin (sealed trait'ni implementatsiya qilib bo'lmaydi).
  lang: rust
  starter: |
    mod api {
        pub struct Reading {
            pub vehicle_id: u32,
            pub liters: f64,
        }

        #[derive(Debug)]
        pub enum Alert {
            Low,
            Critical,
        }

        pub trait Sink {
            fn accept(&self, reading: &Reading) -> Option<Alert>;
        }

        pub struct Threshold(pub f64);

        impl Sink for Threshold {
            fn accept(&self, reading: &Reading) -> Option<Alert> {
                if reading.liters < self.0 / 2.0 {
                    Some(Alert::Critical)
                } else if reading.liters < self.0 {
                    Some(Alert::Low)
                } else {
                    None
                }
            }
        }
    }

    mod consumer {
        use super::api::{Alert, Reading, Sink, Threshold};

        struct Silent;

        impl Sink for Silent {
            fn accept(&self, _reading: &Reading) -> Option<Alert> {
                None
            }
        }

        pub fn run() {
            let reading = Reading {
                vehicle_id: 17,
                liters: 8.0,
            };
            println!(
                "{}: {:?}",
                reading.vehicle_id,
                Threshold(20.0).accept(&reading)
            );
            println!("{:?}", Silent.accept(&reading));
        }
    }

    fn main() {
        consumer::run();
    }
  solution: |
    mod api {
        mod private {
            pub trait Sealed {}
        }

        pub struct Reading {
            vehicle_id: u32,
            liters: f64,
        }

        impl Reading {
            pub fn new(vehicle_id: u32, liters: f64) -> Reading {
                Reading { vehicle_id, liters }
            }

            pub fn vehicle_id(&self) -> u32 {
                self.vehicle_id
            }

            pub fn liters(&self) -> f64 {
                self.liters
            }
        }

        #[derive(Debug)]
        #[non_exhaustive]
        pub enum Alert {
            Low,
            Critical,
        }

        pub trait Sink: private::Sealed {
            fn accept(&self, reading: &Reading) -> Option<Alert>;
        }

        pub struct Threshold(f64);

        impl Threshold {
            pub fn new(liters: f64) -> Threshold {
                Threshold(liters)
            }
        }

        impl private::Sealed for Threshold {}

        impl Sink for Threshold {
            fn accept(&self, reading: &Reading) -> Option<Alert> {
                if reading.liters() < self.0 / 2.0 {
                    Some(Alert::Critical)
                } else if reading.liters() < self.0 {
                    Some(Alert::Low)
                } else {
                    None
                }
            }
        }
    }

    mod consumer {
        use super::api::{Reading, Sink, Threshold};

        pub fn run() {
            let reading = Reading::new(17, 8.0);
            println!(
                "{}: {:?}",
                reading.vehicle_id(),
                Threshold::new(20.0).accept(&reading)
            );
        }
    }

    fn main() {
        consumer::run();
    }
  solutionNotes: |
    - Private maydon va `new` bilan keyinchalik `Reading`ga maydon qo'shsangiz (masalan, `timestamp`), mijoz kodi buzilmaydi: u struct literal yoza olmaydi. Bu C-STRUCT-PRIVATE qoidasi va semver'dagi "ochiq maydon qo'shish major" qoidasining oldini oladi.
    - `#[non_exhaustive]` `Alert`ga yangi variant (`Offline`) qo'shishni minor o'zgarishga aylantiradi: boshqa crate'dagi `match`lar baribir `_` shoxiga ega bo'ladi.
    - Sealed pattern: `private` moduli `api` ichida private, shuning uchun `consumer` `Sealed`ni nomlay olmaydi va `impl Sink for Silent` E0277 beradi (`the trait bound Silent: Sealed is not satisfied`). Sink'ga yangi metod qo'shish endi breaking emas.
    - `Threshold(f64)` maydoni private: tashqaridan `Threshold(20.0)` yozib bo'lmaydi, `Threshold::new` yagona yo'l. Boshqa `Sink` turini kutubxonaning o'zi qo'shadi.
    - Mijoz `Silent` kabi o'z sink'ini yozolmaydi. Bu sealed trait'ning narxi: kengayish imkoniyatini kamaytiradi, shuning uchun u faqat trait'ni kutubxona o'zi boshqarishi kerak bo'lganda ishlatiladi.
  checklist:
    - "`Reading` maydonlari private, `new` va `vehicle_id()`/`liters()` getter'lar bor"
    - "`Alert` `#[non_exhaustive]` bilan belgilangan"
    - "`Sink: private::Sealed` va `Threshold` uchun `Sealed` implementatsiyasi bor"
    - "`Threshold` maydoni private, `Threshold::new` bor"
    - "`consumer` struct literal ishlatmaydi va o'z `Sink`ini yozmaydi, dastur kompilyatsiya bo'ladi"
---

## Muammo

Kutubxona yozganingizda ikkinchi tomon paydo bo'ladi: sizning kodingizga boshqalar tayanadi. Bugun yozgan public funksiya, struct yoki enum ertaga o'zgartirmoqchi bo'lsangiz, kimdir uning bir-ikki oy oldingi shaklini kodiga qotirgan bo'ladi. Muammo ikki tomonlama. Agar hech narsani o'zgartira olmasangiz, kutubxona rivojlanmaydi. Agar xohlaganingizcha o'zgartirsangiz, har bir yangilanish foydalanuvchining build'ini buzadi va ular yangilanishdan qo'rqa boshlaydi.

Bu muammoni hal qilish uchun ikki narsa kerak: umumiy til (versiya raqami nimani va'da qiladi) va API'ni shu va'daga mos qilib loyihalash vositalari. Til: semantic versioning (semver). Vositalar: private maydonlar (35-dars), `#[non_exhaustive]`, sealed trait'lar va Rust API Guidelines. Node.js'da `package.json`dagi `^1.2.3` shunga o'xshash, lekin Rust compiler'i ko'proq narsani tekshiradi: ko'p breaking change'lar oddiy kompilyatsiya xatosi sifatida ko'rinadi (quyida E0063, E0004, E0639). Bu darsda ularni ongli ravishda hosil qilib, nima uchun major kerakligini ko'ramiz.

## Asosiy g'oya

### Semver va Cargo

Semver versiya raqamini `MAJOR.MINOR.PATCH` deb talqin qiladi: PATCH xatolarni tuzatadi, MINOR orqaga mos yangi imkoniyat qo'shadi, MAJOR orqaga mos bo'lmagan o'zgarish bildiradi. Cargo bu va'daga tayanadi: dependency'ni `serde_like = "1.2.3"` deb yozsangiz, Cargo "1.2.3 dan katta yoki teng, lekin 2.0.0 dan kichik" versiyalarni qabul qiladi. Cargo hujjatidagi qoida: versiyalar mos hisoblanadi, agar ularning chap tomondagi birinchi nolga teng bo'lmagan komponenti bir xil bo'lsa. Shuning uchun:

- `1.2.3` -> `>=1.2.3, <2.0.0`
- `0.2.3` -> `>=0.2.3, <0.3.0`
- `0.0.3` -> `>=0.0.3, <0.0.4`

Bu semver'ning o'zidan farq qiladi (u 1.0.0 gacha hamma narsani beqaror deb hisoblaydi). Amaliy xulosa: 0.x crate'da 0.2 -> 0.3 o'tish breaking hisoblanadi, 0.0.x esa har bir versiyani alohida major deb ko'radi. Shu sababli kutubxona jiddiy foydalanilsa 1.0.0 ga chiqish foydali: shundan keyin minor yangilanishlar xavfsiz.

Boshqa talab shakllari ham bor: `~1.2.3` (`>=1.2.3, <1.3.0`), `1.*`, `>=1.2, <1.5`, `=1.2.3` (aniq). Default (caret) deyarli har doim to'g'ri tanlov, `=` esa boshqa dependency'lar bilan to'qnashuv chiqarishi mumkin. Cargo bitta crate'ning bir nechta major versiyasini birga ishlatishi mumkin, lekin ularning tiplari bir-biriga mos kelmaydi: shu sababli public API'dagi dependency tiplari (masalan, `tokio::Runtime` ni qaytaradigan funksiya) sizning versiyalash qaroringizga ta'sir qiladi (C-STABLE: barqaror crate'ning public dependency'lari ham barqaror bo'lishi kerak).

### Qaysi o'zgarish major

Cargo hujjati "SemVer Compatibility" bo'limida ro'yxat beradi. Asosiy qoidalar:

- **Major**: public elementni olib tashlash yoki nomini o'zgartirish; funksiya parametrlarini qo'shish/olish; funksiya signaturasini o'zgartirish; barcha maydonlari ochiq struct'ga maydon qo'shish; enum'ga variant qo'shish (agar `non_exhaustive` bo'lmasa); trait'ga defaultsiz element qo'shish; generic bound'ni qattiqlashtirish; mavjud enum/struct'ga keyinchalik `non_exhaustive` qo'shish; Cargo feature'ni olib tashlash.
- **Minor**: yangi public element qo'shish; struct'da kamida bitta private maydon bo'lsa, private maydon qo'shish yoki olish; bound'ni yumshatish; yangi Cargo feature qo'shish; yangi dependency qo'shish.
- **Possibly-breaking**: trait'ga defaulted element qo'shish, inherent element qo'shish, minimal Rust versiyasini o'zgartirish. Bular loyiha qaroriga bog'liq.

Hujjat bu qoidalar ko'rsatma, qat'iy qonun emas deb ham aytadi, chunki deyarli har bir o'zgarish ba'zi kod uchun xavf tug'diradi. Mana ikkita major o'zgarishni jonli ko'ramiz. Kutubxona `fleet-api` ikki crate'li workspace'da (35-36-darslardagi tuzilma), `app` esa uning mijozi:

```rust
// fleet-api/src/lib.rs (1.0.0)
#[derive(Debug)]
pub struct Point {
    pub lat: f64,
    pub lon: f64,
}

pub enum Status {
    Online,
    Offline,
}
```

```rust
// app/src/main.rs
use fleet_api::{Point, Status};

fn label(status: Status) -> &'static str {
    match status {
        Status::Online => "ishlayapti",
        Status::Offline => "o'chiq",
    }
}

fn main() {
    let p = Point {
        lat: 41.31,
        lon: 69.24,
    };
    println!("{p:?} {}", label(Status::Online));
}
```

Bu kod kompilyatsiya bo'ladi. Endi kutubxona "kichik yaxshilanish" qiladi: `Point`ga `pub alt: f64` maydoni va `Status`ga `Maintenance` varianti qo'shiladi. `app` kodi o'zgarmagan holda build qilinsa:

```text
error[E0063]: missing field `alt` in initializer of `Point`
  --> app/src/main.rs:11:13
   |
11 |     let p = Point {
   |             ^^^^^ missing `alt`

error[E0004]: non-exhaustive patterns: `Status::Maintenance` not covered
  --> app/src/main.rs:4:11
   |
 4 |     match status {
   |           ^^^^^^ pattern `Status::Maintenance` not covered
   |
note: `Status` defined here
  --> fleet-api/src/lib.rs:31:1
   |
31 | pub enum Status {
   | ^^^^^^^^^^^^^^^
...
34 |     Maintenance,
   |     ----------- not covered
```

Ikkala xato ham downstream kodda chiqdi, kutubxonaning o'zida emas (chiqish qisqartirilgan: compiler yana `help` tavsiyalarini ham beradi). Bu semver'ning kompilyatsiya darajasidagi ma'nosi: bu o'zgarish `fleet-api 1.1.0` emas, `2.0.0` bo'lishi kerak. Kutubxona muallifi uchun muammo shuki, bu xatolarni o'zi build qilganda ko'rmaydi: uning testlari o'tadi. Ko'rish uchun mijoz kodi kerak yoki avtomatik vosita, masalan uchinchi tomon `cargo-semver-checks`, u public API'ni versiyalar orasida solishtiradi.

## Chuqurroq: API'ni evolyutsiyaga tayyorlash

Major'ni kamdan-kam chiqarish uchun dastlabki dizaynda "o'sish uchun joy" qoldirish kerak. Rust uchta asosiy vositani beradi.

### Private maydonlar va konstruktor

Yuqoridagi `Point`ning muammosi: maydonlar ochiq, shuning uchun struct literal ommaviy. C-STRUCT-PRIVATE: struct'larning maydonlari private bo'lsin, chunki ochiq maydon ikki narsani qotiradi: ichki tuzilma va invariantni tekshirish imkoniyatini yo'qotish. Konstruktor (`new`) va getter (`lat()`) bilan maydon qo'shish minor o'zgarishga aylanadi. Hujjat ro'yxatida aynan shu: "kamida bitta private maydon bo'lsa, private maydon qo'shish minor". Istisno: oddiy passiv ma'lumot struct'lari (C uslubidagi), ularda ochiq maydon to'g'ri.

### #[non_exhaustive]

Atribut tipni "kelajakda o'zgarishi mumkin" deb belgilaydi. Boshqa crate'dan quyidagi cheklovlar paydo bo'ladi: enum'da `match` `_` shoxini talab qiladi; struct'ni struct literal bilan yaratib bo'lmaydi. Kutubxona:

```rust
// fleet-api/src/lib.rs
#[derive(Debug)]
#[non_exhaustive]
pub enum SensorKind {
    Gps,
    Fuel,
}

#[derive(Debug)]
#[non_exhaustive]
pub struct Settings {
    pub interval_sec: u32,
    pub name: String,
}

impl Settings {
    pub fn new(name: &str) -> Settings {
        Settings {
            interval_sec: 30,
            name: name.to_string(),
        }
    }
}
```

Mijoz `match`ni wildcard'siz yozsa va struct literal bilan `Settings` yaratsa:

```rust
// app/src/main.rs
use fleet_api::{SensorKind, Settings};

fn describe(kind: SensorKind) -> &'static str {
    match kind {
        SensorKind::Gps => "gps",
        SensorKind::Fuel => "yoqilg'i",
    }
}

fn main() {
    let settings = Settings {
        interval_sec: 5,
        name: "asosiy".to_string(),
    };
    println!("{settings:?} {}", describe(SensorKind::Gps));
}
```

```text
error[E0639]: cannot create non-exhaustive struct using struct expression
  --> app/src/main.rs:11:20
   |
11 |       let settings = Settings {
   |  ____________________^
12 | |         interval_sec: 5,
13 | |         name: "asosiy".to_string(),
14 | |     };
   | |_____^

error[E0004]: non-exhaustive patterns: `_` not covered
 --> app/src/main.rs:4:11
  |
4 |     match kind {
  |           ^^^^ pattern `_` not covered
  |
note: `SensorKind` defined here
 --> fleet-api/src/lib.rs:3:1
  |
3 | pub enum SensorKind {
  | ^^^^^^^^^^^^^^^^^^^
  = note: the matched value is of type `SensorKind`
  = note: `SensorKind` is marked as non-exhaustive, so a wildcard `_` is necessary to match exhaustively
```

Compiler sababni o'zi aytadi: "marked as non-exhaustive, so a wildcard `_` is necessary". Mijoz kodi endi `_ => ...` bilan yoziladi va kutubxona `SensorKind::Temperature` qo'shsa, bu minor o'zgarish. Struct uchun yo'l: `Settings::new("asosiy")` va keyingi maydonlar `Default` yoki builder orqali. Narxi: foydalanuvchi har bir `match`da keraksiz `_` yozadi. Cargo hujjati bir muhim qoidani eslatadi: mavjud tipga keyinroq `non_exhaustive` qo'shish o'zi major o'zgarish. Demak, uni birinchi nashrdan qo'yish kerak.

### Sealed trait

Trait'ga non-defaulted metod qo'shish major o'zgarish: har bir downstream `impl` buziladi. Agar trait'ni faqat kutubxonaning o'zi implementatsiya qilsa, uni sealed qilish kerak (C-SEALED). Supertrait private modulda turadi, tashqaridan implementatsiya qilib bo'lmaydi, lekin metodlarini chaqirish mumkin:

```rust
// fleet-api/src/lib.rs
mod private {
    pub trait Sealed {}
}

pub trait Sensor: private::Sealed {
    fn id(&self) -> u32;

    fn label(&self) -> String {
        format!("datchik-{}", self.id())
    }
}

pub struct Gps(pub u32);

impl private::Sealed for Gps {}

impl Sensor for Gps {
    fn id(&self) -> u32 {
        self.0
    }
}
```

Mijoz o'z `Sensor`ini yozmoqchi bo'lsa:

```rust
// app/src/main.rs
use fleet_api::{Gps, Sensor};

struct Thermometer;

impl Sensor for Thermometer {
    fn id(&self) -> u32 {
        99
    }
}

fn main() {
    println!("{}", Gps(7).label());
    println!("{}", Thermometer.label());
}
```

```text
error[E0277]: the trait bound `Thermometer: fleet_api::private::Sealed` is not satisfied
  --> app/src/main.rs:5:17
   |
 5 | impl Sensor for Thermometer {
   |                 ^^^^^^^^^^^ unsatisfied trait bound
   |
note: required by a bound in `Sensor`
  --> fleet-api/src/lib.rs:5:19
   |
 5 | pub trait Sensor: private::Sealed {
   |                   ^^^^^^^^^^^^^^^ required by this bound in `Sensor`
   = note: `Sensor` is a "sealed trait", because to implement it you also need to implement `fleet_api::private::Sealed`, which is not accessible; this is usually done to force you to use one of the provided types that already implement it
```

Compiler "sealed trait" atamasini o'zi ishlatadi. Bu pattern trait'ni erkin kengaytirishga imkon beradi, lekin foydalanuvchining o'z tipi uchun implementatsiya qilish imkonini oladi: shuning uchun faqat trait kutubxonaning ichki tuzilmasi bo'lganda ishlating.

## Misol: yaxshi tuzilgan public API

Bu qoidalarni yig'ib, kichik "litr" tipi uchun API yozamiz. U C-COMMON-TRAITS (`Debug`, `Clone`, `Copy`, `PartialEq`, `PartialOrd`, `Default`, `Display`, `FromStr`), C-GOOD-ERR (xato tipi `Error` va `Display` bilan), C-CONV (`to_milliliters`), C-GETTER (`value`, `get_` yo'q), C-STRUCT-PRIVATE (private maydon, `new` validatsiya qiladi) va standart konversiya trait'lariga (`From<Liters> for f64`, 27-dars) amal qiladi:

```rust run
use std::error::Error;
use std::fmt;
use std::str::FromStr;

#[derive(Debug, Clone, Copy, PartialEq, PartialOrd, Default)]
pub struct Liters(f64);

#[derive(Debug, PartialEq, Eq)]
#[non_exhaustive]
pub enum LitersError {
    Negative,
    NotANumber,
}

impl fmt::Display for LitersError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            LitersError::Negative => f.write_str("litr manfiy bo'lishi mumkin emas"),
            LitersError::NotANumber => f.write_str("litr son emas"),
        }
    }
}

impl Error for LitersError {}

impl Liters {
    pub fn new(value: f64) -> Result<Liters, LitersError> {
        if value.is_nan() {
            Err(LitersError::NotANumber)
        } else if value < 0.0 {
            Err(LitersError::Negative)
        } else {
            Ok(Liters(value))
        }
    }

    pub fn value(&self) -> f64 {
        self.0
    }

    pub fn to_milliliters(&self) -> u64 {
        (self.0 * 1000.0).round() as u64
    }
}

impl FromStr for Liters {
    type Err = LitersError;

    fn from_str(text: &str) -> Result<Liters, LitersError> {
        let value = text
            .trim()
            .parse::<f64>()
            .map_err(|_| LitersError::NotANumber)?;
        Liters::new(value)
    }
}

impl From<Liters> for f64 {
    fn from(liters: Liters) -> f64 {
        liters.0
    }
}

impl fmt::Display for Liters {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{} l", self.0)
    }
}

fn main() {
    let tank: Liters = "42.5".parse().unwrap();
    println!("{tank} = {} ml", tank.to_milliliters());
    println!("{:?}", "-3".parse::<Liters>());
    println!("{:?}", "abc".parse::<Liters>());
    println!("{:?}", Liters::default());
    let raw: f64 = tank.into();
    println!("{raw}");
    match Liters::new(-1.0) {
        Err(LitersError::Negative) => println!("rad etildi"),
        Err(other) => println!("boshqa: {other}"),
        Ok(l) => println!("{l}"),
    }
}
```

```text
42.5 l = 42500 ml
Err(Negative)
Err(NotANumber)
Liters(0.0)
42.5
rad etildi
```

Bu kod `clippy` ogohlantirishisiz o'tdi (lokal tekshirilgan). Tanlovlar sababi:

- **`Liters(f64)` private maydon.** Manfiy yoki NaN qiymat tipga kira olmaydi. `new` yagona yo'l, `FromStr` ham shunga tayanadi: validatsiya bir joyda.
- **`to_milliliters` va `value`.** `to_` prefiksi hisob (aylantirish) qilinishini bildiradi, `value` esa shunchaki o'qiydi (`get_value` emas). `into_` kerak emas: `Liters` `Copy`, shuning uchun `From<Liters> for f64` yetarli.
- **`LitersError` `#[non_exhaustive]`.** Yangi xato turi (masalan, `TooLarge`) qo'shish minor bo'ladi. Bitta crate ichida u ta'sir qilmaydi, shuning uchun yuqoridagi `match`da `Err(other)` shoxi bor: bu mijoz kodi qanday ko'rinishini ko'rsatadi.
- **`FromStr`.** `"42.5".parse::<Liters>()` kutubxonaning o'z tipi uchun standart yo'l: foydalanuvchi alohida funksiya nomini eslab qolishi shart emas.

Nashrdan oldin `Cargo.toml` metadata'ni to'ldirish kerak (C-METADATA). Book: `description` va `license` majburiy, ular yo'q bo'lsa crates.io nashrni rad etadi. Mana to'liq manifest va `cargo package` natijasi (offline; lokal tekshirilgan):

```toml
# Cargo.toml
[package]
name = "fleet-units"
version = "0.1.0"
edition = "2024"
rust-version = "1.85"
description = "Avtopark telemetriyasi uchun birlik konversiyalari"
license = "MIT OR Apache-2.0"
repository = "https://example.com/fleet/fleet-units"
readme = "README.md"
keywords = ["telemetry", "units"]
categories = ["science"]
```

```text
   Packaging fleet-units v0.1.0 (/tmp/l37/pk)
    Packaged 5 files, 1.5KiB (947B compressed)
   Verifying fleet-units v0.1.0 (/tmp/l37/pk)
   Compiling fleet-units v0.1.0 (/tmp/l37/pk/target/package/fleet-units-0.1.0)
    Finished `dev` profile [unoptimized + debuginfo] target(s) in 0.02s
```

`cargo package` `.crate` arxivini yig'adi va uni toza papkada qayta kompilyatsiya qilib tekshiradi (`Verifying`): shu bosqichda git'da bor, lekin arxivga tushmagan fayl yetishmasligi aniqlanadi. Metadata bo'lmasa shunday ogohlantirish chiqadi (yuqoridagi manifestning faqat `[package]` minimal versiyasi uchun):

```text
warning: manifest has no description, license, license-file, documentation, homepage or repository
  |
  = note: see https://doc.rust-lang.org/cargo/reference/manifest.html#package-metadata for more info
```

`rust-version = "1.85"` minimal qo'llab-quvvatlanadigan Rust versiyasini (MSRV) e'lon qiladi. Uni ko'tarish possibly-breaking hisoblanadi, shuning uchun qaror ongli bo'lsin va changelog'ga yozilsin (C-RELNOTES). Nashr: `cargo publish --dry-run` (tarmoq kerak; hamma tekshiruv, yuklamaydi), keyin `cargo publish`. Book ogohlantiradi: nashr doimiy, versiyani qayta yozib yoki o'chirib bo'lmaydi, chunki crates.io barcha build'lar ishlashi uchun arxiv vazifasini bajaradi. Jiddiy xato topilsa: yangi versiya chiqarib, eskisini `cargo yank --vers 1.0.1` qilinadi. Yank yangi `Cargo.lock`lar uchun versiyani yashiradi, mavjud lockfile'lar ishlashda davom etadi, kod esa o'chmaydi: tasodifan yuklangan sirni almashtirish kerak.

## Qachon qo'llamaslik kerak

- **Hamma narsani `non_exhaustive` va sealed qilish.** Har bir `match`da `_` yozish va trait'ni implementatsiya qila olmaslik foydalanuvchi uchun narx. Faqat o'sishi kutilgan tiplarga (xato enum'lari, konfiguratsiya, kutubxona boshqaradigan trait'lar). Ichki ilova kodida kerak emas: u yerda butun kod sizniki, compiler ishlatilish joylarini ko'rsatadi.
- **Ilova (binary) uchun semver.** Servis hech kimning dependency'si bo'lmasa, uning versiya raqami semver va'dasi emas, release belgisi. Semver qoidalarini kutubxona va ichki umumiy crate'larga qo'llang.
- **0.x da hamma narsani o'zgartirish.** 0.x o'zgarish erkinligini beradi, lekin foydalanuvchilar baribir `0.3 -> 0.4`ni ko'taradi. Ko'p foydalanilsa, 1.0 ga chiqish va va'dani aniq qilish yaxshiroq.
- **Qayta nashr qilish.** Bug'li versiyani "jimgina" qayta yuklashga urinmang: bunday imkon yo'q. Doim yangi patch raqami.
- **API Guidelines'ni kodga mexanik tatbiq qilish.** Ular ko'rsatma, qonun emas: har bir tip uchun `Copy`, `Default`, `Ord` implementatsiya qilish ba'zan noto'g'ri (masalan, `Default` mantiqiy qiymat bermasa). Qoidalarni nima uchun mavjudligini tushunib qo'llang.
- **Qaramlikni public API'da ochish.** Funksiya `reqwest::Client` qabul qilsa, `reqwest`ning major versiyasi sizniki ham bo'ladi. Ichki dependency'ni newtype bilan yashiring (C-NEWTYPE-HIDE) yoki ongli ravishda ochiq qoldiring.

## Boshqa tillar bilan: npm va Go

npm'da `^1.2.3` Cargo'ning default talabiga o'xshaydi, lekin npm 0.x versiyalarni ham xuddi shunday (`^0.2.3` -> `<0.3.0`) hisoblaydi va Cargo qoidasi bilan mos. Farq: JavaScript'da breaking change ko'pincha run vaqtida bilinadi, Rust'da esa ko'p holatda mijoz kodi kompilyatsiya bo'lmaydi (yuqoridagi E0063, E0004): bu xavfsizroq, lekin muallif uchun xato mijoz tomonida chiqishi muammo.

Go'da semver modul yo'liga kiradi: major 2 dan boshlab import yo'li `/v2` bilan tugaydi, shuning uchun bir loyiha ikkala major'ni qasddan ishlata oladi. Cargo bir crate'ning ikki major versiyasini birga qabul qiladi, lekin ularning tiplari mos kelmaydi, shuning uchun public API'da dependency tiplarini ochish xavfli (C-STABLE). Go compatibility va'dasi (1-dars Go kursida) til darajasida, Rust'da esa har bir crate o'z va'dasini beradi.

## Xulosa

- Cargo versiya talabi default'da caret: chap tomondagi birinchi nolga teng bo'lmagan komponent o'zgarmasligi kerak. `1.2.3` -> `<2.0.0`, `0.2.3` -> `<0.3.0`, `0.0.3` -> `<0.0.4`.
- Major: public elementni olib tashlash, signatura o'zgartirish, ochiq maydonli struct'ga maydon qo'shish, `non_exhaustive`siz enum'ga variant qo'shish, trait'ga defaultsiz element qo'shish. Minor: yangi public element, yangi feature.
- Private maydon va konstruktor, `#[non_exhaustive]` (boshqa crate'dan `match`da `_` majbur, struct literal taqiqlanadi) va sealed trait API'ni kelajakda minor o'zgarishlar bilan kengaytirishga imkon beradi. Mavjud tipga keyinroq `non_exhaustive` qo'shish o'zi major.
- API Guidelines: `as_` bepul, `to_` qimmat, `into_` iste'mol qiladi; getter'da `get_` yo'q; tiplar `Debug`, `Clone`, `PartialEq`, `Display`, `FromStr` kabi umumiy trait'larni implementatsiya qilsin; xato tiplari `Error + Send + Sync`.
- `cargo package` arxivni yig'ib toza papkada tekshiradi; `description` va `license` majburiy; `rust-version` MSRV'ni e'lon qiladi.
- Nashr doimiy. Xatoli versiya uchun yangi patch va `cargo yank`; yank kodni o'chirmaydi va sirni himoya qilmaydi.
