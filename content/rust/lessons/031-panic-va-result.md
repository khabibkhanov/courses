---
n: 31
slug: panic-va-result
title: "panic! va Result: tiklanadigan va tiklanmaydigan xatolar"
summary: "Rust xatolarni ikkiga ajratadi: dastur xatosi (bug) uchun panic!, kutilgan muvaffaqiyatsizlik uchun Result<T, E>. Panic nima qiladi (unwinding, abort, exit kodi), Result qanday qiymat sifatida yashaydi, unwrap va expect qachon o'rinli va qaysi tanlov qachon to'g'ri."
duration: 40
sources:
  - id: rust-book
    note: "9-bob: 9.1 panic bilan tiklanmaydigan xatolar (unwinding va abort), 9.2 Result bilan tiklanadigan xatolar, 9.3 panic qilish yoki qilmaslik tanlovi"
  - id: rust-std
    note: "std::result::Result va std::option::Option hujjatlari (unwrap, expect, unwrap_or, unwrap_or_else, unwrap_or_default, #[must_use]); std::panic::catch_unwind hujjatidagi eslatma"
  - id: api-guidelines
    note: "C-FAILURE: funksiya hujjati xato, panic va xavfsizlik holatlarini yozishi kerak"
quiz:
  - q: "Servis datchikdan kelgan matnni `raw.parse::<f64>()` bilan o'qiydi. Datchik vaqti-vaqti bilan buzuq satr yuboradi. Eng to'g'ri yondashuv qaysi?"
    options:
      - "`.unwrap()` yozish: buzuq satr dastur xatosi, shuning uchun servis to'xtagani ma'qul"
      - "`Result`ni qaytarish yoki `match` bilan ishlab, buzuq satrni logga yozib, o'tkazib yuborish"
      - "`panic = \"abort\"` yoqish: xato tez bilinadi va jarayon toza holatdan qayta ko'tariladi"
      - "`parse`ni `catch_unwind` ichiga o'rash: buzuq satrdagi panic ushlanib, sikl davom etadi"
    answer: 1
    explain: "Buzuq kiruvchi ma'lumot kutilgan holat, dastur xatosi emas. Bunday holat Result bilan ifodalanadi. unwrap butun servisni (yoki thread'ni) bitta yomon satr uchun to'xtatadi. catch_unwind umumiy try/catch sifatida tavsiya etilmaydi, panic = abort esa panic'ni ushlashni umuman imkonsiz qiladi."
  - q: "Quyidagi kod nima qiladi?\n\n```rust\nlet v = vec![1.5, 2.5];\nlet i = 2;\nprintln!(\"{}\", v[i]);\n```"
    options:
      - "Kompilyatsiya xatosi: compiler `i` qiymatini kuzatib, chegaradan chiqishni rad etadi"
      - "`0.0` chiqaradi: `Vec` mavjud bo'lmagan indeks uchun tipning default qiymatini beradi"
      - "Run vaqtida `index out of bounds` paniki bilan to'xtaydi (exit kodi 101 bo'ladi)"
      - "`None` chiqaradi: `v[i]` `Option` qaytaradi va dastur odatdagidek davom etadi"
    answer: 2
    explain: "Indeks `i` run vaqtida ma'lum, shuning uchun compiler uni tekshira olmaydi. `v[i]` chegarani tekshiradi va panic qiladi. Xavfsiz variant: `v.get(i)`, u Option qaytaradi. Rust xotiraga chegaradan tashqari tegmaydi (C'dan farqi shu)."
  - q: "`let n: i32 = \"42\".parse();` nima uchun kompilyatsiya bo'lmaydi?"
    options:
      - "`parse` `Result` qaytaradi, `i32` emas: E0308 mismatched types"
      - "`parse` natijasi doim `f64` bo'ladi, uni `i32`ga `as` bilan o'girish kerak"
      - "`\"42\"` literal'i `&str` tipida, `parse` metodi esa faqat `String`da mavjud"
      - "`n` `mut` emas, `parse` esa o'zgaruvchiga keyin yozadi"
    answer: 0
    explain: "parse muvaffaqiyatsiz bo'lishi mumkin, shuning uchun u Result qaytaradi. Qiymatga yetish uchun Result'ni match, `?`, unwrap_or yoki shunga o'xshash usul bilan ochish kerak. Compiler xatosi ham aynan shuni aytadi: expected `i32`, found `Result<_, _>`."
  - q: "Panic bo'lganda `Drop` ishga tushadimi? Dastur default sozlamada (`panic = \"unwind\"`) ishlayapti."
    options:
      - "Yo'q: panic jarayonni darhol o'ldiradi, xotira va fayllarni esa OS tozalaydi"
      - "Faqat `main` frame'idagi qiymatlar uchun: ichki frame'lar tashlab ketiladi"
      - "Faqat heap egalari (`Box`, `Vec`) uchun: stack qiymatlari drop qilinmaydi"
      - "Ha: unwinding paytida har bir tirik qiymatning destruktori ham chaqiriladi"
    answer: 3
    explain: "Default holatda panic unwinding qiladi: stack frame'lar birin-ketin yechiladi va tirik qiymatlar drop qilinadi (fayl yopiladi, lock bo'shatiladi). `panic = \"abort\"` bo'lsa unwinding yo'q, jarayon darhol to'xtaydi va Drop ishlamaydi."
  - q: "Kutubxona funksiyasi `fn set_limit(liters: f64)` argument sifatida manfiy son qabul qilmaydi (bu uning hujjatlangan shartnomasi). Chaqiruvchi dasturchi manfiy son berdi. Nima qilish mantiqan to'g'ri?"
    options:
      - "Jimgina 0 ga almashtirish: servis to'xtamasligi shartnomadan muhimroq"
      - "Panic qilish va buni `# Panics` bo'limida yozish: bu chaqiruvchining bug'i"
      - "Hech narsa qilmaslik: hujjatda yozilgani uchun noto'g'ri natija chaqiruvchining ishi"
      - "`process::exit(1)` chaqirish: kutubxona buzilgan jarayonni o'zi yopadi"
    answer: 1
    explain: "Shartnoma buzilishi chaqiruvchi kodidagi xato (bug). Bunday holat uchun panic mos, chunki davom etish noto'g'ri holatga olib keladi. Shartnoma hujjatda `# Panics` bilan yozilishi kerak (C-FAILURE). Agar qiymat tashqaridan keladigan bo'lsa (foydalanuvchi kiritgan), Result qaytarish to'g'ri."
  - q: "Quyidagi ifoda haqida qaysi gap to'g'ri?\n\n```rust\nlet x: Result<u32, String> = Err(\"yo'q\".to_string());\nlet y = x.unwrap_or(7);\n```"
    options:
      - "`y` ning qiymati 7, xato matni tashlab yuboriladi"
      - "Panic bo'ladi, chunki x Err"
      - "Kompilyatsiya xatosi: unwrap_or faqat Option'da bor"
      - "`y` `Result<u32, String>` bo'ladi"
    answer: 0
    explain: "unwrap_or Ok bo'lsa ichidagi qiymatni, Err bo'lsa berilgan zaxira qiymatni qaytaradi va xatoni tashlab yuboradi. Natija `u32`. Zaxira qiymat xatoni yashirishini unutmang: u faqat 'xato bo'lsa ham mantiqli default bor' holatlarda ishlatiladi."
