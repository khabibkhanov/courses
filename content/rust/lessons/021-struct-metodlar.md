---
n: 21
slug: struct-metodlar
title: "Struct, impl bloklari va metodlar: self, &self, &mut self"
summary: "Struct bilan ma'lumotni nomli maydonlarga bo'lish, tuple va unit struct, struct update sintaksisi va uning move oqibati, impl bloki, associated function va metodlarda self, &self, &mut self tanlovi, har bir tanlov uchun haqiqiy compiler xatolari."
duration: 40
sources:
  - id: rust-book
    note: "5-bob (Using Structs to Structure Related Data): struct ta'rifi, field init shorthand, struct update sintaksisi, tuple va unit-like struct, metodlar va associated function'lar"
  - id: rust-ref
    note: "Items bo'limidagi Structs va Implementations sahifalari, Method call expressions: receiver tipi va avtomatik reference olish"
  - id: api-guidelines
    note: "C-METHOD (aniq receiver bor funksiya metod bo'ladi), C-CTOR (konstruktor sifatida static inherent metod) va C-BUILDER bo'limlari"
quiz:
  - q: "`let trip = Trip { vehicle_id: 7, distance_km: 0.0 };` yozilgan, keyin `trip.distance_km += 12.4;` chaqirilsa nima bo'ladi?"
    options:
      - "Kompilyatsiya bo'ladi, chunki maydon f64 va Copy"
      - "Kompilyatsiya bo'lmaydi: E0594, binding `mut` emas; Rust'da alohida maydonni `mut` qilib bo'lmaydi"
      - "Kompilyatsiya bo'ladi, lekin runtime'da panic chiqadi"
      - "Kompilyatsiya bo'lmaydi, faqat `distance_km` maydonini `mut distance_km: f64` deb e'lon qilish yordam beradi"
    answer: 1
    explain: "Mutability maydonga emas, butun binding'ga tegishli. Tuzatish: `let mut trip`. Struct ta'rifida `mut distance_km: f64` yozish sintaksis xatosi, Rust'da bunday narsa yo'q."
  - q: "`let b = Trip { distance_km: 48.2, ..a };` dan keyin `a` haqida qaysi gap to'g'ri (Trip'da `String` maydoni bor)?"
    options:
      - "`a` to'liq ishlatilaveradi: update sintaksisi qolgan maydonlarning nusxasini oladi"
      - "`a` butunlay yaroqsiz: `..a` butun struct'ni ko'chiradi va maydonlari o'qilmaydi"
      - "`a` butun holda ishlatilmaydi, lekin ko'chmagan Copy maydonlarini o'qish mumkin"
      - "Faqat `a.driver` ko'chadi, shunda ham `a`ni `{a:?}` bilan chop etish mumkin"
    answer: 2
    explain: "`..a` faqat `b`da ko'rsatilmagan maydonlarni oladi. String maydon move bo'ladi (partial move), Copy maydonlar nusxalanadi. `a` butun holda (masalan `{a:?}` yoki `a` o'zi bilan) ishlatilmaydi, ammo ko'chirilmagan maydonlarga murojaat ruxsat etiladi."
  - q: "`fn into_report(self) -> String` metodi bor. `let r = tank.into_report();` dan keyin `tank.level_l` o'qilsa nima bo'ladi?"
    options:
      - "E0382: `self` olgan metod `tank`ni ko'chirib olgan"
      - "Ishlaydi: `self` faqat nom, qiymat joyida qoladi"
      - "E0596: metoddan keyin o'qish uchun `tank` mut emas"
      - "Ishlaydi: `level_l` `f64`, ya'ni Copy bo'lgani uchun"
    answer: 0
    explain: "Receiver `self` (qiymat bo'yicha) bo'lsa, chaqiruv `tank`ni metodga ko'chiradi. Compiler xatosi `takes ownership of the receiver self` deb aniq aytadi. Maydonlar Copy bo'lishi `tank` ko'chirilgan faktini o'zgartirmaydi."
  - q: "Qaysi metod imzosi `FuelTank` ichidagi darajani o'zgartirishga ruxsat beradi, lekin chaqiruvdan keyin tank'dan foydalanishda davom etish mumkin?"
    options:
      - "`fn refuel(self, liters: f64) -> f64`"
      - "`fn refuel(&self, liters: f64)`, chunki `&` hamma narsaga ruxsat beradi"
      - "`fn refuel(mut self, liters: f64)`, chunki `mut` qiymatni qaytaradi"
      - "`fn refuel(&mut self, liters: f64) -> f64`"
    answer: 3
    explain: "`&mut self` vaqtinchalik mutable borrow beradi: o'zgartirish mumkin, chaqiruv tugagach tank egasida qoladi. `&self` bilan `self.level_l += x` kompilyatsiya bo'lmaydi, `self` va `mut self` esa qiymatni ko'chirib oladi."
  - q: "`Trip::new(1).driver(\"Ali\")` zanjirida `driver` imzosi `fn driver(mut self, name: &str) -> Self`. Bu yerda `mut self` nimani anglatadi?"
    options:
      - "Metod `&mut self` kabi ishlaydi va chaqiruvchi o'zining qiymatini saqlab qoladi"
      - "Metod `Trip`ni egalik bilan oladi va ichkarida o'zgartirib qaytara oladi"
      - "Metod `Trip` nusxasini oladi, chunki `mut` barcha maydonlarni Copy qilib beradi"
      - "Metod `Trip`ni qarz oladi, `mut` esa faqat `Self` qaytarilishini bildiradi"
    answer: 1
    explain: "`mut self` - qiymat bo'yicha olingan `self` parametrini mutable binding qiladi, xuddi `fn f(mut x: i32)` kabi. Qiymat ko'chadi, o'zgartiriladi va `Self` sifatida qaytariladi: builder zanjirining asosi."
  - q: "`Trip::label(&a)` va `a.label()` (bu yerda `fn label(&self) -> String`) orasida farq bormi?"
    options:
      - "Yo'q, ikkalasi bir xil: nuqta sintaksisi receiver'ga avtomatik `&` qo'yadi"
      - "Bor: nuqta sintaksisi `a`ni ko'chiradi, ikkinchisi ko'chirmaydi"
      - "Bor: ikkinchisi faqat associated function uchun ishlaydi, metod uchun emas"
      - "Bor: birinchisi dynamic dispatch ishlatadi"
    answer: 0
    explain: "Metod aslida birinchi parametri `self` bo'lgan funksiya. `a.label()` compiler tomonidan `Trip::label(&a)` ga aylantiriladi (avtomatik referencing). Natija va tezlik bir xil, dynamic dispatch esa bu yerda umuman yo'q."
