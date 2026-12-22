---
n: 48
slug: deref-drop-cow
title: "Deref, Drop tartibi va Cow"
summary: "Deref va deref coercion (&String nega &str ga aylanadi), Drop qaysi tartibda ishlaydi va E0040/E0184 xatolari, let _ bilan let _name farqi, hamda Cow<str> bilan keraksiz nusxalashdan qochish."
duration: 45
sources:
  - id: rust-std
    note: "std::ops::Deref, DerefMut va Drop trait hujjatlari; std::borrow::Cow va ToOwned hujjatlari (Borrowed/Owned, to_mut, into_owned)"
  - id: rust-ref
    note: "Destructors bo'limi: drop tartibi (lokal o'zgaruvchilar teskari, struct maydonlari e'lon tartibida) va Type coercions bo'limi: deref coercion"
  - id: api-guidelines
    note: "Predictability bo'limi: C-DEREF (faqat smart pointer'lar Deref va DerefMut'ni amalga oshiradi)"
quiz:
  - q: "`fn shout(text: &str)` va `let owned = String::from(\"ab\");` bor. `shout(&owned)` nega ishlaydi?"
    options:
      - "Compiler String'ni yashirincha klonlab, klondan &str yasaydi"
      - "&String va &str bir xil tipning ikki xil yozilishi, xolos"
      - "Deref coercion: &String nusxasiz, avtomatik &str ga aylanadi"
      - "shout aslida generic bo'lib, istalgan reference tipini qabul qiladi"
    answer: 2
    explain: "Compiler &T ni &U ga o'zgartiradi, agar T: Deref<Target = U> bo'lsa. String uchun Target = str. Bu faqat reference'lar uchun ishlaydi va nusxa yo'q: &String va &str bir xil heap baytlarga ishora qiladi. Zanjir ham ishlaydi: &Box<String> -> &String -> &str."
  - q: "Quyidagi kod qanday tartibda chop etadi? `let _a = Probe(\"a\"); let _b = Probe(\"b\");` (Probe Drop'da nomini chop etadi) blok oxirida."
    options:
      - "a, keyin b: drop e'lon qilingan tartibda, navbat kabi ketadi"
      - "Tartib aniqlanmagan: compiler uni har build'da o'zicha tanlaydi"
      - "Faqat b drop qilinadi: a undan oldin e'lon qilingani uchun qoladi"
      - "b, keyin a: lokal o'zgaruvchilar e'longa teskari tartibda drop bo'ladi"
    answer: 3
    explain: "Reference: drop scope'idagi o'zgaruvchilar e'lon tartibiga teskari tartibda drop qilinadi (stack kabi). Struct maydonlari esa e'lon tartibida, Vec elementlari ham ketma-ket (birinchisidan boshlab). Bu RAII'da bog'liqliklar to'g'ri tartibda yopilishini ta'minlaydi."
  - q: "`let _ = make_guard();` va `let _guard = make_guard();` ning farqi nima?"
    options:
      - "Farqi yo'q: ikkalasi ham qiymatni blok oxirigacha ushlab turadi"
      - "`_` qiymatni darhol drop qiladi, `_guard` blok oxirigacha saqlaydi"
      - "Birinchisi kompilyatsiya bo'lmaydi: `_` ga guard tipini bog'lab bo'lmaydi"
      - "Ikkinchisi darhol drop qiladi, chunki `_guard` nomi ishlatilmagan"
    answer: 1
    explain: "`_` pattern'i hech narsaga bog'lanmaydi, shuning uchun ifoda natijasi (vaqtinchalik qiymat) statement oxirida drop bo'ladi. `_guard` oddiy o'zgaruvchi (faqat 'ishlatilmagan' ogohlantirishini o'chiradi), shuning uchun blok oxirigacha yashaydi. Lock guard va log guard'lar bilan bu muhim xato manbai."
  - q: "`g.drop();` (g: Guard, Guard: Drop) nega E0040 beradi va qanday to'g'ri chaqiriladi?"
    options:
      - "Qo'lda chaqiruv ikki marta drop'ga olib kelardi; `drop(g)` chaqiriladi"
      - "drop private metod; uni faqat o'z moduli ichidan chaqirish mumkin"
      - "drop `&mut self` oladi, shuning uchun `g` ni `let mut` qilish kifoya"
      - "Guard Clone emas; avval clone qilib, `g.clone().drop()` chaqiriladi"
    answer: 0
    explain: "Drop::drop(&mut self) faqat compiler tomonidan chaqiriladi: qo'lda chaqirilsa, qiymat keyin yana avtomatik drop bo'lib, tozalash ikki marta ishlab ketardi. Erta drop uchun std::mem::drop(x) ishlatiladi: bu oddiy funksiya, argumentni qiymat sifatida oladi (egalik ko'chadi) va uni scope oxirida drop qiladi, ya'ni darhol. Egalik ko'chgani uchun ikkinchi drop bo'lmaydi."
  - q: "`fn normalize(raw: &str) -> Cow<'_, str>` qaysi holatda Cow::Borrowed qaytarishi mantiqli?"
    options:
      - "Har doim: Borrowed qaytarish mumkin, chunki natija `raw` dan olinadi"
      - "Faqat bo'sh matnda, chunki boshqa matnni qarzga olib bo'lmaydi"
      - "Hech qachon: Cow faqat egalik qilingan String'ni saqlay oladi"
      - "Matn allaqachon me'yorda bo'lsa: nusxa va allocation kerak emas"
    answer: 3
    explain: "Cow (clone-on-write) ikkala holatni bitta tipda ifodalaydi: Borrowed(&str) yoki Owned(String). Funksiya kirishni o'zgartirmasa, Borrowed qaytarib allocation'dan qochadi; o'zgartirish kerak bo'lsagina yangi String yaratib, Cow::Owned qaytaradi."
  - q: "Nega `struct Plate(String)` uchun `impl Deref<Target = String>` qilish tavsiya etilmaydi?"
    options:
      - "Deref faqat Vec va Box kabi heap'dagi kolleksiyalar uchun ruxsat etilgan"
      - "Deref faqat smart pointer uchun: newtype'da String metodlari ochiladi"
      - "Kompilyatsiya bo'lmaydi: newtype ichidagi tipni Target qilib bo'lmaydi"
      - "Sekinlashadi: har bir metod chaqiruvida String runtime'da qayta klonlanadi"
    answer: 1
    explain: "Rust API Guidelines (C-DEREF): Deref faqat smart pointer'lar uchun. Deref metod chaqiruvi bilan o'zaro ta'sirlashadi (auto-deref): Plate o'zining va String'ning barcha metodlariga ega bo'lib ko'rinadi. Bu newtype'ning maqsadini (tipni cheklash) buzadi. Kerakli metodlarni qo'lda yozing yoki AsRef<str> amalga oshiring."
