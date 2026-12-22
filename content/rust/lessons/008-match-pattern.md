---
n: 8
slug: match-pattern
title: "match, pattern'lar, if let va let-else"
summary: "match ifodasi va uning to'liqligi (exhaustiveness), pattern turlari (literal, range, |, @, guard, tuple, slice), if let, let-else va matches!, refutable va irrefutable pattern'lar. Compiler xatolari E0004, E0005 va let-else'dagi diverge talabi."
duration: 45
sources:
  - id: rust-book
    note: "Chapter 6.2 (The match Control Flow Construct), 6.3 (Concise Control Flow with if let and let...else), Chapter 19 (Patterns and Matching: refutability va pattern sintaksisi)"
  - id: rust-ref
    note: "Expressions: match expressions; Patterns: literal, range, identifier (@), or-pattern, slice, wildcard va rest pattern'lari; let statements (let-else)"
  - id: rust-by-example
    note: "Flow of Control: match (destructuring, guards, binding), if let, let-else, while let"
quiz:
  - q: "match speed { 0 => \"to'xtagan\", 1..=60 => \"shahar\", 61..=110 => \"trassa\" } (speed: u32) nima uchun kompilyatsiya bo'lmaydi?"
    options:
      - "Range pattern'lar match ichida ishlatilmaydi"
      - "Arm'lar tartibi noto'g'ri: kichik qiymatlar oxirida bo'lishi kerak"
      - "match har doim wildcard (_) arm'ini talab qiladi, hatto hammasi qoplanganda ham"
      - "Pattern'lar to'liq emas (E0004): 111 va undan katta qiymatlar qoplanmagan"
    answer: 3
    explain: "match to'liq (exhaustive) bo'lishi shart: u32 ning barcha qiymatlari qaysidir arm bilan qoplanishi kerak. Kompilyator aniq aytadi: `111_u32..=u32::MAX not covered`. _ har doim shart emas: agar barcha holatlarni aniq sanasangiz (masalan 111..=u32::MAX arm'i bilan), u kerak emas."
  - q: "let Ok(speed) = raw.parse::<u32>(); nima uchun xato (E0005), va qanday tuzatiladi?"
    options:
      - "let irrefutable pattern talab qiladi, Ok esa Err ga mos emas"
      - "parse::<u32> natijasini let bilan olib bo'lmaydi, faqat match bilan"
      - "Pattern'dagi speed nomi let dan oldin e'lon qilingan bo'lishi kerak"
      - "Result qiymatini faqat unwrap() yoki expect() bilan ochish mumkin"
    answer: 0
    explain: "Oddiy let doim ishlashi kerak, shuning uchun uning pattern'i irrefutable (har qanday qiymatga mos). Ok(speed) esa Err uchun mos emas, ya'ni refutable. Kompilyator o'zi taklif qiladi: let Ok(speed) = ... else { ... }. unwrap() ham ishlaydi, lekin xatoda panic."
  - q: "let Ok(speed) = raw.parse::<u32>() else { println!(\"noto'g'ri\"); }; nima uchun kompilyatsiya bo'lmaydi?"
    options:
      - "let-else'da pattern faqat Option bo'la oladi, Result uchun match yoziladi"
      - "else bloki diverge qilishi shart (return, panic!), u esa () qaytaryapti"
      - "else bloki ichida println! kabi makrolarni chaqirish umuman taqiqlangan"
      - "else blokida speed uchun zaxira qiymat berilmagan: blok u32 qaytarishi kerak"
    answer: 1
    explain: "let-else'da pattern mos kelmasa else bloki ishlaydi va undan keyin kod speed bog'lanmagan holda davom etmasligi kerak. Shuning uchun blok hech qachon normal tugamaydigan (! tipli) bo'lishi shart: return, break, continue yoki panic!. Kompilyator: expected `!`, found `()`."
  - q: "match x { 0..=100 => \"A\", 50 => \"B\", _ => \"C\" } da x = 50 bo'lsa natija nima va kompilyator nima deydi?"
    options:
      - "\"B\": aniq literal pattern range pattern'dan ustun turadi, ogohlantirish yo'q"
      - "\"A\": birinchi mos arm ishlaydi, 50 arm'i 'unreachable pattern' deb belgilanadi"
      - "Kompilyatsiya xatosi: ikkita arm bitta qiymatga mos kelishi taqiqlangan"
      - "\"A\" va \"B\" ketma-ket bajariladi, kompilyator ustma-ust pattern'ni bildirmaydi"
    answer: 1
    explain: "Arm'lar yuqoridan pastga tekshiriladi va birinchi mos kelgani ishlaydi. Aniqlik hisobga olinmaydi. 50 arm'ini 0..=100 butunlay qoplaydi, shuning uchun kompilyator unreachable_patterns ogohlantirishini beradi (xato emas). Fall-through yo'q: ikkita arm bajarilmaydi."
  - q: "fn f(r: &[f64]) { match r { [] => ..., [only] => ..., [first, .., last] => ... } } da [first, .., last] pattern'i qaysi slice'lar bilan mos?"
    options:
      - "Uzunligi aniq uchta bo'lgan slice'lar: first, o'rta element va last"
      - "Istalgan slice, chunki `..` bo'sh va bitta elementli holatni ham qoplaydi"
      - "Kamida ikki elementli slice'lar, o'rtadagilari tashlab ketiladi"
      - "Uzunligi juft slice'lar, chunki first va last juft bo'lib bog'lanadi"
    answer: 2
    explain: ".. rest pattern'i nol yoki undan ko'p elementga mos keladi, lekin first va last ikki alohida element, shuning uchun kamida ikkita kerak. Bo'sh va bitta elementli slice oldingi arm'larga tushadi. Uchala arm birga barcha uzunliklarni qoplaydi, shuning uchun match to'liq."
  - q: "match arm'larida guard (n if n < 100 => ...) ishlatilganda to'liqlik tekshiruvi qanday ishlaydi?"
    options:
      - "Kompilyator guard shartlarini tahlil qilib, ular hammasini qoplashini aniqlaydi"
      - "Guard'li arm'lar to'liqlik hisobiga kirmaydi: guard'siz arm kerak"
      - "Guard ishlatilgan match to'liq deb qabul qilinadi va wildcard talab qilinmaydi"
      - "Guard match arm'ida emas, faqat if let va while let shartlarida ishlatiladi"
    answer: 1
    explain: "Kompilyator ixtiyoriy bool ifodani tahlil qila olmaydi, shuning uchun 'match arms with guards don't count towards exhaustivity'. Mantiqan to'liq ko'ringan ikki guard ham E0004 beradi. Guard'siz range yoki wildcard kerak."
