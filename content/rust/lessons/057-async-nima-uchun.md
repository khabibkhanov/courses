---
n: 57
slug: async-nima-uchun
title: "Async nima uchun: thread'lar va Node.js event loop bilan taqqoslash"
summary: "I/O kutish bilan band servisda thread-per-connection nega qimmat, async task'lar buni qanday arzonlashtiradi, Rust'ning async modeli (inert future, runtime yo'q, cooperative scheduling) Node.js event loop'idan nimasi bilan farq qiladi va async qachon kerak emas."
duration: 40
sources:
  - id: async-book
    note: "Why Async? bo'limi: async va OS thread'lar taqqoslanishi, Rust'dagi async'ning xususiyatlari (inert future, runtime yo'qligi)"
  - id: tokio-tutorial
    note: "Asynchronous programming bo'limi (async fn, .await) va Hello Tokio: #[tokio::main] va birinchi dastur"
  - id: rust-std
    note: "std::thread modulining Stack size bo'limi: Tier-1 platformalarda default stack hajmi"
quiz:
  - q: "Avtopark platformasi 20 000 ta GPS qurilmasidan doimiy TCP ulanish ushlab turadi. Qurilma o'rtacha 30 soniyada bir marta bir necha bayt yuboradi, qolgan vaqt ulanish jim. Qaysi model bu yukka eng mos?"
    options:
      - "Har ulanishga alohida OS thread: kod sodda, qo'shimcha xarajat deyarli yo'q"
      - "Async task'lar: kutayotgan ulanish alohida thread'ni band qilmaydi"
      - "Rayon'da data parallelism: ulanishlar CPU yadrolari orasida teng bo'linadi"
      - "Bitta thread va blocking read: ulanishlar navbatma-navbat o'qib chiqiladi"
    answer: 1
    explain: "Yuk I/O kutishidan iborat: ulanishlarning deyarli hammasi ko'p vaqt hech narsa qilmaydi. Async task kutish paytida thread'ni bo'shatadi, shuning uchun bir necha thread minglab ulanishga xizmat qiladi. 20 000 thread esa har biri o'z stack'ini ushlaydi va OS scheduler'ni yuklaydi. Rayon (56-dars) CPU yukini bo'lish uchun, kutish uchun emas. Bitta thread'da blocking read navbatdagi qurilmani kutayotganda qolganlarni to'xtatib qo'yadi."
  - q: |
      Bu dastur nima chiqaradi?

      ```rust
      async fn tolov_qil(id: u32) {
          println!("to'lov {id}");
      }

      #[tokio::main]
      async fn main() {
          let f = tolov_qil(7);
          println!("main tugadi");
      }
      ```
    options:
      - "to'lov 7, keyin main tugadi: chaqiruv tanani shu joyda bajaradi"
      - "main tugadi, keyin to'lov 7: future main oxirida bajariladi"
      - "Faqat main tugadi: future yaratildi, ammo hech poll qilinmadi"
      - "Kompilyatsiya xatosi: future'ni `.await` qilmaslik taqiqlangan"
    answer: 2
    explain: "Rust future'lari inert: async fn chaqiruvi tanani bajarmaydi, faqat future qiymatini yaratadi. Poll bo'lmagani uchun println! hech qachon ishlamaydi. Bu xato emas: `f` o'zgaruvchiga bog'langan, shuning uchun hatto unused_must_use ogohlantirishi ham chiqmaydi. Agar `tolov_qil(7);` o'zgaruvchisiz yozilsa, ogohlantirish chiqadi. JavaScript'dagi Promise esa darhol ishga tushadi, farq shu."
  - q: "`fn hisobla() -> u32 { let x = o_qi().await; x + 1 }` nega kompilyatsiya bo'lmaydi?"
    options:
      - "`.await` faqat `async` fn yoki blok ichida ishlaydi (E0728)"
      - "`o_qi()` qaytargan future Send emas, uni await qilib bo'lmaydi"
      - "`hisobla` funksiyasi tokio runtime ichidan turib chaqirilmagan"
      - "`.await` dan keyingi `x + 1` ifodasi `Poll` qaytarishi kerak"
    answer: 0
    explain: "`.await` future'ni poll qilib, tayyor bo'lmasa boshqaruvni qaytaradigan kod yozadi. Bunday to'xtab-davom etish faqat compiler async funksiyani state machine'ga aylantirgan joyda mumkin. Oddiy funksiyaning to'xtab turish imkoni yo'q, shuning uchun compiler E0728 beradi. Send yoki runtime bilan bu xatoning aloqasi yo'q."
  - q: "Rust future'i va JavaScript Promise'i orasidagi eng muhim farq qaysi?"
    options:
      - "Promise bitta thread'da ishlaydi, future esa doim ko'p thread'da bajariladi"
      - "Future xato qaytara olmaydi, Promise esa reject orqali xato bera oladi"
      - "Promise'ni await qilib bo'lmaydi, Rust future'ini esa await qilsa bo'ladi"
      - "Promise darhol ishga tushadi, future esa poll qilinguncha hech narsa qilmaydi"
    answer: 3
    explain: "Rust'da future inert: executor poll qilguncha ish boshlanmaydi, drop qilinsa ish to'xtaydi. Promise esa eager: konstruktor chaqirilganda ish boshlanadi va natijasi kutilmasa ham davom etadi. Future ham xato qaytara oladi (Output sifatida Result), thread soni esa future'ning emas, runtime'ning xususiyati."
  - q: "Tokio multi-thread runtime'da 10 000 ta task har biri `tokio::time::sleep(100 ms).await` qiladi va hammasi bir vaqtda spawn qilingan. Dastur taxminan qancha vaqtda tugaydi?"
    options:
      - "Taxminan 1000 soniya: har bir sleep worker thread'ni band qiladi"
      - "100 ms'dan sal ko'p: kutishlar bir-biriga ustma-ust tushadi"
      - "Taxminan 250 soniya: 4 yadroda sleep'lar to'rttadan navbat bilan o'tadi"
      - "Kompilyatsiya bo'lmaydi: 10 000 ta task'ni birga spawn qilib bo'lmaydi"
    answer: 1
    explain: "tokio::time::sleep thread'ni uxlatmaydi: u future qaytaradi, task Pending holatida runtime timer'iga ro'yxatdan o'tadi va worker thread boshqa task'ga o'tadi. Shuning uchun kutishlar bir-biriga ustma-ust tushadi. Bu darsdagi o'lchovda 10 000 task 111 ms'da tugadi, 10 000 OS thread esa 1.04 s'da (release, 4 yadro)."
  - q: "Quyidagilardan qaysi birida async tanlash asosli EMAS?"
    options:
      - "20 ta faylning SHA-256 hisobi: CPU to'liq band, kutish deyarli yo'q"
      - "Minglab WebSocket ulanishini uzoq vaqt davomida ochiq ushlab turish"
      - "Ko'p mijozli chat server: ulanishlar ko'pincha yangi xabar kutadi"
      - "Ko'p tashqi HTTP API'ga parallel so'rov yuboradigan API gateway"
    answer: 0
    explain: "Async kutish vaqtini bo'sh yo'qotmaslik uchun. CPU-bound ishda kutish yo'q: task hech qachon thread'ni bo'shatmaydi, async faqat state machine murakkabligini qo'shadi. Bunday ish uchun thread'lar yoki rayon (56-dars) mos. Qolgan uch holat ko'p kutish bilan band."
