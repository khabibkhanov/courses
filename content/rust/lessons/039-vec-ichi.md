---
n: 39
slug: vec-ichi
title: "Vec ichki tuzilishi: capacity, o'sish va reallocation"
summary: "Vec<T> ichida nima bor (pointer, len, capacity), push qachon heap'da yangi joy so'raydi, with_capacity va reserve nima uchun kerak, nima kafolatlangan va nima faqat joriy implementatsiya, hamda element reference'i push'dan keyin nega yashamaydi."
duration: 40
sources:
  - id: rust-std
    note: "Vec hujjati: Memory layout, Capacity and reallocation va Guarantees bo'limlari; reserve, shrink_to_fit, swap_remove, retain va drain metodlari"
  - id: rust-nomicon
    note: "Vec'ni noldan yozish bo'limi: pointer, cap va len uchligi, o'sish mantig'i"
  - id: perf-book
    note: "Heap Allocations bo'limidagi Vec va Vec Growth qismlari: oldindan sig'im berish"
quiz:
  - q: "Quyidagi kod nechta marta heap'da yangi joy so'raydi (Rust 1.100.1 da, joriy implementatsiya bo'yicha)? `let mut v = Vec::with_capacity(100); for i in 0..100 { v.push(i as u32); }`"
    options:
      - "100 marta: har bir `push` yangi element uchun joy so'raydi"
      - "Ikki marta: `with_capacity`da va birinchi `push`da yana bir"
      - "Bir marta: `with_capacity(100)`da, `push`lar shu joyni to'ldiradi"
      - "Hech qancha: elementlari kam bo'lgan `Vec` stack'da turadi va heap so'ramaydi"
    answer: 2
    explain: "with_capacity(n) kafolat bo'yicha aynan n element uchun allocation so'raydi va len capacity'ga yetmaguncha push qayta allocate qilmaydi. Vec hech qachon 'small optimization' qilmaydi: elementlar doim heap'da, stack'da faqat uch so'zlik Vec o'zi turadi."
  - q: "Vec<u8> va Vec<[u8; 1000]> uchun size_of qiymatlari qanday?"
    options:
      - "Ikkalasi ham 24 bayt (64-bit platformada)"
      - "`Vec<u8>` 24 bayt, `Vec<[u8; 1000]>` esa 1016 bayt"
      - "`Vec<u8>` 8 bayt, `Vec<[u8; 1000]>` esa 8000 bayt"
      - "Ikkalasida ham elementlar soniga qarab o'sib boradi"
    answer: 0
    explain: "Vec o'zi faqat pointer, capacity va len (uchta so'z) saqlaydi. Elementlar heap'da. Shuning uchun Vec<T> o'lchami T ga ham, elementlar soniga ham bog'liq emas. Hujjat maydonlar tartibini kafolatlamaydi, lekin uch so'zlik tuzilma shu."
  - q: "`let first = &v[0]; v.push(1.0); println!(\"{first}\");` nega kompilyatsiya bo'lmaydi?"
    options:
      - "`push` avval `v[0]`ni yangi buferga move qiladi, `first` esa move qilingan qiymat"
      - "`&v[0]` `Copy` bo'lmagan qiymat talab qiladi, `f64` uchun esa reference olinmaydi"
      - "`println!` `first`ni move qiladi, `push` esa move qilingan `v`ni ishlata olmaydi"
      - "`first` borrow'i hali tirik, `push` esa `&mut v` so'raydi: E0502"
    answer: 3
    explain: "Realloc elementlarni boshqa manzilga ko'chiradi, eski reference noto'g'ri joyga qaraydi. C++'da bu iterator invalidation va UB. Rust buni compile vaqtida E0502 bilan to'xtatadi: &v[0] yashar ekan, &mut v olib bo'lmaydi."
  - q: "100 ta element qo'shilgan Vec'ga `clear()` chaqirildi. Keyin nima to'g'ri?"
    options:
      - "`len` 0 bo'ladi va bufer heap'ga qaytariladi, `capacity` ham 0 bo'ladi"
      - "`len` 0 bo'ladi, `capacity` o'zgarmaydi: bufer saqlanib, qayta ishlatiladi"
      - "`len` 100 qoladi, elementlar o'rniga default qiymatlar yoziladi"
      - "`len` 0 bo'ladi, elementlar esa `Vec` o'zi drop bo'lguncha drop qilinmaydi"
    answer: 1
    explain: "Hujjat: Vec hech qachon o'zi kichraymaydi, hatto bo'sh bo'lsa ham. clear va truncate faqat len'ni kamaytiradi (elementlarni drop qiladi). Xotirani qaytarish uchun shrink_to_fit yoki shrink_to chaqiriladi."
  - q: "Sizda 10 000 ta buyurtma bor va tartib muhim emas. Ro'yxat o'rtasidan bitta elementni olib tashlash uchun qaysi biri eng arzon?"
    options:
      - "`v.remove(i)`: keyingilarni suradi, lekin buni O(1) da bajaradi"
      - "`v.drain(i..=i)`: qolganlarni surmaydi, shuning uchun O(1)"
      - "`v.swap_remove(i)`: o'rniga oxirgisini qo'yadi, O(1), tartib buziladi"
      - "`v.retain(..)`: faqat `i`-elementga tegadi va shu yerda to'xtaydi"
    answer: 2
    explain: "remove i dan keyingi hamma elementni bir joyga suradi. swap_remove oxirgi elementni bo'sh joyga ko'chiradi, shuning uchun O(1), lekin tartibni o'zgartiradi. drain ham qolgan elementlarni suradi. retain butun Vec'ni aylanib chiqadi va predicate false qaytargan hammasini olib tashlaydi."
  - q: "Hujjat Vec o'sishi haqida nimani kafolatlaydi?"
    options:
      - "`Vec` to'lganda capacity har safar aniq ikki baravar oshirilishi kafolatlanadi"
      - "`push` amortizatsiyalangan O(1); aniq o'sish strategiyasi kafolatlanmaydi"
      - "Bo'sh `Vec`ga birinchi `push` qilinganda capacity aniq 4 bo'lishi kafolatlanadi"
      - "`reserve(n)` capacity'ni aniq `len + n` qiladi, ortiqcha joy so'ramaydi"
    answer: 1
    explain: "Ikki baravarlash va boshlang'ich 4 joriy implementatsiya (1.100.1 manba kodida ko'rinadi), hujjat esa 'hech qanday aniq strategiya kafolatlanmaydi' deydi. reserve(n) kamida n ta bo'sh joy ta'minlaydi, ortig'ini ham berishi mumkin; aniq n uchun reserve_exact bor, lekin u ham ortiqcha berishi mumkin."
