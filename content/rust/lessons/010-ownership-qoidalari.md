---
n: 10
slug: ownership-qoidalari
title: "Ownership qoidalari, move va Drop"
summary: "Rust'ning markaziy qoidasi: har bir qiymatning bitta egasi bor. Assignment va funksiya chaqiruvida qiymat egasi o'zgarishi (move), E0382 xatosini o'qish, ko'chirilgan qiymatni qayta ishlatolmaslik, partial move, E0507 va Drop trait'i orqali tozalashning aniq tartibi."
duration: 45
sources:
  - id: rust-book
    note: "Ch. 4.1 What Is Ownership?: Ownership Rules, Variable Scope, Move, Ownership and Functions, Return Values and Scope"
  - id: rust-ref
    note: "Destructors bo'limi: drop scope'lar, local o'zgaruvchilar teskari tartibda, struct maydonlari e'lon tartibida, assignment chap tomonni drop qilishi"
  - id: rust-std
    note: "std::ops::Drop (Drop::drop'ni qo'lda chaqirib bo'lmaydi, E0040, drop tartibi) va std::mem::drop"
quiz:
  - q: |
      Quyidagi kod kompilyatsiya bo'ladimi?

      ```rust
      fn main() {
          let nom = String::from("depo-3");
          let nusxa = nom;
          println!("{}", nom.len());
      }
      ```
    options:
      - "Ha: `nom` va `nusxa` bitta buferga qaraydi va ikkalasi ham o'qiy oladi"
      - "Yo'q: qiymat `nusxa`ga ko'chdi (move), `nom` endi yaroqsiz (E0382)"
      - "Ha: `let nusxa = nom;` String buferini ham avtomatik nusxalaydi"
      - "Yo'q: `len()` faqat `&str` da bor, `String` uchun u mavjud emas"
    answer: 1
    explain: "String Copy emas, shuning uchun assignment qiymatning egaligini `nusxa`ga o'tkazadi. `nom` nomi qoladi, lekin ishlatib bo'lmaydi: `borrow of moved value` (E0382). Ikkala o'zgaruvchi bitta heap buferiga egalik qilsa, ikkalasi ham uni bo'shatardi (double free). Move shuni oldini oladi."
  - q: "`let a = Sessiya::yangi(\"a\"); let b = Sessiya::yangi(\"b\");` (Sessiya Drop'ni implement qiladi, drop chaqirilganda nom chop etadi). Scope tugaganda chop etish tartibi qanday?"
    options:
      - "a, keyin b: o'zgaruvchilar e'lon qilingan tartibida drop bo'ladi"
      - "Tartib kafolatlanmagan: uni kompilyator optimizatsiyaga qarab tanlaydi"
      - "Faqat b chop etiladi: a ning drop'i dastur tugashida chaqirilmaydi"
      - "b, keyin a: o'zgaruvchilar e'lon qilinishining teskari tartibida"
    answer: 3
    explain: "Reference bo'yicha scope'dagi o'zgaruvchilar e'lon tartibining teskarisida drop qilinadi: avval b, keyin a. Bu tartib kafolatlangan, shuning uchun keyin e'lon qilingan qiymat avval e'lon qilinganga tayanishi mumkin. Struct maydonlari esa aksincha, e'lon tartibida drop qilinadi."
  - q: |
      Qaysi kod xato beradi?

      ```rust
      fn qabul(yuk: String) -> usize { yuk.len() }
      ```
    options:
      - "`let y = String::from(\"x\"); qabul(y); println!(\"{y}\");`"
      - "`let y = String::from(\"x\"); let n = qabul(y); println!(\"{n}\");`"
      - "`let n = qabul(String::from(\"x\"));`"
      - "`let y = String::from(\"x\"); let y = qabul(y.clone()); println!(\"{y}\");`"
    answer: 0
    explain: "`let y = String::from(\"x\"); qabul(y); println!(\"{y}\");` kodida `y` qabul'ga uzatilib ko'chiriladi va keyin `println!` unga murojaat qiladi: E0382. `let n = qabul(y); println!(\"{n}\");` va `qabul(String::from(\"x\"))` chaqiruvlarida `y` ko'chirilgandan keyin ishlatilmaydi. `qabul(y.clone())` esa nusxa uzatadi, asl `y` yashaydi, keyin `y` nomi qayta e'lon qilinadi (shadowing)."
  - q: "`let royxat = vec![String::from(\"a\"), String::from(\"b\")]; let birinchi = royxat[0];` qanday xato beradi va nega?"
    options:
      - "Xato yo'q: indeks String elementining nusxasini `birinchi`ga qaytaradi"
      - "E0382: butun `royxat` `birinchi`ga ko'chirilib, yaroqsiz bo'lib qoladi"
      - "E0507: Vec ichidan indeks orqali String qiymatni ko'chirib olib bo'lmaydi"
      - "Run-time panic: 0-indeks Vec'ning ruxsat etilgan chegarasidan tashqarida"
    answer: 2
    explain: "`royxat[0]` ifodasi Vec ichidagi joyni bildiradi (place). String Copy emas, shuning uchun uni o'sha joydan ko'chirib olish, Vec'ni yarim yaroqsiz qoldirardi (keyin Vec o'zi drop bo'lganda 0-element ikki marta drop qilinardi). Compiler `cannot move out of index of Vec<String>` (E0507) deb to'xtatadi. Yechim: `&royxat[0]` (borrow, 12-dars) yoki `.clone()` yoki `remove(0)`."
  - q: "Quyidagi kodda `Sessiya` Drop implement qiladi. `drop` qachon chaqiriladi?\n\n```rust\nlet mut s = Sessiya::yangi(\"eski\");\ns = Sessiya::yangi(\"yangi\");\n```"
    options:
      - "Hech qachon: \"eski\" qiymat `s` ning tarixida saqlanib, drop chaqirilmaydi"
      - "\"eski\" assignment paytida, \"yangi\" esa scope tugaganda drop bo'ladi"
      - "Ikkalasi main tugaganda: avval \"eski\", keyin \"yangi\" drop qilinadi"
      - "Ikkalasi ham assignment paytida, chunki `s` qayta initsializatsiya bo'ladi"
    answer: 1
    explain: "Reference'ga ko'ra assignment chap tomondagi (hali initsializatsiya qilingan) qiymatning destruktorini ishga tushiradi. Demak \"eski\" assignment'da drop bo'ladi, `s` endi \"yangi\"ga egalik qiladi va u scope tugaganda drop qilinadi."
  - q: "`x.drop();` yozsak (x Drop implement qiladi) nima bo'ladi?"
    options:
      - "Qiymat shu joyda bo'shatiladi va shundan keyin `x`ni ishlatib bo'lmaydi"
      - "Qiymat shu joyda bo'shatiladi, lekin `x`ni yana ishlatish mumkin"
      - "Run-time'da panic: scope oxirida qiymat ikkinchi marta drop qilinadi"
      - "E0040: Drop::drop qo'lda chaqirilmaydi, o'rniga `drop(x)` ishlatiladi"
    answer: 3
    explain: "Agar `x.drop()` ruxsat etilsa, compiler scope tugaganda ikkinchi marta avtomatik drop chaqirardi (double drop). Shuning uchun metod chaqiruvi taqiqlangan (E0040). `std::mem::drop(x)` oddiy funksiya: u qiymatni o'ziga ko'chirib oladi va o'z scope'i tugaganda drop qiladi."