task:
  title: "Ketma-ket await'ni parallel qilish"
  prompt: |
    Servis uchta mashinaning yoqilg'i darajasini alohida so'rab oladi. Har so'rov taxminan 200 ms kutadi (`sleep` o'rniga tarmoq chaqiruvi deb tasavvur qiling). Hozirgi kod so'rovlarni ketma-ket `.await` qiladi, shuning uchun jami vaqt taxminan 600 ms.

    Kod kompilyatsiya bo'ladi, lekin sekin. `main`ni o'zgartiring: uch so'rov bir vaqtda kutilsin (`fetch_fuel` imzosiga tegmang), natijalar avvalgi tartibda chop etilsin, umumiy vaqt 400 ms dan kam bo'lsin va dastur buni `assert!` bilan tekshirsin.
  lang: rust
  starter: |
    use std::time::{Duration, Instant};

    async fn fetch_fuel(vehicle: u32) -> (u32, u32) {
        tokio::time::sleep(Duration::from_millis(200)).await;
        (vehicle, 40 + vehicle)
    }

    #[tokio::main]
    async fn main() {
        let start = Instant::now();
        let a = fetch_fuel(1).await;
        let b = fetch_fuel(2).await;
        let c = fetch_fuel(3).await;
        println!("{a:?} {b:?} {c:?}");
        println!("vaqt: {} ms", start.elapsed().as_millis());
    }
  solution: |
    use std::time::{Duration, Instant};

    async fn fetch_fuel(vehicle: u32) -> (u32, u32) {
        tokio::time::sleep(Duration::from_millis(200)).await;
        (vehicle, 40 + vehicle)
    }

    #[tokio::main]
    async fn main() {
        let start = Instant::now();
        let (a, b, c) = tokio::join!(fetch_fuel(1), fetch_fuel(2), fetch_fuel(3));
        println!("{a:?} {b:?} {c:?}");
        let elapsed = start.elapsed();
        println!(
            "vaqt 400 ms dan kam: {}",
            elapsed < Duration::from_millis(400)
        );
        assert!(elapsed < Duration::from_millis(400));
    }
  solutionNotes: |
    - `tokio::join!` uch future'ni bitta task ichida bir vaqtda poll qiladi. Har biri `sleep`da Pending bo'lganda boshqalari poll qilinadi, shuning uchun kutishlar ustma-ust tushadi va jami vaqt eng uzun kutishga (200 ms) yaqin bo'ladi.
    - Ketma-ket `.await` har bir future tugaguncha keyingisini boshlamaydi: kutish vaqtlari qo'shiladi (3 x 200 ms).
    - `join!` natijalarni argumentlar tartibida tuple qilib qaytaradi, shuning uchun chiqish tartibi o'zgarmaydi.
    - Alternativa: har birini `tokio::spawn` bilan alohida task qilib, `JoinHandle`larni await qilish. Bu 60-darsda ko'riladi; spawn qilinganda future `Send + 'static` bo'lishi shart, `join!` esa bunday talab qo'ymaydi.
  checklist:
    - "Uch so'rov bir vaqtda kutiladi (`join!` yoki spawn)"
    - "Chiqish tartibi (1, 2, 3) saqlangan"
    - "Umumiy vaqt 400 ms dan kam va `assert!` bilan tekshiriladi"
    - "`fetch_fuel` imzosi o'zgartirilmagan"
---

## Muammo

Avtopark monitoring platformasi minglab qurilmadan ulanish ushlab turadi. Har bir qurilma bir necha soniyada bir marta nuqta yuboradi, qolgan vaqtda ulanish jim turadi. Servis har nuqtani qabul qilib, bazaga yozadi va tashqi API'dan ob-havo ma'lumotini so'raydi. Bu ishning deyarli hammasi kutish: baza javobini kutish, tarmoqdan baytlar kelishini kutish, API javobini kutish. Protsessor esa ko'p vaqt bo'sh.

Ilgari o'rgangan modelimiz (49-52 darslar) bu yerda oddiy yechim beradi: har ulanishga alohida thread. Kod ketma-ket o'qiladi, `read` chaqiruvi javob kelguncha to'xtab turadi. Muammo kutayotgan thread nima qilishidan emas, u qancha turishidan: thread OS resursi. Std hujjatiga ko'ra Tier-1 platformalarda thread'ning default stack hajmi 2 MiB. 20 000 ulanish 20 000 thread, ya'ni virtual xotirada taxminan 39 GiB stack manzil maydoni va OS scheduler'ga 20 000 ta uxlayotgan thread'ni boshqarish yuki degani. Thread'lar ishlaydi, lekin bu yuk uchun tanlangan vosita emas.

Async Rust shu yukni boshqacha hal qiladi: ko'p yengil "task" oz sonli thread ustida ishlaydi va kutish paytida thread'ni boshqa task'ga beradi. Bu dars async nima ekanini, nima uchun kerakligini va Rust'dagi async'ning Node.js yoki Go'dagidan farqini beradi. Keyingi darslar mexanizmni ichidan ochadi: Future va poll (58-dars), tokio runtime (59-dars), task'lar (60-dars).

## Asosiy g'oya

### Kutish va thread narxi

Async Programming in Rust kitobi async'ni "kam sondagi OS thread'da ko'p concurrent task ishlatish modeli" deb ta'riflaydi va `async/await` sintaksisi orqali oddiy sinxron kodning ko'rinishini saqlashini ta'kidlaydi. Kitob thread'larni shunday baholaydi: ular dasturlash modelini o'zgartirmaydi, shuning uchun concurrency'ni ifodalash oson, lekin thread'lararo sinxronizatsiya qiyin va ishga tushirish hamda almashtirish qimmat. Thread pool qisman yordam beradi, ammo katta I/O-bound yuk uchun yetmaydi.

Async'da esa katta farq bor: task yaratish bitta kichik obyekt (future) yaratish, kutish holatidagi task esa faqat o'z holatini xotirada saqlaydi, stack ushlab turmaydi. Shuning uchun "asinxron kutish" thread'ni band qilmaydi. Quyida buni o'lchaymiz.

```mermaid
flowchart LR
    subgraph T["Thread-per-connection"]
        direction TB
        c1["ulanish 1"] --> t1["thread 1 (2 MiB stack)"]
        c2["ulanish 2"] --> t2["thread 2 (2 MiB stack)"]
        c3["ulanish N"] --> t3["thread N (2 MiB stack)"]
    end
    subgraph A["Async"]
        direction TB
        k1["task 1"] --> w1["worker thread 1"]
        k2["task 2"] --> w1
        k3["task 3"] --> w2["worker thread 2"]
        k4["task N"] --> w2
    end