task:
  title: "Telemetriya buferi: oldindan joy ajratish va ixchamlash"
  prompt: |
    Avtopark monitoring servisi har bir paketda yuzlab tezlik o'lchovini `Vec<Reading>` buferiga yig'adi. Ikkita funksiya yozilmagan yoki noto'g'ri:

    1. `ensure_room(buf, expected)`: bufer yaqin vaqtda `expected` ta yangi element qabul qiladi. Funksiya shundan keyin `expected` ta `push` qayta allocation'siz bajarilishini ta'minlashi kerak (bufer oldin bo'sh bo'lmasligi ham mumkin).
    2. `compact(buf)`: noto'g'ri o'lchovlarni (tezlik manfiy yoki 250 dan katta) olib tashlaydi va keyin ortiqcha xotirani heap'ga qaytaradi.

    Starter kompilyatsiya bo'ladi, lekin `cargo test` (yoki `rustc --test`) ikkala testda yiqiladi. Funksiyalarni tuzating, testlarga tegmang.
  lang: rust
  starter: |
    #[derive(Debug, Clone, PartialEq)]
    struct Reading {
        vehicle: u32,
        speed: f32,
    }

    fn ensure_room(buf: &mut Vec<Reading>, expected: usize) {
        // TODO: expected ta push uchun joy ajrating
        let _ = (buf, expected);
    }

    fn compact(buf: &mut Vec<Reading>) {
        // TODO: noto'g'ri o'lchovlarni olib tashlang va ortiqcha capacity'ni qaytaring
        let _ = buf;
    }

    fn main() {
        let mut buf = Vec::new();
        ensure_room(&mut buf, 3);
        buf.push(Reading { vehicle: 7, speed: 62.5 });
        buf.push(Reading { vehicle: 7, speed: -1.0 });
        buf.push(Reading { vehicle: 9, speed: 400.0 });
        compact(&mut buf);
        println!("{:?} cap={}", buf, buf.capacity());
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn room_is_reserved() {
            let mut buf: Vec<Reading> = Vec::new();
            ensure_room(&mut buf, 1000);
            let cap = buf.capacity();
            assert!(cap >= 1000);
            for i in 0..1000 {
                buf.push(Reading { vehicle: i, speed: 50.0 });
            }
            assert_eq!(buf.capacity(), cap);
        }

        #[test]
        fn compact_removes_invalid_and_shrinks() {
            let mut buf = Vec::with_capacity(64);
            for i in 0..10 {
                let speed = if i % 2 == 0 { 80.0 } else { -5.0 };
                buf.push(Reading { vehicle: i, speed });
            }
            compact(&mut buf);
            assert_eq!(buf.len(), 5);
            assert!(buf.iter().all(|r| r.speed == 80.0));
            assert!(buf.capacity() < 64);
        }
    }
  solution: |
    #[derive(Debug, Clone, PartialEq)]
    struct Reading {
        vehicle: u32,
        speed: f32,
    }

    fn ensure_room(buf: &mut Vec<Reading>, expected: usize) {
        buf.reserve(expected);
    }

    fn compact(buf: &mut Vec<Reading>) {
        buf.retain(|r| (0.0..=250.0).contains(&r.speed));
        buf.shrink_to_fit();
    }

    fn main() {
        let mut buf = Vec::new();
        ensure_room(&mut buf, 3);
        buf.push(Reading { vehicle: 7, speed: 62.5 });
        buf.push(Reading { vehicle: 7, speed: -1.0 });
        buf.push(Reading { vehicle: 9, speed: 400.0 });
        compact(&mut buf);
        println!("{:?} cap={}", buf, buf.capacity());
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn room_is_reserved() {
            let mut buf: Vec<Reading> = Vec::new();
            ensure_room(&mut buf, 1000);
            let cap = buf.capacity();
            assert!(cap >= 1000);
            for i in 0..1000 {
                buf.push(Reading { vehicle: i, speed: 50.0 });
            }
            assert_eq!(buf.capacity(), cap);
        }

        #[test]
        fn compact_removes_invalid_and_shrinks() {
            let mut buf = Vec::with_capacity(64);
            for i in 0..10 {
                let speed = if i % 2 == 0 { 80.0 } else { -5.0 };
                buf.push(Reading { vehicle: i, speed });
            }
            compact(&mut buf);
            assert_eq!(buf.len(), 5);
            assert!(buf.iter().all(|r| r.speed == 80.0));
            assert!(buf.capacity() < 64);
        }
    }
  solutionNotes: |
    - `reserve(expected)` kamida `expected` ta qo'shimcha element uchun joy ta'minlaydi (len + expected <= capacity). Bufer oldin bo'sh bo'lmasa ham to'g'ri ishlaydi, chunki mavjud elementlar hisobga olinadi. Aniq o'lchamga ehtiyoj bo'lsa `reserve_exact`, lekin u ham ortiqcha berishi mumkin.
    - `retain` bir o'tishda noto'g'ri elementlarni olib tashlaydi va qolganlarining tartibini saqlaydi. Har bir `remove` chaqirig'i O(n) bo'lardi, `retain` esa umuman O(n).
    - `retain` capacity'ni kamaytirmaydi: Vec hech qachon o'zi kichraymaydi. Xotirani qaytarish uchun `shrink_to_fit` kerak. Hujjat unda capacity ba'zan len'dan katta qolishi mumkinligini aytadi, shuning uchun test aniq tenglik emas, `capacity() < 64` ni tekshiradi.
    - Hot path'da (har paketda) `shrink_to_fit` qayta allocation'ga olib keladi: u faqat bufer uzoq yashaydigan, kam o'zgaradigan holatda mantiqli.
  checklist:
    - "`ensure_room` dan keyin `expected` ta push capacity'ni o'zgartirmaydi"
    - "`compact` manfiy va 250 dan katta tezliklarni olib tashlaydi, to'g'ri o'lchovlar tartibi saqlanadi"
    - "`compact` dan keyin capacity oldingisidan kichik"
    - "Testlar o'zgartirilmagan va ikkalasi ham o'tadi"
    - "`rustc --edition 2024 --test` ogohlantirishsiz kompilyatsiya bo'ladi"
