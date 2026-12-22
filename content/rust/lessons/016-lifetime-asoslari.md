---
n: 16
slug: lifetime-asoslari
title: "Lifetime'lar: annotatsiya nima uchun kerak"
summary: "Lifetime - reference yaroqli bo'lgan kod oralig'i. Annotatsiya ('a) lifetime'ni o'zgartirmaydi, funksiya imzosida kirish va chiqish reference'lari o'rtasidagi bog'lanishni e'lon qiladi. E0106, E0597, E0515, E0716 xatolari va 'lifetime may not live long enough' xabarini o'qish."
duration: 50
sources:
  - id: rust-book
    note: "Ch. 10.3 Validating References with Lifetimes: dangling reference'lar, borrow checker, funksiyalardagi generic lifetime'lar, lifetime annotation sintaksisi"
  - id: rust-ref
    note: "Lifetime parameters va Lifetime bounds bo'limlari: lifetime parametri e'loni (<'a>) va reference tiplari (&'a T)"
  - id: rust-nomicon
    note: "Lifetimes bo'limi: lifetime - kod oralig'i, reference'lar o'zi qaragan qiymatdan uzoq yashamasligi"
quiz:
  - q: "Lifetime annotatsiyasi (`'a`) haqida qaysi gap to'g'ri?"
    options:
      - "U qiymatning haqiqiy yashash muddatini imzoda yozilgan lifetime'gacha uzaytiradi"
      - "U reference'lar orasidagi bog'lanishni e'lon qiladi, yashash muddatini o'zgartirmaydi"
      - "U run-time'da reference hali yaroqli ekanini tekshiradigan qo'shimcha kod qo'shadi"
      - "U faqat `'static` ma'lumotga qaraydigan reference'lar uchun yoziladigan belgi"
    answer: 1
    explain: "Annotatsiya borrow checker uchun shartnoma: 'natija shu kirish reference'lari yashaguncha yaroqli'. Qiymatlar o'zlari scope'lari tugaganda drop bo'ladi, annotatsiya buni o'zgartirmaydi. Tekshiruv compile vaqtida, run-time xarajati yo'q."
  - q: |
      Quyidagi funksiya nega E0106 beradi?

      ```rust
      fn uzunroq(a: &str, b: &str) -> &str {
          if a.len() >= b.len() { a } else { b }
      }
      ```
    options:
      - "Bitta funksiya ikki `&str` parametr olib, ulardan birini qaytarishi mumkin emas"
      - "Qaytarish tipida `&str` yozib bo'lmaydi: natija doim egalik bilan qaytariladi"
      - "Natija `a`dan yoki `b`dan kelishi imzoda bog'lanmagan: `<'a>` va `&'a str` kerak"
      - "`a.len()` va `b.len()` reference'larni ko'chiradi va `a`, `b` yaroqsiz bo'lib qoladi"
    answer: 2
    explain: "Elision qoidalari (17-dars) bir nechta kirish reference'i bo'lganda chiqish lifetime'ini tanlay olmaydi. Xabar: `signature does not say whether it is borrowed from `a` or `b``. Yechim: `fn uzunroq<'a>(a: &'a str, b: &'a str) -> &'a str`."
  - q: |
      Nega bu kod E0597 beradi?

      ```rust
      let r;
      {
          let tezlik = 80;
          r = &tezlik;
      }
      println!("{r}");
      ```
    options:
      - "`tezlik` blok oxirida drop bo'ladi, `r` keyin ham ishlatiladi"
      - "`r` e'lon paytida initsializatsiya qilinmagan, Rust buni taqiqlaydi"
      - "`tezlik` `mut` emas, shuning uchun uning reference'ini `r`ga berib bo'lmaydi"
      - "println! reference'ni qabul qilmaydi, unga `*r` qiymatining o'zi kerak"
    answer: 0
    explain: "Bu klassik dangling reference. Xabar `borrowed value does not live long enough` va ``tezlik` dropped here while still borrowed`. Rust'da qiymatning scope'i uning yashash muddati: reference undan oshib ketsa, compiler to'xtatadi. C/C++'da bu kod kompilyatsiya bo'lib, UB beradi."
  - q: "`fn yangi() -> &str { let s = String::from(\"x\"); &s }` ni tuzatishning to'g'ri yo'li qaysi?"
    options:
      - "Imzoni `-> &'static str` qilib, `s` ga reference qaytarishda davom etish"
      - "`&s` ni `unsafe` bloki ichida qaytarib, tekshiruvni o'chirib qo'yish"
      - "`s`ni har chaqiruvda `Box::leak` qilib, `'static` reference qaytarish"
      - "`String` qaytarib, yangi yaratilgan qiymat egaligini chaqiruvchiga berish"
    answer: 3
    explain: "Reference hech narsaga qaramaydi: `s` funksiya oxirida drop bo'ladi. Natija yangi yaratilgan qiymat bo'lsa, uni qaytarish kerak (egalik bilan). `'static` yozish compiler'ni aldamaydi: baribir xato bo'ladi (E0515). Compiler `help` da aynan `String` qaytarishni taklif qiladi."
  - q: |
      Quyidagi funksiya kompilyatsiya bo'ladi. Chaqiruvchida `_izoh` ichki blokda yaratilib drop bo'lsa ham, natija undan keyin ishlatilishi mumkin. Nega?

      ```rust
      fn nom_olish<'a>(nom: &'a str, _izoh: &str) -> &'a str { nom }
      ```
    options:
      - "`_izoh` tanada ishlatilmagani uchun kompilyator uning lifetime'ini tekshirmaydi"
      - "Natija faqat `nom` lifetime'iga bog'langan, `_izoh`niki unga aloqasiz"
      - "Kompilyator `'a` ni kerakli joygacha avtomatik uzaytirib, `_izoh`ni tirik saqlaydi"
      - "`_` bilan boshlangan parametr qarz olmaydi: u funksiyaga nusxa bo'lib o'tadi"
    answer: 1
    explain: "Annotatsiya aynan bog'lanishni belgilaydi. Bitta `'a` ikki parametrga qo'yilsa, natija ikkalasining kesishmasi (qisqasi) bilan cheklanadi. Faqat `nom` ga qo'yilsa, natija faqat `nom`ga bog'liq va `_izoh` ichki blokda drop bo'lsa ham natija yaroqli qoladi."
  - q: "Funksiya `fn f<'a, 'b>(a: &'a str, b: &'b str) -> &'a str` ichida `return b;` yozdingiz. Compiler nima der?"
    options:
      - "Hech narsa demaydi: ikkala reference ham `&str`, tiplar bir xil"
      - "E0106: `b` qaytarilayotgani uchun lifetime ko'rsatilmagan hisoblanadi"
      - "E0597: `b` funksiya oxirida drop bo'ladi va reference osilib qoladi"
      - "`lifetime may not live long enough`: `'b: 'a` ekani noma'lum"
    answer: 3
    explain: "Funksiya tanasi imzoga qarshi tekshiriladi. Imzo `'a` ni va'da qiladi, `b` esa kamida `'a` qadar yashashi noma'lum. Xabar `help` sifatida `'b: 'a` bound'ini taklif qiladi (18-dars), lekin ko'pincha yechim imzoni to'g'rilash yoki boshqa reference qaytarish."
