---
n: 35
slug: modul-tizimi
title: "Modul tizimi: mod, use, pub, visibility va fayl tuzilishi"
summary: "Package, crate va module farqi, mod bilan modul daraxti qurilishi, absolute va relative path'lar (crate, self, super), use va pub use, private default va pub(crate), pub(super), struct maydonlari privacy'si, modullarni fayllarga bo'lish va haqiqiy privacy xatolarini o'qish."
duration: 45
sources:
  - id: rust-book
    note: "7-bob: 7.1 Packages and Crates, 7.2 modullar va privacy, 7.3 path'lar, 7.4 use kalit so'zi, 7.5 modullarni fayllarga ajratish (mod.rs eski uslubi)"
  - id: rust-ref
    note: "Visibility and Privacy bo'limi: private element joriy modul va uning avlodlariga ko'rinadi; pub(crate), pub(super), pub(self), pub(in path)"
  - id: edition-guide
    note: "Rust 2018 bo'limi: Path and module system changes (crate:: yo'llari, extern crate kerak emasligi, pub(in path) yo'llari crate, self, super bilan boshlanishi)"
quiz:
  - q: "`src/lib.rs`da `mod validation;` yo'q, lekin `src/telemetry/gps.rs`da `use crate::validation::lat_in_range;` bor va `src/validation.rs` fayli mavjud. Nima bo'ladi?"
    options:
      - "Kompilyatsiya bo'ladi: Cargo `src/` ichidagi hamma `.rs` faylni modul qilib qo'shadi"
      - "E0432: fayl `mod validation;`siz modul daraxtiga kirmaydi"
      - "Kompilyatsiya bo'ladi: `use crate::validation` faylni topib, modulni o'zi e'lon qiladi"
      - "E0603: fayl topiladi, lekin u `pub` e'lon qilinmagani uchun private"
    answer: 1
    explain: "`mod` fayl yuklash amali (include) emas, modul daraxtiga qo'shish e'loni. Fayl `mod validation;` bilan e'lon qilinmaguncha kompilyator uni ko'rmaydi. `use` esa hech qachon fayl yuklamaydi, faqat mavjud nom uchun qisqa yo'l beradi."
  - q: "`mod billing { pub mod tax { pub(super) fn vat(x: u64) -> u64 { x * 12 / 100 } } }` berilgan. `vat` ni qayerdan chaqirib bo'ladi?"
    options:
      - "Butun crate'dan: `super` bu yerda crate ildizini anglatadi, chunki `billing` ildizda"
      - "Faqat `tax` moduli va uning ichidagi bola modullardan turib"
      - "Faqat `billing` moduli va uning avlodlaridan turib"
      - "Boshqa crate'lardan ham: `tax` moduli `pub`, funksiyada esa `pub` so'zi bor"
    answer: 2
    explain: "`pub(super)` elementni ota modulga (`billing`) ko'rinadigan qiladi. Private element joriy modul va uning avlodlariga ko'rinadi, shuning uchun `billing` ichidagi barcha modullar ham `vat`ni ko'radi. Crate ildizidan chaqirsangiz E0603 chiqadi."
  - q: "Struct `pub struct GpsPoint { pub vehicle_id: u32, lat: f64, lon: f64 }` kutubxona crate'ida. Boshqa crate'dan `GpsPoint { vehicle_id: 1, lat: 1.0, lon: 2.0 }` yozsak?"
    options:
      - "Ishlaydi: struct `pub` bo'lgani uchun uning barcha maydonlariga yozish ham ochiq"
      - "Ishlaydi, chunki literal yaratishda private maydonlarga bir marta yozishga ruxsat bor"
      - "E0616: faqat `vehicle_id` yoziladi, qolgan maydonlar avtomatik `0.0` qiymat oladi"
      - "E0451: `lat` va `lon` private, shuning uchun tashqarida struct literal yozib bo'lmaydi"
    answer: 3
    explain: "Struct'ning `pub` bo'lishi maydonlarini ochmaydi. Bitta private maydon bo'lsa ham tashqaridan struct literal yozib bo'lmaydi (E0451), maydonni o'qish esa E0616 beradi. Bu konstruktor va getter orqali invariantni (masalan, koordinata diapazoni) saqlashning asosiy vositasi."
  - q: "`pub use telemetry::gps::GpsPoint;` (crate ildizida) nima beradi?"
    options:
      - "`GpsPoint`ni `crate::GpsPoint` yo'li bilan ham ochadi (re-export)"
      - "`gps` modulini va uning ichidagi barcha elementlarni tashqi crate'larga public qiladi"
      - "`src/telemetry/gps.rs` faylini yuklab, `GpsPoint`ni modul daraxtiga qo'shadi"
      - "`GpsPoint` ta'rifini crate ildiziga ko'chiradi: eski `telemetry::gps` yo'li yopiladi"
    answer: 0
    explain: "`pub use` (re-export) nomni boshqa yo'l orqali ochadi. Kutubxona ichki modul tuzilishini yashirib, tekis public API beradi. Ichki fayllarni qayta joylashtirsangiz, `pub use` yo'li barqaror qoladi."
  - q: "Quyidagi qaysi biri to'g'ri? \"Bola modul ota modulning private funksiyasini chaqira oladi.\""
    options:
      - "Noto'g'ri: private element faqat o'zi e'lon qilingan modul ichida ko'rinadi, bolada emas"
      - "To'g'ri, lekin ota funksiyaga `pub(super)` yozilgan bo'lsagina"
      - "To'g'ri: private element modulning o'ziga va barcha avlodlariga ko'rinadi"
      - "Noto'g'ri: bola modul ota modulda faqat `pub` yoki `pub(crate)` elementlarni ko'radi"
    answer: 2
    explain: "Rust'da privacy modul daraxti bo'yicha ishlaydi: element e'lon qilingan modul va uning descendant'lari uni ko'radi. Shuning uchun `fuel.rs` (bola) `telemetry.rs`dagi private `describe()`ni `use super::describe;` bilan oladi, tashqi crate esa ololmaydi."
  - q: "`src/telemetry.rs` va `src/telemetry/gps.rs` bor. `gps` modulini qayerda e'lon qilish kerak?"
    options:
      - "`src/lib.rs`da `mod gps;` deb: barcha fayl modullari crate ildizida e'lon qilinadi"
      - "`src/telemetry.rs` faylining o'zida: `mod gps;` yoki `pub mod gps;` deb"
      - "`src/telemetry/gps.rs`ning o'zida: fayl boshiga `mod gps;` yoziladi"
      - "Hech qayerda: `telemetry/` papkasidagi fayl avtomatik bola modul bo'ladi"
    answer: 1
    explain: "Modul e'loni modul daraxtidagi joyini belgilaydi, fayl yo'li esa shu joy bilan mos kelishi kerak. `gps` `telemetry`ning bolasi, shuning uchun `telemetry.rs`da e'lon qilinadi va fayl `src/telemetry/gps.rs` bo'ladi. `lib.rs`da e'lon qilinsa, compiler `src/gps.rs`ni qidiradi."
