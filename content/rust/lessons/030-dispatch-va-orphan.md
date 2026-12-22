---
n: 30
slug: dispatch-va-orphan
title: "Static va dynamic dispatch, monomorphization narxi, newtype va orphan rule"
summary: "Bitta trait'ni uch usulda ishlatish (generic, dyn, enum) va ularning narxi: monomorphization binary hajmi va kompilyatsiya vaqti, virtual chaqiruv; orphan rule (E0117), newtype naqshi va birliklarni ajratish (E0308), blanket impl va coherence (E0119)."
duration: 50
sources:
  - id: rust-book
    note: "10.1 va 10.2 (generics va monomorphization: 'Performance of Code Using Generics'), 18-bob (trait object), 20-bob: Using the Newtype Pattern to Implement External Traits"
  - id: rust-ref
    note: "Items: Implementations sahifasidagi Trait implementation coherence va Orphan rules bo'limlari (local trait/type, uncovered type parameters, fundamental types); Types: Trait objects (virtual dispatch, late binding)"
  - id: perf-book
    note: "Compile Times sahifasi, LLVM IR bo'limi: generic funksiyalar ko'p instansiyalanadi, std::fs::read'dagi ichki non-generic funksiya misoli; Inlining sahifasi: inline qarori funksiya generic ekaniga ham bog'liq"
quiz:
  - q: "`fn total<S: Sensor>(items: &[S])` uchta turli `S` bilan chaqirilgan. Debug rejimda (`nm`) nechta `total` nusxasi bo'ladi?"
    options:
      - "Bitta: trait bound tufayli qaysi tip kelgani runtime'da vtable'dan olinadi"
      - "Oltita: har tipga ikkitadan, biri ma'lumot joylashuvi, biri metod chaqiruvlari uchun"
      - "Nol: debug rejimda ham generic funksiyalar chaqiruv joyiga to'liq inline qilinadi"
      - "Uchta: har bir instansiya uchun alohida mashina kodi yasaladi (monomorphization)"
    answer: 3
    explain: "Dars misolida `show_static` uch tip bilan chaqirilib, uchta alohida simvol (`show_static::<Fuel>` va hokazo) hosil bo'ldi, `show_dyn` esa bitta. Shunday qilib generic runtime narxini nolga tushiradi, binary hajmi va kompilyatsiya vaqti bilan to'laydi."
  - q: "Quyidagilardan qaysi biri `dyn Trait`ning haqiqiy afzalligi?"
    options:
      - "Virtual chaqiruv compile'da ma'lum bo'lgani uchun generic'dan doim tezroq ishlaydi"
      - "Har bir qiymat uchun allokatsiya ham, ko'rsatkich orqali o'tish ham talab qilinmaydi"
      - "Turli tiplar bitta ro'yxatda turadi va funksiyaning bitta mashina kodi bo'ladi"
      - "Dyn compatibility cheklovlarisiz istalgan trait'ni ro'yxatda ishlatish mumkin"
    answer: 2
    explain: "Dyn ochiq to'plam va bitta kod nusxasi beradi, narxi virtual chaqiruv (inlining to'siq) va odatda heap'dagi `Box`. Tezlik haqidagi da'vo har doim o'lchovga tayanishi kerak; dyn tezroq degan umumiy qoida yo'q."
  - q: "`impl std::fmt::Display for Vec<f64>` nima uchun E0117 beradi?"
    options:
      - "Chunki `Vec<f64>` `Copy` emas, `Display` esa faqat `Copy` tiplarga yoziladi"
      - "Chunki `Display` trait'i ham, `Vec` tipi ham std'niki: orphan rule taqiqlaydi"
      - "Chunki `Display`ni faqat `#[derive]` orqali olish mumkin, qo'lda yozilmaydi"
      - "Chunki std'da `Vec<T>` uchun `Display` allaqachon bor, ikkinchi `impl` ortiqcha"
    answer: 1
    explain: "Orphan rule: implementatsiya faqat trait yoki implement qilinayotgan tiplardan kamida bittasi joriy crate'da e'lon qilingan bo'lsa ruxsat etiladi. Yechim: newtype `struct Readings(Vec<f64>)` yozib, `Display`ni o'shanga implement qilish."
  - q: "`struct Meters(f64); struct Feet(f64);` va `fn clearance(a: Meters, n: Meters)`. `clearance(Feet(120.0), Meters(27.7))` natijasi?"
    options:
      - "E0308: `Meters` kutilgan, `Feet` berilgan; birliklar o'zaro aralashtirilmaydi"
      - "Ishlaydi: ikkala tuple struct ichida `f64` bo'lgani uchun tiplar mos keladi"
      - "Ishlaydi, lekin compiler birliklar aralashgani haqida ogohlantirish chiqaradi"
      - "Runtime'da panic: `Feet` qiymatini `Meters`ga aylantirish qoidasi topilmaydi"
    answer: 0
    explain: "Newtype'lar boshqa-boshqa tiplar, ichki `f64` bir xil bo'lsa ham. Bu runtime narxisiz (size_of bir xil) xavfsizlik beradi. Konversiya kerak bo'lsa, `From<Feet> for Meters` yoziladi."
  - q: "`impl<T: Sensor> Describe for T` bor. Shu bilan birga `impl Describe for Fuel` (`Fuel: Sensor`) yozilsa nima bo'ladi?"
    options:
      - "Aniqroq bo'lgan `impl Describe for Fuel` umumiy impl'dan ustun turadi"
      - "Ikkala implementatsiya ham ishlaydi: avval umumiysi, keyin `Fuel`niki"
      - "Ogohlantirish chiqadi va `Fuel` uchun blanket implementatsiya ishlatiladi"
      - "E0119: implementatsiyalar to'qnashadi, barqaror Rust'da specialization yo'q"
    answer: 3
    explain: "Coherence qoidasi: bir tip uchun trait implementatsiyasi yagona bo'lishi kerak. `Fuel` blanket impl ostida ham, alohida impl ostida ham Describe bo'lib qoladi, shuning uchun overlap xatosi."
  - q: "Yopiq, ma'lum bo'lgan uch xil sensor to'plami uchun, ular ko'p marta tez-tez o'qiladi. Qaysi yondashuv odatda mos?"
    options:
      - "`Vec<Box<dyn Sensor>>`, chunki virtual chaqiruv har qanday to'plamda eng tez yo'l"
      - "`enum AnySensor` va `match`: allokatsiyasiz, to'liqligini compiler tekshiradi"
      - "Har sensor uchun alohida `Vec` va funksiya: enum ichida turli struct saqlab bo'lmaydi"
      - "`Vec<T>` va `T: Sensor`: generic uchala tipni bitta ro'yxatga sig'dira oladi"
    answer: 1
    explain: "Variantlar oldindan ma'lum va yopiq bo'lsa, enum eng oddiy: to'liqlik tekshiruvi, qo'shimcha heap yo'q. Tashqaridan kengaytirish kerak bo'lsa dyn, bitta tip bilan ishlansa generic mos. Tezlik haqida qaror o'lchovga tayanadi (85-dars)."
