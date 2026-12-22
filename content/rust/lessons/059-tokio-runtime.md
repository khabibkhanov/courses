---
n: 59
slug: tokio-runtime
title: "Tokio runtime: executor, worker thread'lar va #[tokio::main]"
summary: "Tokio runtime nimalardan iborat (scheduler, I/O driver, timer), multi-thread va current-thread rejimlari qanday farq qiladi, work-stealing qanday ishlaydi, #[tokio::main] aslida nimaga aylanadi va runtime ichida runtime ochish yoki main'dan erta chiqish kabi tuzoqlar."
duration: 45
sources:
  - id: tokio-docs
    note: "tokio::runtime modul hujjati (Choose your runtime, Runtime Configurations, Detailed runtime behavior), runtime::Builder va tokio::main makrosi hujjati"
  - id: tokio-tutorial
    note: "Hello Tokio va Spawning bo'limlari: #[tokio::main] va async main'ning ma'nosi"
  - id: async-book
    note: "Runtimes bo'limi (part-guide): runtime nima va nega Rust'da standart kutubxonada yo'q"
quiz:
  - q: "`#[tokio::main] async fn main()` default sozlamalarda qanday runtime yaratadi?"
    options:
      - "current_thread: bitta thread, shuning uchun data race bo'lmaydi"
      - "multi_thread, worker thread soni mavjud CPU yadrolari soniga teng"
      - "multi_thread, har task uchun yangi thread"
      - "Runtime yaratmaydi: async main to'g'ridan-to'g'ri Rust tomonidan poll qilinadi"
    answer: 1
    explain: "Default flavor multi_thread, worker_threads default'i CPU soniga teng (hujjatda available_parallelism ogohlantirishi bor). current_thread faqat `flavor = \"current_thread\"` bilan so'raladi (yoki #[tokio::test] default'i). Task uchun yangi thread ochilmaydi: ko'p task oz sonli worker'da ishlaydi. Rust async main'ni o'zi poll qilmaydi: makro uni runtime.block_on ichiga o'raydi."
  - q: |
      Bu kod kompilyatsiya bo'ladimi va ishlaganda nima bo'ladi?

      ```rust
      #[tokio::main]
      async fn main() {
          let rt = tokio::runtime::Runtime::new().unwrap();
          rt.block_on(async { println!("salom") });
      }
      ```
    options:
      - "Kompilyatsiya xatosi: async fn ichida ikkinchi Runtime yaratib bo'lmaydi"
      - "\"salom\" chiqadi: ichki runtime o'z alohida thread'larida bemalol ishlaydi"
      - "\"salom\" chiqadi, lekin keyin ikki runtime bir-birini kutib, dastur osiladi"
      - "Kompilyatsiya bo'ladi, panic: Cannot start a runtime from within a runtime"
    answer: 3
    explain: "Compiler bu kodni qabul qiladi: blocking chaqiruvlarni async kontekstdan taqiqlash runtime tekshiruvi. block_on joriy thread'ni bloklaydi, lekin u thread runtime tasklarini boshqarish bilan band, shuning uchun tokio panic bilan to'xtatadi. To'g'ri yo'l: async kodda `.await`, sinxron kutubxonani esa spawn_blocking ichida chaqirish."
  - q: "`#[tokio::main]` ichida `tokio::spawn(async { sleep(50ms).await; println!(\"A\"); });` yozilib, main darhol `println!(\"main tugadi\")` bilan tugaydi. Nima chop etiladi?"
    options:
      - "main tugadi, keyin A: runtime barcha task'lar tugashini kutib turadi"
      - "A, keyin main tugadi: `spawn` task'ni darhol joriy thread'da bajaradi"
      - "Faqat main tugadi: runtime yopilib, tugamagan task'ni tashlab yuboradi"
      - "Kompilyatsiya xatosi: `JoinHandle`ni ishlatmasdan qoldirib bo'lmaydi"
    answer: 2
    explain: "Spawn qilingan task detach qilingan (JoinHandle tashlansa ham ishlayveradi), lekin runtime'dan uzoqroq yashamaydi. main tugaganda runtime drop bo'ladi va Pending task'lar bekor qilinadi. Natijani kutish kerak bo'lsa, JoinHandle yoki JoinSet (60-dars) await qilinadi."
  - q: "Qo'lda `Builder::new_multi_thread().build()` yaratilgan runtime'da `tokio::time::sleep(...)` panic qildi: `timers are disabled`. Sabab nima?"
    options:
      - "Builder'da `enable_time()` yoki `enable_all()` chaqirilmagan"
      - "`sleep` faqat `current_thread` turidagi runtime'da ishlay oladi"
      - "`worker_threads` soni timer uchun kamida 2 ta qilib berilmagan"
      - "`sleep` `tokio::spawn` qilingan task ichida chaqirilishi shart"
    answer: 0
    explain: "Hujjatga ko'ra qo'lda sozlangan runtime'da hech qanday resurs driver'i default yoqilmagan: I/O uchun enable_io, timer uchun enable_time, ikkalasi uchun enable_all chaqiriladi. #[tokio::main] makrosi enable_all'ni o'zi chaqiradi, shuning uchun u bilan bu xato chiqmaydi."
  - q: "Multi-thread runtime'da bitta worker'ning navbati bo'sh, boshqasiniki to'la. Tokio hujjatiga ko'ra nima bo'ladi?"
    options:
      - "To'la navbatdagi barcha task'lar birdaniga bo'sh worker'ga ko'chirib o'tkaziladi"
      - "Bo'sh worker boshqa local navbatdagi task'larning yarmini o'ziga oladi"
      - "Bo'sh worker uxlaydi va faqat o'z navbatiga task kelishini kutadi"
      - "Runtime yukni yengillatish uchun yangi worker thread yaratib beradi"
    answer: 1
    explain: "Multi-thread scheduler har worker uchun local navbat va umumiy global navbat saqlaydi. Navbatlar bo'sh bo'lsa worker boshqa worker'ning local navbatidan yarmini o'ziga oladi. Worker soni startda belgilanadi va o'zgarmaydi: yangi worker yaratilmaydi."
  - q: "`Builder::new_current_thread().build()` bilan runtime yaratildi va `rt.spawn(...)` chaqirildi, lekin hech qachon `rt.block_on(...)` chaqirilmadi. Spawn qilingan task nima qiladi?"
    options:
      - "Runtime o'zi ochgan alohida worker thread'da darhol ishlay boshlaydi"
      - "`spawn` chaqirilgan zahoti main thread'da oxirigacha bajariladi"
      - "Runtime drop bo'layotgan paytda qolgan task'lar oxirigacha bajariladi"
      - "Hech qachon ishlamaydi: uni faqat `block_on` ichidagi thread yuritadi"
    answer: 3
    explain: "Hujjat: current-thread runtime hech qanday worker thread yaratmaydi, task'larni faqat siz `Runtime::block_on` orqali thread berganingizda bajaradi. Multi-thread runtime esa o'z worker'lari tufayli doim ishlab turadi. `Handle::block_on` ham runtime'ni ishga tushirmaydi."