task:
  title: "Tezlik o'rtachasini panic'siz hisoblash"
  prompt: |
    Servis GPS qurilmalaridan tezlik satrlarini oladi va o'rtachasini hisoblaydi. Hozirgi kod `unwrap()` ishlatadi: bitta buzuq satr butun dasturni panic bilan to'xtatadi, bo'sh ro'yxatda esa nolga bo'lish `NaN` beradi.

    Kodni o'zgartiring:
    - `parse_speed` `Result<f64, String>` qaytarsin. Son bo'lmagan satr va manfiy tezlik uchun alohida xato matni bo'lsin.
    - `average_speed` ham `Result<f64, String>` qaytarsin: bo'sh ro'yxat xato, birinchi buzuq satrdagi xato qaytarilsin.
    - `main` har ikki holatni `match` bilan chiqarsin.
    - Dastur hech qachon panic qilmasin. Hozircha `?` operatorini ishlatmang, `match` yozing (`?` keyingi darsda).
  lang: rust
  starter: |
    fn parse_speed(raw: &str) -> f64 {
        raw.trim().parse().unwrap()
    }

    fn average_speed(lines: &[&str]) -> f64 {
        let sum: f64 = lines.iter().map(|l| parse_speed(l)).sum();
        sum / lines.len() as f64
    }

    fn main() {
        let good = ["60.5", "72", " 55.25 "];
        println!("{}", average_speed(&good));

        let bad = ["60", "n/a", "70"];
        println!("{}", average_speed(&bad));
    }
  solution: |
    fn parse_speed(raw: &str) -> Result<f64, String> {
        match raw.trim().parse::<f64>() {
            Ok(v) if v >= 0.0 => Ok(v),
            Ok(v) => Err(format!("tezlik manfiy bo'lishi mumkin emas: {v}")),
            Err(e) => Err(format!("{raw:?} tezlik emas: {e}")),
        }
    }

    fn average_speed(lines: &[&str]) -> Result<f64, String> {
        if lines.is_empty() {
            return Err("o'lchovlar yo'q".to_string());
        }
        let mut sum = 0.0;
        for line in lines {
            match parse_speed(line) {
                Ok(v) => sum += v,
                Err(e) => return Err(e),
            }
        }
        Ok(sum / lines.len() as f64)
    }

    fn main() {
        let cases: [&[&str]; 4] = [
            &["60.5", "72", " 55.25 "],
            &["60", "n/a", "70"],
            &["60", "-5"],
            &[],
        ];
        for lines in cases {
            match average_speed(lines) {
                Ok(avg) => println!("o'rtacha: {avg:.2}"),
                Err(e) => println!("xato: {e}"),
            }
        }
    }
  solutionNotes: |
    - `parse::<f64>()` ning natijasi `match` bilan ochiladi: `Ok(v) if v >= 0.0` guard manfiy tezlikni alohida ushlaydi, shuning uchun uch holat (to'g'ri, manfiy, son emas) bir joyda ko'rinadi.
    - Funksiya xatoni `String` sifatida qaytaradi. Bu o'quv soddaligi uchun: 33-darsda xatolar uchun alohida tip yoziladi.
    - Bo'sh ro'yxat alohida tekshiriladi, aks holda `0.0 / 0.0` `NaN` beradi va xato jimgina natijaga aylanadi.
    - Birinchi xatoda `return Err(e)` bilan chiqiladi. Bu aynan `?` operatori qiladigan ish (32-dars); hozir uni qo'lda yozish mexanizmni ko'rsatadi.
    - `main` hech qayerda `unwrap` chaqirmaydi, shuning uchun hech bir kirishda panic bo'lmaydi.
  checklist:
    - "`parse_speed` va `average_speed` `Result<f64, String>` qaytaradi"
    - "Buzuq satr (`n/a`) panic emas, xato matni beradi"
    - "Manfiy tezlik va bo'sh ro'yxat alohida xato sifatida qaytariladi"
    - "Kodda `unwrap()` va `expect()` yo'q"
    - "`main` ikkala holatni `match` bilan chiqaradi"
