---
n: 28
slug: associated-types
title: "Associated type, associated const va generic trait'lar farqi"
summary: "Trait ichidagi associated type (Iterator::Item, Add::Output) va associated const, ularning generic trait parametridan farqi (bitta implementatsiya va ko'p implementatsiya), E0283 va E0119 xatolari, Self::Output va P::Output bound'lari, operator overloading va GAT haqida qisqa."
duration: 45
sources:
  - id: rust-book
    note: "20-bob, Advanced Traits: Specifying Placeholder Types in Trait Definitions with Associated Types, default generic type parameters va operator overloading; 13.2 va 17-bob Iterator trait misollari"
  - id: rust-ref
    note: "Items bo'limidagi Associated Items sahifasi: associated functions, types, constants; associated type'lar inherent impl'da bo'lmaydi; Traits sahifasida dyn compatibility qoidalari"
  - id: rust-std
    note: "std::iter::Iterator (Item), std::ops::Add (Rhs parametri va Output associated type) hujjatlari"
quiz:
  - q: "`trait Parser { type Output; fn parse(&self, s: &str) -> Option<Self::Output>; }` bilan `trait Parser<T> { fn parse(&self, s: &str) -> Option<T>; }` orasidagi asosiy farq qaysi?"
    options:
      - "Farq yo'q: ikki xil sintaksis, compiler ularni bir xil kodga aylantiradi"
      - "Associated type bilan tipga bitta `Output`, generic bilan bir nechta `impl` mumkin"
      - "Generic trait'ni konkret tipga implement qilib bo'lmaydi, unga faqat bound yoziladi"
      - "Associated type'ni faqat std trait'lari, masalan `Iterator`, e'lon qila olishi mumkin"
    answer: 1
    explain: "Associated type implementatsiyaga bog'langan: `impl Parser for X` bitta Output belgilaydi. Generic parametrda `impl Parser<u32> for X` va `impl Parser<f64> for X` ikkalasi mavjud bo'lishi mumkin, shuning uchun chaqiruvchi tipni ko'rsatishi kerak."
  - q: "`impl Parser for FlexParser { type Output = u32; .. }` va `impl Parser for FlexParser { type Output = f64; .. }` ikkalasi yozilsa nima bo'ladi?"
    options:
      - "Ikkalasi ham ishlaydi: compiler `Output`ni chaqiruv kontekstidan tanlaydi"
      - "Ogohlantirish chiqadi va `u32` ishlatiladi: birinchi `impl` ustun turadi"
      - "Keyingi `impl` oldingisini bekor qiladi, shuning uchun `Output` `f64` bo'ladi"
      - "E0119 xatosi: bitta tip `Parser` trait'ini faqat bir marta implement qiladi"
    answer: 3
    explain: "Associated type'li trait'da implementatsiya tip bo'yicha yagona, shuning uchun ikkinchi `impl` E0119 xatosi. Bu cheklov foyda ham beradi: `X::Output` har doim aniq."
  - q: "`let x = c.convert();` (`Celsius` uchun `Convert<f64>` va `Convert<String>` ikkalasi mavjud) nima uchun xato beradi?"
    options:
      - "Chunki `convert` trait metodi private, uni chaqirish uchun `pub fn` yozish kerak"
      - "Chunki `x` `mut` emas, `convert` esa natijani o'zgaruvchiga keyinroq yozadi"
      - "Chunki compiler `Convert<f64>` va `Convert<String>`dan birini tanlay olmaydi"
      - "Chunki bitta tip `Convert`ni ikki marta implement qila olmaydi: bu E0119"
    answer: 2
    explain: "Bitta tip `Convert<T>`ni bir nechta `T` uchun implement qilgan. `let x: f64 = ...` yoki `<Celsius as Convert<String>>::convert(&c)` tanlovni aniqlaydi."
  - q: "`fn parse_all<P: Parser>(p: &P, lines: &[&str]) -> Vec<P::Output>` da `P::Output` nimani bildiradi?"
    options:
      - "`P`ning `Parser` implementatsiyasida berilgan aniq `Output` tipini bildiradi"
      - "`P` nomli struct ichida `Output` deb e'lon qilingan maydonning tipini"
      - "`Parser` trait'ida yozilgan, barcha `P`lar uchun umumiy default tipni"
      - "Funksiyani chaqiruvchi turbofish bilan erkin tanlaydigan ikkinchi generic parametrni"
    answer: 0
    explain: "`P::Output` (to'liq shakli `<P as Parser>::Output`) berilgan `P` uchun trait implementatsiyasida e'lon qilingan tipni bildiradi. `SpeedParser` uchun `u32`, `PointParser` uchun `(f64, f64)`."
  - q: "`trait Sensor { const UNIT: &'static str; }` va `fn show<S: Sensor>(s: &S) -> &'static str`. Funksiya ichida unit'ni qanday olasiz?"
    options:
      - "`s.UNIT`"
      - "`Sensor::UNIT`"
      - "`S::UNIT`"
      - "`UNIT`"
    answer: 2
    explain: "Associated const tipga bog'langan, qiymatga emas: `S::UNIT` yoki `<S as Sensor>::UNIT`. `s.UNIT` kabi nuqta bilan kirib bo'lmaydi. `Sensor::UNIT` esa qaysi tip ekani noma'lum bo'lgani uchun noaniq."
  - q: "`Add<Rhs = Self>` trait'ida `Rhs` generic parametr, `Output` esa associated type. Nima uchun shunday ajratilgan?"
    options:
      - "Tasodifiy tarixiy qaror: `Output` generic bo'lganda ham xulq aynan shunday bo'lardi"
      - "`Output` doim `Self` bo'ladi, associated type esa shu cheklovni yozib qo'yish usuli"
      - "`Rhs` bo'yicha bir nechta `impl` kerak, natija tipi esa har `impl`da bitta, yagona"
      - "Operator trait'larida compiler qaytish tipini faqat associated type orqali ko'ra oladi"
    answer: 2
    explain: "Kiruvchi tip (Rhs) bo'yicha bir nechta implementatsiya kerak bo'lgani uchun u generic. Natija tipi esa implementatsiya tanlangach yagona, shuning uchun associated type. Qoida: 'kirish' tanlov beradi, 'chiqish' implementatsiyadan kelib chiqadi."
