---
n: 65
slug: async-trait-stream
title: "Trait'lardagi async fn va Stream'lar"
summary: "Trait'larda async fn (Rust 1.75 dan), uning Send muammosi va dyn-incompatibility'si, qo'lda Pin<Box<dyn Future>> bilan dyn yechimi, async closure va AsyncFn (Rust 1.85 dan), Stream trait'i, StreamExt, buffer_unordered bilan cheklangan parallellik va Unpin talabi."
duration: 55
sources:
  - id: rust-blog-async-fn-trait
    note: "Announcing async fn and return-position impl Trait in traits: Rust 1.75 da barqarorlashgan, Send bound muammosi va tavsiya etilgan yechim"
  - id: tokio-docs
    note: "tokio::sync::mpsc va tokio-stream: StreamExt, ReceiverStream; Stream tokio'ning o'zida emas, tokio-stream va futures crate'larida"
  - id: rust-ref
    note: "Async closure ifodalari va async fn trait method'lari; AsyncFn, AsyncFnMut, AsyncFnOnce trait'lari (Rust 1.85 dan prelude'da)"
quiz:
  - q: "Trait'da `async fn o_qi(&self) -> f64;` yozish qaysi Rust versiyasidan barqaror?"
    options:
      - "Rust 1.39 (2019): async/await bilan birga"
      - "Rust 1.75 (2023-12-28): async fn va return-position impl Trait in traits"
      - "Rust 1.85 (2025): async closure'lar bilan birga"
      - "Hali barqaror emas, `async-trait` crate'i shart"
    answer: 1
    explain: "async/await 1.39 da barqarorlashgan, lekin trait'larda async fn faqat 1.75 dan. 1.85 async closure'lar va AsyncFn trait'lari versiyasi. `async-trait` crate'i eski yechim: u metodni Pin<Box<dyn Future>> qaytaradigan qilib qayta yozadi va hali ham dyn kerak bo'lganda ishlatiladi, lekin oddiy generic holatda endi shart emas."
  - q: "Generic `fn fonda<D: Datchik + Send + 'static>(d: D) { tokio::spawn(async move { d.o_qi().await; }); }` da `Datchik::o_qi` `async fn` bilan e'lon qilingan. Nega `future cannot be sent between threads safely` chiqadi?"
    options:
      - "`D: Send` yetarli emas: compiler `o_qi()` qaytaradigan future'ning Send ekanini bilmaydi, chunki trait uning tipini yashiradi va implementatsiyalar turlicha bo'lishi mumkin"
      - "async fn trait'da hech qachon Send bo'lmaydi"
      - "`tokio::spawn` trait method'larni qo'llab-quvvatlamaydi"
      - "`'static` bound noto'g'ri yozilgan"
    answer: 0
    explain: "Trait ichidagi `async fn` shartnomada `impl Future` qaytaradi, lekin uning Send ekanligi aytilmaydi. Aniq implementatsiyada (Yoqilgi) future Send bo'lishi mumkin, lekin generic `D` uchun compiler buni bilmaydi. Yechim: trait'da `fn o_qi(&self) -> impl Future<Output = f64> + Send;` deb Send'ni talab qilish: implementatsiya yana `async fn` yozaveradi."
  - q: "`Vec<Box<dyn Datchik>>` yozilsa, `Datchik` trait'ida `async fn` bo'lsa nima bo'ladi?"
    options:
      - "Kompilyatsiya bo'ladi, faqat sekinroq ishlaydi"
      - "E0038: trait dyn-compatible emas, chunki async method har implementatsiyada turli tipdagi future qaytaradi va vtable uchun o'lcham noma'lum"
      - "Faqat `&dyn Datchik` ruxsat etiladi, Box esa taqiqlangan"
      - "Compiler avtomatik Pin<Box<dyn Future>> qo'shadi"
    answer: 1
    explain: "dyn Trait uchun vtable kerak, har method'ning qaytish tipi aniq o'lchamli bo'lishi shart. Async fn har implementatsiyada o'z anonim future tipini qaytaradi, shuning uchun trait dyn-compatible emas (E0038, `because method is async`). Yechim: method'ni qo'lda `Pin<Box<dyn Future<Output = T> + Send + '_>>` qaytaradigan qilish yoki enum/generic ishlatish."
  - q: "`async fn ishla<F, Fut>(f: F) where F: Fn(&str) -> Fut, Fut: Future<Output = usize>` ga `|s| async move { s.len() }` berilsa, nega lifetime xatosi chiqadi va nima tuzatadi?"
    options:
      - "`Fn` o'rniga `FnOnce` yozish kerak"
      - "Future `Send` emas"
      - "`s` ning referencesi qaytarilgan future ichida yashaydi, lekin `Fut` tipi shu reference lifetime'iga bog'lanishni ifodalay olmaydi; `F: AsyncFn(&str) -> usize` (async closure, Rust 1.85) buni ifodalaydi"
      - "closure ichida async blok yozib bo'lmaydi"
    answer: 2
    explain: "Oddiy `Fn(&str) -> Fut` da Fut bitta tip, u argumentning har chaqiruvdagi turli lifetime'iga bog'lana olmaydi. AsyncFn* trait'lari (1.85 dan) future'ning argument va closure holatidan qarz olishini ifodalaydi, shuning uchun `async |s| ...` bunday holatni hal qiladi. FnOnce yoki Send bu xatoni tuzatmaydi."
  - q: "`tokio_stream::StreamExt::next()` ni `Timeout<...>` kabi adapter qaytargan stream'da chaqirganda E0277 (`PhantomPinned cannot be unpinned`) chiqdi. Eng to'g'ri yechim?"
    options:
      - "Stream'ni `clone()` qilish"
      - "`next()` o'rniga `poll_next` ni qo'lda chaqirish"
      - "Stream'ni `std::pin::pin!(stream)` yoki `Box::pin(stream)` bilan pin qilish"
      - "Stream'ni `Arc<Mutex<_>>` ichiga olish"
    answer: 2
    explain: "`StreamExt::next` `Self: Unpin` talab qiladi, chunki u `&mut self` orqali stream'ni qayta-qayta poll qiladi. `timeout` adapter'i ichida !Unpin `Sleep` bor, shuning uchun u Unpin emas. `pin!` (yoki Box::pin) uni Unpin ko'rinishga keltiradi (64-dars)."
  - q: "Standart kutubxonada (Rust 1.100) `Stream` yoki `AsyncIterator` trait'i qanday holatda?"
    options:
      - "Barqaror: `std::stream::Stream`"
      - "Barqaror: `std::async_iter::AsyncIterator`, `for await` sintaksisi bilan"
      - "Yo'q: tokio'ning ichki tipi"
      - "`core::async_iter` modulida bor, lekin hali unstable (nightly kerak); amalda `futures::Stream` va `tokio_stream::Stream` ishlatiladi"
    answer: 3
    explain: "Std'da `async_iter` moduli bor, lekin u unstable (feature async_iterator). Barqaror dunyoda Stream trait'i `futures-core` crate'ida, `futures` va `tokio-stream` uni qayta eksport qiladi. `for await` sintaksisi ham yo'q: `while let Some(x) = stream.next().await` yoziladi."
