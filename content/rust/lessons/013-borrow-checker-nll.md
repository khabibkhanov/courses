---
n: 13
slug: borrow-checker-nll
title: "Borrow checker ichida: NLL va two-phase borrow"
summary: "Borrow qancha yashaydi: scope oxirigacha emas, oxirgi ishlatilishigacha (non-lexical lifetimes). Two-phase borrow v.push(v.len()) kodini nega mumkin qiladi, extend_from_slice(&v) nega mumkin emas, va NLL ham qabul qilmaydigan 'shartli return' holatini qanday aylanib o'tish."
duration: 45
sources:
  - id: rfc-nll
    note: "RFC 2094 (Non-lexical lifetimes): motivatsiya, lifetime'ni scope emas, nuqtalar to'plami (CFG) sifatida ko'rish; 'Problem case #3' (shartli return) NLL doirasidan tashqarida qolgan holat"
  - id: rustc-dev-guide
    note: "Borrow check bo'limi: NLL regionlari va borrow'larning tirikligi (liveness) tushunchasi (umumiy yo'nalish; aniq bo'lim nomi tekshirilmagan)"
  - id: rust-book
    note: "Ch. 4.2 References and Borrowing: reference'ning scope'i e'lon qilingan joydan oxirgi ishlatilgan joygacha tugashi haqidagi qism"