task:
  title: "Ko'chirilgan buyurtmani funksiyalar orasida to'g'ri uzatish"
  prompt: |
    Quyidagi starter kompilyatsiya bo'ladi, lekin `qabul_qil` buyurtma egaligini oladi va `main`dagi `buyurtma` keyin ishlatilmaydi, shuning uchun jurnalga yozish va yetkazib berish uchun buyurtmani qayta yaratish kerak bo'lmoqda (kod takrorlangan). Starter ishlaydi, lekin yomon: har bosqichda `Buyurtma` qaytadan quriladi.

    Vazifa: `Buyurtma`ni bir marta yarating va u pipeline bosqichlaridan o'tsin: `tekshir` -> `jurnalga_yoz` -> `yetkaz`. Har bosqich egalikni oladi va (oxirgisidan tashqari) uni qaytaradi, shunda `main`da buyurtmani qayta qurish shart emas. `Buyurtma` Drop'ni implement qiladi va drop faqat bir marta, `yetkaz` ichida chop etilishi kerak.
  lang: rust
  starter: |
    struct Buyurtma {
        id: u32,
        mijoz: String,
    }

    impl Drop for Buyurtma {
        fn drop(&mut self) {
            println!("drop: buyurtma #{} ({})", self.id, self.mijoz);
        }
    }

    fn yarat(id: u32, mijoz: &str) -> Buyurtma {
        Buyurtma {
            id,
            mijoz: mijoz.to_string(),
        }
    }

    fn tekshir(b: Buyurtma) {
        println!("tekshirildi: #{}", b.id);
    }

    fn jurnalga_yoz(b: Buyurtma) {
        println!("jurnalga yozildi: {}", b.mijoz);
    }

    fn yetkaz(b: Buyurtma) {
        println!("yetkazildi: #{}", b.id);
    }

    fn main() {
        tekshir(yarat(7, "Aziza"));
        jurnalga_yoz(yarat(7, "Aziza"));
        yetkaz(yarat(7, "Aziza"));
    }
  solution: |
    struct Buyurtma {
        id: u32,
        mijoz: String,
    }

    impl Drop for Buyurtma {
        fn drop(&mut self) {
            println!("drop: buyurtma #{} ({})", self.id, self.mijoz);
        }
    }

    fn yarat(id: u32, mijoz: &str) -> Buyurtma {
        Buyurtma {
            id,
            mijoz: mijoz.to_string(),
        }
    }

    fn tekshir(b: Buyurtma) -> Buyurtma {
        println!("tekshirildi: #{}", b.id);
        b
    }

    fn jurnalga_yoz(b: Buyurtma) -> Buyurtma {
        println!("jurnalga yozildi: {}", b.mijoz);
        b
    }

    fn yetkaz(b: Buyurtma) {
        println!("yetkazildi: #{}", b.id);
    }

    fn main() {
        let buyurtma = yarat(7, "Aziza");
        let buyurtma = tekshir(buyurtma);
        let buyurtma = jurnalga_yoz(buyurtma);
        yetkaz(buyurtma);
    }
  solutionNotes: |
    - `tekshir` va `jurnalga_yoz` egalikni olib, o'sha qiymatni qaytaradi (`-> Buyurtma`). Qaytarish ham move: egalik chaqiruvchiga qaytadi, drop chaqirilmaydi.
    - `let buyurtma = tekshir(buyurtma);` shadowing: eski nom ko'chirilgan va ishlatib bo'lmaydi, yangi nom qaytgan qiymatga egalik qiladi. Natijada bitta `Buyurtma` yaratiladi.
    - `yetkaz` qiymatni qaytarmaydi, shuning uchun parametr `b` uning scope'i tugaganda (funksiya oxirida) drop qilinadi: `drop:` qatori `yetkazildi:` dan keyin chiqadi va faqat bir marta.
    - Bu pattern ishlaydi, lekin og'ir. Keyingi darslarda (12-dars) reference orqali egalikni olmasdan o'qishni o'rganasiz, bu esa bunday zanjirning aksar qismini keraksiz qiladi.
  checklist:
    - "`Buyurtma` faqat bir marta yaratiladi (`yarat` bir marta chaqiriladi)"
    - "`tekshir` va `jurnalga_yoz` buyurtmani qaytaradi"
    - "`drop:` qatori aynan bir marta chop etiladi va `yetkazildi:` dan keyin keladi"
    - "Kod `E0382` xatosiz kompilyatsiya bo'ladi"