task:
  title: "Ketma-ket so'rovlarni cheklangan parallellikka o'tkazish"
  prompt: |
    Servis 6 ta mashinaning holatini `mashina_holati(id)` bilan so'raydi. Har so'rov 50 ms oladi. Hozirgi kod ularni ketma-ket kutadi: umumiy vaqt ~300 ms va bir vaqtda faqat 1 ta so'rov ketadi.

    Kod kompilyatsiya bo'ladi, lekin sekin. Tashqi servisni ortiqcha yuklamaslik uchun bir vaqtda ko'pi bilan 3 ta so'rov kerak. `main`ni `futures::stream` bilan qayta yozing: `stream::iter(1..=6).map(...).buffer_unordered(3).collect()`. `mashina_holati`ga tegmang. Natijalar tartiblangandan keyin `[10, 20, 30, 40, 50, 60]`, bir vaqtda eng ko'pi aynan `3` bo'lsin va umumiy vaqt 200 ms'dan kam bo'lsin (dastur buni `assert!` bilan tekshirsin).
  lang: rust
  starter: |
    use std::sync::atomic::{AtomicUsize, Ordering};
    use std::time::{Duration, Instant};

    static HOZIR: AtomicUsize = AtomicUsize::new(0);
    static ENG_KOP: AtomicUsize = AtomicUsize::new(0);

    /// Tashqi servisga so'rovni taqlid qiladi va bir vaqtda nechta so'rov ketayotganini kuzatadi.
    async fn mashina_holati(id: u32) -> u32 {
        let hozir = HOZIR.fetch_add(1, Ordering::SeqCst) + 1;
        ENG_KOP.fetch_max(hozir, Ordering::SeqCst);
        tokio::time::sleep(Duration::from_millis(50)).await;
        HOZIR.fetch_sub(1, Ordering::SeqCst);
        id * 10
    }

    #[tokio::main]
    async fn main() {
        let boshlandi = Instant::now();

        let mut natijalar = Vec::new();
        for id in 1..=6 {
            natijalar.push(mashina_holati(id).await);
        }

        natijalar.sort();
        println!("natijalar: {natijalar:?}");
        println!("bir vaqtda eng ko'pi: {}", ENG_KOP.load(Ordering::SeqCst));
        println!(
            "tez tugadi (200 ms dan kam): {}",
            boshlandi.elapsed() < Duration::from_millis(200)
        );
    }
  solution: |
    use futures::stream::{self, StreamExt};
    use std::sync::atomic::{AtomicUsize, Ordering};
    use std::time::{Duration, Instant};

    static HOZIR: AtomicUsize = AtomicUsize::new(0);
    static ENG_KOP: AtomicUsize = AtomicUsize::new(0);

    /// Tashqi servisga so'rovni taqlid qiladi va bir vaqtda nechta so'rov ketayotganini kuzatadi.
    async fn mashina_holati(id: u32) -> u32 {
        let hozir = HOZIR.fetch_add(1, Ordering::SeqCst) + 1;
        ENG_KOP.fetch_max(hozir, Ordering::SeqCst);
        tokio::time::sleep(Duration::from_millis(50)).await;
        HOZIR.fetch_sub(1, Ordering::SeqCst);
        id * 10
    }

    #[tokio::main]
    async fn main() {
        let boshlandi = Instant::now();

        // Bir vaqtda ko'pi bilan 3 ta so'rov
        let mut natijalar: Vec<u32> = stream::iter(1..=6)
            .map(mashina_holati)
            .buffer_unordered(3)
            .collect()
            .await;

        natijalar.sort();
        println!("natijalar: {natijalar:?}");
        let eng_kop = ENG_KOP.load(Ordering::SeqCst);
        println!("bir vaqtda eng ko'pi: {eng_kop}");
        let tez = boshlandi.elapsed() < Duration::from_millis(200);
        println!("tez tugadi (200 ms dan kam): {tez}");
        assert_eq!(eng_kop, 3);
        assert!(tez);
    }
  solutionNotes: |
    - `stream::iter(1..=6).map(mashina_holati)` har id uchun future yaratadi, lekin hali poll qilmaydi (future'lar inert, 58-dars).
    - `buffer_unordered(3)` ichkarida bir vaqtda ko'pi bilan 3 ta future'ni poll qiladi: bittasi tugasa, keyingisini boshlaydi. Shuning uchun `ENG_KOP` aynan 3 bo'ladi (6 ta ish, 2 "to'lqin" x 50 ms = ~100 ms).
    - Natijalar tugash tartibida keladi, shuning uchun `sort()` kerak. Tartib muhim bo'lsa, `buffered(3)` kirish tartibini saqlaydi.
    - Bu spawn'siz: hamma future'lar `main` task ichida poll qilinadi (concurrent, lekin parallel emas). CPU emas, kutish bilan band ishlar uchun yetarli va `'static`/`Send` talab qilmaydi (60-dars).
    - Cheklov (3) kerak, chunki cheksiz parallellik tashqi servisni yoki o'zingizning ulanish pool'ingizni to'ldiradi: bu backpressure'ning bir ko'rinishi (66-dars).
  checklist:
    - "`futures::stream::iter(..).map(..).buffer_unordered(3).collect()` ishlatilgan"
    - "Bir vaqtda eng ko'pi aynan 3 (`assert_eq!`)"
    - "Umumiy vaqt 200 ms'dan kam"
    - "Natijalar `sort()`dan keyin `[10, 20, 30, 40, 50, 60]`"
---

## Muammo

57-64 darslarda biz funksiyalar va tayyor future'lar bilan ishladik. Real servis kodida esa abstraksiya kerak: "datchikdan o'qish" interface'i va uning bir necha implementatsiyasi (haqiqiy qurilma, test uchun soxta, kesh). Trait'siz bunday abstraksiya yo'q, trait'larda esa `async fn` uzoq vaqt ishlamasdi. Rust 1.75 (2023-12-28) da `async fn` va return-position `impl Trait` trait'larda barqarorlashdi. Lekin hammasi oddiy emas: generic kodda `Send` xatosi, `dyn`ning ishlamasligi va callback'larda lifetime xatolari paydo bo'ladi. Rust 1.85 (2025-02-20) async closure'lar bilan bu bo'shliqning bir qismini to'ldirdi.

Ikkinchi yarim: ma'lumotlar oqimi. Bitta future bitta qiymat beradi. Qurilmadan kelayotgan doimiy o'lchovlar, kanaldan keladigan xabarlar, ma'lumotlar bazasi qatorlari esa ketma-ketlik. Sinxron dunyoda bu `Iterator`. Async dunyoda unga mos tip `Stream`. Std'da u hali barqaror emas, shuning uchun `futures` va `tokio-stream` crate'lari ishlatiladi.

Node.js'da `for await (const x of stream)` ishlaydi va async iterator'lar tilning bir qismi. Rust'da bu qismlar kutubxona darajasida, shuning uchun nimaning qayerdan kelishini bilish muhim.

## Asosiy g'oya

### Trait'da async fn

```text
trait Datchik {
    async fn o_qi(&self) -> f64;
}
```

Bu Rust 1.75 dan oddiy sintaksis. Har implementatsiya ham `async fn` yozadi. Generic funksiya `D: Datchik` qabul qilib, `d.o_qi().await` chaqiradi.

```rust run
trait Datchik {
    async fn o_qi(&self) -> f64;
}

struct Yoqilgi {
    litr: f64,
}

struct Harorat;

impl Datchik for Yoqilgi {
    async fn o_qi(&self) -> f64 {
        tokio::time::sleep(std::time::Duration::from_millis(5)).await;
        self.litr
    }
}

impl Datchik for Harorat {
    async fn o_qi(&self) -> f64 {
        21.5
    }
}

async fn ikki_marta_o_qi<D: Datchik>(datchik: &D) -> (f64, f64) {
    (datchik.o_qi().await, datchik.o_qi().await)
}

#[tokio::main]
async fn main() {
    let yoqilgi = Yoqilgi { litr: 38.5 };
    println!("yoqilg'i: {:?}", ikki_marta_o_qi(&yoqilgi).await);
    println!("harorat: {:?}", ikki_marta_o_qi(&Harorat).await);
}
```

```text
yoqilg'i: (38.5, 38.5)
harorat: (21.5, 21.5)
```

Bu yerda statik dispatch: `ikki_marta_o_qi::<Yoqilgi>` va `ikki_marta_o_qi::<Harorat>` alohida kompilyatsiya qilinadi (30-dars: monomorphization). Har implementatsiyaning future'i o'z aniq tipi bilan, allocation va dynamic dispatch'siz ishlaydi: zero-cost.

Ichkarida `async fn` trait'da `fn o_qi(&self) -> impl Future<Output = f64>` ga teng (return-position impl Trait in traits, RPITIT). Bu muhim, chunki quyidagi muammolar shundan chiqadi.

### Muammo 1: Send

Agar `Datchik` trait'ini generic funksiyada `tokio::spawn` ichida ishlatsak:

```rust
trait Datchik {
    async fn o_qi(&self) -> f64;
}

struct Yoqilgi;

impl Datchik for Yoqilgi {
    async fn o_qi(&self) -> f64 {
        38.5
    }
}

fn fonda_o_qi<D: Datchik + Send + Sync + 'static>(datchik: D) {
    tokio::spawn(async move {
        println!("{}", datchik.o_qi().await);
    });
}

#[tokio::main]
async fn main() {
    fonda_o_qi(Yoqilgi);
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error: future cannot be sent between threads safely
   --> src/main.rs:14:5
    |
 14 | /     tokio::spawn(async move {
 15 | |         println!("{}", datchik.o_qi().await);
 16 | |     });
    | |______^ future created by async block is not `Send`
    |
    = help: within `{async block@src/main.rs:14:18: 14:28}`, the trait `Send` is not implemented for `impl Future<Output = f64>`
note: future is not `Send` as it awaits another future which is not `Send`
   --> src/main.rs:15:24
    |
 15 |         println!("{}", datchik.o_qi().await);
    |                        ^^^^^^^^^^^^^^ await occurs here on type `impl Future<Output = f64>`, which is not `Send`
note: required by a bound in `tokio::spawn`
   --> /root/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tokio-1.54.1/src/task/spawn.rs:176:21
    |
174 |     pub fn spawn<F>(future: F) -> JoinHandle<F::Output>
175 |     where
176 |         F: Future + Send + 'static,
    |                     ^^^^ required by this bound in `spawn`
help: `Send` can be made part of the associated future's guarantees for all implementations of `Datchik::o_qi`
    |
  2 -     async fn o_qi(&self) -> f64;
  2 +     fn o_qi(&self) -> impl std::future::Future<Output = f64> + Send;
    |
```

`Yoqilgi` o'zi `Send`, lekin `fonda_o_qi` generic `D` uchun yozilgan: compiler `D::o_qi()` qaytargan `impl Future` tipi Send ekanini bilmaydi, chunki trait faqat "qandaydir future" deydi, implementatsiya esa Send bo'lmagan future qaytarishi ham mumkin. Xato matni buni aytadi: `the trait Send is not implemented for impl Future<Output = f64>`, `await occurs here on type impl Future ... which is not Send`. Va oxirgi `help` yechimni beradi: `Send`ni trait'da talab qilish, `fn o_qi(&self) -> impl Future<Output = f64> + Send;`.

Rust blogi va compiler shu yechimni tavsiya qiladi. Implementatsiyada esa baribir `async fn` yoziladi: agar uning future'i Send bo'lsa, u trait shartini qanoatlantiradi.

```rust run
use std::future::Future;

trait Datchik {
    // Send kafolatini trait'da ochiq yozamiz
    fn o_qi(&self) -> impl Future<Output = f64> + Send;
}

struct Yoqilgi;

impl Datchik for Yoqilgi {
    // Implementatsiyada oddiy async fn yozish mumkin
    async fn o_qi(&self) -> f64 {
        tokio::time::sleep(std::time::Duration::from_millis(5)).await;
        38.5
    }
}

fn fonda_o_qi<D: Datchik + Send + Sync + 'static>(datchik: D) -> tokio::task::JoinHandle<f64> {
    tokio::spawn(async move { datchik.o_qi().await })
}

#[tokio::main]
async fn main() {
    let natija = fonda_o_qi(Yoqilgi).await.unwrap();
    println!("fon task natijasi: {natija}");
}
```

```text
fon task natijasi: 38.5
```

Shu sabab kutubxona yozayotganda `async fn in public traits` lint'i bor. Biz tekshirib ko'rdik (`pub trait` bilan `--crate-type lib` kompilyatsiyasi):

```text
warning: use of `async fn` in public traits is discouraged as auto trait bounds cannot be specified
 --> lib.rs:2:5
  |
2 |     async fn o_qi(&self) -> f64;
  |     ^^^^^
  |
  = note: you can suppress this lint if you plan to use the trait only in your own code, or do not care about auto traits like `Send` on the `Future`
  = note: `#[warn(async_fn_in_trait)]` on by default
help: you can alternatively desugar to a normal `fn` that returns `impl Future` and add any desired bounds such as `Send`, but these cannot be relaxed without a breaking API change
```

Ma'nosi: ommaviy API'da `Send` bound'ini keyinroq qo'shish yoki olib tashlash buzuvchi o'zgarish. Ilova ichidagi (yopiq) trait'larda bu lint chiqmaydi va oddiy `async fn` yetarli bo'lishi mumkin, faqat spawn qilinadigan generic kodda Send kerak bo'ladi.

### Muammo 2: dyn

Heterojen ro'yxat (`Vec<Box<dyn Datchik>>`) uchun trait dyn-compatible bo'lishi kerak.

```rust
trait Datchik {
    async fn o_qi(&self) -> f64;
}

struct Yoqilgi;

impl Datchik for Yoqilgi {
    async fn o_qi(&self) -> f64 {
        38.5
    }
}

fn main() {
    let _datchiklar: Vec<Box<dyn Datchik>> = vec![Box::new(Yoqilgi)];
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0038]: the trait `Datchik` is not dyn compatible
  --> src/main.rs:14:34
   |
14 |     let _datchiklar: Vec<Box<dyn Datchik>> = vec![Box::new(Yoqilgi)];
   |                                  ^^^^^^^ `Datchik` is not dyn compatible
   |
note: for a trait to be dyn compatible it needs to allow building a vtable
      for more information, visit <https://doc.rust-lang.org/reference/items/traits.html#dyn-compatibility>
  --> src/main.rs:2:14
   |
 1 | trait Datchik {
   |       ------- this trait is not dyn compatible...
 2 |     async fn o_qi(&self) -> f64;
   |              ^^^^ ...because method `o_qi` is `async`
   = help: consider moving `o_qi` to another trait
   = help: only type `Yoqilgi` implements `Datchik`; consider using it directly instead.

For more information about this error, try `rustc --explain E0038`.
```

Sababi `because method o_qi is async`. `dyn Datchik` vtable talab qiladi va vtable'dagi har funksiyaning qaytish tipi aniq o'lchamli bo'lishi kerak. `async fn` har implementatsiyada o'zining anonim future tipini qaytaradi: hajmlari har xil. Yechimlar:

1. **Generic yoki enum**: tiplar to'plami oldindan ma'lum bo'lsa (`enum AnyDatchik { Yoqilgi(..), Harorat(..) }`), dyn kerak emas.
2. **Qo'lda boxing**: method'ni `Pin<Box<dyn Future<Output = T> + Send + '_>>` qaytaradigan qilish. Bu 64-darsdagi type erasure.
3. **`async-trait` crate'i**: aynan 2-variantni makro bilan avtomatik qiladi. Bu eski yechim, hozir faqat dyn kerak bo'lganda mantiqli.

```rust run
use futures::future::join_all;
use std::future::Future;
use std::pin::Pin;

/// dyn-compatible: future qo'lda Pin<Box<dyn Future>> ga o'ralgan
trait Datchik {
    fn nom(&self) -> &str;
    fn o_qi(&self) -> Pin<Box<dyn Future<Output = f64> + Send + '_>>;
}

struct Yoqilgi {
    litr: f64,
}

struct Harorat;

impl Datchik for Yoqilgi {
    fn nom(&self) -> &str {
        "yoqilg'i"
    }

    fn o_qi(&self) -> Pin<Box<dyn Future<Output = f64> + Send + '_>> {
        Box::pin(async move {
            tokio::time::sleep(std::time::Duration::from_millis(5)).await;
            self.litr
        })
    }
}

impl Datchik for Harorat {
    fn nom(&self) -> &str {
        "harorat"
    }

    fn o_qi(&self) -> Pin<Box<dyn Future<Output = f64> + Send + '_>> {
        Box::pin(async { 21.5 })
    }
}

#[tokio::main]
async fn main() {
    let datchiklar: Vec<Box<dyn Datchik>> =
        vec![Box::new(Yoqilgi { litr: 38.5 }), Box::new(Harorat)];

    let qiymatlar = join_all(datchiklar.iter().map(|d| d.o_qi())).await;
    for (datchik, qiymat) in datchiklar.iter().zip(qiymatlar) {
        println!("{}: {qiymat}", datchik.nom());
    }
}
```

```text
yoqilg'i: 38.5
harorat: 21.5
```

Har chaqiruvda `Box::pin` bitta heap allocation: shuning uchun bu usulni ichki tsikllarda emas, ish tashqi chegarasida ishlating. `join_all` hamma future'ni bir vaqtda kutadi va natijalarni kirish tartibida beradi (`futures` crate'idan).

## Misol: Async closure va AsyncFn

Callback ham async bo'lishi kerak: "har bir qator uchun async funksiya chaqir". Eski usul: `F: Fn(&str) -> Fut, Fut: Future`. U argument reference bo'lsa muammoga duch keladi.

```rust
use std::future::Future;

async fn har_bir_qator<F, Fut>(qator: &str, f: F) -> usize
where
    F: Fn(&str) -> Fut,
    Fut: Future<Output = usize>,
{
    f(qator).await
}

#[tokio::main]
async fn main() {
    let uzunlik = har_bir_qator("AB-123", |s| async move { s.len() }).await;
    println!("{uzunlik}");
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error: lifetime may not live long enough
  --> src/main.rs:13:47
   |
13 |     let uzunlik = har_bir_qator("AB-123", |s| async move { s.len() }).await;
   |                                            -- ^^^^^^^^^^^^^^^^^^^^^^ returning this value requires that `'1` must outlive `'2`
   |                                            ||
   |                                            |return type of closure `usize` contains a lifetime `'2`
   |                                            has type `&'1 str`
```

`s: &'1 str` argument, qaytarilgan future esa uni `async move` bilan oladi, ya'ni future `'1` ga bog'liq. Lekin `Fut` bitta tip bo'lib, har chaqiruvning turli `'1` lifetime'iga bog'lana olmaydi. Compiler xato beradi. Rust 1.85 (2025-02-20) dan async closure'lar (`async |s| ...`) va `AsyncFn`, `AsyncFnMut`, `AsyncFnOnce` trait'lari barqaror, ular prelude'da (hamma edition'da). Ular future argument va closure holatidan qarz olishini ifodalay oladi.