task:
  title: "Ikkita parser trait'ini bitta associated type'li Parser'ga birlashtiring"
  prompt: |
    `SpeedParser` va `PointParser` trait'lari bir xil g'oyani ikki marta yozadi (`parse_speed`, `parse_point`), `parse_speeds` va `parse_points` esa konkret tiplarga bog'langan. Yangi parser qo'shilsa, yana trait va funksiya kerak.

    Bitta `Parser` trait'ini yozing: associated type `Output`, associated const `NAME: &'static str`, `parse(&self, raw: &str) -> Option<Self::Output>`. `KmhParser` (`NAME = "tezlik"`, `Output = u32`) va `LatLonParser` (`NAME = "nuqta"`, `Output = (f64, f64)`) uni implement qilsin. `parse_all<P: Parser>(p: &P, lines: &[&str]) -> Vec<P::Output>` umumiy funksiyasi ikkala parser'ni ishlatsin; `label<P: Parser>(_p: &P) -> &'static str` `NAME`ni qaytarsin.
  lang: rust
  starter: |
    trait SpeedParser {
        fn parse_speed(&self, raw: &str) -> Option<u32>;
    }

    trait PointParser {
        fn parse_point(&self, raw: &str) -> Option<(f64, f64)>;
    }

    struct KmhParser;
    struct LatLonParser;

    impl SpeedParser for KmhParser {
        fn parse_speed(&self, raw: &str) -> Option<u32> {
            raw.trim().strip_suffix("km/h")?.trim().parse().ok()
        }
    }

    impl PointParser for LatLonParser {
        fn parse_point(&self, raw: &str) -> Option<(f64, f64)> {
            let (lat, lon) = raw.split_once(',')?;
            Some((lat.trim().parse().ok()?, lon.trim().parse().ok()?))
        }
    }

    fn parse_speeds(p: &KmhParser, lines: &[&str]) -> Vec<u32> {
        lines.iter().filter_map(|l| p.parse_speed(l)).collect()
    }

    fn parse_points(p: &LatLonParser, lines: &[&str]) -> Vec<(f64, f64)> {
        lines.iter().filter_map(|l| p.parse_point(l)).collect()
    }

    fn main() {
        println!("{:?}", parse_speeds(&KmhParser, &["72 km/h", "x"]));
        println!("{:?}", parse_points(&LatLonParser, &["41.3, 69.2", "bad"]));
    }
  solution: |
    trait Parser {
        const NAME: &'static str;
        type Output;

        fn parse(&self, raw: &str) -> Option<Self::Output>;
    }

    struct KmhParser;
    struct LatLonParser;

    impl Parser for KmhParser {
        const NAME: &'static str = "tezlik";
        type Output = u32;

        fn parse(&self, raw: &str) -> Option<u32> {
            raw.trim().strip_suffix("km/h")?.trim().parse().ok()
        }
    }

    impl Parser for LatLonParser {
        const NAME: &'static str = "nuqta";
        type Output = (f64, f64);

        fn parse(&self, raw: &str) -> Option<(f64, f64)> {
            let (lat, lon) = raw.split_once(',')?;
            Some((lat.trim().parse().ok()?, lon.trim().parse().ok()?))
        }
    }

    fn parse_all<P: Parser>(p: &P, lines: &[&str]) -> Vec<P::Output> {
        lines.iter().filter_map(|l| p.parse(l)).collect()
    }

    fn label<P: Parser>(_p: &P) -> &'static str {
        P::NAME
    }

    fn main() {
        println!(
            "{} {:?}",
            label(&KmhParser),
            parse_all(&KmhParser, &["72 km/h", "x"])
        );
        println!(
            "{} {:?}",
            label(&LatLonParser),
            parse_all(&LatLonParser, &["41.3, 69.2", "bad"])
        );
    }
  solutionNotes: |
    - `type Output` har parser uchun bitta: `KmhParser` doim `u32`, `LatLonParser` doim `(f64, f64)` chiqaradi, shuning uchun generic parametr (`Parser<T>`) kerak emas va chaqiruvda tip ko'rsatishga hojat yo'q (E0283 chiqmaydi).
    - `const NAME` tipga bog'langan: `P::NAME` qiymatsiz, faqat tip bo'yicha ishlaydi (shuning uchun `label` argumentni ishlatmaydi va `_p` deb yoziladi).
    - `parse_all` imzosidagi `Vec<P::Output>` har parser uchun to'g'ri tipni beradi: `Vec<u32>` yoki `Vec<(f64, f64)>`.
    - Ikki alohida trait va ikkita deyarli bir xil funksiya o'rniga bitta trait va bitta generic funksiya qoldi: yangi parser faqat `impl Parser`ni talab qiladi.
    - `Output` ni debug qilish kerak bo'lsa, `where P::Output: Debug` bound qo'shiladi (`a_assoc` misoli).
  checklist:
    - "`Parser` trait'i associated type `Output` va associated const `NAME`ni e'lon qiladi"
    - "`KmhParser` va `LatLonParser` trait'ni implement qiladi va eski ikki trait olib tashlangan"
    - "`parse_all<P: Parser>` `Vec<P::Output>` qaytaradi, `label` `P::NAME` qaytaradi"
    - "Kod kompilyatsiya bo'ladi va `tezlik [72]`, `nuqta [(41.3, 69.2)]` chiqaradi"
