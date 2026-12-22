---
n: 4
slug: butun-son-overflow
title: "Butun sonlar, overflow va konversiyalar: as, From va TryFrom"
summary: "Rust sonli tiplarni yashirincha aralashtirmaydi: nega u32 + u64 xato. Overflow dev va release profillarida qanday ishlaydi, checked/wrapping/saturating/overflowing metodlari, as qirqishining ma'nosi va From/TryFrom bilan xavfsiz konversiya."
duration: 40
sources:
  - id: rust-book
    note: "Chapter 3.2 (Data Types): Integer Overflow bo'limi va literal'lar"
  - id: rust-ref
    note: "Expressions: Operator expressions - Overflow (expr.operator.int-overflow) va Type cast expressions - Numeric cast (expr.as.numeric); Behavior not considered unsafe: Integer overflow"
  - id: rust-std
    note: "Integer tiplari metodlari (checked_add, wrapping_add, saturating_add, overflowing_add), From, TryFrom, TryInto va TryFromIntError hujjatlari"
quiz:
  - q: "Quyidagi kodni dev profilida (cargo run) ishga tushirdingiz: fn add(a: u8, b: u8) -> u8 { a + b } va add(200, 100). Nima bo'ladi?"
    options:
      - "44 qaytadi: u8 jimgina o'raladi"
      - "Panic: 'attempt to add with overflow'"
      - "255 qaytadi: eng katta qiymatda to'xtaydi"
      - "Kompilyatsiya xatosi, chunki 300 u8 ga sig'maydi"
    answer: 1
    explain: "Dev profilida overflow-checks yoqilgan, shuning uchun runtime'da panic bo'ladi (kod 101). Kompilyatsiya xatosi emas: kompilyator add(200, 100) argumentlarini funksiya ichida ko'rmaydi. Release'da (overflow-checks o'chirilgan) natija 44 bo'lardi, saturating faqat saturating_add bilan."
  - q: "let n: i32 = 300; let b = n as u8; println!(\"{b}\"); nima chiqaradi?"
    options:
      - "44: kichik tipga as faqat quyi 8 bitni qoldiradi"
      - "255: as sig'magan qiymatni tipning eng kattasiga cheklaydi"
      - "Panic: as qiymat sig'ishini runtime'da tekshirib turadi"
      - "300: qiymat u8 ga sig'magani uchun tip avtomatik kengayadi"
    answer: 0
    explain: "Butun sondan butunga as bitlarni qirqadi (300 = 0b1_0010_1100, quyi 8 bit 0b0010_1100 = 44). Hech qanday tekshiruv yo'q. Cheklash (clamp) faqat float'dan butunga as da bo'ladi. Xavfsiz yo'l: u8::try_from(n)."
  - q: "let x = 3.99_f64; let y = -5.0_f64; (x as i32, y as u8) natijasi qanday?"
    options:
      - "(4, 251): yaxlitlanadi va o'raladi"
      - "(3, 0): kasr tashlanadi, manfiy son u8 ning minimumiga saturate bo'ladi"
      - "Kompilyatsiya xatosi: float ni butunga as bilan o'zgartirib bo'lmaydi"
      - "(3, 5): kasr tashlanadi, ishora e'tiborsiz"
    answer: 1
    explain: "Float'dan butunga as nolga qarab yaxlitlaydi (3.99 -> 3) va saturate qiladi: diapazondan chiqqan qiymat eng yaqin chegaraga, NaN esa 0 ga aylanadi. -5.0 u8 uchun minimum 0 dan kichik, shuning uchun 0."
  - q: "Servisda foydalanuvchi bergan i32 indeksi bo'yicha massivdan o'qimoqchisiz. Qaysi yozuv xavfsiz va nega?"
    options:
      - "arr[idx as usize]: as har doim xavfsiz, chunki usize i32 dan kichik emas"
      - "arr[usize::from(idx)]: From har qanday butun sonni usize ga xavfsiz aylantiradi"
      - "usize::try_from(idx) natijasini tekshirish: manfiy idx xato qaytaradi"
      - "arr[idx.abs() as usize]: manfiy son musbatga aylanadi, shuning uchun xavfsiz"
    answer: 2
    explain: "-1_i32 as usize 18446744073709551615 (64-bitli platformada) bo'ladi va indeks panic'ga olib keladi. usize::from(i32) umuman mavjud emas (E0277), chunki ishora yo'qolishi mumkin. abs() ham i32::MIN uchun overflow beradi. try_from xatoni qiymat sifatida qaytaradi."
  - q: "Quyidagi qaysi chaqiruv kompilyatsiya bo'lmaydi? (u8, u16, u32, i64 o'zgaruvchilari bor)"
    options:
      - "let a: u32 = small_u8.into();"
      - "let b: i64 = u32_value.into();"
      - "let c: u32 = u16_value.into();"
      - "let d: u32 = i64_value.into();"
    answer: 3
    explain: "From faqat yo'qotishsiz konversiya uchun amalga oshirilgan: u8, u16 va u32 ni mos ravishda u32 yoki i64 ga aylantirish xavfsiz. i64 ni u32 ga sig'dirish esa yo'qotish mumkin, shu sabab Into ham yo'q. Buning uchun u32::try_from(i64_value)."
  - q: "Hisoblagich eng katta qiymatga yetgach 'to'xtab qolishi' (oshmasligi) kerak, panic ham, o'rash ham mumkin emas. Qaysi metod mos?"
    options:
      - "wrapping_add"
      - "checked_add"
      - "overflowing_add"
      - "saturating_add"
    answer: 3
    explain: "saturating_add natijani tipning chegarasida ushlab turadi (u8 uchun 255). wrapping_add o'raydi, checked_add Option qaytaradi (chaqiruvchi hal qiladi), overflowing_add esa o'ralgan qiymat va bayroqni juft qilib qaytaradi."