task:
  title: "Reference qaytaruvchi funksiyaga lifetime qo'shish"
  prompt: |
    Starter kod KOMPILYATSIYA BO'LMAYDI. `yuqori_o_qish` ikki reference qabul qilib kattasiga reference qaytaradi. Birinchi xato E0106 (lifetime ko'rsatilmagan). Uni tuzatgach, `main`da yana bir xato chiqadi (E0597).

    Vazifa: funksiya imzosiga lifetime annotatsiyasini qo'shing (funksiya reference qaytarishda qolsin, f64 qaytarish yechim emas), keyin `main`ni dangling reference bo'lmaydigan qilib o'zgartiring: `.clone()` va `Box::leak` ishlatmang. Kutilgan chiqish: `yuqori: 40.5`.
  lang: rust
  starter: |
    fn yuqori_o_qish(a: &f64, b: &f64) -> &f64 {
        if a >= b { a } else { b }
    }

    fn main() {
        let ertalab = 40.5;
        let natija;
        {
            let kechqurun = 38.0;
            natija = yuqori_o_qish(&ertalab, &kechqurun);
        }
        println!("yuqori: {natija}");
    }
  solution: |
    fn yuqori_o_qish<'a>(a: &'a f64, b: &'a f64) -> &'a f64 {
        if a >= b { a } else { b }
    }

    fn main() {
        let ertalab = 40.5;
        let kechqurun = 38.0;
        let natija = yuqori_o_qish(&ertalab, &kechqurun);
        println!("yuqori: {natija}");
        assert_eq!(*natija, 40.5);
    }
  solutionNotes: |
    - E0106: compiler qaytarilayotgan reference `a`dan yoki `b`dan olinganini bilmaydi. `<'a>` va ikkala parametr hamda qaytarish tipiga `'a` qo'yish "natija ikkala kirish yashaguncha yaroqli" degan shartnomani yozadi.
    - Shartnoma natijani ikkala argumentning **kesishmasiga** (qisqasiga) cheklaydi: `kechqurun` ichki blokda drop bo'lgani uchun natijani blokdan tashqarida ishlatish E0597 edi. Tuzatish: ikkala qiymatni natija ishlatiladigan scope'da e'lon qilish.
    - Muqobil: natijani ichki blok ichida chop etish. Ikkalasi ham to'g'ri: asosiysi qiymat reference'dan uzoq yashashi.
    - `f64` Copy bo'lgani uchun amalda qiymat qaytarish ham ishlardi, lekin bu mashq reference lifetime'larini o'rgatish uchun.
  checklist:
    - "`yuqori_o_qish` imzosida `'a` e'lon qilingan va ikkala parametr hamda natijaga qo'yilgan"
    - "`main`da `kechqurun` natija ishlatiladigan scope'da yashaydi"
    - "Dastur `yuqori: 40.5` chiqaradi, `.clone()` va `Box::leak` yo'q"
    - "E0106 va E0597 xatolari yo'q"
