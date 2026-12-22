---
n: 3
slug: ozgaruvchilar-tiplar
title: "O'zgaruvchilar, mutability, shadowing va skalyar tiplar"
summary: "let bilan bog'lash default holatda o'zgarmas, mut nimani o'zgartiradi, shadowing va mut farqi, const va static, tip inference. Skalyar tiplar: butun sonlar, f32/f64 va ularni solishtirish tuzoqlari, bool, char (Unicode scalar value) va ularning o'lchamlari."
duration: 40
sources:
  - id: rust-book
    note: "Chapter 3.1 (Variables and Mutability: immutability, constants, shadowing) va Chapter 3.2 (Data Types: scalar tiplar)"
  - id: rust-ref
    note: "Types: Numeric types (type.numeric), Textual types: char (type.char); Items: Constant items (items.const) va Static items (items.static)"
  - id: rust-std
    note: "std::mem::size_of, f64::EPSILON, f64::NAN, char::len_utf8, i32::MAX hujjatlari"
quiz:
  - q: "Quyidagi kod nima qiladi? let level = 10; let level = level + 5; println!(\"{level}\");"
    options:
      - "Kompilyatsiya xatosi: level bir scope ichida ikki marta e'lon qilib bo'lmaydi"
      - "Kompilyatsiya xatosi: o'zgarmas level'ga qayta qiymat berilgan (E0384)"
      - "15 chiqaradi: ikkinchi let eskisini soya qiluvchi yangi level yaratadi"
      - "10 chiqaradi: bir xil nomli ikkinchi let e'tiborsiz qoldiriladi"
    answer: 2
    explain: "let har safar yangi bog'lash yaratadi. Bu shadowing: eski level hali xotirada bo'lishi mumkin, lekin nom endi yangisiga ishora qiladi. E0384 faqat mavjud o'zgarmas bog'lashga `=` bilan qayta qiymat berilganda chiqadi, ikkinchi `let` esa qayta tayinlash emas."
  - q: "Qaysi holatda mut o'rniga shadowing tanlash to'g'ri?"
    options:
      - "Tip o'zgarishi kerak: matn (&str) o'sha nom bilan songa aylanadi"
      - "Sikldagi hisoblagich qiymatini har aylanishda bittaga oshirib borish kerak"
      - "Yig'indini to'plash kerak: sikl tanasida har safar `let total = total + x;` yozish"
      - "Ikki thread bitta o'zgaruvchining qiymatini navbat bilan yangilashi kerak"
    answer: 0
    explain: "mut qiymatni o'zgartiradi, lekin tipni emas: `let mut x = 72; x = \"yuz\";` E0308 beradi. Shadowing yangi bog'lash bo'lgani uchun tip o'zgarishi mumkin. Sikl hisoblagichi mut talab qiladi, chunki bitta bog'lashning qiymati o'zgaradi."
  - q: "const SPEED_LIMIT = 110; kodi nima uchun kompilyatsiya bo'lmaydi?"
    options:
      - "const nomlari katta harfda yozilishi shart emas, shuning uchun xato boshqa joyda"
      - "const faqat funksiya ichida e'lon qilinadi"
      - "const'ning tipi aniq yozilishi shart: const SPEED_LIMIT: u32 = 110;"
      - "const qiymati faqat butun son bo'la olmaydi"
    answer: 2
    explain: "Reference: constant item'lar aniq tipga ega bo'lishi kerak, inference ishlamaydi. Katta harf faqat konvensiya. const global scope'da ham, funksiya ichida ham e'lon qilinadi va har qanday constant expression bo'lishi mumkin."
  - q: "let sum = 0.1 + 0.2; println!(\"{}\", sum == 0.3); nima chiqaradi va nima uchun?"
    options:
      - "true: kompilyator 0.1 + 0.2 ni aniq o'nli kasr kabi hisoblaydi"
      - "false: 0.1 va 0.2 ikkilik kasrda aniq ifodalanmaydi"
      - "Kompilyatsiya xatosi: f64 qiymatlarini == operatori bilan solishtirib bo'lmaydi"
      - "Dastur panic qiladi: float taqqoslashda aniqlik yo'qolishi tekshiriladi"
    answer: 1
    explain: "f64 IEEE 754 binary64 formatida, 0.1 va 0.2 aniq saqlanmaydi, shu sabab yig'indi 0.3 dan biroz farq qiladi. == f64 uchun ruxsat etilgan va xato bermaydi, lekin natija kutilmagan. To'g'ri yo'l: farq belgilangan tolerantlikdan kichikligini tekshirish."
  - q: "Quyidagilardan qaysi biri to'g'ri? (64-bitli platformada)"
    options:
      - "char 1 bayt, chunki u matndagi bitta belgini, ya'ni bitta baytni saqlaydi"
      - "char 4 bayt va u matndagi bitta Unicode scalar value'ni saqlaydi"
      - "char 2 bayt, chunki u Java'dagi kabi bitta UTF-16 kod birligini saqlaydi"
      - "char o'lchami o'zgaruvchan: UTF-8 dagi kabi belgiga qarab 1-4 bayt bo'ladi"
    answer: 1
    explain: "Rust'da char har doim 4 bayt, har qanday Unicode scalar value'ni saqlay oladi. String ichida esa UTF-8 kodlash ishlatiladi va belgi 1-4 bayt egallaydi: Cyrillic 'Ў' 2 bayt, '€' 3 bayt. Bu farq 14-darsda muhim bo'ladi."
  - q: "Servis foydalanuvchi balansini (so'm) f64 da saqlaydi va 0.1 + 0.2 kabi qo'shishlar qiladi. Nima tavsiya etiladi?"
    options:
      - "f32 tipiga o'tish: u tezroq hisoblaydi, kam joy oladi va xato to'plamaydi"
      - "Hech narsa qilmaslik: f64 ning aniqligi har qanday pul hisobiga yetarli"
      - "f64 ni saqlab, har safar == o'rniga abs() < EPSILON bilan solishtirish"
      - "Eng kichik birlikda (tiyin) butun son sifatida (i64) saqlash"
    answer: 3
    explain: "Pul uchun o'nli kasrlarni ikkilik suzuvchi nuqtada saqlash yig'indida xato to'playdi. Butun son aniq hisoblanadi. f32 aniqligi yanada kam, tolerantlik bilan solishtirish esa to'planadigan xatoni yo'qotmaydi, faqat uni yashiradi."
