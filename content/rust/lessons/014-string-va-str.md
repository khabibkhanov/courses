---
n: 14
slug: string-va-str
title: "String va &str: UTF-8, egalik va slice'lar"
summary: "Matn Rust'da ikki tipda: egalik qiladigan String va qarz oladigan &str. UTF-8 tufayli len() bayt sonini beradi, s[0] kompilyatsiya bo'lmaydi (E0277), noto'g'ri chegarada slice panic qiladi; String'ga reference olib turib uni o'zgartirish E0502, a + &b esa a'ni ko'chiradi."
duration: 45
sources:
  - id: rust-book
    note: "Ch. 4.3 The Slice Type (string slice'lar, first_word misoli) va Ch. 8.2 Storing UTF-8 Encoded Text with Strings (String, indekslash, bytes/scalar/grapheme)"
  - id: rust-std
    note: "std::string::String (UTF-8, pointer/length/capacity, Deref<Target=str>) va primitive str hujjatlari: len, chars, char_indices, get, split_once, is_char_boundary"
  - id: rust-ref
    note: "Types > Textual types: str va char; char - Unicode scalar value"
quiz:
  - q: |
      64-bit platformada nima chop etiladi?

      ```rust
      let shahar = "Тошкент";
      println!("{} {}", shahar.len(), shahar.chars().count());
      ```
    options:
      - "7 7"
      - "14 7"
      - "7 14"
      - "14 14"
    answer: 1
    explain: "`len()` UTF-8 baytlari sonini qaytaradi: kirill harflari 2 baytdan, jami 14. `chars().count()` Unicode skalar qiymatlar (char) sonini sanaydi: 7. ASCII matnda ikkalasi teng bo'ladi, shuning uchun xato ko'pincha faqat kirill yoki boshqa alifbolarda chiqadi."
  - q: "`let s = String::from(\"Toshkent\"); let c = s[0];` qanday natija beradi?"
    options:
      - "`c` 'T' belgisi (`char`) bo'ladi: indeks belgilarni sanab boradi"
      - "Run-time panic: 0-indeks char chegarasiga to'g'ri kelmaydi"
      - "`c` 84 (`u8`) bo'ladi: indeks matnning birinchi baytini qaytaradi"
      - "E0277: `str` qiymatini butun son bilan indekslashning iloji yo'q"
    answer: 3
    explain: "UTF-8 o'zgaruvchan uzunlikli kodlash: i-bayt i-belgi emas, va i-belgini topish O(n). Shu sababli Rust integer indeksni taqiqlaydi va compile vaqtida E0277 beradi. Diapazon bilan slice (`&s[0..1]`) bayt chegarasi bo'yicha ishlaydi va noto'g'ri chegarada run-time'da panic qiladi."
  - q: "`let shahar = String::from(\"Тошкент\"); let q = &shahar[0..3];` nima bo'ladi?"
    options:
      - "Run-time panic: 3-bayt `о` o'rtasida, char chegarasi emas"
      - "Kompilyatsiya xatosi: kirill matnni diapazon bilan slice qilib bo'lmaydi"
      - "`q` \"Тош\" bo'ladi: diapazon baytlarni emas, belgilarni sanaydi"
      - "`q` \"Т\" va `о` ning birinchi baytidan iborat buzuq matn bo'ladi"
    answer: 0
    explain: "`Т` 2 bayt (0..2), `о` 2..4. 0..3 `о` ni o'rtasidan kesadi. str har doim to'g'ri UTF-8 bo'lishi kerak, shuning uchun slice chegarasi char chegarasi emas bo'lsa, panic bo'ladi (`end byte index 3 is not a char boundary`). Xavfsiz variant: `get(0..3)` `None` qaytaradi."
  - q: |
      Nega bu kod kompilyatsiya bo'lmaydi?

      ```rust
      let mut yozuv = String::from("truck-12 ulandi");
      let soz = birinchi_soz(&yozuv);   // &str qaytaradi
      yozuv.clear();
      println!("{soz}");
      ```
    options:
      - "`clear()` metodi `String`da yo'q, matnni tozalash uchun `truncate` kerak"
      - "`soz` tipi `&str`, uni println! bilan chop etib bo'lmaydi: `String` kerak"
      - "`soz` `yozuv`dan qarz olgan, `clear()` esa mutable borrow talab qiladi: E0502"
      - "`birinchi_soz` `yozuv`ning egaligini olgan, `clear()` da u yaroqsiz: E0382"
    answer: 2
    explain: "`&str` slice `yozuv` buferining bir qismiga ishora qiladi. `clear()` uzunlikni nolga tushiradi: slice yaroqsiz ma'lumotga qarab qolardi. Rust buni E0502 bilan to'xtatadi: slice yashaguncha manba o'zgarmaydi. Bu 12-dars qoidasining matn bilan ko'rinishi."
  - q: "`let a = String::from(\"depo\"); let b = String::from(\"-7\"); let c = a + &b; println!(\"{a}\");` nima beradi?"
    options:
      - "\"depo\" chop etiladi: `+` chap matnni nusxalab, `c`ga \"depo-7\" yozadi"
      - "E0382: `+` chap operand `a`ni ko'chiradi, shu sabab u endi yaroqsiz"
      - "E0308: `&b` tipi `&String`, `+` esa o'ngda `String` qiymatni kutadi"
      - "Run-time panic: `a` buferida `b`ni qo'shishga capacity yetmaydi"
    answer: 1
    explain: "`String + &str` aslida `add(self, other: &str) -> String`: chap String egaligi olinadi va bufer qayta ishlatilib `c` bo'ladi. Shu sababli `a` ko'chirilgan. Matnni ko'p qismdan yig'ishda `format!(\"{a}{b}\")` (hech narsani ko'chirmaydi) yoki `push_str` qulay."
  - q: "Servisda `fn tozala(nom: ???)` parametri faqat o'qiydi. Qaysi parametr tipi chaqiruvchilar uchun eng moslashuvchan?"
    options:
      - "`String`: egalik beriladi, chaqiruvchi istalgan matnni uzata oladi"
      - "`&String`: chaqiruvchi literal va slice'larni ham uzata oladi"
      - "`&str`: literal, slice va `&String` ham uzatiladi"
      - "`&mut String`: chaqiruvchi har qanday matnni nusxasiz uzata oladi"
    answer: 2
    explain: "`&str` eng umumiy o'qish tipi: literal (`\"x\"`), `&String` (avtomatik `&str`ga aylanadi) va boshqa slice'lar uzatiladi. `&String` faqat String uchun ishlaydi, literal uchun `String::from` kerak bo'ladi. `String` parametri keraksiz egalik talab qiladi. Clippy `&String` parametrini `ptr_arg` ogohlantirishi bilan belgilaydi."