---

## Muammo

C'da quyidagi funksiya kompilyatsiya bo'ladi:

```c
char *yangi_nom(void) {
    char nom[] = "truck-12";
    return nom;
}
```

U lokal massivga pointer qaytaradi. Funksiya tugagach stack frame yo'q bo'ladi (9-dars), pointer esa osilib qoladi: o'qish ko'pincha ishlaydi, ba'zan axlat qaytaradi, ba'zan dastur yiqiladi. Bu "dangling pointer" xatosi xavfsizlik zaifliklarining eng katta manbalaridan biri. GC'li tillarda u yo'q (obyekt reference bor ekan yashaydi), lekin buning evaziga runtime kerak.

Rust shunday reference'ning kompilyatsiyasiga yo'l qo'ymaydi, va buning uchun ma'lumot kerak: har bir reference **qancha vaqt yaroqli**. Bu ma'lumot **lifetime**. Aksar paytda compiler uni o'zi chiqaradi (17-dars: elision), lekin ba'zan funksiya imzosida siz ko'rsatishingiz kerak: `'a` yozuvi shu uchun. Bu dars lifetime nima ekanini (va nima emasligini), uni o'qishni va unga bog'liq xatolarni o'rgatadi.

## Asosiy g'oya

### Lifetime - kod oralig'i

**Lifetime** reference yaroqli bo'lgan kod oralig'i. Qiymatning o'z yashash oralig'i uning scope'i: e'lon qilingan joydan drop bo'lgan joygacha. Reference'ning oralig'i esa qiymatning oralig'idan **ichkarida** bo'lishi kerak: reference qiymatdan uzoq yashasa, u o'chirilgan qiymatga qaraydi. Aynan shu 12-dars oxirida aytilgan ikkinchi qoida.

```rust
fn main() {
    let r;
    {
        let tezlik = 80;
        r = &tezlik;
    }
    println!("{r}");
}
```

```text
error[E0597]: `tezlik` does not live long enough
 --> src/main.rs:5:13
  |
4 |         let tezlik = 80;
  |             ------ binding `tezlik` declared here
5 |         r = &tezlik;
  |             ^^^^^^^ borrowed value does not live long enough
6 |     }
  |     - `tezlik` dropped here while still borrowed
7 |     println!("{r}");
  |                - borrow later used here
```

Bu kod kompilyatsiya bo'lmaydi. Xabar 12-darsdagi shaklga o'xshaydi, lekin yangi yorliqlar bor: `binding `tezlik` declared here` (qiymat qayerda boshlanadi), `borrowed value does not live long enough` (reference nimani buzdi), `` `tezlik` dropped here while still borrowed`` (qiymat qayerda tugaydi) va `borrow later used here` (reference hali kerak). Tuzatish: `tezlik` ni `r` yashaydigan scope'ga ko'tarish.

