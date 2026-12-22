---
n: 29
slug: trait-object
title: "Trait object: dyn Trait, vtable va dyn compatibility"
summary: "Turli tipdagi qiymatlarni bitta ro'yxatda saqlash: dyn Trait, fat pointer va vtable, Vec<Box<dyn Trait>>, dyn compatibility qoidalari (ilgari object safety) va E0038, where Self: Sized bilan tuzatish, trait upcasting va trait object'ning lifetime bound'i."
duration: 50
sources:
  - id: rust-book
    note: "18-bob: Using Trait Objects That Allow for Values of Different Types; dyn compatibility (object safety) haqida bo'lim"
  - id: rust-ref
    note: "Types: Trait objects sahifasi (vtable, DST, lifetime bound'lar); Items: Traits sahifasidagi Dyn compatibility bo'limi (qoidalar va 'formerly known as object safety' izohi); Lifetime elision: default trait object lifetimes"
  - id: rust-std
    note: "std::mem::size_of_val va align_of_val; Box<T> hujjati; prelude tarkibi"
quiz:
  - q: "`Vec<Box<dyn Sensor>>` nima uchun `Vec<T>` (generic) o'rniga kerak, agar ro'yxatda `Fuel`, `Temperature` va `Gps` aralash bo'lsa?"
    options:
      - "Chunki `Vec<T>` elementlarni stack'da saqlaydi, turli tiplarga esa heap kerak"
      - "`T` bitta aniq tip bo'ladi; turli tiplar uchun trait object kerak"
      - "Chunki `Vec<T>`da `T`ga trait bound qo'yib bo'lmaydi, `dyn` esa bunga ruxsat beradi"
      - "Chunki `dyn` metod chaqiruvi generic'ga qaraganda tezroq ishlaydi"
    answer: 1
    explain: "Generic `T` compile vaqtida bitta tipga aylanadi (monomorphization). Elementlar turli o'lchamda bo'lgani uchun to'g'ridan-to'g'ri saqlab bo'lmaydi: ularni `Box` orqali heap'da, ro'yxatda esa teng o'lchamli fat pointer'lar sifatida saqlaymiz."
  - q: "64 bitli platformada `size_of::<&dyn Sensor>()` va `size_of::<&Fuel>()` qanday?"
    options:
      - "Ikkalasi ham 8: har qanday reference bitta manzildan iborat bo'ladi"
      - "8 va 16: `&Fuel` manzilga qo'shimcha struct o'lchamini ham saqlaydi"
      - "16 va 8: `&dyn` manzil va vtable ko'rsatkichidan iborat fat pointer"
      - "Ikkalasi ham 16: trait implement qilgan tipga ref vtable'ni saqlaydi"
    answer: 2
    explain: "`&Fuel` oddiy ko'rsatkich (8 bayt). `&dyn Sensor` ikki so'zdan iborat: ma'lumot manzili va vtable manzili (16 bayt). Slice reference'lari (`&[f64]`) ham manzil va uzunlikdan iborat fat pointer."
  - q: "`trait Sensor { fn read(&self) -> f64; fn duplicate(&self) -> Self; }` va `Box<dyn Sensor>` ishlatilsa nima bo'ladi?"
    options:
      - "Kompilyatsiya bo'ladi: `duplicate` vtable'ga kirmaydi, faqat ogohlantirish chiqadi"
      - "E0038: `Self` qaytaruvchi `duplicate` sabab trait dyn compatible emas"
      - "Kompilyatsiya bo'ladi, lekin `duplicate` `dyn` orqali chaqirilsa runtime'da panic beradi"
      - "E0599: xato faqat `duplicate` chaqirilgan joyda, `Box` ichidan topilmadi deb chiqadi"
    answer: 1
    explain: "Trait object'da konkret tip yashirin, shuning uchun `Self`ni qaytaruvchi metodning qaytish tipi noma'lum. Reference qoidasi: dispatch qilinadigan metodda `Self` faqat receiver tipida bo'lishi mumkin. Tuzatish: `where Self: Sized`."
  - q: "`fn read_twice_with<F: Fn(f64) -> f64>(&self, f: F) -> f64` (generic metod) trait ichida `where Self: Sized` bilan e'lon qilingan. `Box<dyn Sensor>` uchun bu metod haqida nima to'g'ri?"
    options:
      - "Trait dyn compatible qoladi, lekin metodni `dyn Sensor`da chaqirib bo'lmaydi"
      - "Trait baribir dyn compatible emas, chunki unda generic metod e'lon qilingan"
      - "Metod `dyn Sensor`da ham ishlaydi: compiler har `F` uchun vtable'ga yozuv qo'shadi"
      - "`Self: Sized` sharti metodni trait'ning barcha konkret implementatsiyalaridan olib tashlaydi"
    answer: 0
    explain: "`where Self: Sized` metodni explicitly non-dispatchable qiladi: vtable'ga kirmaydi, trait dyn compatible'ligicha qoladi. Metodni konkret tip qiymatida (Fuel) chaqirish mumkin."
  - q: "`fn make<'a>(values: &'a [f64]) -> Box<dyn Sensor>` ichida `Box::new(Window { values })` xato berdi: 'returning this value requires that `'a` must outlive `'static`'. Sabab va tuzatish?"
    options:
      - "Trait object default `'static` bound oladi; `Box<dyn Sensor + 'a>` deb yozish kerak"
      - "`Box` heap'da faqat `'static` ma'lumot saqlaydi, shuning uchun reference'li struct kirmaydi"
      - "`values` `&'a mut [f64]` bo'lishi kerak: mutable reference `'static`ga cho'ziladi"
      - "Funksiya `fn make<T: Sensor>` bo'lishi kerak: generic `'static` talabini o'chiradi"
    answer: 0
    explain: "Reference'ga ko'ra `Box<dyn Trait>` default `'static` bound oladi. `Window<'a>` esa `'a`dan uzoq yasholmaydi. `dyn Sensor + 'a` bound'ni aniq e'lon qiladi (18-dars: lifetime bound)."
  - q: "Rust 1.86 dan beri qaysi imkoniyat barqaror?"
    options:
      - "`dyn Trait` orqali generic tip parametrli metodlarni to'g'ridan chaqirish"
      - "Associated const'li trait'dan `Box<dyn Trait>` ko'rinishida trait object yasash"
      - "`Sized` supertrait'li trait'dan `dyn` yozib, uni `Box` ichida saqlash"
      - "`&dyn Alarm`ni (`Alarm: Sensor`) `&dyn Sensor`ga o'tkazish (trait upcasting)"
    answer: 3
    explain: "Rust 1.86.0 (2025-04-03) release notes: trait object'ni supertrait'ga upcasting barqarorlashtirildi. Boshqa uch variant hamon dyn compatibility qoidalariga zid."
