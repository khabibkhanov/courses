---
n: 7
slug: tuple-array-slice
title: "Tuple, array, slice va &str: birinchi tanishuv"
summary: "Tuple (turli tipli qat'iy guruh), array (uzunligi tipga kiradigan bir xil tipli ketma-ketlik), slice (&[T]: ko'rsatkich va uzunlik) va &str. Indekslash qoidalari, bounds check, get bilan xavfsiz kirish va bu tiplarning xotiradagi o'lchamlari."
duration: 40
sources:
  - id: rust-book
    note: "Chapter 3.2 (Data Types: The Tuple Type, The Array Type, invalid array element access) va Chapter 4.3 (The Slice Type)"
  - id: rust-ref
    note: "Types: Tuple types, Array types, Slice types, Textual types: str; Expressions: Array and slice indexing expressions"
  - id: rust-std
    note: "Primitive tiplar hujjatlari: slice (get, len, is_empty, first), array, str (len, byte indekslash va char chegarasi)"
quiz:
  - q: "let a = [1, 2, 3]; let b = [1, 2]; println!(\"{}\", a == b); nima bo'ladi?"
    options:
      - "false chop etiladi: uzunliklar farq qilgani uchun massivlar teng emas"
      - "true chop etiladi: == faqat ikkalasida bor umumiy elementlarni solishtiradi"
      - "Kompilyatsiya xatosi: [i32; 3] va [i32; 2] boshqa-boshqa tiplar"
      - "Runtime panic: == bajarilayotganda uzunliklar mos emasligi aniqlanadi"
    answer: 2
    explain: "Massiv uzunligi tipning bir qismi, shuning uchun [i32; 3] va [i32; 2] boshqa-boshqa tiplar. == ularni solishtirish uchun PartialEq amalga oshirilmagan (E0277). Slice (&[i32]) bo'lsa uzunlik tipda yo'q va ularni solishtirish mumkin (natija false)."
  - q: "let readings = [41.5, 40.9, 39.8]; println!(\"{}\", readings[3]); qachon xato beradi?"
    options:
      - "Kompilyatsiyada: indeks doimiy, chegaradan chiqishi oldindan ko'rinadi"
      - "Runtime'da: massiv chegarasi faqat dastur ishlayotganda tekshiriladi"
      - "Xato bermaydi: massivdan tashqaridagi xotira C'dagi kabi o'qiladi"
      - "Faqat dev profilida: release'da chegara tekshiruvlari o'chiriladi"
    answer: 0
    explain: "Indeks literal (3) va massiv uzunligi ma'lum, shuning uchun deny darajasidagi unconditional_panic lint kompilyatsiyani to'xtatadi. Agar indeks runtime qiymati bo'lsa, tekshiruv runtime'da ishlaydi va panic beradi. C'dagidek tashqi xotira o'qilmaydi, chunki bounds check har ikkala profilda ham ishlaydi."
  - q: "let city = String::from(\"Ўзбекистон\"); let part = &city[0..1]; nima sodir bo'ladi?"
    options:
      - "part = \"Ў\" bo'ladi: diapazon baytlarni emas, belgilarni sanaydi"
      - "part bo'sh satr bo'ladi: to'liq sig'magan belgi tashlab yuboriladi"
      - "Kompilyatsiya xatosi: String ni diapazon bilan slice qilib bo'lmaydi"
      - "Runtime panic: 0..1 'Ў' belgisining o'rtasidan kesadi"
    answer: 3
    explain: "&str va String diapazonlari bayt indekslari bilan beriladi, matn esa UTF-8. 'Ў' 2 bayt egallaydi, shuning uchun 0..1 belgining o'rtasini kesadi va panic bo'ladi ('is not a char boundary'). Diapazon bilan slice qilish ruxsat etilgan (kompilyatsiya bo'ladi), faqat chegara to'g'ri bo'lishi shart."
  - q: "fn mean(readings: &[f64]) -> f64 funksiyasiga qaysi argumentlarni berish mumkin?"
    options:
      - "Faqat massivning o'zini qiymat sifatida, masalan `mean([1.0; 5])`"
      - "Massiv reference'i (`&arr`) ham, uning bo'lagi (`&arr[1..4]`) ham"
      - "Faqat tipi aynan `&[f64]` bo'lgan bo'lak, `&arr` esa mos kelmaydi"
      - "Faqat `Vec<f64>` reference'i, massiv va uning bo'laklari mos kelmaydi"
    answer: 1
    explain: "&[f64; 5] avtomatik &[f64] ga aylanadi (unsized coercion), bo'lak (&arr[1..4]) ham &[f64]. Shuning uchun uzunligi turlicha massivlar va bo'laklar uchun bitta funksiya yetadi. [f64; 5] qiymatini to'g'ridan-to'g'ri berish tip mos kelmaydi (E0308); Vec ham &v bilan beriladi (15-dars)."
  - q: "64-bitli platformada size_of::<&[f64; 5]>() va size_of::<&[f64]>() mos ravishda nechta bayt?"
    options:
      - "8 va 8: ikkalasi ham massiv boshiga qaragan oddiy manzil"
      - "40 va 40: ikkalasi ham beshta f64 elementning hajmini beradi"
      - "16 va 16: ikkala reference ham manzil va uzunlikni saqlaydi"
      - "8 va 16: birinchisi faqat manzil, ikkinchisi manzil va uzunlik"
    answer: 3
    explain: "&[f64; 5] uchun uzunlik (5) tipning o'zida, shu sabab oddiy ko'rsatkich (8 bayt). &[f64] da uzunlik runtime'da saqlanishi kerak: ko'rsatkich va uzunlik (8 + 8 = 16 bayt), 'fat pointer'. &str ham shunday: 16 bayt."
  - q: "Tuple (f64, f64, &str) uchun point.3 yozilsa nima bo'ladi?"
    options:
      - "None qaytadi: tuple maydoniga murojaat Option beradi"
      - "Runtime panic bo'ladi: indeks chegaradan chiqib ketgan"
      - "Kompilyatsiya xatosi E0609: tuple'da bunday maydon yo'q"
      - "0 qaytadi: yo'q maydon uchun tipning default qiymati olinadi"
    answer: 2
    explain: "Tuple'ning uzunligi va har bir pozitsiyaning tipi kompilyatsiya vaqtida ma'lum, shuning uchun mavjud bo'lmagan pozitsiyaga murojaat kompilyatsiya xatosi. Bu massivdan farqi: massiv indeksi runtime qiymati bo'lishi mumkin, tuple pozitsiyasi esa faqat literal."
