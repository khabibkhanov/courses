---
n: 11
slug: copy-clone
title: "Copy va Clone: qachon nusxa olinadi"
summary: "Nega let b = a butun son uchun nusxa, String uchun esa move: Copy trait'i, Clone trait'i, ularning farqi, derive qoidalari (E0204, E0184), reference'da .clone() tuzog'i va clone'ni compiler xatosini o'chirish uchun emas, ongli qaror sifatida ishlatish."
duration: 40
sources:
  - id: rust-book
    note: "Ch. 4.1 What Is Ownership?: Stack-Only Data: Copy va Variables and Data Interacting with Clone bo'limlari; Appendix C: Derivable Traits"
  - id: rust-std
    note: "std::marker::Copy (Copy va Clone farqi, qaysi tip Copy bo'la olmaydi, When should my type be Copy?) va std::clone::Clone (supertrait munosabati)"
  - id: api-guidelines
    note: "Interoperability bo'limi: C-COMMON-TRAITS (tiplar umumiy trait'larni, jumladan Copy va Clone'ni implement qilishi)"
quiz:
  - q: |
      Quyidagi kod kompilyatsiya bo'ladimi?

      ```rust
      let km: u32 = 120;
      let b = km;
      println!("{km} {b}");
      ```
    options:
      - "Yo'q: `let b = km;` qiymatni `b`ga ko'chiradi (E0382)"
      - "Yo'q: `km`ni println!'da `b` bilan birga o'qib bo'lmaydi"
      - "Faqat `let b = km.clone();` yozilsa kompilyatsiya bo'ladi"
      - "Ha: u32 Copy tip, assignment undan bitwise nusxa oladi"
    answer: 3
    explain: "Butun sonlar stack'da turadigan oddiy qiymatlar va Copy trait'ini implement qiladi. Assignment ularni bitwise nusxalaydi, shuning uchun ikkala o'zgaruvchi mustaqil yashaydi. String uchun esa nusxa implicit bo'lmaydi: bufer heap'da va ikki egali bo'lib qolardi."
  - q: "Nega `#[derive(Clone, Copy)]` quyidagi struct'da xato beradi?\n\n```rust\nstruct Qurilma { id: u32, nom: String }\n```"
    options:
      - "`derive(Copy)` faqat enum'larda ishlaydi, struct uchun qo'lda impl yoziladi"
      - "E0204: `String` Copy emas, `Copy` esa barcha maydonlarning Copy bo'lishini talab qiladi"
      - "Clone va Copy'ni bitta `derive` ro'yxatida birga yozishga ruxsat berilmaydi"
      - "`u32` maydoni Copy emas, shu sabab butun struct ham Copy bo'la olmaydi"
    answer: 1
    explain: "Copy bitwise nusxa degani. String maydoni heap'ga pointer saqlaydi, bitwise nusxa ikkinchi egani yaratib double free'ga olib kelardi, shuning uchun compiler E0204 beradi va String maydonini ko'rsatadi. Clone va Copy birga derive qilinadi (Copy uchun Clone supertrait shart)."
  - q: "`#[derive(Clone)] struct Yozuv { id: u32 }` (Copy yo'q). `fn nusxa(y: &Yozuv) -> Yozuv { y.clone() }` ni yozsak nima bo'ladi?"
    options:
      - "Kompilyatsiya bo'ladi: derive qilingan `clone` metodi yangi Yozuv qaytaradi"
      - "E0382: `y.clone()` reference ortidagi Yozuv qiymatini ko'chirib oladi"
      - "Run-time panic: Copy bo'lmagan tipni reference orqali nusxalab bo'lmaydi"
      - "E0308: Copy bo'lmagani uchun `y.clone()` yana `&Yozuv` qaytarib beradi"
    answer: 0
    explain: "Yozuv Clone implement qilgani uchun `y.clone()` method resolution'da Yozuv::clone ni topadi va Yozuv qaytaradi. E0308 faqat Clone yo'q bo'lganda chiqadi: unda `&Yozuv` (Copy) nusxalanadi va tip mos kelmaydi. Shuning uchun derive'ni unutmaslik muhim."
  - q: "`let a = vec![String::from(\"x\"), String::from(\"y\")]; let b = a.clone();` da nechta heap ajratmasi (allocation) bo'ladi?"
    options:
      - "0: faqat Vec sarlavhasi nusxalanadi, buferlar esa umumiy bo'ladi"
      - "1: faqat Vec buferi yangi, String buferlari umumiy qoladi"
      - "3: bitta yangi Vec buferi, yana har bir String uchun bittadan"
      - "2: String'lar uchun ikkita, Vec buferi esa qayta ishlatiladi"
    answer: 2
    explain: "Vec::clone elementlarni bitta-bitta clone qiladi: yangi Vec buferi (1) va har bir String::clone uchun o'z buferi (2). Jami 3 ta. Clone chuqur nusxa va uning narxi ma'lumot hajmiga bog'liq. Shuning uchun u explicit: `.clone()` chaqiruvi kodda ko'rinib turadi."
  - q: "Quyidagilardan qaysi biri Copy bo'la OLMAYDI?"
    options:
      - "`(u32, f64, bool)` ko'rinishidagi tuple"
      - "`&Reading` ko'rinishidagi shared reference"
      - "`[u8; 16]` ko'rinishidagi baytlar massivi"
      - "`Drop` implement qilingan struct (`Soket`)"
    answer: 3
    explain: "Drop implement qilgan tip Copy bo'la olmaydi (E0184): nusxa har safar alohida drop chaqirishni talab qilardi, Copy esa tushunarsiz bitwise nusxa. Shared reference (`&T`), Copy tiplardan iborat tuple va massiv Copy."
  - q: "Servisda `sensor_nomi.clone()` ni faqat E0382 xatosini yo'qotish uchun qo'ydingiz. Bu qaror haqida qaysi gap to'g'ri?"
    options:
      - "To'g'ri: matnni clone qilish deyarli bepul, E0382 uchun bu standart yechim"
      - "Avval reference bilan uzatish imkonini ko'ring: clone har safar heap'dan joy ajratadi"
      - "Noto'g'ri: clone asl matnga bog'liq qoladi va uni keyin buzishi mumkin"
      - "Faqat release profilida maqbul, chunki u yerda ajratma optimallashib ketadi"
    answer: 1
    explain: "Clone ishlaydi va xavfsiz, lekin xarajati bor (ajratish va nusxalash), va ko'pincha dizayn signalini yashiradi: funksiya egalik olishi shart emasdir. Rust'da clone yomon emas, lekin 'compiler jim bo'lsin' uchun qo'yilgan clone yomon. Ongli qaror: nusxa kerakmi yoki qarz yetarlimi?"
