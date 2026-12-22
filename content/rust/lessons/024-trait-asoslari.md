---
n: 24
slug: trait-asoslari
title: "Trait'lar: umumiy xatti-harakatni ta'riflash"
summary: "Trait nima va nima uchun kerak, impl Trait for Type, default metodlar, trait'ni o'z va tashqi tiplarga implement qilish, supertrait, bir xil nomli metodlar to'qnashuvi va fully qualified sintaksis, yetishmayotgan metod va noto'g'ri tip uchun haqiqiy compiler xatolari."
duration: 40
sources:
  - id: rust-book
    note: "10-bobdagi Traits: Defining Shared Behavior bo'limi: trait ta'rifi, default implementation, impl Trait parametri; 20-bobdagi Advanced Traits: supertrait va fully qualified sintaksis"
  - id: rust-ref
    note: "Items bo'limidagi Traits va Implementations sahifalari: trait item'lari, trait implementatsiyasi qoidalari; Paths bo'limida qualified paths"
  - id: rust-std
    note: "std hujjatlari: Iterator, Display kabi mavjud trait'lar misol sifatida; prelude tarkibi"
quiz:
  - q: "Trait'dagi `describe` metodi default tanaga ega. `impl Sensor for FuelSensor { fn name(..) {..} fn read(..) {..} }` yozilganda `describe` haqida nima to'g'ri?"
    options:
      - "Kompilyatsiya xatosi: `impl` blokida har bir metod yozilishi shart"
      - "`describe` FuelSensor uchun mavjud emas, uni `impl`da yozish kerak"
      - "`describe` default tana bilan ishlaydi, override mumkin"
      - "`describe` default bo'lgani uchun faqat `dyn Sensor` orqali chaqiriladi"
    answer: 2
    explain: "Default metod trait'ning o'zida yoziladi. Implement qiluvchi tip uni o'zgartirmasa, shu tana ishlaydi. Default tana trait'ning boshqa metodlarini (`self.name()`, `self.read()`) chaqirishi mumkin."
  - q: "`impl Sensor for FuelSensor` ichida trait'dagi `name` metodi yozilmasa nima bo'ladi?"
    options:
      - "E0046 xatosi: trait'ning `name` metodi yetishmayapti"
      - "Default qiymat ishlatiladi: `name` bo'sh satr qaytaradi"
      - "Dastur quriladi, `name` chaqirilganda panic bo'ladi"
      - "Ogohlantirish chiqadi, `name` chaqirig'i o'tkazib yuboriladi"
    answer: 0
    explain: "Default tanasi bo'lmagan (required) metodlarning hammasi implement qilinishi shart. Compiler yetishmayotgan metod nomini va trait'dagi e'lon joyini ko'rsatadi."
  - q: "`let gps = GpsSensor { .. }; gps.read();` xato berdi: `no method named read found for struct GpsSensor`. `Sensor` trait'i va `read` metodi mavjud. Sabab?"
    options:
      - "`impl`dagi `read` metodi `pub` deb e'lon qilinmagani uchun tashqaridan ko'rinmaydi"
      - "`GpsSensor` uchun `impl Sensor for GpsSensor` yozilmagan, shuning uchun metod yo'q"
      - "`gps` mutable emas, sensorni o'qiydigan metod esa `let mut` binding talab qiladi"
      - "`read` nomi std'dagi `Read` trait'i bilan to'qnashadi va kompilyator uni yashiradi"
    answer: 1
    explain: "Trait metodlari faqat shu trait'ni implement qilgan tiplarda mavjud. Xabardagi `items from traits can only be used if the trait is implemented and in scope` aynan shuni aytadi (ikkinchi shart: trait ko'rinish doirasida bo'lishi kerak)."
  - q: "Ikki trait (`Billing`, `Telemetry`) ikkalasida ham `fn id(&self)` bor va `Vehicle` ikkalasini implement qiladi. `v.id()` nima beradi?"
    options:
      - "`impl` bloki birinchi yozilgan `Billing` trait'ining `id`si chaqiriladi"
      - "Ikkala `id` ham ketma-ket chaqirilib, natijalari birga qaytariladi"
      - "E0034 noaniqlik xatosi: `Billing::id(&v)` kabi aniq shaklda yozish kerak"
      - "Eng oxirida implement qilingan `Telemetry` trait'ining `id`si ishlaydi"
    answer: 2
    explain: "Rust noaniq holatda tanlamaydi: E0034 xatosi beradi va ikki variant uchun tuzatishni ko'rsatadi. Fully qualified sintaksis (`<Tip as Trait>::metod`) aynan shu uchun mavjud."
  - q: "`trait Alarm: Sensor { fn threshold(&self) -> f64; fn is_alert(&self) -> bool { self.read() > self.threshold() } }`. `self.read()` shu yerda nima uchun ishlaydi?"
    options:
      - "`read` `Alarm` trait'ining o'zida yashirin e'lon qilingan metod hisoblanadi"
      - "Supertrait: `Alarm`ni implement qilgan tip `Sensor`ni ham implement qilgan"
      - "Default metod tipda mavjud har qanday trait metodini bound'siz chaqira oladi"
      - "Default tana kompilyatsiyada tekshirilmaydi, `read` run-time'da qidiriladi"
    answer: 1
    explain: "Supertrait talabi (`Alarm: Sensor`) `Alarm` implement qilingan har qanday tip uchun `Sensor` ham implement qilinganini kafolatlaydi, shu sababli default tana `Sensor` metodlarini chaqira oladi. Supertrait'siz bu chaqiruv E0599 bo'lardi."
  - q: "TypeScript interface'i va Rust trait'i orasidagi asosiy farq qaysi?"
    options:
      - "Farq yo'q: ikkalasi strukturaviy, ya'ni tipning shakli mos bo'lsa kifoya"
      - "Rust trait'ida default tana bo'lmaydi: har bir metodni tip o'zi yozadi"
      - "TypeScript interface'i runtime'da qoladi, Rust trait'i esa o'chib ketadi"
      - "Rust'da moslik nominal: tip trait'ni `impl Trait for Tip` bilan ochiq e'lon qiladi"
    answer: 3
    explain: "Rust trait implementatsiyasi ochiq (nominal) va alohida yoziladi. Shakli mos bo'lishi kifoya emas. Default tana mumkin, TypeScript interface'i esa kompilyatsiyadan keyin o'chib ketadi."
