---
n: 5
slug: ifoda-va-funksiya
title: "Ifoda va statement, funksiyalar va blok qiymati"
summary: "Rust ifodaga asoslangan til: nima ifoda, nima statement, nuqta-vergul qiymatni qanday yo'q qiladi, blok va if qiymat qaytarishi, funksiya imzosi, return va oxirgi ifoda, unit tipi () va hech qachon qaytmaydigan funksiyalar (!)."
duration: 40
sources:
  - id: rust-book
    note: "Chapter 3.3 (Functions): parametrlar, statement va expression farqi, qaytariladigan qiymat"
  - id: rust-ref
    note: "Statements and expressions bo'limi (stmt-expr), Block expressions, Types: Never type (type.never), Items: Functions"
  - id: rust-by-example
    note: "Expressions bo'limi: blok ifoda sifatida; Functions bo'limi"
quiz:
  - q: "fn double(x: i32) -> i32 { x * 2; } nima uchun kompilyatsiya bo'lmaydi?"
    options:
      - "double nomi f64 tipi uchun band qilingan, shuning uchun funksiyaga berilmaydi"
      - "Nuqta-vergul tufayli blok () qaytaradi, imzoda esa i32 va'da qilingan (E0308)"
      - "Funksiya tanasida return yo'q: qiymat qaytarish uchun u doim shart"
      - "x * 2 natijasi i32 ga sig'masligi mumkin, buni kompilyator rad etadi"
    answer: 1
    explain: "Nuqta-vergul ifodani statement'ga aylantiradi va qiymatni tashlab yuboradi. Blokning oxirgi ifodasi bo'lmagani uchun funksiya `()` qaytaradi, imzo esa `i32` deydi. Kompilyator 'remove this semicolon' deb aniq ko'rsatadi. return shart emas: oxirgi ifoda qiymat qaytaradi."
  - q: "let status = if speed > 110 { \"oshgan\" } else { 0 }; nima uchun xato?"
    options:
      - "Rust'da if ifoda emas, shuning uchun uning natijasini let ga berib bo'lmaydi"
      - "let bilan ishlatilgan if da else shoxi bo'sh bo'lishi kerak, unda 0 turibdi"
      - "Ikkala shox bir xil tipli bo'lishi shart: bunda &str va son (E0308)"
      - "speed tipi aniq ko'rsatilmagani uchun `speed > 110` shartini tekshirib bo'lmaydi"
    answer: 2
    explain: "Rust'da if ifoda va uning qiymati bitta tipga ega bo'lishi kerak, chunki let uchun yagona tip kerak. TypeScript'dagi 'string | number' kabi yashirin birlashma yo'q. if ifoda ekani to'g'ri, else bloki bo'sh bo'lmaydi, speed tipi esa inference bilan aniqlanadi."
  - q: "fn log_trip(id: u32) { println!(\"{id}\"); } funksiyasining qaytarish tipi qanday va let r = log_trip(1); da r nima?"
    options:
      - "Tip yo'q, funksiya hech narsa qaytarmaydi va r e'lon qilib bo'lmaydi"
      - "bool: chop etish muvaffaqiyatli bo'lsa true"
      - "Option<u32>"
      - "() (unit tipi) va r shu tipdagi yagona qiymat () ga teng"
    answer: 3
    explain: "Qaytarish tipi yozilmagan funksiya () qaytaradi: bu bitta qiymatli tip (unit). Shuning uchun let r = log_trip(1) ruxsat etiladi, faqat foydasiz (clippy let_unit_value bilan ogohlantiradi). bool yoki Option avtomatik qaytmaydi."
  - q: "fn abort_with(msg: &str) -> ! haqida qaysi gap to'g'ri?"
    options:
      - "Funksiya normal qaytmaydi: ! har qanday tipga mos keladi"
      - "! funksiya xato bilan tugashi mumkinligini bildiradi, xuddi Result kabi"
      - "! qaytarish tipi faqat main va undan chaqirilgan panic uchun ruxsat etiladi"
      - "! qaytarish tipi funksiyani unsafe qiladi va unsafe blok talab qiladi"
    answer: 0
    explain: "Never type (!) qiymati bo'lmagan tip: hisoblash hech qachon tugamaydi. Rust 1.100.0 da u barqarorlashtirilgan. Bunday ifoda istalgan tip kutilgan joyga mos keladi, masalan let x: u32 = if ok { 5 } else { abort_with(\"...\") };. Result bilan bog'liq emas, unsafe emas."
  - q: "fn add_bonus(total: u32) -> u32 { total += 100; total } nima uchun kompilyatsiya bo'lmaydi va qanday tuzatiladi?"
    options:
      - "Parametr default o'zgarmas (E0384): uni `mut total` deb e'lon qiling"
      - "+= operatori u32 uchun yo'q: `total = total + 100` deb yozing"
      - "Oxirgi ifoda qiymat qaytarmaydi: `return total;` deb yozing"
      - "Parametrni o'zgartirish xavfli amal: uni `unsafe` blokka oling"
    answer: 0
    explain: "Funksiya parametri ham oddiy bog'lash va let kabi default holatda o'zgarmas. `mut total: u32` uni funksiya ichida o'zgaruvchan qiladi (chaqiruvchi qiymatiga ta'sir qilmaydi: u nusxa yoki ko'chirilgan qiymat). Oxirgi ifoda `total` allaqachon qiymat qaytaradi, return shart emas."
  - q: "let b = if a > 3 { 10 }; nima uchun xato (E0317)?"
    options:
      - "else'siz if ning qiymati (), 10 esa butun son: tiplar mos emas"
      - "10 kabi literal'ni if blokining oxirgi ifodasi qilib bo'lmaydi"
      - "a o'zgaruvchisi mut emas, shuning uchun shartda o'qib bo'lmaydi"
      - "if ifodasining natijasini let bilan bog'lashning iloji yo'q"
    answer: 0
    explain: "else yo'q if ifodasining qiymati () bo'lishi shart, chunki shart bajarilmasa ham ifoda biror qiymat berishi kerak. Shox esa 10 qaytaradi. Yechim: else qo'shish yoki if ni statement sifatida ishlatish (qiymatsiz)."