---

## Muammo

Telemetriya servisi datchiklardan satr oladi: `17,42.5` (mashina raqami va bakdagi yoqilg'i litri). Kirish tashqaridan keladi, shuning uchun uni hech qachon to'liq ishonchli deb bo'lmaydi: datchik uzilishi `17,` yuboradi, firmware xatosi `17,42.5l` yozadi, tarmoqdagi buzilish satrni kesib tashlaydi. Har bir `parse` chaqiruvi muvaffaqiyatsiz bo'lishi mumkin va dasturchi bu haqda o'ylashga majbur bo'lishi kerak.

Tillar buni turlicha hal qiladi. Node.js'da `Number("42.5l")` jimgina `NaN` qaytaradi, `JSON.parse` esa exception tashlaydi, va funksiya imzosidan qaysi chaqiruv tashlashi mumkinligini ko'rib bo'lmaydi. Go'da `strconv.ParseFloat` ikkinchi qiymat sifatida `error` qaytaradi, lekin uni `_` bilan tashlab yuborish compiler'ni to'xtatmaydi. C'da esa `atof` xatoni umuman bildirmaydi va `0` qaytaradi.

Rust ikki xil muvaffaqiyatsizlikni tiplar darajasida ajratadi. Birinchisi: dastur noto'g'ri holatga tushdi, davom etish xavfli (bug). Ikkinchisi: kutilgan va hal qilsa bo'ladigan holat (buzuq kiruvchi satr, yo'q fayl, uzilgan ulanish). Birinchisi uchun `panic!`, ikkinchisi uchun `Result<T, E>`. Bu dars ikkalasini va ular orasidagi chegarani ko'rsatadi. Keyingi uchta dars shu poydevorda qurilgan: `?` operatori (32-dars), o'z xato tiplari (33-dars) va `thiserror` bilan `anyhow` (34-dars).