task:
  title: "Takroriy hisobot funksiyalarini Sensor trait'iga birlashtiring"
  prompt: |
    `fuel_report` va `temperature_report` bir xil ishni (nom va qiymatni chiqarish) ikki tip uchun alohida bajaradi. Yangi sensor qo'shilganda yana bitta funksiya yozishga to'g'ri keladi.

    `Sensor` trait'ini e'lon qiling: `name(&self) -> String`, `read(&self) -> f64` va default `describe(&self) -> String` (natija `"yoqilg'i: 41.2"` shaklida, bir xonali kasr bilan). Ikkala struct uchun implement qiling. Bitta `print_report(s: &impl Sensor)` funksiyasi ikkala funksiyani almashtirsin. Bundan tashqari `Alarm: Sensor` supertrait'ini qo'shing: `threshold(&self) -> f64` va default `is_alert(&self) -> bool` (`read()` chegaradan katta bo'lsa `true`). `Alarm`ni faqat `TemperatureSensor` uchun implement qiling (chegara 105.0).
  lang: rust
  starter: |
    struct FuelSensor {
        liters: f64,
    }

    struct TemperatureSensor {
        celsius: f64,
    }

    fn fuel_report(s: &FuelSensor) -> String {
        format!("yoqilg'i: {:.1}", s.liters)
    }

    fn temperature_report(s: &TemperatureSensor) -> String {
        format!("harorat: {:.1}", s.celsius)
    }

    fn main() {
        let fuel = FuelSensor { liters: 41.25 };
        let temp = TemperatureSensor { celsius: 88.5 };
        println!("{}", fuel_report(&fuel));
        println!("{}", temperature_report(&temp));
    }
  solution: |
    trait Sensor {
        fn name(&self) -> String;
        fn read(&self) -> f64;

        fn describe(&self) -> String {
            format!("{}: {:.1}", self.name(), self.read())
        }
    }

    trait Alarm: Sensor {
        fn threshold(&self) -> f64;

        fn is_alert(&self) -> bool {
            self.read() > self.threshold()
        }
    }

    struct FuelSensor {
        liters: f64,
    }

    struct TemperatureSensor {
        celsius: f64,
    }

    impl Sensor for FuelSensor {
        fn name(&self) -> String {
            String::from("yoqilg'i")
        }

        fn read(&self) -> f64 {
            self.liters
        }
    }

    impl Sensor for TemperatureSensor {
        fn name(&self) -> String {
            String::from("harorat")
        }

        fn read(&self) -> f64 {
            self.celsius
        }
    }

    impl Alarm for TemperatureSensor {
        fn threshold(&self) -> f64 {
            105.0
        }
    }

    fn print_report(s: &impl Sensor) {
        println!("{}", s.describe());
    }

    fn main() {
        let fuel = FuelSensor { liters: 41.25 };
        let temp = TemperatureSensor { celsius: 88.5 };
        print_report(&fuel);
        print_report(&temp);
        println!("{}", temp.is_alert());
    }
  solutionNotes: |
    - Trait umumiy xatti-harakatni bir joyda ta'riflaydi: `print_report` endi har qanday `Sensor` uchun ishlaydi va yangi sensor qo'shilganda o'zgarmaydi.
    - `describe` default tana bilan trait ichida yozilgan va required metodlarni (`name`, `read`) chaqiradi. Implement qiluvchi tiplar uni yozishi shart emas.
    - `Alarm: Sensor` supertrait talabi default `is_alert` ichida `self.read()`ni chaqirish imkonini beradi.
    - `Alarm` faqat `TemperatureSensor` uchun implement qilingan: yoqilg'i sensori uchun `is_alert()` chaqirilsa E0599 chiqadi, ya'ni ma'nosiz chaqiruv tip darajasida to'xtatiladi.
    - `&impl Sensor` parametri generic funksiyaning qisqa yozuvi, uni 25-darsda `<T: Sensor>` bilan solishtiramiz.
  checklist:
    - "`Sensor` trait'ida `name` va `read` required, `describe` default metod"
    - "`FuelSensor` va `TemperatureSensor` `Sensor`ni implement qiladi, `describe`ni takrorlamaydi"
    - "Bitta `print_report(&impl Sensor)` ikkala tip uchun ishlaydi"
    - "`Alarm: Sensor` supertrait va default `is_alert` mavjud, faqat `TemperatureSensor` uchun implement qilingan"
    - "Dastur kompilyatsiya bo'ladi va `yoqilg'i: 41.2`, `harorat: 88.5`, `false` chiqaradi"
---

## Muammo

Avtopark platformasida bir nechta tur sensor bor: yoqilg'i, harorat, GPS, eshik. Har birining ichki ma'lumoti boshqacha, lekin ularni hisobotga chiqarish, jurnalga yozish, chegaradan o'tganini tekshirish kabi umumiy amallar bir xil. Faqat struct va metodlar bilan ishlasangiz, ikki yo'ldan biri qoladi: har tur uchun alohida `fuel_report`, `temperature_report`, `gps_report` funksiyalarini yozish (kod ko'payadi, har yangi sensor yana bitta funksiya talab qiladi), yoki barcha sensorlarni bitta katta struct'ga yoki enum'ga solish (har yangi tur markaziy tipni o'zgartirishni talab qiladi).

Trait shu muammoni hal qiladi: u "bu tip nima qila oladi" degan qoidalar to'plamini nomlaydi va istalgan tip (hatto o'zingiz yozmagan tip ham) shu to'plamni bajarishini e'lon qila oladi. Natijada umumiy kod ("istalgan Sensor bilan ishlaydigan funksiya") yoziladi va tiplar bir-biridan mustaqil qoladi. TypeScript'da bu vazifani `interface` bajaradi, Go'da `interface`, C++'da abstrakt sinf yoki concept. Rust trait'i ularning har biriga o'xshash joylari bor, lekin yagona farq muhim: tip trait'ni ochiq e'lon qiladi (`impl Trait for Tip`), shakli mosligi yetarli emas.