task:
  title: "Newtype'lar bilan orphan rule'ni aylanib o'ting va birliklarni ajrating"
  prompt: |
    Servisda ikki muammo bor. Birinchisi: o'lchovlar `Vec<f64>`da va ularni chop etish uchun erkin `format_readings` funksiyasi ishlatiladi; `impl Display for Vec<f64>` yozib bo'lmaydi (E0117). Ikkinchisi: `total_distance(a_km, b_miles)` kilometr va milyani to'g'ridan-to'g'ri qo'shadi.

    `Readings(Vec<f64>)` newtype'ini yozing va unga `fmt::Display` implement qiling (natija `[41.5, 38.0, 36.2]` ko'rinishida, har son bir xonali kasr bilan). `Km(f64)` va `Miles(f64)` newtype'larini yarating (`Debug`, `Clone`, `Copy`, `PartialEq`), `From<Miles> for Km` yozing (1 milya = 1.609344 km). `total_distance(a: Km, b: impl Into<Km>) -> Km` ham `Km`, ham `Miles` qabul qilsin. Eski funksiyalar kerak emas.
  lang: rust
  starter: |
    fn format_readings(items: &[f64]) -> String {
        let mut out = String::from("[");
        for (i, v) in items.iter().enumerate() {
            if i > 0 {
                out.push_str(", ");
            }
            out.push_str(&format!("{v:.1}"));
        }
        out.push(']');
        out
    }

    fn total_distance(a_km: f64, b_miles: f64) -> f64 {
        // Xato: milya km'ga aylantirilmagan
        a_km + b_miles
    }

    fn main() {
        let readings = vec![41.5, 38.0, 36.25];
        println!("{}", format_readings(&readings));
        println!("{}", total_distance(10.0, 5.0));
    }
  solution: |
    use std::fmt;

    struct Readings(Vec<f64>);

    impl fmt::Display for Readings {
        fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
            let mut out = String::from("[");
            for (i, v) in self.0.iter().enumerate() {
                if i > 0 {
                    out.push_str(", ");
                }
                out.push_str(&format!("{v:.1}"));
            }
            out.push(']');
            f.write_str(&out)
        }
    }

    #[derive(Debug, Clone, Copy, PartialEq)]
    struct Km(f64);

    #[derive(Debug, Clone, Copy, PartialEq)]
    struct Miles(f64);

    impl From<Miles> for Km {
        fn from(m: Miles) -> Km {
            Km(m.0 * 1.609344)
        }
    }

    fn total_distance(a: Km, b: impl Into<Km>) -> Km {
        Km(a.0 + b.into().0)
    }

    fn main() {
        let readings = Readings(vec![41.5, 38.0, 36.25]);
        println!("{readings}");
        println!("{:?}", total_distance(Km(10.0), Miles(5.0)));
        println!("{:?}", total_distance(Km(10.0), Km(5.0)));
    }
  solutionNotes: |
    - `Readings(Vec<f64>)` crate'ingizdagi tip, shuning uchun unga std'dagi `Display`ni implement qilish orphan rule bo'yicha ruxsat etiladi. `Vec<f64>`ning o'zi uchun mumkin emas (E0117).
    - Newtype xotirada `Vec<f64>` bilan bir xil joy egallaydi (zero-cost), faqat tip tizimida alohida.
    - `Km` va `Miles` boshqa-boshqa tiplar: `total_distance(Km(10.0), 5.0)` kompilyatsiya bo'lmaydi, birliklarni tasodifan aralashtirib bo'lmaydi (E0308).
    - `impl Into<Km>` parametri `Km` va `Miles` ikkalasini qabul qiladi (27-dars): `Miles: Into<Km>` `From<Miles> for Km` orqali bepul keladi, `Km: Into<Km>` esa reflexivlik orqali.
    - `Display` ichida `write!` o'rniga `f.write_str(&out)` ishlatilgan: u `fmt::Result` qaytaradi va `?` talab qilmaydi.
  checklist:
    - "`Readings(Vec<f64>)` newtype'i `fmt::Display`ni implement qiladi va `[41.5, 38.0, 36.2]` formatida chop etadi"
    - "`Km` va `Miles` newtype'lari mavjud, `From<Miles> for Km` 1.609344 koeffitsiyenti bilan yozilgan"
    - "`total_distance(a: Km, b: impl Into<Km>)` ham `Km`, ham `Miles` bilan ishlaydi"
    - "Erkin `format_readings` funksiyasi va f64 bilan km/milya aralashtirish yo'q"
    - "Kod kompilyatsiya bo'ladi va `Km(18.04672)` hamda `Km(15.0)` chiqaradi"
