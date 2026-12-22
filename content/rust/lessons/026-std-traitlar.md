---
n: 26
slug: std-traitlar
title: "Standart trait'lar: Debug, Display, PartialEq, Eq, Hash, Ord, Default"
summary: "Har tipga kerak bo'ladigan std trait'lari: derive nima qiladi, Debug va Display farqi, PartialEq va Eq (NaN), PartialOrd va Ord (derive tartibi va qo'lda implementatsiya), Hash va Eq o'rtasidagi shart, Default va #[default], tegishli compiler xatolari."
duration: 45
sources:
  - id: rust-std
    note: "std::fmt (Debug, Display), std::cmp (PartialEq, Eq, PartialOrd, Ord: derive tartibi), std::hash::Hash ('Hash and Eq' bo'limi), std::default::Default hujjatlari"
  - id: api-guidelines
    note: "C-COMMON-TRAITS: tiplar umumiy trait'larni oldindan implement qilishi (orphan rule sababi); C-DEBUG: barcha public tiplar Debug implement qiladi"
  - id: rust-book
    note: "Appendix C: Derivable Traits; 5-bob 'Adding Useful Functionality with Derived Traits'; 10-bob (trait implementatsiyasi) va 8-bob (HashMap kaliti)"
quiz:
  - q: "`#[derive(Debug, PartialEq, Eq)] struct Reading { value: f64, at: u64 }` kompilyatsiya bo'ladimi?"
    options:
      - "Ha: derive'lar `f64` uchun ham `Eq`ni bit-bit taqqoslash bilan yozadi"
      - "Ha: `Eq` derive `f64` maydonni tashlab, faqat `at`ni hisobga oladi"
      - "Yo'q: `f64` `Eq`ni implement qilmaydi, chunki NaN o'ziga teng emas (E0277)"
      - "Yo'q: `Debug` va `PartialEq`ni bitta `derive` ro'yxatida yozib bo'lmaydi"
    answer: 2
    explain: "`Eq` refleksivlikni (a == a har doim) kafolatlaydi. `f64::NAN == f64::NAN` false, shuning uchun `f64` faqat `PartialEq` va `PartialOrd`ni implement qiladi. Maydonlardan birida `f64` bo'lsa, derive(Eq) ishlamaydi."
  - q: "`Plate` uchun `PartialEq::eq` registrni e'tiborsiz qoldiradi (`01A123BC == 01a123bc`). `Hash` qanday yozilsa, `HashSet` to'g'ri ishlaydi?"
    options:
      - "Asl matn hash qilinadi (`self.0.hash(state)`): farqni `eq` hal qiladi"
      - "Har chaqiruvda tasodifiy son qo'shib hash qilinadi: kolliziya kamayadi"
      - "Ixtiyoriy yoziladi: `HashSet` tenglikni `eq` bilan tekshiradi, hash mos kelishi shart emas"
      - "Matn kichik harfga o'tkazib hash qilinadi: teng kalitlar bir xil hash oladi"
    answer: 3
    explain: "Std hujjati `k1 == k2` bo'lsa `hash(k1) == hash(k2)` bo'lishini talab qiladi. Hash registrni hisobga olsa, teng kalitlar turli bucket'ga tushadi va HashSet ularni ikki marta saqlaydi. Teskarisi (bir xil hash => teng) shart emas: kolliziya normal."
  - q: "`println!(\"{}\", p)` da `p: GpsPoint` (faqat `#[derive(Debug)]` bor). Natija?"
    options:
      - "E0277: `GpsPoint` uchun `Display` yo'q, `{}` formati aynan shuni talab qiladi"
      - "`{}` `Display` topilmagach, derive qilingan `Debug` formatida chop etadi"
      - "Kompilyatsiya bo'ladi, lekin `Display` yo'qligi sababli runtime'da panic beradi"
      - "`Display`ning default implementatsiyasi ishlaydi va bo'sh satr chop etiladi"
    answer: 0
    explain: "`{}` `Display`ni, `{:?}` `Debug`ni talab qiladi. `Display` derive qilinmaydi: foydalanuvchiga ko'rinadigan format dizayn qarori, compiler uni taxmin qilmaydi."
  - q: "`#[derive(PartialEq, PartialOrd)] enum Level { Low, Normal, High }` uchun `Level::Low < Level::High` natijasi nima va nima uchun?"
    options:
      - "`false`, chunki ma'lumotsiz variantlar o'zaro teng deb hisoblanadi"
      - "Kompilyatsiya xatosi: enum'ga `PartialOrd` uchun qo'lda `impl` yozish shart"
      - "`true`, chunki variantlar e'lon qilingan tartibda taqqoslanadi"
      - "`true`, chunki variant nomlari alifbo bo'yicha taqqoslanib, 'High' katta chiqadi"
    answer: 2
    explain: "Derive qilingan tartib: avval discriminant (e'lon tartibi), keyin variant maydonlari. Struct'larda esa maydonlar e'lon tartibida leksikografik taqqoslanadi."
  - q: "`vec_of_f64.sort()` kompilyatsiya bo'lmaydi. Nima uchun va qanday tuzatiladi?"
    options:
      - "`Vec<f64>`da `sort` metodi yo'q: nusxa qaytaradigan `sorted()` chaqiriladi"
      - "`f64` `Ord` emas (NaN bor); `sort_by(f64::total_cmp)` bilan saralash kerak"
      - "`f64` `PartialOrd` ham emas; har elementni `i64`ga o'girib `sort_by_key` chaqiriladi"
      - "`sort` elementlardan `Hash` talab qiladi; `sort_unstable()` bilan tuzatiladi"
    answer: 1
    explain: "`sort` `T: Ord` talab qiladi. `f64` faqat `PartialOrd`. `total_cmp` NaN'ga ham aniq o'rin beradi (musbat NaN eng oxirida, manfiy NaN eng boshida); `partial_cmp(...).unwrap()` NaN uchratilsa panic qiladi."
  - q: "`#[derive(Default)] struct Tracker { status: Status, speed: u32, label: String, last_fix: Option<(f64, f64)> }`. `Tracker::default()` nima beradi (`Status`da `#[default] Idle` bor)?"
    options:
      - "Compiler xatosi: `Option` va tuple uchun `Default` yo'q"
      - "Har maydonning `Default`i: `Idle`, `0`, `\"\"`, `None`"
      - "Uninitialized xotira"
      - "Hamma maydon `None`"
    answer: 1
    explain: "`derive(Default)` har maydonning `Default::default()` qiymatini oladi: son uchun 0, `String` uchun bo'sh satr, `Option` uchun `None`, enum uchun `#[default]` bilan belgilangan variant (Rust 1.62 dan)."