## Asosiy g'oya

### panic!: tiklanmaydigan xato

`panic!` joriy thread'ni to'xtatadi va sababini stderr'ga yozadi. Eng ko'p uchraydigan panic'lar o'zi chaqirilmaydi, ular standart kutubxona ichidan keladi. Bu kod `Vec`dan chegaradan tashqari element so'raydi:

```rust
fn main() {
    let readings = vec![41.5, 39.0, 38.2];
    let idx = 5;
    println!("oxirgi o'lchov: {}", readings[idx]);
}
```

Dastur kompilyatsiya bo'ladi (indeks run vaqtida ma'lum), ishga tushganda esa stderr'ga quyidagi chiqadi:

```text
thread 'main' (13981) panicked at a.rs:4:44:
index out of bounds: the len is 3 but the index is 5
note: run with `RUST_BACKTRACE=1` environment variable to display a backtrace
```

Chiqishni o'qishni o'rganing, chunki production log'larda aynan shu ko'rinadi. Birinchi qator: qaysi thread (`main`) va qayerda (`fayl:qator:ustun`) panic bo'lgani; qavs ichidagi raqam thread identifikatori va har ishga tushirishda farq qiladi. Ikkinchi qator: sabab. Uchinchi qator: `RUST_BACKTRACE=1` bilan ishga tushirsangiz, chaqiruvlar zanjiri (backtrace) chiqadi. Jarayonning exit kodi `101`.

C'dan farqi shu yerda: u yerda `readings[5]` xotiraning boshqa joyini jimgina o'qiydi (undefined behavior). Rust har bir indekslashda chegarani tekshiradi va xotira xavfsizligini panic evaziga saqlaydi. Panic xavfsiz: u xotirani buzmaydi, faqat dasturni to'xtatadi.

Boshqa tez-tez uchraydigan panic manbalari: `None` yoki `Err` ustida `unwrap`/`expect`, nolga butun sonli bo'lish, debug build'dagi butun son overflow'i (4-dars), `RefCell` qoidasi buzilishi (46-dars), `assert!` va `unreachable!` makroslari.

### Unwinding va abort

Panic'dan keyin nima bo'lishini `panic` strategiyasi belgilaydi. Default: unwinding. Runtime stack bo'ylab orqaga qaytadi va har bir tirik qiymat uchun `Drop`ni chaqiradi (10-dars). Mana sinov:

```rust
struct Guard;

impl Drop for Guard {
    fn drop(&mut self) {
        println!("Guard drop");
    }
}

fn main() {
    let _g = Guard;
    let v: Vec<i32> = Vec::new();
    println!("{}", v[0]);
}
```

```text
thread 'main' (14022) panicked at f.rs:6:21:
index out of bounds: the len is 0 but the index is 0
note: run with `RUST_BACKTRACE=1` environment variable to display a backtrace
Guard drop
```

Panic xabaridan keyin `Guard drop` chiqdi: unwinding vaqtida destruktor ishladi. Haqiqiy dasturda `Guard` o'rnida fayl, lock yoki tranzaksiya bo'lishi mumkin va ular tozalanadi.