task:
  title: "Drop log'i va Cow bilan normallashtirish"
  prompt: |
    Servisda resurs guard'lari va holat matnlarini normallashtirish kerak. Starter kompilyatsiya bo'ladi, lekin testlar yiqiladi. Testlarga va imzolarga tegmang.

    1. `Guard`: yaratilganda hech narsa yozmaydi, drop bo'lganda umumiy logga `"close {name}"` qo'shadi. `Drop` ni amalga oshiring.
    2. `normalize_status(raw)`: bo'sh joylarni olib tashlab, kichik harfga o'tkazadi. Agar matn allaqachon me'yorda bo'lsa (bo'sh joysiz va katta harfsiz), nusxa olmasdan `Cow::Borrowed` qaytarsin, aks holda `Cow::Owned`.
  lang: rust
  starter: |
    use std::borrow::Cow;
    use std::cell::RefCell;
    use std::rc::Rc;

    type Log = Rc<RefCell<Vec<String>>>;

    struct Guard {
        log: Log,
        name: &'static str,
    }

    impl Guard {
        fn new(log: &Log, name: &'static str) -> Guard {
            Guard {
                log: Rc::clone(log),
                name,
            }
        }
    }

    // TODO: impl Drop for Guard: logga "close {name}" qo'shing

    fn normalize_status(raw: &str) -> Cow<'_, str> {
        // TODO: me'yorda bo'lsa Borrowed, aks holda Owned
        Cow::Owned(raw.to_string())
    }

    fn main() {
        let log: Log = Rc::new(RefCell::new(Vec::new()));
        {
            let _a = Guard::new(&log, "db");
            let _b = Guard::new(&log, "cache");
        }
        println!("{:?}", log.borrow());
        println!("{:?}", normalize_status("  ACTIVE "));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn drops_in_reverse_order() {
            let log: Log = Rc::new(RefCell::new(Vec::new()));
            {
                let _a = Guard::new(&log, "a");
                let _b = Guard::new(&log, "b");
                assert!(log.borrow().is_empty());
            }
            assert_eq!(*log.borrow(), vec!["close b", "close a"]);
        }

        #[test]
        fn vec_drops_front_to_back() {
            let log: Log = Rc::new(RefCell::new(Vec::new()));
            let guards = vec![Guard::new(&log, "x"), Guard::new(&log, "y")];
            drop(guards);
            assert_eq!(*log.borrow(), vec!["close x", "close y"]);
        }

        #[test]
        fn underscore_drops_immediately() {
            let log: Log = Rc::new(RefCell::new(Vec::new()));
            let _ = Guard::new(&log, "now");
            assert_eq!(log.borrow().len(), 1);
        }

        #[test]
        fn cow_borrows_when_clean() {
            assert!(matches!(normalize_status("active"), Cow::Borrowed(_)));
            assert!(matches!(normalize_status("  Active "), Cow::Owned(_)));
            assert_eq!(normalize_status("  IDLE"), "idle");
            assert_eq!(normalize_status(""), "");
        }
    }
  solution: |
    use std::borrow::Cow;
    use std::cell::RefCell;
    use std::rc::Rc;

    type Log = Rc<RefCell<Vec<String>>>;

    struct Guard {
        log: Log,
        name: &'static str,
    }

    impl Guard {
        fn new(log: &Log, name: &'static str) -> Guard {
            Guard {
                log: Rc::clone(log),
                name,
            }
        }
    }

    impl Drop for Guard {
        fn drop(&mut self) {
            self.log.borrow_mut().push(format!("close {}", self.name));
        }
    }

    fn normalize_status(raw: &str) -> Cow<'_, str> {
        let clean = !raw.is_empty()
            && raw.trim() == raw
            && !raw.chars().any(|c| c.is_uppercase());
        if clean || raw.is_empty() {
            Cow::Borrowed(raw)
        } else {
            Cow::Owned(raw.trim().to_lowercase())
        }
    }

    fn main() {
        let log: Log = Rc::new(RefCell::new(Vec::new()));
        {
            let _a = Guard::new(&log, "db");
            let _b = Guard::new(&log, "cache");
        }
        println!("{:?}", log.borrow());
        println!("{:?}", normalize_status("  ACTIVE "));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn drops_in_reverse_order() {
            let log: Log = Rc::new(RefCell::new(Vec::new()));
            {
                let _a = Guard::new(&log, "a");
                let _b = Guard::new(&log, "b");
                assert!(log.borrow().is_empty());
            }
            assert_eq!(*log.borrow(), vec!["close b", "close a"]);
        }

        #[test]
        fn vec_drops_front_to_back() {
            let log: Log = Rc::new(RefCell::new(Vec::new()));
            let guards = vec![Guard::new(&log, "x"), Guard::new(&log, "y")];
            drop(guards);
            assert_eq!(*log.borrow(), vec!["close x", "close y"]);
        }

        #[test]
        fn underscore_drops_immediately() {
            let log: Log = Rc::new(RefCell::new(Vec::new()));
            let _ = Guard::new(&log, "now");
            assert_eq!(log.borrow().len(), 1);
        }

        #[test]
        fn cow_borrows_when_clean() {
            assert!(matches!(normalize_status("active"), Cow::Borrowed(_)));
            assert!(matches!(normalize_status("  Active "), Cow::Owned(_)));
            assert_eq!(normalize_status("  IDLE"), "idle");
            assert_eq!(normalize_status(""), "");
        }
    }
  solutionNotes: |
    - `impl Drop for Guard` ichida `self.log.borrow_mut().push(..)`: `Drop::drop` `&mut self` oladi, log esa `Rc<RefCell<..>>` orqali umumiy. Drop ichida panic'dan qoching: unwinding paytida ikkinchi panic dasturni abort qilishi mumkin (hujjat: 'double panic').
    - Tartib testlari Reference qoidalarini tasdiqlaydi: lokal o'zgaruvchilar teskari (`b`, keyin `a`), Vec elementlari ketma-ket (`x`, keyin `y`), `let _ = ...` esa qiymatni statement oxirida drop qiladi, shuning uchun log darhol 1 yozuvga ega.
    - `normalize_status` da me'yor sharti: bo'sh joysiz chekka (`trim() == raw`) va katta harfsiz. Bu holatda `Cow::Borrowed(raw)`: allocation yo'q. Aks holda `trim().to_lowercase()` yangi `String` yaratadi (`Cow::Owned`). Bo'sh matn ham o'zgarmaydi, shuning uchun `Borrowed`.
    - Natijaning `Cow<'_, str>` lifetime'i `raw` ga bog'liq (Borrowed holatda), shuning uchun `'_` elision qoidasi (17-dars) to'g'ri.
  checklist:
    - "`Drop for Guard` logga `close {name}` yozadi va panic qilmaydi"
    - "Drop tartibi testlari o'tadi: lokal teskari, Vec ketma-ket"
    - "`normalize_status` me'yordagi matnda `Cow::Borrowed` qaytaradi (allocation yo'q)"
    - "O'zgartirish kerak bo'lganda `Cow::Owned` va natija kichik harfli, trim qilingan"
    - "Barcha testlar o'tadi"
