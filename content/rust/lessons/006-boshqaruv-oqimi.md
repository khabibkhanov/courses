---
n: 6
slug: boshqaruv-oqimi
title: "Boshqaruv oqimi: if, loop, while, for va label'lar"
summary: "if va else ifoda sifatida, shart faqat bool bo'lishi, uchta sikl (loop, while, for), break bilan qiymat qaytarish, range'lar, continue, label'lar va labeled block, hamda 2024 edition'dagi let chains."
duration: 40
sources:
  - id: rust-book
    note: "Chapter 3.5 (Control Flow): if ifodalari, loop, while, for, label'lar va break bilan qiymat qaytarish"
  - id: rust-ref
    note: "Expressions: If and if let expressions, Loops and other breakable expressions (expr.loop.*: label, break value, labeled block)"
  - id: rust-by-example
    note: "Flow of Control bo'limi: if/else, loop, nesting and labels, while, for and range"
quiz:
  - q: "let retries = 3; if retries { ... } nima uchun kompilyatsiya bo'lmaydi?"
    options:
      - "if sharti bool bo'lishi shart, son esa bool emas (E0308)"
      - "retries o'zgaruvchisi mut emas, shartda esa mut talab qilinadi"
      - "Son shart bo'lsa, if bilan birga else bloki ham yozilishi shart"
      - "Shart qavs ichida, ya'ni `if (retries)` shaklida yozilishi shart"
    answer: 0
    explain: "Rust shartda faqat bool qabul qiladi: nol yoki bo'sh satr 'yolg'on' hisoblanmaydi. Yozuv `if retries > 0` bo'lishi kerak. Qavs shart emas (rustc ortiqcha qavsni ogohlantiradi), mut esa shartga ta'sir qilmaydi."
  - q: "let found = for p in points { if p > 15 { break p; } }; qaysi sababdan xato (E0571)?"
    options:
      - "break for ichidagi if blokida yozilmaydi, u to'g'ridan-to'g'ri sikl tanasida bo'ladi"
      - "for sikli qiymat qaytarmaydi: `break p` faqat loop va labeled block'da mumkin"
      - "p o'zgaruvchisi sikldan tashqarida yashamaydi, shuning uchun uni break bilan bermaydi"
      - "for sikli faqat massiv bilan ishlaydi, points esa boshqa tipdagi kolleksiya"
    answer: 1
    explain: "for va while sikllari tugash vaqtini oldindan bilmaydi (iterator tugashi yoki shart yolg'on bo'lishi mumkin), shuning uchun ularning qiymati doim (). Faqat loop (u break siz tugamaydi) va labeled block break bilan qiymat qaytara oladi."
  - q: "for i in 0..5 va for i in 0..=5 sikllari nechtadan marta aylanadi?"
    options:
      - "Ikkalasi ham 5 marta: `=` belgisi sikl qadamini o'zgartirmaydi"
      - "Birinchisi 6 marta (0..5), ikkinchisi esa 5 marta (0..4) aylanadi"
      - "Ikkalasi ham 6 marta: Rust'da diapazon o'ng chegarani ham oladi"
      - "Birinchisi 5 marta (0..4 gacha), ikkinchisi 6 marta (0..5 gacha) aylanadi"
    answer: 3
    explain: "a..b chap chegarani kiritadi, o'ngini kiritmaydi. a..=b ikkala chegarani ham kiritadi. Shuning uchun 0..5 qiymatlari 0,1,2,3,4 (5 ta), 0..=5 esa 0..5 (6 ta)."
  - q: "Ichma-ich sikllarda break 'rows; nima qiladi?"
    options:
      - "Ichki siklnigina to'xtatadi, label e'tiborsiz"
      - "'rows label'li tashqi siklni to'xtatadi"
      - "Butun dasturni process::exit kabi to'xtatadi"
      - "Tashqi siklning keyingi iteratsiyasiga o'tadi"
    answer: 1
    explain: "Oddiy break eng ichki siklni to'xtatadi. Label bilan break 'rows aynan o'sha label'li siklni (bu yerda tashqi) tugatadi. Keyingi iteratsiyaga o'tish uchun continue 'rows kerak. Dasturni to'xtatish uchun process::exit yoki panic."
  - q: "while i <= readings.len() { println!(\"{}\", readings[i]); i += 1; } (readings uzunligi 3) nima bo'ladi?"
    options:
      - "Uch qiymat chop etiladi va i = 3 da chegara tekshiruvi siklni jimgina yopadi"
      - "Kompilyatsiya xatosi: kompilyator indeks diapazondan chiqishini oldindan ko'radi"
      - "Uch qiymat chop etiladi, so'ng i = 3 bo'lganda 'index out of bounds' panic bo'ladi"
      - "Dastur cheksiz aylanadi: massivdan tashqaridagi o'qishlar davom etaveradi"
    answer: 2
    explain: "Bu klassik off-by-one: <= o'rniga < kerak edi. Kompilyator bu yerda indeks qiymatini oldindan bila olmaydi, shuning uchun runtime'da bounds check panic beradi (xotira o'qilmaydi: bu C'dagi buffer overflow'dan farqi). Eng ishonchli yechim: indeksning o'zisiz for r in readings."
  - q: "Quyidagilardan qaysi birida let chains (if let ... && ...) ishlaydi?"
    options:
      - "Faqat 2015 edition'da, keyingilarida olib tashlangan"
      - "Rust 1.88 dan boshlab barcha edition'larda birdek"
      - "Faqat nightly kompilyatorda, feature flag yoqilganda"
      - "Faqat 2024 edition'da, Rust 1.88 versiyasidan boshlab"
    answer: 3
    explain: "Let chains Rust 1.88.0 da barqarorlashgan, lekin faqat 2024 edition'da (if let rescoping edition o'zgarishi bilan bog'liq). Eski edition'da bu sintaksis xato beradi. Nightly kerak emas."