```rust run
async fn har_bir_qator<F>(qator: &str, f: F) -> usize
where
    F: AsyncFn(&str) -> usize,
{
    f(qator).await
}

#[tokio::main]
async fn main() {
    let prefiks = String::from("AB-");
    let uzunlik = har_bir_qator("AB-123", async |s| {
        tokio::time::sleep(std::time::Duration::from_millis(5)).await;
        s.len() + prefiks.len()
    })
    .await;
    println!("uzunlik: {uzunlik}");
}
```

```text
uzunlik: 9
```

`F: AsyncFn(&str) -> usize` yozuvi `Fn(&str) -> impl Future<Output = usize>` ga o'xshaydi, lekin lifetime'larni to'g'ri bog'laydi. Closure `prefiks` ni (qarz sifatida) ushlab qoldi, future ham undan foydalanadi: bu `Fn() -> Fut` bilan yozib bo'lmaydigan "lending" holat.

## Chuqurroq: Stream

### Stream nima

`Stream` async `Iterator`: har `next()` future qaytaradi va u `Some(item)` yoki tugash (`None`) bilan tugaydi. Trait'ning asosi:

```text
trait Stream {
    type Item;
    fn poll_next(self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<Option<Self::Item>>;
}
```

Bu `Future::poll` va `Iterator::next` birikmasi (58-dars). Tuzilma std'da hali barqaror emas: `core::async_iter` moduli unstable (`feature(async_iterator)`). Shu sababli Stream `futures-core` crate'ida, `futures` va `tokio-stream` uni qayta eksport qiladi, `for await` sintaksisi yo'q.