---

## Muammo

Bu darsdagi uchta mexanizm bir-biriga bog'liq emasdek ko'rinadi, lekin ularning umumiy ildizi bor: ular qiymat "o'zi emas, boshqa narsaga ishora qilishi" va "qachon tozalanishi" bilan bog'liq. Birinchi savol: `String` ni `&str` kutadigan funksiyaga bergan paytingizda nima uchun hech qanday konversiya yozmadingiz? Ikkinchi: `Mutex` qulfi, fayl yoki ma'lumotlar bazasi connection'i qachon va qaysi tartibda yopiladi? Uchinchi: matnni normallashtiradigan funksiya ko'pincha hech narsani o'zgartirmaydi, lekin har safar yangi `String` yasasa, bu keraksiz allocation emasmi?

Javoblar: `Deref` (va deref coercion), `Drop` (va aniq tartib qoidalari), `Cow` (clone-on-write). Bu mexanizmlarni bilmaslik uch xil xatoga olib keladi: "nega bu tip ishlayapti" tushunmaslik, resurslar noto'g'ri tartibda yoki erta yopilishi (`let _ = lock()`), va hamma joyda ortiqcha `to_string()`/`clone()`.

## Asosiy g'oya

### Deref va deref coercion

`Deref` trait'i `*x` operatorining ma'nosini belgilaydi. `impl Deref for P { type Target = T; fn deref(&self) -> &T }` bo'lsa, `P` ni "T ga ishora qiluvchi pointer" sifatida ishlatish mumkin. Standart kutubxonada ularning hammasi smart pointer: `Box<T>`, `Rc<T>`, `Arc<T>`, `String` (`Target = str`), `Vec<T>` (`Target = [T]`), `Cow<T>`.