task:
  title: "Off-by-one va siklni qiymat qaytaradigan qiling"
  prompt: |
    Ikki funksiyada xatolar bor.

    1. `first_over(readings, limit)` limitdan birinchi oshgan o'lchovning tartib raqamini (0 dan) qaytarishi kerak, hech biri oshmasa `readings.len()`. Hozir `while i <= readings.len()` sharti off-by-one xatosi: hech biri oshmasa `readings[i]` massivdan tashqariga chiqib panic beradi.
    2. `trips_to_reach(target_km, per_trip_km)` target_km ga yetish uchun nechta safar kerakligini qaytarishi kerak (har safar `per_trip_km`). Hozir `while total <= target_km` to'liq yetganda ham qo'shimcha safar qo'shadi (100 km ga 50 km lik safarlar bilan 2 emas, 3 chiqadi). Funksiyani `loop` va `break` bilan qiymat qaytaradigan qilib qayta yozing.

    Testlar va imzolar o'zgarmaydi.
  lang: rust
  starter: |
    /// Birinchi limitdan oshgan o'lchovning tartib raqami (0 dan).
    /// Hech biri oshmasa readings.len() qaytariladi.
    fn first_over(readings: &[f64], limit: f64) -> usize {
        let mut i = 0;
        while i <= readings.len() {
            if readings[i] > limit {
                return i;
            }
            i += 1;
        }
        readings.len()
    }

    /// target_km ga yetish uchun nechta safar kerak (har safar per_trip_km).
    fn trips_to_reach(target_km: u32, per_trip_km: u32) -> u32 {
        let mut trips = 0;
        let mut total = 0;
        while total <= target_km {
            total += per_trip_km;
            trips += 1;
        }
        trips
    }

    fn main() {
        let readings = [41.5, 40.9, 112.0, 39.8];
        println!("birinchi oshgan: {}", first_over(&readings, 100.0));
        println!("safarlar: {}", trips_to_reach(100, 50));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn finds_first() {
            assert_eq!(first_over(&[1.0, 5.0, 9.0], 4.0), 1);
        }

        #[test]
        fn none_over_returns_len() {
            assert_eq!(first_over(&[1.0, 2.0], 10.0), 2);
        }

        #[test]
        fn exact_distance() {
            assert_eq!(trips_to_reach(100, 50), 2);
        }

        #[test]
        fn rounds_up() {
            assert_eq!(trips_to_reach(120, 50), 3);
        }
    }
  solution: |
    /// Birinchi limitdan oshgan o'lchovning tartib raqami (0 dan).
    /// Hech biri oshmasa readings.len() qaytariladi.
    fn first_over(readings: &[f64], limit: f64) -> usize {
        let mut i = 0;
        while i < readings.len() {
            if readings[i] > limit {
                return i;
            }
            i += 1;
        }
        readings.len()
    }

    /// target_km ga yetish uchun nechta safar kerak (har safar per_trip_km).
    fn trips_to_reach(target_km: u32, per_trip_km: u32) -> u32 {
        let mut trips = 0;
        let mut total = 0;
        loop {
            total += per_trip_km;
            trips += 1;
            if total >= target_km {
                break trips;
            }
        }
    }

    fn main() {
        let readings = [41.5, 40.9, 112.0, 39.8];
        println!("birinchi oshgan: {}", first_over(&readings, 100.0));
        println!("safarlar: {}", trips_to_reach(100, 50));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn finds_first() {
            assert_eq!(first_over(&[1.0, 5.0, 9.0], 4.0), 1);
        }

        #[test]
        fn none_over_returns_len() {
            assert_eq!(first_over(&[1.0, 2.0], 10.0), 2);
        }

        #[test]
        fn exact_distance() {
            assert_eq!(trips_to_reach(100, 50), 2);
        }

        #[test]
        fn rounds_up() {
            assert_eq!(trips_to_reach(120, 50), 3);
        }
    }
  solutionNotes: |
    - `i <= readings.len()` da oxirgi iteratsiyada `i == len`, `readings[len]` esa mavjud emas. Indekslar `0..len` oralig'ida: shart `i < readings.len()`. Rust bu yerda xotirani o'qimaydi, bounds check panic beradi.
    - `trips_to_reach` da `while total <= target_km` shartni sikl boshida tekshiradi: `total == target_km` bo'lganda ham yana bir safar qo'shadi. `loop` da avval safarni qo'shamiz, keyin `total >= target_km` ni tekshiramiz va `break trips` bilan natijani qaytaramiz.
    - `break trips` qiymatli break: butun `loop` ifodasi `trips` qiymatiga aylanadi va u funksiyaning oxirgi ifodasi bo'lgani uchun `return` kerak emas. Faqat `loop` buni qila oladi (`while` va `for` emas).
    - Kamida bir safar bajarilishi `loop` ning tabiiy xususiyati (do-while kabi). `target_km == 0` holati uchun testlar yo'q: bu holatda natija 1 bo'ladi, 0 emas.
    - Indeksli `while` o'rniga iteratorlar (`iter().position(...)`, 42-43 darslar) bunday off-by-one imkoniyatini umuman yo'qotadi.
  checklist:
    - "To'rtala test o'tadi (`cargo test` yoki `rustc --test`)"
    - "`first_over` hech biri oshmagan holatda panic qilmaydi"
    - "`trips_to_reach` `loop` va `break` bilan qiymat qaytaradi"
    - "Funksiya imzolari va testlar o'zgarmagan"
