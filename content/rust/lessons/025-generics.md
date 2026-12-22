---
n: 25
slug: generics
title: "Generics, trait bound va where"
summary: "Generic funksiya va struct, nima uchun T ustida amal bajarish uchun trait bound kerak (E0369), call site'dagi E0277, bir nechta bound, where bloki, impl Trait parametri, shartli impl bloklari, const generics va monomorphization g'oyasi."
duration: 45
sources:
  - id: rust-book
    note: "10-bob: 10.1 Generic Data Types va 10.2 Traits (trait bound sintaksisi, impl Trait, where bloki, shartli metod implementatsiyasi)"
  - id: rust-ref
    note: "Items bo'limidagi Generic parameters va Trait and lifetime bounds sahifalari; Const generics qoidalari"
  - id: rust-by-example
    note: "Generics bo'limi: generic funksiya, struct, impl, trait va bounds, where"
quiz:
  - q: "`fn largest<T>(items: &[T]) -> Option<&T>` ichida `if item > best` yozilgan. Nima uchun kompilyatsiya bo'lmaydi?"
    options:
      - "Chunki `T` reference emas, `>` operatori esa faqat `&T` qiymatlarda ishlaydi"
      - "Chunki `Option<&T>` qaytarib bo'lmaydi: reference'ni `Option` ichiga solish mumkin emas"
      - "Chunki `T` cheklanmagan: `>` uchun `T: PartialOrd` bound kerak (E0369)"
      - "Chunki `items` slice, slice elementlarini esa sikl ichida o'zaro taqqoslab bo'lmaydi"
    answer: 2
    explain: "Generic kod `T` haqida faqat bound'larda aytilgan narsani biladi. Bound yo'q bo'lsa, `T` ustida hech qanday operator yoki metod yo'q. Compiler yechimni ham aytadi: `T: PartialOrd`."
  - q: "`largest(&points)` chaqirildi, `Point` esa `PartialOrd`ni implement qilmaydi. Xato qayerda va qaysi turda chiqadi?"
    options:
      - "`largest` tanasidagi `>` qatorida E0369: `Point`ni taqqoslab bo'lmaydi"
      - "Chaqiruv joyida E0277: `Point` uchun `PartialOrd` bound'i bajarilmagan"
      - "Runtime'da panic: `>` chaqirilganda `Point` uchun implementatsiya topilmaydi"
      - "Xato yo'q: `Point` struct bo'lgani uchun maydonlari bo'yicha avtomatik taqqoslanadi"
    answer: 1
    explain: "Bound funksiya imzosining qismi. Chaqiruvchi uni bajarmasa, xato chaqiruv joyida chiqadi va qaysi bound talab qilinganini ko'rsatadi. Funksiya tanasi bu holatda tekshirilmaydi: u allaqachon `T: PartialOrd` deb yozilgan."
  - q: "`impl Reading<f64> { fn is_hot(&self) -> bool { .. } }` yozilgan. `Reading<&str>` qiymatida `is_hot()` chaqirilsa nima bo'ladi?"
    options:
      - "Ishlaydi, chunki metod `Reading`ga tegishli va `T`ga bog'liq emas"
      - "Kompilyatsiya xatosi: `is_hot` faqat `Reading<f64>` instansiyasida bor"
      - "Runtime'da panic: `is_hot` `&str` qiymatni son bilan solishtira olmaydi"
      - "`&str` `f64`ga avtomatik parse qilinadi va metod natija qaytaradi"
    answer: 1
    explain: "Aniq tipga yozilgan impl bloki (`impl Reading<f64>`) faqat shu instansiya uchun metod qo'shadi. Umumiy `impl<T> Reading<T>` metodlari esa hamma `T` uchun mavjud."
  - q: "Quyidagilardan qaysi biri `fn log_pair<A: Display, B: Debug + Clone>(a: &A, b: &B)` bilan bir xil ma'noda?"
    options:
      - "`fn log_pair<A, B>(a: &A, b: &B) where A: Display, B: Debug + Clone`"
      - "`fn log_pair(a: &impl Display, b: &impl Debug)`, chunki `Clone` shart emas"
      - "`fn log_pair<A, B>(a: A, b: B) where A: Display`"
      - "`fn log_pair(a: &dyn Display, b: &dyn Debug)`"
    answer: 0
    explain: "`where` bloki bound'larni imzodan ajratadi, ma'no o'zgarmaydi. `impl Trait` parametrida nomlangan tip yo'q va `Clone` bound'i tushib qolgan; `dyn` esa boshqa mexanizm (dynamic dispatch, 29-dars)."
  - q: "`largest::<f64>` va `largest::<u32>` chaqiruvlari bir dasturda bor. Monomorphization natijasida nima ro'y beradi?"
    options:
      - "Har tip uchun alohida funksiya nusxasi yaratiladi, runtime'da tip tekshirilmaydi"
      - "Bitta umumiy nusxa qoladi, qaysi tip kelgani esa runtime'da har chaqiruvda tekshiriladi"
      - "Nusxa birinchi uchragan tipga qotadi, ikkinchi tipli chaqiruv shu nusxaga `as` bilan o'tadi"
      - "Alohida nusxalar faqat debug'da yaratiladi, release'da ular runtime tip tekshiruviga almashadi"
    answer: 0
    explain: "Rust generics'i compile vaqtida har instansiya uchun alohida kod yaratadi. Natija: runtime narxi nol (tip bo'yicha tarmoqlanish yo'q), lekin binary hajmi va kompilyatsiya vaqti o'sishi mumkin (30-dars)."
  - q: "`struct Window<const N: usize> { values: [f64; N] }` da `Window<3>` va `Window<5>` haqida to'g'ri gap qaysi?"
    options:
      - "Ikkalasi bir xil tip: `N` faqat massivning boshlang'ich o'lchami"
      - "Sintaksis mavjud emas: generic parametr faqat tip bo'lishi mumkin"
      - "`N` runtime'da aniqlanadi, shuning uchun tiplar farqi tekshirilmaydi"
      - "Ular turli tiplar: uzunlik tip tarkibiga kiradi va compile'da tekshiriladi"
    answer: 3
    explain: "Const generics (Rust 1.51 dan) qiymatni tip parametri qiladi. `Window<3>` va `Window<5>` bir-biriga tayinlanmaydi, uzunlik mos kelmasligi compile xatosi bo'ladi."