task:
  title: "Kirill nomlarni xavfsiz qisqartirish"
  prompt: |
    Avtopark monitoring platformasida qurilma nomlari ekranda 3 belgigacha qisqartirib ko'rsatiladi (`Тошкент-депо` -> `Тош`). Starter kod `&nom[..n]` bilan bayt chegarasida kesadi: ASCII nomlarda ishlaydi, kirill nomda esa panic qiladi (chunki `n` bayt soni, belgi soni emas).

    Vazifa: `qisqartir(nom: &str, n: usize) -> &str` funksiyasini yozing, u eng ko'pi bilan `n` ta **belgini** (char) qaytarsin va hech qachon panic qilmasin. Nom `n` belgidan qisqa bo'lsa, o'zini to'liq qaytarsin. Natija yangi `String` emas, `nom` dan olingan slice bo'lsin (ajratma yo'q).
  lang: rust
  starter: |
    fn qisqartir(nom: &str, n: usize) -> &str {
        &nom[..n]
    }

    fn main() {
        for nom in ["truck-12", "Тошкент-депо", "ab"] {
            println!("{nom} -> {}", qisqartir(nom, 3));
        }
    }
  solution: |
    fn qisqartir(nom: &str, n: usize) -> &str {
        match nom.char_indices().nth(n) {
            Some((i, _)) => &nom[..i],
            None => nom,
        }
    }

    fn main() {
        for nom in ["truck-12", "Тошкент-депо", "ab"] {
            println!("{nom} -> {}", qisqartir(nom, 3));
        }
        assert_eq!(qisqartir("Тошкент", 3), "Тош");
        assert_eq!(qisqartir("ab", 3), "ab");
        assert_eq!(qisqartir("", 3), "");
        assert_eq!(qisqartir("truck", 0), "");
    }
  solutionNotes: |
    - `char_indices()` har bir belgi uchun (bayt indeksi, char) juftini beradi. `.nth(n)` n-belgining bayt indeksini topadi: aynan shu indeks char chegarasi, shuning uchun `&nom[..i]` hech qachon panic qilmaydi.
    - `nth(n)` `None` qaytarsa, nom `n` belgidan qisqa (yoki teng) va to'liq qaytariladi.
    - Natija `&str`: `nom` buferining prefiksi, yangi ajratma yo'q. Qaytarilgan slice `nom`ga bog'langan (lifetime elision, 17-dars).
    - Alternativ: `nom.get(..n)` faqat bayt chegarasini tekshiradi va belgi sonini hisoblamaydi, shuning uchun bu masalaga mos emas.
  checklist:
    - "`qisqartir` belgilar (char) bo'yicha kesadi, baytlar bo'yicha emas"
    - "Kirill nomda panic yo'q: `Тошкент-депо` -> `Тош`"
    - "Qisqa nom (`ab`) to'liq qaytadi, `n = 0` bo'sh qator beradi"
    - "Funksiya `&str` qaytaradi va `String` ajratmaydi"