```

### Async nima beradi va nima bermaydi

Async kitobi Rust'dagi async'ning to'rt xususiyatini sanaydi. Birinchisi: future'lar inert, ya'ni ular faqat poll qilinganda ilgarilaydi va tashlab yuborilsa to'xtaydi. Ikkinchisi: async zero-cost, siz faqat ishlatganingiz uchun to'laysiz, hatto heap allocation va dynamic dispatch'siz ham ishlatish mumkin. Uchinchisi: Rust'ga runtime kirmagan, uni jamoa crate'lari beradi. To'rtinchisi: bir thread'li ham, ko'p thread'li ham runtime'lar bor.

Kitob halol bir qo'shimcha ham qiladi: async thread'lardan "yaxshiroq" emas, boshqacha. Async yaratgan state machine'lar binary hajmini oshiradi, har bir dastur o'z runtime'ini ichiga oladi va async'ga o'tish yoki qaytish odatda katta qayta yozishni talab qiladi, chunki async funksiyani oddiy kod chaqira olmaydi. Shuning uchun tanlovni loyiha boshida qilish kerak.

### Node.js event loop bilan taqqoslash

Node.js'da tuzilma boshqacha: bitta thread event loop'ni aylantiradi, I/O tugaganda callback yoki Promise davomi navbatga tushadi. Til darajasida hech narsa tanlanmaydi: har bir `await` shu bitta loop'ga tayanadi. Rust'da esa runtime siz tanlaydigan kutubxona va uni boshqarish (qancha worker, qaysi thread'da ishlash) sizning qo'lingizda.

| | Node.js | Rust (tokio) |
|---|---|---|
| Runtime | tilga kiritilgan (libuv) | alohida crate, siz tanlaysiz |
| Thread soni | JavaScript bitta thread'da | `current_thread` yoki `multi_thread` |
| Future/Promise boshlanishi | eager: yaratilganda ishga tushadi | lazy: poll bo'lguncha hech narsa |
| Tashlab yuborish | Promise bekor qilinmaydi, ish davom etadi | future drop qilinsa ish to'xtaydi |
| CPU og'ir kod | butun loop'ni to'xtatadi | shu worker'dagi task'larni to'xtatadi (66-dars) |

Quyidagi JavaScript kodi `console.log` ni darhol chop etadi, chunki Promise konstruktori ijrochi funksiyani zudlik bilan chaqiradi:

```js
const p = new Promise((resolve) => {
  console.log("to'lov bajarilmoqda");
  resolve(14);
});
console.log("promise yaratildi");
// chiqish: to'lov bajarilmoqda, keyin promise yaratildi
```

Rust'da shunga o'xshash kod boshqacha ishlaydi, uni quyida ko'ramiz.

## Chuqurroq: async fn nima qaytaradi

`async fn f() -> T` chaqirilganda `f` tanasi ishlamaydi. Funksiya anonim tipdagi qiymat qaytaradi, u `Future<Output = T>` trait'ini implement qiladi. Compiler `async` funksiya tanasini state machine'ga aylantiradi: har `.await` bir holat chegarasi. Future'ni boshlash uchun kimdir uni poll qilishi kerak (58-dars). `.await` aynan shuni qiladi: ichki future'ni poll qiladi va u tayyor bo'lmasa, tashqi future ham `Pending` qaytaradi, boshqaruv executor'ga qaytadi.

Bundan ikki amaliy oqibat kelib chiqadi.

Birinchisi, `await` bo'lmagan joyda task almashmaydi. Bu cooperative scheduling: task'lar thread'dan o'zlari ixtiyoriy ravishda `.await` nuqtasida voz kechadi, OS thread'dagidek majburan to'xtatilmaydi. Task `.await`siz uzoq hisob qilsa, shu worker'dagi boshqa task'lar kutadi. Bu async'ning asosiy xavfi, 66-darsda amaliyotda ko'rasiz.

Ikkinchisi, async funksiyani oddiy joydan chaqirib bo'lmaydi. Quyidagi kod kompilyatsiya bo'lmaydi: `hisobla` oddiy funksiya, ichida `.await` yozilgan.

```rust
async fn o_qi() -> u32 {
    42
}