task:
  title: "Vehicle'ni std trait'lari bilan jihozlang"
  prompt: |
    Servisda `Vehicle` struct'i oddiy `u32` id bilan ishlaydi va chop etish uchun alohida `describe` funksiyasi bor. Id'ni boshqa sonlardan ajratib bo'lmaydi, `Vehicle` esa chop etib ham, taqqoslab ham, klonlab ham bo'lmaydi.

    Quyidagilarni qiling: `VehicleId(u32)` newtype'ini yarating va unga mos derive'larni qo'shing (HashMap kaliti va tartiblash uchun kerakli hammasi: `Debug`, `Clone`, `Copy`, `PartialEq`, `Eq`, `Hash`, `PartialOrd`, `Ord`, `Default`). `Vehicle`ga `Debug`, `Clone`, `PartialEq`, `Default` derive qiling (nega `Eq`ni derive qilib bo'lmaydi, o'ylab ko'ring: `fuel_l` maydoni `f64`). `describe` funksiyasini `impl fmt::Display for Vehicle`ga aylantiring (natija avvalgidek: `01A123BC (id 7, 41.5 l)`). `main` `HashMap<VehicleId, Vehicle>` bilan ishlasin, id'larni `sort()` qilib chop etsin.
  lang: rust
  starter: |
    use std::collections::HashMap;

    struct Vehicle {
        id: u32,
        plate: String,
        fuel_l: f64,
    }

    fn describe(v: &Vehicle) -> String {
        format!("{} (id {}, {:.1} l)", v.plate, v.id, v.fuel_l)
    }

    fn main() {
        let mut fleet: HashMap<u32, Vehicle> = HashMap::new();
        fleet.insert(
            7,
            Vehicle {
                id: 7,
                plate: String::from("01A123BC"),
                fuel_l: 41.5,
            },
        );
        fleet.insert(
            3,
            Vehicle {
                id: 3,
                plate: String::from("01B456DE"),
                fuel_l: 12.0,
            },
        );

        let mut ids: Vec<&u32> = fleet.keys().collect();
        ids.sort();
        for id in ids {
            println!("{}", describe(&fleet[id]));
        }
    }
  solution: |
    use std::collections::HashMap;
    use std::fmt;

    #[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord, Default)]
    struct VehicleId(u32);

    #[derive(Debug, Clone, PartialEq, Default)]
    struct Vehicle {
        id: VehicleId,
        plate: String,
        fuel_l: f64,
    }

    impl fmt::Display for Vehicle {
        fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
            write!(f, "{} (id {}, {:.1} l)", self.plate, self.id.0, self.fuel_l)
        }
    }

    fn main() {
        let mut fleet: HashMap<VehicleId, Vehicle> = HashMap::new();
        fleet.insert(
            VehicleId(7),
            Vehicle {
                id: VehicleId(7),
                plate: String::from("01A123BC"),
                fuel_l: 41.5,
            },
        );
        fleet.insert(
            VehicleId(3),
            Vehicle {
                id: VehicleId(3),
                plate: String::from("01B456DE"),
                fuel_l: 12.0,
            },
        );

        let mut ids: Vec<VehicleId> = fleet.keys().copied().collect();
        ids.sort();
        for id in ids {
            println!("{}", fleet[&id]);
        }
        println!("{:?}", Vehicle::default());
    }
  solutionNotes: |
    - `VehicleId` kalit bo'lgani uchun `Eq + Hash` majburiy; `sort()` uchun `Ord` kerak; `Copy` esa `keys().copied()` va `fleet[&id]` ni qulay qiladi. `PartialOrd` `Ord` bilan birga derive qilinadi (ularning tartibi mos bo'lishi shart).
    - `Vehicle` maydonida `f64` bor, shuning uchun `Eq`, `Hash` va `Ord` derive qilinmaydi: `PartialEq` yetarli. Aks holda E0277 chiqadi.
    - `Display` derive qilinmaydi, qo'lda yoziladi: `write!(f, ...)` natijani `Formatter`ga yozadi va `fmt::Result` qaytaradi. `to_string()` bundan bepul olinadi.
    - `Default` hamma maydon `Default`ga ega bo'lgani uchun derive qilinadi: `VehicleId(0)`, bo'sh `String`, `0.0`.
    - `fleet[&id]` indekslash kalit bo'lmasa panic qiladi; `get(&id)` Option qaytaradi (40-dars).
  checklist:
    - "`VehicleId` newtype bo'lib, `HashMap` kaliti va `sort()` uchun kerakli barcha derive'lar bor"
    - "`Vehicle` `Debug`, `Clone`, `PartialEq`, `Default`ni derive qiladi, `Eq` yo'q va sababini tushuntira olasiz"
    - "`describe` funksiyasi `impl fmt::Display for Vehicle`ga aylangan va natija avvalgi bilan bir xil"
    - "`main` `HashMap<VehicleId, Vehicle>` ishlatadi va id'larni tartiblab chop etadi"