---

## Muammo

Trait va generics bilan qanday umumiy kod yozishni bildik (24-25-darslar), trait object bilan turli tiplarni bitta ro'yxatga solishni ham (29-dars). Endi amaliy savol: bitta trait uchun ikkala usul ham mumkin bo'lganda qaysi birini tanlaymiz va tanlovning narxi nima? Bu savol "dyn sekin, generic tez" kabi bir jumlali qoida bilan hal bo'lmaydi: ikkala yondashuv boshqa-boshqa narsani sotib oladi va boshqa-boshqa narsa uchun to'laydi. Shuning uchun darsning birinchi yarmi uch yondashuvni (generic, dyn, enum) bir xil trait ustida solishtiradi va narxning aniq mexanikasini ko'rsatadi.

Ikkinchi yarmi boshqa, lekin yaqin muammo: trait'larni o'zingiz yozmagan tiplarga implement qilishdagi cheklov. Boshqa kutubxonaning tipiga boshqa kutubxonaning trait'ini implement qilmoqchi bo'lsangiz, compiler to'xtatadi. Bu orphan rule, uning sababi va yechimi (newtype) ham shu darsda.

## Asosiy g'oya

### Uch xil dispatch

"Dispatch" deganda qaysi konkret funksiya chaqirilishi aniqlanishi tushuniladi. Bitta `Sensor` trait'ini uchta yo'l bilan ishlatamiz:

```rust run
use std::mem::size_of;

trait Sensor {
    fn read(&self) -> f64;
}

struct Fuel(f64);
struct Temperature(f64);

impl Sensor for Fuel {
    fn read(&self) -> f64 {
        self.0
    }
}

impl Sensor for Temperature {
    fn read(&self) -> f64 {
        self.0
    }
}

// 1. Static dispatch: har S uchun alohida nusxa
fn total_static<S: Sensor>(items: &[S]) -> f64 {
    let mut sum = 0.0;
    for s in items {
        sum += s.read();
    }
    sum
}

// 2. Dynamic dispatch: bitta nusxa, vtable orqali chaqiruv
fn total_dyn(items: &[Box<dyn Sensor>]) -> f64 {
    let mut sum = 0.0;
    for s in items {
        sum += s.read();
    }
    sum
}

// 3. Enum dispatch: yopiq to'plam, match orqali
enum AnySensor {
    Fuel(Fuel),
    Temperature(Temperature),
}

impl Sensor for AnySensor {
    fn read(&self) -> f64 {
        match self {
            AnySensor::Fuel(f) => f.read(),
            AnySensor::Temperature(t) => t.read(),
        }
    }
}

fn main() {
    let fuels = [Fuel(41.5), Fuel(12.0)];
    println!("static (Fuel):  {}", total_static(&fuels));

    let temps = [Temperature(88.5), Temperature(92.0)];
    println!("static (Temp):  {}", total_static(&temps));

    let mixed_dyn: Vec<Box<dyn Sensor>> = vec![Box::new(Fuel(41.5)), Box::new(Temperature(88.5))];
    println!("dyn (aralash):  {}", total_dyn(&mixed_dyn));

    let mixed_enum = [
        AnySensor::Fuel(Fuel(41.5)),
        AnySensor::Temperature(Temperature(88.5)),
    ];
    println!("enum (aralash): {}", total_static(&mixed_enum));

    println!("Box<dyn Sensor>: {} bayt", size_of::<Box<dyn Sensor>>());
    println!("AnySensor:       {} bayt", size_of::<AnySensor>());
}
```

```text
static (Fuel):  53.5
static (Temp):  180.5
dyn (aralash):  130
enum (aralash): 130
Box<dyn Sensor>: 16 bayt
AnySensor:       16 bayt
```

1. `total_static<S: Sensor>(items: &[S])`: static dispatch. Compiler har bir `S` uchun (`Fuel`, `Temperature`, `AnySensor`) funksiyaning alohida nusxasini yaratadi (monomorphization, 25-dars) va `s.read()` chaqiruvi shu aniq tipning funksiyasiga to'g'ridan-to'g'ri o'tadi. Cheklov: `&[S]` ichidagi hamma element bir xil tip.
2. `total_dyn(items: &[Box<dyn Sensor>])`: dynamic dispatch (29-dars). Funksiyaning bitta nusxasi bor, `s.read()` vtable'dagi function pointer orqali chaqiriladi. Elementlar turli tipda bo'lishi mumkin.
3. `AnySensor` enum'i: yopiq to'plam, `match` bilan qo'lda dispatch. `total_static::<AnySensor>` bitta tip bilan ishlaydi, aralash qiymatlar esa enum variantlari orqali ifodalanadi.

Aralash ro'yxat ikkala holatda ham bir xil natija (130) berdi. Hajm: `Box<dyn Sensor>` 16 bayt (fat pointer), `AnySensor` ham 16 bayt (tag va `f64`) bu yerda, lekin enum o'lchami eng katta variant bilan belgilanadi (22-dars) va qiymat to'g'ridan-to'g'ri `Vec` ichida turadi, `Box` esa har bir obyekt uchun alohida heap bloki.

### Monomorphization narxini ko'rish

Monomorphization'ning "har instansiya uchun nusxa" qoidasini kuzatish mumkin. Quyidagi misolda `show_static<S>` uchta tip bilan, `show_dyn(&dyn Sensor)` esa bitta funksiya sifatida uch marta chaqirilgan (`#[inline(never)]` bilan inlining'ni o'chirib):