---

## Muammo

Avtopark monitoring platformasi har soniyada minglab GPS nuqta qabul qiladi. Birinchi versiyada kod oddiy: `let mut points = Vec::new();` va sikl ichida `points.push(p)`. Kichik testlarda hammasi tez. Production'da esa profiler `malloc` va `memcpy` chaqiruvlarini ko'rsatadi, chunki har ro'yxat bir necha marta o'sadi va har o'sishda barcha elementlar yangi joyga ko'chadi.

Ikkinchi, nozikroq muammo: xotira haqida noto'g'ri tasavvur. Python yoki JavaScript'da massiv "o'zi o'sadi" va kim nima qilayotganini bilish shart emas. Rust'da `Vec` ham o'zi o'sadi, lekin u qanday o'sishini bilish uchta narsaga ta'sir qiladi: tezlik (qancha allocation), xotira (nega 1000 element uchun 1024 joy band) va to'g'rilik (nega `push`dan keyin element reference'i yashamaydi). Bu darsda `Vec` ichini ochamiz va hujjat nimani kafolatlashini, nimasi faqat bugungi implementatsiya ekanini ajratamiz.

## Asosiy g'oya

### Vec uch so'zdan iborat

`Vec<T>` stack'dagi kichik tuzilma: heap'dagi bufer boshiga pointer, `len` (nechta element haqiqatan bor) va `capacity` (bufer nechta elementga mo'ljallangan). 64-bit platformada bu uch so'z, ya'ni 24 bayt, T qanday bo'lishidan qat'i nazar. Elementlarning o'zi heap'da, bir butun uzluksiz blokda.

```mermaid
flowchart LR
    subgraph Stack
        V["Vec: ptr | len=2 | cap=4"]
    end
    subgraph Heap
        B["[ 62.5 | 71.0 | bo'sh | bo'sh ]"]
    end
    V -->|ptr| B
```

Chap tomonda faqat uch qiymat, o'ng tomonda elementlar. `len` dan keyingi joylar initsializatsiya qilinmagan: u yerda ma'noli qiymat yo'q va xavfsiz kod unga tegmaydi. Hujjat shuni ham yozadi: ABI barqaror emas va `Vec` maydonlar tartibini kafolatlamaydi, shuning uchun "ptr, len, cap" tartibiga tayanib unsafe kod yozmang, `as_ptr`, `len`, `capacity` kabi metodlardan foydalaning.

Ikkita muhim natija. Birinchisi, `Vec` hech qachon "small optimization" qilmaydi: kichik massivni stack'da saqlamaydi. Hujjat sabablarini keltiradi: elementlar manzili `Vec` ko'chirilganda o'zgarib qolardi va har kirishda qo'shimcha tekshiruv kerak bo'lardi. Ikkinchisi, `Vec` hech qachon o'zi kichraymaydi, hatto bo'sh qolsa ham: bo'shatib qayta to'ldirish allocator'ga murojaat qilmaydi.

### len va capacity

`push` ikki holatni ajratadi. `len < capacity` bo'lsa, element keyingi bo'sh joyga yoziladi va `len` bittaga oshadi: allocator ishtirok etmaydi. `len == capacity` bo'lsa, `Vec` kattaroq bufer so'raydi, eski elementlarni unga ko'chiradi (yoki allocator joyida kengaytiradi), eskisini bo'shatadi. Hujjatdagi kafolat: `push` va `insert` capacity yetarli bo'lsa hech qachon qayta allocation qilmaydi, `len == capacity` bo'lsa qiladi, va `capacity()` qiymati aniq, unga tayansa bo'ladi.

### O'sish strategiyasi: nima kafolatlangan

Hujjat aniq yozadi: `Vec` to'lib qolganda qanday o'sishi ham, `reserve` chaqirilganda ham aniq strategiya kafolatlanmagan. Faqat bitta narsa kafolatlangan: tanlangan strategiya `push`ni amortizatsiyalangan O(1) qiladi. Amortizatsiya shuni anglatadiki, ba'zi `push`lar qimmat (barcha elementlarni ko'chiradi), lekin uzun ketma-ketlikda o'rtacha narx doimiy. Bu faqat o'sish geometrik bo'lganda ishlaydi: har safar bir xil songa (masalan 4 taga) kengaytirilsa, jami ko'chirish soni O(n^2) bo'lardi.

Boshqa tomondan, std manba kodini o'qib, joriy implementatsiyani ko'rish mumkin (`library/alloc/src/raw_vec/mod.rs`). Rust 1.100.1 da yangi capacity `max(eski_capacity * 2, kerakli_o'lcham)` va u kamida kichik minimumdan kam emas: element hajmi 1 bayt bo'lsa 8, 1024 baytgacha bo'lsa 4, undan katta bo'lsa 1. Bu tafsilot kafolat emas va keyingi versiyalarda o'zgarishi mumkin; hujjatning o'zi "o'sish koeffitsienti doimiy bo'lmasligi ham mumkin" deydi. Kodingiz bunga tayanmasin, lekin mexanizmni tushunish uchun ko'rish foydali.

Aksincha, uchta narsa kafolatlangan: `vec![a, b, c]`, `vec![x; n]` va `Vec::with_capacity(n)` allocator'dan aynan n ta element uchun joy so'raydi (2 ning darajasigacha yaxlitlamaydi). Allocator undan ko'proq berishi mumkin, shuning uchun `capacity()` kamida n qaytaradi.

Capacity yana bir joyda ahamiyatli. Hujjatga ko'ra `len == capacity` bo'lsa, `Vec<T>` ni `Box<[T]>` ga (va aksincha) qayta allocation'siz, elementlarni ko'chirmasdan aylantirish mumkin. Shu sababli `into_boxed_slice()` oldin ortiqcha capacity'ni qaytaradi (`shrink_to_fit`), keyin o'sishni bilmaydigan, faqat pointer va uzunlikdan iborat tuzilmaga o'tadi. O'sishi tugagan, katta, uzoq yashaydigan ro'yxat uchun bu xotirani tejaydi: `Box<[T]>` capacity maydonini ham saqlamaydi.

## Chuqurroq: o'sishni ko'zga ko'rinadigan qilish

Hammasi bitta dasturda ko'rinadi. Quyidagi kod bo'sh `Vec<f64>`ga qiymat qo'shadi va capacity o'zgargan lahzalarni chop etadi, so'ng `()` (nol o'lchamli tip) uchun capacity'ni ko'rsatadi.