---

## Muammo

Qaror qabul qilish va takrorlash har dasturning asosi: sensor ko'rsatkichi limitdan oshdimi, qayta urinish necha marta qilinadi, buyurtmalar ro'yxatidan birinchi muvaffaqiyatsizi qaysi. Boshqaruv oqimi konstruksiyalari ko'p tilda deyarli bir xil ko'rinadi (`if`, `while`, `for`), lekin tafsilotlarda xatolar yashiringan. JavaScript'da `if (retries)` nol, bo'sh satr, `NaN` va `null` ni jimgina "yolg'on" deb hisoblaydi. C'da `if (x = 5)` tayinlash bo'lib, har doim "rost". `for (i = 0; i <= n; i++)` off-by-one xatosi massivdan tashqarini o'qishga olib keladi. Ichma-ich siklni bitta `break` bilan to'xtatib bo'lmaydi, shuning uchun bayroq o'zgaruvchilar kerak.

Rust bu muammolarning bir qismini tilda hal qiladi. Shart faqat `bool` bo'lishi mumkin. Sikllarning to'rtta ko'rinishi bor va ulardan faqat bittasi (`loop`) qiymat qaytara oladi. Ichma-ich siklni label bilan to'g'ridan-to'g'ri to'xtatish mumkin. `for` esa indeks bilan emas, qiymatlarning o'zi ustida aylanadi, shu sabab off-by-one xatosi qiyinroq yoziladi. Bu darsda shularni ko'ramiz va 2024 edition'da kelgan qulaylik, let chains, bilan tanishamiz.