## Asosiy g'oya

### Trait ta'rifi va implementatsiyasi

Trait metodlarning imzolarini e'lon qiladi. Tanasi yo'q metod "required" (majburiy) bo'ladi: implement qiluvchi tip uni yozishi shart. Tanasi bor metod "default" bo'ladi: tip uni o'zgartirmasa, shu tana ishlaydi.

```rust run
trait Sensor {
    fn name(&self) -> String;
    fn read(&self) -> f64;

    fn describe(&self) -> String {
        format!("{}: {:.1}", self.name(), self.read())
    }
}

struct FuelSensor {
    tank_id: u32,
    liters: f64,
}

struct TemperatureSensor {
    celsius: f64,
}

impl Sensor for FuelSensor {
    fn name(&self) -> String {
        format!("yoqilg'i #{}", self.tank_id)
    }

    fn read(&self) -> f64 {
        self.liters
    }
}

impl Sensor for TemperatureSensor {
    fn name(&self) -> String {
        String::from("harorat")
    }

    fn read(&self) -> f64 {
        self.celsius
    }

    fn describe(&self) -> String {
        format!("harorat {:.1} C (dvigatel)", self.celsius)
    }
}

fn print_report(sensor: &impl Sensor) {
    println!("{}", sensor.describe());
}

fn main() {
    let fuel = FuelSensor {
        tank_id: 2,
        liters: 41.25,
    };
    let temp = TemperatureSensor { celsius: 88.5 };

    print_report(&fuel);
    print_report(&temp);
}
```

