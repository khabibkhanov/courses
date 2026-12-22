---
n: 12
slug: references-borrowing
title: "Reference va borrowing: & va &mut qoidalari"
summary: "Egalikni olmasdan qiymatdan foydalanish: shared reference (&) va mutable reference (&mut), ularning ikki qoidasi (ko'p o'quvchi yoki bitta yozuvchi), va real compiler xatolari E0596, E0499, E0502, E0506, E0505. Har bir xato xabarini o'qish va tuzatish."
duration: 50
sources:
  - id: rust-book
    note: "Ch. 4.2 References and Borrowing: shared va mutable reference, bir vaqtda bitta &mut yoki ko'p & qoidasi, dangling reference'larning oldini olish"
  - id: rust-ref
    note: "Types > Pointer types > References (shared references va mutable references): shared reference ko'p bo'lishi mumkin, mutable reference Copy emas"
  - id: rust-nomicon
    note: "References bo'limi: ikkita qoida (reference o'z egasidan uzoq yashamaydi, mutable reference alias bo'la olmaydi) va Aliasing bo'limi"
quiz:
  - q: |
      Quyidagi kod kompilyatsiya bo'ladimi?

      ```rust
      let mut yozuv = String::from("GPS");
      let a = &yozuv;
      let b = &yozuv;
      println!("{a} {b}");
      ```
    options:
      - "Ha: shared reference bir vaqtda istalgancha bo'ladi"
      - "Yo'q: bitta qiymatga bir vaqtda faqat bitta reference bo'ladi"
      - "Yo'q: `yozuv` mut e'lon qilingani uchun unga faqat `&mut` olinadi"
      - "Yo'q: ikkinchi `&yozuv` birinchi reference'ni yaroqsiz qiladi"
    answer: 0
    explain: "Shared reference cheklanmagan sonda bo'lishi mumkin: hech biri qiymatni o'zgartirmaydi, shuning uchun o'qishlar bir-biriga xalaqit bermaydi. `mut` e'loni faqat o'zgartirishga ruxsat beradi, o'qishni taqiqlamaydi. Bitta qiymatga bitta emas, bir vaqtda ko'p & yoki bitta &mut."
  - q: |
      Nega bu kod kompilyatsiya bo'lmaydi?

      ```rust
      let mut tezlik = 60;
      let r = &mut tezlik;
      let q = &tezlik;
      *r += 5;
      println!("{q}");
      ```
    options:
      - "`tezlik` Copy tip, shuning uchun unga bir vaqtda ikkita reference olib bo'lmaydi"
      - "`*r += 5` mumkin emas: reference orqali arifmetik o'zgartirish qilib bo'lmaydi"
      - "`q` shared reference, println! esa chop etish uchun `&mut` reference talab qiladi"
      - "E0502: `r` (&mut) hali ishlatiladi, shu payt `&tezlik` shared borrow olib bo'lmaydi"
    answer: 3
    explain: "`&mut` eksklyuziv: u yashayotgan paytda boshqa har qanday reference (& ham) taqiqlangan, chunki o'quvchi yozuvchi o'zgartirayotgan qiymatni ko'rishi mumkin edi. `r` `*r += 5` qatorida ishlatilmoqda, ya'ni `q` olinganda hali tirik. Xato: `cannot borrow `tezlik` as immutable because it is also borrowed as mutable` (E0502)."
  - q: "`fn belgila(yozuvlar: &Vec<String>) { yozuvlar.push(String::from(\"x\")); }` qanday xato beradi va qanday tuzatiladi?"
    options:
      - "E0382: `yozuvlar` chaqiruvda ko'chirilgan, `.clone()` qo'shish kerak"
      - "E0596: `&` orqali o'zgartirib bo'lmaydi, `&mut Vec<String>` kerak"
      - "E0499: ikkita &mut yuzaga kelgan, chaqiruvchidagisini olib tashlash kerak"
      - "Xato yo'q: `push` reference orqali ham ishlaydi, tuzatish shart emas"
    answer: 1
    explain: "`&Vec<String>` faqat o'qishga ruxsat beradi. Metod `&mut self` talab qilganda `cannot borrow `*yozuvlar` as mutable, as it is behind a `&` reference` (E0596) chiqadi. Imzoni `&mut Vec<String>` ga o'zgartirish va chaqiruvchida o'zgaruvchini `mut` e'lon qilib `&mut` bilan uzatish yechim."
  - q: "`for n in &sonlar { sonlar.push(*n); }` nega E0502 beradi?"
    options:
      - "`push` `for` ichida ishlamaydi, chunki sikl uzunligi oldindan qat'iy belgilangan bo'lishi shart"
      - "`*n` elementni Vec'dan ko'chirib chiqaradi va shu sabab `sonlar` yarim yaroqsiz bo'lib qoladi"
      - "`&sonlar` borrow'i butun sikl davomida tirik, `push` esa `&mut` talab qilib, buferni ko'chirishi mumkin"
      - "Rust sikl davomida aylanilayotgan kolleksiyaning hech qanday metodini chaqirishga ruxsat bermaydi"
    answer: 2
    explain: "Bu iterator invalidation: push capacity yetmaganda yangi bufer ajratib, eskisini bo'shatadi. Iterator esa eski buferga qaraydi. Rust buni compile vaqtida to'sadi: shared borrow butun sikl davomida tirik, shu payt `&mut` kerak bo'lgan `push` taqiqlangan. Yechim: o'zgartirishlarni alohida to'plab, sikldan keyin qo'llash yoki indeks bilan yurish."
  - q: |
      Qaysi kod xato beradi?

      A)
      ```rust
      let mut v = vec![1];
      let a = &mut v;
      a.push(2);
      v.push(3);
      ```
      B)
      ```rust
      let mut v = vec![1];
      let a = &mut v;
      v.push(3);
      a.push(2);
      ```
    options:
      - "Ikkalasi ham: `a` e'lon qilingach, `v` scope oxirigacha band"
      - "Faqat B: `a` reference `v.push(3)` dan keyin ham hali ishlatiladi"
      - "Faqat A: `a.push(2)` dan keyin ham `v` band bo'lib qoladi"
      - "Hech biri: NLL ikkala tartibda ham borrow'ni tugatadi"
    answer: 1
    explain: "Borrow reference e'lon qilingan joydan oxirgi ishlatilishigacha yashaydi (NLL, 13-dars), scope oxirigacha emas. A'da `a` oxirgi marta `a.push(2)` da ishlatiladi, undan keyin `v.push(3)` xavfsiz. B'da `a.push(2)` `v.push(3)`dan keyin keladi, ya'ni ikkita &mut bir vaqtda tirik: E0499."
  - q: "Funksiya parametri `x: &mut Stats`. Funksiya ichida `x`ni boshqa funksiyaga ikki marta ketma-ket uzatsangiz (`tahlil(x); tahlil(x);`) nima bo'ladi?"
    options:
      - "Xato: `&mut` Copy emas, birinchi chaqiruvda `x` butunlay ko'chib ketadi"
      - "Xato: bitta &mut reference'ni ikkita chaqiruvga berish E0499 keltiradi"
      - "Faqat ikkinchi chaqiruvga `x.clone()` berilsa kompilyatsiya bo'ladi"
      - "Ishlaydi: har chaqiruvda vaqtinchalik `&mut *x` reborrow qilib beriladi"
    answer: 3
    explain: "Mutable reference Copy emas, lekin funksiya argumentida compiler implicit reborrow qiladi: `tahlil(&mut *x)`. Har reborrow chaqiruv davomida yashaydi va tugaydi, shuning uchun ketma-ket chaqiruvlar ishlaydi va `x` keyin ham ishlatilishi mumkin. Aniq tip ko'rsatilgan (`let y: &mut Stats = x;`) bo'lsa ham reborrow bo'ladi."
