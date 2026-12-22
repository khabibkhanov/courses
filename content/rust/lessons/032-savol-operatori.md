---
n: 32
slug: savol-operatori
title: "? operatori, From orqali xato konversiyasi va Option bilan ishlash"
summary: "? operatori nimaga aylanishi (match va return), xato qiymati From orqali qanday konvertatsiya qilinishi, Option ustida ? ishlatish, ok_or va map_err bilan Option va Result o'rtasida o'tish, main'dan Result qaytarish va Box<dyn Error>."
duration: 40
sources:
  - id: rust-book
    note: "9.2 bo'limi: xatoni yuqoriga uzatish va ? operatori; ? faqat mos qaytish tipli funksiyada ishlashi; main'dan Result qaytarish"
  - id: rust-ref
    note: "Operator expressions: Try propagation expressions (? qaysi tiplarda ishlashi va Err uchun From::from chaqirilishi)"
  - id: rust-std
    note: "std::result::Result va std::option::Option (ok_or, ok_or_else, map_err, transpose), Result uchun FromIterator, std::process::Termination, Box<dyn Error> uchun From implementatsiyalari"
quiz:
  - q: "`let n = text.parse::<u32>()?;` ifodasi `Err(e)` holatida nima qiladi?"
    options:
      - "Panic qiladi, xuddi `unwrap` kabi"
      - "`e`ni log'ga yozadi va `n` ga 0 beradi"
      - "Joriy funksiyadan `Err(From::from(e))` bilan darhol qaytadi"
      - "Funksiyaning keyingi qatoriga o'tadi, `n` esa `Err` bo'lib qoladi"
    answer: 2
    explain: "`?` Err holatida `return Err(From::from(e))`ga aylanadi: xato qaytish tipidagi xatoga From orqali konvertatsiya qilinadi va funksiya shu zahoti tugaydi. Ok holatida ifoda ichidagi qiymatga teng bo'ladi."
  - q: "Funksiya `fn load(line: &str) -> Result<u32, String>` ichida `line.parse::<u32>()?` yozildi. Natija?"
    options:
      - "Kompilyatsiya bo'ladi: `?` `ParseIntError`ni `Display` orqali `String`ga o'giradi"
      - "E0277: `String: From<ParseIntError>` implementatsiyasi yo'q"
      - "Kompilyatsiya bo'ladi, lekin xato satrda `?` `unwrap` kabi run vaqtida panic beradi"
      - "E0308: `?` faqat `Option`da ishlaydi, `Result` uchun `match` yozish shart"
    answer: 1
    explain: "`?` xatoni `From` orqali konvertatsiya qiladi, lekin `String`ning `From<ParseIntError>` implementatsiyasi yo'q. Yechim: `.map_err(|e| e.to_string())?` yoki o'z xato tipiga `From<ParseIntError>` yozish."
  - q: "`fn main() { let n: u32 = \"5\".parse()?; }` nima uchun kompilyatsiya bo'lmaydi?"
    options:
      - "`?` `main` ichida taqiqlangan: u faqat boshqa funksiyalarda ishlatilishi mumkin"
      - "`\"5\"` literal'i `String` emas: `parse` faqat egalik qilinadigan satrda mavjud"
      - "`main` `()` qaytaradi, `?` esa `Result` yoki `Option` kabi qaytish tipini talab qiladi"
      - "`u32` uchun `?` ishlamaydi: u faqat `Error` implement qilgan qiymatni ochadi"
    answer: 2
    explain: "`?` xatoni funksiyadan qaytarishi kerak, shuning uchun funksiya qaytish tipi mos bo'lishi shart. E0277 aynan shuni aytadi. Yechim: `fn main() -> Result<(), Box<dyn Error>>`."
  - q: "Qaysi ifoda `Option<u32>`ni `Result<u32, &str>`ga to'g'ri aylantiradi?"
    options:
      - "`opt.map_err(\"yo'q\")`"
      - "`opt.unwrap_or(\"yo'q\")`"
      - "`opt.ok()`"
      - "`opt.ok_or(\"yo'q\")`"
    answer: 3
    explain: "`ok_or` `Some(v)`ni `Ok(v)`ga, `None`ni `Err(berilgan qiymat)`ga aylantiradi. `map_err` Result'da ishlaydi, `ok()` esa teskari yo'nalishda (Result -> Option). `unwrap_or` Option'ni ochadi va tip mos kelmaydi."
  - q: "`vec![\"1\", \"2\", \"x\", \"y\"].into_iter().map(|s| s.parse::<u32>()).collect::<Result<Vec<_>, _>>()` nima qaytaradi?"
    options:
      - "`Ok([1, 2])`: `collect` buzuq elementlarni tashlab, yaroqlilarini yig'adi"
      - "Birinchi xatoning `Err`i (`\"x\"` uchun), keyingi elementlar ko'rib chiqilmaydi"
      - "`Err` ichida ikkala xato (`\"x\"` va `\"y\"`) `Vec` ko'rinishida yig'ilib qaytadi"
      - "Kompilyatsiya xatosi: `collect` `Result<Vec<_>, _>` tipini yig'a olmaydi"
    answer: 1
    explain: "`Result<Vec<T>, E>` uchun FromIterator birinchi `Err`da to'xtaydi va uni qaytaradi. Bu `?` bilan bir xil qisqa tutashuv (short-circuit) xatti-harakati. Hamma xatolarni yig'ish kerak bo'lsa, oddiy sikl yoki `partition` ishlatiladi."
  - q: "`fn first_even(v: &[u32]) -> Option<u32> { let first = v.first()?; if first % 2 == 0 { Some(*first) } else { None } }` da `?` nima qiladi?"
    options:
      - "Bo'sh slice'da `None` qaytaradi, aks holda element ref'ini beradi"
      - "Bo'sh slice'da panic qiladi, aks holda element ref'ini beradi"
      - "Bo'sh slice'da `first`ga 0 beradi va `if` tekshiruvi davom etadi"
      - "`Option<&u32>`ni `u32`ga nusxalaydi, bo'sh slice esa `Err` bo'ladi"
    answer: 0
    explain: "Option ustidagi `?` `None`da funksiyadan `None` qaytaradi, `Some(x)`da `x`ni beradi. Bu yerda `x` `&u32` (reference), shuning uchun keyin `*first` yozilgan. Funksiya qaytish tipi `Option` bo'lgani uchun u ishlaydi."