---

## Muammo

Xotirani qo'lda boshqaradigan tilda (C) bitta heap bufer uchun ikkita pointer ushlash oddiy ish. Bu pointer'lardan biri `free` qilinsa, ikkinchisi osilib qoladi, ikkalasi `free` qilinsa double free bo'ladi. GC'li tilda (JS, Go) bunday muammo yo'q, chunki xotira "hech kimga kerak bo'lmaganda" tozalanadi, lekin buning bahosi GC pauzalari va xotiradan ortiqcha foydalanish.

Rust ikkalasini ham xohlaydi: GC'siz tozalash va use-after-free, double free'siz xavfsizlik. Buni **ownership** (egalik) tizimi hal qiladi. Muammo yo'q joyda emas, aynan yangi boshlovchilar uchun noqulay joyda: Rust'da quyidagi oddiy ko'rinadigan kod kompilyatsiya bo'lmaydi, va birinchi haftada eng ko'p uchraydigan compiler xatosi shu. Bu dars shu xatoni "kodim noto'g'ri" emas, "compiler menga nimani ushlab turganini aytyapti" deb o'qishga o'rgatadi.

## Asosiy g'oya

The Rust Book uchta qoidani beradi, ularni to'liq yodlab oling:

1. Rust'dagi har bir qiymatning **egasi** (owner) bor: bitta o'zgaruvchi.
2. Bir vaqtning o'zida faqat **bitta** ega bo'ladi.
3. Ega scope'dan chiqqanda qiymat **drop** qilinadi (xotira qaytariladi).

