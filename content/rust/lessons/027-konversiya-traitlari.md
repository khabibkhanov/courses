---
n: 27
slug: konversiya-traitlari
title: "Konversiya trait'lari: From/Into, TryFrom, AsRef va Borrow"
summary: "Tiplar orasida o'tish uchun std trait'lari: xatosiz From/Into, xato bo'lishi mumkin TryFrom/TryInto, arzon reference konversiyasi AsRef, kalit qidiruvidagi Borrow, ularning farqi va as bilan solishtirish; .into()da E0283 va Borrow xatosi."
duration: 45
sources:
  - id: rust-std
    note: "std::convert moduli (From, Into, TryFrom, TryInto, AsRef) va std::borrow::Borrow hujjatlari: reflexivlik, 'prefer implementing From', Borrow'dagi Eq/Ord/Hash ekvivalentlik sharti"
  - id: api-guidelines
    note: "C-CONV-TRAITS: konversiya uchun standart trait'lar (From, AsRef, AsMut) implement qilinishi; C-CONV: as_/to_/into_ nomlash qoidalari"
  - id: rust-book
    note: "10-bobdagi trait bound'lar va 8-bobdagi HashMap::get; 3-bobdagi sonli tiplar (as va TryFrom farqi uchun)"
quiz:
  - q: "`impl From<Celsius> for Fahrenheit` yozildi. Quyidagilardan qaysi biri qo'shimcha kodsiz ishlaydi?"
    options:
      - "`let f: Fahrenheit = c.into();`"
      - "`let c: Celsius = f.into();`"
      - "`Celsius::from(f)`"
      - "Faqat `Fahrenheit::from(c)`, `into` yo'q"
    answer: 0
    explain: "std'dagi umumiy implementatsiya `impl<T, U: From<T>> Into<U> for T` bepul `Into` beradi. Teskari yo'nalish (`Fahrenheit` -> `Celsius`) alohida `From<Fahrenheit> for Celsius`ni talab qiladi."
  - q: "`let wide = speed.into();` (speed: u16) nima uchun kompilyatsiya bo'lmaydi?"
    options:
      - "Chunki `u16` uchun `Into` yozilmagan, avval `From`ni qo'lda implement qilish kerak"
      - "Chunki `into()` faqat o'z struct'laringizda ishlaydi, primitivlarga `as` kerak"
      - "Chunki `wide` `mut` emas, `into()` esa natijani o'zgaruvchiga keyin yozadi"
      - "Chunki maqsad tip noma'lum (E0283): `let wide: u32` deb yozish kerak"
    answer: 3
    explain: "`into` hosil bo'ladigan tipni o'zi tanlay olmaydi. Tip annotatsiyasi (`let wide: u32`), turbofish (`u32::from(speed)`) yoki funksiya parametri maqsad tipni aniqlaydi."
  - q: "`300i32 as u8` va `u8::try_from(300i32)` farqi nima?"
    options:
      - "Ikkalasi ham 300 `u8`ga sig'magani uchun kompilyatsiya xatosi beradi"
      - "`as` jimgina qirqadi (44), `try_from` esa `Err` qaytaradi"
      - "`as` debug'da panic beradi, `try_from` esa qiymatni jimgina 255 ga tenglaydi"
      - "Farqi yo'q: ikkalasi ham qiymatni `u8` chegarasi 255 gacha qisqartiradi"
    answer: 1
    explain: "`as` ma'lumot yo'qotishi mumkin va hech narsa demaydi. `TryFrom` torayish sodir bo'lganini `Result` bilan bildiradi: xato holatini chaqiruvchi hal qiladi."
  - q: "`fn count_chars<S: AsRef<str>>(s: S)` qaysi argumentlarni qabul qiladi?"
    options:
      - "Faqat `&str`: `String` berilsa, chaqiruvchi avval `as_str()` yozishi shart"
      - "`&str`, `String` va `&String`: uchalasi ham `AsRef<str>`ni implement qiladi"
      - "Faqat `String`: `AsRef` egalikni talab qilgani uchun reference o'tmaydi"
      - "`char`, `[char]` va `u8`: matnni tashkil qiluvchi barcha element tiplari"
    answer: 1
    explain: "`AsRef<str>` arzon reference konversiyasi: `&str`, `String`, `&String` va boshqa tiplar `as_ref()` orqali `&str` bera oladi. Funksiya egalikni olmasligi kerak bo'lsa, bu API'ni qulaylashtiradi."
  - q: "`HashMap<String, f64>`da `map.get(\"01A123BC\")` ishlaydi. Nega `get` `&str` qabul qila oladi, `AsRef` emas?"
    options:
      - "`get` `K: Borrow<Q>` so'raydi: `Borrow` bir xil Eq va Hash'ni va'da qiladi"
      - "`get` istalgan tipni qabul qiladi va qidirishda kalitlarni matnga aylantirib solishtiradi"
      - "Chunki `&str` avtomatik `String`ga aylanadi: `get` ichida yangi nusxa ajratiladi"
      - "Chunki `HashMap<String, _>` kalitlarni ichkarida `&str` sifatida saqlaydi"
    answer: 0
    explain: "Kalit bilan qidiriladigan qiymat bir xil hash va tenglik natijasini berishi shart. `Borrow` shu shartni hujjatlaydi: `String` va `str`ning Eq/Ord/Hash'i bir xil. `AsRef`da bunday kafolat yo'q."
  - q: "Quyidagilardan qaysi biri `TryFrom<i32> for Speed` implementatsiyasi uchun to'g'ri ta'rif?"
    options:
      - "`fn try_from(raw: i32) -> Speed`, xato holatda esa `panic!` chaqiriladi"
      - "`fn try_from(raw: i32) -> Option<Speed>`, xato o'rniga `None` qaytariladi"
      - "`fn try_from(raw: i32) -> Result<Self, Self::Error>`, `type Error` bilan"
      - "`fn try_from(raw: i32) -> Result<Speed, String>`, `type Error` yozish shart emas"
    answer: 2
    explain: "TryFrom'da associated type `Error` bor va metod `Result<Self, Self::Error>` qaytaradi. Associated type'larni 28-darsda batafsil ko'ramiz."