Muhim narsa: deref coercion. Compiler `&T` ni `&U` ga avtomatik o'zgartiradi, agar `T: Deref<Target = U>` bo'lsa (Reference "Type coercions"). Bu argumentlarda, `let` annotatsiyasida va metod chaqiruvlarida ishlaydi va zanjirlanadi: `&Box<String>` -> `&String` -> `&str`. Shu sababli `fn shout(text: &str)` ga `&String`, `&Box<String>` yoki `&Rc<String>` ni bera olasiz. `&mut` uchun `DerefMut` kerak. Va hech qanday nusxa olinmaydi: faqat reference qayta talqin qilinadi. Metod chaqiruvida compiler `x.len()` ni `x`, `*x`, `**x`... tipida qidiradi (auto-deref): `vec.len()` aslida `[T]::len`, chunki `Vec<T>` slice'ga deref qiladi.

Deref faqat ma'lum yo'nalishda ishlaydi: `&String` -> `&str`, teskarisi emas. Teskari yo'nalish kerak bo'lsa, aniq konversiya yoziladi (`String::from`, `to_string()`, `to_owned()`, 27-dars): nusxa olish yashirin bo'lmasligi kerak, chunki u allocation demak. Deref coercion esa faqat reference'ni qayta talqin qiladi, heap'ga tegmaydi. Va u faqat smart pointer'lar uchun mo'ljallangan: Rust API Guidelines (C-DEREF) "Deref va DerefMut faqat smart pointer'lar tomonidan amalga oshiriladi" deydi, chunki ular metod qidirish bilan chambarchas bog'liq. `struct Plate(String)` ga `Deref<Target = String>` bersangiz, `Plate` String'ning hamma metodiga ega bo'lib qoladi (inheritance kabi): newtype'ning asosiy foydasi (tipni cheklash, kafolat) yo'qoladi.

### Drop va tartib

`Drop::drop(&mut self)` qiymat scope'dan chiqayotganda compiler tomonidan chaqiriladi: resurslarni yopish, log yozish, lock qo'yib yuborish. Reference "Destructors" tartibni belgilaydi:

- Lokal o'zgaruvchilar e'lon qilinishiga teskari tartibda drop bo'ladi (oxirgi e'lon qilingan birinchi).
- Struct maydonlari e'lon tartibida, tuple elementlari ketma-ket, enum variantining maydonlari e'lon tartibida.
- `Vec` elementlari birinchisidan boshlab.
- Vaqtinchalik qiymatlar (temporaries) o'z statement'i tugaganda, yaratilishiga teskari tartibda.
- Qiymat ko'chirilgan (move) bo'lsa, eski joyda drop bo'lmaydi, yangi egasida bo'ladi.

Drop'ni qo'lda chaqirib bo'lmaydi: `g.drop()` E0040. Erta yopish kerak bo'lsa `drop(g)` (`std::mem::drop`) ishlatiladi: u qiymatni argument sifatida ko'chirib oladi va funksiya tugaganda drop qiladi.

### Cow: faqat kerak bo'lganda nusxa

`Cow<'a, B>` (clone-on-write) ikki holatli enum: `Borrowed(&'a B)` yoki `Owned(<B as ToOwned>::Owned)`. `Cow<str>` uchun: `Borrowed(&str)` yoki `Owned(String)`. U `Deref` orqali `B` ga o'xshab ishlatiladi (`&*cow`: `&str`), `to_mut()` kerak bo'lsa nusxa yasab o'zgartiriladigan `&mut` beradi (Borrowed bo'lsa Owned ga aylantiradi), `into_owned()` egalik bilan qiymatni oladi. Funksiya "ko'pincha kirishni qaytaraman, ba'zan o'zgartiraman" holatida `Cow<'_, str>` qaytarsa, ko'p chaqiruvda allocation bo'lmaydi.

## Chuqurroq: Drop bilan bog'liq uchta xato

### E0040: drop() ni qo'lda chaqirish

Bu kod kompilyatsiya bo'lmaydi:

```rust
struct Guard(&'static str);

impl Drop for Guard {
    fn drop(&mut self) {
        println!("drop {}", self.0);
    }
}

fn main() {
    let g = Guard("log");
    g.drop();
}
```

```text
error[E0040]: explicit use of destructor method
  --> src/main.rs:11:7
   |
11 |     g.drop();
   |       ^^^^ explicit destructor calls not allowed
   |
help: consider using `drop` function
   |
11 -     g.drop();
11 +     drop(g);
   |
```

Nega taqiqlangan: `g.drop()` dan keyin compiler baribir `g` ni scope oxirida avtomatik drop qiladi, ya'ni destruktor ikki marta ishlardi (double free). `drop(g)` esa `g` ni funksiyaga ko'chiradi: egalik ketadi, scope oxirida drop qilinadigan narsa qolmaydi. Compiler tavsiyasi aynan shu.

### E0184: Copy va Drop bir vaqtda mumkin emas

```rust
#[derive(Clone, Copy)]
struct Handle(u32);

impl Drop for Handle {
    fn drop(&mut self) {
        println!("close {}", self.0);
    }
}

fn main() {
    let _h = Handle(1);
}
```

Bu kod ham kompilyatsiya bo'lmaydi:

```text
error[E0184]: the trait `Copy` cannot be implemented for this type; the type has a destructor
 --> src/main.rs:2:8
  |
1 | #[derive(Clone, Copy)]
  |                 ---- in this derive macro expansion
2 | struct Handle(u32);
  |        ^^^^^^ `Copy` not allowed on types with destructors
  |
note: destructor declared here
 --> src/main.rs:5:5
  |
5 |     fn drop(&mut self) {
  |     ^^^^^^^^^^^^^^^^^^
```

`Copy` qiymatni bit-bit nusxalaydi, har bir nusxa mustaqil yashaydi va ularning har biri drop bo'lsa, resurs ko'p marta yopilardi (masalan, bitta fayl deskriptori). Shuning uchun destruktorli tip `Copy` bo'la olmaydi (11-dars). Resursga ega tipni nusxalash kerak bo'lsa, `Clone` ni qo'lda yozing (yangi resurs ochadi).

### E0509: Drop'li tipdan maydonni olib chiqib bo'lmaydi

Uchinchi xato oldingi ikkitasidan nozikroq. Struct'ga `Drop` yozsangiz, uni parchalab (maydonni ko'chirib) bo'lmaydi: chunki `drop(&mut self)` ishga tushganda barcha maydonlar joyida bo'lishi shart. Bu kod kompilyatsiya bo'lmaydi:

```rust
struct Session {
    token: String,
}

impl Drop for Session {
    fn drop(&mut self) {
        println!("sessiya yopildi");
    }
}

fn into_token(s: Session) -> String {
    s.token
}

fn main() {
    println!("{}", into_token(Session { token: "abc".to_string() }));
}
```

```text
error[E0509]: cannot move out of type `Session`, which implements the `Drop` trait
  --> src/main.rs:12:5
   |
12 |     s.token
   |     ^^^^^^^
   |     |
   |     cannot move out of here
   |     move occurs because `s.token` has type `String`, which does not implement the `Copy` trait
   |
help: consider cloning the value if the performance cost is acceptable
   |
12 |     s.token.clone()
   |            ++++++++
```

Xato aniq: `s.token` ni ko'chirsak, `s` qisman bo'sh qoladi, shundan keyin `Drop::drop` yarim yaroqsiz qiymatda ishlashga to'g'ri kelardi. Compiler `clone()` ni tavsiya qiladi, lekin u keraksiz nusxa. Yaxshiroq yo'l: maydonni almashtirib olish. `std::mem::take(&mut s.token)` (19-dars) `token` o'rniga bo'sh `String` qo'yib, eskisini qaytaradi, `s` esa to'liq qoladi va oxirida odatdagidek drop bo'ladi:

```rust run
struct Session {
    token: String,
}

impl Drop for Session {
    fn drop(&mut self) {
        println!("sessiya yopildi");
    }
}

fn into_token(mut s: Session) -> String {
    std::mem::take(&mut s.token)
}

fn main() {
    println!("{}", into_token(Session { token: "abc".to_string() }));
}
```

```text
sessiya yopildi
abc
```

Tartibga e'tibor bering: `into_token` qaytib kelganda `s` drop bo'ldi ("sessiya yopildi" chiqdi), shundan keyingina `println!` natijani chop etdi. Maydon `Option<String>` bo'lsa, `s.token.take()` xuddi shu ishni qiladi va "olib bo'lingan" holatni (`None`) tipda ifodalaydi. Bu naqsh Drop'li guard'lardan ichidagi resursni olib chiqish kerak bo'lganda (masalan, `commit(self)` metodi) tez-tez uchraydi.

### let _ va let _name

Eng ko'p uchraydigan Drop xatosi: guard'ni `_` ga bog'lash. `let _ = expr;` qiymatni hech narsaga bog'lamaydi, shuning uchun u statement oxirida darhol drop bo'ladi. `let _guard = expr;` esa oddiy o'zgaruvchi, blok oxirigacha yashaydi (pastdagi misolning 3-qismi buni ko'rsatadi). `Mutex` qulfi, log span'i kabi "scope davomida ushlab turish kerak" guard'larda `let _ = lock()` qulfni darhol qo'yib yuboradi va himoyasiz kodni qoldiradi.

## Misol: tartib, coercion va Cow

Birinchi misol drop tartibining barcha qoidalarini ko'rsatadi.

```rust run
struct Probe(&'static str);

impl Drop for Probe {
    fn drop(&mut self) {
        println!("  drop {}", self.0);
    }
}

struct Pair {
    first: Probe,
    second: Probe,
}

fn make(name: &'static str) -> Probe {
    println!("  yaratildi {name}");
    Probe(name)
}

fn main() {
    println!("1) lokal o'zgaruvchilar:");
    {
        let _a = Probe("a");
        let _b = Probe("b");
        let _c = Probe("c");
    }

    println!("2) struct maydonlari:");
    {
        let p = Pair {
            first: Probe("p.first"),
            second: Probe("p.second"),
        };
        println!("  {} {}", p.first.0, p.second.0);
    }

    println!("3) _ va _nom:");
    {
        let _ = make("underscore");
        let _kept = make("kept");
        println!("  blok oxiri");
    }

    println!("4) vektor va qo'lda drop:");
    {
        let v = vec![Probe("v0"), Probe("v1")];
        let early = Probe("early");
        drop(early);
        println!("  v.len() = {}", v.len());
    }
}
```

```text
1) lokal o'zgaruvchilar:
  drop c
  drop b
  drop a
2) struct maydonlari:
  p.first p.second
  drop p.first
  drop p.second
3) _ va _nom:
  yaratildi underscore
  drop underscore
  yaratildi kept
  blok oxiri
  drop kept
4) vektor va qo'lda drop:
  drop early
  v.len() = 2
  drop v0
  drop v1
```

Natijani qoidalar bilan solishtiramiz. (1) uchta o'zgaruvchi e'lon tartibiga teskari: c, b, a. (2) struct maydonlari e'lon tartibida: `first`, keyin `second`. (3) `let _ = make("underscore")` qiymatni statement oxirida darhol drop qildi (ya'ni "yaratildi" dan keyin "drop" darrov), `_kept` esa "blok oxiri" dan keyin chop etildi. Shu tafovut guard'lar uchun muhim. (4) `drop(early)` qiymatni erta yopdi, `Vec` elementlari esa blok oxirida birinchisidan boshlab: `v0`, `v1`.