task:
  title: "Slice chegaralari: last_n va first_and_last"
  prompt: |
    Servisda ikki yordamchi funksiya o'lchovlar slice'i bilan ishlaydi, lekin ikkalasi ham chegaraviy holatlarda panic qiladi.

    1. `last_n(readings, n)` oxirgi `n` ta o'lchovni qaytarishi kerak, `n` uzunlikdan katta bo'lsa hammasini. Hozir `readings.len() - n` bunday holatda manfiyga tushadi (`usize` underflow).
    2. `first_and_last(readings)` birinchi va oxirgi o'lchovni tuple sifatida qaytaradi, bo'sh slice uchun `(0.0, 0.0)`. Hozir bo'sh slice'da `readings[0]` panic beradi.

    Imzolar va testlarga tegmang. `unwrap()` va panic'ga tayanmang.
  lang: rust
  starter: |
    /// Oxirgi n ta o'lchovni qaytaradi; n uzunlikdan katta bo'lsa hammasini.
    fn last_n(readings: &[f64], n: usize) -> &[f64] {
        &readings[readings.len() - n..]
    }

    /// Birinchi va oxirgi o'lchov. Bo'sh bo'lsa (0.0, 0.0).
    fn first_and_last(readings: &[f64]) -> (f64, f64) {
        (readings[0], readings[readings.len() - 1])
    }

    fn main() {
        let readings = [41.5, 40.9, 39.8, 42.1];
        println!("{:?}", last_n(&readings, 2));
        println!("{:?}", first_and_last(&readings));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn takes_tail() {
            assert_eq!(last_n(&[1.0, 2.0, 3.0], 2), &[2.0, 3.0]);
        }

        #[test]
        fn n_larger_than_len() {
            assert_eq!(last_n(&[1.0, 2.0], 5), &[1.0, 2.0]);
        }

        #[test]
        fn empty_input() {
            assert!(last_n(&[], 3).is_empty());
        }

        #[test]
        fn first_last() {
            assert_eq!(first_and_last(&[1.0, 5.0, 9.0]), (1.0, 9.0));
            assert_eq!(first_and_last(&[]), (0.0, 0.0));
        }
    }
  solution: |
    /// Oxirgi n ta o'lchovni qaytaradi; n uzunlikdan katta bo'lsa hammasini.
    fn last_n(readings: &[f64], n: usize) -> &[f64] {
        let start = readings.len().saturating_sub(n);
        &readings[start..]
    }

    /// Birinchi va oxirgi o'lchov. Bo'sh bo'lsa (0.0, 0.0).
    fn first_and_last(readings: &[f64]) -> (f64, f64) {
        if readings.is_empty() {
            return (0.0, 0.0);
        }
        (readings[0], readings[readings.len() - 1])
    }

    fn main() {
        let readings = [41.5, 40.9, 39.8, 42.1];
        println!("{:?}", last_n(&readings, 2));
        println!("{:?}", first_and_last(&readings));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn takes_tail() {
            assert_eq!(last_n(&[1.0, 2.0, 3.0], 2), &[2.0, 3.0]);
        }

        #[test]
        fn n_larger_than_len() {
            assert_eq!(last_n(&[1.0, 2.0], 5), &[1.0, 2.0]);
        }

        #[test]
        fn empty_input() {
            assert!(last_n(&[], 3).is_empty());
        }

        #[test]
        fn first_last() {
            assert_eq!(first_and_last(&[1.0, 5.0, 9.0]), (1.0, 9.0));
            assert_eq!(first_and_last(&[]), (0.0, 0.0));
        }
    }
  solutionNotes: |
    - `readings.len() - n` `usize` da bajariladi: `n > len` bo'lsa dev profilida "attempt to subtract with overflow" panic (4-dars), release'da esa o'ralib katta songa aylanadi va slice indekslashda panic bo'ladi.
    - `saturating_sub` manfiyga tushish o'rniga 0 da to'xtaydi, shuning uchun `n >= len` bo'lganda `start == 0` va butun slice qaytadi. Bo'sh slice uchun ham `start == 0` va `&readings[0..]` bo'sh slice (panic yo'q: chegara `len` ga teng bo'lsa ruxsat).
    - `first_and_last` da `is_empty()` tekshiruvi erta chiqish (guard): shundan keyin `readings[0]` va `readings[len - 1]` xavfsiz.
    - Qaytarilayotgan `&[f64]` kirishdagi slice'dan olingan bo'lak: yangi xotira ajratilmaydi, faqat ko'rsatkich va uzunlik. Reference'ning umri kirishnikidan oshmasligi 16-17-darslarda (lifetime elision).
    - Muqobil: `readings.first()` va `readings.last()` `Option` qaytaradi (22-dars); hozirgi yechim shu g'oyaga tayyorlaydi.
  checklist:
    - "To'rtala test o'tadi"
    - "`last_n` `n > len` va bo'sh kirishda panic qilmaydi"
    - "`first_and_last` bo'sh slice'da `(0.0, 0.0)` qaytaradi"
    - "Yechimda `unwrap()` va `as` ishlatilmagan"
