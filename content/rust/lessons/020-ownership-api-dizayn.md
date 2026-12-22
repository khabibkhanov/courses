---
n: 20
slug: ownership-api-dizayn
title: "Ownership bilan API dizayni: nimani qabul qilish va nimani qaytarish"
summary: "Funksiya imzosi egalik haqidagi shartnoma: parametrda T, &T, &mut T, &str va &[T], impl Into<String>, impl AsRef va IntoIterator o'rtasida qanday tanlash, qaytarishda owned yoki borrowed, getter'lar, as_/to_/into_ nomlari, builder pattern va Cow. Rust API Guidelines'ning C-CALLER-CONTROL va C-GENERIC tavsiyalari bilan."
duration: 50
sources:
  - id: api-guidelines
    note: "Flexibility bo'limi: C-CALLER-CONTROL (egalik kerak bo'lsa oling, kerak bo'lmasa qarz oling), C-GENERIC (IntoIterator va AsRef parametrlari); Naming bo'limi: C-CONV (as_, to_, into_ jadvali)"
  - id: rust-book
    note: "Ch. 4 Understanding Ownership va Ch. 10.3 Validating References with Lifetimes: parametr va qaytarish qiymatidagi egalik hamda lifetime'lar"
  - id: rust-std
    note: "String::from, Into va From, AsRef, IntoIterator, std::borrow::Cow, Option::as_deref, str::to_lowercase va String::into_bytes imzolari"
quiz:
  - q: |
      Quyidagi funksiya matnni faqat `Vec`ga qo'shadi:

      ```rust
      fn qosh(yozuvlar: &mut Vec<String>, matn: &str) {
          yozuvlar.push(matn.to_string());
      }
      ```
      Chaqiruvchida allaqachon `String` bor. API Guidelines'ning C-CALLER-CONTROL qoidasiga ko'ra imzo qanday bo'lishi kerak?
    options:
      - "`matn: String`: egalik kerak, nusxani chaqiruvchi hal qilsin"
      - "`matn: &String`: reference arzon va ichkarida ajratma bo'lmaydi"
      - "`matn: &mut String`: mutable reference egalikni o'tkazadi"
      - "`matn: &str` qolsin: qarz olish egalikdan doim afzalroq"
    answer: 0
    explain: "Funksiya `String` ga egalik qilishi kerak (Vec'ga saqlaydi), shuning uchun `String` olishi kerak: chaqiruvchida tayyor `String` bo'lsa, nusxa ham, ajratma ham bo'lmaydi; faqat `&str` bo'lsa, o'zi `String::from` qiladi. `&str` olish esa har doim funksiya ichida yashirin ajratma qiladi. Qoida: egalik kerak bo'lsa oling, kerak bo'lmasa qarz oling."
  - q: "`fn uzunlik(s: &String) -> usize` imzosining `fn uzunlik(s: &str) -> usize` dan asosiy kamchiligi nima?"
    options:
      - "`&String` qo'shimcha bilvosita murojaat tufayli funksiyani bir necha barobar sekinlashtiradi"
      - "`&String` faqat `mut` deb e'lon qilingan `String`ni qabul qiladi, `&str` esa istalganini oladi"
      - "Amalda farqi yo'q: deref coercion tufayli ikkala imzo aynan bir xil argumentlarni qabul qiladi"
      - "`&String` literal va matn kesimini qabul qilmaydi, `&str` esa ularni ham, `&String`ni ham oladi"
    answer: 3
    explain: "`&str` ham `&String` ni (deref coercion), ham string literalni, ham `&s[1..3]` kesimini qabul qiladi. `&String` esa faqat `String`ga reference. Funksiya faqat o'qisa, `&str` ko'proq chaqiruvchiga yaraydi va ma'lumotni o'zgartirmaydi. Xuddi shu sabab bilan `&Vec<T>` o'rniga `&[T]` yoziladi (15-dars)."
  - q: |
      Nega bu kod kompilyatsiya bo'lmaydi va API dizayni nuqtai nazaridan eng yaxshi tuzatish qaysi?

      ```rust
      fn yorliq(nom: &str, kod: u32) -> &str {
          let s = format!("{nom}-{kod}");
          &s
      }
      ```
    options:
      - "Lifetime yetishmayapti: `-> &'static str` yozilsa, `s` dastur oxirigacha yashaydi"
      - "`format!` reference qaytaradi, shuning uchun `&s` emas, `s`ning o'zini qaytarish kerak"
      - "E0515: `s` funksiya oxirida drop bo'ladi, shuning uchun `String` qaytarib egalikni berish kerak"
      - "`s` mutable emas: `&mut s` qaytarilsa, egalik chaqiruvchiga o'tadi va xato yo'qoladi"
    answer: 2
    explain: "Yangi hisoblangan qiymatga reference qaytarib bo'lmaydi: egasi (`s`) funksiya tugashi bilan o'ladi (E0515). `'static` yordam bermaydi. Reference faqat chaqiruvchining ma'lumotidan (`&self`, argumentlar) olingan bo'lsa qaytariladi; yangi qiymat bo'lsa `String` qaytariladi."
  - q: "Quyidagilardan qaysi biri `self`ni iste'mol qiluvchi `into_` konvensiyasiga to'g'ri keladi (C-CONV)?"
    options:
      - "`fn into_nom(&self) -> &str`: ichki matnga reference beradi"
      - "`fn into_lower(&self) -> String`: yangi String yaratadi"
      - "`fn into_len(&self) -> usize`: uzunlikni hisoblab beradi"
      - "`fn into_bytes(self) -> Vec<u8>`: baytlarni egalik bilan beradi"
    answer: 3
    explain: "C-CONV jadvali: `as_` arzon va borrowed -> borrowed (`as_bytes`); `to_` qimmat yoki borrowed -> owned (`to_lowercase`); `into_` owned -> owned, `self` ni iste'mol qiladi (`String::into_bytes`). `&self` oladigan metodni `into_` deb nomlash noto'g'ri, chunki qiymat sarflanmaydi."
  - q: |
      Builder metodlari `fn interval(mut self, s: u32) -> Self` shaklida (self qiymat bilan). Bu dizayn nimani anglatadi?
    options:
      - "Har chaqiruv builder'ni ko'chiradi: zanjir nusxasiz, eski nom esa yaroqsiz"
      - "Har chaqiruv builder'ni klonlaydi, shuning uchun eski nusxasi ham ishlayveradi"
      - "Builder'ni boshqa thread'ga berib bo'lmaydi, chunki `self` thread'ga bog'lanadi"
      - "Metodlar `&mut self` kabi ishlaydi: chaqiruvchi builder'ni saqlab qoladi"
    answer: 0
    explain: "`self` qiymat bilan olinsa, metod builder'ni iste'mol qilib yangisini qaytaradi: zanjir har qadamda egalikni uzatadi, nusxa ham, clone ham yo'q. Bunday builder qayta ishlatilmasa maqbul; qayta ishlatish kerak bo'lsa `&mut self -> &mut Self` shakli yoki `Clone` kerak."
  - q: "`fn jami<I: IntoIterator<Item = f64>>(o: I) -> f64` ga qaysi argumentlarni uzatish mumkin?"
    options:
      - "Faqat `Vec<f64>`ni, chunki massiv `IntoIterator` emas"
      - "`Vec<f64>`, `[f64; 3]` va `f64` beruvchi iteratorlarni"
      - "Faqat `&[f64]` slice'ni, chunki u nusxasiz aylanadi"
      - "Faqat tayyor iteratorlarni, `Vec` uchun `.iter()` shart"
    answer: 1
    explain: "`IntoIterator` parametri eng kam taxmin qiladi (C-GENERIC): funksiya faqat bir marta aylanib chiqadi, shuning uchun u `Vec`, massiv, iterator va boshqalarni qabul qiladi. Bu bilan birga `&Vec<f64>` ni uzatib bo'lmaydi (u `&f64` beradi): shunda `.iter().copied()` kerak bo'ladi."