## Asosiy g'oya

### if va else: shart faqat bool

```rust
fn main() {
    let speed = 95;
    if speed > 110 {
        println!("limitdan oshgan");
    } else if speed == 0 {
        println!("to'xtagan");
    } else {
        println!("me'yorda");
    }
}
```

Qavs shart emas (`if (speed > 110)` yozilsa, kompilyator ortiqcha qavs haqida ogohlantiradi), figurali qavs esa majburiy: bir qatorli tanada ham `{ }` yozilishi kerak. Bu C'dagi mashhur "goto fail" turidagi xatolarni (qavssiz `if` ning ikkinchi qatori shartga kirmay qolishi) yo'qotadi.

Shart doim `bool`. Boshqa tillardagi "truthy/falsy" qoidasi yo'q:

```rust
fn main() {
    let retries = 3;
    if retries {
        println!("qayta urinish");
    }
}
```

```text
error[E0308]: mismatched types
 --> l6a.rs:3:8
  |
3 |     if retries {
  |        ^^^^^^^ expected `bool`, found integer
```

To'g'risi `if retries > 0`. Bu qat'iylik "nol va bo'sh satr ham yolg'on" degan JavaScript xatolaridan saqlaydi: niyat har doim ochiq yoziladi. 5-darsda ko'rganimizdek, `if` ifoda ham: `let grade = if speed > 100 { 'A' } else { 'B' };`.

### loop: cheksiz sikl va qiymat bilan break

`loop` o'zi to'xtamaydi: `break` yoki `return` yoki panic kerak. Uning noyob xususiyati: `break` qiymat olib chiqadi, shunda butun `loop` ifodasi shu qiymatga aylanadi. Qayta urinish naqshi uchun ideal:

```rust
fn read_sensor(attempt: u32) -> f64 {
    if attempt >= 3 { 40.5 } else { 0.0 }
}

fn main() {
    let mut attempt = 0;
    let level = loop {
        attempt += 1;
        let value = read_sensor(attempt);
        if value > 0.0 {
            break value;
        }
        println!("urinish {attempt}: javob yo'q");
    };
    println!("{attempt}-urinishda daraja: {level}");
}
```

Reference'ning aniq qoidasi: `break` siz `loop` ifodasi hech qachon tugamaydi va tipi `!` (5-dars). `break` bor bo'lsa, `loop` ning tipi barcha `break` qiymatlari tipiga mos bo'lishi kerak.

### while va for

`while` sharti rost bo'lguncha aylanadi: `while liters > 20.0 { liters -= 12.5; }`. Yo'qlik: `while` qiymat bermaydi, uning qiymati `()`.