Ikkinchi strategiya: abort. `Cargo.toml`da `[profile.release]` ostiga `panic = "abort"` yozilsa (yoki `rustc -C panic=abort`), panic jarayonni darhol to'xtatadi. Yuqoridagi dasturni shunday kompilyatsiya qilsak, xabar chiqadi, lekin `Guard drop` chiqmaydi va jarayon `SIGABRT` bilan tugaydi (shell'da exit kodi 134). Abort rejimida destruktorlar ishlamaydi va `catch_unwind` ham panic'ni ushlay olmaydi, chunki ushlanadigan unwinding yo'q. Profil sozlamalari 36-darsda.

Ikki narsani yodda tuting. Birinchisi: panic thread chegarasidan nariga o'tmaydi, boshqa thread'da bo'lsa faqat o'sha thread to'xtaydi va `join` natijasi `Err` bo'ladi (49-dars). Ikkinchisi: `std::panic::catch_unwind` bor, lekin std hujjatining o'zi uni umumiy try/catch sifatida ishlatishni tavsiya etmaydi: muntazam muvaffaqiyatsiz bo'ladigan funksiyalar uchun `Result` mos. Uni odatda biznes kodi emas, framework yoki thread pool ichida panic butun servisni qulatmasligi uchun ishlatadilar.

### Result: tiklanadigan xato

`Result` oddiy enum (22-dars). Uning ta'rifi shunday ko'rinadi (o'quv nusxasi, std'dagisi bilan bir xil shakl):

```rust
enum MyResult<T, E> {
    Ok(T),
    Err(E),
}
```

Ikki variant: `Ok` muvaffaqiyat qiymatini, `Err` xato qiymatini olib yuradi. Muhim fikr: xato oddiy qiymat. U exception kabi stack'ni uzib yuborib "uchib" ketmaydi. Funksiya uni oddiy `return` bilan qaytaradi, chaqiruvchi esa uni tip tizimi talab qilgani uchun ko'rishga majbur.

Shuning uchun quyidagi kod kompilyatsiya bo'lmaydi:

```rust
fn main() {
    let fuel: f64 = "42.5".parse();
    println!("{fuel}");
}
```

Haqiqiy `rustc` chiqishi:

```text
error[E0308]: mismatched types
 --> c.rs:2:21
  |
2 |     let fuel: f64 = "42.5".parse();
  |               ---   ^^^^^^^^^^^^^^ expected `f64`, found `Result<_, _>`
  |               |
  |               expected due to this
  |
  = note: expected type `f64`
             found enum `Result<_, _>`
help: consider using `Result::expect` to unwrap the `Result<_, _>` value, panicking if the value is a `Result::Err`
```

`parse` `f64` qaytarmaydi, `Result<f64, ParseFloatError>` qaytaradi. Qiymatga qo'l uzatishdan oldin "bu muvaffaqiyatsiz bo'lsa nima qilaman?" degan savolga javob berish shart. Go'da `f, _ := strconv.ParseFloat(...)` xatoni indamay yutadi. Rust'da Result'ni ochmasdan ichidagi qiymatdan foydalanib bo'lmaydi.

Result'ni umuman e'tiborsiz qoldirish ham jazosiz o'tmaydi. `Result` `#[must_use]` bilan belgilangan, shuning uchun qiymatni ishlatmaslik ogohlantirish beradi:

```text
warning: unused `Result` that must be used
 --> d.rs:2:5
  |
2 |     "42.5".parse::<f64>();
  |     ^^^^^^^^^^^^^^^^^^^^^
  |
  = note: this `Result` may be an `Err` variant, which should be handled
  = note: `#[warn(unused_must_use)]` (part of `#[warn(unused)]`) on by default