task:
  title: "Runtime ichida runtime: panic'ni tuzatish"
  prompt: |
    `nuqta_ol_sinxron` sinxron kutubxonaning o'rovchisini taqlid qiladi: u o'zining `Runtime`ini yaratib, `block_on` bilan async funksiyani bajaradi. `#[tokio::main]` ichidan uni chaqirish kompilyatsiyadan o'tadi, lekin ishga tushganda panic qiladi.

    `main`ni tuzating: `nuqta_ol(5)` ni to'g'ridan-to'g'ri `.await` qiling, `nuqta_ol_sinxron(6)` ni esa (uni o'zgartirmasdan, go'yo uni tashqi kutubxona yozgan) async kodni bloklamaydigan yo'l bilan chaqiring. `natijalar: 10 va 12` chiqsin va `assert_eq!` bilan tekshirilsin. `nuqta_ol` va `nuqta_ol_sinxron` ga tegmang.
  lang: rust
  starter: |
    use std::time::Duration;
    use tokio::runtime::Runtime;

    async fn nuqta_ol(id: u32) -> u32 {
        tokio::time::sleep(Duration::from_millis(10)).await;
        id * 2
    }

    /// Sinxron kutubxona uslubidagi o'rovchi: o'zining runtime'ini yaratadi.
    fn nuqta_ol_sinxron(id: u32) -> u32 {
        let runtime = Runtime::new().unwrap();
        runtime.block_on(nuqta_ol(id))
    }

    #[tokio::main]
    async fn main() {
        let a = nuqta_ol_sinxron(5);
        let b = nuqta_ol_sinxron(6);
        println!("natijalar: {a} va {b}");
    }
  solution: |
    use std::time::Duration;
    use tokio::runtime::Runtime;

    async fn nuqta_ol(id: u32) -> u32 {
        tokio::time::sleep(Duration::from_millis(10)).await;
        id * 2
    }

    /// Sinxron kutubxona uslubidagi o'rovchi: o'zining runtime'ini yaratadi.
    fn nuqta_ol_sinxron(id: u32) -> u32 {
        let runtime = Runtime::new().unwrap();
        runtime.block_on(nuqta_ol(id))
    }

    #[tokio::main]
    async fn main() {
        // Async kod: to'g'ridan-to'g'ri await
        let a = nuqta_ol(5).await;
        // Sinxron o'rovchi: blocking pool'dagi thread'da chaqiriladi
        let b = tokio::task::spawn_blocking(|| nuqta_ol_sinxron(6))
            .await
            .unwrap();
        println!("natijalar: {a} va {b}");
        assert_eq!((a, b), (10, 12));
    }
  solutionNotes: |
    - Async kontekstda async funksiyani `.await` qilish eng oddiy yo'l: runtime kerak emas, chunki `main` allaqachon runtime ichida.
    - `Runtime::block_on` joriy thread'ni bloklaydi. Worker thread'da (yoki `#[tokio::main]` ichida) bu taqiqlangan, shuning uchun tokio panic qiladi.
    - Sinxron o'rovchini `spawn_blocking` ichida chaqirish uni blocking pool'dagi alohida thread'ga olib o'tadi. U thread'da bloklash ruxsat etiladi va async worker'lar ishlashda davom etadi (66-darsda batafsil).
    - Bu yechim ishlaydi, lekin har chaqiruvda yangi `Runtime` yaratish qimmat. Amalda o'rovchi kutubxona runtime'ni bir marta yaratib, `Handle`ni saqlaydi.
  checklist:
    - "`nuqta_ol(5)` to'g'ridan-to'g'ri await qilinadi"
    - "`nuqta_ol_sinxron(6)` `spawn_blocking` ichida chaqiriladi, `main`ning async thread'ida emas"
    - "Dastur panic qilmaydi va `natijalar: 10 va 12` chiqaradi"
    - "`assert_eq!` bilan natija tekshiriladi, `nuqta_ol` va `nuqta_ol_sinxron` o'zgarmagan"