---

## Muammo

Matn dasturlashning eng ko'p xato uchraydigan joyi. Foydalanuvchi nomlari, qurilma identifikatorlari, shahar nomlari: "Toshkent" va "Тошкент", "o'zbek" va "ўзбек". `len()` nimani sanaydi: belgilarnimi yoki baytlarnimi? `s[0]` nima qaytaradi? Matnni kim saqlaydi va uni funksiyaga qanday uzatish kerak, nusxalab yoki qarz berib? Har tilda bu savollarga javob boshqacha, va ko'pincha xato faqat ASCII bo'lmagan matn tushganda ochiladi.

JavaScript matnni UTF-16 kod birliklari ketma-ketligi sifatida saqlaydi: `"Тошкент".length` 7, lekin ba'zi belgilar (masalan, emoji) uchun `length` ikki hisoblanadi. Go'da `string` shunchaki baytlar, `len()` baytni sanaydi, `range` esa rune'larni beradi. Python 3 `str` Unicode code point'lar ketma-ketligi. Rust boshqa yo'lni tanlaydi: matn **har doim to'g'ri UTF-8**, va uning egasi bilan qarz olingan ko'rinishi alohida tiplar. Bu dars shu ikki tipni, ularning orasidagi ownership aloqalarini va UTF-8 bilan bog'liq haqiqiy xatolarni ko'rsatadi.

## Asosiy g'oya

### Ikki tip: String va &str

- `String` - **egalik qiladigan**, o'sadigan matn. 9-darsdagidek: stack'da (pointer, len, capacity), heap'da UTF-8 baytlar. std hujjatiga ko'ra `String` ichida shu uchta komponent bor.
- `&str` (string slice) - **qarz olingan** ko'rinish: matnning bir qismiga pointer va uzunlik (16 bayt, fat pointer). U baytlarga egalik qilmaydi.

Matn literal'i (`"Toshkent"`) tipi `&'static str`: baytlar dastur binary'sida yashaydi (18-darsda `'static`). `String` esa `&str` dan `String::from(..)`, `.to_string()`, `.to_owned()` yoki `format!` bilan hosil qilinadi: bu heap'ga yangi bufer ajratadi va baytlarni nusxalaydi.

```mermaid
flowchart LR
    subgraph Stack
        S["shahar: String<br/>ptr, len = 14, cap = 14"]
        R1["qism: &str<br/>ptr, len = 6"]
        R2["butun: &str<br/>ptr, len = 14"]
    end
    subgraph Heap["Heap bufer (UTF-8, 14 bayt)"]
        B["Т о ш к е н т"]
    end
    S --> B
    R1 -- "0..6 (3 belgi)" --> B
    R2 --> B
```

Slice `String`ning ichiga ishora qiladi: nusxa yo'q, ajratma yo'q. Shuning uchun slice yashaguncha `String` o'zgarmasligi kerak (12-dars). Qoida endi matn uchun ham amal qiladi.

### Deref coercion: &String dan &str ga

`String` `Deref<Target = str>` implement qiladi. Funksiya `&str` kutayotgan joyda `&String` bersangiz, compiler uni avtomatik `&str`ga aylantiradi (deref coercion). Shu sababli o'qiydigan funksiyalarda parametr `&str` bo'ladi:

```rust run
fn belgilar_soni(nom: &str) -> usize {
    nom.chars().count()
}

fn main() {
    let literal = "o'zbek";
    let string = String::from("Тошкент");

    println!("{}", belgilar_soni(literal));
    println!("{}", belgilar_soni(&string));
    println!("{}", belgilar_soni(&string[0..4]));
}
```

```text
6
7
2
```

Bitta funksiya literal'ni, `&String`ni va slice'ni qabul qildi. Agar parametr `&String` bo'lsa, literal uzatib bo'lmasdi.

### UTF-8: len bayt, char belgi

`str` ichida baytlar UTF-8 kodlashda. ASCII belgi 1 bayt, kirill harfi 2 bayt, boshqa yozuv tizimlari 3-4 bayt. `char` esa Unicode skalar qiymat (4 bayt). Shu bois:

```rust run
fn main() {
    for matn in ["Toshkent", "o'zbek", "Тошкент"] {
        println!(
            "{matn}: len = {}, chars = {}",
            matn.len(),
            matn.chars().count()
        );
    }

    for (i, c) in "Тош".char_indices() {
        println!("bayt {i}: {c}");
    }
}
```

```text
Toshkent: len = 8, chars = 8
o'zbek: len = 6, chars = 6
Тошкент: len = 14, chars = 7
bayt 0: Т
bayt 2: о
bayt 4: ш
```

`len()` baytni beradi, belgi sonini emas. `char_indices()` har belgining boshlanish bayt indeksini ham beradi: kirill harflari 0, 2, 4. Bu qiymatlar slice chegaralari sifatida ishlatiladi.