task:
  title: "Buyurtma qatorlarini ? bilan qayta yozish"
  prompt: |
    Savdo servisi buyurtma qatorlarini `miqdor,narx_tiyinda` ko'rinishida oladi. Hozirgi kod to'g'ri ishlaydi, lekin har bir xatoni qo'lda `match` bilan uzatadi: bu uzun va xatoga moyil.

    Vazifa: xatti-harakatni o'zgartirmasdan kodni `?` operatori bilan qisqartiring.
    - `OrderError` uchun `From<ParseIntError>` implementatsiyasini yozing, shunda `parse` natijasida `?` ishlaydi.
    - `parse_line` va `order_total` ichidagi barcha qo'lda yozilgan `match`/`return Err(...)` qismlarini `?` bilan almashtiring (`split_once` natijasi uchun `ok_or` ishlating).
    - `last_price(lines: &[&str]) -> Option<u64>` funksiyasini qo'shing: oxirgi qatorning narxi (agar qator bo'lsa va to'g'ri o'qilsa), aks holda `None`. Bu funksiyada ham `?` ishlating.
    - `main` chiqishi o'zgarmasin.
  lang: rust
  starter: |
    use std::num::ParseIntError;

    #[derive(Debug)]
    #[allow(dead_code)]
    enum OrderError {
        Format,
        Number(ParseIntError),
    }

    fn parse_line(line: &str) -> Result<(u32, u64), OrderError> {
        let (qty_text, price_text) = match line.split_once(',') {
            Some(parts) => parts,
            None => return Err(OrderError::Format),
        };
        let qty = match qty_text.trim().parse::<u32>() {
            Ok(q) => q,
            Err(e) => return Err(OrderError::Number(e)),
        };
        let price = match price_text.trim().parse::<u64>() {
            Ok(p) => p,
            Err(e) => return Err(OrderError::Number(e)),
        };
        Ok((qty, price))
    }

    fn order_total(lines: &[&str]) -> Result<u64, OrderError> {
        let mut total = 0;
        for line in lines {
            let (qty, price) = match parse_line(line) {
                Ok(pair) => pair,
                Err(e) => return Err(e),
            };
            total += u64::from(qty) * price;
        }
        Ok(total)
    }

    fn main() {
        println!("{:?}", order_total(&["2, 1500", "1,990"]));
        println!("{:?}", order_total(&["2, 1500", "x,990"]));
        println!("{:?}", order_total(&["2 1500"]));
    }
  solution: |
    use std::num::ParseIntError;

    #[derive(Debug)]
    #[allow(dead_code)]
    enum OrderError {
        Format,
        Number(ParseIntError),
    }

    impl From<ParseIntError> for OrderError {
        fn from(e: ParseIntError) -> Self {
            OrderError::Number(e)
        }
    }

    fn parse_line(line: &str) -> Result<(u32, u64), OrderError> {
        let (qty_text, price_text) = line.split_once(',').ok_or(OrderError::Format)?;
        let qty = qty_text.trim().parse::<u32>()?;
        let price = price_text.trim().parse::<u64>()?;
        Ok((qty, price))
    }

    fn order_total(lines: &[&str]) -> Result<u64, OrderError> {
        let mut total = 0;
        for line in lines {
            let (qty, price) = parse_line(line)?;
            total += u64::from(qty) * price;
        }
        Ok(total)
    }

    fn last_price(lines: &[&str]) -> Option<u64> {
        let last = lines.last()?;
        let (_, price) = parse_line(last).ok()?;
        Some(price)
    }

    fn main() {
        println!("{:?}", order_total(&["2, 1500", "1,990"]));
        println!("{:?}", order_total(&["2, 1500", "x,990"]));
        println!("{:?}", order_total(&["2 1500"]));
        println!("{:?}", last_price(&["2, 1500", "1,990"]));
        println!("{:?}", last_price(&[]));
    }
  solutionNotes: |
    - `impl From<ParseIntError> for OrderError` `?` ning konversiya qadamini beradi: `parse::<u32>()?` Err bo'lsa `OrderError::from(e)` chaqiriladi va natija `Err(OrderError::Number(e))` bo'ladi.
    - `split_once(',')` `Option` qaytaradi; `ok_or(OrderError::Format)?` uni `Result`ga aylantirib, bir qatorda uzatadi. `OrderError::Format` arzon qiymat, shuning uchun `ok_or_else` shart emas.
    - `order_total` ichida `parse_line(line)?` xatoni o'zgartirmasdan yuqoriga uzatadi: xato tipi bir xil, shuning uchun `From` identity implementatsiyasi ishlaydi.
    - `last_price` `Option` qaytaradi: `lines.last()?` bo'sh ro'yxatda `None` beradi; `parse_line(last).ok()?` xato tafsilotini tashlab, `Result`ni `Option`ga aylantiradi. Option ichida Result'ga `?` qo'yib bo'lmaydi, shuning uchun `.ok()` kerak.
    - `main`ning dastlabki uch qatori chiqishi o'zgarmaydi: `Ok(3990)`, `Err(Number(...))`, `Err(Format)`.
  checklist:
    - "`impl From<ParseIntError> for OrderError` yozilgan"
    - "`parse_line` va `order_total` ichida qo'lda yozilgan `match` qolmagan, `?` ishlatilgan"
    - "`split_once` natijasi `ok_or` bilan `Result`ga aylantirilgan"
    - "`last_price` `Option<u64>` qaytaradi va bo'sh ro'yxatda `None` beradi"
    - "Dastlabki uch chiqish qatori o'zgarmagan"