---

## Muammo

58-darsda `block_on` ni o'zimiz yozdik: bitta future, bitta thread, bitta Waker. Bu o'rganish uchun yetarli, lekin real servis minglab task, ularni uyg'otuvchi OS hodisalari, timer'lar va bir necha protsessor yadrosini talab qiladi. Buni qo'lda yozmaymiz: tokio runtime shu ishni qiladi.

Runtime'ni bilmaslik uch xil muammoga olib keladi. Birinchisi: `#[tokio::main]` sehr kabi ko'rinadi va nima uchun ba'zi chaqiruvlar (`block_on` ichida `block_on`) panic qilishi tushunarsiz bo'lib qoladi. Ikkinchisi: runtime qancha thread ochishi, task qaysi thread'da ishlashi noma'lum bo'lib, "bu future nega Send bo'lishi kerak" degan savolga javob yo'q. Uchinchisi: runtime'ning ichki navbatlari va fairness qoidalarini bilmasdan, sekin ishlayotgan servisni tushunib bo'lmaydi.

Node.js'da bu savollar yo'q: runtime (libuv va V8) tilga o'rnatilgan va bitta. Rust'da standart kutubxona `Future` trait'ini beradi, uni ishga tushiruvchini esa siz tanlaysiz. Tokio eng keng tarqalgani, shu sababli bu modul unga tayanadi. Keyingi darslar task'lar (60), I/O (61) va cancellation (62) ni shu runtime ustida ko'radi.

