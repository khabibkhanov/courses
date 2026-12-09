---
n: 58
slug: future-poll
title: "Future trait'i, poll, Waker va state machine"
summary: "Future trait'i va Poll aslida nima, executor future'ni qanday poll qiladi, Waker kutayotgan task'ni qanday uyg'otadi, async fn compiler tomonidan state machine'ga qanday aylanadi va nega wake chaqirmaslik task'ni abadiy osib qo'yadi."
duration: 45
sources:
  - id: rust-std
    note: "std::future::Future va Poll, std::task::Context, Waker va Wake trait'lari hujjatlari: poll shartnomasi, wake semantikasi, Waker::noop (Rust 1.85 dan)"
  - id: async-book
    note: "The Future Trait va Task Wakeups with Waker bo'limlari: poll/wake modeli, taymer misoli, waker'ni har poll'da yangilash"
  - id: rust-ref
    note: "Await expressions va Async functions bo'limlari: async fn anonim future qaytaradi, .await poll tsiklini ifodalaydi"
quiz:
  - q: "Future `Poll::Pending` qaytardi, lekin hech qayerda `cx.waker()` ni saqlamadi va chaqirmadi. Standart executor bu task'ni nima qiladi?"
    options:
      - "Doimiy ravishda poll qilaveradi: executor busy loop'da ishlaydi"
      - "Xato bilan to'xtatadi: Pending va wake juftligi compile vaqtida tekshiriladi"
      - "Bir necha millisekunddan keyin avtomatik qayta poll qiladi"
      - "Hech qachon qayta poll qilmaydi: task abadiy Pending holatida osilib qoladi va hech qanday xato chiqmaydi"
    answer: 3
    explain: "Executor future'ni faqat wake chaqirilganda qayta poll qiladi (aks holda hamma task'ni doimiy aylantirishga to'g'ri kelardi). Compiler Pending bilan wake orasidagi bog'lanishni tekshirmaydi, bu runtime shartnomasi. Natija: ko'rinadigan panic yoki xato yo'q, task shunchaki tugamaydi. Shu sababli bunday xatolarni topish qiyin."
  - q: "Quyidagi async fn ichida ikkita `.await` bor, ikkalasi ham birinchi poll'da Pending qaytaradi. `fut.as_mut().poll(&mut cx)` ketma-ket uch marta chaqirilsa, natijalar qanday bo'ladi?"
    options:
      - "Pending, Pending, Ready: har poll keyingi await'gacha ishlaydi va to'xtaydi"
      - "Ready, Ready, Ready: birinchi poll butun funksiyani bajaradi"
      - "Pending, Ready, Ready: faqat birinchi await kutadi"
      - "Pending, Pending, Pending: Ready faqat executor wake qilganda keladi"
    answer: 0
    explain: "Async fn state machine: poll tanani joriy holatdan keyingi to'xtash nuqtasigacha bajaradi. Birinchi await Pending qaytarsa, poll ham Pending qaytaradi va holat saqlanadi. Ikkinchi poll shu joydan davom etadi va ikkinchi await'ga yetadi. Uchinchi poll oxirigacha yetib Ready beradi. Bu darsdagi `ish` funksiyasi tajribasi (poll #1, #2, #3) shuni ko'rsatadi."
  - q: "`fn poll(&mut self, cx: &mut Context<'_>) -> Poll<u32>` yozib `impl Future for Tayyor` qilindi. Nima bo'ladi?"
    options:
      - "Kompilyatsiya bo'ladi: &mut self Pin<&mut Self> ning qisqa yozuvi"
      - "E0053: trait `self: Pin<&mut Self>` talab qiladi, `&mut self` mos kelmaydi"
      - "E0046: Output tipi ko'rsatilmagan"
      - "Kompilyatsiya bo'ladi, lekin faqat Unpin tiplar uchun ishlaydi"
    answer: 1
    explain: "Future::poll imzosi `self: Pin<&mut Self>`. Pin immovable future'larni (self-referential state machine) ifodalash uchun kerak (64-dars). `&mut self` bu imzoga mos emas, compiler E0053 beradi va to'g'ri imzoni taklif qiladi. Output ko'rsatilgan, u xato sababi emas."
  - q: "`async fn a() { let b = [0u8; 1024]; yield_now().await; println!(\"{}\", b.len()); }` va `async fn c() { { let b = [0u8; 1024]; println!(\"{}\", b.len()); } yield_now().await; }` future'lari hajmini solishtiring."
    options:
      - "Ikkalasi teng: massiv hajmi future'ga kirmaydi, u stack'da qoladi"
      - "`c` kattaroq: u massivni ikki marta saqlaydi"
      - "`a` kattaroq: massiv await orqali yashaydi, shuning uchun future ichida saqlanadi"
      - "Hajm runtime'ga bog'liq, compile vaqtida aniqlanmaydi"
    answer: 2
    explain: "State machine faqat await nuqtasidan o'tib yashaydigan o'zgaruvchilarni o'zida saqlaydi. `a` da massiv await'dan keyin ishlatiladi, shuning uchun future 1026 bayt. `c` da massiv await'gacha tugaydi (blok yopiladi), shuning uchun future 2 bayt. Future hajmi compile vaqtida ma'lum."
  - q: "Async fn future'i `Poll::Ready` qaytargandan keyin yana poll qilinsa nima bo'ladi?"
    options:
      - "Async fn'dan hosil bo'lgan future panic qiladi: `async fn` resumed after completion"
      - "Yana Ready(qiymat) qaytaradi: natija keshlanadi"
      - "Undefined behavior: xotira allaqachon bo'shatilgan"
      - "Pending qaytaradi va task qayta ishga tushadi"
    answer: 0
    explain: "Future shartnomasi tugagandan keyin poll qilishni taqiqlamaydi, lekin natijasini ham kafolatlamaydi (panic, Pending yoki qayta Ready bo'lishi mumkin). Compiler yaratgan async fn state machine panic qiladi. UB emas: bu xavfsiz Rust. Shuning uchun executor Ready'dan keyin future'ni tashlab yuborishi yoki qayta poll qilmasligi kerak."
  - q: "Nima uchun `Taymer` future'i har poll'da waker'ni qayta saqlaydi (`holat.waker = Some(cx.waker().clone())`)?"
    options:
      - "Waker bir marta ishlatiladi va yo'qoladi, shuning uchun har safar nusxa kerak"
      - "Mutex ichida turgan qiymat o'z-o'zidan o'chib ketadi"
      - "Clone qilish waker'ni Send qiladi"
      - "Future poll'lar orasida boshqa task'ga o'tib ketishi va natijada yangi Waker olishi mumkin: eskisi noto'g'ri task'ni uyg'otardi"
    answer: 3
    explain: "Waker aniq bir task'ga bog'langan. Future boshqa task'ga ko'chirilsa (masalan, boshqa task ichida await qilinsa), keyingi poll yangi Waker bilan keladi. Eski waker'ni ushlab qolish noto'g'ri task'ni uyg'otadi, to'g'risi esa abadiy uxlab qoladi. Waker'lar ko'p marta ishlatilishi mumkin va Send + Sync, shuning uchun boshqa sabablar noto'g'ri."