```rust run
use std::mem::size_of;

fn main() {
    println!("Vec<u8>: {} bayt", size_of::<Vec<u8>>());
    println!("Vec<f64>: {} bayt", size_of::<Vec<f64>>());
    println!("Vec<[u8; 1000]>: {} bayt", size_of::<Vec<[u8; 1000]>>());

    let mut speeds: Vec<f64> = Vec::new();
    println!("boshida: len={} cap={}", speeds.len(), speeds.capacity());

    let mut last_cap = speeds.capacity();
    for i in 0..40 {
        speeds.push(60.0 + i as f64);
        if speeds.capacity() != last_cap {
            println!(
                "push #{:>2}: len={:>2} cap {} -> {}",
                i + 1,
                speeds.len(),
                last_cap,
                speeds.capacity()
            );
            last_cap = speeds.capacity();
        }
    }

    let units: Vec<()> = vec![(); 5];
    println!("() uchun cap = {}", units.capacity());
}
```

```text
Vec<u8>: 24 bayt
Vec<f64>: 24 bayt
Vec<[u8; 1000]>: 24 bayt
boshida: len=0 cap=0
push # 1: len= 1 cap 0 -> 4
push # 5: len= 5 cap 4 -> 8
push # 9: len= 9 cap 8 -> 16
push #17: len=17 cap 16 -> 32
push #33: len=33 cap 32 -> 64
() uchun cap = 18446744073709551615
```