```

## Chuqurroq: Result bilan ishlash usullari

Result'ni ochishning asosiy yo'li `match`. Undan qisqaroq yo'llar ham bor, ularning har biri aniq niyatni bildiradi.

`unwrap()`: `Ok` bo'lsa qiymatni oladi, `Err` bo'lsa panic qiladi. Panic xabarida xatoning `Debug` ko'rinishi chiqadi:

```text
thread 'main' (13982) panicked at b.rs:3:33:
called `Result::unwrap()` on an `Err` value: ParseFloatError { kind: Invalid }
```

Bu xabar nimani buzgani haqida kam aytadi: qaysi satr, qaysi maydon, noma'lum. `expect("...")` shu muammoni hal qiladi: `Err` yoki `None` bo'lsa o'zingiz yozgan matn bilan panic qiladi. `expect` matni "nima kutilgan edi" emas, "nima uchun bu muvaffaqiyatli bo'lishi shart" degan ma'noda yozilsa foydali (masalan, `"literal doim to'g'ri son"`). Production kodida `unwrap` o'rniga `expect` ishlatish odat bo'lsin, bu log'da sababni topishni osonlashtiradi.

Panic bilan emas, zaxira qiymat bilan davom etuvchi usullar:

- `unwrap_or(default)`: `Err` bo'lsa tayyor qiymatni oladi. Qiymat har doim hisoblanadi, hatto kerak bo'lmasa ham.
- `unwrap_or_else(|e| ...)`: zaxira qiymat closure (nomsiz funksiya, 41-dars) orqali, faqat `Err` bo'lganda hisoblanadi. Qimmat hisob yoki xatoni log'lash kerak bo'lsa shu.
- `unwrap_or_default()`: tipning `Default` qiymati (`0`, `""`, bo'sh `Vec`). 26-darsdagi `Default` trait'iga tayanadi.

O'zgartirish usullari Result'ni ochmasdan ishlaydi: `map` `Ok` ichidagi qiymatni o'zgartiradi, `map_err` esa `Err` ichidagini, `and_then` esa muvaffaqiyatli qiymatga yana muvaffaqiyatsiz bo'lishi mumkin bo'lgan amalni qo'llaydi. Bular 32-darsda `?` bilan birga ko'rinadi. `is_ok()` va `is_err()` faqat holatni tekshiradi; `ok()` Result'ni `Option`ga aylantirib, xatoni tashlab yuboradi.

Mana ularning bir-biriga yaqin, lekin farqli xatti-harakati:

```rust run
fn main() {
    let good: Result<u32, String> = Ok(12);
    let bad: Result<u32, String> = Err("datchik javob bermadi".to_string());

    println!("{}", good.clone().unwrap_or(0));
    println!("{}", bad.clone().unwrap_or(0));
    println!("{}", bad.clone().unwrap_or_else(|e| e.len() as u32));
    println!("{}", bad.clone().unwrap_or_default());

    println!("{:?}", good.clone().map(|n| n * 2));
    println!("{:?}", bad.clone().map_err(|e| e.to_uppercase()));
    println!("{:?} {:?}", good.clone().ok(), bad.clone().ok());
    println!("{} {}", good.is_ok(), bad.is_err());
}
```

```text
12
0
21
0
Ok(24)
Err("DATCHIK JAVOB BERMADI")
Some(12) None
true true
```

Uchinchi qator xatoni ko'rib chiqib qiymat hisoblaydi (xato matnining uzunligi 21 bayt), `unwrap_or(0)` esa xatoga umuman qaramaydi. `clone()` bu yerda faqat shu misolda `good` va `bad`ni qayta-qayta ishlatish uchun kerak: har bir usul `self`ni iste'mol qiladi (ownership, 10-dars), shuning uchun nusxasiz ikkinchi chaqiruvda "value used after move" xatosi chiqardi.

## Misol: datchik satrini tekshirib o'qish

Endi dars boshidagi masalaga qaytamiz: `id,litr` satrini o'qiydigan funksiya. U `Result<FuelReading, String>` qaytaradi. Xato hozircha oddiy matn (33-darsda buni to'g'ri tipga almashtiramiz). `?` operatori hali yo'q, shuning uchun har bir qadamni `match` bilan ochamiz, bu mexanizmni ochiq ko'rsatadi.

```rust run
#[derive(Debug)]
struct FuelReading {
    vehicle_id: u32,
    liters: f64,
}