## Asosiy g'oya

### Runtime nimalardan iborat

Tokio hujjatiga ko'ra async ilova uchun uchta xizmat kerak:

- **I/O driver** (event loop): OS'dan hodisalarni (socket o'qishga tayyor) oladi va ularga bog'liq task'larni uyg'otadi. Ichida Linux'da epoll kabi OS mexanizmi ishlaydi.
- **Scheduler**: tayyor task'larni tanlab, `poll` qiladi.
- **Timer**: berilgan vaqtdan keyin task'ni uyg'otadi (`sleep`, `timeout`).

`tokio::runtime::Runtime` shu uchalasini bitta tipga birlashtiradi. Ularni birgalikda ishga tushirish, to'xtatish va sozlash mumkin. 58-darsdagi `Waker` va poll mexanizmi shu yerda ishlaydi: I/O driver va timer wake chaqiradi, scheduler task'ni navbatga qo'yadi va worker uni poll qiladi.

### Ikki scheduler

Tokio ikki scheduler beradi. Hujjat tanlov uchun shunday qoida beradi: ko'p thread'da work-stealing kerak bo'lsa multi-thread, aks holda current-thread (`!Send` future kerak bo'lsa alohida local runtime variant bor).

| | `multi_thread` | `current_thread` |
|---|---|---|
| Worker thread'lar | Bir nechta, default: CPU yadrolari soniga teng | Yo'q: task'lar `block_on` chaqirgan thread'da ishlaydi |
| Task'lar | Bir worker'da boshlanib, boshqasida davom etishi mumkin | Hammasi bitta thread'da |
| Task `Send` bo'lishi | Shart | Hamma `tokio::spawn` uchun ham shart (`!Send` uchun `LocalSet`) |
| Foydalanish | Servislar (default) | Testlar (`#[tokio::test]` default'i), sodda dasturlar, bitta thread'ga bog'langan ish |
| Feature | `rt-multi-thread` | `rt` |

Multi-thread scheduler'ning ichi (hujjatda "hozirgi xatti-harakat" deb belgilangan, kelajakda o'zgarishi mumkin): worker'lar startda yaratiladi va soni o'zgarmaydi. Har worker'ning local navbati (sig'imi 256 task; oshib ketsa, yarmi global navbatga o'tkaziladi), bundan tashqari umumiy global navbat bor. Worker asosan o'z local navbatidan oladi, global navbatni esa belgilangan oraliqda (`global_queue_interval`) yoki local navbat bo'sh bo'lganda tekshiradi. Ikkala navbat ham bo'sh bo'lsa, boshqa worker'ning local navbatidan yarmini o'ziga ko'chiradi (work stealing). Bitta task boshqa task'ni uyg'otsa, uyg'otilgan task navbatga emas, worker'ning maxsus "LIFO slot"iga tushadi va joriy task tugashi bilan darhol ishga tushadi. Slot local navbatdan alohida, shuning uchun boshqa worker'lar uni o'g'irlay olmaydi; ketma-ket uch marta ishlatilsa, slot vaqtincha o'chiriladi (hujjatdagi tavsif).