task:
  title: "match bilan javob kodlari va let-else bilan summa"
  prompt: |
    To'lov servisi shlyuz javob kodini matnga aylantiradi va foydalanuvchi kiritgan summani sinflaydi. Hozirgi kod `if/else if` zanjiri va stub'dan iborat, testlar yiqiladi.

    1. `status_text(code: u16)` ni `match` bilan qayta yozing: `200..=299` -> "muvaffaqiyatli", `401` yoki `403` -> "ruxsat yo'q" (or-pattern), `404` -> "topilmadi", `500..=599` -> "server xatosi", qolgani -> "noma'lum".
    2. `describe_amount(raw: &str)` ni yozing: matn (bo'shliqlari bilan) `u64` ga aylanmasa "noto'g'ri summa" (let-else bilan, `else` ichida `return`), `0` -> "nol summa", `1..=99_999` -> "kichik", qolgani -> "katta".

    Imzolar va testlarga tegmang.
  lang: rust
  starter: |
    /// To'lov shlyuzi javob kodi matni.
    fn status_text(code: u16) -> &'static str {
        if code == 200 || code == 201 {
            "muvaffaqiyatli"
        } else if code == 401 {
            "ruxsat yo'q"
        } else if code >= 500 {
            "server xatosi"
        } else {
            "noma'lum"
        }
    }

    /// Summa matnini sinflaydi: "noto'g'ri summa", "nol summa",
    /// "kichik" (1..=99_999), "katta" (100_000 va undan ortiq).
    fn describe_amount(raw: &str) -> &'static str {
        let _ = raw;
        "noto'g'ri summa"
    }

    fn main() {
        for code in [200, 403, 404, 503] {
            println!("{code}: {}", status_text(code));
        }
        for raw in ["0", "2500", "250000", "abc"] {
            println!("{raw}: {}", describe_amount(raw));
        }
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn success_range() {
            assert_eq!(status_text(200), "muvaffaqiyatli");
            assert_eq!(status_text(204), "muvaffaqiyatli");
            assert_eq!(status_text(299), "muvaffaqiyatli");
        }

        #[test]
        fn auth_and_not_found() {
            assert_eq!(status_text(401), "ruxsat yo'q");
            assert_eq!(status_text(403), "ruxsat yo'q");
            assert_eq!(status_text(404), "topilmadi");
        }

        #[test]
        fn server_and_unknown() {
            assert_eq!(status_text(500), "server xatosi");
            assert_eq!(status_text(503), "server xatosi");
            assert_eq!(status_text(302), "noma'lum");
            assert_eq!(status_text(600), "noma'lum");
        }

        #[test]
        fn amounts() {
            assert_eq!(describe_amount("abc"), "noto'g'ri summa");
            assert_eq!(describe_amount(" 0 "), "nol summa");
            assert_eq!(describe_amount("2500"), "kichik");
            assert_eq!(describe_amount("100000"), "katta");
        }
    }
  solution: |
    /// To'lov shlyuzi javob kodi matni.
    fn status_text(code: u16) -> &'static str {
        match code {
            200..=299 => "muvaffaqiyatli",
            401 | 403 => "ruxsat yo'q",
            404 => "topilmadi",
            500..=599 => "server xatosi",
            _ => "noma'lum",
        }
    }

    /// Summa matnini sinflaydi: "noto'g'ri summa", "nol summa",
    /// "kichik" (1..=99_999), "katta" (100_000 va undan ortiq).
    fn describe_amount(raw: &str) -> &'static str {
        let Ok(amount) = raw.trim().parse::<u64>() else {
            return "noto'g'ri summa";
        };
        match amount {
            0 => "nol summa",
            1..=99_999 => "kichik",
            _ => "katta",
        }
    }

    fn main() {
        for code in [200, 403, 404, 503] {
            println!("{code}: {}", status_text(code));
        }
        for raw in ["0", "2500", "250000", "abc"] {
            println!("{raw}: {}", describe_amount(raw));
        }
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn success_range() {
            assert_eq!(status_text(200), "muvaffaqiyatli");
            assert_eq!(status_text(204), "muvaffaqiyatli");
            assert_eq!(status_text(299), "muvaffaqiyatli");
        }

        #[test]
        fn auth_and_not_found() {
            assert_eq!(status_text(401), "ruxsat yo'q");
            assert_eq!(status_text(403), "ruxsat yo'q");
            assert_eq!(status_text(404), "topilmadi");
        }

        #[test]
        fn server_and_unknown() {
            assert_eq!(status_text(500), "server xatosi");
            assert_eq!(status_text(503), "server xatosi");
            assert_eq!(status_text(302), "noma'lum");
            assert_eq!(status_text(600), "noma'lum");
        }

        #[test]
        fn amounts() {
            assert_eq!(describe_amount("abc"), "noto'g'ri summa");
            assert_eq!(describe_amount(" 0 "), "nol summa");
            assert_eq!(describe_amount("2500"), "kichik");
            assert_eq!(describe_amount("100000"), "katta");
        }
    }
  solutionNotes: |
    - `match` kodlarni oraliqlar bilan ifodalaydi: `200..=299` o'rniga ikkita tenglik emas, butun oraliq. `401 | 403` or-pattern bir arm'da ikkita qiymat. Oxirgi `_` qolgan barcha `u16` qiymatlarini qoplaydi (to'liqlik).
    - Arm tartibi muhim emas bu yerda, chunki oraliqlar kesishmaydi. Kesishsa, birinchi mos kelgan arm ishlaydi va keyingisi `unreachable pattern` ogohlantirishini beradi.
    - `let Ok(amount) = ... else { return ... }` xato yo'lini tepada ajratib, qolgan kodni "baxtli yo'l" sifatida pastga chekinishsiz qoldiradi. `else` bloki `return` bilan diverge qiladi, aks holda E0308.
    - `raw.trim()` bo'shliqlarni olib tashlaydi: `" 0 "` testi shuni tekshiradi. `parse::<u64>()` manfiy yoki kasr matnda xato qaytaradi, shuning uchun ular "noto'g'ri summa".
    - Ichki `match amount` ham to'liq: `0`, `1..=99_999` va `_` birgalikda butun `u64` ni qoplaydi.
  checklist:
    - "To'rtala test o'tadi"
    - "`status_text` `match` va range/or-pattern bilan yozilgan, `if` zanjiri qolmagan"
    - "`describe_amount` let-else bilan xato yo'lini erta qaytaradi"
    - "Funksiya imzolari va testlar o'zgarmagan"
---

## Muammo

Dasturlar doim "bu qiymat qaysi ko'rinishda" degan savolga javob beradi: to'lov shlyuzi 200 qaytardimi, 402 mi, 503 mi; foydalanuvchi kiritgan matn son bo'ldimi yoki yo'qmi; ro'yxat bo'shmi, bitta elementlimi yoki ko'pmi. An'anaviy yechim: `if/else if` zanjiri yoki `switch`. Ikkalasida ham xavf bir xil: bitta holatni unutish. C'dagi `switch` unutilgan `break` tufayli keyingi `case`ga "tushib ketadi" (fall-through), unutilgan `default` esa jimgina hech narsa qilmaydi. JavaScript'da `switch` bir xil tuzoqlarga ega va qiymat qaytarmaydi. `if` zanjirida yangi holat (masalan, yangi javob kodi) qo'shilganda, uni qayta ishlashni unutish kompilyatsiyaga ta'sir qilmaydi.

Rust'ning javobi `match` ifodasi. Uning uchta kafolati bor. Birinchisi: u ifoda, ya'ni qiymat qaytaradi (5-dars). Ikkinchisi: u to'liq (exhaustive): kompilyator barcha mumkin bo'lgan qiymatlar qoplanganini tekshiradi va birortasi unutilsa kompilyatsiya qilmaydi. Uchinchisi: fall-through yo'q, birinchi mos arm bajariladi va tugaydi. `match` ning "chap tomoni" esa pattern: qiymatning shaklini tasvirlovchi yozuv, u bir vaqtda tekshiradi va qiymat qismlarini nomga bog'laydi.

Bu darsda kurs davomida eng ko'p uchraydigan konstruksiyani o'rganamiz. Keyingi modullarda `match` enum'lar (22-dars) va xato qiymatlari (31-dars) bilan ishlashning asosiy vositasi bo'ladi. Hozir pattern'larning o'zini sodda tiplarda: sonlar, tuple va slice'larda o'rganamiz.

## Asosiy g'oya

### match: ifoda va to'liqlik

```rust
fn describe(speed: u32) -> &'static str {
    match speed {
        0 => "to'xtagan",
        1..=60 => "shahar tezligi",
        61..=110 => "trassa tezligi",
        _ => "limitdan oshgan",
    }
}
```

Tuzilishi: `match` dan keyin tekshiriladigan qiymat (scrutinee), keyin figurali qavs ichida `pattern => ifoda,` ko'rinishidagi arm'lar. Har bir arm'ning qiymati bitta tipga ega bo'lishi kerak (bu yerda `&'static str`), butun `match` shu qiymatga aylanadi, shuning uchun u funksiyaning oxirgi ifodasi. Pattern'lar: `0` literal, `1..=60` oraliq (6-darsdagi range yozuvi, ikkala chegara kiritilgan), `_` wildcard: "boshqa har qanday qiymat".

Wildcard'ni olib tashlasak nima bo'lishini ko'ring. Bu kod kompilyatsiya bo'lmaydi:

```rust
fn describe(speed: u32) -> &'static str {
    match speed {
        0 => "to'xtagan",
        1..=60 => "shahar tezligi",
        61..=110 => "trassa tezligi",
    }
}

fn main() {
    println!("{}", describe(95));
}
```

```text
error[E0004]: non-exhaustive patterns: `111_u32..=u32::MAX` not covered
 --> l8a.rs:2:11
  |
2 |     match speed {
  |           ^^^^^ pattern `111_u32..=u32::MAX` not covered
  |
  = note: the matched value is of type `u32`
help: ensure that all possible cases are being handled by adding a match arm with a wildcard pattern or an explicit pattern as shown
  |
5 ~         61..=110 => "trassa tezligi",
6 ~         111_u32..=u32::MAX => todo!(),
  |
```

Xabar aniq qaysi qiymatlar unutilganini ko'rsatadi: 111 dan `u32::MAX` gacha. Bu kuchli xususiyat: oraliqlarni ham hisoblaydi. Kodni keyinroq o'zgartirsangiz (masalan `u32` o'rniga `u8` qilsangiz yoki arm olib tashlasangiz), kompilyator qayta ishlanishi kerak joylarni o'zi topadi. `if` zanjirida bunday kafolat yo'q.

### Arm'lar tartibi

Arm'lar yuqoridan pastga tekshiriladi, birinchi mos kelgani ishlaydi. Pattern'ning "aniqligi" hisobga olinmaydi. Oldingi arm keyingisini to'liq qoplab qo'ysa, kompilyator ogohlantiradi:

```text
warning: unreachable pattern
 --> l8f.rs:5:9
  |
4 |         0..=100 => "me'yorda",
  |         ------- matches all the relevant values
5 |         50 => "yarim",
  |         ^^ no value can reach this
```

Bu yerda `0..=100` birinchi, shuning uchun `50` arm'i hech qachon ishlamaydi. Ogohlantirish xato emas, lekin odatda niyat va kod mos kelmasligini bildiradi. Aniqroq pattern'larni tepaga, umumiylarini pastga qo'ying.

### Pattern turlari

Rust Book va Reference pattern'larning keng ro'yxatini beradi. Kundalik kodda eng ko'p kerak bo'ladiganlari:

| Pattern | Misol | Ma'nosi |
|---|---|---|
| Literal | `0`, `'A'`, `true` | Aynan shu qiymat |
| Oraliq | `1..=60`, `'a'..='z'` | Oraliqdagi har qanday qiymat |
| Or | `401 \| 403` | Ikkala variantdan biri |
| Wildcard | `_` | Har qanday qiymat, bog'lanmaydi |
| Identifier | `n` | Har qanday qiymat, `n` nomiga bog'lanadi |
| `@` bog'lash | `n @ 1..=60` | Oraliqni tekshiradi va qiymatni `n` ga ham bog'laydi |
| Tuple | `(0, _)`, `(1..=30, true)` | Har bir pozitsiya o'z pattern'iga mos |
| Slice | `[first, .., last]` | Elementlarni ajratadi, `..` nol yoki undan ortiq elementga mos |

`|` jadvalda `\|` deb yozilgan, kodda oddiy `|`. Guard (`if shart`) arm'ga qo'shimcha bool shart qo'shadi:

```rust
fn gear_hint(speed: u32, loaded: bool) -> &'static str {
    match (speed, loaded) {
        (0, _) => "neytral",
        (1..=30, true) => "past uzatma",
        (s, _) if s > 100 => "yuqori uzatma, ehtiyot bo'ling",
        _ => "o'rta uzatma",
    }
}
```

Ikki qiymat (`speed`, `loaded`) tuple'ga o'raladi va bitta `match` bilan tekshiriladi. Birinchi arm: tezlik nol, yuk ixtiyoriy. Uchinchi arm'da `s` tezlikni oladi va guard `s > 100` qo'shimcha shart.

Guard'larning muhim cheklovi: kompilyator ixtiyoriy bool ifodani tahlil qila olmaydi, shuning uchun guard'li arm'lar to'liqlik hisobiga kirmaydi. Quyidagi ikki guard mantiqan hamma qiymatni qoplaydi, lekin kompilyator buni ko'ra olmaydi:

```text
error[E0004]: non-exhaustive patterns: `0_u32..=u32::MAX` not covered
  = note: the matched value is of type `u32`
  = note: match arms with guards don't count towards exhaustivity
```

(Kod: `n if n < 100 => ..., n if n >= 100 => ...`.) Yechim: oxirgi arm'dan guard'ni olib tashlash yoki `_` qo'yish.

### Slice pattern'lari va resultlar

Slice'larni ham pattern bilan ajratish mumkin (7-dars): `[]` bo'sh, `[only]` bitta element, `[first, .., last]` kamida ikki element (birinchi va oxirgi). Bu uch pattern birgalikda barcha uzunliklarni qoplaydi va kompilyator buni tekshiradi:

```rust
fn show(readings: &[f64]) {
    match readings {
        [] => println!("o'lchov yo'q"),
        [only] => println!("bitta o'lchov: {only}"),
        [first, .., last] => println!("birinchi {first}, oxirgi {last}"),
    }
}
```

Bu kod ishlaydi, chunki `readings[0]` kabi indekslash va panic yo'q: har bir uzunlik uchun alohida yo'l.

Natijalar bilan ham `match` shunday ishlaydi. `parse::<u32>()` matnni songa aylantiradi va `Result` qaytaradi: `Ok(qiymat)` yoki `Err(xato)`. `Result` 31-darsda batafsil; hozir pattern sifatida o'qish yetarli:

```rust
const FALLBACK_KMH: u32 = 30;

fn read_speed(raw: &str) -> u32 {
    match raw.trim().parse::<u32>() {
        Ok(value) => value,
        Err(_) => FALLBACK_KMH,
    }
}
```

`Ok(value)` pattern'i ichidagi qiymatni `value` ga bog'laydi. `Err(_)` xatoning tafsilotiga e'tibor bermaymiz. Ikkala shox ham `u32` beradi. `Option` (`Some(x)` va `None`) uchun ham xuddi shunday (22-dars).

## Chuqurroq: if let, let-else, refutability

### if let

Faqat bitta pattern'ni qayta ishlash kerak bo'lsa, to'liq `match` ortiqcha. `if let` bitta pattern'ni tekshiradi, qolganini `else` ga tashlaydi:

```rust
fn main() {
    if let Ok(value) = "55".parse::<u32>() {
        println!("if let: {value}");
    } else {
        println!("if let: son emas");
    }
}
```

Narxi: kompilyator to'liqlikni tekshirmaydi. `match` bilan yangi holat qo'shilganda xato olasiz, `if let` bilan esa sizga sezdirmasdan e'tiborsiz qoldiriladi. Shuning uchun bir nechta variantni ayirmoqchi bo'lsangiz, `match` ni tanlang. 6-darsda ko'rgan let chains (2024 edition) `if let ... && shart` ko'rinishida shartni kengaytiradi.

### Refutable va irrefutable pattern'lar

Pattern'lar ikki xil. Irrefutable (inkor qilib bo'lmaydigan) pattern har qanday qiymatga mos keladi: `x`, `(a, b)`. Refutable pattern ba'zi qiymatlarga mos kelmaydi: `Ok(x)` (`Err` ga mos emas), `1..=60`. Oddiy `let` va funksiya parametrlari faqat irrefutable pattern qabul qiladi, chunki mos kelmaslik holatida nima qilishni bilmaydi:

```rust
fn main() {
    let raw = "42";
    let Ok(speed) = raw.parse::<u32>();
    println!("{speed}");
}
```

```text
error[E0005]: refutable pattern in local binding
 --> l8b.rs:3:9
  |
3 |     let Ok(speed) = raw.parse::<u32>();
  |         ^^^^^^^^^ pattern `Err(_)` not covered
  |
  = note: `let` bindings require an "irrefutable pattern", like a `struct` or an `enum` with only one variant
help: you might want to use `let...else` to handle the variant that isn't matched
  |
3 |     let Ok(speed) = raw.parse::<u32>() else { todo!() };
  |                                        ++++++++++++++++
```

Kompilyator o'zi yechim ko'rsatyapti.

### let-else

`let PATTERN = ifoda else { ... };` pattern mos kelsa nomlarni bog'laydi va kodni davom ettiradi, mos kelmasa `else` blokini bajaradi. Bu blok diverge qilishi shart: `return`, `break`, `continue` yoki `panic!`, ya'ni normal tugamasligi kerak. Chunki `else` dan keyin `speed` bog'lanmagan holda kod davom etolmaydi:

```rust
fn main() {
    let raw = "42x";
    let Ok(speed) = raw.parse::<u32>() else {
        println!("noto'g'ri");
    };
    println!("{speed}");
}
```

```text
error[E0308]: `else` clause of `let...else` does not diverge
 --> l8c.rs:3:45
  |
3 |       let Ok(speed) = raw.parse::<u32>() else {
  |  _____________________________________________^
4 | |         println!("noto'g'ri");
5 | |     };
  | |_____^ expected `!`, found `()`
  |
  = help: try adding a diverging expression, such as `return` or `panic!(..)`
```

Bu yerda 5-darsda ko'rgan `!` tipi qo'llanilmoqda: `else` bloki `!` bo'lgani uchun kompilyator `speed` har doim bog'langan deb hisoblaydi. Naqsh: xato yo'lini funksiya boshida "erta chiqish" (guard clause) bilan ajratib, asosiy mantiqni chuqur ichma-ich `if` siz yozish:

```rust
fn check(raw: &str) -> &'static str {
    let Ok(speed) = raw.trim().parse::<u32>() else {
        return "son emas";
    };
    if speed > 110 { "limitdan oshgan" } else { "me'yorda" }
}

fn main() {
    println!("{} / {}", check("72"), check("abc"));
}
```

`matches!` makrosi esa "bu pattern'ga mos keladimi" degan savolga `bool` beradi: `matches!(95, 61..=110)` ni `match` yozmasdan ishlatish mumkin.

## Misol: hammasi bitta dasturda

```rust run
const FALLBACK_KMH: u32 = 30;

fn describe(speed: u32) -> &'static str {
    match speed {
        0 => "to'xtagan",
        1..=60 => "shahar tezligi",
        61..=110 => "trassa tezligi",
        _ => "limitdan oshgan",
    }
}

fn gear_hint(speed: u32, loaded: bool) -> &'static str {
    match (speed, loaded) {
        (0, _) => "neytral",
        (1..=30, true) => "past uzatma",
        (s, _) if s > 100 => "yuqori uzatma, ehtiyot bo'ling",
        _ => "o'rta uzatma",
    }
}

fn read_speed(raw: &str) -> u32 {
    match raw.trim().parse::<u32>() {
        Ok(value) => value,
        Err(_) => FALLBACK_KMH,
    }
}

fn show(readings: &[f64]) {
    match readings {
        [] => println!("o'lchov yo'q"),
        [only] => println!("bitta o'lchov: {only}"),
        [first, .., last] => println!("birinchi {first}, oxirgi {last}"),
    }
}

fn check(raw: &str) -> &'static str {
    let Ok(speed) = raw.trim().parse::<u32>() else {
        return "son emas";
    };
    if speed > 110 { "limitdan oshgan" } else { "me'yorda" }
}

fn main() {
    for speed in [0, 45, 95, 130] {
        println!("{speed}: {}", describe(speed));
    }
    println!("{}", gear_hint(20, true));
    println!("{}", gear_hint(0, false));
    println!("{}", gear_hint(120, false));
    println!("{}", gear_hint(70, true));

    let level = 150;
    let band = match level {
        n @ 0..=99 => format!("{n}: past"),
        n @ 100..=199 => format!("{n}: o'rta"),
        n => format!("{n}: yuqori"),
    };
    println!("{band}");

    println!("{} {}", read_speed(" 72 "), read_speed("72x"));

    show(&[]);
    show(&[41.5]);
    show(&[41.5, 40.9, 39.8]);

    if let Ok(value) = "55".parse::<u32>() {
        println!("if let: {value}");
    } else {
        println!("if let: son emas");
    }

    println!("{} / {}", check("72"), check("abc"));
    println!("{}", matches!(95, 61..=110));
}
```

```text
0: to'xtagan
45: shahar tezligi
95: trassa tezligi
130: limitdan oshgan
past uzatma
neytral
yuqori uzatma, ehtiyot bo'ling
o'rta uzatma
150: o'rta
72 30
o'lchov yo'q
bitta o'lchov: 41.5
birinchi 41.5, oxirgi 39.8
if let: 55
me'yorda / son emas
true
```

Natijani o'qing. `gear_hint(70, true)` birinchi uch arm'ga mos kelmaydi (`70` ning `1..=30` ga tushmasligi, `s > 100` yolg'on) va `_` ga tushadi. `gear_hint(120, false)` uchinchi arm'ga guard orqali tushadi. `n @ 100..=199` `150` ni tekshirib, qiymatni `n` ga bog'laydi: `@` bo'lmasa oraliq pattern qiymatni nomga bog'lamaydi. `format!` `println!` ga o'xshaydi, lekin natijani matn (`String`, 14-dars) sifatida qaytaradi, shuning uchun uchala arm bir xil tipga ega.

## Qachon qo'llamaslik kerak

- Ikki shoxli oddiy shart uchun `match` yozmang. `if x > 100 { .. } else { .. }` ravshanroq. `match` ko'p variantli yoki shaklga bog'liq tanlov uchun.
- Bitta variant kerak bo'lib, qolganlarini e'tiborsiz qoldirsangiz `if let`/`let-else` yetarli. Lekin yangi variant qo'shilganda ham e'tiborsiz qolishini unutmang: kompilyator sizni ogohlantirmaydi. Bunday xavf muhim bo'lsa `match` ni tanlang.
- `_` ni "hamma narsani yutuvchi" sifatida beparvo ishlatmang. Enum (22-dars) kengayganda `_` yangi variantni jimgina yutib yuboradi: muhim holatlarni aniq sanab chiqing, `_` ni haqiqatan "e'tiborsiz" holat uchun qoldiring.
- Guard'larni murakkab mantiq uchun to'plamang. Uch-to'rt guard'li arm o'qishni qiyinlashtiradi va to'liqlikni yo'qotadi (kompilyator guard'ni hisobga olmaydi): shartlarni alohida nomlangan funksiyaga chiqaring.
- let-else'ni oddiy ifoda uchun ishlatmang. Ketma-ket beshta `let ... else` ham o'qilmay qoladi: xato tipi bilan `?` operatori (32-dars) ko'p hollarda tozaroq.
- Range pattern'lar bilan float'larni solishtirmang: `0.0..=1.0` pattern'ga float ruxsat etiladi, lekin chegaralar va NaN bilan ehtiyot bo'lish kerak (3-dars) va to'liqlik tekshiruvi ular uchun qiyinlashadi.
- `match` ichida katta bloklar yozmang. Har arm bir-ikki qator bo'lsin; kattasi alohida funksiyaga ketsin.

## Boshqa tillar bilan: match va switch

JavaScript/TypeScript'da `switch` fall-through qiladi (har `case`da `break` kerak), qiymat qaytarmaydi, faqat tenglikni tekshiradi (`===`) va to'liqlikni tekshirmaydi (TypeScript'da `never` bilan hiyla bor). Rust'dagi `match` ifoda, oraliq, tuple va slice pattern'larini qabul qiladi va to'liqlikni majburlaydi. TypeScript'dagi destructuring (`const [a, b] = arr`) Rust pattern'larining kichik bir qismi: Rust'da refutable pattern ham bo'ladi.

Go'dagi `switch` fall-through qilmaydi (Rust kabi), lekin to'liqlikni tekshirmaydi va oraliq pattern'lari yo'q (`case x >= 1 && x <= 60` kabi shartlar yoziladi). Go'da `if v, err := f(); err != nil { ... }` naqshi Rust'dagi `match`/`if let`/let-else o'rnini bosadi: xato yo'lini unutish Rust'da kompilyatsiya xatosi bo'lishi mumkin, Go'da esa yo'q.

C'da `switch` faqat integral qiymatlar bilan ishlaydi, fall-through standart. Rust'dagi `match` unda `break` kerak emas, va u hech qachon yuqoridagi arm'ga "tushib ketmaydi".

## Xulosa

- `match` ifoda va to'liq (exhaustive) bo'lishi shart: unutilgan qiymat oralig'i E0004 bilan to'xtatiladi. Fall-through yo'q, birinchi mos arm bajariladi.
- Pattern'lar: literal, oraliq (`1..=60`), or (`401 | 403`), wildcard (`_`), bog'lash (`n`, `n @ 1..=60`), tuple va slice (`[first, .., last]`). Guard (`if`) to'liqlik hisobiga kirmaydi.
- `if let` bitta pattern uchun, `matches!` bool javob uchun. Ikkalasi ham to'liqlikni tekshirmaydi, shuning uchun yangi variant qo'shilganda jimgina e'tiborsiz qoladi.
- Oddiy `let` faqat irrefutable pattern qabul qiladi (E0005). Refutable pattern uchun `let ... else { ... }`: else bloki diverge qilishi shart (`return`, `break`, `continue`, `panic!`), aks holda E0308.
- Arm'lar yuqoridan pastga tekshiriladi: aniq pattern'ni tepaga qo'ying, qamrab olingan arm `unreachable pattern` ogohlantirishini beradi.