task:
  title: "Account'ni module va privacy bilan himoyalash"
  prompt: |
    Hisob (`Account`) maydonlari ochiq: istalgan kod `balance_cents`ni to'g'ridan-to'g'ri o'zgartirib, balansni manfiyga tushirib yuboradi (`main`da shu ko'rinadi). `validate_amount` ham keraksiz ochiq.

    Vazifa (hammasi bitta fayl ichida, `mod account` bilan):
    - `balance_cents`ni private qiling. `id` ochiq qolsin.
    - `validate_amount`ni modul tashqarisidan ko'rinmaydigan qiling (private).
    - `Account` uchun metodlar yozing: `balance_cents(&self) -> i64` (getter), `deposit(&mut self, i64) -> Result<(), String>` va `withdraw(&mut self, i64) -> Result<(), String>`. Ikkalasi ham manfiy yoki nol summani rad etsin, `withdraw` balansdan ko'p summani ham rad etsin.
    - `main`ni faqat ochiq API bilan qayta yozing: `acc.balance_cents` to'g'ridan-to'g'ri yozilsa kompilyatsiya bo'lmasligi kerak.
  lang: rust
  starter: |
    mod account {
        pub struct Account {
            pub id: u32,
            pub balance_cents: i64,
        }

        pub fn validate_amount(amount_cents: i64) -> bool {
            amount_cents > 0
        }

        pub fn open(id: u32) -> Account {
            Account {
                id,
                balance_cents: 0,
            }
        }
    }

    fn main() {
        let mut acc = account::open(1);
        acc.balance_cents += 5_000;
        acc.balance_cents -= 9_000;
        println!("{}: {}", acc.id, acc.balance_cents);
        println!("{}", account::validate_amount(-1));
    }
  solution: |
    mod account {
        pub struct Account {
            pub id: u32,
            balance_cents: i64,
        }

        fn validate_amount(amount_cents: i64) -> bool {
            amount_cents > 0
        }

        pub fn open(id: u32) -> Account {
            Account {
                id,
                balance_cents: 0,
            }
        }

        impl Account {
            pub fn balance_cents(&self) -> i64 {
                self.balance_cents
            }

            pub fn deposit(&mut self, amount_cents: i64) -> Result<(), String> {
                if !validate_amount(amount_cents) {
                    return Err(format!("summa musbat bo'lishi kerak: {amount_cents}"));
                }
                self.balance_cents += amount_cents;
                Ok(())
            }

            pub fn withdraw(&mut self, amount_cents: i64) -> Result<(), String> {
                if !validate_amount(amount_cents) {
                    return Err(format!("summa musbat bo'lishi kerak: {amount_cents}"));
                }
                if amount_cents > self.balance_cents {
                    return Err(format!(
                        "mablag' yetmaydi: {} < {amount_cents}",
                        self.balance_cents
                    ));
                }
                self.balance_cents -= amount_cents;
                Ok(())
            }
        }
    }

    fn main() {
        let mut acc = account::open(1);
        println!("{:?}", acc.deposit(5_000));
        println!("{:?}", acc.withdraw(9_000));
        println!("{:?}", acc.withdraw(-3));
        println!("{:?}", acc.withdraw(2_000));
        println!("{}: {}", acc.id, acc.balance_cents());
    }
  solutionNotes: |
    - `balance_cents` private bo'lgani uchun `acc.balance_cents -= 9_000` endi E0616 beradi. Qiymatni faqat `deposit` va `withdraw` o'zgartiradi, ikkalasi ham invariantni (balans manfiy emas) saqlaydi.
    - Getter va maydon bir xil nomga ega bo'lishi mumkin: Rust'da maydon va metod alohida nom maydonida. Getter nomida `get_` prefiksi yozilmaydi (API Guidelines, C-GETTER).
    - `validate_amount` private, lekin `impl Account` bloki bir modulda bo'lgani uchun uni chaqira oladi. Tashqaridan `account::validate_amount` E0603 beradi.
    - `Account` literal'ini tashqarida yozib bo'lmaydi (private maydon), shuning uchun yagona kirish nuqtasi `open`: kelajakda boshlang'ich tekshiruv qo'shsangiz, uni aylanib o'tib bo'lmaydi.
    - Xato matnlari `String`: to'liq xato tipi 33-darsda ko'rilgan, bu yerda e'tibor modul chegarasida.
  checklist:
    - "`balance_cents` maydoni private, `id` ochiq"
    - "`validate_amount` modul tashqarisidan chaqirib bo'lmaydi"
    - "`deposit`, `withdraw` va `balance_cents()` getter yozilgan"
    - "Nol, manfiy summa va balansdan ko'p yechish `Err` bilan rad etiladi"
    - "`main` faqat ochiq API'dan foydalanadi va kompilyatsiya bo'ladi"