`for` iterator ustida aylanadi. Eng sodda iterator: range. `1..5` 1, 2, 3, 4 ni beradi (o'ng chegara kiritilmaydi), `1..=5` esa 5 ni ham kiritadi. Massiv ham to'g'ridan-to'g'ri `for` ga beriladi:

```rust
fn main() {
    let speeds = [62, 118, 95];
    for speed in speeds {
        if speed > 110 {
            println!("limitdan oshgan: {speed}");
            continue;
        }
        println!("me'yorda: {speed}");
    }
}
```

`continue` joriy iteratsiyani tashlab keyingisiga o'tadi. `for` ning ichki mexanikasi (qaysi trait ishlatiladi, `iter()` va `into_iter()` farqi, `speeds` ko'chadimi yoki yo'qmi) 42-darsda; hozircha: massiv va range ustida `for x in ...` yozish xavfsiz va tavsiya etiladigan usul. `.rev()` kabi metodlar ham shu darsdagi range bilan ishlaydi: `for n in (1..=3).rev()` 3, 2, 1 ni beradi.

Tavsiya: iloji bo'lsa `for` ni indeksli `while` dan afzal ko'ring. Bu kod off-by-one xatosiga ega:

```rust
fn main() {
    let readings = [41.5, 40.9, 39.8];
    let mut i = 0;
    while i <= readings.len() {
        println!("{}", readings[i]);
        i += 1;
    }
}
```

Dastur uch qiymatni chop etib, keyin to'xtaydi (chiqish kodi 101):

```text
thread 'main' (7349) panicked at l6e.rs:5:24:
index out of bounds: the len is 3 but the index is 3
```

C'da bu xotiradan chiqib ketgan o'qish (buffer over-read) va undefined behavior bo'lardi, Rust'da esa chegarani tekshirish panic bilan to'xtatadi: xotira xavfsiz, lekin dastur baribir buzilgan. `for r in readings` esa indeksni umuman ishlatmaydi va xatoni yozib bo'lmaydi.

## Chuqurroq: label'lar, labeled block va let chains

### Ichma-ich sikllar va label

Oddiy `break` eng ichki siklni to'xtatadi. Tashqi siklni to'xtatish uchun sikl oldiga label (`'nom:`) qo'yiladi va `break 'nom` yoziladi. Reference label sintaksisini lifetime'ga o'xshash deb tasvirlaydi (apostrof bilan boshlanadi, 16-darsdagi lifetime'lar bilan bog'liq emas):

```rust
fn main() {
    let grid = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
    let mut visited = 0;
    let mut found = false;
    'rows: for row in grid {
        for cell in row {
            visited += 1;
            if cell == 6 {
                found = true;
                break 'rows;
            }
        }
    }
    println!("topildi: {found}, ko'rilgan: {visited}");
}
```

Bu yerda `break 'rows` ikkala siklni bir zumda tugatadi. Label'siz holatda tashqi sikl uchun `found` bayrog'ini har iteratsiyada tekshirish kerak bo'lardi. `continue 'rows` esa tashqi siklning keyingi iteratsiyasiga o'tadi. Barcha to'rt turdagi sikl ( `loop`, `while`, `while let`, `for`) label'ni qabul qiladi.

### Labeled block

Reference'ga ko'ra labeled block "bir marta bajariladigan sikl"ga o'xshaydi: undan `break` bilan erta chiqish va qiymat qaytarish mumkin (Rust 1.65.0, 2022-11-03 dan barqaror). Bu ichma-ich `if` zanjirini tekis qiladi:

```rust
fn main() {
    let level = 40.5;
    let class = 'check: {
        if level < 30.0 {
            break 'check "past";
        }
        if level < 45.0 {
            break 'check "o'rta";
        }
        "yuqori"
    };
    println!("sinf: {class}");
}
```

Blokning oxirgi ifodasi (`"yuqori"`) agar hech qaysi `break` ishlamasa qiymat bo'ladi. Labeled block'da `continue` yo'q (u sikl emas).

### let chains: 2024 edition

Rust 1.88.0 (2025-06-26) da "let chains" barqarorlashtirilgan, lekin faqat 2024 edition'da: Edition Guide sababini "if let rescoping" o'zgarishi bilan edition-gated ekanligi deb tushuntiradi. Bu `if` va `while` shartida bir nechta `let` ni `&&` bilan oddiy bool shartlar bilan zanjirlash imkonini beradi. `if let` va pattern'larni 8-darsda o'rganamiz, hozir faqat shakl kerak: matnni songa aylantirish muvaffaqiyatli bo'lsa (`Ok`) va son 110 dan katta bo'lsa ishlaydigan bitta shart.

```rust
fn main() {
    let raw = "112";
    if let Ok(speed) = raw.parse::<u32>()
        && speed > 110
    {
        println!("limitdan oshgan: {speed}");
    }
}
```

Xuddi shu fayl `--edition 2021` bilan kompilyatsiya qilinsa, kompilyator aniq aytadi:

```text
error: let chains are only allowed in Rust 2024 or later
 --> l6f.rs:3:8
  |
3 |     if let Ok(speed) = raw.parse::<u32>()
  |        ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
```

Let chains'siz bu ikki ichma-ich `if` yoki `match` bo'lardi. Sizning loyihangiz edition 2024 bo'lsa (bu kursdagi barcha kod shunday), bu imkoniyat tayyor.