```rust run
trait Sensor {
    fn read(&self) -> f64;
}

struct Fuel(f64);
struct Temperature(f64);
struct Gps(f64);

impl Sensor for Fuel {
    fn read(&self) -> f64 {
        self.0
    }
}

impl Sensor for Temperature {
    fn read(&self) -> f64 {
        self.0 * 2.0
    }
}

impl Sensor for Gps {
    fn read(&self) -> f64 {
        self.0 + 1.0
    }
}

#[inline(never)]
fn show_static<S: Sensor>(s: &S) -> f64 {
    s.read() * 10.0
}

#[inline(never)]
fn show_dyn(s: &dyn Sensor) -> f64 {
    s.read() * 10.0
}

fn main() {
    println!("{}", show_static(&Fuel(1.0)));
    println!("{}", show_static(&Temperature(2.0)));
    println!("{}", show_static(&Gps(3.0)));

    println!("{}", show_dyn(&Fuel(1.0)));
    println!("{}", show_dyn(&Temperature(2.0)));
    println!("{}", show_dyn(&Gps(3.0)));
}
```

```text
10
40
40
10
40
40
```

Endi ikkilik fayl simvollarini ko'ramiz. Quyidagi buyruq natijasi lokal o'lchangan (Rust 1.100.1, Linux x86_64, `rustc --edition 2024 misol.rs`, ya'ni debug rejim, `nm -C` bilan):

```text
misol::show_static::<misol::Temperature>
misol::show_static::<misol::Gps>
misol::show_static::<misol::Fuel>
misol::show_dyn
```

Uchta alohida `show_static` va bitta `show_dyn`. Bu dalil shuni ko'rsatadi: generic funksiya har tip uchun alohida mashina kodi, dyn funksiya esa bitta. Optimizatsiya yoqilganda (`-C opt-level=3`) compiler instansiyalarni inline qiladi yoki birlashtiradi, shuning uchun bu natija faqat debug rejimga tegishli; real narxni o'z loyihangizda o'lchash kerak.

Nimani sotib olamiz va nima uchun to'laymiz:

- Static dispatch (generic): chaqiruv to'g'ridan-to'g'ri, compiler funksiyani chaqiruv joyiga ochishi (inline) va optimizatsiya qilishi mumkin; kod hajmi va kompilyatsiya vaqti o'sadi. Perf Book (Compile Times, LLVM IR bo'limi) generic funksiyalar ko'pincha "dozens or even hundreds" marta instansiyalanishi va LLVM IR hajmining asosiy sababi bo'lishini yozadi va bunga qarshi usulni ko'rsatadi: generic funksiya ichidagi tip-mustaqil qismni alohida ichki funksiyaga chiqarish (`std::fs::read` aynan shunday yozilgan: tashqi `read<P: AsRef<Path>>` faqat `path.as_ref()`ni chaqiradi, ish `inner(&Path)`da).
- Dynamic dispatch: kod bitta nusxada; chaqiruv vtable orqali, compiler odatda konkret tipni bilmagani uchun uni inline qila olmaydi. Elementlar odatda heap'da alohida bloklar. Foydasi: turli tiplar bitta ro'yxatda, ochiq kengayish.
- Enum: allokatsiyasiz va to'liq tekshiriladigan, lekin variantlar to'plami yopiq.

Qaror yo'l-yo'rig'i:

```mermaid
flowchart TD
    A["Trait'ni ishlatish kerak"] --> B{"Elementlar turli tipdami?"}
    B -- "yo'q, bitta tip" --> C["Generic (static dispatch)"]
    B -- "ha" --> D{"Tiplar to'plami yopiq va ma'lummi?"}
    D -- "ha" --> E["enum"]
    D -- "yo'q, ochiq" --> F["dyn Trait"]
```

"Qaysi tezroq" degan savolga umumiy javob yo'q: u inlining, keshdan foydalanish va ish yukiga bog'liq. Tezlik qarori uchun o'lchang (benchmark, 85-dars).

## Chuqurroq: orphan rule, newtype va blanket impl

### Orphan rule

Trait'ni tipga implement qilishdagi qoida (Reference, Orphan rules): implementatsiya faqat trait yoki implement qilinayotgan tiplardan kamida bittasi joriy crate'da e'lon qilingan bo'lsagina ruxsat etiladi. Aks holda "yetim" (orphan) implementatsiya bo'lardi. Reference sababini ham yozadi: agar ruxsat etilsa, ikki crate bir trait'ni bir tipga turlicha implement qilishi va qaram bo'lgan crate yangilanganda kompilyatsiya buzilishi mumkin; qoida kutubxona muallifiga o'z trait'iga yangi implementatsiyalar qo'shish erkinligini ham beradi.

