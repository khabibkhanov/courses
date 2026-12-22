---
n: 72
slug: macro-rules
title: "Declarative makroslar: macro_rules!"
summary: "macro_rules! bilan makros yozish: fragment specifier'lar (expr, ident, ty, tt), takrorlanishlar, qoidalar tartibi, textual scope va $crate, hygiene, follow-set cheklovlari, rekursiya va tt-muncher, edition 2024 dagi expr o'zgarishi hamda makros kengaytmasini tekshirish."
duration: 50
sources:
  - id: rust-ref
    note: "Macros By Example bo'limi: fragment specifier'lar ro'yxati, takrorlanishlar, scoping (textual va path-based), hygiene, follow-set cheklovlari, expr_2021 va 2024 edition farqi"
  - id: tlborm
    note: "The Little Book of Rust Macros: tt-muncher, internal rules, metavariable va expansion ('bir marta parse boshlangach orqaga qaytmaydi'), debugging, recursion_limit"
  - id: rust-book
    note: "Macros bo'limi: macro va funksiya farqi (o'zgaruvchan argumentlar soni, compile-time kengayish), declarative va procedural makroslar tasnifi"
quiz:
  - q: "Quyidagi makros berilgan:\n\n```rust\nmacro_rules! square {\n    ($x:expr) => {\n        $x * $x\n    };\n}\n```\n`square!(1 + 2)` ning qiymati nima?"
    options:
      - "Kompilyatsiya xatosi: `expr` fragment'iga `+` qatnashgan ifoda berib bo'lmaydi"
      - "5: makros matnni almashtiradi va natijada `1 + 2 * 1 + 2` hisoblanadi"
      - "9: `$x:expr` bir butun ifoda bo'lib qoladi, ya'ni `(1 + 2) * (1 + 2)` kabi"
      - "3: `$x:expr` faqat birinchi tokenni (`1`) oladi, `+ 2` tashlab yuboriladi"
    answer: 2
    explain: "Rust makrosi matn emas, token daraxti bilan ishlaydi: `expr` fragmenti parse qilingan ifoda sifatida bir butun qoladi. C preprocessor'ida `#define SQ(x) x*x` shu chaqiruvda 5 beradi; Rust'da bu muammo yo'q va 9 chiqadi."
  - q: "`with_default_speed!(speed * 2.0)` kompilyatsiya bo'lmadi: `cannot find value 'speed' in this scope`. Makros ichida `let speed = 60.0;` yozilgan edi. Sabab va to'g'ri yechim qaysi?"
    options:
      - "`#[macro_use]` yetishmaydi: usiz makros ichidagi nomlar tashqariga eksport qilinmaydi"
      - "Makros ichida `let` ishlamaydi, qiymat chaqiruvchiga ko'rinishi uchun `const` kerak"
      - "`speed` makroslar uchun band so'z, ichki va tashqi nomni boshqacha tanlash kerak"
      - "Hygiene: ichki `let` chaqiruvchiga ko'rinmaydi; yechim: nomni `$speed:ident` qilib berish"
    answer: 3
    explain: "macro_rules! hygiene'i lokal o'zgaruvchi va label'larni ta'rif joyidan izlaydi, shuning uchun makros ichida e'lon qilingan `speed` va chaqiruvchi koddagi `speed` turli narsalar. Chaqiruvchi nomni o'zi bersa (`$speed:ident`), u chaqiruvchi tomonidan keladi va ikkala joyda ham bir xil ko'rinadi."
  - q: "Makrosda ikki qoida bor: avval `($e:expr)`, keyin `($name:ident +)`. `add_or_name!(speed +)` chaqirilsa nima bo'ladi?"
    options:
      - "Xato: `expr` parseri o'qishni boshlagach, orqaga qaytib keyingi qoidani sinamaydi"
      - "Birinchi qoida mos kelmagani uchun makros orqaga qaytadi va ikkinchi qoida muvaffaqiyatli ishlaydi"
      - "Ikkala qoida ham qisman mos keladi, shuning uchun makros ikki marta, ketma-ket kengaytiriladi"
      - "`expr` parseri oxiridagi ortiqcha `+` belgisini tashlab yuboradi va birinchi qoida qo'llanadi"
    answer: 0
    explain: "Fragment parseri token iste'mol qilishni boshlagach, to'xtay olmaydi va orqaga qaytmaydi (tlborm): `expected expression, found end of macro arguments` xatosi chiqadi. Shuning uchun aniqroq va tor qoidalarni oldin, `$e:expr` kabi hamma narsani yutadigan qoidalarni oxirida yozing."
  - q: "Nega `($value:expr $unit:ty) => { ... }` matcher'i kompilyatsiya xatosi beradi?"
    options:
      - "`ty` fragment'i faqat funksiya imzosida ishlaydi, macro_rules matcher'ida uni yozib bo'lmaydi"
      - "Follow-set qoidasi: `expr` dan keyin faqat `=>`, `,` yoki `;` kelishi mumkin"
      - "`$value` va `$unit` orasida takrorlash `$(...)*` bo'lmagani uchun matcher to'liq hisoblanmaydi"
      - "Bitta matcher'da ikki xil turdagi fragment specifier'ni birga ishlatishga til ruxsat bermaydi"
    answer: 1
    explain: "Reference: `expr` va `stmt` faqat `=>`, `,` yoki `;` bilan davom etishi mumkin, shuning uchun `expr` va `ty` o'rtasiga vergul qo'yish kerak. Bu cheklov kelajakdagi sintaksis o'zgarishlari bilan mavjud makroslar buzilmasligi uchun; real xato: `$value:expr is followed by $unit:ty, which is not allowed for expr fragments`."
  - q: "Quyidagi makros chaqiruvi `example!(const { 1 + 1 })` Rust 2021 da \"ikkinchi qoida\", 2024 da \"birinchi qoida\" chiqaradi (birinchi qoida `$e:expr`, ikkinchisi `const $e:expr`). Sabab nima?"
    options:
      - "2024 edition'da makros qoidalari teskari tartibda, ya'ni oxirgisidan boshlab tekshiriladi"
      - "Edition'ning aloqasi yo'q: farq kompilyatorning turli versiyasi ishlatilganidan kelib chiqqan"
      - "2024 da `const` literal token bo'lib mos kelmay qoldi, shuning uchun ikkinchi qoida o'chadi"
      - "2024 da `expr` fragment'i `const { ... }` blokini va `_` ni ham qabul qiladi"
    answer: 3
    explain: "Reference: 2024 dan oldin `expr` yuqori darajada UnderscoreExpression va ConstBlockExpression ni qabul qilmasdi. Mavjud makroslarni buzmaslik uchun eski xulq `expr_2021` fragment specifier'ida saqlab qolingan."
  - q: "Fayl boshida `fn main() { println!(\"{}\", twice!(21)); }` va faylning pastida `macro_rules! twice { ... }` yozilgan. Natija?"
    options:
      - "Ishlaydi: funksiyalar kabi makroslarni ham faylning istalgan joyida e'lon qilsa bo'ladi"
      - "Xato: `macro_rules!` textual scope'ga ega, shuning uchun uni faqat ta'rifdan keyingi kod ko'radi"
      - "Ogohlantirish beradi, lekin kompilyator makrosni oldindan yig'ib, dasturni baribir ishga tushiradi"
      - "Xato; makrosni joyida qoldirib, `pub macro_rules!` deb yozilsa, `twice!(21)` ishlay boshlaydi"
    answer: 1
    explain: "Textual scope `let` ga o'xshash: makros ta'rifdan keyin, o'z modulining oxirigacha ko'rinadi (aks holda `cannot find macro 'twice' in this scope`). Shuning uchun makroslarni fayl yoki modul boshida e'lon qiling. Modullar orasida esa `#[macro_use]` yoki `#[macro_export]` va path orqali chaqirish ishlatiladi."