task:
  title: "Vehicle::new ni From/Into va TryFrom bilan to'g'rilang"
  prompt: |
    `Vehicle::new` tezlikni `i32` sifatida oladi va `as u16` bilan qirqadi: `-40` km/soat `65496`ga, `70_000` esa `4464`ga aylanib, jimgina noto'g'ri qiymat saqlanadi. Id esa oddiy `u32`, plate'ni chaqiruvchi har safar `String`ga aylantirib berishi kerak.

    Quyidagicha yangilang: `VehicleId(u32)` newtype'i va `impl From<u32> for VehicleId`; `Speed(u16)` newtype'i, `TryFrom<i32> for Speed` (manfiy bo'lsa `SpeedError::Negative(raw)`, 250 dan katta bo'lsa `SpeedError::TooFast(raw)`); `Vehicle::new(id: impl Into<VehicleId>, plate: impl Into<String>, max_speed: i32) -> Result<Vehicle, SpeedError>`. `main` yaroqli va ikkita yaroqsiz tezlikni sinasin.
  lang: rust
  starter: |
    #[derive(Debug)]
    struct Vehicle {
        id: u32,
        plate: String,
        max_speed: u16,
    }

    impl Vehicle {
        fn new(id: u32, plate: String, max_speed: i32) -> Vehicle {
            Vehicle {
                id,
                plate,
                max_speed: max_speed as u16,
            }
        }
    }

    fn main() {
        let a = Vehicle::new(7, "01A123BC".to_string(), 120);
        let b = Vehicle::new(8, String::from("01B456DE"), -40);
        let c = Vehicle::new(9, "01C789FG".to_string(), 70_000);
        println!("{a:?}");
        println!("{b:?}");
        println!("{c:?}");
        println!("{}", a.id + b.id + c.id);
        println!("{} {} {}", a.plate, b.plate, c.plate);
        println!("{}", a.max_speed);
    }
  solution: |
    #[derive(Debug, Clone, Copy, PartialEq)]
    struct VehicleId(u32);

    impl From<u32> for VehicleId {
        fn from(raw: u32) -> Self {
            VehicleId(raw)
        }
    }

    #[derive(Debug, Clone, Copy, PartialEq)]
    struct Speed(u16);

    #[derive(Debug, PartialEq)]
    enum SpeedError {
        Negative(i32),
        TooFast(i32),
    }

    impl TryFrom<i32> for Speed {
        type Error = SpeedError;

        fn try_from(raw: i32) -> Result<Self, Self::Error> {
            if raw < 0 {
                Err(SpeedError::Negative(raw))
            } else if raw > 250 {
                Err(SpeedError::TooFast(raw))
            } else {
                Ok(Speed(raw as u16))
            }
        }
    }

    #[derive(Debug)]
    struct Vehicle {
        id: VehicleId,
        plate: String,
        max_speed: Speed,
    }

    impl Vehicle {
        fn new(
            id: impl Into<VehicleId>,
            plate: impl Into<String>,
            max_speed: i32,
        ) -> Result<Vehicle, SpeedError> {
            Ok(Vehicle {
                id: id.into(),
                plate: plate.into(),
                max_speed: Speed::try_from(max_speed)?,
            })
        }
    }

    fn main() {
        println!("{:?}", Vehicle::new(7u32, "01A123BC", 120));
        println!("{:?}", Vehicle::new(8u32, String::from("01B456DE"), -40));
        println!("{:?}", Vehicle::new(9u32, "01C789FG", 70_000));

        if let Ok(v) = Vehicle::new(10u32, "01D111HJ", 90) {
            println!("{} {} {}", v.id.0, v.plate, v.max_speed.0);
        }
    }
  solutionNotes: |
    - `From<u32> for VehicleId` xatosiz va ma'lumot yo'qotmaydigan konversiya, shuning uchun `From`. `Into` bepul olinadi va `impl Into<VehicleId>` parametri `7u32` ni ham, tayyor `VehicleId`ni ham qabul qiladi (`T: From<T>` reflexivligi).
    - `impl Into<String>` parametri `&str` va `String` ikkalasini qabul qiladi; `&str` holatida nusxa ichkarida bir marta olinadi, `String` holatida ko'chadi (allokatsiya yo'q).
    - Tezlik oralig'i tekshiruvi xato bo'lishi mumkin, shuning uchun `TryFrom` va xato enum'i. `Speed(u16)` ichida `-40` yoki `70_000` mavjud emas: yaroqsiz qiymat tipda ifodalanmaydi (23-dars).
    - `?` operatori `Speed::try_from(max_speed)?` xatoni chaqiruvchiga qaytaradi (32-darsda batafsil).
    - `as u16` qirqilishi jim xato edi; `try_from` bunday qiymatlarni `Err` bilan ochiq ko'rsatadi.
  checklist:
    - "`VehicleId` va `Speed` newtype'lari bor, `From<u32>` va `TryFrom<i32>` implement qilingan"
    - "`SpeedError` manfiy va juda katta tezlikni farqlaydi"
    - "`Vehicle::new` `impl Into<VehicleId>` va `impl Into<String>` qabul qiladi va `Result` qaytaradi"
    - "`as u16` yo'q: `-40` va `70_000` `Err` beradi"
    - "Kod kompilyatsiya bo'ladi, `main` yaroqli va ikki yaroqsiz holatni chop etadi"