```mermaid
flowchart TB
    D["I/O driver + timer"] -->|"wake"| G["Global navbat"]
    G --> W1["Worker 1: local navbat + LIFO slot"]
    G --> W2["Worker 2: local navbat + LIFO slot"]
    G --> W3["Worker 3: local navbat + LIFO slot"]
    W1 <-.->|"steal: yarmini olish"| W2
    W2 <-.->|"steal"| W3
    W1 <-.->|"steal"| W3
```

Tokio fairness kafolatini ham beradi: agar task soni cheksiz o'smasa va hech bir task thread'ni bloklamasa, uyg'otilgan task chegaralangan vaqt ichida poll qilinadi. Bu kafolatning ikkinchi sharti (hech bir task thread'ni bloklamaydi) async'ning asosiy xavfiga bevosita ishora: bitta `.await`siz uzoq hisob boshqalarning kutish vaqtini cheksiz oshirishi mumkin (66-dars).

### Cooperative budget: tokio o'zi ham yordam beradi

Rust'da task'ni majburan to'xtatib bo'lmaydi, shuning uchun bitta `poll` juda uzoq ishlasa, boshqa task'lar ochlikka qoladi. Tokio buni qisman o'zining kutubxona funksiyalari ichida hal qiladi: har task `poll` boshiga "budget" oladi (tokio manbasida 128 ta operatsiya), tokio resurslari (kanal `recv`, socket o'qish va boshqalar) har safar shu budget'dan ayiradi va u tugaganda, resurs tayyor bo'lsa ham, `Pending` qaytarib, task'ni executor'ga qaytaradi. Hujjatdagi misol: manbasi doim tayyor bo'lgan stream'ni `while let Some(_) = input.next().await {}` bilan o'qiydigan task boshqa task'larni to'sib qo'yishi mumkin edi, budget buni oldini oladi. Bu faqat tokio'ning o'z resurslariga tegishli. Sizning `for` siklingiz yoki hash hisoblashingiz budget'ni sarflamaydi va thread'ni tutib turaveradi (66-dars).

## Chuqurroq: #[tokio::main] nima qiladi

Standart kutubxonada executor yo'qligi sababli `async fn main` mumkin emas (57-dars). `#[tokio::main]` `async fn main`ni oddiy `fn main`ga aylantiradi: u runtime quradi va `block_on` bilan tanani ishga tushiradi. Quyidagi dastur xuddi shu ishni qo'lda bajaradi va ikkita muhim tafsilotni ko'rsatadi: `worker_threads` ni belgilash va `Handle::current()` orqali runtime ma'lumotiga yetish.

```rust run
use std::time::Duration;
use tokio::runtime::{Builder, Handle};

async fn asosiy() {
    let metrikalar = Handle::current().metrics();
    println!("worker thread soni: {}", metrikalar.num_workers());

    let ish = tokio::spawn(async {
        tokio::time::sleep(Duration::from_millis(10)).await;
        42
    });
    println!("task natijasi: {}", ish.await.unwrap());
}

fn main() {
    // #[tokio::main] taxminan shu kodga aylanadi
    let runtime = Builder::new_multi_thread()
        .worker_threads(2)
        .enable_all()
        .build()
        .unwrap();
    runtime.block_on(asosiy());
}
```

```text
worker thread soni: 2
task natijasi: 42
```

Hujjatdan uch aniqlik:

1. Makro default'da `multi_thread` va `worker_threads` default'i CPU soniga teng. `#[tokio::main(flavor = "current_thread")]` yoki `#[tokio::main(worker_threads = 2)]` bilan o'zgartiriladi.
2. Makro tanani worker'da emas, `block_on` chaqirgan oddiy thread'da (bu yerda main thread) ishga tushiradi. Hujjat shuni aytadi: bu funksiya worker sifatida ishlamaydi va uning ichidagi `.await`lar `tokio::spawn` qilingan task'larga qaraganda sekinroq bo'lishi mumkin. Shu sababli "ish" qiladigan kod odatda task'lar ichida bo'ladi, `main` esa ularni spawn qilib, kutadi.
3. Makro faqat `main`ga emas, har qanday funksiyaga qo'llanishi mumkin, lekin har chaqiruvda yangi runtime yaratadi. Tez-tez chaqiriladigan joyda bu qimmat: runtime'ni bir marta qurib, qayta ishlating.

### current_thread: hamma task bir thread'da

```rust run
use std::thread;

#[tokio::main(flavor = "current_thread")]
async fn main() {
    let asosiy_thread = thread::current().id();

    let mut handlelar = Vec::new();
    for _ in 0..4 {
        handlelar.push(tokio::spawn(async move { thread::current().id() }));
    }

    let mut hammasi_bir_thread = true;
    for handle in handlelar {
        if handle.await.unwrap() != asosiy_thread {
            hammasi_bir_thread = false;
        }
    }
    println!("4 ta task ham main thread'da ishladi: {hammasi_bir_thread}");
}
```

```text
4 ta task ham main thread'da ishladi: true
```

Bu rejimda `tokio::spawn` qilingan task'lar ham `main` thread'da ishlaydi. Shuning uchun current_thread'da bitta task bloklasa, hamma to'xtaydi (66-darsda ko'ramiz). Hujjatdagi muhim tafsilot: current-thread runtime worker thread yaratmaydi, task'lar faqat `Runtime::block_on` ishlayotgan vaqtda bajariladi. Multi-thread runtime esa o'z worker'lari bilan har doim ishlaydi.

### multi_thread: task'lar worker'larda

```rust run
use std::collections::BTreeSet;
use std::thread;
use std::time::Duration;
use tokio::runtime::Builder;

fn main() {
    let runtime = Builder::new_multi_thread()
        .worker_threads(3)
        .thread_name("avtopark-worker")
        .enable_all()
        .build()
        .unwrap();

    let nomlar = runtime.block_on(async {
        let mut handlelar = Vec::new();
        for _ in 0..30 {
            handlelar.push(tokio::spawn(async {
                tokio::time::sleep(Duration::from_millis(5)).await;
                thread::current().name().unwrap_or("?").to_string()
            }));
        }
        let mut nomlar = BTreeSet::new();
        for handle in handlelar {
            nomlar.insert(handle.await.unwrap());
        }
        nomlar
    });

    println!(
        "hammasi avtopark-worker thread'larida: {}",
        nomlar.iter().all(|n| n == "avtopark-worker")
    );
    println!(
        "ishlatilgan thread soni 3 dan oshmaydi: {}",
        nomlar.len() <= 3
    );
    println!("main thread nomi: {}", thread::current().name().unwrap());
}
```

```text
hammasi avtopark-worker thread'larida: true
ishlatilgan thread soni 3 dan oshmaydi: true
main thread nomi: main
```

`Builder::thread_name` worker'larga ism beradi (loglarda va profilerda ko'rinadi). 30 ta task faqat 3 ta `avtopark-worker` thread'da ishladi, `main` esa faqat `block_on` ichida kutdi. Aniq qaysi task qaysi worker'ga tushishi har ishga tushirishda o'zgaradi, shuning uchun biz faqat to'plamning xossalarini chop etdik. Bundan kelib chiqadi: multi-thread runtime'da task bir `.await`dan keyin boshqa thread'da davom etishi mumkin. Shuning uchun `tokio::spawn` future'ning `Send` bo'lishini talab qiladi (60-dars).

### Runtime'ni sinxron kod bilan bog'lash

Ba'zan runtime tashqarisidagi thread'dan task ishga tushirish kerak: sinxron SDK callback'i, GUI, eski kod. `Handle` runtime'ga bog'lanish: u klonlanadi, boshqa thread'ga uzatiladi va `spawn` yoki `block_on` qila oladi.

```rust run
use std::thread;
use tokio::runtime::Builder;

fn main() {
    let runtime = Builder::new_multi_thread()
        .worker_threads(2)
        .enable_all()
        .build()
        .unwrap();
    let handle = runtime.handle().clone();

    // Runtime tashqarisidagi oddiy thread (masalan, sinxron SDK callback'i)
    let tashqi = thread::spawn(move || {
        let ish = handle.spawn(async { 6 * 7 });
        handle.block_on(ish).unwrap()
    });

    println!("tashqi thread olgan natija: {}", tashqi.join().unwrap());
}
```

```text
tashqi thread olgan natija: 42
```

`handle.spawn` task'ni runtime'ning worker'lariga jo'natadi, `handle.block_on` esa chaqirgan (oddiy) thread'ni bloklab, natijani kutadi. Bu runtime thread'laridan tashqarida ruxsat etilgan. Esda tuting: `Handle::block_on` current-thread runtime'ni ishga tushirmaydi, buning uchun kimdir `Runtime::block_on` chaqirishi kerak.

## Misol: runtime tuzoqlari, ularni ishga tushirib ko'ramiz

Quyidagi uch xato kompilyatsiyadan o'tadi va faqat ishga tushganda chiqadi. Compiler bu yerda yordam bermaydi: bular tokio'ning runtime tekshiruvlari, shuning uchun ularning matnini tanib olish kerak.

### 1. Runtime ichida runtime

```rust
#[tokio::main]
async fn main() {
    let ichki = tokio::runtime::Runtime::new().unwrap();
    ichki.block_on(async {
        println!("bu chop etilmaydi");
    });
}
```

Kod kompilyatsiya bo'ladi, ishga tushganda panic qiladi:

```text
thread 'main' (12824) panicked at /root/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tokio-1.54.1/src/runtime/scheduler/multi_thread/mod.rs:89:9:
Cannot start a runtime from within a runtime. This happens because a function (like `block_on`) attempted to block the current thread while the thread is being used to drive asynchronous tasks. If you are in an async function, use `.await` on the future instead of blocking on it.
```

Xato matnining o'zi yechimni aytadi. `block_on` joriy thread'ni bloklaydi, lekin bu thread runtime task'larini boshqarish bilan band. Bunday panic'ni ko'pincha sinxron o'rovchi kutubxonani (masalan, blocking HTTP client) async koddan chaqirganda ko'rasiz. Yechim: async chaqiruvni `.await` qiling yoki sinxron kodni `spawn_blocking` ga o'tkazing (topshiriq shuni mashq qiladi).

### 2. Qo'lda qurilgan runtime'da driver'lar yoqilmagan

```rust
use std::time::Duration;
use tokio::runtime::Builder;

fn main() {
    let runtime = Builder::new_multi_thread()
        .worker_threads(1)
        .build()
        .unwrap();
    runtime.block_on(async {
        tokio::time::sleep(Duration::from_millis(10)).await;
        println!("bu chop etilmaydi");
    });
}
```

Bu ham kompilyatsiya bo'ladi va panic qiladi:

```text
thread 'main' (14311) panicked at src/main.rs:10:9:
A Tokio 1.x context was found, but timers are disabled. Call `enable_time` on the runtime builder to enable timers.
```

Qo'lda `Builder` ishlatilganda resurs driver'lari default o'chiq. `enable_time()`, `enable_io()` yoki ikkalasi uchun `enable_all()` chaqirish kerak. `#[tokio::main]` `enable_all` ni o'zi chaqiradi, shu sababli u bilan bu xato uchramaydi.

### 3. main tugasa, task'lar tugaydi

```rust run
use std::time::Duration;

#[tokio::main]
async fn main() {
    tokio::spawn(async {
        tokio::time::sleep(Duration::from_millis(50)).await;
        println!("bu satr hech qachon chop etilmaydi");
    });
    println!("main tugadi");
}
```

```text
main tugadi
```

`tokio::spawn` qilingan task `main`dan mustaqil, lekin runtime'dan uzoq yashamaydi. `main` qaytganda runtime drop bo'ladi va tugamagan task'lar bekor qilinadi, ularning `println!`i hech qachon chop etilmaydi. Thread'larda ham shunday: `main` tugasa, protsess tugaydi. Natijani kutish uchun `JoinHandle` yoki `JoinSet` (60-dars) await qilinadi.

## Qachon qo'llamaslik kerak

- **Oddiy CLI va skriptlar.** Bir necha tarmoq so'rovi yuboradigan kichik dastur uchun runtime yaratish ortiqcha, `ureq` kabi blocking client yetarli.
- **Kutubxona ichida runtime yaratish.** Kutubxona `Runtime::new()` chaqirsa, uni async koddan chaqirgan foydalanuvchi panic oladi (yuqorida ko'rdik). Kutubxona async API bersin va runtime tanlovini ilovaga qoldirsin.
- **Har chaqiruvga yangi runtime.** `#[tokio::main]`ni tez-tez chaqiriladigan funksiyaga qo'yish yoki har so'rovda `Runtime::new()` chaqirish ortiqcha xarajat. Runtime'ni bir marta quring.
- **`current_thread`ni ko'p yadroli servisda tanlash.** Test va maxsus holatlar uchun foydali, lekin ko'p yadroli mashinada servis faqat bitta yadrodan foydalanadi. Bir nechta current-thread runtime ishga tushirib, ulanishlarni taqsimlash mumkin, lekin bu ongli arxitektura qarori bo'lishi kerak.

## Boshqa tillar bilan: Node.js, Go

Node.js'da bitta event loop bor va u tilga o'rnatilgan, `worker_threads` yoki cluster bilan ko'paytiriladi. Tokio multi-thread rejimida bir jarayon ichida bir nechta worker va ular orasida task'larni dinamik taqsimlash bor, ya'ni `cluster` kabi alohida jarayonlar va ular orasida xabar almashish kerak emas. Qaytimi: task'lar `Send` bo'lishi kerak.

Go'da ham goroutine'lar M:N scheduler (work-stealing bilan) ustida ishlaydi va dasturchi runtime sozlamaydi (faqat `GOMAXPROCS`). Tokio'ning tuzilmasi o'xshash, lekin runtime kutubxona, sozlanadigan va tilning o'zidan ajratilgan. Shuning uchun Rust'da "qaysi runtime, qancha worker, driver yoqilganmi" savollari ilova dasturchisiga tegishli.

## Xulosa

- Tokio runtime uchta xizmatni birlashtiradi: I/O driver, scheduler va timer. Task'lar `Waker` orqali shu xizmatlar tomonidan uyg'otiladi.
- `multi_thread` (default) har CPU yadrosiga bitta worker ochadi, task'lar work-stealing bilan taqsimlanadi. `current_thread` o'z worker'ini ochmaydi: task'lar `block_on` chaqirgan thread'da ishlaydi.
- `#[tokio::main]` oddiy `fn main` ichida `Runtime` qurib, tanani `block_on` bilan bajaradi; qo'lda `Builder` ishlatilsa `enable_all()` ni unutmang.
- `block_on` ni runtime ichidan chaqirish panic beradi (Cannot start a runtime from within a runtime); async kodda `.await`, sinxron kodda `spawn_blocking` ishlating.
- `main` qaytsa runtime yopiladi va tugamagan task'lar bekor qilinadi; natijani `JoinHandle` bilan kuting.
- Tokio scheduler'i fairness kafolatini faqat task'lar thread'ni bloklamasa beradi.