Amalda trait'ning o'zini kamdan-kam yozasiz. `StreamExt` extension trait'i (`futures` yoki `tokio_stream`) `next()`, `map`, `filter`, `fold`, `collect` va hokazolarni beradi, `stream::iter` oddiy kolleksiyadan Stream yasaydi.

```rust run
use futures::stream::{self, StreamExt};

#[tokio::main]
async fn main() {
    // Stream: Iterator'ning async varianti, next() esa future qaytaradi
    let tezliklar = stream::iter(vec![62.5, 88.0, 41.0, 95.5, 70.0]);

    let mut oshgan = tezliklar
        .filter(|tezlik| futures::future::ready(*tezlik > 60.0))
        .map(|tezlik| tezlik * 1.0);

    while let Some(tezlik) = oshgan.next().await {
        println!("tezlik chegaradan oshdi: {tezlik} km/soat");
    }

    // collect va fold ham async
    let jami: f64 = stream::iter([1.5, 2.5, 3.0])
        .fold(0.0, |acc, x| async move { acc + x })
        .await;
    println!("fold natijasi: {jami}");
}
```

```text
tezlik chegaradan oshdi: 62.5 km/soat
tezlik chegaradan oshdi: 88 km/soat
tezlik chegaradan oshdi: 95.5 km/soat
tezlik chegaradan oshdi: 70 km/soat
fold natijasi: 7
```