---

## Muammo

Har bir yangi tip uchun bir xil savollar paydo bo'ladi. Uni log'ga qanday chiqaramiz? Ikkita qiymat tengmi? `HashMap` kaliti bo'la oladimi? Tartiblasa bo'ladimi? Bo'sh holati nima? Har bir javob uchun qo'lda funksiya yozsangiz, kod ko'payadi va har tip o'zining nomli funksiyalariga ega bo'ladi (`print_vehicle`, `vehicles_equal`). Shuningdek, generic kod (25-dars) bu funksiyalarni umumiy shaklda chaqira olmaydi: `largest<T: PartialOrd>` faqat standart `PartialOrd` trait'ini tanishi mumkin.

Rust bu savollarga std'dagi bir necha trait bilan javob beradi: `Debug`, `Display`, `PartialEq`/`Eq`, `PartialOrd`/`Ord`, `Hash`, `Default`, `Clone`/`Copy` (11-dars). Ularni implement qilgan tip standart kutubxonaning va ekotizimning hamma qismi bilan avtomatik ishlaydi: `{:?}` bilan chop etish, `==`, `.sort()`, `HashMap` kaliti. Ko'pchiligi `#[derive(...)]` bilan bir qatorda yoziladi. API guidelines (C-COMMON-TRAITS) tavsiyasi: yangi tip yaratayotgan crate'lar mos keladigan umumiy trait'larni oldindan implement qilsin. Sababi orphan rule: boshqa crate sizning tipingizga `Display`ni keyinroq qo'sha olmaydi (30-dars).

## Asosiy g'oya

### derive va Debug

`#[derive(Trait)]` atributi compiler'ga "bu trait'ni maydonlar bo'yicha o'zing yoz" deydi. Natijada har bir maydon ham shu trait'ni implement qilgan bo'lishi kerak. Yuqoridagi barcha trait'lar bitta qatorda:

```rust run
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord, Default)]
struct VehicleId(u32);

#[derive(Debug, Clone, PartialEq, Default)]
struct Trip {
    vehicle: VehicleId,
    driver: String,
    distance_km: f64,
    active: bool,
}

fn main() {
    let empty = Trip::default();
    println!("{empty:?}");

    let trip = Trip {
        vehicle: VehicleId(7),
        driver: String::from("Dilshod"),
        distance_km: 12.4,
        ..Default::default()
    };
    println!("{trip:#?}");

    let copy = trip.clone();
    println!("teng: {}", copy == trip);
    println!("id'lar: {}", VehicleId(7) < VehicleId(12));
}
```

```text
Trip { vehicle: VehicleId(0), driver: "", distance_km: 0.0, active: false }
Trip {
    vehicle: VehicleId(
        7,
    ),
    driver: "Dilshod",
    distance_km: 12.4,
    active: false,
}
teng: true
id'lar: true
```