task:
  title: "string_vec! va count! makroslarini yozing"
  prompt: |
    Quyidagi dasturda ikki makros hali yozilmagan (hozir `compile_error!` bor). Ularni `macro_rules!` bilan yozing.

    1. `string_vec!`: har bir argumentni `String::from` orqali `String` ga aylantirib, `Vec<String>` qaytaradi. Bo'sh chaqiruv (`string_vec![]`) va oxirgi ortiqcha vergul (`string_vec!["a", "b",]`) ishlashi kerak.
    2. `count!`: argumentlari sifatidagi tokenlar sonini kompilyatsiya vaqtida hisoblaydi (`count!()` = 0, `count!(a b c)` = 3). Rekursiya va `tt` fragment'idan foydalaning. Natija `const` kontekstda ham ishlashi kerak.
    3. Testlarni (`cargo test`) o'tkazing va `main` ning chiqishini tekshiring.

    Maslahat: `$(,)?` qoliplari va "bosh + dum" (`$head:tt $($tail:tt)*`) usulini eslang.
  lang: rust
  starter: |
    // 1. `string_vec!` - Vec<String> yasaydi: bo'sh ro'yxat va oxirgi vergulga ruxsat bering.
    macro_rules! string_vec {
        // TODO: qoidalarni yozing
        ($($anything:tt)*) => {
            compile_error!("string_vec! hali yozilmagan")
        };
    }

    // 2. `count!` - tokenlar sonini kompilyatsiya vaqtida hisoblaydi (rekursiya bilan).
    //    count!() == 0, count!(a b c) == 3
    macro_rules! count {
        // TODO: qoidalarni yozing
        ($($anything:tt)*) => {
            compile_error!("count! hali yozilmagan")
        };
    }

    fn main() {
        let ids = string_vec!["gps-1", "gps-2", "gps-3",];
        let none: Vec<String> = string_vec![];
        println!("{ids:?} {none:?}");
        println!("{}", count!(a b c d));
    }

    #[cfg(test)]
    mod tests {
        #[test]
        fn string_vec_works() {
            assert_eq!(
                string_vec!["a", "b"],
                vec!["a".to_string(), "b".to_string()]
            );
            assert_eq!(string_vec!["a",], vec!["a".to_string()]);
            let empty: Vec<String> = string_vec![];
            assert!(empty.is_empty());
        }

        #[test]
        fn count_works() {
            assert_eq!(count!(), 0);
            assert_eq!(count!(x), 1);
            assert_eq!(count!(x y z), 3);
            const N: usize = count!(a b);
            assert_eq!(N, 2);
        }
    }
  solution: |
    // 1. `string_vec!` - Vec<String> yasaydi: bo'sh ro'yxat va oxirgi vergulga ruxsat beradi.
    macro_rules! string_vec {
        ($($item:expr),* $(,)?) => {
            vec![$(String::from($item)),*]
        };
    }

    // 2. `count!` - tokenlar sonini kompilyatsiya vaqtida hisoblaydi (rekursiya bilan).
    macro_rules! count {
        () => { 0usize };
        ($head:tt $($tail:tt)*) => { 1usize + count!($($tail)*) };
    }

    fn main() {
        let ids = string_vec!["gps-1", "gps-2", "gps-3",];
        let none: Vec<String> = string_vec![];
        println!("{ids:?} {none:?}");
        println!("{}", count!(a b c d));
    }

    #[cfg(test)]
    mod tests {
        #[test]
        fn string_vec_works() {
            assert_eq!(
                string_vec!["a", "b"],
                vec!["a".to_string(), "b".to_string()]
            );
            assert_eq!(string_vec!["a",], vec!["a".to_string()]);
            let empty: Vec<String> = string_vec![];
            assert!(empty.is_empty());
        }

        #[test]
        fn count_works() {
            assert_eq!(count!(), 0);
            assert_eq!(count!(x), 1);
            assert_eq!(count!(x y z), 3);
            const N: usize = count!(a b);
            assert_eq!(N, 2);
        }
    }
  solutionNotes: |
    - `($($item:expr),* $(,)?)` matcher'i: vergul bilan ajratilgan nol yoki undan ko'p ifoda va ixtiyoriy oxirgi vergul. Transcriber'da `$(String::from($item)),*` har bir elementni qayta ishlaydi; `vec![...]` ichida takrorlanish ishlatiladi.
    - `count!` ikki qoida: bo'sh kirish `0usize`, aks holda `1usize + count!($($tail)*)`. Bu tt-muncher'ning eng oddiy ko'rinishi: har qadamda bitta token yeyiladi. Rekursiya chuqurligi tokenlar soniga teng, shuning uchun default `recursion_limit` (128) atrofidagi uzun ro'yxatlar uchun mos emas.
    - Bo'sh `string_vec![]` uchun element turi `Vec<String>` bo'lishi o'zgaruvchi turi orqali ma'lum (`let empty: Vec<String> = ...`), aks holda `vec![]` turni chiqara olmaydi.
    - Kuchaytirish: tlborm'ning "Counting" bo'limida tokenlarni rekursiyasiz sanashning boshqa usullari bor; ularni o'qib, `count!` ni chuqur ro'yxatlarda ham ishlaydigan qilib ko'ring.
  checklist:
    - "`string_vec![]`, `string_vec![\"a\"]` va `string_vec![\"a\", \"b\",]` kompilyatsiya bo'ladi va to'g'ri `Vec<String>` beradi"
    - "`count!` bo'sh kirish uchun 0, `count!(a b c)` uchun 3 qaytaradi va `const N: usize = count!(a b);` ishlaydi"
    - "Ikkala makros `macro_rules!` bilan yozilgan, `compile_error!` olib tashlangan"
    - "`cargo test` ikkala testni o'tkazadi, `main` esa `[\"gps-1\", \"gps-2\", \"gps-3\"] []` va `4` chiqaradi"