---

## Muammo

Ma'lumot servisda doim bir shakldan boshqasiga o'tadi. HTTP so'rovdan kelgan `i32` tezlik domen tipi `Speed`ga, `&str` raqam `String`ga, `String` esa qidiruv uchun `&str`ga. Har bir o'tish uchun alohida funksiya nomi (`speed_from_i32`, `plate_to_string`) o'ylab topishga to'g'ri kelsa, API'lar bir-biriga o'xshamaydi va generic kod (25-dars) bu o'tishlarni umumiy shaklda tanimaydi. Boshqa ekstremum: `as` operatori (4-dars) qulay, lekin jimgina ma'lumot yo'qotadi: `300i32 as u8` natijasi `44`, hech qanday xatosiz.

Rust ikkita savolga javob beradigan trait'lar oilasini beradi. Birinchisi: konversiya muvaffaqiyatsiz bo'la oladimi? Ha bo'lsa `TryFrom`, yo'q bo'lsa `From`. Ikkinchisi: qiymatni egalik bilan o'zgartiryapmizmi yoki arzon reference ko'ryapmizmi? Egalik bilan bo'lsa `From`/`Into`, reference bo'lsa `AsRef` yoki `Borrow`. Bu dars shu to'rt tushunchani ajratadi va qaysi birini qachon tanlashni ko'rsatadi.

## Asosiy g'oya

### From va Into: xatosiz konversiya

`From<T>` "T dan o'zimning tipimga" konversiyasi. Std hujjati shartlarni aniq yozadi: konversiya xatosiz (infallible) va ma'lumotni yo'qotmaydigan (lossless) bo'lishi kerak; aks holda `TryFrom` ishlatiladi. `Into` esa `From`ning ikkinchi tomoni: `impl From<A> for B` yozsangiz, `A: Into<B>` bepul olinadi. Shu sababli std kutubxonasi har doim `From`ni implement qilishni tavsiya qiladi, `Into`ni emas.