task:
  title: "Jimgina qirqilishni to'g'rilang: percent va total_trips"
  prompt: |
    Servisdagi ikki yordamchi funksiya jimgina noto'g'ri qiymat beradi:

    - `percent(level: i32) -> u8` yoqilg'i darajasini 0..=100 foizga keltirishi kerak, lekin `level as u8` 300 ni 44 ga, -5 ni 251 ga aylantiradi.
    - `total_trips(a: u32, b: u32) -> u32` ikki hisoblagichni qo'shadi va to'lib ketsa eng katta qiymatda to'xtashi kerak, lekin `wrapping_add` nolga qaytib ketadi.

    Ikkala funksiyani tuzating, imzolariga va testlarga tegmang. Yechimda `as` bilan qirqishdan va panic'dan qoching.
  lang: rust
  starter: |
    /// Yoqilg'i darajasini foizga (0..=100) keltiradi.
    fn percent(level: i32) -> u8 {
        level as u8
    }

    /// Ikki hisoblagich yig'indisi: to'lib ketsa eng katta qiymatda to'xtaydi.
    fn total_trips(a: u32, b: u32) -> u32 {
        a.wrapping_add(b)
    }

    fn main() {
        println!("{} {} {}", percent(42), percent(300), percent(-5));
        println!("{}", total_trips(u32::MAX, 10));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn percent_in_range() {
            assert_eq!(percent(42), 42);
            assert_eq!(percent(0), 0);
            assert_eq!(percent(100), 100);
        }

        #[test]
        fn percent_clamps() {
            assert_eq!(percent(300), 100);
            assert_eq!(percent(-5), 0);
        }

        #[test]
        fn totals_saturate() {
            assert_eq!(total_trips(5, 6), 11);
            assert_eq!(total_trips(u32::MAX, 10), u32::MAX);
        }
    }
  solution: |
    /// Yoqilg'i darajasini foizga (0..=100) keltiradi.
    fn percent(level: i32) -> u8 {
        level.clamp(0, 100) as u8
    }

    /// Ikki hisoblagich yig'indisi: to'lib ketsa eng katta qiymatda to'xtaydi.
    fn total_trips(a: u32, b: u32) -> u32 {
        a.saturating_add(b)
    }

    fn main() {
        println!("{} {} {}", percent(42), percent(300), percent(-5));
        println!("{}", total_trips(u32::MAX, 10));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn percent_in_range() {
            assert_eq!(percent(42), 42);
            assert_eq!(percent(0), 0);
            assert_eq!(percent(100), 100);
        }

        #[test]
        fn percent_clamps() {
            assert_eq!(percent(300), 100);
            assert_eq!(percent(-5), 0);
        }

        #[test]
        fn totals_saturate() {
            assert_eq!(total_trips(5, 6), 11);
            assert_eq!(total_trips(u32::MAX, 10), u32::MAX);
        }
    }
  solutionNotes: |
    - `level as u8` bitlarni qirqadi: 300 -> 44, -5 -> 251. Bu xato jimgina: na kompilyator, na runtime ogohlantiradi.
    - `level.clamp(0, 100)` qiymatni avval `i32` ichida 0..=100 oraliqqa tushiradi. Shundan keyin `as u8` xavfsiz: qiymat albatta `u8` ga sig'adi, qirqish ro'y bermaydi.
    - `saturating_add` natijani tip chegarasida (`u32::MAX`) ushlaydi. Panic yo'q (dev profilida `+` panic qilardi) va o'rash yo'q (`wrapping_add` nolga qaytarardi).
    - Muqobil: `u8::try_from(level.clamp(0, 100)).unwrap()` ham ishlaydi, lekin clamp'dan keyin qiymat sig'ishi aniq, shuning uchun `as` bu yerda asosli. Aniq bilmagan holatda `try_from` tanlang.
    - Tanlov domenga bog'liq: hisoblagich uchun saturate to'g'ri bo'lishi mumkin, pul uchun esa `checked_add` va xatoni qaytarish to'g'riroq (jimgina to'xtash noto'g'ri summani yashiradi).
  checklist:
    - "Uchala test o'tadi"
    - "`percent` ichida `as u8` faqat diapazon cheklangandan keyin ishlatilgan"
    - "`total_trips` panic qilmaydi va o'ramaydi"
    - "Funksiya imzolari va testlar o'zgarmagan"
---

## Muammo

Servis hisoblagichlari butun sonlardan iborat: bosib o'tilgan kilometr, buyurtmalar soni, to'langan summa tiyinda. Har bir hisoblagich tipining chegarasi bor: `u8` ning eng katta qiymati 255, `u32` niki 4 294 967 295. Chegaradan o'tilganda nima bo'lishi dasturlash tillarida eng ko'p yashirin xato manbalaridan biri. C'da imzoli sonlarning overflow'i undefined behavior, ya'ni kompilyator ixtiyoriy kod yaratishi mumkin. Go'da son jimgina o'raladi: eng katta qiymatdan keyin eng kichigi keladi va hech kim sezmaydi. JavaScript'da hamma son `f64` va 2^53 dan keyin aniqlik yo'qoladi.

Ikkinchi muammo: tiplar o'rtasida konversiya. Foydalanuvchi massiv indeksini `i32` da yubordi, massiv esa `usize` talab qiladi. Ma'lumotlar bazasidan `i64` keldi, API'da `u32` kutilgan. C va JavaScript bunday vaziyatda jimgina konversiya qiladi, ba'zan qiymatni buzib. Rust esa ikkita qaror qabul qilgan: sonli tiplar o'rtasida yashirin konversiya yo'q va overflow tilda aniq belgilangan xatti-harakatga ega. Bu darsda shu ikkala qoidani va ularni "o'z xohishingiz bilan" boshqarish vositalarini ko'ramiz: `checked_*`, `wrapping_*`, `saturating_*`, `overflowing_*` metodlari, `as` operatori va `From`/`TryFrom` trait'lari.

## Asosiy g'oya

### Yashirin konversiya yo'q

Ikki xil o'lchamdagi butun sonni qo'shishga urinish kompilyatsiya xatosi. Bu kod kompilyatsiya bo'lmaydi:

```rust
fn main() {
    let distance: u32 = 1200;
    let extra: u64 = 300;
    let total = distance + extra;
    println!("{total}");
}
```

Haqiqiy `rustc 1.100.1` chiqishi (qisqartirilgan):

```text
error[E0308]: mismatched types
 --> l4a.rs:4:28
  |
4 |     let total = distance + extra;
  |                            ^^^^^ expected `u32`, found `u64`

error[E0277]: cannot add `u64` to `u32`
   --> l4a.rs:4:26
    |
  4 |     let total = distance + extra;
    |                          ^ no implementation for `u32 + u64`
    |
    = help: the trait `Add<u64>` is not implemented for `u32`
```

Ikkita xato bitta sababdan: `+` operatori ikkala tomon bir xil tipda bo'lishini talab qiladi. Birinchi xato (E0308) "kutilgan tip `u32`, topilgan `u64`" deydi. Ikkinchisi (E0277) chuqurroq: `u32 + u64` uchun `Add` trait'i amalga oshirilmagan. Trait nima ekanligi 24-darsda; hozircha bilib qo'ying: operatorlar trait'lar orqali ishlaydi va `u32` faqat `u32` bilan qo'shiladi. `u32 + i32` ham xuddi shunday E0308 va E0277 beradi. Bu qat'iylik qimmat tuyulishi mumkin, lekin u C'dagi "int ga aylantirish qoidalari" kabi tuzoqlarni yo'qotadi. Konversiya har doim ko'zga ko'rinib turadi, shuning uchun uni tekshirish va izlash mumkin.

### Overflow: dev va release'da farq

Overflow'ni Reference aniq belgilaydi. Debug rejimda (dev profili, 2-dars) butun sonli operatorlar overflow bo'lganda panic qiladi. `-C debug-assertions` va `-C overflow-checks` bayroqlari buni boshqaradi. Boshqa build turlarida esa overflow panic yoki jimgina o'ralgan qiymat berishi mumkin (implementatsiya ixtiyoriga ko'ra). O'rash bo'lsa, ikkining to'ldiruvchisi qoidasi bo'yicha, ya'ni aniq belgilangan natija bilan (undefined behavior emas). Reference shu bilan birga aytadi: dasturda overflow bo'lsa, dasturchi xato qilgan, o'rash esa ataylab ishlatilganda boshqa narsa.