Iterator adapter'lariga o'xshash ishlaydi (42-43-darslar), faqat predikat (`filter`) future qaytaradi (`ready(...)`), `fold` esa async closure oladi. `next().await` yangi qiymatni kutadi.

Qo'lda Stream yozish ham mumkin, 58-darsdagi Future'ga o'xshash: `poll_next` `Pending` qaytarsa waker'ni ta'minlaydi, `Ready(Some)` bilan qiymat beradi, `Ready(None)` bilan tugaydi. Soddaroq yo'l: `stream::unfold(holat, |holat| async { ... })`.

```rust run
use futures::stream::{Stream, StreamExt};
use std::pin::Pin;
use std::task::{Context, Poll};

/// Har poll'da navbatdagi sonni beradigan oddiy stream.
struct Sanoq {
    joriy: u32,
    oxiri: u32,
    pending_qaytardimi: bool,
}

impl Stream for Sanoq {
    type Item = u32;

    fn poll_next(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<Option<u32>> {
        if self.joriy >= self.oxiri {
            return Poll::Ready(None); // stream tugadi
        }
        // Har ikkinchi poll'da Pending beramiz: kutish bor degan taqlid
        if !self.pending_qaytardimi {
            self.pending_qaytardimi = true;
            cx.waker().wake_by_ref();
            return Poll::Pending;
        }
        self.pending_qaytardimi = false;
        self.joriy += 1;
        Poll::Ready(Some(self.joriy))
    }
}

#[tokio::main]
async fn main() {
    let mut sanoq = Sanoq {
        joriy: 0,
        oxiri: 3,
        pending_qaytardimi: false,
    };
    while let Some(n) = sanoq.next().await {
        println!("keldi: {n}");
    }
    println!("stream tugadi");

    // unfold: holatdan stream yasaydi, qo'lda Stream yozmasdan
    let kvadratlar = futures::stream::unfold(1u32, |n| async move {
        if n > 4 { None } else { Some((n * n, n + 1)) }
    });
    println!("kvadratlar: {:?}", kvadratlar.collect::<Vec<_>>().await);
}
```