- `Debug` dasturchi uchun chop etish: `{:?}` bir qator, `{:#?}` chiroyli ko'p qatorli format (yuqorida `VehicleId(7)` ham ochilgan). Derive qilingan formatning aniq matniga tayanmang: u versiyalar orasida o'zgarishi mumkin.
- `Default::default()` har maydonning default qiymatini oladi: son uchun 0, `String` uchun bo'sh satr, `bool` uchun `false`. `..Default::default()` struct update sintaksisi (21-dars) bilan birga qulay: faqat kerakli maydonlarni yozasiz.
- `Clone`, `PartialEq` (`==` va `!=`) va tartib operatorlari maydonlar bo'yicha ishlaydi.

API guidelines (C-DEBUG) tavsiyasi: barcha public tiplar `Debug`ni implement qilsin, shuning uchun deyarli har struct va enum'da `#[derive(Debug)]` bo'ladi.

### Display: foydalanuvchi uchun matn

`Display` derive qilinmaydi: foydalanuvchiga ko'rinadigan matn dizayn qarori, compiler taxmin qila olmaydi. Uni qo'lda yozasiz:

```rust run
use std::fmt;

struct GpsPoint {
    lat: f64,
    lon: f64,
}

impl fmt::Display for GpsPoint {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        let ns = if self.lat >= 0.0 { 'N' } else { 'S' };
        let ew = if self.lon >= 0.0 { 'E' } else { 'W' };
        write!(f, "{:.3}{ns} {:.3}{ew}", self.lat.abs(), self.lon.abs())
    }
}

fn main() {
    let p = GpsPoint {
        lat: 41.3111,
        lon: 69.2797,
    };
    println!("nuqta: {p}");

    let text = p.to_string();
    println!("{} belgi: {text}", text.len());

    let south = GpsPoint {
        lat: -33.8688,
        lon: 151.2093,
    };
    println!("{south}");
}
```

```text
nuqta: 41.311N 69.280E
15 belgi: 41.311N 69.280E
33.869S 151.209E
```

`fmt` metodi natijani `Formatter` `f`ga `write!` bilan yozadi (u `String` qaytarmaydi). `Display`ni implement qilgan har bir tip bepul `to_string()`ga ega: std'da `impl<T: Display + ?Sized> ToString for T` umumiy implementatsiyasi bor (blanket impl, 30-dars). Shu sababli `ToString`ni qo'lda yozmang, `Display`ni yozing. Kod ishlatgan `{:.3}` kasr xonalari sonini belgilaydi: 41.3111 -> `41.311`, 69.2797 -> `69.280`. Yozmasangiz nima bo'ladi?