---

## Muammo

Dastur bitta faylda boshlanadi va tez o'sadi. Besh yuz qatordan keyin ikki muammo paydo bo'ladi. Birinchisi: tartib. Telemetriya, validatsiya, to'lov va konfiguratsiya mantig'i aralash joylashgan, har safar "bu funksiya qayerda?" deb qidirasiz. Ikkinchisi: chegara. Har bir funksiya va maydon hammaga ochiq bo'lsa, istalgan kod istalgan narsaga tegadi, "bu qiymatni faqat shu modul o'zgartiradi" degan kafolat yo'qoladi va ichki tafsilotni o'zgartirish xavfli bo'ladi: kim unga tayanib qolganini bilmaysiz.

Node.js'da bu `import`/`export` va fayllar bilan hal qilinadi: fayl o'z-o'zidan modul, `export` qilinmagan narsa tashqarida ko'rinmaydi. Go'da paket va nomning bosh harfi (`Exported`/`unexported`) ishlatiladi. Rust'ning modul tizimi bularga o'xshaydi, lekin bir muhim farq bilan: modul tuzilishi fayl tizimidan mustaqil e'lon qilinadi (`mod`), privacy esa fayl emas, modul daraxti bo'yicha hisoblanadi. Bu dars daraxtni qurishni, nomlarga yo'l ochishni (`use`), ko'rinishni boshqarishni (`pub` variantlari) va shuni fayllarga taqsimlashni ko'rsatadi.