---

## Muammo

Avtopark platformasida o'nlab datchik turi bor: yonilg'i, tezlik, harorat, shina bosimi. Har biri uchun bir xil narsa kerak: holatlar enum'i, uni matnga aylantiradigan funksiya, matndan qaytaruvchi `parse`, `Display` va barcha qiymatlar ro'yxati. Kod har safar bir xil, faqat nomlar farq qiladi. Funksiya bu yerda yordam bermaydi: funksiya qiymat oladi, lekin yangi enum yoki yangi `impl` yarata olmaydi. Xuddi shuningdek `println!("{}, {}", a, b)` kabi chaqiruv ham oddiy funksiya bo'lolmaydi: argumentlar soni o'zgaruvchan, format qatori esa kompilyatsiya vaqtida tekshiriladi.

Aynan shu uchun Rust'da **makroslar** bor. Makros kompilyatsiya vaqtida ishlaydi: u kodni qabul qiladi va kodni qaytaradi. Bu darsda `macro_rules!` bilan yoziladigan declarative makroslarni o'rganamiz: ular "namuna va uning kengayishi" juftliklaridan tuzilgan. Keyingi dars (73) procedural makroslarni, ya'ni Rust kodi bilan yoziladigan `derive` va attribute makroslarni ko'radi. Avval declarative makroslarni tushunish kerak: ular sodda, lekin xato xabarlari qiyin va qoidalari aniq (Rust Book ham shu tartibda boradi).

## Asosiy g'oya

### Makros nima va funksiyadan farqi

Funksiya ish vaqtida qiymatlar ustida ishlaydi. Makros esa kompilyatsiya vaqtida **token'lar** ustida ishlaydi: kompilyator avval manba kodini token'larga (identifikator, literal, belgi) ajratadi, makros chaqiruvidagi token'larni qoidalar bilan solishtiradi va mos kelgan qoidaning o'ng tomonini kod sifatida joyiga qo'yadi. Rust Book farqni shunday beradi: makros argumentlar sonini o'zgaruvchan qila oladi (`println!`), trait'ni kompilyatsiya vaqtida implement qila oladi (`derive`) va shu uchun funksiya qila olmaydigan ishni qiladi. Bedeli esa murakkablik: makroslarni o'qish, yozish va tuzatish funksiyaga qaraganda qiyinroq.

Eng sodda makros:

```rust run
macro_rules! square {
    ($x:expr) => {
        $x * $x
    };
}

fn main() {
    let side = 3 + 1;
    println!("{}", square!(side));
    println!("{}", square!(1 + 2));
}
```

```text
16
9
```

`macro_rules! square { ... }` ichida bitta qoida bor: `(matcher) => { transcriber }`. Matcher `$x:expr` ni aytadi: "bu joyda ifoda (expression) kelishi kerak va uni `$x` nomi bilan eslab qol". Transcriber esa `$x * $x` deb yozadi. Chaqiruv `square!(1 + 2)` natijasi 9: kompilyator `1 + 2` ni bitta ifoda daraxti sifatida saqlaydi va kengaytirishda uni guruhlangan holda qo'yadi. C preprocessor'ida `#define SQ(x) x*x` bo'lsa, `SQ(1 + 2)` matnga aylanib `1 + 2*1 + 2` bo'ladi va 5 beradi. Rust'da bunday tuzoq yo'q, chunki makros matn emas, parse qilingan sintaksis bilan ishlaydi.

### Fragment specifier'lar

Matcher'dagi `$nom:tur` qismi, `tur` esa **fragment specifier** deyiladi. U qanday sintaksis qismini kutilayotganini bildiradi. Reference'dagi to'liq ro'yxat:

| Specifier | Nimani qabul qiladi |
|---|---|
| `expr` | ifoda (`a + 1`, `speed()`, `if x { 1 } else { 2 }`) |
| `ident` | identifikator yoki kalit so'z (`speed`, `Vec`) |
| `ty` | tur (`u32`, `Vec<f64>`, `&str`) |
| `pat`, `pat_param` | pattern (`Some(x)`, `1 \| 2`); `pat_param` yuqori darajadagi `\|` ni qabul qilmaydi |
| `stmt` | statement (oxiridagi nuqta-vergulsiz) |
| `block` | `{ ... }` bloki |
| `item` | item: `fn`, `struct`, `impl`, `use` va hokazo |
| `path` | yo'l (`std::collections::HashMap`) |
| `literal` | literal (`42`, `-1.5`, `"matn"`) |
| `lifetime` | lifetime (`'a`) |
| `meta` | atribut ichidagi qism (`derive(Debug)`) |
| `vis` | ko'rinish: `pub`, `pub(crate)` yoki bo'sh |
| `tt` | bitta token yoki `()`, `[]`, `{}` ichidagi token daraxti |
| `expr_2021` | 2021 edition'dagi `expr` (pastga qarang) |

Eng muhimi `tt` (token tree): u deyarli hamma narsani qabul qiladi, shuning uchun "tartibsiz" kirishni parse qiladigan makroslarning asosi. Boshqa fragment'lar esa parse qilingan sintaksis daraxti sifatida keyingi makrosga o'tkaziladi va u yerda faqat o'sha tur specifier bilan qabul qilinadi (Reference "Forwarding a matched fragment" bo'limi); faqat `ident`, `lifetime` va `tt` ni keyingi makroslarda to'g'ridan-to'g'ri token sifatida solishtirish mumkin.

### Takrorlanishlar

Matcher va transcriber'da `$( ... ) ajratuvchi operator` shakli takrorlanishni bildiradi. Operatorlar uchta: `*` (nol yoki undan ko'p), `+` (kamida bitta), `?` (nol yoki bitta, ajratuvchi bilan ishlatib bo'lmaydi). Ajratuvchi ixtiyoriy token, odatda `,` yoki `;`.

`sensor_map!` makrosining matcher'iga qarang: `$($key:expr => $value:expr),* $(,)?`. Birinchi qism "vergul bilan ajratilgan `kalit => qiymat` juftliklari, nol yoki ko'p". Ikkinchi qism `$(,)?` esa "ixtiyoriy oxirgi vergul": bu Rust makroslarida har doim yoziladigan qolip, chunki foydalanuvchi ro'yxatni ko'p qatorga yozib, oxirgi elementdan keyin vergul qo'yishni kutadi. Transcriber'da `$( map.insert($key, $value); )*` har juftlik uchun bitta `insert` yozadi. Qoida: transcriber'dagi takrorlanish ichida ishlatilgan har metavariable matcher'dagi aynan shu chuqurlikdagi takrorlanishdan kelishi kerak, va bir takrorlanishdagi metavariable'lar bir xil sonda bo'lishi shart.

### Qoidalar tartibi

Makrosda bir nechta qoida bo'lishi mumkin; kompilyator ularni **yuqoridan pastga** sinaydi va birinchi mos kelganini qo'llaydi. Eng muhim nozik joy: agar fragment parseri (masalan `expr`) token'larni o'qishni boshlagan bo'lsa va xato qilsa, kompilyator keyingi qoidaga o'tmaydi, balki darhol xato beradi. tlborm buni shunday ifodalaydi: parser metavariable uchun token iste'mol qilishni boshlagach, u to'xtay olmaydi va orqaga qaytmaydi. Quyidagi makrosda birinchi qoida `$e:expr`, ikkinchisi `$name:ident +`. `add_or_name!(speed +)` chaqirig'i `speed +` ni ifoda sifatida o'qishga urinadi va yarim ifodada tugaydi:

```rust
macro_rules! add_or_name {
    ($e:expr) => {
        println!("ifoda");
    };
    ($name:ident +) => {
        println!("nom va plyus: {}", stringify!($name));
    };
}

fn main() {
    add_or_name!(speed +);
}
```

Bu kod kompilyatsiya bo'lmaydi. Haqiqiy `rustc` xatosi:

```text
error: expected expression, found end of macro arguments
  --> src/main.rs:11:25
   |
 2 |     ($e:expr) => {
   |      ------- while parsing argument for this `expr` macro fragment
...
11 |     add_or_name!(speed +);
   |                         ^ expected expression

error: aborting due to 1 previous error
```

Yechim oddiy: aniqroq (tor) qoidalarni oldin, hamma narsani yutadigan umumiy qoidalarni (`$e:expr`, `$($t:tt)*`) oxirida yozing. Tartib almashtirilsa, `add_or_name!(speed +)` "nom va plyus: speed", `add_or_name!(speed + 1)` esa "ifoda" chiqaradi.

### Scope: makros qayerda ko'rinadi

`macro_rules!` ning scope'i oddiy item'larnikidan farq qiladi. Reference ikki xil scope'ni ajratadi. Birinchisi **textual scope**: makros ta'rifdan keyin, ya'ni pastroqda, o'z moduli yopilguncha ko'rinadi (xuddi `let` o'zgaruvchisi kabi). Shuning uchun makros ishlatilishidan **oldin** e'lon qilinishi kerak. Pastda e'lon qilingan makros xato beradi. Bu kod kompilyatsiya bo'lmaydi:

```rust
fn main() {
    println!("{}", twice!(21));
}

macro_rules! twice {
    ($x:expr) => {
        $x * 2
    };
}
```

```text
error: cannot find macro `twice` in this scope
 --> src/main.rs:2:20
  |
2 |     println!("{}", twice!(21));
  |                    ^^^^^ consider moving the definition of `twice` before this call
  |
note: a macro with the same name exists, but it appears later
 --> src/main.rs:5:14
  |
5 | macro_rules! twice {
  |              ^^^^^

warning: unused macro definition: `twice`
 --> src/main.rs:5:14
  |
5 | macro_rules! twice {
  |              ^^^^^
  |
  = note: `#[warn(unused_macros)]` (part of `#[warn(unused)]`) on by default