---

## Muammo

31-darsda `parse_reading` funksiyasini `match` bilan yozdik. U ishladi, lekin uzun: har bir `parse` chaqiruvi uchun besh qator, bu kod sifatining o'zi ham gapiradi. Keyingi qadam shu yerda ko'rinadi: xato qiymatini ochish, uni boshqa tipga o'tkazish va chaqiruvchiga qaytarish bir xil naqsh bo'lib takrorlanadi. Naqsh qancha ko'p takrorlansa, asosiy mantiq (nima hisoblanyapti) shuncha ko'milib qoladi.

Boshqa tillarda ham shu muammo bor. Go'da mashhur `if err != nil { return err }` har uchinchi qatorda uchraydi. Node.js'da `try/catch` takrorni yo'qotadi, lekin qaysi qator tashlashi imzoda ko'rinmaydi. Rust bu masalani bitta belgi bilan hal qiladi: `?`. U Go'dagidek xatoni ochiq qaytaradi, lekin qisqa va tip tekshiruvi bilan.

Bu dars uch savolga javob beradi: `?` aslida nimaga aylanadi, xato tipi qanday avtomatik o'zgaradi (bu yerda `From` trait'i hal qiladi, 27-dars) va `Option` bilan nima farq qiladi. Oxirida `main`dan `Result` qaytarishni va hamma xatoni qamrab oladigan `Box<dyn Error>` tipini ko'ramiz.

## Asosiy g'oya

### ? nimaga aylanadi

`expr?` shuni bildiradi: agar `expr` muvaffaqiyatli bo'lsa, ichidagi qiymatni ifoda natijasi qil; agar muvaffaqiyatsiz bo'lsa, joriy funksiyadan xato bilan darhol qayt. Reference `Result` uchun aniq yozadi: `Ok(val)` ifoda qiymati `val`ga teng bo'ladi, `Err(e)` esa funksiyadan `Err(From::from(e))` qaytaradi. Xuddi shu ma'noni qo'lda yozsak:

```rust
#[derive(Debug)]
enum ReadingError {
    BadId(std::num::ParseIntError),
}

impl From<std::num::ParseIntError> for ReadingError {
    fn from(e: std::num::ParseIntError) -> Self {
        ReadingError::BadId(e)
    }
}

fn read_id_short(text: &str) -> Result<u32, ReadingError> {
    let id = text.trim().parse::<u32>()?;
    Ok(id)
}

fn read_id_long(text: &str) -> Result<u32, ReadingError> {
    let id = match text.trim().parse::<u32>() {
        Ok(value) => value,
        Err(e) => return Err(From::from(e)),
    };
    Ok(id)
}
```