task:
  title: "Erkin funksiyalarni FuelTank metodlariga aylantiring"
  prompt: |
    Avtopark monitoring platformasida yoqilg'i baki `FuelTank` struct'i va uni boshqaradigan erkin funksiyalar bor. Funksiyalarning hammasi birinchi parametr sifatida bakni oladi, ya'ni ular aniq bir tipga tegishli operatsiyalar (API guidelines'dagi C-METHOD qoidasi).

    Vazifa: `new_tank`, `refuel`, `consume` va `percent` funksiyalarini `impl FuelTank` blokidagi `new`, `refuel`, `consume` va `percent` metodlariga aylantiring. Receiver'ni to'g'ri tanlang: o'zgartiradiganlari `&mut self`, faqat o'qiydigani `&self`. Bundan tashqari `into_summary(self) -> String` metodini qo'shing: u `"20.0/50.0 l"` ko'rinishida (bir xonali kasr bilan) hisobot qaytaradi va bakni iste'mol qiladi. `main` yangi metodlarni ishlatsin.
  lang: rust
  starter: |
    struct FuelTank {
        capacity_l: f64,
        level_l: f64,
    }

    fn new_tank(capacity_l: f64) -> FuelTank {
        FuelTank {
            capacity_l,
            level_l: 0.0,
        }
    }

    fn refuel(tank: &mut FuelTank, liters: f64) -> f64 {
        let added = liters.min(tank.capacity_l - tank.level_l);
        tank.level_l += added;
        added
    }

    fn consume(tank: &mut FuelTank, liters: f64) -> bool {
        if liters > tank.level_l {
            return false;
        }
        tank.level_l -= liters;
        true
    }

    fn percent(tank: &FuelTank) -> f64 {
        tank.level_l / tank.capacity_l * 100.0
    }

    fn main() {
        let mut tank = new_tank(50.0);
        refuel(&mut tank, 20.0);
        let ok = consume(&mut tank, 5.0);
        println!("{ok} {:.1}%", percent(&tank));
    }
  solution: |
    struct FuelTank {
        capacity_l: f64,
        level_l: f64,
    }

    impl FuelTank {
        fn new(capacity_l: f64) -> Self {
            Self {
                capacity_l,
                level_l: 0.0,
            }
        }

        fn refuel(&mut self, liters: f64) -> f64 {
            let added = liters.min(self.capacity_l - self.level_l);
            self.level_l += added;
            added
        }

        fn consume(&mut self, liters: f64) -> bool {
            if liters > self.level_l {
                return false;
            }
            self.level_l -= liters;
            true
        }

        fn percent(&self) -> f64 {
            self.level_l / self.capacity_l * 100.0
        }

        fn into_summary(self) -> String {
            format!("{:.1}/{:.1} l", self.level_l, self.capacity_l)
        }
    }

    fn main() {
        let mut tank = FuelTank::new(50.0);
        tank.refuel(20.0);
        let ok = tank.consume(5.0);
        println!("{ok} {:.1}%", tank.percent());
        println!("{}", tank.into_summary());
    }
  solutionNotes: |
    - `new` receiver olmaydi, shuning uchun associated function: `FuelTank::new(50.0)` ko'rinishida chaqiriladi va `Self` qaytaradi.
    - `refuel` va `consume` bakni o'zgartiradi, shuning uchun `&mut self`. Chaqiruvchi binding'ni `let mut tank` qilishi shart.
    - `percent` faqat o'qiydi, `&self` yetarli: bir vaqtda ko'p o'qish mumkin va tank egasida qoladi.
    - `into_summary(self)` bakni ko'chiradi: hisobotdan keyin tank kerak emasligini tip darajasida ifodalaydi. Undan keyin `tank` ishlatilsa compiler E0382 beradi.
    - Funksiyadan metodga o'tishning mexanik qadami: `tank` parametri o'rniga `self`, `tank.capacity_l` o'rniga `self.capacity_l` yoziladi.
  checklist:
    - "Erkin funksiyalar qolmagan, hammasi `impl FuelTank` ichida"
    - "`refuel` va `consume` `&mut self` oladi, `percent` `&self` oladi"
    - "`new` receiver'siz associated function va `Self` qaytaradi"
    - "`into_summary(self)` `20.0/50.0 l` shaklidagi satr qaytaradi"
    - "Dastur kompilyatsiya bo'ladi va `true 30.0%` chiqaradi"