task:
  title: "Nuqta-vergul tufayli yo'qolgan qiymatlar"
  prompt: |
    Servisdagi uchta yordamchi funksiyada xatolar bor.

    Diqqat: bu starter kod ataylab kompilyatsiya bo'lmaydi (E0308). Quyidagilarni tuzating, imzolarga va testlarga tegmasdan:

    1. `fuel_cost`: nuqta-vergul tufayli qiymat qaytmayapti.
    2. `per_km`: masofa nol bo'lsa `0.0` qaytishi kerak, lekin hozir `0.0;` shunchaki statement bo'lib qolgan va funksiya nolga bo'lib `inf` qaytaradi. Erta chiqish uchun `return` ishlating.
    3. `label`: ifoda `let text` ichida qolib, funksiya qiymat qaytarmayapti. `if` ifodasining o'zini qaytaring.

    Tuzatgandan keyin barcha to'rtta test o'tishi kerak.
  lang: rust
  starter: |
    /// Yoqilg'i narxi: litr * narx.
    fn fuel_cost(liters: f64, price: f64) -> f64 {
        liters * price;
    }

    /// 1 km narxi. Masofa nol bo'lsa 0.0 qaytaradi.
    fn per_km(cost: f64, km: f64) -> f64 {
        if km == 0.0 {
            0.0;
        }
        cost / km
    }

    /// Tezlik holati matni.
    fn label(speed: u32) -> &'static str {
        let text = if speed > 110 { "oshgan" } else { "me'yorda" };
    }

    fn main() {
        println!("{}", fuel_cost(12.0, 8_500.0));
        println!("{}", per_km(102_000.0, 100.0));
        println!("{}", label(95));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn cost_is_product() {
            assert_eq!(fuel_cost(2.0, 5.0), 10.0);
        }

        #[test]
        fn per_km_divides() {
            assert_eq!(per_km(100.0, 4.0), 25.0);
        }

        #[test]
        fn per_km_zero_distance() {
            assert_eq!(per_km(100.0, 0.0), 0.0);
        }

        #[test]
        fn labels() {
            assert_eq!(label(95), "me'yorda");
            assert_eq!(label(120), "oshgan");
        }
    }
  solution: |
    /// Yoqilg'i narxi: litr * narx.
    fn fuel_cost(liters: f64, price: f64) -> f64 {
        liters * price
    }

    /// 1 km narxi. Masofa nol bo'lsa 0.0 qaytaradi.
    fn per_km(cost: f64, km: f64) -> f64 {
        if km == 0.0 {
            return 0.0;
        }
        cost / km
    }

    /// Tezlik holati matni.
    fn label(speed: u32) -> &'static str {
        if speed > 110 { "oshgan" } else { "me'yorda" }
    }

    fn main() {
        println!("{}", fuel_cost(12.0, 8_500.0));
        println!("{}", per_km(102_000.0, 100.0));
        println!("{}", label(95));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn cost_is_product() {
            assert_eq!(fuel_cost(2.0, 5.0), 10.0);
        }

        #[test]
        fn per_km_divides() {
            assert_eq!(per_km(100.0, 4.0), 25.0);
        }

        #[test]
        fn per_km_zero_distance() {
            assert_eq!(per_km(100.0, 0.0), 0.0);
        }

        #[test]
        fn labels() {
            assert_eq!(label(95), "me'yorda");
            assert_eq!(label(120), "oshgan");
        }
    }
  solutionNotes: |
    - `fuel_cost`: `liters * price;` ifodani statement'ga aylantiradi va qiymatni tashlaydi, blok `()` qaytaradi. Nuqta-vergulni olib tashlash (kompilyator 'remove this semicolon' deydi) ifodani blokning qiymatiga aylantiradi.
    - `per_km`: `0.0;` ham statement, uning qiymati hech qayerga bormaydi. Funksiyadan erta chiqish uchun `return` kerak: `if` bloki funksiya qiymatini emas, faqat o'z qiymatini beradi. `return` ning o'zi `!` tipli ifoda, shu sabab `if` bloki `()` bilan mos keladi.
    - `label`: `let text = ...;` qiymatni o'zgaruvchiga bog'lab, blokning oxirgi ifodasini bo'sh qoldirdi. `if/else` ifodasining o'zini oxirgi ifoda qilib qo'yish yetarli: ikkala shox ham `&'static str`.
    - `per_km` ning `km == 0.0` tekshiruvi float uchun aniq nolni taqqoslaydi: bu yerda ataylab (nolga bo'lishdan saqlanish), 3-darsdagi tolerantlik masalasi esa boshqa holat.
  checklist:
    - "Kod kompilyatsiya bo'ladi va to'rtala test o'tadi"
    - "`fuel_cost` va `label` oxirgi ifoda orqali qiymat qaytaradi (nuqta-vergulsiz)"
    - "`per_km` nol masofada `return 0.0` bilan erta chiqadi"
    - "Funksiya imzolari va testlar o'zgarmagan"
---

## Muammo

JavaScript, Java yoki Go'da kod ikki dunyoga bo'lingan: ifodalar (qiymat beradi: `a + b`, `f(x)`) va buyruqlar (`if`, `for`, `return`, `let`), ular qiymat bermaydi. Natijada tez-tez ko'rinadigan naqsh: o'zgaruvchini oldindan e'lon qilib, keyin `if` ichida to'ldirish.

```text
let status;            // hali qiymat yo'q
if (speed > 110) {
  status = "oshgan";
} else {
  status = "me'yorda";
}
```

Bu yerda `status` bir lahza "e'lon qilingan, lekin to'ldirilmagan" holatda va xatolar shu yerda tug'iladi: biror shoxda tayinlashni unutdingiz va `undefined` bilan ishlay boshlaysiz. TypeScript buni ba'zan tutadi. Rust'da bu muammo tilning o'zida hal qilingan: Rust ifodaga asoslangan til (Reference shunday ta'riflaydi). `if`, `match`, blok `{ ... }` hammasi qiymat beradi, statement'lar esa asosan ifodalarni ketma-ketlikda joylashtirish uchun xizmat qiladi.

Bu qaror kundalik kodga bevosita ta'sir qiladi. Funksiya tanasining oxirgi qatori qiymat qaytaradi, `return` shart emas. Nuqta-vergul esa "bu ifodaning qiymati kerak emas" degani. Bitta tasodifiy `;` funksiyaning qaytarish tipini o'zgartirib yuboradi, bu esa yangi boshlovchi uchun eng ko'p uchraydigan kompilyatsiya xatolaridan biri. Bu darsda shu mexanizmni, funksiya imzosining qoidalarini va ikki maxsus tipni ko'ramiz: `()` (qiymat yo'q) va `!` (hech qachon tugamaydi).

## Asosiy g'oya

### Statement va ifoda

Rust Book funksiyalar bo'limida farqni oddiy qoida bilan beradi. Statement (buyruq) amal bajaradi va qiymat qaytarmaydi. Ifoda (expression) qiymatga hisoblanadi. `let y = 6;` statement: u o'zi qiymat bermaydi, shu sabab `let x = (let y = 6);` yozib bo'lmaydi. Kompilyator shunday javob beradi:

```text
error: expected expression, found `let` statement
 --> l5b.rs:2:18
  |