Ikkala funksiya bir xil ishlaydi. Ikkinchisi birinchisining "ochilgan" shakli: `match` `Ok` va `Err`ni ajratadi, `Err` shoxida `return` va `From::from` bor. Bu muhim: `?` sehr emas, oddiy `return`. Shuning uchun `?` ni sikl ichida, `if` ichida yoki ifoda o'rtasida ishlatish mumkin va u har doim eng ichki funksiya (yoki closure)dan qaytadi.

```mermaid
flowchart TD
    A["expr?"] --> B{"expr nima?"}
    B -- "Ok(v) yoki Some(v)" --> C["ifoda qiymati = v"]
    B -- "Err(e)" --> D["return Err(From::from(e))"]
    B -- "None" --> E["return None"]
```

`?` faqat `Result`ga emas. Reference ro'yxati: `Result`, `Option`, `ControlFlow` va `Poll` (ikkinchisi async'da, 58-dars). `Option` uchun `Some(v)` qiymatni beradi, `None` esa funksiyadan `None` qaytaradi.

### Funksiya qaytish tipi mos bo'lishi shart

`?` chiqish yo'li ochadi, shuning uchun funksiya shu yo'ldan qaytara oladigan tip qaytarishi kerak. Mana noto'g'ri holat. Bu kod kompilyatsiya bo'lmaydi:

```rust
fn read_id(text: &str) -> u32 {
    let id = text.trim().parse::<u32>()?;
    id
}

fn main() {
    println!("{}", read_id("17"));
}
```

Haqiqiy `rustc` xatosi:

```text
error[E0277]: the `?` operator can only be used in a function that returns `Result` or `Option` (or another type that implements `FromResidual`)
 --> a.rs:2:40
  |
1 | fn read_id(text: &str) -> u32 {
  | ----------------------------- this function should return `Result` or `Option` to accept `?`
2 |     let id = text.trim().parse::<u32>()?;
  |                                        ^ cannot use the `?` operator in a function that returns `u32`
```

Compiler tuzatishni ham aytadi: funksiya `Result` yoki `Option` qaytarsin. Eng ko'p uchraydigan holat `fn main()`: u `()` qaytaradi, shuning uchun `main` ichida `?` ishlamaydi (pastda `main` imzosini o'zgartirish ko'rsatilgan).

### Xato tipi From orqali o'zgaradi

`?` ning ikkinchi vazifasi: xatoni funksiya qaytaradigan xato tipiga o'tkazish. Funksiya `Result<u32, String>` qaytarsin-u, ichida `parse::<u32>()?` bo'lsin. `parse` `ParseIntError` beradi, funksiya esa `String` kutadi:

```rust
fn read_id(text: &str) -> Result<u32, String> {
    let id = text.trim().parse::<u32>()?;
    Ok(id)
}

fn main() {
    println!("{:?}", read_id("17"));
}
```

```text
error[E0277]: `?` couldn't convert the error to `String`
 --> b.rs:2:40
  |
1 | fn read_id(text: &str) -> Result<u32, String> {
  |                           ------------------- expected `String` because of this
2 |     let id = text.trim().parse::<u32>()?;
  |                          --------------^ the trait `From<ParseIntError>` is not implemented for `String`
  |                          |
  |                          this can't be annotated with `?` because it has type `Result<_, ParseIntError>`
  |
  = note: the question mark operation (`?`) implicitly performs a conversion on the error value using the `From` trait
```

Xatoni o'qing. Compiler `?` `From` trait'idan foydalanishini o'zi aytyapti, va `String: From<ParseIntError>` yo'qligini ko'rsatyapti. Ikki yechim bor. Tez yechim: xatoni qo'lda o'zgartirish, `.map_err(|e| e.to_string())?`. To'g'ri yechim (xatolar ko'p bo'lganda): o'z xato tipingiz va unga har bir manba xato uchun `From` implementatsiyasi. Shunda `?` konversiyani jimgina bajaradi, siz esa faqat nima kutilganini yozasiz.

## Chuqurroq: From, Option va main

### O'z xato enum'i va ko'p manbali xatolar

31-darsdagi `parse_reading`da xato `String` edi. Endi uni enum bilan almashtiramiz: har bir muvaffaqiyatsizlik manbasi o'z variantiga ega, `From` implementatsiyalari esa `?` ni ishlatish imkonini beradi. Bu 33-darsning boshlanishi: u yerda `Display` va `Error` trait'lari qo'shiladi, hozir faqat `Debug` yetarli. `Debug` maydonlarni "o'qilgan" deb hisoblamaydi, shuning uchun compiler `dead_code` haqida ogohlantirishi mumkin; shu sababli enum ustida `#[allow(dead_code)]` turibdi (33-darsda `Display` bu maydonlarni o'qiydi va atribut kerak bo'lmaydi).