```rust run
#[derive(Debug, PartialEq, Clone, Copy)]
struct Celsius(f64);

#[derive(Debug, PartialEq, Clone, Copy)]
struct Fahrenheit(f64);

impl From<Celsius> for Fahrenheit {
    fn from(c: Celsius) -> Self {
        Fahrenheit(c.0 * 9.0 / 5.0 + 32.0)
    }
}

#[derive(Debug)]
struct VehicleId(u32);

impl From<u32> for VehicleId {
    fn from(raw: u32) -> Self {
        VehicleId(raw)
    }
}

#[derive(Debug)]
struct Vehicle {
    id: VehicleId,
    plate: String,
}

impl Vehicle {
    fn new(id: impl Into<VehicleId>, plate: impl Into<String>) -> Self {
        Self {
            id: id.into(),
            plate: plate.into(),
        }
    }
}

fn main() {
    let boiling = Celsius(100.0);
    let f: Fahrenheit = boiling.into();
    println!("{f:?}");
    println!("{:?}", Fahrenheit::from(Celsius(0.0)));

    // std'dagi From implementatsiyalari
    let wide = i64::from(42i32);
    let ratio = f64::from(7u32);
    let text = String::from("01A123BC");
    println!("{wide} {ratio} {text}");

    // Into<String> bilan &str va String ikkalasi qabul qilinadi
    let a = Vehicle::new(7u32, "01A123BC");
    let b = Vehicle::new(8u32, String::from("01B456DE"));
    println!("{a:?}");
    println!("{b:?}");
    println!("{} {} {}", a.id.0 + b.id.0, a.plate, b.plate);
}
```

```text
Fahrenheit(212.0)
Fahrenheit(32.0)
42 7 01A123BC
Vehicle { id: VehicleId(7), plate: "01A123BC" }
Vehicle { id: VehicleId(8), plate: "01B456DE" }
15 01A123BC 01B456DE
```

Kodda uch xil ishlatish bor:

- `let f: Fahrenheit = boiling.into();` va `Fahrenheit::from(Celsius(0.0))`: bir xil konversiyaning ikki yozuvi. `into()` qiymatni chap tomondagi tipga moslab aylantiradi.
- Std'da tayyor implementatsiyalar: `i64::from(42i32)` (kengaytirish, ma'lumot yo'qolmaydi), `f64::from(7u32)`, `String::from("...")`. Torayish (`i64` -> `i32`) uchun `From` yo'q: u xato bo'lishi mumkin.
- Funksiya parametrida `impl Into<String>` va `impl Into<VehicleId>`: chaqiruvchi `&str` ham, `String` ham, `7u32` ham bera oladi. Std hujjati ham aynan shuni tavsiya qiladi: generic parametrda `From` o'rniga `Into` bound'ini yozing, implementatsiyada esa `From`ni.

`Into` parametri egalik haqida ham gapiradi (10-dars): funksiya qiymatni oladi va ichkarida saqlaydi. `impl Into<String>` bilan `&str` uchun ichkarida nusxa olinadi, `String` uchun esa qiymat ko'chadi va yangi allokatsiya bo'lmaydi.

### into() maqsad tipni o'zi bilmaydi

`from` chaqirilganda tip ko'rinib turadi (`Fahrenheit::from`), `into` esa chap tomondagi tipga tayanadi. Tip aniqlanmasa:

```rust
fn main() {
    let speed = 72u16;
    let wide = speed.into();
    println!("{}", wide);
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0283]: type annotations needed
 --> src/main.rs:3:9
  |
3 |     let wide = speed.into();
  |         ^^^^         ---- type must be known at this point
  |
  = note: the type must implement `From<u16>`
  = note: required for `u16` to implement `Into<_>`
help: consider giving `wide` an explicit type
  |
3 |     let wide: /* Type */ = speed.into();
  |             ++++++++++++
```

`E0283`: `u16` ko'p tipga `Into` bo'la oladi (`u32`, `u64`, `i32`, `f64` va boshqalar), compiler tanlay olmaydi. Yechim: `let wide: u32 = speed.into();`, `u32::from(speed)` yoki `into()` natijasini tipi aniq bo'lgan joyga (funksiya parametriga) berish. Xabarning `note: required for u16 to implement Into<_>` qatori noma'lum tipni `_` bilan ko'rsatadi: `_` "hali bilmaymiz" degani.

### TryFrom va TryInto: xato bo'lishi mumkin

