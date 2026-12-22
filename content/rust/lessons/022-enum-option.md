---
n: 22
slug: enum-option
title: "Enum va Option: null'siz dunyo"
summary: "Enum'ning variantlari va ma'lumot tashishi, match'ning to'liqligi (exhaustiveness) va E0004 xatosi, Option<T> nima uchun null o'rnini bosadi, asosiy metodlar, Option bilan ownership (as_ref, take) va Option'ning xotirada qanday joylashishi."
duration: 40
sources:
  - id: rust-book
    note: "6-bob (Enums and Pattern Matching): enum ta'rifi, ma'lumotli variantlar, Option enum'i, match va if let"
  - id: rust-std
    note: "std::option::Option hujjati: metodlar ro'yxati va Representation bo'limi (niche/null pointer optimization kafolati)"
  - id: rust-ref
    note: "Items bo'limidagi Enumerations sahifasi va Match expressions: pattern'larning to'liq qamrab olinishi talabi"
quiz:
  - q: "`enum Reading { Fuel(f64), Speed(u32), Offline }` uchun `match r { Reading::Fuel(l) => .., Reading::Speed(s) => .. }` yozildi (`Offline` yo'q). Nima bo'ladi?"
    options:
      - "Kompilyatsiya bo'ladi, `Offline` kelsa runtime'da panic chiqadi"
      - "Kompilyatsiya bo'ladi, `Offline` kelsa hech narsa bajarilmaydi"
      - "Ogohlantirish chiqadi, lekin dastur ishlaydi"
      - "Kompilyatsiya xatosi E0004: `Offline` qamrab olinmagan"
    answer: 3
    explain: "match ifodasi barcha variantlarni qamrab olishi shart. Variant qo'shilganda ham shu tekshiruv ishga tushadi: compiler barcha match'larni topib beradi. Panic yoki jim o'tkazib yuborish Rust'da match uchun mavjud emas."
  - q: "`let fuel: Option<f64> = last_fuel(&r); let total = fuel + 10.0;` nima uchun kompilyatsiya bo'lmaydi?"
    options:
      - "`Option<f64>` uchun `+` ta'riflanmagan: avval `None`ni hal qilish kerak"
      - "`10.0` literalining tipi yozilmagani uchun uni `fuel` ga qo'shib bo'lmaydi"
      - "`fuel` mutable emas, `+` esa chap operandni o'zgartirishni talab qiladi"
      - "`Option` ichidagi qiymatga `match`dan boshqa hech qanday yo'l bilan yetilmaydi"
    answer: 0
    explain: "E0369: `Option<f64>` `Add`ni implement qilmaydi. Bu ataylab: qiymat yo'q bo'lishi mumkin bo'lgan holat tip darajasida ko'rinadi va ishlatishdan oldin hal qilinadi, masalan `fuel.map(|f| f + 10.0)`."
  - q: "`match trip.driver { Some(name) => .., None => .. }` dan keyin `trip.driver.is_some()` chaqirildi (`driver: Option<String>`). Natija?"
    options:
      - "Ishlaydi: `is_some` faqat tegni tekshiradi, ko'chgan `String` kerak emas"
      - "E0382: `name` `String`ni `trip.driver`dan ko'chirib olgan"
      - "E0596: `name` bilan bog'lash uchun `trip` mutable bo'lishi kerak edi"
      - "Ishlaydi: `match` pattern'i qiymatlarni doim reference orqali bog'laydi"
    answer: 1
    explain: "Pattern ichidagi `name` binding'i qiymatni ko'chiradi (Copy emas). Natijada `trip.driver` qisman ko'chirilgan. Tuzatish: `match &trip.driver`, `Some(ref name)` yoki `trip.driver.as_ref()`."
  - q: "`size_of::<Option<&u32>>()` 64 bitli platformada nechaga teng va nima uchun?"
    options:
      - "16: `None`ni ajratish uchun teg alohida 8 baytli so'zda saqlanadi"
      - "12: 4 baytli teg va 8 baytli reference yonma-yon joylashadi"
      - "8: reference hech qachon null emas, `None` esa null bilan ifodalanadi"
      - "9: 8 baytli reference'ga 1 baytli teg qo'shib saqlanadi"
    answer: 2
    explain: "Reference null bo'la olmaydi, shuning uchun compiler `None`ni null manzil bilan kodlaydi. std hujjati `&U`, `&mut U`, `Box<U>`, `fn` va `NonZero*` uchun Option'ning o'sha tipdagi hajm va alignment'ga ega bo'lishini kafolatlaydi. `Option<u32>`da esa niche yo'q, shuning uchun 8."
  - q: "Quyidagilardan qaysi biri `Option<T>` o'rniga `Result<T, E>` ishlatilishi kerak bo'lgan holat?"
    options:
      - "Ro'yxatdan avtoni id bo'yicha qidirishda u topilmasligi mumkin"
      - "Bo'sh bo'lishi mumkin bo'lgan slice'ning oxirgi elementini olish"
      - "Matnni songa aylantirishda xatoning sababi kerak bo'lsa"
      - "HashMap'dan berilgan kalit bo'yicha qiymatni qidirib olish"
    answer: 2
    explain: "Option faqat 'qiymat bor yoki yo'q' ni ifodalaydi, sababini emas. Yo'qlik sababi muhim bo'lsa (masalan, parse xatosi turi), Result kerak (31-dars). Qolgan uch holat tabiiy 'yo'q' holatlari."
  - q: "`let taken = trip.note.take();` ishlatilganda (`note: Option<String>`) `trip.note` nima bo'ladi?"
    options:
      - "`None` bo'ladi, qiymat `taken`ga ko'chadi"
      - "O'zgarmaydi, `taken` esa klon oladi"
      - "Kompilyatsiya bo'lmaydi, chunki `take` faqat `self` bilan ishlaydi"
      - "`Some(String::new())` bo'ladi"
    answer: 0
    explain: "`take(&mut self)` qiymatni olib, joyiga `None` qoldiradi (19-darsdagi `mem::take`ning Option uchun versiyasi). Shu sababli `&mut` kerak va hech qanday klon bo'lmaydi."