```mermaid
flowchart LR
    subgraph T["tashqi blok: r yashaydi"]
        direction LR
        A["let r;"] --> B
        subgraph I["ichki blok: tezlik yashaydi"]
            B["let tezlik = 80"] --> C["r = &tezlik"] --> D["} tezlik drop"]
        end
        D --> E["println!(r)"]
    end
```

Rasmdagi muammo: `r` oralig'i `E` gacha cho'ziladi, `tezlik` oralig'i esa `D` da tugaydi. Reference qiymatdan uzoq yashamoqchi.

### Funksiya imzosi: kirish va chiqish orasidagi bog'lanish

Yuqoridagi xato bitta funksiya ichida, compiler butun oqimni ko'radi. Funksiya chaqiruvi esa chegarani kesib o'tadi: `fn uzunroq(a: &str, b: &str) -> &str` natijasi qaysi kirishdan olinganini chaqiruvchi bilmaydi. Compiler funksiyani tanasini ko'rib chaqiruv joyini tekshirmaydi (bu sekin va "modulli" bo'lmasdi), buning o'rniga **imzo** ni shartnoma sifatida ishlatadi.

```rust
fn uzunroq(a: &str, b: &str) -> &str {
    if a.len() >= b.len() { a } else { b }
}

fn main() {
    println!("{}", uzunroq("truck-12", "van-4"));
}
```

```text
error[E0106]: missing lifetime specifier
 --> src/main.rs:1:33
  |
1 | fn uzunroq(a: &str, b: &str) -> &str {
  |               ----     ----     ^ expected named lifetime parameter
  |
  = help: this function's return type contains a borrowed value, but the signature does not say whether it is borrowed from `a` or `b`
help: consider introducing a named lifetime parameter
  |
1 | fn uzunroq<'a>(a: &'a str, b: &'a str) -> &'a str {
  |           ++++     ++          ++          ++
```

Bu kod kompilyatsiya bo'lmaydi: E0106. Xabardagi `help` aniq: `the signature does not say whether it is borrowed from `a` or `b``. Takliflar `<'a>`. Tuzatilgan imzo:

```rust run
fn uzunroq<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}

fn main() {
    let birinchi = String::from("truck-12");
    {
        let ikkinchi = String::from("van-4");
        let natija = uzunroq(&birinchi, &ikkinchi);
        println!("uzunroq: {natija}");
    }
    println!("{}", uzunroq(&birinchi, "depo"));
}
```

```text
uzunroq: truck-12
truck-12
```

`<'a>` lifetime parametrini e'lon qiladi (generic parametrlar kabi, 25-dars). `&'a str` "kamida `'a` yashaydigan str'ga reference". `a`, `b` va natijaning hammasi `'a` bilan belgilangan: **natija ikkala kirish yashaydigan oraliqning kesishmasida yaroqli**. Chaqiruvda `'a` kirish reference'larining qisqasiga teng bo'ladi. Birinchi chaqiruvda natija faqat ichki blok ichida ishlatilgan: ikkala kirish ham shu yerda tirik.

Muhim qoida: **annotatsiya hech qanday qiymatning yashash muddatini o'zgartirmaydi**. Qiymat o'z scope'i tugaganda drop bo'ladi. Annotatsiya faqat borrow checker'ga "bu reference'lar shunday bog'langan" deydi, tekshiruv esa shu bog'lanish asosida bajariladi. Run-time'da `'a` hech qayerda yo'q.

## Chuqurroq: bog'lanish xatolari

### Compiler annotatsiyani qanday o'qiydi

`uzunroq<'a>(a: &'a str, b: &'a str) -> &'a str` yozuvini cheklovlar ro'yxati sifatida o'qing. Har bir chaqiruvda compiler argumentlar uchun haqiqiy lifetime'larni biladi (`&birinchi` nechagacha yaroqli, `&ikkinchi` nechagacha). `'a` ularning ikkalasidan **uzun bo'la olmaydi**, shuning uchun u kichigiga teng olinadi. Natija esa shu `'a` ichida yaroqli. Natija ishlatilgan har bir joy `'a` oralig'iga kirishi kerak: bo'lmasa E0597.

```mermaid
flowchart TB
    subgraph L1["birinchi: tashqi blok oxirigacha"]
        direction LR
        P1["&birinchi"]
    end
    subgraph L2["ikkinchi: ichki blok oxirigacha"]
        direction LR
        P2["&ikkinchi"]
    end
    P1 --> A["'a = kesishma (ichki blok)"]
    P2 --> A
    A --> R["natija faqat 'a ichida ishlatilishi mumkin"]
```