Konversiya muvaffaqiyatsiz bo'lsa `TryFrom<T>` ishlatiladi. U `Result<Self, Self::Error>` qaytaradi: `Error` associated type (28-dars) sizning xato tipingiz. `TryInto` `TryFrom`dan bepul keladi, xuddi `Into` `From`dan kelgani kabi. `TryFrom` va `TryInto` Rust 2021 edition'dan prelude'da, ya'ni 2024 edition'da `use` shart emas (2018 edition'da `use std::convert::TryFrom;` kerak edi).

```rust run
#[derive(Debug, PartialEq)]
struct Speed(u16);

#[derive(Debug, PartialEq)]
enum SpeedError {
    Negative(i32),
    TooFast(i32),
}

impl TryFrom<i32> for Speed {
    type Error = SpeedError;

    fn try_from(raw: i32) -> Result<Self, Self::Error> {
        if raw < 0 {
            Err(SpeedError::Negative(raw))
        } else if raw > 250 {
            Err(SpeedError::TooFast(raw))
        } else {
            Ok(Speed(raw as u16))
        }
    }
}

fn main() {
    println!("{:?}", Speed::try_from(72));
    println!("{:?}", Speed::try_from(-5));
    let parsed: Result<Speed, _> = 300.try_into();
    println!("{parsed:?}");

    // Sonlar orasida: torayish xato bo'lishi mumkin
    println!("{:?}", u8::try_from(200i32));
    println!("{:?}", u8::try_from(300i32));
    match u8::try_from(-1i32) {
        Ok(v) => println!("ok {v}"),
        Err(e) => println!("xato: {e}"),
    }

    // as bilan solishtiring: jimgina qirqadi
    println!("{}", 300i32 as u8);
}
```

```text
Ok(Speed(72))
Err(Negative(-5))
Err(TooFast(300))
Ok(200)
Err(TryFromIntError(PosOverflow))
xato: number too small to fit in target type
44
```