task:
  title: "Sentinel qiymatlardan Option'ga o'tish"
  prompt: |
    Servis eski kodda "qiymat yo'q" holatini maxsus sonlar bilan ifodalaydi: `find_index` topilmasa `-1`, `last_fuel` va `fuel_after_trip` esa `-1.0` qaytaradi. Bu xavfli: chaqiruvchi tekshirishni unutsa, `-1.0` oddiy yoqilg'i miqdori sifatida hisoblanib ketadi.

    Uchala funksiyani `Option` bilan qayta yozing: `find_index(ids, id) -> Option<usize>`, `last_fuel(readings) -> Option<f64>`, `fuel_after_trip(readings, consumed) -> Option<f64>`. `fuel_after_trip` ichida `if`/`match` o'rniga `map` ishlating. `main`ni `{:?}` bilan natijalarni chop etadigan qilib yangilang.
  lang: rust
  starter: |
    fn find_index(ids: &[u32], id: u32) -> i32 {
        for (i, x) in ids.iter().enumerate() {
            if *x == id {
                return i as i32;
            }
        }
        -1
    }

    fn last_fuel(readings: &[f64]) -> f64 {
        if readings.is_empty() {
            -1.0
        } else {
            readings[readings.len() - 1]
        }
    }

    fn fuel_after_trip(readings: &[f64], consumed: f64) -> f64 {
        let last = last_fuel(readings);
        if last < 0.0 { -1.0 } else { last - consumed }
    }

    fn main() {
        let ids = [10, 20, 30];
        println!("{}", find_index(&ids, 20));
        println!("{}", find_index(&ids, 99));
        println!("{}", fuel_after_trip(&[40.0, 35.0], 5.0));
        println!("{}", fuel_after_trip(&[], 5.0));
    }
  solution: |
    fn find_index(ids: &[u32], id: u32) -> Option<usize> {
        ids.iter().position(|x| *x == id)
    }

    fn last_fuel(readings: &[f64]) -> Option<f64> {
        readings.last().copied()
    }

    fn fuel_after_trip(readings: &[f64], consumed: f64) -> Option<f64> {
        last_fuel(readings).map(|last| last - consumed)
    }

    fn main() {
        let ids = [10, 20, 30];
        println!("{:?}", find_index(&ids, 20));
        println!("{:?}", find_index(&ids, 99));
        println!("{:?}", fuel_after_trip(&[40.0, 35.0], 5.0));
        println!("{:?}", fuel_after_trip(&[], 5.0));
    }
  solutionNotes: |
    - `position` iterator metodi birinchi mos elementning indeksini `Option<usize>` sifatida qaytaradi: qo'lda sikl va `-1` kerak emas. Indeks tipi `i32` emas, `usize`: manfiy indeks ma'nosiz.
    - `readings.last()` `Option<&f64>` qaytaradi, `copied()` esa uni `Option<f64>`ga aylantiradi (f64 Copy).
    - `fuel_after_trip` ichida `map` faqat `Some` bo'lganda hisoblaydi, `None` o'zgarishsiz o'tadi. `-1.0` bilan taqqoslash tekshiruvi butunlay yo'qoladi.
    - `main`da `{:?}` ishlatiladi, chunki `Option<T>` `Display`ni implement qilmaydi, faqat `Debug`ni (26-dars).
  checklist:
    - "`find_index(&[10, 20, 30], 20)` `Some(1)`, `99` uchun `None` qaytaradi"
    - "`last_fuel(&[])` `None` qaytaradi, sentinel son yo'q"
    - "`fuel_after_trip` `map` orqali yozilgan va `Some(30.0)` / `None` qaytaradi"
    - "`main` natijalarni `{:?}` bilan chop etadi va kod kompilyatsiya bo'ladi"
