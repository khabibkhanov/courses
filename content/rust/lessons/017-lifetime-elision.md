---
n: 17
slug: lifetime-elision
title: "Lifetime elision qoidalari va struct'dagi reference'lar"
summary: "Nega ko'p funksiyalarda lifetime yozish shart emas: elision'ning uchta qoidasi va ular qayerda ishlamaydi. Reference saqlaydigan struct (struct Qator<'a>), impl<'a> va '_ yozuvi, metod natijasini &self'ga emas, 'a'ga bog'lash (E0515), E0106, E0597, E0505 xabarlari."
duration: 50
sources:
  - id: rust-ref
    note: "Lifetime elision bo'limi: funksiyalarda elision qoidalari (har elided kirish lifetime'i alohida, bitta kirish lifetime'i chiqishga beriladi, &self/&mut self lifetime'i chiqishga beriladi) va '_ placeholder"
  - id: rust-book
    note: "Ch. 10.3 Validating References with Lifetimes: Lifetime Annotations in Struct Definitions, Lifetime Elision, Lifetime Annotations in Method Definitions"
  - id: rust-nomicon
    note: "Lifetime Elision bo'limi: elision qoidalarining qisqacha bayoni va misollar"
quiz:
  - q: "Reference'ga ko'ra elision qoidalaridan qaysi biri to'g'ri?"
    options:
      - "Bir nechta kirish reference'i bo'lsa, chiqish lifetime'i birinchi parametrdan olinadi"
      - "Faqat bitta kirish lifetime'i bo'lsa, u barcha elided chiqish lifetime'lariga beriladi"
      - "Chiqish reference'i har doim `'static`"
      - "Elision faqat struct'larda ishlaydi"
    answer: 1
    explain: "Qoidalar: (1) har bir elided kirish lifetime'i alohida parametr bo'ladi; (2) aynan bitta kirish lifetime'i bo'lsa u chiqishga beriladi; (3) metodda receiver `&self` yoki `&mut self` bo'lsa, uning lifetime'i chiqishga beriladi. Hech biri mos kelmasa va chiqish lifetime'i bor bo'lsa E0106. Birinchi parametrni tanlash qoidasi yo'q."
  - q: |
      Qaysi funksiya imzosi lifetime annotatsiyasiz kompilyatsiya bo'ladi?
    options:
      - "`fn tanla(a: &str, b: &str) -> &str`"
      - "`fn yangi() -> &str`"
      - "`fn bosh(s: &str) -> &str`"
      - "`fn tanla(a: &str, b: &[u8]) -> &str`"
    answer: 2
    explain: "Faqat bitta kirish reference'i bor: 2-qoida uni chiqishga beradi. Birinchi va to'rtinchida ikkita kirish lifetime'i bor, qaysi biri chiqish ekani noaniq (E0106). Ikkinchisida kirish yo'q, chiqish reference'i hech narsadan olinmaydi (E0106)."
  - q: "`struct Qator { matn: &str }` nega kompilyatsiya bo'lmaydi va qanday tuzatiladi?"
    options:
      - "E0106: maydondagi reference'ga lifetime kerak: `Qator<'a>`, `&'a str`"
      - "E0382: matn struct'ga ko'chirilib ketadi, `matn: &mut str` yozish kerak"
      - "Struct maydonida reference bo'lishi mumkin emas, uni `String` qilish shart"
      - "`&str` Copy bo'lmagani uchun maydon bo'lolmaydi, `Box<str>` yozish kerak"
    answer: 0
    explain: "Struct maydonlarida elision yo'q: compiler struct qiymati qancha yashashi mumkinligini bilishi uchun lifetime parametri e'lon qilinadi. `Qator<'a>` 'bu Qator `'a` yashaydigan matnga bog'langan' degani, shuning uchun Qator manbadan uzoq yashay olmaydi."
  - q: |
      `impl<'a> Qator<'a> { fn nom(&self) -> &str { ... self.matn ... } }` metodidan qaytarilgan reference'ni `Qator` o'zi drop bo'lgandan keyin ishlatish mumkinmi?
    options:
      - "Mumkin: natija elision bo'yicha manbaning `'a` lifetime'iga bog'lanadi"
      - "Mumkin emas: elision qoidasi natijani `&self` lifetime'iga bog'lab qo'yadi"
      - "Mumkin emas: imzoda `-> &'a str` yozilsa ham natija Qator bilan o'ladi"
      - "Kompilyatsiya bo'ladi, lekin Qator drop bo'lgach run-time'da panic"
    answer: 1
    explain: "`-> &str` metodda `&self` lifetime'ini oladi: natija Qator yashaguncha yaroqli. Agar ma'lumot aslida manbadan (`'a`) kelsa, `-> &'a str` yozish natijani Qator'dan mustaqil, ancha moslashuvchan qiladi. Aks holda E0515 yoki E0597 chiqadi."
  - q: "`impl Qator<'_> { ... }` yozuvidagi `'_` nimani anglatadi?"
    options:
      - "Struct ichidagi reference hech qachon tugamaydi deb e'lon qiladi"
      - "`'static` ning qisqartmasi: struct faqat literal'ga qaraydi"
      - "Nomsiz lifetime: kompilyator uni o'zi chiqaradi, nom shart emas"
      - "Bu struct uchun lifetime tekshiruvini butunlay o'chirib qo'yadi"
    answer: 2
    explain: "`'_` - 'compiler chiqarsin' placeholder'i (anonim lifetime). Reference'ga ko'ra path'larda (`Qator<'_>`) uni yozish tavsiya etiladi, chunki `Qator` deb lifetime'ni yashirib yozish o'quvchiga ko'rinmaydi. Nomli `'a` natijani aniq bog'lash kerak bo'lganda ishlatiladi."
  - q: |
      Nega bu kod kompilyatsiya bo'lmaydi?

      ```rust
      let manba = String::from("truck-12;41.3");
      let q = Qator { matn: &manba };
      let yangi = manba;
      println!("{} {}", q.matn, yangi);
      ```
    options:
      - "E0382: `q` yaratilganda `manba` unga ko'chirilgan va yaroqsiz"
      - "E0597: `manba` `q` dan oldin drop bo'lib, yetarli yashamaydi"
      - "E0499: `q.matn` va `yangi` ikkita mutable borrow hosil qiladi"
      - "E0505: `q` hali ishlatiladi, qarz olingan `manba` ko'chirilmaydi"
    answer: 3
    explain: "Reference saqlaydigan struct manba ustida borrow ushlab turadi, xuddi `let r = &manba;` kabi. Qator yashaguncha (oxirgi ishlatilguncha) manbani ko'chirib, o'zgartirib yoki drop qilib bo'lmaydi. E0505: `cannot move out of `manba` because it is borrowed`."