quiz:
  - q: |
      Quyidagi kod kompilyatsiya bo'ladimi?

      ```rust
      let mut v = vec![1, 2, 3];
      let birinchi = &v[0];
      println!("{birinchi}");
      v.push(4);
      ```
    options:
      - "Yo'q: `birinchi` scope oxirigacha tirik bo'ladi va `push` E0502 beradi"
      - "Yo'q: println! `birinchi`ni ko'chiradi va `v` bo'sh qolib `push` xato beradi"
      - "Ha: borrow oxirgi ishlatilishda (println!) tugaydi, keyin `push` mumkin"
      - "Faqat release profilida: optimizator ishlatilmaydigan borrow'ni olib tashlaydi"
    answer: 2
    explain: "NLL (Rust 1.36 dan barcha edition'larda) borrow'ning yashashini reference'ning scope'idan emas, keyingi ishlatilishlaridan (liveness) aniqlaydi. `birinchi` println!'dan keyin hech qayerda ishlatilmaydi, shuning uchun `v.push(4)` paytida borrow tirik emas."
  - q: "`v.push(v.len())` nega kompilyatsiya bo'ladi, `v.extend_from_slice(&v)` esa yo'q?"
    options:
      - "`len()` Copy qiymat beradi, shuning uchun `push` `&mut` borrow olmaydi, `extend_from_slice` esa oladi"
      - "Aslida ikkalasi ham kompilyatsiya bo'ladi: two-phase borrow har qanday argumentdagi shared borrow'ga ruxsat beradi"
      - "Aslida ikkalasi ham kompilyatsiya bo'lmaydi: `&mut v` borrow'i faol bo'lgach argumentda `v`ni o'qib bo'lmaydi"
      - "Two-phase borrow: `len()` `&mut` borrow faollashguncha tugaydi, `&v` esa chaqiruv davomida ham tirik turadi"
    answer: 3
    explain: "Two-phase borrow: auto-ref qilingan `&mut` receiver avval 'reserved' bosqichda turadi, shu paytda shared o'qishlar mumkin. `len()` natijasi (usize) argumentga ko'chib bo'lgach, &mut faollashadi. `extend_from_slice(&v)` da esa `&v` reference o'zi argument sifatida chaqiruv davomida yashaydi, faollashish paytida ham, shuning uchun E0502."
  - q: "NLL'ning asosiy g'oyasi qaysi?"
    options:
      - "Borrow scope oxirigacha yashaydi, lekin kompilyator xato chiqsa uni o'zi qisqartiradi"
      - "Borrow reference'ning oxirgi ishlatilishigacha tirik hisoblanadi"
      - "Har bir borrow faqat o'zi olingan bitta statement davomida tirik hisoblanadi"
      - "Borrow checker run-time'da ishlab, faqat haqiqatan yuz bergan to'qnashuvni topadi"
    answer: 1
    explain: "Lifetime/region endi kod nuqtalarining to'plami: reference qayerlarda hali ishlatilishi mumkin bo'lsa, o'sha nuqtalarda tirik. Tekshiruv compile vaqtida bajariladi va barcha mumkin yo'llarni (if/loop) hisobga oladi."
  - q: |
      Nega bu kod kompilyatsiya bo'lmaydi?

      ```rust
      let mut s = String::from("a");
      let r = &mut s;
      if s.len() > 5 {
          r.push('x');
      }
      ```
    options:
      - "`s.len()` paytida `r` hali ham tirik, chunki u if ichida ishlatiladi: E0502"
      - "`r` mutable reference, uni shartli blok ichida ishlatib bo'lmaydi: E0596"
      - "`len()` mutable borrow oladi va `r` bilan ikkinchi &mut yuzaga keladi: E0499"
      - "if ichida tashqaridan olingan reference'ni ishlatish taqiqlangan: E0597"
    answer: 0
    explain: "NLL tahlili statik: shart run-time'da false bo'lsa ham, kod yo'llaridan birida `r.push` bajarilishi mumkin, demak `r` `s.len()` nuqtasida tirik. Tuzatish: `s.len()` ni `&mut s` dan oldin hisoblash."
  - q: "`fn topish(v: &mut Vec<String>) -> &mut String` ichida siklda `return s;` (s - `iter_mut()` elementi) va sikldan keyin `v.push(..)` bor. Nega E0499 chiqadi?"
    options:
      - "Siklda `return s;` iteratorni yopmaydi, shuning uchun `iter_mut()` borrow'i har qanday funksiyada abadiy qoladi"
      - "`push` Vec'ni yangi manzilga ko'chiradi, `iter_mut()` esa sikldan keyin ham eski buferga qarab ishlayveradi"
      - "Qaytadigan reference imzodagi lifetime'ga bog'langani uchun borrow boshqa kod yo'llarida ham tirik deb sanaladi"
      - "`iter_mut()` Vec'ni funksiyada bir marta qarz oladi va shu sabab keyin Vec'ga umuman murojaat qilib bo'lmaydi"
    answer: 2
    explain: "Bu RFC 2094dagi 'problem case #3'. Return qiladigan yo'l borrow'ni chaqiruvchiga uzatgani uchun compiler `*v` borrow'ini butun funksiya davomida (return qilmaydigan yo'llarda ham) tirik hisoblaydi. Aylanib o'tish: avval `position()` bilan indeksni toping, `return &mut v[i]` qiling, keyin push."
  - q: "`let r = &v; let n = if v.is_empty() { 0 } else { r[0] }; v.push(n);` ni qanday baholaysiz?"
    options:
      - "E0502: `r` scope oxirigacha tirik, shuning uchun `v.push(n)` mumkin emas"
      - "E0382: `r[0]` elementni `n`ga ko'chiradi va `v` yaroqsiz bo'lib qoladi"
      - "Kompilyatsiya bo'ladi: `r` borrow'i `push` dan oldin tugagan"
      - "E0499: `v.is_empty()` va `r` birga ikkita mutable borrow hosil qiladi"
    answer: 2
    explain: "Shared borrow'lar bir-biriga xalaqit bermaydi (`v.is_empty()` va `r`). `r`ning oxirgi ishlatilishi `r[0]`, `usize` Copy qiymat `n`ga nusxalanadi. `v.push(n)` paytida hech qanday reference tirik emas."