task:
  title: "Keraksiz clone'larni olib tashlash"
  prompt: |
    Avtopark monitoring platformasida safar (`Trip`) yoqilg'i o'qishlaridan iborat. Starter kodda barcha tiplar faqat `Clone`, shuning uchun kod hamma joyda `.clone()` bilan to'lib ketgan, shu jumladan har bir o'qishni olishda ham.

    Vazifa:
    1. `Reading` faqat Copy tiplardan iborat, uni `Copy` qiling va undagi `.clone()` chaqiruvlarini olib tashlang.
    2. `max_litr` o'qishlar ro'yxatini egalik bilan olishi shart emas: `&[Reading]` qabul qilsin (reference - 12-darsda batafsil), shunda `trip.readings.clone()` kerak bo'lmaydi.
    3. `Trip` Copy bo'la olmaydi (String va Vec bor). Arxiv nusxasi uchun faqat bitta `.clone()` qolsin va arxiv asl safardan mustaqil ekanini isbotlang.
  lang: rust
  starter: |
    #[derive(Debug, Clone)]
    struct Reading {
        sensor: u32,
        litr: f64,
    }

    #[derive(Debug, Clone)]
    struct Trip {
        plate: String,
        readings: Vec<Reading>,
    }

    fn max_litr(readings: Vec<Reading>) -> f64 {
        let mut max = 0.0;
        for r in readings {
            if r.litr > max {
                max = r.litr;
            }
        }
        max
    }

    fn main() {
        let trip = Trip {
            plate: String::from("01A123BC"),
            readings: vec![
                Reading {
                    sensor: 1,
                    litr: 40.5,
                },
                Reading {
                    sensor: 2,
                    litr: 38.0,
                },
            ],
        };
        let max = max_litr(trip.readings.clone());
        let first = trip.readings[0].clone();
        println!("max = {max}, birinchi sensor = {}", first.sensor);

        let mut arxiv = trip.clone();
        arxiv.plate.push_str("-arxiv");
        println!("{} / {}", trip.plate, arxiv.plate);
    }
  solution: |
    #[derive(Debug, Clone, Copy)]
    struct Reading {
        sensor: u32,
        litr: f64,
    }

    #[derive(Debug, Clone)]
    struct Trip {
        plate: String,
        readings: Vec<Reading>,
    }

    fn max_litr(readings: &[Reading]) -> f64 {
        let mut max = 0.0;
        for r in readings {
            if r.litr > max {
                max = r.litr;
            }
        }
        max
    }

    fn main() {
        let trip = Trip {
            plate: String::from("01A123BC"),
            readings: vec![
                Reading {
                    sensor: 1,
                    litr: 40.5,
                },
                Reading {
                    sensor: 2,
                    litr: 38.0,
                },
            ],
        };
        let max = max_litr(&trip.readings);
        let first = trip.readings[0];
        println!("max = {max}, birinchi sensor = {}", first.sensor);

        let mut arxiv = trip.clone();
        arxiv.plate.push_str("-arxiv");
        println!("{} / {}", trip.plate, arxiv.plate);
        assert_eq!(trip.plate, "01A123BC");
        assert_eq!(arxiv.plate, "01A123BC-arxiv");
        assert_eq!(trip.readings.len(), 2);
    }
  solutionNotes: |
    - `Reading` maydonlari (`u32`, `f64`) Copy, shuning uchun `#[derive(Clone, Copy)]` ishlaydi. Endi `trip.readings[0]` ifodasi Vec ichidan qiymatni nusxalab oladi (Copy bo'lmasa bu E0507 edi).
    - `max_litr(&trip.readings)`: `&Vec<Reading>` `&[Reading]` ga avtomatik aylanadi (deref coercion, 14-dars). Funksiya buferni nusxalamaydi va egalik olmaydi.
    - `Trip`da `String` va `Vec` bor: Copy bo'la olmaydi (E0204). Mustaqil nusxa uchun `trip.clone()` yagona to'g'ri yo'l: u plate'ning yangi buferini va readings'ning yangi buferini ajratadi.
    - Asert'lar arxivni o'zgartirish asl safarga ta'sir qilmasligini tasdiqlaydi.
  checklist:
    - "`Reading` `Copy` derive qiladi va kodda `Reading` uchun `.clone()` yo'q"
    - "`max_litr` `&[Reading]` qabul qiladi"
    - "Faqat bitta `.clone()` qolgan: `Trip` arxivi uchun"
    - "Arxiv plate'ini o'zgartirish asl safar plate'iga ta'sir qilmaydi"
---

## Muammo

10-darsdan keyin quyidagi savol tabiiy: `let b = a;` String uchun egalikni ko'chiradi, lekin shu kod butun son bilan jimgina ishlaydi.

```rust run
fn main() {
    let a: u32 = 120;
    let b = a;
    println!("{a} {b}");
}
```

```text
120 120
```

Ikkala o'zgaruvchi yashaydi. Demak Rust'da assignment ba'zi tiplar uchun nusxa, boshqalar uchun move. Bu farq nima bilan belgilanadi? Va String'ning mustaqil nusxasi kerak bo'lsa nima qilish kerak? Bu savollarga javob bermasangiz, ikki xil yomon odatga tushasiz: "E0382 chiqsa `.clone()` qo'shaman" (xarajatni bilmasdan) yoki "nega `u32` ga ruxsat, `String`ga yo'q" deb tushunmay jang qilish. Dars shu ikki trait'ni, `Copy` va `Clone`ni ajratadi.

## Asosiy g'oya

### Copy: implicit bitwise nusxa

`Copy` - belgi (marker) trait: uning metodi yo'q. Tip uni implement qilsa, compiler assignment, funksiyaga uzatish va qaytarishda qiymatni **move qilmaydi, nusxalaydi**: baytlarni bitwise ko'chiradi va asl qiymat yaroqli qoladi. std hujjati buni aniq aytadi: Copy xatti-harakati o'zgartirilmaydi, u har doim oddiy bitwise nusxa.

Copy bo'lgan tiplar:

- barcha butun va suzuvchi nuqtali sonlar, `bool`, `char`;
- shared reference `&T` (T Copy bo'lishidan qat'i nazar);
- Copy tiplardan iborat tuple va massivlar, funksiya pointer'lari;
- o'zingiz `#[derive(Clone, Copy)]` bilan belgilagan struct va enum'lar.

Copy **bo'lmagan** tiplar: `String`, `Vec<T>`, `Box<T>` (heap'ga egalik qiladiganlar), `&mut T` (mutable reference, 12-dars) va `Drop` implement qilgan har qanday tip. Sabab oddiy: bu tiplarda bitwise nusxa ikkita "egasi" bor bo'lgan qiymat hosil qilardi. std hujjatidagi misol: `String`ni bitwise nusxalash faqat pointer'ni nusxalaydi va double free'ga olib keladi. Shu uchun String Clone, lekin Copy emas.