Ikkinchi misol `Deref`, deref coercion va `Cow` ni birlashtiradi. `Tracked` o'z `Deref`/`DerefMut` ni amalga oshiradi va `DerefMut` qachon chaqirilishini sanaydi.

```rust run
use std::borrow::Cow;
use std::ops::{Deref, DerefMut};

// Smart pointer: qiymatni o'rab, ichidagini Deref orqali ko'rsatadi
struct Tracked<T> {
    value: T,
    writes: u32,
}

impl<T> Deref for Tracked<T> {
    type Target = T;

    fn deref(&self) -> &T {
        &self.value
    }
}

impl<T> DerefMut for Tracked<T> {
    fn deref_mut(&mut self) -> &mut T {
        self.writes += 1;
        &mut self.value
    }
}

fn shout(text: &str) -> String {
    text.to_uppercase()
}

fn total(speeds: &[f32]) -> f32 {
    speeds.iter().sum()
}

// Cow: o'zgarish kerak bo'lmasa nusxa olmaydi
fn normalize_plate(raw: &str) -> Cow<'_, str> {
    let clean = raw
        .chars()
        .all(|c| c.is_ascii_uppercase() || c.is_ascii_digit() || c == '-');
    if clean {
        Cow::Borrowed(raw)
    } else {
        Cow::Owned(raw.trim().to_uppercase().replace(' ', "-"))
    }
}

fn describe(c: &Cow<'_, str>) -> &'static str {
    match c {
        Cow::Borrowed(_) => "borrowed",
        Cow::Owned(_) => "owned",
    }
}

fn main() {
    // Deref coercion zanjiri
    let owned = String::from("ab-101");
    let boxed = Box::new(String::from("cd-202"));
    println!("{} {}", shout(&owned), shout(&boxed));
    let v = vec![60.0, 75.5];
    println!("{}", total(&v));

    // O'z Deref'imiz
    let mut t = Tracked {
        value: vec![1, 2, 3],
        writes: 0,
    };
    println!("len={} first={:?}", t.len(), t.first());
    t.push(4);
    t.push(5);
    println!("{:?} deref_mut chaqirildi: {}", *t, t.writes);

    // Cow
    for raw in ["AB-101", " cd 202 "] {
        let plate = normalize_plate(raw);
        println!("{raw:?} -> {plate:?} ({})", describe(&plate));
    }
    let mut c = Cow::Borrowed("AB-101");
    c.to_mut().push_str("/T");
    println!("{c} ({})", describe(&c));
    let s: String = c.into_owned();
    println!("{s}");
}
```

```text
AB-101 CD-202
135.5
len=3 first=Some(1)
[1, 2, 3, 4, 5] deref_mut chaqirildi: 2
"AB-101" -> "AB-101" (borrowed)
" cd 202 " -> "CD-202" (owned)
AB-101/T (owned)
AB-101/T
```

`shout(&owned)` va `shout(&boxed)` ikkala holatda ham `&str` kutadigan funksiyaga o'tdi: `&String` bir bosqichli, `&Box<String>` ikki bosqichli deref coercion (`&Box<String>` -> `&String` -> `&str`). `total(&v)` da `&Vec<f32>` `&[f32]` ga aylandi. `Tracked<Vec<i32>>` uchun `t.len()` va `t.first()` o'qiydi, shuning uchun `Deref` ishlatiladi; `t.push(..)` `&mut Vec` talab qiladi, shuning uchun `DerefMut` chaqiriladi va ikki marta `writes` oshdi. Bu metod qidirish compiler tomonidan avtomatik tanlanishini ko'rsatadi. `Cow` qismida `AB-101` allaqachon me'yorda, shuning uchun nusxasiz `Borrowed`; ` cd 202 ` esa normallashtirishga muhtoj, shuning uchun `Owned`. `to_mut()` `Borrowed` ni `Owned` ga aylantirdi (nusxa shu yerda olindi), `into_owned()` esa `String` ni egalik bilan berdi.