task:
  title: "Suzuvchi nuqtali sonlarni to'g'ri solishtirish"
  prompt: |
    Yoqilg'i datchigidan kelgan daraja va kutilgan daraja solishtiriladi. `same_level` funksiyasi `a == b` ishlatadi, shuning uchun `0.1 + 0.2` va `0.3` mos kelmaydi (birinchi test yiqiladi).

    Vazifa:
    1. Tolerantlikni `TOLERANCE` nomli `const` sifatida e'lon qiling (tipi `f64`, qiymati `1e-9`).
    2. `same_level` ni `(a - b).abs() < TOLERANCE` asosida qayta yozing.
    3. `main` ichida matnni songa aylantirishda shadowing ishlating: `let reading: f64 = reading.parse().unwrap();`.

    Testlar va funksiya imzosi o'zgarmaydi. `NaN` ikkala tomonda ham mos kelmasligi kerak (u o'z-o'ziga teng emas).
  lang: rust
  starter: |
    fn same_level(a: f64, b: f64) -> bool {
        a == b
    }

    fn main() {
        let reading = "0.30";
        let level: f64 = reading.parse().unwrap();
        let expected = 0.1 + 0.2;
        println!("daraja: {level}, kutilgan: {expected}");
        println!("mos: {}", same_level(level, expected));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn sums_of_fractions_match() {
            assert!(same_level(0.1 + 0.2, 0.3));
        }

        #[test]
        fn different_levels_do_not_match() {
            assert!(!same_level(40.5, 40.6));
        }

        #[test]
        fn nan_never_matches() {
            assert!(!same_level(f64::NAN, f64::NAN));
        }
    }
  solution: |
    const TOLERANCE: f64 = 1e-9;

    fn same_level(a: f64, b: f64) -> bool {
        (a - b).abs() < TOLERANCE
    }

    fn main() {
        let reading = "0.30";
        let reading: f64 = reading.parse().unwrap();
        let expected = 0.1 + 0.2;
        println!("daraja: {reading}, kutilgan: {expected}");
        println!("mos: {}", same_level(reading, expected));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn sums_of_fractions_match() {
            assert!(same_level(0.1 + 0.2, 0.3));
        }

        #[test]
        fn different_levels_do_not_match() {
            assert!(!same_level(40.5, 40.6));
        }

        #[test]
        fn nan_never_matches() {
            assert!(!same_level(f64::NAN, f64::NAN));
        }
    }
  solutionNotes: |
    - `0.1 + 0.2` ikkilik kasrda `0.30000000000000004`, `0.3` esa undan farq qiladi. `==` bit darajasida teng bo'lishni talab qiladi, shuning uchun test yiqildi.
    - `TOLERANCE` `const` bo'lgani uchun tipi aniq yozilgan (`f64`), nomi katta harfda va qiymat kompilyatsiya vaqtida ma'lum. Sehrli raqam kodning o'rtasida emas, bitta joyda.
    - `NaN` bilan `(a - b).abs() < TOLERANCE` ifodasi `NaN < 1e-9` ga aylanadi, u esa doim `false`. Ya'ni NaN uchun alohida tekshiruv shart emas.
    - Shadowing: `reading` avval `&str`, keyin `f64`. `mut` bilan bunga erishib bo'lmasdi, chunki mut tipni o'zgartirmaydi. Eski `&str` nom endi ko'rinmaydi, tasodifan ishlatib yuborish xavfi yo'q.
    - Absolyut tolerantlik (1e-9) katta kattaliklar uchun mos emas. Nisbiy tolerantlik kerak bo'lsa, formula murakkablashadi: bu to'liq yechim emas, yaxshi boshlang'ich.
  checklist:
    - "Uchala test o'tadi"
    - "`TOLERANCE` `const` sifatida, aniq `f64` tipi bilan e'lon qilingan"
    - "`same_level` ichida `==` ishlatilmagan"
    - "`main` ichida `reading` shadowing bilan `&str` dan `f64` ga aylantirilgan"