Natijani o'qing. `Speed::try_from(-5)` va `300.try_into()` domen xatolarini beradi (`Negative(-5)`, `TooFast(300)`). Sonli tiplar orasida ham `u8::try_from(300i32)` `Err` qaytaradi (4-darsda sonli `TryFrom`ni ko'rgansiz), `u8::try_from(-1i32)` xatosining `Display` matni esa `number too small to fit in target type`. Oxirgi qator solishtirish uchun: `300i32 as u8` jimgina `44` beradi (qiymat 256 ga bo'linib, qoldiq olinadi). Qoida: domen qiymatini tekshiruvsiz `as` bilan qirqmang, `TryFrom` ishlating va xatoni ko'rsating. `Result` va `?` operatori 31-32-darslarda batafsil, bu yerda `Result` "Ok yoki Err" enum'i (22-dars) deb qabul qiling.

`FromStr` trait'i ham shu oilaga kiradi: `str::parse::<T>()` `T: FromStr` talab qiladi va `Result` qaytaradi (`"72".parse::<u16>()`). Matndan qiymat olish uchun `FromStr`, qiymatdan qiymatga `From`/`TryFrom`.

`FromStr` o'z tipingiz uchun ham yoziladi. Shunda foydalanuvchi alohida funksiya nomini eslab qolmaydi: `"72 km/h".parse::<Speed>()` yoki `Speed::from_str(...)` yetadi. `type Err` xato tipini beradi, `parse` esa ichida `from_str`ni chaqiradi:

```rust run
use std::str::FromStr;

#[derive(Debug, PartialEq)]
struct Speed(u16);

#[derive(Debug, PartialEq)]
enum SpeedError {
    NotANumber,
    TooFast(u16),
}

impl FromStr for Speed {
    type Err = SpeedError;

    fn from_str(text: &str) -> Result<Speed, SpeedError> {
        let value: u16 = text
            .trim()
            .trim_end_matches("km/h")
            .trim()
            .parse()
            .map_err(|_| SpeedError::NotANumber)?;
        if value > 200 {
            Err(SpeedError::TooFast(value))
        } else {
            Ok(Speed(value))
        }
    }
}

fn main() {
    println!("{:?}", "72 km/h".parse::<Speed>());
    println!("{:?}", Speed::from_str("abc"));
    let fast: Result<Speed, _> = "250".parse();
    println!("{fast:?}");
}
```

```text
Ok(Speed(72))
Err(NotANumber)
Err(TooFast(250))
```

Ikki joyga e'tibor bering. Birinchisi, `FromStr` faqat `&str` dan ishlaydi va `TryFrom<&str>` bilan bir xil g'oyani beradi, lekin `parse` yozuvi matn uchun odatiy va `str` metodi sifatida o'qiladi. Ikkinchisi, ichki `u16::from_str` xatosi (`ParseIntError`) o'z xato tipingizga `map_err` bilan o'tkazildi: `?` operatori xatolarni `From` orqali o'zgartiradi, bu 32-darsda batafsil. Amalda `FromStr` xato tipi ko'pincha oddiy `enum` bo'ladi: qaysi qadam yiqilgani (son emas, diapazondan tashqari) chaqiruvchiga `match` bilan ko'rinadi va log'ga mazmunli xabar tushadi.

### Std'dagi From va TryFrom: qaysi o'tish bor va nega

Std faqat ma'lumot yo'qotmaydigan o'tishlarga `From` beradi. Bu qoida ba'zan kutilmagan chegara hosil qiladi: `f64::from(i32)` bor, `f64::from(i64)` yo'q, chunki `f64` mantissasi 53 bit, `i64` esa 63 bitli qiymatni saqlay oladi va ba'zi katta sonlar aniq ifodalanmaydi.

```rust
fn main() {
    let total_ms: i64 = 86_400_000;
    let hours = f64::from(total_ms) / 3_600_000.0;
    println!("{hours}");
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0277]: the trait bound `f64: From<i64>` is not satisfied
 --> src/main.rs:3:17
  |
3 |     let hours = f64::from(total_ms) / 3_600_000.0;
  |                 ^^^ the trait `From<i64>` is not implemented for `f64`
  |
  = help: `f64` implements trait `From<T>`:
            From<bool>
            From<f16>
            From<f32>
            From<i16>
            From<i32>
            From<i8>
            From<u16>
            From<u32>
            From<u8>
```

`help` ro'yxati qaysi tiplardan `f64`ga xatosiz o'tish borligini aytadi. Bu yerda "yo'qotish mumkin" degan qaror ochiq qabul qilinishi kerak: `total_ms as f64` (jim yaxlitlash bilan), yoki avval `i32`ga `try_from` qilish. Boshqa foydali o'tishlar va slice'dan massivga `try_into`:

```rust run
fn main() {
    println!("{} {}", f64::from(7i32), f64::from(3u32));
    println!("{} {}", i64::from(true), u32::from('A'));
    println!("{}", char::from(66u8));
    println!("{:?}", char::try_from(0xD800u32).is_err());

    let packet = [0u8, 0, 1, 44, 9, 9];
    let head: Result<[u8; 4], _> = packet[..4].try_into();
    let short: Result<[u8; 4], _> = packet[..3].try_into();
    println!("{:?} {}", head, short.is_err());
    if let Ok(bytes) = head {
        println!("id = {}", u32::from_be_bytes(bytes));
    }
}
```

```text
7 3
1 65
B
true
Ok([0, 0, 1, 44]) true
id = 300
```

`char::try_from(0xD800u32)` xato beradi: bu qiymat surrogate, yaroqli `char` emas (`char::from(u8)` esa har doim yaroqli). `packet[..4].try_into()` slice'ni `[u8; 4]` massiviga aylantiradi: uzunlik aniq 4 bo'lmasa `Err`. Tarmoq paketini o'qishda bu `unwrap`siz xavfsiz yo'l: sarlavha uzunligi tekshiriladi va natija `from_be_bytes` kabi funksiyalarga to'g'ridan-to'g'ri beriladi.

## Chuqurroq: AsRef va Borrow

### AsRef: arzon reference konversiyasi

`AsRef<T>` "meni `&T` sifatida ko'rsat" degani: arzon, egalik olmaydigan reference-to-reference konversiya. Funksiya argumentni faqat o'qishi kerak bo'lsa va chaqiruvchiga erkinlik bermoqchi bo'lsangiz, `AsRef` ishlating:

```rust run
fn count_chars<S: AsRef<str>>(s: S) -> usize {
    s.as_ref().chars().count()
}

fn total<T: AsRef<[f64]>>(values: T) -> f64 {
    values.as_ref().iter().sum()
}

fn main() {
    let owned = String::from("Toshkent");
    println!("{}", count_chars("Samarqand"));
    println!("{}", count_chars(&owned));
    println!("{}", count_chars(owned));

    println!("{}", total(vec![1.5, 2.5]));
    println!("{}", total([1.0, 2.0, 3.0]));
    println!("{}", total(&[0.5, 0.5][..]));
}
```

```text
9
8
8
4
6
1
```

`count_chars` `&str`, `&String` va `String`ni qabul qiladi, chunki hammasi `AsRef<str>`ni implement qiladi. `total` `Vec<f64>`, `[f64; 3]` va `&[f64]` slice'ni qabul qiladi (`AsRef<[f64]>`). Eng mashhur misol: `std::fs::read_to_string` yo'l uchun `AsRef<Path>` oladi, shuning uchun `&str`, `String` va `PathBuf` hammasi ishlaydi. Muhim farq: `Into<String>` egalik oladi va qiymatni o'zgartiradi (nusxa/ko'chirish), `AsRef<str>` esa faqat ko'radi. Funksiya matnni saqlashi kerak bo'lsa `Into<String>`, faqat o'qisa `AsRef<str>` yoki oddiy `&str` (20-darsdagi API dizayni).