### Clone: explicit va chuqur nusxa

`Clone` trait'i `clone()` metodini beradi. U har doim **explicit** (kodda `.clone()` ko'rinadi) va tip o'zi nusxalashni qanday bajarishini hal qiladi. `String::clone` yangi heap buferi ajratadi va baytlarni ko'chiradi. Hujjat farqni shunday qo'yadi: Copy implicit va arzon, Clone esa explicit va qimmat bo'lishi mumkin.

```mermaid
flowchart TB
    subgraph C["Copy: let b = a (u32)"]
        direction LR
        Ca["a = 120"]
        Cb["b = 120"]
    end
    subgraph M["Move: let b = a (String)"]
        direction LR
        Ma["a: yaroqsiz"]
        Mb["b (ptr, len, cap)"] --> MH["heap bufer"]
    end
    subgraph K["Clone: let b = a.clone()"]
        direction LR
        Ka["a (ptr, len, cap)"] --> KH1["heap bufer 1"]
        Kb["b (ptr, len, cap)"] --> KH2["heap bufer 2 (nusxa)"]
    end
    C --> M --> K
```

`Clone` Copy'ning **supertrait**'i: Copy tip albatta Clone ham bo'lishi kerak, shuning uchun doim `#[derive(Clone, Copy)]` yoziladi. Copy tip uchun `clone()` oddiy `*self`ga teng bo'lishi kerak: qo'shimcha xatti-harakat bo'lmaydi.