task:
  title: "Reference saqlaydigan Paket struct'ini tuzating"
  prompt: |
    Starter kod KOMPILYATSIYA BO'LMAYDI. `Paket` telemetriya qatorini `&str` sifatida saqlaydi va undan qurilma nomini ajratib beradi. Starter ikkita xato beradi: struct maydonida lifetime yo'q (E0106) va `qurilma_nomi` funksiyasi lokal `Paket`ga bog'langan natijani qaytaradi (E0515).

    Vazifa: `Paket`ni lifetime parametri bilan e'lon qiling, `impl` blokini moslang va `qurilma` metodini shunday yozingki, natija `Paket`ga emas, asl qatorga (`xom`) bog'langan bo'lsin, shunda `qurilma_nomi` funksiyasi lokal `Paket`dan olingan nomni qaytara olsin. `.to_string()`/`clone` ishlatmang. Kutilgan chiqish: `truck-12`.
  lang: rust
  starter: |
    struct Paket {
        xom: &str,
    }

    impl Paket {
        fn yangi(xom: &str) -> Paket {
            Paket { xom }
        }

        fn qurilma(&self) -> &str {
            self.xom.split(';').next().unwrap_or("")
        }
    }

    fn qurilma_nomi(xom: &str) -> &str {
        let p = Paket::yangi(xom);
        p.qurilma()
    }

    fn main() {
        println!("{}", qurilma_nomi("truck-12;41.3;69.2"));
    }
  solution: |
    struct Paket<'a> {
        xom: &'a str,
    }

    impl<'a> Paket<'a> {
        fn yangi(xom: &'a str) -> Paket<'a> {
            Paket { xom }
        }

        fn qurilma(&self) -> &'a str {
            self.xom.split(';').next().unwrap_or("")
        }
    }

    fn qurilma_nomi(xom: &str) -> &str {
        let p = Paket::yangi(xom);
        p.qurilma()
    }

    fn main() {
        println!("{}", qurilma_nomi("truck-12;41.3;69.2"));
        assert_eq!(qurilma_nomi("a;b"), "a");
        assert_eq!(qurilma_nomi(""), "");
    }
  solutionNotes: |
    - `struct Paket<'a> { xom: &'a str }`: struct maydonida elision yo'q, lifetime parametri e'lon qilinadi. `Paket<'a>` qiymati `'a` dan uzoq yashay olmaydi.
    - `impl<'a> Paket<'a>` bloki `'a` ni e'lon qiladi va tipga beradi. `yangi(xom: &'a str)` kirish reference'ini struct parametriga bog'laydi.
    - `fn qurilma(&self) -> &str` elision qoidasi 3 bo'yicha natijani `&self` ga bog'laydi: `p` lokal bo'lgani uchun `qurilma_nomi` dan qaytarib bo'lmaydi (E0515). `-> &'a str` natijani `xom` ning asl lifetime'iga bog'laydi: `Paket` drop bo'lsa ham natija yaroqli.
    - Shu sababli ma'lumot struct maydonidan (`'a`) kelsa, metodda `&'a` qaytarish odatiy pattern. `&self` ga bog'langan natija faqat struct'ning o'zidan olingan (masalan, o'z `String` maydoni) ma'lumot uchun to'g'ri.
  checklist:
    - "`Paket<'a>` lifetime parametri bilan e'lon qilingan"
    - "`impl<'a> Paket<'a>` va `yangi(xom: &'a str)` moslangan"
    - "`qurilma` natijasi `&'a str`: `qurilma_nomi` lokal `Paket`dan olingan nomni qaytara oladi"
    - "`.to_string()` va clone ishlatilmagan, dastur `truck-12` chiqaradi"
---

## Muammo

16-darsdan keyin lifetime yozish og'ir ko'rinadi: har reference qaytaradigan funksiyaga `<'a>` qo'shish kerakmi? Aslida ko'pchilik funksiyalarda bunday annotatsiya yozmaysiz: `fn len(s: &str) -> usize`, `fn birinchi_soz(s: &str) -> &str`. Compiler yozilmagan lifetime'larni qoidalar bo'yicha o'zi to'ldiradi. Bu qoidalar **lifetime elision** deyiladi. Ularni bilmasangiz, ikki xil xato ko'rasiz: "nega bu yerda lifetime shart emas" (tushunmaslik) va "nega bu yerda shart" (E0106 xabari tushunarsiz).

Ikkinchi muammo: ma'lumotni qayta ishlayotganda ko'pincha qiymatga reference saqlaydigan tip kerak: parser, qator ko'rinishi, iterator. `struct Qator { matn: &str }` yozsangiz, compiler lifetime so'raydi. Bunday struct'ni yozish va uning metodlarida natijani to'g'ri bog'lash bu darsning asosiy ko'nikmasi. Ma'lumotni nusxalamasdan o'qish, haqiqiy kutubxonalarda (parser'lar, deserializer'lar) keng ishlatiladi.

## Asosiy g'oya

### Elision: uchta qoida

Reference elision'ni funksiya imzolarida aniqlaydi. Uni uchta qoida deb ifodalash mumkin (qoidalar funksiya parametrlari va qaytarish tipidagi **elided** lifetime'larga, ya'ni yozilmagan yoki `'_` bilan yozilganlarga tegishli):

1. Kirishdagi har bir elided lifetime **alohida** lifetime parametri bo'ladi: `fn f(a: &str, b: &str)` aslida `fn f<'a, 'b>(a: &'a str, b: &'b str)`.
2. Agar kirishda **aynan bitta** lifetime bo'lsa, u chiqishdagi barcha elided lifetime'larga beriladi: `fn bosh(s: &str) -> &str` = `fn bosh<'a>(s: &'a str) -> &'a str`.
3. Metodda receiver `&self` yoki `&mut self` bo'lsa, **shu** reference'ning lifetime'i barcha elided chiqish lifetime'lariga beriladi.