task:
  title: "Sensor trait'ini dyn compatible qiling va bitta ro'yxatga joylang"
  prompt: |
    `max_of_fuel` va `max_of_temperature` ikkita bir xil funksiya, chunki `Fuel` va `Temperature` turli tiplar va ularni bitta ro'yxatda saqlab bo'lmaydi. `Sensor` trait'ida `duplicate(&self) -> Self` metodi bor: u trait'ni dyn compatible emas qiladi.

    Trait'ni o'zgartirib (metodni olib tashlamasdan), `Box<dyn Sensor>` yasash mumkin bo'ladigan qiling. So'ng `max_reading(items: &[Box<dyn Sensor>]) -> Option<f64>` funksiyasini yozing, u ikkala eski funksiyani almashtirsin. `main` `Vec<Box<dyn Sensor>>`da Fuel va Temperature'ni aralash saqlasin va maksimal o'qishni chop etsin; konkret `Fuel`da `duplicate()` ham ishlashda davom etsin.
  lang: rust
  starter: |
    trait Sensor {
        fn name(&self) -> String;
        fn read(&self) -> f64;
        fn duplicate(&self) -> Self;
    }

    struct Fuel(f64);
    struct Temperature(f64);

    impl Sensor for Fuel {
        fn name(&self) -> String {
            String::from("yoqilg'i")
        }

        fn read(&self) -> f64 {
            self.0
        }

        fn duplicate(&self) -> Self {
            Fuel(self.0)
        }
    }

    impl Sensor for Temperature {
        fn name(&self) -> String {
            String::from("harorat")
        }

        fn read(&self) -> f64 {
            self.0
        }

        fn duplicate(&self) -> Self {
            Temperature(self.0)
        }
    }

    fn max_of_fuel(items: &[Fuel]) -> Option<f64> {
        items.iter().map(|s| s.read()).reduce(f64::max)
    }

    fn max_of_temperature(items: &[Temperature]) -> Option<f64> {
        items.iter().map(|s| s.read()).reduce(f64::max)
    }

    fn main() {
        let fuels = [Fuel(41.5), Fuel(12.0)];
        let temps = [Temperature(88.5), Temperature(92.0)];
        println!("{:?}", max_of_fuel(&fuels));
        println!("{:?}", max_of_temperature(&temps));
        println!("{}", fuels[0].duplicate().name());
    }
  solution: |
    trait Sensor {
        fn name(&self) -> String;
        fn read(&self) -> f64;

        fn duplicate(&self) -> Self
        where
            Self: Sized;
    }

    struct Fuel(f64);
    struct Temperature(f64);

    impl Sensor for Fuel {
        fn name(&self) -> String {
            String::from("yoqilg'i")
        }

        fn read(&self) -> f64 {
            self.0
        }

        fn duplicate(&self) -> Self {
            Fuel(self.0)
        }
    }

    impl Sensor for Temperature {
        fn name(&self) -> String {
            String::from("harorat")
        }

        fn read(&self) -> f64 {
            self.0
        }

        fn duplicate(&self) -> Self {
            Temperature(self.0)
        }
    }

    fn max_reading(items: &[Box<dyn Sensor>]) -> Option<f64> {
        items.iter().map(|s| s.read()).reduce(f64::max)
    }

    fn main() {
        let sensors: Vec<Box<dyn Sensor>> = vec![
            Box::new(Fuel(41.5)),
            Box::new(Temperature(88.5)),
            Box::new(Fuel(12.0)),
        ];
        println!("{:?}", max_reading(&sensors));
        println!("{}", sensors[0].name());
        println!("{}", Fuel(1.0).duplicate().name());
    }
  solutionNotes: |
    - `duplicate` metodidagi `where Self: Sized` uni vtable'dan chiqaradi: trait dyn compatible bo'ladi, `duplicate` esa faqat konkret tipda (Fuel, Temperature) chaqiriladi, `Box<dyn Sensor>` qiymatida emas.
    - `Vec<Box<dyn Sensor>>` turli tiplarni bitta ro'yxatda saqlaydi: har element 16 baytli fat pointer (ma'lumot va vtable), obyektlarning o'zi heap'da.
    - `max_reading` `&[Box<dyn Sensor>]` oladi va `s.read()` dynamic dispatch orqali tegishli implementatsiyani chaqiradi.
    - Eski ikki funksiya bitta bo'ldi; yangi sensor turi (masalan, `Gps`) qo'shilsa, `max_reading`ga tegmaslik kerak.
    - Alternativa: trait'dan `duplicate`ni olib tashlash yoki uni `trait Duplicate: Sensor` kabi alohida trait'ga chiqarish; ikkala yo'l ham dyn compatibility'ga olib keladi.
  checklist:
    - "`duplicate` metodi `where Self: Sized` bilan e'lon qilingan va trait dyn compatible"
    - "`max_of_fuel` va `max_of_temperature` o'rniga bitta `max_reading(&[Box<dyn Sensor>])` bor"
    - "`Vec<Box<dyn Sensor>>` ichida `Fuel` va `Temperature` aralash saqlanadi"
    - "`Fuel(1.0).duplicate()` konkret tipda ishlashda davom etadi"
    - "Kod kompilyatsiya bo'ladi va maksimal qiymat `Some(88.5)` chiqadi"