---

## Muammo

Telemetriya servisida bir GPS nuqtasi kamida ikki son: kenglik va uzunlik. Bir safar esa avto identifikatori, haydovchi, boshlanish nuqtasi, bosib o'tilgan masofa va holat kerak. Agar bularni alohida o'zgaruvchilar yoki uzun tuple (`(u32, String, f64, f64, f64, bool)`) sifatida uzatsangiz, ikki xil xato ro'y beradi. Birinchisi: funksiya beshta parametr oladi va ikkita `f64`ni almashtirib yuborish compiler tomonidan sezilmaydi, chunki tiplar bir xil. Ikkinchisi: tuple'da `trip.4` nimani bildirishini faqat kod muallifi biladi.

Struct bu ikki muammoni hal qiladi: tegishli ma'lumotni bitta nomli tipga yig'adi. Metodlar esa shu ma'lumot ustidagi amallarni tipning o'ziga biriktiradi. TypeScript'da bu `interface` bilan `class`, Go'da `struct` bilan metod receiver'i. Rust'da g'oya Go'ga yaqin (ma'lumot va metodlar alohida yoziladi), lekin bitta muhim farq bor: metodning receiver'i ownership tizimiga bog'langan. `self`, `&self` va `&mut self` orasidagi tanlov "bu metod qiymatni o'qiydimi, o'zgartiradimi yoki iste'mol qiladimi" degan savolga tip darajasida javob beradi. Bu darsda aynan shu tanlovni o'rganamiz.

## Asosiy g'oya

### Nomli maydonli struct

Struct `struct` kalit so'zi, nom va maydonlar ro'yxati bilan e'lon qilinadi. Har bir maydonning nomi va tipi bor. Qiymat yaratishda maydonlar tartibi muhim emas, lekin hammasi ko'rsatilishi shart: Rust'da "default" qiymat yo'q, boshlanmagan maydon bo'lmaydi.

```rust run
#[derive(Debug)]
struct GpsPoint {
    lat: f64,
    lon: f64,
}

struct Trip {
    vehicle_id: u32,
    driver: String,
    start: GpsPoint,
    distance_km: f64,
}

fn main() {
    let lat = 41.311;
    let lon = 69.279;
    let start = GpsPoint { lat, lon };

    let mut trip = Trip {
        vehicle_id: 7,
        driver: String::from("Dilshod"),
        start,
        distance_km: 0.0,
    };
    trip.distance_km += 12.4;

    println!(
        "avto {} ({}): {:.1} km, boshlanish {:?}",
        trip.vehicle_id, trip.driver, trip.distance_km, trip.start
    );
    println!("kenglik: {}, uzunlik: {}", trip.start.lat, trip.start.lon);
}
```

```text
avto 7 (Dilshod): 12.4 km, boshlanish GpsPoint { lat: 41.311, lon: 69.279 }
kenglik: 41.311, uzunlik: 69.279
```

Kodda ikkita narsaga e'tibor bering. Birinchisi, `GpsPoint { lat, lon }` yozuvi: o'zgaruvchi nomi maydon nomi bilan bir xil bo'lsa, `lat: lat` o'rniga qisqa `lat` yoziladi (field init shorthand). Ikkinchisi, `#[derive(Debug)]` atributi: u `{:?}` formati uchun chop etishni avtomatik yozib beradi. Derive va `Debug` haqida 26-darsda batafsil gaplashamiz, hozircha "compiler bu tip uchun chop etish kodini o'zi yozadi" deb qabul qiling.

Struct maydonlari to'g'ridan-to'g'ri joylashadi: `trip.start.lat` ikkita nuqta bilan ichma-ich maydonga boradi, hech qanday qo'shimcha ko'rsatkich (pointer) orqali emas. Struct'ning xotirada aniq tartibi spetsifikatsiyada kafolatlanmagan (Reference'da aytilgani bo'yicha, aniq joylashuv uchun `repr` atributi kerak, 67-darsda ko'ramiz).