error: aborting due to 1 previous error; 1 warning emitted
```

Ikkinchisi **path-based scope**: makros `#[macro_export]` bilan belgilansa, u crate ildizida oddiy item kabi yo'l orqali (`crate::vehicle_id!`, boshqa crate'dan `kutubxona_nomi::vehicle_id!`) ko'rinadi. Eksport qilingan makros boshqa crate'dan chaqirilganda uning ichidagi yordamchi funksiyalarga `$crate::` prefiksi bilan murojaat qilish shart: `$crate` makros e'lon qilingan crate'ni bildiradi, foydalanuvchi esa o'sha nomni o'z crate'ida import qilmagan bo'lishi mumkin. Bir crate ichida ham ishlaydi:

```rust run
mod fleet {
    pub fn normalize(id: &str) -> String {
        id.trim().to_uppercase()
    }

    #[macro_export]
    macro_rules! vehicle_id {
        ($raw:expr) => {
            $crate::fleet::normalize($raw)
        };
    }
}

mod reports {
    pub fn header() -> String {
        format!("Mashina: {}", crate::vehicle_id!("  trk-014 "))
    }
}

fn main() {
    println!("{}", reports::header());
}
```

```text
Mashina: TRK-014
```

Modul ichida e'lon qilingan makroslarni tashqarida ishlatish uchun eski usul `#[macro_use]` ham bor (modul oldiga qo'yiladi va makrosni modul tugaganidan keyin ham ko'rinadigan qiladi). Yangi kodda `#[macro_export]` va yo'l orqali chaqirish ham, bir modulda makroslarni boshida e'lon qilish ham yetarli.

### Hygiene

`macro_rules!` **mixed-site hygiene**'ga ega (Reference): lokal o'zgaruvchilar va label'lar makros **ta'rif** joyidan izlanadi, qolgan hamma narsa (funksiyalar, turlar, modullar) esa **chaqiruv** joyidan. Natijada makros ichida e'lon qilingan `let speed = 60.0;` chaqiruvchi koddan ko'rinmaydi va aksincha: chaqiruvchining `speed` o'zgaruvchisini makros tasodifan almashtirib yubormaydi. Bu C preprocessor'dagi nom to'qnashuvlarini yo'q qiladi. Lekin xatoga ham olib keladi, agar makrosdan lokal nomni "chiqarib berishni" kutsangiz. Bu kod kompilyatsiya bo'lmaydi:

```rust
macro_rules! with_default_speed {
    ($body:expr) => {{
        let speed = 60.0;
        $body
    }};
}

fn main() {
    let doubled = with_default_speed!(speed * 2.0);
    println!("{doubled}");
}
```

```text
error[E0425]: cannot find value `speed` in this scope
 --> src/main.rs:9:39
  |
1 | macro_rules! with_default_speed {
...
9 |     let doubled = with_default_speed!(speed * 2.0);
  |                                       ^^^^^ not found in this scope
  |
help: an identifier with the same name is defined here, but is not accessible due to macro hygiene
 --> src/main.rs:3:13
  |
3 |         let speed = 60.0;
  |             ^^^^^
...
9 |     let doubled = with_default_speed!(speed * 2.0);
  |                   -------------------------------- in this macro invocation

error: aborting due to 1 previous error

For more information about this error, try `rustc --explain E0425`.
```

Kompilyator hatto yechimga ishora qiladi: "an identifier with the same name is defined here, but is not accessible due to macro hygiene". To'g'ri yo'l: nomni chaqiruvchi beradi, makros uni `$speed:ident` sifatida qabul qiladi va e'lon qiladi:

```rust run
macro_rules! with_default_speed {
    ($speed:ident, $body:expr) => {{
        let $speed = 60.0;
        $body
    }};
}

fn main() {
    let doubled = with_default_speed!(speed, speed * 2.0);
    println!("{doubled}");
}
```

```text
120
```