### Shart va sikl ifoda sifatida: tiplar

- `if/else` ifodasi: ikkala shox bir xil tipda, `else` siz `()`.
- `loop`: `break` qiymatlari tipiga ega (yoki `!`).
- `while` va `for`: har doim `()`. Ularda `break` bilan qiymat qaytarib bo'lmaydi:

```rust
fn main() {
    let points = [10, 20, 30];
    let found = for p in points {
        if p > 15 {
            break p;
        }
    };
    println!("{found:?}");
}
```

```text
error[E0571]: `break` with value from a `for` loop
 --> l6b.rs:5:13
  |
3 |     let found = for p in points {
  |                 --------------- you can't `break` with a value in a `for` loop
4 |         if p > 15 {
5 |             break p;
  |             ^^^^^^^ can only break with a value inside `loop` or breakable block
```

Sabab: `for` sikli iterator tugashi bilan ham tugaydi, bu holatda qiymat yo'q. `loop` esa faqat `break` bilan tugaydi, shuning uchun qiymat kafolatlangan. Qidiruv natijasini qaytarish uchun iterator metodlari (`position`, `find`) ishlatiladi (43-dars).

## Misol: sensor so'rovi, hisoblagich va qidiruv

```rust run
fn read_sensor(attempt: u32) -> f64 {
    if attempt >= 3 { 40.5 } else { 0.0 }
}

fn main() {
    // loop + break qiymat bilan
    let mut attempt = 0;
    let level = loop {
        attempt += 1;
        let value = read_sensor(attempt);
        if value > 0.0 {
            break value;
        }
        println!("urinish {attempt}: javob yo'q");
    };
    println!("{attempt}-urinishda daraja: {level}");

    // while
    let mut liters = 50.0;
    while liters > 20.0 {
        liters -= 12.5;
    }
    println!("qolgan: {liters}");

    // for + range
    let mut sum = 0;
    for km in 1..=5 {
        sum += km;
    }
    println!("1..=5 yig'indisi: {sum}");
    for n in (1..=3).rev() {
        println!("teskari: {n}");
    }

    // massiv ustida for, continue
    let speeds = [62, 118, 95];
    for speed in speeds {
        if speed > 110 {
            println!("limitdan oshgan: {speed}");
            continue;
        }
        println!("me'yorda: {speed}");
    }

    // label bilan ichma-ich sikl
    let grid = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
    let mut visited = 0;
    let mut found = false;
    'rows: for row in grid {
        for cell in row {
            visited += 1;
            if cell == 6 {
                found = true;
                break 'rows;
            }
        }
    }
    println!("6 topildi: {found}, ko'rilgan katak: {visited}");

    // labeled block
    let class = 'check: {
        if level < 30.0 {
            break 'check "past";
        }
        if level < 45.0 {
            break 'check "o'rta";
        }
        "yuqori"
    };
    println!("sinf: {class}");
}
```

```text
urinish 1: javob yo'q
urinish 2: javob yo'q
3-urinishda daraja: 40.5
qolgan: 12.5
1..=5 yig'indisi: 15
teskari: 3
teskari: 2
teskari: 1
me'yorda: 62
limitdan oshgan: 118
me'yorda: 95
6 topildi: true, ko'rilgan katak: 6
sinf: o'rta
```

Qarorlar. Qayta urinishda `loop` + `break value` tanlandi, chunki urinishlar soni oldindan noma'lum va natija sikldan chiqishi kerak: `let mut level = 0.0; while level == 0.0 { ... }` kabi vaqtinchalik o'zgaruvchisiz. `while liters > 20.0` da `liters` qiymati 50, 37.5, 25, 12.5 bo'ladi va sikl 12.5 da tugaydi: shart tekshiruvi sikl boshida, shuning uchun 25 > 20 hali rost va yana bir marta ayiriladi. Qidiruvda 6 soni oltinchi katakda topiladi (1,2,3,4,5,6), qolgan uch katak umuman ko'rilmaydi: label'siz `break` faqat ichki satrni to'xtatardi va tashqi sikl yana ikki satrni aylanardi.