task:
  title: "Qurilma API'sini ownership qoidalariga moslash"
  prompt: |
    Starter kod kompilyatsiya bo'ladi, lekin imzolari ownership nuqtai nazaridan noqulay: `&String` va `&Vec<f64>` parametrlari, keraksiz `clone()` lar, ichki `String`ning har safar nusxasini qaytaruvchi getter, `&f64` parametri. Natijada `main` da literal ham, massiv ham to'g'ridan-to'g'ri uzatilmaydi.

    Vazifa: imzolarni quyidagicha o'zgartiring va `main`ni shunga moslang. `yangi(nom: impl Into<String>)`, `nom(&self) -> &str`, `qosh(&mut self, x: f64)`, `oqishlar(&self) -> &[f64]`, `ortacha(o: &[f64]) -> f64`. `main` da `.clone()` bo'lmasin: `Qurilma::yangi("truck-12")` literal bilan chaqirilsin, oxirida `ortacha(&[2.0, 3.0])` massiv kesimi bilan chaqirilsin. Kutilgan chiqish:
    ```
    truck-12 39.92
    2.50
    ```
  lang: rust
  starter: |
    struct Qurilma {
        nom: String,
        oqishlar: Vec<f64>,
    }

    impl Qurilma {
        fn yangi(nom: &String) -> Qurilma {
            Qurilma {
                nom: nom.clone(),
                oqishlar: Vec::new(),
            }
        }

        fn nom(&self) -> String {
            self.nom.clone()
        }

        fn qosh(&mut self, x: &f64) {
            self.oqishlar.push(x.clone());
        }

        fn oqishlar(&self) -> &Vec<f64> {
            &self.oqishlar
        }
    }

    fn ortacha(o: &Vec<f64>) -> f64 {
        o.iter().sum::<f64>() / o.len() as f64
    }

    fn main() {
        let nom = String::from("truck-12");
        let mut q = Qurilma::yangi(&nom);
        for x in [40.5, 38.0, 41.25] {
            q.qosh(&x);
        }
        println!("{} {:.2}", q.nom(), ortacha(q.oqishlar()));
        println!("{:.2}", ortacha(&vec![2.0, 3.0]));
    }
  solution: |
    struct Qurilma {
        nom: String,
        oqishlar: Vec<f64>,
    }

    impl Qurilma {
        fn yangi(nom: impl Into<String>) -> Qurilma {
            Qurilma {
                nom: nom.into(),
                oqishlar: Vec::new(),
            }
        }

        fn nom(&self) -> &str {
            &self.nom
        }

        fn qosh(&mut self, x: f64) {
            self.oqishlar.push(x);
        }

        fn oqishlar(&self) -> &[f64] {
            &self.oqishlar
        }
    }

    fn ortacha(o: &[f64]) -> f64 {
        o.iter().sum::<f64>() / o.len() as f64
    }

    fn main() {
        let mut q = Qurilma::yangi("truck-12");
        for x in [40.5, 38.0, 41.25] {
            q.qosh(x);
        }
        println!("{} {:.2}", q.nom(), ortacha(q.oqishlar()));
        println!("{:.2}", ortacha(&[2.0, 3.0]));
    }
  solutionNotes: |
    - `yangi(nom: impl Into<String>)`: qurilma nomga egalik qilishi kerak, shuning uchun egalik shartnomasi imzoda ko'rinadi. `&str` literal ham, `String` ham uzatiladi (`String` bo'lsa ko'chiriladi, nusxasiz); `.into()` ikkala holatni hal qiladi.
    - `nom(&self) -> &str`: getter ichki matndan reference qaytaradi (nusxa yo'q). `&str` `&String` dan umumiyroq. Reference `&self` ga bog'liq (elision qoidasi, 17-dars).
    - `qosh(&mut self, x: f64)`: `f64` `Copy`, uni reference orqali olishning ma'nosi yo'q; `x.clone()` ham keraksiz edi.
    - `oqishlar(&self) -> &[f64]` va `ortacha(o: &[f64])`: `&Vec` o'rniga kesim; endi massiv (`&[2.0, 3.0]`) ham uzatiladi, vaqtinchalik `vec!` kerak emas.
  checklist:
    - "`yangi` `impl Into<String>` oladi va `main`da `.clone()` yo'q"
    - "`nom` `&str` qaytaradi, `oqishlar` `&[f64]` qaytaradi"
    - "`qosh` `f64`ni qiymat bilan oladi va `ortacha` `&[f64]` oladi"
    - "`ortacha(&[2.0, 3.0])` vaqtinchalik `Vec`siz ishlaydi"
---

## Muammo

Bu moduldagi hamma qoida (egalik, qarz olish, lifetime) oxir-oqibat bitta joyda yig'iladi: funksiya imzosida. Imzo kodingizning shartnomasi: u chaqiruvchiga "menga qiymatni ber, men saqlayman" yoki "menga bir lahzaga qarashga ruxsat ber" yoki "natijani sen egalik qilib ol" deydi. Imzoni noto'g'ri tanlasangiz kod ishlashi mumkin, lekin chaqiruvchi har joyda ortiqcha `.clone()`, `.to_string()` va `&vec![..]` yozishga majbur bo'ladi, yoki aksincha, kutubxonangiz bilan ishlash haddan tashqari qattiq bo'lib qoladi.

Telemetriya servisida bu tez-tez uchraydi: `Qurilma::yangi(nom)` ga literal ham beriladi, konfiguratsiyadan o'qilgan `String` ham, ba'zan `&str` kesimi ham. `ortacha(&[f64])` ga `Vec` ham, massiv ham, kesim ham beriladi. Bu darsda 9-19 darslardagi qoidalarni "men API yozuvchisiman" nuqtai nazaridan qayta ko'ramiz va Rust API Guidelines'ning tegishli tavsiyalarini real kod bilan ko'rsatamiz.

## Asosiy g'oya

### 1. Egalik kerak bo'lsa oling, kerak bo'lmasa qarz oling

Rust API Guidelines'ning C-CALLER-CONTROL qoidasi shunday: agar funksiya argumentga egalik qilishi kerak bo'lsa, borrow qilib ichida `clone` qilmasdan, to'g'ridan-to'g'ri egalikni olsin. Agar egalik kerak bo'lmasa, `&T` yoki `&mut T` olsin, egalik olib keyin drop qilmasin. Sabab oddiy: nusxa qilish qimmat bo'lishi mumkin, va nusxa kerakmi yoki yo'qmi, buni chaqiruvchi biladi.

Jurnalga matn qo'shadigan funksiyani ko'rib chiqing. U matnni `Vec` ichida saqlaydi, ya'ni `String`ga egalik qilishi kerak:

```rust run
struct Jurnal {
    yozuvlar: Vec<String>,
}

impl Jurnal {
    fn qosh(&mut self, matn: String) {
        self.yozuvlar.push(matn);
    }
}

fn main() {
    let mut j = Jurnal {
        yozuvlar: Vec::new(),
    };

    let boshlandi = format!("boshlandi: {}", "truck-12");
    j.qosh(boshlandi);
    j.qosh(String::from("yoqilg'i: 40.5"));

    println!("{:?}", j.yozuvlar);
}
```

```text
["boshlandi: truck-12", "yoqilg'i: 40.5"]
```

`format!` allaqachon yangi `String` yaratgan edi: `qosh(matn: String)` uni ko'chirib oladi, nusxa va qo'shimcha ajratma yo'q. Agar imzo `matn: &str` bo'lganida, funksiya ichida `matn.to_string()` kerak bo'lardi va `format!` natijasi avval ajratilib, keyin yana nusxalanib, birinchisi tashlab yuborilardi. Funksiya tanasida yashirin ajratma bo'lgan imzo chaqiruvchini bu narxdan himoya qila olmaydi. Egalik imzoda ko'rinib tursa, chaqiruvchi qaror qiladi.

Teskarisi ham ishlaydi: chaqiruvchiga ko'chirishdan ko'ra reference bilan to'xtash imkonini bering. Agar chaqiruvchida faqat `&String` bo'lsa, `String` talab qiladigan imzo uni kompilyatsiya qilmaydi:

```rust
fn qosh(yozuvlar: &mut Vec<String>, matn: String) {
    yozuvlar.push(matn);
}

fn main() {
    let mut yozuvlar = Vec::new();
    let a = String::from("a");
    qosh(&mut yozuvlar, &a);
}
```

```text
error[E0308]: mismatched types
 --> src/main.rs:8:25
  |
8 |     qosh(&mut yozuvlar, &a);
  |     ----                ^^ expected `String`, found `&String`
  |     |
  |     arguments to this function are incorrect
  |
note: function defined here
 --> src/main.rs:1:4
  |
1 | fn qosh(yozuvlar: &mut Vec<String>, matn: String) {
  |    ^^^^                             ------------
help: consider removing the borrow
  |
8 -     qosh(&mut yozuvlar, &a);
8 +     qosh(&mut yozuvlar, a);
  |
```

Bu kod kompilyatsiya bo'lmaydi: E0308 `expected `String`, found `&String``, `help` esa borrow'ni olib tashlashni (`&a` o'rniga `a`) taklif qiladi. Bu xato yomon emas, aksincha, foydali: compiler egalik kerakligini chaqiruvchi ko'rinadigan joyga chiqardi. Yozuv `a` ni keyin ham ishlatish kerak bo'lsa, `qosh(&mut yozuvlar, a.clone())` yozasiz va nusxa bu satrda ochiq ko'rinadi. Kerak bo'lmasa, `a`ni ko'chirasiz. Ikkinchi holatda yuqoridagi `a` keyin ishlatilsa E0382 chiqadi (10-dars), ya'ni compiler ko'chirish natijasini ham nazorat qiladi:

```rust
fn qosh(yozuvlar: &mut Vec<String>, matn: String) {
    yozuvlar.push(matn);
}

fn main() {
    let mut yozuvlar = Vec::new();
    let a = String::from("a");
    qosh(&mut yozuvlar, a);
    println!("{a}");
}
```

```text
error[E0382]: borrow of moved value: `a`
 --> src/main.rs:9:16
  |
7 |     let a = String::from("a");
  |         - move occurs because `a` has type `String`, which does not implement the `Copy` trait
8 |     qosh(&mut yozuvlar, a);
  |                         - value moved here
9 |     println!("{a}");
  |                ^ value borrowed here after move
  |
note: consider changing this parameter type in function `qosh` to borrow instead if owning the value isn't necessary
 --> src/main.rs:1:43
  |
1 | fn qosh(yozuvlar: &mut Vec<String>, matn: String) {
  |    ---- in this function                  ^^^^^^ this parameter takes ownership of the value
help: consider cloning the value if the performance cost is acceptable
  |
8 |     qosh(&mut yozuvlar, a.clone());
  |                          ++++++++
```

Bu kod kompilyatsiya bo'lmaydi: E0382 `borrow of moved value: `a``. Qaror chaqiruvchida: ko'chirish, `a.clone()` yoki funksiyani reference oladigan qilib qayta dizayn qilish (agar `qosh` aslida faqat o'qisa).

### 2. Parametr tanlash: eng kam taxmin

Funksiya faqat o'qisa, parametr "eng umumiy" qarz bo'lishi kerak. Eng keng tarqalgan qoidalar:

- Matn uchun `&str`, `&String` emas. `&str` string literal'ni, `&String`ni (deref coercion, 14-dars) va kesimni qabul qiladi.
- Ketma-ketlik uchun `&[T]`, `&Vec<T>` emas (15-dars). Massiv va kesim ham o'tadi.
- Faqat bir marta aylanib chiqsa, `impl IntoIterator<Item = T>` yoki `I: IntoIterator` (API Guidelines C-GENERIC aynan shu misolni keltiradi).
- Fayl yo'li kabi "string-ga o'xshash" tiplar uchun `impl AsRef<Path>`/`AsRef<str>`: `File::open` aynan shunday qilingan, shu sababli unga literal ham, `Path` ham, `String` ham beriladi.
- Qiymatga egalik kerak, lekin chaqiruvchida har xil tip bo'lishi mumkin bo'lsa, `impl Into<String>`.

Mana qaror daraxti:

```mermaid
flowchart TD
    A["Parametr uchun tip tanlash"] --> B{"Funksiya qiymatni saqlaydi,<br/>qaytaradi yoki boshqa thread'ga beradimi?"}
    B -->|"ha: egalik kerak"| C["T yoki impl Into: egalikni qabul qilish"]
    B -->|"yo'q"| D{"Qiymatni o'zgartiradimi?"}
    D -->|"ha"| E["&mut T"]
    D -->|"yo'q"| F{"Faqat bir marta aylanib chiqadimi?"}
    F -->|"ha"| G["impl IntoIterator"]
    F -->|"yo'q"| H["&str, &[T], &T yoki impl AsRef"]
```

Quyidagi tip `Into<String>` va `AsRef<str>` ni ishlatadi:

```rust run
struct Qurilma {
    nom: String,
    oqishlar: Vec<f64>,
}

impl Qurilma {
    fn yangi(nom: impl Into<String>) -> Self {
        Qurilma {
            nom: nom.into(),
            oqishlar: Vec::new(),
        }
    }

    fn nom(&self) -> &str {
        &self.nom
    }

    fn soni(&self) -> usize {
        self.oqishlar.len()
    }
}

fn nom_uzunligi(nom: impl AsRef<str>) -> usize {
    nom.as_ref().len()
}

fn main() {
    let a = Qurilma::yangi("truck-12");
    let b = Qurilma::yangi(String::from("van-4"));
    println!("{} {} {}", a.nom(), b.nom(), a.soni() + b.soni());
    println!(
        "{} {}",
        nom_uzunligi("abc"),
        nom_uzunligi(String::from("abcd"))
    );
}
```

```text
truck-12 van-4 0
3 4
```

`Qurilma::yangi` nomga egalik qilishi kerak (u `String` maydoniga yoziladi), lekin chaqiruvchi literal bersa ham, `String` bersa ham ishlaydi. `String` berilsa, `Into<String>` (aslida `From<String> for String`) uni ko'chiradi; literal berilsa, yangi `String` yaratadi. `nom_uzunligi` esa egalik kerak emas, faqat qarab ko'rish kerak: `AsRef<str>` ikkala tipdan `&str` oladi. Imzoda `impl Trait` yozuvi (`impl Into<String>`) generic'ning qisqa shakli (`fn yangi<S: Into<String>>(nom: S)`); ikkalasi bir xil, bu yerda qisqasi o'qishga qulayroq. Trait va generics 24-25-darslarda batafsil o'rganiladi; hozircha `impl Into<String>` ni "`String`ga aylantirib bo'ladigan har qanday tip" deb o'qing. `AsRef<str>` esa "`&str` sifatida qarab bo'ladigan har qanday tip", `IntoIterator` "`for` bilan aylanib chiqib bo'ladigan har qanday tip" degani (27-dars va 42-dars).

### 3. Qaytarish: owned yoki borrowed

Qaytarish qiymati uchun savol bitta: bu qiymat kimniki? Agar natija `&self` yoki argumentlar ichidagi ma'lumotdan olingan bo'lsa, reference qaytarish mumkin (lifetime elision, 17-dars, uni `&self` ga bog'laydi). Agar natija funksiya ichida yangi hisoblangan bo'lsa, faqat owned qiymat qaytariladi, chunki egasi funksiya tugashi bilan yo'q bo'ladi:

```rust
fn yorliq(nom: &str, kod: u32) -> &str {
    let s = format!("{nom}-{kod}");
    &s
}

fn main() {
    println!("{}", yorliq("truck", 12));
}
```

```text
error[E0515]: cannot return reference to local variable `s`
 --> src/main.rs:3:5
  |
3 |     &s
  |     ^^ returns a reference to data owned by the current function
```

Bu kod kompilyatsiya bo'lmaydi: E0515 `cannot return reference to local variable `s``. Bu yerda lifetime qo'shish yordam bermaydi: muammo imzoda emas, `s` egasiz qolishida. Tuzatish: natija yangi hisoblanadi, shuning uchun `String` qaytariladi.

```rust run
fn yorliq(nom: &str, kod: u32) -> String {
    format!("{nom}-{kod}")
}

fn bosh_harf(nom: &str) -> &str {
    &nom[..1]
}

fn main() {
    println!("{} {}", yorliq("truck", 12), bosh_harf("van-4"));
}
```

```text
truck-12 v
```

`yorliq` yangi qiymat hosil qiladi: `String`. `bosh_harf` esa argumentning bir qismini ko'rsatadi: `&str`, uning lifetime'i argument bilan bog'liq (elision qoidasi bir argumentli funksiyada). Bunday ajratish chaqiruvchiga ham aytadi: `String` qaytsa, ajratma ro'y berdi; `&str` qaytsa, hech narsa nusxalanmadi va natija manbaning yashashiga bog'liq.

Getter'lar uchun bu qoida shunday: `&self` oladigan metod maydonga reference qaytaradi (`&str`, `&[T]`, `&T`), `Copy` tipli maydonlar uchun (`u32`, `f64`) qiymatning o'zini qaytaradi. 12-13-darslarda ko'rdingiz, getter qaytargan reference tirik ekan, butun struct qarz olingan hisoblanadi (E0502): bu getter dizaynining narxi, ammo odatda ma'qul narx.

## Chuqurroq: konvensiyalar, builder va Cow

### as_, to_, into_ nomlari

Nomlar ownership haqida ham gapiradi. API Guidelines C-CONV jadvali: `as_` prefiksi arzon, borrowed -> borrowed konversiya (`str::as_bytes`); `to_` qimmat konversiya yoki borrowed -> owned (`str::to_lowercase`); `into_` owned -> owned va `self`ni iste'mol qiladi (`String::into_bytes`). Metod `&self` olsa va yangi `String` yaratsa, `to_` deb nomlang; `self` olsa va ichki ma'lumotni arzon chiqarsa, `into_` deb nomlang. Nomni ko'rib chaqiruvchi ownership va narxni bilib oladi.

### Builder: self qiymat bilan

Ko'p parametrli ob'ektni yaratishda builder pattern ishlatiladi. Rust'da metodlar `self`ni qiymat bilan olib, o'zgartirilgan `self`ni qaytarsa, zanjir nusxasiz bo'ladi:

```rust run
struct Sozlama {
    nom: String,
    interval: u32,
    faol: bool,
}

struct SozlamaQurgich {
    nom: String,
    interval: u32,
    faol: bool,
}

impl SozlamaQurgich {
    fn yangi(nom: impl Into<String>) -> Self {
        SozlamaQurgich {
            nom: nom.into(),
            interval: 60,
            faol: true,
        }
    }

    fn interval(mut self, soniya: u32) -> Self {
        self.interval = soniya;
        self
    }

    fn faol(mut self, faol: bool) -> Self {
        self.faol = faol;
        self
    }

    fn qur(self) -> Sozlama {
        Sozlama {
            nom: self.nom,
            interval: self.interval,
            faol: self.faol,
        }
    }
}

fn main() {
    let s = SozlamaQurgich::yangi("truck-12")
        .interval(15)
        .faol(false)
        .qur();
    println!("{} {} {}", s.nom, s.interval, s.faol);
}
```

```text
truck-12 15 false
```

Har metod `self`ni ko'chirib oladi va qaytaradi: egalik zanjir bo'ylab uzatiladi, `clone` yo'q. `qur(self)` esa `self` egasi bo'lgani uchun maydonlarni (`nom` ham) to'g'ridan-to'g'ri `Sozlama`ga ko'chira oladi: `&mut self` bilan bu E0507 bo'lardi (19-dars). Narxi: builder'ni bir marta ishlatgandan keyin qayta ishlatib bo'lmaydi.

```rust
struct Qurgich {
    interval: u32,
}

impl Qurgich {
    fn interval(mut self, s: u32) -> Self {
        self.interval = s;
        self
    }

    fn qur(self) -> u32 {
        self.interval
    }
}

fn main() {
    let q = Qurgich { interval: 60 };
    let a = q.interval(5).qur();
    let b = q.qur();
    println!("{a} {b}");
}
```

```text
error[E0382]: use of moved value: `q`
  --> src/main.rs:19:13
   |
17 |     let q = Qurgich { interval: 60 };
   |         - move occurs because `q` has type `Qurgich`, which does not implement the `Copy` trait
18 |     let a = q.interval(5).qur();
   |               ----------- `q` moved due to this method call
19 |     let b = q.qur();
   |             ^ value used here after move
   |
note: `Qurgich::interval` takes ownership of the receiver `self`, which moves `q`
  --> src/main.rs:6:21
   |
 6 |     fn interval(mut self, s: u32) -> Self {
   |                     ^^^^
```

Bu kod kompilyatsiya bo'lmaydi: E0382 `use of moved value: `q``, `note` esa `interval` metodi `self`ni ko'chirganini ko'rsatadi (``q` moved due to this method call`). Agar builder'ni bir necha marta ishlatish kerak bo'lsa, `&mut self -> &mut Self` shakli (zanjir bitta ifodada ishlaydi, lekin o'zgaruvchiga saqlab bo'lmaydi) yoki `#[derive(Clone)]` bilan ongli nusxa qilinadi.

### Cow: "ba'zan o'zgartiradi"

Ba'zan funksiya natijasi ko'pincha kirishning o'zi, ba'zan esa o'zgartirilgan nusxa bo'ladi. `Cow` (clone on write) ikkala holatni bitta tipda ifodalaydi: u yoki borrowed `&str`, yoki owned `String`:

```rust run
use std::borrow::Cow;

fn tozala(nom: &str) -> Cow<'_, str> {
    if nom.contains(' ') {
        Cow::Owned(nom.replace(' ', "-"))
    } else {
        Cow::Borrowed(nom)
    }
}

fn main() {
    for nom in ["truck-12", "van 4"] {
        let natija = tozala(nom);
        let tur = match &natija {
            Cow::Borrowed(_) => "borrowed",
            Cow::Owned(_) => "owned",
        };
        println!("{natija}: {tur}");
    }
}
```

```text
truck-12: borrowed
van-4: owned
```

Bo'sh joy yo'q matn uchun hech narsa nusxalanmaydi (`Borrowed`), bo'sh joyli matn uchun yangi `String` yaratiladi (`Owned`). `Cow` `Display` ni va `&str` kabi metodlarni (deref orqali) qo'llab-quvvatlaydi, shuning uchun chaqiruvchi uni oddiy matn kabi ishlatadi. `Cow<'_, str>` dagi `'_` natija argumentdan qarz olishi mumkinligini bildiradi (elision, 17-dars). `Cow` 48-darsda batafsil o'rganiladi. Uni ehtiyotkorlik bilan ishlating: oddiy `String` qaytarish ko'pincha soddaroq va yetarli.

## Misol: hisobot API'si

Park hisoboti: kirish ma'lumotlarini qarz olib o'qiydi, yangi hisoblangan natijani egalik bilan qaytaradi, iteratsiya uchun umumiy parametr ishlatadi:

```rust run
struct Mashina {
    nom: String,
    yoqilgi: Vec<f64>,
}

impl Mashina {
    fn yangi(nom: impl Into<String>, yoqilgi: Vec<f64>) -> Self {
        Mashina {
            nom: nom.into(),
            yoqilgi,
        }
    }

    fn nom(&self) -> &str {
        &self.nom
    }

    fn jami(&self) -> f64 {
        self.yoqilgi.iter().sum()
    }
}

fn eng_koplari(park: &[Mashina], chegara: f64) -> impl Iterator<Item = &Mashina> + '_ {
    park.iter().filter(move |m| m.jami() > chegara)
}

fn ortacha<I: IntoIterator<Item = f64>>(qiymatlar: I) -> f64 {
    let mut jami = 0.0;
    let mut soni = 0;
    for q in qiymatlar {
        jami += q;
        soni += 1;
    }
    jami / soni as f64
}

fn hisobot(park: &[Mashina]) -> String {
    let mut satrlar = Vec::new();
    for m in park {
        satrlar.push(format!("{}: {:.2}", m.nom(), m.jami()));
    }
    satrlar.join("; ")
}

fn main() {
    let park = vec![
        Mashina::yangi("truck-12", vec![40.5, 38.0, 41.25]),
        Mashina::yangi(String::from("van-4"), vec![12.0, 9.5]),
    ];

    println!("{}", hisobot(&park));
    for m in eng_koplari(&park, 50.0) {
        println!("ko'p: {}", m.nom());
    }
    println!("{:.2}", ortacha(park.iter().map(|m| m.jami())));
    println!("{:.2}", ortacha([1.0, 2.0, 3.0]));
}
```

```text
truck-12: 119.75; van-4: 21.50
ko'p: truck-12
70.62
2.00
```

Kodda `filter(move |m| ...)` closure (nomsiz funksiya, 41-dars), `.iter().sum()` iterator metodlari (42-43-darslar) va `impl Iterator` qaytarish (44-dars) ishlatilgan: bu darsda ularning ichiga kirmaymiz, faqat imzolarga e'tibor bering. Imzolarni birma-bir o'qing. `Mashina::yangi(nom: impl Into<String>, yoqilgi: Vec<f64>)`: ikkala maydonga egalik kerak, shuning uchun `Vec<f64>` qiymat bilan olinadi (C-CALLER-CONTROL). `nom(&self) -> &str` va `jami(&self) -> f64`: reference va `Copy` qiymat. `eng_koplari(park: &[Mashina], ..)` kesim oladi va `impl Iterator<Item = &Mashina> + '_` qaytaradi: natija park'dan qarz oladi, hech narsa yig'ilmaydi, chaqiruvchi o'zi `collect` qilishni yoki shunchaki aylanishni tanlaydi. `ortacha` `IntoIterator` oladi: `park.iter().map(..)` ham, `[1.0, 2.0, 3.0]` massivi ham mos. `hisobot` esa yangi matn hosil qiladi va `String` qaytaradi.

## Qachon qo'llamaslik kerak

`impl Into<String>` va `AsRef<str>` har joyga yozilmasin. Ular qulay, lekin ikkita narx bor: har bir tip kombinatsiyasi uchun alohida kod yaratiladi (monomorphization, kod hajmi o'sadi, API Guidelines C-GENERIC ham buni kamchilik deb sanaydi) va imzo o'qishga qiyinlashadi. Ichki (private) funksiyalarda yoki hot path'da oddiy `&str` va `String` aniqroq va yetarli. `Into<String>` faqat funksiya baribir `String` yaratishi kerak va chaqiruvchilar turli tip uzatsa ma'noli.

`T: Copy` bound'ini "nusxa arzon" degan ishora sifatida qo'ymang: API Guidelines `Copy`ni faqat haqiqatan kerak bo'lganda bound sifatida ishlatishni tavsiya qiladi.

Getter har bir maydon uchun avtomatik yozilmasin: maydonni oshkor qilish dizayn qarori. Reference qaytaruvchi getter chaqiruvchini butun struct'ni qarz olib turishga majbur qiladi (13-dars). Ba'zan operatsiyani struct'ning o'ziga metod qilib qo'yish, getter + tashqi mantiqdan yaxshiroq.

Hamma joyda `.clone()` bilan yozilgan, "ishlasa bo'ldi" kod prototip uchun ma'qul; lekin API chegarasida (kutubxona funksiyalari, ko'p chaqiriladigan metodlar) nusxa qarorini chaqiruvchiga berish yaxshiroq.

## Boshqa tillar bilan: "kimniki bu qiymat?"

- **TypeScript/Node.js:** funksiya argumenti obyekt bo'lsa, ma'lumot ham reference bilan uzatiladi, funksiya uni o'zgartirishi mumkin va imzo buni aytmaydi. `readonly` yoki `Readonly<T>` bu haqda qisman gapiradi. Rust'da `&T`, `&mut T`, `T` o'zgartirish va egalikni imzoning o'zida aytadi.
- **Go:** `func f(s []float64)` slice'ni qiymat bilan uzatadi, lekin ostidagi massiv ulashiladi: funksiya elementlarni o'zgartirsa, chaqiruvchi sezadi, imzo buni aytmaydi. Rust'da `&[f64]` o'zgartirib bo'lmaydi, `&mut [f64]` esa ochiq aytiladi.
- **C++:** `const std::string&` va `std::string&&` orqali shunga o'xshash tanlov bor, lekin ko'chirilgan qiymat keyin ham ishlatilishi mumkin (compiler to'xtatmaydi). Rust'da E0382 bilan to'xtatiladi.
- **C:** `const char *` va `char *` o'rtasida egalik haqida kelishuv hujjatda yoziladi (kim `free` qiladi). Rust'da u imzoda va drop'da.

## Xulosa

- Imzo ownership shartnomasi: egalik kerak bo'lsa `T` oling (nusxa qilishni chaqiruvchi hal qiladi), faqat o'qisa `&T`, o'zgartirsa `&mut T` oling (C-CALLER-CONTROL).
- Parametrda eng kam taxmin qiling: `&str` (`&String` emas), `&[T]` (`&Vec<T>` emas), bir marta aylansa `impl IntoIterator`, egalik kerak bo'lsa `impl Into<String>`, faqat qarash kerak bo'lsa `impl AsRef<str>`.
- Qaytarishda: kirishdan olingan bo'lakni reference bilan, yangi hisoblangan qiymatni owned bilan qaytaring; lokal qiymatga reference E0515 beradi va lifetime yozish yordam bermaydi.
- Nomlar ownership haqida gapiradi: `as_` arzon borrowed, `to_` qimmat yoki borrowed -> owned, `into_` `self`ni iste'mol qiladi.
- Builder'da `self` qiymat bilan nusxasiz zanjir beradi, lekin qayta ishlatib bo'lmaydi (E0382); `Cow` "ba'zan nusxa kerak" holatini bitta tip bilan ifodalaydi.
- Generik parametrlarni me'yorida ishlating: ular kod hajmini oshiradi va imzoni murakkablashtiradi.