task:
  title: "Telemetriya hisoblagichidagi borrow xatolarini tuzating"
  prompt: |
    Starter kod KOMPILYATSIYA BO'LMAYDI (bu topshiriq compiler xatolarini tuzatish haqida). Unda uch xil xato bor: E0594 (reference orqali maydonga yozish), E0596 (`mut` e'lon qilinmagan) va E0502 (shared va mutable borrow to'qnashuvi). `Stats` yoqilg'i o'qishlarining sonini va yig'indisini saqlaydi.

    Vazifa: `Stats` struct'ining tuzilishi va funksiyalar nomlarini o'zgartirmasdan, faqat reference turlari va o'zgaruvchi e'lonlarini tuzating, shunda dastur `o'rtacha: 39.25` chiqarsin. `.clone()` ishlatmang. Har bir xatoni compiler xabariga qarab toping: qaysi qator, qaysi reference, qaysi borrow ikkinchisi bilan to'qnashmoqda.
  lang: rust
  starter: |
    struct Stats {
        soni: u32,
        jami: f64,
    }

    fn qosh(stats: &Stats, x: f64) {
        stats.soni += 1;
        stats.jami += x;
    }

    fn o_rtacha(stats: &Stats) -> f64 {
        stats.jami / stats.soni as f64
    }

    fn main() {
        let stats = Stats { soni: 0, jami: 0.0 };
        let kuzatuv = &stats;
        qosh(&mut stats, 40.5);
        qosh(&mut stats, 38.0);
        println!("o'rtacha: {}", o_rtacha(kuzatuv));
    }
  solution: |
    struct Stats {
        soni: u32,
        jami: f64,
    }

    fn qosh(stats: &mut Stats, x: f64) {
        stats.soni += 1;
        stats.jami += x;
    }

    fn o_rtacha(stats: &Stats) -> f64 {
        stats.jami / stats.soni as f64
    }

    fn main() {
        let mut stats = Stats { soni: 0, jami: 0.0 };
        qosh(&mut stats, 40.5);
        qosh(&mut stats, 38.0);
        let kuzatuv = &stats;
        println!("o'rtacha: {}", o_rtacha(kuzatuv));
        assert_eq!(stats.soni, 2);
    }
  solutionNotes: |
    - `qosh` maydonlarni o'zgartiradi, shuning uchun parametr `&mut Stats` bo'lishi kerak. `&Stats` orqali maydonga yozish E0594 beradi (`behind a & reference`), metod chaqirish esa E0596.
    - `&mut stats` olish uchun o'zgaruvchining o'zi `mut` e'lon qilinishi kerak: `let mut stats`. Aks holda E0596: `not declared as mutable`.
    - `kuzatuv = &stats` ni yozuvlardan oldin olish E0502 edi: u `qosh(&mut stats, ..)` chaqiruvlaridan keyin ham ishlatilgani uchun shared borrow butun vaqt tirik qolardi. Uni o'qishdan oldinga (yozuvlardan keyin) ko'chirish borrow'larni vaqt bo'yicha ajratadi.
    - Umuman, `kuzatuv` o'zgaruvchisi shart emas: `o_rtacha(&stats)` ham ishlaydi. Qoida: shared borrow'ni mumkin qadar kech oling va tez tugating.
  checklist:
    - "`qosh` `&mut Stats` qabul qiladi"
    - "`stats` `let mut` bilan e'lon qilingan"
    - "Shared reference (`&stats`) mutable chaqiruvlardan keyin olinadi"
    - "`.clone()` ishlatilmagan, dastur `o'rtacha: 39.25` chiqaradi"
---

## Muammo

10-darsda har bir funksiya qiymatni olib, qaytarib berishga majbur edi: `tekshir(b)` -> `b`, `jurnalga_yoz(b)` -> `b`. Bu og'ir, o'qish qiyin, va ko'pincha keraksiz: `.len()` chaqirish uchun String'ga egalik kerak emas, faqat "ko'rib chiqish" kerak. Boshqa tomondan, "ko'rish"ning o'zi xavfli: C'da pointer orqali o'qiyotgan joyga boshqa kod yozsa yoki xotirani bo'shatsa, natijasi osilgan pointer yoki ma'lumot poygasi. JS va Go'da bunday xato run-time'da yashirin yoki GC orqali yuvib yuboriladi, lekin "sikl ichida massivni o'zgartirdim" xatosi hamma joyda mavjud.

Rust'ning javobi: **reference** va **borrowing** (qarz olish). Reference qiymatga egalik qilmaydi, faqat qarz oladi. Qarzning qoidalari qat'iy: bu qoidalar compiler tomonidan (borrow checker) compile vaqtida tekshiriladi. Bu dars qoidalarni va ularning real xatolarini o'rgatadi. Keyingi darslarda (NLL, `String` va `Vec` bilan amaliyot, lifetime) bu poydevorga tayanasiz.

## Asosiy g'oya

### Ikki xil reference

- `&T` - **shared reference** (ulashilgan, o'qish uchun): qiymatni ko'rishga ruxsat beradi, o'zgartirishga yo'q. Bir vaqtda istalgancha bo'lishi mumkin.
- `&mut T` - **mutable reference** (o'zgartirish uchun): qiymatni o'qish va o'zgartirishga ruxsat beradi. Bir vaqtda faqat bitta bo'ladi va uning yashash paytida boshqa hech qanday reference bo'lmaydi.

Reference olishni **borrow** (qarz olish) deymiz: `&x` - `x`dan shared borrow, `&mut x` - mutable borrow.

```rust run
fn uzunlik(nom: &String) -> usize {
    nom.len()
}

fn belgi_qosh(nom: &mut String) {
    nom.push('!');
}

fn main() {
    let mut nom = String::from("truck-12");

    let a = &nom;
    let b = &nom;
    println!("{a} {b} (uzunlik {})", uzunlik(&nom));

    belgi_qosh(&mut nom);
    println!("{nom}");
}
```

```text
truck-12 truck-12 (uzunlik 8)
truck-12!
```

`uzunlik(&nom)` `nom`ga egalik bermaydi: funksiya tugagach `nom` yana to'liq sizniki. `a`, `b` va `uzunlik`ning parametri uchta shared reference: ular bir vaqtda mavjud va hech biri xalaqit bermaydi. `belgi_qosh(&mut nom)` esa bitta mutable borrow: unga `nom` e'lonida `mut` kerak (quyida E0596 bilan ko'ramiz).

Reference ichida pointer yotadi (9-dars: `&String` 8 bayt), lekin Rust unga qo'shimcha kafolat qo'shadi: reference har doim haqiqiy, tirik qiymatga qaraydi (lifetime'lar 16-darsda). Qiymatga reference orqali murojaat qilishda `*r` yoziladi (dereference), lekin metod chaqirish va `println!` kabi joylarda Rust o'zi reference'ni ochadi: `nom.len()` `nom: &String` bo'lsa ham ishlayveradi.

### Dereference: * va avtomatik ochish

Reference orqali qiymatga yetish uchun `*r` yoziladi. Metod chaqirish va maydonga murojaatda esa Rust reference'ni o'zi "ochadi", shuning uchun `r.len()` va `stats.soni` `*` siz ishlaydi. Operator `==` ikki reference'ni solishtirganda manzillarni emas, ular ko'rsatayotgan qiymatlarni solishtiradi.

```rust run
fn main() {
    let mut km = 1200;
    let r = &mut km;
    *r += 50;
    println!("km = {km}");

    let a = String::from("depo-1");
    let b = String::from("depo-1");
    let (ra, rb) = (&a, &b);
    println!("qiymat teng: {}", ra == rb);
    println!("bitta obyekt emas: {}", !std::ptr::eq(ra, rb));
    println!("uzunlik: {}", ra.len());
}
```

```text
km = 1250
qiymat teng: true
bitta obyekt emas: true
uzunlik: 6
```

`*r += 50` reference orqali `km`ni o'zgartirdi, va `r` oxirgi marta ishlatilgandan keyin `km`ni o'qish mumkin bo'ldi (borrow tugagan). Ikkita alohida `String` bir xil qiymatga ega, shuning uchun `ra == rb` true, lekin `std::ptr::eq` ular turli xotira joylarida ekanini ko'rsatadi: reference'lar solishtirilganda "qiymat" solishtiriladi, "kimlik" emas. Kimlikni (manzilni) solishtirish uchun maxsus funksiya kerak.

### Ikki qoida

Rustonomicon reference modelini ikki gapda aytadi: reference o'zi qarayotgan qiymatdan uzoq yashamaydi, va mutable reference alias bo'la olmaydi (bir vaqtda bitta yo'l bilan murojaat). Borrow checker'ning amaldagi shakli:

1. Har bir paytda yoki **istalgancha `&T`**, yoki **bitta `&mut T`** mavjud (ikkalasi birga emas).
2. Reference hech qachon qiymatning o'zidan uzoq yashamaydi (16-darsda).

Nega bunday? Chunki xotira xatolarining katta qismi bir vaqtda "ikkala narsa" bo'lganda chiqadi: kimdir o'qiydi, kimdir yozadi. Qoida "o'qish ko'p bo'lishi mumkin, yozish yolg'iz bo'lishi kerak" deb ifodalanadi. Bu ma'lumotlar poygasi (data race) shartining aynan inkori: poyga uchun bir vaqtda ikki murojaat, kamida bittasi yozuv bo'lishi kerak (concurrency modulida, 50-darsda qayta ko'ramiz). Qoida bir thread'da ham foyda beradi: iterator ishlayotganda uning ostidagi kolleksiyani o'zgartirib bo'lmaydi.

```mermaid
flowchart TB
    subgraph Ruxsat["Ruxsat etilgan"]
        direction LR
        V1["qiymat"] --- R1["&T"]
        V1 --- R2["&T"]
        V1 --- R3["&T"]
    end
    subgraph Ruxsat2["Ruxsat etilgan"]
        direction LR
        V2["qiymat"] --- M1["&mut T (yagona)"]
    end
    subgraph Taqiq["Taqiqlangan"]
        direction LR
        V3["qiymat"] --- M2["&mut T"]
        V3 --- R4["&T yoki ikkinchi &mut T"]
    end
```

## Chuqurroq: real xatolar va ularni o'qish

### E0596: o'zgartirishga ruxsat yo'q

Birinchi tip xato: reference yoki o'zgaruvchi o'zgartirishga ruxsat bermaydi. Parametr `&String`, lekin funksiya `push_str` chaqiradi. Bu kod kompilyatsiya bo'lmaydi:

```rust
fn qosh_suffiks(nom: &String) {
    nom.push_str("-depo");
}

fn main() {
    let nom = String::from("truck-12");
    qosh_suffiks(&nom);
    println!("{nom}");
}
```

```text
error[E0596]: cannot borrow `*nom` as mutable, as it is behind a `&` reference
 --> src/main.rs:2:5
  |
2 |     nom.push_str("-depo");
  |     ^^^ `nom` is a `&` reference, so it cannot be borrowed as mutable
  |
help: consider changing this to be a mutable reference
  |
1 | fn qosh_suffiks(nom: &mut String) {
  |                       +++
```

Xabarda `behind a & reference` iborasi asosiy: reference tipi o'zi o'zgartirishni taqiqlaydi. `help` aniq tuzatishni ko'rsatadi: `&mut String`. Keyin chaqiruvda `&mut nom`, o'zgaruvchi esa `let mut nom` bo'lishi kerak. Maydonga to'g'ridan-to'g'ri yozish (`nom.soni += 1`, `&` orqali) ham xuddi shu sabab bilan E0594 (`cannot assign ... behind a & reference`) beradi. Ikkinchi shakl: reference `&mut` bo'lsa-yu, o'zgaruvchining o'zi `mut` emas.

```rust
fn main() {
    let tezlik = 80;
    let r = &mut tezlik;
    *r += 10;
    println!("{r}");
}
```

```text
error[E0596]: cannot borrow `tezlik` as mutable, as it is not declared as mutable
 --> src/main.rs:3:13
  |
3 |     let r = &mut tezlik;
  |             ^^^^^^^^^^^ cannot borrow as mutable
  |
help: consider changing this to be mutable
  |
2 |     let mut tezlik = 80;
  |         +++
```

Bu kod ham kompilyatsiya bo'lmaydi. `not declared as mutable`: o'zgaruvchi `mut`siz e'lon qilingan. `mut` - reference'ga emas, o'zgaruvchiga tegishli ruxsat.

### E0499: ikki mutable borrow

Bu kod kompilyatsiya bo'lmaydi:

```rust
fn main() {
    let mut yoqilgi = String::from("40.5");
    let a = &mut yoqilgi;
    let b = &mut yoqilgi;
    a.push('0');
    b.push('1');
    println!("{a} {b}");
}
```

```text
error[E0499]: cannot borrow `yoqilgi` as mutable more than once at a time
 --> src/main.rs:4:13
  |
3 |     let a = &mut yoqilgi;
  |             ------------ first mutable borrow occurs here
4 |     let b = &mut yoqilgi;
  |             ^^^^^^^^^^^^ second mutable borrow occurs here
5 |     a.push('0');
  |     - first borrow later used here
```

Xabarni uch yorliq bo'yicha o'qing: `first mutable borrow occurs here` (a), `second mutable borrow occurs here` (b), va `first borrow later used here`. Oxirgisi eng muhimi: compiler borrow qachongacha yashashini oxirgi ishlatilishidan aniqlaydi. `a` `a.push('0')` da hali ishlatilmoqda, shu payt `b` allaqachon `yoqilgi`ni mutable olgan. Agar `a.push('0')` ni `let b` dan oldinga ko'chirsangiz, `a` ning oxirgi ishlatilishi oldin tugaydi va kod ishlaydi (NLL, 13-dars).

### E0502: o'qiyotganda yozish

Eng ko'p uchraydigan borrow xatosi: kolleksiyadan element reference'ini ushlab turib, uni o'zgartirish. Bu kod kompilyatsiya bo'lmaydi:

```rust
fn main() {
    let mut yozuvlar = vec![String::from("a"), String::from("b")];
    let birinchi = &yozuvlar[0];
    yozuvlar.push(String::from("c"));
    println!("{birinchi}");
}
```

```text
error[E0502]: cannot borrow `yozuvlar` as mutable because it is also borrowed as immutable
 --> src/main.rs:4:5
  |
3 |     let birinchi = &yozuvlar[0];
  |                     -------- immutable borrow occurs here
4 |     yozuvlar.push(String::from("c"));
  |     ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^ mutable borrow occurs here
5 |     println!("{birinchi}");
  |                -------- immutable borrow later used here
```

`push` Vec'ning capacity'si tugasa yangi bufer ajratib, elementlarni ko'chirib, eskisini bo'shatadi (9-dars). Shunda `birinchi` eski, bo'shatilgan joyga qarab qolardi: C++'dagi iterator invalidation va Go'dagi "append dan keyin eski slice" xatolarining o'zi. Rust uni compile vaqtida to'xtatadi. Uchta yorliq: `immutable borrow occurs here` (`&yozuvlar[0]`), `mutable borrow occurs here` (`push`), `immutable borrow later used here` (`println!`). Tuzatish: `println!` ni `push`dan oldinga olish, yoki elementni nusxalash (`yozuvlar[0].clone()`).

Bu sikl uchun ham o'sha qoida:

```rust
fn main() {
    let mut nuqtalar = vec![1, 2, 3];
    for n in &nuqtalar {
        if *n == 2 {
            nuqtalar.push(4);
        }
    }
}
```

```text
error[E0502]: cannot borrow `nuqtalar` as mutable because it is also borrowed as immutable
 --> src/main.rs:5:13
  |
3 |       for n in &nuqtalar {
  |       -        ---------
  |       |        |
  |       |        immutable borrow occurs here
  |  _____|        immutable borrow later used here
  | |
4 | |         if *n == 2 {
5 | |             nuqtalar.push(4);
  | |             ^^^^^^^^^^^^^^^^ mutable borrow occurs here
6 | |         }
7 | |     }
  | |_____- this for loop borrows `nuqtalar` immutably, preventing mutation within its body
  |
  = help: consider using an index-based loop instead, or collecting modifications into a separate collection
```

Compiler bu safar ham aniq: `this for loop borrows `nuqtalar` immutably, preventing mutation within its body`. Sikl iterator orqali `&nuqtalar`ni butun vaqt davomida ushlab turadi. Odatiy yechimlar: o'zgartirishlarni alohida `Vec`ga to'plab sikldan keyin qo'llash, indeks bilan yurish, yoki `retain` kabi maxsus metodlar (19-dars).

### E0506 va E0505: yozish va ko'chirish

Qiymatni reference bilan ushlab turib, unga yangi qiymat yozib yoki egalikni ko'chirib bo'lmaydi.

```rust
fn main() {
    let mut tezlik = 80;
    let r = &tezlik;
    tezlik = 90;
    println!("{r}");
}
```

```text
error[E0506]: cannot assign to `tezlik` because it is borrowed
 --> src/main.rs:4:5
  |
3 |     let r = &tezlik;
  |             ------- `tezlik` is borrowed here
4 |     tezlik = 90;
  |     ^^^^^^^^^^^ `tezlik` is assigned to here but it was already borrowed
5 |     println!("{r}");
  |                - borrow later used here
```

Bu kod kompilyatsiya bo'lmaydi: `cannot assign to `tezlik` because it is borrowed` (E0506). `tezlik` Copy tip bo'lsa ham, `r` unga qarab turibdi, o'qiyotgan joyga yozish `r`ni ostidan qiymatni almashtirardi. Move uchun xuddi shunday:

```rust
fn yubor(xabar: String) {
    println!("{xabar}");
}

fn main() {
    let xabar = String::from("salom");
    let r = &xabar;
    yubor(xabar);
    println!("{r}");
}
```

```text
error[E0505]: cannot move out of `xabar` because it is borrowed
 --> src/main.rs:8:11
  |
6 |     let xabar = String::from("salom");
  |         ----- binding `xabar` declared here
7 |     let r = &xabar;
  |             ------ borrow of `xabar` occurs here
8 |     yubor(xabar);
  |           ^^^^^ move out of `xabar` occurs here
9 |     println!("{r}");
  |                - borrow later used here
  |
help: consider cloning the value if the performance cost is acceptable
  |
7 |     let r = &xabar.clone();
  |                   ++++++++
```

Bu kod ham kompilyatsiya bo'lmaydi: `cannot move out of `xabar` because it is borrowed` (E0505). `yubor(xabar)` egalikni berib, `String` buferini funksiya oxirida bo'shatadi, `r` esa o'sha bo'shatilgan joyga qarab qolardi. Yorliqlar: `borrow of `xabar` occurs here`, `move out of `xabar` occurs here`, `borrow later used here`. `help` ichida `.clone()` taklifi bor (`&xabar.clone()`), lekin bu yerda u mantiqsiz tuzatish: `r` endi asl `xabar`ga emas, vaqtinchalik nusxaga qaraydi va asosiy savol (nega `r` kerak edi, `yubor`dan keyin ham?) hal bo'lmaydi. To'g'ri yechim: `println!` ni `yubor(xabar)`dan oldinga olish.

### Reborrow: &mut ni funksiyaga uzatish

`&mut T` Copy emas, lekin funksiyaga uzatilganda compiler implicit **reborrow** qiladi: `f(x)` o'rniga `f(&mut *x)`. Vaqtinchalik qarz funksiya chaqiruvi davomida yashaydi va keyin tugaydi, shuning uchun bitta `&mut` ni ketma-ket bir necha funksiyaga uzata olasiz.

## Misol: statistika hisoblagich

Telemetriya servisi ma'lum bir mashinaning yoqilg'i o'qishlarini yig'adi. Yozuvchi funksiya `&mut`, o'qiydigan funksiya `&` oladi, `main` esa borrow'larni vaqt bo'yicha ajratadi:

```rust run
struct Stats {
    soni: u32,
    jami: f64,
    eng_ko_p: f64,
}

fn qosh(stats: &mut Stats, litr: f64) {
    stats.soni += 1;
    stats.jami += litr;
    if litr > stats.eng_ko_p {
        stats.eng_ko_p = litr;
    }
}

fn o_rtacha(stats: &Stats) -> f64 {
    if stats.soni == 0 {
        0.0
    } else {
        stats.jami / stats.soni as f64
    }
}

fn hisobot(stats: &Stats) -> String {
    format!(
        "{} ta o'qish, o'rtacha {:.2}, eng ko'p {}",
        stats.soni,
        o_rtacha(stats),
        stats.eng_ko_p
    )
}

fn main() {
    let mut stats = Stats {
        soni: 0,
        jami: 0.0,
        eng_ko_p: 0.0,
    };

    for litr in [40.5, 38.0, 41.25] {
        qosh(&mut stats, litr);
    }

    let matn = hisobot(&stats);
    println!("{matn}");

    qosh(&mut stats, 36.0);
    println!("{}", hisobot(&stats));
}
```

```text
3 ta o'qish, o'rtacha 39.92, eng ko'p 41.25
4 ta o'qish, o'rtacha 38.94, eng ko'p 41.25
```

Har chaqiruvda `&mut stats` sikl iteratsiyasi davomida yashaydi va tugaydi, shuning uchun navbatdagi chaqiruv yangi mutable borrow ola oladi. `hisobot(&stats)` ichida `o_rtacha(stats)` chaqirilgan: `stats` allaqachon `&Stats`, uni to'g'ridan-to'g'ri uzatish yangi shared reference (Copy) beradi. `matn` `String` bo'lgani uchun u `stats`dan qarz olmaydi (u yangi, mustaqil qiymat), shuning uchun keyingi `qosh(&mut stats, ..)` mumkin. Agar `hisobot` `&str` qaytarib `stats` ichiga ishora qilganida, `matn` ushlab turilgan paytda `qosh` chaqirib bo'lmasdi.

## Qachon qo'llamaslik kerak

Reference qoidalari "bitta yozuvchi" modelini talab qiladi. Ba'zi haqiqiy dizaynlar bu modelga sig'maydi, va u joylarda reference'ni majburlash kodni murakkablashtiradi.

- **Bir nechta egasi bo'lgan o'zgaruvchan holat** (graf tugunlari, ro'yxatdagi parent/child bog'lanishlari): `&mut` bir vaqtda bitta bo'lgani uchun bu holat reference bilan ifodalanmaydi. Yechim: `Rc<RefCell<T>>` (46-dars) yoki indekslar (19-dars).
- **Ko'p thread'dan ulashiladigan o'zgaruvchan holat**: `Arc<Mutex<T>>` (51-dars).
- **Struct o'z ichidagi maydonga reference saqlashi** (self-referential): reference'lar bilan ifodalanmaydi, boshqa dizayn (indeks, `Pin`, 64-dars) kerak.
- **Kichik Copy tiplar** uchun reference ortiqcha: `&u32`, `&bool` parametrlari o'qishni qiyinlashtiradi va ko'pincha tezlashtirmaydi. Qiymat bilan uzating.
- **Chiqish parametri** (`fn f(out: &mut Vec<u32>)`) C tilidan kelgan odat: Rust'da natijani qaytarish odatda toza. Bunga asos bor holatlarda (buferni qayta ishlatish) ishlating.

`&mut` ko'p bo'lib ketsa, bu ko'pincha "bu funksiya haddan ko'p narsani o'zgartiryapti" degan dizayn signal. Funksiya o'qisa-yu natija qaytarsa, tuzilma soddalashadi.

## Boshqa tillar bilan: reference nima kafolat beradi

- **TypeScript/Node.js:** hamma obyekt reference orqali uzatiladi, o'zgartirish ruxsati ham, bir vaqtdagi murojaat cheklovi ham yo'q. "Massivni siklda o'zgartirdim" xatosi run-time'da topiladi yoki umuman topilmaydi.
- **Go:** pointer va slice orqali ma'lumotni istalgancha ulashish mumkin, ma'lumot poygasini faqat `go test -race` run-time'da topadi. Rust buni tipda ifodalaydi: `&T` va `&mut T`.
- **C++:** `const T&` va `T&` bor, lekin `const T&` ostidagi qiymatni boshqa pointer orqali o'zgartirish mumkin, va osilgan reference'ni compiler tutmaydi. Rust'da `&T` ostidagi qiymat reference tirik ekan o'zgarmaydi (interior mutability, 46-dars, istisno).
- **C:** pointer'lar bu tekshiruvlarsiz. Rust reference'lari xuddi pointer, lekin compile vaqtida ishonchli.

## Xulosa

- `&T` shared (o'qish), `&mut T` mutable (yozish): reference egalik olmaydi, faqat qarz oladi.
- Qoida: bir vaqtda yoki istalgancha `&T`, yoki bitta `&mut T`; bu data race va iterator invalidation'ni compile vaqtida to'sadi.
- Xato kodlari: E0596 (reference yoki o'zgaruvchi `mut` emas), E0499 (ikki `&mut`), E0502 (`&` va `&mut` birga), E0506 (qarz olingan qiymatga yozish), E0505 (qarz olingan qiymatni ko'chirish).
- Xabarni o'qishda uchta yorliqqa qarang: birinchi borrow, to'qnashuvchi harakat va birinchi borrow'ning keyingi ishlatilishi ("later used here").
- `&mut` funksiyaga uzatilganda implicit reborrow bo'ladi; shared borrow'ni kech oling va tez tugating.