```text
yoqilg'i #2: 41.2
harorat 88.5 C (dvigatel)
```

Kodni qismlarga ajratib o'qing:

- `trait Sensor { ... }` ichida `name` va `read` imzolari tanasiz, `describe` esa tana bilan. Default tana trait'ning boshqa metodlarini chaqirishi mumkin: `self.name()` va `self.read()` hali qaysi tip bo'lishini bilmaydi, lekin ular mavjudligi kafolatlangan.
- `impl Sensor for FuelSensor { ... }` - "FuelSensor Sensor'ni implement qiladi". Required metodlar yozilgan, `describe` yozilmagan: default ishlaydi (chiqishning birinchi qatori).
- `TemperatureSensor` `describe`ni override qilgan (ikkinchi qator). Override qilish ixtiyoriy.
- `fn print_report(sensor: &impl Sensor)` - "Sensor'ni implement qilgan istalgan tipga reference". Bu qisqa yozuvning to'liq shakli generics bo'lib, uni 25-darsda ko'ramiz. Hozircha muhimi: funksiya ichida faqat `Sensor` metodlari mavjud, shuning uchun u har qanday sensor uchun ishlaydi.

Tip o'z `impl FuelSensor { ... }` blokida (21-dars) alohida metodlarga ham ega bo'lishi mumkin: trait metodlari va inherent metodlar ikki alohida to'plam.

### Required metod yetishmasa

Required metodni yozishni unutsangiz, compiler buni kompilyatsiya bosqichida topadi:

```rust
trait Sensor {
    fn name(&self) -> String;
    fn read(&self) -> f64;
}

struct FuelSensor {
    liters: f64,
}

impl Sensor for FuelSensor {
    fn read(&self) -> f64 {
        self.liters
    }
}

fn main() {
    let s = FuelSensor { liters: 10.0 };
    println!("{}", s.read());
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0046]: not all trait items implemented, missing: `name`
  --> src/main.rs:10:1
   |
 2 |     fn name(&self) -> String;
   |     ------------------------- `name` from trait
...
10 | impl Sensor for FuelSensor {
   | ^^^^^^^^^^^^^^^^^^^^^^^^^^ missing `name` in implementation
```