## Asosiy g'oya

### Package, crate va module

Uch tushunchani ajrating:

- **Package**: `Cargo.toml` bor loyiha, bir yoki bir nechta crate'ni o'z ichiga oladi (2-dars).
- **Crate**: kompilyatsiya birligi, ya'ni `rustc`ga beriladigan bitta daraxt. Ikki turi bor: library crate (ildiz `src/lib.rs`) va binary crate (ildiz `src/main.rs`). Bitta package'da `lib.rs` va `main.rs` birga bo'lsa, ikki alohida crate hosil bo'ladi, ikkalasi package nomi bilan. `main.rs` kutubxonani tashqi crate sifatida ishlatadi (`use fleet::...`).
- **Module**: crate ichidagi nomlar guruhi. Crate ildizi (`lib.rs` yoki `main.rs`) `crate` nomli ildiz modulni hosil qiladi, `mod` bilan e'lon qilingan modullar uning bolalari.

Inline modul `mod nom { ... }` bilan yoziladi. Quyidagi to'liq dastur bir faylda modul daraxti, path'lar va ko'rinishni ko'rsatadi:

```rust run
mod billing {
    pub struct Invoice {
        pub id: u32,
        amount_cents: u64,
    }

    impl Invoice {
        pub fn new(id: u32, amount_cents: u64) -> Invoice {
            Invoice { id, amount_cents }
        }

        pub fn net(&self) -> u64 {
            self.amount_cents
        }
    }

    pub mod tax {
        const VAT_PERCENT: u64 = 12;

        pub(super) fn vat(amount_cents: u64) -> u64 {
            amount_cents * VAT_PERCENT / 100
        }

        pub fn rate_label() -> String {
            format!("QQS {VAT_PERCENT}%, {}", super::audit_note())
        }
    }

    fn audit_note() -> &'static str {
        "ichki hisob"
    }

    pub fn gross(invoice: &Invoice) -> u64 {
        invoice.amount_cents + self::tax::vat(invoice.amount_cents)
    }
}

use billing::{Invoice, gross, tax as tax_info};

fn main() {
    let invoice = Invoice::new(7, 250_000);
    println!("hisob-faktura {}: net {}", invoice.id, invoice.net());
    println!("gross: {}", gross(&invoice));
    println!("{}", tax_info::rate_label());
}
```

```text
hisob-faktura 7: net 250000
gross: 280000
QQS 12%, ichki hisob
```

Daraxt: `crate` -> `billing` -> `tax`. Kodda uch xil yo'l ishlatilgan:

- `self::tax::vat(...)`: joriy moduldan nisbiy yo'l (`billing`dan `tax`ga).
- `super::audit_note()`: ota modulga chiqish (`tax`dan `billing`ga).
- `billing::{Invoice, gross, tax as tax_info}`: `use` bilan nomlarni qisqa yo'lga olish, `as` bilan qayta nomlash.

Absolute yo'l `crate::billing::tax::vat` shaklida yoziladi: ildizdan boshlanadi. Qaysi birini tanlash masalasi tashkiliy: elementlar birga ko'chirilsa nisbiy yo'l o'zgarmaydi, bir-biridan mustaqil ko'chirilsa absolute yo'l qulayroq. Edition guide ko'rsatadi: 2018 dan beri `crate::` yo'llari va `use` yo'llari bir xil qoidalar bilan ishlaydi, `extern crate` kamdan-kam kerak.

`use` bir nechta nomni guruhlash mumkin: `use std::{fmt, io};`, `use std::fmt::{self, Display};`. Glob (`use module::*;`) ishlatish mumkin, lekin qaysi nom qayerdan kelganini yashiradi va yangi nom qo'shilganda to'qnashuv chiqarishi mumkin: testlar va prelude uchun oqlanadi, boshqa joyda kamdan-kam.