### Mutability butun binding'ga tegishli

Rust'da alohida maydonni `mut` deb belgilab bo'lmaydi. O'zgartirish huquqi `let` bilan e'lon qilingan binding'ga tegadi. Bu kod kompilyatsiya bo'lmaydi:

```rust
struct Trip {
    vehicle_id: u32,
    distance_km: f64,
}

fn main() {
    let trip = Trip {
        vehicle_id: 7,
        distance_km: 0.0,
    };
    trip.distance_km += 12.4;
    println!("{} {}", trip.vehicle_id, trip.distance_km);
}
```

Compiler xatosi:

```text
error[E0594]: cannot assign to `trip.distance_km`, as `trip` is not declared as mutable
  --> src/main.rs:11:5
   |
11 |     trip.distance_km += 12.4;
   |     ^^^^^^^^^^^^^^^^^^^^^^^^ cannot assign
   |
help: consider changing this to be mutable
   |
 7 |     let mut trip = Trip {
   |         +++
```

Xatoni o'qishni o'rganing. Birinchi qator xato kodi (`E0594`) va qisqa mazmun: `trip` mutable emas, shuning uchun uning maydoniga yozib bo'lmaydi. Keyin aynan qaysi qatordagi qaysi ifoda aybdor ekani ko'rsatiladi, oxirida esa `help` tuzatishni ko'rsatadi: `let` dan keyin `mut` qo'shing. Bu qoidaning sababi ownership tizimida: struct qiymatining bitta egasi bor, egasi o'zgartirishga ruxsat bergan yoki bermagan. "Bu maydon o'zgaradi, bu o'zgarmaydi" degan aralash holat borrow checker uchun murakkab bo'lardi va 12-darsda o'rgangan `&mut` qoidalarini buzardi. Rust bu murakkablikni kamaytirish uchun ruxsatni butun qiymatga beradi.

### Tuple struct va unit struct

Maydon nomlari kerak bo'lmasa, tuple struct ishlatiladi: maydonlar nomsiz, `.0`, `.1` bilan olinadi. Maydonsiz struct esa unit-like struct deb ataladi.

```rust run
struct Kilometers(f64);
struct Rgb(u8, u8, u8);
struct HealthCheck;

fn main() {
    let d = Kilometers(12.4);
    let color = Rgb(206, 66, 43);
    let _probe = HealthCheck;

    println!("{} km", d.0);
    println!("rang: {} {} {}", color.0, color.1, color.2);

    let Kilometers(value) = d;
    println!("ichidan: {value}");

    println!("Kilometers: {} bayt", std::mem::size_of::<Kilometers>());
    println!("HealthCheck: {} bayt", std::mem::size_of::<HealthCheck>());
}
```

```text
12.4 km
rang: 206 66 43
ichidan: 12.4
Kilometers: 8 bayt
HealthCheck: 0 bayt
```