Qoidalardan keyin ham chiqishdagi lifetime aniqlanmasa, compiler E0106 beradi. Reference misolida (16-dars) `fn uzunroq(a: &str, b: &str) -> &str` ikkita kirish lifetime'iga ega va 2-qoida ishlamaydi, 3-qoida esa metod emas. `fn yangi() -> &str` da esa kirish yo'q.

```rust run
fn bosh(s: &str) -> &str {
    s.split(';').next().unwrap_or("")
}

fn sarlavha(daraja: u8, s: &str) -> &str {
    if daraja > 0 { s } else { "" }
}

fn main() {
    println!("{}", bosh("truck-12;41.3"));
    println!("{}", sarlavha(1, "ogohlantirish"));
}
```

```text
truck-12
ogohlantirish
```

Ikkala funksiya ham annotatsiyasiz: `bosh` da bitta reference kirish (2-qoida), `sarlavha` da `u8` lifetime'ga ega emas, shuning uchun reference kirish yana bitta. Elision faqat **qulaylik**: yozilmagan annotatsiya "boshqa semantika" degani emas, compiler qoidalar bilan to'liq yozuvni tiklaydi. Ular bir xil imzo. Elision muammoli bo'lsa (masalan, natija aslida boshqa kirishdan olinadi), xato kodi E0106 yoki "lifetime may not live long enough" bo'ladi, jim noto'g'ri xatti-harakat emas.