task:
  title: "Takroriy max funksiyalarini bitta generic funksiyaga birlashtiring"
  prompt: |
    `max_u32` va `max_f64` aynan bir xil mantiqni ikki tip uchun takrorlaydi. Navbatdagi tip (`i64`, `u8`) uchun yana funksiya yozishga to'g'ri kelmoqda.

    Ikkalasini bitta `largest<T>` generic funksiyasi bilan almashtiring (to'g'ri bound'larni o'zingiz tanlang) va unga tegishli `MinMax<T>` generic struct'ini qo'shing: `min` va `max` maydonlari bor, `MinMax::new(items: &[T]) -> Option<MinMax<T>>` bo'sh slice uchun `None` qaytaradi. Struct `Debug` va `PartialEq`ni derive qilsin. `main` ikkala tip bilan ishlaganini ko'rsatsin.
  lang: rust
  starter: |
    fn max_u32(items: &[u32]) -> Option<u32> {
        let mut best = *items.first()?;
        for &item in items {
            if item > best {
                best = item;
            }
        }
        Some(best)
    }

    fn max_f64(items: &[f64]) -> Option<f64> {
        let mut best = *items.first()?;
        for &item in items {
            if item > best {
                best = item;
            }
        }
        Some(best)
    }

    fn main() {
        println!("{:?}", max_u32(&[72, 110, 95]));
        println!("{:?}", max_f64(&[41.5, 38.0, 44.25]));
    }
  solution: |
    fn largest<T: PartialOrd + Copy>(items: &[T]) -> Option<T> {
        let mut best = *items.first()?;
        for &item in items {
            if item > best {
                best = item;
            }
        }
        Some(best)
    }

    #[derive(Debug, PartialEq)]
    struct MinMax<T> {
        min: T,
        max: T,
    }

    impl<T: PartialOrd + Copy> MinMax<T> {
        fn new(items: &[T]) -> Option<MinMax<T>> {
            let mut min = *items.first()?;
            let mut max = min;
            for &item in items {
                if item < min {
                    min = item;
                }
                if item > max {
                    max = item;
                }
            }
            Some(MinMax { min, max })
        }
    }

    fn main() {
        println!("{:?}", largest(&[72u32, 110, 95]));
        println!("{:?}", largest(&[41.5, 38.0, 44.25]));
        println!("{:?}", MinMax::new(&[41.5, 38.0, 44.25]));
        println!("{:?}", MinMax::<u32>::new(&[]));
    }
  solutionNotes: |
    - `T: PartialOrd + Copy` bound'larining ikkalasi ham kerak: `PartialOrd` `>` va `<` uchun, `Copy` esa `*items.first()?` va `for &item` kabi qiymatni slice'dan ko'chirib olish uchun (`f64` Copy, `String` esa emas).
    - `PartialOrd` va `Ord` farqi: `f64` faqat `PartialOrd` (NaN taqqoslanmaydi), shuning uchun `Ord` bound'i `f64`ni chiqarib tashlardi (26-dars).
    - `impl<T: PartialOrd + Copy> MinMax<T>` - bound struct ta'rifida emas, impl blokida: struct o'zi har qanday `T`ni saqlay oladi, faqat `new` metodi bound talab qiladi.
    - `MinMax::<u32>::new(&[])` ("turbofish") bo'sh slice holatida `T`ni ko'rsatadi, chunki bo'sh massivdan tip aniqlanmaydi.
    - Har bir instansiya (`largest::<u32>`, `largest::<f64>`) uchun compiler alohida kod yaratadi, shuning uchun runtime narxi qo'lda yozilgan ikki funksiyanikidek.
  checklist:
    - "`max_u32` va `max_f64` yo'q, o'rniga bitta `largest<T>` bor"
    - "`largest`ning bound'lari `PartialOrd` va `Copy` (sabablarini tushuntira olasiz)"
    - "`MinMax<T>` generic struct va `new` metodi bo'sh slice uchun `None` qaytaradi"
    - "`MinMax` `Debug` va `PartialEq`ni derive qiladi"
    - "`main` kamida `u32` va `f64` bilan ishlaydi va kod kompilyatsiya bo'ladi"