task:
  title: "Wake chaqirmaydigan future'ni tuzatish"
  prompt: |
    `DatchikTayyor` future'i uchinchi urinishda `21` qaytaradi, oldingi ikki urinishda `Pending` beradi. Executor (`run`) shunday ishlaydi: `Pending`dan keyin waker chaqirilgan bo'lsa qayta poll qiladi, chaqirilmagan bo'lsa to'xtab, "osilib qoldi" deb xabar beradi (haqiqiy executor esa jim kutib turardi).

    Kod kompilyatsiya bo'ladi, lekin hozir `1 poll'dan keyin hech kim uyg'otmadi` deb chiqadi. Faqat `DatchikTayyor::poll` ichini o'zgartirib, future to'g'ri ishlashini ta'minlang: chiqish `natija: 21, poll soni: 3` bo'lsin. `run` va `main` ga (assert qo'shishdan boshqa) tegmang.
  lang: rust
  starter: |
    use std::future::Future;
    use std::pin::{Pin, pin};
    use std::sync::Arc;
    use std::sync::atomic::{AtomicBool, Ordering};
    use std::task::{Context, Poll, Wake, Waker};

    /// Datchik uchinchi urinishda tayyor bo'ladi va 21 daraja qaytaradi.
    struct DatchikTayyor {
        urinishlar: u32,
    }

    impl Future for DatchikTayyor {
        type Output = i32;

        fn poll(mut self: Pin<&mut Self>, _cx: &mut Context<'_>) -> Poll<i32> {
            self.urinishlar += 1;
            if self.urinishlar < 3 {
                Poll::Pending
            } else {
                Poll::Ready(21)
            }
        }
    }

    struct Bayroq(AtomicBool);

    impl Wake for Bayroq {
        fn wake(self: Arc<Self>) {
            self.0.store(true, Ordering::SeqCst);
        }
    }

    /// Oddiy executor: Pending'dan keyin waker chaqirilmagan bo'lsa to'xtaydi.
    fn run<F: Future>(fut: F) -> Result<(F::Output, u32), u32> {
        let mut fut = pin!(fut);
        let bayroq = Arc::new(Bayroq(AtomicBool::new(false)));
        let waker = Waker::from(Arc::clone(&bayroq));
        let mut cx = Context::from_waker(&waker);
        let mut pollar = 0;
        loop {
            pollar += 1;
            match fut.as_mut().poll(&mut cx) {
                Poll::Ready(qiymat) => return Ok((qiymat, pollar)),
                Poll::Pending => {
                    if !bayroq.0.swap(false, Ordering::SeqCst) {
                        return Err(pollar);
                    }
                }
            }
        }
    }

    fn main() {
        match run(DatchikTayyor { urinishlar: 0 }) {
            Ok((daraja, pollar)) => println!("natija: {daraja}, poll soni: {pollar}"),
            Err(pollar) => println!("{pollar} poll'dan keyin hech kim uyg'otmadi: future osilib qoldi"),
        }
    }
  solution: |
    use std::future::Future;
    use std::pin::{Pin, pin};
    use std::sync::Arc;
    use std::sync::atomic::{AtomicBool, Ordering};
    use std::task::{Context, Poll, Wake, Waker};

    /// Datchik uchinchi urinishda tayyor bo'ladi va 21 daraja qaytaradi.
    struct DatchikTayyor {
        urinishlar: u32,
    }

    impl Future for DatchikTayyor {
        type Output = i32;

        fn poll(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<i32> {
            self.urinishlar += 1;
            if self.urinishlar < 3 {
                cx.waker().wake_by_ref();
                Poll::Pending
            } else {
                Poll::Ready(21)
            }
        }
    }

    struct Bayroq(AtomicBool);

    impl Wake for Bayroq {
        fn wake(self: Arc<Self>) {
            self.0.store(true, Ordering::SeqCst);
        }
    }

    /// Oddiy executor: Pending'dan keyin waker chaqirilmagan bo'lsa to'xtaydi.
    fn run<F: Future>(fut: F) -> Result<(F::Output, u32), u32> {
        let mut fut = pin!(fut);
        let bayroq = Arc::new(Bayroq(AtomicBool::new(false)));
        let waker = Waker::from(Arc::clone(&bayroq));
        let mut cx = Context::from_waker(&waker);
        let mut pollar = 0;
        loop {
            pollar += 1;
            match fut.as_mut().poll(&mut cx) {
                Poll::Ready(qiymat) => return Ok((qiymat, pollar)),
                Poll::Pending => {
                    if !bayroq.0.swap(false, Ordering::SeqCst) {
                        return Err(pollar);
                    }
                }
            }
        }
    }

    fn main() {
        match run(DatchikTayyor { urinishlar: 0 }) {
            Ok((daraja, pollar)) => {
                println!("natija: {daraja}, poll soni: {pollar}");
                assert_eq!((daraja, pollar), (21, 3));
            }
            Err(pollar) => println!("{pollar} poll'dan keyin hech kim uyg'otmadi: future osilib qoldi"),
        }
    }
  solutionNotes: |
    - `Poll::Pending` qaytarishdan oldin `cx.waker().wake_by_ref()` chaqirish kerak. Bu executor'ga "bu task'ni qayta poll qil" deydi. Wake'siz Pending shartnomani buzadi.
    - Bu misolda future darhol o'zini uyg'otadi (xuddi `yield_now` kabi). Real I/O future'larda waker saqlanadi va tashqi hodisa (socket tayyor, timer tugadi) uni chaqiradi; shu holatda waker'ni har poll'da yangilash kerak.
    - `poll` imzosida `_cx` o'rniga `cx` yozish kerak: nom bilan boshlanuvchi pastki chiziq "ishlatilmaydi" degan ma'noni bildiradi.
    - Poll soni 3: ikkita Pending va bitta Ready.
  checklist:
    - "`wake_by_ref` (yoki `wake`) har `Pending` qaytarishdan oldin chaqiriladi"
    - "Chiqish aynan `natija: 21, poll soni: 3`"
    - "`_cx` parametri `cx` ga o'zgartirilgan va ishlatiladi"
    - "`run` funksiyasi o'zgartirilmagan"
---

## Muammo

Avvalgi darsda `async fn` yozish va `.await` qilishni ko'rdik. Lekin bu faqat sintaksis: pastda hamma narsa `Future` trait'iga tayanadi. Uni bilmasangiz, ikki xil muammoga duch kelasiz.

Birinchisi: "task'im nega tugamayapti?" Dastur panic qilmaydi, xato bermaydi, shunchaki bir joyda to'xtab qoladi. Sababi ko'pincha shu: future `Pending` qaytargan, lekin uni uyg'otadigan hodisa hech qachon ro'y bermagan yoki waker chaqirilmagan. Ikkinchisi: `Send` yoki `Pin` kabi xatolarni o'qiy olmaslik. Compiler "future cannot be sent between threads" desa, bu qaysi qiymat await'dan o'tib saqlanayotganini bilishni talab qiladi, ya'ni async fn ichida state machine bor deb tushunishni.

Node.js'da bu ichki mexanizmni bilmasdan ishlash mumkin: Promise'ni resolve qiladigan kod chaqirilganda callback navbatga tushadi. Rust'da esa "kim va qachon uyg'otadi" masalasi ochiq. Bu dars `Future::poll`, `Poll`, `Context` va `Waker`ni qo'lda yozib ko'rsatadi, so'ng compiler ularni `async fn` uchun qanday avtomatik yaratishini ochadi.

## Asosiy g'oya

### Future trait

`std::future::Future` trait'i shunday:

```text
trait Future {
    type Output;
    fn poll(self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<Self::Output>;
}

enum Poll<T> { Ready(T), Pending }
```

Future "hali tayyor bo'lmasligi mumkin bo'lgan qiymat". `poll` uni bir qadam oldinga siljitishga urinadi: tayyor bo'lsa `Poll::Ready(qiymat)`, bo'lmasa `Poll::Pending` qaytaradi. `self: Pin<&mut Self>` yozuvini hozircha "future'ga `&mut` reference, lekin uni xotirada ko'chirib bo'lmaydi" deb o'qing; sababi 64-darsda (Pin va Unpin) keladi. `Output` future tugaganda beradigan qiymat tipi.

Async kitobi poll modelini shunday ta'riflaydi: `poll` future'ni imkon qadar oldinga siljitadi, tugasa `Ready`, tugamasa `Pending` qaytaradi va "tayyor bo'lganda `wake()` chaqirilishini" ta'minlaydi. `wake()` chaqirilganda executor `poll`ni qayta chaqiradi.

### Executor, reactor va Waker

Shu yerda uchta rol bor:

- **Executor** top-level future'larni (task'larni) saqlaydi va ularni `poll` qiladi.
- **Reactor** (tokio'da I/O driver va timer) OS'dan hodisalarni oladi: socket'da ma'lumot keldi, vaqt tugadi.
- **Waker** ular orasidagi aloqa: bir task'ga bog'langan "meni qayta poll qil" tugmasi.

```mermaid
sequenceDiagram
    participant E as Executor
    participant F as Future (task)
    participant R as Reactor yoki timer
    E->>F: poll(cx)
    F->>R: waker nusxasini ro'yxatdan o'tkazadi
    F-->>E: Pending
    Note over E: thread boshqa task'larni poll qiladi
    R->>E: waker.wake()
    E->>F: poll(cx)
    F-->>E: Ready(qiymat)
```

`Context` shunchaki `&Waker` ni o'rab turadi: `cx.waker()` joriy task'ning waker'ini beradi. `Waker` klonlanadi, `wake()` (qiymatni iste'mol qiladi) va `wake_by_ref()` metodlari bor. Ichida executor tanlagan mexanizm yotadi: tokio buni task'ni ishga tayyor navbatiga qo'yishga, qo'lda yozilgan oddiy executor esa `thread::unpark` yoki bayroq o'rnatishga aylantiradi.

Std hujjatidagi shartnomani qisqa yig'amiz:

1. `poll` bloklanmasligi kerak. Natija yo'q bo'lsa, kutmay `Pending` qaytaradi.
2. `Pending` qaytarishdan oldin future qachon qayta poll qilinishi kerakligini ta'minlashi shart: waker'ni hodisaga ulaydi yoki o'zini uyg'otadi. Bu yagona qoidani compiler tekshira olmaydi.
3. Uyg'ongan task future'ni qayta poll qiladi, lekin bu poll tayyor qiymat berishi kafolatlanmaydi (hujjatda: natija chiqishi ham, chiqmasligi ham mumkin). Shuning uchun poll har safar holatni qayta tekshirishi kerak, wake kelganini tayyorlik deb olmaslik kerak.
4. `Ready`dan keyin poll qilmaslik kerak. Qilinsa, panic yoki boshqa xato yuzaga kelishi mumkin, lekin xotira xavfsizligi buzilmaydi.

## Chuqurroq: async fn va state machine

### Qo'lda executor

Eng kichik ishlaydigan misol: har safar o'zini uyg'otib, uch marta `Pending` qaytaradigan future va uni boshqaradigan `block_on`.

```rust run
use std::future::Future;
use std::pin::{Pin, pin};
use std::sync::Arc;
use std::task::{Context, Poll, Wake, Waker};
use std::thread::{self, Thread};

struct Countdown {
    left: u32,
}

impl Future for Countdown {
    type Output = &'static str;

    fn poll(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<Self::Output> {
        if self.left == 0 {
            Poll::Ready("tayyor")
        } else {
            println!("poll: {} qoldi, Pending qaytaramiz", self.left);
            self.left -= 1;
            cx.waker().wake_by_ref();
            Poll::Pending
        }
    }
}

struct ThreadWaker(Thread);

impl Wake for ThreadWaker {
    fn wake(self: Arc<Self>) {
        self.0.unpark();
    }
}

fn block_on<F: Future>(fut: F) -> F::Output {
    let mut fut = pin!(fut);
    let waker = Waker::from(Arc::new(ThreadWaker(thread::current())));
    let mut cx = Context::from_waker(&waker);
    loop {
        match fut.as_mut().poll(&mut cx) {
            Poll::Ready(value) => return value,
            Poll::Pending => thread::park(),
        }
    }
}

fn main() {
    let natija = block_on(Countdown { left: 3 });
    println!("natija: {natija}");
}
```

```text
poll: 3 qoldi, Pending qaytaramiz
poll: 2 qoldi, Pending qaytaramiz
poll: 1 qoldi, Pending qaytaramiz
natija: tayyor
```

Bu dasturdagi hamma qismni ko'rib chiqamiz. `Countdown::poll` hisoblagichni kamaytiradi va nolga yetmaguncha `wake_by_ref()` chaqirib `Pending` qaytaradi. `ThreadWaker` std'ning `Wake` trait'ini implement qiladi (Rust 1.51 dan): `wake` chaqirilganda executor thread'ini `unpark` qiladi. `block_on` future'ni stack'da pin qiladi (`pin!` makrosi, Rust 1.68 dan), `Context` yasaydi va tsikl qiladi: `poll`, `Pending` bo'lsa `thread::park`. `park` tokenli ishlaydi: `unpark` park'dan oldin chaqirilsa ham, token saqlanadi va park darhol qaytadi. Shuning uchun uyg'otish yo'qolmaydi. Aynan shu tsikl `tokio::runtime::Runtime::block_on` ning mohiyati, tokio'da faqat ko'p task va I/O driver qo'shilgan.

### async fn ichi: har poll keyingi await'gacha

Endi compiler yasagan state machine'ni kuzatamiz. `YieldNow` bir marta `Pending` qaytaradigan va o'zini uyg'otadigan future. `async fn ish` ichida ikkita `.await` bor. Futureni qo'lda poll qilamiz, `Waker::noop()` (Rust 1.85 dan) bilan, chunki bu yerda uyg'otadigan hech kim kerak emas.

```rust run
use std::future::Future;
use std::pin::{Pin, pin};
use std::task::{Context, Poll, Waker};

struct YieldNow(bool);

impl Future for YieldNow {
    type Output = ();

    fn poll(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<()> {
        if self.0 {
            Poll::Ready(())
        } else {
            self.0 = true;
            cx.waker().wake_by_ref();
            Poll::Pending
        }
    }
}

async fn ish() -> u32 {
    println!("  1-qadam");
    YieldNow(false).await;
    println!("  2-qadam");
    YieldNow(false).await;
    println!("  3-qadam");
    7
}

fn main() {
    let mut cx = Context::from_waker(Waker::noop());
    let mut fut = pin!(ish());
    for n in 1..=3 {
        println!("poll #{n}:");
        let holat = fut.as_mut().poll(&mut cx);
        println!("  -> {holat:?}");
    }
}
```

```text
poll #1:
  1-qadam
  -> Pending
poll #2:
  2-qadam
  -> Pending
poll #3:
  3-qadam
  -> Ready(7)
```

Har poll tanani oldingi to'xtash joyidan davom ettirdi va keyingi `.await` Pending bergan joyda to'xtadi. `1-qadam` faqat birinchi poll'da chop etildi: holat saqlangan, boshiga qaytilmadi. Compiler `async fn`ni taxminan shu enum'ga aylantiradi (bir xil xatti-harakatni qo'lda yozdik):

```rust
use std::future::Future;
use std::pin::{Pin, pin};
use std::task::{Context, Poll, Waker};

struct YieldNow(bool);

impl Future for YieldNow {
    type Output = ();

    fn poll(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<()> {
        if self.0 {
            Poll::Ready(())
        } else {
            self.0 = true;
            cx.waker().wake_by_ref();
            Poll::Pending
        }
    }
}

enum Ish {
    Boshlanmagan,
    Birinchi(YieldNow),
    Ikkinchi(YieldNow),
    Tugagan,
}

impl Future for Ish {
    type Output = u32;

    fn poll(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<u32> {
        loop {
            match &mut *self {
                Ish::Boshlanmagan => {
                    println!("  1-qadam");
                    *self = Ish::Birinchi(YieldNow(false));
                }
                Ish::Birinchi(kutish) => match Pin::new(kutish).poll(cx) {
                    Poll::Ready(()) => {
                        println!("  2-qadam");
                        *self = Ish::Ikkinchi(YieldNow(false));
                    }
                    Poll::Pending => return Poll::Pending,
                },
                Ish::Ikkinchi(kutish) => match Pin::new(kutish).poll(cx) {
                    Poll::Ready(()) => {
                        println!("  3-qadam");
                        *self = Ish::Tugagan;
                        return Poll::Ready(7);
                    }
                    Poll::Pending => return Poll::Pending,
                },
                Ish::Tugagan => panic!("Ish tugagandan keyin poll qilindi"),
            }
        }
    }
}

fn main() {
    let mut cx = Context::from_waker(Waker::noop());
    let mut fut = pin!(Ish::Boshlanmagan);
    for n in 1..=3 {
        println!("poll #{n}:");
        let holat = fut.as_mut().poll(&mut cx);
        println!("  -> {holat:?}");
    }
}
```

Chiqishi `ish` funksiyasinikiga aynan o'xshash (poll #1, #2, #3): har variant tanadagi to'xtash nuqtasi (`Boshlanmagan`, birinchi await, ikkinchi await, `Tugagan`), ichidagi qiymatlar esa shu nuqtadan o'tib yashaydigan o'zgaruvchilar. Haqiqiy compiler enum'ni yashirin tuzadi, biz uni ko'rmaymiz, lekin mantiq shu. Mana `Tugagan` varianti nima uchun kerak: `Ready`dan keyin yana poll qilinsa, state machine panic qiladi. Async fn'dan yasalgan future uchun xabar `async fn resumed after completion`:

```rust
use std::future::Future;
use std::pin::pin;
use std::task::{Context, Poll, Waker};

async fn hisob() -> u32 {
    7
}

fn main() {
    let mut cx = Context::from_waker(Waker::noop());
    let mut fut = pin!(hisob());
    if let Poll::Ready(v) = fut.as_mut().poll(&mut cx) {
        println!("birinchi poll: {v}");
    }
    let _ = fut.as_mut().poll(&mut cx);
}
```

Bu dastur kompilyatsiya bo'ladi va ikkinchi poll'da panic qiladi (bu kutilgan xatti-harakat, shuning uchun run bloki emas):

```text
birinchi poll: 7

thread 'main' (31317) panicked at src/main.rs:5:25:
`async fn` resumed after completion
note: run with `RUST_BACKTRACE=1` environment variable to display a backtrace
```

### Future hajmi: nimani saqlaydi

State machine faqat `.await` nuqtasidan o'tib yashaydigan qiymatlarni o'zida saqlaydi. Bu future hajmiga ta'sir qiladi:

```rust run
use std::future::Future;
use std::mem::size_of_val;
use std::pin::Pin;
use std::task::{Context, Poll};

struct YieldNow(bool);

impl Future for YieldNow {
    type Output = ();

    fn poll(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<()> {
        if self.0 {
            Poll::Ready(())
        } else {
            self.0 = true;
            cx.waker().wake_by_ref();
            Poll::Pending
        }
    }
}

async fn bosh() {
    YieldNow(false).await;
}

async fn bufer_blokda() {
    {
        let bufer = [0u8; 1024];
        println!("{}", bufer.len());
    }
    YieldNow(false).await;
}

async fn bufer_await_orqali() {
    let bufer = [0u8; 1024];
    YieldNow(false).await;
    println!("{}", bufer.len());
}

fn main() {
    println!("bosh: {} bayt", size_of_val(&bosh()));
    println!(
        "bufer_blokda: {} bayt",
        size_of_val(&bufer_blokda())
    );
    println!(
        "bufer_await_orqali: {} bayt",
        size_of_val(&bufer_await_orqali())
    );
}
```

```text
bosh: 2 bayt
bufer_blokda: 2 bayt
bufer_await_orqali: 1026 bayt
```

`bosh` 2 bayt (ichki `YieldNow` va holat bayti). `bufer_blokda`da massiv `await`gacha yopiladigan blokda, shuning uchun future'ga kirmaydi: 2 bayt. `bufer_await_orqali`da massiv `await`dan keyin ham ishlatiladi, demak uni future'ning o'zi ushlab turadi: 1026 bayt. Bu yerda kichik nozik joy: `let bufer` ni blokga olmasdan, `await`dan oldin faqat `bufer.len()` bilan ishlatib qo'ysangiz ham, future 1026 bayt bo'lib qoladi (buni tekshirdik): `len()` massivga reference oladi, borrow qilingan o'zgaruvchi esa scope oxirigacha future'da saqlanadi. Massivdan faqat qiymat nusxalab olsangiz (`let n = bufer[3];`), compiler uni keyin ishlatilmagan deb topib, future'ga kiritmasligi mumkin (bu holatda 3 bayt chiqdi), lekin bunga tayanmang: aniq blok yozish ishonchliroq. Katta massivlarni future ichida saqlamang: ular har bir task'ning xotirasiga qo'shiladi va `spawn` qilinganda ko'chiriladi. Amaliy qoida: katta lokal qiymatlarni `.await`dan oldin ajratib tashlang yoki heap'ga (`Box`) oling.

## Misol: haqiqiy uyg'otish

Hozirgacha future o'zini o'zi uyg'otdi. Real holatda uyg'otuvchi boshqa joyda: timer thread'i yoki OS. Async kitobidagi taymer misolining o'z domenimizga moslangan varianti: `Taymer` future'i alohida thread'da uxlaydi va tugagach saqlangan waker'ni chaqiradi.

```rust run
use std::future::Future;
use std::pin::{Pin, pin};
use std::sync::{Arc, Mutex};
use std::task::{Context, Poll, Wake, Waker};
use std::thread::{self, Thread};
use std::time::Duration;

struct Shared {
    tayyor: bool,
    waker: Option<Waker>,
}

struct Taymer {
    shared: Arc<Mutex<Shared>>,
}

impl Taymer {
    fn new(davomiyligi: Duration) -> Taymer {
        let shared = Arc::new(Mutex::new(Shared {
            tayyor: false,
            waker: None,
        }));
        let thread_shared = Arc::clone(&shared);
        thread::spawn(move || {
            thread::sleep(davomiyligi);
            let mut holat = thread_shared.lock().unwrap();
            holat.tayyor = true;
            if let Some(waker) = holat.waker.take() {
                waker.wake();
            }
        });
        Taymer { shared }
    }
}

impl Future for Taymer {
    type Output = ();

    fn poll(self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<()> {
        let mut holat = self.shared.lock().unwrap();
        if holat.tayyor {
            Poll::Ready(())
        } else {
            holat.waker = Some(cx.waker().clone());
            Poll::Pending
        }
    }
}

struct ThreadWaker(Thread);

impl Wake for ThreadWaker {
    fn wake(self: Arc<Self>) {
        self.0.unpark();
    }
}

fn block_on<F: Future>(fut: F) -> (F::Output, u32) {
    let mut fut = pin!(fut);
    let waker = Waker::from(Arc::new(ThreadWaker(thread::current())));
    let mut cx = Context::from_waker(&waker);
    let mut polls = 0;
    loop {
        polls += 1;
        if let Poll::Ready(value) = fut.as_mut().poll(&mut cx) {
            return (value, polls);
        }
        thread::park();
    }
}

fn main() {
    let ((), polls) = block_on(Taymer::new(Duration::from_millis(50)));
    println!("taymer tugadi");
    println!("kamida 2 marta poll qilindi: {}", polls >= 2);
}
```

```text
taymer tugadi
kamida 2 marta poll qilindi: true
```

Bu yerda nima muhim:

- `poll` ichida waker `Mutex` bilan himoyalangan umumiy holatga saqlanadi (`holat.waker = Some(cx.waker().clone())`). Thread uni shu yerdan oladi.
- Waker'ni har poll'da yangilash kerak. Future poll'lar orasida boshqa task'ga ko'chirilishi mumkin va u yangi Waker bilan keladi; eski waker'ni ushlab qolish noto'g'ri task'ni uyg'otadi (async kitobi ham shuni ta'kidlaydi).
- `tayyor` tekshiruvi va waker'ni saqlash bitta lock ostida: thread `tayyor = true` qilib wake chaqirsa, poll ikkala holatdan birini ko'radi, biror uyg'otish yo'qolmaydi.
- Poll sonini aniq chop etmadik: `thread::park` soxta uyg'onishi mumkin, ya'ni poll soni 2 dan ko'p bo'lishi ehtimoli bor. Faqat "kamida 2" deyish to'g'ri.

Tokio'da `tokio::time::sleep` aynan shu tuzilmada: timer wheel waker'ni saqlaydi va vaqt kelganda chaqiradi (thread yaratilmaydi, bitta driver ko'p timer'ni kuzatadi).

### Compiler xatolari: poll'ni qo'lda yozishda

Birinchi tipik xato: future'ni pin qilmasdan `poll` chaqirish. `Tayyor` oddiy future, `f.poll(&mut cx)` yozamiz.

```rust
use std::future::Future;
use std::task::{Context, Poll, Waker};

struct Tayyor(u32);

impl Future for Tayyor {
    type Output = u32;

    fn poll(self: std::pin::Pin<&mut Self>, _cx: &mut Context<'_>) -> Poll<u32> {
        Poll::Ready(self.0)
    }
}

fn main() {
    let mut cx = Context::from_waker(Waker::noop());
    let mut f = Tayyor(5);
    let holat = f.poll(&mut cx);
    println!("{holat:?}");
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0599]: no method named `poll` found for struct `Tayyor` in the current scope
  --> src/main.rs:17:19
   |
 4 | struct Tayyor(u32);
   | ------------- method `poll` not found for this struct
...
17 |     let holat = f.poll(&mut cx);
   |                   ^^^^ method not found in `Tayyor`
   |
help: consider pinning the expression
   |
17 ~     let mut pinned = std::pin::pin!(f);
18 ~     let holat = pinned.as_mut().poll(&mut cx);
   |

For more information about this error, try `rustc --explain E0599`.
```

`poll` qabul qiluvchisi `Pin<&mut Self>`, oddiy `Tayyor` qiymatida bunday metod yo'q. Compiler yechimni ham aytadi: `pin!` bilan pin qilib, `as_mut().poll(...)` chaqirish. Odatda siz poll'ni qo'lda chaqirmaysiz, buni executor qiladi.

Ikkinchi tipik xato: imzoni `&mut self` deb yozish.

```rust
use std::future::Future;
use std::task::{Context, Poll};

struct Tayyor(u32);

impl Future for Tayyor {
    type Output = u32;

    fn poll(&mut self, _cx: &mut Context<'_>) -> Poll<u32> {
        Poll::Ready(self.0)
    }
}

fn main() {
    let _f = Tayyor(5);
}
```

Bu kod ham kompilyatsiya bo'lmaydi:

```text
error[E0053]: method `poll` has an incompatible type for trait
 --> src/main.rs:9:13
  |
9 |     fn poll(&mut self, _cx: &mut Context<'_>) -> Poll<u32> {
  |             ^^^^^^^^^ expected `Pin<&mut Tayyor>`, found `&mut Tayyor`
  |
  = note: expected signature `fn(Pin<&mut Tayyor>, &mut Context<'_>) -> Poll<_>`
             found signature `fn(&mut Tayyor, &mut Context<'_>) -> Poll<_>`
help: change the self-receiver type to match the trait
  |
9 -     fn poll(&mut self, _cx: &mut Context<'_>) -> Poll<u32> {
9 +     fn poll(self: Pin<&mut Tayyor>, _cx: &mut Context<'_>) -> Poll<u32> {
  |

For more information about this error, try `rustc --explain E0053`.
```

Xato matni trait talab qilgan va siz yozgan imzolarni yonma-yon ko'rsatadi, `help` esa to'g'rilanishini beradi. Bu xatoni o'qish ko'nikmasi muhim: `Pin<&mut Tayyor>` degan joyga tushunmasangiz ham, "trait shuni kutadi" qismi yetarli.

## Qachon qo'llamaslik kerak

Future'ni qo'lda yozish odatda kerak emas. Ko'p holatda `async fn`, `async` bloklar, `tokio::time::sleep` va `tokio::sync` tayyor vositalari yetarli. Qo'lda `Future` yozish uchun uchta asosli sabab bor:

- sizga yangi I/O primitiv kerak (yangi turdagi socket, hardware hodisa), ya'ni ekotizim kutubxonasi yozyapsiz;
- tashqi callback API'ni future'ga o'rash kerak: bunda ko'pincha `tokio::sync::oneshot` yoki `Notify` oddiyroq va xavfsizroq, qo'lda waker boshqarishdan ko'ra;
- o'rganish uchun, ichki mexanizmni tushunish maqsadida.

Qo'lda yozilgan future'ning xavflari real: wake'ni unutish (task osilib qoladi, hech qanday xatosiz), waker'ni eskirgan holda ushlash, `Ready`dan keyin poll'ga e'tiborsizlik. Bu xatolarni compiler topmaydi.

## Boshqa tillar bilan: JavaScript va Go

JavaScript'da Promise "push" modeli: hodisa tugaganda `resolve` chaqiriladi va `.then` callback'lari microtask navbatiga tushadi. Rust'da model "poll": executor future'dan so'raydi "tayyormisan?", future yo'q desa, executor boshqa ish bilan shug'ullanadi va faqat wake'dan keyin qaytib so'raydi. Bu farq Rust'ga heap allocation'siz, hajmi compile vaqtida ma'lum bo'lgan future'lar berish imkonini beradi: hamma holat bitta state machine ichida, callback closure'lari va ularning allocation'lari yo'q.

Go'da bunday ochiq mexanizm yo'q: goroutine to'xtaganda runtime uni scheduler navbatiga qo'yadi va uyg'otishni o'zi boshqaradi. Rust'da uyg'otishning kodi ham ko'rinadigan, ham sizning javobgarligingiz (kutubxona yozayotgan bo'lsangiz).

## Xulosa

- `Future::poll(self: Pin<&mut Self>, cx: &mut Context) -> Poll<Output>` bir qadam oldinga siljiydi: `Ready(qiymat)` yoki `Pending`.
- `Pending` qaytargan future qachon qayta poll qilinishini ta'minlashi shart: `cx.waker()` ni hodisaga ulaydi yoki o'zini uyg'otadi. Wake'siz Pending task'ni abadiy osib qo'yadi, compiler buni tekshirmaydi.
- Executor future'ni poll qiladi, reactor hodisalarni kuzatadi, Waker ikkalasini bog'laydi. Future poll'lar orasida boshqa task'ga o'tishi mumkin, shuning uchun waker har poll'da yangilanadi.
- `async fn` compiler tomonidan state machine'ga aylanadi: har `.await` bir holat, poll keyingi to'xtash nuqtasigacha ishlaydi. Await'dan o'tib yashaydigan qiymatlar future hajmiga kiradi.
- `Ready`dan keyin poll qilish async fn'da panic beradi; `&mut self` imzosi E0053, pin qilinmagan poll E0599 beradi.
- Qo'lda Future yozish kutubxona mualliflari uchun; ilova kodida `async fn` va tayyor sinxronizatsiya vositalari kerak.