2 |     let level = (let x = 5);
  |                  ^^^
  |
  = note: only supported directly in conditions of `if` and `while` expressions
```

Izoh: `let` ni `if` va `while` shartida ishlatish mumkin (`if let`, 8-dars), shuning uchun xabar shunday. C'dan farqi: C'da `x = y = 5` ishlaydi, chunki tayinlash ifoda. Rust'da tayinlash ham ifoda, lekin uning qiymati `()`, shu sabab bunday zanjirdan foyda yo'q.

Ifodalar ko'p: son va matn literal'lari (`5`), operatorlar (`a + b`), funksiya va makro chaqiruvlari (`add(1, 2)`, `println!(...)`), blok (`{ ... }`), `if`, `match`, sikllar. Reference statement'larni ikki turga bo'ladi: e'lon statement'lari (element e'loni, ya'ni `fn`, `struct` va boshqalar, hamda `let`) va ifoda-statement'lar. Ifoda-statement: ifoda oxiriga `;` qo'yilsa, uning qiymati hisoblanadi va tashlanadi.

### Blok va uning qiymati

Figurali qavs bloki ham ifoda: u ichidagi statement'larni bajaradi va oxirgi ifodasining qiymatini qaytaradi. Oxirgi ifoda nuqta-verguldan xoli:

```rust
fn main() {
    let total = {
        let base = 2_000;
        let bonus = base / 10;
        base + bonus
    };
    println!("jami: {total}");
}
```

Ichki `base` va `bonus` faqat blok ichida mavjud, tashqariga `base + bonus` qiymati chiqadi. Bu murakkab boshlang'ich qiymatni hisoblash uchun qulay: yordamchi o'zgaruvchilar tashqi scope'ni ifloslantirmaydi. Agar oxirgi ifodadan keyin `;` qo'yilsa, blok `()` qaytaradi.

### if ifoda sifatida

`if` ham ifoda, shu sabab uni `let` o'ng tomoniga qo'yish mumkin va yuqoridagi "oldindan e'lon qilish" naqshi kerak emas:

```rust
fn main() {
    let speed = 95;
    let grade = if speed > 100 { 'A' } else { 'B' };
    println!("{grade}");
}
```

Bunda ikkita qoida bor. Birinchisi: ikkala shoxning tipi bir xil bo'lishi kerak. Ikkinchisi: qiymat kerak bo'lsa `else` majburiy. Ikkalasining xatosini kompilyator shunday ko'rsatadi:

```rust
fn main() {
    let speed = 95;
    let status = if speed > 110 { "oshgan" } else { 0 };
    println!("{status}");
}
```

```text
error[E0308]: `if` and `else` have incompatible types
 --> l5d.rs:3:53
  |