Eslatma: `char` ham "foydalanuvchi ko'radigan belgi" bilan bir narsa emas. Ba'zi belgilar bir nechta char'dan iborat (harf va diakritik, ba'zi emoji). Bunday grapheme cluster'lar uchun standart kutubxonada vosita yo'q (Book buni murakkab deb, bunday funksiya crates.io'dagi crate'larda mavjudligini aytadi). Bu darsda char'larga qadar ishlaymiz.

## Chuqurroq: indekslash, slice va ownership xatolari

### String'ni yig'ish va UTF-8 kafolati

`String` o'sadigan bufer, shuning uchun uni to'ldirish mumkin: `push` bitta `char`, `push_str` va `+=` esa `&str` qo'shadi. Bufer yetmasa, `String` 9-darsda ko'rgan yo'l bilan yangi kattaroq bufer ajratadi. Matn baytlarini `as_bytes()` bilan `&[u8]` sifatida ko'rish mumkin. Teskari yo'nalishda, baytlardan `String` yasash tekshiruvli: `String::from_utf8` `Result` qaytaradi va yaroqsiz UTF-8 uchun xato beradi.

```rust run
fn main() {
    let mut xabar = String::new();
    xabar.push_str("qurilma=");
    xabar.push('7');
    xabar += ";holat=";
    xabar += "faol";
    println!("{xabar}");

    let baytlar = xabar.as_bytes();
    println!("{} bayt, birinchi bayt = {}", baytlar.len(), baytlar[0]);

    let yaroqli = String::from_utf8(vec![0xD0, 0xA2, 0xD0, 0xBE]);
    println!("{yaroqli:?}");
    let yaroqsiz = String::from_utf8(vec![0xD0, 0xA2, 0xD0]);
    println!("yaroqsiz xato berdimi: {}", yaroqsiz.is_err());
}
```

```text
qurilma=7;holat=faol
20 bayt, birinchi bayt = 113
Ok("То")
yaroqsiz xato berdimi: true
```

`0xD0 0xA2 0xD0 0xBE` ketma-ketligi "То" ning UTF-8 kodlanishi (har harf 2 bayt). Oxirgi ketma-ketlik uchinchi baytda to'xtaydi, ya'ni `о` harfining yarmi: `String` bunday qiymatni qabul qilmaydi. Shu tekshiruv tufayli `str` va `String` ustidagi har bir operatsiya (`chars`, `char_indices`, slice) bayt ketma-ketligi to'g'ri UTF-8 deb hisoblab ishlaydi va ichkarida qayta tekshirmaydi. Panic'ning sababi ham shu: noto'g'ri chegarada kesilgan `str` yaratilganda kafolat buzilardi, shuning uchun slice operatsiyasi o'zi to'xtaydi. Hujjatda `String` ni yaratish uchun yana qulay yo'llar bor: `String::from` va `to_string` literal'dan, `format!` bir nechta qismdan yig'ish uchun, `into()` esa kontekstga qarab (27-dars).


### s[0] nega taqiqlangan

```rust
fn main() {
    let shahar = String::from("Toshkent");
    let birinchi = shahar[0];
    println!("{birinchi}");
}
```

```text
error[E0277]: the type `str` cannot be indexed by `{integer}`
   --> src/main.rs:3:27
    |
  3 |     let birinchi = shahar[0];
    |                           ^ string indices are ranges of `usize`
    |
    = help: the trait `SliceIndex<str>` is not implemented for `{integer}`
    = note: you can use `.chars().nth()` or `.bytes().nth()`
            for more information, see chapter 8 in The Book: <https://doc.rust-lang.org/book/ch08-02-strings.html#indexing-into-strings>
...
```

Bu kod kompilyatsiya bo'lmaydi (xabar std manbasiga havolalar bilan davom etadi, biz uni qisqartirdik). Asosiy qator: `the type `str` cannot be indexed by `{integer}``. `note` esa yo'lni ko'rsatadi: `.chars().nth()` yoki `.bytes().nth()`. Sabab: UTF-8 da i-bayt i-belgi bo'lmaydi, i-belgini topish esa matn bo'ylab yurishni (O(n)) talab qiladi. Rust "ko'rinishi arzon, aslida qimmat" operatsiyani `[]` ichiga yashirmaydi.

### Diapazon bilan slice va panic

Diapazon (`&s[a..b]`) ruxsat etilgan, lekin a va b **bayt** indekslari va ular char chegarasida bo'lishi shart. Chegara noto'g'ri bo'lsa, kod kompilyatsiya bo'ladi, lekin run-time'da panic qiladi:

```rust
fn main() {
    let shahar = String::from("Тошкент");
    let bo_lak = &shahar[0..3];
    println!("{bo_lak}");
}
```

```text
thread 'main' (15081) panicked at src/main.rs:3:25:
end byte index 3 is not a char boundary; it is inside 'о' (bytes 2..4 of string)
```

Compiler buni oldindan bilolmaydi (indekslar o'zgaruvchi bo'lishi mumkin), shuning uchun bu run-time xato. Xabarda `inside 'о' (bytes 2..4 of string)`: 3-bayt `о` ning o'rtasi. Kodingiz noma'lum foydalanuvchi matnini kesayotgan bo'lsa, panic servisni yiqitadi: bu real zaiflik (DoS) turi. Xavfsiz yo'llar:

- `s.get(a..b)` - `Option<&str>` qaytaradi, noto'g'ri chegarada `None`;
- `s.is_char_boundary(i)` - i char chegarasimi;
- `char_indices()` - to'g'ri chegaralarni o'zi beradi (vazifadagi yechim).

`"Тошкент".get(0..3)` `None`, `get(0..2)` esa `Some("Т")` qaytaradi (bu qiymatlarni mashq sifatida o'zingiz tekshiring).

### Slice manbani qulflaydi: E0502

12-darsdagi qoida matnda ham ishlaydi. Book'dagi klassik "birinchi so'z" misoli bilan:

```rust
fn birinchi_soz(s: &String) -> &str {
    match s.find(' ') {
        Some(i) => &s[..i],
        None => &s[..],
    }
}

fn main() {
    let mut yozuv = String::from("truck-12 ulandi");
    let soz = birinchi_soz(&yozuv);
    yozuv.clear();
    println!("{soz}");
}
```

```text
error[E0502]: cannot borrow `yozuv` as mutable because it is also borrowed as immutable
  --> src/main.rs:11:5
   |
10 |     let soz = birinchi_soz(&yozuv);
   |                            ------ immutable borrow occurs here
11 |     yozuv.clear();
   |     ^^^^^^^^^^^^^ mutable borrow occurs here
12 |     println!("{soz}");
   |                --- immutable borrow later used here
```

Bu kod kompilyatsiya bo'lmaydi. `soz` `yozuv` ichiga ishora qiladi (immutable borrow), `clear()` esa `&mut` talab qiladi, va `soz` keyingi qatorda hali ishlatilmoqda: E0502, uchta yorliq o'sha tanish shaklda. Agar `birinchi_soz` natijani `String`ga nusxalab qaytarsa, muammo yo'q bo'lardi, lekin ajratma bilan. Slice'ning afzalligi shu: nusxasiz, lekin manbaga bog'liq. (Bu funksiyada qaytariladigan `&str` va parametr `&String` bog'lanishi lifetime elision orqali, 17-darsda.)

### + operatori egalikni oladi

```rust
fn main() {
    let a = String::from("depo");
    let b = String::from("-7");
    let c = a + &b;
    println!("{c} {a}");
}
```

```text
error[E0382]: borrow of moved value: `a`
 --> src/main.rs:5:20
  |
2 |     let a = String::from("depo");
  |         - move occurs because `a` has type `String`, which does not implement the `Copy` trait
3 |     let b = String::from("-7");
4 |     let c = a + &b;
  |             - value moved here
5 |     println!("{c} {a}");
  |                    ^ value borrowed here after move
  |
help: consider cloning the value if the performance cost is acceptable
  |
4 |     let c = a.clone() + &b;
  |              ++++++++
```

Bu kod kompilyatsiya bo'lmaydi: E0382. Operator `+` `String` uchun `add(self, other: &str) -> String` shaklida: chap operand qiymat bilan olinadi (ko'chiriladi) va uning buferi natija uchun qayta ishlatiladi. O'ng tomon esa `&str` (`&b` - `&String`, deref coercion bilan). Bu samarali (qo'shimcha ajratma ko'pincha kerak emas), lekin chap o'zgaruvchi yaroqsiz bo'ladi. Ko'p qismdan matn yig'ishda `format!("{a}{b}")` (hech narsani ko'chirmaydi) yoki `a.push_str(&b)` (a'ni o'zgartiradi) qulayroq.

### &str ni String kutgan joyga berish

```rust
fn yuklash(nom: String) -> usize {
    nom.len()
}

fn main() {
    let s: &str = "datchik";
    println!("{}", yuklash(s));
}
```

```text
error[E0308]: mismatched types
 --> src/main.rs:7:28
  |
7 |     println!("{}", yuklash(s));
  |                    ------- ^ expected `String`, found `&str`
  |                    |
  |                    arguments to this function are incorrect
  |
note: function defined here
 --> src/main.rs:1:4
  |
1 | fn yuklash(nom: String) -> usize {
  |    ^^^^^^^ -----------
help: try using a conversion method
  |
7 |     println!("{}", yuklash(s.to_string()));
  |                             ++++++++++++
```

E0308 va aniq `help`: `s.to_string()`. Funksiya `String` (egalik) so'rayapti, siz esa `&str` (qarz) berdingiz: compiler avtomatik nusxalamaydi, chunki nusxa heap ajratmasi. Funksiya matnni faqat o'qisa, parametrni `&str` qiling, saqlasa `String` qoldiring va chaqiruvchi `.to_string()`ni ongli yozsin (20-darsda API dizayni).

## Misol: telemetriya qatorini bo'laklash

Qurilmadan `"truck-12;41.31;69.24"` ko'rinishida qator keladi. Quyidagi funksiya uni nusxalamasdan, slice'larga bo'ladi:

```rust run
fn ajrat(qator: &str) -> Option<(&str, &str, &str)> {
    let (nom, qolgani) = qator.split_once(';')?;
    let (lat, lon) = qolgani.split_once(';')?;
    Some((nom, lat, lon))
}

fn main() {
    let qator = String::from("truck-12;41.31;69.24");

    match ajrat(&qator) {
        Some((nom, lat, lon)) => {
            let lat: f64 = lat.parse().unwrap_or(0.0);
            let lon: f64 = lon.parse().unwrap_or(0.0);
            println!("{nom} @ {lat:.2}, {lon:.2}");
        }
        None => println!("noto'g'ri qator"),
    }

    println!("{:?}", ajrat("buzilgan-qator"));
}
```

```text
truck-12 @ 41.31, 69.24
None
```

`split_once(';')` `Option<(&str, &str)>` qaytaradi (`Option` 22-darsda; `?` operatori 32-darsda, bu yerda "None bo'lsa funksiyadan None qaytar" deb o'qing). Qaytarilgan uchta `&str` `qator` buferining ichki bo'laklari: yangi ajratma yo'q, shuning uchun `qator` ular ishlatilguncha o'zgarmaydi. `parse::<f64>()` esa qiymatni son qilib o'qiydi va xato bo'lishi mumkin: bu yerda soddalik uchun `unwrap_or(0.0)` (xato bilan ishlash 31-33-darslarda to'g'ri o'rganiladi). Bu kod hammasini `&str`da qiladi va faqat zarur bo'lganda ma'lumotni egalik qiluvchi `String`ga ko'chirishni kechiktiradi: aynan ownership modelining foydasi.

## Qachon qo'llamaslik kerak

Hamma joyda `&str` bilan ishlash ba'zan og'ir. Slice'lar manbaga bog'langan, shuning uchun ularni struct'da saqlash lifetime annotatsiyalarini talab qiladi (17-dars). Ma'lumot uzoq yashashi kerak bo'lsa (kesh, navbatdagi xabar, boshqa thread'ga uzatish) `String` bilan egalik qilish sodda: ajratma ongli narx.

Aksincha, matnni har funksiyada `String`ga aylantirish keraksiz ajratmalar beradi: `.to_string()` ni parametr tipini `&str` qilish bilan kamaytiring.

`.chars().count()` va `.chars().nth(n)` O(n): sikl ichida har safar chaqirilsa kvadratik vaqt chiqadi. Belgi emas, baytlar bilan ishlaydigan protokollar (HTTP sarlavhalari, ikkilik formatlar) uchun `&[u8]`/`Vec<u8>` ishlatiladi: matn tipi ularga mos emas. Fayl nomlari ham har doim UTF-8 emas (`OsString`/`Path`, kursda keyinroq).

Validatsiyada ham ehtiyot: "nom 20 belgidan oshmasin" qoidasi `len() <= 20` bilan tekshirilsa, u 20 bayt demak: kirill nomda 10 belgi. Maqsadingiz bayt (xotira/protokol limiti) yoki belgi (foydalanuvchi limiti) ekanini aniq tanlang.

## Boshqa tillar bilan: matn va indeks

- **TypeScript/Node.js:** `s[0]` va `s.length` UTF-16 kod birliklari bo'yicha ishlaydi: BMP'dan tashqari belgilar juft sifatida sanaladi, indekslash arzon va doim ishlaydi, lekin "belgi" bilan mos kelmasligi mumkin. Rust `s[0]`ni umuman taqiqlaydi.
- **Go:** `string` baytlar, `len(s)` bayt sonini beradi (Rust'ning `len()` kabi), `s[i]` bayt qaytaradi, `for range` rune'larni beradi. Go bilan eng yaqin model, lekin Go noto'g'ri UTF-8 ni ham saqlashi mumkin, Rust `str` ni har doim to'g'ri UTF-8 deb kafolatlaydi.
- **Python:** `len("Тошкент")` 7, indekslash code point bo'yicha: qulay va ishlatish oson. Rust `len()` ni bayt qilib, belgi sonini alohida `chars().count()` metodiga qo'yadi, shu sababli har safar nimani sanayotganingiz kodda ko'rinadi.
- **C:** `char*` null-bilan tugaydigan baytlar, uzunlik va kodlash dasturchida. `&str` uzunlikni o'zida saqlaydi va hech qachon null bilan tugamaydi.

## Xulosa

- `String` - egalik qiluvchi, heap'dagi o'sadigan UTF-8 matn; `&str` - matnning bir qismiga pointer va uzunlik (qarz olingan ko'rinish). Literal tipi `&'static str`.
- O'qiydigan funksiyalarda parametr `&str` bo'lsin: `&String` deref coercion bilan avtomatik `&str`ga aylanadi.
- `len()` bayt soni, `chars().count()` belgi soni; `s[0]` taqiqlangan (E0277), diapazon slice bayt indekslari bo'yicha va noto'g'ri chegarada panic qiladi (`get`, `is_char_boundary`, `char_indices` xavfsiz).
- Slice manba `String`ni qulflaydi: slice ishlatilguncha `clear`, `push_str` va shu kabilar E0502 beradi.
- `a + &b` `a`ni ko'chiradi (E0382); yig'ish uchun `format!` yoki `push_str`; `&str`ni `String` kutgan joyga `.to_string()` bilan o'zgartiring (E0308).