`E0046`: trait'ning hamma elementlari implement qilinmagan. Xato ikki joyni birga ko'rsatadi: trait'dagi e'lon (`name` from trait) va yetishmayotgan implementatsiya (`impl Sensor for FuelSensor`). Bu Go'dagi interface bilan farq: Go'da tip interface'ni jimgina qondiradi va yetishmayotgan metod faqat tip interface kutadigan joyga berilganda xato bo'ladi (xato joyi uzoq bo'lishi mumkin). Rust'da xato implementatsiyaning o'zida chiqadi.

### Trait implement qilinmagan bo'lsa

Trait metodi faqat trait'ni implement qilgan tipda mavjud:

```rust
trait Sensor {
    fn read(&self) -> f64;
}

struct FuelSensor {
    liters: f64,
}

struct GpsSensor {
    speed: f64,
}

impl Sensor for FuelSensor {
    fn read(&self) -> f64 {
        self.liters
    }
}

fn main() {
    let gps = GpsSensor { speed: 60.0 };
    println!("{}", gps.read());
    let _ = FuelSensor { liters: 1.0 }.read();
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0599]: no method named `read` found for struct `GpsSensor` in the current scope
  --> src/main.rs:21:24
   |
 9 | struct GpsSensor {
   | ---------------- method `read` not found for this struct
...
21 |     println!("{}", gps.read());
   |                        ^^^^ method not found in `GpsSensor`
   |
   = help: items from traits can only be used if the trait is implemented and in scope
   = note: the following traits define an item `read`, perhaps you need to implement one of them:
           candidate #1: `Sensor`
           candidate #2: `std::io::Read`
```

`E0599`: `GpsSensor`da `read` degan metod yo'q. Xato matnining `help` qatori ikki shartni aytadi: trait implement qilingan bo'lishi va ko'rinish doirasida (scope) bo'lishi kerak. Ikkinchi shart modul tizimi bilan bog'liq (35-dars): trait boshqa moduldan kelsa, uni `use` bilan ko'rinadigan qilish kerak, aks holda tip implement qilgan bo'lsa ham metod "yo'q". `note` esa bir xil nomli boshqa trait'larni ham sanaydi (bu yerda std'dagi `std::io::Read`), chunki metod nomi ular bilan to'qnashishi mumkin.

## Chuqurroq: trait'larning nozik tomonlari

### O'zingizning trait'ingiz tashqi tiplarga

O'zingizning trait'ingizni istalgan tipga implement qila olasiz, hatto `u32` yoki `Vec<f64>` kabi std tiplariga ham:

```rust run
trait Describe {
    fn describe(&self) -> String;
}

impl Describe for u32 {
    fn describe(&self) -> String {
        format!("son: {self}")
    }
}

impl Describe for str {
    fn describe(&self) -> String {
        format!("matn ({} bayt): {self}", self.len())
    }
}

impl Describe for Vec<f64> {
    fn describe(&self) -> String {
        let sum: f64 = self.iter().sum();
        format!("{} ta o'lchov, yig'indi {sum:.1}", self.len())
    }
}

fn main() {
    println!("{}", 7u32.describe());
    println!("{}", "01A123BC".describe());
    println!("{}", vec![38.0, 37.5, 36.0].describe());
}
```

```text
son: 7
matn (8 bayt): 01A123BC
3 ta o'lchov, yig'indi 111.5
```

Bu Rust'ning kuchli tomonlaridan: mavjud tiplarga yangi xatti-harakat qo'shish ("extension trait"), tipning manba kodiga tegmasdan. TypeScript'dagi prototip kengaytmasi yoki Go'da mavjud tip uchun metod yozib bo'lmasligi (boshqa paket tipi uchun) bilan solishtiring. Cheklov bor: trait yoki tipdan kamida bittasi sizning crate'ingizniki bo'lishi kerak. `impl std::fmt::Display for Vec<f64>` yozib bo'lmaydi, chunki ikkalasi ham std'niki. Bu orphan rule, uni 30-darsda xatosi bilan ko'ramiz. `str` uchun implement qilish `&str` va `String` orqali ham ishlaydi, chunki `"..."` literal `&str`, metod esa avtomatik reference qo'yilganda `str`ga yetadi (21-darsdagi avtomatik referencing).

### Supertrait

Trait boshqa trait'ni talab qilishi mumkin: `trait Alarm: Sensor` "Alarm'ni implement qilgan har bir tip Sensor'ni ham implement qilgan bo'lishi shart" degani. Bu merosxo'rlik (inheritance) emas: `Alarm` `Sensor`ning ma'lumotini yoki implementatsiyasini olmaydi, faqat talab qo'yadi. Foydasi: `Alarm`ning default tanasi `Sensor` metodlarini chaqira oladi.

```rust run
trait Sensor {
    fn name(&self) -> String;
    fn read(&self) -> f64;
}

trait Alarm: Sensor {
    fn threshold(&self) -> f64;

    fn is_alert(&self) -> bool {
        self.read() > self.threshold()
    }

    fn alert_line(&self) -> String {
        format!(
            "{} = {:.1} (chegara {:.1})",
            self.name(),
            self.read(),
            self.threshold()
        )
    }
}

struct EngineTemp {
    celsius: f64,
}

impl Sensor for EngineTemp {
    fn name(&self) -> String {
        String::from("dvigatel harorati")
    }

    fn read(&self) -> f64 {
        self.celsius
    }
}

impl Alarm for EngineTemp {
    fn threshold(&self) -> f64 {
        105.0
    }
}

fn main() {
    for celsius in [92.0, 110.5] {
        let t = EngineTemp { celsius };
        println!("{} -> ogohlantirish: {}", t.alert_line(), t.is_alert());
    }
}
```

```text
dvigatel harorati = 92.0 (chegara 105.0) -> ogohlantirish: false
dvigatel harorati = 110.5 (chegara 105.0) -> ogohlantirish: true
```

Agar `Sensor` implement qilinmagan tipga `Alarm`ni implement qilmoqchi bo'lsangiz, compiler "trait bound `X: Sensor` is not satisfied" deb to'xtatadi. Ya'ni talab tip darajasida tekshiriladi, hujjatda yozilgan izoh emas.

### Trait metodlarida self shakli

Trait imzosidagi `self` shakli (`&self`, `&mut self`, `self`) xuddi oddiy metoddagi kabi ownership shartnomasi (21-dars), lekin bu yerda u umumiy kod yozuvchiga ham ta'sir qiladi: funksiya faqat o'z parametri ruxsat bergan metodlarni chaqira oladi.

```rust run
trait Sensor {
    fn read(&self) -> f64;
    fn calibrate(&mut self, offset: f64);
    fn into_raw(self) -> f64;
}

struct FuelSensor {
    liters: f64,
}

impl Sensor for FuelSensor {
    fn read(&self) -> f64 {
        self.liters
    }
    fn calibrate(&mut self, offset: f64) {
        self.liters += offset;
    }
    fn into_raw(self) -> f64 {
        self.liters
    }
}

fn adjust_and_read(sensor: &mut impl Sensor) -> f64 {
    sensor.calibrate(-0.5);
    sensor.read()
}

fn main() {
    let mut fuel = FuelSensor { liters: 41.25 };
    println!("{}", adjust_and_read(&mut fuel));
    println!("{}", fuel.into_raw());
}
```

```text
40.75
40.75
```

`adjust_and_read` `&mut impl Sensor` oladi, shuning uchun `read` (`&self`) ham, `calibrate` (`&mut self`) ham chaqiriladi, lekin `into_raw(self)` chaqirib bo'lmaydi: qiymat funksiyaga qarz berilgan, egalik berilmagan. `main` esa `fuel`ga egalik qiladi va oxirida `into_raw`ni chaqiradi. Agar parametr `&impl Sensor` bo'lsa, `calibrate` ham chaqirilmaydi:

```rust
trait Sensor {
    fn read(&self) -> f64;
    fn calibrate(&mut self, offset: f64);
}

fn adjust(sensor: &impl Sensor) -> f64 {
    sensor.calibrate(-0.5);
    sensor.read()
}

fn main() {}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0596]: cannot borrow `*sensor` as mutable, as it is behind a `&` reference
 --> src/main.rs:7:5
  |
7 |     sensor.calibrate(-0.5);
  |     ^^^^^^ `sensor` is a `&` reference, so it cannot be borrowed as mutable
  |
help: consider changing this to be a mutable reference
  |
6 | fn adjust(sensor: &impl Sensor) -> f64 {
  |                    +++
```

Xato trait'ni emas, funksiya imzosini ko'rsatadi: `&impl Sensor` "faqat o'qish" ruxsati beradi. Shu sababli trait yozayotganda har bir metod uchun eng kam huquqni tanlang: faqat o'qiydigan metod `&self` bo'lsa, uni ko'proq joyda chaqirish mumkin.

### Trait'ga yangi metod qo'shish: default va required farqi

Trait'ni kutubxona sifatida nashr etsangiz, uni boshqalar implement qiladi. Mavjud trait'ga yangi **default** metod qo'shish implementatsiyalarni buzmaydi: ular yangi metodni tayyor tanadan oladi. Yangi **required** metod qo'shish esa har bir implementatsiyani E0046 bilan buzadi. Shu sababli `describe` kabi "boshqa metodlar orqali hisoblanadigan" amallar default qilib yoziladi, majburiy qism esa iloji boricha kichik tutiladi (`Sensor`da faqat `name` va `read`). Bu semver bilan bog'liq (37-dars): required metod qo'shish major versiya o'zgarishi, default qo'shish minor o'zgarish.

### Bir xil nomli metodlar va fully qualified sintaksis

Bitta tip ikkita trait'ni implement qilsa va ikkalasida bir xil nomli metod bo'lsa, `v.id()` noaniq:

```rust
trait Billing {
    fn id(&self) -> String;
}

trait Telemetry {
    fn id(&self) -> String;
}

struct Vehicle;

impl Billing for Vehicle {
    fn id(&self) -> String {
        String::from("invoice-17")
    }
}

impl Telemetry for Vehicle {
    fn id(&self) -> String {
        String::from("device-901")
    }
}

fn main() {
    let v = Vehicle;
    println!("{}", v.id());
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0034]: multiple applicable items in scope
  --> src/main.rs:25:22
   |
25 |     println!("{}", v.id());
   |                      ^^ multiple `id` found
   |
note: candidate #1 is defined in an impl of the trait `Billing` for the type `Vehicle`
  --> src/main.rs:12:5
   |
12 |     fn id(&self) -> String {
   |     ^^^^^^^^^^^^^^^^^^^^^^
note: candidate #2 is defined in an impl of the trait `Telemetry` for the type `Vehicle`
  --> src/main.rs:18:5
   |
18 |     fn id(&self) -> String {
   |     ^^^^^^^^^^^^^^^^^^^^^^
help: disambiguate the method for candidate #1
   |
25 -     println!("{}", v.id());
25 +     println!("{}", Billing::id(&v));
   |
help: disambiguate the method for candidate #2
   |
25 -     println!("{}", v.id());
25 +     println!("{}", Telemetry::id(&v));
   |
```

Compiler tanlamaydi, yo'llarni ko'rsatadi. `self`siz funksiyalarda (associated function) esa `Trait::funksiya(...)` ko'pincha yetmaydi, chunki qaysi tip uchun ekanini aytish kerak: `<Vehicle as Telemetry>::kind()`. Bu fully qualified sintaksis:

```rust run
trait Billing {
    fn id(&self) -> String;
}

trait Telemetry {
    fn id(&self) -> String;
    fn kind() -> &'static str;
}

struct Vehicle;

impl Billing for Vehicle {
    fn id(&self) -> String {
        String::from("invoice-17")
    }
}

impl Telemetry for Vehicle {
    fn id(&self) -> String {
        String::from("device-901")
    }

    fn kind() -> &'static str {
        "gps-tracker"
    }
}

fn main() {
    let v = Vehicle;
    println!("{}", Billing::id(&v));
    println!("{}", <Vehicle as Telemetry>::id(&v));
    println!("{}", <Vehicle as Telemetry>::kind());
}
```

```text
invoice-17
device-901
gps-tracker
```

`<Tip as Trait>::metod(...)` shakli har doim ishlaydi va hech qanday noaniqlikka yo'l qo'ymaydi. Amalda ikki trait'ning to'qnashishi kam uchraydi, lekin tashqi crate'dagi trait nomi sizniki bilan mos kelishi mumkin.

### Trait'ning boshqa elementlari

Trait faqat metodlardan iborat emas. U associated function'larni (`self`siz, yuqoridagi `kind`), associated const va associated type'larni ham e'lon qila oladi. Ularning mexanikasi 28-darsda. Trait bound va generics bilan birlashganda (25-dars) umumiy kod yoziladi, `dyn Trait` bilan esa runtime'da turli tipli qiymatlar bitta ro'yxatda saqlanadi (29-dars).

## Misol: sensorlar uchun umumiy hisobot

Yuqoridagi `Sensor` va `Alarm` misollari bitta g'oyani ko'rsatadi: `Sensor` va `Alarm` trait'lari qoida, tiplar esa implementatsiya. Yangi sensor qo'shish (masalan, `DoorSensor`) uchun mavjud kodga tegish kerak emas: yangi struct va `impl Sensor for DoorSensor` yoziladi va `print_report` darrov ishlaydi. Bu "ochiq kengaytiriladigan" dizayn. Enum yondashuvi (22-23-darslar) bunga teskari: variantlar to'plami yopiq, yangi variant qo'shish markaziy tipni va barcha match'larni o'zgartirishni talab qiladi, lekin yangi operatsiya qo'shish oson. Qaysi tomonda kengayish kerakligi (yangi tiplar yoki yangi amallar) tanlovni belgilaydi.

## Qachon qo'llamaslik kerak

Faqat bitta tip bo'lsa va ikkinchisi paydo bo'lishi ehtimoli past bo'lsa, trait ortiqcha: oddiy metod yetarli. Bitta implementatsiya uchun trait yozish "kelajak uchun" abstraksiya bo'lib, o'qishni qiyinlashtiradi (Go'da "interface pollution" deb ataladigan holat bilan bir xil). Trait ikkinchi implementatsiya (yoki test uchun soxta implementatsiya) kerak bo'lganda yozilsin.