---

## Muammo

Generics (25-dars) bitta narsani qila olmaydi: turli tipdagi qiymatlarni bitta ro'yxatda saqlash. Avtoparkda yoqilg'i, harorat va GPS sensorlari bor; ularning har biri alohida struct. `Vec<T>`da `T` bitta aniq tip: `Vec<Fuel>` faqat `Fuel` saqlaydi. Uchala tur sensorni bitta `Vec`ga solish uchun ikki yo'l bor. Birinchisi, enum (22-23-darslar): `enum AnySensor { Fuel(Fuel), Temperature(Temperature), Gps(Gps) }`. U ishlaydi, lekin variantlar to'plami yopiq: yangi sensor turi markaziy enum'ni o'zgartirishni talab qiladi, tashqi crate qo'sha olmaydi. Ikkinchisi, trait object: `Box<dyn Sensor>`. U ochiq to'plam beradi, narxi esa runtime'da virtual chaqiruv.

Trait object'ni to'g'ri ishlatish uchun uch narsani tushunish kerak: u xotirada qanday ko'rinadi (fat pointer va vtable), qaysi trait'lardan yasab bo'ladi (dyn compatibility) va uning lifetime bound'i nima.

## Asosiy g'oya

### dyn Trait va Vec<Box<dyn Trait>>