Chiqishdan uchta xulosa. Birinchisi: bo'sh `Vec::new()` umuman allocation qilmaydi (`cap=0`), birinchi `push` 4 joy so'raydi. Ikkinchisi: 40 ta element uchun faqat beshta o'sish bo'lgan (4, 8, 16, 32, 64), `push`larning katta qismi arzon. Uchinchisi: nol o'lchamli tip uchun xotira kerak emas, shuning uchun capacity `usize::MAX`. Raqamlar Rust 1.100.1, joriy implementatsiya natijasi: yuqoridagi kafolat emas.

### Oldindan joy ajratish

Ko'p holatda yig'iladigan elementlar sonini taxminan bilamiz: paketda 100 000 nuqta, so'rovda 50 ta buyurtma. Shunda `with_capacity` hamma o'sishlarni yo'q qiladi:

```rust run
fn count_growths(n: usize, mut v: Vec<u32>) -> usize {
    let mut growths = 0;
    let mut cap = v.capacity();
    for i in 0..n {
        v.push(i as u32);
        if v.capacity() != cap {
            growths += 1;
            cap = v.capacity();
        }
    }
    growths
}

fn main() {
    let n = 100_000;
    let plain = count_growths(n, Vec::new());
    let sized = count_growths(n, Vec::with_capacity(n));
    println!("Vec::new():       {plain} marta o'sdi");
    println!("with_capacity(n): {sized} marta o'sdi");
}
```