```text
keldi: 1
keldi: 2
keldi: 3
stream tugadi
kvadratlar: [1, 4, 9, 16]
```

### Unpin talabi: yana Pin

`StreamExt::next` `Self: Unpin` talab qiladi. Ko'pgina adapter'lar Unpin, lekin ba'zilari (masalan `timeout`, ichida `Sleep` bor) emas. Quyidagi kodda kanalni stream'ga aylantirib, `timeout` qo'shamiz va `next()` chaqiramiz.

```rust
use std::time::Duration;
use tokio::sync::mpsc;
use tokio_stream::StreamExt;
use tokio_stream::wrappers::ReceiverStream;

#[tokio::main]
async fn main() {
    let (tx, rx) = mpsc::channel::<u32>(4);
    tokio::spawn(async move {
        for n in 1..=5 {
            tx.send(n).await.unwrap();
            tokio::time::sleep(Duration::from_millis(5)).await;
        }
    });

    // Kanalni Stream'ga aylantirish; take/timeout kabi adapter'lar ishlaydi
    let mut oqim = ReceiverStream::new(rx)
        .map(|n| n * 10)
        .timeout(Duration::from_millis(100));
    while let Some(natija) = oqim.next().await {
        match natija {
            Ok(n) => println!("oqimdan: {n}"),
            Err(_) => println!("timeout"),
        }
    }
}
```