```rust
use std::fmt;

impl fmt::Display for Vec<f64> {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{} ta o'lchov", self.len())
    }
}

fn main() {
    println!("{}", vec![41.5, 38.0]);
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0117]: only traits defined in the current crate can be implemented for types defined outside of the crate
 --> src/main.rs:3:1
  |
3 | impl fmt::Display for Vec<f64> {
  | ^^^^^^^^^^^^^^^^^^^^^^--------
  |                       |
  |                       `Vec` is not defined in the current crate
  |
  = note: impl doesn't have any local type before any uncovered type parameters
  = note: for more information see https://doc.rust-lang.org/reference/items/implementations.html#orphan-rules
  = note: define and implement a trait or new type instead
```

`E0117`: `Display` ham, `Vec` ham std'niki. Xabarda `Vec` `not defined in the current crate` deb belgilangan va yechim keltirilgan: "define and implement a trait or new type instead". Qoidaning aniqroq shakli (Reference): trait mahalliy bo'lsa, ruxsat; aks holda tiplardan kamida bittasi mahalliy bo'lishi va undan oldin "uncovered" (ochiq) tip parametri kelmasligi shart. Bundan tashqari `Box<LocalType>` kabi "fundamental" tiplar mahalliy hisoblanadi. API guidelines (C-COMMON-TRAITS, 26-dars) shu sababli kutubxona muallifi o'z tiplariga umumiy trait'larni oldindan implement qilishi kerakligini aytadi: qaram crate buni keyin qo'sha olmaydi.

### Newtype

Yechim: o'zingizning kichik struct'ingiz bilan tashqi tipni o'rab oling. Bu newtype naqshi (21-darsdagi tuple struct):

```rust run
use std::fmt;
use std::mem::size_of;

struct Readings(Vec<f64>);

impl fmt::Display for Readings {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{} ta o'lchov", self.0.len())
    }
}

#[derive(Debug, Clone, Copy, PartialEq)]
struct Meters(f64);

#[derive(Debug, Clone, Copy, PartialEq)]
struct Feet(f64);

impl From<Feet> for Meters {
    fn from(f: Feet) -> Meters {
        Meters(f.0 * 0.3048)
    }
}

fn braking_distance(speed_kmh: f64) -> Meters {
    Meters(speed_kmh * speed_kmh / 130.0)
}

fn clearance(available: Meters, needed: Meters) -> Meters {
    Meters(available.0 - needed.0)
}

fn main() {
    let r = Readings(vec![41.5, 38.0, 36.25]);
    println!("{r}");

    let needed = braking_distance(60.0);
    let available: Meters = Feet(120.0).into();
    println!("kerak {:.1} m, bor {:.1} m", needed.0, available.0);
    println!("zaxira {:.1} m", clearance(available, needed).0);

    println!("Vec<f64>: {} bayt", size_of::<Vec<f64>>());
    println!("Readings: {} bayt", size_of::<Readings>());
    println!(
        "Meters:   {} bayt, f64: {} bayt",
        size_of::<Meters>(),
        size_of::<f64>()
    );
}
```

```text
3 ta o'lchov
kerak 27.7 m, bor 36.6 m
zaxira 8.9 m
Vec<f64>: 24 bayt
Readings: 24 bayt
Meters:   8 bayt, f64: 8 bayt
```

`Readings(Vec<f64>)` sizning crate'ingizdagi tip, shuning uchun `Display` implement qilinadi. `Readings` va `Vec<f64>` xotirada bir xil (24 bayt) va `Meters` `f64` bilan bir xil (8 bayt): newtype zero-cost, "o'rash" faqat tip tizimida bor. Newtype uchta maqsadga xizmat qiladi:

1. Orphan rule'ni aylanib o'tish (yuqorida).
2. Tip xavfsizligi: bir xil ichki tipli, lekin ma'nosi boshqa qiymatlarni ajratish (id'lar, birliklar, tekshirilgan satrlar). `Meters` va `Feet` ni aralashtirib bo'lmaydi:

```rust
struct Meters(f64);
struct Feet(f64);

fn clearance(available: Meters, needed: Meters) -> Meters {
    Meters(available.0 - needed.0)
}

fn main() {
    let available = Feet(120.0);
    let needed = Meters(27.7);
    let spare = clearance(available, needed);
    println!("{}", spare.0);
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0308]: mismatched types
  --> src/main.rs:11:27
   |
11 |     let spare = clearance(available, needed);
   |                 --------- ^^^^^^^^^ expected `Meters`, found `Feet`
   |                 |
   |                 arguments to this function are incorrect
   |
note: function defined here
  --> src/main.rs:4:4
   |
 4 | fn clearance(available: Meters, needed: Meters) -> Meters {
   |    ^^^^^^^^^ -----------------
```

`E0308`: `Meters` kutilgan, `Feet` berildi. Birliklarni (metr va fut, km va milya) almashtirib yuborish real servislarda tez-tez uchraydigan jim xato; Rust'da u compile vaqtida to'xtatiladi. Konversiya kerak bo'lsa, `From<Feet> for Meters` (27-dars) yoziladi va o'tish ochiq bo'ladi.

3. Implementatsiyani yashirish (API guidelines C-NEWTYPE-HIDE): kutubxona ichki tipni o'zgartirsa ham tashqi API buzilmaydi, chunki foydalanuvchi faqat newtype bilan ishlaydi.

Narxi: ichki tipning metodlari avtomatik ko'rinmaydi (`readings.len()` yo'q, `readings.0.len()` kerak); har birini qo'lda ulash yoki `Deref` implement qilish (48-dars) kerak. `Deref`ni newtype'da ommaviy ishlatish noodatiy deb hisoblanadi, chunki u ichki tipning butun API'sini ochib, newtype maqsadini (cheklash) buzadi. `derive` ham o'z-o'zidan ishlamaydi: `Readings` uchun `Debug`, `Clone`, `PartialEq` alohida derive qilinadi.

### Blanket impl va coherence

Trait'ni "shu bound'ga javob beradigan hamma tipga" implement qilish mumkin: `impl<T: Sensor> Describe for T`. Bunday implementatsiya blanket impl deb ataladi (26-darsdagi `ToString` ham shunday):

```rust run
trait Sensor {
    fn name(&self) -> String;
    fn read(&self) -> f64;
}

trait Describe {
    fn describe(&self) -> String;
}

impl<T: Sensor> Describe for T {
    fn describe(&self) -> String {
        format!("{} = {:.1}", self.name(), self.read())
    }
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
}

impl Sensor for Temperature {
    fn name(&self) -> String {
        String::from("harorat")
    }

    fn read(&self) -> f64 {
        self.0
    }
}

fn main() {
    println!("{}", Fuel(41.25).describe());
    println!("{}", Temperature(88.5).describe());
}
```

```text
yoqilg'i = 41.2
harorat = 88.5
```

`Describe` bitta marta yozildi, lekin `Sensor`ni implement qilgan har tipda bor. Reference bunday implementatsiyani cheklaydi: ikkita implementatsiya bitta tip uchun mos kelsa (overlap), kompilyatsiya xatosi:

```rust
trait Sensor {
    fn read(&self) -> f64;
}

trait Describe {
    fn describe(&self) -> String;
}

impl<T: Sensor> Describe for T {
    fn describe(&self) -> String {
        format!("{:.1}", self.read())
    }
}

struct Fuel(f64);

impl Sensor for Fuel {
    fn read(&self) -> f64 {
        self.0
    }
}

impl Describe for Fuel {
    fn describe(&self) -> String {
        String::from("yoqilg'i")
    }
}

fn main() {
    println!("{}", Fuel(1.0).describe());
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0119]: conflicting implementations of trait `Describe` for type `Fuel`
  --> src/main.rs:23:1
   |
 9 | impl<T: Sensor> Describe for T {
   | ------------------------------ first implementation here
...
23 | impl Describe for Fuel {
   | ^^^^^^^^^^^^^^^^^^^^^^ conflicting implementation for `Fuel`
```

`E0119`: `Fuel` blanket impl ostida ham `Describe`, shu bilan birga alohida implementatsiya ham bor. Barqaror Rust'da "specialization" (maxsusroq implementatsiya umumiyni bekor qilishi) yo'q, shuning uchun bunday ikkalasi birga bo'lmaydi. Reference'ga ko'ra, orphan va overlap tekshiruvlari birgalikda coherence deb ataladi: har bir (trait, tip) juftligi uchun implementatsiya yagona. Blanket impl kutubxona API'ni kengaytirish uchun juda kuchli, lekin keyinchalik uni qo'shish boshqalarning kodini buzishi mumkin (37-dars), shuning uchun u ehtiyotkorlik bilan yoziladi.