3 |     let status = if speed > 110 { "oshgan" } else { 0 };
  |                                   --------          ^ expected `&str`, found integer
  |                                   |
  |                                   expected because of this
```

TypeScript'dagi `string | number` kabi yashirin birlashma Rust'da yo'q: bir o'zgaruvchi bitta tipga ega. Ikkita turli tipni qaytarish kerak bo'lsa, buning uchun `enum` ishlatiladi (22-dars). `else` siz `if` ning qiymati `()`:

```text
error[E0317]: `if` may be missing an `else` clause
 --> l5f.rs:3:13
  |
3 |     let b = if a > 3 { 10 };
  |             ^^^^^^^^^^^--^^
  |             |          |
  |             |          found here
  |             expected integer, found `()`
  |
  = note: `if` expressions without `else` evaluate to `()`
```

Bu ham mantiqli: shart yolg'on bo'lsa, `b` ga nima berilishi kerak? Rust bunga javob topmaguncha kompilyatsiya qilmaydi. `if` boshqaruv oqimi sifatida (6-dars) batafsil ko'riladi.

## Chuqurroq: funksiya imzosi, qaytarish va maxsus tiplar

### Funksiya imzosi

Funksiya `fn` bilan e'lon qilinadi, nomlar `snake_case`. Har bir parametrning tipi majburiy yoziladi (inference funksiya chegarasida ishlamaydi: imzo shartnoma). Qaytarish tipi `->` dan keyin yoziladi, yozilmasa `()`:

```rust
fn price_per_km(liters: f64, km: f64, price: f64) -> f64 {
    if km == 0.0 {
        return 0.0;
    }
    let cost = liters * price;
    cost / km
}
```

Bu yerda ikki xil chiqish bor. `return 0.0;` erta chiqish: u funksiyani darhol tugatadi. Oxirgi qator `cost / km` nuqta-vergulsiz va u funksiyaning qiymati. Rust'da idiomatik uslub: `return` faqat erta chiqish uchun, oddiy yo'l oxirgi ifoda bilan.

Funksiya parametrlari o'zgarmas bog'lashlar: ularni funksiya ichida o'zgartirish E0384:

```text
error[E0384]: cannot assign to immutable argument `total`
 --> l5e.rs:2:5
  |