## Qachon qo'llamaslik kerak

- Indeksli `while` yoki `for i in 0..v.len()` o'rniga qiymatlar ustida `for` ishlating: bounds check'ning ham, off-by-one xatosining ham keragi qolmaydi. Indeks haqiqatan kerak bo'lsa (masalan, ikki massivni parallel yurish), `enumerate` (42-dars) ko'proq mos. `clippy` `for i in 0..v.len()` naqshiga `needless_range_loop` bilan ogohlantiradi.
- Cheksiz sikl uchun `while true` emas, `loop` yozing: `rustc` `while true` ga `while_true` ogohlantirishini beradi ("denote infinite loops with `loop { ... }`"). Kompilyator `loop` ning cheksizligini biladi va uning tipi `!` bo'lishi mumkin.
- Label'larni haddan tashqari ko'p ishlatmang. Uch-to'rt darajali ichma-ich sikl va ko'p label o'qilishi qiyin: sikl tanasini alohida funksiyaga ajratib, `return` ishlatish ko'pincha tozaroq.
- Sikl ichida kolleksiyani o'zgartirmang. Rust'da bu odatda borrow checker xatosi bo'ladi (12-darsda): `for x in &v { v.push(..) }` kompilyatsiya bo'lmaydi.
- Cheksiz `loop` ni timeout va to'xtatish sharti bo'lmasdan ishlatmang. Servis kodida qayta urinishlar soni va kutish vaqti cheklanishi kerak: aks holda tashqi tizim ishlamaganda sizning servisingiz CPU'ni 100% band qiladi.
- Qiymat qidirish uchun qo'lda sikl yozish o'rniga iterator metodlari (`position`, `find`, `any`, `all`) bor: ular niyatni nomlaydi (43-dars).

## Boshqa tillar bilan: boshqaruv oqimi

JavaScript/TypeScript'da shart "truthy/falsy" bo'ladi (`if (items.length)`), Rust'da faqat `bool`. JavaScript'dagi `for...of` Rust'ning `for x in ...` siklini eslatadi, `for (let i = 0; i < n; i++)` esa Rust'da yo'q: u `for i in 0..n` ga aylanadi. `break` bilan qiymat qaytarish JavaScript'da yo'q (IIFE yoki bayroq kerak), Rust'da `loop` va labeled block shuni beradi.

Go'da yagona sikl kalit so'zi `for` (u `while` va `loop` rolini ham bajaradi), Rust'da uchta alohida sikl bor. Go'da `if` shartida qavs yo'q, figurali qavs majburiy: Rust bilan bir xil. Go'dagi `break Label` va `continue Label` Rust'dagi `break 'label` ga aynan mos keladi. Go'da `switch` bor, Rust'da `match` (8-dars) ancha kuchli.

C/C++'da shart sonni "rost/yolg'on" deb qabul qiladi, `if (x = 5)` kabi tayinlash xatosi keng tarqalgan. Rust'da shart faqat `bool`, tayinlash esa `()` qaytaradi, shu sabab `if x = 5 { }` kompilyatsiya bo'lmaydi. C'da `goto` va ichma-ich sikl uchun bayroqlar ishlatiladi, Rust'da label'li `break`.

## Xulosa

- `if` sharti faqat `bool`, qavs shart emas, figurali qavs majburiy. `if` ifoda: ikkala shox bir tipda, qiymat kerak bo'lsa `else` majburiy.
- Uchta sikl: `loop` (cheksiz, `break value` bilan qiymat qaytaradi), `while` (shart bilan) va `for` (iterator ustida). `while` va `for` qiymati `()`.
- `a..b` o'ng chegarani kiritmaydi, `a..=b` kiritadi. Qiymatlar ustida `for x in ...` indeksli sikldan xavfsizroq: off-by-one panic'ini oldini oladi.
- `'label:` bilan ichma-ich siklni bir `break 'label` yoki `continue 'label` bilan boshqarish mumkin. Labeled block (`'a: { ... break 'a value; ... }`) Rust 1.65 dan: tekis erta chiqish va qiymat.
- Let chains (`if let ... && ...`) Rust 1.88.0 da barqarorlashgan va faqat 2024 edition'da ishlaydi.