fn parse_reading(line: &str) -> Result<FuelReading, String> {
    let Some((id_text, liters_text)) = line.split_once(',') else {
        return Err(format!("vergul topilmadi: {line:?}"));
    };
    let vehicle_id = match id_text.trim().parse::<u32>() {
        Ok(id) => id,
        Err(e) => return Err(format!("mashina raqami noto'g'ri ({id_text:?}): {e}")),
    };
    let liters = match liters_text.trim().parse::<f64>() {
        Ok(l) => l,
        Err(e) => return Err(format!("litr noto'g'ri ({liters_text:?}): {e}")),
    };
    if !(0.0..=600.0).contains(&liters) {
        return Err(format!("litr diapazondan tashqarida: {liters}"));
    }
    Ok(FuelReading { vehicle_id, liters })
}

fn main() {
    let lines = ["17, 42.5", "18,abc", "x,10", "19 55", "20, 900", "21,38"];
    let mut accepted = Vec::new();
    for line in lines {
        match parse_reading(line) {
            Ok(reading) => accepted.push(reading),
            Err(msg) => println!("o'tkazib yuborildi: {msg}"),
        }
    }
    println!("{accepted:?}");
    let total: f64 = accepted.iter().map(|r| r.liters).sum();
    println!("jami: {total}");
}
```

```text
o'tkazib yuborildi: litr noto'g'ri ("abc"): invalid float literal
o'tkazib yuborildi: mashina raqami noto'g'ri ("x"): invalid digit found in string
o'tkazib yuborildi: vergul topilmadi: "19 55"
o'tkazib yuborildi: litr diapazondan tashqarida: 900
[FuelReading { vehicle_id: 17, liters: 42.5 }, FuelReading { vehicle_id: 21, liters: 38.0 }]
jami: 80.5
```

Bu yerda bir nechta qaror bor, ularning har biri sababli.

Birinchidan, funksiya hech qachon panic qilmaydi: har bir muvaffaqiyatsizlik yo'li `Err` qaytaradi. Chaqiruvchi (`main`) nima qilishni o'zi hal qiladi: bu yerda xabarni chiqarib, satrni o'tkazib yuboradi. Boshqa chaqiruvchi (masalan, import skripti) birinchi xatoda to'xtashni tanlashi mumkin. Qaror chaqiruvchida, chunki faqat u kontekstni biladi.

Ikkinchidan, `let ... else` (8-dars) kutilgan shakl bo'lmasa erta qaytishning qisqa yo'li: `split_once` `Option` qaytaradi, `None` bo'lsa `else` bloki ishlaydi va u albatta `return`, `break` yoki panic bilan tugashi shart.

Uchinchidan, diapazon tekshiruvi (`0.0..=600.0`) parse muvaffaqiyatli bo'lgandan keyin ham kerak. `"900"` to'g'ri son, lekin bak sig'imi uchun mantiqsiz. Tip tizimi satr son ekanini tekshiradi, lekin mantiqiy qoidani (litr 0 dan 600 gacha) o'zingiz yozasiz. Shu qoida keyingi darslarda tipga ko'chiriladi.

## Qachon qo'llamaslik kerak

Result har doim ham to'g'ri tanlov emas, panic ham har doim yomon emas. Book'ning 9.3 bo'limi quyidagi mezonni beradi: panic dastur noto'g'ri yoki xavfli holatda ekanini bildiradi; kutilgan, tez-tez bo'ladigan muvaffaqiyatsizlik esa Result.

Panic o'rinli joylar:

- **Shartnoma buzilishi.** Funksiya hujjatida "`n` nolga teng bo'lmasligi shart" yozilgan va chaqiruvchi nol berdi. Bu chaqiruvchining bug'i. Standart kutubxonaning o'zi shunday qiladi: `slice[i]` chegaradan chiqsa panic qiladi. API hujjatida bu `# Panics` bo'limida yoziladi (C-FAILURE qoidasi).
- **Invariant buzilishi.** Kod "bu yerga hech qachon kelmaydi" deb biladigan holat: `unreachable!()`, `assert!`. Agar invariant buzilgan bo'lsa, ma'lumot allaqachon buzilgan va davom etish zarar qiladi.
- **Dastur ishga tushishi.** Konfiguratsiya fayli yo'q yoki bazaga ulanib bo'lmadi: servis baribir ishlay olmaydi, tushunarli xabar bilan `expect` qilib to'xtash maqbul. Lekin bu faqat `main`da, kutubxona kodida emas.
- **Prototip va testlar.** Tezkor tajriba va test kodida `unwrap` odatiy. Testda panic aynan "test yiqildi" degani.