Real tajriba. Quyidagi funksiya ikkita `u8` qo'shadi:

```rust
fn add(a: u8, b: u8) -> u8 {
    a + b
}

fn main() {
    println!("{}", add(200, 100));
}
```

Dev profilida (`rustc` optimizatsiyasiz yoki `cargo run`) dastur panic qiladi va 101 kod bilan tugaydi:

```text
thread 'main' (6141) panicked at l4c.rs:2:5:
attempt to add with overflow
```

Aynan shu fayl `rustc -O` bilan (release'ga o'xshash, overflow-checks o'chirilgan) qurilganda `44` chiqaradi: 300 - 256. Ya'ni bir kod ikki profilda ikki xil natija beradi. Shuning uchun "testda o'tdi" deganda profilni hisobga olish kerak, va overflow mumkin bo'lgan har bir joyda niyatingizni aniq yozing. Bu vazifa uchun metodlar ishlatiladi.

Kompilyator konstantalarni hisoblaganda overflow'ni oldindan topadi. Quyidagi ikki kod ham kompilyatsiya xatosi:

```text
error: literal out of range for `u8`
 --> l4d.rs:2:21
  |
2 |     let level: u8 = 300;
  |                     ^^^
  |
  = note: the literal `300` does not fit into the type `u8` whose range is `0..=255`
  = note: `#[deny(overflowing_literals)]` on by default
```

```text
error: this arithmetic operation will overflow
 --> l4e.rs:2:17
  |
2 |     let x: u8 = 255 + 1;
  |                 ^^^^^^^ attempt to compute `u8::MAX + 1_u8`, which would overflow
  |
  = note: `#[deny(arithmetic_overflow)]` on by default
```

Ikkalasi `deny` darajasidagi lint: ogohlantirish emas, xato. Ular faqat kompilyator qiymatni oldindan bila olgan holatda ishlaydi; `add(200, 100)` kabi funksiya chaqiruvida u ishlamaydi.

### Overflow'ni aniq boshqarish: to'rt oila

Har bir butun tip to'rtta metodlar oilasiga ega. Ular niyatni kodda ko'rinadigan qiladi:

| Oila | Overflow bo'lsa | Qachon kerak |
|---|---|---|
| `checked_add` | `None`, aks holda `Some(natija)` | Overflow xato, chaqiruvchi hal qiladi |
| `wrapping_add` | O'raydi (modulo 2^N) | Hash, tasodifiy generator, siklik hisoblagich |
| `saturating_add` | Tip chegarasida to'xtaydi | Foizlar, indikatorlar, "pastga/yuqoriga cheklash" |
| `overflowing_add` | `(o'ralgan qiymat, bayroq)` juft | Ko'p so'zli arifmetika |

Bu metodlar `add`, `sub`, `mul` va boshqa operatsiyalar uchun mavjud. Rust'da `Option` (22-dars) qiymat bor yoki yo'qligini ifodalaydi: `Some(250)` "natija 250", `None` "natija yo'q". Hozircha bu belgilarni shunday o'qing. Bundan tashqari `std::num::Wrapping<T>` tipi barcha arifmetikani o'rashli qiladi. Bo'lish va qoldiq uchun alohida qoida: nolga bo'lish har doim panic, `i32::MIN / -1` ham (Reference: bu tekshiruv overflow-checks o'chirilganda ham ishlaydi).

### as, From va TryFrom: uch xil konversiya

`as` operatori eng qisqa va eng xavfli. Reference bo'yicha:

- Katta butun tipdan kichigiga: bitlar qirqiladi (faqat quyi bitlar qoladi).
- Kichikdan kattasiga: manba unsigned bo'lsa nollar bilan to'ldiriladi, signed bo'lsa ishora kengaytiriladi.
- Float'dan butunga: nolga qarab yaxlitlanadi, diapazondan chiqqan qiymat eng yaqin chegaraga saturate bo'ladi, NaN esa 0 ga aylanadi.

`as` hech qachon panic qilmaydi va hech qachon xato qaytarmaydi: qiymat buzilsa ham jim. `From<T>` trait'i faqat yo'qotishsiz konversiyalar uchun amalga oshirilgan: `u32::from(small_u8)`, `i64::from(u32_value)`, `f64::from(i32_value)`. Bu chaqiruvlar xato bo'lishi mumkin emas, shuning uchun natija to'g'ridan-to'g'ri qiymat. `.into()` xuddi shu konversiyaning teskari tomondan yozuvi (`let x: u64 = small.into();`).

`TryFrom<T>` yo'qotish mumkin bo'lgan konversiyalar uchun: u `Result` qaytaradi, ya'ni muvaffaqiyat (`Ok`) yoki xato (`Err`). Xatolar va `Result` 31-darsda; bu yerda `{:?}` bilan chop etilganini o'qish yetarli. `.try_into()` xuddi shunday teskari yozuv. Qaysi konversiya mavjudligini kompilyator aniq belgilaydi. `usize::from(a_u32)` kompilyatsiya bo'lmaydi:

```text
error[E0277]: the trait bound `usize: From<u32>` is not satisfied
   --> l4g.rs:3:13
    |
  3 |     let b = usize::from(a);
    |             ^^^^^ the trait `From<u32>` is not implemented for `usize`
```

Sabab: `usize` o'lchami platformaga bog'liq (3-dars), 16-bitli maqsadda `u32` unga sig'maydi. Shuning uchun faqat `u8` va `u16` dan `usize::from` mavjud, qolganlari uchun `usize::try_from`.

## Chuqurroq: as qanday xatolarga olib keladi

Eng keng tarqalgan real tuzoq: indeks uchun `as usize`. `-1_i32 as usize` 64-bitli platformada 18446744073709551615 bo'ladi, bu esa keyingi indekslashda panic (yoki yomoni: boshqa joyga murojaat). `try_from` esa xatoni qiymat sifatida beradi: `usize::try_from(-3_i32)` natijasi `Err(TryFromIntError(NegOverflow))`.

`as` ni qachon ishlatish mumkin? Qiymat sig'ishi isbotlangan bo'lsa: kichikdan kattasiga (`u8 as u32`; lekin bu holda `From` aniqroq), yoki chegara tekshirilgandan keyin (`x.clamp(0, 100) as u8`). Bunda ham `try_from` yoki `From` bo'lsa, ularni afzal ko'ring: ular qiymat sig'maslik mumkinligini kompilyatsiya vaqtida ko'rsatadi.

Mexanizm tafsiloti: `as` bitlarni qayta talqin qiladi. `-1_i32` ikkining to'ldiruvchisida hamma bit 1 (`0xFFFF_FFFF`). `u32` ga `as` qilinsa, xuddi shu bitlar unsigned deb o'qiladi: 4294967295. Hech narsa hisoblanmaydi, faqat talqin o'zgaradi. Shuning uchun u tez, lekin ma'noni saqlashni kafolatlamaydi.

## Misol: bir dasturda hammasi

```rust run
fn main() {
    // Overflow bilan ishlash usullari
    let a: u8 = 200;
    let b: u8 = 100;
    println!("checked_add:    {:?}", a.checked_add(b));
    println!("checked_add:    {:?}", a.checked_add(50));
    println!("wrapping_add:   {}", a.wrapping_add(b));
    println!("saturating_add: {}", a.saturating_add(b));
    println!("overflowing:    {:?}", a.overflowing_add(b));

    // as: tezkor, lekin jimgina qirqadi
    let big: i32 = 300;
    let neg: i32 = -1;
    let pi: f64 = 3.99;
    println!("300 as u8   = {}", big as u8);
    println!("-1 as u32   = {}", neg as u32);
    println!("3.99 as i32 = {}", pi as i32);
    println!("-5.0 as u8  = {}", -5.0_f64 as u8);

    // From: yo'qotishsiz; TryFrom: xato bo'lishi mumkin
    let small: u8 = 42;
    let wide: u32 = u32::from(small);
    let also_wide: u64 = small.into();
    println!("From: {wide}, into: {also_wide}");
    println!("u8::try_from(300) = {:?}", u8::try_from(300_i32));
    println!("u8::try_from(200) = {:?}", u8::try_from(200_i32));
    let index: Result<usize, _> = (-3_i32).try_into();
    println!("-3 -> usize: {index:?}");
}
```

```text
checked_add:    None
checked_add:    Some(250)
wrapping_add:   44
saturating_add: 255
overflowing:    (44, true)
300 as u8   = 44
-1 as u32   = 4294967295
3.99 as i32 = 3
-5.0 as u8  = 0
From: 42, into: 42
u8::try_from(300) = Err(TryFromIntError(PosOverflow))
u8::try_from(200) = Ok(200)
-3 -> usize: Err(TryFromIntError(NegOverflow))
```

Misol qismlarini o'qing. Birinchi blok: bir xil `200 + 100` to'rt xil niyat bilan. `checked_add` natija yo'qligini `None` bilan bildiradi, 50 bilan esa `Some(250)`. `wrapping_add` 300 - 256 = 44. `saturating_add` 255. `overflowing_add` ikkalasini beradi: 44 va overflow bo'lgan degan `true`. Ikkinchi blok: `as` natijalarining hammasi jim va ba'zilari noto'g'ri (300 -> 44, -1 -> 4294967295). Uchinchi blok: `try_from` aniq xato turini beradi (`PosOverflow` ortiqcha katta, `NegOverflow` ortiqcha manfiy).

Real servisda qaror qoidasi: qiymat tashqaridan keladimi (foydalanuvchi, tarmoq, fayl)? Unda `try_from` va xatoni qaytaring (32-darsda `?` bilan qisqa). Qiymat ichki va chegarasi isbotlanganmi? Unda `From` yoki `as`.

## Qachon qo'llamaslik kerak

- `as`ni indeks yoki o'lcham hisoblashda ishlatmang, chunki qirqish yoki manfiy qiymat jimgina boshqa son beradi. Bu `usize` bilan `i32` o'rtasidagi konversiya uchun ayniqsa.
- `wrapping_*` va `saturating_*` ni "panic'dan qutulish" uchun ishlatmang. Pul va hisob-kitobda saturate yoki o'rash noto'g'ri summani yashiradi. Bunday joyda `checked_*` yaxshiroq: xato aniq ko'rinadi va chaqiruvchi qaror qiladi.
- Dev profilida panic bergan overflow'ni release'da "o'tdi" deb hisoblamang. Bir xil kod release'da jimgina o'raladi. Sinov paytida `cargo test --release` ham ishga tushirish foydali.
- Hamma narsani `u64` yoki `i64` ga o'tkazib qo'ymang: ko'p konversiya xatolari bir tipga o'tish bilan emas, domenni to'g'ri modellashtirish bilan hal bo'ladi (masalan, miqdor manfiy bo'lmaydigan joyda unsigned tip va `try_from` chegarada).
- `Wrapping<T>` ni "umumiy" tip sifatida ishlatmang: u faqat o'rash haqiqatan kerak bo'lgan joy uchun (hash, tasodifiy generator).
- Overflow'ni faqat testlarga ishonib tekshirmang. Panic'lar faqat o'sha yo'l bajarilganda chiqadi, shuning uchun tashqaridan keladigan qiymatlarni chegarada tekshiring.

## Boshqa tillar bilan: konversiya va overflow

JavaScript/TypeScript'da hamma son `number` (`f64`), shuning uchun konversiya tushunchasi deyarli yo'q, lekin 2^53 dan keyin aniqlik yo'qoladi va `|0` kabi bitli operatorlar 32-bitga qirqadi. `BigInt` alohida tip. Rust'da har bir o'lcham alohida tip va konversiya aniq.

Go'da butun sonlar overflow bo'lganda jimgina o'raladi (tilning o'zi shunday belgilaydi) va tiplar o'rtasida yashirin konversiya yo'q: `var a int32 = 1; var b int64 = a` kompilyatsiya bo'lmaydi, `int64(a)` yozish kerak. Bu jihatdan Rust unga yaqin, lekin Rust'da dev profilida overflow panic qiladi va `TryFrom` bilan xavfsiz konversiya standart kutubxonada. Go'da `int32(x)` kabi toraytirish ham `as` kabi jim qirqadi.

C/C++'da imzoli overflow undefined behavior, imzosizniki esa o'raladi. Yashirin konversiya qoidalari (integer promotion, usual arithmetic conversions) mashhur xatolar manbai: `-1 < 1u` ifodasi false bo'ladi, chunki `-1` unsigned'ga aylanadi. Rust'da bunday ifoda kompilyatsiya bo'lmaydi.

## Xulosa

- Sonli tiplar o'rtasida yashirin konversiya yo'q: `u32 + u64` E0308 va E0277 xato beradi. Konversiya doim ko'zga ko'rinadi.
- Overflow dev profilida panic, release'da (overflow-checks o'chirilgan) o'rash. Niyatingizni `checked_*`, `wrapping_*`, `saturating_*`, `overflowing_*` metodlari bilan aniq yozing.
- `as` jim: butun sondan butunga qirqadi, float'dan butunga saturate qiladi (NaN -> 0), manfiy sonni unsigned'ga aylantirsa katta songa. Chegarasi isbotlangan holatdagina ishlating.
- `From`/`into` yo'qotishsiz konversiya uchun, `TryFrom`/`try_into` yo'qotish mumkin bo'lganda va natijani `Result` qiladi. Tashqaridan kelgan qiymatni chegarada `try_from` bilan tekshiring.
- Pul va to'lov hisoblarida jim saturate va o'rash noto'g'ri summani yashiradi: `checked_*` ishlating va xatoni qaytaring.