Bu modulli tekshiruv: funksiya tanasi hech qachon chaqiruv joyini ko'rmaydi, chaqiruv joyi esa tanani ko'rmaydi. Ikkalasi faqat imzoni biladi. Shuning uchun imzoni o'zgartirish (masalan, `'a`ni olib tashlash) breaking change: bu chaqiruvchilar kodiga ta'sir qiladi. Tanani o'zgartirish esa imzo o'zgarmasa chaqiruvchilarni buzmaydi.

### Xato chiqqanda qanday fikrlash

Lifetime xatosini ko'rganingizda uch savol bering:

1. **Qaysi qiymat erta drop bo'lyapti?** Xabarda `dropped here while still borrowed` yorlig'i va `binding ... declared here` buni ko'rsatadi.
2. **Reference nega undan uzoq kerak?** `borrow later used here` yorlig'i ishlatilishni ko'rsatadi.
3. **Qiymatni uzoqroq yashatish yoki reference'ni qisqartirish mumkinmi?** Odatda ikki yechim: qiymatni kattaroq scope'ga ko'tarish (`let` ni yuqoriga olish) yoki reference'ning ishlatilishini qiymat scope'i ichiga ko'chirish. Agar bu imkonsiz bo'lsa, reference o'rniga egalik qiladigan qiymat (`String`, `.clone()`) ishlating.

Funksiya imzosidagi xatolarda esa: natija kirishlardan qaysi birini ko'rsatadi? Bitta kirishmi yoki ikkalasi? Shunga mos annotatsiya yozing, va natija hech qaysi kirishga bog'liq bo'lmasa (lokal qiymatga qaragan bo'lsa), reference emas, egalik qaytaring.

### Natija ikkala kirishga bog'langanda

Yuqoridagi `uzunroq`ni natijani ichki blokdan tashqarida ishlatsak:

```rust
fn uzunroq<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}

fn main() {
    let a = String::from("truck-12");
    let natija;
    {
        let b = String::from("van-4");
        natija = uzunroq(&a, &b);
    }
    println!("{natija}");
}
```

```text
error[E0597]: `b` does not live long enough
  --> src/main.rs:10:30
   |
 9 |         let b = String::from("van-4");
   |             - binding `b` declared here
10 |         natija = uzunroq(&a, &b);
   |                              ^^ borrowed value does not live long enough
11 |     }
   |     - `b` dropped here while still borrowed
12 |     println!("{natija}");
   |                ------ borrow later used here
```

Bu kod kompilyatsiya bo'lmaydi: E0597 `b` does not live long enough. Natija `'a` bilan, `'a` esa `&a` va `&b` ning qisqasi (b, ichki blok). Hatto run-time'da natija aslida `a` bo'lishi mumkin bo'lsa ham, compiler imzoga tayanadi, tanaga emas. Bu cheklov: tanani o'zgartirsangiz imzoni o'zgartirmaysiz, chaqiruvchilar uchun shartnoma o'zgarmaydi.

### Natija faqat bitta kirishga bog'langanda

Natija faqat bir parametrga bog'liq bo'lsa, boshqasiga `'a` qo'ymaslik kerak:

```rust run
fn nom_olish<'a>(nom: &'a str, _izoh: &str) -> &'a str {
    nom
}

fn main() {
    let nom = String::from("truck-12");
    let natija;
    {
        let izoh = String::from("vaqtinchalik");
        natija = nom_olish(&nom, &izoh);
    }
    println!("{natija}");
}
```

```text
truck-12
```

`_izoh` anonim lifetime'ga ega: natija unga bog'liq emas, shuning uchun `izoh` ichki blokda drop bo'lgandan keyin ham `natija` yaroqli. Bu "lifetime'ni to'g'ri tanlash" demak: ortiqcha bog'lanish chaqiruvchining kodiga keraksiz cheklov qo'yadi.

### Imzoga qarshi tana: "lifetime may not live long enough"

Tana imzo va'dasini buzsa, xato **funksiya ichida** chiqadi:

```rust
fn birinchisi<'a, 'b>(a: &'a str, b: &'b str) -> &'a str {
    if a.is_empty() { b } else { a }
}

fn main() {
    println!("{}", birinchisi("x", "y"));
}
```