---

## Muammo

Haqiqiy dasturlarda ma'lumot ko'pincha guruhlarda keladi. Bitta GPS nuqtasi uch qiymat: kenglik, uzunlik, nom. Bir soatdagi datchik ko'rsatkichlari ro'yxat. Ro'yxatning faqat bir qismi kerak bo'ladi: oxirgi o'nta o'lchov. JavaScript'da bularning hammasi bitta `Array` yoki `Object`: uzunlik o'zgaruvchan, tip aralash, chegaradan tashqari murojaat `undefined` qaytaradi va xato keyinroq, boshqa joyda chiqadi. C'da massiv funksiyaga berilganda ko'rsatkichga aylanadi va uzunlik yo'qoladi: uzunlikni alohida parametr sifatida uzatish kerak va uni noto'g'ri berish buffer overflow'ga olib keladi.

Rust bu masalani tiplar bilan hal qiladi. Turli tipli qat'iy guruh uchun tuple. Bir xil tipli, uzunligi kompilyatsiya vaqtida ma'lum ketma-ketlik uchun array. Biror ketma-ketlikning bir qismiga qarash uchun slice: u ko'rsatkich va uzunlikni birga saqlaydi, shuning uchun uzunlik hech qachon yo'qolmaydi. Matn bo'lagi (`&str`) aynan slice, faqat baytlar ustida. Bu darsda to'rttasini birinchi marta ko'ramiz. Ularning chuqur tahlili keyingi modullarda: `Vec` va slice amaliyoti 15-darsda, `String` va `&str` 14-darsda, reference qoidalari 12-darsda. Hozir maqsad: tushunchalarni, chegaralarni tekshirish qoidalarini va xotiradagi ko'rinishni bilib olish.