---

## Muammo

Telemetriya servisida "qiymat yo'q" holati doim uchraydi: avtoning oxirgi yoqilg'i ko'rsatkichi hali kelmagan, GPS signali yo'qolgan, id bo'yicha qidirilgan avto ro'yxatda yo'q. Ko'p tillar buni `null`, `nil` yoki `undefined` bilan ifodalaydi, ya'ni har qanday reference tipining ichiga yashirin "yoki hech narsa" qiymatini joylaydi. Natijada tipga qarab "bu qiymat bor" deb ishonib bo'lmaydi: `user.address.city` ifodasi istalgan joyda ishdan chiqishi mumkin (Node.js'da `Cannot read properties of undefined`, Go'da nil pointer dereference). Yana bir yo'l: sentinel qiymatlar, masalan `-1` yoki `NaN`. Ular tipga kirmaydi, shuning uchun chaqiruvchi tekshirishni unutsa, `-1` oddiy son sifatida hisoblab ketiladi.

Rust'da `null` yo'q. Buning o'rniga "yo'qlik" tipga ochiq yoziladi: `Option<f64>` - "f64 yoki hech narsa". Bu g'oyani ifodalash uchun til umumiyroq vositadan foydalanadi: enum, ya'ni "bir nechta variantdan aynan biri" tipi. Shu dars enum'ni va uning eng muhim misoli `Option`ni o'rgatadi.

## Asosiy g'oya

### Enum: variantlardan biri

Struct "va" (maydonlarning hammasi bor) ma'nosini beradi, enum esa "yoki" (variantlardan faqat bittasi). Har bir variant o'z ma'lumotini olib yurishi mumkin va bu ma'lumot har variantda boshqacha bo'ladi:

```rust run
#[derive(Debug)]
enum Reading {
    Fuel(f64),
    Position { lat: f64, lon: f64 },
    Speed(u32),
    Offline,
}

fn describe(r: &Reading) -> String {
    match r {
        Reading::Fuel(liters) => format!("yoqilg'i {liters:.1} l"),
        Reading::Position { lat, lon } => format!("nuqta {lat:.3}, {lon:.3}"),
        Reading::Speed(kmh) => format!("tezlik {kmh} km/soat"),
        Reading::Offline => String::from("aloqa yo'q"),
    }
}

fn main() {
    let readings = vec![
        Reading::Fuel(41.5),
        Reading::Position {
            lat: 41.311,
            lon: 69.279,
        },
        Reading::Speed(72),
        Reading::Offline,
    ];

    for r in &readings {
        println!("{}", describe(r));
    }
    println!("{:?}", readings[1]);
    println!("Reading hajmi: {} bayt", std::mem::size_of::<Reading>());
}
```

```text
yoqilg'i 41.5 l
nuqta 41.311, 69.279
tezlik 72 km/soat
aloqa yo'q
Position { lat: 41.311, lon: 69.279 }
Reading hajmi: 24 bayt
```

`Reading` qiymati bir vaqtning o'zida to'rt variantdan faqat bittasi. `Fuel(f64)` bitta son, `Position { lat, lon }` nomli maydonlar, `Speed(u32)` butun son, `Offline` esa ma'lumotsiz variant. Hajm 24 bayt: eng katta variant (`Position`, ikkita `f64` = 16 bayt) va qaysi variant ekanini ko'rsatadigan tag uchun joy. Bu son aynan 64 bitli x86_64 platformasida o'lchangan (Rust 1.100.1, debug rejim); boshqa platformada boshqacha bo'lishi mumkin va Rust enum joylashuvini `repr` bo'lmasa kafolatlamaydi (67-dars).

TypeScript'da shunga o'xshash tip discriminated union: `{ kind: "fuel", liters: number } | { kind: "offline" }`. Farq shundaki, TypeScript'da `kind` maydonini o'zingiz yuritasiz, Rust'da variant tegi tilning o'zida va variant ma'lumotiga faqat o'sha variant tekshirilgandan keyin kirish mumkin.