fn hisobla() -> u32 {
    let x = o_qi().await;
    x + 1
}

fn main() {
    println!("{}", hisobla());
}
```

```text
error[E0728]: `await` is only allowed inside `async` functions and blocks
 --> src/main.rs:6:20
  |
5 | fn hisobla() -> u32 {
  | ------------------- this is not `async`
6 |     let x = o_qi().await;
  |                    ^^^^^ only allowed inside `async` functions and blocks

For more information about this error, try `rustc --explain E0728`.
```

Compiler muammoni aniq ko'rsatadi: `hisobla` async emas. Yechim ikki xil: `hisobla`ni ham `async fn` qilish (u holda uni chaqiruvchi ham async bo'ladi, bu "async zanjiri": async kod tarqaladi) yoki runtime'ning `block_on` funksiyasi bilan async dunyoga chegarada kirish (59-dars).

Xuddi shu qoida `main`ga ham tegishli. Rust'da `main` kirish nuqtasi va uni kim poll qiladi? Standart kutubxonada executor yo'q. Shuning uchun:

```rust
async fn main() {
    println!("salom");
}
```

```text
error[E0752]: `main` function is not allowed to be `async`
 --> src/main.rs:1:1
  |
1 | async fn main() {
  | ^^^^^^^^^^^^^^^ `main` function is not allowed to be `async`

For more information about this error, try `rustc --explain E0752`.
```

Chiqish yo'li: `#[tokio::main]` makrosi. U tanani runtime yaratib, `block_on` ichida ishga tushiradigan oddiy `fn main` ga aylantiradi (59-darsda batafsil).

## Misol: future'lar lazy, task'lar arzon

Birinchi tajriba: async funksiyani chaqirib, alohida `.await` qilamiz. Chop etish tartibiga e'tibor bering.

```rust run
async fn tolov_qil(id: u32) -> u32 {
    println!("to'lov {id} bajarilmoqda");
    id * 2
}

#[tokio::main]
async fn main() {
    let kelajak = tolov_qil(7);
    println!("future yaratildi, hali hech narsa bajarilmadi");
    let natija = kelajak.await;
    println!("natija: {natija}");
}
```

```text
future yaratildi, hali hech narsa bajarilmadi
to'lov 7 bajarilmoqda
natija: 14
```

Chiqishdagi tartib JavaScript misolidan farq qiladi: "to'lov 7 bajarilmoqda" `kelajak.await` qatoridan keyingina chiqdi. `tolov_qil(7)` chaqiruvi tana ishini emas, faqat future qiymatini yaratdi. Agar `.await` unutilsa, tana hech qachon ishlamaydi. Compiler buni qisman ushlaydi: future qiymati o'zgaruvchiga bog'lanmasa, `unused_must_use` ogohlantirishi chiqadi.

```rust
async fn tolov_qil(id: u32) {
    println!("to'lov {id} bajarilmoqda");
}

#[tokio::main]
async fn main() {
    tolov_qil(7);
    println!("main tugadi");
}
```

```text
warning: unused implementer of `Future` that must be used
 --> src/main.rs:7:5
  |
7 |     tolov_qil(7);
  |     ^^^^^^^^^^^^
  |
  = note: futures do nothing unless you `.await` or poll them
  = note: `#[warn(unused_must_use)]` (part of `#[warn(unused)]`) on by default
```

Bu kod kompilyatsiya bo'ladi, faqat ogohlantirish bilan; ishlaganda faqat "main tugadi" chiqadi. JavaScript'dan kelgan dasturchilar uchun bu eng ko'p uchraydigan xato: async chaqiruvni `await`siz yozib, ish bajarilgan deb o'ylash.

Ikkinchi tajriba: 1000 ta "datchik" bir vaqtda. Har biri 100 ms kutadi (tarmoq javobini tasavvur qiling).

```rust run
use std::time::{Duration, Instant};

async fn read_sensor(id: u32) -> u32 {
    tokio::time::sleep(Duration::from_millis(100)).await;
    id * 10
}

#[tokio::main]
async fn main() {
    let start = Instant::now();
    let mut handles = Vec::new();
    for id in 0..1000 {
        handles.push(tokio::spawn(read_sensor(id)));
    }
    let mut sum = 0;
    for handle in handles {
        sum += handle.await.unwrap();
    }
    println!("yig'indi: {sum}");
    println!(
        "1000 ta datchik 500 ms dan tez o'qildi: {}",
        start.elapsed() < Duration::from_millis(500)
    );
}
```

```text
yig'indi: 4995000
1000 ta datchik 500 ms dan tez o'qildi: true
```

Dastur qanday ishlaydi: `tokio::spawn` har future'ni alohida task qilib runtime'ga topshiradi va `JoinHandle` qaytaradi (60-dars). Keyin biz har bir handle'ni `.await` qilib, natijalarni yig'amiz. Hamma kutishlar parallel kechgani uchun jami vaqt 100 ms atrofida, 1000 x 100 ms emas. `sum` qiymati 10 * (0 + 1 + ... + 999) = 4 995 000. Vaqtni qiymat sifatida emas, `< 500 ms` sharti sifatida chop etdik, chunki aniq millisekundlar har mashinada farq qiladi.

Endi shu ishni thread'lar bilan solishtiramiz: 10 000 ta ish, har biri 100 ms uxlaydi.

```rust
use std::thread;
use std::time::{Duration, Instant};

fn main() {
    let start = Instant::now();
    let handles: Vec<_> = (0..10_000u32)
        .map(|id| {
            thread::spawn(move || {
                thread::sleep(Duration::from_millis(100));
                id
            })
        })
        .collect();
    let mut sum = 0u64;
    for h in handles {
        sum += u64::from(h.join().unwrap());
    }
    println!("thread: yig'indi {sum}, {:?}", start.elapsed());
}
```

```rust
use std::time::{Duration, Instant};

#[tokio::main]
async fn main() {
    let start = Instant::now();
    let handles: Vec<_> = (0..10_000u32)
        .map(|id| {
            tokio::spawn(async move {
                tokio::time::sleep(Duration::from_millis(100)).await;
                id
            })
        })
        .collect();
    let mut sum = 0u64;
    for h in handles {
        sum += u64::from(h.await.unwrap());
    }
    println!("task: yig'indi {sum}, {:?}", start.elapsed());
}
```

O'lchov sharoiti: Rust 1.100.1, tokio 1.54, `--release`, Linux, 4 yadro. Chiqishlar:

```text
thread: yig'indi 49995000, 1.038642631s
task: yig'indi 49995000, 111.487909ms
```

10 000 OS thread ~1.04 s, 10 000 task ~111 ms: task variant taxminan 9 marta tez va xotira talabi ham ancha kam. Aniq nisbat mashinaga bog'liq, o'zgarmaydigan narsa tuzilma: thread har ish uchun stack va OS yozuvi ajratadi, task esa runtime ichidagi kichik obyekt. Ikkala holatda ham javob bir xil (`49995000`), farq faqat narxda.

## Qachon qo'llamaslik kerak

Async hamma joyga mos emas. Quyidagi holatlarda oddiy thread'lar yaxshiroq:

- **CPU-bound ish.** Rasm o'lchamini o'zgartirish, shifrlash, katta massivni saralash: bu yerda kutish yo'q, task thread'dan hech qachon voz kechmaydi. Async hech narsa bermaydi, lekin murakkablik qo'shadi. Rayon yoki oddiy thread'lar kerak (56-dars).
- **Kam sondagi ulanish.** Agar bir vaqtda o'nlab ulanish bo'lsa, thread'lar yetarli va kod oddiyroq: `Send`/`'static` talablari, `Pin`, cancellation (62-dars) kabi murakkabliklar kerak emas.
- **Sinxron kutubxonalar bilan ishlash.** Async dastur ichida blocking kutubxona chaqirsangiz, worker thread to'xtaydi. Bunday kodni `spawn_blocking` ga olish kerak (66-dars).
- **Kichik utilita yoki CLI.** Bir marta ishga tushib chiqib ketadigan dasturda runtime yaratish ortiqcha.

Async "ko'p kutish, kam hisob" yuki uchun. Shubha tug'ilsa, avval oddiy thread bilan yozib, o'lchash arzonroq.

## Boshqa tillar bilan: Node.js va Go

Node.js'dan kelganlar uchun: `async/await` sintaksisi tanish, lekin mexanizm boshqa. JavaScript'da Promise yaratilganda ishga tushadi va event loop uni yakunlaydi, siz hech narsa tanlamaysiz. Rust'da future lazy, runtime alohida va ko'p thread'li bo'lishi mumkin: bir task bir worker'da boshlanib, boshqasida davom etadi. Shuning uchun future'larni thread'lar o'rtasida yuborish mumkinligi (`Send`, 60-dars) Rust'da muhim savol, JavaScript'da esa ma'nosiz.

Go'dan kelganlar uchun: goroutine'lar ham yengil "task" va Go runtime'i ularni thread'larga taqsimlaydi, lekin Go'da buni til va runtime avtomatik qiladi. Goroutine ichida blocking `read` chaqirsangiz, runtime thread'ni almashtiradi. Rust'da bunday avtomatika yo'q: blocking chaqiruv worker'ni haqiqatan to'xtatadi. Buning evaziga Rust'da task'lar xotirasi bashorat qilinadigan (state machine hajmi compile vaqtida ma'lum) va runtime'siz ham ishlaydigan (embedded) bo'ladi. Xulosa: Go'da concurrency modeli tilga o'rnatilgan, Rust'da u kutubxona va dasturchi tanlovi.

## Xulosa

- Async ko'p kutish bilan band yuk (tarmoq, baza) uchun: kutayotgan task thread'ni bo'shatadi, oz sonli thread minglab task'ga xizmat qiladi.
- OS thread default stack 2 MiB (Tier-1); 10 000 uxlayotgan thread bu darsdagi o'lchovda 1.04 s, 10 000 task 111 ms oldi (release, 4 yadro).
- `async fn` chaqiruvi tanani bajarmaydi, anonim future qaytaradi. Future inert: poll yoki `.await` bo'lmasa hech narsa ishlamaydi.
- `.await` faqat async kontekstda ishlaydi (E0728), `main` async bo'la olmaydi (E0752): `#[tokio::main]` runtime yaratib `block_on` chaqiradi.
- Task almashishi faqat `.await` nuqtalarida bo'ladi (cooperative scheduling), uzoq hisoblash boshqa task'larni to'xtatadi.
- CPU-bound ish, kam ulanish va blocking kutubxonalar uchun async tanlov emas, oddiy thread'lar yoki rayon.