```text
Vec::new():       16 marta o'sdi
with_capacity(n): 0 marta o'sdi
```

Ikkala usul ham to'g'ri. Farq: birinchisida 16 ta qayta allocation va ularning har birida eski elementlarni ko'chirish (allocator joyida kengaytira olsa, ko'chirishsiz ham bo'lishi mumkin). Ikkinchisida bitta allocation. Bu mikro-optimizatsiya emas, lekin uni hamma joyga yoyish ham shart emas: avval o'lchang, `perf-book` ham aynan shunday maslahat beradi (86-darsda profiling).

Boshqa vositalar: `reserve(k)` `len + k` elementgacha joy ta'minlaydi (strategiya o'z ixtiyori bilan ko'proq berishi mumkin), `reserve_exact(k)` ortiqcha berishdan qochishga harakat qiladi, lekin bu ham kafolat emas: allocator ko'proq bergan bo'lishi mumkin. `collect()` esa iterator'ning `size_hint`idan foydalanib o'zi oldindan joy so'raydi (43-darsda). `shrink_to_fit()` ortiqcha capacity'ni qaytarishga harakat qiladi, `shrink_to(min)` esa berilgan minimumgacha.

### Element reference'i va push

Bu yerda Rust C++'dan farq qiladi. C++'da `std::vector` elementiga pointer olib, `push_back` qilsangiz, realloc bo'lsa pointer osilib qoladi (iterator invalidation, undefined behavior). Rust'da bu holat compile vaqtida to'xtatiladi. Bu kod kompilyatsiya bo'lmaydi:

```rust
fn main() {
    let mut speeds = vec![62.5, 71.0];
    let first = &speeds[0];
    speeds.push(80.0);
    println!("birinchi o'lchov: {first}");
}
```

```text
error[E0502]: cannot borrow `speeds` as mutable because it is also borrowed as immutable
 --> src/main.rs:4:5
  |
3 |     let first = &speeds[0];
  |                  ------ immutable borrow occurs here
4 |     speeds.push(80.0);
  |     ^^^^^^^^^^^^^^^^^ mutable borrow occurs here
5 |     println!("birinchi o'lchov: {first}");
  |                                  ----- immutable borrow later used here
```

