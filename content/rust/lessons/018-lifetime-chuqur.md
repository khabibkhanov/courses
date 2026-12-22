---
n: 18
slug: lifetime-chuqur
title: "'static, lifetime bound'lar va variance"
summary: "'static ning ikki ma'nosi (&'static T va T: 'static), nega T: 'static degani 'dastur oxirigacha yashaydi' emas, thread::spawn xatosi E0373, outlives bound'lari ('b: 'a), subtyping va variance: nega &'a T covariant, &mut T esa invariant va bu qanday use-after-free'dan saqlaydi."
duration: 55
sources:
  - id: rust-nomicon
    note: "Subtyping and Variance bo'limi: 'long <: 'short, covariance/contravariance/invariance, &'a T va &mut T variance'i, assign<T> misoli va variance jadvali"
  - id: rust-ref
    note: "Lifetime bounds (T: 'a, 'a: 'b) va Subtyping and variance bo'limlari; Trait object lifetime bounds"
  - id: rust-std
    note: "std::thread::spawn imzosi (F: Send + 'static), Box::leak, static elementlar"
quiz:
  - q: "`fn saqla<T: 'static>(x: T)` imzosida `T: 'static` nimani bildiradi?"
    options:
      - "T tipidagi har bir qiymat dastur oxirigacha drop qilinmay yashashi kerak"
      - "T o'rniga faqat `&'static` reference tiplarini qo'yish mumkin bo'ladi"
      - "T ichida 'static dan qisqa umrli reference bo'lmaydi"
      - "T qiymati heap'da emas, binary'ning statik xotirasida joylashadi"
    answer: 2
    explain: "`T: 'static` tip haqidagi cheklov, qiymatning haqiqiy yashash muddati haqida emas: `String`ni funksiyaga uzatib, funksiya tugagach drop qilish mumkin. Bu bound faqat qiymat ichida qisqa umrli reference bo'lmasligini kafolatlaydi, shuning uchun uni istalgancha uzoq ushlab turish xavfsiz. `&s` (lokal String'ga reference) mos kelmaydi."
  - q: |
      Nega bu kod E0373 beradi va qanday tuzatiladi?

      ```rust
      let nom = String::from("truck-12");
      let h = thread::spawn(|| println!("{nom}"));
      h.join().unwrap();
      ```
    options:
      - "Thread ichida println! tashqi o'zgaruvchini o'qiy olmaydi, matnni kanal orqali yuborish kerak"
      - "`nom` reference bilan ushlanadi, `spawn` esa `'static` talab qiladi: `move ||` kerak"
      - "`join()` kech chaqirilgan: uni closure ichiga ko'chirsak, `nom` reference'i yaroqli bo'ladi"
      - "`String` thread'lar orasida uzatilmaydi, shuning uchun uni `Rc<String>` ichiga o'rash kerak"
    answer: 1
    explain: "Compiler thread qachon tugashini bilolmaydi: u `nom` drop bo'lgandan keyin ham ishlashi mumkin. Shuning uchun `spawn` closure `'static` bo'lishini talab qiladi. `move` closure'ga `nom`ni ko'chiradi, endi closure hech narsadan qarz olmaydi. (Scoped thread'lar bilan reference ham mumkin: 49-dars.)"
  - q: "`let x: &'static str = \"salom\";` da `'static` reference qayerga qaraydi?"
    options:
      - "Heap'dagi buferga, u dastur tugashidan oldin bo'shatiladi"
      - "Stack'dagi lokal qiymatga, uning muddati `'static` gacha uzaytiriladi"
      - "Binary ichida dastur davomida mavjud bo'ladigan baytlarga"
      - "Hech qayerga qaramaydi: `'static` satr o'zgaruvchining ichiga yoziladi"
    answer: 2
    explain: "String literal baytlari dastur binary'sining o'zida yashaydi va dastur ishlayotguncha o'chmaydi: reference'ning lifetime'i `'static`. `Box::leak` va `static` elementlar ham `'static` reference'lar beradi."
  - q: |
      Nega bu kod kompilyatsiya bo'ladi?

      ```rust
      fn debug<'a>(a: &'a str, b: &'a str) {}
      let hello: &'static str = "hello";
      {
          let world = String::from("world");
          debug(hello, &world);
      }
      ```
    options:
      - "Kompilyator `'a` ni `'static` deb oladi va `world` muddatini uzaytiradi"
      - "`&'static str` va `&'world str` bitta tip, lifetime tipga kirmaydi"
      - "Covariance: `hello` qisqaroq lifetime'li reference o'rniga o'ta oladi, bu xavfsiz"
      - "`debug` tanasi bo'sh bo'lgani uchun lifetime'lar umuman tekshirilmaydi"
    answer: 2
    explain: "Subtyping: uzoq lifetime qisqa lifetime o'rniga ishlatiladi ('long <: 'short). `&'a T` covariant, shuning uchun `hello` 'downgrade' bo'ladi va `debug` ikkala argumentni bitta qisqa `'a` bilan qabul qiladi."
  - q: "`fn qosh<'a>(royxat: &mut Vec<&'a str>, s: &'a str)` ga `Vec<&'static str>` uzatib, `s` sifatida lokal `String`ga reference berilsa nima bo'ladi?"
    options:
      - "Kompilyatsiya bo'ladi: covariance tufayli Vec'ga qisqa reference qo'yish xavfsiz"
      - "E0597: `&mut T` invariant, `'a` `'static` bo'lishi kerak, lokal `String` yetmaydi"
      - "E0499: `royxat` va `s` bir vaqtda ikkita mutable borrow sifatida to'qnashadi"
      - "Kompilyatsiya bo'ladi, lekin `String` drop bo'lgach Vec o'qilganda run-time panic"
    answer: 1
    explain: "`&mut T` T da invariant: `&mut Vec<&'static str>` ni `&mut Vec<&'qisqa str>` ga 'downgrade' qilib bo'lmaydi, aks holda funksiya Vec ichiga qisqa umrli reference yozardi va Vec tashqarida undan foydalanilsa use-after-free bo'lardi. Xabar `type annotation requires that ... is borrowed for 'static`."
  - q: "`fn f<'a, 'b>(a: &'a str, b: &'b str) -> &'a str` ichida `b`ni qaytarish uchun imzoga nima qo'shish kerak?"
    options:
      - "`'b: 'a` bound'i: 'b kamida 'a kabi uzoq yashaydi"
      - "`'a: 'b` bound'i: 'a kamida 'b kabi uzoq yashaydi"
      - "`b: &'static str`, bound bilan yechib bo'lmaydi"
      - "Hech qanday bound yordam bermaydi: `b` qaytarilmaydi"
    answer: 0
    explain: "Outlives bound `'b: 'a` 'b kamida 'a qadar yashaydi' deb o'qiladi. Shunda `b`ni `'a` o'rniga ishlatish xavfsiz (`'b <: 'a`). Teskari `'a: 'b` xato yo'nalish. `'static` kerak emas."