9-darsdagi rasmni eslang: `String` stack'da 24 baytli sarlavha va heap'da bufer. Qoidalar aynan shu heap bufer uchun yozilgan: uni "kim bo'shatadi" degan savolga javob doim bitta o'zgaruvchi.

### Move: assignment egalikni o'tkazadi

Quyidagi kod kompilyatsiya bo'lmaydi:

```rust
fn main() {
    let marshrut = String::from("Toshkent-Samarqand");
    let nusxa = marshrut;
    println!("{marshrut} -> {nusxa}");
}
```

```text
error[E0382]: borrow of moved value: `marshrut`
 --> src/main.rs:4:16
  |
2 |     let marshrut = String::from("Toshkent-Samarqand");
  |         -------- move occurs because `marshrut` has type `String`, which does not implement the `Copy` trait
3 |     let nusxa = marshrut;
  |                 -------- value moved here
4 |     println!("{marshrut} -> {nusxa}");
  |                ^^^^^^^^ value borrowed here after move
  |
help: consider cloning the value if the performance cost is acceptable
  |
3 |     let nusxa = marshrut.clone();
  |                         ++++++++
```

Bu haqiqiy `rustc` xabari.

`let nusxa = marshrut;` qatorida heap buferi nusxalanmaydi: faqat 24 baytli sarlavha (pointer, len, capacity) `nusxa`ga ko'chadi va egalik shu yangi o'zgaruvchiga o'tadi. Buni **move** (ko'chirish) deyiladi. `marshrut` nomi hali scope'da, lekin u endi hech narsaga egalik qilmaydi va compiler uni ishlatishni taqiqlaydi.

```mermaid
flowchart LR
    subgraph Oldin["let marshrut = String::from(...)"]
        direction LR
        M1["marshrut (ptr, len, cap)"] --> H1["heap: Toshkent-Samarqand"]
    end
    subgraph Keyin["let nusxa = marshrut;"]
        direction LR
        M2["marshrut: yaroqsiz"]
        N2["nusxa (ptr, len, cap)"] --> H2["heap: Toshkent-Samarqand"]
    end
    Oldin --> Keyin
```

Nega sarlavhani nusxalab, ikkala o'zgaruvchini ham tirik qoldirmaymiz? Chunki scope tugaganda ikkalasi ham heap buferini `free` qilardi (double free). Rust'ning yechimi: bir paytda faqat bitta ega bor, shuning uchun drop faqat bir marta chaqiriladi. JS'da `const b = a;` ikkala nom bitta obyektga qaraydi va GC buni hal qiladi. Rust'da "ikkala nom" tushunchasining o'zi yo'q: assignment egalikni ko'chiradi.

### Xatoni o'qish: E0382

Xabarning qismlari:

- Sarlavha `error[E0382]: borrow of moved value`: nima bo'lgan, qaysi o'zgaruvchi (`marshrut`). "borrow of" ishlatishning turi (bu yerda `println!` qiymatga reference oladi).
- `move occurs because `marshrut` has type `String`, which does not implement the `Copy` trait`: nega bu move, nusxa emas. `Copy` tipli qiymatlar (butun sonlar, `f64`, `bool`) assignment'da nusxalanadi va asl nusxa yashaydi, bu 11-darsda. `String` Copy emas, chunki bufer heap'da.
- `value moved here` va `value borrowed here after move`: ikkita yorliq. Birinchisi egalik ketgan qator, ikkinchisi yaroqsiz nomdan foydalanilgan qator. Xatoni tuzatish uchun ko'pincha ikkalasiga qarab qaror qilinadi.
- `help: consider cloning the value...`: compiler `.clone()` taklif qiladi. U ishlaydi, lekin xarajat bor (heap'ga yangi bufer). Clone'ni bilmasdan "xatoni o'chirish" uchun qo'yish keng tarqalgan yomon odat (11-dars).

### Funksiya chaqiruvi ham move

Funksiya argumenti uzatilganda ham assignment qoidasi ishlaydi: parametr yangi ega. Bu kod ham kompilyatsiya bo'lmaydi:

```rust
fn jonat(xabar: String) {
    println!("jo'natildi: {xabar}");
}

fn main() {
    let xabar = String::from("datchik #7 ulandi");
    jonat(xabar);
    println!("log: {xabar}");
}
```

```text
error[E0382]: borrow of moved value: `xabar`
 --> src/main.rs:8:21
  |
6 |     let xabar = String::from("datchik #7 ulandi");
  |         ----- move occurs because `xabar` has type `String`, which does not implement the `Copy` trait
7 |     jonat(xabar);
  |           ----- value moved here
8 |     println!("log: {xabar}");
  |                     ^^^^^ value borrowed here after move
  |
note: consider changing this parameter type in function `jonat` to borrow instead if owning the value isn't necessary
 --> src/main.rs:1:17
  |
1 | fn jonat(xabar: String) {
  |    -----        ^^^^^^ this parameter takes ownership of the value
  |    |
  |    in this function
help: consider cloning the value if the performance cost is acceptable
  |
7 |     jonat(xabar.clone());
  |                ++++++++
```

Bu safar xabar qo'shimcha `note` ham beradi: funksiya parametri qiymatga egalik olgani ko'rsatilib, "agar egalik shart bo'lmasa, borrow qiling" deyiladi. Bu 12-darsning mavzusi. `jonat` ichida `xabar` parametri qiymatga egalik qiladi va funksiya tugaganda drop qiladi. Chaqiruvchining `xabar`i endi yaroqsiz. Qiymatni qaytarish ham egalikni o'tkazadi: funksiya `String` qaytarsa, chaqiruvchi yangi egaga aylanadi. Shuning uchun pipeline'ni quyidagicha yozish mumkin:

```rust run
fn tozala(mut satr: String) -> String {
    satr.make_ascii_lowercase();
    satr
}

fn prefiks_qosh(satr: String) -> String {
    format!("gps:{satr}")
}

fn main() {
    let xom = String::from("DATCHIK-7");
    let tayyor = prefiks_qosh(tozala(xom));
    println!("{tayyor}");
}
```

```text
gps:datchik-7
```

Egalik `xom` -> `tozala` parametri -> qaytarilgan qiymat -> `prefiks_qosh` parametri -> `tayyor` zanjiri bo'ylab ko'chadi, heap buferi esa yangi ajratilmaydi (`format!` esa yangi String quradi, eski bufer `prefiks_qosh` tugaganda qaytariladi). Har funksiyada "qiymatni ol, qaytar" yozish og'ir, shuning uchun 12-darsda egalikni olmasdan "qarz olish"ni o'rganamiz. Hozircha mexanizmni tushunish muhim.

## Chuqurroq: move qayerda ko'rinadi va Drop

### Sikl ichidagi move

Quyidagi kod kompilyatsiya bo'lmaydi (to'liq xabardan faqat birinchi xato ko'rsatilgan):

```rust
fn arxivla(yozuv: String) -> usize {
    yozuv.len()
}

fn main() {
    let yozuv = String::from("GPS #1");
    for _ in 0..3 {
        let n = arxivla(yozuv);
        println!("{n}");
    }
}
```

```text
error[E0382]: use of moved value: `yozuv`
 --> src/main.rs:8:25
  |
6 |     let yozuv = String::from("GPS #1");
  |         ----- move occurs because `yozuv` has type `String`, which does not implement the `Copy` trait
7 |     for _ in 0..3 {
  |     ------------- inside of this loop
8 |         let n = arxivla(yozuv);
  |                         ^^^^^ value moved here, in previous iteration of loop
  |
note: consider changing this parameter type in function `arxivla` to borrow instead if owning the value isn't necessary
 --> src/main.rs:1:19
  |
1 | fn arxivla(yozuv: String) -> usize {
  |    -------        ^^^^^^ this parameter takes ownership of the value
  |    |
  |    in this function
help: consider cloning the value if the performance cost is acceptable
  |
8 |         let n = arxivla(yozuv.clone());
  |                              ++++++++
```

Compiler sikl takrorini ham ko'radi: birinchi iteratsiyada `yozuv` ko'chadi, ikkinchisida allaqachon yo'q. Xabarda `value moved here, in previous iteration of loop` deb aytilishi shu. Boshqa tillarda bu run-time xato bo'lardi (yoki jimgina nusxa), Rust'da compile-time.

### Shartli move

`if` yoki `match` tarmog'ining faqat bittasida qiymat ko'chsa ham, compiler shu nuqtadan keyin uni "ehtimol ko'chgan" deb hisoblaydi va ishlatishni taqiqlaydi. Run-time'da qaysi tarmoq tanlanishi muhim emas: tahlil barcha yo'llarga qaraydi. Ichkarida compiler bunday joylar uchun "drop flag" (qiymat hali tirikmi) yuritishi mumkin, bu implementatsiya tafsiloti.

### Partial move

Struct'ning bitta maydonini ko'chirish mumkin. Qolgan maydonlar ishlatilaveradi, lekin butun struct'ni endi ishlatib bo'lmaydi. Bu kod kompilyatsiya bo'lmaydi:

```rust
struct Buyurtma {
    id: u32,
    mijoz: String,
    manzil: String,
}

fn main() {
    let b = Buyurtma {
        id: 1,
        mijoz: String::from("Aziza"),
        manzil: String::from("Chilonzor"),
    };
    let mijoz = b.mijoz;
    println!("{mijoz}, id = {}, manzil = {}", b.id, b.manzil);
    let to_liq = b;
    println!("{}", to_liq.id);
}
```

```text
error[E0382]: use of partially moved value: `b`
  --> src/main.rs:15:18
   |
13 |     let mijoz = b.mijoz;
   |                 ------- value partially moved here
14 |     println!("{mijoz}, id = {}, manzil = {}", b.id, b.manzil);
15 |     let to_liq = b;
   |                  ^ value used here after partial move
   |
   = note: partial move occurs because `b.mijoz` has type `String`, which does not implement the `Copy` trait
```

`id: u32` Copy, shuning uchun uni o'qish ko'chirmaydi. `manzil` hali egasida. Lekin `let to_liq = b;` butun struct'ni ko'chirmoqchi, buning uchun hamma maydon yaroqli bo'lishi kerak: xabarda `use of partially moved value` deyiladi va `mijoz` maydonining ko'chgan joyi ko'rsatiladi. Struct'ni `Drop` implement qilsa, partial move umuman taqiqlanadi (aks holda qisman bo'shatilgan struct'ga `drop` chaqirilardi).

### Vec ichidan ko'chirib bo'lmaydi

Bu kod kompilyatsiya bo'lmaydi:

```rust
fn main() {
    let royxat = vec![String::from("a"), String::from("b")];
    let birinchi = royxat[0];
    println!("{birinchi}");
}
```

```text
error[E0507]: cannot move out of index of `Vec<String>`
 --> src/main.rs:3:20
  |
3 |     let birinchi = royxat[0];
  |                    ^^^^^^^^^ move occurs because value has type `String`, which does not implement the `Copy` trait
  |
help: consider borrowing here
  |
3 |     let birinchi = &royxat[0];
  |                    +
help: consider cloning the value if the performance cost is acceptable
  |
3 |     let birinchi = royxat[0].clone();
  |                             ++++++++
```

`royxat[0]` Vec ichidagi joy, uni ko'chirsak Vec'da "teshik" qoladi va Vec drop bo'lganda o'sha element ikki marta tozalanardi. Shuning uchun E0507: `cannot move out of index of Vec<String>`. Yechimlar: `&royxat[0]` (reference, 12-dars), `royxat[0].clone()` yoki `royxat.remove(0)` (elementni Vec'dan chiqarib, egalikni olish: Vec qisqaradi).

### Drop: tozalash qanday ishlaydi

`Drop` trait'ini implement qilib, qiymat yo'q bo'lishida o'z kodingizni ishga tushirasiz: fayl yopish, ulanishni qaytarish, lock'ni bo'shatish. (Trait - umumiy xatti-harakat e'loni, 24-darsda batafsil; hozircha `impl Drop for Tip { fn drop(&mut self) {..} }` shaklini qabul qiling.) Reference bo'yicha qoidalar:

- Local o'zgaruvchilar e'lon qilinishining **teskari** tartibida drop qilinadi.
- Struct maydonlari **e'lon tartibida** drop qilinadi.
- Assignment chap tomondagi eski qiymatni darhol drop qiladi.
- Temporary (nomsiz oraliq qiymat) o'z statement'ining oxirida drop qilinadi.

```rust run
struct Sessiya {
    nom: &'static str,
}

impl Drop for Sessiya {
    fn drop(&mut self) {
        println!("  drop: {}", self.nom);
    }
}

fn sessiya(nom: &'static str) -> Sessiya {
    Sessiya { nom }
}

fn qabul(s: Sessiya) {
    println!("  qabul: {}", s.nom);
}

fn main() {
    println!("1) teskari tartib");
    {
        let _a = sessiya("a");
        let _b = sessiya("b");
        println!("  blok tugaydi");
    }

    println!("2) assignment");
    let mut s = sessiya("eski");
    s = sessiya("yangi");
    println!("  assignment tugadi");

    println!("3) funksiyaga uzatish");
    qabul(s);
    println!("  qabul'dan keyin");

    println!("4) mem::drop va `_`");
    let k = sessiya("k");
    drop(k);
    let _ = sessiya("darhol");
    let _saqlangan = sessiya("saqlangan");
    println!("  main tugaydi");
}
```

```text
1) teskari tartib
  blok tugaydi
  drop: b
  drop: a
2) assignment
  drop: eski
  assignment tugadi
3) funksiyaga uzatish
  qabul: yangi
  drop: yangi
  qabul'dan keyin
4) mem::drop va `_`
  drop: k
  drop: darhol
  main tugaydi
  drop: saqlangan
```

Compiler `value assigned to `s` is never read` ogohlantirishini beradi: "eski" qiymat hech o'qilmasdan qayta yozilyapti. Bu ogohlantirish ataylab qoldirilgan, chunki aynan shu qator drop vaqtini ko'rsatadi. Natijani bosqichma-bosqich o'qing. 1: `_b` avval, keyin `_a` (teskari). 2: `s = sessiya("yangi")` bajarilganda "eski" drop bo'ldi, `assignment tugadi` chop etilishidan oldin. 3: `qabul(s)` egalikni oldi va parametr funksiya oxirida drop qilindi, `qabul'dan keyin` chiqqanda `s` yo'q. 4: `drop(k)` `std::mem::drop` funksiyasi: u argumentni qiymat bilan oladi (move) va o'z scope'i tugaganda drop qiladi, ya'ni bo'sh tanali oddiy funksiya. `let _ = ...` qiymatni hech kimga bog'lamaydi, shuning uchun u darhol drop qilinadi; `let _saqlangan = ...` esa nomi bor o'zgaruvchi (pastki chiziq faqat "ishlatilmayapti" ogohlantirishini o'chiradi) va main oxirigacha yashaydi.

`Drop::drop` ni qo'lda chaqirib bo'lmaydi. Bu kod kompilyatsiya bo'lmaydi:

```rust
struct Soket {
    port: u16,
}

impl Drop for Soket {
    fn drop(&mut self) {
        println!("port {} yopildi", self.port);
    }
}

fn main() {
    let s = Soket { port: 8080 };
    s.drop();
}
```

```text
error[E0040]: explicit use of destructor method
  --> src/main.rs:13:7
   |
13 |     s.drop();
   |       ^^^^ explicit destructor calls not allowed
   |
help: consider using `drop` function
   |
13 -     s.drop();
13 +     drop(s);
   |
```

Sabab: qo'lda chaqirilgan `drop`dan keyin compiler scope tugaganda yana avtomatik chaqirardi. Xato kodi E0040 va `help` yechimni ko'rsatadi: `drop(s)`. Chunki `drop(s)` qiymatni ko'chiradi, keyin `s` yaroqsiz bo'lgani uchun ikkinchi drop bo'lishi mumkin emas. Move qoidalari va Drop bir-birini to'ldiradi.

## Misol: yuklab olingan GPS paketlari pipeline'i

Servis har bir kelgan paketni `Paket` struct'iga o'radi va uni bosqichlardan o'tkazadi. Har bosqich paketga egalik qiladi va tugagach yo'q qiladi yoki keyingisiga uzatadi. Drop chiqishi qaysi paket qachon tugaganini ko'rsatadi:

```rust run
struct Paket {
    id: u32,
    qurilma: String,
}

impl Drop for Paket {
    fn drop(&mut self) {
        println!("paket #{} ({}) yo'q qilindi", self.id, self.qurilma);
    }
}

fn tekshir(p: Paket) -> Option<Paket> {
    if p.qurilma.is_empty() {
        println!("paket #{} rad etildi", p.id);
        None
    } else {
        Some(p)
    }
}

fn saqla(p: Paket) {
    println!("paket #{} saqlandi", p.id);
}

fn main() {
    let paketlar = vec![
        Paket {
            id: 1,
            qurilma: String::from("truck-12"),
        },
        Paket {
            id: 2,
            qurilma: String::new(),
        },
        Paket {
            id: 3,
            qurilma: String::from("van-4"),
        },
    ];

    for p in paketlar {
        if let Some(yaroqli) = tekshir(p) {
            saqla(yaroqli);
        }
    }
    println!("tugadi");
}
```

```text
paket #1 saqlandi
paket #1 (truck-12) yo'q qilindi
paket #2 rad etildi
paket #2 () yo'q qilindi
paket #3 saqlandi
paket #3 (van-4) yo'q qilindi
tugadi
```

`for p in paketlar` Vec'ni iteratsiya uchun "iste'mol qiladi": har `p` o'z paketiga egalik qiladi (42-darsda `into_iter` bilan batafsil). `tekshir` paketni qabul qiladi va yoki `None` qaytaradi (paket ichida drop bo'ladi: ikkinchi paket uchun "rad etildi"dan keyin "yo'q qilindi"), yoki `Some(p)` bilan egalikni qaytaradi (`Option` - "qiymat bor yoki yo'q", 22-dars). `saqla` oxirida paketni drop qiladi. Hech bir paket ikki marta tozalanmadi va hech biri unutilmadi: bu ownership'ning amaliy natijasi.

## Qachon qo'llamaslik kerak

Ownership va move qoidalarini "o'chirib" bo'lmaydi, lekin ularning og'ir joylari bor va to'g'ri dizayn ularni kamaytiradi.

Har funksiyada qiymatni olib, qaytarib berish (yuqoridagi pipeline) ishlaydi, lekin keraksiz og'ir. Agar funksiya faqat o'qisa yoki vaqtincha o'zgartirsa, egalikni olmasdan reference oling (12-dars), shunda chaqiruvchi qiymatini saqlab qoladi.

`.clone()` bilan E0382'ni o'chirish tez, lekin haqiqiy ehtiyoj yo'q joyda u keraksiz ajratish va nusxalash demak. Avval "bu qiymatga haqiqatan kim egalik qilishi kerak" deb so'rang.

`Drop` ichida xato chiqarib bo'lmaydi (u `Result` qaytarmaydi), va drop ichidagi panic dastur uchun xavfli. Shuning uchun xatoga moyil tozalash (masalan, ma'lumotni diskka yozish, tarmoqda "close" yuborish) uchun alohida `close()` metodi (u `Result` qaytaradi) beriladi, `Drop` esa faqat "oxirgi chora" tozalash bo'lib qoladi. `Drop` Copy bilan birga bo'lmaydi: Copy tip nusxalanadi, drop'i esa bir marta chaqirilishi kerak (E0184).

Ownership faqat xotira uchun emas: fayl, socket, mutex guard kabi resurslar ham shu qoidalar bilan boshqariladi (RAII). Bu kuchli tomoni, lekin resurs "uzoq yashashi" kerak bo'lsa, uning egasi ham uzoq yashashi kerak.

## Boshqa tillar bilan: nomlar emas, qiymatlar egalik qilinadi

- **TypeScript/Node.js:** `const b = a;` obyekt uchun ikkala nom bitta obyektga qaraydi, ikkalasidan foydalanish mumkin, tozalashni GC hal qiladi. Rust'da `let b = a;` (Copy bo'lmagan tip) `a`ni yaroqsiz qiladi.
- **Go:** `b := a` slice yoki map uchun sarlavhani nusxalaydi, lekin asosiy ma'lumot ulashiladi (aliasing), bu ba'zan kutilmagan o'zgarishlarga olib keladi. Rust bunday ulashishni egalik qoidalari bilan taqiqlaydi.
- **C++:** nusxalash default (`std::string b = a` heap'ni nusxalaydi), ko'chirish `std::move` bilan so'raladi, va ko'chirilgan obyekt "yaroqsiz, lekin ishlatsa bo'ladigan" holatda qoladi. Rust'da move default va ko'chirilgan nomdan foydalanish compile xatosi.
- **C:** `free` qo'lda va ikki marta chaqirib bo'ladi. Rust'da `Drop` faqat bir marta, compiler tomonidan chaqiriladi.

## Xulosa

- Har bir qiymatning bitta egasi bor; ega scope'dan chiqqanda qiymat drop qilinadi.
- Assignment, funksiyaga uzatish va qaytarish Copy bo'lmagan tiplar uchun egalikni ko'chiradi (move): faqat sarlavha ko'chadi, heap buferi o'z joyida qoladi.
- E0382 xabarida "moved here" (egalik ketgan joy) va "borrowed/used here after move" (yaroqsiz nomdan foydalanilgan joy) yorliqlariga qarang.
- Move sikl, shartli tarmoq, struct maydoni va Vec indeksida ham tekshiriladi: E0382 (sikl, partial move) va E0507 (indeks).
- `Drop`: o'zgaruvchilar teskari, struct maydonlari e'lon tartibida drop qilinadi; assignment eski qiymatni darhol drop qiladi; `drop(x)` ishlaydi, `x.drop()` yo'q (E0040).