`dyn Sensor` "Sensor'ni implement qilgan, lekin qaysi ekani runtime'da ma'lum bo'ladigan qiymat" tipi. Reference uni trait object deb ataydi. Uning hajmi noma'lum (Fuel 8 bayt, Gps 24 bayt), shuning uchun `dyn Sensor` dynamically sized type (DST): uni to'g'ridan-to'g'ri o'zgaruvchiga yoki `Vec` elementiga qo'yib bo'lmaydi, faqat ko'rsatkich orqali ishlatiladi: `&dyn Sensor`, `&mut dyn Sensor`, `Box<dyn Sensor>`. `Box<T>` qiymatni heap'da saqlaydigan ko'rsatkich (45-darsda batafsil); bu yerda "heap'dagi obyektga egalik qiluvchi pointer" deb qabul qiling.

```rust run
trait Sensor {
    fn name(&self) -> String;
    fn read(&self) -> f64;
}

struct Fuel {
    tank_id: u32,
    liters: f64,
}

struct Temperature {
    celsius: f64,
}

struct Gps {
    speed_kmh: f64,
    satellites: u8,
}

impl Sensor for Fuel {
    fn name(&self) -> String {
        format!("yoqilg'i #{}", self.tank_id)
    }

    fn read(&self) -> f64 {
        self.liters
    }
}

impl Sensor for Temperature {
    fn name(&self) -> String {
        String::from("harorat")
    }

    fn read(&self) -> f64 {
        self.celsius
    }
}

impl Sensor for Gps {
    fn name(&self) -> String {
        format!("gps ({} sun'iy yo'ldosh)", self.satellites)
    }

    fn read(&self) -> f64 {
        self.speed_kmh
    }
}

fn print_one(s: &dyn Sensor) {
    println!("{} = {:.1}", s.name(), s.read());
}

fn main() {
    let sensors: Vec<Box<dyn Sensor>> = vec![
        Box::new(Fuel {
            tank_id: 2,
            liters: 41.25,
        }),
        Box::new(Temperature { celsius: 88.5 }),
        Box::new(Gps {
            speed_kmh: 72.0,
            satellites: 9,
        }),
    ];

    for s in &sensors {
        print_one(s.as_ref());
    }
    let total: f64 = sensors.iter().map(|s| s.read()).sum();
    println!("jami: {total:.2}");
}
```

```text
yoqilg'i #2 = 41.2
harorat = 88.5
gps (9 sun'iy yo'ldosh) = 72.0
jami: 201.75
```

`sensors` ichida uch xil tip yashaydi, lekin ro'yxat elementi bitta tip: `Box<dyn Sensor>`. `print_one(s: &dyn Sensor)` funksiyasi qaysi sensor kelganini bilmaydi va `s.name()`, `s.read()` har safar kerakli implementatsiyani chaqiradi. Bu dynamic dispatch. `Box::new(Fuel { ... })` avtomatik `Box<dyn Sensor>`ga o'tadi (unsized coercion): compiler aniq tip haqidagi ma'lumotni vtable'ga o'tkazadi. `s.as_ref()` `&Box<dyn Sensor>`dan `&dyn Sensor` oladi.

### Fat pointer va vtable

Oddiy `&Fuel` bitta manzil, 8 bayt. `&dyn Sensor` ikki so'z: ma'lumot manzili va vtable manzili. Reference'dagi ta'rif: vtable har bir metod (supertrait metodlari bilan) uchun tegishli implementatsiyaga function pointer saqlaydi. Amalda vtable'da yana obyektni yo'q qilish (drop), hajm va alignment ma'lumotlari bor: ularni dasturdagi `size_of_val` va drop natijasidan ko'ramiz. Vtable'ning aniq joylashuvi til kafolati emas.

```rust run
use std::mem::{align_of_val, size_of, size_of_val};

trait Sensor {
    fn read(&self) -> f64;
}

struct Fuel(f64);
struct Gps {
    lat: f64,
    lon: f64,
    sats: u8,
}

impl Sensor for Fuel {
    fn read(&self) -> f64 {
        self.0
    }
}

impl Sensor for Gps {
    fn read(&self) -> f64 {
        self.lat + self.lon + f64::from(self.sats)
    }
}

impl Drop for Fuel {
    fn drop(&mut self) {
        println!("Fuel drop");
    }
}

impl Drop for Gps {
    fn drop(&mut self) {
        println!("Gps drop");
    }
}

fn main() {
    println!("&Fuel:            {}", size_of::<&Fuel>());
    println!("&dyn Sensor:      {}", size_of::<&dyn Sensor>());
    println!("Box<Fuel>:        {}", size_of::<Box<Fuel>>());
    println!("Box<dyn Sensor>:  {}", size_of::<Box<dyn Sensor>>());
    println!("&[f64]:           {}", size_of::<&[f64]>());

    let a: Box<dyn Sensor> = Box::new(Fuel(41.5));
    let b: Box<dyn Sensor> = Box::new(Gps {
        lat: 41.3,
        lon: 69.2,
        sats: 9,
    });
    println!(
        "Fuel: size_of_val {}, align {}",
        size_of_val(&*a),
        align_of_val(&*a)
    );
    println!(
        "Gps:  size_of_val {}, align {}",
        size_of_val(&*b),
        align_of_val(&*b)
    );
    println!("{} {}", a.read(), b.read());
}
```