2 |     total += 100;
  |     ^^^^^^^^^^^^ cannot assign to immutable argument
  |
help: consider making this binding mutable
  |
1 | fn add_bonus(mut total: u32) -> u32 {
  |              +++
```

`mut total: u32` bilan parametrni funksiya ichida o'zgaruvchan qilish mumkin. Bu chaqiruvchining qiymatiga ta'sir qilmaydi: `u32` kabi `Copy` tiplar nusxalanadi, boshqa tiplar esa funksiyaga ko'chadi (ownership, 10-dars). Rust'da funksiya overloading (bir nom, turli parametrlar), default argument va o'zgaruvchan argumentlar soni yo'q. Funksiyalarning tartibi muhim emas: `main` pastda, yordamchilar yuqorida bo'lishi shart emas.

### Nuqta-vergul tuzog'i

Eng ko'p uchraydigan xato: oxirgi ifodaga `;` qo'yish. Bu kod kompilyatsiya bo'lmaydi:

```rust
fn fuel_cost(liters: f64, price: f64) -> f64 {
    liters * price;
}
```

```text
error[E0308]: mismatched types
 --> l5a.rs:1:42
  |
1 | fn fuel_cost(liters: f64, price: f64) -> f64 {
  |    ---------                             ^^^ expected `f64`, found `()`
  |    |
  |    implicitly returns `()` as its body has no tail or `return` expression
2 |     liters * price;
  |                   - help: remove this semicolon to return this value
```

Xabarni o'qish: imzo `f64` va'da qildi (`^^^` belgisi aynan shu joyda), tana esa "oxirgi ifodasi yo'q" (`tail expression`), shuning uchun `()` qaytardi. Kompilyator aynan qaysi belgini olib tashlash kerakligini ko'rsatadi. Bu xato bir marta o'rganiladi va keyin xabarni ko'rishning o'zi yetarli.

### Unit tipi ()

`()` (unit) bitta qiymatli tip: u ham `()` deb yoziladi. Qaytarish tipi yo'q funksiya aslida `-> ()` qaytaradi. `let r = log_trip(7);` ishlaydi, lekin foydasiz: `clippy` buni `let_unit_value` bilan ogohlantiradi. Unit boshqa joylarda ham ko'rinadi: `else`siz `if` va tayinlash ifodasi qiymati `()`. Keyinroq `Result<(), Error>` ko'rinishida "muvaffaqiyatli, qaytariladigan qiymat yo'q" ma'nosida uchraydi (31-dars).

### Never tipi ! va hech qachon qaytmaydigan funksiyalar

`!` (never type) qiymati bo'lmagan tip: Reference uni "hech qachon tugamaydigan hisoblashlar" uchun deydi. Unga `panic!`, `std::process::exit`, cheksiz `loop {}` kiradi. Qaytarish tipi `-> !` bo'lgan funksiya normal qaytmaydi:

```rust
fn abort_with(message: &str) -> ! {
    panic!("jiddiy xato: {message}");
}
```

Foydasi: `!` istalgan tipga mos keladi, shuning uchun u `if` va `match` shoxlarida boshqa shoxning tipini buzmaydi. Misol: `let x: u32 = if ok { 5 } else { abort_with("xato") };` ikkinchi shoxi `u32` bo'lishi shart emas, chunki u hech qachon qiymat bermaydi. Release notes'ga ko'ra never type Rust 1.100.0 da barqarorlashtirilgan. Reference misollarida `!` oddiy tip sifatida ham yoziladi (masalan `Result<u32, !>`). Biz uni asosan funksiya qaytarish tipida ishlatamiz.

## Misol: bitta dasturda hammasi

```rust run
fn describe(speed: u32) -> &'static str {
    if speed > 110 {
        "limitdan oshgan"
    } else if speed == 0 {
        "to'xtagan"
    } else {
        "me'yorda"
    }
}

fn price_per_km(liters: f64, km: f64, price: f64) -> f64 {
    if km == 0.0 {
        return 0.0;
    }
    let cost = liters * price;
    cost / km
}

fn abort_with(message: &str) -> ! {
    panic!("jiddiy xato: {message}");
}

fn log_trip(id: u32) {
    println!("safar #{id} yozildi");
}

fn main() {
    let speed = 95;
    let status = describe(speed);
    println!("{speed} km/soat: {status}");

    let total = {
        let base = 2_000;
        let bonus = base / 10;
        base + bonus
    };
    println!("jami: {total}");

    let per_km = price_per_km(12.0, 100.0, 8_500.0);
    println!("1 km narxi: {per_km}");
    println!("nol masofa: {}", price_per_km(12.0, 0.0, 8_500.0));

    println!("log_trip qaytargan: {:?}", log_trip(7));

    let grade = if speed > 100 { 'A' } else { 'B' };
    println!("baho: {grade}");

    if total < 0 {
        abort_with("manfiy jami");
    }
}
```

```text
95 km/soat: me'yorda
jami: 2200
1 km narxi: 1020
nol masofa: 0
safar #7 yozildi
log_trip qaytargan: ()
baho: B
```

Qaror va tafsilotlar. `describe` butun tanasi bitta `if/else if/else` ifodasi, shuning uchun `return` va `;` yo'q va uchala shox `&'static str` qaytaradi. (`'static` qisqacha: matn dastur ichiga yozilgan literal, u dastur yashaguncha mavjud; lifetime 16-darsda.) `price_per_km` da erta chiqish `return`, asosiy yo'l oxirgi ifoda. `log_trip` qiymat qaytarmaydi, `{:?}` bilan chop etilganda `()` ko'rinadi: avval funksiya o'z qatorini chop etadi (argument hisoblanadi), keyin `println!` natijani yozadi. `abort_with` chaqirilmaydi (`total` musbat), lekin u `!` tipli ekani kompilyatsiya vaqtida `if total < 0 { ... }` blokini `()` bilan mos qiladi.

Natijada `1 km narxi: 1020`: `f64` bo'lsa ham, `Display` butun qiymatli sonni nuqtasiz yozadi (3-darsda ko'rgandek). Natija har safar bir xil, shuning uchun `run` bloki mos.

## Qachon qo'llamaslik kerak

- Uzun, ko'p qatorli blok-ifodani `let` o'ng tomoniga to'ldirish. Blok ichida o'nlab qator bo'lsa, uni nomlangan funksiyaga ajrating: o'qish va testlash osonroq.
- Chuqur `return` va oxirgi ifodani aralashtirish. Bir funksiyada ikki uslubni tartibsiz ishlatish chalg'itadi. Erta chiqishlar (guard) tepada `return` bilan, asosiy yo'l pastda oxirgi ifoda bilan: shu yetarli.
- `return` ni har joyda yozish. `return x;` oxirgi qatorda ishlaydi, lekin clippy buni ortiqcha deb ogohlantiradi (`needless_return`): oxirgi ifoda yetarli.
- `if` ifodasini chuqur ichma-ich qilish. Uch-to'rt shoxdan ko'p bo'lsa, `match` (8-dars) ko'proq mos.
- `!` ni "hech qachon bajarilmaydigan" deb ishonib, aslida bajarilishi mumkin bo'lgan joyda ishlatish. `-> !` funksiya haqiqatan qaytmasligi shart, aks holda kompilyator uni qabul qilmaydi.
- Yordamchi o'zgaruvchilarni funksiyaga "oshib" yuborish. Ko'p parametrli funksiya (besh-olti) qiyin o'qiladi; ularni struct'ga guruhlash 21-darsda.

## Boshqa tillar bilan: ifoda va statement

TypeScript/JavaScript'da `if` statement, shuning uchun `const x = if (...) ...` yozib bo'lmaydi: ternary (`a ? b : c`) va IIFE kerak. Funksiya tanasida `return` shart, unutilsa `undefined` qaytadi. Rust'da `if`, blok va `match` ifoda, `return` esa ixtiyoriy, unutilgan qiymat `()` tipini beradi va imzo bilan mos kelmasa kompilyatsiya xatosi: `undefined` ning yashirin tarqalishi yo'q.

Go'da `if` statement, ternary yo'q, funksiya qiymatni `return` bilan qaytaradi va bir nechta qiymat qaytarishi mumkin. Rust'da bir nechta qiymat tuple bilan (7-dars). Go funksiya parametrlari o'zgaruvchan (kopiya), Rust'da default o'zgarmas.

C/C++'da `=` va `,` ifoda, `if` statement; `int f() { }` qiymatsiz tugasa, undefined behavior (C++). Rust'da har bir yo'lda qiymat berish majburiy, aks holda kompilyator rad etadi.

## Xulosa

- Rust ifodaga asoslangan: `if`, `match` va blok `{ ... }` qiymat beradi. `let` statement va uni ifoda sifatida ishlatib bo'lmaydi.
- Blokning qiymati uning oxirgi ifodasi (nuqta-vergulsiz). `;` ifoda qiymatini tashlaydi va blokni `()` qiladi, shu sabab funksiya oxiridagi tasodifiy `;` E0308 beradi.
- Funksiya imzosida parametr tiplari va qaytarish tipi majburiy yoziladi. Parametrlar default holatda o'zgarmas. `return` erta chiqish uchun, oddiy yo'l oxirgi ifoda.
- `if` qiymat bersa, ikkala shoxning tipi bir xil bo'lishi va `else` bo'lishi kerak (E0308, E0317).
- `()` qiymatsiz tip, `!` hech qachon tugamaydigan hisoblash tipi (`panic!`, `exit`, cheksiz sikl). Never type Rust 1.100.0 da barqarorlashtirilgan.