Nega ko'pincha shunchaki `&str` yozmaymiz? Chunki `fn f(s: &str)` ga `String` ni `f(&owned)` deb berish kerak, `AsRef<str>` esa ham `owned`, ham `&owned`ni qabul qiladi. Lekin bu qulaylik generic kod, ya'ni monomorphization bahosi (25-dars) bilan keladi; oddiy ichki funksiyalarda `&str` aniqroq.

### Borrow: qidiruvda tenglik kafolati

`Borrow<T>` tashqi tomondan `AsRef`ga o'xshaydi (`&T` beradi), lekin qo'shimcha shartni hujjatlaydi: `Eq`, `Ord` va `Hash` borrow qilingan ko'rinish va asl qiymat uchun bir xil natija berishi kerak. Shu kafolat tufayli `HashMap<String, V>`da `&str` bilan qidirish mumkin:

```rust run
use std::collections::HashMap;

fn main() {
    let mut fuel: HashMap<String, f64> = HashMap::new();
    fuel.insert(String::from("01A123BC"), 41.5);

    // Kalit String, qidirish &str bilan: String: Borrow<str>
    println!("{:?}", fuel.get("01A123BC"));
    println!("{:?}", fuel.contains_key("yo'q"));
}
```

```text
Some(41.5)
false
```

`HashMap::get` imzosi `K: Borrow<Q>`, `Q: Hash + Eq` talab qiladi. `String: Borrow<str>` implementatsiyasi bor, ya'ni kalitni `String` sifatida saqlab, `&str` bilan qidirsa bo'ladi va qidirish uchun `String` yaratish shart emas. Agar o'zingizning kalit tipingizga `Borrow<str>` implement qilmasangiz, `&str` bilan qidirib bo'lmaydi:

```rust
use std::collections::HashMap;

#[derive(Debug, PartialEq, Eq, Hash)]
struct Plate(String);

impl AsRef<str> for Plate {
    fn as_ref(&self) -> &str {
        &self.0
    }
}

fn main() {
    let mut fuel: HashMap<Plate, f64> = HashMap::new();
    fuel.insert(Plate(String::from("01A123BC")), 41.5);
    println!("{:?}", fuel.get("01A123BC"));
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0308]: mismatched types
    --> src/main.rs:15:31
     |
  15 |     println!("{:?}", fuel.get("01A123BC"));
     |                           --- ^^^^^^^^^^ expected `&Plate`, found `&str`
     |                           |
     |                           arguments to this method are incorrect
     |
     = note: expected reference `&Plate`
                found reference `&'static str`
note: method defined here
    --> $RUSTLIB/std/src/collections/hash/map.rs:1034:12
     |
1034 |     pub fn get<Q: ?Sized>(&self, k: &Q) -> Option<&V>
     |            ^^^
```

`E0308`: `get` `&Plate` kutadi, `&str` berildi. `Plate` faqat `AsRef<str>`ni implement qiladi, `Borrow<str>`ni emas, va `get` aynan `Borrow`ni talab qiladi, chunki `AsRef` `Plate` va `str` hash/tenglik jihatidan bir xil ekanini kafolatlamaydi. To'g'ri yo'l: yo `fuel.get(&Plate(...))`, yo `Plate`ga `Borrow<str>` implement qilish (faqat `Hash`/`Eq` shu satr bilan mos bo'lsa: 26-darsdagi shart), yo kalitni oddiy `String` qilish.

```mermaid
flowchart TD
    A["Tipdan tipga o'tish kerak"] --> B{"Egalik bilan yangi qiymatmi?"}
    B -- "ha, xatosiz" --> C["From / Into"]
    B -- "ha, xato bo'lishi mumkin" --> D["TryFrom / TryInto"]
    B -- "matndan" --> G["FromStr / parse"]
    B -- "yo'q, faqat reference" --> E{"Kalit bilan qidiruvmi?"}
    E -- "ha" --> F["Borrow"]
    E -- "yo'q" --> H["AsRef"]