Bu kod kompilyatsiya bo'lmaydi (tokio-stream bilan, shuning uchun Playground'da emas):

```text
error[E0277]: `PhantomPinned` cannot be unpinned
    --> src/main.rs:20:35
     |
  20 |     while let Some(natija) = oqim.next().await {
     |                                   ^^^^ within `(PhantomData<&()>, PhantomPinned)`, the trait `Unpin` is not implemented for `PhantomPinned`
     |
     = note: consider using the `pin!` macro
             consider using `Box::pin` if you need to access the pinned value outside of the current scope
     = note: required because it appears within the type `(PhantomData<&()>, PhantomPinned)`
     = note: required for `Sleep` to implement `Unpin`
... (pin_project ichidagi oraliq qadamlar qisqartirildi)
note: required by a bound in `tokio_stream::StreamExt::next`
     |
 144 |     fn next(&mut self) -> Next<'_, Self>
 145 |     where
 146 |         Self: Unpin,
     |               ^^^^^ required by this bound in `StreamExt::next`

For more information about this error, try `rustc --explain E0277`.
```

Xato "PhantomPinned cannot be unpinned" deydi: `Sleep` ichida `PhantomPinned` bor. 64-darsdagi qoida: `&mut` orqali poll qilinadigan narsa Unpin bo'lishi kerak. Yechim xabardagi `note` da: `pin!` (yoki `Box::pin`).

```rust
use std::pin::pin;
use std::time::Duration;
use tokio::sync::mpsc;
use tokio_stream::StreamExt;
use tokio_stream::wrappers::ReceiverStream;

#[tokio::main]
async fn main() {
    let (tx, rx) = mpsc::channel::<u32>(4);
    tokio::spawn(async move {
        for n in 1..=5 {
            tx.send(n).await.unwrap();
            tokio::time::sleep(Duration::from_millis(5)).await;
        }
    });

    // Kanalni Stream'ga aylantirish; take/timeout kabi adapter'lar ishlaydi
    let mut oqim = pin!(
        ReceiverStream::new(rx)
            .map(|n| n * 10)
            .timeout(Duration::from_millis(100))
    );
    while let Some(natija) = oqim.next().await {
        match natija {
            Ok(n) => println!("oqimdan: {n}"),
            Err(_) => println!("timeout"),
        }
    }
}
```

```text
oqimdan: 10
oqimdan: 20
oqimdan: 30
oqimdan: 40
oqimdan: 50
```

Bu kod tokio-stream bilan lokal ishga tushirildi (Playground'da tokio-stream yo'q, shuning uchun run bloki emas). `ReceiverStream` mpsc'ni Stream'ga aylantiradi (63-dars) va undan keyin barcha stream adapter'lari ishlaydi.

### Cheklangan parallellik: buffer_unordered va buffered

Stream'ning eng foydali qo'llanishlaridan biri: ko'p ishni cheklangan parallellik bilan bajarish. `buffer_unordered(n)` stream'dagi future'larning bir vaqtda ko'pi bilan `n` tasini poll qiladi va natijani tugash tartibida beradi, `buffered(n)` esa kirish tartibini saqlaydi.