```rust run
use std::num::{ParseFloatError, ParseIntError};

#[derive(Debug)]
#[allow(dead_code)]
enum ReadingError {
    Format(String),
    VehicleId(ParseIntError),
    Liters(ParseFloatError),
    OutOfRange(f64),
}

impl From<ParseIntError> for ReadingError {
    fn from(e: ParseIntError) -> Self {
        ReadingError::VehicleId(e)
    }
}

impl From<ParseFloatError> for ReadingError {
    fn from(e: ParseFloatError) -> Self {
        ReadingError::Liters(e)
    }
}

#[derive(Debug)]
#[allow(dead_code)]
struct FuelReading {
    vehicle_id: u32,
    liters: f64,
}

fn parse_reading(line: &str) -> Result<FuelReading, ReadingError> {
    let (id_text, liters_text) = line
        .split_once(',')
        .ok_or_else(|| ReadingError::Format(line.to_string()))?;
    let vehicle_id = id_text.trim().parse::<u32>()?;
    let liters = liters_text.trim().parse::<f64>()?;
    if !(0.0..=600.0).contains(&liters) {
        return Err(ReadingError::OutOfRange(liters));
    }
    Ok(FuelReading { vehicle_id, liters })
}

fn parse_batch(lines: &[&str]) -> Result<Vec<FuelReading>, ReadingError> {
    lines.iter().map(|line| parse_reading(line)).collect()
}

fn main() {
    for line in ["17, 42.5", "18,abc", "x,10", "19 55", "20, 900"] {
        println!("{line:>8} -> {:?}", parse_reading(line));
    }
    println!("{:?}", parse_batch(&["1,10", "2,20"]));
    println!("{:?}", parse_batch(&["1,10", "2,zz", "3,xx"]));
}
```

```text
17, 42.5 -> Ok(FuelReading { vehicle_id: 17, liters: 42.5 })
  18,abc -> Err(Liters(ParseFloatError { kind: Invalid }))
    x,10 -> Err(VehicleId(ParseIntError { kind: InvalidDigit }))
   19 55 -> Err(Format("19 55"))
 20, 900 -> Err(OutOfRange(900.0))
Ok([FuelReading { vehicle_id: 1, liters: 10.0 }, FuelReading { vehicle_id: 2, liters: 20.0 }])
Err(Liters(ParseFloatError { kind: Invalid }))
```

Bu kodda uchta narsa e'tiborga loyiq.

Birinchisi, bitta funksiyada ikki xil `parse` xatosi (`ParseIntError` va `ParseFloatError`) ishlatilgan va ikkalasi ham `?` bilan uzatilgan. Compiler `From` implementatsiyalarini tip bo'yicha tanlaydi: birinchi `?` `ParseIntError` ko'radi va `From<ParseIntError>`ni topadi, ikkinchisi `From<ParseFloatError>`ni. Agar qaysidir implementatsiya yo'q bo'lsa, aynan yuqoridagi E0277 chiqadi.