---

## Muammo

Avvalgi darslarda trait metodlari uchun tiplar oldindan ma'lum edi: `fn read(&self) -> f64`. Lekin ba'zi trait'larda metod imzosida implementatsiyaga bog'liq tip kerak. Misol: `Parser` trait'i matndan qiymat o'qiydi; tezlik parser'i `u32`, GPS parser'i `(f64, f64)` qaytaradi. Iterator trait'i ham shunday: `next` har iterator uchun boshqa tipdagi elementni beradi. Bu tipni trait'ga qanday qo'shamiz?

Birinchi urinish: trait'ni generic qilish, `trait Parser<T>`. Ikkinchi yo'l: trait ichida "to'ldiriladigan o'rin" (placeholder) tipini e'lon qilish, ya'ni associated type. Ikkalasi ham ishlaydi, lekin turli maqsadlar uchun. Noto'g'ri tanlov kodni chaqiruvchi uchun noqulay qiladi (har joyda tip yozish) yoki kerakli moslashuvchanlikni yo'qotadi. Shu darsda ikkalasini va ularning farqini ko'ramiz, yana associated const'larni.

## Asosiy g'oya

### Associated type

Trait ichida `type Output;` e'lon qilinadi. Har bir implementatsiya shu tipni belgilaydi, trait metodlari esa unga `Self::Output` deb murojaat qiladi.

```rust run
use std::fmt::Debug;

trait Parser {
    type Output;

    fn parse(&self, raw: &str) -> Option<Self::Output>;
}

struct SpeedParser;
struct PointParser;

impl Parser for SpeedParser {
    type Output = u32;

    fn parse(&self, raw: &str) -> Option<u32> {
        raw.trim().strip_suffix("km/h")?.trim().parse().ok()
    }
}

impl Parser for PointParser {
    type Output = (f64, f64);

    fn parse(&self, raw: &str) -> Option<(f64, f64)> {
        let (lat, lon) = raw.split_once(',')?;
        Some((lat.trim().parse().ok()?, lon.trim().parse().ok()?))
    }
}

fn parse_all<P>(parser: &P, lines: &[&str]) -> Vec<P::Output>
where
    P: Parser,
    P::Output: Debug,
{
    let mut out = Vec::new();
    for line in lines {
        match parser.parse(line) {
            Some(value) => out.push(value),
            None => println!("o'qib bo'lmadi: {line:?}"),
        }
    }
    out
}

fn main() {
    let speeds = parse_all(&SpeedParser, &["72 km/h", "oops", "110km/h"]);
    println!("{speeds:?}");

    let points = parse_all(&PointParser, &["41.31, 69.28", "39.65,66.96", "41.31"]);
    println!("{points:?}");
}
```