Reference elision'ni compiler "mantiqiy default tanlay oladigan" joylar uchun mo'ljallangan deb ta'riflaydi: bu eng ko'p uchraydigan to'g'ri javob, lekin hamisha emas. Uch qoida bilan chiqarib bo'lmaydigan joyda annotatsiyani o'zingiz yozasiz.

### E0106 xabarini turlarga ajratish

E0106 uchta asosiy vaziyatda chiqadi, va `help` qismi har birida boshqacha maslahat beradi:

- **Natijada reference bor, kirishda yo'q** (`fn yangi() -> &str`): compiler `'static` yoki egalik bilan qaytarishni taklif qiladi. Ko'pincha to'g'ri yechim `String` qaytarish (16-dars).
- **Kirishda ikki reference, natijada bitta** (`fn uzunroq(a: &str, b: &str) -> &str`): `help` "`a`dan yoki `b`dan olinganini aytmaydi" deydi va `<'a>` taklif qiladi. Qaror sizniki: natija ikkalasidanmi yoki bittasidanmi.
- **Struct yoki enum maydonida reference** (`matn: &str`): `help` `struct Qator<'a>` shaklini ko'rsatadi. Bu har doim `'a` talab qiladi, elision maydonlarda ishlamaydi.

Compiler taklif qilgan `'static` ko'pincha noto'g'ri tanlov: u qiymat dastur oxirigacha yashashini va'da qiladi (18-dars). Struct'ning `'a` si esa "manbadan qarz" degani, bu boshqa narsa.

### Struct ichidagi reference

Struct maydonida reference bo'lsa, elision yo'q: struct qiymati qancha yashashi mumkinligi tipning o'zida ko'rinishi kerak.

```rust
struct Qator {
    matn: &str,
}

fn main() {
    let q = Qator {
        matn: "truck-12;41.3",
    };
    println!("{}", q.matn);
}
```

```text
error[E0106]: missing lifetime specifier
 --> src/main.rs:2:11
  |
2 |     matn: &str,
  |           ^ expected named lifetime parameter
  |
help: consider introducing a named lifetime parameter
  |
1 ~ struct Qator<'a> {
2 ~     matn: &'a str,
  |
```

Bu kod kompilyatsiya bo'lmaydi: E0106, `expected named lifetime parameter`. `help` tuzatishni ko'rsatadi: `struct Qator<'a> { matn: &'a str }`. `Qator<'a>` o'qilishi: "`'a` yashaydigan matnga bog'langan Qator". Qator qiymati o'sha matndan uzoq yashay olmaydi, ya'ni 16-dars qoidasi: reference qaragan qiymatdan uzoq yashamaydi, endi reference **ichida** yotibdi.

```mermaid
flowchart LR
    subgraph Manba["manba: String (heap bufer bilan)"]
        B["truck-12;41.3"]
    end
    subgraph Q["q: Qator<'a>"]
        F["matn: &'a str"]
    end
    F --> B
    Q -. "q manbadan uzoq yashay olmaydi" .-> Manba
```

Struct reference ushlab turgan paytda, manbaga 12-darsdagi qoidalar to'liq amal qiladi. Manba erta drop bo'lsa:

```rust
struct Qator<'a> {
    matn: &'a str,
}