task:
  title: "Shartli return va noto'g'ri tartib: ikkita borrow xatosini tuzating"
  prompt: |
    Starter kod KOMPILYATSIYA BO'LMAYDI. Unda ikkita muammo bor: (1) `qurilma_top` funksiyasi ro'yxatdan "gps" bilan boshlanadigan qurilmani qaytaradi, topilmasa yangisini qo'shadi, lekin E0499 beradi (shartli return holati); (2) `main`da `birinchi` reference'i `qurilma_top` chaqiruvidan keyin ham ishlatilgani uchun E0502 chiqadi.

    Vazifa: funksiya imzosi va `.clone()`siz ikkala xatoni tuzating. Kutilgan chiqish:

    ```
    birinchi: kamera-1
    ["kamera-1", "gps-yangi-A"]
    ```
  lang: rust
  starter: |
    fn qurilma_top(royxat: &mut Vec<String>) -> &mut String {
        for q in royxat.iter_mut() {
            if q.starts_with("gps") {
                return q;
            }
        }
        royxat.push(String::from("gps-yangi"));
        royxat.last_mut().unwrap()
    }

    fn main() {
        let mut royxat = vec![String::from("kamera-1")];
        let birinchi = &royxat[0];
        qurilma_top(&mut royxat).push_str("-A");
        println!("birinchi: {birinchi}");
        println!("{royxat:?}");
    }
  solution: |
    fn qurilma_top(royxat: &mut Vec<String>) -> &mut String {
        if let Some(i) = royxat.iter().position(|q| q.starts_with("gps")) {
            return &mut royxat[i];
        }
        royxat.push(String::from("gps-yangi"));
        royxat.last_mut().unwrap()
    }

    fn main() {
        let mut royxat = vec![String::from("kamera-1")];
        let birinchi = &royxat[0];
        println!("birinchi: {birinchi}");
        qurilma_top(&mut royxat).push_str("-A");
        println!("{royxat:?}");
        assert_eq!(royxat.len(), 2);
    }
  solutionNotes: |
    - Xato 1: `return q` qaytarilayotgan reference'ni funksiya imzosidagi lifetime bilan bog'laydi, compiler `iter_mut()` borrow'ini return qilmaydigan yo'llarda ham tirik deb hisoblaydi va keyingi `push` E0499 beradi (RFC 2094'dagi problem case #3).
    - Yechim: qidiruvni shared borrow bilan (`iter().position(..)`) qilib, natijani `usize` indeks sifatida oling. Indeks Copy qiymat, borrow `position` tugagach yo'qoladi. Keyin `&mut royxat[i]` ni qaytarish yangi, qisqa borrow.
    - Xato 2: `birinchi` o'qishi `qurilma_top(&mut ..)` dan keyin turgani uchun shared borrow `&mut` chaqiruvi paytida tirik edi (E0502). `println!` ni oldinga ko'chirish borrow'ni oxirgi ishlatilishida tugatadi.
    - Ikkala tuzatish ham NLL qoidasiga tayanadi: kodni borrow'lar vaqt bo'yicha ajralib turadigan qilib tartiblash.
  checklist:
    - "`qurilma_top` imzosi o'zgarmagan va E0499 yo'q"
    - "Qidiruv `position` orqali indeks bilan bajarilgan"
    - "`birinchi` chop etilishi `&mut` chaqiruvidan oldin"
    - "`.clone()` ishlatilmagan, chiqish kutilgan ikki qatordan iborat"
---

## Muammo

12-darsda qoidani o'rgandingiz: bir vaqtda yoki ko'p `&`, yoki bitta `&mut`. Lekin "bir vaqtda" nimani anglatadi? Agar borrow reference yashaydigan scope oxirigacha davom etsa, quyidagi ko'rinishdagi aniq xavfsiz kod ham rad etilardi:

```rust run
fn main() {
    let mut v = vec![1, 2, 3];
    let birinchi = &v[0];
    println!("{birinchi}");
    v.push(4);
    println!("{v:?}");
}
```

```text
1
[1, 2, 3, 4]
```

`birinchi` `main` oxirigacha scope'da, lekin `push` paytida unga hech kim murojaat qilmaydi. Lexical lifetime'lar davrida aynan shunday kod rad etilardi va dasturchilar reference'ni ortiqcha `{ }` blokka o'rab, borrow'ni qo'lda qisqartirishga majbur edi. Hozir bunday kod ishlaydi. Bu dars sababini ochadi: borrow checker aslida nimani tekshiradi, borrow qachon tugaydi, va u nimani hali ham qabul qilmaydi. Shu bilimsiz E0499/E0502 xabarlari "tasodifiy" ko'rinadi, ular bilan esa xabar aniq o'qiladi.

## Asosiy g'oya

### Non-lexical lifetimes (NLL)

Eski model: reference'ning borrow'i uning o'zgaruvchisi scope'ining oxirigacha yashaydi (lexical, ya'ni `{ }` bloklar bo'yicha). **NLL** (non-lexical lifetimes, RFC 2094) modeli: borrow reference e'lon qilingan nuqtadan to uning oxirgi ishlatilishigacha, kod bajarilish yo'llari (control flow graph) bo'yicha tirik. Reference'ning scope'i emas, **liveness** (hali ishlatilishi mumkinmi) hal qiladi. NLL 2018 edition bilan keldi, release notes esa 1.36 versiyasida uning 2015 edition'da ham yoqilganini yozadi. Shuning uchun Rust 1.36 dan beri barcha edition'larda ishlaydi.

Yuqoridagi misolda `birinchi`ning oxirgi ishlatilishi `println!`. Undan keyingi nuqtalarda u tirik emas, shuning uchun `v.push(4)` paytida shared borrow yo'q.

```mermaid
flowchart LR
    A["let birinchi = &v[0]"] --> B["println!(birinchi)<br/>oxirgi ishlatilish"]
    B --> C["v.push(4)<br/>&mut kerak"]
    C --> D["println!(v)"]
    A -. "borrow tirik" .-> B
```

Rasmda punktir chiziq borrow yashaydigan oraliqni ko'rsatadi: A dan B gacha. `v.push` (C) nuqtasi bu oraliqdan tashqarida.

### Tirik bo'lish "barcha yo'llar" bo'yicha

Tahlil statik. Agar kodda keyingi ishlatilish hatto bitta shartli tarmoqda bo'lsa, borrow shu tarmoq yo'liga kiruvchi barcha nuqtalarda tirik hisoblanadi. Bu kod kompilyatsiya bo'lmaydi:

```rust
fn main() {
    let mut s = String::from("a");
    let r = &mut s;
    if s.len() > 5 {
        r.push('x');
    }
    println!("{s}");
}
```

```text
error[E0502]: cannot borrow `s` as immutable because it is also borrowed as mutable
 --> src/main.rs:4:8
  |
3 |     let r = &mut s;
  |             ------ mutable borrow occurs here
4 |     if s.len() > 5 {
  |        ^ immutable borrow occurs here
5 |         r.push('x');
  |         - mutable borrow later used here
```

Shart ("a" uzunligi 1) amalda hech qachon rost bo'lmaydi, lekin compiler qiymatlarni hisoblamaydi, yo'llarni ko'radi: `if` tarmog'ida `r.push` bor, demak `s.len()` nuqtasida `r` hali tirik. Xabardagi uch yorliq (`mutable borrow occurs here`, `immutable borrow occurs here`, `mutable borrow later used here`) aynan shu liveness ni ko'rsatadi: "later used here" - tirik qilib ushlab turgan joy. Tuzatish: `s.len()` ni `&mut s` dan oldin hisoblash yoki `r`ni `if`dan keyin yaratish.

### Qachon NLL ishlamaydi: Drop va regionlar

NLL faqat Drop chaqirmaydigan reference'lar uchun "oxirgi ishlatilish"ni oladi. Agar qiymat o'zi Drop implement qilsa va ichida reference saqlasa, drop ham "ishlatilish" hisoblanadi, shuning uchun borrow scope oxirigacha (drop nuqtasigacha) cho'ziladi (lifetime'li struct'lar 17-darsda). Oddiy `&T` va `&mut T` uchun bu cheklov yo'q.

## Chuqurroq: two-phase borrow va NLL cheklovi

### Compiler ichida: loan, region va liveness

`rustc` borrow checker'i ishini uch tushuncha bilan tasvirlaydi. **Loan** - har bir `&` yoki `&mut` ifodasi hosil qilgan "qarz" yozuvi: qaysi joy (place) va qaysi turda (shared/mutable) qarz olingan. **Region** - o'sha qarz tirik bo'lishi kerak bo'lgan kod nuqtalari to'plami. Region'ni **liveness** aniqlaydi: reference o'zgaruvchisi qaysi nuqtalarda keyin ishlatilishi mumkin bo'lsa, shu nuqtalar regionga kiradi. Tekshiruv esa oddiy: region ichidagi har bir nuqtada, loan'ga zid harakat (shared loan paytida yozish, mutable loan paytida har qanday o'qish yoki yozish, loan paytida move) bo'lmasligi kerak. Xato xabarining yorliqlari aynan shu uchlikni ko'rsatadi: loan hosil bo'lgan joy, zid harakat va regionni cho'zayotgan "later used here" nuqtasi.