### match to'liq bo'lishi shart

Variant ichidagi ma'lumotga match orqali kirasiz. Reference'ga ko'ra match ifodasi barcha mumkin bo'lgan qiymatlarni qamrab olishi shart. Variant unutilsa, bu runtime emas, kompilyatsiya xatosi:

```rust
enum Reading {
    Fuel(f64),
    Speed(u32),
    Offline,
}

fn describe(r: &Reading) -> String {
    match r {
        Reading::Fuel(liters) => format!("yoqilg'i {liters:.1} l"),
        Reading::Speed(kmh) => format!("tezlik {kmh} km/soat"),
    }
}

fn main() {
    println!("{}", describe(&Reading::Fuel(10.0)));
    println!("{}", describe(&Reading::Speed(60)));
    let _ = Reading::Offline;
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0004]: non-exhaustive patterns: `&Reading::Offline` not covered
  --> src/main.rs:8:11
   |
 8 |     match r {
   |           ^ pattern `&Reading::Offline` not covered
   |
note: `Reading` defined here
  --> src/main.rs:1:6
   |
 1 | enum Reading {
   |      ^^^^^^^
...
 4 |     Offline,
   |     ------- not covered
   = note: the matched value is of type `&Reading`
help: ensure that all possible cases are being handled by adding a match arm with a wildcard pattern or an explicit pattern as shown
   |
10 ~         Reading::Speed(kmh) => format!("tezlik {kmh} km/soat"),
11 ~         &Reading::Offline => todo!(),
   |
```