fn main() {
    let q;
    {
        let manba = String::from("truck-12;41.3");
        q = Qator { matn: &manba };
    }
    println!("{}", q.matn);
}
```

```text
error[E0597]: `manba` does not live long enough
  --> src/main.rs:9:27
   |
 8 |         let manba = String::from("truck-12;41.3");
   |             ----- binding `manba` declared here
 9 |         q = Qator { matn: &manba };
   |                           ^^^^^^ borrowed value does not live long enough
10 |     }
   |     - `manba` dropped here while still borrowed
11 |     println!("{}", q.matn);
   |                    ------ borrow later used here
```

Bu kod kompilyatsiya bo'lmaydi: E0597 `manba does not live long enough`, uchta tanish yorliq bilan (`binding declared here`, `dropped here while still borrowed`, `borrow later used here`). Manbani ko'chirishga urinish ham taqiqlangan:

```rust
struct Qator<'a> {
    matn: &'a str,
}

fn main() {
    let manba = String::from("truck-12;41.3");
    let q = Qator { matn: &manba };
    let yangi = manba;
    println!("{} {}", q.matn, yangi);
}
```

```text
error[E0505]: cannot move out of `manba` because it is borrowed
 --> src/main.rs:8:17
  |
6 |     let manba = String::from("truck-12;41.3");
  |         ----- binding `manba` declared here
7 |     let q = Qator { matn: &manba };
  |                           ------ borrow of `manba` occurs here
8 |     let yangi = manba;
  |                 ^^^^^ move out of `manba` occurs here
9 |     println!("{} {}", q.matn, yangi);
  |                       ------ borrow later used here
  |
help: consider cloning the value if the performance cost is acceptable
  |
7 |     let q = Qator { matn: &manba.clone() };
  |                                 ++++++++
```

Bu kod ham kompilyatsiya bo'lmaydi: E0505 `cannot move out of `manba` because it is borrowed`. `q` ichidagi reference `manba`dan qarz oladi, `q.matn` esa keyingi qatorda ishlatiladi. Bu 12-darsdagi `let r = &manba;` bilan aynan bir xil, faqat reference struct ichida.

## Chuqurroq: impl va metodlardagi lifetime

### impl<'a> va '_

Lifetime'li tip uchun `impl` bloki parametrni e'lon qilib tipga uzatishi kerak:

```rust
struct Qator<'a> {
    matn: &'a str,
}

impl<'a> Qator<'a> {
    fn uzunlik(&self) -> usize {
        self.matn.len()
    }
}

fn main() {
    let q = Qator { matn: "truck-12" };
    println!("{}", q.uzunlik());
}
```

`impl<'a> Qator<'a>` o'qilishi: "har bir `'a` uchun `Qator<'a>` tipining metodlari". Agar blokning ichida `'a` nomi kerak bo'lmasa, qisqa yozuv bor: `impl Qator<'_> { ... }`. `'_` "anonim lifetime: compiler chiqarsin" degani. Reference ham, tavsiya sifatida, path ichidagi yashirin lifetime (`Qator`) o'rniga `Qator<'_>` yozishni aytadi, shunda o'quvchi tipda lifetime borligini ko'radi.

### &self ga bog'langan natija va 'a ga bog'langan natija

3-qoida metod natijasini `&self` ga bog'laydi. Bu har doim ham to'g'ri emas. Quyidagi metod ma'lumotni `matn` maydonidan (`'a`) oladi, lekin imzoda natija `&self` ga bog'langan:

```rust
struct Qator<'a> {
    matn: &'a str,
}

impl<'a> Qator<'a> {
    fn nom(&self) -> &str {
        self.matn.split(';').next().unwrap_or("")
    }
}

fn nom_olish<'a>(manba: &'a str) -> &'a str {
    let q = Qator { matn: manba };
    q.nom()
}

fn main() {
    println!("{}", nom_olish("truck-12;41.3"));
}
```

```text
error[E0515]: cannot return value referencing local variable `q`
  --> src/main.rs:13:5
   |
13 |     q.nom()
   |     -^^^^^^
   |     |
   |     returns a value referencing data owned by the current function
   |     `q` is borrowed here
```

Bu kod kompilyatsiya bo'lmaydi: E0515 `cannot return value referencing local variable `q``. `q.nom()` natijasi `&q` ga bog'langan (3-qoida), `q` esa funksiya oxirida drop bo'ladi. Lekin ma'lumot aslida `manba`dan keladi, `q`ga tegishli emas. Imzoda buni aytish kerak:

```rust run
struct Qator<'a> {
    matn: &'a str,
}

impl<'a> Qator<'a> {
    fn nom(&self) -> &'a str {
        self.matn.split(';').next().unwrap_or("")
    }
}

fn nom_olish<'a>(manba: &'a str) -> &'a str {
    let q = Qator { matn: manba };
    q.nom()
}

fn main() {
    println!("{}", nom_olish("truck-12;41.3"));
}
```

```text
truck-12
```

`-> &'a str` natijani `self`ning o'zi emas, struct ichidagi reference'ning lifetime'iga bog'laydi: `q` drop bo'lsa ham `'a` yashaguncha natija yaroqli. Bu pattern ko'p parser va iteratorlarda bor: tip manbadan qarz oladi, metodlar esa manba bo'laklarini qaytaradi va ularning yashashi tipga bog'liq emas. Qoida: **natija nimadan olingan bo'lsa, shuning lifetime'iga bog'lang**. Struct'ning o'z maydonidan olingan (masalan, `String` maydoniga reference) natija `&self` ga bog'lanadi, `'a`ga qarab turgan maydondan olingan natija `'a` ga.

### Elision yetmaganda: &self va boshqa reference

Metodda `&self` va yana bir reference kirish bo'lsa, 3-qoida baribir `&self` ni tanlaydi. Natija boshqa kirishdan kelsa, xato chiqadi:

```rust
struct Ombor {
    nomlar: Vec<String>,
}

impl Ombor {
    fn tanla(&self, kalit: &str) -> &str {
        for n in &self.nomlar {
            if n.starts_with(kalit) {
                return n;
            }
        }
        kalit
    }
}

fn main() {
    let o = Ombor {
        nomlar: vec![String::from("truck-1")],
    };
    println!("{}", o.tanla("van"));
}
```

```text
error: lifetime may not live long enough
  --> src/main.rs:12:9
   |
 6 |     fn tanla(&self, kalit: &str) -> &str {
   |              -             - let's call the lifetime of this reference `'1`
   |              |
   |              let's call the lifetime of this reference `'2`
...
12 |         kalit
   |         ^^^^^ method was supposed to return data with lifetime `'2` but it is returning data with lifetime `'1`
   |
help: consider introducing a named lifetime parameter and update trait if needed
   |
 6 |     fn tanla<'a>(&self, kalit: &'a str) -> &'a str {
   |             ++++                ++          ++
```

Bu kod kompilyatsiya bo'lmaydi: `lifetime may not live long enough` (kodsiz xabar). Yorliq: `method was supposed to return data with lifetime `'2` but it is returning data with lifetime `'1``. Natija `&self` (`'2`) ga bog'langan, lekin `return kalit` boshqa kirish `'1`ni qaytaryapti. Tuzatish: ikkala kirishga bitta lifetime: `fn tanla<'a>(&'a self, kalit: &'a str) -> &'a str`. Bu natijani ikkalasining kesishmasiga cheklaydi (16-dars). Boshqa yo'l: dizaynni o'zgartirish, masalan, `Option<&str>` qaytarib topilmagan holatda `None` berish.

## Misol: nusxasiz parser

Telemetriya qatori `"truck-12;41.3;69.2"` ni maydonlarga bo'luvchi tip. Struct manbadan qarz oladi, metodlar esa manba bo'laklarini qaytaradi:

```rust run
struct Paket<'a> {
    xom: &'a str,
}

impl<'a> Paket<'a> {
    fn yangi(xom: &'a str) -> Paket<'a> {
        Paket { xom }
    }

    fn maydon(&self, i: usize) -> Option<&'a str> {
        self.xom.split(';').nth(i)
    }

    fn qurilma(&self) -> &'a str {
        self.maydon(0).unwrap_or("")
    }
}

fn eng_uzun_maydon<'a>(p: &Paket<'a>) -> &'a str {
    let mut eng = "";
    for i in 0..3 {
        if let Some(m) = p.maydon(i) {
            if m.len() > eng.len() {
                eng = m;
            }
        }
    }
    eng
}

fn main() {
    let qator = String::from("truck-12;41.3;69.2");

    let nom;
    let uzun;
    {
        let p = Paket::yangi(&qator);
        nom = p.qurilma();
        uzun = eng_uzun_maydon(&p);
        println!("paket ichida: {} / {:?}", nom, p.maydon(2));
    }
    println!("paket tashqarida: {nom}, eng uzun: {uzun}");
}
```