Siklda region sikl tanasi bo'ylab aylanib, ya'ni oldingi iteratsiyadan keyingisiga ham o'tadi. Shuning uchun bir iteratsiyada yaratilib, shu iteratsiyada ishlatib bo'lingan reference keyingi iteratsiyaga xalaqit qilmaydi:

```rust run
fn main() {
    let mut yozuvlar = vec![String::from("gps-1"), String::from("gps-2")];

    for i in 0..3 {
        let oxirgi = &yozuvlar[yozuvlar.len() - 1];
        println!("iteratsiya {i}: oxirgi = {oxirgi}");
        yozuvlar.push(format!("gps-{}", i + 3));
    }
    println!("{}", yozuvlar.len());
}
```

```text
iteratsiya 0: oxirgi = gps-2
iteratsiya 1: oxirgi = gps-3
iteratsiya 2: oxirgi = gps-4
5
```

Har iteratsiyada `oxirgi` yaratiladi, `println!`da ishlatiladi va `push`dan oldin tugaydi. Agar `oxirgi`ni sikldan tashqarida e'lon qilib, `push`dan keyin ham ishlatsangiz (masalan, sikldan keyin chop etsangiz), region sikl ichidagi `push` nuqtasini ham qamrab oladi va E0502 chiqadi. Qoida o'sha, tahlil esa grafdagi barcha yo'llar bo'yicha.