## Misol: o'lchovlar va birliklar

Topshiriqdagi eski kod ikki holatni ko'rsatadi: `Vec<f64>` bilan ishlash (chop etish uchun erkin funksiya) va `f64` bilan masofa qo'shish (km va milya aralashtirilgan: `10.0 + 5.0` jimgina noto'g'ri `15`). Yechim: `Readings(Vec<f64>)` `Display`ni oladi va `Km`/`Miles` ajratiladi. `total_distance(a: Km, b: impl Into<Km>)` imzosi bir qatorda uch narsani aytadi: birinchi argument aniq `Km`, ikkinchisi `Km`ga aylanadigan har qanday tip, qaytariladigan qiymat `Km`. Compiler endi `total_distance(Km(10.0), 5.0)` kabi ma'nosiz chaqiruvni qabul qilmaydi.

## Qachon qo'llamaslik kerak

`dyn`ni "kelajakda boshqa tip kerak bo'lishi mumkin" xavotiri bilan ishlatmang: bitta tip bilan ishlayotgan bo'lsangiz, generic yoki oddiy tip yetarli. Aksincha, generic'ni har joyda ishlatish ham xato: har funksiya `<T: A + B + C>` bilan to'lsa, kompilyatsiya sekinlashadi va xato xabarlari o'qilmaydigan bo'ladi; ichki, performance-kritik bo'lmagan joylarda `&dyn Trait` oddiy va yetarli. Plugin tizimi, tashqi crate'lar tomonidan kengaytiriladigan API, bir ro'yxatdagi aralash tiplar uchun dyn tabiiy.

Newtype hamma narsa uchun ham shart emas. Har bir `u32` ni newtype qilish kodni ko'paytiradi (konversiya, derive, forwarding). Foydali joylari: id'lar, pul va birliklar, tekshirilgan qiymatlar, orphan rule to'sig'i. Blanket impl'ni har trait uchun yozmang: u kelajakdagi o'zgarishlarni cheklaydi (har yangi implementatsiya overlap xavfi), shuning uchun faqat trait'ning o'zi shu kafolatni bersa (masalan, "har `Display`ga `ToString`").

## Boshqa tillar bilan: TypeScript, Go va C++

TypeScript'da interface strukturaviy: obyekt shakli mos bo'lsa yetarli, shuning uchun orphan rule tushunchasi yo'q. Go'da boshqa paketning tipiga metod qo'shib bo'lmaydi: bu cheklov Rust orphan rule'iga yaqin, yechim ham o'xshash (o'z tipingiz bilan o'rash yoki embedding). C++'da shablon va virtual funksiya orasidagi tanlov Rust'dagi static/dyn tanlovining aynan o'zi: shablon (monomorphization) tez va hajmli, virtual (vtable) bitta nusxa va indirect; farq shundaki, Rust'da ikkala usul bitta trait'dan keladi va chaqiruv joyida tanlanadi, class ierarxiyasini oldindan rejalash shart emas.

## Xulosa

- Static dispatch (generic) har tip uchun alohida kod: to'g'ridan-to'g'ri chaqiruv va inlining imkoni, lekin binary hajmi va kompilyatsiya vaqti o'sadi (debug rejimda uch tip uchun uch nusxa o'lchandi).
- Dynamic dispatch (`dyn`) bitta kod nusxasi va vtable orqali chaqiruv: turli tiplar bitta ro'yxatda, ochiq kengayish, lekin odatda inlining yo'q va heap bloklari.
- Yopiq, oldindan ma'lum to'plam uchun enum odatda eng oddiy: allokatsiyasiz, match to'liqligi tekshiriladi. Tezlik haqidagi har qanday da'voni o'lchang.
- Orphan rule: implementatsiya uchun trait yoki tiplardan biri joriy crate'niki bo'lishi shart (E0117); sababi: bog'liq crate'lar orasidagi to'qnashuvlardan saqlanish.
- Newtype (`struct Readings(Vec<f64>)`) zero-cost: orphan rule'ni aylanib o'tadi, bir xil ichki tipli qiymatlarni ajratadi (E0308) va implementatsiyani yashiradi; metodlar avtomatik ko'rinmaydi.
- Blanket impl (`impl<T: Bound> Trait for T`) kuchli, lekin coherence qoidasi overlapni taqiqlaydi (E0119); barqaror Rust'da specialization yo'q.