### derive va uning qoidalari

`#[derive(Clone, Copy)]` compiler'dan trait'ni avtomatik implement qilishni so'raydi. (`derive` atributi 26-darsda batafsil.) Copy uchun qoida: **barcha maydonlar Copy bo'lishi shart**. Bu kod kompilyatsiya bo'lmaydi:

```rust
#[derive(Clone, Copy)]
struct Qurilma {
    id: u32,
    nom: String,
}

fn main() {
    let q = Qurilma {
        id: 1,
        nom: String::from("truck"),
    };
    let w = q;
    println!("{} {}", q.id, w.nom);
}
```

```text
error[E0204]: the trait `Copy` cannot be implemented for this type
 --> src/main.rs:2:8
  |
1 | #[derive(Clone, Copy)]
  |                 ---- in this derive macro expansion
2 | struct Qurilma {
  |        ^^^^^^^
3 |     id: u32,
4 |     nom: String,
  |     ----------- this field does not implement `Copy`
```

Xabar aynan maydonni ko'rsatadi: `this field does not implement `Copy``. Tuzatish variantlari: `Copy`ni olib tashlab faqat `Clone` qoldirish (va `let w = q.clone()`), yoki `nom`ni `&'static str` kabi Copy tipga almashtirish (18-darsda `'static`).