```text
error: lifetime may not live long enough
 --> src/main.rs:2:23
  |
1 | fn birinchisi<'a, 'b>(a: &'a str, b: &'b str) -> &'a str {
  |               --  -- lifetime `'b` defined here
  |               |
  |               lifetime `'a` defined here
2 |     if a.is_empty() { b } else { a }
  |                       ^ function was supposed to return data with lifetime `'a` but it is returning data with lifetime `'b`
  |
  = help: consider adding the following bound: `'b: 'a`
```

Bu kod kompilyatsiya bo'lmaydi. Eslatma: bu xabarda xato kodi yo'q (`error: lifetime may not live long enough`). Yorliq: `function was supposed to return data with lifetime `'a` but it is returning data with lifetime `'b``. Imzo `'a` ni va'da qildi, tana `'b` ni qaytardi. `help` `'b: 'a` bound'ini taklif qiladi ("`'b` kamida `'a` kabi uzoq yashaydi", 18-dars), lekin ko'pincha to'g'ri tuzatish imzoni o'zgartirish yoki boshqa qiymat qaytarish.

### E0515 va E0716: qaytarilgan yoki vaqtinchalik qiymat

Funksiya lokal qiymatga reference qaytara olmaydi:

```rust
fn ichki_ref(v: &Vec<String>) -> &String {
    let nusxa = v.clone();
    &nusxa[0]
}

fn main() {
    let v = vec![String::from("a")];
    println!("{}", ichki_ref(&v));
}
```

```text
error[E0515]: cannot return value referencing local variable `nusxa`
 --> src/main.rs:3:5
  |
3 |     &nusxa[0]
  |     ^-----^^^
  |     ||
  |     |`nusxa` is borrowed here
  |     returns a value referencing data owned by the current function
```

Bu kod kompilyatsiya bo'lmaydi: E0515 `cannot return value referencing local variable `nusxa``. `nusxa` funksiya oxirida drop bo'ladi, reference esa chaqiruvchiga ketardi. Tuzatish: kirish reference'idan (`&v[0]`) qaytarish yoki qiymatni egalik bilan qaytarish (`v[0].clone()`). Funksiya imzosida reference qaytarish uchun kirish reference'i bo'lishi kerak: hech narsadan olinmagan reference faqat `'static` bo'lishi mumkin (`fn yangi() -> &str` uchun compiler E0106 va "String qaytarishni o'ylab ko'ring" deydi).

Vaqtinchalik qiymat ham xuddi shunday:

```rust
fn yaratish() -> String {
    String::from("truck-12")
}

fn ref_qaytar(s: &String) -> &str {
    s.as_str()
}

fn main() {
    let nom: &str = ref_qaytar(&yaratish());
    println!("{nom}");
}
```

```text
error[E0716]: temporary value dropped while borrowed
  --> src/main.rs:10:33
   |
10 |     let nom: &str = ref_qaytar(&yaratish());
   |                                 ^^^^^^^^^^ - temporary value is freed at the end of this statement
   |                                 |
   |                                 creates a temporary value which is freed while still in use
11 |     println!("{nom}");
   |                --- borrow later used here
   |
help: consider using a `let` binding to create a longer lived value
   |
10 ~     let binding = yaratish();
11 ~     let nom: &str = ref_qaytar(&binding);
   |
```

Bu kod kompilyatsiya bo'lmaydi: E0716 `temporary value dropped while borrowed`. `yaratish()` natijasi nomsiz oraliq qiymat bo'lib, u statement oxirida (`;`) drop qilinadi (10-dars). `nom` esa keyingi qatorda ham kerak. `help` yechimni ko'rsatadi: oraliq qiymatni `let` bilan nomlash, shunda uning scope'i butun blokka cho'ziladi.

## Misol: o'qishlarni solishtirish

Telemetriya servisi ikki o'qishdan qaysi biri kattaligini ko'rsatadi va kattasiga reference qaytaradi. Reference qaytarish ma'lumotni nusxalamaydi: chaqiruvchi o'sha qiymatga qaraydi.

```rust run
struct Reading {
    sensor: u32,
    litr: f64,
}

fn katta<'a>(a: &'a Reading, b: &'a Reading) -> &'a Reading {
    if a.litr >= b.litr { a } else { b }
}