Yopiq, ma'lum variantlar to'plami uchun enum yaxshiroq (23-dars): trait yangi tiplarni tashqaridan qo'shishga ruxsat beradi, bu esa to'liq match tekshiruvini yo'qotadi. Trait'ni merosxo'rlik hierarxiyasi sifatida ishlatmang: supertrait zanjirlari chuqurlashsa, har bir yangi tip uzun talablar ro'yxatini bajarishi kerak bo'ladi. Va nihoyat, trait metodlari faqat trait ko'rinish doirasida bo'lsa topiladi; katta kodbazada bu nuqtada kutilmagan "method not found" xatolari chiqishi mumkin.

## Boshqa tillar bilan: Go va TypeScript

Go interface'i strukturaviy: tipda mos metodlar bo'lsa, u interface'ni "o'zi" qondiradi, e'lon shart emas. Bu qulay, lekin tip kutilmagan interface'ni tasodifan qondirishi va yetishmayotgan metod faqat ishlatilgan joyda ko'rinishi mumkin. Rust'da `impl Trait for Tip` ochiq va bir joyda, shuning uchun "bu tip nimalarni implement qiladi" savoliga javob topish oson. TypeScript interface'i ham strukturaviy va kompilyatsiyadan keyin o'chib ketadi (runtime'da `instanceof` ishlamaydi); Rust trait'i esa tip tizimining o'zi va dyn trait uchun runtime tuzilmasi ham mavjud (29-dars). C++'da yaqin tushuncha concept (C++20) va virtual funksiyali abstrakt sinf: Rust ikkalasini bitta trait ostida birlashtiradi va "virtual yoki yo'q" tanlovini chaqiruv joyiga (generic yoki dyn) qoldiradi (30-dars).

## Xulosa

- Trait metodlar to'plamini nomlaydi: tanasiz metod majburiy (required), tanali metod "default metod" deyiladi; default tana boshqa trait metodlarini chaqira oladi. Yangi default metod qo'shish implementatsiyalarni buzmaydi, yangi required metod buzadi.
- Tip trait'ni `impl Trait for Tip` bilan ochiq implement qiladi; required metod yetishmasa E0046, trait'ni implement qilmagan tipda metod chaqirilsa E0599.
- O'z trait'ingizni istalgan tipga (std tiplariga ham) implement qila olasiz; cheklov: trait yoki tipdan biri sizning crate'ingizniki bo'lishi shart (orphan rule, 30-dars).
- Supertrait (`trait A: B`) talab qo'yadi, meros emas: `A`ning default tanasi `B` metodlarini chaqira oladi.
- Ikki trait'ning bir xil nomli metodi E0034 beradi; `Trait::metod(&x)` yoki `<Tip as Trait>::metod(&x)` noaniqlikni yo'q qiladi.
- Trait yangi tiplar bilan kengayishga qulay, yopiq variantlar to'plami uchun esa enum; bitta implementatsiya uchun trait yozmang.