```

## Misol: Vehicle yaratish API'si

Pastdagi topshiriqning yechimi hammasini birlashtiradi: `VehicleId` `From<u32>`dan, `Speed` esa `TryFrom<i32>`dan, `plate` esa `impl Into<String>`dan keladi. `Vehicle::new` `Result<Vehicle, SpeedError>` qaytaradi, shuning uchun yaroqsiz tezlik bilan `Vehicle` yaratib bo'lmaydi: yaroqsiz qiymat tipda mavjud emas (23-darsdagi "noto'g'ri holat ifodalanmasin" tamoyili). `main` uch chaqiruvni sinaydi va yaroqli holatni ham `Ok(Vehicle { ... })` shaklida, yaroqsizlarini `Err(Negative(-40))` va `Err(TooFast(70000))` shaklida chop etadi. Konversiya trait'lari API'ni chaqiruvchi uchun ham qulay qiladi: `Vehicle::new(7u32, "01A123BC", 120)` va `Vehicle::new(VehicleId(7), String::from("..."), 120)` ikkalasi ishlaydi.

## Qachon qo'llamaslik kerak

Hamma joyda `impl Into<String>` yozish shart emas. Funksiya qiymatni saqlamasa, `&str` kifoya: `Into<String>` keraksiz allokatsiyaga olib kelishi va generic bo'lgani uchun kodni ko'paytirishi mumkin. `From`ni xato bo'lishi mumkin bo'lgan konversiya uchun ishlatmang: `From` ichida panic yoki jim qirqish yashirin xavf; `TryFrom` yozing. `From` ni juda ko'p tipga implement qilish chaqiruv joyida `into()` tipini aniqlashni qiyinlashtiradi (E0283). `AsRef` o'rniga `Borrow`ni faqat `HashMap`/`BTreeMap` kalit qidiruvi kabi tenglik kafolati kerak bo'lganda yozing.

`From` implementatsiyasi hamma narsani yashirmasligi kerak: `From<u32> for VehicleId` aniq va xavfsiz, lekin `From<String> for Config`, ichkarida fayl o'qiydigan konversiya kutilmagan. API guidelines'ning nomlash qoidasi (C-CONV) ham yordam beradi: `as_` arzon reference, `to_` qimmat nusxa, `into_` egalikni iste'mol qiluvchi konversiya. `Deref` orqali yashirin konversiya (48-dars) ham qo'shimcha ehtiyotkorlik talab qiladi, chunki u konversiyani chaqiruv joyida ko'rsatmaydi.

## Boshqa tillar bilan: TypeScript, Go va C++

TypeScript'da `Number(x)`, `String(x)` va `as` assertion bor: konversiya uzluksiz tilda yozuv, xato holati esa `NaN` yoki runtime xato. Rust'da tiplar orasidagi har bir o'tish ochiq yoziladi va fallible konversiya `Result` bilan ifodalanadi. Go'da yashirin konversiya yo'q (`int64(x)` aniq), lekin sonli torayish jimgina qirqadi (Rust'dagi `as` kabi) va xatoni tekshiradigan standart trait yo'q. C++'da bir argumentli konstruktor yashirin konversiya bo'lishi mumkin (`explicit` qo'yilmasa), bu kutilmagan o'tishlarga olib keladi. Rust'da yashirin konversiya deyarli yo'q (faqat reference'lardagi deref coercion), qolganlari `into()`, `from()` yoki `try_from()` bilan ko'rinib turadi.

## Xulosa

- `From<T>` xatosiz va yo'qotishsiz konversiya; `Into` bepul keladi. Implementatsiyada `From`, generic parametrda `Into` yozing.
- `.into()` maqsad tipni o'zi tanlay olmaydi: tip annotatsiyasi yoki `Tip::from` kerak (E0283).
- `TryFrom<T>`/`TryInto` xato bo'lishi mumkin bo'lgan konversiya uchun: `Result<Self, Self::Error>` qaytaradi; `as` jimgina qirqadi, `try_from` xatoni ko'rsatadi. 2021 edition'dan prelude'da.
- `AsRef<T>` arzon reference konversiyasi: funksiya argumentni faqat o'qisa, `&str`, `String` va `&String`ni birdek qabul qiladi.
- `Borrow<T>` `AsRef`ga o'xshaydi, lekin Eq/Ord/Hash bir xil natija berishini kafolatlaydi; shu sababli `HashMap<String, V>`da `&str` bilan qidiriladi.
- Konversiyani yashirmang: `From` aniq va oddiy bo'lsin; xato mumkin bo'lsa `TryFrom`; matn uchun `FromStr`.