### v.push(v.len())

Bu kod kompilyatsiya bo'ladi:

```rust run
fn main() {
    let mut v = vec![10, 20, 30];
    v.push(v.len());
    println!("{v:?}");
}
```

```text
[10, 20, 30, 3]
```

Qarang: `v.push(...)` metod chaqiruvida receiver `&mut v` bo'ladi (auto-ref), argument `v.len()` esa `&v` shared borrow talab qiladi. Sodda tartib bo'yicha `&mut v` avval olinadi va `v.len()` unga to'qnashadi. Aslida ishlash tartibi **two-phase borrow** bilan tushuntiriladi: `&mut v` avval **reserved** (zahiralangan) bosqichda turadi, shu paytda shared o'qishlarga ruxsat bor; argumentlar hisoblanib bo'lgach, chaqiruv boshlanganda borrow **activated** (faol) bo'ladi va `&mut` sifatida ishlaydi. `v.len()` `usize` qaytaradi va tugaydi, shuning uchun faollashish paytida shared borrow yo'q. Two-phase faqat compiler avtomatik hosil qilgan `&mut` (metod receiver'i) uchun ishlaydi, qo'lda yozilgan `let r = &mut v;` uchun emas.

Argument reference'ni chaqiruv davomida ushlab tursa, two-phase yordam bermaydi:

```rust
fn main() {
    let mut v = vec![1, 2, 3];
    v.extend_from_slice(&v);
    println!("{v:?}");
}
```

```text
error[E0502]: cannot borrow `v` as mutable because it is also borrowed as immutable
 --> src/main.rs:3:5
  |
3 |     v.extend_from_slice(&v);
  |     ^^-----------------^--^
  |     | |                 |
  |     | |                 immutable borrow occurs here
  |     | immutable borrow later used by call
  |     mutable borrow occurs here
```

Bu kod kompilyatsiya bo'lmaydi. Xabarning `immutable borrow later used by call` yorlig'i aytadi: `&v` argument sifatida chaqiruv ichiga kiradi va `&mut v` faollashganda ham tirik. Bunday joyda `extend_from_slice(&v)` ma'no jihatidan ham xavfli: `extend` Vec'ni kengaytirib, bufer ko'chirishi mumkin, argument slice esa eski buferga qarab qolardi (9-dars). Yechim: `let nusxa = v.clone(); v.extend_from_slice(&nusxa);` yoki `v.extend_from_within(..)` (Vec'ning o'z metodi).

### Shartli return: NLL ham rad etadigan kod

RFC 2094 ataylab hal qilinmagan holatni "problem case #3" deb ataydi: reference ba'zi tarmoqda chaqiruvchiga qaytariladi, boshqa tarmoqda esa shu qiymatni qayta o'zgartirmoqchisiz. Haqiqiy xato:

```rust
fn topish(v: &mut Vec<String>) -> &mut String {
    for s in v.iter_mut() {
        if s.starts_with("gps") {
            return s;
        }
    }
    v.push(String::from("gps-yangi"));
    v.last_mut().unwrap()
}

fn main() {
    let mut v = vec![String::from("a")];
    println!("{}", topish(&mut v));
}
```