`Kilometers(f64)` va oddiy `f64` bir xil xotira egallaydi (8 bayt), lekin tip tizimi ularni ajratadi: `fn plan(distance: Kilometers)` funksiyasiga oddiy `f64` bera olmaysiz. Bu "newtype" naqshi, 30-darsda uning foydalarini (birliklarni aralashtirib yubormaslik, orphan rule'dan o'tish) batafsil ko'ramiz. Unit struct `HealthCheck` esa nol bayt egallaydi: unda ma'lumot yo'q, faqat tip bor, keyinroq trait'larni biriktirish uchun foydali (24-dars). Reference'ga ko'ra, tuple struct tip bilan birga bir xil nomli konstruktor funksiyasini ham e'lon qiladi: `Kilometers(12.4)` aslida funksiya chaqiruvi.

### Struct update sintaksisi va uning move oqibati

Ko'p maydoni bor struct'dan farqi kam yangi qiymat kerak bo'lsa, `..` sintaksisi qolgan maydonlarni mavjud qiymatdan oladi.

```rust run
#[derive(Debug)]
struct Trip {
    vehicle_id: u32,
    driver: String,
    distance_km: f64,
    active: bool,
}

fn main() {
    let template = Trip {
        vehicle_id: 7,
        driver: String::from("Dilshod"),
        distance_km: 0.0,
        active: true,
    };

    let finished = Trip {
        distance_km: 48.2,
        active: false,
        ..template
    };

    println!("{finished:?}");
    println!(
        "{} {} {} {}",
        finished.vehicle_id, finished.driver, finished.distance_km, finished.active
    );
    println!("shablon id: {}", template.vehicle_id);
}
```

```text
Trip { vehicle_id: 7, driver: "Dilshod", distance_km: 48.2, active: false }
7 Dilshod 48.2 false
shablon id: 7
```

Bu yerda nozik joy bor. `..template` yozuvi `driver` maydonini `template`dan `finished`ga ko'chiradi, chunki `String` Copy emas (10-darsdagi move qoidasi). `vehicle_id` esa `u32`, u nusxalanadi. Natijada `template` qisman ko'chirilgan holatda qoladi: `template.vehicle_id`ni o'qish mumkin (chiqishning oxirgi qatori), lekin `template`ni butun holda ishlatib bo'lmaydi. Buni compiler xatosida ko'ring:

```rust
#[derive(Debug)]
struct Trip {
    vehicle_id: u32,
    driver: String,
    distance_km: f64,
}

fn main() {
    let template = Trip {
        vehicle_id: 7,
        driver: String::from("Dilshod"),
        distance_km: 0.0,
    };

    let finished = Trip {
        distance_km: 48.2,
        ..template
    };

    println!("{finished:?}");
    println!("{template:?}");
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0382]: borrow of partially moved value: `template`
  --> src/main.rs:21:16
   |
15 |       let finished = Trip {
   |  ____________________-
16 | |         distance_km: 48.2,
17 | |         ..template
18 | |     };
   | |_____- value partially moved here
...
21 |       println!("{template:?}");
   |                  ^^^^^^^^ value borrowed here after partial move
   |
   = note: partial move occurs because `template.driver` has type `String`, which does not implement the `Copy` trait
```

"Partially moved" iborasi aynan shu holat: struct'ning bir qismi ko'chgan, qolgan qismi joyida. Xato matni qaysi maydon ko'chganini ham aytadi (`template.driver`). Agar `driver`ni ham qo'lda berib, faqat Copy maydonlarni `..template` orqali olsangiz, `template` to'liq ishlatiladigan qoladi. Qoida oddiy: `..` har bir olinadigan maydon uchun oddiy tayinlash kabi ishlaydi, ya'ni Copy bo'lmasa move.

## Chuqurroq: impl bloki va receiver tanlovi

### impl va associated function

Metodlar struct ta'rifining ichida emas, alohida `impl` blokida yoziladi. `Self` shu blok tegishli bo'lgan tipning qisqa nomi. `self` parametri bo'lmagan funksiya associated function deb ataladi va `Tip::nom(...)` ko'rinishida chaqiriladi, `self` parametri bor funksiya esa metod va `qiymat.nom(...)` ko'rinishida chaqiriladi. API guidelines (C-CTOR) konstruktorlarni aynan associated function sifatida, odatda `new` nomi bilan yozishni tavsiya qiladi: Rust'da "konstruktor" til tushunchasi emas, shunchaki an'ana. Maydon yaratish uchun struct literal doim ishlaydi, `new` esa qiymatni tekshirish, boshlang'ich holatni belgilash yoki maydonlarni yashirish uchun kerak.

### Uch xil receiver

Metodning birinchi parametri uch shakldan birida bo'ladi va har biri ownership bilan bevosita bog'liq:

| Receiver | Aslida | Ma'nosi | Chaqiruvdan keyin qiymat |
|---|---|---|---|
| `&self` | `self: &Self` | faqat o'qiydi | egasida, ishlatish mumkin |
| `&mut self` | `self: &mut Self` | o'zgartiradi | egasida, ishlatish mumkin |
| `self` | `self: Self` | iste'mol qiladi | ko'chgan, ishlatib bo'lmaydi |

Quyidagi misolda uchalasi ham bor:

```rust run
struct FuelTank {
    capacity_l: f64,
    level_l: f64,
}

impl FuelTank {
    const MIN_RESERVE_L: f64 = 5.0;

    fn new(capacity_l: f64) -> Self {
        Self {
            capacity_l,
            level_l: 0.0,
        }
    }

    fn level(&self) -> f64 {
        self.level_l
    }

    fn is_low(&self) -> bool {
        self.level_l < Self::MIN_RESERVE_L
    }

    fn refuel(&mut self, liters: f64) -> f64 {
        let free = self.capacity_l - self.level_l;
        let added = liters.min(free);
        self.level_l += added;
        added
    }

    fn into_report(self) -> String {
        format!("{:.1}/{:.1} l", self.level_l, self.capacity_l)
    }
}

fn main() {
    let mut tank = FuelTank::new(60.0);
    println!("past: {}", tank.is_low());

    let added = tank.refuel(45.5);
    println!("quyildi: {added}, daraja: {}", tank.level());

    let extra = tank.refuel(30.0);
    println!("yana quyildi: {extra}");

    println!("hisobot: {}", tank.into_report());
}
```

```text
past: true
quyildi: 45.5, daraja: 45.5
yana quyildi: 14.5
hisobot: 60.0/60.0 l
```

`const MIN_RESERVE_L` associated const: tipga biriktirilgan doimiy, u `Self::MIN_RESERVE_L` ko'rinishida o'qiladi (28-darsda batafsil). `is_low` va `level` faqat o'qiydi: `&self`. `refuel` darajani o'zgartiradi: `&mut self`, shuning uchun `main`da `let mut tank` yozilgan. `into_report` esa `self` oladi: hisobot tayyorlangandan keyin bak "tugaydi". Uchinchi tanlovning ma'nosi eng nozik, shuning uchun xatolarini ham ko'rib chiqamiz. Birinchi xato: `&mut self` metodini mutable bo'lmagan binding'da chaqirish.

```rust
struct FuelTank {
    capacity_l: f64,
    level_l: f64,
}

impl FuelTank {
    fn refuel(&mut self, liters: f64) {
        self.level_l = (self.level_l + liters).min(self.capacity_l);
    }
}

fn main() {
    let tank = FuelTank {
        capacity_l: 60.0,
        level_l: 12.0,
    };
    tank.refuel(10.0);
    println!("{}", tank.level_l);
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0596]: cannot borrow `tank` as mutable, as it is not declared as mutable
  --> src/main.rs:17:5
   |
17 |     tank.refuel(10.0);
   |     ^^^^ cannot borrow as mutable
   |
help: consider changing this to be mutable
   |
13 |     let mut tank = FuelTank {
   |         +++
```

Diqqat qiling: xato `refuel` ichida emas, chaqiruv joyida. Nuqta sintaksisi `tank.refuel(10.0)` ni `FuelTank::refuel(&mut tank, 10.0)` ga aylantiradi, `&mut tank` esa `tank` mutable bo'lishini talab qiladi. Ikkinchi xato: `self` bilan metoddan keyin qiymatdan foydalanish.

```rust
struct FuelTank {
    capacity_l: f64,
    level_l: f64,
}

impl FuelTank {
    fn into_report(self) -> String {
        format!("{:.1}/{:.1} l", self.level_l, self.capacity_l)
    }
}

fn main() {
    let tank = FuelTank {
        capacity_l: 60.0,
        level_l: 12.0,
    };
    let report = tank.into_report();
    println!("{report}");
    println!("{}", tank.level_l);
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0382]: borrow of moved value: `tank`
  --> src/main.rs:19:20
   |
13 |     let tank = FuelTank {
   |         ---- move occurs because `tank` has type `FuelTank`, which does not implement the `Copy` trait
...
17 |     let report = tank.into_report();
   |                       ------------- `tank` moved due to this method call
18 |     println!("{report}");
19 |     println!("{}", tank.level_l);
   |                    ^^^^^^^^^^^^ value borrowed here after move
   |
note: `FuelTank::into_report` takes ownership of the receiver `self`, which moves `tank`
  --> src/main.rs:7:20
   |
 7 |     fn into_report(self) -> String {
   |                    ^^^^
```