```rust run
use futures::stream::{self, StreamExt};
use std::time::Duration;

async fn tahlil(id: u32, ms: u64) -> u32 {
    tokio::time::sleep(Duration::from_millis(ms)).await;
    id
}

#[tokio::main]
async fn main() {
    let ishlar = [(1, 80), (2, 10), (3, 10), (4, 10)];

    // Bir vaqtda ko'pi bilan 2 ta, natija tugash tartibida
    let tartibsiz: Vec<u32> = stream::iter(ishlar)
        .map(|(id, ms)| tahlil(id, ms))
        .buffer_unordered(2)
        .collect()
        .await;
    println!("buffer_unordered(2): {tartibsiz:?}");

    // Bir vaqtda ko'pi bilan 2 ta, natija kirish tartibida
    let tartibli: Vec<u32> = stream::iter(ishlar)
        .map(|(id, ms)| tahlil(id, ms))
        .buffered(2)
        .collect()
        .await;
    println!("buffered(2): {tartibli:?}");
}
```

```text
buffer_unordered(2): [2, 3, 4, 1]
buffered(2): [1, 2, 3, 4]
```

Birinchi ish (80 ms) bitta slotni uzoq band qiladi, ikkinchi slotda 2, 3, 4 (10 ms) ketma-ket tugaydi: tugash tartibi `[2, 3, 4, 1]`. `buffered(2)` natijalarni kirish tartibida beradi, lekin 1-natija tayyor bo'lguncha keyingilarni ushlab turadi (bu head-of-line blocking). Ikkalasi ham spawn qilmaydi: future'lar bitta task ichida poll qilinadi. Ish CPU'ni egallasa, bu parallel emas. Kutish bilan band ishlar uchun esa ideal va `Send`/`'static` talab qilmaydi. Topshiriqda shu usul bilan tashqi servisga yuklamani 3 bilan cheklaysiz.

## Qachon qo'llamaslik kerak

- **Hamma narsani trait'ga o'rash.** Agar implementatsiya bitta bo'lsa, trait ortiqcha; soxta implementatsiya faqat test uchun kerak bo'lsa, generic bilan cheklanib, sodda `async fn` bilan yoza olasiz.
- **Dyn kerak bo'lmaganda Box::pin.** Statik dispatch (generic) heap allocation talab qilmaydi. `dyn` faqat tiplar ro'yxati ish vaqtida aniqlanadigan holatlar uchun.
- **Ommaviy kutubxona API'sida `async fn in trait` ni Send bound'sizdan foydalanish.** Foydalanuvchi spawn qila olmaydi; `-> impl Future + Send` yoki ikkala variantni taqdim eting.
- **Stream'ni sodda holatda ishlatish.** Faqat bir nechta qiymat kerak bo'lsa, `Vec<Future>` va `join_all` yoki oddiy kanal yetadi. Stream foydasi: ketma-ketlik uzun yoki cheksiz, va adapter zanjiri kerak.
- **Cheksiz buffer.** `buffer_unordered(usize::MAX)` yoki cheklovsiz `join_all` ming-minglab so'rovni bir vaqtda yuboradi: tashqi servis va pool uchun xavfli.
- **Cancel-safety'ni unutish.** Stream'dagi `next()` cancel-safe (62-dars), lekin stream adapter'larining ichidagi `then(async ...)` bekor qilinganda ish yo'qolishi mumkin.

## Boshqa tillar bilan: JavaScript va Go

JavaScript'da `AsyncIterator` va `for await` tilning bir qismi, `async function*` generator'lari ham bor. Rust'da generator'lar (async gen) hali barqaror emas, shuning uchun Stream yasash `stream::unfold`, `ReceiverStream` yoki qo'lda `poll_next` bilan bo'ladi. Qaytimi, Rust'da adapter zanjiri (`map`, `buffer_unordered`) kompilyatsiya vaqtida bitta state machine'ga aylanadi, JavaScript'da esa har bosqich Promise'lar zanjiri.

Go'da stream'ning o'rnini kanal oladi: `for v := range ch`. Cheklangan parallellik uchun worker pool yoki `errgroup.SetLimit(3)` ishlatiladi. Rust'da `buffer_unordered(3)` shu vazifani bitta chaqiruvda bajaradi, lekin spawn'siz: hamma future bitta task'da. Kanal ham bor (63-dars), Stream'dan farqi: Stream pull modelida (iste'molchi so'raydi), kanal esa push modelida (ishlab chiqaruvchi yuboradi), `ReceiverStream` ikkalasini ulaydi.

## Xulosa

- Trait'larda `async fn` Rust 1.75 dan barqaror: u `-> impl Future` ga teng, statik dispatch bilan zero-cost.
- Generic kodda spawn qilish uchun trait'da `fn f(&self) -> impl Future<Output = T> + Send` talab qilinadi, implementatsiya `async fn` yozaveradi. Ommaviy trait'larda `async_fn_in_trait` lint'i shuni eslatadi.
- Async fn'li trait dyn-compatible emas (E0038): yechim enum/generic yoki `Pin<Box<dyn Future + Send>>` qaytarish (yoki `async-trait` crate'i).
- Async closure va `AsyncFn*` trait'lari Rust 1.85 dan: future'ning argumentlardan va closure holatidan qarz olishini ifodalaydi, oddiy `Fn(&str) -> Fut` bunga yetmaydi.
- `Stream` std'da unstable, amalda `futures`/`tokio-stream`; `StreamExt::next` `Unpin` talab qiladi, shuning uchun `!Unpin` stream'lar `pin!` bilan pin qilinadi.
- `buffer_unordered(n)` va `buffered(n)` spawn'siz cheklangan parallellik beradi: birinchisi tugash tartibida, ikkinchisi kirish tartibida.