Hygiene faqat lokal o'zgaruvchilar va label'larga tegishli. Makros `fn`, `struct` yoki `const` e'lon qilsa, ular oddiy ko'rinadi (nomi makros ichida yozilgan bo'lsa ham chaqiruvchi ularni ishlata oladi). Shuning uchun `define_status!` (quyida) yaratgan enum va uning metodlarini chaqiruvchi kod erkin ishlata oladi.

## Chuqurroq

### Follow-set: tokenlardan keyin nima kelishi mumkin

Makrosda fragment'dan keyin qaysi token kelishi mumkinligi cheklangan. Sabab: Rust'ning kelajakdagi sintaksisi o'zgarganda, hozirgi makroslar buzilmasligi kerak. Reference'dagi qoidalar: `expr` va `stmt` dan keyin faqat `=>`, `,` yoki `;`; `pat_param` dan keyin `=>`, `,`, `=`, `|`, `if`, `in`; `path` va `ty` dan keyin `=>`, `,`, `=`, `|`, `;`, `:`, `>`, `>>`, `[`, `{`, `as`, `where` yoki `block` fragment'i; `vis` ning o'z qoidalari bor. Qolgan specifier'larda (masalan `ident`, `tt`, `block`, `item`) cheklov yo'q. Cheklov buzilsa kompilyator matcher'ni ta'rif paytida rad qiladi, chaqiruv bo'lmasa ham. Bu kod kompilyatsiya bo'lmaydi:

```rust
macro_rules! typed_sensor {
    ($value:expr $unit:ty) => {
        ($value, stringify!($unit))
    };
}

fn main() {
    let r = typed_sensor!(1.5 f64);
    println!("{r:?}");
}
```

```text
error: `$value:expr` is followed by `$unit:ty`, which is not allowed for `expr` fragments
 --> src/main.rs:2:18
  |
2 |     ($value:expr $unit:ty) => {
  |                  ^^^^^^^^ not allowed after `expr` fragments
  |
  = note: allowed there are: `=>`, `,` or `;`

error: aborting due to 1 previous error
```

Xato xabari aniq: ruxsat etilgan belgilar `=>`, `,` yoki `;`. Yechim: sintaksisga ajratuvchi qo'shing (`$value:expr, $unit:ty`) yoki `$value:tt` kabi cheklovsiz specifier ishlating.

### "no rules expected" xatosi

Eng ko'p uchraydigan xato: chaqiruv hech bir qoidaga mos kelmaydi. Kompilyator birinchi qoidaning qaysi joyida to'xtaganini ko'rsatadi:

```rust
macro_rules! unit_seconds {
    (h) => {
        3600
    };
    (m) => {
        60
    };
}

fn main() {
    println!("{}", unit_seconds!(d));
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error: no rules expected `d`
  --> src/main.rs:11:34
   |
 1 | macro_rules! unit_seconds {
   | ------------------------- when calling this macro
...
11 |     println!("{}", unit_seconds!(d));
   |                                  ^ no rules expected this token in macro call
   |
note: while trying to match `h`
  --> src/main.rs:2:6
   |
 2 |     (h) => {
   |      ^

error: aborting due to 1 previous error
```

E'tibor bering: `note: while trying to match `h`` bitta qoidani ko'rsatadi (bu yerda birinchisini), ikkinchi qoida ham mos kelmagan bo'lsa-da. Qoidalar ko'p bo'lganda bu xabar to'liq rasmni bermaydi, shuning uchun foydalanuvchi uchun qulay makroslarda oxirgi umumiy qoidaga `compile_error!("...")` qo'yib, aniqroq xabar beriladi.

### Rekursiya va tt-muncher

Makros o'zini (yoki boshqa makrosni) transcriber ichida chaqira oladi. Bu rekursiya `max_of!` makrosida ko'rinadi: bitta argument bo'lsa o'zini qaytaradi, aks holda birinchisini qolganlarning eng kattasi bilan solishtiradi. Murakkabroq usul **tt-muncher**: makros kirishni `tt` (token) bo'yicha bitta-bitta "yeydi" va qayta chaqiradi. tlborm'da bu qolip batafsil yoritilgan. Quyidagi misolda `seconds!(2 h 30 m 15 s)` har qadamda "son + birlik" juftligini yeydi va natijani `@acc` (accumulator) ichki qoidasida to'playdi. `@acc` kabi `@` bilan boshlangan qoidalar **internal rules** deyiladi: foydalanuvchi ularni chaqirmaydi, ular makrosning ichki holatini bildiradi.

Rekursiya ikki xil cheklovga ega. Birinchisi, kompilyator **recursion limit** qo'ygan: default 128 daraja va `#![recursion_limit = "256"]` bilan crate darajasida oshiriladi. Ikkinchisi, har chaqiruv kompilyatorni sekinlashtiradi; tlborm default chegara "sanity check" ekanini va uni oshirishga to'g'ri kelsa muammo bor ekanini aytadi. Rekursiya to'xtamay qolsa, xato shunday ko'rinadi. Quyida `m` (minut) uchun qoida yozilmagan va shu sabab oxirgi "hamma narsani yutadigan" qoida `@acc` ni qaytadan o'ziga uzatib, cheksiz aylanadi:

```rust
macro_rules! seconds {
    (@acc $total:expr;) => { $total };
    (@acc $total:expr; $n:literal h $($rest:tt)*) => {
        seconds!(@acc $total + $n * 3600; $($rest)*)
    };
    ($($tokens:tt)*) => { seconds!(@acc 0u64; $($tokens)*) };
}

fn main() {
    println!("{}", seconds!(2 h 30 m));
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error: recursion limit reached while expanding `seconds!`
  --> src/main.rs:6:27
   |
 1 | macro_rules! seconds {
...
 6 |     ($($tokens:tt)*) => { seconds!(@acc 0u64; $($tokens)*) };
   |                           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
...
10 |     println!("{}", seconds!(2 h 30 m));
   |                    ------------------ in this macro invocation
   |
   = help: consider increasing the recursion limit by adding a `#![recursion_limit = "256"]` attribute to your crate (`main`)

error: aborting due to 1 previous error
```

Xabar "recursion limit reached" deydi, aslida sabab boshqa: `30 m` birinchi ikki `@acc` qoidasiga mos kelmaydi, shuning uchun oxirgi qoida `@acc ...` ni oddiy `tt` ro'yxati deb qabul qilib, yana `@acc 0u64; @acc ...` deb chaqiradi va shunday davom etadi. Quyidagi Misol bo'limidagi to'liq `seconds!` da `m` va `s` qoidalari bor, ichki qoidalar esa umumiy qoidadan oldin turadi. Qoida shunday: ichki (`@`) qoidalarni har doim tashqi umumiy qoidadan oldin yozing.

### Edition 2024: `expr` o'zgardi

2024 edition'ga o'tishda `expr` fragment'i kengaydi: u endi `const { ... }` blokini va `_` ifodasini ham yuqori darajada qabul qiladi (Reference). Oldin bular faqat ifoda ichida bo'lishi mumkin edi. Eski xulq kerak bo'lsa `expr_2021` ishlatiladi. Amalda bu qoidalar tartibiga ta'sir qiladi. Quyidagi makros ikkita qoidaga ega, birinchisi `$e:expr`, ikkinchisi `const $e:expr`:

```rust run
macro_rules! example {
    ($e:expr) => {
        println!("birinchi qoida");
    };
    (const $e:expr) => {
        println!("ikkinchi qoida");
    };
}

fn main() {
    example!(const { 1 + 1 });
}
```

```text
birinchi qoida
```

Bu natija edition 2024 da. Xuddi shu kod `--edition 2021` bilan kompilyatsiya qilinsa, chiqish `ikkinchi qoida` bo'ladi: 2021 da `const { 1 + 1 }` ifoda emas, shuning uchun birinchi qoida mos kelmaydi. Kutubxona yozayotgan bo'lsangiz va foydalanuvchilar eski edition'da ishlatsa, bunday farq chalg'itishi mumkin; shuning uchun yangi makroslarni `expr` bilan yozing va eski xulqni saqlash zarur bo'lsagina `expr_2021` ishlating. `pat` uchun ham edition farqi bor (2021 dan boshlab yuqori darajadagi `|` ni qabul qiladi), shuning uchun `|` ajratuvchisi kerak bo'lsa `pat_param` ishlating.

### Makros nima qilganini ko'rish

Makros kengaytmasini ko'rish debug'ning asosiy usuli. Nightly kompilyatorda `rustc -Zunpretty=expanded fayl.rs` (yoki `cargo rustc -- -Zunpretty=expanded`; ko'pchilik `cargo expand` dan ham foydalanadi) kengaytirilgan kodni chiqaradi. `sensor_map!` chaqirig'i quyidagiga aylanadi (`fn main` qismi; haqiqiy nightly 1.102 chiqishidan):

```text
fn main() {
    let limits =
        {
            let mut map = std::collections::BTreeMap::new();
            map.insert("fuel_min", 12.5);
            map.insert("speed_max", 110.0);
            map
        };
    { ::std::io::_print(format_args!("{0:?}\n", limits)); };
}
```

`println!` ham makros ekanini ko'rasiz: u `format_args!` va `_print` ga kengayadi. Boshqa vositalar: `trace_macros!(true)` (nightly, har chaqiruv va kengayishni chop etadi), `compile_error!("...")` (foydalanuvchiga aniq xato berish uchun) va `stringify!` (token'larni matnga aylantiradi). Barcha qo'shimcha vositalar tlborm'ning "Debugging" bo'limida.

## Misol: datchik konfiguratsiyasi uchun makroslar

Quyidagi dastur darsdagi g'oyalarni birlashtiradi: `sensor_map!` (takrorlanish va `$(,)?`), `define_status!` (enum, `impl` va `Display` ni bitta ta'rifdan hosil qiladi; `$vis:vis`, `$meta:meta`, `$name:ident`, `$text:literal`), `seconds!` (tt-muncher, ichki qoidalar) va `max_of!` (rekursiya).

```rust run
use std::collections::BTreeMap;
use std::fmt;

/// `"kalit" => qiymat` juftliklaridan BTreeMap yasaydi.
macro_rules! sensor_map {
    ($($key:expr => $value:expr),* $(,)?) => {{
        let mut map = BTreeMap::new();
        $( map.insert($key, $value); )*
        map
    }};
}

/// Enum, uning matnli nomlari, ro'yxati va Display'ini bitta ta'rifdan generatsiya qiladi.
macro_rules! define_status {
    (
        $(#[$meta:meta])*
        $vis:vis enum $name:ident {
            $($variant:ident => $text:literal),+ $(,)?
        }
    ) => {
        $(#[$meta])*
        $vis enum $name {
            $($variant),+
        }

        impl $name {
            pub const ALL: &'static [$name] = &[$($name::$variant),+];

            pub fn as_str(&self) -> &'static str {
                match self {
                    $($name::$variant => $text),+
                }
            }

            pub fn parse(text: &str) -> Option<$name> {
                match text {
                    $($text => Some($name::$variant),)+
                    _ => None,
                }
            }
        }

        impl fmt::Display for $name {
            fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
                f.write_str(self.as_str())
            }
        }
    };
}

define_status! {
    /// Datchik holati.
    #[derive(Debug, Clone, Copy, PartialEq)]
    pub enum SensorStatus {
        Online => "online",
        Stale => "stale",
        Offline => "offline",
    }
}

/// `seconds!(2 h 30 m 15 s)` - tt-muncher: har qadamda bitta "son birlik" juftligini yeydi.
macro_rules! seconds {
    (@acc $total:expr;) => { $total };
    (@acc $total:expr; $n:literal h $($rest:tt)*) => {
        seconds!(@acc $total + $n * 3600; $($rest)*)
    };
    (@acc $total:expr; $n:literal m $($rest:tt)*) => {
        seconds!(@acc $total + $n * 60; $($rest)*)
    };
    (@acc $total:expr; $n:literal s $($rest:tt)*) => {
        seconds!(@acc $total + $n; $($rest)*)
    };
    ($($tokens:tt)*) => { seconds!(@acc 0u64; $($tokens)*) };
}

/// Cheksiz ko'p argumentning eng kattasi: rekursiya.
macro_rules! max_of {
    ($x:expr) => { $x };
    ($x:expr, $($rest:expr),+) => {{
        let first = $x;
        let rest = max_of!($($rest),+);
        if first > rest { first } else { rest }
    }};
}

fn main() {
    let limits = sensor_map! {
        "fuel_min" => 12.5,
        "speed_max" => 110.0,
        "temp_max" => 95.0,
    };
    println!("{limits:?}");

    for status in SensorStatus::ALL {
        println!("{status:?} -> {status}");
    }
    println!(
        "{:?} {:?}",
        SensorStatus::parse("stale"),
        SensorStatus::parse("x")
    );

    println!("{} soniya", seconds!(2 h 30 m 15 s));
    println!("eng katta = {}", max_of!(62.5, 71.0, 58.5, 80.0));
}
```

```text
{"fuel_min": 12.5, "speed_max": 110.0, "temp_max": 95.0}
Online -> online
Stale -> stale
Offline -> offline
Some(Stale) None
9015 soniya
eng katta = 80
```

`define_status!` ni ko'rib chiqing. `$(#[$meta:meta])*` enum ustidagi atributlarni (masalan `#[derive(Debug)]`) va doc izohlarni (ular ham atribut) o'tkazib yuboradi. `$vis:vis` ko'rinishni (`pub` yoki bo'sh) saqlaydi. `$($variant:ident => $text:literal),+ $(,)?` variantlar ro'yxatini oladi, transcriber esa uni uch joyda ishlatadi: enum'ning o'zida, `as_str` va `parse` ichidagi `match`'da, va `ALL` konstantasida. Bitta ro'yxatni to'rt marta qo'lda yozish o'rniga makros kod nusxasini kafolatli bir xil qiladi: yangi holat qo'shsangiz, enum, `as_str`, `parse`, `ALL` va `Display` hammasi bir vaqtda yangilanadi.

`seconds!` qanday ishlaydi: `seconds!(2 h 30 m 15 s)` avval oxirgi qoida orqali `seconds!(@acc 0u64; 2 h 30 m 15 s)` ga aylanadi, so'ng har qadamda bitta juftlik yeyiladi: `0 + 2 * 3600`, `+ 30 * 60`, `+ 15`, oxirida `@acc $total:expr;` qoidasi yig'indini qaytaradi. Natija 9015 (2 soat, 30 minut, 15 soniya), kompilyatsiya vaqtida emas, ish vaqtida hisoblanadi (ifoda `0 + 2 * 3600 + 30 * 60 + 15`; optimizator uni konstantaga aylantirishi mumkin).

Muhim nuqta: `max_of!(62.5, 71.0, 58.5, 80.0)` natijasi `80` deb chop etildi, `80.0` emas. Bu makros xatosi emas: `println!("{}", 80.0_f64)` aynan `80` deb chiqaradi, `{:?}` esa `80.0` beradi.

## Qachon qo'llamaslik kerak

- **Funksiya yoki generic yetarli bo'lsa.** Makroslar o'qishni, xato xabarlarini va IDE yordamini yomonlashtiradi. Agar kod qiymatlar ustida ishlasa, funksiya yoki generic yozing. Makros faqat funksiya qila olmaydigan ishda kerak: o'zgaruvchan argumentlar, yangi item (enum, `impl`) yaratish, sintaksisni moslashtirish.
- **Murakkab kirishni parse qilish uchun.** `macro_rules!` da murakkab grammatika tezda o'qib bo'lmaydigan tt-muncher'ga aylanadi, xato xabarlari esa foydasiz bo'lib qoladi. Shunda procedural makros (73-dars) yoki oddiy builder/funksiya API ko'proq mos.
- **Rekursiya chuqur bo'lsa.** Uzun ro'yxatlar uchun rekursiya recursion limit'ga urilishi va kompilyatsiyani sekinlashtirishi mumkin. Takrorlanish (`$(...)*`) rekursiyadan arzon; imkon bo'lsa uni tanlang.
- **Nomlarni "yaratish" kerak bo'lsa.** `macro_rules!` yangi identifikator yasay olmaydi (`sensor_` + `fuel` kabi); barqaror usul yo'q. Bunday ehtiyoj uchun nomlarni chaqiruvchi bersin yoki procedural makros ishlating.
- **Kutubxona API'sida makroslarni haddan ortiq ishlatish.** Makros ommaviy API'ga aylansa, uning tashqi ko'rinishi (qoidalar, `$crate`, edition farqlari) doimiy shartnomaga aylanadi va keyingi o'zgartirish qiyin bo'ladi.

## Boshqa tillar bilan: C preprocessor, Go va TypeScript

C va C++ preprocessor'i matn almashtiradi: `#define SQ(x) x*x` chaqiruvi `SQ(1 + 2)` ni `1 + 2*1 + 2` ga aylantiradi, shuning uchun C'da hamma joyga qavs qo'yish odat. Rust makrosi parse qilingan sintaksis bilan ishlaydi: `$x:expr` bir butun qoladi, lokal o'zgaruvchilar esa hygiene bilan himoyalangan, shuning uchun nom to'qnashuvi bo'lmaydi. Go'da makros umuman yo'q: takrorlanuvchi kod uchun generic yoki `go generate` bilan alohida generatsiya qilingan fayl (kod tashqi vosita bilan yoziladi va repoga qo'shiladi) ishlatiladi; Rust'da kengayish kompilyator ichida, avtomatik va har build'da. TypeScript'da ham makros yo'q: o'xshash ehtiyoj uchun decorator'lar, kod generatorlari (Babel/SWC plugin'lari yoki `ts-morph`) va tip darajasidagi hiyla-nayranglar ishlatiladi. Rust'da esa bu til ichiga qurilgan va tur tekshiruvidan oldin ishlaydi.

## Xulosa

- Makros kompilyatsiya vaqtida token'larni qoidalar bo'yicha kodga aylantiradi. `macro_rules! nom { (matcher) => { transcriber }; ... }`. Funksiya qila olmaydigan ishda ishlating: o'zgaruvchan argumentlar, yangi item'lar.
- Fragment specifier'lar sintaksis turini belgilaydi: `expr`, `ident`, `ty`, `literal`, `tt` va boshqalar. `expr` bir butun ifoda sifatida saqlanadi (`square!(1 + 2)` = 9).
- Takrorlanish `$(...) ajratuvchi * | + | ?`. Ro'yxatlarda `$(,)?` bilan oxirgi vergulga ruxsat bering.
- Qoidalar yuqoridan pastga tekshiriladi. Fragment parseri boshlangach orqaga qaytmaydi: tor qoidalarni oldin, `expr` va `tt` kabi umumiy qoidalarni oxirida yozing.
- Makros ta'rifdan keyin ko'rinadi (textual scope). Modullar orasida `#[macro_export]` va `$crate` ishlating. Hygiene tufayli lokal nomlarni chaqiruvchi `$name:ident` sifatida bersin.
- Follow-set qoidasi: `expr` dan keyin faqat `=>`, `,`, `;`. Edition 2024 da `expr` `const { }` va `_` ni ham qabul qiladi (`expr_2021` eski xulq uchun).
- Rekursiya (tt-muncher, `@acc` ichki qoidalar) `recursion_limit` (128) bilan cheklangan; ichki qoidalar umumiy qoidadan oldin turishi kerak. Kengaytmani `-Zunpretty=expanded` (nightly) bilan tekshiring.
- Oddiy kod uchun funksiya yoki generic, murakkab sintaksis uchun procedural makros (73-dars).