```text
o'qib bo'lmadi: "oops"
[72, 110]
o'qib bo'lmadi: "41.31"
[(41.31, 69.28), (39.65, 66.96)]
```

Kodni o'qing. `trait Parser { type Output; ... }`: "Parser bo'lgan har bir tip bitta `Output` tipini tanlaydi". `impl Parser for SpeedParser { type Output = u32; }` va `PointParser` uchun `(f64, f64)`. `parse_all<P>` umumiy funksiyasi ichida `P::Output` (to'liq shakli `<P as Parser>::Output`) berilgan `P` uchun tanlangan tipni bildiradi: `SpeedParser` bilan `Vec<u32>`, `PointParser` bilan `Vec<(f64, f64)>`. `where P::Output: Debug` bound'i associated type'ga ham cheklov qo'yish mumkinligini ko'rsatadi (25-dars). Chaqiruvda tip yozilmagan: `parse_all(&SpeedParser, ...)`, chunki `SpeedParser` bo'yicha `Output` allaqachon aniq.

Reference'ga ko'ra associated type'ni trait implementatsiyasida e'lon qilasiz, trait'ning o'zida default qiymat berib bo'lmaydi va u inherent `impl` ichida mavjud emas (faqat trait'ga tegishli).

### Iterator: eng mashhur misol