## Asosiy g'oya

### Tuple: turli tipli qat'iy guruh

Tuple bir necha qiymatni bitta guruhga yig'adi. Tiplar aralash bo'lishi mumkin, uzunlik esa e'lon qilingandan keyin o'zgarmaydi. Tipi `(f64, f64, &str)` kabi yoziladi:

```rust
fn main() {
    let point = (41.31, 69.28, "Toshkent");
    let (lat, lon, name) = point;
    println!("{name}: {lat}, {lon}; point.0 = {}", point.0);
}
```

Ikki usul bilan elementlarga kirish mumkin: pozitsiya bo'yicha (`point.0`, `point.1`) va destructuring bilan (`let (lat, lon, name) = point;`), bunda tuple'ni bir qadamda nomlangan o'zgaruvchilarga ajratamiz. Destructuring pattern'ning bir ko'rinishi: patternlar 8-darsning mavzusi.

Tuple pozitsiyasi doim literal bo'lishi kerak, shuning uchun mavjud bo'lmagan pozitsiya kompilyatsiya xatosi:

```text
error[E0609]: no field `3` on type `({float}, {float}, &str)`
 --> l7e.rs:3:26
  |
3 |     println!("{}", point.3);
  |                          ^ unknown field
  |
  = note: available fields are: `0`, `1`, `2`
```

Funksiyadan bir nechta qiymat qaytarish uchun tuple qulay: `fn min_max(readings: &[f64]) -> (f64, f64)`. Bo'sh tuple `()` esa 5-darsda ko'rgan unit tipimiz. Tuple'ning cheklovi: pozitsiyalarning ma'nosi tipda ko'rinmaydi. `(f64, f64, &str)` da qaysi biri kenglik, qaysi biri uzunlik ekanini faqat kontekstdan bilasiz. Uch-to'rtdan ko'p yoki ma'nosi muhim bo'lsa struct kerak (21-dars).

### Array: uzunligi tipga kiradi

Array bir xil tipli elementlarning qat'iy uzunlikdagi ketma-ketligi. Tipi `[T; N]`, bunda `N` kompilyatsiya vaqtida ma'lum:

```rust
fn main() {
    let readings = [41.5, 40.9, 39.8, 42.1, 40.0]; // [f64; 5]
    let zeros = [0u8; 4]; // [0, 0, 0, 0]
    println!("{} {}", readings.len(), zeros.len());
}
```