---

## Muammo

Hisoblash servisida eng qimmat xatolarning bir qismi "kim bu qiymatni o'zgartirdi" savolidan boshlanadi. Datchikdan kelgan yoqilg'i darajasi funksiyaga uzatiladi. Funksiya uni "tozalash" uchun o'zgartiradi. Chaqiruvchi esa asl qiymat deb o'ylab hisobotga yozadi. JavaScript'da `let` va `var` qiymatlari doim o'zgaruvchan, `const` esa faqat nomning qayta tayinlanishini taqiqlaydi: `const reading = {level: 41.5}` ning ichki maydonini o'zgartirish mumkin. Python'da umuman o'zgarmas o'zgaruvchi tushunchasi yo'q.

Rust teskari yo'ldan boradi: o'zgaruvchi default holatda o'zgarmas, o'zgarishga ruxsat esa `mut` kalit so'zi bilan aniq yoziladi. Bu kichik qaror katta oqibat beradi: kodni o'qiyotganingizda `mut` ko'rmasangiz, bu bog'lash hech qachon o'zgarmasligiga ishonch hosil qilasiz. Ikkinchi muammo: tiplar. Rust statik tipli til, lekin tip yozishni ko'p joyda kompilyatorga qoldirish mumkin (inference). Uchinchi muammo: skalyar tiplar (sonlar, belgilar) bir qarashda hamma tilda bir xil ko'rinadi, aslida `char` nima ekanligi, `f64` ni `==` bilan solishtirish nega xavfli ekanligi, `usize` nimaga kerakligi Rust'da aniq javob talab qiladi.

Bu dars `let`, `mut`, shadowing, `const` va `static` ni, keyin to'rtta skalyar tip oilasini ko'radi: butun sonlar, suzuvchi nuqtali sonlar, `bool` va `char`. Butun sonlarning overflow va konversiyalari keyingi darsda (4-dars) alohida ko'riladi.

## Asosiy g'oya

### let va default immutability

`let` nomga qiymat bog'laydi. Bog'lash default holatda o'zgarmas. Bu kod kompilyatsiya bo'lmaydi:

```rust
fn main() {
    let speed = 72;
    println!("tezlik: {speed}");
    speed = 85;
    println!("tezlik: {speed}");
}
```

Haqiqiy `rustc 1.100.1` chiqishi (qisqartirilgan):