---

## Muammo

Avvalgi darslarda `fn max_u32(items: &[u32])` va `fn max_f64(items: &[f64])` kabi funksiyalar zarur bo'lgan joylar uchradi: mantiq bir xil, faqat tip boshqa. Telemetriyada bu doim bo'ladi: maksimal tezlik (`u32`), eng yuqori harorat (`f64`), eng oxirgi vaqt (`u64`), eng uzun so'z. Kodni nusxalash xatolarning ko'payishiga olib keladi: bir joyda xato tuzatildi, boshqasida unutildi. Bu muammoni hal qilishning ikki an'anaviy yo'li bor. Birinchisi, dinamik tillardagi kabi tipni e'tiborsiz qoldirish (TypeScript'da `any`, Python'da duck typing): xavfsizlik yo'qoladi. Ikkinchisi, C'dagi kabi `void*` va makroslar: yana xavfsizlik yo'qoladi.

Generics uchinchi yo'l: mantiqni tip parametri `T` bilan bir marta yozasiz, compiler esa har tip uchun u to'g'ri ishlashini kompilyatsiya vaqtida tekshiradi. Rust'da bunda ikki g'oya birga ishlaydi: generic parametr (`T`) va trait bound ("`T` nima qila olishi kerak"). Bound bo'lmasa `T` ustida hech narsa qilib bo'lmaydi, bu esa xatolarni ushlashning asosiy mexanizmi.

## Asosiy g'oya

### Generic funksiya va bound

Avval bound'siz urinishni ko'ramiz:

```rust
fn largest<T>(items: &[T]) -> Option<&T> {
    let mut best = items.first()?;
    for item in items {
        if item > best {
            best = item;
        }
    }
    Some(best)
}

fn main() {
    println!("{:?}", largest(&[3, 9, 4]));
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0369]: binary operation `>` cannot be applied to type `&T`
 --> src/main.rs:4:17
  |
4 |         if item > best {
  |            ---- ^ ---- &T
  |            |
  |            &T
  |
help: consider restricting type parameter `T` with trait `PartialOrd`
  |
1 | fn largest<T: std::cmp::PartialOrd>(items: &[T]) -> Option<&T> {
  |             ++++++++++++++++++++++
```