`Drop` implement qilgan tip ham Copy bo'la olmaydi. Bu kod kompilyatsiya bo'lmaydi:

```rust
#[derive(Clone, Copy)]
struct Soket {
    port: u16,
}

impl Drop for Soket {
    fn drop(&mut self) {
        println!("yopildi {}", self.port);
    }
}

fn main() {
    let s = Soket { port: 80 };
    let _t = s;
}
```

```text
error[E0184]: the trait `Copy` cannot be implemented for this type; the type has a destructor
 --> src/main.rs:2:8
  |
1 | #[derive(Clone, Copy)]
  |                 ---- in this derive macro expansion
2 | struct Soket {
  |        ^^^^^ `Copy` not allowed on types with destructors
  |
note: destructor declared here
 --> src/main.rs:7:5
  |
7 |     fn drop(&mut self) {
  |     ^^^^^^^^^^^^^^^^^^
```

E0184 mantiqiy: Copy nusxa har safar yangi egani yaratadi, har bir egaga esa `drop`ni chaqirish kerak bo'lardi, bu "bitta ega, bitta drop" qoidasi (10-dars) bilan to'qnashadi.

## Chuqurroq: nusxa narxi va tuzoqlar

### Copy "arzon" degani emas

Copy bitwise nusxa, lekin "bitwise" katta bo'lishi mumkin. `[u8; 4096]` Copy, va uni funksiyaga qiymat bilan uzatsangiz har safar 4096 bayt ko'chadi (9-darsdagi stack haqida eslang). Standart kutubxona hujjati qoida beradi: tipingiz Copy bo'la olsa, odatda uni Copy qilish kerak (API Guidelines ham common trait'larni implement qilishni tavsiya etadi). Lekin ikkita ogohlantirish bor. Birinchisi, kichik bo'lmagan tiplarda uzatishni reference bilan qilish ma'qul. Ikkinchisi, **Copy API'ning bir qismi**: bugun Copy qilib, keyin maydon sifatida `String` qo'shsangiz, Copy'ni olib tashlashingiz kerak va bu kutubxonangizni ishlatuvchilar uchun breaking change. Kelajakda o'zgarishi mumkin bo'lgan tipni Copy qilmay turish oqilona.

### Move va Copy: bir xil bitlar, boshqa qoidalar

Mashina darajasida move ham bitwise nusxa: `String` sarlavhasi (24 bayt) yangi joyga ko'chadi. Farq mashina kodida emas, compiler'ning tahlilida. Copy tipda asl qiymat "tirik" deb hisoblanadi va uni ishlatish mumkin. Copy bo'lmagan tipda asl qiymat "ko'chirilgan" belgilanadi va uni ishlatish E0382 bo'ladi. Ya'ni Copy compiler'ga "bu qiymatni bitwise nusxalash xavfsiz, ikkala nusxa ham mustaqil" deb va'da berish, va'dani tip egasi beradi. Aynan shuning uchun heap'ga egalik qiladigan tip bu va'dani bera olmaydi.