```text
error[E0384]: cannot assign twice to immutable variable `speed`
 --> l3a.rs:4:5
  |
2 |     let speed = 72;
  |         ----- first assignment to `speed`
3 |     println!("tezlik: {speed}");
4 |     speed = 85;
  |     ^^^^^^^^^^ cannot assign twice to immutable variable
  |
help: consider making this binding mutable
  |
2 |     let mut speed = 72;
  |         +++
```

Xabarni o'qing: kompilyator birinchi tayinlash qayerdaligini (2-qator), ikkinchisi qayerda (4-qator) ko'rsatadi va yechimni taklif qiladi: `let mut speed`. Bu yerda taklif to'g'ri. Lekin har safar "kompilyator aytdi" deb `mut` qo'shavermang: avval o'zingizdan so'rang, qiymat haqiqatan o'zgarishi kerakmi, yoki yangi nom yoki yangi bog'lash mantiqan to'g'rimi.

`mut` qiymatni o'zgartirishga ruxsat beradi, lekin tipni emas. Quyidagi kod ham kompilyatsiya bo'lmaydi:

```rust
fn main() {
    let mut speed = 72;
    speed = "yuz";
    println!("{speed}");
}
```

```text
error[E0308]: mismatched types
 --> l3b.rs:3:13
  |
2 |     let mut speed = 72;
  |                     -- expected due to this value
3 |     speed = "yuz";
  |             ^^^^^ expected integer, found `&str`
```

Bu yerda inference ishlagan: `72` dan kompilyator `speed` butun son deb xulosa qildi va endi uni boshqa tipga o'zgartirib bo'lmaydi. TypeScript'dagi `let speed = 72; speed = "yuz"` xatosiga o'xshaydi, lekin Rust'da tip qiymatning xotiradagi o'lchami va joylashuvini ham belgilaydi (masalan, `i32` doim 4 bayt), TypeScript'da esa tiplar kompilyatsiyadan keyin yo'qoladi.

Kompilyator ishlatilmagan o'zgaruvchini ham ogohlantiradi:

```text
warning: unused variable: `temperature`
 --> l3w.rs:3:9
  |
3 |     let temperature = 21.0;
  |         ^^^^^^^^^^^ help: if this is intentional, prefix it with an underscore: `_temperature`
```

Ataylab ishlatilmaydigan bog'lash uchun nomni `_` bilan boshlang (`_temperature`). Ogohlantirishni e'tiborsiz qoldirish o'rniga uni nolga tushiring: real loyihada CI ogohlantirishni xato deb hisoblashi mumkin (88-dars).

### Shadowing: yangi bog'lash, qayta tayinlash emas

Bir xil nom bilan `let` ni qayta yozish yangi bog'lash yaratadi. Eski bog'lash "soya ostida" qoladi:

```rust
fn main() {
    let reading = "41.5";
    let reading: f64 = reading.parse().unwrap();
    let reading = reading * 2.0;
    println!("ikki barobar: {reading}");
}
```

Birinchi `reading` matn (`&str`), ikkinchisi son (`f64`), uchinchisi yana `f64`. Hammasi bitta nom, lekin uchta alohida bog'lash. `parse()` natijasi `Result` bo'lgani uchun `unwrap()` chaqirdik: xato bo'lsa dastur panic qiladi. `Result` va xatolar bilan to'g'ri ishlash 31-32 darslarda; bu yerda e'tibor shadowing'ga.

Shadowing va `mut` ni solishtiring:

| | `let mut x` | `let x` (shadowing) |
|---|---|---|
| Yangi bog'lash? | Yo'q, bitta bog'lash o'zgaradi | Ha, har safar yangi |
| Tipni o'zgartirish mumkinmi? | Yo'q | Ha |
| Keyin yana o'zgarmasmi? | Yo'q, o'zgaruvchan qoladi | Ha, yangi bog'lash o'zgarmas |
| Blok tugagach | Qiymat o'zgarib qoladi | Eski bog'lash qaytadi (agar ichki blokda soya bo'lsa) |

Oxirgi qator muhim. Ichki blokda soya qilingan nom blok tugagach o'z kuchini yo'qotadi:

```rust
fn main() {
    let level = 1;
    {
        let level = level + 10;
        println!("ichki blok: {level}");
    }
    println!("tashqi blok: {level}");
}
```

Chiqish `ichki blok: 11`, keyin `tashqi blok: 1`. Ichki `level` alohida bog'lash edi va blok bilan birga tugadi.

### const va static

`const` har doim o'zgarmas (unga `mut` yozib bo'lmaydi), istalgan scope'da, shu jumladan global scope'da e'lon qilinadi va faqat constant expression bilan boshlanadi. Rust Book'ning konvensiyasi: nomlar katta harfda, so'zlar `_` bilan ajratilgan (`SPEED_LIMIT_KMH`). Reference ikkita muhim detalni aytadi: tip aniq yozilishi shart (inference ishlamaydi) va `const` ishlatilgan har joyda qiymat shunchaki "joylashtiriladi" (inlined), alohida xotira manzili kafolatlanmaydi.

```rust
const SPEED_LIMIT_KMH: u32 = 110;
```

`static` `const`ga o'xshaydi, lekin u dastur xotirasidagi yagona joy: unga barcha reference'lar bir xil manzilga ishora qiladi. O'zgaruvchan `static mut` xavfli (unsafe) va 68-darsdan oldin ishlatmaymiz. Kundalik kodda sehrli raqamlar (`110`, `0.000001`) o'rniga nomlangan `const` ishlating.

## Chuqurroq: skalyar tiplar

Skalyar tip bitta qiymatni ifodalaydi. Rust'da to'rtta oila bor: butun sonlar, suzuvchi nuqtali sonlar, `bool` va `char`.

### Butun sonlar