Xatoni o'qish: compiler uch joyni ko'rsatadi. 3-qator `&speeds[0]` immutable borrow ochadi. 4-qator `push` `&mut speeds` talab qiladi. 5-qator `first` hali ishlatilyapti, demak immutable borrow shu yergacha yashaydi. Borrow checker bu qoidani (bitta `&mut` yoki ko'p `&`, ikkalasi bir vaqtda emas, 12-darsda) `Vec` realloc mantig'ini bilmasdan ham qo'llaydi, va aynan shu soddalik realloc xavfini yopadi. To'g'ri yechim: qiymatni nusxalab oling (`let first = speeds[0];` f64 `Copy`) yoki `push`dan keyin qayta oling.

## Misol: buyurtmalar ro'yxati ustida amallar

Elementlarni qo'shishdan boshqa amallar ham `len`, `capacity` va elementlar joylashuviga turlicha ta'sir qiladi. Quyidagi misolda to'rt xil olib tashlash usuli va ularning capacity'ga ta'siri ko'rinadi.

```rust run
fn show(label: &str, v: &Vec<u32>) {
    println!("{label}: {v:?} len={} cap={}", v.len(), v.capacity());
}

fn main() {
    let mut orders: Vec<u32> = (1001..=1008).collect();
    show("boshida", &orders);

    // remove: keyingi hamma elementlarni suradi (O(n)), tartib saqlanadi
    let removed = orders.remove(1);
    println!("remove(1) -> {removed}");
    show("  ", &orders);

    // swap_remove: oxirgi element bo'sh joyga ko'chadi (O(1)), tartib buziladi
    let removed = orders.swap_remove(1);
    println!("swap_remove(1) -> {removed}");
    show("  ", &orders);

    // retain: predicate false bo'lganlarni bir o'tishda olib tashlaydi
    orders.retain(|id| id % 2 == 0);
    show("retain(juft)", &orders);

    // drain: oraliqni olib, iterator sifatida qaytaradi
    let batch: Vec<u32> = orders.drain(..2).collect();
    println!("drain(..2) -> {batch:?}");
    show("  ", &orders);

    orders.clear();
    show("clear", &orders);
    orders.shrink_to_fit();
    show("shrink_to_fit", &orders);
}
```

```text
boshida: [1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008] len=8 cap=8
remove(1) -> 1002
  : [1001, 1003, 1004, 1005, 1006, 1007, 1008] len=7 cap=8
swap_remove(1) -> 1003
  : [1001, 1008, 1004, 1005, 1006, 1007] len=6 cap=8
retain(juft): [1008, 1004, 1006] len=3 cap=8
drain(..2) -> [1008, 1004]
  : [1006] len=1 cap=8
clear: [] len=0 cap=8
shrink_to_fit: [] len=0 cap=0
```

Har qadamni o'qiymiz. `collect()` sakkiz elementli diapazondan Vec yasaganda aynan 8 joy so'radi (iterator o'zining uzunligini oldindan biladi). `remove(1)` 1002 ni olib, undan keyingi barcha elementlarni bir joy chapga surdi: tartib saqlandi, lekin narx elementlar soniga proporsional. `swap_remove(1)` esa 1003 o'rniga oxirgi element 1008 ni qo'ydi: bitta ko'chirish, tartib esa buzildi (1008 ikkinchi o'ringa o'tdi). Buyurtma ID'lari tartibsiz to'plam bo'lsa, bu to'g'ri tanlov; vaqt bo'yicha tartiblangan GPS yo'li bo'lsa, noto'g'ri.

`retain`ga berilgan `|id| id % 2 == 0` closure, ya'ni element qabul qilib `bool` qaytaradigan nomsiz funksiya (closure'lar 41-darsda). `retain` bitta o'tishda faqat juft ID'larni qoldirdi va ularning nisbiy tartibini saqlab qoldi, `drain(..2)` esa birinchi ikki elementni olib, qolganini chapga surdi. `drain` qaytargan iterator tugagach (yoki drop qilinganda) siljitish bajariladi. Eng muhim qatorlar oxirida: `clear` len'ni 0 qildi, lekin capacity 8 bo'lib qoldi, shuning uchun bo'sh `Vec`ni qayta to'ldirish allocator'ga murojaat qilmaydi. Faqat `shrink_to_fit` bufer'ni qaytardi (cap=0, bo'sh Vec yana allocation'siz holatga qaytdi). Bu bufer'ni qayta ishlatadigan servislar uchun foydali naqsh: har paketda yangi Vec yaratmasdan, bitta Vec'ni `clear` qilib qayta ishlatish.

## Qachon qo'llamaslik kerak

Oldindan joy ajratish har doim yaxshi emas. Birinchidan, `with_capacity(1_000_000)` million elementga joy band qiladi, hatto siz ularning faqat o'ntasini ishlatsangiz ham. Tarmoqdan kelgan, ishonchsiz son bilan `with_capacity` chaqirish xavfli: hujumchi katta qiymat yuborib, xotirani to'ldirishi mumkin. Bunday joyda yuqori chegara qo'ying (`n.min(10_000)`).

Ikkinchidan, `shrink_to_fit`ni hot path'ga qo'ymang. U allocator'ga murojaat qiladi va keyingi `push` yana o'sishga majbur qiladi. U faqat Vec uzoq yashaydigan va endi o'smaydigan holatda (masalan, kesh'ga qo'yishdan oldin) mantiqli. Hujjat ham `shrink_to_fit` capacity'ni len ga tushirishiga kafolat bermaydi.

Uchinchidan, `remove(0)` ni sikl ichida chaqirib navbat yasash: har chaqiruv butun ro'yxatni suradi, jami O(n^2). Navbat kerak bo'lsa, `std::collections::VecDeque` mos keladi (ikki uchi arzon), yoki `drain(..k)` bilan bir martada k elementni olish. Oldingi darslardagi `&mut` qoidalari bu yerda ham amal qiladi: `drain` Vec'ni `&mut` bilan ushlab turadi.

To'rtinchidan, ko'p kichik Vec kerak bo'lsa (har foydalanuvchi uchun 2-3 elementli ro'yxat), har birining o'z heap bloki bor: bu alohida allocation va xotira overhead. `perf-book` bunday holat uchun `smallvec` kabi crate'larni eslatadi, lekin ularning foydasini ham o'lchab ko'rish kerak. Va nihoyat, `Vec::capacity()`ga biznes mantiqini bog'lamang: u optimizatsiya tafsiloti, kafolat faqat "kamida so'ralgancha".