`E0369`: `>` operatori `&T` uchun qo'llanmaydi. Gap shundaki, generic funksiya tanasi bir marta tekshiriladi va `T` hamma tip bo'lishi mumkin: raqam, `String`, `Vec`, sizning struct'ingiz. Ularning hammasida `>` mavjud emas, shuning uchun compiler tanani `T` haqida faqat e'lon qilinganini bilgan holda tekshiradi. C++ shablonlari bilan farq shu yerda: C++'da shablon tanasi har instansiyada alohida tekshiriladi va xato chaqiruv joyidan uzoq, murakkab xabar bilan chiqadi. Rust tanani bir marta, bound'lar bo'yicha tekshiradi. `help` yechimni ko'rsatadi: `T: PartialOrd`. `items.first()?` qatori: `first()` bo'sh slice uchun `None` qaytaradi va `?` shunda funksiyadan darhol `None` qaytaradi (32-darsda batafsil); bo'sh bo'lmasa `Some(x)` ichidan `x` olinadi. To'g'ri variant:

```rust run
fn largest<T: PartialOrd + Copy>(items: &[T]) -> Option<T> {
    let mut best = *items.first()?;
    for &item in items {
        if item > best {
            best = item;
        }
    }
    Some(best)
}

fn main() {
    let fuel = [41.5, 38.0, 44.25];
    let speeds = [72u32, 110, 95];
    let empty: [f64; 0] = [];

    println!("{:?}", largest(&fuel));
    println!("{:?}", largest(&speeds));
    println!("{:?}", largest(&empty));
    println!("{:?}", largest(&["alfa", "gamma", "beta"]));
}
```

```text
Some(44.25)
Some(110)
None
Some("gamma")
```

`T: PartialOrd + Copy` ikkita bound'ni qo'shadi (`+` bilan): `PartialOrd` taqqoslash uchun, `Copy` esa qiymatni slice'dan nusxalab olish uchun (10-11-darslardagi move va Copy qoidalari bu yerda ham amal qiladi: Copy bo'lmagan tipni `*items.first()?` bilan slice'dan ko'chirib bo'lmaydi). Bitta funksiya `f64`, `u32` va `&str` bilan ishlaydi. `largest(&empty)` esa `None` qaytaradi: bo'sh massivda tip `f64` ekani `[f64; 0]` annotatsiyasidan ma'lum.

### Bound bajarilmasa: xato chaqiruv joyida

Bound funksiya imzosining bir qismi. Uni bajarmaydigan tipni bersangiz, xato funksiya ichida emas, sizning chaqiruvingizda chiqadi:

```rust
fn largest<T: PartialOrd + Copy>(items: &[T]) -> Option<T> {
    let mut best = *items.first()?;
    for &item in items {
        if item > best {
            best = item;
        }
    }
    Some(best)
}

#[derive(Clone, Copy)]
struct Point {
    lat: f64,
    lon: f64,
}

fn main() {
    let points = [
        Point {
            lat: 41.3,
            lon: 69.2,
        },
        Point {
            lat: 39.7,
            lon: 66.9,
        },
    ];
    let best = largest(&points);
    println!("{}", best.is_some());
    println!("{}", points[0].lat + points[0].lon);
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0277]: can't compare `Point` with `Point`
  --> src/main.rs:28:24
   |
28 |     let best = largest(&points);
   |                ------- ^^^^^^^ no implementation for `Point < Point` and `Point > Point`
   |                |
   |                required by a bound introduced by this call
   |
   = help: the trait `PartialOrd` is not implemented for `Point`
note: required by a bound in `largest`
  --> src/main.rs:1:15
   |
 1 | fn largest<T: PartialOrd + Copy>(items: &[T]) -> Option<T> {
   |               ^^^^^^^^^^ required by this bound in `largest`
help: consider annotating `Point` with `#[derive(PartialOrd)]`
   |