```text
paket ichida: truck-12 / Some("69.2")
paket tashqarida: truck-12, eng uzun: truck-12
```

`p` ichki blokda drop bo'ldi, lekin `nom` va `uzun` undan keyin ham yaroqli: ular `p`ga emas, `qator` buferiga qaraydi (`'a`). `eng_uzun_maydon<'a>(p: &Paket<'a>) -> &'a str` imzosi shu fikrni yozadi: `&Paket` (reference o'zi qisqa) va `Paket<'a>` ichidagi `'a` (uzun) ikkita alohida lifetime. Agar `qurilma` `-> &str` bo'lganda edi, `nom` ichki blokdan tashqarida ishlatilmasdi (E0597). `split(';').nth(i)` iterator metodi (42-dars): bu yerda "i-bo'lakni ol" deb o'qing.

## Qachon qo'llamaslik kerak

Reference saqlaydigan struct "ommaviy" tipga aylansa, `'a` hamma joyga tarqaladi: bu tipni saqlaydigan boshqa struct'lar, funksiya imzolari, trait'lar. Qisqa umrli ko'rinishlar (parser, tokenizer, iterator, bitta so'rovni qayta ishlash) uchun u ajoyib. Uzoq umrli ma'lumot (kesh yozuvi, task'ga uzatiladigan so'rov, boshqa thread) uchun esa egalik qiladigan tip (`String`) ancha sodda: tarqaladigan lifetime parametrlari yo'q va "manba yashashi kerak" cheklovi yo'q. Xarajat bitta nusxa; ko'p hollarda bu yaxshi savdo.

Struct o'z maydonlariga reference saqlay olmaydi (self-referential): `struct S { buf: String, qism: &str }` buf'ga qaragan `qism` bilan lifetime'larda ifodalab bo'lmaydi. Bunday dizaynda indeks saqlang (`qism: Range<usize>`) yoki alohida struct'larga ajrating (19-dars).

Lifetime parametrlari haddan ko'p bo'lsa (`<'a, 'b, 'c>`), odatda dizayn murakkab. Ko'pincha bitta `'a` yetadi: Rust'ning o'zi ko'p holatda shunday ishlaydi.

## Boshqa tillar bilan: manbaga bog'liq qiymatlar

- **TypeScript/Node.js:** `slice` yoki `substring` yangi satr beradi, bog'liqlikni GC yashiradi (V8 ba'zan katta satrning kichik bo'lagini ushlab turib xotirani oqizishi mumkin). Rust'da bog'liqlik tipda yozilgan va tekshirilgan.
- **Go:** `s[a:b]` nusxalamaydi va manba GC tufayli yashaydi: `Qator` struct'iga satr bo'lagini saqlash xavfsiz. Narxi: manba tirik qoladi, ko'rinmas.
- **C++:** `std::string_view` Qator<'a>ga o'xshaydi, lekin manba yo'qolsa osilib qoladi va hech narsa tekshirmaydi.
- **C:** pointer + uzunlik juftligi, manba yashashi dasturchida.

## Xulosa

- Elision uchta qoida bilan yozilmagan lifetime'larni to'ldiradi: har kirish alohida; yagona kirish lifetime'i chiqishga; `&self`/`&mut self` lifetime'i chiqishga. Chiqishni aniqlab bo'lmasa E0106.
- Struct maydonidagi reference lifetime parametrini talab qiladi (`struct Qator<'a>`); struct manbadan uzoq yashay olmaydi, manba esa struct yashaguncha ko'chirilmaydi va o'zgartirilmaydi (E0597, E0505).
- `impl<'a> Qator<'a>` yoki `impl Qator<'_>`; `'_` anonim lifetime placeholder'i.
- Metod natijasi ma'lumot qayerdan kelsa, o'sha lifetime'ga bog'lansin: struct maydonidagi reference'dan olingan natija uchun `-> &'a str` (E0515 oldini oladi).
- Qisqa umrli ko'rinishlar uchun reference'li struct yaxshi; uzoq umrli ma'lumot uchun egalik qiladigan tip soddaroq.