```text
&Fuel:            8
&dyn Sensor:      16
Box<Fuel>:        8
Box<dyn Sensor>:  16
&[f64]:           16
Fuel: size_of_val 8, align 8
Gps:  size_of_val 24, align 8
41.5 119.5
Gps drop
Fuel drop
```

Chiqishni o'qing. `&Fuel` 8, `&dyn Sensor` 16 bayt; `&[f64]` slice reference ham 16 (manzil va uzunlik): slice ham DST, bu g'oya bir xil. `size_of_val(&*a)` `Fuel` uchun 8, `Gps` uchun 24 beradi: bir xil statik tipdagi (`Box<dyn Sensor>`) ikki qiymatning haqiqiy o'lchami vtable'dan olinadi. Eng qiziq joyi: oxirgi ikki qator. Dastur oxirida `b` va `a` e'lon qilinishining teskari tartibida yo'q qilinadi va har biri **o'zining** `drop`ini chaqirdi (`Gps drop`, `Fuel drop`), garchi `Box<dyn Sensor>` konkret tipni bilmasa ham: drop vtable orqali chaqirilgan.

```mermaid
flowchart LR
    subgraph S["stack: Box&lt;dyn Sensor&gt; (16 bayt)"]
        D["ma'lumot manzili"]
        V["vtable manzili"]
    end
    D --> H["heap: Fuel obyekti"]
    V --> T["Fuel uchun vtable: drop, size, align, name, read"]
```

C++ bilan farq shu yerda: C++'da virtual funksiyali obyektning ichida vptr yashirin saqlanadi, shuning uchun har bir obyekt kattalashadi va u doim polimorf. Rust'da vtable ko'rsatkichi obyektda emas, uni ko'rsatuvchi pointer'da: `Fuel` o'zi 8 bayt va oddiy generic kodda vtable yo'q. Go'da interface qiymati ham ikki so'z (itab va ma'lumot manzili), mexanizm yaqin.

## Chuqurroq: dyn compatibility

### Qoidalar

Har trait'dan trait object yasab bo'lmaydi. Reference buni dyn compatibility deb ataydi va qo'shimcha qiladi: bu tushuncha ilgari object safety deb atalgan (eski darslik va maqolalarda shu nom uchraydi). Trait dyn compatible bo'lishi uchun:

- barcha supertrait'lari ham dyn compatible bo'lishi kerak va `Sized` supertrait bo'lmasligi shart (shu sababli `trait Sensor: Clone` dyn compatible emas, chunki `Clone: Sized`);
- associated const'lari bo'lmasligi kerak (28-dars) va generic associated type'lari yo'q;
- barcha associated function'lari yo'q dispatch qilinadigan (metod) bo'lishi yoki aniq `where Self: Sized` bilan dispatch'dan chiqarilishi kerak;
- dispatch qilinadigan metodda tip parametrlari yo'q (lifetime parametrlari mumkin), `Self` faqat receiver tipida uchraydi (qaytarishda yoki parametrda emas), receiver `&self`, `&mut self`, `Box<Self>`, `Rc<Self>`, `Arc<Self>` yoki `Pin<...>` bo'ladi;
- `async fn` va qaytarish pozitsiyasida `impl Trait` bo'lmasligi shart (ularning yashirin tipi vtable'ga sig'maydi, 65-dars).

Sababi oddiy: vtable compile vaqtida qat'iy hajmli, har metod uchun bitta function pointer jadvali. Generic metod har tip uchun alohida nusxa talab qiladi (cheksiz ko'p yozuv), `Self`ni qaytaruvchi metodning natija hajmi noma'lum, associated const esa tipga bog'langan va qiymatga emas. Bu qoidalarni buzsangiz, compiler E0038 beradi:

```rust
trait Sensor {
    fn read(&self) -> f64;
    fn duplicate(&self) -> Self;
}

struct Fuel(f64);

impl Sensor for Fuel {
    fn read(&self) -> f64 {
        self.0
    }

    fn duplicate(&self) -> Self {
        Fuel(self.0)
    }
}

fn main() {
    let sensors: Vec<Box<dyn Sensor>> = vec![Box::new(Fuel(41.5))];
    println!("{}", sensors[0].read());
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0038]: the trait `Sensor` is not dyn compatible
  --> src/main.rs:19:30
   |
19 |     let sensors: Vec<Box<dyn Sensor>> = vec![Box::new(Fuel(41.5))];
   |                              ^^^^^^ `Sensor` is not dyn compatible
   |
note: for a trait to be dyn compatible it needs to allow building a vtable
      for more information, visit <https://doc.rust-lang.org/reference/items/traits.html#dyn-compatibility>
  --> src/main.rs:3:28
   |
 1 | trait Sensor {
   |       ------ this trait is not dyn compatible...
 2 |     fn read(&self) -> f64;
 3 |     fn duplicate(&self) -> Self;
   |                            ^^^^ ...because method `duplicate` references the `Self` type in its return type
   = help: consider moving `duplicate` to another trait
   = help: only type `Fuel` implements `Sensor`; consider using it directly instead.
```

`E0038`: `Sensor` dyn compatible emas. Xabarning asosiy qismi: "because method `duplicate` references the `Self` type in its return type" va havola Reference'dagi dyn compatibility sahifasiga. Generic metod holati uchun xabar boshqacha:

```rust
trait Sink {
    fn write(&mut self, line: &str);
    fn write_all<I: IntoIterator<Item = String>>(&mut self, lines: I);
}

struct Console;

impl Sink for Console {
    fn write(&mut self, line: &str) {
        println!("{line}");
    }

    fn write_all<I: IntoIterator<Item = String>>(&mut self, lines: I) {
        for l in lines {
            self.write(&l);
        }
    }
}

fn main() {
    let mut sink: Box<dyn Sink> = Box::new(Console);
    sink.write("salom");
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0038]: the trait `Sink` is not dyn compatible
  --> src/main.rs:21:27
   |
21 |     let mut sink: Box<dyn Sink> = Box::new(Console);
   |                           ^^^^ `Sink` is not dyn compatible
   |
note: for a trait to be dyn compatible it needs to allow building a vtable
      for more information, visit <https://doc.rust-lang.org/reference/items/traits.html#dyn-compatibility>
  --> src/main.rs:3:8
   |
 1 | trait Sink {
   |       ---- this trait is not dyn compatible...
 2 |     fn write(&mut self, line: &str);
 3 |     fn write_all<I: IntoIterator<Item = String>>(&mut self, lines: I);
   |        ^^^^^^^^^ ...because method `write_all` has generic type parameters
   = help: consider moving `write_all` to another trait
   = help: only type `Console` implements `Sink`; consider using it directly instead.
```

Bu yerda sabab: "method `write_all` has generic type parameters". Ikkala xabar ham `help`da "consider moving `...` to another trait" deydi: ba'zida metodni alohida trait'ga ko'chirish eng yaxshi yechim.

### where Self: Sized

Metodlarni trait'dan olib tashlamasdan dyn compatible qilish yo'li: ularga `where Self: Sized` qo'shish. Bu metodni vtable'dan chiqaradi: u faqat konkret (Sized) tipda chaqiriladi, trait object'da esa mavjud emas.

```rust run
trait Sensor {
    fn read(&self) -> f64;

    fn duplicate(&self) -> Self
    where
        Self: Sized;

    fn read_twice_with<F: Fn(f64) -> f64>(&self, f: F) -> f64
    where
        Self: Sized,
    {
        f(self.read()) + f(self.read())
    }
}

struct Fuel(f64);

impl Sensor for Fuel {
    fn read(&self) -> f64 {
        self.0
    }

    fn duplicate(&self) -> Self {
        Fuel(self.0)
    }
}

fn main() {
    let f = Fuel(41.5);
    let g = f.duplicate();
    println!("{}", g.read_twice_with(|x| x / 2.0));

    let sensors: Vec<Box<dyn Sensor>> = vec![Box::new(f), Box::new(g)];
    for s in &sensors {
        println!("{}", s.read());
    }
}
```

```text
41.5
41.5
41.5
```

`duplicate` va `read_twice_with` `where Self: Sized` bilan e'lon qilingan, shuning uchun `Vec<Box<dyn Sensor>>` yasash mumkin bo'ldi. Konkret `Fuel`da (`f.duplicate()`, `g.read_twice_with(...)`) ikkalasi ham ishlaydi. (`F: Fn(f64) -> f64` closure qabul qiluvchi generic parametr: closure'lar 41-darsda o'rganiladi, bu yerda faqat "generic metod" namunasi sifatida kerak.) Bu naqshning keng tarqalgan misoli: `Iterator` trait'ining deyarli barcha adapter metodlari (`map`, `filter`) `where Self: Sized` bilan yozilgan, shuning uchun `Box<dyn Iterator<Item = u32>>` mumkin va `next` vtable orqali chaqiriladi.