`[qiymat; N]` yozuvi bir qiymatni N marta takrorlaydi. Massiv elementlari xotirada ketma-ket joylashadi (Rust Book massivlar stack'da turishini aytadi, stack 9-darsda). Eng muhim farq: uzunlik tipning bir qismi. `[f64; 3]` va `[f64; 2]` ikki xil tip:

```rust
fn main() {
    let readings: [f64; 3] = [41.5, 40.9];
    println!("{readings:?}");
}
```

```text
error[E0308]: mismatched types
 --> l7b.rs:2:30
  |
2 |     let readings: [f64; 3] = [41.5, 40.9];
  |                   --------   ^^^^^^^^^^^^ expected an array with a size of 3, found one with a size of 2
  |                   |
  |                   expected due to this
```

Shu sabab turli uzunlikdagi massivlarni `==` bilan solishtirib bo'lmaydi (E0277: `can't compare [{integer}; 3] with [{integer}; 2]`). Dinamik uzunlikdagi ro'yxat kerak bo'lsa, `Vec<T>` ishlatiladi (15 va 39-darslar).

### Indekslash va bounds check

Massivga `readings[i]` bilan murojaat qilinadi, indeks tipi `usize` (3-dars). Rust har bir indekslashda chegarani tekshiradi. Agar indeks va uzunlik kompilyatsiya vaqtida ma'lum bo'lsa, kompilyator xatoni darhol topadi:

```text
error: this operation will panic at runtime
 --> l7a.rs:3:20
  |
3 |     println!("{}", readings[3]);
  |                    ^^^^^^^^^^^ index out of bounds: the length is 3 but the index is 3
  |
  = note: `#[deny(unconditional_panic)]` on by default
```

Indeks runtime qiymati bo'lganda (masalan funksiya parametri) tekshiruv runtime'da bajariladi va panic beradi:

```text
thread 'main' (15480) panicked at l7c.rs:2:5:
index out of bounds: the len is 3 but the index is 7
```

Bu Rust Book'ning "invalid array element access" bo'limidagi g'oya: Rust xotiraning noto'g'ri joyini o'qishga yo'l qo'ymaydi, buning o'rniga dasturni darhol to'xtatadi. C'da shu xato jimgina boshqa ma'lumotni o'qiydi yoki yozadi. Panic xohlamasangiz, `get` ishlatiladi: `readings.get(10)` chegaradan tashqarida `None`, aks holda `Some(qiymat)` qaytaradi (`Option`, 22-dars).

### Slice: massivning bir qismiga qarash

Slice (`&[T]`) ketma-ketlikning bir qismiga reference. U ma'lumotga egalik qilmaydi (egalik 10-darsda): faqat ko'rsatkich va uzunlikni saqlaydi. Diapazon yozuvi 6-darsdagi range bilan bir xil:

```rust
fn main() {
    let readings = [41.5, 40.9, 39.8, 42.1, 40.0];
    let first_three = &readings[..3];
    let tail = &readings[3..];
    println!("{first_three:?} {tail:?}");
}
```

`..3` boshidan 3 gacha (3 kirmaydi), `3..` 3 dan oxirigacha, `1..=3` ikkala chegara bilan. Slice chegaralari ham runtime'da tekshiriladi: `readings[3..9]` panic beradi.

Slice'ning asosiy foydasi funksiya parametrlarida: `fn min_max(readings: &[f64])` massivga ham, massivning bo'lagiga ham ishlaydi. Chaqiruvchi `&readings` (butun massiv, `&[f64; 5]` avtomatik `&[f64]` ga aylanadi) yoki `&readings[1..4]` yuboradi. Bitta funksiya har qanday uzunlik uchun yetarli: bu C'dagi "ko'rsatkich va uzunlik" juftligining xavfsiz, tip bilan tekshiriladigan ko'rinishi. Keyingi modullarda `Vec<T>` ham `&v` bilan shu parametrga beriladi.

### &str: matn slice'i

String literal (`"Samarqand"`) tipi `&'static str`: UTF-8 baytlar ketma-ketligiga reference (`'static` dastur davomida yashaydigan ma'lumot, 18-dars). `&str` aslida `&[u8]` ga o'xshash slice, qo'shimcha kafolati bilan: baytlar to'g'ri UTF-8. `&city[..3]` bayt indekslari bilan bo'lak oladi. Indekslar belgilar emas, baytlar:

```text
thread 'main' (15501) panicked at l7d.rs:3:21:
end byte index 1 is not a char boundary; it is inside 'Ў' (bytes 0..2 of string)
```

Bu `&city[0..1]` ni `"Ўзбекистон"` ga qo'llaganda chiqdi: Cyrillic `Ў` 2 bayt (3-darsda `len_utf8` ko'rdik), 1-bayt uning o'rtasi. Diapazon bilan slice qilish kompilyatsiya bo'ladi, lekin chegara belgi chegarasiga tushmasa runtime'da panic. Matn bilan to'liq ish 14-darsda; hozircha: ASCII matn uchun bayt indekslari xavfsiz, umumiy matn uchun emas.

## Chuqurroq: xotirada qanday ko'rinadi

Bu tiplarning farqi xotira o'lchamlarida aniq ko'rinadi. Quyidagi dastur 64-bitli Linux'da (Rust 1.100.1) o'lchaydi:

| Tip | Hajmi | Nima uchun |
|---|---|---|
| `[f64; 5]` | 40 bayt | 5 ta `f64` ketma-ket: 5 * 8 |
| `&[f64; 5]` | 8 bayt | Faqat manzil: uzunlik (5) tipning o'zida |
| `&[f64]` | 16 bayt | Manzil (8) + uzunlik (8) |
| `&str` | 16 bayt | Manzil (8) + uzunlik (8) |
| `()` | 0 bayt | Qiymati yagona, saqlash kerak emas |

`&[f64]` va `&str` "kengaytirilgan ko'rsatkich" (fat pointer): ular ikki so'z kattalikda, chunki slice uzunligi tipda yo'q va qiymatda saqlanishi kerak. `&[f64; 5]` oddiy ko'rsatkich, uzunlikni tip biladi. Rust Book slice'ni shunday tavsiflaydi: u boshlang'ich pozitsiya va uzunlikni saqlaydi. Shuning uchun slice yaratish arzon: ma'lumot nusxalanmaydi. Tuple o'lchami elementlar yig'indisidan katta bo'lishi mumkin (hizalash, align), ammo Rust tuple'larning xotira joylashuvini kafolatlamaydi: bu 67-darsda (`repr`).

Bounds check qimmatmi? Bu darsda raqam keltirmaymiz, chunki o'lchamadik. Amaliy qoida: indeksli sikl o'rniga iterator (`for r in readings`) ishlating: kompilyator tekshiruvni umuman talab qilmaydi (43-dars).

## Misol: statistika va slice'lar

```rust run
use std::mem::size_of;

fn min_max(readings: &[f64]) -> (f64, f64) {
    let mut min = readings[0];
    let mut max = readings[0];
    for r in readings {
        if *r < min {
            min = *r;
        }
        if *r > max {
            max = *r;
        }
    }
    (min, max)
}

fn main() {
    // tuple
    let point = (41.31, 69.28, "Toshkent");
    let (lat, lon, name) = point;
    println!("{name}: {lat}, {lon}; point.0 = {}", point.0);

    // array
    let readings = [41.5, 40.9, 39.8, 42.1, 40.0];
    let zeros = [0u8; 4];
    println!("{} ta o'lchov, zeros = {zeros:?}", readings.len());

    // slice
    let first_three = &readings[..3];
    let tail = &readings[3..];
    let (lo, hi) = min_max(first_three);
    println!("birinchi uchtasi: {first_three:?}, min {lo}, max {hi}");
    println!("qolgani: {tail:?}");
    println!("butun massiv: {:?}", min_max(&readings));

    // xavfsiz kirish
    println!("get(10): {:?}", readings.get(10));
    println!("get(1): {:?}", readings.get(1));

    // &str
    let city = "Samarqand";
    let prefix = &city[..3];
    println!("{prefix}, {} bayt", city.len());

    // o'lchamlar (64-bitli platforma)
    println!("[f64; 5]: {} bayt", size_of::<[f64; 5]>());
    println!("&[f64]: {} bayt", size_of::<&[f64]>());
    println!("&[f64; 5]: {} bayt", size_of::<&[f64; 5]>());
    println!("&str: {} bayt", size_of::<&str>());
    println!("(): {} bayt", size_of::<()>());
}
```

```text
Toshkent: 41.31, 69.28; point.0 = 41.31
5 ta o'lchov, zeros = [0, 0, 0, 0]
birinchi uchtasi: [41.5, 40.9, 39.8], min 39.8, max 41.5
qolgani: [42.1, 40.0]
butun massiv: (39.8, 42.1)
get(10): None
get(1): Some(40.9)
Sam, 9 bayt
[f64; 5]: 40 bayt
&[f64]: 16 bayt
&[f64; 5]: 8 bayt
&str: 16 bayt
(): 0 bayt
```

Qarorlar. `min_max` parametri `&[f64]`: u massivning bo'lagiga ham, butun massivga ham ishlaydi. Funksiya ikkita qiymat qaytaradi, shu sababli tuple. `for r in readings` da `r` aslida `&f64` (slice elementiga reference), shuning uchun solishtirish va tayinlashda `*r` yozdik: `*` reference ortidagi qiymatni oladi (12-dars). `readings[0]` ni bo'sh slice uchun panic qilishini bilamiz: shu sabab funksiyaning hujjatida "kamida bitta element" talabi bo'lishi kerak, yoki bo'sh holat ushlanishi lozim. Topshiriqdagi `first_and_last` aynan shu holatni mashq qiladi.

## Qachon qo'llamaslik kerak

- Massivni dinamik ma'lumot uchun ishlatmang. Uzunligi runtime'da aniqlanadigan ro'yxat (tarmoqdan kelgan o'lchovlar) `Vec<T>` ga tegishli (15-dars). Massiv uzunligi kompilyatsiya vaqtida ma'lum bo'lgan kichik, doimiy to'plamlar uchun: oy nomlari, tarmoq paketidagi 4 baytli sarlavha.
- Juda katta massivni stack'da ushlamang. Stack hajmi cheklangan, katta ma'lumot uchun `Vec` yoki `Box<[T]>` (9 va 45-darslar). Qaysi hajm "juda katta" ekani platformaga bog'liq, shuning uchun biz bu yerda aniq chegara bermaymiz.
- Tuple'ni uch-to'rt elementdan oshganda yoki ma'nosi muhim bo'lganda ishlatmang. `(f64, f64, &str)` o'rniga `Point { lat, lon, name }` o'qishga osonroq va xato kam (21-dars).
- Matnni bayt indekslari bilan kesishni foydalanuvchi matni uchun qilmang. Cyrillic, emoji yoki tarkibiy belgilarda panic beradi. `chars()` yoki `get(a..b)` (u `Option` qaytaradi) ishlating (14-dars).
- Indeksli `readings[i]` ni siklda har safar yozmang. Ko'proq iterator: u bounds check va off-by-one xatosini yo'qotadi (43-dars).
- `get` ni "panic'dan qochish" uchun ko'r-ko'rona ishlatmang: `None` ni jimgina e'tiborsiz qoldirish xatoni yashiradi. Qaysi holatda chegaradan tashqari murojaat mantiqiy xato ekanini hal qiling: xato bo'lsa panic yoki `Result`, normal holat bo'lsa `Option`.

## Boshqa tillar bilan: tuple, massiv, slice

JavaScript/TypeScript'da massiv har doim dinamik, TypeScript tuple tipi (`[number, number, string]`) kompilyatsiya vaqtidagina mavjud va runtime'da oddiy massiv. Rust tuple haqiqiy tip, xotirada ixcham joylashadi, chegaradan tashqari murojaat `undefined` emas panic. `array.slice(1, 3)` JavaScript'da yangi massiv yaratadi (nusxalaydi), Rust'da `&arr[1..3]` nusxa olmaydi, faqat ko'rsatkich va uzunlikni beradi.

Go'da massiv (`[5]float64`, uzunlik tipda) va slice (`[]float64`) bor, Rust'dagi array va slice'ga deyarli mos. Go slice'i (ko'rsatkich, uzunlik, sig'im) uchta so'zdan iborat va `append` bilan o'sishi mumkin. Rust slice'i (`&[T]`) faqat ko'rsatkich va uzunlik, o'sa olmaydi: o'sadigan narsa `Vec<T>`. Go'da bir nechta qiymat qaytarish tuple emas, funksiyaning maxsus imkoniyati; Rust'da tuple oddiy qiymat.

C'da massiv funksiyaga berilganda ko'rsatkichga aylanadi (uzunlik yo'qoladi), shuning uchun `void f(double *a, size_t n)` juftligi kerak va ularni mos kelmay berish xato. Rust slice'i bu juftlikni bitta tipga birlashtirgan va chegarani tekshiradi. C'da `char *` matni nol bilan tugaydi, Rust `&str` esa uzunligini biladi va nol belgisini talab qilmaydi.

## Xulosa

- Tuple (`(f64, f64, &str)`) turli tipli qat'iy guruh: `t.0` va destructuring bilan kirish. Pozitsiya literal bo'lishi kerak (E0609). Uch-to'rtdan ko'p bo'lsa struct.
- Array `[T; N]` da uzunlik tipning bir qismi: `[T; 3]` va `[T; 2]` turli tiplar (E0308, E0277). `[v; N]` takrorlash yozuvi. Dinamik ro'yxat uchun `Vec`.
- Indekslash va slice chegaralari tekshiriladi: doimiy indeks kompilyatsiya xatosi, runtime indeksi panic. `get(i)` panic o'rniga `Option` qaytaradi.
- Slice `&[T]` ma'lumotga egalik qilmaydi, faqat ko'rsatkich va uzunlik (16 bayt, fat pointer). Funksiya parametri sifatida `&[T]` massiv, bo'lak va keyinchalik `Vec` uchun yagona yechim.
- `&str` bayt slice'i (UTF-8), bayt indekslari belgi chegarasiga tushmasa panic. Matn bilan to'liq ish 14-darsda.