task:
  title: "thread::spawn va 'static: E0373 ni tuzatish"
  prompt: |
    Starter kod KOMPILYATSIYA BO'LMAYDI (E0373): `thread::spawn` closure'si `qurilma` va `yoqilgi` ga reference orqali tayanadi, spawn esa `'static` closure talab qiladi. (Thread'lar 49-darsda batafsil: bu yerda `thread::spawn` closure'ni boshqa thread'da ishga tushiradi, `join()` esa uning tugashini kutadi va natijani qaytaradi.)

    Vazifa: dasturni tuzating, shunda thread yoqilg'i yig'indisini hisoblab qaytarsin va `main` thread tugagandan keyin ham `qurilma` nomini ishlata olsin. `Arc`, `static` va `Box::leak` ishlatmang. Kutilgan chiqish:
    ```
    truck-12: jami 119.75
    tugadi: truck-12
    ```
  lang: rust
  starter: |
    use std::thread;

    fn main() {
        let qurilma = String::from("truck-12");
        let yoqilgi = vec![40.5, 38.0, 41.25];

        let h = thread::spawn(|| {
            let jami: f64 = yoqilgi.iter().sum();
            println!("{qurilma}: jami {jami}");
        });
        h.join().unwrap();

        println!("tugadi: {qurilma}");
    }
  solution: |
    use std::thread;

    fn main() {
        let qurilma = String::from("truck-12");
        let yoqilgi = vec![40.5, 38.0, 41.25];

        let thread_nomi = qurilma.clone();
        let h = thread::spawn(move || {
            let jami: f64 = yoqilgi.iter().sum();
            println!("{thread_nomi}: jami {jami}");
            jami
        });
        let jami = h.join().unwrap();

        println!("tugadi: {qurilma}");
        assert_eq!(jami, 119.75);
    }
  solutionNotes: |
    - `thread::spawn` `F: 'static` talab qiladi: closure qisqa umrli reference ushlab tura olmaydi, chunki thread `main` frame'idan uzoq yashashi mumkin. `|| ...` closure'si `qurilma` va `yoqilgi`ni reference orqali oladi, shuning uchun E0373.
    - `move ||` closure'ga ishlatilgan o'zgaruvchilarni ko'chiradi: closure endi egalik qiladi va `'static` shartini bajaradi (owned tip hech narsadan qarz olmaydi).
    - `move` `qurilma`ni ham ko'chirardi va `main`da uni keyin ishlatib bo'lmasdi (E0382). Shuning uchun thread uchun alohida `clone` (`thread_nomi`) berildi: nusxa ongli qaror. `yoqilgi` esa faqat threadda kerak, uni ko'chirish yetarli.
    - Thread qiymat qaytaradi (`jami`), `join()` uni `Result` ichida beradi. Ma'lumotni bunday "qaytarish" ko'pincha ulashishdan sodda.
  checklist:
    - "Closure `move` bilan e'lon qilingan va E0373 yo'q"
    - "`qurilma` nomi thread tugagandan keyin `main`da ishlatilgan (clone yoki boshqa usul bilan)"
    - "Thread `jami`ni qaytaradi va `join()` bilan olinadi"
    - "`Arc`, `static` va `Box::leak` ishlatilmagan"
---

## Muammo

16-17-darslarda `'a` kabi nomli lifetime'larni ko'rdingiz. Lekin Rust'da bitta maxsus nom bor, u hamma joyda uchraydi va ko'pincha noto'g'ri tushuniladi: `'static`. Xato xabarlarida `requires that `s` is borrowed for `'static``, `function requires argument type to outlive `'static`` kabi qatorlar chiqadi, compiler `help` da `'static` taklif qiladi, kutubxona imzolarida `T: 'static` turadi. Ko'p boshlovchilar `'static` ni "dastur oxirigacha yashaydi" deb o'qiydi va xatoni "`'static` yozib" yo'qotishga urinadi. Bu deyarli doim yordam bermaydi.

Ikkinchi mavzu: lifetime'lar orasida munosabatlar bor. `'a` dan `'b` kamida shuncha yashashi kerakligini aytish, uzoq lifetime'ni qisqa lifetime o'rniga ishlatish, va nima uchun ba'zi tiplarda buni qilib bo'lmasligi. Bular sintaksisni emas, Rust'ning xavfsizlik argumentini tashkil qiladi: nega `&mut` ba'zi joylarda `&` ga qaraganda qattiqroq. Bu dars `'static`ni, outlives bound'larni va variance'ni real xatolar bilan ko'rsatadi.

## Asosiy g'oya

### 'static ning ikki ma'nosi

**1. `&'static T` - butun dastur davomida yaroqli reference.** Uchta joydan keladi: string literal'lar (baytlari binary'da), `static` o'zgaruvchilar va ataylab "oqizilgan" qiymatlar (`Box::leak`).

```rust run
static QURILMALAR: [&str; 3] = ["truck-12", "van-4", "bus-7"];

fn nom_ol(i: usize) -> &'static str {
    QURILMALAR[i]
}

fn main() {
    let literal: &'static str = "doimiy";
    let oqizilgan: &'static str = Box::leak(String::from("oqizilgan").into_boxed_str());
    println!("{} {} {}", nom_ol(0), literal, oqizilgan);
}
```

```text
truck-12 doimiy oqizilgan
```

`static QURILMALAR` dastur davomida mavjud bitta xotira joyi (global o'zgaruvchi), `nom_ol` undan reference qaytaradi. `Box::leak` heap qiymatini hech qachon bo'shatmaslikka va'da qilib, `'static` reference beradi: xotira dastur oxirigacha oqadi (leak). Bu ataylab ishlatiladi (dastur boshida bir marta o'qiladigan konfiguratsiya uchun) va tez-tez ishlatilmaydi.

**2. `T: 'static` - tip haqidagi cheklov.** Bu qiymat dastur oxirigacha yashashini bildirmaydi. U "bu tip ichida qisqa umrli reference yo'q" degani. `String`, `i32`, `Vec<f64>`, `Box<String>` kabi egalik qiladigan tiplar mos keladi (ular hech narsadan qarz olmaydi). `&'a str` (qisqa `'a`) mos kelmaydi.

```rust run
fn saqla<T: 'static>(qiymat: T) -> T {
    qiymat
}

fn main() {
    let a = saqla(String::from("truck-12"));
    let b = saqla(42_u32);
    let c = saqla("literal");
    println!("{a} {b} {c}");
}
```

```text
truck-12 42 literal
```

`saqla(String::from(..))` mos, chunki String o'zi hamma narsaga egalik qiladi. Funksiya tugagach `a` hamon scope'ga bog'liq va main oxirida drop qilinadi: `String: 'static` bo'lsa ham u "dastur oxirigacha yashamaydi". Shuning uchun bound qiymatning yashashi haqida emas, tip qanchalik "mustaqil" ekani haqida. Qisqa reference berilsa xato chiqadi:

```rust
fn saqla<T: 'static>(_x: T) {}

fn main() {
    let s = String::from("a");
    saqla(&s);
}
```

```text
error[E0597]: `s` does not live long enough
 --> src/main.rs:5:11
  |
4 |     let s = String::from("a");
  |         - binding `s` declared here
5 |     saqla(&s);
  |     ------^^-
  |     |     |
  |     |     borrowed value does not live long enough
  |     argument requires that `s` is borrowed for `'static`
6 | }
  | - `s` dropped here while still borrowed
  |
note: requirement that the value outlives `'static` introduced here
 --> src/main.rs:1:13
  |
1 | fn saqla<T: 'static>(_x: T) {}
  |             ^^^^^^^
```

Bu kod kompilyatsiya bo'lmaydi: E0597 va ikkita muhim yorliq: `argument requires that `s` is borrowed for `'static`` va `note: requirement that the value outlives `'static` introduced here` (bound qaerda yozilgani ko'rsatilgan). `&s` `'static` emas, chunki `s` lokal. Bu yerda `'static` qo'yib xatoni yo'qotib bo'lmaydi: bound'ni olib tashlash yoki `s`ni ko'chirib uzatish (`saqla(s)`) kerak.

### thread::spawn va E0373

`'static` bound'ning eng ko'p uchraydigan joyi `thread::spawn`. Bu funksiya closure'ni boshqa thread'da ishga tushiradi, va closure `F: 'static` bo'lishini talab qiladi. Sabab: spawn qilingan thread chaqiruvchi funksiyadan keyin ham ishlashi mumkin, compiler esa uning qachon tugashini bilolmaydi. Closure (41-dars; hozircha `|| ifoda` "anonim funksiya" deb o'qing) lokal o'zgaruvchiga reference ushlasa, o'zgaruvchi drop bo'lib, thread osilgan reference bilan qolardi.

```rust
use std::thread;

fn main() {
    let nom = String::from("truck-12");
    let h = thread::spawn(|| println!("{nom}"));
    h.join().unwrap();
}
```

```text
error[E0373]: closure may outlive the current function, but it borrows `nom`, which is owned by the current function
 --> src/main.rs:5:27
  |
5 |     let h = thread::spawn(|| println!("{nom}"));
  |                           ^^            --- `nom` is borrowed here
  |                           |
  |                           may outlive borrowed value `nom`
  |
note: function requires argument type to outlive `'static`
 --> src/main.rs:5:13
  |
5 |     let h = thread::spawn(|| println!("{nom}"));
  |             ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
help: to force the closure to take ownership of `nom` (and any other referenced variables), use the `move` keyword
  |
5 |     let h = thread::spawn(move || println!("{nom}"));
  |                           ++++
```

Bu kod kompilyatsiya bo'lmaydi: E0373 `closure may outlive the current function, but it borrows `nom``. `note: function requires argument type to outlive `'static`` bu `'static` bound ekanini aytadi, `help` esa tuzatishni ko'rsatadi: `move` kalit so'zi. `move ||` closure'ga ishlatilgan qiymatlarni ko'chiradi, ya'ni closure egalik qiladi va hech narsadan qarz olmaydi.

```rust run
use std::thread;

fn main() {
    let nom = String::from("truck-12");
    let h = thread::spawn(move || println!("{nom}"));
    h.join().unwrap();
}
```

```text
truck-12
```

`join()` thread tugashini kutadi, shuning uchun chiqish tartibi aniq. Ko'chirish shartini unutmang: `move` dan keyin `nom` `main`da yaroqsiz. Agar uni ham ishlatmoqchi bo'lsangiz, thread uchun nusxa ko'chiring (vazifadagi pattern). Scoped thread'lar (`thread::scope`, 49-dars) bu cheklovni boshqacha yechadi: ular chaqiruvchi frame'dan oldin tugashi kafolatlangani uchun `'static` talab qilmaydi.

### Outlives bound'lar

Lifetime'lar orasidagi munosabat `'b: 'a` shaklida yoziladi va "`'b` kamida `'a` kabi uzoq yashaydi" deb o'qiladi. 16-darsdagi "lifetime may not live long enough" xatosining `help`i aynan shuni taklif qilgan edi. Bound qo'shsak:

```rust run
fn birinchisi<'a, 'b: 'a>(a: &'a str, b: &'b str) -> &'a str {
    if a.is_empty() { b } else { a }
}

fn main() {
    println!("{}", birinchisi("", "y"));
    println!("{}", birinchisi("x", "y"));
}
```

```text
y
x
```

`'b: 'a` shartida `b`ni `'a` o'rniga ishlatish xavfsiz (`'b` kamida `'a` qadar tirik), shuning uchun tana imzoga mos keladi. Chaqiruvchi esa bu bound'ni bajarishi kerak: haqiqiy argumentlar uchun `'b` `'a` dan qisqa bo'lmasligi shart. Tip parametrlariga ham bunday bound yoziladi: `T: 'a` "T tipi ichidagi barcha reference'lar kamida `'a` yashaydi" (struct `Ref<'a, T: 'a>` kabi). Hozirgi Rust'da ko'p hollarda bunday bound'lar compiler tomonidan avtomatik chiqariladi, siz ularni faqat funksiya imzolarida va murakkab trait'larda yozasiz.

## Chuqurroq: subtyping va variance

### Uzoq lifetime qisqa lifetime o'rniga

Rustonomicon lifetime'ni "kod oralig'i" deb ta'riflaydi va subtyping'ni shunday kiritadi: `'long <: 'short` (long short'ning subtype'i) agar `'long` oralig'i `'short`ni to'liq qamrab olsa. Demak `'static` hamma lifetime'larning subtype'i: uni qisqa lifetime kutilgan joyda ishlatish mumkin.

```rust run
fn uzunlik_yig(a: &str, b: &str) -> usize {
    a.len() + b.len()
}

fn tanla<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}

fn main() {
    let salom: &'static str = "salom";
    {
        let dunyo = String::from("dunyo!");
        let r = &dunyo;
        println!("{}", uzunlik_yig(salom, r));
        println!("{}", tanla(salom, r));
    }
}
```

```text
11
dunyo!
```

`tanla<'a>` ikkala argument uchun bitta `'a` talab qiladi, `salom` esa `'static`, `r` esa qisqa. `&'static str` qisqa lifetime'ga "pasayadi" ('static <: 'qisqa) va `'a` ichki blokka teng bo'ladi. Bu jim ishlaydi: `&'a T` `'a` bo'yicha **covariant** (subtype munosabati o'z-o'zidan o'tadi).

### &mut T: invariant

Covariance har doim ham xavfsiz emas. Rustonomicon `assign<T>(input: &mut T, val: T)` misolini keltiradi: agar `&mut &'static str` ni `&mut &'qisqa str` deb ishlatish mumkin bo'lsa, funksiya ichiga qisqa reference yozadi, va tashqarida eski `&'static str` o'zgaruvchi osilib qoladi. Shuning uchun `&mut T`, T bo'yicha **invariant**: subtyping munosabati o'tmaydi.

```rust
fn qosh<'a>(royxat: &mut Vec<&'a str>, s: &'a str) {
    royxat.push(s);
}

fn main() {
    let mut royxat: Vec<&'static str> = vec!["a"];
    {
        let vaqtincha = String::from("b");
        qosh(&mut royxat, &vaqtincha);
    }
    println!("{royxat:?}");
}
```

```text
error[E0597]: `vaqtincha` does not live long enough
  --> src/main.rs:9:27
   |
 6 |     let mut royxat: Vec<&'static str> = vec!["a"];
   |                     ----------------- type annotation requires that `vaqtincha` is borrowed for `'static`
 7 |     {
 8 |         let vaqtincha = String::from("b");
   |             --------- binding `vaqtincha` declared here
 9 |         qosh(&mut royxat, &vaqtincha);
   |                           ^^^^^^^^^^ borrowed value does not live long enough
10 |     }
   |     - `vaqtincha` dropped here while still borrowed
```

Bu kod kompilyatsiya bo'lmaydi: E0597. `royxat` `Vec<&'static str>` tipida (annotatsiya aniq so'ralgan), `&mut` ostida bu tip qisqarmaydi, shuning uchun `'a` `'static` bo'lishi kerak, `&vaqtincha` esa `'static` emas. Xabarda `type annotation requires that `vaqtincha` is borrowed for `'static``. Agar variance bo'lmaganda edi, `royxat` ichida osilib qolgan reference qolardi. Bu yerda `&mut` ning invariance'i use-after-free ni compile vaqtida to'xtatdi. Tuzatish: `royxat` tipini `'static` deb qotirmaslik (`let mut royxat = vec!["a"];` va `vaqtincha` bilan bir scope'da), yoki qiymatlarni `String` sifatida saqlash.