12 + #[derive(PartialOrd)]
13 | struct Point {
   |
```

`E0277`: `Point` `PartialOrd`ni implement qilmagan. Xabarning uch qismi o'qishga arziydi. Birinchisi, `required by a bound introduced by this call`: bu talab qaysi chaqiruvdan kelgan. Ikkinchisi, `note: required by a bound in largest`: talab funksiya imzosining qaysi qismida yozilgan (`T: PartialOrd`). Uchinchisi, `help`: `#[derive(PartialOrd)]` qo'shish (26-darsda derive'larni o'rganasiz). Natijada imzo hujjat vazifasini ham bajaradi: funksiyaning tanasini o'qimasdan ham qanday tiplar qabul qilinishini bilasiz.

### Generic struct va impl

Struct ham tip parametri olishi mumkin. `impl<T>` yozuvida `T` ikki marta ko'rinadi: `impl<T>` "T generic parametr e'lon qilyapman" degani, `Reading<T>` esa "shu parametr bilan tip". Impl bloklari bound'ga qarab ham, aniq tipga qarab ham ajratilishi mumkin:

```rust run
use std::fmt::Display;

struct Reading<T> {
    value: T,
    at: u64,
}

impl<T> Reading<T> {
    fn new(value: T, at: u64) -> Self {
        Self { value, at }
    }

    fn timestamp(&self) -> u64 {
        self.at
    }
}

impl Reading<f64> {
    fn is_hot(&self) -> bool {
        self.value > 105.0
    }
}

impl<T: Display> Reading<T> {
    fn show(&self) -> String {
        format!("[{}] {}", self.at, self.value)
    }
}

fn main() {
    let temp = Reading::new(110.5, 1_700_000_000);
    let status = Reading::new("ulangan", 1_700_000_060);
    let door = Reading::new(true, 1_700_000_120);

    println!("{} issiqmi: {}", temp.show(), temp.is_hot());
    println!("{}", status.show());
    println!("{} (vaqt: {})", door.show(), door.timestamp());
}
```

```text
[1700000000] 110.5 issiqmi: true
[1700000060] ulangan
[1700000120] true (vaqt: 1700000120)
```

- `impl<T> Reading<T>`: har qanday `T` uchun `new` va `timestamp`.
- `impl Reading<f64>`: faqat `f64` uchun `is_hot`. `Reading<&str>`da bu metod yo'q, chaqirsangiz compiler "no method named `is_hot` found" deydi.
- `impl<T: Display> Reading<T>`: `T` formatlanadigan bo'lgandagina `show` mavjud. Bu "shartli metod": `Reading<Vec<u8>>`da `show` chaqirilmaydi, chunki `Vec<u8>` `Display`ni implement qilmaydi (26-dars).

Bu yondashuv struct ta'rifini toza qoladi: `struct Reading<T: Display>` yozish ham mumkin, lekin shunda struct'ni ishlatadigan har bir joyda bound talab qilinadi. Qoida: bound'ni struct'ga emas, uni talab qiladigan impl'ga qo'ying.

## Chuqurroq: bound sintaksisi, const generics va monomorphization

### Bound yozuvlari

Bir xil ma'noni uch xil yozish mumkin:

```rust run
use std::fmt::{Debug, Display};

trait Sensor {
    fn read(&self) -> f64;
}

struct Fuel(f64);
struct Temp(f64);

impl Sensor for Fuel {
    fn read(&self) -> f64 {
        self.0
    }
}

impl Sensor for Temp {
    fn read(&self) -> f64 {
        self.0
    }
}

fn average<S: Sensor>(sensors: &[S]) -> f64 {
    let total: f64 = sensors.iter().map(|s| s.read()).sum();
    total / sensors.len() as f64
}

fn log_pair<A, B>(label: &A, payload: &B) -> String
where
    A: Display,
    B: Debug + Clone,
{
    format!("{label}: {:?}", payload.clone())
}

fn total(a: &impl Sensor, b: &impl Sensor) -> f64 {
    a.read() + b.read()
}

fn main() {
    println!("{:.2}", average(&[Fuel(40.0), Fuel(35.5), Fuel(30.0)]));
    println!("{:.2}", average(&[Temp(88.0), Temp(92.0)]));
    println!("{}", log_pair(&"yo'l", &vec![1, 2, 3]));
    println!("{}", total(&Fuel(10.0), &Temp(90.5)));
}
```

```text
35.17
90.00
yo'l: [1, 2, 3]
100.5
```

- `fn average<S: Sensor>(sensors: &[S])` - tip nomi `S` bor, uni imzoning boshqa joyida ishlatish mumkin (`&[S]`).
- `where A: Display, B: Debug + Clone` - bound'lar imzoning oxirida ro'yxat sifatida. Bound ko'payganda o'qish osonlashadi. Ma'no bir xil.
- `fn total(a: &impl Sensor, b: &impl Sensor)` - `impl Trait` parametri. Ikkala parametr alohida tip bo'lishi mumkin (`Fuel` va `Temp`, chiqishning oxirgi qatori). `<S: Sensor>` bilan ikkalasi bir xil tip bo'lishi shart bo'lardi. Nomlangan tip kerak bo'lmasa, `impl Trait` qisqaroq. `<S: Sensor>` shaklida tipni turbofish bilan qo'lda berish mumkin (`average::<Fuel>(...)`), `impl Trait` parametrining tipini esa nomlab bo'lmaydi.

`average` funksiyasi `sensors.len() as f64` bilan bo'ladi: bo'sh slice uchun nolga bo'lish `NaN` beradi, shuning uchun real kodda bo'sh holat alohida hal qilinadi (22-dars, Option).

### Tip argumentda emas, natijada: inference va turbofish

Hozirgi funksiyalarda `T` argumentdan aniqlanadi (`&[f64]` berilsa `T = f64`). Lekin `T` faqat qaytarish tipida bo'lsa, compiler uni argumentdan topa olmaydi: tipni chaqiruvchi aytishi kerak. Bu `parse`, `collect`, `Default::default()` kabi std funksiyalarida ham shunday.

```rust
fn empty_reading<T: Default>() -> T {
    T::default()
}

fn main() {
    let r = empty_reading();
    println!("tayyor");
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0283]: type annotations needed
 --> src/main.rs:6:9
  |
6 |     let r = empty_reading();
  |         ^   --------------- type must be known at this point
  |
  = note: the type must implement `Default`
note: required by a bound in `empty_reading`
 --> src/main.rs:1:21
  |
1 | fn empty_reading<T: Default>() -> T {
  |                     ^^^^^^^ required by this bound in `empty_reading`
help: consider giving `r` an explicit type
  |
6 |     let r: /* Type */ = empty_reading();
  |          ++++++++++++
```

`E0283`: `T` ning ko'plab tipi `Default`ni implement qiladi (`f64`, `String`, `Vec<u32>`, ...), compiler birini o'zi tanlamaydi. Xato "tip noaniq" deydi va yechimni ko'rsatadi. Tipni ikki yo'l bilan berish mumkin: o'zgaruvchi annotatsiyasi (`let liters: f64 = ...`) yoki funksiya nomidan keyin `::<Tip>` (turbofish, "baliq" shakli `::<>` shundan):

```rust run
fn empty_reading<T: Default>() -> T {
    T::default()
}

fn main() {
    let liters: f64 = empty_reading();
    let label = empty_reading::<String>();
    let counts: Vec<u32> = empty_reading();
    println!("{liters} {label:?} {counts:?}");
    let parsed = "41".parse::<u32>().unwrap() + empty_reading::<u32>();
    println!("{parsed}");
}
```

```text
0 "" []
41
```

Birinchi uch qatorda `T` chap tomondagi annotatsiyadan (`f64`, `Vec<u32>`) yoki turbofish'dan (`String`) olinadi; oxirgi qatorda `u32` qo'shishdagi ikkinchi operanddan chiqarilmaydi, shuning uchun turbofish yozilgan. Qoida: agar tip faqat natijada ishtirok etsa, chaqiruvchi uni ko'rsatadi; bu funksiya muallifi uchun ham ishora: bunday imzo kutubxona API'sida chaqiruvchidan tip talab qilishini bilib yozing.

### Const generics

Tip parametri nafaqat tip, balki qiymat ham bo'lishi mumkin. `const N: usize` massiv uzunligini tipga kiritadi (Rust 1.51 dan, faqat butun sonlar, `bool` va `char` uchun):

```rust run
struct Window<const N: usize> {
    values: [f64; N],
}

impl<const N: usize> Window<N> {
    fn mean(&self) -> f64 {
        self.values.iter().sum::<f64>() / N as f64
    }
}

fn first_and_last<T: Copy, const N: usize>(items: [T; N]) -> Option<(T, T)> {
    if N == 0 {
        None
    } else {
        Some((items[0], items[N - 1]))
    }
}

fn main() {
    let w3 = Window {
        values: [40.0, 38.0, 36.0],
    };
    let w5 = Window {
        values: [1.0, 2.0, 3.0, 4.0, 5.0],
    };
    println!("{} {}", w3.mean(), w5.mean());
    println!("{:?}", first_and_last([10, 20, 30, 40]));
    println!("{:?}", first_and_last::<u8, 0>([]));
}
```

```text
38 3
Some((10, 40))
None
```

`Window<3>` va `Window<5>` boshqa-boshqa tiplar. `[f64; N]` massivi stack'da turadi, uzunlik compile vaqtida ma'lum bo'lgani uchun `mean` ichida `N` oddiy konstanta kabi ishlatiladi. Bo'sh massiv `first_and_last::<u8, 0>([])` holatida ham tip aniq. Const generics real kodda ko'pincha o'lchami qat'iy buferlar, matritsalar va "oyna" (rolling window) hisoblarida uchraydi; kundalik biznes kodda kamroq.

### Monomorphization

Generic kod runtime'da tip tekshirmaydi. Compiler har bir ishlatilgan instansiya uchun funksiyaning alohida nusxasini yaratadi, bu jarayon monomorphization deb ataladi. Quyidagi misolda bitta generic funksiya turli tiplar bilan chaqirilganda `T` har safar boshqa aniq tip bo'ladi (o'lchamlar 64 bitli platformada):

```rust run
use std::any::type_name;
use std::mem::size_of;

fn describe<T>(_value: &T) -> String {
    format!("{} ({} bayt)", type_name::<T>(), size_of::<T>())
}

fn main() {
    println!("{}", describe(&1u8));
    println!("{}", describe(&1u32));
    println!("{}", describe(&1.5f64));
    println!("{}", describe(&"matn"));
    println!("{}", describe(&(1u8, 2u64)));
}
```

```text
u8 (1 bayt)
u32 (4 bayt)
f64 (8 bayt)
&str (16 bayt)
(u8, u64) (16 bayt)
```

`type_name`ning aniq matni (masalan, `&str` yoki to'liq yo'l) std hujjatiga ko'ra versiyalar orasida o'zgarishi mumkin, shuning uchun uni faqat tushuntirish uchun ishlatamiz. Muhimi, `size_of::<T>()` har safar boshqa: bu qiymat compile vaqtida har instansiya uchun alohida hisoblanadi. `&str` 16 bayt: manzil va uzunlik (29-darsda bu "fat pointer" g'oyasi bilan qaytamiz).

```mermaid
flowchart LR
    G["fn largest&lt;T: PartialOrd + Copy&gt;"] --> A["largest::&lt;f64&gt;"]
    G --> B["largest::&lt;u32&gt;"]
    G --> C["largest::&lt;&amp;str&gt;"]
```

Narxi: har instansiya o'z mashina kodiga ega, shuning uchun juda ko'p turli tip bilan chaqirilgan generic funksiya binary hajmini va kompilyatsiya vaqtini oshiradi. Foydasi: chaqiruv to'g'ridan-to'g'ri (virtual dispatch yo'q), inliner funksiyani chaqiruv joyiga ochib, optimizatsiya qila oladi. Bu "zero-cost abstraction" deb ataladigan g'oyaning asosi, narx va muqobil (dyn) esa 30-darsda batafsil.

`T` bound'ida ko'rinmaydigan yana bir yashirin bound bor: har bir generic parametr avtomatik `Sized` (hajmi compile vaqtida ma'lum). Hajmi noma'lum tiplar (`str`, `[T]`, `dyn Trait`) bilan ishlash uchun `T: ?Sized` yoziladi; bu ma'lumot 29-dars (dyn Trait) bilan bog'liq.

## Misol: o'lchovlar bilan generic hisob

Real servisda `Reading<T>` va `largest` birga qo'llanadi: `Reading<f64>` haroratlar, `Reading<u32>` tezliklar, `Reading<bool>` eshik holati uchun. Hisob-kitob funksiyasi (`largest`, `average`) bir marta yoziladi va faqat kerakli bound'larni talab qiladi: `largest` faqat `PartialOrd + Copy`, `average` esa `Sensor`. Funksiya talabini minimal tutish muhim: `T: PartialOrd + Copy + Debug + Clone` kabi keraksiz bound'lar yozilsa, funksiya foydali tiplarni ham rad etadi. Qoida: tanada ishlatilgan har narsa uchun bound yozing, ortiqchasini yozmang; compiler yetishmaganini o'zi aytadi.

## Qachon qo'llamaslik kerak

Generic funksiya faqat bitta tip bilan ishlatilsa, `T` ortiqcha: oddiy tip aniqroq va xato xabarlari qisqaroq. Generics juda ko'p bound bilan to'lib ketsa (`T: A + B + C + D`), o'qish qiyinlashadi; bu odatda bir nechta kichik trait'ni birlashtiruvchi "supertrait" kerakligining belgisi (24-dars). Ko'p generic parametrli tiplar, ichma-ich generic'lar (`Foo<Bar<Baz<T>>>`) xato xabarlarini murakkablashtiradi.

Generic funksiya har instansiyada qayta kompilyatsiya qilinadi: katta funksiya ko'p tip bilan chaqirilsa, binary kattalashadi. Chuqur tanani tip-mustaqil ichki funksiyaga chiqarish (generic tashqi funksiya faqat konversiyani qiladi, ish esa oddiy funksiyada bajariladi) binary hajmini kamaytirishning ma'lum usuli. Va nihoyat, ro'yxatda turli tipli qiymatlar kerak bo'lsa (`Vec` ichida ham `Fuel`, ham `Temp`), generics yetmaydi: `Vec<T>` faqat bir xil tip saqlaydi. Bu holat uchun trait object (29-dars) kerak.

## Boshqa tillar bilan: TypeScript, Go va C++

TypeScript generics'i faqat tip tekshiruvi uchun: kompilyatsiyadan keyin o'chib ketadi, runtime'da `T` yo'q. Rust'da esa generic har tip uchun alohida kod, shuning uchun `size_of::<T>()` kabi tip-bog'liq amallar ishlaydi. Go 1.18 dan generics'ga ega: constraint'lar (`constraints.Ordered`) Rust bound'lariga o'xshaydi, lekin Go implementatsiyasi (GC shape stenciling) tiplarni qisman bo'lishadi, Rust esa to'liq monomorphization qiladi. C++ shablonlari Rust generics'iga eng yaqin (ikkalasi ham har tip uchun kod yaratadi), lekin C++'da bound (concept) ixtiyoriy va shablon tanasi instansiyada tekshiriladi; Rust'da bound majburiy va tana bir marta tekshiriladi.

## Xulosa

- Generic funksiya va tip `T` parametri bilan bir marta yoziladi; compiler har ishlatilgan tip uchun to'g'riligini tekshiradi.
- `T` haqida faqat bound'larda yozilgan narsa ma'lum: bound'siz `T` ustida `>` yoki metod chaqirib bo'lmaydi (E0369). Bound'lar `T: A + B`, `where` yoki `impl Trait` parametri bilan yoziladi.
- Bound bajarilmaydigan tip berilsa xato chaqiruv joyida chiqadi (E0277) va imzodagi talabga ishora qiladi.
- Impl bloklarini `impl<T>`, `impl Struct<f64>` yoki `impl<T: Bound>` ko'rinishida ajratib, shartli metodlar yozish mumkin; bound'ni struct'ga emas, impl'ga qo'ying.
- Const generics (`const N: usize`, Rust 1.51 dan) qiymatni tip qiladi: `Window<3>` va `Window<5>` boshqa tiplar.
- Monomorphization har instansiya uchun alohida kod yaratadi: runtime narxi yo'q, lekin binary hajmi va kompilyatsiya vaqti o'sadi; turli tiplarni bitta ro'yxatda saqlash uchun dyn Trait kerak (29-dars).