## Boshqa tillar bilan: array, slice va std::vector

JavaScript massivi (`Array`) ham dinamik o'sadi, lekin dvigatel (V8) strategiyani yashiradi va siz capacity'ni ko'rmaysiz, boshqara olmaysiz. Rust'da `with_capacity`, `reserve`, `shrink_to_fit` bor, va bu kontrol xarajatsiz: faqat kerak bo'lganda ishlatasiz.

Go'da slice uchta qiymatdan iborat (pointer, len, cap), `make([]T, 0, n)` aynan `with_capacity` ekvivalenti, `append` esa `push`. Ammo Go'da ikki slice bitta bufer'ni bo'lishishi mumkin: bittasiga `append` qilsangiz, ikkinchisi kutilmagan o'zgarishni ko'rishi mumkin. Rust'da `Vec` buferning yagona egasi, slice (`&[T]`) esa qarz, va borrow checker ikkalasini bir vaqtda mutatsiya qilishga yo'l qo'ymaydi.

C++ `std::vector`ning `capacity`, `reserve`, `shrink_to_fit` metodlari mavjud, ancha o'xshash. Asosiy farq xavfsizlik: C++'da `push_back` dan keyin eski `&v[0]` yoki iterator'dan foydalanish UB. Rust'da bu E0502 sifatida kompilyatsiya bosqichida qaytariladi, o'sha xato ustida runtime'da debugger bilan vaqt o'tkazish kerak emas. Rust Vec'ining uch so'zlik tuzilmasi ham Go slice'iga o'xshaydi, lekin egalik qoidalari boshqacha.

## Xulosa

- `Vec<T>` stack'da uch so'z (pointer, len, capacity), elementlar heap'da bitta uzluksiz blokda. O'lchami T va elementlar soniga bog'liq emas.
- `push` capacity yetsa allocation qilmaydi; to'lsa kattaroq bufer olib, elementlarni ko'chiradi. Amortizatsiyalangan O(1) kafolatlangan, aniq o'sish koeffitsienti kafolatlanmagan.
- Joriy implementatsiya (1.100.1) capacity'ni ikki baravar oshiradi va kichik minimum (4 yoki 8) qo'yadi: bu tafsilot, kafolat emas.
- Hajmni bilsangiz `with_capacity` yoki `reserve` bilan qayta allocation'larni yo'qoting, lekin tashqaridan kelgan qiymatni chegaralang.
- `clear` va `truncate` capacity'ni saqlaydi, `shrink_to_fit` qaytaradi. `remove` O(n), `swap_remove` O(1) lekin tartibni buzadi, `retain` va `drain` ommaviy o'chirish uchun.
- `&v[0]` kabi reference `push`dan keyin yashamaydi: realloc elementlarni ko'chiradi, shuning uchun borrow checker E0502 beradi.