### Supertrait'ga upcasting

`trait Alarm: Sensor` bo'lsa, `dyn Alarm`ni `dyn Sensor`ga o'tkazish mumkinmi? Rust 1.86 (2025-04-03) dan ha: release notes "trait object'ni supertrait'ga upcasting" barqarorlashtirilganini yozadi. Avval bu mumkin emas edi.

```rust run
trait Sensor {
    fn read(&self) -> f64;
}

trait Alarm: Sensor {
    fn threshold(&self) -> f64;
}

struct EngineTemp(f64);

impl Sensor for EngineTemp {
    fn read(&self) -> f64 {
        self.0
    }
}

impl Alarm for EngineTemp {
    fn threshold(&self) -> f64 {
        105.0
    }
}

fn show(s: &dyn Sensor) {
    println!("o'qish: {}", s.read());
}

fn main() {
    let alarm: Box<dyn Alarm> = Box::new(EngineTemp(110.0));
    println!("chegara: {}", alarm.threshold());

    // Supertrait'ga yuqoriga o'tkazish (trait upcasting)
    let sensor: &dyn Sensor = &*alarm;
    show(sensor);

    let boxed: Box<dyn Sensor> = alarm;
    println!("{}", boxed.read());
}
```

```text
chegara: 105
o'qish: 110
110
```

`&*alarm` dan `&dyn Sensor` va `alarm` o'zini `Box<dyn Sensor>`ga o'tkazish ikkalasi ham kompilyatsiya bo'ladi. Eslatma: o'tkazish yo'nalishi faqat yuqoriga (subtrait -> supertrait); aksincha, `dyn Sensor`dan `dyn Alarm`ga o'tib bo'lmaydi, chunki o'sha qiymat `Alarm`ni implement qilganini bilmaymiz.

### Trait object va lifetime

`Box<dyn Sensor>` yozuvi aslida `Box<dyn Sensor + 'static>` degani (Reference: `Box<T>` o'zida lifetime bound'i yo'q, shuning uchun default `'static`). Obyekt ichida reference bo'lsa, bu muammo:

```rust
trait Sensor {
    fn read(&self) -> f64;
}

struct Window<'a> {
    values: &'a [f64],
}

impl Sensor for Window<'_> {
    fn read(&self) -> f64 {
        self.values.iter().sum::<f64>() / self.values.len() as f64
    }
}

fn make<'a>(values: &'a [f64]) -> Box<dyn Sensor> {
    Box::new(Window { values })
}

fn main() {
    let data = [40.0, 38.0];
    println!("{}", make(&data).read());
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error: lifetime may not live long enough
  --> src/main.rs:16:5
   |
15 | fn make<'a>(values: &'a [f64]) -> Box<dyn Sensor> {
   |         -- lifetime `'a` defined here
16 |     Box::new(Window { values })
   |     ^^^^^^^^^^^^^^^^^^^^^^^^^^^ returning this value requires that `'a` must outlive `'static`
   |
help: to declare that the trait object captures data from argument `values`, you can add an explicit `'a` lifetime bound
   |
15 | fn make<'a>(values: &'a [f64]) -> Box<dyn Sensor + 'a> {
   |                                                  ++++
```

Bu xato kodi bo'lmagan oddiy xato. Compiler `'a` `'static`dan uzoq yashashi kerak deydi va to'g'ri tuzatishni ko'rsatadi: `dyn Sensor + 'a`. Bu 16-18-darslardagi lifetime bound g'oyasi: "trait object ichidagi hamma reference kamida `'a` yashaydi".

```rust run
trait Sensor {
    fn read(&self) -> f64;
}

struct Window<'a> {
    values: &'a [f64],
}

impl Sensor for Window<'_> {
    fn read(&self) -> f64 {
        self.values.iter().sum::<f64>() / self.values.len() as f64
    }
}

fn make<'a>(values: &'a [f64]) -> Box<dyn Sensor + 'a> {
    Box::new(Window { values })
}

fn main() {
    let data = [40.0, 38.0];
    println!("{}", make(&data).read());
}
```

```text
39
```

Odatda trait object kerak bo'lganda ichida reference saqlamaslik soddaroq (egalikli qiymatlar). Reference kerak bo'lsa, `+ 'a` yoki `+ '_` yoziladi. Thread'lar bilan ishlaganda esa `Box<dyn Sensor + Send>` (50-dars) kerak bo'ladi: Reference'ga ko'ra trait object bitta asosiy trait va istalgancha auto trait (`Send`, `Sync`) dan iborat bo'lishi mumkin.