Bu 10-darsdagi move qoidasining metod ko'rinishi. Xato matnining oxirgi `note`i eng foydali qismi: u metod imzosidagi aynan `self` ga ishora qiladi va "bu metod egalik oladi" deydi. Metod nomlash bu yerda yordam beradi: Rust standart kutubxonasida `into_` prefiksi (`into_bytes`, `into_iter`) qiymatni iste'mol qiladigan metodlarga beriladi, `as_` va `to_` esa ko'chirmaydi. Shu sababli `into_report` nomi o'quvchiga imzoni ko'rmasdan ham signal beradi.

### Avtomatik referencing

Nega `tank.level()` yozamiz, `(&tank).level()` emas? Chunki metod chaqirish ifodasida compiler receiver'ni avtomatik moslaydi: Reference'dagi qoidaga ko'ra u qiymat tipi uchun, so'ng `&` va `&mut` qo'yilgan variantlari uchun mos metod qidiradi. Natijada `a.label()` va `Trip::label(&a)` bir xil. Bu Go'dagi `x.Method()` bilan `(&x).Method()` avtomatik almashishiga o'xshaydi, lekin Rust'da natija tipda ko'rinadi: `&mut` kerak bo'lsa, binding `mut` bo'lishi shart. C++'dagi kabi `->` operatori yo'q, chunki ko'rsatkich orqali ham `.` ishlaydi (avtomatik dereference).

### Ko'p impl bloki va builder

Bitta tip uchun istalgancha `impl` bloki yozish mumkin. Bu o'z-o'zidan zarur emas, lekin ba'zan mantiqiy guruhlash (konstruktorlar alohida, hisob-kitob alohida) va generic kod bilan shartli metodlar uchun kerak bo'ladi (25-dars). `self` ni qiymat bilan olib, qaytarish usuli esa builder naqshining asosi:

```rust run
#[derive(Debug)]
struct Trip {
    vehicle_id: u32,
    driver: String,
    note: String,
}

impl Trip {
    fn new(vehicle_id: u32) -> Self {
        Self {
            vehicle_id,
            driver: String::from("noma'lum"),
            note: String::new(),
        }
    }

    fn driver(mut self, name: &str) -> Self {
        self.driver = name.to_string();
        self
    }

    fn note(mut self, text: &str) -> Self {
        self.note = text.to_string();
        self
    }
}

impl Trip {
    fn label(&self) -> String {
        format!("#{} - {}", self.vehicle_id, self.driver)
    }
}

fn main() {
    let trip = Trip::new(7).driver("Dilshod").note("kechki smena");
    println!("{}", trip.label());
    println!("{trip:?}");

    // Ikki yozuv bir xil ma'noda:
    let a = Trip::new(1);
    println!("{}", a.label());
    println!("{}", Trip::label(&a));
}
```

```text
#7 - Dilshod
Trip { vehicle_id: 7, driver: "Dilshod", note: "kechki smena" }
#1 - noma'lum
#1 - noma'lum
```

`driver(mut self, ...) -> Self` qiymatni oladi, o'zgartiradi va qaytaradi. Ko'chish zanjir bo'ylab davom etadi, nusxa olinmaydi va oraliq o'zgaruvchi kerak emas. API guidelines (C-BUILDER) murakkab qiymat yaratish uchun aynan shunday builder'ni tavsiya qiladi.

## Misol: yoqilg'i baki

Endi hammasini birlashtirgan amaliy qaror: bak darajasi `capacity_l`dan oshib ketmasligi kerak. Oddiy `pub level_l: f64` maydonini ochib, tashqi kod `tank.level_l = 999.0` yozishi mumkin. Metod esa invariantni bir joyda ushlaydi: `refuel` ichida `liters.min(free)` yozilgan, shuning uchun hech qanday chaqiruv bakni to'ldirib yuborolmaydi, ortiqchasi esa qaytarilgan `added` qiymatida ko'rinadi. Maydonlarni tashqi koddan yashirish (privacy) modul tizimiga bog'liq, 35-darsda ko'ramiz; hozircha muhimi: tip va uning amallari bitta joyda turadi, "bakni to'ldirish" qoidasi kod bo'ylab tarqalmaydi.

Receiver tanlashda amaliy yo'l-yo'riq:

- Avval `&self` bilan boshlang. Metod faqat o'qisa, bu eng moslashuvchan variant.
- O'zgartirish kerak bo'lsa `&mut self`. Chaqiruvchi talabni compiler xatosi orqali biladi.
- `self` ni faqat qiymat iste'mol bo'lganda yoki boshqa tipga aylanganda tanlang: `into_report`, builder'dagi `driver`, yoki "holat o'tishi" (23-darsda enum bilan ko'rasiz).
- Funksiya aniq bir tipga tegishli bo'lsa, erkin funksiya o'rniga metod yozing. API guidelines (C-METHOD) sabablarini sanaydi: import qilish shart emas, avtomatik borrow, rustdoc'da "bu tip bilan nima qilish mumkin" ro'yxati.

## Qachon qo'llamaslik kerak

Struct va metod har doim to'g'ri tanlov emas. Bir marta ishlatiladigan ikkita qiymatni qaytarish uchun alohida struct e'lon qilish ortiqcha: tuple `(f64, f64)` yetarli, lekin ma'nosi tushunarsiz bo'la boshlasa, nomli struct'ga o'ting. Ikkinchi holat: metodlar to'plami hech qaysi tipga "tegishli" bo'lmasa (masalan, ikki xil tipni qabul qiladigan hisob funksiyasi), erkin funksiya toza qoladi; metod qilish uchun sun'iy tashuvchi struct yaratmang. Uchinchi holat: har bir maydonni o'qish va yozish uchun `get_x`/`set_x` metodlari yozish. Agar tip shunchaki ma'lumot tashuvchi bo'lsa va hech qanday qoida (invariant) ushlamasa, maydonlar to'g'ridan-to'g'ri ochiq bo'lishi tabiiy. API guidelines'dagi C-GETTER ham getter nomini `get_` bilan boshlamaslikni tavsiya qiladi.

`self` bilan ko'chirishda ham ehtiyot bo'ling: kichik, Copy tipli qiymat uchun `self` arzon va qulay, lekin katta struct'ni `self` bilan olish chaqiruvchini keyingi foydalanishdan mahrum qiladi. Savol doim bir xil: metod qiymatni iste'mol qilishi kerakmi?

## Boshqa tillar bilan: TypeScript va Go

TypeScript'da obyekt reference orqali uzatiladi va `trip.distance += 1` har qanday joyda ishlaydi: metod holatni o'zgartiradimi, imzodan bilib bo'lmaydi. Rust'da `&self` va `&mut self` farqi imzoning o'zida turadi, shuning uchun "bu metod holatni o'zgartiradimi" savoliga kodni o'qimasdan javob olasiz. Go'da metod receiver'i `func (t *FuelTank) Refuel()` ko'rinishida: pointer receiver o'zgartiradi, qiymat receiver nusxa oladi. Rust'ning `&mut self` ga o'xshaydi, lekin Rust qo'shimcha kafolat beradi: o'zgartirish paytida boshqa hech kim shu qiymatga reference ushlab turmaydi (12-dars), Go'da esa shunday tekshiruv yo'q. Go'dagi qiymat receiver'ning nusxa olishi Rust'da `self` ga ham, `Clone` chaqirishga ham to'liq mos kelmaydi: Rust'da `self` nusxa olmaydi, ko'chiradi. C++ bilan taqqoslaganda, `&self` metodi `const` metodga yaqin, ammo Rust'da bu farq majburan tekshiriladi.

## Xulosa

- Struct tegishli ma'lumotni nomli maydonlarga yig'adi; hamma maydon boshlang'ich qiymat bilan berilishi shart. Tuple struct nomsiz maydonlar, unit struct maydonsiz va nol bayt.
- Mutability binding'ga tegishli: maydonni o'zgartirish uchun butun qiymat `let mut` bilan e'lon qilinadi (E0594).
- `..boshqa` sintaksisi qolgan maydonlarni oladi; Copy bo'lmagan maydon ko'chadi va manba struct qisman ko'chirilgan bo'ladi (E0382).
- `impl` blokidagi `self` parametri bor funksiya metod, yo'q bo'lsa associated function (`new` kabi konstruktorlar).
- Receiver tanlovi: `&self` o'qiydi, `&mut self` o'zgartiradi (E0596 - binding `mut` emas), `self` iste'mol qiladi (E0382 - chaqiruvdan keyin ishlatib bo'lmaydi).
- `a.m()` compiler tomonidan `Tip::m(&a)` yoki `Tip::m(&mut a)` ga aylantiriladi; builder uchun `mut self` va `Self` qaytarish ishlatiladi.