Reference'ga ko'ra unsigned tiplar `u8`, `u16`, `u32`, `u64`, `u128`, signed (ikkining to'ldiruvchisi) tiplar esa `i8` dan `i128` gacha. Raqam bitlar sonini bildiradi. Bundan tashqari `usize` va `isize` bor: ularning o'lchami platformaning ko'rsatkich (pointer) o'lchamiga teng. 64-bitli Linux'da `usize` 8 bayt. Massiv va kolleksiyalar indekslari va uzunligi doim `usize` (7-dars), shu sabab bu tip kodda tez-tez uchraydi. Izoh uchun: Reference `usize` kamida 16 bit ekanini aytadi, lekin ko'p kod 32 yoki 64 bit deb faraz qiladi.

Tip yozilmasa, butun literal default `i32` bo'ladi. Literal'lar uchun yozuv imkoniyatlari: `1_000_000` (pastki chiziq o'qish uchun), `0xFF` (16-lik), `0b1010_1010` (ikkilik), `b'A'` (baytli literal, tipi `u8`), `0b1010_1010u8` (tip suffiksi bilan).

### Suzuvchi nuqtali sonlar

`f32` va `f64` IEEE 754-2008 "binary32" va "binary64" formatlari. Default literal tipi `f64` (Rust Book). Eng muhim saboq: o'nli kasrlarning ko'pchiligi ikkilik kasrda aniq ifodalanmaydi. Quyida buni va boshqa o'lchamlarni bir dasturda ko'ramiz. Ikkinchi saboq: `NaN` (not a number) o'z-o'ziga teng emas, shu sabab `f64` da `Eq` (to'liq tenglik) trait'i yo'q, faqat `PartialEq`. Bu 26-darsda batafsil, lekin amaliy xulosa shu yerdayoq kerak: suzuvchi nuqtali sonlarni `==` bilan solishtirmang, tolerantlik bilan solishtiring.

### bool va char

`bool` ikki qiymat (`true`, `false`) va 1 bayt egallaydi. `char` Reference'ga ko'ra bitta Unicode scalar value, ya'ni surrogate bo'lmagan code point. U doim 4 bayt egallaydi, shuning uchun `'Ў'` ham, `'€'` ham, emoji ham bitta `char`. Bir tirnoqli `'a'` char, ikki tirnoqli `"a"` esa matn (`&str`). Bayt (`u8`) va char'ni aralashtirmang: `b'A'` bu `u8` (qiymat 65), `'A'` esa `char`. Matn UTF-8 da saqlanganda esa har bir belgi 1-4 bayt oladi, shu sabab string bilan ishlashda "bitta belgi" va "bitta bayt" ni ajratish kerak (14-dars).

## Misol: o'zgaruvchilar va tiplar bir dasturda

Birinchi dastur `let`, `mut`, shadowing, blok scope va `const` ni ko'rsatadi:

```rust run
const SPEED_LIMIT_KMH: u32 = 110;

fn main() {
    let reading = "41.5";
    let reading: f64 = reading.parse().unwrap();
    let reading = reading * 2.0;
    println!("ikki barobar: {reading}");

    let mut speed = 72;
    println!("boshlang'ich: {speed}");
    speed += 13;
    println!("o'zgargan: {speed}");

    let level = 1;
    {
        let level = level + 10;
        println!("ichki blok: {level}");
    }
    println!("tashqi blok: {level}");
    println!("limit: {SPEED_LIMIT_KMH} km/soat");
}
```

```text
ikki barobar: 83
boshlang'ich: 72
o'zgargan: 85
ichki blok: 11
tashqi blok: 1
limit: 110 km/soat
```

`speed += 13` `speed = speed + 13` ning qisqa yozuvi va `mut` talab qiladi. `{reading}` format satrida o'zgaruvchi nomi to'g'ridan-to'g'ri ishlatilgan. `reading` 83 deb chiqdi (`83.0` emas): `f64` `Display` formatida butun qiymatli sonni nuqtasiz yozadi.

Ikkinchi dastur skalyar tiplarning o'lchamlarini va suzuvchi nuqtali tuzoqni ko'rsatadi:

```rust run
use std::mem::size_of;

fn main() {
    println!("i32: {} bayt, max {}", size_of::<i32>(), i32::MAX);
    println!("u8: {} bayt, max {}", size_of::<u8>(), u8::MAX);
    println!("f64: {} bayt", size_of::<f64>());
    println!("bool: {} bayt", size_of::<bool>());
    println!("char: {} bayt", size_of::<char>());
    println!("usize: {} bayt", size_of::<usize>());

    let hex = 0xFF;
    let bin = 0b1010_1010u8;
    let byte = b'A';
    println!("hex={hex}, bin={bin}, byte={byte}");

    let letter = 'Ў';
    let euro = '€';
    println!(
        "{letter}: {} bayt, {euro}: {} bayt",
        letter.len_utf8(),
        euro.len_utf8()
    );

    let sum = 0.1 + 0.2;
    println!("0.1 + 0.2 = {sum}");
    println!("sum == 0.3: {}", sum == 0.3);
    println!("yaqinmi: {}", (sum - 0.3_f64).abs() < f64::EPSILON);
    let nan = f64::NAN;
    println!("NaN == NaN: {}", nan == nan);
}
```

```text
i32: 4 bayt, max 2147483647
u8: 1 bayt, max 255
f64: 8 bayt
bool: 1 bayt
char: 4 bayt
usize: 8 bayt
hex=255, bin=170, byte=65
Ў: 2 bayt, €: 3 bayt
0.1 + 0.2 = 0.30000000000000004
sum == 0.3: false
yaqinmi: true
NaN == NaN: false
```

Chiqishdagi `usize: 8 bayt` 64-bitli platforma natijasi (Linux x86_64, Rust 1.100.1), 32-bitli maqsadda 4 bo'lardi. `size_of::<T>()` dagi `::<T>` "turbofish" deb ataladi: tipni aniq beradi (25-darsda generics bilan). `clippy` oxirgi qatorga `eq_op` xatosini beradi, chunki o'z-o'ziga tenglik bu yerda ataylab ko'rsatilgan.

Bu misolda asosiy qarorlar: `0.3_f64` suffiksi tip noaniqligini yo'qotadi; solishtirish uchun `==` emas, `abs() < EPSILON`. `f64::EPSILON` 1.0 va undan keyingi eng kichik `f64` orasidagi farq: u kichik qiymatlar uchun mos, katta kattaliklar (masalan 1e6 atrofida) uchun alohida, nisbiy tolerantlik kerak bo'ladi.

## Qachon qo'llamaslik kerak

- Shadowing'ni suiiste'mol qilmang. Bir nomni besh marta soya qilish uzun funksiyada o'qishni qiyinlashtiradi: qaysi `reading` hozir qaysi tipda? Uch-to'rt qadamli "tozalash" zanjirida u qulay, lekin mantiqiy jihatdan boshqa narsa bo'lsa, yangi nom bering (`raw_reading`, `reading_liters`).
- `mut`ni "ehtiyot shart" qo'shmang. Hamma narsani `let mut` qilsangiz, immutability'ning foydasi yo'qoladi. Kompilyator ortiqcha `mut` uchun ogohlantirish beradi (`unused_mut`).
- Pul va aniq hisob-kitob uchun `f64` ishlatmang. Balans, to'lov, soliq kabi qiymatlarni eng kichik birlikda (masalan tiyinda) butun sonda saqlang va faqat chiqarishda formatlang. Bu 4-dars va to'lovlar domenida qayta chiqadi.
- `f32` ni "kichikroq va tezroq" deb tanlashdan oldin o'lchang. U aniqligi kamroq, ko'pchilik hisoblarda `f64` ishlatiladi. Bu darsda tezlik raqami keltirmaymiz, chunki o'lchamadik.
- `usize` ni domen qiymatlari uchun ishlatmang. Yoshi, narxi, soni kabi biznes qiymatlari uchun aniq o'lchamli tip (`u32`, `i64`) tanlang; `usize` indekslar va uzunliklar uchun.
- `static mut` dan qoching: u data race'ga eshik ochadi va 68-darsgacha tegmaymiz.
- `char`ni "inson ko'radigan belgi" deb tushunmang. `'é'` bitta `char` bo'lishi mumkin, lekin ba'zi ko'rinadigan belgilar bir nechta `char`dan tashkil topadi (grapheme cluster, 14-dars).

## Boshqa tillar bilan: nima o'xshash, nima boshqacha

JavaScript/TypeScript'dan: `const` o'rnida Rust'ning `let` (o'zgarmas bog'lash) ishlatiladi, `let` o'rnida esa `let mut`. Farq chuqurroq: Rust'da o'zgarmas bog'langan `Vec` ni ham o'zgartirib bo'lmaydi (`push` `mut` talab qiladi), JavaScript `const` massivga `push` qilish mumkin. TypeScript'dagi `number` aslida `f64`: Rust'da esa `i32`, `u8`, `f64` kabi tiplar alohida. `NaN !== NaN` JavaScript'da ham shunday, bu IEEE 754 xususiyati.

Go'dan: `:=` bilan qisqa e'lon va `var` bor. Go'da ichki blokda ham shadowing mavjud. Go'da butun sonlar overflow bo'lganda jimgina o'raladi, Rust'da dev profilida panic (4-dars).

C/C++'dan: C'da `int` o'lchami platformaga bog'liq, Rust'da `i32` doim 32 bit. C'da `char` 1 bayt, Rust'da `char` 4 bayt, bayt uchun `u8`. C'da `const` ishlatish ixtiyoriy, Rust'da default immutability. C/C++'da ishga tushirilmagan o'zgaruvchi tasodifiy qiymat olishi mumkin (UB), Rust'da har bir o'zgaruvchi ishlatilishidan oldin aniq qiymat olishi shart, aks holda kompilyatsiya xatosi.

## Xulosa

- `let` default holatda o'zgarmas bog'lash yaratadi. `mut` qiymatni o'zgartirishga ruxsat beradi, lekin tipni emas: E0384 va E0308 xatolarini o'qishni o'rganing.
- Shadowing (`let` ni qayta yozish) yangi bog'lash yaratadi: tip o'zgarishi mumkin, blok tugagach eski bog'lash qaytadi. Ikki xil maqsad uchun: `mut` qiymat o'zgarishi uchun, shadowing qadam-baqadam o'zgartirish uchun.
- `const` aniq tip talab qiladi va inline qilinadi, `static` esa bitta xotira manzili. Sehrli raqamlar o'rniga `const` ishlating.
- Skalyar tiplar: `i8..i128`, `u8..u128`, `isize`/`usize`, `f32`/`f64`, `bool`, `char`. Default: `i32` va `f64`. `char` har doim 4 bayt (Unicode scalar value), UTF-8 dagi o'lchami esa 1-4 bayt.
- `f64` ni `==` bilan solishtirmang (`0.1 + 0.2 != 0.3`, `NaN != NaN`): tolerantlik ishlating, pul uchun esa butun son.