## Misol: aralash sensorlar ro'yxati

Topshiriqdagi vazifa shu darsning eng amaliy ko'rinishi: `Sensor` trait'i `duplicate` kabi dyn-incompatible metod bilan boshlanadi, trait dyn compatible bo'lishi uchun metodga `where Self: Sized` qo'shiladi, keyin `Vec<Box<dyn Sensor>>` va umumiy `max_reading` yoziladi. Yangi sensor turi qo'shilganda `max_reading` o'zgarmaydi, bu ochiq (open-ended) dizayn. Enum bilan solishtiring (23-dars): enum'da yangi operatsiya qo'shish oson (yangi match), yangi variant esa hamma match'ni o'zgartiradi; trait object'da teskari: yangi tip osongina qo'shiladi, yangi metod esa trait'ga qo'shilsa hamma implementatsiyani o'zgartiradi.

## Qachon qo'llamaslik kerak

Tiplar to'plami yopiq va oldindan ma'lum bo'lsa, enum yaxshiroq: match to'liqligi tekshiriladi, qo'shimcha allokatsiya kerak emas, optimizatsiya osonroq. Bir xil tipdagi elementlar uchun `Vec<T>` generic yetarli: `dyn` keraksiz narx va yo'qotilgan inlining. `Vec<Box<dyn Trait>>`da obyektlar heap'da alohida bloklarda turadi, shuning uchun ketma-ket o'qishda protsessor keshidan foydalanish yomonroq bo'lishi mumkin. Katta hot loop'da har element uchun virtual chaqiruv inlining'ni to'sadi: bunday joyda aniq o'lchov kerak (85-dars), taxmin emas.

Trait'ning o'zida generic metodlar ko'p bo'lsa, dyn'dan voz kechish kerak bo'lishi mumkin: har bir `where Self: Sized` metod trait object'da mavjud emas, ya'ni `dyn` yuzasi torroq. Uzoq muddatda trait'ni "dyn bilan ishlatiladigan yuza" va "generic yordamchilar" ikki trait'ga ajratish toza yo'l (extension trait naqshi). Va nihoyat, `Self: Sized` talab qiladigan supertrait (`Clone`, `Default`) bo'lsa, trait object mumkin emas: klonlash kerak bo'lsa, `fn clone_box(&self) -> Box<dyn Sensor>` kabi metod yoziladi.

## Boshqa tillar bilan: TypeScript, Go va C++

TypeScript'da hamma obyekt dinamik: interface qiymati ma'lumot bilan birga metodlarni obyektning o'zida (prototip zanjirida) saqlaydi, shuning uchun alohida "trait object" tushunchasi yo'q. Go'da interface qiymati `(itab, data)` juftligi: Rust'ning fat pointer'iga eng yaqin mexanizm. Farq: Go'da har qanday tip tasodifan interface'ni qondirishi va interface'ga o'tish yashirin bo'ladi, Rust'da `dyn` yozuvi ochiq va dyn compatibility qoidalari bor (Go'da generic metodlar interface'da umuman bo'lmaydi). C++'da virtual funksiya va vptr obyektning ichida, `std::unique_ptr<Base>` esa `Box<dyn Trait>`ga mos keladi. Rust'da bir xil trait'ni hem generic (static dispatch), hem `dyn` (dynamic dispatch) sifatida ishlatish mumkin va tanlov chaqiruv joyida: bu 30-darsning mavzusi.

## Xulosa

- `dyn Trait` turli tiplarni bitta ro'yxatda saqlash imkonini beradi; u DST, shuning uchun `&dyn`, `&mut dyn` yoki `Box<dyn>` orqali ishlatiladi.
- Trait object ko'rsatkichi fat pointer: ma'lumot manzili va vtable manzili (64 bitda 16 bayt); metod chaqiruvi va drop vtable orqali bo'ladi (dynamic dispatch).
- Dyn compatibility (ilgari object safety): supertrait'lar ham dyn compatible, `Sized` supertrait yo'q, associated const yo'q, metodda tip parametri yo'q va `Self` faqat receiver'da, async fn va `impl Trait` qaytarish yo'q. Buzilsa E0038.
- `where Self: Sized` metodni vtable'dan chiqaradi va trait'ni dyn compatible qoldiradi; metod faqat konkret tipda chaqiriladi.
- Rust 1.86 dan trait upcasting barqaror: `dyn Alarm` -> `dyn Sensor` (subtrait -> supertrait).
- `Box<dyn Trait>` default `'static`; ichida reference bo'lsa `dyn Trait + 'a` yozing.