Xatoni o'qing. `E0004` va "`&Reading::Offline` not covered": qaysi qiymat qamrab olinmagani ko'rsatilgan (`r` reference bo'lgani uchun `&Reading::Offline`). `note` bo'limi enum'ning qayerda e'lon qilinganini va "not covered" variantni ko'rsatadi, `help` esa tayyor yechim beradi: yo yangi arm, yo `_` bilan qolgan hammasini ushlash. Bu xatoning katta amaliy ahamiyati bor. Bir yildan keyin enum'ga `Charging` varianti qo'shilsa, compiler uni match qilgan har bir joyni xato bilan ko'rsatadi. Wildcard `_` ishlatilgan joylar esa jim qoladi: shuning uchun biznes ahamiyatli enum'larda `_` o'rniga barcha variantlarni sanab chiqish foydali.

### Option: null o'rniga tip

`Option` std kutubxonasidagi oddiy enum, hech qanday sehr yo'q. Quyida xuddi shunday enum'ni o'zimiz yozamiz (`<T>` - "har qanday tip" degan generic parametr, 25-darsda batafsil) va std'ning `Option`i bilan yonma-yon qo'yamiz:

```rust run
#[derive(Debug)]
enum MyOption<T> {
    Nothing,
    Just(T),
}

impl<T> MyOption<T> {
    fn is_just(&self) -> bool {
        matches!(self, MyOption::Just(_))
    }
}

fn main() {
    let a: MyOption<u32> = MyOption::Just(5);
    let b: MyOption<u32> = MyOption::Nothing;
    println!("{a:?} {} | {b:?} {}", a.is_just(), b.is_just());

    let c: Option<u32> = Some(5);
    let d: Option<u32> = None;
    println!("{c:?} {} | {d:?} {}", c.is_some(), d.is_some());
}
```

```text
Just(5) true | Nothing false
Some(5) true | None false
```

`Option<T>`ning varianti `Some(T)` va `None`. Ikkalasi prelude'da, shuning uchun `Option::` prefiksisiz yoziladi. `None` yozganda tip qaysi `T` ekanini compiler kontekstdan aniqlaydi yoki `let d: Option<u32> = None;` kabi siz aytasiz. Asosiy fikr: `Option<f64>` va `f64` boshqa-boshqa tiplar. `f64` kutgan funksiyaga `Option<f64>`ni bera olmaysiz, qiymatni "ochmaguncha" ishlata olmaysiz:

```rust
fn last_fuel(readings: &[f64]) -> Option<f64> {
    readings.last().copied()
}

fn main() {
    let readings = [41.5, 40.2, 38.9];
    let fuel = last_fuel(&readings);
    let after_refuel = fuel + 10.0;
    println!("{after_refuel}");
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0369]: cannot add `{float}` to `Option<f64>`
   --> src/main.rs:8:29
    |
  8 |     let after_refuel = fuel + 10.0;
    |                        ---- ^ ---- {float}
    |                        |
    |                        Option<f64>
    |
note: `Option<f64>` does not implement `Add<{float}>`
   --> $RUSTLIB/core/src/option.rs:598:1
    |
598 | pub enum Option<T> {
    | ^^^^^^^^^^^^^^^^^^ `Option<f64>` is defined in another crate
```

`E0369`: `Option<f64>` uchun `+` ta'riflanmagan. Bu xato `null` bilan bo'ladigan runtime'dagi `NullPointerException`ning kompilyatsiya vaqtidagi o'rnidir. Ikki tipni ajratish tufayli "qiymat har doim bor" tiplar (`f64`, `&T`, `String`) hech qachon bo'sh emas, "bo'lmasligi mumkin" holat esa faqat `Option` bilan yoziladi. Shuning uchun oddiy `&Vehicle` bilan ishlaganda tekshirishga hojat yo'q, `Option<&Vehicle>` bilan ishlaganda esa tekshirish majburiy.

## Chuqurroq: Option bilan ishlash

### Qiymatni ochish usullari

Option'ni ishlatishning bir necha yo'li bor. Quyidagi misol eng ko'p uchraydiganlarini bir joyda ko'rsatadi. `|v| v.id == id` yozuvi closure (nomsiz funksiya, 41-dars), `fleet.iter().find(..)` esa iterator metodi (42-dars): hozircha `find` "shartga mos birinchi elementni `Option` ichida beradi" deb qabul qiling.

```rust run
struct Vehicle {
    id: u32,
    plate: &'static str,
    last_fuel_l: Option<f64>,
}

fn find_vehicle(fleet: &[Vehicle], id: u32) -> Option<&Vehicle> {
    fleet.iter().find(|v| v.id == id)
}

fn main() {
    let fleet = vec![
        Vehicle {
            id: 1,
            plate: "01A123BC",
            last_fuel_l: Some(38.0),
        },
        Vehicle {
            id: 2,
            plate: "01B456DE",
            last_fuel_l: None,
        },
    ];

    match find_vehicle(&fleet, 1) {
        Some(v) => println!("topildi: {}", v.plate),
        None => println!("bunday avto yo'q"),
    }

    // unwrap_or: standart qiymat
    let plate = find_vehicle(&fleet, 9)
        .map(|v| v.plate)
        .unwrap_or("noma'lum");
    println!("raqam: {plate}");

    // and_then: Option qaytaradigan ikkinchi qadam
    for id in [1, 2, 9] {
        let fuel = find_vehicle(&fleet, id).and_then(|v| v.last_fuel_l);
        println!("avto {id}: {fuel:?}");
    }

    // if let: faqat Some holati kerak
    if let Some(v) = find_vehicle(&fleet, 2) {
        println!(
            "{} uchun yoqilg'i ma'lumoti: {}",
            v.id,
            v.last_fuel_l.is_some()
        );
    }
}
```

```text
topildi: 01A123BC
raqam: noma'lum
avto 1: Some(38.0)
avto 2: None
avto 9: None
2 uchun yoqilg'i ma'lumoti: false
```

- `match` va `if let` - eng aniq usul, ikkala holat ham ko'rinadi. `if let Some(v) = ...` faqat `Some` holati kerak bo'lganda qisqa yozuv.
- `map(f)` - `Some(x)`ni `Some(f(x))`ga aylantiradi, `None` o'zgarishsiz o'tadi.
- `and_then(f)` - `f` o'zi `Option` qaytarganda ishlatiladi. Yuqoridagi misolda `v.last_fuel_l` allaqachon `Option<f64>`: `map` ishlatilsa `Option<Option<f64>>` chiqardi, `and_then` esa uni tekislaydi.
- `unwrap_or(default)` - `None` bo'lsa standart qiymat. Standart qiymat hisoblash qimmat bo'lsa, `unwrap_or_else(|| ...)` closure oladi (closure'lar 41-darsda).
- `is_some()`, `is_none()` - faqat mavjudlikni tekshirish.

### unwrap va expect: panic

`unwrap()` `None`da dasturni panic bilan to'xtatadi. Haqiqiy chiqish:

```rust
fn last_fuel(readings: &[f64]) -> Option<f64> {
    readings.last().copied()
}

fn main() {
    let empty: [f64; 0] = [];
    let fuel = last_fuel(&empty).unwrap();
    println!("{fuel}");
}
```

Ushbu dastur ataylab panic qiladi, shuning uchun u `run` bloki emas. Haqiqiy chiqish (thread raqami har safar boshqacha):

```text
thread 'main' (31190) panicked at src/main.rs:7:34:
called `Option::unwrap()` on a `None` value
note: run with `RUST_BACKTRACE=1` environment variable to display a backtrace
```

Panic xabari faqat "None bo'lgan" deydi, qaysi qiymat va nega ekani noma'lum. `expect("sabab")` shu muammoni xabar bilan hal qiladi: `last_fuel(&r).expect("avto ro'yxatga olinganda kamida bitta o'lchov bo'ladi")`. Qoida: `unwrap`/`expect` faqat qiymat bo'lishi dastur invarianti bilan kafolatlangan joyda (testlar, misollar, ishga tushishdagi konfiguratsiya) ishlatiladi; so'rovga javob beruvchi servis kodida odatda `?`, `match` yoki `unwrap_or` bilan hal qilinadi. `?` operatori Option bilan ham ishlaydi (32-dars).

### Option va ownership

`Option<String>` ichidagi `String` Copy emas, shuning uchun match uni ko'chirishi mumkin. Bu 10-darsdagi qoida va xato juda tanish ko'rinadi:

```rust
struct Trip {
    driver: Option<String>,
}

fn main() {
    let trip = Trip {
        driver: Some(String::from("Dilshod")),
    };

    match trip.driver {
        Some(name) => println!("haydovchi: {name}"),
        None => println!("haydovchi belgilanmagan"),
    }

    println!("{}", trip.driver.is_some());
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0382]: borrow of partially moved value: `trip.driver`
  --> src/main.rs:15:20
   |
11 |         Some(name) => println!("haydovchi: {name}"),
   |              ---- value partially moved here
...
15 |     println!("{}", trip.driver.is_some());
   |                    ^^^^^^^^^^^ value borrowed here after partial move
   |
   = note: partial move occurs because value has type `String`, which does not implement the `Copy` trait
help: borrow this binding in the pattern to avoid moving the value
   |
11 |         Some(ref name) => println!("haydovchi: {name}"),
   |              +++
```

`Some(name)` pattern'i `String`ni `trip.driver`dan `name`ga ko'chirdi, shu sababli keyingi `is_some()` chaqiruvi "partially moved" qiymatni ishlatmoqda. Compiler yechimni ham aytadi: `ref name`. Aslida esa Option bilan ownership uchun tayyor metodlar bor:

```rust run
struct Trip {
    driver: Option<String>,
    note: Option<String>,
}

fn main() {
    let mut trip = Trip {
        driver: Some(String::from("Dilshod")),
        note: Some(String::from("kechki smena")),
    };

    // as_ref: Option<String> -> Option<&String>, ko'chirmaydi
    match trip.driver.as_ref() {
        Some(name) => println!("haydovchi: {name}"),
        None => println!("haydovchi belgilanmagan"),
    }
    println!("hali ham bor: {}", trip.driver.is_some());

    // as_deref: Option<String> -> Option<&str>
    let len = trip.driver.as_deref().map_or(0, str::len);
    println!("ism uzunligi: {len}");

    // take: qiymatni olib, o'rniga None qoldiradi
    let taken = trip.note.take();
    println!("olindi: {taken:?}, qoldi: {:?}", trip.note);
}
```

```text
haydovchi: Dilshod
hali ham bor: true
ism uzunligi: 7
olindi: Some("kechki smena"), qoldi: None
```

`as_ref()` `Option<T>`ni `Option<&T>`ga aylantiradi (ko'chirmaydi). `as_deref()` `Option<String>`dan `Option<&str>` beradi: qarz olingan ko'rinish, klonsiz. `take()` `&mut self` oladi, qiymatni tashqariga chiqaradi va joyiga `None` qoldiradi: egasidan qiymatni olib ketishning xavfsiz yo'li, `mem::take`ning (19-dars) Option uchun maxsus shakli.

### Option xotirada

`Option<u32>` 8 bayt (4 bayt qiymat va tag uchun joy), `Option<f64>` 16 bayt. Lekin reference va `Box` uchun alohida holat bor:

```rust run
use std::mem::size_of;

fn main() {
    println!("{:<18}{}", "&u32", size_of::<&u32>());
    println!("{:<18}{}", "Option<&u32>", size_of::<Option<&u32>>());
    println!("{:<18}{}", "Box<u32>", size_of::<Box<u32>>());
    println!(
        "{:<18}{}",
        "Option<Box<u32>>",
        size_of::<Option<Box<u32>>>()
    );
    println!("{:<18}{}", "u32", size_of::<u32>());
    println!("{:<18}{}", "Option<u32>", size_of::<Option<u32>>());
    println!("{:<18}{}", "f64", size_of::<f64>());
    println!("{:<18}{}", "Option<f64>", size_of::<Option<f64>>());
}
```

```text
&u32              8
Option<&u32>      8
Box<u32>          8
Option<Box<u32>>  8
u32               4
Option<u32>       8
f64               8
Option<f64>       16
```

`&u32` null bo'la olmaydi, shuning uchun compiler `None`ni "null manzil" bilan kodlaydi va qo'shimcha tag kerak emas. std hujjati (Representation bo'limi) buni `&U`, `&mut U`, `Box<U>`, `fn`, `NonZero*` va `NonNull<U>` uchun kafolatlaydi: `Option<T>` aynan `T` bilan bir xil hajm, alignment va ABI'ga ega. Demak, `Option<&Vehicle>` C'dagi nullable pointer bilan bir xil narxga ega, lekin tekshirish majburiy. Bu "niche optimizatsiyasi" 67-darsda umumiy holda ko'riladi.

### Enum'ga metod yozish

Enum'lar struct kabi `impl` blokini oladi (21-dars): variantga bog'liq mantiq tipning o'zida yashaydi, tashqi kod esa variantlar ro'yxatini bilishi shart emas. `fuel_liters` kabi metod "bu variant ma'lumotni olib yuradimi" savoliga `Option` bilan javob beradi, `is_alert` esa `matches!` makrosi bilan variantni qisqa tekshiradi. `matches!(qiymat, pattern if shart)` ifodasi `match` yozib, `true`/`false` qaytarishning qisqa yozuvi: `if` bilan guard (qo'shimcha shart) ham qo'shish mumkin.

```rust run
#[derive(Debug)]
enum Reading {
    Fuel(f64),
    Speed(u32),
    Offline,
}

impl Reading {
    fn fuel_liters(&self) -> Option<f64> {
        match self {
            Reading::Fuel(liters) => Some(*liters),
            _ => None,
        }
    }

    fn is_alert(&self) -> bool {
        matches!(self, Reading::Fuel(l) if *l < 10.0)
            || matches!(self, Reading::Speed(s) if *s > 110)
            || matches!(self, Reading::Offline)
    }
}

fn main() {
    let readings = [
        Reading::Fuel(41.5),
        Reading::Fuel(7.5),
        Reading::Speed(130),
        Reading::Offline,
    ];

    let mut total = 0.0;
    for r in &readings {
        if let Some(l) = r.fuel_liters() {
            total += l;
        }
        println!("{r:?}: ogohlantirish = {}", r.is_alert());
    }
    println!("jami yoqilg'i: {total}");
}
```

```text
Fuel(41.5): ogohlantirish = false
Fuel(7.5): ogohlantirish = true
Speed(130): ogohlantirish = true
Offline: ogohlantirish = true
jami yoqilg'i: 49
```

Bu yerda match ichidagi `_` ataylab ishlatilgan: `fuel_liters` faqat bitta variantni so'raydi va "boshqa hamma variant `None`" qoidasi yangi variant qo'shilganda ham to'g'ri qoladi. Yuqoridagi maslahat (`_` dan qochish) variantga qarab har xil biznes qaror qabul qilinadigan joylar uchun. Savol doim bir xil: yangi variant qo'shilganda bu joyni qayta ko'rib chiqish kerakmi? Kerak bo'lsa, `_` ishlatmang. Pattern ichidagi `Reading::Fuel(liters) => Some(*liters)` qatorida `*liters` yozilgani sababi: `self` `&Reading` bo'lgani uchun `liters` ham `&f64`, uni `f64`ga aylantirish uchun dereference qilinadi. Reference buni "default binding modes" deb ataydi (Patterns bo'limi): reference'ga match qilinganda, ichidagi nomlar ham reference bo'ladi.

## Misol: nullable maydonli avto ro'yxati

Yuqoridagi `Vehicle` misoli ikki xil "yo'q" holatini farqlaydi: avto umuman topilmasa `find_vehicle` `None` qaytaradi, avto bor, lekin yoqilg'i ma'lumoti kelmagan bo'lsa `last_fuel_l` `None`. Id `9` uchun ham, id `2` uchun ham `and_then` zanjiri `None` beradi, ammo tip darajasida har ikkala holat ham ochiq. Go'da bu holat `(*Vehicle, bool)` yoki `nil` bilan, TypeScript'da `Vehicle | undefined` va `number | null` kabi yozilar edi, lekin ikkalasida ham tekshirishni unutish tilning o'zida taqiqlanmaydi (TypeScript `strictNullChecks` yoqilgan bo'lsa tekshiradi). Rust'da `Option` qaytaradigan funksiyani ishlatayotgan kod har doim ikkala holatni hal qiladi.

Ikkala "yo'q" holatini bitta funksiyada birlashtiramiz: safardan keyin qolgan yoqilg'ini hisoblash. Avto topilmasa yoki o'lchov bo'lmasa, javob `None`:

```rust run
struct Vehicle {
    id: u32,
    last_fuel_l: Option<f64>,
}

fn fuel_after_trip(fleet: &[Vehicle], id: u32, consumed: f64) -> Option<f64> {
    let vehicle = fleet.iter().find(|v| v.id == id)?;
    vehicle.last_fuel_l.map(|l| (l - consumed).max(0.0))
}

fn main() {
    let fleet = vec![
        Vehicle {
            id: 1,
            last_fuel_l: Some(38.0),
        },
        Vehicle {
            id: 2,
            last_fuel_l: None,
        },
    ];
    for id in [1, 2, 9] {
        match fuel_after_trip(&fleet, id, 12.5) {
            Some(l) => println!("avto {id}: {l:.1} l qoladi"),
            None => println!("avto {id}: hisoblab bo'lmaydi"),
        }
    }
}
```

```text
avto 1: 25.5 l qoladi
avto 2: hisoblab bo'lmaydi
avto 9: hisoblab bo'lmaydi
```

`find(..)?` qatori: `find` `None` qaytarsa, `?` funksiyadan darhol `None` qaytaradi (32-darsda batafsil). Aks holda `Some(v)` ichidan `v` ochiladi. Keyin `map` faqat `Some` bo'lganda hisoblaydi va `max(0.0)` bak manfiy bo'lib ketishining oldini oladi. Chaqiruvchi `None`ning sababini (avto yo'q yoki o'lchov yo'q) ajrata olmaydi: bu `Option`ning cheklovi, quyidagi bo'limga qarang.

## Qachon qo'llamaslik kerak

`Option` "yo'q" holatining sababini ifodalamaydi. `parse` xatosi, ruxsat yo'qligi, tarmoq uzilishi kabi holatlarda chaqiruvchiga "nega" kerak va bu uchun `Result<T, E>` ishlatiladi (31-dars). `Option` ni xatoni yashirish uchun ishlatmang. Ikkinchi holat: uch holatli qiymatlar uchun `Option<bool>` (`Some(true)`, `Some(false)`, `None`) yoki ichma-ich `Option<Option<T>>` o'qish uchun og'ir. Ma'nosi aniq nomli enum aniqroq (23-dars). Uchinchi holat: har bir chaqiruvdan keyin `unwrap()` yozish `null` bilan bir xil xavfni qaytaradi, faqat u endi panic bilan namoyon bo'ladi. Option'ning maqsadi tekshirishni majburiy qilish, uni chetlab o'tish emas.

Struct maydoni vaqtincha bo'sh bo'lishi, keyin to'ldirilishi kerak bo'lsa `Option<T>` mos keladi. Lekin maydon har doim bor bo'lishi kerak bo'lsa va uni faqat qurish bosqichida bo'sh qoldirsangiz, `Option` o'rniga builder (21-dars) yoki to'liq ma'lumot bilan yaratadigan konstruktor yaxshiroq: Option sizni "har safar ishlatganda tekshir" holatiga majbur qiladi.

## Xulosa

- Enum - variantlardan aynan biri; har variant o'z ma'lumotini olib yuradi. Struct "va", enum "yoki".
- `match` barcha variantlarni qamrab olishi shart (E0004). Variant qo'shilganda compiler tuzatish kerak joylarni ko'rsatadi; `_` bu himoyani o'chiradi.
- `Option<T>` oddiy enum: `Some(T)` yoki `None`. `T` va `Option<T>` boshqa tiplar, shuning uchun "yo'qlik" tipda ko'rinadi va ishlatishdan oldin hal qilinadi (E0369).
- Asosiy metodlar: `map`, `and_then`, `unwrap_or`, `if let`. `unwrap` va `expect` `None`da panic qiladi, faqat invariant kafolatlagan joyda ishlatiladi.
- Option ownership qoidalariga bo'ysunadi: `match` ichidagi binding ko'chiradi; `as_ref`, `as_deref` ko'chirmaydi, `take` qiymatni olib `None` qoldiradi.
- `Option<&T>`, `Option<Box<T>>` kabi tiplar `T` bilan bir xil hajmga ega (niche), sababni ifodalash kerak bo'lsa `Result` ishlatiladi.