### Variance jadvali

Rustonomicon jadvali (qisqartirilgan): `&'a T` `'a` va T bo'yicha covariant; `&'a mut T` `'a` bo'yicha covariant, T bo'yicha invariant; `Box<T>` va `Vec<T>` covariant; `Cell<T>` va `UnsafeCell<T>` invariant; `*const T` covariant, `*mut T` invariant; `fn(T) -> U` T bo'yicha **contravariant** (subtype munosabati teskari bo'ladi: `fn(&'qisqa str)` ni `fn(&'static str)` o'rnida ishlatish mumkin, chunki u kamroq talab qiladi), U bo'yicha covariant. Amaliyotda jadvalni yodlash shart emas. Quyidagi fikrni eslang: **nimadir o'qilsa covariant (uzun qisqa o'rniga yaraydi), yozilsa invariant (aks holda qisqa qiymat uzoq joyga kirib qoladi)**. Variance xato xabarlarida odatda `requires that ... is borrowed for 'static` yoki `lifetime may not live long enough` ko'rinishida chiqadi.

```mermaid
flowchart LR
    subgraph COV["Covariant: &'a T"]
        direction TB
        L1["'static"] -->|"o'rniga ishlatiladi"| S1["'qisqa"]
    end
    subgraph INV["Invariant: &mut Vec<&'a str>"]
        direction TB
        L2["'static"] -. "ishlatib bo'lmaydi" .-> S2["'qisqa"]
    end
```

## Misol: static konfiguratsiya va thread uchun qiymat

Servis boshida bir marta o'qiladigan nomlar jadvali `&'static str` bo'lib butun dastur davomida ulashiladi, har bir thread esa o'zining egalik qiladigan ma'lumotini oladi:

```rust run
use std::thread;

static HOLATLAR: [&str; 3] = ["faol", "kutilmoqda", "o'chiq"];

fn holat_nomi(kod: usize) -> &'static str {
    HOLATLAR.get(kod).copied().unwrap_or("noma'lum")
}

fn main() {
    let qurilmalar = vec![(String::from("truck-12"), 0), (String::from("van-4"), 2)];

    let mut handlar = Vec::new();
    for (nom, kod) in qurilmalar {
        handlar.push(thread::spawn(move || format!("{nom}: {}", holat_nomi(kod))));
    }

    for h in handlar {
        println!("{}", h.join().unwrap());
    }
    println!("{}", holat_nomi(7));
}
```

```text
truck-12: faol
van-4: o'chiq
noma'lum
```

Thread'ga ikkita turli `'static` qiymat kirdi: `nom` (`String`, owned, shuning uchun `String: 'static`) va `holat_nomi` funksiyasi (u hech narsadan qarz olmaydi, natijasi `&'static str`). Closure `move` bilan `nom` va `kod`ni ko'chirdi. `qurilmalar` Vec `for` siklida iste'mol qilingan (15-dars). `HOLATLAR.get(kod).copied().unwrap_or(..)` indeks chegaradan chiqsa panic emas, `"noma'lum"` beradi. Threadlar ketma-ket `join` qilingani uchun chiqish tartibi sobit.

## Qachon qo'llamaslik kerak

`'static`ni xatoni yo'qotish uchun qo'ymang: lokal qiymatga `&'static` bo'lmaydi, va compiler `help` da `'static` taklif qilsa ham, ko'pincha bu "uncommon" tuzatish (xabarning o'zi shunday yozadi): odatiy yechim egalik bilan qaytarish.

`Box::leak` har safar xotirani qaytarib bo'lmaydigan qiladi. Dastur boshida bir marta o'qiladigan konfiguratsiya uchun maqbul; so'rov boshiga chaqirilsa xotira oqadi va servis asta-sekin to'ladi.

`T: 'static` bound'ini o'z API'ingizga keraksiz qo'shmang: u chaqiruvchini reference berishdan to'sadi. Bu faqat qiymat boshqa thread yoki task'ga o'tadigan joylarda (spawn, bounded kesh) ma'noli. Aks holda `T` yoki `T: 'a` yetadi.

Variance'ni "o'zgartirish" mumkin emas: `PhantomData` bilan boshqariladi (unsafe darslari). Oddiy kodda variance xatolari "garchi to'g'ridek ko'rinsa ham compiler rad etadi" ko'rinishida chiqadi; yechim odatda tipni soddalashtirish (reference o'rniga egalik qiladigan qiymat) bo'ladi.

## Boshqa tillar bilan: "uzoq yashash"

- **TypeScript/Node.js:** module darajasidagi `const` dastur davomida yashaydi, GC uni hech qachon yig'maydi: Rust'ning `static` ga o'xshash. Closure'lar atrofni avtomatik ushlaydi: `setTimeout(() => console.log(nom))` har doim ishlaydi, chunki GC `nom`ni ushlab turadi. Rust'da bu `move` va `'static` bilan aniq yoziladi.
- **Go:** `go func() { fmt.Println(nom) }()` closure `nom`ni ushlaydi, escape analysis uni heap'ga ko'chiradi. Xavfsiz, lekin ajratma yashirin; ma'lumot poygasi bo'lishi mumkin (Rust'da bunga tip tizimi to'sqinlik qiladi).
- **C++:** `std::thread` lambda'si lokal'ga reference ushlasa va thread uzoq yashasa, UB. Rust E0373 bilan to'xtatadi.
- **C:** thread'ga lokal pointer uzatish tipik xato manbai. Rust'da shu xatoning o'zi compile xatosi.

## Xulosa

- `&'static T` butun dastur davomida yaroqli reference (literal, `static`, `Box::leak`); `T: 'static` esa tip ichida qisqa umrli reference yo'qligini bildiradi, qiymat dastur oxirigacha yashashini emas. Egalik qiladigan tiplar mos.
- `thread::spawn` `'static` closure talab qiladi: E0373 ni `move` bilan (yoki kerakli qiymatlarni clone qilib) tuzating; scoped thread'lar (49-dars) alternativ.
- Outlives bound `'b: 'a` "`'b` kamida `'a` kabi uzoq yashaydi"; "lifetime may not live long enough" xatosining `help`ida tez-tez chiqadi.
- Subtyping: `'long <: 'short`, shuning uchun uzoq lifetime qisqa o'rniga yaraydi. `&'a T` covariant (o'qish), `&mut T` esa T bo'yicha invariant (yozish): bu `&mut Vec<&'static str>` ga qisqa reference kirib qolishini to'sadi.
- `'static`ni xatoni o'chirish uchun qo'ymang: odatda to'g'ri tuzatish egalik bilan qaytarish yoki qiymatni ko'chirish.