```rust
struct GpsPoint {
    lat: f64,
    lon: f64,
}

fn main() {
    let p = GpsPoint {
        lat: 41.3111,
        lon: 69.2797,
    };
    println!("{}", p);
    println!("{}", p.lat + p.lon);
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0277]: `GpsPoint` doesn't implement `std::fmt::Display`
  --> src/main.rs:11:20
   |
11 |     println!("{}", p);
   |               --   ^ `GpsPoint` cannot be formatted with the default formatter
   |               |
   |               required by this formatting parameter
   |
help: the trait `std::fmt::Display` is not implemented for `GpsPoint`
  --> src/main.rs:1:1
   |
 1 | struct GpsPoint {
   | ^^^^^^^^^^^^^^^
   = note: in format strings you may be able to use `{:?}` (or `{:#?}` for pretty-print) instead
```

`E0277`: `GpsPoint` `Display`ni implement qilmagan. `note` oxirida yo'l ko'rsatiladi: `{:?}` ishlatish (`Debug` bilan). Bu ikki format orasidagi farq: `Debug` dasturchi uchun, `Display` foydalanuvchi uchun va log yoki API javobi uchun.

### Display va kenglik: f.pad

`{:>10}` kabi kenglik va tekislash belgilari `Display`ga `Formatter` orqali uzatiladi, lekin ularni hurmat qilish implementatsiya zimmasida. `write!(f, "{}", ..)` ichki `{}` uchun yangi, belgilarsiz format yaratadi va tashqi kenglikni yo'qotadi. Matnga o'xshash tiplar uchun `f.pad(..)` ishlating: u kenglik, tekislash va aniqlikni (`{:.3}`) qo'llaydi.

```rust run
use std::fmt;

struct PlateA(&'static str);
struct PlateB(&'static str);

impl fmt::Display for PlateA {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{}", self.0)
    }
}

impl fmt::Display for PlateB {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        f.pad(self.0)
    }
}

fn main() {
    println!("[{:>10}]", PlateA("01A123BC"));
    println!("[{:>10}]", PlateB("01A123BC"));
    println!("[{:<10}]", PlateB("01A123BC"));
    println!("[{:^10}]", PlateB("01A"));
}
```

```text
[01A123BC]
[  01A123BC]
[01A123BC  ]
[   01A    ]
```

Birinchi qatorda `PlateA` kenglikni e'tiborsiz qoldirdi (`10` belgi so'ralgan, `8` chiqdi). `PlateB` esa `>`, `<` va `^` tekislashlarini to'g'ri bajaradi. Hisobot jadvallarida (avto raqami ustuni) bu farq darrov ko'rinadi, shuning uchun `Display`da bitta satr yoziladigan bo'lsa `f.pad`, bir nechta qism yig'iladigan bo'lsa `write!` ishlatiladi.

## Chuqurroq: tenglik, tartib va hash

### PartialEq, Eq va NaN

`PartialEq` `==` ni beradi. `Eq` qo'shimcha kafolat: `a == a` har doim `true` (refleksivlik). `Eq` hech qanday metod qo'shmaydi, u marker. `f64` uchun bu kafolat noto'g'ri: `f64::NAN == f64::NAN` false. Shu sababli `f64` faqat `PartialEq`:

```rust
#[derive(Debug, PartialEq, Eq)]
struct Reading {
    value: f64,
    at: u64,
}

fn main() {
    let r = Reading { value: 1.0, at: 5 };
    println!("{:?} {}", r, r == r);
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0277]: the trait bound `f64: Eq` is not satisfied
   --> src/main.rs:3:5
    |
  1 | #[derive(Debug, PartialEq, Eq)]
    |                            -- in this derive macro expansion
  2 | struct Reading {
  3 |     value: f64,
    |     ^^^^^^^^^^ the trait `Eq` is not implemented for `f64`
    |
    = help: the following other types implement trait `Eq`:
              ...
note: required by a bound in `std::cmp::AssertParamIsEq`
   --> $RUSTLIB/core/src/cmp.rs:395:31
    |
395 | pub struct AssertParamIsEq<T: Eq + PointeeSized> {
    |                               ^^ required by this bound in `AssertParamIsEq`
```

`E0277`: `f64: Eq` bajarilmagan. Xabarda `in this derive macro expansion`: xato derive'dan chiqqan, maydon `value: f64`ni ko'rsatadi. `Eq` kerak bo'lgan joylar: `HashMap`/`HashSet` kaliti, `BTreeMap` kaliti (u `Ord` talab qiladi), `Eq` bound'i bor generic API. Qoida: struct'da `f64` bo'lsa, `PartialEq` yetarli, kalit sifatida esa kasr o'rniga butun son yoki `u64` (masalan, mikrogradus) ishlating.

### PartialOrd, Ord va tartib

`PartialOrd` `<`, `>` va `partial_cmp`ni beradi (natija `Option<Ordering>`: taqqoslab bo'lmasa `None`), `Ord` esa to'liq tartib (`cmp`, `Ordering` qaytaradi, `sort`, `BTreeMap`, `max` uchun kerak). Derive qilganda std hujjati aniq qoida beradi: struct'larda maydonlar e'lon qilingan tartibda leksikografik taqqoslanadi, enum'larda avval variant (discriminant, ya'ni e'lon tartibi), keyin variant maydonlari.

```rust run
#[derive(Debug, PartialEq, PartialOrd, Clone, Copy)]
struct Reading {
    value: f64,
    at: u64,
}

#[derive(Debug, PartialEq, Eq, PartialOrd, Ord, Clone, Copy)]
enum Level {
    Low,
    Normal,
    High,
}

fn main() {
    let nan = f64::NAN;
    println!("NaN == NaN: {}", nan == nan);
    println!("NaN < 1.0: {}, NaN > 1.0: {}", nan < 1.0, nan > 1.0);
    println!("partial_cmp: {:?}", nan.partial_cmp(&1.0));

    let a = Reading {
        value: 41.5,
        at: 10,
    };
    let b = Reading {
        value: 41.5,
        at: 20,
    };
    println!("a < b: {}", a < b);
    println!("a == a: {}", a == a);

    println!("{:?}", Level::Low < Level::High);
    println!("{:?}", Level::Normal.cmp(&Level::Low));
    println!("{:?}", Level::High.max(Level::Normal));

    let mut values = vec![38.5, 41.0, f64::NAN, 36.25];
    values.sort_by(f64::total_cmp);
    println!("{values:?}");

    let mut levels = vec![Level::High, Level::Low, Level::Normal, Level::Low];
    levels.sort();
    println!("{levels:?}");
}
```

```text
NaN == NaN: false
NaN < 1.0: false, NaN > 1.0: false
partial_cmp: None
a < b: true
a == a: true
true
Greater
High
[36.25, 38.5, 41.0, NaN]
[Low, Low, Normal, High]
```

Natijani o'qing. `NaN` hech narsadan katta ham, kichik ham emas va `partial_cmp` `None` beradi: shu sababli `f64` `Ord` emas, `Vec<f64>`da oddiy `.sort()` kompilyatsiya bo'lmaydi. `sort_by(f64::total_cmp)` hal qiladi: u har bir qiymatni, shu jumladan NaN ni, jami tartibga soladi (musbat NaN oxirgi o'rinda). Muqobil `sort_by(|a, b| a.partial_cmp(b).unwrap())` NaN uchrasa panic qiladi. `Reading { value: 41.5, at: 10 }` birinchi maydon (`value`) bo'yicha teng, keyin `at` bo'yicha kichik: derive'ning leksikografik qoidasi. Enum `Level`da `Low < Normal < High` e'lon tartibi bilan.

Tartib biznes qoidasiga bog'liq bo'lsa (masalan, alert muhimligi kamayish tartibida, keyin vaqt o'sish tartibida), `Ord`ni qo'lda yozasiz:

```rust run
use std::cmp::Ordering;

#[derive(Debug, PartialEq, Eq)]
struct Alert {
    severity: u8,
    at: u64,
}

impl Ord for Alert {
    fn cmp(&self, other: &Self) -> Ordering {
        other
            .severity
            .cmp(&self.severity)
            .then_with(|| self.at.cmp(&other.at))
    }
}

impl PartialOrd for Alert {
    fn partial_cmp(&self, other: &Self) -> Option<Ordering> {
        Some(self.cmp(other))
    }
}

fn main() {
    let mut alerts = vec![
        Alert {
            severity: 1,
            at: 300,
        },
        Alert {
            severity: 3,
            at: 500,
        },
        Alert {
            severity: 3,
            at: 100,
        },
        Alert {
            severity: 2,
            at: 200,
        },
    ];
    alerts.sort();
    for a in &alerts {
        println!("{a:?}");
    }
    println!("{:?}", alerts.iter().max());
}
```

```text
Alert { severity: 3, at: 100 }
Alert { severity: 3, at: 500 }
Alert { severity: 2, at: 200 }
Alert { severity: 1, at: 300 }
Some(Alert { severity: 1, at: 300 })
```

`cmp` `severity`ni teskari (`other` bilan `self` almashgan) taqqoslaydi, tenglikda `at` bo'yicha davom etadi (`then_with`). `PartialOrd` shu `cmp` ustiga quriladi (`Some(self.cmp(other))`): ikkala implementatsiya mos bo'lishi shart, aks holda `<` va `sort` turlicha javob beradi. `max()` "eng katta" ni Ord bo'yicha topadi: bu yerda tartib teskari bo'lgani uchun eng kichik severity chiqdi, tartibning ma'nosi shu.

### Hash va Eq o'rtasidagi shart

`Hash` qiymatni hasher'ga beradi. `HashMap` va `HashSet` ikki trait'ni talab qiladi: `Eq + Hash`. Std hujjati ularni bog'laydigan qoidani yozadi: `k1 == k2` bo'lsa, `hash(k1) == hash(k2)` bo'lishi shart. Buzilsa, bu mantiqiy xato (logic error): xotira buzilmaydi, lekin `HashMap` kalitni topolmasligi yoki ikki marta saqlashi mumkin. `#[derive(PartialEq, Eq, Hash)]` birga ishlatilsa, qoida avtomatik bajariladi. Qo'lda yozilganda ikkalasi bir xil ma'lumotga asoslanishi kerak:

```rust run
use std::collections::{HashMap, HashSet};
use std::hash::{Hash, Hasher};

#[derive(Debug, Clone)]
struct Plate(String);

impl PartialEq for Plate {
    fn eq(&self, other: &Self) -> bool {
        self.0.eq_ignore_ascii_case(&other.0)
    }
}

impl Eq for Plate {}

impl Hash for Plate {
    fn hash<H: Hasher>(&self, state: &mut H) {
        self.0.to_ascii_lowercase().hash(state);
    }
}

#[derive(Debug, PartialEq, Eq, Hash, Clone, Copy)]
struct VehicleId(u32);

fn main() {
    let mut seen = HashSet::new();
    seen.insert(Plate(String::from("01A123BC")));
    seen.insert(Plate(String::from("01a123bc")));
    seen.insert(Plate(String::from("01B456DE")));
    println!("noyob raqamlar: {}", seen.len());

    let mut fuel: HashMap<VehicleId, f64> = HashMap::new();
    fuel.insert(VehicleId(7), 41.5);
    fuel.insert(VehicleId(9), 12.0);
    *fuel.entry(VehicleId(7)).or_insert(0.0) += 10.0;
    println!("7-avto: {:?}", fuel.get(&VehicleId(7)));
    println!("5-avto: {:?}", fuel.get(&VehicleId(5)));
}
```

```text
noyob raqamlar: 2
7-avto: Some(51.5)
5-avto: None
```

`Plate`ning `eq`i registrni hisobga olmaydi, shuning uchun `hash` ham kichik harfga o'tkazib hisoblaydi. Natijada `01A123BC` va `01a123bc` bitta kalit hisoblanadi (`noyob raqamlar: 2`). Agar `hash` registrni hisobga olsa, `eq` esa olmasa, teng kalitlar turli bucket'ga tushar edi. `VehicleId` kalit bo'lgan `HashMap`da `entry(...).or_insert(...)` va `get` ishlaydi (HashMap'ni 40-darsda chuqur ko'ramiz). Kalit bo'la olmaydigan tip:

```rust
use std::collections::HashMap;

#[derive(Debug, PartialEq)]
struct Zone {
    id: u32,
}

fn main() {
    let mut names = HashMap::new();
    names.insert(Zone { id: 1 }, "Toshkent");
    println!("{}", names.len());
}
```

Bu kod kompilyatsiya bo'lmaydi (compiler ikkita `E0277` beradi: `Eq` va `Hash` uchun; birinchisi):

```text
error[E0277]: the trait bound `Zone: Eq` is not satisfied
    --> src/main.rs:10:11
     |
  10 |     names.insert(Zone { id: 1 }, "Toshkent");
     |           ^^^^^^ -------------- `Zone` doesn't satisfy the trait bound
     |           |
     |           the trait `Eq` is not implemented for `Zone`
     |
note: required by a bound in `HashMap::<K, V, S, A>::insert`
    --> $RUSTLIB/std/src/collections/hash/map.rs:891:8
     |
 889 | impl<K, V, S, A> HashMap<K, V, S, A>
 890 | where
 891 |     K: Eq + Hash,
     |        ^^ required by this bound in `HashMap::<K, V, S, A>::insert`
...
1332 |     pub fn insert(&mut self, k: K, v: V) -> Option<V> {
     |
help: consider annotating `Zone` with `#[derive(Eq)]`
     |
   4 + #[derive(Eq)]
   5 | struct Zone {
     |
```

`HashMap::insert` `K: Eq + Hash` talab qiladi, `Zone` esa ikkalasini ham implement qilmaydi. `help` `#[derive(Eq)]` (va xuddi shunday `Hash`) qo'shishni taklif qiladi.

### Default va #[default]

`Default` "bo'sh" yoki boshlang'ich qiymat beradi. Struct'da derive barcha maydon `Default`ga ega bo'lsa ishlaydi. Enum'da qaysi variant default ekanini `#[default]` atributi belgilaydi (Rust 1.62 dan):

```rust run
#[derive(Debug, Default, Clone, Copy, PartialEq)]
enum Status {
    #[default]
    Idle,
    Moving,
    Parked,
}

#[derive(Debug, Default)]
struct Tracker {
    status: Status,
    speed_kmh: u32,
    label: String,
    last_fix: Option<(f64, f64)>,
}

fn main() {
    let t = Tracker::default();
    println!("{t:?}");
    let moving = Tracker {
        status: Status::Moving,
        speed_kmh: 64,
        ..Tracker::default()
    };
    println!("{moving:?}");
    println!(
        "{} {} {} {}",
        moving.status == Status::Moving,
        moving.speed_kmh,
        moving.label.is_empty(),
        moving.last_fix.is_none()
    );
    println!(
        "{:?} {:?}",
        Status::Parked,
        Status::default() == Status::Idle
    );
}
```

```text
Tracker { status: Idle, speed_kmh: 0, label: "", last_fix: None }
Tracker { status: Moving, speed_kmh: 64, label: "", last_fix: None }
true 64 true true
Parked true
```

API guidelines'ga ko'ra (C-COMMON-TRAITS) argumentsiz `new` mantiqiy bo'lsa, `Default` ham, `new` ham mavjud bo'lsin va ular bir xil natija bersin. `Default` ayniqsa konfiguratsiya struct'lari uchun foydali: foydalanuvchi faqat o'zgartirmoqchi bo'lgan maydonlarni yozadi, qolganini `..Default::default()` to'ldiradi.

## Misol: avtoparkdagi tiplar to'plami

Asosiy tavsiya: yangi tip yozayotganda mos trait'larni birdaniga qo'shing. Id kabi kichik newtype: `Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord, Default`. `f64` bor ma'lumot tipi (nuqta, o'lchov): `Debug, Clone, PartialEq` (va maydonlar Copy bo'lsa, `Copy`). Foydalanuvchiga ko'rinadigan tip: yana qo'lda `Display`. Pastdagi topshiriq aynan shu naqshni mashq qiladi: `HashMap<u32, Vehicle>` o'rniga `HashMap<VehicleId, Vehicle>` va `Display`.

## Qachon qo'llamaslik kerak

Hamma narsani derive qilmang. `Copy` kichik va arzon tipga mos; katta struct'ni implicit nusxalash kutilmagan xarajat (11-dars). `Default` "bo'sh" holat ma'noli bo'lmasa (masalan, majburiy `id` bo'lgan buyurtma) chalg'itadi: `Order::default()` ma'nosiz qiymatni jimgina yaratadi. `Ord`ni derive qilganda maydonlar tartibiga e'tibor bering: maydonlarni qayta tartiblash tartiblash natijasini jimgina o'zgartiradi. `Hash` va `Eq`ni qo'lda yozishda ikkalasi mos bo'lishi shart, aks holda `HashMap` xatosi topish qiyin. Sezgir ma'lumot (parol, token) bor tipda `Debug`ni derive qilmang: u log'ga chiqib ketadi; qo'lda yozib, maydonni yashiring (quyida). Va nihoyat, `Display` natijasini parsing uchun ishlatmang: format o'zgarishi mumkin, mashina uchun serde (75-dars) kabi aniq format ishlating.

Sezgir maydonni yashirishning odatiy yo'li `Formatter::debug_struct`dir: u derive qiladigan formatning o'zini beradi, faqat siz xohlagan maydon qiymatini almashtirasiz:

```rust run
use std::fmt;

struct Credentials {
    user: String,
    token: String,
}

impl fmt::Debug for Credentials {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.debug_struct("Credentials")
            .field("user", &self.user)
            .field("token", &"***")
            .finish()
    }
}

fn main() {
    let creds = Credentials {
        user: "dispatcher".to_string(),
        token: "s3cr3t-token".to_string(),
    };
    println!("{creds:?}");
    println!("{}", creds.token.len());
}
```

```text
Credentials { user: "dispatcher", token: "***" }
12
```

`{:#?}` ham xuddi shu `debug_struct` orqali ishlaydi, shuning uchun chiroyli (ko'p qatorli) chiqishda ham token ko'rinmaydi. Token qiymatining o'zi struct ichida o'zgarmay qoladi (`len()` 12 ni beradi): yashirish faqat formatlashda. Shu sababli token boshqa yo'l bilan ham chiqib ketmasligini tekshiring: masalan, `Display` yoki serde orqali serialization alohida yozilgan bo'lishi mumkin, `Debug`ni yopish ularni yopmaydi.

## Boshqa tillar bilan: TypeScript, Go va Java

TypeScript'da `toString`, `===` va `Map` kaliti obyekt identifikatoriga (reference'ga) tayanadi: ikki bir xil ma'lumotli obyekt `===` bo'yicha teng emas va `Map` kaliti sifatida boshqa-boshqa hisoblanadi. Rust'da qiymat tengligi `PartialEq` orqali aniqlanadi, shuning uchun `VehicleId(7) == VehicleId(7)` va `HashMap` kaliti sifatida ham bir xil. Go'da struct `==` bilan taqqoslanadi va `map` kaliti bo'ladi (agar maydonlari comparable bo'lsa), `fmt.Stringer` Rust'ning `Display`iga yaqin, lekin tartiblash uchun alohida `sort.Slice` funksiyasi yoziladi. Java'dagi `equals`/`hashCode` juftligi Rust'ning `PartialEq`/`Hash` shartiga mos: Java'da ularni mos yozmaslik jim xato, Rust'da `derive` ikkalasini birga yozib shu xatoni oldini oladi.

## Xulosa

- `#[derive]` trait'ni maydonlar bo'yicha avtomatik yozadi; hamma maydon ham shu trait'ni implement qilgan bo'lishi shart.
- `Debug` dasturchi uchun (`{:?}`, derive qilinadi), `Display` foydalanuvchi uchun (`{}`, qo'lda yoziladi, `to_string()` bepul); `Display`siz `{}` E0277.
- `Eq` refleksivlikni kafolatlaydi, `f64` unga javob bermaydi (NaN): `f64`li struct `PartialEq` oladi, `Eq`/`Hash`/`Ord` esa yo'q.
- Derive qilingan tartib: struct'da maydonlar e'lon tartibida, enum'da variantlar e'lon tartibida; biznes tartib uchun `Ord`ni qo'lda yozing va `PartialOrd`ni `cmp` ustiga quring.
- `HashMap`/`HashSet` kaliti `Eq + Hash` talab qiladi; qo'lda yozganda `k1 == k2` bo'lsa hash'lar teng bo'lishi shart.
- `Default` boshlang'ich qiymatni beradi; enum'da `#[default]` (Rust 1.62 dan); sezgir ma'lumotli tipda `Debug`ni qo'lda yozing.