### Privacy: default private

Har bir element (funksiya, struct, modul, konstanta) default private. Reference qoidasi: private element joriy modulga va uning avlodlariga (descendant) ko'rinadi. Ya'ni bola modul ota moduldagi private narsalarni ko'ra oladi, teskarisi emas (ota bolaning private'ini ko'rmaydi). Yuqoridagi dasturda `tax` ichidagi `super::audit_note()` aynan shuni ishlatdi: `audit_note` private, lekin `tax` `billing`ning bolasi.

`pub` kengaytmalari ko'rinish doirasini aniq belgilaydi:

- `pub`: tashqariga ochiq (parent modullar ham ochiq bo'lsa).
- `pub(crate)`: faqat shu crate ichida.
- `pub(super)`: ota modulga (va uning avlodlariga).
- `pub(in path)`: ko'rsatilgan ota modulgacha. Path `crate`, `self` yoki `super` bilan boshlanishi kerak.
- `pub(self)`: `pub`siz bilan bir xil (private).

`pub(super)` xato xabarini ham o'qing. Agar tashqi koddan `vat`ni chaqirsak:

```rust
mod billing {
    pub mod tax {
        pub(super) fn vat(amount_cents: u64) -> u64 {
            amount_cents * 12 / 100
        }
    }
}

fn main() {
    println!("{}", billing::tax::vat(1000));
}
```

```text
error[E0603]: function `vat` is private
  --> e5.rs:10:34
   |
10 |     println!("{}", billing::tax::vat(1000));
   |                                  ^^^ private function
   |
note: the function `vat` is defined here
  --> e5.rs:3:9
   |
 3 |         pub(super) fn vat(amount_cents: u64) -> u64 {
   |         ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
```

Compiler "private function" deydi: `vat` `main` uchun private, chunki `pub(super)` uni faqat `billing` doirasiga ochgan va `main` (crate ildizi) `billing`ning ichida emas. Ikkinchi `note` aniq joyni ko'rsatadi: qayerda e'lon qilingan. Xato kodi `E0603` har safar "bu nom ko'rinmaydi" degani.

### Struct maydonlari: pub struct maydonlarni ochmaydi

Privacy har bir maydon uchun alohida. `pub struct` faqat struct tipining nomini ochadi, maydonlar esa default private. Bu 21-darsdagi struct'dan keyingi muhim qadam: invariantni saqlashning tabiiy usuli. Maydonni private qilsangiz, uni faqat shu modul ichidagi kod o'zgartira oladi, tashqi kod esa konstruktor va metodlar orqali boradi.

## Chuqurroq: fayllarga bo'lish va haqiqiy loyiha

### mod fayl yuklaydi, use esa yuklamaydi

Modul katta bo'lganda uni alohida faylga ko'chiriladi. Daraxt o'zgarmaydi, faqat tanasi boshqa joyga o'tadi. `mod telemetry;` (nuqta-vergul bilan, qavssiz) compiler'ga aytadi: bu modulning tanasi `telemetry.rs` (yoki `telemetry/mod.rs`) faylida. Book buni aniq ta'kidlaydi: `mod` boshqa tillardagi `include` emas. Fayl modul daraxtiga faqat bir marta, tegishli joyda `mod` bilan qo'shiladi, boshqa fayllar unga yo'l (`crate::...`) orqali murojaat qiladi. `use` esa fayl yuklamaydi, faqat mavjud nomga qisqa yo'l beradi. TypeScript'dan kelganlar `import './fayl'` bilan almashtiradi: Rust'da `use` bunday ishlamaydi.

Fayl joyi daraxt bilan mos bo'lishi kerak. `fleet` kutubxonasi quyidagicha:

```text
fleet/
  Cargo.toml
  src/
    lib.rs              crate ildizi
    main.rs             binary crate
    validation.rs       mod validation;   (lib.rs da)
    telemetry.rs        pub mod telemetry; (lib.rs da)
    telemetry/
      gps.rs            pub mod gps;      (telemetry.rs da)
      fuel.rs           pub mod fuel;     (telemetry.rs da)
```

```mermaid
graph TD
    A["crate (lib.rs)"] --> B["telemetry"]
    A --> C["validation (private)"]
    B --> D["gps"]
    B --> E["fuel"]
```

`telemetry`ning bolalari `telemetry/` papkasida turadi, chunki fayl joyi daraxtni takrorlaydi. Book yana bir uslubni eslatadi: `telemetry/mod.rs`. U hamon ishlaydi, lekin ko'p fayl bir xil `mod.rs` nomi bilan edit'orda aralashib ketadi, shuning uchun `telemetry.rs` + `telemetry/` zamonaviy uslub hisoblanadi. Ikkala uslubni bir modul uchun birga ishlatsangiz, compiler xato beradi.

Fayllar. Avval `Cargo.toml`:

```toml
# Cargo.toml
[package]
name = "fleet"
version = "0.1.0"
edition = "2024"
```

Kutubxona ildizi: u modullarni e'lon qiladi va ichki yo'llarni tekis API sifatida qayta eksport qiladi.

```rust
// src/lib.rs
pub mod telemetry;
mod validation;

pub use telemetry::fuel::FuelReading;
pub use telemetry::gps::GpsPoint;
```

`validation` e'loni `pub`siz: modul crate ichida ko'rinadi, tashqarida emas. `pub use` esa `GpsPoint` va `FuelReading`ni `fleet::GpsPoint` ko'rinishida ochadi, shunda foydalanuvchi `telemetry::gps::` ichki yo'lini bilishi shart emas (re-export). Ichki fayllarni qayta joylashtirsangiz ham, bu yo'llar o'zgarmaydi.

```rust
// src/validation.rs
pub(crate) fn lat_in_range(lat: f64) -> bool {
    (-90.0..=90.0).contains(&lat)
}

pub(crate) fn lon_in_range(lon: f64) -> bool {
    (-180.0..=180.0).contains(&lon)
}
```

`pub(crate)` bu funksiyalarni butun crate'ga ochadi, lekin tashqi crate'ga emas. Modul o'zi private, shuning uchun bu bo'sh takror: ikkala himoya ham ishlaydi. Amalda ko'p loyihada faqat bittasi yetarli: `pub(crate)` ni funksiya darajasida qo'yish modul keyin `pub` bo'lib qolsa ham chegarani saqlaydi.

```rust
// src/telemetry.rs
pub mod fuel;
pub mod gps;

fn describe() -> &'static str {
    "telemetriya moduli"
}

pub fn module_name() -> &'static str {
    describe()
}
```

`describe` private, `module_name` esa ochiq. Pastdagi `fuel.rs` (bola modul) `describe`ni ota moduldan to'g'ridan-to'g'ri oladi.

```rust
// src/telemetry/gps.rs
use crate::validation::{lat_in_range, lon_in_range};

#[derive(Debug)]
pub struct GpsPoint {
    pub vehicle_id: u32,
    lat: f64,
    lon: f64,
}

impl GpsPoint {
    pub fn new(vehicle_id: u32, lat: f64, lon: f64) -> Option<GpsPoint> {
        if lat_in_range(lat) && lon_in_range(lon) {
            Some(GpsPoint {
                vehicle_id,
                lat,
                lon,
            })
        } else {
            None
        }
    }

    pub fn lat(&self) -> f64 {
        self.lat
    }

    pub fn lon(&self) -> f64 {
        self.lon
    }
}
```

`GpsPoint`ning `lat` va `lon` maydonlari private: qiymat faqat `new` orqali, diapazon tekshiruvidan o'tib yaratiladi. `vehicle_id` ochiq, chunki unda invariant yo'q. `new` `Option` qaytaradi (to'g'ri koordinata bo'lmasa `None`): bu yerda tafsilotli xato tipi shart emas.

```rust
// src/telemetry/fuel.rs
use super::describe;

#[derive(Debug)]
pub struct FuelReading {
    pub vehicle_id: u32,
    pub liters: f64,
}

impl FuelReading {
    pub fn label(&self) -> String {
        format!("{}: {} -> {} l", describe(), self.vehicle_id, self.liters)
    }
}
```

Va binary crate: kutubxonadan faqat ochiq narsani oladi.

```rust
// src/main.rs
use fleet::{FuelReading, GpsPoint};

fn main() {
    match GpsPoint::new(17, 41.31, 69.24) {
        Some(point) => println!("{point:?} lat={} lon={}", point.lat(), point.lon()),
        None => println!("noto'g'ri koordinata"),
    }
    println!("{:?}", GpsPoint::new(17, 123.0, 69.24));

    let reading = FuelReading {
        vehicle_id: 17,
        liters: 42.5,
    };
    println!("{}", reading.label());
    println!("{}", fleet::telemetry::module_name());
}
```

```text
GpsPoint { vehicle_id: 17, lat: 41.31, lon: 69.24 } lat=41.31 lon=69.24
None
telemetriya moduli: 17 -> 42.5 l
telemetriya moduli
```

Bu loyiha `cargo run` bilan ishlaydi (lokal tekshirilgan). `FuelReading` struct literal bilan yaratildi (barcha maydonlar ochiq), `GpsPoint` esa faqat `new` orqali.

### Privacy xatolari amalda

Endi `main.rs`ni buzib, compiler javobini o'qiymiz. Birinchi urinish: private moduldan funksiya chaqirish.

```rust
fn main() {
    println!("{}", fleet::validation::lat_in_range(41.31));
}
```

```text
error[E0603]: module `validation` is private
 --> src/main.rs:2:27
  |
2 |     println!("{}", fleet::validation::lat_in_range(41.31));
  |                           ^^^^^^^^^^  ------------ function `lat_in_range` is not publicly re-exported
  |                           |
  |                           private module
  |
note: the module `validation` is defined here
 --> src/lib.rs:3:1
  |
3 | mod validation;
  | ^^^^^^^^^^^^^^
```

Compiler birinchi navbatda moduldan to'xtaydi (`private module`) va funksiya ham qayta eksport qilinmaganini aytadi. Ikkinchi urinish: private maydonni o'qish.

```rust
use fleet::GpsPoint;

fn main() {
    let point = GpsPoint::new(17, 41.31, 69.24).unwrap();
    println!("{}", point.lat);
}
```

```text
error[E0616]: field `lat` of struct `GpsPoint` is private
 --> src/main.rs:5:26
  |
5 |     println!("{}", point.lat);
  |                          ^^^ private field
  |
help: a method `lat` also exists, call it with parentheses
  |
5 |     println!("{}", point.lat());
  |                             ++
```

Compiler yechimni o'zi aytadi: getter bor, qavs bilan chaqiring. Uchinchisi: tekshiruvni chetlab, struct literal bilan noto'g'ri koordinata yaratishga urinish.

```rust
use fleet::GpsPoint;

fn main() {
    let fake = GpsPoint {
        vehicle_id: 1,
        lat: 999.0,
        lon: 0.0,
    };
    println!("{fake:?}");
}
```

```text
error[E0451]: fields `lat` and `lon` of struct `GpsPoint` are private
 --> src/main.rs:6:9
  |
4 |     let fake = GpsPoint {
  |                -------- in this type
5 |         vehicle_id: 1,
6 |         lat: 999.0,
  |         ^^^ private field
7 |         lon: 0.0,
  |         ^^^ private field
```

Aynan shu xato `GpsPoint::new`ni yagona kirish nuqtasi qiladi. 999 gradus kenglik hech qachon `GpsPoint` ichiga tushmaydi: invariant tipning o'zida. Va nihoyat, eng ko'p uchraydigan boshlang'ich xato: faylni yaratib `mod` e'lonini unutish. `lib.rs`dan `mod validation;`ni olib tashlasak:

```text
error[E0432]: unresolved import `crate::validation`
 --> src/telemetry/gps.rs:2:12
  |
2 | use crate::validation::{lat_in_range, lon_in_range};
  |            ^^^^^^^^^^ could not find `validation` in the crate root
```

`src/validation.rs` fayl sifatida bor, lekin modul daraxtida yo'q. Xabar "crate ildizida `validation` topilmadi" deydi: fayl emas, daraxt muhim.

## Misol: qatlamlar va public API

Katta servisda ko'pincha uch qavat shakllanadi. Tashqi API (`pub use` bilan tekis ochilgan nomlar), ichki yordamchi modullar (`pub(crate)` yoki private) va tafsilot (private). Bu tuzilmaning qiymati qaror vaqtida ko'rinadi. Yuqoridagi `fleet`da `validation`ni almashtirmoqchi bo'lsangiz (masalan, koordinata tekshiruvi `f64` o'rniga alohida tipga o'tadi), faqat `crate` ichidagi kodni o'zgartirasiz: tashqi `main.rs` buzilmaydi, chunki u `validation`ni ko'rmaydi. Agar `validation` `pub` bo'lsa, kimdir unga bog'lanib qolgan bo'lishi mumkin va o'zgartirish breaking change bo'ladi (37-dars).

Shuning uchun qoida: default holatda private, `pub(crate)` ichki umumiy narsa uchun, `pub` esa API'ning ongli qismi uchun. Keyin ochish oson (breaking emas), yopish esa qiyin (breaking).

## Qachon qo'llamaslik kerak

- **Har bir funksiya uchun alohida modul.** Fayl soni ko'paysa va har biri 10 qator bo'lsa, navigatsiya qiyinlashadi. Bir modul odatda bitta tushuncha (telemetriya, konfiguratsiya) uchun, funksiya uchun emas.
- **`pub use` bilan hamma narsani ildizga olib chiqish.** Tekis API kichik kutubxonaga mos. 80 ta nom ildizda bo'lsa, hujjat o'qib bo'lmaydi: mantiqiy modullarni saqlang (`std::collections`, `std::io` kabi).
- **Glob import (`use x::*`).** Nom qayerdan kelganini yashiradi va yangi nom qo'shilishi mavjud kodni buzishi mumkin (nom to'qnashuvi). Istisno: test modulida `use super::*;` va prelude'lar.
- **`pub(in path)`ni ko'p ishlatish.** U chuqur bog'lanish yaratadi. Ko'pincha `pub(crate)` yoki modulni qayta tashkil qilish yaxshiroq.
- **`mod.rs`ni yangi loyihada tanlash.** Ishlaydi, lekin zamonaviy uslub (`nom.rs` va `nom/`) navigatsiyani qulay qiladi. Loyiha ichida bir xil uslubga amal qiling.
- **Privacy xavfsizlik chegarasi emas.** U kompilyatsiya vaqtidagi mantiqiy to'siq. Xotira darajasida private maydonni `unsafe` bilan o'qish mumkin va bu qasddan qilinadigan holat; maxfiy ma'lumotni (parol, token) himoyalash uchun privacy emas, boshqa vositalar kerak.

## Boshqa tillar bilan: Go va TypeScript

Go paketida bosh harf (`Reader`) eksport qilinadi, kichik harf (`reader`) paket ichida qoladi. Privacy chegarasi paket. Rust'da chegara modul va bola modullar uchun nozik: `pub(crate)` Go'dagi "internal" paketiga yaqin, `pub(super)` esa Go'da to'g'ridan-to'g'ri ekvivalenti yo'q. Struct maydonlari Go'da ham bosh harf bilan boshqariladi, Rust'da har maydon uchun alohida `pub`.

TypeScript'da fayl modul, `export` ochadi, `import` fayl yuklaydi. Rust'da fayl yuklash `mod` e'loni orqali bo'ladi, `use` esa faqat nom bog'laydi. Yana farq: TypeScript'da class `private` maydoni run vaqtida baribir ko'rinishi mumkin (`#private` bundan mustasno), Rust'da privacy kompilyator tomonidan majburiy.

## Xulosa

- Package bir yoki bir nechta crate o'z ichiga oladi; crate modul daraxtidan iborat, ildiz `lib.rs` yoki `main.rs`.
- `mod nom;` modulni daraxtga qo'shadi va faylni yuklaydi; `use` faqat nomga qisqa yo'l beradi. Faylni yaratib `mod` e'lonini unutish E0432 beradi.
- Yo'llar `crate::` (absolute), `self::`, `super::` (nisbiy). `use` bilan guruhlash (`{a, b}`) va `as` bilan qayta nomlash mumkin.
- Hamma narsa default private: element e'lon qilingan modul va uning avlodlariga ko'rinadi. `pub`, `pub(crate)`, `pub(super)`, `pub(in path)` doirani kengaytiradi.
- `pub struct` maydonlarni ochmaydi; private maydon invariantni saqlaydi va struct literal'ni tashqarida taqiqlaydi (E0451, E0616).
- `pub use` ichki tuzilmani yashirib, barqaror tekis API beradi. Fayl joyi daraxtga mos: `telemetry.rs` va `telemetry/gps.rs`.