fn sensor_nomi<'a>(r: &'a Reading, _boshqa: &Reading) -> &'a u32 {
    &r.sensor
}

fn main() {
    let ertalab = Reading {
        sensor: 1,
        litr: 40.5,
    };
    let kechqurun = Reading {
        sensor: 2,
        litr: 38.0,
    };

    let g = katta(&ertalab, &kechqurun);
    println!("katta: sensor {} ({} litr)", g.sensor, g.litr);
    println!("sensor: {}", sensor_nomi(&kechqurun, &ertalab));
}
```

```text
katta: sensor 1 (40.5 litr)
sensor: 2
```

Ikkala `Reading` `main`da e'lon qilingan va natija ishlatilguncha yashaydi: `katta` imzosidagi `'a` shu qisqa oralig'ga teng. `Reading` struct (21-darsda batafsil) ikki maydonli yozuv: `g.sensor` unga reference orqali murojaat, `*` ni compiler o'zi qo'yadi. Agar `kechqurun` ichki blokda yaratilib, `g` blokdan keyin ishlatilsa, 12-darsdagidek E0597 chiqardi.

## Qachon qo'llamaslik kerak

Lifetime annotatsiyalari reference qaytaradigan har funksiya uchun kerak degani emas, va ular ko'payib ketsa, dizaynni qayta ko'rish kerak. Egalik bilan qaytarish ko'pincha soddaroq: `String` yoki `Vec` qaytaruvchi funksiya `'a` talab qilmaydi, va chaqiruvchi qiymat uzoq yashasa foydali. Ma'lumot kichik yoki Copy bo'lsa, qiymat qaytarish reference qaytarishdan yaxshi (yuqoridagi `f64` mashqi kabi).

`'static` ni "xatoni o'chirish" uchun qo'ymang: `fn yangi() -> &'static str` lokal `String`ni qaytarmaydi, E0515 baribir chiqadi, va `Box::leak` bilan ataylab "oqizish" xotirani dastur oxirigacha qoldiradi. Bu faqat konstantalar yoki umr bo'yi yashaydigan qiymatlar (konfiguratsiya) uchun mantiqiy.

Reference'ni struct maydonida saqlash (17-dars) va thread'larga uzatish (49-dars) lifetime'larni murakkablashtiradi. Bunday joylarda ko'pincha egalik qiluvchi tip (`String`, `Arc<T>`) soddaroq yechim, hatto bitta `.clone()` ga arzisa ham.

## Boshqa tillar bilan: dangling reference qanday oldi olinadi

- **TypeScript/Node.js:** GC reference bor ekan obyektni saqlaydi, dangling'ning o'zi yo'q. Narx: xotira bo'shash vaqti ko'rinmaydi, va har obyekt heap'da.
- **Go:** escape analysis lokal o'zgaruvchiga reference qaytarilsa uni heap'ga o'tkazadi (`return &x` ishlaydi). Qulay, lekin ajratma yashirin va GC yuki ortadi.
- **C:** yuqoridagi `yangi_nom` kompilyatsiya bo'ladi (ba'zi compiler'lar ogohlantiradi), xato run-time'da yoki umuman bilinmaydi.
- **C++:** `string_view` yoki reference lokal obyektga osilib qolishi mumkin, tekshiruv faqat sanitizer/clang-tidy orqali. Rust'da shu sinf xato E0597/E0515/E0716 sifatida compile vaqtida.

## Xulosa

- Lifetime - reference yaroqli bo'lgan kod oralig'i; reference qaragan qiymatdan uzoq yashay olmaydi.
- `'a` annotatsiyasi hech narsaning yashash muddatini o'zgartirmaydi: funksiya imzosida kirish va chiqish reference'lari orasidagi bog'lanishni e'lon qiladi, tekshiruv compile vaqtida.
- E0106: imzo natijaning qaysi kirishdan olinganini aytmaydi (`<'a>` qo'shing yoki egalik bilan qaytaring). E0597: qiymat reference'dan oldin drop bo'ladi. E0515: lokal qiymatga reference qaytarilmoqda. E0716: oraliq qiymat statement oxirida drop bo'ladi.
- Bitta `'a` ikki parametrga qo'yilsa, natija ikkalasining kesishmasiga cheklanadi; faqat kerak bo'lgan parametrga bog'lang.
- Tana imzoga qarshi tekshiriladi: "lifetime may not live long enough" imzo va'dasi buzilganini bildiradi.