## Qachon qo'llamaslik kerak

`Deref` ni merosxo'rlik o'rnida ishlatmang: `Deref` newtype'ga ichki tipning hamma metodlarini beradi va API'ni buzadi (C-DEREF). Newtype'ga kerakli metodlarni qo'lda yozing yoki `AsRef<str>` amalga oshiring (27-dars). Deref qaysi metod chaqirilayotganini yashiradi: katta kodbazada "bu metod qayerdan keldi" savoliga javob topish qiyinlashadi.

`Drop` ga uzoq yoki muvaffaqiyatsiz bo'lishi mumkin bo'lgan ishni (tarmoq so'rovi, disk flush) qo'ymang: u xato qaytara olmaydi, va unwinding paytida panic qilsa dastur abort bo'lishi mumkin (hujjat "double panic" ni eslatadi). Xato qaytaradigan `close(self) -> Result` metodi va Drop'da "yopilmagan bo'lsa urinib ko'raman" naqshi yaxshiroq. Drop kafolatlangan emas: `mem::forget`, Rc sikllari (47-dars) yoki dasturning abort bo'lishi uni o'tkazib yuboradi, shuning uchun xavfsizlik muhim kodni faqat Drop'ga tayanmasdan loyihalang.

`Cow` har doim ham foyda bermaydi: agar deyarli har safar `Owned` ga o'tsangiz, qo'shimcha enum tekshiruvi va murakkablik bekor. Natija doim o'zgarsa `String` qaytaring, o'zgarmasa `&str` ni qabul qiling. `Cow<'_, str>` lifetime'i kirishga bog'liq, shuning uchun uni struct maydonida saqlash va uzoq yashatish uchun `into_owned()` qilish kerak bo'lishi mumkin.

## Boshqa tillar bilan: C++, Go va Python

`Drop` C++ destruktoriga (RAII) mos: scope oxirida, teskari tartibda. Farq: Rust'da destruktor ko'chirilgan (moved) qiymat uchun chaqirilmaydi va compiler "bu qiymat ko'chirildi" ni kuzatadi, C++'da moved-from ob'ekt ham destruktor ishlatadi. Go'da `defer` funksiya tugaganda ishlaydi (LIFO), lekin u dasturchi tomonidan har safar yozilishi kerak, tip esa o'zini tozalamaydi. Python'da `with` va `__exit__`, JavaScript'da `try/finally` (yoki `using`, `Symbol.dispose` yangi) shunday vazifani bajaradi; Rust'da esa tozalash tip bilan birga keladi va unutib bo'lmaydi.

Deref coercion C++ implicit konversiyalariga yaqin, lekin cheklangan: faqat reference'lar va faqat `Deref` amalga oshirgan tiplar uchun, shuning uchun kutilmagan konversiyalar ko'p emas. `Cow` Python'ning `str` immutable ob'ektlariga o'xshash g'oyaga ega (yangi ob'ekt faqat o'zgarganda), lekin Rust'da bu tipda aniq ko'rinadi, funksiya imzosidan o'qiladi.

## Xulosa

- `Deref` `*x` ni va deref coercion'ni belgilaydi: `&String` -> `&str`, `&Vec<T>` -> `&[T]`, `&Box<T>` -> `&T`, zanjirlanadi, nusxa yo'q. Faqat smart pointer'lar uchun (C-DEREF).
- `Drop` tartibi: lokal o'zgaruvchilar teskari, struct maydonlari e'lon tartibida, `Vec` elementlari birinchidan boshlab.
- `g.drop()` E0040: `drop(g)` ishlating. `Copy` va `Drop` birga bo'lmaydi (E0184).
- `let _ = guard()` qiymatni darhol drop qiladi, `let _guard = guard()` blok oxirigacha ushlab turadi: lock va span guard'larida shu farq muhim.
- `Cow<'_, str>` o'zgarish kerak bo'lmaganda `Borrowed` qaytaradi (allocation yo'q), kerak bo'lganda `Owned`; `to_mut()` nusxani kechiktiradi.
- Drop'ga xato qilishi mumkin ish qo'ymang va u kafolat emasligini (forget, sikllar, abort) unutmang.