Ikkinchisi, `ok_or_else(|| ...)` (`|| ...` closure, 41-dars: argumentsiz nomsiz funksiya). `Option`ni `Result`ga aylantirish uchun ikkita usul bor: `ok_or(x)` va `ok_or_else(f)`. Farqi: `ok_or`ning argumenti har doim hisoblanadi (hatto `Some` bo'lsa ham), `ok_or_else` closure'ni faqat `None`da chaqiradi. Bu yerda xato ichida `line.to_string()` (heap'da yangi `String`) bor, shuning uchun `ok_or_else` tanlandi: muvaffaqiyatli yo'lda ortiqcha allocation bo'lmaydi. Arzon qiymat (masalan, `OrderError::Format` yoki raqam) uchun `ok_or` yetarli.

Uchinchisi, `parse_batch` (`iter().map(..)` va `collect` iterator metodlari 42-43-darslarda batafsil; bu yerda `map` har satrni o'qiydi, `collect` natijalarni yig'adi): `Iterator<Item = Result<T, E>>`ni `collect::<Result<Vec<T>, E>>()` bilan yig'ish mumkin. `Result` uchun `FromIterator` birinchi `Err`da to'xtaydi va uni qaytaradi. Oxirgi chiqish qatoriga qarang: uchta qatordan faqat birinchi xato (`"zz"`) qaytdi, `"xx"` hatto tekshirilmadi. Bu `?` bilan sikl yozilgandagi xatti-harakatning o'zi.

### ? Option ustida

`Option` ichida ham xuddi shunday ishlaydi. `None` bo'lsa funksiya `None` qaytaradi. Ichma-ich `if let Some(...)` o'rniga tekis kod yozish imkoni:

```rust run
struct GpsPoint {
    lat: f64,
    lon: f64,
    speed_kmh: Option<f64>,
}

struct Trip {
    points: Vec<GpsPoint>,
}

fn point(lat: f64, lon: f64, speed_kmh: Option<f64>) -> GpsPoint {
    GpsPoint {
        lat,
        lon,
        speed_kmh,
    }
}

fn last_speed(trip: &Trip) -> Option<f64> {
    let last = trip.points.last()?;
    let speed = last.speed_kmh?;
    Some(speed)
}

fn main() {
    let moving = Trip {
        points: vec![point(41.31, 69.24, None), point(41.32, 69.25, Some(62.0))],
    };
    let parked = Trip {
        points: vec![point(41.31, 69.24, None)],
    };
    let empty = Trip { points: Vec::new() };

    println!("{:?}", last_speed(&moving));
    println!("{:?}", last_speed(&parked));
    println!("{:?}", last_speed(&empty));
    println!("{} {}", moving.points[0].lat, moving.points[0].lon);
}
```

```text
Some(62.0)
None
None
41.31 69.24
```

`last_speed` ikki xil sababdan `None` qaytaradi: yo'nalish bo'sh yoki oxirgi nuqtada tezlik yo'q. Funksiya qaysi sababligini aytmaydi. Bu `Option`ning chegarasi: u "yo'q" deydi, "nega yo'q" demaydi. Sabab muhim bo'lsa, `Result`ga o'ting.

`Option` va `Result` aralash bo'lsa, ikkala tip ichida `?` ni aralashtirib bo'lmaydi. Funksiya `Result` qaytarsa, `Option` ustidagi `?` quyidagi xatoni beradi:

```text
error[E0277]: the `?` operator can only be used on `Result`s, not `Option`s, in a function that returns `Result`
 --> c.rs:2:39
  |
1 | fn first_id(line: &str) -> Result<u32, std::num::ParseIntError> {
  | --------------------------------------------------------------- this function returns a `Result`
2 |     let first = line.split(',').next()?;
  |                                       ^ use `.ok_or(...)?` to provide an error compatible with `Result<u32, ParseIntError>`
```

Compiler yechimni o'zi ko'rsatyapti: `.ok_or(...)?`. Teskari yo'nalishda (`Option` qaytaradigan funksiyada `Result` ustida `?`) `.ok()?` yozasiz: xato tafsiloti tashlab yuboriladi. Quyidagi kichik dastur shu o'tishlarni ko'rsatadi:

```rust run
fn main() {
    let missing: Option<u32> = None;
    println!("{:?}", missing.ok_or("mashina raqami yo'q"));

    let parsed = "12x".parse::<u32>().map_err(|e| format!("raqam: {e}"));
    println!("{parsed:?}");

    let present: Option<&str> = Some("42");
    let absent: Option<&str> = None;
    let broken: Option<&str> = Some("4z");
    println!("{:?}", present.map(|s| s.parse::<u32>()).transpose());
    println!("{:?}", absent.map(|s| s.parse::<u32>()).transpose());
    println!("{:?}", broken.map(|s| s.parse::<u32>()).transpose());
}
```

```text
Err("mashina raqami yo'q")
Err("raqam: invalid digit found in string")
Ok(Some(42))
Ok(None)
Err(ParseIntError { kind: InvalidDigit })
```

`map_err` xato tipini o'zgartiradi (qiymatga tegmaydi), `ok_or` `Option`ni `Result`ga aylantiradi, `transpose` esa `Option<Result<T, E>>`ni `Result<Option<T>, E>`ga o'giradi. Oxirgisi "ixtiyoriy maydon bor bo'lsa parse qil" naqshida kerak: maydon yo'q bo'lsa xato emas (`Ok(None)`), bor lekin buzuq bo'lsa xato.

### main'dan Result qaytarish va Box<dyn Error>

Ilova darajasida har bir xato uchun alohida tip yozish ortiqcha bo'lishi mumkin. Standart kutubxona buning uchun `Box<dyn Error>` beradi (trait object, 29-dars). `Error` trait'ini implementatsiya qilgan har qanday xato `From` orqali shu qutiga o'tadi, shuning uchun `?` har xil tipdagi xatolarni bitta qaytish tipiga yig'adi. `&str` va `String` ham `.into()` bilan `Box<dyn Error>`ga aylanadi:

```rust run
use std::error::Error;

fn check_liters(liters: f64) -> Result<f64, Box<dyn Error>> {
    if liters < 0.0 {
        return Err("litr manfiy bo'lishi mumkin emas".into());
    }
    Ok(liters)
}

fn read(text: &str) -> Result<f64, Box<dyn Error>> {
    let liters = text.trim().parse::<f64>()?;
    check_liters(liters)
}

fn main() {
    for text in ["42.5", "abc", "-3"] {
        match read(text) {
            Ok(l) => println!("{l}"),
            Err(e) => println!("xato: {e}"),
        }
    }
}
```

```text
42.5
xato: invalid float literal
xato: litr manfiy bo'lishi mumkin emas
```

`main` ham `Result` qaytarishi mumkin: `fn main() -> Result<(), Box<dyn Error>>`. Bunda `?` `main` ichida ishlaydi. `main` `Err` qaytarsa, Rust xatoning `Debug` ko'rinishini stderr'ga `Error: ...` shaklida yozadi va jarayonni `1` kodi bilan tugatadi (std'dagi `Termination` trait'i buni belgilaydi). Masalan, `let n: u32 = "17x".parse()?;` shunday natija beradi:

```text
Error: ParseIntError { kind: InvalidDigit }
```

Exit kodi 1 (lokal sinovda tasdiqlangan). Skriptlar va oddiy CLI'lar uchun bu qulay, lekin xabar `Debug` formatida chiqqani uchun foydalanuvchiga yoqimsiz ko'rinadi. Ilova uchun foydaliroq yo'l 34-darsda: `anyhow` xato kontekstini va chiroyli chiqishni beradi.

## Misol: to'lovni yechish

Endi bir funksiyada `Option` va `Result` aralashgan haqiqiy ketma-ketlik: mijozni topish, summani o'qish, balansni tekshirish va yechish. Har bir qadam muvaffaqiyatsiz bo'lishi mumkin va har birining o'z xatosi bor.

```rust run
use std::collections::HashMap;
use std::num::ParseIntError;

#[derive(Debug)]
#[allow(dead_code)]
enum PaymentError {
    UnknownCustomer(u32),
    BadAmount(ParseIntError),
    Insufficient { balance: u64, needed: u64 },
}

impl From<ParseIntError> for PaymentError {
    fn from(e: ParseIntError) -> Self {
        PaymentError::BadAmount(e)
    }
}

fn charge(
    balances: &mut HashMap<u32, u64>,
    customer: u32,
    amount_text: &str,
) -> Result<u64, PaymentError> {
    let balance = balances
        .get_mut(&customer)
        .ok_or(PaymentError::UnknownCustomer(customer))?;
    let amount: u64 = amount_text.trim().parse()?;
    if *balance < amount {
        return Err(PaymentError::Insufficient {
            balance: *balance,
            needed: amount,
        });
    }
    *balance -= amount;
    Ok(*balance)
}

fn main() {
    let mut balances = HashMap::from([(1, 50_000), (2, 1_200)]);
    println!("{:?}", charge(&mut balances, 1, "15000"));
    println!("{:?}", charge(&mut balances, 2, "5000"));
    println!("{:?}", charge(&mut balances, 3, "100"));
    println!("{:?}", charge(&mut balances, 1, "15 000"));
    println!("{:?}", charge(&mut balances, 1, "35000"));
}
```

```text
Ok(35000)
Err(Insufficient { balance: 1200, needed: 5000 })
Err(UnknownCustomer(3))
Err(BadAmount(ParseIntError { kind: InvalidDigit }))
Ok(0)
```

`HashMap` (40-dars) bu yerda `customer -> balans` jadvali: `get_mut(&id)` kalit bo'yicha o'zgartiriladigan reference'ni `Option` ichida beradi. Funksiya ichida uchta `?`/qaytish nuqtasi bor va hammasi bir xil `PaymentError` tipiga olib keladi. `get_mut` `Option<&mut u64>` qaytaradi: `ok_or(...)?` uni `Result`ga aylantirib, mijoz topilmasa `UnknownCustomer`ni qaytaradi. `parse()?` da `ParseIntError` `From` orqali `BadAmount`ga o'tadi (`amount` tipi `u64` deb annotatsiya qilingani uchun `parse` qaysi tipga o'qishni biladi). Balans yetmasa, struct-variant (`Insufficient { balance, needed }`) chaqiruvchiga aniq raqamlarni beradi.

Tartib muhim: birinchi muvaffaqiyatsiz qadam yutadi, qolganlari tekshirilmaydi. Mijoz noma'lum va summa buzuq bo'lsa, `UnknownCustomer` qaytadi, chunki mijoz qidiruvi `parse`dan oldin turibdi. To'lov kabi yon ta'sirli amalda bu yana bir foyda beradi: `*balance -= amount` faqat barcha tekshiruvlardan keyin turibdi, shuning uchun xato bo'lsa balans o'zgarmaydi. Chiqishning to'rtinchi qatori (`"15 000"` buzuq summa) balansga tegmadi, shu sababli oxirgi chaqiruv `35000`ni to'liq yechib, `Ok(0)` qaytardi.

Bu misolda `?` yozuvni qisqartirgani bilan birga ishonchlilikni ham oshirdi. Go'da `if err != nil` bloki tasodifan tushib qolsa, kod chiroyli ko'rinib, noto'g'ri ishlaydi. Rust'da `Result`ni ochmasdan qiymatga yetib bo'lmaydi (yuqoridagi E0308), shuning uchun xatoni e'tiborsiz qoldirish uchun uni ochiq yozish kerak: `let _ = ...` yoki `.ok()`.

## Qachon qo'llamaslik kerak

`?` xatoni yuqoriga uzatadi, lekin ba'zan uzatish noto'g'ri qaror.

- **Kontekst yo'qoladi.** `?` xatoni o'zgartirmaydi: "`invalid digit found in string`" xabari qaysi satr, qaysi fayl, qaysi mashina haqida ekanini aytmaydi. Bir nechta joyda bir xil `ParseIntError` chiqsa, ular farqlanmaydi. Yechim: har bir manba uchun alohida variant (yuqoridagi `VehicleId`/`Liters`) yoki `map_err` bilan kontekst qo'shish (34-darsda `anyhow::Context`).
- **Xatoni shu yerda hal qilish kerak.** Ulanish uzilsa qayta urinish, kesh o'qilmasa bazaga murojaat: bunday joyda `match` yoki `unwrap_or_else` kerak, `?` esa qarorni chaqiruvchiga tashlab yuboradi.
- **Tozalash kerak.** `?` darhol qaytadi. Resurslar (fayl, lock) `Drop` orqali tozalanadi, shuning uchun ko'pincha muammo yo'q, lekin ketma-ket amallar yarim bajarilib qolishi mumkin: ikkinchi yozish `?` bilan uzilsa, birinchisi allaqachon bajarilgan. Tranzaksiya yoki orqaga qaytarish mantig'ini `?` o'zi bermaydi.
- **`Box<dyn Error>` kutubxonada.** U oson, lekin chaqiruvchi xatoni tip bo'yicha ajrata olmaydi (faqat `downcast_ref` bilan). Kutubxona API'sida aniq xato tipi yaxshiroq (33-34-darslar).
- **Option ustida ortiqcha `?`.** `None` sababini yutib yuboradi. Agar chaqiruvchiga "nega bo'sh" muhim bo'lsa, `ok_or` bilan `Result`ga o'ting.

## Boshqa tillar bilan: Go'dagi if err != nil

Go'da shu mantiq quyidagicha:

```text
id, err := strconv.Atoi(text)
if err != nil {
    return 0, fmt.Errorf("mashina raqami: %w", err)
}
```

Go'da har bir qadamda xabar bilan o'rash (`%w`) odatiy, Rust'da `?` o'ramaydi, faqat `From::from` chaqiradi. O'rash kerak bo'lsa, `From` implementatsiyasi ichida (variantga joylash) yoki `map_err`da qilinadi. Natija: Go'dagi har qatorlik takror Rust'da bitta belgiga aylandi, lekin kontekst qo'shish ixtiyoriy, shuning uchun uni ongli ravishda qo'shishni unutmang.

TypeScript'da `try { ... } catch (e) { ... }` bir nechta chaqiruvni bitta blokka yig'adi va xato qayerdan kelgani yo'qoladi. Rust'da har bir `?` aniq joyni ko'rsatadi va tip tizimi har bir manba xato qanday konvertatsiya bo'lishini talab qiladi.

## Xulosa

- `expr?` `Ok(v)`/`Some(v)`da `v` ni beradi, `Err(e)`da `return Err(From::from(e))`, `None`da `return None` bajaradi. Bu oddiy `match` va `return` ning qisqa yozuvi.
- `?` funksiya qaytish tipi mos bo'lishini talab qiladi (`Result`, `Option`). Aks holda E0277; `main`da ishlatish uchun `fn main() -> Result<(), E>` yozing.
- Xato tipi `From` orqali o'zgaradi. `From` implementatsiyasi yo'q bo'lsa `?` "couldn't convert the error" xatosini beradi: `From` yozing yoki `map_err` ishlating.
- `Option` va `Result` o'rtasida `ok_or`/`ok_or_else` (Option -> Result), `ok()` (Result -> Option), `transpose` ishlatiladi. `ok_or_else` argument hisoblash qimmat bo'lganda tanlanadi.
- `collect::<Result<Vec<_>, _>>()` birinchi xatoda to'xtaydi va uni qaytaradi.
- `Box<dyn Error>` ilova va skriptlarda qulay, kutubxonada aniq xato tipi afzal. `?` kontekst qo'shmaydi: kerak bo'lsa o'zingiz qo'shasiz.