```text
error[E0499]: cannot borrow `*v` as mutable more than once at a time
 --> src/main.rs:7:5
  |
1 | fn topish(v: &mut Vec<String>) -> &mut String {
  |              - let's call the lifetime of this reference `'1`
2 |     for s in v.iter_mut() {
  |              - first mutable borrow occurs here
3 |         if s.starts_with("gps") {
4 |             return s;
  |                    - returning this value requires that `*v` is borrowed for `'1`
...
7 |     v.push(String::from("gps-yangi"));
  |     ^ second mutable borrow occurs here
```

Bu kod kompilyatsiya bo'lmaydi (to'liq xabarda ikkinchi shunday xato ham bor, `last_mut` qatori uchun). Muhim yorliq: `returning this value requires that `*v` is borrowed for `'1``. `'1` - funksiya imzosidagi chiquvchi reference'ning lifetime'i (16-darsda). `return s` qaytariladigan reference'ni shu lifetime bilan bog'laydi, va compiler `iter_mut()` borrow'ini butun funksiya davomida (return qilmaydigan yo'llarda ham) tirik deb hisoblaydi. Aslida `return`ga yetmagan yo'lda borrow tugagan. Hozirgi borrow checker buni ajrata olmaydi: bu NLL'ning ma'lum cheklovi. Bu cheklov RFC 2094'ning o'zida tilga olingan va Rust 1.100.1'da yuqoridagi kod hali ham rad etiladi (xabar yuqorida haqiqiy `rustc` chiqishi).

Amaliy aylanib o'tish: qidiruvni qisqa shared borrow bilan qilib, natijani Copy qiymat (indeks) sifatida oling:

```rust run
fn topish(v: &mut Vec<String>) -> &mut String {
    if let Some(i) = v.iter().position(|s| s.starts_with("gps")) {
        return &mut v[i];
    }
    v.push(String::from("gps-yangi"));
    v.last_mut().unwrap()
}

fn main() {
    let mut v = vec![String::from("a")];
    topish(&mut v).push('!');
    topish(&mut v).push('?');
    println!("{v:?}");
}
```

```text
["a", "gps-yangi!?"]
```

`position` iterator'i shared borrow oladi va natijada `Option<usize>` qaytaradi: u hech qanday reference ushlab turmaydi. `if let` tanasida `&mut v[i]` yangi, qisqa borrow va u darhol qaytariladi. Boshqa yo'lda borrow yo'q, shuning uchun `push` mumkin. Ikkinchi chaqiruv mavjud elementni topadi va ikkala `push` bir elementga yozadi: natija `["a", "gps-yangi!?"]`. Bu pattern (indeks orqali ikki bosqichli murojaat) 19-darsda to'liq o'rganiladi.

## Misol: xatoni borrow vaqt chizig'idan o'qish

Xato xabarini o'qish ketma-ketligi har safar bir xil:

1. Xabardagi "first/immutable/mutable borrow occurs here" yorlig'idan borrow qaysi qatorda boshlanishini toping.
2. "later used here" yorlig'idan uning keyingi ishlatilishini toping. Borrow shu ikki qator oralig'ida tirik.
3. To'qnashuvchi harakat (push, assignment, move, `&mut`) shu oraliqda turibdi. Ikki variant: harakatni oraliqdan tashqariga ko'chirish, yoki oraliqni qisqartirish (keyingi ishlatilishni oldinga olish yoki qiymatni nusxalash).

```rust run
struct Stats {
    soni: u32,
    jami: f64,
}

fn qosh(stats: &mut Stats, x: f64) {
    stats.soni += 1;
    stats.jami += x;
}

fn main() {
    let mut stats = Stats { soni: 0, jami: 0.0 };

    let oldingi = &stats;
    let oldingi_soni = oldingi.soni;
    qosh(&mut stats, 40.5);

    let r = &mut stats;
    r.soni += 1;
    let yangi = &stats;
    println!(
        "soni: {} -> {}, jami {}",
        oldingi_soni, yangi.soni, yangi.jami
    );
}
```

```text
soni: 0 -> 2, jami 40.5
```

Bu yerda uchta borrow ketma-ket yashaydi va hech biri o'zidan keyingisi bilan kesishmaydi. `oldingi` faqat `oldingi_soni` ni olish uchun kerak edi: u o'qilgan qiymat `u32` (Copy) bo'lgani uchun, `oldingi` o'z ishini tugatadi va `qosh(&mut stats, ..)` mumkin bo'ladi. `r` (mutable) oxirgi marta `r.soni += 1` da ishlatiladi, `yangi = &stats` esa undan keyin keladi. Agar `r`ning oxirgi ishlatilishini `println!` dan keyinga ko'chirsangiz, `&stats` olish E0502 beradi: aynan 12-darsdagi xato.

## Qachon qo'llamaslik kerak

NLL qoidalarini "hiyla" sifatida ishlatish (borrow tugashini qasddan oxirgi ishlatilishga yaqinlashtirib kodni to'g'ri chiqarish) foydali, lekin ikkita holatda zarar qiladi.

Birinchisi, borrow'lar chalkash o'zaro bog'liq bo'lsa, kodni tartiblash har safar "kechki bo'lib qolgan qator"ni qidirishga aylanadi. Bu dizayn signali: funksiya haddan ko'p ishni bir vaqtda qilyapti. Uni ikkiga bo'lish yoki maydonlarni alohida strukturaga ajratish (19-dars) toza yechim.

Ikkinchisi, "problem case #3" kabi holatlarda compiler to'g'ri kodni rad etadi. Bunda kodni indeks yoki ikki bosqichli murojaat bilan qayta yozish odatda yetadi, lekin sizga tuyulganicha "to'g'ri" bo'lgan kodni compiler rad etishi mumkinligini bilish kerak. `unsafe` bilan aylanib o'tish bu yerda deyarli har doim noto'g'ri tanlov: xavfsiz muqobil bor va xavfsiz abstraksiyani noto'g'ri yozish UB beradi (68-dars).

NLL va two-phase borrow faqat compiler'ning tahlili, ular xotira modeli kafolatini kamaytirmaydi: "reference tirik ekan, qiymat o'zgarmaydi" qoidasi hamon amal qiladi.

## Boshqa tillar bilan: tekshiruv qaysi paytda

- **TypeScript/Node.js:** reference yashash muddati degan tushuncha yo'q, GC "hech kim ko'rmaydi" paytini topadi. "Borrow" ham yo'q: massivni sikl ichida o'zgartirsangiz, natija run-time'da kutilmagan bo'ladi.
- **Go:** `append` dan keyin eski slice eski massivga qarab qolishi mumkin va bu faqat testda yoki run-time'da topiladi. Rust buni E0502 bilan compile vaqtida to'xtatadi.
- **C++:** iterator invalidation (`vector::push_back` paytida iteratorni ishlatish) UB, sanitizer yoki tasodif topadi. Rust'ning borrow checker'i shu sinfni tip tekshiruvi bilan yo'q qiladi, NLL esa uning "ortiqcha qattiqqo'lligini" kamaytirdi.
- **C:** pointer'ning "tirik" muddatini dasturchi o'zi kuzatadi. NLL aynan shu kuzatuvni avtomatlashtirgan va dasturchi o'rniga compiler bajaradigan versiyasi.

## Xulosa

- Borrow reference'ning scope oxirigacha emas, oxirgi ishlatilishigacha (liveness bo'yicha, barcha kod yo'llari hisobga olingan holda) yashaydi: bu NLL, Rust 1.36 dan barcha edition'larda.
- Xabardagi "later used here" yorlig'i borrow'ni tirik ushlab turgan keyingi ishlatilishni ko'rsatadi: tuzatish yo harakatni, yo shu ishlatilishni ko'chirish.
- Two-phase borrow auto-ref qilingan `&mut` ga `v.push(v.len())` yozishga imkon beradi; argument reference'i chaqiruv davomida yashasa (`v.extend_from_slice(&v)`) E0502.
- Shartli `return` bilan qaytarilgan reference NLL'da ham butun funksiyaga cho'ziladi (problem case #3, E0499): indeks orqali ikki bosqichli murojaat bilan aylanib o'ting.
- Borrow vaqt chizig'ini o'qing: boshlanish, keyingi ishlatilish va to'qnashuvchi harakat. Muammoning yechimi odatda tartibni o'zgartirish.