Result o'rinli joylar: foydalanuvchi kiritgan ma'lumot, fayl va tarmoq amallari, parse va validatsiya, ya'ni dasturchi nazorat qila olmaydigan har bir narsa.

Panic'ni xato boshqaruvi sifatida ishlatmang. `catch_unwind` bilan "exception"ni ushlash mumkin, lekin bu panic = abort rejimida ishlamaydi, faqat unwinding panic'larni ushlaydi (hujjatdagi Notes bo'limi) va `UnwindSafe` talabini qo'yadi. Servisda har bir so'rov uchun panic'ni ushlash kerak bo'lsa, buni framework (masalan, axum yoki tokio task chegarasi) qiladi, sizning biznes kodingiz emas.

Teskari xato ham bor: har narsani Result qilib, tuzatib bo'lmaydigan holatlarni ham yuqoriga uzatish. Agar chaqiruvchi xatoga hech narsa qila olmasa va xato dasturning bug'idan dalolat bersa, sinov uchun `Result` qaytarish hech kimga yordam bermaydi.

## Boshqa tillar bilan: exception va xato qiymati

TypeScript'da `throw` istalgan joydan chiqishi mumkin va funksiya imzosida ko'rinmaydi: `parse(line): Reading` imzosidan u tashlashini bilib bo'lmaydi, TypeScript `catch (e)`da `e`ni `unknown` deb hisoblaydi. Rust'da bu ma'lumot imzoda: `Result<Reading, ParseError>` qaytaruvchi funksiya muvaffaqiyatsiz bo'lishi mumkinligini va qanday turdagi xato bilan ekanligini bildiradi.

Go bilan o'xshashlik katta: `(T, error)` ham xato-qiymat modeli. Farqi ikkita. Birinchi: Go'da `val, err := f()` dan keyin `err`ni tekshirmasdan `val`dan foydalansa bo'ladi (linter ushlaydi, compiler emas), Rust'da `Result` bitta qiymat va ichidagiga yetish uchun uni ochish shart. Ikkinchi: Rust'da `Ok` va `Err` bir vaqtda mavjud bo'lmaydi (sum tip), Go'da ikkala qiymat ham bor va konventsiya "xato bo'lsa qiymatni e'tiborsiz qoldir"ga tayanadi.

Go'ning `panic`/`recover` juftligi Rust'ning `panic!`/`catch_unwind` juftligiga mos keladi va ikkalasi ham xuddi shu maqsadda: oddiy xato uchun emas, favqulodda holat uchun.

## Xulosa

- Rust xatoni ikkiga ajratadi: bug va buzilgan invariant uchun `panic!`, kutilgan va tiklanadigan holat uchun `Result<T, E>`.
- Panic default holatda unwinding qiladi (destruktorlar ishlaydi), `panic = "abort"` bilan esa jarayon darhol to'xtaydi. Main thread'dagi panic exit kodi 101.
- `Result` oddiy enum: xato qiymat sifatida qaytariladi, chaqiruvchi uni ochmasdan qiymatga yeta olmaydi va `#[must_use]` uni e'tiborsiz qoldirishni ogohlantiradi.
- `unwrap` va `expect` Err'da panic qiladi; zaxira qiymatli `unwrap_or*` usullari xatoni yashiradi, shuning uchun faqat mantiqli default bor joyda ishlating.
- Tashqi kirish (fayl, tarmoq, foydalanuvchi, datchik) uchun Result, shartnoma buzilishi va invariant uchun panic. Panic qiladigan funksiya hujjatida `# Panics` bo'limi bo'lsin.
- Panic'ni ushlash (`catch_unwind`) oddiy xato boshqaruvi emas va abort rejimida ishlamaydi.