### Clone chuqur nusxa va uning ko'rinadigan narxi

`Vec<String>`ni clone qilish yangi Vec buferini va har bir String uchun yangi buferni ajratadi: uch elementli Vec uchun `1 + 3` ta ajratma. Clone'ning narxi ma'lumot hajmiga proporsional. Shu uchun `.clone()` har doim yozilishi shart: kodni o'qigan odam qimmat joyni darhol ko'radi.

Quyidagi misol clone mustaqil nusxa berishini ko'rsatadi:

```rust run
#[derive(Debug, Clone)]
struct Mashina {
    raqam: String,
    yo_llar: Vec<u32>,
}

fn main() {
    let asl = Mashina {
        raqam: String::from("01A123BC"),
        yo_llar: vec![11, 12, 13],
    };

    let mut arxiv = asl.clone();
    arxiv.raqam.push_str("-arxiv");
    arxiv.yo_llar.push(99);

    println!("asl:   {asl:?}");
    println!("arxiv: {arxiv:?}");
    println!(
        "buferlar alohida: {}",
        asl.raqam.as_ptr() != arxiv.raqam.as_ptr()
    );
}
```

```text
asl:   Mashina { raqam: "01A123BC", yo_llar: [11, 12, 13] }
arxiv: Mashina { raqam: "01A123BC-arxiv", yo_llar: [11, 12, 13, 99] }
buferlar alohida: true
```

Ikkala `Mashina` mustaqil: `arxiv`ni o'zgartirish `asl`ga ta'sir qilmadi. Ikki tirik String bufer bir manzilda bo'lolmagani uchun oxirgi qator doim `true`.

### Uch variantni qanday tanlash

E0382 chiqqanda yoki funksiya imzosini yozayotganda quyidagi tartibda o'ylang:

1. **Funksiya qiymatni faqat o'qiydimi?** Unda reference oling (`&T`): chaqiruvchi egaligini saqlaydi, nusxa ham, move ham yo'q. Bu 12-darsning mavzusi va eng tez-tez to'g'ri javob.
2. **Funksiya qiymatni o'zida saqlaydimi yoki yo'q qiladimi?** Unda egalikni qiymat bilan oling (`T`): move tabiiy, chaqiruvchi qiymatni boshqa ishlatmaydi. Misol: queue'ga qo'yiladigan xabar.
3. **Ikkala tomon ham mustaqil nusxaga muhtojmi?** Faqat shunda `.clone()`. Nusxa narxini (hajm, tezlik) bilib qo'yilgan bo'lsin.

Copy tiplarda bu savollar kamayadi: qiymat bilan uzatish arzon va xavfsiz, shuning uchun `u32`, `f64`, kichik `Reading` kabi tiplarni reference qilish ko'pincha ortiqcha murakkablik.

### Reference'da .clone() tuzog'i