Standart kutubxonadagi `Iterator` trait'i aynan shunday yozilgan: `trait Iterator { type Item; fn next(&mut self) -> Option<Self::Item>; ... }`. O'z iteratoringizni yozish uchun `Item`ni va `next`ni berasiz, qolgan yuzlab metodlar (`map`, `filter`, `sum`, `enumerate`) bepul keladi (42-44-darslarda mexanikasini ko'ramiz):

```rust run
use std::fmt::Display;

struct Countdown {
    left: u32,
}

impl Iterator for Countdown {
    type Item = u32;

    fn next(&mut self) -> Option<u32> {
        if self.left == 0 {
            None
        } else {
            self.left -= 1;
            Some(self.left + 1)
        }
    }
}

fn total<I: Iterator<Item = u32>>(it: I) -> u32 {
    let mut sum = 0;
    for x in it {
        sum += x;
    }
    sum
}

fn join<I>(it: I) -> String
where
    I: Iterator,
    I::Item: Display,
{
    let mut out = String::new();
    for (i, x) in it.enumerate() {
        if i > 0 {
            out.push_str(", ");
        }
        out.push_str(&x.to_string());
    }
    out
}

fn main() {
    println!("{}", total(Countdown { left: 4 }));
    println!("{}", join(Countdown { left: 3 }));
    println!("{}", join(["Toshkent", "Samarqand"].into_iter()));
    println!("{}", total(vec![10u32, 20, 30].into_iter()));
}
```

```text
10
3, 2, 1
Toshkent, Samarqand
60
```

`Iterator<Item = u32>` sintaksisi associated type'ni bound ichida belgilaydi: "elementlari `u32` bo'lgan har qanday iterator". `total` shuning uchun `Countdown` ham, `Vec<u32>::into_iter()` ham qabul qiladi. `join` esa `I::Item: Display` bound'i bilan elementi qanday tip bo'lishidan qat'i nazar, chop etiladigan har qanday iterator uchun ishlaydi (`u32` va `&str` ham). `where I::Item: Display` "associated type'ning o'zi trait'ni implement qiladi" deydi.

## Chuqurroq: associated type va generic parametr

### Generic trait: ko'p implementatsiya

Endi `Convert<T>` trait'ini ko'ring. Bitta `Celsius` tipi bir vaqtda `Convert<f64>` (Fahrenheit) va `Convert<String>` (matn) ni implement qila oladi:

```rust run
struct Celsius(f64);

trait Convert<T> {
    fn convert(&self) -> T;
}

impl Convert<f64> for Celsius {
    fn convert(&self) -> f64 {
        self.0 * 9.0 / 5.0 + 32.0
    }
}

impl Convert<String> for Celsius {
    fn convert(&self) -> String {
        format!("{:.1} C", self.0)
    }
}

fn main() {
    let c = Celsius(36.6);
    let f: f64 = c.convert();
    let text: String = c.convert();
    println!("{f:.1} {text}");
    println!("{}", <Celsius as Convert<String>>::convert(&c));
}
```

```text
97.9 36.6 C
36.6 C
```

Bu ish beradi, lekin har chaqiruvda tanlov kerak: chap tomon tipi (`let f: f64 = ...`) yoki fully qualified sintaksis (`<Celsius as Convert<String>>::convert(&c)`, 24-dars). Tanlov bo'lmasa:

```rust
struct Celsius(f64);

trait Convert<T> {
    fn convert(&self) -> T;
}

impl Convert<f64> for Celsius {
    fn convert(&self) -> f64 {
        self.0 * 9.0 / 5.0 + 32.0
    }
}

impl Convert<String> for Celsius {
    fn convert(&self) -> String {
        format!("{:.1} C", self.0)
    }
}

fn main() {
    let c = Celsius(36.6);
    let x = c.convert();
    println!("{}", c.0);
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0283]: type annotations needed
  --> src/main.rs:21:9
   |
21 |     let x = c.convert();
   |         ^     ------- type must be known at this point
   |
note: multiple `impl`s satisfying `Celsius: Convert<_>` found
  --> src/main.rs:7:1
   |
 7 | impl Convert<f64> for Celsius {
   | ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
...
13 | impl Convert<String> for Celsius {
   | ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
help: consider giving `x` an explicit type
   |
21 |     let x: /* Type */ = c.convert();
   |          ++++++++++++
```

`E0283`: "multiple `impl`s satisfying `Celsius: Convert<_>` found", ya'ni compiler ikkita variantni topdi va `_` joyiga qaysisini qo'yishni bilmaydi. Mana generic parametrning narxi va foydasi: moslashuvchan (bir tip ko'p konversiya), lekin chaqiruvchi tanlaydi.

### Associated type: bitta implementatsiya

Associated type teskari kelishuv: bitta tip uchun faqat bitta implementatsiya, shuning uchun `Output` har doim aniq va chaqiruvchi hech narsa tanlamaydi. Ikkinchi `impl Parser for FlexParser`ni yozishga urinish:

```rust
trait Parser {
    type Output;
    fn parse(&self, raw: &str) -> Option<Self::Output>;
}

struct FlexParser;

impl Parser for FlexParser {
    type Output = u32;
    fn parse(&self, raw: &str) -> Option<u32> {
        raw.parse().ok()
    }
}

impl Parser for FlexParser {
    type Output = f64;
    fn parse(&self, raw: &str) -> Option<f64> {
        raw.parse().ok()
    }
}

fn main() {
    println!("{:?}", FlexParser.parse("5"));
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0119]: conflicting implementations of trait `Parser` for type `FlexParser`
  --> src/main.rs:15:1
   |
 8 | impl Parser for FlexParser {
   | -------------------------- first implementation here
...
15 | impl Parser for FlexParser {
   | ^^^^^^^^^^^^^^^^^^^^^^^^^^ conflicting implementation for `FlexParser`
```

`E0119`: bitta tip bitta trait'ni faqat bir marta implement qiladi. Associated type shu qoidaga tayanadi: `FlexParser` bo'yicha `Output` bir qiymatli bo'lishi shart. Tanlov qoidasi: **agar bitta tip uchun bir nechta variant mantiqiy bo'lsa va chaqiruvchi tanlashi kerak bo'lsa, generic parametr. Agar tip implementatsiyadan yagona aniqlansa, associated type.** `Iterator` uchun: bitta iterator bitta tur element beradi, `Item` associated type. `From<T>` uchun: bitta tip ko'p tipdan konvertatsiya qilinishi mumkin (27-dars), `T` generic parametr.

### Operator: ikkalasi birga

`std::ops::Add<Rhs = Self>` ikkala mexanizmni birlashtiradi. `Rhs` generic parametr (default qiymat `Self`), `Output` esa associated type:

```rust run
use std::ops::Add;

#[derive(Debug, Clone, Copy, PartialEq)]
struct Distance(f64);

impl Add<Distance> for Distance {
    type Output = Distance;

    fn add(self, other: Distance) -> Distance {
        Distance(self.0 + other.0)
    }
}

impl Add<f64> for Distance {
    type Output = Distance;

    fn add(self, km: f64) -> Distance {
        Distance(self.0 + km)
    }
}

fn main() {
    let a = Distance(12.5);
    let b = Distance(7.5);
    println!("{:?}", a + b);
    println!("{:?}", a + 2.0);
    println!("{:?}", a + b + 1.0);
}
```

```text
Distance(20.0)
Distance(14.5)
Distance(21.0)
```

`Distance + Distance` va `Distance + f64` ikkita alohida `impl`: o'ng operand tipi (Rhs) bo'yicha tanlanadi. Natija tipi (`Output`) tanlangan implementatsiya bilan belgilangan va bu yerda ikkala holatda `Distance`. Qoida: "kirish" tiplari tanlov beradi (generic parametr), "chiqish" implementatsiyadan kelib chiqadi (associated type). Operator overloading Rust'da shu tarzda trait implementatsiyasi: `a + b` aslida `Add::add(a, b)`. Qiymat `self` bilan olinadi (21-dars), shuning uchun `Distance` `Copy` bo'lgani qulay: `a + b`dan keyin `a` ishlatilishda davom etadi.

### Associated const

Trait konstanta ham e'lon qila oladi. Konstanta qiymatga emas, tipga bog'langan: `S::UNIT`, nuqta bilan emas. Default qiymat berish mumkin, implementatsiya uni o'zgartiradi:

```rust run
trait Sensor {
    const UNIT: &'static str;
    const MAX: f64 = 100.0;

    fn read(&self) -> f64;

    fn describe(&self) -> String {
        format!("{:.1} {} (maks {})", self.read(), Self::UNIT, Self::MAX)
    }
}

struct Fuel(f64);
struct Engine(f64);

impl Sensor for Fuel {
    const UNIT: &'static str = "l";
    const MAX: f64 = 80.0;

    fn read(&self) -> f64 {
        self.0
    }
}

impl Sensor for Engine {
    const UNIT: &'static str = "C";

    fn read(&self) -> f64 {
        self.0
    }
}

fn is_full<S: Sensor>(s: &S) -> bool {
    s.read() >= S::MAX
}

struct Tank;

impl Tank {
    const CAPACITY_L: f64 = 60.0;
}

fn main() {
    println!("{}", Fuel(41.25).describe());
    println!("{}", Engine(88.5).describe());
    println!("{} {}", is_full(&Fuel(80.0)), is_full(&Engine(88.5)));
    println!("{} {}", Fuel::UNIT, <Engine as Sensor>::UNIT);
    println!("{}", Tank::CAPACITY_L);
}
```

```text
41.2 l (maks 80)
88.5 C (maks 100)
true false
l C
60
```

`Fuel` ikkala konstantani, `Engine` faqat `UNIT`ni belgilagan (`MAX` default 100.0). `describe` default metodi `Self::UNIT` va `Self::MAX` bilan ishlaydi, generic `is_full<S: Sensor>` esa `S::MAX`ni oladi: konstanta compile vaqtida ma'lum, runtime xarajati yo'q. `Tank::CAPACITY_L` esa trait'siz, oddiy inherent associated const (21-dars): har tipning o'z konstantasi.

### Ikki trait'ni bog'lash va nomlarni ajratish

Associated type bound'larda faqat "tip shu bo'lsin" deb aytib qolmaydi, ikki trait'ni bir-biriga ham bog'laydi. Quyida `Source` qiymat chiqaradi, `Sink` qiymat qabul qiladi, `pump` esa ularni ulaydi. Muhim joyi `K: Sink<Value = S::Value>` sharti: qabul qiluvchining tipi manbaning tipiga teng bo'lishi shart, aks holda compiler funksiyani chaqirishga ruxsat bermaydi:

```rust run
trait Source {
    type Value;
    fn next_value(&mut self) -> Option<Self::Value>;
}

trait Sink {
    type Value;
    fn accept(&mut self, value: Self::Value);
}

struct Countdown(u32);

impl Source for Countdown {
    type Value = u32;

    fn next_value(&mut self) -> Option<u32> {
        if self.0 == 0 {
            None
        } else {
            self.0 -= 1;
            Some(self.0)
        }
    }
}

struct Total(u32);

impl Sink for Total {
    type Value = u32;

    fn accept(&mut self, value: u32) {
        self.0 += value;
    }
}

fn pump<S, K>(source: &mut S, sink: &mut K)
where
    S: Source,
    K: Sink<Value = S::Value>,
{
    while let Some(value) = source.next_value() {
        sink.accept(value);
    }
}

fn main() {
    let mut source = Countdown(5);
    let mut sink = Total(0);
    pump(&mut source, &mut sink);
    println!("{}", sink.0);
}
```

```text
10
```

Bu yerda `S::Value` noaniqlik tug'dirmaydi, chunki `S` faqat `Source` bilan cheklangan. Muammo bitta tip ikkala trait'ni ham implement qilishi kerak bo'lganda chiqadi: ikkala trait'da `Value` nomi bor va `T::Value` qaysi biri ekanini compiler bilmaydi:

```rust
trait Source {
    type Value;
    fn next_value(&mut self) -> Option<Self::Value>;
}

trait Sink {
    type Value;
    fn accept(&mut self, value: Self::Value);
}

fn relay<T: Source + Sink>(item: &mut T) {
    if let Some(value) = item.next_value() {
        let copy: T::Value = value;
        item.accept(copy);
    }
}
```

```text
error[E0221]: ambiguous associated type `Value` in bounds of `T`
  --> src/main.rs:13:19
   |
 2 |     type Value;
   |     ---------- ambiguous `Value` from `Source`
...
 7 |     type Value;
   |     ---------- ambiguous `Value` from `Sink`
...
13 |         let copy: T::Value = value;
   |                   ^^^^^^^^ ambiguous associated type `Value`
   |
help: use fully-qualified syntax to disambiguate
   |
13 -         let copy: T::Value = value;
13 +         let copy: <T as Source>::Value = value;
   |
```

Xabar yechimni o'zi aytadi: to'liq yo'l `<T as Source>::Value` (yoki `<T as Sink>::Value`). Bu yozuv "T tipining `Source` trait'idagi `Value`i" degani. Ikkala trait'ning tiplari bir xil bo'lishini talab qilish uchun `where T: Source + Sink<Value = <T as Source>::Value>` yoziladi, shunda ikkala yo'l ham bitta tipni beradi. Amalda qoida oddiy: bir tipga bir nechta trait bog'lansa, associated type'larning nomlari to'qnashmasligini o'ylang, yoki nomni ma'noli qiling (`Input`, `Output`), `Value` kabi umumiy nomdan qoching. Standart kutubxonada ham shunday: `Add::Output`, `Iterator::Item`, `Deref::Target` nomlari bir-biridan farq qiladi, shuning uchun bitta tip ularni birga implement qilsa ham `T::Output` kabi yozuv noaniq bo'lmaydi.

### Cheklovlar: dyn va GAT

Associated const'li yoki generic associated type'li trait'dan trait object (`dyn Sensor`) yasab bo'lmaydi: Reference'dagi dyn compatibility qoidalari buni ochiq taqiqlaydi (29-dars). Associated type'li trait'da esa `dyn Iterator<Item = u32>` yozilganda associated type belgilanishi shart. Generic associated type (GAT, Rust 1.65 dan) associated type'ning o'zi generic bo'lishiga ruxsat beradi: `type Item<'a> where Self: 'a;`. U lending iterator kabi ilg'or naqshlar uchun kerak; kundalik kodda uchramaydi va bu kursda batafsil emas.

## Misol: parser'lar oilasi

Real servis kiruvchi telemetriya satrlarini turlicha o'qiydi: harorat (`"88.5 C"`), eshik holati (`"open"`). Har biri o'z natija tipiga ega, lekin hisobot mantiqi (nechta satr o'qildi, nechtasi xato) bir xil. `Output` associated type va `NAME` associated const bilan hisobot funksiyasi bir marta yoziladi:

```rust run
trait Parser {
    type Output;
    const NAME: &'static str;
    fn parse(&self, raw: &str) -> Option<Self::Output>;
}

struct TempParser;
struct DoorParser;

impl Parser for TempParser {
    type Output = f64;
    const NAME: &'static str = "harorat";
    fn parse(&self, raw: &str) -> Option<f64> {
        raw.trim().strip_suffix('C')?.trim().parse().ok()
    }
}

impl Parser for DoorParser {
    type Output = bool;
    const NAME: &'static str = "eshik";
    fn parse(&self, raw: &str) -> Option<bool> {
        match raw.trim() {
            "open" => Some(true),
            "closed" => Some(false),
            _ => None,
        }
    }
}

fn report<P: Parser>(parser: &P, lines: &[&str]) -> (Vec<P::Output>, usize) {
    let mut good = Vec::new();
    let mut bad = 0;
    for line in lines {
        match parser.parse(line) {
            Some(v) => good.push(v),
            None => bad += 1,
        }
    }
    println!("{}: {} ta o'qildi, {} ta xato", P::NAME, good.len(), bad);
    (good, bad)
}

fn main() {
    let (temps, _) = report(&TempParser, &["88.5 C", "91 C", "???"]);
    let (doors, _) = report(&DoorParser, &["open", "closed", "closed", "ajar"]);
    let hottest = temps.iter().copied().fold(f64::MIN, f64::max);
    let opened = doors.iter().filter(|d| **d).count();
    println!("eng issiq: {hottest}, ochiq: {opened}");
}
```

```text
harorat: 2 ta o'qildi, 1 ta xato
eshik: 3 ta o'qildi, 1 ta xato
eng issiq: 91, ochiq: 1
```

`report` ichida `P::Output` ikki xil bo'ladi: `TempParser` bilan `f64`, `DoorParser` bilan `bool`. Shuning uchun `main`da `temps.iter().copied().fold(f64::MIN, f64::max)` `f64` ustida, `doors.iter().filter(|d| **d)` `bool` ustida ishlaydi va hech qayerda tip ko'rsatilmagan: compiler `report(&TempParser, ..)` natijasi `Vec<f64>` ekanini `impl`dan biladi. `P::NAME` esa tipga bog'langan konstanta: qiymat yaratish shart emas, `report` faqat tipni biladi. Yangi parser qo'shish (masalan, tezlik) faqat yangi `impl Parser for ...` talab qiladi, `report` o'zgarmaydi.

Quyidagi topshiriqdagi eski kod (`SpeedParser` va `PointParser` alohida trait'lar, `parse_speed` va `parse_point`) shu g'oyani buzadi: umumiy tuzilma ikki joyda takrorlanadi va umumiy funksiya yozib bo'lmaydi, chunki trait'lar bir-biriga bog'liq emas. Associated type bu muammoni hal qiladi.

## Qachon qo'llamaslik kerak

Associated type'ni har safar generic parametrga alternativ deb o'ylamang. Bitta tip bir nechta konversiya yoki bir nechta o'zaro ta'sir turini implement qilishi kerak bo'lsa (`From<A>`, `From<B>`, `PartialEq<Other>`), generic parametr to'g'ri. Associated type tanlasangiz, keyin ikkinchi variantni qo'shish mumkin emas va bu o'zgarish API'ni buzadi (37-dars).

Associated type bound'lari tez murakkablashadi: `where I: Iterator, I::Item: Display, <I::Item as Deref>::Target: Debug` kabi imzolarni o'qish og'ir. Bunday joyda yordamchi trait yoki konkret tip soddaroq. Associated const'ni runtime'da o'zgaradigan qiymat uchun ishlatmang: u har tip uchun compile vaqtida belgilanadi. Va nihoyat, trait object kerak bo'lsa (29-dars), associated const'dan qoching (u trait'ni dyn-incompatible qiladi), generic metodlarni esa `where Self: Sized` bilan trait object'dan chiqarib qo'ying.

## Boshqa tillar bilan: TypeScript, Go, C++

TypeScript'da `interface Parser<Out> { parse(s: string): Out | undefined }` faqat generic parametr bilan yoziladi: associated type tushunchasi yo'q, shuning uchun `Iterator<T>` doim `T` ko'rsatilgan holda ishlatiladi. Go'da generic interface 1.18 dan (`type Parser[T any] interface`), associated type yo'q: qaytariladigan tip metodning o'zida yoki interface parametrida. C++'da associated type'ga eng yaqini `typename T::value_type` va `using iterator = ...` (nested typedef): u shablonda `typename` bilan ishlatiladi, Rust'da esa bu trait'ning rasmiy qismi va bound bilan tekshiriladi. Rust'ning ajralib turadigan joyi: "bu trait'ning kiruvchi tiplari" va "implementatsiyaga bog'liq tiplar" tilda ajratilgan, bu `Iterator<Item = u32>` kabi yozuvni aniq va qisqa qiladi.

## Xulosa

- Associated type (`type Output;`) trait ichida implementatsiya tanlaydigan tipni bildiradi; ishlatish: `Self::Output`, generic kodda `P::Output`.
- Associated type bilan bitta tip trait'ni faqat bir marta implement qiladi (ikkinchisi E0119): tip yagona aniqlanadi va chaqiruvchi tanlamaydi.
- Generic trait parametri (`Convert<T>`) bitta tip uchun bir nechta implementatsiyaga ruxsat beradi, lekin tanlov noaniq bo'lsa E0283 chiqadi.
- Tanlov: chaqiruvchi tanlaydigan "kirish" tiplari generic parametr, implementatsiyadan kelib chiqadigan "chiqish" tiplari associated type. `Add<Rhs>` va `Output` shu qoidaning misoli.
- Bound'larda associated type belgilanadi (`Iterator<Item = u32>`) yoki cheklanadi (`I::Item: Display`).
- Associated const tipga bog'langan (`S::UNIT`), default qiymatga ega bo'lishi mumkin; u trait'ni dyn-incompatible qiladi (29-dars).