`x.clone()` chaqiruvi method resolution orqali ishlaydi. Agar `x` `&Ulanish` bo'lsa va `Ulanish` Clone implement **qilmasa**, compiler Ulanish uchun `clone` topolmaydi va `&Ulanish` tipini (u Copy) nusxalaydi: natijada siz kutgan egalik qiladigan nusxa emas, yana o'sha reference. Bu tuzoq quyidagi xatoga olib keladi (kod kompilyatsiya bo'lmaydi):

```rust
struct Ulanish {
    id: u32,
}

fn nusxala(u: &Ulanish) -> Ulanish {
    u.clone()
}

fn main() {
    let u = Ulanish { id: 1 };
    let v = nusxala(&u);
    println!("{}", v.id);
}
```

```text
error[E0308]: mismatched types
 --> src/main.rs:6:5
  |
5 | fn nusxala(u: &Ulanish) -> Ulanish {
  |                            ------- expected `Ulanish` because of return type
6 |     u.clone()
  |     ^^^^^^^^^ expected `Ulanish`, found `&Ulanish`
  |
note: `Ulanish` does not implement `Clone`, so `&Ulanish` was cloned instead
 --> src/main.rs:6:5
  |
6 |     u.clone()
  |     ^
help: consider annotating `Ulanish` with `#[derive(Clone)]`
  |
1 + #[derive(Clone)]
2 | struct Ulanish {
  |
```

Xabarning asosiy ma'lumoti `note`da: ``Ulanish` does not implement `Clone`, so `&Ulanish` was cloned instead`. Bu holatda tip mos kelmagani uchun xato chiqdi, lekin hamma joyda ham shunday emas: agar natija `let v = u.clone();` kabi tipni ko'rsatmay yozilsa, kod kompilyatsiya bo'ladi va `v` reference bo'lib qoladi. `help` qismi yechimni aytadi: `#[derive(Clone)]` qo'shing. Mustaqil nusxa kerak bo'lsa, tipning Clone ekanligiga ishonch hosil qiling.

### clone() har doim ham ajratish emas

Clone'ni "heap'ga nusxalash" deb tushunish xato: u tip o'zi belgilaydigan duplikatsiya. `Rc<T>` ni clone qilish qiymatni nusxalamaydi, faqat hisoblagichni oshiradi (46-darsda), shuning uchun `Rc::clone` arzon. Shu sababli bilmagan tip uchun `.clone()` narxini hujjatdan tekshiring.

## Misol: o'qishlarni arxivlash

Telemetriya servisi safar yakunlanganda uning snapshot'ini arxivga beradi, ish davom etadigan asl `Trip` esa o'zgaradi. Har yoqilg'i o'qishi (`Reading`) kichik va Copy, shuning uchun uni qiymat bilan uzatish bepul; safar (`Trip`) esa String va Vec saqlaydi, uni nusxalash esa ongli qaror.

```rust run
#[derive(Debug, Clone, Copy)]
struct Reading {
    sensor: u32,
    litr: f64,
}

#[derive(Debug, Clone)]
struct Trip {
    plate: String,
    readings: Vec<Reading>,
}

fn o_qish(sensor: u32, litr: f64) -> Reading {
    Reading { sensor, litr }
}

fn oxirgi_o_qish(trip: &Trip) -> Option<Reading> {
    trip.readings.last().copied()
}

fn main() {
    let mut trip = Trip {
        plate: String::from("01A123BC"),
        readings: vec![o_qish(1, 40.5)],
    };

    let snapshot = trip.clone();
    trip.readings.push(o_qish(2, 38.0));

    let r = trip.readings[0];
    let r2 = r;
    println!("r = {r:?}, r2 = {r2:?}");
    println!(
        "snapshot {}: {} ta o'qish",
        snapshot.plate,
        snapshot.readings.len()
    );
    println!("asl safar: {} ta o'qish", trip.readings.len());
    if let Some(oxirgi) = oxirgi_o_qish(&trip) {
        println!("oxirgi: sensor {}, {} litr", oxirgi.sensor, oxirgi.litr);
    }
}
```

```text
r = Reading { sensor: 1, litr: 40.5 }, r2 = Reading { sensor: 1, litr: 40.5 }
snapshot 01A123BC: 1 ta o'qish
asl safar: 2 ta o'qish
oxirgi: sensor 2, 38 litr
```

Bu kodda uchta qaror ko'rinadi. `trip.clone()` bir marta, ongli ravishda qilindi: snapshot asl safar o'zgargandan keyin ham to'xtab qoladi. `trip.readings[0]` Vec ichidagi elementni qiymat bilan oladi: bu `Reading` Copy bo'lgani uchun ishlaydi (String bo'lsa 10-darsdagi E0507 chiqardi). `last().copied()` esa `Option<&Reading>`ni `Option<Reading>`ga aylantiradi: `copied()` Copy tip uchun nusxa oladi (Option va `copied` - 22-darsda va 42-darsda).

## Qachon qo'llamaslik kerak

`Clone` ni compiler xatosini o'chirish uchun tez-tez qo'yish dizayn muammosini yashiradi. E0382 odatda "funksiya egalik olmasligi kerak edi" yoki "bu qiymatni ikki joyda kimdir ushlab turishi kerakmi?" degan signal. Avval reference (12-dars) yoki egalikni qaytarishni sinab ko'ring, `clone` taqiqlanmagan, lekin ongli tanlov bo'lsin.

Issiq yo'lda (har soniyada minglab chaqiriladigan kod) `.clone()` har safar heap ajratadi. `Vec<String>` ni har so'rovda clone qilish servis tezligini sezilarli tushiradi. Bunda o'lchash kerak (86-dars), taxmin emas.

`Copy` ni hamma narsaga qo'ymang. Katta (yuzlab bayt) tipni Copy qilsangiz, har uzatishda nusxa yashirin bo'ladi. Identifikatori yoki holati bo'lgan tiplar (ulanish, fayl handle, lock) Copy ham, ko'pincha Clone ham bo'lmasligi kerak: ikkinchi "nusxa" resursga ikki marta egalik qilishini bildiradi.

Va nihoyat, tipga `Copy` qo'shish yo'li ochiq, olib tashlash esa breaking change. Kelajakda `String` qo'shilishi mumkin bo'lgan tipda (masalan, `Reading` ga `birlik: String`) boshidan Copy bermang.

## Boshqa tillar bilan: nusxa tushunchasi

- **TypeScript/Node.js:** `const b = a` obyektni nusxalamaydi, ikkala nom bitta obyektga qaraydi. Nusxa uchun `structuredClone(a)` yoki spread `{...a}` (u sayoz, ichki obyektlar ulashiladi). Rust'da `.clone()` har doim chuqur va tip nusxa semantikasini belgilaydi.
- **Go:** struct qiymati assignment'da nusxalanadi (Rust'dagi Copy kabi), lekin slice, map, pointer ichki ma'lumotni ulashadi. Go'da "bu tip nusxalansa ichkarisi ulashiladimi" degan savolga javob tip ichida yashirin. Rust'da `Copy`/`Clone` imzosi buni aniq e'lon qiladi.
- **C++:** nusxa konstruktori va move konstruktori alohida, default nusxa implicit (`std::string b = a` heap'ni nusxalaydi). Rust'da implicit nusxa faqat Copy tiplar uchun, qolganida move yoki explicit `.clone()`.
- **C:** struct assignment bitwise nusxa (Rust'dagi Copy kabi), heap bufer esa pointer orqali ulashiladi va double free xavfi dasturchida. Rust bu holatni tip darajasida taqiqlaydi: pointer saqlaydigan tip Copy bo'lolmaydi.

## Xulosa

- Copy tipda assignment, argument uzatish va qaytarish implicit bitwise nusxa; asl qiymat yaroqli qoladi. Copy bo'lmaganda esa move bo'ladi.
- Clone explicit va chuqur nusxa; narxi tipga bog'liq (`Vec<String>` uchun har element uchun ajratma). Copy bo'lgan tip Clone ham bo'lishi shart.
- Copy faqat barcha maydonlari Copy bo'lgan tipda (E0204) va Drop implement qilmagan tipda (E0184) mumkin. `String`, `Vec`, `Box`, `&mut T` Copy emas.
- Clone implement qilmagan tipga reference'da `.clone()` reference'ni nusxalaydi (E0308 tuzog'i): `#[derive(Clone)]` ni unutmang.
- `.clone()` ni xatoni o'chirish uchun emas, mustaqil nusxa haqiqatan kerak bo'lganda qo'ying; Copy esa tipning API'si: qo'shish oson, olib tashlash breaking change.
